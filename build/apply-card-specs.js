/* ==========================================================================
   apply-card-specs.js — 把产品卡里的长描述 + chips 换成参数行（dl.pc-specs）

   处理两个文件：index.html、wordpress-theme/kentop/front-page.php
   幂等：已有 dl.pc-specs 的卡跳过。
   ========================================================================== */
'use strict';

const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const SPECS = require('./card-specs.js');

const FILES = ['index.html', path.join('wordpress-theme', 'kentop', 'front-page.php')];

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function renderDl(rows) {
  if (!rows || !rows.length) return '';
  const items = rows
    .map(([k, v]) => `<div><dt>${esc(k)}</dt>${v ? `<dd>${esc(v)}</dd>` : '<dd class="is-empty">—</dd>'}</div>`)
    .join('');
  return `<dl class="pc-specs">${items}</dl>`;
}

function processFile(file) {
  const p = path.join(ROOT, file);
  let s = fs.readFileSync(p, 'utf8');
  const artRe = /<article\b[^>]*class="product-card"[^>]*>[\s\S]*?<\/article>/g;
  let changed = 0;
  let updated = 0;
  let missing = 0;

  s = s.replace(artRe, (art) => {
    const pidM = art.match(/data-pid="([^"]+)"/);
    if (!pidM) { missing++; return art; }
    const pid = pidM[1];
    const rows = SPECS[pid];
    if (!rows || !rows.length) { missing++; return art; }

    // 已有参数行：直接换内容（抬头会随 SCHEMA 变化）
    if (art.includes('class="pc-specs"')) {
      updated++;
      return art.replace(/<dl class="pc-specs">[\s\S]*?<\/dl>/, renderDl(rows));
    }

    const h3End = art.indexOf('</h3>');
    const linkIdx = art.indexOf('class="card-link"');
    if (h3End < 0 || linkIdx < 0) { missing++; return art; }

    const head = art.slice(0, h3End + 5);
    const tail = art.slice(art.lastIndexOf('<a', linkIdx));
    const indentM = art.match(/\n(\s*)<p[^>]*class="product-code"/);
    const ind = indentM ? indentM[1] : '              ';

    changed++;
    return head + '\n' + ind + renderDl(rows) + '\n' + ind + tail;
  });

  fs.writeFileSync(p, s, 'utf8');
  console.log(file, 'inserted', changed, 'updated', updated, 'missing', missing);
}

FILES.forEach(processFile);
