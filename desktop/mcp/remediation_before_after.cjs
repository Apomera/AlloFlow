'use strict';

/** Simulated reading preview from extracted source text and remediated HTML. */

function escHtml(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function decodeBasicEntities(s) {
  return String(s || '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&mdash;/gi, '—')
    .replace(/&ndash;/gi, '–')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&amp;/gi, '&');
}

function stripTags(s) {
  return decodeBasicEntities(
    String(s || '')
      .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
  );
}

function getAttr(attrs, name) {
  const re = new RegExp(`\\b${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i');
  const m = re.exec(String(attrs || ''));
  if (!m) return '';
  return decodeBasicEntities(m[1] !== undefined ? m[1] : (m[2] !== undefined ? m[2] : (m[3] || ''))).trim();
}

function extractInlineAnnouncements(innerHtml, lines, maxLines) {
  const inlineRe = /<img\b([^>]*?)\/?>|<math\b([^>]*)>([\s\S]*?)<\/math>|<a\b([^>]*)>([\s\S]*?)<\/a>/gi;
  let im;
  while ((im = inlineRe.exec(String(innerHtml || ''))) !== null && lines.length < maxLines) {
    if (im[1] !== undefined) {
      const alt = getAttr(im[1], 'alt');
      if (alt) lines.push(`[Graphic] ${alt.slice(0, 140)}`);
    } else if (im[2] !== undefined) {
      const spoken = getAttr(im[2], 'alttext') || getAttr(im[2], 'aria-label') || stripTags(im[3]);
      if (spoken) lines.push(`[Math Formula /AF] ${spoken.slice(0, 160)}`);
    } else if (im[4] !== undefined) {
      const href = getAttr(im[4], 'href');
      const label = getAttr(im[4], 'aria-label') || stripTags(im[5]);
      if (href && label) lines.push(`[Link] ${label.slice(0, 120)}`);
    }
  }
}

const VOID_HTML_TAGS = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr']);

// Read whole attributes. A label containing the word "hidden" is still visible.
function hiddenElement(tag, attrs) {
  const attr = /([^\s"'=<>/]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'<>]+)))?/g;
  let match;
  while ((match = attr.exec(attrs))) {
    const name = match[1].toLowerCase();
    const value = (match[2] ?? match[3] ?? match[4] ?? '').trim();
    if (name === 'hidden' || (name === 'aria-hidden' && /^true$/i.test(value))) return true;
    if (tag === 'input' && name === 'type' && /^(?:hidden|password|file)$/i.test(value)) return true;
    if (name === 'style' && /(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*hidden)\b/i.test(value)) return true;
  }
  return false;
}

function stripHiddenElements(html) {
  // Single linear pass: match balanced open/close tags so nested aria-hidden containers strip cleanly,
  // and unclosed aria-hidden="true" opening tags never wipe out subsequent real document content.
  const src = String(html || '');
  const tagRe = /<(\/?)([a-z][a-z0-9-]*)(\b(?:[^<>"']|"[^"]*"|'[^']*')*?)(\/?)>/gi;
  const tokens = [];
  let m;
  while ((m = tagRe.exec(src)) !== null) {
    const isClose = m[1] === '/';
    const tag = m[2].toLowerCase();
    const attrs = m[3] || '';
    const selfClose = m[4] === '/' || VOID_HTML_TAGS.has(tag);
    tokens.push({
      start: m.index,
      end: m.index + m[0].length,
      isClose,
      tag,
      selfClose,
      ariaHidden: !isClose && hiddenElement(tag, attrs),
    });
  }
  const hiddenRanges = [];
  const stack = [];
  for (const tok of tokens) {
    if (tok.isClose) {
      for (let i = stack.length - 1; i >= 0; i--) {
        if (stack[i].tag === tok.tag) {
          const opened = stack[i];
          stack.length = i;
          if (opened.ariaHidden) hiddenRanges.push([opened.start, tok.end]);
          break;
        }
      }
    } else if (tok.selfClose) {
      if (tok.ariaHidden) hiddenRanges.push([tok.start, tok.end]);
    } else {
      stack.push(tok);
    }
  }
  // Unclosed aria-hidden tags: strip only the opening tag itself to avoid dropping trailing document prose.
  for (const unclosed of stack) {
    if (unclosed.ariaHidden) hiddenRanges.push([unclosed.start, unclosed.end]);
  }
  if (!hiddenRanges.length) return src;
  hiddenRanges.sort((a, b) => a[0] - b[0] || b[1] - a[1]);
  let out = '';
  let cursor = 0;
  for (const [s, e] of hiddenRanges) {
    if (e <= cursor) continue;
    if (s > cursor) out += src.slice(cursor, s);
    out += ' ';
    cursor = e;
  }
  if (cursor < src.length) out += src.slice(cursor);
  return out;
}

function stripAlloChromeBlocks(html) {
  const src = String(html || '');
  const openRe = /<(nav|section|div|aside|header|footer|p|a)\b([^>]*)>/gi;
  const isChrome = (tag, attrs) => (
    /\bdata-allo-(?:low-vision-bar|udl-bar|udl-mask|karaoke|nocost-qa|advisory-banner|review-chrome|review-banner|framing-banner|hotspot-overlay)\b/i.test(attrs)
    || /\bid\s*=\s*(?:"allo-(?:lv-bar|udl-mask)"|'allo-(?:lv-bar|udl-mask)')/i.test(attrs)
    || /\bclass\s*=\s*(?:"[^"]*\b(?:allo-lv-bar|allo-udl-bar|allo-udl-mask|allo-karaoke|allo-translation-draft-banner|allo-advisory-banner|allo-qa-banner|allo-review-banner|allo-draft-banner|allo-hotspot-overlay|skip-nav)\b[^"]*"|'[^']*\b(?:allo-lv-bar|allo-udl-bar|allo-udl-mask|allo-karaoke|allo-translation-draft-banner|allo-advisory-banner|allo-qa-banner|allo-review-banner|allo-draft-banner|allo-hotspot-overlay|skip-nav)\b[^']*')/i.test(attrs)
    || (tag === 'a' && /\bclass\s*=\s*(?:"[^"]*\b(?:skip-link|allo-skip-link)\b[^"]*"|'[^']*\b(?:skip-link|allo-skip-link)\b[^']*')/i.test(attrs))
  );
  let out = '';
  let pos = 0;
  let m;
  while ((m = openRe.exec(src)) !== null) {
    if (m.index < pos) continue;
    const tag = m[1].toLowerCase();
    if (!isChrome(tag, m[2] || '')) continue;
    out += src.slice(pos, m.index) + ' ';
    const nestedRe = new RegExp('<(/?)' + tag + '\\b[^>]*>', 'gi');
    nestedRe.lastIndex = openRe.lastIndex;
    let depth = 1;
    let t;
    while ((t = nestedRe.exec(src)) !== null) {
      if (t[1] === '/') {
        depth -= 1;
        if (depth === 0) { pos = nestedRe.lastIndex; break; }
      } else if (!/\/\s*>$/.test(t[0])) {
        depth += 1;
      }
    }
    if (depth > 0) { pos = src.length; break; }
    openRe.lastIndex = pos;
  }
  return out + src.slice(pos);
}

function buildLabelForMap(html) {
  const map = new Map();
  const re = /<label\b([^>]*)>([\s\S]*?)<\/label\s*>/gi;
  let m;
  while ((m = re.exec(String(html || ''))) !== null) {
    const forId = getAttr(m[1], 'for');
    if (!forId || map.has(forId)) continue;
    const text = stripTags(m[2]);
    if (text) map.set(forId, text);
  }
  return map;
}

function buildAfterScreenReaderLines(remediatedHtml, maxLines = 5000, _labelMap = null) {
  const html = _labelMap
    ? String(remediatedHtml || '')
    : stripAlloChromeBlocks(stripHiddenElements(
      String(remediatedHtml || '')
        .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
        .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '')
        .replace(/<template\b[^>]*>[\s\S]*?<\/template>/gi, '')
    ));
  const labelForMap = _labelMap || buildLabelForMap(html);

  const lines = [];
  const tokenRe = /<(h[1-6]|p|li|dt|dd|dl|button|details|summary|table|math|label|nav|main|footer|header|aside|figure|figcaption|blockquote|div|span)\b([^>]*)>([\s\S]*?)<\/\1>|<(img|input|textarea|select)\b([^>]*?)\/?>/gi;
  let m;
  while ((m = tokenRe.exec(html)) !== null && lines.length < maxLines) {
    const tag = (m[1] || m[4] || '').toLowerCase();
    const attrs = m[2] || m[5] || '';
    const inner = m[3] || '';
    const roleAttr = getAttr(attrs, 'role').toLowerCase();
    if (roleAttr === 'heading') {
      const level = getAttr(attrs, 'aria-level') || '2';
      const txt = stripTags(inner);
      if (txt) lines.push(`[Heading Level ${level}] ${txt.slice(0, 140)}`);
    } else if (tag === 'div' || tag === 'span') {
      // Descend into nested blocks; if the container holds bare inline text (no child block emitted), preserve it.
      const beforeCount = lines.length;
      const nested = buildAfterScreenReaderLines(inner, Math.max(0, maxLines - lines.length), labelForMap);
      for (const nLine of nested) {
        if (lines.length >= maxLines) break;
        lines.push(nLine);
      }
      if (lines.length === beforeCount) {
        const directTxt = stripTags(inner);
        if (directTxt) lines.push(`[Text] ${directTxt.slice(0, 150)}`);
      }
    } else if (tag === 'dl' || tag === 'details' || tag === 'nav' || tag === 'main' || tag === 'footer' || tag === 'header' || tag === 'aside' || tag === 'figure' || tag === 'blockquote') {
      if (tag === 'nav' || tag === 'main' || tag === 'footer' || tag === 'header' || tag === 'aside') {
        const label = getAttr(attrs, 'aria-label');
        const roleNames = { nav: 'Navigation', main: 'Main Content', footer: 'Footer', header: 'Banner', aside: 'Complementary' };
        lines.push(`[Landmark: ${roleNames[tag]}${label ? ` — ${label.slice(0, 80)}` : ''}]`);
      } else if (tag === 'blockquote') {
        lines.push('[Blockquote]');
      } else if (tag === 'dl') {
        lines.push('[Definition list]');
      }
      const nested = buildAfterScreenReaderLines(inner, Math.max(0, maxLines - lines.length), labelForMap);
      for (const nLine of nested) {
        if (lines.length >= maxLines) break;
        lines.push(nLine);
      }
    } else if (tag === 'dt') {
      const txt = stripTags(inner);
      if (txt) lines.push(`[Term] ${txt.slice(0, 120)}`);
    } else if (tag === 'dd') {
      const txt = stripTags(inner);
      if (txt) lines.push(`[Definition] ${txt.slice(0, 140)}`);
    } else if (tag === 'summary') {
      const txt = stripTags(inner);
      if (txt) lines.push(`[Disclosure summary] ${txt.slice(0, 140)}`);
    } else if (tag === 'button') {
      const label = getAttr(attrs, 'aria-label') || stripTags(inner);
      if (label) lines.push(`[Button] ${label.slice(0, 100)}`);
    } else if (tag === 'figcaption') {
      const txt = stripTags(inner);
      if (txt) lines.push(`[Figure Caption] ${txt.slice(0, 150)}`);
    } else if (/^h[1-6]$/.test(tag)) {
      const txt = stripTags(inner);
      if (txt) lines.push(`[Heading Level ${tag[1]}] ${txt.slice(0, 140)}`);
    } else if (tag === 'img') {
      const alt = getAttr(attrs, 'alt');
      if (alt) lines.push(`[Graphic] ${alt.slice(0, 140)}`);
    } else if (tag === 'math') {
      const spoken = getAttr(attrs, 'alttext') || getAttr(attrs, 'aria-label') || stripTags(inner);
      if (spoken) lines.push(`[Math Formula /AF] ${spoken.slice(0, 160)}`);
    } else if (tag === 'table') {
      const capM = /<caption\b[^>]*>([\s\S]*?)<\/caption>/i.exec(inner);
      const caption = capM ? stripTags(capM[1]).slice(0, 80) : '';
      const headers = [];
      const thRe = /<th\b[^>]*>([\s\S]*?)<\/th>/gi;
      let tm;
      while ((tm = thRe.exec(inner)) !== null && headers.length < 6) {
        const ht = stripTags(tm[1]);
        if (ht) headers.push(ht);
      }
      const rows = (inner.match(/<tr\b/gi) || []).length;
      const capPart = caption ? ` "${caption}"` : '';
      lines.push(`[Table${capPart}: ${rows} rows${headers.length ? `, headers: ${headers.join(' | ')}` : ''}]`);
      const cellRe = /<(th|td)\b[^>]*>([\s\S]*?)<\/\1>/gi;
      let cm;
      while ((cm = cellRe.exec(inner)) !== null && lines.length < maxLines) {
        const cellInner = cm[2];
        const cellText = stripTags(cellInner);
        if (cellText) {
          lines.push(`[Table ${cm[1].toLowerCase() === 'th' ? 'header' : 'cell'}] ${cellText.slice(0, 120)}`);
        }
        extractInlineAnnouncements(cellInner, lines, maxLines);
      }
    } else if (tag === 'label') {
      const txt = stripTags(inner);
      if (txt) lines.push(`[Form Label] ${txt.slice(0, 120)}`);
    } else if (tag === 'input' || tag === 'textarea' || tag === 'select') {
      const type = tag === 'input' ? (getAttr(attrs, 'type') || 'text').toLowerCase() : tag;
      if (type === 'hidden') continue;
      const ctrlId = getAttr(attrs, 'id');
      const assocLabel = ctrlId && labelForMap.has(ctrlId) ? labelForMap.get(ctrlId) : '';
      const label = getAttr(attrs, 'aria-label') || assocLabel || getAttr(attrs, 'placeholder') || getAttr(attrs, 'name') || type;
      const req = /\brequired\b/i.test(attrs) ? ', required' : '';
      lines.push(`[Form Field] ${label.slice(0, 100)} (${type}${req})`);
    } else if (tag === 'li') {
      const txt = stripTags(inner);
      if (txt) lines.push(`[List item] ${txt.slice(0, 130)}`);
      extractInlineAnnouncements(inner, lines, maxLines);
    } else if (tag === 'p') {
      const txt = stripTags(inner);
      if (txt) lines.push(`[Paragraph] ${txt.slice(0, 150)}`);
      extractInlineAnnouncements(inner, lines, maxLines);
    }
  }
  return lines;
}

const ORIGINAL_WARNINGS = Object.freeze({
  'not-provided': 'No original was provided. Only the remediated reading preview is available.',
  unavailable: 'Original unavailable. Text extraction failed or returned unreadable characters. Check the source directly.',
  'image-only': 'The original appears to be a scan with no readable text layer. Run OCR and check the page images.',
  empty: 'The original yielded no text. Its contents and tagging could not be determined.',
  partial: 'The original text preview is partial. Check the source for pages or content missing from the preview.',
});

function originalPreview(extracted) {
  if (!extracted) return { originalStatus: 'not-provided', originalText: '' };
  let text = typeof extracted.text === 'string' ? extracted.text : '';
  if (extracted.kind === 'html') {
    text = stripTags(stripHiddenElements(text.replace(/<(head|script|style|template)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, ' ')));
  }
  text = text.trim();
  if (extracted.method === 'failed' || extracted.unmappedGlyphRatio >= 0.2 ||
      (!text && (extracted.error || extracted.pageErrors > 0))) {
    return { originalStatus: 'unavailable', originalText: '' };
  }
  if (!text) return { originalStatus: extracted.isScanned === true ? 'image-only' : 'empty', originalText: '' };
  const partial = extracted.error || extracted.isScanned || extracted.pageErrors > 0 || text.length > 64000 ||
    extracted.truncatedRows > 0 || extracted.truncatedColumns > 0 || extracted.partial;
  return { originalStatus: partial ? 'partial' : 'readable', originalText: text.slice(0, 64000) };
}

function previewEvidence({ originalText, originalStatus }) {
  const status = originalStatus || (String(originalText || '').trim() ? 'readable' : 'not-provided');
  const warning = ORIGINAL_WARNINGS[status];
  return {
    originalStatus: status, simulated: true, reviewRequired: Boolean(warning), humanReviewRequired: true,
    deliveryStatus: warning ? 'review-required' : 'preview', warnings: warning ? [warning] : [],
  };
}

function buildBeforeScreenReaderLines(originalText, findings = [], maxLines = 12, originalStatus) {
  const lines = [];
  if (Array.isArray(findings) && findings.length) {
    lines.push('[Reported findings] ' + findings.slice(0, 4).join('. '));
  }
  const { warnings } = previewEvidence({ originalText, originalStatus });
  if (warnings.length) lines.push('[Source] ' + warnings[0]);
  const raw = String(originalText || '').replace(/\r/g, '').trim();
  if (!raw) return lines;
  if (!lines.length) lines.push('[Source] Extracted text alone does not establish tagging or reading order.');
  const chunks = raw.split(/\n+/).map((s) => s.trim()).filter(Boolean);
  const shownCount = Math.max(0, maxLines - lines.length);
  for (const ch of chunks.slice(0, shownCount)) lines.push('[Source text] ' + ch.slice(0, 140));
  if (chunks.length > shownCount) {
    lines.push('[Preview truncated] ' + (chunks.length - shownCount) + ' additional line(s) omitted (showing first ' + shownCount + ' of ' + chunks.length + ').');
  }
  return lines;
}

function summarizeAfterLines(afterLines) {
  const counts = { headings: 0, tables: 0, graphics: 0, math: 0, forms: 0, lists: 0, links: 0, landmarks: 0, controls: 0, structure: 0 };
  for (const line of afterLines) {
    if (line.startsWith('[Heading Level')) counts.headings += 1;
    else if (line.startsWith('[Table "') || line.startsWith('[Table:')) counts.tables += 1;
    else if (line.startsWith('[Graphic]')) counts.graphics += 1;
    else if (line.startsWith('[Math Formula')) counts.math += 1;
    else if (line.startsWith('[Form Field]')) counts.forms += 1;
    else if (line.startsWith('[List item]')) counts.lists += 1;
    else if (line.startsWith('[Link]')) counts.links += 1;
    else if (line.startsWith('[Landmark:')) counts.landmarks += 1;
    else if (line.startsWith('[Button]') || line.startsWith('[Disclosure summary]')) counts.controls += 1;
    else if (line.startsWith('[Blockquote]') || line.startsWith('[Figure Caption]') || line.startsWith('[Definition list]') || line.startsWith('[Term]') || line.startsWith('[Definition]')) counts.structure += 1;
  }
  return counts;
}

function classifyAfterLineKind(line) {
  const s = String(line || '');
  if (s.startsWith('[Heading Level')) return 'heading';
  if (s.startsWith('[Table')) return 'table';
  if (s.startsWith('[Graphic]')) return 'graphic';
  if (s.startsWith('[Math Formula')) return 'math';
  if (s.startsWith('[Form ')) return 'form';
  if (s.startsWith('[List item]')) return 'list';
  if (s.startsWith('[Button]') || s.startsWith('[Disclosure summary]')) return 'control';
  if (s.startsWith('[Blockquote]') || s.startsWith('[Figure Caption]') || s.startsWith('[Definition list]') || s.startsWith('[Term]') || s.startsWith('[Definition]')) return 'structure';
  if (s.startsWith('[Link]')) return 'link';
  if (s.startsWith('[Landmark:')) return 'landmark';
  return 'text';
}

function generateBeforeAfterHtml(opts = {}) {
  const title = String(opts.title || 'Accessible Document Transformation');
  const maxBeforeLines = Math.max(1, Math.trunc(Number(opts.maxBeforeLines) || 12));
  const maxAfterLines = Math.max(1, Math.trunc(Number(opts.maxAfterLines) || 5000));
  const beforeLines = buildBeforeScreenReaderLines(opts.originalText, opts.originalFindings, maxBeforeLines, opts.originalStatus);
  const rawAfterLines = buildAfterScreenReaderLines(opts.remediatedHtml, maxAfterLines + 1);
  const afterTruncated = rawAfterLines.length > maxAfterLines;
  const afterLines = afterTruncated ? rawAfterLines.slice(0, maxAfterLines) : rawAfterLines;
  const stats = summarizeAfterLines(afterLines);
  if (afterTruncated) {
    afterLines.push(`[Preview truncated] Additional structured announcement(s) omitted (showing first ${maxAfterLines}).`);
  }
  const ua2SummaryRaw = opts.ua2Summary ? String(opts.ua2Summary) : '';
  const ua2Badge = ua2SummaryRaw
    ? `PDF/UA-2: ${escHtml(ua2SummaryRaw)}`
    : 'Accessible Semantic HTML (Unverified — Human Review Required)';
  // Summary prose alone cannot establish a pass. Only the verified caller can.
  const badgeStatus = opts.badgeStatus === 'pass' && ua2SummaryRaw ? 'pass'
    : opts.badgeStatus === 'fail' ? 'fail' : 'unverified';

  const statPills = [
    `${stats.headings} Headings`,
    `${stats.tables} Tables`,
    `${stats.graphics} Described Graphics`,
    stats.links ? `${stats.links} Links` : null,
    stats.forms ? `${stats.forms} Form Fields` : null,
    stats.math ? `${stats.math} MathML Formulas` : null,
    stats.landmarks ? `${stats.landmarks} Landmarks` : null,
    stats.controls ? `${stats.controls} Controls` : null,
    stats.structure ? `${stats.structure} Structure Cues` : null,
  ].filter(Boolean);

  const filterChips = [
    ['all', 'All', afterLines.length],
    stats.headings ? ['heading', 'Headings', stats.headings] : null,
    stats.tables ? ['table', 'Tables', stats.tables] : null,
    stats.graphics ? ['graphic', 'Graphics', stats.graphics] : null,
    stats.math ? ['math', 'Math', stats.math] : null,
    stats.forms ? ['form', 'Forms', stats.forms] : null,
    stats.links ? ['link', 'Links', stats.links] : null,
    stats.landmarks ? ['landmark', 'Landmarks', stats.landmarks] : null,
    stats.controls ? ['control', 'Controls', stats.controls] : null,
    stats.structure ? ['structure', 'Structure', stats.structure] : null,
  ].filter(Boolean);

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<meta name="referrer" content="no-referrer">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
<title>Simulated reading preview — ${escHtml(title)}</title>
<style>
  :root{--navy:#0f2942;--red:#991b1b;--red-bg:#fef2f2;--green:#166534;--green-bg:#f0fdf4;--border:#cbd5e1;--bg:#f8fafc;--text:#0f172a;--focus:#0b57d0}
  *{box-sizing:border-box}
  body{font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;margin:0;background:var(--bg);color:var(--text);line-height:1.55}
  .skip-link{position:absolute;left:-9999px;top:0;background:#fff;color:var(--navy);padding:0.6rem 1rem;font-weight:700;z-index:10}
  .skip-link:focus{left:0.5rem;top:0.5rem;outline:3px solid var(--focus);outline-offset:2px}
  a:focus-visible,button:focus-visible{outline:3px solid var(--focus);outline-offset:2px}
  .chip-bar{display:flex;flex-wrap:wrap;gap:0.4rem;align-items:center;margin:0 0 0.9rem}
  .chip-btn{padding:0.3rem 0.75rem;min-height:26px;border-radius:999px;border:1px solid #64748b;background:#fff;color:var(--text);font-size:0.82rem;font-weight:600;cursor:pointer}
  .chip-btn[aria-pressed="true"]{background:var(--navy);color:#fff;border-color:var(--navy)}
  .chip-status{font-size:0.82rem;color:#475569;margin-inline-start:auto}
  ul.transcript li[hidden]{display:none}
  @media (prefers-reduced-motion:reduce){*,*::before,*::after{transition:none!important;animation:none!important;scroll-behavior:auto!important}}
  @media (forced-colors:active){.panel,.badge,.chip-btn,ul.transcript li{border:1px solid CanvasText}a:focus-visible,button:focus-visible,.skip-link:focus{outline:3px solid Highlight}}
  @media print{body{background:#fff}.skip-link,.chip-bar{display:none!important}.panel{break-inside:avoid;border-color:#000}header{background:#fff;color:#000;border-bottom:2px solid #000}.stat-pill{background:#f1f5f9;color:#000;border:1px solid #94a3b8}}
  header{background:var(--navy);color:#fff;padding:1.5rem 1.25rem}
  main{max-width:1100px;margin:1.5rem auto 2.5rem;padding:0 1.25rem}
  .stats{display:flex;flex-wrap:wrap;gap:0.45rem;margin-top:0.75rem}
  .stat-pill{display:inline-block;padding:0.18rem 0.6rem;border-radius:999px;background:rgba(255,255,255,0.16);color:#fff;font-size:0.8rem;font-weight:600}
  .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:1.25rem}
  .panel{background:#fff;border:1px solid var(--border);border-radius:10px;padding:1.25rem}
  .panel.before{border-top:5px solid var(--red)}
  .panel.after{border-top:5px solid var(--green)}
  h1{margin:0 0 0.25rem;font-size:1.5rem}
  h2{margin:0 0 0.75rem;font-size:1.1rem}
  .badge{display:inline-block;padding:0.2rem 0.6rem;border-radius:999px;font-size:0.8rem;font-weight:700;margin-bottom:0.75rem}
  .before .badge{background:var(--red-bg);color:var(--red)}
  .after .badge.pass{background:var(--green-bg);color:var(--green)}
  .after .badge.fail{background:var(--red-bg);color:var(--red)}
  .after .badge.unverified{background:#fef3c7;color:#78350f;border:1px solid #b45309}
  ul.transcript{list-style:none;padding:0;margin:0;font-family:ui-monospace,Consolas,monospace;font-size:0.86rem}
  ul.transcript li{padding:0.45rem 0.65rem;margin-bottom:0.4rem;border-radius:6px;background:#f8fafc;border:1px solid #e2e8f0;word-break:break-word}
  .after ul.transcript li{background:var(--green-bg);border-color:#bbf7d0}
  .before ul.transcript li{background:var(--red-bg);border-color:#fecaca}
</style>
</head>
<body>
<a class="skip-link" href="#comparison-main">Skip to comparison</a>
<header>
  <h1>Before and after · Simulated reading preview</h1>
  <p style="margin:0;opacity:0.9">${escHtml(title)}</p>
  <div class="stats" aria-label="Remediated semantic structure counts">
    ${statPills.map((p) => `<span class="stat-pill">${escHtml(p)}</span>`).join('\n    ')}
  </div>
</header>
<main id="comparison-main">
  <p>This preview uses extracted text and HTML structure. Actual announcements vary by reader and settings. Test the files with assistive technology before sharing.</p>
  <div class="grid">
    <section class="panel before" aria-labelledby="before-h">
      <span class="badge">Original Document (Before)</span>
      <h2 id="before-h">Original text preview</h2>
      <ul class="transcript">
        ${beforeLines.map((l) => `<li>${escHtml(l)}</li>`).join('\n        ')}
      </ul>
    </section>
    <section class="panel after" aria-labelledby="after-h">
      <span class="badge ${badgeStatus}">${ua2Badge}</span>
      <h2 id="after-h">Simulated reading after remediation</h2>
      ${filterChips.length > 1 ? `<div class="chip-bar" role="group" aria-label="Filter remediated announcements by element type">
        ${filterChips.map(([k, lbl, cnt], i) => `<button type="button" class="chip-btn" data-kind="${escHtml(k)}" aria-pressed="${i === 0 ? 'true' : 'false'}">${escHtml(lbl)} (${cnt})</button>`).join('\n        ')}
        <span id="after-filter-status" class="chip-status" role="status" aria-live="polite">Showing ${afterLines.length} of ${afterLines.length}</span>
      </div>` : ''}
      <ul class="transcript" id="after-transcript">
        ${afterLines.map((l) => `<li data-kind="${classifyAfterLineKind(l)}">${escHtml(l)}</li>`).join('\n        ')}
      </ul>
    </section>
  </div>
</main>
<script>
(function () {
  var btns = Array.prototype.slice.call(document.querySelectorAll('.chip-btn'));
  var items = Array.prototype.slice.call(document.querySelectorAll('#after-transcript li'));
  var status = document.getElementById('after-filter-status');
  if (!btns.length || !items.length) return;
  btns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var kind = btn.getAttribute('data-kind') || 'all';
      var kindLabel = (btn.textContent || kind).replace(/\s*\(\d+\)\s*$/, '').trim();
      btns.forEach(function (b) { b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'); });
      var shown = 0;
      items.forEach(function (li) {
        var vis = kind === 'all' || li.getAttribute('data-kind') === kind;
        li.hidden = !vis;
        if (vis) shown += 1;
      });
      if (status) status.textContent = 'Showing ' + shown + ' ' + (kind === 'all' ? 'total' : kindLabel.toLowerCase()) + ' of ' + items.length + ' announcements';
    });
  });
})();
</script>
</body>
</html>`;
}

module.exports = {
  stripHiddenElements,
  originalPreview,
  previewEvidence,
  buildBeforeScreenReaderLines,
  buildAfterScreenReaderLines,
  summarizeAfterLines,
  generateBeforeAfterHtml,
};
