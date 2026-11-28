import { execFileSync, execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const rootDir = process.cwd();
const apiDir = path.join(rootDir, 'apps', 'api');
const webDir = path.join(rootDir, 'apps', 'web');
const tmpDir = path.join(rootDir, 'tmp-unit-report');
fs.mkdirSync(tmpDir, { recursive: true });

const vitestJsonPath = path.join(tmpDir, 'vitest-result.json');
const webVitestJsonPath = path.join(tmpDir, 'vitest-web-result.json');
const coverageDir = path.join(rootDir, 'apps', 'api', 'coverage-unit-report');
const contextJsonPath = path.join(tmpDir, 'report-context.json');

// 1. Chạy bộ Unit Test tất cả các role + đo coverage thật bằng Vitest
const vitestArgs = [
  'vitest',
  'run',
  'src/unit-report-all-roles.spec.ts',
  'src/auth/auth.service.spec.ts',
  'src/personnel/personnel-domain.spec.ts',
  'src/reception/reception-queue.service.spec.ts',
  'src/doctor/doctor-queue.service.spec.ts',
  'src/warehouse/warehouse-domain.spec.ts',
  'src/accounting/accounting-domain.spec.ts',
  '--coverage',
  '--coverage.reportOnFailure',
  '--coverage.include=src/auth/auth.service.ts',
  '--coverage.include=src/personnel/personnel-domain.ts',
  '--coverage.include=src/reception/reception-queue.service.ts',
  '--coverage.include=src/warehouse/warehouse-domain.ts',
  '--coverage.include=src/accounting/accounting-domain.ts',
  '--coverage.reporter=json-summary',
  '--coverage.reporter=html',
  `--coverage.reportsDirectory=${coverageDir}`,
  '--reporter=json',
  `--outputFile=${vitestJsonPath}`,
];

let exitCode = 0;
try {
  execFileSync('npx', vitestArgs, {
    cwd: apiDir,
    stdio: 'inherit',
    shell: true,
  });
} catch (err) {
  exitCode = err.status ?? 1;
}

// 1b. Chạy bộ Unit Test Frontend (apps/web)
try {
  execFileSync(
    'npx',
    ['vitest', 'run', 'src/unit-report-frontend.test.ts', '--reporter=json', `--outputFile=${webVitestJsonPath}`],
    { cwd: webDir, stdio: 'inherit', shell: true },
  );
} catch (err) {
  exitCode = exitCode || (err.status ?? 1);
}

// 2. Đọc kết quả chạy test & metadata từ Backend + Frontend
const vitestResult = JSON.parse(fs.readFileSync(vitestJsonPath, 'utf-8'));
const webVitestResult = fs.existsSync(webVitestJsonPath)
  ? JSON.parse(fs.readFileSync(webVitestJsonPath, 'utf-8'))
  : { testResults: [] };
const assertionMap = new Map();
for (const suite of [...(vitestResult.testResults ?? []), ...(webVitestResult.testResults ?? [])]) {
  for (const assertion of suite.assertionResults ?? []) {
    assertionMap.set(assertion.title, assertion);
  }
}

// Import metadata Backend + Frontend
const specRaw = execSync(
  `npx tsx -e "import { UNIT_TEST_CASES_SPEC } from './src/unit-report-all-roles.meta.ts'; console.log(JSON.stringify(UNIT_TEST_CASES_SPEC));"`,
  { cwd: apiDir, encoding: 'utf-8', shell: true },
);
const webSpecRaw = execSync(
  `npx tsx -e "import { FRONTEND_UNIT_TEST_SPECS } from './src/unit-report-frontend.meta.ts'; console.log(JSON.stringify(FRONTEND_UNIT_TEST_SPECS));"`,
  { cwd: webDir, encoding: 'utf-8', shell: true },
);
const specs = [...JSON.parse(specRaw.trim()), ...JSON.parse(webSpecRaw.trim())];

// 3. Đọc coverage summary thật (Lines, Branches, Functions)
const coverageSummaryPath = path.join(coverageDir, 'coverage-summary.json');
let lineCov = '';
let branchCov = '';
let methodCov = '';
if (fs.existsSync(coverageSummaryPath)) {
  const covSummary = JSON.parse(fs.readFileSync(coverageSummaryPath, 'utf-8'));
  const total = covSummary.total;
  if (total) {
    lineCov = Number(((total.lines?.pct ?? 0) / 100).toFixed(4));
    branchCov = Number(((total.branches?.pct ?? 0) / 100).toFixed(4));
    methodCov = Number(((total.functions?.pct ?? 0) / 100).toFixed(4));
  }
}

const todayVn = new Date().toLocaleDateString('vi-VN');
const testCases = [];
const bugs = [];

for (const spec of specs) {
  const result = assertionMap.get(spec.testMethodName);
  let status = 'Not Run';
  let actualResult = spec.expectedResult;
  let bugId = '';

  if (result) {
    if (result.status === 'passed') {
      status = 'Pass';
      actualResult = `Đúng như mong đợi (${result.duration ?? 0}ms)`;
    } else if (result.status === 'failed') {
      status = 'Fail';
      const errMsg = (result.failureMessages?.[0] || 'Assertion failed').split('\n')[0];
      actualResult = errMsg;
      const bugCode = `BUG_${String(bugs.length + 1).padStart(2, '0')}`;
      const bugTitle = spec.bugSummary || spec.description;
      bugId = `${bugCode} (${spec.id}) — ${bugTitle}`;
      bugs.push({
        bugId,
        testCaseId: spec.id,
        description: `${bugTitle} (${spec.testedMethod}: ${errMsg})`,
        stepsToReproduce: `1. Chuẩn bị: ${spec.precondition}\n2. Gọi ${spec.testedMethod} với (${spec.inputData})\n3. Quan sát kết quả thực tế`,
        severity: 'High',
        status: 'Open',
        assignee: 'Dev Team',
        detectedDate: todayVn,
        closedDate: '',
        note: `Tự động tạo từ ${spec.testMethodName}`,
      });
    } else if (result.status === 'skipped' || result.status === 'pending' || result.status === 'todo') {
      status = 'Skipped';
      actualResult = 'Test được đánh dấu bỏ qua';
    }
  }

  testCases.push({
    id: spec.id,
    testedClass: spec.testedClass,
    testedMethod: spec.testedMethod,
    technique: spec.technique,
    description: spec.description,
    precondition: spec.precondition,
    inputData: spec.inputData,
    expectedResult: spec.expectedResult,
    actualResult,
    testMethodName: spec.testMethodName,
    status,
    bugId,
    note: spec.note ?? '',
  });
}

const passedCount = testCases.filter((t) => t.status === 'Pass').length;
const failedCount = testCases.filter((t) => t.status === 'Fail').length;
const coverageHtmlPath = path.relative(rootDir, path.join(coverageDir, 'index.html')).replace(/\\/g, '/');

const context = {
  overview: {
    projectName: 'DentalKhoi - Hệ thống Quản lý Phòng khám Nha khoa',
    reportCode: 'UT-RPT-ALL-ROLES-01',
    moduleName: 'Backend (apps/api) + Frontend (apps/web) — 6 phân hệ chính',
    version: 'v0.9',
    testedClass: '6 phân hệ chính (mỗi role 3 test case)',
    executionDate: todayVn,
    tester: 'Antigravity Automated Runner',
    reviewer: 'QA / Giảng viên hướng dẫn',
    framework: 'TypeScript / Vitest 4.1.12',
    coverageTool: '@vitest/coverage-v8',
    environment: `Node.js ${process.version} · Windows`,
    objective: 'Kiểm thử đơn vị các hàm nghiệp vụ tính lương, tăng ca, thưởng dịch vụ, phân quyền SoD và chấm công.',
    inScope: 'formatEmployeeCode, formatPayrollCode, calculateHourlyRate, calculateOvertimePay, calculateServiceIncentive, calculateSalary, maskSensitiveString, validateForbiddenRoles, validateWorkingHoursOrder, calculateAttendanceMetrics',
    outOfScope: 'Controller HTTP, Prisma DB integration (thuộc Integration/E2E Test)',
    lineCoverage: lineCov,
    branchCoverage: branchCov,
    methodCoverage: methodCov,
    generalComment:
      failedCount === 0
        ? `Toàn bộ ${passedCount}/${testCases.length} Unit Test đạt yêu cầu, số liệu và coverage được đồng bộ tự động từ Vitest.`
        : `Phát hiện ${failedCount} test case Fail trên tổng số ${testCases.length} test case. Xem chi tiết tại sheet Bug List.`,
    remainingRisks: failedCount === 0 ? 'Không có rủi ro tồn đọng ở tầng nghiệp vụ thuần.' : 'Cần xử lý các lỗi đang mở trong Bug List.',
    action1: failedCount === 0 ? 'Duy trì chạy tự động trước khi merge code.' : 'Sửa các lỗi High/Critical trong Bug List.',
    action2: 'Mở rộng thêm test case biên cho các module Reception, Doctor, Warehouse, Accounting.',
    action3: 'Lưu trữ báo cáo coverage HTML kèm theo hồ sơ nghiệm thu.',
    coverageLink: coverageHtmlPath,
    logLink: 'npm run test:report',
    tcSubtitle: 'Mỗi dòng = 1 test method (Vitest Backend + Frontend). Dữ liệu được đồng bộ tự động qua vòng for.',
    bugSubtitle: 'Mỗi Test case Fail tự động sinh 1 Bug ID tương ứng (tự động cập nhật khi chạy npm run test:report).',
  },
  guide: {
    title: 'HƯỚNG DẪN SỬ DỤNG TEMPLATE – UNIT TEST (VITEST)',
    step1: 'Sheet Tổng quan: thông tin dự án, mục tiêu, phạm vi và số liệu được đồng bộ tự động.',
    step2: 'Khai báo test case mới trong unit-report-all-roles.meta.ts (Backend) hoặc unit-report-frontend.meta.ts (Frontend).',
    step3: 'Viết mã test tương ứng trong unit-report-all-roles.spec.ts hoặc unit-report-frontend.test.ts rồi chạy npm run test:report.',
    step4: 'Nếu test Fail, script tự động gắn Bug ID và sinh dòng lỗi chi tiết ở sheet Bug List.',
    step5: 'Code Coverage (Line / Branch / Method) được lấy tự động từ @vitest/coverage-v8 (apps/api/coverage-unit-report/index.html).',
    step6: 'Kiểm tra nhận xét, rủi ro, đề xuất và lưu trữ file Bao_Cao_Unit_Test_Ket_Qua.xlsx kèm báo cáo HTML.',
    row6Label: 'Tự động hóa',
    row6Desc: 'Dữ liệu từ dòng 6 trở đi của Test Cases và Bug List được sinh tự động bằng vòng for, không cần sửa tay.',
    skippedDesc: 'Cố ý bỏ qua trong Vitest (it.skip / describe.skip), ghi rõ lý do ở cột Ghi chú.',
    namingPattern: 'test<TênHàm>_<Điều kiện>_<Kết quả mong đợi>, ví dụ: testCalculateSalary_ValidWithOvertime_ReturnsValidNet',
    principle: 'Mỗi Unit Test chỉ kiểm tra một hành vi độc lập; dùng Mock (vi.fn) cho CSDL Prisma, API thay vì kết nối thật.',
    commandSectionTitle: 'CHẠY UNIT TEST & LẤY COVERAGE (Vitest)',
    commandLine: 'npm run test:report (tự chạy Vitest Backend + Frontend, đo coverage V8 và xuất Excel).',
    commandNote: 'Xem báo cáo coverage trực quan tại apps/api/coverage-unit-report/index.html; đóng file Excel trước khi chạy lại.',
  },
  testCases,
  bugs,
};

fs.writeFileSync(contextJsonPath, JSON.stringify(context, null, 2), 'utf-8');

// 4. Truyền biến vào Template Excel (vòng for) và xuất file kết quả
execFileSync('python', ['scripts/render_unit_test_report.py', contextJsonPath], {
  cwd: rootDir,
  stdio: 'inherit',
  shell: true,
});

// Dọn thư mục tạm
fs.rmSync(tmpDir, { recursive: true, force: true });

if (exitCode !== 0) {
  process.exit(exitCode);
}
