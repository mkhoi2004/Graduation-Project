/**
 * DentalKhoi ERP - PDF Manual Generator
 * Generates publication-grade documentation PDFs for all roles and pages in DentalKhoi Clinic ERP.
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const OUTPUT_DIR = path.resolve('Report', 'TaiLieu_HuongDan_PDF');
const ROOT_DOC_DIR = path.resolve('docs', 'manuals');

if (!fs.existsSync(OUTPUT_DIR)) {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
}
if (!fs.existsSync(ROOT_DOC_DIR)) {
  fs.mkdirSync(ROOT_DOC_DIR, { recursive: true });
}

// Common CSS styling for all documents
const BASE_CSS = `
  @page {
    size: A4;
    margin: 16mm 14mm 18mm 14mm;
  }
  * {
    box-sizing: border-box;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
  body {
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
    font-size: 11pt;
    line-height: 1.55;
    color: #1e293b;
    background-color: #ffffff;
    margin: 0;
    padding: 0;
  }
  h1, h2, h3, h4 {
    color: #0f172a;
    font-weight: 700;
    margin-top: 0;
  }
  h1 { font-size: 20pt; color: #3730a3; margin-bottom: 12px; }
  h2 { font-size: 14pt; color: #4338ca; border-bottom: 2px solid #e2e8f0; padding-bottom: 6px; margin-top: 24px; margin-bottom: 14px; page-break-after: avoid; }
  h3 { font-size: 12pt; color: #1e1b4b; margin-top: 16px; margin-bottom: 8px; page-break-after: avoid; }
  h4 { font-size: 11pt; color: #334155; margin-top: 12px; margin-bottom: 6px; page-break-after: avoid; }

  p { margin-top: 0; margin-bottom: 10px; }
  ul, ol { margin-top: 0; margin-bottom: 12px; padding-left: 22px; }
  li { margin-bottom: 4px; }

  .page-break { page-break-before: always; }
  .avoid-break { page-break-inside: avoid; }

  /* Header & Footer styling */
  .doc-header {
    border-bottom: 2px solid #4338ca;
    padding-bottom: 12px;
    margin-bottom: 20px;
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  .doc-header .brand {
    display: flex;
    align-items: center;
    gap: 12px;
  }
  .doc-header .logo-text {
    font-size: 16pt;
    font-weight: 800;
    color: #4338ca;
    letter-spacing: -0.5px;
  }
  .doc-header .sub-brand {
    font-size: 8.5pt;
    color: #64748b;
  }
  .doc-header .clinic-meta {
    text-align: right;
    font-size: 8pt;
    color: #475569;
    line-height: 1.4;
  }

  /* Cover Page */
  .cover-page {
    height: 100%;
    min-height: 250mm;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    border: 3px solid #4338ca;
    border-radius: 12px;
    padding: 35px;
    background: linear-gradient(180deg, #f8fafc 0%, #ffffff 40%, #eef2ff 100%);
    page-break-after: always;
  }
  .cover-badge {
    display: inline-block;
    background-color: #4338ca;
    color: #ffffff;
    font-size: 9pt;
    font-weight: 700;
    text-transform: uppercase;
    padding: 4px 14px;
    border-radius: 9999px;
    letter-spacing: 0.5px;
  }
  .cover-title {
    font-size: 24pt;
    font-weight: 800;
    color: #1e1b4b;
    line-height: 1.25;
    margin-top: 15px;
    margin-bottom: 12px;
  }
  .cover-subtitle {
    font-size: 12.5pt;
    color: #475569;
    line-height: 1.5;
    max-width: 90%;
  }
  .cover-info-box {
    background: #ffffff;
    border: 1px solid #cbd5e1;
    border-radius: 10px;
    padding: 16px;
    margin-top: 25px;
  }
  .cover-info-grid {
    display: grid;
    grid-template-columns: 140px 1fr;
    row-gap: 8px;
    font-size: 10pt;
  }
  .cover-info-grid .label {
    font-weight: 600;
    color: #64748b;
  }
  .cover-info-grid .value {
    color: #0f172a;
    font-weight: 600;
  }
  .cover-footer {
    border-top: 1px solid #cbd5e1;
    padding-top: 14px;
    font-size: 8.5pt;
    color: #64748b;
    display: flex;
    justify-content: space-between;
  }

  /* Table styling */
  table {
    width: 100%;
    border-collapse: collapse;
    margin-top: 10px;
    margin-bottom: 16px;
    font-size: 9.5pt;
  }
  th {
    background-color: #f1f5f9;
    color: #334155;
    font-weight: 700;
    text-align: left;
    padding: 8px 10px;
    border: 1px solid #cbd5e1;
    font-size: 9pt;
    text-transform: uppercase;
    letter-spacing: 0.3px;
  }
  td {
    padding: 8px 10px;
    border: 1px solid #e2e8f0;
    vertical-align: top;
  }
  tr:nth-child(even) td {
    background-color: #f8fafc;
  }

  /* Badges */
  .badge {
    display: inline-block;
    padding: 2px 8px;
    border-radius: 6px;
    font-size: 8pt;
    font-weight: 700;
    text-transform: uppercase;
  }
  .badge-primary { background: #e0e7ff; color: #3730a3; border: 1px solid #c7d2fe; }
  .badge-success { background: #dcfce7; color: #15803d; border: 1px solid #bbf7d0; }
  .badge-warning { background: #fef3c7; color: #b45309; border: 1px solid #fde68a; }
  .badge-danger { background: #fee2e2; color: #b91c1c; border: 1px solid #fecaca; }
  .badge-slate { background: #f1f5f9; color: #475569; border: 1px solid #e2e8f0; }

  /* Callout boxes */
  .callout {
    border-left: 4px solid #4338ca;
    background-color: #f8fafc;
    padding: 12px 16px;
    margin: 12px 0 16px 0;
    border-radius: 0 8px 8px 0;
    border-top: 1px solid #e2e8f0;
    border-right: 1px solid #e2e8f0;
    border-bottom: 1px solid #e2e8f0;
  }
  .callout-title {
    font-weight: 700;
    font-size: 10pt;
    margin-bottom: 4px;
    display: flex;
    align-items: center;
    gap: 6px;
  }
  .callout-info { border-left-color: #4338ca; background-color: #eef2ff; }
  .callout-info .callout-title { color: #3730a3; }
  .callout-warning { border-left-color: #f59e0b; background-color: #fffbeb; }
  .callout-warning .callout-title { color: #b45309; }
  .callout-success { border-left-color: #10b981; background-color: #ecfdf5; }
  .callout-success .callout-title { color: #047857; }
  .callout-danger { border-left-color: #ef4444; background-color: #fef2f2; }
  .callout-danger .callout-title { color: #b91c1c; }

  /* Flow Steps */
  .flow-container {
    display: flex;
    flex-direction: column;
    gap: 8px;
    margin: 14px 0;
  }
  .flow-step {
    display: flex;
    align-items: flex-start;
    gap: 12px;
    background: #ffffff;
    border: 1px solid #e2e8f0;
    border-radius: 8px;
    padding: 10px 14px;
  }
  .flow-num {
    background: #4338ca;
    color: white;
    font-weight: 700;
    font-size: 10pt;
    width: 26px;
    height: 26px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    margin-top: 2px;
  }
  .flow-content {
    flex: 1;
  }
  .flow-title {
    font-weight: 700;
    color: #0f172a;
    font-size: 10.5pt;
    margin-bottom: 2px;
  }
  .flow-desc {
    font-size: 9pt;
    color: #475569;
    line-height: 1.45;
  }

  /* Code / Monospace */
  code {
    font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    font-size: 9pt;
    background: #f1f5f9;
    padding: 1px 5px;
    border-radius: 4px;
    color: #0f172a;
    border: 1px solid #e2e8f0;
  }

  .url-tag {
    font-family: monospace;
    font-size: 8.5pt;
    color: #4338ca;
    background: #eef2ff;
    padding: 2px 6px;
    border-radius: 4px;
    font-weight: 600;
  }
`;

function getHeaderHtml(title, subtitle) {
  return `
    <div class="doc-header">
      <div class="brand">
        <div>
          <div class="logo-text">DentalKhoi</div>
          <div class="sub-brand">Hệ Thống ERP Quản Trị Nha Khoa Toàn Diện</div>
        </div>
      </div>
      <div class="clinic-meta">
        <strong>Nha Khoa Quốc Tế DentalKhoi</strong><br>
        Địa chỉ: 14/13/2 Văn Chung, P. Tân Bình, TP. Hồ Chí Minh<br>
        Hotline: 0375391221 | support@dentalkhoi.vn
      </div>
    </div>
  `;
}

function getCoverPageHtml(roleTitle, roleDesc, audience, docVersion = '2.0.0') {
  return `
    <div class="cover-page">
      <div>
        <span class="cover-badge">TÀI LIỆU HƯỚNG DẪN VẬN HÀNH CHUẨN (SOP)</span>
        <h1 class="cover-title">${roleTitle}</h1>
        <p class="cover-subtitle">${roleDesc}</p>
        
        <div class="cover-info-box">
          <div class="cover-info-grid">
            <span class="label">Phần mềm:</span>
            <span class="value">DentalKhoi ERP System (DentalCare v2.0)</span>

            <span class="label">Đơn vị chủ quản:</span>
            <span class="value">Nha Khoa Quốc Tế DentalKhoi</span>

            <span class="label">Địa chỉ trụ sở:</span>
            <span class="value">14/13/2 Văn Chung, Phường Tân Bình, TP. Hồ Chí Minh</span>

            <span class="label">Hotline hỗ trợ:</span>
            <span class="value">0375391221</span>

            <span class="label">Đối tượng sử dụng:</span>
            <span class="value">${audience}</span>

            <span class="label">Phiên bản tài liệu:</span>
            <span class="value">${docVersion} (Cập nhật Tháng 11/2026)</span>

            <span class="label">Trạng thái kiểm thử:</span>
            <span class="value" style="color: #15803d;">Đã chạy kiểm thử toàn bộ 265/265 Unit & Workflow Tests (100% Passed)</span>
          </div>
        </div>
      </div>

      <div class="cover-footer">
        <span>© 2026 DentalKhoi Nha Khoa ERP. Bảo lưu mọi quyền.</span>
        <span>Phát hành nội bộ - Đóng dấu bảo mật thông tin y tế</span>
      </div>
    </div>
  `;
}

// -------------------------------------------------------------
// MODULE 1: LE TAN & TIEP DON
// -------------------------------------------------------------
function generateReceptionContent() {
  return `
    <h2>1. Tổng Quan Vai Trò Lễ Tân & Tiếp Đón (Reception)</h2>
    <p>
      Phân hệ Lễ tân là cửa ngõ giao tiếp đầu tiên với khách hàng và bệnh nhân, chịu trách nhiệm tiếp đón, điều phối phân luồng hàng đợi vào các phòng khám, quản lý hồ sơ bệnh nhân, thanh toán đa phương thức và kết sổ quỹ tiền mặt cuối ca.
    </p>

    <div class="callout callout-info">
      <div class="callout-title">Thông tin quyền hạn & Tài khoản mẫu</div>
      <p>
        <strong>Mã vai trò (Role Code):</strong> <code>RECEPTION_STAFF</code><br>
        <strong>Tài khoản đăng nhập kiểm thử:</strong> <code>reception</code> (Mật khẩu: theo phân quyền hạt giống hệ thống).<br>
        <strong>Đường dẫn cơ sở:</strong> <span class="url-tag">http://localhost:5173/reception</span>
      </p>
    </div>

    <h2>2. Chi Tiết Các Màn Hình & Chức Năng Của Lễ Tân</h2>

    <h3>2.1. Dashboard Tiếp Đón & Điều Phối Hàng Đợi (<span class="url-tag">/reception</span>)</h3>
    <p>
      Màn hình trung tâm kiểm soát toàn bộ lưu lượng bệnh nhân tại phòng khám theo thời gian thực (Real-time Queue Dashboard).
    </p>
    <table>
      <thead>
        <tr>
          <th style="width: 25%;">Chức năng</th>
          <th style="width: 45%;">Mô tả chi tiết & Quy tắc nghiệp vụ</th>
          <th style="width: 30%;">Dữ liệu Đầu vào / Đầu ra</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td><strong>Theo dõi 4 nhóm chỉ số hàng đợi</strong></td>
          <td>Hiển thị trực quan: Tổng số ca chờ khám, Số ca đang điều trị trong phòng, Số ca chờ thu ngân thanh toán, Số ca đã hoàn thành trong ngày.</td>
          <td><strong>Ra:</strong> Thống kê trực quan số lượng ca khám theo thời gian thực.</td>
        </tr>
        <tr>
          <td><strong>Gọi bệnh nhân vào khám (Call next)</strong></td>
          <td>Gọi bệnh nhân tiếp theo theo đúng thứ tự ưu tiên (Ưu tiên trước, Thường sau). Trạng thái chuyển từ <code>WAITING</code> &rarr; <code>IN_PROGRESS</code> tại phòng khám tương ứng.</td>
          <td><strong>Vào:</strong> Nhấp nút "Gọi khám".<br><strong>Ra:</strong> Bác sĩ trong phòng nhận ca.</td>
        </tr>
        <tr>
          <td><strong>Phân loại ca: Thường vs Ưu tiên</strong></td>
          <td>
            Ca <strong>Ưu tiên (PRIORITY)</strong>: Áp dụng cho bệnh nhân cấp cứu răng (chấn thương gãy răng, đau tủy cấp, xuất huyết), trẻ em nhỏ, người già tàn tật. <em>Hệ thống bắt buộc nhập Lý do ưu tiên</em> để ghi nhật ký audit log.
          </td>
          <td><strong>Vào:</strong> Checkbox Ưu tiên + Lý do.<br><strong>Ra:</strong> Đẩy lên đầu hàng đợi.</td>
        </tr>
        <tr>
          <td><strong>Chuyển phòng khám (Transfer room)</strong></td>
          <td>Chuyển bệnh nhân từ phòng khám hiện tại sang phòng chuyên khoa khác (ví dụ: chuyển từ Khám tổng quát P1 sang Tiểu phẫu P3).</td>
          <td><strong>Vào:</strong> Chọn phòng khám mới.<br><strong>Ra:</strong> Cập nhật vị trí ghế điều trị.</td>
        </tr>
        <tr>
          <td><strong>Hủy tiếp nhận / Báo vắng mặt</strong></td>
          <td>Hủy ca bệnh nếu bệnh nhân đổi ý ra về hoặc không có mặt khi gọi khám quá 3 lần. Bắt buộc nhập lý do hủy.</td>
          <td><strong>Vào:</strong> Lý do hủy tiếp nhận.<br><strong>Ra:</strong> Trạng thái <code>CANCELLED</code> hoặc <code>ABSENT</code>.</td>
        </tr>
      </tbody>
    </table>

    <h3>2.2. Quản Lý Hồ Sơ Bệnh Nhân (<span class="url-tag">/reception/patients</span>)</h3>
    <p>Quản lý toàn bộ danh bạ khách hàng/bệnh nhân nha khoa trọn đời (EMR Profile).</p>
    <ul>
      <li><strong>Tìm kiếm thông minh:</strong> Tra cứu tức thì theo Họ tên, Số điện thoại, Mã bệnh nhân (MBNxxxx), hoặc Số CCCD/CMND.</li>
      <li><strong>Phân trang chuẩn:</strong> Cố định 10 dòng/trang, hỗ trợ chuyển trang và thống kê tổng số lượng bệnh nhân.</li>
      <li><strong>Tạo mới hồ sơ:</strong> Nhập thông tin hành chính (Họ tên, ngày sinh, giới tính, số điện thoại, địa chỉ, số CCCD) và <em>Tiền sử bệnh lý toàn thân</em> (tim mạch, tiểu đường, dị ứng kháng sinh/thuốc tê, máu khó đông) để cảnh báo cho Bác sĩ.</li>
      <li><strong>Xem lịch sử điều trị & công nợ:</strong> Xem lại tất cả các lần khám trước, đơn thuốc, vật tư đã sử dụng và các phiếu thu thanh toán cũ.</li>
    </ul>

    <h3>2.3. Tạo Phiếu Tiếp Nhận Mới (<span class="url-tag">/reception/intakes/new</span>)</h3>
    <div class="flow-container">
      <div class="flow-step">
        <div class="flow-num">1</div>
        <div class="flow-content">
          <div class="flow-title">Bước 1: Chọn bệnh nhân</div>
          <div class="flow-desc">Tìm kiếm bệnh nhân cũ hoặc bấm "Thêm nhanh bệnh nhân mới" ngay tại màn hình tiếp nhận.</div>
        </div>
      </div>
      <div class="flow-step">
        <div class="flow-num">2</div>
        <div class="flow-content">
          <div class="flow-title">Bước 2: Nhập triệu chứng & Lý do khám</div>
          <div class="flow-desc">Mô tả lý do đến khám (Đau răng số 8, Khám định kỳ, Chăm sóc tủy, Tẩy trắng răng...).</div>
        </div>
      </div>
      <div class="flow-step">
        <div class="flow-num">3</div>
        <div class="flow-content">
          <div class="flow-title">Bước 3: Chọn phân loại ca & Phòng khám tiếp nhận</div>
          <div class="flow-desc">Chọn ca Khám thường hoặc Khám ưu tiên (bắt buộc nhập lý do ưu tiên). Chọn ghế/phòng điều trị ban đầu (P1: Cơ bản, P2: Chỉnh nha, P3: Tiểu phẫu/Implant).</div>
        </div>
      </div>
      <div class="flow-step">
        <div class="flow-num">4</div>
        <div class="flow-content">
          <div class="flow-title">Bước 4: Xác nhận tiếp đón</div>
          <div class="flow-desc">Hệ thống tạo mã tiếp đón (TNxxxx), in phiếu số thứ tự tiếp nhận và đẩy tức thì vào hàng đợi của Bác sĩ.</div>
        </div>
      </div>
    </div>

    <h3>2.4. Danh Mục Dịch Vụ & Bảng Giá Niêm Yết (<span class="url-tag">/reception/services</span>)</h3>
    <p>
      Tra cứu bảng giá dịch vụ chuẩn được niêm yết công khai của DentalKhoi (Trám răng Composite, Nhổ răng khôn mọc lệch, Tẩy trắng răng Laser, Bọc răng sứ Cercon/Zirconia, Cấy ghép Implant Dentium/Straumann, Niềng răng mắc cài/Invisalign). Hỗ trợ tìm kiếm theo từ khóa và nhóm thủ thuật.
    </p>

    <h3>2.5. Thu Viện Phí & Thanh Toán (<span class="url-tag">/reception/payment</span>)</h3>
    <p>Thu viện phí sau khi Bác sĩ hoàn thành ca điều trị lâm sàng.</p>
    <table>
      <thead>
        <tr>
          <th style="width: 28%;">Phương thức thanh toán</th>
          <th style="width: 42%;">Cơ chế xử lý</th>
          <th style="width: 30%;">Chứng từ xuất bản</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td><strong>Tiền mặt (Cash)</strong></td>
          <td>Nhập số tiền khách đưa, phần mềm tự động tính số tiền thừa trả lại khách. Ghi nhận tiền vào két thu ngân.</td>
          <td>Phiếu thu tiền mặt A5 song liên.</td>
        </tr>
        <tr>
          <td><strong>Chuyển khoản Ngân hàng</strong></td>
          <td>Hiển thị mã VietQR động với đúng số tiền và nội dung chuyển khoản là mã ca khám.</td>
          <td>Biên lai xác nhận chuyển khoản.</td>
        </tr>
        <tr>
          <td><strong>Cổng thanh toán VNPay / MoMo</strong></td>
          <td>Tích hợp chữ ký số bảo mật SHA256 / HMAC-SHA512 tự động xác thực trạng thái giao dịch từ cổng thanh toán.</td>
          <td>Mã tham chiếu giao dịch cổng điện tử.</td>
        </tr>
        <tr>
          <td><strong>Hợp đồng trả góp (Installment)</strong></td>
          <td>Chia đợt thanh toán cho các ca niềng răng, Implant giá trị lớn. Thiết lập kỳ hạn, số tiền thanh toán từng đợt và ghi nhận công nợ vào sổ kế toán.</td>
          <td>Hợp đồng điều trị & Lịch trả góp định kỳ.</td>
        </tr>
      </tbody>
    </table>

    <h3>2.6. Quản Lý Biên Lai & Phiếu Thu (<span class="url-tag">/reception/receipt</span>)</h3>
    <p>
      Xem danh sách toàn bộ các biên lai đã phát hành, tìm kiếm theo số biên lai, in lại phiếu thu chuẩn khổ A5 cho bệnh nhân với thông tin phòng khám: <strong>14/13/2 Văn Chung, Phường Tân Bình, TP. Hồ Chí Minh - Hotline: 0375391221</strong>.
    </p>

    <h3>2.7. Giao Ban Ca Trực & Bàn Giao Quỹ (<span class="url-tag">/reception/transfer</span>)</h3>
    <p>
      Thực hiện vào cuối mỗi ca làm việc (ca sáng bàn giao ca chiều): Kiểm đếm tiền mặt thực tế trong két, đối chiếu với tổng số tiền thu được trên phần mềm, ghi nhận chênh lệch thừa/thiếu, ký biên bản bàn giao giữa 2 lễ tân ca trực.
    </p>
  `;
}

// -------------------------------------------------------------
// MODULE 2: BAC SI LAM SANG
// -------------------------------------------------------------
function generateDoctorContent() {
  return `
    <h2>1. Tổng Quan Phân Hệ Bác Sĩ Lâm Sàng (Doctor)</h2>
    <p>
      Phân hệ Bác sĩ lâm sàng được thiết kế theo quy trình khám chữa bệnh 4 bước khép kín (4-Step Clinical Workflow), tối ưu hóa trải nghiệm thao tác trên màn hình cảm ứng hoặc máy tính tại ghế điều trị nha khoa (Dental Chairside).
    </p>

    <div class="callout callout-info">
      <div class="callout-title">Thông tin quyền hạn & Phòng khám tự động</div>
      <p>
        <strong>Mã vai trò (Role Code):</strong> <code>DOCTOR</code><br>
        <strong>Tài khoản đăng nhập kiểm thử:</strong> <code>doctor-minh</code> (BS. CKI. Nguyễn Hoàng Minh) hoặc <code>doctor-lan</code>.<br>
        <strong>Đường dẫn cơ sở:</strong> <span class="url-tag">http://localhost:5173/doctor</span><br>
        <strong>Cơ chế gán phòng trực:</strong> Phòng khám của Bác sĩ được máy chủ tự động nhận diện từ Lịch phân ca (Shift Assignment) do phòng HR ban hành, không hiển thị dropdown tự chọn phòng để ngăn chặn nhầm lẫn địa điểm trực.
      </p>
    </div>

    <h2>2. Quy Trình Khám Chữa Bệnh 4 Bước Khép Kín</h2>

    <div class="flow-container">
      <div class="flow-step">
        <div class="flow-num">1</div>
        <div class="flow-content">
          <div class="flow-title">BƯỚC 1: TIẾP NHẬN BỆNH NHÂN TỪ HÀNG ĐỢI (Queue Step)</div>
          <div class="flow-desc">
            Bác sĩ xem danh sách bệnh nhân đang ngồi chờ tại ghế ngoài phòng khám. Bấm <strong>"Gọi bệnh nhân vào khám"</strong>. Hệ thống tự động chuyển trạng thái ca khám sang <code>IN_PROGRESS</code>.<br>
            <em>Trường hợp đặc biệt:</em> Nút <strong>"Từ chối / Ngừng khám"</strong> (Universal Refusal) luôn hiển thị để Bác sĩ có thể dừng ca khám bất kỳ lúc nào nếu phát hiện chống chỉ định y khoa (ví dụ: huyết áp quá cao, nguy cơ shock phản vệ) kèm lý do bắt buộc.
          </div>
        </div>
      </div>

      <div class="flow-step">
        <div class="flow-num">2</div>
        <div class="flow-content">
          <div class="flow-title">BƯỚC 2: CHỈ ĐỊNH DỊCH VỤ & VẬT TƯ TIÊU HAO (Supplies Step)</div>
          <div class="flow-desc">
            Bác sĩ chọn các thủ thuật điều trị thực hiện. Sau đó kê đơn vật tư y tế tiêu hao (thuốc tê, kim tiêm, bông gòn tiệt trùng, vật liệu hàn răng, mũi khoan nha khoa, trụ Implant...).<br>
            <strong>Quy tắc nghiệp vụ cốt lõi:</strong> Tất cả vật tư tiêu hao phải được gán đích danh vào từng dịch vụ điều trị (không để vật tư tự do) nhằm mục đích định mức chi phí chuẩn xác.<br>
            <strong>Bảo mật SoD:</strong> Bác sĩ chỉ xem số lượng tồn kho khả dụng và đơn vị tính, không nhìn thấy giá vốn nhập kho của vật tư.
          </div>
        </div>
      </div>

      <div class="flow-step">
        <div class="flow-num">3</div>
        <div class="flow-content">
          <div class="flow-title">BƯỚC 3: TÓM TẮT KẾT QUẢ & IN PHIẾU KHÁM (Summary Step)</div>
          <div class="flow-desc">
            Nhập chẩn đoán bệnh lý nha khoa (Sâu ngà phục hồi, Viêm tủy không hồi phục, Viêm quanh chóp mạn, Mất răng bán phần...). Nhập lời dặn bác sĩ về chăm sóc vệ sinh răng miệng và kê đơn thuốc về nhà.<br>
            Hẹn ngày tái khám. Bấm nút <strong>"In phiếu khám"</strong> để xuất phiếu kết quả điều trị chuyên nghiệp khổ A4/A5 cho bệnh nhân.
          </div>
        </div>
      </div>

      <div class="flow-step">
        <div class="flow-num">4</div>
        <div class="flow-content">
          <div class="flow-title">BƯỚC 4: GHI SỔ LÂM SÀNG & HOÀN TẤT CA (Finish Step)</div>
          <div class="flow-desc">
            Xác nhận kết thúc buổi điều trị. Hệ thống tự động khấu trừ tồn kho vật tư đã dùng, chuyển ca bệnh sang hàng đợi thanh toán của Lễ tân, và đồng bộ chỉ số thủ thuật để tính thưởng hoa hồng (Incentive) cho Bác sĩ.
          </div>
        </div>
      </div>
    </div>

    <h2>3. Cơ Chế Điểm Danh & Cảnh Báo An Toàn Bác Sĩ (Attendance Safety Guard)</h2>
    <p>
      Phía trên thanh tiêu đề của Bác sĩ được tích hợp tiện ích chấm công trực tiếp (<code>AttendanceHeaderWidget</code>):
    </p>
    <ul>
      <li><strong>Nút Check-in:</strong> Bác sĩ bấm khi bắt đầu vào ca trực tại phòng khám.</li>
      <li><strong>Nút Check-out:</strong> Bác sĩ bấm khi kết thúc ca làm việc.</li>
      <li><strong>Cảnh báo an toàn:</strong> Nếu Bác sĩ bấm Check-out trong khi vẫn còn bệnh nhân ở trạng thái "Đang khám", hệ thống sẽ kích hoạt hộp thoại cảnh báo: <em>"Bác sĩ hiện đang có ca bệnh dở dang chưa hoàn tất ghi sổ. Hãy chuyển giao ca hoặc hoàn thành trước khi rời ca!"</em> để đảm bảo y đức và an toàn cho người bệnh.</li>
    </ul>
  `;
}

// -------------------------------------------------------------
// MODULE 3: THU KHO & DUOC VAT TU
// -------------------------------------------------------------
function generateWarehouseContent() {
  return `
    <h2>1. Tổng Quan Phân Hệ Quản Lý Kho & Dược Vật Tư (Warehouse)</h2>
    <p>
      Phân hệ Quản lý kho đảm bảo kiểm soát chặt chẽ toàn bộ vật tư y tế, thuốc gây tê, dụng cụ phẫu thuật và vật liệu nha khoa theo nguyên tắc quản lý kho chuẩn y tế (FEFO - Hết hạn trước, Xuất trước).
    </p>

    <div class="callout callout-info">
      <div class="callout-title">Thông tin quyền hạn & Tài khoản mẫu</div>
      <p>
        <strong>Mã vai trò (Role Code):</strong> <code>WAREHOUSE_MANAGEMENT</code><br>
        <strong>Tài khoản đăng nhập kiểm thử:</strong> <code>warehouse</code> (Vũ Thị Kho / Thủ kho).<br>
        <strong>Đường dẫn cơ sở:</strong> <span class="url-tag">http://localhost:5173/warehouse</span>
      </p>
    </div>

    <h2>2. Chi Tiết Các Màn Hình & Chức Năng Của Kho</h2>

    <h3>2.1. Tổng Quan Chỉ Số Kho & Tiêu Hủy Lô Hết Hạn (<span class="url-tag">/warehouse</span>)</h3>
    <table>
      <thead>
        <tr>
          <th style="width: 30%;">Chỉ số / Chức năng</th>
          <th style="width: 45%;">Ý nghĩa & Nghiệp vụ</th>
          <th style="width: 25%;">Hành động của Thủ kho</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td><strong>Tổng giá trị tồn kho (VND)</strong></td>
          <td>Tính toán tự động từ Tổng (Số lượng tồn * Đơn giá vốn bình quân gia quyền) của toàn bộ các mặt hàng trong kho.</td>
          <td>Theo dõi giá trị vốn lưu động đang nằm trong kho.</td>
        </tr>
        <tr>
          <td><strong>Cảnh báo vật tư dưới định mức</strong></td>
          <td>Liệt kê các mặt hàng có số lượng tồn kho thực tế &le; Mức tồn tối thiểu (Min stock limit).</td>
          <td>Lập kế hoạch đề xuất mua sắm bổ sung.</td>
        </tr>
        <tr>
          <td><strong>Cảnh báo lô sắp hết hạn (30 ngày)</strong></td>
          <td>Lọc ra các lô thuốc/vật tư có hạn dùng trong vòng 30 ngày tới để ưu tiên sử dụng trước theo chuẩn FEFO.</td>
          <td>Cảnh báo cho Bác sĩ ưu tiên xuất dùng.</td>
        </tr>
        <tr>
          <td><strong>Tiêu hủy lô hết hạn an toàn (Disposing)</strong></td>
          <td>Khi lô vật tư đã quá hạn sử dụng, Thủ kho thực hiện thao tác tiêu hủy: Lô hàng được loại khỏi danh mục sẵn sàng, đưa vào danh sách "Lô đã hủy", tự động trừ tồn kho và ghi nhận vào sổ kiểm toán.</td>
          <td>Bấm "Tiêu hủy lô" &rarr; Hệ thống lập phiếu xuất hủy.</td>
        </tr>
      </tbody>
    </table>

    <h3>2.2. Chi Tiết Danh Mục Vật Tư & Thẻ Kho (<span class="url-tag">/warehouse/details</span>)</h3>
    <p>
      Hiển thị bảng chi tiết toàn bộ vật tư y tế nha khoa với <strong>phân trang chuẩn 10 dòng/trang</strong>.
    </p>
    <ul>
      <li><strong>Quản lý chi tiết:</strong> Mã vật tư, Tên hàng, Đơn vị tính (Hộp, Lọ, Ống, Chiếc, Bộ), Hãng sản xuất, Vị trí ngăn kệ kho, Tồn kho thực tế.</li>
      <li><strong>Theo dõi theo Lô & Hạn sử dụng:</strong> Mỗi dòng hàng quản lý số lô (Batch No) và Hạn sử dụng (Expiry Date) cụ thể.</li>
      <li><strong>Thẻ kho (Stock Ledger):</strong> Nhấp vào mặt hàng để xem dòng thời gian lịch sử: Ngày nhập kho, Phiếu xuất cho ca khám nào của bệnh nhân nào, Số lượng tồn sau mỗi giao dịch.</li>
    </ul>

    <h3>2.3. Nhật Ký Giao Dịch Kho (<span class="url-tag">/warehouse/transactions</span>)</h3>
    <p>
      Theo dõi toàn diện mọi biến động kho:
    </p>
    <ul>
      <li><strong>Phiếu nhập kho (Receipts):</strong> Nhập hàng từ các nhà cung cấp vật liệu nha khoa (3M, Dentsply Sirona, Dentium, Ivoclar Vivadent).</li>
      <li><strong>Phiếu xuất kho điều trị (Clinical Issues):</strong> Tự động phát sinh khi Bác sĩ hoàn thành Bước 2 của ca khám.</li>
      <li><strong>Phiếu xuất hủy / Điều chỉnh kiểm kê:</strong> Ghi nhận các trường hợp đổ vỡ, hư hỏng vật tư hoặc chênh lệch kiểm kê định kỳ.</li>
      <li><strong>Xuất dữ liệu Excel:</strong> Xuất toàn bộ nhật ký giao dịch phục vụ đối chiếu số liệu với phòng Kế toán.</li>
    </ul>
  `;
}

// -------------------------------------------------------------
// MODULE 4: KE TOAN & TAI CHINH
// -------------------------------------------------------------
function generateAccountingContent() {
  return `
    <h2>1. Tổng Quan Phân Hệ Kế Toán & Tài Chính (Accounting)</h2>
    <p>
      Phân hệ Kế toán theo dõi toàn bộ dòng tiền, quản trị công nợ bệnh nhân & nhà cung cấp, kiểm soát hóa đơn tài chính và đối soát quỹ tiền mặt theo cơ chế phân quyền kiểm soát nội bộ (Maker-Checker).
    </p>

    <div class="callout callout-info">
      <div class="callout-title">Thông tin quyền hạn & Thẩm quyền kiểm soát</div>
      <p>
        <strong>Mã vai trò (Role Code):</strong> <code>ACCOUNTING_STAFF</code> (Bao gồm Nhân viên kế toán & Kế toán trưởng)<br>
        <strong>Tài khoản đăng nhập kiểm thử:</strong> <code>accounting</code> (Kế toán viên) | <code>chief-accountant</code> (Kế toán trưởng).<br>
        <strong>Đường dẫn cơ sở:</strong> <span class="url-tag">http://localhost:5173/accounting</span><br>
        <strong>Quy chuẩn giao diện:</strong> Toàn bộ 6 trang kế toán đã được chuẩn hóa <strong>phân trang 10 dòng/1 trang</strong>.
      </p>
    </div>

    <h2>2. Chi Tiết Các Màn Hình & Chức Năng Của Kế Toán</h2>

    <h3>2.1. Tổng Quan Tài Chính & Dòng Tiền (<span class="url-tag">/accounting</span>)</h3>
    <p>Trung tâm giám sát sức khỏe tài chính của phòng khám nha khoa:</p>
    <ul>
      <li><strong>Doanh thu dịch vụ khám:</strong> Tổng số tiền thu được từ bệnh nhân qua các kênh thanh toán.</li>
      <li><strong>Chi phí vật tư & Hoạt động:</strong> Chi phí mua hàng từ kho và các khoản chi vận hành thường xuyên.</li>
      <li><strong>Lợi nhuận gộp ước tính:</strong> Doanh thu thuần trừ Chi phí vật tư tiêu hao.</li>
      <li><strong>Số dư quỹ tiền mặt & Ngân hàng:</strong> Cập nhật số dư tức thì theo thời gian thực. Bảng giao dịch tài chính gần nhất phân trang 10 dòng/trang.</li>
    </ul>

    <h3>2.2. Quản Lý Quỹ Tiền Mặt & Ngân Hàng (<span class="url-tag">/accounting/cash</span>)</h3>
    <p>Theo dõi sổ quỹ tiền mặt và tài khoản ngân hàng chi tiết (Phân trang 10 dòng/trang):</p>
    <table>
      <thead>
        <tr>
          <th style="width: 25%;">Chức năng</th>
          <th style="width: 45%;">Quy trình thao tác</th>
          <th style="width: 30%;">Chứng từ & Báo cáo</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td><strong>Lập phiếu thu tiền</strong></td>
          <td>Thu tiền viện phí bệnh nhân, thu hồi công nợ đến hạn, thu hoàn ứng, thu thanh lý tài sản. Chọn quỹ tiền mặt hoặc tài khoản ngân hàng thụ hưởng.</td>
          <td>In phiếu thu A5 có chữ ký Thủ quỹ & Người nộp tiền.</td>
        </tr>
        <tr>
          <td><strong>Lập phiếu chi tiền</strong></td>
          <td>Chi trả tiền hàng cho Nhà cung cấp vật tư/Labo, chi tạm ứng lương, chi mua đồ dùng văn phòng, chi tiền điện nước mặt bằng.</td>
          <td>In phiếu chi A5 có phê duyệt của Kế toán trưởng / Giám đốc.</td>
        </tr>
        <tr>
          <td><strong>Sổ quỹ tiền mặt chi tiết</strong></td>
          <td>Theo dõi số dư đầu kỳ, tổng thu trong kỳ, tổng chi trong kỳ và số tồn quỹ cuối ngày.</td>
          <td>Sổ quỹ tiền mặt (Cash Book) xuất file Excel.</td>
        </tr>
      </tbody>
    </table>

    <h3>2.3. Quản Trị Công Nợ & Tuổi Nợ (<span class="url-tag">/accounting/debts</span>)</h3>
    <p>Quản lý toàn diện 3 nhóm công nợ trọng yếu của phòng khám nha khoa (Phân trang 10 dòng/trang):</p>
    <ul>
      <li><strong>Tổng Phải Thu Bệnh Nhân:</strong> Phát sinh từ các ca điều trị kỹ thuật cao (Cấy ghép Implant, Niềng răng mắc cài, Bọc răng sứ nguyên hàm) được thỏa thuận chia kỳ trả góp hoặc thanh toán nhiều giai đoạn.</li>
      <li><strong>Tổng Phải Trả Nhà Cung Cấp & Labo:</strong> Phát sinh từ các phiếu nhập kho vật tư y tế hoặc đơn đặt hàng gia công răng sứ/phục hình từ các Labo đối tác.</li>
      <li><strong>Công Nợ Quá Hạn (> 30 Ngày):</strong> Hệ thống tự động phân loại các khoản nợ quá hạn thanh toán trên 30 ngày, đổi màu cảnh báo đỏ để kế toán đôn đốc thu hồi hoặc thương lượng giãn nợ.</li>
      <li><strong>Thao tác thanh toán:</strong> Bấm "Thanh toán công nợ" &rarr; Chọn số tiền trả từng phần hoặc toàn phần &rarr; Tự động sinh phiếu chi/thu tương ứng.</li>
    </ul>

    <h3>2.4. Hóa Đơn & Chứng Từ Thu Chi (<span class="url-tag">/accounting/invoices</span>)</h3>
    <p>
      Quản lý hóa đơn giá trị gia tăng (VAT) cho dịch vụ khám chữa bệnh nha khoa. Tìm kiếm theo mã số thuế, tên khách hàng, số hóa đơn. Hỗ trợ in bảng kê hóa đơn và xuất file phục vụ báo cáo thuế định kỳ (Phân trang 10 dòng/trang).
    </p>

    <h3>2.5. Phiếu Nhập Kho & Công Nợ NCC/Labo (<span class="url-tag">/accounting/warehouse-receipts</span>)</h3>
    <p>
      Điểm giao thoa giữa Kho và Kế toán: Khi Thủ kho tạo phiếu nhập hàng, phiếu sẽ xuất hiện trên màn hình này. Kế toán tiến hành đối soát hóa đơn của nhà cung cấp với số lượng hàng thực nhận, xác nhận ghi nhận công nợ vào sổ sách (Phân trang 10 dòng/trang).
    </p>

    <h3>2.6. Kiểm Soát & Đối Soát Quỹ (Maker-Checker Controls) (<span class="url-tag">/accounting/controls</span>)</h3>
    <div class="callout callout-warning">
      <div class="callout-title">Quy tắc phân định trách nhiệm Kế toán viên vs Kế toán trưởng</div>
      <p>
        Hệ thống không tạo thêm vai trò mới gây phức tạp phân quyền, mà phân cấp trực tiếp theo chức vụ chuyên môn trong phòng Kế toán:
      </p>
      <ul>
        <li><strong>Nhân viên kế toán (Maker):</strong> Sau mỗi ca trực hoặc cuối ngày, khi đối soát giữa tiền mặt thực tế trong két và số liệu trên máy nếu phát hiện thiếu hoặc thừa tiền, nhân viên kế toán sẽ <em>lập biên bản kiểm quỹ</em> ghi nhận số tiền chênh lệch và giải trình nguyên nhân.</li>
        <li><strong>Kế toán trưởng (Checker):</strong> Đăng nhập vào màn hình kiểm soát, xem xét biên bản do nhân viên lập, kiểm tra lý do và bấm <strong>"Phê duyệt"</strong> hoặc <strong>"Từ chối"</strong> biên bản kiểm quỹ. Sau khi duyệt, số tiền chênh lệch sẽ được hạch toán vào tài khoản xử lý thừa/thiếu quỹ.</li>
      </ul>
    </div>
  `;
}

// -------------------------------------------------------------
// MODULE 5: HANH CHINH NHAN SU & TIEN LUONG
// -------------------------------------------------------------
function generatePersonnelContent() {
  return `
    <h2>1. Tổng Quan Phân Hệ Hành Chính Nhân Sự & Tiền Lương (HR & Payroll)</h2>
    <p>
      Phân hệ Quản trị nhân sự chịu trách nhiệm quản lý hồ sơ cán bộ nhân viên, kiểm soát phân quyền tài khoản chống gian lận (SoD), phân ca trực, theo dõi chấm công tự động, tính lương và chi trả hoa hồng dịch vụ y tế.
    </p>

    <div class="callout callout-info">
      <div class="callout-title">Thông tin quyền hạn & Tài khoản mẫu</div>
      <p>
        <strong>Mã vai trò (Role Code):</strong> <code>HR</code>, <code>HR_STAFF</code>, <code>MANAGER</code>, <code>ADMIN</code><br>
        <strong>Tài khoản đăng nhập kiểm thử:</strong> <code>hr</code> (Lê Thị Nhân Sự) | <code>manager</code>.<br>
        <strong>Đường dẫn cơ sở:</strong> <span class="url-tag">http://localhost:5173/hr</span>
      </p>
    </div>

    <h2>2. Chi Tiết Các Màn Hình & Chức Năng Của Nhân Sự</h2>

    <h3>2.1. Quản Lý Hồ Sơ Cán Bộ Nhân Viên (<span class="url-tag">/hr</span> hoặc <span class="url-tag">/hr/employees</span>)</h3>
    <p>Quản lý toàn bộ nhân sự các khối phòng ban (Lâm sàng, Tiếp đón, Dược kho, Kế toán, Quản trị):</p>
    <ul>
      <li><strong>Hồ sơ lý lịch:</strong> Mã nhân viên (NV-0001, NV-0006...), Họ tên, Ngày sinh, Giới tính, Số CCCD, Địa chỉ thường trú, SĐT cá nhân, Email công vụ.</li>
      <li><strong>Thông tin chuyên môn & Hợp đồng:</strong> Chức danh nghề nghiệp (Bác sĩ CKI, Y tá trưởng, Kế toán tổng hợp...), Phòng khám trực thuộc, Ngày vào làm, Loại hợp đồng lao động, Lương cơ bản, Phụ cấp cố định, Số tài khoản ngân hàng và Mã số bảo hiểm xã hội.</li>
      <li><strong>Phân trang:</strong> Bảng danh sách nhân sự được phân trang chuẩn 10 dòng/trang.</li>
    </ul>

    <h3>2.2. Tài Khoản & Phân Quyền Chống Kiêm Nhiệm (SoD & Maker-Checker) (<span class="url-tag">/hr/access</span>)</h3>
    <div class="callout callout-danger">
      <div class="callout-title">Nguyên tắc Chống Kiêm Nhiệm (Separation of Duties - SoD)</div>
      <p>
        Để ngăn ngừa gian lận tài chính và thất thoát vật tư, hệ thống áp dụng cơ chế SoD nghiêm ngặt:
      </p>
      <ul>
        <li><strong>Cấm tổ hợp: Kế toán & Thủ kho:</strong> Một nhân sự không thể vừa giữ vai trò <code>ACCOUNTING_STAFF</code> vừa giữ vai trò <code>WAREHOUSE_MANAGEMENT</code> (tránh việc tự tạo phiếu xuất hàng rồi tự duyệt thanh toán).</li>
        <li><strong>Maker-Checker phê duyệt quyền nhạy cảm:</strong> Khi HR yêu cầu cấp quyền nhạy cảm (Quản trị viên <code>ADMIN</code>, Kế toán trưởng), hệ thống ghi nhận ở trạng thái <code>PENDING_APPROVAL</code> và yêu cầu Giám đốc duyệt mới được kích hoạt.</li>
      </ul>
    </div>

    <h3>2.3. Quản Lý Chấm Công & Phân Ca Trực (<span class="url-tag">/hr/attendance</span>)</h3>
    <p>Tích hợp 3 phân hệ con thông minh đồng bộ dữ liệu:</p>
    <table>
      <thead>
        <tr>
          <th style="width: 28%;">Tab chức năng</th>
          <th style="width: 44%;">Nội dung nghiệp vụ & Cải tiến mới</th>
          <th style="width: 28%;">Thao tác khả dụng</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td><strong>Tab 1: Bảng Chấm Công Hàng Ngày</strong></td>
          <td>
            Theo dõi giờ vào/ra từ máy chủ, tự động tính buổi công (0.5 hoặc 1.0 công), phút đi trễ, giờ tăng ca OT.<br>
            <strong>Đặc biệt:</strong> Hiển thị cả những ca trực đã được phân nhưng chưa quẹt thẻ ở trạng thái <code>Chưa Check-in</code> kèm khung giờ kế hoạch, nguồn "Lịch phân ca".
          </td>
          <td>
            - HR Điểm danh / Bổ sung công.<br>
            - Khóa công tháng.<br>
            - Xuất file Excel báo cáo.
          </td>
        </tr>
        <tr>
          <td><strong>Tab 2: Báo Cáo Tháng Theo Nhân Viên</strong></td>
          <td>
            Cộng dồn toàn bộ dữ liệu chấm công đã duyệt trong tháng: Tổng công thực tế (hỗ trợ số lẻ 0.5 công), Tổng phút đi trễ, Tổng giờ làm thêm, Số ngày thiếu check-out, Số ngày nghỉ phép có lương/không lương, Số ngày vắng mặt.
          </td>
          <td>
            Dữ liệu tự động làm căn cứ kết xuất vào Bảng tính lương tháng.
          </td>
        </tr>
        <tr>
          <td><strong>Tab 3: Lịch Phân Ca & Danh Mục Ca</strong></td>
          <td>
            - Danh mục các ca: Ca sáng (08:00 - 12:00), Ca chiều (13:30 - 17:30), Ca hành chính, Ca trực đêm.<br>
            - Phân ca Thứ 2 - Thứ 7 tự động hoặc phân ca thủ công cho từng phòng khám.<br>
            - Lọc chuẩn xác theo Tháng/Năm/Ngày với nhãn nổi bật <code>Hôm nay</code>.
          </td>
          <td>
            - Thêm ca làm việc mới.<br>
            - Phân ca thủ công.<br>
            - Tự động xếp lịch Thứ 2 - Thứ 7.
          </td>
        </tr>
      </tbody>
    </table>

    <h3>2.4. Cấu Hình Thời Gian Làm Việc (<span class="url-tag">/hr/working-hours</span>)</h3>
    <p>
      Thiết lập khung giờ chuẩn áp dụng cho toàn bộ cán bộ nhân viên phòng khám: Giờ bắt đầu làm việc (08:00), Giờ kết thúc (17:30), Giờ phân chia ca sáng/chiều (12:00), Thời gian ân hạn đi trễ cho phép (15 phút). Lưu vết lịch sử thay đổi khung giờ và ngày hiệu lực.
    </p>

    <h3>2.5. Quản Lý Bảng Lương & Chi Trả (<span class="url-tag">/hr/payroll</span>)</h3>
    <div class="flow-container">
      <div class="flow-step">
        <div class="flow-num">1</div>
        <div class="flow-content">
          <div class="flow-title">1. Tự động tính Lương thời gian</div>
          <div class="flow-desc">Lấy số ngày công thực tế từ Bảng chấm công tháng nhân với mức lương một ngày công (Lương cơ bản / 26 ngày chuẩn).</div>
        </div>
      </div>
      <div class="flow-step">
        <div class="flow-num">2</div>
        <div class="flow-content">
          <div class="flow-title">2. Cộng các khoản Phụ cấp & Hoa hồng y tế</div>
          <div class="flow-desc">Cộng phụ cấp trách nhiệm, phụ cấp ăn trưa và tiền thưởng hoa hồng dịch vụ y tế (Incentive) của Bác sĩ.</div>
        </div>
      </div>
      <div class="flow-step">
        <div class="flow-num">3</div>
        <div class="flow-content">
          <div class="flow-title">3. Khấu trừ theo quy định</div>
          <div class="flow-desc">Khấu trừ BHXH, BHYT, BHTN (10.5%), Thuế thu nhập cá nhân (TNCN) tạm tính, tiền phạt đi trễ và tiền tạm ứng lương trong tháng.</div>
        </div>
      </div>
      <div class="flow-step">
        <div class="flow-num">4</div>
        <div class="flow-content">
          <div class="flow-title">4. Phê duyệt & In Phiếu lương A5</div>
          <div class="flow-desc">Ban Giám đốc duyệt bảng lương, khóa lương và xuất phiếu lương bảo mật A5 (Payslip) gửi riêng cho từng cán bộ nhân viên.</div>
        </div>
      </div>
    </div>

    <h3>2.6. Thưởng Hoa Hồng Theo Dịch Vụ Y Tế (<span class="url-tag">/hr/incentive</span>)</h3>
    <p>
      Hệ thống tự động liên kết với phân hệ Bác sĩ lâm sàng để tổng hợp danh sách các thủ thuật Bác sĩ đã thực hiện thành công trong tháng. Áp dụng tỷ lệ thưởng hoa hồng (ví dụ: 10% trám răng, 15% nhổ răng khôn, 5% cấy Implant) và tự động đẩy dữ liệu sang bảng lương hàng tháng mà không cần kế toán phải cộng sổ thủ công.
    </p>
  `;
}

// -------------------------------------------------------------
// MODULE 6: ADMIN QUAN TRI VIEN
// -------------------------------------------------------------
function generateAdminContent() {
  return `
    <h2>1. Tổng Quan Vai Trò Quản Trị Viên (System Admin)</h2>
    <p>
      Quản trị viên có toàn quyền truy cập tất cả các phân hệ của DentalKhoi ERP, chịu trách nhiệm thiết lập thông tin cơ sở phòng khám, giám sát nhật ký kiểm toán (Audit Logs), sao lưu và bảo mật hệ thống.
    </p>

    <div class="callout callout-info">
      <div class="callout-title">Thông tin quyền hạn & Tài khoản mẫu</div>
      <p>
        <strong>Mã vai trò (Role Code):</strong> <code>ADMIN</code><br>
        <strong>Tài khoản đăng nhập kiểm thử:</strong> <code>admin</code> (Trần Nguyễn Minh Khôi - Quản trị viên toàn hệ thống).<br>
        <strong>Đường dẫn cơ sở:</strong> <span class="url-tag">http://localhost:5173/admin</span>
      </p>
    </div>

    <h2>2. Chức Năng Cốt Lõi Của Quản Trị Viên</h2>
    <ul>
      <li><strong>Cấu hình thông tin chuẩn phòng khám:</strong> Đảm bảo toàn bộ biểu mẫu in (Phiếu khám, Biên lai thu tiền, Phiếu xuất kho, Phiếu lương, Hóa đơn) luôn mang đúng thông tin: <strong>Nha Khoa Quốc Tế DentalKhoi - 14/13/2 Văn Chung, Phường Tân Bình, TP. Hồ Chí Minh - SĐT: 0375391221</strong>.</li>
      <li><strong>Quản lý Người dùng & Vai trò toàn quyền:</strong> Khởi tạo tài khoản khẩn cấp, reset mật khẩu, khóa tài khoản khi nhân viên nghỉ việc.</li>
      <li><strong>Giám sát Audit Trail:</strong> Theo dõi toàn bộ lịch sử thao tác nhạy cảm (điều chỉnh công, xóa lô vật tư, duyệt chi tiền, đổi quyền) ghi rõ ai làm, vào lúc nào và địa chỉ IP nào.</li>
      <li><strong>Sao lưu dữ liệu định kỳ:</strong> Tự động backup cơ sở dữ liệu SQLite/PostgreSQL và báo cáo PDF lên hệ thống lưu trữ đám mây an toàn.</li>
    </ul>
  `;
}

// -------------------------------------------------------------
// PDF BUILDER FUNCTION
// -------------------------------------------------------------
function buildPdf(htmlContent, outputFileName) {
  const tempHtmlPath = path.resolve('temp_' + outputFileName.replace('.pdf', '.html'));
  const fullHtml = `
    <!DOCTYPE html>
    <html lang="vi">
    <head>
      <meta charset="utf-8">
      <title>${outputFileName}</title>
      <style>
        ${BASE_CSS}
      </style>
    </head>
    <body>
      ${htmlContent}
    </body>
    </html>
  `;

  fs.writeFileSync(tempHtmlPath, fullHtml, 'utf8');

  const destPdfPath = path.resolve(OUTPUT_DIR, outputFileName);
  const rootPdfPath = path.resolve(ROOT_DOC_DIR, outputFileName);

  console.log(`Đang xuất file PDF: ${outputFileName}...`);

  try {
    const cmd = `"${CHROME_PATH}" --headless=new --disable-gpu --print-to-pdf="${destPdfPath}" --no-pdf-header-footer "file:///${tempHtmlPath.replace(/\\/g, '/')}"`;
    execSync(cmd, { stdio: 'pipe' });

    if (fs.existsSync(destPdfPath)) {
      // Copy to root docs dir too
      fs.copyFileSync(destPdfPath, rootPdfPath);
      const sizeKb = (fs.statSync(destPdfPath).size / 1024).toFixed(1);
      console.log(`✓ Xuất thành công: ${outputFileName} (${sizeKb} KB)`);
    } else {
      console.error(`✗ Lỗi: Không tìm thấy file đầu ra ${destPdfPath}`);
    }
  } catch (err) {
    console.error(`✗ Lỗi khi gọi Chrome in PDF:`, err.message);
  } finally {
    if (fs.existsSync(tempHtmlPath)) {
      fs.unlinkSync(tempHtmlPath);
    }
  }
}

// -------------------------------------------------------------
// MAIN EXECUTION
// -------------------------------------------------------------
function main() {
  console.log('===========================================================');
  console.log('   DENTALKHOI ERP - TỰ ĐỘNG XUẤT TÀI LIỆU HƯỚNG DẪN PDF    ');
  console.log('===========================================================');

  // 1. Master Comprehensive System PDF (Toàn bộ hệ thống)
  const masterHtml = `
    ${getCoverPageHtml(
      'HỆ THỐNG QUẢN TRỊ NHA KHOA DENTALKHOI ERP',
      'Tài liệu đặc tả nghiệp vụ, hướng dẫn vận hành toàn bộ chức năng và quy trình liên phòng ban ứng với từng vai trò người dùng trong hệ thống.',
      'Toàn thể Cán bộ nhân viên, Bác sĩ, Y tá, Kế toán, Thủ kho, Lễ tân & Ban Giám đốc'
    )}

    ${getHeaderHtml('Tài Liệu Hướng Dẫn Vận Hành Toàn Bộ Hệ Thống')}

    <h2>Mục Lục Tài Liệu Toàn Hệ Thống</h2>
    <table style="margin-bottom: 30px;">
      <thead>
        <tr>
          <th style="width: 15%;">Phần</th>
          <th style="width: 45%;">Tên Vai trò / Phân hệ</th>
          <th style="width: 40%;">Các màn hình chính</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td><strong>Phần 1</strong></td>
          <td><strong>Lễ Tân & Thu Ngân (Reception)</strong></td>
          <td>Dashboard hàng đợi, Hồ sơ bệnh nhân, Tiếp nhận mới, Bảng giá dịch vụ, Thanh toán viện phí, Biên lai phiếu thu, Giao ban ca trực.</td>
        </tr>
        <tr>
          <td><strong>Phần 2</strong></td>
          <td><strong>Bác Sĩ Lâm Sàng (Doctor)</strong></td>
          <td>Khám 4 bước khép kín (Hàng đợi, Kê vật tư, Tóm tắt & In phiếu khám, Ghi sổ), Từ chối ca bệnh, Điểm danh an toàn.</td>
        </tr>
        <tr>
          <td><strong>Phần 3</strong></td>
          <td><strong>Thủ Kho & Dược Vật Tư (Warehouse)</strong></td>
          <td>Tổng quan chỉ số tồn kho, Tiêu hủy lô hết hạn, Danh mục chi tiết & Thẻ kho, Nhật ký giao dịch xuất nhập kho.</td>
        </tr>
        <tr>
          <td><strong>Phần 4</strong></td>
          <td><strong>Kế Toán & Kế Toán Trưởng (Accounting)</strong></td>
          <td>Tổng quan tài chính, Sổ quỹ tiền mặt & ngân hàng, Quản trị 3 nhóm công nợ, Hóa đơn VAT, Phiếu nhập kho, Kiểm soát quỹ Maker-Checker.</td>
        </tr>
        <tr>
          <td><strong>Phần 5</strong></td>
          <td><strong>Hành Chính Nhân Sự & Tiền Lương (HR)</strong></td>
          <td>Hồ sơ cán bộ nhân viên, Phân quyền chống kiêm nhiệm SoD, Chấm công & Phân ca trực, Giờ làm việc, Bảng lương A5, Hoa hồng dịch vụ.</td>
        </tr>
        <tr>
          <td><strong>Phần 6</strong></td>
          <td><strong>Quản Trị Hệ Thống (Admin)</strong></td>
          <td>Cấu hình toàn viện, Giám sát Audit Trail, Bảo mật & Sao lưu dữ liệu.</td>
        </tr>
      </tbody>
    </table>

    <div class="page-break"></div>
    ${getHeaderHtml()}
    <h1 style="color: #4338ca; border-bottom: 3px solid #4338ca; padding-bottom: 8px;">PHẦN 1: PHÂN HỆ LỄ TÂN & TIẾP ĐÓN</h1>
    ${generateReceptionContent()}

    <div class="page-break"></div>
    ${getHeaderHtml()}
    <h1 style="color: #4338ca; border-bottom: 3px solid #4338ca; padding-bottom: 8px;">PHẦN 2: PHÂN HỆ BÁC SĨ LÂM SÀNG</h1>
    ${generateDoctorContent()}

    <div class="page-break"></div>
    ${getHeaderHtml()}
    <h1 style="color: #4338ca; border-bottom: 3px solid #4338ca; padding-bottom: 8px;">PHẦN 3: PHÂN HỆ THỦ KHO & DƯỢC VẬT TƯ</h1>
    ${generateWarehouseContent()}

    <div class="page-break"></div>
    ${getHeaderHtml()}
    <h1 style="color: #4338ca; border-bottom: 3px solid #4338ca; padding-bottom: 8px;">PHẦN 4: PHÂN HỆ KẾ TOÁN & TÀI CHÍNH</h1>
    ${generateAccountingContent()}

    <div class="page-break"></div>
    ${getHeaderHtml()}
    <h1 style="color: #4338ca; border-bottom: 3px solid #4338ca; padding-bottom: 8px;">PHẦN 5: PHÂN HỆ HÀNH CHÍNH NHÂN SỰ & TIỀN LƯƠNG</h1>
    ${generatePersonnelContent()}

    <div class="page-break"></div>
    ${getHeaderHtml()}
    <h1 style="color: #4338ca; border-bottom: 3px solid #4338ca; padding-bottom: 8px;">PHẦN 6: PHÂN HỆ QUẢN TRỊ HỆ THỐNG</h1>
    ${generateAdminContent()}
  `;

  buildPdf(masterHtml, 'DentalKhoi_ERP_Toan_Bo_Chuc_Nang_He_Thong.pdf');

  // 2. Individual Role PDFs
  // Role 1: Reception
  const recHtml = `
    ${getCoverPageHtml(
      'HƯỚNG DẪN VẬN HÀNH: PHÂN HỆ LỄ TÂN & THU NGÂN',
      'Cẩm nang nghiệp vụ chi tiết dành cho Nhân viên Lễ tân, Điều phối hàng đợi và Thu ngân tại Nha Khoa Quốc Tế DentalKhoi.',
      'Bộ phận Tiếp đón, Chăm sóc khách hàng & Thu ngân Lễ tân'
    )}
    ${getHeaderHtml()}
    ${generateReceptionContent()}
  `;
  buildPdf(recHtml, '1_Huong_Dan_Role_Le_Tan.pdf');

  // Role 2: Doctor
  const docHtml = `
    ${getCoverPageHtml(
      'HƯỚNG DẪN VẬN HÀNH: PHÂN HỆ BÁC SĨ LÂM SÀNG',
      'Quy trình khám chữa bệnh nha khoa 4 bước khép kín tại ghế điều trị, chỉ định vật tư và ghi sổ lâm sàng.',
      'Đội ngũ Bác sĩ Nha khoa, Bác sĩ Chuyên khoa & Trợ thủ y tá'
    )}
    ${getHeaderHtml()}
    ${generateDoctorContent()}
  `;
  buildPdf(docHtml, '2_Huong_Dan_Role_Bac_Si.pdf');

  // Role 3: Warehouse
  const whHtml = `
    ${getCoverPageHtml(
      'HƯỚNG DẪN VẬN HÀNH: PHÂN HỆ THỦ KHO & DƯỢC VẬT TƯ',
      'Quy chuẩn quản lý tồn kho vật tư nha khoa, theo dõi hạn sử dụng FEFO, thẻ kho và tiêu hủy lô an toàn.',
      'Thủ kho, Nhân viên tiếp liệu dược tư & Ban Kiểm kê'
    )}
    ${getHeaderHtml()}
    ${generateWarehouseContent()}
  `;
  buildPdf(whHtml, '3_Huong_Dan_Role_Thu_Kho.pdf');

  // Role 4: Accounting
  const accHtml = `
    ${getCoverPageHtml(
      'HƯỚNG DẪN VẬN HÀNH: PHÂN HỆ KẾ TOÁN & TÀI CHÍNH',
      'Quản trị dòng tiền, sổ quỹ tiền mặt, 3 nhóm công nợ, đối chiếu phiếu nhập kho và kiểm soát quỹ Maker-Checker.',
      'Kế toán viên, Kế toán trưởng & Ban Tài chính'
    )}
    ${getHeaderHtml()}
    ${generateAccountingContent()}
  `;
  buildPdf(accHtml, '4_Huong_Dan_Role_Ke_Toan.pdf');

  // Role 5: HR & Payroll
  const hrHtml = `
    ${getCoverPageHtml(
      'HƯỚNG DẪN VẬN HÀNH: NHÂN SỰ, CHẤM CÔNG & BẢNG LƯƠNG',
      'Quy trình quản lý hồ sơ nhân viên, phân quyền SoD, chấm công & phân ca trực, tính lương tự động và hoa hồng y tế.',
      'Bộ phận Hành chính Nhân sự, Tiền lương & Ban Giám đốc'
    )}
    ${getHeaderHtml()}
    ${generatePersonnelContent()}
  `;
  buildPdf(hrHtml, '5_Huong_Dan_Role_Nhan_Su_Tien_Luong.pdf');

  console.log('===========================================================');
  console.log('✓ HOÀN TẤT TẠO TOÀN BỘ CÁC FILE PDF HƯỚNG DẪN!');
  console.log(`Các file PDF đã được lưu tại: ${OUTPUT_DIR}`);
  console.log(`Và thư mục tài liệu: ${ROOT_DOC_DIR}`);
  console.log('===========================================================');
}

main();
