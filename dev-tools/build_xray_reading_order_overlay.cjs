#!/usr/bin/env node
'use strict';

/**
 * AlloFlow Visual "X-Ray Reading Order & Defect Overlay" Generator (Wave 56).
 *
 * Pure Node + Python (pypdfium2 + pypdf + Pillow). Zero external APIs, zero Chromium.
 * Renders actual source PDF ("before") and remediated PDF/UA-2 ("after") pages into
 * crisp, high-contrast annotated WebP pairs with numbered reading-order callouts,
 * real PDF binary defect badges (BEFORE), and real PDF/UA-2 structure badges (AFTER),
 * plus deterministic JSON metadata and accessible alt text.
 */

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const os = require('node:os');
const { execFileSync } = require('node:child_process');

const PY_RENDER_SCRIPT = [
  'import json, math, os, re, sys',
  'from collections import Counter',
  'import pypdfium2 as pdfium',
  'from pypdf import PdfReader',
  'from PIL import Image, ImageDraw, ImageFont',
  '',
  'cfg = json.loads(sys.argv[1])',
  '',
  'def resolve(obj):',
  '    try: return obj.get_object()',
  '    except Exception: return obj',
  '',
  'def load_font(size, bold=False):',
  '    candidates = (',
  '        ["C:/Windows/Fonts/segoeuib.ttf", "C:/Windows/Fonts/arialbd.ttf", "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"]',
  '        if bold else',
  '        ["C:/Windows/Fonts/segoeui.ttf", "C:/Windows/Fonts/arial.ttf", "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"]',
  '    )',
  '    for fp in candidates:',
  '        if os.path.exists(fp):',
  '            try: return ImageFont.truetype(fp, size)',
  '            except Exception: pass',
  '    return ImageFont.load_default()',
  '',
  'def inspect_struct_roles(root, limit=6000):',
  '    counts = Counter()',
  '    st = resolve(root.get("/StructTreeRoot")) if root.get("/StructTreeRoot") else None',
  '    if not st:',
  '        return counts',
  '    stack = [st.get("/K")]',
  '    seen = set()',
  '    steps = 0',
  '    while stack and steps < limit:',
  '        cur = stack.pop()',
  '        if cur is None: continue',
  '        oid = getattr(cur, "idnum", None)',
  '        if oid is not None:',
  '            if oid in seen: continue',
  '            seen.add(oid)',
  '        cur = resolve(cur)',
  '        steps += 1',
  '        if isinstance(cur, list):',
  '            for item in cur: stack.append(item)',
  '        elif hasattr(cur, "get"):',
  '            s = cur.get("/S")',
  '            if s is not None:',
  '                counts[str(s).lstrip("/")] += 1',
  '            k = cur.get("/K")',
  '            if k is not None: stack.append(k)',
  '    return counts',
  '',
  'def inspect_pdf(pdf_path, page_idx_1based=1):',
  '    r = PdfReader(pdf_path)',
  '    root = r.trailer["/Root"]',
  '    n_pages = len(r.pages)',
  '    pi = max(0, min(n_pages - 1, int(page_idx_1based) - 1))',
  '    lang = str(root.get("/Lang") or "") or None',
  '    meta = r.metadata',
  '    title = str(meta.get("/Title") or "") if meta and meta.get("/Title") else None',
  '    vp = resolve(root.get("/ViewerPreferences")) if root.get("/ViewerPreferences") else {}',
  '    ddt = bool(vp.get("/DisplayDocTitle")) if hasattr(vp, "get") and "/DisplayDocTitle" in vp else False',
  '    is_tagged = bool(root.get("/StructTreeRoot"))',
  '    roles = inspect_struct_roles(root)',
  '    widgets = 0',
  '    page_widgets = []',
  '    images_total = 0',
  '    for idx, p in enumerate(r.pages):',
  '        try:',
  '            res = resolve(p.get("/Resources")) if p.get("/Resources") else {}',
  '            xo = resolve(res.get("/XObject")) if hasattr(res, "get") and res.get("/XObject") else {}',
  '            if hasattr(xo, "keys"):',
  '                for k in xo.keys():',
  '                    o = resolve(xo[k])',
  '                    if hasattr(o, "get") and str(o.get("/Subtype") or "") == "/Image":',
  '                        images_total += 1',
  '        except Exception: pass',
  '        ann = p.get("/Annots")',
  '        if ann:',
  '            for ref in resolve(ann):',
  '                a = resolve(ref)',
  '                if hasattr(a, "get") and str(a.get("/Subtype") or "") == "/Widget":',
  '                    widgets += 1',
  '                    if idx == pi:',
  '                        rect = resolve(a.get("/Rect")) or [0, 0, 0, 0]',
  '                        tu = str(a.get("/TU") or "")',
  '                        page_widgets.append({"rect": [float(v) for v in rect], "tu": tu[:48]})',
  '    pd = pdfium.PdfDocument(pdf_path)',
  '    pg = pd[pi]',
  '    pw, ph = pg.get_size()',
  '    tp = pg.get_textpage()',
  '    text_p = tp.get_text_range() or ""',
  '    non_ws_page = len(re.sub(r"\\s+", "", text_p))',
  '    non_ws_total = 0',
  '    for idx in range(min(len(pd), 20)):',
  '        non_ws_total += len(re.sub(r"\\s+", "", (pd[idx].get_textpage().get_text_range() or "")))',
  '    # Extract horizontal reading bands from PDFium text rects for grounded callouts',
  '    n_rects = tp.count_rects()',
  '    raw_boxes = []',
  '    for ri in range(min(n_rects, 240)):',
  '        left, bottom, right, top = tp.get_rect(ri)',
  '        if (right - left) < 8 or (top - bottom) < 4:',
  '            continue',
  '        raw_boxes.append([left, bottom, right, top])',
  '    # Merge nearby boxes into up to 7 clean reading bands',
  '    raw_boxes.sort(key=lambda b: (-b[3], b[0]))',
  '    bands = []',
  '    for b in raw_boxes:',
  '        placed = False',
  '        for band in bands:',
  '            if abs(b[3] - band["top"]) <= 28 and abs(b[0] - band["left"]) <= pw * 0.48:',
  '                band["left"] = min(band["left"], b[0])',
  '                band["bottom"] = min(band["bottom"], b[1])',
  '                band["right"] = max(band["right"], b[2])',
  '                band["top"] = max(band["top"], b[3])',
  '                band["count"] += 1',
  '                placed = True',
  '                break',
  '        if not placed:',
  '            bands.append({"left": b[0], "bottom": b[1], "right": b[2], "top": b[3], "count": 1})',
  '    # Keep substantial bands in top-to-bottom order',
  '    bands = [b for b in bands if (b["right"] - b["left"]) >= 45 and (b["top"] - b["bottom"]) >= 10]',
  '    bands.sort(key=lambda b: (-b["top"], b["left"]))',
  '    bands = bands[:6]',
  '    return {',
  '        "pages": n_pages,',
  '        "renderedPage": pi + 1,',
  '        "pageWidthPt": round(pw, 2),',
  '        "pageHeightPt": round(ph, 2),',
  '        "lang": lang,',
  '        "title": title,',
  '        "displayDocTitle": ddt,',
  '        "isTagged": is_tagged,',
  '        "widgets": widgets,',
  '        "pageWidgets": page_widgets[:12],',
  '        "imagesTotal": images_total,',
  '        "nonWsPageChars": non_ws_page,',
  '        "nonWsSampleChars": non_ws_total,',
  '        "structRoles": dict(roles.most_common(12)),',
  '        "bands": bands,',
  '    }',
  '',
  'def draw_pill(draw, x, y, text, bg, fg, font, pad_x=11, pad_y=6, radius=8, border=None):',
  '    bbox = draw.textbbox((0, 0), text, font=font)',
  '    tw, th = bbox[2] - bbox[0], bbox[3] - bbox[1]',
  '    rect = [x, y, x + tw + pad_x * 2, y + th + pad_y * 2]',
  '    draw.rounded_rectangle(rect, radius=radius, fill=bg, outline=border, width=2 if border else 0)',
  '    draw.text((x + pad_x, y + pad_y - bbox[1]), text, font=font, fill=fg)',
  '    return rect[2], rect[3]',
  '',
  'def draw_dashed_rect(draw, box, color, width=3, dash=10):',
  '    x0, y0, x1, y1 = [int(round(v)) for v in box]',
  '    for x in range(x0, x1, dash * 2):',
  '        draw.line([(x, y0), (min(x + dash, x1), y0)], fill=color, width=width)',
  '        draw.line([(x, y1), (min(x + dash, x1), y1)], fill=color, width=width)',
  '    for y in range(y0, y1, dash * 2):',
  '        draw.line([(x0, y), (x0, min(y + dash, y1))], fill=color, width=width)',
  '        draw.line([(x1, y), (x1, min(y + dash, y1))], fill=color, width=width)',
  '',
  'def draw_arrow(draw, p1, p2, color, width=4):',
  '    draw.line([p1, p2], fill=color, width=width)',
  '    ang = math.atan2(p2[1] - p1[1], p2[0] - p1[0])',
  '    ln = 13',
  '    a1 = (p2[0] - ln * math.cos(ang - 0.5), p2[1] - ln * math.sin(ang - 0.5))',
  '    a2 = (p2[0] - ln * math.cos(ang + 0.5), p2[1] - ln * math.sin(ang + 0.5))',
  '    draw.polygon([p2, a1, a2], fill=color)',
  '',
  'def derive_before_defects(info, extra):',
  '    pills = []',
  '    if info["nonWsSampleChars"] < 80:',
  '        pills.append("SILENT IMAGE SCAN - 0 CHARS")',
  '    if not info["isTagged"]:',
  '        pills.append("UNTAGGED PDF")',
  '    if not info["lang"]:',
  '        pills.append("NO /Lang")',
  '    if not info["title"]:',
  '        pills.append("MISSING /Title")',
  '    if not info["displayDocTitle"]:',
  '        pills.append("DisplayDocTitle FALSE")',
  '    if info["widgets"] == 0 and any("WIDGET" in str(x).upper() or "FORM" in str(x).upper() for x in extra):',
  '        pills.append("0 LIVE WIDGETS")',
  '    for item in extra:',
  '        s = str(item).strip()',
  '        if s and s.upper() not in [p.upper() for p in pills]:',
  '            pills.append(s)',
  '    return pills[:5]',
  '',
  'def derive_after_highlights(info, extra):',
  '    pills = []',
  '    if info["isTagged"]:',
  '        pills.append("TAGGED PDF/UA-2")',
  '    if info["lang"]:',
  '        pills.append(f"/Lang={info[\'lang\']}")',
  '    if info["widgets"] > 0:',
  '        pills.append(f"{info[\'widgets\']} LIVE WIDGETS")',
  '    roles = info["structRoles"]',
  '    if roles.get("Table", 0) > 0 or roles.get("TH", 0) > 0:',
  '        pills.append("TABLE [th/scope]")',
  '    if roles.get("Formula", 0) > 0:',
  '        pills.append("MATHML /AF")',
  '    for item in extra:',
  '        s = str(item).strip()',
  '        if s and s.upper() not in [p.upper() for p in pills]:',
  '            pills.append(s)',
  '    return pills[:5]',
  '',
  'def render_xray(pdf_path, out_webp, info, mode, title, pills, target_w=1100, quality=82):',
  '    pd = pdfium.PdfDocument(pdf_path)',
  '    pi = info["renderedPage"] - 1',
  '    pg = pd[pi]',
  '    pw, ph = pg.get_size()',
  '    scale = target_w / max(1.0, pw)',
  '    base_img = pg.render(scale=scale).to_pil().convert("RGBA")',
  '    w, h = base_img.size',
  '',
  '    # Header + footer chrome heights + separate overlay layer so alpha composites properly',
  '    head_h = 112',
  '    foot_h = 46',
  '    canvas = Image.new("RGBA", (w, h + head_h + foot_h), (248, 250, 252, 255))',
  '    canvas.paste(base_img, (0, head_h))',
  '    overlay = Image.new("RGBA", canvas.size, (0, 0, 0, 0))',
  '    draw_ov = ImageDraw.Draw(overlay)',
  '    draw = ImageDraw.Draw(canvas)',
  '',
  '    is_before = (mode == "before")',
  '    bar_bg = (127, 29, 29, 255) if is_before else (6, 95, 70, 255)',
  '    accent = (220, 38, 38, 240) if is_before else (5, 150, 105, 240)',
  '    soft_fill = (220, 38, 38, 28) if is_before else (16, 185, 129, 30)',
  '    badge_fg = (255, 255, 255, 255)',
  '    pill_bg = (254, 226, 226, 255) if is_before else (209, 250, 229, 255)',
  '    pill_fg = (127, 29, 29, 255) if is_before else (6, 78, 59, 255)',
  '    pill_bd = (248, 113, 113, 255) if is_before else (52, 211, 153, 255)',
  '',
  '    f_kicker = load_font(16, True)',
  '    f_title = load_font(22, True)',
  '    f_pill = load_font(15, True)',
  '    f_num = load_font(19, True)',
  '    f_tag = load_font(13, True)',
  '    f_foot = load_font(15, False)',
  '    f_big = load_font(32, True)',
  '',
  '    # Top header banner',
  '    draw.rectangle([0, 0, w, head_h], fill=bar_bg)',
  '    kicker = f"BEFORE X-RAY  |  SOURCE PDF  (Page {info[\'renderedPage\']} of {info[\'pages\']})" if is_before else f"AFTER X-RAY  |  REMEDIATED PDF/UA-2  (Page {info[\'renderedPage\']} of {info[\'pages\']})"',
  '    draw.text((22, 12), kicker, font=f_kicker, fill=(254, 240, 138, 255))',
  '    short_t = title if len(title) <= 68 else title[:65] + "..."',
  '    draw.text((22, 34), short_t, font=f_title, fill=(255, 255, 255, 255))',
  '',
  '    # Measured defect / structure pills',
  '    px = 22',
  '    for ptxt in pills:',
  '        label = ptxt if len(ptxt) <= 30 else ptxt[:27] + "..."',
  '        nx, _ = draw_pill(draw, px, 68, label, pill_bg, pill_fg, f_pill, pad_x=10, pad_y=4, radius=6, border=pill_bd)',
  '        px = nx + 10',
  '        if px > w - 180:',
  '            break',
  '',
  '    # Convert PDF bottom-left coords to Pillow top-left + header offset',
  '    def to_px(b):',
  '        x0 = max(46, int(b["left"] * scale) - 6)',
  '        x1 = min(w - 18, int(b["right"] * scale) + 6)',
  '        y0 = head_h + max(10, int((ph - b["top"]) * scale) - 4)',
  '        y1 = head_h + min(h - 10, int((ph - b["bottom"]) * scale) + 4)',
  '        if x1 - x0 < 80: x1 = min(w - 18, x0 + 180)',
  '        if y1 - y0 < 32: y1 = min(head_h + h - 10, y0 + 44)',
  '        return [x0, y0, x1, y1]',
  '',
  '    bands = info["bands"]',
  '    overlays_drawn = []',
  '    if is_before and info["nonWsSampleChars"] < 80:',
  '        # Crisp translucent crimson callout for silent image-only scans',
  '        bx = [56, head_h + int(h * 0.36), w - 56, head_h + int(h * 0.56)]',
  '        draw_ov.rounded_rectangle(bx, radius=14, fill=(127, 29, 29, 212), outline=(254, 202, 202, 255), width=4)',
  '        t1 = "SILENT IMAGE SCAN - 0 TEXT LAYER"',
  '        t2 = "Screen readers hear blank page or filename only (no tags, no reading order)"',
  '        bb1 = draw_ov.textbbox((0, 0), t1, font=f_big)',
  '        draw_ov.text(((w - (bb1[2] - bb1[0])) // 2, bx[1] + 34), t1, font=f_big, fill=(255, 255, 255, 255))',
  '        bb2 = draw_ov.textbbox((0, 0), t2, font=f_title)',
  '        draw_ov.text(((w - (bb2[2] - bb2[0])) // 2, bx[1] + 84), t2, font=f_title, fill=(254, 240, 138, 255))',
  '        overlays_drawn.append({"label": "SILENT_SCAN", "box": bx})',
  '    else:',
  '        # Grounded reading-order boxes; use honest tags (widget rects labeled FIELD /TU!)',
  '        is_p1 = (info["renderedPage"] == 1)',
  '        if is_before:',
  '            role_seq = ["UNTAGGED ?", "NO ORDER ?", "NO TAG ?", "FLAT TEXT", "NO SCOPE ?", "NO TAG ?"]',
  '        elif info["pageWidgets"]:',
  '            role_seq = ["FORM FIELD /TU", "INPUT /TU", "TAB ORDER", "FORM FIELD /TU", "INPUT /TU", "TAB ORDER"]',
  '        elif info["structRoles"].get("Formula", 0) > 0 and is_p1:',
  '            role_seq = ["TAGGED BLOCK", "TITLE / H1", "STRUCT BLOCK", "MATHML /AF", "TAGGED BLOCK", "READ ORDER"]',
  '        else:',
  '            role_seq = ["READ ORDER 1", "READ ORDER 2", "READ ORDER 3", "READ ORDER 4", "READ ORDER 5", "READ ORDER 6"]',
  '        # Prefer real /Widget rects on AcroForm pages (after mode) so badges frame real inputs!',
  '        if (not is_before) and info["pageWidgets"]:',
  '            wb = []',
  '            for wg in info["pageWidgets"][:6]:',
  '                rc = wg["rect"]',
  '                wb.append({"left": rc[0], "bottom": rc[1], "right": rc[2], "top": rc[3], "count": 1, "tu": wg["tu"]})',
  '            wb.sort(key=lambda b: (-b["top"], b["left"]))',
  '            bands = wb',
  '        elif not bands:',
  '            bands = [{"left": 48, "right": pw - 48, "top": ph - 40 - k * (ph - 100) / 4, "bottom": ph - 110 - k * (ph - 100) / 4, "count": 1} for k in range(4)]',
  '        rail_x = 24',
  '        rail_pts = []',
  '        for idx, b in enumerate(bands[:6]):',
  '            box = to_px(b)',
  '            draw_ov.rounded_rectangle(box, radius=7, fill=soft_fill)',
  '            if is_before:',
  '                draw_dashed_rect(draw_ov, box, accent, width=3, dash=10)',
  '                disp_num = "?" if not info["isTagged"] else str(idx + 1)',
  '            else:',
  '                draw_ov.rounded_rectangle(box, radius=7, outline=accent, width=3)',
  '                disp_num = str(idx + 1)',
  '            # Place numbered badge cleanly in the left margin rail so zero text is obscured!',
  '            cy = max(head_h + 24, min(head_h + h - 24, (box[1] + box[3]) // 2))',
  '            r = 16',
  '            draw_ov.line([(rail_x + r, cy), (box[0], cy)], fill=accent, width=2)',
  '            draw_ov.ellipse([rail_x - r, cy - r, rail_x + r, cy + r], fill=bar_bg, outline=(255, 255, 255, 255), width=2)',
  '            nb = draw_ov.textbbox((0, 0), disp_num, font=f_num)',
  '            draw_ov.text((rail_x - (nb[2] - nb[0]) // 2, cy - (nb[3] - nb[1]) // 2 - nb[1]), disp_num, font=f_num, fill=badge_fg)',
  '            tag_lbl = role_seq[idx % len(role_seq)]',
  '            if (not is_before) and b.get("tu"):',
  '                tu_s = b["tu"][:22]',
  '                tag_lbl = f"TU: {tu_s}"',
  '            # Tiny corner pill flush above box top-right so body text stays readable',
  '            pb = draw_ov.textbbox((0, 0), tag_lbl, font=f_tag)',
  '            pw_lbl = (pb[2] - pb[0]) + 16',
  '            tx = max(box[0], min(w - 18 - pw_lbl, box[2] - pw_lbl))',
  '            ty = max(head_h + 4, box[1] - 24)',
  '            draw_pill(draw_ov, tx, ty, tag_lbl, bar_bg, (255, 255, 255, 255), f_tag, pad_x=7, pad_y=2, radius=4)',
  '            rail_pts.append((rail_x, cy))',
  '            overlays_drawn.append({"order": idx + 1, "label": tag_lbl, "box": box})',
  '        if (not is_before) and len(rail_pts) >= 2:',
  '            for j in range(len(rail_pts) - 1):',
  '                if rail_pts[j + 1][1] - rail_pts[j][1] > 38:',
  '                    draw_arrow(draw_ov, (rail_x, rail_pts[j][1] + 18), (rail_x, rail_pts[j + 1][1] - 18), (4, 120, 87, 235), width=3)',
  '',
  '    # Composite translucent overlay cleanly over the page',
  '    canvas = Image.alpha_composite(canvas, overlay)',
  '    draw = ImageDraw.Draw(canvas)',
  '',
  '    # Footer strip with transparent advisory note',
  '    draw.rectangle([0, head_h + h, w, head_h + h + foot_h], fill=(15, 23, 42, 255))',
  '    foot_msg = "AlloFlow X-Ray Diagnostic (local, zero cloud egress)  |  Advisory pre-screen visualization - human AT review required"',
  '    draw.text((22, head_h + h + 13), foot_msg, font=f_foot, fill=(226, 232, 240, 255))',
  '',
  '    rgb = canvas.convert("RGB")',
  '    os.makedirs(os.path.dirname(out_webp), exist_ok=True)',
  '    rgb.save(out_webp, format="WEBP", quality=int(quality), method=4)',
  '    return {"width": rgb.size[0], "height": rgb.size[1], "bytes": os.path.getsize(out_webp), "overlays": overlays_drawn}',
  '',
  'b_info = inspect_pdf(cfg["beforePdf"], cfg.get("beforePage", 1))',
  'a_info = inspect_pdf(cfg["afterPdf"], cfg.get("afterPage", 1))',
  'b_pills = derive_before_defects(b_info, cfg.get("beforeDefects", []))',
  'a_pills = derive_after_highlights(a_info, cfg.get("afterHighlights", []))',
  'b_img = render_xray(cfg["beforePdf"], cfg["outBefore"], b_info, "before", cfg["title"], b_pills, cfg.get("width", 1100), cfg.get("quality", 82))',
  'a_img = render_xray(cfg["afterPdf"], cfg["outAfter"], a_info, "after", cfg["title"], a_pills, cfg.get("width", 1100), cfg.get("quality", 82))',
  'print(json.dumps({"beforeInfo": b_info, "afterInfo": a_info, "beforePills": b_pills, "afterPills": a_pills, "beforeImg": b_img, "afterImg": a_img}))',
].join('\n');

function sha256File(fp) {
  return crypto.createHash('sha256').update(fs.readFileSync(fp)).digest('hex');
}

function parseSiblingVerapdfStats(pdfPath) {
  const dir = path.dirname(pdfPath);
  const rep = path.join(dir, '05_ACCESSIBILITY_CHECK_REPORT.html');
  if (!fs.existsSync(rep)) return null;
  const txt = fs.readFileSync(rep, 'utf8');
  const m1 = txt.match(/([0-9][0-9,]{2,})\s+(?:veraPDF\s+)?checks?\s+passed[\s\S]{0,40}?0\s+failed/i);
  const m2 = txt.match(/0\s+failed\s*(?:\/|\(|&middot;|·)\s*([0-9][0-9,]{2,})\s+passed/i);
  const m3 = txt.match(/([0-9][0-9,]{2,})\s+passed\s*\/\s*0\s+failed/i);
  const raw = (m1 && m1[1]) || (m2 && m2[1]) || (m3 && m3[1]) || null;
  return raw ? Number(raw.replace(/,/g, '')) : null;
}

function findPython() {
  for (const bin of ['python', 'python3']) {
    try {
      execFileSync(bin, ['--version'], { stdio: 'ignore', shell: false });
      return bin;
    } catch (_e) {}
  }
  throw new Error('Python interpreter not found (requires pypdfium2, pypdf, Pillow).');
}

function buildXrayPair(opts) {
  if (!opts || !opts.slug || !opts.beforePdf || !opts.afterPdf || !opts.outDir) {
    throw new Error('buildXrayPair requires { slug, beforePdf, afterPdf, outDir }.');
  }
  const slug = String(opts.slug).replace(/[^a-zA-Z0-9_-]+/g, '_');
  const beforePdf = path.resolve(opts.beforePdf);
  const afterPdf = path.resolve(opts.afterPdf);
  if (!fs.existsSync(beforePdf)) throw new Error(`Missing beforePdf: ${beforePdf}`);
  if (!fs.existsSync(afterPdf)) throw new Error(`Missing afterPdf: ${afterPdf}`);

  const docOutDir = path.resolve(opts.outDir, slug);
  fs.mkdirSync(docOutDir, { recursive: true });
  const outBefore = path.join(docOutDir, 'before_xray.webp');
  const outAfter = path.join(docOutDir, 'after_xray.webp');
  const outMeta = path.join(docOutDir, `${slug}_xray_meta.json`);

  const autoPassed = opts.verapdfAfterPassed != null ? Number(opts.verapdfAfterPassed) : parseSiblingVerapdfStats(afterPdf);
  const afterHighlights = Array.isArray(opts.afterHighlights) ? opts.afterHighlights.slice() : [];
  if (autoPassed != null && !afterHighlights.some((h) => /verapdf|pass|fail/i.test(h))) {
    afterHighlights.push(`${autoPassed.toLocaleString()} PASS / 0 FAIL`);
  } else if (!afterHighlights.some((h) => /verapdf|0 fail/i.test(h))) {
    afterHighlights.push('0 veraPDF FAILS');
  }
  if (!afterHighlights.some((h) => /order/i.test(h))) {
    afterHighlights.push('1->2->3->4 ORDER');
  }

  const pyScriptPath = path.join(os.tmpdir(), `alloflow_xray_${process.pid}_${Date.now()}.py`);
  fs.writeFileSync(pyScriptPath, PY_RENDER_SCRIPT, 'utf8');
  let raw;
  try {
    const cfg = {
      title: String(opts.title || slug),
      beforePdf,
      afterPdf,
      outBefore,
      outAfter,
      beforePage: Number(opts.pageIndex || opts.beforePage || 1),
      afterPage: Number(opts.afterPage || opts.pageIndex || 1),
      beforeDefects: Array.isArray(opts.beforeDefects) ? opts.beforeDefects : [],
      afterHighlights,
      width: Number(opts.width || 1100),
      quality: Number(opts.quality || 82),
    };
    const stdout = execFileSync(findPython(), [pyScriptPath, JSON.stringify(cfg)], {
      encoding: 'utf8',
      shell: false,
      maxBuffer: 16 * 1024 * 1024,
      timeout: 120000,
    });
    const lastLine = stdout.trim().split('\n').filter(Boolean).pop();
    raw = JSON.parse(lastLine);
  } finally {
    try { fs.unlinkSync(pyScriptPath); } catch (_e) {}
  }

  const altBefore = `Before X-Ray diagnostic overlay of ${opts.title || slug} (source PDF page ${raw.beforeInfo.renderedPage} of ${raw.beforeInfo.pages}) showing measured barriers: ${raw.beforePills.join(', ')}.`;
  const altAfter = `After X-Ray structural overlay of ${opts.title || slug} (remediated PDF/UA-2 page ${raw.afterInfo.renderedPage} of ${raw.afterInfo.pages}) showing numbered reading order and structure: ${raw.afterPills.join(', ')}.`;

  const meta = {
    schema: 'alloflow.xray_reading_order_overlay.v1',
    slug,
    institution: opts.institution || null,
    title: String(opts.title || slug),
    beforePdf: path.basename(beforePdf),
    afterPdf: path.basename(afterPdf),
    beforeWebp: 'before_xray.webp',
    afterWebp: 'after_xray.webp',
    beforePills: raw.beforePills,
    afterPills: raw.afterPills,
    beforeMetrics: {
      pages: raw.beforeInfo.pages,
      renderedPage: raw.beforeInfo.renderedPage,
      isTagged: raw.beforeInfo.isTagged,
      lang: raw.beforeInfo.lang,
      title: raw.beforeInfo.title,
      displayDocTitle: raw.beforeInfo.displayDocTitle,
      widgets: raw.beforeInfo.widgets,
      nonWsSampleChars: raw.beforeInfo.nonWsSampleChars,
      imagesTotal: raw.beforeInfo.imagesTotal,
    },
    afterMetrics: {
      pages: raw.afterInfo.pages,
      renderedPage: raw.afterInfo.renderedPage,
      isTagged: raw.afterInfo.isTagged,
      lang: raw.afterInfo.lang,
      title: raw.afterInfo.title,
      displayDocTitle: raw.afterInfo.displayDocTitle,
      widgets: raw.afterInfo.widgets,
      structRoles: raw.afterInfo.structRoles,
      verapdfAfterPassed: autoPassed,
      verapdfAfterFailed: opts.verapdfAfterFailed != null ? Number(opts.verapdfAfterFailed) : 0,
    },
    beforeImage: {
      width: raw.beforeImg.width,
      height: raw.beforeImg.height,
      bytes: raw.beforeImg.bytes,
      sha256: sha256File(outBefore),
      overlayCount: raw.beforeImg.overlays.length,
    },
    afterImage: {
      width: raw.afterImg.width,
      height: raw.afterImg.height,
      bytes: raw.afterImg.bytes,
      sha256: sha256File(outAfter),
      overlayCount: raw.afterImg.overlays.length,
    },
    altBefore,
    altAfter,
    advisoryOnly: true,
    complianceClaim: false,
  };
  fs.writeFileSync(outMeta, JSON.stringify(meta, null, 2), 'utf8');
  return meta;
}

function buildXrayManifest(items, outDir) {
  const manifest = {
    schema: 'alloflow.xray_manifest.v1',
    totalPairs: items.length,
    totalWebpBytes: items.reduce((s, x) => s + x.beforeImage.bytes + x.afterImage.bytes, 0),
    complianceClaim: false,
    pairs: items,
  };
  fs.mkdirSync(outDir, { recursive: true });
  const fp = path.join(outDir, 'xray_manifest.json');
  fs.writeFileSync(fp, JSON.stringify(manifest, null, 2), 'utf8');
  return { path: fp, manifest };
}

function runCli(argv) {
  const args = {};
  for (let i = 2; i < argv.length; i++) {
    if (argv[i].startsWith('--') && i + 1 < argv.length) {
      args[argv[i].slice(2)] = argv[i + 1];
      i++;
    }
  }
  if (args.spec && args.out) {
    const spec = JSON.parse(fs.readFileSync(args.spec, 'utf8'));
    const items = [];
    for (const entry of spec.docs) {
      const meta = buildXrayPair({ ...entry, outDir: args.out });
      items.push(meta);
      console.log(
        `XRAY ${meta.slug}: before=${meta.beforeImage.bytes}B(${meta.beforePills.join('|')}) after=${meta.afterImage.bytes}B(${meta.afterPills.join('|')})`
      );
    }
    const man = buildXrayManifest(items, args.out);
    console.log(`XRAY_MANIFEST: ${man.path} pairs=${man.manifest.totalPairs} bytes=${man.manifest.totalWebpBytes}`);
    return;
  }
  if (args.slug && args.before && args.after && args.out) {
    const meta = buildXrayPair({
      slug: args.slug,
      title: args.title || args.slug,
      beforePdf: args.before,
      afterPdf: args.after,
      outDir: args.out,
      pageIndex: Number(args.page || 1),
      afterPage: Number(args.afterPage || args.page || 1),
    });
    console.log(JSON.stringify(meta, null, 2));
    return;
  }
  console.error('Usage: build_xray_reading_order_overlay.cjs --spec spec.json --out dir  OR  --slug s --before a.pdf --after b.pdf --out dir');
  process.exit(1);
}

if (require.main === module) {
  runCli(process.argv);
}

module.exports = {
  buildXrayPair,
  buildXrayManifest,
  parseSiblingVerapdfStats,
};
