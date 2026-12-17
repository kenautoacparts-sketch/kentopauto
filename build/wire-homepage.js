/* ==========================================================================
   Wire the homepage into the new page hierarchy:
   - product card titles link to their model page
   - footer product-range links point to the category pages
   - footer "Explore" gains About / Quality Control / FAQ
   - meta description no longer claims patents
   Idempotent: safe to run more than once.
   Usage: node build/wire-homepage.js
   ========================================================================== */
'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const file = path.join(ROOT, 'index.html');
let html = fs.readFileSync(file, 'utf8');
const before = html;

const slugify = (s) =>
  String(s)
    .toLowerCase()
    .replace(/·/g, '-')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const CAT_DIR = { evap: 'evaporators', cd: 'condensers', comp: 'compressors', kit: 'ac-kits' };

const productData = JSON.parse(
  html.match(/<script type="application\/json" id="productData">([\s\S]*?)<\/script>/)[1]
);

const urlByPid = {};
Object.entries(productData).forEach(([pid, d]) => {
  const prefix = pid.split('-')[0];
  urlByPid[pid] = `/products/${CAT_DIR[prefix]}/${slugify(d.code)}/`;
});

/* 1. product card h3 -> link to model page --------------------------------- */
let linked = 0;
html = html.replace(
  /<article class="product-card[^"]*" data-pid="([^"]+)"([\s\S]*?)<\/article>/g,
  (block, pid, rest) => {
    const url = urlByPid[pid];
    if (!url) return block;
    const newRest = rest.replace(/<h3([^>]*)>([\s\S]*?)<\/h3>/, (m, attrs, inner) => {
      if (/<a\s/.test(inner)) return m;
      linked += 1;
      return `<h3${attrs}><a href="${url}">${inner.trim()}</a></h3>`;
    });
    return `<article class="product-card${block.match(/^<article class="product-card([^"]*)"/)[1]}" data-pid="${pid}"${newRest}</article>`;
  }
);

/* 2. footer product-range links -> category pages -------------------------- */
const FOOTER_MAP = [
  ['Evaporators', '/products/evaporators/'],
  ['Condensers', '/products/condensers/'],
  ['Compressors', '/products/compressors/'],
  ['Complete AC System', '/products/ac-kits/'],
];
FOOTER_MAP.forEach(([label, url]) => {
  const re = new RegExp(
    '<li([^>]*)><a href="#products"([^>]*)>' + label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '</a></li>'
  );
  html = html.replace(re, `<li$1><a href="${url}"$2>${label}</a></li>`);
});

/* 3. footer Explore: add trust pages -------------------------------------- */
if (!html.includes('href="/about/"')) {
  html = html.replace(
    /(<li[^>]*><a href="#products"[^>]*>Products<\/a><\/li>)/,
    `$1
        <li><a href="/products/">All Products</a></li>
        <li><a href="/about/">About KenTop</a></li>
        <li><a href="/quality-control/">Quality Control</a></li>
        <li><a href="/faq/">Sourcing FAQ</a></li>`
  );
}

/* 4. drop data-tab from the rewritten category links (it would hijack them) */
html = html.replace(/(<li[^>]*><a href="\/products\/[a-z-]+\/") data-tab="[^"]*"/g, '$1');

/* 5. meta description: drop the patent claim ------------------------------ */
html = html.replace(
  /(<meta name="description" content=")[^"]*(")/,
  '$1Automotive AC systems from Guangzhou: matched evaporators, condensers and compressors, 100% on-site QC, mixed containers and FORM E.$2'
);

fs.writeFileSync(file, html, 'utf8');

console.log(`✓ cards linked to model pages: ${linked}`);
console.log(`✓ changed: ${before !== html}`);
console.log('  footer product links:', FOOTER_MAP.map(([l, u]) => l + '→' + u).join(', '));
