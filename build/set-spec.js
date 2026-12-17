#!/usr/bin/env node
/* ==========================================================================
   set-spec.js —— 手动改产品卡数值（写进 build/manual-specs.json，不会被生成器冲掉）

   用法
     node build/set-spec.js --find g23                按关键词找 pid / 产品编号
     node build/set-spec.js --list evap-g23           看这张卡当前所有参数
     node build/set-spec.js evap-g23 "Air flow=400 CFM" "Cooling=2200 W"
     node build/set-spec.js evap-g23 "Cooling="       值留空 = 强制清空这一格

   改完会自动重建：card-specs.json → 首页卡片 → 型号页 + sitemap
   加 --no-build 只写文件不重建。
   ========================================================================== */
'use strict';

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
const FILE = path.join(__dirname, 'manual-specs.json');
const args = process.argv.slice(2);

function load() {
  if (!fs.existsSync(FILE)) return { _readme: '人工填写的产品卡数值，优先级最高。' };
  return JSON.parse(fs.readFileSync(FILE, 'utf8'));
}
function save(obj) {
  fs.writeFileSync(FILE, JSON.stringify(obj, null, 2) + '\n', 'utf8');
}
function die(msg) {
  console.error(msg);
  process.exit(1);
}

/* ---- --find：按关键词搜 pid ---- */
if (args[0] === '--find' || args[0] === '-f') {
  const kw = (args[1] || '').toLowerCase();
  if (!kw) die('用法：node build/set-spec.js --find g23');
  const specs = require('./card-specs.js');
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const hits = [];
  for (const pid of Object.keys(specs)) {
    if (pid.includes(kw)) { hits.push([pid, '']); continue; }
  }
  // 再从首页卡片补上产品编号 / 车型，方便认
  const cardRe = /data-pid="([^"]+)"[^>]*data-code="([^"]*)"[^>]*data-oe="([^"]*)"/g;
  const map = {};
  let m;
  while ((m = cardRe.exec(html))) map[m[1]] = m[2];
  const seen = new Set(hits.map((h) => h[0]));
  for (const [pid, code] of Object.entries(map)) {
    if (code && code.toLowerCase().includes(kw) && !seen.has(pid)) hits.push([pid, code]);
  }
  if (!hits.length) die('没找到匹配的 pid，换个关键词（产品编号如 EV-TOY-HIACE，或 pid 片段如 zl530）');
  console.log('匹配 ' + hits.length + ' 个：');
  for (const [pid, code] of hits) console.log('  ' + pid + (code ? '  (' + code + ')' : ''));
  process.exit(0);
}

/* ---- --list：看某张卡当前参数 ---- */
if (args[0] === '--list' || args[0] === '-l') {
  const pid = args[1];
  if (!pid) die('用法：node build/set-spec.js --list evap-g23');
  const specs = require('./card-specs.js');
  const rows = specs[pid];
  if (!rows) die('没有这张卡：' + pid + '（用 --find 搜一下）');
  const manual = load()[pid] || {};
  console.log(pid);
  for (const [k, v] of rows) {
    const tag = Object.prototype.hasOwnProperty.call(manual, k) ? '  ← 人工值' : '';
    console.log('  ' + (k + '              ').slice(0, 14) + (v || '（空）') + tag);
  }
  process.exit(0);
}

/* ---- 主流程：pid + 若干 "抬头=值" ---- */
if (!args.length) {
  console.log(fs.readFileSync(__filename, 'utf8').split('=====')[2].replace(/^\s*\n/, ''));
  process.exit(0);
}

const pid = args[0];
const pairs = args.slice(1);
const noBuild = pairs.includes('--no-build');
const clean = pairs.filter((p) => p !== '--no-build');

const specs = require('./card-specs.js');
if (!specs[pid]) die('没有这张卡：' + pid + '（用 --find 搜一下）');
const known = specs[pid].map((r) => r[0]);

const obj = load();
const entry = obj[pid] || {};
const changed = [];
for (const p of clean) {
  const i = p.indexOf('=');
  if (i < 1) die('格式不对：' + p + '  应为 "抬头=值"，例如 "Air flow=400 CFM"');
  const k = p.slice(0, i).trim();
  const v = p.slice(i + 1).trim();
  const hit = known.find((x) => x.toLowerCase() === k.toLowerCase());
  if (!hit) {
    die('这张卡没有「' + k + '」这一项。可选：' + known.join(' / '));
  }
  entry[hit] = v;
  changed.push(hit + ' = ' + (v || '（清空）'));
}
obj[pid] = entry;
save(obj);
console.log('已写入 build/manual-specs.json：' + pid);
changed.forEach((c) => console.log('  ' + c));

if (noBuild) {
  console.log('\n已跳过重建（--no-build）。要生效请跑：node build/card-specs.js && node build/build-catalogue.js && node build/build.js');
  process.exit(0);
}

const steps = [
  ['build/card-specs.js', '参数表'],
  ['build/build-catalogue.js', '首页卡片'],
  ['build/build.js', '型号页 + sitemap'],
];
for (const [script, label] of steps) {
  process.stdout.write('重建' + label + '… ');
  try {
    const out = execFileSync(process.execPath, [path.join(__dirname, path.basename(script))], {
      cwd: ROOT,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    const last = out.trim().split('\n').filter(Boolean).slice(-1)[0] || 'ok';
    console.log('ok — ' + last.slice(0, 90));
  } catch (e) {
    console.log('失败');
    console.error((e.stdout || '') + (e.stderr || e.message));
    process.exit(1);
  }
}
console.log('\n完成。首页与型号页都已同步这个值。');
