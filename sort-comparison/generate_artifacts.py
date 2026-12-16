"""Създава таблица XLSX и SVG графики от CSV резултатите без външни пакети."""

import csv
import math
from pathlib import Path
from xml.sax.saxutils import escape
from zipfile import ZIP_DEFLATED, ZipFile

HERE = Path(__file__).resolve().parent
with (HERE / "averages.csv").open(encoding="utf-8", newline="") as file:
    averages = list(csv.DictReader(file))
with (HERE / "raw-results.csv").open(encoding="utf-8", newline="") as file:
    raw = list(csv.DictReader(file))


def chart(kind, title, filename):
    rows = [r for r in averages if r["input"] == kind]
    series = [
        ("Quick Sort", "#2563eb", [float(r["quick_average_ms"]) for r in rows]),
        ("Selection Sort", "#e11d48", [float(r["selection_average_ms"]) for r in rows]),
    ]
    maximum = max(max(values) for _, _, values in series)
    step = math.ceil(maximum / 5 / 5) * 5
    y_max = step * 5
    left, top, width, height = 100, 110, 800, 390
    svg = [
        '<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="635" viewBox="0 0 1000 635" role="img" aria-labelledby="title desc">',
        f'<title id="title">{escape(title)}</title>',
        '<desc id="desc">Средно време за сортиране по размер на входния масив.</desc>',
        '<rect width="1000" height="635" fill="white"/>',
        '<g font-family="Arial, sans-serif" fill="#172033">',
        f'<text x="500" y="42" text-anchor="middle" font-size="25" font-weight="bold">{escape(title)}</text>',
        '<text x="500" y="71" text-anchor="middle" font-size="14" fill="#475569">Средно време от 5 опита · опорен елемент: най-левият</text>',
    ]
    for i in range(6):
        y = top + height - i * height / 5
        svg += [
            f'<line x1="{left}" y1="{y:.1f}" x2="{left + width}" y2="{y:.1f}" stroke="#e2e8f0"/>',
            f'<text x="{left - 12}" y="{y + 5:.1f}" text-anchor="end" font-size="13" fill="#475569">{i * step}</text>',
        ]
    for i, row in enumerate(rows):
        x = left + i * width / (len(rows) - 1)
        svg.append(f'<text x="{x:.1f}" y="{top + height + 24}" text-anchor="middle" font-size="13" fill="#475569">{row["size"]}</text>')
    for name, color, values in series:
        points = [(left + i * width / (len(rows) - 1), top + height * (1 - value / y_max)) for i, value in enumerate(values)]
        coords = " ".join(f"{x:.2f},{y:.2f}" for x, y in points)
        svg.append(f'<polyline points="{coords}" fill="none" stroke="{color}" stroke-width="3" stroke-linejoin="round"/>')
        for (x, y), row, value in zip(points, rows, values):
            svg.append(f'<circle cx="{x:.2f}" cy="{y:.2f}" r="4" fill="{color}"><title>{name}: {row["size"]} елемента, {value:.3f} ms</title></circle>')
    svg += [
        f'<line x1="{left}" y1="{top + height}" x2="{left + width}" y2="{top + height}" stroke="#94a3b8"/>',
        f'<text x="{left + width / 2}" y="{top + height + 59}" text-anchor="middle" font-size="14">Брой елементи</text>',
        f'<text transform="translate(27 {top + height / 2}) rotate(-90)" text-anchor="middle" font-size="14">Средно време (ms)</text>',
        '<line x1="325" y1="605" x2="360" y2="605" stroke="#2563eb" stroke-width="3"/><text x="370" y="610" font-size="14">Quick Sort</text>',
        '<line x1="525" y1="605" x2="560" y2="605" stroke="#e11d48" stroke-width="3"/><text x="570" y="610" font-size="14">Selection Sort</text>',
        '</g></svg>',
    ]
    (HERE / filename).write_text("\n".join(svg), encoding="utf-8")


def column(index):
    result = ""
    while index:
        index, remainder = divmod(index - 1, 26)
        result = chr(65 + remainder) + result
    return result


def sheet(rows):
    xml = ['<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',
           '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols><col min="1" max="5" width="23" customWidth="1"/></cols><sheetData>']
    for row_index, row in enumerate(rows, 1):
        xml.append(f'<row r="{row_index}">')
        for index, value in enumerate(row, 1):
            ref = f"{column(index)}{row_index}"
            if isinstance(value, (int, float)):
                xml.append(f'<c r="{ref}"><v>{value}</v></c>')
            else:
                xml.append(f'<c r="{ref}" t="inlineStr"><is><t>{escape(str(value))}</t></is></c>')
        xml.append('</row>')
    xml.append('</sheetData></worksheet>')
    return "".join(xml)


def workbook():
    header = ["Брой елементи", "Quick Sort (ms)", "Selection Sort (ms)"]
    tabs = []
    for kind, name in [("random", "Случайни"), ("sorted", "Наредени")]:
        rows = [header]
        rows.extend([int(r["size"]), float(r["quick_average_ms"]), float(r["selection_average_ms"])] for r in averages if r["input"] == kind)
        tabs.append((name, rows))
    samples = [["Вход", "Брой елементи", "Опит", "Quick Sort (ms)", "Selection Sort (ms)"]]
    samples.extend([r["input"], int(r["size"]), int(r["trial"]), float(r["quick_ms"]), float(r["selection_ms"])] for r in raw)
    tabs.append(("Отделни опити", samples))
    types = ['<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>']
    types.extend(f'<Override PartName="/xl/worksheets/sheet{i}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>' for i in range(1, len(tabs) + 1))
    types.append('</Types>')
    relationships = ['<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">']
    relationships.extend(f'<Relationship Id="rId{i}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet{i}.xml"/>' for i in range(1, len(tabs) + 1))
    relationships.append('</Relationships>')
    book = ['<?xml version="1.0" encoding="UTF-8"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>']
    book.extend(f'<sheet name="{escape(name)}" sheetId="{i}" r:id="rId{i}"/>' for i, (name, _) in enumerate(tabs, 1))
    book.append('</sheets></workbook>')
    root_rels = '<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>'
    with ZipFile(HERE / "results.xlsx", "w", ZIP_DEFLATED) as out:
        out.writestr("[Content_Types].xml", "".join(types))
        out.writestr("_rels/.rels", root_rels)
        out.writestr("xl/workbook.xml", "".join(book))
        out.writestr("xl/_rels/workbook.xml.rels", "".join(relationships))
        for i, (_, rows) in enumerate(tabs, 1):
            out.writestr(f"xl/worksheets/sheet{i}.xml", sheet(rows))


chart("random", "Случайни входни масиви", "random-chart.svg")
chart("sorted", "Предварително наредени масиви", "sorted-chart.svg")
workbook()
lines = ["Средно време в милисекунди (5 опита)"]
for kind, label in [("random", "СЛУЧАЙНИ МАСИВИ"), ("sorted", "НАРЕДЕНИ МАСИВИ")]:
    lines.extend(["", label, "Елементи    Quick Sort    Selection Sort"])
    for row in averages:
        if row["input"] == kind:
            lines.append(f'{int(row["size"]):8d}    {float(row["quick_average_ms"]):10.3f}    {float(row["selection_average_ms"]):14.3f}')
(HERE / "output.txt").write_text("\n".join(lines) + "\n", encoding="utf-8")
print("Създадени са results.xlsx, output.txt и двете графики.")
