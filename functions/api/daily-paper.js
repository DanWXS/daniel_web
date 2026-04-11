const ARXIV_ENDPOINT = "https://export.arxiv.org/api/query";
const OPENAI_ENDPOINT = "https://api.openai.com/v1/responses";
const DEFAULT_TOPIC = "llm agents";
const MAX_TOPIC_LEN = 80;

const cleanText = (value) =>
  value.replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim();

const extractTag = (block, tag) => {
  const match = block.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`, "i"));
  return match ? cleanText(match[1]) : "";
};

const extractAuthors = (block) =>
  [...block.matchAll(/<author>\s*<name>([\s\S]*?)<\/name>\s*<\/author>/gi)].map(
    (m) => cleanText(m[1])
  );

const parseArxivEntries = (xmlText) =>
  [...xmlText.matchAll(/<entry>([\s\S]*?)<\/entry>/gi)]
    .map((match) => {
      const block = match[1];
      const id = extractTag(block, "id");
      const title = extractTag(block, "title");
      const summary = extractTag(block, "summary");
      const published = extractTag(block, "published");
      const authors = extractAuthors(block);
      return {
        id,
        title,
        summary,
        published,
        authors,
        url: id
      };
    })
    .filter((entry) => entry.title && entry.summary && entry.url);

const safeJsonParse = (text) => {
  try {
    return JSON.parse(text);
  } catch {
    const match = text.match(/\{[\s\S]*\}/);
    if (!match) {
      return null;
    }
    try {
      return JSON.parse(match[0]);
    } catch {
      return null;
    }
  }
};

const summarizeWithOpenAI = async ({ apiKey, topic, candidates, dateKey }) => {
  const promptPayload = candidates.map((item, index) => ({
    idx: index,
    title: item.title,
    summary: item.summary,
    authors: item.authors.slice(0, 4),
    published: item.published,
    url: item.url
  }));

  const response = await fetch(OPENAI_ENDPOINT, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model: "gpt-4.1-mini",
      max_output_tokens: 300,
      input: [
        {
          role: "system",
          content:
            "You are a research assistant. Return valid JSON only. Pick one best paper index for the user topic and explain briefly in Chinese."
        },
        {
          role: "user",
          content: `Today: ${dateKey}\nTopic: ${topic}\nCandidates: ${JSON.stringify(promptPayload)}\nReturn JSON with keys {idx:number, reason:string, summary:string}`
        }
      ]
    })
  });

  if (!response.ok) {
    const detail = await response.text();
    throw new Error(`OpenAI request failed (${response.status}): ${detail}`);
  }

  const data = await response.json();
  const text = data.output_text || "";
  const parsed = safeJsonParse(text);

  if (!parsed || typeof parsed.idx !== "number") {
    return {
      idx: 0,
      reason: "模型返回格式不稳定，已默认推荐候选列表第一篇。",
      summary: candidates[0].summary
    };
  }

  return {
    idx: Math.max(0, Math.min(candidates.length - 1, parsed.idx)),
    reason: parsed.reason || "与当前主题匹配度较高。",
    summary: parsed.summary || candidates[parsed.idx]?.summary || candidates[0].summary
  };
};

const buildJsonResponse = (body, status = 200, cacheable = false) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": cacheable ? "public, max-age=86400" : "no-store"
    }
  });

export async function onRequestGet(context) {
  const url = new URL(context.request.url);
  const topicRaw = url.searchParams.get("topic") || DEFAULT_TOPIC;
  const topic = topicRaw.slice(0, MAX_TOPIC_LEN).trim() || DEFAULT_TOPIC;
  const dateKey = new Date().toISOString().slice(0, 10);

  const cacheKey = new Request(`${url.origin}/api/daily-paper-cache?topic=${encodeURIComponent(topic)}&date=${dateKey}`);
  const cache = caches.default;
  const cached = await cache.match(cacheKey);
  if (cached) {
    return cached;
  }

  const apiKey = context.env.OPENAI_API_KEY;
  if (!apiKey) {
    return buildJsonResponse(
      { error: "Missing OPENAI_API_KEY in Cloudflare environment variables." },
      500
    );
  }

  const arxivUrl = `${ARXIV_ENDPOINT}?search_query=all:${encodeURIComponent(topic)}&sortBy=submittedDate&sortOrder=descending&max_results=8`;
  const arxivResponse = await fetch(arxivUrl, {
    headers: { "User-Agent": "daniel-web-arxiv-recommendation/1.0" }
  });

  if (!arxivResponse.ok) {
    return buildJsonResponse(
      { error: `arXiv request failed with status ${arxivResponse.status}` },
      502
    );
  }

  const xml = await arxivResponse.text();
  const candidates = parseArxivEntries(xml);

  if (!candidates.length) {
    return buildJsonResponse(
      { error: "No arXiv papers found for this topic today." },
      404
    );
  }

  try {
    const modelPick = await summarizeWithOpenAI({
      apiKey,
      topic,
      candidates,
      dateKey
    });
    const picked = candidates[modelPick.idx];

    const payload = {
      topic,
      date: dateKey,
      title: picked.title,
      summary: modelPick.summary,
      reason: modelPick.reason,
      url: picked.url,
      authors: picked.authors,
      published: picked.published
    };

    const response = buildJsonResponse(payload, 200, true);
    context.waitUntil(cache.put(cacheKey, response.clone()));
    return response;
  } catch (error) {
    return buildJsonResponse(
      {
        error:
          error instanceof Error
            ? error.message
            : "Failed to build recommendation."
      },
      500
    );
  }
}
