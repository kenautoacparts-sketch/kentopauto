/* ==========================================================================
   spec-gaps.js — 参数缺口清单

   卡片抬头已全部列出（缺值为空占位），本脚本统计每个型号缺哪几项，
   输出 build/spec-gaps.csv，并在控制台按品类汇总。
   ========================================================================== */
'use strict';

const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');

const SPECS = require('./card-specs.js');
const { PARKING } = require('./universal.data.js');
const CATALOGUE = require('./catalogue.data.js');

const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const m = html.match(/<script[^>]*id="productData"[^>]*>([\s\S]*?)<\/script>/);
const productData = JSON.parse(m[1]);

/* 名称与分类 */
const meta = {};
const KIND_LABEL = {
  evap: 'Evaporator (universal)',
  comp: 'Compressor (universal)',
  cd: 'Condenser (universal)',
  kit: 'AC Kit',
  pac: 'Parking A/C',
};
for (const [pid, p] of Object.entries(productData)) {
  meta[pid] = { code: p.code || '', title: p.title || '', kind: KIND_LABEL[pid.split('-')[0]] || pid.split('-')[0] };
}
for (const p of PARKING) {
  meta[p.pid] = { code: p.code || '', title: p.title || '', kind: 'Parking A/C' };
}
const slug = (s) => (s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
for (const c of CATALOGUE) {
  const base = `${slug(c.brand)}-${slug(c.model)}`;
  meta[`ev-${base}`] = { code: '', title: `${c.brand} ${c.model}`, kind: 'Vehicle · Evaporator' };
  meta[`comp-${base}`] = { code: '', title: `${c.brand} ${c.model}`, kind: 'Vehicle · Compressor' };
  meta[`cond-${base}`] = { code: '', title: `${c.brand} ${c.model}`, kind: 'Vehicle · Condenser' };
}

/* 统计 */
const csv = [['pid', 'code', 'title', 'category', 'filled', 'total', 'missing_fields']];
const byKind = {};
let totalCells = 0;
let filledCells = 0;

for (const [pid, rows] of Object.entries(SPECS)) {
  const info = meta[pid] || { code: '', title: '', kind: 'unknown' };
  const miss = rows.filter(([, v]) => !v).map(([k]) => k);
  const filled = rows.length - miss.length;
  totalCells += rows.length;
  filledCells += filled;

  const k = info.kind;
  byKind[k] = byKind[k] || { cards: 0, fields: {}, cells: 0, filled: 0 };
  byKind[k].cards++;
  byKind[k].cells += rows.length;
  byKind[k].filled += filled;
  for (const [label, v] of rows) {
    byKind[k].fields[label] = byKind[k].fields[label] || { miss: 0, total: 0 };
    byKind[k].fields[label].total++;
    if (!v) byKind[k].fields[label].miss++;
  }

  csv.push([pid, info.code, info.title, info.kind, filled, rows.length, miss.join(' | ')]);
}

const esc = (s) => `"${String(s).replace(/"/g, '""')}"`;
fs.writeFileSync(
  path.join(__dirname, 'spec-gaps.csv'),
  csv.map((r) => r.map(esc).join(',')).join('\n') + '\n',
  'utf8'
);

/* 控制台汇总 */
console.log(`卡片 ${Object.keys(SPECS).length} 张，参数格 ${filledCells}/${totalCells} 已填（${((filledCells / totalCells) * 100).toFixed(1)}%）\n`);
for (const [k, v] of Object.entries(byKind)) {
  console.log(`── ${k}（${v.cards} 张，已填 ${v.filled}/${v.cells}）`);
  for (const [label, f] of Object.entries(v.fields)) {
    const pct = ((1 - f.miss / f.total) * 100).toFixed(0);
    console.log(`   ${label.padEnd(14)} 缺 ${String(f.miss).padStart(3)}/${String(f.total).padEnd(3)}  有值 ${pct}%`);
  }
  console.log('');
}
console.log('清单已写入 build/spec-gaps.csv');

/* ------------------------------------------------------- Markdown 汇总 */
const lines = [];
lines.push('# 参数缺口清单', '');
lines.push(`生成时间：${new Date().toISOString().slice(0, 10)}　卡片 ${Object.keys(SPECS).length} 张，参数格 ${filledCells}/${totalCells} 已填（${((filledCells / totalCells) * 100).toFixed(1)}%）`, '');
lines.push('> 卡片抬头已全部列出，页面空值显示为「—」。下表即页面上能看到的空缺。', '');

for (const [k, v] of Object.entries(byKind)) {
  lines.push(`## ${k}（${v.cards} 张，已填 ${v.filled}/${v.cells}）`, '');
  lines.push('| 字段 | 缺失 | 占比 |', '|---|---|---|');
  for (const [label, f] of Object.entries(v.fields)) {
    lines.push(`| ${label} | ${f.miss} / ${f.total} | ${((f.miss / f.total) * 100).toFixed(0)}% 缺 |`);
  }
  lines.push('');
  // 通用件逐条列出缺项；车型卡只列前 8 个
  const items = Object.entries(SPECS)
    .filter(([pid]) => (meta[pid] || {}).kind === k)
    .map(([pid, rows]) => {
      const miss = rows.filter(([, val]) => !val).map(([lab]) => lab);
      return miss.length ? `- \`${(meta[pid] || {}).code || pid}\` ${(meta[pid] || {}).title || ''} — 缺 ${miss.join(' / ')}` : null;
    })
    .filter(Boolean);
  const isVehicle = k.startsWith('Vehicle');
  const shown = isVehicle ? items.slice(0, 8) : items;
  lines.push(...shown);
  if (isVehicle && items.length > shown.length) lines.push(`- …其余 ${items.length - shown.length} 个车型同样缺该字段，见 spec-gaps.csv`);
  lines.push('');
}

fs.writeFileSync(path.join(__dirname, 'spec-gaps.md'), lines.join('\n'), 'utf8');
console.log('汇总已写入 build/spec-gaps.md');

/* --------------------------------------------- 外部查证（淘宝/阿里/海外目录） */
const EXT = require('./external-specs.js');
const MATCH_LABEL = { exact: '尺寸+制冷量吻合', partial: '同型号、尺寸或参数有差异', conflict: '同型号多版本，明显不一致', none: '公开渠道查不到' };

const ext = [];
ext.push('', '---', '', '## 外部查证结果（2026-12-06）', '');
ext.push('来源：阿里巴巴国际站、1688/淘宝、canwellauto、promarkautoparts、intl2008、simplicityair 等公开页面。', '');
ext.push('| 型号 | 我们的规格 | 查证结论 | 说明 |', '|---|---|---|---|');
for (const [code, v] of Object.entries(EXT)) {
  const ours = [v.ours.size, v.ours.cooling, v.ours.airflow].filter(Boolean).join(' / ') || '—';
  ext.push(`| ${code} | ${ours} | ${MATCH_LABEL[v.match]} | ${v.note} |`);
}
ext.push('');
ext.push('### 为什么没有直接填进去', '');
ext.push('1. **同一型号在市场上存在多个版本**。BEU-228-100 在三个来源分别是 675×275×130、680×285×143，我们工厂规格表是 805×340×140，三个都不一样。填任何一个都可能与实物不符。');
ext.push('2. **部分来源整站复制粘贴**。canwellauto 的 404、405、432、450 四个不同型号，风量全写 562/586 m³/h，明显是模板错误，不能采信。');
ext.push('3. **我们的自编型号搜不到**。CD-2400、CD-1800、CD-3000 在阿里和 1688 没有同名产品，市面上同类双风扇总成尺寸从 559×305 到 697×308 不等。');
ext.push('4. **填错的代价大于空着**。客户按卡片尺寸下单，收到货装不上就是退货加运费，还会影响店铺评分。', '');
ext.push('### 建议的补数据方式（按成本从低到高）', '');
ext.push('| 缺什么 | 涉及型号 | 怎么补 |', '|---|---|---|');
ext.push('| 蒸发器风量 15 项 | 432、440、480 系列 5 款、505、506、600 遥控、Heatwave-003、BC868、ZL-530/326/900 | 向工厂要一份带风量列的完整规格表（现有表格这一列是空的） |');
ext.push('| 冷凝器尺寸 8 项 | CD-2400 / 1800 / 3000 / FAN-24 / ROOF-1 / PF-300 / VAN-12 / SERP | 卷尺量一台样机，长×宽×厚三个数即可 |');
ext.push('| 压缩机功率 8 项 | SD-508、SD-7H15、5H09、5H14、TM-16/21/31、CL-24V | 皮带机填轴功率（kW @ 转速），需工厂台架数据；TM 系列定性待确认 |');
ext.push('| 车型卡 OE 90 车型 × 3 类 | 全部商用车/乘用车车型卡 | 按车型逐批查原厂零件目录，已填 Toyota 4 款 |');

fs.appendFileSync(path.join(__dirname, 'spec-gaps.md'), ext.join('\n'), 'utf8');
console.log('外部查证已并入 build/spec-gaps.md');
