import shutil
import xml.etree.ElementTree as ET

SRC = r"c:\Users\ADMIN\Downloads\DentalKhoi_Behavior_Diagrams.drawio"
DST_PROCESS = r"Process\DentalKhoi_Behavior_Diagrams.drawio"

DARK_BG = "#ffffff"
DARK_CARD = "#ffffff"
DARK_HEADER = "#f1f5f9"
BORDER_WHITE = "#000000"
TEXT_WHITE = "#000000"


def apply_dark_use_case(diag):
    model = diag.find("mxGraphModel")
    model.set("background", DARK_BG)
    root = model.find("root")
    for c in root.findall("mxCell"):
        cid = c.get("id")
        if cid in ("0", "1"):
            continue
        style = c.get("style") or ""
        if c.get("vertex") == "1":
            if "umlActor" in style:
                c.set("style", f"shape=umlActor;verticalLabelPosition=bottom;verticalAlign=top;html=1;outlineConnect=0;fontSize=11;fontStyle=1;fillColor={DARK_CARD};strokeColor={BORDER_WHITE};fontColor={TEXT_WHITE};")
            elif "ellipse" in style:
                c.set("style", f"ellipse;whiteSpace=wrap;html=1;fillColor={DARK_CARD};strokeColor={BORDER_WHITE};fontSize=11;fontColor={TEXT_WHITE};strokeWidth=1.5;")
            else:
                # System boundary box
                c.set("style", f"rounded=0;whiteSpace=wrap;html=1;verticalAlign=top;align=center;fontSize=13;fontStyle=1;fillColor={DARK_BG};strokeColor=#94a3b8;strokeWidth=2;fontColor={TEXT_WHITE};")
        elif c.get("edge") == "1":
            is_dashed = "dashed=1" in style
            if is_dashed:
                c.set("style", f"endArrow=open;endSize=10;dashed=1;html=1;rounded=0;strokeColor=#cbd5e1;fontColor={TEXT_WHITE};fontSize=10;labelBackgroundColor={DARK_BG};")
            else:
                c.set("style", f"endArrow=none;html=1;rounded=0;strokeColor=#cbd5e1;fontColor={TEXT_WHITE};fontSize=10;labelBackgroundColor={DARK_BG};")


def fix_activity_diagram(diag):
    model = diag.find("mxGraphModel")
    model.set("background", DARK_BG)
    root = model.find("root")
    cells = list(root.findall("mxCell"))

    lane_headers = []
    lane_bodies = []
    vertices = []
    edges = []

    for c in cells:
        cid = c.get("id")
        if cid in ("0", "1"):
            continue
        if c.get("vertex") == "1":
            g = c.find("mxGeometry")
            h = float(g.get("height") or 0) if g is not None else 0
            w = float(g.get("width") or 0) if g is not None else 0
            if h >= 800 and not (c.get("value") or "").strip():
                lane_bodies.append(c)
            elif h <= 40 and w >= 300:
                lane_headers.append(c)
            else:
                vertices.append(c)
        elif c.get("edge") == "1":
            edges.append(c)

    def get_x(c):
        g = c.find("mxGeometry")
        return float(g.get("x") or 0) if g is not None else 0.0

    def get_y(c):
        g = c.find("mxGeometry")
        return float(g.get("y") or 0) if g is not None else 0.0

    lane_bodies.sort(key=get_x)
    lane_headers.sort(key=get_x)
    num_lanes = max(1, len(lane_bodies))

    # Wide lanes so side boxes + long Vietnamese labels never touch diamonds or borders
    LANE_W = 700
    old_lane_starts = [get_x(lb) for lb in lane_bodies]
    for idx, lb in enumerate(lane_bodies):
        g = lb.find("mxGeometry")
        g.set("x", str(idx * LANE_W))
        g.set("y", "0")
        g.set("width", str(LANE_W))
        bg = "#ffffff" if idx % 2 == 0 else "#f8fafc"
        lb.set("style", f"rounded=0;whiteSpace=wrap;html=1;fillColor={bg};strokeColor=#000000;strokeWidth=1.5;")

    for idx, lh in enumerate(lane_headers):
        g = lh.find("mxGeometry")
        g.set("x", str(idx * LANE_W))
        g.set("y", "0")
        g.set("width", str(LANE_W))
        g.set("height", "38")
        lh.set("style", f"rounded=0;whiteSpace=wrap;html=1;fontStyle=1;fontSize=13;fillColor={DARK_HEADER};strokeColor=#64748b;fontColor={TEXT_WHITE};")

    main_verts = [v for v in vertices if not (v.get("id") or "").startswith("side_")]
    side_verts = [v for v in vertices if (v.get("id") or "").startswith("side_")]

    main_verts.sort(key=get_y)

    prev_y = 48.0
    v_pos = {}
    for v in main_verts:
        g = v.find("mxGeometry")
        ox = get_x(v)
        oy = get_y(v)
        w = float(g.get("width") or 220)
        h = float(g.get("height") or 64)

        lane_idx = 0
        for i, lx in enumerate(old_lane_starts):
            if ox >= lx - 20:
                lane_idx = i

        style_old = v.get("style") or ""
        if "rhombus" in style_old:
            w = max(w, 240)
            h = max(h, 92)
            v.set("style", f"rhombus;whiteSpace=wrap;html=1;fontSize=11;fillColor={DARK_CARD};strokeColor={BORDER_WHITE};fontColor={TEXT_WHITE};strokeWidth=1.5;")
        elif "ellipse" in style_old:
            w, h = 32, 32
            if "endState" in style_old or "doubleEllipse" in style_old:
                v.set("style", f"ellipse;shape=doubleEllipse;whiteSpace=wrap;html=1;aspect=fixed;fillColor={TEXT_WHITE};strokeColor={BORDER_WHITE};labelPosition=right;align=left;verticalLabelPosition=middle;fontSize=11;fontColor={TEXT_WHITE};")
            else:
                v.set("style", f"ellipse;whiteSpace=wrap;html=1;aspect=fixed;fillColor={TEXT_WHITE};strokeColor={BORDER_WHITE};labelPosition=right;align=left;verticalLabelPosition=middle;fontSize=11;fontColor={TEXT_WHITE};")
        else:
            w = max(w, 250)
            h = max(h, 64)
            v.set("style", f"rounded=1;whiteSpace=wrap;html=1;fontSize=11;fillColor={DARK_CARD};strokeColor={BORDER_WHITE};fontColor={TEXT_WHITE};strokeWidth=1.5;")

        # Center main nodes around x = lane_start + 195 (leaves left bypass lane 0..70 and right side_* lane 360..670)
        nx = lane_idx * LANE_W + (195 - w / 2 if w < 100 else 75)
        ny = max(oy * 1.15, prev_y + 34)
        prev_y = ny + h

        g.set("x", str(int(nx)))
        g.set("y", str(int(ny)))
        g.set("width", str(int(w)))
        g.set("height", str(int(h)))
        v_pos[v.get("id")] = (nx, ny, w, h, lane_idx)

    total_h = int(prev_y + 90)
    for lb in lane_bodies:
        lb.find("mxGeometry").set("height", str(total_h))
    model.set("pageWidth", str(num_lanes * LANE_W + 80))
    model.set("pageHeight", str(total_h + 60))

    # Place side_* nodes 160px to the right of their source node so long Vietnamese edge labels fit cleanly
    edge_by_tgt = {e.get("target"): e for e in edges}
    for sv in side_verts:
        g = sv.find("mxGeometry")
        w = max(float(g.get("width") or 190), 190)
        h = max(float(g.get("height") or 64), 64)
        sv.set("style", f"rounded=1;whiteSpace=wrap;html=1;fontSize=11;fillColor=#ffffff;strokeColor=#000000;fontColor=#000000;strokeWidth=1.5;")
        in_edge = edge_by_tgt.get(sv.get("id"))
        if in_edge is not None and in_edge.get("source") in v_pos:
            sx, sy, sw, sh, slane = v_pos[in_edge.get("source")]
            nx = sx + sw + 165
            ny = sy + (sh - h) / 2
        else:
            nx = get_x(sv) + 120
            ny = get_y(sv) * 1.15
        g.set("x", str(int(nx)))
        g.set("y", str(int(ny)))
        g.set("width", str(int(w)))
        g.set("height", str(int(h)))
        v_pos[sv.get("id")] = (nx, ny, w, h, 0)

    # Smart orthogonal routing: avoid cutting straight through intermediate boxes!
    for e in edges:
        e.set(
            "style",
            f"edgeStyle=orthogonalEdgeStyle;rounded=1;orthogonalLoop=1;jettySize=auto;html=1;endArrow=block;endFill=1;strokeColor={BORDER_WHITE};strokeWidth=1.5;fontSize=10;fontColor={TEXT_WHITE};labelBackgroundColor={DARK_BG};",
        )
        src = e.get("source")
        tgt = e.get("target")
        g = e.find("mxGeometry")
        for arr in list(g.findall("Array")):
            g.remove(arr)

        if not (src in v_pos and tgt in v_pos):
            continue

        sx, sy, sw, sh, slane = v_pos[src]
        tx, ty, tw, th, tlane = v_pos[tgt]
        scx, scy = sx + sw / 2, sy + sh / 2
        tcx, tcy = tx + tw / 2, ty + th / 2

        # Case 1: Return edge from side_* node back up to earlier step -> route cleanly along far right of lane
        if src.startswith("side_"):
            route_x = int(max(sx + sw + 28, tx + tw + 28))
            arr = ET.SubElement(g, "Array", {"as": "points"})
            ET.SubElement(arr, "mxPoint", {"x": str(route_x), "y": str(int(scy))})
            ET.SubElement(arr, "mxPoint", {"x": str(route_x), "y": str(int(tcy))})
            continue

        # Case 2: Vertical jump that passes through intermediate nodes in the same column -> route cleanly around LEFT margin!
        if abs(scx - tcx) < 140 and abs(tcy - scy) > 90:
            y_min, y_max = min(scy, tcy), max(scy, tcy)
            blockers = [
                (vid, vx, vy, vw, vh)
                for vid, (vx, vy, vw, vh, _) in v_pos.items()
                if vid not in (src, tgt)
                and vy + vh > y_min + 10
                and vy < y_max - 10
                and vx < max(scx, tcx) + 40
                and vx + vw > min(scx, tcx) - 40
            ]
            if blockers:
                left_x = int(min(sx, tx, *(b[1] for b in blockers)) - 36)
                arr = ET.SubElement(g, "Array", {"as": "points"})
                ET.SubElement(arr, "mxPoint", {"x": str(left_x), "y": str(int(scy))})
                ET.SubElement(arr, "mxPoint", {"x": str(left_x), "y": str(int(tcy))})


def fix_sequence_diagram(diag):
    model = diag.find("mxGraphModel")
    model.set("background", DARK_BG)
    root = model.find("root")
    cells = list(root.findall("mxCell"))

    lifelines = []
    banners = []
    edges = []

    for c in cells:
        cid = c.get("id")
        if cid in ("0", "1"):
            continue
        if c.get("vertex") == "1":
            if "umlLifeline" in (c.get("style") or ""):
                lifelines.append(c)
            else:
                banners.append(c)
        elif c.get("edge") == "1":
            edges.append(c)

    def get_x(c):
        g = c.find("mxGeometry")
        return float(g.get("x") or 0) if g is not None else 0.0

    def get_y(c):
        g = c.find("mxGeometry")
        return float(g.get("y") or 0) if g is not None else 0.0

    lifelines.sort(key=get_x)
    STEP_X = 300
    BOX_W = 200
    START_X = 40

    x_map = {}
    for idx, ll in enumerate(lifelines):
        g = ll.find("mxGeometry")
        ox = float(g.get("x") or 0)
        ow = float(g.get("width") or 150)
        old_center = ox + ow / 2.0
        nx = START_X + idx * STEP_X
        new_center = nx + BOX_W / 2.0
        x_map[old_center] = new_center
        g.set("x", str(nx))
        g.set("y", "20")
        g.set("width", str(BOX_W))
        ll.set(
            "style",
            f"shape=umlLifeline;perimeter=lifelinePerimeter;whiteSpace=wrap;html=1;container=0;collapsible=0;recursiveResize=0;outlineConnect=0;fontStyle=1;fontSize=12;fillColor={DARK_CARD};strokeColor={BORDER_WHITE};fontColor={TEXT_WHITE};size=46;",
        )

    def map_x(old_x):
        if not x_map:
            return old_x
        best = min(x_map.keys(), key=lambda k: abs(k - old_x))
        return x_map[best]

    items = []
    for b in banners:
        items.append((get_y(b), "banner", b))
    for e in edges:
        g = e.find("mxGeometry")
        pts = g.findall("mxPoint")
        sy = float(pts[0].get("y") or 0) if pts else 0.0
        items.append((sy, "edge", e))

    items.sort(key=lambda t: t[0])

    total_w = START_X + len(lifelines) * STEP_X
    cur_y = 115
    for _, kind, elem in items:
        g = elem.find("mxGeometry")
        if kind == "banner":
            cur_y += 10
            g.set("x", str(START_X))
            g.set("y", str(cur_y))
            g.set("width", str(total_w - START_X - 40))
            g.set("height", "28")
            elem.set(
                "style",
                f"rounded=1;whiteSpace=wrap;html=1;dashed=1;fontSize=11;fontStyle=3;fillColor=#f8fafc;strokeColor=#000000;fontColor=#000000;align=left;spacingLeft=12;",
            )
            cur_y += 62
        else:
            pts = g.findall("mxPoint")
            if len(pts) >= 2:
                sp, tp = pts[0], pts[1]
                nsx = map_x(float(sp.get("x") or 0))
                ntx = map_x(float(tp.get("x") or 0))
                sp.set("x", str(int(nsx)))
                tp.set("x", str(int(ntx)))
                sp.set("y", str(cur_y))
                if abs(nsx - ntx) < 5:
                    tp.set("y", str(cur_y + 38))
                    cur_y += 82
                else:
                    tp.set("y", str(cur_y))
                    cur_y += 62
            is_ret = "dashed=1" in (elem.get("style") or "")
            if is_ret:
                elem.set(
                    "style",
                    f"html=1;verticalAlign=bottom;endArrow=open;dashed=1;endSize=8;rounded=0;fontSize=11;strokeColor=#000000;strokeWidth=1.5;fontColor=#000000;labelBackgroundColor=#ffffff;",
                )
            else:
                elem.set(
                    "style",
                    f"html=1;verticalAlign=bottom;endArrow=block;endFill=1;rounded=0;fontSize=11;strokeColor=#000000;strokeWidth=1.5;fontColor=#000000;labelBackgroundColor=#ffffff;",
                )

    final_h = cur_y + 50
    for ll in lifelines:
        ll.find("mxGeometry").set("height", str(final_h))
    model.set("pageWidth", str(total_w + 60))
    model.set("pageHeight", str(final_h + 60))


def main():
    tree = ET.parse(SRC)
    root = tree.getroot()
    uc_count = act_count = seq_count = 0

    for diag in root.findall("diagram"):
        did = diag.get("id")
        name = diag.get("name") or ""
        if "Use Case" in name or did in [f"d{i}" for i in range(0, 6)]:
            apply_dark_use_case(diag)
            uc_count += 1
        elif "Activity" in name or did in [f"d{i}" for i in range(6, 19)]:
            fix_activity_diagram(diag)
            act_count += 1
        elif "Sequence" in name or did in [f"d{i}" for i in range(19, 25)]:
            fix_sequence_diagram(diag)
            seq_count += 1

    tree.write(SRC, encoding="utf-8", xml_declaration=True)
    shutil.copyfile(SRC, DST_PROCESS)
    ET.parse(SRC)
    print(f"Dark theme + clean routing applied: {uc_count} Use Case, {act_count} Activity, {seq_count} Sequence -> {SRC}")


if __name__ == "__main__":
    main()
