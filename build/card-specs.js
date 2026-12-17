/* ==========================================================================
   card-specs.js — 产品卡参数行（严格取自真实数据，缺项留空，不臆造）

   数据优先级
     1) build/manual-specs.json —— Ken 手工填写的数值（最高优先级，覆盖下面所有来源）
     2) build/spec-data.json —— 工厂规格表 Zhengli_Evaporator_Model_Specifications_EN.xlsx
     3) 首页 #productData 的 specs（规格表没有的型号才回退）
     4) build/catalogue.data.js —— 车型卡只有 brand/model/body/years

   规则（Ken 2026-12-07 定稿）
     蒸发器  Vehicle / Voltage / Air flow / Cooling（已去掉 Weight、Size）
     压缩机  皮带：Vehicle / Displacement / Power
             电动：Vehicle / Power / Displacement / Voltage / Rated speed
     冷凝器  Vehicle / Size
     驻车    Vehicle / Voltage / Air flow / Cooling
     车型卡  Vehicle / OE
   ========================================================================== */
'use strict';

const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');

const SPEC = JSON.parse(fs.readFileSync(path.join(__dirname, 'spec-data.json'), 'utf8'));
const { PARKING } = require('./universal.data.js');
const CATALOGUE = require('./catalogue.data.js');

/* ------------------------------------------------------- 首页 #productData */
function readProductData() {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const m = html.match(/<script[^>]*id="productData"[^>]*>([\s\S]*?)<\/script>/);
  if (!m) throw new Error('productData not found');
  return JSON.parse(m[1]);
}
const productData = readProductData();

/* ------------------------------- 规格表型号 ← 产品 pid（逐条核对，不猜） */
const EVAP_SPEC = {
  'evap-g23': 'G23',
  'evap-226l': '226L-100',
  'evap-228l': '228L-100',
  'evap-848l': '848L-100',
  'evap-849s': '849S',
  'evap-223l': '223L-100',
  'evap-223pw': '223-Peach Wood',
  'evap-202': '202-100 (Cooling)',
  'evap-405': '405-100',
  'evap-406': '406-100',
  'evap-407': '407-100-ABS (Heating & Cooling)',
  'evap-432': '432-100',
  'evap-440': '440-100',
  'evap-a3': 'A3',
  'evap-480-4hole': '480-4-Holes',
  'evap-480-4': '480-4-Holes',
  'evap-480-4tc': '480-4-Holes-(Telecontrol)',
  'evap-480-5': '480-5-Holes',
  'evap-480-5tc': '480-5-Holes-(Telecontrol)',
  'evap-505': '505 (Cooling)',
  'evap-506': '506 (Heating & Cooling)',
  'evap-trio': '450-100',
  'evap-500': '500 (Wall-Mounted)',
  'evap-600': '600 (Wall-Mounted)',
  // 600tc 与 600 是同一产品的带遥控版本：尺寸 638×249×160、制冷量 22,680 BTU/h、
  // 重量 8 kg 三项在工厂表里完全一致，遥控器不改变风量，故风量沿用 600 的 281 CFM。
  'evap-600tc': '600 (Wall-Mounted)',
  'evap-700': '700 (Wall-Mounted)',
  'evap-6002': '6002',
  'evap-5002': '5002',
  // 规格表未收录（新款/系列卡），回退 productData：
  // evap-bc868 / evap-zl530 / evap-zl326 / evap-zl900 / evap-heatwave003 / evap-404s
};

/* ------------------- 压缩机：型号为行业通用型号，参数取厂商公开规格
   SD 系列 —— Sanden 官方规格表（SD Compressor Service Guide / sanden.com.sg）
     SD-508   138 cc/rev，5 缸
     SD-7H15  154.9 cc/rev，7 缸，制冷量 up to 8 kW，转速 700–6,000 rpm
     5H09（SD5H09） 87 cc/rev，5 缸
     5H14（SD5H14） 138 cc/rev，5 缸，制冷量 7 kW，功率消耗 2.0 kW @ 2,000 rpm

   数值统一写在首页 #productData 的 specs 里（Displacement / Cooling Capacity），
   卡片与型号页同源，此处不再硬编码，避免两处不一致。

   注：皮带机的「功率」厂商只公开轴功率（Power Consumption），且仅 5H14 有公开曲线，
       故皮带机显示制冷量 Cooling（客户选型依据），不编轴功率。

   TM 系列暂缺 —— 站上标为电动，但与 Valeo TM-16/21/31（163/215/313 cc 皮带机）同名，
   定性待确认，未填任何数值。 */
const COMP_SPEC = {};

/* ---------------------------------------------------------------- 工具 */
const norm = (s) => (s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
function specOf(specs, names) {
  for (const [k, v] of specs || []) {
    if (names.some((x) => norm(k) === norm(x))) return String(v).trim();
  }
  return '';
}
function dimText(d) {
  if (!d) return '';
  if (/mm/i.test(d)) return d;
  return d.replace(/\s*[x×]\s*/gi, ' × ') + ' mm';
}
function pickVoltage(specs, extra = '') {
  const direct = specOf(specs, ['Voltage', 'Supply', 'Power Supply', 'Power supply']);
  if (direct) return direct.replace(/\s*—\s*confirm before ordering/i, '').trim();
  const hay = extra + ' ' + (specs || []).map(([k, v]) => k + ' ' + v).join(' ');
  const m = hay.match(/\b(12V|24V|48V)(\s*\/\s*(12V|24V|48V))*/i);
  return m ? m[0].trim() : '';
}
function pickDisplacement(specs, chips) {
  const d = specOf(specs, ['Displacement']);
  if (d) return d;
  for (const c of chips || []) if (/^\s*\d+\s*cc\s*$/i.test(c)) return c.trim();
  return '';
}

/* ------------------------------------------------------------ 车型卡索引 */
const bodyByModel = new Map();
for (const c of CATALOGUE) bodyByModel.set(c.brand + '|' + c.model, c.body);
function vehicleForModel(brand, model, years) {
  const body = bodyByModel.get(brand + '|' + model) || '';
  const bits = [brand ? brand + ' ' + model : model];
  if (body) bits.push(body);
  if (years) bits.push(years);
  return bits.join(' · ');
}

/* --------------------------------------------------- 抬头（固定，缺值留空）
   Ken 2026-12-06：参数栏抬头必须全部列出，查不到的留空，
   这样一眼能看出哪个型号缺哪一项，而不是整行消失看不出来。 */
const SCHEMA = {
  // 蒸发器（通用件）：Universal 不显示 OE；Ken 2026-12-07 去掉重量与尺寸
  evap: ['Vehicle', 'Voltage', 'Air flow', 'Cooling'],
  // 皮带压缩机（通用件）
  compBelt: ['Vehicle', 'Displacement', 'Power'],
  // 电动压缩机（通用件）
  compElectric: ['Vehicle', 'Power', 'Displacement', 'Voltage', 'Rated speed'],
  // 冷凝器（通用件）
  cond: ['Vehicle', 'Size'],
  // 完整空调套件
  kit: ['Vehicle', 'Voltage', 'Size'],
  // 驻车空调（Ken 2026-12-06）：适用车型 / 电压 / 风量 / 制冷量
  parking: ['Vehicle', 'Voltage', 'Air flow', 'Cooling'],
  // 车型卡（非 Universal）：只标适用车型与 OE 号（Ken 2026-12-06）
  // 完整参数由对应的通用件承载，车型卡不再铺空抬头
  vehicle: ['Vehicle', 'OE'],
};

/** 按 schema 顺序输出，缺失值为空字符串（渲染成占位符） */
function buildRows(schema, vals) {
  return schema.map((k) => [k, (vals[k] == null ? '' : String(vals[k])).trim()]);
}

/* ------------------------------------------------------------- 生成 */
const out = {};

for (const [pid, p] of Object.entries(productData)) {
  const specs = p.specs || [];
  const kind = pid.split('-')[0];
  const v = {};

  if (kind === 'evap') {
    const key = EVAP_SPEC[pid];
    const s = key ? SPEC[key] || {} : {};
    v.Vehicle = 'Universal';
    // 电压：规格表 Power Supply 优先，否则 productData
    v.Voltage = s.power || pickVoltage(specs);
    v['Air flow'] = s.airflow || specOf(specs, ['Max Air Flow', 'Air Flow', 'Airflow']);
    v.Cooling = s.cooling || specOf(specs, ['Cooling Capacity', 'Cooling capacity']);
    // Weight / Size 不再上卡（Ken 2026-12-07），数据仍保留在 spec-data.json 备查
    out[pid] = buildRows(SCHEMA.evap, v);
  } else if (kind === 'comp') {
    const cs = COMP_SPEC[pid] || {};
    const isElectric = /electric/i.test(p.title) || /electric/i.test(specOf(specs, ['Type', 'Drive']));
    v.Vehicle = 'Universal (matched to vehicle)';
    v.Displacement = cs.disp || pickDisplacement(specs, p.chips);
    v.Power = cs.power || specOf(specs, ['Power', 'Output']);
    v.Voltage = pickVoltage(specs);
    v['Rated speed'] = cs.rpm || specOf(specs, ['Rated Speed', 'Rated speed']);
    out[pid] = buildRows(isElectric ? SCHEMA.compElectric : SCHEMA.compBelt, v);
  } else if (kind === 'cd') {
    v.Vehicle = 'Universal';
    v.Size = specOf(specs, ['Dimensions (L×W×H)', 'Dimensions (W×D×H)', 'Dimensions']);
    out[pid] = buildRows(SCHEMA.cond, v);
  } else if (kind === 'kit') {
    v.Vehicle = 'Universal';
    v.Voltage = pickVoltage(specs);
    v.Size = specOf(specs, ['Dimensions (L×W×H)', 'Dimensions (W×D×H)', 'Dimensions']);
    out[pid] = buildRows(SCHEMA.kit, v);
  }
}

/* ------------------------------------------------------------- 驻车空调 */
for (const p of PARKING) {
  const specs = p.specs || [];
  const v = {};
  // 适用车型取 Application（Trucks, vans, RVs…），没有就按通用件标 Universal
  v.Vehicle = specOf(specs, ['Application', 'Application/Vehicles']) || 'Universal';
  v.Voltage = pickVoltage(specs);
  v['Air flow'] = specOf(specs, ['Air flow', 'Airflow', 'Max Air Flow']);
  v.Cooling = specOf(specs, ['Cooling capacity', 'Cooling Capacity']);
  out[p.pid] = buildRows(SCHEMA.parking, v);
}

/* --------------------------------------------- 282 张车型卡：适用车型 + OE */
const OE_DATA = require('./oe-data.js');
for (const c of CATALOGUE) {
  const brandSlug = c.brand.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const modelSlug = c.model.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const oe = OE_DATA[c.brand + '|' + c.model] || {};
  const vehicle = vehicleForModel(c.brand, c.model, c.years);
  out[`ev-${brandSlug}-${modelSlug}`] = buildRows(SCHEMA.vehicle, { Vehicle: vehicle, OE: oe.evaporator });
  out[`comp-${brandSlug}-${modelSlug}`] = buildRows(SCHEMA.vehicle, { Vehicle: vehicle, OE: oe.compressor });
  out[`cond-${brandSlug}-${modelSlug}`] = buildRows(SCHEMA.vehicle, { Vehicle: vehicle, OE: oe.condenser });
}

/* -------------------------------------------- 人工值覆盖层（Ken 手动改数值）
   build/manual-specs.json 里写的值优先级最高，覆盖前面所有自动取值。
   只覆盖 schema 里已有的抬头；schema 没有的抬头追加到末尾。
   值为空字符串表示「强制清空这一格」。 */
const MANUAL_FILE = path.join(__dirname, 'manual-specs.json');
let MANUAL = {};
if (fs.existsSync(MANUAL_FILE)) {
  try {
    MANUAL = JSON.parse(fs.readFileSync(MANUAL_FILE, 'utf8'));
  } catch (e) {
    console.error('manual-specs.json 解析失败：' + e.message);
    process.exit(1);
  }
}
const manualApplied = [];
for (const [pid, overrides] of Object.entries(MANUAL)) {
  if (pid.startsWith('_')) continue; // _readme 之类的注释键
  if (!out[pid]) continue; // 该卡片不存在（已下架/改 pid），忽略
  if (!overrides || typeof overrides !== 'object') continue;
  const rows = out[pid].map(([k, v]) => [
    k,
    Object.prototype.hasOwnProperty.call(overrides, k) ? String(overrides[k] == null ? '' : overrides[k]).trim() : v,
  ]);
  for (const [k, v] of Object.entries(overrides)) {
    if (!rows.some((r) => r[0] === k)) rows.push([k, String(v == null ? '' : v).trim()]);
  }
  out[pid] = rows;
  manualApplied.push(pid);
}

/* 按产品编号索引一份，供分类页模板使用 */
const byCode = {};
for (const [pid, rows] of Object.entries(out)) {
  const p = productData[pid];
  if (p && p.code) byCode[p.code] = rows;
}

/* 不可枚举，避免污染 pid 映射本身 */
Object.defineProperty(out, 'byCode', { value: byCode, enumerable: false });
module.exports = out;

if (require.main === module) {
  fs.writeFileSync(path.join(__dirname, 'card-specs.json'), JSON.stringify(out, null, 1), 'utf8');
  const keys = Object.keys(out);
  const counts = {};
  keys.forEach((k) => { counts[out[k].length] = (counts[out[k].length] || 0) + 1; });
  console.log('pids', keys.length, 'rows/card', counts);
  console.log('人工值覆盖', manualApplied.length, '张卡：' + (manualApplied.join(', ') || '无'));
  for (const s of ['evap-226l', 'evap-g23', 'evap-480-5', 'evap-6002', 'comp-sd508', 'comp-tm16', 'cd-2400', 'pac-404-kit', 'ev-toyota-hiace']) {
    console.log('\n' + s, JSON.stringify(out[s]));
  }
}
