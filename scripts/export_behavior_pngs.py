import html
import os
import subprocess
import xml.etree.ElementTree as ET

SRC = r"Process\DentalKhoi_Behavior_Diagrams.drawio"
CHROME = (
    r"C:\Program Files\Google\Chrome\Application\chrome.exe"
    if os.path.exists(r"C:\Program Files\Google\Chrome\Application\chrome.exe")
    else r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
)

DIAGRAM_FILES = {
    "d6": ("Activity_Diagram", "2.3.2.2.1_Activity_Tiep_Nhan_Khach_Hang.png"),
    "d7": ("Activity_Diagram", "2.3.2.2.2_Activity_Thanh_Toan.png"),
    "d8": ("Activity_Diagram", "2.3.2.2.3_Activity_Bac_Si_Kham_Benh.png"),
    "d9": ("Activity_Diagram", "2.3.2.2.4_Activity_Bac_Si_Nhap_VTYT_Tieu_Hao.png"),
    "d10": ("Activity_Diagram", "2.3.2.2.5_Activity_Quan_Ly_Kho_Nhap_Vat_Tu.png"),
    "d11": ("Activity_Diagram", "2.3.2.2.6_Activity_Quan_Ly_Kho_Xuat_Excel.png"),
    "d12": ("Activity_Diagram", "2.3.2.2.7_Activity_Ke_Toan_Truong_Duyet_Kho.png"),
    "d13": ("Activity_Diagram", "2.3.2.2.8_Activity_Ke_Toan_Truong_Kiem_Quy.png"),
    "d14": ("Activity_Diagram", "2.3.2.2.9_Activity_Ke_Toan_Phieu_Thu_Chi.png"),
    "d15": ("Activity_Diagram", "2.3.2.2.10_Activity_HR_Lap_Bang_Luong.png"),
    "d16": ("Activity_Diagram", "2.3.2.2.11_Activity_HR_Bo_Sung_Sua_Cong.png"),
    "d17": ("Activity_Diagram", "2.3.2.2.12_Activity_HR_Duyet_Chot_Bang_Luong.png"),
    "d18": ("Activity_Diagram", "2.3.2.2.13_Activity_HR_Cap_Tai_Khoan_Moi.png"),
    "d19": ("Sequence_Diagram", "2.3.2.3.1_Sequence_Khach_Hang.png"),
    "d20": ("Sequence_Diagram", "2.3.2.3.2_Sequence_Tiep_Nhan.png"),
    "d21": ("Sequence_Diagram", "2.3.2.3.3_Sequence_Bac_Si.png"),
    "d22": ("Sequence_Diagram", "2.3.2.3.4_Sequence_Ke_Toan.png"),
    "d23": ("Sequence_Diagram", "2.3.2.3.5_Sequence_Quan_Ly_Kho.png"),
    "d24": ("Sequence_Diagram", "2.3.2.3.6_Sequence_Hanh_Chinh_Nhan_Su.png"),
}


def parse_style(style_str):
    res = {}
    for part in (style_str or "").split(";"):
        if "=" in part:
            k, v = part.split("=", 1)
            res[k.strip()] = v.strip()
        elif part.strip():
            res[part.strip()] = "1"
    return res


def clean_text(val):
    return (val or "").replace("<br>", "\n").replace("<br/>", "\n").replace("<br />", "\n")


def wrap_svg_text(text, cx, cy, max_w, font_size=12, fill="#ffffff", font_weight="normal", font_style="normal"):
    lines = []
    approx_chars = max(12, int(max_w / (font_size * 0.56)))
    for para in clean_text(text).split("\n"):
        words = para.split(" ")
        cur = ""
        for w in words:
            if len(cur) + len(w) + 1 <= approx_chars:
                cur = (cur + " " + w).strip()
            else:
                if cur:
                    lines.append(cur)
                cur = w
        if cur:
            lines.append(cur)
    if not lines:
        return ""
    line_h = font_size * 1.3
    start_y = cy - ((len(lines) - 1) * line_h) / 2 + font_size * 0.35
    tspans = "".join(
        f'<tspan x="{cx}" y="{start_y + i * line_h:.1f}">{html.escape(ln)}</tspan>'
        for i, ln in enumerate(lines)
    )
    return f'<text text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="{font_size}" font-weight="{font_weight}" font-style="{font_style}" fill="{fill}">{tspans}</text>'


def render_diagram_svg(diag):
    model = diag.find("mxGraphModel")
    pw = int(float(model.get("pageWidth") or 1500))
    ph = int(float(model.get("pageHeight") or 1200))
    root = model.find("root")

    cells = [c for c in root.findall("mxCell") if c.get("id") not in ("0", "1")]
    verts = {}
    bg_elems = []
    fg_elems = []
    edges = []

    for c in cells:
        cid = c.get("id")
        g = c.find("mxGeometry")
        if g is None:
            continue
        st = parse_style(c.get("style"))
        if c.get("vertex") == "1":
            x = float(g.get("x") or 0)
            y = float(g.get("y") or 0)
            w = float(g.get("width") or 100)
            h = float(g.get("height") or 40)
            verts[cid] = (x, y, w, h, st, c.get("value") or "")
            if h >= 700 and st.get("shape") != "umlLifeline":
                bg_elems.append((cid, x, y, w, h, st, c.get("value") or ""))
            elif h <= 42 and w >= 300 and not st.get("dashed"):
                bg_elems.append((cid, x, y, w, h, st, c.get("value") or ""))
            else:
                fg_elems.append((cid, x, y, w, h, st, c.get("value") or ""))
        elif c.get("edge") == "1":
            edges.append((c, g, st))

    svg_parts = [f'<rect x="0" y="0" width="{pw}" height="{ph}" fill="#ffffff" />']

    # Title banner at top? Wait: add diagram name subtly at bottom-right or keep exact diagram
    for cid, x, y, w, h, st, val in bg_elems:
        fill = st.get("fillColor", "#ffffff")
        stroke = st.get("strokeColor", "#000000")
        sw = st.get("strokeWidth", "1.5")
        svg_parts.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}" />')
        if val.strip():
            svg_parts.append(wrap_svg_text(val, x + w / 2, y + h / 2, w - 16, font_size=13, fill="#000000", font_weight="bold"))

    # Lifelines & Foreground nodes
    for cid, x, y, w, h, st, val in fg_elems:
        fill = st.get("fillColor", "#ffffff")
        stroke = st.get("strokeColor", "#000000")
        font_color = st.get("fontColor", "#000000")
        if st.get("shape") == "umlLifeline":
            box_h = float(st.get("size", 46))
            svg_parts.append(f'<rect x="{x}" y="{y}" width="{w}" height="{box_h}" rx="6" fill="{fill}" stroke="{stroke}" stroke-width="1.5" />')
            svg_parts.append(wrap_svg_text(val, x + w / 2, y + box_h / 2, w - 12, font_size=12, fill=font_color, font_weight="bold"))
            cx = x + w / 2
            svg_parts.append(f'<line x1="{cx}" y1="{y + box_h}" x2="{cx}" y2="{y + h}" stroke="#000000" stroke-width="1.2" stroke-dasharray="6,5" />')
        elif "rhombus" in st:
            cx, cy = x + w / 2, y + h / 2
            pts = f"{cx},{y} {x+w},{cy} {cx},{y+h} {x},{cy}"
            svg_parts.append(f'<polygon points="{pts}" fill="{fill}" stroke="{stroke}" stroke-width="1.5" />')
            svg_parts.append(wrap_svg_text(val, cx, cy, w * 0.72, font_size=11, fill=font_color))
        elif "ellipse" in st:
            cx, cy, r = x + w / 2, y + h / 2, min(w, h) / 2
            if "doubleEllipse" in st or "endState" in st:
                svg_parts.append(f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="none" stroke="#000000" stroke-width="2" />')
                svg_parts.append(f'<circle cx="{cx}" cy="{cy}" r="{r*0.62}" fill="#000000" />')
            else:
                svg_parts.append(f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="#000000" />')
            if val.strip():
                svg_parts.append(f'<text x="{x+w+8}" y="{cy+4}" font-family="Segoe UI, Arial, sans-serif" font-size="11" fill="#000000">{html.escape(clean_text(val))}</text>')
        else:
            rx = "8" if st.get("rounded") == "1" else "2"
            dash = ' stroke-dasharray="6,4"' if st.get("dashed") == "1" else ""
            svg_parts.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}" fill="{fill}" stroke="{stroke}" stroke-width="1.5"{dash} />')
            fw = "bold" if st.get("fontStyle") in ("1", "3") else "normal"
            fs = "italic" if st.get("fontStyle") in ("2", "3") else "normal"
            if st.get("align") == "left":
                svg_parts.append(f'<text x="{x+12}" y="{y+h/2+4}" font-family="Segoe UI, Arial, sans-serif" font-size="11" font-weight="{fw}" font-style="{fs}" fill="{font_color}">{html.escape(clean_text(val))}</text>')
            else:
                svg_parts.append(wrap_svg_text(val, x + w / 2, y + h / 2, w - 14, font_size=11, fill=font_color, font_weight=fw, font_style=fs))

    # Edges
    for c, g, st in edges:
        src = c.get("source")
        tgt = c.get("target")
        val = clean_text(c.get("value") or "")
        stroke = st.get("strokeColor", "#000000")
        dashed = ' stroke-dasharray="6,4"' if st.get("dashed") == "1" else ""
        pts = []

        if src in verts and tgt in verts:
            sx, sy, sw, sh, _, _ = verts[src]
            tx, ty, tw, th, _, _ = verts[tgt]
            scx, scy = sx + sw / 2, sy + sh / 2
            tcx, tcy = tx + tw / 2, ty + th / 2

            arr = g.find("Array")
            if arr is not None:
                wps = [(float(p.get("x")), float(p.get("y"))) for p in arr.findall("mxPoint")]
                # Exit side toward first waypoint (strictly orthogonal)
                wx0, wy0 = wps[0]
                p0 = (sx + sw, scy) if wx0 > scx else (sx, scy)
                wxn, wyn = wps[-1]
                pn = (tx + tw, tcy) if wxn > tcx else (tx, tcy)
                pts = [p0, (wx0, p0[1])] + wps + [(wxn, pn[1]), pn]
            else:
                # Straight orthogonal connection
                if abs(scy - tcy) < 40 and abs(scx - tcx) > 60:
                    pts = [(sx + sw, scy), (tx, tcy)] if tcx > scx else [(sx, scy), (tx + tw, tcy)]
                elif abs(scx - tcx) < 40:
                    pts = [(scx, sy + sh), (tcx, ty)] if tcy > scy else [(scx, sy), (tcx, ty + th)]
                else:
                    # Cross-lane orthogonal L-shape (exit bottom if target is far below & same-ish X, else exit side)
                    start_p = (sx + sw, scy) if tcx > scx else (sx, scy)
                    end_p = (tcx, ty) if tcy > scy else (tcx, ty + th)
                    pts = [start_p, (tcx, start_p[1]), end_p]
        else:
            raw_pts = g.findall("mxPoint")
            if len(raw_pts) >= 2:
                x1, y1 = float(raw_pts[0].get("x")), float(raw_pts[0].get("y"))
                x2, y2 = float(raw_pts[1].get("x")), float(raw_pts[1].get("y"))
                if abs(x1 - x2) < 3 and abs(y2 - y1) > 5:  # self-call
                    pts = [(x1, y1), (x1 + 48, y1), (x1 + 48, y2), (x2, y2)]
                else:
                    pts = [(x1, y1), (x2, y2)]

        if len(pts) >= 2:
            d_str = "M " + " L ".join(f"{px:.1f},{py:.1f}" for px, py in pts)
            marker = "url(#arrow-open)" if st.get("endArrow") == "open" else "url(#arrow-solid)"
            svg_parts.append(f'<path d="{d_str}" fill="none" stroke="{stroke}" stroke-width="1.5"{dashed} marker-end="{marker}" />')
            if val.strip():
                # Place label at midpoint of longest segment
                best_seg = max(range(len(pts) - 1), key=lambda i: abs(pts[i+1][0] - pts[i][0]) + abs(pts[i+1][1] - pts[i][1]))
                mx = (pts[best_seg][0] + pts[best_seg + 1][0]) / 2
                my = (pts[best_seg][1] + pts[best_seg + 1][1]) / 2 - 4
                tw_est = max(40, len(val) * 6.2 + 12)
                svg_parts.append(f'<rect x="{mx - tw_est/2:.1f}" y="{my - 11:.1f}" width="{tw_est:.1f}" height="16" rx="3" fill="#ffffff" />')
                svg_parts.append(f'<text x="{mx:.1f}" y="{my + 1:.1f}" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="10.5" fill="#000000">{html.escape(val)}</text>')

    return pw, ph, f'''<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><style>html,body{{margin:0;padding:0;background:#ffffff;overflow:hidden;}}</style></head>
<body>
<svg xmlns="http://www.w3.org/2000/svg" width="{pw}" height="{ph}" viewBox="0 0 {pw} {ph}">
  <defs>
    <marker id="arrow-solid" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#000000" />
    </marker>
    <marker id="arrow-open" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M 1 1 L 9 5 L 1 9" fill="none" stroke="#000000" stroke-width="1.5" />
    </marker>
  </defs>
  {"".join(svg_parts)}
</svg>
</body>
</html>'''


def main():
    tree = ET.parse(SRC)
    root = tree.getroot()
    temp_html = os.path.abspath("temp_diag_export.html")
    exported = 0

    for diag in root.findall("diagram"):
        did = diag.get("id")
        if did not in DIAGRAM_FILES:
            continue
        folder, fname = DIAGRAM_FILES[did]
        out_dir = os.path.join("Process", folder)
        os.makedirs(out_dir, exist_ok=True)
        out_png = os.path.abspath(os.path.join(out_dir, fname))

        pw, ph, html_doc = render_diagram_svg(diag)
        with open(temp_html, "w", encoding="utf-8") as f:
            f.write(html_doc)

        file_url = "file:///" + temp_html.replace("\\", "/")
        subprocess.run(
            [
                CHROME,
                "--headless",
                "--disable-gpu",
                "--no-sandbox",
                "--hide-scrollbars",
                "--force-device-scale-factor=1",
                f"--window-size={pw},{ph}",
                f"--screenshot={out_png}",
                file_url,
            ],
            check=True,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
        exported += 1
        print(f"[{exported:2d}/19] Exported -> Process/{folder}/{fname} ({pw}x{ph})")

    if os.path.exists(temp_html):
        os.remove(temp_html)
    print(f"DONE: Exported {exported} PNG files.")


if __name__ == "__main__":
    main()
