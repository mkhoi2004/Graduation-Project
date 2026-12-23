/**
 * DentalKhoi ERP - Cẩm Nang Thuyết Trình Theo Từng Trang Slide (19 Slides - PPTX mới)
 * Nguồn slide: Document/Document/ĐATN_1150080059_Trần_Nguyễn_Minh_Khôi.pptx
 * Phiên bản v0.18: Cập nhật theo PPTX 19 slides mới nhất và tab Lịch sử khám bệnh (EMR).
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const CHROME_PATH = fs.existsSync('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe')
  ? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
  : 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';

const OUTPUT_DIR = path.resolve('Document', 'User guide');
const PDF_OUTPUT_PATH = path.join(OUTPUT_DIR, 'Cam_Nang_Thuyet_Trinh_Tung_Slide.pdf');
const PDF_VERSIONED_PATH = path.join(OUTPUT_DIR, 'Cam_Nang_Thuyet_Trinh_Tung_Slide-v0.18.pdf');
const TEMP_HTML_PATH = path.resolve('temp_presentation_guide.html');

if (!fs.existsSync(OUTPUT_DIR)) {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
}

const slides = [
  {
    num: 1,
    total: 19,
    part: 'TRANG BÌA',
    time: '0:30',
    title: 'Trang bìa ĐATN: Quản lý Phòng khám Nha khoa tích hợp ERP & Bảo mật EMR',
    speech:
      'Kính thưa Quý Thầy Cô Hội đồng, em tên là Trần Nguyễn Minh Khôi, MSSV 1150080059, lớp 11_ĐH_CNPM1. Hôm nay em xin trình bày Đồ án Tốt nghiệp với đề tài: "Nghiên cứu và xây dựng hệ thống quản lý phòng khám nha khoa tích hợp ERP và bảo mật EMR", dưới sự hướng dẫn của cô ThS. Đinh Thị Hồng Loan.',
    breakdown: [
      { label: 'Tên đề tài', detail: 'Nhấn mạnh 2 trụ cột: Tích hợp ERP (liên thông Tiếp nhận – Kho – Kế toán – Nhân sự) và Bảo mật EMR (hồ sơ bệnh án điện tử).' },
      { label: 'Thông tin thực hiện', detail: 'Sinh viên Trần Nguyễn Minh Khôi (MSSV: 1150080059, lớp 11_ĐH_CNPM1, khóa 2022–2027), GVHD: ThS. Đinh Thị Hồng Loan.' }
    ],
    codeRefs: [
      'README.md',
      'Document/Document/ĐATN_1150080059_Trần_Nguyễn_Minh_Khôi.pptx'
    ],
    qa: 'Chuyển nhanh sang Slide 2.'
  },
  {
    num: 2,
    total: 19,
    part: 'NỘI DUNG TRÌNH BÀY (02 / 23)',
    time: '0:30',
    title: 'Bốn phần chính theo cấu trúc báo cáo (4 ô số 01 → 04)',
    speech:
      'Nội dung báo cáo của em gồm bốn phần chính: Phần 1 Tổng quan đề tài, hành lang pháp lý EMR và công nghệ nền tảng; Phần 2 Phân tích thiết kế 7 vai trò, quy trình khép kín, kiến trúc 4 tầng, CSDL và bảo mật; Phần 3 Cài đặt thực nghiệm Vercel + ngrok, giao diện và kiểm thử Vitest; và Phần 4 là Kết luận, hạn chế và định hướng mở rộng.',
    breakdown: [
      { label: 'Ô 01 – Tổng quan', detail: 'Bài toán thực tiễn, hành lang pháp lý EMR và công nghệ nền tảng.' },
      { label: 'Ô 02 – Phân tích thiết kế', detail: '7 vai trò, quy trình khép kín, kiến trúc 4 tầng, CSDL 84 bảng & bảo mật.' },
      { label: 'Ô 03 – Cài đặt & Thực nghiệm', detail: 'Triển khai Vercel + ngrok, giao diện thực tế và kết quả kiểm thử Vitest.' },
      { label: 'Ô 04 – Kết luận', detail: 'Kết quả đạt được, hạn chế hiện tại và định hướng mở rộng.' }
    ],
    codeRefs: [
      'apps/web/src/App.tsx',
      'apps/api/src/app.module.ts'
    ],
    qa: 'Giữ nhịp nhanh, không đọc lại nguyên văn từng ô.'
  },
  {
    num: 3,
    total: 19,
    part: '1. TỔNG QUAN (03 / 23)',
    time: '0:45',
    title: 'Bài toán thực tiễn và mục tiêu đề tài (3 khối + Phạm vi thực nghiệm)',
    speech:
      'Thực tế nhiều phòng khám nha khoa còn quản lý rời rạc giữa lịch khám, kho vật tư và sổ kế toán, dễ thất thoát vật tư hết hạn, lệch quỹ và thiếu quy trình xử lý sai sót. Về pháp lý, Luật 15/2023/QH15 và Thông tư 13/2025/TT-BYT đặt ra lộ trình triển khai EMR. Vì vậy đề tài xây dựng nền tảng DentalKhoi hợp nhất 7 phân hệ khép kín, kèm phạm vi thực nghiệm chạy MoMo/VNPay Sandbox và lưu chứng từ PDF tập trung tại máy chủ nội bộ.',
    breakdown: [
      { label: 'Khối 1 (!) – Nhu cầu & Pháp lý', detail: 'Hợp nhất khám chữa bệnh (EMR) với vận hành (ERP), đáp ứng Luật 15/2023/QH15 và Thông tư 13/2025/TT-BYT.' },
      { label: 'Khối 2 (×) – Khó khăn hiện có', detail: 'Dữ liệu phân mảnh, dễ thất thoát vật tư hết hạn; lệch đối soát quỹ và thiếu cơ chế xử lý sai sót.' },
      { label: 'Khối 3 (✓) – Giải pháp DentalKhoi', detail: 'Khép kín 7 phân hệ trên SQL Server; tích hợp AI tư vấn cục bộ (có fallback DB) và thanh toán HMAC.' },
      { label: 'Dòng ghi chú – Phạm vi thực nghiệm', detail: 'MoMo/VNPay chạy môi trường Sandbox; chứng từ PDF lưu tập trung tại máy chủ nội bộ.' }
    ],
    codeRefs: [
      'apps/api/src/auth/password-hasher.ts -> BcryptPasswordHasher.hash(), compare() (cost 12)',
      'apps/api/src/reports/reports.controller.ts -> saveReport() | reports.service.ts -> saveReport() (chặn ../)'
    ],
    qa: 'Hỏi: Hệ thống đáp ứng Luật 15/2023/QH15 & Nghị định 13/2023/NĐ-CP thế nào? → Trả lời: Lưu cấu trúc EMR (kết luận 3 mục, lịch sử khám EMR riêng cho Bác sĩ, khóa ca isLocked, Audit Log), bảo mật JWT/bcrypt/RBAC, chặn Path Traversal và giữ DB nội bộ.'
  },
  {
    num: 4,
    total: 19,
    part: '1. TỔNG QUAN (04 / 23)',
    time: '0:45',
    title: 'So sánh giải pháp hiện có và điểm mới (Bảng 4 tiêu chí)',
    speech:
      'So với các phần mềm phòng khám truyền thống thường tách rời kho và quy trình khám, DentalKhoi giải quyết 4 điểm khác biệt: tự động giữ chỗ và xuất kho FEFO/FIFO; cấp STT khóa Serializable chống trùng và khám 4 bước kèm lịch sử EMR; tích hợp MoMo SHA256 & VNPay SHA512; và có quy trình ngược trả ca, hoàn nhập kho RETURN_IN, duyệt hoàn tiền 2 cấp thay vì xóa tay.',
    breakdown: [
      { label: 'Dòng 1 – Liên thông Kho', detail: 'Truyền thống: trừ kho thủ công, dễ lệch tồn ↔ DentalKhoi: tự động giữ chỗ & xuất FEFO/FIFO.' },
      { label: 'Dòng 2 – Hàng đợi & Bệnh án EMR', detail: 'Truyền thống: dễ trùng STT, thiếu tra cứu bệnh sử ↔ DentalKhoi: khóa Serializable, khám 4 bước & lịch sử EMR.' },
      { label: 'Dòng 3 – Thanh toán Online', detail: 'Truyền thống: tiền mặt/chuyển khoản tay ↔ DentalKhoi: MoMo (SHA256) & VNPay (SHA512).' },
      { label: 'Dòng 4 – Xử lý sai sót', detail: 'Truyền thống: xóa tay dễ sai sổ quỹ & kho ↔ DentalKhoi: trả ca, RETURN_IN & duyệt hoàn tiền 2 cấp.' },
      { label: 'Điểm mới chốt slide', detail: 'Khép kín lâm sàng – kho – kế toán – nhân sự; AI cục bộ bảo vệ riêng tư dữ liệu bệnh nhân.' }
    ],
    codeRefs: [
      'apps/api/src/reception/reception-queue.service.ts (Serializable) | doctor.controller.ts -> getPatientMedicalHistory()',
      'apps/api/src/warehouse/warehouse.service.ts -> post(), disposeBatch() | warehouse-domain.ts (FEFO/FIFO)',
      'apps/api/src/doctor/stubs/warehouse-stub.service.ts (Hoàn nhập kho RETURN_IN)'
    ],
    qa: 'Nếu Hội đồng hỏi về AI cục bộ: giải thích đây là chạy suy luận (inference) tại máy nội bộ qua Ollama cổng 11434 để không gửi triệu chứng ra cloud, kết hợp nạp động bảng giá từ SQL Server (không cần train lại).'
  },
  {
    num: 5,
    total: 19,
    part: '1. TỔNG QUAN (05 / 23)',
    time: '0:45',
    title: 'Công nghệ lựa chọn và vai trò (Bảng 5 thành phần)',
    speech:
      'Hệ thống đồng nhất TypeScript từ Frontend đến Backend: Giao diện dùng React 19, Vite 8, Tailwind v4 kèm jsPDF và html2canvas-pro; Backend dùng NestJS 12, JWT, Helmet kiểm soát RBAC/SoD; CSDL là MS SQL Server + Prisma ORM v6; Trợ lý AI dùng Ollama Qwen 2.5 kèm DB Fallback; và thanh toán MoMo/VNPay qua Vercel + ngrok HTTPS.',
    breakdown: [
      { label: 'Dòng 1 – Giao diện Web', detail: 'React 19 · Vite 8 · Tailwind v4: SPA theo vai trò, xuất PDF/Excel (jsPDF, html2canvas-pro).' },
      { label: 'Dòng 2 – Backend API', detail: 'NestJS 12 · JWT · Helmet: REST API, kiểm soát RBAC/SoD, chống spam & Path Traversal.' },
      { label: 'Dòng 3 – Cơ sở dữ liệu', detail: 'SQL Server · Prisma ORM v6: 84 bảng nghiệp vụ + 26 bảng lưu vết, khóa Serializable.' },
      { label: 'Dòng 4 – Trợ lý AI', detail: 'Ollama Qwen 2.5 + DB Fallback: tư vấn triệu chứng nội bộ, tra bảng giá & đặt lịch trực tuyến.' },
      { label: 'Dòng 5 – Thanh toán & Demo', detail: 'MoMo/VNPay · Vercel + ngrok: xác thực chữ ký IPN qua đường hầm HTTPS tĩnh.' }
    ],
    codeRefs: [
      'apps/web/src/lib/report-storage.ts (html2canvas-pro + jsPDF) | reception-excel.ts | summary-excel.ts',
      'apps/api/src/app.setup.ts -> configureApp() (Helmet, ValidationPipe whitelist, 2mb/25mb)',
      'apps/api/src/payments/momo-signature.ts (SHA256) | vnpay-signature.ts (SHA512)'
    ],
    qa: 'Hỏi: jsPDF & html2canvas-pro làm gì? → Trả lời: html2canvas-pro chụp template phiếu HTML/CSS thành ảnh, jsPDF đóng gói thành file PDF gửi về /api/reports/save.'
  },
  {
    num: 6,
    total: 19,
    part: '2. PHÂN TÍCH THIẾT KẾ (06 / 23)',
    time: '0:50',
    title: 'Phân quyền 7 tài khoản vai trò và nguyên tắc SoD (Bảng 7 dòng)',
    speech:
      'Hệ thống tách rõ 1 cổng khách hàng công khai và 7 tài khoản vai trò nội bộ. Trong đó, Bác sĩ được xem lịch sử khám EMR và kê vật tư (ẩn giá vốn); đặc biệt phân hệ Kế toán tách NV Kế toán lập thu chi với Kế toán trưởng duyệt chứng từ và khóa kỳ để tuân thủ nguyên tắc phân tách nhiệm vụ SoD; còn Admin IT chỉ quản trị tài khoản, Audit Log và đồng bộ tri thức.',
    breakdown: [
      { label: '1. Khách hàng (/booking)', detail: 'Không đăng nhập: hỏi AI, xem ca bác sĩ & đặt lịch khám trực tuyến.' },
      { label: '2. Tiếp nhận (/reception)', detail: 'Tài khoản reception: tạo MBN, kiểm CCCD, thu tiền, cấp STT & in A5.' },
      { label: '3. Bác sĩ (/doctor)', detail: 'Tài khoản doctor-minh: khám 4 bước, tra cứu lịch sử khám EMR, kê VTYT (ẩn giá vốn), in & ghi sổ.' },
      { label: '4. Quản lý kho (/warehouse)', detail: 'Tài khoản warehouse: tồn kho 4 nhóm FEFO, lập nhập MVT & xuất hủy.' },
      { label: '5. Nhân sự (/hr)', detail: 'Tài khoản hr: xếp ca T2–T7, chấm công, thưởng 2% & khóa lương.' },
      { label: '6. NV Kế toán & KTT (/accounting)', detail: 'Tài khoản accounting-staff / accounting (SoD): NV lập thu chi; KTT duyệt chứng từ & khóa kỳ.' },
      { label: '7. Quản trị IT (/admin)', detail: 'Tài khoản admin: khóa/mở tài khoản, Audit Log & đồng bộ tri thức AI.' }
    ],
    codeRefs: [
      'apps/api/src/auth/jwt-auth.guard.ts -> JwtAuthGuard.canActivate()',
      'apps/api/src/doctor/doctor-access.guard.ts -> DoctorAccessGuard.canActivate()',
      'apps/api/src/accounting/accounting.guard.ts | reception-access.guard.ts | warehouse.guard.ts | personnel.guard.ts'
    ],
    qa: 'Hỏi: Theo luật trong ERP ai được xem lịch sử khám bệnh? → Trả lời: Chỉ Bác sĩ điều trị trực tiếp (và bệnh nhân đối với hồ sơ của mình); Lễ tân/Kho/Kế toán/HR/Admin IT không xem nội dung chẩn đoán lâm sàng.'
  },
  {
    num: 7,
    total: 19,
    part: '2. PHÂN TÍCH THIẾT KẾ (07 / 23)',
    time: '0:45',
    title: 'Luồng nghiệp vụ khép kín từ Tiếp nhận đến Quản trị (4 chặng 1 → 4)',
    speech:
      'Quy trình vận hành chuẩn diễn ra qua 4 chặng nối tiếp nhau: Chặng 1 Tiếp nhận & Thu tiền sinh MBN, kiểm tra CCCD, thu tiền mặt/MoMo/VNPay và cấp STT Serializable; Chặng 2 Khám & Ghi sổ gọi STT, xem lịch sử EMR, kê VTYT, nhập kết luận in A5 và ghi sổ; Chặng 3 Quản lý Kho VTYT tự sinh phiếu xuất XVT, trừ kho theo FEFO/FIFO và cài định mức/hoàn nhập RETURN_IN; Chặng 4 Kế toán & Nhân sự ghi sổ kép Outbox, duyệt chứng từ khóa kỳ và đồng bộ thưởng 2% & lương.',
    breakdown: [
      { label: 'Chặng 1 – Tiếp nhận & Thu tiền', detail: 'Sinh MBN, kiểm CCCD → Thu Tiền mặt / MoMo / VNPay → Cấp STT Serializable, in A5.' },
      { label: 'Chặng 2 – Khám & Ghi sổ', detail: 'Gọi STT, xem lịch sử EMR → Kê VTYT, kết luận & in A5 → Ghi sổ trừ kho theo FEFO.' },
      { label: 'Chặng 3 – Quản lý Kho VTYT', detail: 'Tự sinh phiếu xuất XVT → Quản lý lô FEFO / FIFO → Định mức & hoàn nhập RETURN_IN.' },
      { label: 'Chặng 4 – Kế toán & Nhân sự', detail: 'Outbox ghi sổ kép tự động → Duyệt chứng từ & khóa kỳ (SoD) → Đồng bộ thưởng 2%, công & lương.' }
    ],
    codeRefs: [
      'POST /api/reception/intakes/:code/transfer -> reception-queue.service.ts (Serializable)',
      'POST /api/doctor/examinations/:id/complete -> doctor.service.ts -> completeExamination()',
      'POST /api/hr/incentives/sync -> personnel.controller.ts -> syncIncentives()'
    ],
    qa: 'Slide này giúp Hội đồng hình dung toàn bộ bức tranh end-to-end chỉ trong 45 giây.'
  },
  {
    num: 8,
    total: 19,
    part: '2. PHÂN TÍCH THIẾT KẾ (08 / 23)',
    time: '0:50',
    title: 'Quy trình ngược: xử lý sai sót không xóa dữ liệu (Bảng 5 tình huống)',
    speech:
      'Để bảo đảm tính bất biến kiểm toán, hệ thống không cho xóa trực tiếp chứng từ đã ghi sổ mà xử lý bằng 5 luồng ngược an toàn: sửa trực tiếp triệu chứng/phòng khi vé WAITING; Bác sĩ bấm Trả lại Tiếp nhận; hoàn tiền 2 cấp sinh bút toán đảo reversalOfId; Kế toán trưởng từ chối phiếu nhập MVT sai; và Mở khóa ca khám kèm hoàn nhập kho RETURN_IN đúng lô FEFO.',
    breakdown: [
      { label: 'Tình huống 1 – Sai triệu chứng/phòng (WAITING)', detail: 'Tại /reception/receipt: sửa trực tiếp trên phiếu chờ, giữ nguyên STT đã cấp (PATCH /api/reception/intakes/:code).' },
      { label: 'Tình huống 2 – Bác sĩ phát hiện sai thông tin', detail: 'Tại /doctor: bấm Trả lại Tiếp nhận (returnToReception) giữ nguyên hồ sơ để sửa.' },
      { label: 'Tình huống 3 – Khách hủy/giảm dịch vụ đã thu', detail: 'Tại /accounting (SoD): NV lập yêu cầu → KTT duyệt sinh bút toán đảo (reversalOfId).' },
      { label: 'Tình huống 4 – Thủ kho lập sai phiếu nhập MVT', detail: 'Tại /accounting: Kế toán trưởng bấm Từ chối nhập kho trả về sửa.' },
      { label: 'Tình huống 5 – Ca khám đã ghi sổ cần sửa lại', detail: 'Unlock + RETURN_IN: lưu Audit Log, đảo giá vốn & hoàn kho đúng lô FEFO.' }
    ],
    codeRefs: [
      'PATCH /api/reception/intakes/:code -> reception.controller.ts -> updateWaitingIntake()',
      'POST /api/doctor/examinations/:id/return-to-reception & unlock -> doctor.service.ts -> returnToReception(), unlockExamination()',
      'POST /api/accounting/refunds/:id/approve & reject -> accounting.controller.ts -> approveRefund(), rejectWarehouseReceipt()'
    ],
    qa: 'Hỏi: Khi mở khóa ca khám đã đóng thì tồn kho và giá vốn có bị lệch không? → Trả lời: Không, vì hệ thống hoàn nhập đúng lô FEFO đã xuất qua chứng từ RETURN_IN và ghi nhận bút toán đảo.'
  },
  {
    num: 9,
    total: 19,
    part: '2. PHÂN TÍCH THIẾT KẾ (09 / 23)',
    time: '0:35',
    title: 'Sơ đồ Use Case: Khách hàng và Tiếp nhận (2 sơ đồ)',
    speech:
      'Hai biểu đồ Use Case đại diện cho tuyến đầu: bên trái là Khách hàng tương tác với Trợ lý AI và đặt lịch hẹn theo ca trực bác sĩ; bên phải là Nhân viên Tiếp nhận kiểm tra CCCD 12 số, thu ngân đa kênh MoMo/VNPay và cấp STT hàng đợi.',
    breakdown: [
      { label: 'Sơ đồ trái – Use Case Khách hàng (/booking)', detail: 'Tư vấn AI, nạp tri thức DB, chọn bác sĩ theo lịch làm việc và đặt lịch trực tuyến.' },
      { label: 'Sơ đồ phải – Use Case Tiếp nhận (/reception)', detail: 'Quản lý hồ sơ MBN, kiểm tra CCCD, thanh toán Tiền mặt/MoMo/VNPay, cấp STT Serializable & in A5.' }
    ],
    codeRefs: [
      'apps/web/src/features/customer-portal/customer-booking-page.tsx',
      'apps/web/src/features/reception/reception-dashboard.tsx'
    ],
    qa: 'Đi nhanh, không đọc từng hình elip.'
  },
  {
    num: 10,
    total: 19,
    part: '2. PHÂN TÍCH THIẾT KẾ (10 / 23)',
    time: '0:40',
    title: 'Sơ đồ Activity: Thanh toán và Bác sĩ khám (2 sơ đồ)',
    speech:
      'Hai biểu đồ Activity minh họa phối hợp đa tác nhân: bên trái là luồng Thanh toán chỉ cấp STT và mở khóa in phiếu sau khi xác thực HMAC thành công; bên phải là quy trình Bác sĩ khám 4 bước gắn với giữ chỗ vật tư và trừ kho FEFO khi ghi sổ.',
    breakdown: [
      { label: 'Sơ đồ trái – Activity Luồng Thanh toán', detail: 'Lễ tân ↔ Hệ thống ↔ Cổng thanh toán: chặn ở bước xác thực HMAC trước khi ghi PAID và cấp STT.' },
      { label: 'Sơ đồ phải – Activity Bác sĩ khám bệnh', detail: 'Bác sĩ ↔ Hệ thống: gọi STT → kê VTYT (giữ chỗ) → nhập đủ 3 mục kết luận → ghi sổ trừ kho FEFO & Outbox.' }
    ],
    codeRefs: [
      'POST /api/payments/momo & /vnpay -> payments.controller.ts -> payments.service.ts',
      'POST /api/doctor/call-next & complete -> doctor.controller.ts -> callNextPatient(), completeExamination()'
    ],
    qa: 'Nhấn mạnh 2 chốt chặn: "Thanh toán xong mới cấp STT" và "Đủ 3 trường kết luận mới cho Ghi sổ".'
  },
  {
    num: 11,
    total: 19,
    part: '2. PHÂN TÍCH THIẾT KẾ (11 / 23)',
    time: '0:45',
    title: 'Kiến trúc tổng thể 4 tầng và giao tiếp hệ thống (4 khối 1, 2, 3a, 3b)',
    speech:
      'Hệ thống tổ chức theo kiến trúc Monorepo 4 khối trên sơ đồ: Tầng 1 Trình duyệt React 19 xuất PDF tại client và gắn header ngrok-skip; Tầng 2 Backend NestJS 12 với Swagger, JWT, RBAC, DTO whitelist và Outbox; Tầng 3a là SQL Server 84 bảng + 26 bảng audit chạy giao dịch ACID/Serializable; Tầng 3b là Ollama qwen2.5:7b (:11434) kèm Fallback DB và lưu trữ PDF sạch.',
    breakdown: [
      { label: 'Khối 1 – Trình duyệt (React 19)', detail: 'SPA theo thư mục features, xuất PDF tại client (html2canvas-pro + jsPDF), gắn header ngrok-skip-browser-warning.' },
      { label: 'Khối 2 – Backend (NestJS 12)', detail: 'REST API + Swagger (/api/docs), JWT, RBAC & DTO ValidationPipe, xử lý Outbox & kiểm soát payloads.' },
      { label: 'Khối 3a – SQL Server (84 bảng)', detail: '84 bảng nghiệp vụ + 26 bảng audit (78 model Prisma cốt lõi đang chạy), giao dịch ACID / Serializable.' },
      { label: 'Khối 3b – AI & Chứng từ', detail: 'Ollama qwen2.5:7b (:11434) kèm Fallback DB, và lưu trữ tệp PDF sạch trong Report/.' }
    ],
    codeRefs: [
      'apps/web/src/lib/ngrok-fetch.ts | apps/web/src/lib/report-storage.ts',
      'apps/api/src/app.setup.ts -> configureApp() | openapi.ts (/api/docs)',
      'apps/api/prisma/schema.prisma (78 models) | infrastructure/database/prisma.service.ts'
    ],
    qa: 'Ghi chú: Nếu Hội đồng hỏi về số bảng trong schema.prisma thực tế, giải thích file schema hiện có 78 model Prisma cốt lõi đang vận hành, cộng các bảng audit/lịch sử theo thống kê thiết kế tổng thể.'
  },
  {
    num: 12,
    total: 19,
    part: '2. PHÂN TÍCH THIẾT KẾ (12 / 23)',
    time: '0:50',
    title: 'Cơ chế lõi: Hàng đợi, Kho FEFO và Outbox Kế toán (3 ô dữ liệu)',
    speech:
      'Slide tổng hợp 3 cơ chế kỹ thuật bảo đảm tính đúng đắn dữ liệu: Ô 1 Hàng đợi Serializable khóa dòng trên RoomQueueCounter chống trùng STT và chuẩn hóa ngày ISO qua DatePicker; Ô 2 Xuất kho lọc bỏ lô hết hạn, ưu tiên hạn gần nhất FEFO rồi mới FIFO và bắt buộc có WarehousePrintLog mới trừ kho; Ô 3 Outbox ghi cùng transaction ACID, tự động sinh bút toán Nợ/Có theo sự kiện và khóa kỳ bằng AccountingPeriodLock.',
    breakdown: [
      { label: 'Ô 1 – Hàng đợi Serializable', detail: 'Transaction cô lập Serializable + khóa dòng UPDLOCK/HOLDLOCK trên RoomQueueCounter; chuẩn hóa ngày ISO qua DatePicker.' },
      { label: 'Ô 2 – Xuất kho FEFO / FIFO', detail: 'Lọc bỏ lô hết hạn (trừ xuất hủy) → ưu tiên hạn gần nhất (FEFO) → nhập trước (FIFO); bắt buộc có WarehousePrintLog mới trừ kho.' },
      { label: 'Ô 3 – Outbox & Hạch toán kép', detail: 'Ghi AccountingOutbox cùng transaction ACID; tự động sinh bút toán Nợ/Có theo sự kiện; AccountingPeriodLock chặn sửa kỳ đã khóa.' }
    ],
    codeRefs: [
      'apps/api/src/reception/reception-queue.service.ts (Serializable) | citizen-id.validator.ts -> validateCitizenId()',
      'apps/api/src/warehouse/warehouse-domain.ts (FEFO/FIFO) | warehouse.controller.ts -> print(), post()',
      'apps/api/src/accounting/accounting.service.ts -> lockPeriod() | accounting-domain.ts (Outbox)'
    ],
    qa: 'Hỏi: Khóa Serializable có làm chậm quầy lễ tân không? → Trả lời: Transaction chỉ đọc và tăng 1 dòng counter theo phòng + ngày nên chạy rất nhanh mà triệt tiêu hoàn toàn Race Condition.'
  },
  {
    num: 13,
    total: 19,
    part: '2. PHÂN TÍCH THIẾT KẾ (13 / 23)',
    time: '0:50',
    title: 'Bảo mật xác thực, thanh toán HMAC và tệp chứng từ (3 ô dữ liệu)',
    speech:
      'Về an toàn thông tin, hệ thống triển khai 3 lớp bảo vệ trên slide: Ô 1 Xác thực & Chống lạm dụng dùng bcryptjs + JWT (8h), RBAC Guard + SoD, Helmet, Throttler & DTO whitelist; Ô 2 Thanh toán HMAC dùng SHA256 cho MoMo, SHA512 cho VNPay và đối soát bằng timingSafeEqual chống Timing Attack; Ô 3 An toàn tệp PDF lọc bỏ ../ chống Path Traversal và chỉ mở giới hạn 25 MB riêng cho /api/reports/save.',
    breakdown: [
      { label: 'Ô 1 – Xác thực & Chống lạm dụng', detail: 'Mật khẩu băm bcryptjs + JWT (8h); phân quyền RBAC Guard + SoD; Helmet, Throttler & DTO whitelist.' },
      { label: 'Ô 2 – Thanh toán HMAC', detail: 'MoMo dùng HMAC-SHA256; VNPay dùng HMAC-SHA512; so sánh timingSafeEqual chống Timing Attack.' },
      { label: 'Ô 3 – An toàn tệp PDF (Report/)', detail: 'Lọc bỏ ../ chống Path Traversal; chỉ mở 25 MB cho /api/reports/save; API thường siết 2 MB chống DoS.' }
    ],
    codeRefs: [
      'apps/api/src/auth/password-hasher.ts -> BcryptPasswordHasher | auth.controller.ts -> login() (@Throttle 5/phút)',
      'apps/api/src/payments/momo-signature.ts -> createMomoRequestSignature(), verifyMomoResultSignature() (HMAC-SHA256)',
      'apps/api/src/payments/vnpay-signature.ts -> createVnpaySignature(), verifyVnpaySignature() (HMAC-SHA512 + timingSafeEqual)',
      'apps/api/src/reports/reports.service.ts -> saveReport() (chặn ../) | app.setup.ts (2mb / 25mb)'
    ],
    qa: 'Hỏi: Tại sao cần timingSafeEqual thay vì ===? → Trả lời: Tránh lộ từng byte chữ ký qua sai khác thời gian phản hồi (Timing Attack).'
  },
  {
    num: 14,
    total: 19,
    part: '3. CÀI ĐẶT VÀ THỰC NGHIỆM (14 / 23)',
    time: '0:45',
    title: 'Các thành phần triển khai thực tế: Vercel + ngrok (Bảng 5 dòng)',
    speech:
      'Bước sang phần Cài đặt và Thực nghiệm. Bảng liệt kê 5 thành phần triển khai lai: Frontend React 19 host HTTPS trên Vercel; Backend NestJS cổng 3000 mở tunnel HTTPS tĩnh qua ngrok; SQL Server cổng 1433 nội bộ; Ollama cổng 11434 chạy qwen2.5:7b-instruct; và MoMo/VNPay Sandbox nhận Webhook IPN trực tiếp qua domain ngrok.',
    breakdown: [
      { label: 'Dòng 1 – Frontend (apps/web)', detail: 'Vercel (HTTPS): React 19 + Vite 8, gắn header ngrok-skip-browser-warning.' },
      { label: 'Dòng 2 – Backend (apps/api)', detail: 'Ngrok Tunnel → Port 3000: NestJS 12 (Node.js >= 22), mở HTTPS tĩnh qua script PowerShell.' },
      { label: 'Dòng 3 – Cơ sở dữ liệu', detail: 'SQL Server (Port 1433): SQLEXPRESS nội bộ + Prisma ORM v6.' },
      { label: 'Dòng 4 – Trợ lý AI', detail: 'Ollama Local (Port 11434): Mô hình qwen2.5:7b-instruct + bảng AiConsultationKnowledge.' },
      { label: 'Dòng 5 – Thanh toán', detail: 'MoMo & VNPay Sandbox: Nhận webhook IPN trực tiếp qua domain HTTPS của ngrok.' }
    ],
    codeRefs: [
      'apps/web/src/lib/ngrok-fetch.ts',
      'scripts/start-backend-ngrok.ps1',
      'vercel.json'
    ],
    qa: 'Nhấn mạnh lợi ích: chạy thật qua Internet để demo nhưng dữ liệu SQL Server vẫn nằm an toàn tại máy chủ nội bộ.'
  },
  {
    num: 15,
    total: 19,
    part: '3. CÀI ĐẶT VÀ THỰC NGHIỆM (15 / 23)',
    time: '0:45',
    title: 'Cổng đặt lịch trực tuyến và Trợ lý AI (/booking) (Ảnh + 4 tính năng)',
    speech:
      'Trên giao diện thực tế /booking, khách hàng có thể chat tiếng Việt với Trợ lý AI để tra bảng giá thực tế từ DB, bấm "Áp dụng vào đơn" để điền nhanh dịch vụ, chọn bác sĩ theo đúng ca trực Sáng/Chiều/Tối (hệ thống tự chặn nếu ngoài giờ làm việc) và tự động tạo hồ sơ cùng mã TNK đẩy thẳng về quầy Tiếp nhận.',
    breakdown: [
      { label: 'Tính năng 1', detail: 'Chat AI tiếng Việt (Ollama + Fallback DB).' },
      { label: 'Tính năng 2', detail: 'Bấm "Áp dụng vào đơn" điền nhanh dịch vụ.' },
      { label: 'Tính năng 3', detail: 'Kiểm tra ca trực bác sĩ (Sáng/Chiều/Tối) từ lịch phân ca HR.' },
      { label: 'Tính năng 4', detail: 'Tự tạo hồ sơ MBN & mã TNK đẩy về hàng đợi Tiếp nhận.' }
    ],
    codeRefs: [
      'apps/web/src/features/customer-portal/customer-booking-page.tsx',
      'apps/api/src/ai-assistant/ai-assistant.controller.ts'
    ],
    qa: 'Có thể mở nhanh trang /booking trên Vercel để demo trực tiếp nếu Hội đồng yêu cầu.'
  },
  {
    num: 16,
    total: 19,
    part: '3. CÀI ĐẶT VÀ THỰC NGHIỆM (16 / 23)',
    time: '0:40',
    title: 'Phân hệ Tiếp nhận, hàng đợi và thanh toán (2 ảnh giao diện)',
    speech:
      'Tại quầy Tiếp nhận, hai ảnh minh họa giao diện Tổng quan (thống kê ca trong ngày và quy trình gợi ý 6 bước) và giao diện Thu ngân xử lý tiền mặt hoặc tạo liên kết MoMo/VNPay Sandbox. Chỉ sau khi thanh toán xác nhận thành công, hệ thống mới cấp STT hàng đợi và mở khóa in phiếu A5.',
    breakdown: [
      { label: 'Ảnh 1 – Giao diện Tổng quan Tiếp nhận & Hàng đợi', detail: 'Hiển thị số bệnh nhân, phiếu tiếp nhận, chờ hoàn thiện, đã chuyển bác sĩ và 6 bước tiếp nhận.' },
      { label: 'Ảnh 2 – Giao diện Thu ngân & Thanh toán MoMo/VNPay', detail: 'Thu tiền mặt hoặc quét QR VNPay/MoMo trước khi cấp STT và lập phiếu tiếp nhận.' }
    ],
    codeRefs: [
      'apps/web/src/features/reception/reception-dashboard.tsx | payment-page.tsx | receipt-page.tsx',
      'POST /api/reception/intakes/:code/pay-cash -> reception.controller.ts -> payCash()',
      'POST /api/payments/momo & /vnpay -> payments.controller.ts -> createMomoPayment(), createVnpayPayment()'
    ],
    qa: 'Nhắc thêm: Nếu nhập sai triệu chứng/phòng khi vé còn WAITING có thể sửa trực tiếp tại /reception/receipt.'
  },
  {
    num: 17,
    total: 19,
    part: '3. CÀI ĐẶT VÀ THỰC NGHIỆM (17 / 23)',
    time: '0:45',
    title: 'Phân hệ Khám 4 bước, Lịch sử EMR, kê VTYT và xuất phiếu A5 (2 ảnh)',
    speech:
      'Phân hệ Bác sĩ chia 4 bước rõ ràng từ gọi STT, kê vật tư tiêu hao và đơn thuốc mang về (ẩn hoàn toàn giá vốn), đến tóm tắt kết quả, in phiếu A5 và bấm Ghi sổ để trừ kho FEFO tự động. Ngoài ra phiên bản mới nhất đã bổ sung thêm tab "Lịch sử khám bệnh (EMR)" ngay bên phải thanh 4 bước để bác sĩ tra cứu bệnh sử các lần khám trước của đúng bệnh nhân đó.',
    breakdown: [
      { label: 'Ảnh 1 – Giao diện Chỉ định Vật tư y tế tiêu hao', detail: 'Bác sĩ kê VTYT theo định mức dịch vụ và đơn thuốc mang về, tuyệt đối ẩn giá vốn.' },
      { label: 'Ảnh 2 – Giao diện Tóm tắt kết quả & Xuất phiếu A5', detail: 'Nhập đủ 3 mục kết luận chuyên môn để mở khóa Bước 4 Ghi sổ & In phiếu A5.' },
      { label: 'Cập nhật mới (v0.18) – Tab Lịch sử khám bệnh (EMR)', detail: 'Đặt bên phải 4 bước, gọi GET /api/doctor/patients/:patientCode/history giúp bác sĩ xem các lần khám COMPLETED trước của bệnh nhân.' }
    ],
    codeRefs: [
      'apps/web/src/features/doctor/steps/supplies-step.tsx | summary-step.tsx | history-step.tsx',
      'GET /api/doctor/patients/:patientCode/history -> doctor.controller.ts -> getPatientMedicalHistory()',
      'POST /api/doctor/examinations/:id/print & complete -> doctor.controller.ts -> recordPrintHistory(), completeExamination()'
    ],
    qa: 'Đây là điểm cộng rất lớn khi Hội đồng hỏi về tính liên tục của hồ sơ bệnh án EMR theo Luật 15/2023/QH15.'
  },
  {
    num: 18,
    total: 19,
    part: '4. KẾT LUẬN VÀ HƯỚNG PHÁT TRIỂN (22 / 23)',
    time: '0:45',
    title: 'Kết quả đạt được và định hướng mở rộng (2 cột: ✓ Đã hoàn thiện & → Mở rộng)',
    speech:
      'Tổng kết lại, hệ thống đã hoàn thành mục tiêu hợp nhất ERP-EMR khép kín 7 phân hệ, vận hành chuẩn kho FEFO/FIFO & RETURN_IN, kế toán Outbox/hạch toán kép/SoD/khóa kỳ, cùng bảo mật JWT/RBAC/HMAC/chống Path Traversal. Hướng phát triển tiếp theo sẽ đóng gói Docker Compose lên VPS SSL thay ngrok, lưu PDF lên Cloudinary dùng Signed URLs, tích hợp thông báo SMS/Zalo OA & Hóa đơn điện tử, và xử lý dứt điểm các test case còn lỗi.',
    breakdown: [
      { label: 'Cột trái (✓) – Đã xây dựng hoàn thiện', detail: '(1) Khép kín 7 phân hệ trên SQL Server; (2) Kho FEFO/FIFO, định mức & hoàn nhập RETURN_IN; (3) Kế toán Outbox, hạch toán kép, SoD & khóa kỳ; (4) Bảo mật JWT, RBAC, HMAC, chống Path Traversal (+ tab Lịch sử EMR).' },
      { label: 'Cột phải (→) – Hạn chế & Hướng phát triển', detail: '(1) Đóng gói Docker Compose lên VPS SSL thay ngrok; (2) Lưu PDF lên Cloudinary (Signed URLs) thay cục bộ; (3) Tích hợp thông báo SMS/Zalo OA & Hóa đơn điện tử; (4) Xử lý dứt điểm 8 test lỗi & đo tải đồng thời.' }
    ],
    codeRefs: [
      'docker/',
      'apps/api/src/**/*.spec.ts'
    ],
    qa: 'Thẳng thắn nhìn nhận 4 hạn chế/hướng phát triển để thể hiện tính khách quan khoa học.'
  },
  {
    num: 19,
    total: 19,
    part: 'CẢM ƠN & HỎI ĐÁP (23 / 23)',
    time: '0:20',
    title: 'Trân trọng cảm ơn Quý Thầy Cô Hội đồng',
    speech:
      'Em xin chân thành cảm ơn Quý Thầy Cô trong Hội đồng đã lắng nghe phần trình bày, cảm ơn cô ThS. Đinh Thị Hồng Loan đã hướng dẫn và thầy ThS. Nguyễn Thanh Truyền đã phản biện đồ án. Em xin tiếp thu ý kiến đóng góp và sẵn sàng trình bày demo trực tiếp cũng như trả lời câu hỏi của Hội đồng ạ.',
    breakdown: [
      { label: 'Thông tin bảo vệ Đồ án Tốt nghiệp', detail: 'SV: Trần Nguyễn Minh Khôi (1150080059 - 11_ĐH_CNPM1) · GVHD: ThS. Đinh Thị Hồng Loan · GVPB: ThS. Nguyễn Thanh Truyền · Trạng thái: Sẵn sàng demo trực tiếp.' }
    ],
    codeRefs: [
      'https://graduation-project-l9zg.vercel.app (Frontend)',
      'http://localhost:3000/api/docs (Swagger API)'
    ],
    qa: 'Cúi chào nhẹ, mở sẵn trình duyệt Demo + IDE để trả lời Hội đồng.'
  }
];

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const slideCardsHtml = slides
  .map(
    (s) => `
    <div class="slide-card">
      <div class="slide-header">
        <div class="slide-badge-group">
          <span class="slide-num">SLIDE ${s.num} / ${s.total}</span>
          <span class="slide-part">${escapeHtml(s.part)}</span>
        </div>
        <span class="slide-time">Thời lượng: ${escapeHtml(s.time)}</span>
      </div>
      <h3 class="slide-title">${escapeHtml(s.title)}</h3>

      <div class="block speech-block">
        <div class="block-label">Lời thoại thuyết trình gợi ý</div>
        <p>${escapeHtml(s.speech)}</p>
      </div>

      <div class="block breakdown-block">
        <div class="block-label">Giải thích chi tiết từng ô / mục trên Slide</div>
        <ul>
          ${s.breakdown
            .map(
              (item) =>
                `<li><strong>${escapeHtml(item.label)}:</strong> ${escapeHtml(item.detail)}</li>`
            )
            .join('')}
        </ul>
      </div>

      <div class="two-col">
        <div class="block code-block">
          <div class="block-label">File Source Code &amp; Hàm Xử Lý Đối Chiếu</div>
          <ul>
            ${s.codeRefs.map((c) => `<li><code>${escapeHtml(c)}</code></li>`).join('')}
          </ul>
        </div>
        <div class="block qa-block">
          <div class="block-label">Phản biện / Lưu ý</div>
          <p>${escapeHtml(s.qa)}</p>
        </div>
      </div>
    </div>
  `
  )
  .join('\n');

const htmlContent = `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8">
  <title>DentalKhoi ERP - Cẩm Nang Thuyết Trình Theo Từng Trang Slide (v0.18)</title>
  <style>
    @page {
      size: A4 portrait;
      margin: 11mm 11mm 13mm 11mm;
    }
    * {
      box-sizing: border-box;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    body {
      font-family: 'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, Helvetica, Arial, sans-serif;
      font-size: 8.3pt;
      line-height: 1.36;
      color: #1e293b;
      background: #ffffff;
      margin: 0;
      padding: 0;
    }
    .header-banner {
      border-bottom: 2px solid #4338ca;
      padding-bottom: 8px;
      margin-bottom: 10px;
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
    }
    .brand-title {
      font-size: 14pt;
      font-weight: 800;
      color: #1e1b4b;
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
      line-height: 1.35;
    }
    .meta-box strong {
      color: #0f172a;
    }
    .intro-box {
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-left: 4px solid #4338ca;
      border-radius: 4px;
      padding: 8px 11px;
      margin-bottom: 10px;
      font-size: 7.9pt;
    }
    .intro-box p {
      margin: 2px 0;
    }
    .slide-card {
      border: 1px solid #cbd5e1;
      border-radius: 5px;
      padding: 8px 10px;
      margin-bottom: 9px;
      background: #ffffff;
      page-break-inside: avoid;
    }
    .slide-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 4px;
    }
    .slide-badge-group {
      display: flex;
      gap: 6px;
      align-items: center;
    }
    .slide-num {
      background: #1e1b4b;
      color: #ffffff;
      font-weight: 700;
      font-size: 7.4pt;
      padding: 2px 7px;
      border-radius: 3px;
    }
    .slide-part {
      background: #e0e7ff;
      color: #3730a3;
      font-weight: 700;
      font-size: 7.2pt;
      padding: 2px 6px;
      border-radius: 3px;
    }
    .slide-time {
      font-size: 7.4pt;
      font-weight: 600;
      color: #0f766e;
      background: #ccfbf1;
      padding: 2px 6px;
      border-radius: 3px;
    }
    .slide-title {
      font-size: 9.3pt;
      font-weight: 700;
      color: #0f172a;
      margin: 3px 0 6px 0;
      border-bottom: 1px solid #f1f5f9;
      padding-bottom: 3px;
    }
    .block {
      border-radius: 4px;
      padding: 5px 8px;
      margin-bottom: 5px;
    }
    .block-label {
      font-size: 7.1pt;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.3px;
      margin-bottom: 2px;
    }
    .speech-block {
      background: #f8fafc;
      border-left: 3px solid #4f46e5;
    }
    .speech-block .block-label {
      color: #4338ca;
    }
    .speech-block p {
      margin: 0;
      text-align: justify;
    }
    .breakdown-block {
      background: #fffbeb;
      border-left: 3px solid #d97706;
    }
    .breakdown-block .block-label {
      color: #b45309;
    }
    .breakdown-block ul {
      margin: 0;
      padding-left: 14px;
      font-size: 7.8pt;
    }
    .breakdown-block li {
      margin: 2px 0;
    }
    .two-col {
      display: grid;
      grid-template-columns: 1.05fr 1fr;
      gap: 6px;
      margin-bottom: 0;
    }
    .code-block {
      background: #f1f5f9;
      border-left: 3px solid #0284c7;
      margin-bottom: 0;
    }
    .code-block .block-label {
      color: #0369a1;
    }
    .code-block ul {
      margin: 0;
      padding-left: 13px;
      font-size: 7.3pt;
    }
    .code-block li {
      margin: 1px 0;
    }
    code {
      font-family: Consolas, 'Courier New', monospace;
      color: #0f172a;
      background: #e2e8f0;
      padding: 0 3px;
      border-radius: 2px;
      font-size: 7.1pt;
    }
    .qa-block {
      background: #fdf2f8;
      border-left: 3px solid #db2777;
      margin-bottom: 0;
    }
    .qa-block .block-label {
      color: #be185d;
    }
    .qa-block p {
      margin: 0;
      font-size: 7.7pt;
    }
    .footer-note {
      margin-top: 10px;
      border-top: 1px solid #cbd5e1;
      padding-top: 6px;
      font-size: 7.4pt;
      color: #64748b;
      display: flex;
      justify-content: space-between;
    }
  </style>
</head>
<body>

  <div class="header-banner">
    <div>
      <h1 class="brand-title">Cẩm Nang Thuyết Trình Theo Từng Trang Slide</h1>
      <div class="sub-brand">ĐATN: HỆ THỐNG QUẢN LÝ PHÒNG KHÁM NHA KHOA TÍCH HỢP ERP &amp; BẢO MẬT EMR (19 SLIDES MỚI)</div>
    </div>
    <div class="meta-box">
      <strong>Phiên bản:</strong> v0.18 (Đồng bộ PPTX mới)<br>
      <strong>Ngày lập:</strong> 22/12/2026<br>
      <strong>Sinh viên:</strong> Trần Nguyễn Minh Khôi · 1150080059<br>
      <strong>Nguồn slide:</strong> ĐATN_1150080059_Trần_Nguyễn_Minh_Khôi.pptx
    </div>
  </div>

  <div class="intro-box">
    <p><strong>Cách sử dụng khi bảo vệ ĐATN:</strong> Biên soạn khớp 100% với bộ <strong>19 slide mới nhất</strong> trong <code>Document/Document/</code> và cập nhật tính năng <strong>Lịch sử khám bệnh (EMR)</strong> mới bổ sung ở phân hệ Bác sĩ. Mỗi slide gồm: <strong>Lời thoại gợi ý</strong>, <strong>Giải thích chi tiết từng ô/dòng/sơ đồ</strong>, <strong>Source Code đối chiếu</strong>, và <strong>Câu hỏi phản biện</strong>.</p>
  </div>

  ${slideCardsHtml}

  <div class="footer-note">
    <div>DentalKhoi ERP Platform · Cẩm nang Bảo vệ Đồ án Tốt nghiệp (v0.18)</div>
    <div>TP. Hồ Chí Minh, ngày 22 tháng 12 năm 2026 · Khoa CNTT – ĐH Tài nguyên &amp; Môi trường TP.HCM</div>
  </div>

</body>
</html>
`;

async function main() {
  console.log('Writing temporary HTML presentation guide...');
  fs.writeFileSync(TEMP_HTML_PATH, htmlContent, 'utf-8');

  console.log(`Generating PDF to: ${PDF_OUTPUT_PATH}...`);
  const cmd = `"${CHROME_PATH}" --headless --disable-gpu --run-all-compositor-stages-before-draw --print-to-pdf="${PDF_OUTPUT_PATH}" --no-pdf-header-footer "${TEMP_HTML_PATH}"`;
  execSync(cmd, { stdio: 'pipe' });

  fs.copyFileSync(PDF_OUTPUT_PATH, PDF_VERSIONED_PATH);
  const stats = fs.statSync(PDF_OUTPUT_PATH);
  console.log(`SUCCESS: ${PDF_OUTPUT_PATH} (${stats.size} bytes)`);
  console.log(`SUCCESS: ${PDF_VERSIONED_PATH} (${stats.size} bytes)`);

  if (fs.existsSync(TEMP_HTML_PATH)) {
    fs.unlinkSync(TEMP_HTML_PATH);
  }
}

main();
