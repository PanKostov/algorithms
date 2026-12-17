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


def create_chart():
    series = [
        ("Quick Sort", "#2563eb", [float(r["quick_average_ms"]) for r in averages]),
        ("Merge Sort с индекси", "#e11d48", [float(r["merge_average_ms"]) for r in averages]),
    ]
    maximum = max(max(values) for _, _, values in series)
    raw_step = maximum / 5
    magnitude = 10 ** math.floor(math.log10(raw_step))
    step = math.ceil(raw_step / magnitude) * magnitude
    y_max = step * 5
    left, top, width, height = 100, 110, 800, 390
    svg = [
        '<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="635" viewBox="0 0 1000 635" role="img" aria-labelledby="title desc">',
        '<title id="title">Quick Sort и Merge Sort с индекси</title>',
        '<desc id="desc">Средно време за сортиране на едни и същи случайни масиви с 2000 до 10000 елемента.</desc>',
        '<rect width="1000" height="635" fill="white"/>',
        '<g font-family="Arial, sans-serif" fill="#172033">',
        '<text x="500" y="42" text-anchor="middle" font-size="25" font-weight="bold">Quick Sort и Merge Sort с индекси</text>',
        '<text x="500" y="71" text-anchor="middle" font-size="14" fill="#475569">Средно време от 30 случайни масива за всеки размер</text>',
    ]
    for i in range(6):
        y = top + height - i * height / 5
        svg.append(f'<line x1="{left}" y1="{y:.1f}" x2="{left + width}" y2="{y:.1f}" stroke="#e2e8f0"/>')
        svg.append(f'<text x="{left - 12}" y="{y + 5:.1f}" text-anchor="end" font-size="13" fill="#475569">{i * step:.2f}</text>')
    for i, row in enumerate(averages):
        x = left + i * width / (len(averages) - 1)
        svg.append(f'<text x="{x:.1f}" y="{top + height + 24}" text-anchor="middle" font-size="13" fill="#475569">{row["size"]}</text>')
    for name, color, values in series:
        points = [(left + i * width / (len(averages) - 1), top + height * (1 - value / y_max)) for i, value in enumerate(values)]
        coords = " ".join(f"{x:.2f},{y:.2f}" for x, y in points)
        svg.append(f'<polyline points="{coords}" fill="none" stroke="{color}" stroke-width="3" stroke-linejoin="round"/>')
        for (x, y), row, value in zip(points, averages, values):
            svg.append(f'<circle cx="{x:.2f}" cy="{y:.2f}" r="4" fill="{color}"><title>{name}: {row["size"]} елемента, {value:.3f} ms</title></circle>')
    svg.extend([
        f'<line x1="{left}" y1="{top + height}" x2="{left + width}" y2="{top + height}" stroke="#94a3b8"/>',
        f'<text x="{left + width / 2}" y="{top + height + 59}" text-anchor="middle" font-size="14">Брой елементи</text>',
        f'<text transform="translate(27 {top + height / 2}) rotate(-90)" text-anchor="middle" font-size="14">Средно време (ms)</text>',
        '<line x1="270" y1="605" x2="305" y2="605" stroke="#2563eb" stroke-width="3"/><text x="315" y="610" font-size="14">Quick Sort</text>',
        '<line x1="510" y1="605" x2="545" y2="605" stroke="#e11d48" stroke-width="3"/><text x="555" y="610" font-size="14">Merge Sort с индекси</text>',
        '</g></svg>',
    ])
    (HERE / "comparison.svg").write_text("\n".join(svg), encoding="utf-8")


def worksheet(rows):
    xml = ['<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',
           '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols><col min="1" max="4" width="23" customWidth="1"/></cols><sheetData>']
    for row_index, row in enumerate(rows, 1):
        xml.append(f'<row r="{row_index}">')
        for index, value in enumerate(row):
            ref = f"{chr(65 + index)}{row_index}"
            if isinstance(value, (int, float)):
                xml.append(f'<c r="{ref}"><v>{value}</v></c>')
            else:
                xml.append(f'<c r="{ref}" t="inlineStr"><is><t>{escape(str(value))}</t></is></c>')
        xml.append('</row>')
    return "".join(xml) + '</sheetData></worksheet>'


def create_workbook():
    summary = [["Брой елементи", "Quick Sort (ms)", "Merge Sort (ms)"]]
    summary.extend([int(r["size"]), float(r["quick_average_ms"]), float(r["merge_average_ms"])] for r in averages)
    samples = [["Брой елементи", "Опит", "Quick Sort (ms)", "Merge Sort (ms)"]]
    samples.extend([int(r["size"]), int(r["trial"]), float(r["quick_ms"]), float(r["merge_ms"])] for r in raw)
    tabs = [("Средни стойности", summary), ("Отделни опити", samples)]
    types = ['<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>']
    types.extend(f'<Override PartName="/xl/worksheets/sheet{i}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>' for i in range(1, len(tabs) + 1))
    types.append('</Types>')
    rels = ['<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">']
    rels.extend(f'<Relationship Id="rId{i}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet{i}.xml"/>' for i in range(1, len(tabs) + 1))
    rels.append('</Relationships>')
    book = ['<?xml version="1.0" encoding="UTF-8"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>']
    book.extend(f'<sheet name="{escape(name)}" sheetId="{i}" r:id="rId{i}"/>' for i, (name, _) in enumerate(tabs, 1))
    book.append('</sheets></workbook>')
    root = '<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>'
    with ZipFile(HERE / "results.xlsx", "w", ZIP_DEFLATED) as out:
        out.writestr("[Content_Types].xml", "".join(types))
        out.writestr("_rels/.rels", root)
        out.writestr("xl/workbook.xml", "".join(book))
        out.writestr("xl/_rels/workbook.xml.rels", "".join(rels))
        for i, (_, rows) in enumerate(tabs, 1):
            out.writestr(f"xl/worksheets/sheet{i}.xml", worksheet(rows))


def create_output():
    lines = ["Средно време за случайни масиви в милисекунди (30 опита)", "", "Елементи    Quick Sort    Merge Sort с индекси"]
    for row in averages:
        lines.append(f'{int(row["size"]):8d}    {float(row["quick_average_ms"]):10.3f}    {float(row["merge_average_ms"]):20.3f}')
    (HERE / "output.txt").write_text("\n".join(lines) + "\n", encoding="utf-8")


create_chart()
create_workbook()
create_output()
print("Създадени са comparison.svg, results.xlsx и output.txt.")
