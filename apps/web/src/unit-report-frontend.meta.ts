export interface FrontendUnitTestSpec {
  id: string;
  role: string;
  testedClass: string;
  testedMethod: string;
  technique: string;
  description: string;
  precondition: string;
  inputData: string;
  expectedResult: string;
  testMethodName: string;
  bugSummary?: string;
  note?: string;
}

export const FRONTEND_UNIT_TEST_SPECS: FrontendUnitTestSpec[] = [
  {
    id: 'UT_035',
    role: 'Frontend - Auth / Role Routing',
    testedClass: 'role-routes.ts',
    testedMethod: 'getRoleRoute(role)',
    technique: 'Equivalence Partitioning',
    description: '[Frontend: Auth] Điều hướng đúng URL theo từng vai trò và fallback /login khi role lạ',
    precondition: 'Bảng ánh xạ roleRoutes chuẩn của hệ thống',
    inputData: 'DOCTOR, RECEPTION_STAFF, WAREHOUSE_MANAGEMENT, ACCOUNTING_STAFF, HR, UNKNOWN',
    expectedResult: 'Trả về /doctor, /reception, /warehouse, /accounting, /hr và /login',
    testMethodName: 'testFrontend_GetRoleRoute_MapsAllRolesAndFallback',
    note: 'Frontend Unit Test',
  },
  {
    id: 'UT_036',
    role: 'Frontend - Tiếp nhận',
    testedClass: 'reception-data.ts',
    testedMethod: 'createDailyCode(prefix, existingCodes, date)',
    technique: 'Boundary Value Analysis',
    description: '[Frontend: Tiếp nhận] Sinh mã bệnh nhân MBN tăng tuần tự theo ngày hiện tại',
    precondition: 'existingCodes = ["MBN20262811/0001"]',
    inputData: 'prefix="MBN", date="2026-11-28"',
    expectedResult: 'Trả về "MBN20262811/0002"',
    testMethodName: 'testFrontend_CreateDailyCode_IncrementsSequence',
    note: 'Frontend Unit Test',
  },
  {
    id: 'UT_037',
    role: 'Frontend - Tiếp nhận',
    testedClass: 'reception-data.ts',
    testedMethod: 'validateCitizenId(citizenId)',
    technique: 'Error Guessing',
    description: '[Frontend: Tiếp nhận] Báo lỗi khi nhập số CCCD không đủ 12 chữ số',
    precondition: 'Không cần mock (pure function)',
    inputData: 'citizenId = "079123"',
    expectedResult: 'Ném Error yêu cầu CCCD hợp lệ gồm 12 chữ số',
    testMethodName: 'testFrontend_ValidateCitizenId_InvalidLength_ThrowsError',
    note: 'Frontend Unit Test',
  },
  {
    id: 'UT_038',
    role: 'Frontend - Kế toán',
    testedClass: 'accounting-format.ts',
    testedMethod: 'formatCurrency & formatDate',
    technique: 'Equivalence Partitioning',
    description: '[Frontend: Kế toán] Định dạng đúng tiền tệ VNĐ và ngày dd/MM/yyyy trên giao diện',
    precondition: 'Locale vi-VN',
    inputData: 'amount=1250000, date="2026-11-28T00:00:00"',
    expectedResult: '"1.250.000 VNĐ" và "28/11/2026"',
    testMethodName: 'testFrontend_AccountingFormat_CurrencyAndDate_ReturnsFormatted',
    note: 'Frontend Unit Test',
  },
  {
    id: 'UT_039',
    role: 'Frontend - Kế toán',
    testedClass: 'accounting-format.ts',
    testedMethod: 'debtTypeLabel & categoryLabel',
    technique: 'Decision Table',
    description: '[Frontend: Kế toán] Ánh xạ đúng nhãn tiếng Việt cho loại công nợ và danh mục thu chi',
    precondition: 'Bảng danh mục kế toán',
    inputData: 'debtType="PATIENT_RECEIVABLE", category="SALARY"',
    expectedResult: '"Bệnh nhân phải thu" và "Chi lương nhân viên"',
    testMethodName: 'testFrontend_AccountingLabels_MapsVietnameseLabels',
    note: 'Frontend Unit Test',
  },
  {
    id: 'UT_040',
    role: 'Frontend - Tiếp nhận / Dịch vụ',
    testedClass: 'reception-data.ts',
    testedMethod: 'calculateIntakeTotal(selections)',
    technique: 'Equivalence Partitioning',
    description: '[Frontend: Tiếp nhận] Tính tổng tiền dự kiến từ các dịch vụ nha khoa đã chọn',
    precondition: 'Danh mục dịch vụ nha khoa mặc định',
    inputData: 'selections = [{ serviceId: "srv-1", quantity: 2 }]',
    expectedResult: 'Tổng tiền >= 0 và khớp đơn giá × số lượng',
    testMethodName: 'testFrontend_CalculateIntakeTotal_SumsSelectedServices',
    note: 'Frontend Unit Test',
  },
];
