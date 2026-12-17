#!/usr/bin/env node
/* ==========================================================================
   sync-static-cards.js —— 把最新参数值刷进首页「手写区」的通用件卡片

   首页有两种卡：
     ① 注入区内（<!-- catalogue:cards:start/end -->）：build-catalogue.js 生成，无需本脚本
     ② 注入区外：Ken 手写的 34 张通用蒸发器卡，页面编辑器管理，本脚本负责同步

   只改 <dl class="pc-specs"> 里的文字，div/dt/dd 上原有的属性
   （data-page-node-id 等）全部保留，编辑器不会认不出节点。
   ========================================================================== */
'use strict';

const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const FILE = path.join(ROOT, 'index.html');
const SPECS = require('./card-specs.js');

const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

let html = fs.readFileSync(FILE, 'utf8');
const startMark = '<!-- catalogue:cards:start -->';
const endMark = '<!-- catalogue:cards:end -->';
const si = html.indexOf(startMark);
const ei = html.indexOf(endMark);
if (si < 0 || ei < 0) throw new Error('首页缺少 catalogue 注入标记');

/* 只处理注入区之前的部分（34 张手写卡都在这里） */
let head = html.slice(0, si);
const tail = html.slice(si);

let updated = 0;
const skipped = [];

/* 逐张 article 处理：按 data-pid 找到对应参数行 */
head = head.replace(/<article\b[^>]*class="[^"]*product-card[^"]*"[^>]*>[\s\S]*?<\/article>/g, (art) => {
  const pid = (art.match(/data-pid="([^"]+)"/) || [])[1];
  if (!pid) return art;
  const rows = SPECS[pid];
  if (!rows || !rows.length) {
    if (/pc-specs/.test(art)) skipped.push(pid);
    return art;
  }
  const dlMatch = art.match(/<dl\b[^>]*class="[^"]*pc-specs[^"]*"[^>]*>[\s\S]*?<\/dl>/);
  if (!dlMatch) return art;

  const oldDl = dlMatch[0];
  const dlOpen = (oldDl.match(/^<dl\b[^>]*>/) || ['<dl class="pc-specs">'])[0];

  /* 记住每个抬头原有的属性，重建时复用，保住编辑器节点 id */
  const keep = {};
  const divRe = /<div\b([^>]*)>\s*<dt\b([^>]*)>([\s\S]*?)<\/dt>\s*<dd\b([^>]*)>([\s\S]*?)<\/dd>\s*<\/div>/g;
  let m;
  while ((m = divRe.exec(oldDl))) {
    const label = m[3].replace(/<[^>]+>/g, '').trim();
    keep[label] = { div: m[1], dt: m[2], dd: m[4] };
  }

  const inner = rows
    .map(([k, v]) => {
      const a = keep[k] || { div: '', dt: '', dd: '' };
      const cls = (a.dd.match(/class="([^"]*)"/) || [, ''])[1]
        .split(/\s+/)
        .filter((c) => c && c !== 'is-empty')
        .join(' ');
      let ddAttr = a.dd;
      if (v) {
        ddAttr = cls ? ddAttr.replace(/class="[^"]*"/, `class="${cls}"`) : ddAttr.replace(/\s*class="[^"]*"/, '');
        return `<div${a.div}><dt${a.dt}>${esc(k)}</dt><dd${ddAttr}>${esc(v)}</dd></div>`;
      }
      const newCls = cls ? cls + ' is-empty' : 'is-empty';
      ddAttr = /class="/.test(ddAttr)
        ? ddAttr.replace(/class="[^"]*"/, `class="${newCls}"`)
        : `${ddAttr} class="${newCls}"`;
      return `<div${a.div}><dt${a.dt}>${esc(k)}</dt><dd${ddAttr}>—</dd></div>`;
    })
    .join('');

  const newDl = dlOpen + inner + '</dl>';
  if (newDl === oldDl) return art;
  updated++;
  return art.replace(oldDl, newDl);
});

html = head + tail;
fs.writeFileSync(FILE, html, 'utf8');
console.log(`手写区卡片同步：改动 ${updated} 张` + (skipped.length ? `，无参数数据跳过 ${skipped.length} 张（${skipped.join(', ')}）` : ''));
