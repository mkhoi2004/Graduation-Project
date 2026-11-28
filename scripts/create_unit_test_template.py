import os
import openpyxl

SRC = (
    "Document/Report/Mau_Bao_Cao_Unit_Test.xlsx"
    if os.path.exists("Document/Report/Mau_Bao_Cao_Unit_Test.xlsx")
    else "Document/Report/Mau_Bao_Cao_Unit_Test_Template.xlsx"
)
DST = "Document/Report/Mau_Bao_Cao_Unit_Test_Template.xlsx"

wb = openpyxl.load_workbook(SRC)

# 1. Tổng quan: đặt biến {{...}} vào các ô cần nhập (giữ nguyên toàn bộ công thức & style)
ws_overview = wb["Tổng quan"]
overview_vars = {
    "B4": "{{projectName}}",
    "D4": "{{reportCode}}",
    "B5": "{{moduleName}}",
    "D5": "{{version}}",
    "B6": "{{testedClass}}",
    "D6": "{{executionDate}}",
    "B7": "{{tester}}",
    "D7": "{{reviewer}}",
    "B8": "{{framework}}",
    "D8": "{{coverageTool}}",
    "B9": "{{environment}}",
    "B11": "{{objective}}",
    "B12": "{{inScope}}",
    "B13": "{{outOfScope}}",
    "B25": "{{lineCoverage}}",
    "B26": "{{branchCoverage}}",
    "B27": "{{methodCoverage}}",
    "B30": "{{generalComment}}",
    "B31": "{{remainingRisks}}",
    "B36": "{{action1}}",
    "B37": "{{action2}}",
    "B38": "{{action3}}",
    "B40": "{{coverageLink}}",
    "B41": "{{logLink}}",
}
for coord, placeholder in overview_vars.items():
    ws_overview[coord].value = placeholder

# 2. Test Cases: đặt biến dòng mẫu (dòng 6) để vòng for render hàng loạt
ws_tc = wb["Test Cases"]
ws_tc["A2"].value = "{{tcSubtitle}}"
tc_placeholders = [
    "{{tc.id}}",
    "{{tc.testedClass}}",
    "{{tc.testedMethod}}",
    "{{tc.technique}}",
    "{{tc.description}}",
    "{{tc.precondition}}",
    "{{tc.inputData}}",
    "{{tc.expectedResult}}",
    "{{tc.actualResult}}",
    "{{tc.testMethodName}}",
    "{{tc.status}}",
    "{{tc.bugId}}",
    "{{tc.note}}",
]
for col_idx, placeholder in enumerate(tc_placeholders, start=1):
    ws_tc.cell(6, col_idx).value = placeholder

# 3. Bug List: đặt biến dòng mẫu (dòng 6) để vòng for render hàng loạt khi có lỗi
ws_bug = wb["Bug List"]
ws_bug["A2"].value = "{{bugSubtitle}}"
bug_placeholders = [
    "{{bug.bugId}}",
    "{{bug.testCaseId}}",
    "{{bug.description}}",
    "{{bug.stepsToReproduce}}",
    "{{bug.severity}}",
    "{{bug.status}}",
    "{{bug.assignee}}",
    "{{bug.detectedDate}}",
    "{{bug.closedDate}}",
    "{{bug.note}}",
]
for col_idx, placeholder in enumerate(bug_placeholders, start=1):
    ws_bug.cell(6, col_idx).value = placeholder

# 4. Hướng dẫn: đặt biến {{guide.*}} phù hợp riêng cho Unit Test / E2E
ws_guide = wb["Hướng dẫn"]
guide_vars = {
    "A1": "{{guide.title}}",
    "B4": "{{guide.step1}}",
    "B5": "{{guide.step2}}",
    "B6": "{{guide.step3}}",
    "B7": "{{guide.step4}}",
    "B8": "{{guide.step5}}",
    "B9": "{{guide.step6}}",
    "A10": "{{guide.row6Label}}",
    "B10": "{{guide.row6Desc}}",
    "B19": "{{guide.skippedDesc}}",
    "B28": "{{guide.namingPattern}}",
    "B29": "{{guide.principle}}",
    "A30": "{{guide.commandSectionTitle}}",
    "B31": "{{guide.commandLine}}",
    "B32": "{{guide.commandNote}}",
}
for coord, placeholder in guide_vars.items():
    ws_guide[coord].value = placeholder

wb.save(DST)
print(f"Created parameterized template: {DST}")
