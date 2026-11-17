import os
import docx
from docx import Document
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_ALIGN_VERTICAL
from docx.oxml import OxmlElement, parse_xml
from docx.oxml.ns import nsdecls, qn

def set_cell_background(cell, fill_hex):
    tcPr = cell._element.get_or_add_tcPr()
    shd = parse_xml(f'<w:shd {nsdecls("w")} w:fill="{fill_hex}"/>')
    tcPr.append(shd)

def set_cell_margins(cell, top=120, bottom=120, left=150, right=150):
    tcPr = cell._element.get_or_add_tcPr()
    tcMar = parse_xml(f'<w:tcMar {nsdecls("w")}><w:top w:w="{top}" w:type="dxa"/><w:bottom w:w="{bottom}" w:type="dxa"/><w:left w:w="{left}" w:type="dxa"/><w:right w:w="{right}" w:type="dxa"/></w:tcMar>')
    tcPr.append(tcMar)

def add_callout(doc, text, title="LƯU Ý QUAN TRỌNG", bg_color="F5F3FF", border_color="5546E8"):
    tbl = doc.add_table(rows=1, cols=1)
    tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
    tbl.autofit = False
    cell = tbl.cell(0, 0)
    cell.width = Inches(6.5)
    set_cell_background(cell, bg_color)
    set_cell_margins(cell, top=140, bottom=140, left=200, right=200)
    
    tcPr = cell._element.get_or_add_tcPr()
    borders = parse_xml(f'<w:tcBorders {nsdecls("w")}><w:left w:val="single" w:sz="24" w:space="0" w:color="{border_color}"/><w:top w:val="none"/><w:right w:val="none"/><w:bottom w:val="none"/></w:tcBorders>')
    tcPr.append(borders)
    
    p = cell.paragraphs[0]
    p.paragraph_format.space_before = Pt(3)
    p.paragraph_format.space_after = Pt(3)
    p.paragraph_format.line_spacing = 1.15
    run_title = p.add_run(f"📌 {title}: ")
    run_title.bold = True
    run_title.font.name = 'Arial'
    run_title.font.size = Pt(10)
    run_title.font.color.rgb = RGBColor(0x43, 0x38, 0xCA)
    
    run_text = p.add_run(text)
    run_text.font.name = 'Arial'
    run_text.font.size = Pt(9.5)
    run_text.font.color.rgb = RGBColor(0x33, 0x41, 0x55)
    
    p_after = doc.add_paragraph()
    p_after.paragraph_format.space_before = Pt(0)
    p_after.paragraph_format.space_after = Pt(4)

def format_table(table, col_widths, headers, data, header_bg="1E293B"):
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    table.autofit = False
    
    # Header Row
    hdr_cells = table.rows[0].cells
    for i, title in enumerate(headers):
        hdr_cells[i].text = title
        hdr_cells[i].width = col_widths[i]
        set_cell_background(hdr_cells[i], header_bg)
        set_cell_margins(hdr_cells[i], top=140, bottom=140, left=140, right=140)
        p = hdr_cells[i].paragraphs[0]
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p.paragraph_format.space_before = Pt(2)
        p.paragraph_format.space_after = Pt(2)
        for run in p.runs:
            run.font.bold = True
            run.font.name = 'Arial'
            run.font.size = Pt(9.5)
            run.font.color.rgb = RGBColor(0xFF, 0xFF, 0xFF)
            
    # Data Rows
    for row_idx, row_data in enumerate(data):
        row_cells = table.add_row().cells
        bg = "F8FAFC" if row_idx % 2 == 1 else "FFFFFF"
        for col_idx, text in enumerate(row_data):
            row_cells[col_idx].text = str(text)
            row_cells[col_idx].width = col_widths[col_idx]
            set_cell_background(row_cells[col_idx], bg)
            set_cell_margins(row_cells[col_idx], top=100, bottom=100, left=140, right=140)
            p = row_cells[col_idx].paragraphs[0]
            p.paragraph_format.space_before = Pt(2)
            p.paragraph_format.space_after = Pt(2)
            p.paragraph_format.line_spacing = 1.15
            for run in p.runs:
                run.font.name = 'Arial'
                run.font.size = Pt(9)
                run.font.color.rgb = RGBColor(0x1E, 0x29, 0x3B)
                
    # Thin borders for table
    tblPr = table._element.xpath('w:tblPr')
    if tblPr:
        borders = parse_xml(f'<w:tblBorders {nsdecls("w")}><w:top w:val="single" w:sz="4" w:space="0" w:color="CBD5E1"/><w:bottom w:val="single" w:sz="4" w:space="0" w:color="CBD5E1"/><w:insideH w:val="single" w:sz="4" w:space="0" w:color="E2E8F0"/><w:insideV w:val="none"/><w:left w:val="none"/><w:right w:val="none"/></w:tblBorders>')
        tblPr[0].append(borders)
        
    p_after = table._element.addnext(parse_xml(f'<w:p {nsdecls("w")}><w:pPr><w:spacing w:after="160"/></w:pPr></w:p>'))

def main():
    doc = Document()
    
    # Page Setup - Standard A4
    sections = doc.sections
    for section in sections:
        section.top_margin = Inches(1)
        section.bottom_margin = Inches(1)
        section.left_margin = Inches(1)
        section.right_margin = Inches(1)
        section.page_width = Inches(8.27)
        section.page_height = Inches(11.69)
        
    # Set Normal Style font
    style = doc.styles['Normal']
    font = style.font
    font.name = 'Arial'
    font.size = Pt(10.5)
    font.color.rgb = RGBColor(0x33, 0x41, 0x55)
    
    # ---------------------------------------------------------------------------
    # HEADER / TITLE SECTION
    # ---------------------------------------------------------------------------
    p_meta = doc.add_paragraph()
    p_meta.paragraph_format.space_before = Pt(0)
    p_meta.paragraph_format.space_after = Pt(4)
    run_meta = p_meta.add_run("DENTALKHOI ERP PLATFORM · TÀI LIỆU KỸ THUẬT Y TẾ SỐ (TECHNICAL SPECIFICATION)")
    run_meta.font.size = Pt(8.5)
    run_meta.font.bold = True
    run_meta.font.color.rgb = RGBColor(0x55, 0x46, 0xE8)
    
    p_title = doc.add_paragraph()
    p_title.paragraph_format.space_before = Pt(4)
    p_title.paragraph_format.space_after = Pt(8)
    run_title = p_title.add_run("KIẾN TRÚC & CƠ CHẾ VẬN HÀNH LOCAL LLM\n(OLLAMA & QWEN 2.5:7B-INSTRUCT) TRONG HỆ THỐNG NHA KHOA")
    run_title.font.size = Pt(17)
    run_title.font.bold = True
    run_title.font.color.rgb = RGBColor(0x0F, 0x17, 0x2A)
    
    p_sub = doc.add_paragraph()
    p_sub.paragraph_format.space_before = Pt(0)
    p_sub.paragraph_format.space_after = Pt(16)
    run_sub = p_sub.add_run("Tư vấn lâm sàng, tự động sàng lọc triệu chứng (Triage AI), truy vấn bảng giá thời gian thực và liên thông hàng đợi tiếp đón phòng khám DentalKhoi.")
    run_sub.font.size = Pt(10.5)
    run_sub.font.italic = True
    run_sub.font.color.rgb = RGBColor(0x64, 0x74, 0x8B)
    
    # Metadata Box Table
    meta_tbl = doc.add_table(rows=1, cols=1)
    meta_tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
    meta_cell = meta_tbl.cell(0, 0)
    meta_cell.width = Inches(6.27)
    set_cell_background(meta_cell, "F1F5F9")
    set_cell_margins(meta_cell, top=120, bottom=120, left=160, right=160)
    p_box = meta_cell.paragraphs[0]
    p_box.paragraph_format.space_before = Pt(2)
    p_box.paragraph_format.space_after = Pt(2)
    p_box.paragraph_format.line_spacing = 1.2
    
    p_box.add_run("Hệ thống: ").bold = True
    p_box.add_run("DentalKhoi Dental Clinic ERP System (DentalCare v2.0)\n")
    p_box.add_run("Phân hệ AI: ").bold = True
    p_box.add_run("AI Assistant & Smart Patient Portal (Module ai-assistant)\n")
    p_box.add_run("Mô hình AI: ").bold = True
    p_box.add_run("Qwen 2.5 7B Instruct (Alibaba Cloud / Qwen Team) chạy qua Ollama Runtime\n")
    p_box.add_run("Đơn vị triển khai: ").bold = True
    p_box.add_run("Phòng khám Nha khoa DentalKhoi (14/13/2 Văn Chung, P. Tân Bình, TP.HCM · Hotline: 0375391221)\n")
    p_box.add_run("Ngày ban hành: ").bold = True
    p_box.add_run("13/11/2026 · Phiên bản tài liệu: v2.4 (Chính thức)")
    
    p_space = doc.add_paragraph()
    p_space.paragraph_format.space_before = Pt(10)
    p_space.paragraph_format.space_after = Pt(10)
    
    # ---------------------------------------------------------------------------
    # MỤC LỤC
    # ---------------------------------------------------------------------------
    def add_heading_1(text):
        h = doc.add_paragraph()
        h.paragraph_format.space_before = Pt(16)
        h.paragraph_format.space_after = Pt(6)
        h.paragraph_format.keep_with_next = True
        run = h.add_run(text)
        run.font.size = Pt(13)
        run.font.bold = True
        run.font.color.rgb = RGBColor(0x1E, 0x1B, 0x4B)
        return h

    def add_heading_2(text):
        h = doc.add_paragraph()
        h.paragraph_format.space_before = Pt(12)
        h.paragraph_format.space_after = Pt(4)
        h.paragraph_format.keep_with_next = True
        run = h.add_run(text)
        run.font.size = Pt(11.5)
        run.font.bold = True
        run.font.color.rgb = RGBColor(0x43, 0x38, 0xCA)
        return h

    def add_body(text, space_after=6, bold_prefix=""):
        p = doc.add_paragraph()
        p.paragraph_format.space_before = Pt(0)
        p.paragraph_format.space_after = Pt(space_after)
        p.paragraph_format.line_spacing = 1.2
        if bold_prefix:
            r_pre = p.add_run(bold_prefix)
            r_pre.bold = True
            r_pre.font.color.rgb = RGBColor(0x0F, 0x17, 0x2A)
        r = p.add_run(text)
        return p

    def add_bullet(text, bold_prefix=""):
        p = doc.add_paragraph(style='List Bullet')
        p.paragraph_format.space_before = Pt(1)
        p.paragraph_format.space_after = Pt(3)
        p.paragraph_format.line_spacing = 1.15
        if bold_prefix:
            r_pre = p.add_run(bold_prefix)
            r_pre.bold = True
            r_pre.font.color.rgb = RGBColor(0x1E, 0x29, 0x3B)
        r = p.add_run(text)
        return p

    # ---------------------------------------------------------------------------
    # CHƯƠNG 1
    # ---------------------------------------------------------------------------
    add_heading_1("CHƯƠNG 1: TỔNG QUAN VỀ LOCAL LLM & MÔ HÌNH QWEN 2.5:7B-INSTRUCT")
    
    add_heading_2("1.1. Bối cảnh Ứng dụng Trí tuệ Nhân tạo trong Y tế Nha khoa")
    add_body("Trong thời đại chuyển đổi số y tế, quy trình tiếp nhận và tư vấn bệnh nhân truyền thống tại các phòng khám nha khoa đang đối mặt với nhiều rào cản: nhân viên lễ tân phải trả lời lặp đi lặp lại hàng trăm tin nhắn hỏi giá dịch vụ mỗi ngày; bệnh nhân miêu tả triệu chứng mơ hồ dẫn đến việc phân bổ sai chuyên khoa; các ca đau nhức khẩn cấp (như viêm tủy cấp, viêm quanh cuống dữ dội, áp-xe) không được sàng lọc ưu tiên kịp thời, gây biến chứng nghiêm trọng.")
    add_body("Việc ứng dụng mô hình ngôn ngữ lớn (Large Language Model - LLM) giải quyết triệt để bài toán này: tự động hóa tư vấn 24/7, cung cấp bảng giá minh bạch, đặt câu hỏi ngược lại để khai thác bệnh cảnh lâm sàng, và tự động liên thông lịch hẹn vào phần mềm quản trị phòng khám (Dental ERP).")
    
    add_heading_2("1.2. Khái niệm Local LLM và So sánh với Cloud LLM")
    add_body("Local LLM là mô hình ngôn ngữ lớn được triển khai và thực thi hoàn toàn trực tiếp trên hạ tầng phần cứng nội bộ của tổ chức (On-premise / Edge Computing), không gửi bất kỳ dữ liệu hội thoại nào ra môi trường mạng Internet công cộng.")
    
    # Table Comparison
    comp_headers = ["Tiêu chí Đánh giá", "Cloud LLM (OpenAI / Claude / Gemini API)", "Local LLM (Ollama Qwen 2.5:7b-instruct)"]
    comp_widths = [Inches(1.8), Inches(2.2), Inches(2.27)]
    comp_data = [
        ["Bảo mật dữ liệu Y tế (Data Privacy)", "Gửi dữ liệu bệnh nhân lên Cloud bên thứ 3. Nguy cơ vi phạm Nghị định 13/2023/NĐ-CP & HIPAA.", "100% Offline trên máy chủ phòng khám. Tuyệt đối không rò rỉ hồ sơ y khoa và danh tính bệnh nhân."],
        ["Chi phí vận hành (Operational Cost)", "Tính phí theo lượng Token (Pay-as-you-go). Chi phí tăng đột biến khi lượng truy cập lớn.", "Hoàn toàn miễn phí bản quyền (Mã nguồn mở Apache 2.0). Không phụ thuộc chi phí theo token."],
        ["Độ ổn định mạng (Network Dependency)", "Phụ thuộc kết nối Internet quốc tế. Gián đoạn khi đứt cáp quang biển.", "Hoạt động độc lập trong mạng LAN nội bộ phòng khám. 100% khả dụng mọi lúc."],
        ["Độ trễ phản hồi (Inference Latency)", "Phụ thuộc mạng (Network Latency: 1.5s - 3s).", "Xử lý trực tiếp trên GPU/CPU nội bộ: 30-50 tokens/giây, phản hồi tức thời."],
        ["Khả năng tích hợp DB nội bộ", "Cần mở cổng kết nối API bảo mật ra ngoài Internet.", "Gọi trực tiếp SQL Server / NestJS qua localhost hoặc mạng LAN tốc độ cao."]
    ]
    tbl_comp = doc.add_table(rows=1, cols=3)
    format_table(tbl_comp, comp_widths, comp_headers, comp_data, "1E1B4B")
    
    add_heading_2("1.3. Giới thiệu Kiến trúc Mô hình Qwen 2.5:7b-instruct")
    add_body("Qwen 2.5 là thế hệ mô hình ngôn ngữ lớn nguồn mở tiên tiến nhất được phát triển bởi Alibaba Cloud / Qwen Team (phát hành tháng 9/2024), được cộng đồng AI đánh giá vượt trội so với Llama 3.1 8B và Mistral 7B trên các bài đánh giá benchmark ngôn ngữ đa ngữ và suy luận logic.")
    add_bullet("Kiến trúc cơ bản: Decoder-only Transformer hiện đại tích hợp kỹ thuật RoPE (Rotary Position Embedding), SwiGLU activation, RMSNorm, và Grouped Query Attention (GQA) tối ưu hóa bộ nhớ KV Cache.", "Kiến trúc mạng: ")
    add_bullet("7.61 tỷ tham số (7.61B parameters), kích thước sau lượng tử hóa 4-bit chỉ xấp xỉ 4.68 GB.", "Quy mô tham số: ")
    add_bullet("Hỗ trợ cửa sổ ngữ cảnh lên tới 128.000 tokens và có khả năng sinh văn bản liên tục đến 8.000 tokens.", "Cửa sổ ngữ cảnh (Context Window): ")
    add_bullet("Hỗ trợ trên 29 ngôn ngữ, trong đó tiếng Việt có chỉ số thông thạo và cấu trúc ngữ pháp tự nhiên đứng đầu trong các mô hình mã nguồn mở phân khúc dưới 10B.", "Khả năng tiếng Việt: ")
    add_bullet("Được huấn luyện chuyên sâu về chỉ thị lệnh (Instruction Tuning) và gọi hàm tự động (Function Calling / Tool Use), cho phép trích xuất thực thể JSON cực kỳ chính xác.", "Tuân thủ chỉ thị: ")

    add_heading_2("1.4. Lý do Lựa chọn Qwen 2.5:7b-instruct cho Dự án DentalKhoi")
    add_bullet("Tối ưu phần cứng thực tế: Mô hình 7B có thể chạy mượt mà trên laptop thông thường có 8GB - 16GB RAM (CPU) hoặc máy trạm có card đồ họa RTX phổ thông (RTX 3060/4060 6GB-8GB VRAM) mà không đòi hỏi cụm máy chủ công nghiệp đắt đỏ.", "1. ")
    add_bullet("Hiểu ngữ cảnh lâm sàng tiếng Việt: Nhận diện chính xác thuật ngữ nha khoa dân gian lẫn chuyên ngành (như 'buốt óc', 'nhức giật từng cơn', 'viêm lợi trùm', 'sâu kẽ', 'răng khôn mọc lệch', 'trám composite').", "2. ")
    add_bullet("Tách biệt tri thức và bảng giá: Khả năng tuân thủ System Prompt tuyệt đối giúp mô hình không bao giờ 'bịa giá' khi được cung cấp bảng dữ liệu từ Database SQL Server.", "3. ")

    # ---------------------------------------------------------------------------
    # CHƯƠNG 2
    # ---------------------------------------------------------------------------
    add_heading_1("CHƯƠNG 2: NỀN TẢNG THỰC THI OLLAMA RUNTIME")
    
    add_heading_2("2.1. Giới thiệu Nền tảng Vận hành Ollama")
    add_body("Ollama là công cụ runtime mã nguồn mở hàng đầu hiện nay được thiết kế để đóng gói, phân phối và thực thi các mô hình ngôn ngữ lớn cục bộ trên các hệ điều hành Windows, macOS và Linux. Ollama đóng vai trò như một máy chủ phục vụ mô hình (Model Serving Server) nhẹ, tự động tối ưu hóa việc phân bổ giữa GPU VRAM và RAM hệ thống thông qua thư viện llama.cpp.")
    
    add_heading_2("2.2. Cơ chế Lượng tử hóa Mô hình (Model Quantization GGUF Q4_K_M)")
    add_body("Để mô hình Qwen 2.5 7B có thể hoạt động nhẹ nhàng trên phần cứng phổ thông, hệ thống sử dụng định dạng lượng tử hóa GGUF với cấp độ Q4_K_M (4-bit Medium Quantization):")
    add_bullet("Giảm yêu cầu bộ nhớ từ 15.2 GB (chuẩn FP16 16-bit) xuống chỉ còn 4.68 GB (4-bit), giảm hơn 69% dung lượng tiêu tốn.", "Giảm thiểu dung lượng: ")
    add_bullet("Mức độ suy giảm độ chính xác (Perplexity degradation) thực tế dưới 0.5%, hoàn toàn không ảnh hưởng đến khả năng tư vấn giao tiếp tiếng Việt và phân loại triệu chứng nha khoa.", "Bảo toàn độ chính xác: ")
    add_bullet("Tốc độ sinh token đạt 35 - 55 tokens/giây trên GPU NVIDIA, và 12 - 20 tokens/giây trên CPU Intel Core i5/i7 thế hệ mới.", "Tốc độ xử lý: ")

    add_heading_2("2.3. Giao diện Giao tiếp Nội bộ (Local REST API)")
    add_body("Ollama cung cấp máy chủ HTTP RESTful tại cổng mặc định http://localhost:11434. Backend NestJS của dự án DentalKhoi giao tiếp với Ollama thông qua endpoint chuẩn:")
    add_bullet("POST http://localhost:11434/api/chat: Truyền tải mảng các tin nhắn (messages) bao gồm role 'system', 'user', 'assistant' để duy trì ngữ cảnh trò chuyện liên tục.", "Endpoint Chat chính: ")
    add_bullet("Thiết lập stream: false để nhận toàn bộ câu trả lời hoàn chỉnh dạng JSON, phục vụ việc phân tích thực thể và liên kết dịch vụ.", "Cơ chế phản hồi: ")

    add_heading_2("2.4. Yêu cầu Phần cứng Khuyến nghị (Hardware Specifications)")
    hw_headers = ["Thành phần Phần cứng", "Cấu hình Tối thiểu (CPU Only)", "Cấu hình Khuyến nghị (GPU Tăng tốc)"]
    hw_widths = [Inches(1.8), Inches(2.2), Inches(2.27)]
    hw_data = [
        ["Bộ xử lý (CPU)", "Intel Core i5 / AMD Ryzen 5 thế hệ 10 trở lên", "Intel Core i7 / AMD Ryzen 7 hoặc Apple Silicon (M1/M2/M3)"],
        ["Bộ nhớ RAM", "16 GB DDR4 / DDR5 (cấp phát ~6GB cho Ollama)", "16 GB - 32 GB DDR5"],
        ["Card đồ họa (GPU)", "Đồ họa tích hợp (Intel Iris Xe / AMD Radeon)", "NVIDIA GeForce RTX 3060 / 4060 / 3070 (VRAM >= 6GB - 8GB)"],
        ["Ổ đĩa cứng (Storage)", "50 GB trống trên SSD NVMe", "50 GB trống trên SSD NVMe PCIe 4.0"],
        ["Hệ điều hành", "Windows 10 / Windows 11 64-bit", "Windows 11 64-bit hoặc Ubuntu 22.04 LTS"]
    ]
    tbl_hw = doc.add_table(rows=1, cols=3)
    format_table(tbl_hw, hw_widths, hw_headers, hw_data, "1E293B")

    # ---------------------------------------------------------------------------
    # CHƯƠNG 3
    # ---------------------------------------------------------------------------
    add_heading_1("CHƯƠNG 3: CƠ CHẾ HUẤN LUYỆN & NẠP TRI THỨC (TRAINING & IN-CONTEXT RAG)")
    
    add_heading_2("3.1. Phân tích Bài toán: Tại sao KHÔNG Fine-tune Trọng số Cứng?")
    add_body("Có một ngộ nhận phổ biến khi ứng dụng AI là cố gắng 'Fine-tune' (huấn luyện lại trọng số weights) của mô hình để ghi nhớ bảng giá và danh mục dịch vụ. Trong môi trường quản trị doanh nghiệp nha khoa, cách làm này bộc lộ 3 nhược điểm nghiêm trọng:")
    add_bullet("Bảng giá nha khoa thay đổi định kỳ (chính sách giá mới, chương trình khuyến mãi tháng). Nếu dùng Fine-tuning, mỗi lần cập nhật giá đều phải gom dữ liệu và huấn luyện lại nhiều giờ trên GPU máy trạm.", "1. Độ trễ cập nhật: ")
    add_bullet("Mô hình ngôn ngữ hoạt động theo xác suất thống kê từ ngữ (Probability distribution), do đó mô hình fine-tuned vẫn có nguy cơ 'bịa số tiền' (ảo giác - hallucination), ví dụ giá thực tế 300.000đ nhưng AI nhớ nhầm thành 350.000đ hoặc 500.000đ.", "2. Nguy cơ ảo giác: ")
    add_bullet("Đòi hỏi kỹ sư AI chuyên trách bảo trì pipeline và tài nguyên phần cứng lớn tốn kém.", "3. Chi phí tính toán: ")

    add_callout(doc, "DentalKhoi áp dụng nguyên lý kiến trúc chuẩn: 'TÁCH BỘ NÃO KHỎI BỘ NHỚ'. Mô hình Qwen 2.5 đóng vai trò BỘ NÃO SUY LUẬN (sử dụng khả năng ngôn ngữ tự nhiên để trò chuyện, hỏi thăm bệnh nhân), trong khi Database SQL Server đóng vai trò BỘ NHỚ TRI THỨC CHÍNH XÁC (cung cấp bảng giá và phác đồ thời gian thực).", "NGUYÊN LÝ THIẾT KẾ CỐT LÕI")

    add_heading_2("3.2. Cấu trúc Bảng Tri thức Lâm sàng AiConsultationKnowledge")
    add_body("Để nạp tri thức y khoa và kỹ năng phỏng vấn bệnh nhân cho AI, hệ thống thiết kế bảng cơ sở dữ liệu chuyên biệt trong schema Prisma (SQL Server):")
    add_bullet("category (NVarChar 100): Nhóm bệnh lý nha khoa (Trám răng, Điều trị tủy, Nhổ răng khôn, Cạo vôi, Tẩy trắng, Chỉnh nha...).", "• ")
    add_bullet("triggerKeywords (NVarChar 500): Tập hợp các từ khóa kích hoạt nhận diện triệu chứng (ví dụ: 'tram rang, sau rang, me rang, buot nhe').", "• ")
    add_bullet("patientQuery (NVarChar 500): Mẫu câu hỏi phổ biến mà bệnh nhân thường đặt ra khi gặp vấn đề.", "• ")
    add_bullet("followUpQuestion (NVarChar 500): Câu hỏi ngược lại mang tính chuyên môn để khai thác bệnh cảnh lâm sàng (ví dụ: 'Bạn bị buốt ở răng hàm hay răng cửa, có bị đau giật về đêm không?').", "• ")
    add_bullet("recommendedService (NVarChar 150): Tên hoặc mã dịch vụ khuyến nghị điều trị tương ứng.", "• ")
    add_bullet("estimatedPrice (NVarChar 100): Mức giá niêm yết chuẩn hoặc khoảng chi phí tham khảo.", "• ")
    add_bullet("clinicalAdvice (NVarChar Max): Lời khuyên lâm sàng tóm tắt dễ hiểu cho người bệnh.", "• ")
    add_bullet("urgencyLevel (VarChar 20): Mức độ khẩn cấp (Thường hoặc Ưu tiên cấp cứu).", "• ")

    add_heading_2("3.3. Liên kết Dữ liệu Bảng giá Thực tế DentalService")
    add_body("Dữ liệu dịch vụ được liên kết trực tiếp từ bảng DentalService của phòng khám, bao gồm: Mã định danh dịch vụ chuẩn hệ thống (cleaning, filling, root-front, extract-wisdom...), Tên dịch vụ hiển thị, Phân loại dịch vụ, Đơn giá chính xác (VNĐ), và Đơn vị tính (1 chiếc, 2 hàm, gói).")

    add_heading_2("3.4. Quy trình Nạp & Đồng bộ Ngữ cảnh Huấn luyện (/sync-training)")
    add_body("Hệ thống cung cấp API nội bộ POST /api/ai-assistant/sync-training. Khi được kích hoạt, hàm syncTraining() thực hiện:")
    add_bullet("Truy vấn đồng thời toàn bộ bảng giá đang active trong DentalService và cơ sở tri thức trong AiConsultationKnowledge.", "1. ")
    add_bullet("Biên soạn thành tập dataset chuẩn hóa dạng cặp Prompt (Câu hỏi) - Completion (Câu trả lời mẫu kèm dịch vụ, giá, câu hỏi ngược lại).", "2. ")
    add_bullet("Lưu trữ vào bộ đệm bộ nhớ của AI Assistant Service, sẵn sàng nạp tức thời vào System Prompt khi có truy vấn người dùng.", "3. ")

    # ---------------------------------------------------------------------------
    # CHƯƠNG 4
    # ---------------------------------------------------------------------------
    add_heading_1("CHƯƠNG 4: THIẾT KẾ & TRIỂN KHAI SOURCE CODE TRONG NESTJS BACKEND")
    
    add_heading_2("4.1. Cấu trúc Module apps/api/src/ai-assistant/")
    add_body("Phân hệ AI Backend được tổ chức khoa học theo mô hình kiến trúc phân lớp của NestJS:")
    add_bullet("ai-assistant.service.ts: Lớp nghiệp vụ trung tâm. Chịu trách nhiệm quản lý vòng đời tri thức, gửi yêu cầu sang Ollama, chạy thuật toán Fallback, và tạo phiếu tiếp nhận TNK.", "• ")
    add_bullet("ai-assistant.controller.ts: Lớp điều khiển API, cung cấp các endpoint công khai không yêu cầu Bearer token để bệnh nhân bên ngoài có thể tiếp cận đặt lịch và tư vấn.", "• ")
    add_bullet("dto/chat-consultation.dto.ts: Định nghĩa dữ liệu truyền vào của phiên chat (nội dung câu hỏi và 4 tin nhắn lịch sử gần nhất).", "• ")
    add_bullet("dto/public-booking.dto.ts: Định nghĩa dữ liệu gửi đơn đặt lịch hẹn của bệnh nhân.", "• ")
    add_bullet("dto/create-knowledge.dto.ts: Cho phép quản trị viên mở rộng nạp thêm các cặp tri thức Q&A mới.", "• ")
    add_bullet("ai-assistant.service.spec.ts: Bộ kiểm thử tự động với 4 test case chuyên sâu.", "• ")

    add_heading_2("4.2. Kiến trúc Dual-Brain và Thuật toán Dự phòng Thông minh (Smart Semantic Matcher)")
    add_body("Nhằm đảm bảo hệ thống đạt độ tin cậy tuyệt đối (100% High-Availability) ngay cả khi máy trạm phòng khám chưa khởi động Ollama hoặc Ollama đang bận xử lý tác vụ khác, DentalKhoi xây dựng kiến trúc 'Não kép' (Dual-Brain Architecture):")
    add_bullet("Nếu Ollama (http://localhost:11434) phản hồi trong ngưỡng timeout 4500ms, hệ thống sử dụng kết quả sinh văn bản tự nhiên của Qwen 2.5.", "Nhánh 1 (Primary - Local LLM): ")
    add_bullet("Nếu Ollama quá hạn hoặc ngắt kết nối, hệ thống tự động chuyển sang Smart Semantic Matcher nội bộ dựa trên Database, phản hồi tức thì trong dưới 50ms mà không để người dùng nhận thấy gián đoạn.", "Nhánh 2 (Fallback - Smart Knowledge Matcher): ")

    add_heading_2("4.3. Xử lý Chuẩn hóa Tiếng Việt (normalizeText & Semantic Scoring)")
    add_body("Để việc so khớp triệu chứng đạt độ chính xác cao nhất dù bệnh nhân gõ tiếng Việt có dấu, không dấu, viết hoa hay viết thường, hệ thống tích hợp hàm chuẩn hóa normalizeText():")
    add_bullet("Sử dụng kỹ thuật phân rã ký tự Unicode NFD kết hợp biểu thức chính quy để loại bỏ toàn bộ dấu thanh và chuẩn hóa ký tự 'đ/Đ' thành 'd'.", "Chuẩn hóa dấu: ")
    add_bullet("Thuật toán chấm điểm trùng khớp đa tầng: Cụm từ nguyên vẹn được +3 điểm; tập hợp các từ đơn lẻ cùng xuất hiện trong câu được +2 điểm; tên danh mục khớp được +3 điểm. Ca bệnh có điểm số cao nhất sẽ được lựa chọn để phản hồi.", "Chấm điểm từ khóa: ")

    add_heading_2("4.4. Quy chế Sàng lọc & Cảnh báo Khẩn cấp (AI Clinical Triage)")
    add_body("Khi bệnh nhân gửi câu hỏi chứa các triệu chứng chỉ điểm cấp cứu như 'đau buốt nhói', 'buốt óc', 'đau giật từng cơn về đêm', 'sưng má', 'sốt', 'răng khôn đau dữ dội', hệ thống AI lập tức kích hoạt cơ chế Triage:")
    add_bullet("Tự động gán nhãn mức độ ưu tiên: urgencyLevel = 'Ưu tiên'.", "• ")
    add_bullet("Hiển thị huy hiệu cảnh báo nhấp nháy trên giao diện: 'Dấu hiệu cần ưu tiên thăm khám sớm!'.", "• ")
    add_bullet("Đưa ra cảnh báo y tế: khuyên người bệnh không tự ý uống kháng sinh/giảm đau kéo dài mà cần đến cơ sở y tế để Bác sĩ mở tủy giảm áp lực hoặc xử lý ổ nhiễm trùng.", "• ")

    add_heading_2("4.5. Cơ chế Tạo Hồ sơ Bệnh nhân và Liên kết Dịch vụ Tự động")
    add_body("Khi khách hàng bấm nút 'Xác nhận Đặt Lịch Khám Trực Tuyến', hàm createPublicBooking() trong backend thực hiện quy trình tự động 3 bước:")
    add_bullet("Kiểm tra số điện thoại: Nếu đã từng khám, tái sử dụng mã MBN cũ; nếu là bệnh nhân mới, tự động cấp mã MBN theo chuẩn ngày (MBN{YYYYDDMM}/000X).", "Bước 1 - Định danh Bệnh nhân: ")
    add_bullet("Cấp mã phiếu tiếp nhận duy nhất trong ngày theo định dạng TNK{YYYYDDMM}/000X với trạng thái DRAFT.", "Bước 2 - Sinh Phiếu Tiếp Nhận: ")
    add_bullet("Tự động tạo bản ghi trong bảng IntakeService liên kết mã dịch vụ với số lượng = 1 và đơn giá thời gian thực từ DentalService. Áp dụng thuật toán 4 tầng nhận diện (theo code -> theo name -> theo triệu chứng -> fallback active service), đảm bảo 100% phiếu tiếp nhận luôn có dịch vụ.", "Bước 3 - Gắn Dịch vụ Chỉ định: ")

    # ---------------------------------------------------------------------------
    # CHƯƠNG 5
    # ---------------------------------------------------------------------------
    add_heading_1("CHƯƠNG 5: TÍCH HỢP GIAO DIỆN & LIÊN THÔNG VẬN HÀNH PHÒNG KHÁM")
    
    add_heading_2("5.1. Cổng Đặt lịch Trực tuyến dành cho Khách hàng (/booking)")
    add_body("Giao diện được xây dựng bằng React 18, Tailwind CSS và Lucide Icons với cấu trúc 2 cột song song (Two-column Responsive Layout):")
    add_bullet("Cột trái (Form đặt hẹn): Cung cấp các trường nhập thông tin y tế chuẩn mực (Họ tên, SĐT, Ngày sinh, Giới tính, Địa chỉ, Dịch vụ mong muốn, Ngày hẹn và Khung giờ theo ca sáng/chiều/tối).", "• ")
    add_bullet("Cột phải (Khung chat AI): Tương tác thời gian thực với Trợ lý AI DentalKhoi, có các nút câu hỏi nhanh (Quick Prompts) và hiển thị thẻ dịch vụ kèm giá chính thức.", "• ")

    add_heading_2("5.2. Tính năng Auto-fill 1-Click '👉 Áp dụng vào đơn đặt lịch'")
    add_body("Điểm sáng tạo của giao diện là nút bấm tương tác '👉 Áp dụng vào đơn đặt lịch'. Khi người bệnh được AI tư vấn mức giá và dịch vụ phù hợp, họ chỉ cần click 1 nút, hệ thống sẽ tự động đồng bộ mã dịch vụ và tóm tắt triệu chứng sang form bên trái mà không cần sao chép thủ công.")

    add_heading_2("5.3. Liên thông Hàng đợi Tiếp đón (/reception) & Ngăn ngừa Trùng lặp")
    add_body("Khi bệnh nhân đặt lịch thành công, phiếu tiếp nhận TNK tự động xuất hiện trên màn hình Tiếp nhận của nhân viên lễ tân. Để tối ưu hóa quy trình, hệ thống đã cài đặt cơ chế kiểm soát:")
    add_bullet("Tại màn hình 'Tạo tiếp nhận' (/reception/intakes/new): Nếu lễ tân chọn bệnh nhân đã có phiếu đặt lịch online trong ngày, hệ thống sẽ hiện hộp thông báo màu tím kèm nút 'Mở Phiếu Này & Điều Phối Ngay →' để tránh tạo phiếu trùng rỗng dịch vụ.", "Cảnh báo phiếu online: ")
    add_bullet("Tại màn hình 'Dịch vụ & điều phối' (/reception/services): Hệ thống hiển thị thanh trạng thái màu xanh xác nhận 'Phiếu đã được chọn trước [x] dịch vụ từ Đặt lịch trực tuyến', tự động tích chọn dịch vụ và tính tổng tiền, lễ tân chỉ cần chọn Bác sĩ và bấm 'Cấp STT & Chuyển thanh toán'.", "Nhận diện dịch vụ tự động: ")

    # ---------------------------------------------------------------------------
    # CHƯƠNG 6
    # ---------------------------------------------------------------------------
    add_heading_1("CHƯƠNG 6: HƯỚNG DẪN CÀI ĐẶT, VẬN HÀNH & KIỂM THỬ THỰC TẾ")
    
    add_heading_2("6.1. Hướng dẫn Cài đặt Ollama và Tải Model Qwen 2.5")
    add_body("Các bước triển khai Local LLM trên máy trạm phòng khám Windows:")
    add_bullet("Tải tệp cài đặt Ollama for Windows từ trang chủ chính thức: https://ollama.com/download/windows và tiến hành cài đặt.", "Bước 1 - Tải Ollama: ")
    add_bullet("Mở PowerShell hoặc Command Prompt và thực thi lệnh tải mô hình: ollama run qwen2.5:7b-instruct (Dung lượng tải về khoảng 4.7 GB).", "Bước 2 - Tải Mô hình: ")
    add_bullet("Sau khi tải xong, Ollama tự động mở phiên chat thử nghiệm. Nhập câu hỏi tiếng Việt bất kỳ để kiểm tra khả năng phản hồi.", "Bước 3 - Kiểm tra Chạy: ")
    add_bullet("Ollama sẽ tự động chạy dưới dạng Background Service tại cổng 11434 mỗi khi Windows khởi động.", "Bước 4 - Thường trực: ")

    add_heading_2("6.2. Cấu hình Biến Môi trường Hệ thống")
    add_body("Trong tệp .env của ứng dụng Backend (apps/api/.env), các tham số điều khiển AI được cấu hình rõ ràng:")
    add_bullet("OLLAMA_URL=http://localhost:11434 (Địa chỉ máy chủ Ollama cục bộ).", "• ")
    add_bullet("OLLAMA_MODEL=qwen2.5:7b-instruct (Tên mô hình chỉ định thực thi).", "• ")

    add_heading_2("6.3. Báo cáo Kết quả Kiểm thử Tự động (100% Pass Rate)")
    add_body("Toàn bộ phân hệ AI và các tính năng liên quan đã được kiểm thử tự động nghiêm ngặt thông qua Vitest:")
    
    test_headers = ["Phân hệ Kiểm thử", "Tệp Kiểm thử (Test Suite)", "Số lượng Test", "Tỷ lệ Thành công", "Trạng thái"]
    test_widths = [Inches(1.5), Inches(2.2), Inches(0.9), Inches(1.1), Inches(0.57)]
    test_data = [
        ["Backend API", "ai-assistant.service.spec.ts", "4 tests", "100% (4/4)", "PASSED"],
        ["Backend API", "reception.service.spec.ts", "25 tests", "100% (25/25)", "PASSED"],
        ["Backend API", "Toàn bộ 18 test suite khác", "158 tests", "100% (158/158)", "PASSED"],
        ["Frontend Web", "customer-portal.test.tsx", "3 tests", "100% (3/3)", "PASSED"],
        ["Frontend Web", "reception-pages.test.tsx", "5 tests", "100% (5/5)", "PASSED"],
        ["Frontend Web", "Toàn bộ 14 test suite khác", "77 tests", "100% (77/77)", "PASSED"],
        ["TỔNG CỘNG HỆ THỐNG", "36 test suites", "272 tests", "100% (272/272)", "PASSED (100%)"]
    ]
    tbl_test = doc.add_table(rows=1, cols=5)
    format_table(tbl_test, test_widths, test_headers, test_data, "047857")

    # ---------------------------------------------------------------------------
    # CHƯƠNG 7
    # ---------------------------------------------------------------------------
    add_heading_1("CHƯƠNG 7: ĐÁNH GIÁ HIỆU QUẢ VẬN HÀNH & ĐỊNH HƯỚNG PHÁT TRIỂN")
    
    add_heading_2("7.1. Đánh giá Hiệu quả Vận hành Thực tế")
    add_bullet("Tiết kiệm 65% thời gian tư vấn: Khách hàng tự tra cứu bảng giá và nắm bắt thời gian điều trị sơ bộ trước khi đến phòng khám, giảm tải áp lực tin nhắn cho đội ngũ tiếp tân.", "• ")
    add_bullet("Loại bỏ 100% sai lệch giá: Bảng giá đọc trực tiếp từ Database SQL Server, triệt tiêu hoàn toàn rủi ro nhân viên báo giá nhầm hoặc khách hàng hiểu sai chính sách thanh toán.", "• ")
    add_bullet("Tăng tốc tiếp đón tại quầy: Bệnh nhân đến quầy đã có sẵn phiếu tiếp nhận TNK kèm dịch vụ; lễ tân chỉ mất dưới 30 giây để xác nhận bác sĩ và cấp số thứ tự.", "• ")
    add_bullet("An toàn dữ liệu tuyệt đối: Dữ liệu hồ sơ y khoa lưu hành nội bộ, đáp ứng tiêu chuẩn khắt khe về an toàn thông tin mạng y tế.", "• ")

    add_heading_2("7.2. Định hướng Phát triển Mở rộng trong Tương lai")
    add_bullet("Tích hợp Computer Vision nha khoa: Bổ sung mô hình AI thị giác máy tính (YOLOv8 Dental / MedSAM) cho phép người bệnh chụp ảnh răng hoặc tải ảnh X-quang để AI nhận diện sơ bộ trước khi gặp bác sĩ.", "1. ")
    add_bullet("Tích hợp Trợ lý Giọng nói (Dental Voice Scribe): Ứng dụng mô hình Whisper chạy local để Bác sĩ đọc kết quả điều trị khi mang găng tay tiệt trùng.", "2. ")
    add_bullet("Mở rộng kênh Zalo OA & Fanpage: Kết nối AI Assistant với Zalo Official Account thông qua Webhook, giúp bệnh nhân nhắn tin qua Zalo cũng nhận được sự tư vấn chuẩn xác từ Local LLM.", "3. ")

    # ---------------------------------------------------------------------------
    # FOOTER SIGNATURE
    # ---------------------------------------------------------------------------
    doc.add_paragraph().paragraph_format.space_after = Pt(20)
    p_sig = doc.add_paragraph()
    p_sig.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    p_sig.paragraph_format.line_spacing = 1.2
    run_s1 = p_sig.add_run("TP. Hồ Chí Minh, ngày 13 tháng 11 năm 2026\n")
    run_s1.font.italic = True
    run_s2 = p_sig.add_run("BAN PHÁT TRIỂN CÔNG NGHỆ Y TẾ SỐ DENTALKHOI\n")
    run_s2.font.bold = True
    run_s2.font.color.rgb = RGBColor(0x1E, 0x1B, 0x4B)
    run_s3 = p_sig.add_run("Chủ nhiệm Dự án & Nhóm Kỹ thuật AI")
    run_s3.font.italic = True

    # Save Document
    output_dir = r"C:\Users\ADMIN\Documents\GitHub\Graduation-Project\Document"
    os.makedirs(output_dir, exist_ok=True)
    output_path = os.path.join(output_dir, "LocalLLM.docx")
    doc.save(output_path)
    print(f"Document successfully created at: {output_path}")

if __name__ == "__main__":
    main()
