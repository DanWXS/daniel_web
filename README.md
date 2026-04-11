# Daniel Wang Personal Website

这是 `web` 目录下的独立个人主页仓库，当前是 `静态页面 + Cloudflare Pages Functions` 组合，可直接部署到 Cloudflare Pages。

## 当前状态

- 仓库位置：`/home/wang/codes/web`
- 域名：`daniel-wang-own.cloud`
- 部署方式：Cloudflare Pages
- 站点类型：零依赖静态站

## 目录结构

```text
web/
├── 404.html
├── README.md
├── _headers
├── index.html
├── robots.txt
├── sitemap.xml
├── functions
│   └── api
│       └── daily-paper.js
├── scripts
│   └── commit-with-log.sh
└── src
    ├── assets
    │   └── favicon.svg
    ├── scripts
    │   ├── main.js
    │   └── site-content.js
    └── styles
        └── main.css
```

## 常用修改位置

- 个人信息和模块内容：`src/scripts/site-content.js`
- 页面结构：`index.html`
- 视觉样式：`src/styles/main.css`
- 每日 arXiv 推荐 API：`functions/api/daily-paper.js`
- Cloudflare Pages 响应头：`_headers`
- 搜索引擎爬虫规则：`robots.txt`

## 本地预览

在 `web` 目录里执行：

```bash
python3 -m http.server 8000
```

然后访问 `http://localhost:8000`

## 部署到 Cloudflare Pages

如果仓库根目录就是当前这个 `web/`，推荐这样配置：

- Framework preset: `None`
- Root directory: `/`
- Build command: 留空；如果面板要求必须填写，可填 `exit 0`
- Build output directory: `.`

如果你以后把这个项目再放回更大的 monorepo 子目录，再把 `Root directory` 改回 `web` 即可。

### 环境变量（AI 功能必填）

在 Cloudflare Pages 项目设置中添加：

- `OPENAI_API_KEY`（Secret）

否则 `/api/daily-paper` 会返回 `Missing OPENAI_API_KEY`。

## 音乐专辑墙配置

音乐区现在是“专辑墙 + 唱片机”模式，配置文件在：

- `src/scripts/site-content.js` -> `music.albums`

每张专辑支持字段：

- `title` / `artist` / `cover`
- `qqMusicUrl`：点击后跳转到 QQ 音乐对应专辑/歌曲页
- `audioSrc`：可直接播放的音频链接（可选）

说明：

- 如果只填 `qqMusicUrl`，网页会展示专辑并支持跳转 QQ 音乐，但无法站内直接播放。
- 如果同时填了 `audioSrc`，点击“放上唱片”后可在网页内播放。

### 自定义域名

你的根域名是 `daniel-wang-own.cloud`。接入 Pages 时：

1. 确保域名已托管在 Cloudflare
2. 在 Pages 项目里添加 `daniel-wang-own.cloud`
3. 如果还需要 `www.daniel-wang-own.cloud`，也一起添加

## Commit 记录方式

这个 README 同时承担“提交变更记录”的作用。之后建议不要直接运行 `git commit`，而是使用：

```bash
./scripts/commit-with-log.sh "你的提交说明"
```

这个脚本会：

1. 读取当前已经 staged 的改动
2. 把这次提交的时间、提交说明、变更文件写进 README
3. 自动把 README 加入暂存区
4. 再执行本次 commit

注意：脚本不会自动 `git add -A`，这样可以避免把你不想提交的文件误带进去。

## Commit 记录

<!-- commit-log:start -->

### 2026-04-11 12:52:56 +0800

- 时间：`2026-04-11 12:52:56 +0800`
- 分支：`main`
- 提交说明：`feat: add daily arxiv picker and album-wall music module`
- 变更文件：
- `M` `README.md`
- `A` `docs/chatgpt-api-integration.md`
- `A` `functions/api/daily-paper.js`
- `M` `index.html`
- `M` `src/scripts/main.js`
- `M` `src/scripts/site-content.js`
- `M` `src/styles/main.css`

### 2026-04-11 02:08:15 +0800

- 时间：`2026-04-11 02:08:15 +0800`
- 分支：`master`
- 提交说明：`fix: improve commit log formatting`
- 变更文件：
- `M` `README.md`
- `M` `scripts/commit-with-log.sh`

### 2026-04-11 02:07:25 +0800

- 时间：`2026-04-11 02:07:25 +0800`
- 分支：`master`
- 提交说明：`feat: initialize personal website`
- 变更文件：
- `A` `404.html`
- `A` `README.md`
- `A` `_headers`
- `A` `index.html`
- `A` `robots.txt`
- `A` `scripts/commit-with-log.sh`
- `A` `sitemap.xml`
- `A` `src/assets/favicon.svg`
- `A` `src/scripts/main.js`
- `A` `src/scripts/site-content.js`
- `A` `src/styles/main.css`

<!-- commit-log:end -->
