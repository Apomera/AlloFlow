'use strict';

/**
 * Self-test fixture/reply generators, deterministic WCAG contrast repair,
 * source PDF visual theme extraction/application, and HTML section stitching
 * helpers extracted from remediation_headless_driver.cjs.
 */

const AccessibleHtmlEdit = require('./accessible_html_edit.cjs');

const SELFTEST_MARKER = 'AlloFlow connector self test document';
const SELFTEST_BODY_LINE = 'This born-digital verification fixture confirms deterministic text extraction and tagged PDF output.';

function buildSelfTestPdf() {
  const body = '/P <</MCID 0>> BDC\nBT /F1 10 Tf 72 700 Td (' + SELFTEST_MARKER + ') Tj 0 -20 Td (' + SELFTEST_BODY_LINE + ') Tj ET\nEMC\n';
  const glyphStream = '500 0 0 0 500 650 d1\n50 0 400 600 re f\n';
  const spaceStream = '280 0 0 0 280 650 d1\n';
  const toUnicodeStream = [
    '/CIDInit /ProcSet findresource begin',
    '12 dict begin',
    'begincmap',
    '/CIDSystemInfo <</Registry (Adobe) /Ordering (UCS) /Supplement 0>> def',
    '/CMapName /Adobe-Identity-UCS def',
    '/CMapType 2 def',
    '1 begincodespacerange',
    '<20> <7E>',
    'endcodespacerange',
    '1 beginbfrange',
    '<20> <7E> <0020>',
    'endbfrange',
    'endcmap',
    'CMapName currentdict /CMap defineresource pop',
    'end',
    'end\n',
  ].join('\n');
  const winAnsiGlyphName = (code) => {
    if (code === 32) return 'space';
    if (code === 45) return 'hyphen';
    if (code === 46) return 'period';
    if ((code >= 65 && code <= 90) || (code >= 97 && code <= 122)) return String.fromCharCode(code);
    return null;
  };
  const usedCodes = new Set();
  for (const ch of (SELFTEST_MARKER + SELFTEST_BODY_LINE)) usedCodes.add(ch.charCodeAt(0));
  const charProcEntries = [];
  for (const code of Array.from(usedCodes).sort((a, b) => a - b)) {
    const name = winAnsiGlyphName(code);
    if (name) charProcEntries.push('/' + name + ' ' + (code === 32 ? '9' : '8') + ' 0 R');
  }
  const widths = Array.from({ length: 126 - 32 + 1 }, (_, i) => (i === 0 ? 280 : 500)).join(' ');
  const objs = [
    null,
    '<</Type/Catalog/Pages 2 0 R/MarkInfo<</Marked true>>/StructTreeRoot 6 0 R>>',
    '<</Type/Pages/Kids[3 0 R]/Count 1>>',
    '<</Type/Page/Parent 2 0 R/MediaBox[0 0 612 792]/Resources<</Font<</F1 5 0 R>>>>/Contents 4 0 R/StructParents 0>>',
    '<</Length ' + Buffer.byteLength(body, 'latin1') + '>>\nstream\n' + body + 'endstream',
    '<</Type/Font/Subtype/Type3/FontBBox[0 0 500 650]/FontMatrix[0.001 0 0 0.001 0 0]/CharProcs<<' + charProcEntries.join(' ') + '>>/Encoding/WinAnsiEncoding/FirstChar 32/LastChar 126/Widths[' + widths + ']/ToUnicode 10 0 R>>',
    '<</Type/StructTreeRoot/K 7 0 R/ParentTree<</Nums[0 [7 0 R]]>>>>',
    '<</Type/StructElem/S/P/P 6 0 R/Pg 3 0 R/K[0]>>',
    '<</Length ' + Buffer.byteLength(glyphStream, 'latin1') + '>>\nstream\n' + glyphStream + 'endstream',
    '<</Length ' + Buffer.byteLength(spaceStream, 'latin1') + '>>\nstream\n' + spaceStream + 'endstream',
    '<</Length ' + Buffer.byteLength(toUnicodeStream, 'latin1') + '>>\nstream\n' + toUnicodeStream + 'endstream',
  ];
  let out = '%PDF-1.4\n';
  const offsets = [];
  for (let i = 1; i < objs.length; i++) {
    offsets[i] = Buffer.byteLength(out, 'latin1');
    out += i + ' 0 obj\n' + objs[i] + '\nendobj\n';
  }
  const xrefStart = Buffer.byteLength(out, 'latin1');
  out += 'xref\n0 ' + objs.length + '\n0000000000 65535 f \n';
  for (let i = 1; i < objs.length; i++) out += String(offsets[i]).padStart(10, '0') + ' 00000 n \n';
  out += 'trailer\n<</Size ' + objs.length + '/Root 1 0 R>>\nstartxref\n' + xrefStart + '\n%%EOF\n';
  return Buffer.from(out, 'latin1');
}

const SELFTEST_AUDIT_PDF = JSON.stringify({
  score: 70, summary: 'self-test scripted PDF audit', confidence: 'high', documentLanguage: 'en',
  pageCount: 1, hasSearchableText: true, hasImages: false, hasTables: false, hasForms: false,
  critical: [],
  serious: [{ ruleId: 'document-title', claimKind: 'absence', issue: 'The document has no title entry.', wcag: '2.4.2', count: 1, location: 'document' }],
  moderate: [], minor: [], passes: ['document has a language'],
});

const SELFTEST_AUDIT_HTML = JSON.stringify({
  score: 95, summary: 'self-test scripted HTML audit',
  issues: [],
  passes: ['document has a language', 'document has a descriptive title', 'one h1 heading', 'main landmark present'],
});

function selfTestReply(prompt) {
  if (/Reply with exactly: OK/.test(prompt)) return 'OK';
  if (/accessibility auditor for educational documents/i.test(prompt) || /SLICE CONTEXT/i.test(prompt)) return SELFTEST_AUDIT_PDF;
  if (/Audit this HTML/i.test(prompt)) return SELFTEST_AUDIT_HTML;
  if (/Return ONLY a JSON array/i.test(prompt)) {
    return JSON.stringify([
      { type: 'h1', text: SELFTEST_MARKER, id: 'self-test' },
      { type: 'p', text: SELFTEST_BODY_LINE, id: 'self-test-body' },
    ]);
  }
  if (/Extract ALL text content/i.test(prompt)) return '# ' + SELFTEST_MARKER + '\n\n' + SELFTEST_BODY_LINE;
  if (/raw HTML only|do NOT wrap in JSON|Return the COMPLETE fixed HTML|Return ONLY the fixed fragment/i.test(prompt)) {
    return '<h1>' + SELFTEST_MARKER + '</h1><p>' + SELFTEST_BODY_LINE + '</p>';
  }
  if (/JSON array/i.test(prompt)) return '[]';
  if (/\bJSON\b/i.test(prompt)) return '{}';
  return '<h1>' + SELFTEST_MARKER + '</h1><p>' + SELFTEST_BODY_LINE + '</p>';
}

function classifySelfTestFailure(message) {
  const m = String(message || '');
  if (/Pipeline module file\(s\) missing/i.test(m)) return { stage: 'assets', hint: 'The pipeline module files are missing from the assets directory. Reinstall the connector, or set ALLOFLOW_MCP_ASSETS_DIR.' };
  if (/vendor (?:manifest|asset|bundle)|hash verification|integrity/i.test(m)) return { stage: 'assets', hint: 'A bundled vendor asset is missing or failed its integrity hash. Reinstall or rebuild the connector; do not bypass the integrity gate.' };
  if (/executable doesn't exist|Executable doesn't exist|browserType\.launch|playwright/i.test(m)) return { stage: 'browser', hint: 'Chromium could not launch. Run remediation_setup once (a ~200MB one-time download).' };
  if (/ALLO_DOCUMENT_EPOCH_REQUIRED|DocumentOwnershipError|ownership epoch/i.test(m)) return { stage: 'ownership-gate', hint: 'The pipeline refused an unstamped run: the driver is not publishing a document-ownership epoch this pipeline build accepts. Connector and pipeline are out of sync.' };
  if (/BASELINE_AUDIT_REQUIRED|BaselineAuditRequiredError|baseline accessibility audit/i.test(m)) return { stage: 'audit-contract', hint: 'The audit produced no usable evidence, so remediation refused to start. The pipeline\'s strict audit-reply contract has almost certainly changed underneath the connector.' };
  if (/waitForFunction|AlloModules|createDocPipeline/i.test(m)) return { stage: 'module-boot', hint: 'The pipeline modules loaded but did not expose the expected globals. Connector and pipeline are out of sync.' };
  return { stage: 'run', hint: 'The run failed after boot. See `error` for the pipeline\'s own message.' };
}

async function fixContrastPageFn(html) {
  const p = window.__mcpPipeline;
  const asHtml = (v, fallback) => (typeof v === 'string' ? v : (v && typeof v.html === 'string' ? v.html : fallback));
  const before = await p.runAxeAudit(html);
  const pass1 = asHtml(p.fixContrastViolations(html), html);
  const mid = await p.runAxeAudit(pass1);
  const pass2 = asHtml(p.fixAxeContrastViolationsTargeted(pass1, mid), pass1);
  const sanitizedRes = p.sanitizeStyleForWCAG(pass2);
  const sanitized = asHtml(sanitizedRes, pass2);
  const styleFixes = (sanitizedRes && typeof sanitizedRes.fixCount === 'number') ? sanitizedRes.fixCount : null;
  const after = await p.runAxeAudit(sanitized);

  const contrastNodes = (a) => {
    const pick = (arr) => (arr || []).filter((v) => /contrast/i.test(v.id || '')).reduce((n, v) => n + (v.nodes || 1), 0);
    return { violations: pick(a && a.violations), incomplete: pick(a && a.incomplete) };
  };
  return {
    html: sanitized,
    beforeViolations: before && before.totalViolations, afterViolations: after && after.totalViolations,
    beforeContrast: contrastNodes(before), afterContrast: contrastNodes(after),
    beforeScore: before && before.score, afterScore: after && after.score,
    styleFixes, changed: sanitized !== html,
    beforeViolationIds: ((before && before.violations) || []).map((v) => v.id),
    afterViolationIds: ((after && after.violations) || []).map((v) => v.id),
    evidence: 'styleFixes is the deterministic count of colour corrections applied by the pipeline. '
      + 'axe-core does NOT reliably detect contrast in this iframe harness (it reported none on text at ~1.6:1), '
      + 'so the axe numbers here are context, not proof that contrast improved. Verify visually or with a contrast checker.',
  };
}

const extractSourceVisualThemePageFn = async ({ b64, workers }) => {
  if (!b64 || !window.pdfjsLib || typeof window.pdfjsLib.getDocument !== 'function') return null;
  for (const w of (workers || [])) { try { window.pdfjsLib.GlobalWorkerOptions.workerSrc = w; break; } catch (_) {} }
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  const pdf = await window.pdfjsLib.getDocument({ data: bytes, isEvalSupported: false }).promise;
  try {
    const numPages = pdf.numPages || 0;
    if (numPages <= 0) return { error: 'PDF has 0 pages' };
    const samplePages = numPages <= 3
      ? Array.from({ length: numPages }, (_, i) => i + 1)
      : [1, 2, Math.max(3, Math.ceil(numPages / 2))];

    const NUM_BINS = 24;
    const makeBins = () => Array.from({ length: NUM_BINS }, () => ({ count: 0, richScore: 0, rSum: 0, gSum: 0, bSum: 0, richCount: 0, richRSum: 0, richGSum: 0, richBSum: 0, pastelCount: 0, pastelRSum: 0, pastelGSum: 0, pastelBSum: 0 }));
    const allBins = makeBins();
    const topBins = makeBins();
    let totalSampledPx = 0, flatChromaticPx = 0, topSampledPx = 0;
    let landscapePages = 0, widgetCount = 0;
    const allTextParts = [];
    const textItems = [];

    const rgbToHsl = (r, g, b) => {
      const rn = r / 255, gn = g / 255, bn = b / 255;
      const max = Math.max(rn, gn, bn), min = Math.min(rn, gn, bn);
      const l = (max + min) / 2;
      if (max === min) return [0, 0, l];
      const d = max - min;
      const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      let h = 0;
      if (max === rn) h = ((gn - bn) / d + (gn < bn ? 6 : 0));
      else if (max === gn) h = ((bn - rn) / d + 2);
      else h = ((rn - gn) / d + 4);
      return [h * 60, s, l];
    };
    const toHex = (r, g, b) => '#' + [r, g, b].map((n) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0')).join('');
    const classifyFont = (fontName, styleObj) => {
      const fam = String((styleObj && styleObj.fontFamily) || '').toLowerCase();
      const nm = String(fontName || '').toLowerCase();
      if (/\b(?:times|georgia|garamond|cambria|minion|palatino|baskerville|century|book|playfair|merriweather|caslon|didot|bodoni|charter|source\s*serif)\b/.test(nm + ' ' + fam)) return 'serif';
      if (/\b(?:arial|helvetica|calibri|inter|lato|roboto|montserrat|avenir|futura|gotham|proxima|verdana|tahoma|segoe|myriad|franklin|open\s*sans|source\s*sans|sans-serif)\b/.test(nm + ' ' + fam)) return 'sans';
      if (fam === 'serif') return 'serif';
      if (fam === 'sans-serif') return 'sans';
      return 'unknown';
    };

    for (const n of samplePages) {
      const pg = await pdf.getPage(n);
      try {
        const vp1 = pg.getViewport({ scale: 1 });
        if (vp1.width / Math.max(1, vp1.height) >= 1.25) landscapePages++;
        try {
          const annots = await pg.getAnnotations();
          if (Array.isArray(annots)) {
            for (const a of annots) { if (a && a.subtype === 'Widget') widgetCount++; }
          }
        } catch (_) {}

        const tc = await pg.getTextContent();
        const styles = (tc && tc.styles) || {};
        for (const it of ((tc && tc.items) || [])) {
          const s = typeof it.str === 'string' ? it.str.trim() : '';
          if (!s) continue;
          allTextParts.push(s);
          const tx = (Array.isArray(it.transform) && it.transform.length >= 6)
            ? window.pdfjsLib.Util.transform(vp1.transform, it.transform)
            : null;
          const fs = tx ? (Math.hypot(tx[2], tx[3]) || Math.hypot(tx[0], tx[1]) || Math.abs(Number(it.height) || 0)) : Math.abs(Number(it.height) || 0);
          if (fs >= 4) {
            textItems.push({ chars: s.length, fs, cat: classifyFont(it.fontName, styles[it.fontName]) });
          }
        }

        const targetW = 480;
        const sc = Math.min(1.2, Math.max(0.4, targetW / Math.max(1, vp1.width)));
        const vp = pg.getViewport({ scale: sc });
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(vp.width));
        canvas.height = Math.max(1, Math.round(vp.height));
        try {
          const cctx = canvas.getContext('2d', { willReadFrequently: true });
          cctx.fillStyle = '#ffffff';
          cctx.fillRect(0, 0, canvas.width, canvas.height);
          await pg.render({ canvasContext: cctx, viewport: vp }).promise;
          const d = cctx.getImageData(0, 0, canvas.width, canvas.height).data;
          const W = canvas.width, H = canvas.height;
          const topLimit = Math.floor(H * 0.22);
          for (let y = 2; y < H - 2; y += 2) {
            for (let x = 2; x < W - 2; x += 2) {
              const idx = (y * W + x) * 4;
              const r = d[idx], g = d[idx + 1], b = d[idx + 2];
              totalSampledPx++;
              if (n === 1 && y <= topLimit) topSampledPx++;
              const [h, s, l] = rgbToHsl(r, g, b);
              if (s < 0.20 || l < 0.08 || l > 0.88) continue;
              const idxR = (y * W + (x + 2)) * 4;
              const idxD = ((y + 2) * W + x) * 4;
              const diffR = Math.abs(r - d[idxR]) + Math.abs(g - d[idxR + 1]) + Math.abs(b - d[idxR + 2]);
              const diffD = Math.abs(r - d[idxD]) + Math.abs(g - d[idxD + 1]) + Math.abs(b - d[idxD + 2]);
              if (diffR > 24 || diffD > 24) continue;
              flatChromaticPx++;
              const bi = Math.min(NUM_BINS - 1, Math.floor((h % 360) / (360 / NUM_BINS)));
              const lumWeight = l <= 0.62 ? 4.5 : (l <= 0.74 ? 1.2 : 0.15);
              const wScore = lumWeight * (0.4 + s * 1.4);
              const addPx = (bin) => {
                bin.count++;
                bin.richScore += wScore;
                bin.rSum += r; bin.gSum += g; bin.bSum += b;
                if (l <= 0.65 && s >= 0.25) {
                  bin.richCount++;
                  bin.richRSum += r; bin.richGSum += g; bin.richBSum += b;
                } else if (l > 0.72) {
                  bin.pastelCount++;
                  bin.pastelRSum += r; bin.pastelGSum += g; bin.pastelBSum += b;
                }
              };
              addPx(allBins[bi]);
              if (n === 1 && y <= topLimit) addPx(topBins[bi]);
            }
          }
        } finally {
          canvas.width = 0;
          canvas.height = 0;
        }
      } finally {
        if (pg && typeof pg.cleanup === 'function') { try { pg.cleanup(); } catch (_) {} }
      }
    }

    const binSummary = (bins) => bins
      .map((b, i) => {
        const useRich = b.richCount >= Math.max(8, b.count * 0.08);
        const hex = useRich
          ? toHex(b.richRSum / b.richCount, b.richGSum / b.richCount, b.richBSum / b.richCount)
          : (b.count > 0 ? toHex(b.rSum / b.count, b.gSum / b.count, b.bSum / b.count) : null);
        const pastelHex = b.pastelCount > 0 ? toHex(b.pastelRSum / b.pastelCount, b.pastelGSum / b.pastelCount, b.pastelBSum / b.pastelCount) : null;
        return {
          bin: i,
          hue: i * (360 / NUM_BINS) + (180 / NUM_BINS),
          count: b.count,
          richCount: b.richCount,
          richScore: b.richScore,
          hex,
          pastelHex,
        };
      })
      .filter((x) => x.count > 0)
      .sort((a, b) => b.richScore - a.richScore);

    const topRanked = binSummary(topBins);
    const allRanked = binSummary(allBins);
    const topByArea = topRanked.slice().sort((a, b) => b.count - a.count);
    const chromaticRatio = totalSampledPx > 0 ? (flatChromaticPx / totalSampledPx) : 0;
    const topDominantRatio = (topSampledPx > 0 && topByArea[0]) ? (topByArea[0].count / topSampledPx) : 0;
    const isGrayscale = chromaticRatio < 0.008 && topDominantRatio < 0.04;
    const hasHeaderBanner = !isGrayscale && topDominantRatio >= 0.08;

    const primaryBin = (!isGrayscale && (allRanked.find((b) => b.richCount >= 20) || (hasHeaderBanner ? topRanked[0] : allRanked[0]) || topRanked[0])) || null;
    const primaryColor = primaryBin ? primaryBin.hex : '#111827';
    let accentColor = primaryColor;
    if (!isGrayscale && primaryBin) {
      const hueDist = (a, b) => { const d = Math.abs(a - b); return Math.min(d, 360 - d); };
      const distinct = allRanked.find((b) => hueDist(b.hue, primaryBin.hue) >= 35 && b.richScore >= Math.max(25, primaryBin.richScore * 0.12));
      if (distinct && distinct.hex) accentColor = distinct.hex;
    }
    const headerBg = hasHeaderBanner && topByArea[0] ? topByArea[0].hex : primaryColor;
    const pastelTop = allRanked.slice().sort((a, b) => (b.pastelHex ? b.count : 0) - (a.pastelHex ? a.count : 0))[0];
    const surfaceTint = (!isGrayscale && pastelTop && pastelTop.pastelHex) ? pastelTop.pastelHex : null;

    const sizes = textItems.map((x) => x.fs).sort((a, b) => a - b);
    const medFs = sizes.length ? sizes[Math.floor(sizes.length / 2)] : 11;
    let bodySerif = 0, bodySans = 0, headSerif = 0, headSans = 0;
    for (const ti of textItems) {
      if (ti.cat === 'unknown') continue;
      if (ti.fs >= medFs * 1.22) {
        if (ti.cat === 'serif') headSerif += ti.chars; else headSans += ti.chars;
      } else {
        if (ti.cat === 'serif') bodySerif += ti.chars; else bodySans += ti.chars;
      }
    }
    const bodyFontCategory = bodySerif > bodySans ? 'serif' : 'sans';
    const headingFontCategory = (headSerif + headSans) > 0
      ? (headSerif > headSans ? 'serif' : 'sans')
      : bodyFontCategory;

    const fullTxt = allTextParts.join(' ');
    const moneyHits = (fullTxt.match(/\$[\d,]+(?:\.\d{2})?|\([\d,]{3,}\)/g) || []).length;
    const isFinancialCue = /\b(?:audited financial statements|statement of financial position|statement of activities|statement of functional expenses|independent auditor|balance sheet|cash flows|general fund budget)\b/i.test(fullTxt)
      || (moneyHits >= 15 && isGrayscale);
    const isFormalCue = /\b(?:memorandum of understanding|agreement between|whereas|in witness whereof|board policy|resolution|dear\s+[a-z]+|sincerely)\b/i.test(fullTxt);

    let archetype = 'report_brochure';
    if (widgetCount >= 3) archetype = 'form';
    else if (landscapePages > samplePages.length / 2) archetype = 'slides';
    else if (isFinancialCue) archetype = 'financial';
    else if (isGrayscale || isFormalCue) archetype = 'letter_mou';
    else if (numPages <= 3) archetype = 'flyer_guidelines';
    else archetype = 'report_brochure';

    return {
      pageCount: numPages,
      pagesSampled: samplePages,
      archetype,
      isGrayscale,
      hasHeaderBanner,
      primaryColor,
      accentColor,
      headerBg,
      surfaceTint,
      bgColor: '#ffffff',
      bodyFontCategory,
      headingFontCategory,
      metrics: {
        chromaticPct: Math.round(chromaticRatio * 1000) / 10,
        topBannerPct: Math.round(topDominantRatio * 1000) / 10,
        widgetCount,
        moneyHits,
        bodySerifChars: bodySerif,
        bodySansChars: bodySans,
        headSerifChars: headSerif,
        headSansChars: headSans,
      },
    };
  } finally {
    try { await pdf.destroy(); } catch (_) {}
  }
};

function applySourceThemePageFn({ htmlStr, themeObj, buildOpts }) {
  const p = window.__mcpPipeline;
  const built = typeof p.buildSourceThemeCss === 'function' ? p.buildSourceThemeCss(themeObj, buildOpts) : null;
  const themedHtml = typeof p.applySourceThemeToHtml === 'function' ? p.applySourceThemeToHtml(htmlStr, themeObj, buildOpts) : htmlStr;
  return { html: themedHtml, theme: built };
}

async function runFixContrast(withHtmlPage, opts) {
  const o = opts || {};
  return withHtmlPage(false, async (page) => page.evaluate(fixContrastPageFn, o.html), o);
}

async function runExtractSourceVisualTheme(withHtmlPage, workerUrl, b64, opts) {
  const o = opts || {};
  return withHtmlPage(false, async (page) => page.evaluate(extractSourceVisualThemePageFn, {
    b64,
    workers: [workerUrl],
  }), Object.assign({}, o, { loadPdfjs: true }));
}

async function runApplySourceTheme(withHtmlPage, html, sourceTheme, opts) {
  const o = opts || {};
  return withHtmlPage(false, async (page) => page.evaluate(applySourceThemePageFn, {
    htmlStr: html,
    themeObj: sourceTheme,
    buildOpts: o.themeOpts || {},
  }), o);
}

async function runStitchHtmlSections(withHtmlPage, opts) {
  const o = opts || {};
  const parts = Array.isArray(o.parts) ? o.parts : [];
  const stitchOpts = {
    title: typeof o.title === 'string' ? o.title : '',
    lang: typeof o.lang === 'string' ? o.lang : '',
    dir: typeof o.dir === 'string' ? o.dir : '',
    wideTableMinCols: o.wideTableMinCols,
    includeToc: o.includeToc,
    tocMinHeadings: o.tocMinHeadings,
    mergeSplitTables: o.mergeSplitTables !== false,
  };
  const fnSrc = AccessibleHtmlEdit.stitchRemediatedHtmlSections.toString();
  return withHtmlPage(false, async (page) => page.evaluate(({ parts: pList, opts: sOpts, src }) => {
    const fn = (0, eval)('(' + src + ')');
    return fn(pList, sOpts, DOMParser);
  }, { parts, opts: stitchOpts, src: fnSrc }), o);
}

const RTL_LANG_BASE_SET = new Set(['ar', 'fa', 'he', 'iw', 'ps', 'prs', 'sd', 'ug', 'ur', 'yi', 'ckb', 'dv', 'ks', 'ku']);

/**
 * Deterministic, zero-DOM-dependency structural HTML auto-repair (Wave E).
 * Fixes structural accessibility defects flagged by Wave C/D Stage 1 & Stage 2 QA
 * without altering a single word of visible prose:
 *   1. Adds `dir="rtl"` onto `<html>` when `lang` is an RTL language and `dir` is absent.
 *   2. Deduplicates colliding `id` attributes (renaming subsequent collisions to `<id>-2`, `<id>-3`, ...).
 *   3. Heals broken `.skip-link` `#anchor` targets when `<main>` exists (points to `<main>`'s id or assigns one).
 *   4. Prunes dangling `aria-labelledby` / `aria-describedby` IDREFs referencing nonexistent IDs.
 *   5. Optionally wraps top-level unwrapped `<table>` elements in `<div class="table-wrap">` + responsive CSS
 *      for WCAG 1.4.10 320px Reflow (`wrapTablesForReflow: true` by default).
 */
function repairAccessibleHtmlStructure(rawHtml, opts = {}) {
  const src = String(rawHtml || '');
  const o = opts && typeof opts === 'object' ? opts : {};
  const fixes = {
    rtlDirAdded: false,
    duplicateIdsFixed: 0,
    duplicateIdRenames: [],
    brokenSkipLinkFixed: false,
    danglingAriaCleaned: 0,
    tablesWrappedForReflow: 0,
    pipeInterleavedRescued: 0,
    pseudoBulletListsNormalized: 0,
    pageHeadingChromeStripped: 0,
    ghostSpacerColumnsRemoved: 0,
  };
  if (!src.trim()) return { html: src, changed: false, fixes };

  let html = src;

  // 1. RTL language dir="rtl" consistency on <html>
  if (o.fixRtlDir !== false) {
    html = html.replace(/<html\b([^>]*)>/i, (whole, attrs) => {
      const langM = /\blang\s*=\s*(?:"([^"]+)"|'([^']+)'|([^\s>]+))/i.exec(attrs || '');
      const lang = langM ? String(langM[1] || langM[2] || langM[3] || '').trim().toLowerCase() : '';
      const base = lang.split(/[-_]/)[0] || '';
      if (!base || !RTL_LANG_BASE_SET.has(base)) return whole;
      if (/\bdir\s*=/i.test(attrs || '')) return whole;
      fixes.rtlDirAdded = true;
      return `<html${attrs} dir="rtl">`;
    });
  }

  // Helper: tokenize HTML preserving <script>, <style>, <template>, and <!-- comments --> verbatim
  const splitProtected = (doc) => {
    const segs = [];
    const re = /(<!--[\s\S]*?-->|<(script|style|template)\b[^>]*>[\s\S]*?<\/\2\s*>)/gi;
    let last = 0;
    let m;
    while ((m = re.exec(doc)) !== null) {
      if (m.index > last) segs.push({ raw: false, text: doc.slice(last, m.index) });
      segs.push({ raw: true, text: m[0] });
      last = re.lastIndex;
    }
    if (last < doc.length) segs.push({ raw: false, text: doc.slice(last) });
    return segs;
  };

  // 2. Deduplicate colliding id attributes across unprotected markup
  const allIds = new Set();
  if (o.fixDuplicateIds !== false) {
    const segs = splitProtected(html);
    // Pre-collect every existing id so generated suffixes never collide with a later original id
    for (const seg of segs) {
      if (seg.raw) continue;
      for (const m of seg.text.matchAll(/<[a-z][a-z0-9-]*\b([^>]*)>/gi)) {
        const idM = /\bid\s*=\s*(?:"([^"]+)"|'([^']+)')/i.exec(m[1] || '');
        const idVal = idM ? String(idM[1] || idM[2] || '').trim() : '';
        if (idVal) allIds.add(idVal);
      }
    }
    const seenIds = new Set();
    for (const seg of segs) {
      if (seg.raw) continue;
      seg.text = seg.text.replace(/<([a-z][a-z0-9-]*)(\b[^>]*?)(\/?)>/gi, (whole, tag, attrs, selfClose) => {
        if (!/\bid\s*=/i.test(attrs)) return whole;
        const nextAttrs = attrs.replace(/(\bid\s*=\s*)(?:"([^"]+)"|'([^']+)')/i, (attrWhole, prefix, dq, sq) => {
          const orig = String(dq !== undefined ? dq : sq).trim();
          const quote = dq !== undefined ? '"' : "'";
          if (!orig) return attrWhole;
          if (!seenIds.has(orig)) {
            seenIds.add(orig);
            return attrWhole;
          }
          let n = 2;
          let candidate = `${orig}-${n}`;
          while (allIds.has(candidate) || seenIds.has(candidate)) {
            n += 1;
            candidate = `${orig}-${n}`;
          }
          allIds.add(candidate);
          seenIds.add(candidate);
          fixes.duplicateIdsFixed += 1;
          if (fixes.duplicateIdRenames.length < 30) {
            fixes.duplicateIdRenames.push({ original: orig, renamed: candidate });
          }
          return `${prefix}${quote}${candidate}${quote}`;
        });
        return `<${tag}${nextAttrs}${selfClose}>`;
      });
    }
    html = segs.map((s) => s.text).join('');
  } else {
    for (const seg of splitProtected(html)) {
      if (seg.raw) continue;
      for (const m of seg.text.matchAll(/<[a-z][a-z0-9-]*\b([^>]*)>/gi)) {
        const idM = /\bid\s*=\s*(?:"([^"]+)"|'([^']+)')/i.exec(m[1] || '');
        const idVal = idM ? String(idM[1] || idM[2] || '').trim() : '';
        if (idVal) allIds.add(idVal);
      }
    }
  }

  // 3. Heal broken skip-link #anchor targets when <main> is present (only in unprotected markup)
  if (o.fixBrokenSkipLinks !== false) {
    const segs = splitProtected(html);
    let mainSegIdx = -1;
    let mainId = '';
    for (let i = 0; i < segs.length; i += 1) {
      if (segs[i].raw) continue;
      const mainM = /<main\b([^>]*)>/i.exec(segs[i].text);
      if (mainM) {
        mainSegIdx = i;
        const mainIdM = /\bid\s*=\s*(?:"([^"]+)"|'([^']+)')/i.exec(mainM[1] || '');
        mainId = mainIdM ? String(mainIdM[1] || mainIdM[2] || '').trim() : '';
        break;
      }
    }
    if (mainSegIdx !== -1) {
      let assignedMainId = null;
      for (const seg of segs) {
        if (seg.raw) continue;
        seg.text = seg.text.replace(
          /<a\b([^>]*\bclass\s*=\s*(?:"[^"]*\b(?:skip-link|skip-nav)\b[^"]*"|'[^']*\b(?:skip-link|skip-nav)\b[^']*')[^>]*)>/gi,
          (whole, attrs) => {
            const hrefM = /(\bhref\s*=\s*)(?:"#([^"]+)"|'#([^']+)')/i.exec(attrs);
            if (!hrefM) return whole;
            const target = String(hrefM[2] !== undefined ? hrefM[2] : hrefM[3]).trim();
            if (!target || allIds.has(target)) return whole;
            if (mainId) {
              fixes.brokenSkipLinkFixed = true;
              const nextAttrs = attrs.replace(/(\bhref\s*=\s*)(?:"#[^"]+"|'#[^']+')/i, (_m, prefix) => `${prefix}"#${mainId}"`);
              return `<a${nextAttrs}>`;
            }
            const safeId = target.replace(/[^A-Za-z0-9_:-]/g, '') || 'main-content';
            assignedMainId = safeId;
            mainId = safeId;
            allIds.add(safeId);
            fixes.brokenSkipLinkFixed = true;
            if (safeId !== target) {
              const nextAttrs = attrs.replace(/(\bhref\s*=\s*)(?:"#[^"]+"|'#[^']+')/i, (_m, prefix) => `${prefix}"#${safeId}"`);
              return `<a${nextAttrs}>`;
            }
            return whole;
          },
        );
      }
      if (assignedMainId) {
        segs[mainSegIdx].text = segs[mainSegIdx].text.replace(
          /<main\b([^>]*)>/i,
          (_m, mainAttrs) => `<main${mainAttrs} id="${assignedMainId}">`,
        );
      }
      html = segs.map((s) => s.text).join('');
    }
  }

  // 4. Prune dangling aria-labelledby / aria-describedby IDREFs pointing to nonexistent IDs
  if (o.fixDanglingAria !== false) {
    const segs = splitProtected(html);
    for (const seg of segs) {
      if (seg.raw) continue;
      seg.text = seg.text.replace(/<([a-z][a-z0-9-]*)(\b[^>]*?)(\/?)>/gi, (whole, tag, attrs, selfClose) => {
        if (!/\baria-(?:labelledby|describedby)\s*=/i.test(attrs)) return whole;
        const nextAttrs = attrs.replace(/\s+\b(aria-(?:labelledby|describedby))\s*=\s*(?:"([^"]*)"|'([^']*)')/gi, (attrWhole, attrName, dq, sq) => {
          const raw = String(dq !== undefined ? dq : sq).trim();
          const quote = dq !== undefined ? '"' : "'";
          if (!raw) return attrWhole;
          const tokens = raw.split(/\s+/).filter(Boolean);
          const valid = tokens.filter((t) => allIds.has(t));
          if (valid.length === tokens.length) return attrWhole;
          fixes.danglingAriaCleaned += (tokens.length - valid.length);
          if (!valid.length) return '';
          return ` ${attrName}=${quote}${valid.join(' ')}${quote}`;
        });
        return `<${tag}${nextAttrs}${selfClose}>`;
      });
    }
    html = segs.map((s) => s.text).join('');
  }

  // 4b. Repair double-escaped HTML entities (e.g. &amp;ndash;, &amp;ldquo;) and trailing
  // mid-entity truncations (e.g. "pp. 71&amp;nd" or "pp. 71&nd") in aria-label / alt / title.
  if (o.fixDoubleEscapedAttrEntities !== false) {
    fixes.doubleEscapedAttrEntitiesFixed = 0;
    const segs = splitProtected(html);
    for (const seg of segs) {
      if (seg.raw) continue;
      seg.text = seg.text.replace(
        /\b(aria-label|alt|title)\s*=\s*(?:"([^"]*)"|'([^']*)')/gi,
        (whole, attrName, dq, sq) => {
          const quote = dq !== undefined ? '"' : "'";
          const rawVal = dq !== undefined ? dq : sq;
          if (!rawVal || !rawVal.includes('&')) return whole;
          let nextVal = rawVal.replace(
            /&amp;(ndash|mdash|lsquo|rsquo|ldquo|rdquo|hellip|nbsp|bull|middot|times|deg|plusmn|copy|reg|trade|sect|para|laquo|raquo|apos|quot|lt|gt|#\d+|#x[0-9a-f]+);/gi,
            '&$1;',
          );
          // Strip broken trailing mid-entity cutoffs (e.g. "Source pp. 71&amp;nd", "pp. 71&nd", "pp. 71&#821")
          // while preserving normal abbreviations like "AT&T", "Texas A&M", "FAQ Q&A", "R&D".
          nextVal = nextVal.replace(/&amp;(?:[a-z]{1,10}|#x?[0-9a-f]{1,6})$/i, '');
          nextVal = nextVal.replace(/&(?:#\d{1,6}|#x[0-9a-f]{1,6}|(?:nd|md|ld|rd|ls|rs|nb|hel|qu|ap|am)[a-z]{0,7})$/, '').trimEnd();
          if (nextVal === rawVal) return whole;
          fixes.doubleEscapedAttrEntitiesFixed += 1;
          return `${attrName}=${quote}${nextVal}${quote}`;
        },
      );
    }
    html = segs.map((s) => s.text).join('');
  }

  // 5. Wrap unwrapped top-level <table> blocks in <div class="table-wrap"> for 320px Reflow
  // Track divStack & tableDepth across non-raw segments so HTML comments between <div class="table-wrap">
  // and <table> (or inside <table>) never reset nesting state or double-wrap tables.
  if (o.wrapTablesForReflow !== false && /<table\b/i.test(html)) {
    const segs = splitProtected(html);
    const hasTableWrapCss = /\.table-wrap\s*\{[^}]*overflow-x\s*:\s*(?:auto|scroll)/i.test(html);
    let tableDepth = 0;
    let openWrapPending = false;
    const divStack = [];
    for (const seg of segs) {
      if (seg.raw) continue;
      if (!/<(?:\/?(?:table|div))\b/i.test(seg.text)) continue;
      const text = seg.text;
      const tagRe = /<(\/?)(table|div)\b([^>]*)>/gi;
      let out = '';
      let pos = 0;
      let m;
      while ((m = tagRe.exec(text)) !== null) {
        const isClose = m[1] === '/';
        const tag = m[2].toLowerCase();
        const attrs = m[3] || '';
        const selfClose = /\/\s*$/.test(attrs);
        if (tag === 'div') {
          if (!isClose && !selfClose) {
            const isWrap = /\bclass\s*=\s*(?:"[^"]*\btable-wrap\b[^"]*"|'[^']*\btable-wrap\b[^']*')/i.test(attrs);
            divStack.push(isWrap);
          } else if (isClose && divStack.length) {
            divStack.pop();
          }
          continue;
        }
        // tag === 'table'
        if (!isClose && !selfClose) {
          if (tableDepth === 0) {
            const alreadyWrapped = divStack.length > 0 && divStack[divStack.length - 1] === true;
            if (!alreadyWrapped) {
              out += text.slice(pos, m.index) + '<div class="table-wrap">';
              pos = m.index;
              openWrapPending = true;
            } else {
              openWrapPending = false;
            }
          }
          tableDepth += 1;
        } else if (isClose && tableDepth > 0) {
          tableDepth -= 1;
          if (tableDepth === 0 && openWrapPending) {
            const tableEnd = tagRe.lastIndex;
            out += text.slice(pos, tableEnd) + '</div>';
            pos = tableEnd;
            openWrapPending = false;
            fixes.tablesWrappedForReflow += 1;
          }
        }
      }
      if (pos > 0) {
        seg.text = out + text.slice(pos);
      }
    }
    html = segs.map((s) => s.text).join('');
    if (fixes.tablesWrappedForReflow > 0 && !hasTableWrapCss) {
      const cssTag = '<style data-allo-reflow-tables="1">.table-wrap{width:100%;overflow-x:auto;-webkit-overflow-scrolling:touch}</style>';
      const headSegs = splitProtected(html);
      let injected = false;
      for (const seg of headSegs) {
        if (!seg.raw && /<\/head>/i.test(seg.text)) {
          seg.text = seg.text.replace(/<\/head>/i, () => `${cssTag}\n</head>`);
          injected = true;
          break;
        }
      }
      html = injected ? headSegs.map((s) => s.text).join('') : `${cssTag}\n${html}`;
    }
  }

  // 5b. Rescue pipe-interleaved 2-column extraction artifacts (e.g. `cutler_web_12`: `<p>Col A | Col B</p>` or
  // `<li>Col A | Col B</li>` repeated >= 3 times) by de-interleaving left column followed by right column cleanly.
  if (o.rescuePipeInterleavedColumns === true) {
    const segs = splitProtected(html);
    for (const seg of segs) {
      if (seg.raw) continue;
      // Handle consecutive <p>...</p> runs or <ul>/<li> runs with >= 3 pipe-split lines
      seg.text = seg.text.replace(/(?:<p\b[^>]*>[^<\n]*\|[^<\n]*<\/p>\s*){3,}/gi, (block) => {
        const items = [];
        const pRe = /<p\b[^>]*>([\s\S]*?)<\/p>/gi;
        let pm;
        while ((pm = pRe.exec(block)) !== null) {
          const raw = pm[1].trim();
          const parts = raw.split(/\s*\|\s*/);
          if (parts.length !== 2 || !parts[0].trim() || !parts[1].trim()) return block;
          items.push([parts[0].trim(), parts[1].trim()]);
        }
        if (items.length < 3) return block;
        fixes.pipeInterleavedRescued += items.length;
        const leftCol = items.map((p) => `<p>${p[0]}</p>`).join('\n');
        const rightCol = items.map((p) => `<p>${p[1]}</p>`).join('\n');
        return `${leftCol}\n${rightCol}\n`;
      });
      seg.text = seg.text.replace(/<ul\b([^>]*)>([\s\S]*?)<\/ul>/gi, (whole, ulAttrs, inner) => {
        const liMatches = Array.from(inner.matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/gi));
        if (liMatches.length < 3) return whole;
        const pairs = [];
        for (const lm of liMatches) {
          const text = lm[1].trim();
          if (/<(?:table|ul|ol|div|p)\b/i.test(text)) return whole;
          const parts = text.split(/\s*\|\s*/);
          if (parts.length !== 2 || !parts[0].trim() || !parts[1].trim()) return whole;
          pairs.push([parts[0].trim(), parts[1].trim()]);
        }
        fixes.pipeInterleavedRescued += pairs.length;
        const ordered = pairs.map((p) => p[0]).concat(pairs.map((p) => p[1]));
        return `<ul${ulAttrs}>\n${ordered.map((x) => `<li>${x}</li>`).join('\n')}\n</ul>`;
      });
    }
    html = segs.map((s) => s.text).join('');
  }

  // 5c. Normalize runs of >= 2 consecutive pseudo-bullet `<p>• ...</p>` / `<p>▪ ...</p>` / `<p>- ...</p>`
  // paragraphs into a real semantic `<ul><li>...</li></ul>` list (WCAG 1.3.1).
  if (o.normalizePseudoBullets === true) {
    const PSEUDO_BULLET_RE = /^\s*(?:[\u2022\u2023\u25AA\u25AB\u25CF\u25CB\u25A0\u25A1\u25E6\u2219\u00B7\u27A2\u2713\u2714]|&bull;|&#8226;|&#x2022;|-)\s+/i;
    const segs = splitProtected(html);
    for (const seg of segs) {
      if (seg.raw) continue;
      seg.text = seg.text.replace(/(?:<p\b[^>]*>\s*(?:[\u2022\u2023\u25AA\u25AB\u25CF\u25CB\u25A0\u25A1\u25E6\u2219\u00B7\u27A2\u2713\u2714]|&bull;|&#8226;|&#x2022;|-(?=\s+[A-Za-z0-9]))\s+[\s\S]*?<\/p>\s*){2,}/gi, (block) => {
        const lis = [];
        const pRe = /<p\b[^>]*>([\s\S]*?)<\/p>/gi;
        let pm;
        while ((pm = pRe.exec(block)) !== null) {
          const cleaned = pm[1].replace(PSEUDO_BULLET_RE, '').trim();
          if (cleaned) lis.push(`<li>${cleaned}</li>`);
        }
        if (lis.length < 2) return block;
        fixes.pseudoBulletListsNormalized += 1;
        return `<ul>\n${lis.join('\n')}\n</ul>\n`;
      });
    }
    html = segs.map((s) => s.text).join('');
  }

  // 5d. Strip bare pagination headings (`<h2>Page 3</h2>`, `<h3>Page 12 of 40</h3>`) and repeated
  // leaked running header/footer `<p>` chrome (exact short line repeated >= 3 times).
  if (o.stripPageChrome === true) {
    const segs = splitProtected(html);
    // Count short plain <p> candidates across non-raw segments
    const pFreq = new Map();
    for (const seg of segs) {
      if (seg.raw) continue;
      for (const m of seg.text.matchAll(/<p\b[^>]*>([^<]{1,90})<\/p>/gi)) {
        const norm = m[1].replace(/\s+/g, ' ').trim();
        if (!norm) continue;
        pFreq.set(norm, (pFreq.get(norm) || 0) + 1);
      }
    }
    const repeatedChrome = new Set();
    for (const [txt, cnt] of pFreq.entries()) {
      if (cnt >= 3 && (/^(?:page\s+\d+(?:\s*(?:of|\/)\s*\d+)?|\d{1,4})$/i.test(txt) || (txt.length <= 70 && /\b(?:confidential|draft|rev\.?\s*\d|page\s+\d|\d{1,2}\/\d{1,2}\/\d{2,4}|copyright|©)\b/i.test(txt)))) {
        repeatedChrome.add(txt);
      }
    }
    for (const seg of segs) {
      if (seg.raw) continue;
      seg.text = seg.text.replace(/<h([2-6])\b[^>]*>\s*Page\s+\d+(?:\s*(?:of|\/)\s*\d+)?\s*<\/h\1>\s*/gi, () => {
        fixes.pageHeadingChromeStripped += 1;
        return '';
      });
      seg.text = seg.text.replace(/<p\b[^>]*>([^<]{1,90})<\/p>\s*/gi, (whole, inner) => {
        const norm = inner.replace(/\s+/g, ' ').trim();
        if (!norm) return whole;
        if (/^Page\s+\d+\s*(?:of|\/)\s*\d+$/i.test(norm) || repeatedChrome.has(norm)) {
          fixes.pageHeadingChromeStripped += 1;
          return '';
        }
        return whole;
      });
    }
    html = segs.map((s) => s.text).join('');
  }

  // 5e. Clean ghost alternating spacer columns in simple (non-colspan/rowspan) tables:
  // columns whose header is empty or `Column N` / `-` AND whose body cells are 100% empty/`&#160;`/`-`/`—`.
  if (o.cleanGhostSpacerColumns === true && /<table\b/i.test(html)) {
    const segs = splitProtected(html);
    const isEmptyOrDash = (cellInner) => {
      const plain = String(cellInner || '')
        .replace(/<[^>]+>/g, ' ')
        .replace(/&nbsp;|&#160;|&#xA0;/gi, ' ')
        .replace(/\s+/g, ' ')
        .trim();
      return plain === '' || /^[-–—\u2013\u2014]+$/.test(plain);
    };
    const isGhostHeader = (cellInner) => {
      const plain = String(cellInner || '')
        .replace(/<[^>]+>/g, ' ')
        .replace(/&nbsp;|&#160;|&#xA0;/gi, ' ')
        .replace(/\s+/g, ' ')
        .trim();
      return plain === '' || /^[-–—\u2013\u2014]+$/.test(plain) || /^Column\s+\d+$/i.test(plain);
    };
    for (const seg of segs) {
      if (seg.raw || !/<table\b/i.test(seg.text)) continue;
      seg.text = seg.text.replace(/<table\b([^>]*)>([\s\S]*?)<\/table>/gi, (whole, tAttrs, tInner) => {
        if (/<table\b/i.test(tInner) || /\b(?:colspan|rowspan)\s*=/i.test(tInner)) return whole;
        const rows = [];
        const trRe = /<tr\b[^>]*>([\s\S]*?)<\/tr>/gi;
        let trm;
        while ((trm = trRe.exec(tInner)) !== null) {
          const cells = Array.from(trm[1].matchAll(/<(th|td)\b([^>]*)>([\s\S]*?)<\/\1>/gi)).map((cm) => ({
            tag: cm[1].toLowerCase(),
            raw: cm[0],
            inner: cm[3],
          }));
          if (cells.length) rows.push(cells);
        }
        if (rows.length < 2) return whole;
        const colCount = rows[0].length;
        if (colCount < 3 || !rows.every((r) => r.length === colCount)) return whole;
        const ghostCols = new Set();
        for (let ci = 0; ci < colCount; ci++) {
          const hdrGhost = isGhostHeader(rows[0][ci].inner);
          const bodyAllBlank = rows.slice(1).every((r) => isEmptyOrDash(r[ci].inner));
          if (hdrGhost && bodyAllBlank) ghostCols.add(ci);
        }
        if (ghostCols.size === 0 || ghostCols.size >= colCount) return whole;
        fixes.ghostSpacerColumnsRemoved += ghostCols.size;
        let rIdx = 0;
        const rebuiltInner = tInner.replace(/<tr\b([^>]*)>([\s\S]*?)<\/tr>/gi, (trWhole, trAttrs, trBody) => {
          const cells = rows[rIdx];
          if (!cells) return trWhole;
          rIdx += 1;
          const kept = cells.filter((_c, ci) => !ghostCols.has(ci)).map((c) => c.raw).join('');
          return `<tr${trAttrs}>${kept}</tr>`;
        });
        return `<table${tAttrs}>${rebuiltInner}</table>`;
      });
    }
    html = segs.map((s) => s.text).join('');
  }

  return {
    html,
    changed: html !== src,
    fixes,
  };
}

module.exports = {
  SELFTEST_MARKER,
  SELFTEST_BODY_LINE,
  SELFTEST_AUDIT_PDF,
  SELFTEST_AUDIT_HTML,
  buildSelfTestPdf,
  selfTestReply,
  classifySelfTestFailure,
  fixContrastPageFn,
  extractSourceVisualThemePageFn,
  applySourceThemePageFn,
  runFixContrast,
  runExtractSourceVisualTheme,
  runApplySourceTheme,
  runStitchHtmlSections,
  repairAccessibleHtmlStructure,
};
