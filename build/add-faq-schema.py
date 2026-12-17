#!/usr/bin/env python3
"""Add FAQPage JSON-LD to pages that show a <details> FAQ block but lack the schema."""
import glob, html, json, re, sys

def clean(s: str) -> str:
    s = re.sub(r'<[^>]+>', '', s)
    return html.unescape(s).strip()

def faq_pairs(page: str):
    pairs = []
    for m in re.finditer(r'<details>\s*<summary>(.*?)</summary>\s*<div class="faq-a">(.*?)</div>\s*</details>', page, re.S):
        q, a = clean(m.group(1)), clean(m.group(2))
        if q and a:
            pairs.append((q, a))
    return pairs

def main():
    files = [f for f in glob.glob('**/index.html', recursive=True) if not f.startswith('build')]
    touched = 0
    for f in files:
        s = open(f, encoding='utf-8', errors='ignore').read()
        if '"FAQPage"' in s or 'class="faq"' not in s:
            continue
        pairs = faq_pairs(s)
        if not pairs:
            continue
        block = {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            "mainEntity": [
                {"@type": "Question", "name": q,
                 "acceptedAnswer": {"@type": "Answer", "text": a}}
                for q, a in pairs
            ],
        }
        tag = '<script type="application/ld+json">\n' + json.dumps(block, ensure_ascii=False, indent=1) + '\n</script>\n'
        s = s.replace('</head>', tag + '</head>', 1)
        open(f, 'w', encoding='utf-8').write(s)
        touched += 1
    print('pages receiving FAQPage:', touched)

if __name__ == '__main__':
    main()
