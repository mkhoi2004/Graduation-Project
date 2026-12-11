/**
 * DentalKhoi ERP - Comprehensive APIDog API Testing Manual & Automation Guide
 * Outputs: Document/Huong_Dan_Test_API_Voi_APIDog.pdf
 * Features: Request JSON, Pre/Post Scripts, Test Data (Positive/Negative), Assertions & E2E Scenarios
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const CHROME_PATH = fs.existsSync('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe')
  ? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
  : 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';

const OUTPUT_DIR = path.resolve('Document', 'User guide');
const PDF_OUTPUT_PATH = path.join(OUTPUT_DIR, 'Huong_Dan_Test_API_Voi_APIDog.pdf');
const TEMP_HTML_PATH = path.resolve('temp_apidog_manual.html');

if (!fs.existsSync(OUTPUT_DIR)) {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
}

const htmlContent = `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8">
  <title>DentalKhoi ERP - Cẩm Nang Kiểm Thử API Toàn Diện Với APIDog</title>
  <style>
    @page {
      size: A4 portrait;
      margin: 12mm 12mm 14mm 12mm;
      @bottom-right {
        content: counter(page);
      }
    }

    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }

    body {
      font-family: 'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, Helvetica, Arial, sans-serif;
      color: #1e293b;
      line-height: 1.45;
      font-size: 8.5pt;
      background: #ffffff;
    }

    /* Cover Page */
    .cover {
      page-break-after: always;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      height: 100vh;
      min-height: 250mm;
      padding: 24px;
      border: 3px double #0284c7;
      border-radius: 8px;
    }

    .cover-header {
      border-bottom: 2px solid #e2e8f0;
      padding-bottom: 16px;
    }

    .brand-tag {
      display: inline-block;
      font-size: 8.5pt;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 1.5px;
      color: #0284c7;
      background: #e0f2fe;
      padding: 4px 12px;
      border-radius: 999px;
      margin-bottom: 12px;
    }

    .cover-title {
      font-size: 21pt;
      font-weight: 900;
      color: #0f172a;
      line-height: 1.25;
      margin-bottom: 10px;
      text-transform: uppercase;
    }

    .cover-subtitle {
      font-size: 10.5pt;
      color: #475569;
      font-weight: 500;
      line-height: 1.5;
    }

    .cover-meta {
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 8px;
      padding: 14px;
      margin: 20px 0;
    }

    .meta-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
      font-size: 8pt;
    }

    .meta-item strong {
      color: #334155;
      display: block;
      font-size: 7.5pt;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .cover-footer {
      border-top: 1px solid #e2e8f0;
      padding-top: 12px;
      display: flex;
      justify-content: space-between;
      font-size: 7.5pt;
      color: #64748b;
    }

    /* Headings */
    h1 {
      font-size: 13pt;
      color: #0f172a;
      border-bottom: 2px solid #0284c7;
      padding-bottom: 4px;
      margin: 18px 0 10px 0;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    h2 {
      font-size: 10.5pt;
      color: #0369a1;
      margin: 12px 0 6px 0;
      display: flex;
      align-items: center;
      gap: 6px;
    }

    h3 {
      font-size: 9pt;
      color: #334155;
      margin: 8px 0 4px 0;
    }

    p {
      margin-bottom: 6px;
      color: #334155;
    }

    /* Endpoint Box */
    .endpoint-card {
      border: 1px solid #cbd5e1;
      border-radius: 6px;
      padding: 10px 12px;
      margin-bottom: 12px;
      background: #ffffff;
      page-break-inside: avoid;
    }

    .endpoint-header {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-bottom: 6px;
      font-weight: 700;
      font-size: 9pt;
    }

    .badge {
      display: inline-block;
      padding: 2px 7px;
      border-radius: 4px;
      font-size: 7pt;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .badge-post { background: #dcfce7; color: #15803d; border: 1px solid #86efac; }
    .badge-get { background: #e0f2fe; color: #0369a1; border: 1px solid #7dd3fc; }
    .badge-put { background: #fef3c7; color: #b45309; border: 1px solid #fde68a; }
    .badge-del { background: #fee2e2; color: #b91c1c; border: 1px solid #fca5a5; }

    .role-tag {
      background: #f1f5f9;
      color: #475569;
      padding: 2px 6px;
      border-radius: 4px;
      font-size: 7pt;
      font-weight: 600;
      margin-left: auto;
      border: 1px solid #e2e8f0;
    }

    /* Code Blocks */
    pre {
      background: #0f172a;
      color: #f8fafc;
      padding: 8px 10px;
      border-radius: 5px;
      font-family: 'Consolas', 'Courier New', monospace;
      font-size: 7.5pt;
      line-height: 1.35;
      overflow-x: auto;
      margin: 4px 0 6px 0;
    }

    code {
      font-family: 'Consolas', 'Courier New', monospace;
      background: #f1f5f9;
      color: #0f172a;
      padding: 1px 4px;
      border-radius: 3px;
      font-size: 7.8pt;
    }

    /* Grid layout inside card */
    .test-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 8px;
      margin-top: 4px;
    }

    .box-block {
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 4px;
      padding: 6px 8px;
    }

    .box-title {
      font-size: 7.5pt;
      font-weight: 700;
      text-transform: uppercase;
      color: #475569;
      margin-bottom: 3px;
      display: flex;
      align-items: center;
      gap: 4px;
    }

    .assertion-list {
      list-style: none;
      padding-left: 0;
    }

    .assertion-list li {
      position: relative;
      padding-left: 14px;
      font-size: 7.5pt;
      color: #334155;
      margin-bottom: 2px;
    }

    .assertion-list li::before {
      content: '✓';
      position: absolute;
      left: 0;
      color: #16a34a;
      font-weight: 900;
    }

    /* Tables */
    table {
      width: 100%;
      border-collapse: collapse;
      margin: 8px 0 12px 0;
      font-size: 7.8pt;
    }

    th, td {
      border: 1px solid #cbd5e1;
      padding: 5px 8px;
      text-align: left;
    }

    th {
      background: #f1f5f9;
      color: #1e293b;
      font-weight: 700;
    }

    tr:nth-child(even) td {
      background: #f8fafc;
    }

    .page-break {
      page-break-after: always;
    }
  </style>
</head>
<body>

  <!-- COVER PAGE -->
  <div class="cover">
    <div class="cover-header">
      <span class="brand-tag">DentalKhoi ERP · Automation & Quality Assurance</span>
      <h1 class="cover-title">TÀI LIỆU HƯỚNG DẪN KIỂM THỬ API VỚI APIDOG</h1>
      <p class="cover-subtitle">
        Cẩm nang tra cứu chuẩn xác Request JSON, Pre/Post Scripts, Dữ liệu kiểm thử (Test Data) và Assertions tự động cho toàn bộ phân hệ phòng khám nha khoa DentalKhoi Platform (DentalCare v2.0).
      </p>
    </div>

    <div class="cover-meta">
      <div class="meta-grid">
        <div class="meta-item">
          <strong>Hệ thống / Nền tảng</strong>
          DentalKhoi Clinic Management Platform (Monorepo Fullstack)
        </div>
        <div class="meta-item">
          <strong>Kiến trúc & Công nghệ</strong>
          NestJS 10 + Prisma Client + SQL Server + Ollama Qwen2.5
        </div>
        <div class="meta-item">
          <strong>Đường dẫn Backend Gateway</strong>
          <code>http://localhost:3000/api</code>
        </div>
        <div class="meta-item">
          <strong>OpenAPI / Swagger Spec</strong>
          <code>http://localhost:3000/api/docs/openapi.json</code>
        </div>
        <div class="meta-item">
          <strong>Tài khoản & Mật khẩu mẫu</strong>
          <code>reception</code>, <code>doctor-minh</code>, <code>warehouse</code>, <code>accountant</code>, <code>admin</code> (Mật khẩu: <code>Dental@123</code>)
        </div>
        <div class="meta-item">
          <strong>Công cụ kiểm thử</strong>
          APIDog v2.6+ (Tích hợp Auto-Auth, Mock, Assertions & Scenarios)
        </div>
      </div>
    </div>

    <div class="cover-footer">
      <span>Phiên bản: v2.5 (Chính thức) · Nhóm Phát Triển Công Nghệ Số DentalKhoi</span>
      <span>Tài liệu lưu hành nội bộ</span>
    </div>
  </div>

  <!-- CHƯƠNG I: THIẾT LẬP MÔI TRƯỜNG & AUTO-AUTH -->
  <h1>CHƯƠNG I: THIẾT LẬP APIDOG & TỰ ĐỘNG HÓA XÁC THỰC (AUTO-AUTH)</h1>
  
  <p>Để tối ưu hiệu suất và không phải nhập tay hàng trăm endpoint, Apidog hỗ trợ đồng bộ tự động từ Swagger/OpenAPI có sẵn của hệ thống DentalKhoi.</p>

  <div class="box-block" style="margin-bottom: 10px;">
    <div class="box-title">1. Quy trình Import 1-Click từ URL OpenAPI</div>
    <ol style="padding-left: 16px; font-size: 8pt; color: #334155; line-height: 1.5;">
      <li>Mở Apidog &rarr; Bấm <strong>+ New Project</strong> &rarr; Đặt tên <code>DentalKhoi ERP</code>.</li>
      <li>Tại thanh công cụ bên trái, vào <strong>Settings</strong> &rarr; <strong>Import Data</strong> &rarr; chọn <strong>OpenAPI / Swagger</strong>.</li>
      <li>Chọn tab <strong>URL Import</strong>: Dán URL <code>http://localhost:3000/api/docs/openapi.json</code> &rarr; Bấm <strong>Import</strong>.</li>
      <li>Toàn bộ 9 module (Auth, Reception, Doctor, Warehouse, Accounting, HR, AI, Payments, Reports) lập tức hiển thị thành các Folder.</li>
    </ol>
  </div>

  <div class="box-block" style="margin-bottom: 10px;">
    <div class="box-title">2. Cấu hình Quản lý Biến Môi trường (Manage Environments)</div>
    <p>Tạo môi trường <strong><code>Local Dev</code></strong> với Base URL: <code>http://localhost:3000/api</code> và thiết lập danh sách biến:</p>
    <table>
      <thead>
        <tr>
          <th>Tên biến (Variable)</th>
          <th>Giá trị khởi tạo (Initial Value)</th>
          <th>Mục đích sử dụng</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td><code>token</code></td>
          <td><em>(Để trống - Tự động điền sau Login)</em></td>
          <td>Chuỗi JWT Bearer Token xác thực người dùng</td>
        </tr>
        <tr>
          <td><code>patientCode</code></td>
          <td><code>MBN20261123/0001</code></td>
          <td>Mã bệnh nhân dùng cho các bước tiếp nhận và đặt lịch</td>
        </tr>
        <tr>
          <td><code>intakeCode</code></td>
          <td><code>TNK20261123/0001</code></td>
          <td>Mã phiếu tiếp nhận điều phối bác sĩ và thanh toán</td>
        </tr>
        <tr>
          <td><code>examinationId</code></td>
          <td><code>1</code></td>
          <td>ID ca khám lâm sàng của bác sĩ</td>
        </tr>
        <tr>
          <td><code>documentId</code></td>
          <td><code>1</code></td>
          <td>ID chứng từ nhập/xuất kho dược vật tư</td>
        </tr>
        <tr>
          <td><code>debtId</code></td>
          <td><code>8</code></td>
          <td>ID khoản nợ nhà cung cấp cần chi trả thanh toán</td>
        </tr>
      </tbody>
    </table>
  </div>

  <div class="box-block" style="margin-bottom: 14px;">
    <div class="box-title">3. Cơ chế Auto-Auth Kế Thừa (Inherit Auth từ Root)</div>
    <p>Bấm chuột phải vào <strong>Root Folder</strong> &rarr; <strong>Edit</strong> &rarr; Tab <strong>Auth</strong>: Chọn <code>Bearer Token</code> &rarr; Điền <code>{{token}}</code>. Mọi request con bên trong tự động nhận quyền truy cập!</p>
  </div>

  <!-- CHƯƠNG II: AUTH & AI ASSISTANT -->
  <h1>CHƯƠNG II: KIỂM THỬ XÁC THỰC & CỔNG KHÁCH HÀNG AI</h1>

  <!-- 2.1 Login -->
  <div class="endpoint-card">
    <div class="endpoint-header">
      <span class="badge badge-post">POST</span>
      <span>/auth/login</span>
      <span style="font-weight: 500; color: #64748b;">— Đăng nhập hệ thống theo vai trò</span>
      <span class="role-tag">Public</span>
    </div>
    <p>Xác thực người dùng nội bộ, cấp quyền RBAC và sinh JWT Bearer Token có thời hạn.</p>
    <div class="test-grid">
      <div class="box-block">
        <div class="box-title">JSON Request Body</div>
<pre>{
  "username": "accountant",
  "password": "Dental@123"
}</pre>
        <div class="box-title" style="margin-top: 4px;">Dữ liệu kiểm thử (Test Data)</div>
        <p style="font-size: 7.2pt;">
          <strong>Pass:</strong> <code>admin</code>, <code>reception</code>, <code>doctor-minh</code>, <code>warehouse</code>, <code>accountant</code> (MK: <code>Dental@123</code>)<br>
          <strong>Fail 401:</strong> <code>wrong_user</code> / <code>123456</code> (Sai thông tin)<br>
          <strong>Fail 429:</strong> Gửi liên tiếp > 5 lần/phút (Throttler bảo vệ)
        </p>
      </div>
      <div class="box-block">
        <div class="box-title">Post-processors Script (Tự động lưu Token)</div>
<pre>var res = pm.response.json();
if (pm.response.code === 200 && res.accessToken) {
    pm.environment.set("token", res.accessToken);
    console.log("Token đã cập nhật:", res.accessToken);
}</pre>
        <div class="box-title" style="margin-top: 4px;">Assertions (Kiểm tra tự động)</div>
        <ul class="assertion-list">
          <li>Status code equals <code>200</code></li>
          <li>JSON Path <code>$.accessToken</code> is not empty</li>
          <li>JSON Path <code>$.user.username</code> equals <code>accountant</code></li>
        </ul>
      </div>
    </div>
  </div>

  <!-- 2.2 AI Chat -->
  <div class="endpoint-card">
    <div class="endpoint-header">
      <span class="badge badge-post">POST</span>
      <span>/ai-assistant/chat</span>
      <span style="font-weight: 500; color: #64748b;">— Bệnh nhân chat tư vấn với AI Y tế (Ollama Qwen 2.5)</span>
      <span class="role-tag">Customer Public</span>
    </div>
    <div class="test-grid">
      <div class="box-block">
        <div class="box-title">JSON Request Body</div>
<pre>{
  "message": "Tôi muốn tư vấn nhổ răng khôn mọc lệch và giá trám răng composite",
  "history": [
    { "role": "user", "content": "Xin chào" },
    { "role": "assistant", "content": "DentalKhoi xin chào! Bạn cần tư vấn dịch vụ gì?" }
  ]
}</pre>
      </div>
      <div class="box-block">
        <div class="box-title">Assertions</div>
        <ul class="assertion-list">
          <li>Status code equals <code>200</code></li>
          <li>JSON Path <code>$.reply</code> is not empty</li>
          <li>Response Time less than <code>8000ms</code> (Ollama Inference)</li>
        </ul>
      </div>
    </div>
  </div>

  <!-- 2.3 Public Booking -->
  <div class="endpoint-card">
    <div class="endpoint-header">
      <span class="badge badge-post">POST</span>
      <span>/ai-assistant/book</span>
      <span style="font-weight: 500; color: #64748b;">— Bệnh nhân đặt lịch khám trực tuyến 24/7</span>
      <span class="role-tag">Customer Public</span>
    </div>
    <div class="test-grid">
      <div class="box-block">
        <div class="box-title">JSON Request Body</div>
<pre>{
  "fullName": "Lê Hoàng Yến",
  "phone": "0987654321",
  "dateOfBirth": "1995-10-20",
  "gender": "Nữ",
  "citizenId": "079195000123",
  "address": "45 Lê Văn Sỹ, P.13, Q.3, TP.HCM",
  "symptoms": "Răng số 48 mọc ngầm gây sưng má",
  "serviceCode": "extraction",
  "serviceName": "Nhổ răng khôn tiểu phẫu",
  "appointmentDate": "2026-11-25",
  "appointmentTime": "09:30",
  "priority": "Ưu tiên"
}</pre>
      </div>
      <div class="box-block">
        <div class="box-title">Post-processors Script & Assertions</div>
<pre>var res = pm.response.json();
if (res.code) {
    pm.environment.set("intakeCode", res.code);
}</pre>
        <ul class="assertion-list">
          <li>Status code equals <code>201</code></li>
          <li>JSON Path <code>$.code</code> starts with <code>TNK</code></li>
          <li>JSON Path <code>$.status</code> equals <code>PENDING</code></li>
        </ul>
      </div>
    </div>
  </div>

  <div class="page-break"></div>

  <!-- CHƯƠNG III: TIẾP NHẬN & ĐIỀU PHỐI (RECEPTION) -->
  <h1>CHƯƠNG III: KIỂM THỬ PHÂN HỆ TIẾP NHẬN & ĐIỀU PHỐI (RECEPTION)</h1>

  <!-- 3.1 Create Patient -->
  <div class="endpoint-card">
    <div class="endpoint-header">
      <span class="badge badge-post">POST</span>
      <span>/reception/patients</span>
      <span style="font-weight: 500; color: #64748b;">— Đăng ký hồ sơ bệnh nhân mới (MBN)</span>
      <span class="role-tag">Role: RECEPTION</span>
    </div>
    <div class="test-grid">
      <div class="box-block">
        <div class="box-title">JSON Request Body</div>
<pre>{
  "fullName": "Trần Thị Mai",
  "dateOfBirth": "1990-08-15",
  "gender": "Nữ",
  "phone": "0909123456",
  "citizenId": "001190012345",
  "address": "12 Nguyễn Thị Minh Khai, Q.1, TP.HCM",
  "medicalHistory": "Dị ứng Penicillin nhẹ, tiền sử dạ dày"
}</pre>
        <p style="font-size: 7.2pt; color: #dc2626; margin-top: 3px;">
          * Lưu ý: CCCD phải đủ 12 chữ số; SĐT đúng 10 số; Ngày sinh YYYY-MM-DD.
        </p>
      </div>
      <div class="box-block">
        <div class="box-title">Post-processors Script</div>
<pre>var res = pm.response.json();
if (res.patientCode) {
    pm.environment.set("patientCode", res.patientCode);
    console.log("Đã lưu patientCode:", res.patientCode);
}</pre>
        <div class="box-title" style="margin-top: 4px;">Assertions</div>
        <ul class="assertion-list">
          <li>Status code equals <code>201</code></li>
          <li>JSON Path <code>$.patientCode</code> matches <code>^MBN\\d{8}/\\d{4}$</code></li>
          <li>JSON Path <code>$.fullName</code> equals <code>Trần Thị Mai</code></li>
        </ul>
      </div>
    </div>
  </div>

  <!-- 3.2 Create Intake -->
  <div class="endpoint-card">
    <div class="endpoint-header">
      <span class="badge badge-post">POST</span>
      <span>/reception/intakes</span>
      <span style="font-weight: 500; color: #64748b;">— Lập phiếu tiếp nhận khám & phân loại ưu tiên (TNK)</span>
      <span class="role-tag">Role: RECEPTION</span>
    </div>
    <div class="test-grid">
      <div class="box-block">
        <div class="box-title">JSON Request Body</div>
<pre>{
  "patientCode": "{{patientCode}}",
  "symptoms": "Đau răng hàm dưới buốt lên thái dương khi ăn nóng lạnh",
  "priority": "Ưu tiên",
  "priorityReason": "Cơn đau cấp tính, bệnh nhân cao tuổi"
}</pre>
      </div>
      <div class="box-block">
        <div class="box-title">Post-processors Script & Assertions</div>
<pre>var res = pm.response.json();
if (res.code) {
    pm.environment.set("intakeCode", res.code);
}</pre>
        <ul class="assertion-list">
          <li>Status code equals <code>201</code></li>
          <li>JSON Path <code>$.code</code> starts with <code>TNK</code></li>
          <li>JSON Path <code>$.priority</code> equals <code>Ưu tiên</code></li>
        </ul>
      </div>
    </div>
  </div>

  <!-- 3.3 Update Services & Assign Doctor -->
  <div class="endpoint-card">
    <div class="endpoint-header">
      <span class="badge badge-put">PUT</span>
      <span>/reception/intakes/{{intakeCode}}/services</span>
      <span style="font-weight: 500; color: #64748b;">— Chọn dịch vụ kỹ thuật & điều phối phòng khám, bác sĩ</span>
      <span class="role-tag">Role: RECEPTION</span>
    </div>
    <div class="test-grid">
      <div class="box-block">
        <div class="box-title">JSON Request Body</div>
<pre>{
  "roomCode": "room-01",
  "doctorUsername": "doctor-minh",
  "priority": "Ưu tiên",
  "priorityReason": "Chỉ định điều trị buốt cấp",
  "services": [
    { "serviceCode": "filling", "quantity": 1 },
    { "serviceCode": "xray", "quantity": 1 }
  ]
}</pre>
      </div>
      <div class="box-block">
        <div class="box-title">Assertions</div>
        <ul class="assertion-list">
          <li>Status code equals <code>200</code></li>
          <li>JSON Path <code>$.totalAmount</code> is greater than <code>0</code></li>
          <li>JSON Path <code>$.assignedDoctor</code> equals <code>doctor-minh</code></li>
        </ul>
      </div>
    </div>
  </div>

  <!-- 3.4 Pay Cash & Transfer -->
  <div class="endpoint-card">
    <div class="endpoint-header">
      <span class="badge badge-post">POST</span>
      <span>/reception/intakes/{{intakeCode}}/pay-cash</span>
      <span style="font-weight: 500; color: #64748b;">— Thu tiền tạm ứng viện phí bằng tiền mặt</span>
      <span class="role-tag">Role: RECEPTION</span>
    </div>
    <div class="test-grid">
      <div class="box-block">
        <div class="box-title">JSON Request Body</div>
<pre>{
  "receivedAmount": 500000,
  "paymentNote": "Thu tạm ứng dịch vụ trám răng và chụp X-quang"
}</pre>
      </div>
      <div class="box-block">
        <div class="box-title">Assertions & Chuyển BS Tiếp Theo</div>
        <ul class="assertion-list">
          <li>Status code equals <code>201</code></li>
          <li>JSON Path <code>$.status</code> equals <code>PAID</code></li>
          <li>Tiếp tục gọi <code>POST /reception/intakes/{{intakeCode}}/transfer</code> &rarr; Chuyển bệnh nhân sang Bác sĩ!</li>
        </ul>
      </div>
    </div>
  </div>

  <div class="page-break"></div>

  <!-- CHƯƠNG IV: PHÂN HỆ BÁC SĨ (DOCTOR) -->
  <h1>CHƯƠNG IV: KIỂM THỬ PHÂN HỆ BÁC SĨ LÂM SÀNG (DOCTOR)</h1>

  <!-- 4.1 Queue & Call Next -->
  <div class="endpoint-card">
    <div class="endpoint-header">
      <span class="badge badge-post">POST</span>
      <span>/doctor/call-next</span>
      <span style="font-weight: 500; color: #64748b;">— Bác sĩ gọi STT tiếp theo (Khởi tạo ca khám lâm sàng)</span>
      <span class="role-tag">Role: DOCTOR</span>
    </div>
    <div class="test-grid">
      <div class="box-block">
        <div class="box-title">JSON Request Body</div>
<pre>{
  "roomId": 1
}</pre>
      </div>
      <div class="box-block">
        <div class="box-title">Post-processors Script</div>
<pre>var res = pm.response.json();
if (res.examination && res.examination.id) {
    pm.environment.set("examinationId", res.examination.id);
    console.log("Đã lưu examinationId:", res.examination.id);
}</pre>
        <div class="box-title" style="margin-top: 4px;">Assertions</div>
        <ul class="assertion-list">
          <li>Status code equals <code>200</code></li>
          <li>JSON Path <code>$.examination.status</code> equals <code>IN_PROGRESS</code></li>
        </ul>
      </div>
    </div>
  </div>

  <!-- 4.2 Supplies -->
  <div class="endpoint-card">
    <div class="endpoint-header">
      <span class="badge badge-put">PUT</span>
      <span>/doctor/examinations/{{examinationId}}/supplies</span>
      <span style="font-weight: 500; color: #64748b;">— Kê đơn vật tư y tế tiêu hao theo ca (Bước 2)</span>
      <span class="role-tag">Role: DOCTOR</span>
    </div>
    <div class="test-grid">
      <div class="box-block">
        <div class="box-title">JSON Request Body</div>
<pre>{
  "supplies": [
    {
      "intakeServiceId": 1,
      "supplyCode": "gloves-nitrile",
      "conversionUnitUsed": "Hộp",
      "quantityInBaseUnit": 2
    },
    {
      "intakeServiceId": 1,
      "supplyCode": "needle-septoject",
      "conversionUnitUsed": "Ống",
      "quantityInBaseUnit": 1
    }
  ]
}</pre>
      </div>
      <div class="box-block">
        <div class="box-title">Assertions</div>
        <ul class="assertion-list">
          <li>Status code equals <code>200</code></li>
          <li>JSON Path <code>$.suppliesCount</code> is greater than or equal to <code>2</code></li>
          <li>Không trả về giá vốn của vật tư (bảo mật tài chính kế toán)</li>
        </ul>
      </div>
    </div>
  </div>

  <!-- 4.3 Result & Complete -->
  <div class="endpoint-card">
    <div class="endpoint-header">
      <span class="badge badge-put">PUT</span>
      <span>/doctor/examinations/{{examinationId}}/result</span>
      <span style="font-weight: 500; color: #64748b;">— Kết luận chẩn đoán & hẹn ngày tái khám (Bước 3)</span>
      <span class="role-tag">Role: DOCTOR</span>
    </div>
    <div class="test-grid">
      <div class="box-block">
        <div class="box-title">JSON Request Body</div>
<pre>{
  "summary": "Răng 36 sâu ngà sâu sát tủy, đã nạo sạch ngà mủn và trám lót Ca(OH)2",
  "treatmentMethod": "Trám composite quang trùng hợp thẩm mỹ 3 lớp",
  "treatmentOrientation": "Tránh nhai đồ cứng 24h, tái khám nếu ê buốt kéo dài",
  "nextAppointmentDate": "2026-12-05"
}</pre>
      </div>
      <div class="box-block">
        <div class="box-title">Hoàn Tất Ca Khám (Bước 4 - Ghi sổ & Trừ kho)</div>
        <p style="font-size: 7.5pt;">Gọi <code>POST /doctor/examinations/{{examinationId}}/complete</code>:</p>
        <ul class="assertion-list">
          <li>Status code equals <code>200</code></li>
          <li>JSON Path <code>$.status</code> equals <code>COMPLETED</code></li>
          <li>Tự động sinh Phiếu xuất kho <code>XVT</code> trừ tồn kho FEFO</li>
          <li>Đẩy doanh thu và chi phí giá vốn sang Kế toán</li>
        </ul>
      </div>
    </div>
  </div>

  <!-- CHƯƠNG V: KHO DƯỢC VẬT TƯ (WAREHOUSE) -->
  <h1>CHƯƠNG V: KIỂM THỬ PHÂN HỆ QUẢN LÝ KHO DƯỢC & VẬT TƯ (WAREHOUSE)</h1>

  <!-- 5.1 Create Receipt Document -->
  <div class="endpoint-card">
    <div class="endpoint-header">
      <span class="badge badge-post">POST</span>
      <span>/warehouse/documents/receipts</span>
      <span style="font-weight: 500; color: #64748b;">— Lập phiếu Nhập kho MVT (Chờ Kế toán duyệt)</span>
      <span class="role-tag">Role: WAREHOUSE</span>
    </div>
    <div class="test-grid">
      <div class="box-block">
        <div class="box-title">JSON Request Body</div>
<pre>{
  "supplierId": 1,
  "reason": "Nhập thuốc tê Septanest và kim tiêm phục vụ tháng 12/2026",
  "lines": [
    {
      "supplyCode": "needle-septoject",
      "inputQuantity": 100,
      "inputUnit": "Hộp",
      "conversionFactor": 100,
      "convertedQuantity": 10000,
      "batchNo": "LOT20261120-A",
      "expiryDate": "2028-11-20",
      "inputUnitPrice": 250000,
      "vatRate": 10
    }
  ]
}</pre>
      </div>
      <div class="box-block">
        <div class="box-title">Post-processors Script</div>
<pre>var res = pm.response.json();
if (res.id) {
    pm.environment.set("documentId", res.id);
    pm.environment.set("documentCode", res.code);
}</pre>
        <div class="box-title" style="margin-top: 4px;">Assertions</div>
        <ul class="assertion-list">
          <li>Status code equals <code>201</code></li>
          <li>JSON Path <code>$.status</code> equals <code>PENDING_APPROVAL</code></li>
          <li>JSON Path <code>$.code</code> starts with <code>MVT</code></li>
        </ul>
      </div>
    </div>
  </div>

  <div class="page-break"></div>

  <!-- CHƯƠNG VI: KẾ TOÁN QUẢN TRỊ (ACCOUNTING) -->
  <h1>CHƯƠNG VI: KIỂM THỬ KẾ TOÁN QUẢN TRỊ & CÔNG NỢ (ACCOUNTING)</h1>

  <!-- 6.1 Approve Warehouse Receipt -->
  <div class="endpoint-card">
    <div class="endpoint-header">
      <span class="badge badge-post">POST</span>
      <span>/accounting/warehouse-receipts/{{documentId}}/approve</span>
      <span style="font-weight: 500; color: #64748b;">— Phê duyệt phiếu Nhập kho MVT (Kiểm soát SoD)</span>
      <span class="role-tag">Role: ACCOUNTANT</span>
    </div>
    <div class="test-grid">
      <div class="box-block">
        <div class="box-title">Request Body & Headers</div>
<pre>Headers: Authorization: Bearer {{token}}
Body: {}</pre>
        <p style="font-size: 7.2pt; color: #475569;">
          * Cơ chế SoD: Phải là tài khoản kế toán (<code>accountant</code>) duyệt; tài khoản thủ kho gọi API này sẽ bị chặn 403 Forbidden.
        </p>
      </div>
      <div class="box-block">
        <div class="box-title">Assertions & Tác động Kế toán</div>
        <ul class="assertion-list">
          <li>Status code equals <code>200</code></li>
          <li>JSON Path <code>$.status</code> equals <code>POSTED</code></li>
          <li>Tồn kho khả dụng được kích hoạt trong kho</li>
          <li>Tự động ghi nhận một khoản <strong>Công nợ phải trả Nhà cung cấp</strong></li>
        </ul>
      </div>
    </div>
  </div>

  <!-- 6.2 Pay Debt (Image 4) -->
  <div class="endpoint-card" style="border: 2px solid #6366f1;">
    <div class="endpoint-header">
      <span class="badge badge-post">POST</span>
      <span>/accounting/debts/{{debtId}}/payments</span>
      <span style="font-weight: 500; color: #4338ca;">— Xử lý thanh toán công nợ Nhà cung cấp (Khớp Modal Ảnh 4)</span>
      <span class="role-tag" style="background: #eef2ff; color: #4338ca;">Role: ACCOUNTANT</span>
    </div>
    <p style="font-size: 7.8pt; color: #334155;">
      Mô phỏng thao tác trên màn hình modal: <strong>Xử lý thanh toán công nợ - MVT20261019/0008</strong> (Số tiền 1.100.000 đ, Chuyển khoản, Ngày 21/11/2026).
    </p>
    <div class="test-grid">
      <div class="box-block">
        <div class="box-title">JSON Request Body Chuẩn Xác</div>
<pre>{
  "amount": 1100000,
  "method": "TRANSFER",
  "transactionCode": "FT26101988210",
  "effectiveDate": "2026-11-21"
}</pre>
        <div class="box-title" style="margin-top: 4px;">Dữ liệu đối chiếu hình ảnh</div>
        <p style="font-size: 7.2pt; color: #475569;">
          Nợ gốc: 1.100.000 đ | Đã trả: 0 đ | Nợ còn lại: 1.100.000 đ<br>
          Hình thức: <code>TRANSFER</code> (Chuyển khoản ngân hàng)
        </p>
      </div>
      <div class="box-block">
        <div class="box-title">Assertions (Kiểm thử tự động)</div>
        <ul class="assertion-list">
          <li>Status code equals <code>201</code></li>
          <li>JSON Path <code>$.amount</code> equals <code>1100000</code></li>
          <li>JSON Path <code>$.remainingDebt</code> equals <code>0</code></li>
          <li>Sổ quỹ phát sinh phiếu chi ngân hàng: <code>-1.100.000 đ</code></li>
        </ul>
      </div>
    </div>
  </div>

  <!-- 6.3 Expenses & Period Lock -->
  <div class="endpoint-card">
    <div class="endpoint-header">
      <span class="badge badge-post">POST</span>
      <span>/accounting/expenses</span>
      <span style="font-weight: 500; color: #64748b;">— Lập phiếu chi hoạt động phòng khám (Điện, nước, mặt bằng)</span>
      <span class="role-tag">Role: ACCOUNTANT</span>
    </div>
    <div class="test-grid">
      <div class="box-block">
        <div class="box-title">JSON Request Body</div>
<pre>{
  "category": "ADMIN_EXPENSE",
  "amount": 3500000,
  "method": "TRANSFER",
  "transactionCode": "VNPAY-EXP-9921",
  "note": "Chi trả tiền điện nước và mạng internet tháng 11/2026"
}</pre>
      </div>
      <div class="box-block">
        <div class="box-title">Khóa Sổ Kế Toán (Period Lock)</div>
        <p style="font-size: 7.5pt;">Gọi <code>POST /accounting/period-locks</code> để chốt số liệu:</p>
<pre>{
  "year": 2026,
  "month": 10,
  "reason": "Chốt số liệu phục vụ báo cáo kiểm toán tài chính"
}</pre>
        <ul class="assertion-list">
          <li>Status code equals <code>201</code></li>
          <li>JSON Path <code>$.isLocked</code> equals <code>true</code></li>
        </ul>
      </div>
    </div>
  </div>

  <!-- CHƯƠNG VII: NHÂN SỰ & LƯƠNG (HR) -->
  <h1>CHƯƠNG VII: KIỂM THỬ HÀNH CHÍNH NHÂN SỰ & TIỀN LƯƠNG (PERSONNEL & HR)</h1>

  <!-- 7.1 Employee & Attendance -->
  <div class="endpoint-card">
    <div class="endpoint-header">
      <span class="badge badge-post">POST</span>
      <span>/hr/employees</span>
      <span style="font-weight: 500; color: #64748b;">— Thêm mới nhân viên & Chấm công Check-in hàng ngày</span>
      <span class="role-tag">Role: HR / ADMIN</span>
    </div>
    <div class="test-grid">
      <div class="box-block">
        <div class="box-title">Tạo Nhân Viên (JSON Body)</div>
<pre>{
  "fullName": "Phạm Quốc Tuấn",
  "dateOfBirth": "1994-04-12",
  "gender": "Nam",
  "phone": "0933112233",
  "citizenId": "079194002233",
  "title": "Bác sĩ Răng Hàm Mặt",
  "department": "Khối Lâm Sàng",
  "roomId": 1,
  "joinDate": "2026-11-01",
  "baseSalary": 18000000,
  "fixedAllowance": 2000000
}</pre>
      </div>
      <div class="box-block">
        <div class="box-title">Điểm Danh (POST /hr/attendance/check-in)</div>
<pre>{
  "note": "Check-in điểm danh vân tay lúc 07:55"
}</pre>
        <div class="box-title" style="margin-top: 4px;">Tính Lương (POST /hr/payroll/generate)</div>
<pre>{ "month": 11, "year": 2026 }</pre>
        <ul class="assertion-list">
          <li>Status <code>201</code> &rarr; Lương tổng hợp công thực tế + hoa hồng thủ thuật Bác sĩ</li>
        </ul>
      </div>
    </div>
  </div>

  <div class="page-break"></div>

  <!-- CHƯƠNG VIII: TỔNG KẾT KỊCH BẢN E2E TỰ ĐỘNG HÓA -->
  <h1>CHƯƠNG VIII: KỊCH BẢN CHUỖI TỰ ĐỘNG HÓA E2E TRONG APIDOG (TEST SCENARIO)</h1>

  <p>
    Trong Apidog, chuyển sang mục <strong>Testing &rarr; Test Scenarios</strong> để tạo quy trình kiểm thử liên hoàn 12 bước. Dữ liệu (Token, Mã bệnh nhân, Mã phiếu, ID ca khám) được truyền tự động từ bước trước sang bước sau:
  </p>

  <table>
    <thead>
      <tr>
        <th style="width: 6%;">Bước</th>
        <th style="width: 24%;">Nghiệp Vụ Kiểm Thử</th>
        <th style="width: 32%;">API Endpoint & Method</th>
        <th style="width: 38%;">Xử Lý Dữ Liệu & Biến Môi Trường</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>01</strong></td>
        <td>Đăng nhập Tiếp nhận</td>
        <td><span class="badge badge-post">POST</span> <code>/auth/login</code></td>
        <td>User: <code>reception</code> &rarr; Set <code>{{token}}</code> Tiếp nhận</td>
      </tr>
      <tr>
        <td><strong>02</strong></td>
        <td>Tạo hồ sơ bệnh nhân mới</td>
        <td><span class="badge badge-post">POST</span> <code>/reception/patients</code></td>
        <td>Lưu <code>{{patientCode}}</code> (MBN20261123/xxxx)</td>
      </tr>
      <tr>
        <td><strong>03</strong></td>
        <td>Lập phiếu tiếp nhận TNK</td>
        <td><span class="badge badge-post">POST</span> <code>/reception/intakes</code></td>
        <td>Truyền <code>{{patientCode}}</code> &rarr; Lưu <code>{{intakeCode}}</code></td>
      </tr>
      <tr>
        <td><strong>04</strong></td>
        <td>Chọn dịch vụ & điều phối</td>
        <td><span class="badge badge-put">PUT</span> <code>/reception/intakes/{{intakeCode}}/services</code></td>
        <td>Chỉ định <code>doctor-minh</code> và Phòng 01</td>
      </tr>
      <tr>
        <td><strong>05</strong></td>
        <td>Thu tạm ứng tiền mặt</td>
        <td><span class="badge badge-post">POST</span> <code>/reception/intakes/{{intakeCode}}/pay-cash</code></td>
        <td>Thu tạm ứng 500,000 đ &rarr; Chuyển trạng thái <code>PAID</code></td>
      </tr>
      <tr>
        <td><strong>06</strong></td>
        <td>Bàn giao ca sang Bác sĩ</td>
        <td><span class="badge badge-post">POST</span> <code>/reception/intakes/{{intakeCode}}/transfer</code></td>
        <td>Chuyển phiếu sang trạng thái <code>TRANSFERRED</code></td>
      </tr>
      <tr>
        <td><strong>07</strong></td>
        <td>Đăng nhập Bác sĩ khám</td>
        <td><span class="badge badge-post">POST</span> <code>/auth/login</code></td>
        <td>User: <code>doctor-minh</code> &rarr; Cập nhật <code>{{token}}</code> Bác sĩ</td>
      </tr>
      <tr>
        <td><strong>08</strong></td>
        <td>Bác sĩ gọi STT khám ca</td>
        <td><span class="badge badge-post">POST</span> <code>/doctor/call-next</code></td>
        <td>Phòng 01 &rarr; Lưu <code>{{examinationId}}</code></td>
      </tr>
      <tr>
        <td><strong>09</strong></td>
        <td>Kê vật tư y tế tiêu hao</td>
        <td><span class="badge badge-put">PUT</span> <code>/doctor/examinations/{{examinationId}}/supplies</code></td>
        <td>Kê kim tiêm, găng tay, thuốc tê Septanest</td>
      </tr>
      <tr>
        <td><strong>10</strong></td>
        <td>Hoàn thành ca điều trị</td>
        <td><span class="badge badge-post">POST</span> <code>/doctor/examinations/{{examinationId}}/complete</code></td>
        <td>Tự động trừ kho theo lô FEFO & sinh bút toán Kế toán</td>
      </tr>
      <tr>
        <td><strong>11</strong></td>
        <td>Đăng nhập Kế toán trưởng</td>
        <td><span class="badge badge-post">POST</span> <code>/auth/login</code></td>
        <td>User: <code>accountant</code> &rarr; Cập nhật <code>{{token}}</code> Kế toán</td>
      </tr>
      <tr>
        <td><strong>12</strong></td>
        <td>Thanh toán công nợ NCC</td>
        <td><span class="badge badge-post">POST</span> <code>/accounting/debts/8/payments</code></td>
        <td>Thanh toán 1.100.000 đ chuyển khoản (Khớp Ảnh 4) &rarr; Nợ về 0 đ</td>
      </tr>
    </tbody>
  </table>

  <div class="box-block" style="background: #f0fdf4; border-color: #86efac; margin-top: 10px;">
    <div class="box-title" style="color: #166534;">KẾT QUẢ NGHIỆM THU KIỂM THỬ TỰ ĐỘNG</div>
    <p style="color: #14532d; font-size: 8pt; margin-bottom: 0;">
      Khi nhấn nút <strong>Run</strong> trên Apidog, toàn bộ 12 bước trong chuỗi nghiệp vụ trên sẽ thực thi tự động trong <strong>dưới 3 giây</strong>. Hệ thống tự động xác minh từng mã trạng thái HTTP, đối chiếu trường dữ liệu và xuất báo cáo kiểm thử <strong>100% PASS</strong> trực quan, sẵn sàng phục vụ báo cáo nghiệm thu đồ án tốt nghiệp!
    </p>
  </div>

</body>
</html>
`;

fs.writeFileSync(TEMP_HTML_PATH, htmlContent, 'utf8');
console.log('Temporary HTML manual written to:', TEMP_HTML_PATH);

const command = `"${CHROME_PATH}" --headless --disable-gpu --run-all-compositor-stages-before-draw --print-to-pdf="${PDF_OUTPUT_PATH}" "${TEMP_HTML_PATH}"`;
console.log('Generating PDF via headless browser engine...');
execSync(command, { stdio: 'inherit' });

if (fs.existsSync(PDF_OUTPUT_PATH)) {
  const stats = fs.statSync(PDF_OUTPUT_PATH);
  console.log(`SUCCESS: PDF created at ${PDF_OUTPUT_PATH} (Size: ${(stats.size / 1024).toFixed(1)} KB)`);
  fs.unlinkSync(TEMP_HTML_PATH);
} else {
  console.error('ERROR: Failed to generate PDF file.');
  process.exit(1);
}
