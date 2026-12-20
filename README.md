# DentalKhoi — Hệ Thống Quản Lý Phòng Khám Nha Khoa (ERP & EMR)

**DentalKhoi** là hệ thống quản lý phòng khám nha khoa tích hợp quy trình ERP & bảo mật hồ sơ bệnh án EMR, xây dựng theo kiến trúc **Monorepo (`npm workspaces`)** gồm **Frontend React**, **Backend NestJS**, **Microsoft SQL Server (Prisma ORM)**, thanh toán trực tuyến **VNPAY / MoMo Sandbox** và **Trợ lý AI tư vấn đặt lịch**.

---

## 📑 Mục lục

- [1. Công nghệ & Kiến trúc](#1-công-nghệ--kiến-trúc)
- [2. Các phân hệ nghiệp vụ hiện có](#2-các-phân-hệ-nghiệp-vụ-hiện-có)
- [3. Yêu cầu hệ thống & Cài đặt SQL Server](#3-yêu-cầu-hệ-thống--cài-đặt-sql-server)
- [4. Cài đặt & Chạy Local](#4-cài-đặt--chạy-local)
- [5. Danh sách tài khoản kiểm thử](#5-danh-sách-tài-khoản-kiểm-thử)
- [6. Triển khai Demo Online (Vercel + Ngrok)](#6-triển-khai-demo-online-vercel--ngrok)
- [7. Các lệnh thường dùng (Scripts)](#7-các-lệnh-thường-dùng-scripts)
- [8. Cấu trúc thư mục & Tài liệu](#8-cấu-trúc-thư-mục--tài-liệu)
- [9. Xử lý lỗi thường gặp (Troubleshooting)](#9-xử-lý-lỗi-thường-gặp-troubleshooting)

---

## 1. Công nghệ & Kiến trúc

- **Frontend (`apps/web`)**: React 19, TypeScript, Vite 8, Tailwind CSS v4, React Router 7, Lucide React, jsPDF / html2canvas-pro / JSZip (in phiếu A5 & xuất Excel).
- **Backend (`apps/api`)**: NestJS 12, TypeScript, JWT (`expiresIn: 8h`), `bcryptjs`, `helmet`, `ThrottlerGuard`, `ValidationPipe` (`whitelist`, `forbidNonWhitelisted`), OpenAPI / Swagger UI.
- **Cơ sở dữ liệu & ORM**: Microsoft SQL Server (Express/Standard) qua Prisma ORM `6.19.0`, giao dịch an toàn mức `Serializable` cho cấp STT, trừ kho FEFO và hạch toán thu chi.
- **Thanh toán trực tuyến**: VNPAY Sandbox & MoMo Sandbox (xác thực chữ ký HMAC SHA256/SHA512 qua IPN/Return).
- **Trợ lý AI (`/booking`)**: Local AI (`Ollama Qwen2.5`) kết hợp tra cứu bảng giá & tri thức Q&A trực tiếp từ SQL Server (`AiConsultationKnowledge`).
- **Kiểm thử & Chất lượng mã nguồn**: Vitest, Testing Library, Oxlint.

---

## 2. Các phân hệ nghiệp vụ hiện có

| Phân hệ | Đường dẫn | Chức năng chính |
| :--- | :--- | :--- |
| **Cổng Khách hàng & AI** | `/booking` | Không cần đăng nhập. Chat Trợ lý AI hỏi giá & triệu chứng, áp dụng dịch vụ vào form, chọn bác sĩ có lịch trực (Ca sáng/chiều/tối `18:00 - 20:00`) và gửi đơn đặt lịch về Tiếp nhận. |
| **Tiếp nhận & Thanh toán** | `/reception` | Quản lý hồ sơ bệnh nhân (`MBN`), lập phiếu tiếp nhận (`TNK`), chỉ định dịch vụ kèm định mức VTYT dự kiến, thu tiền (Tiền mặt / MoMo / VNPAY), in phiếu A5 có STT, sửa triệu chứng/chuyển phòng khi vé còn `WAITING`, hủy phiếu. |
| **Bác sĩ điều trị** | `/doctor` | Quy trình 4 bước: Hàng đợi gọi STT → Kê VTYT thường, VTYT vô cảm & **Đơn thuốc mang về** (`THUOC_DON`, ẩn giá vốn) → Kết luận lâm sàng, hẹn tái khám & in phiếu A5 → Ghi sổ (tự trừ kho FEFO & đẩy kế toán). Hỗ trợ **Trả lại Tiếp nhận** hoặc Ngừng khám khi đang khám. |
| **Quản lý Kho** | `/warehouse` | Tổng quan & chi tiết tồn kho theo lô/hạn dùng cho 4 nhóm (`VTYT thường`, `Thuốc vô cảm`, `Đơn thuốc mang về`, `Văn phòng phẩm`), phiếu nhập/xuất (`MVT`/`XVT`), xuất hủy lô hết hạn (`*Deleted`), **Cài đặt định mức dịch vụ (`/warehouse/norms`)** và **Hoàn nhập kho (`RETURN_IN`)**. |
| **Kế toán quản trị** | `/accounting` | Tách bạch 3 sổ (`CASH` Thu chi thực tế, `PERFORMANCE` Doanh thu/Giá vốn, `LOSS` Tổn thất kho). Quản lý công nợ & tuổi nợ (`PATIENT_RECEIVABLE`, `SUPPLIER_PAYABLE`, `EMPLOYEE_PAYABLE`), lập kiểm quỹ cuối ngày & yêu cầu hoàn tiền (`accounting-staff`), **Kế toán trưởng (`accounting`)** duyệt nhập kho `MVT`, duyệt kiểm quỹ, duyệt hoàn tiền và khóa kỳ kế toán. |
| **Hành chính Nhân sự** | `/hr` | Quản lý nhân sự (`NV-xxxx`), cấu hình 3 mốc giờ làm việc, xếp lịch T2–T7 hàng loạt, chấm công Check-in/Check-out & bổ sung công, đồng bộ thưởng dịch vụ 2%, lập & khóa bảng lương, quản lý phân quyền (SoD). |
| **Quản trị viên (IT)** | `/admin` | Bộ phận IT hỗ trợ kỹ thuật: theo dõi tình trạng tài khoản, khóa/mở tài khoản, đặt lại mật khẩu, tra cứu Audit Log và quản trị/đồng bộ tri thức Trợ lý AI. |

---

## 3. Yêu cầu hệ thống & Cài đặt SQL Server

- **Node.js**: `>= 22.0.0`
- **npm**: `>= 10.0.0`
- **Microsoft SQL Server** (Express 2017+ hoặc Developer/Standard)

### Kích hoạt TCP/IP cổng `1433` cho SQL Server Express
1. Mở **SQL Server Configuration Manager** (`SQLServerManager16.msc` hoặc `Win + R`).
2. Vào **SQL Server Network Configuration** → **Protocols for SQLEXPRESS** → bật **TCP/IP** (`Enabled = Yes`).
3. Tại tab **IP Addresses** → kéo xuống **IPAll**: xóa trống **TCP Dynamic Ports**, đặt **TCP Port = `1433`**.
4. Khởi động lại service **SQL Server (SQLEXPRESS)** và tạo database `[Graduation-Project]`.

---

## 4. Cài đặt & Chạy Local

### Bước 1: Cài dependencies
```powershell
npm install
```

### Bước 2: Tạo file `.env` ở thư mục gốc
```env
DATABASE_URL=sqlserver://localhost:1433;database=Graduation-Project;integratedSecurity=true;trustServerCertificate=true;schema=dbo
JWT_SECRET=local-development-secret-change-before-production
NODE_ENV=development
DEMO_SEED_ENABLED=false

API_PORT=3000
FRONTEND_URL=http://localhost:5173
VITE_API_URL=http://localhost:3000/api

# MoMo Sandbox & VNPAY Sandbox
MOMO_PARTNER_CODE=MOMO
MOMO_ACCESS_KEY=F8BBA842ECF85
MOMO_SECRET_KEY=K951B6PE1waDMi640xX08PD3vg6EkVlz
MOMO_REDIRECT_URL=http://localhost:3000/api/payments/momo/return
MOMO_IPN_URL=https://your-ngrok-domain.ngrok-free.app/api/payments/momo/ipn

VNPAY_TMN_CODE=P1ZX9P2M
VNPAY_HASH_SECRET=PBSBVSYCBHAAYKYDQQQBIBPJHXPHCYDJ
VNPAY_URL=https://sandbox.vnpayment.vn/paymentv2/vpcpay.html
VNPAY_RETURN_URL=http://localhost:3000/api/payments/vnpay/return
VNPAY_IPN_URL=https://your-ngrok-domain.ngrok-free.app/api/payments/vnpay/ipn
```
*(Lưu ý: khi `NODE_ENV=production`, bắt buộc đổi `JWT_SECRET` thành chuỗi ngẫu nhiên `>= 32` ký tự khác giá trị mẫu.)*

### Bước 3: Khởi tạo Prisma & Dữ liệu mẫu
```powershell
npm run db:generate
npm run db:push
npm run db:seed
```

### Bước 4: Khởi chạy dự án
```powershell
npm run dev
```
- **Frontend**: `http://localhost:5173`
- **Backend Health**: `http://localhost:3000/api/health`
- **Swagger UI / OpenAPI**: `http://localhost:3000/api/docs` · `http://localhost:3000/api/openapi.json`

---

## 5. Danh sách tài khoản kiểm thử

Tất cả tài khoản mẫu dùng mật khẩu chung: **`Dental@123`**

| Tên đăng nhập | Vai trò | Đường dẫn | Ghi chú |
| :--- | :--- | :--- | :--- |
| `admin` | Quản trị viên (IT) | `/admin` | Hỗ trợ tài khoản, mật khẩu, Audit Log & AI |
| `reception` | Nhân viên tiếp nhận | `/reception` | Đón tiếp, chỉ định dịch vụ, thanh toán, chuyển bác sĩ |
| `doctor-minh` | Bác sĩ lâm sàng | `/doctor` | BS. CKI. Nguyễn Hoàng Minh (ngoài ra có `doctor-lan`, `doctor-huy`) |
| `warehouse` | Quản lý kho | `/warehouse` | Quản lý lô FEFO, nhập/xuất kho & cài định mức dịch vụ |
| `accounting-staff` | Nhân viên kế toán | `/accounting` | Thu chi, công nợ, lập kiểm quỹ/hoàn tiền (không tự duyệt) |
| `accounting` | Kế toán trưởng | `/accounting` | Duyệt nhập kho, duyệt kiểm quỹ/sai sót, duyệt hoàn tiền, khóa kỳ |
| `hr` | Hành chính nhân sự | `/hr` | Nhân sự, xếp lịch, chấm công, thưởng 2%, bảng lương |

---

## 6. Triển khai Demo Online (Vercel + Ngrok)

Dự án đã cấu hình sẵn để deploy **Frontend trên Vercel** kết nối về **Backend + SQL Server chạy qua Ngrok**:
1. **Frontend (`apps/web`) trên Vercel**:
   - Đặt **Root Directory** = `apps/web` (đã có sẵn [apps/web/vercel.json](apps/web/vercel.json) rewrite SPA và [ngrok-fetch.ts](apps/web/src/lib/ngrok-fetch.ts) gắn header bỏ qua trang cảnh báo ngrok).
   - Đặt biến môi trường `VITE_API_URL=https://<domain-ngrok>/api`.
2. **Backend + Ngrok trên máy chạy API**:
   - Cập nhật `FRONTEND_URL=https://<ten-app>.vercel.app` trong `.env`.
   - Khởi động đồng thời API và Ngrok bằng script:
     ```powershell
     powershell -ExecutionPolicy Bypass -File scripts/start-backend-ngrok.ps1
     ```

---

## 7. Các lệnh thường dùng (Scripts)

| Lệnh | Ý nghĩa |
| :--- | :--- |
| `npm run dev` | Chạy song song Web (`5173`) và API (`3000`) |
| `npm run dev:web` / `npm run dev:api` | Chạy riêng Frontend hoặc Backend |
| `npm run build` | Sinh Prisma Client và build production toàn bộ workspace |
| `npm test` | Chạy toàn bộ unit tests (Vitest) |
| `npm run test:e2e` | Chạy End-to-End tests cho Backend API |
| `npm run lint` | Kiểm tra mã nguồn bằng Oxlint |
| `npm run db:push` / `npm run db:seed` | Đồng bộ schema vào SQL Server và nạp dữ liệu mẫu |
| `npm run db:studio` | Mở Prisma Studio duyệt dữ liệu trực quan |

---

## 8. Cấu trúc thư mục & Tài liệu

```text
Graduation-Project/
├── apps/
│   ├── api/                 # NestJS 12 REST API + Prisma (accounting, ai-assistant, auth, doctor, payments, personnel, reception, reports, warehouse)
│   └── web/                 # React 19 + Vite 8 + Tailwind CSS v4 (features theo từng role + vercel.json)
├── Document/
│   ├── Document/            # Báo cáo, Slide, Hướng dẫn Demo (Demo.docx)
│   └── User guide/          # Tài liệu quy trình chuẩn, Quy trình ngược, Route & Mã nguồn (PDF theo version)
├── scripts/                 # Script khởi động ngrok & xuất tài liệu PDF
├── Test/                    # Bộ test kịch bản & APIdog collection
├── .env                     # Biến môi trường local (không push lên Git)
├── .gitignore               # Loại trừ node_modules, .env, Report/, photo/, *.mp4,...
└── package.json             # Cấu hình npm workspaces
```

---

## 9. Xử lý lỗi thường gặp (Troubleshooting)

- **`Can't reach database server at localhost:1433`**: Kiểm tra service `SQL Server (SQLEXPRESS)` đang ở trạng thái **Running** và đã bật TCP/IP cổng `1433`.
- **`Invalid environment configuration: JWT_SECRET...`**: Đảm bảo `JWT_SECRET` trong `.env` có độ dài `>= 32` ký tự (và đổi khỏi giá trị mặc định nếu chạy `NODE_ENV=production`).
- **`EADDRINUSE: address already in use :::3000` / `5173`**: Tắt tiến trình cũ đang chiếm cổng (`Get-Process -Id (Get-NetTCPConnection -LocalPort 3000).OwningProcess | Stop-Process -Force`).
- **`ERR_NGROK_3200` khi dùng Vercel**: Kiểm tra lại cửa sổ `ngrok` đã chạy và đúng authtoken/domain chưa.
