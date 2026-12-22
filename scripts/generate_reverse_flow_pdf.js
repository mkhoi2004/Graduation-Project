/**
 * DentalKhoi ERP & EMR - Reverse Flow & Exception Handling PDF Generator (v0.12)
 * Tài liệu Quy trình ngược (Reverse Flows) xử lý sai sót cho End-User theo từng phân hệ.
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const CHROME_PATH = fs.existsSync('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe')
  ? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
  : 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';

const OUTPUT_DIR = path.resolve('Document', 'User guide');
const PDF_OUTPUT_PATH = path.join(OUTPUT_DIR, 'Quy_Trinh_Nguoc.pdf');
const PDF_VERSION_PATH = path.join(OUTPUT_DIR, 'Quy_Trinh_Nguoc-v0.17.pdf');
const TEMP_HTML_PATH = path.resolve('temp_reverse_flow_spec.html');

if (!fs.existsSync(OUTPUT_DIR)) {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
}

const rows = [
  {
    module: 'Tiếp nhận & Thanh toán',
    scenario: '1. Nhập sai triệu chứng / nhầm phòng khi Bác sĩ CHƯA gọi khám (WAITING)',
    existing: 'cancelIntake + updateWaitingIntake',
    status: 'READY',
    steps: [
      '<strong>Sửa trực tiếp (không cần hủy STT):</strong> Vào <code>/reception/receipt</code>, chọn phiếu đang chờ (<code>WAITING</code>) → bấm nút <strong>Sửa triệu chứng / Phòng</strong>.',
      'Chỉnh sửa lại triệu chứng, mức ưu tiên hoặc chọn phòng khám chuyển đến → bấm <strong>Lưu thay đổi</strong> (giữ nguyên STT đã cấp).',
      '<strong>Trường hợp muốn hủy hẳn STT:</strong> Bấm <strong>Hủy phiếu</strong> tại <code>/reception/receipt</code> và nhập lý do bắt buộc.'
    ]
  },
  {
    module: 'Tiếp nhận & Thanh toán',
    scenario: '2. Nhập thiếu hoặc sai dịch vụ (chưa hoàn thành ca khám)',
    existing: 'updateIntakeServices',
    status: 'READY',
    steps: [
      'Vào <code>/reception/services</code> (Chỉ định dịch vụ).',
      'Chọn hồ sơ tiếp nhận cần sửa, thêm/bớt/đổi số lượng dịch vụ rồi bấm <strong>Lưu</strong>.',
      'Nếu phát sinh thêm tiền, sang <code>/reception/payment</code> để thu phần chênh lệch.'
    ]
  },
  {
    module: 'Tiếp nhận → Kế toán → Admin',
    scenario: '3. Khách ĐÃ đóng tiền nhưng hủy khám hoặc giảm bớt dịch vụ',
    existing: 'createRefundRequest + approveRefund',
    status: 'READY',
    steps: [
      '<strong>Tiếp nhận:</strong> Hủy phiếu tại <code>/reception/receipt</code> (nếu còn <code>WAITING</code>) hoặc phối hợp Bác sĩ hủy ca tại <code>/doctor</code>.',
      '<strong>Kế toán (ACCOUNTING_STAFF):</strong> Vào <code>/accounting/cash</code> (Thu chi), tìm đúng dòng <strong>THU (IN)</strong> của bệnh nhân, bấm icon <strong>mũi tên quay ngược màu vàng cam</strong> (<em>Yêu cầu hoàn tiền - dòng đảo</em>) ở cột <strong>Thao tác</strong>.',
      'Nhập số tiền yêu cầu hoàn + lý do bắt buộc → bấm <strong>Gửi yêu cầu hoàn tiền</strong>.',
      '<strong>Kế toán trưởng (accounting):</strong> Vào <code>/accounting/controls</code> → mục <strong>Yêu cầu hoàn tiền</strong> → bấm <strong>Duyệt hoàn tiền</strong> (người duyệt bắt buộc khác người tạo).'
    ]
  },
  {
    module: 'Bác sĩ',
    scenario: '4. Bác sĩ đang khám (IN_PROGRESS) phát hiện Tiếp nhận ghi sai triệu chứng / dịch vụ',
    existing: 'cancelExamination + returnToReception',
    status: 'READY',
    steps: [
      '<strong>Trả lại Tiếp nhận (không hủy hồ sơ):</strong> Tại <code>/doctor</code>, mở nút <strong>Từ chối / Ngừng khám</strong> → nhập lý do → bấm <strong>Trả lại Tiếp nhận</strong>.',
      'Hệ thống tự giải phóng giữ chỗ vật tư, đưa phiếu về trạng thái <code>WAITING</code> để Tiếp nhận sửa triệu chứng/phòng/dịch vụ rồi gọi khám lại.',
      '<strong>Trường hợp hủy hẳn ca:</strong> Bấm <strong>Xác nhận Ngừng khám</strong> (doanh thu = 0, ghi nhận chi phí VTYT đã dùng nếu có).'
    ]
  },
  {
    module: 'Bác sĩ → Admin → Kho/Kế toán',
    scenario: '5. Bác sĩ ĐÃ Hoàn thành & Ghi sổ (isLocked = true) mới phát hiện kê nhầm VTTH / Đơn thuốc / kết luận',
    existing: 'unlockExamination + returnStock (RETURN_IN) + reverseExamination',
    status: 'READY',
    steps: [
      '<strong>Admin:</strong> Vào <code>/accounting/controls</code> hoặc gọi API <code>POST /api/doctor/examinations/:id/unlock</code> kèm lý do bắt buộc → hệ thống ghi Audit Log và hoàn nhập kho (<code>RETURN_IN</code>).',
      'Hệ thống tự đẩy bút toán đảo sang Kế toán, lập phiếu <strong>Hoàn nhập kho (RETURN_IN)</strong> cộng lại tồn kho đúng các lô FEFO đã trừ và lưu Audit Log.',
      '<strong>Bác sĩ:</strong> Vào lại <code>/doctor</code> chỉnh sửa kết luận / VTTH / Đơn thuốc mang về và ghi sổ lại.'
    ]
  },
  {
    module: 'Kho → Kế toán trưởng',
    scenario: '6. Thủ kho nhập nhầm số lượng / đơn giá / hạn dùng trên phiếu kho',
    existing: 'cancel + rejectWarehouseReceipt',
    status: 'READY',
    steps: [
      '<strong>Chưa ghi sổ (DRAFT / PRINTED):</strong> Thủ kho vào <code>/warehouse/transactions</code> bấm <strong>Sửa</strong> hoặc <strong>Hủy phiếu</strong>.',
      '<strong>Đã gửi Kế toán trưởng duyệt:</strong> Kế toán trưởng vào <code>/accounting/warehouse-receipts</code> bấm <strong>Từ chối</strong> kèm lý do để trả về Thủ kho sửa lại.',
      '<strong>Đã ghi sổ (POSTED):</strong> Không xóa phiếu cũ; Thủ kho lập <strong>Phiếu xuất trả / Điều chỉnh</strong> mới để bù trừ chênh lệch.'
    ]
  },
  {
    module: 'Kế toán → Admin',
    scenario: '7. Chặn sửa dữ liệu quá khứ (Khóa kỳ kế toán) & Sửa sai sót sổ quỹ',
    existing: 'lockPeriod + Audit Log',
    status: 'READY',
    steps: [
      '<strong>Khóa kỳ kế toán:</strong> Kế toán trưởng vào <code>/accounting/controls</code> → bấm <strong>Khóa kỳ kế toán</strong> → nhập Năm, Tháng, Lý do.',
      '<strong>Sai sót sổ quỹ đã ghi sổ:</strong> Lập phiếu <strong>Hoàn tiền / Chi điều chỉnh</strong> kèm lý do (không xóa cứng); mọi thay đổi được lưu vết tại <code>/admin/system</code> (Audit Log).'
    ]
  },
  {
    module: 'Nhân sự & Tiền lương',
    scenario: '8. Quên chấm công hoặc tính nhầm bảng lương',
    existing: 'Bổ sung công + cancelPayroll',
    status: 'READY',
    steps: [
      '<strong>Sai chấm công:</strong> HR vào <code>/hr/attendance</code> chọn <strong>Bổ sung / Sửa công</strong> (chỉ thực hiện được khi chưa khóa công tháng).',
      '<strong>Sai bảng lương (trạng thái DRAFT):</strong> HR vào <code>/hr/payroll</code> sửa trực tiếp từng dòng hoặc bấm hủy để lập lại.',
      '<strong>Đã LOCKED bảng lương:</strong> Đã đẩy công nợ lương <code>EMPLOYEE_PAYABLE</code> sang <code>/accounting/debts</code>; lập bảng điều chỉnh bù trừ vào kỳ lương tháng sau.'
    ]
  }
];

const htmlContent = `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <title>Quy trình ngược (Reverse Flows) - DentalKhoi v0.12</title>
  <style>
    @page {
      size: A4 landscape;
      margin: 12mm 12mm 14mm 12mm;
    }
    * { box-sizing: border-box; }
    body {
      font-family: "Segoe UI", Arial, sans-serif;
      color: #0f172a;
      font-size: 10.5px;
      line-height: 1.45;
      margin: 0;
    }
    .header {
      border-bottom: 2px solid #5546e8;
      padding-bottom: 8px;
      margin-bottom: 12px;
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
    }
    .header h1 {
      margin: 0;
      font-size: 17px;
      color: #1e1b4b;
      letter-spacing: -0.2px;
    }
    .header p {
      margin: 3px 0 0;
      font-size: 11px;
      color: #475569;
    }
    .meta {
      text-align: right;
      font-size: 10px;
      color: #475569;
    }
    .badge-ver {
      display: inline-block;
      background: #eef2ff;
      color: #4338ca;
      border: 1px solid #c7d2fe;
      padding: 2px 8px;
      border-radius: 999px;
      font-weight: 700;
      margin-bottom: 3px;
    }
    .rule-box {
      background: #f8fafc;
      border-left: 4px solid #5546e8;
      padding: 8px 12px;
      margin-bottom: 12px;
      font-size: 10.5px;
    }
    table {
      width: 100%;
      border-collapse: collapse;
    }
    th {
      background: #1e1b4b;
      color: #ffffff;
      text-align: left;
      padding: 7px 8px;
      font-size: 10px;
      text-transform: uppercase;
      letter-spacing: 0.3px;
      border: 1px solid #1e1b4b;
    }
    td {
      padding: 7px 8px;
      border: 1px solid #cbd5e1;
      vertical-align: top;
    }
    tr:nth-child(even) td {
      background: #f8fafc;
    }
    tr {
      page-break-inside: avoid;
    }
    code {
      background: #f1f5f9;
      color: #3730a3;
      padding: 1px 4px;
      border-radius: 3px;
      font-family: Consolas, monospace;
      font-size: 9.5px;
    }
    ol {
      margin: 0;
      padding-left: 15px;
    }
    li {
      margin-bottom: 2px;
    }
    .tag {
      display: inline-block;
      margin-top: 4px;
      padding: 1px 6px;
      border-radius: 4px;
      font-size: 9px;
      font-weight: 700;
    }
    .tag-ready {
      background: #dcfce7;
      color: #166534;
    }
    .tag-partial {
      background: #fef3c7;
      color: #92400e;
    }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <h1>TÀI LIỆU QUY TRÌNH NGƯỢC XỬ LÝ SAI SÓT (REVERSE FLOWS)</h1>
      <p>Hệ thống Quản lý Phòng khám Nha khoa DentalKhoi — Hướng dẫn thao tác chi tiết theo từng phân hệ</p>
    </div>
    <div class="meta">
      <div class="badge-ver">Phiên bản: v0.17</div><br />
      <span>Đồng bộ với Route-v0.17, Cài đặt định mức Kho &amp; Ollama AI</span>
    </div>
  </div>

  <div class="rule-box">
    <strong>Nguyên tắc chung:</strong> Không cho phép nhân viên tự ý sửa đè dữ liệu khi bước sau đã tiếp nhận/ghi sổ. Mọi thao tác hủy, hoàn tiền, mở khóa hoặc từ chối đều bắt buộc nhập <strong>lý do</strong> và được ghi dấu vết kiểm toán (Audit Log).
  </div>

  <table>
    <thead>
      <tr>
        <th style="width: 13%;">Phân hệ</th>
        <th style="width: 22%;">Tình huống làm sai</th>
        <th style="width: 15%;">Cơ chế đã có</th>
        <th style="width: 50%;">Hướng dẫn thao tác chi tiết (Bước nào, ở đâu)</th>
      </tr>
    </thead>
    <tbody>
      ${rows
        .map(
          (r) => `
        <tr>
          <td><strong>${r.module}</strong></td>
          <td><strong>${r.scenario}</strong></td>
          <td>
            <code>${r.existing}</code><br />
            <span class="tag ${r.status === 'READY' ? 'tag-ready' : 'tag-partial'}">
              ${r.status === 'READY' ? 'Sẵn sàng trên UI' : 'Có API / Nên mở rộng UI'}
            </span>
          </td>
          <td>
            <ol>
              ${r.steps.map((s) => `<li>${s}</li>`).join('')}
            </ol>
          </td>
        </tr>
      `
        )
        .join('')}
    </tbody>
  </table>
</body>
</html>`;

fs.writeFileSync(TEMP_HTML_PATH, htmlContent, 'utf-8');
console.log('Generating Reverse Flow PDF...');

execSync(
  `"${CHROME_PATH}" --headless --disable-gpu --no-sandbox --print-to-pdf="${PDF_OUTPUT_PATH}" --no-pdf-header-footer "${TEMP_HTML_PATH}"`,
  { stdio: 'inherit' }
);

fs.copyFileSync(PDF_OUTPUT_PATH, PDF_VERSION_PATH);
if (fs.existsSync(TEMP_HTML_PATH)) {
  fs.unlinkSync(TEMP_HTML_PATH);
}

console.log(`SUCCESS: Created ${PDF_OUTPUT_PATH} and ${PDF_VERSION_PATH}`);
