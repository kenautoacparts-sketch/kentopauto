#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
import-spec-sheet.py —— 把参数总表里「新值」列的内容导入站上

流程
  1. 读 build/spec-sheet.xlsx 的「新值」列
  2. 与「当前值」对比，只把真正改过的写进 build/manual-specs.json
  3. 依次重建：参数表 → 首页生成区卡片 → 首页手写区卡片 → 型号页 + sitemap

「新值」填法
  留空      不动
  填内容    覆盖
  -         清空该格
"""
import json
import os
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BUILD = os.path.join(ROOT, 'build')

FIELDS = ['Vehicle', 'OE', 'Voltage', 'Air flow', 'Cooling', 'Displacement', 'Power', 'Rated speed', 'Size']


def load_manual():
    p = os.path.join(BUILD, 'manual-specs.json')
    if not os.path.exists(p):
        return {'_readme': '人工填写的产品卡数值，优先级最高。'}
    with open(p, encoding='utf-8') as f:
        return json.load(f)


def save_manual(obj):
    p = os.path.join(BUILD, 'manual-specs.json')
    with open(p, 'w', encoding='utf-8') as f:
        json.dump(obj, f, ensure_ascii=False, indent=2)
        f.write('\n')


def main():
    xlsx = os.path.join(BUILD, 'spec-sheet.xlsx')
    if not os.path.exists(xlsx):
        sys.exit('找不到 build/spec-sheet.xlsx，先跑：python build/export-spec-sheet.py')

    sys.path.insert(0, os.path.join(BUILD, 'lib'))
    from read_xlsx import rows_as_dicts, sheet_names  # 用 XML 直读，兼容 WPS/Excel 重存过的文件

    header, data_rows = rows_as_dicts(xlsx, '参数总表')

    # 列名：每个抬头两个列（当前值 / 新值）
    idx = {}
    for h in header:
        if not h:
            continue
        if '·当前值' in h:
            k = h.split('（')[0]
            idx[k] = [h, idx.get(k, [None, None])[1]]
        elif '·新值' in h:
            k = h.split('（')[0]
            idx[k] = [idx.get(k, [None, None])[0], h]

    manual = load_manual()
    changes = {}
    warnings = []

    def record(pid, field, cur, new):
        manual.setdefault(pid, {})[field] = new
        changes[(pid, field)] = (cur, new)
        if new and field in ('Air flow', 'Cooling', 'Power', 'Displacement', 'Size') and not any(
            u in new.lower() for u in ['cfm', 'btu', 'kw', 'w', 'cc', 'mm', 'cm', 'inch', '"', 'v', 'rpm']
        ):
            warnings.append(f'{pid} / {field} = "{new}" 好像没写单位')

    for d in data_rows:
        pid = d.get('pid')
        if not pid:
            continue
        for field, (ch, nh) in idx.items():
            if not nh:
                continue
            cur = '' if d.get(ch) is None else str(d.get(ch)).strip()
            new = '' if d.get(nh) is None else str(d.get(nh)).strip()
            if not new:
                continue  # 留空 = 不改
            if new == '-':
                new = ''  # 减号 = 清空
            if new == cur:
                continue
            record(pid, field, cur, new)

    # 「待填缺口」页：只列空着的格子，填了就直接收
    gap_rows = []
    for name, _f in sheet_names(xlsx):
        if name == '待填缺口':
            gap_rows = rows_as_dicts(xlsx, '待填缺口')[1]
            break
    for d in gap_rows:
        pid = d.get('pid')
        label = d.get('参数抬头')
        new = d.get('新值')
        if not pid or not label:
            continue
        new = '' if new is None else str(new).strip()
        if not new or new == '-':
            continue  # 留空或减号：本来就是空格，跳过
        field = str(label).split('（')[0].split('(')[0].strip()
        if field not in FIELDS:
            warnings.append(f'{pid} 的抬头「{label}」认不出来，已跳过')
            continue
        record(pid, field, '（空）', new)

    if not changes:
        print('总表里没有新改动（「新值」列全空，或与当前值相同）。')
        return

    save_manual(manual)
    print(f'导入 {len(changes)} 处改动 → build/manual-specs.json')
    for (pid, field), (cur, new) in changes.items():
        print(f'  {pid:<26} {field:<13} {cur or "（空）"}  →  {new or "（清空）"}')
    if warnings:
        print('\n注意：')
        for w in warnings:
            print('  ' + w)

    steps = [
        ('build/card-specs.js', '参数表'),
        ('build/build-catalogue.js', '首页车型卡'),
        ('build/sync-static-cards.js', '首页通用件卡'),
        ('build/build.js', '型号页 + sitemap'),
    ]
    print()
    for script, label in steps:
        print(f'重建{label}… ', end='', flush=True)
        r = subprocess.run(['node', script], cwd=ROOT, capture_output=True, text=True)
        if r.returncode != 0:
            print('失败')
            print((r.stdout or '') + (r.stderr or ''))
            sys.exit(1)
        last = [l for l in (r.stdout or '').strip().split('\n') if l.strip()]
        print('ok — ' + (last[-1][:80] if last else 'done'))
    print('\n全部完成，首页和型号页已同步。')


if __name__ == '__main__':
    main()
