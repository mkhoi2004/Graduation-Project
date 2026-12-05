import os
import xml.etree.ElementTree as ET
from xml.sax.saxutils import escape as _xml_escape

OUT_DIR = "Process"
os.makedirs(OUT_DIR, exist_ok=True)


def escape_attr(val, is_html=True):
    s = str(val)
    if is_html:
        s = s.replace("\n", "<br>")
    else:
        s = s.replace("\n", "&#xa;")
    return _xml_escape(s, {'"': "&quot;"})


class DrawioBuilder:
    def __init__(self, page_width=1600, page_height=1100):
        self.cells = []
        self.next_id = 2
        self.page_width = page_width
        self.page_height = page_height

    def _new_id(self):
        cid = f"c{self.next_id}"
        self.next_id += 1
        return cid

    def add_vertex(self, value, x, y, w, h, style, parent="1", is_html=True):
        cid = self._new_id()
        self.cells.append(
            f'        <mxCell id="{cid}" value="{escape_attr(value, is_html)}" style="{escape_attr(style, False)}" vertex="1" parent="{parent}">'
            f'<mxGeometry x="{x}" y="{y}" width="{w}" height="{h}" as="geometry" /></mxCell>'
        )
        return cid

    def add_edge(
        self,
        source,
        target,
        value="",
        style="edgeStyle=orthogonalEdgeStyle;rounded=0;orthogonalLoop=1;jettySize=auto;html=1;endArrow=open;endFill=0;strokeColor=#334155;fontColor=#0f172a;",
        parent="1",
        waypoints=None,
    ):
        cid = self._new_id()
        pts_xml = ""
        if waypoints:
            pts = "".join(f'<mxPoint x="{px}" y="{py}" />' for px, py in waypoints)
            pts_xml = f'<Array as="points">{pts}</Array>'
        self.cells.append(
            f'        <mxCell id="{cid}" value="{escape_attr(value, True)}" style="{escape_attr(style, False)}" edge="1" parent="{parent}" source="{source}" target="{target}">'
            f'<mxGeometry relative="1" as="geometry">{pts_xml}</mxGeometry></mxCell>'
        )
        return cid

    def add_free_edge(
        self,
        sx,
        sy,
        tx,
        ty,
        value="",
        style="html=1;verticalAlign=bottom;endArrow=block;rounded=0;strokeColor=#334155;fontColor=#0f172a;",
        parent="1",
    ):
        cid = self._new_id()
        self.cells.append(
            f'        <mxCell id="{cid}" value="{escape_attr(value, True)}" style="{escape_attr(style, False)}" edge="1" parent="{parent}">'
            f'<mxGeometry relative="1" as="geometry">'
            f'<mxPoint x="{sx}" y="{sy}" as="sourcePoint" />'
            f'<mxPoint x="{tx}" y="{ty}" as="targetPoint" />'
            f"</mxGeometry></mxCell>"
        )
        return cid

    def to_diagram_xml(self, diagram_id, name):
        cells_str = "\n".join(self.cells)
        return (
            f'  <diagram id="{diagram_id}" name="{escape_attr(name, False)}">\n'
            f'    <mxGraphModel dx="1200" dy="800" grid="1" gridSize="10" guides="1" tooltips="1" connect="1" arrows="1" fold="1" page="1" pageScale="1" pageWidth="{self.page_width}" pageHeight="{self.page_height}" math="0" shadow="0">\n'
            f"      <root>\n"
            f'        <mxCell id="0" />\n'
            f'        <mxCell id="1" parent="0" />\n'
            f"{cells_str}\n"
            f"      </root>\n"
            f"    </mxGraphModel>\n"
            f"  </diagram>"
        )


def save_mxfile(path, diagrams):
    content = '<?xml version="1.0" encoding="UTF-8"?>\n'
    content += '<mxfile host="app.diagrams.net" modified="2026-11-28T09:00:00.000Z" agent="DentalKhoi UML Generator" version="24.7.17" type="device">\n'
    content += "\n".join(diagrams)
    content += "\n</mxfile>\n"
    with open(path, "w", encoding="utf-8") as f:
        f.write(content)
    ET.fromstring(content)
    print(f"Generated & validated XML: {path}")


# ==============================================================================
# 1. BIỂU ĐỒ LỚP (CLASS DIAGRAM) - 2.3.1.1
# ==============================================================================
def build_class_diagram():
    b = DrawioBuilder(page_width=1920, page_height=1280)
    b.add_vertex(
        "BIỂU ĐỒ LỚP TỔNG THỂ HỆ THỐNG DENTAL ERP & EMR (CLASS DIAGRAM)",
        30, 15, 1860, 40,
        "rounded=1;whiteSpace=wrap;html=1;strokeColor=#3b82f6;fillColor=#dbeafe;align=center;verticalAlign=middle;fontSize=15;fontStyle=1;fontColor=#1e3a8a;",
    )

    def add_uml_class(title, attrs, methods, x, y, w=250, header_color="#e0e7ff", stroke="#4f46e5"):
        attr_h = max(44, len(attrs) * 16 + 10)
        meth_h = max(34, len(methods) * 16 + 10)
        total_h = 28 + attr_h + meth_h
        cls_id = b.add_vertex(
            title, x, y, w, total_h,
            f"swimlane;whiteSpace=wrap;html=1;fontStyle=1;align=center;verticalAlign=top;startSize=28;fillColor={header_color};strokeColor={stroke};fontColor=#0f172a;fontSize=12;swimlaneFillColor=#ffffff;"
        )
        b.add_vertex(
            "\n".join(attrs), 0, 28, w, attr_h,
            "text;html=1;strokeColor=none;fillColor=none;align=left;verticalAlign=top;spacingLeft=6;spacingRight=4;whiteSpace=wrap;fontColor=#1e293b;fontSize=11;",
            parent=cls_id,
        )
        b.add_vertex(
            "", 0, 28 + attr_h, w, 1,
            f"line;strokeWidth=1;fillColor=none;strokeColor={stroke};",
            parent=cls_id,
        )
        b.add_vertex(
            "\n".join(methods), 0, 30 + attr_h, w, meth_h,
            "text;html=1;strokeColor=none;fillColor=none;align=left;verticalAlign=top;spacingLeft=6;spacingRight=4;whiteSpace=wrap;fontColor=#1e293b;fontSize=11;",
            parent=cls_id,
        )
        return cls_id

    # Row 1: Auth & HR
    c_role = add_uml_class("Role", ["- id: Int", "- code: String", "- name: String"], ["+ getPermissions()"], 40, 75, 220, "#ede9fe", "#7c3aed")
    c_user = add_uml_class("User", ["- id: Int", "- username: String", "- passwordHash: String", "- isActive: Boolean"], ["+ verifyPassword(): Boolean"], 320, 75, 240, "#ede9fe", "#7c3aed")
    c_emp = add_uml_class("Employee", ["- id: Int", "- code: String", "- fullName: String", "- baseSalary: Int"], ["+ getActiveSchedule()"], 620, 75, 240, "#ede9fe", "#7c3aed")
    c_att = add_uml_class("AttendanceRecord", ["- id: Int", "- date: Date", "- workUnits: Decimal", "- overtimeHours: Decimal"], ["+ calculateMetrics()"], 920, 75, 250, "#ede9fe", "#7c3aed")
    c_payroll = add_uml_class("Payroll", ["- id: Int", "- code: String", "- year: Int", "- month: Int", "- status: PayrollStatus"], ["+ approve()", "+ lock()"], 1230, 75, 240, "#ede9fe", "#7c3aed")
    c_pitem = add_uml_class("PayrollItem", ["- id: Int", "- actualDays: Decimal", "- overtimePay: Int", "- netSalary: Int"], ["+ recalculateNet()"], 1530, 75, 260, "#ede9fe", "#7c3aed")

    # Row 2: AI, Reception & Payment
    c_ai = add_uml_class("AiConsultationKnowledge", ["- id: Int", "- serviceCode: String", "- keywords: String", "- priority: String"], ["+ matchKeywords()"], 40, 355, 230, "#dcfce7", "#16a34a")
    c_patient = add_uml_class("Patient", ["- id: Int", "- code: String (MBN)", "- fullName: String", "- citizenId: String"], ["+ validateCitizenId()"], 320, 355, 240, "#dbeafe", "#2563eb")
    c_intake = add_uml_class("Intake", ["- id: Int", "- code: String (TNK)", "- symptoms: String", "- status: IntakeStatus"], ["+ issueQueueTicket()"], 620, 355, 240, "#dbeafe", "#2563eb")
    c_iservice = add_uml_class("IntakeService", ["- id: Int", "- quantity: Int", "- unitPrice: Int", "- amount: Int"], ["+ calcLineTotal()"], 920, 355, 230, "#dbeafe", "#2563eb")
    c_service = add_uml_class("DentalService", ["- id: Int", "- code: String", "- name: String", "- price: Int"], ["+ getSupplyNorms()"], 1210, 355, 230, "#dbeafe", "#2563eb")
    c_payment = add_uml_class("Payment", ["- id: Int", "- orderId: String", "- method: String", "- amount: Int", "- status: PaymentStatus"], ["+ verifyHmacSignature()"], 1510, 355, 280, "#dbeafe", "#2563eb")

    # Row 3: Queue & Doctor
    c_room = add_uml_class("ClinicRoom", ["- id: Int", "- code: String", "- name: String"], ["+ getNextQueueNumber()"], 40, 640, 220, "#fef9c3", "#ca8a04")
    c_ticket = add_uml_class("QueueTicket", ["- id: Int", "- queueNumber: Int", "- businessDate: Date", "- status: QueueStatus"], ["+ callNext()", "+ markAbsent()"], 320, 640, 240, "#fef9c3", "#ca8a04")
    c_exam = add_uml_class("DoctorExamination", ["- id: Int", "- status: ExamStatus", "- startedAt: DateTime", "- completedAt: DateTime"], ["+ saveSupplies()", "+ completeExam()"], 620, 640, 250, "#fef9c3", "#ca8a04")
    c_eresult = add_uml_class("ExaminationResult", ["- id: Int", "- summary: String", "- treatmentMethod: String", "- orientation: String"], ["+ isComplete(): Boolean"], 930, 640, 250, "#fef9c3", "#ca8a04")
    c_esupply = add_uml_class("ExaminationSupply", ["- id: Int", "- quantity: Decimal", "- unitCost: Int", "- totalCost: Int"], ["+ allocateBatchFEFO()"], 1240, 640, 230, "#fef9c3", "#ca8a04")
    c_incentive = add_uml_class("ServiceIncentive", ["- id: Int", "- roleType: String", "- rate: Decimal (2%)", "- incentiveAmount: Int"], ["+ voidOnRefund()"], 1530, 640, 260, "#ede9fe", "#7c3aed")

    # Row 4: Warehouse & Accounting ERP
    c_supply = add_uml_class("MedicalSupply", ["- id: Int", "- code: String", "- name: String", "- minimumStock: Int"], ["+ getAvailableStock()"], 40, 930, 230, "#ffedd5", "#ea580c")
    c_batch = add_uml_class("InventoryBatch", ["- id: Int", "- batchNo: String", "- quantity: Decimal", "- expiryDate: Date"], ["+ isExpired(): Boolean"], 320, 930, 240, "#ffedd5", "#ea580c")
    c_sdoc = add_uml_class("StockDocument", ["- id: Int", "- code: String (MVT/XVT)", "- type: DocType", "- status: DocStatus"], ["+ print()", "+ post()"], 620, 930, 250, "#ffedd5", "#ea580c")
    c_outbox = add_uml_class("AccountingOutbox", ["- id: Int", "- eventType: String", "- payload: Json", "- processedAt: DateTime"], ["+ publishEvent()"], 930, 930, 250, "#fee2e2", "#dc2626")
    c_entry = add_uml_class("AccountingEntry", ["- id: Int", "- debitAccount: String", "- creditAccount: String", "- amount: Int"], ["+ postDoubleEntry()"], 1240, 930, 250, "#fee2e2", "#dc2626")
    c_debt = add_uml_class("Debt", ["- id: Int", "- debtType: String", "- principalAmount: Int", "- status: DebtStatus"], ["+ allocatePayment()"], 1550, 930, 240, "#fee2e2", "#dc2626")

    assoc = "edgeStyle=orthogonalEdgeStyle;rounded=0;orthogonalLoop=1;jettySize=auto;html=1;endArrow=none;strokeColor=#475569;fontColor=#0f172a;fontSize=10;"
    nav = "edgeStyle=orthogonalEdgeStyle;rounded=0;orthogonalLoop=1;jettySize=auto;html=1;endArrow=open;endFill=0;strokeColor=#475569;fontColor=#0f172a;fontSize=10;"
    comp = "edgeStyle=orthogonalEdgeStyle;html=1;startArrow=diamondThin;startFill=1;endArrow=none;strokeColor=#475569;fontColor=#0f172a;fontSize=10;"

    b.add_edge(c_role, c_user, "1 .. *", nav)
    b.add_edge(c_user, c_emp, "1 .. 0..1", assoc)
    b.add_edge(c_emp, c_att, "1 .. *", nav)
    b.add_edge(c_payroll, c_pitem, "1 .. *", comp)
    b.add_edge(c_emp, c_pitem, "1 .. *", nav)
    b.add_edge(c_emp, c_incentive, "1 .. *", nav)

    b.add_edge(c_ai, c_intake, "gợi ý 0..*", "edgeStyle=orthogonalEdgeStyle;dashed=1;html=1;endArrow=open;endFill=0;strokeColor=#16a34a;fontColor=#0f172a;fontSize=10;")
    b.add_edge(c_patient, c_intake, "1 .. *", nav)
    b.add_edge(c_intake, c_iservice, "1 .. *", comp)
    b.add_edge(c_service, c_iservice, "1 .. *", nav)
    b.add_edge(c_intake, c_payment, "1 .. 0..*", nav)

    b.add_edge(c_room, c_ticket, "1 .. *", nav)
    b.add_edge(c_intake, c_ticket, "1 .. 0..1", assoc)
    b.add_edge(c_intake, c_exam, "1 .. 0..1", assoc)
    b.add_edge(c_exam, c_eresult, "1 .. 0..1", comp)
    b.add_edge(c_exam, c_esupply, "1 .. *", comp)
    b.add_edge(c_exam, c_incentive, "sinh 0..*", nav)

    b.add_edge(c_supply, c_batch, "1 .. *", nav)
    b.add_edge(c_batch, c_esupply, "FEFO 1 .. *", nav)
    b.add_edge(c_sdoc, c_batch, "cập nhật *", nav)
    b.add_edge(c_sdoc, c_outbox, "sinh 1", nav)
    b.add_edge(c_payment, c_outbox, "sinh 1", nav)
    b.add_edge(c_outbox, c_entry, "1 .. *", nav)
    b.add_edge(c_sdoc, c_debt, "tạo 0..1", nav)
    b.add_edge(c_payroll, c_debt, "tạo *", nav)

    save_mxfile(os.path.join(OUT_DIR, "2.3.1.1_Class_Diagram_Tong_The.drawio"), [b.to_diagram_xml("class-diag", "Class Diagram Tổng thể")])


# ==============================================================================
# 2. BIỂU ĐỒ USE CASE (USE CASE DIAGRAM) - 2.3.2.1
# ==============================================================================
def build_use_case_diagram():
    b = DrawioBuilder(page_width=1650, page_height=1200)
    b.add_vertex(
        "BIỂU ĐỒ USE CASE TỔNG THỂ HỆ THỐNG DENTAL ERP & EMR",
        30, 15, 1590, 40,
        "rounded=1;whiteSpace=wrap;html=1;strokeColor=#3b82f6;fillColor=#dbeafe;align=center;verticalAlign=middle;fontSize=15;fontStyle=1;fontColor=#1e3a8a;",
    )

    b.add_vertex(
        "Hệ thống Quản lý Phòng khám Nha khoa (DentalKhoi ERP & EMR)",
        270, 70, 1100, 1100,
        "rounded=0;whiteSpace=wrap;html=1;verticalAlign=top;align=center;fontSize=13;fontStyle=1;fillColor=#f8fafc;strokeColor=#475569;strokeWidth=2;fontColor=#0f172a;",
    )

    actor_style = "shape=umlActor;verticalLabelPosition=bottom;verticalAlign=top;html=1;outlineConnect=0;fontSize=11;fontStyle=1;fontColor=#0f172a;fillColor=#e2e8f0;strokeColor=#334155;"
    uc_style = "ellipse;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#2563eb;fontSize=11;fontColor=#0f172a;"
    uc_sub = "ellipse;whiteSpace=wrap;html=1;fillColor=#f0fdf4;strokeColor=#16a34a;fontSize=10;fontColor=#0f172a;"

    a_guest = b.add_vertex("Khách hàng /\nBệnh nhân", 90, 130, 40, 70, actor_style)
    a_reception = b.add_vertex("Nhân viên\nTiếp nhận", 90, 390, 40, 70, actor_style)
    a_doctor = b.add_vertex("Bác sĩ\nđiều trị", 90, 690, 40, 70, actor_style)
    a_admin = b.add_vertex("Quản trị viên\n(Admin)", 90, 970, 40, 70, actor_style)

    a_warehouse = b.add_vertex("Quản lý\nKho", 1490, 260, 40, 70, actor_style)
    a_accounting = b.add_vertex("Kế toán\nERP", 1490, 600, 40, 70, actor_style)
    a_hr = b.add_vertex("Hành chính\nNhân sự (HR)", 1490, 930, 40, 70, actor_style)

    # Customer & AI
    uc_ai = b.add_vertex("Tư vấn triệu chứng &\nBảng giá qua Trợ lý AI", 340, 110, 210, 58, uc_style)
    uc_fb = b.add_vertex("Tra cứu tri thức DB\n(Fallback khi Ollama tắt)", 650, 110, 210, 56, uc_sub)
    uc_book = b.add_vertex("Đặt lịch khám trực tuyến\n(Kiểm tra giờ làm bác sĩ)", 340, 195, 210, 58, uc_style)

    # Reception & Payment
    uc_patient = b.add_vertex("Quản lý hồ sơ bệnh nhân\n(Kiểm tra CCCD 12 số)", 340, 295, 210, 58, uc_style)
    uc_intake = b.add_vertex("Lập phiếu tiếp nhận (TNK)\n& Chọn dịch vụ", 340, 375, 210, 58, uc_style)
    uc_pay = b.add_vertex("Thu ngân (Tiền mặt /\nMoMo / VNPay)", 340, 455, 210, 58, uc_style)
    uc_hmac = b.add_vertex("Xác thực chữ ký HMAC\n& Mở lại link thanh toán", 650, 455, 210, 56, uc_sub)
    uc_queue = b.add_vertex("Cấp STT hàng đợi\n& Chuyển bác sĩ", 340, 535, 210, 56, uc_style)

    # Doctor
    uc_call = b.add_vertex("Gọi bệnh nhân / Đánh dấu vắng\n/ Hủy ca khám", 340, 640, 210, 58, uc_style)
    uc_norm = b.add_vertex("Chỉ định vật tư tiêu hao\n& Giữ chỗ theo định mức", 340, 720, 210, 58, uc_style)
    uc_finish = b.add_vertex("Nhập kết quả 3 mục, In PDF\n& Ghi sổ hoàn thành", 340, 800, 210, 58, uc_style)

    # Admin & Auth
    uc_login = b.add_vertex("Đăng nhập JWT &\nCheck-in/Check-out công", 340, 930, 210, 58, uc_style)
    uc_rbac = b.add_vertex("Cấu hình tài khoản &\nPhân quyền động (SoD)", 340, 1020, 210, 58, uc_style)

    # Warehouse
    uc_wh_in = b.add_vertex("Lập phiếu nhập kho (MVT)\n& Quản lý lô/HSD", 1070, 200, 210, 58, uc_style)
    uc_wh_out = b.add_vertex("Lập phiếu xuất kho (XVT)\n& Xuất hủy lô hết hạn", 1070, 285, 210, 58, uc_style)
    uc_fefo = b.add_vertex("Phân bổ tồn kho\nFEFO / FIFO", 750, 285, 190, 54, uc_sub)
    uc_wh_post = b.add_vertex("In phiếu & Ghi sổ kho\n(Cập nhật thẻ kho)", 1070, 370, 210, 56, uc_style)

    # Accounting
    uc_outbox = b.add_vertex("Hạch toán kép Nợ/Có\ntừ AccountingOutbox", 1070, 520, 210, 58, uc_style)
    uc_debt = b.add_vertex("Quản lý thu chi, công nợ\n& Duyệt phiếu nhập kho", 1070, 605, 210, 58, uc_style)
    uc_period = b.add_vertex("Kiểm quỹ cuối ngày\n& Khóa kỳ kế toán", 1070, 690, 210, 58, uc_style)

    # HR
    uc_hr_emp = b.add_vertex("Quản lý hồ sơ nhân sự\n& Lịch phân ca / Giờ làm", 1070, 840, 210, 58, uc_style)
    uc_hr_att = b.add_vertex("Quản lý chấm công,\nđi trễ & tăng ca", 1070, 925, 210, 58, uc_style)
    uc_hr_pay = b.add_vertex("Tính thưởng dịch vụ 2%\n& Lập/Duyệt/Chốt bảng lương", 1070, 1010, 210, 58, uc_style)

    line_style = "endArrow=none;html=1;rounded=0;strokeColor=#475569;"
    inc_style = "endArrow=open;endSize=10;dashed=1;html=1;rounded=0;strokeColor=#16a34a;fontColor=#0f172a;fontSize=10;"

    for uc in [uc_ai, uc_book]:
        b.add_edge(a_guest, uc, "", line_style)
    for uc in [uc_patient, uc_intake, uc_pay, uc_queue, uc_login]:
        b.add_edge(a_reception, uc, "", line_style)
    for uc in [uc_call, uc_norm, uc_finish, uc_login]:
        b.add_edge(a_doctor, uc, "", line_style)
    for uc in [uc_login, uc_rbac]:
        b.add_edge(a_admin, uc, "", line_style)
    for uc in [uc_wh_in, uc_wh_out, uc_wh_post, uc_login]:
        b.add_edge(a_warehouse, uc, "", line_style)
    for uc in [uc_outbox, uc_debt, uc_period, uc_login]:
        b.add_edge(a_accounting, uc, "", line_style)
    for uc in [uc_hr_emp, uc_hr_att, uc_hr_pay, uc_rbac, uc_login]:
        b.add_edge(a_hr, uc, "", line_style)

    b.add_edge(uc_fb, uc_ai, "«extend»", inc_style)
    b.add_edge(uc_pay, uc_hmac, "«include»", inc_style)
    b.add_edge(uc_wh_out, uc_fefo, "«include»", inc_style)
    b.add_edge(uc_norm, uc_fefo, "«include»", inc_style)
    b.add_edge(uc_finish, uc_outbox, "«include»", inc_style)
    b.add_edge(uc_wh_post, uc_outbox, "«include»", inc_style)

    save_mxfile(os.path.join(OUT_DIR, "2.3.2.1_Use_Case_Tong_The_Theo_Role.drawio"), [b.to_diagram_xml("uc-diag", "Use Case Tổng thể theo Role")])


# ==============================================================================
# 3. BIỂU ĐỒ HOẠT ĐỘNG (ACTIVITY DIAGRAM SWIMLANE) - 2.3.2.2
# ==============================================================================
def build_activity_diagram():
    b = DrawioBuilder(page_width=1650, page_height=1150)
    b.add_vertex(
        "BIỂU ĐỒ HOẠT ĐỘNG QUY TRÌNH KHÁM CHỮA BỆNH & ERP KHÉP KÍN (ACTIVITY DIAGRAM)",
        30, 15, 1590, 40,
        "rounded=1;whiteSpace=wrap;html=1;strokeColor=#3b82f6;fillColor=#dbeafe;align=center;verticalAlign=middle;fontSize=15;fontStyle=1;fontColor=#1e3a8a;",
    )

    lanes = [
        ("Khách hàng / AI", 30, 290, "#f0fdf4"),
        ("Tiếp nhận & Thu ngân", 320, 350, "#eff6ff"),
        ("Bác sĩ điều trị", 670, 340, "#fefce8"),
        ("Quản lý Kho (FEFO)", 1010, 300, "#fff7ed"),
        ("Kế toán ERP & Nhân sự", 1310, 310, "#fef2f2"),
    ]
    lane_ids = {}
    for title, lx, lw, bg in lanes:
        lid = b.add_vertex(
            title, lx, 70, lw, 1050,
            f"swimlane;whiteSpace=wrap;html=1;startSize=34;fillColor={bg};strokeColor=#64748b;fontSize=12;fontStyle=1;fontColor=#0f172a;swimlaneFillColor={bg};"
        )
        lane_ids[title] = lid

    act = "rounded=1;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#334155;fontSize=11;fontColor=#0f172a;"
    dec = "rhombus;whiteSpace=wrap;html=1;fillColor=#fef08a;strokeColor=#ca8a04;fontSize=10;fontColor=#0f172a;"
    start_s = "ellipse;whiteSpace=wrap;html=1;aspect=fixed;fillColor=#0f172a;strokeColor=#0f172a;"
    end_s = "ellipse;shape=doubleEllipse;whiteSpace=wrap;html=1;aspect=fixed;fillColor=#0f172a;strokeColor=#0f172a;"
    flow = "edgeStyle=orthogonalEdgeStyle;rounded=0;orthogonalLoop=1;jettySize=auto;html=1;endArrow=open;endFill=0;strokeColor=#334155;fontColor=#0f172a;fontSize=10;"

    # Lane 1
    n_start = b.add_vertex("", 130, 55, 26, 26, start_s, parent=lane_ids["Khách hàng / AI"])
    n_ai = b.add_vertex("Tư vấn triệu chứng qua Trợ lý AI\n(Ollama Qwen 2.5 / Fallback DB)", 35, 115, 220, 54, act, parent=lane_ids["Khách hàng / AI"])
    n_book = b.add_vertex("Chọn bác sĩ, ngày/giờ khám\n& Gửi đặt lịch trực tuyến", 35, 200, 220, 54, act, parent=lane_ids["Khách hàng / AI"])
    d_hours = b.add_vertex("Trong giờ\nlàm việc?", 100, 285, 90, 64, dec, parent=lane_ids["Khách hàng / AI"])
    n_err_hr = b.add_vertex("Thông báo Ngoài giờ làm việc\n& Yêu cầu chọn lại", 35, 385, 220, 50, act, parent=lane_ids["Khách hàng / AI"])

    b.add_edge(n_start, n_ai, "", flow, parent=lane_ids["Khách hàng / AI"])
    b.add_edge(n_ai, n_book, "", flow, parent=lane_ids["Khách hàng / AI"])
    b.add_edge(n_book, d_hours, "", flow, parent=lane_ids["Khách hàng / AI"])
    b.add_edge(d_hours, n_err_hr, "Không", flow, parent=lane_ids["Khách hàng / AI"])

    # Lane 2
    n_intake = b.add_vertex("Tiếp nhận bệnh nhân (MBN),\nkiểm tra CCCD & Lập phiếu TNK", 55, 115, 240, 58, act, parent=lane_ids["Tiếp nhận & Thu ngân"])
    n_srv = b.add_vertex("Chọn dịch vụ, bác sĩ\n& phòng khám điều phối", 55, 200, 240, 54, act, parent=lane_ids["Tiếp nhận & Thu ngân"])
    d_pay = b.add_vertex("Hình thức\nthanh toán?", 125, 285, 100, 64, dec, parent=lane_ids["Tiếp nhận & Thu ngân"])
    n_cash = b.add_vertex("Thu tiền mặt tại quầy\n(Xác nhận PAID)", 20, 385, 145, 52, act, parent=lane_ids["Tiếp nhận & Thu ngân"])
    n_online = b.add_vertex("Tạo link MoMo / VNPay\n(Hỗ trợ mở lại nếu tắt)", 180, 385, 150, 52, act, parent=lane_ids["Tiếp nhận & Thu ngân"])
    n_hmac = b.add_vertex("Xác thực chữ ký HMAC\nReturn / IPN -> PAID", 180, 465, 150, 52, act, parent=lane_ids["Tiếp nhận & Thu ngân"])
    n_ticket = b.add_vertex("Cấp STT hàng đợi (Serializable)\n& In phiếu tiếp nhận PDF", 55, 550, 240, 56, act, parent=lane_ids["Tiếp nhận & Thu ngân"])

    b.add_edge(n_intake, n_srv, "", flow, parent=lane_ids["Tiếp nhận & Thu ngân"])
    b.add_edge(n_srv, d_pay, "", flow, parent=lane_ids["Tiếp nhận & Thu ngân"])
    b.add_edge(d_pay, n_cash, "Tiền mặt", flow, parent=lane_ids["Tiếp nhận & Thu ngân"])
    b.add_edge(d_pay, n_online, "MoMo/VNPay", flow, parent=lane_ids["Tiếp nhận & Thu ngân"])
    b.add_edge(n_online, n_hmac, "", flow, parent=lane_ids["Tiếp nhận & Thu ngân"])
    b.add_edge(n_cash, n_ticket, "", flow, parent=lane_ids["Tiếp nhận & Thu ngân"])
    b.add_edge(n_hmac, n_ticket, "", flow, parent=lane_ids["Tiếp nhận & Thu ngân"])
    b.add_edge(d_hours, n_intake, "Hợp lệ", flow)

    # Lane 3
    n_call = b.add_vertex("Bước 1: Gọi STT tiếp theo\n(Hoặc đánh dấu vắng / hủy ca)", 50, 550, 240, 56, act, parent=lane_ids["Bác sĩ điều trị"])
    n_mat = b.add_vertex("Bước 2: Chọn vật tư tiêu hao\ntheo định mức dịch vụ", 50, 640, 240, 54, act, parent=lane_ids["Bác sĩ điều trị"])
    n_res = b.add_vertex("Bước 3: Nhập đủ 3 mục tóm tắt\nkết quả & In phiếu khám PDF", 50, 730, 240, 56, act, parent=lane_ids["Bác sĩ điều trị"])
    d_done = b.add_vertex("Đủ 3 mục\nkết quả?", 125, 815, 90, 64, dec, parent=lane_ids["Bác sĩ điều trị"])
    n_comp = b.add_vertex("Bước 4: Ghi sổ & Hoàn thành ca\n(COMPLETE EXAMINATION)", 50, 915, 240, 56, act, parent=lane_ids["Bác sĩ điều trị"])

    b.add_edge(n_ticket, n_call, "Đẩy hàng đợi", flow)
    b.add_edge(n_call, n_mat, "", flow, parent=lane_ids["Bác sĩ điều trị"])
    b.add_edge(n_mat, n_res, "", flow, parent=lane_ids["Bác sĩ điều trị"])
    b.add_edge(n_res, d_done, "", flow, parent=lane_ids["Bác sĩ điều trị"])
    b.add_edge(d_done, n_comp, "Đủ", flow, parent=lane_ids["Bác sĩ điều trị"])
    b.add_edge(d_done, n_res, "Thiếu (Chặn)", flow, parent=lane_ids["Bác sĩ điều trị"], waypoints=[(25, 847), (25, 758)])

    # Lane 4
    n_fefo = b.add_vertex("Kiểm tra tồn & Giữ chỗ lô\ntheo thuật toán FEFO / FIFO", 40, 640, 220, 54, act, parent=lane_ids["Quản lý Kho (FEFO)"])
    n_xvt = b.add_vertex("Trừ tồn kho lô thực tế\n& Ghi thẻ kho (StockLedger)", 40, 915, 220, 56, act, parent=lane_ids["Quản lý Kho (FEFO)"])

    b.add_edge(n_mat, n_fefo, "Giữ vật tư", flow)
    b.add_edge(n_comp, n_xvt, "Xuất kho", flow)

    # Lane 5
    n_outbox = b.add_vertex("Ghi sự kiện vào\nAccountingOutbox (Transaction)", 45, 730, 220, 56, act, parent=lane_ids["Kế toán ERP & Nhân sự"])
    n_entry = b.add_vertex("Sinh bút toán kép Nợ/Có\n(Doanh thu, Giá vốn, Thu chi)", 45, 820, 220, 56, act, parent=lane_ids["Kế toán ERP & Nhân sự"])
    n_inc = b.add_vertex("Ghi nhận thưởng 2% dịch vụ\n(Bác sĩ + Tiếp nhận) & Bảng lương", 45, 915, 220, 56, act, parent=lane_ids["Kế toán ERP & Nhân sự"])
    n_end = b.add_vertex("", 140, 995, 28, 28, end_s, parent=lane_ids["Kế toán ERP & Nhân sự"])

    b.add_edge(n_xvt, n_outbox, "Đẩy sự kiện", flow)
    b.add_edge(n_outbox, n_entry, "", flow, parent=lane_ids["Kế toán ERP & Nhân sự"])
    b.add_edge(n_entry, n_inc, "", flow, parent=lane_ids["Kế toán ERP & Nhân sự"])
    b.add_edge(n_inc, n_end, "", flow, parent=lane_ids["Kế toán ERP & Nhân sự"])

    save_mxfile(os.path.join(OUT_DIR, "2.3.2.2_Activity_Diagram_Quy_Trinh_Khep_Kin.drawio"), [b.to_diagram_xml("act-diag", "Activity Diagram Quy trình khép kín")])


# ==============================================================================
# 4. BIỂU ĐỒ TUẦN TỰ (SEQUENCE DIAGRAM - 2 TRANG) - 2.3.2.3
# ==============================================================================
def build_sequence_diagram():
    b1 = DrawioBuilder(page_width=1550, page_height=960)
    b1.add_vertex(
        "BIỂU ĐỒ TUẦN TỰ 1: THANH TOÁN TRỰC TUYẾN (MOMO / VNPAY), MỞ LẠI GIAO DỊCH & CẤP STT",
        30, 15, 1490, 40,
        "rounded=1;whiteSpace=wrap;html=1;strokeColor=#3b82f6;fillColor=#dbeafe;align=center;verticalAlign=middle;fontSize=14;fontStyle=1;fontColor=#1e3a8a;",
    )

    lifelines1 = [
        ("Nhân viên Tiếp nhận\n(React PaymentPage)", 50),
        ("PaymentsController\n(NestJS API)", 340),
        ("PaymentsService &\nMomo/VnpayGateway", 650),
        ("Cổng MoMo / VNPay\n(Sandbox)", 970),
        ("SQL Server\n(Prisma ORM)", 1280),
    ]
    for label, x in lifelines1:
        b1.add_vertex(label, x, 75, 200, 48, "rounded=1;whiteSpace=wrap;html=1;fillColor=#f1f5f9;strokeColor=#475569;fontStyle=1;fontSize=11;fontColor=#0f172a;")
        b1.add_free_edge(x + 100, 123, x + 100, 900, "", "endArrow=none;dashed=1;html=1;strokeColor=#64748b;")

    sync = "html=1;verticalAlign=bottom;endArrow=block;rounded=0;fontSize=10;strokeColor=#1e293b;fontColor=#0f172a;"
    ret = "html=1;verticalAlign=bottom;endArrow=open;dashed=1;endSize=8;rounded=0;fontSize=10;strokeColor=#475569;fontColor=#0f172a;"

    b1.add_free_edge(150, 175, 440, 175, "1. POST /api/payments/momo {intakeCode, amount}", sync)
    b1.add_free_edge(440, 215, 750, 215, "2. createMomoPayment() + createMomoRequestSignature(HMAC-SHA256)", sync)
    b1.add_free_edge(750, 255, 1070, 255, "3. POST /v2/gateway/api/create {params, signature}", sync)
    b1.add_free_edge(1070, 295, 750, 295, "4. Trả về {payUrl, orderId, resultCode: 0}", ret)
    b1.add_free_edge(750, 335, 1380, 335, "5. Lưu Payment (status: PENDING, orderId)", sync)
    b1.add_free_edge(750, 375, 150, 375, "6. Trả về {payUrl, orderId} -> lưu payUrl & chuyển hướng", ret)

    b1.add_vertex(
        "opt [Người dùng đóng nhầm tab thanh toán khi đang PENDING]",
        100, 415, 1020, 105,
        "shape=umlFrame;whiteSpace=wrap;html=1;width=360;height=26;align=left;verticalAlign=top;fillColor=none;strokeColor=#d97706;fontStyle=1;fontSize=10;fontColor=#92400e;",
    )
    b1.add_free_edge(150, 465, 1070, 465, "7. Bấm Mở lại màn hình thanh toán MoMo -> redirect(savedPayUrl)", sync)
    b1.add_free_edge(1070, 500, 150, 500, "8. Mở lại đúng cổng thanh toán MoMo/VNPay", ret)

    b1.add_free_edge(1070, 565, 440, 565, "9. Callback Return/IPN {orderId, resultCode: 0, signature}", sync)
    b1.add_free_edge(440, 605, 750, 605, "10. verifyMomoResultSignature(timingSafeEqual)", sync)
    b1.add_free_edge(750, 645, 1380, 645, "11. Cập nhật Payment -> PAID & Intake -> PAID", sync)
    b1.add_free_edge(440, 685, 150, 685, "12. Redirect về /reception/payment?momo=success&orderId=...", ret)
    b1.add_free_edge(150, 735, 440, 735, "13. POST /api/reception/queue/issue {intakeId, roomId}", sync)
    b1.add_free_edge(440, 775, 1380, 775, "14. Transaction Serializable: Tăng RoomQueueCounter & tạo QueueTicket", sync)
    b1.add_free_edge(1380, 825, 150, 825, "15. Trả về STT (VD: 0001) & In phiếu tiếp nhận PDF", ret)

    # Tab 2
    b2 = DrawioBuilder(page_width=1550, page_height=960)
    b2.add_vertex(
        "BIỂU ĐỒ TUẦN TỰ 2: KHÁM LÂM SÀNG, XUẤT KHO FEFO, OUTBOX KẾ TOÁN & THƯỞNG DỊCH VỤ 2%",
        30, 15, 1490, 40,
        "rounded=1;whiteSpace=wrap;html=1;strokeColor=#3b82f6;fillColor=#dbeafe;align=center;verticalAlign=middle;fontSize=14;fontStyle=1;fontColor=#1e3a8a;",
    )

    lifelines2 = [
        ("Bác sĩ điều trị\n(React DoctorUI)", 50),
        ("DoctorService\n(NestJS)", 340),
        ("WarehouseDomain\n(FEFO / FIFO)", 650),
        ("AccountingOutbox &\nPersonnelService", 970),
        ("SQL Server\n(Prisma Transaction)", 1280),
    ]
    for label, x in lifelines2:
        b2.add_vertex(label, x, 75, 200, 48, "rounded=1;whiteSpace=wrap;html=1;fillColor=#f1f5f9;strokeColor=#475569;fontStyle=1;fontSize=11;fontColor=#0f172a;")
        b2.add_free_edge(x + 100, 123, x + 100, 900, "", "endArrow=none;dashed=1;html=1;strokeColor=#64748b;")

    b2.add_free_edge(150, 175, 440, 175, "1. POST /api/doctor/queue/call-next", sync)
    b2.add_free_edge(440, 215, 1380, 215, "2. Khóa lượt nhỏ nhất -> tạo DoctorExamination (IN_PROGRESS)", sync)
    b2.add_free_edge(150, 265, 440, 265, "3. POST /api/doctor/examinations/:id/supplies {items}", sync)
    b2.add_free_edge(440, 305, 750, 305, "4. allocateStock(batches, qty, allowExpired=false) [FEFO->FIFO]", sync)
    b2.add_free_edge(750, 345, 1380, 345, "5. Tạo SupplyReservation giữ chỗ vật tư theo lô", sync)
    b2.add_free_edge(150, 395, 440, 395, "6. POST /api/doctor/examinations/:id/result (3 mục lâm sàng)", sync)
    b2.add_free_edge(150, 445, 440, 445, "7. POST /api/doctor/examinations/:id/complete", sync)

    b2.add_vertex(
        "alt [Kiểm tra điều kiện hoàn thành]",
        100, 485, 1320, 115,
        "shape=umlFrame;whiteSpace=wrap;html=1;width=260;height=26;align=left;verticalAlign=top;fillColor=none;strokeColor=#dc2626;fontStyle=1;fontSize=10;fontColor=#991b1b;",
    )
    b2.add_free_edge(440, 535, 150, 535, "[Thiếu 1 trong 3 mục kết quả] 400 BadRequestException (Chặn ghi sổ)", ret)
    b2.add_free_edge(440, 580, 750, 580, "[Đủ kết quả] Trừ tồn kho thực tế & tạo phiếu XVT + StockLedgerEntry", sync)

    b2.add_free_edge(440, 645, 1070, 645, "8. Ghi AccountingOutbox (Doanh thu DV + Giá vốn VTYT)", sync)
    b2.add_free_edge(1070, 695, 1380, 695, "9. Xử lý Outbox -> Tạo AccountingEntry (Bút toán kép Nợ/Có)", sync)
    b2.add_free_edge(440, 745, 1070, 745, "10. Tính thưởng 2% Bác sĩ & 2% Tiếp nhận (ServiceIncentive)", sync)
    b2.add_free_edge(1070, 795, 1380, 795, "11. Cập nhật DoctorExamination -> COMPLETED & QueueTicket -> DONE", sync)
    b2.add_free_edge(440, 845, 150, 845, "12. 200 OK {status: COMPLETED, revenue, materialCost}", ret)

    save_mxfile(
        os.path.join(OUT_DIR, "2.3.2.3_Sequence_Diagram.drawio"),
        [
            b1.to_diagram_xml("seq-pay", "1. Thanh toán MoMo-VNPay & Cấp STT"),
            b2.to_diagram_xml("seq-exam", "2. Khám bệnh, Kho FEFO & Outbox ERP"),
        ],
    )


if __name__ == "__main__":
    build_class_diagram()
    build_use_case_diagram()
    build_activity_diagram()
    build_sequence_diagram()
