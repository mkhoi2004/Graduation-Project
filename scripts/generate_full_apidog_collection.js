/**
 * Generates comprehensive Postman v2.1 / APIDog Collection JSON
 * covering BOTH Happy Path (luồng thuận) AND Negative/Security/SoD/StateMachine (ngược luồng)
 * across all 8 functional modules (~140+ test cases).
 * Writes to both Test/DentalKhoi_APIDog_Collection.json and Document/DentalKhoi_APIDog_Collection.json
 */

const fs = require('fs');
const path = require('path');

function syncVarScripts(lines) {
  return lines.map((line) =>
    line
      .replace(
        /pm\.collectionVariables\.set\(([^,]+),\s*([^;]+)\);/g,
        'pm.collectionVariables.set($1, $2); if (pm.environment) { pm.environment.set($1, $2); } if (pm.variables && pm.variables.set) { pm.variables.set($1, $2); }'
      )
      .replace(
        /pm\.collectionVariables\.get\(([^)]+)\)/g,
        '((pm.variables && pm.variables.get && pm.variables.get($1)) || (pm.environment && pm.environment.get($1)) || pm.collectionVariables.get($1))'
      )
  );
}

function reqItem({ name, method, url, body, tokenVar = 'tokenReception', auth = 'bearer', prerequest = [], test = [] }) {
  const item = {
    name,
    event: [],
    request: {
      method,
      header: body !== undefined ? [{ key: 'Content-Type', value: 'application/json' }] : [],
      url: url.startsWith('http') ? url : `{{baseUrl}}${url}`,
    },
  };
  if (auth === 'noauth') {
    item.request.auth = { type: 'noauth' };
  } else {
    item.request.auth = {
      type: 'bearer',
      bearer: [{ key: 'token', value: `{{${tokenVar}}}`, type: 'string' }],
    };
  }
  if (body !== undefined) {
    item.request.body = {
      mode: 'raw',
      raw: typeof body === 'string' ? body : JSON.stringify(body, null, 2),
    };
  }
  if (prerequest.length > 0) {
    item.event.push({
      listen: 'prerequest',
      script: { exec: syncVarScripts(prerequest), type: 'text/javascript' },
    });
  }
  if (test.length > 0) {
    item.event.push({
      listen: 'test',
      script: { exec: syncVarScripts(test), type: 'text/javascript' },
    });
  }
  if (item.event.length === 0) delete item.event;
  return item;
}

function loginRoleItem(label, username, targetVar) {
  return reqItem({
    name: `Login ${label} (${username})`,
    method: 'POST',
    url: '/api/auth/login',
    auth: 'noauth',
    body: { username, password: 'Dental@123' },
    test: [
      `pm.test('Login ${username} 200', function () { pm.response.to.have.status(200); });`,
      'var res = pm.response.json();',
      "pm.test('Has accessToken', function () { pm.expect(res.accessToken).to.be.a('string').and.not.empty; });",
      `if (res.accessToken) { pm.collectionVariables.set('${targetVar}', res.accessToken); }`,
    ],
  });
}

const collection = {
  info: {
    _postman_id: 'dentalkhoi-erp-apidog-full-coverage-2026',
    name: 'DentalKhoi ERP - Full Positive & Negative Suite',
    description:
      'Bộ kiểm thử toàn diện luồng thuận (Happy Path) + ngược luồng (RBAC, SoD, State Machine, Validation) cho toàn bộ hệ thống DentalKhoi ERP.',
    schema: 'https://schema.getpostman.com/json/collection/v2.1.0/collection.json',
  },
  variable: [
    { key: 'baseUrl', value: 'http://localhost:3000' },
    { key: 'tokenReception', value: '' },
    { key: 'tokenDoctor', value: '' },
    { key: 'tokenWarehouse', value: '' },
    { key: 'tokenAccounting', value: '' },
    { key: 'tokenHr', value: '' },
    { key: 'invalidToken', value: 'invalid.jwt.token.value' },
    { key: 'patientCode', value: '' },
    { key: 'patientCodeUrl', value: '' },
    { key: 'intakeCode', value: '' },
    { key: 'intakeCodeUrl', value: '' },
    { key: 'cancelIntakeCodeUrl', value: '' },
    { key: 'paymentIntakeCode', value: '' },
    { key: 'paymentIntakeCodeUrl', value: '' },
    { key: 'intakeServiceId', value: '1' },
    { key: 'examinationId', value: '' },
    { key: 'documentId', value: '' },
    { key: 'issueDocumentId', value: '' },
    { key: 'expenseEntryId', value: '' },
    { key: 'reconId', value: '' },
    { key: 'vnpayOrderId', value: '' },
    { key: 'randPhone', value: '' },
    { key: 'randCccd', value: '' },
    { key: 'randBatch', value: '' },
    { key: 'todayDate', value: '2026-11-25' },
  ],
  item: [
    // =========================================================
    // 01. SYSTEM, AUTH & SECURITY
    // =========================================================
    {
      name: '01. System, Auth & Security',
      item: [
        reqItem({
          name: 'Health Check (Public)',
          method: 'GET',
          url: '/api/health',
          auth: 'noauth',
          test: ["pm.test('Status 200 OK', function () { pm.response.to.have.status(200); });"],
        }),
        loginRoleItem('Reception', 'reception', 'tokenReception'),
        loginRoleItem('Doctor Minh', 'doctor-minh', 'tokenDoctor'),
        loginRoleItem('Warehouse', 'warehouse', 'tokenWarehouse'),
        loginRoleItem('Chief Accountant', 'accounting', 'tokenAccounting'),
        loginRoleItem('HR', 'hr', 'tokenHr'),
        reqItem({
          name: '[NEG] Get /auth/me Without Token -> 401',
          method: 'GET',
          url: '/api/auth/me',
          auth: 'noauth',
          test: ["pm.test('Rejects missing token 401', function () { pm.response.to.have.status(401); });"],
        }),
        reqItem({
          name: '[NEG] Get /auth/me With Invalid Token -> 401',
          method: 'GET',
          url: '/api/auth/me',
          tokenVar: 'invalidToken',
          test: ["pm.test('Rejects invalid token 401', function () { pm.response.to.have.status(401); });"],
        }),
        reqItem({
          name: 'Get /auth/me (Reception)',
          method: 'GET',
          url: '/api/auth/me',
          tokenVar: 'tokenReception',
          test: [
            "pm.test('Status 200', function () { pm.response.to.have.status(200); });",
            "pm.test('Username reception', function () { pm.expect(pm.response.json().user.username).to.eql('reception'); });",
          ],
        }),
        reqItem({
          name: 'Get /auth/me (Doctor)',
          method: 'GET',
          url: '/api/auth/me',
          tokenVar: 'tokenDoctor',
          test: ["pm.test('Status 200', function () { pm.response.to.have.status(200); });"],
        }),
        reqItem({
          name: 'Get /auth/me (Warehouse)',
          method: 'GET',
          url: '/api/auth/me',
          tokenVar: 'tokenWarehouse',
          test: ["pm.test('Status 200', function () { pm.response.to.have.status(200); });"],
        }),
        reqItem({
          name: 'Get /auth/me (Accounting)',
          method: 'GET',
          url: '/api/auth/me',
          tokenVar: 'tokenAccounting',
          test: ["pm.test('Status 200', function () { pm.response.to.have.status(200); });"],
        }),
        reqItem({
          name: 'Get /auth/me (HR)',
          method: 'GET',
          url: '/api/auth/me',
          tokenVar: 'tokenHr',
          test: ["pm.test('Status 200', function () { pm.response.to.have.status(200); });"],
        }),
      ],
    },

    // =========================================================
    // 02. AI ASSISTANT & PUBLIC PORTAL
    // =========================================================
    {
      name: '02. AI Assistant & Public Portal',
      item: [
        reqItem({
          name: 'Get Public Services Catalog',
          method: 'GET',
          url: '/api/ai-assistant/services',
          auth: 'noauth',
          test: [
            "pm.test('Status 200', function () { pm.response.to.have.status(200); });",
            "pm.test('Has 14+ services', function () { pm.expect(pm.response.json().length).to.be.at.least(14); });",
          ],
        }),
        reqItem({
          name: 'Get AI Knowledge Base',
          method: 'GET',
          url: '/api/ai-assistant/knowledge',
          auth: 'noauth',
          test: ["pm.test('Status 200', function () { pm.response.to.have.status(200); });"],
        }),
        reqItem({
          name: '[NEG] Add AI Knowledge Without Auth -> 401',
          method: 'POST',
          url: '/api/ai-assistant/knowledge',
          auth: 'noauth',
          body: { question: 'Test?', answer: 'Test', category: 'CHUNG' },
          test: ["pm.test('Rejects unauthenticated 401', function () { pm.response.to.have.status(401); });"],
        }),
        reqItem({
          name: 'AI Chat Consultation (Normal Inquiry)',
          method: 'POST',
          url: '/api/ai-assistant/chat',
          auth: 'noauth',
          body: { message: 'Trám răng giá bao nhiêu ạ?', history: [] },
          test: [
            "pm.test('Chat 200/201', function () { pm.expect(pm.response.code).to.be.oneOf([200, 201]); });",
            "pm.test('Has reply', function () { pm.expect(pm.response.json().reply).to.be.a('string').and.not.empty; });",
          ],
        }),
        reqItem({
          name: 'AI Chat Consultation (Urgent Triage Symptom)',
          method: 'POST',
          url: '/api/ai-assistant/chat',
          auth: 'noauth',
          body: { message: 'Tôi bị đau nhức dữ dội sưng má, buốt óc về đêm', history: [] },
          test: [
            "pm.test('Chat Urgent 200/201', function () { pm.expect(pm.response.code).to.be.oneOf([200, 201]); });",
            "pm.test('Has reply', function () { pm.expect(pm.response.json().reply).to.be.a('string').and.not.empty; });",
          ],
        }),
        reqItem({
          name: '[NEG] Public Booking Missing Required Fields -> 400',
          method: 'POST',
          url: '/api/ai-assistant/book',
          auth: 'noauth',
          body: { fullName: '', phone: '' },
          test: ["pm.test('Rejects empty booking 400', function () { pm.response.to.have.status(400); });"],
        }),
        reqItem({
          name: 'Public Online Booking (Valid)',
          method: 'POST',
          url: '/api/ai-assistant/book',
          auth: 'noauth',
          prerequest: [
            "var r8 = Math.floor(10000000 + Math.random() * 89999999);",
            "var r6 = Math.floor(100000 + Math.random() * 899999);",
            "pm.collectionVariables.set('randPhone', '09' + r8);",
            "pm.collectionVariables.set('randCccd', '001196' + r6);",
          ],
          body: {
            fullName: 'Lê Thị Đặt Lịch Online',
            phone: '{{randPhone}}',
            dateOfBirth: '1996-08-20',
            gender: 'Nữ',
            citizenId: '{{randCccd}}',
            address: 'TP.HCM',
            symptoms: 'Ê buốt răng hàm dưới',
            serviceCode: 'filling',
            serviceName: 'Trám răng',
            appointmentDate: '2026-12-01',
            appointmentTime: '09:30',
            priority: 'Thường',
          },
          test: ["pm.test('Book 200/201', function () { pm.expect(pm.response.code).to.be.oneOf([200, 201]); });"],
        }),
      ],
    },

    // =========================================================
    // 03. RECEPTION FLOW (POSITIVE + NEGATIVE / RBAC / STATE)
    // =========================================================
    {
      name: '03. Reception Flow (Happy + Edge/Security)',
      item: [
        reqItem({
          name: '[RBAC] Doctor Access Reception Master Data -> 403',
          method: 'GET',
          url: '/api/reception/master-data',
          tokenVar: 'tokenDoctor',
          test: ["pm.test('Blocks Doctor from Reception 403', function () { pm.response.to.have.status(403); });"],
        }),
        reqItem({
          name: 'Get Master Data (With VTTH supplyNorms)',
          method: 'GET',
          url: '/api/reception/master-data',
          tokenVar: 'tokenReception',
          test: [
            "pm.test('Master data 200', function () { pm.response.to.have.status(200); });",
            "pm.test('Services include supplyNorms', function () { pm.expect(pm.response.json().services[0]).to.have.property('supplyNorms'); });",
          ],
        }),
        reqItem({
          name: 'List Patients',
          method: 'GET',
          url: '/api/reception/patients',
          tokenVar: 'tokenReception',
          test: ["pm.test('Status 200', function () { pm.response.to.have.status(200); });"],
        }),
        reqItem({
          name: '[NEG] Create Patient Invalid CCCD Gender/Year -> 400',
          method: 'POST',
          url: '/api/reception/patients',
          tokenVar: 'tokenReception',
          body: {
            fullName: 'Test CCCD Sai',
            dateOfBirth: '1992-05-14',
            gender: 'Nam',
            phone: '0900000001',
            citizenId: '001792123456',
            address: 'TP.HCM',
          },
          test: ["pm.test('Rejects invalid CCCD 400', function () { pm.response.to.have.status(400); });"],
        }),
        reqItem({
          name: '[NEG] Create Patient Missing Name -> 400',
          method: 'POST',
          url: '/api/reception/patients',
          tokenVar: 'tokenReception',
          body: { fullName: '', phone: '0900000002' },
          test: ["pm.test('Rejects empty name 400', function () { pm.response.to.have.status(400); });"],
        }),
        reqItem({
          name: 'Create Patient (Valid Dynamic Phone/CCCD)',
          method: 'POST',
          url: '/api/reception/patients',
          tokenVar: 'tokenReception',
          prerequest: [
            "var r8 = Math.floor(10000000 + Math.random() * 89999999);",
            "var r6 = Math.floor(100000 + Math.random() * 899999);",
            "pm.collectionVariables.set('randPhone', '09' + r8);",
            "pm.collectionVariables.set('randCccd', '001092' + r6);",
          ],
          body: {
            fullName: 'Nguyễn Văn Kiểm Thử',
            dateOfBirth: '1992-05-14',
            gender: 'Nam',
            phone: '{{randPhone}}',
            citizenId: '{{randCccd}}',
            address: '14/13/2 Văn Chung, Tân Bình, TP.HCM',
            note: 'Auto test APIDog',
          },
          test: [
            "pm.test('Create Patient 201', function () { pm.response.to.have.status(201); });",
            'var res = pm.response.json();',
            'var code = res.id || res.code;',
            "pm.test('Generated MBN code', function () { pm.expect(code).to.match(/^MBN/); });",
            "pm.collectionVariables.set('patientCode', code);",
            "pm.collectionVariables.set('patientCodeUrl', encodeURIComponent(code));",
          ],
        }),
        reqItem({
          name: '[NEG] Create Duplicate Phone Patient -> 400/409',
          method: 'POST',
          url: '/api/reception/patients',
          tokenVar: 'tokenReception',
          prerequest: [
            "var r6 = Math.floor(100000 + Math.random() * 899999);",
            "pm.collectionVariables.set('randCccd', '001092' + r6);",
          ],
          body: {
            fullName: 'Người Trùng SĐT',
            dateOfBirth: '1992-05-14',
            gender: 'Nam',
            phone: '{{randPhone}}',
            citizenId: '{{randCccd}}',
            address: 'TP.HCM',
          },
          test: ["pm.test('Rejects duplicate phone 400/409', function () { pm.expect(pm.response.code).to.be.oneOf([400, 409]); });"],
        }),
        reqItem({
          name: 'Update Patient Info',
          method: 'PUT',
          url: '/api/reception/patients/{{patientCodeUrl}}',
          tokenVar: 'tokenReception',
          prerequest: [
            "var r6 = Math.floor(100000 + Math.random() * 899999);",
            "pm.collectionVariables.set('randCccd', '001092' + r6);",
          ],
          body: {
            fullName: 'Nguyễn Văn Kiểm Thử (Đã cập nhật)',
            dateOfBirth: '1992-05-14',
            gender: 'Nam',
            phone: '{{randPhone}}',
            citizenId: '{{randCccd}}',
            address: 'TP.HCM',
            note: 'Cập nhật tiền sử bình thường',
          },
          test: ["pm.test('Update Patient 200', function () { pm.response.to.have.status(200); });"],
        }),
        reqItem({
          name: '[NEG] Update Non-Existent Patient -> 404',
          method: 'PUT',
          url: '/api/reception/patients/MBN_NOT_FOUND_999',
          tokenVar: 'tokenReception',
          body: {
            fullName: 'Không tồn tại',
            dateOfBirth: '1992-05-14',
            gender: 'Nam',
            phone: '0999888777',
            citizenId: '001092333444',
            address: 'TP.HCM',
          },
          test: ["pm.test('Not Found 404', function () { pm.response.to.have.status(404); });"],
        }),
        reqItem({
          name: 'List Intakes',
          method: 'GET',
          url: '/api/reception/intakes',
          tokenVar: 'tokenReception',
          test: ["pm.test('List Intakes 200', function () { pm.response.to.have.status(200); });"],
        }),
        reqItem({
          name: '[NEG] Create Intake Non-Existent Patient -> 404',
          method: 'POST',
          url: '/api/reception/intakes',
          tokenVar: 'tokenReception',
          body: { patientCode: 'MBN_NOT_EXIST', symptoms: 'Đau răng', priority: 'Thường' },
          test: ["pm.test('Not Found 404', function () { pm.response.to.have.status(404); });"],
        }),
        reqItem({
          name: '[NEG] Create Ưu tiên Intake Without Reason -> 400',
          method: 'POST',
          url: '/api/reception/intakes',
          tokenVar: 'tokenReception',
          body: { patientCode: '{{patientCode}}', symptoms: 'Đau răng', priority: 'Ưu tiên' },
          test: ["pm.test('Requires priorityReason 400', function () { pm.response.to.have.status(400); });"],
        }),
        reqItem({
          name: 'Create Intake (TNK Valid)',
          method: 'POST',
          url: '/api/reception/intakes',
          tokenVar: 'tokenReception',
          body: {
            patientCode: '{{patientCode}}',
            symptoms: 'Đau răng hàm dưới, cần trám răng',
            priority: 'Thường',
          },
          test: [
            "pm.test('Create Intake 201', function () { pm.response.to.have.status(201); });",
            'var res = pm.response.json();',
            'var code = res.id || res.code;',
            "pm.collectionVariables.set('intakeCode', code);",
            "pm.collectionVariables.set('intakeCodeUrl', encodeURIComponent(code));",
          ],
        }),
        reqItem({
          name: '[NEG] Transfer Before Payment -> 400 State Machine',
          method: 'POST',
          url: '/api/reception/intakes/{{intakeCodeUrl}}/transfer',
          tokenVar: 'tokenReception',
          test: ["pm.test('Blocks transfer before PAID 400', function () { pm.response.to.have.status(400); });"],
        }),
        reqItem({
          name: 'Assign Service (Trám răng) & Doctor',
          method: 'PUT',
          url: '/api/reception/intakes/{{intakeCodeUrl}}/services',
          tokenVar: 'tokenReception',
          body: {
            roomCode: 'room-01',
            doctorUsername: 'doctor-minh',
            priority: 'Thường',
            roomOverrideReason: 'Điều phối tự động qua APIDog test',
            services: [{ serviceCode: 'filling', quantity: 1 }],
          },
          test: ["pm.test('Assign Services 200', function () { pm.response.to.have.status(200); });"],
        }),
        reqItem({
          name: 'Pay Cash for Intake',
          method: 'POST',
          url: '/api/reception/intakes/{{intakeCodeUrl}}/pay-cash',
          tokenVar: 'tokenReception',
          body: { amount: 300000 },
          test: ["pm.test('Pay Cash 200/201', function () { pm.expect(pm.response.code).to.be.oneOf([200, 201]); });"],
        }),
        reqItem({
          name: '[NEG] Double Cash Payment on Paid Intake -> 400',
          method: 'POST',
          url: '/api/reception/intakes/{{intakeCodeUrl}}/pay-cash',
          tokenVar: 'tokenReception',
          body: { amount: 300000 },
          test: ["pm.test('Blocks double payment 400', function () { pm.response.to.have.status(400); });"],
        }),
        reqItem({
          name: 'Print Intake Receipt & Queue Ticket',
          method: 'POST',
          url: '/api/reception/intakes/{{intakeCodeUrl}}/print',
          tokenVar: 'tokenReception',
          test: ["pm.test('Print Intake 200/201', function () { pm.expect(pm.response.code).to.be.oneOf([200, 201]); });"],
        }),
        reqItem({
          name: '[NEG] Modify Services After STT Issued -> 400',
          method: 'PUT',
          url: '/api/reception/intakes/{{intakeCodeUrl}}/services',
          tokenVar: 'tokenReception',
          body: {
            roomCode: 'room-01',
            doctorUsername: 'doctor-minh',
            priority: 'Thường',
            roomOverrideReason: 'Thử đổi dịch vụ sau khi có STT',
            services: [{ serviceCode: 'cleaning', quantity: 1 }],
          },
          test: ["pm.test('Blocks modifying services after STT 400', function () { pm.response.to.have.status(400); });"],
        }),
        reqItem({
          name: 'Transfer Intake to Doctor',
          method: 'POST',
          url: '/api/reception/intakes/{{intakeCodeUrl}}/transfer',
          tokenVar: 'tokenReception',
          test: ["pm.test('Transfer Intake 200/201', function () { pm.expect(pm.response.code).to.be.oneOf([200, 201]); });"],
        }),
        reqItem({
          name: '[NEG] Modify Services After Transfer -> 400',
          method: 'PUT',
          url: '/api/reception/intakes/{{intakeCodeUrl}}/services',
          tokenVar: 'tokenReception',
          body: {
            roomCode: 'room-01',
            doctorUsername: 'doctor-minh',
            priority: 'Thường',
            roomOverrideReason: 'Thử sửa sau chuyển BS',
            services: [{ serviceCode: 'cleaning', quantity: 1 }],
          },
          test: ["pm.test('Blocks modifying after transfer 400', function () { pm.response.to.have.status(400); });"],
        }),
        reqItem({
          name: 'Create Intake for Cancel Flow',
          method: 'POST',
          url: '/api/reception/intakes',
          tokenVar: 'tokenReception',
          body: { patientCode: '{{patientCode}}', symptoms: 'Test hủy phiếu tiếp nhận', priority: 'Thường' },
          test: [
            "pm.test('Create Cancel Intake 201', function () { pm.response.to.have.status(201); });",
            'var res = pm.response.json();',
            "pm.collectionVariables.set('cancelIntakeCodeUrl', encodeURIComponent(res.id || res.code));",
          ],
        }),
        reqItem({
          name: '[NEG] Cancel Intake Before STT Issued -> 400',
          method: 'POST',
          url: '/api/reception/intakes/{{cancelIntakeCodeUrl}}/cancel',
          tokenVar: 'tokenReception',
          body: { reason: 'Hủy khi chưa cấp STT' },
          test: ["pm.test('Blocks cancel without STT 400', function () { pm.response.to.have.status(400); });"],
        }),
        reqItem({
          name: 'Assign Service (Issue STT) Before Cancel',
          method: 'PUT',
          url: '/api/reception/intakes/{{cancelIntakeCodeUrl}}/services',
          tokenVar: 'tokenReception',
          body: {
            roomCode: 'room-01',
            doctorUsername: 'doctor-minh',
            priority: 'Thường',
            roomOverrideReason: 'Cấp STT trước khi test hủy phiếu',
            services: [{ serviceCode: 'cleaning', quantity: 1 }],
          },
          test: ["pm.test('Assign Service 200', function () { pm.response.to.have.status(200); });"],
        }),
        reqItem({
          name: '[NEG] Cancel Intake Without Reason -> 400',
          method: 'POST',
          url: '/api/reception/intakes/{{cancelIntakeCodeUrl}}/cancel',
          tokenVar: 'tokenReception',
          body: { reason: '' },
          test: ["pm.test('Requires cancel reason 400', function () { pm.response.to.have.status(400); });"],
        }),
        reqItem({
          name: 'Cancel Intake With Reason (Valid)',
          method: 'POST',
          url: '/api/reception/intakes/{{cancelIntakeCodeUrl}}/cancel',
          tokenVar: 'tokenReception',
          body: { reason: 'Bệnh nhân bận việc xin hẹn lại ngày khác' },
          test: ["pm.test('Cancel Intake 200/201', function () { pm.expect(pm.response.code).to.be.oneOf([200, 201]); });"],
        }),
        reqItem({
          name: 'Get Reception Deleted Backups',
          method: 'GET',
          url: '/api/reception/backup/deleted',
          tokenVar: 'tokenReception',
          test: ["pm.test('Deleted Backups 200', function () { pm.response.to.have.status(200); });"],
        }),
      ],
    },

    // =========================================================
    // 04. PAYMENTS & REPORTS
    // =========================================================
    {
      name: '04. Payments & Reports',
      item: [
        reqItem({
          name: 'Create Intake for Payment Gateway Test',
          method: 'POST',
          url: '/api/reception/intakes',
          tokenVar: 'tokenReception',
          body: { patientCode: '{{patientCode}}', symptoms: 'Test thanh toán cổng VNPay', priority: 'Thường' },
          test: [
            "pm.test('Create Payment Intake 201', function () { pm.response.to.have.status(201); });",
            'var res = pm.response.json();',
            "pm.collectionVariables.set('paymentIntakeCode', res.id || res.code);",
            "pm.collectionVariables.set('paymentIntakeCodeUrl', encodeURIComponent(res.id || res.code));",
          ],
        }),
        reqItem({
          name: 'Assign Service for Payment Gateway Test',
          method: 'PUT',
          url: '/api/reception/intakes/{{paymentIntakeCodeUrl}}/services',
          tokenVar: 'tokenReception',
          body: {
            roomCode: 'room-01',
            doctorUsername: 'doctor-minh',
            priority: 'Thường',
            roomOverrideReason: 'Test thanh toán online',
            services: [{ serviceCode: 'cleaning', quantity: 1 }],
          },
          test: ["pm.test('Assign Services 200', function () { pm.response.to.have.status(200); });"],
        }),
        reqItem({
          name: '[NEG] Create VNPay Payment Amount < 1000 -> 400',
          method: 'POST',
          url: '/api/payments/vnpay',
          tokenVar: 'tokenReception',
          body: { intakeCode: '{{paymentIntakeCode}}', amount: 500, bankCode: 'NCB' },
          test: ["pm.test('Rejects amount < 1000 with 400', function () { pm.response.to.have.status(400); });"],
        }),
        reqItem({
          name: 'Create VNPay Sandbox Payment URL',
          method: 'POST',
          url: '/api/payments/vnpay',
          tokenVar: 'tokenReception',
          body: { intakeCode: '{{paymentIntakeCode}}', amount: 400000, bankCode: 'NCB' },
          test: [
            "pm.test('VNPay 200/201', function () { pm.expect(pm.response.code).to.be.oneOf([200, 201]); });",
            'var res = pm.response.json();',
            "if (res.orderId) { pm.collectionVariables.set('vnpayOrderId', res.orderId); }",
          ],
        }),
        reqItem({
          name: 'Check VNPay Order Status',
          method: 'GET',
          url: '/api/payments/vnpay/{{vnpayOrderId}}/status',
          tokenVar: 'tokenReception',
          test: ["pm.test('VNPay Status 200', function () { pm.response.to.have.status(200); });"],
        }),
        reqItem({
          name: '[NEG] List Reports Without Auth -> 401',
          method: 'GET',
          url: '/api/reports',
          auth: 'noauth',
          test: ["pm.test('Rejects unauthenticated 401', function () { pm.response.to.have.status(401); });"],
        }),
        reqItem({
          name: 'List Saved Reports',
          method: 'GET',
          url: '/api/reports',
          tokenVar: 'tokenReception',
          test: ["pm.test('Reports List 200', function () { pm.response.to.have.status(200); });"],
        }),
        reqItem({
          name: '[NEG] Get Non-Existent Report File -> 404',
          method: 'GET',
          url: '/api/reports/Kho/non-existent-999.pdf',
          tokenVar: 'tokenReception',
          test: ["pm.test('Not Found 404', function () { pm.response.to.have.status(404); });"],
        }),
      ],
    },

    // =========================================================
    // 05. DOCTOR FLOW (4 STEPS + NEGATIVE / LOCK / STOCK)
    // =========================================================
    {
      name: '05. Doctor Flow (Happy + Lock/Stock/RBAC)',
      item: [
        reqItem({
          name: '[RBAC] Reception Access Doctor Queue -> 403',
          method: 'GET',
          url: '/api/doctor/queue',
          tokenVar: 'tokenReception',
          test: ["pm.test('Blocks Reception from Doctor 403', function () { pm.response.to.have.status(403); });"],
        }),
        reqItem({
          name: 'Get Doctor Rooms',
          method: 'GET',
          url: '/api/doctor/rooms',
          tokenVar: 'tokenDoctor',
          test: ["pm.test('Rooms 200', function () { pm.response.to.have.status(200); });"],
        }),
        reqItem({
          name: 'Get Doctor Waiting Queue',
          method: 'GET',
          url: '/api/doctor/queue',
          tokenVar: 'tokenDoctor',
          test: ["pm.test('Queue 200', function () { pm.response.to.have.status(200); });"],
        }),
        reqItem({
          name: 'Call Next Patient (Step 1 & Auto VTTH Norms)',
          method: 'POST',
          url: '/api/doctor/call-next',
          tokenVar: 'tokenDoctor',
          test: [
            "pm.test('Call Next 200/201', function () { pm.expect(pm.response.code).to.be.oneOf([200, 201]); });",
            'var res = pm.response.json();',
            "pm.test('Has nextExamination', function () { pm.expect(res.nextExamination).to.be.an('object'); });",
            'if (res.nextExamination) {',
            "  pm.collectionVariables.set('examinationId', res.nextExamination.id);",
            '  if (res.nextExamination.intake && res.nextExamination.intake.services && res.nextExamination.intake.services[0]) {',
            "    pm.collectionVariables.set('intakeServiceId', res.nextExamination.intake.services[0].intakeServiceId);",
            '  }',
            "  pm.test('Auto-assigned VTTH norms exist', function () { pm.expect(res.nextExamination.supplies.length).to.be.above(0); });",
            '}',
          ],
        }),
        reqItem({
          name: '[NEG] Call Next While Already IN_PROGRESS -> 400',
          method: 'POST',
          url: '/api/doctor/call-next',
          tokenVar: 'tokenDoctor',
          test: ["pm.test('Blocks calling next while busy 400', function () { pm.response.to.have.status(400); });"],
        }),
        reqItem({
          name: 'Get Current Examining Patient',
          method: 'GET',
          url: '/api/doctor/current',
          tokenVar: 'tokenDoctor',
          test: ["pm.test('Current Exam 200', function () { pm.response.to.have.status(200); });"],
        }),
        reqItem({
          name: 'Get Examination Detail By ID',
          method: 'GET',
          url: '/api/doctor/examinations/{{examinationId}}',
          tokenVar: 'tokenDoctor',
          test: ["pm.test('Exam Detail 200', function () { pm.response.to.have.status(200); });"],
        }),
        reqItem({
          name: '[NEG] Get Non-Existent Examination -> 404/500',
          method: 'GET',
          url: '/api/doctor/examinations/999999',
          tokenVar: 'tokenDoctor',
          test: ["pm.test('Rejects non-existent exam 404/500', function () { pm.expect(pm.response.code).to.be.oneOf([404, 500]); });"],
        }),
        reqItem({
          name: 'Get Supplies Catalog (No Cost Price Exposed)',
          method: 'GET',
          url: '/api/doctor/supplies',
          tokenVar: 'tokenDoctor',
          test: [
            "pm.test('Supplies Catalog 200', function () { pm.response.to.have.status(200); });",
            "pm.test('Cost price hidden from doctor', function () { pm.expect(pm.response.json()[0]).to.not.have.property('costPrice'); });",
          ],
        }),
        reqItem({
          name: '[NEG] Update Supplies With Quantity 0 -> 400',
          method: 'PUT',
          url: '/api/doctor/examinations/{{examinationId}}/supplies',
          tokenVar: 'tokenDoctor',
          prerequest: [
            "var svcId = Number(pm.collectionVariables.get('intakeServiceId') || 1);",
            "pm.request.body.update(JSON.stringify({ supplies: [{ intakeServiceId: svcId, supplyCode: 'gloves-vglove', quantityInBaseUnit: 0 }] }));",
          ],
          body: { supplies: [{ intakeServiceId: 1, supplyCode: 'gloves-vglove', quantityInBaseUnit: 0 }] },
          test: ["pm.test('Rejects quantity 0 with 400', function () { pm.response.to.have.status(400); });"],
        }),
        reqItem({
          name: '[NEG] Update Supplies Exceeding Stock (999999) -> 400',
          method: 'PUT',
          url: '/api/doctor/examinations/{{examinationId}}/supplies',
          tokenVar: 'tokenDoctor',
          prerequest: [
            "var svcId = Number(pm.collectionVariables.get('intakeServiceId') || 1);",
            "pm.request.body.update(JSON.stringify({ supplies: [{ intakeServiceId: svcId, supplyCode: 'gloves-vglove', quantityInBaseUnit: 999999 }] }));",
          ],
          body: { supplies: [{ intakeServiceId: 1, supplyCode: 'gloves-vglove', quantityInBaseUnit: 999999 }] },
          test: ["pm.test('Blocks negative stock with 400', function () { pm.response.to.have.status(400); });"],
        }),
        reqItem({
          name: 'Update/Add Supplies (Step 2 Valid)',
          method: 'PUT',
          url: '/api/doctor/examinations/{{examinationId}}/supplies',
          tokenVar: 'tokenDoctor',
          prerequest: [
            "var svcId = Number(pm.collectionVariables.get('intakeServiceId') || 1);",
            'var bodyObj = { supplies: [',
            "  { intakeServiceId: svcId, supplyCode: 'gloves-vglove', quantityInBaseUnit: 2 },",
            "  { intakeServiceId: svcId, supplyCode: 'composite-3m', quantityInBaseUnit: 1 },",
            "  { intakeServiceId: svcId, supplyCode: 'needle-shinject', quantityInBaseUnit: 1 },",
            "  { intakeServiceId: svcId, supplyCode: 'anesthetic-septanest', quantityInBaseUnit: 1 }",
            '] };',
            'pm.request.body.update(JSON.stringify(bodyObj));',
          ],
          body: { supplies: [{ intakeServiceId: 1, supplyCode: 'gloves-vglove', quantityInBaseUnit: 2 }] },
          test: ["pm.test('Update Supplies 200', function () { pm.response.to.have.status(200); });"],
        }),
        reqItem({
          name: '[NEG] Update Result Empty Summary -> 400',
          method: 'PUT',
          url: '/api/doctor/examinations/{{examinationId}}/result',
          tokenVar: 'tokenDoctor',
          body: { summary: '', treatmentMethod: 'Trám', treatmentOrientation: 'Theo dõi' },
          test: ["pm.test('Rejects empty summary 400', function () { pm.response.to.have.status(400); });"],
        }),
        reqItem({
          name: 'Update Clinical Result (Step 3 Valid)',
          method: 'PUT',
          url: '/api/doctor/examinations/{{examinationId}}/result',
          tokenVar: 'tokenDoctor',
          body: {
            summary: 'Răng 46 sâu ngà, đã làm sạch xoang sâu',
            treatmentMethod: 'Trám composite quang trùng hợp',
            treatmentOrientation: 'Tránh nhai đồ cứng 24h đầu',
            nextAppointmentDate: '2026-12-10',
          },
          test: ["pm.test('Update Result 200', function () { pm.response.to.have.status(200); });"],
        }),
        reqItem({
          name: 'Record Print Summary (Step 3)',
          method: 'POST',
          url: '/api/doctor/examinations/{{examinationId}}/print',
          tokenVar: 'tokenDoctor',
          test: ["pm.test('Print Summary 200/201', function () { pm.expect(pm.response.code).to.be.oneOf([200, 201]); });"],
        }),
        reqItem({
          name: '[NEG] Cancel Examination Without Reason -> 400',
          method: 'POST',
          url: '/api/doctor/examinations/{{examinationId}}/cancel',
          tokenVar: 'tokenDoctor',
          body: { reason: '' },
          test: ["pm.test('Requires cancel reason 400', function () { pm.response.to.have.status(400); });"],
        }),
        reqItem({
          name: 'Complete Examination (Step 4 - Deduct Stock & Lock)',
          method: 'POST',
          url: '/api/doctor/examinations/{{examinationId}}/complete',
          tokenVar: 'tokenDoctor',
          test: [
            "pm.test('Complete Exam 200/201', function () { pm.expect(pm.response.code).to.be.oneOf([200, 201]); });",
            "pm.test('Status COMPLETED', function () { pm.expect(pm.response.json().status).to.eql('COMPLETED'); });",
          ],
        }),
        reqItem({
          name: '[NEG] Edit Supplies After COMPLETED/LOCKED -> 400',
          method: 'PUT',
          url: '/api/doctor/examinations/{{examinationId}}/supplies',
          tokenVar: 'tokenDoctor',
          prerequest: [
            "var svcId = Number(pm.collectionVariables.get('intakeServiceId') || 1);",
            "pm.request.body.update(JSON.stringify({ supplies: [{ intakeServiceId: svcId, supplyCode: 'gloves-vglove', quantityInBaseUnit: 1 }] }));",
          ],
          body: { supplies: [{ intakeServiceId: 1, supplyCode: 'gloves-vglove', quantityInBaseUnit: 1 }] },
          test: ["pm.test('Blocks editing locked exam supplies 400', function () { pm.response.to.have.status(400); });"],
        }),
        reqItem({
          name: '[NEG] Edit Result After COMPLETED/LOCKED -> 400',
          method: 'PUT',
          url: '/api/doctor/examinations/{{examinationId}}/result',
          tokenVar: 'tokenDoctor',
          body: {
            summary: 'Sửa trái phép sau ghi sổ',
            treatmentMethod: 'Trám',
            treatmentOrientation: 'Theo dõi',
          },
          test: ["pm.test('Blocks editing locked exam result 400', function () { pm.response.to.have.status(400); });"],
        }),
        reqItem({
          name: '[NEG] Double Complete Locked Exam -> 400',
          method: 'POST',
          url: '/api/doctor/examinations/{{examinationId}}/complete',
          tokenVar: 'tokenDoctor',
          test: ["pm.test('Blocks double completion 400', function () { pm.response.to.have.status(400); });"],
        }),
        reqItem({
          name: 'Get Doctor Deleted Backups',
          method: 'GET',
          url: '/api/doctor/backup/deleted',
          tokenVar: 'tokenDoctor',
          test: ["pm.test('Deleted Backups 200', function () { pm.response.to.have.status(200); });"],
        }),
      ],
    },

    // =========================================================
    // 06. WAREHOUSE FLOW (HAPPY + NEGATIVE + SOD)
    // =========================================================
    {
      name: '06. Warehouse Flow (Happy + Negative/SoD)',
      item: [
        reqItem({
          name: '[RBAC] Reception Access Warehouse Overview -> 403',
          method: 'GET',
          url: '/api/warehouse/overview',
          tokenVar: 'tokenReception',
          test: ["pm.test('Blocks Reception from Warehouse 403', function () { pm.response.to.have.status(403); });"],
        }),
        reqItem({
          name: 'Get Warehouse Overview',
          method: 'GET',
          url: '/api/warehouse/overview',
          tokenVar: 'tokenWarehouse',
          test: ["pm.test('Warehouse Overview 200', function () { pm.response.to.have.status(200); });"],
        }),
        reqItem({
          name: 'Get Warehouse Clinic Context',
          method: 'GET',
          url: '/api/warehouse/clinic-context',
          tokenVar: 'tokenWarehouse',
          test: ["pm.test('Clinic Context 200', function () { pm.response.to.have.status(200); });"],
        }),
        reqItem({
          name: 'List Warehouse Items',
          method: 'GET',
          url: '/api/warehouse/items',
          tokenVar: 'tokenWarehouse',
          test: ["pm.test('Warehouse Items 200', function () { pm.response.to.have.status(200); });"],
        }),
        reqItem({
          name: '[NEG] Create Warehouse Item Invalid Group -> 400',
          method: 'POST',
          url: '/api/warehouse/items',
          tokenVar: 'tokenWarehouse',
          body: { name: 'Test', group: 'INVALID_GROUP', baseUnit: 'Cái' },
          test: ["pm.test('Rejects invalid group 400', function () { pm.response.to.have.status(400); });"],
        }),
        reqItem({
          name: 'Get Usage History',
          method: 'GET',
          url: '/api/warehouse/usage',
          tokenVar: 'tokenWarehouse',
          test: ["pm.test('Warehouse Usage 200', function () { pm.response.to.have.status(200); });"],
        }),
        reqItem({
          name: 'List Suppliers',
          method: 'GET',
          url: '/api/warehouse/suppliers',
          tokenVar: 'tokenWarehouse',
          test: ["pm.test('Suppliers 200', function () { pm.response.to.have.status(200); });"],
        }),
        reqItem({
          name: 'List Stock Documents',
          method: 'GET',
          url: '/api/warehouse/documents',
          tokenVar: 'tokenWarehouse',
          test: ["pm.test('Documents 200', function () { pm.response.to.have.status(200); });"],
        }),
        reqItem({
          name: '[NEG] Get Non-Existent Document -> 404',
          method: 'GET',
          url: '/api/warehouse/documents/999999',
          tokenVar: 'tokenWarehouse',
          test: ["pm.test('Not Found 404', function () { pm.response.to.have.status(404); });"],
        }),
        reqItem({
          name: '[NEG] Create Receipt With Empty Lines -> 400',
          method: 'POST',
          url: '/api/warehouse/documents/receipts',
          tokenVar: 'tokenWarehouse',
          body: { supplierId: 1, reason: 'Empty lines', lines: [] },
          test: ["pm.test('Rejects empty receipt lines 400', function () { pm.response.to.have.status(400); });"],
        }),
        reqItem({
          name: 'Create Warehouse Receipt (MVT - Pending Accounting)',
          method: 'POST',
          url: '/api/warehouse/documents/receipts',
          tokenVar: 'tokenWarehouse',
          prerequest: ["pm.collectionVariables.set('randBatch', 'LOT-AUTO-' + Date.now());"],
          body: {
            supplierId: 1,
            reason: 'Nhập bổ sung găng tay Vglove qua APIDog auto test',
            lines: [
              {
                supplyCode: 'gloves-vglove',
                inputQuantity: 100,
                inputUnit: 'Cái',
                batchNo: '{{randBatch}}',
                expiryDate: '2028-12-31',
                inputUnitPrice: 1500,
                vatRate: 8,
              },
            ],
          },
          test: [
            "pm.test('Create Receipt 201', function () { pm.response.to.have.status(201); });",
            'var res = pm.response.json();',
            "if (res.id) { pm.collectionVariables.set('documentId', res.id); }",
          ],
        }),
        reqItem({
          name: 'Get Created Warehouse Document Detail',
          method: 'GET',
          url: '/api/warehouse/documents/{{documentId}}',
          tokenVar: 'tokenWarehouse',
          test: ["pm.test('Document Detail 200', function () { pm.response.to.have.status(200); });"],
        }),
        reqItem({
          name: '[SoD] Warehouse Tries to Approve Own MVT Receipt -> 403',
          method: 'POST',
          url: '/api/accounting/warehouse-receipts/{{documentId}}/approve',
          tokenVar: 'tokenWarehouse',
          test: ["pm.test('SoD blocks Warehouse from approving MVT 403', function () { pm.response.to.have.status(403); });"],
        }),
        reqItem({
          name: '[NEG] Create Issue Exceeding Stock (999999) -> 400',
          method: 'POST',
          url: '/api/warehouse/documents/issues',
          tokenVar: 'tokenWarehouse',
          body: {
            outboundType: 'INTERNAL',
            recipientDepartment: 'Phòng Khám 01',
            roomId: 1,
            reason: 'Xuất vượt tồn',
            lines: [{ supplyCode: 'gloves-vglove', inputQuantity: 999999, inputUnit: 'Cái' }],
          },
          test: ["pm.test('Blocks negative stock issue 400', function () { pm.response.to.have.status(400); });"],
        }),
        reqItem({
          name: 'Create Internal Issue (XVT)',
          method: 'POST',
          url: '/api/warehouse/documents/issues',
          tokenVar: 'tokenWarehouse',
          body: {
            outboundType: 'INTERNAL',
            recipientDepartment: 'Phòng Khám 01',
            roomId: 1,
            reason: 'Xuất găng tay Vglove phục vụ ca trực',
            lines: [{ supplyCode: 'gloves-vglove', inputQuantity: 5, inputUnit: 'Cái' }],
          },
          test: [
            "pm.test('Create Issue 201', function () { pm.response.to.have.status(201); });",
            'var res = pm.response.json();',
            "if (res.id) { pm.collectionVariables.set('issueDocumentId', res.id); }",
          ],
        }),
        reqItem({
          name: 'Print Warehouse Document',
          method: 'POST',
          url: '/api/warehouse/documents/{{documentId}}/print',
          tokenVar: 'tokenWarehouse',
          test: ["pm.test('Print Document 200/201', function () { pm.expect(pm.response.code).to.be.oneOf([200, 201]); });"],
        }),
        reqItem({
          name: 'Get Warehouse Deleted Backups',
          method: 'GET',
          url: '/api/warehouse/backup/deleted',
          tokenVar: 'tokenWarehouse',
          test: ["pm.test('Deleted Backups 200', function () { pm.response.to.have.status(200); });"],
        }),
      ],
    },

    // =========================================================
    // 07. ACCOUNTING FLOW (HAPPY + SOD + VALIDATION + AUDIT)
    // =========================================================
    {
      name: '07. Accounting Flow (Happy + SoD/Audit)',
      item: [
        reqItem({
          name: '[RBAC] Reception Access Accounting Overview -> 403',
          method: 'GET',
          url: '/api/accounting/overview',
          tokenVar: 'tokenReception',
          test: ["pm.test('Blocks Reception from Accounting 403', function () { pm.response.to.have.status(403); });"],
        }),
        reqItem({
          name: 'Get Accounting Overview',
          method: 'GET',
          url: '/api/accounting/overview',
          tokenVar: 'tokenAccounting',
          test: ["pm.test('Accounting Overview 200', function () { pm.response.to.have.status(200); });"],
        }),
        reqItem({
          name: 'Get Cashbook Entries',
          method: 'GET',
          url: '/api/accounting/cash',
          tokenVar: 'tokenAccounting',
          test: ["pm.test('Cashbook 200', function () { pm.response.to.have.status(200); });"],
        }),
        reqItem({
          name: 'Get Losses Report',
          method: 'GET',
          url: '/api/accounting/losses',
          tokenVar: 'tokenAccounting',
          test: ["pm.test('Losses 200', function () { pm.response.to.have.status(200); });"],
        }),
        reqItem({
          name: 'Get Performance Details',
          method: 'GET',
          url: '/api/accounting/performance-details',
          tokenVar: 'tokenAccounting',
          test: ["pm.test('Performance Details 200', function () { pm.response.to.have.status(200); });"],
        }),
        reqItem({
          name: 'List Warehouse Receipts for Approval',
          method: 'GET',
          url: '/api/accounting/warehouse-receipts',
          tokenVar: 'tokenAccounting',
          test: ["pm.test('Warehouse Receipts 200', function () { pm.response.to.have.status(200); });"],
        }),
        reqItem({
          name: 'Approve Warehouse Receipt (SoD Valid)',
          method: 'POST',
          url: '/api/accounting/warehouse-receipts/{{documentId}}/approve',
          tokenVar: 'tokenAccounting',
          test: ["pm.test('Approve Receipt 200/201', function () { pm.expect(pm.response.code).to.be.oneOf([200, 201]); });"],
        }),
        reqItem({
          name: '[IDEMPOTENT] Double Approve Warehouse Receipt -> 200/201 (Remains POSTED)',
          method: 'POST',
          url: '/api/accounting/warehouse-receipts/{{documentId}}/approve',
          tokenVar: 'tokenAccounting',
          test: [
            "pm.test('Idempotent approval 200/201', function () { pm.expect(pm.response.code).to.be.oneOf([200, 201]); });",
            "pm.test('Remains POSTED', function () { pm.expect(pm.response.json().status).to.eql('POSTED'); });",
          ],
        }),
        reqItem({
          name: '[NEG] Reject Already Approved Receipt -> 400',
          method: 'POST',
          url: '/api/accounting/warehouse-receipts/{{documentId}}/reject',
          tokenVar: 'tokenAccounting',
          body: { reason: 'Thử từ chối phiếu đã ghi sổ' },
          test: ["pm.test('Blocks rejecting posted receipt 400', function () { pm.response.to.have.status(400); });"],
        }),
        reqItem({
          name: 'Get Pending Stock Documents for Invoice',
          method: 'GET',
          url: '/api/accounting/pending-stock-documents',
          tokenVar: 'tokenAccounting',
          test: ["pm.test('Pending Docs 200', function () { pm.response.to.have.status(200); });"],
        }),
        reqItem({
          name: 'List Supplier Invoices',
          method: 'GET',
          url: '/api/accounting/supplier-invoices',
          tokenVar: 'tokenAccounting',
          test: ["pm.test('Supplier Invoices 200', function () { pm.response.to.have.status(200); });"],
        }),
        reqItem({
          name: '[NEG] Create Supplier Invoice Mismatched Total -> 400',
          method: 'POST',
          url: '/api/accounting/supplier-invoices',
          tokenVar: 'tokenAccounting',
          body: {
            invoiceNumber: '0009999',
            series: '1C26TAA',
            invoiceDate: '2026-11-25',
            supplierTaxCode: '0309988771',
            goodsAmount: 100000,
            taxAmount: 10000,
            totalAmount: 999999,
            documentStatus: 'VALID',
            stockDocumentIds: [],
          },
          test: ["pm.test('Rejects mismatched invoice total 400', function () { pm.response.to.have.status(400); });"],
        }),
        reqItem({
          name: 'List Debts (Receivable & Payable)',
          method: 'GET',
          url: '/api/accounting/debts',
          tokenVar: 'tokenAccounting',
          test: ["pm.test('Debts 200', function () { pm.response.to.have.status(200); });"],
        }),
        reqItem({
          name: '[NEG] Pay Non-Existent Debt -> 404',
          method: 'POST',
          url: '/api/accounting/debts/999999/payments',
          tokenVar: 'tokenAccounting',
          body: { amount: 100000, method: 'CASH', effectiveDate: '2026-11-25' },
          test: ["pm.test('Not Found 404', function () { pm.response.to.have.status(404); });"],
        }),
        reqItem({
          name: '[NEG] Create Expense Negative Amount -> 400',
          method: 'POST',
          url: '/api/accounting/expenses',
          tokenVar: 'tokenAccounting',
          body: {
            category: 'ADMIN_EXPENSE',
            amount: -50000,
            method: 'CASH',
            effectiveDate: '2026-11-25',
            reason: 'Chi âm không hợp lệ',
          },
          test: ["pm.test('Rejects negative expense 400', function () { pm.response.to.have.status(400); });"],
        }),
        reqItem({
          name: 'Create Expense Voucher (With Document Status)',
          method: 'POST',
          url: '/api/accounting/expenses',
          tokenVar: 'tokenAccounting',
          body: {
            category: 'ADMIN_EXPENSE',
            amount: 120000,
            method: 'CASH',
            transactionCode: 'AUTO-EXP-001',
            effectiveDate: '2026-11-25',
            reason: 'Chi mua nước uống tiếp khách phòng khám (Auto Test)',
            documentStatus: 'PENDING',
          },
          test: [
            "pm.test('Create Expense 201', function () { pm.response.to.have.status(201); });",
            'var res = pm.response.json();',
            "if (res.id) { pm.collectionVariables.set('expenseEntryId', res.id); }",
          ],
        }),
        reqItem({
          name: '[NEG] Update Document Status Invalid Value -> 400',
          method: 'PUT',
          url: '/api/accounting/entries/{{expenseEntryId}}/document-status',
          tokenVar: 'tokenAccounting',
          body: { documentStatus: 'INVALID_VAL' },
          test: ["pm.test('Rejects invalid documentStatus 400', function () { pm.response.to.have.status(400); });"],
        }),
        reqItem({
          name: 'Update Expense Document Status -> VALID (Đã có HĐ)',
          method: 'PUT',
          url: '/api/accounting/entries/{{expenseEntryId}}/document-status',
          tokenVar: 'tokenAccounting',
          body: { documentStatus: 'VALID' },
          test: [
            "pm.test('Update Document Status 200', function () { pm.response.to.have.status(200); });",
            "pm.test('Status is VALID', function () { pm.expect(pm.response.json().documentStatus).to.eql('VALID'); });",
          ],
        }),
        reqItem({
          name: 'Confirm VAT Tax on Expense Entry',
          method: 'PUT',
          url: '/api/accounting/entries/{{expenseEntryId}}/tax',
          tokenVar: 'tokenAccounting',
          body: { taxRate: 10, reason: 'Xác nhận thuế GTGT 10%' },
          test: ["pm.test('Confirm Tax 200', function () { pm.response.to.have.status(200); });"],
        }),
        reqItem({
          name: '[NEG] Double Confirm Tax on Same Entry -> 400',
          method: 'PUT',
          url: '/api/accounting/entries/{{expenseEntryId}}/tax',
          tokenVar: 'tokenAccounting',
          body: { taxRate: 10, reason: 'Xác nhận lần 2' },
          test: ["pm.test('Blocks double tax confirm 400', function () { pm.response.to.have.status(400); });"],
        }),
        reqItem({
          name: 'List Cash Reconciliations',
          method: 'GET',
          url: '/api/accounting/reconciliations',
          tokenVar: 'tokenAccounting',
          test: ["pm.test('Reconciliations 200', function () { pm.response.to.have.status(200); });"],
        }),
        reqItem({
          name: 'List Period Locks',
          method: 'GET',
          url: '/api/accounting/period-locks',
          tokenVar: 'tokenAccounting',
          test: ["pm.test('Period Locks 200', function () { pm.response.to.have.status(200); });"],
        }),
        reqItem({
          name: 'List Refunds',
          method: 'GET',
          url: '/api/accounting/refunds',
          tokenVar: 'tokenAccounting',
          test: ["pm.test('Refunds 200', function () { pm.response.to.have.status(200); });"],
        }),
        reqItem({
          name: 'List Accounting Audit Logs',
          method: 'GET',
          url: '/api/accounting/audit-logs',
          tokenVar: 'tokenAccounting',
          test: ["pm.test('Audit Logs 200', function () { pm.response.to.have.status(200); });"],
        }),
      ],
    },

    // =========================================================
    // 08. PERSONNEL & HR FLOW (HAPPY + NEGATIVE + RBAC)
    // =========================================================
    {
      name: '08. Personnel & HR Flow (Happy + RBAC)',
      item: [
        reqItem({
          name: '[RBAC] Reception Access HR Overview -> 403',
          method: 'GET',
          url: '/api/hr/overview',
          tokenVar: 'tokenReception',
          test: ["pm.test('Blocks Reception from HR 403', function () { pm.response.to.have.status(403); });"],
        }),
        reqItem({
          name: 'Get HR Overview',
          method: 'GET',
          url: '/api/hr/overview',
          tokenVar: 'tokenHr',
          test: ["pm.test('HR Overview 200', function () { pm.response.to.have.status(200); });"],
        }),
        reqItem({
          name: 'List Employees',
          method: 'GET',
          url: '/api/hr/employees',
          tokenVar: 'tokenHr',
          test: ["pm.test('Employees 200', function () { pm.response.to.have.status(200); });"],
        }),
        reqItem({
          name: '[NEG] Get Non-Existent Employee -> 404',
          method: 'GET',
          url: '/api/hr/employees/999999',
          tokenVar: 'tokenHr',
          test: ["pm.test('Not Found 404', function () { pm.response.to.have.status(404); });"],
        }),
        reqItem({
          name: '[NEG] Create Employee Negative Salary -> 400',
          method: 'POST',
          url: '/api/hr/employees',
          tokenVar: 'tokenHr',
          body: {
            fullName: 'Test Lương Âm',
            dateOfBirth: '1995-01-01',
            gender: 'Nam',
            phone: '0900112233',
            title: 'Nhân viên',
            joinDate: '2026-11-01',
            baseSalary: -1000000,
            fixedAllowance: 0,
          },
          test: ["pm.test('Rejects negative salary 400', function () { pm.response.to.have.status(400); });"],
        }),
        reqItem({
          name: 'List Users',
          method: 'GET',
          url: '/api/hr/users',
          tokenVar: 'tokenHr',
          test: ["pm.test('Users 200', function () { pm.response.to.have.status(200); });"],
        }),
        reqItem({
          name: 'List Roles',
          method: 'GET',
          url: '/api/hr/roles',
          tokenVar: 'tokenHr',
          test: ["pm.test('Roles 200', function () { pm.response.to.have.status(200); });"],
        }),
        reqItem({
          name: 'Get Working Hours Config',
          method: 'GET',
          url: '/api/hr/working-hours',
          tokenVar: 'tokenHr',
          test: ["pm.test('Working Hours 200', function () { pm.response.to.have.status(200); });"],
        }),
        reqItem({
          name: 'Get Working Hours History',
          method: 'GET',
          url: '/api/hr/working-hours/history',
          tokenVar: 'tokenHr',
          test: ["pm.test('Working Hours History 200', function () { pm.response.to.have.status(200); });"],
        }),
        reqItem({
          name: 'List Work Shifts',
          method: 'GET',
          url: '/api/hr/shifts',
          tokenVar: 'tokenHr',
          test: ["pm.test('Shifts 200', function () { pm.response.to.have.status(200); });"],
        }),
        reqItem({
          name: 'List Shift Assignments',
          method: 'GET',
          url: '/api/hr/shift-assignments',
          tokenVar: 'tokenHr',
          test: ["pm.test('Shift Assignments 200', function () { pm.response.to.have.status(200); });"],
        }),
        reqItem({
          name: 'Get Attendance Status',
          method: 'GET',
          url: '/api/hr/attendance/status',
          tokenVar: 'tokenHr',
          test: ["pm.test('Attendance Status 200', function () { pm.response.to.have.status(200); });"],
        }),
        reqItem({
          name: 'Get Monthly Attendance Summary',
          method: 'GET',
          url: '/api/hr/attendance/summary?month=11&year=2026',
          tokenVar: 'tokenHr',
          test: ["pm.test('Attendance Summary 200', function () { pm.response.to.have.status(200); });"],
        }),
        reqItem({
          name: 'List Attendance Records',
          method: 'GET',
          url: '/api/hr/attendance',
          tokenVar: 'tokenHr',
          test: ["pm.test('Attendance Records 200', function () { pm.response.to.have.status(200); });"],
        }),
        reqItem({
          name: 'List Service Incentives',
          method: 'GET',
          url: '/api/hr/incentives',
          tokenVar: 'tokenHr',
          test: ["pm.test('Incentives 200', function () { pm.response.to.have.status(200); });"],
        }),
        reqItem({
          name: 'List Payrolls',
          method: 'GET',
          url: '/api/hr/payrolls',
          tokenVar: 'tokenHr',
          test: ["pm.test('Payrolls 200', function () { pm.response.to.have.status(200); });"],
        }),
        reqItem({
          name: '[NEG] Get Non-Existent Payroll -> 404',
          method: 'GET',
          url: '/api/hr/payrolls/999999',
          tokenVar: 'tokenHr',
          test: ["pm.test('Not Found 404', function () { pm.response.to.have.status(404); });"],
        }),
        reqItem({
          name: 'Get HR Audit Logs',
          method: 'GET',
          url: '/api/hr/audit-logs',
          tokenVar: 'tokenHr',
          test: ["pm.test('HR Audit Logs 200', function () { pm.response.to.have.status(200); });"],
        }),
        reqItem({
          name: 'Get My Profile (/hr/me/profile)',
          method: 'GET',
          url: '/api/hr/me/profile',
          tokenVar: 'tokenHr',
          test: ["pm.test('My Profile 200', function () { pm.response.to.have.status(200); });"],
        }),
        reqItem({
          name: 'Get My Payslips (/hr/me/payslips)',
          method: 'GET',
          url: '/api/hr/me/payslips',
          tokenVar: 'tokenHr',
          test: ["pm.test('My Payslips 200', function () { pm.response.to.have.status(200); });"],
        }),
      ],
    },
  ],
};

const outJson = JSON.stringify(collection, null, 2);
const targets = [
  path.resolve('Test/DentalKhoi_APIDog_Collection.json'),
  path.resolve('Document/DentalKhoi_APIDog_Collection.json'),
];

for (const target of targets) {
  fs.writeFileSync(target, outJson, 'utf8');
}

const totalReqs = collection.item.reduce((sum, folder) => sum + folder.item.length, 0);
console.log(`SUCCESS: Generated ${totalReqs} requests (Positive + Negative/Security/SoD) across ${collection.item.length} folders.`);
