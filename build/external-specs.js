/* ==========================================================================
   external-specs.js — 外部公开规格查证记录（淘宝 / 阿里国际站 / 海外目录）

   用途：卡片上留空的参数，这里记录"网上查到了什么、和我们的型号是否对得上"。
   原则：只记录，不自动填入卡片。同一型号在市场上存在多个变体，
        尺寸/风量差异很大，未经工厂确认不得当作我们的规格对外展示。

   查证日期：2026-12-06
   ========================================================================== */
'use strict';

/* 我们的型号 → 外部同名型号的公开参数
   match: 'exact' 尺寸与制冷量都对上；'partial' 只有型号对上；'conflict' 明显不一致 */
module.exports = {
  '404-100': {
    ours: { size: '400 × 300 × 145 mm', cooling: '12,302 BTU/h', airflow: '180 CFM (≈306 m³/h)' },
    found: [
      {
        ref: 'BEU-404-000',
        size: '400 × 300 × 145 mm',
        cooling: '—',
        airflow: '—',
        source: 'alibaba.com（OE BEU-404-000，通用型驻车冷风机）',
      },
      {
        ref: 'BEU-404-000 / UAC UN0894C',
        size: '404 × 305 × 156 mm',
        cooling: '16,297 BTU/h 冷 / 14,360 BTU/h 热',
        airflow: '600 CFM (≈1,019 m³/h)',
        source: 'summitracing.com / ebay（4 孔冷暖版）',
      },
    ],
    match: 'partial',
    note: '尺寸有 400×300×145 与 404×305×156 两个版本；风量 180 CFM 与 600 CFM 差 3 倍，说明是单冷/冷暖两个不同变体，不能混用。',
  },

  '432-100': {
    ours: { size: '370 × 300 × 140 mm', cooling: '22,220 BTU/h', airflow: '' },
    found: [
      {
        ref: 'BEU-432-000',
        size: '370 × 317 × 140 mm',
        cooling: '18,853 BTU/h (12V) / 19,332 BTU/h (24V)',
        airflow: '562 m³/h (12V) / 586 m³/h (24V)',
        source: 'canwellauto.com',
      },
    ],
    match: 'conflict',
    note: '宽度差 17 mm、制冷量差约 15%，不是同一变体，风量不能直接采用。',
  },

  '505-100': {
    ours: { size: '400 × 400 × 142 mm', cooling: '14,683 BTU/h (≈3,700 kcal/h)', airflow: '' },
    found: [
      {
        ref: '505 单冷立式（40 管）',
        size: '400 × 140 × 400 mm',
        cooling: '3,700 kcal/h',
        airflow: '—',
        source: '行业产品册 PDF（立式蒸发器系列）',
      },
    ],
    match: 'exact',
    note: '尺寸与制冷量完全吻合，但公开资料本身没有给风量，仍缺。',
  },

  '506-100': {
    ours: { size: '400 × 400 × 155 mm', cooling: '22,220 BTU/h', airflow: '' },
    found: [
      {
        ref: '506 冷暖款（32 制冷管 + 16 水暖铜管 = 48 管）',
        size: '400 × 140 × 400 mm',
        cooling: '—',
        airflow: '400 m³/h',
        source: '行业产品册 PDF（立式蒸发器系列）',
      },
    ],
    match: 'partial',
    note: '管数 48 与我们的规格表一致，但厚度 140 vs 155 mm 不同，风量待工厂确认后再填。',
  },

  '228L-100': {
    ours: { size: '805 × 340 × 140 mm', cooling: '≈32,000 BTU/h', airflow: '610 CFM (≈1,036 m³/h)' },
    found: [
      {
        ref: 'BEU-228-100',
        size: '675 × 275 × 130 mm',
        cooling: '5,600 kcal/h',
        airflow: '480 m³/h',
        source: 'canwellauto.com 产品册 PDF',
      },
      {
        ref: 'BEU-228-100',
        size: '680 × 285 × 143 mm',
        cooling: '20,697 BTU/h (12V) / 22,674 BTU/h (24V)',
        airflow: '1,017 m³/h (12V) / 1,184 m³/h (24V)',
        source: 'coowor.com（RETEKOOL）',
      },
    ],
    match: 'conflict',
    note: '同一个 BEU-228-100，两个来源的尺寸和风量差一倍以上；我们的规格表又是第三个尺寸（805×340×140）。典型的多变体型号，任何外部数字都不能直接套。',
  },

  '223L-100': {
    ours: { size: '—', cooling: '—', airflow: '' },
    found: [
      {
        ref: 'BEU-223L（双电机，单冷）',
        size: '—',
        cooling: '5,600 kcal/h',
        airflow: '480 m³/h',
        source: 'intl2008.com',
      },
    ],
    match: 'partial',
    note: '外部资料未给尺寸，无法核对是否同款。',
  },

  '405-100': {
    ours: { size: '403 × 323 × 134 mm', cooling: '13,095 BTU/h (≈3,300 kcal/h)', airflow: '200 CFM (≈340 m³/h)' },
    found: [
      {
        ref: 'BEU-405-100（单冷，32 管）',
        size: '404 × 335 × 156 mm',
        cooling: '3,600 kcal/h',
        airflow: '440 m³/h',
        source: 'canwellauto.com / promarkautoparts.com / intl2008.com',
      },
    ],
    match: 'partial',
    note: '三个站点的尺寸一致（404×335×156），但与我们规格表（403×323×134）厚度差 22 mm；制冷量 3,600 vs 3,300 kcal，风量 440 vs 340 m³/h。同系列不同版本。',
  },

  '406-100': {
    ours: { size: '403 × 335 × 140 mm', cooling: '13,492 BTU/h (≈3,400 kcal/h)', airflow: '200 CFM (≈340 m³/h)' },
    found: [
      {
        ref: 'BEU-406-100（冷暖，32 管）',
        size: '400 × 340 × 154 mm',
        cooling: '3,600 kcal/h 冷 / 2,500 kcal/h 热',
        airflow: '440 m³/h',
        source: 'promarkautoparts.com',
      },
    ],
    match: 'partial',
    note: '面尺寸几乎一致，厚度差 14 mm，管数 32 vs 34，风量 440 vs 340 m³/h。',
  },

  '440-100': {
    ours: { size: '370 × 380 × 140 mm', cooling: '27,775 BTU/h', airflow: '' },
    found: [],
    match: 'none',
    note: 'BEU-440 在阿里、1688、海外目录均未搜到，无任何外部参考。',
  },

  '480-4-Holes': {
    ours: { size: '430 × 290 × 150 mm', cooling: '22,525 BTU/h', airflow: '' },
    found: [],
    match: 'none',
    note: 'BEU-480 系列在公开渠道搜不到（该型号可能是国内改装市场专用），无外部参考。',
  },

  '600 (Remote Control)': {
    ours: { size: '638 × 249 × 160 mm', cooling: '22,680 BTU/h', airflow: '' },
    found: [],
    match: 'none',
    note: 'BEU-600 壁挂遥控款在公开渠道搜不到对应参数表。',
  },

  /* ---------------- 冷凝器：查不到同名型号 ---------------- */
  'CD-2400': {
    ours: { size: '', cooling: '', airflow: '' },
    found: [
      {
        ref: '市面同类双风扇平行流总成（非同名型号）',
        size: '697 × 308 × 131 mm',
        cooling: '29,719 BTU/h',
        airflow: '1,353 CFM',
        source: 'simplicityair.com（美国，Snowbird 89181203）',
      },
      {
        ref: '市面同类 12×20 平行流 + 双 SPAL 风扇',
        size: '559 × 305 × 89 mm（芯体 12"×20"，总宽 22"）',
        cooling: '—',
        airflow: '—',
        source: 'universalpartsinc.com',
      },
    ],
    match: 'conflict',
    note: 'CD-2400 是我们自己的编号，阿里/淘宝搜不到同名产品；市面同类总成尺寸从 559×305 到 697×308 不等，套上去必错。必须量实物或要工厂规格。',
  },
};
