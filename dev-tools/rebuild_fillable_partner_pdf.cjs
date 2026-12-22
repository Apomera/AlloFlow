#!/usr/bin/env node
'use strict';

/**
 * Rebuild Fillable Partner PDF/UA-2 Forms (Wave 43).
 *
 * Extracts real /AcroForm field schemas (text, checkbox, radio groups, select/choice,
 * signature placeholders, tooltips, page numbers) from authentic government/library
 * PDFs via pypdf, generates semantic WCAG 2.2 AA fillable HTML5 via
 * `desktop/mcp/remediation_fillable_form.cjs`, renders live interactive PDF/UA-2
 * widgets via `desktop/mcp/remediation_chromium_pdf.cjs` (auto-invoking
 * `remediation_acroform_overlay.cjs`), verifies output /AcroForm field count > 0,
 * and optionally validates PDF/UA-2 compliance via veraPDF.
 */

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { execFileSync } = require('node:child_process');

const MCP_DIR = path.resolve(__dirname, '..', 'desktop', 'mcp');
const FillableForm = require(path.join(MCP_DIR, 'remediation_fillable_form.cjs'));
const ChromiumPdf = require(path.join(MCP_DIR, 'remediation_chromium_pdf.cjs'));

const EXTRACT_PY = [
  'import json, sys',
  'from pypdf import PdfReader',
  'path = sys.argv[1]',
  'r = PdfReader(path)',
  'def s(v):',
  '    return "" if v is None else str(v)',
  'def resolve(obj):',
  '    try: return obj.get_object()',
  '    except Exception: return obj',
  'fields = []',
  'radio_groups = {}',
  'seen_keys = set()',
  'for p_idx, page in enumerate(r.pages):',
  '    annots = page.get("/Annots")',
  '    if not annots: continue',
  '    for a_ref in resolve(annots):',
  '        a = resolve(a_ref)',
  '        if s(a.get("/Subtype")) != "/Widget": continue',
  '        parent = resolve(a.get("/Parent")) if a.get("/Parent") else None',
  '        ft = s(a.get("/FT") or (parent.get("/FT") if parent else ""))',
  '        ff = int(a.get("/Ff") or (parent.get("/Ff") if parent else 0) or 0)',
  '        if ft == "/Btn" and (ff & (1 << 16)): continue',
  '        t = s(a.get("/T") or (parent.get("/T") if parent else "")).strip()',
  '        tu = s(a.get("/TU") or (parent.get("/TU") if parent else "")).strip()',
  '        rect = [round(float(x), 2) for x in (resolve(a.get("/Rect")) or [0,0,0,0])]',
  '        required = bool(ff & (1 << 1))',
  '        readonly = bool(ff & (1 << 0))',
  '        multiline = bool(ft == "/Tx" and (ff & (1 << 12)))',
  '        is_radio = bool(ft == "/Btn" and (ff & (1 << 15)))',
  '        is_sig = (ft == "/Sig")',
  '        if is_radio and t:',
  '            g = radio_groups.setdefault(t, {"page": p_idx + 1, "name": t, "label": tu or t, "type": "radio-group", "required": required, "options": [], "y": rect[3]})',
  '            ap = resolve(a.get("/AP")) if a.get("/AP") else None',
  '            n_ap = resolve(ap.get("/N")) if ap and ap.get("/N") else None',
  '            opt_label = ""',
  '            if hasattr(n_ap, "keys"):',
  '                for k in n_ap.keys():',
  '                    ks = str(k).lstrip("/")',
  '                    if ks != "Off": opt_label = ks; break',
  '            g["options"].append(opt_label or f"Option {len(g[\"options\"]) + 1}")',
  '            continue',
  '        opts = []',
  '        if ft == "/Ch":',
  '            raw_opts = resolve(a.get("/Opt") or (parent.get("/Opt") if parent else None))',
  '            if raw_opts:',
  '                for item in raw_opts:',
  '                    it = resolve(item)',
  '                    if isinstance(it, list) and len(it) >= 2: opts.append({"value": s(it[0]), "label": s(it[1])})',
  '                    else: opts.append(s(it))',
  '        if not t: t = f"field_p{p_idx+1}_{len(fields)+1}"',
  '        key = f"{p_idx+1}:{t}:{rect[0]}:{rect[1]}"',
  '        if key in seen_keys: continue',
  '        seen_keys.add(key)',
  '        ftype = "text"',
  '        if ft == "/Btn": ftype = "checkbox"',
  '        elif ft == "/Ch": ftype = "select"',
  '        elif multiline: ftype = "textarea"',
  '        label = tu or t.replace("_", " ").strip()',
  '        hint = ""',
  '        if is_sig: hint = "Signature placeholder — print/sign or apply digital signature externally."',
  '        fields.append({"page": p_idx + 1, "name": t, "label": label, "type": ftype, "required": required, "readonly": readonly, "options": opts, "hint": hint, "signature": is_sig, "y": rect[3], "x": rect[0]})',
  'for g in radio_groups.values():',
  '    fields.append({"page": g["page"], "name": g["name"], "label": g["label"], "type": "radio-group", "required": g["required"], "options": g["options"], "hint": "", "signature": False, "y": g["y"], "x": 0})',
  'fields.sort(key=lambda f: (f["page"], -f["y"], f["x"]))',
  'page_texts = [((p.extract_text() or "").strip()[:600]) for p in r.pages]',
  'print(json.dumps({"pageCount": len(r.pages), "fields": fields, "pageTexts": page_texts}, ensure_ascii=False))',
].join('\n');

const VERIFY_PY = [
  'import json, sys',
  'from pypdf import PdfReader',
  'r = PdfReader(sys.argv[1])',
  'af = r.trailer["/Root"].get("/AcroForm")',
  'flds = r.get_fields() or {}',
  'widgets = 0',
  'for p in r.pages:',
  '    annots = p.get("/Annots")',
  '    if not annots: continue',
  '    for a_ref in annots.get_object():',
  '        if str(a_ref.get_object().get("/Subtype")) == "/Widget": widgets += 1',
  'print(json.dumps({"pages": len(r.pages), "hasAcroForm": bool(af), "fields": len(flds), "widgets": widgets}))',
].join('\n');

function runPythonJson(code, filePath) {
  let lastErr = null;
  for (const bin of ['python', 'python3']) {
    try {
      const out = execFileSync(bin, ['-c', code, filePath], {
        encoding: 'utf8',
        shell: false,
        maxBuffer: 16 * 1024 * 1024,
      });
      return JSON.parse(out.trim());
    } catch (err) {
      lastErr = err;
    }
  }
  throw new Error(`Python pypdf execution failed: ${lastErr && lastErr.message ? lastErr.message : String(lastErr)}`);
}

function extractPdfFormSchema(originalPdfPath) {
  const abs = path.resolve(String(originalPdfPath || ''));
  if (!fs.existsSync(abs) || !fs.statSync(abs).isFile()) {
    throw new Error(`Source PDF not found: ${abs}`);
  }
  const raw = runPythonJson(EXTRACT_PY, abs);
  return {
    sourcePdfPath: abs,
    pageCount: raw.pageCount || 0,
    fields: Array.isArray(raw.fields) ? raw.fields : [],
    pageTexts: Array.isArray(raw.pageTexts) ? raw.pageTexts : [],
  };
}

function verifyPdfAcroForm(pdfPath) {
  return runPythonJson(VERIFY_PY, path.resolve(String(pdfPath)));
}

function inferFriendlyLabel(rawLabel, idx) {
  const cleaned = String(rawLabel || '').replace(/\s+/g, ' ').trim();
  if (!cleaned) return `Form Field ${idx + 1}`;
  return cleaned;
}

function buildFillableHtmlFromSchema(schema, opts = {}) {
  if (!schema || !Array.isArray(schema.fields) || schema.fields.length === 0) {
    throw new Error('no_acroform_fields_found');
  }
  const byPage = new Map();
  for (const f of schema.fields) {
    const p = Number.isInteger(f.page) && f.page >= 1 ? f.page : 1;
    if (!byPage.has(p)) byPage.set(p, []);
    byPage.get(p).push(f);
  }
  const sections = [];
  let seq = 0;
  for (const [pageNum, list] of Array.from(byPage.entries()).sort((a, b) => a[0] - b[0])) {
    const fields = list.map((f) => {
      const idx = seq++;
      const type = ['text', 'email', 'tel', 'date', 'number', 'url', 'textarea', 'select', 'checkbox', 'checkbox-group', 'radio-group'].includes(f.type)
        ? f.type
        : 'text';
      const entry = {
        id: `pf_p${pageNum}_${idx + 1}`,
        name: f.name || `field_${idx + 1}`,
        label: inferFriendlyLabel(f.label, idx),
        type,
        required: Boolean(f.required),
      };
      if (f.hint) entry.hint = String(f.hint);
      if (type === 'select' || type === 'radio-group' || type === 'checkbox-group') {
        entry.options = Array.isArray(f.options) && f.options.length > 0 ? f.options : ['Option 1'];
      }
      return entry;
    });
    sections.push({
      id: `form_page_${pageNum}`,
      legend: schema.pageCount > 1 ? `Page ${pageNum} of ${schema.pageCount}` : 'Form Fields',
      description: opts.sectionDescription || `Interactive form fields mapped directly from source PDF page ${pageNum}.`,
      fields,
    });
  }

  return FillableForm.generateAccessibleFillableFormHtml({
    title: opts.title || 'Accessible Fillable Form',
    subtitle: opts.subtitle || 'Interactive WCAG 2.2 AA web form paired with a fillable PDF/UA-2 AcroForm.',
    orgName: opts.organization || opts.orgName || 'Public Organization',
    lang: opts.lang || 'en',
    sourceUrl: opts.sourceUrl || '',
    sourceFindingNote: opts.sourceFindingNote || `Mapped ${schema.fields.length} interactive field(s) across ${schema.pageCount} page(s) from the original PDF AcroForm schema. Review labels and instructions before official publication.`,
    backHref: opts.backHref || 'index.html',
    backLabel: opts.backLabel || 'Back to Showcase',
    sections,
  });
}

function loadPlaywright() {
  const candidates = [
    'playwright',
    path.join(MCP_DIR, 'runtime', 'node_modules', 'playwright'),
    path.resolve(__dirname, '..', 'node_modules', 'playwright'),
  ];
  for (const c of candidates) {
    try { return require(c); } catch (_) {}
  }
  throw new Error('Playwright is unavailable for fillable PDF/UA-2 rendering.');
}

function atomicWrite(filePath, content) {
  const dest = path.resolve(filePath);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  const tmp = `${dest}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, content);
  fs.renameSync(tmp, dest);
  return dest;
}

async function rebuildFillablePartnerPdf(opts = {}) {
  const o = opts || {};
  if (!o.originalPdfPath) throw new Error('originalPdfPath is required');
  const schema = extractPdfFormSchema(o.originalPdfPath);
  if (schema.fields.length === 0) {
    throw new Error('Source PDF contains zero interactive /AcroForm fields.');
  }
  const html = buildFillableHtmlFromSchema(schema, o);
  const htmlBuf = Buffer.from(html, 'utf8');
  const htmlPath = o.outHtmlPath ? atomicWrite(o.outHtmlPath, htmlBuf) : null;

  let pdfBuf = null;
  let pdfPath = null;
  let acroVerify = null;
  let verapdf = null;

  if (o.outPdfPath || o.renderPdf !== false) {
    // Strip client-side <script> validation/download logic for static print-to-PDF/UA-2 rendering
    // while keeping the full interactive JS version in outHtmlPath and preserving all <input>/<select>/<textarea> controls.
    const pdfHtml = html
      .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
      .replace(/<div class="actions"[^>]*>[\s\S]*?<\/div>/i, '')
      .replace(/<p[^>]*id="statusBanner"[^>]*>[\s\S]*?<\/p>/i, '')
      .replace(/<div[^>]*id="errorSummary"[^>]*>[\s\S]*?<\/div>/i, '');
    const ownsBrowser = !o.browser;
    const browser = o.browser || await loadPlaywright().chromium.launch({ headless: true });
    try {
      const rendered = await ChromiumPdf.renderHtmlToTaggedPdf(browser, pdfHtml, {
        title: o.title || 'Accessible Fillable Form',
        lang: o.lang || 'en',
        pdfuaPart: 2,
        interactiveForms: true,
      });
      pdfBuf = Buffer.from(rendered.bytes || rendered.pdfBytes || rendered);
    } finally {
      if (ownsBrowser) await browser.close();
    }
    if (o.outPdfPath) {
      pdfPath = atomicWrite(o.outPdfPath, pdfBuf);
      acroVerify = verifyPdfAcroForm(pdfPath);
      if (!acroVerify.hasAcroForm || acroVerify.fields < 1) {
        throw new Error(`Rendered PDF is missing interactive /AcroForm fields: ${JSON.stringify(acroVerify)}`);
      }
      if (o.verifyVerapdf !== false) {
        const Driver = require(path.join(MCP_DIR, 'remediation_headless_driver.cjs'));
        const drv = Driver.createDriver({});
        try {
          const vp = await drv.validatePdfUaCli({ filePath: pdfPath, profile: 'ua2' });
          verapdf = {
            compliant: vp.failedRules === 0 && vp.failedChecks === 0,
            failedRules: vp.failedRules,
            failedChecks: vp.failedChecks,
            passedRules: vp.passedRules,
            passedChecks: vp.passedChecks,
          };
        } finally {
          await drv.close();
        }
      }
    }
  }

  const sha = (buf) => crypto.createHash('sha256').update(buf).digest('hex');
  return {
    ok: true,
    sourcePdfPath: schema.sourcePdfPath,
    sourcePages: schema.pageCount,
    sourceFieldCount: schema.fields.length,
    outHtmlPath: htmlPath,
    htmlBytes: htmlBuf.length,
    htmlSha256: sha(htmlBuf),
    outPdfPath: pdfPath,
    pdfBytes: pdfBuf ? pdfBuf.length : null,
    pdfSha256: pdfBuf ? sha(pdfBuf) : null,
    outputAcroForm: acroVerify,
    verapdf,
    advisoryOnly: true,
    complianceClaim: false,
  };
}

function parseArgs(argv) {
  const flags = {};
  for (let i = 0; i < argv.length; i += 1) {
    const k = argv[i];
    if (k === '--no-verapdf') flags.verifyVerapdf = false;
    else if (k === '--json') flags.json = true;
    else if (k === '--orig' && argv[i + 1]) flags.originalPdfPath = argv[++i];
    else if (k === '--out-html' && argv[i + 1]) flags.outHtmlPath = argv[++i];
    else if (k === '--out-pdf' && argv[i + 1]) flags.outPdfPath = argv[++i];
    else if (k === '--title' && argv[i + 1]) flags.title = argv[++i];
    else if (k === '--lang' && argv[i + 1]) flags.lang = argv[++i];
    else if (k === '--org' && argv[i + 1]) flags.organization = argv[++i];
    else if (k === '--source-url' && argv[i + 1]) flags.sourceUrl = argv[++i];
  }
  return flags;
}

if (require.main === module) {
  const args = parseArgs(process.argv.slice(2));
  if (!args.originalPdfPath || !args.outHtmlPath || !args.outPdfPath) {
    console.error('Usage: node dev-tools/rebuild_fillable_partner_pdf.cjs --orig <in.pdf> --out-html <out.html> --out-pdf <out.pdf> [--title "..."] [--lang en] [--org "..."] [--source-url "..."] [--no-verapdf] [--json]');
    process.exit(2);
  }
  rebuildFillablePartnerPdf(args)
    .then((res) => {
      if (args.json) process.stdout.write(JSON.stringify(res, null, 2) + '\n');
      else console.log(`Rebuilt fillable PDF/UA-2: ${res.sourceFieldCount} source fields -> ${res.outputAcroForm.fields} live PDF fields (${res.outputAcroForm.widgets} widgets).`);
    })
    .catch((err) => {
      console.error('[rebuild-fillable-partner-pdf] ERROR:', err && err.message ? err.message : String(err));
      process.exitCode = 1;
    });
}

module.exports = {
  extractPdfFormSchema,
  buildFillableHtmlFromSchema,
  verifyPdfAcroForm,
  rebuildFillablePartnerPdf,
};
