/**
 * DentalKhoi ERP - Comprehensive Operation Manual & Source Code Mapping PDF Generator
 * Outputs: Document/Huong_Dan_Thao_Tac_Va_Ma_Nguon.pdf
 * Includes: Frontend UI, Backend Controllers/Services, API Routes, and PRISMA DATABASE TABLES
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const CHROME_PATH = fs.existsSync('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe')
  ? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
  : 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';

const OUTPUT_DIR = path.resolve('Document', 'User guide');
const PDF_OUTPUT_PATH = path.join(OUTPUT_DIR, 'Huong_Dan_Thao_Tac_Va_Ma_Nguon.pdf');
const TEMP_HTML_PATH = path.resolve('temp_manual_spec.html');

if (!fs.existsSync(OUTPUT_DIR)) {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
}

const htmlContent = `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8">
  <title>DentalKhoi ERP - Hướng Dẫn Thao Tác Chi Tiết & Ánh Xạ Mã Nguồn, Cơ Sở Dữ Liệu</title>
  <style>
    @page {
      size: A4 portrait;
      margin: 16mm 14mm 18mm 14mm;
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
      line-height: 1.5;
      font-size: 9.5pt;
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
      padding: 30px 20px 20px 20px;
      border: 3px double #4338ca;
      border-radius: 8px;
    }

    .cover-header {
      border-bottom: 2px solid #e2e8f0;
      padding-bottom: 20px;
    }

    .brand-tag {
      display: inline-block;
      font-size: 9pt;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 2px;
      color: #4f46e5;
      background: #eef2ff;
      padding: 4px 12px;
      border-radius: 999px;
      margin-bottom: 12px;
    }

    .cover-title {
      font-size: 22pt;
      font-weight: 900;
      color: #0f172a;
      line-height: 1.25;
      margin-bottom: 10px;
      text-transform: uppercase;
    }

    .cover-subtitle {
      font-size: 11pt;
      color: #475569;
      font-weight: 500;
      line-height: 1.5;
    }

    .cover-meta {
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 8px;
      padding: 16px;
      margin: 25px 0;
    }

    .meta-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
      font-size: 8.5pt;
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
      padding-top: 15px;
      display: flex;
      justify-content: space-between;
      font-size: 8.5pt;
      color: #64748b;
    }

    /* Headings */
    h1.chapter-title {
      font-size: 15pt;
      font-weight: 900;
      color: #1e1b4b;
      background: linear-gradient(90deg, #e0e7ff 0%, #f8fafc 100%);
      padding: 9px 14px;
      border-left: 6px solid #4338ca;
      border-radius: 4px;
      margin: 26px 0 14px 0;
      page-break-before: always;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    h1.chapter-title:first-of-type {
      page-break-before: avoid;
    }

    h2.section-title {
      font-size: 11.5pt;
      font-weight: 800;
      color: #1e293b;
      margin: 18px 0 10px 0;
      padding-bottom: 4px;
      border-bottom: 1.5px solid #cbd5e1;
      display: flex;
      align-items: center;
      gap: 8px;
    }

    /* Cards & Components */
    .func-card {
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-radius: 8px;
      margin-bottom: 20px;
      page-break-inside: avoid;
      box-shadow: 0 1px 3px rgba(0,0,0,0.03);
    }

    .func-header {
      background: #f8fafc;
      padding: 10px 14px;
      border-bottom: 1px solid #e2e8f0;
      border-top-left-radius: 7px;
      border-top-right-radius: 7px;
    }

    .func-name {
      font-size: 10.5pt;
      font-weight: 800;
      color: #0f172a;
    }

    .func-meta-bar {
      display: flex;
      flex-wrap: wrap;
      gap: 14px;
      margin-top: 5px;
      font-size: 8pt;
    }

    .meta-tag {
      display: inline-flex;
      align-items: center;
      gap: 4px;
    }

    .tag-label {
      font-weight: 700;
      color: #64748b;
    }

    .tag-val {
      font-weight: 600;
      color: #0f172a;
    }

    .url-val {
      font-family: 'Consolas', 'Courier New', monospace;
      color: #4338ca;
      font-weight: 700;
      background: #eef2ff;
      padding: 1px 6px;
      border-radius: 4px;
    }

    .func-body {
      padding: 12px 14px;
    }

    .step-box {
      margin-bottom: 12px;
    }

    .step-box-title {
      font-size: 8.5pt;
      font-weight: 800;
      color: #334155;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      margin-bottom: 5px;
    }

    ol.step-list {
      padding-left: 18px;
      font-size: 9pt;
    }

    ol.step-list li {
      margin-bottom: 5px;
      color: #334155;
    }

    ol.step-list li strong {
      color: #0f172a;
    }

    /* Source Code & Database Mapping Box */
    .code-box {
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 6px;
      padding: 10px 12px;
      margin-top: 8px;
    }

    .code-box-title {
      font-size: 8pt;
      font-weight: 800;
      text-transform: uppercase;
      color: #475569;
      letter-spacing: 0.5px;
      margin-bottom: 6px;
      display: flex;
      align-items: center;
      gap: 6px;
    }

    .code-row {
      display: flex;
      font-size: 8.5pt;
      margin-bottom: 4px;
      align-items: baseline;
    }

    .code-row:last-child {
      margin-bottom: 0;
    }

    .code-label {
      width: 145px;
      flex-shrink: 0;
      font-weight: 700;
      color: #475569;
    }

    .code-path {
      font-family: 'Consolas', monospace;
      color: #0f172a;
      word-break: break-all;
    }

    .code-badge-fe {
      background: #dbeafe;
      color: #1e40af;
      padding: 1px 5px;
      border-radius: 3px;
      font-size: 7pt;
      font-weight: 700;
      margin-right: 5px;
    }

    .code-badge-be {
      background: #dcfce7;
      color: #15803d;
      padding: 1px 5px;
      border-radius: 3px;
      font-size: 7pt;
      font-weight: 700;
      margin-right: 5px;
    }

    .code-badge-api {
      background: #fef3c7;
      color: #b45309;
      padding: 1px 5px;
      border-radius: 3px;
      font-size: 7pt;
      font-weight: 700;
      margin-right: 5px;
    }

    .code-badge-db {
      background: #f3e8ff;
      color: #7e22ce;
      padding: 1px 5px;
      border-radius: 3px;
      font-size: 7pt;
      font-weight: 700;
      margin-right: 5px;
    }

    .api-method {
      display: inline-block;
      font-weight: 800;
      font-size: 7pt;
      padding: 1px 4px;
      border-radius: 3px;
      margin-right: 4px;
    }

    .api-get { background: #e0f2fe; color: #0369a1; }
    .api-post { background: #dcfce7; color: #15803d; }
    .api-put { background: #fef3c7; color: #b45309; }
    .api-delete { background: #fee2e2; color: #b91c1c; }

    /* Tables */
    table.data-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 8pt;
      margin: 12px 0;
    }

    table.data-table thead {
      display: table-header-group;
    }

    table.data-table tr {
      page-break-inside: avoid;
    }

    table.data-table th, table.data-table td {
      border: 1px solid #cbd5e1;
      padding: 5px 7px;
      text-align: left;
      vertical-align: middle;
      word-break: break-word;
    }

    table.data-table th {
      background: #f1f5f9;
      font-weight: 700;
      color: #334155;
    }

    code {
      font-family: 'Consolas', monospace;
      font-size: 8pt;
      background: #f1f5f9;
      padding: 1px 4px;
      border-radius: 3px;
      color: #334155;
    }

    .note-box {
      background: #eff6ff;
      border-left: 4px solid #3b82f6;
      padding: 8px 12px;
      border-radius: 4px;
      font-size: 8.5pt;
      color: #1e40af;
      margin-top: 8px;
    }

    .warning-box {
      background: #fef2f2;
      border-left: 4px solid #ef4444;
      padding: 8px 12px;
      border-radius: 4px;
      font-size: 8.5pt;
      color: #991b1b;
      margin-top: 8px;
    }
  </style>
</head>
<body>

  <!-- COVER PAGE -->
  <div class="cover">
    <div class="cover-header">
      <div class="brand-tag">DentalKhoi ERP System · Graduation Project</div>
      <h1 class="cover-title">TÀI LIỆU HƯỚNG DẪN THAO TÁC CHI TIẾT & BẢN ĐỒ MÃ NGUỒN, CƠ SỞ DỮ LIỆU</h1>
      <p class="cover-subtitle">Cẩm nang vận hành quy trình khám chữa bệnh, kho dược vật tư, kế toán quản trị, nhân sự tiền lương và tra cứu chuẩn xác mã nguồn Frontend / Backend / Bảng Database Prisma.</p>
    </div>

    <div class="cover-meta">
      <div class="meta-grid">
        <div class="meta-item">
          <strong>Hệ thống / Dự án</strong>
          DentalKhoi Clinic Management Platform (ERP Nha Khoa Toàn Diện)
        </div>
        <div class="meta-item">
          <strong>Kiến trúc hệ thống</strong>
          Monorepo Fullstack (Vite React Tailwind + NestJS Prisma SQL Server + Ollama Qwen2.5)
        </div>
        <div class="meta-item">
          <strong>Phạm vi tài liệu</strong>
          6 Phân hệ: Tiếp nhận, Bác sĩ, Kho dược, Kế toán, Nhân sự & Cổng bệnh nhân AI
        </div>
        <div class="meta-item">
          <strong>Môi trường vận hành</strong>
          Frontend: http://localhost:5173/ · Backend API: http://localhost:3000/
        </div>
        <div class="meta-item">
          <strong>Tài khoản thử nghiệm</strong>
          admin, hr, reception, doctor-minh, warehouse, accountant-lead, accountant (Mật khẩu: Dental@123)
        </div>
        <div class="meta-item">
          <strong>Cơ sở dữ liệu</strong>
          Microsoft SQL Server · ORM: Prisma Client (Schema: apps/api/prisma/schema.prisma)
        </div>
      </div>
    </div>

    <div class="cover-footer">
      <span>DentalKhoi ERP © 2026 - Bản quyền thuộc đồ án tốt nghiệp quản trị phòng khám</span>
      <span>Tài liệu lưu hành nội bộ</span>
    </div>
  </div>

  <!-- BẢNG TÀI KHOẢN MẪU & TỔNG QUAN -->
  <h1 class="chapter-title">MỤC LỤC & MA TRẬN PHÂN QUYỀN VẬN HÀNH</h1>
  <p style="margin-bottom: 12px; font-size: 8.5pt; color: #475569;">Bảng thông tin các tài khoản mẫu định danh từng bộ phận để thử nghiệm toàn trình quy trình liên phòng ban:</p>

  <table class="data-table">
    <thead>
      <tr>
        <th style="width: 17%;">Bộ phận / Vai trò</th>
        <th style="width: 14%;">Tài khoản</th>
        <th style="width: 13%;">Mật khẩu</th>
        <th style="width: 22%;">Phân hệ phụ trách</th>
        <th>Nhiệm vụ trọng tâm</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>Quản trị hệ thống</strong></td>
        <td><code>admin</code></td>
        <td><code>Dental@123</code></td>
        <td>Toàn hệ thống (Super Admin)</td>
        <td>Quản trị nhân sự, cấp tài khoản, phân quyền SoD, cấu hình giờ làm viện.</td>
      </tr>
      <tr>
        <td><strong>Lễ tân / Tiếp đón</strong></td>
        <td><code>reception</code></td>
        <td><code>Dental@123</code></td>
        <td>Tiếp nhận & Điều phối (<code>/reception</code>)</td>
        <td>Đón tiếp bệnh nhân, lập hồ sơ MBN, phiếu TNK, thu tạm ứng, in STT và chuyển bác sĩ.</td>
      </tr>
      <tr>
        <td><strong>Bác sĩ lâm sàng</strong></td>
        <td><code>doctor-minh</code><br><code>doctor-mai</code></td>
        <td><code>Dental@123</code></td>
        <td>Phân hệ Bác sĩ (<code>/doctor</code>)</td>
        <td>Gọi STT, khám lâm sàng, kê VTYT tiêu hao, ghi tóm tắt kết quả, in phiếu kết quả và ghi sổ.</td>
      </tr>
      <tr>
        <td><strong>Quản lý kho</strong></td>
        <td><code>warehouse</code></td>
        <td><code>Dental@123</code></td>
        <td>Kho Dược & VTYT (<code>/warehouse</code>)</td>
        <td>Theo dõi tồn kho theo lô (FEFO), lập phiếu Nhập MVT, phiếu Xuất XVT, hủy lô hết hạn.</td>
      </tr>
      <tr>
        <td><strong>Kế toán trưởng</strong></td>
        <td><code>accountant-lead</code></td>
        <td><code>Dental@123</code></td>
        <td>Kế toán quản trị (<code>/accounting</code>)</td>
        <td>Phê duyệt phiếu Nhập kho MVT của Thủ kho, khóa sổ kỳ kế toán, kiểm soát dòng tiền.</td>
      </tr>
      <tr>
        <td><strong>Kế toán tổng hợp</strong></td>
        <td><code>accountant</code></td>
        <td><code>Dental@123</code></td>
        <td>Kế toán & Thu chi (<code>/accounting</code>)</td>
        <td>Quản lý sổ quỹ thu chi, công nợ nhà cung cấp, chi trả nợ NCC, hóa đơn GTGT.</td>
      </tr>
      <tr>
        <td><strong>Khách hàng / Bệnh nhân</strong></td>
        <td><em>Không cần đăng nhập</em></td>
        <td>—</td>
        <td>Cổng Bệnh nhân (<code>/booking</code>)</td>
        <td>Tự đặt lịch khám 24/7, hỏi đáp tư vấn bệnh lý với Trợ lý AI Qwen2.5.</td>
      </tr>
    </tbody>
  </table>

  <!-- PHẦN I: TIẾP NHẬN & ĐIỀU PHỐI (LỄ TÂN) -->
  <h1 class="chapter-title">PHẦN I: BỘ PHẬN TIẾP NHẬN & ĐIỀU PHỐI (LỄ TÂN - RECEPTION)</h1>

  <!-- CN 1.1 -->
  <div class="func-card">
    <div class="func-header">
      <div class="func-name">1. Quản Lý & Tạo Mới Hồ Sơ Bệnh Nhân (MBN)</div>
      <div class="func-meta-bar">
        <span class="meta-tag"><span class="tag-label">URL Local:</span> <span class="url-val">http://localhost:5173/reception/patients</span></span>
        <span class="meta-tag"><span class="tag-label">Vai trò:</span> <span class="tag-val">Lễ tân (reception)</span></span>
        <span class="meta-tag"><span class="tag-label">Mục đích:</span> <span class="tag-val">Đăng ký hồ sơ bệnh nhân mới hoặc tra cứu lịch sử khám cũ</span></span>
      </div>
    </div>
    <div class="func-body">
      <div class="step-box">
        <div class="step-box-title">Hướng dẫn thao tác chi tiết từng bước:</div>
        <ol class="step-list">
          <li><strong>Mở màn hình:</strong> Đăng nhập với tài khoản <code>reception</code>, chọn menu <strong>"Bệnh nhân"</strong> trên thanh điều hướng.</li>
          <li><strong>Điền thông tin:</strong> Tại cột "Thông tin bệnh nhân" bên trái, nhập các trường bắt buộc:
            Họ và tên bệnh nhân, Số điện thoại (10 chữ số), Số CCCD (12 chữ số hợp lệ), Giới tính, Ngày sinh (chọn lịch định dạng <code>dd/MM/yyyy</code>) và Địa chỉ thường trú.
          </li>
          <li><strong>Lưu hồ sơ:</strong> Nhấn nút <strong>"Lưu hồ sơ bệnh nhân"</strong>. Hệ thống tự động sinh mã hồ sơ y tế duy nhất theo định dạng <code>MBN{YYYYMMDD}/{STT}</code> (Ví dụ: <code>MBN20261121/0001</code>).</li>
          <li><strong>Tra cứu & Lọc:</strong> Sử dụng ô tìm kiếm ở góc phải danh sách để lọc nhanh bệnh nhân theo Tên, Số điện thoại hoặc CCCD.</li>
        </ol>
      </div>

      <div class="code-box">
        <div class="code-box-title">Ánh xạ mã nguồn & Cơ sở dữ liệu:</div>
        <div class="code-row">
          <span class="code-label"><span class="code-badge-fe">Frontend UI</span> Component:</span>
          <span class="code-path">apps/web/src/features/reception/patients-page.tsx</span>
        </div>
        <div class="code-row">
          <span class="code-label"><span class="code-badge-fe">Frontend UI</span> State/Context:</span>
          <span class="code-path">apps/web/src/features/reception/reception-context.tsx</span>
        </div>
        <div class="code-row">
          <span class="code-label"><span class="code-badge-be">Backend BE</span> Controller:</span>
          <span class="code-path">apps/api/src/reception/reception.controller.ts (Phương thức getPatients, createPatient)</span>
        </div>
        <div class="code-row">
          <span class="code-label"><span class="code-badge-be">Backend BE</span> Service:</span>
          <span class="code-path">apps/api/src/reception/reception.service.ts</span>
        </div>
        <div class="code-row">
          <span class="code-label"><span class="code-badge-api">API Route</span> Endpoint:</span>
          <span class="code-path"><span class="api-method api-post">POST</span>/api/reception/patients &nbsp;|&nbsp; <span class="api-method api-get">GET</span>/api/reception/patients</span>
        </div>
        <div class="code-row">
          <span class="code-label"><span class="code-badge-db">Database</span> Bảng Database:</span>
          <span class="code-path"><strong>Patient</strong> (Lưu thông tin định danh, CCCD, ngày sinh, SĐT, giới tính, địa chỉ); <em>PatientDeleted</em> (Lưu vết xóa mềm)</span>
        </div>
      </div>
    </div>
  </div>

  <!-- CN 1.2 -->
  <div class="func-card">
    <div class="func-header">
      <div class="func-name">2. Lập Phiếu Tiếp Nhận Khám & Phân Loại Ưu Tiên (TNK)</div>
      <div class="func-meta-bar">
        <span class="meta-tag"><span class="tag-label">URL Local:</span> <span class="url-val">http://localhost:5173/reception/intakes/new</span></span>
        <span class="meta-tag"><span class="tag-label">Vai trò:</span> <span class="tag-val">Lễ tân (reception)</span></span>
        <span class="meta-tag"><span class="tag-label">Mục đích:</span> <span class="tag-val">Khởi tạo ca tiếp đón, phân loại mức độ khẩn cấp y khoa</span></span>
      </div>
    </div>
    <div class="func-body">
      <div class="step-box">
        <div class="step-box-title">Hướng dẫn thao tác chi tiết từng bước:</div>
        <ol class="step-list">
          <li><strong>Mở màn hình:</strong> Nhấp vào tab <strong>"Tạo phiếu tiếp nhận"</strong>.</li>
          <li><strong>Chọn bệnh nhân:</strong> Tìm kiếm và chọn bệnh nhân đã có hồ sơ từ dropdown hoặc danh sách gợi ý.</li>
          <li><strong>Phân loại khám:</strong>
            - Chọn <strong>Thường</strong>: Khám theo quy trình xếp số tiêu chuẩn.
            - Chọn <strong>Ưu tiên</strong>: Bắt buộc nhập <em>"Lý do ưu tiên"</em> (Người già &gt; 70 tuổi, trẻ em &lt; 6 tuổi, phụ nữ mang thai, ca đau răng cấp tính).
          </li>
          <li><strong>Ghi nhận triệu chứng ban đầu:</strong> Nhập mô tả triệu chứng bệnh nhân cung cấp (Ví dụ: <em>"Răng hàm dưới đau buốt khi ăn nhai, sưng nhẹ nướu"</em>).</li>
          <li><strong>Xác nhận:</strong> Nhấn <strong>"Tạo phiếu tiếp nhận"</strong>. Phiếu sinh mã <code>TNK{YYYYMMDD}/{STT}</code> và tự động chuyển sang bước chọn dịch vụ.</li>
        </ol>
      </div>

      <div class="code-box">
        <div class="code-box-title">Ánh xạ mã nguồn & Cơ sở dữ liệu:</div>
        <div class="code-row">
          <span class="code-label"><span class="code-badge-fe">Frontend UI</span> Component:</span>
          <span class="code-path">apps/web/src/features/reception/new-intake-page.tsx</span>
        </div>
        <div class="code-row">
          <span class="code-label"><span class="code-badge-be">Backend BE</span> Controller:</span>
          <span class="code-path">apps/api/src/reception/reception.controller.ts (Phương thức createIntake)</span>
        </div>
        <div class="code-row">
          <span class="code-label"><span class="code-badge-be">Backend BE</span> Service:</span>
          <span class="code-path">apps/api/src/reception/reception.service.ts (createIntake)</span>
        </div>
        <div class="code-row">
          <span class="code-label"><span class="code-badge-api">API Route</span> Endpoint:</span>
          <span class="code-path"><span class="api-method api-post">POST</span>/api/reception/intakes</span>
        </div>
        <div class="code-row">
          <span class="code-label"><span class="code-badge-db">Database</span> Bảng Database:</span>
          <span class="code-path"><strong>Intake</strong> (Lưu mã phiếu TNK, triệu chứng, mức ưu tiên, lý do ưu tiên, trạng thái); <em>IntakeAuditLog</em> (Nhật ký kiểm toán tiếp nhận)</span>
        </div>
      </div>
    </div>
  </div>

  <!-- CN 1.3 -->
  <div class="func-card">
    <div class="func-header">
      <div class="func-name">3. Chọn Dịch Vụ, Điều Phối Bác Sĩ & Phòng Khám</div>
      <div class="func-meta-bar">
        <span class="meta-tag"><span class="tag-label">URL Local:</span> <span class="url-val">http://localhost:5173/reception/services</span></span>
        <span class="meta-tag"><span class="tag-label">Vai trò:</span> <span class="tag-val">Lễ tân (reception)</span></span>
        <span class="meta-tag"><span class="tag-label">Mục đích:</span> <span class="tag-val">Chỉ định dịch vụ lâm sàng và phân bổ vào phòng khám đang có bác sĩ trực</span></span>
      </div>
    </div>
    <div class="func-body">
      <div class="step-box">
        <div class="step-box-title">Hướng dẫn thao tác chi tiết từng bước:</div>
        <ol class="step-list">
          <li><strong>Chọn phiếu:</strong> Tại dropdown "Phiếu đang thao tác", chọn mã TNK vừa tạo.</li>
          <li><strong>Tích chọn dịch vụ:</strong> Chọn một hoặc nhiều dịch vụ theo yêu cầu (Cạo vôi răng, Trám Composite, Nhổ răng khôn, Khám tổng quát...). Nhập số lượng tương ứng.</li>
          <li><strong>Điều phối chuyên môn:</strong>
            - Chọn Bác sĩ phụ trách: Hệ thống chỉ hiển thị bác sĩ có lịch trực trong ngày.
            - Chọn Phòng khám: Gán phòng tương ứng (Phòng 01, Phòng 02...).
          </li>
          <li><strong>Lưu cấu hình:</strong> Nhấn nút <strong>"Lưu dịch vụ & điều phối"</strong>. Hệ thống tính tổng tiền dự kiến và chuyển phiếu sang trạng thái sẵn sàng thu tiền.</li>
        </ol>
      </div>

      <div class="code-box">
        <div class="code-box-title">Ánh xạ mã nguồn & Cơ sở dữ liệu:</div>
        <div class="code-row">
          <span class="code-label"><span class="code-badge-fe">Frontend UI</span> Component:</span>
          <span class="code-path">apps/web/src/features/reception/services-page.tsx</span>
        </div>
        <div class="code-row">
          <span class="code-label"><span class="code-badge-be">Backend BE</span> Controller:</span>
          <span class="code-path">apps/api/src/reception/reception.controller.ts (Phương thức updateIntakeServices)</span>
        </div>
        <div class="code-row">
          <span class="code-label"><span class="code-badge-be">Backend BE</span> Service:</span>
          <span class="code-path">apps/api/src/reception/reception.service.ts</span>
        </div>
        <div class="code-row">
          <span class="code-label"><span class="code-badge-api">API Route</span> Endpoint:</span>
          <span class="code-path"><span class="api-method api-put">PUT</span>/api/reception/intakes/:code/services</span>
        </div>
        <div class="code-row">
          <span class="code-label"><span class="code-badge-db">Database</span> Bảng Database:</span>
          <span class="code-path"><strong>IntakeService</strong> (Dịch vụ chọn, đơn giá, số lượng, thành tiền); <strong>DentalService</strong>; <strong>ServiceSupplyNorm</strong> (Định mức VTTH tự động theo dịch vụ); <strong>ClinicRoom</strong>; <strong>User</strong> (Bác sĩ trực)</span>
        </div>
      </div>
    </div>
  </div>

  <!-- CN 1.4 -->
  <div class="func-card">
    <div class="func-header">
      <div class="func-name">4. Tạm Ứng Viện Phí & Cổng Thanh Toán Trực Tuyến (Tiền Mặt / VNPAY / MoMo)</div>
      <div class="func-meta-bar">
        <span class="meta-tag"><span class="tag-label">URL Local:</span> <span class="url-val">http://localhost:5173/reception/payment</span></span>
        <span class="meta-tag"><span class="tag-label">Vai trò:</span> <span class="tag-val">Lễ tân (reception)</span></span>
        <span class="meta-tag"><span class="tag-label">Mục đích:</span> <span class="tag-val">Thu tiền tạm ứng trước khi vào khám, tích hợp đa cổng thanh toán QR</span></span>
      </div>
    </div>
    <div class="func-body">
      <div class="step-box">
        <div class="step-box-title">Hướng dẫn thao tác chi tiết từng bước:</div>
        <ol class="step-list">
          <li><strong>Chọn phiếu:</strong> Chọn phiếu cần thanh toán, hệ thống hiển thị bảng kê chi tiết viện phí.</li>
          <li><strong>Lựa chọn phương thức thanh toán:</strong>
            - <strong>Tiền mặt:</strong> Nhập số tiền nhận từ bệnh nhân, hệ thống tự động tính tiền thừa trả lại. Nhấn <strong>"Xác nhận thu tiền mặt"</strong>.
            - <strong>Cổng VNPAY QR:</strong> Nhấn "Tạo mã QR VNPAY". Mã QR thanh toán sinh động từ VNPAY Sandbox hiển thị lên màn hình. Bệnh nhân dùng App ngân hàng quét mã. Webhook tự động cập nhật trạng thái đã thu tiền ngay khi giao dịch thành công.
            - <strong>Cổng MoMo QR:</strong> Tương tự, nhấn "Tạo mã QR MoMo" để quét qua ứng dụng ví điện tử MoMo.
          </li>
          <li><strong>Kết quả:</strong> Phiếu chuyển sang trạng thái <code>PAID</code> (Đã thanh toán) và kích hoạt cấp số thứ tự khám (STT).</li>
        </ol>
      </div>

      <div class="code-box">
        <div class="code-box-title">Ánh xạ mã nguồn & Cơ sở dữ liệu:</div>
        <div class="code-row">
          <span class="code-label"><span class="code-badge-fe">Frontend UI</span> Component:</span>
          <span class="code-path">apps/web/src/features/reception/payment-page.tsx</span>
        </div>
        <div class="code-row">
          <span class="code-label"><span class="code-badge-be">Backend BE</span> Controller:</span>
          <span class="code-path">apps/api/src/reception/reception.controller.ts (payCash) & apps/api/src/payments/payments.controller.ts</span>
        </div>
        <div class="code-row">
          <span class="code-label"><span class="code-badge-be">Backend BE</span> Service:</span>
          <span class="code-path">apps/api/src/payments/payments.service.ts (createVnpayUrl, createMomoPayment, verifyIpn)</span>
        </div>
        <div class="code-row">
          <span class="code-label"><span class="code-badge-api">API Route</span> Endpoint:</span>
          <span class="code-path"><span class="api-method api-post">POST</span>/api/reception/intakes/:code/pay-cash &nbsp;|&nbsp; <span class="api-method api-post">POST</span>/api/payments/vnpay</span>
        </div>
        <div class="code-row">
          <span class="code-label"><span class="code-badge-db">Database</span> Bảng Database:</span>
          <span class="code-path"><strong>Payment</strong> (Mã giao dịch, số tiền, hình thức CASH/VNPAY/MOMO, trạng thái, thời gian thanh toán); <em>PaymentDeleted</em></span>
        </div>
      </div>
    </div>
  </div>

  <!-- CN 1.5, 1.6, 1.7 -->
  <div class="func-card">
    <div class="func-header">
      <div class="func-name">5. Cấp Số Thứ Tự (STT), In Phiếu Tiếp Nhận (A5) & Chuyển Bác Sĩ</div>
      <div class="func-meta-bar">
        <span class="meta-tag"><span class="tag-label">URL Local:</span> <span class="url-val">/reception/receipt & /reception/transfer</span></span>
        <span class="meta-tag"><span class="tag-label">Vai trò:</span> <span class="tag-val">Lễ tân (reception)</span></span>
        <span class="meta-tag"><span class="tag-label">Mục đích:</span> <span class="tag-val">In phiếu A5 giao bệnh nhân và đẩy ca bệnh vào hàng đợi của Bác sĩ</span></span>
      </div>
    </div>
    <div class="func-body">
      <div class="step-box">
        <div class="step-box-title">Hướng dẫn thao tác chi tiết từng bước:</div>
        <ol class="step-list">
          <li><strong>In Phiếu Tiếp Nhận (A5):</strong> Tại tab "Hàng chờ & phiếu có STT" (<code>/reception/receipt</code>), chọn phiếu. Hệ thống cấp STT tự động (VD: STT <code>0001</code>). Bấm <strong>"In Phiếu Tiếp Nhận"</strong> (hoặc Ctrl + P). Phiếu in A5 hiển thị mã vạch, họ tên, dịch vụ, phòng khám, bác sĩ phụ trách và chữ ký bàn giao.</li>
          <li><strong>Xuất Excel:</strong> Bấm "Xuất Excel" nếu cần lưu sổ theo dõi tiếp đón nội bộ.</li>
          <li><strong>Chuyển hồ sơ vào phòng khám:</strong> Mở tab "Chuyển hồ sơ tới bác sĩ" (<code>/reception/transfer</code>). Kiểm tra các phiếu có trạng thái <code>READY</code>. Bấm nút màu đỏ <strong>"Chuyển bác sĩ"</strong>. Trạng thái cập nhật thành <code>TRANSFERRED</code>. Hồ sơ lập tức hiển thị trên màn hình Bác sĩ.</li>
        </ol>
      </div>

      <div class="code-box">
        <div class="code-box-title">Ánh xạ mã nguồn & Cơ sở dữ liệu:</div>
        <div class="code-row">
          <span class="code-label"><span class="code-badge-fe">Frontend UI</span> Component:</span>
          <span class="code-path">apps/web/src/features/reception/receipt-page.tsx, reception-print-view.tsx, transfer-page.tsx</span>
        </div>
        <div class="code-row">
          <span class="code-label"><span class="code-badge-be">Backend BE</span> Controller:</span>
          <span class="code-path">apps/api/src/reception/reception.controller.ts (printIntake, transferIntake)</span>
        </div>
        <div class="code-row">
          <span class="code-label"><span class="code-badge-api">API Route</span> Endpoint:</span>
          <span class="code-path"><span class="api-method api-post">POST</span>/api/reception/intakes/:code/print &nbsp;|&nbsp; <span class="api-method api-post">POST</span>/api/reception/intakes/:code/transfer</span>
        </div>
        <div class="code-row">
          <span class="code-label"><span class="code-badge-db">Database</span> Bảng Database:</span>
          <span class="code-path"><strong>QueueTicket</strong> (STT theo phòng, trạng thái WAITING/CALLED); <strong>RoomQueueCounter</strong>; <strong>IntakePrintHistory</strong>; <strong>Intake</strong> (cập nhật TRANSFERRED)</span>
        </div>
      </div>
    </div>
  </div>

  <!-- PHẦN II: BÁC SĨ LÂM SÀNG -->
  <h1 class="chapter-title">PHẦN II: PHÂN HỆ BÁC SĨ LÂM SÀNG (DOCTOR)</h1>

  <!-- CN 2.1 -->
  <div class="func-card">
    <div class="func-header">
      <div class="func-name">1. Quản Lý Hàng Chờ Theo STT, Gọi Bệnh Nhân & Xử Lý Vắng Mặt</div>
      <div class="func-meta-bar">
        <span class="meta-tag"><span class="tag-label">URL Local:</span> <span class="url-val">http://localhost:5173/doctor</span> (Tab 1: Hàng đợi tiếp nhận)</span>
        <span class="meta-tag"><span class="tag-label">Vai trò:</span> <span class="tag-val">Bác sĩ điều trị (doctor-minh, doctor-mai)</span></span>
        <span class="meta-tag"><span class="tag-label">Mục đích:</span> <span class="tag-val">Gọi bệnh nhân vào ghế khám theo đúng thứ tự ưu tiên STT</span></span>
      </div>
    </div>
    <div class="func-body">
      <div class="step-box">
        <div class="step-box-title">Hướng dẫn thao tác chi tiết từng bước:</div>
        <ol class="step-list">
          <li><strong>Đăng nhập ca khám:</strong> Đăng nhập với tài khoản bác sĩ (VD: <code>doctor-minh</code> / <code>Dental@123</code>). Hệ thống tự động nhận diện phòng trực (VD: <em>Phòng khám 01</em>).</li>
          <li><strong>Theo dõi danh sách chờ:</strong> Màn hình hiển thị số lượng bệnh nhân đang chờ, số thứ tự STT, họ tên, triệu chứng ban đầu và mức ưu tiên (bệnh nhân ưu tiên được đánh dấu màu cam kèm lý do).</li>
          <li><strong>Làm mới:</strong> Bác sĩ bấm nút <strong>"Làm mới"</strong> (icon xoay <code>animate-spin</code>) để cập nhật danh sách chờ mới nhất từ quầy tiếp đón.</li>
          <li><strong>Gọi bệnh nhân:</strong> Nhấn nút màu tím <strong>"Gọi STT tiếp theo"</strong>:
            - Thuật toán tự động lấy bệnh nhân có STT nhỏ nhất hoặc ưu tiên cao nhất.
            - Chuyển trạng thái ca khám thành <code>IN_PROGRESS</code> (Đang khám).
            - Hiển thị banner ca khám đang diễn ra và tự động chuyển bác sĩ sang Tab "Vật tư y tế tiêu hao".
          </li>
          <li><strong>Xử lý Vắng mặt / Bỏ lượt:</strong> Nếu gọi số nhưng bệnh nhân không có mặt tại phòng, bác sĩ nhấn nút <strong>"Vắng mặt"</strong>. Hệ thống mở modal xác nhận, hủy ca chờ hiện tại để bác sĩ gọi tiếp người sau.</li>
          <li><strong>Từ chối / Ngừng khám:</strong> Nhấn nút đỏ trên thanh header nếu bệnh nhân có chống chỉ định y khoa (huyết áp cao, bệnh truyền nhiễm, chuyển viện). Bắt buộc nhập lý do từ chối để lưu vết hồ sơ.</li>
        </ol>
      </div>

      <div class="code-box">
        <div class="code-box-title">Ánh xạ mã nguồn & Cơ sở dữ liệu:</div>
        <div class="code-row">
          <span class="code-label"><span class="code-badge-fe">Frontend UI</span> Component:</span>
          <span class="code-path">apps/web/src/features/doctor/steps/queue-step.tsx & doctor-layout.tsx</span>
        </div>
        <div class="code-row">
          <span class="code-label"><span class="code-badge-be">Backend BE</span> Controller:</span>
          <span class="code-path">apps/api/src/doctor/doctor.controller.ts (getDoctorQueue, callNextPatient, markAbsent, cancelExamination)</span>
        </div>
        <div class="code-row">
          <span class="code-label"><span class="code-badge-be">Backend BE</span> Service:</span>
          <span class="code-path">apps/api/src/doctor/doctor.service.ts & doctor-queue.service.ts</span>
        </div>
        <div class="code-row">
          <span class="code-label"><span class="code-badge-api">API Route</span> Endpoint:</span>
          <span class="code-path"><span class="api-method api-get">GET</span>/api/doctor/queue &nbsp;|&nbsp; <span class="api-method api-post">POST</span>/api/doctor/call-next &nbsp;|&nbsp; <span class="api-method api-post">POST</span>/api/doctor/examinations/:id/absent</span>
        </div>
        <div class="code-row">
          <span class="code-label"><span class="code-badge-db">Database</span> Bảng Database:</span>
          <span class="code-path"><strong>DoctorExamination</strong> (Khởi tạo ca khám bệnh startedAt, bác sĩ, phòng trực, trạng thái); <strong>QueueTicket</strong>; <strong>QueueCallHistory</strong>; <strong>ExaminationAuditLog</strong></span>
        </div>
      </div>
    </div>
  </div>

  <!-- CN 2.2 -->
  <div class="func-card">
    <div class="func-header">
      <div class="func-name">2. Kê Đơn & Khấu Trừ Vật Tư Y Tế Tiêu Hao (VTYT) Theo Ca Thủ Thuật</div>
      <div class="func-meta-bar">
        <span class="meta-tag"><span class="tag-label">URL Local:</span> <span class="url-val">http://localhost:5173/doctor</span> (Tab 2: Vật tư y tế tiêu hao)</span>
        <span class="meta-tag"><span class="tag-label">Vai trò:</span> <span class="tag-val">Bác sĩ điều trị</span></span>
        <span class="meta-tag"><span class="tag-label">Mục đích:</span> <span class="tag-val">Ghi nhận lượng vật tư tiêu hao thực tế để trừ kho và tính giá vốn dịch vụ</span></span>
      </div>
    </div>
    <div class="func-body">
      <div class="step-box">
        <div class="step-box-title">Hướng dẫn thao tác chi tiết từng bước:</div>
        <ol class="step-list">
          <li><strong>Chọn nhóm vật tư:</strong> Tại màn hình Tab 2, vật tư được phân thành 3 nhóm rõ ràng:
            - <em>VTYT thông thường</em> (Găng tay cao su, khẩu trang y tế, ly súc miệng, gạc vô trùng).
            - <em>VTYT vô cảm / Gây tê</em> (Thuốc tê Septanest, Articaine 4%, kim tiêm Shinject, bơm tiêm).
            - <em>VTYT phục hình / Cấy ghép</em> (Composite trám quang trùng hợp, chất lấy dấu, chỉ khâu).
          </li>
          <li><strong>Chọn vật tư & quy cách:</strong> Bấm vào thẻ vật tư, chọn đơn vị tính (Đơn vị cơ bản: cái/ống, hoặc Đơn vị quy đổi: Hộp).</li>
          <li><strong>Gán dịch vụ:</strong> Chọn dịch vụ điều trị tương ứng từ dropdown (Ví dụ: <em>Cạo vôi & đánh bóng</em> hoặc <em>Nhổ răng khôn</em>).</li>
          <li><strong>Nhập số lượng & Thêm:</strong> Nhập số lượng thực dùng, bấm <strong>"+ Thêm"</strong>. Mặt hàng được thêm vào khung "Vật tư đã chọn" bên phải.</li>
          <li><strong>Lưu danh sách:</strong> Nhấn nút <strong>"Lưu danh sách VTYT đã chọn"</strong> ở cuối khung bên phải để hoàn tất kê vật tư.</li>
          <li><span class="warning-box" style="display:inline-block; margin:0; padding:2px 8px;">Nguyên tắc an toàn:</span> Bác sĩ chỉ thấy số lượng tồn khả dụng, không hiển thị giá vốn mua vào để bảo toàn bí mật tài chính.</li>
        </ol>
      </div>

      <div class="code-box">
        <div class="code-box-title">Ánh xạ mã nguồn & Cơ sở dữ liệu:</div>
        <div class="code-row">
          <span class="code-label"><span class="code-badge-fe">Frontend UI</span> Component:</span>
          <span class="code-path">apps/web/src/features/doctor/steps/supplies-step.tsx</span>
        </div>
        <div class="code-row">
          <span class="code-label"><span class="code-badge-be">Backend BE</span> Controller:</span>
          <span class="code-path">apps/api/src/doctor/doctor.controller.ts (getSuppliesCatalog, updateExaminationSupplies)</span>
        </div>
        <div class="code-row">
          <span class="code-label"><span class="code-badge-be">Backend BE</span> Service:</span>
          <span class="code-path">apps/api/src/doctor/doctor.service.ts</span>
        </div>
        <div class="code-row">
          <span class="code-label"><span class="code-badge-api">API Route</span> Endpoint:</span>
          <span class="code-path"><span class="api-method api-get">GET</span>/api/doctor/supplies &nbsp;|&nbsp; <span class="api-method api-put">PUT</span>/api/doctor/examinations/:id/supplies</span>
        </div>
        <div class="code-row">
          <span class="code-label"><span class="code-badge-db">Database</span> Bảng Database:</span>
          <span class="code-path"><strong>ExaminationSupply</strong> (Tự động gán từ định mức dịch vụ & cho phép bác sĩ thêm/sửa); <strong>ServiceSupplyNorm</strong>; <strong>SupplyReservation</strong> (Tạm giữ tồn lô); <strong>MedicalSupply</strong>; <strong>InventoryBatch</strong></span>
        </div>
      </div>
    </div>
  </div>

  <!-- CN 2.3, 2.4, 2.5 -->
  <div class="func-card">
    <div class="func-header">
      <div class="func-name">3. Kết Luận Chuyên Môn, In Phiếu Kết Quả (A5/Excel) & Ghi Sổ Hoàn Thành</div>
      <div class="func-meta-bar">
        <span class="meta-tag"><span class="tag-label">URL Local:</span> <span class="url-val">/doctor</span> (Tab 3 & Tab 4)</span>
        <span class="meta-tag"><span class="tag-label">Vai trò:</span> <span class="tag-val">Bác sĩ điều trị</span></span>
        <span class="meta-tag"><span class="tag-label">Mục đích:</span> <span class="tag-val">Hoàn thiện hồ sơ bệnh án, khóa ca khám và trừ tồn kho chính thức</span></span>
      </div>
    </div>
    <div class="func-body">
      <div class="step-box">
        <div class="step-box-title">Hướng dẫn thao tác chi tiết từng bước:</div>
        <ol class="step-list">
          <li><strong>Ghi nhận bệnh án (Tab 3):</strong> Bắt buộc điền đầy đủ 3 mục (1. Tóm tắt kết quả khám lâm sàng &amp; cận lâm sàng, 2. Phương pháp điều trị đã thực hiện, 3. Hướng điều trị tiếp theo &amp; lời dặn bệnh nhân) và chọn ngày hẹn tái khám (tùy chọn, <code>dd/MM/yyyy</code>). Bấm <strong>"Lưu kết quả điều trị"</strong> hoặc <strong>"Tiếp sang Ghi sổ"</strong> (hệ thống tự lưu và chặn chuyển sang Tab 4 nếu còn thiếu).</li>
          <li><strong>In Phiếu Kết Quả (A5):</strong> Bấm nút <strong>"In Phiếu Kết quả tổng kết"</strong> (hoặc nhấn <code>Ctrl + P</code>). Cửa sổ in hiển thị mẫu chuẩn khổ A5 gồm chi tiết chẩn đoán, dịch vụ, lời dặn, lịch hẹn và 3 chữ ký (Bệnh nhân, Bác sĩ, Giám đốc chuyên môn). Bấm <strong>"In ngay"</strong> hoặc <strong>"Xuất Excel"</strong>. Hệ thống tự động ghi nhật ký số lần in.</li>
          <li><strong>Ghi Sổ & Khóa ca khám (Tab 4):</strong> Chuyển sang Tab 4, kiểm tra lại toàn bộ tóm tắt ca khám. Nhấn nút <strong>"Ghi sổ & Hoàn tất ca khám"</strong>:
            - Ca khám chuyển sang trạng thái <code>COMPLETED</code> và bị khóa dữ liệu (chống sửa đổi tùy tiện).
            - Hệ thống tự động sinh <strong>Phiếu Xuất Kho (XVT)</strong> cấp nội bộ, trừ tồn kho chính xác theo từng số lô vật tư (FEFO).
            - Tự động đồng bộ doanh thu và chi phí giá vốn VTYT sang phân hệ Kế toán quản trị.
          </li>
          <li><strong>Mở khóa ca khám:</strong> Nếu có sai sót cần bổ sung, Admin/Bác sĩ trưởng có thể bấm nút "Mở khóa hồ sơ", nhập lý do bắt buộc để ghi nhận vết kiểm toán (Audit Trail).</li>
        </ol>
      </div>

      <div class="code-box">
        <div class="code-box-title">Ánh xạ mã nguồn & Cơ sở dữ liệu:</div>
        <div class="code-row">
          <span class="code-label"><span class="code-badge-fe">Frontend UI</span> Component:</span>
          <span class="code-path">apps/web/src/features/doctor/steps/summary-step.tsx, finish-step.tsx, doctor-print-view.tsx</span>
        </div>
        <div class="code-row">
          <span class="code-label"><span class="code-badge-be">Backend BE</span> Controller:</span>
          <span class="code-path">apps/api/src/doctor/doctor.controller.ts (updateExaminationResult, recordPrintHistory, completeExamination, unlockExamination)</span>
        </div>
        <div class="code-row">
          <span class="code-label"><span class="code-badge-api">API Route</span> Endpoint:</span>
          <span class="code-path"><span class="api-method api-put">PUT</span>/api/doctor/examinations/:id/result &nbsp;|&nbsp; <span class="api-method api-post">POST</span>/api/doctor/examinations/:id/complete</span>
        </div>
        <div class="code-row">
          <span class="code-label"><span class="code-badge-db">Database</span> Bảng Database:</span>
          <span class="code-path"><strong>ExaminationResult</strong> (Chẩn đoán, lời dặn, ngày tái khám); <strong>ExaminationPrintHistory</strong>; <strong>StockDocument</strong> (Phiếu xuất XVT); <strong>StockAllocation</strong>; <strong>AccountingEntry</strong></span>
        </div>
      </div>
    </div>
  </div>

  <!-- PHẦN III: KHO DƯỢC & VẬT TƯ Y TẾ -->
  <h1 class="chapter-title">PHẦN III: PHÂN HỆ QUẢN LÝ KHO DƯỢC & VẬT TƯ Y TẾ (WAREHOUSE)</h1>

  <!-- CN 3.1 -->
  <div class="func-card">
    <div class="func-header">
      <div class="func-name">1. Tổng Quan Kho, Cảnh Báo Định Mức Tồn & Hủy Lô Hết Hạn</div>
      <div class="func-meta-bar">
        <span class="meta-tag"><span class="tag-label">URL Local:</span> <span class="url-val">http://localhost:5173/warehouse</span> (Tab 1: Tổng quan)</span>
        <span class="meta-tag"><span class="tag-label">Vai trò:</span> <span class="tag-val">Quản lý kho (warehouse)</span></span>
        <span class="meta-tag"><span class="tag-label">Mục đích:</span> <span class="tag-val">Giám sát tổng giá trị tài sản kho, cảnh báo thiếu hàng và cận hạn &lt; 90 ngày</span></span>
      </div>
    </div>
    <div class="func-body">
      <div class="step-box">
        <div class="step-box-title">Hướng dẫn thao tác chi tiết từng bước:</div>
        <ol class="step-list">
          <li><strong>Theo dõi chỉ số:</strong> Màn hình hiển thị 3 chỉ số then chốt:
            - <em>Tổng giá trị tồn kho:</em> Tổng giá trị tài sản kho tính theo giá vốn thực tế.
            - <em>Mặt hàng dưới định mức:</em> Cảnh báo số lượng mặt hàng cần đặt thêm NCC.
            - <em>Lô sắp hết hạn:</em> Cảnh báo các lô hàng còn hạn dùng dưới 90 ngày.
          </li>
          <li><strong>Xem danh sách cảnh báo:</strong> Chuyển đổi giữa 2 tab "Dưới định mức" và "Sắp hết hạn" để xem chi tiết mặt hàng, số lượng tồn và ngày hết hạn.</li>
          <li><strong>Thao tác Hủy lô hết hạn:</strong> Tại lô hết hạn, nhấn nút đỏ <strong>"Hủy lô hết hạn"</strong>, nhập lý do hủy. Hệ thống tự động chuyển lô sang bảng <code>Deleted</code>, trừ tồn khả dụng và ghi log kiểm toán.</li>
          <li><strong>Theo dõi chứng từ gần nhất:</strong> Bảng bên phải hiển thị danh sách chứng từ kho vừa phát sinh cùng trạng thái Việt hóa chuẩn (<em>Đã ghi sổ, Đã hủy, Kế toán từ chối, Bản nháp</em>).</li>
        </ol>
      </div>

      <div class="code-box">
        <div class="code-box-title">Ánh xạ mã nguồn & Cơ sở dữ liệu:</div>
        <div class="code-row">
          <span class="code-label"><span class="code-badge-fe">Frontend UI</span> Component:</span>
          <span class="code-path">apps/web/src/features/warehouse/warehouse-overview-page.tsx</span>
        </div>
        <div class="code-row">
          <span class="code-label"><span class="code-badge-be">Backend BE</span> Controller:</span>
          <span class="code-path">apps/api/src/warehouse/warehouse.controller.ts (getWarehouseOverview, disposeBatch)</span>
        </div>
        <div class="code-row">
          <span class="code-label"><span class="code-badge-be">Backend BE</span> Service:</span>
          <span class="code-path">apps/api/src/warehouse/warehouse.service.ts</span>
        </div>
        <div class="code-row">
          <span class="code-label"><span class="code-badge-api">API Route</span> Endpoint:</span>
          <span class="code-path"><span class="api-method api-get">GET</span>/api/warehouse/overview &nbsp;|&nbsp; <span class="api-method api-post">POST</span>/api/warehouse/batches/:id/dispose</span>
        </div>
        <div class="code-row">
          <span class="code-label"><span class="code-badge-db">Database</span> Bảng Database:</span>
          <span class="code-path"><strong>InventoryBatch</strong> (Số lô sản xuất, hạn sử dụng expiryDate, số lượng tồn kho khả dụng); <strong>MedicalSupply</strong> (Định mức tồn tối thiểu minStock); <em>InventoryBatchDeleted</em></span>
        </div>
      </div>
    </div>
  </div>

  <!-- CN 3.2 -->
  <div class="func-card">
    <div class="func-header">
      <div class="func-name">2. Lập Phiếu Nhập Kho (MVT) Từ Nhà Cung Cấp & Trình Duyệt Kế Toán</div>
      <div class="func-meta-bar">
        <span class="meta-tag"><span class="tag-label">URL Local:</span> <span class="url-val">http://localhost:5173/warehouse/transactions</span> (Nút "+ Nhập kho (MVT)")</span>
        <span class="meta-tag"><span class="tag-label">Vai trò:</span> <span class="tag-val">Quản lý kho (warehouse)</span></span>
        <span class="meta-tag"><span class="tag-label">Mục đích:</span> <span class="tag-val">Nhập hàng mới, khai báo số lô, hạn dùng, giá mua và thuế suất GTGT</span></span>
      </div>
    </div>
    <div class="func-body">
      <div class="step-box">
        <div class="step-box-title">Hướng dẫn thao tác chi tiết từng bước:</div>
        <ol class="step-list">
          <li><strong>Mở form nhập kho:</strong> Mở tab "Nhập / Xuất kho", bấm nút màu xanh lá <strong>"+ Nhập kho (MVT)"</strong>.</li>
          <li><strong>Thông tin đối tác:</strong> Chọn Nhà cung cấp (Septodont, 3M...), nhập Số hóa đơn kèm theo, Ngày lập phiếu và Ghi chú.</li>
          <li><strong>Khai báo chi tiết vật tư & số lô:</strong>
            - Chọn vật tư y tế cần nhập.
            - Nhập <strong>Số lô sản xuất (Batch No)</strong> (Bắt buộc).
            - Nhập <strong>Hạn sử dụng (Expiry Date)</strong> (Bắt buộc, chọn qua DatePicker chuẩn <code>dd/MM/yyyy</code>).
            - Chọn Đơn vị nhập (Đơn vị cơ bản hoặc Đơn vị quy đổi theo hộp).
            - Nhập Số lượng nhập, Đơn giá mua (chưa thuế) và Thuế suất GTGT (0%, 5%, 8%, 10%).
            - Bấm <strong>"+ Thêm vào phiếu"</strong>. Lặp lại với các mặt hàng khác trong hóa đơn.
          </li>
          <li><strong>Lưu & Trình duyệt:</strong> Bấm nút <strong>"Lưu và Trình Kế toán duyệt"</strong>:
            - Phiếu sinh mã định danh <code>MVT{YYYYMMDD}/{STT}</code>.
            - Trạng thái phiếu là <code>PENDING_APPROVAL</code> (Chờ Kế toán duyệt). Hàng hóa nằm ở trạng thái khóa chờ duyệt, chưa được phép xuất dùng lâm sàng nhằm bảo đảm tính liêm chính kế toán.
          </li>
        </ol>
      </div>

      <div class="code-box">
        <div class="code-box-title">Ánh xạ mã nguồn & Cơ sở dữ liệu:</div>
        <div class="code-row">
          <span class="code-label"><span class="code-badge-fe">Frontend UI</span> Component:</span>
          <span class="code-path">apps/web/src/features/warehouse/warehouse-transactions-page.tsx (Khối Modal Nhập kho)</span>
        </div>
        <div class="code-row">
          <span class="code-label"><span class="code-badge-be">Backend BE</span> Controller:</span>
          <span class="code-path">apps/api/src/warehouse/warehouse.controller.ts (createReceiptDocument)</span>
        </div>
        <div class="code-row">
          <span class="code-label"><span class="code-badge-be">Backend BE</span> Service:</span>
          <span class="code-path">apps/api/src/warehouse/warehouse.service.ts (createReceiptDocument)</span>
        </div>
        <div class="code-row">
          <span class="code-label"><span class="code-badge-api">API Route</span> Endpoint:</span>
          <span class="code-path"><span class="api-method api-post">POST</span>/api/warehouse/documents/receipts</span>
        </div>
        <div class="code-row">
          <span class="code-label"><span class="code-badge-db">Database</span> Bảng Database:</span>
          <span class="code-path"><strong>StockDocument</strong> (Mã MVT, loại SUPPLIER_RECEIPT, trạng thái PENDING_APPROVAL, số hóa đơn kèm theo); <strong>StockDocumentLine</strong> (Dòng vật tư, số lô, HSD, đơn giá mua, thuế VAT); <strong>Supplier</strong></span>
        </div>
      </div>
    </div>
  </div>

  <!-- CN 3.3, 3.4 -->
  <div class="func-card">
    <div class="func-header">
      <div class="func-name">3. Lập Phiếu Xuất Kho (XVT), Xuất Excel & In Phiếu Kho Chuẩn A5</div>
      <div class="func-meta-bar">
        <span class="meta-tag"><span class="tag-label">URL Local:</span> <span class="url-val">http://localhost:5173/warehouse/transactions</span></span>
        <span class="meta-tag"><span class="tag-label">Vai trò:</span> <span class="tag-val">Quản lý kho (warehouse)</span></span>
        <span class="meta-tag"><span class="tag-label">Mục đích:</span> <span class="tag-val">Xuất nội bộ/xuất hủy, in phiếu kho có chữ ký và xuất file Excel</span></span>
      </div>
    </div>
    <div class="func-body">
      <div class="step-box">
        <div class="step-box-title">Hướng dẫn thao tác chi tiết từng bước:</div>
        <ol class="step-list">
          <li><strong>Lập Phiếu Xuất Kho (XVT):</strong> Bấm nút màu xanh dương <strong>"+ Xuất kho (XVT)"</strong>. Chọn mục đích: <em>Xuất nội bộ</em> hoặc <em>Xuất hủy hư hỏng</em>. Chọn mặt hàng, hệ thống hiển thị danh sách lô khả dụng theo nguyên tắc FEFO. Nhập số lượng xuất (chặn xuất vượt tồn) và nhấn <strong>"Xác nhận Lập phiếu Xuất kho"</strong>.</li>
          <li><strong>Tìm kiếm & Lọc chứng từ:</strong> Sử dụng thanh lọc 6 cột tiện lợi (Tìm mã phiếu/vật tư, Loại chứng từ, Trạng thái, Khoảng ngày qua DatePicker). Nút "Làm mới" hỗ trợ hoàn tác bộ lọc tức thì.</li>
          <li><strong>In Phiếu Chứng Từ Kho (A5):</strong> Tại danh sách, bấm icon Máy in của phiếu MVT hoặc XVT. Mẫu in khổ A5 hiện ra đầy đủ mã phiếu, nhà cung cấp/nơi nhận, danh mục lô vật tư, số lượng, đơn giá, thành tiền và 4 chữ ký (Người lập, Người giao, Thủ kho, Kế toán trưởng). Bấm <strong>"In ngay (Ctrl + P / Lưu PDF)"</strong>.</li>
          <li><strong>Xuất Excel:</strong> Nhấn nút <strong>"Xuất Excel"</strong> ở góc phải trên để tải toàn bộ bảng kê chứng từ kho.</li>
        </ol>
      </div>

      <div class="code-box">
        <div class="code-box-title">Ánh xạ mã nguồn & Cơ sở dữ liệu:</div>
        <div class="code-row">
          <span class="code-label"><span class="code-badge-fe">Frontend UI</span> Component:</span>
          <span class="code-path">apps/web/src/features/warehouse/warehouse-transactions-page.tsx, warehouse-print-view.tsx</span>
        </div>
        <div class="code-row">
          <span class="code-label"><span class="code-badge-be">Backend BE</span> Controller:</span>
          <span class="code-path">apps/api/src/warehouse/warehouse.controller.ts (createIssueDocument, printDocument, cancelDocument)</span>
        </div>
        <div class="code-row">
          <span class="code-label"><span class="code-badge-api">API Route</span> Endpoint:</span>
          <span class="code-path"><span class="api-method api-post">POST</span>/api/warehouse/documents/issues &nbsp;|&nbsp; <span class="api-method api-post">POST</span>/api/warehouse/documents/:id/print</span>
        </div>
        <div class="code-row">
          <span class="code-label"><span class="code-badge-db">Database</span> Bảng Database:</span>
          <span class="code-path"><strong>StockDocument</strong> (loại CLINIC_ISSUE / DISPOSAL_ISSUE); <strong>StockDocumentLine</strong>; <strong>StockAllocation</strong> (Phân bổ xuất lô FEFO); <strong>StockLedgerEntry</strong> (Sổ cái thẻ kho); <strong>WarehousePrintLog</strong></span>
        </div>
      </div>
    </div>
  </div>

  <!-- PHẦN IV: KẾ TOÁN QUẢN TRỊ & DÒNG TIỀN -->
  <h1 class="chapter-title">PHẦN IV: PHÂN HỆ KẾ TOÁN QUẢN TRỊ & DÒNG TIỀN (ACCOUNTING)</h1>

  <!-- CN 4.1 -->
  <div class="func-card">
    <div class="func-header">
      <div class="func-name">1. Duyệt / Từ Chối Phiếu Nhập Kho (MVT) & Kiểm Soát Segregation of Duties (SoD)</div>
      <div class="func-meta-bar">
        <span class="meta-tag"><span class="tag-label">URL Local:</span> <span class="url-val">http://localhost:5173/accounting/warehouse-receipts</span> (Tab 5: Duyệt nhập kho)</span>
        <span class="meta-tag"><span class="tag-label">Vai trò:</span> <span class="tag-val">Kế toán trưởng (accountant-lead)</span></span>
        <span class="meta-tag"><span class="tag-label">Mục đích:</span> <span class="tag-val">Phê duyệt phiếu nhập kho do thủ kho lập, chính thức ghi nhận tài sản và công nợ</span></span>
      </div>
    </div>
    <div class="func-body">
      <div class="step-box">
        <div class="step-box-title">Hướng dẫn thao tác chi tiết từng bước:</div>
        <ol class="step-list">
          <li><strong>Mở màn hình duyệt:</strong> Đăng nhập với tài khoản <code>accountant-lead</code>, chuyển sang Tab <strong>"Duyệt nhập kho"</strong>.</li>
          <li><strong>Đối soát chứng từ:</strong> Xem danh sách phiếu ở trạng thái <code>PENDING_APPROVAL</code>. Bấm vào phiếu để kiểm tra: Đối chiếu số lượng, đơn giá mua, số lô và tiền thuế GTGT so với Hóa đơn giấy của Nhà cung cấp.</li>
          <li><strong>Hành động phê duyệt:</strong>
            - <strong>Phê duyệt (Duyệt):</strong> Bấm nút màu xanh <strong>"Phê duyệt & Ghi sổ"</strong>. Phiếu chuyển thành <code>POSTED</code>. Tồn kho của các lô vật tư được kích hoạt khả dụng cho phòng khám xuất dùng; đồng thời hệ thống tự động ghi nhận một khoản <em>Công nợ phải trả Nhà cung cấp</em> trong sổ sách kế toán.
            - <strong>Từ chối duyệt:</strong> Nếu phát hiện sai lệch giá hoặc hàng không đủ quy cách, bấm nút màu đỏ <strong>"Từ chối"</strong>, nhập lý do từ chối (Ví dụ: <em>"Đơn giá thuốc tê không đúng giá hợp đồng thầu, yêu cầu sửa lại"</em>). Phiếu chuyển sang <code>REJECTED</code>, thủ kho sẽ nhận được phản hồi để điều chỉnh.
          </li>
        </ol>
      </div>

      <div class="code-box">
        <div class="code-box-title">Ánh xạ mã nguồn & Cơ sở dữ liệu:</div>
        <div class="code-row">
          <span class="code-label"><span class="code-badge-fe">Frontend UI</span> Component:</span>
          <span class="code-path">apps/web/src/features/accounting/warehouse-receipts-page.tsx</span>
        </div>
        <div class="code-row">
          <span class="code-label"><span class="code-badge-be">Backend BE</span> Controller:</span>
          <span class="code-path">apps/api/src/accounting/accounting.controller.ts (getWarehouseReceipts, approveWarehouseReceipt, rejectWarehouseReceipt)</span>
        </div>
        <div class="code-row">
          <span class="code-label"><span class="code-badge-be">Backend BE</span> Service:</span>
          <span class="code-path">apps/api/src/accounting/accounting.service.ts</span>
        </div>
        <div class="code-row">
          <span class="code-label"><span class="code-badge-api">API Route</span> Endpoint:</span>
          <span class="code-path"><span class="api-method api-get">GET</span>/api/accounting/warehouse-receipts &nbsp;|&nbsp; <span class="api-method api-post">POST</span>/api/accounting/warehouse-receipts/:id/approve &nbsp;|&nbsp; <span class="api-method api-post">POST</span>/api/accounting/warehouse-receipts/:id/reject</span>
        </div>
        <div class="code-row">
          <span class="code-label"><span class="code-badge-db">Database</span> Bảng Database:</span>
          <span class="code-path"><strong>StockDocument</strong> (Cập nhật trạng thái POSTED / REJECTED, postedById, rejectReason); <strong>AccountingWarehouseEntry</strong>; <strong>Debt</strong> (Tự động phát sinh công nợ phải trả NCC)</span>
        </div>
      </div>
    </div>
  </div>

  <!-- CN 4.2 -->
  <div class="func-card">
    <div class="func-header">
      <div class="func-name">2. Sổ Quỹ Thu Chi, Quản Lý Công Nợ Nhà Cung Cấp & In Phiếu Thu / Chi (A5)</div>
      <div class="func-meta-bar">
        <span class="meta-tag"><span class="tag-label">URL Local:</span> <span class="url-val">/accounting/cash & /accounting/debts</span> (Tab 2 & Tab 3)</span>
        <span class="meta-tag"><span class="tag-label">Vai trò:</span> <span class="tag-val">Kế toán viên (accountant)</span></span>
        <span class="meta-tag"><span class="tag-label">Mục đích:</span> <span class="tag-val">Lập phiếu chi ngoài luồng khám, quản lý nợ NCC và in phiếu Thu/Chi theo mẫu 01-TT, 02-TT</span></span>
      </div>
    </div>
    <div class="func-body">
      <div class="step-box">
        <div class="step-box-title">Hướng dẫn thao tác chi tiết từng bước:</div>
        <ol class="step-list">
          <li><strong>Quản lý Sổ Quỹ (Tab 2: Thu chi):</strong> Xem số dư tiền mặt và ngân hàng. Nhấn nút <strong>"+ Lập phiếu chi"</strong> để lập chi phí vận hành (Điện, nước, rác y tế, bảo trì thiết bị). Chọn ngày chi qua DatePicker <code>dd/MM/yyyy</code>, nhập người nhận, số tiền, hình thức thanh toán và nội dung. Bấm xác nhận để ghi sổ quỹ (số dư tự động cập nhật tức thì không cần F5).</li>
          <li><strong>Quản lý Công Nợ NCC (Tab 3: Công nợ):</strong> Xem tổng nợ phải trả từng đối tác. Bấm vào NCC để xem danh sách hóa đơn MVT chưa trả. Nhấn <strong>"Thanh toán nợ"</strong>, chọn ngày chi qua DatePicker <code>dd/MM/yyyy</code>, nhập số tiền chi trả, chọn nguồn quỹ và xác nhận. Số nợ còn lại và số tiền đã trả tự động cập nhật ngay trên giao diện mà không cần F5.</li>
          <li><strong>In Phiếu Thu / Phiếu Chi (A5):</strong> Tại bất kỳ dòng thu chi nào, bấm icon Máy in để mở cửa sổ in ấn khổ A5 chuẩn quy chuẩn tài chính kế toán (Tiêu đề phòng khám, số phiếu, họ tên người nộp/nhận, số tiền viết bằng chữ, chữ ký Thủ quỹ, Người nộp/nhận, Kế toán trưởng).</li>
          <li><strong>Khóa Sổ Kỳ Kế Toán (Tab 6):</strong> Cuối tháng, Kế toán trưởng vào tab "Kiểm soát", nhấn <strong>"Khóa sổ kỳ kế toán"</strong> để ngăn chặn việc sửa đổi số liệu đã chốt báo cáo.</li>
        </ol>
      </div>

      <div class="code-box">
        <div class="code-box-title">Ánh xạ mã nguồn & Cơ sở dữ liệu:</div>
        <div class="code-row">
          <span class="code-label"><span class="code-badge-fe">Frontend UI</span> Component:</span>
          <span class="code-path">apps/web/src/features/accounting/cash-page.tsx, debts-page.tsx, accounting-print-view.tsx, controls-page.tsx</span>
        </div>
        <div class="code-row">
          <span class="code-label"><span class="code-badge-be">Backend BE</span> Controller:</span>
          <span class="code-path">apps/api/src/accounting/accounting.controller.ts (getCashTransactions, createExpense, getSupplierDebts, paySupplierDebt, lockAccountingPeriod)</span>
        </div>
        <div class="code-row">
          <span class="code-label"><span class="code-badge-api">API Route</span> Endpoint:</span>
          <span class="code-path"><span class="api-method api-get">GET</span>/api/accounting/cash &nbsp;|&nbsp; <span class="api-method api-post">POST</span>/api/accounting/expenses &nbsp;|&nbsp; <span class="api-method api-post">POST</span>/api/accounting/debts/:id/payments</span>
        </div>
        <div class="code-row">
          <span class="code-label"><span class="code-badge-db">Database</span> Bảng Database:</span>
          <span class="code-path"><strong>AccountingEntry</strong> (Sổ quỹ tiền mặt / tiền gửi ngân hàng, loại INCOME/EXPENSE); <strong>Debt</strong> (Công nợ NCC và công nợ BN, tuổi nợ ageBucket); <strong>DebtPaymentAllocation</strong>; <strong>AccountingPeriodLock</strong>; <strong>CashReconciliation</strong></span>
        </div>
      </div>
    </div>
  </div>

  <!-- PHẦN V: NHÂN SỰ & TIỀN LƯƠNG -->
  <h1 class="chapter-title">PHẦN V: PHÂN HỆ HÀNH CHÍNH NHÂN SỰ & TIỀN LƯƠNG (PERSONNEL & HR)</h1>

  <!-- CN 5.1 -->
  <div class="func-card">
    <div class="func-header">
      <div class="func-name">1. Hồ Sơ Nhân Viên, Phân Quyền Tài Khoản & Cấu Hình Giờ Chuẩn</div>
      <div class="func-meta-bar">
        <span class="meta-tag"><span class="tag-label">URL Local:</span> <span class="url-val">/personnel/employees, /personnel/access, /personnel/working-hours</span></span>
        <span class="meta-tag"><span class="tag-label">Vai trò:</span> <span class="tag-val">Admin / Trưởng phòng HR (admin, hr)</span></span>
        <span class="meta-tag"><span class="tag-label">Mục đích:</span> <span class="tag-val">Quản lý vòng đời nhân sự, cấp quyền đăng nhập và thiết lập quy chế làm việc</span></span>
      </div>
    </div>
    <div class="func-body">
      <div class="step-box">
        <div class="step-box-title">Hướng dẫn thao tác chi tiết từng bước:</div>
        <ol class="step-list">
          <li><strong>Thêm nhân viên mới:</strong> Tại <code>/personnel/employees</code>, nhấn <strong>"+ Thêm nhân viên mới"</strong>. Điền họ tên, số điện thoại, CCCD, ngày sinh (DatePicker <code>dd/MM/yyyy</code>), chức danh, bộ phận, ngày vào làm, mức lương cơ bản và phụ cấp. Nhấn "Lưu hồ sơ".</li>
          <li><strong>Cấp tài khoản & Phân quyền:</strong> Mở <code>/personnel/access</code>, nhấn <strong>"+ Cấp tài khoản"</strong>, liên kết với nhân viên và chọn Role (<code>DOCTOR</code>, <code>RECEPTION</code>, <code>WAREHOUSE_MANAGEMENT</code>, <code>ACCOUNTING_STAFF</code>...). Cơ chế tự động kiểm tra xung đột SoD sẽ cảnh báo nếu gán đồng thời các quyền nhạy cảm (Kho + Kế toán). Có thể khóa tài khoản hoặc Reset mật khẩu tức thì.</li>
          <li><strong>Cấu hình thời gian làm việc:</strong> Mở <code>/personnel/working-hours</code>, nhập 3 mốc chuẩn: Giờ vào làm (08:00), Mốc phân buổi (12:00), Giờ tan ca (17:00), chọn ngày hiệu lực qua DatePicker. Nhấn "Lưu cấu hình thời gian" để hệ thống tự động tính đi trễ, về sớm và chấm công.</li>
        </ol>
      </div>

      <div class="code-box">
        <div class="code-box-title">Ánh xạ mã nguồn & Cơ sở dữ liệu:</div>
        <div class="code-row">
          <span class="code-label"><span class="code-badge-fe">Frontend UI</span> Component:</span>
          <span class="code-path">apps/web/src/features/personnel/employees-page.tsx, access-page.tsx, working-hours-page.tsx</span>
        </div>
        <div class="code-row">
          <span class="code-label"><span class="code-badge-be">Backend BE</span> Controller:</span>
          <span class="code-path">apps/api/src/personnel/personnel.controller.ts (getEmployees, createEmployee, getUsers, createUser, saveWorkingHours)</span>
        </div>
        <div class="code-row">
          <span class="code-label"><span class="code-badge-api">API Route</span> Endpoint:</span>
          <span class="code-path"><span class="api-method api-post">POST</span>/api/hr/employees &nbsp;|&nbsp; <span class="api-method api-post">POST</span>/api/hr/users &nbsp;|&nbsp; <span class="api-method api-post">POST</span>/api/hr/working-hours</span>
        </div>
        <div class="code-row">
          <span class="code-label"><span class="code-badge-db">Database</span> Bảng Database:</span>
          <span class="code-path"><strong>Employee</strong> (Hồ sơ nhân sự, chức vụ, mức lương, phụ cấp); <strong>EmployeeContract</strong>; <strong>User</strong>; <strong>UserRoleAssignment</strong> (Phân quyền Role & kiểm soát SoD); <strong>WorkingHoursConfig</strong>; <strong>WorkingHoursAudit</strong></span>
        </div>
      </div>
    </div>
  </div>

  <!-- CN 5.2 -->
  <div class="func-card">
    <div class="func-header">
      <div class="func-name">2. Chấm Công Check-in / Out, Tính Lương Tự Động & In Phiếu Lương (A5)</div>
      <div class="func-meta-bar">
        <span class="meta-tag"><span class="tag-label">URL Local:</span> <span class="url-val">/personnel/attendance & /personnel/payroll</span></span>
        <span class="meta-tag"><span class="tag-label">Vai trò:</span> <span class="tag-val">Nhân sự & Toàn thể nhân viên</span></span>
        <span class="meta-tag"><span class="tag-label">Mục đích:</span> <span class="tag-val">Điểm danh ngày công, tính lương tự động kèm hoa hồng thủ thuật và in phiếu lương</span></span>
      </div>
    </div>
    <div class="func-body">
      <div class="step-box">
        <div class="step-box-title">Hướng dẫn thao tác chi tiết từng bước:</div>
        <ol class="step-list">
          <li><strong>Điểm danh Check-in / Out:</strong> Mỗi nhân viên khi đăng nhập: Nhìn góc phải trên Header, bấm nút <strong>"-> Check-In"</strong> lúc đến viện. Cuối ngày bấm <strong>"Check-Out"</strong>. Hệ thống tự động ghi nhận thời gian, trạng thái Đúng giờ / Đi trễ / Tăng ca.</li>
          <li><strong>Kiểm soát bảng công:</strong> Quản lý HR mở <code>/personnel/attendance</code> để theo dõi tổng hợp công tháng của toàn viện, duyệt giải trình đi trễ/nghỉ phép (DatePicker <code>dd/MM/yyyy</code>) và nhấn "Khóa bảng công tháng".</li>
          <li><strong>Tính bảng lương tự động:</strong> Mở <code>/personnel/payroll</code>, chọn tháng, nhấn <strong>"Tạo bảng lương mới"</strong>. Hệ thống tự động tổng hợp: Lương theo ngày công thực tế + Thưởng dịch vụ 2% (Bác sĩ &amp; Tiếp nhận từ ca <code>COMPLETED</code>) + Phụ cấp - Các khoản giảm trừ (hiển thị chuẩn <strong>VNĐ</strong>).</li>
          <li><strong>In Phiếu Lương (A5):</strong> Bấm icon Máy in tại dòng nhân viên để in mẫu Phiếu Lương Khổ A5 chuẩn trao tay bảo mật cho nhân viên.</li>
        </ol>
      </div>

      <div class="code-box">
        <div class="code-box-title">Ánh xạ mã nguồn & Cơ sở dữ liệu:</div>
        <div class="code-row">
          <span class="code-label"><span class="code-badge-fe">Frontend UI</span> Component:</span>
          <span class="code-path">apps/web/src/components/attendance-header-widget.tsx, attendance-page.tsx, payroll-page.tsx, personnel-print-view.tsx</span>
        </div>
        <div class="code-row">
          <span class="code-label"><span class="code-badge-be">Backend BE</span> Controller:</span>
          <span class="code-path">apps/api/src/personnel/personnel.controller.ts (checkIn, checkOut, getAttendanceSummary, createPayroll, approvePayroll)</span>
        </div>
        <div class="code-row">
          <span class="code-label"><span class="code-badge-api">API Route</span> Endpoint:</span>
          <span class="code-path"><span class="api-method api-post">POST</span>/api/hr/attendance/check-in &nbsp;|&nbsp; <span class="api-method api-post">POST</span>/api/hr/payrolls</span>
        </div>
        <div class="code-row">
          <span class="code-label"><span class="code-badge-db">Database</span> Bảng Database:</span>
          <span class="code-path"><strong>AttendanceRecord</strong> (Giờ vào/ra thực tế, trạng thái đúng giờ/đi trễ); <strong>WorkShift</strong>; <strong>ShiftAssignment</strong>; <strong>Payroll</strong>; <strong>PayrollItem</strong>; <strong>ServiceIncentive</strong> (Thưởng 2% ca khám bác sĩ &amp; tiếp nhận)</span>
        </div>
      </div>
    </div>
  </div>

  <!-- PHẦN VI: CỔNG BỆNH NHÂN & TRỢ LÝ AI -->
  <h1 class="chapter-title">PHẦN VI: CỔNG BỆNH NHÂN TRỰC TUYẾN & TRỢ LÝ AI (PATIENT PORTAL & AI)</h1>

  <!-- CN 6.1 -->
  <div class="func-card">
    <div class="func-header">
      <div class="func-name">1. Đặt Lịch Khám Trực Tuyến & Hỏi Đáp Tư Vấn Với Trợ Lý AI (Ollama Qwen2.5)</div>
      <div class="func-meta-bar">
        <span class="meta-tag"><span class="tag-label">URL Local:</span> <span class="url-val">http://localhost:5173/booking</span></span>
        <span class="meta-tag"><span class="tag-label">Vai trò:</span> <span class="tag-val">Khách hàng & Bệnh nhân trực tuyến</span></span>
        <span class="meta-tag"><span class="tag-label">Mục đích:</span> <span class="tag-val">Đăng ký khám trước 24/7 và nhận tư vấn bảng giá, triệu chứng từ AI nha khoa</span></span>
      </div>
    </div>
    <div class="func-body">
      <div class="step-box">
        <div class="step-box-title">Hướng dẫn thao tác chi tiết từng bước:</div>
        <ol class="step-list">
          <li><strong>Truy cập cổng đặt lịch:</strong> Khách hàng truy cập <code>http://localhost:5173/booking</code> (hoặc từ màn hình Login bấm nút tím <em>"Đặt lịch khám & Tư vấn AI trực tuyến"</em>).</li>
          <li><strong>Chat với Trợ Lý AI:</strong> Giao diện 2 cột tỉ lệ <code>11:10</code> (tối đa <code>1280px</code>, nền màu nước tím xanh nhẹ, banner tím chạy ngang toàn trang). Khung chat 3 tầng (Header đứng yên, vùng tin nhắn cuộn mượt nền tím nhạt, gợi ý nhanh 1 hàng vuốt ngang + ô nhập cố định; trên điện thoại thu gọn thành nút tròn nổi mở bottom-sheet <code>80vh</code>). Gõ câu hỏi thắc mắc rồi bấm nút <strong>"Chọn dịch vụ này vào form"</strong> để tự điền vào đơn đặt lịch bên trái.</li>
          <li><strong>Điền đơn đặt hẹn & Chọn bác sĩ:</strong> Nhập họ tên, số điện thoại, ngày sinh, chọn <strong>Bác sĩ khám</strong> (tùy chọn), ngày khám (<code>dd/MM/yyyy</code>) và khung giờ mong muốn. Hệ thống kiểm tra lịch làm việc thực tế của bác sĩ trong Database (<code>ShiftAssignment</code> / <code>WorkShift</code>); nếu khung giờ nằm ngoài ca hoặc bác sĩ chưa có lịch ngày đó sẽ cảnh báo <strong>"Ngoài giờ làm việc"</strong> và chặn gửi đơn. Nhấn <strong>"Xác nhận Đặt Lịch Khám Trực Tuyến"</strong>.</li>
          <li><strong>Đồng bộ hàng đợi:</strong> Hệ thống cấp mã phiếu tiếp nhận TNK và tự động đồng bộ lịch hẹn hiển thị ngay lập tức lên màn hình quầy Tiếp nhận của phòng khám.</li>
        </ol>
      </div>

      <div class="code-box">
        <div class="code-box-title">Ánh xạ mã nguồn & Cơ sở dữ liệu:</div>
        <div class="code-row">
          <span class="code-label"><span class="code-badge-fe">Frontend UI</span> Component:</span>
          <span class="code-path">apps/web/src/features/customer-portal/customer-booking-page.tsx</span>
        </div>
        <div class="code-row">
          <span class="code-label"><span class="code-badge-be">Backend BE</span> Controller:</span>
          <span class="code-path">apps/api/src/ai-assistant/ai-assistant.controller.ts (chat, bookOnlineAppointment, getServices)</span>
        </div>
        <div class="code-row">
          <span class="code-label"><span class="code-badge-be">Backend BE</span> Service:</span>
          <span class="code-path">apps/api/src/ai-assistant/ai-assistant.service.ts (kết nối Ollama HTTP API và cơ sở tri thức RAG)</span>
        </div>
        <div class="code-row">
          <span class="code-label"><span class="code-badge-api">API Route</span> Endpoint:</span>
          <span class="code-path"><span class="api-method api-get">GET</span>/api/ai-assistant/doctors &nbsp;|&nbsp; <span class="api-method api-post">POST</span>/api/ai-assistant/chat &nbsp;|&nbsp; <span class="api-method api-post">POST</span>/api/ai-assistant/book</span>
        </div>
        <div class="code-row">
          <span class="code-label"><span class="code-badge-db">Database</span> Bảng Database:</span>
          <span class="code-path"><strong>Intake</strong> (Khởi tạo mã TNK từ portal); <strong>Patient</strong>; <strong>ShiftAssignment</strong> &amp; <strong>WorkShift</strong> (Kiểm tra giờ làm việc bác sĩ); <strong>DentalService</strong>; <strong>AiConsultationKnowledge</strong></span>
        </div>
      </div>
    </div>
  </div>

  <!-- BẢNG TỔNG KẾT ÁNH XẠ TOÀN DIỆN VỚI CỘT BẢNG DATABASE -->
  <h1 class="chapter-title">PHẦN VII: BẢNG TỔNG KẾT ÁNH XẠ TOÀN BỘ CHỨC NĂNG, MÃ NGUỒN & BẢNG DATABASE</h1>

  <table class="data-table">
    <thead>
      <tr>
        <th style="width: 11%;">Bộ phận</th>
        <th style="width: 15%;">Chức năng</th>
        <th style="width: 14%;">URL Local</th>
        <th style="width: 20%;">File Frontend chính</th>
        <th style="width: 19%;">File Backend chính</th>
        <th style="width: 21%;">Bảng Database (Prisma Table)</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td rowspan="4"><strong>Tiếp Nhận (Lễ Tân)</strong></td>
        <td>Hồ sơ bệnh nhân</td>
        <td><code>/reception/patients</code></td>
        <td><code>reception/patients-page.tsx</code></td>
        <td><code>reception/reception.controller.ts</code></td>
        <td><code>Patient</code>, <code>PatientDeleted</code></td>
      </tr>
      <tr>
        <td>Tạo phiếu tiếp nhận</td>
        <td><code>/reception/intakes/new</code></td>
        <td><code>reception/new-intake-page.tsx</code></td>
        <td><code>reception/reception.controller.ts</code></td>
        <td><code>Intake</code>, <code>IntakeAuditLog</code></td>
      </tr>
      <tr>
        <td>Dịch vụ & Điều phối</td>
        <td><code>/reception/services</code></td>
        <td><code>reception/services-page.tsx</code></td>
        <td><code>reception/reception.controller.ts</code></td>
        <td><code>IntakeService</code>, <code>DentalService</code>, <code>ServiceSupplyNorm</code>, <code>ClinicRoom</code></td>
      </tr>
      <tr>
        <td>Thanh toán & Chuyển BS</td>
        <td><code>/reception/payment</code>, <code>transfer</code></td>
        <td><code>payment-page.tsx</code>, <code>transfer-page.tsx</code></td>
        <td><code>payments/payments.controller.ts</code></td>
        <td><code>Payment</code>, <code>QueueTicket</code>, <code>QueueCallHistory</code></td>
      </tr>

      <tr>
        <td rowspan="4"><strong>Bác Sĩ Lâm Sàng</strong></td>
        <td>Hàng chờ STT & Gọi số</td>
        <td><code>/doctor</code> (Tab 1)</td>
        <td><code>doctor/steps/queue-step.tsx</code></td>
        <td><code>doctor/doctor.controller.ts</code></td>
        <td><code>DoctorExamination</code>, <code>QueueTicket</code>, <code>ExaminationAuditLog</code></td>
      </tr>
      <tr>
        <td>Kê VTYT tiêu hao</td>
        <td><code>/doctor</code> (Tab 2)</td>
        <td><code>doctor/steps/supplies-step.tsx</code></td>
        <td><code>doctor/doctor.controller.ts</code></td>
        <td><code>ExaminationSupply</code>, <code>ServiceSupplyNorm</code>, <code>SupplyReservation</code>, <code>InventoryBatch</code></td>
      </tr>
      <tr>
        <td>Tóm tắt kết quả & In A5</td>
        <td><code>/doctor</code> (Tab 3)</td>
        <td><code>doctor/steps/summary-step.tsx</code></td>
        <td><code>doctor/doctor.controller.ts</code></td>
        <td><code>ExaminationResult</code>, <code>ExaminationPrintHistory</code></td>
      </tr>
      <tr>
        <td>Ghi sổ & Khóa ca khám</td>
        <td><code>/doctor</code> (Tab 4)</td>
        <td><code>doctor/steps/finish-step.tsx</code></td>
        <td><code>doctor/doctor.service.ts</code></td>
        <td><code>DoctorExamination</code>, <code>StockDocument</code>, <code>StockAllocation</code>, <code>StockLedgerEntry</code>, <code>AccountingEntry</code></td>
      </tr>

      <tr>
        <td rowspan="3"><strong>Kho Dược & VTYT</strong></td>
        <td>Tổng quan & Hủy lô hết hạn</td>
        <td><code>/warehouse</code></td>
        <td><code>warehouse/warehouse-overview-page.tsx</code></td>
        <td><code>warehouse/warehouse.controller.ts</code></td>
        <td><code>InventoryBatch</code>, <code>MedicalSupply</code>, <code>InventoryBatchDeleted</code></td>
      </tr>
      <tr>
        <td>Chi tiết thẻ kho theo lô</td>
        <td><code>/warehouse/details</code></td>
        <td><code>warehouse/warehouse-details-page.tsx</code></td>
        <td><code>warehouse/warehouse.controller.ts</code></td>
        <td><code>InventoryBatch</code>, <code>StockLedgerEntry</code></td>
      </tr>
      <tr>
        <td>Phiếu Nhập MVT & Xuất XVT</td>
        <td><code>/warehouse/transactions</code></td>
        <td><code>warehouse/warehouse-transactions-page.tsx</code></td>
        <td><code>warehouse/warehouse.service.ts</code></td>
        <td><code>StockDocument</code>, <code>StockDocumentLine</code>, <code>Supplier</code>, <code>StockAllocation</code></td>
      </tr>

      <tr>
        <td rowspan="3"><strong>Kế Toán Quản Trị</strong></td>
        <td>Tổng quan & Dòng tiền</td>
        <td><code>/accounting</code>, <code>cash</code></td>
        <td><code>overview-page.tsx</code>, <code>cash-page.tsx</code></td>
        <td><code>accounting/accounting.controller.ts</code></td>
        <td><code>AccountingEntry</code>, <code>PerformanceLine</code>, <code>AccountingEvent</code></td>
      </tr>
      <tr>
        <td>Duyệt phiếu nhập kho MVT</td>
        <td><code>/accounting/warehouse-receipts</code></td>
        <td><code>warehouse-receipts-page.tsx</code></td>
        <td><code>accounting/accounting.service.ts</code></td>
        <td><code>StockDocument</code>, <code>AccountingWarehouseEntry</code>, <code>Debt</code></td>
      </tr>
      <tr>
        <td>Công nợ & Khóa sổ kỳ</td>
        <td><code>/accounting/debts</code>, <code>controls</code></td>
        <td><code>debts-page.tsx</code>, <code>controls-page.tsx</code></td>
        <td><code>accounting/accounting.service.ts</code></td>
        <td><code>Debt</code>, <code>DebtPaymentAllocation</code>, <code>AccountingPeriodLock</code>, <code>CashReconciliation</code></td>
      </tr>

      <tr>
        <td rowspan="3"><strong>Nhân Sự & Tiền Lương</strong></td>
        <td>Hồ sơ nhân sự & Phân quyền</td>
        <td><code>/personnel/employees</code>, <code>access</code></td>
        <td><code>employees-page.tsx</code>, <code>access-page.tsx</code></td>
        <td><code>personnel/personnel.controller.ts</code></td>
        <td><code>Employee</code>, <code>EmployeeContract</code>, <code>User</code>, <code>UserRoleAssignment</code></td>
      </tr>
      <tr>
        <td>Chấm công Check-in / Out</td>
        <td><code>/personnel/attendance</code></td>
        <td><code>attendance-page.tsx</code></td>
        <td><code>personnel/personnel.service.ts</code></td>
        <td><code>AttendanceRecord</code>, <code>WorkShift</code>, <code>ShiftAssignment</code></td>
      </tr>
      <tr>
        <td>Bảng lương & In phiếu lương</td>
        <td><code>/personnel/payroll</code></td>
        <td><code>payroll-page.tsx</code>, <code>print-view.tsx</code></td>
        <td><code>personnel/personnel.service.ts</code></td>
        <td><code>Payroll</code>, <code>PayrollItem</code>, <code>ServiceIncentive</code></td>
      </tr>

      <tr>
        <td rowspan="2"><strong>Cổng Khách Hàng & AI</strong></td>
        <td>Đặt lịch khám trực tuyến</td>
        <td><code>/booking</code></td>
        <td><code>customer-booking-page.tsx</code></td>
        <td><code>ai-assistant/ai-assistant.controller.ts</code></td>
        <td><code>Intake</code>, <code>Patient</code>, <code>DentalService</code></td>
      </tr>
      <tr>
        <td>Tư vấn AI Qwen2.5</td>
        <td><code>/booking</code> (Khung chat)</td>
        <td><code>customer-booking-page.tsx</code></td>
        <td><code>ai-assistant/ai-assistant.service.ts</code></td>
        <td><code>AiConsultationKnowledge</code>, <code>DentalService</code></td>
      </tr>
    </tbody>
  </table>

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
