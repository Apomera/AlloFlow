// Image changes use the host's resource/entry task, shared with AI generation.
// Mulberry is fetched only when its picker opens, a search is submitted, or a result is selected.
// Host "Needs AI setup" doorway for teacher AI actions; null on old hosts.
function _ensureGlossaryImageControlsA11yCss() {
  if (typeof document === 'undefined' || !document.head) return;
  if (document.getElementById('allo-glossary-image-controls-a11y-css')) return;
  try {
    const s = document.createElement('style');
    s.id = 'allo-glossary-image-controls-a11y-css';
    const SCOPES = ['[data-glossary-image-controls="true"]', '[data-glossary-image-dialog="true"]', '[data-glossary-batch-images]'];
    const RT_LIGHT = 'html[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) body';
    const DARK_P = ['html.dark body', 'html.theme-dark body', 'html[data-reading-theme="dark"] body', 'html body.dark', 'html body.theme-dark', 'html body[data-reading-theme="dark"]', 'html body .dark', 'html body .theme-dark', 'html body [data-reading-theme="dark"]'];
    const HC_P = ['html.theme-contrast body', 'html[data-reading-theme="highContrast"] body', 'html body.theme-contrast', 'html body[data-reading-theme="highContrast"]', 'html body .theme-contrast', 'html body [data-reading-theme="highContrast"]'];
    const on = (prefixes, suffix) => prefixes.map(p => SCOPES.map(sc => `${p} ${sc}:not(:where(.allo-rt-light *))${suffix}`).join(', ')).join(', ');
    const selfOn = (prefixes, sel) => prefixes.map(p => `${p} ${sel}:not(:where(.allo-rt-light *))`).join(', ');
    let css = `
${SCOPES.map(sc => `${sc} button, ${sc} a, ${sc} input, ${sc} textarea, ${sc} select`).join(', ')} { touch-action: manipulation; }
${SCOPES.map(sc => `${sc} button:focus-visible, ${sc} a:focus-visible, ${sc} input:focus-visible, ${sc} textarea:focus-visible, ${sc} select:focus-visible`).join(', ')} { outline: 3px solid #2563eb !important; outline-offset: 2px !important; }
@media (prefers-reduced-motion: reduce) {
  ${SCOPES.map(sc => `${sc}, ${sc} *`).join(', ')} { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; transition-duration: 0.01ms !important; scroll-behavior: auto !important; }
}
@media (forced-colors: active) {
  ${SCOPES.map(sc => `${sc}`).join(', ')} { forced-color-adjust: auto; }
  [data-glossary-image-dialog="true"], [data-glossary-batch-images], [data-glossary-batch-images] fieldset, [data-glossary-batch-confirm] { background: Canvas !important; color: CanvasText !important; border: 2px solid CanvasText !important; }
  ${SCOPES.map(sc => `${sc} button, ${sc} input, ${sc} textarea, ${sc} select`).join(', ')} { background: ButtonFace !important; color: ButtonText !important; border: 2px solid ButtonText !important; }
  ${SCOPES.map(sc => `${sc} a`).join(', ')} { color: LinkText !important; }
  ${SCOPES.map(sc => `${sc} :focus-visible`).join(', ')} { outline: 3px solid Highlight !important; outline-offset: 2px !important; }
}
@media screen {
  ${RT_LIGHT} [data-glossary-image-dialog="true"],
  ${RT_LIGHT} [data-glossary-batch-images] { background-color: var(--allo-rt-surface, #faf5eb) !important; color: var(--allo-rt-fg, #1f2937) !important; border-color: var(--allo-rt-border, #cbd5e1) !important; }
  ${RT_LIGHT} [data-glossary-image-controls="true"] { color: var(--allo-rt-fg, #1f2937) !important; }
  ${RT_LIGHT} [data-glossary-batch-images] fieldset,
  ${RT_LIGHT} [data-glossary-image-dialog="true"] .bg-white { background-color: var(--allo-rt-surface-raised, #fffdf8) !important; color: var(--allo-rt-fg, #1f2937) !important; border-color: var(--allo-rt-border, #cbd5e1) !important; }
  ${RT_LIGHT} [data-glossary-image-controls="true"] button,
  ${RT_LIGHT} [data-glossary-image-dialog="true"] button,
  ${RT_LIGHT} [data-glossary-batch-images] button,
  ${RT_LIGHT} [data-glossary-image-dialog="true"] input:not([type="checkbox"]),
  ${RT_LIGHT} [data-glossary-image-dialog="true"] textarea,
  ${RT_LIGHT} [data-glossary-batch-images] input:not([type="checkbox"]) { background-color: var(--allo-rt-control, var(--allo-rt-surface-raised, #fffdf8)) !important; color: var(--allo-rt-fg, #1f2937) !important; border-color: var(--allo-rt-border, #94a3b8) !important; }
  ${RT_LIGHT} [data-glossary-image-controls="true"] .text-slate-600,
  ${RT_LIGHT} [data-glossary-image-controls="true"] .text-slate-700,
  ${RT_LIGHT} [data-glossary-image-dialog="true"] .text-slate-600,
  ${RT_LIGHT} [data-glossary-image-dialog="true"] .text-slate-700,
  ${RT_LIGHT} [data-glossary-batch-images] .text-slate-700,
  ${RT_LIGHT} [data-glossary-batch-images] .text-slate-800,
  ${RT_LIGHT} [data-glossary-batch-images] label,
  ${RT_LIGHT} [data-glossary-batch-images] legend,
  ${RT_LIGHT} [data-glossary-image-dialog="true"] label,
  ${RT_LIGHT} [data-glossary-image-dialog="true"] h2 { color: var(--allo-rt-fg, #1f2937) !important; }
  ${RT_LIGHT} [data-glossary-image-dialog="true"] img.bg-white { background-color: #ffffff !important; }

  ${selfOn(DARK_P, '[data-glossary-image-dialog="true"]')},
  ${selfOn(DARK_P, '[data-glossary-batch-images]')} { background-color: #0f172a !important; color: #f1f5f9 !important; border-color: #475569 !important; }
  ${selfOn(DARK_P, '[data-glossary-image-controls="true"]')} { color: #f1f5f9 !important; }
  ${on(DARK_P, ' fieldset')},
  ${on(DARK_P, ' .bg-white')} { background-color: #1e293b !important; color: #f1f5f9 !important; border-color: #475569 !important; }
  ${on(DARK_P, ' [data-glossary-batch-confirm]')} { background-color: #3b2608 !important; color: #fef3c7 !important; border-color: #d97706 !important; }
  ${on(DARK_P, ' button')} { background-color: #1e293b !important; color: #f8fafc !important; border-color: #64748b !important; }
  ${on(DARK_P, ' button:hover:not(:disabled)')} { background-color: #334155 !important; }
  ${on(DARK_P, ' input:not([type="checkbox"])')},
  ${on(DARK_P, ' textarea')},
  ${on(DARK_P, ' select')} { background-color: #0f172a !important; color: #f8fafc !important; border-color: #64748b !important; }
  ${on(DARK_P, ' h2')}, ${on(DARK_P, ' label')}, ${on(DARK_P, ' legend')}, ${on(DARK_P, ' p')} { color: #f1f5f9 !important; }
  ${on(DARK_P, ' .text-slate-600')}, ${on(DARK_P, ' .text-slate-700')}, ${on(DARK_P, ' .text-slate-800')} { color: #cbd5e1 !important; }
  ${on(DARK_P, ' [role="alert"]')}, ${on(DARK_P, ' .text-red-700')} { color: #fca5a5 !important; }
  ${on(DARK_P, ' a')} { color: #93c5fd !important; }
  ${on(DARK_P, ' img.bg-white')} { background-color: #ffffff !important; border-color: #64748b !important; }

  ${selfOn(HC_P, '[data-glossary-image-dialog="true"]')},
  ${selfOn(HC_P, '[data-glossary-batch-images]')} { background-color: #000000 !important; color: #ffffff !important; border: 2px solid #ffff00 !important; }
  ${selfOn(HC_P, '[data-glossary-image-controls="true"]')} { color: #ffffff !important; }
  ${on(HC_P, ' fieldset')},
  ${on(HC_P, ' .bg-white')},
  ${on(HC_P, ' [data-glossary-batch-confirm]')} { background-color: #000000 !important; color: #ffffff !important; border: 2px solid #ffff00 !important; }
  ${on(HC_P, ' button')} { background-color: #000000 !important; color: #ffffff !important; border: 2px solid #ffffff !important; }
  ${on(HC_P, ' button[aria-pressed="true"]')}, ${on(HC_P, ' button[aria-expanded="true"]')} { background-color: #000000 !important; color: #ffff00 !important; border: 2px solid #ffff00 !important; box-shadow: inset 0 0 0 2px #ffff00 !important; }
  ${on(HC_P, ' button[aria-pressed="true"] *')}, ${on(HC_P, ' button[aria-expanded="true"] *')} { color: #ffff00 !important; }
  ${on(HC_P, ' input:not([type="checkbox"])')}, ${on(HC_P, ' textarea')}, ${on(HC_P, ' select')} { background-color: #000000 !important; color: #ffffff !important; border: 2px solid #ffff00 !important; }
  ${on(HC_P, ' h2')}, ${on(HC_P, ' label')}, ${on(HC_P, ' legend')}, ${on(HC_P, ' p')}, ${on(HC_P, ' span')} { color: #ffffff !important; }
  ${on(HC_P, ' [role="alert"]')}, ${on(HC_P, ' .text-red-700')} { color: #ffff00 !important; }
  ${on(HC_P, ' a')} { color: #00ffff !important; }
  ${on(HC_P, ' :focus-visible')} { outline: 3px solid #ffff00 !important; outline-offset: 2px !important; }
  ${on(HC_P, ' img.bg-white')} { background-color: #ffffff !important; border: 2px solid #ffff00 !important; }
}`;
    s.textContent = css;
    document.head.appendChild(s);
  } catch (_) {}
}
_ensureGlossaryImageControlsA11yCss();

function _isGlossaryExternalSearchBlocked() {
  try {
    if (typeof window === 'undefined') return false;
    if (window._isDesktopBundledApp === true || window.__alloOfflineOnly === true || window.__ALLOFLOW_DESKTOP_OFFLINE__ === true || window._alloQrBlocked === true) return true;
    const qr = window.__alloQrStudentMode;
    if (qr === true || (qr && typeof qr === 'object' && (qr.active === true || qr.allowExternalSearch === false || qr.aiEnabled === false || qr.aiPolicy === 'off'))) return true;
    const mp = window.ALLOFLOW_MANAGED_AI_POLICY;
    if (mp && typeof mp === 'object' && (mp.enabled === false || mp.allowExternalSearch === false || (mp.version === 1 && mp.allowExternalSearch !== true))) return true;
    return false;
  } catch (_) { return true; }
}
function _isGlossaryAiBlocked(fn) {
  try {
    if (typeof window === 'undefined') return false;
    const qr = window.__alloQrStudentMode;
    const qrBlocked = qr === true || (qr && typeof qr === 'object' && !(qr.allowAi === true && qr.aiDisabled !== true && qr.aiPolicy === 'student-byok'));
    if (window.__alloStudentAiDisabled === true || window.__alloAiSecretsLocked === true || qrBlocked || window.__alloOfflineOnly === true || window._alloQrBlocked === true || window.hideStudentAiFeatures === true) return true;
    if (fn && fn._alloQrBlocked === true) return true;
    const mp = window.ALLOFLOW_MANAGED_AI_POLICY;
    if (mp != null) {
      // Managed AI v1 prohibits all non-text AI (including image generation/editing) as well as disabled/empty policies.
      return true;
    }
    const sp = window.StudentPolicy || (window.AlloModules && window.AlloModules.StudentPolicy);
    if (sp && (sp.disabled === true || sp.allowAi === false || sp.aiEnabled === false || sp.aiDisabled === true || (typeof sp.isAiDisabled === 'function' && sp.isAiDisabled()) || (typeof sp.isAiBlocked === 'function' && sp.isAiBlocked()) || (typeof sp.isAiAllowed === 'function' && !sp.isAiAllowed('images')))) return true;
    if (typeof window.__alloAiUsable === 'function' && !window.__alloAiUsable('images', fn)) return true;
    return false;
  } catch (_) { return true; }
}
function glossaryAiDoor(kind, t) {
  try {
    const door = typeof window.__alloAiSetupDoorway === 'function' ? window.__alloAiSetupDoorway(kind, t) : null;
    if (door) return door;
  } catch (_) {}
  if (_isGlossaryAiBlocked()) {
    return { disabled: true, title: 'AI image generation is unavailable right now.' };
  }
  return null;
}
function _isSafeGlossaryMulberryUrl(rawUrl) {
  if (typeof rawUrl !== 'string' || !rawUrl.trim()) return false;
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:') return false;
    if (parsed.username || parsed.password) return false;
    const host = (parsed.hostname || '').toLowerCase().replace(/^\[|\]$/g, '');
    if (!host || host === 'localhost' || host.endsWith('.localhost') || host.endsWith('.local') || host.endsWith('.internal')) return false;
    if (/^(0\.|10\.|127\.|169\.254\.|192\.168\.|100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\.|172\.(1[6-9]|2\d|3[01])\.)/.test(host)) return false;
    if (host === '::1' || host === '::' || /^(fc|fd|fe[89ab][0-9a-f]:)/i.test(host) || host.startsWith('::ffff:')) return false;
    return true;
  } catch (_) {
    return false;
  }
}
const GLOSSARY_IMAGE_TYPES = /^image\/(png|jpeg|gif|webp|avif)$/i;
function readGlossaryImageFile(file, signal, allowSvg = false) {
  if (!file || !(GLOSSARY_IMAGE_TYPES.test(file.type) || (allowSvg && file.type === 'image/svg+xml'))) return Promise.reject(new Error('Choose a PNG, JPEG, GIF, WebP, or AVIF image.'));
  if (!file.size || file.size > 10 * 1024 * 1024) return Promise.reject(new Error('Choose an image smaller than 10 MB.'));
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    const aborted = () => { reader.abort(); finish(new Error('Image replacement canceled.')); };
    const finish = (error, value) => {
      if (signal) signal.removeEventListener('abort', aborted);
      if (error) reject(error); else resolve(value);
    };
    reader.onload = () => typeof reader.result === 'string' && reader.result.startsWith('data:image/')
      ? finish(null, reader.result) : finish(new Error('The image could not be read. Try another file.'));
    reader.onerror = () => finish(new Error('The image could not be read. Try another file.'));
    if (signal?.aborted) { aborted(); return; }
    if (signal) signal.addEventListener('abort', aborted, { once: true });
    try { reader.readAsDataURL(file); } catch (_) { finish(new Error('The image could not be read. Try another file.')); }
  });
}
async function searchGlossaryMulberry(query, signal) {
  const q = String(query || '').trim();
  if (!q) return [];
  if (_isGlossaryExternalSearchBlocked()) {
    throw new Error('Online Mulberry symbol search is disabled by your offline or school session policy.');
  }
  // The glossary's primary term column is English, independent of UI language.
  const response = await fetch('https://globalsymbols.com/api/v1/labels/search?query=' + encodeURIComponent(q) + '&symbolset=mulberry&language=eng&language_iso_format=639-3&limit=30', { signal, credentials: 'omit', referrerPolicy: 'no-referrer' });
  if (!response.ok) throw new Error('Mulberry search is unavailable. Please try again.');
  const rows = await response.json();
  if (!Array.isArray(rows)) throw new Error('Mulberry search returned an unexpected response.');
  const seen = new Set();
  return rows.flatMap(row => {
    const url = row?.picto?.image_url;
    if (!_isSafeGlossaryMulberryUrl(url) || seen.has(url)) return [];
    seen.add(url);
    return [{ id: row.picto.id || row.id || url, label: String(row.text || q), url }];
  }).slice(0, 30);
}
async function prepareGlossaryMulberry(result, signal) {
  if (_isGlossaryExternalSearchBlocked()) {
    throw new Error('Online Mulberry symbol download is disabled by your offline or school session policy.');
  }
  if (!_isSafeGlossaryMulberryUrl(result?.url)) throw new Error('This symbol has no usable image.');
  const response = await fetch(result.url, { signal, credentials: 'omit', referrerPolicy: 'no-referrer' });
  if (!response.ok) throw new Error('The symbol could not be downloaded. Please try again.');
  if (response.url && !_isSafeGlossaryMulberryUrl(response.url)) throw new Error('The symbol redirected to an unsupported address.');
  const declaredLen = Number(response.headers?.get?.('content-length') || 0);
  if (Number.isFinite(declaredLen) && declaredLen > 10 * 1024 * 1024) throw new Error('The symbol image exceeds the 10 MB limit.');
  const source = await readGlossaryImageFile(await response.blob(), signal, true);
  // Rasterize SVGs for the same image editing/export paths as uploaded pictures.
  // Credit travels inside the image, including exports that copy only image bytes.
  const image = await new Promise((resolve, reject) => {
    const img = new Image();
    const stop = () => { img.src = ''; cleanup(); reject(new Error('Image replacement canceled.')); };
    const cleanup = () => { if (signal) signal.removeEventListener('abort', stop); };
    img.onload = () => { cleanup(); resolve(img); };
    img.onerror = () => { cleanup(); reject(new Error('The symbol image could not be opened.')); };
    if (signal?.aborted) { stop(); return; }
    if (signal) signal.addEventListener('abort', stop, { once: true });
    img.src = source;
  });
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  canvas.width = 640; canvas.height = 688;
  const ctx = canvas.getContext('2d');
  if (!ctx || !image.naturalWidth || !image.naturalHeight) throw new Error('The symbol image could not be opened.');
  ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, 640, 688);
  const scale = Math.min(608 / image.naturalWidth, 608 / image.naturalHeight);
  const width = image.naturalWidth * scale, height = image.naturalHeight * scale;
  ctx.drawImage(image, (640 - width) / 2, (640 - height) / 2, width, height);
  ctx.fillStyle = '#334155'; ctx.font = '12px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('Mulberry Symbols by Steve Lee | CC BY-SA 4.0 | Converted to PNG', 320, 650);
  ctx.fillText('globalsymbols.com/symbolsets/mulberry', 320, 666);
  ctx.fillText('creativecommons.org/licenses/by-sa/4.0/', 320, 682);
  const symbol = canvas.toDataURL('image/png');
  _setGlossaryCreditBand(symbol, 688 - 640);
  return symbol;
}
async function ensureOfflineGlossaryPictureAssets() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return null;
  if (typeof window.__alloEnsureWordPictures === 'function') {
    try { await window.__alloEnsureWordPictures(); } catch (_) {}
  }
  const loadScript = (src, attr) => new Promise(resolve => {
    if (document.querySelector('script[' + attr + '="1"]')) { resolve(true); return; }
    const sc = document.createElement('script');
    sc.src = src; sc.async = true; sc.setAttribute(attr, '1');
    sc.onload = () => resolve(true); sc.onerror = () => resolve(false);
    (document.head || document.documentElement).appendChild(sc);
  });
  const pending = [];
  if (!(window.AlloModules && window.AlloModules.WordSoundsSymbols)) pending.push(loadScript('word_sounds_symbols_en.js', 'data-allo-word-symbols'));
  if (!(window.AlloReadingSymbolsExt || (window.AlloModules && window.AlloModules.ReadingSymbolsExt))) pending.push(loadScript('reading_symbols_ext_en.js', 'data-allo-reading-symbols-ext'));
  if (!(window.AlloWordPictureSemantic || (window.AlloModules && window.AlloModules.WordPictureSemantic))) pending.push(loadScript('word_picture_semantic_en.js', 'data-allo-word-semantic'));
  if (!(window.AlloWordPictureMatcher || (window.AlloModules && window.AlloModules.WordPictureMatcher))) pending.push(loadScript('word_picture_matcher.js', 'data-allo-word-matcher'));
  if (pending.length) await Promise.all(pending);
  const sym = (window.AlloModules && window.AlloModules.WordSoundsSymbols) || window.AlloWordSoundsSymbols || null;
  const ext = window.AlloReadingSymbolsExt || (window.AlloModules && window.AlloModules.ReadingSymbolsExt) || null;
  const fetchShards = async bank => {
    if (!bank || !Array.isArray(bank.shards) || (typeof bank.ready === 'function' && bank.ready()) || typeof fetch !== 'function') return;
    await Promise.all(bank.shards.map(async sh => {
      const ac = typeof AbortController === 'function' ? new AbortController() : null;
      const tid = ac ? setTimeout(() => { try { ac.abort(); } catch (_) {} }, 15000) : null;
      try {
        const r = ac ? await fetch(sh.url, { signal: ac.signal }) : await fetch(sh.url);
        const data = r && r.ok ? await r.json() : null;
        if (data) bank.add(data);
      } catch (_) {
      } finally {
        if (tid) clearTimeout(tid);
      }
    }));
  };
  await Promise.all([
    fetchShards(sym),
    ext && typeof ext.load === 'function' ? ext.load().catch(() => {}) : fetchShards(ext),
  ]);
  return window.AlloWordPictureMatcher || (window.AlloModules && window.AlloModules.WordPictureMatcher) || null;
}
function offlineSvgToDataUrl(svg) {
  if (typeof svg !== 'string' || !svg.trim()) return '';
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}
async function prepareOfflineGlossarySymbol(hit, signal) {
  const source = offlineSvgToDataUrl(hit?.svg);
  if (!source) throw new Error('This offline picture has no usable drawing.');
  const image = await new Promise((resolve, reject) => {
    const img = new Image();
    const stop = () => { img.src = ''; cleanup(); reject(new Error('Image replacement canceled.')); };
    const cleanup = () => { if (signal) signal.removeEventListener('abort', stop); };
    img.onload = () => { cleanup(); resolve(img); };
    img.onerror = () => { cleanup(); reject(new Error('The offline picture could not be opened.')); };
    if (signal?.aborted) { stop(); return; }
    if (signal) signal.addEventListener('abort', stop, { once: true });
    img.src = source;
  });
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  canvas.width = 640; canvas.height = 688;
  const ctx = canvas.getContext('2d');
  if (!ctx || !image.naturalWidth || !image.naturalHeight) throw new Error('The offline picture could not be opened.');
  ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, 640, 688);
  const scale = Math.min(608 / image.naturalWidth, 608 / image.naturalHeight);
  const width = image.naturalWidth * scale, height = image.naturalHeight * scale;
  ctx.drawImage(image, (640 - width) / 2, (640 - height) / 2, width, height);
  const isDiagram = hit?.set === 'diagram';
  const isOpenMoji = hit?.set === 'openmoji';
  const lines = isDiagram
    ? ['AlloFlow K-12 Curriculum Diagram (Offline)', 'alloflow.org | Included for offline classroom use']
    : isOpenMoji
      ? ['OpenMoji | CC BY-SA 4.0 | Converted to PNG', 'openmoji.org | creativecommons.org/licenses/by-sa/4.0/']
      : ['Mulberry Symbols by Steve Lee | CC BY-SA 4.0 | Converted to PNG', 'globalsymbols.com/symbolsets/mulberry | creativecommons.org/licenses/by-sa/4.0/'];
  ctx.fillStyle = '#334155'; ctx.font = '12px sans-serif'; ctx.textAlign = 'center';
  lines.forEach((ln, idx) => ctx.fillText(ln, 320, 654 + idx * 17, 624));
  const png = canvas.toDataURL('image/png');
  _setGlossaryCreditBand(png, 688 - 640);
  return png;
}
function offlineGlossaryAttribution(hit) {
  if (hit?.set === 'diagram') return { set: 'AlloFlow Curriculum Diagrams', author: 'AlloFlow', license: 'AGPL-3.0', label: hit.label || hit.word || '' };
  if (hit?.set === 'openmoji') return { set: 'OpenMoji', author: 'OpenMoji', license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/', url: 'https://openmoji.org/', label: hit.label || hit.word || '' };
  return { set: 'Mulberry Symbols', author: 'Steve Lee', license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/', via: 'Offline Bundle', label: hit.label || hit.word || '' };
}
// The same offline pictures for glossaries made without AI (generate_dispatcher attachOfflineGlossaryPictures):
// ensure() -> matcher (matchWord), prepare(hit, signal) -> PNG data URL with its credit band, attribution(hit).
if (typeof window !== 'undefined') {
  window.AlloModules = window.AlloModules || {};
  window.AlloModules.GlossaryOfflinePictures = Object.freeze({
    ensure: ensureOfflineGlossaryPictureAssets, prepare: prepareOfflineGlossarySymbol,
    attribution: offlineGlossaryAttribution, creditBand: 688 - 640,
  });
}
// A classroom photo arrives screened, with AI alt text of the photo itself.
// Credit is drawn in a band under it, as for Mulberry, so it survives exports
// that copy only the image bytes.
async function prepareGlossaryPhoto(choice, signal) {
  const source = typeof choice?.dataUrl === 'string' && /^data:image\/(png|jpeg|gif|webp)[;,]/i.test(choice.dataUrl) ? choice.dataUrl : '';
  if (!source) throw new Error('This photo has no usable image.');
  const image = await new Promise((resolve, reject) => {
    const img = new Image();
    const stop = () => { img.src = ''; cleanup(); reject(new Error('Image replacement canceled.')); };
    const cleanup = () => { if (signal) signal.removeEventListener('abort', stop); };
    img.onload = () => { cleanup(); resolve(img); };
    img.onerror = () => { cleanup(); reject(new Error('The photo could not be opened.')); };
    if (signal?.aborted) { stop(); return; }
    if (signal) signal.addEventListener('abort', stop, { once: true });
    img.src = source;
  });
  if (!image.naturalWidth || !image.naturalHeight) throw new Error('The photo could not be opened.');
  const width = Math.min(960, image.naturalWidth);
  const height = Math.round(image.naturalHeight * (width / image.naturalWidth));
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('The photo could not be opened.');
  ctx.font = '13px sans-serif';
  // The shared credit band keeps the licence and its address on lines of their own.
  const bandLines = window.AlloModules?.AltText?.creditBandLines;
  const credit = bandLines ? bandLines(ctx, width, choice.attribution, choice.creditLine) : [String(choice.creditLine || '')];
  canvas.width = width; canvas.height = height + (credit.length ? 10 + credit.length * 17 : 0);
  ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(image, 0, 0, width, height);
  ctx.fillStyle = '#334155'; ctx.font = '13px sans-serif'; ctx.textAlign = 'center';
  credit.forEach((text, i) => ctx.fillText(text, width / 2, height + 20 + i * 17, width - 8));
  const photo = canvas.toDataURL('image/jpeg', 0.9);
  _setGlossaryCreditBand(photo, canvas.height - height);
  return photo;
}
// The height of the credit band drawn under a prepared picture, keyed by a
// compact content hash (bounded FIFO to avoid pinning multi-MB data URLs),
// read once by replace() so an AI refine can take the band off and redraw it.
const glossaryCreditBands = new Map();
function _setGlossaryCreditBand(image, height) {
  const key = glossaryImageDescriptionHash(image);
  if (glossaryCreditBands.has(key)) glossaryCreditBands.delete(key);
  while (glossaryCreditBands.size >= 40) {
    const oldest = glossaryCreditBands.keys().next().value;
    if (oldest === undefined) break;
    glossaryCreditBands.delete(oldest);
  }
  glossaryCreditBands.set(key, height);
}
function glossaryImageReplacement(image, attribution = null, extra = null) {
  return Object.assign({ image, imageAlt: '', imageAltHash: '', imageAltSource: '', imageDecorative: false,
    imageSource: attribution ? 'mulberry' : 'author-upload', imageAttribution: attribution, imageCreditBand: 0 }, extra || {});
}
// Capture only image fields: Undo must not roll back term/definition edits.
function glossaryImageSnapshot(item) {
  const snapshot = {};
  ['image', 'imageAlt', 'imageAltHash', 'imageAltSource', 'imageDecorative', 'imageSource', 'imageAttribution', 'imageCreditBand'].forEach(key => { snapshot[key] = item[key] ?? (key === 'imageDecorative' ? false : key === 'imageAttribution' ? null : ''); });
  return snapshot;
}
function glossaryImageDescriptionHash(image) {
  image = typeof image === 'string' ? image : '';
  let h = 0x811c9dc5;
  const mix = c => { h ^= c; h = Math.imul(h, 0x01000193) >>> 0; };
  String(image.length).split('').forEach(ch => mix(ch.charCodeAt(0)));
  const step = Math.max(1, Math.floor(image.length / 4096));
  for (let i = 0; i < image.length; i += step) mix(image.charCodeAt(i));
  return 'img-' + image.length.toString(36) + '-' + h.toString(16).padStart(8, '0');
}
function glossaryCurrentDescription(item) {
  return !item.imageDecorative && (!item.imageAltHash || item.imageAltHash === glossaryImageDescriptionHash(item.image)) ? String(item.imageAlt || '') : '';
}
// Keep Tab cycling inside the picker, including the last link on its search page.
function getGlossaryImageFocusable(dialog) {
  if (!dialog || typeof dialog.querySelectorAll !== 'function') return [];
  return [...dialog.querySelectorAll('button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), a[href], summary, [tabindex]:not([tabindex="-1"])')].filter(element => {
    if (element.disabled || element.hidden || element.getAttribute('aria-hidden') === 'true') return false;
    if (element.closest('[hidden], [inert], [aria-hidden="true"]')) return false;
    if (typeof window !== 'undefined' && typeof window.getComputedStyle === 'function') {
      const style = window.getComputedStyle(element);
      if (style && (style.display === 'none' || style.visibility === 'hidden')) return false;
    }
    const closedDetails = element.closest('details:not([open])');
    if (closedDetails && !(element.tagName === 'SUMMARY' && element.parentElement === closedDetails)) return false;
    return true;
  });
}
function containGlossaryImageDialogFocus(event, dialogNode) {
  if (event.key !== 'Tab') return;
  const dialog = dialogNode || event.currentTarget;
  const controls = getGlossaryImageFocusable(dialog);
  const first = controls[0], last = controls[controls.length - 1];
  if (!first) { event.preventDefault(); dialog.focus(); return; }
  const active = document.activeElement;
  if (!dialog.contains(active)) { event.preventDefault(); (event.shiftKey ? last : first).focus(); return; }
  if (event.shiftKey && (active === first || active === dialog)) { event.preventDefault(); last.focus(); }
  else if (!event.shiftKey && (active === last || active === dialog)) { event.preventDefault(); first.focus(); }
}
// A failed preview must be visible and retryable before choosing a symbol.
function GlossaryMulberryResult({ result, term, working, buttonClass, onChoose, text = (key, fallback) => fallback }) {
  const [preview, setPreview] = React.useState('loading');
  const [attempt, setAttempt] = React.useState(0);
  const chooseRef = React.useRef(null), retryRef = React.useRef(null);
  React.useEffect(() => {
    if (!attempt) return;
    if (preview === 'ready') chooseRef.current?.focus();
    else if (preview === 'error') retryRef.current?.focus();
  }, [preview, attempt]);
  let previewUrl = result.url;
  if (attempt) {
    try {
      const url = new URL(result.url);
      url.searchParams.set('_alloflow_preview_retry', String(attempt));
      previewUrl = url.href;
    } catch (_) {
      previewUrl = result.url;
    }
  }
  return <div className="min-w-0 rounded-lg border border-slate-300 bg-white p-2">
    <button ref={chooseRef} type="button" disabled={working || preview !== 'ready'} onClick={() => onChoose(previewUrl)} className={buttonClass + ' w-full'} aria-label={text('glossary.images.use_symbol_aria', 'Use {symbol} for {term}').replace('{symbol}', result.label).replace('{term}', term)}>
      <img key={attempt} src={previewUrl} alt="" onLoad={() => setPreview('ready')} onError={() => setPreview('error')} className={preview === 'error' ? 'hidden' : 'h-24 w-full object-contain bg-white'} loading="lazy" />
      {preview === 'error' && <span className="flex min-h-24 items-center justify-center text-xs text-slate-700">{text('glossary.images.preview_unavailable', 'Preview unavailable')}</span>}
      <span className="block break-words">{result.label}</span>
    </button>
    {preview !== 'ready' && (preview === 'error' || attempt > 0) && <button ref={retryRef} type="button" className={buttonClass + ' mt-2 w-full'} disabled={working || preview === 'loading'} aria-label={text('glossary.images.retry_preview_aria', 'Retry preview for {symbol}').replace('{symbol}', result.label)} onClick={() => { setPreview('loading'); setAttempt(value => value + 1); }}>{preview === 'loading' ? text('glossary.images.retrying_preview', 'Retrying preview...') : text('glossary.images.retry_preview', 'Retry preview')}</button>}
  </div>;
}
function GlossaryImageControls({ item, index, canEdit, beginTask, onGenerate, generating = false, t }) {
  const [open, setOpen] = React.useState(false);
  const [mode, setMode] = React.useState('choices');
  const [query, setQuery] = React.useState(item.term || '');
  const [results, setResults] = React.useState([]);
  const [offlineResults, setOfflineResults] = React.useState([]);
  const [searching, setSearching] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  const [status, setStatus] = React.useState('');
  const [error, setError] = React.useState('');
  const [undo, setUndo] = React.useState(null);
  const [description, setDescription] = React.useState(glossaryCurrentDescription(item));
  const aiDoor = glossaryAiDoor('images', t);
  const inputRef = React.useRef(null);
  const dialogRef = React.useRef(null);
  const openerRef = React.useRef(null);
  const previousFocusRef = React.useRef(null);
  const trapRef = React.useRef(null);
  const searchInputRef = React.useRef(null);
  const descriptionRef = React.useRef(null);
  const focusDescriptionRef = React.useRef(false);
  const searchRef = React.useRef(null);
  const pendingRef = React.useRef(null);
  const generationRef = React.useRef(null);
  const mountedRef = React.useRef(true);
  const dialogTitleId = React.useId();
  const descriptionHelpId = React.useId();
  const uploadHelpId = React.useId();
  const descriptionDirty = description.trim() !== glossaryCurrentDescription(item);
  const working = busy || generating;
  const canUndo = undo && undo.afterImage === item.image;
  const text = (key, fallback) => { const value = typeof t === 'function' ? t(key) : ''; return value && value !== key ? value : fallback; };
  React.useEffect(() => {
    mountedRef.current = true;
    return () => { mountedRef.current = false; searchRef.current?.abort(); pendingRef.current?.cancel(); generationRef.current = null; };
  }, []);
  React.useEffect(() => {
    setDescription(glossaryCurrentDescription(item));
    if (focusDescriptionRef.current) { focusDescriptionRef.current = false; descriptionRef.current?.focus(); }
  }, [item.image, item.imageAlt, item.imageAltHash, item.imageDecorative]);
  React.useEffect(() => {
    if (!canEdit) closeDialog(false);
  }, [canEdit]);
  React.useEffect(() => {
    const dialog = dialogRef.current;
    if (!open || !dialog) return;
    previousFocusRef.current = document.activeElement;
    const stack = (window.__alloFocusTrapStack = window.__alloFocusTrapStack || []);
    const trap = { root: dialog };
    trapRef.current = trap;
    stack.push(trap);
    const scrollLock = (window.__alloScrollLockState = window.__alloScrollLockState || { count: 0, prev: '' });
    if (scrollLock.count === 0 && document.body) {
      scrollLock.prev = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
    }
    scrollLock.count += 1;
    // Native top-layer dialogs escape the table's overflow and make the app inert.
    if (typeof dialog.showModal === 'function') { if (!dialog.open) dialog.showModal(); }
    else dialog.setAttribute('open', '');
    dialog.querySelector('button')?.focus();
    const isTopTrap = () => stack.length > 0 && stack[stack.length - 1] === trap;
    const onDocumentKeyDown = event => {
      if (!isTopTrap() || event.defaultPrevented) return;
      if (event.nativeEvent?.isComposing || event.isComposing || event.keyCode === 229) return;
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        closeDialog();
        return;
      }
      if (event.key === 'Tab') containGlossaryImageDialogFocus(event, dialog);
    };
    document.addEventListener('keydown', onDocumentKeyDown);
    return () => {
      document.removeEventListener('keydown', onDocumentKeyDown);
      const index = stack.lastIndexOf(trap);
      if (index !== -1) stack.splice(index, 1);
      trapRef.current = null;
      scrollLock.count = Math.max(0, scrollLock.count - 1);
      if (scrollLock.count === 0 && document.body) {
        document.body.style.overflow = scrollLock.prev;
      }
      if (typeof dialog.close === 'function' && dialog.open) dialog.close();
    };
  }, [open]);
  React.useEffect(() => { if (open && (mode === 'mulberry' || mode === 'offline')) searchInputRef.current?.focus(); }, [open, mode]);
  function stopSearch() { searchRef.current?.abort(); searchRef.current = null; setSearching(false); }
  function closeDialog(restoreFocus = true) {
    stopSearch(); pendingRef.current?.cancel(); pendingRef.current = null;
    if (!generationRef.current) setBusy(false);
    if (dialogRef.current?.open && typeof dialogRef.current.close === 'function') dialogRef.current.close();
    setOpen(false); setMode('choices');
    if (restoreFocus) {
      const target = openerRef.current && openerRef.current.isConnected ? openerRef.current : (previousFocusRef.current && previousFocusRef.current.isConnected ? previousFocusRef.current : null);
      if (target && typeof target.focus === 'function') target.focus();
    }
  }
  function openDialog() {
    setMode('choices'); setError(''); setStatus(''); setOpen(true);
  }
  async function searchOffline(value = query) {
    const q = String(value || '').trim();
    if (!q) return;
    stopSearch();
    const controller = new AbortController(); searchRef.current = controller;
    setSearching(true); setError(''); setStatus(''); setOfflineResults([]);
    try {
      const matcher = await ensureOfflineGlossaryPictureAssets();
      if (!mountedRef.current || searchRef.current !== controller) return;
      if (!matcher || typeof matcher.searchSymbols !== 'function') {
        setError(text('glossary.images.offline_unavailable', 'Offline symbols and diagrams are not loaded yet.'));
        return;
      }
      const hits = await matcher.searchSymbols(q, { preferDiagrams: true, limit: 24, definition: item.def || '' });
      if (!mountedRef.current || searchRef.current !== controller) return;
      const list = Array.isArray(hits) ? hits.filter(h => h && typeof h.svg === 'string' && h.svg.trim()) : [];
      setOfflineResults(list);
      setStatus(list.length
        ? text('glossary.images.offline_found', '{count} offline pictures or diagrams found.').replace('{count}', list.length)
        : text('glossary.images.no_symbols', 'No symbols found. Try a simpler word.'));
    } catch (_) {
      if (mountedRef.current && searchRef.current === controller) setError(text('glossary.images.offline_unavailable', 'Offline symbols and diagrams could not be loaded.'));
    } finally {
      if (mountedRef.current && searchRef.current === controller) { searchRef.current = null; setSearching(false); }
    }
  }
  function openOfflineSymbols() { setMode('offline'); setQuery(item.term || ''); searchOffline(item.term); }
  async function search(value = query) {
    const q = String(value || '').trim();
    if (!q) return;
    stopSearch();
    const controller = new AbortController(); searchRef.current = controller;
    setSearching(true); setError(''); setStatus(''); setResults([]);
    const timeout = setTimeout(() => controller.abort(), 15000);
    try {
      const found = await searchGlossaryMulberry(q, controller.signal);
      if (!mountedRef.current || searchRef.current !== controller) return;
      setResults(found); setStatus(found.length ? text('glossary.images.symbols_found', '{count} symbols found. Choose an image that fits the definition.').replace('{count}', found.length) : text('glossary.images.no_symbols', 'No symbols found. Try a simpler word.'));
    } catch (_) {
      if (mountedRef.current && searchRef.current === controller) setError(text('glossary.images.mulberry_unavailable', 'Mulberry search is unavailable. Check your connection and try again.'));
    } finally {
      clearTimeout(timeout);
      if (mountedRef.current && searchRef.current === controller) { searchRef.current = null; setSearching(false); }
    }
  }
  function openMulberry() { setMode('mulberry'); setQuery(item.term || ''); search(item.term); }
  function recordReplacement(before, image) {
    setUndo({ before, afterImage: image }); setDescription(''); setMode('choices'); stopSearch();
    setStatus(text('glossary.images.updated', 'Image updated. You can add a description or undo this change.'));
    focusDescriptionRef.current = true;
  }
  async function replace(load, attribution, extraFor) {
    if (!canEdit || typeof beginTask !== 'function' || working) return;
    const before = glossaryImageSnapshot(item);
    const task = beginTask(index);
    if (!task) return;
    pendingRef.current = task; setBusy(true); setError(''); setStatus('');
    let timedOut = false;
    const timeout = setTimeout(() => { timedOut = true; task.cancel(); }, 20000);
    try {
      const image = await load(task.signal);
      if (!task.isCurrent()) { if (mountedRef.current && task.isOwner()) setError(text('glossary.images.term_changed_loading', 'The term changed while the image loaded. Please try again.')); return; }
      const bandKey = glossaryImageDescriptionHash(image);
      const creditBand = glossaryCreditBands.get(bandKey) || 0;
      glossaryCreditBands.delete(bandKey);
      const saved = task.commit(() => glossaryImageReplacement(image, attribution, Object.assign({ imageCreditBand: creditBand }, typeof extraFor === 'function' ? extraFor(image) : null)));
      if (mountedRef.current) {
        if (saved) recordReplacement(before, image);
        else setError(text('glossary.images.term_changed_loading', 'The term changed while the image loaded. Please try again.'));
      }
    } catch (err) {
      if (mountedRef.current && pendingRef.current === task && (task.isOwner() || timedOut)) setError(timedOut ? text('glossary.images.load_timeout', 'The image took too long to load. Please try again.') : err.message || text('glossary.images.load_failed', 'The image could not be loaded.'));
    } finally {
      clearTimeout(timeout); task.finish();
      if (pendingRef.current === task) { pendingRef.current = null; if (mountedRef.current) setBusy(false); }
    }
  }
  async function generate() {
    if (!onGenerate || working || aiDoor?.disabled || _isGlossaryAiBlocked()) return;
    const before = glossaryImageSnapshot(item), token = {};
    generationRef.current = token; stopSearch(); setBusy(true); setError(''); setStatus('');
    try {
      const image = await onGenerate(index, item.term);
      if (!mountedRef.current || generationRef.current !== token) return;
      if (typeof image === 'string' && image) recordReplacement(before, image);
      else setError(text('glossary.images.not_changed', 'The image was not changed. You can try again or choose another source.'));
    } catch (_) {
      if (mountedRef.current && generationRef.current === token) setError(text('glossary.images.generate_failed', 'The image could not be generated. Please try again.'));
    } finally {
      if (generationRef.current === token) { generationRef.current = null; if (mountedRef.current) setBusy(false); }
    }
  }
  function undoReplacement() {
    if (!canUndo || working || !beginTask) return;
    const task = beginTask(index);
    if (!task) return;
    const saved = task.commit(() => undo.before); task.finish();
    if (saved) { setUndo(null); setError(''); setStatus(text('glossary.images.previous_restored', 'Previous image restored.')); setDescription(glossaryCurrentDescription(undo.before)); }
    else setError(text('glossary.images.term_changed_reopen', 'The term changed. Reopen the image picker to try again.'));
  }
  function saveDescription() {
    if (!item.image || working || !beginTask) return;
    const task = beginTask(index);
    if (!task) return;
    const saved = task.commit(() => ({ imageAlt: description.trim(), imageAltHash: glossaryImageDescriptionHash(item.image), imageAltSource: 'author', imageDecorative: false })); task.finish();
    if (saved) { setError(''); setStatus(text('glossary.images.description_saved', 'Image description saved.')); }
    else setError(text('glossary.images.image_changed_reopen', 'The image changed. Reopen the image picker before describing it.'));
  }
  function upload(event) {
    const file = event.target.files?.[0]; event.target.value = '';
    if (!file) return;
    if (!GLOSSARY_IMAGE_TYPES.test(file.type)) { setError(text('glossary.images.type_invalid', 'Choose a PNG, JPEG, GIF, WebP, or AVIF image.')); return; }
    if (!file.size || file.size > 10 * 1024 * 1024) { setError(text('glossary.images.too_large', 'Choose an image smaller than 10 MB.')); return; }
    replace(signal => readGlossaryImageFile(file, signal), null);
  }
  if (!canEdit) return null;
  const buttonClass = 'min-h-11 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 focus-visible:ring-2 focus-visible:ring-indigo-600 disabled:opacity-50';
  const feedback = <>{working && <p role="status" className="text-sm text-slate-700">{text('glossary.images.loading', 'Loading image...')}</p>}{status && <p role="status" className="text-sm text-slate-700">{status}</p>}{error && <p role="alert" className="text-sm text-red-700">{error}</p>}</>;
  return <div className="mt-2 space-y-2 print:hidden" data-glossary-image-controls="true">
    <input ref={inputRef} type="file" accept="image/png,image/jpeg,image/gif,image/webp,image/avif" className="hidden" aria-label={text('glossary.images.upload_aria', 'Upload image for {term}').replace('{term}', item.term)} onChange={upload} />
    <div className="flex flex-wrap justify-start gap-2">
      <button ref={openerRef} type="button" className={buttonClass} disabled={!beginTask} aria-haspopup="dialog" aria-label={text('glossary.images.change_aria', 'Change image for {term}').replace('{term}', item.term)} onClick={openDialog}>{text('glossary.images.change', 'Change image')}</button>
      {canUndo && !open && <button type="button" className={buttonClass} disabled={working} onClick={undoReplacement}>{text('common.undo', 'Undo')}</button>}
    </div>
    {!open && feedback}
    {!open && item.image && descriptionDirty && <p className="text-xs text-slate-600">{text('glossary.images.unsaved_description', 'Unsaved image description draft')}</p>}
    {open && <dialog ref={dialogRef} data-glossary-image-dialog="true" tabIndex={-1} aria-modal="true" aria-labelledby={dialogTitleId} onCancel={event => { event.preventDefault(); closeDialog(); }} onKeyDown={event => { const stack = window.__alloFocusTrapStack; if (Array.isArray(stack) && stack.length > 0 && trapRef.current && stack[stack.length - 1] !== trapRef.current) return; if (event.nativeEvent?.isComposing || event.isComposing || event.keyCode === 229) return; if (event.key === 'Tab') { containGlossaryImageDialogFocus(event, dialogRef.current); return; } if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); closeDialog(); } }} className="allo-docsuite fixed inset-0 m-auto max-w-none rounded-xl border border-slate-300 bg-white p-4 text-left text-slate-800 shadow-2xl backdrop:bg-slate-900/60" style={{ width: 'min(40rem, calc(100vw - 2rem))', maxHeight: 'calc(100dvh - 2rem)', overflowY: 'auto' }}>
      <div className="flex items-start justify-between gap-3">
        <h2 id={dialogTitleId} className="min-w-0 break-words text-lg font-bold">{text('glossary.images.change', 'Change image')}: {item.term}</h2>
        <button type="button" className={buttonClass + ' shrink-0'} onClick={() => closeDialog()}>{text('common.close', 'Close')}</button>
      </div>
      <p className="mt-2 break-words text-sm text-slate-600">{item.def}</p>
      <div className="my-4 flex flex-wrap gap-2">
        <button type="button" className={buttonClass} disabled={working || !beginTask} aria-describedby={uploadHelpId} onClick={() => inputRef.current?.click()}>{text('glossary.images.upload', 'Upload image')}</button>
        <button type="button" className={buttonClass} disabled={working || !beginTask} aria-pressed={mode === 'offline'} onClick={openOfflineSymbols}>{text('glossary.images.offline', 'Offline symbols & diagrams')}</button>
        <button type="button" className={buttonClass} disabled={working || !beginTask} aria-pressed={mode === 'mulberry'} onClick={openMulberry}>{text('glossary.images.mulberry', 'Find Mulberry symbol')}</button>
        <button type="button" className={buttonClass} disabled={working || !beginTask} aria-pressed={mode === 'photos'} onClick={() => { stopSearch(); setError(''); setStatus(''); setMode('photos'); }}>{text('glossary.images.photo', 'Find photo')}</button>
        <button type="button" className={buttonClass} disabled={working || !onGenerate || !!aiDoor?.disabled} title={aiDoor?.title || undefined} onClick={generate}>{text('glossary.images.generate', 'Generate image')}</button>
        {aiDoor?.disabled && typeof window.AlloAiSetupNotice === 'function' && <window.AlloAiSetupNotice t={t} kind="images" />}
      </div>
      <p id={uploadHelpId} className="mb-4 text-xs text-slate-600">{text('glossary.images.upload_help', 'Upload PNG, JPEG, GIF, WebP, or AVIF images, up to 10 MB.')}</p>
      {mode === 'offline' ? <section aria-label={text('glossary.images.offline_section_aria', 'Offline symbols and diagrams for {term}').replace('{term}', item.term)}>
        <form onSubmit={event => { event.preventDefault(); searchOffline(); }} className="flex flex-wrap items-end gap-2">
          <label className="min-w-0 flex-1 text-sm font-semibold">{text('glossary.images.offline_search_label', 'Search offline symbols & K-12 diagrams')}<input ref={searchInputRef} type="search" value={query} onChange={event => { stopSearch(); setQuery(event.target.value); setOfflineResults([]); setStatus(''); setError(''); }} onKeyDown={event => { if (event.isComposing || event.nativeEvent?.isComposing || event.keyCode === 229 || event.ctrlKey || event.metaKey || event.altKey) return; if (event.key === 'Escape' && query) { event.preventDefault(); event.stopPropagation(); if (event.nativeEvent && typeof event.nativeEvent.stopPropagation === 'function') event.nativeEvent.stopPropagation(); stopSearch(); setQuery(''); setOfflineResults([]); setStatus(''); setError(''); } }} className="mt-1 min-h-11 w-full min-w-0 rounded border border-slate-400 bg-white px-2 text-sm text-slate-800" /></label>
          <button type="submit" className={buttonClass} disabled={searching || working || !query.trim()}>{text('common.search', 'Search')}</button>
        </form>
        {searching && <p role="status" className="mt-2 text-sm text-slate-700">{text('glossary.images.searching_offline', 'Searching offline library...')}</p>}
        <div className="my-3 grid grid-cols-2 sm:grid-cols-3 gap-2" aria-busy={searching || working}>
          {offlineResults.map((hit, idx) => <div key={(hit.set || 'sym') + ':' + (hit.word || idx) + ':' + idx} className="min-w-0 rounded-lg border border-slate-300 bg-white p-2">
            <button type="button" disabled={working} onClick={() => replace(signal => prepareOfflineGlossarySymbol(hit, signal), offlineGlossaryAttribution(hit), () => ({ imageSource: hit.set === 'diagram' ? 'diagram' : (hit.set || 'mulberry') }))} className={buttonClass + ' w-full'} aria-label={text('glossary.images.use_symbol_aria', 'Use {symbol} for {term}').replace('{symbol}', hit.label || hit.word).replace('{term}', item.term)}>
              <img src={offlineSvgToDataUrl(hit.svg)} alt="" className="h-24 w-full object-contain bg-white" />
              <span className="mt-1 block break-words">{hit.label || hit.word}</span>
              <span className="block text-xs font-normal text-slate-600">{hit.set === 'diagram' ? 'Diagram' : hit.set === 'openmoji' ? 'OpenMoji' : 'Mulberry'}</span>
            </button>
          </div>)}
        </div>
        <p className="my-3 text-xs text-slate-700">{text('glossary.images.offline_credit_note', 'Works 100% offline using Mulberry Symbols (CC BY-SA 4.0), OpenMoji (CC BY-SA 4.0), WordNet semantic matching, and K-12 curriculum diagrams. Credit is included in saved images.')}</p>
        <button type="button" className={buttonClass} onClick={() => { stopSearch(); setMode('choices'); setStatus(''); setError(''); }}>{text('glossary.images.back', 'Back to current image')}</button>
      </section> : mode === 'mulberry' ? <section aria-label={text('glossary.images.mulberry_section_aria', 'Mulberry symbols for {term}').replace('{term}', item.term)}>
        <form onSubmit={event => { event.preventDefault(); search(); }} className="flex flex-wrap items-end gap-2">
          <label className="min-w-0 flex-1 text-sm font-semibold">{text('glossary.images.search_label', 'Search Mulberry symbols')}<input ref={searchInputRef} type="search" value={query} onChange={event => { stopSearch(); setQuery(event.target.value); setResults([]); setStatus(''); setError(''); }} onKeyDown={event => { if (event.isComposing || event.nativeEvent?.isComposing || event.keyCode === 229 || event.ctrlKey || event.metaKey || event.altKey) return; if (event.key === 'Escape' && query) { event.preventDefault(); event.stopPropagation(); if (event.nativeEvent && typeof event.nativeEvent.stopPropagation === 'function') event.nativeEvent.stopPropagation(); stopSearch(); setQuery(''); setResults([]); setStatus(''); setError(''); } }} className="mt-1 min-h-11 w-full min-w-0 rounded border border-slate-400 bg-white px-2 text-sm text-slate-800" /></label>
          <button type="submit" className={buttonClass} disabled={searching || working || !query.trim()}>{text('common.search', 'Search')}</button>
        </form>
        {searching && <p role="status" className="mt-2 text-sm text-slate-700">{text('glossary.images.searching', 'Searching Mulberry...')}</p>}
        <div className="my-3 grid grid-cols-2 sm:grid-cols-3 gap-2" aria-busy={searching || working}>
          {results.map(result => <GlossaryMulberryResult key={result.url} result={result} term={item.term} working={working} buttonClass={buttonClass} text={text} onChoose={previewUrl => replace(signal => prepareGlossaryMulberry({ ...result, url: previewUrl }, signal), { set: 'Mulberry Symbols', author: 'Steve Lee', license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/', via: 'Global Symbols', url: result.url, label: result.label })} />)}
        </div>
        <p className="my-3 text-xs text-slate-700"><a className="underline" href="https://globalsymbols.com/symbolsets/mulberry" target="_blank" rel="noopener noreferrer">Mulberry Symbols by Steve Lee</a> · <a className="underline" href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a>. {text('glossary.images.credit_included', 'Credit is included in saved images.')}</p>
        <button type="button" className={buttonClass} onClick={() => { stopSearch(); setMode('choices'); setStatus(''); setError(''); }}>{text('glossary.images.back', 'Back to current image')}</button>
      </section> : mode === 'photos' ? <section aria-label={text('glossary.images.photos_section_aria', 'Photos for {term}').replace('{term}', item.term)}>
        {window.AlloModules && window.AlloModules.ClassroomImagePicker
          ? React.createElement(window.AlloModules.ClassroomImagePicker, {
            idPrefix: 'glossary-photo-' + index, initialQuery: item.term, sources: ['photos'], t,
            onChoose: choice => replace(signal => prepareGlossaryPhoto(choice, signal), choice.attribution, image => ({
              imageSource: 'wikimedia', imageAlt: choice.alt || '', imageAltSource: choice.alt ? 'vision' : '',
              imageAltHash: choice.alt ? glossaryImageDescriptionHash(image) : '',
            })),
          })
          : <p role="status" className="text-sm text-slate-700">{text('glossary.images.photos_loading', 'Photo search is still loading. Try again in a moment.')}</p>}
        <button type="button" className={buttonClass + ' mt-3'} onClick={() => { setMode('choices'); setStatus(''); setError(''); }}>{text('glossary.images.back', 'Back to current image')}</button>
      </section> : <div className="space-y-3">
        {item.image ? <><img src={item.image} alt={glossaryCurrentDescription(item)} className="mx-auto max-h-48 max-w-full rounded border border-slate-300 bg-white object-contain" />
          <label className="block text-sm font-semibold">{text('glossary.images.description', 'Image description (alt text, optional)')}<textarea ref={descriptionRef} value={description} onChange={event => setDescription(event.target.value)} disabled={working} aria-describedby={descriptionHelpId} rows={3} maxLength={2000} className="mt-1 w-full rounded border border-slate-400 bg-white p-2 text-sm text-slate-800" /></label>
          <p id={descriptionHelpId} className="text-xs text-slate-600">{text('glossary.images.description_help', 'This is the image’s alt text for screen readers. Describe the visual details that help explain the term.')}</p>
          <button type="button" className={buttonClass} disabled={working || !descriptionDirty} onClick={saveDescription}>{text('glossary.images.save_description', 'Save description')}</button>
          {descriptionDirty && <p className="text-xs text-slate-600">{text('glossary.images.draft_help', 'Your draft is kept when you close this picker. Choose Save description to apply it.')}</p>}
        </> : <p className="text-sm text-slate-600">{text('glossary.images.no_image', 'Choose an image source above to add a picture.')}</p>}
      </div>}
      <div className="mt-4 space-y-2">{feedback}{canUndo && <button type="button" className={buttonClass} disabled={working} onClick={undoReplacement}>{text('common.undo', 'Undo')}</button>}</div>
    </dialog>}
  </div>;
}
// Images for all words: runs the per-term host handlers (task, busy, credit band,
// commit) in a paced queue. Fill missing is the default; chosen pictures are kept
// unless the teacher includes them. One Undo restores every image the batch changed.
const GLOSSARY_REMOVE_WORDS_INSTRUCTION = 'Remove all text, labels, letters, and words from the image. Keep the illustration clean.';
function glossaryBatchKey(item, index) {
  const id = item && (item.entryId || item.glossaryEntryId || item.id);
  return id ? (item.entryId || item.glossaryEntryId ? 'entry:' : 'id:') + id : 'index:' + index;
}
function glossaryImageIsChosen(item) {
  const source = String((item && item.imageSource) || '').trim();
  return !!source && source !== 'ai-generated';
}
// action: 'fill' (terms with no image), 'regenerate' or 'edit' (terms with an image).
function selectGlossaryBatchTerms(items, action, includeChosen = false) {
  const jobs = [], skipped = [];
  (Array.isArray(items) ? items : []).forEach((item, index) => {
    if (!item || typeof item.term !== 'string' || !item.term.trim()) return;
    const job = { key: glossaryBatchKey(item, index), index, term: item.term };
    const take = action === 'fill' ? !item.image : !!item.image && (includeChosen || !glossaryImageIsChosen(item));
    (take ? jobs : skipped).push(job);
  });
  return { jobs, skipped };
}
// Waiting can fix a rate limit or quota; it cannot fix a rejected key (401), so that is not retried.
function isGlossaryRateLimitError(error) {
  if (isGlossaryAuthError(error)) return false;
  return (error && error.status === 429) || /\b429\b|rate.?limit|quota|too many requests|resource.?exhausted/i.test(String((error && error.message) || error || ''));
}
function isGlossaryAuthError(error) {
  return !!error && (error.status === 401 || /\b401\b|unauthori[sz]ed|invalid.{0,12}api.?key|api.?key.{0,20}(invalid|not valid|rejected)/i.test(String(error.message || error || '')));
}
function glossaryBatchWait(ms, signal) {
  return new Promise(resolve => {
    if (ms <= 0 || (signal && signal.aborted)) { resolve(); return; }
    const done = () => { clearTimeout(timer); if (signal) signal.removeEventListener('abort', done); resolve(); };
    const timer = setTimeout(done, ms);
    if (signal) signal.addEventListener('abort', done, { once: true });
  });
}
// At most `concurrency` jobs at once, `spacingMs` between starts, and up to
// `maxAttempts` tries with exponential backoff for rate-limit errors only.
// A rejected key fails that term and starts no more: every other term would fail the same way.
async function runGlossaryImageBatch(jobs, { run, signal, concurrency = 2, spacingMs = 500, maxAttempts = 3, backoffMs = 1000, onProgress, wait = glossaryBatchWait } = {}) {
  const list = Array.isArray(jobs) ? jobs.slice() : [];
  const done = [], failed = [], unchanged = [];
  let next = 0, finished = 0, started = 0, gate = Promise.resolve(), authRejected = false;
  const halted = () => authRejected || !!(signal && signal.aborted);
  const turn = () => { gate = gate.then(() => (started++ === 0 ? undefined : wait(spacingMs, signal))); return gate; };
  const worker = async () => {
    while (next < list.length && !halted()) {
      const job = list[next++];
      await turn();
      if (halted()) return;
      for (let attempt = 1; ; attempt++) {
        try {
          const value = await run(job, signal);
          if (value) done.push({ ...job, value });
          else if (!(signal && signal.aborted)) unchanged.push(job);
          break;
        } catch (error) {
          if (signal && signal.aborted) break;
          if (attempt < maxAttempts && isGlossaryRateLimitError(error)) {
            await wait(backoffMs * Math.pow(2, attempt), signal);
            if (signal && signal.aborted) break;
            continue;
          }
          failed.push({ ...job, error });
          if (isGlossaryAuthError(error)) authRejected = true;
          break;
        }
      }
      finished++;
      if (typeof onProgress === 'function') onProgress({ finished, total: list.length });
    }
  };
  await Promise.all(Array.from({ length: Math.min(Math.max(1, concurrency), list.length) }, () => worker()));
  const settled = new Set([...done, ...failed, ...unchanged].map(job => job.key));
  return { done, failed, unchanged, notStarted: list.filter(job => !settled.has(job.key)), cancelled: !!(signal && signal.aborted), authRejected };
}
function glossaryBatchText(t, key, fallback, params) {
  const value = typeof t === 'function' ? t(key) : '';
  let result = value && value !== key ? String(value) : fallback;
  Object.keys(params || {}).forEach(name => { result = result.split('{' + name + '}').join(String(params[name])); });
  return result;
}
// Lives in the glossary view so a finished batch's Undo survives leaving edit mode.
function useGlossaryImageBatch({ items, resourceKey, onGenerate, onRefine, beginTask, addToast, t }) {
  const idle = { running: false, stopping: false, finished: 0, total: 0, summary: '', undo: null };
  const [state, setState] = React.useState(idle);
  const controllerRef = React.useRef(null);
  const itemsRef = React.useRef(items);
  itemsRef.current = items;
  const handlersRef = React.useRef({});
  handlersRef.current = { onGenerate, onRefine, beginTask, addToast, t };
  React.useEffect(() => () => { if (controllerRef.current) controllerRef.current.abort(); controllerRef.current = null; }, []);
  React.useEffect(() => {
    if (controllerRef.current) controllerRef.current.abort();
    controllerRef.current = null;
    setState(idle);
  }, [resourceKey]);
  const locate = job => {
    const list = Array.isArray(itemsRef.current) ? itemsRef.current : [];
    if (!job.key.startsWith('index:')) return list.findIndex((item, i) => glossaryBatchKey(item, i) === job.key);
    return list[job.index] && list[job.index].term === job.term ? job.index : -1;
  };
  async function start(action, options = {}) {
    if (controllerRef.current) return;
    const h = handlersRef.current;
    const handler = action === 'edit' ? h.onRefine : h.onGenerate;
    if (typeof handler !== 'function') return;
    const instruction = String(options.instruction || '').trim();
    if (action === 'edit' && !instruction) return;
    const { jobs, skipped } = selectGlossaryBatchTerms(itemsRef.current, action, !!options.includeChosen);
    if (!jobs.length) { setState({ ...idle, summary: glossaryBatchText(h.t, 'glossary.batch_images.nothing', 'No words need this change.') }); return; }
    const snapshots = new Map(jobs.map(job => [job.key, glossaryImageSnapshot(itemsRef.current[job.index])]));
    const controller = new AbortController();
    controllerRef.current = controller;
    setState({ ...idle, running: true, total: jobs.length });
    const run = (job, signal) => {
      const index = locate(job);
      if (index < 0) return undefined;
      return action === 'edit'
        ? handler(index, instruction, { quiet: true, signal })
        : handler(index, itemsRef.current[index].term, { quiet: true, signal });
    };
    const result = await runGlossaryImageBatch(jobs, { run, signal: controller.signal,
      onProgress: progress => { if (controllerRef.current === controller) setState(previous => ({ ...previous, finished: progress.finished })); } });
    if (controllerRef.current !== controller) return;
    controllerRef.current = null;
    const tt = handlersRef.current.t;
    const names = result.failed.map(job => job.term).join(', ');
    let summary = result.authRejected
      ? glossaryBatchText(tt, 'glossary.batch_images.summary_auth', 'Stopped: the image service rejected the AI key. Check AI Backend Settings, then try again. {done} done, {stopped} left unchanged.', { done: result.done.length, stopped: result.notStarted.length + result.unchanged.length })
      : result.cancelled
      ? glossaryBatchText(tt, 'glossary.batch_images.summary_stopped', 'Stopped. {done} done, {failed} failed, {stopped} left unchanged.', { done: result.done.length, failed: result.failed.length, stopped: result.notStarted.length })
      : glossaryBatchText(tt, 'glossary.batch_images.summary', 'Images finished: {done} done, {failed} failed, {skipped} skipped.', { done: result.done.length, failed: result.failed.length, skipped: skipped.length + result.unchanged.length });
    if (names && !result.authRejected) summary += ' ' + glossaryBatchText(tt, 'glossary.batch_images.failed_words', 'Could not finish: {words}.', { words: names });
    const entries = result.done.map(job => ({ key: job.key, index: job.index, term: job.term, before: snapshots.get(job.key), after: job.value }));
    setState({ ...idle, summary, undo: entries.length ? entries : null });
    if (typeof handlersRef.current.addToast === 'function') handlersRef.current.addToast(summary, result.failed.length ? (result.done.length ? 'info' : 'error') : 'success');
  }
  function cancel() {
    if (!controllerRef.current) return;
    controllerRef.current.abort();
    setState(previous => ({ ...previous, stopping: true }));
  }
  // Same commit path as the per-term Undo; an image changed again since the batch is kept.
  function undo() {
    const entries = state.undo;
    const begin = handlersRef.current.beginTask;
    if (controllerRef.current || !entries || typeof begin !== 'function') return;
    let restored = 0, kept = 0;
    entries.forEach(entry => {
      const index = locate(entry);
      const item = index >= 0 ? itemsRef.current[index] : null;
      const task = item && item.image === entry.after ? begin(index) : null;
      if (!task) { kept++; return; }
      if (task.commit(() => entry.before)) restored++; else kept++;
      task.finish();
    });
    const tt = handlersRef.current.t;
    setState({ ...idle, summary: kept
      ? glossaryBatchText(tt, 'glossary.batch_images.undo_partial', 'Restored {count} images. {kept} changed since the batch and were kept.', { count: restored, kept })
      : glossaryBatchText(tt, 'glossary.batch_images.undo_done', 'Restored {count} images.', { count: restored }) });
  }
  return { ...state, start, cancel, undo };
}
function useGlossaryImageGenerationEnabled() {
  const read = () => !(typeof window !== 'undefined' && window.AlloImageGeneration && typeof window.AlloImageGeneration.isEnabled === 'function' && window.AlloImageGeneration.isEnabled() === false);
  const [enabled, setEnabled] = React.useState(read);
  React.useEffect(() => {
    const policy = typeof window !== 'undefined' ? window.AlloImageGeneration : null;
    setEnabled(read());
    return policy && typeof policy.subscribe === 'function' ? policy.subscribe(value => setEnabled(value !== false)) : undefined;
  }, []);
  return enabled;
}
function GlossaryBatchImagesPanel({ batch, items, styleLabel, t }) {
  const [open, setOpen] = React.useState(false);
  const [includeChosen, setIncludeChosen] = React.useState(false);
  const [instruction, setInstruction] = React.useState('');
  const [confirm, setConfirm] = React.useState(null);
  const confirmRef = React.useRef(null), openerRef = React.useRef(null);
  const panelId = React.useId(), statusId = React.useId(), noteId = React.useId();
  const text = (key, fallback, params) => glossaryBatchText(t, key, fallback, params);
  const imagesEnabled = useGlossaryImageGenerationEnabled();
  const aiDoor = glossaryAiDoor('images', t), editDoor = glossaryAiDoor('imageEdit', t);
  const blocked = _isGlossaryAiBlocked() || !!(aiDoor && aiDoor.disabled);
  const gated = !imagesEnabled || blocked;
  const editBlocked = !!(editDoor && editDoor.disabled);
  const fillCount = selectGlossaryBatchTerms(items, 'fill').jobs.length;
  const imageCount = selectGlossaryBatchTerms(items, 'edit', includeChosen).jobs.length;
  React.useEffect(() => { if (confirm) confirmRef.current?.focus(); }, [confirm]);
  React.useEffect(() => { if (gated) setConfirm(null); }, [gated]);
  const ask = (action, value) => { openerRef.current = document.activeElement; setConfirm({ action, instruction: value }); };
  const closeConfirm = () => { setConfirm(null); const opener = openerRef.current; if (opener && opener.isConnected && typeof opener.focus === 'function') opener.focus(); };
  const run = (action, value) => { setConfirm(null); batch.start(action, { includeChosen, instruction: value }); };
  const button = 'min-h-11 rounded-lg border border-indigo-300 bg-white px-3 py-2 text-sm font-bold text-indigo-900 hover:bg-indigo-50 focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed';
  const status = batch.running
    ? (batch.stopping ? text('glossary.batch_images.stopping', 'Stopping after the images in progress...') : text('glossary.batch_images.progress', 'Working on images: {done} of {total}', { done: batch.finished, total: batch.total }))
    : batch.summary;
  return <section data-glossary-batch-images className="mb-4 rounded-lg border border-indigo-200 bg-indigo-50/60 p-3 text-slate-800 print:hidden" aria-label={text('glossary.batch_images.toggle', 'Images for all words')}>
    <div className="flex flex-wrap items-center gap-2">
      <button type="button" data-help-key="glossary_batch_images" aria-expanded={open && !gated} aria-controls={panelId} disabled={gated} aria-describedby={gated ? noteId : undefined} onClick={() => setOpen(value => !value)} className={button + ' inline-flex items-center gap-2'}>
        <span aria-hidden="true">{open && !gated ? '▾' : '▸'}</span>{text('glossary.batch_images.toggle', 'Images for all words')}
      </button>
      {batch.running && <button type="button" data-glossary-batch-cancel onClick={batch.cancel} disabled={batch.stopping} className={button}>{text('common.cancel', 'Cancel')}</button>}
      {!batch.running && batch.undo && <button type="button" data-glossary-batch-undo onClick={batch.undo} className={button}>{text('glossary.batch_images.undo', 'Undo images for all words')}</button>}
    </div>
    <p id={statusId} role="status" aria-live="polite" data-glossary-batch-status className={status ? 'mt-2 text-sm text-slate-800' : 'sr-only'}>{status}</p>
    {gated && <div id={noteId} className="mt-2 text-sm text-slate-700">{!imagesEnabled
      ? text('glossary.batch_images.ai_off', 'AI image generation is off. You can still change each image one at a time.')
      : (typeof window.AlloAiSetupNotice === 'function' ? <window.AlloAiSetupNotice t={t} kind="images" /> : ((aiDoor && aiDoor.title) || text('glossary.batch_images.ai_blocked', 'AI image generation is unavailable right now.')))}</div>}
    {open && !gated && <div id={panelId} className="mt-3 space-y-3">
      <p className="text-xs text-slate-700">{text('glossary.batch_images.style_note', 'New and edited images use the current image style: {style}', { style: styleLabel || text('glossary.batch_images.default_style', 'app default') })}</p>
      <label className="flex min-h-11 items-center gap-2 text-sm font-semibold"><input type="checkbox" data-glossary-batch-include-chosen checked={includeChosen} disabled={batch.running} onChange={event => { setIncludeChosen(event.target.checked); setConfirm(null); }} className="h-5 w-5 accent-indigo-700" />{text('glossary.batch_images.include_chosen', 'Include images I uploaded or chose')}</label>
      <div className="flex flex-wrap gap-2">
        <button type="button" data-glossary-batch-action="fill" disabled={batch.running || !fillCount} onClick={() => run('fill')} className={button}>{text('glossary.batch_images.fill', 'Fill missing images ({count})', { count: fillCount })}</button>
        <button type="button" data-glossary-batch-action="regenerate" disabled={batch.running || !imageCount} onClick={() => ask('regenerate')} className={button}>{text('glossary.batch_images.regenerate', 'Regenerate AI images ({count})', { count: imageCount })}</button>
      </div>
      <fieldset className="min-w-0 rounded-lg border border-indigo-200 bg-white/70 p-2">
        <legend className="px-1 text-sm font-bold">{text('glossary.batch_images.edit_all', 'Edit all images ({count})', { count: imageCount })}</legend>
        <div className="flex flex-wrap items-end gap-2">
          <button type="button" data-glossary-batch-action="remove-words" disabled={batch.running || !imageCount || editBlocked} onClick={() => ask('edit', GLOSSARY_REMOVE_WORDS_INSTRUCTION)} className={button}>{text('glossary.batch_images.remove_words', 'Remove words')}</button>
          <label className="min-w-0 flex-1 text-sm font-semibold">{text('glossary.batch_images.custom_label', 'Or describe one change for every image')}<input type="text" data-glossary-batch-instruction value={instruction} disabled={batch.running || editBlocked} onChange={event => setInstruction(event.target.value)} className="mt-1 min-h-11 w-full min-w-0 rounded border border-slate-400 bg-white px-2 text-sm text-slate-800 focus-visible:ring-2 focus-visible:ring-indigo-600" /></label>
          <button type="button" data-glossary-batch-action="edit" disabled={batch.running || !imageCount || editBlocked || !instruction.trim()} onClick={() => ask('edit', instruction.trim())} className={button}>{text('glossary.batch_images.apply_edit', 'Apply to all images')}</button>
        </div>
      </fieldset>
      {confirm && <div role="group" data-glossary-batch-confirm aria-label={text('glossary.batch_images.confirm_label', 'Confirm images for all words')} className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-amber-900">
        <p className="text-sm">{confirm.action === 'regenerate'
          ? text('glossary.batch_images.confirm_regenerate', 'Replace {count} images with new AI images in the current style? You can undo this afterwards.', { count: imageCount })
          : text('glossary.batch_images.confirm_edit', 'Apply “{instruction}” to {count} images? You can undo this afterwards.', { instruction: confirm.instruction, count: imageCount })}</p>
        <div className="mt-2 flex flex-wrap gap-2">
          <button ref={confirmRef} type="button" data-glossary-batch-confirm-yes onClick={() => run(confirm.action, confirm.instruction)} className={button}>{confirm.action === 'regenerate' ? text('glossary.batch_images.confirm_regenerate_yes', 'Replace images') : text('glossary.batch_images.confirm_edit_yes', 'Apply edit')}</button>
          <button type="button" onClick={closeConfirm} className={button}>{text('common.cancel', 'Cancel')}</button>
        </div>
      </div>}
    </div>}
  </section>;
}
if (typeof window !== 'undefined') {
  window.AlloModules = window.AlloModules || {};
  window.AlloModules.GlossaryImageBatch = Object.freeze({ select: selectGlossaryBatchTerms, run: runGlossaryImageBatch, isRateLimitError: isGlossaryRateLimitError, isAuthError: isGlossaryAuthError, removeWordsInstruction: GLOSSARY_REMOVE_WORDS_INSTRUCTION });
}
