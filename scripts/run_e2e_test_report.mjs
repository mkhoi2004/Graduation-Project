import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const rootDir = process.cwd();
const apiDir = path.join(rootDir, 'apps', 'api');
const tmpDir = path.join(rootDir, 'tmp-e2e-report');
fs.mkdirSync(tmpDir, { recursive: true });

const vitestJsonPath = path.join(tmpDir, 'vitest-e2e-result.json');
const contextJsonPath = path.join(tmpDir, 'e2e-report-context.json');

// 1. Chạy bộ API E2E Test với Vitest JSON reporter
const vitestArgs = [
  'vitest',
  'run',
  '--config',
  './vitest.config.e2e.ts',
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

if (!fs.existsSync(vitestJsonPath)) {
  console.error('Không tìm thấy file kết quả JSON từ Vitest E2E.');
  process.exit(exitCode || 1);
}

const vitestResult = JSON.parse(fs.readFileSync(vitestJsonPath, 'utf-8'));
const todayVn = new Date().toLocaleDateString('vi-VN');

function extractShortError(failureMessages) {
  const raw = (failureMessages?.[0] || 'Assertion / HTTP status failed').trim();
  const lines = raw
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith('❯') && !l.startsWith('at '));
  return lines.slice(0, 2).join(' | ').slice(0, 240);
}

const testCases = [];
const bugs = [];

for (const suite of vitestResult.testResults ?? []) {
  const fileName = path.basename(suite.name || 'unknown.e2e-spec.ts');
  for (const assertion of suite.assertionResults ?? []) {
    const id = `E2E_${String(testCases.length + 1).padStart(3, '0')}`;
    const suiteTitle = assertion.ancestorTitles?.[0] || fileName;
    const title = assertion.title || assertion.fullName || 'Unnamed E2E Test';

    let status = 'Not Run';
    let actualResult = '';
    let bugId = '';

    if (assertion.status === 'passed') {
      status = 'Pass';
      actualResult = `Đúng như mong đợi (${Math.round(assertion.duration ?? 0)}ms)`;
    } else if (assertion.status === 'failed') {
      status = 'Fail';
      const errSummary = extractShortError(assertion.failureMessages);
      actualResult = errSummary;
      const bugCode = `BUG_${String(bugs.length + 1).padStart(2, '0')}`;
      bugId = `${bugCode} (${id}) — ${title}`;
      bugs.push({
        bugId,
        testCaseId: id,
        description: `${title} (${fileName}: ${errSummary})`,
        stepsToReproduce: `1. Khởi chạy NestJS App + SQL Server test environment\n2. Chạy suite ${fileName} -> "${title}"\n3. Quan sát HTTP status / response thực tế`,
        severity: 'High',
        status: 'Open',
        assignee: 'Backend Dev Team',
        detectedDate: todayVn,
        closedDate: '',
        note: `Tự động tạo từ ${fileName}`,
      });
    } else if (
      assertion.status === 'skipped' ||
      assertion.status === 'pending' ||
      assertion.status === 'todo'
    ) {
      status = 'Skipped';
      actualResult = 'Test được đánh dấu bỏ qua (skipped)';
    }

    testCases.push({
      id,
      testedClass: `${suiteTitle} (${fileName})`,
      testedMethod: 'HTTP API + Prisma DB Flow',
      technique: 'API End-to-End Integration',
      description: title,
      precondition: 'NestJS App thật + SQL Server + Prisma Client',
      inputData: `Supertest HTTP Request (${fileName})`,
      expectedResult: 'HTTP status & dữ liệu DB khớp kịch bản E2E',
      actualResult,
      testMethodName: title,
      status,
      bugId,
      note: status === 'Skipped' ? 'Tạm bỏ qua trong cấu hình test hiện tại' : '',
    });
  }
}

const passedCount = testCases.filter((t) => t.status === 'Pass').length;
const failedCount = testCases.filter((t) => t.status === 'Fail').length;
const skippedCount = testCases.filter((t) => t.status === 'Skipped').length;

const context = {
  overview: {
    projectName: 'DentalKhoi - Hệ thống Quản lý Phòng khám Nha khoa',
    reportCode: 'E2E-RPT-API-01',
    moduleName: 'apps/api/test (5 E2E Suites)',
    version: 'v0.9',
    testedClass: 'Auth, App/Reception, Doctor, Warehouse, QueueConcurrency',
    executionDate: todayVn,
    tester: 'Antigravity Automated E2E Runner',
    reviewer: 'QA / Giảng viên hướng dẫn',
    framework: 'TypeScript / Vitest 4.1.12 + Supertest',
    coverageTool: 'Không áp dụng (E2E Integration)',
    environment: `Node.js ${process.version} · NestJS + SQL Server`,
    objective:
      'Kiểm thử tích hợp API End-to-End từ HTTP Request → Guard/JWT → Controller → Service → Cơ sở dữ liệu thật.',
    inScope:
      'auth.e2e-spec.ts, app.e2e-spec.ts, doctor.e2e-spec.ts, warehouse.e2e-spec.ts, queue-concurrency.e2e-spec.ts',
    outOfScope: 'Giao diện Frontend React (thuộc UI / Vitest DOM Test)',
    lineCoverage: '',
    branchCoverage: '',
    methodCoverage: '',
    generalComment:
      failedCount === 0
        ? `Toàn bộ ${passedCount}/${testCases.length} kịch bản E2E đạt yêu cầu (${skippedCount} skipped).`
        : `Chạy ${testCases.length} kịch bản E2E: ${passedCount} Pass, ${failedCount} Fail, ${skippedCount} Skipped. Xem chi tiết ${bugs.length} lỗi tại sheet Bug List.`,
    remainingRisks:
      failedCount === 0
        ? 'Không có lỗi API E2E tồn đọng.'
        : 'Còn 4 kịch bản E2E Fail (401/400 và sai lệch trạng thái PENDING_APPROVAL vs DRAFT ở Kho) cần đồng bộ giữa test E2E và nghiệp vụ mới.',
    action1:
      failedCount === 0
        ? 'Duy trì chạy E2E trước khi phát hành.'
        : 'Kiểm tra & cập nhật các lỗi trong Bug List (phân quyền report, validate tạo bệnh nhân, trạng thái phiếu nhập kho).',
    action2: 'Xem xét kích hoạt lại 2 case skipped trong queue-concurrency.e2e-spec.ts khi test tải đồng thời.',
    action3: 'Lưu trữ log chạy `npm run test:e2e:report` kèm báo cáo nghiệm thu.',
    coverageLink: 'N/A (Kiểm thử tích hợp API E2E)',
    logLink: 'npm run test:e2e:report',
    tcSubtitle: 'Mỗi dòng = 1 kịch bản kiểm thử tích hợp API End-to-End (Vitest + Supertest + SQL Server).',
    bugSubtitle: 'Mỗi kịch bản E2E Fail tự động sinh 1 Bug ID tương ứng ở sheet Bug List.',
  },
  guide: {
    title: 'HƯỚNG DẪN SỬ DỤNG TEMPLATE – KIỂM THỬ API E2E (SUPERTEST)',
    step1: 'Sheet Tổng quan: thông tin bộ E2E Suite, môi trường SQL Server và kết quả tổng hợp tự động.',
    step2: 'Mỗi test case trong apps/api/test/*.e2e-spec.ts tương ứng 1 dòng ở sheet Test Cases.',
    step3: 'Đảm bảo SQL Server đang chạy, sau đó chạy lệnh npm run test:e2e:report để thực thi HTTP API thật.',
    step4: 'Nếu có API Fail (sai HTTP status hoặc dữ liệu DB), script tự động ghi Bug ID vào sheet Bug List.',
    step5: 'Mục 4 (Code Coverage) để trống vì E2E tập trung kiểm thử luồng tích hợp HTTP → Service → SQL Server.',
    step6: 'Rà soát các lỗi API trong Bug List, kiểm tra case Skipped và xuất hồ sơ nghiệm thu.',
    row6Label: 'Tự động hóa',
    row6Desc: 'Dữ liệu từ dòng 6 trở đi được đọc trực tiếp từ kết quả JSON của Vitest E2E bằng vòng for.',
    skippedDesc: 'Cố ý bỏ qua trong Vitest E2E (it.skip / describe.skip), ví dụ queue-concurrency.e2e-spec.ts.',
    namingPattern: 'Mô tả luồng nghiệp vụ API rõ ràng, ví dụ: runs complete doctor workflow against real SQL Server database',
    principle: 'Khởi tạo NestJS App thật và gọi HTTP request qua Supertest; kiểm tra Guard JWT, phân quyền Role và dữ liệu lưu SQL Server.',
    commandSectionTitle: 'CHẠY KIỂM THỬ TÍCH HỢP API E2E (Vitest + Supertest)',
    commandLine: 'npm run test:e2e:report (chạy toàn bộ apps/api/test/*.e2e-spec.ts và tự động xuất Excel).',
    commandNote: 'Không cần bật npm run dev, nhưng bắt buộc dịch vụ SQL Server (DATABASE_URL) phải đang hoạt động.',
  },
  testCases,
  bugs,
};

fs.writeFileSync(contextJsonPath, JSON.stringify(context, null, 2), 'utf-8');

execFileSync('python', ['scripts/render_e2e_test_report.py', contextJsonPath], {
  cwd: rootDir,
  stdio: 'inherit',
  shell: true,
});

fs.rmSync(tmpDir, { recursive: true, force: true });

if (exitCode !== 0) {
  process.exit(exitCode);
}
