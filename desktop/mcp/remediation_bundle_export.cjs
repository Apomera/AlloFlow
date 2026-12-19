'use strict';

/**
 * One-shot Multi-Format Accessible Bundle Exporter for AlloFlow MCP.
 * Given a remediated semantic HTML file, exports any requested combination of:
 *   - html          (copied/canonical accessible HTML, optional low-vision toolbar)
 *   - pdfua2        (Chromium tagged PDF/UA-2 + optional veraPDF verification)
 *   - brf           (UEB Grade 1 Braille .brf ready for embossers/refreshable displays)
 *   - epub          (EPUB 3 reflowable e-book)
 *   - before_after  (Interactive Before/After Screen-Reader Transcript HTML)
 * and writes a bundle_manifest.json with SHA-256 digests and verification summaries.
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const BeforeAfter = require('./remediation_before_after.cjs');
let NodeExporters = null;
try { NodeExporters = require('./remediation_node_exporters.cjs'); } catch (_) { NodeExporters = null; }

function sha256File(filePath) {
  return crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');
}

function htmlToPlainTextForBraille(html) {
  return String(html || '')
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '')
    .replace(/<\/?(?:h[1-6]|p|li|tr|div|section|article|br|hr)[^>]*>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&mdash;|&ndash;/gi, '-')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

// UEB Grade 1 NABCC ASCII Braille encoder (40-char line wrap) used as a deterministic fallback
// when AlloFlow's full NodeExporters Braille module is not supplied. Uses standard NABCC
// punctuation cells (4=period, 1=comma, 2=semicolon, 3=colon, 6=!, 8=?, '<'/'\">' parens)
// and Grade 1 letter indicator (;) when a-j immediately follows a digit.
const NABCC_PUNCT = Object.freeze({
  '.': '4',
  ',': '1',
  ';': '2',
  ':': '3',
  '!': '6',
  '?': '8',
  '-': '-',
  "'": "'",
  '/': '_/',
  '(': '"<',
  ')': '">',
});

function fallbackTextToBrf(text, lineWidth = 40) {
  const numSign = '#';
  const capSign = ',';
  const digitMap = { '1': 'a', '2': 'b', '3': 'c', '4': 'd', '5': 'e', '6': 'f', '7': 'g', '8': 'h', '9': 'i', '0': 'j' };
  const lines = [];
  for (const para of String(text || '').split(/\n+/)) {
    const words = para.trim().split(/\s+/).filter(Boolean);
    let cur = '';
    for (const w of words) {
      let encoded = '';
      let inNum = false;
      let quoteOpen = true;
      for (const ch of w) {
        if (ch >= '0' && ch <= '9') {
          if (!inNum) { encoded += numSign; inNum = true; }
          encoded += digitMap[ch];
        } else if (ch === '.' && inNum) {
          // Decimal point inside a numeric run stays in numeric mode (UEB dot 256 = '4').
          encoded += '4';
        } else if (ch === ',' && inNum) {
          // Thousands separator inside a numeric run stays in numeric mode (UEB dot 2 = '1').
          encoded += '1';
        } else {
          const prevInNum = inNum;
          inNum = false;
          if (ch >= 'A' && ch <= 'Z') {
            const lower = ch.toLowerCase();
            if (prevInNum && lower >= 'a' && lower <= 'j') encoded += ';';
            encoded += capSign + lower;
          } else if (ch >= 'a' && ch <= 'z') {
            if (prevInNum && ch >= 'a' && ch <= 'j') encoded += ';';
            encoded += ch;
          } else if (ch === '"') {
            encoded += quoteOpen ? '8' : '0';
            quoteOpen = !quoteOpen;
          } else if (Object.prototype.hasOwnProperty.call(NABCC_PUNCT, ch)) {
            encoded += NABCC_PUNCT[ch];
          }
        }
      }
      if (!encoded) continue;
      if (cur.length + (cur ? 1 : 0) + encoded.length > lineWidth) {
        if (cur) lines.push(cur);
        cur = encoded.slice(0, lineWidth);
      } else {
        cur = cur ? cur + ' ' + encoded : encoded;
      }
    }
    if (cur) lines.push(cur);
    lines.push('');
  }
  return lines.join('\r\n').trim() + '\r\n';
}

const LOW_VISION_TOOLBAR_CSS = `
  .allo-lv-bar{background:#f1f5f9;border-bottom:2px solid #cbd5e1;padding:0.6rem 1.2rem;display:flex;flex-wrap:wrap;gap:0.45rem;align-items:center;font-size:0.84rem}
  .allo-lv-btn{padding:0.3rem 0.62rem;border-radius:6px;border:1px solid #64748b;background:#fff;color:#0f172a;font-weight:700;font-size:0.8rem;cursor:pointer}
  .allo-lv-btn:focus-visible{outline:3px solid #f59e0b;outline-offset:2px}
  .allo-lv-btn[aria-pressed="true"]{background:#0f2942;color:#fff;border-color:#0f2942}
  .allo-lv-status{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap}
  body.allo-theme-yob{background:#000!important;color:#ffea00!important}
  body.allo-theme-yob a,body.allo-theme-yob h1,body.allo-theme-yob h2,body.allo-theme-yob h3{color:#ffea00!important}
  body.allo-theme-wob{background:#0b0f19!important;color:#fff!important}
  body.allo-theme-wob a,body.allo-theme-wob h1,body.allo-theme-wob h2,body.allo-theme-wob h3{color:#fff!important}
  body.allo-lv-wide{letter-spacing:0.06em;word-spacing:0.14em;line-height:1.95!important}
  @media print{.allo-lv-bar{display:none!important}}
`;

function injectLowVisionToolbar(html) {
  let out = String(html || '');
  if (out.includes('class="allo-lv-bar"')) return out;
  const bar = `<nav class="allo-lv-bar" aria-label="Low-vision reading controls"><strong>Low-Vision Controls:</strong><button type="button" class="allo-lv-btn" data-lv-size="1rem" aria-pressed="true">100%</button><button type="button" class="allo-lv-btn" data-lv-size="1.5rem" aria-pressed="false">150%</button><button type="button" class="allo-lv-btn" data-lv-size="2rem" aria-pressed="false">200% XL</button><button type="button" class="allo-lv-btn" data-lv-theme="std" aria-pressed="true">Standard</button><button type="button" class="allo-lv-btn" data-lv-theme="yob" aria-pressed="false">Yellow on Black</button><button type="button" class="allo-lv-btn" data-lv-theme="wob" aria-pressed="false">White on Black</button><button type="button" class="allo-lv-btn" data-lv-wide="1" aria-pressed="false">Wide Spacing</button><span id="allo-lv-status" class="allo-lv-status" role="status" aria-live="polite"></span></nav>`;
  const script = `<script>(function(){var st=document.getElementById('allo-lv-status');function say(m){if(st)st.textContent=m;}document.querySelectorAll('[data-lv-size]').forEach(function(b){b.addEventListener('click',function(){document.body.style.fontSize=b.dataset.lvSize;document.querySelectorAll('[data-lv-size]').forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false');});say('Text size set to '+b.textContent);});});document.querySelectorAll('[data-lv-theme]').forEach(function(b){b.addEventListener('click',function(){document.body.classList.remove('allo-theme-yob','allo-theme-wob');if(b.dataset.lvTheme!=='std')document.body.classList.add('allo-theme-'+b.dataset.lvTheme);document.querySelectorAll('[data-lv-theme]').forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false');});say('Color theme set to '+b.textContent);});});document.querySelectorAll('[data-lv-wide]').forEach(function(b){b.addEventListener('click',function(){var on=document.body.classList.toggle('allo-lv-wide');b.setAttribute('aria-pressed',on?'true':'false');say('Wide spacing '+(on?'enabled':'disabled'));});});})();</script>`;
  if (/<\/head>/i.test(out)) out = out.replace(/<\/head>/i, `<style>${LOW_VISION_TOOLBAR_CSS}</style></head>`);
  if (/<body\b[^>]*>/i.test(out)) out = out.replace(/(<body\b[^>]*>)/i, `$1\n${bar}`);
  if (/<\/body>/i.test(out)) out = out.replace(/<\/body>/i, `${script}\n</body>`);
  return out;
}

async function exportAccessibleBundle(opts = {}) {
  const htmlPath = opts.htmlPath;
  if (!htmlPath || !fs.existsSync(htmlPath)) {
    throw new Error('exportAccessibleBundle requires an existing htmlPath.');
  }
  const html = fs.readFileSync(htmlPath, 'utf8');
  const outputDir = opts.outputDir || path.dirname(htmlPath);
  fs.mkdirSync(outputDir, { recursive: true });
  const rawStem = path.basename(String(opts.stem || path.basename(htmlPath, path.extname(htmlPath))));
  const stem = rawStem.replace(/[^a-zA-Z0-9._-]+/g, '_').replace(/^\.+/, '') || 'accessible_document';
  const requested = Array.isArray(opts.formats) && opts.formats.length
    ? opts.formats.map((f) => String(f).toLowerCase())
    : ['html', 'pdfua2', 'brf', 'epub', 'before_after'];
  const title = opts.title || stem;
  const lang = opts.lang || 'en';
  const canUseNodeExporters = Boolean(
    opts.assetsRoot &&
    NodeExporters &&
    typeof NodeExporters.exportAltFormatNode === 'function' &&
    process.env.ALLOFLOW_MCP_DISABLE_NODE_EXPORTERS !== '1'
  );

  const artifacts = {};
  const skippedFormats = [];

  if (requested.includes('html')) {
    const dest = path.join(outputDir, `${stem}.html`);
    const outHtml = opts.includeLowVisionToolbar ? injectLowVisionToolbar(html) : html;
    if (opts.includeLowVisionToolbar || path.resolve(dest) !== path.resolve(htmlPath)) {
      fs.writeFileSync(dest, outHtml, 'utf8');
    }
    artifacts.html = { path: dest, bytes: fs.statSync(dest).size, sha256: sha256File(dest), lowVisionToolbar: Boolean(opts.includeLowVisionToolbar) };
  }

  if (requested.includes('brf')) {
    const dest = path.join(outputDir, `${stem}.brf`);
    let brfMeta = { standard: 'UEB-Grade-1', engine: 'fallback-nabcc', droppedCharacters: 0, reviewRequired: true };
    if (typeof opts.brfEncoder === 'function') {
      const brfText = await opts.brfEncoder(html, { title, lang });
      fs.writeFileSync(dest, brfText, 'utf8');
      brfMeta.engine = 'custom';
    } else if (canUseNodeExporters) {
      const fast = await NodeExporters.exportAltFormatNode({ html, title, format: 'brf', assetsRoot: opts.assetsRoot });
      if (fast && fast.supported && fast.b64) {
        fs.writeFileSync(dest, Buffer.from(fast.b64, 'base64'));
        brfMeta = {
          standard: 'UEB-Grade-1',
          engine: 'alloflow-node-exporters',
          droppedCharacters: Number(fast.droppedCharacters) || 0,
          reviewRequired: Boolean(fast.reviewRequired || (Number(fast.droppedCharacters) || 0) > 0),
          warnings: Array.isArray(fast.warnings) ? fast.warnings : [],
        };
      } else {
        fs.writeFileSync(dest, fallbackTextToBrf(htmlToPlainTextForBraille(html)), 'utf8');
      }
    } else {
      fs.writeFileSync(dest, fallbackTextToBrf(htmlToPlainTextForBraille(html)), 'utf8');
    }
    artifacts.brf = Object.assign({ path: dest, bytes: fs.statSync(dest).size, sha256: sha256File(dest) }, brfMeta);
  }

  if (requested.includes('epub')) {
    const dest = path.join(outputDir, `${stem}.epub`);
    if (typeof opts.epubBuilder === 'function') {
      const epubBytes = await opts.epubBuilder(html, { title, lang, dest });
      if (Buffer.isBuffer(epubBytes)) fs.writeFileSync(dest, epubBytes);
      if (fs.existsSync(dest)) {
        artifacts.epub = { path: dest, bytes: fs.statSync(dest).size, sha256: sha256File(dest) };
      }
    } else if (canUseNodeExporters) {
      const fast = await NodeExporters.exportAltFormatNode({ html, title, format: 'epub', assetsRoot: opts.assetsRoot });
      if (fast && fast.supported && fast.b64) {
        fs.writeFileSync(dest, Buffer.from(fast.b64, 'base64'));
        artifacts.epub = {
          path: dest,
          bytes: fs.statSync(dest).size,
          sha256: sha256File(dest),
          valid: fast.valid,
          selfChecked: fast.selfChecked,
        };
      } else {
        skippedFormats.push({ format: 'epub', reason: 'epubBuilder_unavailable' });
      }
    } else {
      skippedFormats.push({ format: 'epub', reason: 'epubBuilder_unavailable' });
    }
  }

  if (requested.includes('pdfua2')) {
    if (typeof opts.pdfRenderer === 'function') {
      const dest = path.join(outputDir, `${stem}_UA2.pdf`);
      const pdfRes = await opts.pdfRenderer(html, { title, lang, dest });
      if (pdfRes && Buffer.isBuffer(pdfRes.bytes)) fs.writeFileSync(dest, pdfRes.bytes);
      if (fs.existsSync(dest)) {
        artifacts.pdfua2 = {
          path: dest,
          bytes: fs.statSync(dest).size,
          sha256: sha256File(dest),
          verification: pdfRes && pdfRes.verification ? pdfRes.verification : null,
        };
      }
    } else {
      skippedFormats.push({ format: 'pdfua2', reason: 'pdfRenderer_unavailable' });
    }
  }

  if (requested.includes('before_after')) {
    const dest = path.join(outputDir, `${stem}_before_after.html`);
    const reportHtml = BeforeAfter.generateBeforeAfterHtml({
      title,
      originalText: opts.originalText || '',
      originalFindings: opts.originalFindings || [],
      remediatedHtml: html,
      ua2Summary: artifacts.pdfua2 && artifacts.pdfua2.verification
        ? `${artifacts.pdfua2.verification.failedChecks || 0} failed / ${artifacts.pdfua2.verification.passedChecks || 0} passed`
        : null,
    });
    fs.writeFileSync(dest, reportHtml, 'utf8');
    artifacts.before_after = { path: dest, bytes: fs.statSync(dest).size, sha256: sha256File(dest) };
  }

  const manifest = {
    schema: 'alloflow.accessible_bundle.v1',
    generatedAt: new Date().toISOString(),
    title,
    lang,
    requestedFormats: requested,
    artifacts,
    ...(skippedFormats.length ? { skippedFormats } : {}),
  };
  const manifestPath = path.join(outputDir, `${stem}_bundle_manifest.json`);
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2), 'utf8');
  return { manifestPath, manifest };
}

module.exports = {
  htmlToPlainTextForBraille,
  fallbackTextToBrf,
  injectLowVisionToolbar,
  exportAccessibleBundle,
};
