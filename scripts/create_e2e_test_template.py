import openpyxl

SRC = "Document/Report/Mau_Bao_Cao_Unit_Test_Template.xlsx"
DST = "Document/Report/Mau_Bao_Cao_E2E_Test_Template.xlsx"

wb = openpyxl.load_workbook(SRC)

ws_overview = wb["Tổng quan"]
ws_overview["A1"].value = "BÁO CÁO KIỂM THỬ TÍCH HỢP API END-TO-END (E2E)"
ws_overview["A2"].value = "Kết quả được đồng bộ tự động từ bộ Vitest + Supertest E2E trên NestJS App & SQL Server."
ws_overview["A6"].value = "Bộ E2E Suite"

ws_tc = wb["Test Cases"]
ws_tc["A1"].value = "DANH SÁCH TEST CASE – KIỂM THỬ TÍCH HỢP API E2E"
ws_tc["B5"].value = "Controller / Suite"
ws_tc["C5"].value = "Endpoint / Luồng API"
ws_tc["F5"].value = "Điều kiện tiên quyết / DB"

wb.save(DST)
print(f"Created parameterized E2E template: {DST}")
