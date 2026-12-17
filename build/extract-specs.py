"""从工厂规格表提取蒸发器参数 -> build/spec-data.json

用法：
    python build/extract-specs.py

数据源（只读）：
    H:/正立汽车蒸发器总成/Zhengli_Evaporator_Model_Specifications_EN.xlsx
    工作表 "Evaporator Assemblies"

工厂更新表格后重跑本脚本，再跑：
    node build/card-specs.js
    node build/apply-card-specs.js      # 只影响手写的 34 张蒸发器卡
    node build/build.js
    node build/build-catalogue.js
    node build/build-parking-pages.js
"""
import json
import os

import openpyxl

SRC = 'H:/正立汽车蒸发器总成/Zhengli_Evaporator_Model_Specifications_EN.xlsx'
OUT = os.path.join(os.path.dirname(__file__), 'spec-data.json')

COLUMNS = {
    'type': 'Type/Style',
    'core': 'Core',
    'temp': 'Temperature Control',
    'fan': 'Fan Speed Control',
    'airflow': 'Air Flow',
    'cooling': 'Cooling Capacity (BTU/h)',
    'power': 'Power Supply',
    'weight': 'Weight',
    'dims': 'Dimensions (LxWxH mm)',
    'remarks': 'Remarks',
}


def main():
    wb = openpyxl.load_workbook(SRC, data_only=True, read_only=True)
    ws = wb['Evaporator Assemblies']
    rows = list(ws.iter_rows(values_only=True))
    header = [str(c).strip() if c else '' for c in rows[0]]
    idx = {h: i for i, h in enumerate(header)}

    out = {}
    for row in rows[1:]:
        def cell(name):
            i = idx.get(name)
            if i is None or i >= len(row):
                return ''
            v = row[i]
            return str(v).strip() if v is not None else ''

        model = cell('Model')
        if not model:
            continue
        out[model] = {key: cell(col) for key, col in COLUMNS.items()}

    with open(OUT, 'w', encoding='utf-8') as fh:
        json.dump(out, fh, ensure_ascii=False, indent=1)
    print('models', len(out), '->', OUT)


if __name__ == '__main__':
    main()
