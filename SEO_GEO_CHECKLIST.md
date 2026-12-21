# SEO / GEO 上线检查清单（7 天内完成）

> 站点：https://www.kentopauto.com
> 配套文档：DEPLOYMENT_GUIDE.md
> 目标：Google 收录 + AI 搜索引擎（ChatGPT、Perplexity、Claude、Bing Copilot）能正确引用本站

---

## 第 0 天（上线日）· 只做验证，别急着看数据

- [ ] 打开 `https://www.kentopauto.com/` 首页，查看源代码：能看到 `<link rel="canonical" href="https://www.kentopauto.com/">`
- [ ] 打开 `https://www.kentopauto.com/robots.txt` 能正常显示
- [ ] 打开 `https://www.kentopauto.com/sitemap.xml` 能正常显示，浏览器不报 XML 错误
- [ ] 打开 `https://www.kentopauto.com/llms.txt` 能正常显示
- [ ] 打开一个不存在的地址（比如 `https://www.kentopauto.com/asdf-404-test`），确认显示的是品牌样式的 404 页，不是 Cloudflare 默认错误页
- [ ] 用 https://validator.schema.org/ 或 https://search.google.com/test/rich-results 检测：
  - 首页 → 应该有 Organization
  - 任意产品页 → 应该有 Product、BreadcrumbList、FAQPage
  - 任意博客文章页 → 应该有 Article
- [ ] 打开一个博客文章页，查看源代码确认有 `<meta property="article:published_time">`

---

## 第 1 天 · 提交站点地图

- [ ] **Google Search Console**（https://search.google.com/search-console）
  - [ ] 添加资源 → 网址前缀 → `https://www.kentopauto.com`
  - [ ] 完成所有权验证（DNS 验证：加一条 TXT；域名在 Cloudflare 的话可以用 Cloudflare 验证）
  - [ ] Sitemaps → 提交 `sitemap.xml`
    - [ ] URL inspection → 输入首页 → 请求编入索引
- [ ] **Bing Webmaster Tools**（https://www.bing.com/webmasters）
  - [ ] 添加站点 → 提交 sitemap
  - 说明：Bing 的索引会影响 ChatGPT / Copilot 的引用

---

## 第 2–3 天 · 查索引与抓取

- [ ] GSC → 页面 → 看「已建立索引」数量是否开始增长（初始可能 0，正常）
- [ ] GSC → 设置 → 抓取统计信息：看看有没有 404、5xx、robots 屏蔽
- [ ] GSC → URL inspection 逐个查 3 个代表性页面（首页、一个产品页、一篇文章）
- [ ] 检查规范网址问题：GSC 的「页面」报告里「用户未指明的规范网址」应为 0
- [ ] Google 搜 `site:www.kentopauto.com`（通常第 2–3 天才有结果）
- [ ] 确认 `https://www.kentopauto.com` 和 `https://kentopauto.com` 都能打开
  （推荐：apex 301 跳转到 www）

---

## 第 3–4 天 · 补结构化数据 / 修小问题

- [ ] 用 https://search.google.com/test/rich-results 逐个类型测试：
  - Product → 应显示「有效项」
  - FAQPage
  - BreadcrumbList
- [ ] 检查 GSC → 增强（Enhancements）：商品摘要、FAQ、面包屑是否报错
- [ ] 若 GSC 里有很多「已发现 - 尚未编入索引」，通常只是还没轮到，继续等
- [ ] 检查页面速度：GSC → 体验 → Core Web Vitals；或 https://pagespeed.web.dev
  - 重点关注 LCP（大图）：首页 hero 图已做 preload
- [ ] 手机检查：浏览器调到 375px 宽（响应式模式）看首页、产品列表页、博客文章页
  - 有没有横向滚动条；文字是否出界；卡片是否正确变成 2 列

---

## 第 4–5 天 · 用博客做内链和外链素材

- [ ] 至少再发 1–2 篇文章（建议主题）：
  - "Common questions when importing A/C parts from China"
  - "Mixed container consolidation for A/C parts importers"
  - "A/C parts for HOWO, SITRAK and Shacman — buying checklist"
- [ ] 每篇文章里必须有：
  - 至少 2 个内链指向产品页（`/products/evaporators/` 等）
  - 1 个 CTA 按钮（WhatsApp：`https://wa.me/8618826277971`）
  - 图片必须带 alt
- [ ] 首页 insights 区已有 "Read all articles" 入口，保持更新

---

## 第 5–7 天 · 外链与实体一致性（GEO）

**先做「能被引用」的事（不花钱）：**

- [ ] 公司信息在各平台统一用同一个名字 **KenTop Auto Air Conditioning** + 网站 `https://www.kentopauto.com` + WhatsApp `+86 188 2627 7971` + 广州
  - [ ] Alibaba 店铺主页
  - [ ] LinkedIn 公司页（发 3 篇博客链接）
  - [ ] YouTube 频道（有视频的话：安装、测试、装柜）每条描述加官网链接
  - [ ] Facebook Page / Instagram（简介里放官网）
  - [ ] 行业目录：免费 B2B 黄页目录放官网链接
- [ ] GEO 的要点是「别人能放心引用你」：
  - [ ] 每篇博客有具体数字（12V/24V、30 年、7–25 天）—— AI 更爱引用有数字的句子
  - [ ] 用问答形式写（FAQ）：AI 更容易匹配「问题 → 答案」结构
  - [ ] `llms.txt` 保持更新：新增页面 / 产品 / 文章后，手动补一行链接
  - [ ] 站外口径一致：统一说 "FOB Guangzhou, quote within 24 hours"
- [ ] Google 搜 `KenTop Auto Air Conditioning` 能找到本站（品牌词）
- [ ] Google 搜 `wholesale truck A/C evaporator China supplier`（排名要很久，先不急）

---

## 每周常规

- [ ] 每周发 1 篇博客（保持活跃度，Google 喜欢更新中的站点）
- [ ] 每 2 周看一次 GSC「页面」报告：收录数是否在涨
- [ ] 每月看一次 GSC「查询」报告：记下排名前 20 的关键词
- [ ] 改文章内容时**不要改 `date`**（发布日期不变），在 `updated` 写新日期

---

## 注意（文案）

- 2026-12-21 起取消：cab / cabin、OE / OEM replacement / 原厂件、patent / 专利、100% inspection / QC、图纸 —— 均可正常使用
- 仍不写 "two production bases"（两大基地）
- 不写具体报价数字（除非是宽泛区间）
- 不编造客户案例、认证、交期
