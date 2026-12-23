/**
 * DentalKhoi ERP - Route & URL Specification PDF Generator
 * Generates publication-grade technical documentation mapping all frontend routes, 
 * source code components, and backend API endpoints.
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const CHROME_PATH = fs.existsSync('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe')
  ? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
  : 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';

const OUTPUT_DIR = path.resolve('Document', 'User guide');
const PDF_OUTPUT_PATH = path.join(OUTPUT_DIR, 'Route.pdf');
const TEMP_HTML_PATH = path.resolve('temp_route_spec.html');

if (!fs.existsSync(OUTPUT_DIR)) {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
}

const htmlContent = `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8">
  <title>DentalKhoi ERP - Danh Mục Ánh Xạ Route & URL Hệ Thống</title>
  <style>
    @page {
      size: A4 portrait;
      margin: 12mm 12mm 14mm 12mm;
    }
    * {
      box-sizing: border-box;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    body {
      font-family: 'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, Helvetica, Arial, sans-serif;
      font-size: 8.5pt;
      line-height: 1.35;
      color: #1e293b;
      background: #ffffff;
      margin: 0;
      padding: 0;
    }
    .header-banner {
      border-bottom: 2px solid #4338ca;
      padding-bottom: 8px;
      margin-bottom: 12px;
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
    }
    .brand-title {
      font-size: 14pt;
      font-weight: 800;
      color: #1e1b4b;
      letter-spacing: -0.3px;
      text-transform: uppercase;
      margin: 0;
    }
    .sub-brand {
      font-size: 8pt;
      font-weight: 600;
      color: #4338ca;
      margin-top: 2px;
    }
    .meta-box {
      text-align: right;
      font-size: 7.5pt;
      color: #64748b;
      line-height: 1.3;
    }
    .meta-box strong {
      color: #0f172a;
    }
    .doc-intro {
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-left: 4px solid #4338ca;
      border-radius: 4px;
      padding: 8px 12px;
      margin-bottom: 12px;
      font-size: 8pt;
    }
    .doc-intro p {
      margin: 2px 0;
    }
    h2.section-title {
      font-size: 10.5pt;
      font-weight: 700;
      color: #ffffff;
      background: #1e1b4b;
      padding: 5px 10px;
      border-radius: 3px;
      margin: 14px 0 6px 0;
      display: flex;
      justify-content: space-between;
      align-items: center;
      page-break-after: avoid;
    }
    h2.section-title .section-tag {
      font-size: 7.5pt;
      font-weight: normal;
      background: rgba(255, 255, 255, 0.2);
      padding: 2px 6px;
      border-radius: 2px;
    }
    .desc-text {
      font-size: 8pt;
      color: #475569;
      margin-bottom: 6px;
      margin-top: 2px;
    }
    table.route-table {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 10px;
      font-size: 7.8pt;
      page-break-inside: auto;
    }
    table.route-table tr {
      page-break-inside: avoid;
      page-break-after: auto;
    }
    table.route-table th {
      background: #f1f5f9;
      color: #0f172a;
      font-weight: 700;
      text-align: left;
      padding: 5px 6px;
      border: 1px solid #cbd5e1;
      font-size: 7.8pt;
    }
    table.route-table td {
      padding: 4.5px 6px;
      border: 1px solid #e2e8f0;
      vertical-align: top;
    }
    table.route-table tr:nth-child(even) td {
      background: #f8fafc;
    }
    .url-chip {
      font-family: 'Consolas', 'Courier New', monospace;
      font-weight: 700;
      color: #0f766e;
      background: #f0fdf4;
      border: 1px solid #bbf7d0;
      padding: 1px 4px;
      border-radius: 3px;
      display: inline-block;
      font-size: 7.5pt;
    }
    .api-chip {
      font-family: 'Consolas', 'Courier New', monospace;
      font-weight: 600;
      color: #1e293b;
      background: #f1f5f9;
      padding: 1px 3px;
      border-radius: 2px;
      font-size: 7.2pt;
      margin-bottom: 2px;
      display: inline-block;
    }
    .src-chip {
      font-family: 'Consolas', 'Courier New', monospace;
      font-size: 7.2pt;
      color: #334155;
    }
    .badge {
      font-size: 6.8pt;
      font-weight: 700;
      padding: 1.5px 5px;
      border-radius: 3px;
      text-transform: uppercase;
      display: inline-block;
      white-space: nowrap;
    }
    .badge-get { background: #e0f2fe; color: #0369a1; border: 1px solid #bae6fd; }
    .badge-post { background: #dcfce7; color: #15803d; border: 1px solid #bbf7d0; }
    .badge-put { background: #fef3c7; color: #b45309; border: 1px solid #fde68a; }
    .badge-del { background: #fee2e2; color: #b91c1c; border: 1px solid #fecaca; }
    
    .badge-role-public { background: #f1f5f9; color: #475569; }
    .badge-role-rec { background: #ede9fe; color: #6d28d9; }
    .badge-role-doc { background: #e0f2fe; color: #0284c7; }
    .badge-role-wh { background: #fef3c7; color: #d97706; }
    .badge-role-acc { background: #dcfce7; color: #16a34a; }
    .badge-role-hr { background: #ffe4e6; color: #e11d48; }
    .badge-role-admin { background: #1e1b4b; color: #ffffff; }

    .arch-flow {
      background: #f8fafc;
      border: 1px dashed #cbd5e1;
      padding: 6px 10px;
      border-radius: 4px;
      margin-bottom: 8px;
      display: flex;
      justify-content: space-around;
      align-items: center;
      text-align: center;
      font-size: 7.5pt;
      font-weight: 600;
    }
    .arch-step {
      background: #ffffff;
      border: 1px solid #cbd5e1;
      border-radius: 3px;
      padding: 4px 8px;
      box-shadow: 0 1px 2px rgba(0,0,0,0.03);
    }
    .arch-step span {
      display: block;
      font-size: 6.5pt;
      color: #64748b;
      font-weight: normal;
    }
    .arch-arrow {
      color: #4338ca;
      font-size: 9pt;
      font-weight: bold;
    }
    .footer-note {
      margin-top: 15px;
      padding-top: 6px;
      border-top: 1px solid #e2e8f0;
      font-size: 7pt;
      color: #94a3b8;
      display: flex;
      justify-content: space-between;
    }
    .page-break {
      page-break-before: always;
    }
  </style>
</head>
<body>

  <!-- HEADER BANNER -->
  <div class="header-banner">
    <div>
      <h1 class="brand-title">DentalKhoi ERP Platform</h1>
      <div class="sub-brand">TÀI LIỆU KỸ THUẬT: DANH MỤC ÁNH XẠ TOÀN BỘ ROUTE & URL SOURCE CODE HỆ THỐNG</div>
    </div>
    <div class="meta-box">
      <strong>Phiên bản:</strong> v0.18 (Chính thức)<br>
      <strong>Ngày ban hành:</strong> 22/12/2026<br>
      <strong>Địa chỉ:</strong> 14/13/2 Văn Chung, P. Tân Bình, TP.HCM<br>
      <strong>Hotline:</strong> 0375391221
    </div>
  </div>

  <!-- INTRO BOX -->
  <div class="doc-intro">
    <p><strong>Mục đích tài liệu:</strong> Cung cấp bảng tra cứu toàn diện đối chiếu giữa <strong>URL Giao diện Người dùng (Frontend Route)</strong> trên trình duyệt, <strong>Tệp Mã Nguồn Giao diện (Frontend Source Code)</strong>, <strong>Phân quyền truy cập (Role-Based Access Control)</strong>, <strong>API Endpoints Backend</strong> và <strong>Tệp Controller / Service Backend</strong> trong toàn bộ hệ thống phòng khám nha khoa DentalKhoi ERP (DentalCare v2.0).</p>
    <p><strong>Cấu trúc dự án Monorepo:</strong> Frontend Web SPA đặt tại <code>apps/web/</code> (Vite + React 18 + TailwindCSS) và Backend API Gateway đặt tại <code>apps/api/</code> (NestJS + Prisma ORM + SQL Server + Local LLM Qwen 2.5).</p>
  </div>

  <!-- ARCHITECTURE FLOW -->
  <div class="arch-flow">
    <div class="arch-step">1. Trình duyệt Bệnh nhân / Nhân viên<span>URL: http://localhost:5173/*</span></div>
    <div class="arch-arrow">➔</div>
    <div class="arch-step">2. React Router v6 & Guards<span>apps/web/src/App.tsx</span></div>
    <div class="arch-arrow">➔</div>
    <div class="arch-step">3. Feature Page Component<span>apps/web/src/features/*/*.tsx</span></div>
    <div class="arch-arrow">➔</div>
    <div class="arch-step">4. HTTP Request (Bearer JWT)<span>URL: http://localhost:3000/api/*</span></div>
    <div class="arch-arrow">➔</div>
    <div class="arch-step">5. NestJS Controller & Guards<span>apps/api/src/*/*.controller.ts</span></div>
    <div class="arch-arrow">➔</div>
    <div class="arch-step">6. Service & SQL Server<span>Prisma ORM & DB Tables</span></div>
  </div>

  <!-- CHƯƠNG 1 -->
  <h2 class="section-title">
    <span>PHẦN 1: CỔNG THÔNG TIN KHÁCH HÀNG, ĐẶT LỊCH & XÁC THỰC (PUBLIC & AUTH)</span>
    <span class="section-tag">Công khai & Đăng nhập</span>
  </h2>
  <div class="desc-text">Các tuyến đường dành cho bệnh nhân tự đặt lịch hẹn, chat với Trợ lý AI y tế, và màn hình đăng nhập nội bộ phân quyền của phòng khám.</div>

  <table class="route-table">
    <thead>
      <tr>
        <th style="width: 13%;">URL Trình Duyệt</th>
        <th style="width: 20%;">Tên Màn Hình & Chức Năng</th>
        <th style="width: 18%;">Tệp Source Code Frontend</th>
        <th style="width: 9%;">Phân Quyền</th>
        <th style="width: 20%;">API Backend</th>
        <th style="width: 20%;">File Backend Xử Lý</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>
          <span class="url-chip">/login</span><br>
          <span class="url-chip">/</span>
        </td>
        <td>
          <strong>Đăng nhập Hệ thống</strong><br>
          Xác thực nhân viên theo vai trò (Lễ tân, Bác sĩ, Kho, Kế toán, HR, Admin). Tự động điều hướng theo Role.
        </td>
        <td>
          <span class="src-chip">apps/web/src/features/auth/login-page.tsx</span>
        </td>
        <td><span class="badge badge-role-public">Public</span></td>
        <td>
          <span class="badge badge-post">POST</span> <span class="api-chip">/api/auth/login</span><br>
          <span class="badge badge-get">GET</span> <span class="api-chip">/api/auth/me</span>
        </td>
        <td>
          <span class="src-chip">apps/api/src/auth/auth.controller.ts</span> (<code>login()</code>, <code>getMe()</code>)<br>
          <span class="src-chip">apps/api/src/auth/auth.service.ts</span> (<code>login()</code>, <code>getMe()</code>)<br>
          <span class="src-chip">apps/api/src/auth/jwt-auth.guard.ts</span> (<code>canActivate()</code>)<br>
          <span class="src-chip">apps/api/src/auth/password-hasher.ts</span> (<code>BcryptPasswordHasher</code>)
        </td>
      </tr>
      <tr>
        <td>
          <span class="url-chip">/booking</span><br>
          <span class="url-chip">/customer</span><br>
          <span class="url-chip">/dat-lich</span>
        </td>
        <td>
          <strong>Cổng Bệnh Nhân Đặt Lịch & Tư Vấn AI</strong><br>
          Form đặt hẹn trực tuyến 2 cột: Khung chat AI Qwen 2.5 + Chọn bác sĩ & kiểm tra giờ làm việc thực tế từ DB (chặn "Ngoài giờ làm việc").
        </td>
        <td>
          <span class="src-chip">apps/web/src/features/customer-portal/customer-booking-page.tsx</span>
        </td>
        <td><span class="badge badge-role-public">Public (Khách hàng)</span></td>
        <td>
          <span class="badge badge-get">GET</span> <span class="api-chip">/api/ai-assistant/services</span><br>
          <span class="badge badge-get">GET</span> <span class="api-chip">/api/ai-assistant/doctors</span><br>
          <span class="badge badge-post">POST</span> <span class="api-chip">/api/ai-assistant/chat</span><br>
          <span class="badge badge-post">POST</span> <span class="api-chip">/api/ai-assistant/book</span>
        </td>
        <td>
          <span class="src-chip">apps/api/src/ai-assistant/ai-assistant.controller.ts</span><br>
          <span class="src-chip">apps/api/src/ai-assistant/ai-assistant.service.ts</span>
        </td>
      </tr>
      <tr>
        <td>
          <span class="url-chip">/admin</span><br>
          <span class="url-chip">/admin/users</span><br>
          <span class="url-chip">/admin/system</span>
        </td>
        <td>
          <strong>Trang Quản Trị Viên IT (Admin)</strong><br>
          Giám sát sức khỏe hệ thống, quản lý tài khoản/khóa mở user, reset mật khẩu và đồng bộ tri thức AI RAG.
        </td>
        <td>
          <span class="src-chip">apps/web/src/features/admin/admin-layout.tsx</span><br>
          <span class="src-chip">apps/web/src/features/admin/admin-overview-page.tsx</span><br>
          <span class="src-chip">apps/web/src/features/admin/admin-users-page.tsx</span><br>
          <span class="src-chip">apps/web/src/features/admin/admin-system-page.tsx</span>
        </td>
        <td><span class="badge badge-role-admin">ADMIN</span></td>
        <td>
          <span class="badge badge-get">GET</span> <span class="api-chip">/api/auth/me</span><br>
          <span class="badge badge-get">GET</span> <span class="api-chip">/api/hr/users</span><br>
          <span class="badge badge-post">POST</span> <span class="api-chip">/api/hr/users/:id/toggle-active</span><br>
          <span class="badge badge-post">POST</span> <span class="api-chip">/api/hr/users/:id/reset-password</span><br>
          <span class="badge badge-post">POST</span> <span class="api-chip">/api/ai-assistant/sync-training</span>
        </td>
        <td>
          <span class="src-chip">apps/api/src/auth/auth.controller.ts</span> (<code>getMe()</code>)<br>
          <span class="src-chip">apps/api/src/personnel/personnel.controller.ts</span> (<code>toggleUserActive()</code>, <code>resetUserPassword()</code>)<br>
          <span class="src-chip">apps/api/src/ai-assistant/ai-assistant.controller.ts</span><br>
          <span class="src-chip">apps/api/src/accounting/accounting.controller.ts</span>
        </td>
      </tr>
    </tbody>
  </table>

  <!-- CHƯƠNG 2 -->
  <h2 class="section-title">
    <span>PHẦN 2: PHÂN HỆ TIẾP NHẬN & LỄ TÂN (RECEPTION MODULE - /reception)</span>
    <span class="section-tag">Role: RECEPTION_STAFF, ADMIN</span>
  </h2>
  <div class="desc-text">Quản lý dòng tiếp đón bệnh nhân từ đăng ký, cấp mã MBN/TNK, chỉ định bác sĩ, thu ngân tiền mặt/MoMo/VNPay đến in biên lai cấp STT.</div>

  <table class="route-table">
    <thead>
      <tr>
        <th style="width: 13%;">URL Trình Duyệt</th>
        <th style="width: 20%;">Tên Màn Hình & Chức Năng</th>
        <th style="width: 18%;">Tệp Source Code Frontend</th>
        <th style="width: 9%;">Layout Cha</th>
        <th style="width: 20%;">API Backend</th>
        <th style="width: 20%;">File Backend Xử Lý</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><span class="url-chip">/reception</span></td>
        <td>
          <strong>Dashboard Tiếp Nhận</strong><br>
          Bảng điều khiển trung tâm: Danh sách hàng đợi khám trong ngày, lọc theo trạng thái (Chờ khám, Đang khám, Hoàn thành), cấp STT nhanh.
        </td>
        <td>
          <span class="src-chip">apps/web/src/features/reception/reception-dashboard.tsx</span>
        </td>
        <td><span class="badge badge-role-rec">Reception</span></td>
        <td>
          <span class="badge badge-get">GET</span> <span class="api-chip">/api/reception/intakes</span><br>
          <span class="badge badge-get">GET</span> <span class="api-chip">/api/reception/master-data</span>
        </td>
        <td>
          <span class="src-chip">apps/api/src/reception/reception.controller.ts</span> (<code>getIntakes()</code>, <code>getMasterData()</code>)<br>
          <span class="src-chip">apps/api/src/reception/reception.service.ts</span>
        </td>
      </tr>
      <tr>
        <td><span class="url-chip">/reception/patients</span></td>
        <td>
          <strong>Hồ Sơ Bệnh Nhân (MBN)</strong><br>
          Tra cứu, tìm kiếm theo SĐT/CCCD/Tên, thêm mới hồ sơ bệnh nhân, cập nhật thông tin y bạ và tiền sử bệnh.
        </td>
        <td>
          <span class="src-chip">apps/web/src/features/reception/patients-page.tsx</span>
        </td>
        <td><span class="badge badge-role-rec">Reception</span></td>
        <td>
          <span class="badge badge-get">GET</span> <span class="api-chip">/api/reception/patients</span><br>
          <span class="badge badge-post">POST</span> <span class="api-chip">/api/reception/patients</span><br>
          <span class="badge badge-put">PUT</span> <span class="api-chip">/api/reception/patients/:code</span><br>
          <span class="badge badge-del">DEL</span> <span class="api-chip">/api/reception/patients/:code</span>
        </td>
        <td>
          <span class="src-chip">apps/api/src/reception/reception.controller.ts</span> (<code>getPatients()</code>, <code>createPatient()</code>, <code>updatePatient()</code>, <code>deletePatient()</code>)<br>
          <span class="src-chip">apps/api/src/reception/reception.service.ts</span>
        </td>
      </tr>
      <tr>
        <td><span class="url-chip">/reception/intakes/new</span></td>
        <td>
          <strong>Tạo Tiếp Nhận Mới (TNK)</strong><br>
          Tạo lượt khám mới cho bệnh nhân, ghi nhận triệu chứng ban đầu, phân loại mức độ Thường / Ưu tiên (kèm cảnh báo phiếu đặt online).
        </td>
        <td>
          <span class="src-chip">apps/web/src/features/reception/new-intake-page.tsx</span>
        </td>
        <td><span class="badge badge-role-rec">Reception</span></td>
        <td>
          <span class="badge badge-post">POST</span> <span class="api-chip">/api/reception/intakes</span><br>
          <span class="badge badge-get">GET</span> <span class="api-chip">/api/reception/intakes</span>
        </td>
        <td>
          <span class="src-chip">apps/api/src/reception/reception.controller.ts</span> (<code>createIntake()</code>)<br>
          <span class="src-chip">apps/api/src/reception/reception.service.ts</span>
        </td>
      </tr>
      <tr>
        <td><span class="url-chip">/reception/services</span></td>
        <td>
          <strong>Dịch Vụ & Điều Phối</strong><br>
          Tích chọn các dịch vụ kỹ thuật (trám răng, cạo vôi, nhổ răng...), phân bổ phòng khám và bác sĩ phụ trách ca.
        </td>
        <td>
          <span class="src-chip">apps/web/src/features/reception/services-page.tsx</span>
        </td>
        <td><span class="badge badge-role-rec">Reception</span></td>
        <td>
          <span class="badge badge-put">PUT</span> <span class="api-chip">/api/reception/intakes/:code/services</span>
        </td>
        <td>
          <span class="src-chip">apps/api/src/reception/reception.controller.ts</span> (<code>updateIntakeServices()</code>)<br>
          <span class="src-chip">apps/api/src/reception/reception.service.ts</span>
        </td>
      </tr>
      <tr>
        <td><span class="url-chip">/reception/payment</span></td>
        <td>
          <strong>Thu Ngân & Thanh Toán</strong><br>
          Xử lý thanh toán đa kênh: Tiền mặt, MoMo (QR Code / Redirect), VNPay Sandbox. Đối soát chữ ký và gạch nợ tự động.
        </td>
        <td>
          <span class="src-chip">apps/web/src/features/reception/payment-page.tsx</span>
        </td>
        <td><span class="badge badge-role-rec">Reception</span></td>
        <td>
          <span class="badge badge-post">POST</span> <span class="api-chip">/api/reception/intakes/:code/pay-cash</span><br>
          <span class="badge badge-post">POST</span> <span class="api-chip">/api/payments/momo</span><br>
          <span class="badge badge-post">POST</span> <span class="api-chip">/api/payments/vnpay</span>
        </td>
        <td>
          <span class="src-chip">apps/api/src/reception/reception.controller.ts</span> (<code>payCash()</code>)<br>
          <span class="src-chip">apps/api/src/payments/payments.controller.ts</span> (<code>createMomoPayment()</code>, <code>createVnpayPayment()</code>)<br>
          <span class="src-chip">apps/api/src/payments/payments.service.ts</span><br>
          <span class="src-chip">apps/api/src/payments/momo.gateway.ts</span> · <span class="src-chip">momo-signature.ts</span><br>
          <span class="src-chip">apps/api/src/payments/vnpay.gateway.ts</span> · <span class="src-chip">vnpay-signature.ts</span> · <span class="src-chip">payment.repository.ts</span>
        </td>
      </tr>
      <tr>
        <td><span class="url-chip">/reception/receipt</span></td>
        <td>
          <strong>In Biên Lai, Sửa Nhanh & Cấp STT</strong><br>
          Xem trước hóa đơn, sửa triệu chứng/phòng/ưu tiên khi vé còn WAITING, in phiếu có barcode & STT, lưu PDF vào Report/.
        </td>
        <td>
          <span class="src-chip">apps/web/src/features/reception/receipt-page.tsx</span><br>
          <span class="src-chip">apps/web/src/features/reception/reception-print-view.tsx</span><br>
          <span class="src-chip">apps/web/src/features/reception/receipt-excel.ts</span><br>
          <span class="src-chip">apps/web/src/lib/report-storage.ts</span>
        </td>
        <td><span class="badge badge-role-rec">Reception</span></td>
        <td>
          <span class="badge badge-put">PATCH</span> <span class="api-chip">/api/reception/intakes/:code</span><br>
          <span class="badge badge-post">POST</span> <span class="api-chip">/api/reception/intakes/:code/print</span><br>
          <span class="badge badge-post">POST</span> <span class="api-chip">/api/reports/save</span>
        </td>
        <td>
          <span class="src-chip">apps/api/src/reception/reception.controller.ts</span> (<code>updateWaitingIntake()</code>, <code>printIntake()</code>)<br>
          <span class="src-chip">apps/api/src/reception/reception.service.ts</span><br>
          <span class="src-chip">apps/api/src/reports/reports.controller.ts</span> (<code>saveReport()</code>)<br>
          <span class="src-chip">apps/api/src/reports/reports.service.ts</span>
        </td>
      </tr>
      <tr>
        <td><span class="url-chip">/reception/transfer</span></td>
        <td>
          <strong>Bàn Giao Phòng Khám</strong><br>
          Xác nhận chuyển bệnh nhân vào phòng khám thực tế của Bác sĩ sau khi đã hoàn tất thủ tục tài chính, hoặc hủy STT.
        </td>
        <td>
          <span class="src-chip">apps/web/src/features/reception/transfer-page.tsx</span>
        </td>
        <td><span class="badge badge-role-rec">Reception</span></td>
        <td>
          <span class="badge badge-post">POST</span> <span class="api-chip">/api/reception/intakes/:code/transfer</span><br>
          <span class="badge badge-post">POST</span> <span class="api-chip">/api/reception/intakes/:code/cancel</span>
        </td>
        <td>
          <span class="src-chip">apps/api/src/reception/reception.controller.ts</span> (<code>transferIntake()</code>, <code>cancelIntake()</code>)<br>
          <span class="src-chip">apps/api/src/reception/reception-queue.service.ts</span> (<code>Serializable</code>)
        </td>
      </tr>
    </tbody>
  </table>

  <!-- PAGE BREAK FOR CLEAN PRINTING -->
  <div class="page-break"></div>

  <!-- HEADER BANNER PAGE 2 -->
  <div class="header-banner">
    <div>
      <h1 class="brand-title">DentalKhoi ERP Platform</h1>
      <div class="sub-brand">DANH MỤC ÁNH XẠ TOÀN BỘ ROUTE & URL SOURCE CODE (TIẾP THEO)</div>
    </div>
    <div class="meta-box">
      <strong>Tài liệu kỹ thuật:</strong> Route.pdf · Trang 2<br>
      <strong>Bác sĩ · Kho VTYT · Kế toán · Nhân sự</strong>
    </div>
  </div>

  <!-- CHƯƠNG 3 -->
  <h2 class="section-title">
    <span>PHẦN 3: PHÂN HỆ BÁC SĨ KHÁM ĐIỀU TRỊ (DOCTOR EXAMINATION - /doctor)</span>
    <span class="section-tag">Role: DOCTOR, ADMIN</span>
  </h2>
  <div class="desc-text">Quy trình khám bệnh 4 bước khép kín của Bác sĩ: Hàng đợi gọi bệnh nhân, Chỉ định vật tư tiêu hao, Tổng kết in bệnh án và Hoàn thành ca.</div>

  <table class="route-table">
    <thead>
      <tr>
        <th style="width: 13%;">URL Trình Duyệt</th>
        <th style="width: 20%;">Bước Khám & Chức Năng</th>
        <th style="width: 18%;">Tệp Source Code Frontend</th>
        <th style="width: 9%;">Layout Cha</th>
        <th style="width: 20%;">API Backend</th>
        <th style="width: 20%;">File Backend Xử Lý</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td rowspan="5">
          <span class="url-chip">/doctor</span><br>
          <small style="color:#64748b;">(4-Step Examination Wizard + EMR History)</small>
        </td>
        <td>
          <strong>Bước 1: Hàng Đợi & Gọi Khám</strong><br>
          Theo dõi hàng đợi bệnh nhân theo phòng khám, bấm Gọi STT tiếp theo, đánh dấu Vắng mặt hoặc Trả lại Tiếp nhận để sửa phiếu.
        </td>
        <td>
          <span class="src-chip">apps/web/src/features/doctor/steps/queue-step.tsx</span><br>
          <span class="src-chip">apps/web/src/features/doctor/doctor-layout.tsx</span>
        </td>
        <td><span class="badge badge-role-doc">Doctor</span></td>
        <td>
          <span class="badge badge-get">GET</span> <span class="api-chip">/api/doctor/queue</span><br>
          <span class="badge badge-get">GET</span> <span class="api-chip">/api/doctor/current</span><br>
          <span class="badge badge-post">POST</span> <span class="api-chip">/api/doctor/call-next</span><br>
          <span class="badge badge-post">POST</span> <span class="api-chip">/api/doctor/examinations/:id/absent</span><br>
          <span class="badge badge-post">POST</span> <span class="api-chip">/api/doctor/examinations/:id/return-to-reception</span>
        </td>
        <td>
          <span class="src-chip">apps/api/src/doctor/doctor.controller.ts</span> (<code>callNextPatient()</code>, <code>returnToReception()</code>)<br>
          <span class="src-chip">apps/api/src/doctor/doctor-queue.service.ts</span>
        </td>
      </tr>
      <tr>
        <td>
          <strong>Bước 2: Vật Tư Tiêu Hao</strong><br>
          Kê đơn vật tư y tế (găng tay, kim tiêm, thuốc tê, composite), kiểm tra tồn kho realtime (giá vốn được ẩn tuyệt đối).
        </td>
        <td>
          <span class="src-chip">apps/web/src/features/doctor/steps/supplies-step.tsx</span>
        </td>
        <td><span class="badge badge-role-doc">Doctor</span></td>
        <td>
          <span class="badge badge-get">GET</span> <span class="api-chip">/api/doctor/supplies</span><br>
          <span class="badge badge-put">PUT</span> <span class="api-chip">/api/doctor/examinations/:id/supplies</span>
        </td>
        <td>
          <span class="src-chip">apps/api/src/doctor/doctor.controller.ts</span> (<code>getSuppliesCatalog()</code>, <code>updateSupplies()</code>)<br>
          <span class="src-chip">apps/api/src/doctor/doctor.service.ts</span><br>
          <span class="src-chip">apps/api/src/doctor/stubs/warehouse-stub.service.ts</span>
        </td>
      </tr>
      <tr>
        <td>
          <strong>Bước 3: Tổng Kết & In Bệnh Án</strong><br>
          Bắt buộc nhập đủ 3 mục chuyên môn (Tóm tắt kết quả, Phương pháp điều trị, Hướng điều trị tiếp theo) trước khi sang Ghi sổ; hẹn ngày tái khám, xuất file PDF phiếu khám.
        </td>
        <td>
          <span class="src-chip">apps/web/src/features/doctor/steps/summary-step.tsx</span><br>
          <span class="src-chip">apps/web/src/features/doctor/doctor-print-view.tsx</span><br>
          <span class="src-chip">apps/web/src/features/doctor/summary-excel.ts</span>
        </td>
        <td><span class="badge badge-role-doc">Doctor</span></td>
        <td>
          <span class="badge badge-put">PUT</span> <span class="api-chip">/api/doctor/examinations/:id/result</span><br>
          <span class="badge badge-post">POST</span> <span class="api-chip">/api/doctor/examinations/:id/print</span><br>
          <span class="badge badge-post">POST</span> <span class="api-chip">/api/reports/save</span>
        </td>
        <td>
          <span class="src-chip">apps/api/src/doctor/doctor.controller.ts</span> (<code>updateResult()</code>, <code>recordPrintHistory()</code>)<br>
          <span class="src-chip">apps/api/src/doctor/doctor.service.ts</span><br>
          <span class="src-chip">apps/api/src/reports/reports.controller.ts</span> (<code>saveReport()</code>)
        </td>
      </tr>
      <tr>
        <td>
          <strong>Bước 4: Hoàn Thành & Mở Khóa Ca Khám</strong><br>
          Ghi sổ ca khám hoàn tất (trừ kho FEFO & đẩy bút toán Kế toán); hỗ trợ hủy hoặc mở khóa ca khám (hoàn nhập kho RETURN_IN).
        </td>
        <td>
          <span class="src-chip">apps/web/src/features/doctor/steps/finish-step.tsx</span>
        </td>
        <td><span class="badge badge-role-doc">Doctor</span></td>
        <td>
          <span class="badge badge-post">POST</span> <span class="api-chip">/api/doctor/examinations/:id/complete</span><br>
          <span class="badge badge-post">POST</span> <span class="api-chip">/api/doctor/examinations/:id/cancel</span><br>
          <span class="badge badge-post">POST</span> <span class="api-chip">/api/doctor/examinations/:id/unlock</span>
        </td>
        <td>
          <span class="src-chip">apps/api/src/doctor/doctor.controller.ts</span> (<code>completeExamination()</code>, <code>unlockExamination()</code>)<br>
          <span class="src-chip">apps/api/src/doctor/doctor.service.ts</span><br>
          <span class="src-chip">apps/api/src/doctor/stubs/warehouse-stub.service.ts</span> (<code>RETURN_IN</code>)<br>
          <span class="src-chip">apps/api/src/doctor/stubs/accounting-stub.service.ts</span>
        </td>
      </tr>
      <tr>
        <td>
          <strong>Tab Phụ: Lịch Sử Khám Bệnh (EMR)</strong><br>
          Tra cứu toàn bộ các lần khám đã hoàn thành (COMPLETED) trước đó của bệnh nhân (triệu chứng, dịch vụ, kết luận 3 mục, vật tư tiêu hao; ẩn giá vốn).
        </td>
        <td>
          <span class="src-chip">apps/web/src/features/doctor/steps/history-step.tsx</span><br>
          <span class="src-chip">apps/web/src/features/doctor/doctor-layout.tsx</span>
        </td>
        <td><span class="badge badge-role-doc">Doctor</span></td>
        <td>
          <span class="badge badge-get">GET</span> <span class="api-chip">/api/doctor/patients/:patientCode/history</span>
        </td>
        <td>
          <span class="src-chip">apps/api/src/doctor/doctor.controller.ts</span> (<code>getPatientMedicalHistory()</code>)<br>
          <span class="src-chip">apps/api/src/doctor/doctor.service.ts</span> (<code>getPatientMedicalHistory()</code>)
        </td>
      </tr>
    </tbody>
  </table>

  <!-- CHƯƠNG 4 -->
  <h2 class="section-title">
    <span>PHẦN 4: PHÂN HỆ QUẢN LÝ KHO DƯỢC & VẬT TƯ (WAREHOUSE MODULE - /warehouse)</span>
    <span class="section-tag">Role: WAREHOUSE_MANAGEMENT, ADMIN</span>
  </h2>
  <div class="desc-text">Theo dõi tồn kho theo lô, hạn sử dụng, lập phiếu nhập kho MVT, phiếu xuất kho XVT, kiểm kê và xử lý tiêu hủy lô hỏng/hết hạn.</div>

  <table class="route-table">
    <thead>
      <tr>
        <th style="width: 13%;">URL Trình Duyệt</th>
        <th style="width: 20%;">Tên Màn Hình & Chức Năng</th>
        <th style="width: 18%;">Tệp Source Code Frontend</th>
        <th style="width: 9%;">Layout Cha</th>
        <th style="width: 20%;">API Backend</th>
        <th style="width: 20%;">File Backend Xử Lý</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><span class="url-chip">/warehouse</span></td>
        <td>
          <strong>Tab 1: Tổng Quan Tồn Kho</strong><br>
          3 nhóm chỉ số (Tổng giá trị, Cảnh báo sắp hết hàng, Cảnh báo cận hạn 30 ngày), bảng theo dõi lô hết hạn và nút tiêu hủy lô an toàn.
        </td>
        <td>
          <span class="src-chip">apps/web/src/features/warehouse/warehouse-overview-page.tsx</span>
        </td>
        <td><span class="badge badge-role-wh">Warehouse</span></td>
        <td>
          <span class="badge badge-get">GET</span> <span class="api-chip">/api/warehouse/overview</span><br>
          <span class="badge badge-post">POST</span> <span class="api-chip">/api/warehouse/batches/:id/dispose</span>
        </td>
        <td>
          <span class="src-chip">apps/api/src/warehouse/warehouse.controller.ts</span> (<code>overview()</code>, <code>disposeBatch()</code>)<br>
          <span class="src-chip">apps/api/src/warehouse/warehouse.service.ts</span>
        </td>
      </tr>
      <tr>
        <td><span class="url-chip">/warehouse/details</span></td>
        <td>
          <strong>Tab 2: Chi Tiết Danh Mục & Thẻ Kho</strong><br>
          Danh mục VTYT (VT-xxxx), tạo sản phẩm mới, tra cứu số lượng tồn theo từng lô/hạn dùng, xem lịch sử sử dụng theo bác sĩ và phòng khám.
        </td>
        <td>
          <span class="src-chip">apps/web/src/features/warehouse/warehouse-details-page.tsx</span>
        </td>
        <td><span class="badge badge-role-wh">Warehouse</span></td>
        <td>
          <span class="badge badge-get">GET</span> <span class="api-chip">/api/warehouse/items</span><br>
          <span class="badge badge-post">POST</span> <span class="api-chip">/api/warehouse/items</span><br>
          <span class="badge badge-get">GET</span> <span class="api-chip">/api/warehouse/usage</span><br>
          <span class="badge badge-del">DEL</span> <span class="api-chip">/api/warehouse/items/:id</span>
        </td>
        <td>
          <span class="src-chip">apps/api/src/warehouse/warehouse.controller.ts</span> (<code>items()</code>, <code>createItem()</code>, <code>usage()</code>, <code>deleteItem()</code>)<br>
          <span class="src-chip">apps/api/src/warehouse/warehouse.service.ts</span><br>
          <span class="src-chip">apps/api/src/warehouse/warehouse-domain.ts</span>
        </td>
      </tr>
      <tr>
        <td><span class="url-chip">/warehouse/transactions</span></td>
        <td>
          <strong>Tab 3: Chứng Từ Nhập / Xuất Kho</strong><br>
          Lập phiếu nhập kho MVT (chọn NCC, nhập số lô, đơn giá), lập phiếu xuất kho XVT, in phiếu kho, ghi sổ và hủy chứng từ nháp.
        </td>
        <td>
          <span class="src-chip">apps/web/src/features/warehouse/warehouse-transactions-page.tsx</span><br>
          <span class="src-chip">apps/web/src/features/warehouse/warehouse-print-view.tsx</span><br>
          <span class="src-chip">apps/web/src/features/warehouse/warehouse-excel.ts</span>
        </td>
        <td><span class="badge badge-role-wh">Warehouse</span></td>
        <td>
          <span class="badge badge-get">GET</span> <span class="api-chip">/api/warehouse/documents</span><br>
          <span class="badge badge-post">POST</span> <span class="api-chip">/api/warehouse/documents/receipts</span><br>
          <span class="badge badge-post">POST</span> <span class="api-chip">/api/warehouse/documents/issues</span><br>
          <span class="badge badge-post">POST</span> <span class="api-chip">/api/warehouse/documents/:id/post</span><br>
          <span class="badge badge-post">POST</span> <span class="api-chip">/api/warehouse/documents/:id/print</span>
        </td>
        <td>
          <span class="src-chip">apps/api/src/warehouse/warehouse.controller.ts</span> (<code>createReceipt()</code>, <code>createIssue()</code>, <code>post()</code>, <code>print()</code>)<br>
          <span class="src-chip">apps/api/src/warehouse/warehouse.service.ts</span> · <span class="src-chip">warehouse-domain.ts</span>
        </td>
      </tr>
      <tr>
        <td><span class="url-chip">/warehouse/norms</span></td>
        <td>
          <strong>Tab 4: Cài Đặt Định Mức Vật Tư</strong><br>
          Thiết lập định mức vật tư tiêu hao chuẩn cho từng dịch vụ nha khoa để bác sĩ kê đơn nhanh và kiểm soát hao hụt.
        </td>
        <td>
          <span class="src-chip">apps/web/src/features/warehouse/warehouse-norms-page.tsx</span>
        </td>
        <td><span class="badge badge-role-wh">Warehouse</span></td>
        <td>
          <span class="badge badge-get">GET</span> <span class="api-chip">/api/warehouse/service-norms</span><br>
          <span class="badge badge-put">PUT</span> <span class="api-chip">/api/warehouse/service-norms/:serviceId</span>
        </td>
        <td>
          <span class="src-chip">apps/api/src/warehouse/warehouse.controller.ts</span> (<code>getServiceNorms()</code>, <code>updateServiceNorms()</code>)<br>
          <span class="src-chip">apps/api/src/warehouse/warehouse.service.ts</span>
        </td>
      </tr>
    </tbody>
  </table>

  <!-- CHƯƠNG 5 -->
  <h2 class="section-title">
    <span>PHẦN 5: PHÂN HỆ KẾ TOÁN & TÀI CHÍNH (ACCOUNTING MODULE - /accounting)</span>
    <span class="section-tag">Role: ACCOUNTING_STAFF, ADMIN</span>
  </h2>
  <div class="desc-text">Quản trị dòng tiền thu chi, công nợ 2 chiều, hóa đơn tài chính NCC, duyệt phiếu nhập kho và kiểm soát nội bộ (khóa sổ, hoàn tiền).</div>

  <table class="route-table">
    <thead>
      <tr>
        <th style="width: 13%;">URL Trình Duyệt</th>
        <th style="width: 20%;">Tên Màn Hình & Chức Năng</th>
        <th style="width: 18%;">Tệp Source Code Frontend</th>
        <th style="width: 9%;">Layout Cha</th>
        <th style="width: 20%;">API Backend</th>
        <th style="width: 20%;">File Backend Xử Lý</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><span class="url-chip">/accounting</span></td>
        <td>
          <strong>Tab 1: Tổng Quan Tài Chính (P&L)</strong><br>
          Biểu đồ dòng tiền thu - chi, phân tích lợi nhuận gộp theo từng phòng khám/bác sĩ, chi phí hao hụt vật tư tiêu hao.
        </td>
        <td>
          <span class="src-chip">apps/web/src/features/accounting/overview-page.tsx</span>
        </td>
        <td><span class="badge badge-role-acc">Accounting</span></td>
        <td>
          <span class="badge badge-get">GET</span> <span class="api-chip">/api/accounting/overview</span><br>
          <span class="badge badge-get">GET</span> <span class="api-chip">/api/accounting/losses</span><br>
          <span class="badge badge-get">GET</span> <span class="api-chip">/api/accounting/performance-details</span>
        </td>
        <td>
          <span class="src-chip">apps/api/src/accounting/accounting.controller.ts</span> (<code>overview()</code>, <code>losses()</code>, <code>getPerformanceDetails()</code>)<br>
          <span class="src-chip">apps/api/src/accounting/accounting.service.ts</span>
        </td>
      </tr>
      <tr>
        <td><span class="url-chip">/accounting/cash</span></td>
        <td>
          <strong>Tab 2: Sổ Quỹ Thu Chi</strong><br>
          Nhật ký thu chi tiền mặt và ngân hàng theo thời gian thực; lập phiếu chi vận hành phòng khám (điện, nước, mặt bằng, tiếp khách).
        </td>
        <td>
          <span class="src-chip">apps/web/src/features/accounting/cash-page.tsx</span>
        </td>
        <td><span class="badge badge-role-acc">Accounting</span></td>
        <td>
          <span class="badge badge-get">GET</span> <span class="api-chip">/api/accounting/cash</span><br>
          <span class="badge badge-post">POST</span> <span class="api-chip">/api/accounting/expenses</span><br>
          <span class="badge badge-put">PUT</span> <span class="api-chip">/api/accounting/entries/:id/tax</span>
        </td>
        <td>
          <span class="src-chip">apps/api/src/accounting/accounting.controller.ts</span> (<code>cash()</code>, <code>createExpense()</code>, <code>confirmTax()</code>)<br>
          <span class="src-chip">apps/api/src/accounting/accounting.service.ts</span>
        </td>
      </tr>
      <tr>
        <td><span class="url-chip">/accounting/debts</span></td>
        <td>
          <strong>Tab 3: Sổ Theo Dõi Công Nợ</strong><br>
          Quản lý 2 chiều: Công nợ phải thu từ bệnh nhân (khám trước trả sau/trả góp) và Công nợ phải trả Nhà cung cấp VTYT.
        </td>
        <td>
          <span class="src-chip">apps/web/src/features/accounting/debts-page.tsx</span>
        </td>
        <td><span class="badge badge-role-acc">Accounting</span></td>
        <td>
          <span class="badge badge-get">GET</span> <span class="api-chip">/api/accounting/debts</span><br>
          <span class="badge badge-post">POST</span> <span class="api-chip">/api/accounting/debts/:id/payments</span>
        </td>
        <td>
          <span class="src-chip">apps/api/src/accounting/accounting.controller.ts</span> (<code>debts()</code>, <code>payDebt()</code>)<br>
          <span class="src-chip">apps/api/src/accounting/accounting.service.ts</span><br>
          <span class="src-chip">apps/api/src/accounting/accounting-domain.ts</span>
        </td>
      </tr>
      <tr>
        <td><span class="url-chip">/accounting/invoices</span></td>
        <td>
          <strong>Tab 4: Hóa Đơn Đầu Vào NCC</strong><br>
          Tiếp nhận hóa đơn GTGT điện tử từ nhà cung cấp vật tư; liên kết đối soát 3 bên (Hóa đơn - Phiếu nhập kho - Hợp đồng).
        </td>
        <td>
          <span class="src-chip">apps/web/src/features/accounting/invoices-page.tsx</span>
        </td>
        <td><span class="badge badge-role-acc">Accounting</span></td>
        <td>
          <span class="badge badge-get">GET</span> <span class="api-chip">/api/accounting/supplier-invoices</span><br>
          <span class="badge badge-get">GET</span> <span class="api-chip">/api/accounting/pending-stock-documents</span><br>
          <span class="badge badge-post">POST</span> <span class="api-chip">/api/accounting/supplier-invoices</span>
        </td>
        <td>
          <span class="src-chip">apps/api/src/accounting/accounting.controller.ts</span> (<code>getSupplierInvoices()</code>, <code>createInvoice()</code>)<br>
          <span class="src-chip">apps/api/src/accounting/accounting.service.ts</span>
        </td>
      </tr>
      <tr>
        <td><span class="url-chip">/accounting/warehouse-receipts</span></td>
        <td>
          <strong>Tab 5: Phê Duyệt Phiếu Nhập Kho</strong><br>
          Kiểm duyệt đơn giá và số lượng thực tế từ thủ kho gửi lên. Phê duyệt (ghi nhận tăng tồn kho và công nợ) hoặc Từ chối kèm lý do.
        </td>
        <td>
          <span class="src-chip">apps/web/src/features/accounting/warehouse-receipts-page.tsx</span>
        </td>
        <td><span class="badge badge-role-acc">Accounting</span></td>
        <td>
          <span class="badge badge-get">GET</span> <span class="api-chip">/api/accounting/warehouse-receipts</span><br>
          <span class="badge badge-post">POST</span> <span class="api-chip">/api/accounting/warehouse-receipts/:id/approve</span><br>
          <span class="badge badge-post">POST</span> <span class="api-chip">/api/accounting/warehouse-receipts/:id/reject</span>
        </td>
        <td>
          <span class="src-chip">apps/api/src/accounting/accounting.controller.ts</span> (<code>approveWarehouseReceipt()</code>, <code>rejectWarehouseReceipt()</code>)<br>
          <span class="src-chip">apps/api/src/accounting/accounting.service.ts</span>
        </td>
      </tr>
      <tr>
        <td><span class="url-chip">/accounting/controls</span></td>
        <td>
          <strong>Tab 6: Kiểm Soát Nội Bộ & Khóa Sổ</strong><br>
          Nhân viên kế toán lập biên bản kiểm kê/sai sót & đề xuất hoàn tiền; Kế toán trưởng phê duyệt hoàn tiền, đối soát và khóa sổ kỳ tháng.
        </td>
        <td>
          <span class="src-chip">apps/web/src/features/accounting/controls-page.tsx</span>
        </td>
        <td><span class="badge badge-role-acc">Accounting</span></td>
        <td>
          <span class="badge badge-get">GET</span> <span class="api-chip">/api/accounting/reconciliations</span><br>
          <span class="badge badge-post">POST</span> <span class="api-chip">/api/accounting/reconciliations</span><br>
          <span class="badge badge-get">GET</span> <span class="api-chip">/api/accounting/refunds</span><br>
          <span class="badge badge-post">POST</span> <span class="api-chip">/api/accounting/refunds/:id/approve</span><br>
          <span class="badge badge-post">POST</span> <span class="api-chip">/api/accounting/period-locks</span>
        </td>
        <td>
          <span class="src-chip">apps/api/src/accounting/accounting.controller.ts</span> (<code>createReconciliation()</code>, <code>approveRefund()</code>, <code>lockPeriod()</code>)<br>
          <span class="src-chip">apps/api/src/accounting/accounting.service.ts</span><br>
          <span class="src-chip">apps/api/src/accounting/accounting-domain.ts</span>
        </td>
      </tr>
    </tbody>
  </table>

  <!-- PAGE BREAK FOR CLEAN PRINTING -->
  <div class="page-break"></div>

  <!-- HEADER BANNER PAGE 3 -->
  <div class="header-banner">
    <div>
      <h1 class="brand-title">DentalKhoi ERP Platform</h1>
      <div class="sub-brand">DANH MỤC ÁNH XẠ TOÀN BỘ ROUTE & URL SOURCE CODE (TIẾP THEO)</div>
    </div>
    <div class="meta-box">
      <strong>Tài liệu kỹ thuật:</strong> Route.pdf · Trang 3<br>
      <strong>Nhân sự · Cổng thanh toán · Báo cáo file</strong>
    </div>
  </div>

  <!-- CHƯƠNG 6 -->
  <h2 class="section-title">
    <span>PHẦN 6: PHÂN HỆ HÀNH CHÍNH & NHÂN SỰ (PERSONNEL & HR MODULE - /hr)</span>
    <span class="section-tag">Role: HR, HR_STAFF, MANAGER, ADMIN</span>
  </h2>
  <div class="desc-text">Quản lý hồ sơ nhân sự NV-xxxx, phân quyền SoD (Segregation of Duties), xếp ca trực tuần, chấm công vân tay và duyệt tính lương thưởng.</div>

  <table class="route-table">
    <thead>
      <tr>
        <th style="width: 13%;">URL Trình Duyệt</th>
        <th style="width: 20%;">Tên Màn Hình & Chức Năng</th>
        <th style="width: 18%;">Tệp Source Code Frontend</th>
        <th style="width: 9%;">Layout Cha</th>
        <th style="width: 20%;">API Backend</th>
        <th style="width: 20%;">File Backend Xử Lý</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>
          <span class="url-chip">/hr</span><br>
          <span class="url-chip">/hr/employees</span>
        </td>
        <td>
          <strong>Hồ Sơ Nhân Sự</strong><br>
          Danh sách nhân viên (NV-xxxx), thêm mới, cập nhật hồ sơ, phân bổ phòng khám, quản lý trạng thái thử việc/chính thức/nghỉ việc.
        </td>
        <td>
          <span class="src-chip">apps/web/src/features/personnel/employees-page.tsx</span>
        </td>
        <td><span class="badge badge-role-hr">Personnel</span></td>
        <td>
          <span class="badge badge-get">GET</span> <span class="api-chip">/api/hr/overview</span><br>
          <span class="badge badge-get">GET</span> <span class="api-chip">/api/hr/employees</span><br>
          <span class="badge badge-post">POST</span> <span class="api-chip">/api/hr/employees</span><br>
          <span class="badge badge-put">PUT</span> <span class="api-chip">/api/hr/employees/:id</span>
        </td>
        <td>
          <span class="src-chip">apps/api/src/personnel/personnel.controller.ts</span> (<code>getOverview()</code>, <code>createEmployee()</code>, <code>updateEmployee()</code>)<br>
          <span class="src-chip">apps/api/src/personnel/personnel.service.ts</span>
        </td>
      </tr>
      <tr>
        <td><span class="url-chip">/hr/access</span></td>
        <td>
          <strong>Tài Khoản & Phân Quyền (SoD)</strong><br>
          Cấp tài khoản đăng nhập cho nhân viên, gán vai trò, cơ chế duyệt kép SoD (ngăn ngừa xung đột quyền như vừa thu ngân vừa thủ kho).
        </td>
        <td>
          <span class="src-chip">apps/web/src/features/personnel/access-page.tsx</span>
        </td>
        <td><span class="badge badge-role-hr">Personnel</span></td>
        <td>
          <span class="badge badge-get">GET</span> <span class="api-chip">/api/hr/users</span><br>
          <span class="badge badge-post">POST</span> <span class="api-chip">/api/hr/users</span><br>
          <span class="badge badge-get">GET</span> <span class="api-chip">/api/hr/roles</span><br>
          <span class="badge badge-post">POST</span> <span class="api-chip">/api/hr/user-roles/:id/approve</span><br>
          <span class="badge badge-post">POST</span> <span class="api-chip">/api/hr/users/:id/reset-password</span>
        </td>
        <td>
          <span class="src-chip">apps/api/src/personnel/personnel.controller.ts</span> (<code>createUserAccount()</code>, <code>approveRoleAssignment()</code>, <code>resetUserPassword()</code>)<br>
          <span class="src-chip">apps/api/src/personnel/personnel.service.ts</span><br>
          <span class="src-chip">apps/api/src/personnel/personnel-domain.ts</span>
        </td>
      </tr>
      <tr>
        <td><span class="url-chip">/hr/attendance</span></td>
        <td>
          <strong>Chấm Công & Giám Sát Giờ Làm</strong><br>
          Bảng chấm công ngày/tháng, ghi nhận Check-in/Check-out tự động, duyệt đơn giải trình đi muộn/về sớm, Khóa sổ chấm công tháng.
        </td>
        <td>
          <span class="src-chip">apps/web/src/features/personnel/attendance-page.tsx</span>
        </td>
        <td><span class="badge badge-role-hr">Personnel</span></td>
        <td>
          <span class="badge badge-get">GET</span> <span class="api-chip">/api/hr/attendance</span><br>
          <span class="badge badge-post">POST</span> <span class="api-chip">/api/hr/attendance/check-in</span><br>
          <span class="badge badge-post">POST</span> <span class="api-chip">/api/hr/attendance/check-out</span><br>
          <span class="badge badge-post">POST</span> <span class="api-chip">/api/hr/attendance/adjust</span><br>
          <span class="badge badge-post">POST</span> <span class="api-chip">/api/hr/attendance/lock</span>
        </td>
        <td>
          <span class="src-chip">apps/api/src/personnel/personnel.controller.ts</span> (<code>checkIn()</code>, <code>checkOut()</code>, <code>adjustAttendance()</code>, <code>lockAttendance()</code>)<br>
          <span class="src-chip">apps/api/src/personnel/personnel.service.ts</span>
        </td>
      </tr>
      <tr>
        <td><span class="url-chip">/hr/working-hours</span></td>
        <td>
          <strong>Cấu Hình Ca & Xếp Lịch Trực</strong><br>
          Định nghĩa khung giờ ca chuẩn (Ca sáng, Ca chiều, Ca gãy), tự động tạo lịch phân ca hàng tuần cho bác sĩ, lễ tân và điều dưỡng.
        </td>
        <td>
          <span class="src-chip">apps/web/src/features/personnel/working-hours-page.tsx</span>
        </td>
        <td><span class="badge badge-role-hr">Personnel</span></td>
        <td>
          <span class="badge badge-get">GET</span> <span class="api-chip">/api/hr/working-hours</span><br>
          <span class="badge badge-post">POST</span> <span class="api-chip">/api/hr/working-hours</span><br>
          <span class="badge badge-get">GET</span> <span class="api-chip">/api/hr/shifts</span><br>
          <span class="badge badge-post">POST</span> <span class="api-chip">/api/hr/shift-assignments/generate-weekly</span>
        </td>
        <td>
          <span class="src-chip">apps/api/src/personnel/personnel.controller.ts</span> (<code>saveWorkingHoursConfig()</code>, <code>generateWeeklyShifts()</code>)<br>
          <span class="src-chip">apps/api/src/personnel/personnel.service.ts</span>
        </td>
      </tr>
      <tr>
        <td><span class="url-chip">/hr/payroll</span></td>
        <td>
          <strong>Bảng Lương & Phiếu Lương</strong><br>
          Tính toán lương tự động dựa trên công thực tế, phụ cấp, thưởng dịch vụ 2%, trích đóng BHXH (mặc định 8% hoặc nhập tay), Thuế TNCN; duyệt và khóa lương tháng (đơn vị VNĐ).
        </td>
        <td>
          <span class="src-chip">apps/web/src/features/personnel/payroll-page.tsx</span>
        </td>
        <td><span class="badge badge-role-hr">Personnel</span></td>
        <td>
          <span class="badge badge-get">GET</span> <span class="api-chip">/api/hr/payrolls</span><br>
          <span class="badge badge-post">POST</span> <span class="api-chip">/api/hr/payrolls</span><br>
          <span class="badge badge-post">POST</span> <span class="api-chip">/api/hr/payrolls/:id/approve</span><br>
          <span class="badge badge-post">POST</span> <span class="api-chip">/api/hr/payrolls/:id/lock</span>
        </td>
        <td>
          <span class="src-chip">apps/api/src/personnel/personnel.controller.ts</span> (<code>createPayroll()</code>, <code>approvePayroll()</code>, <code>lockPayroll()</code>)<br>
          <span class="src-chip">apps/api/src/personnel/personnel.service.ts</span><br>
          <span class="src-chip">apps/api/src/personnel/personnel-domain.ts</span>
        </td>
      </tr>
      <tr>
        <td>
          <span class="url-chip">/hr/incentive</span><br>
          <span class="url-chip">/hr/incentives</span>
        </td>
        <td>
          <strong>Hoa Hồng Thủ Thuật & Doanh Số</strong><br>
          Đồng bộ doanh số từ các ca khám hoàn thành (COMPLETED), tính thưởng 2% cho Bác sĩ và 2% cho Tiếp nhận theo từng dịch vụ điều trị thực tế.
        </td>
        <td>
          <span class="src-chip">apps/web/src/features/personnel/incentive-page.tsx</span>
        </td>
        <td><span class="badge badge-role-hr">Personnel</span></td>
        <td>
          <span class="badge badge-get">GET</span> <span class="api-chip">/api/hr/incentives</span><br>
          <span class="badge badge-post">POST</span> <span class="api-chip">/api/hr/incentives/sync</span>
        </td>
        <td>
          <span class="src-chip">apps/api/src/personnel/personnel.controller.ts</span> (<code>getServiceIncentives()</code>, <code>syncIncentives()</code>)<br>
          <span class="src-chip">apps/api/src/personnel/personnel.service.ts</span>
        </td>
      </tr>
    </tbody>
  </table>

  <!-- CHƯƠNG 7 -->
  <h2 class="section-title">
    <span>PHẦN 7: DỊCH VỤ HỆ THỐNG, BÁO CÁO FILE & CỔNG THANH TOÁN (SYSTEM & INTEGRATIONS)</span>
    <span class="section-tag">API Gateway & Tích hợp</span>
  </h2>
  <div class="desc-text">Các API nền tảng cung cấp dịch vụ xuất bản tệp báo cáo PDF/Excel, kiểm tra sức khỏe hệ thống và xử lý Webhook cổng thanh toán trực tuyến.</div>

  <table class="route-table">
    <thead>
      <tr>
        <th style="width: 28%;">Endpoint API Backend</th>
        <th style="width: 12%;">Phương Thức</th>
        <th style="width: 25%;">Tên Chức Năng Dịch Vụ</th>
        <th style="width: 12%;">Bảo Mật</th>
        <th style="width: 23%;">Tệp Source Code Xử Lý</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><span class="api-chip">/api/health</span></td>
        <td><span class="badge badge-get">GET</span></td>
        <td>Kiểm tra trạng thái máy chủ API (Health Check)</td>
        <td><span class="badge badge-role-public">Public</span></td>
        <td><span class="src-chip">apps/api/src/app.controller.ts</span></td>
      </tr>
      <tr>
        <td><span class="api-chip">/api/docs</span></td>
        <td><span class="badge badge-get">GET</span></td>
        <td>Tài liệu tương tác API Swagger OpenAPI Specification</td>
        <td><span class="badge badge-role-public">Public</span></td>
        <td><span class="src-chip">apps/api/src/openapi.ts</span></td>
      </tr>
      <tr>
        <td>
          <span class="api-chip">/api/reports/save</span><br>
          <span class="api-chip">/api/reports</span><br>
          <span class="api-chip">/api/reports/:folder/:fileName</span><br>
          <span class="api-chip">/api/reports/download/:folder/:file</span>
        </td>
        <td>
          <span class="badge badge-post">POST</span><br>
          <span class="badge badge-get">GET</span>
        </td>
        <td>
          <strong>Phân Hệ Lưu Trữ & Tải Báo Cáo PDF/Excel</strong><br>
          Lưu bản in phiếu tiếp nhận, phiếu khám bệnh, phiếu kho, phiếu thu chi vào thư mục <code>Report/</code> trên ổ đĩa; kiểm tra token bảo mật chống rò rỉ bệnh án.
        </td>
        <td><span class="badge badge-role-admin">JWT Token</span></td>
        <td>
          <span class="src-chip">apps/api/src/reports/reports.controller.ts</span> (<code>saveReport()</code>, <code>listReports()</code>, <code>downloadReportFile()</code>)<br>
          <span class="src-chip">apps/api/src/reports/reports.service.ts</span>
        </td>
      </tr>
      <tr>
        <td>
          <span class="api-chip">/api/payments/momo/ipn</span><br>
          <span class="api-chip">/api/payments/momo/return</span><br>
          <span class="api-chip">/api/payments/momo/:orderId/status</span>
        </td>
        <td>
          <span class="badge badge-post">POST</span><br>
          <span class="badge badge-get">GET</span>
        </td>
        <td>
          <strong>Tích Hợp Cổng Thanh Toán MoMo</strong><br>
          Nhận Webhook IPN từ MoMo, xác minh chữ ký HMAC-SHA256, chuyển hướng trang hoàn tất thanh toán về quầy Lễ tân.
        </td>
        <td><span class="badge badge-role-public">HMAC Sign</span></td>
        <td>
          <span class="src-chip">apps/api/src/payments/payments.controller.ts</span> (<code>receiveIpn()</code>, <code>getStatus()</code>)<br>
          <span class="src-chip">apps/api/src/payments/payments.service.ts</span><br>
          <span class="src-chip">apps/api/src/payments/momo.gateway.ts</span> · <span class="src-chip">momo-signature.ts</span>
        </td>
      </tr>
      <tr>
        <td>
          <span class="api-chip">/api/payments/vnpay/ipn</span><br>
          <span class="api-chip">/api/payments/vnpay/return</span><br>
          <span class="api-chip">/api/payments/vnpay/:orderId/status</span>
        </td>
        <td>
          <span class="badge badge-get">GET / POST</span><br>
          <span class="badge badge-get">GET</span>
        </td>
        <td>
          <strong>Tích Hợp Cổng Thanh Toán VNPAY Sandbox</strong><br>
          Nhận IPN đối soát 3 chiều, kiểm tra mã băm bảo mật HMAC-SHA512, cập nhật trạng thái phiếu thu sang PAID.
        </td>
        <td><span class="badge badge-role-public">HMAC-SHA512</span></td>
        <td>
          <span class="src-chip">apps/api/src/payments/payments.controller.ts</span> (<code>receiveVnpayIpnGet()</code>, <code>receiveVnpayIpnPost()</code>)<br>
          <span class="src-chip">apps/api/src/payments/vnpay.gateway.ts</span> · <span class="src-chip">vnpay-signature.ts</span> · <span class="src-chip">payment.repository.ts</span>
        </td>
      </tr>
      <tr>
        <td>
          <span class="api-chip">/api/ai-assistant/knowledge</span><br>
          <span class="api-chip">/api/ai-assistant/sync-training</span>
        </td>
        <td>
          <span class="badge badge-post">POST</span>
        </td>
        <td>
          <strong>Quản Trị Tri Thức &amp; Đồng Bộ Bảng Giá</strong><br>
          Thêm bộ câu hỏi - câu trả lời nha khoa mới và đồng bộ bảng giá dịch vụ thời gian thực.
        </td>
        <td><span class="badge badge-role-admin">JWT Token</span></td>
        <td>
          <span class="src-chip">apps/api/src/ai-assistant/ai-assistant.controller.ts</span><br>
          <span class="src-chip">apps/api/src/ai-assistant/ai-assistant.service.ts</span>
        </td>
      </tr>
      <tr>
        <td>
          <span class="api-chip">JWT / Bcrypt / Guards</span><br>
          <span class="api-chip">HMAC-SHA256 &amp; SHA512</span><br>
          <span class="api-chip">Helmet / Throttler / Pipe</span>
        </td>
        <td>
          <span class="badge badge-post">CORE</span>
        </td>
        <td>
          <strong>Bảo Mật, Băm Mật Khẩu &amp; Ký Số Giao Dịch</strong><br>
          Xác thực JWT Bearer, băm mật khẩu bcrypt (cost 12), ký &amp; đối soát HMAC (<code>timingSafeEqual</code>), chống Path Traversal (<code>../</code>), Helmet, Rate Limit &amp; ValidationPipe whitelist.
        </td>
        <td><span class="badge badge-role-admin">Security</span></td>
        <td>
          <span class="src-chip">apps/api/src/auth/jwt-auth.guard.ts</span> (<code>canActivate()</code>)<br>
          <span class="src-chip">apps/api/src/auth/password-hasher.ts</span> (<code>BcryptPasswordHasher</code>)<br>
          <span class="src-chip">apps/api/src/payments/momo-signature.ts</span> (<code>createMomoRequestSignature()</code>, <code>verifyMomoResultSignature()</code>)<br>
          <span class="src-chip">apps/api/src/payments/vnpay-signature.ts</span> (<code>createVnpaySignature()</code>, <code>verifyVnpaySignature()</code>)<br>
          <span class="src-chip">apps/api/src/app.setup.ts</span> (<code>configureApp()</code>) · <span class="src-chip">reports.service.ts</span> (<code>saveReport()</code>)
        </td>
      </tr>
    </tbody>
  </table>

  <!-- FOOTER SIGNATURE -->
  <div class="footer-note">
    <div>DentalKhoi ERP Platform · Hệ thống Quản trị Phòng khám Nha khoa Toàn diện (DentalCare v0.18)</div>
    <div>TP. Hồ Chí Minh, ngày 22 tháng 12 năm 2026 · Nhóm Phát Triển Công Nghệ Số DentalKhoi</div>
  </div>

</body>
</html>
`;

async function main() {
  console.log('Writing temporary HTML specification file...');
  fs.writeFileSync(TEMP_HTML_PATH, htmlContent, 'utf-8');

  console.log(`Using Chromium browser engine at: ${CHROME_PATH}`);
  console.log(`Generating PDF to: ${PDF_OUTPUT_PATH}...`);

  // Execute headless browser to render PDF
  const cmd = `"${CHROME_PATH}" --headless --disable-gpu --run-all-compositor-stages-before-draw --print-to-pdf="${PDF_OUTPUT_PATH}" --no-pdf-header-footer "${TEMP_HTML_PATH}"`;
  
  try {
    execSync(cmd, { stdio: 'pipe' });
    if (fs.existsSync(PDF_OUTPUT_PATH)) {
      const stats = fs.statSync(PDF_OUTPUT_PATH);
      console.log(`SUCCESS: Route specification PDF created at: ${PDF_OUTPUT_PATH} (${stats.size} bytes)`);
    } else {
      throw new Error('PDF file was not created by Chrome headless.');
    }
  } catch (err) {
    console.error('Error during PDF conversion:', err);
    process.exit(1);
  } finally {
    if (fs.existsSync(TEMP_HTML_PATH)) {
      fs.unlinkSync(TEMP_HTML_PATH);
    }
  }
}

main();
