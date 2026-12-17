#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
export-spec-sheet.py —— 导出全站产品卡参数总表（Excel + CSV）

输出
  build/spec-sheet.xlsx   在 Excel 里改「新值」列，改完跑 import-spec-sheet.py
  build/spec-sheet.csv    同内容纯文本版，方便版本对比

表结构
  一张卡一行；每种参数一列。列名「英文抬头（中文）」，与卡片上显示的一致。
  「当前值」列 = 现在站上显示的值（只读参考）
  「新值」列   = 留空表示不修改；填内容就覆盖；填 - 表示清空该格
"""
import json
import os
import re
import csv

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BUILD = os.path.join(ROOT, 'build')

# 卡片抬头 → 表头列（顺序即表格列顺序）
FIELDS = [
    ('Vehicle', '适用车型'),
    ('OE', 'OE 代码'),
    ('Voltage', '电压'),
    ('Air flow', '风量'),
    ('Cooling', '制冷量'),
    ('Displacement', '排量'),
    ('Power', '功率'),
    ('Rated speed', '额定转速'),
    ('Size', '尺寸'),
]

CAT_CN = {
    'evaporator': '蒸发器',
    'compressor': '压缩机',
    'condenser': '冷凝器',
    'kit': '空调套件',
    'parking': '驻车空调',
}


def read_json(p):
    with open(p, encoding='utf-8') as f:
        return json.load(f)


def cat_from_pid(pid):
    if pid.startswith(('ev-', 'evap-')):
        return 'evaporator'
    if pid.startswith(('comp-',)):
        return 'compressor'
    if pid.startswith(('cond-', 'cd-')):
        return 'condenser'
    if pid.startswith('kit-'):
        return 'kit'
    if pid.startswith('pac-'):
        return 'parking'
    return ''


def product_data():
    """首页 #productData：套件等不在首页网格里的型号，编号/名称只有这里有"""
    html = open(os.path.join(ROOT, 'index.html'), encoding='utf-8').read()
    m = re.search(r'<script[^>]*id="productData"[^>]*>([\s\S]*?)</script>', html)
    return json.loads(m.group(1)) if m else {}


def card_meta():
    """从首页抽每张卡的编号 / 品类 / 标题 / 是否手写区"""
    html = open(os.path.join(ROOT, 'index.html'), encoding='utf-8').read()
    si = html.find('<!-- catalogue:cards:start -->')
    ei = html.find('<!-- catalogue:cards:end -->')
    meta = {}
    for m in re.finditer(r'<article\b[^>]*class="[^"]*product-card[^"]*"[^>]*>', html):
        tag = m.group(0)
        pid = (re.search(r'data-pid="([^"]+)"', tag) or [None, ''])[1]
        if not pid:
            continue
        pos = m.start()
        meta[pid] = {
            'code': (re.search(r'data-code="([^"]*)"', tag) or [None, ''])[1],
            'cat': (re.search(r'data-cat="([^"]*)"', tag) or [None, ''])[1],
            'brand': (re.search(r'data-brand-name="([^"]*)"', tag) or [None, ''])[1],
            'model': (re.search(r'data-model="([^"]*)"', tag) or [None, ''])[1],
            'manual_html': not (si <= pos <= ei),  # 手写区
        }
    return meta


def main():
    specs = read_json(os.path.join(BUILD, 'card-specs.json'))
    manual = read_json(os.path.join(BUILD, 'manual-specs.json')) if os.path.exists(
        os.path.join(BUILD, 'manual-specs.json')) else {}
    meta = card_meta()
    pdata = product_data()

    header = ['pid', '产品编号', '品类', '品牌/车型']
    for en, cn in FIELDS:
        header.append(f'{en}（{cn}）·当前值')
        header.append(f'{en}（{cn}）·新值')

    rows = []
    for pid, spec_rows in specs.items():
        m = meta.get(pid, {})
        p = pdata.get(pid, {})
        cat = m.get('cat') or cat_from_pid(pid)
        code = m.get('code') or p.get('code', '')
        brand_model = ' '.join(x for x in [m.get('brand', ''), m.get('model', '')] if x)
        if not brand_model:
            brand_model = p.get('title', '')
        vals = {k: v for k, v in spec_rows}
        line = [pid, code, CAT_CN.get(cat, cat), brand_model]
        for en, cn in FIELDS:
            line.append(vals.get(en, ''))
            line.append('')
        rows.append(line)

    rows.sort(key=lambda r: (r[2], r[1] or r[0]))

    # ---- 缺口清单：只列空着的格子，方便集中填 ----
    cn_of = dict(FIELDS)
    gaps = []
    filled_total = total_cells = 0
    for pid, spec_rows in specs.items():
        m = meta.get(pid, {})
        p = pdata.get(pid, {})
        cat = m.get('cat') or cat_from_pid(pid)
        code = m.get('code') or p.get('code', '')
        cat_cn = CAT_CN.get(cat, cat)
        for k, v in spec_rows:
            total_cells += 1
            if v:
                filled_total += 1
            else:
                gaps.append([pid, code, cat_cn, f'{k}（{cn_of.get(k, "")}）', ''])
    gaps.sort(key=lambda r: (r[2], r[1] or r[0]))

    # ---- CSV ----
    csv_path = os.path.join(BUILD, 'spec-sheet.csv')
    with open(csv_path, 'w', encoding='utf-8-sig', newline='') as f:
        w = csv.writer(f)
        w.writerow(header)
        w.writerows(rows)

    # ---- XLSX ----
    from openpyxl import Workbook
    from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
    from openpyxl.utils import get_column_letter

    wb = Workbook()
    ws = wb.active
    ws.title = '参数总表'

    ws.append(header)
    for r in rows:
        ws.append(r)

    head_fill = PatternFill('solid', fgColor='1F3A5F')
    head_font = Font(color='FFFFFF', bold=True, size=10)
    new_fill = PatternFill('solid', fgColor='FFF2CC')   # 新值列淡黄：要改的地方
    thin = Side(style='thin', color='D9D9D9')
    border = Border(left=thin, right=thin, top=thin, bottom=thin)

    for c in range(1, len(header) + 1):
        cell = ws.cell(row=1, column=c)
        cell.fill = head_fill
        cell.font = head_font
        cell.alignment = Alignment(horizontal='center', vertical='center', wrap_text=True)

    n_rows = len(rows) + 1
    for c in range(1, len(header) + 1):
        en = header[c - 1]
        is_new = '·新值' in en
        is_cur = '·当前值' in en
        for r in range(1, n_rows + 1):
            cell = ws.cell(row=r, column=c)
            cell.border = border
            if r == 1:
                continue
            cell.alignment = Alignment(vertical='center', wrap_text=False)
            if is_new:
                cell.fill = new_fill
            elif is_cur:
                cell.font = Font(color='808080', size=10)

    widths = [26, 18, 10, 22]
    for i, w in enumerate(widths, start=1):
        ws.column_dimensions[get_column_letter(i)].width = w
    for i in range(len(widths) + 1, len(header) + 1):
        ws.column_dimensions[get_column_letter(i)].width = 16
    ws.freeze_panes = 'C2'
    ws.auto_filter.ref = f'A1:{get_column_letter(len(header))}{n_rows}'

    # 缺口页（插在总表后面）
    ws3 = wb.create_sheet('待填缺口', 1)
    gh = ['pid', '产品编号', '品类', '参数抬头', '新值']
    ws3.append(gh)
    for g in gaps:
        ws3.append(g)
    for c in range(1, len(gh) + 1):
        cell = ws3.cell(row=1, column=c)
        cell.fill = head_fill
        cell.font = head_font
        cell.alignment = Alignment(horizontal='center', vertical='center')
    for r in range(2, len(gaps) + 2):
        ws3.cell(row=r, column=5).fill = new_fill
        for c in range(1, len(gh) + 1):
            ws3.cell(row=r, column=c).border = border
    for i, w in enumerate([26, 18, 10, 26, 22], start=1):
        ws3.column_dimensions[get_column_letter(i)].width = w
    ws3.freeze_panes = 'A2'
    ws3.auto_filter.ref = f'A1:E{len(gaps) + 1}'

    # 说明页
    ws2 = wb.create_sheet('怎么用')
    notes = [
        ['参数总表使用说明'],
        [''],
        ['两个工作表：'],
        ['', '「参数总表」— 353 张卡全量，一行一张卡，黄色「新值」列可填。'],
        ['', '「待填缺口」— 只列现在空着的格子，按品类排好，填起来最快。'],
        [''],
        ['填法（两个表都一样）：'],
        ['1', '黄色「新值」列 = 你要改的格子。留空 = 保持现状不动。'],
        ['2', '填内容 = 覆盖成这个值（例如 400 CFM、2200 W、DC 24V）。'],
        ['3', '只填一个减号 -  = 把这一格清空（卡片显示 —）。'],
        ['4', '改完保存，回到对话里说一声，或执行：'],
        ['', '    python build/import-spec-sheet.py'],
        ['', '  它会自动重建首页卡片、型号页和 sitemap。'],
        [''],
        ['5', '「当前值」灰色列是只读参考，改它没用。'],
        ['6', 'pid 是内部编号，不要改；产品编号是站上显示的编号。'],
        [''],
        [f'共 {len(rows)} 张卡，{filled_total} / {total_cells} 个参数格已填。'],
    ]
    for n in notes:
        ws2.append(n)
    ws2['A1'].font = Font(bold=True, size=13)
    ws2.column_dimensions['A'].width = 6
    ws2.column_dimensions['B'].width = 90

    xlsx_path = os.path.join(BUILD, 'spec-sheet.xlsx')
    wb.save(xlsx_path)

    print(f'导出 {len(rows)} 张卡 → build/spec-sheet.xlsx / .csv')
    print(f'已填 {filled_total} / {total_cells} 个参数格，缺口 {len(gaps)} 行在「待填缺口」页')


if __name__ == '__main__':
    main()
