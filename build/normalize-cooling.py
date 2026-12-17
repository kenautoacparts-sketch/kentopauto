#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
normalize-cooling.py —— 把制冷量统一成「X,XXX BTU / X.X kW」双单位格式

规则（Ken 2026-12-08）
  基准是瓦特 W，BTU = W × 3.4，BTU 数值四舍五入到整百（个位十位取 0）
  kW = W ÷ 1000，保留一位小数（向下取，2.35 → 2.3）
  示例：2200 W → 7,500 BTU / 2.2 kW
  已经是「8,000 BTU / 2.3 kW」这种格式的，原样保留不重算。

只改 build/manual-specs.json，改完自动重建全站。
"""
import json
import math
import os
import re
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BUILD = os.path.join(ROOT, 'build')
MANUAL = os.path.join(BUILD, 'manual-specs.json')

BTU_PER_W = 3.4


def fmt(w):
    """瓦特 → '7,500 BTU / 2.2 kW'"""
    btu = round(w * BTU_PER_W / 100.0) * 100
    kw = math.floor(w / 100.0) / 10.0
    return f'{int(btu):,} BTU / {kw:.1f} kW'


def convert(raw):
    """返回 (新字符串, 说明)；无法识别返回 (None, 原因)"""
    s = str(raw).strip()
    if not s:
        return None, '空值'

    # 已经是双单位格式
    if re.fullmatch(r'[\d,\.]+\s*BTU\s*/\s*[\d\.]+\s*kW', s, re.I):
        return None, '已是目标格式'

    # 纯瓦特
    m = re.fullmatch(r'(?:approx\.?\s*)?([\d,\.]+)\s*W', s, re.I)
    if m:
        return fmt(float(m.group(1).replace(',', ''))), 'W → 双单位'

    # 纯 BTU
    m = re.fullmatch(r'(?:approx\.?\s*)?([\d,\.]+)\s*BTU(?:/h)?', s, re.I)
    if m:
        btu = float(m.group(1).replace(',', ''))
        return fmt(btu / BTU_PER_W), 'BTU → 双单位'

    # 纯 kW
    m = re.fullmatch(r'(?:approx\.?\s*)?([\d\.]+)\s*kW', s, re.I)
    if m:
        return fmt(float(m.group(1)) * 1000), 'kW → 双单位'

    return None, '认不出（含范围或附加说明，需人工确认）'


def main():
    dry = '--dry' in sys.argv
    with open(MANUAL, encoding='utf-8') as f:
        data = json.load(f)

    changed, skipped = [], []
    for pid, ov in data.items():
        if pid.startswith('_') or not isinstance(ov, dict):
            continue
        if 'Cooling' not in ov:
            continue
        old = ov['Cooling']
        new, why = convert(old)
        if new and new != old:
            ov['Cooling'] = new
            changed.append((pid, old, new))
        elif why not in ('已是目标格式', '空值'):
            skipped.append((pid, old, why))

    print(f'制冷量统一格式：改动 {len(changed)} 张' + ('（dry run，未写文件）' if dry else ''))
    for pid, old, new in changed:
        print(f'  {pid:<26} {old:<22} → {new}')
    if skipped:
        print(f'\n跳过 {len(skipped)} 张：')
        for pid, old, why in skipped:
            print(f'  {pid:<26} {old:<28} {why}')

    if dry or not changed:
        return

    with open(MANUAL, 'w', encoding='utf-8') as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
        f.write('\n')

    for script, label in [
        ('build/card-specs.js', '参数表'),
        ('build/build-catalogue.js', '首页车型卡'),
        ('build/sync-static-cards.js', '首页通用件卡'),
        ('build/build.js', '型号页 + sitemap'),
    ]:
        print(f'重建{label}… ', end='', flush=True)
        r = subprocess.run(['node', script], cwd=ROOT, capture_output=True, text=True)
        if r.returncode != 0:
            print('失败')
            print((r.stdout or '') + (r.stderr or ''))
            sys.exit(1)
        last = [l for l in (r.stdout or '').strip().split('\n') if l.strip()]
        print('ok — ' + (last[-1][:70] if last else 'done'))
    print('\n完成。')


if __name__ == '__main__':
    main()
