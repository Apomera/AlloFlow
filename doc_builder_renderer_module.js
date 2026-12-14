(function(){"use strict";
if(window.AlloModules&&window.AlloModules.DocBuilderRendererModule){console.log("[CDN] DocBuilderRendererModule already loaded, skipping"); return;}
// doc_builder_renderer_source.jsx — deterministic structured-block HTML renderer.
// Kept separate from the remediation orchestrator so block rendering has an
// explicit dependency contract and can be exercised without running the PDF pipeline.

function _ensureDocBuilderA11yCss() {
  if (typeof document === 'undefined' || !document.head || typeof document.getElementById !== 'function' || typeof document.createElement !== 'function') return;
  if (document.getElementById('allo-doc-builder-a11y-css')) return;
  const st = document.createElement('style');
  st.id = 'allo-doc-builder-a11y-css';
  const SCOPES = ['[data-img-placeholder="true"]', '[data-allo-reconstructed]'];
  const RT = 'html[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) body';
  const DARK = ['html.dark body', 'html.theme-dark body', 'html[data-reading-theme="dark"] body', 'html body.dark', 'html body.theme-dark', 'html body[data-reading-theme="dark"]', 'html body .dark', 'html body .theme-dark', 'html body [data-reading-theme="dark"]'];
  const HC = ['html.theme-contrast body', 'html[data-reading-theme="highContrast"] body', 'html body.theme-contrast', 'html body[data-reading-theme="highContrast"]', 'html body .theme-contrast', 'html body [data-reading-theme="highContrast"]'];
  const on = (ps, suf) => ps.map((p) => SCOPES.map((sc) => `${p} ${sc}${suf}`).join(', ')).join(', ');
  const rtOn = (suf) => SCOPES.map((sc) => `${RT} ${sc}${suf}`).join(', ');
  st.textContent =
    '[data-img-placeholder="true"] button,[data-img-placeholder="true"] label,[data-img-placeholder="true"] a,[data-allo-reconstructed] button,[data-allo-reconstructed] a{touch-action:manipulation;}' +
    '[data-img-placeholder="true"] button:focus-visible,[data-img-placeholder="true"] label:focus-within,[data-img-placeholder="true"] a:focus-visible,[data-allo-reconstructed] :focus-visible{outline:2px solid #2563eb !important;outline-offset:2px !important;}' +
    '@media (forced-colors: active){[data-img-placeholder="true"],[data-allo-reconstructed]{background:Canvas !important;color:CanvasText !important;border:2px solid CanvasText !important;}[data-img-placeholder="true"] button,[data-img-placeholder="true"] label,[data-allo-reconstructed] button{background:ButtonFace !important;color:ButtonText !important;border:2px solid ButtonText !important;}[data-img-placeholder="true"] button:focus-visible,[data-img-placeholder="true"] label:focus-within,[data-img-placeholder="true"] a:focus-visible,[data-allo-reconstructed] :focus-visible{outline:2px solid Highlight !important;outline-offset:2px !important;}}' +
    '@media (prefers-reduced-motion: reduce){[data-img-placeholder="true"] *,[data-img-placeholder="true"] *::before,[data-img-placeholder="true"] *::after,[data-allo-reconstructed] *{animation-duration:0.01ms !important;animation-iteration-count:1 !important;transition-duration:0.01ms !important;scroll-behavior:auto !important;}}' +
    '@media screen{' +
    `${rtOn('')},${rtOn(' :where(div,section,figure,figcaption,aside,table,thead,tbody,tr,th,td,blockquote)[style*="background"]')}{background:var(--allo-rt-surface,#faf5eb) !important;background-color:var(--allo-rt-surface,#faf5eb) !important;color:var(--allo-rt-fg,#1f2937) !important;border-color:var(--allo-rt-border,#cbd5e1) !important;}` +
    `${rtOn(' :where(h1,h2,h3,h4,p,span,label,li,strong,small,th,td,figcaption,div)')}{color:var(--allo-rt-fg,#1f2937) !important;}` +
    `${rtOn(' :where(button:not([data-allo-placeholder-action="pick"]),label[data-allo-placeholder-action])')}{background:var(--allo-rt-control,var(--allo-rt-surface-raised,#fffdf8)) !important;color:var(--allo-rt-fg,#1f2937) !important;border:1px solid var(--allo-rt-border,#94a3b8) !important;}` +
    `${rtOn(' button[data-allo-placeholder-action="pick"]:not(#db-rt):not(#db-rt):not(#db-rt)')}{background:#6d28d9 !important;background-color:#6d28d9 !important;color:#ffffff !important;border:1px solid #4c1d95 !important;}` +
    `${on(DARK, '')}{background:#0f172a !important;background-color:#0f172a !important;color:#f1f5f9 !important;border-color:#475569 !important;color-scheme:dark;}` +
    `${on(DARK, ' :where(div,section,figure,figcaption,aside,table,thead,tbody,tr,th,td,blockquote)[style*="background"]')}{background:#1e293b !important;background-color:#1e293b !important;color:#f1f5f9 !important;border-color:#475569 !important;}` +
    `${on(DARK, ' :where(h1,h2,h3,h4,p,span,label,li,strong,small,th,td,figcaption,div)')}{color:#f1f5f9 !important;}` +
    `${on(DARK, ' :where(button:not([data-allo-placeholder-action="pick"]),label[data-allo-placeholder-action])')}{background:#1e293b !important;color:#f8fafc !important;border:1px solid #64748b !important;}` +
    `${on(DARK, ' button[data-allo-placeholder-action="pick"]')}{background:#6d28d9 !important;background-color:#6d28d9 !important;color:#ffffff !important;border:1px solid #a78bfa !important;}` +
    `${on(HC, '')},${on(HC, ' :where(div,section,figure,figcaption,aside,table,thead,tbody,tr,th,td,blockquote)[style*="background"]')}{background:#000000 !important;background-color:#000000 !important;color:#ffffff !important;border:2px solid #ffff00 !important;color-scheme:dark;}` +
    `${on(HC, ' :where(h1,h2,h3,h4,p,span,label,li,strong,small,th,td,figcaption,div)')}{color:#ffffff !important;}` +
    `${on(HC, ' :where(button,label[data-allo-placeholder-action],label:has([data-allo-placeholder-action]),label[style*="background"])')}{background:#000000 !important;background-color:#000000 !important;color:#ffff00 !important;border:2px solid #ffff00 !important;}` +
    `${on(HC, ' :focus-visible')}{outline:3px solid #ffff00 !important;outline-offset:2px !important;}` +
    '}';
  document.head.appendChild(st);
}
_ensureDocBuilderA11yCss();

function createDocBuilderRenderer(deps) {
  _ensureDocBuilderA11yCss();
  deps = deps || {};
  const {
    docStyle: rawDocStyle,
    _accessibleHeaderColors,
    _alloCellRichText,
    _emitAccessibleTableHtml,
    _pipeLog,
    _sanitizeRawHtmlBlock,
    _validateTableGrid,
    renderWordArtHtml,
    warnLog,
  } = deps;
  const _warnLog = typeof warnLog === 'function' ? warnLog : (...args) => console.warn(...args);
  const _docT = (key, fallback) => {
    const fn = typeof deps.t === 'function' ? deps.t : (typeof window !== 'undefined' && typeof window.__alloT === 'function' ? window.__alloT : null);
    let val = null;
    if (fn) { try { val = fn(key); } catch (_) { val = null; } }
    return (typeof val === 'string' && val.trim() && val !== key) ? val : fallback;
  };
  const _docEscAttr = (v) => String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  if (!rawDocStyle || typeof rawDocStyle !== 'object') throw new Error('DocBuilderRenderer requires docStyle');
  const _safeCssColor = (val, fallback) => {
    const s = String(val == null ? '' : val).trim();
    if (!s || s.length > 80 || /["'<>;\\]|(?:url|expression|import)\s*\(?/i.test(s)) return fallback;
    if (/^#[0-9a-f]{3,8}$/i.test(s) || /^(?:rgb|hsl)a?\(\s*[\d.,%\s/+-]+\s*\)$/i.test(s) || /^[a-z]{3,24}$/i.test(s)) return s;
    return fallback;
  };
  const _safeCssBg = (val, fallback) => {
    const s = String(val == null ? '' : val).trim();
    if (!s || s.length > 220 || /["'<>;\\]|(?:url|expression|@import|javascript|vbscript)/i.test(s)) return fallback;
    const solid = _safeCssColor(s, '');
    if (solid) return solid;
    if (/^(?:linear|radial)-gradient\(\s*[#a-z0-9(),.%+\-\s]+\)$/i.test(s)) return s;
    return fallback;
  };
  const docStyle = {
    ...rawDocStyle,
    headingColor: _safeCssColor(rawDocStyle.headingColor, '#1e293b'),
    accentColor: _safeCssColor(rawDocStyle.accentColor, '#4f46e5'),
    tableBg: _safeCssBg(rawDocStyle.tableBg, '#ffffff'),
    tableBorder: _safeCssColor(rawDocStyle.tableBorder, '#cbd5e1'),
    bgColor: _safeCssBg(rawDocStyle.bgColor, '#ffffff'),
    sectionBorderColor: _safeCssColor(rawDocStyle.sectionBorderColor, '#cbd5e1'),
    headerBg: _safeCssBg(rawDocStyle.headerBg, '#1e293b'),
    bodyColor: _safeCssColor(rawDocStyle.bodyColor, '#1e293b'),
    textColor: _safeCssColor(rawDocStyle.textColor, '#1e293b'),
  };
  for (const pair of [
    ['_accessibleHeaderColors', _accessibleHeaderColors],
    ['_alloCellRichText', _alloCellRichText],
    ['_emitAccessibleTableHtml', _emitAccessibleTableHtml],
    ['_pipeLog', _pipeLog],
    ['_sanitizeRawHtmlBlock', _sanitizeRawHtmlBlock],
    ['_validateTableGrid', _validateTableGrid],
    ['renderWordArtHtml', renderWordArtHtml],
  ]) {
    if (typeof pair[1] !== 'function') throw new Error('DocBuilderRenderer requires ' + pair[0]);
  }
  // Items that print their own marker ("A.", "a)", "1.", "(iv)", "•") also got the browser's, so the
  // list read "1. A." until an AI fix pass added list-style-type:none (keyless 11-02 policy, fda).
  // Keep the printed marker verbatim (coverage counts it) and hide the automatic one instead.
  const _listItemsCarryOwnMarkers = (items) => items.length > 0 && items.every((item) => {
    const plain = String(item == null ? '' : item).replace(/<[^>]*>/g, '').replace(/&nbsp;|&#160;/gi, ' ')
      .replace(/\*\*|__/g, '').trimStart().replace(/^[*_](?=\S)/, '').replace(/^(\S+?)[*_]+(?=\s|$)/, '$1');
    return /^(?:\(?(?:\d{1,3}(?:\.\d{1,3})*|[A-Za-z]|[ivxlcdm]{1,6}|[IVXLCDM]{1,6})[.)]|[•●○◦▪■□►▸‣⁃–—*-])(?=\s|$)/.test(plain);
  });
  const _listOpenTag = (tag, items) => `<${tag} style="margin:0.6em 0;padding-inline-start:1.5em${_listItemsCarryOwnMarkers(items) ? ';list-style-type:none' : ''}">`;
const renderJsonToHtml = (blocks) => {
        if (!Array.isArray(blocks)) return '';
        // The banner card already renders the document title as the h1, and models routinely emit an
        // h1 block with the same title right after it (NCES tables pilot, 2026-09-13). The single-h1
        // net then demotes that duplicate to an h2, so a screen-reader user heard the title twice, as
        // h1 then h2. Drop an h1 block whose text repeats a banner title in this same block list.
        const _headingKey = (value) => String(value == null ? '' : value).replace(/\s+/g, ' ').trim().replace(/[.:!?\s]+$/, '').toLowerCase();
        const _bannerTitleKeys = new Set(blocks
          .filter((b) => b && typeof b === 'object' && (b.type === 'banner' || (!b.type && b.title)) && b.title)
          .map((b) => _headingKey(b.title))
          .filter(Boolean));
        return blocks.map((block, blockIdx) => {
          // Guard: skip invalid blocks
          if (!block || typeof block !== 'object') return '';
          // Operate on a shallow CLONE so this renderer is idempotent: the chunked-generation path
          // re-invokes renderJsonToHtml on the SAME blocks array on retry, and the normalizations below
          // mutate fields in place — double-cleaning a second time corrupted the output. Clone touches
          // only primitive fields + reassigns block.items to a new array, so a shallow copy is safe.
          block = { ...block };
          // ── Normalize alternate schemas ──
          // Gemini sometimes returns {"tag":"p","class":"ds6","content":"..."} or
          // {"element":"p","text":"..."} instead of {"type":"p","text":"..."}.
          // Map all known variants to the canonical {type, text} schema.
          if (!block.type && block.tag) block.type = block.tag;
          if (!block.type && block.element) block.type = block.element;
          if (!block.text && block.content) block.text = block.content;
          if (!block.text && block.value) block.text = block.value;
          if (!block.text && block.body) block.text = block.body;
          // "fixed_html" or "output_html" as raw HTML content
          if (!block.html && block.fixed_html) block.html = block.fixed_html;
          if (!block.html && block.output_html) block.html = block.output_html;
          if (!block.html && block.accessible_html) block.html = block.accessible_html;
          if (!block.type && !block.text && !block.html && !block.title && !block.items) return '';
          if (!block.type && block.text) block.type = 'p';
          if (!block.type && block.title) block.type = 'banner';
          if (!block.type && block.items) block.type = 'ul';
          if (!block.type && block.headers) block.type = 'table';
          if (!block.type && block.html) block.type = 'rawhtml';
          if (!block.type && block.description) block.type = 'image';
          const sanitizeField = (val) => { if (typeof val !== 'string') return String(val || ''); return val.replace(/\\\\n/g, ' ').replace(/\\0/g, '').trim(); };
          // XSS guard: AI-produced block text is interpolated into the HTML templates
          // below. A prompt-injected / compromised model could emit <img onerror=…>,
          // <script>, or event handlers. Escape ALL markup, then re-allow ONLY
          // attribute-less safe inline tags so intended emphasis survives while every
          // scripting vector is neutralized (no attributes can pass the allow-list).
          const escapeTextField = (val) => {
            let _openAnchors = 0;
            // The extraction prompt tells the model to write HTML in p/li text (<strong>, <em>,
            // <a href>), and a model writing HTML writes entities: "Show &amp; Tell",
            // "Fiorella &amp; Mayer". Escaping every "&" turned each of those into "&amp;amp;",
            // which renders and is read aloud as the literal word "amp" — and the fix loop could
            // not repair it, because dropping that visible "amp" token trips the strict
            // reading-order gate. Leave a well-formed entity alone; escape every other "&".
            // This keeps the XSS guard intact: "<" and ">" are still escaped unconditionally, and
            // an entity can only ever decode to text, never to markup.
            const s = String(val == null ? '' : val)
              .replace(/&(?!(?:[a-zA-Z][a-zA-Z0-9]{1,31}|#[0-9]{1,7}|#[xX][0-9a-fA-F]{1,6});)/g, '&amp;')
              .replace(/</g, '&lt;').replace(/>/g, '&gt;')
              .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
            const withInline = s
              // (2026-10-25) A language change marked on an inline run (<em lang='en'>charter</em>,
              // <span lang="ar" dir="rtl">…</span>, WCAG 3.1.2). The rule below re-allowed the
              // attribute-less CLOSER only, so the opener shipped as visible "<em lang='en'>" with its
              // closer gone, and the fix loop's content gate refused the repair. Converted only as a
              // matched pair whose sole attributes are a BCP-47-shaped lang and optional dir.
              .replace(/&lt;(span|em|strong|i|b)\s+lang=(&quot;|&#39;)([a-zA-Z]{2,3}(?:-[a-zA-Z0-9]{2,8}){0,3})\2(?:\s+dir=(&quot;|&#39;)(rtl|ltr)\4)?&gt;([\s\S]*?)&lt;\/\1&gt;/gi,
                (m, tag, q, lang, dq, dir, inner) => '<' + tag.toLowerCase() + ' lang="' + lang + '"' + (dir ? ' dir="' + dir.toLowerCase() + '"' : '') + '>' + inner + '</' + tag.toLowerCase() + '>')
              .replace(/&lt;(\/?(?:strong|em|b|i|u|sub|sup|mark|code|s|small))&gt;/gi, '<$1>')
              .replace(/&lt;br\s*\/?&gt;/gi, '<br>')
              // H9 (audit 2026-07-26): re-allow INLINE ANCHORS. The extraction prompt explicitly
              // instructs the model to emit <a href='url'>descriptive link text</a> inside paragraph
              // text (doc_pipeline_source.jsx ~21877), and this escaper turned every one into
              // visible literal markup — so a remediated document showed raw &lt;a href=...&gt; to
              // sighted readers and gave screen-reader users no links at all, in a pipeline whose
              // whole purpose is WCAG conformance (2.4.4 Link Purpose).
              // The allow-list stays strict: ONLY href, only schemes safeHref permits, and the href
              // is re-escaped — so no other attribute (onclick, target, style) can survive, which is
              // the property that made attribute-less tags safe in the first place.
              // Deep dive 2026-07-27 — TWO defects in the first version of this, both fixed by
              // matching the opener and its closer in ONE pass instead of counting and replaying:
              //
              //   1. the href capture was `[^&]*?`, which cannot span `&amp;`. Since escapeTextField
              //      runs `.replace(/&/g,'&amp;')` FIRST, every href with a query string
              //      (…?topic=iep&lang=en — district portals, Google Docs, any utm-tagged link)
              //      failed the allow-list and shipped as visible literal markup, which is the exact
              //      bug H9 was written to fix.
              //   2. the closer pass assigned `</a>` in DOCUMENT ORDER while the counter only knew
              //      HOW MANY openers succeeded. With one failing and one passing anchor in the same
              //      paragraph, the closer belonging to the still-escaped anchor was consumed,
              //      leaving an orphan `</a>` and a real link that never closes — unbalanced markup
              //      in a document this pipeline validates against PDF/UA and axe.
              //
              // Pairing them removes both: an anchor either converts whole or stays escaped whole,
              // so the output is balanced no matter how many fail. The allow-list is unchanged and
              // still strict — ONLY href, only safeHref's schemes, href re-escaped, and the `&gt;`
              // immediately after the closing quote still bars any second attribute.
              .replace(/&lt;a\s+href=(?:&quot;|&#39;)((?:(?!&quot;|&#39;|&gt;).)*?)(?:&quot;|&#39;)&gt;([\s\S]*?)&lt;\/a&gt;/gi, (m, rawHref, inner) => {
                const decoded = String(rawHref).replace(/&amp;/g, '&');
                _openAnchors++;
                return '<a href="' + safeHref(decoded) + '">' + inner + '</a>';
              });
            return withInline;
          };
          // Only allow safe URL schemes in link hrefs (block javascript:, data:, etc.).
          const safeHref = (u) => { const v = String(u || '').trim(); return /^(https?:|mailto:|tel:|#|\/(?![\/\\])|\.)/i.test(v) ? v.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;') : '#'; };
          try {
          // Clean block text: strip leaked quoted JSON keys and literal \n without eating natural English labels like "Title: ..." or "Description: ...".
          if (typeof block.text === 'string' && block.text) {
            block.text = block.text
              .replace(/\\n/g, ' ')
              .replace(/(?:^|\n)id:\s*[a-z0-9-]+(?=\n|$)/g, '')
              .replace(/^"(description|alt|title|subtitle|caption|type|text|items|headers|rows)"\s*:\s*/gim, '') // strip leaked quoted JSON field names only
              .replace(/\n{2,}/g, '\n').trim();
          } else if (block.text != null) {
            block.text = String(block.text);
          }
          // Clean title/subtitle on banner blocks
          if (typeof block.title === 'string' && block.title) block.title = block.title.replace(/^title:\s*/i, '').replace(/\\n/g, ' ').trim();
          if (typeof block.subtitle === 'string' && block.subtitle) block.subtitle = block.subtitle.replace(/^subtitle:\s*/i, '').replace(/\\n/g, ' ').trim();
          if (typeof block.description === 'string' && block.description) block.description = block.description.replace(/^description:\s*/i, '').replace(/\\n/g, ' ').trim();
          if (typeof block.alt === 'string' && block.alt) block.alt = block.alt.replace(/^alt:\s*/i, '').replace(/\\n/g, ' ').trim();
          if (typeof block.caption === 'string' && block.caption) block.caption = block.caption.replace(/^caption:\s*/i, '').replace(/\\n/g, ' ').trim();
          // Also clean items arrays (lists)
          if (Array.isArray(block.items)) {
            block.items = block.items.map(item => String(item == null ? '' : item).replace(/\\n/g, ' ').replace(/^(items|text):\s*/i, '').trim());
          }
          // Extract id from text if not in id field (AI sometimes puts "id: slug" in text)
          if (!block.id && block.text) {
            const idMatch = block.text.match(/^id:\s*([a-z0-9-]+)/i);
            if (idMatch) { block.id = idMatch[1]; block.text = block.text.replace(idMatch[0], '').trim(); }
          }
          // XSS: block.id from AI JSON is interpolated into an id="…" attribute; constrain it to an
          // id-safe charset (matches the [a-z0-9-] filter on the text-extraction path above) so a value
          // like '"><img src=x onerror=…>' can't break out of the attribute.
          const _safeId = block.id ? String(block.id).replace(/[^a-zA-Z0-9_-]/g, '') : '';
          const id = _safeId ? ` id="${_safeId}"` : '';
          switch (block.type) {
            case 'h1':
              if (_bannerTitleKeys.size && _bannerTitleKeys.has(_headingKey(block.text))) return '';
              return `<h1${id} style="color:${docStyle.headingColor};font-size:1.75rem;font-weight:bold;border-bottom:3px solid ${docStyle.accentColor};padding-bottom:0.5rem;margin:1.5em 0 0.5em">${escapeTextField(block.text)}</h1>`;
            case 'h2': return `<h2${id} style="color:${docStyle.headingColor};font-size:1.35rem;font-weight:bold;margin:1.5em 0 0.5em;${docStyle.hasSidebarAccents ? 'border-left:4px solid ' + docStyle.accentColor + ';padding-left:12px;' : ''}">${escapeTextField(block.text)}</h2>`;
            case 'h3': return `<h3${id} style="color:${docStyle.headingColor};font-size:1.1rem;font-weight:bold;margin:1.2em 0 0.4em">${escapeTextField(block.text)}</h3>`;
            // h4/h5/h6 (2026-06-19): the Vision pass legitimately emits deep headings (a single run logged
            // 11 "unknown block type: h4 — salvaged"), which previously fell to the salvage path and were
            // FLATTENED to plain text — destroying the heading hierarchy the doc actually has. Render them
            // as real headings so the structure survives (the deterministic heading-skip pass still guards
            // against illegal level jumps).
            case 'h4': return `<h4${id} style="color:${docStyle.headingColor};font-size:1rem;font-weight:bold;margin:1em 0 0.3em">${escapeTextField(block.text)}</h4>`;
            case 'h5': return `<h5${id} style="color:${docStyle.headingColor};font-size:0.95rem;font-weight:bold;margin:1em 0 0.3em">${escapeTextField(block.text)}</h5>`;
            case 'h6': return `<h6${id} style="color:${docStyle.headingColor};font-size:0.9rem;font-weight:bold;margin:1em 0 0.3em">${escapeTextField(block.text)}</h6>`;
            case 'p': return `<p style="margin:0.6em 0;line-height:1.7">${escapeTextField(block.text)}</p>`;
            case 'ul':
            case 'ol': {
              const _items = (Array.isArray(block.items) ? block.items : [block.text || '']).filter(Boolean);
              return `${_listOpenTag(block.type, _items)}${_items.map(i => `<li style="margin:0.3em 0">${escapeTextField(sanitizeField(i))}</li>`).join('')}</${block.type}>`;
            }
            case 'table': {
              // Reconstructed-from-image tables carry a data-allo-reconstructed attribute so the
              // results-panel review gate can list them for human verify/reject (the original image
              // is kept as a sibling). The inline "AI-reconstructed" caption note was removed
              // 2026-06-16 — it leaked into the exported/saved document and read as unpolished.
              const _recon = !!block._reconstructed;
              // Rich grid path (2026-06-14): when the vision pass filled a neutral
              // grid (per-cell colspan/rowspan/isHeader/scope), validate span
              // consistency and emit accessibility-grade HTML. On ANY validation
              // failure, fall through to the flat headers/rows path below — a broken
              // span grid must never ship as malformed table markup (accept-or-revert).
              if (block.grid && Array.isArray(block.grid.rows)) {
                const _gv = _validateTableGrid(block.grid);
                if (_gv.ok) {
                  // Sampled-from-original header colour (when the vision pass estimated one): keep the
                  // original's look but force the header TEXT to AA contrast on that fill (cosmetic only;
                  // falls back to the doc palette when no/invalid colour).
                  const _hdr = _accessibleHeaderColors(block.headerBg);
                  // XSS: _emitAccessibleTableHtml's `esc` is whatever opts.sanitize is, applied to cell +
                  // caption ELEMENT CONTENT. Passing the bare sanitizeField (which only strips \n/\0)
                  // DISABLED escaping on this rich/grid reconstructed-table path — untrusted vision text
                  // then reached the recon dangerouslySetInnerHTML sink raw. Escape like the flat path.
                  return _emitAccessibleTableHtml(block.grid, {
                    // #G: cell strings carrying list-ish markup / "• " lines become REAL nested lists;
                    // plain cells escape exactly as before (every text run still goes through the escaper).
                    sanitize: (v) => _alloCellRichText(v, (t) => escapeTextField(sanitizeField(t))),
                    tableBorder: docStyle.tableBorder,
                    tableBg: _hdr ? _hdr.bg : docStyle.tableBg,
                    headColor: docStyle.headingColor,
                    thColor: _hdr ? _hdr.fg : undefined,
                    reconAttr: _recon,
                  });
                }
                _warnLog('[Table] grid failed span-consistency (' + _gv.reason + ') — flattening grid cells to a flat table (degraded, non-empty)');
                // Render-time recovery: a grid that fails RE-validation here has no
                // image to revert to (the original image is a separate sibling block
                // already emitted), and this block carries NO headers/rows. Falling
                // straight through would emit an EMPTY <table> (latent bug). Flatten the
                // verbatim grid text into the flat headers/rows shape the path below
                // consumes — degraded (scope/spans dropped) but readable and non-empty.
                // Only synthesize when the flat shape is absent (preserve the documented
                // grid+headers/rows backward-compat). (tbl-empty-table-latent)
                if (!Array.isArray(block.headers) && !Array.isArray(block.rows)) {
                  const _gr = block.grid.rows;
                  const _cellTxt = (cells) => (Array.isArray(cells) ? cells : []).map(c => (c && c.text) || '');
                  const _firstAllHeader = _gr[0] && Array.isArray(_gr[0].cells) && _gr[0].cells.length > 0 && _gr[0].cells.every(c => c && c.isHeader);
                  if (_firstAllHeader) {
                    block.headers = _cellTxt(_gr[0].cells);
                    block.rows = _gr.slice(1).map(r => _cellTxt(r && r.cells));
                  } else {
                    block.rows = _gr.map(r => _cellTxt(r && r.cells));
                  }
                }
              }
              // XSS: cell/header/caption text on a reconstructed-from-image table is vision output from
              // an untrusted PDF; it is interpolated into element content here and later re-rendered via
              // dangerouslySetInnerHTML (the recon-table mini-preview). sanitizeField only strips \n/\0 —
              // it does NOT escape markup. Escape like the headings/lists above (attribute-less safe inline
              // tags survive; every scripting vector is neutralized). The grid path is escaped too — it now
              // passes an escaping sanitize closure to _emitAccessibleTableHtml (see the grid branch above).
              const cap = block.caption ? `<caption style="font-weight:bold;text-align:start;margin-bottom:0.5rem;color:${docStyle.headingColor}">`+escapeTextField(sanitizeField(block.caption))+`</caption>` : '';
              const hdrs = Array.isArray(block.headers) ? block.headers : [];
              // (2026-10-25) Header text gets an AA colour for the header fill, as the grid path already
              // does: a scheme fill (#c0504d) with the default dark text was ~3.1:1 (expenditure tables).
              const _flatHdr = _accessibleHeaderColors(docStyle.tableBg);
              const _flatThFg = _flatHdr ? _flatHdr.fg : (() => {
                const m = /^#([0-9a-f]{6})$/i.exec(String(docStyle.tableBg || '').trim());
                if (!m) return '';
                const ch = [0, 2, 4].map((i) => { const c = parseInt(m[1].slice(i, i + 2), 16) / 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); });
                const lum = 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
                return (1.05 / (lum + 0.05)) >= ((lum + 0.05) / 0.05) ? '#ffffff' : '#000000';
              })();
              const _flatThBg = _flatHdr ? _flatHdr.bg : docStyle.tableBg;
              const hdr = hdrs.length > 0 ? `<thead><tr>`+hdrs.map(h => `<th scope="col" style="background:${_flatThBg};${_flatThFg ? 'color:' + _flatThFg + ';' : ''}border:1px solid ${docStyle.tableBorder};padding:8px 12px;font-weight:bold;text-align:start">`+escapeTextField(sanitizeField(h))+`</th>`).join('')+`</tr></thead>` : '';
              const rowsArr = Array.isArray(block.rows) ? block.rows : [];
              // #G: same in-cell list net as the grid path — the model has no JSON shape for a bulleted
              // list inside a cell, so literal "<ul><li>" (or "• " lines) in a cell string is rebuilt as a
              // real nested list instead of shipping escaped tags as visible text.
              const _cellEsc = (v) => _alloCellRichText(v, (t) => escapeTextField(sanitizeField(t)));
              // rowHeaders (2026-10-19, 1954 Form 1040 scan): when the first cell of each body row labels
              // that row (line number, item, year), it is a row header. An empty first cell stays a <td>.
              const _rowHdr = block.rowHeaders === true;
              const rows = rowsArr.map(row => {
                if (!Array.isArray(row)) return `<tr><td style="border:1px solid ${docStyle.tableBorder};padding:8px 12px">`+_cellEsc(row)+`</td></tr>`;
                return `<tr>`+row.map((cell, ci) => (_rowHdr && ci === 0 && row.length > 1 && String(cell == null ? '' : cell).trim())
                  ? `<th scope="row" style="border:1px solid ${docStyle.tableBorder};padding:8px 12px;font-weight:bold;text-align:start">`+_cellEsc(cell)+`</th>`
                  : `<td style="border:1px solid ${docStyle.tableBorder};padding:8px 12px">`+_cellEsc(cell)+`</td>`).join('')+`</tr>`;
              }).join('');
              const _tableHtml = `<table${_recon ? ' data-allo-reconstructed="image"' : ''} style="width:100%;border-collapse:collapse;margin:1em 0">`+cap+hdr+`<tbody>`+rows+`</tbody></table>`;
              // A wide table (8+ columns) scrolls sideways inside a labelled, keyboard-focusable region
              // instead of overflowing the page (a 14-column finance table, 2026-10-25).
              let _cols = hdrs.length;
              for (let ri = 0; ri < rowsArr.length; ri++) {
                const rc = Array.isArray(rowsArr[ri]) ? rowsArr[ri].length : 1;
                if (rc > _cols) _cols = rc;
              }
              if (_cols < 8) return _tableHtml;
              const _regionLabel = block.caption ? sanitizeField(block.caption).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;') : 'Wide table';
              return `<div role="region" aria-label="${_regionLabel}" tabindex="0" style="overflow-x:auto;max-width:100%">`+_tableHtml+`</div>`;
            }
            case 'definition_list': {
              // Semantic match for legends/keys: each entry pairs a marker description
              // (color/symbol) with its label. SR users navigate <dl> as "term/definition"
              // pairs which is what a legend semantically IS — better than a flat table.
              // Sections (with optional <h4> heading) preserve any visible subgroupings.
              const _legBody = docStyle.bodyColor || docStyle.textColor || '#1e293b'; // docStyle carries textColor, not bodyColor: legends shipped color:undefined (2026-10-25)
              const _legCap = block.caption ? `<figcaption style="font-weight:bold;color:${docStyle.headingColor};margin-bottom:0.5rem;font-size:1em">`+escapeTextField(sanitizeField(block.caption))+`</figcaption>` : '';
              const _legIntro = block.intro ? `<p style="margin:0 0 0.75rem;color:${_legBody};font-size:0.95em;line-height:1.6">`+escapeTextField(sanitizeField(block.intro))+`</p>` : '';
              const _legSections = (Array.isArray(block.sections) ? block.sections : []).map(sec => {
                const _heading = sec && sec.title ? `<h4 style="margin:1em 0 0.4em;color:${docStyle.headingColor};font-size:1em;font-weight:bold">`+escapeTextField(sanitizeField(sec.title))+`</h4>` : '';
                const _entries = (Array.isArray(sec && sec.entries) ? sec.entries : []).map(e => {
                  const _marker = e && e.marker ? escapeTextField(sanitizeField(e.marker)) : '';
                  const _label = e && e.label ? escapeTextField(sanitizeField(e.label)) : '';
                  return `<dt style="font-weight:600;color:${_legBody};margin-top:0.4em">`+_marker+`</dt>`
                       + `<dd style="margin:0 0 0.4em 1.5em;color:${_legBody};line-height:1.5">`+_label+`</dd>`;
                }).join('');
                return _heading + (_entries ? `<dl style="margin:0">`+_entries+`</dl>` : '');
              }).join('');
              // A <figure> already has the figure role; role="group" on it is invalid (IBM aria_role_valid,
              // a confirmed Equal Access fail on every legend). Its figcaption names it; aria-label only without one.
              return `<figure${block.caption ? '' : ` aria-label="${_docEscAttr(_docT('docbuilder.figure_legend_aria', 'Figure legend'))}"`} style="margin:1em 0;padding:1em 1.25em;background:#f8fafc;border:1px solid #cbd5e1;border-radius:8px">`
                + _legCap + _legIntro + _legSections + `</figure>`;
            }
            case 'image': {
              // Uploadable placeholder: even when extractedImages is empty (no extraction happened),
              // users can still upload their own image in the preview. The deferred-image block
              // downstream upgrades the src when a real extracted image is available.
              // Colors chosen for WCAG AA on the #f1f5f9 placeholder bg: #475569 caption (5.35:1),
              // #64748b border (3.92:1 — passes 1.4.11 non-text contrast).
              // Raw description; escaped with escapeTextField at the element-content sink below (its only
              // consumer). Vision-derived text is untrusted — see the table-path XSS note above.
              const _imgDesc = (block.description || block.alt || 'Image');
              const _cleanImgId = block.id ? String(block.id).replace(/[^a-z0-9]/gi, '') : '';
              const _imgId = 'pdf-img-ph-' + (_cleanImgId || Math.random().toString(36).slice(2, 8));
              const _captionText = block.description || block.alt || '';
              // Declarative script-free placeholder markup: zero inline on*= event attributes.
              // All interactive actions (remove, file upload, pick extracted, drag-and-drop) are
              // wired via a single idempotent delegated listener in updatePdfPreview (04_reports_and_inplace_tagging.js).
              // The block's own short alt (document language, written for this spot) rides along so the
              // pipeline can name the image with it; the longer description stays the caption (2026-10-19).
              const _attr = (v) => String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
              const _shortAlt = typeof block.alt === 'string' ? block.alt.replace(/\s+/g, ' ').trim() : '';
              // An explicit empty alt is the prompt's decorative signal (2026-10-26); a missing alt is not.
              const _decorative = typeof block.alt === 'string' && !_shortAlt;
              return `<figure id="${_imgId}-figure" data-img-placeholder="true" data-allo-placeholder-id="${_imgId}" data-allo-placeholder-alt="${_attr(_imgDesc)}"${_shortAlt ? ` data-allo-alt="${_attr(_shortAlt)}"` : ''}${_decorative ? ' data-allo-decorative="true"' : ''} style="position:relative;margin:1em 0">`
                + `<button type="button" contenteditable="false" data-allo-placeholder-action="remove" data-allo-placeholder-id="${_imgId}" aria-label="${_attr(_docT('docbuilder.remove_image_placeholder', 'Remove this image placeholder'))}" title="${_attr(_docT('docbuilder.remove_image_placeholder', 'Remove this image placeholder'))}" style="position:absolute;top:6px;right:6px;z-index:2;width:44px;height:44px;display:inline-flex;align-items:center;justify-content:center;border-radius:50%;background:#fee2e2;color:#b91c1c;border:1px solid #fca5a5;font-weight:700;font-size:16px;line-height:1;cursor:pointer;touch-action:manipulation">×</button>`
                + `<div id="${_imgId}-container" data-allo-placeholder-dropzone="true" data-allo-placeholder-id="${_imgId}" style="background:#f1f5f9;border:2px dashed #64748b;border-radius:8px;padding:1rem;text-align:center;min-height:120px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:0.5rem">`
                + `<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#334155" stroke-width="1.5" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/></svg>`
                + `<span style="font-size:13px;color:#334155;font-weight:600">${escapeTextField(_docT('docbuilder.image_placeholder', 'Image placeholder'))}</span>`
                + `<span style="font-size:12px;color:#475569;max-width:90%">${escapeTextField(_imgDesc.substring(0, 140))}${_imgDesc.length > 140 ? '…' : ''}</span>`
                + `<span style="font-size:11px;color:#475569;font-style:italic">${escapeTextField(_docT('docbuilder.drag_extracted_hint', 'Drag an extracted image here, or:'))}</span>`
                + `<div style="display:flex;gap:6px;margin-top:0.25rem;flex-wrap:wrap;justify-content:center">`
                + `<label style="display:inline-flex;align-items:center;gap:6px;min-height:44px;box-sizing:border-box;padding:10px 14px;background:#1d4ed8;color:#ffffff !important;border:1px solid #1e3a8a;border-radius:6px;font-size:12px;font-weight:700;cursor:pointer;touch-action:manipulation"><svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg><span style="color:#ffffff !important">${escapeTextField(_docT('docbuilder.upload_image', 'Upload image'))}</span><input type="file" accept="image/*" data-allo-placeholder-action="upload" data-allo-placeholder-id="${_imgId}" data-allo-placeholder-accept="image/*" style="display:none"></label>`
                + `<button type="button" data-allo-placeholder-action="pick" data-allo-placeholder-id="${_imgId}" style="display:inline-flex;align-items:center;gap:6px;min-height:44px;box-sizing:border-box;padding:10px 14px;background:#7c3aed;color:#ffffff !important;border:1px solid #5b21b6;border-radius:6px;font-size:12px;font-weight:700;cursor:pointer;touch-action:manipulation" aria-label="${_attr(_docT('docbuilder.pick_extracted_aria', 'Pick extracted image from this document'))}"><svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg><span style="color:#ffffff !important">${escapeTextField(_docT('docbuilder.pick_extracted', 'Pick extracted'))}</span></button>`
                + `</div>`
                + `</div>`
                + (_captionText ? `<figcaption style="font-size:0.9em;color:#475569;font-style:italic;margin-top:0.5rem">${escapeTextField(_captionText)}</figcaption>` : '')
                + `</figure>`;
            }
            case 'link': return `<a href="${safeHref(block.url)}" style="color:${docStyle.accentColor}">${escapeTextField(block.text)}</a>`;
            case 'blockquote': return `<blockquote style="border-left:4px solid ${docStyle.accentColor};padding:12px 16px;margin:1em 0;background:${docStyle.bgColor === '#ffffff' ? '#f8fafc' : docStyle.bgColor};border-radius:0 8px 8px 0;font-style:italic">${escapeTextField(block.text)}</blockquote>`;
            case 'hr': return `<hr style="border:none;border-top:2px solid ${docStyle.sectionBorderColor};margin:2em 0">`;
            case 'wordart': {
              // Decorative stylized text. Renders via the shared WORD_ART_PRESETS so the in-app
              // Document Builder preview and the exported PDF/HTML match exactly.
              return renderWordArtHtml(block.text || block.title || '', block.preset || block.style || 'goldFoil', block.size || 'L', block.align || 'center');
            }
            case 'banner': {
              // Compute an AA-safe text color from the LIGHTEST stop of the header
              // background (solid or gradient). axe-core samples one representative bg
              // color and will fail white-on-yellow even when text-shadow makes it
              // visually readable — so we pick a text color that meets 4.5:1 against
              // the worst-case stop. Dark backgrounds still resolve to white (unchanged).
              const _bTitle = block.title || '';
              const _bSubtitle = block.subtitle || '';
              const _bEyebrow = block.eyebrow || '';
              const _accent = docStyle.accentColor || '#fbbf24';
              const _computeBannerText = (bg) => {
                try {
                  const s = String(bg || '');
                  const stops = [];
                  const hexRe = /#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})\b/g;
                  let m;
                  while ((m = hexRe.exec(s)) !== null) {
                    let h = m[1];
                    if (h.length === 3) h = h[0]+h[0]+h[1]+h[1]+h[2]+h[2];
                    stops.push([parseInt(h.substr(0,2),16), parseInt(h.substr(2,2),16), parseInt(h.substr(4,2),16)]);
                  }
                  const rgbRe = /rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/g;
                  while ((m = rgbRe.exec(s)) !== null) stops.push([+m[1], +m[2], +m[3]]);
                  if (!stops.length) return '#ffffff'; // unknown → preserve prior visual
                  const srgb = (c) => c <= 0.03928 ? c/12.92 : Math.pow((c + 0.055)/1.055, 2.4);
                  const lumOf = ([r,g,b]) => 0.2126*srgb(r/255) + 0.7152*srgb(g/255) + 0.0722*srgb(b/255);
                  const cr = (a, b) => { const l1 = lumOf(a), l2 = lumOf(b); return (Math.max(l1,l2)+0.05)/(Math.min(l1,l2)+0.05); };
                  // Worst case for text is whichever stop has MAX luminance (brightest bg).
                  let lightest = stops[0];
                  for (let i = 1; i < stops.length; i++) if (lumOf(stops[i]) > lumOf(lightest)) lightest = stops[i];
                  // If even the lightest stop is dark → safe to keep white.
                  if (lumOf(lightest) < 0.35) return '#ffffff';
                  // Otherwise drive near-black darker until >=4.5:1 against the lightest stop.
                  let r = 31, g = 41, b = 55; // #1f2937
                  for (let i = 0; i < 25 && cr([r,g,b], lightest) < 4.5; i++) {
                    r = Math.max(0, Math.round(r * 0.82));
                    g = Math.max(0, Math.round(g * 0.82));
                    b = Math.max(0, Math.round(b * 0.82));
                  }
                  return '#' + [r,g,b].map(c => c.toString(16).padStart(2,'0')).join('');
                } catch (_) { return '#ffffff'; }
              };
              const _bText = _computeBannerText(docStyle.headerBg);
              // Text-shadow direction is still a nice-to-have even when color already passes;
              // we keep it but flip to a light shadow when text is dark (preserves legibility
              // if the lightest stop is also where the text sits).
              const _isDarkText = _bText !== '#ffffff';
              const _shadow = _isDarkText
                ? '0 1px 2px rgba(255,255,255,0.35)'
                : '0 2px 4px rgba(0,0,0,0.35)';
              const _shadowSm = _isDarkText
                ? '0 1px 1px rgba(255,255,255,0.3)'
                : '0 1px 2px rgba(0,0,0,0.3)';
              // #G (2026-07-05): the title is the ONE block the pipeline itself knows is the document
              // title, yet it shipped as a styled <div> — the source of both Equal Access findings on the
              // 7/5 scanned-book run ("missing h1", "no <header> landmark") and the PDF self-check's
              // "first heading is H2" warning. Emit a real <h1> (same visual styles, margins zeroed) and
              // mark the card data-allo-banner so runDeterministicWcagFixes lifts it into the top-level
              // <header> BEFORE <main> (a header nested inside <main> is not a banner landmark). A
              // chunk-merged doc can render several banner cards: _alloEnsureSingleH1 demotes the extra
              // h1s, and only a card that OPENS the body is lifted, so mid-body cards stay plain divs.
              return `<div data-allo-banner="true" style="position:relative;background:${docStyle.headerBg};color:${_bText} !important;padding:36px 40px;border-radius:14px;margin-bottom:28px;overflow:hidden;border-left:6px solid ${_accent};box-shadow:0 6px 20px rgba(15,23,42,0.18)">`
                + (_bEyebrow ? '<p style="color:' + _bText + ' !important;font-size:0.75em;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;opacity:0.95;margin:0 0 10px;text-shadow:' + _shadowSm + '">' + escapeTextField(_bEyebrow) + '</p>' : '')
                + (_bTitle ? '<h1 style="color:' + _bText + ' !important;font-size:2.1em;font-weight:800;line-height:1.1;letter-spacing:-0.01em;margin:0;text-shadow:' + _shadow + '">' + escapeTextField(_bTitle) + '</h1>' : '')
                + (_bSubtitle ? '<p style="color:' + _bText + ' !important;font-size:1.1em;font-weight:500;margin:10px 0 0;text-shadow:' + _shadowSm + '">' + escapeTextField(_bSubtitle) + '</p>' : '')
                + `</div>`;
            }
            case 'math':
            case 'formula': {
              const _expr = String(block.latex || block.text || block.value || '').trim();
              if (!_expr) return '';
              const _displayStr = block.display === 'inline' ? 'inline' : 'block';
              const _displayMode = _displayStr !== 'inline';
              const _spoken = String(block.alt || block.spoken || block.description || _expr).replace(/\s+/g, ' ').trim();
              const _escAttr = (v) => String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
              let _renderedMath = '';
              try {
                if (typeof window !== 'undefined' && window.temml && typeof window.temml.renderToString === 'function') {
                  const _rawMath = window.temml.renderToString(_expr, {
                    displayMode: _displayMode,
                    throwOnError: false,
                    strict: 'warn',
                    trust: false,
                    annotate: true,
                  });
                  if (_rawMath && /<math[\s>]/i.test(_rawMath)
                    && !/temml-error|<merror\b|<script\b|<iframe\b|<object\b|<embed\b|<maction\b|<annotation-xml\b|\bon[a-z]+\s*=|javascript:/i.test(_rawMath)) {
                    _renderedMath = _rawMath;
                  }
                }
              } catch (_) { _renderedMath = ''; }
              if (_renderedMath && /<math[\s>]/i.test(_renderedMath)) {
                let _mathOut = _renderedMath;
                if (!/\bxmlns\s*=/i.test(_mathOut)) {
                  _mathOut = _mathOut.replace(/<math(?=[\s>])/i, '<math xmlns="http://www.w3.org/1998/Math/MathML"');
                }
                if (!/\baria-label\s*=/i.test(_mathOut)) {
                  _mathOut = _mathOut.replace(/<math(?=[\s>])/i, `<math aria-label="${_escAttr(_spoken)}"`);
                }
                if (!/\balttext\s*=/i.test(_mathOut)) {
                  _mathOut = _mathOut.replace(/<math(?=[\s>])/i, `<math alttext="${_escAttr(_spoken)}"`);
                }
                return `<figure${id} class="allo-math-block" data-allo-latex="${_escAttr(_expr)}" data-allo-display="${_displayStr}" data-allo-mathml-enriched="temml" style="margin:1em 0;padding:0.75em 1em;background:#f8fafc;border:1px solid #cbd5e1;border-radius:8px;overflow-x:auto">${_mathOut}</figure>`;
              }
              return `<div${id} role="math" aria-label="${_escAttr(_spoken)}" data-allo-latex="${_escAttr(_expr)}" data-allo-display="${_displayStr}" style="margin:1em 0;padding:0.75em 1em;background:#f8fafc;border:1px solid #cbd5e1;border-radius:8px;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;overflow-x:auto"><code>${escapeTextField(_expr)}</code></div>`;
            }
            case 'code':
            case 'pre': {
              const _codeText = String(block.code || block.text || block.value || '');
              if (!_codeText.trim()) return '';
              const _escRaw = (v) => String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
              return `<pre${id} style="margin:1em 0;padding:12px 16px;background:#f8fafc;border:1px solid #cbd5e1;border-radius:8px;overflow-x:auto;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:0.9em;line-height:1.5"><code>${_escRaw(_codeText)}</code></pre>`;
            }
            case 'footnote':
            case 'endnote': {
              const _fnText = String(block.text || block.value || '').trim();
              if (!_fnText) return '';
              const _fnRole = block.type === 'endnote' ? 'doc-endnote' : 'doc-footnote';
              return `<aside${id} role="${_fnRole}" style="margin:0.75em 0;padding:8px 12px;border-inline-start:3px solid ${docStyle.sectionBorderColor};font-size:0.9em;line-height:1.5;color:${docStyle.textColor}">${escapeTextField(_fnText)}</aside>`;
            }
            case 'callout':
            case 'aside':
            case 'note': {
              const _asideTitle = block.title ? `<p style="font-weight:700;margin:0 0 0.4em;color:${docStyle.headingColor}">${escapeTextField(block.title)}</p>` : '';
              const _asideBody = block.text ? `<p style="margin:0;line-height:1.6">${escapeTextField(block.text)}</p>` : '';
              if (!_asideTitle && !_asideBody) return '';
              const _labelAttr = block.title ? '' : ` aria-label="${_docEscAttr(_docT('docbuilder.note_aria', 'Note'))}"`;
              return `<aside${id}${_labelAttr} style="margin:1em 0;padding:12px 16px;background:#f8fafc;border-inline-start:4px solid ${docStyle.accentColor};border-radius:0 8px 8px 0">${_asideTitle}${_asideBody}</aside>`;
            }
            case 'rawhtml': {
              // Sanitize model-supplied / imported HTML before trusting it. Prefer DOMPurify
              // (a real HTML parser — catches mutation-XSS, entity-encoded schemes, and nested
              // polyglots) when it's loaded; otherwise fall through to the regex baseline, which
              // strips scripts/styles, active-content tags (iframe/object/embed/svg/math/link/
              // meta/base), event handlers, and dangerous URL schemes. See _sanitizeRawHtmlBlock.
              return _sanitizeRawHtmlBlock(block.html);
            }
            default: {
              // Unknown block type — salvage any content field we recognize instead of silently dropping it,
              // and log the type so we can extend the switch if Gemini starts emitting new shapes.
              const _salvage = block.text || block.title || block.description || block.caption
                || block.latex || block.value // L5: math/footnote blocks carry their content here, not in .text
                || (Array.isArray(block.items) ? block.items.join(', ') : '');
              if (block.type) _pipeLog('renderJsonToHtml', 'unknown block type: ' + block.type + ' — salvaged ' + _salvage.length + ' chars');
              return `<div style="margin:0.6em 0">${escapeTextField(_salvage)}</div>`;
            }
          }
          } catch (blockRenderErr) {
            console.warn('[PDF Fix] Block ' + blockIdx + ' render error (type=' + (block.type||'?') + '):', blockRenderErr);
            const salvageText = block.text || block.title || block.description || (Array.isArray(block.items) ? block.items.join(', ') : '');
            if (salvageText) return '<p style="margin:0.6em 0;line-height:1.7">' + escapeTextField(sanitizeField(salvageText)) + '</p>';
            return '';
          }
        }).filter(html => html.length > 0).join('\n');
      };
  return renderJsonToHtml;
}

function renderDocBuilderBlocks(blocks, deps) {
  return createDocBuilderRenderer(deps)(blocks);
}

window.AlloModules = window.AlloModules || {};
window.AlloModules.DocBuilderRenderer = {
  createRenderer: createDocBuilderRenderer,
  renderBlocks: renderDocBuilderBlocks,
};
window.AlloModules.DocBuilderRendererModule = true;
})();
