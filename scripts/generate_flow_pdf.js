/**
 * DentalKhoi ERP & EMR - Standard Operating Flow Generator (Flow-v0.10.pdf)
 * Tài liệu luồng thực hiện chuẩn cho tất cả các Role và chức năng để đạt kết quả đúng.
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const CHROME_PATH = fs.existsSync('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe')
  ? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
  : 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';

const OUTPUT_DIR = path.resolve('Document', 'User guide');
const PDF_OUTPUT_PATH = path.join(OUTPUT_DIR, 'Flow.pdf');
const PDF_V10_PATH = path.join(OUTPUT_DIR, 'Flow-v0.17.pdf');
const TEMP_HTML_PATH = path.resolve('temp_flow_spec.html');

if (!fs.existsSync(OUTPUT_DIR)) {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
}

const roles = [
  {
    code: 'ROLE 0',
    title: 'Khách hàng / Bệnh nhân (Cổng Đặt lịch & Trợ lý AI)',
    route: '/booking',
    account: 'Công khai (Không cần đăng nhập)',
    flows: [
      {
        name: 'Luồng 1: Tư vấn triệu chứng & Bảng giá qua Trợ lý AI',
        steps: [
          'Truy cập trang /booking -> khung chat "Trợ lý AI DentalKhoi" ở cột phải (trên điện thoại bấm nút tròn nổi góc dưới phải).',
          'Nhập câu hỏi triệu chứng hoặc chọn gợi ý nhanh (hoặc bấm "Nạp tri thức DB" để đồng bộ bảng giá dịch vụ mới nhất).',
          'Hệ thống ưu tiên gọi Ollama Local (qwen2.5:7b-instruct); nếu Ollama offline sẽ tự động fallback sang tra cứu bảng AiConsultationKnowledge trong SQL Server.',
          'Bấm nút "Áp dụng vào đơn đặt lịch" trên thẻ dịch vụ AI gợi ý để tự động điền Dịch vụ mong muốn sang form bên trái.',
        ],
        expected: 'Trợ lý AI trả về tư vấn lâm sàng, khoảng giá đúng DB và tự động đồng bộ dịch vụ vào form đặt lịch.',
      },
      {
        name: 'Luồng 2: Đặt lịch khám trực tuyến & Kiểm tra giờ làm việc bác sĩ',
        steps: [
          'Điền đầy đủ Họ tên, Số điện thoại, Ngày sinh (dd/mm/yyyy), Dịch vụ mong muốn.',
          'Chọn Bác sĩ khám (theo lịch làm việc), Ngày hẹn khám và Khung giờ mong muốn.',
          'Nhập Triệu chứng / Nhu cầu khám ban đầu và Mức độ ưu tiên (Thường / Khẩn cấp).',
          'Bấm "Xác nhận Đặt Lịch Khám Trực Tuyến".',
        ],
        expected: 'Nếu khung giờ nằm ngoài lịch làm việc của bác sĩ trong DB -> hệ thống thông báo "Ngoài giờ làm việc" và chặn gửi. Nếu hợp lệ -> tạo hồ sơ MBN + phiếu TNK chờ tiếp nhận ở quầy Lễ tân.',
      },
    ],
  },
  {
    code: 'ROLE 1',
    title: 'Đăng nhập & Chấm công chung (Tất cả nhân sự nội bộ)',
    route: '/login & Thanh Header mọi phân hệ',
    account: 'admin, hr, reception, doctor-minh, warehouse, accounting (Mật khẩu: Dental@123)',
    flows: [
      {
        name: 'Luồng 1: Đăng nhập & Điều hướng theo Role',
        steps: [
          'Truy cập /login, nhập Tên đăng nhập & Mật khẩu (hoặc bấm chọn nhanh tài khoản thử nghiệm) -> bấm "Đăng nhập".',
          'Backend xác thực bcryptjs, cấp JWT Token và trả về role tương ứng.',
          'Frontend lưu phiên đăng nhập và tự động chuyển hướng vào trang chính của đúng Role (/admin, /reception, /doctor, /warehouse, /accounting, /hr).',
        ],
        expected: 'Truy cập đúng phân hệ được phân quyền; các đường dẫn trái role sẽ bị chặn bởi Guard.',
      },
      {
        name: 'Luồng 2: Check-in / Check-out chấm công hàng ngày',
        steps: [
          'Tại thanh Header góc trên bên phải, bấm nút xanh "Check-in" khi bắt đầu ca làm việc.',
          'Khi kết thúc ca làm việc, bấm nút cam "Check-out".',
        ],
        expected: 'Hệ thống tự động tính buổi sáng/chiều (0.5 hoặc 1.0 công), số phút đi trễ và số giờ tăng ca (làm tròn 2 chữ số thập phân) vào bảng AttendanceRecord.',
      },
    ],
  },
  {
    code: 'ROLE 2',
    title: 'Nhân viên Tiếp nhận & Thu ngân',
    route: '/reception/*',
    account: 'reception / reception-hoa / reception-mai (RECEPTION_STAFF)',
    flows: [
      {
        name: 'Luồng 1: Tạo/Cập nhật Hồ sơ Bệnh nhân (/reception/patients)',
        steps: [
          'Nhập Họ tên, Ngày sinh (DatePicker chuẩn dd/mm/yyyy), Giới tính, Số điện thoại, Số CCCD (12 chữ số), Địa chỉ.',
          'Bấm "Lưu hồ sơ bệnh nhân".',
        ],
        expected: 'Hệ thống kiểm tra CCCD (12 số, mã tỉnh 001–096, thế kỷ/giới tính & năm sinh) -> sinh mã MBN tự động (MBNyyyyddMM/xxxx).',
      },
      {
        name: 'Luồng 2: Lập phiếu tiếp nhận & Chọn dịch vụ (/reception/intakes/new -> /reception/services)',
        steps: [
          'Chọn Bệnh nhân, nhập Triệu chứng ban đầu, chọn Mức độ ưu tiên (Thường hoặc Ưu tiên; nếu Ưu tiên bắt buộc nhập Lý do) -> bấm "Tạo phiếu & chọn dịch vụ".',
          'Tại /reception/services: Chọn dịch vụ nha khoa, số lượng và Bác sĩ phụ trách (phòng khám tự động lấy theo lịch trực hôm nay) -> bấm "Lưu & chuyển thanh toán".',
        ],
        expected: 'Phiếu tiếp nhận chuyển từ DRAFT sang READY (sẵn sàng thu ngân).',
      },
      {
        name: 'Luồng 3: Thanh toán (Tiền mặt / VNPAY / MoMo) (/reception/payment)',
        steps: [
          'Tiền mặt: Chọn "Tiền mặt" -> bấm "Xác nhận thanh toán" -> tự động chuyển sang Bước 5 (/reception/receipt).',
          'VNPAY / MoMo: Chọn "VNPAY" hoặc "MoMo" -> bấm "Thanh toán qua VNPAY / MoMo" -> hoàn tất trên cổng Sandbox -> tự động quay về /reception/payment?momo=success&orderId=... để xác thực HMAC và chuyển sang Bước 5.',
          'Trường hợp lỡ tắt cửa sổ MoMo/VNPAY khi đang PENDING: Bấm nút "Mở lại màn hình thanh toán MoMo / VNPAY" ngay trên banner vàng hoặc nút chính cột phải để mở lại cổng thanh toán.',
        ],
        expected: 'Giao dịch xác nhận PAID, mở khóa bước cấp STT hàng đợi và đồng bộ sự kiện thu tiền sang AccountingOutbox.',
      },
      {
        name: 'Luồng 4: Cấp STT, In phiếu & Chuyển bác sĩ (/reception/receipt -> /reception/transfer)',
        steps: [
          'Tại /reception/receipt: Hệ thống cấp STT (VD: 0001) qua transaction Serializable, bấm "In phiếu" (PDF) hoặc "Xuất Excel".',
          'Tại /reception/transfer: Bấm "Chuyển bác sĩ" để đẩy hồ sơ vào hàng đợi của bác sĩ điều trị.',
        ],
        expected: 'Phiếu chuyển sang trạng thái TRANSFERRED và xuất hiện ngay trên hàng đợi Bước 1 của Bác sĩ.',
      },
    ],
  },
  {
    code: 'ROLE 3',
    title: 'Bác sĩ điều trị (Quy trình khám 4 bước)',
    route: '/doctor',
    account: 'doctor-minh / doctor-lan / doctor-huy (DOCTOR)',
    flows: [
      {
        name: 'Bước 1: Hàng đợi tiếp nhận & Gọi bệnh nhân',
        steps: [
          'Kiểm tra Phòng trực tự động trên header (theo phân công ca).',
          'Bấm "Gọi STT tiếp theo" (hệ thống luôn gọi STT nhỏ nhất, hiển thị nhãn Ưu tiên để bác sĩ nhận biết).',
          'Ngoại lệ: Có thể bấm "Vắng mặt" (ABSENT) hoặc nút "Từ chối / Ngừng khám" (bắt buộc nhập lý do) ở mọi bước.',
        ],
        expected: 'Mở ca khám DoctorExamination (IN_PROGRESS) và chuyển sang Bước 2.',
      },
      {
        name: 'Bước 2: Chỉ định Vật tư y tế tiêu hao (VTYT)',
        steps: [
          'Chọn vật tư y tế tiêu hao theo định mức dịch vụ (ServiceSupplyNorm) hoặc bổ sung vật tư thực tế.',
          'Gắn từng dòng vật tư với dịch vụ tương ứng -> bấm "Lưu vật tư & Tiếp tục".',
        ],
        expected: 'Hệ thống giữ chỗ vật tư (SupplyReservation) theo lô khả dụng mà không hiển thị giá vốn nhập kho.',
      },
      {
        name: 'Bước 3: Tóm tắt kết quả & In phiếu khám',
        steps: [
          'Nhập đầy đủ 3 trường bắt buộc: (1) Tóm tắt kết quả khám, (2) Phương pháp điều trị, (3) Hướng điều trị tiếp theo.',
          'Bấm "Lưu kết quả" và có thể bấm "In phiếu khám (PDF)" hoặc "Xuất Excel".',
        ],
        expected: 'Lưu ExaminationResult thành công và mở khóa tab Bước 4 (Ghi sổ). Nếu thiếu 1 trong 3 mục, Bước 4 bị khóa.',
      },
      {
        name: 'Bước 4: Ghi sổ & Hoàn thành ca khám',
        steps: [
          'Kiểm tra lại thông tin dịch vụ, vật tư tiêu hao và kết quả lâm sàng.',
          'Bấm "Ghi sổ & Hoàn thành ca khám".',
        ],
        expected: 'Trừ tồn kho thực tế theo FEFO/FIFO (tạo phiếu XVT), đẩy doanh thu & giá vốn vào AccountingOutbox, tính thưởng 2% Bác sĩ + 2% Tiếp nhận và đóng ca COMPLETED.',
      },
    ],
  },
  {
    code: 'ROLE 4',
    title: 'Quản lý Kho (Theo lô & Hạn dùng FEFO/FIFO)',
    route: '/warehouse/*',
    account: 'warehouse (WAREHOUSE_MANAGEMENT)',
    flows: [
      {
        name: 'Luồng 1: Tổng quan & Xuất hủy lô hết hạn (/warehouse)',
        steps: [
          'Theo dõi 3 nhóm vật tư (VTYT thường, Thuốc & vật tư vô cảm, Văn phòng phẩm), cảnh báo dưới mức tối thiểu và cảnh báo hạn dùng.',
          'Với lô đã hết hạn: Bấm "Xuất hủy lô hết hạn" và nhập lý do hủy.',
        ],
        expected: 'Lô hết hạn bị trừ khỏi tồn khả dụng và sao lưu sang bảng InventoryBatchDeleted phục vụ kiểm toán.',
      },
      {
        name: 'Luồng 2: Tra cứu Chi tiết vật tư & Lô (/warehouse/details)',
        steps: [
          'Tab 1: Xem danh mục vật tư, bấm vào số lô để mở chi tiết từng lô (ngày nhập, HSD, mã phiếu MVT gốc).',
          'Tab 2: Xem lịch sử sử dụng phòng khám theo bác sĩ/phòng. Tab 3: Xem danh sách đã xuất hủy.',
        ],
        expected: 'Hiển thị chính xác tồn theo lô, hỗ trợ xuất Excel tồn kho và lịch sử sử dụng.',
      },
      {
        name: 'Luồng 3: Lập phiếu Nhập kho MVT (/warehouse/transactions)',
        steps: [
          'Bấm "+ Nhập kho (MVT)", chọn Nhà cung cấp (hoặc "+ Thêm NCC"), chọn vật tư, nhập SL nhập, SL quy đổi, Số lô, Hạn dùng (DatePicker dd/mm/yyyy), Đơn giá chưa VAT và VAT%.',
          'Bấm "Lưu & Chuyển Kế toán duyệt" (phiếu ở trạng thái PENDING_APPROVAL).',
        ],
        expected: 'Phiếu MVT được chuyển sang phân hệ Kế toán (/accounting/warehouse-receipts) để duyệt trước khi tăng tồn kho.',
      },
      {
        name: 'Luồng 4: Lập phiếu Xuất kho XVT, In phiếu & Ghi sổ (/warehouse/transactions)',
        steps: [
          'Bấm "+ Xuất kho (XVT)", chọn hình thức (Dùng cho bệnh nhân / Cấp phát nội bộ / Xuất hủy), chọn vật tư, số lượng và chế độ "Tự động xuất theo FEFO/FIFO" (hoặc chọn lô thủ công hợp lệ) -> "Lưu phiếu xuất nháp".',
          'Bấm nút "In phiếu" (bắt buộc in ít nhất 1 lần để ghi nhận WarehousePrintLog).',
          'Sau khi đã in, bấm "Ghi sổ" (Post).',
        ],
        expected: 'Chặn ghi sổ nếu chưa in phiếu. Khi ghi sổ thành công: trừ tồn lô theo FEFO/FIFO, ghi sổ kho StockLedgerEntry và đẩy giá vốn vào AccountingOutbox.',
      },
    ],
  },
  {
    code: 'ROLE 5',
    title: 'Kế toán ERP (Hạch toán kép & Kiểm soát)',
    route: '/accounting/*',
    account: 'accounting / accounting-staff (ACCOUNTING_STAFF)',
    flows: [
      {
        name: 'Luồng 1: Duyệt phiếu nhập kho từ Kho (/accounting/warehouse-receipts)',
        steps: [
          'Vào tab "Duyệt nhập kho", kiểm tra danh sách phiếu MVT ở trạng thái Chờ duyệt.',
          'Kiểm tra số lượng, đơn giá, VAT%, số lô, HSD -> bấm "Duyệt nhập kho" (hoặc "Từ chối" kèm lý do).',
        ],
        expected: 'Tăng tồn kho thực tế vào InventoryBatch, ghi sổ kho, sinh công nợ phải trả NCC và đẩy bút toán kép vào sổ cái.',
      },
      {
        name: 'Luồng 2: Quản lý Thu chi & Đối chiếu Hóa đơn (/accounting/cash, /accounting/invoices)',
        steps: [
          'Tại /accounting/cash: Xem Sổ dòng tiền (Thực thu & Thực chi) và tab Tổn thất (xuất hủy); bấm "+ Lập phiếu chi tiền" để ghi nhận chi vật tư/labo/hành chính.',
          'Tại /accounting/invoices: Bấm "+ Thêm hóa đơn NCC" để nhập hóa đơn tài chính và gắn đối chiếu nhiều-nhiều với các phiếu nhập kho đã ghi sổ.',
        ],
        expected: 'Dòng tiền thực tế tách bạch hoàn toàn với tổn thất không dòng tiền; hóa đơn NCC đối khớp chính xác.',
      },
      {
        name: 'Luồng 3: Quản trị Công nợ & Kiểm soát khóa kỳ (/accounting/debts, /accounting/controls)',
        steps: [
          'Tại /accounting/debts: Chọn khoản nợ Chưa trả -> bấm "Thanh toán" để thu nợ bệnh nhân hoặc chi trả NCC/lương nhân viên.',
          'Tại /accounting/controls: Thực hiện Kiểm quỹ cuối ngày, Duyệt hoàn tiền (độc lập SoD) và Khóa kỳ kế toán theo tháng.',
        ],
        expected: 'Mọi thao tác sửa/hạch toán vào tháng đã khóa đều bị chặn; mọi thay đổi lưu vết vào Nhật ký kiểm toán bất biến.',
      },
    ],
  },
  {
    code: 'ROLE 6',
    title: 'Hành chính Nhân sự & Quản trị viên (HR & Admin)',
    route: '/hr/* & /admin',
    account: 'hr (HR) / admin (ADMIN)',
    flows: [
      {
        name: 'Luồng 1: Quản lý Hồ sơ nhân sự & Phân quyền SoD (/hr/employees, /hr/access)',
        steps: [
          'Tại /hr/employees: Tạo hồ sơ nhân viên (NV-xxxx), cập nhật lương cơ bản, phụ cấp cố định, hợp đồng.',
          'Tại /hr/access: Cấp tài khoản đăng nhập và gán vai trò. Nếu gán cặp vai trò nhạy cảm (VD: Kế toán + Kho hoặc Kế toán + Tiếp nhận) hệ thống tự động chặn theo quy tắc kiểm soát nội bộ SoD.',
        ],
        expected: 'Nhân viên và tài khoản được liên kết đồng bộ, đảm bảo phân tách trách nhiệm giữa các bộ phận.',
      },
      {
        name: 'Luồng 2: Thiết lập Thời gian làm việc & Chấm công/Phân ca (/hr/working-hours, /hr/attendance)',
        steps: [
          'Tại /hr/working-hours: Thiết lập 3 mốc chuẩn (Giờ vào < Mốc phân buổi < Giờ tan, VD: 08:00 < 12:00 < 18:00) -> "Lưu cấu hình" -> bấm "Xếp lịch T2 - T7 theo giờ HR".',
          'Tại /hr/attendance: Kiểm tra Bảng chấm công hàng ngày, bổ sung/sửa công (HR Bổ sung / Sửa công), xem Báo cáo tháng theo nhân viên (tổng công thực tế & giờ tăng ca) và Khóa công tháng.',
        ],
        expected: 'Tổng công thực tế và giờ tăng ca đã duyệt được chốt chính xác làm đầu vào cho Bảng lương.',
      },
      {
        name: 'Luồng 3: Quản lý Thưởng dịch vụ 2% & Bảng lương (/hr/incentives, /hr/payroll)',
        steps: [
          'Tại /hr/incentives: Bấm "Đồng bộ thưởng từ ca khám" để tổng hợp thưởng 2% cho Bác sĩ điều trị và 2% cho Tiếp nhận chỉ định.',
          'Tại /hr/payroll: Bấm "+ Lập bảng lương mới" -> hệ thống tự kéo Công thực tế, Thời gian tăng ca (tự tính tiền tăng ca 150%/200%), Thưởng 2% và Bảo hiểm.',
          'Bấm icon Chỉnh sửa trên từng nhân viên (nếu cần điều chỉnh phụ cấp, thưởng khác hoặc bấm "Tính X.XXh x 150%" cho tăng ca).',
          'Người duyệt độc lập (khác người lập) bấm "Duyệt bảng lương" -> "Chốt khóa sổ" (LOCKED) để tự động đẩy công nợ lương sang Kế toán; có thể In phiếu lương A5 hoặc Hủy bảng lương (lưu vết).',
        ],
        expected: 'Quy trình DRAFT -> APPROVED -> LOCKED chặt chẽ (chặn nhảy cóc 1->3; sửa khi APPROVED tự lùi về DRAFT; khóa sổ tạo công nợ lương bên Kế toán).',
      },
    ],
  },
];

const htmlContent = `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8">
  <title>DentalKhoi ERP & EMR - Luồng Thực Hiện Chuẩn Theo Role (v0.10)</title>
  <style>
    @page {
      size: A4 portrait;
      margin: 12mm 12mm 14mm 12mm;
    }
    * { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    body {
      font-family: "Segoe UI", Arial, sans-serif;
      color: #0f172a;
      font-size: 10.5pt;
      line-height: 1.45;
      margin: 0;
    }
    .cover {
      background: linear-gradient(135deg, #4338ca, #6366f1);
      color: #ffffff;
      padding: 20px 24px;
      border-radius: 12px;
      margin-bottom: 18px;
    }
    .cover h1 { margin: 0 0 6px 0; font-size: 18pt; letter-spacing: -0.02em; }
    .cover p { margin: 0; font-size: 10pt; opacity: 0.92; }
    .meta {
      display: flex;
      justify-content: space-between;
      margin-top: 10px;
      font-size: 9pt;
      border-top: 1px solid rgba(255,255,255,0.25);
      padding-top: 8px;
    }
    .role-card {
      border: 1px solid #cbd5e1;
      border-radius: 10px;
      margin-bottom: 16px;
      overflow: hidden;
      page-break-inside: avoid;
    }
    .role-header {
      background: #f1f5f9;
      padding: 10px 14px;
      border-bottom: 1px solid #cbd5e1;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .role-badge {
      background: #4f46e5;
      color: #ffffff;
      font-weight: 700;
      font-size: 8.5pt;
      padding: 2px 8px;
      border-radius: 999px;
      margin-right: 8px;
    }
    .role-title { font-weight: 700; font-size: 11.5pt; color: #1e293b; }
    .role-meta { font-size: 8.8pt; color: #475569; padding: 6px 14px; background: #f8fafc; border-bottom: 1px solid #e2e8f0; }
    .flow-block { padding: 10px 14px; border-bottom: 1px dashed #e2e8f0; }
    .flow-block:last-child { border-bottom: none; }
    .flow-name { font-weight: 700; color: #312e81; margin-bottom: 5px; font-size: 10.2pt; }
    ol { margin: 4px 0 6px 18px; padding: 0; }
    li { margin-bottom: 3px; }
    .expected {
      background: #ecfdf5;
      border-left: 3px solid #10b981;
      padding: 6px 10px;
      font-size: 9.5pt;
      color: #065f46;
      border-radius: 4px;
    }
    code {
      background: #eef2ff;
      color: #3730a3;
      padding: 1px 4px;
      border-radius: 4px;
      font-family: Consolas, monospace;
      font-size: 9pt;
    }
  </style>
</head>
<body>
  <div class="cover">
    <h1>TÀI LIỆU LUỒNG THỰC HIỆN CHUẨN THEO ROLE (STANDARD FLOW)</h1>
    <p>Hệ thống Quản lý Phòng khám Nha khoa tích hợp ERP &amp; Bảo mật EMR — DentalKhoi</p>
    <div class="meta">
      <span>Phiên bản đồng bộ: <strong>v0.17</strong></span>
      <span>Môi trường: React 19 + NestJS 12 + SQL Server + Ollama qwen2.5:7b-instruct</span>
      <span>Ngày cập nhật: 21/12/2026</span>
    </div>
  </div>

  ${roles
    .map(
      (r) => `
    <div class="role-card">
      <div class="role-header">
        <div><span class="role-badge">${r.code}</span><span class="role-title">${r.title}</span></div>
        <code>${r.route}</code>
      </div>
      <div class="role-meta"><strong>Tài khoản thử nghiệm:</strong> ${r.account}</div>
      ${r.flows
        .map(
          (f) => `
        <div class="flow-block">
          <div class="flow-name">${f.name}</div>
          <ol>
            ${f.steps.map((s) => `<li>${s}</li>`).join('')}
          </ol>
          <div class="expected"><strong>Kết quả chuẩn mong đợi:</strong> ${f.expected}</div>
        </div>
      `
        )
        .join('')}
    </div>
  `
    )
    .join('')}
</body>
</html>`;

fs.writeFileSync(TEMP_HTML_PATH, htmlContent, 'utf-8');
console.log('Generating Flow PDF...');

execSync(
  `"${CHROME_PATH}" --headless --disable-gpu --no-sandbox --print-to-pdf="${PDF_OUTPUT_PATH}" --no-pdf-header-footer "${TEMP_HTML_PATH}"`,
  { stdio: 'inherit' }
);

fs.copyFileSync(PDF_OUTPUT_PATH, PDF_V10_PATH);
if (fs.existsSync(TEMP_HTML_PATH)) {
  fs.unlinkSync(TEMP_HTML_PATH);
}

console.log(`SUCCESS: Created ${PDF_OUTPUT_PATH} and ${PDF_V10_PATH}`);
