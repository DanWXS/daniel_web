import siteContent from "./site-content.js";

const escapeHtml = (value) =>
  String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");

const setText = (id, value) => {
  const element = document.getElementById(id);

  if (element) {
    element.textContent = value;
  }
};

const createTag = (label) => {
  const tag = document.createElement("span");
  tag.className = "tag";
  tag.textContent = label;
  return tag;
};

const createBlogCard = ({ title, description }) => {
  const article = document.createElement("article");
  article.className = "strength-card reveal";
  article.innerHTML = `
    <h3>${title}</h3>
    <p>${description}</p>
  `;
  return article;
};

const createAICard = ({ name, type, description, linkLabel, link }) => {
  const article = document.createElement("article");
  article.className = "project-card reveal";
  article.innerHTML = `
    <div class="project-content">
      <p class="project-meta">${type}</p>
      <h3>${name}</h3>
      <p class="project-description">${description}</p>
    </div>
    <a class="project-link" href="${link}">${linkLabel}</a>
  `;
  return article;
};

const createRecommendCard = ({ title, items }) => {
  const article = document.createElement("article");
  article.className = "recommend-card reveal";

  const list = items.map((item) => `<li>${item}</li>`).join("");
  article.innerHTML = `
    <h3>${title}</h3>
    <ul>${list}</ul>
  `;
  return article;
};

const createAlbumCard = ({ id, title, artist, cover, qqMusicUrl, audioSrc }) => {
  const article = document.createElement("article");
  article.className = "album-card";
  article.dataset.albumId = id;
  article.innerHTML = `
    <button class="album-pick" type="button" data-album-id="${id}">
      <img class="album-cover" src="${escapeHtml(cover)}" alt="${escapeHtml(title)} cover" loading="lazy" />
      <span class="album-title">${escapeHtml(title)}</span>
      <span class="album-artist">${escapeHtml(artist)}</span>
    </button>
    <div class="album-meta-row">
      <a class="album-qq-link" href="${escapeHtml(qqMusicUrl || "https://y.qq.com")}" target="_blank" rel="noreferrer">
        QQ 音乐
      </a>
      <span class="album-source-tag">${audioSrc ? "可站内播放" : "仅外链"}</span>
    </div>
  `;
  return article;
};

const setupMusic = () => {
  const player = document.getElementById("bgm-player");
  const toggle = document.getElementById("music-toggle");
  const stop = document.getElementById("music-stop");
  const openQQ = document.getElementById("music-open-qq");
  const albumGrid = document.getElementById("album-grid");
  const titleNode = document.getElementById("music-title");
  const artistNode = document.getElementById("music-artist");

  setText("album-wall-title", siteContent.music.wallTitle);
  setText("album-wall-hint", siteContent.music.wallHint);
  setText("music-hint", siteContent.music.autoplayHint);

  if (!player || !toggle || !stop || !openQQ || !albumGrid || !titleNode || !artistNode) {
    return;
  }

  const albums = siteContent.music.albums || [];
  if (!albums.length) {
    toggle.disabled = true;
    stop.disabled = true;
    setText("music-hint", "请先在 site-content.js 中添加至少一张专辑。");
    return;
  }

  albums.forEach((album) => albumGrid.appendChild(createAlbumCard(album)));

  player.loop = true;
  let currentAlbum = null;

  const setToggleLabel = () => {
    toggle.textContent = player.paused ? "Play" : "Pause";
  };

  const highlightAlbum = (albumId) => {
    albumGrid.querySelectorAll(".album-card").forEach((node) => {
      if (!(node instanceof HTMLElement)) {
        return;
      }
      node.classList.toggle("active", node.dataset.albumId === albumId);
    });
  };

  const placeRecord = async (album) => {
    currentAlbum = album;
    titleNode.textContent = album.title;
    artistNode.textContent = album.artist;
    openQQ.href = album.qqMusicUrl || "https://y.qq.com";
    highlightAlbum(album.id);

    if (!album.audioSrc) {
      player.pause();
      player.currentTime = 0;
      toggle.textContent = "Play";
      setText("music-hint", "该专辑暂无站内音源，已为你保留 QQ 音乐入口。");
      return;
    }

    player.src = album.audioSrc;
    try {
      await player.play();
      setToggleLabel();
      setText("music-hint", "唱片已放上，正在播放。");
    } catch {
      setText("music-hint", siteContent.music.autoplayHint);
    }
  };

  albumGrid.addEventListener("click", async (event) => {
    const target = event.target;
    if (!(target instanceof HTMLElement)) {
      return;
    }
    const button = target.closest(".album-pick");
    if (!(button instanceof HTMLElement)) {
      return;
    }
    const albumId = button.dataset.albumId;
    const album = albums.find((item) => item.id === albumId);
    if (!album) {
      return;
    }
    await placeRecord(album);
  });

  toggle.addEventListener("click", async () => {
    if (!currentAlbum) {
      setText("music-hint", "先从专辑墙选择一张唱片。");
      return;
    }
    if (!currentAlbum.audioSrc) {
      setText("music-hint", "该专辑只能从 QQ 音乐播放。");
      return;
    }
    try {
      if (player.paused) {
        await player.play();
      } else {
        player.pause();
      }
      setToggleLabel();
    } catch {
      setText("music-hint", "音频加载失败，请检查 music.src 是否可访问。");
    }
  });

  stop.addEventListener("click", () => {
    player.pause();
    player.currentTime = 0;
    setToggleLabel();
  });

  setToggleLabel();

  const firstPlayable = albums.find((item) => item.audioSrc);
  if (firstPlayable) {
    void placeRecord(firstPlayable);
  }
};

const renderPaperResult = (target, data) => {
  if (!target) {
    return;
  }

  target.innerHTML = `
    <p class="paper-meta">${escapeHtml(data.topic)} / ${escapeHtml(data.date)}</p>
    <h3 class="paper-title">${escapeHtml(data.title)}</h3>
    <p class="paper-reason"><strong>推荐理由：</strong>${escapeHtml(data.reason)}</p>
    <p class="paper-summary"><strong>摘要：</strong>${escapeHtml(data.summary)}</p>
    <a class="paper-link" href="${escapeHtml(data.url)}" target="_blank" rel="noreferrer">查看 arXiv 原文</a>
  `;
};

const setupDailyPaperWidget = () => {
  const topicInput = document.getElementById("paper-topic");
  const fetchButton = document.getElementById("paper-fetch");
  const resultBox = document.getElementById("paper-result");

  setText("ai-widget-label", siteContent.aiWidget.title);
  setText("ai-widget-hint", siteContent.aiWidget.hint);

  if (!(topicInput instanceof HTMLInputElement) || !fetchButton || !resultBox) {
    return;
  }

  topicInput.value = siteContent.aiWidget.defaultTopic;

  fetchButton.addEventListener("click", async () => {
    const topic = topicInput.value.trim() || siteContent.aiWidget.defaultTopic;

    fetchButton.setAttribute("disabled", "true");
    resultBox.innerHTML = `<p class="ai-widget-empty">正在搜索并生成推荐，请稍候...</p>`;

    try {
      const response = await fetch(`/api/daily-paper?topic=${encodeURIComponent(topic)}`);
      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload.error || "Request failed");
      }

      renderPaperResult(resultBox, payload);
    } catch (error) {
      resultBox.innerHTML = `
        <p class="ai-widget-empty">请求失败：${error instanceof Error ? error.message : "未知错误"}</p>
      `;
    } finally {
      fetchButton.removeAttribute("disabled");
    }
  });
};

const hydrateContent = () => {
  document.title = `${siteContent.brandName} | Notes`;

  setText("brand-name", siteContent.brandName);
  setText("footer-name", siteContent.brandName);
  setText("hero-title", siteContent.title);
  setText("hero-status", siteContent.status);
  setText("hero-role", siteContent.role);
  setText("hero-location", siteContent.location);
  setText("hero-updated", siteContent.updatedAt);
  setText("current-focus", siteContent.currentFocus);
  setText("hero-description", siteContent.description);
  setText("about-summary", siteContent.about);
  setText("footer-year", new Date().getFullYear());

  const tagList = document.getElementById("about-tags");
  const blogList = document.getElementById("blog-list");
  const aiList = document.getElementById("ai-list");
  const recommendList = document.getElementById("recommend-list");

  siteContent.tags.forEach((tag) => tagList?.appendChild(createTag(tag)));
  siteContent.blog.forEach((item) => blogList?.appendChild(createBlogCard(item)));
  siteContent.ai.forEach((item) => aiList?.appendChild(createAICard(item)));
  siteContent.recommendations.forEach((item) =>
    recommendList?.appendChild(createRecommendCard(item))
  );
};

const setupReveal = () => {
  if (!("IntersectionObserver" in window)) {
    document.querySelectorAll(".reveal").forEach((node) => {
      node.classList.add("is-visible");
    });
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );

  document.querySelectorAll(".reveal").forEach((node) => observer.observe(node));
};

hydrateContent();
setupReveal();
setupMusic();
setupDailyPaperWidget();
