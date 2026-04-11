const siteContent = {
  brandName: "Daniel Wang",
  title: "Daniel Wang / Notes, AI, Selections",
  status: "Bauhaus Minimal Edition",
  role: "Builder / Thinker / Curator",
  location: "China · Remote",
  updatedAt: "2026.04",
  currentFocus: "Writing, AI Experiments, Curated References",
  description:
    "这里不是个人宣传页，而是一个持续更新的工作台。内容分成 Blog、AI、推荐三个模块，保持简洁、真实、可生长。",
  about:
    "我用这个首页记录正在进行的思考。视觉保持极简和几何秩序，模块保持克制，重点放在内容本身。",
  tags: ["Bauhaus", "Minimal", "Writing", "AI", "Curated List"],
  blog: [
    {
      title: "构建一个能长期维护的个人站",
      description: "记录从静态站开始，到逐步接入交互和服务能力的过程。"
    },
    {
      title: "写作作为思考接口",
      description: "把分散想法压缩成可以复用的笔记和公开表达。"
    },
    {
      title: "审美与功能如何共存",
      description: "不牺牲可用性的前提下，保留视觉语言的锋利感。"
    }
  ],
  ai: [
    {
      name: "AI Module / Coming Soon",
      type: "Roadmap",
      description:
        "后续这里会接入 API，用于问答、灵感发散和知识检索。",
      linkLabel: "预留 API 接口",
      link: "#ai"
    },
    {
      name: "Prompt Lab",
      type: "Experiment",
      description:
        "持续测试不同提示词结构，积累稳定可复用的调用模板。",
      linkLabel: "即将上线",
      link: "#ai"
    },
    {
      name: "Automated Workflow",
      type: "Pipeline",
      description:
        "目标是把写作、整理、发布串成自动化流，减少重复操作。",
      linkLabel: "规划中",
      link: "#ai"
    }
  ],
  aiWidget: {
    title: "Daily arXiv Pick",
    defaultTopic: "llm agents",
    hint: "输入研究主题后，系统会结合 arXiv 与 ChatGPT 生成今日推荐。"
  },
  recommendations: [
    {
      title: "Books",
      items: ["Designing Design", "Steal Like an Artist", "The Shape of Design"]
    },
    {
      title: "Websites",
      items: [
        "Awwwards - Web inspiration",
        "Are.na - Research moodboard",
        "Nowness - Visual references"
      ]
    },
    {
      title: "Sound",
      items: ["Lo-fi ambient", "Minimal piano", "Electronic downtempo"]
    }
  ],
  music: {
    wallTitle: "Album Wall / Pick One",
    wallHint:
      "你可以从 QQ 音乐添加专辑。若某专辑有可播放音源，放上唱片后会直接在站内播放。",
    autoplayHint:
      "浏览器可能阻止自动播放。若未自动播放，请点击 Play。若无音源，将跳转 QQ 音乐。",
    albums: [
      {
        id: "album-1",
        title: "Album Placeholder A",
        artist: "Artist Name",
        cover:
          "https://images.unsplash.com/photo-1511379938547-c1f69419868d?auto=format&fit=crop&w=900&q=80",
        qqMusicUrl: "https://y.qq.com",
        audioSrc: ""
      },
      {
        id: "album-2",
        title: "Album Placeholder B",
        artist: "Artist Name",
        cover:
          "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=900&q=80",
        qqMusicUrl: "https://y.qq.com",
        audioSrc: ""
      },
      {
        id: "album-3",
        title: "Album Placeholder C",
        artist: "Artist Name",
        cover:
          "https://images.unsplash.com/photo-1485579149621-3123dd979885?auto=format&fit=crop&w=900&q=80",
        qqMusicUrl: "https://y.qq.com",
        audioSrc: ""
      }
    ]
  }
};

export default siteContent;
