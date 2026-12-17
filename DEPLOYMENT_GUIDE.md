# KenTop 官网 · 部署与运营指南

> 站点：https://www.kentopauto.com
> 托管：Cloudflare Pages（GitHub 仓库自动部署）
> 后台：Decap CMS → https://www.kentopauto.com/admin/
> 本机项目目录：`F:\0facebook\正立汽车蒸发器总成\独立站`

---

## 1. 这套系统长什么样

```
独立站/
├─ index.html           首页
├─ products/            产品页（374 个静态页，由 build/build.js 生成）
├─ blog/                博客（由 build_blog.py 从 content/blog/*.md 生成）
├─ content/blog/        博客文章源文件（Markdown，一篇文章 = 一个 .md）
├─ admin/               Decap CMS 后台（index.html + config.yml）
├─ functions/           Cloudflare Pages Functions：/auth + /callback（GitHub OAuth）
├─ assets/              图片 / CSS / JS
├─ sitemap.xml          站点地图
├─ robots.txt
├─ llms.txt             GEO 用：给 AI 爬虫看的站点说明
└─ 404.html
```

**发布流程**：本地改文件 → `git push` → Cloudflare Pages 自动重新部署（约 1–2 分钟）。
或者在 `/admin` 后台写文章 → 后台自动提交到 GitHub → 同样自动部署。

---

## 2. 写一篇新博客：两种方法

### 方法 A（推荐）· 进 `/admin` 后台写

1. 浏览器打开：**https://www.kentopauto.com/admin/**
2. 点 **Login with GitHub** → 跳到 GitHub 授权页 → 点 **Authorize** → 回到后台。
3. 左侧 **Blog posts** → **New Blog post**。
4. 填字段：
   - **Title** 标题
   - **Publish date** 发布日期（YYYY-MM-DD）
   - **Description (SEO)** 搜索结果里显示的摘要（≤155 字符）
   - **Excerpt** 卡片摘要（可不填，会回退到 description）
   - **Cover image** 封面图（上传后自动进 `assets/img/blog/`）
   - **Cover image alt text** 图片 alt（建议填）
   - **Body (Markdown)** 正文
5. 右上角 **Publish** → 自动提交 GitHub → 1–2 分钟后线上生效。

> 第一次用前，需要在 GitHub 建一个 OAuth App，并把 Client ID / Secret 填到 Cloudflare 环境变量（见第 6 节）。

### 方法 B · 本地写 Markdown，一条命令发布

1. 新建一个 `.md` 文件放在 `content/blog/` 下（文件名就是 URL，例如 `truck-ac-compressor-failure-guide.md`）。
2. 文件头必须有 YAML front matter：

```yaml
---
title: "Truck AC compressor failure: five causes and how to prevent them"
date: 2026-12-20
description: "One-sentence summary, under 155 characters"
excerpt: "Shorter intro shown on the card"
cover_image: /assets/img/blog/xxx.jpg
cover_alt: "Image description"
tags: [compressor, guide]
---
正文（Markdown：## 小标题、列表、链接等）
```

3. 在项目根目录运行：

```bash
python build_blog.py
```

它做三件事：生成 `blog/<slug>/index.html`、重写 `blog/index.html` 列表、把新页写进 `sitemap.xml`。

4. 本地预览：

```bash
python -m http.server 8811
# 浏览器打开 http://127.0.0.1:8811/blog/
```

5. 提交并推送：

```bash
git add -A && git commit -m "Blog: truck-ac-compressor-failure-guide" && git push
```

**更省事**，直接一条命令：

```bash
python publish_blog.py content/blog/truck-ac-compressor-failure-guide.md
```

= 复制文件 + 跑 build_blog + `git add/commit/push`。
加 `--no-push` 只构建不提交；`python publish_blog.py --list` 看现有文章。

> 要点：`title` 必填，`date` 写在 front matter 里。
> 封面图放 `assets/img/blog/` 下，引用路径写 `/assets/img/blog/文件名.jpg`。

---

## 3. Google Search Console 提交 sitemap

1. 打开 https://search.google.com/search-console → **添加资源** → 选「网址前缀」→ 输入 `https://www.kentopauto.com`
2. 验证网站所有权。最省事的是 DNS 验证：在你的域名服务商加一条 TXT 记录
   （如果域名 NS 已经在 Cloudflare，用 Cloudflare 验证也可以）。
3. 左侧 **Sitemaps** → 输入 `sitemap.xml` → 提交。
4. 之后 1–3 天看 **页面** 报告，确认收录。
5. 再去 **URL inspection** 输入首页，点 **请求编入索引**。

上线后顺手做的：
- Bing Webmaster Tools 也提交一次 sitemap（对 AI 抓取影响大）
- 打开 `https://www.kentopauto.com/robots.txt` 确认能访问
- 打开 `https://www.kentopauto.com/llms.txt` 确认能访问

---

## 4. 日常更新 / 改内容

| 想改什么 | 改哪里 |
|---|---|
| 写 / 改博客文章 | `/admin` 后台，或 `content/blog/*.md` |
| 改产品页文案 / 新增产品 | 产品页是生成出来的：改 `build/build.js` 的 `CATS` 或 `catalogue.data.js`，然后 `node build/build.js` 重建 374 页，再 git push |
| 改首页 | 改 `index.html` 后 git push |
| 改图片 | 替换 `assets/img/…`，然后 git push |
| robots.txt | 直接改，git push |
| sitemap.xml | 由生成器写：`node build/build.js` 或 `python build_blog.py` 会更新它 |

### 回滚

```bash
git log --oneline            # 看提交记录
git revert <commit-hash>     # 安全撤销某次提交（会生成新提交）
git push
```

Cloudflare 后台也有 **Deployments → Rollback**，可以一键回到某个历史部署。

### 排错

| 症状 | 先查什么 |
|---|---|
| 改了没生效 | Cloudflare Pages → Deployments 看最新构建状态（约 1–2 分钟）；确认 `git log` 里确有该提交 |
| 页面 404 | Cloudflare Pages 项目的输出目录是否设为仓库根目录 `/` |
| `/admin` 打开空白 | 浏览器控制台看是否加载 unpkg（Decap CMS）失败；检查 `admin/config.yml` 的 repo 是否写对 |
| `/admin` 登录报错 | Cloudflare Pages → Settings → Environment variables：`GITHUB_CLIENT_ID`、`GITHUB_CLIENT_SECRET` 是否已填，改完要重新部署 |
| 图片 404 | 文件名大小写：Cloudflare 区分大小写 |
| 新文章不在列表里 | 跑 `python build_blog.py` 了吗；`date` 格式是否 YYYY-MM-DD |

---

## 5. 域名和 DNS 清单

域名已经买好 `kentopauto.com`。接到 Cloudflare Pages 的步骤：

1. **确认域名 NS 指向 Cloudflare**（如果不在 Cloudflare 管理）：
   - 登录域名注册商后台，把 Nameserver 改成 Cloudflare 给的两个 NS（Cloudflare 添加站点时显示）。
   - 或者在 Cloudflare Dashboard → **Add a site** → 输入 `kentopauto.com` → 选 Free 计划 → 按提示改 NS。
2. **在 Cloudflare Pages 项目里绑自定义域名**：
   - Cloudflare Dashboard → **Workers & Pages** → 找到项目 → **Custom domains** → 添加 `www.kentopauto.com` 和 `kentopauto.com`。
   - Cloudflare 会自动建好 DNS 记录（CNAME 指向 `<project>.pages.dev`），一般不需要手动填。
3. **如果需要自己手动加 DNS 记录**（照这个填）：

   | 类型 | 名称 | 内容 | 代理状态 |
   |---|---|---|---|
   | CNAME | `www` | `<project>.pages.dev`（以 Cloudflare 显示为准） | 已代理（橙色云） |
   | CNAME | `@` | 同上（Cloudflare 支持 CNAME flattening） | 已代理 |

4. **推荐**：把 `kentopauto.com` 301 跳到 `www.kentopauto.com`（Cloudflare → Rules → Redirect Rules）。
5. 等 5–30 分钟生效，`https://www.kentopauto.com/` 能正常打开。
6. 免费 HTTPS 证书由 Cloudflare 自动签发。

**要买的东西**：只有域名本身（已买）。不需要另外买证书或服务器，Cloudflare Pages 免费计划够用。

---

## 6. GitHub OAuth App（Decap CMS 登录用）

`/admin` 用 GitHub 登录必须要一个 OAuth App：

1. 打开 https://github.com/settings/developers → **OAuth Apps** → **New OAuth App**
2. 填写：
   - **Application name**: `KenTop CMS`
   - **Homepage URL**: `https://www.kentopauto.com`
   - **Authorization callback URL**: `https://www.kentopauto.com/callback`  ← 必须一字不差
3. 创建后记下 **Client ID**；再点 **Generate a new client secret** 得到 **Client Secret**（只显示一次，马上存好）。
4. 打开 Cloudflare Dashboard → **Workers & Pages** → 你的项目 → **Settings** → **Environment variables**：

   | 变量名 | 值 |
   |---|---|
   | `GITHUB_CLIENT_ID` | 第 3 步的 Client ID |
   | `GITHUB_CLIENT_SECRET` | 第 3 步的 Client Secret |

5. 保存后 **redeploy 一次**（提交一次 commit，或在 Cloudflare 后台 Re-Deploy）让变量生效。

---

## 7. 常用命令速查

```bash
# 本地预览（在项目根目录）
python -m http.server 8811
# 首页         http://127.0.0.1:8811/
# 博客列表     http://127.0.0.1:8811/blog/
# 后台预览     http://127.0.0.1:8811/admin/   （本地没有 OAuth，只能看样式）

# 重建博客（读 content/blog → 生成 blog/ → 更新 sitemap）
python build_blog.py

# 一键发布文章（build + git commit + push）
python publish_blog.py content/blog/xxx.md

# 看文章列表
python publish_blog.py --list

# 重建产品页（改 build/ 数据后）
node build/build.js

# 看 git 历史
git log --oneline
```

---

## 8. 环境变量一览（Cloudflare Pages → Settings → Environment variables）

| 名称 | 用途 | 从哪里拿 |
|---|---|---|
| `GITHUB_CLIENT_ID` | GitHub OAuth App | GitHub → Settings → Developers → OAuth Apps |
| `GITHUB_CLIENT_SECRET` | 同上（保密） | 同上，只显示一次 |

> 这两个变量只存在于 Cloudflare 环境变量中，**不会进 Git 仓库，也不会写死在代码里**。
> `functions/auth.js` 和 `functions/callback.js` 只在运行时读取 `env.GITHUB_CLIENT_ID` / `env.GITHUB_CLIENT_SECRET`。

---

## 9. 这个站点已经具备的 SEO / GEO

- 374 个页面：唯一 `<title>`、唯一 `meta description`、`canonical`、Open Graph、Twitter Card
- 首页 + 内页：`Organization`、`BreadcrumbList`、`FAQPage`（368 页）
- 产品页：`Product` 结构化数据（362 页）
- 博客文章：`Article` + `BreadcrumbList` + `Organization`
- `sitemap.xml`（含图片扩展）、`robots.txt`（允许 GPTBot / ClaudeBot / PerplexityBot 等 AI 爬虫）
- `llms.txt`（GEO）：给大模型看的站点说明和 URL 清单
- `404.html`：品牌风格，带回到产品/博客的入口
- 全站 WhatsApp 链接统一 `wa.me/8618826277971`，图片都带 alt
