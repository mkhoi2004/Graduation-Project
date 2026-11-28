import json
import sys
from copy import copy
import openpyxl

TEMPLATE_PATH = "Document/Report/Mau_Bao_Cao_Unit_Test_Template.xlsx"
OUTPUT_PATH = "Document/Report/Bao_Cao_Unit_Test_Ket_Qua.xlsx"


def copy_cell_style(src_cell, dst_cell):
    if src_cell.has_style:
        dst_cell.font = copy(src_cell.font)
        dst_cell.fill = copy(src_cell.fill)
        dst_cell.border = copy(src_cell.border)
        dst_cell.alignment = copy(src_cell.alignment)
        dst_cell.number_format = src_cell.number_format


def render_row_template(ws, template_row_idx, items, field_keys, max_template_rows):
    # Lưu style & placeholder của dòng mẫu (dòng 6)
    template_styles = [ws.cell(template_row_idx, c) for c in range(1, len(field_keys) + 1)]
    row_height = ws.row_dimensions[template_row_idx].height

    if not items:
        # Xóa dòng ví dụ/biến mẫu nếu không có dữ liệu (ví dụ Bug List = 0)
        for c in range(1, len(field_keys) + 1):
            ws.cell(template_row_idx, c).value = None
        return

    # Vòng for render từng dòng dữ liệu vào template
    for idx, item in enumerate(items):
        r = template_row_idx + idx
        if r > max_template_rows:
            break
        if row_height is not None:
            ws.row_dimensions[r].height = row_height
        for col_idx, key in enumerate(field_keys, start=1):
            dst_cell = ws.cell(r, col_idx)
            copy_cell_style(template_styles[col_idx - 1], dst_cell)
            dst_cell.value = item.get(key, "")


def main():
    if len(sys.argv) < 2:
        raise SystemExit("Usage: python scripts/render_unit_test_report.py <context.json>")

    with open(sys.argv[1], "r", encoding="utf-8") as f:
        ctx = json.load(f)

    wb = openpyxl.load_workbook(TEMPLATE_PATH)

    # 1. Render sheet Tổng quan từ biến {{...}}
    ws_overview = wb["Tổng quan"]
    overview = ctx["overview"]
    for row in ws_overview.iter_rows(min_row=1, max_row=ws_overview.max_row, min_col=1, max_col=ws_overview.max_column):
        for cell in row:
            if isinstance(cell.value, str) and cell.value.startswith("{{") and cell.value.endswith("}}"):
                key = cell.value[2:-2].strip()
                if key in overview:
                    cell.value = overview[key]

    # 2. Vòng for render sheet Test Cases
    ws_tc = wb["Test Cases"]
    if "tcSubtitle" in overview:
        ws_tc["A2"].value = overview["tcSubtitle"]
    tc_keys = [
        "id",
        "testedClass",
        "testedMethod",
        "technique",
        "description",
        "precondition",
        "inputData",
        "expectedResult",
        "actualResult",
        "testMethodName",
        "status",
        "bugId",
        "note",
    ]
    render_row_template(ws_tc, 6, ctx["testCases"], tc_keys, 105)

    # 3. Vòng for render sheet Bug List
    ws_bug = wb["Bug List"]
    if "bugSubtitle" in overview:
        ws_bug["A2"].value = overview["bugSubtitle"]
    bug_keys = [
        "bugId",
        "testCaseId",
        "description",
        "stepsToReproduce",
        "severity",
        "status",
        "assignee",
        "detectedDate",
        "closedDate",
        "note",
    ]
    render_row_template(ws_bug, 6, ctx["bugs"], bug_keys, 55)

    # 4. Render sheet Hướng dẫn từ biến {{guide.*}}
    if "guide" in ctx:
        ws_guide = wb["Hướng dẫn"]
        guide = ctx["guide"]
        for row in ws_guide.iter_rows(min_row=1, max_row=ws_guide.max_row, min_col=1, max_col=ws_guide.max_column):
            for cell in row:
                if isinstance(cell.value, str) and cell.value.startswith("{{guide.") and cell.value.endswith("}}"):
                    key = cell.value[len("{{guide."):-2].strip()
                    if key in guide:
                        cell.value = guide[key]

    try:
        wb.save(OUTPUT_PATH)
        print(f"Rendered Unit Test Report -> {OUTPUT_PATH} ({len(ctx['testCases'])} test cases, {len(ctx['bugs'])} bugs)")
    except PermissionError:
        fallback_path = "Document/Report/Bao_Cao_Unit_Test_Ket_Qua_Updated.xlsx"
        wb.save(fallback_path)
        print(
            f"[Notice] {OUTPUT_PATH} dang mo trong Excel nen da luu tam vao -> {fallback_path} "
            f"({len(ctx['testCases'])} test cases, {len(ctx['bugs'])} bugs)"
        )


if __name__ == "__main__":
    main()
