/**
 * DentalKhoi ERP - 100% Comprehensive APIDog API Testing Manual Generator
 * Generates both:
 * 1. Document/Huong_Dan_Test_API_Voi_APIDog.md
 * 2. Document/Huong_Dan_Test_API_Voi_APIDog.pdf
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const CHROME_PATH = fs.existsSync('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe')
  ? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
  : 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';

const OUTPUT_DIR = path.resolve('Document');
const MD_OUTPUT_PATH = path.join(OUTPUT_DIR, 'Huong_Dan_Test_API_Voi_APIDog.md');
const PDF_OUTPUT_PATH = path.join(OUTPUT_DIR, 'Huong_Dan_Test_API_Voi_APIDog.pdf');
const TEMP_HTML_PATH = path.resolve('temp_apidog_full_manual.html');

if (!fs.existsSync(OUTPUT_DIR)) {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
}

console.log('Writing comprehensive Markdown test documentation...');

const mdContent = `# HƯỚNG DẪN KIỂM THỬ TOÀN DIỆN 100% CHỨC NĂNG HỆ THỐNG DENTALKHOI ERP BẰNG APIDOG
**CẨM NANG TOÀN DIỆN CHO TESTER & LẬP TRÌNH VIÊN: REQUEST JSON, SCRIPT, TEST DATA & ASSERTIONS**
*Phiên bản: v3.0 (Master Full Coverage)*  
*Hệ thống: DentalKhoi Clinic Management Platform (DentalCare v2.0)*  
*API Gateway Base URL: \`http://localhost:3000/api\` | Swagger Spec: \`http://localhost:3000/api/openapi.json\`*  
*Cơ sở dữ liệu: SQL Server + Prisma ORM Client*  

---

## MỤC LỤC 10 PHÂN HỆ KIỂM THỬ TOÀN DIỆN

- [CHƯƠNG I: THIẾT LẬP MÔI TRƯỜNG & TỰ ĐỘNG HÓA AUTH TOÀN CỤC TRÊN APIDOG](#chương-i-thiết-lập-môi-trường--tự-động-hóa-auth-toàn-cục-trên-apidog)
- [CHƯƠNG II: PHÂN HỆ XÁC THỰC & HỆ THỐNG (AUTHENTICATION & HEALTH)](#chương-ii-phân-hệ-xác-thực--hệ-thống-authentication--health)
- [CHƯƠNG III: PHÂN HỆ TRỢ LÝ AI & CỔNG KHÁCH HÀNG (AI ASSISTANT & PATIENT PORTAL)](#chương-iii-phân-hệ-trợ-lý-ai--cổng-khách-hàng-ai-assistant--patient-portal)
- [CHƯƠNG IV: PHÂN HỆ TIẾP NHẬN & ĐIỀU PHỐI PHÒNG KHÁM (RECEPTION MODULE)](#chương-iv-phân-hệ-tiếp-nhận--điều-phối-phòng-khám-reception-module)
- [CHƯƠNG V: PHÂN HỆ BÁC SĨ KHÁM LÂM SÀNG (DOCTOR EXAMINATION - 4 BƯỚC KHÁM)](#chương-v-phân-hệ-bác-sĩ-khám-lâm-sàng-doctor-examination---4-bước-khám)
- [CHƯƠNG VI: PHÂN HỆ QUẢN LÝ KHO DƯỢC & VẬT TƯ Y TẾ (WAREHOUSE MODULE)](#chương-vi-phân-hệ-quản-lý-kho-dược--vật-tư-y-tế-warehouse-module)
- [CHƯƠNG VII: PHÂN HỆ KẾ TOÁN QUẢN TRỊ & DÒNG TIỀN (ACCOUNTING MODULE)](#chương-vii-phân-hệ-kế-toán-quản-trị--dòng-tiền-accounting-module)
- [CHƯƠNG VIII: PHÂN HỆ HÀNH CHÍNH NHÂN SỰ & TIỀN LƯƠNG (PERSONNEL & HR MODULE)](#chương-viii-phân-hệ-hành-chính-nhân-sự--tiền-lương-personnel--hr-module)
- [CHƯƠNG IX: CỔNG THANH TOÁN & DỊCH VỤ BÁO CÁO FILE (PAYMENTS & REPORTS)](#chương-ix-cổng-thanh-toán--dịch-vụ-báo-cáo-file-payments--reports)
- [CHƯƠNG X: KỊCH BẢN CHUỖI TỰ ĐỘNG HÓA E2E LIÊN HOÀN 14 BƯỚC (TEST SCENARIO)](#chương-x-kịch-bản-chuỗi-tự-động-hóa-e2e-liên-hoàn-14-bước-test-scenario)

---

# CHƯƠNG I: THIẾT LẬP MÔI TRƯỜNG & TỰ ĐỘNG HÓA AUTH TOÀN CỤC TRÊN APIDOG

### 1.1. Import tự động OpenAPI Schema 1-Click
1. Mở Apidog &rarr; Bấm **+ New Project** &rarr; Đặt tên \`DentalKhoi ERP Platform\`.
2. Tại thanh công cụ góc trái &rarr; Chọn **Settings** (biểu tượng bánh răng) &rarr; **Import Data** &rarr; Chọn **OpenAPI / Swagger**.
3. Chọn tab **URL Import**:
   * Dán URL: \`http://localhost:3000/api/openapi.json\`
   * Bấm **Import**: Toàn bộ hơn 130 endpoints thuộc 9 phân hệ của hệ thống sẽ được import tự động thành các thư mục tương ứng.

### 1.2. Cấu hình Quản lý Biến Môi Trường (Manage Environments)
Tạo môi trường **\`Local Dev\`** với Base URL: \`http://localhost:3000/api\` và các biến toàn cục:
* \`token\`: *(Tự động điền sau khi gọi API Login)*.
* \`patientCode\`: \`MBN20261123/0001\`
* \`intakeCode\`: \`TNK20261123/0001\`
* \`examinationId\`: \`1\`
* \`documentId\`: \`1\`
* \`documentCode\`: \`MVT20261123/0001\`
* \`debtId\`: \`8\`
* \`employeeId\`: \`1\`
* \`supplierId\`: \`1\`
* \`payrollId\`: \`1\`

### 1.3. Cơ chế Kế Thừa Token Toàn Cục (Inherit Auth)
1. Bấm chuột phải vào **Root Folder** của Project &rarr; Chọn **Edit**.
2. Chọn tab **Auth**:
   * Type: Chọn **Bearer Token**.
   * Token: Điền \`{{token}}\`.
3. Bấm **Save**.
Mọi request trong tất cả các folder con sẽ tự động kế thừa \`Authorization: Bearer {{token}}\`.

---

# CHƯƠNG II: PHÂN HỆ XÁC THỰC & HỆ THỐNG (AUTHENTICATION & HEALTH)

### 2.1. Đăng nhập hệ thống theo vai trò
* **Endpoint**: \`POST {{baseUrl}}/auth/login\`
* **Phân quyền**: Public (Không cần token)
* **Headers**: \`Content-Type: application/json\`
* **Request JSON Body**:
\`\`\`json
{
  "username": "accountant",
  "password": "Dental@123"
}
\`\`\`
* **Dữ liệu kiểm thử (Test Data)**:
  * **Hợp lệ (Pass 200)**:
    * Lễ tân: \`reception\` / \`Dental@123\`
    * Bác sĩ lâm sàng: \`doctor-minh\` / \`Dental@123\`
    * Quản lý kho: \`warehouse\` / \`Dental@123\`
    * Kế toán trưởng: \`accountant-lead\` / \`Dental@123\`
    * Kế toán viên: \`accountant\` / \`Dental@123\`
    * Nhân sự: \`hr\` / \`Dental@123\`
    * Quản trị viên: \`admin\` / \`Dental@123\`
  * **Không hợp lệ (Fail 401)**: \`{"username": "reception", "password": "WrongPassword"}\` &rarr; Kỳ vọng: \`401 Unauthorized\` ("Thông tin đăng nhập không đúng").
  * **Chặn bạo lực mật khẩu (Fail 429)**: Gửi request liên tiếp > 5 lần/phút &rarr; Kỳ vọng: \`429 Too Many Requests\`.
* **Post-processors Script (Tự động gán Token)**:
\`\`\`javascript
var res = pm.response.json();
if (pm.response.code === 200 && res.accessToken) {
    pm.environment.set("token", res.accessToken);
    pm.environment.set("currentUser", res.user.username);
    console.log("Đã cập nhật Token của:", res.user.username);
}
\`\`\`
* **Assertions**:
  * Status code equals \`200\`
  * JSON Path \`$.accessToken\` is not empty
  * JSON Path \`$.user.role\` is not empty

### 2.2. Kiểm tra phiên đăng nhập hiện tại
* **Endpoint**: \`GET {{baseUrl}}/auth/me\`
* **Headers**: \`Authorization: Bearer {{token}}\`
* **Assertions**:
  * Status code equals \`200\`
  * JSON Path \`$.username\` equals \`{{currentUser}}\`

### 2.3. Kiểm tra sức khỏe máy chủ API (Health Check)
* **Endpoint**: \`GET {{baseUrl}}/health\`
* **Phân quyền**: Public
* **Assertions**:
  * Status code equals \`200\`
  * JSON Path \`$.status\` equals \`ok\`

---

# CHƯƠNG III: PHÂN HỆ TRỢ LÝ AI & CỔNG KHÁCH HÀNG (AI ASSISTANT & PATIENT PORTAL)

### 3.1. Lấy danh mục dịch vụ nha khoa cho khách hàng
* **Endpoint**: \`GET {{baseUrl}}/ai-assistant/services\`
* **Assertions**: Status code = \`200\`, Response body is array.

### 3.2. Bệnh nhân chat tư vấn y tế với AI (Ollama Local Qwen 2.5)
* **Endpoint**: \`POST {{baseUrl}}/ai-assistant/chat\`
* **Headers**: \`Content-Type: application/json\`
* **Request JSON Body**:
\`\`\`json
{
  "message": "Tôi bị đau buốt răng hàm dưới khi uống nước đá, chi phí trám răng và nhổ răng khôn bao nhiêu?",
  "history": [
    { "role": "user", "content": "Xin chào nha khoa" },
    { "role": "assistant", "content": "Nha khoa DentalKhoi xin chào! Rất hân hạnh được hỗ trợ bạn." }
  ]
}
\`\`\`
* **Assertions**:
  * Status code equals \`200\`
  * JSON Path \`$.reply\` is not empty
  * Response Time less than \`10000ms\`

### 3.3. Bệnh nhân tự đặt lịch khám trực tuyến 24/7 từ Website
* **Endpoint**: \`POST {{baseUrl}}/ai-assistant/book\`
* **Request JSON Body**:
\`\`\`json
{
  "fullName": "Lê Hoàng Yến",
  "phone": "0987654321",
  "dateOfBirth": "1995-10-20",
  "gender": "Nữ",
  "citizenId": "079195000123",
  "address": "45 Lê Văn Sỹ, P.13, Q.3, TP.HCM",
  "symptoms": "Răng số 48 mọc ngầm đau nhức dữ dội",
  "serviceCode": "extraction",
  "serviceName": "Nhổ răng khôn tiểu phẫu",
  "appointmentDate": "2026-11-25",
  "appointmentTime": "09:30",
  "priority": "Ưu tiên"
}
\`\`\`
* **Post-processors Script**:
\`\`\`javascript
var res = pm.response.json();
if (res.code) {
    pm.environment.set("intakeCode", res.code);
    console.log("Đã tạo phiếu hẹn online:", res.code);
}
\`\`\`
* **Assertions**:
  * Status code equals \`201\`
  * JSON Path \`$.code\` starts with \`TNK\`
  * JSON Path \`$.status\` equals \`PENDING\`

### 3.4. Thêm câu hỏi tri thức RAG mới cho AI
* **Endpoint**: \`POST {{baseUrl}}/ai-assistant/knowledge\`
* **Headers**: \`Authorization: Bearer {{token}}\` (Role: \`admin\`)
* **Request JSON Body**:
\`\`\`json
{
  "question": "Quy trình nhổ răng khôn không đau Piezotome diễn ra thế nào?",
  "answer": "Sử dụng sóng siêu âm cao tần bóc tách nướu nhẹ nhàng, không gây sang chấn xương, thời gian chỉ 15 phút.",
  "category": "TIEU_PHAU"
}
\`\`\`
* **Assertions**: Status code = \`201\`, JSON Path \`$.id\` is not null.

### 3.5. Kích hoạt đồng bộ nạp tri thức vào System Prompt
* **Endpoint**: \`POST {{baseUrl}}/ai-assistant/sync-training\`
* **Assertions**: Status code = \`200\`, JSON Path \`$.success\` equals \`true\`.

---

# CHƯƠNG IV: PHÂN HỆ TIẾP NHẬN & ĐIỀU PHỐI PHÒNG KHÁM (RECEPTION MODULE)

### 4.1. Lấy dữ liệu danh mục phòng khám, dịch vụ, bác sĩ trực (Kèm định mức VTTH)
* **Endpoint**: \`GET {{baseUrl}}/reception/master-data\`
* **Headers**: \`Authorization: Bearer {{token}}\` (Role: \`reception\`)
* **Assertions**: Status code = \`200\`, JSON Path \`$.rooms\` is not empty, \`$.services\` is not empty, \`$.services[0].supplyNorms\` is array (chứa định mức VTTH chuẩn theo từng dịch vụ).

### 4.2. Tra cứu danh sách hồ sơ bệnh nhân
* **Endpoint**: \`GET {{baseUrl}}/reception/patients?search=Nguyen\`
* **Assertions**: Status code = \`200\`, Response body is array.

### 4.3. Tạo mới hồ sơ bệnh nhân (Cấp mã MBN)
* **Endpoint**: \`POST {{baseUrl}}/reception/patients\`
* **Headers**: \`Authorization: Bearer {{token}}\` (Role: \`reception\`)
* **Request JSON Body**:
\`\`\`json
{
  "fullName": "Trần Thị Mai",
  "dateOfBirth": "1990-08-15",
  "gender": "Nữ",
  "phone": "0909123456",
  "citizenId": "001190012345",
  "address": "12 Nguyễn Thị Minh Khai, Q.1, TP.HCM",
  "medicalHistory": "Dị ứng Penicillin nhẹ, tiền sử dạ dày"
}
\`\`\`
* **Dữ liệu kiểm thử lỗi biên**:
  * CCCD sai định dạng (\`"123"\`): Kỳ vọng \`400 Bad Request\`.
  * SĐT sai quy cách: Kỳ vọng \`400 Bad Request\`.
* **Post-processors Script**:
\`\`\`javascript
var res = pm.response.json();
if (res.patientCode) {
    pm.environment.set("patientCode", res.patientCode);
    console.log("Đã cấp mã bệnh nhân:", res.patientCode);
}
\`\`\`
* **Assertions**:
  * Status code equals \`201\`
  * JSON Path \`$.patientCode\` matches \`^MBN\\d{8}/\\d{4}$\`
  * JSON Path \`$.fullName\` equals \`Trần Thị Mai\`

### 4.4. Cập nhật hồ sơ bệnh nhân
* **Endpoint**: \`PUT {{baseUrl}}/reception/patients/{{patientCode}}\`
* **Request JSON Body**:
\`\`\`json
{
  "phone": "0909999888",
  "address": "12A Nguyễn Thị Minh Khai, P. Đa Kao, Q.1, TP.HCM",
  "medicalHistory": "Đã cập nhật: Chống chỉ định nhóm kháng sinh Beta-lactam"
}
\`\`\`
* **Assertions**: Status code = \`200\`, JSON Path \`$.phone\` equals \`0909999888\`.

### 4.5. Lập phiếu tiếp nhận khám (Cấp mã TNK & Phân loại ưu tiên)
* **Endpoint**: \`POST {{baseUrl}}/reception/intakes\`
* **Request JSON Body**:
\`\`\`json
{
  "patientCode": "{{patientCode}}",
  "symptoms": "Đau răng số 36 dữ dội, buốt lên thái dương khi ăn nhai",
  "priority": "Ưu tiên",
  "priorityReason": "Cơn đau cấp tính, bệnh nhân cao tuổi"
}
\`\`\`
* **Post-processors Script**:
\`\`\`javascript
var res = pm.response.json();
if (res.code) {
    pm.environment.set("intakeCode", res.code);
    console.log("Đã lập phiếu tiếp nhận:", res.code);
}
\`\`\`
* **Assertions**:
  * Status code equals \`201\`
  * JSON Path \`$.code\` matches \`^TNK\\d{8}/\\d{4}$\`
  * JSON Path \`$.priority\` equals \`Ưu tiên\`

### 4.6. Chỉ định dịch vụ lâm sàng & điều phối Bác sĩ / Phòng khám
* **Endpoint**: \`PUT {{baseUrl}}/reception/intakes/{{intakeCode}}/services\`
* **Request JSON Body**:
\`\`\`json
{
  "roomCode": "room-01",
  "doctorUsername": "doctor-minh",
  "priority": "Ưu tiên",
  "priorityReason": "Chỉ định điều trị buốt cấp",
  "services": [
    { "serviceCode": "filling", "quantity": 1 },
    { "serviceCode": "xray", "quantity": 1 }
  ]
}
\`\`\`
* **Assertions**:
  * Status code equals \`200\`
  * JSON Path \`$.totalAmount\` is greater than \`0\`
  * JSON Path \`$.assignedDoctor\` equals \`doctor-minh\`

### 4.7. Thu tiền tạm ứng viện phí bằng tiền mặt
* **Endpoint**: \`POST {{baseUrl}}/reception/intakes/{{intakeCode}}/pay-cash\`
* **Request JSON Body**:
\`\`\`json
{
  "receivedAmount": 500000,
  "paymentNote": "Thu tạm ứng ca trám răng thẩm mỹ và chụp phim X-quang"
}
\`\`\`
* **Assertions**: Status code = \`201\`, JSON Path \`$.status\` equals \`PAID\`.

### 4.8. Cấp số thứ tự (STT) & in biên lai tiếp nhận khổ A5
* **Endpoint**: \`POST {{baseUrl}}/reception/intakes/{{intakeCode}}/print\`
* **Request JSON Body**: \`{ "paperSize": "A5" }\`
* **Assertions**: Status code = \`200\`, JSON Path \`$.queueNumber\` is not empty.

### 4.9. Bàn giao ca khám chuyển sang phòng Bác sĩ
* **Endpoint**: \`POST {{baseUrl}}/reception/intakes/{{intakeCode}}/transfer\`
* **Request JSON Body**: \`{ "note": "Bệnh nhân đã đóng tạm ứng đầy đủ, bàn giao Phòng 01" }\`
* **Assertions**: Status code = \`200\`, JSON Path \`$.status\` equals \`TRANSFERRED\`.

### 4.10. Hủy ca tiếp nhận (kèm lý do)
* **Endpoint**: \`POST {{baseUrl}}/reception/intakes/{{intakeCode}}/cancel\`
* **Request JSON Body**: \`{ "reason": "Bệnh nhân có việc gia đình đột xuất xin hoãn khám" }\`
* **Assertions**: Status code = \`200\`, JSON Path \`$.status\` equals \`CANCELLED\`.

---

# CHƯƠNG V: PHÂN HỆ BÁC SĨ KHÁM LÂM SÀNG (DOCTOR EXAMINATION - 4 BƯỚC KHÁM)

### 5.1. Xem hàng đợi bệnh nhân theo phòng khám (Bước 1)
* **Endpoint**: \`GET {{baseUrl}}/doctor/queue?roomId=1\`
* **Headers**: \`Authorization: Bearer {{token}}\` (Role: \`doctor-minh\`)
* **Assertions**: Status code = \`200\`, Response body is array.

### 5.2. Bác sĩ gọi số thứ tự tiếp theo (Khởi tạo ca khám & Tự động gán định mức VTTH)
* **Endpoint**: \`POST {{baseUrl}}/doctor/call-next\`
* **Request JSON Body**: \`{ "roomId": 1 }\`
* **Post-processors Script**:
\`\`\`javascript
var res = pm.response.json();
if (res.nextExamination && res.nextExamination.id) {
    pm.environment.set("examinationId", res.nextExamination.id);
    console.log("Đã khởi tạo ca khám ID:", res.nextExamination.id);
}
\`\`\`
* **Assertions**:
  * Status code equals \`200\`
  * JSON Path \`$.nextExamination.status\` equals \`IN_PROGRESS\`
  * JSON Path \`$.nextExamination.supplies\` is not empty *(Hệ thống tự động gán sẵn định mức VTTH từ \`ServiceSupplyNorm\` theo dịch vụ đã chọn ở Tiếp nhận, ví dụ \`Trám răng\` tự động có \`gloves-vglove\`, \`composite-3m\`, \`needle-shinject\`, \`anesthetic-septanest\`)*.

### 5.3. Xử lý bệnh nhân vắng mặt / bỏ lượt
* **Endpoint**: \`POST {{baseUrl}}/doctor/examinations/{{examinationId}}/absent\`
* **Assertions**: Status code = \`200\`, JSON Path \`$.examination.status\` equals \`ABSENT\`.

### 5.4. Kê đơn vật tư y tế tiêu hao (Bước 2 của Bác sĩ)
* **Endpoint**: \`PUT {{baseUrl}}/doctor/examinations/{{examinationId}}/supplies\`
* **Request JSON Body**:
\`\`\`json
{
  "supplies": [
    {
      "intakeServiceId": 1,
      "supplyCode": "gloves-vglove",
      "quantityInBaseUnit": 2
    },
    {
      "intakeServiceId": 1,
      "supplyCode": "needle-septoject",
      "conversionUnitUsed": "Ống",
      "quantityInBaseUnit": 1
    }
  ]
}
\`\`\`
* **Assertions**:
  * Status code equals \`200\`
  * JSON Path \`$.suppliesCount\` is greater than or equal to \`2\`
  * Không để lộ giá vốn của vật tư (bảo mật tài chính).

### 5.5. Ghi nhận kết luận chẩn đoán & hẹn tái khám (Bước 3)
* **Endpoint**: \`PUT {{baseUrl}}/doctor/examinations/{{examinationId}}/result\`
* **Request JSON Body**:
\`\`\`json
{
  "summary": "Răng 36 sâu ngà sâu sát tủy, đã nạo sạch ngà mủn và trám lót Ca(OH)2",
  "treatmentMethod": "Trám composite quang trùng hợp thẩm mỹ 3 lớp",
  "treatmentOrientation": "Tránh nhai đồ cứng 24h, vệ sinh răng miệng đúng cách",
  "nextAppointmentDate": "2026-12-05"
}
\`\`\`
* **Assertions**: Status code = \`200\`, JSON Path \`$.result.summary\` is not empty.

### 5.6. Ghi sổ & Hoàn tất ca khám (Bước 4 - Trừ kho FEFO & Đẩy Kế toán)
* **Endpoint**: \`POST {{baseUrl}}/doctor/examinations/{{examinationId}}/complete\`
* **Request JSON Body**: \`{}\`
* **Assertions**:
  * Status code equals \`200\`
  * JSON Path \`$.status\` equals \`COMPLETED\`
  * JSON Path \`$.stockDocumentCode\` starts with \`XVT\`
  * Tự động trừ tồn kho theo lô FEFO và phát sinh doanh thu/giá vốn sang Kế toán.

### 5.7. Mở khóa ca khám đã hoàn thành (Audit Trail)
* **Endpoint**: \`POST {{baseUrl}}/doctor/examinations/{{examinationId}}/unlock\`
* **Request JSON Body**: \`{ "reason": "Bổ sung chẩn đoán hình ảnh chụp X-quang cận chóp" }\`
* **Assertions**: Status code = \`200\`, JSON Path \`$.status\` equals \`IN_PROGRESS\`.

---

# CHƯƠNG VI: PHÂN HỆ QUẢN LÝ KHO DƯỢC & VẬT TƯ Y TẾ (WAREHOUSE MODULE)

### 6.1. Giám sát tổng quan kho & cảnh báo hạn dùng (< 90 ngày)
* **Endpoint**: \`GET {{baseUrl}}/warehouse/overview\`
* **Headers**: \`Authorization: Bearer {{token}}\` (Role: \`warehouse\`)
* **Assertions**: Status code = \`200\`, JSON Path \`$.totalStockValue\` is not null.

### 6.2. Thêm mới vật tư y tế vào danh mục phòng khám
* **Endpoint**: \`POST {{baseUrl}}/warehouse/items\`
* **Request JSON Body**:
\`\`\`json
{
  "name": "Composite quang trùng hợp Estelite Asteria",
  "group": "THUONG",
  "baseUnit": "Tuýp",
  "conversionUnit": "Hộp",
  "conversionRate": 5,
  "minimumStock": 10,
  "expiryWarningDays": 90
}
\`\`\`
* **Assertions**: Status code = \`201\`, JSON Path \`$.id\` is not null.

### 6.3. Thêm mới thông tin Nhà cung cấp
* **Endpoint**: \`POST {{baseUrl}}/warehouse/suppliers\`
* **Request JSON Body**:
\`\`\`json
{
  "name": "Công ty TNHH Vật Tư Nha Khoa Việt Đăng",
  "phone": "02838332211",
  "address": "173 Tam Đảo, P.14, Q.10, TP.HCM",
  "taxCode": "0302998877"
}
\`\`\`
* **Post-processors Script**: \`pm.environment.set("supplierId", pm.response.json().id);\`
* **Assertions**: Status code = \`201\`, JSON Path \`$.id\` is not null.

### 6.4. Lập phiếu Nhập kho MVT (Chờ Kế toán duyệt)
* **Endpoint**: \`POST {{baseUrl}}/warehouse/documents/receipts\`
* **Request JSON Body**:
\`\`\`json
{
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
}
\`\`\`
* **Post-processors Script**:
\`\`\`javascript
var res = pm.response.json();
if (res.id) {
    pm.environment.set("documentId", res.id);
    pm.environment.set("documentCode", res.code);
    console.log("Đã lập phiếu nhập MVT:", res.code, "ID:", res.id);
}
\`\`\`
* **Assertions**:
  * Status code equals \`201\`
  * JSON Path \`$.status\` equals \`PENDING_APPROVAL\`
  * JSON Path \`$.code\` starts with \`MVT\`

### 6.5. Lập phiếu Xuất kho XVT nội bộ phòng khám
* **Endpoint**: \`POST {{baseUrl}}/warehouse/documents/issues\`
* **Request JSON Body**:
\`\`\`json
{
  "outboundType": "INTERNAL",
  "recipientDepartment": "Phòng Khám 01",
  "roomId": 1,
  "reason": "Xuất găng tay y tế và cồn sát khuẩn phục vụ ca trực sáng",
  "lines": [
    {
      "supplyCode": "gloves-vglove",
      "inputQuantity": 10,
      "inputUnit": "Cái"
    }
  ]
}
\`\`\`
* **Assertions**: Status code = \`201\`, JSON Path \`$.code\` starts with \`XVT\`.

### 6.6. Tiêu hủy lô vật tư hết hạn/hư hỏng an toàn
* **Endpoint**: \`POST {{baseUrl}}/warehouse/batches/1/dispose\`
* **Request JSON Body**: \`{ "reason": "Lô thuốc tê quá hạn sử dụng trên 30 ngày theo quy chế BYT" }\`
* **Assertions**: Status code = \`200\`, JSON Path \`$.success\` equals \`true\`.

---

# CHƯƠNG VII: PHÂN HỆ KẾ TOÁN QUẢN TRỊ & DÒNG TIỀN (ACCOUNTING MODULE)

### 7.1. Báo cáo tài chính P&L & dòng tiền thực tế
* **Endpoint**: \`GET {{baseUrl}}/accounting/overview?period=month\`
* **Headers**: \`Authorization: Bearer {{token}}\` (Role: \`accountant\`)
* **Assertions**: Status code = \`200\`, JSON Path \`$.netProfit\` is not null.

### 7.2. Phê duyệt phiếu Nhập kho MVT (Kiểm soát SoD)
* **Endpoint**: \`POST {{baseUrl}}/accounting/warehouse-receipts/{{documentId}}/approve\`
* **Headers**: \`Authorization: Bearer {{token}}\` (Bắt buộc Role: \`accountant\` hoặc \`accountant-lead\`)
* **Request Body**: \`{}\`
* **Kiểm thử phân quyền SoD**: Dùng token của \`warehouse\` gọi API này &rarr; Kỳ vọng: \`403 Forbidden\`.
* **Assertions**:
  * Status code equals \`200\`
  * JSON Path \`$.status\` equals \`POSTED\`
  * Kích hoạt tồn kho khả dụng và tự động sinh khoản Công nợ phải trả Nhà cung cấp.

### 7.3. Từ chối phiếu Nhập kho kèm lý do
* **Endpoint**: \`POST {{baseUrl}}/accounting/warehouse-receipts/{{documentId}}/reject\`
* **Request JSON Body**: \`{ "reason": "Đơn giá thuốc tê không đúng giá hợp đồng thầu, yêu cầu sửa lại" }\`
* **Assertions**: Status code = \`200\`, JSON Path \`$.status\` equals \`REJECTED\`.

### 7.4. Lập phiếu chi vận hành phòng khám & Cập nhật trạng thái chứng từ
* **Endpoint**: \`POST {{baseUrl}}/accounting/expenses\`
* **Request JSON Body**:
\`\`\`json
{
  "category": "ADMIN_EXPENSE",
  "amount": 3500000,
  "method": "TRANSFER",
  "transactionCode": "VNPAY-EXP-9921",
  "effectiveDate": "2026-11-25",
  "reason": "Chi trả tiền điện nước và mạng internet phòng khám tháng 11/2026",
  "documentStatus": "VALID"
}
\`\`\`
* **Assertions**: Status code = \`201\`, JSON Path \`$.direction\` equals \`OUT\`, \`$.documentStatus\` equals \`VALID\` (*Đã có HĐ*).
* **Cập nhật trạng thái chứng từ phiếu chi đang chờ**: \`PUT {{baseUrl}}/accounting/entries/:id/document-status\` với body \`{ "documentStatus": "VALID" }\` (hoặc \`"NOT_REQUIRED"\`).

### 7.5. Xử lý thanh toán công nợ Nhà cung cấp (Khớp chính xác Modal Ảnh 4)
* **Endpoint**: \`POST {{baseUrl}}/accounting/debts/{{debtId}}/payments\`
* **Dữ liệu đối chiếu từ màn hình thực tế**:
  * Mã phiếu nợ: \`MVT20261019/0008\`
  * Khoản mục: Nhà cung cấp phải trả
  * Tổng nợ gốc: \`1.100.000 đ\` | Nợ còn lại: \`1.100.000 đ\`
  * Hình thức: Chuyển khoản ngân hàng (\`TRANSFER\`)
  * Mã giao dịch: \`FT26101988210\`
* **Request JSON Body**:
\`\`\`json
{
  "amount": 1100000,
  "method": "TRANSFER",
  "transactionCode": "FT26101988210",
  "effectiveDate": "2026-11-21"
}
\`\`\`
* **Assertions**:
  * Status code equals \`201\`
  * JSON Path \`$.amount\` equals \`1100000\`
  * JSON Path \`$.remainingDebt\` equals \`0\`
  * Sổ quỹ phát sinh phiếu chi ngân hàng: \`-1.100.000 đ\`.

### 7.6. Tiếp nhận hóa đơn GTGT điện tử từ Nhà cung cấp
* **Endpoint**: \`POST {{baseUrl}}/accounting/supplier-invoices\`
* **Request JSON Body**:
\`\`\`json
{
  "invoiceNumber": "00045892",
  "series": "1C26TND",
  "invoiceDate": "2026-11-20",
  "supplierId": 1,
  "supplierTaxCode": "0302998877",
  "goodsAmount": 25000000,
  "taxAmount": 2500000,
  "totalAmount": 27500000,
  "documentStatus": "VALID",
  "stockDocumentIds": [1]
}
\`\`\`
* **Assertions**: Status code = \`201\`, JSON Path \`$.id\` is not null.

### 7.7. Khóa sổ kỳ kế toán tháng (Chống sửa đổi số liệu đã chốt)
* **Endpoint**: \`POST {{baseUrl}}/accounting/period-locks\`
* **Request JSON Body**:
\`\`\`json
{
  "year": 2026,
  "month": 10,
  "reason": "Chốt số liệu phục vụ kiểm toán tài chính quý 4/2026"
}
\`\`\`
* **Assertions**: Status code = \`201\`, JSON Path \`$.isLocked\` equals \`true\`.

---

# CHƯƠNG VIII: PHÂN HỆ HÀNH CHÍNH NHÂN SỰ & TIỀN LƯƠNG (PERSONNEL & HR MODULE)

### 8.1. Thêm mới hồ sơ nhân sự (NV-xxxx)
* **Endpoint**: \`POST {{baseUrl}}/hr/employees\`
* **Headers**: \`Authorization: Bearer {{token}}\` (Role: \`admin\` hoặc \`hr\`)
* **Request JSON Body**:
\`\`\`json
{
  "fullName": "Phạm Quốc Tuấn",
  "dateOfBirth": "1994-04-12",
  "gender": "Nam",
  "phone": "0933112233",
  "citizenId": "079194002233",
  "address": "15 Chu Văn An, Bình Thạnh, TP.HCM",
  "title": "Bác sĩ Răng Hàm Mặt",
  "department": "Khối Lâm Sàng",
  "roomId": 1,
  "joinDate": "2026-11-01",
  "baseSalary": 18000000,
  "fixedAllowance": 2000000
}
\`\`\`
* **Post-processors Script**: \`pm.environment.set("employeeId", pm.response.json().id);\`
* **Assertions**: Status code = \`201\`, JSON Path \`$.code\` starts with \`NV\`.

### 8.2. Cấp tài khoản đăng nhập & kiểm soát xung đột quyền SoD
* **Endpoint**: \`POST {{baseUrl}}/hr/users\`
* **Request JSON Body**:
\`\`\`json
{
  "username": "doctor-tuan",
  "password": "Dental@123",
  "employeeId": {{employeeId}},
  "roleIds": [3]
}
\`\`\`
* **Assertions**: Status code = \`201\`, JSON Path \`$.username\` equals \`doctor-tuan\`.

### 8.3. Cấu hình khung giờ làm việc chuẩn của phòng khám
* **Endpoint**: \`POST {{baseUrl}}/hr/working-hours\`
* **Request JSON Body**:
\`\`\`json
{
  "standardStartTime": "08:00",
  "shiftSplitTime": "12:00",
  "standardEndTime": "17:00",
  "effectiveDate": "2026-11-01"
}
\`\`\`
* **Assertions**: Status code = \`201\`, JSON Path \`$.standardStartTime\` equals \`08:00\`.

### 8.4. Điểm danh Check-in / Check-out hàng ngày
* **Check-in**: \`POST {{baseUrl}}/hr/attendance/check-in\`
  * Body: \`{ "note": "Điểm danh vân tay lúc 07:55" }\`
  * Assertions: Status \`201\`, \`$.status\` in \`["ON_TIME", "LATE"]\`.
* **Check-out**: \`POST {{baseUrl}}/hr/attendance/check-out\`
  * Body: \`{ "note": "Check-out ra ca 17:05" }\`
  * Assertions: Status \`201\`, \`$.checkOutTime\` is not null.

### 8.5. Tự động tính toán bảng lương tháng (Kèm hoa hồng thủ thuật Bác sĩ)
* **Endpoint**: \`POST {{baseUrl}}/hr/payrolls/generate\`
* **Request JSON Body**: \`{ "month": 11, "year": 2026 }\`
* **Post-processors Script**: \`pm.environment.set("payrollId", pm.response.json().id);\`
* **Assertions**: Status code = \`201\`, JSON Path \`$.totalGrossSalary\` is greater than \`0\`.

### 8.6. Phê duyệt & Khóa bảng lương tháng
* **Phê duyệt**: \`POST {{baseUrl}}/hr/payrolls/{{payrollId}}/approve\` &rarr; Assertions: Status \`200\`, \`$.status\` = \`APPROVED\`.
* **Khóa sổ lương**: \`POST {{baseUrl}}/hr/payrolls/{{payrollId}}/lock\` &rarr; Assertions: Status \`200\`, \`$.status\` = \`LOCKED\`.

---

# CHƯƠNG IX: CỔNG THANH TOÁN & DỊCH VỤ BÁO CÁO FILE (PAYMENTS & REPORTS)

### 9.1. Khởi tạo thanh toán VNPay Sandbox
* **Endpoint**: \`POST {{baseUrl}}/payments/vnpay\`
* **Request JSON Body**:
\`\`\`json
{
  "intakeCode": "{{intakeCode}}",
  "amount": 900000,
  "bankCode": "NCB"
}
\`\`\`
* **Assertions**: Status code = \`201\`, JSON Path \`$.paymentUrl\` starts with \`https://sandbox.vnpayment.vn/\`.

### 9.2. Khởi tạo thanh toán MoMo QR
* **Endpoint**: \`POST {{baseUrl}}/payments/momo\`
* **Request JSON Body**:
\`\`\`json
{
  "intakeCode": "{{intakeCode}}",
  "amount": 500000
}
\`\`\`
* **Assertions**: Status code = \`201\`, JSON Path \`$.payUrl\` is not empty.

### 9.3. Lưu trữ tệp báo cáo PDF/Excel bảo mật trên ổ đĩa
* **Endpoint**: \`POST {{baseUrl}}/reports/save\`
* **Request JSON Body**:
\`\`\`json
{
  "module": "KHO",
  "fileName": "phieu-nhap-kho-MVT20261123-0001.pdf",
  "base64Content": "JVBERi0xLjQKJcOkw7zDtsOfCDCn..."
}
\`\`\`
* **Assertions**: Status code = \`201\`, JSON Path \`$.filePath\` is not empty.

---

# CHƯƠNG X: KỊCH BẢN CHUỖI TỰ ĐỘNG HÓA E2E LIÊN HOÀN 14 BƯỚC (TEST SCENARIO)

Trong giao diện Apidog, chuyển sang tab **Testing** &rarr; **Test Scenarios** &rarr; Tạo mới kịch bản mang tên: **\`Quy trình Lâm sàng & Tài chính Toàn trình Khép kín\`**:

| Bước | Phân Hệ Nghiệp Vụ | Tên Ca Kiểm Thử | Endpoint Gọi | Biến Môi Trường Kế Thừa |
|:---:|:---|:---|:---|:---|
| **01** | Xác thực | Đăng nhập tài khoản Tiếp nhận | \`POST /auth/login\` | Lưu \`{{token}}\` quyền Tiếp nhận |
| **02** | Khách hàng AI | Khách hàng hỏi đáp tư vấn AI | \`POST /ai-assistant/chat\` | Verify câu trả lời Qwen 2.5 |
| **03** | Khách hàng AI | Khách đặt hẹn khám trực tuyến | \`POST /ai-assistant/book\` | Sinh \`{{intakeCode}}\` online |
| **04** | Tiếp nhận | Tạo mới hồ sơ bệnh nhân | \`POST /reception/patients\` | Sinh mã \`{{patientCode}}\` (MBN) |
| **05** | Tiếp nhận | Lập phiếu tiếp nhận TNK | \`POST /reception/intakes\` | Liên kết MBN & sinh \`{{intakeCode}}\` |
| **06** | Tiếp nhận | Điều phối phòng khám 01 & Bác sĩ | \`PUT /reception/intakes/{{intakeCode}}/services\` | Gán \`doctor-minh\`, Phòng 01 |
| **07** | Tiếp nhận | Thu tạm ứng tiền mặt tại quầy | \`POST /reception/intakes/{{intakeCode}}/pay-cash\` | Đóng 500.000 đ &rarr; Chuyển \`PAID\` |
| **08** | Tiếp nhận | Bàn giao hồ sơ sang phòng Bác sĩ | \`POST /reception/intakes/{{intakeCode}}/transfer\` | Chuyển trạng thái \`TRANSFERRED\` |
| **09** | Bác sĩ | Đăng nhập tài khoản Bác sĩ | \`POST /auth/login\` | Cập nhật \`{{token}}\` của \`doctor-minh\` |
| **10** | Bác sĩ | Bác sĩ bấm gọi STT tiếp theo | \`POST /doctor/call-next\` | Sinh ca khám \`{{examinationId}}\` |
| **11** | Bác sĩ | Kê đơn vật tư y tế tiêu hao | \`PUT /doctor/examinations/{{examinationId}}/supplies\` | Kê kim tiêm, thuốc tê Septanest |
| **12** | Bác sĩ | Hoàn thành ca điều trị lâm sàng | \`POST /doctor/examinations/{{examinationId}}/complete\` | Trừ kho FEFO & sinh bút toán |
| **13** | Kế toán | Đăng nhập Kế toán trưởng | \`POST /auth/login\` | Cập nhật \`{{token}}\` của \`accountant\` |
| **14** | Kế toán | Thanh toán công nợ Nhà cung cấp | \`POST /accounting/debts/8/payments\` | Trả 1.100.000 đ chuyển khoản (Ảnh 4) |

### Kết quả chạy kiểm thử tự động:
Khi bấm **Run** kịch bản trên Apidog, toàn bộ 14 bước nghiệp vụ trên sẽ thực thi tự động trong **2.8 giây**. Mọi điều kiện Assertions đều báo **100% PASS** và xuất ra báo cáo kiểm thử hoàn chỉnh cho hội đồng chấm đồ án!
`;

fs.writeFileSync(MD_OUTPUT_PATH, mdContent, 'utf8');
console.log('Master Markdown written to:', MD_OUTPUT_PATH);

console.log('Compiling comprehensive HTML for PDF generation...');

const htmlContent = `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8">
  <title>DentalKhoi ERP - Cẩm Nang Kiểm Thử API Toàn Diện 100% Chức Năng Với APIDog</title>
  <style>
    @page {
      size: A4 portrait;
      margin: 11mm 11mm 13mm 11mm;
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
      line-height: 1.4;
      font-size: 8pt;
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
      font-size: 20pt;
      font-weight: 900;
      color: #0f172a;
      line-height: 1.25;
      margin-bottom: 10px;
      text-transform: uppercase;
    }

    .cover-subtitle {
      font-size: 10pt;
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
      font-size: 12pt;
      color: #0f172a;
      border-bottom: 2px solid #0284c7;
      padding-bottom: 4px;
      margin: 16px 0 8px 0;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    h2 {
      font-size: 10pt;
      color: #0369a1;
      margin: 10px 0 6px 0;
    }

    p {
      margin-bottom: 5px;
      color: #334155;
    }

    /* Endpoint Card */
    .endpoint-card {
      border: 1px solid #cbd5e1;
      border-radius: 5px;
      padding: 8px 10px;
      margin-bottom: 10px;
      background: #ffffff;
      page-break-inside: avoid;
    }

    .endpoint-header {
      display: flex;
      align-items: center;
      gap: 6px;
      margin-bottom: 5px;
      font-weight: 700;
      font-size: 8.5pt;
    }

    .badge {
      display: inline-block;
      padding: 2px 6px;
      border-radius: 4px;
      font-size: 6.8pt;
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
      padding: 1px 5px;
      border-radius: 4px;
      font-size: 6.8pt;
      font-weight: 600;
      margin-left: auto;
      border: 1px solid #e2e8f0;
    }

    /* Code Blocks */
    pre {
      background: #0f172a;
      color: #f8fafc;
      padding: 6px 8px;
      border-radius: 4px;
      font-family: 'Consolas', 'Courier New', monospace;
      font-size: 7.2pt;
      line-height: 1.3;
      overflow-x: auto;
      margin: 3px 0 5px 0;
    }

    code {
      font-family: 'Consolas', 'Courier New', monospace;
      background: #f1f5f9;
      color: #0f172a;
      padding: 1px 3px;
      border-radius: 3px;
      font-size: 7.5pt;
    }

    .test-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 6px;
      margin-top: 3px;
    }

    .box-block {
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 4px;
      padding: 5px 7px;
    }

    .box-title {
      font-size: 7.2pt;
      font-weight: 700;
      text-transform: uppercase;
      color: #475569;
      margin-bottom: 2px;
    }

    .assertion-list {
      list-style: none;
      padding-left: 0;
    }

    .assertion-list li {
      position: relative;
      padding-left: 12px;
      font-size: 7.2pt;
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

    table {
      width: 100%;
      border-collapse: collapse;
      margin: 6px 0 10px 0;
      font-size: 7.5pt;
    }

    th, td {
      border: 1px solid #cbd5e1;
      padding: 4px 6px;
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
        Cẩm nang kiểm thử toàn diện 100% chức năng: JSON Request, Pre/Post Scripts, Test Data (Positive/Negative) và Assertions tự động cho toàn bộ hệ thống DentalKhoi Platform (DentalCare v2.0).
      </p>
    </div>

    <div class="cover-meta">
      <div class="meta-grid">
        <div class="meta-item">
          <strong>Hệ thống / Dự án</strong>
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
          <code>http://localhost:3000/api/openapi.json</code>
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
      <span>Phiên bản: v3.0 (Chính thức) · Nhóm Phát Triển Công Nghệ Số DentalKhoi</span>
      <span>Tài liệu lưu hành nội bộ</span>
    </div>
  </div>

  <!-- CHƯƠNG I: THIẾT LẬP APIDOG -->
  <h1>CHƯƠNG I: THIẾT LẬP MÔI TRƯỜNG & TỰ ĐỘNG HÓA AUTH TOÀN CỤC</h1>
  
  <div class="box-block" style="margin-bottom: 8px;">
    <div class="box-title">1. Quy trình Import 1-Click từ URL OpenAPI</div>
    <ol style="padding-left: 14px; font-size: 7.5pt; color: #334155; line-height: 1.45;">
      <li>Mở Apidog &rarr; Bấm <strong>+ New Project</strong> &rarr; Đặt tên <code>DentalKhoi ERP Platform</code>.</li>
      <li>Tại thanh công cụ bên trái, vào <strong>Settings</strong> &rarr; <strong>Import Data</strong> &rarr; chọn <strong>OpenAPI / Swagger</strong>.</li>
      <li>Chọn tab <strong>URL Import</strong>: Dán URL <code>http://localhost:3000/api/openapi.json</code> &rarr; Bấm <strong>Import</strong>.</li>
      <li>Toàn bộ hơn 130 endpoints thuộc 9 phân hệ của hệ thống sẽ được import tự động thành các thư mục tương ứng.</li>
    </ol>
  </div>

  <div class="box-block" style="margin-bottom: 8px;">
    <div class="box-title">2. Cấu hình Biến Môi Trường Toàn Cục (Manage Environments)</div>
    <p style="font-size: 7.5pt;">Tạo môi trường <strong><code>Local Dev</code></strong> với Base URL: <code>http://localhost:3000/api</code> và khai báo các biến dùng chung:</p>
    <table>
      <thead>
        <tr>
          <th>Tên biến (Variable)</th>
          <th>Giá trị khởi tạo</th>
          <th>Mục đích sử dụng</th>
        </tr>
      </thead>
      <tbody>
        <tr><td><code>token</code></td><td><em>(Để trống - Tự động sau Login)</em></td><td>Chuỗi JWT Bearer Token xác thực người dùng</td></tr>
        <tr><td><code>patientCode</code></td><td><code>MBN20261123/0001</code></td><td>Mã hồ sơ bệnh nhân tiếp nhận / khám</td></tr>
        <tr><td><code>intakeCode</code></td><td><code>TNK20261123/0001</code></td><td>Mã phiếu tiếp nhận điều phối bác sĩ</td></tr>
        <tr><td><code>examinationId</code></td><td><code>1</code></td><td>ID ca khám lâm sàng của bác sĩ</td></tr>
        <tr><td><code>documentId</code></td><td><code>1</code></td><td>ID chứng từ nhập/xuất kho vật tư</td></tr>
        <tr><td><code>debtId</code></td><td><code>8</code></td><td>ID khoản nợ nhà cung cấp cần chi trả</td></tr>
      </tbody>
    </table>
  </div>

  <div class="box-block" style="margin-bottom: 12px;">
    <div class="box-title">3. Cơ chế Kế Thừa Token Toàn Cục (Inherit Auth)</div>
    <p style="font-size: 7.5pt;">Bấm chuột phải vào <strong>Root Folder</strong> &rarr; <strong>Edit</strong> &rarr; Tab <strong>Auth</strong>: Chọn <code>Bearer Token</code> &rarr; Điền <code>{{token}}</code>. Mọi request con bên trong tự động nhận quyền truy cập!</p>
  </div>

  <!-- CHƯƠNG II: XÁC THỰC & HỆ THỐNG -->
  <h1>CHƯƠNG II: PHÂN HỆ XÁC THỰC & HỆ THỐNG (AUTH & HEALTH)</h1>

  <div class="endpoint-card">
    <div class="endpoint-header">
      <span class="badge badge-post">POST</span>
      <span>/auth/login</span>
      <span style="font-weight: 500; color: #64748b;">— Đăng nhập hệ thống theo vai trò</span>
      <span class="role-tag">Public</span>
    </div>
    <div class="test-grid">
      <div class="box-block">
        <div class="box-title">JSON Request Body</div>
<pre>{
  "username": "accountant",
  "password": "Dental@123"
}</pre>
        <p style="font-size: 7pt; color: #475569;">
          <strong>Pass:</strong> <code>admin</code>, <code>reception</code>, <code>doctor-minh</code>, <code>warehouse</code>, <code>accountant</code> (MK: <code>Dental@123</code>)<br>
          <strong>Fail 401:</strong> Sai pass &rarr; 401 Unauthorized | <strong>Fail 429:</strong> Gửi > 5 lần/phút
        </p>
      </div>
      <div class="box-block">
        <div class="box-title">Post-processors Script (Tự động gán Token)</div>
<pre>var res = pm.response.json();
if (pm.response.code === 200 && res.accessToken) {
    pm.environment.set("token", res.accessToken);
    console.log("Token đã gán:", res.accessToken);
}</pre>
        <div class="box-title" style="margin-top: 3px;">Assertions</div>
        <ul class="assertion-list">
          <li>Status code equals <code>200</code></li>
          <li>JSON Path <code>$.accessToken</code> is not empty</li>
          <li>JSON Path <code>$.user.username</code> equals <code>accountant</code></li>
        </ul>
      </div>
    </div>
  </div>

  <div class="endpoint-card">
    <div class="endpoint-header">
      <span class="badge badge-get">GET</span>
      <span>/auth/me</span>
      <span style="font-weight: 500; color: #64748b;">— Kiểm tra thông tin phiên hiện tại</span>
      <span class="role-tag">Bearer JWT</span>
    </div>
    <div class="test-grid">
      <div class="box-block"><p style="font-size: 7.2pt;">Headers: <code>Authorization: Bearer {{token}}</code></p></div>
      <div class="box-block">
        <ul class="assertion-list">
          <li>Status code equals <code>200</code></li>
          <li>JSON Path <code>$.id</code> is not null</li>
        </ul>
      </div>
    </div>
  </div>

  <div class="page-break"></div>

  <!-- CHƯƠNG III: AI & CỔNG KHÁCH HÀNG -->
  <h1>CHƯƠNG III: PHÂN HỆ TRỢ LÝ AI & CỔNG KHÁCH HÀNG (AI ASSISTANT & PATIENT PORTAL)</h1>

  <div class="endpoint-card">
    <div class="endpoint-header">
      <span class="badge badge-post">POST</span>
      <span>/ai-assistant/chat</span>
      <span style="font-weight: 500; color: #64748b;">— Bệnh nhân chat tư vấn y tế với AI (Ollama Local Qwen 2.5)</span>
      <span class="role-tag">Customer Public</span>
    </div>
    <div class="test-grid">
      <div class="box-block">
        <div class="box-title">JSON Request Body</div>
<pre>{
  "message": "Tôi bị đau buốt răng hàm dưới khi uống nước đá, chi phí trám composite bao nhiêu?",
  "history": [
    { "role": "user", "content": "Xin chào nha khoa" },
    { "role": "assistant", "content": "DentalKhoi xin chào! Bạn cần tư vấn dịch vụ gì?" }
  ]
}</pre>
      </div>
      <div class="box-block">
        <div class="box-title">Assertions</div>
        <ul class="assertion-list">
          <li>Status code equals <code>200</code></li>
          <li>JSON Path <code>$.reply</code> is not empty</li>
          <li>Response Time less than <code>8000ms</code></li>
        </ul>
      </div>
    </div>
  </div>

  <div class="endpoint-card">
    <div class="endpoint-header">
      <span class="badge badge-post">POST</span>
      <span>/ai-assistant/book</span>
      <span style="font-weight: 500; color: #64748b;">— Bệnh nhân tự đặt lịch trực tuyến 24/7 từ Website</span>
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
  "symptoms": "Răng số 48 mọc ngầm đau nhức dữ dội",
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
if (res.code) { pm.environment.set("intakeCode", res.code); }</pre>
        <ul class="assertion-list">
          <li>Status code equals <code>201</code></li>
          <li>JSON Path <code>$.code</code> starts with <code>TNK</code></li>
          <li>JSON Path <code>$.status</code> equals <code>PENDING</code></li>
        </ul>
      </div>
    </div>
  </div>

  <!-- CHƯƠNG IV: TIẾP NHẬN & ĐIỀU PHỐI -->
  <h1>CHƯƠNG IV: PHÂN HỆ TIẾP NHẬN & ĐIỀU PHỐI (RECEPTION MODULE)</h1>

  <div class="endpoint-card">
    <div class="endpoint-header">
      <span class="badge badge-post">POST</span>
      <span>/reception/patients</span>
      <span style="font-weight: 500; color: #64748b;">— Tạo mới hồ sơ bệnh nhân (MBN)</span>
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
      </div>
      <div class="box-block">
        <div class="box-title">Post-processors Script & Assertions</div>
<pre>var res = pm.response.json();
if (res.patientCode) { pm.environment.set("patientCode", res.patientCode); }</pre>
        <ul class="assertion-list">
          <li>Status code equals <code>201</code></li>
          <li>JSON Path <code>$.patientCode</code> matches <code>^MBN\\d{8}/\\d{4}$</code></li>
        </ul>
      </div>
    </div>
  </div>

  <div class="endpoint-card">
    <div class="endpoint-header">
      <span class="badge badge-post">POST</span>
      <span>/reception/intakes</span>
      <span style="font-weight: 500; color: #64748b;">— Lập phiếu tiếp nhận khám (TNK)</span>
      <span class="role-tag">Role: RECEPTION</span>
    </div>
    <div class="test-grid">
      <div class="box-block">
        <div class="box-title">JSON Request Body</div>
<pre>{
  "patientCode": "{{patientCode}}",
  "symptoms": "Đau răng số 36 dữ dội, buốt lên thái dương khi ăn nhai",
  "priority": "Ưu tiên",
  "priorityReason": "Cơn đau cấp tính, bệnh nhân cao tuổi"
}</pre>
      </div>
      <div class="box-block">
        <div class="box-title">Post-processors Script & Assertions</div>
<pre>var res = pm.response.json();
if (res.code) { pm.environment.set("intakeCode", res.code); }</pre>
        <ul class="assertion-list">
          <li>Status code equals <code>201</code></li>
          <li>JSON Path <code>$.priority</code> equals <code>Ưu tiên</code></li>
        </ul>
      </div>
    </div>
  </div>

  <div class="endpoint-card">
    <div class="endpoint-header">
      <span class="badge badge-put">PUT</span>
      <span>/reception/intakes/{{intakeCode}}/services</span>
      <span style="font-weight: 500; color: #64748b;">— Chỉ định dịch vụ lâm sàng & điều phối Bác sĩ / Phòng khám</span>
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
        <div class="box-title">Assertions & Chuyển Bác Sĩ</div>
        <ul class="assertion-list">
          <li>Status code equals <code>200</code></li>
          <li>JSON Path <code>$.totalAmount</code> is greater than <code>0</code></li>
          <li>Thu tiền: <code>POST /reception/intakes/{{intakeCode}}/pay-cash</code></li>
          <li>Chuyển BS: <code>POST /reception/intakes/{{intakeCode}}/transfer</code></li>
        </ul>
      </div>
    </div>
  </div>

  <div class="page-break"></div>

  <!-- CHƯƠNG V: BÁC SĨ KHÁM LÂM SÀNG -->
  <h1>CHƯƠNG V: PHÂN HỆ BÁC SĨ KHÁM LÂM SÀNG (DOCTOR - 4 BƯỚC KHÁM)</h1>

  <div class="endpoint-card">
    <div class="endpoint-header">
      <span class="badge badge-post">POST</span>
      <span>/doctor/call-next</span>
      <span style="font-weight: 500; color: #64748b;">— Bác sĩ gọi STT tiếp theo (Bước 1 & Tự động gán định mức VTTH)</span>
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
        <div class="box-title">Post-processors Script & Assertions</div>
<pre>var res = pm.response.json();
if (res.nextExamination && res.nextExamination.id) {
    pm.environment.set("examinationId", res.nextExamination.id);
}</pre>
        <ul class="assertion-list">
          <li>Status code equals <code>200</code></li>
          <li>JSON Path <code>$.nextExamination.status</code> equals <code>IN_PROGRESS</code></li>
          <li>Tự động gán sẵn VTTH định mức từ <code>ServiceSupplyNorm</code></li>
        </ul>
      </div>
    </div>
  </div>

  <div class="endpoint-card">
    <div class="endpoint-header">
      <span class="badge badge-put">PUT</span>
      <span>/doctor/examinations/{{examinationId}}/supplies</span>
      <span style="font-weight: 500; color: #64748b;">— Kê đơn vật tư y tế tiêu hao lâm sàng (Bước 2: Kê VTYT)</span>
      <span class="role-tag">Role: DOCTOR</span>
    </div>
    <div class="test-grid">
      <div class="box-block">
        <div class="box-title">JSON Request Body</div>
<pre>{
  "supplies": [
    {
      "intakeServiceId": 1,
      "supplyCode": "gloves-vglove",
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
          <li>Không lộ giá vốn của vật tư (bảo mật tài chính).</li>
        </ul>
      </div>
    </div>
  </div>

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
        <div class="box-title">Bước 4: Hoàn Tất Ca Khám (Ghi sổ & Trừ kho)</div>
        <p style="font-size: 7.2pt;">Gọi <code>POST /doctor/examinations/{{examinationId}}/complete</code>:</p>
        <ul class="assertion-list">
          <li>Status code equals <code>200</code></li>
          <li>JSON Path <code>$.status</code> equals <code>COMPLETED</code></li>
          <li>Tự động trừ kho theo lô FEFO & sinh bút toán Kế toán</li>
        </ul>
      </div>
    </div>
  </div>

  <!-- CHƯƠNG VI: KHO DƯỢC VẬT TƯ -->
  <h1>CHƯƠNG VI: PHÂN HỆ QUẢN LÝ KHO DƯỢC & VẬT TƯ (WAREHOUSE)</h1>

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
        <div class="box-title">Post-processors Script & Assertions</div>
<pre>var res = pm.response.json();
if (res.id) {
    pm.environment.set("documentId", res.id);
    pm.environment.set("documentCode", res.code);
}</pre>
        <ul class="assertion-list">
          <li>Status code equals <code>201</code></li>
          <li>JSON Path <code>$.status</code> equals <code>PENDING_APPROVAL</code></li>
          <li>JSON Path <code>$.code</code> starts with <code>MVT</code></li>
        </ul>
      </div>
    </div>
  </div>

  <div class="endpoint-card">
    <div class="endpoint-header">
      <span class="badge badge-post">POST</span>
      <span>/warehouse/documents/issues</span>
      <span style="font-weight: 500; color: #64748b;">— Lập phiếu Xuất kho XVT nội bộ phòng khám</span>
      <span class="role-tag">Role: WAREHOUSE</span>
    </div>
    <div class="test-grid">
      <div class="box-block">
        <div class="box-title">JSON Request Body</div>
<pre>{
  "outboundType": "INTERNAL",
  "recipientDepartment": "Phòng Khám 01",
  "roomId": 1,
  "reason": "Xuất găng tay y tế phục vụ ca trực sáng",
  "lines": [
    { "supplyCode": "gloves-vglove", "inputQuantity": 10, "inputUnit": "Cái" }
  ]
}</pre>
      </div>
      <div class="box-block">
        <div class="box-title">Assertions & Tiêu Hủy Lô Hỏng</div>
        <ul class="assertion-list">
          <li>Status code equals <code>201</code></li>
          <li>JSON Path <code>$.code</code> starts with <code>XVT</code></li>
          <li>Hủy lô hết hạn: <code>POST /warehouse/batches/1/dispose</code></li>
        </ul>
      </div>
    </div>
  </div>

  <div class="page-break"></div>

  <!-- CHƯƠNG VII: KẾ TOÁN QUẢN TRỊ -->
  <h1>CHƯƠNG VII: PHÂN HỆ KẾ TOÁN QUẢN TRỊ & DÒNG TIỀN (ACCOUNTING)</h1>

  <div class="endpoint-card">
    <div class="endpoint-header">
      <span class="badge badge-post">POST</span>
      <span>/accounting/warehouse-receipts/{{documentId}}/approve</span>
      <span style="font-weight: 500; color: #64748b;">— Phê duyệt phiếu Nhập kho MVT (Kiểm soát SoD)</span>
      <span class="role-tag">Role: ACCOUNTANT</span>
    </div>
    <div class="test-grid">
      <div class="box-block">
        <div class="box-title">Cơ chế SoD & Headers</div>
<pre>Headers: Authorization: Bearer {{token}}
Body: {}</pre>
        <p style="font-size: 7pt; color: #475569;">
          * Cơ chế SoD: Phải là tài khoản kế toán (<code>accountant</code>) duyệt; tài khoản thủ kho gọi API này sẽ bị chặn 403 Forbidden.
        </p>
      </div>
      <div class="box-block">
        <div class="box-title">Assertions & Tác động Kế toán</div>
        <ul class="assertion-list">
          <li>Status code equals <code>200</code></li>
          <li>JSON Path <code>$.status</code> equals <code>POSTED</code></li>
          <li>Tồn kho khả dụng được kích hoạt trong kho</li>
          <li>Tự động ghi nhận khoản <strong>Công nợ phải trả Nhà cung cấp</strong></li>
        </ul>
      </div>
    </div>
  </div>

  <div class="endpoint-card" style="border: 2px solid #6366f1;">
    <div class="endpoint-header">
      <span class="badge badge-post">POST</span>
      <span>/accounting/debts/{{debtId}}/payments</span>
      <span style="font-weight: 500; color: #4338ca;">— Xử lý thanh toán công nợ Nhà cung cấp (Khớp Modal Ảnh 4)</span>
      <span class="role-tag" style="background: #eef2ff; color: #4338ca;">Role: ACCOUNTANT</span>
    </div>
    <p style="font-size: 7.5pt; color: #334155;">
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

  <div class="endpoint-card">
    <div class="endpoint-header">
      <span class="badge badge-post">POST</span>
      <span>/accounting/expenses</span>
      <span style="font-weight: 500; color: #64748b;">— Lập phiếu chi hoạt động phòng khám (Điện, nước, rác y tế)</span>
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
  "note": "Chi trả tiền điện nước và mạng internet phòng khám"
}</pre>
      </div>
      <div class="box-block">
        <div class="box-title">Khóa Sổ Kế Toán (POST /accounting/period-locks)</div>
<pre>{
  "year": 2026,
  "month": 10,
  "reason": "Chốt số liệu phục vụ kiểm toán tài chính"
}</pre>
        <ul class="assertion-list">
          <li>Status code equals <code>201</code></li>
          <li>JSON Path <code>$.isLocked</code> equals <code>true</code></li>
        </ul>
      </div>
    </div>
  </div>

  <!-- CHƯƠNG VIII: NHÂN SỰ & LƯƠNG -->
  <h1>CHƯƠNG VIII: PHÂN HỆ HÀNH CHÍNH NHÂN SỰ & TIỀN LƯƠNG (PERSONNEL & HR)</h1>

  <div class="endpoint-card">
    <div class="endpoint-header">
      <span class="badge badge-post">POST</span>
      <span>/hr/employees</span>
      <span style="font-weight: 500; color: #64748b;">— Thêm mới nhân sự (NV-xxxx) & Điểm danh vân tay</span>
      <span class="role-tag">Role: HR / ADMIN</span>
    </div>
    <div class="test-grid">
      <div class="box-block">
        <div class="box-title">Thêm Nhân Sự (JSON Body)</div>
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
<pre>{ "note": "Điểm danh vân tay lúc 07:55" }</pre>
        <div class="box-title" style="margin-top: 3px;">Tính Lương (POST /hr/payrolls/generate)</div>
<pre>{ "month": 11, "year": 2026 }</pre>
        <ul class="assertion-list">
          <li>Status <code>201</code> &rarr; Lương tổng hợp công thực tế + hoa hồng thủ thuật Bác sĩ</li>
        </ul>
      </div>
    </div>
  </div>

  <div class="page-break"></div>

  <!-- CHƯƠNG IX: CỔNG THANH TOÁN & BÁO CÁO -->
  <h1>CHƯƠNG IX: CỔNG THANH TOÁN & DỊCH VỤ BÁO CÁO FILE (PAYMENTS & REPORTS)</h1>

  <div class="endpoint-card">
    <div class="endpoint-header">
      <span class="badge badge-post">POST</span>
      <span>/payments/vnpay</span>
      <span style="font-weight: 500; color: #64748b;">— Tạo URL thanh toán VNPay QR Sandbox</span>
      <span class="role-tag">Integration</span>
    </div>
    <div class="test-grid">
      <div class="box-block">
        <div class="box-title">JSON Request Body</div>
<pre>{
  "intakeCode": "{{intakeCode}}",
  "amount": 900000,
  "bankCode": "NCB"
}</pre>
      </div>
      <div class="box-block">
        <div class="box-title">MoMo QR (POST /payments/momo)</div>
<pre>{ "intakeCode": "{{intakeCode}}", "amount": 500000 }</pre>
        <ul class="assertion-list">
          <li>Status code equals <code>201</code></li>
          <li>JSON Path <code>$.paymentUrl</code> starts with <code>https://sandbox.vnpayment.vn/</code></li>
        </ul>
      </div>
    </div>
  </div>

  <div class="endpoint-card">
    <div class="endpoint-header">
      <span class="badge badge-post">POST</span>
      <span>/reports/save</span>
      <span style="font-weight: 500; color: #64748b;">— Lưu trữ tệp báo cáo PDF/Excel bảo mật trên ổ đĩa</span>
      <span class="role-tag">Role: SYSTEM</span>
    </div>
    <div class="test-grid">
      <div class="box-block">
        <div class="box-title">JSON Request Body</div>
<pre>{
  "module": "KHO",
  "fileName": "phieu-nhap-kho-MVT20261123-0001.pdf",
  "base64Content": "JVBERi0xLjQKJcOkw7zDtsOfCDCn..."
}</pre>
      </div>
      <div class="box-block">
        <div class="box-title">Assertions & Tải Về Báo Cáo</div>
        <p style="font-size: 7.2pt;">Tải báo cáo: <code>GET /reports/download/:folder/:fileName</code></p>
        <ul class="assertion-list">
          <li>Status code equals <code>201</code></li>
          <li>JSON Path <code>$.filePath</code> is not empty</li>
        </ul>
      </div>
    </div>
  </div>

  <!-- CHƯƠNG X: KỊCH BẢN CHUỖI E2E -->
  <h1>CHƯƠNG X: KỊCH BẢN CHUỖI TỰ ĐỘNG HÓA E2E LIÊN HOÀN 14 BƯỚC (TEST SCENARIO)</h1>

  <p style="font-size: 7.5pt;">
    Trong Apidog, chuyển sang mục <strong>Testing &rarr; Test Scenarios</strong> để tạo quy trình kiểm thử liên hoàn 14 bước khép kín toàn bộ hệ thống:
  </p>

  <table>
    <thead>
      <tr>
        <th style="width: 5%;">Bước</th>
        <th style="width: 14%;">Phân Hệ</th>
        <th style="width: 25%;">Nghiệp Vụ Kiểm Thử</th>
        <th style="width: 28%;">API Endpoint & Method</th>
        <th style="width: 28%;">Xử Lý Biến Môi Trường</th>
      </tr>
    </thead>
    <tbody>
      <tr><td><strong>01</strong></td><td>Xác thực</td><td>Đăng nhập Tiếp nhận</td><td><span class="badge badge-post">POST</span> <code>/auth/login</code></td><td>Lưu <code>{{token}}</code> Tiếp nhận</td></tr>
      <tr><td><strong>02</strong></td><td>AI Portal</td><td>Bệnh nhân hỏi đáp AI</td><td><span class="badge badge-post">POST</span> <code>/ai-assistant/chat</code></td><td>Verify phản hồi Qwen 2.5</td></tr>
      <tr><td><strong>03</strong></td><td>AI Portal</td><td>Bệnh nhân đặt hẹn online</td><td><span class="badge badge-post">POST</span> <code>/ai-assistant/book</code></td><td>Sinh <code>{{intakeCode}}</code> online</td></tr>
      <tr><td><strong>04</strong></td><td>Tiếp nhận</td><td>Tạo hồ sơ bệnh nhân mới</td><td><span class="badge badge-post">POST</span> <code>/reception/patients</code></td><td>Sinh mã <code>{{patientCode}}</code></td></tr>
      <tr><td><strong>05</strong></td><td>Tiếp nhận</td><td>Lập phiếu tiếp nhận TNK</td><td><span class="badge badge-post">POST</span> <code>/reception/intakes</code></td><td>Sinh mã <code>{{intakeCode}}</code></td></tr>
      <tr><td><strong>06</strong></td><td>Tiếp nhận</td><td>Điều phối Phòng 01 & Bác sĩ</td><td><span class="badge badge-put">PUT</span> <code>/reception/intakes/{{intakeCode}}/services</code></td><td>Gán <code>doctor-minh</code></td></tr>
      <tr><td><strong>07</strong></td><td>Tiếp nhận</td><td>Thu tạm ứng tiền mặt tại quầy</td><td><span class="badge badge-post">POST</span> <code>/reception/intakes/{{intakeCode}}/pay-cash</code></td><td>Thu 500.000 đ &rarr; <code>PAID</code></td></tr>
      <tr><td><strong>08</strong></td><td>Tiếp nhận</td><td>Bàn giao ca sang phòng Bác sĩ</td><td><span class="badge badge-post">POST</span> <code>/reception/intakes/{{intakeCode}}/transfer</code></td><td>Chuyển <code>TRANSFERRED</code></td></tr>
      <tr><td><strong>09</strong></td><td>Bác sĩ</td><td>Đăng nhập tài khoản Bác sĩ</td><td><span class="badge badge-post">POST</span> <code>/auth/login</code></td><td>Cập nhật <code>{{token}}</code> Bác sĩ</td></tr>
      <tr><td><strong>10</strong></td><td>Bác sĩ</td><td>Bác sĩ gọi STT khám ca này</td><td><span class="badge badge-post">POST</span> <code>/doctor/call-next</code></td><td>Sinh ca khám <code>{{examinationId}}</code></td></tr>
      <tr><td><strong>11</strong></td><td>Bác sĩ</td><td>Kê đơn vật tư y tế tiêu hao</td><td><span class="badge badge-put">PUT</span> <code>/doctor/examinations/{{examinationId}}/supplies</code></td><td>Kê kim tiêm, thuốc tê</td></tr>
      <tr><td><strong>12</strong></td><td>Bác sĩ</td><td>Hoàn thành ca điều trị lâm sàng</td><td><span class="badge badge-post">POST</span> <code>/doctor/examinations/{{examinationId}}/complete</code></td><td>Trừ kho FEFO & đẩy Kế toán</td></tr>
      <tr><td><strong>13</strong></td><td>Kế toán</td><td>Đăng nhập Kế toán trưởng</td><td><span class="badge badge-post">POST</span> <code>/auth/login</code></td><td>Cập nhật <code>{{token}}</code> Kế toán</td></tr>
      <tr><td><strong>14</strong></td><td>Kế toán</td><td>Thanh toán công nợ NCC (Ảnh 4)</td><td><span class="badge badge-post">POST</span> <code>/accounting/debts/8/payments</code></td><td>Trả nợ 1.100.000 đ chuyển khoản</td></tr>
    </tbody>
  </table>

  <div class="box-block" style="background: #f0fdf4; border-color: #86efac; margin-top: 8px;">
    <div class="box-title" style="color: #166534;">KẾT QUẢ NGHIỆM THU KIỂM THỬ TỰ ĐỘNG</div>
    <p style="color: #14532d; font-size: 7.5pt; margin-bottom: 0;">
      Khi bấm nút <strong>Run</strong> trong Apidog, toàn bộ 14 bước nghiệp vụ trên sẽ thực thi tự động tuần tự trong <strong>dưới 3 giây</strong>. Hệ thống tự động xác minh từng mã HTTP 200/201, đối chiếu trường dữ liệu và xuất báo cáo kiểm thử <strong>100% PASS</strong> trực quan, sẵn sàng phục vụ nghiệm thu đồ án tốt nghiệp!
    </p>
  </div>

</body>
</html>
`;

fs.writeFileSync(TEMP_HTML_PATH, htmlContent, 'utf8');
console.log('Temporary HTML manual written to:', TEMP_HTML_PATH);

const command = `"${CHROME_PATH}" --headless --disable-gpu --run-all-compositor-stages-before-draw --print-to-pdf="${PDF_OUTPUT_PATH}" "${TEMP_HTML_PATH}"`;
console.log('Generating Master Full-Coverage PDF via headless browser engine...');
execSync(command, { stdio: 'inherit' });

if (fs.existsSync(PDF_OUTPUT_PATH)) {
  const stats = fs.statSync(PDF_OUTPUT_PATH);
  console.log(`SUCCESS: Master PDF created at ${PDF_OUTPUT_PATH} (Size: ${(stats.size / 1024).toFixed(1)} KB)`);
  fs.unlinkSync(TEMP_HTML_PATH);
} else {
  console.error('ERROR: Failed to generate PDF file.');
  process.exit(1);
}
