/**
 * DentalKhoi ERP - Cẩm Nang Thuyết Trình Theo Từng Trang Slide (27 Slides)
 * Giải thích chi tiết từng ô dữ liệu, từng dòng bảng, từng sơ đồ trên mỗi slide
 * kèm lời thoại thuyết trình, source code đối chiếu và gợi ý phản biện.
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const CHROME_PATH = fs.existsSync('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe')
  ? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
  : 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';

const OUTPUT_DIR = path.resolve('Document', 'User guide');
const PDF_OUTPUT_PATH = path.join(OUTPUT_DIR, 'Cam_Nang_Thuyet_Trinh_Tung_Slide.pdf');
const PDF_VERSIONED_PATH = path.join(OUTPUT_DIR, 'Cam_Nang_Thuyet_Trinh_Tung_Slide-v0.17.pdf');
const TEMP_HTML_PATH = path.resolve('temp_presentation_guide.html');

if (!fs.existsSync(OUTPUT_DIR)) {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
}

const slides = [
  {
    num: 1,
    part: 'TRANG BÌA',
    time: '0:30',
    title: 'Trang bìa ĐATN: Quản lý Phòng khám Nha khoa tích hợp ERP & Bảo mật EMR',
    speech:
      'Kính chào quý thầy cô trong Hội đồng chấm đồ án tốt nghiệp. Em là Trần Nguyễn Minh Khôi, sinh viên lớp 11_ĐH_CNPM1. Hôm nay em xin phép trình bày đồ án tốt nghiệp với đề tài: "Nghiên cứu và xây dựng hệ thống quản lý phòng khám nha khoa tích hợp ERP và bảo mật EMR", dưới sự hướng dẫn của ThS. Đinh Thị Hồng Loan.',
    breakdown: [
      { label: 'Tên đề tài', detail: 'Nhấn mạnh 2 trụ cột: Tích hợp ERP (liên thông Tiếp nhận – Kho – Kế toán – Nhân sự) và Bảo mật EMR (hồ sơ bệnh án điện tử).' },
      { label: 'Thông tin thực hiện', detail: 'Sinh viên Trần Nguyễn Minh Khôi (MSSV: 1150080059, lớp 11_ĐH_CNPM1, khóa 2022–2027), GVHD: ThS. Đinh Thị Hồng Loan.' }
    ],
    codeRefs: [
      'README.md (Tổng quan kiến trúc & thông tin đề tài)',
      'Document/Document/ĐATN_1150080059_Trần_Nguyễn_Minh_Khôi.pptx'
    ],
    qa: 'Không có câu hỏi phản biện ở slide bìa — chuyển nhanh sang Slide 2.'
  },
  {
    num: 2,
    part: 'MỞ ĐẦU',
    time: '0:30',
    title: 'Cấu trúc bài trình bày gồm 4 phần chính (Bảng 4 dòng)',
    speech:
      'Bài trình bày của em gồm 4 phần chính bám sát bố cục báo cáo: Phần Mở đầu nêu bối cảnh và hành lang pháp lý; Chương 1 tổng quan giải pháp hiện có, điểm mới và công nghệ nền tảng; Chương 2 trình bày phân tích thiết kế cùng các cơ chế kỹ thuật cốt lõi; và Chương 3 là kết quả cài đặt 7 phân hệ, xử lý ngoại lệ và hướng phát triển.',
    breakdown: [
      { label: 'Dòng 1 – Mở đầu', detail: 'Đặt vấn đề, mục tiêu và phạm vi: bối cảnh phòng khám nha khoa & yêu cầu pháp lý EMR.' },
      { label: 'Dòng 2 – Chương 1', detail: 'Tổng quan tài liệu & Công nghệ nền tảng: so sánh giải pháp hiện có, điểm mới và stack công nghệ.' },
      { label: 'Dòng 3 – Chương 2', detail: 'Phân tích, thiết kế & Phương pháp thực hiện: RBAC/SoD, 84 bảng CSDL, FEFO/FIFO, Outbox, HMAC, Định mức & Quy trình ngược.' },
      { label: 'Dòng 4 – Chương 3', detail: 'Cài đặt, Kết quả kiểm thử & Đánh giá: giao diện 7 phân hệ, xử lý ngoại lệ & hướng phát triển.' }
    ],
    codeRefs: [
      'apps/web/src/App.tsx (Định tuyến 7 phân hệ chính)',
      'apps/api/src/app.module.ts (Khai báo các module NestJS)'
    ],
    qa: 'Giữ nhịp nhanh, nói theo 4 dòng để Hội đồng nắm mạch trình bày.'
  },
  {
    num: 3,
    part: 'MỞ ĐẦU',
    time: '0:45',
    title: 'Hợp nhất EMR, kho, kế toán và bảo mật cho phòng khám (2 ô dữ liệu)',
    speech:
      'Về thực trạng vận hành, nhiều phòng khám còn rời rạc giữa hồ sơ khám, thu ngân, kho và chấm công, dễ thất thoát vật tư hết hạn và lệch quỹ, đồng thời nhân viên phải nhập liệu lặp lại. Về pháp lý, Luật 15/2023/QH15 và Thông tư 13/2025/TT-BYT yêu cầu hoàn thành lộ trình EMR trước 31/12/2026, còn Nghị định 13/2023/NĐ-CP siết chặt bảo vệ dữ liệu nhạy cảm về sức khỏe bệnh nhân.',
    breakdown: [
      { label: 'Ô 1 – Thực trạng vận hành hiện nay', detail: '(1) Dữ liệu phân mảnh giữa khám, thu ngân, kho, chấm công; (2) Rủi ro thất thoát vật tư hết hạn & lệch đối soát quỹ; (3) Thiếu tự động hóa, phải nhập liệu lặp lại.' },
      { label: 'Ô 2 – Hành lang pháp lý bắt buộc', detail: '(1) Luật 15/2023/QH15: EMR có giá trị như bản giấy; (2) Thông tư 13/2025/TT-BYT: lộ trình EMR trước 31/12/2026; (3) Nghị định 13/2023/NĐ-CP: bảo vệ dữ liệu sức khỏe cá nhân.' }
    ],
    codeRefs: [
      'apps/api/src/auth/password-hasher.ts (Băm mật khẩu bảo vệ tài khoản)',
      'apps/api/src/reports/reports.service.ts (Bảo vệ tệp bệnh án PDF)'
    ],
    qa: 'Hỏi: Hệ thống đáp ứng Nghị định 13/2023/NĐ-CP ở điểm nào? → Trả lời: Phân quyền RBAC chặt chẽ (ẩn giá vốn với bác sĩ, giới hạn truy cập bệnh án), xác thực JWT, lưu vết Audit Log và lưu trữ CSDL/hồ sơ ngay tại máy chủ nội bộ phòng khám.'
  },
  {
    num: 4,
    part: 'MỞ ĐẦU',
    time: '0:45',
    title: 'Xây dựng nền tảng hợp nhất 7 phân hệ nha khoa khép kín (4 mục)',
    speech:
      'Mục tiêu chung của đề tài là xây dựng hệ thống quản lý nha khoa hợp nhất ERP – EMR bảo mật và liên thông. Hệ thống khép kín chuỗi 7 phân hệ từ Auth/RBAC, Cổng đặt lịch trực tuyến, Tiếp nhận, Khám bệnh, Kho FEFO & Định mức, Kế toán ERP đến Nhân sự. Phạm vi thực nghiệm sử dụng MoMo/VNPay Sandbox và lưu chứng từ PDF tập trung tại máy chủ nội bộ.',
    breakdown: [
      { label: 'Mục 1 – Mục tiêu chung', detail: 'Hợp nhất ERP – EMR bảo mật và liên thông dữ liệu xuyên suốt phòng khám.' },
      { label: 'Mục 2 – Chuỗi 7 phân hệ', detail: 'Auth/RBAC → Cổng đặt lịch trực tuyến → Tiếp nhận → Khám bệnh → Kho FEFO & Định mức → Kế toán ERP → Nhân sự.' },
      { label: 'Mục 3 – An toàn & Toàn vẹn', detail: 'Áp dụng JWT, RBAC động, giao dịch ACID, xác thực chữ ký HMAC và chống Path Traversal.' },
      { label: 'Mục 4 – Phạm vi thực nghiệm', detail: 'MoMo/VNPay chạy Sandbox; chứng từ PDF lưu tập trung tại máy chủ nội bộ.' }
    ],
    codeRefs: [
      'apps/api/src/app.module.ts',
      'apps/web/src/App.tsx',
      'Document/User guide/Flow-v0.17.pdf'
    ],
    qa: 'Hỏi: Vì sao chỉ dùng Sandbox cho MoMo/VNPay? → Trả lời: Vì Merchant Production cần giấy phép kinh doanh & ĐKKD phòng khám thật; kiến trúc Webhook IPN + HMAC đã sẵn sàng chỉ cần thay bộ key production.'
  },
  {
    num: 5,
    part: 'CHƯƠNG 1',
    time: '0:45',
    title: 'Giải pháp hiện có còn rời rạc giữa lâm sàng và ERP (Bảng 4 tiêu chí)',
    speech:
      'Qua khảo sát các giải pháp nha khoa truyền thống, phần lớn mới giải quyết đặt lịch và bệnh án đơn lẻ. Bảng so sánh nêu rõ 4 điểm vượt trội của DentalKhoi: tự động giữ chỗ và xuất kho FEFO/FIFO theo định mức; tự động sinh bút toán kép Nợ/Có qua Outbox Pattern; tích hợp MoMo/VNPay kiểm tra HMAC; và bộ quy trình ngược sửa/trả ca, mở khóa hoàn nhập kho RETURN_IN.',
    breakdown: [
      { label: 'Dòng 1 – Liên thông Lâm sàng – Kho', detail: 'Truyền thống: tách rời, trừ kho thủ công ↔ DentalKhoi: tự động giữ chỗ & xuất kho theo định mức (FEFO/FIFO).' },
      { label: 'Dòng 2 – Kế toán quản trị kép', detail: 'Truyền thống: thiếu hoặc xuất sang phần mềm ngoài ↔ DentalKhoi: tích hợp Outbox Pattern, tự động sinh bút toán Nợ/Có.' },
      { label: 'Dòng 3 – Thanh toán trực tuyến', detail: 'Truyền thống: tiền mặt/chuyển khoản thủ công ↔ DentalKhoi: tích hợp MoMo (HMAC-SHA256) & VNPay (HMAC-SHA512).' },
      { label: 'Dòng 4 – Kiểm soát sai sót & Quy trình ngược', detail: 'Truyền thống: hủy xóa thủ công dễ lệch kho/quỹ ↔ DentalKhoi: sửa/trả ca trước khám, mở khóa hoàn nhập kho RETURN_IN & duyệt hoàn tiền 2 cấp.' }
    ],
    codeRefs: [
      'apps/api/src/warehouse/warehouse.service.ts (FEFO/FIFO & RETURN_IN)',
      'apps/api/src/accounting/accounting.service.ts (Outbox & bút toán kép)'
    ],
    qa: 'Hỏi: So với Open Dental thì hệ thống mình hơn ở điểm nào? → Trả lời: Phù hợp chuẩn kế toán – nhân sự – thanh toán Việt Nam (VNPay, MoMo, BHXH, thuế TNCN) và tích hợp ERP khép kín kèm quy trình ngược.'
  },
  {
    num: 6,
    part: 'CHƯƠNG 1',
    time: '0:45',
    title: 'Ba điểm mới giúp hệ thống khép kín và bảo mật dữ liệu (3 mục)',
    speech:
      'Đề tài đóng góp 3 điểm mới trọng tâm: Thứ nhất là liên thông ERP – EMR khép kín trên một nền tảng. Thứ hai là cơ chế cài đặt định mức vật tư chuẩn theo dịch vụ và quy trình ngược an toàn (trả ca, hoàn nhập kho RETURN_IN, duyệt hoàn tiền 2 cấp). Thứ ba là bảo mật giao dịch thanh toán HMAC-SHA256/512 và làm sạch đường dẫn PDF chống Path Traversal.',
    breakdown: [
      { label: 'Điểm mới 1 – Liên thông ERP – EMR khép kín', detail: 'Kết nối Tiếp nhận – Khám – Kho FEFO – Kế toán Outbox – Nhân sự trong cùng một hệ thống.' },
      { label: 'Điểm mới 2 – Quy trình ngược & Định mức VTYT', detail: 'Cài đặt định mức vật tư chuẩn theo dịch vụ; cho phép sửa phiếu chờ, trả ca về Tiếp nhận, mở khóa hoàn nhập kho RETURN_IN và duyệt hoàn tiền 2 cấp.' },
      { label: 'Điểm mới 3 – Bảo mật giao dịch & chứng từ', detail: 'Xác thực chữ ký HMAC-SHA256/512 cho MoMo/VNPay và làm sạch đường dẫn chống Path Traversal.' }
    ],
    codeRefs: [
      'apps/api/src/doctor/stubs/warehouse-stub.service.ts (RETURN_IN)',
      'apps/api/src/payments/momo-signature.ts',
      'apps/api/src/payments/vnpay-signature.ts',
      'apps/api/src/reports/reports.service.ts'
    ],
    qa: 'Slide này tổng hợp 3 điểm mới trước khi trình bày stack công nghệ ở Slide 7.'
  },
  {
    num: 7,
    part: 'CHƯƠNG 1',
    time: '0:55',
    title: 'Hệ sinh thái TypeScript, SQL Server, Prisma và Vercel/ngrok (3 ô dữ liệu)',
    speech:
      'Về công nghệ nền tảng, toàn bộ hệ thống dùng TypeScript đồng nhất qua 3 khối trên slide: Khối 1 là Frontend React 19, Vite 8, Tailwind CSS v4 cùng bộ xuất phiếu jsPDF, html2canvas-pro, JSZip; Khối 2 là Backend NestJS 12, bảo mật JWT/bcryptjs/Helmet/Throttler và kiểm thử Vitest/Supertest; Khối 3 là MS SQL Server + Prisma v6, định mức ServiceSupplyNorm, quy trình ngược RETURN_IN và triển khai lai Vercel kết nối ngrok HTTPS.',
    breakdown: [
      { label: 'Ô 1 – Frontend (apps/web)', detail: '(1) React 19 + Vite 8 + React Router 7: SPA tốc độ cao; (2) Tailwind CSS v4 + @base-ui/react: giao diện đồng nhất; (3) jsPDF, html2canvas-pro, JSZip, DatePicker chuẩn: xuất phiếu PDF/Excel và chuẩn hóa ngày.' },
      { label: 'Ô 2 – Backend (apps/api)', detail: '(1) NestJS 12 + TypeScript: kiến trúc module, DTO class-validator, Swagger; (2) Bảo mật ứng dụng: JWT, bcryptjs, Helmet, @nestjs/throttler; (3) Kiểm thử tự động: Vitest, @vitest/coverage-v8, Supertest.' },
      { label: 'Ô 3 – Dữ liệu & Kiểm soát ERP', detail: '(1) MS SQL Server + Prisma v6: 84 bảng nghiệp vụ & 26 bảng lưu vết xóa mềm; (2) Định mức & Quy trình ngược: ServiceSupplyNorm, RETURN_IN & Kế toán trưởng duyệt 2 cấp; (3) Triển khai lai (Hybrid): Vercel kết nối Backend qua ngrok HTTPS.' }
    ],
    codeRefs: [
      'package.json (Root workspaces)',
      'apps/web/package.json (React 19, Vite 8, Tailwind v4, jsPDF, JSZip)',
      'apps/api/package.json (NestJS 12, Prisma 6, Vitest, Supertest)'
    ],
    qa: 'Hỏi: Vì sao chọn SQL Server thay vì PostgreSQL/MySQL? → Trả lời: SQL Server phổ biến tại doanh nghiệp Việt Nam, hỗ trợ tốt transaction mức cô lập Serializable và ràng buộc toàn vẹn cho dữ liệu kế toán/EMR.'
  },
  {
    num: 8,
    part: 'CHƯƠNG 2',
    time: '0:50',
    title: 'Phân tách 6 vai trò nội bộ và 1 cổng khách hàng (Bảng 7 vai trò)',
    speech:
      'Bước sang Chương 2. Hệ thống phân tách rạch ròi 6 vai trò nội bộ và 1 cổng khách hàng công khai theo nguyên tắc tối thiểu đặc quyền: Admin cấu hình quyền động và tài khoản; Tiếp nhận quản lý MBN/TNK/thu ngân; Bác sĩ khám 4 bước; Kho quản lý lô FEFO; Kế toán xử lý Outbox và khóa kỳ; Nhân sự chấm công và tính lương; Khách hàng tra cứu giá, xem lịch trực bác sĩ và đặt lịch trực tuyến.',
    breakdown: [
      { label: '1. Quản trị viên (Admin)', detail: 'Cấu hình quyền động (RoleConfiguration), quản lý tài khoản và giám sát hệ thống.' },
      { label: '2. Tiếp nhận (Reception)', detail: 'Quản lý bệnh nhân (MBN), kiểm tra CCCD, tạo phiếu (TNK), hàng đợi và thu ngân.' },
      { label: '3. Bác sĩ (Doctor)', detail: 'Gọi số từ hàng đợi, khám lâm sàng 4 bước, định mức vật tư và xuất phiếu PDF.' },
      { label: '4. Quản lý kho (Warehouse)', detail: 'Quản lý nhà cung cấp, lô/hạn dùng (InventoryBatch), xuất FEFO/FIFO và sổ kho.' },
      { label: '5. Kế toán (Accounting)', detail: 'Xử lý Outbox sinh bút toán kép Nợ/Có, công nợ, đối soát quỹ và khóa kỳ.' },
      { label: '6. Nhân sự (HR/Personnel)', detail: 'Hồ sơ nhân viên, phân ca, chấm công hàng ngày, hoa hồng dịch vụ và bảng lương.' },
      { label: '7. Khách hàng (Public)', detail: 'Tra cứu bảng giá dịch vụ, kiểm tra ca trực bác sĩ từ DB và đặt lịch khám trực tuyến.' }
    ],
    codeRefs: [
      'apps/api/src/auth/jwt-auth.guard.ts',
      'apps/api/src/reception/reception-access.guard.ts',
      'apps/api/src/doctor/doctor-access.guard.ts',
      'apps/api/src/accounting/accounting.guard.ts'
    ],
    qa: 'Hỏi: Nếu một nhân viên vừa làm Lễ tân vừa làm Kế toán có được không? → Trả lời: Hệ thống có cơ chế kiểm soát xung đột phân quyền (SoD - Segregation of Duties) tại phân hệ Nhân sự (/hr/access).'
  },
  {
    num: 9,
    part: 'CHƯƠNG 2',
    time: '0:45',
    title: 'Đáp ứng đồng thời nghiệp vụ nha khoa và an toàn ACID (2 ô dữ liệu)',
    speech:
      'Slide trình bày 2 nhóm yêu cầu cốt lõi. Ô bên trái là Yêu cầu chức năng phủ trọn chuỗi nghiệp vụ từ Cổng đặt lịch, Tiếp nhận/Thanh toán, Khám 4 bước đến Kho, Kế toán và Nhân sự. Ô bên phải là Yêu cầu phi chức năng nhấn mạnh bảo mật API (JWT/RBAC/Helmet/Throttler), toàn vẹn ACID, quy trình ngược/SoD và khả năng bảo trì, kiểm thử tự động.',
    breakdown: [
      { label: 'Ô 1 – Yêu cầu chức năng (4 ý)', detail: '(1) Cổng đặt lịch trực tuyến kiểm tra ca bác sĩ & phân loại ưu tiên; (2) Tiếp nhận & Thanh toán tiền mặt/MoMo/VNPay; (3) Khám 4 bước, giữ chỗ vật tư, xuất PDF/Excel; (4) Kho FEFO/FIFO, Outbox hạch toán kép, chấm công & lương.' },
      { label: 'Ô 2 – Yêu cầu phi chức năng (4 ý)', detail: '(1) Bảo mật API & Dữ liệu: JWT, RBAC, Helmet, Throttler, bcryptjs, chống Path Traversal; (2) Toàn vẹn giao dịch ACID; (3) Quy trình ngược & SoD: RETURN_IN & tách quyền Kế toán trưởng; (4) Monorepo tách domain, OpenAPI 3.0 & Vitest.' }
    ],
    codeRefs: [
      'apps/api/src/app.setup.ts (Helmet, CORS, ValidationPipe, payload limit)',
      'apps/api/src/app.module.ts (ThrottlerModule)'
    ],
    qa: 'Hỏi: Throttler cấu hình chống spam như thế nào? → Trả lời: Giới hạn tần suất request toàn cục tại AppModule thông qua @nestjs/throttler.'
  },
  {
    num: 10,
    part: 'CHƯƠNG 2',
    time: '0:45',
    title: 'Kiến trúc Monorepo tách module, REST JSON và Outbox (2 ô dữ liệu)',
    speech:
      'Về kiến trúc hệ thống, ô bên trái mô tả Tầng giao diện & Bảo vệ biên: Frontend React 19 trong apps/web, triển khai Vercel + ngrok với header skip warning, và mọi request vào API đều qua Guard + ValidationPipe whitelist. Ô bên phải phân tách 3 nhóm module Backend trong NestJS: Hạ tầng & Bảo mật, Lâm sàng & Đặt lịch, và Quản trị ERP.',
    breakdown: [
      { label: 'Ô 1 – Tầng giao diện & Bảo vệ biên', detail: '(1) apps/web (React 19) tổ chức theo features & components/ui; (2) Vercel + ngrok: rewrite SPA, ngrok-fetch.ts gắn header skip warning; (3) Guard & ValidationPipe: kiểm tra JWT, RBAC và whitelist DTO.' },
      { label: 'Ô 2 – Các nhóm module Backend (NestJS)', detail: '(1) Hạ tầng & Bảo mật: config, infrastructure (PrismaService), auth, reports; (2) Lâm sàng & Đặt lịch: booking (public), reception, payments (MoMo/VNPay), doctor; (3) Quản trị ERP: warehouse (FEFO/FIFO), accounting (Outbox), personnel.' }
    ],
    codeRefs: [
      'apps/web/src/lib/ngrok-fetch.ts',
      'apps/api/src/app.setup.ts (ValidationPipe whitelist: true)',
      'apps/api/src/infrastructure/database/prisma.service.ts'
    ],
    qa: 'Hỏi: ValidationPipe whitelist có tác dụng gì? → Trả lời: Tự động loại bỏ các trường dữ liệu dư thừa không khai báo trong DTO, ngăn lỗ hổng Mass Assignment.'
  },
  {
    num: 11,
    part: 'CHƯƠNG 2',
    time: '0:35',
    title: 'Biểu đồ Use Case: Luồng Khách hàng và Tiếp nhận (2 sơ đồ)',
    speech:
      'Trong phân tích thiết kế UML, slide trình bày 2 biểu đồ Use Case tuyến đầu: bên trái là Khách hàng thực hiện tra cứu dịch vụ, kiểm tra ca bác sĩ và đặt lịch trực tuyến; bên phải là Nhân viên Tiếp nhận tạo hồ sơ bệnh nhân, lập phiếu TNK, thu ngân MoMo/VNPay và chuyển bác sĩ.',
    breakdown: [
      { label: 'Sơ đồ trái – Use Case Khách hàng', detail: 'Tác nhân Khách hàng truy cập cổng công khai /booking để xem dịch vụ, chọn bác sĩ theo ca làm việc và gửi yêu cầu đặt lịch.' },
      { label: 'Sơ đồ phải – Use Case Tiếp nhận', detail: 'Tác nhân Lễ tân quản lý hồ sơ MBN, lập phiếu TNK, điều phối dịch vụ, thu ngân đa kênh, cấp STT và chuyển ca sang Bác sĩ.' }
    ],
    codeRefs: [
      'apps/web/src/features/customer-portal/customer-booking-page.tsx',
      'apps/web/src/features/reception/reception-dashboard.tsx'
    ],
    qa: 'Không đọc từng hình elip; chỉ nêu mối nối giữa đặt lịch Online và Tiếp nhận tại quầy.'
  },
  {
    num: 12,
    part: 'CHƯƠNG 2',
    time: '0:40',
    title: 'Biểu đồ Activity: Luồng Thanh toán và Khám bệnh (2 sơ đồ)',
    speech:
      'Hai biểu đồ Activity mô tả phối hợp đa tác nhân theo trình tự thời gian. Sơ đồ trái là quy trình Thanh toán: chỉ khi xác thực chữ ký HMAC từ MoMo/VNPay hoặc thu tiền mặt thành công mới cấp STT và mở khóa in phiếu. Sơ đồ phải là quy trình Bác sĩ khám 4 bước gắn với giữ chỗ vật tư khi chỉ định và trừ kho thực tế khi hoàn tất ca.',
    breakdown: [
      { label: 'Sơ đồ trái – Activity Thanh toán', detail: 'Lễ tân ↔ Hệ thống ↔ Cổng thanh toán: chặn ở bước xác thực HMAC; thanh toán thành công mới cấp STT (Serializable) và mở khóa in phiếu.' },
      { label: 'Sơ đồ phải – Activity Bác sĩ khám bệnh', detail: 'Bác sĩ ↔ Hệ thống: gọi STT → kê vật tư (giữ chỗ SupplyReservation) → nhập đủ 3 mục kết luận → ghi sổ hoàn tất (trừ kho FEFO & đẩy Outbox).' }
    ],
    codeRefs: [
      'apps/api/src/payments/payments.service.ts',
      'apps/api/src/doctor/doctor.service.ts',
      'apps/api/src/doctor/stubs/warehouse-stub.service.ts'
    ],
    qa: 'Hỏi: Nếu bác sĩ kê vật tư xong mà bệnh nhân hủy khám giữa chừng thì sao? → Trả lời: Hệ thống giải phóng lượng giữ chỗ (SupplyReservation), hoặc nếu đã hoàn tất ca mà mở khóa thì chạy luồng hoàn nhập kho RETURN_IN.'
  },
  {
    num: 13,
    part: 'CHƯƠNG 2',
    time: '0:45',
    title: 'CSDL SQL Server: 84 bảng nghiệp vụ và 26 bảng audit (Bảng 5 nhóm)',
    speech:
      'Cơ sở dữ liệu SQL Server được thiết kế qua Prisma Schema chia làm 5 nhóm miền nghiệp vụ rõ ràng trên bảng: Phân quyền & Nhân sự, Tiếp nhận & Hàng đợi, Khám lâm sàng, Kho vật tư y tế theo lô, và Kế toán ERP cùng các bảng lưu vết xóa mềm để phục vụ kiểm toán và khôi phục dữ liệu.',
    breakdown: [
      { label: 'Nhóm 1 – Phân quyền & Nhân sự', detail: 'Role, User, RoleConfiguration, Employee, WorkShift, ShiftAssignment, Payroll.' },
      { label: 'Nhóm 2 – Tiếp nhận & Hàng đợi', detail: 'Patient, ClinicRoom, DentalService, Intake, IntakeService, RoomQueueCounter.' },
      { label: 'Nhóm 3 – Khám lâm sàng', detail: 'DoctorExamination, ServiceSupplyNorm, SupplyReservation, ExaminationSupply.' },
      { label: 'Nhóm 4 – Kho vật tư y tế', detail: 'MedicalSupply, Supplier, InventoryBatch, StockDocument, StockAllocation, StockLedgerEntry.' },
      { label: 'Nhóm 5 – Kế toán ERP & Lưu vết', detail: 'AccountingOutbox, AccountingEvent, AccountingEntry, Debt, AccountingPeriodLock + các bảng lưu vết xóa mềm (78 model Prisma cốt lõi).' }
    ],
    codeRefs: [
      'apps/api/prisma/schema.prisma (Toàn bộ model & quan hệ)',
      'apps/api/prisma/seed.ts (Dữ liệu khởi tạo)'
    ],
    qa: 'Hỏi: Tại sao cần bảng lưu vết xóa mềm thay vì DELETE cứng? → Trả lời: Dữ liệu y tế và chứng từ tài chính bắt buộc phải giữ lịch sử kiểm toán, tránh mất dấu vết khi nhân viên thao tác nhầm.'
  },
  {
    num: 14,
    part: 'CHƯƠNG 2',
    time: '0:50',
    title: 'Bảo vệ truy cập JWT/RBAC và chống trùng số hàng đợi (2 ô dữ liệu)',
    speech:
      'Slide trình bày 2 cơ chế bảo vệ cốt lõi: Ô trái là Xác thực JWT & Phân quyền RBAC động (băm mật khẩu bcryptjs, mọi API nội bộ đi qua AuthGuard/RolesGuard, Admin tùy biến qua RoleConfiguration). Ô phải là Chuẩn hóa đầu vào & Hàng đợi Serializable (validateCitizenId kiểm tra 12 số CCCD, DatePicker chống ngày ảo, và cấp STT trong transaction Serializable trên RoomQueueCounter).',
    breakdown: [
      { label: 'Ô 1 – Xác thực JWT & Phân quyền RBAC động', detail: '(1) Mật khẩu băm bcryptjs, cấp JWT khi login; (2) AuthGuard & RolesGuard kiểm soát toàn bộ API nội bộ; (3) Cấu hình vai trò động qua RoleConfiguration.' },
      { label: 'Ô 2 – Chuẩn hóa đầu vào & Hàng đợi Serializable', detail: '(1) validateCitizenId kiểm tra 12 số CCCD & DatePicker chống ngày ảo; (2) Cấp STT trong transaction mức Serializable trên RoomQueueCounter; (3) Chống trùng khung giờ hẹn trước khi chuyển bác sĩ.' }
    ],
    codeRefs: [
      'apps/api/src/reception/reception-queue.service.ts (Serializable transaction cấp STT)',
      'apps/api/src/reception/citizen-id.validator.ts',
      'apps/api/src/auth/jwt-auth.guard.ts'
    ],
    qa: 'Hỏi: Serializable có làm chậm hệ thống không? → Trả lời: Giao dịch cấp STT rất ngắn (chỉ đọc và tăng 1 dòng counter theo phòng + ngày), nên không gây nghẽn mà lại triệt tiêu hoàn toàn Race Condition.'
  },
  {
    num: 15,
    part: 'CHƯƠNG 2',
    time: '0:50',
    title: 'Xuất kho ưu tiên lô cận hạn (FEFO) và nhập trước (FIFO) (4 mục)',
    speech:
      'Thuật toán xuất kho được trình bày qua 4 bước rõ ràng: Bước 1 lọc bỏ lô tồn bằng 0 hoặc hết hạn; Bước 2 sắp xếp ưu tiên hạn dùng gần nhất (FEFO), trùng hạn thì lấy nhập kho sớm hơn (FIFO); minh họa thực tế xuất 15 ống thuốc tê từ Lô A rồi qua Lô B; và cuối cùng là khóa an toàn bắt buộc có nhật ký in WarehousePrintLog trước khi ghi sổ StockLedgerEntry.',
    breakdown: [
      { label: 'Mục 1 – Bước 1: Lọc lô hợp lệ', detail: 'Loại bỏ lô có tồn khả dụng = 0 hoặc hạn dùng <= ngày hiện tại (trừ xuất hủy).' },
      { label: 'Mục 2 – Bước 2: Sắp xếp FEFO → FIFO', detail: 'Ưu tiên hạn dùng sớm nhất; nếu trùng hạn dùng hoặc không có hạn dùng thì lấy lô nhập kho sớm hơn.' },
      { label: 'Mục 3 – Ví dụ minh họa nhanh', detail: 'Cần 15 ống thuốc tê: Lô A (hạn 03/2027, còn 10) xuất hết 10 → Lô B (hạn 08/2027, còn 20) xuất tiếp 5.' },
      { label: 'Mục 4 – Khóa an toàn ghi sổ', detail: 'Bắt buộc có nhật ký in (WarehousePrintLog) trước khi trừ tồn thực tế và ghi StockLedgerEntry.' }
    ],
    codeRefs: [
      'apps/api/src/warehouse/warehouse-domain.ts (Hàm sắp xếp & phân bổ FEFO/FIFO)',
      'apps/api/src/warehouse/warehouse.service.ts'
    ],
    qa: 'Hỏi: Nếu hàng hóa không có hạn sử dụng (vd: dụng cụ inox) thì sao? → Trả lời: Thuật toán đẩy các lô không có hạn dùng về nhóm FIFO theo ngày nhập kho (receivedAt).'
  },
  {
    num: 16,
    part: 'CHƯƠNG 2',
    time: '0:50',
    title: 'Outbox Pattern đồng bộ thu ngân, kho sang kế toán kép (2 ô dữ liệu)',
    speech:
      'Để tránh khóa bảng sổ cái kéo dài khi quầy thu ngân hoặc kho giao dịch, hệ thống dùng Outbox Pattern gồm 2 khối: Ô trái là Cơ chế Outbox bất đồng bộ (ghi chứng từ và AccountingOutbox trong cùng transaction ACID để tách tải và chống trùng lặp); Ô phải là Kế toán quản trị kép & Khóa kỳ (tự động sinh AccountingEntry Nợ/Có, theo dõi công nợ/quỹ và khóa kỳ bất biến qua AccountingPeriodLock).',
    breakdown: [
      { label: 'Ô 1 – Cơ chế Outbox bất đồng bộ', detail: '(1) Ghi chứng từ thu/xuất kho & AccountingOutbox trong cùng transaction ACID; (2) Tách tải giúp lễ tân/kho phản hồi nhanh; (3) Chống trùng lặp, mỗi sự kiện hạch toán đúng 1 lần.' },
      { label: 'Ô 2 – Kế toán quản trị kép & Khóa kỳ', detail: '(1) Tự động sinh AccountingEntry Nợ/Có; (2) Theo dõi công nợ NCC, hoàn tiền & biên bản kiểm quỹ; (3) AccountingPeriodLock chặn mọi sửa đổi thuộc tháng đã chốt sổ.' }
    ],
    codeRefs: [
      'apps/api/src/accounting/accounting.service.ts',
      'apps/api/src/accounting/accounting-domain.ts',
      'apps/api/src/doctor/stubs/accounting-stub.service.ts'
    ],
    qa: 'Hỏi: Nếu Outbox xử lý bị lỗi giữa chừng thì sao? → Trả lời: Sự kiện vẫn nằm trong bảng AccountingOutbox ở trạng thái chờ/lỗi để retry an toàn mà không làm mất dữ liệu thu tiền đã chốt ở quầy.'
  },
  {
    num: 17,
    part: 'CHƯƠNG 2',
    time: '0:50',
    title: 'Xác thực HMAC MoMo/VNPay và PDF chống Path Traversal (2 ô dữ liệu)',
    speech:
      'Slide nêu 2 lớp bảo mật tích hợp: Ô trái là Thanh toán MoMo & VNPay Sandbox (ký số tại Backend bằng HMAC-SHA256 / HMAC-SHA512, đối soát IPN qua ngrok bằng hàm timingSafeEqual chống Timing Attack). Ô phải là Lưu trữ PDF chống Path Traversal (Frontend xuất Base64 qua html2canvas-pro + jsPDF, endpoint /api/reports/save giới hạn 25 MB và làm sạch đường dẫn chặn ../).',
    breakdown: [
      { label: 'Ô 1 – Thanh toán MoMo & VNPay Sandbox', detail: '(1) Ký số tại Backend: MoMo HMAC-SHA256, VNPay HMAC-SHA512 (múi giờ VN); (2) Xác thực IPN/Return bằng timingSafeEqual chống dò chữ ký; (3) Nhận Webhook IPN qua ngrok HTTPS và redirect về Vercel.' },
      { label: 'Ô 2 – Lưu trữ PDF chống Path Traversal', detail: '(1) Client kết xuất PDF bằng html2canvas-pro + jsPDF gửi Base64; (2) /api/reports/save giới hạn payload 25 MB (API thường 2 MB); (3) Làm sạch đường dẫn, loại bỏ ../ trước khi ghi vào Report/.' }
    ],
    codeRefs: [
      'apps/api/src/payments/momo-signature.ts',
      'apps/api/src/payments/vnpay-signature.ts',
      'apps/api/src/payments/vnpay.gateway.ts',
      'apps/api/src/reports/reports.service.ts'
    ],
    qa: 'Hỏi: Tại sao dùng timingSafeEqual thay vì === khi so sánh chữ ký HMAC? → Trả lời: Phép === dừng ngay ở ký tự sai đầu tiên nên dễ bị Timing Attack; timingSafeEqual so sánh hằng thời gian toàn bộ buffer.'
  },
  {
    num: 18,
    part: 'CHƯƠNG 2',
    time: '0:55',
    title: 'Cài đặt định mức VTYT, Quy trình ngược & Kiểm soát 2 cấp (4 mục)',
    speech:
      'Để hệ thống vận hành linh hoạt khi có sai sót hoặc hủy dịch vụ, slide trình bày 4 cơ chế kiểm soát: (1) Cài đặt định mức vật tư chuẩn theo dịch vụ (ServiceSupplyNorm) tại /warehouse/norms; (2) Quy trình ngược lâm sàng cho phép sửa phiếu WAITING hoặc Bác sĩ trả ca về Tiếp nhận; (3) Mở khóa ca khám đã đóng kèm hoàn nhập kho RETURN_IN cộng lại đúng lô FEFO; (4) Phân tách quyền 2 cấp giữa Nhân viên kế toán và Kế toán trưởng.',
    breakdown: [
      { label: 'Mục 1 – Định mức vật tư tiêu hao (ServiceSupplyNorm)', detail: 'Thiết lập định mức chuẩn theo dịch vụ tại /warehouse/norms, tự động giữ chỗ và kiểm soát hao hụt.' },
      { label: 'Mục 2 – Quy trình ngược lâm sàng', detail: 'Cho phép sửa triệu chứng/phòng khi vé WAITING hoặc Bác sĩ bấm Trả lại Tiếp nhận để chỉnh hồ sơ.' },
      { label: 'Mục 3 – Mở khóa ca & Hoàn nhập kho (RETURN_IN)', detail: 'Mở khóa ca đã đóng và tự động hoàn nhập đúng lô FEFO đã trừ vào tồn kho.' },
      { label: 'Mục 4 – Phân tách quyền (SoD) 2 cấp', detail: 'Nhân viên kế toán lập đề xuất hoàn tiền/biên bản sai sót; Kế toán trưởng duyệt hoàn tiền & khóa sổ kỳ.' }
    ],
    codeRefs: [
      'apps/web/src/features/warehouse/warehouse-norms-page.tsx',
      'apps/api/src/doctor/doctor.service.ts (returnToReception, unlock)',
      'apps/api/src/doctor/stubs/warehouse-stub.service.ts (RETURN_IN)',
      'apps/api/src/accounting/accounting.service.ts (refunds approve & period lock)'
    ],
    qa: 'Hỏi: Khi mở khóa ca khám đã hoàn thành thì vật tư xử lý thế nào? → Trả lời: Hệ thống tự động tạo chứng từ hoàn nhập kho RETURN_IN cộng lại số lượng vào đúng lô FEFO đã trừ trước đó.'
  },
  {
    num: 19,
    part: 'CHƯƠNG 3',
    time: '0:45',
    title: 'Mô hình triển khai lai: Vercel (Frontend) + máy chủ cục bộ qua ngrok (Bảng 5 dòng)',
    speech:
      'Bước sang Chương 3. Bảng cấu hình thể hiện rõ 5 thành phần khi triển khai thực tế: Frontend React 19 trên Vercel HTTPS; Backend NestJS cổng 3000 mở tunnel tĩnh qua ngrok; SQL Server cổng 1433 quản lý qua Prisma v6; hệ thống lưu trữ PDF giới hạn 25 MB có Audit Log nằm nội bộ; và MoMo/VNPay Sandbox nhận Webhook IPN trực tiếp qua URL ngrok.',
    breakdown: [
      { label: 'Dòng 1 – Frontend (apps/web)', detail: 'React 19 + Vite 8 trên Vercel (HTTPS), bọc fetch gắn header ngrok-skip-browser-warning.' },
      { label: 'Dòng 2 – Backend (apps/api)', detail: 'NestJS 12 trên Node.js >= 22 (cổng 3000), mở tunnel HTTPS tĩnh qua ngrok.' },
      { label: 'Dòng 3 – Cơ sở dữ liệu', detail: 'Microsoft SQL Server (Express 2017+ / Standard, cổng TCP 1433) + Prisma ORM v6.' },
      { label: 'Dòng 4 – Lưu trữ & Kiểm soát PDF', detail: 'Lưu phiếu PDF/Excel vào Report/ (giới hạn 25 MB), làm sạch đường dẫn & ghi Audit Log.' },
      { label: 'Dòng 5 – Cổng thanh toán', detail: 'MoMo Sandbox & VNPay Sandbox nhận webhook IPN trực tiếp qua URL ngrok.' }
    ],
    codeRefs: [
      'apps/web/src/lib/ngrok-fetch.ts',
      'scripts/start-backend-ngrok.ps1',
      'vercel.json'
    ],
    qa: 'Hỏi: Nhược điểm của ngrok miễn phí là gì? → Trả lời: Phụ thuộc băng thông và máy cục bộ phải bật; ở môi trường thật sẽ đóng gói Docker Compose lên VPS/Cloud.'
  },
  {
    num: 20,
    part: 'CHƯƠNG 3',
    time: '0:45',
    title: 'Kết quả phân hệ Cổng đặt lịch trực tuyến & Kiểm tra ca bác sĩ (Ảnh + 3 mục)',
    speech:
      'Đây là giao diện thực tế của Cổng đặt lịch trực tuyến (/booking). Slide minh họa 3 điểm chính: kiểm tra lịch trực bác sĩ thực tế từ DB để chặn đặt ngoài giờ làm việc; phân loại mức ưu tiên Thường/Ưu tiên công khai; và liên thông tự động tạo hồ sơ MBN cùng phiếu chờ TNK cho quầy Tiếp nhận.',
    breakdown: [
      { label: 'Mục 1 – Kiểm tra lịch trực bác sĩ từ DB', detail: 'Tự động đối chiếu ca làm việc thực tế của bác sĩ, chặn đặt lịch ngoài giờ làm việc.' },
      { label: 'Mục 2 – Phân loại mức ưu tiên', detail: 'Gắn nhãn Thường/Ưu tiên và đặt lịch công khai không cần đăng nhập.' },
      { label: 'Mục 3 – Liên thông Tiếp nhận & Ảnh thực tế', detail: 'Tự tạo hồ sơ và phiếu chờ cho lễ tân xử lý; hình chụp trực tiếp màn hình /booking.' }
    ],
    codeRefs: [
      'apps/web/src/features/customer-portal/customer-booking-page.tsx',
      'apps/api/src/personnel/personnel.service.ts (Lịch phân ca bác sĩ)'
    ],
    qa: 'Có thể mở nhanh web Demo thật nếu Hội đồng yêu cầu xem thao tác đặt lịch.'
  },
  {
    num: 21,
    part: 'CHƯƠNG 3',
    time: '0:45',
    title: 'Kết quả phân hệ Tiếp nhận, hàng đợi và thanh toán (2 ảnh giao diện)',
    speech:
      'Tại phân hệ Tiếp nhận, hai ảnh giao diện minh họa đầy đủ dòng nghiệp vụ tại quầy: ảnh trên là Dashboard Tổng quan hiển thị thống kê hàng đợi và 6 bước tiếp nhận gợi ý; ảnh dưới là màn hình Thu ngân xử lý tiền mặt hoặc tạo QR MoMo / VNPay Sandbox trước khi cấp STT và in phiếu.',
    breakdown: [
      { label: 'Ảnh 1 – Giao diện Tổng quan Tiếp nhận & Hàng đợi', detail: 'Hiển thị tổng số bệnh nhân, phiếu tiếp nhận, chờ hoàn thiện, đã chuyển bác sĩ và quy trình gợi ý 6 bước.' },
      { label: 'Ảnh 2 – Giao diện Thu ngân & Thanh toán MoMo/VNPay', detail: 'Xác nhận thu tiền mặt hoặc thanh toán qua cổng VNPay/MoMo trước khi cấp STT và lập phiếu tiếp nhận.' }
    ],
    codeRefs: [
      'apps/web/src/features/reception/reception-dashboard.tsx',
      'apps/web/src/features/reception/payment-page.tsx',
      'apps/web/src/features/reception/receipt-page.tsx'
    ],
    qa: 'Nếu hỏi về sửa sai khi nhập nhầm: Nhắc tính năng sửa nhanh triệu chứng/phòng ngay tại /reception/receipt khi vé còn WAITING.'
  },
  {
    num: 22,
    part: 'CHƯƠNG 3',
    time: '0:45',
    title: 'Kết quả phân hệ Khám 4 bước, vật tư và xuất PDF (2 ảnh giao diện)',
    speech:
      'Ở phân hệ Bác sĩ điều trị, hai ảnh giao diện thể hiện bước 2 và bước 3 của quy trình 4 bước: ảnh trên là màn hình chỉ định Vật tư y tế tiêu hao theo định mức (ẩn hoàn toàn giá vốn); ảnh dưới là màn hình Tóm tắt kết quả chuyên môn, hẹn tái khám và xuất phiếu PDF/Excel trước khi sang Ghi sổ.',
    breakdown: [
      { label: 'Ảnh 1 – Giao diện Chỉ định Vật tư y tế tiêu hao', detail: 'Bác sĩ kê vật tư tiêu hao theo định mức dịch vụ, chỉ thấy tồn kho/đơn vị, tuyệt đối ẩn giá vốn.' },
      { label: 'Ảnh 2 – Giao diện Tóm tắt kết quả và Xuất phiếu PDF', detail: 'Bắt buộc nhập đủ 3 trường kết luận chuyên môn trước khi mở khóa sang Bước 4 Ghi sổ & Hoàn thành.' }
    ],
    codeRefs: [
      'apps/web/src/features/doctor/steps/queue-step.tsx',
      'apps/web/src/features/doctor/steps/supplies-step.tsx',
      'apps/web/src/features/doctor/steps/summary-step.tsx',
      'apps/web/src/features/doctor/steps/finish-step.tsx'
    ],
    qa: 'Nếu hỏi về mở khóa ca đã đóng: Có luồng Mở khóa ca khám và hoàn nhập kho RETURN_IN.'
  },
  {
    num: 23,
    part: 'CHƯƠNG 3',
    time: '0:45',
    title: 'Kết quả phân hệ Quản lý kho FEFO, Kế toán và Nhân sự (2 ảnh giao diện)',
    speech:
      'Ở khối quản trị ERP nội bộ, hai ảnh minh họa phân hệ Kho và Kế toán: ảnh trên là Tổng quan kho hiển thị tổng giá trị tồn, 3 nhóm vật tư, cảnh báo dưới mức tồn/cận hạn và chứng từ gần nhất; ảnh dưới là Tổng quan kế toán quản trị tách bạch 3 khối Dòng tiền thực tế, Hiệu quả P&L và Công nợ – Tuổi nợ.',
    breakdown: [
      { label: 'Ảnh 1 – Giao diện Tổng quan Quản lý kho theo lô/hạn dùng', detail: 'Hiển thị tổng mã vật tư, tổng giá trị tồn kho, cảnh báo sắp hết/cận hạn, cơ cấu 3 nhóm vật tư và chứng từ nhập/xuất.' },
      { label: 'Ảnh 2 – Giao diện Tổng quan Kế toán ERP', detail: 'Tách bạch 3 khối: Dòng tiền thực tế (thu/chi/thuần), Lãi gộp chuyên môn theo dịch vụ/bác sĩ, và Công nợ 2 chiều kèm Aging Report.' }
    ],
    codeRefs: [
      'apps/web/src/features/warehouse/warehouse-overview-page.tsx',
      'apps/web/src/features/warehouse/warehouse-norms-page.tsx',
      'apps/web/src/features/accounting/overview-page.tsx',
      'apps/web/src/features/personnel/payroll-page.tsx'
    ],
    qa: 'Hỏi: Kế toán viên và Kế toán trưởng khác nhau thế nào? → Trả lời: Nhân viên kế toán lập thống kê sai sót, đề xuất hoàn tiền; Kế toán trưởng phê duyệt hoàn tiền, đối soát và khóa sổ kỳ.'
  },
  {
    num: 24,
    part: 'CHƯƠNG 3',
    time: '0:50',
    title: 'Xử lý ngoại lệ, tách tải Outbox và kiểm soát gói tin (2 ô dữ liệu)',
    speech:
      'Slide đánh giá 2 khía cạnh vận hành: Ô trái là Hiệu năng & Xử lý ngoại lệ (tách tải qua Outbox Pattern, giới hạn payload 2 MB / 25 MB kèm Throttler, và chặn sớm lô hết hạn, chưa in phiếu, kỳ đã khóa); Ô phải nêu thẳng 3 Hạn chế hạ tầng phụ thuộc (chưa stress-test chịu tải lớn kéo dài, thanh toán mới chạy Sandbox, và ngrok miễn phí phụ thuộc máy cục bộ).',
    breakdown: [
      { label: 'Ô 1 – Hiệu năng & Xử lý ngoại lệ (3 ý)', detail: '(1) Tách tải Outbox Pattern: thu ngân & xuất kho hoàn tất trong transaction ngắn; (2) ValidationPipe, Throttler, giới hạn 2 MB / 25 MB (PDF); (3) Chặn ngoại lệ sớm: lọc lô hết hạn, bắt buộc in trước ghi sổ, chặn kỳ đã khóa.' },
      { label: 'Ô 2 – Hạn chế hạ tầng phụ thuộc (3 ý)', detail: '(1) Chưa thực hiện stress-test chịu tải lớn kéo dài nhiều người dùng cùng lúc; (2) MoMo và VNPay mới chạy ở môi trường kiểm thử Sandbox; (3) Đường hầm ngrok miễn phí phụ thuộc máy cục bộ và băng thông.' }
    ],
    codeRefs: [
      'apps/api/src/app.setup.ts (2mb / 25mb JSON limit)',
      'apps/api/src/accounting/accounting.service.ts (Period lock check)'
    ],
    qa: 'Hỏi: Tại sao endpoint lưu PDF cần tới 25 MB? → Trả lời: Vì ảnh chụp canvas độ phân giải cao chuyển sang Base64 tăng dung lượng ~33% so với nhị phân gốc.'
  },
  {
    num: 25,
    part: 'KẾT LUẬN',
    time: '0:45',
    title: 'Hoàn thành chuỗi nghiệp vụ ERP–EMR trên 84 bảng dữ liệu (3 mục)',
    speech:
      'Tổng kết kết quả đạt được qua 3 ý chính: Về nghiệp vụ, đã khép kín 7 phân hệ liên thông; Về bảo mật và toàn vẹn, triển khai đồng bộ JWT, RBAC động, Helmet, Throttler, HMAC-SHA256/512, DatePicker và chống Path Traversal; Về kỹ năng, làm chủ kiến trúc Monorepo TypeScript, Prisma SQL Server, Outbox Pattern và kiểm thử Vitest/Supertest.',
    breakdown: [
      { label: 'Mục 1 – Đạt mục tiêu nghiệp vụ', detail: 'Khép kín 7 phân hệ từ Cổng đặt lịch đến Tiếp nhận, Khám, Kho FEFO & Định mức, Kế toán Outbox và Nhân sự.' },
      { label: 'Mục 2 – Bảo mật & Toàn vẹn', detail: 'Triển khai JWT, RBAC động, Helmet, Throttler, HMAC-SHA256/512, DatePicker và chống Path Traversal.' },
      { label: 'Mục 3 – Kiến thức & Kỹ năng đạt được', detail: 'Làm chủ kiến trúc Monorepo TypeScript, Prisma SQL Server, Outbox Pattern và kiểm thử Vitest/Supertest.' }
    ],
    codeRefs: [
      'apps/api/src/**/*.spec.ts (Bộ Unit Test & Integration Test)'
    ],
    qa: 'Chuyển mượt sang Slide 26 về hạn chế và hướng phát triển.'
  },
  {
    num: 26,
    part: 'KẾT LUẬN',
    time: '0:50',
    title: 'Hướng mở rộng: Cloud/VPS, Cloudinary, Thông báo và kiểm thử (2 ô dữ liệu)',
    speech:
      'Slide cuối phần nội dung đối chiếu 3 hạn chế hiện tại với 3 hướng phát triển tương ứng: Ô trái nêu PDF còn lưu cục bộ, còn 4 Fail ở Unit & E2E Test chưa xử lý dứt điểm và hạ tầng chạy lai phụ thuộc ngrok. Ô phải đề xuất đưa PDF lên Cloudinary dùng Signed URLs, tích hợp nhắc lịch SMS/Zalo OA & hóa đơn điện tử, và đóng gói Docker Compose triển khai Cloud/VPS ổn định.',
    breakdown: [
      { label: 'Ô 1 – Hạn chế hiện tại (3 ý)', detail: '(1) Lưu trữ PDF cục bộ, chưa đưa lên Cloudinary (Signed URLs); (2) Chưa đo tải đồng thời kéo dài, còn 4 Fail ở Unit & E2E Test; (3) Backend & SQL Server còn phụ thuộc máy cục bộ qua ngrok.' },
      { label: 'Ô 2 – Hướng phát triển tiếp theo (3 ý)', detail: '(1) Lưu trữ & xác thực đám mây: Cloudinary (Authenticated/Signed URLs) + mã QR; (2) Mở rộng thông báo SMS/Zalo OA & hóa đơn điện tử; (3) Đóng gói Docker Compose, Reverse Proxy SSL & CI/CD sao lưu định kỳ.' }
    ],
    codeRefs: [
      'docker/ (Cấu hình Docker tham khảo cho hướng mở rộng VPS)'
    ],
    qa: 'Hỏi: Khi đóng gói Docker Compose lên VPS cần chú ý gì nhất cho SQL Server? → Trả lời: Cần mount volume bền vững cho dữ liệu DB, thiết lập cron sao lưu định kỳ và cấu hình Reverse Proxy SSL (Nginx/Cloudflare).'
  },
  {
    num: 27,
    part: 'LỜI CẢM ƠN',
    time: '0:20',
    title: 'Lời cảm ơn Hội đồng & Giảng viên hướng dẫn',
    speech:
      'Em xin chân thành cảm ơn Quý Thầy Cô trong Hội đồng đã dành thời gian lắng nghe phần trình bày của em. Em xin gửi lời cảm ơn sâu sắc tới cô ThS. Đinh Thị Hồng Loan và thầy ThS. Nguyễn Thanh Truyền đã hỗ trợ, hướng dẫn em hoàn thành đồ án tốt nghiệp này. Em rất mong nhận được ý kiến đóng góp từ Quý Thầy Cô. Em xin hết ạ!',
    breakdown: [
      { label: 'Thông tin Đồ án Tốt nghiệp', detail: 'Sinh viên: Trần Nguyễn Minh Khôi – MSSV: 1150080059 (11_ĐH_CNPM1); GVHD: ThS. Đinh Thị Hồng Loan & ThS. Nguyễn Thanh Truyền.' }
    ],
    codeRefs: [
      'http://localhost:3000/api/docs (Swagger API)',
      'https://graduation-project-l9zg.vercel.app (Frontend)'
    ],
    qa: 'Cúi chào nhẹ, mở sẵn IDE / Swagger / Web Demo để trả lời câu hỏi của Hội đồng.'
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
          <span class="slide-num">SLIDE ${s.num} / 27</span>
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
          <div class="block-label">Source Code &amp; Dữ liệu đối chiếu</div>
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
  <title>DentalKhoi ERP - Cẩm Nang Thuyết Trình Theo Từng Trang Slide</title>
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
      <div class="sub-brand">ĐATN: HỆ THỐNG QUẢN LÝ PHÒNG KHÁM NHA KHOA TÍCH HỢP ERP &amp; BẢO MẬT EMR (27 SLIDES)</div>
    </div>
    <div class="meta-box">
      <strong>Phiên bản:</strong> v0.17 (Chi tiết từng ô)<br>
      <strong>Ngày lập:</strong> 21/12/2026<br>
      <strong>Sinh viên:</strong> Trần Nguyễn Minh Khôi · 1150080059<br>
      <strong>Nguồn slide:</strong> ĐATN_1150080059_Trần_Nguyễn_Minh_Khôi.pptx
    </div>
  </div>

  <div class="intro-box">
    <p><strong>Cách sử dụng khi bảo vệ ĐATN:</strong> Mỗi thẻ slide gồm 4 phần: <strong>Lời thoại gợi ý</strong>, <strong>Giải thích chi tiết từng ô / từng dòng bảng / từng sơ đồ trên slide</strong> (đảm bảo slide có bao nhiêu ô dữ liệu đều có giải thích tương ứng), <strong>Source Code đối chiếu</strong>, và <strong>Câu hỏi phản biện</strong>.</p>
  </div>

  ${slideCardsHtml}

  <div class="footer-note">
    <div>DentalKhoi ERP Platform · Cẩm nang Bảo vệ Đồ án Tốt nghiệp (v0.17)</div>
    <div>TP. Hồ Chí Minh, ngày 21 tháng 12 năm 2026 · Khoa CNTT – ĐH Tài nguyên &amp; Môi trường TP.HCM</div>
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
