'use strict';

/**
 * Before/After Screen-Reader Transcript Generator for AlloFlow MCP.
 * Deterministically builds a side-by-side HTML comparison showing what NVDA/VoiceOver
 * announces on an untagged source document vs. the remediated semantic HTML/PDF/UA-2.
 */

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

function stripAriaHiddenElements(html) {
  let out = String(html || '');
  const openRe = /<([a-z][a-z0-9-]*)\b[^>]*\baria-hidden\s*=\s*(?:"true"|'true'|true)(?=[\s/>])[^>]*>/i;
  let guard = 0;
  while (guard++ < 5000) {
    const m = openRe.exec(out);
    if (!m) break;
    const tag = m[1].toLowerCase();
    const start = m.index;
    const openEnd = start + m[0].length;
    // Self-closing tag or void HTML element
    if (/\/\s*>$/.test(m[0]) || /^(?:area|base|br|col|embed|hr|img|input|link|meta|param|source|track|wbr)$/.test(tag)) {
      out = out.slice(0, start) + out.slice(openEnd);
      continue;
    }
    const tagRe = new RegExp(`<(\\/?)${tag}\\b([^>]*)>`, 'gi');
    tagRe.lastIndex = openEnd;
    let depth = 1;
    let end = out.length;
    let tm;
    while ((tm = tagRe.exec(out)) !== null) {
      if (tm[1] === '/') {
        depth -= 1;
        if (depth === 0) {
          end = tm.index + tm[0].length;
          break;
        }
      } else if (!/\/\s*>$/.test(tm[0])) {
        depth += 1;
      }
    }
    out = out.slice(0, start) + ' ' + out.slice(end);
  }
  return out;
}

function buildAfterScreenReaderLines(remediatedHtml, maxLines = 5000) {
  const html = stripAriaHiddenElements(
    String(remediatedHtml || '')
      .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
      .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '')
  );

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
      // Only descend into generic containers when they aren't role="heading".
      const nested = buildAfterScreenReaderLines(inner, Math.max(0, maxLines - lines.length));
      for (const nLine of nested) {
        if (lines.length >= maxLines) break;
        lines.push(nLine);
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
      const nested = buildAfterScreenReaderLines(inner, Math.max(0, maxLines - lines.length));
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
    } else if (tag === 'label') {
      const txt = stripTags(inner);
      if (txt) lines.push(`[Form Label] ${txt.slice(0, 120)}`);
    } else if (tag === 'input' || tag === 'textarea' || tag === 'select') {
      const type = tag === 'input' ? (getAttr(attrs, 'type') || 'text').toLowerCase() : tag;
      if (type === 'hidden') continue;
      const label = getAttr(attrs, 'aria-label') || getAttr(attrs, 'placeholder') || getAttr(attrs, 'name') || type;
      const req = /\brequired\b/i.test(attrs) ? ', required' : '';
      lines.push(`[Form Field] ${label.slice(0, 100)} (${type}${req})`);
    } else if (tag === 'li') {
      const txt = stripTags(inner);
      if (txt) lines.push(`[List item] ${txt.slice(0, 130)}`);
      extractInlineAnnouncements(inner, lines, maxLines);
    } else if (tag === 'p') {
      const txt = stripTags(inner);
      if (txt && txt.length >= 2) lines.push(`[Paragraph] ${txt.slice(0, 150)}`);
      extractInlineAnnouncements(inner, lines, maxLines);
    }
  }
  return lines;
}

function buildBeforeScreenReaderLines(originalText, findings = [], maxLines = 12) {
  const lines = [];
  if (Array.isArray(findings) && findings.length) {
    lines.push(`[Document Warning] ${findings.slice(0, 4).join('; ')}`);
  } else {
    lines.push('[Document Warning] Untagged or flat text layer — no heading navigation, table headers, or reading landmarks.');
  }
  const raw = String(originalText || '').replace(/\r/g, '').trim();
  if (!raw) {
    lines.push('[Blank / Image-Only Page] Screen reader announces: "Empty page" or "Graphic, unlabelled".');
    return lines;
  }
  const chunks = raw.split(/\n+/).map((s) => s.trim()).filter(Boolean);
  const shownCount = Math.max(0, maxLines - 1);
  for (const ch of chunks.slice(0, shownCount)) {
    lines.push(`[Unstructured text] ${ch.slice(0, 140)}`);
  }
  if (chunks.length > shownCount) {
    lines.push(`[Preview truncated] ${chunks.length - shownCount} additional unstructured line(s) omitted (showing first ${shownCount} of ${chunks.length}).`);
  }
  return lines;
}

function summarizeAfterLines(afterLines) {
  const counts = { headings: 0, tables: 0, graphics: 0, math: 0, forms: 0, lists: 0, links: 0, landmarks: 0 };
  for (const line of afterLines) {
    if (line.startsWith('[Heading Level')) counts.headings += 1;
    else if (line.startsWith('[Table')) counts.tables += 1;
    else if (line.startsWith('[Graphic]')) counts.graphics += 1;
    else if (line.startsWith('[Math Formula')) counts.math += 1;
    else if (line.startsWith('[Form Field]')) counts.forms += 1;
    else if (line.startsWith('[List item]')) counts.lists += 1;
    else if (line.startsWith('[Link]')) counts.links += 1;
    else if (line.startsWith('[Landmark:')) counts.landmarks += 1;
  }
  return counts;
}

function generateBeforeAfterHtml(opts = {}) {
  const title = String(opts.title || 'Accessible Document Transformation');
  const beforeLines = buildBeforeScreenReaderLines(opts.originalText, opts.originalFindings, opts.maxBeforeLines || 12);
  const afterLines = buildAfterScreenReaderLines(opts.remediatedHtml, opts.maxAfterLines || 5000);
  const stats = summarizeAfterLines(afterLines);
  const ua2Badge = opts.ua2Summary
    ? `PDF/UA-2: ${escHtml(opts.ua2Summary)}`
    : 'Accessible Semantic HTML (Unverified — Human Review Required)';

  const statPills = [
    `${stats.headings} Headings`,
    `${stats.tables} Tables`,
    `${stats.graphics} Described Graphics`,
    stats.links ? `${stats.links} Links` : null,
    stats.forms ? `${stats.forms} Form Fields` : null,
    stats.math ? `${stats.math} MathML Formulas` : null,
    stats.landmarks ? `${stats.landmarks} Landmarks` : null,
  ].filter(Boolean);

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<meta name="referrer" content="no-referrer">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
<title>Before &amp; After Screen-Reader Comparison — ${escHtml(title)}</title>
<style>
  :root{--navy:#0f2942;--red:#991b1b;--red-bg:#fef2f2;--green:#166534;--green-bg:#f0fdf4;--border:#cbd5e1;--bg:#f8fafc;--text:#0f172a;--focus:#0b57d0}
  *{box-sizing:border-box}
  body{font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;margin:0;background:var(--bg);color:var(--text);line-height:1.55}
  .skip-link{position:absolute;left:-9999px;top:0;background:#fff;color:var(--navy);padding:0.6rem 1rem;font-weight:700;z-index:10}
  .skip-link:focus{left:0.5rem;top:0.5rem;outline:3px solid var(--focus);outline-offset:2px}
  a:focus-visible{outline:3px solid var(--focus);outline-offset:2px}
  @media (prefers-reduced-motion:reduce){*,*::before,*::after{transition:none!important;animation:none!important;scroll-behavior:auto!important}}
  @media (forced-colors:active){.panel,.badge,ul.transcript li{border:1px solid CanvasText}a:focus-visible,.skip-link:focus{outline:3px solid Highlight}}
  @media print{body{background:#fff}.skip-link{display:none!important}.panel{break-inside:avoid;border-color:#000}header{background:#fff;color:#000;border-bottom:2px solid #000}.stat-pill{background:#f1f5f9;color:#000;border:1px solid #94a3b8}}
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
  .after .badge{background:var(--green-bg);color:var(--green)}
  ul.transcript{list-style:none;padding:0;margin:0;font-family:ui-monospace,Consolas,monospace;font-size:0.86rem}
  ul.transcript li{padding:0.45rem 0.65rem;margin-bottom:0.4rem;border-radius:6px;background:#f8fafc;border:1px solid #e2e8f0;word-break:break-word}
  .after ul.transcript li{background:var(--green-bg);border-color:#bbf7d0}
  .before ul.transcript li{background:var(--red-bg);border-color:#fecaca}
</style>
</head>
<body>
<a class="skip-link" href="#comparison-main">Skip to comparison</a>
<header>
  <h1>Before &amp; After Screen-Reader Comparison</h1>
  <p style="margin:0;opacity:0.9">${escHtml(title)}</p>
  <div class="stats" aria-label="Remediated semantic structure counts">
    ${statPills.map((p) => `<span class="stat-pill">${escHtml(p)}</span>`).join('\n    ')}
  </div>
</header>
<main id="comparison-main">
  <div class="grid">
    <section class="panel before" aria-labelledby="before-h">
      <span class="badge">Original Document (Before)</span>
      <h2 id="before-h">What NVDA / VoiceOver Hears Before Remediation</h2>
      <ul class="transcript">
        ${beforeLines.map((l) => `<li>${escHtml(l)}</li>`).join('\n        ')}
      </ul>
    </section>
    <section class="panel after" aria-labelledby="after-h">
      <span class="badge">${ua2Badge}</span>
      <h2 id="after-h">What NVDA / VoiceOver Hears After AlloFlow</h2>
      <ul class="transcript">
        ${afterLines.map((l) => `<li>${escHtml(l)}</li>`).join('\n        ')}
      </ul>
    </section>
  </div>
</main>
</body>
</html>`;
}

module.exports = {
  buildBeforeScreenReaderLines,
  buildAfterScreenReaderLines,
  summarizeAfterLines,
  generateBeforeAfterHtml,
};
