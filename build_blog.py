#!/usr/bin/env python3
"""Build the KenTop blog.

  content/blog/*.md  ->  blog/<slug>/index.html  +  blog/index.html
                       +  sitemap.xml (blog entries refreshed)

One command:   python build_blog.py
Add a post:    content/blog/my-post.md  then run this script.
"""
from __future__ import annotations

import html
import json
import re
import sys
from datetime import date as _date, datetime, timezone
from pathlib import Path

import markdown

ROOT = Path(__file__).resolve().parent
CONTENT = ROOT / "content" / "blog"
OUT = ROOT / "blog"
SITEMAP = ROOT / "sitemap.xml"

SITE = "https://www.kentopauto.com"
BRAND = "KenTop Auto"
WA = "https://wa.me/8618826277971"
WA_TEXT = "Hello%20KenTop%2C%20I%20have%20a%20question%20about%20A%2FC%20parts."

OG_DEFAULT = SITE + "/assets/img/og-cover.jpg"


# ---------------------------------------------------------------- front matter

def parse_front_matter(text: str):
    """Return (meta dict, body str). Handles simple key: value and [a, b] lists."""
    if not text.startswith("---"):
        return {}, text
    parts = text.split("---", 2)
    if len(parts) < 3:
        return {}, text
    raw, body = parts[1], parts[2]
    meta = {}
    key = None
    buf = []
    for line in raw.splitlines():
        if not line.strip():
            continue
        m = re.match(r"^([A-Za-z_][\w-]*):\s*(.*)$", line)
        if m and not line.startswith((" ", "\t")):
            if key:
                meta[key] = _coerce("\n".join(buf) if key == "body" else buf[-1] if buf else "")
            key, val = m.group(1).lower(), m.group(2).strip()
            buf = [val] if val else []
        else:
            buf.append(line.strip())
    if key:
        meta[key] = _coerce("\n".join(buf) if key == "body" else buf[-1] if buf else "")
    return meta, body.strip()


def _coerce(v: str):
    v = v.strip()
    if v[:1] in ('"', "'") and v[-1:] == v[:1]:
        v = v[1:-1]
    if v.startswith("[") and v.endswith("]"):
        inner = v[1:-1]
        return [x.strip().strip("'\"") for x in inner.split(",") if x.strip()]
    return v


def parse_date(s: str):
    s = (s or "").strip()
    for fmt in ("%Y-%m-%d", "%Y-%m-%d %H:%M", "%Y-%m-%dT%H:%M", "%Y/%m/%d", "%d %b %Y"):
        try:
            return datetime.strptime(s, fmt).date()
        except ValueError:
            pass
    return _date.today()


def reading_time(body: str) -> int:
    words = len(re.findall(r"\w+", body))
    return max(1, round(words / 220))


# --------------------------------------------------------------------- rendering

def esc(s: str) -> str:
    return html.escape(s or "", quote=True)


def shorten(s: str, n: int) -> str:
    s = (s or "").strip().replace("\n", " ")
    if len(s) <= n:
        return s
    cut = s[:n].rsplit(" ", 1)[0].rstrip(",;:.")
    return cut + "…"


def md_to_html(body: str) -> str:
    md = markdown.Markdown(extensions=["extra", "sane_lists", "smarty"])
    return md.convert(body)


def head_html(*, title, desc, canonical, og_type="article", image=OG_DEFAULT,
              image_alt="", published=None, modified=None, extra_ld=""):
    img_alt = esc(image_alt or title)
    parts = [
        '<!doctype html>',
        '<html lang="en">',
        '<head>',
        '<meta charset="utf-8">',
        '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">',
        '<meta name="theme-color" content="#0A1E38">',
        f'<title>{esc(title)}</title>',
        f'<meta name="description" content="{esc(desc)}">',
        f'<link rel="canonical" href="{esc(canonical)}">',
        '<meta name="robots" content="index, follow, max-image-preview:large">',
        '<meta name="author" content="KenTop Auto">',
        '<meta name="geo.region" content="CN-44">',
        '<meta name="geo.placename" content="Guangzhou">',
        f'<meta property="og:type" content="{og_type}">',
        '<meta property="og:site_name" content="KenTop Auto Air Conditioning">',
        '<meta property="og:locale" content="en_US">',
        f'<meta property="og:title" content="{esc(title)}">',
        f'<meta property="og:description" content="{esc(desc)}">',
        f'<meta property="og:image" content="{esc(image)}">',
        '<meta property="og:image:width" content="1200">',
        '<meta property="og:image:height" content="630">',
        '<meta property="og:image:type" content="image/jpeg">',
        f'<meta property="og:image:alt" content="{img_alt}">',
        f'<meta property="og:url" content="{esc(canonical)}">',
        '<meta name="twitter:card" content="summary_large_image">',
        '<meta name="twitter:site" content="@kentopac">',
        f'<meta name="twitter:title" content="{esc(title)}">',
        f'<meta name="twitter:description" content="{esc(desc)}">',
        f'<meta name="twitter:image" content="{esc(image)}">',
        f'<meta name="twitter:image:alt" content="{img_alt}">',
        '<link rel="icon" href="/assets/img/kentop-favicon.png" type="image/png">',
        '<link rel="preconnect" href="https://fonts.googleapis.com">',
        '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>',
        '<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">',
        '<link rel="stylesheet" href="/assets/css/style.css">',
        '<link rel="stylesheet" href="/assets/css/inner.css">',
        '<link rel="stylesheet" href="/assets/css/blog.css">',
    ]
    if published:
        parts.append(
            f'<meta property="article:published_time" content="{esc(published)}">')
    if modified:
        parts.append(
            f'<meta property="article:modified_time" content="{esc(modified)}">')
    if extra_ld:
        parts.append(extra_ld)
    parts += ['</head>', '<body>', '<a class="skip-link" href="#main">Skip to content</a>', '', HEADER_HTML, '', '<main id="main">']
    return "\n".join(parts)


def ld_json(obj) -> str:
    return ('<script type="application/ld+json">\n'
            + json.dumps(obj, ensure_ascii=False, indent=1)
            + '\n</script>')


def cta_band(heading, text, wa_href, label):
    return f'''    <div class="cta-band">
  <div>
    <h2>{esc(heading)}</h2>
    <p>{esc(text)}</p>
  </div>
  <a class="btn btn-primary" href="{esc(wa_href)}" target="_blank" rel="noopener">{esc(label)}
    <svg class="btn-ico" viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h11M11 5l5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="square"/></svg>
  </a>
</div>'''


def _site_header() -> str:
    """Pull the homepage header (logo + nav) into blog pages so readers can go back to the main site."""
    hp = (ROOT / "index.html").read_text(encoding="utf-8")
    m = re.search(r'<header[^>]*class="site-header"[^>]*>.*?</header>\s*<div[^>]*class="nav-backdrop"[^>]*></div>', hp, re.S)
    if not m:
        return ""
    h = m.group(0)
    h = re.sub(r'\s*data-page-node-id="[^"]*"', '', h)
    h = re.sub(r'(src|href)="assets/', r'\1="/assets/', h)
    h = h.replace('href="#home"', 'href="/"')
    h = re.sub(r'href="#(?!home)', 'href="/#', h)
    h = h.replace('class="nav-link is-active" href="/"', 'class="nav-link" href="/"')
    h = h.replace('class="nav-link" href="/blog/"', 'class="nav-link is-active" href="/blog/"')
    return h


HEADER_HTML = _site_header()


def header_block(bc_label=None):
    return HEADER_HTML


# ----------------------------------------------------------------- post pages

POST_SCRIPT = '''    <script type="application/ld+json">
{ld}
    </script>'''


def render_post(slug: str, meta: dict, body_html: str, published: _date,
                modified: _date, cover: str, cover_alt: str, excerpt: str,
                read_min: int, others, enabled_posts):
    canonical = f"{SITE}/blog/{slug}/"
    title_raw = meta.get("title", slug)
    page_title = shorten(title_raw, 56) + " | " + BRAND
    desc = shorten(meta.get("description") or excerpt or title_raw, 156)

    article_ld = {
        "@context": "https://schema.org",
        "@graph": [
            {
                "@type": "Organization",
                "@id": f"{SITE}/#organization",
                "name": "KenTop Auto Air Conditioning",
                "alternateName": "KenTop Auto",
                "url": f"{SITE}/",
                "logo": {"@type": "ImageObject", "url": f"{SITE}/assets/img/kentop-logo.png",
                         "width": 1944, "height": 496},
            },
            {
                "@type": "BreadcrumbList",
                "itemListElement": [
                    {"@type": "ListItem", "position": 1, "name": "Home", "item": f"{SITE}/"},
                    {"@type": "ListItem", "position": 2, "name": "Blog", "item": f"{SITE}/blog/"},
                    {"@type": "ListItem", "position": 3, "name": title_raw, "item": canonical},
                ],
            },
            {
                "@type": "Article",
                "headline": title_raw,
                "description": desc,
                "url": canonical,
                "mainEntityOfPage": {"@type": "WebPage", "@id": canonical},
                "datePublished": published.isoformat(),
                "dateModified": modified.isoformat(),
                "author": {"@type": "Organization", "name": "KenTop Auto Air Conditioning",
                           "url": f"{SITE}/"},
                "publisher": {"@id": f"{SITE}/#organization"},
                "image": {"@type": "ImageObject", "url": cover,
                          "width": 1200, "height": 630},
                "inLanguage": "en",
            },
        ],
    }

    ld_tag = POST_SCRIPT.format(ld=json.dumps(article_ld, ensure_ascii=False, indent=1))

    head = head_html(
        title=page_title, desc=desc, canonical=canonical, og_type="article",
        image=cover, image_alt=cover_alt or title_raw,
        published=published.isoformat(), modified=modified.isoformat(),
        extra_ld=ld_tag,
    )

    related_html = ""
    if others:
        items = []
        for o in others[:3]:
            items.append(
                f'<a class="rel-item" href="/blog/{o["slug"]}/">'
                f'<b>{esc(shorten(o["title"], 62))}</b>'
                f'<span>{o["date"].strftime("%d %b %Y").lstrip("0") if hasattr(o["date"], "strftime") else o["date"]}</span></a>')
        related_html = (
            '    <h2 style="margin-top:56px">More from the blog</h2>\n'
            '    <div class="rel-grid">\n      ' + "\n      ".join(items) + "\n    </div>\n"
        )

    cover_html = ""
    if cover:
        cover_html = (
            f'    <figure class="blog-cover" style="margin:0 0 28px">'
            f'<img src="{esc(cover)}" alt="{esc(cover_alt or title_raw)}" width="1200" height="630" '
            f'loading="lazy" decoding="async" style="width:100%;height:auto;border-radius:12px"></figure>\n')

    body = f'''{head}
<section class="page-hero">
  <div class="container">
    <nav aria-label="Breadcrumb"><ol class="crumb"><li><a href="/">Home</a></li><li><a href="/blog/">Blog</a></li><li aria-current="page">{esc(shorten(title_raw, 60))}</li></ol></nav>
    <h1>{esc(title_raw)}</h1>
    <p class="lead">{esc(excerpt)}</p>
    <p class="blog-meta" style="margin-top:12px;font-size:.8rem;letter-spacing:.04em;color:rgba(255,255,255,.72)">Published {published.strftime("%d %b %Y").lstrip("0")} &nbsp;·&nbsp; {read_min} min read &nbsp;·&nbsp; {BRAND}</p>
  </div>
</section>

<section class="page-body">
  <div class="container">
{cover_html}    <div class="prose">
{body_html}
    </div>

{related_html}
    <div class="cta-band">
  <div>
    <h2>Need the part for this job?</h2>
    <p>Send the vehicle models and quantities — we confirm the matching configuration and come back with a FOB Guangzhou quotation within 24 hours.</p>
  </div>
  <a class="btn btn-primary" href="{WA}?text={WA_TEXT}" target="_blank" rel="noopener">Get a Quote on WhatsApp
    <svg class="btn-ico" viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h11M11 5l5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="square"/></svg>
  </a>
</div>
  </div>
</section>
</main>

<script src="/assets/js/inner.js" defer></script>
</body>
</html>
'''
    return body


# ----------------------------------------------------------------- list page

def render_list(posts):
    canonical = f"{SITE}/blog/"
    page_title = "A/C Parts Blog — Buying Guides & Fitment Notes | KenTop"
    desc = ("Practical notes for A/C parts importers: choosing evaporators, condensers and "
            "compressors, matching voltage and clutch, and mixing models into one container.")

    items_ld = [
        {"@type": "ListItem", "position": i + 1,
         "url": f"{SITE}/blog/{p['slug']}/", "name": p["title"]}
        for i, p in enumerate(posts)
    ]
    ld = {
        "@context": "https://schema.org",
        "@graph": [
            {"@type": "Organization", "@id": f"{SITE}/#organization",
             "name": "KenTop Auto Air Conditioning", "alternateName": "KenTop Auto", "url": f"{SITE}/"},
            {"@type": "BreadcrumbList", "itemListElement": [
                {"@type": "ListItem", "position": 1, "name": "Home", "item": f"{SITE}/"},
                {"@type": "ListItem", "position": 2, "name": "Blog", "item": canonical}]},
            {"@type": "Blog", "name": "KenTop Auto Blog", "url": canonical,
             "description": desc, "publisher": {"@id": f"{SITE}/#organization"},
             "blogPost": items_ld},
        ],
    }
    head = head_html(title=page_title, desc=desc, canonical=canonical, og_type="website",
                     extra_ld=ld_json(ld))

    cards = []
    for p in posts:
        img = p.get("cover") or "/assets/img/og-cover.jpg"
        cards.append(f'''      <a class="cat-card" href="/blog/{p["slug"]}/">
        <figure><img src="{esc(img)}" alt="{esc(p.get("cover_alt") or p["title"])}" width="300" height="300" loading="lazy" decoding="async"></figure>
        <div>
          <h3>{esc(p["title"])}</h3>
          <p>{esc(p["excerpt"])}</p>
          <span class="cat-count">{p["date"].strftime("%d %b %Y").lstrip("0")} · {p["read_min"]} min</span>
        </div>
      </a>''')

    if not cards:
        cards_html = '      <p>No posts yet — write one in /admin or add a markdown file to content/blog/.</p>'
    else:
        cards_html = ("\n".join(cards))

    return f'''{head}
<section class="page-hero">
  <div class="container">
    <nav aria-label="Breadcrumb"><ol class="crumb"><li><a href="/">Home</a></li><li aria-current="page">Blog</li></ol></nav>
    <h1>A/C Parts Blog</h1>
    <p class="lead">Buying guides and fitment notes for importers: how to choose evaporators, condensers and compressors, how voltage and clutch specs work, and how to mix models into one container.</p>
  </div>
</section>

<section class="page-body">
  <div class="container">
    <div class="cat-grid" style="grid-template-columns:1fr">
{cards_html}
    </div>

    <div class="cta-band">
  <div>
    <h2>Send us your model list.</h2>
    <p>Tell us the vehicle models and quantities — we confirm the matching configuration and come back with a FOB Guangzhou quotation within 24 hours.</p>
  </div>
  <a class="btn btn-primary" href="{WA}?text={WA_TEXT}" target="_blank" rel="noopener">Get a Quote on WhatsApp
    <svg class="btn-ico" viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h11M11 5l5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="square"/></svg>
  </a>
</div>
  </div>
</section>
</main>

<script src="/assets/js/inner.js" defer></script>
</body>
</html>
'''


# ------------------------------------------------------------------- sitemap

def update_sitemap(posts):
    if not SITEMAP.exists() or not posts:
        return
    s = SITEMAP.read_text(encoding="utf-8", errors="ignore")
    # drop any earlier blog entries
    s = re.sub(r'\s*<url>\s*<loc>[^<]*/blog/[^<]*</loc>.*?</url>', '', s, flags=re.S)

    entries = []
    entries.append(f'''  <url>
    <loc>{SITE}/blog/</loc>
    <lastmod>{(max(p["modified"] for p in posts)).isoformat()}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.7</priority>
  </url>''')
    for p in sorted(posts, key=lambda x: x["modified"], reverse=True):
        entries.append(f'''  <url>
    <loc>{SITE}/blog/{p["slug"]}/</loc>
    <lastmod>{p["modified"].isoformat()}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.6</priority>
  </url>''')
    insert = "\n".join(entries) + "\n"
    s = s.replace("</urlset>", insert + "</urlset>")
    SITEMAP.write_text(s, encoding="utf-8")


# ---------------------------------------------------------------------- main

def collect():
    posts = []
    if not CONTENT.exists():
        return posts
    for f in sorted(CONTENT.glob("*.md")):
        raw = f.read_text(encoding="utf-8", errors="ignore")
        meta, body = parse_front_matter(raw)
        if not meta.get("title"):
            print(f"skip {f.name}: no title in front matter")
            continue
        slug = (meta.get("slug") or f.stem).strip().lower().replace(" ", "-")
        body_html = md_to_html(body)
        published = parse_date(meta.get("date", ""))
        modified = parse_date(meta.get("updated", meta.get("date", ""))) if meta.get("updated") else published
        cover = meta.get("cover_image") or ""
        excerpt = meta.get("excerpt") or meta.get("description") or shorten(re.sub(r"<[^>]+>", " ", body_html), 190)
        posts.append({
            "slug": slug, "title": meta["title"], "meta": meta, "body": body,
            "body_html": body_html, "date": published, "modified": modified,
            "cover": cover, "cover_alt": meta.get("cover_alt", ""),
            "excerpt": excerpt, "read_min": reading_time(body),
        })
    posts.sort(key=lambda p: p["date"], reverse=True)
    return posts


def main():
    posts = collect()
    OUT.mkdir(exist_ok=True)

    for p in posts:
        d = OUT / p["slug"]
        d.mkdir(exist_ok=True)
        others = [o for o in posts if o["slug"] != p["slug"]]
        html = render_post(p["slug"], p["meta"], p["body_html"], p["date"], p["modified"],
                           p["cover"] or OG_DEFAULT, p["cover_alt"], p["excerpt"],
                           p["read_min"], others, posts)
        (d / "index.html").write_text(html, encoding="utf-8")

    (OUT / "index.html").write_text(render_list(posts), encoding="utf-8")
    update_sitemap(posts)
    print(f"blog: {len(posts)} post(s) -> blog/<slug>/index.html, blog/index.html, sitemap.xml")


if __name__ == "__main__":
    main()
