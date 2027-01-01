/**
 * AlloFlow View - Glossary Renderer
 *
 * Extracted from AlloFlowANTI.txt activeView==='glossary' block.
 * Source range (pre-extraction): lines 29412-31037 (~1626 lines).
 * Renders the glossary view: term cards, multi-language toggles,
 * flashcard launchers, mini-games (memory/crossword/bingo/scramble/
 * syntax), audio downloads, export buttons, health checks, etymology
 * panels, and edit-mode controls. ErrorBoundary + game components
 * passed in as props.
 */
(function() {
  'use strict';
  if (window.AlloModules && window.AlloModules.GlossaryView) {
    console.log('[CDN] ViewGlossaryModule already loaded, skipping');
    return;
  }
  var React = window.React;
  if (!React) { console.error('[ViewGlossaryModule] React not found on window'); return; }
  var Fragment = React.Fragment;

  function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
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
    if (qr === true || qr && typeof qr === 'object' && (qr.active === true || qr.allowExternalSearch === false || qr.aiEnabled === false || qr.aiPolicy === 'off')) return true;
    const mp = window.ALLOFLOW_MANAGED_AI_POLICY;
    if (mp && typeof mp === 'object' && (mp.enabled === false || mp.allowExternalSearch === false || mp.version === 1 && mp.allowExternalSearch !== true)) return true;
    return false;
  } catch (_) {
    return true;
  }
}
function _isGlossaryAiBlocked(fn) {
  try {
    if (typeof window === 'undefined') return false;
    const qr = window.__alloQrStudentMode;
    const qrBlocked = qr === true || qr && typeof qr === 'object' && !(qr.allowAi === true && qr.aiDisabled !== true && qr.aiPolicy === 'student-byok');
    if (window.__alloStudentAiDisabled === true || window.__alloAiSecretsLocked === true || qrBlocked || window.__alloOfflineOnly === true || window._alloQrBlocked === true || window.hideStudentAiFeatures === true) return true;
    if (fn && fn._alloQrBlocked === true) return true;
    const mp = window.ALLOFLOW_MANAGED_AI_POLICY;
    if (mp != null) {
      // Managed AI v1 prohibits all non-text AI (including image generation/editing) as well as disabled/empty policies.
      return true;
    }
    const sp = window.StudentPolicy || window.AlloModules && window.AlloModules.StudentPolicy;
    if (sp && (sp.disabled === true || sp.allowAi === false || sp.aiEnabled === false || sp.aiDisabled === true || typeof sp.isAiDisabled === 'function' && sp.isAiDisabled() || typeof sp.isAiBlocked === 'function' && sp.isAiBlocked() || typeof sp.isAiAllowed === 'function' && !sp.isAiAllowed('images'))) return true;
    if (typeof window.__alloAiUsable === 'function' && !window.__alloAiUsable('images', fn)) return true;
    return false;
  } catch (_) {
    return true;
  }
}
function glossaryAiDoor(kind, t) {
  try {
    const door = typeof window.__alloAiSetupDoorway === 'function' ? window.__alloAiSetupDoorway(kind, t) : null;
    if (door) return door;
  } catch (_) {}
  if (_isGlossaryAiBlocked()) {
    return {
      disabled: true,
      title: 'AI image generation is unavailable right now.'
    };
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
  if (!file || !(GLOSSARY_IMAGE_TYPES.test(file.type) || allowSvg && file.type === 'image/svg+xml')) return Promise.reject(new Error('Choose a PNG, JPEG, GIF, WebP, or AVIF image.'));
  if (!file.size || file.size > 10 * 1024 * 1024) return Promise.reject(new Error('Choose an image smaller than 10 MB.'));
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    const aborted = () => {
      reader.abort();
      finish(new Error('Image replacement canceled.'));
    };
    const finish = (error, value) => {
      if (signal) signal.removeEventListener('abort', aborted);
      if (error) reject(error);else resolve(value);
    };
    reader.onload = () => typeof reader.result === 'string' && reader.result.startsWith('data:image/') ? finish(null, reader.result) : finish(new Error('The image could not be read. Try another file.'));
    reader.onerror = () => finish(new Error('The image could not be read. Try another file.'));
    if (signal?.aborted) {
      aborted();
      return;
    }
    if (signal) signal.addEventListener('abort', aborted, {
      once: true
    });
    try {
      reader.readAsDataURL(file);
    } catch (_) {
      finish(new Error('The image could not be read. Try another file.'));
    }
  });
}
async function searchGlossaryMulberry(query, signal) {
  const q = String(query || '').trim();
  if (!q) return [];
  if (_isGlossaryExternalSearchBlocked()) {
    throw new Error('Online Mulberry symbol search is disabled by your offline or school session policy.');
  }
  // The glossary's primary term column is English, independent of UI language.
  const response = await fetch('https://globalsymbols.com/api/v1/labels/search?query=' + encodeURIComponent(q) + '&symbolset=mulberry&language=eng&language_iso_format=639-3&limit=30', {
    signal,
    credentials: 'omit',
    referrerPolicy: 'no-referrer'
  });
  if (!response.ok) throw new Error('Mulberry search is unavailable. Please try again.');
  const rows = await response.json();
  if (!Array.isArray(rows)) throw new Error('Mulberry search returned an unexpected response.');
  const seen = new Set();
  return rows.flatMap(row => {
    const url = row?.picto?.image_url;
    if (!_isSafeGlossaryMulberryUrl(url) || seen.has(url)) return [];
    seen.add(url);
    return [{
      id: row.picto.id || row.id || url,
      label: String(row.text || q),
      url
    }];
  }).slice(0, 30);
}
async function prepareGlossaryMulberry(result, signal) {
  if (_isGlossaryExternalSearchBlocked()) {
    throw new Error('Online Mulberry symbol download is disabled by your offline or school session policy.');
  }
  if (!_isSafeGlossaryMulberryUrl(result?.url)) throw new Error('This symbol has no usable image.');
  const response = await fetch(result.url, {
    signal,
    credentials: 'omit',
    referrerPolicy: 'no-referrer'
  });
  if (!response.ok) throw new Error('The symbol could not be downloaded. Please try again.');
  if (response.url && !_isSafeGlossaryMulberryUrl(response.url)) throw new Error('The symbol redirected to an unsupported address.');
  const declaredLen = Number(response.headers?.get?.('content-length') || 0);
  if (Number.isFinite(declaredLen) && declaredLen > 10 * 1024 * 1024) throw new Error('The symbol image exceeds the 10 MB limit.');
  const source = await readGlossaryImageFile(await response.blob(), signal, true);
  // Rasterize SVGs for the same image editing/export paths as uploaded pictures.
  // Credit travels inside the image, including exports that copy only image bytes.
  const image = await new Promise((resolve, reject) => {
    const img = new Image();
    const stop = () => {
      img.src = '';
      cleanup();
      reject(new Error('Image replacement canceled.'));
    };
    const cleanup = () => {
      if (signal) signal.removeEventListener('abort', stop);
    };
    img.onload = () => {
      cleanup();
      resolve(img);
    };
    img.onerror = () => {
      cleanup();
      reject(new Error('The symbol image could not be opened.'));
    };
    if (signal?.aborted) {
      stop();
      return;
    }
    if (signal) signal.addEventListener('abort', stop, {
      once: true
    });
    img.src = source;
  });
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  canvas.width = 640;
  canvas.height = 688;
  const ctx = canvas.getContext('2d');
  if (!ctx || !image.naturalWidth || !image.naturalHeight) throw new Error('The symbol image could not be opened.');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, 640, 688);
  const scale = Math.min(608 / image.naturalWidth, 608 / image.naturalHeight);
  const width = image.naturalWidth * scale,
    height = image.naturalHeight * scale;
  ctx.drawImage(image, (640 - width) / 2, (640 - height) / 2, width, height);
  ctx.fillStyle = '#334155';
  ctx.font = '12px sans-serif';
  ctx.textAlign = 'center';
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
    try {
      await window.__alloEnsureWordPictures();
    } catch (_) {}
  }
  const loadScript = (src, attr) => new Promise(resolve => {
    if (document.querySelector('script[' + attr + '="1"]')) {
      resolve(true);
      return;
    }
    const sc = document.createElement('script');
    sc.src = src;
    sc.async = true;
    sc.setAttribute(attr, '1');
    sc.onload = () => resolve(true);
    sc.onerror = () => resolve(false);
    (document.head || document.documentElement).appendChild(sc);
  });
  const pending = [];
  if (!(window.AlloModules && window.AlloModules.WordSoundsSymbols)) pending.push(loadScript('word_sounds_symbols_en.js', 'data-allo-word-symbols'));
  if (!(window.AlloReadingSymbolsExt || window.AlloModules && window.AlloModules.ReadingSymbolsExt)) pending.push(loadScript('reading_symbols_ext_en.js', 'data-allo-reading-symbols-ext'));
  if (!(window.AlloWordPictureSemantic || window.AlloModules && window.AlloModules.WordPictureSemantic)) pending.push(loadScript('word_picture_semantic_en.js', 'data-allo-word-semantic'));
  if (!(window.AlloWordPictureMatcher || window.AlloModules && window.AlloModules.WordPictureMatcher)) pending.push(loadScript('word_picture_matcher.js', 'data-allo-word-matcher'));
  if (pending.length) await Promise.all(pending);
  const sym = window.AlloModules && window.AlloModules.WordSoundsSymbols || window.AlloWordSoundsSymbols || null;
  const ext = window.AlloReadingSymbolsExt || window.AlloModules && window.AlloModules.ReadingSymbolsExt || null;
  const fetchShards = async bank => {
    if (!bank || !Array.isArray(bank.shards) || typeof bank.ready === 'function' && bank.ready() || typeof fetch !== 'function') return;
    await Promise.all(bank.shards.map(async sh => {
      const ac = typeof AbortController === 'function' ? new AbortController() : null;
      const tid = ac ? setTimeout(() => {
        try {
          ac.abort();
        } catch (_) {}
      }, 15000) : null;
      try {
        const r = ac ? await fetch(sh.url, {
          signal: ac.signal
        }) : await fetch(sh.url);
        const data = r && r.ok ? await r.json() : null;
        if (data) bank.add(data);
      } catch (_) {} finally {
        if (tid) clearTimeout(tid);
      }
    }));
  };
  await Promise.all([fetchShards(sym), ext && typeof ext.load === 'function' ? ext.load().catch(() => {}) : fetchShards(ext)]);
  return window.AlloWordPictureMatcher || window.AlloModules && window.AlloModules.WordPictureMatcher || null;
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
    const stop = () => {
      img.src = '';
      cleanup();
      reject(new Error('Image replacement canceled.'));
    };
    const cleanup = () => {
      if (signal) signal.removeEventListener('abort', stop);
    };
    img.onload = () => {
      cleanup();
      resolve(img);
    };
    img.onerror = () => {
      cleanup();
      reject(new Error('The offline picture could not be opened.'));
    };
    if (signal?.aborted) {
      stop();
      return;
    }
    if (signal) signal.addEventListener('abort', stop, {
      once: true
    });
    img.src = source;
  });
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  canvas.width = 640;
  canvas.height = 688;
  const ctx = canvas.getContext('2d');
  if (!ctx || !image.naturalWidth || !image.naturalHeight) throw new Error('The offline picture could not be opened.');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, 640, 688);
  const scale = Math.min(608 / image.naturalWidth, 608 / image.naturalHeight);
  const width = image.naturalWidth * scale,
    height = image.naturalHeight * scale;
  ctx.drawImage(image, (640 - width) / 2, (640 - height) / 2, width, height);
  const isDiagram = hit?.set === 'diagram';
  const isOpenMoji = hit?.set === 'openmoji';
  const lines = isDiagram ? ['AlloFlow K-12 Curriculum Diagram (Offline)', 'alloflow.org | Included for offline classroom use'] : isOpenMoji ? ['OpenMoji | CC BY-SA 4.0 | Converted to PNG', 'openmoji.org | creativecommons.org/licenses/by-sa/4.0/'] : ['Mulberry Symbols by Steve Lee | CC BY-SA 4.0 | Converted to PNG', 'globalsymbols.com/symbolsets/mulberry | creativecommons.org/licenses/by-sa/4.0/'];
  ctx.fillStyle = '#334155';
  ctx.font = '12px sans-serif';
  ctx.textAlign = 'center';
  lines.forEach((ln, idx) => ctx.fillText(ln, 320, 654 + idx * 17, 624));
  const png = canvas.toDataURL('image/png');
  _setGlossaryCreditBand(png, 688 - 640);
  return png;
}
function offlineGlossaryAttribution(hit) {
  if (hit?.set === 'diagram') return {
    set: 'AlloFlow Curriculum Diagrams',
    author: 'AlloFlow',
    license: 'AGPL-3.0',
    label: hit.label || hit.word || ''
  };
  if (hit?.set === 'openmoji') return {
    set: 'OpenMoji',
    author: 'OpenMoji',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    url: 'https://openmoji.org/',
    label: hit.label || hit.word || ''
  };
  return {
    set: 'Mulberry Symbols',
    author: 'Steve Lee',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    via: 'Offline Bundle',
    label: hit.label || hit.word || ''
  };
}
// The same offline pictures for glossaries made without AI (generate_dispatcher attachOfflineGlossaryPictures):
// ensure() -> matcher (matchWord), prepare(hit, signal) -> PNG data URL with its credit band, attribution(hit).
if (typeof window !== 'undefined') {
  window.AlloModules = window.AlloModules || {};
  window.AlloModules.GlossaryOfflinePictures = Object.freeze({
    ensure: ensureOfflineGlossaryPictureAssets,
    prepare: prepareOfflineGlossarySymbol,
    attribution: offlineGlossaryAttribution,
    creditBand: 688 - 640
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
    const stop = () => {
      img.src = '';
      cleanup();
      reject(new Error('Image replacement canceled.'));
    };
    const cleanup = () => {
      if (signal) signal.removeEventListener('abort', stop);
    };
    img.onload = () => {
      cleanup();
      resolve(img);
    };
    img.onerror = () => {
      cleanup();
      reject(new Error('The photo could not be opened.'));
    };
    if (signal?.aborted) {
      stop();
      return;
    }
    if (signal) signal.addEventListener('abort', stop, {
      once: true
    });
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
  canvas.width = width;
  canvas.height = height + (credit.length ? 10 + credit.length * 17 : 0);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(image, 0, 0, width, height);
  ctx.fillStyle = '#334155';
  ctx.font = '13px sans-serif';
  ctx.textAlign = 'center';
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
  return Object.assign({
    image,
    imageAlt: '',
    imageAltHash: '',
    imageAltSource: '',
    imageDecorative: false,
    imageSource: attribution ? 'mulberry' : 'author-upload',
    imageAttribution: attribution,
    imageCreditBand: 0
  }, extra || {});
}
// Capture only image fields: Undo must not roll back term/definition edits.
function glossaryImageSnapshot(item) {
  const snapshot = {};
  ['image', 'imageAlt', 'imageAltHash', 'imageAltSource', 'imageDecorative', 'imageSource', 'imageAttribution', 'imageCreditBand'].forEach(key => {
    snapshot[key] = item[key] ?? (key === 'imageDecorative' ? false : key === 'imageAttribution' ? null : '');
  });
  return snapshot;
}
function glossaryImageDescriptionHash(image) {
  image = typeof image === 'string' ? image : '';
  let h = 0x811c9dc5;
  const mix = c => {
    h ^= c;
    h = Math.imul(h, 0x01000193) >>> 0;
  };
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
  const first = controls[0],
    last = controls[controls.length - 1];
  if (!first) {
    event.preventDefault();
    dialog.focus();
    return;
  }
  const active = document.activeElement;
  if (!dialog.contains(active)) {
    event.preventDefault();
    (event.shiftKey ? last : first).focus();
    return;
  }
  if (event.shiftKey && (active === first || active === dialog)) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && (active === last || active === dialog)) {
    event.preventDefault();
    first.focus();
  }
}
// A failed preview must be visible and retryable before choosing a symbol.
function GlossaryMulberryResult({
  result,
  term,
  working,
  buttonClass,
  onChoose,
  text = (key, fallback) => fallback
}) {
  const [preview, setPreview] = React.useState('loading');
  const [attempt, setAttempt] = React.useState(0);
  const chooseRef = React.useRef(null),
    retryRef = React.useRef(null);
  React.useEffect(() => {
    if (!attempt) return;
    if (preview === 'ready') chooseRef.current?.focus();else if (preview === 'error') retryRef.current?.focus();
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
  return /*#__PURE__*/React.createElement("div", {
    className: "min-w-0 rounded-lg border border-slate-300 bg-white p-2"
  }, /*#__PURE__*/React.createElement("button", {
    ref: chooseRef,
    type: "button",
    disabled: working || preview !== 'ready',
    onClick: () => onChoose(previewUrl),
    className: buttonClass + ' w-full',
    "aria-label": text('glossary.images.use_symbol_aria', 'Use {symbol} for {term}').replace('{symbol}', result.label).replace('{term}', term)
  }, /*#__PURE__*/React.createElement("img", {
    key: attempt,
    src: previewUrl,
    alt: "",
    onLoad: () => setPreview('ready'),
    onError: () => setPreview('error'),
    className: preview === 'error' ? 'hidden' : 'h-24 w-full object-contain bg-white',
    loading: "lazy"
  }), preview === 'error' && /*#__PURE__*/React.createElement("span", {
    className: "flex min-h-24 items-center justify-center text-xs text-slate-700"
  }, text('glossary.images.preview_unavailable', 'Preview unavailable')), /*#__PURE__*/React.createElement("span", {
    className: "block break-words"
  }, result.label)), preview !== 'ready' && (preview === 'error' || attempt > 0) && /*#__PURE__*/React.createElement("button", {
    ref: retryRef,
    type: "button",
    className: buttonClass + ' mt-2 w-full',
    disabled: working || preview === 'loading',
    "aria-label": text('glossary.images.retry_preview_aria', 'Retry preview for {symbol}').replace('{symbol}', result.label),
    onClick: () => {
      setPreview('loading');
      setAttempt(value => value + 1);
    }
  }, preview === 'loading' ? text('glossary.images.retrying_preview', 'Retrying preview...') : text('glossary.images.retry_preview', 'Retry preview')));
}
function GlossaryImageControls({
  item,
  index,
  canEdit,
  beginTask,
  onGenerate,
  generating = false,
  t
}) {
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
  const text = (key, fallback) => {
    const value = typeof t === 'function' ? t(key) : '';
    return value && value !== key ? value : fallback;
  };
  React.useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      searchRef.current?.abort();
      pendingRef.current?.cancel();
      generationRef.current = null;
    };
  }, []);
  React.useEffect(() => {
    setDescription(glossaryCurrentDescription(item));
    if (focusDescriptionRef.current) {
      focusDescriptionRef.current = false;
      descriptionRef.current?.focus();
    }
  }, [item.image, item.imageAlt, item.imageAltHash, item.imageDecorative]);
  React.useEffect(() => {
    if (!canEdit) closeDialog(false);
  }, [canEdit]);
  React.useEffect(() => {
    const dialog = dialogRef.current;
    if (!open || !dialog) return;
    previousFocusRef.current = document.activeElement;
    const stack = window.__alloFocusTrapStack = window.__alloFocusTrapStack || [];
    const trap = {
      root: dialog
    };
    trapRef.current = trap;
    stack.push(trap);
    const scrollLock = window.__alloScrollLockState = window.__alloScrollLockState || {
      count: 0,
      prev: ''
    };
    if (scrollLock.count === 0 && document.body) {
      scrollLock.prev = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
    }
    scrollLock.count += 1;
    // Native top-layer dialogs escape the table's overflow and make the app inert.
    if (typeof dialog.showModal === 'function') {
      if (!dialog.open) dialog.showModal();
    } else dialog.setAttribute('open', '');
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
  React.useEffect(() => {
    if (open && (mode === 'mulberry' || mode === 'offline')) searchInputRef.current?.focus();
  }, [open, mode]);
  function stopSearch() {
    searchRef.current?.abort();
    searchRef.current = null;
    setSearching(false);
  }
  function closeDialog(restoreFocus = true) {
    stopSearch();
    pendingRef.current?.cancel();
    pendingRef.current = null;
    if (!generationRef.current) setBusy(false);
    if (dialogRef.current?.open && typeof dialogRef.current.close === 'function') dialogRef.current.close();
    setOpen(false);
    setMode('choices');
    if (restoreFocus) {
      const target = openerRef.current && openerRef.current.isConnected ? openerRef.current : previousFocusRef.current && previousFocusRef.current.isConnected ? previousFocusRef.current : null;
      if (target && typeof target.focus === 'function') target.focus();
    }
  }
  function openDialog() {
    setMode('choices');
    setError('');
    setStatus('');
    setOpen(true);
  }
  async function searchOffline(value = query) {
    const q = String(value || '').trim();
    if (!q) return;
    stopSearch();
    const controller = new AbortController();
    searchRef.current = controller;
    setSearching(true);
    setError('');
    setStatus('');
    setOfflineResults([]);
    try {
      const matcher = await ensureOfflineGlossaryPictureAssets();
      if (!mountedRef.current || searchRef.current !== controller) return;
      if (!matcher || typeof matcher.searchSymbols !== 'function') {
        setError(text('glossary.images.offline_unavailable', 'Offline symbols and diagrams are not loaded yet.'));
        return;
      }
      const hits = await matcher.searchSymbols(q, {
        preferDiagrams: true,
        limit: 24,
        definition: item.def || ''
      });
      if (!mountedRef.current || searchRef.current !== controller) return;
      const list = Array.isArray(hits) ? hits.filter(h => h && typeof h.svg === 'string' && h.svg.trim()) : [];
      setOfflineResults(list);
      setStatus(list.length ? text('glossary.images.offline_found', '{count} offline pictures or diagrams found.').replace('{count}', list.length) : text('glossary.images.no_symbols', 'No symbols found. Try a simpler word.'));
    } catch (_) {
      if (mountedRef.current && searchRef.current === controller) setError(text('glossary.images.offline_unavailable', 'Offline symbols and diagrams could not be loaded.'));
    } finally {
      if (mountedRef.current && searchRef.current === controller) {
        searchRef.current = null;
        setSearching(false);
      }
    }
  }
  function openOfflineSymbols() {
    setMode('offline');
    setQuery(item.term || '');
    searchOffline(item.term);
  }
  async function search(value = query) {
    const q = String(value || '').trim();
    if (!q) return;
    stopSearch();
    const controller = new AbortController();
    searchRef.current = controller;
    setSearching(true);
    setError('');
    setStatus('');
    setResults([]);
    const timeout = setTimeout(() => controller.abort(), 15000);
    try {
      const found = await searchGlossaryMulberry(q, controller.signal);
      if (!mountedRef.current || searchRef.current !== controller) return;
      setResults(found);
      setStatus(found.length ? text('glossary.images.symbols_found', '{count} symbols found. Choose an image that fits the definition.').replace('{count}', found.length) : text('glossary.images.no_symbols', 'No symbols found. Try a simpler word.'));
    } catch (_) {
      if (mountedRef.current && searchRef.current === controller) setError(text('glossary.images.mulberry_unavailable', 'Mulberry search is unavailable. Check your connection and try again.'));
    } finally {
      clearTimeout(timeout);
      if (mountedRef.current && searchRef.current === controller) {
        searchRef.current = null;
        setSearching(false);
      }
    }
  }
  function openMulberry() {
    setMode('mulberry');
    setQuery(item.term || '');
    search(item.term);
  }
  function recordReplacement(before, image) {
    setUndo({
      before,
      afterImage: image
    });
    setDescription('');
    setMode('choices');
    stopSearch();
    setStatus(text('glossary.images.updated', 'Image updated. You can add a description or undo this change.'));
    focusDescriptionRef.current = true;
  }
  async function replace(load, attribution, extraFor) {
    if (!canEdit || typeof beginTask !== 'function' || working) return;
    const before = glossaryImageSnapshot(item);
    const task = beginTask(index);
    if (!task) return;
    pendingRef.current = task;
    setBusy(true);
    setError('');
    setStatus('');
    let timedOut = false;
    const timeout = setTimeout(() => {
      timedOut = true;
      task.cancel();
    }, 20000);
    try {
      const image = await load(task.signal);
      if (!task.isCurrent()) {
        if (mountedRef.current && task.isOwner()) setError(text('glossary.images.term_changed_loading', 'The term changed while the image loaded. Please try again.'));
        return;
      }
      const bandKey = glossaryImageDescriptionHash(image);
      const creditBand = glossaryCreditBands.get(bandKey) || 0;
      glossaryCreditBands.delete(bandKey);
      const saved = task.commit(() => glossaryImageReplacement(image, attribution, Object.assign({
        imageCreditBand: creditBand
      }, typeof extraFor === 'function' ? extraFor(image) : null)));
      if (mountedRef.current) {
        if (saved) recordReplacement(before, image);else setError(text('glossary.images.term_changed_loading', 'The term changed while the image loaded. Please try again.'));
      }
    } catch (err) {
      if (mountedRef.current && pendingRef.current === task && (task.isOwner() || timedOut)) setError(timedOut ? text('glossary.images.load_timeout', 'The image took too long to load. Please try again.') : err.message || text('glossary.images.load_failed', 'The image could not be loaded.'));
    } finally {
      clearTimeout(timeout);
      task.finish();
      if (pendingRef.current === task) {
        pendingRef.current = null;
        if (mountedRef.current) setBusy(false);
      }
    }
  }
  async function generate() {
    if (!onGenerate || working || aiDoor?.disabled || _isGlossaryAiBlocked()) return;
    const before = glossaryImageSnapshot(item),
      token = {};
    generationRef.current = token;
    stopSearch();
    setBusy(true);
    setError('');
    setStatus('');
    try {
      const image = await onGenerate(index, item.term);
      if (!mountedRef.current || generationRef.current !== token) return;
      if (typeof image === 'string' && image) recordReplacement(before, image);else setError(text('glossary.images.not_changed', 'The image was not changed. You can try again or choose another source.'));
    } catch (_) {
      if (mountedRef.current && generationRef.current === token) setError(text('glossary.images.generate_failed', 'The image could not be generated. Please try again.'));
    } finally {
      if (generationRef.current === token) {
        generationRef.current = null;
        if (mountedRef.current) setBusy(false);
      }
    }
  }
  function undoReplacement() {
    if (!canUndo || working || !beginTask) return;
    const task = beginTask(index);
    if (!task) return;
    const saved = task.commit(() => undo.before);
    task.finish();
    if (saved) {
      setUndo(null);
      setError('');
      setStatus(text('glossary.images.previous_restored', 'Previous image restored.'));
      setDescription(glossaryCurrentDescription(undo.before));
    } else setError(text('glossary.images.term_changed_reopen', 'The term changed. Reopen the image picker to try again.'));
  }
  function saveDescription() {
    if (!item.image || working || !beginTask) return;
    const task = beginTask(index);
    if (!task) return;
    const saved = task.commit(() => ({
      imageAlt: description.trim(),
      imageAltHash: glossaryImageDescriptionHash(item.image),
      imageAltSource: 'author',
      imageDecorative: false
    }));
    task.finish();
    if (saved) {
      setError('');
      setStatus(text('glossary.images.description_saved', 'Image description saved.'));
    } else setError(text('glossary.images.image_changed_reopen', 'The image changed. Reopen the image picker before describing it.'));
  }
  function upload(event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (!GLOSSARY_IMAGE_TYPES.test(file.type)) {
      setError(text('glossary.images.type_invalid', 'Choose a PNG, JPEG, GIF, WebP, or AVIF image.'));
      return;
    }
    if (!file.size || file.size > 10 * 1024 * 1024) {
      setError(text('glossary.images.too_large', 'Choose an image smaller than 10 MB.'));
      return;
    }
    replace(signal => readGlossaryImageFile(file, signal), null);
  }
  if (!canEdit) return null;
  const buttonClass = 'min-h-11 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 focus-visible:ring-2 focus-visible:ring-indigo-600 disabled:opacity-50';
  const feedback = /*#__PURE__*/React.createElement(React.Fragment, null, working && /*#__PURE__*/React.createElement("p", {
    role: "status",
    className: "text-sm text-slate-700"
  }, text('glossary.images.loading', 'Loading image...')), status && /*#__PURE__*/React.createElement("p", {
    role: "status",
    className: "text-sm text-slate-700"
  }, status), error && /*#__PURE__*/React.createElement("p", {
    role: "alert",
    className: "text-sm text-red-700"
  }, error));
  return /*#__PURE__*/React.createElement("div", {
    className: "mt-2 space-y-2 print:hidden",
    "data-glossary-image-controls": "true"
  }, /*#__PURE__*/React.createElement("input", {
    ref: inputRef,
    type: "file",
    accept: "image/png,image/jpeg,image/gif,image/webp,image/avif",
    className: "hidden",
    "aria-label": text('glossary.images.upload_aria', 'Upload image for {term}').replace('{term}', item.term),
    onChange: upload
  }), /*#__PURE__*/React.createElement("div", {
    className: "flex flex-wrap justify-start gap-2"
  }, /*#__PURE__*/React.createElement("button", {
    ref: openerRef,
    type: "button",
    className: buttonClass,
    disabled: !beginTask,
    "aria-haspopup": "dialog",
    "aria-label": text('glossary.images.change_aria', 'Change image for {term}').replace('{term}', item.term),
    onClick: openDialog
  }, text('glossary.images.change', 'Change image')), canUndo && !open && /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: buttonClass,
    disabled: working,
    onClick: undoReplacement
  }, text('common.undo', 'Undo'))), !open && feedback, !open && item.image && descriptionDirty && /*#__PURE__*/React.createElement("p", {
    className: "text-xs text-slate-600"
  }, text('glossary.images.unsaved_description', 'Unsaved image description draft')), open && /*#__PURE__*/React.createElement("dialog", {
    ref: dialogRef,
    "data-glossary-image-dialog": "true",
    tabIndex: -1,
    "aria-modal": "true",
    "aria-labelledby": dialogTitleId,
    onCancel: event => {
      event.preventDefault();
      closeDialog();
    },
    onKeyDown: event => {
      const stack = window.__alloFocusTrapStack;
      if (Array.isArray(stack) && stack.length > 0 && trapRef.current && stack[stack.length - 1] !== trapRef.current) return;
      if (event.nativeEvent?.isComposing || event.isComposing || event.keyCode === 229) return;
      if (event.key === 'Tab') {
        containGlossaryImageDialogFocus(event, dialogRef.current);
        return;
      }
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        closeDialog();
      }
    },
    className: "allo-docsuite fixed inset-0 m-auto max-w-none rounded-xl border border-slate-300 bg-white p-4 text-left text-slate-800 shadow-2xl backdrop:bg-slate-900/60",
    style: {
      width: 'min(40rem, calc(100vw - 2rem))',
      maxHeight: 'calc(100dvh - 2rem)',
      overflowY: 'auto'
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex items-start justify-between gap-3"
  }, /*#__PURE__*/React.createElement("h2", {
    id: dialogTitleId,
    className: "min-w-0 break-words text-lg font-bold"
  }, text('glossary.images.change', 'Change image'), ": ", item.term), /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: buttonClass + ' shrink-0',
    onClick: () => closeDialog()
  }, text('common.close', 'Close'))), /*#__PURE__*/React.createElement("p", {
    className: "mt-2 break-words text-sm text-slate-600"
  }, item.def), /*#__PURE__*/React.createElement("div", {
    className: "my-4 flex flex-wrap gap-2"
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: buttonClass,
    disabled: working || !beginTask,
    "aria-describedby": uploadHelpId,
    onClick: () => inputRef.current?.click()
  }, text('glossary.images.upload', 'Upload image')), /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: buttonClass,
    disabled: working || !beginTask,
    "aria-pressed": mode === 'offline',
    onClick: openOfflineSymbols
  }, text('glossary.images.offline', 'Offline symbols & diagrams')), /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: buttonClass,
    disabled: working || !beginTask,
    "aria-pressed": mode === 'mulberry',
    onClick: openMulberry
  }, text('glossary.images.mulberry', 'Find Mulberry symbol')), /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: buttonClass,
    disabled: working || !beginTask,
    "aria-pressed": mode === 'photos',
    onClick: () => {
      stopSearch();
      setError('');
      setStatus('');
      setMode('photos');
    }
  }, text('glossary.images.photo', 'Find photo')), /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: buttonClass,
    disabled: working || !onGenerate || !!aiDoor?.disabled,
    title: aiDoor?.title || undefined,
    onClick: generate
  }, text('glossary.images.generate', 'Generate image')), aiDoor?.disabled && typeof window.AlloAiSetupNotice === 'function' && /*#__PURE__*/React.createElement(window.AlloAiSetupNotice, {
    t: t,
    kind: "images"
  })), /*#__PURE__*/React.createElement("p", {
    id: uploadHelpId,
    className: "mb-4 text-xs text-slate-600"
  }, text('glossary.images.upload_help', 'Upload PNG, JPEG, GIF, WebP, or AVIF images, up to 10 MB.')), mode === 'offline' ? /*#__PURE__*/React.createElement("section", {
    "aria-label": text('glossary.images.offline_section_aria', 'Offline symbols and diagrams for {term}').replace('{term}', item.term)
  }, /*#__PURE__*/React.createElement("form", {
    onSubmit: event => {
      event.preventDefault();
      searchOffline();
    },
    className: "flex flex-wrap items-end gap-2"
  }, /*#__PURE__*/React.createElement("label", {
    className: "min-w-0 flex-1 text-sm font-semibold"
  }, text('glossary.images.offline_search_label', 'Search offline symbols & K-12 diagrams'), /*#__PURE__*/React.createElement("input", {
    ref: searchInputRef,
    type: "search",
    value: query,
    onChange: event => {
      stopSearch();
      setQuery(event.target.value);
      setOfflineResults([]);
      setStatus('');
      setError('');
    },
    onKeyDown: event => {
      if (event.isComposing || event.nativeEvent?.isComposing || event.keyCode === 229 || event.ctrlKey || event.metaKey || event.altKey) return;
      if (event.key === 'Escape' && query) {
        event.preventDefault();
        event.stopPropagation();
        if (event.nativeEvent && typeof event.nativeEvent.stopPropagation === 'function') event.nativeEvent.stopPropagation();
        stopSearch();
        setQuery('');
        setOfflineResults([]);
        setStatus('');
        setError('');
      }
    },
    className: "mt-1 min-h-11 w-full min-w-0 rounded border border-slate-400 bg-white px-2 text-sm text-slate-800"
  })), /*#__PURE__*/React.createElement("button", {
    type: "submit",
    className: buttonClass,
    disabled: searching || working || !query.trim()
  }, text('common.search', 'Search'))), searching && /*#__PURE__*/React.createElement("p", {
    role: "status",
    className: "mt-2 text-sm text-slate-700"
  }, text('glossary.images.searching_offline', 'Searching offline library...')), /*#__PURE__*/React.createElement("div", {
    className: "my-3 grid grid-cols-2 sm:grid-cols-3 gap-2",
    "aria-busy": searching || working
  }, offlineResults.map((hit, idx) => /*#__PURE__*/React.createElement("div", {
    key: (hit.set || 'sym') + ':' + (hit.word || idx) + ':' + idx,
    className: "min-w-0 rounded-lg border border-slate-300 bg-white p-2"
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    disabled: working,
    onClick: () => replace(signal => prepareOfflineGlossarySymbol(hit, signal), offlineGlossaryAttribution(hit), () => ({
      imageSource: hit.set === 'diagram' ? 'diagram' : hit.set || 'mulberry'
    })),
    className: buttonClass + ' w-full',
    "aria-label": text('glossary.images.use_symbol_aria', 'Use {symbol} for {term}').replace('{symbol}', hit.label || hit.word).replace('{term}', item.term)
  }, /*#__PURE__*/React.createElement("img", {
    src: offlineSvgToDataUrl(hit.svg),
    alt: "",
    className: "h-24 w-full object-contain bg-white"
  }), /*#__PURE__*/React.createElement("span", {
    className: "mt-1 block break-words"
  }, hit.label || hit.word), /*#__PURE__*/React.createElement("span", {
    className: "block text-xs font-normal text-slate-600"
  }, hit.set === 'diagram' ? 'Diagram' : hit.set === 'openmoji' ? 'OpenMoji' : 'Mulberry'))))), /*#__PURE__*/React.createElement("p", {
    className: "my-3 text-xs text-slate-700"
  }, text('glossary.images.offline_credit_note', 'Works 100% offline using Mulberry Symbols (CC BY-SA 4.0), OpenMoji (CC BY-SA 4.0), WordNet semantic matching, and K-12 curriculum diagrams. Credit is included in saved images.')), /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: buttonClass,
    onClick: () => {
      stopSearch();
      setMode('choices');
      setStatus('');
      setError('');
    }
  }, text('glossary.images.back', 'Back to current image'))) : mode === 'mulberry' ? /*#__PURE__*/React.createElement("section", {
    "aria-label": text('glossary.images.mulberry_section_aria', 'Mulberry symbols for {term}').replace('{term}', item.term)
  }, /*#__PURE__*/React.createElement("form", {
    onSubmit: event => {
      event.preventDefault();
      search();
    },
    className: "flex flex-wrap items-end gap-2"
  }, /*#__PURE__*/React.createElement("label", {
    className: "min-w-0 flex-1 text-sm font-semibold"
  }, text('glossary.images.search_label', 'Search Mulberry symbols'), /*#__PURE__*/React.createElement("input", {
    ref: searchInputRef,
    type: "search",
    value: query,
    onChange: event => {
      stopSearch();
      setQuery(event.target.value);
      setResults([]);
      setStatus('');
      setError('');
    },
    onKeyDown: event => {
      if (event.isComposing || event.nativeEvent?.isComposing || event.keyCode === 229 || event.ctrlKey || event.metaKey || event.altKey) return;
      if (event.key === 'Escape' && query) {
        event.preventDefault();
        event.stopPropagation();
        if (event.nativeEvent && typeof event.nativeEvent.stopPropagation === 'function') event.nativeEvent.stopPropagation();
        stopSearch();
        setQuery('');
        setResults([]);
        setStatus('');
        setError('');
      }
    },
    className: "mt-1 min-h-11 w-full min-w-0 rounded border border-slate-400 bg-white px-2 text-sm text-slate-800"
  })), /*#__PURE__*/React.createElement("button", {
    type: "submit",
    className: buttonClass,
    disabled: searching || working || !query.trim()
  }, text('common.search', 'Search'))), searching && /*#__PURE__*/React.createElement("p", {
    role: "status",
    className: "mt-2 text-sm text-slate-700"
  }, text('glossary.images.searching', 'Searching Mulberry...')), /*#__PURE__*/React.createElement("div", {
    className: "my-3 grid grid-cols-2 sm:grid-cols-3 gap-2",
    "aria-busy": searching || working
  }, results.map(result => /*#__PURE__*/React.createElement(GlossaryMulberryResult, {
    key: result.url,
    result: result,
    term: item.term,
    working: working,
    buttonClass: buttonClass,
    text: text,
    onChoose: previewUrl => replace(signal => prepareGlossaryMulberry({
      ...result,
      url: previewUrl
    }, signal), {
      set: 'Mulberry Symbols',
      author: 'Steve Lee',
      license: 'CC BY-SA 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
      via: 'Global Symbols',
      url: result.url,
      label: result.label
    })
  }))), /*#__PURE__*/React.createElement("p", {
    className: "my-3 text-xs text-slate-700"
  }, /*#__PURE__*/React.createElement("a", {
    className: "underline",
    href: "https://globalsymbols.com/symbolsets/mulberry",
    target: "_blank",
    rel: "noopener noreferrer"
  }, "Mulberry Symbols by Steve Lee"), " · ", /*#__PURE__*/React.createElement("a", {
    className: "underline",
    href: "https://creativecommons.org/licenses/by-sa/4.0/",
    target: "_blank",
    rel: "noopener noreferrer"
  }, "CC BY-SA 4.0"), ". ", text('glossary.images.credit_included', 'Credit is included in saved images.')), /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: buttonClass,
    onClick: () => {
      stopSearch();
      setMode('choices');
      setStatus('');
      setError('');
    }
  }, text('glossary.images.back', 'Back to current image'))) : mode === 'photos' ? /*#__PURE__*/React.createElement("section", {
    "aria-label": text('glossary.images.photos_section_aria', 'Photos for {term}').replace('{term}', item.term)
  }, window.AlloModules && window.AlloModules.ClassroomImagePicker ? React.createElement(window.AlloModules.ClassroomImagePicker, {
    idPrefix: 'glossary-photo-' + index,
    initialQuery: item.term,
    sources: ['photos'],
    t,
    onChoose: choice => replace(signal => prepareGlossaryPhoto(choice, signal), choice.attribution, image => ({
      imageSource: 'wikimedia',
      imageAlt: choice.alt || '',
      imageAltSource: choice.alt ? 'vision' : '',
      imageAltHash: choice.alt ? glossaryImageDescriptionHash(image) : ''
    }))
  }) : /*#__PURE__*/React.createElement("p", {
    role: "status",
    className: "text-sm text-slate-700"
  }, text('glossary.images.photos_loading', 'Photo search is still loading. Try again in a moment.')), /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: buttonClass + ' mt-3',
    onClick: () => {
      setMode('choices');
      setStatus('');
      setError('');
    }
  }, text('glossary.images.back', 'Back to current image'))) : /*#__PURE__*/React.createElement("div", {
    className: "space-y-3"
  }, item.image ? /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("img", {
    src: item.image,
    alt: glossaryCurrentDescription(item),
    className: "mx-auto max-h-48 max-w-full rounded border border-slate-300 bg-white object-contain"
  }), /*#__PURE__*/React.createElement("label", {
    className: "block text-sm font-semibold"
  }, text('glossary.images.description', 'Image description (alt text, optional)'), /*#__PURE__*/React.createElement("textarea", {
    ref: descriptionRef,
    value: description,
    onChange: event => setDescription(event.target.value),
    disabled: working,
    "aria-describedby": descriptionHelpId,
    rows: 3,
    maxLength: 2000,
    className: "mt-1 w-full rounded border border-slate-400 bg-white p-2 text-sm text-slate-800"
  })), /*#__PURE__*/React.createElement("p", {
    id: descriptionHelpId,
    className: "text-xs text-slate-600"
  }, text('glossary.images.description_help', 'This is the image’s alt text for screen readers. Describe the visual details that help explain the term.')), /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: buttonClass,
    disabled: working || !descriptionDirty,
    onClick: saveDescription
  }, text('glossary.images.save_description', 'Save description')), descriptionDirty && /*#__PURE__*/React.createElement("p", {
    className: "text-xs text-slate-600"
  }, text('glossary.images.draft_help', 'Your draft is kept when you close this picker. Choose Save description to apply it.'))) : /*#__PURE__*/React.createElement("p", {
    className: "text-sm text-slate-600"
  }, text('glossary.images.no_image', 'Choose an image source above to add a picture.'))), /*#__PURE__*/React.createElement("div", {
    className: "mt-4 space-y-2"
  }, feedback, canUndo && /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: buttonClass,
    disabled: working,
    onClick: undoReplacement
  }, text('common.undo', 'Undo')))));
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
  const source = String(item && item.imageSource || '').trim();
  return !!source && source !== 'ai-generated';
}
// action: 'fill' (terms with no image), 'regenerate' or 'edit' (terms with an image).
function selectGlossaryBatchTerms(items, action, includeChosen = false) {
  const jobs = [],
    skipped = [];
  (Array.isArray(items) ? items : []).forEach((item, index) => {
    if (!item || typeof item.term !== 'string' || !item.term.trim()) return;
    const job = {
      key: glossaryBatchKey(item, index),
      index,
      term: item.term
    };
    const take = action === 'fill' ? !item.image : !!item.image && (includeChosen || !glossaryImageIsChosen(item));
    (take ? jobs : skipped).push(job);
  });
  return {
    jobs,
    skipped
  };
}
// Waiting can fix a rate limit or quota; it cannot fix a rejected key (401), so that is not retried.
function isGlossaryRateLimitError(error) {
  if (isGlossaryAuthError(error)) return false;
  return error && error.status === 429 || /\b429\b|rate.?limit|quota|too many requests|resource.?exhausted/i.test(String(error && error.message || error || ''));
}
function isGlossaryAuthError(error) {
  return !!error && (error.status === 401 || /\b401\b|unauthori[sz]ed|invalid.{0,12}api.?key|api.?key.{0,20}(invalid|not valid|rejected)/i.test(String(error.message || error || '')));
}
function glossaryBatchWait(ms, signal) {
  return new Promise(resolve => {
    if (ms <= 0 || signal && signal.aborted) {
      resolve();
      return;
    }
    const done = () => {
      clearTimeout(timer);
      if (signal) signal.removeEventListener('abort', done);
      resolve();
    };
    const timer = setTimeout(done, ms);
    if (signal) signal.addEventListener('abort', done, {
      once: true
    });
  });
}
// At most `concurrency` jobs at once, `spacingMs` between starts, and up to
// `maxAttempts` tries with exponential backoff for rate-limit errors only.
// A rejected key fails that term and starts no more: every other term would fail the same way.
async function runGlossaryImageBatch(jobs, {
  run,
  signal,
  concurrency = 2,
  spacingMs = 500,
  maxAttempts = 3,
  backoffMs = 1000,
  onProgress,
  wait = glossaryBatchWait
} = {}) {
  const list = Array.isArray(jobs) ? jobs.slice() : [];
  const done = [],
    failed = [],
    unchanged = [];
  let next = 0,
    finished = 0,
    started = 0,
    gate = Promise.resolve(),
    authRejected = false;
  const halted = () => authRejected || !!(signal && signal.aborted);
  const turn = () => {
    gate = gate.then(() => started++ === 0 ? undefined : wait(spacingMs, signal));
    return gate;
  };
  const worker = async () => {
    while (next < list.length && !halted()) {
      const job = list[next++];
      await turn();
      if (halted()) return;
      for (let attempt = 1;; attempt++) {
        try {
          const value = await run(job, signal);
          if (value) done.push({
            ...job,
            value
          });else if (!(signal && signal.aborted)) unchanged.push(job);
          break;
        } catch (error) {
          if (signal && signal.aborted) break;
          if (attempt < maxAttempts && isGlossaryRateLimitError(error)) {
            await wait(backoffMs * Math.pow(2, attempt), signal);
            if (signal && signal.aborted) break;
            continue;
          }
          failed.push({
            ...job,
            error
          });
          if (isGlossaryAuthError(error)) authRejected = true;
          break;
        }
      }
      finished++;
      if (typeof onProgress === 'function') onProgress({
        finished,
        total: list.length
      });
    }
  };
  await Promise.all(Array.from({
    length: Math.min(Math.max(1, concurrency), list.length)
  }, () => worker()));
  const settled = new Set([...done, ...failed, ...unchanged].map(job => job.key));
  return {
    done,
    failed,
    unchanged,
    notStarted: list.filter(job => !settled.has(job.key)),
    cancelled: !!(signal && signal.aborted),
    authRejected
  };
}
function glossaryBatchText(t, key, fallback, params) {
  const value = typeof t === 'function' ? t(key) : '';
  let result = value && value !== key ? String(value) : fallback;
  Object.keys(params || {}).forEach(name => {
    result = result.split('{' + name + '}').join(String(params[name]));
  });
  return result;
}
// Lives in the glossary view so a finished batch's Undo survives leaving edit mode.
function useGlossaryImageBatch({
  items,
  resourceKey,
  onGenerate,
  onRefine,
  beginTask,
  addToast,
  t
}) {
  const idle = {
    running: false,
    stopping: false,
    finished: 0,
    total: 0,
    summary: '',
    undo: null
  };
  const [state, setState] = React.useState(idle);
  const controllerRef = React.useRef(null);
  const itemsRef = React.useRef(items);
  itemsRef.current = items;
  const handlersRef = React.useRef({});
  handlersRef.current = {
    onGenerate,
    onRefine,
    beginTask,
    addToast,
    t
  };
  React.useEffect(() => () => {
    if (controllerRef.current) controllerRef.current.abort();
    controllerRef.current = null;
  }, []);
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
    const {
      jobs,
      skipped
    } = selectGlossaryBatchTerms(itemsRef.current, action, !!options.includeChosen);
    if (!jobs.length) {
      setState({
        ...idle,
        summary: glossaryBatchText(h.t, 'glossary.batch_images.nothing', 'No words need this change.')
      });
      return;
    }
    const snapshots = new Map(jobs.map(job => [job.key, glossaryImageSnapshot(itemsRef.current[job.index])]));
    const controller = new AbortController();
    controllerRef.current = controller;
    setState({
      ...idle,
      running: true,
      total: jobs.length
    });
    const run = (job, signal) => {
      const index = locate(job);
      if (index < 0) return undefined;
      return action === 'edit' ? handler(index, instruction, {
        quiet: true,
        signal
      }) : handler(index, itemsRef.current[index].term, {
        quiet: true,
        signal
      });
    };
    const result = await runGlossaryImageBatch(jobs, {
      run,
      signal: controller.signal,
      onProgress: progress => {
        if (controllerRef.current === controller) setState(previous => ({
          ...previous,
          finished: progress.finished
        }));
      }
    });
    if (controllerRef.current !== controller) return;
    controllerRef.current = null;
    const tt = handlersRef.current.t;
    const names = result.failed.map(job => job.term).join(', ');
    let summary = result.authRejected ? glossaryBatchText(tt, 'glossary.batch_images.summary_auth', 'Stopped: the image service rejected the AI key. Check AI Backend Settings, then try again. {done} done, {stopped} left unchanged.', {
      done: result.done.length,
      stopped: result.notStarted.length + result.unchanged.length
    }) : result.cancelled ? glossaryBatchText(tt, 'glossary.batch_images.summary_stopped', 'Stopped. {done} done, {failed} failed, {stopped} left unchanged.', {
      done: result.done.length,
      failed: result.failed.length,
      stopped: result.notStarted.length
    }) : glossaryBatchText(tt, 'glossary.batch_images.summary', 'Images finished: {done} done, {failed} failed, {skipped} skipped.', {
      done: result.done.length,
      failed: result.failed.length,
      skipped: skipped.length + result.unchanged.length
    });
    if (names && !result.authRejected) summary += ' ' + glossaryBatchText(tt, 'glossary.batch_images.failed_words', 'Could not finish: {words}.', {
      words: names
    });
    const entries = result.done.map(job => ({
      key: job.key,
      index: job.index,
      term: job.term,
      before: snapshots.get(job.key),
      after: job.value
    }));
    setState({
      ...idle,
      summary,
      undo: entries.length ? entries : null
    });
    if (typeof handlersRef.current.addToast === 'function') handlersRef.current.addToast(summary, result.failed.length ? result.done.length ? 'info' : 'error' : 'success');
  }
  function cancel() {
    if (!controllerRef.current) return;
    controllerRef.current.abort();
    setState(previous => ({
      ...previous,
      stopping: true
    }));
  }
  // Same commit path as the per-term Undo; an image changed again since the batch is kept.
  function undo() {
    const entries = state.undo;
    const begin = handlersRef.current.beginTask;
    if (controllerRef.current || !entries || typeof begin !== 'function') return;
    let restored = 0,
      kept = 0;
    entries.forEach(entry => {
      const index = locate(entry);
      const item = index >= 0 ? itemsRef.current[index] : null;
      const task = item && item.image === entry.after ? begin(index) : null;
      if (!task) {
        kept++;
        return;
      }
      if (task.commit(() => entry.before)) restored++;else kept++;
      task.finish();
    });
    const tt = handlersRef.current.t;
    setState({
      ...idle,
      summary: kept ? glossaryBatchText(tt, 'glossary.batch_images.undo_partial', 'Restored {count} images. {kept} changed since the batch and were kept.', {
        count: restored,
        kept
      }) : glossaryBatchText(tt, 'glossary.batch_images.undo_done', 'Restored {count} images.', {
        count: restored
      })
    });
  }
  return {
    ...state,
    start,
    cancel,
    undo
  };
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
function GlossaryBatchImagesPanel({
  batch,
  items,
  styleLabel,
  t
}) {
  const [open, setOpen] = React.useState(false);
  const [includeChosen, setIncludeChosen] = React.useState(false);
  const [instruction, setInstruction] = React.useState('');
  const [confirm, setConfirm] = React.useState(null);
  const confirmRef = React.useRef(null),
    openerRef = React.useRef(null);
  const panelId = React.useId(),
    statusId = React.useId(),
    noteId = React.useId();
  const text = (key, fallback, params) => glossaryBatchText(t, key, fallback, params);
  const imagesEnabled = useGlossaryImageGenerationEnabled();
  const aiDoor = glossaryAiDoor('images', t),
    editDoor = glossaryAiDoor('imageEdit', t);
  const blocked = _isGlossaryAiBlocked() || !!(aiDoor && aiDoor.disabled);
  const gated = !imagesEnabled || blocked;
  const editBlocked = !!(editDoor && editDoor.disabled);
  const fillCount = selectGlossaryBatchTerms(items, 'fill').jobs.length;
  const imageCount = selectGlossaryBatchTerms(items, 'edit', includeChosen).jobs.length;
  React.useEffect(() => {
    if (confirm) confirmRef.current?.focus();
  }, [confirm]);
  React.useEffect(() => {
    if (gated) setConfirm(null);
  }, [gated]);
  const ask = (action, value) => {
    openerRef.current = document.activeElement;
    setConfirm({
      action,
      instruction: value
    });
  };
  const closeConfirm = () => {
    setConfirm(null);
    const opener = openerRef.current;
    if (opener && opener.isConnected && typeof opener.focus === 'function') opener.focus();
  };
  const run = (action, value) => {
    setConfirm(null);
    batch.start(action, {
      includeChosen,
      instruction: value
    });
  };
  const button = 'min-h-11 rounded-lg border border-indigo-300 bg-white px-3 py-2 text-sm font-bold text-indigo-900 hover:bg-indigo-50 focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed';
  const status = batch.running ? batch.stopping ? text('glossary.batch_images.stopping', 'Stopping after the images in progress...') : text('glossary.batch_images.progress', 'Working on images: {done} of {total}', {
    done: batch.finished,
    total: batch.total
  }) : batch.summary;
  return /*#__PURE__*/React.createElement("section", {
    "data-glossary-batch-images": true,
    className: "mb-4 rounded-lg border border-indigo-200 bg-indigo-50/60 p-3 text-slate-800 print:hidden",
    "aria-label": text('glossary.batch_images.toggle', 'Images for all words')
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex flex-wrap items-center gap-2"
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-help-key": "glossary_batch_images",
    "aria-expanded": open && !gated,
    "aria-controls": panelId,
    disabled: gated,
    "aria-describedby": gated ? noteId : undefined,
    onClick: () => setOpen(value => !value),
    className: button + ' inline-flex items-center gap-2'
  }, /*#__PURE__*/React.createElement("span", {
    "aria-hidden": "true"
  }, open && !gated ? '▾' : '▸'), text('glossary.batch_images.toggle', 'Images for all words')), batch.running && /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-glossary-batch-cancel": true,
    onClick: batch.cancel,
    disabled: batch.stopping,
    className: button
  }, text('common.cancel', 'Cancel')), !batch.running && batch.undo && /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-glossary-batch-undo": true,
    onClick: batch.undo,
    className: button
  }, text('glossary.batch_images.undo', 'Undo images for all words'))), /*#__PURE__*/React.createElement("p", {
    id: statusId,
    role: "status",
    "aria-live": "polite",
    "data-glossary-batch-status": true,
    className: status ? 'mt-2 text-sm text-slate-800' : 'sr-only'
  }, status), gated && /*#__PURE__*/React.createElement("div", {
    id: noteId,
    className: "mt-2 text-sm text-slate-700"
  }, !imagesEnabled ? text('glossary.batch_images.ai_off', 'AI image generation is off. You can still change each image one at a time.') : typeof window.AlloAiSetupNotice === 'function' ? /*#__PURE__*/React.createElement(window.AlloAiSetupNotice, {
    t: t,
    kind: "images"
  }) : aiDoor && aiDoor.title || text('glossary.batch_images.ai_blocked', 'AI image generation is unavailable right now.')), open && !gated && /*#__PURE__*/React.createElement("div", {
    id: panelId,
    className: "mt-3 space-y-3"
  }, /*#__PURE__*/React.createElement("p", {
    className: "text-xs text-slate-700"
  }, text('glossary.batch_images.style_note', 'New and edited images use the current image style: {style}', {
    style: styleLabel || text('glossary.batch_images.default_style', 'app default')
  })), /*#__PURE__*/React.createElement("label", {
    className: "flex min-h-11 items-center gap-2 text-sm font-semibold"
  }, /*#__PURE__*/React.createElement("input", {
    type: "checkbox",
    "data-glossary-batch-include-chosen": true,
    checked: includeChosen,
    disabled: batch.running,
    onChange: event => {
      setIncludeChosen(event.target.checked);
      setConfirm(null);
    },
    className: "h-5 w-5 accent-indigo-700"
  }), text('glossary.batch_images.include_chosen', 'Include images I uploaded or chose')), /*#__PURE__*/React.createElement("div", {
    className: "flex flex-wrap gap-2"
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-glossary-batch-action": "fill",
    disabled: batch.running || !fillCount,
    onClick: () => run('fill'),
    className: button
  }, text('glossary.batch_images.fill', 'Fill missing images ({count})', {
    count: fillCount
  })), /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-glossary-batch-action": "regenerate",
    disabled: batch.running || !imageCount,
    onClick: () => ask('regenerate'),
    className: button
  }, text('glossary.batch_images.regenerate', 'Regenerate AI images ({count})', {
    count: imageCount
  }))), /*#__PURE__*/React.createElement("fieldset", {
    className: "min-w-0 rounded-lg border border-indigo-200 bg-white/70 p-2"
  }, /*#__PURE__*/React.createElement("legend", {
    className: "px-1 text-sm font-bold"
  }, text('glossary.batch_images.edit_all', 'Edit all images ({count})', {
    count: imageCount
  })), /*#__PURE__*/React.createElement("div", {
    className: "flex flex-wrap items-end gap-2"
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-glossary-batch-action": "remove-words",
    disabled: batch.running || !imageCount || editBlocked,
    onClick: () => ask('edit', GLOSSARY_REMOVE_WORDS_INSTRUCTION),
    className: button
  }, text('glossary.batch_images.remove_words', 'Remove words')), /*#__PURE__*/React.createElement("label", {
    className: "min-w-0 flex-1 text-sm font-semibold"
  }, text('glossary.batch_images.custom_label', 'Or describe one change for every image'), /*#__PURE__*/React.createElement("input", {
    type: "text",
    "data-glossary-batch-instruction": true,
    value: instruction,
    disabled: batch.running || editBlocked,
    onChange: event => setInstruction(event.target.value),
    className: "mt-1 min-h-11 w-full min-w-0 rounded border border-slate-400 bg-white px-2 text-sm text-slate-800 focus-visible:ring-2 focus-visible:ring-indigo-600"
  })), /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-glossary-batch-action": "edit",
    disabled: batch.running || !imageCount || editBlocked || !instruction.trim(),
    onClick: () => ask('edit', instruction.trim()),
    className: button
  }, text('glossary.batch_images.apply_edit', 'Apply to all images')))), confirm && /*#__PURE__*/React.createElement("div", {
    role: "group",
    "data-glossary-batch-confirm": true,
    "aria-label": text('glossary.batch_images.confirm_label', 'Confirm images for all words'),
    className: "rounded-lg border border-amber-300 bg-amber-50 p-3 text-amber-900"
  }, /*#__PURE__*/React.createElement("p", {
    className: "text-sm"
  }, confirm.action === 'regenerate' ? text('glossary.batch_images.confirm_regenerate', 'Replace {count} images with new AI images in the current style? You can undo this afterwards.', {
    count: imageCount
  }) : text('glossary.batch_images.confirm_edit', 'Apply “{instruction}” to {count} images? You can undo this afterwards.', {
    instruction: confirm.instruction,
    count: imageCount
  })), /*#__PURE__*/React.createElement("div", {
    className: "mt-2 flex flex-wrap gap-2"
  }, /*#__PURE__*/React.createElement("button", {
    ref: confirmRef,
    type: "button",
    "data-glossary-batch-confirm-yes": true,
    onClick: () => run(confirm.action, confirm.instruction),
    className: button
  }, confirm.action === 'regenerate' ? text('glossary.batch_images.confirm_regenerate_yes', 'Replace images') : text('glossary.batch_images.confirm_edit_yes', 'Apply edit')), /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: closeConfirm,
    className: button
  }, text('common.cancel', 'Cancel'))))));
}
if (typeof window !== 'undefined') {
  window.AlloModules = window.AlloModules || {};
  window.AlloModules.GlossaryImageBatch = Object.freeze({
    select: selectGlossaryBatchTerms,
    run: runGlossaryImageBatch,
    isRateLimitError: isGlossaryRateLimitError,
    isAuthError: isGlossaryAuthError,
    removeWordsInstruction: GLOSSARY_REMOVE_WORDS_INSTRUCTION
  });
}

// A model field the prompt declares as text is not guaranteed to BE text, and React throws
// "Objects are not valid as a React child" on anything else — which costs the whole panel, not
// the one value (2026-09-13: one such entry blanked an entire Curriculum Audit). The phonics
// prompt asks for syllables as ["syl","la","ble"]; if a model answers [{"syllable":"syl"}...]
// instead, the word popup a student just opened would vanish behind an error card. Render text,
// flatten a single-text object, and show nothing for anything else. Pure.
function glossaryAiText(value) {
  if (typeof value === 'string') return value;
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);
  if (!value || typeof value !== 'object' || Array.isArray(value)) return '';
  const keys = ['syllable', 'text', 'value', 'label', 'part'];
  for (let i = 0; i < keys.length; i++) {
    if (typeof value[keys[i]] === 'string' && value[keys[i]].trim()) return value[keys[i]];
  }
  return '';
}

// ── Flashcard Quiz Distractor Quality Checks (ported from Packets packet_vocab_builder.js) ──
var GLOSSARY_STOP_WORDS = function () {
  var map = {};
  ('a an the of to and or in on at for with by from that which who whom is are was were be been being it its as this these those your you ' + 'they their them he she his her we our us something someone somebody thing things kind type sort way used use very can could may ' + 'not no do does did has have had one some any such so if when where than then into out up about over').split(' ').forEach(function (w) {
    map[w] = true;
  });
  return map;
}();
function glossaryCleanText(value) {
  var s = String(value == null ? '' : value);
  return (s.normalize ? s.normalize('NFC') : s).replace(/\s+/g, ' ').trim();
}
function glossaryContentWords(value) {
  var s = glossaryCleanText(value).toLowerCase().replace(/[’']/g, '');
  try {
    s = s.replace(/[^\p{L}\p{N}]+/gu, ' ');
  } catch (_) {
    s = s.replace(/[^a-z0-9]+/g, ' ');
  }
  return s.split(' ').filter(function (w) {
    return w && !GLOSSARY_STOP_WORDS[w];
  }).map(function (w) {
    return w.length > 3 ? w.replace(/(?:es|s)$/, '') : w;
  });
}
function glossaryCloseMeaning(a, b) {
  var la = glossaryCleanText(a).toLowerCase(),
    lb = glossaryCleanText(b).toLowerCase();
  if (!la || !lb) return false;
  if (la === lb) return true;
  var x = glossaryContentWords(a),
    y = glossaryContentWords(b);
  if (!x.length || !y.length) return false;
  if (x.join(' ') === y.join(' ')) return true;
  var A = {},
    B = {},
    inter = 0,
    union = 0;
  x.forEach(function (w) {
    A[w] = true;
  });
  y.forEach(function (w) {
    B[w] = true;
  });
  Object.keys(A).forEach(function (w) {
    union++;
    if (B[w]) inter++;
  });
  Object.keys(B).forEach(function (w) {
    if (!A[w]) union++;
  });
  var small = Math.min(Object.keys(A).length, Object.keys(B).length);
  return union > 0 && inter / union >= 0.6 || small >= 2 && inter === small;
}
function glossaryHasWord(sentence, word) {
  var w = glossaryCleanText(word).toLowerCase().replace(/’/g, "'");
  if (!w) return false;
  var esc = w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  try {
    return new RegExp('(^|[^\\p{L}\\p{M}])' + esc + '(?![\\p{L}\\p{M}])', 'iu').test(String(sentence == null ? '' : sentence));
  } catch (_) {
    return new RegExp('\\b' + esc + '\\b', 'i').test(String(sentence == null ? '' : sentence));
  }
}
function glossaryArticleOnset(text) {
  var clean = glossaryCleanText(text).replace(/^[\s"'“”‘’([{-]+/, '');
  var first = (clean.split(/\s+/)[0] || '').replace(/[^A-Za-z'-]/g, '');
  if (!first || !/^[A-Za-z]/.test(first)) return '';
  if (/^(?:hour|honest|honor|honour|heir)\b/i.test(first)) return 'vowel';
  if (/^(?:unit|unif|unio|uniq|univ|unic|unis|use\b|used\b|user|usual|usurp|utensil|util|one\b|once\b|eu[a-z])/i.test(first)) return 'consonant';
  return /^[aeiou]/i.test(first) ? 'vowel' : 'consonant';
}
function glossaryBlankArticle(stem) {
  var s = String(stem == null ? '' : stem);
  var m;
  try {
    m = /(?:^|[^\p{L}\p{M}])(an?)\s+(?:_{2,}|\[blank\]|\(\s*\))/iu.exec(s);
  } catch (_) {
    m = /(?:^|\W)(an?)\s+(?:_{2,}|\[blank\]|\(\s*\))/i.exec(s);
  }
  return m ? m[1].toLowerCase() : '';
}
function glossaryFnv32(seed) {
  var str = String(seed == null ? '' : seed);
  var h = 2166136261 >>> 0;
  for (var i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h >>> 0;
}
function glossaryBalancedDistractors(answerText, pool, count, seed) {
  var wantCount = Math.min(count, pool.length);
  if (wantCount <= 0) return [];
  if (pool.length <= wantCount) return pool.slice();
  var top = pool.slice(0, 8);
  if (top.length <= wantCount) return top.slice();
  var size = glossaryCleanText(answerText).length || 1;
  if (wantCount === 3) {
    var wantShorter = glossaryFnv32(seed) % 4;
    var best = null,
      bestScore = Infinity;
    for (var i = 0; i < top.length; i++) {
      for (var j = i + 1; j < top.length; j++) {
        for (var k = j + 1; k < top.length; k++) {
          var trio = [top[i], top[j], top[k]];
          var shorter = trio.filter(function (c) {
            return glossaryCleanText(c).length < size;
          }).length;
          var near = trio.reduce(function (n, c) {
            return n + Math.abs(glossaryCleanText(c).length - size);
          }, 0);
          var outlier = trio.reduce(function (n, c) {
            var len = glossaryCleanText(c).length;
            return n + (len > size * 2.2 || len < size * 0.4 ? 4000 : 0);
          }, 0);
          var score = Math.abs(shorter - wantShorter) * 1000 + outlier + (i + j + k) * 10 + near / 10;
          if (score < bestScore) {
            bestScore = score;
            best = trio;
          }
        }
      }
    }
    return best || top.slice(0, 3);
  }
  return top.map(function (c, idx) {
    return {
      c: c,
      idx: idx,
      diff: Math.abs(glossaryCleanText(c).length - size)
    };
  }).sort(function (a, b) {
    return a.diff - b.diff || a.idx - b.idx;
  }).slice(0, wantCount).map(function (p) {
    return p.c;
  });
}
function selectGlossaryFlashcardOptions(flashcardOptions, currentItem, allItems, flashcardCorrectAnswer, flashcardMode, flashcardLang, quizSelectedOption) {
  if (!Array.isArray(flashcardOptions) || flashcardOptions.length <= 1) {
    return Array.isArray(flashcardOptions) ? flashcardOptions : [];
  }
  if (!currentItem) return flashcardOptions;
  var correctOption = typeof flashcardCorrectAnswer === 'function' ? flashcardCorrectAnswer(currentItem, flashcardMode, flashcardLang) : currentItem.def;
  if (!correctOption || flashcardOptions.indexOf(correctOption) < 0) return flashcardOptions;
  var wrongs = [];
  var seen = {};
  seen[correctOption] = true;
  flashcardOptions.forEach(function (opt) {
    if (typeof opt === 'string' && !seen[opt]) {
      seen[opt] = true;
      wrongs.push(opt);
    }
  });
  if (!wrongs.length) return flashcardOptions;
  var extraCandidates = [];
  if (Array.isArray(allItems) && typeof flashcardCorrectAnswer === 'function') {
    allItems.forEach(function (item) {
      if (!item || item === currentItem) return;
      var cand = flashcardCorrectAnswer(item, flashcardMode, flashcardLang);
      if (typeof cand === 'string' && cand && cand !== 'Translation unavailable' && !seen[cand]) {
        seen[cand] = true;
        extraCandidates.push(cand);
      }
    });
  }
  var promptStem = currentItem.context || currentItem.sentence || '';
  var article = glossaryBlankArticle(promptStem);
  var correctOnset = glossaryArticleOnset(correctOption);
  var termForms = [];
  if (currentItem.term) {
    var baseTerm = glossaryCleanText(currentItem.term).toLowerCase();
    if (baseTerm) termForms = [baseTerm, baseTerm + 's', baseTerm + 'es', baseTerm + 'ed', baseTerm + 'ing'];
  }
  function isSynonym(opt) {
    return glossaryCloseMeaning(opt, correctOption);
  }
  function isFlawed(opt) {
    if (termForms.some(function (f) {
      return glossaryHasWord(opt, f);
    })) return true;
    if (article && correctOnset && glossaryArticleOnset(opt) && glossaryArticleOnset(opt) !== correctOnset) return true;
    return false;
  }
  var nonSynonymCurrent = wrongs.filter(function (w) {
    return !isSynonym(w);
  });
  var cleanExtras = extraCandidates.filter(function (w) {
    return !isSynonym(w) && !isFlawed(w);
  });

  // Fast-path: <= 3 wrong options in flashcardOptions and all of them are clean -> keep exact order.
  if (wrongs.length <= 3 && nonSynonymCurrent.length === wrongs.length && wrongs.every(function (w) {
    return !isFlawed(w);
  })) {
    return flashcardOptions;
  }
  var totalNonSynonym = nonSynonymCurrent.length + cleanExtras.length;
  if (totalNonSynonym === 0) {
    // Tiny 2-item glossary where the only distractor happens to overlap: fall back gracefully.
    return flashcardOptions.slice(0, Math.min(4, flashcardOptions.length));
  }
  var wantWrong = Math.min(3, totalNonSynonym);
  var cleanPool = nonSynonymCurrent.filter(function (w) {
    return !isFlawed(w);
  }).concat(cleanExtras);
  var chosenWrongs;
  if (cleanPool.length >= wantWrong) {
    chosenWrongs = glossaryBalancedDistractors(correctOption, cleanPool, wantWrong, 'fc|' + (currentItem.term || '') + '|' + correctOption);
  } else {
    var fallback = nonSynonymCurrent.filter(function (w) {
      return cleanPool.indexOf(w) < 0;
    }).concat(extraCandidates.filter(function (w) {
      return !isSynonym(w) && cleanPool.indexOf(w) < 0;
    }));
    chosenWrongs = cleanPool.concat(fallback).slice(0, wantWrong);
  }
  if (quizSelectedOption && quizSelectedOption !== correctOption && chosenWrongs.indexOf(quizSelectedOption) < 0 && wrongs.indexOf(quizSelectedOption) >= 0) {
    if (chosenWrongs.length >= wantWrong) chosenWrongs[chosenWrongs.length - 1] = quizSelectedOption;else chosenWrongs.push(quizSelectedOption);
  }
  var extraReplacements = chosenWrongs.filter(function (w) {
    return flashcardOptions.indexOf(w) < 0;
  });
  var extraIdx = 0;
  var rebuilt = [];
  flashcardOptions.forEach(function (opt) {
    if (opt === correctOption || chosenWrongs.indexOf(opt) >= 0) {
      if (rebuilt.indexOf(opt) < 0) rebuilt.push(opt);
    } else if (extraIdx < extraReplacements.length) {
      var rep = extraReplacements[extraIdx++];
      if (rebuilt.indexOf(rep) < 0) rebuilt.push(rep);
    }
  });
  while (extraIdx < extraReplacements.length) {
    var tailRep = extraReplacements[extraIdx++];
    if (rebuilt.indexOf(tailRep) < 0) rebuilt.push(tailRep);
  }
  return rebuilt;
}

// Use the canonical speech/export adapter when loaded, with a string-safe
// fallback so the live view can open before the audio service finishes loading.
function glossaryTranslationText(value) {
  var normalize = window.AlloModules?.normalizeGlossaryTranslation;
  if (typeof normalize === 'function') return normalize(value).spoken;
  var text = input => typeof input === 'string' ? input.trim() : '';
  if (!value || typeof value !== 'object' || Array.isArray(value)) return text(value);
  return text(value.text) || text(value.translation) || [text(value.term) || text(value.word), text(value.def) || text(value.definition) || text(value.meaning)].filter(Boolean).join(': ');
}
// Structured transliteration / romanization kept separate from native-script text so
// RTL BiDi layout, screen readers, and native-language TTS remain clean and toggleable.
function glossaryTranslationTransliteration(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return '';
  var raw = value.transliteration || value.romanization || value.pinyin || value.phoneticSpelling || value.pronunciation;
  return typeof raw === 'string' ? raw.trim() : '';
}
function glossaryLanguageUsesNonLatinScript(language) {
  var s = String(language || '').trim().toLowerCase();
  if (!s) return false;
  return /^(?:ar|he|iw|fa|prs|ur|ps|sd|ug|dv|yi|zh|cmn|yue|ja|ko|ru|uk|bg|sr|mk|be|el|hi|bn|mr|ne|gu|pa|ta|te|kn|ml|si|as|or|th|lo|km|my|ka|hy|am|ti|bo|dz)(?:[-_\s(]|$)/.test(s) || /\b(?:arabic|hebrew|farsi|persian|dari|urdu|pashto|yiddish|chinese|mandarin|cantonese|japanese|korean|russian|ukrainian|greek|hindi|bengali|marathi|nepali|gujarati|punjabi|tamil|telugu|kannada|malayalam|thai|lao|khmer|burmese|amharic|tigrinya|georgian|armenian|tibetan)\b/.test(s);
}
function glossaryUpdateTranslationWithText(existing, nextText) {
  var translit = glossaryTranslationTransliteration(existing);
  if (!translit) return nextText;
  var text = String(nextText == null ? '' : nextText);
  var colon = /^https?:\/\//i.test(text.trim()) ? -1 : text.search(/[:：]/);
  if (colon > 0 && colon <= 80 && !/^https?$/i.test(text.slice(0, colon).trim())) {
    return {
      term: text.slice(0, colon).trim(),
      definition: text.slice(colon + 1).trim(),
      transliteration: translit
    };
  }
  return {
    text: text,
    transliteration: translit
  };
}
function glossaryUpdateTranslationTransliteration(existing, nextTranslit) {
  var clean = String(nextTranslit == null ? '' : nextTranslit).trim();
  var spoken = glossaryTranslationText(existing);
  if (!clean) {
    if (existing && typeof existing === 'object' && !Array.isArray(existing)) {
      var copy = Object.assign({}, existing);
      delete copy.transliteration;
      delete copy.romanization;
      delete copy.pinyin;
      return copy;
    }
    return spoken;
  }
  if (existing && typeof existing === 'object' && !Array.isArray(existing)) {
    return Object.assign({}, existing, {
      transliteration: clean
    });
  }
  var colon = /^https?:\/\//i.test(spoken) ? -1 : spoken.search(/[:：]/);
  if (colon > 0 && colon <= 80 && !/^https?$/i.test(spoken.slice(0, colon).trim())) {
    return {
      term: spoken.slice(0, colon).trim(),
      definition: spoken.slice(colon + 1).trim(),
      transliteration: clean
    };
  }
  return {
    text: spoken,
    transliteration: clean
  };
}
// UDL visual display filter for Hebrew nikud / cantillation and Arabic harakat / tashkil.
// Preserves base letters, punctuation (e.g. Hebrew maqaf U+05BE), stored item data, and TTS audio text.
var GLOSSARY_VOWEL_MARKS_RE = /[\u0591-\u05BD\u05BF\u05C1\u05C2\u05C4\u05C5\u05C7\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED]/g;
function glossaryHasVowelMarks(value) {
  if (typeof value !== 'string' || !value) return false;
  GLOSSARY_VOWEL_MARKS_RE.lastIndex = 0;
  return GLOSSARY_VOWEL_MARKS_RE.test(value);
}
function glossaryStripVowelMarks(value) {
  if (typeof value !== 'string' || !value) return value == null ? '' : String(value);
  return value.replace(GLOSSARY_VOWEL_MARKS_RE, '');
}
function glossaryItemHasVowelMarks(item) {
  if (!item || typeof item !== 'object') return false;
  if (glossaryHasVowelMarks(item.term) || glossaryHasVowelMarks(item.def) || glossaryHasVowelMarks(item.definition) || glossaryHasVowelMarks(item.example) || glossaryHasVowelMarks(item.contextSentence) || glossaryHasVowelMarks(item.etymology)) return true;
  if (Array.isArray(item.translations)) {
    if (item.translations.some(function (tr) {
      return tr && (glossaryHasVowelMarks(tr.term) || glossaryHasVowelMarks(tr.definition) || glossaryHasVowelMarks(tr.text));
    })) return true;
  } else if (item.translations && typeof item.translations === 'object') {
    if (Object.values(item.translations).some(function (tr) {
      return glossaryHasVowelMarks(glossaryTranslationText(tr));
    })) return true;
  }
  if (item.exampleByLang && typeof item.exampleByLang === 'object') {
    if (Object.values(item.exampleByLang).some(glossaryHasVowelMarks)) return true;
  }
  if (item.etymologyByLang && typeof item.etymologyByLang === 'object') {
    if (Object.values(item.etymologyByLang).some(glossaryHasVowelMarks)) return true;
  }
  if (Array.isArray(item.roots)) {
    if (item.roots.some(function (r) {
      if (!r || typeof r !== 'object') return false;
      if (glossaryHasVowelMarks(r.root) || glossaryHasVowelMarks(r.meaning)) return true;
      if (Array.isArray(r.related) && r.related.some(glossaryHasVowelMarks)) return true;
      return false;
    })) return true;
  }
  return false;
}

// A saved glossary's base is independent of the current generation language.
// Legacy translation copies can say config.language=Spanish while their terms
// and definitions are still English, so that field is never a base fallback.
function glossaryFieldLanguage(resource, item, field = 'term') {
  const explicit = field === 'definition' ? item?.definitionLanguage : item?.termLanguage || item?.wordLanguage;
  if (typeof explicit === 'string' && explicit.trim()) return explicit.trim();
  const rowBase = item?.baseLanguage || item?.termLanguage;
  if (typeof rowBase === 'string' && rowBase.trim()) return rowBase.trim();
  const resolve = window.AlloModules?.TextPipelineHelpers?.getGlossaryBaseLanguage;
  if (typeof resolve === 'function') return resolve(resource);
  const translated = resource?.translationOf || resource?.translationSourceId || resource?.sourceTranslationOf || resource?.config?.translationOf || resource?.config?.translationSourceId || resource?.config?.sourceTranslationOf || resource?.meta?.translatedTo;
  return [resource?.baseLanguage, resource?.glossaryBaseLanguage, resource?.config?.baseLanguage, resource?.config?.glossaryBaseLanguage].find(value => typeof value === 'string' && value.trim())?.trim() || (!resource?.config?.language && !translated && typeof resource?.language === 'string' ? resource.language.trim() : '') || 'English';
}
function glossaryHasBaseMetadata(resource, item) {
  return [item?.termLanguage, item?.definitionLanguage, item?.baseLanguage, resource?.baseLanguage, resource?.glossaryBaseLanguage, resource?.config?.baseLanguage, resource?.config?.glossaryBaseLanguage].some(value => typeof value === 'string' && value.trim());
}
function glossaryEnglishBase(resource, item) {
  return /^(?:en(?:[-_]|$)|english(?:\s*\(|$))/i.test(glossaryFieldLanguage(resource, item));
}

// Match export language-of-parts metadata even before lazy practice modules load.
const glossaryLanguageNames = {
  english: 'en',
  spanish: 'es',
  'spanish (latin america)': 'es-419',
  'spanish (castilian)': 'es-ES',
  french: 'fr',
  'french (canadian)': 'fr-CA',
  german: 'de',
  italian: 'it',
  portuguese: 'pt',
  'portuguese (brazil)': 'pt-BR',
  'portuguese (portugal)': 'pt-PT',
  'portuguese (angola)': 'pt-AO',
  arabic: 'ar',
  hebrew: 'he',
  persian: 'fa',
  farsi: 'fa',
  urdu: 'ur',
  pashto: 'ps',
  sindhi: 'sd',
  uyghur: 'ug',
  yiddish: 'yi',
  dhivehi: 'dv',
  sorani: 'ckb',
  'kurdish (sorani)': 'ckb',
  chinese: 'zh',
  mandarin: 'zh',
  'chinese (simplified)': 'zh-Hans',
  'chinese (traditional)': 'zh-Hant',
  hindi: 'hi',
  japanese: 'ja',
  korean: 'ko',
  russian: 'ru',
  ukrainian: 'uk',
  vietnamese: 'vi',
  somali: 'so',
  'haitian creole': 'ht',
  bengali: 'bn',
  punjabi: 'pa',
  tamil: 'ta',
  telugu: 'te',
  turkish: 'tr',
  polish: 'pl',
  dutch: 'nl',
  swedish: 'sv',
  norwegian: 'no',
  danish: 'da',
  finnish: 'fi',
  greek: 'el',
  romanian: 'ro',
  hungarian: 'hu',
  czech: 'cs',
  slovak: 'sk',
  swahili: 'sw',
  indonesian: 'id',
  malay: 'ms',
  thai: 'th',
  tagalog: 'tl',
  filipino: 'fil',
  afrikaans: 'af',
  amharic: 'am',
  albanian: 'sq',
  armenian: 'hy',
  azerbaijani: 'az',
  basque: 'eu',
  belarusian: 'be',
  bosnian: 'bs',
  bulgarian: 'bg',
  catalan: 'ca',
  croatian: 'hr',
  estonian: 'et',
  georgian: 'ka',
  gujarati: 'gu',
  icelandic: 'is',
  irish: 'ga',
  kannada: 'kn',
  kazakh: 'kk',
  khmer: 'km',
  lao: 'lo',
  latvian: 'lv',
  lithuanian: 'lt',
  macedonian: 'mk',
  malayalam: 'ml',
  maltese: 'mt',
  marathi: 'mr',
  mongolian: 'mn',
  nepali: 'ne',
  serbian: 'sr',
  sinhala: 'si',
  slovenian: 'sl',
  uzbek: 'uz',
  welsh: 'cy',
  zulu: 'zu',
  acholi: 'ach',
  burmese: 'my',
  'chin (falam)': 'cfm',
  'chin (hakha)': 'cnh',
  dari: 'prs',
  esperanto: 'eo',
  hausa: 'ha',
  hmong: 'hmn',
  igbo: 'ig',
  karen: 'kar',
  kinyarwanda: 'rw',
  kirundi: 'rn',
  latin: 'la',
  lingala: 'ln',
  'maay maay': 'ymm',
  marshallese: 'mh',
  tigrinya: 'ti',
  yoruba: 'yo',
  hawaiian: 'haw',
  'ʻōlelo hawaiʻi': 'haw',
  'olelo hawaii': 'haw',
  quechua: 'qu',
  nahuatl: 'nah',
  maori: 'mi',
  'te reo māori': 'mi',
  samoan: 'sm',
  tahitian: 'ty',
  sanskrit: 'sa',
  ladino: 'lad',
  gaeilge: 'ga',
  kiswahili: 'sw',
  tibetan: 'bo',
  noongar: 'nys',
  kreyol: 'ht',
  'kreyòl ayisyen': 'ht',
  'yorùbá': 'yo',
  wolof: 'wo',
  akan: 'ak',
  twi: 'tw',
  romani: 'rom',
  baybayin: 'tl'
};
const glossaryLanguageInfo = value => {
  const original = typeof value === 'string' ? value.trim() : '';
  const canonical = input => {
    const tag = input.replace(/_/g, '-');
    if (!/^[a-z]{2,3}(?:-[a-z0-9]{1,8})*$/i.test(tag)) return '';
    try {
      return typeof Intl.getCanonicalLocales === 'function' ? Intl.getCanonicalLocales(tag)[0] || '' : tag;
    } catch (_) {
      return '';
    }
  };
  // An explicit tag wins over a host helper that resolves only its base.
  let tag = canonical(original);
  if (!tag && Object.prototype.hasOwnProperty.call(glossaryLanguageNames, original.toLowerCase())) tag = canonical(glossaryLanguageNames[original.toLowerCase()]);
  if (!tag) {
    try {
      const resolve = window.AlloModules?.ModuleScopeExtras?.getSpeechLangCode || window.getSpeechLangCode;
      const resolved = typeof resolve === 'function' ? canonical(String(resolve(original) || '')) : '';
      // The host returns English for unknown names; that is not evidence.
      if (resolved && !/^en(?:-|$)/i.test(resolved)) tag = resolved;
    } catch (_) {}
  }
  if (!tag) return {
    tag: '',
    dir: 'auto',
    language: '',
    script: '',
    region: ''
  };
  const parts = tag.split('-'),
    subtags = parts.slice(1);
  const extension = subtags.findIndex(part => part.length === 1);
  const core = extension < 0 ? subtags : subtags.slice(0, extension);
  const script = core.find(part => /^[a-z]{4}$/i.test(part)) || '';
  const region = core.find(part => /^[a-z]{2}$|^\d{3}$/i.test(part)) || '';
  const rtl = script ? /^(Arab|Hebr|Thaa|Nkoo|Adlm|Rohg|Syrc|Samr|Mand)$/i.test(script) : /^(ar|arc|he|iw|fa|prs|ur|ps|ku|ckb|sd|ug|yi|dv|syr|nqo)$/i.test(parts[0]);
  const dir = !script && /^(und|mul|zxx)$/i.test(parts[0]) ? 'auto' : rtl ? 'rtl' : 'ltr';
  return {
    tag,
    dir,
    language: parts[0],
    script,
    region
  };
};
function glossaryLanguageAttrs(value) {
  const info = glossaryLanguageInfo(value);
  // An unknown content language must not inherit the interface language.
  return {
    lang: info.tag,
    dir: info.dir
  };
}
function glossaryWordOrigin(item, definitionLanguage) {
  const saved = item?.etymologyByLang;
  const passages = saved && typeof saved === 'object' && !Array.isArray(saved) ? Object.entries(saved).filter(([language, prose]) => language.trim() && typeof prose === 'string' && prose.trim()) : [];
  const languageKey = value => glossaryLanguageInfo(value).tag.toLowerCase() || value.trim().toLowerCase();
  const preferred = passages.find(([language]) => language === definitionLanguage) || passages.find(([language]) => languageKey(language) === languageKey(definitionLanguage));
  const text = preferred ? preferred[1] : typeof item?.etymology === 'string' ? item.etymology : '';
  const original = preferred || passages.find(([, prose]) => prose.trim() === text.trim());
  return {
    text,
    language: original ? original[0] : definitionLanguage
  };
}

// Keep caught launch failures inspectable without attaching the lesson or audio.
// This also works when a newer glossary view is served to an older app shell.
function glossaryWordPracticeDiagnostic(error, wordCount, startedAt) {
  function diagnosticText(value, limit) {
    return (typeof value === 'string' ? value : '').replace(/data:[^\s"'<>]+/gi, '[embedded data]').replace(/(https?:\/\/[^\s?#"'<>]+)[?#][^\s"'<>)]*/gi, '$1').slice(0, limit);
  }
  var entry = window.__alloModuleRegistry?.WordPractice || {};
  var presenter = window.AlloModules?.WordPractice;
  var launcherAvailable = typeof window.__alloOpenWordPractice === 'function';
  var code = diagnosticText(error?.code, 100);
  return {
    feature: 'glossary-present-export',
    timestamp: new Date().toISOString(),
    phase: !launcherAvailable ? 'launcher' : /^allo-lazy-module-/.test(code) ? 'load-module' : 'open-presenter',
    error: {
      name: diagnosticText(error?.name, 100) || 'Error',
      code: code || 'word-practice-open-failed',
      message: diagnosticText(typeof error === 'string' ? error : error?.message, 800) || 'Unknown presentation error',
      stack: diagnosticText(error?.stack, 2400)
    },
    launcherAvailable: launcherAvailable,
    loaderAvailable: typeof window.__alloLazyWordPractice === 'function',
    ensureAvailable: typeof window.__alloEnsureLazyModule === 'function',
    build: {
      hash: diagnosticText(window.__alloBuildStamp?.hash, 100),
      surface: diagnosticText(window.__alloBuildStamp?.surface, 40)
    },
    online: typeof navigator !== 'undefined' ? navigator.onLine !== false : null,
    wordCount: wordCount,
    elapsedMs: Math.max(0, Date.now() - startedAt),
    module: {
      status: diagnosticText(entry.status, 40) || 'not-requested',
      registered: !!presenter,
      openAvailable: typeof presenter?.open === 'function',
      url: diagnosticText(entry.script?.src || entry.originalUrl, 500),
      fallbackUrl: diagnosticText(entry.fallbackScript?.src, 500)
    }
  };
}

// Image descriptions are tied to the displayed bytes, so replacing an image cannot
// accidentally retain the previous picture's description. Matches AltText.hashImage.
function getGlossaryImageAlt(item) {
  if (!item || item.imageDecorative === true || typeof item.imageAlt !== 'string') return '';
  if (item.imageAltHash) {
    const image = typeof item.image === 'string' ? item.image : '';
    let h = 0x811c9dc5;
    const mix = c => {
      h ^= c;
      h = Math.imul(h, 0x01000193) >>> 0;
    };
    String(image.length).split('').forEach(ch => mix(ch.charCodeAt(0)));
    const step = Math.max(1, Math.floor(image.length / 4096));
    for (let i = 0; i < image.length; i += step) mix(image.charCodeAt(i));
    const hash = 'img-' + image.length.toString(36) + '-' + h.toString(16).padStart(8, '0');
    if (hash !== item.imageAltHash) return '';
  }
  return item.imageAlt.trim();
}

// Lazy Lucide icon resolution from window.AlloIcons (populated by
// host at AlloFlowANTI.txt:4930). Avoids threading dozens of icon
// components as props. Mirrors view_timeline_module.js pattern.
var _lazyIcon = function (name) {
  return function (props) {
    var I = window.AlloIcons && window.AlloIcons[name];
    return I ? /*#__PURE__*/React.createElement(I, props) : null;
  };
};

// These helpers sit outside the component and get only `t`: a key it does not
// know (or echoes back) falls back to the English written here.
function dictText(t, key, fallback) {
  var value = typeof t === 'function' ? t(key) : '';
  return value && value !== key ? value : fallback;
}
function glossaryPopupStyle(point, widthRem) {
  var fontSize = 16;
  try {
    fontSize = parseFloat(window.getComputedStyle(document.documentElement).fontSize) || 16;
  } catch (_) {}
  var viewport = typeof window !== 'undefined' ? window.visualViewport : null;
  var vw = viewport && viewport.width > 0 ? viewport.width : typeof window !== 'undefined' ? window.innerWidth : 1024;
  var vh = viewport && viewport.height > 0 ? viewport.height : typeof window !== 'undefined' ? window.innerHeight : 768;
  var ox = viewport && Number.isFinite(viewport.offsetLeft) ? viewport.offsetLeft : 0;
  var oy = viewport && Number.isFinite(viewport.offsetTop) ? viewport.offsetTop : 0;
  var margin = 12;
  var width = Math.min(Math.round((widthRem || 20) * fontSize), Math.max(200, Math.floor(vw - margin * 2)));
  var left = Math.max(ox + margin, Math.min(ox + vw - width - margin, (Number(point?.x) || 100) - 20));
  var desiredTop = (Number(point?.y) || 100) + 10;
  var maxTop = Math.max(oy + margin, oy + vh - Math.min(340, Math.round(vh * 0.55)) - margin);
  var top = Math.max(oy + margin, Math.min(maxTop, desiredTop));
  var maxHeight = Math.max(160, Math.floor(oy + vh - top - margin));
  return {
    width: width + 'px',
    maxWidth: Math.max(200, Math.floor(vw - margin * 2)) + 'px',
    left: Math.round(left) + 'px',
    top: Math.round(top) + 'px',
    maxHeight: maxHeight + 'px',
    overflowY: 'auto',
    overflowWrap: 'anywhere'
  };
}

// Authoritative pronunciation row for the phonics popup: real Wiktionary recording
// + authoritative IPA, shown quietly beside the AI phonics. Pure fn; null when absent.
function renderPhonicsDictRow(phonicsData, t, playDictionaryAudio) {
  var d = phonicsData && phonicsData.dictionary;
  if (!d || !d.phonetic && !d.audio) return null;
  var row = [React.createElement('span', {
    key: 'lbl',
    className: 'text-xs font-bold text-emerald-700 uppercase tracking-wide'
  }, t('glossary.popups.dictionary') || 'Dictionary')];
  if (d.phonetic) row.push(React.createElement('span', {
    key: 'ipa',
    className: 'font-mono text-xs text-slate-600'
  }, d.phonetic));
  if (d.audio) row.push(React.createElement('button', {
    key: 'aud',
    type: 'button',
    onClick: function () {
      playDictionaryAudio(d.audio);
    },
    className: 'inline-flex min-h-11 items-center gap-1 text-xs font-semibold text-emerald-700 bg-white hover:bg-emerald-50 border border-emerald-300 rounded px-2.5 py-1 transition-colors',
    'aria-label': t('glossary.popups.hear_real') || 'Hear a real recording',
    title: t('glossary.popups.hear_real') || 'Hear a real recording'
  }, React.createElement(Volume2, {
    size: 12
  }), React.createElement('span', null, t('glossary.popups.real_audio') || 'Recording')));
  return React.createElement('div', {
    className: 'flex items-center gap-2 flex-wrap px-1'
  }, row);
}

// Dictionary details for English entries (2026-11-23). Syllables are computed at display
// time from the shared Word Sounds data (never stored); part of speech is the entry's own,
// else the offline dictionary's only part of speech for the word. Every read is optional.
function glossarySingleWord(term) {
  var word = String(term == null ? '' : term).trim();
  return /^[A-Za-z][A-Za-z'’-]*$/.test(word) ? word : '';
}
// The bank's senses for an entry: a single word, or a phrase (dictSense.phrase, or a multi-word term).
// Indexes match AlloVocabBank.senses()/phraseSenses(), which dictSense.index refers to.
// dictSense.list 'loader': the meanings came from dictionary_loader.js's own reader (no checked marks),
// and index counts the flattened lookupOfflineBank(word).meanings[*].definitions[*].
function glossaryLoaderSenses(word) {
  var AD = typeof window !== 'undefined' ? window.AlloDictionary : null,
    entry = null,
    out = [];
  try {
    entry = word && AD && typeof AD.lookupOfflineBank === 'function' ? AD.lookupOfflineBank(word) : null;
  } catch (_) {
    entry = null;
  }
  (entry && Array.isArray(entry.meanings) ? entry.meanings : []).forEach(function (m) {
    (m && Array.isArray(m.definitions) ? m.definitions : []).forEach(function (d) {
      out.push(d && typeof d.definition === 'string' && d.definition.trim() ? {
        word: word,
        pos: String(m.partOfSpeech || ''),
        def: d.definition,
        example: d.example || '',
        loader: true
      } : null);
    });
  });
  return out;
}
function glossaryVocabSenses(item) {
  var bank = typeof window !== 'undefined' ? window.AlloVocabBank : null;
  var term = String(item && item.term || '').trim(),
    info = item && item.dictSense;
  if (term && info && info.list === 'loader') return glossaryLoaderSenses(String(info.word || term).toLowerCase());
  if (!term || !bank) return [];
  var list = [];
  try {
    if ((info && info.phrase || /\s/.test(term)) && typeof bank.phraseSenses === 'function') list = bank.phraseSenses(info && info.phrase && info.word ? info.word : term) || [];else if (glossarySingleWord(term) && typeof bank.senses === 'function') list = bank.senses(term) || [];
  } catch (_) {
    list = [];
  }
  return Array.isArray(list) ? list.map(function (s) {
    return s && typeof s.def === 'string' && s.def.trim() ? s : null;
  }) : [];
}
// About a quarter of dictionary meanings are written around a blank ("A country's ___ is"). Same
// rule as the dictionary glossary builder (generate_dispatcher fillDictionaryBlank): a/an and capitals.
function glossaryFillBlank(def, word) {
  var value = String(def == null ? '' : def).trim(),
    term = String(word == null ? '' : word).trim();
  if (!term || !/_{2,}/.test(value)) return value;
  var article = glossaryArticleOnset(term) === 'vowel' ? 'an' : 'a';
  try {
    value = value.replace(/(^|[^\p{L}\p{M}])(an?)(\s+)(?=_{2,})/giu, function (m, before, found, space) {
      return before + (found[0] === 'A' ? article[0].toUpperCase() + article.slice(1) : article) + space;
    });
  } catch (_) {}
  return value.replace(/_{2,}/g, function (m, offset, whole) {
    return offset === 0 || /[.!?:]\s*$/.test(whole.slice(0, offset)) ? term.charAt(0).toUpperCase() + term.slice(1) : term;
  });
}
function glossarySyllables(term) {
  var word = glossarySingleWord(term);
  var mods = typeof window !== 'undefined' ? window.AlloModules || {} : {};
  var table = mods.SyllableTableEn;
  if (!/^[A-Za-z]{2,}$/.test(word) || !table || typeof table.lookup !== 'function') return null;
  var lower = word.toLowerCase(),
    lookupWord = lower,
    found = null;
  try {
    found = table.lookup(lower);
  } catch (_) {
    found = null;
  }
  if (!found && lower.length >= 4 && /s$/.test(lower) && !/(?:[sxz]|[cg]e|sh|ch|ss|us|is)s$/.test(lower)) {
    var singular = lower.slice(0, -1),
      baseFound = null;
    try {
      baseFound = table.lookup(singular);
    } catch (_) {
      baseFound = null;
    }
    if (baseFound && !baseFound.check && Array.isArray(baseFound.parts) && baseFound.parts.length >= 2 && baseFound.parts.join('').length === singular.length) {
      found = {
        parts: baseFound.parts.slice(0, -1).concat(baseFound.parts[baseFound.parts.length - 1] + 's'),
        check: false
      };
      lookupWord = singular;
    }
  }
  if (!found || found.check || !Array.isArray(found.parts) || found.parts.length < 2 || found.parts.join('').length !== word.length) return null;
  var parts = [],
    at = 0;
  found.parts.forEach(function (part) {
    parts.push(word.slice(at, at + part.length));
    at += part.length;
  });
  // Stress only when the data gives one pronunciation with one main stress per syllable.
  var stress = -1,
    pron = mods.WordSoundsPronunciations,
    patterns = null;
  try {
    patterns = pron && typeof pron.lookup === 'function' ? pron.lookup(lookupWord) : null;
  } catch (_) {
    patterns = null;
  }
  if (Array.isArray(patterns) && patterns.length === 1) {
    var pattern = String(patterns[0]);
    if (pattern.length === parts.length && pattern.split('1').length === 2) stress = pattern.indexOf('1');
  }
  // The small stress add-on (syllable_stress_en.js) wins; where the two disagree, no stress.
  var addon = mods.SyllableStressEn,
    fromAddon = -1;
  try {
    if (addon && typeof addon.stressIndex === 'function' && typeof addon.usable === 'function' && addon.usable(table)) {
      fromAddon = addon.stressIndex(lookupWord, table);
      stress = stress >= 0 && stress !== fromAddon ? -1 : fromAddon;
    }
  } catch (_) {
    stress = -1;
  }
  return {
    parts: parts,
    stress: stress
  };
}
function glossaryFallbackDecodeParts(term) {
  var word = glossarySingleWord(term);
  if (!/^[A-Za-z]{3,}$/.test(word)) return null;
  var lower = word.toLowerCase();
  // Multi-vowel orthographic chunk split (fallback when SyllableTableEn has no entry).
  var vowelMatches = lower.match(/[aeiouy]+/g) || [];
  if (vowelMatches.length >= 2) {
    var chunks = lower.match(/[^aeiouy]*[aeiouy]+(?:[^aeiouy](?![aeiouy]))*/g);
    if (Array.isArray(chunks) && chunks.length >= 2 && chunks.join('') === lower) {
      var out = [],
        pos = 0;
      chunks.forEach(function (c) {
        out.push(word.slice(pos, pos + c.length));
        pos += c.length;
      });
      return out;
    }
  }
  // Single-syllable Science-of-Reading onset + rime split (e.g. ship -> sh · ip, cat -> c · at).
  var onsetMatch = lower.match(/^([bcdfghjklmnpqrstvwxz]+)(?=[aeiouy])/);
  if (onsetMatch && onsetMatch[1].length > 0 && onsetMatch[1].length < word.length - 1) {
    return [word.slice(0, onsetMatch[1].length), word.slice(onsetMatch[1].length)];
  }
  return null;
}
function parseGlossarySyllableInput(raw) {
  return String(raw == null ? '' : raw).split(/[·•\-/|]+/).map(function (part) {
    return part.trim().slice(0, 32);
  }).filter(Boolean).slice(0, 16);
}
function glossaryCustomSyllables(item) {
  if (!item || !Array.isArray(item.syllables)) return null;
  var parts = item.syllables.map(function (p) {
    return String(p == null ? '' : p).trim();
  }).filter(Boolean).slice(0, 16);
  if (!parts.length) return null;
  var stress = Number.isInteger(item.stressedSyllable) && item.stressedSyllable >= 0 && item.stressedSyllable < parts.length ? item.stressedSyllable : -1;
  return {
    parts: parts,
    stress: stress
  };
}
function glossaryHasCustomPronunciation(item) {
  if (!item || typeof item !== 'object') return false;
  return !!(glossaryCustomSyllables(item) || Number.isInteger(item.stressedSyllable) || typeof item.phoneticSpelling === 'string' && item.phoneticSpelling.trim() || typeof item.transliteration === 'string' && item.transliteration.trim() || typeof item.ipa === 'string' && item.ipa.trim());
}
var GLOSSARY_POS_OPTIONS = ['noun', 'verb', 'adjective', 'adverb', 'pronoun', 'preposition', 'conjunction', 'interjection', 'determiner'];
function glossaryEntryPos(item) {
  var known = /^(noun|verb|adjective|adverb|pronoun|preposition|conjunction|interjection|determiner)$/;
  var own = String(item && (item.pos || item.partOfSpeech) || '').trim().toLowerCase();
  if (own) return known.test(own) ? own : '';
  var word = glossarySingleWord(item && item.term);
  if (!word) return '';
  var found = glossaryVocabSenses(item).filter(Boolean).map(function (s) {
    return String(s.pos || '');
  });
  if (!found.length) {
    try {
      var AD = window.AlloDictionary;
      var entry = AD && typeof AD.lookupOfflineBank === 'function' ? AD.lookupOfflineBank(word) : null;
      found = entry && Array.isArray(entry.meanings) ? entry.meanings.map(function (m) {
        return String(m && m.partOfSpeech || '');
      }) : [];
    } catch (_) {
      found = [];
    }
  }
  var kinds = found.filter(function (pos, i) {
    return found.indexOf(pos) === i;
  });
  return kinds.length === 1 && known.test(kinds[0]) ? kinds[0] : '';
}
function glossaryIsDictionaryEntry(item) {
  return !!item && (item.defSource === 'dictionary' || item.defSource === 'dictionary-edited');
}
// The dictionary's other checked meanings for the card back: never the one shown, no examples.
function glossaryOtherSenses(item, shownDef) {
  var term = String(item && item.term || '').trim();
  var skip = item && item.dictSense && typeof item.dictSense.index === 'number' && glossaryIsDictionaryEntry(item) ? item.dictSense.index : -1;
  var out = [];
  glossaryVocabSenses(item).forEach(function (s, i) {
    if (!s || out.length >= 3 || !s.checked || i === skip) return;
    var def = glossaryFillBlank(s.def, term);
    if (glossaryCloseMeaning(def, shownDef) || glossaryCloseMeaning(def, item.def)) return;
    if (out.some(function (o) {
      return glossaryCloseMeaning(o.def, def);
    })) return;
    out.push({
      pos: String(s.pos || ''),
      def: def
    });
  });
  return out;
}
// Credit for dictionary text (CC BY-SA 4.0 Wiktionary / CC BY 4.0 Open English WordNet).
// Sources come from the resource's own dictionary credit (saved by the dictionary glossary builder),
// else the loaded bank, else these; one line either way.
function glossaryDictionaryCredits(resource) {
  var fallback = [{
    set: 'Wiktionary',
    license: 'CC BY-SA 4.0',
    url: 'https://en.wiktionary.org',
    deed: 'https://creativecommons.org/licenses/by-sa/4.0/'
  }, {
    set: 'Open English WordNet',
    license: 'CC BY 4.0',
    url: 'https://en-word.net',
    deed: 'https://creativecommons.org/licenses/by/4.0/'
  }];
  var saved = Array.isArray(resource && resource.credits) ? resource.credits.find(function (c) {
    return c && c.kind === 'dictionary' && Array.isArray(c.sources) && c.sources.length;
  }) : null;
  var shared = saved ? saved.sources : typeof window !== 'undefined' && window.AlloVocabBank && Array.isArray(window.AlloVocabBank.credits) ? window.AlloVocabBank.credits : [];
  return fallback.map(function (credit) {
    var match = shared.find(function (c) {
      return c && typeof c.set === 'string' && c.set.indexOf(credit.set === 'Wiktionary' ? 'English Wiktionary' : credit.set) >= 0 && c.license === credit.license;
    });
    var safe = function (value, otherwise) {
      return typeof value === 'string' && /^https:\/\//.test(value) ? value : otherwise;
    };
    return match ? {
      set: credit.set,
      license: credit.license,
      url: safe(match.url, credit.url),
      deed: safe(match.deed, credit.deed)
    } : credit;
  });
}
// The same line as plain text with its addresses, for files that leave the app (the worksheet here).
function glossaryDictionaryCreditText(t, resource) {
  var sources = glossaryDictionaryCredits(resource).map(function (c) {
    return c.set + ', ' + c.url + ' (' + c.license + ', ' + c.deed + ')';
  }).join(' · ');
  var text = dictText(t, 'glossary.dictionary_credit', 'Some definitions are adapted from {sources}.');
  return text.indexOf('{sources}') >= 0 ? text.split('{sources}').join(sources) : text + ' ' + sources;
}
function addGlossaryWorksheetCredit(html, text) {
  if (typeof html !== 'string' || !text) return html;
  var line = '<p data-vocab-dictionary-credit="true" style="margin:2px 0;font-size:11px;overflow-wrap:anywhere">' + glossaryWsEscapeHtml(text) + '</p>';
  var footer = '<footer class="ws-credits">';
  if (html.indexOf(footer) >= 0) return html.replace(footer, function () {
    return footer + line;
  });
  var at = html.search(/<section class="(?:ws-key|answer-key)"/);
  if (at < 0) at = html.search(/<\/main>|<\/body>/i);
  var block = '<footer class="ws-credits" style="margin-top:18px;padding-top:8px;border-top:1px solid #808080">' + line + '</footer>';
  return at < 0 ? html + block : html.slice(0, at) + block + html.slice(at);
}
function renderGlossaryDictionaryCredit(t, className, linkClassName, resource) {
  var stop = function (e) {
    e.stopPropagation();
  };
  var text = dictText(t, 'glossary.dictionary_credit', 'Some definitions are adapted from {sources}.');
  var parts = text.split('{sources}');
  var links = [];
  glossaryDictionaryCredits(resource).forEach(function (c, i) {
    if (i) links.push(' · ');
    links.push(React.createElement('a', {
      key: 'set' + i,
      href: c.url,
      target: '_blank',
      rel: 'noopener noreferrer',
      onClick: stop,
      onMouseDown: stop,
      className: linkClassName
    }, c.set));
    links.push(' (', React.createElement('a', {
      key: 'lic' + i,
      href: c.deed,
      target: '_blank',
      rel: 'noopener noreferrer license',
      onClick: stop,
      onMouseDown: stop,
      className: linkClassName
    }, c.license), ')');
  });
  return React.createElement('p', {
    'data-glossary-dictionary-credit': 'true',
    className: className
  }, parts[0], parts.length > 1 ? null : ' ', links, parts.slice(1).join('{sources}'));
}

// Flashcard-back dictionary enrichment (example + part-of-speech + synonyms + real
// recording), sense-aligned to the card's lesson definition and read straight from the
// pre-warmed offline cache — collapsible so it never overloads the card. Returns null
// when unavailable (non-English / not cached / no aligned sense) so cards render as
// before. Only added to the English standard deck, not the language deck.
function renderFlashcardDictBack(item, t, flashcardDictAudioKey, playDictionaryAudio, resource, onFoldOpen) {
  if (!item || !item.term || !glossaryEnglishBase(resource, item)) return null;
  var AD = window.AlloDictionary;
  if (!AD || typeof AD.getCached !== 'function') return null;
  var entry = AD.getCached(item.term);
  if (!entry && glossaryIsDictionaryEntry(item) && typeof AD.lookupOfflineBank === 'function') {
    try {
      entry = AD.lookupOfflineBank(item.term);
    } catch (_) {
      entry = null;
    }
  }
  if (!entry) return null;
  // A sense counts as the lesson's only when it overlaps the lesson definition (not just
  // the word itself) and beats every other sense. Otherwise the first sense is shown,
  // labelled as not matched, so a different meaning never reads as the lesson's.
  var lessonDef = String(item.def || '').trim();
  var sense = null;
  if (lessonDef) {
    sense = typeof AD.matchPassageSense === 'function' ? AD.matchPassageSense(entry, lessonDef) : typeof AD.pickSense === 'function' ? AD.pickSense(entry, lessonDef) : null;
    if (sense && typeof sense.score === 'number' && sense.score <= 0) sense = null;
  }
  var senseMatched = !!(sense && sense.definition);
  if (!senseMatched && Array.isArray(entry.meanings)) {
    entry.meanings.some(function (m) {
      if (m && Array.isArray(m.definitions) && m.definitions[0] && m.definitions[0].definition) {
        sense = {
          partOfSpeech: m.partOfSpeech || '',
          definition: m.definitions[0].definition,
          example: m.definitions[0].example || ''
        };
        return true;
      }
      return false;
    });
  }
  var verifiedDef = sense ? sense.definition : '';
  var pos = sense ? sense.partOfSpeech : '';
  var example = sense ? sense.example : '';
  var syns = Array.isArray(entry.synonyms) ? entry.synonyms.slice(0, 4) : [];
  var audio = entry.audio;
  var sourceWord = entry.word || item.term;
  var safeEntryUrl = '';
  if (entry.sourceUrl) {
    try {
      var parsedSrc = new URL(String(entry.sourceUrl));
      if ((parsedSrc.protocol === 'https:' || parsedSrc.protocol === 'http:') && !parsedSrc.username && !parsedSrc.password) {
        safeEntryUrl = parsedSrc.href;
      }
    } catch (_) {}
  }
  var sourceUrl = safeEntryUrl || (sourceWord ? 'https://en.wiktionary.org/wiki/' + encodeURIComponent(sourceWord) : '');
  var sourceLabel = entry.source || 'Wiktionary';
  if (!verifiedDef && !pos && !example && !syns.length && !audio && !sourceUrl) return null;
  var stopCardControlEvent = function (e) {
    e.stopPropagation();
  };
  var audioKey = 'dict-' + String(sourceWord || item.term || '').toLowerCase();
  var isAudioPlaying = flashcardDictAudioKey === audioKey;
  var body = [];
  var btDict = function (s) {
    return typeof s === 'string' && typeof window !== 'undefined' && typeof window.__alloIsBionicOn === 'function' && window.__alloIsBionicOn() && typeof window.__alloBionicReact === 'function' ? window.__alloBionicReact(s) : s;
  };
  if (verifiedDef) body.push(React.createElement('p', {
    key: 'def',
    className: 'text-sm text-white leading-relaxed'
  }, pos ? React.createElement('span', {
    className: 'font-semibold text-white me-1'
  }, pos) : null, btDict(verifiedDef)));
  if (verifiedDef && !senseMatched) body.push(React.createElement('p', {
    key: 'unmatched',
    'data-dict-sense-unmatched': 'true',
    className: 'text-xs text-blue-50 leading-relaxed'
  }, btDict(dictText(t, 'glossary.dictionary_unmatched_note', "This is the dictionary's first meaning. It was not matched to this lesson's definition, so it may be a different sense of the word."))));
  if (example) body.push(React.createElement('p', {
    key: 'ex',
    className: 'text-xs text-blue-50 leading-relaxed italic'
  }, '"', btDict(example), '"'));
  if (syns.length) body.push(React.createElement('p', {
    key: 'sy',
    className: 'text-xs text-blue-50 mt-1'
  }, (t('glossary.popups.similar') || 'Similar') + ': ' + syns.join(', ')));
  if (audio) body.push(React.createElement('button', {
    key: 'au',
    type: 'button',
    'data-dict-audio-btn': 'true',
    onClick: function (e) {
      e.stopPropagation();
      playDictionaryAudio(audio, audioKey);
    },
    onMouseDown: stopCardControlEvent,
    onKeyDown: stopCardControlEvent,
    className: 'mt-2 inline-flex min-h-11 items-center gap-1.5 text-xs font-semibold text-blue-900 bg-blue-50 hover:bg-white border border-blue-200 rounded-full px-3 py-2 transition-all motion-reduce:transition-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-blue-600' + (isAudioPlaying ? ' ring-2 ring-white bg-white shadow-lg shadow-blue-950/20' : ''),
    'aria-label': t('glossary.popups.hear_real') || 'Hear a real recording'
  }, React.createElement(Volume2, {
    size: 12,
    className: isAudioPlaying ? 'animate-pulse motion-reduce:animate-none' : '',
    'aria-hidden': 'true'
  }), React.createElement('span', null, isAudioPlaying ? t('glossary.popups.playing') || 'Playing...' : t('glossary.popups.real_audio') || 'Recording')));
  // Display only: activities, the table and exports keep the one lesson definition.
  var otherSenses = glossaryOtherSenses(item, verifiedDef);
  if (otherSenses.length) body.push(React.createElement('details', {
    key: 'other',
    'data-dict-other-meanings': String(otherSenses.length),
    className: 'pt-2 mt-2 border-t border-blue-300/40 text-xs leading-relaxed text-blue-50',
    onClick: stopCardControlEvent,
    onMouseDown: stopCardControlEvent,
    onKeyDown: stopCardControlEvent
  }, React.createElement('summary', {
    className: 'min-h-11 cursor-pointer py-2 font-bold text-white select-none'
  }, dictText(t, 'glossary.other_meanings', 'Other meanings ({count})').split('{count}').join(String(otherSenses.length))), React.createElement('ol', {
    className: 'mt-1 space-y-1 list-decimal ps-5'
  }, otherSenses.map(function (s, i) {
    return React.createElement('li', {
      key: i,
      'data-dict-other-meaning': 'true'
    }, s.pos ? React.createElement('span', {
      className: 'font-semibold text-white me-1'
    }, s.pos) : null, btDict(s.def));
  }))));
  body.push(React.createElement('details', {
    key: 'src',
    'data-dict-source-fold': 'true',
    className: 'pt-2 mt-2 border-t border-blue-300/40 text-xs leading-snug text-blue-50',
    onClick: stopCardControlEvent,
    onMouseDown: stopCardControlEvent,
    onKeyDown: stopCardControlEvent
  }, React.createElement('summary', {
    className: 'min-h-11 cursor-pointer py-2 font-bold text-blue-50 select-none'
  }, t('common.resource')), React.createElement('p', {
    className: 'mt-1'
  }, dictText(t, 'glossary.verified_dictionary_note', 'Verified dictionary data from {source}, sense-matched against the lesson definition when possible and cached for offline reuse.').split('{source}').join(sourceLabel)), sourceUrl ? React.createElement('a', {
    href: sourceUrl,
    target: '_blank',
    rel: 'noopener noreferrer',
    onClick: function (e) {
      e.stopPropagation();
    },
    onMouseDown: stopCardControlEvent,
    onKeyDown: stopCardControlEvent,
    className: 'inline-flex mt-1 font-bold text-white underline decoration-blue-200 underline-offset-2 hover:text-blue-50',
    'aria-label': t('common.more_information') + ': ' + sourceWord
  }, t('common.more_information')) : null));
  return React.createElement('details', {
    'data-dict-fold': 'true',
    onToggle: function (e) {
      if (e.currentTarget.open && typeof onFoldOpen === 'function') onFoldOpen();
    },
    open: senseMatched || !verifiedDef,
    className: 'mt-3 rounded-xl bg-white/10 border border-blue-300/40 px-4 py-3 w-full text-start shadow-inner ring-1 ring-white/10',
    onClick: stopCardControlEvent,
    onMouseDown: stopCardControlEvent,
    onKeyDown: stopCardControlEvent
  }, React.createElement('summary', {
    className: 'min-h-11 cursor-pointer py-2 text-xs font-bold text-white uppercase select-none tracking-wide'
  }, senseMatched || !verifiedDef ? dictText(t, 'glossary.verified_dictionary', 'Verified dictionary') : dictText(t, 'glossary.dictionary_unmatched', 'Dictionary meaning (not matched to this lesson)')), React.createElement('div', {
    className: 'mt-2 space-y-1.5'
  }, body));
}
var ArrowDown = _lazyIcon('ArrowDown');
var Award = _lazyIcon('Award');
var Ban = _lazyIcon('Ban');
var Brain = _lazyIcon('Brain');
var CheckCircle = _lazyIcon('CheckCircle');
var CheckCircle2 = _lazyIcon('CheckCircle2');
var AlertCircle = _lazyIcon('AlertCircle');
var ChevronDown = _lazyIcon('ChevronDown');
var Copy = _lazyIcon('Copy');
var Download = _lazyIcon('Download');
var ExternalLink = _lazyIcon('ExternalLink');
var Eye = _lazyIcon('Eye');
var FileText = _lazyIcon('FileText');
var GalleryHorizontal = _lazyIcon('GalleryHorizontal');
var Gamepad2 = _lazyIcon('Gamepad2');
var GitMerge = _lazyIcon('GitMerge');
var Globe = _lazyIcon('Globe');
var ImageIcon = _lazyIcon('ImageIcon');
var Languages = _lazyIcon('Languages');
var ListChecks = _lazyIcon('ListChecks');
var MonitorPlay = _lazyIcon('MonitorPlay');
var MousePointerClick = _lazyIcon('MousePointerClick');
var Pencil = _lazyIcon('Pencil');
var Settings = _lazyIcon('Settings');
var Plus = _lazyIcon('Plus');
var Printer = _lazyIcon('Printer');
var RefreshCw = _lazyIcon('RefreshCw');
var Search = _lazyIcon('Search');
var Send = _lazyIcon('Send');
var Shuffle = _lazyIcon('Shuffle');
var Sparkles = _lazyIcon('Sparkles');
var StopCircle = _lazyIcon('StopCircle');
var Trash2 = _lazyIcon('Trash2');
var Volume2 = _lazyIcon('Volume2');
var X = _lazyIcon('X');
var XCircle = _lazyIcon('XCircle');
// ── Theme-safe hover surface for the term rows ───────────────────────────
// Measured (Chromium, .theme-dark, real computed styles): the term row
// carried `hover:bg-slate-50 focus-within:bg-slate-50` and NO base bg
// utility. The generated dark layer only emits selectors for base
// utilities, so the hover kept its light value (#f8fafc) while the row text
// was remapped to #f1f5f9. That is **1.05:1** on hover and 1.42:1 for the
// definition cell: exactly the 'row turns white and the text disappears'
// Aaron reported.
//
// Rows that DO carry a base bg utility were never affected, because the
// remap sets it !important and that beats the non-important hover rule.
// Only elements with no surface of their own are exposed.
//
// Done in CSS rather than by branching on the theme in JS: a hook reads the
// theme one frame late on first paint and re-renders the whole table on a
// theme change for something purely presentational. A stylesheet is right
// before the first paint and cannot drift from the theme class.
var GLOSSARY_HOVER_STYLE_ID = 'allo-glossary-hover-styles';
var GLOSSARY_HOVER_CSS = ['.allo-vghov-row:hover,.allo-vghov-row:focus-within{background-color:#f8fafc !important;}', '.theme-dark .allo-vghov-row:hover,.theme-dark .allo-vghov-row:focus-within{background-color:#334155 !important;}', '.theme-contrast .allo-vghov-row:hover,.theme-contrast .allo-vghov-row:focus-within{background-color:#000000 !important;outline:2px solid #ffff00;outline-offset:-2px;}', '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) .allo-vghov-row:hover,[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) .allo-vghov-row:focus-within{background-color:var(--allo-rt-surface-hover) !important;}', '[data-glossary-mobile-label]{display:none;}',
// Keep long source quotes wrapped cleanly inside their column without mid-word splits.
'[data-glossary-context-sentence]{min-width:0;max-width:100%;overflow-wrap:break-word;word-break:normal;hyphens:none;}', '[data-glossary-context-sentence] q{white-space:pre-wrap;}', '[data-flashcard-meaning]{min-width:0;max-width:100%;overflow-wrap:break-word;word-break:normal;hyphens:none;}', '[data-flashcard-face] [data-flashcard-speech-btn]{width:100%;max-width:100%;min-width:0;}', '[data-flashcard-face] [data-flashcard-speech-btn]>span{min-width:0;max-width:100%;overflow-wrap:break-word;word-break:normal;hyphens:none;}', '@media print{[data-glossary-word-list] tbody>tr{break-inside:avoid;page-break-inside:avoid;}[data-glossary-word-list]{padding-bottom:0 !important;}[data-glossary-word-list] thead{display:table-header-group !important;}[data-glossary-word-list] [role="toolbar"],[data-glossary-word-list] [data-glossary-mobile-label]{display:none !important;}}',
// Screen-only structured dictionary cards. Explicit table roles preserve
// accessible table semantics and @media print keeps the printable table.
'@media screen{', '[data-glossary-word-list]{container-type:inline-size;padding-bottom:5rem;scroll-margin-block-start:8px;}', '[data-glossary-skip]:focus{scroll-margin-block:8px;min-block-size:44px;max-inline-size:100%;overflow-wrap:anywhere;}',
// Let search and the full sort value wrap onto separate rows before their
// text gets clipped. The clear button only needs space during a search.
'[data-glossary-toolbar] [data-help-key="glossary_search"]{flex-basis:13rem;}', '[data-glossary-toolbar] [data-help-key="glossary_search"]>input{padding-inline:38px max(46px,2.75rem);}', '[data-glossary-toolbar] [data-help-key="glossary_search"]>input:placeholder-shown{padding-inline-end:10px;}', '[data-glossary-toolbar] [data-help-key="glossary_search"]>svg{inset-inline-start:12px;}', '[data-glossary-teacher] [data-glossary-tier-filter]{min-width:0;max-width:100%;flex-wrap:wrap;overflow-wrap:anywhere;}', '[data-glossary-teacher] [data-glossary-tier-filter] select{max-width:100%;}', '[data-glossary-toolbar] [data-glossary-search-feedback]>div{min-width:0;max-width:100%;overflow-wrap:anywhere;}', '[data-glossary-toolbar] [data-glossary-compact-toolbar]>button,[data-glossary-toolbar] [data-glossary-search-feedback] button{max-width:100%;overflow-wrap:anywhere;column-gap:6px;padding-inline:10px;}',
// Size the learner's menu to its translated options, even inside a narrow split pane.
// This leaves room for Practice alongside it when the two controls fit.
'[data-glossary-toolbar]:not([data-glossary-teacher]) [data-glossary-sort]{flex:1 1 max-content;flex-wrap:wrap;overflow-wrap:anywhere;}', '[data-glossary-toolbar]:not([data-glossary-teacher]) [data-glossary-sort] select{flex:1 0 auto;min-width:min(100%,8.5rem);padding-inline:.5em;}', '[data-glossary-toolbar] [data-help-key="glossary_search"]>input::placeholder{color:currentColor;opacity:.76;}', '[data-glossary-toolbar] [data-help-key="glossary_search"]>input::-webkit-search-cancel-button{display:none;}',
// Keep the phone search, word count, self-test and main teacher actions
// in reach. Reuse the same fields and values as the wide toolbar.
'[data-glossary-toolbar][data-glossary-teacher]{container:glossary-teacher / inline-size;}', '[data-glossary-toolbar] [data-glossary-options-toggle]:not(:focus){display:none;}', '@container glossary-teacher (max-width:38rem){', '[data-glossary-toolbar][data-glossary-teacher] [data-glossary-options-toggle]:not(:focus){display:inline-flex;}', '[data-glossary-teacher][data-options-open="false"] :is([data-glossary-sort],[data-glossary-tier-filter],[data-glossary-density-toggle],[data-help-key="glossary_edit"][aria-pressed="false"]):not(:focus-within){display:none;}', '[data-glossary-teacher][data-options-open="false"] [data-glossary-adjustment]:not(:focus-within):not(:has([aria-expanded="true"],[aria-busy="true"],[role="alert"])){display:none;}', '[data-glossary-teacher] :is([data-glossary-compact-toolbar],[data-glossary-search-feedback],[data-glossary-search-feedback]>div){gap:5px;}', '[data-glossary-teacher] [data-help-key="glossary_search"]{flex-basis:max(7rem,100% - 8.75rem);}', '[data-glossary-teacher] [data-glossary-compact-toolbar]>button,[data-glossary-teacher] [data-glossary-search-feedback] button{column-gap:4px;padding-inline:6px;}', '[data-glossary-teacher] [data-glossary-search-feedback]{margin-block-start:5px;padding-block-start:5px;}', '[data-glossary-teacher]>section{margin-bottom:8px;}', '[data-glossary-teacher] [data-glossary-options-active]{text-decoration:underline;text-underline-offset:3px;}', '[data-glossary-quick]>section{display:flex;align-items:center;flex-wrap:wrap;gap:5px;margin-bottom:0;}', '[data-glossary-quick] :is([data-glossary-compact-toolbar],[data-glossary-search-feedback],[data-glossary-search-feedback]>div){display:contents;}', '[data-glossary-quick] [data-glossary-export-toggle]{min-width:44px;}', '[data-glossary-quick] [data-glossary-export-toggle] :is(span,svg:last-child){display:none;}', '[data-glossary-quick] [data-glossary-result-count]{flex:auto;min-width:0;overflow-wrap:anywhere;text-align:center;}', '[data-glossary-quick] [data-glossary-inline-study]{margin-inline-start:auto;}', '[data-glossary-teacher] [data-glossary-result-short]{display:none;}', '}', '@container glossary-teacher (max-width:21rem){', '[data-glossary-teacher] :is([data-help-key="glossary_search"],[data-help-key="glossary_edit"])>svg,[data-glossary-teacher] :is([data-glossary-density-toggle],[data-glossary-inline-study])>span[aria-hidden]{display:none;}', '[data-glossary-teacher] [data-help-key="glossary_search"]>input{padding-inline-start:8px;}', '[data-glossary-quick] [data-glossary-result-short]{display:inline;flex:auto;text-align:center;}', '[data-glossary-quick] [data-glossary-result-count]{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);}', '}', '[data-glossary-toolbar]:not([data-glossary-teacher])>section{padding-inline:min(.5rem,8px);}', '[data-glossary-toolbar]:not([data-glossary-teacher]) [data-glossary-compact-toolbar]{container:glossary-filters / inline-size;}',
// At high zoom the magnifier competes with the label. Keep the clear button usable.
'@container glossary-filters (max-width:11rem){', '[data-glossary-toolbar] [data-help-key="glossary_search"]>svg{display:none;}', '[data-glossary-toolbar] [data-help-key="glossary_search"]>input{padding-inline:8px max(46px,2.75rem);}', '[data-glossary-toolbar] [data-help-key="glossary_search"]>input:placeholder-shown{padding-inline-end:8px;}', '[data-glossary-toolbar]:not([data-glossary-teacher]) [data-glossary-sort] select{padding-inline:6px;}', '}', '@media(max-width:639px){', '[data-glossary-view="true"]>[data-glossary-toolbar]+:not([hidden]){margin-block-start:8px;}', '[data-glossary-toolbar]:not([data-glossary-teacher]) [data-glossary-sort] select,[data-glossary-toolbar]:not([data-glossary-teacher]) [data-help-key="glossary_search"]>input{font-size:max(16px,.875rem);}', '[data-glossary-teacher] [data-glossary-sort]{flex-basis:14.5rem;flex-wrap:wrap;overflow-wrap:anywhere;}', '[data-glossary-teacher] [data-glossary-sort] select{flex:1 1 auto;min-width:min(100%,11.75rem);padding-inline:.5em;}', '}', '[data-glossary-word-list] table,[data-glossary-word-list] thead,[data-glossary-word-list] tbody{display:block;width:100%;min-width:0;border-collapse:separate;}', '[data-glossary-word-list] thead[data-glossary-thead-visible="false"]{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0;}', '[data-glossary-word-list] thead th:not([data-glossary-selection]){position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0;}', '[data-glossary-word-list] thead th[data-glossary-selection]{box-sizing:border-box;display:block;width:100%;padding:10px 16px;margin-bottom:12px;border:1px solid var(--allo-rt-border,#cbd5e1);border-radius:12px;background-color:var(--allo-rt-surface,#f8fafc);}', '[data-glossary-word-list] thead th[data-glossary-selection]>div{flex-direction:row;justify-content:flex-start;gap:10px;}', '[data-glossary-word-list] tbody{display:flex;flex-direction:column;gap:14px;border:0;}', '[data-glossary-word-list] tbody>tr{display:grid;grid-template-columns:minmax(0,1fr);width:100%;min-width:0;border:1px solid #cbd5e1;border-color:var(--allo-rt-border,#cbd5e1);border-radius:14px;overflow:hidden;background-color:var(--allo-rt-surface-raised,#ffffff);box-shadow:0 1px 3px rgba(15,23,42,0.06);}', '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-glossary-word-list] tbody>tr{border-color:color-mix(in srgb,var(--allo-rt-border,#cbd5e1) 52%,transparent);}', '.theme-dark [data-glossary-word-list] tbody>tr{background-color:#1e293b;border-color:#475569;box-shadow:0 1px 4px rgba(2,6,23,0.35);}', '.theme-contrast [data-glossary-word-list] tbody>tr{background-color:#000000;border:2px solid #ffff00;box-shadow:none;}', '[data-glossary-word-list] tbody>tr>td{box-sizing:border-box;display:block;width:100%;min-width:0;max-width:100%;padding:14px 16px;border:0;overflow-wrap:break-word;word-break:normal;hyphens:none;background-color:transparent;}', '[data-glossary-word-list] tbody>tr>td[data-glossary-selection]{padding:10px 16px;background-color:var(--allo-rt-surface,#f8fafc);border-bottom:1px solid #e2e8f0;border-bottom-color:color-mix(in srgb,var(--allo-rt-border,#cbd5e1) 42%,transparent);text-align:start;}', '[data-glossary-word-list] tbody>tr>td[data-glossary-term]{background-color:var(--allo-rt-surface,#f8fafc);border-bottom:1px solid #e2e8f0;border-bottom-color:color-mix(in srgb,var(--allo-rt-border,#cbd5e1) 42%,transparent);}', '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-glossary-word-list] tbody>tr>td[data-glossary-term],[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-glossary-word-list] tbody>tr>td[data-glossary-selection]{background-color:color-mix(in srgb,var(--allo-rt-surface-muted,#f1f5f9) 45%,var(--allo-rt-surface-raised,#ffffff));}', '.theme-dark [data-glossary-word-list] tbody>tr>td[data-glossary-term],.theme-dark [data-glossary-word-list] tbody>tr>td[data-glossary-selection]{background-color:#0f172a;border-bottom-color:#334155;}', '.theme-contrast [data-glossary-word-list] tbody>tr>td[data-glossary-term],.theme-contrast [data-glossary-word-list] tbody>tr>td[data-glossary-selection]{background-color:#000000;border-bottom-color:#ffff00;}', '[data-glossary-word-list] tbody>tr>td[data-glossary-translation]{border-top:1px solid #e2e8f0;border-top-color:color-mix(in srgb,var(--allo-rt-border,#cbd5e1) 42%,transparent);}', '.theme-dark [data-glossary-word-list] tbody>tr>td[data-glossary-translation]{border-top-color:#334155;}', '.theme-contrast [data-glossary-word-list] tbody>tr>td[data-glossary-translation]{border-top-color:#ffff00;}', '[data-glossary-word-list] td div{min-width:0;max-width:100%;}', '[data-glossary-word-list] td img{max-width:100%;}', '[data-glossary-word-list] button[data-glossary-image-zoom]{border:0 !important;padding:0 !important;background-color:transparent !important;box-shadow:none !important;}', '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="highContrast"]) [data-glossary-word-list] [role="toolbar"] button:not([data-glossary-icon-btn="true"]){border-color:color-mix(in srgb,var(--allo-rt-border,#cbd5e1) 36%,transparent) !important;}', '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="highContrast"]) [data-glossary-word-list] [role="toolbar"] button:not([data-glossary-icon-btn="true"]):hover:not(:disabled){border-color:var(--allo-rt-border,#cbd5e1) !important;}', '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="highContrast"]) [data-glossary-word-list] td img{border-color:color-mix(in srgb,var(--allo-rt-border,#cbd5e1) 48%,transparent) !important;}', '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="highContrast"]) [data-glossary-toolbar] :where(section,[role="group"],[data-glossary-search-feedback]){border-color:color-mix(in srgb,var(--allo-rt-border,#cbd5e1) 48%,transparent) !important;}', '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-glossary-word-list] td details:not([data-glossary-etymology-editor]):not([data-glossary-pronunciation-editor]):not([data-glossary-etymology-read="true"]){background-color:transparent !important;border:0 !important;padding:0 !important;}', '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-glossary-word-list] td details:not([data-glossary-etymology-editor]):not([data-glossary-pronunciation-editor]):not([data-glossary-etymology-read="true"])[open]{background-color:color-mix(in srgb,var(--allo-rt-surface-muted,#f1f5f9) 42%,var(--allo-rt-surface-raised,#ffffff)) !important;border:1px solid color-mix(in srgb,var(--allo-rt-border,#cbd5e1) 42%,transparent) !important;border-radius:10px;padding:8px 10px !important;}', '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="highContrast"]) [data-glossary-word-list] :where([data-glossary-etymology-read="true"],[data-glossary-study-actions]){border-top-color:color-mix(in srgb,var(--allo-rt-border,#cbd5e1) 48%,transparent) !important;}', '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="highContrast"]) [data-glossary-word-list] td details[data-glossary-etymology-read="true"]{background-color:transparent !important;border-inline:0 !important;border-bottom:0 !important;border-radius:0 !important;padding-inline:0 !important;padding-bottom:0 !important;}', '[data-glossary-image-lightbox="true"] [role="dialog"],[data-glossary-phonics-popup="true"][role="dialog"],dialog[data-glossary-image-dialog="true"][open]{background-color:var(--allo-rt-surface-raised,#ffffff) !important;color:var(--allo-rt-fg,#0f172a) !important;border-color:var(--allo-rt-border,#cbd5e1) !important;}', 'dialog[data-glossary-image-dialog="true"][open] button[aria-pressed="true"]{background-color:#4338ca !important;color:#ffffff !important;border-color:#3730a3 !important;}', '.theme-dark [data-glossary-image-lightbox="true"] [role="dialog"],.theme-dark [data-glossary-phonics-popup="true"][role="dialog"],.theme-dark dialog[data-glossary-image-dialog="true"][open]{background-color:#1e293b !important;color:#f1f5f9 !important;border-color:#475569 !important;}', '.theme-contrast [data-glossary-image-lightbox="true"] [role="dialog"],.theme-contrast [data-glossary-phonics-popup="true"][role="dialog"],.theme-contrast dialog[data-glossary-image-dialog="true"][open]{background-color:#000000 !important;color:#ffff00 !important;border:2px solid #ffff00 !important;}', '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-glossary-image-lightbox="true"] [role="dialog"],[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-glossary-phonics-popup="true"][role="dialog"],[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) dialog[data-glossary-image-dialog="true"][open]{background-color:var(--allo-rt-surface-raised,#ffffff) !important;color:var(--allo-rt-fg,#0f172a) !important;border-color:var(--allo-rt-border,#cbd5e1) !important;}',
// A light reading theme inside the dark or high-contrast app: the card is light, so the app's pale text must not reach it.
'.allo-rt-light [data-glossary-image-lightbox="true"][data-glossary-image-lightbox] [role="dialog"][aria-modal="true"] :is(h3,p,div,span,strong,button){color:var(--allo-rt-fg,#0f172a) !important;}', '.allo-rt-light [data-glossary-image-lightbox="true"][data-glossary-image-lightbox] [role="dialog"][aria-modal="true"] button{background-color:var(--allo-rt-surface,#ffffff) !important;border-color:var(--allo-rt-border,#cbd5e1) !important;}', '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) dialog[data-glossary-image-dialog="true"][open] :where(h2,label,span){color:var(--allo-rt-fg,#0f172a) !important;}', '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) dialog[data-glossary-image-dialog="true"][open] p{color:var(--allo-rt-muted,var(--allo-rt-fg,#475569)) !important;}', '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) dialog[data-glossary-image-dialog="true"][open] [role="alert"]{color:var(--allo-rt-err,#b21f24) !important;}', '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) dialog[data-glossary-image-dialog="true"][open] a{color:var(--allo-rt-link,#1e4ed2) !important;}', '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) dialog[data-glossary-image-dialog="true"][open] :where(input,textarea){background-color:var(--allo-rt-surface,#fff3e8) !important;color:var(--allo-rt-fg,#0f172a) !important;border-color:var(--allo-rt-border,#cbd5e1) !important;}', '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) dialog[data-glossary-image-dialog="true"][open] button{background-color:var(--allo-rt-surface,#fff3e8) !important;color:var(--allo-rt-fg,#0f172a) !important;border-color:color-mix(in srgb,var(--allo-rt-border,#cbd5e1) 65%,transparent) !important;}', '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) dialog[data-glossary-image-dialog="true"][open] button:hover:not(:disabled){background-color:var(--allo-rt-surface-hover,#f2cfb4) !important;color:var(--allo-rt-fg,#0f172a) !important;}', '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) dialog[data-glossary-image-dialog="true"][open] button[aria-pressed="true"]{background-color:var(--allo-rt-fg,#432714) !important;color:var(--allo-rt-surface-raised,#ffffff) !important;border-color:var(--allo-rt-fg,#432714) !important;}', '[data-reading-theme="dark"] dialog[data-glossary-image-dialog="true"][open] button[aria-pressed="true"]{background-color:#4338ca !important;color:#ffffff !important;border-color:#818cf8 !important;}', '[data-reading-theme="highContrast"] dialog[data-glossary-image-dialog="true"][open] button{background-color:#000000 !important;color:#ffff00 !important;border:2px solid #ffff00 !important;}', '[data-reading-theme="highContrast"] dialog[data-glossary-image-dialog="true"][open] button:hover:not(:disabled),[data-reading-theme="highContrast"] dialog[data-glossary-image-dialog="true"][open] button[aria-pressed="true"]{background-color:#ffff00 !important;color:#000000 !important;border-color:#ffff00 !important;}', '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) dialog[data-glossary-image-dialog="true"][open] .grid>div{background-color:var(--allo-rt-surface,#fff3e8) !important;border-color:color-mix(in srgb,var(--allo-rt-border,#cbd5e1) 52%,transparent) !important;}', '.theme-dark dialog[data-glossary-image-dialog="true"][open] :where(h2,label,span){color:#f8fafc !important;}', '.theme-dark dialog[data-glossary-image-dialog="true"][open] p{color:#cbd5e1 !important;}', '.theme-dark dialog[data-glossary-image-dialog="true"][open] [role="alert"]{color:#fca5a5 !important;}', '.theme-dark dialog[data-glossary-image-dialog="true"][open] a{color:#93c5fd !important;}', '.theme-dark dialog[data-glossary-image-dialog="true"][open] :where(input,textarea){background-color:#0f172a !important;color:#f8fafc !important;border-color:#64748b !important;}', '.theme-dark dialog[data-glossary-image-dialog="true"][open] button{background-color:#0f172a !important;color:#f8fafc !important;border-color:#64748b !important;}', '.theme-dark dialog[data-glossary-image-dialog="true"][open] button:hover:not(:disabled){background-color:#334155 !important;color:#ffffff !important;}', '.theme-dark dialog[data-glossary-image-dialog="true"][open] button[aria-pressed="true"]{background-color:#4338ca !important;color:#ffffff !important;border-color:#818cf8 !important;}', '.theme-dark dialog[data-glossary-image-dialog="true"][open] .grid>div{background-color:#0f172a !important;border-color:#475569 !important;}', '.theme-contrast dialog[data-glossary-image-dialog="true"][open] :where(h2,p,label,span,a){color:#ffff00 !important;}', '.theme-contrast dialog[data-glossary-image-dialog="true"][open] [role="alert"]{color:#ff8080 !important;}', '.theme-contrast dialog[data-glossary-image-dialog="true"][open] :where(input,textarea,.grid>div){background-color:#000000 !important;color:#ffff00 !important;border-color:#ffff00 !important;}', '.theme-contrast dialog[data-glossary-image-dialog="true"][open] button{background-color:#000000 !important;color:#ffff00 !important;border:2px solid #ffff00 !important;}', '.theme-contrast dialog[data-glossary-image-dialog="true"][open] button:hover:not(:disabled),.theme-contrast dialog[data-glossary-image-dialog="true"][open] button[aria-pressed="true"]{background-color:#ffff00 !important;color:#000000 !important;}', '.theme-contrast dialog[data-glossary-image-dialog="true"][open] button:hover:not(:disabled) span,.theme-contrast dialog[data-glossary-image-dialog="true"][open] button[aria-pressed="true"] span{color:inherit !important;}', '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-glossary-phonics-popup="true"][role="dialog"] [data-phonics-panel="true"]{background-color:var(--allo-rt-surface,#fff3e8) !important;border-color:color-mix(in srgb,var(--allo-rt-border,#cbd5e1) 52%,transparent) !important;color:var(--allo-rt-fg,#0f172a) !important;}', '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-glossary-phonics-popup="true"] :where(#glossary-phonics-popup-title,p,div,span){color:var(--allo-rt-fg,#0f172a) !important;}', '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-glossary-phonics-popup="true"] [data-phonics-label="true"]{color:var(--allo-rt-muted,var(--allo-rt-fg,#475569)) !important;}', '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-glossary-phonics-popup="true"] [data-phonics-dot="true"]{color:var(--allo-rt-ok,#126836) !important;}', '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-glossary-phonics-popup="true"] [data-phonics-syllable="true"]{background-color:var(--allo-rt-surface-raised,#ffffff) !important;border-color:color-mix(in srgb,var(--allo-rt-border,#cbd5e1) 65%,transparent) !important;color:var(--allo-rt-fg,#0f172a) !important;}', '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-glossary-phonics-popup="true"] [data-phonics-stressed="true"]{background-color:color-mix(in srgb,var(--allo-rt-ok,#126836) 14%,var(--allo-rt-surface-raised,#ffffff)) !important;border-color:var(--allo-rt-ok,#126836) !important;color:var(--allo-rt-fg,#0f172a) !important;}', '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-glossary-phonics-popup="true"] :where([data-phonics-close="true"],[data-phonics-retry="true"]){background-color:var(--allo-rt-surface,#fff3e8) !important;border:1px solid color-mix(in srgb,var(--allo-rt-border,#cbd5e1) 65%,transparent) !important;color:var(--allo-rt-fg,#0f172a) !important;}', '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-glossary-phonics-popup="true"] :where([data-phonics-close="true"],[data-phonics-retry="true"]):hover:not(:disabled){background-color:var(--allo-rt-surface-hover,#f2cfb4) !important;color:var(--allo-rt-fg,#0f172a) !important;}', '[data-reading-theme="highContrast"] [data-glossary-phonics-popup="true"] :where([data-phonics-close="true"],[data-phonics-retry="true"],[data-phonics-replay="true"]){background-color:#000000 !important;border:2px solid #ffff00 !important;color:#ffff00 !important;}', '[data-reading-theme="highContrast"] [data-glossary-phonics-popup="true"] :where([data-phonics-close="true"],[data-phonics-retry="true"],[data-phonics-replay="true"]):hover:not(:disabled){background-color:#ffff00 !important;color:#000000 !important;}', '[data-reading-theme="highContrast"] [data-glossary-phonics-popup="true"] [data-phonics-stressed="true"]{background-color:#003300 !important;border-color:#00ff00 !important;color:#00ff00 !important;}', '.theme-dark [data-glossary-phonics-popup="true"] [data-phonics-panel="true"]{background-color:#0f172a !important;border-color:#334155 !important;color:#f1f5f9 !important;}', '.theme-dark [data-glossary-phonics-popup="true"] #glossary-phonics-popup-title{color:#6ee7b7 !important;}', '.theme-dark [data-glossary-phonics-popup="true"] :where(p,div,span){color:#f1f5f9 !important;}', '.theme-dark [data-glossary-phonics-popup="true"] [data-phonics-label="true"]{color:#cbd5e1 !important;}', '.theme-dark [data-glossary-phonics-popup="true"] [data-phonics-dot="true"]{color:#34d399 !important;}', '.theme-dark [data-glossary-phonics-popup="true"] [data-phonics-syllable="true"]{background-color:#1e293b !important;border-color:#64748b !important;color:#f8fafc !important;}', '.theme-dark [data-glossary-phonics-popup="true"] [data-phonics-stressed="true"]{background-color:#064e3b !important;border-color:#34d399 !important;color:#a7f3d0 !important;}', '.theme-dark [data-glossary-phonics-popup="true"] :where([data-phonics-close="true"],[data-phonics-retry="true"]){background-color:#0f172a !important;border:1px solid #64748b !important;color:#f8fafc !important;}', '.theme-dark [data-glossary-phonics-popup="true"] :where([data-phonics-close="true"],[data-phonics-retry="true"]):hover:not(:disabled){background-color:#334155 !important;color:#ffffff !important;}', '.theme-contrast [data-glossary-phonics-popup="true"] [data-phonics-panel="true"]{background-color:#000000 !important;border-color:#ffff00 !important;color:#ffff00 !important;}', '.theme-contrast [data-glossary-phonics-popup="true"] :where(#glossary-phonics-popup-title,p,div,span,[data-phonics-label="true"],[data-phonics-dot="true"]){color:#ffff00 !important;}', '.theme-contrast [data-glossary-phonics-popup="true"] [data-phonics-syllable="true"]{background-color:#000000 !important;border-color:#ffff00 !important;color:#ffff00 !important;}', '.theme-contrast [data-glossary-phonics-popup="true"] [data-phonics-stressed="true"]{background-color:#003300 !important;border-color:#00ff00 !important;color:#00ff00 !important;}', '.theme-contrast [data-glossary-phonics-popup="true"] :where([data-phonics-close="true"],[data-phonics-retry="true"],[data-phonics-replay="true"]){background-color:#000000 !important;border:2px solid #ffff00 !important;color:#ffff00 !important;}', '.theme-contrast [data-glossary-phonics-popup="true"] :where([data-phonics-close="true"],[data-phonics-retry="true"],[data-phonics-replay="true"]):hover:not(:disabled){background-color:#ffff00 !important;color:#000000 !important;}',
// Image Lightbox inner surfaces across Reading Themes, Dark and High-Contrast.
'[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-glossary-image-lightbox="true"] :where(#glossary-image-lightbox-title,p,strong,[data-glossary-lightbox-counter]){color:var(--allo-rt-fg,#0f172a) !important;}', '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-glossary-image-lightbox="true"] :where([data-glossary-lightbox-lang="true"],[data-glossary-lightbox-example] span){color:var(--allo-rt-link,#1e4ed2) !important;}', '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-glossary-image-lightbox="true"] [data-glossary-lightbox-frame="true"]{background-color:var(--allo-rt-surface,#fff3e8) !important;border-color:color-mix(in srgb,var(--allo-rt-border,#cbd5e1) 52%,transparent) !important;}', '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-glossary-image-lightbox="true"] :where([data-glossary-lightbox-example],[data-glossary-lightbox-etymology],[data-glossary-lightbox-translation],[data-glossary-lightbox-nav]){border-top-color:color-mix(in srgb,var(--allo-rt-border,#cbd5e1) 45%,transparent) !important;}', '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-glossary-image-lightbox="true"] button{background-color:var(--allo-rt-surface,#fff3e8) !important;border:1px solid color-mix(in srgb,var(--allo-rt-border,#cbd5e1) 60%,transparent) !important;color:var(--allo-rt-fg,#0f172a) !important;}', '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-glossary-image-lightbox="true"] button:hover:not(:disabled){background-color:var(--allo-rt-surface-hover,#f2cfb4) !important;color:var(--allo-rt-fg,#0f172a) !important;}', '[data-reading-theme="highContrast"] [data-glossary-image-lightbox="true"] button{background-color:#000000 !important;border:2px solid #ffff00 !important;color:#ffff00 !important;}', '[data-reading-theme="highContrast"] [data-glossary-image-lightbox="true"] button:hover:not(:disabled){background-color:#ffff00 !important;color:#000000 !important;}', '.theme-dark [data-glossary-image-lightbox="true"] :where(#glossary-image-lightbox-title,p,strong){color:#f8fafc !important;}', '.theme-dark [data-glossary-image-lightbox="true"] [data-glossary-lightbox-counter]{color:#cbd5e1 !important;}', '.theme-dark [data-glossary-image-lightbox="true"] :where([data-glossary-lightbox-lang="true"],[data-glossary-lightbox-example] span){color:#93c5fd !important;}', '.theme-dark [data-glossary-image-lightbox="true"] [data-glossary-lightbox-frame="true"]{background-color:#0f172a !important;border-color:#334155 !important;}', '.theme-dark [data-glossary-image-lightbox="true"] :where([data-glossary-lightbox-example],[data-glossary-lightbox-etymology],[data-glossary-lightbox-translation],[data-glossary-lightbox-nav]){border-top-color:#334155 !important;}', '.theme-dark [data-glossary-image-lightbox="true"] button{background-color:#0f172a !important;border:1px solid #64748b !important;color:#f8fafc !important;}', '.theme-dark [data-glossary-image-lightbox="true"] button:hover:not(:disabled){background-color:#334155 !important;color:#ffffff !important;}', '.theme-contrast [data-glossary-image-lightbox="true"] :where(#glossary-image-lightbox-title,p,strong,span,[data-glossary-lightbox-counter],[data-glossary-lightbox-lang="true"]){color:#ffff00 !important;}', '.theme-contrast [data-glossary-image-lightbox="true"] [data-glossary-lightbox-frame="true"]{background-color:#000000 !important;border-color:#ffff00 !important;}', '.theme-contrast [data-glossary-image-lightbox="true"] :where([data-glossary-lightbox-example],[data-glossary-lightbox-etymology],[data-glossary-lightbox-translation],[data-glossary-lightbox-nav]){border-top-color:#ffff00 !important;}', '.theme-contrast [data-glossary-image-lightbox="true"] button{background-color:#000000 !important;border:2px solid #ffff00 !important;color:#ffff00 !important;}', '.theme-contrast [data-glossary-image-lightbox="true"] button:hover:not(:disabled){background-color:#ffff00 !important;color:#000000 !important;}', '.theme-contrast [data-glossary-image-lightbox="true"] button:hover:not(:disabled) span{color:inherit !important;}',
// Main Glossary Toolbar, Disclosure Panels, Add-Language Bar, Dictionary Credit & Study Empty State.
'[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-glossary-toolbar]>section{background-color:var(--allo-rt-surface,#fff3e8) !important;border-color:color-mix(in srgb,var(--allo-rt-border,#cbd5e1) 55%,transparent) !important;color:var(--allo-rt-fg,#0f172a) !important;}', '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-glossary-toolbar] :where(#glossary-export-tools,#glossary-toolbar-tools [role="group"],#glossary-games-tools,#glossary-teacher-tools,#glossary-health-connection-help,[data-glossary-compact-toolbar] [role="group"]),[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) :where([data-glossary-add-language],[data-glossary-dictionary-credit="true"]){background-color:var(--allo-rt-surface-raised,#ffffff) !important;border-color:color-mix(in srgb,var(--allo-rt-border,#cbd5e1) 52%,transparent) !important;color:var(--allo-rt-fg,#0f172a) !important;}', '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-glossary-toolbar] :where(h2,p,label,strong,[data-glossary-result-count],[data-glossary-udl-goal],#glossary-tier-help),[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) :where([data-glossary-dictionary-credit="true"],[data-glossary-study-empty="true"] p){color:var(--allo-rt-fg,#0f172a) !important;}', '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-glossary-toolbar] :where(#glossary-presentation-help,#glossary-audio-prep-help,#glossary-audio-prep-status,[data-glossary-game-grid] button span span:last-child){color:var(--allo-rt-muted,var(--allo-rt-fg,#475569)) !important;}', '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-glossary-toolbar] [data-glossary-shared-scope-note="true"],[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-glossary-dictionary-credit="true"] a{color:var(--allo-rt-link,#1e4ed2) !important;}', '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-glossary-toolbar] :where(input[type="search"],select),[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-glossary-add-language] input{background-color:var(--allo-rt-surface-raised,#ffffff) !important;color:var(--allo-rt-fg,#0f172a) !important;border-color:color-mix(in srgb,var(--allo-rt-border,#cbd5e1) 65%,transparent) !important;}', '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-glossary-toolbar] [data-help-key="glossary_search"] svg{color:var(--allo-rt-muted,var(--allo-rt-fg,#475569)) !important;}', '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-glossary-toolbar] #glossary-teacher-tools label{background-color:var(--allo-rt-surface,#fff3e8) !important;border-color:color-mix(in srgb,var(--allo-rt-border,#cbd5e1) 55%,transparent) !important;color:var(--allo-rt-fg,#0f172a) !important;}', '[data-reading-theme]:where(:not([data-reading-theme=""]):not([data-reading-theme="default"])) [data-glossary-toolbar] button:where(:not([data-glossary-skip]):not([data-glossary-audio-review-toggle]):not([data-glossary-audio-btn]):not([data-help-key="glossary_standard_flashcards"]):not([data-help-key="glossary_prepare_audio"])),[data-reading-theme]:where(:not([data-reading-theme=""]):not([data-reading-theme="default"])) :where([data-glossary-add-language] button,[data-glossary-study-empty="true"] button){background-color:var(--allo-rt-surface-raised,#ffffff) !important;border-color:color-mix(in srgb,var(--allo-rt-border,#cbd5e1) 62%,transparent) !important;color:var(--allo-rt-fg,#0f172a) !important;}', '[data-reading-theme]:where(:not([data-reading-theme=""]):not([data-reading-theme="default"])) [data-glossary-toolbar] button:where(:not([data-glossary-skip]):not([data-glossary-audio-review-toggle]):not([data-glossary-audio-btn])):hover:where(:not(:disabled)){background-color:var(--allo-rt-surface-hover,#f2cfb4) !important;color:var(--allo-rt-fg,#0f172a) !important;}', '[data-reading-theme]:where(:not([data-reading-theme=""]):not([data-reading-theme="default"])) [data-glossary-toolbar] button:where(:not([data-glossary-audio-review-toggle])):is([aria-pressed="true"],[aria-expanded="true"]){background-color:var(--allo-rt-fg,#432714) !important;color:var(--allo-rt-surface-raised,#ffffff) !important;border-color:var(--allo-rt-fg,#432714) !important;}', '[data-reading-theme="dark"] [data-glossary-toolbar] button:where(:not([data-glossary-audio-review-toggle])):is([aria-pressed="true"],[aria-expanded="true"]){background-color:#4338ca !important;color:#ffffff !important;border-color:#818cf8 !important;}', '[data-reading-theme="highContrast"] [data-glossary-toolbar] button:not([data-glossary-skip]):not([data-glossary-audio-review-toggle]):not([data-glossary-audio-btn]),[data-reading-theme="highContrast"] :where([data-glossary-add-language] button,[data-glossary-study-empty="true"] button){background-color:#000000 !important;color:#ffff00 !important;border:2px solid #ffff00 !important;}', '[data-reading-theme="highContrast"] [data-glossary-toolbar] button:not([data-glossary-skip]):not([data-glossary-audio-review-toggle]):not([data-glossary-audio-btn]):is([aria-pressed="true"],[aria-expanded="true"],:hover:not(:disabled)){background-color:#ffff00 !important;color:#000000 !important;border-color:#ffff00 !important;}', '[data-reading-theme="highContrast"] [data-glossary-toolbar] button:is([aria-pressed="true"],[aria-expanded="true"],:hover:not(:disabled)) span{color:inherit !important;}', '.theme-dark [data-glossary-toolbar]>section{background-color:#1e293b !important;border-color:#475569 !important;color:#f1f5f9 !important;}', '.theme-dark [data-glossary-toolbar] :where(#glossary-export-tools,#glossary-toolbar-tools [role="group"],#glossary-games-tools,#glossary-teacher-tools,#glossary-health-connection-help,[data-glossary-compact-toolbar] [role="group"]),.theme-dark :where([data-glossary-add-language],[data-glossary-dictionary-credit="true"]){background-color:#0f172a !important;border-color:#334155 !important;color:#f1f5f9 !important;}', '.theme-dark [data-glossary-toolbar] :where(h2,p,label,strong,[data-glossary-result-count],[data-glossary-udl-goal],#glossary-tier-help),.theme-dark :where([data-glossary-dictionary-credit="true"],[data-glossary-study-empty="true"] p){color:#f1f5f9 !important;}', '.theme-dark [data-glossary-toolbar] :where(#glossary-presentation-help,#glossary-audio-prep-help,#glossary-audio-prep-status,[data-glossary-game-grid] button span span:last-child){color:#cbd5e1 !important;}', '.theme-dark [data-glossary-toolbar] [data-glossary-shared-scope-note="true"],.theme-dark [data-glossary-dictionary-credit="true"] a{color:#93c5fd !important;}', '.theme-dark [data-glossary-toolbar] :where(input[type="search"],select),.theme-dark [data-glossary-add-language] input{background-color:#0f172a !important;color:#f8fafc !important;border-color:#64748b !important;}', '.theme-dark [data-glossary-toolbar] [data-help-key="glossary_search"] svg{color:#93c5fd !important;}', '.theme-dark [data-glossary-toolbar] #glossary-teacher-tools label{background-color:#1e293b !important;border-color:#475569 !important;color:#f1f5f9 !important;}', '.theme-dark [data-glossary-toolbar] [data-glossary-search-feedback]{border-top-color:#334155 !important;}', '.theme-dark [data-glossary-toolbar] button:where(:not([data-glossary-skip]):not([data-glossary-audio-review-toggle]):not([data-glossary-audio-btn]):not([data-help-key="glossary_standard_flashcards"]):not([data-help-key="glossary_prepare_audio"])),.theme-dark :where([data-glossary-add-language] button,[data-glossary-study-empty="true"] button){background-color:#1e293b !important;border-color:#64748b !important;color:#f8fafc !important;}', '.theme-dark [data-glossary-toolbar] button:where(:not([data-glossary-skip]):not([data-glossary-audio-review-toggle]):not([data-glossary-audio-btn])):hover:where(:not(:disabled)){background-color:#334155 !important;color:#ffffff !important;}', '.theme-dark [data-glossary-toolbar] button:where(:not([data-glossary-audio-review-toggle])):is([aria-pressed="true"],[aria-expanded="true"]){background-color:#4338ca !important;color:#ffffff !important;border-color:#818cf8 !important;}', '.theme-contrast [data-glossary-toolbar]>section,.theme-contrast [data-glossary-toolbar] :where(#glossary-export-tools,#glossary-toolbar-tools [role="group"],#glossary-games-tools,#glossary-teacher-tools,#glossary-health-connection-help,[data-glossary-compact-toolbar] [role="group"],#glossary-teacher-tools label),.theme-contrast :where([data-glossary-add-language],[data-glossary-dictionary-credit="true"]){background-color:#000000 !important;border-color:#ffff00 !important;color:#ffff00 !important;}', '.theme-contrast [data-glossary-toolbar] :where(h2,p,label,strong,span,a,[data-glossary-result-count],[data-glossary-udl-goal],#glossary-tier-help),.theme-contrast :where([data-glossary-dictionary-credit="true"],[data-glossary-dictionary-credit="true"] a,[data-glossary-study-empty="true"] p){color:#ffff00 !important;}', '.theme-contrast [data-glossary-toolbar] :where(input[type="search"],select),.theme-contrast [data-glossary-add-language] input{background-color:#000000 !important;color:#ffff00 !important;border-color:#ffff00 !important;}', '.theme-contrast [data-glossary-toolbar] [data-glossary-search-feedback]{border-top-color:#ffff00 !important;}', '.theme-contrast [data-glossary-toolbar] button:not([data-glossary-skip]):not([data-glossary-audio-review-toggle]):not([data-glossary-audio-btn]),.theme-contrast :where([data-glossary-add-language] button,[data-glossary-study-empty="true"] button){background-color:#000000 !important;border:2px solid #ffff00 !important;color:#ffff00 !important;}', '.theme-contrast [data-glossary-toolbar] button:not([data-glossary-skip]):not([data-glossary-audio-review-toggle]):not([data-glossary-audio-btn]):is([aria-pressed="true"],[aria-expanded="true"],:hover:not(:disabled)){background-color:#ffff00 !important;color:#000000 !important;border-color:#ffff00 !important;}', '.theme-contrast [data-glossary-toolbar] button:is([aria-pressed="true"],[aria-expanded="true"],:hover:not(:disabled)) span{color:inherit !important;}',
// Interactive Flashcards: harmonize surfaces, text, speech buttons, quiz options and action bar across Reading Themes, Dark and High-Contrast.
'[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-glossary-flashcard-dialog="true"]{background-color:var(--allo-rt-bg,#fff1e6) !important;color:var(--allo-rt-fg,#432714) !important;}', '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-glossary-flashcard-dialog="true"] [data-flashcard-header],[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-glossary-flashcard-dialog="true"] [data-flashcard-progress-heading],[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-glossary-flashcard-dialog="true"] [data-flashcard-kbd-hint]{color:var(--allo-rt-fg,#432714) !important;}', '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-glossary-flashcard-dialog="true"] [data-flashcard-face="front"]{background-color:var(--allo-rt-surface-raised,#ffffff) !important;color:var(--allo-rt-fg,#432714) !important;border:2px solid color-mix(in srgb,var(--allo-rt-border,#cbd5e1) 55%,transparent) !important;box-shadow:0 10px 28px rgba(15,23,42,0.08) !important;}', '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-glossary-flashcard-dialog="true"] [data-flashcard-face="back"]{background-color:var(--allo-rt-surface,#fff3e8) !important;color:var(--allo-rt-fg,#432714) !important;border:2px solid var(--allo-rt-border,#a85b2f) !important;border-top:5px solid var(--allo-rt-border,#a85b2f) !important;box-shadow:0 10px 28px rgba(15,23,42,0.08) !important;}', '[data-reading-theme="highContrast"] [data-glossary-flashcard-dialog="true"] [data-flashcard-face="back"]{border-top-color:var(--allo-rt-fg,#ffff00) !important;}', '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-glossary-flashcard-dialog="true"] [data-help-key="flashcard_play_sequence"]{background-color:var(--allo-rt-hl,#f97e1f) !important;color:var(--allo-rt-fg,#432714) !important;border-color:var(--allo-rt-border,#a85b2f) !important;}', '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-glossary-flashcard-dialog="true"] [data-flashcard-face] :where(h2,h3,p,span,summary,li,q){color:inherit !important;}', '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-glossary-flashcard-dialog="true"] [data-flashcard-face] a{color:var(--allo-rt-link,#1e4ed2) !important;}', '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-glossary-flashcard-dialog="true"] :where([data-flashcard-translation-language],[data-flashcard-source-language],[data-flashcard-definition-language]){color:var(--allo-rt-link,#1e4ed2) !important;}', '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-glossary-flashcard-dialog="true"] :where([data-flashcard-panel="true"],[data-dict-fold="true"]){background-color:var(--allo-rt-surface-raised,#ffffff) !important;border-color:color-mix(in srgb,var(--allo-rt-border,#cbd5e1) 48%,transparent) !important;color:var(--allo-rt-fg,#432714) !important;box-shadow:none !important;}', '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-glossary-flashcard-dialog="true"] [data-dict-fold="true"] details{border-top-color:color-mix(in srgb,var(--allo-rt-border,#cbd5e1) 45%,transparent) !important;color:inherit !important;}', '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-glossary-flashcard-dialog="true"] [data-dict-audio-btn="true"]{background-color:var(--allo-rt-surface,#fff3e8) !important;color:var(--allo-rt-fg,#432714) !important;border-color:var(--allo-rt-border,#a85b2f) !important;}', '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-glossary-flashcard-dialog="true"] [data-dict-audio-btn="true"]:hover:not(:disabled){background-color:var(--allo-rt-surface-hover,#f2cfb4) !important;color:var(--allo-rt-fg,#432714) !important;}', '[data-reading-theme="highContrast"] [data-glossary-flashcard-dialog="true"] [data-dict-audio-btn="true"]{background-color:#000000 !important;color:#ffff00 !important;border:2px solid #ffff00 !important;}', '[data-reading-theme="highContrast"] [data-glossary-flashcard-dialog="true"] [data-dict-audio-btn="true"]:hover:not(:disabled){background-color:#ffff00 !important;color:#000000 !important;}', '[data-reading-theme="highContrast"] [data-glossary-flashcard-dialog="true"] [data-dict-audio-btn="true"] span{color:inherit !important;}', '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-glossary-flashcard-dialog="true"] button[data-flashcard-speech-btn="true"]{border:0 !important;background-color:transparent !important;box-shadow:none !important;color:inherit !important;padding:0 8px !important;}', '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-glossary-flashcard-dialog="true"] button[data-flashcard-speech-btn="true"]:hover:not(:disabled){background-color:color-mix(in srgb,var(--allo-rt-surface-hover,#f2cfb4) 55%,transparent) !important;color:var(--allo-rt-hover-ink,var(--allo-rt-fg,#432714)) !important;}', '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-glossary-flashcard-dialog="true"] button[data-flashcard-quiz-option="true"]{background-color:var(--allo-rt-surface-raised,#ffffff) !important;color:var(--allo-rt-fg,#432714) !important;border:2px solid color-mix(in srgb,var(--allo-rt-border,#cbd5e1) 55%,transparent) !important;}', '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-glossary-flashcard-dialog="true"] button[data-flashcard-quiz-option="true"][data-flashcard-quiz-state="correct"]{border-color:var(--allo-rt-ok,#126836) !important;background-color:color-mix(in srgb,var(--allo-rt-ok,#126836) 14%,var(--allo-rt-surface-raised,#ffffff)) !important;font-weight:700 !important;}', '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-glossary-flashcard-dialog="true"] button[data-flashcard-quiz-option="true"][data-flashcard-quiz-state="wrong"]{border-color:var(--allo-rt-err,#b21f24) !important;background-color:color-mix(in srgb,var(--allo-rt-err,#b21f24) 12%,var(--allo-rt-surface-raised,#ffffff)) !important;}', '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-glossary-flashcard-dialog="true"] button[data-flashcard-quiz-option="true"][data-flashcard-quiz-state="dimmed"]{opacity:1 !important;border-style:dashed !important;}', '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-glossary-flashcard-dialog="true"] [data-flashcard-progress-dots="true"] button{background-color:transparent !important;border:0 !important;box-shadow:none !important;}', '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-glossary-flashcard-dialog="true"] [data-flashcard-progress-dots="true"] button[aria-current="step"]{outline:2px solid var(--allo-rt-focus,#1d4ed8) !important;outline-offset:-2px;}', '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-glossary-flashcard-dialog="true"] [data-flashcard-dot-status="unrated"]{background-color:color-mix(in srgb,var(--allo-rt-border,#cbd5e1) 55%,transparent) !important;}', '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-glossary-flashcard-dialog="true"] [data-flashcard-dot-status="known"]{background-color:var(--allo-rt-ok,#126836) !important;color:#ffffff !important;}', '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-glossary-flashcard-dialog="true"] [data-flashcard-dot-status="learning"]{background-color:var(--allo-rt-hl,#f97e1f) !important;color:var(--allo-rt-fg,#432714) !important;}', '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-glossary-flashcard-dialog="true"] [data-flashcard-action-bar="true"]{background-color:color-mix(in srgb,var(--allo-rt-surface-raised,#ffffff) 96%,transparent) !important;border-top-color:color-mix(in srgb,var(--allo-rt-border,#cbd5e1) 48%,transparent) !important;color:var(--allo-rt-fg,#432714) !important;}', '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-glossary-flashcard-dialog="true"] [data-flashcard-summary="true"]{background-color:var(--allo-rt-surface-raised,#ffffff) !important;color:var(--allo-rt-fg,#432714) !important;border:2px solid color-mix(in srgb,var(--allo-rt-border,#cbd5e1) 55%,transparent) !important;}', '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-glossary-flashcard-dialog="true"] [data-flashcard-summary-stat]{background-color:var(--allo-rt-surface,#fff3e8) !important;border-color:color-mix(in srgb,var(--allo-rt-border,#cbd5e1) 48%,transparent) !important;color:var(--allo-rt-fg,#432714) !important;}', '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-glossary-flashcard-dialog="true"] [data-flashcard-summary-stat="known"]{border-top:3px solid var(--allo-rt-ok,#126836) !important;}', '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-glossary-flashcard-dialog="true"] [data-flashcard-summary-stat="learning"]{border-top:3px solid var(--allo-rt-hl,#f97e1f) !important;}', '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-glossary-flashcard-dialog="true"] [data-flashcard-sound-out-strip="true"]{background-color:var(--allo-rt-surface,#fff3e8) !important;border-color:color-mix(in srgb,var(--allo-rt-border,#cbd5e1) 58%,transparent) !important;color:var(--allo-rt-fg,#432714) !important;}', '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-glossary-flashcard-dialog="true"] [data-flashcard-sound-out-strip="true"] button{background-color:var(--allo-rt-surface-raised,#ffffff) !important;border-color:color-mix(in srgb,var(--allo-rt-border,#cbd5e1) 60%,transparent) !important;color:var(--allo-rt-fg,#432714) !important;}', '.theme-dark [data-glossary-flashcard-dialog="true"] [data-flashcard-sound-out-strip="true"]{background-color:rgba(15,23,42,0.85) !important;border-color:#334155 !important;color:#f1f5f9 !important;}', '.theme-dark [data-glossary-flashcard-dialog="true"] [data-flashcard-sound-out-strip="true"] button{background-color:#1e293b !important;border-color:#475569 !important;color:#f8fafc !important;}', '.theme-contrast [data-glossary-flashcard-dialog="true"] [data-flashcard-sound-out-strip="true"],[data-reading-theme="highContrast"] [data-glossary-flashcard-dialog="true"] [data-flashcard-sound-out-strip="true"]{background-color:#000000 !important;border-color:#ffff00 !important;color:#ffff00 !important;}', '.theme-contrast [data-glossary-flashcard-dialog="true"] [data-flashcard-sound-out-strip="true"] button,[data-reading-theme="highContrast"] [data-glossary-flashcard-dialog="true"] [data-flashcard-sound-out-strip="true"] button{background-color:#000000 !important;border:2px solid #ffff00 !important;color:#ffff00 !important;}', '.theme-dark [data-glossary-flashcard-dialog="true"] [data-flashcard-summary-stat]{background-color:#0f172a !important;border-color:#334155 !important;color:#f1f5f9 !important;}', '.theme-contrast [data-glossary-flashcard-dialog="true"] [data-flashcard-summary-stat]{background-color:#000000 !important;border-color:#ffff00 !important;color:#ffff00 !important;}',
// Inline Word Search: preserve crisp found/path/answer cell highlights across Reading Themes, Dark and High-Contrast.
'[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-glossary-view="true"] [data-glossary-word-search="true"]{background-color:var(--allo-rt-surface-raised,#ffffff) !important;border-color:color-mix(in srgb,var(--allo-rt-border,#cbd5e1) 58%,transparent) !important;color:var(--allo-rt-fg,#0f172a) !important;}', '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-glossary-word-search="true"] #word-search-grid{background-color:var(--allo-rt-surface,#fff3e8) !important;border-color:var(--allo-rt-border,#a85b2f) !important;}', '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-glossary-word-search="true"] [data-ws-state="idle"]{background-color:var(--allo-rt-surface-raised,#ffffff) !important;color:var(--allo-rt-fg,#0f172a) !important;border-color:color-mix(in srgb,var(--allo-rt-border,#cbd5e1) 52%,transparent) !important;}', '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-glossary-word-search="true"] [data-ws-state="path"]{background-color:var(--allo-rt-hl,#f97e1f) !important;color:var(--allo-rt-fg,#432714) !important;border-color:var(--allo-rt-border,#a85b2f) !important;}', '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-glossary-word-search="true"] [data-ws-state="found"]{background-color:color-mix(in srgb,var(--allo-rt-ok,#126836) 22%,var(--allo-rt-surface-raised,#ffffff)) !important;color:var(--allo-rt-fg,#0f172a) !important;border-color:var(--allo-rt-ok,#126836) !important;font-weight:800 !important;}', '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-glossary-word-search="true"] [data-ws-state="answer"]{background-color:color-mix(in srgb,var(--allo-rt-ok,#126836) 32%,var(--allo-rt-surface-raised,#ffffff)) !important;color:var(--allo-rt-fg,#0f172a) !important;border-color:var(--allo-rt-ok,#126836) !important;}', '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-glossary-word-search="true"] [data-ws-word-found="false"]{background-color:var(--allo-rt-surface,#fff3e8) !important;color:var(--allo-rt-fg,#0f172a) !important;border:1px solid color-mix(in srgb,var(--allo-rt-border,#cbd5e1) 45%,transparent) !important;}', '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-glossary-word-search="true"] [data-ws-word-found="true"]{background-color:color-mix(in srgb,var(--allo-rt-ok,#126836) 18%,var(--allo-rt-surface-raised,#ffffff)) !important;color:var(--allo-rt-ok,#126836) !important;border:1px solid var(--allo-rt-ok,#126836) !important;}', '.theme-dark [data-glossary-word-search="true"]{background-color:#1e293b !important;border-color:#334155 !important;color:#f1f5f9 !important;}', '.theme-dark [data-glossary-word-search="true"] #word-search-grid{background-color:#0f172a !important;border-color:#64748b !important;}', '.theme-dark [data-glossary-word-search="true"] [data-ws-state="idle"]{background-color:#1e293b !important;color:#e2e8f0 !important;border-color:#475569 !important;}', '.theme-dark [data-glossary-word-search="true"] [data-ws-state="path"]{background-color:#facc15 !important;color:#0f172a !important;}', '.theme-dark [data-glossary-word-search="true"] [data-ws-state="found"]{background-color:rgba(16,185,129,0.28) !important;color:#a7f3d0 !important;border-color:#34d399 !important;}', '.theme-dark [data-glossary-word-search="true"] [data-ws-state="answer"]{background-color:rgba(34,197,94,0.34) !important;color:#dcfce7 !important;border-color:#4ade80 !important;}', '.theme-contrast [data-glossary-word-search="true"],.theme-contrast [data-glossary-word-search="true"] #word-search-grid,.theme-contrast [data-glossary-word-search="true"] [data-ws-state="idle"]{background-color:#000000 !important;color:#ffff00 !important;border-color:#ffff00 !important;}', '.theme-contrast [data-glossary-word-search="true"] [data-ws-state="path"]{background-color:#ffff00 !important;color:#000000 !important;}', '.theme-contrast [data-glossary-word-search="true"] [data-ws-state="found"],.theme-contrast [data-glossary-word-search="true"] [data-ws-state="answer"]{background-color:#003300 !important;color:#00ff00 !important;border-color:#00ff00 !important;}',
// Teacher & Edit panels (Health Check gradient, Add Term, Batch Images, Audio Review): keep legible in Reading Themes, Dark and High-Contrast.
'[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-glossary-view="true"] :where([data-help-key="glossary_health_check"],[data-help-key="glossary_add_term"],[data-glossary-batch-images],#glossary-edit-audio-review){background-image:none !important;background-color:var(--allo-rt-surface-raised,#ffffff) !important;border-color:color-mix(in srgb,var(--allo-rt-border,#cbd5e1) 58%,transparent) !important;color:var(--allo-rt-fg,#0f172a) !important;}', '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) #glossary-edit-audio-review [data-glossary-audio-review-toggle]{background-color:transparent !important;color:var(--allo-rt-fg,#0f172a) !important;}', '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) #glossary-edit-audio-review :where(h4,p,summary,strong){color:var(--allo-rt-fg,#0f172a) !important;}', '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) #glossary-edit-audio-review #glossary-edit-audio-review-help,[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) #glossary-edit-audio-review [data-glossary-audio-label]{color:var(--allo-rt-muted,var(--allo-rt-fg,#475569)) !important;}', '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) #glossary-edit-audio-review [data-glossary-audio-lang-label],[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) #glossary-edit-audio-review [data-glossary-audio-translations="true"]>summary{color:var(--allo-rt-link,#1e4ed2) !important;}', '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) #glossary-edit-audio-review :where([data-glossary-audio-card="true"],[data-glossary-audio-empty="true"],[data-glossary-audio-banner="true"]){background-color:var(--allo-rt-surface,#fff3e8) !important;border-color:color-mix(in srgb,var(--allo-rt-border,#cbd5e1) 52%,transparent) !important;color:var(--allo-rt-fg,#0f172a) !important;}', '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) #glossary-edit-audio-review :where([data-glossary-audio-pane],[data-glossary-audio-translations="true"]){background-color:var(--allo-rt-surface-raised,#ffffff) !important;border-color:color-mix(in srgb,var(--allo-rt-border,#cbd5e1) 48%,transparent) !important;color:var(--allo-rt-fg,#0f172a) !important;}', '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) #glossary-edit-audio-review [data-glossary-audio-status]{background-color:var(--allo-rt-surface-raised,#ffffff) !important;border-color:color-mix(in srgb,var(--allo-rt-border,#cbd5e1) 58%,transparent) !important;color:var(--allo-rt-fg,#0f172a) !important;}', '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) #glossary-edit-audio-review [data-glossary-audio-status][data-glossary-audio-state="ready"]{background-color:color-mix(in srgb,var(--allo-rt-ok,#126836) 10%,var(--allo-rt-surface-raised,#ffffff)) !important;border-color:var(--allo-rt-ok,#126836) !important;color:var(--allo-rt-ok,#126836) !important;}', '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) #glossary-edit-audio-review [data-glossary-audio-status][data-glossary-audio-state="stale"]{background-color:color-mix(in srgb,var(--allo-rt-hl,#f97e1f) 18%,var(--allo-rt-surface-raised,#ffffff)) !important;border-color:var(--allo-rt-border,#a85b2f) !important;color:var(--allo-rt-fg,#432714) !important;}', '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) #glossary-edit-audio-review [data-glossary-audio-status][data-glossary-audio-state="error"]{background-color:color-mix(in srgb,var(--allo-rt-err,#b21f24) 10%,var(--allo-rt-surface-raised,#ffffff)) !important;border-color:var(--allo-rt-err,#b21f24) !important;color:var(--allo-rt-err,#b21f24) !important;}', '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) #glossary-edit-audio-review [data-glossary-audio-btn]{background-color:var(--allo-rt-surface-raised,#ffffff) !important;border-color:color-mix(in srgb,var(--allo-rt-border,#cbd5e1) 65%,transparent) !important;color:var(--allo-rt-fg,#0f172a) !important;}', '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) #glossary-edit-audio-review [data-glossary-audio-btn]:hover:not(:disabled){background-color:var(--allo-rt-surface-hover,#f2cfb4) !important;color:var(--allo-rt-fg,#0f172a) !important;}', '[data-reading-theme="highContrast"] #glossary-edit-audio-review [data-glossary-audio-btn]{background-color:#000000 !important;border:2px solid #ffff00 !important;color:#ffff00 !important;}', '[data-reading-theme="highContrast"] #glossary-edit-audio-review [data-glossary-audio-btn]:hover:not(:disabled){background-color:#ffff00 !important;color:#000000 !important;}', '.theme-dark [data-glossary-view="true"] :where([data-help-key="glossary_health_check"],[data-help-key="glossary_add_term"],[data-glossary-batch-images],#glossary-edit-audio-review){background-image:none !important;background-color:#1e293b !important;border-color:#475569 !important;color:#f1f5f9 !important;}', '.theme-dark #glossary-edit-audio-review [data-glossary-audio-review-toggle]{background-color:transparent !important;color:#f8fafc !important;}', '.theme-dark #glossary-edit-audio-review :where(h4,p,strong){color:#f8fafc !important;}', '.theme-dark #glossary-edit-audio-review #glossary-edit-audio-review-help,.theme-dark #glossary-edit-audio-review [data-glossary-audio-label]{color:#cbd5e1 !important;}', '.theme-dark #glossary-edit-audio-review [data-glossary-audio-lang-label],.theme-dark #glossary-edit-audio-review [data-glossary-audio-translations="true"]>summary{color:#93c5fd !important;}', '.theme-dark #glossary-edit-audio-review [data-glossary-audio-card="true"],.theme-dark #glossary-edit-audio-review [data-glossary-audio-empty="true"]{background-color:#0f172a !important;border-color:#334155 !important;color:#f1f5f9 !important;}', '.theme-dark #glossary-edit-audio-review [data-glossary-audio-banner="true"]{background-color:#1e3a8a !important;border-color:#60a5fa !important;color:#eff6ff !important;}', '.theme-dark #glossary-edit-audio-review [data-glossary-audio-pane],.theme-dark #glossary-edit-audio-review [data-glossary-audio-translations="true"]{background-color:#1e293b !important;border-color:#475569 !important;color:#f1f5f9 !important;}', '.theme-dark #glossary-edit-audio-review [data-glossary-audio-pane="translation"]{background-color:#0f172a !important;border-color:#3b82f6 !important;}', '.theme-dark #glossary-edit-audio-review [data-glossary-audio-status]{background-color:#334155 !important;border-color:#64748b !important;color:#f8fafc !important;}', '.theme-dark #glossary-edit-audio-review [data-glossary-audio-status][data-glossary-audio-state="ready"]{background-color:#064e3b !important;border-color:#34d399 !important;color:#a7f3d0 !important;}', '.theme-dark #glossary-edit-audio-review [data-glossary-audio-status][data-glossary-audio-state="stale"]{background-color:#451a03 !important;border-color:#f59e0b !important;color:#fde68a !important;}', '.theme-dark #glossary-edit-audio-review [data-glossary-audio-status][data-glossary-audio-state="error"]{background-color:#7f1d1d !important;border-color:#f87171 !important;color:#fecaca !important;}', '.theme-dark #glossary-edit-audio-review [data-glossary-audio-btn]{background-color:#0f172a !important;border-color:#64748b !important;color:#f8fafc !important;}', '.theme-dark #glossary-edit-audio-review [data-glossary-audio-btn="review"]{border-color:#818cf8 !important;color:#c7d2fe !important;}', '.theme-dark #glossary-edit-audio-review [data-glossary-audio-btn="generate"]{border-color:#34d399 !important;color:#a7f3d0 !important;}', '.theme-dark #glossary-edit-audio-review [data-glossary-audio-btn]:hover:not(:disabled){background-color:#334155 !important;color:#ffffff !important;}', '.theme-contrast [data-glossary-view="true"] :where([data-help-key="glossary_health_check"],[data-help-key="glossary_add_term"],[data-glossary-batch-images],#glossary-edit-audio-review){background-image:none !important;background-color:#000000 !important;border-color:#ffff00 !important;color:#ffff00 !important;}', '.theme-contrast #glossary-edit-audio-review [data-glossary-audio-review-toggle]{background-color:transparent !important;color:#ffff00 !important;}', '.theme-contrast #glossary-edit-audio-review :where(h4,p,summary,strong,[data-glossary-audio-label],[data-glossary-audio-lang-label]){color:#ffff00 !important;}', '.theme-contrast #glossary-edit-audio-review :where([data-glossary-audio-card="true"],[data-glossary-audio-empty="true"],[data-glossary-audio-banner="true"],[data-glossary-audio-pane],[data-glossary-audio-translations="true"]){background-color:#000000 !important;border-color:#ffff00 !important;color:#ffff00 !important;}', '.theme-contrast #glossary-edit-audio-review [data-glossary-audio-status]{background-color:#000000 !important;border:2px solid #ffff00 !important;color:#ffff00 !important;}', '.theme-contrast #glossary-edit-audio-review [data-glossary-audio-status][data-glossary-audio-state="ready"]{background-color:#003300 !important;border-color:#00ff00 !important;color:#00ff00 !important;}', '.theme-contrast #glossary-edit-audio-review [data-glossary-audio-status][data-glossary-audio-state="error"]{background-color:#000000 !important;border-color:#ff6666 !important;color:#ff8080 !important;}', '.theme-contrast #glossary-edit-audio-review [data-glossary-audio-btn]{background-color:#000000 !important;border:2px solid #ffff00 !important;color:#ffff00 !important;}', '.theme-contrast #glossary-edit-audio-review [data-glossary-audio-btn]:hover:not(:disabled){background-color:#ffff00 !important;color:#000000 !important;}',
// Health Check, Add Term, Batch Images, and Self-Test bar inner surfaces across Reading Themes, Dark and High-Contrast.
'[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-help-key="glossary_health_check"] [data-hc-toggle="true"],[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-help-key="glossary_health_check"] [data-hc-btn="dismiss"]{background-color:transparent !important;color:var(--allo-rt-fg,#0f172a) !important;}', '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-help-key="glossary_health_check"] :where(#glossary-health-check-title,#glossary-suggestion-status,p,span){color:var(--allo-rt-fg,#0f172a) !important;}', '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-help-key="glossary_health_check"] [data-hc-label="true"]{color:var(--allo-rt-muted,var(--allo-rt-fg,#475569)) !important;}', '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-help-key="glossary_health_check"] #glossary-health-check-details{border-top-color:color-mix(in srgb,var(--allo-rt-border,#cbd5e1) 45%,transparent) !important;}', '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-help-key="glossary_health_check"] [data-hc-card="true"]{background-color:var(--allo-rt-surface,#fff3e8) !important;border-color:color-mix(in srgb,var(--allo-rt-border,#cbd5e1) 50%,transparent) !important;color:var(--allo-rt-fg,#0f172a) !important;}', '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-help-key="glossary_health_check"] [data-hc-concept="true"]{color:var(--allo-rt-link,#1e4ed2) !important;}', '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-help-key="glossary_health_check"] [data-hc-badge="true"],[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-help-key="glossary_health_check"] [data-hc-grade="warn"]{background-color:color-mix(in srgb,var(--allo-rt-hl,#f97e1f) 18%,var(--allo-rt-surface-raised,#ffffff)) !important;border:1px solid var(--allo-rt-border,#a85b2f) !important;color:var(--allo-rt-fg,#432714) !important;}', '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-help-key="glossary_health_check"] [data-hc-grade="ok"]{background-color:color-mix(in srgb,var(--allo-rt-ok,#126836) 10%,var(--allo-rt-surface-raised,#ffffff)) !important;border:1px solid var(--allo-rt-ok,#126836) !important;color:var(--allo-rt-ok,#126836) !important;}', '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-help-key="glossary_health_check"] [data-hc-tier]{background-color:var(--allo-rt-surface,#fff3e8) !important;border:1px solid color-mix(in srgb,var(--allo-rt-border,#cbd5e1) 55%,transparent) !important;color:var(--allo-rt-fg,#0f172a) !important;}', '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-help-key="glossary_health_check"] :where([data-hc-btn="reanalyze"],[data-hc-btn="add"]){background-color:var(--allo-rt-surface,#fff3e8) !important;border:1px solid color-mix(in srgb,var(--allo-rt-border,#cbd5e1) 65%,transparent) !important;color:var(--allo-rt-fg,#0f172a) !important;}', '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-help-key="glossary_health_check"] [data-hc-btn]:hover:not(:disabled){background-color:var(--allo-rt-surface-hover,#f2cfb4) !important;color:var(--allo-rt-fg,#0f172a) !important;}', '[data-reading-theme="highContrast"] [data-help-key="glossary_health_check"] :where([data-hc-btn="reanalyze"],[data-hc-btn="add"],[data-hc-btn="dismiss"]){background-color:#000000 !important;border:2px solid #ffff00 !important;color:#ffff00 !important;}', '[data-reading-theme="highContrast"] [data-help-key="glossary_health_check"] [data-hc-btn]:hover:not(:disabled){background-color:#ffff00 !important;color:#000000 !important;}', '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-help-key="glossary_add_term"] [data-add-term-icon="true"],[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-help-key="glossary_add_term"] [data-add-term-style-box="true"]{background-color:var(--allo-rt-surface,#fff3e8) !important;border-color:color-mix(in srgb,var(--allo-rt-border,#cbd5e1) 55%,transparent) !important;color:var(--allo-rt-fg,#0f172a) !important;}', '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-help-key="glossary_add_term"] :where(label,p){color:var(--allo-rt-fg,#0f172a) !important;}', '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-help-key="glossary_add_term"] :where(select,input){background-color:var(--allo-rt-surface-raised,#ffffff) !important;color:var(--allo-rt-fg,#0f172a) !important;border-color:color-mix(in srgb,var(--allo-rt-border,#cbd5e1) 65%,transparent) !important;}', '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-help-key="glossary_add_term"] input::placeholder{color:var(--allo-rt-muted,var(--allo-rt-fg,#475569)) !important;opacity:1;}', '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-help-key="glossary_add_term"] [data-add-term-btn="secondary"]{background-color:var(--allo-rt-surface,#fff3e8) !important;color:var(--allo-rt-fg,#0f172a) !important;border-color:var(--allo-rt-border,#a85b2f) !important;}', '[data-reading-theme="highContrast"] [data-help-key="glossary_add_term"] [data-add-term-btn="primary"]{background-color:#ffff00 !important;color:#000000 !important;border:2px solid #ffff00 !important;}', '[data-reading-theme="highContrast"] [data-help-key="glossary_add_term"] [data-add-term-btn="secondary"]{background-color:#000000 !important;color:#ffff00 !important;border:2px solid #ffff00 !important;}', '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-glossary-batch-images] :where(p,label,legend,div,[data-glossary-batch-status]){color:var(--allo-rt-fg,#0f172a) !important;}', '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-glossary-batch-images] fieldset,[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-glossary-batch-images] [data-glossary-batch-confirm]{background-color:var(--allo-rt-surface,#fff3e8) !important;border-color:color-mix(in srgb,var(--allo-rt-border,#cbd5e1) 58%,transparent) !important;color:var(--allo-rt-fg,#0f172a) !important;}', '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-glossary-batch-images] input[type="text"]{background-color:var(--allo-rt-surface-raised,#ffffff) !important;color:var(--allo-rt-fg,#0f172a) !important;border-color:var(--allo-rt-border,#cbd5e1) !important;}', '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-glossary-batch-images] button{background-color:var(--allo-rt-surface-raised,#ffffff) !important;color:var(--allo-rt-fg,#0f172a) !important;border-color:color-mix(in srgb,var(--allo-rt-border,#cbd5e1) 65%,transparent) !important;}', '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-glossary-batch-images] button:hover:not(:disabled){background-color:var(--allo-rt-surface-hover,#f2cfb4) !important;color:var(--allo-rt-fg,#0f172a) !important;}', '[data-reading-theme="highContrast"] [data-glossary-batch-images] button{background-color:#000000 !important;color:#ffff00 !important;border:2px solid #ffff00 !important;}', '[data-reading-theme="highContrast"] [data-glossary-batch-images] button:hover:not(:disabled){background-color:#ffff00 !important;color:#000000 !important;}', '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) :where([data-glossary-study-bar],#glossary-selection-scope,#glossary-reorder-help){background-color:var(--allo-rt-surface,#fff3e8) !important;border-color:color-mix(in srgb,var(--allo-rt-border,#cbd5e1) 55%,transparent) !important;color:var(--allo-rt-fg,#0f172a) !important;}', '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-glossary-study-bar] span{color:var(--allo-rt-fg,#0f172a) !important;}', '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-glossary-study-bar] button{background-color:var(--allo-rt-surface-raised,#ffffff) !important;color:var(--allo-rt-fg,#0f172a) !important;border-color:color-mix(in srgb,var(--allo-rt-border,#cbd5e1) 65%,transparent) !important;}', '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-glossary-study-bar] button[aria-pressed="true"]{background-color:var(--allo-rt-fg,#432714) !important;color:var(--allo-rt-surface-raised,#ffffff) !important;border-color:var(--allo-rt-fg,#432714) !important;}', '[data-reading-theme="dark"] [data-glossary-study-bar] button[aria-pressed="true"]{background-color:#4338ca !important;color:#ffffff !important;border-color:#818cf8 !important;}', '[data-reading-theme="highContrast"] [data-glossary-study-bar] button{background-color:#000000 !important;color:#ffff00 !important;border:2px solid #ffff00 !important;}', '[data-reading-theme="highContrast"] [data-glossary-study-bar] button[aria-pressed="true"],[data-reading-theme="highContrast"] [data-glossary-study-bar] button:hover:not(:disabled){background-color:#ffff00 !important;color:#000000 !important;}', '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-glossary-study-complete="true"]{background-color:color-mix(in srgb,var(--allo-rt-ok,#126836) 14%,var(--allo-rt-surface-raised,#ffffff)) !important;border-color:var(--allo-rt-ok,#126836) !important;color:var(--allo-rt-fg,#0f172a) !important;}', '.theme-dark [data-help-key="glossary_health_check"] [data-hc-toggle="true"],.theme-dark [data-help-key="glossary_health_check"] [data-hc-btn="dismiss"]{background-color:transparent !important;color:#f8fafc !important;}', '.theme-dark [data-help-key="glossary_health_check"] :where(#glossary-health-check-title,#glossary-suggestion-status,p,span){color:#f1f5f9 !important;}', '.theme-dark [data-help-key="glossary_health_check"] [data-hc-label="true"]{color:#cbd5e1 !important;}', '.theme-dark [data-help-key="glossary_health_check"] #glossary-health-check-details{border-top-color:#475569 !important;}', '.theme-dark [data-help-key="glossary_health_check"] [data-hc-card="true"]{background-color:#0f172a !important;border-color:#334155 !important;color:#f1f5f9 !important;}', '.theme-dark [data-help-key="glossary_health_check"] [data-hc-concept="true"]{color:#93c5fd !important;}', '.theme-dark [data-help-key="glossary_health_check"] [data-hc-badge="true"],.theme-dark [data-help-key="glossary_health_check"] [data-hc-grade="warn"]{background-color:#451a03 !important;border:1px solid #f59e0b !important;color:#fde68a !important;}', '.theme-dark [data-help-key="glossary_health_check"] [data-hc-grade="ok"]{background-color:#064e3b !important;border:1px solid #34d399 !important;color:#a7f3d0 !important;}', '.theme-dark [data-help-key="glossary_health_check"] [data-hc-tier="2"]{background-color:#1e3a8a !important;color:#dbeafe !important;}', '.theme-dark [data-help-key="glossary_health_check"] [data-hc-tier="3"]{background-color:#3b0764 !important;color:#e9d5ff !important;}', '.theme-dark [data-help-key="glossary_health_check"] :where([data-hc-btn="reanalyze"],[data-hc-btn="add"]){background-color:#0f172a !important;border:1px solid #64748b !important;color:#f8fafc !important;}', '.theme-dark [data-help-key="glossary_health_check"] [data-hc-btn]:hover:not(:disabled){background-color:#334155 !important;color:#ffffff !important;}', '.theme-dark [data-help-key="glossary_add_term"] [data-add-term-icon="true"],.theme-dark [data-help-key="glossary_add_term"] [data-add-term-style-box="true"]{background-color:#0f172a !important;border-color:#475569 !important;color:#c7d2fe !important;}', '.theme-dark [data-help-key="glossary_add_term"] :where(label,p){color:#e2e8f0 !important;}', '.theme-dark [data-help-key="glossary_add_term"] :where(select,input){background-color:#0f172a !important;color:#f8fafc !important;border-color:#64748b !important;}', '.theme-dark [data-help-key="glossary_add_term"] input::placeholder{color:#cbd5e1 !important;opacity:1;}', '.theme-dark [data-help-key="glossary_add_term"] [data-add-term-btn="secondary"]{background-color:#0f172a !important;color:#c7d2fe !important;border-color:#818cf8 !important;}', '.theme-dark [data-glossary-batch-images] :where(p,label,legend,div,[data-glossary-batch-status]){color:#f1f5f9 !important;}', '.theme-dark [data-glossary-batch-images] fieldset{background-color:#0f172a !important;border-color:#475569 !important;}', '.theme-dark [data-glossary-batch-images] [data-glossary-batch-confirm]{background-color:#451a03 !important;border-color:#f59e0b !important;color:#fde68a !important;}', '.theme-dark [data-glossary-batch-images] [data-glossary-batch-confirm] p{color:#fde68a !important;}', '.theme-dark [data-glossary-batch-images] input[type="text"]{background-color:#1e293b !important;color:#f8fafc !important;border-color:#64748b !important;}', '.theme-dark [data-glossary-batch-images] button{background-color:#0f172a !important;color:#f8fafc !important;border-color:#64748b !important;}', '.theme-dark [data-glossary-batch-images] button:hover:not(:disabled){background-color:#334155 !important;color:#ffffff !important;}', '.theme-dark :where([data-glossary-study-bar],#glossary-selection-scope,#glossary-reorder-help){background-color:#1e293b !important;border-color:#475569 !important;color:#f1f5f9 !important;}', '.theme-dark [data-glossary-study-bar] span{color:#f8fafc !important;}', '.theme-dark [data-glossary-study-bar] button{background-color:#0f172a !important;color:#f8fafc !important;border-color:#64748b !important;}', '.theme-dark [data-glossary-study-bar] button[aria-pressed="true"]{background-color:#4338ca !important;color:#ffffff !important;border-color:#818cf8 !important;}', '.theme-dark [data-glossary-study-complete="true"]{background-color:#064e3b !important;border-color:#34d399 !important;color:#ecfdf5 !important;}', '.theme-contrast [data-help-key="glossary_health_check"] [data-hc-toggle="true"],.theme-contrast [data-help-key="glossary_health_check"] [data-hc-btn="dismiss"]{background-color:transparent !important;color:#ffff00 !important;}', '.theme-contrast [data-help-key="glossary_health_check"] :where(#glossary-health-check-title,#glossary-suggestion-status,p,span,[data-hc-label="true"],[data-hc-concept="true"]){color:#ffff00 !important;}', '.theme-contrast [data-help-key="glossary_health_check"] #glossary-health-check-details{border-top-color:#ffff00 !important;}', '.theme-contrast [data-help-key="glossary_health_check"] :where([data-hc-card="true"],[data-hc-badge="true"],[data-hc-grade="warn"],[data-hc-tier]){background-color:#000000 !important;border:1px solid #ffff00 !important;color:#ffff00 !important;}', '.theme-contrast [data-help-key="glossary_health_check"] [data-hc-grade="ok"]{background-color:#003300 !important;border:1px solid #00ff00 !important;color:#00ff00 !important;}', '.theme-contrast [data-help-key="glossary_health_check"] :where([data-hc-btn="reanalyze"],[data-hc-btn="add"]){background-color:#000000 !important;border:2px solid #ffff00 !important;color:#ffff00 !important;}', '.theme-contrast [data-help-key="glossary_health_check"] [data-hc-btn]:hover:not(:disabled){background-color:#ffff00 !important;color:#000000 !important;}', '.theme-contrast [data-help-key="glossary_add_term"] :where([data-add-term-icon="true"],[data-add-term-style-box="true"],select,input){background-color:#000000 !important;color:#ffff00 !important;border-color:#ffff00 !important;}', '.theme-contrast [data-help-key="glossary_add_term"] :where(label,p){color:#ffff00 !important;}', '.theme-contrast [data-help-key="glossary_add_term"] input::placeholder{color:#ffff00 !important;opacity:0.85;}', '.theme-contrast [data-help-key="glossary_add_term"] [data-add-term-btn="primary"]{background-color:#ffff00 !important;color:#000000 !important;border:2px solid #ffff00 !important;}', '.theme-contrast [data-help-key="glossary_add_term"] [data-add-term-btn="secondary"]{background-color:#000000 !important;color:#ffff00 !important;border:2px solid #ffff00 !important;}', '.theme-contrast [data-glossary-batch-images] :where(p,label,legend,div,[data-glossary-batch-status]){color:#ffff00 !important;}', '.theme-contrast [data-glossary-batch-images] :where(fieldset,[data-glossary-batch-confirm],input[type="text"]){background-color:#000000 !important;color:#ffff00 !important;border-color:#ffff00 !important;}', '.theme-contrast [data-glossary-batch-images] button{background-color:#000000 !important;color:#ffff00 !important;border:2px solid #ffff00 !important;}', '.theme-contrast [data-glossary-batch-images] button:hover:not(:disabled){background-color:#ffff00 !important;color:#000000 !important;}', '.theme-contrast :where([data-glossary-study-bar],[data-glossary-study-complete="true"],#glossary-selection-scope,#glossary-reorder-help){background-color:#000000 !important;border-color:#ffff00 !important;color:#ffff00 !important;}', '.theme-contrast [data-glossary-study-bar] span{color:#ffff00 !important;}', '.theme-contrast [data-glossary-study-bar] button{background-color:#000000 !important;color:#ffff00 !important;border:2px solid #ffff00 !important;}', '.theme-contrast [data-glossary-study-bar] button[aria-pressed="true"],.theme-contrast [data-glossary-study-bar] button:hover:not(:disabled){background-color:#ffff00 !important;color:#000000 !important;}', '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-glossary-flashcard-dialog="true"] #flashcard-edit-drawer{background-color:var(--allo-rt-surface-raised,#ffffff) !important;color:var(--allo-rt-fg,#432714) !important;border-inline-start:1px solid color-mix(in srgb,var(--allo-rt-border,#cbd5e1) 55%,transparent) !important;}',
// Live Glossary Edit Mode, Pronunciation & Etymology Editors, Flashcard Edit Drawer, Undo Toast & Empty State across Reading Themes, Dark and High-Contrast.
'[data-reading-theme]:where(:not([data-reading-theme=""]):not([data-reading-theme="default"])) :where(#glossary-selection-scope,#glossary-reorder-help,#glossary-table-layout-hint,[data-glossary-word-list] thead th[data-glossary-selection]){background-color:var(--allo-rt-surface,#fff3e8) !important;border-color:color-mix(in srgb,var(--allo-rt-border,#cbd5e1) 55%,transparent) !important;color:var(--allo-rt-fg,#0f172a) !important;}', '[data-reading-theme]:where(:not([data-reading-theme=""]):not([data-reading-theme="default"])) [data-glossary-word-list] thead th[data-glossary-selection] span{color:var(--allo-rt-fg,#0f172a) !important;}', '[data-reading-theme]:where(:not([data-reading-theme=""]):not([data-reading-theme="default"])) :where([data-glossary-word-list] tr[data-glossary-editing="true"],#flashcard-edit-drawer) :where(input:not([type="checkbox"]):not([type="radio"]),textarea,select){background-color:var(--allo-rt-surface-raised,#ffffff) !important;color:var(--allo-rt-fg,#0f172a) !important;border-color:color-mix(in srgb,var(--allo-rt-border,#cbd5e1) 65%,transparent) !important;}', '[data-reading-theme]:where(:not([data-reading-theme=""]):not([data-reading-theme="default"])) :where([data-glossary-word-list] tr[data-glossary-editing="true"],#flashcard-edit-drawer) :where(input,textarea)::placeholder{color:var(--allo-rt-muted,var(--allo-rt-fg,#475569)) !important;opacity:1;}', '[data-reading-theme]:where(:not([data-reading-theme=""]):not([data-reading-theme="default"])) :where([data-glossary-word-list] tr[data-glossary-editing="true"],#flashcard-edit-drawer) :where(label,summary,#flashcard-edit-title,[data-glossary-image-edit-note="true"],[data-glossary-image-controls="true"]>p),[data-reading-theme]:where(:not([data-reading-theme=""]):not([data-reading-theme="default"])) [data-glossary-empty-state="true"] span{color:var(--allo-rt-fg,#0f172a) !important;}', '[data-reading-theme]:where(:not([data-reading-theme=""]):not([data-reading-theme="default"])) :where([data-glossary-word-list] tr[data-glossary-editing="true"],#flashcard-edit-drawer) :where([data-glossary-pronunciation-editor],[data-glossary-etymology-editor],[data-glossary-root-row]){background-color:var(--allo-rt-surface,#fff3e8) !important;border-color:color-mix(in srgb,var(--allo-rt-border,#cbd5e1) 55%,transparent) !important;color:var(--allo-rt-fg,#0f172a) !important;}', '[data-reading-theme]:where(:not([data-reading-theme=""]):not([data-reading-theme="default"])) :where([data-glossary-pronunciation-editor],[data-glossary-etymology-editor]) :where(span,label){color:var(--allo-rt-fg,#0f172a) !important;}', '[data-reading-theme]:where(:not([data-reading-theme=""]):not([data-reading-theme="default"])) [data-glossary-pronunciation-editor] [data-glossary-custom-badge="true"]{background-color:color-mix(in srgb,var(--allo-rt-ok,#126836) 14%,var(--allo-rt-surface-raised,#ffffff)) !important;border:1px solid var(--allo-rt-ok,#126836) !important;color:var(--allo-rt-ok,#126836) !important;}', '[data-reading-theme]:where(:not([data-reading-theme=""]):not([data-reading-theme="default"])) :where([data-glossary-word-list] tr[data-glossary-editing="true"],#flashcard-edit-drawer) :where([data-glossary-stress-btn]:where(:not([aria-pressed="true"])),[data-glossary-reset-pronunciation],[data-glossary-add-root],[data-glossary-image-controls="true"]>div button,[data-drawer-open-glossary="true"]){background-color:var(--allo-rt-surface-raised,#ffffff) !important;border-color:color-mix(in srgb,var(--allo-rt-border,#cbd5e1) 65%,transparent) !important;color:var(--allo-rt-fg,#0f172a) !important;}', '[data-reading-theme]:where(:not([data-reading-theme=""]):not([data-reading-theme="default"])) :where([data-glossary-word-list] tr[data-glossary-editing="true"],#flashcard-edit-drawer) :where([data-glossary-stress-btn][aria-pressed="true"]){background-color:var(--allo-rt-ok,#126836) !important;border-color:var(--allo-rt-ok,#126836) !important;color:#ffffff !important;}', '[data-reading-theme]:where(:not([data-reading-theme=""]):not([data-reading-theme="default"])) :where([data-glossary-delete-term="true"],[data-help-key="glossary_remove_words"],[data-glossary-remove-root]){background-color:color-mix(in srgb,var(--allo-rt-err,#b21f24) 10%,var(--allo-rt-surface-raised,#ffffff)) !important;border:1px solid var(--allo-rt-err,#b21f24) !important;color:var(--allo-rt-err,#b21f24) !important;}', '[data-reading-theme]:where(:not([data-reading-theme=""]):not([data-reading-theme="default"])) :where([data-glossary-image-edit-apply="true"],[data-drawer-done="true"],[data-glossary-undo-action],[data-glossary-empty-state="true"] button){background-color:var(--allo-rt-fg,#432714) !important;border:1px solid var(--allo-rt-fg,#432714) !important;color:var(--allo-rt-surface-raised,#ffffff) !important;}', '[data-reading-theme="dark"] :is([data-glossary-image-edit-apply="true"],[data-drawer-done="true"],[data-glossary-undo-action],[data-glossary-empty-state="true"] button){background-color:#4338ca !important;border-color:#818cf8 !important;color:#ffffff !important;}', '[data-reading-theme="dark"] [data-glossary-stress-btn][aria-pressed="true"]{background-color:#047857 !important;border-color:#34d399 !important;color:#ffffff !important;}', '[data-reading-theme]:where(:not([data-reading-theme=""]):not([data-reading-theme="default"])) :where([data-glossary-generate-example],[data-glossary-generate-etymology="true"],[data-glossary-retry-translation],[data-drawer-kicker="true"]){background-color:transparent !important;color:var(--allo-rt-link,#1e4ed2) !important;}', '[data-reading-theme]:where(:not([data-reading-theme=""]):not([data-reading-theme="default"])) :where([data-glossary-move],[data-drawer-close="true"],[data-glossary-undo-dismiss="true"]){background-color:transparent !important;color:var(--allo-rt-fg,#0f172a) !important;}', '[data-reading-theme]:where(:not([data-reading-theme=""]):not([data-reading-theme="default"])) [data-glossary-translation-status]>span{background-color:color-mix(in srgb,var(--allo-rt-hl,#f97e1f) 18%,var(--allo-rt-surface-raised,#ffffff)) !important;border-color:var(--allo-rt-border,#a85b2f) !important;color:var(--allo-rt-fg,#432714) !important;}', '[data-reading-theme]:where(:not([data-reading-theme=""]):not([data-reading-theme="default"])) :where([data-glossary-translation-status]>p,[data-glossary-image-controls="true"]>[role="alert"]){color:var(--allo-rt-err,#b21f24) !important;}', '[data-reading-theme]:where(:not([data-reading-theme=""]):not([data-reading-theme="default"])) [data-glossary-undo]{background-color:var(--allo-rt-surface-raised,#ffffff) !important;border-color:var(--allo-rt-border,#a85b2f) !important;color:var(--allo-rt-fg,#0f172a) !important;}', '[data-reading-theme]:where(:not([data-reading-theme=""]):not([data-reading-theme="default"])) [data-glossary-undo]>p{color:var(--allo-rt-fg,#0f172a) !important;}', '[data-reading-theme="highContrast"] :is(#flashcard-edit-drawer,[data-glossary-undo]){background-color:#000000 !important;border:2px solid #ffff00 !important;color:#ffff00 !important;}', '[data-reading-theme="highContrast"] :is([data-glossary-stress-btn]:where(:not([aria-pressed="true"])),[data-glossary-reset-pronunciation],[data-glossary-add-root],[data-glossary-image-controls="true"]>div button,[data-drawer-open-glossary="true"],[data-drawer-close="true"],[data-glossary-move],[data-glossary-retry-translation],[data-glossary-undo-dismiss="true"]){background-color:#000000 !important;border:2px solid #ffff00 !important;color:#ffff00 !important;}', '[data-reading-theme="highContrast"] :is([data-glossary-stress-btn][aria-pressed="true"],[data-glossary-image-edit-apply="true"],[data-drawer-done="true"],[data-glossary-undo-action],[data-glossary-empty-state="true"] button){background-color:#ffff00 !important;border:2px solid #ffff00 !important;color:#000000 !important;}', '[data-reading-theme="highContrast"] :is([data-glossary-delete-term="true"],[data-help-key="glossary_remove_words"],[data-glossary-remove-root]){background-color:#000000 !important;border:2px solid #ff8080 !important;color:#ff8080 !important;}', '[data-reading-theme="highContrast"] [data-glossary-pronunciation-editor] [data-glossary-custom-badge="true"]{background-color:#003300 !important;border-color:#00ff00 !important;color:#00ff00 !important;}', '.theme-dark :where(#glossary-selection-scope,#glossary-table-layout-hint,[data-glossary-word-list] thead th[data-glossary-selection]){background-color:#0f172a !important;border-color:#334155 !important;color:#e2e8f0 !important;}', '.theme-dark [data-glossary-word-list] thead th[data-glossary-selection] span{color:#cbd5e1 !important;}', '.theme-dark #glossary-reorder-help{background-color:#451a03 !important;border-color:#f59e0b !important;color:#fde68a !important;}', '.theme-dark :where(#flashcard-edit-drawer,[data-glossary-undo]){background-color:#1e293b !important;border-color:#475569 !important;color:#f8fafc !important;}', '.theme-dark #flashcard-edit-drawer :where(#flashcard-edit-title,label,span,p),.theme-dark [data-glossary-undo]>p,.theme-dark [data-glossary-empty-state="true"] span{color:#f1f5f9 !important;}', '.theme-dark #flashcard-edit-drawer [data-drawer-kicker="true"]{color:#93c5fd !important;}', '.theme-dark :where([data-glossary-word-list] tr[data-glossary-editing="true"],#flashcard-edit-drawer) :where(input:not([type="checkbox"]):not([type="radio"]),textarea,select){background-color:#0f172a !important;color:#f8fafc !important;border-color:#64748b !important;}', '.theme-dark :where([data-glossary-word-list] tr[data-glossary-editing="true"],#flashcard-edit-drawer) :where(input,textarea)::placeholder{color:#94a3b8 !important;opacity:1;}', '.theme-dark :where([data-glossary-word-list] tr[data-glossary-editing="true"],#flashcard-edit-drawer) :where(label,summary,[data-glossary-image-edit-note="true"],[data-glossary-image-controls="true"]>p){color:#cbd5e1 !important;}', '.theme-dark :where([data-glossary-pronunciation-editor],[data-glossary-etymology-editor]){background-color:#1e293b !important;border-color:#475569 !important;color:#f1f5f9 !important;}', '.theme-dark #flashcard-edit-drawer [data-glossary-pronunciation-editor]{background-color:#0f172a !important;border-color:#334155 !important;}', '.theme-dark [data-glossary-etymology-editor] [data-glossary-root-row]{background-color:#0f172a !important;border-color:#475569 !important;}', '.theme-dark :where([data-glossary-pronunciation-editor],[data-glossary-etymology-editor]) :where(summary,span,label){color:#e2e8f0 !important;}', '.theme-dark [data-glossary-pronunciation-editor] [data-glossary-custom-badge="true"]{background-color:#064e3b !important;border:1px solid #34d399 !important;color:#a7f3d0 !important;}', '.theme-dark :where([data-glossary-stress-btn]:where(:not([aria-pressed="true"])),[data-glossary-reset-pronunciation],[data-glossary-add-root],[data-glossary-image-controls="true"]>div button,[data-drawer-open-glossary="true"]){background-color:#0f172a !important;border:1px solid #64748b !important;color:#f8fafc !important;}', '.theme-dark :where([data-glossary-stress-btn]:where(:not([aria-pressed="true"])),[data-glossary-reset-pronunciation],[data-glossary-add-root],[data-glossary-image-controls="true"]>div button,[data-drawer-open-glossary="true"]):hover:not(:disabled){background-color:#334155 !important;color:#ffffff !important;}', '.theme-dark [data-glossary-stress-btn][aria-pressed="true"]{background-color:#047857 !important;border-color:#34d399 !important;color:#ffffff !important;}', '.theme-dark :where([data-glossary-delete-term="true"],[data-help-key="glossary_remove_words"],[data-glossary-remove-root]){background-color:#450a0a !important;border:1px solid #f87171 !important;color:#fecaca !important;}', '.theme-dark :where([data-glossary-delete-term="true"],[data-help-key="glossary_remove_words"],[data-glossary-remove-root]):hover:not(:disabled){background-color:#7f1d1d !important;color:#ffffff !important;}', '.theme-dark [data-glossary-image-edit-apply="true"]{background-color:#facc15 !important;border:1px solid #fde047 !important;color:#0f172a !important;}', '.theme-dark :where([data-drawer-done="true"],[data-glossary-undo-action],[data-glossary-empty-state="true"] button){background-color:#4338ca !important;border:1px solid #818cf8 !important;color:#ffffff !important;}', '.theme-dark :where([data-glossary-generate-example],[data-glossary-generate-etymology="true"],[data-glossary-retry-translation]){background-color:transparent !important;color:#93c5fd !important;}', '.theme-dark :where([data-glossary-move],[data-drawer-close="true"],[data-glossary-undo-dismiss="true"]){background-color:transparent !important;color:#e2e8f0 !important;}', '.theme-dark :where([data-glossary-move],[data-glossary-retry-translation],[data-drawer-close="true"],[data-glossary-undo-dismiss="true"]):hover:not(:disabled){background-color:#334155 !important;color:#ffffff !important;}', '.theme-dark [data-glossary-translation-status]>span{background-color:#451a03 !important;border-color:#f59e0b !important;color:#fde68a !important;}', '.theme-dark :where([data-glossary-translation-status]>p,[data-glossary-image-controls="true"]>[role="alert"]){color:#fca5a5 !important;}', '.theme-contrast :where(#glossary-table-layout-hint,[data-glossary-word-list] thead th[data-glossary-selection],#flashcard-edit-drawer,[data-glossary-undo],[data-glossary-pronunciation-editor],[data-glossary-etymology-editor],[data-glossary-etymology-editor] [data-glossary-root-row]){background-color:#000000 !important;border:2px solid #ffff00 !important;color:#ffff00 !important;}', '.theme-contrast :where([data-glossary-word-list] tr[data-glossary-editing="true"],#flashcard-edit-drawer,[data-glossary-undo]) :where(h3,label,summary,span,p,[data-drawer-kicker="true"],[data-glossary-image-edit-note="true"]),.theme-contrast [data-glossary-word-list] thead th[data-glossary-selection] span,.theme-contrast [data-glossary-empty-state="true"] span{color:#ffff00 !important;}', '.theme-contrast :where([data-glossary-word-list] tr[data-glossary-editing="true"],#flashcard-edit-drawer) :where(input:not([type="checkbox"]):not([type="radio"]),textarea,select){background-color:#000000 !important;color:#ffff00 !important;border:2px solid #ffff00 !important;}', '.theme-contrast :where([data-glossary-word-list] tr[data-glossary-editing="true"],#flashcard-edit-drawer) :where(input,textarea)::placeholder{color:#ffff00 !important;opacity:0.85;}', '.theme-contrast :where([data-glossary-stress-btn]:where(:not([aria-pressed="true"])),[data-glossary-reset-pronunciation],[data-glossary-add-root],[data-glossary-image-controls="true"]>div button,[data-drawer-open-glossary="true"],[data-drawer-close="true"],[data-glossary-undo-dismiss="true"],[data-glossary-move],[data-glossary-retry-translation]){background-color:#000000 !important;border:2px solid #ffff00 !important;color:#ffff00 !important;}', '.theme-contrast :where([data-glossary-generate-example],[data-glossary-generate-etymology="true"]){background-color:transparent !important;color:#00ffff !important;}', '.theme-contrast :where([data-glossary-stress-btn][aria-pressed="true"],[data-glossary-image-edit-apply="true"],[data-drawer-done="true"],[data-glossary-undo-action],[data-glossary-empty-state="true"] button){background-color:#ffff00 !important;border:2px solid #ffff00 !important;color:#000000 !important;}', '.theme-contrast :where([data-glossary-delete-term="true"],[data-help-key="glossary_remove_words"],[data-glossary-remove-root]){background-color:#000000 !important;border:2px solid #ff8080 !important;color:#ff8080 !important;}', '.theme-contrast [data-glossary-pronunciation-editor] [data-glossary-custom-badge="true"]{background-color:#003300 !important;border:1px solid #00ff00 !important;color:#00ff00 !important;}', '.theme-contrast [data-glossary-translation-status]>span{background-color:#000000 !important;border:2px solid #ffff00 !important;color:#ffff00 !important;}', '.theme-contrast :where([data-glossary-translation-status]>p,[data-glossary-image-controls="true"]>[role="alert"]){color:#ff8080 !important;}',
// Dictionary Sense Picker, Add-Definition, Remove-Language Pill, Self-Test Row Controls & Read-Mode Etymology Chips across Reading Themes, Dark and High-Contrast.
'[data-reading-theme]:where(:not([data-reading-theme=""]):not([data-reading-theme="default"])) :where([data-glossary-add-definition],[data-glossary-check-meaning],[data-glossary-reveal-term],[data-glossary-reveal-translation],[data-glossary-mark-got-it]:where(:not([aria-pressed="true"])),[data-glossary-mark-review]:where(:not([aria-pressed="true"])),[data-glossary-hide-term],[data-glossary-root-chip="true"],[data-glossary-language-pill="true"]){background-color:var(--allo-rt-surface,#fff3e8) !important;border-color:color-mix(in srgb,var(--allo-rt-border,#cbd5e1) 60%,transparent) !important;color:var(--allo-rt-fg,#0f172a) !important;}', '[data-reading-theme]:where(:not([data-reading-theme=""]):not([data-reading-theme="default"])) :where([data-glossary-root-chip="true"] span,[data-glossary-language-pill="true"] span,[data-glossary-etymology-read="true"] p,[data-glossary-related-words="true"],[data-glossary-related-words="true"] span,[data-glossary-sense-choices] p,[data-glossary-sense-choice] span){color:var(--allo-rt-fg,#0f172a) !important;}', '[data-reading-theme]:where(:not([data-reading-theme=""]):not([data-reading-theme="default"])) [data-glossary-etymology-read="true"] summary{color:var(--allo-rt-link,#1e4ed2) !important;}', '[data-reading-theme]:where(:not([data-reading-theme=""]):not([data-reading-theme="default"])) [data-glossary-etymology-read="true"]>div{border-inline-start-color:color-mix(in srgb,var(--allo-rt-border,#cbd5e1) 55%,transparent) !important;}', '[data-reading-theme]:where(:not([data-reading-theme=""]):not([data-reading-theme="default"])) :where([data-glossary-sense-choices],[data-glossary-sense-choice]){background-color:var(--allo-rt-surface-raised,#ffffff) !important;border-color:color-mix(in srgb,var(--allo-rt-border,#cbd5e1) 60%,transparent) !important;color:var(--allo-rt-fg,#0f172a) !important;}', '[data-reading-theme]:where(:not([data-reading-theme=""]):not([data-reading-theme="default"])) :where([data-glossary-sense-choice],[data-glossary-root-chip="true"]):hover:not(:disabled){background-color:var(--allo-rt-surface-hover,#f2cfb4) !important;color:var(--allo-rt-fg,#0f172a) !important;}', '[data-reading-theme]:where(:not([data-reading-theme=""]):not([data-reading-theme="default"])) :where([data-glossary-mark-got-it][aria-pressed="true"]){background-color:var(--allo-rt-ok,#126836) !important;border-color:var(--allo-rt-ok,#126836) !important;color:#ffffff !important;}', '[data-reading-theme]:where(:not([data-reading-theme=""]):not([data-reading-theme="default"])) :where([data-glossary-mark-review][aria-pressed="true"]){background-color:var(--allo-rt-fg,#432714) !important;border-color:var(--allo-rt-fg,#432714) !important;color:var(--allo-rt-surface-raised,#ffffff) !important;}', '[data-reading-theme]:where(:not([data-reading-theme=""]):not([data-reading-theme="default"])) :where([data-glossary-remove-language],[data-glossary-etymology-speak="true"]){background-color:transparent !important;color:var(--allo-rt-fg,#0f172a) !important;}', '[data-reading-theme="dark"] [data-glossary-mark-got-it][aria-pressed="true"]{background-color:#047857 !important;border-color:#34d399 !important;color:#ffffff !important;}', '[data-reading-theme="dark"] [data-glossary-mark-review][aria-pressed="true"]{background-color:#b45309 !important;border-color:#fbbf24 !important;color:#ffffff !important;}', '[data-reading-theme="highContrast"] :is([data-glossary-add-definition],[data-glossary-check-meaning],[data-glossary-sense-choices],[data-glossary-sense-choice],[data-glossary-reveal-term],[data-glossary-reveal-translation],[data-glossary-mark-got-it]:where(:not([aria-pressed="true"])),[data-glossary-mark-review]:where(:not([aria-pressed="true"])),[data-glossary-hide-term],[data-glossary-root-chip="true"],[data-glossary-language-pill="true"]){background-color:#000000 !important;border:2px solid #ffff00 !important;color:#ffff00 !important;}', '[data-reading-theme="highContrast"] :is([data-glossary-mark-got-it][aria-pressed="true"],[data-glossary-mark-review][aria-pressed="true"]){background-color:#ffff00 !important;border:2px solid #ffff00 !important;color:#000000 !important;}', '[data-reading-theme="highContrast"] :is([data-glossary-remove-language],[data-glossary-etymology-speak="true"]){background-color:#000000 !important;border:2px solid #ffff00 !important;color:#ffff00 !important;}', '[data-reading-theme="highContrast"] [data-glossary-etymology-read="true"] summary{color:#00ffff !important;}', '.theme-dark :is([data-glossary-add-definition],[data-glossary-reveal-term],[data-glossary-reveal-translation],[data-glossary-hide-term],[data-glossary-language-pill="true"]){background-color:#1e293b !important;border-color:#64748b !important;color:#f8fafc !important;}', '.theme-dark [data-glossary-check-meaning]{background-color:#451a03 !important;border-color:#f59e0b !important;color:#fde68a !important;}', '.theme-dark [data-glossary-sense-choices]{background-color:#0f172a !important;border-color:#64748b !important;color:#f1f5f9 !important;}', '.theme-dark [data-glossary-sense-choices] p{color:#cbd5e1 !important;}', '.theme-dark [data-glossary-sense-choice]{background-color:#1e293b !important;border-color:#475569 !important;color:#f8fafc !important;}', '.theme-dark [data-glossary-sense-choice] span{color:#93c5fd !important;}', '.theme-dark [data-glossary-sense-choice]:hover:not(:disabled){background-color:#334155 !important;border-color:#818cf8 !important;color:#ffffff !important;}', '.theme-dark [data-glossary-mark-got-it]:where(:not([aria-pressed="true"])){background-color:#064e3b !important;border-color:#34d399 !important;color:#a7f3d0 !important;}', '.theme-dark [data-glossary-mark-got-it][aria-pressed="true"]{background-color:#047857 !important;border-color:#6ee7b7 !important;color:#ffffff !important;}', '.theme-dark [data-glossary-mark-review]:where(:not([aria-pressed="true"])){background-color:#451a03 !important;border-color:#f59e0b !important;color:#fde68a !important;}', '.theme-dark [data-glossary-mark-review][aria-pressed="true"]{background-color:#b45309 !important;border-color:#fcd34d !important;color:#ffffff !important;}', '.theme-dark [data-glossary-etymology-read="true"],.theme-dark [data-glossary-study-actions]{border-top-color:#334155 !important;}', '.theme-dark [data-glossary-etymology-read="true"] summary{color:#93c5fd !important;}', '.theme-dark [data-glossary-etymology-read="true"]>div{border-inline-start-color:#475569 !important;}', '.theme-dark [data-glossary-etymology-read="true"] p,.theme-dark [data-glossary-related-words="true"]{color:#e2e8f0 !important;}', '.theme-dark [data-glossary-related-words="true"] span{color:#cbd5e1 !important;}', '.theme-dark [data-glossary-root-chip="true"]{background-color:#1e293b !important;border-color:#64748b !important;color:#f8fafc !important;}', '.theme-dark [data-glossary-root-chip="true"] span{color:#cbd5e1 !important;}', '.theme-dark [data-glossary-root-chip="true"] span:first-child{color:#f8fafc !important;}', '.theme-dark :is([data-glossary-remove-language],[data-glossary-etymology-speak="true"]){background-color:transparent !important;color:#e2e8f0 !important;}', '.theme-dark [data-glossary-language-pill="true"]>span{color:#f8fafc !important;}', '.theme-contrast :is([data-glossary-add-definition],[data-glossary-check-meaning],[data-glossary-sense-choices],[data-glossary-sense-choice],[data-glossary-reveal-term],[data-glossary-reveal-translation],[data-glossary-mark-got-it]:where(:not([aria-pressed="true"])),[data-glossary-mark-review]:where(:not([aria-pressed="true"])),[data-glossary-hide-term],[data-glossary-root-chip="true"],[data-glossary-language-pill="true"]){background-color:#000000 !important;border:2px solid #ffff00 !important;color:#ffff00 !important;}', '.theme-contrast :is([data-glossary-sense-choices] p,[data-glossary-sense-choice] span,[data-glossary-etymology-read="true"] p,[data-glossary-root-chip="true"] span,[data-glossary-related-words="true"],[data-glossary-related-words="true"] span,[data-glossary-language-pill="true"]>span){color:#ffff00 !important;}', '.theme-contrast [data-glossary-etymology-read="true"],.theme-contrast [data-glossary-study-actions]{border-top-color:#ffff00 !important;}', '.theme-contrast [data-glossary-etymology-read="true"] summary{color:#00ffff !important;}', '.theme-contrast [data-glossary-etymology-read="true"]>div{border-inline-start-color:#ffff00 !important;}', '.theme-contrast :is([data-glossary-mark-got-it][aria-pressed="true"],[data-glossary-mark-review][aria-pressed="true"]){background-color:#ffff00 !important;border:2px solid #ffff00 !important;color:#000000 !important;}', '.theme-contrast :is([data-glossary-remove-language],[data-glossary-etymology-speak="true"]){background-color:#000000 !important;border:2px solid #ffff00 !important;color:#ffff00 !important;}', '.theme-dark [data-glossary-flashcard-dialog="true"]{background-color:#0f172a !important;color:#f1f5f9 !important;border-color:#475569 !important;}', '.theme-dark [data-glossary-flashcard-dialog="true"] [data-flashcard-face="front"],.theme-dark [data-glossary-flashcard-dialog="true"] [data-flashcard-summary="true"]{background-color:#1e293b !important;color:#f1f5f9 !important;border-color:#475569 !important;}', '.theme-dark [data-glossary-flashcard-dialog="true"] [data-flashcard-face="back"]{background-color:#1e293b !important;color:#f8fafc !important;border-color:#60a5fa !important;border-top:5px solid #60a5fa !important;}', '.theme-dark [data-glossary-flashcard-dialog="true"] :where([data-flashcard-panel="true"],[data-dict-fold="true"]){background-color:#0f172a !important;border-color:#475569 !important;color:#f1f5f9 !important;}', '.theme-dark [data-glossary-flashcard-dialog="true"] [data-dict-fold="true"] details{border-top-color:#334155 !important;color:#e2e8f0 !important;}', '.theme-dark [data-glossary-flashcard-dialog="true"] [data-dict-fold="true"] a{color:#93c5fd !important;}', '.theme-dark [data-glossary-flashcard-dialog="true"] [data-dict-audio-btn="true"]{background-color:#1e293b !important;color:#bfdbfe !important;border-color:#60a5fa !important;}', '.theme-dark [data-glossary-flashcard-dialog="true"] [data-dict-audio-btn="true"]:hover:not(:disabled){background-color:#334155 !important;color:#ffffff !important;}', '.theme-dark [data-glossary-flashcard-dialog="true"] [data-flashcard-face="front"] :where(h2,h3,p,span){color:#f1f5f9;}', '.theme-dark [data-glossary-flashcard-dialog="true"] [data-flashcard-face="front"] [data-flashcard-translation-language],.theme-dark [data-glossary-flashcard-dialog="true"] [data-flashcard-face="front"] [data-flashcard-source-language]{color:#a5b4fc !important;}', '.theme-dark [data-glossary-flashcard-dialog="true"] [data-flashcard-dot-status="unrated"]{background-color:rgba(241,245,249,0.5) !important;}', '.theme-contrast [data-glossary-flashcard-dialog="true"]{background-color:#000000 !important;color:#ffff00 !important;}', '.theme-contrast [data-glossary-flashcard-dialog="true"] [data-flashcard-face="front"],.theme-contrast [data-glossary-flashcard-dialog="true"] [data-flashcard-face="back"],.theme-contrast [data-glossary-flashcard-dialog="true"] [data-flashcard-summary="true"],.theme-contrast [data-glossary-flashcard-dialog="true"] [data-flashcard-action-bar="true"],.theme-contrast [data-glossary-flashcard-dialog="true"] :where([data-flashcard-panel="true"],[data-dict-fold="true"]){background-color:#000000 !important;color:#ffff00 !important;border-color:#ffff00 !important;}', '.theme-contrast [data-glossary-flashcard-dialog="true"] [data-flashcard-face] :where(h2,h3,p,span,summary,li,q,a){color:#ffff00 !important;}', '[data-glossary-flashcard-dialog] [data-flashcard-face] details[data-flashcard-meanings]{border-color:currentColor;overflow-wrap:anywhere;white-space:normal;}',
// The sticky deck controls would cover the second example and its feedback.
'[data-glossary-flashcard-dialog]:has([data-flashcard-meanings][open]) [data-flashcard-action-bar]{position:static;}', '.theme-dark [data-flashcard-meanings]{--meaning-bg:#0f172a;--meaning-fg:#f8fafc;--meaning-focus:#fde047;}', '.theme-contrast [data-flashcard-meanings]{--meaning-bg:#000;--meaning-fg:#ff0;--meaning-focus:#ff0;}', '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-flashcard-meanings]{--meaning-bg:var(--allo-rt-surface-raised,#fff);--meaning-fg:var(--allo-rt-fg,#432714);--meaning-focus:var(--allo-rt-fg,#432714);}', '[data-glossary-flashcard-dialog] [data-flashcard-face] details[data-flashcard-meanings] button{border:2px solid currentColor !important;background:transparent !important;color:inherit !important;overflow-wrap:anywhere;white-space:normal;text-transform:none;}', '[data-glossary-flashcard-dialog] [data-flashcard-face] details[data-flashcard-meanings] button[data-meaning-choice]{background:var(--meaning-bg,#fff) !important;color:var(--meaning-fg,#0f172a) !important;border-color:var(--meaning-fg,#fff) !important;}', '[data-glossary-flashcard-dialog] [data-flashcard-face] details[data-flashcard-meanings] button[data-meaning-choice] :is(b,strong,span){color:inherit !important;}', '[data-glossary-flashcard-dialog] [data-flashcard-face] details[data-flashcard-meanings] button[aria-pressed="true"]{font-weight:bold;box-shadow:inset 0 0 0 3px currentColor !important;border-style:double !important;border-color:currentColor !important;}', '[data-glossary-flashcard-dialog] [data-flashcard-face] details[data-flashcard-meanings] :is(button,summary):hover{text-decoration:underline;text-underline-offset:3px;}', '[data-glossary-flashcard-dialog] [data-flashcard-face] details[data-flashcard-meanings] :is(summary,button,[data-meaning-prompt]):focus-visible{outline:3px solid var(--meaning-focus,#fff) !important;outline-offset:2px !important;}', '.theme-dark [data-glossary-flashcard-dialog="true"] button[data-flashcard-quiz-option]:not([data-flashcard-quiz-state]),.theme-dark [data-glossary-flashcard-dialog="true"] button[data-flashcard-quiz-state="dimmed"]{background-color:#0f172a !important;color:#f8fafc !important;border-color:#94a3b8 !important;}', '.theme-dark [data-glossary-flashcard-dialog="true"] button[data-flashcard-quiz-option]:hover:not(:disabled){background-color:#334155 !important;border-color:#7dd3fc !important;}', '.theme-contrast [data-glossary-flashcard-dialog="true"] button[data-flashcard-quiz-option]{background-color:#000000 !important;color:#ffff00 !important;border-color:#ffff00 !important;}', '.theme-contrast [data-glossary-flashcard-dialog="true"] button[data-flashcard-quiz-option] span{color:inherit !important;}', '.theme-contrast [data-glossary-flashcard-dialog="true"] button[data-flashcard-quiz-option]:is(:hover,:focus-visible):not(:disabled){background-color:#ffff00 !important;color:#000000 !important;outline:3px solid #ffff00 !important;outline-offset:2px !important;}', '.theme-contrast [data-glossary-flashcard-dialog="true"] button[data-flashcard-quiz-state="correct"]{border-color:#00ff00 !important;}', '.theme-contrast [data-glossary-flashcard-dialog="true"] button[data-flashcard-quiz-state="wrong"]{border-color:#ff8080 !important;}', '.theme-contrast [data-glossary-flashcard-dialog="true"] [data-dict-fold="true"] details{border-top-color:#ffff00 !important;}', '.theme-contrast [data-glossary-flashcard-dialog="true"] [data-dict-audio-btn="true"]{background-color:#000000 !important;color:#ffff00 !important;border:2px solid #ffff00 !important;}', '.theme-contrast [data-glossary-flashcard-dialog="true"] [data-dict-audio-btn="true"] span{color:inherit !important;}', '.theme-contrast [data-glossary-flashcard-dialog="true"] [data-dict-audio-btn="true"]:hover:not(:disabled){background-color:#ffff00 !important;color:#000000 !important;}', '[data-glossary-word-list] tbody>tr[data-glossary-playing="true"]{border-color:#4f46e5;box-shadow:0 0 0 2px rgba(79,70,229,0.28),0 6px 16px rgba(15,23,42,0.08);}', '.theme-dark [data-glossary-word-list] tbody>tr[data-glossary-playing="true"]{border-color:#818cf8;box-shadow:0 0 0 2px rgba(129,140,248,0.4);}', '.theme-contrast [data-glossary-word-list] tbody>tr[data-glossary-playing="true"]{outline:3px solid #ffff00;outline-offset:2px;}', '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-glossary-word-list] tbody>tr[data-glossary-playing="true"]{border-color:var(--allo-rt-focus,#1d4ed8);box-shadow:0 0 0 2px color-mix(in srgb,var(--allo-rt-focus,#1d4ed8) 38%,transparent);}', '[data-glossary-word-list] td[data-glossary-pane-playing="true"]{background-color:rgba(79,70,229,0.06);}', '.theme-dark [data-glossary-word-list] td[data-glossary-pane-playing="true"]{background-color:rgba(129,140,248,0.12);}', '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-glossary-word-list] td[data-glossary-pane-playing="true"]{background-color:color-mix(in srgb,var(--allo-rt-hl,#f97e1f) 14%,transparent);}', '[data-glossary-word-list] tbody>tr[data-glossary-study-mark="got-it"]{border-inline-start:4px solid #059669;}', '[data-glossary-word-list] tbody>tr[data-glossary-study-mark="review"]{border-inline-start:4px solid #d97706;}', '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-glossary-word-list] tbody>tr[data-glossary-study-mark="got-it"]{border-inline-start:4px solid var(--allo-rt-ok,#126836);}', '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-glossary-word-list] tbody>tr[data-glossary-study-mark="review"]{border-inline-start:4px solid var(--allo-rt-hl,#d97706);}', '.theme-contrast [data-glossary-word-list] tbody>tr[data-glossary-study-mark="got-it"]{border-inline-start:4px solid #00ff00;}', '.theme-contrast [data-glossary-word-list] tbody>tr[data-glossary-study-mark="review"]{border-inline-start:4px solid #ffff00;}', '[data-glossary-word-list] td textarea,[data-glossary-word-list] td select{min-width:0;max-width:100%;}', '[data-glossary-word-list] [data-glossary-mobile-label]{display:block;margin-bottom:8px;font-size:max(11px,0.72rem);font-weight:700;letter-spacing:0.06em;text-transform:uppercase;font-style:normal;}', '[data-glossary-word-list] [data-glossary-section-label]{font-size:max(11px,0.72rem);font-weight:700;letter-spacing:0.06em;text-transform:uppercase;line-height:1.35;}', '[data-glossary-word-list] [data-glossary-etymology-read="true"]>div{padding-inline-start:0.875rem;border-inline-start:2px solid #c7d2fe;}', '[data-glossary-word-list] [data-glossary-single-audio="true"]{margin-inline-end:2.875rem;}', '[data-glossary-word-list] td[data-glossary-definition]>[data-glossary-mobile-label]{color:var(--allo-rt-muted,#64748b);}', '[data-glossary-word-list] td[data-glossary-translation]>[data-glossary-mobile-label]{color:var(--allo-rt-link,#4f46e5);}', '[data-glossary-word-list] td[data-glossary-translation][data-glossary-trans-dir="rtl"]>[data-glossary-mobile-label]{text-align:end;}', '.theme-dark [data-glossary-word-list] td[data-glossary-definition]>[data-glossary-mobile-label]{color:#94a3b8;}', '.theme-dark [data-glossary-word-list] td[data-glossary-translation]>[data-glossary-mobile-label]{color:#a5b4fc;}', '.theme-contrast [data-glossary-word-list] td[data-glossary-definition]>[data-glossary-mobile-label],.theme-contrast [data-glossary-word-list] td[data-glossary-translation]>[data-glossary-mobile-label]{color:#ffff00;}', '[data-glossary-word-list] [data-glossary-selection] [data-glossary-mobile-label]{display:inline;margin-bottom:0;margin-inline-start:8px;text-transform:none;letter-spacing:normal;font-size:0.8125rem;}', '@container (max-width:30rem){', '[data-glossary-word-list] td img{height:auto !important;}', '[data-glossary-word-list] [data-glossary-term-top]{flex-direction:column;align-items:stretch;gap:8px;}', '[data-glossary-word-list] tbody>tr[data-glossary-editing="false"] [data-glossary-term-actions]{justify-content:flex-start;margin-top:0;margin-inline-start:-12px;}', '[data-glossary-word-list] tbody>tr[data-glossary-editing="false"] [data-glossary-term-media]{align-items:flex-start;}', '[data-glossary-word-list] [data-glossary-term-text]{font-size:clamp(1.0625rem,4.6cqi,1.25rem);overflow-wrap:break-word;word-break:normal;hyphens:none;}', '[data-glossary-word-list] [data-glossary-prose]{overflow-wrap:break-word;word-break:normal;hyphens:none;}', '}',
// Beside the headword instead of between the word and its definition.
// Leave the full-size zoom, editing and print paths alone.
'@container (min-width:16rem) and (max-width:39.999rem){', '[data-glossary-word-list] tr[data-glossary-has-image="true"][data-glossary-editing="false"] [data-glossary-term-layout]{flex-direction:row;align-items:center;gap:8px;}', '[data-glossary-word-list] tr[data-glossary-editing="false"] [data-glossary-term-media]{max-width:min(26cqi,7rem);}', '[data-glossary-word-list] tr[data-glossary-editing="false"] [data-glossary-term-media] :is(div,button){max-width:100%;}', '[data-glossary-word-list] tr[data-glossary-editing="false"] [data-glossary-term-media] button[data-glossary-image-zoom] img{max-width:100%;max-height:min(28cqi,7rem);height:auto !important;}', '[data-glossary-word-list] tr[data-glossary-editing="false"] td:is([data-glossary-term],[data-glossary-definition]){padding:10px 12px;}', '}', '@container (max-width:24rem){', '[data-glossary-word-list] td[data-glossary-definition] [data-glossary-prose],[data-glossary-word-list] td[data-glossary-translation] [data-glossary-prose]{flex:1 1 100%;width:100%;}', '[data-glossary-word-list] td[data-glossary-definition] [data-glossary-meaning]>div:first-child,[data-glossary-word-list] td[data-glossary-translation]>div>div:first-child{flex-wrap:wrap;}', '[data-glossary-word-list] tbody>tr[data-glossary-editing="false"] [data-glossary-definition-actions],[data-glossary-word-list] tbody>tr[data-glossary-editing="false"] td[data-glossary-translation] [role="toolbar"]{margin-top:2px;margin-inline-start:-12px;}', '[data-glossary-word-list] [data-glossary-single-audio="true"]{margin-inline-end:0;}', '}', '[data-glossary-word-list][data-glossary-density="compact"] tbody{gap:8px;}', '[data-glossary-word-list][data-glossary-density="compact"] tbody>tr{border-radius:10px;}', '[data-glossary-word-list][data-glossary-density="compact"] tbody>tr>td{padding:10px 14px;}', '[data-glossary-word-list][data-glossary-density="compact"] [data-glossary-mobile-label]{margin-bottom:4px;}', '[data-glossary-word-list][data-glossary-density="compact"] [data-glossary-meaning]{gap:6px;}', '[data-glossary-word-list][data-glossary-density="compact"] [data-glossary-term-text]{font-size:1.0625rem;}', '[data-glossary-word-list][data-glossary-density="compact"] [data-glossary-prose]{font-size:1rem;line-height:1.5;}', '[data-glossary-word-list][data-glossary-density="compact"] tbody>tr[data-glossary-editing="false"] td img{max-width:112px;max-height:112px;}', '@container (min-width:40rem){', '[data-glossary-word-list] tbody>tr>td{padding:16px 20px;}', '[data-glossary-word-list][data-glossary-density="compact"] tbody>tr>td{padding:10px 16px;}', '[data-glossary-word-list] tbody>tr>td[data-glossary-selection]{padding:10px 20px;}',
// No-image cards & medium-width bilingual cards: full-width header strip + side-by-side panes.
'[data-glossary-word-list] tbody>tr[data-glossary-entry-key][data-glossary-lang-count="1"],[data-glossary-word-list] tbody>tr[data-glossary-entry-key][data-glossary-lang-count="multi"]{grid-template-columns:repeat(2,minmax(0,1fr));}', '[data-glossary-word-list] tbody>tr[data-glossary-entry-key]>td[data-glossary-selection]{grid-column:1 / -1;}', '[data-glossary-word-list] tbody>tr[data-glossary-entry-key][data-glossary-has-image="false"]>td[data-glossary-term],[data-glossary-word-list] tbody>tr[data-glossary-entry-key][data-glossary-lang-count="1"]>td[data-glossary-term],[data-glossary-word-list] tbody>tr[data-glossary-entry-key][data-glossary-lang-count="multi"]>td[data-glossary-term]{grid-column:1 / -1;}', '[data-glossary-word-list] tbody>tr[data-glossary-entry-key][data-glossary-has-image="true"][data-glossary-editing="false"][data-glossary-lang-count="1"] [data-glossary-term-layout],[data-glossary-word-list] tbody>tr[data-glossary-entry-key][data-glossary-has-image="true"][data-glossary-editing="false"][data-glossary-lang-count="multi"] [data-glossary-term-layout]{flex-direction:row;align-items:center;justify-content:space-between;gap:16px;}', '[data-glossary-word-list] tbody>tr[data-glossary-entry-key][data-glossary-lang-count="1"]>td[data-glossary-definition]+td[data-glossary-translation],[data-glossary-word-list] tbody>tr[data-glossary-entry-key][data-glossary-lang-count="multi"]>td[data-glossary-definition]+td[data-glossary-translation]{border-top:0;border-inline-start:1px solid #e2e8f0;border-inline-start-color:color-mix(in srgb,var(--allo-rt-border,#cbd5e1) 42%,transparent);}', '[data-glossary-word-list] tbody>tr[data-glossary-entry-key][data-glossary-lang-count="multi"]>td[data-glossary-translation][data-glossary-trans-col="right"]{border-inline-start:1px solid #e2e8f0;border-inline-start-color:color-mix(in srgb,var(--allo-rt-border,#cbd5e1) 42%,transparent);}', '[data-glossary-word-list] tbody>tr[data-glossary-entry-key][data-glossary-lang-count="multi"]>td[data-glossary-translation][data-glossary-trans-span="full"]{grid-column:1 / -1;border-inline-start:0;}', '[data-glossary-word-list] tbody>tr[data-glossary-entry-key][data-glossary-has-image="false"][data-glossary-lang-count="0"][data-glossary-editing="false"] [data-glossary-term-top]{max-width:54rem;}', '.theme-dark [data-glossary-word-list] tbody>tr[data-glossary-entry-key]>td[data-glossary-translation][data-glossary-trans-col="right"]{border-inline-start-color:#334155;}', '.theme-contrast [data-glossary-word-list] tbody>tr[data-glossary-entry-key]>td[data-glossary-translation][data-glossary-trans-col="right"]{border-inline-start-color:#ffff00;}',
// Monolingual card WITH image: uniform left visual rail + readable right pane.
'[data-glossary-word-list] tbody>tr[data-glossary-entry-key][data-glossary-has-image="true"][data-glossary-lang-count="0"]{grid-template-columns:clamp(296px,calc(var(--allo-glossary-img-size,192px) + 108px),368px) minmax(0,1fr);}', '[data-glossary-word-list][data-glossary-density="compact"] tbody>tr[data-glossary-entry-key][data-glossary-has-image="true"][data-glossary-editing="false"][data-glossary-lang-count="0"]{grid-template-columns:236px minmax(0,1fr);}', '[data-glossary-word-list] tbody>tr[data-glossary-entry-key][data-glossary-has-image="true"][data-glossary-editing="true"][data-glossary-lang-count="0"]{grid-template-columns:clamp(296px,calc(var(--allo-glossary-img-size,192px) + 108px),368px) minmax(0,1fr);}', '[data-glossary-word-list] tbody>tr[data-glossary-entry-key][data-glossary-has-image="true"][data-glossary-lang-count="0"]>td[data-glossary-term]{grid-column:1;border-bottom:0;border-inline-end:1px solid #e2e8f0;border-inline-end-color:color-mix(in srgb,var(--allo-rt-border,#cbd5e1) 42%,transparent);}', '[data-glossary-word-list] tbody>tr[data-glossary-entry-key][data-glossary-has-image="true"][data-glossary-editing="false"][data-glossary-lang-count="0"] [data-glossary-term-top]{flex-direction:column;align-items:stretch;gap:6px;}', '[data-glossary-word-list] tbody>tr[data-glossary-entry-key][data-glossary-has-image="true"][data-glossary-editing="false"][data-glossary-lang-count="0"] [data-glossary-term-actions]{justify-content:flex-start;margin-top:0;margin-inline-start:-12px;}', '[data-glossary-word-list] tbody>tr[data-glossary-entry-key][data-glossary-has-image="true"][data-glossary-editing="false"][data-glossary-lang-count="0"] [data-glossary-term-media]{align-items:flex-start;}', '[data-glossary-word-list] tbody>tr[data-glossary-entry-key][data-glossary-lang-count="0"][data-glossary-editing="false"] [data-glossary-meaning]>div:first-child,[data-glossary-word-list] tbody>tr[data-glossary-entry-key][data-glossary-lang-count="0"][data-glossary-editing="false"] [data-glossary-example-sentence]>div,[data-glossary-word-list] tbody>tr[data-glossary-entry-key][data-glossary-lang-count="0"][data-glossary-editing="false"] [data-glossary-etymology-read="true"]>div,[data-glossary-word-list] tbody>tr[data-glossary-entry-key][data-glossary-lang-count="0"][data-glossary-editing="false"] [data-glossary-context-sentence]>q{max-width:54rem;}', '.theme-dark [data-glossary-word-list] tbody>tr[data-glossary-entry-key][data-glossary-has-image="true"][data-glossary-lang-count="0"]>td[data-glossary-term]{border-inline-end-color:#334155;}', '.theme-contrast [data-glossary-word-list] tbody>tr[data-glossary-entry-key][data-glossary-has-image="true"][data-glossary-lang-count="0"]>td[data-glossary-term]{border-inline-end-color:#ffff00;}', '}', '@container (min-width:54rem){',
// Wide bilingual/multilingual card WITH image: uniform left rail + balanced 2-column reading panes.
'[data-glossary-word-list] tbody>tr[data-glossary-entry-key][data-glossary-has-image="true"][data-glossary-lang-count="1"],[data-glossary-word-list] tbody>tr[data-glossary-entry-key][data-glossary-has-image="true"][data-glossary-lang-count="multi"]{grid-template-columns:clamp(276px,calc(var(--allo-glossary-img-size,192px) + 88px),352px) minmax(0,1fr) minmax(0,1fr);}', '[data-glossary-word-list][data-glossary-density="compact"] tbody>tr[data-glossary-entry-key][data-glossary-has-image="true"][data-glossary-editing="false"][data-glossary-lang-count="1"],[data-glossary-word-list][data-glossary-density="compact"] tbody>tr[data-glossary-entry-key][data-glossary-has-image="true"][data-glossary-editing="false"][data-glossary-lang-count="multi"]{grid-template-columns:224px minmax(0,1fr) minmax(0,1fr);}', '[data-glossary-word-list] tbody>tr[data-glossary-entry-key][data-glossary-has-image="true"][data-glossary-editing="true"][data-glossary-lang-count="1"],[data-glossary-word-list] tbody>tr[data-glossary-entry-key][data-glossary-has-image="true"][data-glossary-editing="true"][data-glossary-lang-count="multi"]{grid-template-columns:clamp(280px,calc(var(--allo-glossary-img-size,192px) + 88px),352px) minmax(0,1fr) minmax(0,1fr);}', '[data-glossary-word-list] tbody>tr[data-glossary-entry-key][data-glossary-has-image="true"][data-glossary-editing="false"][data-glossary-lang-count="1"]>td[data-glossary-term],[data-glossary-word-list] tbody>tr[data-glossary-entry-key][data-glossary-has-image="true"][data-glossary-editing="false"][data-glossary-lang-count="multi"]>td[data-glossary-term]{grid-column:1;grid-row:1 / span var(--allo-glossary-rows,1);border-bottom:0;border-inline-end:1px solid #e2e8f0;border-inline-end-color:color-mix(in srgb,var(--allo-rt-border,#cbd5e1) 42%,transparent);}', '[data-glossary-word-list] tbody>tr[data-glossary-entry-key][data-glossary-has-image="true"][data-glossary-editing="false"][data-glossary-lang-count="1"] [data-glossary-term-top],[data-glossary-word-list] tbody>tr[data-glossary-entry-key][data-glossary-has-image="true"][data-glossary-editing="false"][data-glossary-lang-count="multi"] [data-glossary-term-top]{flex-direction:column;align-items:stretch;gap:6px;}', '[data-glossary-word-list] tbody>tr[data-glossary-entry-key][data-glossary-has-image="true"][data-glossary-editing="false"][data-glossary-lang-count="1"] [data-glossary-term-actions],[data-glossary-word-list] tbody>tr[data-glossary-entry-key][data-glossary-has-image="true"][data-glossary-editing="false"][data-glossary-lang-count="multi"] [data-glossary-term-actions]{justify-content:flex-start;margin-top:0;margin-inline-start:-12px;}', '[data-glossary-word-list] tbody>tr[data-glossary-entry-key][data-glossary-has-image="true"][data-glossary-editing="false"][data-glossary-lang-count="1"] [data-glossary-term-media],[data-glossary-word-list] tbody>tr[data-glossary-entry-key][data-glossary-has-image="true"][data-glossary-editing="false"][data-glossary-lang-count="multi"] [data-glossary-term-media]{align-items:flex-start;}', '[data-glossary-word-list] tbody>tr[data-glossary-entry-key][data-glossary-has-image="true"][data-glossary-editing="true"][data-glossary-lang-count="1"]>td[data-glossary-term],[data-glossary-word-list] tbody>tr[data-glossary-entry-key][data-glossary-has-image="true"][data-glossary-editing="true"][data-glossary-lang-count="multi"]>td[data-glossary-term]{grid-column:1;grid-row:2 / span var(--allo-glossary-rows,1);border-bottom:0;border-inline-end:1px solid #e2e8f0;border-inline-end-color:color-mix(in srgb,var(--allo-rt-border,#cbd5e1) 42%,transparent);}', '[data-glossary-word-list] tbody>tr[data-glossary-entry-key][data-glossary-has-image="true"][data-glossary-editing="false"][data-glossary-lang-count="1"] [data-glossary-term-layout],[data-glossary-word-list] tbody>tr[data-glossary-entry-key][data-glossary-has-image="true"][data-glossary-editing="false"][data-glossary-lang-count="multi"] [data-glossary-term-layout]{flex-direction:column;align-items:stretch;justify-content:flex-start;gap:10px;}', '[data-glossary-word-list] tbody>tr[data-glossary-entry-key][data-glossary-has-image="true"][data-glossary-lang-count="1"]>td[data-glossary-definition],[data-glossary-word-list] tbody>tr[data-glossary-entry-key][data-glossary-has-image="true"][data-glossary-lang-count="multi"]>td[data-glossary-definition]{grid-column:2;}', '[data-glossary-word-list] tbody>tr[data-glossary-entry-key][data-glossary-has-image="true"][data-glossary-lang-count="1"]>td[data-glossary-definition]+td[data-glossary-translation],[data-glossary-word-list] tbody>tr[data-glossary-entry-key][data-glossary-has-image="true"][data-glossary-lang-count="multi"]>td[data-glossary-definition]+td[data-glossary-translation]{grid-column:3;}', '[data-glossary-word-list] tbody>tr[data-glossary-entry-key][data-glossary-has-image="true"][data-glossary-lang-count="multi"]>td[data-glossary-translation][data-glossary-trans-span="full"]{grid-column:2 / -1;border-inline-start:0;}', '.theme-dark [data-glossary-word-list] tbody>tr[data-glossary-entry-key][data-glossary-has-image="true"]>td[data-glossary-term]{border-inline-end-color:#334155;}', '.theme-contrast [data-glossary-word-list] tbody>tr[data-glossary-entry-key][data-glossary-has-image="true"]>td[data-glossary-term]{border-inline-end-color:#ffff00;}', '}',
// Wave 30B: Full Reading-Theme, Dark & High-Contrast text/surface parity for glossary word cards (including [data-reading-theme="dark"] & [data-reading-theme="highContrast"]).
':is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-glossary-word-list] tbody>tr :where(div,p,span,strong,em,q,li,label,summary){color:var(--allo-rt-fg,#432714) !important;}', ':is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-glossary-word-list] tbody>tr :where(.text-indigo-900,.text-indigo-800,.text-indigo-700,.text-blue-800,.text-blue-700){color:var(--allo-rt-link,#1e4ed2) !important;}', ':is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-glossary-word-list] tbody>tr :where([class*="bg-indigo-50"],[class*="bg-slate-50"],[class*="bg-amber-50"],[class*="bg-emerald-50"],[class*="bg-teal-50"]):not(button):not(input):not(textarea):not(select){background-color:var(--allo-rt-surface,#fff3e8) !important;border-color:color-mix(in srgb,var(--allo-rt-border,#a85b2f) 55%,transparent) !important;color:var(--allo-rt-fg,#432714) !important;}', ':is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-glossary-word-list] tbody>tr button:not([aria-pressed="true"]):not([data-glossary-image-zoom]):not([data-glossary-icon-btn="true"]):not([data-glossary-etymology-speak="true"]):not([data-glossary-mark-got-it]):not([data-glossary-mark-review]):not([data-glossary-delete-term="true"]):not([class*="bg-indigo-600"]):not([class*="bg-indigo-700"]){background-color:var(--allo-rt-control,#fffaf5) !important;border-color:color-mix(in srgb,var(--allo-rt-border,#a85b2f) 60%,transparent) !important;color:var(--allo-rt-fg,#432714) !important;}', ':is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-glossary-word-list] tbody>tr button:is([data-glossary-icon-btn="true"],[data-glossary-etymology-speak="true"]){background-color:transparent !important;border-color:transparent !important;color:var(--allo-rt-fg,#432714) !important;}', ':is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-glossary-word-list] tbody>tr button:is([data-glossary-icon-btn="true"],[data-glossary-etymology-speak="true"]):hover:not(:disabled){background-color:var(--allo-rt-surface-hover,#f2cfb4) !important;}', ':is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-glossary-word-list]:not(:where(.allo-rt-light *)) tbody>tr{background-color:#1e293b !important;border-color:#475569 !important;color:#f1f5f9 !important;}', ':is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-glossary-word-list]:not(:where(.allo-rt-light *)) tbody>tr>td[data-glossary-term],:is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-glossary-word-list]:not(:where(.allo-rt-light *)) tbody>tr>td[data-glossary-selection]{background-color:#0f172a !important;border-bottom-color:#334155 !important;color:#f1f5f9 !important;}', ':is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-glossary-word-list]:not(:where(.allo-rt-light *)) tbody>tr :where(div,p,span,strong,em,q,li,label,summary){color:#f1f5f9 !important;}', ':is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-glossary-word-list]:not(:where(.allo-rt-light *)) tbody>tr :where(.text-indigo-900,.text-indigo-800,.text-indigo-700,.text-blue-800,.text-blue-700){color:#c7d2fe !important;}', ':is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-glossary-word-list]:not(:where(.allo-rt-light *)) tbody>tr :where(.text-slate-600,.text-slate-500){color:#cbd5e1 !important;}', ':is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-glossary-word-list]:not(:where(.allo-rt-light *)) tbody>tr :where([class*="bg-indigo-50"],[class*="bg-slate-50"],[class*="bg-amber-50"],[class*="bg-emerald-50"],[class*="bg-teal-50"],[class*="bg-white"]):not(button):not(img):not(input):not(textarea):not(select){background-color:#0f172a !important;border-color:#475569 !important;color:#f1f5f9 !important;}', ':is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-glossary-word-list]:not(:where(.allo-rt-light *)) tbody>tr button:not([aria-pressed="true"]):not([data-glossary-image-zoom]):not([data-glossary-icon-btn="true"]):not([data-glossary-etymology-speak="true"]):not([data-glossary-mark-got-it]):not([data-glossary-mark-review]):not([data-glossary-delete-term="true"]):not([class*="bg-indigo-600"]):not([class*="bg-indigo-700"]){background-color:#0f172a !important;border-color:#64748b !important;color:#f8fafc !important;}', ':is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-glossary-word-list]:not(:where(.allo-rt-light *)) tbody>tr button:is([data-glossary-icon-btn="true"],[data-glossary-etymology-speak="true"]){background-color:transparent !important;border-color:transparent !important;color:#cbd5e1 !important;}', ':is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-glossary-word-list]:not(:where(.allo-rt-light *)) tbody>tr button:is([data-glossary-icon-btn="true"],[data-glossary-etymology-speak="true"]):hover:not(:disabled){background-color:#334155 !important;color:#ffffff !important;}', ':is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-glossary-word-list]:not(:where(.allo-rt-light *)) tbody>tr mark{background-color:#facc15 !important;color:#020617 !important;}', ':is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-glossary-view="true"] :focus-visible{outline:3px solid #93c5fd !important;outline-offset:2px !important;}', ':is(.theme-contrast,[data-reading-theme="highContrast"]) [data-glossary-word-list]:not(:where(.allo-rt-light *)) tbody>tr{background-color:#000000 !important;border:2px solid #ffff00 !important;color:#ffffff !important;}', ':is(.theme-contrast,[data-reading-theme="highContrast"]) [data-glossary-word-list]:not(:where(.allo-rt-light *)) tbody>tr>td[data-glossary-term],:is(.theme-contrast,[data-reading-theme="highContrast"]) [data-glossary-word-list]:not(:where(.allo-rt-light *)) tbody>tr>td[data-glossary-selection]{background-color:#000000 !important;border-bottom-color:#ffff00 !important;color:#ffff00 !important;}', ':is(.theme-contrast,[data-reading-theme="highContrast"]) [data-glossary-word-list]:not(:where(.allo-rt-light *)) tbody>tr :where(div,p,span,strong,em,q,li,label,summary){color:#ffffff !important;}', ':is(.theme-contrast,[data-reading-theme="highContrast"]) [data-glossary-word-list]:not(:where(.allo-rt-light *)) tbody>tr :where([data-glossary-term-text],.text-indigo-900,.text-indigo-800,.text-indigo-700,.text-blue-800,.text-blue-700){color:#ffff00 !important;}', ':is(.theme-contrast,[data-reading-theme="highContrast"]) [data-glossary-word-list]:not(:where(.allo-rt-light *)) tbody>tr :where([class*="bg-indigo-50"],[class*="bg-slate-50"],[class*="bg-amber-50"],[class*="bg-emerald-50"],[class*="bg-teal-50"],[class*="bg-white"]):not(button):not(img):not(input):not(textarea):not(select){background-color:#000000 !important;border:2px solid #ffffff !important;color:#ffffff !important;}', ':is(.theme-contrast,[data-reading-theme="highContrast"]) [data-glossary-word-list]:not(:where(.allo-rt-light *)) tbody>tr button:not([aria-pressed="true"]):not([data-glossary-image-zoom]):not([data-glossary-mark-got-it]):not([data-glossary-mark-review]):not([data-glossary-delete-term="true"]){background-color:#000000 !important;border:2px solid #ffff00 !important;color:#ffff00 !important;}', ':is(.theme-contrast,[data-reading-theme="highContrast"]) [data-glossary-word-list] [data-glossary-term-actions]{margin-inline-start:0 !important;}', ':is(.theme-contrast,[data-reading-theme="highContrast"]) [data-glossary-word-list]:not(:where(.allo-rt-light *)) tbody>tr button[aria-pressed="true"]{background-color:#ffff00 !important;border:2px solid #ffff00 !important;color:#000000 !important;}', ':is(.theme-contrast,[data-reading-theme="highContrast"]) [data-glossary-word-list]:not(:where(.allo-rt-light *)) tbody>tr mark{background-color:#ffff00 !important;color:#000000 !important;}', ':is(.theme-contrast,[data-reading-theme="highContrast"]) [data-glossary-view="true"] :focus-visible{outline:3px solid #ffff00 !important;outline-offset:2px !important;}', '}', '[data-glossary-view="true"] button,[data-glossary-view="true"] a,[data-glossary-view="true"] summary,[data-glossary-view="true"] [role="button"],[data-glossary-view="true"] input,[data-glossary-view="true"] select,[data-glossary-view="true"] textarea{touch-action:manipulation;}', '[data-glossary-view="true"] :focus-visible{outline:2px solid #4f46e5;outline-offset:2px;}', '@media (forced-colors: active){[data-glossary-view="true"] :focus-visible{outline:2px solid Highlight !important;outline-offset:2px !important;}}', '@media (prefers-reduced-motion: reduce){[data-glossary-view="true"],[data-glossary-view="true"] *{animation-duration:0.001ms !important;animation-iteration-count:1 !important;transition-duration:0.001ms !important;scroll-behavior:auto !important;}}'].join('\n');
function ensureGlossaryHoverStyles() {
  try {
    if (typeof document === 'undefined' || !document.head || typeof document.getElementById !== 'function' || typeof document.createElement !== 'function') return;
    if (document.getElementById(GLOSSARY_HOVER_STYLE_ID)) return;
    var el = document.createElement('style');
    el.id = GLOSSARY_HOVER_STYLE_ID;
    el.textContent = GLOSSARY_HOVER_CSS;
    document.head.appendChild(el);
  } catch (_e) {/* no document */}
}
ensureGlossaryHoverStyles();

// Highlight matching search query substrings cleanly without changing textContent.
function renderGlossaryHighlightedText(rawText, query, formatText, lang) {
  var text = String(rawText || '');
  var q = typeof query === 'string' ? query.trim() : '';
  var fmt = typeof formatText === 'function' ? formatText : function (s) {
    return s;
  };
  if (!text || q.length < 2) return fmt(text, lang);
  var escaped = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  var re;
  try {
    re = new RegExp('(' + escaped + ')', 'gi');
  } catch (_) {
    return fmt(text, lang);
  }
  var parts = text.split(re);
  if (parts.length <= 1) return fmt(text, lang);
  return parts.map(function (part, i) {
    if (!part) return null;
    return i % 2 === 1 ? /*#__PURE__*/React.createElement("mark", {
      key: i,
      "data-glossary-search-match": true,
      className: "rounded px-0.5 bg-amber-200/80 text-slate-950 font-semibold"
    }, fmt(part, lang)) : /*#__PURE__*/React.createElement(React.Fragment, {
      key: i
    }, fmt(part, lang));
  });
}

// Format "translatedTerm: translated definition" with a bold translated headword
// while keeping the exact textContent (including original colon/spacing) intact.
function renderGlossaryFormattedTranslation(rawText, lang, formatText, searchQuery) {
  var text = String(rawText || '');
  if (!text) return '';
  var firstLineEnd = text.indexOf('\n');
  var firstLine = firstLineEnd === -1 ? text : text.slice(0, firstLineEnd);
  var match = firstLine.match(/^([^\n:：.!?。！？]{1,64})(\s*[:：]\s*)(.+)$/);
  if (!match || /^https?$/i.test(match[1].trim()) || match[3].slice(0, 2) === '//') {
    return renderGlossaryHighlightedText(text, searchQuery, formatText, lang);
  }
  var headword = match[1];
  var sep = match[2];
  var rest = firstLineEnd === -1 ? match[3] : match[3] + text.slice(firstLineEnd);
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("strong", {
    "data-glossary-translation-headword": true,
    className: "font-bold text-slate-900"
  }, renderGlossaryHighlightedText(headword, searchQuery, formatText, lang)), /*#__PURE__*/React.createElement("span", {
    className: "font-semibold text-slate-700"
  }, sep), /*#__PURE__*/React.createElement("span", null, renderGlossaryHighlightedText(rest, searchQuery, formatText, lang)));
}

// A translation remembers the English it came from (item.translationSource[lang]);
// a different fingerprint now means the term or definition changed since. The
// host records it with this same function (GlossaryView.translationFingerprint, below).
function glossaryTranslationFingerprint(item) {
  var text = String(item && item.term || '').trim() + '\n' + String(item && item.def || '').trim();
  var h = 0x811c9dc5;
  for (var i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return 'fp-' + text.length.toString(36) + '-' + h.toString(36);
}

// One Tab stop per word row: its buttons share a roving tabindex, and the
// arrow keys, Home and End move between the ones showing. Text fields and
// the image picker dialog keep their own Tab order.
function glossaryRowControls(row) {
  return Array.prototype.filter.call(row.querySelectorAll('button, summary'), function (el) {
    return !el.closest('dialog, [role="dialog"]');
  });
}
function glossaryRowItemShown(el, row) {
  if (el.disabled || el.closest('[hidden]')) return false;
  for (var node = el; node && node !== row; node = node.parentElement) {
    if (node.style && node.style.display === 'none') return false;
    if (node.tagName === 'DETAILS' && !node.open && !(el.tagName === 'SUMMARY' && el.parentElement === node)) return false;
  }
  return true;
}
function syncGlossaryRowTabStop(row, memory) {
  var controls = glossaryRowControls(row);
  var items = controls.filter(function (el) {
    return glossaryRowItemShown(el, row);
  });
  var active = memory.get(row.getAttribute('data-glossary-entry-key'));
  if (items.indexOf(active) < 0) active = items[0] || null;
  controls.forEach(function (el) {
    var value = el === active ? '0' : '-1';
    if (el.getAttribute('tabindex') !== value) el.setAttribute('tabindex', value);
  });
  return items;
}
// Shared reading settings (font, size, spacing) for full-screen flashcards, which cover the header.
// Rendered only once the host publishes them; the panel opens inside the opener's dialog.
function GlossaryReadingSettingsButton(props) {
  var handleRef = React.useRef(null);
  React.useEffect(function () {
    return function () {
      if (handleRef.current) handleRef.current.close(false);
    };
  }, []);
  function readingAvailable() {
    var current = window.AlloModules && window.AlloModules.UIFontLibrary;
    return !!(current && typeof current.readingSettingsAvailable === 'function' && current.readingSettingsAvailable());
  }
  var [settingsAvailable, setSettingsAvailable] = React.useState(readingAvailable);
  React.useEffect(function () {
    // The host can publish its bridge after this view's first render.
    // Its settings event also covers resource views mounted during startup.
    function refreshAvailability() {
      setSettingsAvailable(readingAvailable());
    }
    window.addEventListener('alloflow:reading-settings-changed', refreshAvailability);
    refreshAvailability();
    return function () {
      window.removeEventListener('alloflow:reading-settings-changed', refreshAvailability);
    };
  }, []);
  var lib = window.AlloModules && window.AlloModules.UIFontLibrary;
  if (!settingsAvailable || !lib || typeof lib.readingSettingsAvailable !== 'function' || !lib.readingSettingsAvailable()) return null;
  return /*#__PURE__*/React.createElement("button", {
    type: "button",
    "aria-haspopup": "dialog",
    "aria-label": props.label,
    title: props.label,
    "data-reading-settings-button": "true",
    onClick: function (e) {
      handleRef.current = lib.openReadingSettings({
        opener: e.currentTarget,
        t: props.t
      });
    },
    className: 'min-h-11 min-w-11 inline-flex items-center justify-center font-bold transition-colors focus-visible:ring-2 focus-visible:ring-offset-2 ' + (props.showLabel ? 'max-w-full gap-2 rounded-lg text-start ' : 'rounded-full leading-none ') + (props.className || '')
  }, /*#__PURE__*/React.createElement("span", {
    "aria-hidden": "true"
  }, "Aa"), props.showLabel && /*#__PURE__*/React.createElement("span", {
    className: "min-w-0 break-words"
  }, props.label));
}
function glossaryStartProvenance(content, translate) {
  const seed = content && content.lessonPath && content.lessonPath.seed;
  if (seed && seed.kind === 'word-list') {
    return translate('glossary.flashcard_provenance_word_list', 'Provenance: started from a supplied word list.');
  }
  if (seed && seed.kind === 'blank') {
    return translate('glossary.flashcard_provenance_blank', 'Provenance: started as a blank draft.');
  }
  if (content && (content.sourceSelection === 'seed' || content.config && content.config.sourceSelection === 'seed')) {
    return translate('glossary.flashcard_provenance_independent', 'Provenance: started without a source passage.');
  }
  return translate('glossary.flashcard_provenance', "Provenance: generated from this lesson's source text and selected grade level.");
}

// Host "Needs AI setup" doorway for teacher AI actions; null on old hosts.
function _glossaryViewAiDoor(kind, t) {
  try {
    return typeof window.__alloAiSetupDoorway === 'function' ? window.__alloAiSetupDoorway(kind, t) : null;
  } catch (_) {
    return null;
  }
}
function glossarySafeImageDataUri(raw) {
  var s = String(raw || '').trim();
  if (/^data:image\/(png|jpeg|jpg|webp|gif|svg\+xml)/i.test(s)) return s;
  if (/^<svg[\s>]/i.test(s)) return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s);
  return '';
}
function buildGlossaryVocabEntries(items) {
  var list = Array.isArray(items) ? items : [];
  var out = [];
  var seen = new Set();
  for (var i = 0; i < list.length && out.length < 60; i++) {
    var item = list[i];
    if (!item || typeof item !== 'object' || item.isSelected === false) continue;
    var word = String(item.term || item.word || '').trim().slice(0, 80);
    if (!word) continue;
    var key = word.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    var meaning = String(item.def || item.definition || item.meaning || '').trim().slice(0, 400);
    var example = String(item.example || item.contextSentence || item.exampleSentence || item.sentence || '').trim().slice(0, 400);
    var pos = String(item.pos || item.partOfSpeech || '').trim().slice(0, 40);
    var tier = String(item.tier || '').trim().slice(0, 40);
    var rawImg = item.imgUri || item.image || item.imageUrl || item.pictureUri || item.svg || '';
    var imgUri = glossarySafeImageDataUri(rawImg);
    var alt = String(getGlossaryImageAlt(item) || item.alt || item.imageAlt || '').trim().slice(0, 160);
    out.push({
      word: word,
      meaning: meaning,
      example: example,
      pos: pos,
      tier: tier,
      imgUri: imgUri,
      alt: alt
    });
  }
  return out;
}
function glossaryWsEscapeHtml(str) {
  return String(str == null ? '' : str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}
function glossaryWorksheetVariant(resource, item, language) {
  var key = glossarySourceLanguageKey(language);
  var matches = value => key === glossarySourceLanguageKey(value);
  var termLanguage = glossaryFieldLanguage(resource, item);
  var definitionLanguage = glossaryFieldLanguage(resource, item, 'definition');
  var saved = Object.entries(item.translations || {}).find(([name]) => matches(name));
  var value = saved?.[1];
  var text = glossaryTranslationText(value);
  var separator = text.search(/[:：]/);
  var translated = window.AlloModules?.normalizeGlossaryTranslation?.(value) || {
    term: typeof value === 'object' && value ? value.term || value.word : separator >= 0 ? text.slice(0, separator) : '',
    definition: typeof value === 'object' && value ? value.def || value.definition || value.meaning : separator >= 0 ? text.slice(separator + 1) : text
  };
  var originalTerm = matches(termLanguage) ? item.term : key === 'en' ? item.term_en : '';
  var term = String(originalTerm || translated.term || '').trim();
  if (!term) return null;
  var definition = String((matches(definitionLanguage) ? item.def || item.definition || item.meaning : '') || translated.definition || '').trim();
  if (/^translation not available\.?$/i.test(definition)) definition = '';
  var example = matches(item.exampleLanguage || definitionLanguage) ? item.example || item.exampleSentence : '';
  var context = matches(item.contextSentenceLanguage) ? item.contextSentence : '';
  return {
    ...item,
    term,
    def: definition,
    definition,
    meaning: definition,
    example: example || context || '',
    contextSentence: '',
    exampleSentence: '',
    sentence: ''
  };
}
function glossaryWorksheetLanguages(resource, items) {
  var languages = new Map();
  var add = value => {
    var key = glossarySourceLanguageKey(value);
    if (key && !languages.has(key)) languages.set(key, value);
  };
  [resource?.meta?.translatedTo, resource?.config?.language, resource?.language].forEach(add);
  items.forEach(item => {
    add(glossaryFieldLanguage(resource, item));
    if (item.term_en) add('English');
    Object.keys(item.translations || {}).forEach(add);
  });
  return [...languages.values()].filter(language => items.some(item => glossaryWorksheetVariant(resource, item, language)));
}
function glossaryWorksheetCloze(example, word, language) {
  var sentence = String(example || '').normalize('NFC').trim();
  if (!sentence || !word) return null;
  var term = word.normalize('NFC').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  var noSpaces = /^(?:zh|ja|th|lo|km|my)(?:-|$)/i.test(glossarySourceLanguageKey(language));
  var pattern = noSpaces ? term : '(?<![\\p{L}\\p{M}\\p{N}])' + term + '(?![\\p{L}\\p{M}\\p{N}])';
  var match = new RegExp(pattern, 'iu').exec(sentence);
  return match ? {
    sentence,
    before: sentence.slice(0, match.index),
    after: sentence.slice(match.index + match[0].length)
  } : null;
}
function buildGlossaryVocabWorksheetHtml(title, entries, language) {
  var safeTitle = String(title || 'Vocabulary Worksheet').trim() || 'Vocabulary Worksheet';
  var items = Array.isArray(entries) ? entries : [];
  var languageInfo = glossaryLanguageInfo(language);
  var languageAttrs = ' lang="' + glossaryWsEscapeHtml(languageInfo.tag || '') + '" dir="' + languageInfo.dir + '"';
  var wordText = text => '<bdi' + languageAttrs + '>' + glossaryWsEscapeHtml(text) + '</bdi>';
  var compareWords = new Intl.Collator(languageInfo.tag || undefined).compare;
  var words = items.map(function (e) {
    return e.word;
  });
  var matchItems = items.filter(function (e) {
    return !!e.meaning;
  });
  var rotatedDefs = matchItems.length >= 2 ? matchItems.slice(1).concat(matchItems.slice(0, 1)) : matchItems.slice();
  var letterOf = function (idx) {
    var n = idx;
    var s = '';
    do {
      s = String.fromCharCode(65 + n % 26) + s;
      n = Math.floor(n / 26) - 1;
    } while (n >= 0);
    return s;
  };
  var answerLetterByWord = {};
  rotatedDefs.forEach(function (entry, idx) {
    answerLetterByWord[entry.word.toLowerCase()] = letterOf(idx);
  });
  var picItems = items.filter(function (e) {
    return !!e.imgUri;
  });
  var wordBankHtml = words.length ? '<div class="bank" data-vocab-word-bank="true"><strong>Word Bank:</strong> ' + words.slice().sort(compareWords).map(function (w) {
    return '<span class="chip">' + wordText(w) + '</span>';
  }).join(' ') + '</div>' : '';
  var part1Html = '';
  var key1Lines = [];
  if (matchItems.length) {
    part1Html = '<section class="sec" data-vocab-part="matching"><h2>Part 1 &#8212; Match the Word to Its Meaning</h2>' + '<p class="dir">Write the letter of the matching meaning on the line next to each word.</p>' + '<div class="match-grid"><ol class="col">' + matchItems.map(function (e, i) {
      return '<li><span class="blank-letter"></span> <strong>' + wordText(e.word) + '</strong></li>';
    }).join('') + '</ol><ol class="col defs" type="A">' + rotatedDefs.map(function (e, i) {
      return '<li><span class="def-letter">' + glossaryWsEscapeHtml(letterOf(i)) + '.</span> ' + wordText(e.meaning) + '</li>';
    }).join('') + '</ol></div></section>';
    key1Lines = matchItems.map(function (e) {
      return wordText(e.word) + ' — ' + (answerLetterByWord[e.word.toLowerCase()] || '') + ' (' + wordText(e.meaning) + ')';
    });
  }
  var key2Lines = [];
  var clozeHtml = items.length ? '<section class="sec" data-vocab-part="cloze"><h2>Part 2 &#8212; Fill in the Blank</h2>' + '<p class="dir">Choose a word from the Word Bank to complete each sentence, or write a sentence using the word.</p><ol class="list">' + items.map(function (e) {
    var cloze = glossaryWorksheetCloze(e.example, e.word, language);
    if (cloze) {
      key2Lines.push(wordText(e.word) + ' — <q' + languageAttrs + '>' + glossaryWsEscapeHtml(cloze.sentence) + '</q>');
      return '<li' + languageAttrs + '>' + glossaryWsEscapeHtml(cloze.before) + '<span class="blank-word"></span>' + glossaryWsEscapeHtml(cloze.after) + '</li>';
    }
    key2Lines.push(wordText(e.word) + ' — Answers will vary.');
    return '<li>Write a sentence using <strong>' + wordText(e.word) + '</strong>:<div class="write-line"></div></li>';
  }).join('') + '</ol></section>' : '';
  var key3Lines = [];
  var picHtml = picItems.length ? '<section class="sec" data-vocab-part="pictures"><h2>Part 3 &#8212; Name the Picture</h2>' + '<p class="dir">Write the matching vocabulary word on the line under each picture.</p><div class="pic-grid">' + picItems.map(function (e, i) {
    key3Lines.push(wordText(e.word));
    return '<figure class="pic-card"><div class="pic-num">' + (i + 1) + '.</div><img src="' + glossaryWsEscapeHtml(e.imgUri) + '" alt="' + glossaryWsEscapeHtml(e.alt || 'Vocabulary picture ' + (i + 1)) + '" /><div class="write-line"></div></figure>';
  }).join('') + '</div></section>' : '';
  var keySection = '<section class="answer-key" data-vocab-answer-key="true">' + '<h1>' + glossaryWsEscapeHtml(safeTitle) + ' &#8212; Teacher Answer Key</h1>' + (key1Lines.length ? '<h2>Part 1 &#8212; Match the Word to Its Meaning</h2><ol><li>' + key1Lines.join('</li><li>') + '</li></ol>' : '') + (key2Lines.length ? '<h2>Part 2 &#8212; Fill in the Blank</h2><ol><li>' + key2Lines.join('</li><li>') + '</li></ol>' : '') + (key3Lines.length ? '<h2>Part 3 &#8212; Name the Picture</h2><ol><li>' + key3Lines.join('</li><li>') + '</li></ol>' : '') + '</section>';
  var wsLangMap = {
    arabic: 'ar',
    hebrew: 'he',
    farsi: 'fa',
    persian: 'fa',
    urdu: 'ur',
    pashto: 'ps',
    kurdish: 'ku',
    sindhi: 'sd',
    uyghur: 'ug',
    yiddish: 'yi',
    spanish: 'es',
    french: 'fr',
    portuguese: 'pt',
    chinese: 'zh',
    japanese: 'ja',
    korean: 'ko',
    russian: 'ru',
    german: 'de',
    italian: 'it',
    vietnamese: 'vi',
    hindi: 'hi',
    tagalog: 'tl',
    somali: 'so',
    ukrainian: 'uk',
    haitian: 'ht'
  };
  var rawWsLang = String(typeof document !== 'undefined' && document.documentElement && document.documentElement.lang || 'en').trim();
  var wsLangKey = rawWsLang.toLowerCase().split(/[\s(]/)[0];
  var wsLang = wsLangMap[wsLangKey] || (/^[a-z]{2,3}(?:-[a-z0-9]{2,8})*$/i.test(rawWsLang) ? rawWsLang : 'en');
  var wsDir = /^(?:ar|he|iw|fa|ur|ps|sd|yi|ckb|ku|ug|dv)(?:-|$)/i.test(wsLang) || typeof document !== 'undefined' && document.documentElement && document.documentElement.dir === 'rtl' ? 'rtl' : 'ltr';
  return '<!DOCTYPE html><html lang="' + glossaryWsEscapeHtml(wsLang) + '"' + (wsDir === 'rtl' ? ' dir="rtl"' : '') + '><head><meta charset="utf-8">' + '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; img-src data:; font-src \'self\' data:; script-src \'none\'; base-uri \'none\'; form-action \'none\'; object-src \'none\'"><meta name="referrer" content="no-referrer">' + '<meta name="viewport" content="width=device-width,initial-scale=1">' + '<title>' + glossaryWsEscapeHtml(safeTitle) + ' — Vocabulary Worksheet</title>' + '<style>' + ':root{color-scheme:light;-webkit-print-color-adjust:exact;print-color-adjust:exact;}' + '@page{margin:0.6in;}*{box-sizing:border-box;}body{margin:0;padding:24px;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#111;background:#fff;line-height:1.45;}' + 'main{max-width:8.2in;margin:0 auto;overflow-wrap:anywhere;}header{border-bottom:2px solid #111;padding-bottom:10px;margin-bottom:16px;}' + 'h1{font-size:20px;margin:0 0 8px;}h2{font-size:15px;margin:16px 0 6px;border-bottom:1px solid #333;padding-bottom:3px;break-after:avoid;page-break-after:avoid;}' + '.meta{display:flex;gap:24px;font-size:13px;}.meta span{flex:1;border-bottom:1px solid #111;padding-bottom:2px;}' + '.bank{border:1.5px solid #111;padding:10px 12px;margin:12px 0;font-size:13px;}.chip{display:inline-block;border:1px solid #333;padding:2px 8px;margin:2px 4px 2px 0;font-weight:600;}' + '.dir{margin:0 0 10px;font-size:13px;font-style:italic;}.sec{margin-bottom:18px;}' + '.match-grid{display:grid;grid-template-columns:1fr 1.5fr;gap:18px;}.col{margin:0;padding-inline-start:20px;}.defs{list-style:none;padding-inline-start:0;}.def-letter{font-weight:700;margin-inline-end:4px;}' + '.col li,.list li{margin-bottom:8px;font-size:13.5px;break-inside:avoid;page-break-inside:avoid;}.blank-letter{display:inline-block;width:28px;border-bottom:1.5px solid #111;margin-inline-end:6px;}' + '.blank-word{display:inline-block;width:130px;border-bottom:1.5px solid #111;margin:0 4px;}.write-line{border-bottom:1.5px solid #111;height:24px;margin-top:4px;}' + '.pic-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:14px;}.pic-card{margin:0;border:1px solid #333;padding:10px;text-align:center;break-inside:avoid;}' + '.pic-num{text-align:start;font-weight:700;font-size:12px;}.pic-card img{max-width:100%;max-height:110px;object-fit:contain;filter:grayscale(100%);}' + '.answer-key{page-break-before:always;break-before:page;border-top:2px dashed #111;padding-top:16px;margin-top:28px;}' + '@media (max-width:600px){.match-grid,.pic-grid{grid-template-columns:1fr;}}' + '@media print{body{padding:0;}.answer-key{border-top:none;margin-top:0;padding-top:0;}}' + '</style></head><body><main>' + '<header><h1>' + glossaryWsEscapeHtml(safeTitle) + '</h1>' + '<div class="meta"><span>Name:</span><span>Date:</span></div></header>' + wordBankHtml + part1Html + clozeHtml + picHtml + keySection + '</main></body></html>';
}
function glossaryAuditTerms(items) {
  var list = Array.isArray(items) ? items.filter(function (e) {
    return e && typeof e === 'object';
  }) : [];
  var langSet = new Set();
  var entries = list.map(function (item, idx) {
    var term = String(item.term || item.word || item.front || 'Term ' + (idx + 1)).trim();
    var definition = String(item.definition || item.def || item.meaning || item.back || '').trim();
    var example = String(item.example || item.exampleSentence || item.context || item.sentence || '').trim();
    var contextSentence = String(item.contextSentence || '').trim();
    var tier = String(item.tier || item.category || '').trim();
    var pos = String(item.pos || item.partOfSpeech || '').trim();
    var sylParts = Array.isArray(item.syllables) ? item.syllables.map(function (p) {
      return String(p == null ? '' : typeof p === 'object' ? p.syllable || p.text || '' : p).trim();
    }).filter(Boolean) : [];
    var stressedSyllable = Number.isInteger(item.stressedSyllable) && item.stressedSyllable >= 0 && item.stressedSyllable < sylParts.length ? item.stressedSyllable : -1;
    var phoneticSpelling = String(item.phoneticSpelling || '').trim();
    var transliteration = String(item.transliteration || '').trim();
    var ipa = String(item.ipa || '').trim();
    var etymology = String(item.etymology || (item.etymologyByLang && typeof item.etymologyByLang === 'object' ? Object.values(item.etymologyByLang).find(function (v) {
      return typeof v === 'string' && v.trim();
    }) || '' : '') || '').trim();
    var roots = Array.isArray(item.roots) ? item.roots.filter(function (r) {
      return r && typeof r === 'object' && String(r.root || '').trim();
    }) : [];
    var rawImg = String(item.image || item.imgUri || item.imageUrl || '').trim();
    var _isSafeSvgDataUrl = function (u) {
      if (!/^data:image\/svg\+xml/i.test(u)) return false;
      var comma = u.indexOf(',');
      if (comma < 0) return false;
      var meta = u.slice(0, comma).toLowerCase();
      var body = u.slice(comma + 1);
      var decoded = '';
      try {
        if (/;base64\b/.test(meta)) {
          decoded = typeof atob === 'function' ? atob(body.replace(/\s+/g, '')) : typeof Buffer !== 'undefined' ? Buffer.from(body.replace(/\s+/g, ''), 'base64').toString('utf8') : '';
        } else {
          decoded = decodeURIComponent(body);
        }
      } catch (_) {
        return false;
      }
      if (!decoded) return false;
      return !/<script\b|\bon[a-z]+\s*=|javascript:|<foreignobject\b|\bxlink:href\s*=\s*["']?\s*(?:https?:|javascript:|data:)|<(?:iframe|object|embed)\b/i.test(decoded);
    };
    var image = /^data:image\/(?:png|jpe?g|gif|webp|avif);base64,[A-Za-z0-9+/=\s]+$/i.test(rawImg) || _isSafeSvgDataUrl(rawImg) ? rawImg : '';
    var imageAlt = item.imageDecorative === true ? '' : String(item.imageAlt || item.alt || term).trim();
    var defSource = String(item.defSource || '').trim();
    var translations = [];
    if (item.translations && typeof item.translations === 'object') {
      Object.keys(item.translations).forEach(function (lang) {
        var raw = item.translations[lang];
        var txt = glossaryTranslationText(raw);
        var translit = glossaryTranslationTransliteration(raw);
        if (lang && txt) {
          langSet.add(lang);
          var pair = raw && typeof raw === 'object' && !Array.isArray(raw);
          translations.push(pair ? {
            language: lang,
            text: txt,
            term: String(raw.term || raw.word || '').trim(),
            definition: String(raw.definition || raw.def || raw.meaning || '').trim(),
            transliteration: translit
          } : {
            language: lang,
            text: txt,
            transliteration: ''
          });
        }
      });
    }
    return {
      term: term,
      definition: definition,
      example: example,
      contextSentence: contextSentence,
      tier: tier,
      pos: pos,
      syllables: sylParts,
      stressedSyllable: stressedSyllable,
      phoneticSpelling: phoneticSpelling,
      transliteration: transliteration,
      ipa: ipa,
      etymology: etymology,
      roots: roots,
      image: image,
      imageAlt: imageAlt,
      defSource: defSource,
      translations: translations
    };
  });
  return {
    termCount: entries.length,
    exampleCount: entries.filter(function (e) {
      return !!(e.example || e.contextSentence);
    }).length,
    languages: Array.from(langSet),
    entries: entries
  };
}

// What a student's study sheet shows. The choices are remembered on this device.
var GLOSSARY_STUDY_OPTIONS_KEY = 'allo_glossary_study_sheet';
var GLOSSARY_STUDY_DEFAULTS = {
  pictures: true,
  translations: true,
  transliteration: true,
  vowelMarks: true,
  sentence: true,
  pronunciation: true,
  roots: false,
  writing: false,
  fold: false,
  large: false
};
function glossaryStudyOptions(saved) {
  var out = Object.assign({}, GLOSSARY_STUDY_DEFAULTS);
  Object.keys(out).forEach(function (key) {
    if (saved && typeof saved === 'object' && typeof saved[key] === 'boolean') out[key] = saved[key];
  });
  return out;
}
function readGlossaryStudyOptions() {
  try {
    return glossaryStudyOptions(JSON.parse(window.localStorage.getItem(GLOSSARY_STUDY_OPTIONS_KEY) || 'null', function (k, v) {
      return k === '__proto__' || k === 'constructor' || k === 'prototype' ? undefined : v;
    }));
  } catch (_) {
    return glossaryStudyOptions(null);
  }
}
// A saved translation is either { term, definition } or one "word: meaning" string.
function glossaryTranslationParts(tr) {
  if (tr.term || tr.definition) return {
    word: tr.term || '',
    meaning: tr.definition || ''
  };
  var text = String(tr.text || '').trim();
  var colon = /^https?:\/\//i.test(text) ? -1 : text.search(/[:：]/);
  var head = colon > 0 && colon <= 80 ? text.slice(0, colon).trim() : '';
  return head && !/^https?$/i.test(head) ? {
    word: head,
    meaning: text.slice(colon + 1).trim()
  } : {
    word: '',
    meaning: text
  };
}
function glossaryBuildStudySheetHtml(opts) {
  var cfg = opts && typeof opts === 'object' ? opts : {};
  var esc = glossaryWsEscapeHtml;
  var selfCheck = cfg.selfCheck === true;
  var show = glossaryStudyOptions(cfg.options);
  var vm = function (s) {
    return show.vowelMarks ? s : glossaryStripVowelMarks(s);
  };
  var label = function (key, fallback) {
    return esc(cfg.labels && cfg.labels[key] || fallback);
  };
  var audit = glossaryAuditTerms(cfg.items);
  var title = String(cfg.title || (selfCheck ? 'Vocabulary Self-Quiz' : 'Vocabulary Study Sheet')).trim() || 'Vocabulary Study Sheet';
  var baseLangInfo = glossaryLanguageInfo(cfg.language || 'English');
  var docLang = baseLangInfo.tag || 'en';
  var docDir = baseLangInfo.dir === 'rtl' ? 'rtl' : 'ltr';
  var exportedDate = '';
  try {
    exportedDate = new Date().toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  } catch (_) {}
  var hasImages = !selfCheck && show.pictures && audit.entries.some(function (e) {
    return !!e.image;
  });
  var hasDictCredit = !selfCheck && audit.entries.some(function (e) {
    return e.defSource === 'dictionary' || e.defSource === 'dictionary-edited';
  });
  var renderPronun = function (e) {
    var bits = [];
    if (show.pronunciation && e.syllables && e.syllables.length) {
      bits.push(e.syllables.map(function (p, i) {
        return (i > 0 ? '·' : '') + (i === e.stressedSyllable ? '<strong>' + esc(p) + '</strong>' : esc(p));
      }).join(''));
    }
    if (show.transliteration && e.transliteration) bits.push('<span class="tr-translit" dir="ltr" lang="en">' + esc(e.transliteration) + '</span>');
    if (show.pronunciation && e.phoneticSpelling) bits.push('<em>/' + esc(e.phoneticSpelling.replace(/^\/+|\/+$/g, '')) + '/</em>');
    if (show.pronunciation && e.ipa) bits.push('<span class="ipa">' + esc(e.ipa) + '</span>');
    if (e.pos) bits.push('<em>' + esc(e.pos) + '</em>');
    return bits.length ? '<div class="meta-line">' + bits.join(' · ') + '</div>' : '';
  };
  // Word-tier labels (Academic, Domain-Specific) are for teachers, so these student handouts leave them out.
  var bodyHtml = audit.entries.length ? selfCheck ? '<ol class="quiz-list">' + audit.entries.map(function (e) {
    return '<li><div class="term">' + esc(vm(e.term)) + '</div>' + '<div class="line"><span>Definition in your own words:</span></div>' + '<div class="line"><span>Use it in a sentence:</span></div></li>';
  }).join('') + '</ol>' : (show.fold ? '<p class="fold-note">' + label('fold_note', 'Fold the page back along the dashed line to hide the meanings. Say each meaning, then check.') + '</p>' : '') + '<table class="sheet' + (show.fold ? ' fold' : '') + '"><thead><tr>' + (hasImages ? '<th scope="col" class="img-cell">' + label('picture', 'Picture') + '</th>' : '') + '<th scope="col" class="word-cell">' + label('word', 'Word') + '</th><th scope="col" class="mean-cell">' + label('meaning', 'Meaning') + '</th></tr></thead><tbody>' + audit.entries.map(function (e) {
    var words = [],
      meanings = [],
      extra = [];
    (show.translations ? e.translations : []).forEach(function (tr) {
      var info = glossaryLanguageInfo(tr.language);
      var attrs = (info.tag ? ' lang="' + esc(info.tag) + '"' : '') + ' dir="' + (info.dir === 'rtl' ? 'rtl' : 'ltr') + '"';
      var parts = glossaryTranslationParts(tr);
      // The language is named once: over the translated word, or over the meaning when there is no separate word.
      var translitHtml = show.transliteration && tr.transliteration ? '<div class="tr-translit" dir="ltr" lang="en">' + esc(tr.transliteration) + '</div>' : '';
      if (parts.word) words.push('<div class="tr"><span class="tr-lang">' + esc(tr.language) + '</span><strong' + attrs + '>' + esc(vm(parts.word)) + '</strong>' + translitHtml + '</div>');
      if (parts.meaning) meanings.push('<div class="tr-def">' + (!parts.word || e.translations.length > 1 ? '<span class="tr-lang">' + esc(tr.language) + '</span>' : '') + '<div' + attrs + '>' + esc(vm(parts.meaning)) + '</div>' + (!parts.word ? translitHtml : '') + '</div>');
    });
    if (show.sentence && e.example) extra.push('<div class="note"><em>' + label('example', 'Example:') + '</em> ' + esc(vm(e.example)) + '</div>');
    if (show.sentence && e.contextSentence && e.contextSentence.toLowerCase() !== (e.example || '').toLowerCase()) extra.push('<div class="note"><em>' + label('in_text', 'In the text:') + '</em> <q>' + esc(vm(e.contextSentence)) + '</q></div>');
    if (show.roots && e.etymology) extra.push('<div class="note"><em>' + label('word_roots', 'Word roots:') + '</em> ' + esc(vm(e.etymology)) + '</div>');
    if (show.roots && e.roots && e.roots.length) {
      extra.push('<div class="roots">' + e.roots.map(function (r) {
        return '<span class="root-chip">' + esc(vm(r.root)) + (r.lang ? ' (' + esc(r.lang) + ')' : '') + (r.meaning ? ' = ' + esc(vm(r.meaning)) : '') + '</span>';
      }).join(' ') + '</div>');
    }
    if (show.writing) extra.push('<div class="write">' + label('write_prompt', 'Use it in a sentence, or draw it:') + '</div>');
    return '<tr>' + (hasImages ? '<td class="img-cell">' + (e.image ? '<img src="' + esc(e.image) + '" alt="' + esc(e.imageAlt) + '"' + (e.imageAlt ? '' : ' role="presentation"') + ' />' : '') + '</td>' : '') + '<td class="word-cell"><strong class="word">' + esc(vm(e.term)) + '</strong>' + renderPronun(e) + words.join('') + '</td>' + '<td class="mean-cell"><div>' + esc(vm(e.definition || '—')) + '</div>' + meanings.join('') + extra.join('') + '</td></tr>';
  }).join('') + '</tbody></table>' + (hasDictCredit && cfg.dictionaryCredit ? '<p class="credit">' + esc(cfg.dictionaryCredit) + '</p>' : '') : '<p class="muted">No vocabulary terms available.</p>';
  var readingTheme = String(cfg.readingTheme || 'default');
  var palettes = {
    warm: {
      bg: '#fff1e6',
      fg: '#432714',
      cardBg: '#fffaf5',
      thBg: '#f6dcc9',
      thFg: '#432714',
      border: '#a85b2f',
      accent: '#9a3412',
      title: '#432714',
      muted: '#5c3318',
      tierBg: '#f6dcc9',
      tierFg: '#432714',
      scheme: 'light'
    },
    sepia: {
      bg: '#f3eadb',
      fg: '#2a1f13',
      cardBg: '#fbf6ec',
      thBg: '#ede0ca',
      thFg: '#2a1f13',
      border: '#8c6d46',
      accent: '#92400e',
      title: '#2a1f13',
      muted: '#574229',
      tierBg: '#ede0ca',
      tierFg: '#2a1f13',
      scheme: 'light'
    },
    blue: {
      bg: '#eef5fc',
      fg: '#16304b',
      cardBg: '#f8fbff',
      thBg: '#dcebfa',
      thFg: '#16304b',
      border: '#3b82f6',
      accent: '#1d4ed8',
      title: '#16304b',
      muted: '#2c4c6e',
      tierBg: '#dbeafe',
      tierFg: '#1e3a8a',
      scheme: 'light'
    },
    green: {
      bg: '#eef7ec',
      fg: '#123f21',
      cardBg: '#f7fcf6',
      thBg: '#d9eed6',
      thFg: '#123f21',
      border: '#15803d',
      accent: '#15803d',
      title: '#123f21',
      muted: '#215732',
      tierBg: '#d9eed6',
      tierFg: '#123f21',
      scheme: 'light'
    },
    rose: {
      bg: '#fdf0f4',
      fg: '#561530',
      cardBg: '#fff8fa',
      thBg: '#f9dce5',
      thFg: '#561530',
      border: '#be185d',
      accent: '#be123c',
      title: '#561530',
      muted: '#752344',
      tierBg: '#f9dce5',
      tierFg: '#561530',
      scheme: 'light'
    },
    dyslexia: {
      bg: '#faf6e8',
      fg: '#1c1917',
      cardBg: '#fffdf5',
      thBg: '#f2ead2',
      thFg: '#1c1917',
      border: '#a16207',
      accent: '#92400e',
      title: '#1c1917',
      muted: '#44403c',
      tierBg: '#f2ead2',
      tierFg: '#1c1917',
      scheme: 'light'
    },
    dim: {
      bg: '#b7bec6',
      fg: '#0b0e14',
      cardBg: '#c9cfd6',
      thBg: '#d7dbe0',
      thFg: '#0b0e14',
      border: '#475569',
      accent: '#1e3a8a',
      title: '#0b0e14',
      muted: '#1e293b',
      tierBg: '#d7dbe0',
      tierFg: '#0b0e14',
      scheme: 'light'
    },
    dark: {
      bg: '#0f172a',
      fg: '#f1f5f9',
      cardBg: '#1e293b',
      thBg: '#0f172a',
      thFg: '#7dd3fc',
      border: '#475569',
      accent: '#38bdf8',
      title: '#bae6fd',
      muted: '#cbd5e1',
      tierBg: '#1e3a8a',
      tierFg: '#e0f2fe',
      scheme: 'dark'
    },
    highContrast: {
      bg: '#000000',
      fg: '#ffff00',
      cardBg: '#000000',
      thBg: '#000000',
      thFg: '#ffff00',
      border: '#ffff00',
      accent: '#ffff00',
      title: '#ffff00',
      muted: '#ffff00',
      tierBg: '#000000',
      tierFg: '#ffff00',
      scheme: 'dark'
    }
  };
  var pal = palettes[readingTheme] || {
    bg: '#f8fafc',
    fg: '#0f172a',
    cardBg: '#ffffff',
    thBg: '#f0f9ff',
    thFg: '#075985',
    border: '#cbd5e1',
    accent: '#0284c7',
    title: '#0c4a6e',
    muted: '#475569',
    tierBg: '#e0f2fe',
    tierFg: '#075985',
    scheme: 'light'
  };
  var bw = readingTheme === 'highContrast' ? '2px' : '1px';
  return '<!DOCTYPE html><html lang="' + esc(docLang) + '" dir="' + docDir + '"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">' + '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; img-src data:; base-uri \'none\'; form-action \'none\'; object-src \'none\';"><meta name="referrer" content="no-referrer">' + '<title>' + esc(title) + '</title>' + '<style>:root{color-scheme:' + pal.scheme + ';-webkit-print-color-adjust:exact;print-color-adjust:exact}@page{margin:12mm}body{font-family:system-ui,-apple-system,sans-serif;max-width:840px;margin:0 auto;padding:22px 16px;color:' + pal.fg + ';line-height:1.55;background:' + pal.bg + '}header{border-bottom:3px solid ' + pal.accent + ';padding-bottom:10px;margin-bottom:16px}h1{margin:0 0 6px;font-size:20px;color:' + pal.title + '}.meta{display:flex;flex-wrap:wrap;gap:12px;font-size:12px;color:' + pal.muted + '}table{width:100%;border-collapse:collapse;background:' + pal.cardBg + ';font-size:13px;color:' + pal.fg + '}tr{break-inside:avoid;page-break-inside:avoid}th,td{border:' + bw + ' solid ' + pal.border + ';padding:8px 10px;text-align:start;vertical-align:top}th{background:' + pal.thBg + ';color:' + pal.thFg + '}.img-cell{width:76px;text-align:center}.img-cell img{max-width:64px;max-height:64px;object-fit:contain;border-radius:6px}.meta-line{font-size:11.5px;color:' + pal.muted + ';margin-top:3px}.ipa{font-family:ui-monospace,Consolas,monospace}.roots{margin-top:4px}.root-chip{display:inline-block;font-size:11px;padding:1px 6px;border-radius:999px;border:' + bw + ' solid ' + pal.border + ';background:' + pal.tierBg + ';color:' + pal.tierFg + ';margin:2px 4px 2px 0}.credit{margin-top:10px;font-size:11px;color:' + pal.muted + '}.quiz-list{padding-inline-start:20px;margin:0}.quiz-list li{background:' + pal.cardBg + ';border:' + bw + ' solid ' + pal.border + ';border-radius:10px;padding:12px 14px;margin-bottom:12px;page-break-inside:avoid}.term{font-size:15px;font-weight:800;color:' + pal.title + ';margin-bottom:8px}.line{border-bottom:1.5px solid ' + pal.border + ';min-height:28px;margin-top:8px;font-size:11.5px;color:' + pal.muted + '}.muted{color:' + pal.muted + ';font-style:italic}footer{margin-top:16px;font-size:11px;color:' + pal.muted + ';text-align:center}.name-line{display:flex;gap:24px;font-size:14px;margin-top:10px}.name-line span{flex:1;border-bottom:1.5px solid ' + pal.muted + ';padding-bottom:3px}.name-line span:first-child{flex:2}.sheet{font-size:15px}.sheet .img-cell{width:132px}.sheet .img-cell img{max-width:116px;max-height:104px}.sheet .word-cell{width:26%}.sheet .word{font-size:1.15em}.sheet .meta-line{font-size:.87em}.tr{margin-top:6px}.tr strong{display:block}.tr-lang{display:block;font-size:.8em;color:' + pal.muted + '}.tr-translit{display:block;font-size:.85em;font-style:italic;color:' + pal.muted + ';margin-top:2px}.tr-def{margin-top:6px}.note{margin-top:6px;font-size:.87em;color:' + pal.muted + '}.write{margin-top:8px;min-height:96px;padding:4px 8px;font-size:.8em;color:' + pal.muted + ';border:1.5px dashed ' + pal.muted + ';border-radius:8px}.fold-note{font-size:14px;color:' + pal.muted + ';margin:0 0 10px}.sheet.fold .mean-cell{border-inline-start:2.5px dashed ' + pal.fg + '}.large .sheet{font-size:18pt;line-height:1.4}.large .name-line,.large .fold-note{font-size:18pt}.large .note,.large .meta-line,.large .tr-lang,.large .write{font-size:1em}.large .sheet .img-cell{width:150px}.large .sheet .img-cell img{max-width:134px;max-height:134px}.large h1{font-size:28px}@media (max-width:560px){.sheet .img-cell,.large .sheet .img-cell{width:84px}.sheet .img-cell img,.large .sheet .img-cell img{max-width:68px}.sheet td{overflow-wrap:anywhere}}@media print{:root{color-scheme:light}body{background:#fff;color:#0f172a;padding:0}header{border-bottom-color:#0284c7}h1,.term{color:#0c4a6e}table,.quiz-list li{background:#fff;color:#0f172a}th,td,.quiz-list li{border:1px solid #cbd5e1}th{background:#f0f9ff;color:#075985}.root-chip{background:#e0f2fe;color:#075985;border:1px solid #bae6fd}.meta,.meta-line,.line,.muted,.credit,.tr-lang,.tr-translit,.note,.write,.fold-note,footer{color:#475569}.name-line span,.write{border-color:#475569}.sheet.fold .mean-cell{border-inline-start:2.5px dashed #334155}}</style>' + '</head><body' + (!selfCheck && show.large ? ' class="large"' : '') + '>' + '<header><h1>' + esc(title) + '</h1>' + (selfCheck ? '<div class="meta"><span><strong>Mode:</strong> Spoiler-Free Self-Quiz</span><span><strong>Terms:</strong> ' + audit.termCount + '</span>' + (exportedDate ? '<span><strong>Exported:</strong> ' + esc(exportedDate) + '</span>' : '') + '</div>' : '<div class="name-line"><span>' + label('name', 'Name') + '</span><span>' + label('date', 'Date') + '</span></div>') + '</header>' + '<main>' + bodyHtml + '</main>' + '<footer>' + (selfCheck ? 'Generated by AlloFlow Vocabulary Studio &bull; Offline-safe CSP HTML Export' : 'AlloFlow') + '</footer>' + '</body></html>';
}

// Fill the Gap (no AI): each word goes back into a sentence from the glossary's
// own source passage, or the source sentence saved on the entry.
var GLOSSARY_FILL_GAP_MINIMUM = 3;
// A gap sentence must end like one; a page title such as "SCRIVENER Definition & Meaning" does not.
var GLOSSARY_FILL_GAP_SENTENCE_END = /[.!?…。！？؟।]["'”’)\]]*$/u;
var GLOSSARY_FILL_GAP_SKIP_LINE = /^\s*(?:#{1,6}(?:\s|$)|\||<\/?(?:h[1-6]|table|tr)\b|(?:[-*_]\s*){3,}$)/i;
function glossaryFillGapSentences(text, minimumWords = 4, locale) {
  var prose = (typeof text === 'string' ? text : '').split('--- ENGLISH TRANSLATION ---')[0].replace(/\[\[CHART:[\s\S]*?\]\]/g, '\n').replace(/```[\s\S]*?```/g, '\n').replace(/<[^>]*>/g, ' ');
  var sentences = [];
  prose.split(/\r?\n/).forEach(function (raw) {
    if (!raw.trim() || GLOSSARY_FILL_GAP_SKIP_LINE.test(raw)) return;
    var line = raw.replace(/^\s*(?:>\s?)*(?:(?:[-+*]|\d+[.)])\s+)?/, '').replace(/!\[[^\]]*\]\([^)]*\)/g, '').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/[*`~]+/g, '').replace(/(^|\s)_+|_+(?=\s|[.,;:!?)]|$)/g, '$1');
    var parts;
    try {
      parts = Array.from(new Intl.Segmenter(locale, {
        granularity: 'sentence'
      }).segment(line), function (s) {
        return s.segment;
      });
    } catch (_) {
      parts = line.match(/[^.!?。！？؟।]+[.!?。！？؟।]*["'”’)]*/gu) || [line];
    }
    var wordCountOf = function (s) {
      try {
        if (typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function') {
          var count = 0;
          for (var seg of new Intl.Segmenter(locale, {
            granularity: 'word'
          }).segment(s)) {
            if (seg.isWordLike) count += 1;
          }
          return count;
        }
      } catch (_) {}
      return (s.match(/[\p{L}\p{M}\p{N}]+/gu) || []).length;
    };
    parts.forEach(function (part) {
      var sentence = part.trim().replace(/\s+/g, ' ');
      if (wordCountOf(sentence) >= minimumWords && sentence.length <= 300 && GLOSSARY_FILL_GAP_SENTENCE_END.test(sentence) && !/https?:\/\/|www\./i.test(sentence) && sentences.indexOf(sentence) < 0) sentences.push(sentence);
    });
  });
  return sentences;
}
function glossarySourceLanguageKey(value) {
  var name = typeof value === 'string' ? value.trim() : '';
  if (!name || /^(?:und|unknown|multilingual|all selected languages|auto|off)$/i.test(name)) return '';
  return (glossaryLanguageInfo(name).tag || name).toLowerCase();
}
function buildGlossarySourceContexts(glossary, history) {
  var entries = Array.isArray(glossary?.data) ? glossary.data : [];
  var contexts = new Map();
  if (!entries.length) return contexts;
  var modules = window.AlloModules || {};
  var pipeline = modules.TextPipelineHelpers;
  var snapshotOf = item => item?.sourceSnapshot || item?.config?.sourceSnapshot;
  var familyOf = item => item?.sourceFamilyId || item?.config?.sourceFamilyId;
  var unitOf = item => {
    var unit = item?.unitId || item?.config?.unitId;
    return unit && !['all', 'uncategorized'].includes(unit) ? unit : '';
  };
  var sourceIds = item => [familyOf(item), snapshotOf(item)?.sourceArtifactId, item?.sourceArtifactId, item?.config?.sourceArtifactId, item?.inputArtifactId, item?.config?.inputArtifactId, item?.primaryArtifactId, item?.config?.primaryArtifactId].filter(Boolean).map(String);
  var glossaryIds = new Set(sourceIds(glossary));
  var sameSource = item => {
    if (unitOf(item) && unitOf(glossary) && unitOf(item) !== unitOf(glossary)) return false;
    if (familyOf(item) && familyOf(glossary) && familyOf(item) !== familyOf(glossary)) return false;
    return [item.id, ...sourceIds(item)].some(id => id != null && glossaryIds.has(String(id))) || modules.InstructionalContext?.sameReadingFamily?.(glossary, item);
  };
  var related = (Array.isArray(history) ? history : []).filter(item => ['analysis', 'simplified'].includes(item?.type) && sameSource(item)).reverse();
  var byLanguage = new Map();
  var quoteKey = text => text.normalize('NFC').toLowerCase().replace(/[*_`]/g, '').replace(/\s+/g, ' ').trim();
  var addPassage = (language, body) => {
    var key = glossarySourceLanguageKey(language);
    if (!key || typeof body !== 'string' || !body.trim()) return;
    if (!byLanguage.has(key)) byLanguage.set(key, []);
    var texts = byLanguage.get(key);
    if (!texts.some(passage => passage.body === body)) texts.push({
      body,
      quoteText: quoteKey(body),
      sentences: null
    });
  };
  var original = snapshotOf(glossary);
  addPassage(original?.language, original?.text);
  for (var item of related.filter(item => item.type === 'analysis').slice(0, 12)) {
    var data = item.data || {};
    addPassage(data.sourceLanguage || snapshotOf(item)?.language || item.config?.language || item.language, data.originalText || data.rawEnglishText);
    Object.entries(data.sourceTranslations || {}).forEach(([language, body]) => addPassage(language, body));
  }
  for (var item of related.filter(item => item.type === 'simplified').slice(0, 12)) {
    if (typeof item.data !== 'string') continue;
    var blocks = item.data.split(/(?:^|\r?\n)[ \t]*---\s*(?:ENGLISH\s+)?TRANSLATION\s*---[ \t]*(?=\r?\n|$)/i);
    addPassage(item.config?.language || item.language || item.instructionalText?.complexity?.language || item.config?.instructionalText?.complexity?.language, blocks[0]);
    if (blocks[1]) addPassage(pipeline?.getArtifactTranslationTarget?.(item) || item.translationTarget || item.config?.translationTarget || 'English', blocks[1]);
  }
  var containsTerm = pipeline?.passageGlossaryHasTerm || ((text, term) => glossaryFillGapPattern(term)?.test(text));
  for (var row of entries) {
    if (!row) continue;
    var result = new Map();
    var source = glossarySourceLanguageKey(row.sourceLanguage || original?.language);
    var termFor = language => {
      var term = pipeline?.getGlossaryTermForLanguage?.(glossary, row, language) || (glossarySourceLanguageKey(glossaryFieldLanguage(glossary, row)) === language ? row.term : '') || (source === language ? row.sourceTerm : '');
      if (term || pipeline?.getGlossaryTermForLanguage) return term;
      var named = Object.entries(row.translations || {}).find(([key]) => glossarySourceLanguageKey(key) === language);
      return glossaryTranslationText(named?.[1]).match(/^([^:：]+)[:：]/u)?.[1].trim() || '';
    };
    var saved = typeof row.contextSentence === 'string' ? row.contextSentence.trim() : '';
    if (saved) {
      var language = glossarySourceLanguageKey(row.contextSentenceLanguage);
      if (!language) {
        var fragments = quoteKey(saved).split(/\.{3}|…/u).map(part => part.trim()).filter(Boolean);
        var matched = [...byLanguage].filter(([, passages]) => fragments.length && passages.some(({
          quoteText
        }) => fragments.every(fragment => quoteText.includes(fragment))));
        if (matched.length === 1) language = matched[0][0];
      }
      if (!language) {
        var termLanguages = [glossaryFieldLanguage(glossary, row), ...Object.keys(row.translations || {}), row.sourceLanguage].map(glossarySourceLanguageKey).filter(Boolean);
        var termMatches = [...new Set(termLanguages)].filter(key => containsTerm(saved, termFor(key)));
        language = source || (termMatches.length === 1 ? termMatches[0] : '') || (glossaryEnglishBase(glossary, row) ? glossarySourceLanguageKey(glossaryFieldLanguage(glossary, row)) : '');
      }
      if (language) result.set(language, saved);
    }
    for (var [language, passages] of byLanguage) {
      var target = termFor(language);
      if (!target || result.has(language)) continue;
      for (var passage of passages) {
        if (!passage.sentences) passage.sentences = glossaryFillGapSentences(passage.body, 1, glossaryLanguageInfo(language).tag || undefined);
        var found = passage.sentences.find(sentence => containsTerm(sentence, target));
        if (found) {
          result.set(language, found);
          break;
        }
      }
    }
    if (result.size) contexts.set(row, result);
  }
  return contexts;
}
function glossaryFillGapTerm(term) {
  return String(term || '').normalize('NFC').replace(/\([^)]*\)/g, ' ').replace(/[^\p{L}\p{M}\p{N}\s'’-]/gu, ' ').trim().replace(/\s+/g, ' ');
}
// Whole words, any case, plus simple inflections of the last word (-s, -es, -ed, -ing).
function glossaryFillGapPattern(term) {
  var clean = glossaryFillGapTerm(term);
  if (!clean) return null;
  var escape = function (value) {
    return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  };
  var words = clean.split(' ');
  var last = words.pop().toLowerCase();
  var forms = [last, last + 's', last + 'es', last + 'ed', last + 'd', last + 'ing'];
  if (/e$/.test(last)) forms.push(last.slice(0, -1) + 'ing');
  if (/[^aeiou]y$/.test(last)) forms.push(last.slice(0, -1) + 'ies', last.slice(0, -1) + 'ied');
  if (/[^aeiou][aeiou][bdgklmnprt]$/.test(last)) forms.push(last + last.slice(-1) + 'ed', last + last.slice(-1) + 'ing');
  forms = forms.filter(function (form, i) {
    return forms.indexOf(form) === i;
  }).sort(function (a, b) {
    return b.length - a.length;
  });
  var head = words.map(escape).join('[\\s\\u00a0-]+');
  var body = (head ? head + '[\\s\\u00a0-]+' : '') + '(?:' + forms.map(escape).join('|') + ')';
  return new RegExp('(^|[^\\p{L}\\p{M}\\p{N}])(' + body + ')(?=$|[^\\p{L}\\p{M}\\p{N}])', 'giu');
}
function glossaryFillGapSplit(sentence, pattern) {
  var parts = [],
    forms = [],
    cursor = 0,
    match;
  pattern.lastIndex = 0;
  while (match = pattern.exec(sentence)) {
    var start = match.index + match[1].length;
    parts.push(sentence.slice(cursor, start));
    forms.push(match[2]);
    cursor = start + match[2].length;
  }
  if (!forms.length) return null;
  parts.push(sentence.slice(cursor));
  return {
    parts: parts,
    forms: forms
  };
}
function buildGlossaryFillGapItems(words, passage) {
  var sentences = glossaryFillGapSentences(passage);
  var used = [],
    seen = [],
    items = [];
  (Array.isArray(words) ? words : []).forEach(function (word) {
    var term = word && typeof word.term === 'string' ? glossaryFillGapTerm(word.term) : '';
    var pattern = term && glossaryFillGapPattern(term);
    if (!pattern || seen.indexOf(term.toLowerCase()) >= 0) return;
    var find = function (list) {
      var shouts = function (form) {
        return form.length > 1 && form === form.toUpperCase() && form !== form.toLowerCase() && term !== term.toUpperCase();
      };
      return list.map(function (sentence) {
        return {
          sentence: sentence,
          split: glossaryFillGapSplit(sentence, pattern)
        };
      }).filter(function (c) {
        return c.split && !c.split.forms.some(shouts);
      });
    };
    var candidates = find(sentences);
    if (!candidates.length && typeof word.contextSentence === 'string') candidates = find(glossaryFillGapSentences(word.contextSentence));
    candidates.sort(function (a, b) {
      return (used.indexOf(a.sentence) >= 0) - (used.indexOf(b.sentence) >= 0) || a.sentence.length - b.sentence.length;
    });
    var pick = candidates[0];
    if (!pick) return;
    used.push(pick.sentence);
    seen.push(term.toLowerCase());
    items.push({
      term: term,
      sentence: pick.sentence,
      parts: pick.split.parts,
      forms: pick.split.forms,
      translations: word && word.translations ? word.translations : undefined
    });
  });
  return items;
}
if (typeof window !== 'undefined') {
  window.AlloModules = window.AlloModules || {};
  window.AlloModules.GlossaryFillGap = Object.freeze({
    sentences: glossaryFillGapSentences,
    buildItems: buildGlossaryFillGapItems,
    minimum: GLOSSARY_FILL_GAP_MINIMUM
  });
}
function flashcardSentence(item) {
  return [item.example, item.contextSentence, item.sentence, item.context].find(value => typeof value === 'string' && value.trim() && value.trim() !== String(item.def || '').trim());
}

// Only pair examples explicitly attached to the two entries. A passage hit
// alone cannot tell us which meaning was intended, even for a perfect match.
function flashcardMeaningPair(resource, deck, item, headword) {
  if (!item || !headword(item)) return null;
  const clean = text => typeof text === 'string' ? text.trim().replace(/\s+/g, ' ') : '';
  const sameText = text => clean(text).normalize('NFC').toLowerCase().replace(/[\s\p{P}]+$/gu, '');
  const language = glossaryFieldLanguage(resource, item, 'definition');
  const key = glossarySourceLanguageKey(language);
  const termLanguage = glossarySourceLanguageKey(glossaryFieldLanguage(resource, item, 'term'));
  const term = headword(item);
  const containsTerm = window.AlloModules?.TextPipelineHelpers?.passageGlossaryHasTerm || ((sentence, word) => glossaryFillGapPattern(word)?.test(sentence));
  const meaning = row => {
    const definition = clean(row.def);
    if (definition === 'Translation unavailable' || definition === '[object Object]') return null;
    if (!sameText(definition) || sameText(definition) === sameText(term)) return null;
    const sentence = clean(flashcardSentence(row));
    const sentenceLang = sentence === clean(row.example) ? row.exampleLanguage : row.contextSentenceLanguage;
    const fits = sentence && (!sentenceLang || glossarySourceLanguageKey(sentenceLang) === key) && key === termLanguage && sameText(sentence) !== sameText(definition) && sameText(sentence) !== sameText(term) && containsTerm(sentence, term);
    return {
      definition,
      sentence: fits ? sentence : ''
    };
  };
  const current = meaning(item);
  if (!current) return null;
  let fallback = null;
  for (const row of deck) {
    if (!row || row === item || headword(row) !== term || glossarySourceLanguageKey(glossaryFieldLanguage(resource, row, 'term')) !== termLanguage || glossarySourceLanguageKey(glossaryFieldLanguage(resource, row, 'definition')) !== key) continue;
    const other = meaning(row);
    if (!other || sameText(other.definition) === sameText(current.definition)) continue;
    const rows = [current, other];
    if (key && current.sentence && other.sentence && sameText(current.sentence) !== sameText(other.sentence) && sameText(current.sentence) !== sameText(other.definition) && sameText(other.sentence) !== sameText(current.definition)) {
      return {
        language,
        rows,
        paired: true
      };
    }
    if (!fallback) fallback = {
      language,
      rows,
      paired: false
    };
  }
  return fallback;
}

// Local, voluntary rehearsal. Nothing from this component is a quiz
// answer or a confidence rating, and no response goes into saved work.
function GlossaryMeaningPractice({
  pair,
  text,
  bt,
  speak
}) {
  const {
    language,
    rows,
    paired
  } = pair;
  const [target, setTarget] = React.useState(1);
  const [selected, setSelected] = React.useState(null);
  const promptRef = React.useRef(null);
  const focusPrompt = React.useRef(false);
  const feedbackRef = React.useRef(null);
  React.useLayoutEffect(() => {
    if (selected === null) return;
    const feedback = feedbackRef.current;
    const dialog = feedback?.closest('[data-glossary-flashcard-dialog]');
    const choice = feedback?.parentElement?.querySelector('[data-meaning-choice][aria-pressed="true"]');
    if (!dialog || !choice) return;
    // Scroll only the deck. Long explanations must leave the focused choice visible.
    const frame = dialog.getBoundingClientRect();
    const needed = feedback.getBoundingClientRect().bottom - frame.bottom + 8;
    const room = choice.getBoundingClientRect().top - frame.top - 8;
    if (needed > 0 && room > 0) dialog.scrollTop += Math.min(needed, room);
  }, [selected]);
  React.useLayoutEffect(() => {
    if (focusPrompt.current) promptRef.current?.focus();
    focusPrompt.current = false;
  }, [target]);
  const order = rows[0].sentence < rows[1].sentence ? [0, 1] : [1, 0];
  const attrs = glossaryLanguageAttrs(language);
  return /*#__PURE__*/React.createElement("details", {
    "data-flashcard-meanings": "true",
    className: "mt-3 w-full min-w-0 rounded-xl border-2 p-2 text-start text-base leading-relaxed break-words",
    onClick: event => event.stopPropagation(),
    onKeyDown: event => {
      if (event.key !== 'Escape' || event.defaultPrevented || !event.currentTarget.open || event.isComposing || event.nativeEvent?.isComposing || event.keyCode === 229) return;
      event.preventDefault();
      event.stopPropagation();
      event.currentTarget.open = false;
      event.currentTarget.querySelector('summary')?.focus();
    }
  }, /*#__PURE__*/React.createElement("summary", {
    className: "min-h-11 cursor-pointer rounded-lg px-2 py-2 font-bold"
  }, text('flashcards.meanings_compare', 'Compare two meanings (unscored)')), paired ? /*#__PURE__*/React.createElement("div", {
    className: "flex min-w-0 flex-col gap-2 p-1"
  }, /*#__PURE__*/React.createElement("div", {
    ref: promptRef,
    tabIndex: -1,
    "data-meaning-prompt": "true",
    className: "rounded-lg px-1"
  }, /*#__PURE__*/React.createElement("p", {
    className: "text-sm"
  }, text('flashcards.meanings_prompt', 'Which sentence goes with this meaning in the lesson?')), /*#__PURE__*/React.createElement("p", _extends({
    className: "mt-1 font-bold"
  }, attrs), bt(rows[target].definition, language))), speak && /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-meaning-listen": "true",
    className: "inline-flex min-h-11 max-w-full items-center justify-center gap-2 self-start rounded-lg px-3 py-1 text-sm font-semibold",
    "aria-label": text('flashcards.meanings_listen', 'Listen to the meaning and both sentences'),
    title: text('flashcards.meanings_listen', 'Listen to the meaning and both sentences'),
    onClick: () => speak([rows[target].definition, ...order.map(i => rows[i].sentence)], language)
  }, /*#__PURE__*/React.createElement(Volume2, {
    size: 17,
    className: "shrink-0",
    "aria-hidden": "true"
  }), text('common.listen', 'Listen')), order.map(i => /*#__PURE__*/React.createElement("button", _extends({
    key: i,
    type: "button",
    "data-meaning-choice": "true",
    "aria-pressed": selected === i,
    className: "min-h-11 min-w-0 rounded-lg border-2 px-3 py-2 text-start leading-relaxed"
  }, attrs, {
    onClick: () => setSelected(i)
  }), bt(rows[i].sentence, language))), /*#__PURE__*/React.createElement("div", {
    ref: feedbackRef,
    role: "status",
    "aria-atomic": "true",
    "data-meaning-response": "true",
    className: "text-sm"
  }, selected !== null && (selected === target ? text('flashcards.meanings_paired', 'That’s how the lesson uses the word. Which words helped you decide?') : /*#__PURE__*/React.createElement(React.Fragment, null, text('flashcards.meanings_rethink', 'The lesson uses that sentence for the other meaning. Look for a clue and try again.'), /*#__PURE__*/React.createElement("p", _extends({
    className: "mt-1 font-bold"
  }, attrs), bt(rows[selected].definition, language))))), /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-meaning-swap": "true",
    className: "min-h-11 rounded-lg px-2 py-1 text-sm font-bold",
    onClick: () => {
      focusPrompt.current = true;
      setSelected(null);
      setTarget(1 - target);
    }
  }, text('flashcards.meanings_swap', 'Try the other meaning'))) : /*#__PURE__*/React.createElement("div", {
    className: "space-y-2 px-1 pb-1"
  }, /*#__PURE__*/React.createElement("ol", _extends({
    className: "list-decimal ps-6"
  }, attrs), rows.map((row, i) => /*#__PURE__*/React.createElement("li", {
    key: i
  }, bt(row.definition, language)))), /*#__PURE__*/React.createElement("p", {
    className: "text-sm font-semibold"
  }, text('flashcards.meanings_create', 'Say, write or draw an example for each meaning. What changes?'))));
}
function GlossaryView(props) {
  React.useEffect(function () {
    ensureGlossaryHoverStyles();
  }, []);
  // Pure data + state reads
  var t = props.t;
  var bionicOn = typeof window !== 'undefined' && typeof window.__alloUseBionic === 'function' ? window.__alloUseBionic() : false;
  var glossaryEditDoor = _glossaryViewAiDoor('imageEdit', t),
    glossaryTextDoor = _glossaryViewAiDoor('text', t);
  var generatedContent = props.generatedContent;
  var glossaryBaseLanguage = glossaryFieldLanguage(generatedContent);
  var bt = function (s, langOverride) {
    return bionicOn && typeof s === 'string' && typeof window !== 'undefined' && typeof window.__alloBionicReact === 'function' ? window.__alloBionicReact(s, {
      lang: langOverride || glossaryBaseLanguage || ''
    }) : s;
  };
  var history = props.history;
  var selectedLanguages = props.selectedLanguages;
  // Columns a teacher added by hand (resource.addedLanguages) show before any cell is typed.
  var glossaryAddedLanguages = (Array.isArray(generatedContent?.addedLanguages) ? generatedContent.addedLanguages : []).filter(function (lang, i, all) {
    return typeof lang === 'string' && lang.trim() && all.indexOf(lang) === i;
  });
  var displayLanguages = (Array.isArray(props.displayLanguages) ? props.displayLanguages : []).slice();
  glossaryAddedLanguages.forEach(function (lang) {
    if (displayLanguages.indexOf(lang) < 0) displayLanguages.push(lang);
  });
  // Language tools follow this glossary's own translation columns, not the teacher's current chips.
  var glossaryLanguages = [];
  (Array.isArray(generatedContent?.data) ? generatedContent.data : []).forEach(function (item) {
    var translations = item && item.translations;
    if (!translations || typeof translations !== 'object' || Array.isArray(translations)) return;
    Object.keys(translations).forEach(function (lang) {
      if (lang && glossaryTranslationText(translations[lang]) && glossaryLanguages.indexOf(lang) < 0) glossaryLanguages.push(lang);
    });
  });
  var leveledTextLanguage = props.leveledTextLanguage;
  var currentUiLanguage = props.currentUiLanguage;
  // Only presentation uses display names. Translation keys, select values,
  // saved language metadata and audio requests keep their original identity.
  var languageNameFormatter = React.useMemo(function () {
    if (typeof Intl === 'undefined' || typeof Intl.DisplayNames !== 'function') return null;
    try {
      return new Intl.DisplayNames([glossaryLanguageInfo(currentUiLanguage).tag || 'en'], {
        type: 'language',
        languageDisplay: 'standard',
        fallback: 'none'
      });
    } catch (_) {
      return null;
    }
  }, [currentUiLanguage]);
  function glossaryLanguageLabel(value) {
    var original = typeof value === 'string' ? value.trim() : '';
    var info = glossaryLanguageInfo(original);
    if (!info.tag || !languageNameFormatter) return original;
    try {
      return languageNameFormatter.of(info.tag) || original;
    } catch (_) {
      return original;
    }
  }
  var activeView = props.activeView;
  var isTeacherMode = props.isTeacherMode;
  var gradeLevel = props.gradeLevel;
  var inputText = props.inputText;
  var includeEtymology = props.includeEtymology;
  var includeExampleSentence = props.includeExampleSentence;
  var phonicsEntryRef = React.useRef('');
  // Phonics popup wiring — reuses the simplified-view handler so each glossary
  // term can show pronunciation/IPA/syllables on click. The popup state lives
  // at the host level (AlloFlowANTI) so triggering it from glossary surfaces
  // the same overlay used elsewhere in the app.
  var handlePhonicsClick = props.handlePhonicsClick;
  var phonicsData = props.phonicsData;
  var closePhonics = props.closePhonics;
  var voiceSpeed = props.voiceSpeed;
  // Derived state from host
  var filteredGlossaryData = props.filteredGlossaryData;
  // Edit / add / lookup state
  var isEditingGlossary = !!props.isEditingGlossary && !!isTeacherMode;
  var canEditGlossary = isEditingGlossary;
  var isAddingTerm = props.isAddingTerm;
  var newGlossaryTerm = props.newGlossaryTerm;
  var glossarySearchTerm = props.glossarySearchTerm;
  var glossaryFilter = props.glossaryFilter;
  var glossaryImageSize = props.glossaryImageSize || 192;
  var glossaryRefinementInputs = props.glossaryRefinementInputs;
  // Flashcard state
  var flashcardIndex = Math.max(0, Math.min(Number(props.flashcardIndex) || 0, Math.max(0, (generatedContent?.data?.length || 0) - 1)));
  var flashcardMode = props.flashcardMode;
  var flashcardLang = props.flashcardLang;
  var standardDeckLang = props.standardDeckLang;
  var isFlashcardQuizMode = props.isFlashcardQuizMode;
  var isFlashcardFlipped = props.isFlashcardFlipped;
  var showFlashcardImages = props.showFlashcardImages;
  var flashcardScore = props.flashcardScore;
  var flashcardOptions = props.flashcardOptions;
  var flashcardFeedback = props.flashcardFeedback;
  var quizSelectedOption = props.quizSelectedOption;
  var setQuizSelectedOption = props.setQuizSelectedOption || function () {};
  // Host-owned single source of truth for the flashcard answer. The green
  // highlight below must not re-derive it: the old local `opt === item.def`
  // ignored deck mode, so in the Language Deck no option ever highlighted and
  // the student's correct pick was painted red while the chime said correct.
  var flashcardCorrectAnswer = props.flashcardCorrectAnswer || window.flashcardCorrectAnswer;
  var effectiveFlashcardOptions = React.useMemo(function () {
    var selected = selectGlossaryFlashcardOptions(flashcardOptions, generatedContent && Array.isArray(generatedContent.data) ? generatedContent.data[flashcardIndex] : null, generatedContent && Array.isArray(generatedContent.data) ? generatedContent.data : null, flashcardCorrectAnswer, flashcardMode, flashcardLang, quizSelectedOption);
    var deck = Array.isArray(generatedContent?.data) ? generatedContent.data : [];
    var active = deck[flashcardIndex];
    if (!active || !selected.length) return [];
    var getAnswer = item => typeof flashcardCorrectAnswer === 'function' ? flashcardCorrectAnswer(item, flashcardMode, flashcardLang) : item?.def;
    var correct = getAnswer(active);
    if (!correct || correct === 'Translation unavailable' || correct === '[object Object]' || !selected.includes(correct)) return [];
    // With only a word as the prompt, a different meaning of the same word is a valid answer too.
    var related = new Set(deck.filter(item => item && item !== active && quizHeadword(item) === quizHeadword(active)).map(getAnswer));
    var allowed = answer => answer && answer !== 'Translation unavailable' && answer !== '[object Object]' && (answer === correct || !related.has(answer));
    var choices = Array.from(new Set(selected.filter(allowed)));
    if (choices.length === 1 && related.size) {
      var other = deck.filter(Boolean).map(getAnswer).find(answer => allowed(answer) && answer !== correct);
      if (other) choices = flashcardIndex % 2 ? [other, correct] : [correct, other];
    }
    return choices.length > 1 ? choices : [];
  }, [flashcardOptions, generatedContent, flashcardIndex, flashcardCorrectAnswer, flashcardMode, flashcardLang, quizSelectedOption]);
  var isInteractiveFlashcards = props.isInteractiveFlashcards;
  // Per-term generation state (objects keyed by index)
  var isGeneratingTermImage = props.isGeneratingTermImage;
  var isGeneratingAudio = props.isGeneratingAudio;
  var isGeneratingEtymology = props.isGeneratingEtymology || {};
  var isGeneratingExampleSentence = props.isGeneratingExampleSentence || {};
  // Audio + playback
  var isPlaying = props.isPlaying;
  var playingContentId = props.playingContentId;
  var downloadingContentId = props.downloadingContentId;
  var selectedVoice = props.selectedVoice;
  // Health-check + screener
  var glossaryHealthCheck = props.glossaryHealthCheck;
  var isRunningHealthCheck = props.isRunningHealthCheck;
  var showHealthCheckPanel = props.showHealthCheckPanel;
  // Game state
  var gameMode = props.gameMode;
  var gameData = props.gameData;
  var isMemoryGame = props.isMemoryGame;
  var isCrosswordGame = props.isCrosswordGame;
  var isMatchingGame = props.isMatchingGame;
  var isBingoGame = props.isBingoGame;
  var isStudentBingoGame = props.isStudentBingoGame;
  var isWordScrambleGame = props.isWordScrambleGame;
  var bingoSettings = props.bingoSettings;
  var bingoState = props.bingoState;
  // Word search
  var wordSearchLang = [glossaryBaseLanguage, ...glossaryLanguages].includes(props.wordSearchLang) ? props.wordSearchLang : glossaryBaseLanguage;
  var showWordSearchAnswers = props.showWordSearchAnswers;
  var selectedLetters = props.selectedLetters;
  var foundWords = props.foundWords;
  // Setters
  var setGlossarySearchTerm = props.setGlossarySearchTerm;
  var setIsEditingGlossary = props.setIsEditingGlossary;
  var setIsAddingTerm = props.setIsAddingTerm;
  var setFlashcardIndex = props.setFlashcardIndex;
  var setFlashcardMode = props.setFlashcardMode;
  var setFlashcardLang = props.setFlashcardLang;
  var setStandardDeckLang = props.setStandardDeckLang;
  var setIsFlashcardQuizMode = props.setIsFlashcardQuizMode;
  var setIsFlashcardFlipped = props.setIsFlashcardFlipped;
  var setShowFlashcardImages = props.setShowFlashcardImages;
  var setFlashcardScore = props.setFlashcardScore;
  var setFlashcardOptions = props.setFlashcardOptions;
  var setFlashcardFeedback = props.setFlashcardFeedback;
  var setIsMatchingGame = props.setIsMatchingGame;
  var setIsMemoryGame = props.setIsMemoryGame;
  var setIsCrosswordGame = props.setIsCrosswordGame;
  var setIsSyntaxGame = props.setIsSyntaxGame;
  var setIsStudentBingoGame = props.setIsStudentBingoGame;
  var setIsInteractiveFlashcards = props.setIsInteractiveFlashcards;
  var setGlossaryHealthCheck = props.setGlossaryHealthCheck;
  var setIsGeneratingAudio = props.setIsGeneratingAudio;
  var setPlayingContentId = props.setPlayingContentId;
  var setGlossaryImageSize = props.setGlossaryImageSize;
  var setBingoSettings = props.setBingoSettings;
  var setBingoState = props.setBingoState;
  var setWordSearchLang = props.setWordSearchLang;
  var setGlossaryImageStyle = props.setGlossaryImageStyle;
  var setNewGlossaryTerm = props.setNewGlossaryTerm;
  var setShowHealthCheckPanel = props.setShowHealthCheckPanel;
  var setGlossaryRefinementInputs = props.setGlossaryRefinementInputs;
  // Handlers
  var handleAddGlossaryTerm = props.handleAddGlossaryTerm;
  var handleAddGlossaryTermAsTyped = props.handleAddGlossaryTermAsTyped;
  var handleQuickAddGlossary = props.handleQuickAddGlossary;
  var handleDeleteTerm = props.handleDeleteTerm;
  var handleGenerateTermImage = props.handleGenerateTermImage;
  var deleteGlossaryImageInHost = props.handleDeleteTermImage;
  var handleGenerateTermEtymology = props.handleGenerateTermEtymology;
  var handleGenerateTermExampleSentence = props.handleGenerateTermExampleSentence;
  var handleRefineGlossaryImage = props.handleRefineGlossaryImage;
  var handleGlossaryChange = props.handleGlossaryChange;
  var handleSpeak = props.handleSpeak;
  var handleDownloadAudio = props.handleDownloadAudio;
  var handleCardAudioSequence = props.handleCardAudioSequence;
  var handleExportFlashcards = props.handleExportFlashcards;
  var handleQuizOptionClick = props.handleQuizOptionClick;
  var handleToggleIsFlashcardFlipped = props.handleToggleIsFlashcardFlipped;
  var handleToggleShowFlashcardImages = props.handleToggleShowFlashcardImages;
  var handleToggleIsEditingGlossary = props.handleToggleIsEditingGlossary;
  var handleSetGlossaryFilterToAll = props.handleSetGlossaryFilterToAll;
  var handleSetGlossaryFilterToAcademic = props.handleSetGlossaryFilterToAcademic;
  var handleSetGlossaryFilterToDomain = props.handleSetGlossaryFilterToDomain;
  var handleSetGlossaryFilterToCore = props.handleSetGlossaryFilterToCore;
  var handleSetGlossarySearchTermConst = props.handleSetGlossarySearchTermConst;
  var handleSetIsMemoryGameToTrue = props.handleSetIsMemoryGameToTrue;
  var handleSetIsCrosswordGameToTrue = props.handleSetIsCrosswordGameToTrue;
  var handleSetIsMatchingGameToTrue = props.handleSetIsMatchingGameToTrue;
  var handleSetIsBingoGameToTrue = props.handleSetIsBingoGameToTrue;
  var handleSetIsStudentBingoGameToTrue = props.handleSetIsStudentBingoGameToTrue;
  var handleSetIsWordScrambleGameToTrue = props.handleSetIsWordScrambleGameToTrue;
  var handleCloseWordScramble = props.handleCloseWordScramble;
  var closeStudentBingo = props.closeStudentBingo;
  var handleToggleShowWordSearchAnswers = props.handleToggleShowWordSearchAnswers;
  var handlePrintGame = props.handlePrintGame;
  var handleSetGameModeToNull = props.handleSetGameModeToNull;
  var handleToggleShowHealthCheckPanel = props.handleToggleShowHealthCheckPanel;
  var handleGlossarySelectAll = props.handleGlossarySelectAll;
  var handleGlossarySelectionChange = props.handleGlossarySelectionChange;
  var deleteGlossaryTermInHost = props.handleDeleteGlossaryItem;
  var fetchReplacementSuggestion = props.fetchReplacementSuggestion;
  var toggleLetterSelection = props.toggleLetterSelection;
  // Screener helpers
  var handleGameScoreUpdate = props.handleGameScoreUpdate;
  var handleGameCompletion = props.handleGameCompletion;
  var handleScoreUpdate = props.handleScoreUpdate;
  var handleAiSafetyFlag = props.handleAiSafetyFlag;
  var handleGenerateBingo = props.handleGenerateBingo;
  var generateWordSearch = props.generateWordSearch;
  var prevFlashcard = props.prevFlashcard;
  var nextFlashcard = props.nextFlashcard;
  var stopPlayback = props.stopPlayback;
  var launchInteractiveFlashcards = props.launchInteractiveFlashcards;
  var closeInteractiveFlashcardsProp = props.closeInteractiveFlashcards;
  var closeMemory = props.closeMemory;
  var closeCrossword = props.closeCrossword;
  var closeMatching = props.closeMatching;
  var closeBingo = props.closeBingo;
  var runGlossaryHealthCheck = props.runGlossaryHealthCheck;
  function readGlossaryHealthConnection() {
    try {
      return typeof window.__alloResolveAiCapability === 'function' ? window.__alloResolveAiCapability().text === true : false;
    } catch (_) {
      return false;
    }
  }
  var glossaryHealthConnectionState = React.useState(readGlossaryHealthConnection);
  var glossaryHealthConnectionReady = glossaryHealthConnectionState[0];
  React.useEffect(function () {
    var refresh = function () {
      glossaryHealthConnectionState[1](readGlossaryHealthConnection());
    };
    refresh();
    window.addEventListener('alloflow:ai-config-changed', refresh);
    window.addEventListener('storage', refresh);
    return function () {
      window.removeEventListener('alloflow:ai-config-changed', refresh);
      window.removeEventListener('storage', refresh);
    };
  }, []);
  var runGlossaryScreener = props.runGlossaryScreener;
  // Pure helpers
  var addToast = props.addToast;
  var playSound = props.playSound;
  var callTTS = props.callTTS;
  var callImagen = props.callImagen;
  var callGeminiImageEdit = props.callGeminiImageEdit;
  var copyToClipboard = props.copyToClipboard;
  var safeDownloadBlob = props.safeDownloadBlob;
  var isRtlLang = props.isRtlLang;
  var cleanJson = props.cleanJson;
  var fisherYatesShuffle = props.fisherYatesShuffle;
  var getRows = props.getRows;
  // Auto-remove + visual prefs
  var autoRemoveWords = props.autoRemoveWords;
  var visualStyle = props.visualStyle;
  var glossaryImageStyle = props.glossaryImageStyle;
  var universalImageStyle = props.universalImageStyle;
  var glossaryStyleModeState = React.useState(function () {
    return String(glossaryImageStyle || '').trim() ? 'override' : 'inherit';
  });
  var glossaryStyleMode = glossaryStyleModeState[0];
  var setGlossaryStyleMode = glossaryStyleModeState[1];
  var handleGlossaryStyleModeChange = function (event) {
    var nextMode = event.target.value;
    setGlossaryStyleMode(nextMode);
    if (nextMode === 'inherit') setGlossaryImageStyle('');
    if (nextMode === 'override' && !String(glossaryImageStyle || '').trim()) {
      setGlossaryImageStyle('Simple flat vector art');
    }
  };
  // Refs
  var alloBotRef = props.alloBotRef;
  // Components from host scope
  var ErrorBoundary = props.ErrorBoundary;
  var SpeakButton = props.SpeakButton;
  var [activityScope, setActivityScope] = React.useState('all');
  var [activityBoardSize, setActivityBoardSize] = React.useState('standard');
  var [activitySessions, setActivitySessions] = React.useState({});
  // Two imported copies may share a portable ID. Use the host's local
  // instance for transient controls, saved ratings and response ownership.
  var glossaryInstance = typeof generatedContent?._artifactInstanceId === 'string' ? generatedContent._artifactInstanceId : '';
  var portableResourceKey = String(generatedContent?.type || '') + ':' + String(generatedContent?.id ?? '');
  var activityResourceKey = glossaryInstance ? JSON.stringify([portableResourceKey, glossaryInstance]) : portableResourceKey;
  var duplicateGlossary = Array.isArray(history) && history.some(row => row && row.type === 'glossary' && String(row.id) === String(generatedContent?.id) && (row._artifactInstanceId || '') !== glossaryInstance);
  var glossaryImageBatch = useGlossaryImageBatch({
    items: generatedContent?.data,
    resourceKey: activityResourceKey,
    onGenerate: handleGenerateTermImage,
    onRefine: handleRefineGlossaryImage,
    beginTask: props.beginGlossaryImageTask,
    addToast: addToast,
    t: t
  });
  React.useEffect(function () {
    if (!isEditingGlossary) glossaryImageBatch.cancel();
  }, [isEditingGlossary]);
  var glossaryActiveImageStyle = String(glossaryImageStyle || '').trim() || String(universalImageStyle || '').trim();
  var activityWords = (activityScope === 'filtered' ? filteredGlossaryData : generatedContent?.data) || [];
  activityWords = (Array.isArray(activityWords) ? activityWords : []).filter(item => item && typeof item.term === 'string' && item.term.trim());
  var activityMemoryCount = activityWords.filter(item => typeof item.def === 'string' && item.def.trim() || item.image).length;
  var activityMatchingCount = activityWords.filter(item => typeof item.def === 'string' && item.def.trim()).length;
  function activityText(key, fallback) {
    var value = t(key);
    return value && value !== key ? value : fallback;
  }
  var [wordPracticeStatus, setWordPracticeStatus] = React.useState({
    busy: false,
    notice: ''
  });
  // A presenter can outlive the view that opened it. Invalidate its writer if
  // the teacher switches resources, roles, or imported copies with the same id.
  var presenterSaveOwnerRef = React.useRef(null);
  var presenterSaveKey = JSON.stringify([generatedContent?.type, generatedContent?.id, generatedContent?._artifactInstanceId || '', activeView, !!isTeacherMode]);
  if (presenterSaveOwnerRef.current?.key !== presenterSaveKey) presenterSaveOwnerRef.current = {
    key: presenterSaveKey
  };
  presenterSaveOwnerRef.current.update = props.onUpdateResource;
  presenterSaveOwnerRef.current.history = props.history;
  var wordPracticeControllerRef = React.useRef(null);
  var wordPracticeDiagnosticRef = React.useRef(null);
  var wordPracticeCopyRef = React.useRef(null);
  var wordPracticeDetailsRef = React.useRef(null);
  var wordPracticeTextRef = React.useRef(null);
  React.useEffect(function () {
    setWordPracticeStatus({
      busy: false,
      notice: ''
    });
    return function () {
      if (wordPracticeControllerRef.current) wordPracticeControllerRef.current.abort();
      wordPracticeControllerRef.current = null;
      wordPracticeDiagnosticRef.current = null;
      wordPracticeCopyRef.current = null;
    };
  }, [activityResourceKey, isTeacherMode]);
  async function openGlossaryWordPractice() {
    if (!isTeacherMode || !activityWords.length || wordPracticeControllerRef.current) return;
    var controller = new AbortController();
    var startedAt = Date.now();
    wordPracticeControllerRef.current = controller;
    wordPracticeCopyRef.current = null;
    setWordPracticeStatus(prev => ({
      ...prev,
      busy: true,
      copying: false,
      copyNotice: '',
      notice: ''
    }));
    try {
      if (typeof window.__alloOpenWordPractice !== 'function') {
        var unavailable = new Error('The app shell does not provide the word presentation launcher.');
        unavailable.code = 'word-practice-launcher-unavailable';
        throw unavailable;
      }
      var origin = generatedContent,
        owner = presenterSaveOwnerRef.current;
      var instanceId = origin?._artifactInstanceId || '';
      var sameGlossary = resource => resource?.type === 'glossary' && origin?.id != null && resource.id != null && String(resource.id) === String(origin.id) && (resource._artifactInstanceId || '') === instanceId;
      function canSave() {
        return glossaryMountedRef.current && presenterSaveOwnerRef.current === owner && isTeacherMode && activeView === 'glossary' && sameGlossary(origin) && typeof owner.update === 'function' && (!Array.isArray(owner.history) || owner.history.filter(sameGlossary).length <= 1);
      }
      // Match the presenter's normalized identity (authored entryId, then id).
      function cardId(row, index) {
        var key = getGlossaryEntryKey(row, index);
        var clean = value => value.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').trim();
        var entry = key.startsWith('entry:') ? clean(key.slice(6)) : '';
        return entry ? 'entry:' + entry : key.startsWith('id:') ? clean(key.slice(3)) : '';
      }
      var sourceRows = Array.isArray(origin?.data) ? origin.data : [];
      var originalIndices = new Map(sourceRows.map((row, index) => [row, index]));
      var selectedIndices = new Set();
      // Establish real row identities before opening legacy decks. The index is
      // used only to seed the original rows, never to apply a later annotation.
      var ids = sourceRows.map(cardId),
        counts = new Map(),
        seededIds = new Map();
      ids.forEach(id => counts.set(id, (counts.get(id) || 0) + 1));
      var selectedRows = activityWords.map(row => {
        if (originalIndices.has(row)) return originalIndices.get(row);
        // Filtered rows are copies. A stale index alone must never bind an
        // annotation to a different entry, even if the spelling is the same.
        const stableId = cardId(row, -1);
        const matches = (candidate, index) => candidate && ids[index] === stableId && (stableId && counts.get(stableId) === 1 || candidate.term === row.term && candidate.def === row.def && candidate.termLanguage === row.termLanguage);
        if (matches(sourceRows[row._originalIdx], row._originalIdx)) return row._originalIdx;
        const indices = sourceRows.flatMap((candidate, index) => matches(candidate, index) ? [index] : []);
        return indices.length === 1 ? indices[0] : -1;
      });
      if (canSave()) {
        selectedRows.forEach(index => {
          if (!sourceRows[index] || ids[index] && counts.get(ids[index]) === 1) return;
          var createId = window.AlloModules?.createGlossaryEntryId;
          var id = typeof createId === 'function' ? createId() : 'glossary-' + (window.crypto?.randomUUID?.() || Date.now().toString(36) + '-' + Math.random().toString(36).slice(2));
          while (counts.has('entry:' + id)) id += '_';
          counts.set('entry:' + id, 1);
          seededIds.set(index, id);
        });
        if (seededIds.size) {
          var seeded = owner.update(origin.id, previous => {
            if (!sameGlossary(previous) || !Array.isArray(previous.data)) return previous;
            for (const [index] of seededIds) {
              const row = previous.data[index],
                source = sourceRows[index];
              if (row !== source && (!row || cardId(row, index) !== ids[index] || row.term !== source.term || row.def !== source.def || row.termLanguage !== source.termLanguage)) return previous;
            }
            const data = previous.data.slice();
            seededIds.forEach((id, index) => {
              data[index] = {
                ...data[index],
                entryId: id
              };
            });
            return {
              ...previous,
              data
            };
          }, {
            instanceId
          });
          if (!seeded) seededIds.clear();
        }
      }
      var writableIds = new Set();
      var reservedIds = new Set();
      sourceRows.forEach(function (row, index) {
        var key = getGlossaryEntryKey(row, index);
        if (key.startsWith('id:')) reservedIds.add(key.slice(3).trim());
        if (key.startsWith('entry:')) reservedIds.add('entry:' + key.slice(6).trim());
      });
      var words = activityWords.map(function (row, index) {
        var sourceIndex = selectedRows[index];
        if (sourceIndex >= 0) selectedIndices.add(sourceIndex);
        var key = getGlossaryEntryKey(row, sourceIndex);
        var termLanguage = glossaryFieldLanguage(generatedContent, row, 'term');
        var definitionLanguage = glossaryFieldLanguage(generatedContent, row, 'definition');
        var word = {
          ...row,
          termLanguage,
          definitionLanguage
        };
        if (seededIds.has(sourceIndex)) word.entryId = seededIds.get(sourceIndex);else if (key.startsWith('entry:')) word.entryId = key.slice(6);else if (key.startsWith('id:')) word.id = key.slice(3);else {
          // Separate legacy homographs, including in a sorted or filtered list.
          var fallbackId = 'glossary-row-' + (sourceIndex >= 0 ? sourceIndex : 'unmatched-' + index);
          while (reservedIds.has(fallbackId)) fallbackId = '_' + fallbackId;
          word.id = fallbackId;
        }
        if (seededIds.has(sourceIndex) || ids[sourceIndex] && counts.get(ids[sourceIndex]) === 1) writableIds.add(cardId(word, sourceIndex));
        if (row.contextSentence && !(row.example || row.exampleSentence || row.sentence)) {
          word.exampleLanguage = row.contextSentenceLanguage || definitionLanguage;
        }
        return word;
      });
      // A legacy recording for a selected word may live on an excluded row.
      // Keep its source language so homographs cannot borrow each other's audio.
      var ttsAssetBanks = [];
      sourceRows.forEach(function (row, index) {
        if (!selectedIndices.has(index) && row?._ttsAssets && typeof row._ttsAssets === 'object') {
          ttsAssetBanks.push({
            language: glossaryFieldLanguage(generatedContent, row, 'term'),
            assets: row._ttsAssets
          });
        }
      });
      await window.__alloOpenWordPractice({
        words: words,
        ttsAssetBanks: ttsAssetBanks,
        onSaveCardAnnotations: canSave() ? (itemId, annotations, viewport) => {
          if (!canSave() || !writableIds.has(itemId) || !Array.isArray(annotations)) return false;
          return owner.update(origin.id, previous => {
            if (!sameGlossary(previous) || !Array.isArray(previous.data)) return previous;
            const matches = previous.data.flatMap((row, index) => cardId(row, index) === itemId ? [index] : []);
            if (matches.length !== 1) return previous;
            const data = previous.data.slice(),
              index = matches[0];
            data[index] = {
              ...data[index],
              annotations,
              ...(viewport ? {
                annotationViewport: viewport
              } : {})
            };
            return {
              ...previous,
              data
            };
          }, {
            instanceId
          });
        } : undefined,
        title: generatedContent?.title || activityText('glossary.practice_title', 'Vocabulary Practice'),
        language: glossaryBaseLanguage,
        source: 'glossary',
        callTTS: callTTS,
        selectedVoice: selectedVoice,
        ttsSpeed: voiceSpeed,
        t: t,
        currentUiLanguage: currentUiLanguage,
        signal: controller.signal
      });
      if (!controller.signal.aborted) {
        wordPracticeDiagnosticRef.current = null;
        setWordPracticeStatus({
          busy: false,
          notice: ''
        });
      }
    } catch (error) {
      if (!controller.signal.aborted) {
        var diagnostic = glossaryWordPracticeDiagnostic(error, activityWords.length, startedAt);
        window.__alloLastWordPracticeDiagnostic = diagnostic;
        console.error('[Glossary Present & Export]', diagnostic);
        var notice = activityText('glossary.practice_open_failed_details', 'Presentation tools could not open. Open Presentation diagnostics below for the error details, then try again.');
        if (!diagnostic.launcherAvailable) notice = activityText('glossary.practice_launcher_unavailable', 'Presentation tools are unavailable in this app version. Save your work, then reload or update AlloFlow.');else if (diagnostic.error.code === 'allo-lazy-module-failed') notice = activityText('glossary.practice_load_failed', 'Presentation tools could not load. Check your connection, then try Present & Export again.');else if (diagnostic.error.code === 'allo-lazy-module-timeout') notice = activityText('glossary.practice_load_timeout', 'Presentation tools took too long to load. Check your connection, then try Present & Export again.');
        // Match only the presenter's known validation messages, including older
        // cached versions. Arbitrary exceptions stay in the diagnostic details.
        else if (/^Use up to 200 (different )?words in one practice set\.$/.test(diagnostic.error.message)) notice = activityText('glossary.practice_word_limit', 'Use up to 200 different words in one practice set. Choose Current filtered words or split the glossary into smaller lists, then retry.');else if (diagnostic.error.message === 'Each word or short phrase must be 120 characters or fewer.') notice = activityText('glossary.practice_term_limit', 'Each word or short phrase must be 120 characters or fewer. Shorten the long terms in Edit, then retry.');else if (/^The (definition|example|translation|sentence prompt) for .+ must be 12,000 characters or fewer\./.test(diagnostic.error.message)) notice = activityText('glossary.practice_text_limit', 'A definition, example, translation, or sentence prompt is too long. Use up to 12,000 characters per field, then retry.');else if (/^This practice set has too much instructional text\./.test(diagnostic.error.message)) notice = activityText('glossary.practice_text_total_limit', 'This set has too much instructional text. Split it into smaller word lists, then retry.');else if (diagnostic.error.message === 'This practice set has too much audio. Split it into smaller word lists.') notice = activityText('glossary.practice_audio_limit', 'This practice set has too much audio. Split it into smaller word lists, or choose Current filtered words, then retry.');
        wordPracticeDiagnosticRef.current = diagnostic;
        setWordPracticeStatus({
          busy: false,
          notice: notice,
          diagnostic: diagnostic
        });
      }
    } finally {
      if (wordPracticeControllerRef.current === controller) wordPracticeControllerRef.current = null;
    }
  }
  async function copyGlossaryWordPracticeDiagnostic() {
    var diagnostic = wordPracticeStatus.diagnostic;
    if (!diagnostic || wordPracticeStatus.busy || wordPracticeCopyRef.current) return;
    var request = {};
    wordPracticeCopyRef.current = request;
    setWordPracticeStatus(prev => ({
      ...prev,
      copying: true,
      copyNotice: ''
    }));
    var copied = false;
    var diagText = JSON.stringify(diagnostic, null, 2);
    try {
      if (typeof window !== 'undefined' && typeof window.alloCopyText === 'function') {
        copied = !!(await window.alloCopyText(diagText));
      }
      if (!copied && typeof navigator.clipboard?.writeText === 'function') {
        await navigator.clipboard.writeText(diagText);
        copied = true;
      }
    } catch (_error) {/* Embedded browsers may deny clipboard permission. */}
    if (wordPracticeCopyRef.current !== request || wordPracticeDiagnosticRef.current !== diagnostic) return;
    wordPracticeCopyRef.current = null;
    if (!copied) {
      if (wordPracticeDetailsRef.current) wordPracticeDetailsRef.current.open = true;
      wordPracticeTextRef.current?.focus();
      wordPracticeTextRef.current?.select();
    }
    setWordPracticeStatus(prev => prev.diagnostic !== diagnostic ? prev : {
      ...prev,
      copying: false,
      copyNotice: copied ? activityText('glossary.practice_diagnostics_copied', 'Diagnostics copied.') : activityText('glossary.practice_diagnostics_copy_manual', 'Automatic copy is unavailable. The details are selected; copy them manually.')
    });
  }
  function activityData(name) {
    var session = activitySessions[name];
    return session && session.resourceKey === activityResourceKey ? session.data : generatedContent?.data;
  }
  function activitySize(name) {
    var session = activitySessions[name];
    return session && session.resourceKey === activityResourceKey ? session.boardSize : undefined;
  }
  function startGlossaryActivity(name, start) {
    if (!activityWords.length) return;
    // Keep a running game's pool stable when the glossary filters change.
    var data = activityWords.map(item => ({
      ...item,
      translations: item.translations ? {
        ...item.translations
      } : item.translations
    }));
    setActivitySessions(prev => ({
      ...prev,
      [name]: {
        resourceKey: activityResourceKey,
        data,
        boardSize: activityBoardSize === 'standard' ? undefined : Number(activityBoardSize)
      }
    }));
    if (name === 'bingo' && typeof setBingoState === 'function') setBingoState({
      cards: [],
      drawPile: [],
      calledTerms: [],
      currentCall: null
    });
    start(data);
  }
  function startScopedWordSearch(language) {
    startGlossaryActivity('wordsearch', data => generateWordSearch(language, data));
  }
  function launchGlossaryLanguageFlashcards() {
    launchInteractiveFlashcards('language');
    var chips = Array.isArray(selectedLanguages) ? selectedLanguages : [];
    var preferred = glossaryLanguages.indexOf(leveledTextLanguage) >= 0 ? leveledTextLanguage : glossaryLanguages.filter(function (lang) {
      return chips.indexOf(lang) >= 0;
    })[0] || glossaryLanguages[0];
    if (preferred && typeof setFlashcardLang === 'function') setFlashcardLang(preferred);
  }
  React.useEffect(() => {
    setActivitySessions({});
    setActivityScope('all');
  }, [activityResourceKey]);
  var detectiveState = React.useState(false);
  var detectiveOpen = detectiveState[0],
    setDetectiveOpen = detectiveState[1];
  var detectiveRefresh = React.useState(0);
  var DefinitionDetectiveGame = props.DefinitionDetectiveGame || window.AlloModules && window.AlloModules.DefinitionDetectiveGame;
  React.useEffect(function () {
    setDetectiveOpen(false);
  }, [generatedContent && generatedContent.id]);
  var detectiveLabel = t('games.detective.title');
  if (!detectiveLabel || detectiveLabel === 'games.detective.title') detectiveLabel = 'Definition Detective';
  var MemoryGame = props.MemoryGame;
  var CrosswordGame = props.CrosswordGame;
  var MatchingGame = props.MatchingGame;
  var BingoGame = props.BingoGame;
  var StudentBingoGame = props.StudentBingoGame;
  var WordScrambleGame = props.WordScrambleGame;
  var flashcardDictAudioKeyState = React.useState(null);
  var flashcardDictAudioKey = flashcardDictAudioKeyState[0];
  var setFlashcardDictAudioKey = flashcardDictAudioKeyState[1];
  var flashcardReviewStateState = React.useState({});
  var flashcardReviewState = flashcardReviewStateState[0];
  var setFlashcardReviewState = flashcardReviewStateState[1];
  var [flashcardSummary, setFlashcardSummary] = React.useState(false);
  var [flashcardRoundKeys, setFlashcardRoundKeys] = React.useState(null);
  var [flashcardShuffledKeys, setFlashcardShuffledKeys] = React.useState(null);
  var flashcardSummaryRef = React.useRef(null);
  var flashcardNavigationRef = React.useRef(0);
  var flashcardEditDrawerState = React.useState(false);
  var isFlashcardEditDrawerOpen = flashcardEditDrawerState[0];
  var setIsFlashcardEditDrawerOpen = flashcardEditDrawerState[1];
  var glossaryToolsState = React.useState({
    games: false,
    teacher: false
  });
  var glossaryOptionsId = 'glossary-options-' + React.useId().replace(/[^a-z0-9_-]/gi, '');
  var glossaryOptionsRef = React.useRef(null);
  var [glossaryOptionsOpen, setGlossaryOptionsOpen] = React.useState(false);
  React.useEffect(() => {
    setGlossaryOptionsOpen(false);
  }, [activityResourceKey, isTeacherMode]);
  var glossaryToolsOpen = glossaryToolsState[0];
  var setGlossaryToolsOpen = glossaryToolsState[1];
  var [fillGapOpen, setFillGapOpen] = React.useState(false);
  var [fillGapItems, setFillGapItems] = React.useState([]);
  var FillTheGapGame = props.FillTheGapGame || window.AlloModules && window.AlloModules.FillTheGapGame;
  React.useEffect(function () {
    setFillGapOpen(false);
  }, [generatedContent && generatedContent.id]);
  var fillGapPassage = glossaryToolsOpen.games ? relatedGlossarySourceText() : '';
  var fillGapPoolKey = glossaryToolsOpen.games ? JSON.stringify(activityWords.map(function (word) {
    return [word.term, word.contextSentence || ''];
  })) : '';
  var fillGapAvailable = React.useMemo(function () {
    return glossaryToolsOpen.games ? buildGlossaryFillGapItems(activityWords, fillGapPassage) : [];
  }, [fillGapPoolKey, fillGapPassage]);
  var fillGapReady = fillGapAvailable.length >= GLOSSARY_FILL_GAP_MINIMUM;
  function startFillGap() {
    if (!fillGapReady) return;
    startGlossaryActivity('fillGap', function (data) {
      setFillGapItems(buildGlossaryFillGapItems(data, relatedGlossarySourceText()));
      setFillGapOpen(true);
    });
  }
  var [isGlossaryExportsOpen, setIsGlossaryExportsOpen] = React.useState(false);
  var [worksheetChoice, setWorksheetChoice] = React.useState(null);
  var worksheetLanguages = isTeacherMode && isGlossaryExportsOpen ? glossaryWorksheetLanguages(generatedContent, activityWords) : [];
  var worksheetLanguage = worksheetChoice?.resourceKey === activityResourceKey && worksheetLanguages.includes(worksheetChoice.language) ? worksheetChoice.language : worksheetLanguages[0];
  var [vocabPacketNotice, setVocabPacketNotice] = React.useState('');
  var [studyOptions, setStudyOptions] = React.useState(readGlossaryStudyOptions);
  var [studyOptionsOpen, setStudyOptionsOpen] = React.useState(false);
  var [showTransliteration, setShowTransliteration] = React.useState(true);
  var [showVowelMarks, setShowVowelMarks] = React.useState(true);
  var mv = function (value) {
    return showVowelMarks ? value : glossaryStripVowelMarks(value);
  };
  function changeStudyOption(key, on) {
    var next = Object.assign({}, studyOptions, {
      [key]: on
    });
    setStudyOptions(next);
    try {
      if (typeof window !== 'undefined' && typeof window.__alloSafeSetItem === 'function') window.__alloSafeSetItem(GLOSSARY_STUDY_OPTIONS_KEY, JSON.stringify(next));else window.localStorage.setItem(GLOSSARY_STUDY_OPTIONS_KEY, JSON.stringify(next));
    } catch (_) {/* kept for this visit */}
  }
  // Only offer what this glossary can actually show.
  function studyOptionChoices() {
    var entries = glossaryAuditTerms(activityWords).entries;
    var any = function (test) {
      return entries.some(test);
    };
    return [any(function (e) {
      return e.image;
    }) && ['pictures', glossaryText('glossary.study_sheet_pictures', 'Pictures')], any(function (e) {
      return e.translations.length;
    }) && ['translations', glossaryText('glossary.study_sheet_translations', 'Translations')], any(function (e) {
      return e.transliteration || e.translations.some(function (tr) {
        return !!tr.transliteration;
      });
    }) && ['transliteration', glossaryText('glossary.study_sheet_transliteration', 'Transliteration')], any(glossaryItemHasVowelMarks) && ['vowelMarks', glossaryText('glossary.study_sheet_vowel_marks', 'Vowel marks')], any(function (e) {
      return e.example || e.contextSentence;
    }) && ['sentence', glossaryText('glossary.study_sheet_sentence', 'Example sentences')], any(function (e) {
      return e.syllables.length || e.phoneticSpelling || e.ipa;
    }) && ['pronunciation', glossaryText('glossary.study_sheet_pronunciation', 'Pronunciation')], any(function (e) {
      return e.etymology || e.roots.length;
    }) && ['roots', glossaryText('glossary.study_sheet_roots', 'Word roots')], ['writing', glossaryText('glossary.study_sheet_writing', 'Space to write or draw')], ['fold', glossaryText('glossary.study_sheet_fold', 'Fold line to hide meanings')], ['large', glossaryText('glossary.study_sheet_large', 'Large print')]].filter(Boolean);
  }
  var [vocabWorksheetNotice, setVocabWorksheetNotice] = React.useState('');
  var [glossaryCopyNotice, setGlossaryCopyNotice] = React.useState('');
  var formatGlossaryPlainText = function (items, langs) {
    var list = Array.isArray(items) ? items : [];
    var activeLangs = Array.isArray(langs) ? langs : [];
    return list.filter(function (item) {
      return item && (item.term || item.def);
    }).map(function (item) {
      var lines = [];
      var head = String(item.term || '').trim();
      var pos = String(item.pos || item.partOfSpeech || '').trim();
      var syl = Array.isArray(item.syllables) ? item.syllables.map(function (p) {
        return String(typeof p === 'object' ? p && (p.syllable || p.text) || '' : p || '').trim();
      }).filter(Boolean).join('·') : '';
      var phon = String(item.phoneticSpelling || '').trim();
      var ipa = String(item.ipa || '').trim();
      var meta = [pos, syl, phon ? '/' + phon.replace(/^\/+|\/+$/g, '') + '/' : '', ipa].filter(Boolean).join(' · ');
      var label = meta ? head + ' (' + meta + ')' : head;
      var body = String(item.def || item.definition || '').trim();
      lines.push(label && body ? label + ' — ' + body : label || body);
      var ex = String(item.example || item.exampleSentence || item.sentence || '').trim();
      if (ex) lines.push('  ' + glossaryText('glossary.example_sentence_label', 'Example sentence:') + ' ' + ex);
      var ctx = String(item.contextSentence || '').trim();
      if (ctx && ctx.toLowerCase() !== ex.toLowerCase()) lines.push('  ' + glossaryText('glossary.context_sentence_label', 'In the text:') + ' ' + ctx);
      var etym = String(item.etymology || (item.etymologyByLang && typeof item.etymologyByLang === 'object' ? Object.values(item.etymologyByLang).find(function (v) {
        return typeof v === 'string' && v.trim();
      }) || '' : '') || '').trim();
      var roots = Array.isArray(item.roots) ? item.roots.filter(function (r) {
        return r && r.root;
      }).map(function (r) {
        return String(r.root).trim() + (r.meaning ? ' = ' + String(r.meaning).trim() : '');
      }).join(', ') : '';
      if (etym || roots) lines.push('  ' + glossaryText('glossary.etymology_label', 'Word roots') + ': ' + [etym, roots].filter(Boolean).join(' · '));
      activeLangs.forEach(function (lang) {
        var trObj = item.translations && item.translations[lang];
        var tr = glossaryTranslationText(trObj);
        var trTranslit = glossaryTranslationTransliteration(trObj);
        if (tr) lines.push('  ' + glossaryLanguageLabel(lang) + ': ' + tr + (trTranslit ? ' [' + trTranslit + ']' : ''));
      });
      return lines.join('\n');
    }).join('\n\n');
  };
  var handleCopyGlossaryWordList = async function () {
    var words = Array.isArray(filteredGlossaryData) && filteredGlossaryData.length ? filteredGlossaryData : activityWords;
    var text = formatGlossaryPlainText(words, displayLanguages);
    if (!text) return;
    var copied = false;
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(text);
        copied = true;
      }
    } catch (_) {}
    if (!copied && typeof document !== 'undefined' && document.body) {
      try {
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        copied = document.execCommand('copy');
        document.body.removeChild(ta);
      } catch (_) {}
    }
    var msg = copied ? glossaryText('glossary.copied_word_list', 'Copied {count} words to clipboard.', {
      count: words.length
    }) : glossaryText('glossary.copy_word_list_failed', 'Could not copy to clipboard.');
    setGlossaryCopyNotice(msg);
    if (typeof addToast === 'function') addToast(msg, copied ? 'success' : 'error');
  };
  var sendGlossaryToVocabPacket = async function () {
    if (!isTeacherMode || !activityWords.length) return;
    setVocabPacketNotice('');
    var entries = buildGlossaryVocabEntries(activityWords);
    if (!entries.length) {
      setVocabPacketNotice('No vocabulary words are available to send.');
      return;
    }
    var sendFn = typeof props.onSendToVocabPacket === 'function' ? props.onSendToVocabPacket : typeof window !== 'undefined' && typeof window.__alloSendToVocabPacket === 'function' ? window.__alloSendToVocabPacket : null;
    if (typeof sendFn !== 'function') {
      setVocabPacketNotice('Vocabulary Packet handoff is unavailable in this view.');
      return;
    }
    try {
      var ok = await sendFn({
        title: generatedContent && generatedContent.title || glossaryText('glossary.default_title', 'Vocabulary'),
        lang: glossaryBaseLanguage || leveledTextLanguage || currentUiLanguage || 'English',
        entries: entries
      });
      if (glossaryMountedRef.current) {
        setVocabPacketNotice(ok === false ? 'Could not hand off draft to Vocabulary Packet.' : 'Sent vocabulary list to Vocabulary Packet in a new tab.');
      }
    } catch (_) {
      if (glossaryMountedRef.current) setVocabPacketNotice('Could not hand off draft to Vocabulary Packet.');
    }
  };
  var downloadGlossaryVocabWorksheet = function () {
    if (!isTeacherMode || !activityWords.length) return;
    setVocabWorksheetNotice('');
    try {
      var language = worksheetLanguage || glossaryWorksheetLanguages(generatedContent, activityWords)[0];
      var entries = buildGlossaryVocabEntries(activityWords.map(item => {
        var entry = glossaryWorksheetVariant(generatedContent, item, language);
        if (!entry) return null;
        var original = Number.isInteger(item._originalIdx) ? generatedContent?.data?.[item._originalIdx] : item;
        var quote = glossarySourceContexts.get(original)?.get(glossarySourceLanguageKey(language));
        if (quote && !glossaryWorksheetCloze(entry.example, entry.term, language)) entry.example = quote;
        return entry;
      }));
      if (!entries.length) {
        setVocabWorksheetNotice(glossaryText('glossary.worksheet_no_words', 'No vocabulary words are available for the worksheet.'));
        return;
      }
      var wsTitle = generatedContent && generatedContent.title || 'Vocabulary Worksheet';
      var englishLayout = glossarySourceLanguageKey(language) === 'en' && window.AlloPacketPrintCards?.buildVocabWorksheetHtml;
      var html = typeof englishLayout === 'function' ? englishLayout({
        title: wsTitle,
        entries: entries.map(e => {
          var cloze = glossaryWorksheetCloze(e.example, e.word, language);
          return {
            word: e.word,
            meaning: e.meaning,
            picture: e.imgUri,
            blank: cloze ? cloze.before + '___' + cloze.after : ''
          };
        })
      }, {
        wordBank: true,
        pictures: true,
        answerKey: true
      }) : '';
      if (!html || typeof html !== 'string') html = buildGlossaryVocabWorksheetHtml(wsTitle, entries, language);
      if (activityWords.some(glossaryIsDictionaryEntry)) html = addGlossaryWorksheetCredit(html, glossaryDictionaryCreditText(t, generatedContent));
      var slug = String(wsTitle || 'vocabulary').trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'vocabulary';
      var fname = slug + '-vocabulary-worksheet.html';
      if (typeof window !== 'undefined' && typeof window.Blob === 'function' && window.URL && typeof window.URL.createObjectURL === 'function' && typeof document !== 'undefined' && document.body) {
        var blob = new window.Blob([html], {
          type: 'text/html;charset=utf-8'
        });
        var url = window.URL.createObjectURL(blob);
        var link = document.createElement('a');
        link.href = url;
        link.download = fname;
        link.hidden = true;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        setTimeout(function () {
          try {
            window.URL.revokeObjectURL(url);
          } catch (_) {}
        }, 15000);
      }
      if (glossaryMountedRef.current) {
        setVocabWorksheetNotice('Downloaded ' + fname + '. Open it in any browser to print.');
      }
    } catch (_) {
      if (glossaryMountedRef.current) setVocabWorksheetNotice('The vocabulary worksheet could not be prepared. Please try again.');
    }
  };
  var canDownloadGlossaryStudy = typeof document !== 'undefined' && typeof document.createElement === 'function' && typeof Blob === 'function' && typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function';
  var downloadGlossaryStudyHtml = function (selfCheck) {
    if (!canDownloadGlossaryStudy || !activityWords.length) return;
    try {
      var title = generatedContent && generatedContent.title || 'Vocabulary';
      var activeTheme = typeof document !== 'undefined' && document.documentElement && (typeof window !== 'undefined' && window.__alloActiveReadingTheme && window.__alloActiveReadingTheme() || document.documentElement.getAttribute('data-reading-theme')) || (typeof document !== 'undefined' && (document.documentElement && document.documentElement.classList.contains('theme-contrast') || document.body && document.body.classList.contains('theme-contrast')) ? 'highContrast' : typeof document !== 'undefined' && (document.documentElement && (document.documentElement.classList.contains('theme-dark') || document.documentElement.classList.contains('dark')) || document.body && document.body.classList.contains('theme-dark')) ? 'dark' : 'default');
      var html = glossaryBuildStudySheetHtml({
        title: title + (selfCheck ? ' — Self-Quiz' : ' — Study Sheet'),
        items: activityWords,
        selfCheck: !!selfCheck,
        options: studyOptions,
        labels: selfCheck ? null : {
          picture: glossaryText('glossary.study_sheet_col_picture', 'Picture'),
          word: glossaryText('glossary.study_sheet_col_word', 'Word'),
          meaning: glossaryText('glossary.study_sheet_col_meaning', 'Meaning'),
          name: glossaryText('glossary.study_sheet_name', 'Name'),
          date: glossaryText('glossary.study_sheet_date', 'Date'),
          example: glossaryText('glossary.study_sheet_example', 'Example:'),
          in_text: glossaryText('glossary.study_sheet_in_text', 'In the text:'),
          word_roots: glossaryText('glossary.study_sheet_roots_label', 'Word roots:'),
          write_prompt: glossaryText('glossary.study_sheet_write_prompt', 'Use it in a sentence, or draw it:'),
          fold_note: glossaryText('glossary.study_sheet_fold_note', 'Fold the page back along the dashed line to hide the meanings. Say each meaning, then check.')
        },
        readingTheme: activeTheme,
        language: glossaryBaseLanguage || leveledTextLanguage || currentUiLanguage || 'English',
        dictionaryCredit: activityWords.some(glossaryIsDictionaryEntry) ? glossaryDictionaryCreditText(t, generatedContent) : ''
      });
      var slug = String(title).trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 48) || 'vocabulary';
      var blob = new Blob([html], {
        type: 'text/html;charset=utf-8'
      });
      var url = URL.createObjectURL(blob);
      var link = document.createElement('a');
      link.href = url;
      link.download = slug + (selfCheck ? '-self-quiz.html' : '-study-sheet.html');
      link.hidden = true;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(function () {
        try {
          URL.revokeObjectURL(url);
        } catch (_) {}
      }, 1000);
      if (typeof addToast === 'function') addToast(selfCheck ? 'Spoiler-free vocabulary self-quiz HTML downloaded.' : 'Vocabulary study sheet HTML downloaded.', 'success');
    } catch (_) {}
  };
  var [showGlossaryContext, setShowGlossaryContext] = React.useState(() => {
    try {
      return window.localStorage.getItem('allo_glossary_show_context_sentences') === 'on';
    } catch (_) {
      return false;
    }
  });
  var [glossaryDensity, setGlossaryDensity] = React.useState(function () {
    try {
      return window.localStorage.getItem('allo_glossary_density') === 'compact' ? 'compact' : 'comfortable';
    } catch (_) {
      return 'comfortable';
    }
  });
  function toggleGlossaryDensity() {
    setGlossaryDensity(function (prev) {
      var next = prev === 'compact' ? 'comfortable' : 'compact';
      try {
        if (typeof window !== 'undefined' && typeof window.__alloSafeSetItem === 'function') window.__alloSafeSetItem('allo_glossary_density', next);else window.localStorage.setItem('allo_glossary_density', next);
      } catch (_) {}
      return next;
    });
  }
  var glossarySourceContexts = React.useMemo(() => buildGlossarySourceContexts(generatedContent, history), [generatedContent, history]);
  var hasGlossaryContext = [...glossarySourceContexts].some(([item, quotes]) => [glossaryFieldLanguage(generatedContent, item, 'definition'), ...displayLanguages, standardDeckLang].some(language => quotes.has(glossarySourceLanguageKey(language))));
  function glossaryContextControl(className) {
    if (!hasGlossaryContext) return null;
    return /*#__PURE__*/React.createElement("label", {
      className: 'inline-flex min-h-11 items-center gap-2 text-sm font-semibold ' + className
    }, /*#__PURE__*/React.createElement("input", {
      type: "checkbox",
      "data-glossary-context-toggle": true,
      checked: showGlossaryContext,
      onChange: event => {
        const show = event.target.checked;
        setShowGlossaryContext(show);
        try {
          if (typeof window !== 'undefined' && typeof window.__alloSafeSetItem === 'function') window.__alloSafeSetItem('allo_glossary_show_context_sentences', show ? 'on' : 'off');else window.localStorage.setItem('allo_glossary_show_context_sentences', show ? 'on' : 'off');
        } catch (_) {/* use the current view */}
      },
      className: "h-4 w-4 rounded accent-indigo-700"
    }), glossaryText('glossary.show_context_sentences', 'Show source sentences'));
  }
  React.useEffect(function () {
    setIsGlossaryExportsOpen(false);
    setVocabPacketNotice('');
    setVocabWorksheetNotice('');
  }, [activityResourceKey, isTeacherMode]);
  var glossaryAudioState = React.useState({
    busy: false,
    done: 0,
    total: 0,
    message: ''
  });
  var glossaryAudioPrep = glossaryAudioState[0];
  var setGlossaryAudioPrep = glossaryAudioState[1];
  // Definitions are part of the core glossary experience, so the safe default
  // prepares both halves of every entry. Teachers can still choose terms only
  // when they deliberately want the smaller audio set.
  var glossaryAudioScopeState = React.useState('core');
  var glossaryAudioScope = glossaryAudioScopeState[0];
  var setGlossaryAudioScope = glossaryAudioScopeState[1];
  var glossaryAudioEditStateState = React.useState({
    busyKey: '',
    message: ''
  });
  var glossaryAudioEditState = glossaryAudioEditStateState[0];
  var setGlossaryAudioEditState = glossaryAudioEditStateState[1];
  var [isGlossaryAudioReviewOpen, setIsGlossaryAudioReviewOpen] = React.useState(false);
  var [, setGlossaryAudioRefreshTick] = React.useState(0);
  React.useEffect(function () {
    if (typeof window === 'undefined') return undefined;
    var bump = function () {
      setGlossaryAudioRefreshTick(function (n) {
        return n + 1;
      });
    };
    var evs = ['alloflow:tts-config-updated', 'alloflow:karaoke-audio-updated', 'alloflow:read-aloud-reconciled'];
    evs.forEach(function (name) {
      window.addEventListener(name, bump);
    });
    return function () {
      evs.forEach(function (name) {
        window.removeEventListener(name, bump);
      });
    };
  }, []);
  React.useEffect(function () {
    setIsGlossaryAudioReviewOpen(false);
  }, [activityResourceKey, isTeacherMode, isEditingGlossary]);
  var wordSearchStartState = React.useState(null);
  var wordSearchStart = wordSearchStartState[0];
  var setWordSearchStart = wordSearchStartState[1];
  var wordSearchActiveState = React.useState({
    r: 0,
    c: 0
  });
  var wordSearchActive = wordSearchActiveState[0];
  var setWordSearchActive = wordSearchActiveState[1];
  var wordSearchPathState = React.useState([]);
  var wordSearchPath = wordSearchPathState[0];
  var setWordSearchPath = wordSearchPathState[1];
  var wordSearchFoundState = React.useState(function () {
    return new Set();
  });
  var wordSearchFoundWords = wordSearchFoundState[0];
  var setWordSearchFoundWords = wordSearchFoundState[1];
  var wordSearchAnnouncementState = React.useState('');
  var wordSearchAnnouncement = wordSearchAnnouncementState[0];
  var setWordSearchAnnouncement = wordSearchAnnouncementState[1];
  var wordSearchGridRef = React.useRef(null);
  var wordSearchPathTimerRef = React.useRef(null);
  var glossaryResourceKey = activityResourceKey;
  var previousGlossaryRef = React.useRef({
    key: activityResourceKey,
    portable: portableResourceKey
  });
  React.useLayoutEffect(function () {
    var previous = previousGlossaryRef.current;
    previousGlossaryRef.current = {
      key: activityResourceKey,
      portable: portableResourceKey
    };
    if (previous.key === activityResourceKey || previous.portable !== portableResourceKey) return;
    if (typeof setGlossarySearchTerm === 'function') setGlossarySearchTerm('');
    if (typeof handleSetGlossaryFilterToAll === 'function') handleSetGlossaryFilterToAll();
    if (isInteractiveFlashcards) {
      setQuizSelectedOption(null);
      if (typeof setFlashcardFeedback === 'function') setFlashcardFeedback(null);
      if (typeof setFlashcardScore === 'function') setFlashcardScore(0);
      if (typeof setIsFlashcardFlipped === 'function') setIsFlashcardFlipped(false);
      if (typeof setFlashcardIndex === 'function') setFlashcardIndex(0);
    }
  }, [activityResourceKey]);
  var glossaryViewSessionRef = React.useRef({
    key: glossaryResourceKey
  });
  if (glossaryViewSessionRef.current.key !== glossaryResourceKey) glossaryViewSessionRef.current = {
    key: glossaryResourceKey
  };
  var glossarySuggestionScope = glossaryResourceKey + ':' + String(activeView) + ':' + String(isTeacherMode);
  var glossarySuggestionSessionRef = React.useRef({
    key: glossarySuggestionScope,
    pending: new Set()
  });
  if (glossarySuggestionSessionRef.current.key !== glossarySuggestionScope) glossarySuggestionSessionRef.current = {
    key: glossarySuggestionScope,
    pending: new Set()
  };
  var [glossarySuggestionState, setGlossarySuggestionState] = React.useState({
    key: glossarySuggestionScope,
    pending: [],
    message: ''
  });
  var glossaryPendingSuggestions = glossarySuggestionState.key === glossarySuggestionScope ? glossarySuggestionState.pending : [];
  var glossarySuggestionMessage = glossarySuggestionState.key === glossarySuggestionScope ? glossarySuggestionState.message : '';
  React.useEffect(function () {
    setGlossarySuggestionState({
      key: glossarySuggestionScope,
      pending: [],
      message: ''
    });
  }, [glossarySuggestionScope]);
  var glossaryAudioSignature = JSON.stringify((Array.isArray(generatedContent?.data) ? generatedContent.data : []).map(item => item && [item.entryId, item.term, item.def, item.translations]));
  var glossaryAudioOwnerRef = React.useRef({
    key: glossaryResourceKey,
    signature: glossaryAudioSignature
  });
  if (glossaryAudioOwnerRef.current.key !== glossaryResourceKey || glossaryAudioOwnerRef.current.signature !== glossaryAudioSignature) glossaryAudioOwnerRef.current = {
    key: glossaryResourceKey,
    signature: glossaryAudioSignature
  };
  var glossaryMountedRef = React.useRef(true);
  var glossaryAudioControllersRef = React.useRef(new Set());
  var glossaryAudioPrepControllerRef = React.useRef(null);
  var glossaryAudioEditControllerRef = React.useRef(null);
  var glossaryDictionaryAudioRef = React.useRef(null);
  var flashcardMoveTimerRef = React.useRef(null);
  var flashcardFocusTimerRef = React.useRef(null);
  function isGlossaryViewCurrent(owner) {
    return glossaryMountedRef.current && glossaryViewSessionRef.current === owner;
  }
  function isGlossaryAudioCurrent(owner) {
    return glossaryMountedRef.current && glossaryAudioOwnerRef.current === owner;
  }
  function glossarySuggestionKey(term) {
    return String(term || '').trim().toLocaleLowerCase();
  }
  async function handleAddGlossarySuggestion(gap) {
    var addedTerm = String(gap?.term || '').trim();
    var key = glossarySuggestionKey(addedTerm);
    var session = glossarySuggestionSessionRef.current;
    if (!isTeacherMode || activeView !== 'glossary' || !key || session.pending.has(key)) return;
    var owner = glossaryViewSessionRef.current;
    var current = function () {
      return isGlossaryViewCurrent(owner) && glossarySuggestionSessionRef.current === session;
    };
    var updateMessage = function (message) {
      if (current()) setGlossarySuggestionState({
        key: session.key,
        pending: Array.from(session.pending),
        message: message
      });
    };
    session.pending.add(key);
    updateMessage(glossaryText('glossary.suggestion_adding_status', 'Adding {term} to the glossary…', {
      term: addedTerm
    }));
    try {
      var added = await handleQuickAddGlossary(addedTerm, true);
      if (!current()) return;
      if (added === false) {
        updateMessage(glossaryText('glossary.suggestion_add_failed', 'Could not add {term}. Try again.', {
          term: addedTerm
        }));
        return;
      }
      setGlossaryHealthCheck(function (previous) {
        if (!current() || !previous || !Array.isArray(previous.coverageGaps)) return previous;
        return {
          ...previous,
          coverageGaps: previous.coverageGaps.filter(function (item) {
            return glossarySuggestionKey(item.term) !== key;
          })
        };
      });
      updateMessage(glossaryText('glossary.suggestion_added_status', 'Added {term} to the glossary.', {
        term: addedTerm
      }));
      try {
        var replacement = await fetchReplacementSuggestion(generatedContent?.data || [], addedTerm, relatedGlossarySourceText());
        if (replacement && current()) setGlossaryHealthCheck(function (previous) {
          if (!current() || !previous) return previous;
          return {
            ...previous,
            coverageGaps: [...(Array.isArray(previous.coverageGaps) ? previous.coverageGaps : []), replacement]
          };
        });
      } catch (_) {
        updateMessage(glossaryText('glossary.suggestion_refresh_failed', 'Added {term}. More suggestions could not be refreshed.', {
          term: addedTerm
        }));
      }
    } catch (_) {
      updateMessage(glossaryText('glossary.suggestion_add_failed', 'Could not add {term}. Try again.', {
        term: addedTerm
      }));
    } finally {
      session.pending.delete(key);
      if (current()) setGlossarySuggestionState(function (previous) {
        if (!current()) return previous;
        return {
          key: session.key,
          pending: Array.from(session.pending),
          message: previous.key === session.key ? previous.message : ''
        };
      });
    }
  }
  function playGlossaryDictionaryAudio(url, key) {
    if (glossaryDictionaryAudioRef.current) glossaryDictionaryAudioRef.current.pause();
    if (typeof window !== 'undefined' && (typeof window.__alloIsGlobalMuted === 'function' ? !!window.__alloIsGlobalMuted() : !!window.__alloGlobalMute || !!window._alloGlobalMute || !!window.__alloGlobalMuted)) return;
    var owner = glossaryAudioOwnerRef.current;
    try {
      var player = new Audio(url);
      glossaryDictionaryAudioRef.current = player;
      setFlashcardDictAudioKey(key || null);
      var clear = function () {
        if (isGlossaryAudioCurrent(owner) && glossaryDictionaryAudioRef.current === player) {
          glossaryDictionaryAudioRef.current = null;
          setFlashcardDictAudioKey(null);
        }
      };
      player.addEventListener('ended', clear, {
        once: true
      });
      player.addEventListener('error', clear, {
        once: true
      });
      var playback = player.play();
      if (playback && typeof playback.catch === 'function') playback.catch(clear);
    } catch (_) {
      if (isGlossaryAudioCurrent(owner)) setFlashcardDictAudioKey(null);
    }
  }
  var glossarySavedAudioRef = React.useRef(null);
  var glossarySavedAudioSessionRef = React.useRef(0);
  var cardNarrationRef = React.useRef(null);
  var narrationOwner = React.useRef(playingContentId);
  React.useLayoutEffect(function () {
    narrationOwner.current = playingContentId;
  }, [playingContentId]);
  var [cardNarrationMessage, setCardNarrationMessage] = React.useState('');
  var flashcardEditButtonRef = React.useRef(null);
  var flashcardEditDrawerRef = React.useRef(null);
  var flashcardEditFirstFieldRef = React.useRef(null);
  var flashcardDialogRef = React.useRef(null);
  var flashcardCloseRef = React.useRef(null);
  var phonicsDialogRef = React.useRef(null);
  var phonicsCloseRef = React.useRef(null);
  var [soundOutEntryKey, setSoundOutEntryKey] = React.useState(null);
  React.useEffect(function () {
    glossaryMountedRef.current = true;
    setFlashcardReviewState({});
    setFlashcardRoundKeys(null);
    setFlashcardSummary(false);
    flashcardNavigationRef.current += 1;
    setIsFlashcardEditDrawerOpen(false);
    setGlossaryToolsOpen({
      games: false,
      teacher: false
    });
    return function () {
      glossaryMountedRef.current = false;
      clearTimeout(flashcardMoveTimerRef.current);
      clearTimeout(flashcardFocusTimerRef.current);
    };
  }, [glossaryResourceKey]);
  // Practice a goal reveals its launcher. A learner chooses when to
  // start the game. Ordinary visits keep the practice controls collapsed.
  var lessonGamesRef = React.useRef(null);
  var lessonGoal = !isTeacherMode && !props.isParentMode && !props.activeSessionCode ? props.lessonGoal : null;
  React.useEffect(function () {
    if (!lessonGoal?.game) return;
    setGlossaryToolsOpen(current => ({
      ...current,
      games: true
    }));
  }, [lessonGoal, glossaryResourceKey]);
  var handledLessonGoal = React.useRef(null);
  React.useLayoutEffect(function () {
    if (!lessonGoal?.game || !glossaryToolsOpen.games || handledLessonGoal.current === lessonGoal) return;
    const group = lessonGamesRef.current;
    if (!group) return;
    handledLessonGoal.current = lessonGoal;
    const controls = {
      wordScramble: 'scramble',
      memory: 'memory_game',
      matching: 'matching',
      crossword: 'crossword',
      bingo: 'play_bingo',
      definitionDetective: 'definition_detective',
      fillTheGap: 'fill_gap'
    };
    const key = Object.prototype.hasOwnProperty.call(controls, lessonGoal.game) && controls[lessonGoal.game];
    const target = key && group.querySelector('[data-help-key="glossary_' + key + '"]:not(:disabled)');
    const el = target || group;
    el.focus({
      preventScroll: true
    });
    el.scrollIntoView?.({
      block: 'center',
      inline: 'nearest'
    });
  }, [lessonGoal, glossaryToolsOpen.games, glossaryResourceKey]);
  React.useEffect(function () {
    setFlashcardDictAudioKey(null);
    setGlossaryAudioPrep({
      busy: false,
      done: 0,
      total: 0,
      message: ''
    });
    setGlossaryAudioEditState({
      busyKey: '',
      message: ''
    });
    return function () {
      glossarySavedAudioSessionRef.current += 1;
      glossaryAudioControllersRef.current.forEach(controller => controller.abort());
      glossaryAudioControllersRef.current.clear();
      glossaryAudioPrepControllerRef.current = null;
      glossaryAudioEditControllerRef.current = null;
      if (glossaryDictionaryAudioRef.current) {
        glossaryDictionaryAudioRef.current.pause();
        glossaryDictionaryAudioRef.current = null;
      }
      if (glossarySavedAudioRef.current) {
        glossarySavedAudioRef.current.pause();
        glossarySavedAudioRef.current = null;
      }
      if (typeof stopPlayback === 'function') stopPlayback();
    };
  }, [glossaryResourceKey, glossaryAudioSignature]);
  React.useEffect(function () {
    if (Number(props.flashcardIndex) !== flashcardIndex && typeof setFlashcardIndex === 'function') setFlashcardIndex(flashcardIndex);
  }, [props.flashcardIndex, flashcardIndex]);
  React.useEffect(function () {
    if (generatedContent?.type !== 'glossary' || !Array.isArray(generatedContent?.data)) return;
    var ensureIds = typeof window !== 'undefined' ? window.__alloEnsureGlossaryEntryIds : null;
    if (typeof ensureIds === 'function') ensureIds();
  }, [glossaryResourceKey, generatedContent?.data]);
  function isGlossaryFocusableVisible(el) {
    if (!el || el.disabled || el.hidden || el.getAttribute('aria-hidden') === 'true') return false;
    if (typeof el.closest === 'function') {
      if (el.closest('[hidden], [inert], [aria-hidden="true"]')) return false;
      var closedDetails = el.closest('details:not([open])');
      if (closedDetails && !(el.tagName === 'SUMMARY' && el.parentElement === closedDetails)) return false;
    }
    if (typeof window !== 'undefined' && typeof window.getComputedStyle === 'function') {
      var style = window.getComputedStyle(el);
      if (style && (style.display === 'none' || style.visibility === 'hidden')) return false;
    }
    return true;
  }
  function containModalFocus(e, container, onEscape) {
    if (!e) return;
    if (e.key === 'Escape') {
      if (e.defaultPrevented || e.isComposing || e.nativeEvent?.isComposing || e.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey || document.querySelector('[data-allo-reading-settings]')) return;
      try {
        if (e.target && typeof e.target.matches === 'function' && e.target.matches('select:open')) return;
      } catch (_) {}
      e.preventDefault();
      e.stopPropagation();
      if (typeof onEscape === 'function') onEscape(e);
      return;
    }
    if (e.key !== 'Tab' || !container || typeof container.querySelectorAll !== 'function') return;
    var focusable = Array.prototype.slice.call(container.querySelectorAll('button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])')).filter(isGlossaryFocusableVisible);
    if (!focusable.length) {
      e.preventDefault();
      container.focus();
      return;
    }
    var first = focusable[0];
    var last = focusable[focusable.length - 1];
    if (document.activeElement === container) {
      e.preventDefault();
      (e.shiftKey ? last : first).focus();
    } else if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }
  React.useEffect(function () {
    if (!isInteractiveFlashcards) return undefined;
    var previouslyFocused = document.activeElement;
    var timer = setTimeout(function () {
      if (flashcardCloseRef.current) flashcardCloseRef.current.focus();
    }, 0);
    return function () {
      clearTimeout(timer);
      if (previouslyFocused?.isConnected && typeof previouslyFocused.focus === 'function') previouslyFocused.focus();
    };
  }, [isInteractiveFlashcards]);
  React.useEffect(function () {
    if (!phonicsData || activeView !== 'glossary') return undefined;
    var previouslyFocused = document.activeElement;
    var timer = setTimeout(function () {
      if (phonicsCloseRef.current) phonicsCloseRef.current.focus();
    }, 0);
    return function () {
      clearTimeout(timer);
      if (previouslyFocused?.isConnected && typeof previouslyFocused.focus === 'function') previouslyFocused.focus();
    };
  }, [!!phonicsData, activeView]);
  var flashcardDeck = Array.isArray(generatedContent?.data) ? generatedContent.data : [];
  // Keep a small, local stack of reversible mutations. Receipts restore only
  // the deleted part of the resource, never an old copy of the whole glossary.
  var [glossaryUndoActions, setGlossaryUndoActions] = React.useState([]);
  var glossaryUndoActionsRef = React.useRef([]);
  var [glossaryUndoAnnouncement, setGlossaryUndoAnnouncement] = React.useState('');
  var glossaryUndoButtonRef = React.useRef(null);
  var glossaryUndoFocusRef = React.useRef(null);
  var glossaryWordListRef = React.useRef(null);
  React.useEffect(function () {
    glossaryUndoActionsRef.current = [];
    glossaryUndoFocusRef.current = null;
    setGlossaryUndoActions([]);
    setGlossaryUndoAnnouncement('');
  }, [activityResourceKey, isTeacherMode]);
  React.useEffect(function () {
    var focus = glossaryUndoFocusRef.current;
    if (!focus) return;
    glossaryUndoFocusRef.current = null;
    if (focus.undo && glossaryUndoButtonRef.current) {
      glossaryUndoButtonRef.current.focus({
        preventScroll: true
      });
      return;
    }
    var list = glossaryWordListRef.current;
    var row = focus.entryKey && list && Array.from(list.querySelectorAll('[data-glossary-entry-key]')).find(node => node.getAttribute('data-glossary-entry-key') === focus.entryKey);
    var target = row?.querySelector('textarea, input, button:not([disabled])') || list;
    target?.focus({
      preventScroll: true
    });
  }, [glossaryUndoActions]);
  function rememberGlossaryDeletion(index, kind, event) {
    if (!canEditGlossary) return;
    var remove = kind === 'image' ? deleteGlossaryImageInHost : deleteGlossaryTermInHost;
    if (typeof remove !== 'function') return;
    var item = generatedContent?.data?.[index];
    var heldFocus = !!event?.currentTarget && document.activeElement === event.currentTarget;
    var receipt = remove(index);
    // Older embedded hosts can still delete but cannot yet return a receipt.
    if (!receipt || typeof receipt.undo !== 'function' || String(receipt.resourceId) !== String(generatedContent?.id)) return;
    var action = {
      receipt: receipt,
      entryKey: getGlossaryEntryKey(item, index),
      message: kind === 'image' ? glossaryText('glossary.undo_image_removed', 'Removed image for {term}.', {
        term: receipt.term
      }) : glossaryText('glossary.undo_term_deleted', 'Deleted {term}.', {
        term: receipt.term
      })
    };
    var actions = glossaryUndoActionsRef.current.slice(-9).concat(action);
    glossaryUndoActionsRef.current = actions;
    if (heldFocus) glossaryUndoFocusRef.current = {
      undo: true
    };
    setGlossaryUndoActions(actions);
    setGlossaryUndoAnnouncement(action.message + ' ' + glossaryText('glossary.undo_available', 'Undo is available.'));
  }
  function handleDeleteGlossaryItem(index, event) {
    rememberGlossaryDeletion(index, 'term', event);
  }
  function handleDeleteTermImage(index, event) {
    rememberGlossaryDeletion(index, 'image', event);
  }
  function undoGlossaryDeletion() {
    var actions = glossaryUndoActionsRef.current;
    var action = actions[actions.length - 1];
    if (!action || !isTeacherMode) return;
    var restored = false;
    try {
      restored = action.receipt.undo() === true;
    } catch (_error) {/* Preserve newer edits if restoration is no longer possible. */}
    var remaining = actions.slice(0, -1);
    glossaryUndoActionsRef.current = remaining;
    glossaryUndoFocusRef.current = {
      entryKey: restored ? action.entryKey : null
    };
    setGlossaryUndoActions(remaining);
    setGlossaryUndoAnnouncement(restored ? glossaryText('glossary.undo_restored', 'Restored {term}.', {
      term: action.receipt.term
    }) : glossaryText('glossary.undo_unavailable', 'This deletion could not be undone because the glossary changed.'));
  }
  function dismissGlossaryUndo() {
    glossaryUndoActionsRef.current = [];
    glossaryUndoFocusRef.current = {};
    setGlossaryUndoActions([]);
    setGlossaryUndoAnnouncement('');
  }
  function renderGlossaryUndoNotice() {
    var action = glossaryUndoActions[glossaryUndoActions.length - 1];
    if (!isTeacherMode) return null;
    var buttonClass = 'min-h-11 shrink-0 rounded-lg px-3 py-2 text-sm font-bold focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2';
    return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("p", {
      "data-glossary-undo-status": true,
      role: "status",
      "aria-live": "polite",
      "aria-atomic": "true",
      className: "sr-only print:hidden"
    }, glossaryUndoAnnouncement), action && /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
      "aria-hidden": "true",
      className: "h-28 print:hidden"
    }), /*#__PURE__*/React.createElement("div", {
      "data-glossary-undo": true,
      className: "fixed bottom-4 left-4 right-4 z-40 mx-auto flex max-w-lg flex-wrap items-center gap-2 rounded-xl border border-indigo-300 bg-white p-3 text-slate-900 shadow-lg print:hidden"
    }, /*#__PURE__*/React.createElement("p", {
      className: "min-w-0 flex-1 line-clamp-2 break-words text-sm",
      title: action.message
    }, action.message), /*#__PURE__*/React.createElement("button", {
      ref: glossaryUndoButtonRef,
      "data-glossary-undo-action": true,
      type: "button",
      onClick: undoGlossaryDeletion,
      className: buttonClass + ' bg-indigo-700 text-white hover:bg-indigo-800',
      "aria-label": action.receipt.kind === 'image' ? glossaryText('glossary.undo_image_aria', 'Undo image removal for {term}', {
        term: action.receipt.term
      }) : glossaryText('glossary.undo_term_aria', 'Undo deletion of {term}', {
        term: action.receipt.term
      })
    }, glossaryText('glossary.undo', 'Undo')), /*#__PURE__*/React.createElement("button", {
      type: "button",
      "data-glossary-undo-dismiss": "true",
      onClick: dismissGlossaryUndo,
      className: buttonClass + ' min-w-11 bg-transparent text-slate-600 hover:bg-slate-100',
      "aria-label": glossaryText('glossary.undo_dismiss', 'Dismiss undo')
    }, /*#__PURE__*/React.createElement(X, {
      size: 18,
      "aria-hidden": "true"
    })))));
  }
  // Word rows: Tab stops, translation status and retry, and reordering.
  // Their messages share the undo status region above.
  var glossaryRowFocusRef = React.useRef(new Map());
  var glossaryMoveFocusRef = React.useRef(null);
  var glossaryRetryPendingRef = React.useRef(new Set());
  var [glossaryRetryState, setGlossaryRetryState] = React.useState({});
  React.useEffect(function () {
    glossaryRowFocusRef.current = new Map();
    glossaryMoveFocusRef.current = null;
    glossaryRetryPendingRef.current = new Set();
    setGlossaryRetryState(function (previous) {
      return Object.keys(previous).length ? {} : previous;
    });
  }, [glossaryResourceKey]);
  React.useLayoutEffect(function () {
    var list = glossaryWordListRef.current;
    if (!list) return;
    var memory = glossaryRowFocusRef.current;
    var rows = Array.prototype.slice.call(list.querySelectorAll('tr[data-glossary-entry-key]'));
    rows.forEach(function (row) {
      syncGlossaryRowTabStop(row, memory);
    });
    var pending = glossaryMoveFocusRef.current;
    if (!pending) return;
    var row = rows.find(function (node) {
      return node.getAttribute('data-glossary-entry-key') === pending.entryKey;
    });
    var button = row && row.querySelector('[data-glossary-move="' + pending.which + '"]');
    if (!button) {
      if (++pending.tries > 2) glossaryMoveFocusRef.current = null;
      return;
    }
    glossaryMoveFocusRef.current = null;
    memory.set(pending.entryKey, button);
    syncGlossaryRowTabStop(row, memory);
    button.focus();
  });
  function handleGlossaryRowFocus(event) {
    var row = event.currentTarget,
      target = event.target;
    if (!target || target.closest('dialog, [role="dialog"]') || glossaryRowControls(row).indexOf(target) < 0 || !glossaryRowItemShown(target, row)) return;
    glossaryRowFocusRef.current.set(row.getAttribute('data-glossary-entry-key'), target);
    syncGlossaryRowTabStop(row, glossaryRowFocusRef.current);
  }
  function handleGlossaryRowKeyDown(event) {
    var key = event.key;
    if (event.defaultPrevented || key !== 'ArrowLeft' && key !== 'ArrowRight' && key !== 'Home' && key !== 'End' || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    var row = event.currentTarget,
      target = event.target;
    if (!target || target.closest('dialog, [role="dialog"]')) return;
    var items = glossaryRowControls(row).filter(function (el) {
      return glossaryRowItemShown(el, row);
    });
    var at = items.indexOf(target);
    if (at < 0) return;
    event.preventDefault();
    var step = key === 'ArrowRight' ? 1 : -1;
    // This is one roving row. A translated passage must not reverse the
    // arrow order midway through it and trap focus between two controls.
    var rowDirection = row.ownerDocument.defaultView?.getComputedStyle(row).direction;
    if (!rowDirection) rowDirection = row.closest('[dir="rtl"], [dir="ltr"]')?.getAttribute('dir');
    if (rowDirection === 'rtl') step = -step;
    var next = items[key === 'Home' ? 0 : key === 'End' ? items.length - 1 : Math.max(0, Math.min(items.length - 1, at + step))];
    glossaryRowFocusRef.current.set(row.getAttribute('data-glossary-entry-key'), next);
    syncGlossaryRowTabStop(row, glossaryRowFocusRef.current);
    next.focus();
  }
  // 'missing' (empty or the "not available" placeholder) or 'outdated' (the
  // English changed after this translation was made); '' otherwise.
  var glossaryUnavailableText = glossaryText('glossary.translation_unavailable', 'Translation not available');
  function glossaryTranslationStatus(item, lang) {
    var value = String(item && item.translations && glossaryTranslationText(item.translations[lang]) || '').trim();
    if (!value || /^translation not available\.?$/i.test(value) || value === glossaryUnavailableText) return 'missing';
    var source = item.translationSource && typeof item.translationSource === 'object' ? item.translationSource[lang] : '';
    return source && source !== glossaryTranslationFingerprint(item) ? 'outdated' : '';
  }
  async function retryGlossaryTranslation(item, idx, lang) {
    var retry = props.handleRetryGlossaryTranslation;
    var pending = glossaryRetryPendingRef.current;
    var key = getGlossaryEntryKey(item, idx) + '|' + lang;
    if (!isTeacherMode || typeof retry !== 'function' || pending.has(key)) return;
    var owner = glossaryViewSessionRef.current;
    pending.add(key);
    setGlossaryRetryState(function (previous) {
      return {
        ...previous,
        [key]: {
          busy: true,
          error: ''
        }
      };
    });
    var result = null;
    try {
      result = await retry(idx, lang);
    } catch (_error) {
      result = null;
    }
    pending.delete(key);
    if (!isGlossaryViewCurrent(owner) || glossaryRetryPendingRef.current !== pending) return;
    var params = {
      term: item.term || '',
      lang: glossaryLanguageLabel(lang)
    };
    var reason = result && result.reason;
    var message = result && result.ok ? glossaryText('glossary.translation_retry_done', 'Translated {term} into {lang}.', params) : reason === 'ai-disabled' ? glossaryText('glossary.translation_retry_ai_off', 'AI translation is turned off. You can type the translation in Edit.') : reason === 'ai-unavailable' ? glossaryText('glossary.translation_retry_unavailable', 'AI translation is not available right now. You can type the translation in Edit.') : reason === 'changed' ? glossaryText('glossary.translation_retry_changed', '{term} changed while it was being translated. Try again.', params) : glossaryText('glossary.translation_retry_failed', 'Could not translate {term} into {lang}. Try again.', params);
    setGlossaryRetryState(function (previous) {
      var next = {
        ...previous
      };
      if (result && result.ok) delete next[key];else next[key] = {
        busy: false,
        error: message
      };
      return next;
    });
    setGlossaryUndoAnnouncement(message);
  }
  function renderGlossaryTranslationStatus(status, retry) {
    var busy = !!(retry && retry.busy);
    return /*#__PURE__*/React.createElement("div", {
      "data-glossary-translation-status": status,
      className: "flex flex-col items-center gap-1 not-italic"
    }, /*#__PURE__*/React.createElement("span", {
      className: 'rounded-full border px-2 py-0.5 text-xs font-bold ' + (status === 'missing' ? 'border-amber-300 bg-amber-50 text-amber-900' : 'border-orange-300 bg-orange-50 text-orange-900')
    }, busy ? glossaryText('glossary.translation_retrying', 'Translating…') : status === 'missing' ? glossaryText('glossary.translation_missing', 'Missing') : glossaryText('glossary.translation_outdated', 'May be out of date')), !busy && retry && retry.error && /*#__PURE__*/React.createElement("p", {
      className: "text-xs text-red-700"
    }, retry.error));
  }
  function renderGlossaryRetryButton(item, idx, lang, retry) {
    var busy = !!(retry && retry.busy);
    var label = glossaryText('glossary.retry_translation_aria', 'Translate {term} into {lang} again', {
      term: item.term || '',
      lang: glossaryLanguageLabel(lang)
    });
    return /*#__PURE__*/React.createElement("button", {
      type: "button",
      "data-glossary-retry-translation": lang,
      "aria-label": label,
      title: label,
      "aria-disabled": busy ? 'true' : undefined,
      onClick: () => {
        if (!busy) retryGlossaryTranslation(item, idx, lang);
      },
      className: 'min-h-11 min-w-11 inline-flex items-center justify-center rounded-full transition-colors motion-reduce:transition-none focus-visible:ring-2 focus-visible:ring-indigo-600 ' + (busy ? 'cursor-wait text-indigo-700' : 'text-indigo-700 hover:bg-indigo-50')
    }, busy ? /*#__PURE__*/React.createElement(RefreshCw, {
      size: 14,
      className: "animate-spin motion-reduce:animate-none",
      "aria-hidden": "true"
    }) : /*#__PURE__*/React.createElement(Languages, {
      size: 14,
      "aria-hidden": "true"
    }));
  }
  // Dictionary details, "Check meaning", "Add a definition" and hand-added language columns.
  // Shared data loads after the first paint; each load re-renders what it can now show.
  var [glossaryDictVersion, setGlossaryDictVersion] = React.useState(0);
  var glossaryDictWarmRef = React.useRef({});
  var glossaryEnglishWords = (Array.isArray(generatedContent?.data) ? generatedContent.data : []).filter(function (item) {
    return item && (glossarySingleWord(item.term) || glossaryIsDictionaryEntry(item) && String(item.term || '').trim()) && glossaryEnglishBase(generatedContent, item);
  }).map(function (item) {
    return String(item.term).trim().toLowerCase();
  }).slice(0, 200);
  var glossaryEnglishWordsKey = glossaryEnglishWords.join('|');
  // Syllables for every English glossary; the bank (~1.7 MB) only when withBank: the glossary has
  // dictionary-made entries, or the card back's dictionary fold or "Check meaning" was opened.
  function warmGlossaryDictionary(words, withBank) {
    var done = function () {
      if (glossaryMountedRef.current) setGlossaryDictVersion(function (v) {
        return v + 1;
      });
    };
    var warm = glossaryDictWarmRef.current,
      mods = window.AlloModules || {},
      jobs = [];
    var load = typeof window.__alloLoadPlugin === 'function' ? window.__alloLoadPlugin : null;
    // Reuse a copy Word Sounds or the presenter is already fetching instead of starting a second one.
    var pending = document.querySelector('script[data-allo-syllable-table="1"], script[src*="syllable_table_en.js"]');
    if (!mods.SyllableTableEn && !warm.syllables && (pending || load)) {
      warm.syllables = true;
      jobs.push(pending ? new Promise(function (resolve) {
        pending.addEventListener('load', resolve);
        pending.addEventListener('error', resolve);
      }) : load('syllable_table_en.js'));
    }
    // Stress marks: a ~20 KB add-on beside the table. Refused or missing, syllables show unmarked.
    if (!mods.SyllableStressEn && !warm.stressAddon && load) {
      warm.stressAddon = true;
      jobs.push(Promise.resolve(load('syllable_stress_en.js')).catch(function () {
        return false;
      }));
    }
    // Stress marks only from pronunciation data Word Sounds already has or is fetching: never fetched here.
    var pronTag = document.querySelector('script[src*="word_sounds_pronunciations.js"]');
    var pronPending = window.__alloSyllablePronunciationLoad || (pronTag && pronTag.dataset.alloLoaded !== '1' ? new Promise(function (resolve) {
      pronTag.addEventListener('load', resolve);
      pronTag.addEventListener('error', resolve);
    }) : null);
    if (!mods.WordSoundsPronunciations && !warm.stress && pronPending) {
      warm.stress = true;
      jobs.push(pronPending);
    }
    var key = words.join('|');
    if (withBank && words.length && warm.bank !== key) {
      warm.bank = key;
      // The same offline bank the dictionary glossary and Packets use (core once, then letter files).
      // The bank script can be refused by the delivery manifest; the dictionary loader's reader is the fallback.
      var plugin = function (file, present) {
        return present || !load ? Promise.resolve(true) : Promise.resolve(load(file)).catch(function () {
          return false;
        });
      };
      var script = Promise.all([plugin('packets_vocab_bank_en.js', !!window.AlloVocabBank), plugin('dictionary_loader.js', !!window.AlloDictionary)]);
      warm.bankPending = true;
      jobs.push(script.then(function () {
        var bank = window.AlloVocabBank,
          AD = window.AlloDictionary;
        if (bank && typeof bank.ensureForWords === 'function') {
          return Promise.resolve().then(function () {
            return typeof bank.load === 'function' && !(typeof bank.ready === 'function' && bank.ready()) ? bank.load() : null;
          }).catch(function () {
            return null;
          }).then(function () {
            return bank.ensureForWords(words);
          });
        }
        return AD && typeof AD.loadOfflineBank === 'function' ? AD.loadOfflineBank() : null;
      }).then(function () {
        // The loader route needs the loader's reader even when the full bank arrived.
        var AD = window.AlloDictionary;
        return AD && typeof AD.loadOfflineBank === 'function' ? AD.loadOfflineBank() : null;
      }).catch(function () {
        return null;
      }).then(function () {
        warm.bankPending = false;
      }));
    }
    jobs.forEach(function (job) {
      Promise.resolve(job).then(done, done);
    });
  }
  var glossaryNeedsBank = (Array.isArray(generatedContent?.data) ? generatedContent.data : []).some(function (item) {
    return glossaryIsDictionaryEntry(item) || item && (item.senseCheck === true || item.dictMissing === true);
  });
  React.useEffect(function () {
    if (!glossaryEnglishWords.length) return undefined;
    var timer = setTimeout(function () {
      warmGlossaryDictionary(glossaryEnglishWords, glossaryNeedsBank);
    }, 0);
    return function () {
      clearTimeout(timer);
    };
  }, [glossaryResourceKey, glossaryEnglishWordsKey, glossaryNeedsBank]);
  function warmGlossaryBankForFold() {
    if (glossaryEnglishWords.length) warmGlossaryDictionary(glossaryEnglishWords, true);
  }
  // An open dictionary fold on the card back is a request for its other meanings.
  React.useEffect(function () {
    var dialog = flashcardDialogRef.current;
    if (dialog && dialog.querySelector('details[data-dict-fold][open]')) warmGlossaryBankForFold();
  });
  function glossaryResolvedSyllables(item) {
    if (!item) return null;
    var custom = glossaryCustomSyllables(item);
    if (custom) return custom;
    return glossaryEnglishBase(generatedContent, item) ? glossarySyllables(item.term) : null;
  }
  function glossaryDecodeParts(item) {
    if (!item) return null;
    var syl = glossaryResolvedSyllables(item);
    if (syl && Array.isArray(syl.parts) && syl.parts.length >= 2) return syl.parts;
    return glossaryEnglishBase(generatedContent, item) ? glossaryFallbackDecodeParts(item.term) : null;
  }
  function applyGlossaryPatch(item, idx, patch) {
    var keys = Object.keys(patch || {});
    if (!keys.length) return;
    if (keys.length === 1 && typeof handleGlossaryChange === 'function') {
      handleGlossaryChange(idx, keys[0], patch[keys[0]]);
      return;
    }
    if (typeof props.onUpdateResource === 'function' && isTeacherMode && generatedContent && generatedContent.id != null) {
      var applied = updateGlossaryEntry(item, idx, function (row) {
        keys.forEach(function (k) {
          if (patch[k] === undefined) delete row[k];else row[k] = patch[k];
        });
        return row;
      });
      if (applied !== false) return;
    }
    if (typeof handleGlossaryChange === 'function') {
      handleGlossaryChange(idx, patch);
    }
  }
  // One quiet line: syllables (stress in bold), optional pronunciation/IPA, and part of speech.
  // tierLabel (the teacher's word list only) adds the vocabulary type as a last quiet word.
  function renderGlossaryDetails(item, onCard, tierLabel) {
    if (!item) return null;
    var isEng = glossaryEnglishBase(generatedContent, item);
    var customPron = glossaryHasCustomPronunciation(item);
    var hasDetails = isEng || customPron;
    if (!hasDetails && !tierLabel) return null;
    var syllables = hasDetails ? glossaryResolvedSyllables(item) : null;
    var pos = hasDetails ? glossaryEntryPos(item) : '';
    var phonetic = hasDetails && typeof item.phoneticSpelling === 'string' ? item.phoneticSpelling.trim() : '';
    var translit = hasDetails && showTransliteration && typeof item.transliteration === 'string' ? item.transliteration.trim() : '';
    var ipa = hasDetails && typeof item.ipa === 'string' ? item.ipa.trim() : '';
    if (!syllables && !pos && !phonetic && !translit && !ipa && !tierLabel) return null;
    var parts = [];
    if (syllables) {
      parts.push(/*#__PURE__*/React.createElement("span", _extends({
        key: "syl",
        "data-glossary-syllables": true
      }, isEng ? glossaryLanguageAttrs('en') : glossaryLanguageAttrs(glossaryFieldLanguage(generatedContent, item, 'term'))), syllables.parts.map(function (part, i) {
        return /*#__PURE__*/React.createElement(React.Fragment, {
          key: i
        }, i > 0 && /*#__PURE__*/React.createElement("span", {
          "aria-hidden": "true"
        }, "·"), /*#__PURE__*/React.createElement("span", {
          "data-glossary-stressed": i === syllables.stress ? 'true' : undefined,
          className: i === syllables.stress ? onCard ? 'font-black text-white underline decoration-white/60' : 'font-bold text-slate-900' : undefined
        }, part));
      })));
    }
    if (translit) {
      parts.push(/*#__PURE__*/React.createElement("span", {
        key: "translit",
        "data-glossary-transliteration": true,
        dir: "ltr",
        lang: "en",
        className: onCard ? 'italic text-blue-100' : 'italic font-medium text-indigo-800'
      }, translit));
    }
    if (phonetic) {
      parts.push(/*#__PURE__*/React.createElement("span", {
        key: "phon",
        "data-glossary-phonetic": true,
        className: onCard ? 'italic text-blue-100' : 'italic text-emerald-800'
      }, "/", phonetic.replace(/^\/+|\/+$/g, ''), "/"));
    }
    if (ipa) {
      parts.push(/*#__PURE__*/React.createElement("span", {
        key: "ipa",
        "data-glossary-ipa": true,
        className: "font-mono"
      }, ipa));
    }
    if (pos) {
      parts.push(/*#__PURE__*/React.createElement("span", {
        key: "pos",
        "data-glossary-pos": true,
        className: "italic"
      }, bt(pos)));
    }
    if (tierLabel) {
      parts.push(/*#__PURE__*/React.createElement("span", {
        key: "tier",
        "data-glossary-tier-label": true
      }, tierLabel));
    }
    return /*#__PURE__*/React.createElement("p", {
      "data-glossary-details": true,
      className: onCard ? 'text-sm font-normal text-blue-50 text-center flex flex-wrap items-center justify-center gap-x-1.5 gap-y-0.5' : 'text-xs font-normal text-slate-600 text-start flex flex-wrap items-center justify-start gap-x-1.5 gap-y-0.5'
    }, parts.map(function (node, i) {
      return /*#__PURE__*/React.createElement(React.Fragment, {
        key: i
      }, i > 0 && /*#__PURE__*/React.createElement(React.Fragment, null, ' ', /*#__PURE__*/React.createElement("span", {
        "aria-hidden": "true"
      }, "·"), ' '), node);
    }));
  }
  function renderGlossaryPronunciationEditor(item, idx, compact) {
    if (!item) return null;
    var autoSyl = glossaryEnglishBase(generatedContent, item) ? glossarySyllables(item.term) : null;
    var customSyl = glossaryCustomSyllables(item);
    var activeSyl = customSyl || autoSyl;
    var hasCustom = glossaryHasCustomPronunciation(item);
    var syllableValue = customSyl ? customSyl.parts.join('·') : '';
    var syllablePlaceholder = autoSyl ? autoSyl.parts.join('·') : glossaryText('glossary.syllables_placeholder', 'e.g. pho·to·syn·the·sis');
    return /*#__PURE__*/React.createElement("details", {
      "data-glossary-pronunciation-editor": true,
      open: hasCustom || undefined,
      onKeyDown: function (e) {
        if (e.key !== 'Escape' || e.defaultPrevented || !e.currentTarget.open || e.isComposing || e.nativeEvent?.isComposing || e.keyCode === 229) return;
        e.preventDefault();
        e.stopPropagation();
        e.currentTarget.open = false;
        e.currentTarget.querySelector('summary')?.focus();
      },
      className: 'w-full rounded-lg border border-slate-300 bg-slate-50/80 text-start ' + (compact ? 'p-2.5' : 'p-2')
    }, /*#__PURE__*/React.createElement("summary", {
      className: "cursor-pointer select-none text-xs font-bold text-slate-700 hover:text-indigo-800"
    }, glossaryText('glossary.pronunciation_and_syllables', 'Pronunciation & syllables'), hasCustom && /*#__PURE__*/React.createElement("span", {
      "data-glossary-custom-badge": "true",
      className: "ms-1.5 rounded bg-emerald-100 px-1.5 py-0.5 text-xs font-bold text-emerald-900"
    }, glossaryText('glossary.custom_badge', 'Edited'))), /*#__PURE__*/React.createElement("div", {
      className: "mt-2 space-y-2"
    }, /*#__PURE__*/React.createElement("label", {
      className: "block"
    }, /*#__PURE__*/React.createElement("span", {
      className: "block text-xs font-bold text-slate-600 mb-0.5"
    }, glossaryText('glossary.syllables_edit_label', 'Syllables (separate with · or -)')), /*#__PURE__*/React.createElement("input", {
      type: "text",
      "data-glossary-edit-syllables": true,
      "aria-label": glossaryText('glossary.syllables_edit_aria', 'Syllables for {term}', {
        term: item.term || ''
      }),
      value: syllableValue,
      placeholder: syllablePlaceholder,
      onChange: function (e) {
        var parts = parseGlossarySyllableInput(e.target.value);
        if (!parts.length) {
          applyGlossaryPatch(item, idx, {
            syllables: undefined,
            stressedSyllable: undefined
          });
        } else {
          var patch = {
            syllables: parts
          };
          if (Number.isInteger(item.stressedSyllable) && item.stressedSyllable >= parts.length) patch.stressedSyllable = undefined;
          applyGlossaryPatch(item, idx, patch);
        }
      },
      className: "w-full rounded border border-slate-300 bg-white px-2 py-1.5 text-xs text-slate-800 focus:ring-2 focus:ring-indigo-500"
    })), activeSyl && activeSyl.parts.length > 0 && /*#__PURE__*/React.createElement("div", {
      role: "group",
      "data-glossary-stress-picker": true,
      "aria-label": glossaryText('glossary.stress_picker_aria', 'Select stressed syllable for {term}', {
        term: item.term || ''
      }),
      onKeyDown: function (e) {
        if (e.defaultPrevented || e.isComposing || e.nativeEvent?.isComposing || e.keyCode === 229 || e.altKey || e.ctrlKey || e.metaKey) return;
        if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(e.key)) return;
        var btns = Array.from(e.currentTarget.querySelectorAll('button:not([disabled])')).filter(function (b) {
          return !b.hidden && !b.closest('[hidden], [inert]');
        });
        var cur = btns.indexOf(e.target);
        if (cur < 0 || btns.length < 2) return;
        var rtl = false;
        try {
          rtl = getComputedStyle(e.currentTarget).direction === 'rtl';
        } catch (_) {
          rtl = false;
        }
        var nextIdx = cur;
        if (e.key === 'Home') nextIdx = 0;else if (e.key === 'End') nextIdx = btns.length - 1;else if (e.key === 'ArrowRight' && !rtl || e.key === 'ArrowLeft' && rtl) nextIdx = (cur + 1) % btns.length;else nextIdx = (cur - 1 + btns.length) % btns.length;
        e.preventDefault();
        e.stopPropagation();
        btns[nextIdx]?.focus();
      }
    }, /*#__PURE__*/React.createElement("span", {
      className: "block text-xs font-bold text-slate-600 mb-1"
    }, glossaryText('glossary.stressed_syllable_label', 'Stressed syllable (click to bold)')), /*#__PURE__*/React.createElement("div", {
      className: "flex flex-wrap gap-1"
    }, activeSyl.parts.map(function (part, si) {
      var isStressed = activeSyl.stress === si;
      return /*#__PURE__*/React.createElement("button", {
        key: si,
        type: "button",
        "data-glossary-stress-btn": si,
        "aria-pressed": isStressed,
        onClick: function () {
          var nextStress = isStressed ? -1 : si;
          if (!customSyl) applyGlossaryPatch(item, idx, {
            syllables: activeSyl.parts.slice(),
            stressedSyllable: nextStress
          });else handleGlossaryChange(idx, 'stressedSyllable', nextStress);
        },
        className: 'min-h-11 rounded-md border px-2.5 py-1 text-xs transition-colors focus-visible:ring-2 focus-visible:ring-indigo-600 ' + (isStressed ? 'border-emerald-700 bg-emerald-700 text-white font-black shadow-sm' : 'border-slate-300 bg-white text-slate-700 font-medium hover:border-emerald-400 hover:bg-emerald-50')
      }, part);
    }))), /*#__PURE__*/React.createElement("div", {
      className: "grid grid-cols-1 sm:grid-cols-2 gap-1.5"
    }, /*#__PURE__*/React.createElement("label", {
      className: "block"
    }, /*#__PURE__*/React.createElement("span", {
      className: "block text-xs font-bold text-slate-600 mb-0.5"
    }, glossaryText('glossary.phonetic_spelling', 'Pronunciation')), /*#__PURE__*/React.createElement("input", {
      type: "text",
      "data-glossary-edit-phonetic": true,
      "aria-label": glossaryText('glossary.phonetic_edit_aria', 'Pronunciation guide for {term}', {
        term: item.term || ''
      }),
      value: item.phoneticSpelling || '',
      placeholder: "foh-toh-SIN-thuh-sis",
      onChange: function (e) {
        handleGlossaryChange(idx, 'phoneticSpelling', e.target.value ? e.target.value : undefined);
      },
      className: "w-full rounded border border-slate-300 bg-white px-2 py-1.5 text-xs text-slate-800 focus:ring-2 focus:ring-indigo-500"
    })), /*#__PURE__*/React.createElement("label", {
      className: "block"
    }, /*#__PURE__*/React.createElement("span", {
      className: "block text-xs font-bold text-slate-600 mb-0.5"
    }, glossaryText('glossary.popups.ipa', 'IPA')), /*#__PURE__*/React.createElement("input", {
      type: "text",
      "data-glossary-edit-ipa": true,
      "aria-label": glossaryText('glossary.ipa_edit_aria', 'IPA pronunciation for {term}', {
        term: item.term || ''
      }),
      value: item.ipa || '',
      placeholder: "/ˌfoʊ.toʊˈsɪn.θə.sɪs/",
      onChange: function (e) {
        handleGlossaryChange(idx, 'ipa', e.target.value ? e.target.value : undefined);
      },
      className: "w-full rounded border border-slate-300 bg-white px-2 py-1.5 text-xs font-mono text-slate-800 focus:ring-2 focus:ring-indigo-500"
    }))), (!glossaryEnglishBase(generatedContent, item) || !!(item.transliteration && String(item.transliteration).trim())) && /*#__PURE__*/React.createElement("label", {
      className: "block"
    }, /*#__PURE__*/React.createElement("span", {
      className: "block text-xs font-bold text-slate-600 mb-0.5"
    }, glossaryText('glossary.transliteration_label', 'Transliteration')), /*#__PURE__*/React.createElement("input", {
      type: "text",
      "data-glossary-edit-transliteration": true,
      dir: "ltr",
      "aria-label": glossaryText('glossary.transliteration_edit_aria', 'Transliteration for {term}', {
        term: item.term || ''
      }),
      value: item.transliteration || '',
      placeholder: "sha-LOM",
      onChange: function (e) {
        handleGlossaryChange(idx, 'transliteration', e.target.value ? e.target.value : undefined);
      },
      className: "w-full rounded border border-slate-300 bg-white px-2 py-1.5 text-xs text-slate-800 focus:ring-2 focus:ring-indigo-500"
    })), hasCustom && /*#__PURE__*/React.createElement("button", {
      type: "button",
      "data-glossary-reset-pronunciation": true,
      onClick: function () {
        applyGlossaryPatch(item, idx, {
          syllables: undefined,
          stressedSyllable: undefined,
          phoneticSpelling: undefined,
          transliteration: undefined,
          ipa: undefined
        });
      },
      className: "min-h-11 inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2.5 py-1 text-xs font-bold text-slate-700 hover:bg-slate-100 focus-visible:ring-2 focus-visible:ring-indigo-600"
    }, glossaryText('glossary.reset_pronunciation', 'Reset to automatic'))));
  }
  var glossaryHasDictionaryEntries = (Array.isArray(generatedContent?.data) ? generatedContent.data : []).some(glossaryIsDictionaryEntry);
  var glossaryHasTransliterations = (Array.isArray(generatedContent?.data) ? generatedContent.data : []).some(function (item) {
    if (!item || typeof item !== 'object') return false;
    if (typeof item.transliteration === 'string' && item.transliteration.trim()) return true;
    if (item.translations && typeof item.translations === 'object') {
      return Object.values(item.translations).some(function (tr) {
        return !!glossaryTranslationTransliteration(tr);
      });
    }
    return false;
  });
  var glossaryHasVocalizedText = (Array.isArray(generatedContent?.data) ? generatedContent.data : []).some(glossaryItemHasVowelMarks);
  function updateGlossaryEntry(item, idx, change) {
    var update = props.onUpdateResource,
      origin = generatedContent;
    if (!isTeacherMode || typeof update !== 'function' || !origin || origin.id == null) return false;
    var key = getGlossaryEntryKey(item, idx);
    return update(origin.id, function (resource) {
      var rows = resource && Array.isArray(resource.data) ? resource.data : null;
      var at = rows ? rows.findIndex(function (row, i) {
        return row && getGlossaryEntryKey(row, i) === key;
      }) : -1;
      if (at < 0) return resource;
      var next = change({
        ...rows[at]
      });
      if (!next) return resource;
      var data = rows.slice();
      data[at] = next;
      return {
        ...resource,
        data: data
      };
    }, {
      instanceId: origin._artifactInstanceId || ''
    });
  }
  var [glossarySenseChoiceKey, setGlossarySenseChoiceKey] = React.useState(null);
  React.useEffect(function () {
    setGlossarySenseChoiceKey(null);
  }, [glossaryResourceKey]);
  function chooseGlossarySense(item, idx, sense, index, total) {
    var term = String(item.term || '').trim();
    var done = updateGlossaryEntry(item, idx, function (row) {
      var example = String(sense.example || '').trim();
      row.def = glossaryFillBlank(sense.def, term);
      row.pos = String(sense.pos || '');
      if (example) row.example = glossaryFillBlank(example, term);else delete row.example;
      row.dictSense = {
        ...(row.dictSense || {}),
        word: String(row.dictSense && row.dictSense.word || sense.word || term).toLowerCase(),
        index: index,
        total: total
      };
      row.defSource = 'dictionary';
      delete row.senseCheck;
      return row;
    });
    if (done === false) return;
    setGlossarySenseChoiceKey(null);
    setGlossaryUndoAnnouncement(glossaryText('glossary.meaning_chosen', 'Meaning updated for {term}.', {
      term: item.term || ''
    }));
  }
  var glossaryDefinitionFocusRef = React.useRef(null);
  React.useEffect(function () {
    var key = glossaryDefinitionFocusRef.current,
      list = glossaryWordListRef.current;
    if (!key || !isEditingGlossary || !list) return;
    var row = Array.prototype.find.call(list.querySelectorAll('tr[data-glossary-entry-key]'), function (node) {
      return node.getAttribute('data-glossary-entry-key') === key;
    });
    var field = row && row.querySelector('td[data-glossary-definition] textarea');
    glossaryDefinitionFocusRef.current = null;
    if (field) field.focus();
  });
  function openGlossaryDefinitionEdit(entryKey) {
    glossaryDefinitionFocusRef.current = entryKey;
    if (!isEditingGlossary && typeof handleToggleIsEditingGlossary === 'function') handleToggleIsEditingGlossary();
  }
  // A teacher edit of dictionary text keeps its credit: 'dictionary' becomes 'dictionary-edited'.
  var glossaryDictEditsRef = React.useRef([]);
  function changeGlossaryDefinition(index, value, item) {
    handleGlossaryChange(index, 'def', value);
    if (item && item.defSource === 'dictionary') glossaryDictEditsRef.current.push({
      item: item,
      index: index
    });
  }
  React.useEffect(function () {
    var pending = glossaryDictEditsRef.current;
    if (!pending.length) return;
    glossaryDictEditsRef.current = [];
    pending.forEach(function (edit) {
      updateGlossaryEntry(edit.item, edit.index, function (row) {
        return row.defSource === 'dictionary' ? {
          ...row,
          defSource: 'dictionary-edited'
        } : null;
      });
    });
  });
  function renderGlossaryEntryDictActions(item, idx, entryKey) {
    if (!isTeacherMode || !item) return null;
    var pill = 'min-h-11 inline-flex items-center justify-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold transition-colors motion-reduce:transition-none focus-visible:ring-2 focus-visible:ring-indigo-600 ';
    var term = String(item.term || '').trim();
    if (!isEditingGlossary && term && !String(item.def || '').trim() && typeof handleToggleIsEditingGlossary === 'function') {
      return /*#__PURE__*/React.createElement("button", {
        type: "button",
        "data-glossary-add-definition": entryKey,
        onClick: () => openGlossaryDefinitionEdit(entryKey),
        className: pill + 'border-indigo-300 bg-indigo-50 text-indigo-900 hover:bg-indigo-100'
      }, /*#__PURE__*/React.createElement(Pencil, {
        size: 14,
        "aria-hidden": "true"
      }), glossaryText('glossary.add_definition', 'Add a definition'));
    }
    if (item.senseCheck !== true || !glossaryEnglishBase(generatedContent, item) || typeof props.onUpdateResource !== 'function') return null;
    var open = glossarySenseChoiceKey === entryKey;
    var word = String(item.dictSense && item.dictSense.word || glossarySingleWord(item.term) || term).toLowerCase();
    var all = open ? glossaryVocabSenses(item) : [];
    // The loader route has no checked marks: its meanings are all offered, under a "not checked" note.
    var unchecked = !!(item.dictSense && item.dictSense.list === 'loader');
    var choices = all.map(function (sense, index) {
      return {
        sense: sense,
        index: index
      };
    }).filter(function (c) {
      return c.sense && (unchecked || c.sense.checked);
    }).slice(0, 6);
    var loading = open && !choices.length && glossaryDictWarmRef.current.bankPending === true;
    var panelId = 'glossary-sense-choices-' + String(idx);
    return /*#__PURE__*/React.createElement("div", {
      "data-glossary-check-meaning-group": true,
      className: "flex w-full flex-col items-center gap-2"
    }, /*#__PURE__*/React.createElement("button", {
      type: "button",
      "data-glossary-check-meaning": entryKey,
      "aria-expanded": open,
      "aria-controls": open ? panelId : undefined,
      onClick: () => {
        if (!open) warmGlossaryDictionary(word ? [word] : [], true);
        setGlossarySenseChoiceKey(open ? null : entryKey);
      },
      className: pill + 'border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100'
    }, /*#__PURE__*/React.createElement(AlertCircle, {
      size: 14,
      "aria-hidden": "true"
    }), glossaryText('glossary.check_meaning', 'Check meaning')), open && /*#__PURE__*/React.createElement("div", {
      id: panelId,
      role: "group",
      "aria-label": glossaryText('glossary.choose_meaning_aria', 'Choose the meaning of {term}', {
        term: term
      }),
      "data-glossary-sense-choices": true,
      className: "w-full rounded-lg border border-amber-200 bg-white p-2 text-start"
    }, choices.length ? /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("p", {
      className: "mb-2 text-xs text-slate-700"
    }, glossaryText('glossary.choose_meaning_help', 'Choose the meaning this lesson uses.'), unchecked && /*#__PURE__*/React.createElement(React.Fragment, null, " ", /*#__PURE__*/React.createElement("span", {
      "data-glossary-senses-unchecked": true
    }, glossaryText('source_view.check_none', 'Not checked yet.')))), /*#__PURE__*/React.createElement("div", {
      className: "flex flex-col gap-1.5"
    }, choices.map(function (c) {
      return /*#__PURE__*/React.createElement("button", {
        key: c.index,
        type: "button",
        "data-glossary-sense-choice": c.index,
        onClick: () => chooseGlossarySense(item, idx, c.sense, c.index, all.length),
        className: "min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-start text-sm text-slate-800 hover:border-indigo-300 hover:bg-indigo-50 focus-visible:ring-2 focus-visible:ring-indigo-600"
      }, c.sense.pos && /*#__PURE__*/React.createElement("span", {
        className: "me-1 font-semibold italic text-slate-700"
      }, c.sense.pos), bt(glossaryFillBlank(c.sense.def, term)));
    }))) : /*#__PURE__*/React.createElement("p", {
      role: "status",
      className: "text-xs text-slate-700"
    }, loading ? glossaryText('glossary.dictionary_loading', 'Loading the dictionary…') : glossaryText('glossary.dictionary_no_meanings', 'The dictionary has no checked meanings for this word. You can edit the definition instead.'))));
  }
  // "Add a language": an empty, hand-typed column. Typed cells are ordinary translations.
  var [glossaryNewLanguage, setGlossaryNewLanguage] = React.useState('');
  function normalizeGlossaryLanguage(value) {
    var cleaned = String(value || '').replace(/[\u0000-\u001f\u007f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 40);
    var normalize = window.AlloModules?.TextPipelineHelpers?.normalizeLanguageName;
    try {
      return (typeof normalize === 'function' ? String(normalize(cleaned) || '') : cleaned).trim();
    } catch (_) {
      return cleaned;
    }
  }
  function glossarySameLanguage(a, b) {
    var x = String(a || '').trim().toLowerCase(),
      y = String(b || '').trim().toLowerCase();
    if (!x || !y) return false;
    var tagA = glossaryLanguageInfo(a).tag.toLowerCase(),
      tagB = glossaryLanguageInfo(b).tag.toLowerCase();
    return x === y || !!tagA && tagA === tagB;
  }
  function glossaryLanguageHasText(lang) {
    return (Array.isArray(generatedContent?.data) ? generatedContent.data : []).some(function (item) {
      return !!String(glossaryTranslationText(item && item.translations && item.translations[lang]) || '').trim();
    });
  }
  function addGlossaryLanguage() {
    var lang = normalizeGlossaryLanguage(glossaryNewLanguage),
      origin = generatedContent,
      update = props.onUpdateResource;
    if (!lang || !isTeacherMode || typeof update !== 'function' || !origin || origin.id == null) return;
    if (glossarySameLanguage(lang, glossaryBaseLanguage) || displayLanguages.some(function (existing) {
      return glossarySameLanguage(existing, lang);
    })) {
      setGlossaryUndoAnnouncement(glossaryText('glossary.language_column_exists', 'This glossary already has a {lang} column.', {
        lang: glossaryLanguageLabel(lang)
      }));
      return;
    }
    var ok = update(origin.id, function (resource) {
      var current = Array.isArray(resource && resource.addedLanguages) ? resource.addedLanguages.filter(function (v) {
        return typeof v === 'string' && v.trim();
      }) : [];
      return current.indexOf(lang) >= 0 ? resource : {
        ...resource,
        addedLanguages: current.concat([lang])
      };
    }, {
      instanceId: origin._artifactInstanceId || ''
    });
    if (ok === false) return;
    setGlossaryNewLanguage('');
    setGlossaryUndoAnnouncement(glossaryText('glossary.language_column_added', 'Added a {lang} column. Type each word and its meaning in the new cells.', {
      lang: glossaryLanguageLabel(lang)
    }));
  }
  function removeGlossaryLanguage(lang) {
    var origin = generatedContent,
      update = props.onUpdateResource;
    if (!isTeacherMode || typeof update !== 'function' || !origin || origin.id == null || glossaryLanguageHasText(lang)) return;
    var ok = update(origin.id, function (resource) {
      var rows = Array.isArray(resource && resource.data) ? resource.data : [];
      if (rows.some(function (item) {
        return !!String(glossaryTranslationText(item && item.translations && item.translations[lang]) || '').trim();
      })) return resource;
      var next = {
        ...resource,
        addedLanguages: (Array.isArray(resource.addedLanguages) ? resource.addedLanguages : []).filter(function (v) {
          return v !== lang;
        })
      };
      if (!next.addedLanguages.length) delete next.addedLanguages;
      next.data = rows.map(function (item) {
        if (!item || !item.translations || typeof item.translations !== 'object' || !Object.prototype.hasOwnProperty.call(item.translations, lang)) return item;
        var translations = {
          ...item.translations
        };
        delete translations[lang];
        var row = {
          ...item,
          translations: translations
        };
        if (!Object.keys(translations).length) delete row.translations;
        return row;
      });
      return next;
    }, {
      instanceId: origin._artifactInstanceId || ''
    });
    if (ok !== false) setGlossaryUndoAnnouncement(glossaryText('glossary.language_column_removed', 'Removed the {lang} column.', {
      lang: glossaryLanguageLabel(lang)
    }));
  }
  function renderGlossaryRemoveLanguage(lang) {
    if (!isEditingGlossary || glossaryAddedLanguages.indexOf(lang) < 0 || glossaryLanguageHasText(lang) || typeof props.onUpdateResource !== 'function') return null;
    var label = glossaryText('glossary.remove_language_column_aria', 'Remove the empty {lang} column', {
      lang: glossaryLanguageLabel(lang)
    });
    return /*#__PURE__*/React.createElement("span", {
      key: lang,
      "data-glossary-language-pill": "true",
      className: "inline-flex min-h-11 items-center gap-1 rounded-full border border-indigo-200 bg-white ps-3 text-xs font-bold text-indigo-800"
    }, /*#__PURE__*/React.createElement("span", glossaryLanguageAttrs(lang), glossaryLanguageLabel(lang)), /*#__PURE__*/React.createElement("button", {
      type: "button",
      "data-glossary-remove-language": lang,
      "aria-label": label,
      title: label,
      onClick: () => removeGlossaryLanguage(lang),
      className: "min-h-11 min-w-11 inline-flex items-center justify-center rounded-full bg-transparent text-slate-600 hover:bg-red-50 hover:text-red-800 focus-visible:ring-2 focus-visible:ring-indigo-600"
    }, /*#__PURE__*/React.createElement(X, {
      size: 14,
      "aria-hidden": "true"
    })));
  }
  function renderGlossaryAddLanguage() {
    if (!isTeacherMode || !isEditingGlossary || typeof props.onUpdateResource !== 'function') return null;
    var suggestions = (Array.isArray(selectedLanguages) ? selectedLanguages : []).filter(function (lang) {
      return typeof lang === 'string' && lang.trim() && !glossarySameLanguage(lang, glossaryBaseLanguage) && !displayLanguages.some(function (existing) {
        return glossarySameLanguage(existing, lang);
      });
    });
    var placeholder = t('universal.language_placeholder');
    if (!placeholder || placeholder === 'universal.language_placeholder') placeholder = 'Add a language (e.g., Spanish)';
    return /*#__PURE__*/React.createElement("div", {
      "data-glossary-add-language": true,
      className: "flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 print:hidden"
    }, /*#__PURE__*/React.createElement("input", {
      type: "text",
      value: glossaryNewLanguage,
      onChange: e => setGlossaryNewLanguage(e.target.value),
      onKeyDown: e => {
        if (e.isComposing || e.nativeEvent?.isComposing || e.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey) return;
        if (e.key === 'Enter') {
          e.preventDefault();
          addGlossaryLanguage();
        }
      },
      list: suggestions.length ? 'glossary-language-suggestions' : undefined,
      maxLength: 40,
      placeholder: placeholder,
      "aria-label": placeholder,
      className: "min-h-11 min-w-0 flex-[1_1_12rem] rounded-lg border border-slate-400 bg-white px-3 text-sm text-slate-800 focus-visible:ring-2 focus-visible:ring-indigo-600"
    }), suggestions.length > 0 && /*#__PURE__*/React.createElement("datalist", {
      id: "glossary-language-suggestions"
    }, suggestions.map(lang => /*#__PURE__*/React.createElement("option", {
      key: lang,
      value: lang
    }))), /*#__PURE__*/React.createElement("button", {
      type: "button",
      "data-glossary-add-language-submit": true,
      onClick: addGlossaryLanguage,
      disabled: !normalizeGlossaryLanguage(glossaryNewLanguage),
      className: "min-h-11 inline-flex items-center justify-center gap-1.5 rounded-lg border border-indigo-300 bg-white px-3 py-2 text-sm font-bold text-indigo-800 hover:bg-indigo-50 disabled:opacity-60 disabled:cursor-not-allowed focus-visible:ring-2 focus-visible:ring-indigo-600"
    }, /*#__PURE__*/React.createElement(Plus, {
      size: 14,
      "aria-hidden": "true"
    }), glossaryText('common.add', 'Add')), glossaryAddedLanguages.map(renderGlossaryRemoveLanguage));
  }
  var GLOSSARY_LESSON_ORDER = ['lesson', 'lesson-order', 'lesson_order', 'original', 'default', 'none'];
  function glossaryReorderBlocked() {
    var sort = props.glossarySort;
    var data = Array.isArray(generatedContent?.data) ? generatedContent.data : [];
    return !!String(glossarySearchTerm || '').trim() || !!glossaryFilter && glossaryFilter !== 'all' || !(sort == null || sort === '' || GLOSSARY_LESSON_ORDER.indexOf(String(sort)) >= 0) || !Array.isArray(filteredGlossaryData) || filteredGlossaryData.length !== data.length;
  }
  function moveGlossaryRow(item, idx, delta) {
    var move = props.handleMoveGlossaryItem;
    var total = Array.isArray(generatedContent?.data) ? generatedContent.data.length : 0;
    var to = idx + delta;
    if (!canEditGlossary || typeof move !== 'function' || glossaryReorderBlocked() || to < 0 || to >= total) return;
    if (move(idx, delta) === false) return;
    glossaryMoveFocusRef.current = {
      entryKey: getGlossaryEntryKey({
        ...item,
        _originalIdx: to
      }, to),
      which: delta < 0 ? 'up' : 'down',
      tries: 0
    };
    setGlossaryUndoAnnouncement(glossaryText('glossary.moved_to_position', '{term} moved to position {n} of {total}.', {
      term: item.term || '',
      n: to + 1,
      total: total
    }));
  }
  function renderGlossaryMoveButton(item, idx, delta) {
    var total = Array.isArray(generatedContent?.data) ? generatedContent.data.length : 0;
    var blocked = glossaryReorderBlocked();
    var unavailable = blocked || idx + delta < 0 || idx + delta >= total;
    var label = delta < 0 ? glossaryText('glossary.move_up_aria', 'Move {term} up', {
      term: item.term || ''
    }) : glossaryText('glossary.move_down_aria', 'Move {term} down', {
      term: item.term || ''
    });
    return /*#__PURE__*/React.createElement("button", {
      type: "button",
      key: delta < 0 ? 'up' : 'down',
      "data-glossary-icon-btn": "true",
      "data-glossary-move": delta < 0 ? 'up' : 'down',
      "aria-label": label,
      title: label,
      "aria-disabled": unavailable ? 'true' : undefined,
      "aria-describedby": blocked ? 'glossary-reorder-help' : undefined,
      onClick: () => {
        if (!unavailable) moveGlossaryRow(item, idx, delta);
      },
      className: 'min-h-11 min-w-11 inline-flex items-center justify-center rounded-full text-slate-600 transition-colors motion-reduce:transition-none focus-visible:ring-2 focus-visible:ring-indigo-600 ' + (unavailable ? 'opacity-50 cursor-not-allowed' : 'hover:text-indigo-700 hover:bg-indigo-50')
    }, /*#__PURE__*/React.createElement(ArrowDown, {
      size: 14,
      "aria-hidden": "true",
      className: delta < 0 ? 'rotate-180' : ''
    }));
  }
  function getGlossaryEntryKey(item, idx) {
    if (item && item.entryId != null && String(item.entryId).trim()) return 'entry:' + String(item.entryId);
    if (item && item.glossaryEntryId != null && String(item.glossaryEntryId).trim()) return 'entry:' + String(item.glossaryEntryId);
    if (item && item.id != null && String(item.id).trim()) return 'id:' + String(item.id);
    return 'index:' + String(item && item._originalIdx != null ? item._originalIdx : idx);
  }
  function quizHeadword(item) {
    if (flashcardMode === 'language' && flashcardLang) {
      var translation = glossaryTranslationText(item?.translations?.[flashcardLang]);
      var colon = translation.search(/[:：]/);
      if (colon > 0) return translation.slice(0, colon).trim().toLowerCase();
    }
    return String(item?.term || item?.word || '').trim().toLowerCase();
  }
  function renderFlashcardContext() {
    var item = currentFlashcardItem;
    if (!item || !flashcardDeck.some(other => other && other !== item && quizHeadword(item) === quizHeadword(other))) return null;
    var sentence = flashcardSentence(item);
    if (!sentence) return null;
    return renderGlossaryExampleSentence({
      ...item,
      example: sentence
    }, flashcardIndex, currentFlashcardKey, 'mb-3 w-full rounded-xl bg-black/20 p-3 text-sm leading-relaxed text-white break-words', 'text-xs font-bold text-white', {
      onCard: true
    });
  }
  function getFlashcardReviewKey(item, idx) {
    return glossaryEvidenceKey(item, idx);
  }
  // A response belongs to a meaning and (for a language deck) a specific translation.
  // Reordering rows must not move the result. Editing the definition starts a new check.
  function glossaryEvidenceKey(item, idx) {
    var base = getGlossaryEntryKey(item, idx);
    var fp = glossaryTranslationFingerprint(item);
    return base.indexOf('index:') === 0 ? fp : base + ':' + fp;
  }
  function glossaryCheckTarget(item, language) {
    if (!language) return 'definition';
    var translation = item && item.translations && item.translations[language];
    if (!translation) return '';
    return glossaryTranslationFingerprint({
      term: language,
      def: JSON.stringify(translation)
    });
  }
  var reviewLanguage = flashcardMode === 'language' && flashcardLang ? String(flashcardLang) : '';
  function reviewForGlossary(record) {
    if (!record || typeof record !== 'object') return null;
    var copies = Array.isArray(record.copies) ? record.copies : [];
    if (!glossaryInstance) return copies.length || duplicateGlossary ? null : record;
    if (record.instanceId === glossaryInstance) return record;
    if (!record.instanceId && !copies.length && !duplicateGlossary) return record;
    return copies.find(copy => copy?.instanceId === glossaryInstance) || null;
  }
  var storedReview = props.studentResponses?.[generatedContent?.id]?.glossaryMastery;
  var reviewResource = reviewForGlossary(storedReview);
  var reviewEntries = Array.isArray(reviewResource?.entries) ? reviewResource.entries : [];
  var reviewEvidence = new Map(reviewEntries.filter(row => row && typeof row.key === 'string').map(row => [row.key, row]));
  function flashcardCheckFor(item, idx) {
    var row = reviewEvidence.get(glossaryEvidenceKey(item, idx));
    if (!Array.isArray(row?.cards)) return null;
    var target = glossaryCheckTarget(item, reviewLanguage);
    return row.cards.find(card => card && card.language === reviewLanguage && card.target === target && typeof card.correct === 'boolean' && typeof card.firstCorrect === 'boolean') || null;
  }
  var currentFlashcardItem = flashcardDeck[flashcardIndex] || null;
  var currentFlashcardOrigin = glossaryWordOrigin(currentFlashcardItem, glossaryFieldLanguage(generatedContent, currentFlashcardItem, 'definition'));
  // Quiz distractors may come from entries with different definition languages.
  // Match their actual answer text, never a term (the same word can occur twice).
  function flashcardOptionLanguageAttrs(option) {
    var languages = new Set();
    flashcardDeck.forEach(function (item) {
      var translated = flashcardMode === 'language' && flashcardLang;
      var text = translated ? glossaryTranslationText(item.translations?.[flashcardLang]) : item.def;
      if (translated && text.search(/[:：]/) >= 0) text = text.substring(text.search(/[:：]/) + 1).trim();
      if (text && text === option) languages.add(glossaryLanguageInfo(translated ? flashcardLang : glossaryFieldLanguage(generatedContent, item, 'definition')).tag);
    });
    return glossaryLanguageAttrs(languages.size === 1 ? Array.from(languages)[0] : '');
  }
  var currentFlashcardKey = currentFlashcardItem ? getFlashcardReviewKey(currentFlashcardItem, flashcardIndex) : '';
  var flashcardTransitionKey = String(flashcardMode || 'deck') + '-' + currentFlashcardKey;
  React.useLayoutEffect(function () {
    setCardNarrationMessage('');
    if (isInteractiveFlashcards) return stopCardNarration;
  }, [glossaryResourceKey, isInteractiveFlashcards, currentFlashcardKey, flashcardMode, flashcardLang, isFlashcardFlipped, isFlashcardQuizMode]);
  var lastCheck = currentFlashcardItem ? flashcardCheckFor(currentFlashcardItem, flashcardIndex) : null;
  var needsQuizReview = new Set();
  if (!isFlashcardQuizMode) flashcardDeck.forEach(function (item, idx) {
    if (flashcardCheckFor(item, idx)?.correct === false) needsQuizReview.add(getFlashcardReviewKey(item, idx));
  });
  function cardStatus(key) {
    return needsQuizReview.has(key) ? 'learning' : flashcardReviewState[key];
  }
  var currentFlashcardConfidence = currentFlashcardKey ? cardStatus(currentFlashcardKey) : '';
  var reviewKeys = flashcardDeck.map(function (item, idx) {
    return getFlashcardReviewKey(item, idx);
  });
  var knownCount = reviewKeys.filter(function (key) {
    return cardStatus(key) === 'known';
  }).length;
  var learningCount = reviewKeys.filter(function (key) {
    return cardStatus(key) === 'learning';
  }).length;
  var activeRoundKeyList = flashcardRoundKeys || reviewKeys;
  var orderedRoundKeys = Array.isArray(flashcardShuffledKeys) ? flashcardShuffledKeys.filter(function (k) {
    return activeRoundKeyList.includes(k);
  }).concat(activeRoundKeyList.filter(function (k) {
    return !flashcardShuffledKeys.includes(k);
  })) : activeRoundKeyList;
  var flashcardRoundIndices = orderedRoundKeys.map(function (k) {
    return reviewKeys.indexOf(k);
  }).filter(function (index) {
    return index >= 0;
  });
  var flashcardRoundPosition = flashcardRoundIndices.indexOf(flashcardIndex);
  var flashcardRoundLast = flashcardRoundPosition >= flashcardRoundIndices.length - 1;
  function shuffleFlashcardKeyList(keys) {
    var copy = Array.isArray(keys) ? keys.slice() : [];
    for (var i = copy.length - 1; i > 0; i -= 1) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    if (copy.length > 1 && copy.every(function (k, idx) {
      return k === keys[idx];
    })) {
      copy.push(copy.shift());
    }
    return copy;
  }
  function toggleFlashcardShuffle() {
    flashcardNavigationRef.current += 1;
    clearTimeout(flashcardMoveTimerRef.current);
    stopGlossarySavedAudio(true);
    setQuizSelectedOption(null);
    setFlashcardFeedback(null);
    setIsFlashcardFlipped(false);
    var baseKeys = flashcardRoundKeys || reviewKeys;
    if (flashcardShuffledKeys) {
      setFlashcardShuffledKeys(null);
      var unshuffledIdx = reviewKeys.indexOf(baseKeys[0]);
      if (unshuffledIdx >= 0 && typeof setFlashcardIndex === 'function') setFlashcardIndex(unshuffledIdx);
    } else {
      var nextOrder = shuffleFlashcardKeyList(baseKeys);
      setFlashcardShuffledKeys(nextOrder);
      var shuffledIdx = reviewKeys.indexOf(nextOrder[0]);
      if (shuffledIdx >= 0 && typeof setFlashcardIndex === 'function') setFlashcardIndex(shuffledIdx);
    }
  }
  function flashcardText(key, fallback) {
    var value = t(key);
    return typeof value === 'string' && value.trim() && value !== key ? value : fallback;
  }
  function glossaryText(key, fallback, params) {
    var text = flashcardText(key, fallback);
    Object.keys(params || {}).forEach(function (name) {
      text = String(text).split('{' + name + '}').join(String(params[name] == null ? '' : params[name]));
    });
    return text;
  }
  function glossaryDefinitionLabel(item) {
    var language = item ? glossaryFieldLanguage(generatedContent, item, 'definition') : '';
    if (!item) {
      var rawGlossaryEntries = Array.isArray(generatedContent?.data) ? generatedContent.data : Array.isArray(generatedContent?.data?.terms) ? generatedContent.data.terms : [];
      var entries = Array.isArray(filteredGlossaryData) && filteredGlossaryData.length ? filteredGlossaryData : rawGlossaryEntries;
      var languages = new Map();
      entries.forEach(function (entry) {
        var name = glossaryFieldLanguage(generatedContent, entry, 'definition');
        languages.set(glossaryLanguageInfo(name).tag || name, name);
      });
      language = languages.size === 1 ? Array.from(languages.values())[0] : entries.length ? '' : glossaryFieldLanguage(generatedContent, null, 'definition');
    }
    if (glossaryLanguageInfo(language).tag === 'en') return glossaryText('glossary.table_def', 'Definition (English)');
    var label = glossaryText('flashcards.back_label_def', 'Definition');
    return language ? label + ' (' + glossaryLanguageLabel(language) + ')' : label;
  }
  function glossaryHasDifferentDefinitionLanguage(item) {
    var term = glossaryFieldLanguage(generatedContent, item, 'term');
    var definition = glossaryFieldLanguage(generatedContent, item, 'definition');
    // Named aliases and canonical tags describe the same language. Keep a
    // useful cue for distinct saved scripts, regions, or custom names.
    var identity = function (value) {
      return glossaryLanguageInfo(value).tag || value.toLocaleLowerCase();
    };
    return identity(term) !== identity(definition);
  }
  // Optional source quote from generation; rendered as React text (escaped).
  function renderGlossaryContextSentence(item, className, labelClassName, language = glossaryFieldLanguage(generatedContent, item, 'definition'), options) {
    var opts = options || {};
    var original = Number.isInteger(item?._originalIdx) ? generatedContent?.data?.[item._originalIdx] : item;
    var sentence = glossarySourceContexts.get(original)?.get(glossarySourceLanguageKey(language));
    if (!sentence) return null;
    var rawLabel = glossaryText('glossary.context_sentence_label', 'In the text:');
    var displayLabel = opts.eyebrow ? String(rawLabel || '').replace(/[:：]\s*$/, '') : rawLabel;
    return /*#__PURE__*/React.createElement("p", {
      "data-glossary-context-sentence": true,
      hidden: !showGlossaryContext,
      dir: "auto",
      className: className
    }, /*#__PURE__*/React.createElement("span", {
      "data-glossary-section-label": opts.eyebrow ? 'true' : undefined,
      className: 'block mb-1 ' + (labelClassName || '')
    }, displayLabel), " ", /*#__PURE__*/React.createElement("q", _extends({
      className: "block text-start"
    }, glossaryLanguageAttrs(language)), bt(mv(sentence), language)));
  }
  function glossaryLocalizedMapValue(map, language) {
    if (!map || typeof map !== 'object' || Array.isArray(map) || !language) return undefined;
    if (Object.prototype.hasOwnProperty.call(map, language)) {
      var direct = map[language];
      if (typeof direct === 'string' ? direct.trim() : Array.isArray(direct) ? direct.length > 0 : direct != null) return direct;
    }
    var targetTag = glossaryLanguageInfo(language).tag.toLowerCase() || String(language).trim().toLowerCase();
    var keys = Object.keys(map);
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      var v = map[k];
      if (typeof v === 'string' ? !v.trim() : Array.isArray(v) ? v.length === 0 : v == null) continue;
      var kTag = glossaryLanguageInfo(k).tag.toLowerCase() || String(k).trim().toLowerCase();
      if (kTag && kTag === targetTag) return v;
    }
    return undefined;
  }
  function glossaryTranslatedTermHead(raw) {
    var text = String(raw || '').trim();
    if (!text) return '';
    var match = text.match(/^([^:：\n]{1,120})\s*[:：]/);
    return match ? match[1].trim() : '';
  }
  var GLOSSARY_EXAMPLE_LABELS = {
    English: 'Example sentence',
    Spanish: 'Oración de ejemplo',
    French: 'Phrase d’exemple',
    German: 'Beispielsatz',
    Italian: 'Frase di esempio',
    Portuguese: 'Frase de exemplo',
    Dutch: 'Voorbeeldzin',
    Russian: 'Пример предложения',
    Polish: 'Przykładowe zdanie',
    Ukrainian: 'Приклад речення',
    Arabic: 'جملة مثال',
    Hebrew: 'משפט לדוגמה',
    Hindi: 'उदाहरण वाक्य',
    Chinese: '例句',
    Japanese: '例文',
    Korean: '예문',
    Vietnamese: 'Câu ví dụ',
    Turkish: 'Örnek cümle',
    Swahili: 'Sentensi ya mfano',
    Somali: 'Tusaale jumlad',
    Tagalog: 'Halimbawang pangungusap'
  };
  var GLOSSARY_ORIGIN_LANG_LOCALIZED = {
    Spanish: {
      Latin: 'latín',
      Greek: 'griego',
      'Old English': 'inglés antiguo',
      French: 'francés',
      'Old French': 'francés antiguo',
      Germanic: 'germánico',
      'Proto-Germanic': 'protogermánico',
      Sanskrit: 'sánscrito',
      Arabic: 'árabe',
      Hebrew: 'hebreo',
      Norse: 'nórdico',
      'Old Norse': 'nórdico antiguo'
    },
    French: {
      Latin: 'latin',
      Greek: 'grec',
      'Old English': 'vieil anglais',
      French: 'français',
      'Old French': 'ancien français',
      Germanic: 'germanique',
      'Proto-Germanic': 'proto-germanique',
      Sanskrit: 'sanskrit',
      Arabic: 'arabe',
      Hebrew: 'hébreu',
      Norse: 'norrois',
      'Old Norse': 'vieux norrois'
    },
    German: {
      Latin: 'lateinisch',
      Greek: 'griechisch',
      'Old English': 'altenglisch',
      French: 'französisch',
      'Old French': 'altfranzösisch',
      Germanic: 'germanisch',
      'Proto-Germanic': 'urgermanisch',
      Sanskrit: 'sanskrit',
      Arabic: 'arabisch',
      Hebrew: 'hebräisch',
      Norse: 'nordisch',
      'Old Norse': 'altnordisch'
    },
    Italian: {
      Latin: 'latino',
      Greek: 'greco',
      'Old English': 'inglese antico',
      French: 'francese',
      'Old French': 'francese antico',
      Germanic: 'germanico',
      'Proto-Germanic': 'protogermanico',
      Sanskrit: 'sanscrito',
      Arabic: 'arabo',
      Hebrew: 'ebraico',
      Norse: 'norreno',
      'Old Norse': 'norreno antico'
    },
    Portuguese: {
      Latin: 'latim',
      Greek: 'grego',
      'Old English': 'inglês antigo',
      French: 'francês',
      'Old French': 'francês antigo',
      Germanic: 'germânico',
      'Proto-Germanic': 'protogermânico',
      Sanskrit: 'sânscrito',
      Arabic: 'árabe',
      Hebrew: 'hebraico',
      Norse: 'nórdico',
      'Old Norse': 'nórdico antigo'
    },
    Dutch: {
      Latin: 'Latijn',
      Greek: 'Grieks',
      'Old English': 'Oudengels',
      French: 'Frans',
      'Old French': 'Oudfrans',
      Germanic: 'Germaans',
      'Proto-Germanic': 'Proto-Germaans',
      Sanskrit: 'Sanskriet',
      Arabic: 'Arabisch',
      Hebrew: 'Hebreeuws',
      Norse: 'Noors',
      'Old Norse': 'Oudnoors'
    },
    Russian: {
      Latin: 'латинский',
      Greek: 'греческий',
      'Old English': 'древнеанглийский',
      French: 'французский',
      'Old French': 'старофранцузский',
      Germanic: 'германский',
      'Proto-Germanic': 'прагерманский',
      Sanskrit: 'санскрит',
      Arabic: 'арабский',
      Hebrew: 'иврит',
      Norse: 'норвежский',
      'Old Norse': 'древнескандинавский'
    },
    Polish: {
      Latin: 'łaciński',
      Greek: 'grecki',
      'Old English': 'staroangielski',
      French: 'francuski',
      'Old French': 'starofrancuski',
      Germanic: 'germański',
      'Proto-Germanic': 'pragermański',
      Sanskrit: 'sanskryt',
      Arabic: 'arabski',
      Hebrew: 'hebrajski',
      Norse: 'nordycki',
      'Old Norse': 'staronordycki'
    },
    Ukrainian: {
      Latin: 'латинська',
      Greek: 'грецька',
      'Old English': 'давньоанглийська',
      French: 'французька',
      'Old French': 'старофранцузька',
      Germanic: 'германська',
      'Proto-Germanic': 'прагерманська',
      Sanskrit: 'санскрит',
      Arabic: 'арабська',
      Hebrew: 'іврит'
    },
    Arabic: {
      Latin: 'اللاتينية',
      Greek: 'اليونانية',
      'Old English': 'الإنجليزية القديمة',
      French: 'الفرنسية',
      'Old French': 'الفرنسية القديمة',
      Germanic: 'الجرمانية',
      Sanskrit: 'السنسكريتية',
      Arabic: 'العربية',
      Hebrew: 'العبرية',
      Norse: 'الإسكندنافية'
    },
    Hebrew: {
      Latin: 'לטינית',
      Greek: 'יוונית',
      'Old English': 'אנגלית עתיקה',
      French: 'צרפתית',
      'Old French': 'צרפתית עתיקה',
      Germanic: 'גרמאנית',
      Sanskrit: 'סנסקריט',
      Arabic: 'ערבית',
      Hebrew: 'עברית',
      Norse: 'נורדית'
    },
    Hindi: {
      Latin: 'लैटिन',
      Greek: 'ग्रीक',
      'Old English': 'पुरानी अंग्रेज़ी',
      French: 'फ्रेंच',
      Germanic: 'जर्मेनिक',
      Sanskrit: 'संस्कृत',
      Arabic: 'अरबी',
      Hebrew: 'हिब्रू',
      Norse: 'नॉर्स'
    },
    Chinese: {
      Latin: '拉丁语',
      Greek: '希腊语',
      'Old English': '古英语',
      French: '法语',
      'Old French': '古法语',
      Germanic: '日耳曼语',
      'Proto-Germanic': '原始日耳曼语',
      Sanskrit: '梵语',
      Arabic: '阿拉伯语',
      Hebrew: '希伯来语',
      Norse: '北欧语',
      'Old Norse': '古诺尔斯语'
    },
    Japanese: {
      Latin: 'ラテン語',
      Greek: 'ギリシャ語',
      'Old English': '古英語',
      French: 'フランス語',
      'Old French': '古フランス語',
      Germanic: 'ゲルマン語',
      Sanskrit: 'サンスクリット語',
      Arabic: 'アラビア語',
      Hebrew: 'ヘブライ語',
      Norse: 'ノルド語',
      'Old Norse': '古ノルド語'
    },
    Korean: {
      Latin: '라틴어',
      Greek: '그리스어',
      'Old English': '고대 영어',
      French: '프랑스어',
      'Old French': '고대 프랑스어',
      Germanic: '게르만어',
      Sanskrit: '산스크리트어',
      Arabic: '아랍어',
      Hebrew: '히브리어',
      Norse: '노르드어',
      'Old Norse': '고대 노르드어'
    },
    Vietnamese: {
      Latin: 'tiếng La-tinh',
      Greek: 'tiếng Hy Lạp',
      'Old English': 'tiếng Anh cổ',
      French: 'tiếng Pháp',
      'Old French': 'tiếng Pháp cổ',
      Germanic: 'tiếng Giéc-manh',
      Sanskrit: 'tiếng Phạn',
      Arabic: 'tiếng Ả Rập',
      Hebrew: 'tiếng Hê-brơ'
    },
    Turkish: {
      Latin: 'Latince',
      Greek: 'Yunanca',
      'Old English': 'Eski İngilizce',
      French: 'Fransızca',
      'Old French': 'Eski Fransızca',
      Germanic: 'Germence',
      Sanskrit: 'Sanskritçe',
      Arabic: 'Arapça',
      Hebrew: 'İbranice',
      Norse: 'Norsça',
      'Old Norse': 'Eski Norsça'
    },
    Swahili: {
      Latin: 'Kilatini',
      Greek: 'Kigiriki',
      'Old English': 'Kiingereza cha Kale',
      French: 'Kifaransa',
      Germanic: 'Kijerumani',
      Arabic: 'Kiarabu',
      Hebrew: 'Kiebrania'
    },
    Somali: {
      Latin: 'Laatiin',
      Greek: 'Giriig',
      'Old English': 'Ingiriisi qadiim ah',
      French: 'Faransiis',
      Arabic: 'Carabi',
      Hebrew: 'Cibraani'
    },
    Tagalog: {
      Latin: 'Latin',
      Greek: 'Griyego',
      'Old English': 'Lumang Ingles',
      French: 'Pranses',
      Germanic: 'Germaniko',
      Arabic: 'Arabe',
      Hebrew: 'Hebreo'
    }
  };
  function resolveCanonicalOriginLang(rawOrigin) {
    var val = String(rawOrigin || '').trim();
    if (!val) return '';
    var lower = val.toLowerCase();
    var enKeys = Object.keys(GLOSSARY_ORIGIN_LANG_LOCALIZED.French);
    for (var i = 0; i < enKeys.length; i++) {
      if (enKeys[i].toLowerCase() === lower) return enKeys[i];
    }
    var localeNames = Object.keys(GLOSSARY_ORIGIN_LANG_LOCALIZED);
    for (var j = 0; j < localeNames.length; j++) {
      var map = GLOSSARY_ORIGIN_LANG_LOCALIZED[localeNames[j]];
      var keys = Object.keys(map);
      for (var k = 0; k < keys.length; k++) {
        if (String(map[keys[k]] || '').toLowerCase() === lower) return keys[k];
      }
    }
    return '';
  }
  function localizeGlossaryRootForLang(r, targetLang, primaryLang) {
    var sameAsPrimary = glossarySameLanguage(targetLang, primaryLang);
    var exactLang = glossaryLocalizedMapValue(r.langByLocale, targetLang);
    var langLocalized = typeof exactLang === 'string' ? exactLang.trim() : '';
    if (!langLocalized && r.lang) {
      var canonOrigin = resolveCanonicalOriginLang(r.lang);
      if (canonOrigin) {
        if (glossarySameLanguage(targetLang, 'English')) {
          langLocalized = canonOrigin;
        } else {
          var localeTable = glossaryLocalizedMapValue(GLOSSARY_ORIGIN_LANG_LOCALIZED, targetLang);
          if (localeTable && localeTable[canonOrigin]) langLocalized = localeTable[canonOrigin];
        }
      }
    }
    if (!langLocalized && (sameAsPrimary || glossarySameLanguage(targetLang, 'English'))) {
      langLocalized = String(r.lang || '').trim();
    }
    var exactMeaning = glossaryLocalizedMapValue(r.meaningByLang, targetLang);
    var meaningLocalized = typeof exactMeaning === 'string' ? exactMeaning.trim() : '';
    if (!meaningLocalized && sameAsPrimary) {
      meaningLocalized = String(r.meaning || '').trim();
    }
    var exactRelated = glossaryLocalizedMapValue(r.relatedByLang, targetLang);
    var relatedLocalized = Array.isArray(exactRelated) ? exactRelated.filter(function (w) {
      return typeof w === 'string' && w.trim();
    }) : sameAsPrimary && Array.isArray(r.related) ? r.related.filter(function (w) {
      return typeof w === 'string' && w.trim();
    }) : [];
    return {
      langLocalized: langLocalized,
      meaningLocalized: meaningLocalized,
      relatedLocalized: relatedLocalized
    };
  }
  function renderGlossaryExampleSentence(item, idx, entryKey, className, labelClassName, options) {
    var opts = options || {};
    var defLang = glossaryFieldLanguage(generatedContent, item, 'definition');
    var targetLang = opts.language || defLang;
    var isCompanion = !!opts.language && !glossarySameLanguage(targetLang, defLang);
    var rawLocalized = glossaryLocalizedMapValue(item && item.exampleByLang, targetLang);
    var sentence = isCompanion ? typeof rawLocalized === 'string' ? rawLocalized.trim() : '' : item && typeof item.example === 'string' && item.example.trim() ? item.example.trim() : typeof rawLocalized === 'string' ? rawLocalized.trim() : '';
    var audioId = isCompanion ? 'example-' + idx + '-' + targetLang : 'example-' + idx;
    if (sentence) {
      var companionLabel = isCompanion ? glossaryLocalizedMapValue(GLOSSARY_EXAMPLE_LABELS, targetLang) : null;
      var rawLabel = companionLabel || glossaryText('glossary.example_sentence_label', 'Example sentence:');
      var displayLabel = String(rawLabel || '').replace(/[:：]\s*$/, '');
      return /*#__PURE__*/React.createElement("div", {
        "data-glossary-example-sentence": isCompanion ? targetLang : 'true',
        dir: isRtlLang(targetLang) ? 'rtl' : 'ltr',
        className: className
      }, /*#__PURE__*/React.createElement("span", {
        "data-glossary-section-label": opts.onCard ? undefined : 'true',
        className: 'block mb-1 ' + (labelClassName || '')
      }, displayLabel), /*#__PURE__*/React.createElement("div", {
        className: "flex items-start justify-between gap-2"
      }, /*#__PURE__*/React.createElement("span", _extends({
        className: "block min-w-0 flex-1 text-start"
      }, glossaryLanguageAttrs(targetLang)), bt(mv(sentence), targetLang)), /*#__PURE__*/React.createElement("button", {
        type: "button",
        "data-glossary-icon-btn": opts.onCard ? undefined : 'true',
        "data-glossary-single-audio": opts.onCard ? undefined : 'true',
        onClick: function (e) {
          e.stopPropagation();
          handleUncachedGlossarySpeak(sentence, audioId, targetLang);
        },
        disabled: isGeneratingAudio && playingContentId !== audioId,
        "aria-label": glossaryText('glossary.read_example_aria', 'Read example sentence for {term}', {
          term: item.term || ''
        }),
        className: 'min-h-11 min-w-11 shrink-0 inline-flex items-center justify-center rounded-full transition-colors ' + (opts.onCard ? 'text-white/90 hover:bg-white/15' : '-mt-1.5 ' + (playingContentId === audioId ? 'text-red-700 bg-red-50' : 'text-slate-700 hover:text-indigo-700 hover:bg-indigo-50'))
      }, playingContentId === audioId && isGeneratingAudio ? /*#__PURE__*/React.createElement(RefreshCw, {
        size: opts.onCard ? 12 : 14,
        className: "animate-spin motion-reduce:animate-none",
        "aria-hidden": "true"
      }) : playingContentId === audioId ? /*#__PURE__*/React.createElement(StopCircle, {
        size: opts.onCard ? 12 : 14,
        "aria-hidden": "true"
      }) : /*#__PURE__*/React.createElement(Volume2, {
        size: opts.onCard ? 12 : 14,
        "aria-hidden": "true"
      }))));
    }
    if (opts.showGenerateButton && includeExampleSentence && isTeacherMode && typeof handleGenerateTermExampleSentence === 'function') {
      var busy = !!(isGeneratingExampleSentence[entryKey] || isGeneratingExampleSentence[idx]);
      return /*#__PURE__*/React.createElement("button", {
        type: "button",
        "data-glossary-generate-example": entryKey,
        onClick: function () {
          handleGenerateTermExampleSentence(idx, item.term);
        },
        disabled: busy || !!glossaryTextDoor?.disabled,
        "aria-busy": busy,
        className: "mt-1 text-xs font-semibold text-indigo-700 hover:text-indigo-900 disabled:opacity-50 disabled:cursor-wait inline-flex items-center gap-1",
        title: glossaryTextDoor?.title || glossaryText('glossary.actions.generate_example', 'Generate example sentence')
      }, busy ? /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(RefreshCw, {
        size: 12,
        className: "animate-spin motion-reduce:animate-none",
        "aria-hidden": "true"
      }), " ", glossaryText('glossary.actions.generating_example', 'Writing example…')) : /*#__PURE__*/React.createElement(React.Fragment, null, "💬 ", glossaryText('glossary.actions.generate_example', 'Generate example sentence')));
    }
    return null;
  }
  // A word root read aloud or named for a screen reader, as whole translatable
  // sentences (it was English glue: ", meaning " / "Related words: ").
  function glossaryRootText(root, meaning, related, joiner) {
    var parts = [meaning ? glossaryText('glossary.root_meaning', '{root}, meaning {meaning}', {
      root: root,
      meaning: meaning
    }) : root];
    if (related && related.length) parts.push(glossaryText('glossary.root_related', 'Related words: {words}', {
      words: related.join(', ')
    }));
    return parts.join(joiner);
  }
  function glossaryAudioActionLabel(contentId, field, term, lang) {
    var stopping = playingContentId === contentId;
    var labels = {
      term: stopping ? 'Stop reading term: {term}' : 'Read term: {term}',
      definition: stopping ? 'Stop reading definition for {term}' : 'Read definition for {term}',
      translation: stopping ? 'Stop reading {lang} translation of {term}' : 'Read {lang} translation of {term}'
    };
    return glossaryText('glossary.' + (stopping ? 'stop_' : 'read_') + field + '_aria', labels[field], {
      term: term,
      lang: glossaryLanguageLabel(lang)
    });
  }
  function handleGlossaryInputEnter(event, callback, disabled) {
    if (event.key !== 'Enter' || event.isComposing || event.nativeEvent?.isComposing || event.keyCode === 229 || event.nativeEvent?.keyCode === 229) return;
    event.preventDefault();
    if (event.repeat || disabled) return;
    callback();
  }
  // Only the confidence map is stored on the device. Quiz outcomes stay in the existing
  // artifact response, with one first/latest pair per meaning and language. No answer text.
  var reviewLanguageSuffix = reviewLanguage ? ':language:' + encodeURIComponent(reviewLanguage) : '';
  var flashcardReviewStorageKey = 'alloflow:flashcard-review:' + activityResourceKey + reviewLanguageSuffix;
  function readGlossaryMarks(storage, key, legacyKey) {
    var value = storage?.getItem(key);
    if (value == null && key !== legacyKey && !duplicateGlossary && !storedReview?.instanceId && !storedReview?.copies?.length) {
      value = storage?.getItem(legacyKey);
    }
    var parsed = JSON.parse(value || '{}', _GL_SAFE_JSON_REVIVER);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  }
  var [quizAnsweredMap, setQuizAnsweredMap] = React.useState({});
  // Missing options during a transition should never expose an unanswered
  // check. Only offer the unscored pair after a miss, on the study back,
  // or in a deck where every card uses this same headword.
  var meaningPair = null;
  if (isInteractiveFlashcards && isFlashcardFlipped && flashcardMode === 'standard' && currentFlashcardItem && (!isFlashcardQuizMode || flashcardFeedback === 'incorrect' && Object.prototype.hasOwnProperty.call(quizAnsweredMap, currentFlashcardKey) || !effectiveFlashcardOptions.length && flashcardDeck.every(row => !row || quizHeadword(row) === quizHeadword(currentFlashcardItem)))) {
    meaningPair = flashcardMeaningPair(generatedContent, flashcardDeck, currentFlashcardItem, quizHeadword);
  }
  function renderMeaningPractice() {
    if (!meaningPair) return null;
    return /*#__PURE__*/React.createElement(GlossaryMeaningPractice, {
      key: JSON.stringify([activityResourceKey, currentFlashcardKey, meaningPair]),
      pair: meaningPair,
      text: flashcardText,
      bt: bt,
      speak: typeof handleSpeak !== 'function' ? null : (parts, language) => {
        var speech = parts.map(line => /[.!?…。？！؟।]$/u.test(line) ? line : line + '.').join(' ');
        handleUncachedGlossarySpeak(speech, 'fc-meanings-' + flashcardIndex, language);
      }
    });
  }
  var quizLock = React.useRef(null);
  function saveFlashcardRatings(next) {
    setFlashcardReviewState(next);
    if (isFlashcardQuizMode) return;
    try {
      var st = _glStudentStorage();
      if (st) st.setItem(flashcardReviewStorageKey, JSON.stringify(next));
    } catch (_) {}
  }
  function syncGlossaryMasteryToResponses(change) {
    if (typeof props.setStudentResponses !== 'function' || generatedContent?.id == null || generatedContent.id === '') return;
    var resId = generatedContent.id;
    var terms = Array.isArray(generatedContent.data) ? generatedContent.data : [];
    var updatedAt = new Date().toISOString();
    var counts = new Map();
    terms.forEach(function (item) {
      var word = String(item?.term || item?.word || '').trim().toLowerCase();
      if (word) counts.set(word, (counts.get(word) || 0) + 1);
    });
    props.setStudentResponses(function (prev) {
      var safePrev = prev && typeof prev === 'object' ? prev : {};
      var bucket = Object.prototype.hasOwnProperty.call(safePrev, resId) && safePrev[resId] && typeof safePrev[resId] === 'object' ? safePrev[resId] : {};
      // Keep the original v2 entry in place for a single glossary. Only
      // allocate sibling records when another local copy writes a result.
      var root = bucket.glossaryMastery && typeof bucket.glossaryMastery === 'object' ? bucket.glossaryMastery : null;
      var matched = reviewForGlossary(root);
      if (!glossaryInstance && (duplicateGlossary || root?.copies?.length)) return safePrev;
      var old = matched || {};
      var prior = new Map((Array.isArray(old.entries) ? old.entries : []).filter(row => row && typeof row.key === 'string').map(row => [row.key, row]));
      var entries = [],
        masteredTerms = [],
        reviewTerms = [];
      terms.forEach(function (item, idx) {
        if (!item || typeof item !== 'object') return;
        var term = String(item.term || item.word || '').trim();
        var key = glossaryEvidenceKey(item, idx),
          entryKey = getGlossaryEntryKey(item, idx);
        var before = prior.get(key) || {};
        var study = change.resetStudy ? '' : change.studyKey === entryKey ? change.study : before.study;
        if (study !== 'got-it' && study !== 'review') study = '';
        var cards = new Map();
        if (Array.isArray(before.cards)) before.cards.forEach(function (c) {
          if (!c || typeof c.language !== 'string' || !c.target || c.target !== glossaryCheckTarget(item, c.language)) return;
          var card = {
            language: c.language,
            target: c.target
          };
          if (c.rating === 'known' || c.rating === 'learning') card.rating = c.rating;
          if (typeof c.firstCorrect === 'boolean' && typeof c.correct === 'boolean') {
            card.firstCorrect = c.firstCorrect;
            card.correct = c.correct;
          }
          if (card.rating || typeof card.correct === 'boolean') cards.set(c.language, card);
        });
        if (change.cardKey === key) {
          var target = glossaryCheckTarget(item, reviewLanguage);
          var current = cards.get(reviewLanguage) || {
            language: reviewLanguage,
            target: target
          };
          if (change.rating) current.rating = change.rating;
          if (typeof change.correct === 'boolean') {
            if (typeof current.firstCorrect !== 'boolean') current.firstCorrect = change.correct;
            current.correct = change.correct;
          }
          if (target) cards.set(reviewLanguage, current);
        }
        if (!study && !cards.size) return;
        var records = Array.from(cards.values());
        entries.push({
          key: key,
          study: study,
          cards: records
        });
        // Older readers can only match by word. Never give a second meaning the same credit.
        if (counts.get(term.toLowerCase()) !== 1) return;
        if (study === 'review' || records.some(c => c.correct === false || c.rating === 'learning')) reviewTerms.push(term);else if (records.some(c => c.correct === true)) masteredTerms.push(term);
      });
      var legacy = old.version === 2 ? old.legacy : {
        masteredTerms: Array.isArray(old.masteredTerms) ? old.masteredTerms : [],
        reviewTerms: Array.isArray(old.reviewTerms) ? old.reviewTerms : []
      };
      var next = {
        version: 2,
        entries: entries,
        masteredTerms: masteredTerms,
        reviewTerms: reviewTerms,
        updatedAt: updatedAt
      };
      if (legacy && (legacy.masteredTerms?.length || legacy.reviewTerms?.length)) next.legacy = legacy;
      if (glossaryInstance) next.instanceId = glossaryInstance;else if (typeof old.instanceId === 'string' && old.instanceId) next.instanceId = old.instanceId;
      var others = Array.isArray(root?.copies) ? root.copies : [];
      if (glossaryInstance && root && matched !== root) {
        next = {
          ...root,
          copies: [...others.filter(row => row?.instanceId !== glossaryInstance), next]
        };
      } else if (others.length) next.copies = others;
      return {
        ...safePrev,
        [resId]: {
          ...bucket,
          glossaryMastery: next
        }
      };
    });
  }
  function _glStudentStorage() {
    try {
      if (typeof window === 'undefined') return null;
      if (Boolean(window.__alloQrStudentMode) || window.__alloStudentView === true || window.__alloSharedDevice === true || window.__alloStudentAiDisabled === true) {
        return window.sessionStorage;
      }
      return window.localStorage;
    } catch (_) {
      return null;
    }
  }
  const _GL_SAFE_JSON_REVIVER = function (k, v) {
    return k === '__proto__' || k === 'constructor' || k === 'prototype' ? undefined : v;
  };
  React.useEffect(function () {
    setFlashcardSummary(false);
    setFlashcardRoundKeys(null);
    setFlashcardShuffledKeys(null);
    setQuizAnsweredMap({});
    quizLock.current = null;
    try {
      var st = _glStudentStorage();
      var valid = !isFlashcardQuizMode ? readGlossaryMarks(st, flashcardReviewStorageKey, 'alloflow:flashcard-review:' + portableResourceKey + reviewLanguageSuffix) : {};
      var ratings = {};
      if (!isFlashcardQuizMode) flashcardDeck.forEach(function (item, idx) {
        var key = getFlashcardReviewKey(item, idx),
          oldKey = getGlossaryEntryKey(item, idx);
        var card = reviewEvidence.get(key)?.cards;
        var prior = Array.isArray(card) && card.find(c => c?.language === reviewLanguage && c.target === glossaryCheckTarget(item, reviewLanguage));
        var saved = prior?.rating || valid[key] || oldKey.indexOf('index:') !== 0 && valid[oldKey];
        if (saved === 'known' || saved === 'learning') ratings[key] = saved;
      });
      setFlashcardReviewState(ratings);
    } catch (_) {
      setFlashcardReviewState({});
    }
    flashcardNavigationRef.current += 1;
    clearTimeout(flashcardMoveTimerRef.current);
    // Not standardDeckLang: adding a support-language line to the Standard
    // Deck changes nothing being studied, so it must not wipe the ratings.
  }, [isInteractiveFlashcards, isFlashcardQuizMode, flashcardMode, flashcardLang, flashcardReviewStorageKey, duplicateGlossary]);
  React.useEffect(function () {
    if (flashcardDialogRef.current) flashcardDialogRef.current.scrollTop = 0;
  }, [flashcardIndex, isFlashcardFlipped, flashcardSummary]);
  React.useEffect(function () {
    if (flashcardSummary) flashcardSummaryRef.current?.focus();
  }, [flashcardSummary]);
  var flashcardTermLabel = flashcardText('flashcards.front_label_term', glossaryText('glossary.table_term', 'Term'));
  var flashcardDefinitionLabel = flashcardText('flashcards.back_label_def', glossaryText('glossary.table_def', 'Definition'));
  var standardDeckLabel = glossaryText('flashcards.deck_standard', 'Standard Deck');
  var languageDeckLabel = glossaryText('flashcards.deck_language', '{lang} Deck', {
    lang: glossaryLanguageLabel(flashcardLang) || 'Language'
  });
  var activeDeckLabel = flashcardMode === 'language' ? languageDeckLabel : standardDeckLabel;
  // Self-ratings use the round summary's words: they were "Correct" and
  // "Try Again!", which the summary then counted as "Known" / "Needs practice".
  var flashcardKnownLabel = isFlashcardQuizMode ? flashcardText('flashcards.check_correct', 'Correct') : flashcardText('flashcards.known_count', 'Known');
  var flashcardLearningLabel = flashcardText('flashcards.practice_count', 'Needs practice');
  var audioReviewLabel = glossaryText('common.listen', 'Listen');
  var audioStopLabel = glossaryText('common.stop', 'Stop');
  var audioGenerateLabel = glossaryText('common.generate', 'Generate');
  var audioRegenerateLabel = glossaryText('common.regenerate', 'Regenerate');
  var glossaryPrepareAudioLabel = glossaryText('glossary.prepare_audio', 'Prepare audio');
  var glossaryPreparingAudioLabel = glossaryText('glossary.preparing_audio', 'Preparing audio…');
  var glossaryProgressLabel = glossaryText('common.progress', 'Progress');
  var flashcardPendingLabel = isFlashcardQuizMode ? flashcardText('flashcards.not_checked', 'Not checked') : flashcardText('flashcards.unrated_count', 'Not rated');
  var glossaryQuizToggleLabel = glossaryText('flashcards.tooltip_toggle_quiz', 'Toggle Self-Assessment Quiz Mode');
  var audioFieldLabel = function (field, language) {
    return field === 'term' ? flashcardTermLabel : field === 'definition' ? flashcardDefinitionLabel : glossaryText('glossary.audio_translation_field', '{lang} translation', {
      lang: glossaryLanguageLabel(language)
    });
  };
  // One translatable sentence (it was English glue around translated labels).
  var flashcardStatusText = currentFlashcardItem ? glossaryText('glossary.flashcard_status', '{label} {position} of {total}: {term}. {side} side. {rating}.', {
    label: flashcardTermLabel,
    position: flashcardRoundPosition + 1,
    total: flashcardRoundIndices.length,
    term: currentFlashcardItem.term || flashcardTermLabel.toLowerCase(),
    side: isFlashcardFlipped ? flashcardDefinitionLabel : flashcardTermLabel,
    rating: currentFlashcardConfidence === 'known' ? flashcardKnownLabel : currentFlashcardConfidence === 'learning' ? flashcardLearningLabel : flashcardPendingLabel
  }) : '';
  React.useEffect(function () {
    if (!isFlashcardEditDrawerOpen) return;
    var timer = setTimeout(function () {
      try {
        if (flashcardEditFirstFieldRef.current && typeof flashcardEditFirstFieldRef.current.focus === 'function') {
          flashcardEditFirstFieldRef.current.focus();
        }
      } catch (_e) {}
    }, 0);
    return function () {
      clearTimeout(timer);
    };
  }, [isFlashcardEditDrawerOpen, currentFlashcardKey]);
  function stopFlashcardControl(e) {
    if (!e) return;
    if (typeof e.preventDefault === 'function') e.preventDefault();
    if (typeof e.stopPropagation === 'function') e.stopPropagation();
  }
  function stopCardControlEvent(e) {
    if (e && typeof e.stopPropagation === 'function') e.stopPropagation();
  }
  function renderFlashcardSoundOutStrip(item, face) {
    var parts = glossaryDecodeParts(item);
    if (!Array.isArray(parts) || parts.length < 2) return null;
    var termLang = glossaryFieldLanguage(generatedContent, item, 'term');
    var isBack = face === 'back';
    var blendId = 'fc-soundout-blend-' + flashcardIndex + '-' + face;
    return /*#__PURE__*/React.createElement("div", {
      "data-flashcard-sound-out": face,
      "data-flashcard-sound-out-strip": "true",
      role: "group",
      "aria-label": glossaryText('glossary.sound_it_out_strip_aria', 'Tap each part of {term} to hear it', {
        term: item?.term || ''
      }),
      onClick: stopCardControlEvent,
      onMouseDown: stopCardControlEvent,
      onKeyDown: stopCardControlEvent,
      className: isBack ? 'mt-2 flex flex-wrap items-center justify-center gap-1.5 rounded-xl border border-white/25 bg-white/10 px-2.5 py-1.5' : 'mt-2.5 flex flex-wrap items-center justify-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50/80 px-2.5 py-1.5'
    }, /*#__PURE__*/React.createElement("span", {
      className: isBack ? 'text-xs font-bold uppercase tracking-wider text-blue-100 me-0.5' : 'text-xs font-bold uppercase tracking-wider text-emerald-800 me-0.5'
    }, glossaryText('glossary.sound_it_out', 'Sound it out')), parts.map(function (chunk, ci) {
      var chunkId = 'fc-soundout-' + flashcardIndex + '-' + face + '-' + ci;
      var chunkPlaying = playingContentId === chunkId;
      return /*#__PURE__*/React.createElement(React.Fragment, {
        key: ci
      }, ci > 0 && /*#__PURE__*/React.createElement("span", {
        "aria-hidden": "true",
        className: isBack ? 'text-xs font-bold text-blue-200' : 'text-xs font-bold text-emerald-600'
      }, "·"), /*#__PURE__*/React.createElement("button", {
        type: "button",
        "data-flashcard-sound-out-chunk": ci,
        onMouseDown: stopCardControlEvent,
        onKeyDown: stopCardControlEvent,
        onClick: function (e) {
          stopCardControlEvent(e);
          if (typeof handleSpeak === 'function') handleSpeak(chunk, chunkId, 0, false, termLang);
        },
        className: `min-h-9 rounded-lg border px-2.5 py-1 text-xs sm:text-sm font-bold transition-colors focus-visible:ring-2 ${isBack ? chunkPlaying ? 'border-white bg-white text-blue-900 shadow-sm focus-visible:ring-white' : 'border-white/35 bg-white/15 text-white hover:bg-white/25 focus-visible:ring-white' : chunkPlaying ? 'border-emerald-700 bg-emerald-700 text-white shadow-sm focus-visible:ring-emerald-600' : 'border-emerald-300 bg-white text-emerald-950 hover:bg-emerald-100 focus-visible:ring-emerald-600'}`
      }, chunk));
    }), /*#__PURE__*/React.createElement("button", {
      type: "button",
      "data-flashcard-sound-out-blend": "true",
      onMouseDown: stopCardControlEvent,
      onKeyDown: stopCardControlEvent,
      onClick: function (e) {
        stopCardControlEvent(e);
        if (typeof handleSpeak === 'function') handleSpeak(parts.join(', ') + '. ' + (item?.term || ''), blendId, 0, false, termLang);
      },
      title: glossaryText('glossary.blend_word_title', 'Hear each part slowly, then the whole word'),
      className: `ms-0.5 min-h-9 inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-bold transition-colors focus-visible:ring-2 ${isBack ? playingContentId === blendId ? 'border-yellow-300 bg-yellow-400 text-slate-900 focus-visible:ring-white' : 'border-blue-200/50 bg-white/20 text-white hover:bg-white/30 focus-visible:ring-white' : playingContentId === blendId ? 'border-indigo-700 bg-indigo-700 text-white focus-visible:ring-emerald-600' : 'border-indigo-300 bg-white text-indigo-800 hover:bg-indigo-50 focus-visible:ring-emerald-600'}`
    }, /*#__PURE__*/React.createElement(Volume2, {
      size: 12,
      "aria-hidden": "true"
    }), /*#__PURE__*/React.createElement("span", null, glossaryText('glossary.blend_word', 'Blend'))));
  }
  function moveToFlashcardIndex(idx) {
    flashcardNavigationRef.current += 1;
    setQuizSelectedOption(null);
    stopGlossarySavedAudio(true);
    setIsFlashcardEditDrawerOpen(false);
    setIsFlashcardFlipped(false);
    setFlashcardFeedback(null);
    var owner = glossaryViewSessionRef.current;
    clearTimeout(flashcardMoveTimerRef.current);
    flashcardMoveTimerRef.current = setTimeout(function () {
      if (isGlossaryViewCurrent(owner)) setFlashcardIndex(idx);
    }, 150);
  }
  function finishFlashcardRound(e) {
    stopFlashcardControl(e);
    flashcardNavigationRef.current += 1;
    clearTimeout(flashcardMoveTimerRef.current);
    stopGlossarySavedAudio(true);
    setIsFlashcardEditDrawerOpen(false);
    setFlashcardSummary(true);
  }
  function goToNextReviewCard(e) {
    stopFlashcardControl(e);
    if (flashcardRoundLast) finishFlashcardRound();else moveToFlashcardIndex(flashcardRoundIndices[flashcardRoundPosition + 1]);
  }
  function goToPreviousReviewCard(e) {
    stopFlashcardControl(e);
    if (flashcardRoundPosition > 0) moveToFlashcardIndex(flashcardRoundIndices[flashcardRoundPosition - 1]);
  }
  function markFlashcardConfidence(status, e) {
    stopFlashcardControl(e);
    if (isFlashcardQuizMode || !currentFlashcardKey) return;
    saveFlashcardRatings({
      ...flashcardReviewState,
      [currentFlashcardKey]: status
    });
    syncGlossaryMasteryToResponses({
      cardKey: currentFlashcardKey,
      rating: status
    });
    goToNextReviewCard();
  }
  function handleReviewedQuizOption(e, option) {
    if (!currentFlashcardKey || quizSelectedOption || quizLock.current === currentFlashcardKey || Object.prototype.hasOwnProperty.call(quizAnsweredMap, currentFlashcardKey)) return;
    var answer = typeof flashcardCorrectAnswer === 'function' ? flashcardCorrectAnswer(currentFlashcardItem, flashcardMode, flashcardLang) : currentFlashcardItem?.def;
    if (!answer || answer === 'Translation unavailable' || !effectiveFlashcardOptions.includes(answer) || !effectiveFlashcardOptions.includes(option) || new Set(effectiveFlashcardOptions).size < 2) return;
    quizLock.current = currentFlashcardKey;
    setQuizAnsweredMap(prev => ({
      ...prev,
      [currentFlashcardKey]: option
    }));
    setFlashcardReviewState(prev => ({
      ...prev,
      [currentFlashcardKey]: option === answer ? 'known' : 'learning'
    }));
    syncGlossaryMasteryToResponses({
      cardKey: currentFlashcardKey,
      correct: option === answer
    });
    var owner = glossaryViewSessionRef.current,
      token = ++flashcardNavigationRef.current;
    if (option !== answer) {
      // A miss waits for Next so the student can read the right answer (it
      // used to say "Try Again!" and move on after 1.5 s). The no-op callback
      // stops the host's auto-advance. Focus the next available action.
      handleQuizOptionClick(e, option, function () {});
      setTimeout(function () {
        var next = flashcardDialogRef.current && flashcardDialogRef.current.querySelector('[data-flashcard-meanings] summary, [data-help-key="flashcard_next"]');
        if (next && isGlossaryViewCurrent(owner) && flashcardNavigationRef.current === token) next.focus();
      }, 0);
      return;
    }
    handleQuizOptionClick(e, option, function () {
      if (isGlossaryViewCurrent(owner) && flashcardNavigationRef.current === token) goToNextReviewCard();
    });
  }
  // The number of distinct answers outside this headword tells us
  // whether a retry could produce any defensible choice. Compute it once
  // at the end of a round rather than re-running the shuffle for each card.
  function quizStudyOnlyKeys() {
    var answers = new Set(),
      sameWord = new Map();
    var cards = flashcardDeck.map(function (row) {
      var answer = row && (typeof flashcardCorrectAnswer === 'function' ? flashcardCorrectAnswer(row, flashcardMode, flashcardLang) : row.def);
      if (typeof answer !== 'string' || !answer.trim() || answer === 'Translation unavailable' || answer === '[object Object]') return null;
      var word = quizHeadword(row);
      if (!sameWord.has(word)) sameWord.set(word, new Set());
      sameWord.get(word).add(answer);
      answers.add(answer);
      return sameWord.get(word);
    });
    return new Set(reviewKeys.filter((key, i) => !cards[i] || cards[i].size === answers.size));
  }
  function studyUnmatchedCards(keys) {
    handleToggleFlashcardQuizMode();
    setFlashcardIndex(Math.max(0, reviewKeys.findIndex(key => keys.has(key))));
    flashcardCloseRef.current?.focus();
  }
  function restartFlashcardRound(keys) {
    var onlyPractice = Array.isArray(keys);
    if (keys && !keys.length) return;
    flashcardNavigationRef.current += 1;
    clearTimeout(flashcardMoveTimerRef.current);
    var nextShuffled = flashcardShuffledKeys ? shuffleFlashcardKeyList(keys || reviewKeys) : null;
    setFlashcardRoundKeys(keys);
    setFlashcardShuffledKeys(nextShuffled);
    setFlashcardSummary(false);
    setQuizAnsweredMap(prev => onlyPractice ? Object.fromEntries(Object.entries(prev).filter(([key]) => !keys.includes(key))) : {});
    quizLock.current = null;
    saveFlashcardRatings(onlyPractice ? Object.fromEntries(Object.entries(flashcardReviewState).filter(([key]) => !keys.includes(key))) : {});
    setFlashcardScore(0);
    setFlashcardFeedback(null);
    setQuizSelectedOption(null);
    setIsFlashcardFlipped(false);
    var firstKey = nextShuffled ? nextShuffled[0] : keys ? keys[0] : null;
    setFlashcardIndex(firstKey != null ? Math.max(0, reviewKeys.indexOf(firstKey)) : 0);
    flashcardCloseRef.current?.focus();
  }
  function renderFlashcardSummary() {
    var studyOnly = isFlashcardQuizMode ? quizStudyOnlyKeys() : new Set();
    var practiceKeys = reviewKeys.filter(key => !studyOnly.has(key) && cardStatus(key) !== 'known');
    var remaining = practiceKeys.length;
    var checked = knownCount + learningCount;
    var noneAvailable = isFlashcardQuizMode && studyOnly.size > 0 && !checked && !remaining;
    var partial = isFlashcardQuizMode && checked < reviewKeys.length;
    var masteryPct = reviewKeys.length > 0 ? Math.round(knownCount / reviewKeys.length * 100) : 0;
    var allMastered = reviewKeys.length > 0 && knownCount === reviewKeys.length;
    var buttonClass = 'min-h-11 rounded-xl border border-slate-400 px-4 py-3 font-bold focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2';
    return /*#__PURE__*/React.createElement("section", {
      "data-flashcard-summary": "true",
      className: "w-full max-w-2xl rounded-3xl bg-white p-6 sm:p-10 text-slate-900 shadow-xl"
    }, /*#__PURE__*/React.createElement("div", {
      className: "flex flex-wrap items-center justify-between gap-2"
    }, /*#__PURE__*/React.createElement("h2", {
      ref: flashcardSummaryRef,
      tabIndex: -1,
      className: "text-2xl font-black rounded focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-4"
    }, noneAvailable ? flashcardText('flashcards.no_score_round', 'No score this round') : flashcardText('flashcards.round_complete', 'Study round complete')), allMastered && /*#__PURE__*/React.createElement("span", {
      "data-flashcard-summary-mastered": "true",
      className: "inline-flex items-center gap-1 rounded-full border border-emerald-300 bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-900"
    }, /*#__PURE__*/React.createElement("span", {
      "aria-hidden": "true"
    }, "🎉"), isFlashcardQuizMode ? flashcardText('flashcards.all_checked_correct', 'All checks correct') : flashcardText('flashcards.all_known', 'All cards marked known'))), noneAvailable ? /*#__PURE__*/React.createElement("p", {
      className: "mt-3",
      "data-flashcard-unscored": "true"
    }, flashcardText('flashcards.check_study_only', 'These cards have no fair quiz match. Study the meanings and try an example in your own words.')) : partial ? /*#__PURE__*/React.createElement("p", {
      className: "mt-3",
      "data-flashcard-checked-total": "true"
    }, checked ? glossaryText('flashcards.check_some', 'You got {correct} out of {checked} right. Only checked answers count.', {
      correct: knownCount,
      checked
    }) : flashcardText('flashcards.check_none', 'No answers were checked this round. Skipped cards don’t count as mistakes.')) : /*#__PURE__*/React.createElement("p", {
      className: "mt-3"
    }, isFlashcardQuizMode ? flashcardText('flashcards.check_summary', 'These are your latest checks in this round. Try the missed and skipped cards again.') : flashcardText('flashcards.summary_help', 'Choose what to practice next. Cards you skipped are counted as not rated.')), !noneAvailable && studyOnly.size > 0 && /*#__PURE__*/React.createElement("p", {
      className: "mt-2"
    }, flashcardText('flashcards.check_study_extra', 'Some cards have no fair quiz match. You can still study those cards.')), needsQuizReview.size > 0 && /*#__PURE__*/React.createElement("p", {
      "data-flashcard-review-cue": true,
      role: "status",
      className: "mt-3 rounded-xl bg-amber-50 p-3 text-sm font-bold text-amber-900"
    }, glossaryText('flashcards.checked_review', 'Keep practicing {n} cards from your last quiz. A new correct check clears each one.', {
      n: needsQuizReview.size
    })), !partial && reviewKeys.length > 0 && /*#__PURE__*/React.createElement("div", {
      "data-flashcard-summary-progress": "true",
      className: "mt-5 flex items-center gap-3"
    }, /*#__PURE__*/React.createElement("div", {
      role: "progressbar",
      "aria-label": isFlashcardQuizMode ? flashcardText('flashcards.checked_progress', 'Cards answered correctly') : flashcardText('flashcards.rated_progress', 'Cards marked known'),
      "aria-valuenow": knownCount,
      "aria-valuemin": 0,
      "aria-valuemax": reviewKeys.length,
      className: "h-2.5 flex-1 overflow-hidden rounded-full bg-slate-200"
    }, /*#__PURE__*/React.createElement("div", {
      className: "h-full rounded-full bg-emerald-600 transition-all duration-300 motion-reduce:transition-none",
      style: {
        width: masteryPct + '%'
      }
    })), /*#__PURE__*/React.createElement("span", {
      className: "shrink-0 text-sm font-bold tabular-nums"
    }, masteryPct, "%")), !noneAvailable && /*#__PURE__*/React.createElement("dl", {
      className: "my-6 grid grid-cols-1 sm:grid-cols-3 gap-3 text-center"
    }, [['known', flashcardKnownLabel, knownCount], ['learning', flashcardText('flashcards.practice_count', 'Needs practice'), learningCount], ['unrated', flashcardPendingLabel, reviewKeys.length - knownCount - learningCount]].map(([statKey, label, count]) => /*#__PURE__*/React.createElement("div", {
      key: label,
      "data-flashcard-summary-stat": statKey,
      className: "rounded-xl bg-slate-100 p-3 border border-slate-200/80"
    }, /*#__PURE__*/React.createElement("dt", {
      className: "text-sm"
    }, label), /*#__PURE__*/React.createElement("dd", {
      className: "text-2xl font-bold tabular-nums"
    }, count)))), /*#__PURE__*/React.createElement("div", {
      className: "mt-4 flex flex-wrap gap-3"
    }, studyOnly.size > 0 && /*#__PURE__*/React.createElement("button", {
      type: "button",
      "data-flashcard-study-unmatched": "true",
      className: buttonClass + (noneAvailable ? ' bg-indigo-700 text-white' : ''),
      onClick: () => studyUnmatchedCards(studyOnly)
    }, flashcardText('flashcards.check_open_study', 'Switch to study')), remaining > 0 && /*#__PURE__*/React.createElement("button", {
      type: "button",
      className: buttonClass + ' bg-indigo-700 text-white',
      onClick: () => restartFlashcardRound(practiceKeys)
    }, flashcardText('flashcards.review_practice', 'Review cards needing practice'), " (", remaining, ")"), !noneAvailable && /*#__PURE__*/React.createElement("button", {
      type: "button",
      className: buttonClass,
      onClick: () => restartFlashcardRound(null)
    }, flashcardText('flashcards.start_again', 'Start again')), /*#__PURE__*/React.createElement("button", {
      type: "button",
      className: buttonClass,
      onClick: closeInteractiveFlashcards
    }, flashcardText('common.done', 'Done'))));
  }
  function handleFlashcardFlipButton(e) {
    stopFlashcardControl(e);
    setIsFlashcardFlipped(!isFlashcardFlipped);
  }
  function handleEditCurrentFlashcard(e) {
    stopFlashcardControl(e);
    if (!currentFlashcardItem) return;
    setIsFlashcardEditDrawerOpen(true);
  }
  function handleCloseFlashcardEditDrawer(e) {
    stopFlashcardControl(e);
    setIsFlashcardEditDrawerOpen(false);
    var owner = glossaryViewSessionRef.current;
    clearTimeout(flashcardFocusTimerRef.current);
    flashcardFocusTimerRef.current = setTimeout(function () {
      if (!isGlossaryViewCurrent(owner)) return;
      try {
        if (flashcardEditButtonRef.current && typeof flashcardEditButtonRef.current.focus === 'function') {
          flashcardEditButtonRef.current.focus();
        }
      } catch (_e) {}
    }, 0);
  }
  function handleFlashcardEditDrawerKeyDown(e) {
    if (!e) return;
    if (typeof e.stopPropagation === 'function') e.stopPropagation();
    if (e.key === 'Escape') {
      if (e.defaultPrevented || e.isComposing || e.nativeEvent?.isComposing || e.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey) return;
      handleCloseFlashcardEditDrawer(e);
      return;
    }
    if (e.key !== 'Tab' || e.ctrlKey || e.metaKey || e.altKey || e.isComposing || e.nativeEvent?.isComposing || e.keyCode === 229) return;
    var drawer = flashcardEditDrawerRef.current;
    if (!drawer || typeof drawer.querySelectorAll !== 'function') return;
    var focusable = Array.prototype.slice.call(drawer.querySelectorAll('button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])')).filter(isGlossaryFocusableVisible);
    if (!focusable.length) return;
    var first = focusable[0];
    var last = focusable[focusable.length - 1];
    if (document.activeElement === drawer) {
      e.preventDefault();
      (e.shiftKey ? last : first).focus();
    } else if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }
  function handleOpenCurrentFlashcardInGlossary(e) {
    stopFlashcardControl(e);
    stopGlossarySavedAudio(true);
    setIsFlashcardEditDrawerOpen(false);
    setIsInteractiveFlashcards(false);
    if (!isEditingGlossary) setIsEditingGlossary(true);
    if (currentFlashcardItem.term && typeof setGlossarySearchTerm === 'function') setGlossarySearchTerm(currentFlashcardItem.term);
  }
  function closeInteractiveFlashcards(e) {
    handleCloseInteractiveFlashcards(e);
  }
  function handleCloseInteractiveFlashcards(e) {
    stopFlashcardControl(e);
    stopGlossarySavedAudio(true);
    setIsFlashcardEditDrawerOpen(false);
    flashcardNavigationRef.current += 1;
    clearTimeout(flashcardMoveTimerRef.current);
    if (typeof closeInteractiveFlashcardsProp === 'function') closeInteractiveFlashcardsProp();
  }
  function handleFlashcardDialogKeyDown(e) {
    containModalFocus(e, flashcardDialogRef.current, closeInteractiveFlashcards);
    if (!e || e.defaultPrevented || isFlashcardEditDrawerOpen || flashcardSummary) return;
    if (e.isComposing || e.nativeEvent?.isComposing || e.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
    var target = e.target;
    var tag = target && target.tagName ? String(target.tagName).toUpperCase() : '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target && (target.isContentEditable || typeof target.closest === 'function' && target.closest('[contenteditable="true"], [contenteditable=""]'))) return;
    if (target && typeof target.closest === 'function' && target.closest('[data-flashcard-progress-dots], [data-flashcard-meanings]')) return;
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      var dir = flashcardDialogRef.current && flashcardDialogRef.current.ownerDocument?.defaultView?.getComputedStyle(flashcardDialogRef.current).direction;
      if (!dir) dir = (flashcardDialogRef.current?.closest('[dir]') || document.documentElement).getAttribute('dir');
      var isRtl = dir === 'rtl';
      var forward = isRtl ? e.key === 'ArrowLeft' : e.key === 'ArrowRight';
      if (forward) {
        if (!flashcardRoundLast) goToNextReviewCard(e);
      } else {
        if (flashcardRoundPosition > 0) goToPreviousReviewCard(e);
      }
      return;
    }
    if (e.key === ' ' && tag !== 'BUTTON' && tag !== 'A' && tag !== 'SUMMARY') {
      e.preventDefault();
      setIsFlashcardFlipped(!isFlashcardFlipped);
      return;
    }
    var lowerKey = typeof e.key === 'string' ? e.key.toLowerCase() : '';
    if ((lowerKey === 'a' || lowerKey === 'p') && typeof handleCardAudioSequence === 'function') {
      e.preventDefault();
      handleCardAudioSequence();
      return;
    }
    if (lowerKey === 'g') {
      markFlashcardConfidence('known', e);
      return;
    }
    if (lowerKey === 'r') {
      markFlashcardConfidence('learning', e);
      return;
    }
    if (isFlashcardQuizMode && isFlashcardFlipped && !quizSelectedOption && !(currentFlashcardKey && Object.prototype.hasOwnProperty.call(quizAnsweredMap, currentFlashcardKey)) && /^[1-4]$/.test(e.key)) {
      var optIdx = Number(e.key) - 1;
      if (optIdx >= 0 && optIdx < effectiveFlashcardOptions.length) {
        e.preventDefault();
        handleReviewedQuizOption(e, effectiveFlashcardOptions[optIdx]);
      }
      return;
    }
    if (!isFlashcardQuizMode && (e.key === '1' || e.key === '2')) {
      markFlashcardConfidence(e.key === '1' ? 'known' : 'learning', e);
    }
  }
  function handleProgressDotClick(idx, e) {
    stopFlashcardControl(e);
    if (idx === flashcardIndex) return;
    moveToFlashcardIndex(idx);
  }
  function renderFlashcardProgressDots() {
    if (!flashcardRoundIndices.length) return null;
    // One Tab stop for the dots (it was one per card: 50 cards, 50 Tabs); the
    // arrow keys, Home and End move between them. The current card's dot holds
    // the stop, or the first dot shown when the current card is not in the round.
    var tabStopIdx = flashcardRoundIndices.includes(flashcardIndex) ? flashcardIndex : flashcardRoundIndices[0];
    var onDotsKeyDown = function (e) {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      var step = {
        ArrowRight: 1,
        ArrowDown: 1,
        ArrowLeft: -1,
        ArrowUp: -1
      }[e.key];
      if (!step && e.key !== 'Home' && e.key !== 'End') return;
      var dots = Array.prototype.slice.call(e.currentTarget.querySelectorAll('button'));
      if (!dots.length) return;
      e.preventDefault();
      var direction = e.currentTarget.ownerDocument.defaultView?.getComputedStyle(e.currentTarget).direction;
      if (!direction) direction = (e.currentTarget.closest('[dir]') || document.documentElement).getAttribute('dir');
      var rtl = direction === 'rtl';
      if (rtl && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) step = -step;
      var at = dots.indexOf(document.activeElement);
      var next = e.key === 'Home' ? 0 : e.key === 'End' ? dots.length - 1 : Math.max(0, Math.min(dots.length - 1, (at < 0 ? 0 : at) + step));
      dots[next].focus();
    };
    return /*#__PURE__*/React.createElement("div", {
      role: "group",
      "data-flashcard-progress-dots": "true",
      className: "mt-1.5 flex items-center gap-1.5 overflow-x-auto pb-1 pe-1",
      "aria-label": glossaryProgressLabel,
      onKeyDown: onDotsKeyDown
    }, flashcardRoundIndices.map(function (idx, pos) {
      var item = flashcardDeck[idx];
      var key = getFlashcardReviewKey(item, idx);
      var status = cardStatus(key);
      var isCurrent = idx === flashcardIndex;
      var statusLabel = status === 'known' ? flashcardKnownLabel : status === 'learning' ? flashcardLearningLabel : flashcardPendingLabel;
      var fillClass = status === 'known' ? 'bg-emerald-400 text-emerald-950' : status === 'learning' ? 'bg-amber-400 text-amber-950' : 'bg-white/35 text-white';
      return /*#__PURE__*/React.createElement("button", {
        key: key + '-' + idx,
        type: "button",
        tabIndex: idx === tabStopIdx ? 0 : -1,
        onClick: function (e) {
          handleProgressDotClick(idx, e);
        },
        className: `h-9 w-9 rounded-full shrink-0 flex items-center justify-center transition-all motion-reduce:transition-none  focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950 ${isCurrent ? 'bg-white/15 ring-2 ring-white shadow-lg' : 'hover:bg-white/15'}`,
        "aria-current": isCurrent ? 'step' : undefined,
        "aria-label": `${glossaryProgressLabel} ${pos + 1}: ${item?.term || flashcardTermLabel}, ${statusLabel}`,
        title: `${item?.term || `${flashcardTermLabel} ${pos + 1}`} - ${statusLabel}`
      }, /*#__PURE__*/React.createElement("span", {
        "data-flashcard-dot-status": status || 'unrated',
        className: `h-4 w-4 rounded-full flex items-center justify-center ${fillClass}`
      }, status === 'known' ? /*#__PURE__*/React.createElement(CheckCircle2, {
        size: 11,
        "aria-hidden": "true"
      }) : status === 'learning' ? /*#__PURE__*/React.createElement(RefreshCw, {
        size: 10,
        "aria-hidden": "true"
      }) : null));
    }));
  }
  function renderFlashcardActionBar() {
    var audioActive = isPlaying && playingContentId === 'flashcard-sequence';
    var nextDisabled = !flashcardRoundIndices.length;
    var focusClass = ' focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950';
    return /*#__PURE__*/React.createElement("div", {
      "data-flashcard-action-bar": "true",
      className: "sm:sticky bottom-0 z-40 mt-4 rounded-2xl border border-white/15 bg-slate-950/90 backdrop-blur-xl px-3 py-2.5 shadow-2xl pb-[calc(env(safe-area-inset-bottom)+0.625rem)] no-print print:hidden"
    }, /*#__PURE__*/React.createElement("div", {
      className: "mx-auto max-w-4xl space-y-2.5"
    }, /*#__PURE__*/React.createElement("div", {
      className: "flex flex-wrap items-center justify-center gap-2"
    }, !isFlashcardQuizMode && /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("button", {
      type: "button",
      "aria-pressed": currentFlashcardConfidence === 'known',
      "aria-keyshortcuts": "G 1",
      onClick: e => markFlashcardConfidence('known', e),
      className: `min-h-[44px] inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-bold border transition-all motion-reduce:transition-none ${focusClass} ${currentFlashcardConfidence === 'known' ? 'bg-emerald-300 text-emerald-950 border-emerald-100 shadow-lg' : 'bg-white/10 text-emerald-100 border-emerald-400/40 hover:bg-emerald-500/20'}`
    }, /*#__PURE__*/React.createElement(CheckCircle2, {
      size: 16,
      "aria-hidden": "true"
    }), " ", flashcardKnownLabel), /*#__PURE__*/React.createElement("button", {
      type: "button",
      "aria-pressed": currentFlashcardConfidence === 'learning',
      "aria-keyshortcuts": "R 2",
      onClick: e => markFlashcardConfidence('learning', e),
      className: `min-h-[44px] inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-bold border transition-all motion-reduce:transition-none ${focusClass} ${currentFlashcardConfidence === 'learning' ? 'bg-amber-400 text-slate-900 border-amber-200 shadow-lg' : 'bg-white/10 text-amber-100 border-amber-400/40 hover:bg-amber-500/20'}`
    }, /*#__PURE__*/React.createElement(RefreshCw, {
      size: 16,
      "aria-hidden": "true"
    }), " ", flashcardLearningLabel)), /*#__PURE__*/React.createElement("button", {
      type: "button",
      "aria-pressed": isFlashcardFlipped,
      onClick: handleFlashcardFlipButton,
      className: `min-h-[44px] inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-bold bg-white/10 text-white border border-white/20 hover:bg-white/20 transition-all motion-reduce:transition-none ${focusClass}`
    }, /*#__PURE__*/React.createElement(RefreshCw, {
      size: 16,
      "aria-hidden": "true"
    }), " ", isFlashcardFlipped ? flashcardTermLabel : flashcardDefinitionLabel), isTeacherMode && flashcardMode === 'standard' && /*#__PURE__*/React.createElement("button", {
      type: "button",
      ref: flashcardEditButtonRef,
      "aria-expanded": isFlashcardEditDrawerOpen,
      "aria-controls": "flashcard-edit-drawer",
      onClick: handleEditCurrentFlashcard,
      className: `min-h-[44px] inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-bold bg-blue-50 text-blue-900 border border-blue-200 hover:bg-white transition-all motion-reduce:transition-none ${focusClass}`
    }, /*#__PURE__*/React.createElement(Pencil, {
      size: 16,
      "aria-hidden": "true"
    }), " ", glossaryText('glossary.edit_term', 'Edit term'))), /*#__PURE__*/React.createElement("div", {
      className: "grid grid-cols-2 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2"
    }, /*#__PURE__*/React.createElement("button", {
      type: "button",
      onClick: goToPreviousReviewCard,
      disabled: flashcardRoundPosition <= 0,
      className: `min-h-[44px] flex items-center justify-center gap-2 px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 text-white font-bold transition-colors motion-reduce:transition-none disabled:opacity-30 disabled:cursor-not-allowed ${focusClass}`,
      "aria-label": glossaryText('common.prev_flashcard', 'Previous Flashcard'),
      "data-help-key": "flashcard_prev"
    }, /*#__PURE__*/React.createElement(ArrowDown, {
      className: "rotate-90",
      size: 20,
      "aria-hidden": "true"
    }), " ", /*#__PURE__*/React.createElement("span", {
      className: "hidden sm:inline"
    }, glossaryText('flashcards.previous', 'Previous'))), /*#__PURE__*/React.createElement("button", {
      type: "button",
      "aria-keyshortcuts": "A P",
      onClick: handleCardAudioSequence,
      className: `col-span-2 order-first sm:col-span-1 sm:order-none justify-center min-h-[52px] px-6 sm:px-8 py-3 rounded-full shadow-[0_0_20px_rgba(234,179,8,0.35)] hover:scale-105 motion-reduce:hover:scale-100 transition-all motion-reduce:transition-none flex items-center gap-3 font-bold text-base sm:text-lg ${focusClass} ${audioActive ? 'bg-red-600 hover:bg-red-700 text-white ring-4 ring-red-300/30' : 'bg-yellow-500 hover:bg-yellow-400 text-slate-900'}`,
      title: glossaryText('common.play_audio_sequence', 'Play Audio Sequence (Front & Back)'),
      "aria-label": audioActive ? glossaryText('flashcards.stop', 'Stop') : glossaryText('flashcards.play_card', 'Play Card'),
      "data-help-key": "flashcard_play_sequence"
    }, audioActive ? /*#__PURE__*/React.createElement(StopCircle, {
      size: 24,
      className: "fill-current animate-pulse motion-reduce:animate-none",
      "aria-hidden": "true"
    }) : /*#__PURE__*/React.createElement(Volume2, {
      size: 24,
      className: "fill-current",
      "aria-hidden": "true"
    }), audioActive ? glossaryText('flashcards.stop', 'Stop') : glossaryText('flashcards.play_card', 'Play Card')), /*#__PURE__*/React.createElement("button", {
      type: "button",
      onClick: e => goToNextReviewCard(e),
      disabled: nextDisabled,
      className: `min-h-[44px] flex items-center justify-center gap-2 px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 text-white font-bold transition-colors motion-reduce:transition-none disabled:opacity-30 disabled:cursor-not-allowed ${focusClass}`,
      "aria-label": flashcardRoundLast ? flashcardText('flashcards.finish_round', 'Finish round') : glossaryText('common.next_flashcard', 'Next Flashcard'),
      "data-help-key": "flashcard_next"
    }, /*#__PURE__*/React.createElement("span", {
      className: flashcardRoundLast ? '' : 'hidden sm:inline'
    }, flashcardRoundLast ? flashcardText('flashcards.finish_round', 'Finish round') : glossaryText('flashcards.next', 'Next')), " ", /*#__PURE__*/React.createElement(ArrowDown, {
      className: "-rotate-90",
      size: 20,
      "aria-hidden": "true"
    }))), /*#__PURE__*/React.createElement("p", {
      "data-flashcard-kbd-hint": "true",
      className: "hidden sm:block text-center text-xs text-slate-200"
    }, isFlashcardQuizMode ? glossaryText('flashcards.keyboard_hint_quiz', '← / → Navigate · 1–4 Answer · A audio · G got it · R review · Esc Close') : glossaryText('flashcards.keyboard_hint_study', '← / → Navigate · Space flip · A audio · G got it · R review · Esc Close'))));
  }
  function renderFlashcardEditDrawer() {
    if (!isTeacherMode || !isFlashcardEditDrawerOpen || !currentFlashcardItem) return null;
    var fieldClass = 'w-full rounded-lg border border-slate-300 px-3 py-2  focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 resize-y';
    var drawerButtonFocus = ' focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2';
    var defLang = glossaryFieldLanguage(generatedContent, currentFlashcardItem, 'definition');
    return /*#__PURE__*/React.createElement("div", {
      className: "fixed inset-0 z-[270] pointer-events-none"
    }, /*#__PURE__*/React.createElement("button", {
      type: "button",
      tabIndex: -1,
      className: "absolute inset-0 bg-slate-950/40 pointer-events-auto",
      onClick: handleCloseFlashcardEditDrawer,
      "aria-label": t('common.close')
    }), /*#__PURE__*/React.createElement("aside", {
      id: "flashcard-edit-drawer",
      ref: flashcardEditDrawerRef,
      role: "dialog",
      "aria-modal": "true",
      "aria-labelledby": "flashcard-edit-title",
      onKeyDown: handleFlashcardEditDrawerKeyDown,
      className: "allo-docsuite absolute end-0 top-0 h-full w-full max-w-md bg-white text-slate-800 shadow-2xl pointer-events-auto p-5 overflow-y-auto animate-in slide-in-from-right-8 duration-200 motion-reduce:animate-none motion-reduce:transition-none",
      onClick: e => e.stopPropagation(),
      onMouseDown: e => e.stopPropagation()
    }, /*#__PURE__*/React.createElement("div", {
      className: "flex items-start justify-between gap-3 mb-5"
    }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("p", {
      "data-drawer-kicker": "true",
      className: "text-xs font-black uppercase tracking-widest text-blue-700"
    }, t('common.edit')), /*#__PURE__*/React.createElement("h3", {
      id: "flashcard-edit-title",
      className: "text-xl font-black text-slate-900"
    }, t('common.edit'), " ", flashcardTermLabel.toLowerCase())), /*#__PURE__*/React.createElement("button", {
      type: "button",
      "data-drawer-close": "true",
      onClick: handleCloseFlashcardEditDrawer,
      className: `min-w-11 min-h-11 inline-flex items-center justify-center p-2 rounded-full bg-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${drawerButtonFocus}`,
      "aria-label": t('common.close')
    }, /*#__PURE__*/React.createElement(X, {
      size: 20,
      "aria-hidden": "true"
    }))), /*#__PURE__*/React.createElement("div", {
      className: "space-y-4"
    }, /*#__PURE__*/React.createElement("label", {
      className: "block"
    }, /*#__PURE__*/React.createElement("span", {
      className: "block text-xs font-black uppercase tracking-widest text-slate-600 mb-1"
    }, flashcardTermLabel), /*#__PURE__*/React.createElement("textarea", _extends({}, glossaryLanguageAttrs(glossaryFieldLanguage(generatedContent, currentFlashcardItem, 'term')), {
      ref: flashcardEditFirstFieldRef,
      value: currentFlashcardItem.term || '',
      onChange: e => handleGlossaryChange(flashcardIndex, 'term', e.target.value),
      rows: getRows(currentFlashcardItem.term, 24),
      className: `${fieldClass} text-base font-bold`
    }))), /*#__PURE__*/React.createElement("div", {
      className: "grid grid-cols-2 gap-2"
    }, /*#__PURE__*/React.createElement("label", {
      className: "block"
    }, /*#__PURE__*/React.createElement("span", {
      className: "block text-xs font-black uppercase tracking-widest text-slate-600 mb-1"
    }, glossaryText('glossary.vocab_tier_label', 'Vocabulary tier')), /*#__PURE__*/React.createElement("select", {
      value: currentFlashcardItem.tier || '',
      onChange: e => handleGlossaryChange(flashcardIndex, 'tier', e.target.value),
      className: "w-full rounded-lg border border-slate-300 px-2.5 py-2 text-sm font-bold focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 bg-white"
    }, /*#__PURE__*/React.createElement("option", {
      value: ""
    }, t('glossary.edit_tier_placeholder')), /*#__PURE__*/React.createElement("option", {
      value: "Academic"
    }, t('glossary.edit_tier_academic')), /*#__PURE__*/React.createElement("option", {
      value: "Domain-Specific"
    }, t('glossary.edit_tier_domain')), /*#__PURE__*/React.createElement("option", {
      value: "Core"
    }, glossaryText('glossary.edit_tier_core', 'Core (everyday) vocabulary')))), /*#__PURE__*/React.createElement("label", {
      className: "block"
    }, /*#__PURE__*/React.createElement("span", {
      className: "block text-xs font-black uppercase tracking-widest text-slate-600 mb-1"
    }, glossaryText('glossary.pos_label', 'Part of speech')), /*#__PURE__*/React.createElement("select", {
      "data-glossary-drawer-pos": true,
      value: currentFlashcardItem.pos || '',
      onChange: e => handleGlossaryChange(flashcardIndex, 'pos', e.target.value || undefined),
      className: "w-full rounded-lg border border-slate-300 px-2.5 py-2 text-sm font-bold focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 bg-white"
    }, /*#__PURE__*/React.createElement("option", {
      value: ""
    }, glossaryText('glossary.pos_auto', 'Auto / none')), GLOSSARY_POS_OPTIONS.map(p => /*#__PURE__*/React.createElement("option", {
      key: p,
      value: p
    }, p))))), renderGlossaryPronunciationEditor(currentFlashcardItem, flashcardIndex, true), /*#__PURE__*/React.createElement("label", {
      className: "block"
    }, /*#__PURE__*/React.createElement("span", {
      className: "block text-xs font-black uppercase tracking-widest text-slate-600 mb-1"
    }, flashcardDefinitionLabel), /*#__PURE__*/React.createElement("textarea", _extends({}, glossaryLanguageAttrs(defLang), {
      value: currentFlashcardItem.def || '',
      onChange: e => changeGlossaryDefinition(flashcardIndex, e.target.value, currentFlashcardItem),
      rows: getRows(currentFlashcardItem.def, 42),
      className: `${fieldClass} text-sm leading-relaxed`
    }))), /*#__PURE__*/React.createElement("label", {
      className: "block"
    }, /*#__PURE__*/React.createElement("span", {
      className: "block text-xs font-black uppercase tracking-widest text-slate-600 mb-1"
    }, glossaryText('glossary.example_sentence_label', 'Example sentence')), /*#__PURE__*/React.createElement("textarea", _extends({
      "data-glossary-drawer-example": true
    }, glossaryLanguageAttrs(defLang), {
      value: currentFlashcardItem.example || '',
      onChange: e => handleGlossaryChange(flashcardIndex, 'example', e.target.value ? e.target.value : undefined),
      rows: getRows(currentFlashcardItem.example, 42),
      placeholder: glossaryText('glossary.example_sentence_placeholder', 'Write a sentence using this word…'),
      className: `${fieldClass} text-sm leading-relaxed`
    }))), /*#__PURE__*/React.createElement("label", {
      className: "block"
    }, /*#__PURE__*/React.createElement("span", {
      className: "block text-xs font-black uppercase tracking-widest text-slate-600 mb-1"
    }, glossaryText('glossary.context_sentence_label', 'In the text')), /*#__PURE__*/React.createElement("textarea", _extends({
      "data-glossary-drawer-context": true
    }, glossaryLanguageAttrs(defLang), {
      value: currentFlashcardItem.contextSentence || '',
      onChange: e => handleGlossaryChange(flashcardIndex, 'contextSentence', e.target.value ? e.target.value : undefined),
      rows: getRows(currentFlashcardItem.contextSentence, 42),
      placeholder: glossaryText('glossary.context_sentence_placeholder', 'Sentence from the source text…'),
      className: `${fieldClass} text-sm leading-relaxed`
    }))), /*#__PURE__*/React.createElement("label", {
      className: "block"
    }, /*#__PURE__*/React.createElement("span", {
      className: "block text-xs font-black uppercase tracking-widest text-slate-600 mb-1"
    }, t('glossary.etymology_label') || t('glossary.etymology_roots_label')), /*#__PURE__*/React.createElement("textarea", _extends({}, glossaryLanguageAttrs(defLang), {
      value: currentFlashcardOrigin.text || currentFlashcardItem.etymology || '',
      onChange: e => handleGlossaryChange(flashcardIndex, 'etymology', e.target.value),
      rows: getRows(currentFlashcardOrigin.text || currentFlashcardItem.etymology, 42),
      className: `${fieldClass} text-sm leading-relaxed`
    })))), /*#__PURE__*/React.createElement("div", {
      className: "mt-6 flex flex-col sm:flex-row gap-2"
    }, /*#__PURE__*/React.createElement("button", {
      type: "button",
      "data-drawer-done": "true",
      onClick: handleCloseFlashcardEditDrawer,
      className: `min-h-[44px] flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-blue-700 text-white px-4 py-2.5 text-sm font-bold hover:bg-blue-800 ${drawerButtonFocus}`
    }, /*#__PURE__*/React.createElement(CheckCircle2, {
      size: 16,
      "aria-hidden": "true"
    }), " ", t('common.done')), /*#__PURE__*/React.createElement("button", {
      type: "button",
      "data-drawer-open-glossary": "true",
      onClick: handleOpenCurrentFlashcardInGlossary,
      className: `min-h-[44px] flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-slate-100 text-slate-800 px-4 py-2.5 text-sm font-bold hover:bg-slate-200 ${drawerButtonFocus}`
    }, /*#__PURE__*/React.createElement(Search, {
      size: 16,
      "aria-hidden": "true"
    }), " ", glossaryText('glossary.open_in_glossary', 'Show in glossary')))));
  }
  React.useEffect(function () {
    if (wordSearchPathTimerRef.current) clearTimeout(wordSearchPathTimerRef.current);
    setWordSearchStart(null);
    setWordSearchActive({
      r: 0,
      c: 0
    });
    setWordSearchPath([]);
    setWordSearchFoundWords(new Set());
    setWordSearchAnnouncement('');
    return function () {
      if (wordSearchPathTimerRef.current) clearTimeout(wordSearchPathTimerRef.current);
    };
  }, [gameData]);
  function wordSearchCellKey(r, c) {
    return String(r) + '-' + String(c);
  }
  function wordSearchPathBetween(start, end) {
    if (!start || !end || start.r !== end.r && start.c !== end.c) return [];
    var rowStep = start.r === end.r ? 0 : end.r > start.r ? 1 : -1;
    var colStep = start.c === end.c ? 0 : end.c > start.c ? 1 : -1;
    var length = Math.max(Math.abs(end.r - start.r), Math.abs(end.c - start.c));
    var path = [];
    for (var i = 0; i <= length; i += 1) path.push(wordSearchCellKey(start.r + rowStep * i, start.c + colStep * i));
    return path;
  }
  function wordSearchPathsMatch(first, second) {
    if (!Array.isArray(first) || first.length !== second.length) return false;
    var forward = first.every(function (key, index) {
      return key === second[index];
    });
    var reverse = first.every(function (key, index) {
      return key === second[second.length - index - 1];
    });
    return forward || reverse;
  }
  function isWordSearchFoundCell(key) {
    var found = false;
    wordSearchFoundWords.forEach(function (word) {
      if (gameData && gameData.wordLocations && Array.isArray(gameData.wordLocations[word]) && gameData.wordLocations[word].includes(key)) found = true;
    });
    return found;
  }
  function finishWordSearchPath(start, end) {
    var path = wordSearchPathBetween(start, end);
    if (!path.length) {
      setWordSearchStart(end);
      setWordSearchPath([wordSearchCellKey(end.r, end.c)]);
      setWordSearchAnnouncement(glossaryText('glossary.word_search_pick_end', 'Choose an ending letter in the same row or column. A new starting letter is selected.'));
      return;
    }
    var entries = Object.entries(gameData && gameData.wordLocations ? gameData.wordLocations : {});
    var match = entries.find(function (entry) {
      return wordSearchPathsMatch(entry[1], path);
    });
    setWordSearchPath(path);
    setWordSearchStart(null);
    if (match && !wordSearchFoundWords.has(match[0])) {
      var nextFound = new Set(wordSearchFoundWords);
      nextFound.add(match[0]);
      setWordSearchFoundWords(nextFound);
      var total = Array.isArray(gameData.words) ? gameData.words.length : entries.length;
      var complete = total > 0 && nextFound.size === total;
      setWordSearchAnnouncement(complete ? glossaryText('glossary.word_search_announce.complete', 'Word search complete. You found all {total} words.', {
        total: total
      }) : glossaryText('glossary.word_search_announce.found', 'Found {word}. {count} of {total} words.', {
        word: match[0],
        count: nextFound.size,
        total: total
      }));
      if (typeof playSound === 'function') playSound('correct');
      if (typeof addToast === 'function') addToast(t('glossary.word_search_notifications.found', {
        word: match[0]
      }), 'success');
      if (typeof handleScoreUpdate === 'function') handleScoreUpdate(nextFound.size * 5, 'Word Search Find', generatedContent?.id ? `${generatedContent.id}:word-search` : null);
      if (complete && typeof handleGameCompletion === 'function') handleGameCompletion('wordSearch', {
        score: nextFound.size * 5,
        correctCount: nextFound.size,
        totalItems: total,
        isPerfect: true
      });
    } else if (match) {
      setWordSearchAnnouncement(glossaryText('glossary.word_search_already_found', '{word} was already found.', {
        word: match[0]
      }));
    } else {
      setWordSearchAnnouncement(glossaryText('glossary.word_search_not_a_word', 'That path is not one of the listed words. Try another start and end.'));
      if (typeof playSound === 'function') playSound('incorrect');
    }
    if (wordSearchPathTimerRef.current) clearTimeout(wordSearchPathTimerRef.current);
    wordSearchPathTimerRef.current = setTimeout(function () {
      setWordSearchPath([]);
    }, 650);
  }
  function submitWordSearchCell(r, c) {
    if (wordSearchPathTimerRef.current) clearTimeout(wordSearchPathTimerRef.current);
    var next = {
      r: r,
      c: c
    };
    setWordSearchActive(next);
    if (!wordSearchStart) {
      setWordSearchStart(next);
      setWordSearchPath([wordSearchCellKey(r, c)]);
      setWordSearchAnnouncement(glossaryText('glossary.word_search_start_selected', 'Starting letter selected at row {row}, column {col}. Choose the last letter.', {
        row: r + 1,
        col: c + 1
      }));
      return;
    }
    if (wordSearchStart.r === r && wordSearchStart.c === c) {
      setWordSearchStart(null);
      setWordSearchPath([]);
      setWordSearchAnnouncement(glossaryText('glossary.word_search_announce.cancelled', 'Selection cancelled.'));
      return;
    }
    finishWordSearchPath(wordSearchStart, next);
  }
  function handleWordSearchGridKeyDown(event) {
    if (event.isComposing || event.nativeEvent?.isComposing || event.keyCode === 229 || event.ctrlKey || event.metaKey || event.altKey) return;
    if (!gameData || !Array.isArray(gameData.grid) || !gameData.grid.length) return;
    var maxRow = gameData.grid.length - 1;
    var maxCol = gameData.grid[0].length - 1;
    var next = {
      r: wordSearchActive.r,
      c: wordSearchActive.c
    };
    if (event.key === 'ArrowRight') next.c = Math.max(0, Math.min(maxCol, next.c + (gameData.isRtl ? -1 : 1)));else if (event.key === 'ArrowLeft') next.c = Math.max(0, Math.min(maxCol, next.c + (gameData.isRtl ? 1 : -1)));else if (event.key === 'ArrowDown') next.r = Math.min(maxRow, next.r + 1);else if (event.key === 'ArrowUp') next.r = Math.max(0, next.r - 1);else if (event.key === 'Home') next.c = 0;else if (event.key === 'End') next.c = maxCol;else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      submitWordSearchCell(wordSearchActive.r, wordSearchActive.c);
      return;
    } else if (event.key === 'Escape') {
      if (event.isComposing || event.nativeEvent?.isComposing || event.keyCode === 229) return;
      event.preventDefault();
      setWordSearchStart(null);
      setWordSearchPath([]);
      setWordSearchAnnouncement(glossaryText('glossary.word_search_announce.cancelled', 'Selection cancelled.'));
      return;
    } else return;
    event.preventDefault();
    setWordSearchActive(next);
    setWordSearchAnnouncement(glossaryText('glossary.word_search_position', 'Row {row}, column {col}: {letter}', {
      row: next.r + 1,
      col: next.c + 1,
      letter: gameData.grid[next.r][next.c]
    }));
  }
  function handleToggleFlashcardQuizMode() {
    // Switching between flip and quiz keeps the student's ratings, card and
    // focus. It used to restart the round: every rating was wiped and focus
    // jumped to Close, so pressing Enter again closed the deck.
    flashcardNavigationRef.current += 1;
    clearTimeout(flashcardMoveTimerRef.current);
    setFlashcardSummary(false);
    setQuizSelectedOption(null);
    setIsFlashcardQuizMode(!isFlashcardQuizMode);
    setFlashcardScore(0);
    setIsFlashcardFlipped(false);
    setFlashcardOptions([]);
    setFlashcardFeedback(null);
  }
  // Search feedback and selection describe the same data shown by the host.
  // Keep the visible result count immediate, but wait for typing to settle
  // before announcing it. Selection always covers the complete glossary.
  var glossarySearchInputRef = React.useRef(null);
  var glossaryAllWords = Array.isArray(generatedContent?.data) ? generatedContent.data : [];
  var glossaryResultCount = Array.isArray(filteredGlossaryData) ? filteredGlossaryData.length : 0;
  var glossaryTotalCount = glossaryAllWords.length;
  var glossarySelectedCount = glossaryAllWords.filter(function (item) {
    return item && item.isSelected !== false && item.selected !== false;
  }).length;
  var glossaryAllSelected = glossaryTotalCount > 0 && glossarySelectedCount === glossaryTotalCount;
  var glossarySomeSelected = glossarySelectedCount > 0 && !glossaryAllSelected;
  var glossaryHasFilters = !!String(glossarySearchTerm || '').trim() || glossaryFilter === 'academic' || glossaryFilter === 'domain' || glossaryFilter === 'core';
  var glossaryResultText = glossaryText('glossary.result_count', '{shown} of {total} words', {
    shown: glossaryResultCount,
    total: glossaryTotalCount
  });
  var [glossarySearchAnnouncement, setGlossarySearchAnnouncement] = React.useState('');
  var portableStudyKey = 'alloflow:glossary-study:' + String(generatedContent?.id ?? 'default');
  var glossaryStudyStorageKey = glossaryInstance ? 'alloflow:glossary-study:' + activityResourceKey : portableStudyKey;
  var [glossaryInlineStudy, setGlossaryInlineStudy] = React.useState(false);
  var [glossaryStudyFilter, setGlossaryStudyFilter] = React.useState('all');
  var [glossaryRevealedKeys, setGlossaryRevealedKeys] = React.useState(function () {
    return new Set();
  });
  var [zoomedGlossaryImage, setZoomedGlossaryImage] = React.useState(null);
  var glossaryImageLightboxRef = React.useRef(null);
  var glossaryImageLightboxCloseRef = React.useRef(null);
  var closeGlossaryImageLightbox = React.useCallback(function () {
    setZoomedGlossaryImage(function (prev) {
      var opener = prev && prev.opener;
      if (opener && opener.isConnected && typeof opener.focus === 'function') {
        setTimeout(function () {
          try {
            if (opener.isConnected) opener.focus();
          } catch (_) {}
        }, 0);
      }
      return null;
    });
  }, []);
  var glossaryLightboxOpen = !!zoomedGlossaryImage;
  React.useEffect(function () {
    if (!glossaryLightboxOpen) return;
    if (glossaryImageLightboxCloseRef.current) glossaryImageLightboxCloseRef.current.focus();else if (glossaryImageLightboxRef.current) glossaryImageLightboxRef.current.focus();
  }, [glossaryLightboxOpen]);
  React.useEffect(function () {
    if (activeView && activeView !== 'glossary') return undefined;
    if (typeof window === 'undefined' || typeof window.addEventListener !== 'function') return undefined;
    function onGlossaryKeyDown(e) {
      if (!e || e.defaultPrevented || e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return;
      if (isInteractiveFlashcards || glossaryLightboxOpen || phonicsData) return;
      var tEl = e.target;
      var tag = tEl && tEl.tagName ? String(tEl.tagName).toUpperCase() : '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || tEl && tEl.isContentEditable) return;
      if (glossarySearchInputRef.current && typeof glossarySearchInputRef.current.focus === 'function') {
        e.preventDefault();
        glossarySearchInputRef.current.focus();
      }
    }
    window.addEventListener('keydown', onGlossaryKeyDown);
    return function () {
      window.removeEventListener('keydown', onGlossaryKeyDown);
    };
  }, [activeView, isInteractiveFlashcards, glossaryLightboxOpen, !!phonicsData]);
  var [glossaryStudyMarks, setGlossaryStudyMarks] = React.useState(function () {
    try {
      var st = _glStudentStorage();
      return readGlossaryMarks(st, glossaryStudyStorageKey, portableStudyKey);
    } catch (_) {
      return {};
    }
  });
  React.useEffect(function () {
    setGlossaryInlineStudy(false);
    setGlossaryStudyFilter('all');
    setGlossaryRevealedKeys(new Set());
    setZoomedGlossaryImage(null);
    try {
      var st = _glStudentStorage();
      setGlossaryStudyMarks(readGlossaryMarks(st, glossaryStudyStorageKey, portableStudyKey));
    } catch (_) {
      setGlossaryStudyMarks({});
    }
  }, [glossaryStudyStorageKey, duplicateGlossary]);
  // Match inline self-ratings by meaning when the host restores or reorders a resource.
  React.useEffect(function () {
    if (reviewResource?.version !== 2) return;
    var marks = {};
    flashcardDeck.forEach(function (item, idx) {
      var mark = reviewEvidence.get(glossaryEvidenceKey(item, idx))?.study;
      if (mark === 'got-it' || mark === 'review') marks[getGlossaryEntryKey(item, idx)] = mark;
    });
    setGlossaryStudyMarks(marks);
  }, [glossaryStudyStorageKey, duplicateGlossary, reviewResource, generatedContent?.data]);
  React.useEffect(function () {
    if (isEditingGlossary && glossaryInlineStudy) setGlossaryInlineStudy(false);
    if (isEditingGlossary && zoomedGlossaryImage) setZoomedGlossaryImage(null);
  }, [isEditingGlossary, glossaryInlineStudy, zoomedGlossaryImage]);
  function toggleGlossaryReveal(entryKey) {
    setGlossaryRevealedKeys(function (prev) {
      var next = new Set(prev);
      if (next.has(entryKey)) next.delete(entryKey);else next.add(entryKey);
      return next;
    });
  }
  function renderGlossaryCheckCue(item, idx) {
    var entry = reviewEvidence.get(glossaryEvidenceKey(item, idx));
    if (!Array.isArray(entry?.cards)) return null;
    var missed = entry.cards.filter(c => c && c.correct === false && typeof c.language === 'string' && c.target && c.target === glossaryCheckTarget(item, c.language));
    if (!missed.length) return null;
    return /*#__PURE__*/React.createElement("span", {
      "data-glossary-check-cue": true,
      className: "rounded-lg bg-amber-50 text-amber-900 px-3 py-2 text-xs font-bold"
    }, glossaryText('glossary.study_quiz_review', 'Review your last quiz miss in {decks}.', {
      decks: missed.map(c => c.language || glossaryText('glossary.study_definition_deck', 'the definition deck')).join(', ')
    }));
  }
  function markGlossaryStudy(entryKey, status) {
    var next = {
      ...glossaryStudyMarks
    };
    if (next[entryKey] === status) delete next[entryKey];else next[entryKey] = status;
    setGlossaryStudyMarks(next);
    try {
      var st = _glStudentStorage();
      if (st) st.setItem(glossaryStudyStorageKey, JSON.stringify(next));
    } catch (_) {}
    syncGlossaryMasteryToResponses({
      studyKey: entryKey,
      study: next[entryKey]
    });
  }
  function resetGlossaryStudyMarks() {
    setGlossaryStudyMarks({});
    setGlossaryStudyFilter('all');
    setGlossaryRevealedKeys(new Set());
    try {
      var st = _glStudentStorage();
      if (glossaryInstance) st?.setItem(glossaryStudyStorageKey, '{}');else st?.removeItem(glossaryStudyStorageKey);
    } catch (_) {}
    syncGlossaryMasteryToResponses({
      resetStudy: true
    });
    if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
      window.requestAnimationFrame(function () {
        try {
          var active = document.activeElement;
          if (!active || active === document.body || !active.isConnected) {
            var allBtn = document.querySelector('[data-glossary-study-filter="all"]');
            if (allBtn && typeof allBtn.focus === 'function') allBtn.focus();
          }
        } catch (_) {}
      });
    }
  }
  var glossaryStudyActive = glossaryInlineStudy && !isEditingGlossary;
  var glossaryStudyGotItCount = filteredGlossaryData.filter(function (item) {
    return glossaryStudyMarks[getGlossaryEntryKey(item, item._originalIdx)] === 'got-it';
  }).length;
  var glossaryStudyReviewCount = filteredGlossaryData.filter(function (item) {
    return glossaryStudyMarks[getGlossaryEntryKey(item, item._originalIdx)] === 'review';
  }).length;
  var glossaryVisibleRows = glossaryStudyActive && glossaryStudyFilter !== 'all' ? filteredGlossaryData.filter(function (item) {
    return glossaryStudyMarks[getGlossaryEntryKey(item, item._originalIdx)] === glossaryStudyFilter;
  }) : filteredGlossaryData;
  var glossaryIllustratedRows = glossaryVisibleRows.filter(function (item) {
    return !!(item && item.image);
  });
  var activeGlossarySearchQuery = !isEditingGlossary ? glossarySearchTerm : '';
  var glossaryAllVisibleRevealed = glossaryVisibleRows.length > 0 && glossaryVisibleRows.every(function (item) {
    return glossaryRevealedKeys.has(getGlossaryEntryKey(item, item._originalIdx));
  });
  React.useEffect(function () {
    var timer = setTimeout(function () {
      setGlossarySearchAnnouncement(glossaryResultText);
    }, 300);
    return function () {
      clearTimeout(timer);
    };
  }, [glossarySearchTerm, glossaryFilter, glossaryResultText, activityResourceKey]);
  // Students have no vocabulary-type filter or sort, so one left on by the teacher must not hide or reorder their words.
  React.useEffect(function () {
    if (isTeacherMode) return;
    if ((glossaryFilter === 'academic' || glossaryFilter === 'domain' || glossaryFilter === 'core') && typeof handleSetGlossaryFilterToAll === 'function') handleSetGlossaryFilterToAll();
    if (props.glossarySort === 'tier' && typeof props.setGlossarySort === 'function') props.setGlossarySort('lesson');
  }, [isTeacherMode, glossaryFilter, props.glossarySort]);
  function focusGlossarySearch() {
    if (glossarySearchInputRef.current) glossarySearchInputRef.current.focus({
      preventScroll: true
    });
  }
  function clearGlossarySearch() {
    if (typeof setGlossarySearchTerm === 'function') setGlossarySearchTerm('');
    focusGlossarySearch();
  }
  function clearGlossaryFilters() {
    if (typeof handleSetGlossaryFilterToAll === 'function') handleSetGlossaryFilterToAll();
    if (typeof setGlossarySearchTerm === 'function') setGlossarySearchTerm('');
    focusGlossarySearch();
  }
  // ── G6: the phantom "no words match your search" ────────────────────────
  // The old empty state claimed "No terms match this search or vocabulary
  // filter" whenever the table came out empty, including when no search had
  // ever been typed. Three separate things can empty this table and only one
  // of them is a search:
  //
  //   1. A sticky vocabulary filter. `glossaryFilter` lives in the host's
  //      glossary reducer (AlloFlowANTI.txt:8627). It used to survive a tool
  //      switch, a history load and a fresh generation, because `GLOSS_RESET`
  //      had no call site anywhere in the monolith. FIXED in wave 2: the host
  //      now dispatches `GLOSS_RESET` and clears `glossarySearchTerm` when
  //      `generatedContent.id` changes, so causes 1 and 3 can no longer carry
  //      across from a previous glossary. The branches below still matter,
  //      because a filter or search set on THIS glossary can still empty it.
  //   2. A glossary whose entries carry no tier at all. The target-terms
  //      generator at AlloFlowANTI.txt:53891 writes
  //      `tier: <valid> ? <valid> : undefined`, so with a tier filter left on
  //      from a previous glossary, every row is excluded and no search is
  //      involved.
  //   3. A search term the user never typed.
  //      `handleOpenCurrentFlashcardInGlossary` (this file) writes the
  //      flashcard's term into `glossarySearchTerm` when a student opens a
  //      card in the glossary.
  //
  // This version names only the constraints actually in effect, so the word
  // "search" cannot appear unless a non-empty query really is present, and
  // each active constraint gets its own clear action.
  function glossaryEmptyStateInfo() {
    var query = typeof glossarySearchTerm === 'string' ? glossarySearchTerm.trim() : '';
    var allTerms = Array.isArray(generatedContent && generatedContent.data) ? generatedContent.data : [];
    var tierActive = glossaryFilter === 'academic' || glossaryFilter === 'domain' || glossaryFilter === 'core';
    var tierLabel = glossaryFilter === 'academic' ? t('glossary.tier2') || 'Academic vocabulary' : glossaryFilter === 'core' ? glossaryText('glossary.tier_badge_core', 'Everyday vocabulary') : t('glossary.tier3') || 'Subject vocabulary';
    return {
      hasQuery: query.length > 0,
      query: query,
      tierActive: tierActive,
      tierLabel: tierLabel,
      // Every entry missing a tier is a data shape problem, not something the
      // teacher did. Saying "no terms match your filter" would send them
      // hunting for a filter they set correctly.
      tierless: tierActive && allTerms.length > 0 && allTerms.every(function (item) {
        return !item || !item.tier;
      })
    };
  }
  function renderGlossaryEmptyState() {
    var info = glossaryEmptyStateInfo();
    // bg-blue-700 is a base utility, so the dark remap already sets it
    // !important and the hover shade is safe in every theme.
    var clearButton = 'min-h-11 rounded-lg bg-blue-700 px-4 py-2 text-sm font-bold text-white hover:bg-blue-800 focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2';
    if (info.tierless) {
      return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("span", {
        className: "text-sm font-bold text-slate-800"
      }, t('glossary.empty_no_tiers') || 'These terms are not sorted into academic and subject vocabulary yet.'), /*#__PURE__*/React.createElement("button", {
        type: "button",
        onClick: handleSetGlossaryFilterToAll,
        className: clearButton
      }, t('glossary.empty_show_all') || 'Show all terms'));
    }
    if (info.hasQuery && info.tierActive) {
      return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("span", {
        className: "text-sm font-bold text-slate-800"
      }, t('glossary.empty_search_and_filter', {
        query: info.query,
        filter: info.tierLabel
      }) || 'No terms match "' + info.query + '" inside ' + info.tierLabel + '.'), /*#__PURE__*/React.createElement("button", {
        type: "button",
        onClick: clearGlossaryFilters,
        className: clearButton
      }, t('glossary.empty_clear_both') || 'Clear the search and show all terms'));
    }
    if (info.hasQuery) {
      return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("span", {
        className: "text-sm font-bold text-slate-800"
      }, t('glossary.empty_search_only', {
        query: info.query
      }) || 'No terms match "' + info.query + '".'), /*#__PURE__*/React.createElement("button", {
        type: "button",
        onClick: function () {
          if (typeof setGlossarySearchTerm === 'function') setGlossarySearchTerm('');
        },
        className: clearButton
      }, t('glossary.empty_clear_search') || 'Clear the search'));
    }
    if (info.tierActive) {
      return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("span", {
        className: "text-sm font-bold text-slate-800"
      }, t('glossary.empty_filter_only', {
        filter: info.tierLabel
      }) || 'No terms in this glossary are ' + info.tierLabel + '.'), /*#__PURE__*/React.createElement("button", {
        type: "button",
        onClick: handleSetGlossaryFilterToAll,
        className: clearButton
      }, t('glossary.empty_show_all') || 'Show all terms'));
    }
    // Nothing is filtering and the list is still empty: a data problem, and
    // there is no filter to offer to clear.
    return /*#__PURE__*/React.createElement("span", {
      className: "text-sm font-medium text-slate-700"
    }, t('glossary.no_terms'));
  }
  function toggleGlossaryToolPanel(panel) {
    setGlossaryToolsOpen(function (current) {
      return Object.assign({}, current, {
        [panel]: !current[panel]
      });
    });
  }
  // Score against this glossary's own unit/source analysis, not the newest one in the project.
  function relatedGlossarySourceText() {
    var list = Array.isArray(history) ? history : [];
    var find = window.AlloModules?.GlossaryHelpers?.findRelatedHistoryItem;
    var analysis = typeof find === 'function' ? find(list, 'analysis', generatedContent) : list.slice().reverse().find(function (item) {
      return item && item.type === 'analysis';
    });
    return analysis?.data?.originalText || inputText || '';
  }
  function runCurrentGlossaryHealthCheck() {
    if (generatedContent?.type === 'glossary' && Array.isArray(generatedContent?.data)) {
      var sourceText = relatedGlossarySourceText();
      runGlossaryHealthCheck(generatedContent.data, sourceText);
    } else if (typeof addToast === 'function') {
      addToast(t('common.generate_glossary_first') || 'Generate a glossary first', 'info');
    }
  }
  function stopGlossarySavedAudio(clearPlaybackState) {
    glossarySavedAudioSessionRef.current += 1;
    if (clearPlaybackState) stopCardNarration();
    if (cardNarrationMessage) setCardNarrationMessage('');
    if (glossarySavedAudioRef.current) {
      glossarySavedAudioRef.current.pause();
      try {
        glossarySavedAudioRef.current.currentTime = 0;
      } catch (_) {}
      glossarySavedAudioRef.current = null;
    }
    if (clearPlaybackState) {
      if (typeof setIsGeneratingAudio === 'function') setIsGeneratingAudio(false);
      if (typeof setPlayingContentId === 'function') setPlayingContentId(null);
    }
  }
  // A provider error belongs to the card that requested it. Keep the
  // deck mounted, including its focus, current side and review decisions.
  function stopCardNarration() {
    var voice = cardNarrationRef.current;
    cardNarrationRef.current = null;
    if (voice && typeof stopPlayback === 'function' && (voice.pending || voice.id === narrationOwner.current)) stopPlayback();
  }
  function playGlossaryVoice(text, contentId, language) {
    if (typeof handleSpeak !== 'function') return;
    var request = {
      id: contentId,
      pending: true
    };
    var session = glossarySavedAudioSessionRef.current,
      owner = glossaryAudioOwnerRef.current;
    if (isInteractiveFlashcards) cardNarrationRef.current = request;
    function settled(result) {
      request.pending = false;
      if (session !== glossarySavedAudioSessionRef.current || !isGlossaryAudioCurrent(owner)) return;
      if (!result?.audioUnavailable) return;
      var message = glossaryText('errors.speech_generation_failed', 'Failed to generate speech. Please try again.');
      if (!isInteractiveFlashcards) {
        if (typeof addToast === 'function') addToast(message, 'error');
      } else if (cardNarrationRef.current === request) {
        cardNarrationRef.current = null;
        setCardNarrationMessage(message);
      }
    }
    function failed(error) {
      settled({
        audioUnavailable: error?.name !== 'AbortError'
      });
    }
    try {
      var result = language ? handleSpeak(text, contentId, 0, false, language) : handleSpeak(text, contentId);
      Promise.resolve(result).then(function (started) {
        request.pending = false;
        return started?.playbackDone || started;
      }).then(settled, failed);
    } catch (error) {
      failed(error);
    }
  }
  function handleUncachedGlossarySpeak(text, contentId, language) {
    stopGlossarySavedAudio(false);
    playGlossaryVoice(text, contentId, language);
  }
  function downloadGlossaryFieldAudio(item, field, text, filename, contentId, language) {
    if (typeof handleDownloadAudio !== 'function') return;
    if (field === 'translation' && language) handleDownloadAudio(text, filename, contentId, language);else if (glossaryHasBaseMetadata(generatedContent, item)) handleDownloadAudio(text, filename, contentId, language || glossaryFieldLanguage(generatedContent, item, field));else handleDownloadAudio(text, filename, contentId);
  }
  // Keep definition playback, downloads, and prepared audio on the same text.
  function formatGlossaryDefinitionSpeech(termValue, definitionValue) {
    const term = String(termValue == null ? '' : termValue).replace(/\s+/g, ' ').trim();
    const definition = String(definitionValue == null ? '' : definitionValue).replace(/\s+/g, ' ').trim();
    if (!term || !definition) return definition;
    const prefix = definition.slice(0, term.length).toLocaleLowerCase();
    if (prefix === term.toLocaleLowerCase() && (definition.length === term.length || /^[\s:：,.!?…;—–-]/.test(definition.slice(term.length)))) return definition;
    return term + ': ' + definition;
  }
  function glossarySpeechText(item, field, text) {
    return field === 'definition' ? formatGlossaryDefinitionSpeech(item && (item.term || item.word), text) : field === 'translation' ? glossaryTranslationText(text) : String(text == null ? '' : text).trim();
  }
  async function handleGlossarySpeak(item, field, spokenText, contentId, language) {
    var text = glossarySpeechText(item, field, spokenText);
    if (!text) return;
    var speechLanguage = language || glossaryFieldLanguage(generatedContent, item, field);
    var speakLive = function () {
      var voiceLanguage = field === 'translation' && language ? language : glossaryHasBaseMetadata(generatedContent, item) ? speechLanguage : null;
      playGlossaryVoice(text, contentId, voiceLanguage);
    };
    if (playingContentId === contentId) {
      // Invalidate pending saved-audio lookups as well as any active playback.
      stopGlossarySavedAudio(true);
      if (typeof stopPlayback === 'function') stopPlayback();
      return;
    }
    stopGlossarySavedAudio(false);
    if (typeof stopPlayback === 'function') stopPlayback();
    var resolve = typeof window !== 'undefined' ? window.__alloResolveGlossaryAudio : null;
    if (typeof resolve !== 'function') {
      speakLive();
      return;
    }
    var sessionId = glossarySavedAudioSessionRef.current;
    var audioOwner = glossaryAudioOwnerRef.current;
    var liveFallbackStarted = false;
    if (typeof setPlayingContentId === 'function') setPlayingContentId(contentId);
    if (typeof setIsGeneratingAudio === 'function') setIsGeneratingAudio(true);
    function resetResolvedPlayback() {
      if (glossarySavedAudioSessionRef.current !== sessionId || !isGlossaryAudioCurrent(audioOwner)) return;
      glossarySavedAudioRef.current = null;
      if (typeof setIsGeneratingAudio === 'function') setIsGeneratingAudio(false);
      if (typeof setPlayingContentId === 'function') setPlayingContentId(null);
    }
    function fallbackToLiveSpeech() {
      if (liveFallbackStarted || glossarySavedAudioSessionRef.current !== sessionId || !isGlossaryAudioCurrent(audioOwner)) return;
      liveFallbackStarted = true;
      if (glossarySavedAudioRef.current) {
        try {
          glossarySavedAudioRef.current.pause();
        } catch (_) {}
      }
      resetResolvedPlayback();
      speakLive();
    }
    try {
      var resolved = await resolve({
        entryId: item && (item.entryId || item.id) || null,
        field: field,
        language: speechLanguage,
        spokenText: text
      }, {
        reason: 'glossary-playback'
      });
      if (glossarySavedAudioSessionRef.current !== sessionId || !isGlossaryAudioCurrent(audioOwner)) return;
      var url = typeof resolved === 'string' ? resolved : resolved && (resolved.audioUrl || resolved.url || resolved.src);
      if (!url) {
        fallbackToLiveSpeech();
        return;
      }
      if (typeof window !== 'undefined' && (typeof window.__alloIsGlobalMuted === 'function' ? !!window.__alloIsGlobalMuted() : !!window.__alloGlobalMute || !!window._alloGlobalMute || !!window.__alloGlobalMuted)) {
        resetResolvedPlayback();
        return;
      }
      var audio = new Audio(url);
      var playbackSettled = false;
      glossarySavedAudioRef.current = audio;
      audio.onended = function () {
        playbackSettled = true;
        resetResolvedPlayback();
      };
      audio.onerror = function () {
        if (playbackSettled) return;
        playbackSettled = true;
        fallbackToLiveSpeech();
      };
      if (typeof setIsGeneratingAudio === 'function') setIsGeneratingAudio(false);
      var playPromise = audio.play();
      if (playPromise !== undefined) await playPromise;
    } catch (_) {
      fallbackToLiveSpeech();
    }
  }
  function makeGlossaryAudioRequest(item, field, spokenText, language) {
    return {
      entryId: item && (item.entryId || item.glossaryEntryId || item.id) || null,
      field: field,
      language: language || glossaryFieldLanguage(generatedContent, item, field),
      spokenText: glossarySpeechText(item, field, spokenText)
    };
  }
  function inspectGlossaryAudio(item, field, spokenText, language) {
    var inspect = typeof window !== 'undefined' ? window.__alloInspectGlossaryAudio : null;
    if (!String(spokenText == null ? '' : spokenText).trim()) return {
      status: 'empty',
      source: null
    };
    if (typeof inspect !== 'function') return {
      status: 'unavailable',
      source: null
    };
    try {
      return inspect(makeGlossaryAudioRequest(item, field, spokenText, language), {
        reason: 'glossary-edit-review'
      }) || {
        status: 'unavailable',
        source: null
      };
    } catch (_) {
      return {
        status: 'unavailable',
        source: null
      };
    }
  }
  function cancelGlossaryClipAudio(item, field, language) {
    var controller = glossaryAudioEditControllerRef.current;
    if (!controller) return;
    var clip = controller.glossaryClipInfo || {};
    controller.abort();
    glossaryAudioEditControllerRef.current = null;
    glossaryAudioControllersRef.current.delete(controller);
    setGlossaryAudioEditState({
      busyKey: '',
      message: glossaryText('glossary.audio_clip_stopped', 'Audio preparation stopped for {field}: {term}.', {
        field: audioFieldLabel(field || clip.field, language || clip.language),
        term: item?.term || clip.term || ''
      })
    });
  }
  async function handleRegenerateGlossaryAudio(item, field, spokenText, contentId, language) {
    var text = String(spokenText == null ? '' : spokenText).trim();
    if (!text || glossaryAudioEditControllerRef.current || glossaryAudioPrepControllerRef.current) return;
    var regenerate = typeof window !== 'undefined' ? window.__alloRegenerateGlossaryAudio : null;
    if (typeof regenerate !== 'function') {
      var unavailableMessage = glossaryText('glossary.audio_preparation_unavailable', 'Audio preparation is unavailable. Reload AlloFlow and try again.');
      setGlossaryAudioEditState({
        busyKey: '',
        message: unavailableMessage
      });
      if (typeof addToast === 'function') addToast(unavailableMessage, 'info');
      return;
    }
    var audioOwner = glossaryAudioOwnerRef.current;
    var controller = new AbortController();
    controller.glossaryClipInfo = {
      term: item?.term || '',
      field: field,
      language: language
    };
    glossaryAudioEditControllerRef.current = controller;
    glossaryAudioControllersRef.current.add(controller);
    var request = makeGlossaryAudioRequest(item, field, text, language);
    var messageParams = {
      field: audioFieldLabel(field, language),
      term: item?.term || ''
    };
    function current() {
      return !controller.signal.aborted && glossaryAudioEditControllerRef.current === controller && isGlossaryAudioCurrent(audioOwner);
    }
    stopGlossarySavedAudio(true);
    if (typeof stopPlayback === 'function') stopPlayback();
    setGlossaryAudioEditState({
      busyKey: contentId,
      message: glossaryText('glossary.audio_clip_preparing', 'Preparing {field} audio for {term}…', messageParams)
    });
    try {
      var url = await regenerate(request, {
        reason: 'glossary-edit-regenerate',
        signal: controller.signal
      });
      if (!current()) return;
      if (!url) throw new Error('No audio was returned');
      var successMessage = glossaryText('glossary.audio_clip_ready', 'Audio ready for {field}: {term}.', messageParams);
      setGlossaryAudioEditState({
        busyKey: '',
        message: successMessage
      });
      if (typeof addToast === 'function') addToast(successMessage, 'success');
    } catch (_) {
      if (!current()) return;
      var failureMessage = glossaryText('glossary.audio_clip_failed', 'Audio could not be prepared for {field}: {term}. Try again.', messageParams);
      setGlossaryAudioEditState({
        busyKey: '',
        message: failureMessage
      });
      if (typeof addToast === 'function') addToast(failureMessage, 'error');
    } finally {
      glossaryAudioControllersRef.current.delete(controller);
      if (glossaryAudioEditControllerRef.current === controller) glossaryAudioEditControllerRef.current = null;
    }
  }
  function renderGlossaryEditAudioTools(item, field, spokenText, contentId, language) {
    var inspection = inspectGlossaryAudio(item, field, spokenText, language);
    var status = inspection && inspection.status || 'missing';
    var isReady = status === 'ready';
    var needsRebuild = status === 'stale' || status === 'corrupt';
    var isBusy = glossaryAudioEditState.busyKey === contentId;
    var anyAudioEditBusy = !!glossaryAudioEditState.busyKey;
    var isThisPlaying = playingContentId === contentId;
    var fieldLabel = audioFieldLabel(field, language);
    var statusLabel = isBusy ? glossaryPreparingAudioLabel : isReady ? glossaryText('glossary.audio_ready', 'Ready') : status === 'corrupt' ? glossaryText('glossary.audio_unavailable', 'Audio unavailable') : needsRebuild ? glossaryText('glossary.audio_needs_update', 'Needs update') : status === 'empty' ? glossaryText('glossary.audio_no_text', 'No text') : status === 'unavailable' ? glossaryText('glossary.audio_unavailable', 'Audio unavailable') : glossaryText('glossary.audio_not_prepared', 'Not prepared');
    var actionLabel = isBusy ? glossaryText('common.cancel', 'Cancel') : isReady || needsRebuild ? audioRegenerateLabel : audioGenerateLabel;
    var actionName = isBusy ? glossaryText('glossary.audio_cancel_clip', 'Cancel preparing {field} audio for {term}', {
      field: fieldLabel,
      term: item?.term || ''
    }) : actionLabel + ': ' + fieldLabel + ' ' + (item?.term || '');
    var statusState = isBusy ? 'busy' : isReady ? 'ready' : needsRebuild ? 'stale' : status === 'corrupt' || status === 'unavailable' ? 'error' : 'missing';
    var statusClass = isReady ? 'border-emerald-200 bg-emerald-50 text-emerald-800' : needsRebuild ? 'border-amber-200 bg-amber-50 text-amber-900' : 'border-slate-300 bg-slate-50 text-slate-700';
    var actionClass = 'min-h-11 inline-flex items-center justify-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-bold transition-colors focus-visible:ring-2 focus-visible:ring-indigo-600 disabled:cursor-not-allowed disabled:opacity-50';
    return /*#__PURE__*/React.createElement("div", {
      role: "group",
      "aria-label": audioReviewLabel + ': ' + fieldLabel + ' ' + (item?.term || ''),
      className: "mt-1 flex flex-wrap items-center justify-center gap-1.5"
    }, /*#__PURE__*/React.createElement("span", {
      "data-glossary-audio-status": true,
      "data-glossary-audio-state": statusState,
      className: 'inline-flex min-h-7 items-center gap-1 rounded-full border px-2 py-1 text-xs font-bold ' + statusClass
    }, isBusy ? /*#__PURE__*/React.createElement(RefreshCw, {
      size: 10,
      className: "animate-spin motion-reduce:animate-none",
      "aria-hidden": "true"
    }) : isReady ? /*#__PURE__*/React.createElement(CheckCircle2, {
      size: 10,
      "aria-hidden": "true"
    }) : needsRebuild || status === 'unavailable' ? /*#__PURE__*/React.createElement(AlertCircle, {
      size: 10,
      "aria-hidden": "true"
    }) : null, statusLabel), /*#__PURE__*/React.createElement("button", {
      type: "button",
      "data-glossary-audio-btn": "review",
      onClick: () => handleGlossarySpeak(item, field, spokenText, contentId, language),
      disabled: !isThisPlaying && (!isReady || anyAudioEditBusy || glossaryAudioPrep.busy || isGeneratingAudio),
      "aria-busy": isThisPlaying && !!isGeneratingAudio,
      "aria-label": (isThisPlaying ? audioStopLabel : audioReviewLabel) + ': ' + fieldLabel + ' ' + (item?.term || ''),
      title: (isThisPlaying ? audioStopLabel : audioReviewLabel) + ': ' + fieldLabel + ' ' + (item?.term || ''),
      className: actionClass + ' border-indigo-200 bg-white text-indigo-700 hover:bg-indigo-50'
    }, isThisPlaying && isGeneratingAudio ? /*#__PURE__*/React.createElement(RefreshCw, {
      size: 12,
      className: "animate-spin motion-reduce:animate-none",
      "aria-hidden": "true"
    }) : isThisPlaying ? /*#__PURE__*/React.createElement(StopCircle, {
      size: 12,
      "aria-hidden": "true"
    }) : /*#__PURE__*/React.createElement(Volume2, {
      size: 12,
      "aria-hidden": "true"
    }), /*#__PURE__*/React.createElement("span", null, isThisPlaying && isGeneratingAudio ? glossaryText('glossary.loading_audio', 'Loading…') : isThisPlaying ? audioStopLabel : audioReviewLabel)), /*#__PURE__*/React.createElement("button", {
      type: "button",
      "data-glossary-audio-btn": "generate",
      onClick: () => isBusy ? cancelGlossaryClipAudio(item, field, language) : handleRegenerateGlossaryAudio(item, field, spokenText, contentId, language),
      disabled: !isBusy && (!String(spokenText == null ? '' : spokenText).trim() || anyAudioEditBusy || glossaryAudioPrep.busy || isGeneratingAudio),
      "aria-busy": isBusy,
      "aria-label": actionName,
      title: actionName,
      className: actionClass + ' border-emerald-200 bg-white text-emerald-700 hover:bg-emerald-50'
    }, isBusy ? /*#__PURE__*/React.createElement(StopCircle, {
      size: 12,
      "aria-hidden": "true"
    }) : /*#__PURE__*/React.createElement(Volume2, {
      size: 12,
      "aria-hidden": "true"
    }), /*#__PURE__*/React.createElement("span", null, actionLabel)));
  }
  function stopPreparingGlossaryAudio() {
    var controller = glossaryAudioPrepControllerRef.current;
    if (!controller) return;
    controller.abort();
    glossaryAudioPrepControllerRef.current = null;
    glossaryAudioControllersRef.current.delete(controller);
    setGlossaryAudioPrep(prev => ({
      ...prev,
      busy: false,
      message: glossaryText('glossary.audio_preparation_stopped', 'Audio preparation stopped. Completed clips are kept.')
    }));
  }
  async function handlePrepareGlossaryAudio() {
    if (glossaryAudioPrepControllerRef.current || glossaryAudioEditControllerRef.current || !generatedContent?.data?.length) return;
    var includeDefinitions = glossaryAudioScope !== 'terms';
    var preparedLanguages = glossaryAudioScope === 'all' ? glossaryLanguages.slice() : [];
    var prepare = typeof window !== 'undefined' ? window.__alloPrepareGlossaryAudio : null;
    if (typeof prepare !== 'function') {
      var unavailableMessage = glossaryText('glossary.audio_preparation_unavailable', 'Audio preparation is unavailable. Reload AlloFlow and try again.');
      setGlossaryAudioPrep({
        busy: false,
        done: 0,
        total: 0,
        message: unavailableMessage
      });
      if (typeof addToast === 'function') addToast(unavailableMessage, 'info');
      return;
    }
    var audioOwner = glossaryAudioOwnerRef.current;
    var controller = new AbortController();
    glossaryAudioPrepControllerRef.current = controller;
    glossaryAudioControllersRef.current.add(controller);
    stopGlossarySavedAudio(true);
    if (typeof stopPlayback === 'function') stopPlayback();
    setGlossaryAudioPrep({
      busy: true,
      done: 0,
      total: 0,
      message: glossaryPreparingAudioLabel
    });
    function current() {
      return !controller.signal.aborted && glossaryAudioPrepControllerRef.current === controller && isGlossaryAudioCurrent(audioOwner);
    }
    function updateGlossaryAudioProgress(doneOrProgress, total, segment) {
      if (!current()) return;
      var progress = doneOrProgress && typeof doneOrProgress === 'object' ? doneOrProgress : {
        done: doneOrProgress,
        total: total,
        segment: segment
      };
      var count = Math.max(0, Number(progress.total ?? progress.count ?? total ?? 0) || 0);
      var done = Math.max(0, Number(progress.done ?? progress.prepared ?? progress.ready ?? 0) || 0);
      if (count > 0) done = Math.min(done, count);
      setGlossaryAudioPrep({
        busy: true,
        done: Number.isFinite(done) ? done : 0,
        total: Number.isFinite(count) ? count : 0,
        message: count > 0 ? glossaryPreparingAudioLabel + ' ' + done + '/' + count : glossaryPreparingAudioLabel
      });
    }
    try {
      var result = await prepare({
        includeTerms: true,
        includeDefinitions: includeDefinitions,
        languages: preparedLanguages
      }, updateGlossaryAudioProgress, {
        source: 'glossary-teacher-tools',
        signal: controller.signal
      });
      if (!current()) return;
      if (!result || typeof result !== 'object') throw new Error('No preparation result');
      function count(value) {
        var number = Number(value);
        return Number.isFinite(number) ? Math.max(0, number) : 0;
      }
      var total = count(result.total ?? result.ready ?? result.prepared);
      var ready = Math.min(total, count(result.ready ?? result.prepared));
      var partial = result.ok === false || count(result.failed) > 0 || count(result.remaining) > 0 || ready < total;
      var finalMessage = result.cancelled ? glossaryText('glossary.audio_preparation_stopped', 'Audio preparation stopped. Completed clips are kept.') : partial ? glossaryText('glossary.audio_preparation_partial', '{ready} of {total} audio clips ready. Some clips could not be prepared. Try again to finish.', {
        ready: ready,
        total: total
      }) : total > 0 ? glossaryText('glossary.audio_preparation_ready', '{ready} of {total} audio clips ready. Saved with this glossary.', {
        ready: ready,
        total: total
      }) : glossaryText('glossary.audio_preparation_empty', 'No audio clips to prepare for this selection.');
      setGlossaryAudioPrep({
        busy: false,
        done: ready,
        total: total,
        message: finalMessage
      });
      if (typeof addToast === 'function') addToast(finalMessage, result.cancelled || partial || !total ? 'info' : 'success');
    } catch (error) {
      if (!current()) return;
      var failureMessage = glossaryText('glossary.audio_preparation_failed', 'Audio preparation could not finish. Completed clips are kept. Try again.');
      setGlossaryAudioPrep(prev => ({
        ...prev,
        busy: false,
        message: failureMessage
      }));
      if (typeof addToast === 'function') addToast(failureMessage, 'error');
    } finally {
      glossaryAudioControllersRef.current.delete(controller);
      if (glossaryAudioPrepControllerRef.current === controller) glossaryAudioPrepControllerRef.current = null;
    }
  }
  function renderGlossaryAudioReviewPanel() {
    if (!isTeacherMode || !isEditingGlossary || !Array.isArray(generatedContent?.data) || generatedContent.data.length === 0) return null;
    var reviewWords = Array.isArray(filteredGlossaryData) ? filteredGlossaryData : [];
    return /*#__PURE__*/React.createElement("div", {
      id: "glossary-edit-audio-review",
      role: "region",
      "aria-labelledby": "glossary-edit-audio-review-title",
      className: "rounded-xl border border-violet-200 bg-white p-3 shadow-sm",
      "data-help-key": "glossary_audio_review"
    }, /*#__PURE__*/React.createElement("h3", {
      id: "glossary-edit-audio-review-title"
    }, /*#__PURE__*/React.createElement("button", {
      type: "button",
      "data-glossary-audio-review-toggle": true,
      "aria-expanded": isGlossaryAudioReviewOpen,
      "aria-controls": "glossary-edit-audio-review-content",
      "aria-describedby": "glossary-edit-audio-review-help",
      onClick: () => setIsGlossaryAudioReviewOpen(open => !open),
      className: "flex min-h-11 w-full items-center justify-between gap-3 rounded-lg bg-transparent text-start text-sm font-black text-violet-950 focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2"
    }, /*#__PURE__*/React.createElement("span", null, glossaryText('glossary.audio_review_title', 'Review and prepare audio')), /*#__PURE__*/React.createElement(ChevronDown, {
      size: 16,
      "aria-hidden": "true",
      className: 'shrink-0 ' + (isGlossaryAudioReviewOpen ? 'rotate-180' : '')
    }))), /*#__PURE__*/React.createElement("p", {
      id: "glossary-edit-audio-review-help",
      className: "mt-0.5 text-xs text-slate-600"
    }, glossaryText('glossary.audio_review_help', 'Listen, record, or regenerate audio for individual words. Use More tools → Prepare audio to batch-prepare all words.')), /*#__PURE__*/React.createElement("p", {
      role: "status",
      "aria-live": "polite",
      "data-glossary-audio-banner": glossaryAudioEditState.message ? 'true' : undefined,
      className: glossaryAudioEditState.message ? 'mt-3 rounded-lg border border-indigo-100 bg-indigo-50 px-3 py-2 text-xs font-semibold text-indigo-800' : 'sr-only'
    }, glossaryAudioEditState.message), glossaryAudioEditState.busyKey && /*#__PURE__*/React.createElement("button", {
      type: "button",
      "data-glossary-audio-btn": "cancel",
      onClick: e => {
        cancelGlossaryClipAudio();
        e.currentTarget.closest('#glossary-edit-audio-review')?.querySelector('[data-glossary-audio-review-toggle]')?.focus();
      },
      className: "mt-2 inline-flex min-h-11 items-center gap-2 rounded-lg border border-indigo-200 bg-white px-3 py-2 text-xs font-bold text-indigo-700 hover:bg-indigo-50 focus-visible:ring-2 focus-visible:ring-indigo-600"
    }, /*#__PURE__*/React.createElement(StopCircle, {
      size: 14,
      "aria-hidden": "true"
    }), glossaryText('glossary.audio_cancel_preparation', 'Cancel audio preparation')), /*#__PURE__*/React.createElement("div", {
      id: "glossary-edit-audio-review-content",
      hidden: !isGlossaryAudioReviewOpen
    }, isGlossaryAudioReviewOpen && /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("p", {
      className: "my-3 text-xs font-semibold text-slate-700"
    }, glossaryText('glossary.audio_review_count', 'Showing {shown} of {total} words.', {
      shown: reviewWords.length,
      total: generatedContent.data.length
    })), reviewWords.length === 0 && /*#__PURE__*/React.createElement("p", {
      "data-glossary-audio-empty": "true",
      className: "rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm text-slate-700"
    }, glossaryText('glossary.audio_review_no_matches', 'No words match the current search and filters. Clear or adjust them to review audio.')), /*#__PURE__*/React.createElement("div", {
      className: "max-h-[34rem] space-y-2 overflow-y-auto pe-1 custom-scrollbar"
    }, reviewWords.map(function (item) {
      if (!item || typeof item !== 'object') return null;
      var idx = item._originalIdx;
      return /*#__PURE__*/React.createElement("article", {
        key: 'audio-review-' + getGlossaryEntryKey(item, idx),
        "data-glossary-audio-card": "true",
        className: "rounded-xl border border-slate-200 bg-slate-50/70 p-3"
      }, /*#__PURE__*/React.createElement("h4", {
        className: "mb-2 text-sm font-black text-slate-900"
      }, item.term || t('common.untitled')), /*#__PURE__*/React.createElement("div", {
        className: "grid gap-2 lg:grid-cols-2"
      }, /*#__PURE__*/React.createElement("div", {
        "data-glossary-audio-pane": "field",
        className: "rounded-lg border border-slate-200 bg-white p-2"
      }, /*#__PURE__*/React.createElement("p", {
        "data-glossary-audio-label": "true",
        className: "text-xs font-black uppercase tracking-wide text-slate-600"
      }, flashcardTermLabel), /*#__PURE__*/React.createElement("p", {
        dir: "auto",
        className: "mt-1 break-words text-sm font-bold text-slate-900"
      }, item.term || t('common.untitled')), renderGlossaryEditAudioTools(item, 'term', item.term, `audio-review-term-${idx}`, glossaryFieldLanguage(generatedContent, item, 'term'))), /*#__PURE__*/React.createElement("div", {
        "data-glossary-audio-pane": "field",
        className: "rounded-lg border border-slate-200 bg-white p-2"
      }, /*#__PURE__*/React.createElement("p", {
        "data-glossary-audio-label": "true",
        className: "text-xs font-black uppercase tracking-wide text-slate-600"
      }, flashcardDefinitionLabel), /*#__PURE__*/React.createElement("p", {
        dir: "auto",
        className: "mt-1 break-words text-sm text-slate-800"
      }, item.def || t('common.untitled')), renderGlossaryEditAudioTools(item, 'definition', item.def, `audio-review-definition-${idx}`, glossaryFieldLanguage(generatedContent, item, 'definition')))), glossaryLanguages.length > 0 && /*#__PURE__*/React.createElement("details", {
        "data-glossary-audio-translations": "true",
        onKeyDown: function (e) {
          if (e.key !== 'Escape' || e.defaultPrevented || !e.currentTarget.open || e.isComposing || e.nativeEvent?.isComposing || e.keyCode === 229) return;
          e.preventDefault();
          e.stopPropagation();
          e.currentTarget.open = false;
          e.currentTarget.querySelector('summary')?.focus();
        },
        className: "mt-2 rounded-lg border border-slate-200 bg-white p-2"
      }, /*#__PURE__*/React.createElement("summary", {
        className: "min-h-11 cursor-pointer py-2 text-xs font-bold text-indigo-800"
      }, glossaryText('glossary.translation_audio', 'Translation audio')), /*#__PURE__*/React.createElement("div", {
        className: "grid gap-2 pt-2 lg:grid-cols-2"
      }, glossaryLanguages.map(function (lang) {
        var translation = glossaryTranslationText(item.translations?.[lang]) || '';
        return /*#__PURE__*/React.createElement("div", {
          key: lang,
          "data-glossary-audio-pane": "translation",
          className: "rounded-lg border border-indigo-100 bg-indigo-50/40 p-2"
        }, /*#__PURE__*/React.createElement("p", {
          "data-glossary-audio-lang-label": "true",
          className: "text-xs font-black uppercase tracking-wide text-indigo-700"
        }, glossaryLanguageLabel(lang)), /*#__PURE__*/React.createElement("p", {
          dir: isRtlLang(lang) ? 'rtl' : 'ltr',
          className: "mt-1 break-words text-sm text-slate-800"
        }, translation ? renderGlossaryFormattedTranslation(translation, lang) : t('common.untitled')), renderGlossaryEditAudioTools(item, 'translation', translation, `audio-review-translation-${idx}-${lang}`, lang));
      }))));
    })))));
  }
  function renderGlossaryToolbar() {
    var toolButton = 'min-h-11 inline-flex items-center justify-center gap-2 rounded-lg border px-3 py-2 text-sm font-bold transition-colors focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2';
    var secondaryButton = toolButton + ' bg-white text-slate-700 border-slate-300 hover:border-indigo-300 hover:bg-indigo-50';
    var exportAction = secondaryButton + ' w-full max-w-md !justify-start';
    var gameCard = 'grid min-h-[88px] w-full min-w-0 grid-cols-[20px_minmax(0,1fr)] items-start gap-3 rounded-lg border border-slate-300 bg-white p-4 text-start text-sm font-bold leading-5 text-slate-700 break-words transition-colors hover:border-indigo-300 hover:bg-indigo-50 focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed';
    // Sort is a view setting the host applies to filteredGlossaryData; hidden when an older host cannot sort.
    var setGlossarySort = props.setGlossarySort;
    var glossaryTierFilterValue = ['academic', 'domain', 'core'].indexOf(glossaryFilter) >= 0 ? glossaryFilter : 'all';
    function setGlossaryTierFilter(value) {
      var apply = value === 'academic' ? handleSetGlossaryFilterToAcademic : value === 'domain' ? handleSetGlossaryFilterToDomain : value === 'core' ? handleSetGlossaryFilterToCore : handleSetGlossaryFilterToAll;
      if (typeof apply === 'function') apply();
    }
    var glossarySortValue = ['az', 'za', 'tier'].indexOf(props.glossarySort) >= 0 ? props.glossarySort : 'lesson';
    // One compact row stays visible in a 500 px frame; practice, games and teacher tools sit behind one disclosure.
    var glossaryToolbarToolsOpen = !!glossaryToolsOpen.tools;
    function toggleGlossaryToolbarTools() {
      if (!glossaryToolbarToolsOpen) setIsGlossaryExportsOpen(false);
      setGlossaryToolsOpen(function (current) {
        return current.tools ? {
          games: false,
          teacher: false,
          tools: false
        } : Object.assign({}, current, {
          tools: true
        });
      });
    }
    function toggleGlossaryExportTools() {
      if (!isGlossaryExportsOpen) setGlossaryToolsOpen({
        games: false,
        teacher: false,
        tools: false
      });
      setIsGlossaryExportsOpen(open => !open);
    }
    function skipToWords() {
      // Native focus may center a tall list several words past its start.
      const list = glossaryWordListRef.current;
      if (!list) return;
      list.focus({
        preventScroll: true
      });
      list.scrollIntoView?.({
        block: 'start',
        inline: 'nearest',
        behavior: 'instant'
      });
    }
    function closeListOptions(event) {
      if (!glossaryOptionsOpen || event.key !== 'Escape' || event.defaultPrevented || event.isComposing || !glossaryOptionsRef.current?.getClientRects().length) return;
      if (event.target.tagName === 'SELECT') {
        try {
          if (event.target.matches(':open')) return;
        } catch (_) {}
      }
      event.preventDefault();
      event.stopPropagation();
      glossaryOptionsRef.current.focus();
      setGlossaryOptionsOpen(false);
    }
    var canSortAndFilter = isTeacherMode && typeof setGlossarySort === 'function';
    var showAdjustment = isTeacherMode && !isEditingGlossary && !isAddingTerm && !isInteractiveFlashcards && !glossaryInlineStudy && !isMemoryGame && !isCrosswordGame && !isMatchingGame && !isBingoGame && !isWordScrambleGame && gameMode !== 'wordsearch' && !!props.adjustmentPanel;
    var optionIds = ['sort', 'tier', 'edit', !isEditingGlossary && glossaryTotalCount > 0 && 'density', showAdjustment && 'adjust'].filter(Boolean).map(key => glossaryOptionsId + '-' + key).join(' ');
    var optionsTitle = [glossaryText('glossary.sort_filter', 'Sort & filter'), glossaryText('common.edit', 'Edit'), glossaryText('glossary.compact_view', 'Compact view')].join(' · ');
    var quickList = canSortAndFilter && !glossaryOptionsOpen && !glossaryToolbarToolsOpen && !isGlossaryExportsOpen && !isEditingGlossary;
    return /*#__PURE__*/React.createElement("div", {
      "data-glossary-toolbar": true,
      "data-glossary-teacher": isTeacherMode || undefined,
      "data-options-open": canSortAndFilter ? String(glossaryOptionsOpen) : undefined,
      "data-glossary-quick": quickList || undefined
    }, /*#__PURE__*/React.createElement("button", {
      type: "button",
      "data-glossary-skip": true,
      onClick: skipToWords,
      className: "sr-only focus:not-sr-only focus:mb-2 focus:inline-block focus:rounded focus:bg-indigo-700 focus:px-3 focus:py-2 focus:font-bold focus:text-white"
    }, t('glossary.skip_to_words') || 'Skip to the word list'), /*#__PURE__*/React.createElement("section", {
      "aria-label": glossaryText('glossary.title', 'Glossary'),
      className: "mb-4 space-y-2 rounded-xl border border-blue-200 bg-blue-50 p-2 shadow-sm sm:p-3"
    }, /*#__PURE__*/React.createElement("div", {
      className: "flex flex-wrap items-center gap-2",
      "data-glossary-compact-toolbar": true
    }, /*#__PURE__*/React.createElement("div", {
      className: "relative min-w-0 flex-[1_1_10rem]",
      "data-help-key": "glossary_search"
    }, /*#__PURE__*/React.createElement(Search, {
      className: "pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-blue-700",
      size: 16,
      "aria-hidden": "true"
    }), /*#__PURE__*/React.createElement("input", {
      ref: glossarySearchInputRef,
      type: "search",
      "aria-label": glossaryText('glossary.search_placeholder', 'Search terms...'),
      placeholder: glossaryText('glossary.search_placeholder', 'Search terms...'),
      value: glossarySearchTerm,
      onChange: e => setGlossarySearchTerm(e.target.value),
      onKeyDown: e => {
        if (e.isComposing || e.nativeEvent?.isComposing || e.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey) return;
        if (e.key === 'Escape' && glossarySearchTerm) {
          e.preventDefault();
          e.stopPropagation();
          if (e.nativeEvent && typeof e.nativeEvent.stopPropagation === 'function') e.nativeEvent.stopPropagation();
          clearGlossarySearch();
        }
      },
      className: "min-h-11 w-full rounded-lg border border-blue-400 bg-white py-2 ps-10 pe-11 text-sm focus:ring-2 focus:ring-indigo-500"
    }), glossarySearchTerm && /*#__PURE__*/React.createElement("button", {
      type: "button",
      onClick: clearGlossarySearch,
      className: "absolute end-0 top-0 min-h-11 min-w-11 inline-flex items-center justify-center rounded-e-lg text-blue-700 hover:bg-blue-100 focus-visible:ring-2 focus-visible:ring-indigo-600",
      "aria-label": glossaryText('glossary.clear_search', 'Clear search')
    }, /*#__PURE__*/React.createElement(X, {
      size: 16,
      "aria-hidden": "true"
    }))), canSortAndFilter && /*#__PURE__*/React.createElement("button", {
      type: "button",
      ref: glossaryOptionsRef,
      "data-glossary-options-toggle": true,
      "data-glossary-options-active": glossarySortValue !== 'lesson' || glossaryTierFilterValue !== 'all' || undefined,
      onClick: () => setGlossaryOptionsOpen(open => !open),
      onKeyDown: closeListOptions,
      title: optionsTitle,
      "aria-expanded": glossaryOptionsOpen,
      "aria-controls": optionIds,
      className: toolButton + (glossaryOptionsOpen ? ' bg-indigo-700 text-white border-indigo-700 hover:bg-indigo-800' : ' bg-white text-blue-800 border-blue-300 hover:bg-blue-50')
    }, glossaryText('simplified.teacher_setup', 'Teacher setup'), " ", /*#__PURE__*/React.createElement(ChevronDown, {
      size: 16,
      "aria-hidden": "true",
      className: glossaryOptionsOpen ? 'rotate-180' : ''
    })), typeof setGlossarySort === 'function' && /*#__PURE__*/React.createElement("label", {
      "data-glossary-sort": true,
      id: glossaryOptionsId + '-sort',
      onKeyDown: closeListOptions,
      className: "inline-flex min-h-11 min-w-0 max-w-full flex-[1_1_9rem] items-center gap-2 text-sm font-bold text-blue-900 sm:flex-none"
    }, glossaryText('glossary.sort_label', 'Sort'), /*#__PURE__*/React.createElement("select", {
      value: glossarySortValue,
      onChange: e => setGlossarySort(e.target.value),
      className: "min-h-11 min-w-0 max-w-full flex-1 rounded-lg border border-blue-300 bg-white px-2 text-sm font-normal text-slate-800 focus-visible:ring-2 focus-visible:ring-indigo-600"
    }, /*#__PURE__*/React.createElement("option", {
      value: "lesson"
    }, glossaryText('glossary.sort_lesson', 'Lesson order')), /*#__PURE__*/React.createElement("option", {
      value: "az"
    }, glossaryText('glossary.sort_az', 'A to Z')), /*#__PURE__*/React.createElement("option", {
      value: "za"
    }, glossaryText('glossary.sort_za', 'Z to A')), isTeacherMode && /*#__PURE__*/React.createElement("option", {
      value: "tier"
    }, glossaryText('glossary.sort_tier', 'By vocabulary tier')))), isTeacherMode && /*#__PURE__*/React.createElement("button", {
      type: "button",
      "data-help-key": "glossary_edit",
      id: glossaryOptionsId + '-edit',
      onKeyDown: closeListOptions,
      onClick: handleToggleIsEditingGlossary,
      "aria-pressed": isEditingGlossary,
      className: toolButton + ' shrink-0 ' + (isEditingGlossary ? 'bg-blue-700 text-white border-blue-700 hover:bg-blue-800' : 'bg-white text-blue-800 border-blue-300 hover:bg-blue-50')
    }, /*#__PURE__*/React.createElement(Pencil, {
      size: 16,
      "aria-hidden": "true"
    }), " ", isEditingGlossary ? glossaryText('common.done', 'Done') : glossaryText('common.edit', 'Edit')), /*#__PURE__*/React.createElement("button", {
      type: "button",
      "data-glossary-tools-toggle": true,
      onClick: toggleGlossaryToolbarTools,
      "aria-expanded": glossaryToolbarToolsOpen,
      "aria-controls": "glossary-toolbar-tools",
      className: toolButton + ' shrink-0 ' + (glossaryToolbarToolsOpen ? 'bg-indigo-700 text-white border-indigo-700 hover:bg-indigo-800' : 'bg-white text-indigo-800 border-indigo-300 hover:bg-indigo-50')
    }, isTeacherMode ? glossaryText('glossary.tools_toggle', 'Tools') : glossaryText('glossary.tools_toggle_student', 'Practice'), " ", /*#__PURE__*/React.createElement(ChevronDown, {
      size: 16,
      "aria-hidden": "true",
      className: 'motion-safe:transition-transform ' + (glossaryToolbarToolsOpen ? 'rotate-180' : '')
    })), isTeacherMode && /*#__PURE__*/React.createElement("button", {
      type: "button",
      "data-glossary-export-toggle": true,
      "aria-label": glossaryText('glossary.practice_present_export', 'Present & Export'),
      title: glossaryText('glossary.practice_present_export', 'Present & Export'),
      onClick: toggleGlossaryExportTools,
      "aria-expanded": isGlossaryExportsOpen,
      "aria-controls": "glossary-export-tools",
      className: toolButton + (isGlossaryExportsOpen ? ' bg-indigo-700 text-white border-indigo-700 hover:bg-indigo-800' : ' bg-white text-indigo-800 border-indigo-300 hover:bg-indigo-50')
    }, /*#__PURE__*/React.createElement(Download, {
      size: 16,
      "aria-hidden": "true"
    }), " ", /*#__PURE__*/React.createElement("span", null, glossaryText('glossary.practice_present_export', 'Present & Export')), " ", /*#__PURE__*/React.createElement(ChevronDown, {
      size: 16,
      "aria-hidden": "true",
      className: 'motion-safe:transition-transform ' + (isGlossaryExportsOpen ? 'rotate-180' : '')
    }))), isTeacherMode && /*#__PURE__*/React.createElement("div", {
      id: "glossary-export-tools",
      "data-glossary-export-tools": true,
      role: "group",
      "aria-label": glossaryText('glossary.practice_present_export', 'Present & Export'),
      hidden: !isGlossaryExportsOpen,
      style: {
        display: isGlossaryExportsOpen ? undefined : 'none'
      },
      className: "grid gap-4 rounded-lg border border-indigo-200 bg-white p-3 lg:grid-cols-2"
    }, /*#__PURE__*/React.createElement("div", {
      className: "min-w-0"
    }, /*#__PURE__*/React.createElement("h2", {
      className: "mb-2 text-sm font-bold text-slate-800"
    }, glossaryText('glossary.presentation_cards', 'Presentation cards')), /*#__PURE__*/React.createElement("button", {
      type: "button",
      onClick: openGlossaryWordPractice,
      disabled: wordPracticeStatus.busy || !activityWords.length,
      "aria-busy": wordPracticeStatus.busy,
      "aria-describedby": "glossary-presentation-help",
      className: exportAction + ' disabled:opacity-60 disabled:cursor-not-allowed'
    }, /*#__PURE__*/React.createElement(MonitorPlay, {
      size: 16,
      "aria-hidden": "true"
    }), " ", wordPracticeStatus.busy ? activityText('glossary.practice_opening', 'Opening presentation tools…') : glossaryText('glossary.open_presenter', 'Open presenter')), /*#__PURE__*/React.createElement("div", {
      className: "mt-3"
    }, /*#__PURE__*/React.createElement("label", {
      className: "inline-flex max-w-full flex-wrap items-center gap-2 text-sm font-semibold text-slate-700"
    }, activityText('glossary.practice_words', 'Words to present'), /*#__PURE__*/React.createElement("select", {
      value: activityScope,
      onChange: e => setActivityScope(e.target.value),
      className: "min-h-11 max-w-full rounded-lg border border-slate-400 bg-white px-3 font-normal focus-visible:ring-2 focus-visible:ring-indigo-600"
    }, /*#__PURE__*/React.createElement("option", {
      value: "all"
    }, activityText('glossary.activities.all', 'All glossary words')), /*#__PURE__*/React.createElement("option", {
      value: "filtered"
    }, activityText('glossary.activities.filtered', 'Current filtered words')))), /*#__PURE__*/React.createElement("p", {
      id: "glossary-presentation-help",
      className: "mt-2 text-xs text-slate-600"
    }, glossaryText('glossary.practice_export_help', '{count} words: project practice or download HTML and PowerPoint with meanings and optional audio.', {
      count: activityWords.length
    })), activityScope === 'filtered' && /*#__PURE__*/React.createElement("p", {
      "data-glossary-shared-scope-note": "true",
      className: "mt-1 text-xs font-semibold text-indigo-800"
    }, glossaryText('glossary.shared_word_pool_note', 'Shared with Games: using {count} of {total} words.', {
      count: activityWords.length,
      total: Array.isArray(generatedContent?.data) ? generatedContent.data.length : activityWords.length
    })), /*#__PURE__*/React.createElement("p", {
      role: "status",
      "aria-live": "polite",
      className: "mt-1 text-sm text-amber-900"
    }, wordPracticeStatus.notice), wordPracticeStatus.diagnostic && /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
      className: "mt-2 flex flex-wrap gap-2"
    }, /*#__PURE__*/React.createElement("button", {
      type: "button",
      onClick: openGlossaryWordPractice,
      disabled: wordPracticeStatus.busy || !activityWords.length,
      "aria-busy": wordPracticeStatus.busy,
      className: secondaryButton + ' disabled:opacity-60 disabled:cursor-not-allowed'
    }, activityText('glossary.practice_retry', 'Retry')), /*#__PURE__*/React.createElement("button", {
      type: "button",
      onClick: copyGlossaryWordPracticeDiagnostic,
      disabled: wordPracticeStatus.busy || wordPracticeStatus.copying,
      "aria-busy": !!wordPracticeStatus.copying,
      className: secondaryButton + ' disabled:opacity-60 disabled:cursor-not-allowed'
    }, activityText('glossary.practice_copy_diagnostics', 'Copy diagnostics'))), /*#__PURE__*/React.createElement("p", {
      role: "status",
      "aria-live": "polite",
      className: "mt-1 text-sm text-slate-700"
    }, wordPracticeStatus.copyNotice), /*#__PURE__*/React.createElement("details", {
      ref: wordPracticeDetailsRef,
      className: "mt-2 min-w-0 text-sm text-slate-700"
    }, /*#__PURE__*/React.createElement("summary", {
      className: "cursor-pointer rounded font-semibold focus-visible:ring-2 focus-visible:ring-indigo-600"
    }, activityText('glossary.practice_diagnostics', 'Presentation diagnostics')), /*#__PURE__*/React.createElement("p", {
      className: "my-2"
    }, activityText('glossary.practice_diagnostics_help', 'Copy these details when reporting the problem.')), /*#__PURE__*/React.createElement("textarea", {
      ref: wordPracticeTextRef,
      readOnly: true,
      rows: 10,
      "aria-label": activityText('glossary.practice_diagnostics', 'Presentation diagnostics'),
      value: JSON.stringify(wordPracticeStatus.diagnostic, null, 2),
      className: "w-full min-w-0 rounded border border-slate-400 bg-white p-2 font-mono text-xs text-slate-900 focus-visible:ring-2 focus-visible:ring-indigo-600"
    }))))), /*#__PURE__*/React.createElement("div", {
      className: "min-w-0"
    }, /*#__PURE__*/React.createElement("h2", {
      className: "mb-2 text-sm font-bold text-slate-800"
    }, glossaryText('glossary.other_flashcard_formats', 'Flashcards and word lists')), /*#__PURE__*/React.createElement("div", {
      className: "grid w-full max-w-md gap-2"
    }, /*#__PURE__*/React.createElement("button", {
      type: "button",
      "data-help-key": "glossary_export_standard",
      onClick: () => handleExportFlashcards('standard'),
      className: exportAction
    }, /*#__PURE__*/React.createElement(GalleryHorizontal, {
      size: 16,
      "aria-hidden": "true"
    }), " ", glossaryText('flashcards.export_standard', 'Standard Cards')), glossaryLanguages.length > 0 && /*#__PURE__*/React.createElement("button", {
      type: "button",
      "data-help-key": "glossary_export_language",
      onClick: () => handleExportFlashcards('language'),
      className: exportAction
    }, /*#__PURE__*/React.createElement(Languages, {
      size: 16,
      "aria-hidden": "true"
    }), " ", glossaryText('flashcards.export_language', 'Language Cards')), typeof props.handleExportGlossaryFile === 'function' && /*#__PURE__*/React.createElement("button", {
      type: "button",
      "data-glossary-export-word-list": true,
      "aria-haspopup": "dialog",
      onClick: e => props.handleExportGlossaryFile('chooser', {
        opener: e.currentTarget
      }),
      className: exportAction
    }, /*#__PURE__*/React.createElement(Download, {
      size: 16,
      "aria-hidden": "true"
    }), " ", glossaryText('glossary.export_word_list', 'Export word list…')), activityWords.length > 0 && /*#__PURE__*/React.createElement("button", {
      type: "button",
      "data-testid": "glossary-send-vocab-packet",
      onClick: sendGlossaryToVocabPacket,
      className: exportAction
    }, /*#__PURE__*/React.createElement(ExternalLink, {
      size: 16,
      "aria-hidden": "true"
    }), " ", glossaryText('glossary.send_vocab_packet', 'Send to Vocabulary Packet')), worksheetLanguages.length > 1 && /*#__PURE__*/React.createElement("label", {
      className: "flex flex-wrap items-center gap-2 text-sm font-semibold text-slate-700"
    }, glossaryText('glossary.worksheet_language', 'Worksheet language'), /*#__PURE__*/React.createElement("select", {
      value: worksheetLanguage,
      onChange: e => setWorksheetChoice({
        resourceKey: activityResourceKey,
        language: e.target.value
      }),
      className: "min-h-11 max-w-full rounded-lg border border-slate-400 bg-white px-3 font-normal focus-visible:ring-2 focus-visible:ring-indigo-600"
    }, worksheetLanguages.map(language => /*#__PURE__*/React.createElement("option", {
      key: language,
      value: language
    }, glossaryLanguageLabel(language))))), activityWords.length > 0 && /*#__PURE__*/React.createElement("button", {
      type: "button",
      "data-testid": "glossary-download-worksheet",
      onClick: downloadGlossaryVocabWorksheet,
      className: exportAction
    }, /*#__PURE__*/React.createElement(Download, {
      size: 16,
      "aria-hidden": "true"
    }), " ", glossaryText('glossary.download_vocab_worksheet', 'Download Vocabulary Worksheet'))), vocabPacketNotice && /*#__PURE__*/React.createElement("p", {
      role: "status",
      "aria-live": "polite",
      className: "mt-2 text-xs text-indigo-900"
    }, vocabPacketNotice), vocabWorksheetNotice && /*#__PURE__*/React.createElement("p", {
      role: "status",
      "aria-live": "polite",
      className: "mt-2 text-xs text-indigo-900"
    }, vocabWorksheetNotice))), /*#__PURE__*/React.createElement("div", {
      id: "glossary-toolbar-tools",
      hidden: !glossaryToolbarToolsOpen,
      style: {
        display: glossaryToolbarToolsOpen ? undefined : 'none'
      },
      className: "space-y-3"
    }, isTeacherMode && /*#__PURE__*/React.createElement("p", {
      "data-glossary-udl-goal": true,
      className: "max-w-xl text-sm text-blue-800"
    }, /*#__PURE__*/React.createElement("strong", null, glossaryText('simplified.udl_goal', 'UDL Goal').split(/[:：]/)[0], ":"), " ", glossaryText('glossary.udl_goal_desc', 'Providing options for language and symbols.')), /*#__PURE__*/React.createElement("div", {
      className: "grid gap-3 lg:grid-cols-[minmax(0,1fr)_auto]"
    }, /*#__PURE__*/React.createElement("div", {
      role: "group",
      className: "rounded-lg border border-blue-200 bg-white/80 p-3",
      "aria-labelledby": "glossary-study-tools-title"
    }, /*#__PURE__*/React.createElement("h2", {
      id: "glossary-study-tools-title",
      className: "mb-2 flex items-center gap-2 text-xs font-black uppercase tracking-wider text-blue-800"
    }, /*#__PURE__*/React.createElement(MonitorPlay, {
      size: 16,
      "aria-hidden": "true"
    }), " ", glossaryText('flashcards.practice_mode', 'Practice Mode')), /*#__PURE__*/React.createElement("div", {
      className: "flex flex-wrap gap-2"
    }, /*#__PURE__*/React.createElement("button", {
      type: "button",
      "data-help-key": "glossary_standard_flashcards",
      onClick: () => launchInteractiveFlashcards('standard'),
      className: toolButton + ' bg-blue-700 text-white border-blue-700 hover:bg-blue-800',
      "aria-label": glossaryText('flashcards.tooltip_launch_standard', 'Standard Deck: Term (Front) / Definition (Back)')
    }, /*#__PURE__*/React.createElement(MonitorPlay, {
      size: 16,
      "aria-hidden": "true"
    }), " ", glossaryText('flashcards.launch_standard', 'Standard Deck')), glossaryLanguages.length > 0 && /*#__PURE__*/React.createElement("button", {
      type: "button",
      "data-help-key": "glossary_language_flashcards",
      onClick: launchGlossaryLanguageFlashcards,
      className: toolButton + ' bg-white text-indigo-700 border-indigo-300 hover:bg-indigo-50',
      "aria-label": glossaryText('flashcards.tooltip_launch_language', 'Language Deck: English (Front) / Translation (Back)')
    }, /*#__PURE__*/React.createElement(Languages, {
      size: 16,
      "aria-hidden": "true"
    }), " ", glossaryText('flashcards.launch_language', 'Language Deck')), activityWords.length > 0 && /*#__PURE__*/React.createElement("button", {
      type: "button",
      "data-glossary-download-study": "true",
      disabled: !canDownloadGlossaryStudy,
      onClick: () => downloadGlossaryStudyHtml(false),
      className: toolButton + ' bg-white text-sky-800 border-sky-300 hover:bg-sky-50 disabled:opacity-50 disabled:cursor-not-allowed'
    }, /*#__PURE__*/React.createElement(FileText, {
      size: 16,
      "aria-hidden": "true"
    }), " ", glossaryText('glossary.study_sheet', 'Study Sheet')), activityWords.length > 0 && /*#__PURE__*/React.createElement("button", {
      type: "button",
      "data-glossary-study-options-toggle": "true",
      "aria-expanded": studyOptionsOpen,
      "aria-controls": "glossary-study-options",
      disabled: !canDownloadGlossaryStudy,
      onClick: () => setStudyOptionsOpen(open => !open),
      "aria-label": glossaryText('glossary.study_sheet_customize_label', 'Customize study sheet'),
      className: toolButton + ' bg-white text-sky-800 border-sky-300 hover:bg-sky-50 disabled:opacity-50 disabled:cursor-not-allowed'
    }, glossaryText('glossary.study_sheet_customize', 'Customize'), " ", /*#__PURE__*/React.createElement(ChevronDown, {
      size: 16,
      "aria-hidden": "true",
      className: studyOptionsOpen ? 'rotate-180' : ''
    })), activityWords.length > 0 && /*#__PURE__*/React.createElement("button", {
      type: "button",
      "data-glossary-download-selfquiz": "true",
      disabled: !canDownloadGlossaryStudy,
      onClick: () => downloadGlossaryStudyHtml(true),
      title: glossaryText('glossary.self_quiz_tooltip', 'Download an offline self-quiz HTML sheet (definitions hidden until tapped)'),
      className: toolButton + ' bg-white text-emerald-800 border-emerald-300 hover:bg-emerald-50 disabled:opacity-50 disabled:cursor-not-allowed'
    }, /*#__PURE__*/React.createElement(ListChecks, {
      size: 16,
      "aria-hidden": "true"
    }), " ", glossaryText('glossary.self_quiz_download', 'Download Self-Quiz')), activityWords.length > 0 && /*#__PURE__*/React.createElement("button", {
      type: "button",
      "data-glossary-copy-list": "true",
      onClick: handleCopyGlossaryWordList,
      className: toolButton + ' bg-white text-slate-800 border-slate-300 hover:bg-slate-50'
    }, /*#__PURE__*/React.createElement(Copy, {
      size: 16,
      "aria-hidden": "true"
    }), " ", glossaryText('glossary.copy_word_list', 'Copy word list')), isTeacherMode && activityWords.length > 0 && /*#__PURE__*/React.createElement("button", {
      type: "button",
      "data-glossary-open-packets": "true",
      onClick: () => {
        const wordsOnly = activityWords.map(w => String(w?.word || w?.term || '').trim()).filter(Boolean).slice(0, 40);
        const listText = wordsOnly.join(', ');
        try {
          if (typeof navigator !== 'undefined' && navigator.clipboard && listText) navigator.clipboard.writeText(listText).catch(() => {});
        } catch (_) {}
        const base = typeof window !== 'undefined' && /^(?:localhost|127\.0\.0\.1)$/i.test(window.location?.hostname || '') ? './packets-vocab.html' : 'https://alloflow-cdn.pages.dev/packets-vocab.html';
        const targetUrl = listText ? base + '#words=' + encodeURIComponent(listText) + '&from=alloflow' : base;
        if (typeof window !== 'undefined' && typeof window.open === 'function') window.open(targetUrl, '_blank', 'noopener,noreferrer');
        if (typeof addToast === 'function') addToast(glossaryText('glossary.packets_opened', 'Opened Offline Vocabulary Packet Maker pre-loaded with your glossary words (zero AI, Mailbox Lite ready).'), 'info');
      },
      className: toolButton + ' bg-white text-teal-800 border-teal-300 hover:bg-teal-50'
    }, glossaryText('glossary.open_packets', 'Offline Packet / Mailbox'))), studyOptionsOpen && activityWords.length > 0 && /*#__PURE__*/React.createElement("fieldset", {
      id: "glossary-study-options",
      "data-glossary-study-options": true,
      className: "mt-3 min-w-0 rounded-lg border border-sky-200 bg-sky-50 px-3 pb-2"
    }, /*#__PURE__*/React.createElement("legend", {
      className: "px-1 text-sm font-bold text-sky-900"
    }, glossaryText('glossary.study_sheet_options', 'Show on the study sheet')), /*#__PURE__*/React.createElement("div", {
      className: "flex flex-wrap gap-x-5"
    }, studyOptionChoices().map(choice => /*#__PURE__*/React.createElement("label", {
      key: choice[0],
      className: "inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-slate-800"
    }, /*#__PURE__*/React.createElement("input", {
      type: "checkbox",
      "data-study-option": choice[0],
      checked: !!studyOptions[choice[0]],
      onChange: e => changeStudyOption(choice[0], e.target.checked),
      className: "h-4 w-4"
    }), choice[1])))), glossaryCopyNotice && /*#__PURE__*/React.createElement("p", {
      "data-glossary-copy-status": "true",
      role: "status",
      "aria-live": "polite",
      className: "mt-2 text-xs font-semibold text-emerald-800"
    }, glossaryCopyNotice)), /*#__PURE__*/React.createElement("div", {
      className: "flex flex-wrap items-start gap-2"
    }, /*#__PURE__*/React.createElement("button", {
      type: "button",
      onClick: () => toggleGlossaryToolPanel('games'),
      "aria-expanded": glossaryToolsOpen.games,
      "aria-controls": "glossary-games-tools",
      className: toolButton + (glossaryToolsOpen.games ? ' bg-indigo-700 text-white border-indigo-700 hover:bg-indigo-800' : ' bg-white text-indigo-800 border-indigo-300 hover:bg-indigo-50')
    }, /*#__PURE__*/React.createElement(Gamepad2, {
      size: 16,
      "aria-hidden": "true"
    }), " ", glossaryText('common.start_game', 'Start game'), " ", /*#__PURE__*/React.createElement(ChevronDown, {
      size: 16,
      "aria-hidden": "true",
      className: glossaryToolsOpen.games ? 'rotate-180' : ''
    })), isTeacherMode && /*#__PURE__*/React.createElement("button", {
      type: "button",
      onClick: () => toggleGlossaryToolPanel('teacher'),
      "aria-expanded": glossaryToolsOpen.teacher,
      "aria-controls": "glossary-teacher-tools",
      className: toolButton + (glossaryToolsOpen.teacher ? ' bg-slate-800 text-white border-slate-800 hover:bg-slate-900' : ' bg-white text-slate-800 border-slate-300 hover:bg-slate-50')
    }, /*#__PURE__*/React.createElement(Settings, {
      size: 16,
      "aria-hidden": "true"
    }), " ", glossaryText('glossary.more_tools', 'More tools'), " ", /*#__PURE__*/React.createElement(ChevronDown, {
      size: 16,
      "aria-hidden": "true",
      className: glossaryToolsOpen.teacher ? 'rotate-180' : ''
    })))), isTeacherMode && /*#__PURE__*/React.createElement("p", {
      id: "glossary-tier-help",
      className: "text-xs text-blue-800"
    }, glossaryText('glossary.tier_help', 'Academic vocabulary appears across subjects; subject vocabulary is specific to this topic.'))), glossaryToolsOpen.games && /*#__PURE__*/React.createElement("div", {
      ref: lessonGamesRef,
      tabIndex: -1,
      role: "group",
      id: "glossary-games-tools",
      className: "rounded-lg border border-indigo-200 bg-indigo-50/70 p-3",
      "aria-labelledby": "glossary-games-tools-title"
    }, /*#__PURE__*/React.createElement("h2", {
      id: "glossary-games-tools-title",
      className: "mb-2 text-xs font-black tracking-wider text-indigo-800"
    }, glossaryText('common.start_game', 'Start game')), /*#__PURE__*/React.createElement("div", {
      className: "my-3 grid grid-cols-[repeat(auto-fit,minmax(min(100%,14rem),1fr))] items-end gap-3",
      "data-glossary-activity-settings": "true"
    }, /*#__PURE__*/React.createElement("label", {
      className: "flex min-w-0 flex-col gap-1 text-sm font-semibold"
    }, activityText('glossary.activities.words', 'Words for games'), /*#__PURE__*/React.createElement("select", {
      "aria-label": activityText('glossary.activities.words', 'Words for games'),
      value: activityScope,
      onChange: e => setActivityScope(e.target.value),
      "aria-describedby": "glossary-activity-pool",
      className: "min-h-11 max-w-full rounded-lg border border-slate-400 bg-white px-3 text-slate-800 focus-visible:ring-2 focus-visible:ring-indigo-600"
    }, /*#__PURE__*/React.createElement("option", {
      value: "all"
    }, activityText('glossary.activities.all', 'All glossary words')), /*#__PURE__*/React.createElement("option", {
      value: "filtered"
    }, activityText('glossary.activities.filtered', 'Current filtered words')))), /*#__PURE__*/React.createElement("label", {
      className: "flex min-w-0 flex-col gap-1 text-sm font-semibold"
    }, activityText('glossary.activities.board_size', 'Memory and Matching board size'), /*#__PURE__*/React.createElement("select", {
      "aria-label": activityText('glossary.activities.board_size', 'Memory and Matching board size'),
      value: activityBoardSize,
      onChange: e => setActivityBoardSize(e.target.value),
      className: "min-h-11 max-w-full rounded-lg border border-slate-400 bg-white px-3 text-slate-800 focus-visible:ring-2 focus-visible:ring-indigo-600"
    }, /*#__PURE__*/React.createElement("option", {
      value: "standard"
    }, activityText('glossary.activities.standard_size', 'Standard')), [4, 6, 8].map(size => /*#__PURE__*/React.createElement("option", {
      key: size,
      value: String(size)
    }, glossaryText('glossary.activities.pair_count', '{count} pairs', {
      count: size
    }))))), glossaryLanguages.length > 0 && /*#__PURE__*/React.createElement("label", {
      className: "flex min-w-0 flex-col gap-1 text-sm font-semibold"
    }, activityText('glossary.activities.word_search_language', 'Word Search language'), /*#__PURE__*/React.createElement("select", {
      "aria-label": activityText('glossary.activities.word_search_language', 'Word Search language'),
      "data-help-key": "glossary_puzzle_lang",
      value: wordSearchLang,
      onChange: e => {
        setWordSearchLang(e.target.value);
        if (gameMode === 'wordsearch') startScopedWordSearch(e.target.value);
      },
      className: "min-h-11 max-w-full rounded-lg border border-slate-400 bg-white px-3 text-slate-800 focus-visible:ring-2 focus-visible:ring-indigo-600"
    }, /*#__PURE__*/React.createElement("option", {
      value: glossaryBaseLanguage
    }, glossaryLanguageLabel(glossaryBaseLanguage)), glossaryLanguages.map(lang => /*#__PURE__*/React.createElement("option", {
      key: lang,
      value: lang
    }, glossaryLanguageLabel(lang)))))), /*#__PURE__*/React.createElement("p", {
      id: "glossary-activity-pool",
      role: "status",
      className: "mb-2 text-sm text-slate-700"
    }, glossaryText('glossary.activities.available_count', '{count} words available for games.', {
      count: activityWords.length
    }), " ", activityText('glossary.activities.next_round', 'Changes apply when you start an activity.')), !activityWords.length && /*#__PURE__*/React.createElement("p", {
      className: "mb-3 text-sm text-slate-700"
    }, activityText('glossary.activities.empty', 'No words are available in this selection. Choose all glossary words or adjust your search and filters.'), " ", /*#__PURE__*/React.createElement("button", {
      type: "button",
      onClick: () => setActivityScope('all'),
      className: "min-h-11 rounded px-2 font-bold text-indigo-700 underline focus-visible:ring-2 focus-visible:ring-indigo-600"
    }, activityText('glossary.activities.use_all', 'Use all glossary words'))), /*#__PURE__*/React.createElement("div", {
      className: "grid auto-rows-fr grid-cols-[repeat(auto-fit,minmax(min(100%,15rem),1fr))] gap-3",
      "data-glossary-game-grid": true
    }, /*#__PURE__*/React.createElement("button", {
      type: "button",
      "aria-label": (gameMode === 'wordsearch' ? glossaryText('common.regenerate', 'Regenerate') : glossaryText('common.start_game', 'Start game')) + ' ' + glossaryText('glossary.word_search', 'Word Search'),
      "data-help-key": "glossary_word_search",
      disabled: !activityWords.length,
      onClick: () => startScopedWordSearch(wordSearchLang),
      "aria-describedby": "glossary-activity-wordsearch-help",
      className: gameCard
    }, /*#__PURE__*/React.createElement(Gamepad2, {
      size: 20,
      className: "shrink-0",
      "aria-hidden": "true"
    }), " ", /*#__PURE__*/React.createElement("span", {
      className: "min-w-0 space-y-1"
    }, /*#__PURE__*/React.createElement("span", {
      className: "block"
    }, gameMode === 'wordsearch' ? glossaryText('common.regenerate', 'Regenerate') + ' ' + glossaryText('glossary.word_search', 'Word Search') : glossaryText('glossary.word_search', 'Word Search')), /*#__PURE__*/React.createElement("span", {
      id: "glossary-activity-wordsearch-help",
      className: "block text-xs font-normal leading-5 text-slate-600"
    }, activityText('glossary.activities.word_search_help', 'Find hidden words in the letter grid')))), /*#__PURE__*/React.createElement("button", {
      type: "button",
      "aria-label": detectiveLabel,
      "data-help-key": "glossary_definition_detective",
      disabled: !activityWords.length,
      onClick: () => startGlossaryActivity('detective', () => setDetectiveOpen(true)),
      "aria-describedby": "glossary-activity-detective-help",
      className: gameCard
    }, /*#__PURE__*/React.createElement(Search, {
      size: 20,
      className: "shrink-0",
      "aria-hidden": "true"
    }), " ", /*#__PURE__*/React.createElement("span", {
      className: "min-w-0 space-y-1"
    }, /*#__PURE__*/React.createElement("span", {
      className: "block"
    }, detectiveLabel), /*#__PURE__*/React.createElement("span", {
      id: "glossary-activity-detective-help",
      className: "block text-xs font-normal leading-5 text-slate-600"
    }, activityText('glossary.activities.detective_help', 'Match a word to its meaning')))), /*#__PURE__*/React.createElement("button", {
      type: "button",
      "aria-label": glossaryText('glossary.memory_game', 'Memory Game'),
      "data-help-key": "glossary_memory_game",
      disabled: !activityWords.length,
      onClick: () => startGlossaryActivity('memory', handleSetIsMemoryGameToTrue),
      "aria-describedby": "glossary-activity-memory-help",
      className: gameCard
    }, /*#__PURE__*/React.createElement(Brain, {
      size: 20,
      className: "shrink-0",
      "aria-hidden": "true"
    }), " ", /*#__PURE__*/React.createElement("span", {
      className: "min-w-0 space-y-1"
    }, /*#__PURE__*/React.createElement("span", {
      className: "block"
    }, glossaryText('glossary.memory_game', 'Memory Game')), /*#__PURE__*/React.createElement("span", {
      id: "glossary-activity-memory-help",
      className: "block text-xs font-normal leading-5 text-slate-600"
    }, glossaryText('glossary.activities.memory_help_count', '{count} pairs: remember words, pictures, or meanings', {
      count: Math.min(activityMemoryCount, activityBoardSize === 'standard' ? 10 : Number(activityBoardSize))
    })))), /*#__PURE__*/React.createElement("button", {
      type: "button",
      "aria-label": glossaryText('glossary.crossword', 'Crossword'),
      "data-help-key": "glossary_crossword",
      disabled: !activityWords.length,
      onClick: () => startGlossaryActivity('crossword', handleSetIsCrosswordGameToTrue),
      "aria-describedby": "glossary-activity-crossword-help",
      className: gameCard
    }, /*#__PURE__*/React.createElement(Gamepad2, {
      size: 20,
      className: "shrink-0",
      "aria-hidden": "true"
    }), " ", /*#__PURE__*/React.createElement("span", {
      className: "min-w-0 space-y-1"
    }, /*#__PURE__*/React.createElement("span", {
      className: "block"
    }, glossaryText('glossary.crossword', 'Crossword')), /*#__PURE__*/React.createElement("span", {
      id: "glossary-activity-crossword-help",
      className: "block text-xs font-normal leading-5 text-slate-600"
    }, activityText('glossary.activities.crossword_help', 'Solve clues and spell the words')))), /*#__PURE__*/React.createElement("button", {
      type: "button",
      "aria-label": glossaryText('glossary.matching', 'Matching'),
      "data-help-key": "glossary_matching",
      disabled: !activityWords.length,
      onClick: () => startGlossaryActivity('matching', handleSetIsMatchingGameToTrue),
      "aria-describedby": "glossary-activity-matching-help",
      className: gameCard
    }, /*#__PURE__*/React.createElement(GitMerge, {
      size: 20,
      className: "shrink-0",
      "aria-hidden": "true"
    }), " ", /*#__PURE__*/React.createElement("span", {
      className: "min-w-0 space-y-1"
    }, /*#__PURE__*/React.createElement("span", {
      className: "block"
    }, glossaryText('glossary.matching', 'Matching')), /*#__PURE__*/React.createElement("span", {
      id: "glossary-activity-matching-help",
      className: "block text-xs font-normal leading-5 text-slate-600"
    }, glossaryText('glossary.activities.matching_help_count', '{count} pairs: connect words with meanings or pictures', {
      count: Math.min(activityMatchingCount, activityBoardSize === 'standard' ? 8 : Number(activityBoardSize))
    })))), isTeacherMode && /*#__PURE__*/React.createElement("button", {
      type: "button",
      "aria-label": glossaryText('glossary.bingo', 'Bingo Generator'),
      "data-help-key": "glossary_bingo",
      disabled: !activityWords.length,
      onClick: () => startGlossaryActivity('bingo', handleSetIsBingoGameToTrue),
      "aria-describedby": "glossary-activity-bingo-help",
      className: gameCard
    }, /*#__PURE__*/React.createElement(Gamepad2, {
      size: 20,
      className: "shrink-0",
      "aria-hidden": "true"
    }), " ", /*#__PURE__*/React.createElement("span", {
      className: "min-w-0 space-y-1"
    }, /*#__PURE__*/React.createElement("span", {
      className: "block"
    }, glossaryText('glossary.bingo', 'Bingo Generator')), /*#__PURE__*/React.createElement("span", {
      id: "glossary-activity-bingo-help",
      className: "block text-xs font-normal leading-5 text-slate-600"
    }, activityText('glossary.activities.bingo_help', 'Create cards for group play')))), /*#__PURE__*/React.createElement("button", {
      type: "button",
      "aria-label": glossaryText('glossary.play_bingo', 'Play Bingo'),
      "data-help-key": "glossary_play_bingo",
      disabled: !activityWords.length,
      onClick: () => startGlossaryActivity('studentBingo', handleSetIsStudentBingoGameToTrue),
      "aria-describedby": "glossary-activity-studentBingo-help",
      className: gameCard
    }, /*#__PURE__*/React.createElement(Gamepad2, {
      size: 20,
      className: "shrink-0",
      "aria-hidden": "true"
    }), " ", /*#__PURE__*/React.createElement("span", {
      className: "min-w-0 space-y-1"
    }, /*#__PURE__*/React.createElement("span", {
      className: "block"
    }, glossaryText('glossary.play_bingo', 'Play Bingo')), /*#__PURE__*/React.createElement("span", {
      id: "glossary-activity-studentBingo-help",
      className: "block text-xs font-normal leading-5 text-slate-600"
    }, activityText('glossary.activities.studentBingo_help', 'Mark the words you hear')))), /*#__PURE__*/React.createElement("button", {
      type: "button",
      "aria-label": glossaryText('glossary.scramble', 'Word Scramble'),
      "data-help-key": "glossary_scramble",
      disabled: !activityWords.length,
      onClick: () => startGlossaryActivity('scramble', handleSetIsWordScrambleGameToTrue),
      "aria-describedby": "glossary-activity-scramble-help",
      className: gameCard
    }, /*#__PURE__*/React.createElement(Shuffle, {
      size: 20,
      className: "shrink-0",
      "aria-hidden": "true"
    }), " ", /*#__PURE__*/React.createElement("span", {
      className: "min-w-0 space-y-1"
    }, /*#__PURE__*/React.createElement("span", {
      className: "block"
    }, glossaryText('glossary.scramble', 'Word Scramble')), /*#__PURE__*/React.createElement("span", {
      id: "glossary-activity-scramble-help",
      className: "block text-xs font-normal leading-5 text-slate-600"
    }, activityText('glossary.activities.scramble_help', 'Unscramble letters to practice spelling')))), /*#__PURE__*/React.createElement("button", {
      type: "button",
      "aria-label": activityText('glossary.activities.fill_gap', 'Fill the Gap'),
      "data-help-key": "glossary_fill_gap",
      "data-glossary-fill-gap": true,
      disabled: !fillGapReady,
      onClick: startFillGap,
      "aria-describedby": "glossary-activity-fillGap-help",
      className: gameCard
    }, /*#__PURE__*/React.createElement(Pencil, {
      size: 20,
      className: "shrink-0",
      "aria-hidden": "true"
    }), " ", /*#__PURE__*/React.createElement("span", {
      className: "min-w-0 space-y-1"
    }, /*#__PURE__*/React.createElement("span", {
      className: "block"
    }, activityText('glossary.activities.fill_gap', 'Fill the Gap')), /*#__PURE__*/React.createElement("span", {
      id: "glossary-activity-fillGap-help",
      className: "block text-xs font-normal leading-5 text-slate-600"
    }, fillGapReady ? activityText('glossary.activities.fill_gap_help', 'Put each word back into a sentence from the passage') : activityText('glossary.activities.fill_gap_needs', 'Needs at least 3 glossary words that appear in the passage')))))), isTeacherMode && glossaryToolsOpen.teacher && /*#__PURE__*/React.createElement("div", {
      role: "group",
      id: "glossary-teacher-tools",
      className: "rounded-lg border border-slate-300 bg-white p-3",
      "aria-labelledby": "glossary-teacher-tools-title"
    }, /*#__PURE__*/React.createElement("h2", {
      id: "glossary-teacher-tools-title",
      className: "mb-2 text-xs font-black tracking-wider text-slate-700"
    }, glossaryText('glossary.more_tools', 'More tools')), /*#__PURE__*/React.createElement("div", {
      className: "flex flex-wrap items-center gap-2"
    }, /*#__PURE__*/React.createElement("label", {
      "data-help-key": "glossary_image_size",
      className: "min-h-11 inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-bold text-slate-700"
    }, /*#__PURE__*/React.createElement(ImageIcon, {
      size: 16,
      "aria-hidden": "true"
    }), /*#__PURE__*/React.createElement("span", null, glossaryText('glossary.image_size_tooltip', 'Adjust Image Size')), /*#__PURE__*/React.createElement("input", {
      "aria-label": glossaryText('glossary.image_size_tooltip', 'Adjust Image Size'),
      "aria-valuetext": glossaryText('glossary.image_size_px', '{px} pixels', {
        px: glossaryImageSize
      }),
      type: "range",
      min: "64",
      max: "300",
      step: "16",
      value: glossaryImageSize,
      onChange: e => setGlossaryImageSize(Number(e.target.value)),
      className: "w-24 accent-blue-600"
    })), /*#__PURE__*/React.createElement("button", {
      type: "button",
      onClick: runCurrentGlossaryHealthCheck,
      disabled: !glossaryHealthConnectionReady || isRunningHealthCheck || generatedContent?.type !== 'glossary',
      "aria-describedby": !glossaryHealthConnectionReady ? 'glossary-health-connection-help' : undefined,
      className: secondaryButton + ' disabled:opacity-50 disabled:cursor-not-allowed'
    }, isRunningHealthCheck ? /*#__PURE__*/React.createElement(RefreshCw, {
      size: 16,
      className: "animate-spin motion-reduce:animate-none",
      "aria-hidden": "true"
    }) : /*#__PURE__*/React.createElement(CheckCircle2, {
      size: 16,
      "aria-hidden": "true"
    }), " ", isRunningHealthCheck ? glossaryText('common.processing', 'Processing...') : glossaryHealthCheck ? glossaryText('glossary_health.rerun', 'Re-run health check') : glossaryText('glossary_health.run', 'Run health check')), !glossaryHealthConnectionReady && /*#__PURE__*/React.createElement("div", {
      id: "glossary-health-connection-help",
      className: "w-full rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm text-slate-700"
    }, /*#__PURE__*/React.createElement("p", null, glossaryText('glossary_health.connection_required', 'The optional AI health check needs an AI connection. Open AI Backend Settings to connect. You can use this glossary and its activities without AI.')), typeof window.__alloOpenAiSetup === 'function' && /*#__PURE__*/React.createElement("button", {
      type: "button",
      onClick: () => window.__alloOpenAiSetup(),
      className: secondaryButton + ' mt-2'
    }, glossaryText('tooltips.ai_backend_settings', 'AI Backend Settings'))), /*#__PURE__*/React.createElement("label", {
      className: "min-h-11 inline-flex min-w-0 max-w-full flex-wrap items-center gap-2 rounded-lg border border-violet-200 bg-violet-50 px-3 py-2 text-sm font-bold text-violet-900"
    }, /*#__PURE__*/React.createElement("span", null, glossaryText('glossary.audio_scope', 'Audio to prepare')), /*#__PURE__*/React.createElement("select", {
      "aria-label": glossaryText('glossary.audio_scope', 'Audio to prepare'),
      "aria-describedby": "glossary-audio-prep-help",
      value: glossaryAudioScope,
      onChange: e => setGlossaryAudioScope(e.target.value),
      disabled: glossaryAudioPrep.busy || !!glossaryAudioEditState.busyKey,
      className: "min-h-9 min-w-0 max-w-full rounded-md border border-violet-300 bg-white px-2 text-sm focus:ring-2 focus:ring-violet-600"
    }, /*#__PURE__*/React.createElement("option", {
      value: "core"
    }, glossaryText('glossary.audio_scope_core', 'Terms + definitions')), /*#__PURE__*/React.createElement("option", {
      value: "terms"
    }, glossaryText('glossary.audio_scope_terms', 'Terms only')), glossaryLanguages.length > 0 && /*#__PURE__*/React.createElement("option", {
      value: "all"
    }, glossaryText('glossary.audio_scope_all', 'All fields')))), /*#__PURE__*/React.createElement("button", {
      type: "button",
      onClick: glossaryAudioPrep.busy ? stopPreparingGlossaryAudio : handlePrepareGlossaryAudio,
      disabled: !glossaryAudioPrep.busy && (!!glossaryAudioEditState.busyKey || !generatedContent?.data?.length),
      "aria-busy": glossaryAudioPrep.busy,
      "aria-label": glossaryAudioPrep.busy ? glossaryText('glossary.audio_stop_preparing', 'Stop preparing audio') : glossaryPrepareAudioLabel,
      "aria-describedby": "glossary-audio-prep-help glossary-audio-prep-status",
      className: toolButton + ' bg-violet-700 text-white border-violet-700 hover:bg-violet-800 disabled:opacity-60',
      "data-help-key": "glossary_prepare_audio"
    }, glossaryAudioPrep.busy ? /*#__PURE__*/React.createElement(StopCircle, {
      size: 16,
      "aria-hidden": "true"
    }) : /*#__PURE__*/React.createElement(Volume2, {
      size: 16,
      "aria-hidden": "true"
    }), " ", glossaryAudioPrep.busy ? glossaryText('glossary.audio_stop_preparing', 'Stop preparing audio') : glossaryPrepareAudioLabel, glossaryAudioPrep.busy && glossaryAudioPrep.total > 0 && /*#__PURE__*/React.createElement("span", {
      "aria-hidden": "true"
    }, glossaryAudioPrep.done, "/", glossaryAudioPrep.total))), /*#__PURE__*/React.createElement("p", {
      id: "glossary-audio-prep-help",
      className: "mt-2 text-xs text-slate-600"
    }, glossaryText('glossary.audio_prepare_help', 'Prepares all glossary words and saves recordings for later playback. Existing recordings are reused.'), glossaryLanguages.length > 0 && /*#__PURE__*/React.createElement(React.Fragment, null, " ", glossaryText('glossary.audio_scope_all_help', 'All fields includes translations.'))), /*#__PURE__*/React.createElement("p", {
      id: "glossary-audio-prep-status",
      role: "status",
      "aria-live": "polite",
      className: "mt-2 text-xs text-slate-600"
    }, glossaryAudioPrep.message)), /*#__PURE__*/React.createElement("div", {
      className: "flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-blue-200/70 pt-2 print:hidden",
      "data-glossary-search-feedback": true
    }, /*#__PURE__*/React.createElement("div", {
      className: "flex flex-wrap items-center gap-2.5"
    }, /*#__PURE__*/React.createElement("p", {
      className: "text-sm font-semibold text-blue-900",
      "data-glossary-result-count": true
    }, glossaryResultText), quickList && /*#__PURE__*/React.createElement("span", {
      className: "hidden text-sm font-semibold text-blue-900",
      "data-glossary-result-short": true,
      "aria-hidden": "true",
      dir: "ltr"
    }, glossaryResultCount, "/", glossaryTotalCount), isTeacherMode && /*#__PURE__*/React.createElement("label", {
      "data-glossary-tier-filter": true,
      id: glossaryOptionsId + '-tier',
      onKeyDown: closeListOptions,
      className: "inline-flex min-h-11 items-center gap-2 text-xs font-bold text-blue-900"
    }, glossaryText('common.show', 'Show'), /*#__PURE__*/React.createElement("select", {
      value: glossaryTierFilterValue,
      "aria-describedby": "glossary-tier-help",
      "data-help-key": "glossary_filter_all",
      onChange: e => setGlossaryTierFilter(e.target.value),
      className: "min-h-11 rounded-lg border border-blue-300 bg-white px-2 text-sm font-normal text-slate-800 focus-visible:ring-2 focus-visible:ring-indigo-600"
    }, /*#__PURE__*/React.createElement("option", {
      value: "all"
    }, glossaryText('glossary.filter_all', 'All')), /*#__PURE__*/React.createElement("option", {
      value: "academic"
    }, glossaryText('glossary.label_tier2', 'Academic')), /*#__PURE__*/React.createElement("option", {
      value: "domain"
    }, glossaryText('glossary.label_tier3', 'Subject')), typeof handleSetGlossaryFilterToCore === 'function' && (glossaryFilter === 'core' || glossaryAllWords.some(item => item && item.tier === 'Core')) && /*#__PURE__*/React.createElement("option", {
      value: "core"
    }, glossaryText('glossary.label_tier1', 'Core')))), glossaryHasFilters && /*#__PURE__*/React.createElement("button", {
      type: "button",
      onClick: clearGlossaryFilters,
      className: "min-h-11 inline-flex items-center justify-center gap-1.5 rounded-lg border border-blue-300 bg-white px-3 py-1.5 text-xs font-bold text-blue-900 transition-colors hover:border-indigo-400 hover:bg-indigo-50 focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2"
    }, glossaryText('glossary.clear_filters', 'Clear filters'))), /*#__PURE__*/React.createElement("div", {
      className: "flex flex-wrap items-center gap-3"
    }, glossaryContextControl('text-blue-900'), !isEditingGlossary && glossaryHasTransliterations && /*#__PURE__*/React.createElement("button", {
      type: "button",
      "data-glossary-transliteration-toggle": true,
      "aria-pressed": showTransliteration,
      onClick: () => setShowTransliteration(prev => !prev),
      className: 'min-h-11 inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors motion-reduce:transition-none focus-visible:ring-2 focus-visible:ring-indigo-600 ' + (showTransliteration ? 'border-indigo-700 bg-indigo-700 text-white' : 'border-blue-300 bg-white text-blue-900 hover:bg-indigo-50')
    }, /*#__PURE__*/React.createElement("span", {
      "aria-hidden": "true"
    }, "Aa"), /*#__PURE__*/React.createElement("span", null, showTransliteration ? glossaryText('glossary.transliteration_on', 'Transliteration: On') : glossaryText('glossary.transliteration_off', 'Transliteration: Off'))), !isEditingGlossary && glossaryHasVocalizedText && /*#__PURE__*/React.createElement("button", {
      type: "button",
      "data-glossary-vowel-marks-toggle": true,
      "aria-pressed": showVowelMarks,
      onClick: () => setShowVowelMarks(prev => !prev),
      className: 'min-h-11 inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors motion-reduce:transition-none focus-visible:ring-2 focus-visible:ring-indigo-600 ' + (showVowelMarks ? 'border-indigo-700 bg-indigo-700 text-white' : 'border-blue-300 bg-white text-blue-900 hover:bg-indigo-50')
    }, /*#__PURE__*/React.createElement("span", {
      "aria-hidden": "true"
    }, "אָ"), /*#__PURE__*/React.createElement("span", null, showVowelMarks ? glossaryText('glossary.vowel_marks_on', 'Vowel marks: On') : glossaryText('glossary.vowel_marks_off', 'Vowel marks: Off'))), !isEditingGlossary && glossaryTotalCount > 0 && /*#__PURE__*/React.createElement("button", {
      type: "button",
      "data-glossary-density-toggle": true,
      id: glossaryOptionsId + '-density',
      onKeyDown: closeListOptions,
      "aria-pressed": glossaryDensity === 'compact',
      "aria-label": glossaryText('glossary.compact_view', 'Compact view'),
      onClick: toggleGlossaryDensity,
      className: 'min-h-11 inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors motion-reduce:transition-none focus-visible:ring-2 focus-visible:ring-indigo-600 ' + (glossaryDensity === 'compact' ? 'border-indigo-700 bg-indigo-700 text-white' : 'border-blue-300 bg-white text-blue-900 hover:bg-indigo-50')
    }, /*#__PURE__*/React.createElement("span", {
      "aria-hidden": "true"
    }, glossaryDensity === 'compact' ? '≡' : '▤'), /*#__PURE__*/React.createElement("span", null, glossaryText('glossary.compact_label', 'Compact'))), !isEditingGlossary && glossaryResultCount >= 2 && /*#__PURE__*/React.createElement("button", {
      type: "button",
      "data-glossary-inline-study": true,
      "aria-pressed": glossaryInlineStudy,
      onClick: () => {
        setGlossaryInlineStudy(prev => {
          if (!prev) {
            setGlossaryRevealedKeys(new Set());
            setGlossaryStudyFilter('all');
          }
          return !prev;
        });
      },
      className: 'min-h-11 inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors motion-reduce:transition-none focus-visible:ring-2 focus-visible:ring-indigo-600 ' + (glossaryInlineStudy ? 'border-indigo-700 bg-indigo-700 text-white' : 'border-indigo-300 bg-white text-indigo-800 hover:bg-indigo-50')
    }, /*#__PURE__*/React.createElement("span", {
      "aria-hidden": "true"
    }, glossaryInlineStudy ? '✓' : '🧠'), /*#__PURE__*/React.createElement("span", null, glossaryInlineStudy ? glossaryText('glossary.exit_self_test', 'Exit self-test') : glossaryText('glossary.self_test', 'Self-test')))), /*#__PURE__*/React.createElement("p", {
      className: "sr-only",
      role: "status",
      "aria-live": "polite",
      "aria-atomic": "true",
      "data-glossary-search-announcement": true
    }, glossarySearchAnnouncement)), renderGlossaryAudioReviewPanel()), showAdjustment && /*#__PURE__*/React.createElement("div", {
      "data-glossary-adjustment": true,
      id: glossaryOptionsId + '-adjust'
    }, props.adjustmentPanel));
  }
  // Wrapped in a Fragment so the phonics popup can render as a sibling of
  // the main content. The popup state (phonicsData) lives at the host level
  // and is set by handlePhonicsClick — same one the simplified view uses.
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    "data-glossary-view": "true",
    className: "space-y-6"
  }, renderGlossaryToolbar(), isInteractiveFlashcards && Array.isArray(generatedContent?.data) && generatedContent.data.length > 0 && /*#__PURE__*/React.createElement("div", {
    ref: flashcardDialogRef,
    "data-glossary-flashcard-dialog": "true",
    style: {
      margin: 0
    },
    role: "dialog",
    "aria-modal": "true",
    "aria-label": activeDeckLabel,
    tabIndex: -1,
    onKeyDown: handleFlashcardDialogKeyDown,
    className: "fixed inset-0 z-[260] bg-slate-900/95 backdrop-blur-md flex flex-col items-center justify-start p-4 sm:p-6 animate-in fade-in duration-300 motion-reduce:animate-none motion-reduce:transition-none overflow-auto"
  }, /*#__PURE__*/React.createElement("div", {
    "data-flashcard-header": true,
    className: "mb-2.5 w-full max-w-4xl space-y-2"
  }, flashcardMode === 'standard' && !isFlashcardQuizMode && glossaryContextControl('text-white'), /*#__PURE__*/React.createElement("div", {
    className: "flex items-center justify-end gap-2"
  }, /*#__PURE__*/React.createElement("div", {
    className: "min-w-0 flex-1"
  }, flashcardMode === 'standard' && glossaryLanguages.length > 0 && /*#__PURE__*/React.createElement("div", {
    className: "min-w-0 max-w-full"
  }, /*#__PURE__*/React.createElement("select", {
    "aria-label": standardDeckLabel,
    value: standardDeckLang,
    onChange: e => setStandardDeckLang(e.target.value),
    className: "min-h-11 w-full min-w-0 max-w-full bg-slate-800 text-white border border-slate-600 rounded-lg px-3 py-2 text-sm font-bold focus:ring-2 focus:ring-indigo-500  shadow-lg"
  }, /*#__PURE__*/React.createElement("option", {
    value: "English Only"
  }, glossaryBaseLanguage === 'English' ? glossaryText('languages.english_only', 'English Only') : glossaryText('glossary.base_language_only', '{language} only', {
    language: glossaryLanguageLabel(glossaryBaseLanguage)
  })), glossaryLanguages.map(l => /*#__PURE__*/React.createElement("option", {
    key: l,
    value: l
  }, "+ ", glossaryLanguageLabel(l))))), flashcardMode === 'language' && glossaryLanguages.length > 1 && /*#__PURE__*/React.createElement("div", {
    className: "min-w-0 max-w-full"
  }, /*#__PURE__*/React.createElement("select", {
    "aria-label": languageDeckLabel,
    value: flashcardLang,
    onChange: e => setFlashcardLang(e.target.value),
    className: "min-h-11 w-full min-w-0 max-w-full bg-slate-800 text-white border border-slate-600 rounded-lg px-3 py-2 text-sm font-bold focus:ring-2 focus:ring-indigo-500 "
  }, glossaryLanguages.map(l => /*#__PURE__*/React.createElement("option", {
    key: l,
    value: l
  }, glossaryLanguageLabel(l)))))), /*#__PURE__*/React.createElement("div", {
    "data-flashcard-header-actions": true,
    className: "flex shrink-0 items-center gap-2"
  }, /*#__PURE__*/React.createElement(GlossaryReadingSettingsButton, {
    t: t,
    label: glossaryText('reading_settings.title', 'Reading settings'),
    className: "w-12 h-12 shrink-0 text-lg text-white/80 hover:text-white bg-white/10 hover:bg-white/20 focus-visible:ring-white focus-visible:ring-offset-slate-950"
  }), /*#__PURE__*/React.createElement("button", {
    ref: flashcardCloseRef,
    type: "button",
    onClick: closeInteractiveFlashcards,
    className: "min-h-12 min-w-12 inline-flex items-center justify-center text-white/80 hover:text-white bg-white/10 hover:bg-white/20 p-2 rounded-full transition-colors motion-reduce:transition-none z-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950",
    "aria-label": glossaryText('common.close', 'Close')
  }, /*#__PURE__*/React.createElement(X, {
    size: 32,
    "aria-hidden": "true"
  })))), /*#__PURE__*/React.createElement("div", {
    className: "hidden sm:flex flex-wrap items-center gap-2"
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    "aria-pressed": showFlashcardImages,
    onClick: handleToggleShowFlashcardImages,
    className: `flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-bold transition-colors shadow-lg border  focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950 ${showFlashcardImages ? 'bg-indigo-600 text-white border-indigo-500' : 'bg-slate-800 text-slate-300 border-slate-700 hover:text-white'}`,
    title: glossaryText('flashcards.tooltip_toggle_images', 'Toggle Glossary Images on Card Front'),
    "aria-label": showFlashcardImages ? glossaryText('flashcards.hide_images', 'Hide Images') : glossaryText('flashcards.show_images', 'Show Images')
  }, /*#__PURE__*/React.createElement(ImageIcon, {
    size: 16,
    "aria-hidden": "true"
  }), " ", showFlashcardImages ? glossaryText('flashcards.hide_images', 'Hide Images') : glossaryText('flashcards.show_images', 'Show Images')), /*#__PURE__*/React.createElement("button", {
    type: "button",
    "aria-pressed": isFlashcardQuizMode,
    onClick: handleToggleFlashcardQuizMode,
    className: `flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-bold transition-colors shadow-lg border  focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950 ${isFlashcardQuizMode ? 'bg-yellow-500 text-indigo-900 border-yellow-400' : 'bg-slate-800 text-slate-300 border-slate-700 hover:text-white'}`,
    title: glossaryQuizToggleLabel,
    "aria-label": glossaryQuizToggleLabel
  }, isFlashcardQuizMode ? /*#__PURE__*/React.createElement(CheckCircle2, {
    size: 16,
    "aria-hidden": "true"
  }) : /*#__PURE__*/React.createElement(Brain, {
    size: 16,
    "aria-hidden": "true"
  }), isFlashcardQuizMode ? glossaryText('flashcards.quiz_mode_on', 'Self-quiz: On') : glossaryText('flashcards.quiz_mode_off', 'Self-quiz: Off')), flashcardRoundIndices.length > 1 && /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-flashcard-shuffle": "true",
    "aria-pressed": !!flashcardShuffledKeys,
    onClick: toggleFlashcardShuffle,
    className: `flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-bold transition-colors shadow-lg border focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950 ${flashcardShuffledKeys ? 'bg-emerald-700 text-white border-emerald-400' : 'bg-slate-800 text-slate-300 border-slate-700 hover:text-white'}`,
    title: glossaryText('flashcards.tooltip_shuffle', 'Shuffle card order'),
    "aria-label": flashcardShuffledKeys ? glossaryText('flashcards.unshuffle', 'Restore card order') : glossaryText('flashcards.shuffle', 'Shuffle cards')
  }, /*#__PURE__*/React.createElement(Shuffle, {
    size: 16,
    "aria-hidden": "true"
  }), flashcardShuffledKeys ? glossaryText('flashcards.shuffled', 'Shuffled') : glossaryText('flashcards.shuffle_short', 'Shuffle')), glossaryHasTransliterations && /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-flashcard-transliteration-toggle": "true",
    "aria-pressed": showTransliteration,
    onClick: () => setShowTransliteration(prev => !prev),
    className: `flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-bold transition-colors shadow-lg border focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950 ${showTransliteration ? 'bg-indigo-600 text-white border-indigo-400' : 'bg-slate-800 text-slate-300 border-slate-700 hover:text-white'}`
  }, showTransliteration ? glossaryText('glossary.transliteration_on', 'Transliteration: On') : glossaryText('glossary.transliteration_off', 'Transliteration: Off')), glossaryHasVocalizedText && /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-flashcard-vowel-marks-toggle": "true",
    "aria-pressed": showVowelMarks,
    onClick: () => setShowVowelMarks(prev => !prev),
    className: `flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-bold transition-colors shadow-lg border focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950 ${showVowelMarks ? 'bg-indigo-600 text-white border-indigo-400' : 'bg-slate-800 text-slate-300 border-slate-700 hover:text-white'}`
  }, showVowelMarks ? glossaryText('glossary.vowel_marks_on', 'Vowel marks: On') : glossaryText('glossary.vowel_marks_off', 'Vowel marks: Off')))), /*#__PURE__*/React.createElement("div", {
    id: "flashcard-live-status",
    className: "sr-only",
    "aria-live": "polite",
    "aria-atomic": "true"
  }, flashcardStatusText), flashcardSummary ? renderFlashcardSummary() : /*#__PURE__*/React.createElement("div", {
    className: "w-full max-w-4xl min-w-0"
  }, /*#__PURE__*/React.createElement("div", {
    className: "mb-3 px-2"
  }, /*#__PURE__*/React.createElement("div", {
    "data-flashcard-progress-heading": true,
    className: "flex flex-wrap items-center justify-between gap-2 text-white/80 mb-1"
  }, /*#__PURE__*/React.createElement("span", {
    className: "min-w-0 max-w-full font-bold text-lg flex flex-wrap items-center gap-2"
  }, activeDeckLabel, /*#__PURE__*/React.createElement("span", {
    className: "text-sm font-normal opacity-70"
  }, "(", flashcardRoundPosition + 1, "/", flashcardRoundIndices.length, ")")), /*#__PURE__*/React.createElement("div", {
    className: "hidden md:flex items-center gap-2 text-xs font-bold"
  }, /*#__PURE__*/React.createElement("span", {
    className: "rounded-full bg-emerald-500/15 text-emerald-100 border border-emerald-400/40 px-2 py-0.5"
  }, flashcardKnownLabel, " ", knownCount), /*#__PURE__*/React.createElement("span", {
    className: "rounded-full bg-amber-500/15 text-amber-100 border border-amber-400/40 px-2 py-0.5"
  }, flashcardLearningLabel, " ", learningCount), (isPlaying || flashcardDictAudioKey) && /*#__PURE__*/React.createElement("span", {
    className: "rounded-full bg-yellow-400 text-slate-900 px-2 py-0.5 animate-pulse motion-reduce:animate-none"
  }, audioReviewLabel)), isFlashcardQuizMode && (flashcardScore > 0 || learningCount > 0) && /*#__PURE__*/React.createElement("div", {
    className: "bg-yellow-500 text-indigo-900 px-3 py-0.5 rounded-full text-sm font-black shadow-sm animate-in zoom-in motion-reduce:animate-none"
  }, glossaryText('flashcards.score_label', 'Score:'), " ", flashcardScore ?? 0), /*#__PURE__*/React.createElement("div", {
    className: "sm:hidden flex gap-2"
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    "aria-pressed": showFlashcardImages,
    "aria-label": showFlashcardImages ? glossaryText('flashcards.hide_images', 'Hide Images') : glossaryText('flashcards.show_images', 'Show Images'),
    onClick: handleToggleShowFlashcardImages,
    className: `min-h-11 min-w-11 inline-flex items-center justify-center rounded-lg border transition-colors  focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950 ${showFlashcardImages ? 'bg-indigo-600 border-indigo-500 text-white' : 'bg-slate-800 border-slate-700 text-slate-300'}`
  }, /*#__PURE__*/React.createElement(ImageIcon, {
    size: 16,
    "aria-hidden": "true"
  })), /*#__PURE__*/React.createElement("button", {
    type: "button",
    "aria-pressed": isFlashcardQuizMode,
    "aria-label": glossaryQuizToggleLabel,
    onClick: handleToggleFlashcardQuizMode,
    className: `min-h-11 min-w-11 inline-flex items-center justify-center rounded-lg border transition-colors  focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950 ${isFlashcardQuizMode ? 'bg-yellow-500 border-yellow-400 text-indigo-900' : 'bg-slate-800 border-slate-700 text-slate-300'}`
  }, /*#__PURE__*/React.createElement(Brain, {
    size: 16,
    "aria-hidden": "true"
  })), flashcardRoundIndices.length > 1 && /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-flashcard-shuffle-mobile": "true",
    "aria-pressed": !!flashcardShuffledKeys,
    "aria-label": flashcardShuffledKeys ? glossaryText('flashcards.unshuffle', 'Restore card order') : glossaryText('flashcards.shuffle', 'Shuffle cards'),
    onClick: toggleFlashcardShuffle,
    className: `min-h-11 min-w-11 inline-flex items-center justify-center rounded-lg border transition-colors focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950 ${flashcardShuffledKeys ? 'bg-emerald-700 border-emerald-400 text-white' : 'bg-slate-800 border-slate-700 text-slate-300'}`
  }, /*#__PURE__*/React.createElement(Shuffle, {
    size: 16,
    "aria-hidden": "true"
  })))), renderFlashcardProgressDots()), /*#__PURE__*/React.createElement("div", {
    "data-flashcard-body": "true",
    style: {
      overflowWrap: 'break-word',
      wordBreak: 'normal',
      hyphens: 'none'
    },
    className: "relative w-full min-w-0 cursor-pointer group",
    onClick: handleToggleIsFlashcardFlipped
  }, /*#__PURE__*/React.createElement("div", {
    key: flashcardTransitionKey,
    className: "w-full min-w-0 shadow-2xl rounded-3xl"
  }, /*#__PURE__*/React.createElement("div", {
    "data-flashcard-face": "front",
    style: {
      display: isFlashcardFlipped ? 'none' : 'flex'
    },
    className: "relative min-h-64 sm:min-h-[330px] bg-white rounded-3xl p-4 sm:p-6 flex-col items-center justify-center text-center border-4 border-blue-100 shadow-inner"
  }, flashcardMode === 'standard' ? /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    className: "self-start mb-2 text-xs font-bold text-blue-700 uppercase tracking-widest"
  }, flashcardTermLabel), showFlashcardImages && generatedContent?.data[flashcardIndex].image && /*#__PURE__*/React.createElement("div", {
    className: "mb-3 w-full flex justify-center"
  }, /*#__PURE__*/React.createElement("img", {
    loading: "lazy",
    src: generatedContent?.data[flashcardIndex].image,
    alt: getGlossaryImageAlt(generatedContent?.data[flashcardIndex]),
    role: getGlossaryImageAlt(generatedContent?.data[flashcardIndex]) ? undefined : "presentation",
    className: "max-h-36 sm:max-h-44 max-w-full object-contain rounded-lg shadow-sm border border-slate-100",
    decoding: "async"
  })), /*#__PURE__*/React.createElement("h2", {
    className: `${showFlashcardImages && generatedContent?.data[flashcardIndex].image ? 'text-2xl sm:text-3xl md:text-5xl' : 'text-2xl sm:text-4xl md:text-7xl'} max-w-full font-black text-slate-800 hover:text-blue-600 transition-colors`
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-flashcard-speech-btn": "true",
    onClick: e => {
      e.stopPropagation();
      handleGlossarySpeak(generatedContent?.data[flashcardIndex], 'term', generatedContent?.data[flashcardIndex].term, 'fc-front', glossaryFieldLanguage(generatedContent, generatedContent?.data[flashcardIndex], 'term'));
    },
    "aria-label": `${glossaryText('common.click_read_aloud', 'Click to read aloud')}: ${generatedContent?.data[flashcardIndex].term}`,
    title: glossaryText('flashcards.tooltip_audio', 'Click to listen'),
    className: "min-h-11 max-w-full inline-flex items-center justify-center gap-2 appearance-none border-0 bg-transparent p-0 text-inherit [font:inherit] cursor-pointer rounded  focus-visible:ring-2 focus-visible:ring-indigo-700 focus-visible:ring-offset-2"
  }, /*#__PURE__*/React.createElement("span", _extends({
    "data-flashcard-term-text": true
  }, glossaryLanguageAttrs(glossaryFieldLanguage(generatedContent, currentFlashcardItem, 'term'))), mv(generatedContent?.data[flashcardIndex].term)))), renderFlashcardSoundOutStrip(currentFlashcardItem, 'front'), standardDeckLang !== 'English Only' && /*#__PURE__*/React.createElement("div", {
    className: "mt-3 pt-3 border-t border-slate-100 w-2/3 animate-in fade-in slide-in-from-bottom-2 motion-reduce:animate-none"
  }, /*#__PURE__*/React.createElement("p", {
    "data-flashcard-translation-language": true,
    className: "max-w-full break-words text-xs font-bold text-indigo-600 uppercase mb-1"
  }, glossaryLanguageLabel(standardDeckLang)), /*#__PURE__*/React.createElement("h3", {
    className: "text-2xl sm:text-3xl md:text-4xl max-w-full font-bold text-indigo-600",
    dir: glossaryLanguageInfo(standardDeckLang).dir
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-flashcard-speech-btn": "true",
    onClick: e => {
      e.stopPropagation();
      const fullTrans = glossaryTranslationText(generatedContent?.data[flashcardIndex].translations?.[standardDeckLang]) || "";
      const term = fullTrans.search(/[:：]/) >= 0 ? fullTrans.split(/[:：]/)[0].trim() : "";
      if (term) handleUncachedGlossarySpeak(term, `fc-front-${standardDeckLang}`, standardDeckLang);
    },
    disabled: !((glossaryTranslationText(generatedContent?.data[flashcardIndex].translations?.[standardDeckLang]) || "").search(/[:：]/) >= 0 && (glossaryTranslationText(generatedContent?.data[flashcardIndex].translations?.[standardDeckLang]) || "").split(/[:：]/)[0].trim()),
    "aria-label": `${glossaryText('common.click_read_aloud', 'Click to read aloud')}: ${glossaryLanguageLabel(standardDeckLang)}`,
    className: "min-h-11 max-w-full inline-flex items-center justify-center gap-2 appearance-none border-0 bg-transparent p-0 text-inherit [font:inherit] cursor-pointer rounded  focus-visible:ring-2 focus-visible:ring-indigo-700 focus-visible:ring-offset-2"
  }, /*#__PURE__*/React.createElement("span", _extends({
    "data-flashcard-translation-text": true
  }, glossaryTranslationText(currentFlashcardItem?.translations?.[standardDeckLang]) ? glossaryLanguageAttrs(standardDeckLang) : {}), (() => {
    const fullTrans = glossaryTranslationText(generatedContent?.data[flashcardIndex].translations?.[standardDeckLang]) || "";
    if (fullTrans.search(/[:：]/) >= 0) {
      return mv(fullTrans.split(/[:：]/)[0].trim());
    }
    return "";
  })()))), showTransliteration && glossaryTranslationTransliteration(generatedContent?.data[flashcardIndex].translations?.[standardDeckLang]) && /*#__PURE__*/React.createElement("p", {
    "data-flashcard-translation-transliteration": standardDeckLang,
    dir: "ltr",
    lang: "en",
    className: "mt-1 text-sm sm:text-base italic font-medium text-indigo-700"
  }, glossaryTranslationTransliteration(generatedContent?.data[flashcardIndex].translations?.[standardDeckLang])))) : /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    "data-flashcard-source-language": true,
    className: "self-start mb-4 max-w-full min-w-0 text-xs font-bold text-indigo-600 uppercase tracking-widest flex items-center gap-2"
  }, /*#__PURE__*/React.createElement(Globe, {
    size: 14,
    className: "shrink-0",
    "aria-hidden": "true"
  }), /*#__PURE__*/React.createElement("span", {
    className: "min-w-0 break-words"
  }, glossaryLanguageLabel(glossaryFieldLanguage(generatedContent, currentFlashcardItem, 'term')))), showFlashcardImages && generatedContent?.data[flashcardIndex].image && /*#__PURE__*/React.createElement("div", {
    className: "mb-3 w-full flex justify-center"
  }, /*#__PURE__*/React.createElement("img", {
    loading: "lazy",
    src: generatedContent?.data[flashcardIndex].image,
    alt: getGlossaryImageAlt(generatedContent?.data[flashcardIndex]),
    role: getGlossaryImageAlt(generatedContent?.data[flashcardIndex]) ? undefined : "presentation",
    className: "max-h-36 sm:max-h-44 max-w-full object-contain rounded-lg shadow-sm border border-slate-100",
    decoding: "async"
  })), /*#__PURE__*/React.createElement("h2", {
    className: `${showFlashcardImages && generatedContent?.data[flashcardIndex].image ? 'text-2xl sm:text-3xl md:text-4xl' : 'text-2xl sm:text-4xl md:text-6xl'} max-w-full font-black text-slate-800 mb-2 hover:text-indigo-600 transition-colors`
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-flashcard-speech-btn": "true",
    onClick: e => {
      e.stopPropagation();
      handleGlossarySpeak(generatedContent?.data[flashcardIndex], 'term', generatedContent?.data[flashcardIndex].term, 'fc-front-term', glossaryFieldLanguage(generatedContent, generatedContent?.data[flashcardIndex], 'term'));
    },
    "aria-label": `${glossaryText('common.click_read_aloud', 'Click to read aloud')}: ${generatedContent?.data[flashcardIndex].term}`,
    className: "min-h-11 max-w-full inline-flex items-center justify-center gap-2 appearance-none border-0 bg-transparent p-0 text-inherit [font:inherit] cursor-pointer rounded  focus-visible:ring-2 focus-visible:ring-indigo-700 focus-visible:ring-offset-2"
  }, /*#__PURE__*/React.createElement("span", _extends({
    "data-flashcard-term-text": true
  }, glossaryLanguageAttrs(glossaryFieldLanguage(generatedContent, currentFlashcardItem, 'term'))), mv(generatedContent?.data[flashcardIndex].term)))), renderFlashcardSoundOutStrip(currentFlashcardItem, 'front'), currentFlashcardItem?.def && glossaryHasDifferentDefinitionLanguage(currentFlashcardItem) && /*#__PURE__*/React.createElement("p", {
    "data-flashcard-definition-language": true,
    className: "mt-2 w-full max-w-2xl break-words text-xs font-bold text-indigo-600"
  }, glossaryDefinitionLabel(currentFlashcardItem)), /*#__PURE__*/React.createElement("p", {
    className: `${showFlashcardImages && generatedContent?.data[flashcardIndex].image ? 'text-lg' : 'text-2xl'} text-slate-600 leading-relaxed max-w-2xl hover:text-indigo-700 transition-colors`
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-flashcard-speech-btn": "true",
    onClick: e => {
      e.stopPropagation();
      handleGlossarySpeak(generatedContent?.data[flashcardIndex], 'definition', generatedContent?.data[flashcardIndex].def, 'fc-front-def', glossaryFieldLanguage(generatedContent, generatedContent?.data[flashcardIndex], 'definition'));
    },
    "aria-label": glossaryText('glossary.read_definition_aria', '{action}: {term} definition', {
      action: t('common.click_read_aloud') || 'Click to read aloud',
      term: generatedContent?.data[flashcardIndex].term || ''
    }),
    className: "min-h-11 max-w-full inline-flex items-center justify-center gap-2 appearance-none border-0 bg-transparent p-0 text-center text-inherit [font:inherit] cursor-pointer rounded  focus-visible:ring-2 focus-visible:ring-indigo-700 focus-visible:ring-offset-2"
  }, /*#__PURE__*/React.createElement("span", _extends({
    "data-flashcard-definition-text": true
  }, glossaryLanguageAttrs(glossaryFieldLanguage(generatedContent, currentFlashcardItem, 'definition'))), bt(mv(generatedContent?.data[flashcardIndex].def)))))), /*#__PURE__*/React.createElement("div", {
    className: "mt-3 text-slate-600 text-xs font-bold uppercase tracking-widest flex items-center gap-1 animate-pulse motion-reduce:animate-none"
  }, glossaryText('flashcards.flip_hint', 'Click card to flip'), " ", /*#__PURE__*/React.createElement(RefreshCw, {
    size: 10,
    "aria-hidden": "true"
  }))), /*#__PURE__*/React.createElement("div", {
    "data-flashcard-face": "back",
    style: {
      display: isFlashcardFlipped ? 'flex' : 'none'
    },
    className: `relative min-h-64 sm:min-h-[330px] rounded-3xl p-4 sm:p-6 flex-col items-center justify-center text-center border-4 shadow-inner text-white ${flashcardMode === 'standard' ? 'bg-blue-600 border-blue-400' : 'bg-indigo-600 border-indigo-400'}`
  }, isFlashcardQuizMode ? /*#__PURE__*/React.createElement("div", {
    className: "w-full h-full flex flex-col items-center justify-center animate-in fade-in duration-300 motion-reduce:animate-none"
  }, /*#__PURE__*/React.createElement("h2", {
    className: "text-2xl md:text-4xl font-black text-white mb-2 drop-shadow-md"
  }, (() => {
    const item = generatedContent?.data[flashcardIndex];
    if (flashcardMode === 'language' && flashcardLang) {
      const trans = glossaryTranslationText(item.translations?.[flashcardLang]);
      if (trans && trans.search(/[:：]/) >= 0) {
        return /*#__PURE__*/React.createElement("span", _extends({
          "data-flashcard-term-text": true
        }, glossaryLanguageAttrs(flashcardLang)), mv(trans.split(/[:：]/)[0].trim()));
      }
      return /*#__PURE__*/React.createElement("span", _extends({
        "data-flashcard-term-text": true
      }, glossaryLanguageAttrs(glossaryFieldLanguage(generatedContent, item, 'term'))), mv(item.term));
    }
    return /*#__PURE__*/React.createElement("span", _extends({
      "data-flashcard-term-text": true
    }, glossaryLanguageAttrs(glossaryFieldLanguage(generatedContent, item, 'term'))), mv(item.term));
  })()), renderFlashcardContext(), /*#__PURE__*/React.createElement("h3", {
    role: "status",
    "aria-live": "polite",
    "aria-atomic": "true",
    "data-flashcard-quiz-feedback": "true",
    className: "text-sm font-bold mb-3 leading-relaxed text-white"
  }, !effectiveFlashcardOptions.length ? meaningPair ? flashcardText('flashcards.meanings_no_match', 'No fair match for a scored question. Compare the meanings or move on.') : flashcardText('flashcards.check_unavailable', 'No fair match is available for this card. Choose Next or return to study mode.') : flashcardFeedback === 'correct' ? lastCheck && !lastCheck.firstCorrect ? flashcardText('flashcards.corrected_check', 'Correct this time. You fixed an earlier miss.') : glossaryText('flashcards.correct_msg', 'Correct! Great Job!') : flashcardFeedback === 'incorrect' ? glossaryText('glossary.quiz_answer_was', 'Not quite. The answer is: {answer}', {
    answer: typeof flashcardCorrectAnswer === 'function' ? flashcardCorrectAnswer(generatedContent?.data[flashcardIndex], flashcardMode, flashcardLang) : generatedContent?.data[flashcardIndex]?.def
  }) : glossaryText('flashcards.select_match', 'Select the matching definition')), /*#__PURE__*/React.createElement("div", {
    className: "flex flex-col gap-3 w-full  pe-1"
  }, effectiveFlashcardOptions.map((opt, idx) => {
    const effectiveQuizChoice = quizSelectedOption || (currentFlashcardKey && Object.prototype.hasOwnProperty.call(quizAnsweredMap, currentFlashcardKey) ? quizAnsweredMap[currentFlashcardKey] : null);
    const isSelected = effectiveQuizChoice === opt;
    const currentItem = generatedContent?.data[flashcardIndex];
    const isCorrectAnswer = typeof flashcardCorrectAnswer === 'function' ? opt === flashcardCorrectAnswer(currentItem, flashcardMode, flashcardLang) : opt === currentItem.def;
    let btnClass = "bg-white text-slate-900 border-white hover:bg-sky-50 hover:border-sky-300 focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900";
    let icon = null;
    if (effectiveQuizChoice) {
      if (isCorrectAnswer) {
        btnClass = "bg-green-800 border-green-200 text-white font-bold ring-2 ring-white shadow-lg";
        icon = /*#__PURE__*/React.createElement(CheckCircle2, {
          size: 16,
          className: "shrink-0"
        });
      } else if (isSelected) {
        btnClass = "bg-red-800 border-red-200 text-white";
        icon = /*#__PURE__*/React.createElement(XCircle, {
          size: 16,
          className: "shrink-0"
        });
      } else {
        btnClass = "bg-slate-100 border-slate-400 border-dashed text-slate-700";
      }
    }
    return /*#__PURE__*/React.createElement("button", {
      key: idx,
      type: "button",
      "data-flashcard-quiz-option": "true",
      "data-flashcard-quiz-state": effectiveQuizChoice ? isCorrectAnswer ? 'correct' : isSelected ? 'wrong' : 'dimmed' : undefined,
      "aria-keyshortcuts": idx < 4 ? String(idx + 1) : undefined,
      onClick: e => handleReviewedQuizOption(e, opt),
      disabled: !!effectiveQuizChoice,
      className: `min-h-11 p-3 rounded-xl border-2 text-sm sm:text-base font-medium text-start shadow-sm flex items-center gap-3 disabled:opacity-100 ${btnClass}`
    }, icon && /*#__PURE__*/React.createElement("span", {
      "aria-hidden": "true"
    }, icon), /*#__PURE__*/React.createElement("span", _extends({
      "data-flashcard-option-text": true
    }, flashcardOptionLanguageAttrs(opt), {
      className: "min-w-0 break-words text-start"
    }), bt(mv(opt), flashcardMode === 'language' ? flashcardLang : glossaryBaseLanguage)), effectiveQuizChoice && (isCorrectAnswer || isSelected) && /*#__PURE__*/React.createElement("span", {
      className: "sr-only",
      "data-quiz-option-result": "true"
    }, ' (' + (isCorrectAnswer ? glossaryText('glossary.quiz_correct_answer', 'correct answer') : glossaryText('glossary.quiz_your_answer', 'your answer')) + ')'));
  })), renderMeaningPractice()) : flashcardMode === 'standard' ? /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    className: "w-full flex flex-wrap items-center justify-between gap-2 mb-2.5"
  }, /*#__PURE__*/React.createElement("span", {
    className: "text-xs font-bold text-white uppercase tracking-widest"
  }, flashcardDefinitionLabel), currentFlashcardItem?.term && /*#__PURE__*/React.createElement("span", _extends({
    "data-flashcard-back-headword": true,
    className: "text-sm font-bold opacity-85 truncate max-w-[65%]"
  }, glossaryLanguageAttrs(glossaryFieldLanguage(generatedContent, currentFlashcardItem, 'term'))), mv(currentFlashcardItem.term))), /*#__PURE__*/React.createElement("div", {
    "data-flashcard-meaning": true,
    className: "w-full max-w-3xl mx-auto px-1 space-y-3 text-center"
  }, renderGlossaryDetails(generatedContent?.data[flashcardIndex], true), renderFlashcardSoundOutStrip(currentFlashcardItem, 'back'), /*#__PURE__*/React.createElement("div", {
    "data-flashcard-panel": "true",
    className: "rounded-xl bg-white/10 border border-blue-300/40 px-4 py-2.5 shadow-inner"
  }, /*#__PURE__*/React.createElement("p", {
    className: (standardDeckLang !== 'English Only' || currentFlashcardOrigin.text || generatedContent?.data[flashcardIndex]?.example ? 'text-lg md:text-2xl' : 'text-xl md:text-3xl') + ' font-medium leading-relaxed hover:text-blue-50 transition-colors cursor-pointer'
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-flashcard-speech-btn": "true",
    onClick: e => {
      e.stopPropagation();
      handleGlossarySpeak(generatedContent?.data[flashcardIndex], 'definition', generatedContent?.data[flashcardIndex].def, 'fc-back-def', glossaryFieldLanguage(generatedContent, generatedContent?.data[flashcardIndex], 'definition'));
    },
    "aria-label": glossaryText('glossary.read_definition_aria', '{action}: {term} definition', {
      action: t('common.click_read_aloud') || 'Click to read aloud',
      term: generatedContent?.data[flashcardIndex].term || ''
    }),
    title: glossaryText('flashcards.tooltip_audio', 'Click to listen'),
    className: "min-h-11 max-w-full inline-flex items-center justify-center gap-2 appearance-none border-0 bg-transparent p-0 text-center text-inherit [font:inherit] cursor-pointer rounded  focus-visible:ring-2 focus-visible:ring-yellow-300 focus-visible:ring-offset-blue-600 focus-visible:ring-offset-2"
  }, /*#__PURE__*/React.createElement("span", _extends({
    "data-flashcard-definition-text": true
  }, glossaryLanguageAttrs(glossaryFieldLanguage(generatedContent, currentFlashcardItem, 'definition'))), bt(mv(generatedContent?.data[flashcardIndex].def))), /*#__PURE__*/React.createElement(Volume2, {
    size: 18,
    className: "shrink-0 opacity-65",
    "aria-hidden": "true"
  }))), renderGlossaryExampleSentence(generatedContent?.data[flashcardIndex], flashcardIndex, currentFlashcardKey, 'mt-3 border-t border-blue-300/40 pt-2.5 text-sm md:text-base leading-relaxed text-white text-start', 'text-xs font-bold uppercase tracking-wider text-blue-100', {
    onCard: true
  }), renderGlossaryContextSentence(generatedContent?.data[flashcardIndex], 'mt-3 border-t border-blue-300/40 pt-2.5 text-sm md:text-base leading-relaxed text-white text-start', 'text-xs font-bold uppercase tracking-wider text-blue-100', glossaryFieldLanguage(generatedContent, generatedContent?.data[flashcardIndex], 'definition'), {
    eyebrow: true
  }), /*#__PURE__*/React.createElement("p", {
    className: "mt-2 text-xs leading-snug text-blue-50"
  }, glossaryStartProvenance(generatedContent, glossaryText)), renderMeaningPractice(), glossaryIsDictionaryEntry(generatedContent?.data[flashcardIndex]) && renderGlossaryDictionaryCredit(t, 'mt-1 text-xs leading-snug text-blue-50', 'font-bold text-white underline decoration-blue-200 underline-offset-2', generatedContent)), standardDeckLang !== 'English Only' && /*#__PURE__*/React.createElement("div", {
    "data-flashcard-panel": "true",
    className: "rounded-xl bg-white/10 border border-blue-300/30 px-4 py-2.5 w-full animate-in fade-in slide-in-from-bottom-2 motion-reduce:animate-none"
  }, /*#__PURE__*/React.createElement("p", {
    "data-flashcard-translation-language": true,
    className: "max-w-full break-words text-xs font-bold tracking-wider text-blue-100 uppercase mb-1"
  }, glossaryLanguageLabel(standardDeckLang)), (() => {
    const rawTransObj = generatedContent?.data[flashcardIndex].translations?.[standardDeckLang];
    const rawTrans = glossaryTranslationText(rawTransObj) || "";
    const backTranslit = showTransliteration ? glossaryTranslationTransliteration(rawTransObj) : "";
    const splitIdx = rawTrans.search(/[:：]/);
    const transHeadword = splitIdx >= 0 ? rawTrans.substring(0, splitIdx).trim() : "";
    const spokenDef = splitIdx >= 0 ? rawTrans.substring(splitIdx + 1).trim() : rawTrans;
    const shownTrans = rawTrans ? spokenDef : glossaryText('glossary.translation_unavailable', 'Translation not available');
    return /*#__PURE__*/React.createElement(React.Fragment, null, transHeadword && /*#__PURE__*/React.createElement("p", {
      "data-flashcard-back-trans-term": true,
      className: "text-lg md:text-xl font-bold text-white mb-0.5 leading-snug",
      dir: glossaryLanguageInfo(standardDeckLang).dir
    }, /*#__PURE__*/React.createElement("span", glossaryLanguageAttrs(standardDeckLang), mv(transHeadword))), backTranslit && /*#__PURE__*/React.createElement("p", {
      "data-flashcard-back-trans-transliteration": standardDeckLang,
      dir: "ltr",
      lang: "en",
      className: "text-sm italic text-blue-100 mb-1"
    }, backTranslit), /*#__PURE__*/React.createElement("p", {
      className: "text-base md:text-lg font-medium leading-relaxed text-blue-50 hover:text-white cursor-pointer",
      dir: glossaryLanguageInfo(standardDeckLang).dir
    }, /*#__PURE__*/React.createElement("button", {
      type: "button",
      "data-flashcard-speech-btn": "true",
      onClick: e => {
        e.stopPropagation();
        handleUncachedGlossarySpeak(spokenDef, `fc-back-def-${standardDeckLang}`, standardDeckLang);
      },
      "aria-label": `${glossaryText('common.read_translated_definition', 'Read translated definition')}: ${glossaryLanguageLabel(standardDeckLang)}`,
      className: "min-h-11 max-w-full inline-flex items-center justify-center gap-2 appearance-none border-0 bg-transparent p-0 text-center text-inherit [font:inherit] cursor-pointer rounded  focus-visible:ring-2 focus-visible:ring-yellow-300 focus-visible:ring-offset-blue-600 focus-visible:ring-offset-2"
    }, /*#__PURE__*/React.createElement("span", _extends({
      "data-flashcard-translation-text": true
    }, rawTrans ? glossaryLanguageAttrs(standardDeckLang) : {}), rawTrans ? bt(mv(shownTrans), standardDeckLang) : shownTrans), /*#__PURE__*/React.createElement(Volume2, {
      size: 16,
      className: "shrink-0 opacity-65",
      "aria-hidden": "true"
    }))));
  })(), !glossarySameLanguage(standardDeckLang, glossaryFieldLanguage(generatedContent, currentFlashcardItem, 'definition')) && renderGlossaryContextSentence(currentFlashcardItem, 'mt-3 border-t border-blue-300/40 pt-2.5 text-sm md:text-base leading-relaxed text-white text-start', 'text-xs font-bold uppercase tracking-wider text-blue-100', standardDeckLang, {
    eyebrow: true
  })), currentFlashcardOrigin.text && /*#__PURE__*/React.createElement("div", {
    "data-flashcard-panel": "true",
    className: "rounded-xl bg-white/10 border border-blue-300/30 px-4 py-2.5 w-full animate-in fade-in slide-in-from-bottom-2 motion-reduce:animate-none"
  }, /*#__PURE__*/React.createElement("p", {
    className: "text-[0.6875rem] font-bold text-blue-100 uppercase tracking-wider mb-1"
  }, t('glossary.etymology_label') || 'Word roots'), /*#__PURE__*/React.createElement("p", {
    className: "text-sm md:text-base text-blue-50 leading-relaxed hover:text-white cursor-pointer"
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-flashcard-speech-btn": "true",
    onClick: e => {
      e.stopPropagation();
      handleUncachedGlossarySpeak(currentFlashcardOrigin.text, 'fc-back-etym', currentFlashcardOrigin.language);
    },
    "aria-label": `${glossaryText('common.click_read_aloud', 'Click to read aloud')}: ${t('glossary.etymology_label') || 'Word roots'}`,
    className: "min-h-11 max-w-full inline-flex items-center justify-center gap-2 appearance-none border-0 bg-transparent p-0 text-center text-inherit [font:inherit] cursor-pointer rounded  focus-visible:ring-2 focus-visible:ring-yellow-300 focus-visible:ring-offset-blue-600 focus-visible:ring-offset-2"
  }, /*#__PURE__*/React.createElement("span", glossaryLanguageAttrs(currentFlashcardOrigin.language), bt(mv(currentFlashcardOrigin.text))), /*#__PURE__*/React.createElement(Volume2, {
    size: 16,
    className: "shrink-0 opacity-65",
    "aria-hidden": "true"
  }))), (() => {
    const fcRoots = Array.isArray(currentFlashcardItem?.roots) ? currentFlashcardItem.roots.filter(r => r && typeof r.root === 'string' && r.root.trim()) : [];
    if (!fcRoots.length) return null;
    const fcRelated = [];
    const fcSeen = new Set();
    fcRoots.forEach(r => {
      if (Array.isArray(r.related)) r.related.forEach(w => {
        const k = String(w || '').trim();
        if (k && !fcSeen.has(k.toLowerCase())) {
          fcSeen.add(k.toLowerCase());
          fcRelated.push(k);
        }
      });
    });
    return /*#__PURE__*/React.createElement("div", {
      "data-flashcard-roots": "true",
      className: "mt-2 space-y-1.5",
      onClick: e => e.stopPropagation()
    }, /*#__PURE__*/React.createElement("div", {
      className: "flex flex-wrap justify-center gap-1.5"
    }, fcRoots.map((r, ri) => /*#__PURE__*/React.createElement("span", {
      key: ri,
      "data-flashcard-root-chip": "true",
      className: "inline-flex items-center gap-1 rounded-full bg-white/15 border border-white/25 px-2.5 py-0.5 text-xs text-white"
    }, /*#__PURE__*/React.createElement("span", {
      className: "font-bold"
    }, mv(r.root)), r.lang && /*#__PURE__*/React.createElement("span", {
      className: "text-[0.6875rem] uppercase tracking-wide opacity-85"
    }, r.lang), r.meaning && /*#__PURE__*/React.createElement("span", {
      className: "opacity-90"
    }, "= ", mv(r.meaning))))), fcRelated.length > 0 && /*#__PURE__*/React.createElement("p", {
      className: "text-xs text-blue-100"
    }, /*#__PURE__*/React.createElement("span", {
      className: "font-semibold"
    }, t('glossary.related_words_label') || 'Related words:'), " ", mv(fcRelated.slice(0, 6).join(', '))));
  })()), renderFlashcardDictBack(generatedContent.data[flashcardIndex], t, flashcardDictAudioKey, playGlossaryDictionaryAudio, generatedContent, warmGlossaryBankForFold))) : (() => {
    const rawLangTransObj = generatedContent?.data[flashcardIndex].translations?.[flashcardLang];
    const fullTrans = glossaryTranslationText(rawLangTransObj) || glossaryText('glossary.translation_unavailable', 'Translation not available');
    const langCardTranslit = showTransliteration ? glossaryTranslationTransliteration(rawLangTransObj) : "";
    let transTerm = "";
    let transDef = fullTrans;
    if (fullTrans.search(/[:：]/) >= 0) {
      const splitIdx = fullTrans.search(/[:：]/);
      transTerm = fullTrans.substring(0, splitIdx).trim();
      transDef = fullTrans.substring(splitIdx + 1).trim();
    }
    return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
      "data-flashcard-translation-language": true,
      className: "self-start mb-4 max-w-full min-w-0 text-xs font-bold text-indigo-200 uppercase tracking-widest flex items-center gap-2"
    }, /*#__PURE__*/React.createElement(Globe, {
      size: 14,
      className: "shrink-0",
      "aria-hidden": "true"
    }), /*#__PURE__*/React.createElement("span", {
      className: "min-w-0 break-words"
    }, glossaryLanguageLabel(flashcardLang))), transTerm && /*#__PURE__*/React.createElement("h2", {
      className: "text-4xl md:text-6xl font-black text-white mb-6 hover:text-indigo-200 transition-colors cursor-pointer",
      dir: glossaryLanguageInfo(flashcardLang).dir
    }, /*#__PURE__*/React.createElement("button", {
      type: "button",
      "data-flashcard-speech-btn": "true",
      onClick: e => {
        e.stopPropagation();
        handleUncachedGlossarySpeak(transTerm, 'fc-back-term', flashcardLang);
      },
      "aria-label": glossaryText('glossary.read_language_term', 'Read {lang} term', {
        lang: glossaryLanguageLabel(flashcardLang)
      }),
      className: "min-h-11 max-w-full inline-flex items-center justify-center gap-2 appearance-none border-0 bg-transparent p-0 text-inherit [font:inherit] cursor-pointer rounded  focus-visible:ring-2 focus-visible:ring-yellow-300 focus-visible:ring-offset-indigo-700 focus-visible:ring-offset-2"
    }, /*#__PURE__*/React.createElement("span", _extends({
      "data-flashcard-translation-text": true
    }, glossaryLanguageAttrs(flashcardLang)), mv(transTerm)))), langCardTranslit && /*#__PURE__*/React.createElement("p", {
      "data-flashcard-translation-transliteration": flashcardLang,
      dir: "ltr",
      lang: "en",
      className: "text-lg sm:text-xl italic text-indigo-200 -mt-4 mb-4"
    }, langCardTranslit), /*#__PURE__*/React.createElement("p", {
      className: "text-xl md:text-2xl text-indigo-100 leading-relaxed hover:text-white transition-colors cursor-pointer",
      dir: glossaryLanguageInfo(flashcardLang).dir
    }, /*#__PURE__*/React.createElement("button", {
      type: "button",
      "data-flashcard-speech-btn": "true",
      onClick: e => {
        e.stopPropagation();
        handleUncachedGlossarySpeak(transDef, 'fc-back-def', flashcardLang);
      },
      "aria-label": `${glossaryText('common.read_translated_definition', 'Read translated definition')}: ${glossaryLanguageLabel(flashcardLang)}`,
      className: "min-h-11 max-w-full inline-flex items-center justify-center gap-2 appearance-none border-0 bg-transparent p-0 text-center text-inherit [font:inherit] cursor-pointer rounded  focus-visible:ring-2 focus-visible:ring-yellow-300 focus-visible:ring-offset-indigo-700 focus-visible:ring-offset-2"
    }, /*#__PURE__*/React.createElement("span", _extends({
      "data-flashcard-translation-text": true
    }, glossaryTranslationText(currentFlashcardItem?.translations?.[flashcardLang]) ? glossaryLanguageAttrs(flashcardLang) : {}), glossaryTranslationText(currentFlashcardItem?.translations?.[flashcardLang]) ? bt(mv(transDef), flashcardLang) : transDef))));
  })()))), /*#__PURE__*/React.createElement("div", {
    role: "status",
    "aria-atomic": "true",
    "data-flashcard-speech-status": "true",
    className: "w-full max-w-3xl"
  }, cardNarrationMessage && /*#__PURE__*/React.createElement("p", {
    className: "mt-2 rounded-lg border-2 border-slate-400 bg-white p-3 text-center text-sm font-bold text-slate-900"
  }, cardNarrationMessage)), renderFlashcardActionBar(), renderFlashcardEditDrawer())), detectiveOpen && (DefinitionDetectiveGame ? /*#__PURE__*/React.createElement(ErrorBoundary, {
    fallbackMessage: glossaryText('glossary.game_error', 'This activity ran into a problem. Close it and try again.')
  }, /*#__PURE__*/React.createElement(DefinitionDetectiveGame, {
    data: activityData('detective'),
    baseLanguage: glossaryBaseLanguage,
    onClose: () => setDetectiveOpen(false),
    playSound: playSound,
    onScoreUpdate: handleGameScoreUpdate,
    onGameComplete: handleGameCompletion
  })) : /*#__PURE__*/React.createElement("div", {
    role: "status",
    className: "rounded-xl border border-amber-300 bg-amber-50 p-4 text-amber-900"
  }, /*#__PURE__*/React.createElement("p", null, t('common.loading')), /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "min-h-11 p-3 font-bold",
    onClick: () => detectiveRefresh[1](value => value + 1)
  }, t('common.refresh')), /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "min-h-11 p-3 font-bold",
    onClick: () => setDetectiveOpen(false)
  }, t('common.close')))), isMemoryGame && /*#__PURE__*/React.createElement(ErrorBoundary, {
    fallbackMessage: glossaryText('glossary.game_error', 'This activity ran into a problem. Close it and try again.')
  }, /*#__PURE__*/React.createElement(MemoryGame, {
    data: activityData('memory'),
    baseLanguage: glossaryBaseLanguage,
    roundSize: activitySize('memory'),
    onClose: closeMemory,
    onScoreUpdate: handleGameScoreUpdate,
    onGameComplete: handleGameCompletion
  })), isCrosswordGame && /*#__PURE__*/React.createElement(ErrorBoundary, {
    fallbackMessage: glossaryText('glossary.game_error', 'This activity ran into a problem. Close it and try again.')
  }, /*#__PURE__*/React.createElement(CrosswordGame, {
    data: activityData('crossword'),
    baseLanguage: glossaryBaseLanguage,
    onClose: closeCrossword,
    isTeacherMode: isTeacherMode,
    playSound: playSound,
    onScoreUpdate: handleGameScoreUpdate,
    onGameComplete: handleGameCompletion
  })), isMatchingGame && /*#__PURE__*/React.createElement(ErrorBoundary, {
    fallbackMessage: glossaryText('glossary.game_error', 'This activity ran into a problem. Close it and try again.')
  }, /*#__PURE__*/React.createElement(MatchingGame, {
    data: activityData('matching'),
    baseLanguage: glossaryBaseLanguage,
    roundSize: activitySize('matching'),
    onClose: closeMatching,
    playSound: playSound,
    onScoreUpdate: handleGameScoreUpdate,
    onGameComplete: handleGameCompletion
  })), isBingoGame && /*#__PURE__*/React.createElement(ErrorBoundary, {
    fallbackMessage: glossaryText('glossary.game_error', 'This activity ran into a problem. Close it and try again.')
  }, /*#__PURE__*/React.createElement(BingoGame, {
    data: activityData('bingo'),
    baseLanguage: glossaryBaseLanguage,
    onClose: closeBingo,
    settings: bingoSettings,
    setSettings: setBingoSettings,
    onGenerate: () => handleGenerateBingo(activityData('bingo')),
    bingoState: bingoState,
    setBingoState: setBingoState,
    onGenerateAudio: callTTS,
    selectedVoice: selectedVoice,
    alloBotRef: alloBotRef
  })), isStudentBingoGame && /*#__PURE__*/React.createElement(ErrorBoundary, {
    fallbackMessage: glossaryText('glossary.game_error', 'This activity ran into a problem. Close it and try again.')
  }, /*#__PURE__*/React.createElement(StudentBingoGame, {
    data: activityData('studentBingo'),
    baseLanguage: glossaryBaseLanguage,
    onClose: closeStudentBingo,
    playSound: playSound,
    onGameComplete: handleGameCompletion
  })), isWordScrambleGame && /*#__PURE__*/React.createElement(ErrorBoundary, {
    fallbackMessage: glossaryText('glossary.game_error', 'This activity ran into a problem. Close it and try again.')
  }, /*#__PURE__*/React.createElement(WordScrambleGame, {
    data: activityData('scramble'),
    baseLanguage: glossaryBaseLanguage,
    onClose: handleCloseWordScramble,
    playSound: playSound,
    onScoreUpdate: handleGameScoreUpdate,
    onGameComplete: handleGameCompletion
  })), fillGapOpen && (FillTheGapGame ? /*#__PURE__*/React.createElement(ErrorBoundary, {
    fallbackMessage: glossaryText('glossary.game_error', 'This activity ran into a problem. Close it and try again.')
  }, /*#__PURE__*/React.createElement(FillTheGapGame, {
    data: fillGapItems,
    baseLanguage: glossaryBaseLanguage,
    onClose: () => setFillGapOpen(false),
    playSound: playSound,
    onScoreUpdate: handleGameScoreUpdate,
    onGameComplete: handleGameCompletion
  })) : /*#__PURE__*/React.createElement("div", {
    role: "status",
    className: "rounded-xl border border-amber-300 bg-amber-50 p-4 text-amber-900"
  }, /*#__PURE__*/React.createElement("p", null, glossaryText('common.loading', 'Loading...')), /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "min-h-11 p-3 font-bold",
    onClick: () => setFillGapOpen(false)
  }, glossaryText('common.close', 'Close')))), gameMode === 'wordsearch' && gameData && /*#__PURE__*/React.createElement("div", {
    "data-glossary-word-search": "true",
    className: "mb-6 bg-white p-4 sm:p-6 rounded-xl border-2 border-teal-200 shadow-md animate-in motion-reduce:animate-none fade-in slide-in-from-top-4"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex flex-wrap justify-between items-center gap-2 mb-4 border-b border-slate-100 pb-2"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h3", {
    className: "font-bold text-teal-800 text-lg flex items-center gap-2"
  }, /*#__PURE__*/React.createElement(Gamepad2, {
    size: 20,
    "aria-hidden": "true"
  }), " ", t('glossary.word_search_title')), /*#__PURE__*/React.createElement("p", {
    className: "no-print mt-1 text-xs text-slate-600"
  }, glossaryText('glossary.word_search_select_help', 'Select the first and last letter of a word. Use arrow keys inside the grid, then Enter or Space to select.'))), /*#__PURE__*/React.createElement("div", {
    className: "flex gap-2"
  }, isTeacherMode && /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: handleToggleShowWordSearchAnswers,
    className: 'min-h-11 text-xs flex items-center gap-1 px-3 py-2 rounded-full font-bold transition-colors ' + (showWordSearchAnswers ? 'bg-yellow-100 text-yellow-800' : 'bg-slate-100 text-slate-600 hover:bg-slate-200')
  }, showWordSearchAnswers ? /*#__PURE__*/React.createElement(Eye, {
    size: 14,
    "aria-hidden": "true"
  }) : /*#__PURE__*/React.createElement(MousePointerClick, {
    size: 14,
    "aria-hidden": "true"
  }), showWordSearchAnswers ? t('glossary.hide_answers') : t('glossary.show_answers')), isTeacherMode && /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: handlePrintGame,
    className: "min-h-11 text-xs flex items-center gap-1 bg-teal-100 text-teal-700 px-3 py-2 rounded-full font-bold hover:bg-teal-200 transition-colors"
  }, /*#__PURE__*/React.createElement(Printer, {
    size: 14,
    "aria-hidden": "true"
  }), " ", t('glossary.print_puzzle')), isTeacherMode && /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-word-search-print-key": "true",
    onClick: () => handlePrintGame(true),
    "aria-label": (t('common.print') || 'Print') + ': ' + (t('glossary.print_answer_key') || 'Answer key'),
    className: "min-h-11 text-xs flex items-center gap-1 bg-slate-100 text-slate-700 px-3 py-2 rounded-full font-bold hover:bg-slate-200 transition-colors"
  }, /*#__PURE__*/React.createElement(Printer, {
    size: 14,
    "aria-hidden": "true"
  }), " ", t('glossary.print_answer_key') || 'Answer key'), /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: handleSetGameModeToNull,
    className: "min-h-11 min-w-11 inline-flex items-center justify-center text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-full transition-colors",
    "aria-label": t('common.close')
  }, /*#__PURE__*/React.createElement(X, {
    size: 18,
    "aria-hidden": "true"
  })))), /*#__PURE__*/React.createElement("div", {
    className: "sr-only",
    role: "status",
    "aria-live": "polite",
    "aria-atomic": "true"
  }, wordSearchAnnouncement), /*#__PURE__*/React.createElement("div", {
    id: "printable-game-area",
    className: "flex flex-col items-center"
  }, /*#__PURE__*/React.createElement("h2", {
    className: "hidden print-only font-bold text-xl mb-4"
  }, t('glossary.word_search_title')), /*#__PURE__*/React.createElement("div", {
    className: "max-w-full overflow-x-auto p-1"
  }, /*#__PURE__*/React.createElement("div", {
    ref: wordSearchGridRef,
    id: "word-search-grid",
    role: "grid",
    tabIndex: 0,
    dir: gameData.isRtl ? 'rtl' : 'ltr',
    lang: glossaryLanguageInfo(wordSearchLang).tag || undefined,
    "aria-label": glossaryText('glossary.word_search_grid_label', '{title}. {found} of {total} words found.', {
      title: t('glossary.word_search_title') || 'Word search',
      found: wordSearchFoundWords.size,
      total: gameData.words.length
    }),
    "aria-rowcount": gameData.grid.length,
    "aria-colcount": gameData.grid[0]?.length || 0,
    "aria-activedescendant": 'word-search-cell-' + wordSearchActive.r + '-' + wordSearchActive.c,
    onKeyDown: handleWordSearchGridKeyDown,
    className: "inline-grid gap-0 border-2 border-slate-800 bg-white p-1 focus-visible:ring-4 focus-visible:ring-teal-500 focus-visible:ring-offset-2",
    style: {
      gridTemplateColumns: 'repeat(' + (gameData.grid[0]?.length || 0) + ', minmax(2rem, 2.25rem))'
    }
  }, gameData.grid.map((row, r) => /*#__PURE__*/React.createElement("div", {
    key: r,
    role: "row",
    className: "contents"
  }, row.map((char, c) => {
    var key = wordSearchCellKey(r, c);
    var active = wordSearchActive.r === r && wordSearchActive.c === c;
    var inPath = wordSearchPath.includes(key);
    var foundCell = isWordSearchFoundCell(key);
    var isAnswer = gameData.solutions && gameData.solutions.includes(key);
    var wsState = showWordSearchAnswers && isAnswer ? 'answer' : foundCell ? 'found' : inPath ? 'path' : 'idle';
    var highlightClass = wsState === 'answer' ? 'bg-green-200 text-green-900 font-extrabold' : wsState === 'found' ? 'bg-emerald-100 text-emerald-900' : wsState === 'path' ? 'bg-yellow-200 text-black' : 'bg-white text-slate-700 hover:bg-slate-50';
    return /*#__PURE__*/React.createElement("div", {
      key: c,
      id: 'word-search-cell-' + r + '-' + c,
      role: "gridcell",
      "data-ws-state": wsState,
      "data-ws-active": active ? 'true' : undefined,
      "aria-rowindex": r + 1,
      "aria-colindex": c + 1,
      "aria-selected": active,
      "aria-label": (t('glossary.word_search_cell_aria') || 'Cell') + ' ' + (r + 1) + '-' + (c + 1) + ': ' + char,
      onClick: () => {
        submitWordSearchCell(r, c);
        wordSearchGridRef.current?.focus({
          preventScroll: true
        });
      },
      className: 'w-8 h-8 sm:w-9 sm:h-9 border border-slate-400 flex items-center justify-center font-mono text-sm sm:text-base font-bold cursor-pointer select-none transition-colors grid-cell ' + (active ? 'ring-2 ring-inset ring-teal-600 z-10 ' : '') + highlightClass
    }, char);
  }))))), /*#__PURE__*/React.createElement("div", {
    className: "mt-4 w-full max-w-md space-y-2 no-print"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex items-center justify-between gap-2 text-sm font-bold text-teal-800",
    role: "status"
  }, /*#__PURE__*/React.createElement("span", null, glossaryText('glossary.word_search_found_count', 'Found {found} of {total}', {
    found: wordSearchFoundWords.size,
    total: gameData.words.length
  })), gameData.words.length > 0 && /*#__PURE__*/React.createElement("span", {
    className: "text-xs tabular-nums"
  }, Math.round(wordSearchFoundWords.size / gameData.words.length * 100), "%")), gameData.words.length > 0 && /*#__PURE__*/React.createElement("div", {
    "data-ws-progress": "true",
    role: "progressbar",
    "aria-label": glossaryText('glossary.word_search_progress_aria', 'Word search progress'),
    "aria-valuenow": wordSearchFoundWords.size,
    "aria-valuemin": 0,
    "aria-valuemax": gameData.words.length,
    className: "h-2 w-full overflow-hidden rounded-full bg-slate-200"
  }, /*#__PURE__*/React.createElement("div", {
    className: "h-full rounded-full bg-emerald-600 transition-all duration-300 motion-reduce:transition-none",
    style: {
      width: Math.round(wordSearchFoundWords.size / gameData.words.length * 100) + '%'
    }
  })), gameData.words.length > 0 && wordSearchFoundWords.size >= gameData.words.length && /*#__PURE__*/React.createElement("div", {
    "data-ws-complete": "true",
    role: "status",
    className: "rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-2 text-center text-sm font-bold text-emerald-900"
  }, /*#__PURE__*/React.createElement("span", {
    "aria-hidden": "true"
  }, "🎉 "), glossaryText('glossary.word_search_complete_banner', 'All {total} words found!', {
    total: gameData.words.length
  }))), /*#__PURE__*/React.createElement("div", {
    className: "mt-3 w-full max-w-md"
  }, /*#__PURE__*/React.createElement("h4", {
    className: "text-sm font-bold text-slate-600 uppercase tracking-wider mb-2 text-center"
  }, t('glossary.word_search_find')), /*#__PURE__*/React.createElement("div", {
    className: "flex flex-wrap justify-center gap-x-3 gap-y-2 word-list",
    dir: gameData.isRtl ? 'rtl' : 'ltr',
    lang: glossaryLanguageInfo(wordSearchLang).tag || undefined
  }, gameData.words.map((word, i) => {
    var isFound = wordSearchFoundWords.has(word) || foundWords && typeof foundWords.has === 'function' && foundWords.has(word);
    return /*#__PURE__*/React.createElement("span", {
      key: i,
      "data-ws-word-found": isFound ? 'true' : 'false',
      className: 'text-sm font-medium px-2.5 py-1 rounded-lg transition-all flex items-center gap-1 print:bg-transparent print:p-0 ' + (isFound ? 'bg-green-100 text-green-900 line-through decoration-green-700' : 'text-slate-700 bg-slate-100')
    }, isFound && /*#__PURE__*/React.createElement(CheckCircle2, {
      size: 12,
      className: "inline",
      "aria-hidden": "true"
    }), word);
  }))))), canEditGlossary && /*#__PURE__*/React.createElement("div", {
    "data-help-key": "glossary_add_term",
    className: "flex flex-col gap-2.5 mb-4 bg-white p-3 rounded-xl border border-slate-300 shadow-sm animate-in motion-reduce:animate-none fade-in slide-in-from-top-2"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex flex-col sm:flex-row gap-2 sm:items-center"
  }, /*#__PURE__*/React.createElement("div", {
    "data-add-term-icon": "true",
    className: "hidden sm:inline-flex shrink-0 bg-indigo-100 p-2 rounded-full text-indigo-700"
  }, /*#__PURE__*/React.createElement(Plus, {
    size: 16,
    "aria-hidden": "true"
  })), /*#__PURE__*/React.createElement("input", {
    "aria-label": t('common.enter_new_glossary_term'),
    type: "text",
    value: newGlossaryTerm,
    onChange: e => setNewGlossaryTerm(e.target.value),
    onKeyDown: e => handleGlossaryInputEnter(e, handleAddGlossaryTerm, !newGlossaryTerm.trim() || isAddingTerm || !!glossaryTextDoor?.disabled),
    placeholder: t('glossary.add_term_placeholder'),
    className: "w-full min-w-0 flex-1 min-h-11 text-sm border border-slate-300 py-2 px-3 focus:ring-2 focus:ring-indigo-500 bg-white placeholder:text-slate-600 rounded-lg",
    disabled: isAddingTerm
  }), /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-add-term-btn": "primary",
    onClick: handleAddGlossaryTerm,
    disabled: !newGlossaryTerm.trim() || isAddingTerm || !!glossaryTextDoor?.disabled,
    title: glossaryTextDoor?.title || undefined,
    "aria-busy": isAddingTerm,
    "aria-describedby": "glossary-add-term-status",
    className: "w-full sm:w-auto shrink-0 justify-center min-h-11 focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 text-xs font-bold bg-indigo-600 text-white px-4 py-2 rounded-full hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
  }, isAddingTerm ? /*#__PURE__*/React.createElement(RefreshCw, {
    size: 12,
    className: "animate-spin motion-reduce:animate-none"
  }) : /*#__PURE__*/React.createElement(Sparkles, {
    size: 12,
    className: "text-amber-200 fill-current"
  }), isAddingTerm ? t('glossary.defining') : t('glossary.add_term')), typeof handleAddGlossaryTermAsTyped === 'function' && /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-add-term-btn": "secondary",
    "data-help-key": "glossary_add_term_as_typed",
    onClick: () => {
      if (handleAddGlossaryTermAsTyped(newGlossaryTerm)) setNewGlossaryTerm('');
    },
    disabled: !newGlossaryTerm.trim() || isAddingTerm,
    className: "w-full sm:w-auto shrink-0 justify-center min-h-11 focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 text-xs font-bold bg-white text-indigo-800 border border-indigo-300 px-4 py-2 rounded-full hover:bg-indigo-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
  }, glossaryText('glossary.add_term_as_typed', 'Add as typed'))), /*#__PURE__*/React.createElement("div", {
    "data-add-term-style-box": "true",
    className: "w-full min-w-0 flex flex-wrap items-center gap-x-3 gap-y-1.5 rounded-lg border border-indigo-200 bg-indigo-50/60 px-3 py-2"
  }, /*#__PURE__*/React.createElement("label", {
    className: "text-xs font-bold text-indigo-900 shrink-0"
  }, glossaryText('glossary.image_style_label', 'Image style')), /*#__PURE__*/React.createElement("select", {
    "aria-label": glossaryText('glossary.image_style_source_aria', 'Glossary image style source'),
    "data-help-key": "glossary_image_style_mode",
    value: glossaryStyleMode,
    onChange: handleGlossaryStyleModeChange,
    disabled: isAddingTerm,
    className: "min-h-9 rounded border border-indigo-300 bg-white px-2.5 py-1.5 text-xs focus:ring-2 focus:ring-indigo-500"
  }, /*#__PURE__*/React.createElement("option", {
    value: "inherit"
  }, glossaryText('glossary.image_style_inherit', 'Use Universal style')), /*#__PURE__*/React.createElement("option", {
    value: "override"
  }, glossaryText('glossary.image_style_override', 'Override for this resource'))), glossaryStyleMode === 'inherit' ? /*#__PURE__*/React.createElement("p", {
    className: "text-xs leading-snug text-indigo-800"
  }, String(universalImageStyle || '').trim() ? glossaryText('glossary.image_style_using_universal', 'Using Universal style: {style}', {
    style: String(universalImageStyle).trim()
  }) : glossaryText('glossary.image_style_no_universal', 'No Universal style is set; the app default will be used.')) : /*#__PURE__*/React.createElement("input", {
    "aria-label": t('common.enter_glossary_image_style'),
    "data-help-key": "glossary_image_style",
    type: "text",
    value: glossaryImageStyle,
    onChange: e => setGlossaryImageStyle(e.target.value),
    placeholder: t('glossary.style_placeholder'),
    className: "min-h-9 flex-1 min-w-[12rem] rounded border border-indigo-300 bg-white px-2.5 py-1.5 text-xs placeholder:text-slate-600 focus:ring-2 focus:ring-indigo-500",
    disabled: isAddingTerm
  }), /*#__PURE__*/React.createElement("p", {
    className: "text-xs leading-snug text-slate-600"
  }, glossaryText('glossary.image_style_applies', 'Applies to new or regenerated term images.'))), /*#__PURE__*/React.createElement("p", {
    id: "glossary-add-term-status",
    role: "status",
    "aria-live": "polite",
    className: "sr-only"
  }, isAddingTerm ? glossaryText('glossary.add_term_pending', 'Preparing the new glossary word…') : '')), isEditingGlossary && /*#__PURE__*/React.createElement(GlossaryBatchImagesPanel, {
    batch: glossaryImageBatch,
    items: generatedContent?.data,
    styleLabel: glossaryActiveImageStyle,
    t: t
  }), isTeacherMode && (glossaryHealthCheck || isRunningHealthCheck) && activeView === 'glossary' && /*#__PURE__*/React.createElement("div", {
    className: "mb-4 rounded-lg border border-amber-200 bg-gradient-to-r from-amber-50 to-orange-50 shadow-sm overflow-hidden",
    "data-help-key": "glossary_health_check"
  }, /*#__PURE__*/React.createElement("div", {
    className: "w-full flex flex-wrap items-center gap-2 px-2 py-2"
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-hc-toggle": "true",
    onClick: handleToggleShowHealthCheckPanel,
    "aria-expanded": showHealthCheckPanel,
    "aria-controls": "glossary-health-check-details",
    className: "min-h-11 min-w-0 flex flex-1 items-center justify-between gap-2 rounded-md bg-transparent px-2 text-start hover:bg-amber-100/50 transition-colors  focus-visible:ring-2 focus-visible:ring-amber-700 focus-visible:ring-offset-2"
  }, /*#__PURE__*/React.createElement("span", {
    className: "flex min-w-0 flex-wrap items-center gap-2"
  }, /*#__PURE__*/React.createElement("span", {
    className: "text-lg",
    "aria-hidden": "true"
  }, "📊"), /*#__PURE__*/React.createElement("span", {
    id: "glossary-health-check-title",
    className: "font-bold text-amber-900 text-sm"
  }, glossaryText('glossary_health.title', 'Glossary Health Check')), isRunningHealthCheck && /*#__PURE__*/React.createElement(RefreshCw, {
    size: 14,
    className: "animate-spin motion-reduce:animate-none text-amber-800",
    "aria-hidden": "true"
  }), glossaryHealthCheck && !glossaryHealthCheck.error && !isRunningHealthCheck && /*#__PURE__*/React.createElement("span", {
    "data-hc-badge": "true",
    className: "text-xs text-amber-900 bg-amber-200/60 px-2 py-0.5 rounded-full font-medium"
  }, glossaryHealthCheck.overallScore ? `${glossaryHealthCheck.overallScore}/5` : '', " — ", glossaryHealthCheck.definitionGradeLevel || glossaryText('glossary_health.analyzed', 'Analyzed'))), /*#__PURE__*/React.createElement(ChevronDown, {
    size: 16,
    "aria-hidden": "true",
    className: `shrink-0 text-amber-800 transition-transform motion-reduce:transition-none ${showHealthCheckPanel ? 'rotate-180' : ''}`
  })), /*#__PURE__*/React.createElement("div", {
    className: "flex items-center gap-2"
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-hc-btn": "reanalyze",
    "aria-busy": isRunningHealthCheck,
    onClick: () => {
      if (generatedContent?.type === 'glossary' && Array.isArray(generatedContent?.data)) {
        runGlossaryHealthCheck(generatedContent.data, relatedGlossarySourceText());
      }
    },
    disabled: !glossaryHealthConnectionReady || isRunningHealthCheck,
    className: "min-h-11 px-3 text-xs font-bold text-amber-900 hover:text-amber-950 bg-amber-200/50 hover:bg-amber-300/50 rounded-full transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1  focus-visible:ring-2 focus-visible:ring-amber-700 focus-visible:ring-offset-2",
    title: t('common.re_run_analysis')
  }, /*#__PURE__*/React.createElement(RefreshCw, {
    size: 14,
    "aria-hidden": "true"
  }), " ", glossaryText('glossary_health.reanalyze', 'Re-analyze')), /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-hc-btn": "dismiss",
    "aria-label": t('common.dismiss_analysis'),
    onClick: () => {
      setGlossaryHealthCheck(null);
      setShowHealthCheckPanel(false);
    },
    className: "min-h-11 min-w-11 bg-transparent text-amber-900 hover:text-amber-950 rounded-full hover:bg-amber-200/50 transition-colors inline-flex items-center justify-center  focus-visible:ring-2 focus-visible:ring-amber-700 focus-visible:ring-offset-2",
    title: t('common.dismiss_analysis')
  }, /*#__PURE__*/React.createElement(X, {
    size: 16,
    "aria-hidden": "true"
  })))), /*#__PURE__*/React.createElement("p", {
    id: "glossary-suggestion-status",
    "data-glossary-suggestion-status": true,
    role: "status",
    "aria-live": "polite",
    className: glossarySuggestionMessage ? "px-4 pb-3 text-sm text-amber-900" : "sr-only"
  }, glossarySuggestionMessage), showHealthCheckPanel && glossaryHealthCheck && !glossaryHealthCheck.error && /*#__PURE__*/React.createElement("div", {
    id: "glossary-health-check-details",
    role: "region",
    "aria-labelledby": "glossary-health-check-title",
    className: "px-4 pb-4 space-y-3 border-t border-amber-200/50 animate-in slide-in-from-top-2 motion-reduce:animate-none duration-200"
  }, /*#__PURE__*/React.createElement("p", {
    className: "text-sm text-amber-900 italic pt-2"
  }, glossaryHealthCheck.summary), glossaryHealthCheck.definitionGradeLevel && /*#__PURE__*/React.createElement("div", {
    className: "flex flex-wrap items-center gap-3"
  }, /*#__PURE__*/React.createElement("span", {
    "data-hc-label": "true",
    className: "text-xs font-bold text-slate-600 uppercase w-28 shrink-0"
  }, t('glossary_health.grade_level')), /*#__PURE__*/React.createElement("div", {
    className: "flex flex-wrap items-center gap-2 flex-grow"
  }, /*#__PURE__*/React.createElement("span", {
    "data-hc-grade": glossaryHealthCheck.gradeAppropriate ? 'ok' : 'warn',
    className: `text-sm font-bold px-2.5 py-0.5 rounded-full ${glossaryHealthCheck.gradeAppropriate ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-900'}`
  }, glossaryHealthCheck.definitionGradeLevel), glossaryHealthCheck.gradeAppropriate ? /*#__PURE__*/React.createElement("span", {
    className: "text-xs font-semibold text-emerald-800"
  }, glossaryText('glossary_health.appropriate', '✓ Appropriate')) : /*#__PURE__*/React.createElement("span", {
    className: "text-xs font-semibold text-amber-900"
  }, glossaryText('glossary_health.may_need_adjustment', '⚠ May need adjustment')))), glossaryHealthCheck.tierAudit && /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("span", {
    "data-hc-label": "true",
    className: "text-xs font-bold text-slate-600 uppercase"
  }, t('glossary_health.vocabulary_tiers')), /*#__PURE__*/React.createElement("div", {
    className: "mt-1 flex flex-wrap gap-1.5"
  }, (Array.isArray(glossaryHealthCheck.tierAudit.tier2) ? glossaryHealthCheck.tierAudit.tier2 : []).map((t, i) => /*#__PURE__*/React.createElement("span", {
    key: `t2-${i}`,
    "data-hc-tier": "2",
    className: "text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full font-medium"
  }, glossaryText('glossary_health.tier2_term', 'Tier 2: {term}', {
    term: t
  }))), (Array.isArray(glossaryHealthCheck.tierAudit.tier3) ? glossaryHealthCheck.tierAudit.tier3 : []).map((t, i) => /*#__PURE__*/React.createElement("span", {
    key: `t3-${i}`,
    "data-hc-tier": "3",
    className: "text-xs bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full font-medium"
  }, glossaryText('glossary_health.tier3_term', 'Tier 3: {term}', {
    term: t
  })))), Array.isArray(glossaryHealthCheck.tierAudit.notes) && glossaryHealthCheck.tierAudit.notes.length > 0 && /*#__PURE__*/React.createElement("div", {
    className: "mt-1.5 space-y-0.5"
  }, glossaryHealthCheck.tierAudit.notes.map((note, i) => /*#__PURE__*/React.createElement("p", {
    key: i,
    className: "text-xs text-slate-600 italic"
  }, "💡 ", typeof note === 'string' ? note : JSON.stringify(note)))), typeof glossaryHealthCheck.tierAudit.notes === 'string' && glossaryHealthCheck.tierAudit.notes.length > 0 && /*#__PURE__*/React.createElement("div", {
    className: "mt-1.5"
  }, /*#__PURE__*/React.createElement("p", {
    className: "text-xs text-slate-600 italic"
  }, "💡 ", glossaryHealthCheck.tierAudit.notes))), Array.isArray(glossaryHealthCheck.coverageGaps) && glossaryHealthCheck.coverageGaps.length > 0 && /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("span", {
    "data-hc-label": "true",
    className: "text-xs font-bold text-slate-600 uppercase"
  }, t('glossary_health.suggested_terms')), /*#__PURE__*/React.createElement("div", {
    className: "mt-1 space-y-1"
  }, glossaryHealthCheck.coverageGaps.map((gap, i) => /*#__PURE__*/React.createElement("div", {
    key: i,
    "data-hc-card": "true",
    className: "flex flex-wrap items-center gap-2 bg-white/60 rounded-md px-2.5 py-1.5 border border-amber-100"
  }, /*#__PURE__*/React.createElement("span", {
    className: "text-sm font-semibold text-slate-800"
  }, "\"", gap.term, "\""), /*#__PURE__*/React.createElement("span", {
    className: "min-w-0 text-xs text-slate-600 flex-grow"
  }, gap.reason), isTeacherMode && /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-hc-btn": "add",
    onClick: () => handleAddGlossarySuggestion(gap),
    disabled: glossaryPendingSuggestions.includes(glossarySuggestionKey(gap.term)) || !!glossaryTextDoor?.disabled,
    "aria-busy": glossaryPendingSuggestions.includes(glossarySuggestionKey(gap.term)),
    "aria-label": glossaryPendingSuggestions.includes(glossarySuggestionKey(gap.term)) ? glossaryText('glossary.suggestion_adding_aria', 'Adding {term}', {
      term: gap.term
    }) : glossaryText('glossary.suggestion_add_aria', 'Add {term}', {
      term: gap.term
    }),
    "aria-describedby": "glossary-suggestion-status",
    className: "min-h-11 min-w-11 text-xs font-bold bg-indigo-100 text-indigo-800 hover:bg-indigo-200 px-3 py-2 rounded-full transition-colors inline-flex items-center justify-center gap-1 shrink-0 disabled:opacity-60 disabled:cursor-not-allowed focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2",
    title: glossaryTextDoor?.title || t('common.add_this_term_to_glossary')
  }, glossaryPendingSuggestions.includes(glossarySuggestionKey(gap.term)) ? /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(RefreshCw, {
    size: 14,
    className: "animate-spin motion-reduce:animate-none",
    "aria-hidden": "true"
  }), " ", glossaryText('glossary.suggestion_adding', 'Adding…')) : /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(Plus, {
    size: 14,
    "aria-hidden": "true"
  }), " ", glossaryText('common.add', 'Add'))))))), Array.isArray(glossaryHealthCheck.conceptConnections) && glossaryHealthCheck.conceptConnections.length > 0 && /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("span", {
    "data-hc-label": "true",
    className: "text-xs font-bold text-slate-600 uppercase"
  }, t('glossary_health.concept_web')), /*#__PURE__*/React.createElement("div", {
    className: "mt-1 space-y-1.5"
  }, glossaryHealthCheck.conceptConnections.map((cc, i) => /*#__PURE__*/React.createElement("div", {
    key: i,
    "data-hc-card": "true",
    className: "bg-white/60 rounded-md px-2.5 py-1.5 border border-amber-100"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex flex-wrap items-center gap-1.5"
  }, /*#__PURE__*/React.createElement("span", {
    "data-hc-concept": "true",
    className: "text-sm font-bold text-indigo-700"
  }, "🔗 ", cc.concept), /*#__PURE__*/React.createElement("span", {
    className: "text-xs text-slate-600"
  }, "→"), /*#__PURE__*/React.createElement("span", {
    className: "min-w-0 text-xs text-slate-600"
  }, (cc.connectedTerms || []).join(', '))), cc.note && /*#__PURE__*/React.createElement("p", {
    className: "text-xs text-slate-600 mt-0.5"
  }, cc.note)))))), showHealthCheckPanel && glossaryHealthCheck && glossaryHealthCheck.error && /*#__PURE__*/React.createElement("div", {
    id: "glossary-health-check-details",
    role: "region",
    "aria-labelledby": "glossary-health-check-title",
    className: "px-4 pb-3 text-sm text-amber-900 italic border-t border-amber-200/50 pt-2"
  }, glossaryText('glossary_health.failed', 'Analysis could not be completed. Click "Re-analyze" to try again.')), showHealthCheckPanel && isRunningHealthCheck && !glossaryHealthCheck && /*#__PURE__*/React.createElement("div", {
    id: "glossary-health-check-details",
    role: "status",
    "aria-live": "polite",
    "aria-labelledby": "glossary-health-check-title",
    className: "px-4 pb-3 text-sm text-amber-900 border-t border-amber-200/50 pt-2 flex items-center gap-2"
  }, /*#__PURE__*/React.createElement(RefreshCw, {
    size: 12,
    className: "animate-spin motion-reduce:animate-none",
    "aria-hidden": "true"
  }), " ", glossaryText('glossary_health.analyzing', 'Analyzing glossary quality...'))), !isMemoryGame && isEditingGlossary && glossaryTextDoor?.disabled && typeof window.AlloAiSetupNotice === 'function' && /*#__PURE__*/React.createElement("div", {
    "data-glossary-ai-setup": true,
    className: "mb-2 print:hidden"
  }, /*#__PURE__*/React.createElement(window.AlloAiSetupNotice, {
    t: t
  })), !isMemoryGame && /*#__PURE__*/React.createElement("div", {
    "data-help-key": "glossary_terms_table",
    className: "space-y-3 print:space-y-0 print:overflow-hidden print:rounded-lg print:border print:border-slate-400 print:shadow-sm"
  }, glossaryStudyActive && /*#__PURE__*/React.createElement("div", {
    "data-glossary-study-bar": true,
    className: "print:hidden space-y-2 rounded-xl border border-indigo-200 bg-indigo-50/80 px-3 py-2.5"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex flex-wrap items-center justify-between gap-2"
  }, /*#__PURE__*/React.createElement("div", {
    role: "group",
    "aria-label": glossaryText('glossary.study_filter_aria', 'Filter self-test words'),
    onKeyDown: function (e) {
      if (e.defaultPrevented || e.isComposing || e.nativeEvent?.isComposing || e.keyCode === 229 || e.altKey || e.ctrlKey || e.metaKey) return;
      if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(e.key)) return;
      var btns = Array.from(e.currentTarget.querySelectorAll('button:not([disabled])')).filter(function (b) {
        return !b.hidden && !b.closest('[hidden], [inert]');
      });
      var cur = btns.indexOf(e.target);
      if (cur < 0 || btns.length < 2) return;
      var rtl = false;
      try {
        rtl = getComputedStyle(e.currentTarget).direction === 'rtl';
      } catch (_) {
        rtl = false;
      }
      var nextIdx = cur;
      if (e.key === 'Home') nextIdx = 0;else if (e.key === 'End') nextIdx = btns.length - 1;else if (e.key === 'ArrowRight' && !rtl || e.key === 'ArrowLeft' && rtl) nextIdx = (cur + 1) % btns.length;else nextIdx = (cur - 1 + btns.length) % btns.length;
      e.preventDefault();
      btns[nextIdx]?.focus();
    },
    className: "flex flex-wrap items-center gap-1.5"
  }, [['all', glossaryText('common.all', 'All') + ' (' + filteredGlossaryData.length + ')'], ['review', glossaryText('glossary.study_review', 'Review again') + ' (' + glossaryStudyReviewCount + ')'], ['got-it', glossaryText('glossary.study_got_it', 'Got it') + ' (' + glossaryStudyGotItCount + ')']].map(([modeId, label]) => /*#__PURE__*/React.createElement("button", {
    key: modeId,
    type: "button",
    "data-glossary-study-filter": modeId,
    "aria-pressed": glossaryStudyFilter === modeId,
    onClick: () => setGlossaryStudyFilter(modeId),
    className: 'min-h-11 rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors motion-reduce:transition-none focus-visible:ring-2 focus-visible:ring-indigo-600 ' + (glossaryStudyFilter === modeId ? 'border-indigo-700 bg-indigo-700 text-white' : 'border-indigo-200 bg-white text-indigo-900 hover:bg-indigo-100')
  }, label))), /*#__PURE__*/React.createElement("div", {
    className: "flex flex-wrap items-center gap-1.5"
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-glossary-reveal-all": true,
    onClick: () => setGlossaryRevealedKeys(glossaryAllVisibleRevealed ? new Set() : new Set(glossaryVisibleRows.map(item => getGlossaryEntryKey(item, item._originalIdx)))),
    className: "min-h-11 rounded-lg border border-indigo-300 bg-white px-3 py-1.5 text-xs font-bold text-indigo-800 hover:bg-indigo-100 transition-colors motion-reduce:transition-none focus-visible:ring-2 focus-visible:ring-indigo-600"
  }, glossaryAllVisibleRevealed ? glossaryText('glossary.hide_all_meanings', 'Hide all') : glossaryText('glossary.reveal_all_meanings', 'Reveal all') + ' (' + glossaryVisibleRows.filter(item => glossaryRevealedKeys.has(getGlossaryEntryKey(item, item._originalIdx))).length + '/' + glossaryVisibleRows.length + ')'), glossaryStudyGotItCount + glossaryStudyReviewCount > 0 && /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-glossary-study-reset": true,
    onClick: resetGlossaryStudyMarks,
    className: "min-h-11 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100 transition-colors motion-reduce:transition-none focus-visible:ring-2 focus-visible:ring-indigo-600"
  }, glossaryText('glossary.study_reset', 'Reset')))), filteredGlossaryData.length > 0 && /*#__PURE__*/React.createElement("div", {
    "data-glossary-study-progress": true,
    className: "flex items-center gap-3"
  }, /*#__PURE__*/React.createElement("div", {
    role: "progressbar",
    "aria-label": glossaryText('glossary.study_rated_aria', 'Words marked familiar'),
    "aria-valuenow": glossaryStudyGotItCount,
    "aria-valuemin": 0,
    "aria-valuemax": filteredGlossaryData.length,
    className: "h-2 flex-1 overflow-hidden rounded-full bg-indigo-200/70"
  }, /*#__PURE__*/React.createElement("div", {
    className: "h-full rounded-full bg-emerald-600 transition-all duration-300 motion-reduce:transition-none",
    style: {
      width: Math.round(glossaryStudyGotItCount / filteredGlossaryData.length * 100) + '%'
    }
  })), /*#__PURE__*/React.createElement("span", {
    className: "shrink-0 text-xs font-bold tabular-nums text-indigo-950"
  }, glossaryText('glossary.study_rated_count', '{done} of {total} marked familiar', {
    done: glossaryStudyGotItCount,
    total: filteredGlossaryData.length
  }))), filteredGlossaryData.length > 0 && glossaryStudyGotItCount === filteredGlossaryData.length && /*#__PURE__*/React.createElement("div", {
    "data-glossary-study-complete": "true",
    role: "status",
    className: "flex flex-wrap items-center justify-between gap-2 rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-950"
  }, /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("span", {
    "aria-hidden": "true"
  }, "🎉 "), glossaryText('glossary.study_all_rated', 'You marked all {total} words familiar. Try a quiz to check.', {
    total: filteredGlossaryData.length
  })), /*#__PURE__*/React.createElement("div", {
    className: "flex flex-wrap items-center gap-2"
  }, typeof launchInteractiveFlashcards === 'function' && /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-glossary-study-launch-flashcards": "true",
    onClick: () => launchInteractiveFlashcards('standard'),
    className: "min-h-11 rounded-lg border border-emerald-700 bg-emerald-700 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-800 focus-visible:ring-2 focus-visible:ring-emerald-600"
  }, glossaryText('glossary.study_try_flashcards', 'Practice in Flashcards')), /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: resetGlossaryStudyMarks,
    className: "min-h-11 rounded-lg border border-emerald-400 bg-white px-3 py-1.5 text-xs font-bold text-emerald-900 hover:bg-emerald-100 focus-visible:ring-2 focus-visible:ring-emerald-600"
  }, glossaryText('glossary.study_practice_again', 'Practice again'))))), isEditingGlossary && /*#__PURE__*/React.createElement("p", {
    id: "glossary-selection-scope",
    className: "rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700 print:hidden"
  }, glossaryText('glossary.selection_scope', 'Selection applies to all {total} words, including words hidden by filters.', {
    total: glossaryTotalCount
  })), renderGlossaryAddLanguage(), isEditingGlossary && typeof props.handleMoveGlossaryItem === 'function' && glossaryReorderBlocked() && /*#__PURE__*/React.createElement("p", {
    id: "glossary-reorder-help",
    className: "rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900 print:hidden"
  }, glossaryText('glossary.reorder_blocked_help', 'To move words, clear the search and filters and sort in lesson order.')), /*#__PURE__*/React.createElement("p", {
    id: "glossary-table-layout-hint",
    className: "sr-only"
  }, glossaryText('glossary.table_stacked_hint', 'Definitions and translations follow each word.')), /*#__PURE__*/React.createElement("div", {
    ref: glossaryWordListRef,
    "data-glossary-word-list": true,
    "data-glossary-density": glossaryDensity,
    style: {
      '--allo-glossary-img-size': `${glossaryImageSize}px`
    },
    className: "overflow-x-auto focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-indigo-600",
    role: "region",
    "aria-label": t('glossary.table_label'),
    "aria-describedby": "glossary-table-layout-hint",
    tabIndex: 0
  }, /*#__PURE__*/React.createElement("table", {
    role: "table",
    className: "w-full text-start text-base"
  }, /*#__PURE__*/React.createElement("thead", {
    role: "rowgroup",
    "data-glossary-thead-visible": isEditingGlossary ? 'true' : 'false',
    className: "bg-slate-100 text-slate-600 font-semibold"
  }, /*#__PURE__*/React.createElement("tr", {
    role: "row"
  }, isEditingGlossary && /*#__PURE__*/React.createElement("th", {
    role: "columnheader",
    scope: "col",
    "data-glossary-selection": true,
    className: "p-4 border-b border-slate-200 w-12 text-center"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex flex-col items-center gap-1"
  }, /*#__PURE__*/React.createElement("input", {
    ref: input => {
      if (input) input.indeterminate = glossarySomeSelected;
    },
    "aria-label": glossaryText('glossary.include_all_aria', 'Include all terms'),
    "aria-describedby": "glossary-selection-scope",
    "aria-checked": glossarySomeSelected ? 'mixed' : glossaryAllSelected,
    type: "checkbox",
    className: "rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 h-4 w-4 cursor-pointer",
    checked: glossaryAllSelected,
    disabled: !glossaryTotalCount,
    onChange: handleGlossarySelectAll,
    title: t('glossary.tooltips.select_all_highlight')
  }), /*#__PURE__*/React.createElement("span", {
    className: "text-xs font-normal leading-none text-slate-600"
  }, glossaryText('glossary.all_terms', 'All terms')))), /*#__PURE__*/React.createElement("th", {
    role: "columnheader",
    scope: "col",
    className: "p-4 border-b border-slate-200 min-w-[150px] text-start"
  }, t('glossary.table_term')), /*#__PURE__*/React.createElement("th", {
    role: "columnheader",
    scope: "col",
    className: "p-4 border-b border-slate-200 min-w-[200px] text-start"
  }, glossaryDefinitionLabel()), displayLanguages.map(lang => /*#__PURE__*/React.createElement("th", {
    role: "columnheader",
    scope: "col",
    key: lang,
    className: "p-4 border-b border-slate-200 min-w-[150px] text-indigo-600 text-start"
  }, glossaryLanguageLabel(lang))))), /*#__PURE__*/React.createElement("tbody", {
    role: "rowgroup",
    className: "divide-y divide-slate-100"
  }, glossaryVisibleRows.map(item => {
    const idx = item._originalIdx;
    const entryKey = getGlossaryEntryKey(item, idx);
    const isEntryHiddenInStudy = glossaryStudyActive && !glossaryRevealedKeys.has(entryKey);
    const rowStudyMark = glossaryStudyActive ? glossaryStudyMarks[entryKey] || undefined : undefined;
    const isTermPlaying = playingContentId === `term-${idx}`;
    const isDefPlaying = playingContentId === `def-${idx}` || playingContentId === `example-${idx}` || playingContentId === `etym-${idx}`;
    const isAnyTransPlaying = displayLanguages.some(l => playingContentId === `trans-${idx}-${l}` || playingContentId === `example-${idx}-${l}` || playingContentId === `etym-${idx}-${l}`);
    const isRowPlaying = isTermPlaying || isDefPlaying || isAnyTransPlaying;
    // Vocabulary type (Academic, Subject) is planning information, so only teachers see it.
    const termTierLabel = !isTeacherMode || !item.tier ? '' : item.tier === 'Academic' ? glossaryText('glossary.label_tier2', 'Academic') : item.tier === 'Domain-Specific' ? glossaryText('glossary.label_tier3', 'Subject') : item.tier === 'Core' ? glossaryText('glossary.label_tier1', 'Core') : String(item.tier);
    const termDetailsNode = !isEditingGlossary ? renderGlossaryDetails(item, false, termTierLabel) : null;
    const decodeParts = !isEditingGlossary ? glossaryDecodeParts(item) : null;
    const isSoundOutOpen = !isEditingGlossary && soundOutEntryKey === entryKey && Array.isArray(decodeParts) && decodeParts.length >= 2;
    const termActionsBar = /*#__PURE__*/React.createElement("div", {
      role: "toolbar",
      "aria-label": glossaryText('glossary.row_actions_aria', 'Actions for {term}', {
        term: item.term || ''
      }),
      "data-glossary-term-actions": true,
      className: isEditingGlossary ? "flex flex-wrap items-center justify-start gap-1 -ms-2" : "flex flex-wrap items-center justify-end gap-0.5 shrink-0 -mt-1.5"
    }, /*#__PURE__*/React.createElement("button", {
      type: "button",
      "data-glossary-icon-btn": "true",
      "aria-label": glossaryAudioActionLabel(`term-${idx}`, 'term', item.term),
      title: glossaryAudioActionLabel(`term-${idx}`, 'term', item.term),
      onClick: () => handleGlossarySpeak(item, 'term', item.term, `term-${idx}`, glossaryFieldLanguage(generatedContent, item, 'term')),
      disabled: isGeneratingAudio && playingContentId !== `term-${idx}`,
      "aria-busy": playingContentId === `term-${idx}` && !!isGeneratingAudio,
      className: `min-h-11 min-w-11 inline-flex items-center justify-center rounded-full transition-colors flex-shrink-0 ${playingContentId === `term-${idx}` ? 'text-red-700 bg-red-50' : 'text-slate-700 hover:text-indigo-700 hover:bg-indigo-50'}`,
      "data-help-key": "glossary_speak_term"
    }, playingContentId === `term-${idx}` && isGeneratingAudio ? /*#__PURE__*/React.createElement(RefreshCw, {
      size: 14,
      className: "animate-spin motion-reduce:animate-none",
      "aria-hidden": "true"
    }) : playingContentId === `term-${idx}` ? /*#__PURE__*/React.createElement(StopCircle, {
      size: 14,
      "aria-hidden": "true"
    }) : /*#__PURE__*/React.createElement(Volume2, {
      size: 14,
      "aria-hidden": "true"
    })), !isEditingGlossary && Array.isArray(decodeParts) && decodeParts.length >= 2 && /*#__PURE__*/React.createElement("button", {
      type: "button",
      "data-glossary-sound-out": entryKey,
      "aria-expanded": isSoundOutOpen,
      "aria-label": glossaryText('glossary.sound_it_out_aria', 'Sound out {term} part by part', {
        term: item.term || ''
      }),
      title: glossaryText('glossary.sound_it_out_title', 'Tap word parts to sound it out'),
      onClick: () => setSoundOutEntryKey(prev => prev === entryKey ? null : entryKey),
      className: "group min-h-11 inline-flex items-center justify-center rounded-full px-1 flex-shrink-0"
    }, /*#__PURE__*/React.createElement("span", {
      className: `rounded-full border px-2.5 py-1 text-xs font-semibold leading-none transition-colors ${isSoundOutOpen ? 'border-emerald-700 bg-emerald-700 text-white' : 'border-emerald-300 bg-emerald-50/70 text-emerald-900 group-hover:bg-emerald-100'}`
    }, glossaryText('glossary.sound_it_out', 'Sound it out'))),
    // Pronounce button — opens the same phonics popup the simplified view uses
    // (phonetic spelling + IPA + syllables + audio playback). Only rendered if
    // the host wired handlePhonicsClick into the props.
    handlePhonicsClick && (glossaryEnglishBase(generatedContent, item) || glossaryHasCustomPronunciation(item)) && /*#__PURE__*/React.createElement("button", {
      type: "button",
      onClick: ev => {
        phonicsEntryRef.current = entryKey;
        handlePhonicsClick(item.term, ev);
      },
      className: "group min-h-11 min-w-11 inline-flex items-center justify-center rounded-full px-1 flex-shrink-0",
      "aria-label": (t('glossary.pronounce_term') || 'Pronounce') + ': ' + item.term,
      title: t('glossary.pronounce_term_title') || 'Show pronunciation, IPA, and syllables',
      "data-help-key": "glossary_pronounce_term"
    }, /*#__PURE__*/React.createElement("span", {
      className: "rounded-full border border-emerald-300 bg-white px-2.5 py-1 text-xs font-semibold leading-none text-emerald-800 transition-colors group-hover:bg-emerald-50 group-hover:text-emerald-900"
    }, t('glossary.pronounce_term') || 'Pronounce')), /*#__PURE__*/React.createElement("button", {
      type: "button",
      "data-glossary-icon-btn": "true",
      "aria-label": glossaryText('glossary.download_term_audio_aria', 'Download audio for term: {term}', {
        term: item.term
      }),
      title: glossaryText('glossary.download_term_audio_aria', 'Download audio for term: {term}', {
        term: item.term
      }),
      onClick: () => downloadGlossaryFieldAudio(item, 'term', item.term, `term-${idx}-audio`, `dl-term-${idx}`),
      disabled: downloadingContentId === `dl-term-${idx}`,
      className: "min-h-11 min-w-11 inline-flex items-center justify-center text-slate-600 hover:text-indigo-700 hover:bg-indigo-50 rounded-full transition-colors",
      "data-help-key": "glossary_download_audio"
    }, downloadingContentId === `dl-term-${idx}` ? /*#__PURE__*/React.createElement(RefreshCw, {
      size: 14,
      className: "animate-spin motion-reduce:animate-none",
      "aria-hidden": "true"
    }) : /*#__PURE__*/React.createElement(Download, {
      size: 14,
      "aria-hidden": "true"
    })));
    return /*#__PURE__*/React.createElement("tr", {
      role: "row",
      "data-glossary-entry-key": getGlossaryEntryKey(item, idx),
      "data-glossary-has-image": item.image ? 'true' : 'false',
      "data-glossary-lang-count": displayLanguages.length === 0 ? '0' : displayLanguages.length === 1 ? '1' : 'multi',
      "data-glossary-editing": isEditingGlossary ? 'true' : 'false',
      "data-glossary-playing": isRowPlaying ? 'true' : undefined,
      "data-glossary-study-mark": rowStudyMark,
      style: {
        '--allo-glossary-rows': Math.max(1, Math.ceil((1 + displayLanguages.length) / 2))
      },
      key: getGlossaryEntryKey(item, idx),
      className: "group/row allo-vghov-row",
      onKeyDown: handleGlossaryRowKeyDown,
      onFocus: handleGlossaryRowFocus
    }, isEditingGlossary && /*#__PURE__*/React.createElement("td", {
      role: "cell",
      "data-glossary-selection": true,
      className: "p-4 border-b border-slate-100 text-center align-top"
    }, /*#__PURE__*/React.createElement("div", {
      className: "flex items-center justify-between gap-2"
    }, /*#__PURE__*/React.createElement("div", {
      className: "inline-flex items-center"
    }, /*#__PURE__*/React.createElement("input", {
      "aria-label": glossaryText('glossary.include_term_aria', 'Include {term}', {
        term: item.term || ''
      }),
      type: "checkbox",
      className: "rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 h-4 w-4 cursor-pointer",
      checked: item.isSelected !== false && item.selected !== false,
      onChange: () => handleGlossarySelectionChange(idx),
      title: t('glossary.tooltips.select_highlight')
    }), /*#__PURE__*/React.createElement("span", {
      "data-glossary-mobile-label": true,
      "aria-hidden": "true"
    }, t('glossary.highlight_label'))), canEditGlossary && typeof props.handleMoveGlossaryItem === 'function' && /*#__PURE__*/React.createElement("div", {
      role: "group",
      "aria-label": glossaryText('glossary.reorder_aria', 'Reorder {term}', {
        term: item.term || ''
      }),
      className: "inline-flex items-center gap-0.5"
    }, renderGlossaryMoveButton(item, idx, -1), renderGlossaryMoveButton(item, idx, 1)))), /*#__PURE__*/React.createElement("td", {
      role: "cell",
      "data-glossary-term": true,
      "data-glossary-pane-playing": isTermPlaying ? 'true' : undefined,
      className: "p-4 font-bold text-slate-900 align-top min-w-[200px]"
    }, /*#__PURE__*/React.createElement("div", {
      "data-glossary-term-layout": true,
      className: "flex flex-col gap-2.5 w-full"
    }, /*#__PURE__*/React.createElement("div", {
      "data-glossary-term-main": true,
      className: "flex flex-col gap-1.5 min-w-0 flex-1"
    }, isEditingGlossary ? /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
      className: "w-full flex flex-col gap-2"
    }, /*#__PURE__*/React.createElement("select", {
      "aria-label": (t('glossary.edit_tier_placeholder') || 'Vocabulary type') + ': ' + item.term,
      value: item.tier || '',
      onChange: e => handleGlossaryChange(idx, 'tier', e.target.value),
      className: "text-xs font-bold uppercase tracking-wider w-full border border-slate-400 rounded px-1 py-1  focus:ring-1 focus:ring-indigo-500 bg-slate-50 text-slate-600",
      "data-help-key": "glossary_edit_tier"
    }, /*#__PURE__*/React.createElement("option", {
      value: ""
    }, t('glossary.edit_tier_placeholder')), /*#__PURE__*/React.createElement("option", {
      value: "Academic"
    }, t('glossary.edit_tier_academic')), /*#__PURE__*/React.createElement("option", {
      value: "Domain-Specific"
    }, t('glossary.edit_tier_domain')), /*#__PURE__*/React.createElement("option", {
      value: "Core"
    }, glossaryText('glossary.edit_tier_core', 'Core (everyday) vocabulary'))), /*#__PURE__*/React.createElement("div", {
      className: "flex items-center gap-1.5 w-full"
    }, /*#__PURE__*/React.createElement("select", {
      "data-glossary-edit-pos": true,
      "aria-label": glossaryText('glossary.pos_edit_aria', 'Part of speech for {term}', {
        term: item.term || ''
      }),
      value: item.pos || '',
      onChange: e => handleGlossaryChange(idx, 'pos', e.target.value || undefined),
      className: "text-xs font-semibold flex-1 min-w-0 border border-slate-300 rounded px-1.5 py-1 focus:ring-1 focus:ring-indigo-500 bg-white text-slate-700"
    }, /*#__PURE__*/React.createElement("option", {
      value: ""
    }, glossaryText('glossary.pos_auto', 'Part of speech (auto)')), GLOSSARY_POS_OPTIONS.map(p => /*#__PURE__*/React.createElement("option", {
      key: p,
      value: p
    }, p))), /*#__PURE__*/React.createElement("input", {
      type: "text",
      "data-glossary-edit-emoji": true,
      "aria-label": glossaryText('glossary.emoji_edit_aria', 'Emoji for {term}', {
        term: item.term || ''
      }),
      value: item.emoji || '',
      maxLength: 16,
      placeholder: "😀",
      title: glossaryText('glossary.emoji_edit_title', 'Optional emoji'),
      onChange: e => handleGlossaryChange(idx, 'emoji', e.target.value.trim() ? e.target.value : undefined),
      className: "w-12 shrink-0 text-center text-sm border border-slate-300 rounded px-1 py-0.5 bg-white focus:ring-1 focus:ring-indigo-500"
    })), /*#__PURE__*/React.createElement("div", {
      className: "flex items-start gap-2 w-full"
    }, /*#__PURE__*/React.createElement("textarea", _extends({}, glossaryLanguageAttrs(glossaryFieldLanguage(generatedContent, item, 'term')), {
      "aria-label": t('glossary.edit_term') || 'Edit glossary term',
      value: item.term,
      onChange: e => handleGlossaryChange(idx, 'term', e.target.value),
      rows: getRows(item.term, 25),
      className: "w-full bg-white border border-blue-300 rounded px-2 py-1  focus:ring-2 focus:ring-blue-200 resize-y text-sm font-bold text-start"
    })), /*#__PURE__*/React.createElement("button", {
      type: "button",
      "data-glossary-delete-term": "true",
      "aria-label": glossaryText('glossary.delete_term_aria', 'Delete term: {term}', {
        term: item.term
      }),
      onClick: e => handleDeleteGlossaryItem(idx, e),
      className: "min-h-11 min-w-11 inline-flex items-center justify-center bg-red-50 text-red-800 hover:bg-red-100 rounded transition-colors shrink-0",
      title: t('glossary.tooltips.delete_term')
    }, /*#__PURE__*/React.createElement(Trash2, {
      size: 14
    }))), renderGlossaryPronunciationEditor(item, idx, false)), termActionsBar) : /*#__PURE__*/React.createElement("div", {
      "data-glossary-term-top": true,
      className: "flex flex-wrap items-start justify-between gap-x-2 gap-y-1 w-full"
    }, /*#__PURE__*/React.createElement("div", {
      className: "min-w-0 flex-1 space-y-1 text-start"
    }, /*#__PURE__*/React.createElement("div", _extends({
      "data-glossary-term-text": true
    }, glossaryLanguageAttrs(glossaryFieldLanguage(generatedContent, item, 'term')), {
      className: "text-xl font-bold text-slate-900 whitespace-pre-wrap text-start tracking-tight leading-snug"
    }), item.emoji ? /*#__PURE__*/React.createElement("span", {
      "aria-hidden": "true",
      className: "me-1.5"
    }, item.emoji) : null, renderGlossaryHighlightedText(mv(item.term), activeGlossarySearchQuery)), termDetailsNode, isSoundOutOpen && /*#__PURE__*/React.createElement("div", {
      "data-glossary-sound-out-strip": entryKey,
      role: "group",
      "aria-label": glossaryText('glossary.sound_it_out_strip_aria', 'Tap each part of {term} to hear it', {
        term: item.term || ''
      }),
      className: "mt-2 flex flex-wrap items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50/70 p-2 print:hidden"
    }, decodeParts.map((chunk, ci) => {
      var chunkId = `soundout-${idx}-${ci}`;
      var chunkPlaying = playingContentId === chunkId;
      return /*#__PURE__*/React.createElement(React.Fragment, {
        key: ci
      }, ci > 0 && /*#__PURE__*/React.createElement("span", {
        "aria-hidden": "true",
        className: "text-xs font-bold text-emerald-600"
      }, "·"), /*#__PURE__*/React.createElement("button", {
        type: "button",
        "data-glossary-sound-out-chunk": ci,
        onClick: () => typeof handleSpeak === 'function' && handleSpeak(chunk, chunkId, 0, false, glossaryFieldLanguage(generatedContent, item, 'term')),
        className: `min-h-9 rounded-lg border px-2.5 py-1 text-sm font-bold transition-colors focus-visible:ring-2 focus-visible:ring-emerald-600 ${chunkPlaying ? 'border-emerald-700 bg-emerald-700 text-white shadow-sm' : 'border-emerald-300 bg-white text-emerald-950 hover:bg-emerald-100'}`
      }, chunk));
    }), /*#__PURE__*/React.createElement("button", {
      type: "button",
      "data-glossary-sound-out-blend": entryKey,
      onClick: () => typeof handleSpeak === 'function' && handleSpeak(decodeParts.join(', ') + '. ' + item.term, `soundout-blend-${idx}`, 0, false, glossaryFieldLanguage(generatedContent, item, 'term')),
      className: `ms-1 min-h-9 inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-bold transition-colors focus-visible:ring-2 focus-visible:ring-emerald-600 ${playingContentId === `soundout-blend-${idx}` ? 'border-indigo-700 bg-indigo-700 text-white' : 'border-indigo-300 bg-white text-indigo-800 hover:bg-indigo-50'}`,
      title: glossaryText('glossary.blend_word_title', 'Hear each part slowly, then the whole word')
    }, /*#__PURE__*/React.createElement(Volume2, {
      size: 12,
      "aria-hidden": "true"
    }), /*#__PURE__*/React.createElement("span", null, glossaryText('glossary.blend_word', 'Blend'))))), termActionsBar)), /*#__PURE__*/React.createElement("div", {
      "data-glossary-term-media": true,
      className: item.image || canEditGlossary ? "flex flex-col gap-2 shrink-0" : "hidden"
    }, item.image ? /*#__PURE__*/React.createElement("div", {
      className: "flex flex-col gap-2"
    }, /*#__PURE__*/React.createElement("div", {
      className: "relative group/image inline-block w-fit"
    }, isEditingGlossary ? /*#__PURE__*/React.createElement("img", {
      loading: "lazy",
      src: item.image,
      alt: getGlossaryImageAlt(item),
      role: getGlossaryImageAlt(item) ? undefined : "presentation",
      style: {
        width: `${glossaryImageSize}px`,
        height: `${glossaryImageSize}px`
      },
      className: "max-w-none rounded-xl border border-slate-300 object-contain bg-white shadow-sm transition-all duration-200",
      decoding: "async"
    }) : /*#__PURE__*/React.createElement("button", {
      type: "button",
      "data-glossary-image-zoom": entryKey,
      onClick: e => setZoomedGlossaryImage({
        item: item,
        idx: idx,
        entryKey: entryKey,
        opener: e.currentTarget
      }),
      "aria-label": glossaryText('glossary.zoom_image_aria', 'Enlarge illustration for {term}', {
        term: item.term || ''
      }),
      title: glossaryText('glossary.zoom_image_title', 'Click to enlarge'),
      className: "group/zoom relative block rounded-xl border-0 bg-transparent p-0 cursor-zoom-in focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2"
    }, /*#__PURE__*/React.createElement("img", {
      loading: "lazy",
      src: item.image,
      alt: getGlossaryImageAlt(item),
      role: getGlossaryImageAlt(item) ? undefined : "presentation",
      style: {
        width: `${glossaryImageSize}px`,
        height: `${glossaryImageSize}px`
      },
      className: "max-w-none rounded-xl border border-slate-300 object-contain bg-white shadow-sm transition-transform duration-200 group-hover/zoom:scale-[1.02] motion-reduce:transform-none",
      decoding: "async"
    }), /*#__PURE__*/React.createElement("span", {
      "aria-hidden": "true",
      className: "pointer-events-none absolute bottom-2 end-2 inline-flex items-center gap-1 rounded-full bg-slate-900/75 px-2 py-0.5 text-[0.6875rem] font-semibold text-white opacity-0 shadow-sm transition-opacity group-hover/zoom:opacity-100 group-focus-visible/zoom:opacity-100 print:hidden"
    }, /*#__PURE__*/React.createElement(Search, {
      size: 11,
      "aria-hidden": "true"
    }))), /*#__PURE__*/React.createElement("div", {
      hidden: !canEditGlossary,
      style: {
        display: canEditGlossary ? undefined : 'none'
      },
      className: "relative mt-2 bg-slate-800 p-1 sm:absolute sm:inset-0 sm:mt-0 sm:p-0 sm:bg-black/60 rounded-xl flex items-center justify-center opacity-100 sm:opacity-0 sm:group-hover/image:opacity-100 sm:group-focus-within/image:opacity-100 transition-opacity gap-2 sm:backdrop-blur-[1px]"
    }, /*#__PURE__*/React.createElement("button", {
      type: "button",
      "aria-label": glossaryText('glossary.delete_image_aria', 'Delete image for {term}', {
        term: item.term
      }),
      onClick: e => handleDeleteTermImage(idx, e),
      className: "min-h-11 min-w-11 inline-flex items-center justify-center text-white hover:text-red-300 bg-white/10 rounded-full transition-colors focus-visible:ring-2 focus-visible:ring-white",
      title: t('common.delete'),
      "data-help-key": "glossary_delete_image"
    }, /*#__PURE__*/React.createElement(Trash2, {
      size: 12
    })))), isEditingGlossary && /*#__PURE__*/React.createElement("div", {
      className: "w-full min-w-0 animate-in motion-reduce:animate-none slide-in-from-top-2 mt-1"
    }, /*#__PURE__*/React.createElement("button", {
      type: "button",
      onClick: () => handleRefineGlossaryImage(idx, "Remove all text, labels, letters, and words from the image. Keep the illustration clean."),
      disabled: isGeneratingTermImage[entryKey] || isGeneratingTermImage[idx] || !!glossaryEditDoor?.disabled,
      "aria-label": glossaryText('glossary.remove_image_words_aria', 'Remove words from image for {term}', {
        term: item.term
      }),
      className: "min-h-11 w-full mb-1.5 text-xs bg-red-50 text-red-800 hover:bg-red-100 border border-red-100 px-2 py-1 rounded flex items-center justify-center gap-1 transition-colors font-bold shadow-sm",
      title: glossaryEditDoor?.title || t('glossary.auto_remove_tooltip'),
      "data-help-key": "glossary_remove_words"
    }, isGeneratingTermImage[entryKey] || isGeneratingTermImage[idx] ? /*#__PURE__*/React.createElement(RefreshCw, {
      size: 10,
      className: "animate-spin motion-reduce:animate-none"
    }) : /*#__PURE__*/React.createElement(Ban, {
      size: 10
    }), " ", t('glossary.remove_words_btn')), /*#__PURE__*/React.createElement("div", {
      className: "flex w-full min-w-0 gap-1"
    }, /*#__PURE__*/React.createElement("input", {
      "aria-label": glossaryText('glossary.image_edit_instructions_aria', 'Image edit instructions for {term}', {
        term: item.term
      }),
      type: "text",
      value: glossaryRefinementInputs[entryKey] || glossaryRefinementInputs[idx] || '',
      onChange: e => setGlossaryRefinementInputs(prev => ({
        ...prev,
        [entryKey]: e.target.value
      })),
      placeholder: t('glossary.custom_edit_placeholder'),
      "data-glossary-image-edit-input": "true",
      className: "min-h-11 min-w-0 w-full flex-1 text-xs border border-yellow-400 rounded px-2 py-1 focus:ring-2 focus:ring-yellow-500",
      onKeyDown: e => handleGlossaryInputEnter(e, () => handleRefineGlossaryImage(idx), !String(glossaryRefinementInputs[entryKey] || glossaryRefinementInputs[idx] || '').trim() || isGeneratingTermImage[entryKey] || isGeneratingTermImage[idx] || !!glossaryEditDoor?.disabled)
    }), /*#__PURE__*/React.createElement("button", {
      type: "button",
      "data-glossary-image-edit-apply": "true",
      "aria-label": glossaryText('glossary.apply_image_edit_aria', 'Apply image edit for {term}', {
        term: item.term
      }),
      onClick: () => handleRefineGlossaryImage(idx),
      disabled: !String(glossaryRefinementInputs[entryKey] || glossaryRefinementInputs[idx] || '').trim() || !!(isGeneratingTermImage[entryKey] || isGeneratingTermImage[idx]) || !!glossaryEditDoor?.disabled,
      "aria-busy": !!(isGeneratingTermImage[entryKey] || isGeneratingTermImage[idx]),
      className: "min-h-11 min-w-11 inline-flex items-center justify-center bg-yellow-400 text-yellow-900 p-2 rounded hover:bg-yellow-300 focus-visible:ring-2 focus-visible:ring-yellow-600 disabled:opacity-50 disabled:cursor-not-allowed shrink-0",
      title: glossaryText('glossary.apply_image_edit_aria', 'Apply image edit for {term}', {
        term: item.term
      })
    }, isGeneratingTermImage[entryKey] || isGeneratingTermImage[idx] ? /*#__PURE__*/React.createElement(RefreshCw, {
      size: 10,
      className: "animate-spin motion-reduce:animate-none"
    }) : /*#__PURE__*/React.createElement(Send, {
      size: 10
    }))), /*#__PURE__*/React.createElement("span", {
      "data-glossary-image-edit-note": "true",
      className: "text-xs text-slate-600 italic mt-0.5 block"
    }, glossaryText('glossary.image_editing_active', 'Image editing active')))) : null, /*#__PURE__*/React.createElement(GlossaryImageControls, {
      key: String(generatedContent?.id) + ":" + entryKey,
      item: item,
      index: idx,
      canEdit: canEditGlossary,
      beginTask: props.beginGlossaryImageTask,
      onGenerate: handleGenerateTermImage,
      generating: !!(isGeneratingTermImage[entryKey] || isGeneratingTermImage[idx]),
      t: t
    })))), /*#__PURE__*/React.createElement("td", {
      role: "cell",
      "data-glossary-definition": true,
      "data-glossary-pane-playing": isDefPlaying ? 'true' : undefined,
      className: "p-4 text-slate-800 align-top text-start"
    }, /*#__PURE__*/React.createElement("span", {
      "data-glossary-mobile-label": true,
      "aria-hidden": "true"
    }, glossaryDefinitionLabel(item)), /*#__PURE__*/React.createElement("div", {
      "data-glossary-meaning": true,
      className: "flex w-full min-w-0 flex-col items-stretch gap-3"
    }, glossaryStudyActive && !glossaryRevealedKeys.has(entryKey) ? /*#__PURE__*/React.createElement("button", {
      type: "button",
      "data-glossary-reveal-term": entryKey,
      onClick: () => toggleGlossaryReveal(entryKey),
      className: "min-h-11 self-start inline-flex items-center justify-center gap-2 rounded-xl border border-indigo-300 bg-indigo-50 px-4 py-2 text-sm font-bold text-indigo-900 hover:bg-indigo-100 transition-colors motion-reduce:transition-none focus-visible:ring-2 focus-visible:ring-indigo-600"
    }, /*#__PURE__*/React.createElement("span", {
      "aria-hidden": "true"
    }, "👁"), /*#__PURE__*/React.createElement("span", null, glossaryText('glossary.reveal_meaning', 'Reveal meaning'))) : /*#__PURE__*/React.createElement(React.Fragment, null, isEditingGlossary ? /*#__PURE__*/React.createElement("div", {
      className: "w-full space-y-2"
    }, /*#__PURE__*/React.createElement("textarea", _extends({}, glossaryLanguageAttrs(glossaryFieldLanguage(generatedContent, item, 'definition')), {
      "aria-label": glossaryText('glossary.edit_definition_aria', 'Edit definition for {term}', {
        term: item.term
      }),
      value: item.def,
      onChange: e => changeGlossaryDefinition(idx, e.target.value, item),
      rows: getRows(item.def, 45),
      className: "w-full bg-white border border-blue-300 rounded px-2 py-1  focus:ring-2 focus:ring-blue-200 resize-y text-sm text-start"
    })), /*#__PURE__*/React.createElement("div", {
      className: "space-y-1 text-start"
    }, /*#__PURE__*/React.createElement("div", {
      className: "flex items-center justify-between gap-2"
    }, /*#__PURE__*/React.createElement("label", {
      htmlFor: `glossary-example-edit-${idx}`,
      className: "text-xs font-bold text-slate-600"
    }, glossaryText('glossary.example_sentence_label', 'Example sentence')), typeof handleGenerateTermExampleSentence === 'function' && /*#__PURE__*/React.createElement("button", {
      type: "button",
      "data-glossary-generate-example": entryKey,
      onClick: () => handleGenerateTermExampleSentence(idx, item.term),
      disabled: !!(isGeneratingExampleSentence[entryKey] || isGeneratingExampleSentence[idx]) || !!glossaryTextDoor?.disabled,
      "aria-busy": !!(isGeneratingExampleSentence[entryKey] || isGeneratingExampleSentence[idx]),
      className: "bg-transparent text-xs font-bold text-indigo-700 hover:text-indigo-900 disabled:opacity-50 inline-flex items-center gap-1",
      title: glossaryTextDoor?.title || glossaryText('glossary.actions.generate_example', 'Generate example sentence')
    }, isGeneratingExampleSentence[entryKey] || isGeneratingExampleSentence[idx] ? /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(RefreshCw, {
      size: 10,
      className: "animate-spin motion-reduce:animate-none",
      "aria-hidden": "true"
    }), " ", glossaryText('glossary.actions.generating_example', 'Writing…')) : /*#__PURE__*/React.createElement(React.Fragment, null, "💬 ", item.example ? glossaryText('glossary.actions.regenerate_example', 'Regenerate') : glossaryText('glossary.actions.generate_example', 'Generate')))), /*#__PURE__*/React.createElement("textarea", _extends({
      id: `glossary-example-edit-${idx}`,
      "data-glossary-edit-example": true
    }, glossaryLanguageAttrs(glossaryFieldLanguage(generatedContent, item, 'definition')), {
      "aria-label": glossaryText('glossary.edit_example_aria', 'Edit example sentence for {term}', {
        term: item.term
      }),
      value: item.example || '',
      placeholder: glossaryText('glossary.example_sentence_placeholder', 'Write a sentence using this word…'),
      onChange: e => handleGlossaryChange(idx, 'example', e.target.value ? e.target.value : undefined),
      rows: getRows(item.example, 45),
      className: "w-full bg-white border border-slate-300 rounded px-2 py-1 focus:ring-2 focus:ring-indigo-200 resize-y text-xs text-start"
    }))), /*#__PURE__*/React.createElement("div", {
      className: "space-y-1 text-start"
    }, /*#__PURE__*/React.createElement("label", {
      htmlFor: `glossary-context-edit-${idx}`,
      className: "block text-xs font-bold text-slate-600"
    }, glossaryText('glossary.context_sentence_label', 'In the text (source sentence)')), /*#__PURE__*/React.createElement("textarea", _extends({
      id: `glossary-context-edit-${idx}`,
      "data-glossary-edit-context": true
    }, glossaryLanguageAttrs(item.contextSentenceLanguage || glossaryFieldLanguage(generatedContent, item, 'definition')), {
      "aria-label": glossaryText('glossary.edit_context_aria', 'Edit source sentence for {term}', {
        term: item.term
      }),
      value: item.contextSentence || '',
      placeholder: glossaryText('glossary.context_sentence_placeholder', 'Sentence from the source text…'),
      onChange: e => handleGlossaryChange(idx, 'contextSentence', e.target.value ? e.target.value : undefined),
      rows: getRows(item.contextSentence, 45),
      className: "w-full bg-white border border-slate-300 rounded px-2 py-1 focus:ring-2 focus:ring-indigo-200 resize-y text-xs text-start"
    })))) : /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
      className: "flex w-full items-start justify-between gap-2"
    }, /*#__PURE__*/React.createElement("div", {
      "data-glossary-prose": true,
      className: "min-w-0 flex-1 text-lg text-slate-800 whitespace-pre-wrap text-start leading-relaxed",
      dir: "auto"
    }, currentUiLanguage !== 'English' && /*#__PURE__*/React.createElement("span", _extends({}, glossaryLanguageAttrs(glossaryFieldLanguage(generatedContent, item, 'term')), {
      className: "block font-bold text-indigo-900 text-xs mb-1 uppercase tracking-wide"
    }), mv(item.term)), /*#__PURE__*/React.createElement("span", _extends({
      "data-glossary-definition-text": true,
      className: "block text-start"
    }, glossaryLanguageAttrs(glossaryFieldLanguage(generatedContent, item, 'definition'))), renderGlossaryHighlightedText(mv(item.def), activeGlossarySearchQuery, bt))), /*#__PURE__*/React.createElement("div", {
      role: "toolbar",
      "aria-label": glossaryText('glossary.definition_actions_aria', 'Definition actions for {term}', {
        term: item.term || ''
      }),
      "data-glossary-definition-actions": true,
      className: "flex shrink-0 items-center gap-0.5 -mt-1.5"
    }, /*#__PURE__*/React.createElement("button", {
      type: "button",
      "data-glossary-icon-btn": "true",
      "aria-label": glossaryAudioActionLabel(`def-${idx}`, 'definition', item.term),
      title: glossaryAudioActionLabel(`def-${idx}`, 'definition', item.term),
      onClick: () => handleGlossarySpeak(item, 'definition', item.def, `def-${idx}`, glossaryFieldLanguage(generatedContent, item, 'definition')),
      disabled: isGeneratingAudio && playingContentId !== `def-${idx}`,
      className: `min-h-11 min-w-11 inline-flex items-center justify-center rounded-full transition-colors flex-shrink-0 ${playingContentId === `def-${idx}` ? 'text-red-700 bg-red-50' : 'text-slate-700 hover:text-indigo-700 hover:bg-indigo-50'}`
    }, playingContentId === `def-${idx}` && isGeneratingAudio ? /*#__PURE__*/React.createElement(RefreshCw, {
      size: 14,
      className: "animate-spin motion-reduce:animate-none",
      "aria-hidden": "true"
    }) : playingContentId === `def-${idx}` ? /*#__PURE__*/React.createElement(StopCircle, {
      size: 14,
      "aria-hidden": "true"
    }) : /*#__PURE__*/React.createElement(Volume2, {
      size: 14,
      "aria-hidden": "true"
    })), /*#__PURE__*/React.createElement("button", {
      type: "button",
      "data-glossary-icon-btn": "true",
      "aria-label": glossaryText('glossary.download_definition_audio_aria', 'Download definition audio for {term}', {
        term: item.term
      }),
      title: glossaryText('glossary.download_definition_audio_aria', 'Download definition audio for {term}', {
        term: item.term
      }),
      onClick: () => downloadGlossaryFieldAudio(item, 'definition', glossarySpeechText(item, 'definition', item.def), `def-${idx}-audio`, `dl-def-${idx}`),
      disabled: downloadingContentId === `dl-def-${idx}`,
      className: "min-h-11 min-w-11 inline-flex items-center justify-center text-slate-600 hover:text-indigo-700 hover:bg-indigo-50 rounded-full transition-colors"
    }, downloadingContentId === `dl-def-${idx}` ? /*#__PURE__*/React.createElement(RefreshCw, {
      size: 14,
      className: "animate-spin motion-reduce:animate-none",
      "aria-hidden": "true"
    }) : /*#__PURE__*/React.createElement(Download, {
      size: 14,
      "aria-hidden": "true"
    })))), renderGlossaryExampleSentence(item, idx, entryKey, 'w-full border-t border-slate-200 pt-3 text-base text-slate-700 text-start leading-relaxed', 'text-indigo-700', {
      showGenerateButton: true
    }), renderGlossaryContextSentence(item, 'w-full border-t border-slate-200 pt-3 text-base text-slate-600 text-start leading-relaxed', 'text-slate-600', glossaryFieldLanguage(generatedContent, item, 'definition'), {
      eyebrow: true
    })), (isEditingGlossary || glossaryStudyActive && !glossaryRevealedKeys.has(entryKey)) && /*#__PURE__*/React.createElement("div", {
      role: "toolbar",
      "aria-label": glossaryText('glossary.definition_actions_aria', 'Definition actions for {term}', {
        term: item.term || ''
      }),
      className: "flex items-center gap-1 "
    }, /*#__PURE__*/React.createElement("button", {
      type: "button",
      "data-glossary-icon-btn": "true",
      "aria-label": glossaryAudioActionLabel(`def-${idx}`, 'definition', item.term),
      title: glossaryAudioActionLabel(`def-${idx}`, 'definition', item.term),
      onClick: () => handleGlossarySpeak(item, 'definition', item.def, `def-${idx}`, glossaryFieldLanguage(generatedContent, item, 'definition')),
      disabled: isGeneratingAudio && playingContentId !== `def-${idx}`,
      className: `min-h-11 min-w-11 inline-flex items-center justify-center rounded-full transition-colors flex-shrink-0 ${playingContentId === `def-${idx}` ? 'text-red-700 bg-red-50' : 'text-slate-700 hover:text-indigo-700 hover:bg-indigo-50'}`
    }, playingContentId === `def-${idx}` && isGeneratingAudio ? /*#__PURE__*/React.createElement(RefreshCw, {
      size: 14,
      className: "animate-spin motion-reduce:animate-none",
      "aria-hidden": "true"
    }) : playingContentId === `def-${idx}` ? /*#__PURE__*/React.createElement(StopCircle, {
      size: 14,
      "aria-hidden": "true"
    }) : /*#__PURE__*/React.createElement(Volume2, {
      size: 14,
      "aria-hidden": "true"
    })), /*#__PURE__*/React.createElement("button", {
      type: "button",
      "data-glossary-icon-btn": "true",
      "aria-label": glossaryText('glossary.download_definition_audio_aria', 'Download definition audio for {term}', {
        term: item.term
      }),
      title: glossaryText('glossary.download_definition_audio_aria', 'Download definition audio for {term}', {
        term: item.term
      }),
      onClick: () => downloadGlossaryFieldAudio(item, 'definition', glossarySpeechText(item, 'definition', item.def), `def-${idx}-audio`, `dl-def-${idx}`),
      disabled: downloadingContentId === `dl-def-${idx}`,
      className: "min-h-11 min-w-11 inline-flex items-center justify-center text-slate-600 hover:text-indigo-700 hover:bg-indigo-50 rounded-full transition-colors"
    }, downloadingContentId === `dl-def-${idx}` ? /*#__PURE__*/React.createElement(RefreshCw, {
      size: 14,
      className: "animate-spin motion-reduce:animate-none",
      "aria-hidden": "true"
    }) : /*#__PURE__*/React.createElement(Download, {
      size: 14,
      "aria-hidden": "true"
    }))), renderGlossaryEntryDictActions(item, idx, entryKey)), isEditingGlossary ? (() => {
      const origin = glossaryWordOrigin(item, glossaryFieldLanguage(generatedContent, item, 'definition'));
      const etyValue = origin.text || item.etymology || '';
      const editRoots = Array.isArray(item.roots) ? item.roots : [];
      const hasEtyOrRoots = !!(etyValue || editRoots.length);
      const updateRoot = (ri, field, val) => {
        const next = editRoots.map((r, i) => {
          if (i !== ri) return r;
          const copy = {
            ...(r || {})
          };
          if (field === 'related') {
            const list = String(val || '').split(',').map(w => w.trim()).filter(Boolean);
            if (list.length) copy.related = list;else delete copy.related;
          } else {
            copy[field] = val;
          }
          return copy;
        });
        handleGlossaryChange(idx, 'roots', next);
      };
      const removeRoot = ri => {
        const next = editRoots.filter((_, i) => i !== ri);
        handleGlossaryChange(idx, 'roots', next.length ? next : undefined);
      };
      const addRoot = () => {
        handleGlossaryChange(idx, 'roots', editRoots.concat([{
          root: '',
          lang: '',
          meaning: ''
        }]));
      };
      return /*#__PURE__*/React.createElement("details", {
        "data-glossary-etymology-editor": true,
        open: hasEtyOrRoots || undefined,
        onKeyDown: function (e) {
          if (e.key !== 'Escape' || e.defaultPrevented || !e.currentTarget.open || e.isComposing || e.nativeEvent?.isComposing || e.keyCode === 229) return;
          e.preventDefault();
          e.stopPropagation();
          e.currentTarget.open = false;
          e.currentTarget.querySelector('summary')?.focus();
        },
        className: "mt-2 w-full rounded-lg border border-indigo-200 bg-indigo-50/40 p-2 text-start text-xs"
      }, /*#__PURE__*/React.createElement("summary", {
        className: "cursor-pointer select-none font-bold text-indigo-800 hover:text-indigo-950"
      }, t('glossary.etymology_label') || 'Word roots'), /*#__PURE__*/React.createElement("div", {
        className: "mt-2 space-y-2"
      }, /*#__PURE__*/React.createElement("div", {
        className: "flex items-center justify-between gap-2"
      }, /*#__PURE__*/React.createElement("span", {
        className: "text-xs font-bold text-slate-600"
      }, glossaryText('glossary.etymology_prose_label', 'Word origin')), typeof handleGenerateTermEtymology === 'function' && /*#__PURE__*/React.createElement("button", {
        type: "button",
        "data-glossary-generate-etymology": "true",
        onClick: () => handleGenerateTermEtymology(idx, item.term),
        disabled: isGeneratingEtymology[entryKey] || isGeneratingEtymology[idx] || !!glossaryTextDoor?.disabled,
        "aria-busy": !!(isGeneratingEtymology[entryKey] || isGeneratingEtymology[idx]),
        className: "bg-transparent text-xs font-bold text-indigo-700 hover:text-indigo-900 disabled:opacity-50 inline-flex items-center gap-1"
      }, isGeneratingEtymology[entryKey] || isGeneratingEtymology[idx] ? /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(RefreshCw, {
        size: 10,
        className: "animate-spin motion-reduce:animate-none"
      }), " ", t('glossary.actions.generating_etymology') || 'Finding roots…') : /*#__PURE__*/React.createElement(React.Fragment, null, "✨ ", t('glossary.actions.show_etymology') || 'Find word roots'))), /*#__PURE__*/React.createElement("textarea", _extends({
        "data-glossary-edit-etymology": true
      }, glossaryLanguageAttrs(glossaryFieldLanguage(generatedContent, item, 'definition')), {
        "aria-label": glossaryText('glossary.edit_etymology_aria', 'Edit word roots for {term}', {
          term: item.term
        }),
        value: etyValue,
        placeholder: glossaryText('glossary.etymology_placeholder', 'Describe the word origin or morphemes…'),
        onChange: e => handleGlossaryChange(idx, 'etymology', e.target.value),
        rows: getRows(etyValue, 42),
        className: "w-full rounded border border-indigo-300 bg-white px-2 py-1 text-xs text-slate-800 focus:ring-2 focus:ring-indigo-300 resize-y"
      })), /*#__PURE__*/React.createElement("div", {
        "data-glossary-edit-roots": true,
        className: "space-y-1.5"
      }, /*#__PURE__*/React.createElement("div", {
        className: "flex items-center justify-between"
      }, /*#__PURE__*/React.createElement("span", {
        className: "text-xs font-bold text-slate-600"
      }, t('glossary.etymology_roots_label') || 'Source roots'), /*#__PURE__*/React.createElement("button", {
        type: "button",
        "data-glossary-add-root": true,
        onClick: addRoot,
        className: "rounded border border-indigo-300 bg-white px-2 py-0.5 text-xs font-bold text-indigo-800 hover:bg-indigo-50"
      }, "+ ", glossaryText('glossary.add_root', 'Add root'))), editRoots.map((r, ri) => /*#__PURE__*/React.createElement("div", {
        key: ri,
        "data-glossary-root-row": ri,
        className: "rounded border border-indigo-200 bg-white p-1.5 space-y-1"
      }, /*#__PURE__*/React.createElement("div", {
        className: "flex items-center gap-1"
      }, /*#__PURE__*/React.createElement("input", {
        type: "text",
        "data-glossary-root-field": "root",
        "aria-label": glossaryText('glossary.root_morpheme_aria', 'Root morpheme'),
        value: r?.root || '',
        placeholder: glossaryText('glossary.root_placeholder', 'Root (e.g. photo)'),
        onChange: e => updateRoot(ri, 'root', e.target.value),
        className: "min-w-0 flex-1 rounded border border-slate-300 px-1.5 py-1 text-xs font-bold text-slate-800"
      }), /*#__PURE__*/React.createElement("input", {
        type: "text",
        "data-glossary-root-field": "lang",
        "aria-label": glossaryText('glossary.root_lang_aria', 'Origin language'),
        value: r?.lang || '',
        placeholder: glossaryText('glossary.root_lang_placeholder', 'Language (e.g. Greek)'),
        onChange: e => updateRoot(ri, 'lang', e.target.value),
        className: "min-w-0 flex-1 rounded border border-slate-300 px-1.5 py-1 text-xs text-slate-700"
      }), /*#__PURE__*/React.createElement("button", {
        type: "button",
        "data-glossary-remove-root": ri,
        "aria-label": glossaryText('glossary.remove_root_aria', 'Remove root'),
        onClick: () => removeRoot(ri),
        className: "min-h-11 min-w-11 inline-flex items-center justify-center rounded bg-red-50 text-red-700 hover:bg-red-100"
      }, /*#__PURE__*/React.createElement(Trash2, {
        size: 12,
        "aria-hidden": "true"
      }))), /*#__PURE__*/React.createElement("div", {
        className: "grid grid-cols-1 sm:grid-cols-2 gap-1"
      }, /*#__PURE__*/React.createElement("input", {
        type: "text",
        "data-glossary-root-field": "meaning",
        "aria-label": glossaryText('glossary.root_meaning_aria', 'Root meaning'),
        value: r?.meaning || '',
        placeholder: glossaryText('glossary.root_meaning_placeholder', 'Meaning (e.g. light)'),
        onChange: e => updateRoot(ri, 'meaning', e.target.value),
        className: "w-full rounded border border-slate-300 px-1.5 py-1 text-xs text-slate-700"
      }), /*#__PURE__*/React.createElement("input", {
        type: "text",
        "data-glossary-root-field": "related",
        "aria-label": glossaryText('glossary.root_related_aria', 'Related words (comma-separated)'),
        value: Array.isArray(r?.related) ? r.related.join(', ') : '',
        placeholder: glossaryText('glossary.root_related_placeholder', 'Related: photon, photograph'),
        onChange: e => updateRoot(ri, 'related', e.target.value),
        className: "w-full rounded border border-slate-300 px-1.5 py-1 text-xs text-slate-700"
      })))))));
    })() : !isEntryHiddenInStudy && glossaryWordOrigin(item, glossaryFieldLanguage(generatedContent, item, 'definition')).text ? /*#__PURE__*/React.createElement("details", {
      key: 'ety-read-' + entryKey + '-' + (glossaryDensity === 'compact' ? 'compact' : 'open'),
      "data-glossary-etymology-read": "true",
      open: glossaryDensity !== 'compact' || undefined,
      onToggle: e => {
        var tr = e.currentTarget.closest('tr');
        if (tr) syncGlossaryRowTabStop(tr, glossaryRowFocusRef.current);
      },
      className: "w-full border-t border-slate-200 pt-3 text-sm",
      "data-help-key": "glossary_etymology_info"
    }, /*#__PURE__*/React.createElement("summary", {
      "data-glossary-section-label": "true",
      className: "cursor-pointer text-indigo-700 hover:text-indigo-900 select-none"
    }, t('glossary.etymology_label') || 'Word roots'), (() => {
      const etyMap = item.etymologyByLang && typeof item.etymologyByLang === 'object' ? item.etymologyByLang : null;
      const origin = glossaryWordOrigin(item, glossaryFieldLanguage(generatedContent, item, 'definition'));
      const displayLang = origin.language;
      const etymologyProse = origin.text;
      return /*#__PURE__*/React.createElement("div", {
        className: "mt-1.5 ps-3.5 border-s-2 border-indigo-200 space-y-2"
      }, etyMap && Object.keys(etyMap).length > 1 && !glossarySameLanguage(displayLang, glossaryFieldLanguage(generatedContent, item, 'definition')) && /*#__PURE__*/React.createElement("div", {
        className: "text-xs uppercase tracking-wide text-indigo-700 font-bold"
      }, displayLang), /*#__PURE__*/React.createElement("div", {
        className: "flex items-start gap-2"
      }, /*#__PURE__*/React.createElement("p", _extends({}, glossaryLanguageAttrs(displayLang), {
        className: "text-sm text-slate-700 leading-relaxed flex-1"
      }), bt(mv(etymologyProse))), /*#__PURE__*/React.createElement("button", {
        type: "button",
        "data-glossary-etymology-speak": "true",
        "data-glossary-single-audio": "true",
        onClick: () => handleUncachedGlossarySpeak(etymologyProse, `etym-${idx}`, displayLang),
        disabled: isGeneratingAudio && playingContentId !== `etym-${idx}`,
        className: `min-h-11 min-w-11 -mt-1.5 inline-flex items-center justify-center rounded-full bg-transparent transition-colors flex-shrink-0 ${playingContentId === `etym-${idx}` ? 'text-red-700 bg-red-50' : 'text-slate-700 hover:text-indigo-700 hover:bg-indigo-50'}`,
        "aria-label": (t('glossary.etymology_label') || 'Word roots') + ': ' + item.term
      }, playingContentId === `etym-${idx}` && isGeneratingAudio ? /*#__PURE__*/React.createElement(RefreshCw, {
        size: 14,
        className: "animate-spin motion-reduce:animate-none",
        "aria-hidden": "true"
      }) : /*#__PURE__*/React.createElement(Volume2, {
        size: 14,
        "aria-hidden": "true"
      }))), (() => {
        const validRoots = Array.isArray(item.roots) ? item.roots.filter(r => r && typeof r.root === 'string' && r.root.trim()) : [];
        if (validRoots.length === 0) return null;
        const primaryDefLang = glossaryFieldLanguage(generatedContent, item, 'definition');
        return /*#__PURE__*/React.createElement("div", {
          role: "group",
          className: "space-y-1.5",
          "aria-label": t('glossary.etymology_roots_label') || 'Source roots'
        }, /*#__PURE__*/React.createElement("div", {
          className: "flex flex-wrap gap-1.5 justify-start"
        }, validRoots.map((r, ri) => {
          const _locP = localizeGlossaryRootForLang(r, primaryDefLang, primaryDefLang);
          const related = _locP.relatedLocalized;
          const _langP = _locP.langLocalized;
          const _meaningP = _locP.meaningLocalized;
          return /*#__PURE__*/React.createElement("button", {
            key: ri,
            type: "button",
            "data-glossary-root-chip": "true",
            onClick: () => handleUncachedGlossarySpeak(glossaryRootText(r.root, _meaningP, related, '. '), `root-${idx}-${ri}`, primaryDefLang),
            title: [_langP || '', related.length > 0 ? glossaryText('glossary.root_related_short', 'Related: {words}', {
              words: related.join(', ')
            }) : ''].filter(Boolean).join(' · '),
            className: "inline-flex items-center gap-1.5 rounded-full bg-indigo-50 border border-indigo-200 px-2.5 py-1 text-xs hover:bg-indigo-100 hover:border-indigo-300 transition-colors text-indigo-900",
            "aria-label": glossaryRootText(r.root + (_langP ? ' (' + _langP + ')' : ''), _meaningP, related, '; ')
          }, /*#__PURE__*/React.createElement(Volume2, {
            size: 12,
            className: "shrink-0 text-indigo-700",
            "aria-hidden": "true"
          }), /*#__PURE__*/React.createElement("span", {
            className: "font-bold"
          }, mv(r.root)), _langP && /*#__PURE__*/React.createElement("span", {
            className: "text-xs text-indigo-700 uppercase tracking-wide"
          }, _langP), _meaningP && /*#__PURE__*/React.createElement("span", {
            className: "text-slate-600"
          }, "= ", mv(_meaningP)));
        })), (() => {
          const allRelated = [];
          const seen = new Set();
          validRoots.forEach(r => {
            const _relP = localizeGlossaryRootForLang(r, primaryDefLang, primaryDefLang).relatedLocalized;
            _relP.forEach(w => {
              const k = String(w || '').trim();
              if (k && !seen.has(k.toLowerCase())) {
                seen.add(k.toLowerCase());
                allRelated.push(k);
              }
            });
          });
          if (allRelated.length === 0) return null;
          return /*#__PURE__*/React.createElement("div", {
            "data-glossary-related-words": "true",
            className: "text-xs text-slate-600 leading-snug ps-1"
          }, /*#__PURE__*/React.createElement("span", {
            className: "font-semibold text-slate-700"
          }, t('glossary.related_words_label') || 'Related words:'), " ", allRelated.slice(0, 6).map((w, wi) => /*#__PURE__*/React.createElement("span", {
            key: wi
          }, wi > 0 && /*#__PURE__*/React.createElement("span", {
            className: "text-slate-600"
          }, ", "), /*#__PURE__*/React.createElement("span", {
            className: "font-medium text-indigo-800"
          }, mv(w)))));
        })());
      })());
    })()) : includeEtymology ? /*#__PURE__*/React.createElement("button", {
      type: "button",
      hidden: !canEditGlossary,
      style: {
        display: canEditGlossary ? undefined : 'none'
      },
      onClick: () => handleGenerateTermEtymology(idx, item.term),
      disabled: isGeneratingEtymology[entryKey] || isGeneratingEtymology[idx] || !!glossaryTextDoor?.disabled,
      "aria-busy": !!(isGeneratingEtymology[entryKey] || isGeneratingEtymology[idx]),
      "aria-live": "polite",
      className: "mt-2 text-xs font-semibold text-indigo-700 hover:text-indigo-900 disabled:opacity-50 disabled:cursor-wait flex items-center gap-1",
      "data-help-key": "glossary_etymology_info",
      title: glossaryTextDoor?.title || t('glossary.etymology_label') || 'Word roots'
    }, isGeneratingEtymology[entryKey] || isGeneratingEtymology[idx] ? /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(RefreshCw, {
      size: 12,
      className: "animate-spin motion-reduce:animate-none"
    }), " ", t('glossary.actions.generating_etymology') || 'Finding roots…') : /*#__PURE__*/React.createElement(React.Fragment, null, "+ ", t('glossary.actions.show_etymology') || 'Show word roots')) : null, glossaryStudyActive && !isEntryHiddenInStudy && !isEditingGlossary && /*#__PURE__*/React.createElement("div", {
      "data-glossary-study-actions": true,
      className: "print:hidden w-full border-t border-slate-200 pt-3 flex flex-wrap items-center justify-start gap-2"
    }, (() => {
      var mark = glossaryStudyMarks[entryKey];
      return /*#__PURE__*/React.createElement(React.Fragment, null, renderGlossaryCheckCue(item, idx), /*#__PURE__*/React.createElement("button", {
        type: "button",
        "data-glossary-mark-got-it": entryKey,
        "aria-pressed": mark === 'got-it',
        onClick: () => markGlossaryStudy(entryKey, 'got-it'),
        className: 'min-h-11 rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors motion-reduce:transition-none focus-visible:ring-2 focus-visible:ring-emerald-600 ' + (mark === 'got-it' ? 'border-emerald-700 bg-emerald-700 text-white' : 'border-emerald-300 bg-emerald-50 text-emerald-900 hover:bg-emerald-100')
      }, "✓ ", glossaryText('glossary.study_got_it', 'Got it')), /*#__PURE__*/React.createElement("button", {
        type: "button",
        "data-glossary-mark-review": entryKey,
        "aria-pressed": mark === 'review',
        onClick: () => markGlossaryStudy(entryKey, 'review'),
        className: 'min-h-11 rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors motion-reduce:transition-none focus-visible:ring-2 focus-visible:ring-amber-700 ' + (mark === 'review' ? 'border-amber-700 bg-amber-700 text-white' : 'border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100')
      }, "↺ ", glossaryText('glossary.study_review', 'Review again')), /*#__PURE__*/React.createElement("button", {
        type: "button",
        "data-glossary-hide-term": entryKey,
        onClick: () => toggleGlossaryReveal(entryKey),
        className: "min-h-11 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100 transition-colors motion-reduce:transition-none focus-visible:ring-2 focus-visible:ring-indigo-600"
      }, glossaryText('glossary.hide_meaning', 'Hide')));
    })()))), displayLanguages.map((lang, langIdx) => {
      const translationStatus = isTeacherMode ? glossaryTranslationStatus(item, lang) : '';
      const canRetryTranslation = !!translationStatus && typeof props.handleRetryGlossaryTranslation === 'function';
      const retryState = glossaryRetryState[entryKey + '|' + lang];
      const translationEntry = item.translations?.[lang];
      const translationRaw = glossaryTranslationText(translationEntry) || "";
      const translationTranslit = glossaryTranslationTransliteration(translationEntry);
      const showTranslationTranslitEditor = glossaryLanguageUsesNonLatinScript(lang) || !!translationTranslit;
      const companionExampleRaw = glossaryLocalizedMapValue(item.exampleByLang, lang);
      const companionExampleText = typeof companionExampleRaw === 'string' ? companionExampleRaw : '';
      const translationActionsBar = translationRaw || canRetryTranslation ? /*#__PURE__*/React.createElement("div", {
        role: "toolbar",
        "aria-label": glossaryText('glossary.translation_actions_aria', '{lang} actions for {term}', {
          lang: glossaryLanguageLabel(lang),
          term: item.term || ''
        }),
        className: isEditingGlossary ? "flex items-center gap-1 justify-start" : "flex shrink-0 items-center gap-0.5 -mt-1.5"
      }, translationRaw && /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("button", {
        type: "button",
        "data-glossary-icon-btn": "true",
        "aria-label": glossaryAudioActionLabel(`trans-${idx}-${lang}`, 'translation', item.term, lang),
        title: glossaryAudioActionLabel(`trans-${idx}-${lang}`, 'translation', item.term, lang),
        onClick: () => handleGlossarySpeak(item, 'translation', glossaryTranslationText(item.translations[lang]), `trans-${idx}-${lang}`, lang),
        disabled: isGeneratingAudio && playingContentId !== `trans-${idx}-${lang}`,
        className: `min-h-11 min-w-11 inline-flex items-center justify-center rounded-full transition-colors flex-shrink-0 ${playingContentId === `trans-${idx}-${lang}` ? 'text-red-700 bg-red-50' : 'text-slate-700 hover:text-indigo-700 hover:bg-indigo-50'}`
      }, playingContentId === `trans-${idx}-${lang}` && isGeneratingAudio ? /*#__PURE__*/React.createElement(RefreshCw, {
        size: 14,
        className: "animate-spin motion-reduce:animate-none",
        "aria-hidden": "true"
      }) : playingContentId === `trans-${idx}-${lang}` ? /*#__PURE__*/React.createElement(StopCircle, {
        size: 14,
        "aria-hidden": "true"
      }) : /*#__PURE__*/React.createElement(Volume2, {
        size: 14,
        "aria-hidden": "true"
      })), /*#__PURE__*/React.createElement("button", {
        type: "button",
        "data-glossary-icon-btn": "true",
        "aria-label": glossaryText('glossary.download_translation_audio_aria', 'Download {lang} translation audio for {term}', {
          lang: glossaryLanguageLabel(lang),
          term: item.term
        }),
        title: glossaryText('glossary.download_translation_audio_aria', 'Download {lang} translation audio for {term}', {
          lang: glossaryLanguageLabel(lang),
          term: item.term
        }),
        onClick: () => downloadGlossaryFieldAudio(item, 'translation', glossaryTranslationText(item.translations[lang]), `trans-${idx}-${lang}-audio`, `dl-trans-${idx}-${lang}`, lang),
        disabled: downloadingContentId === `dl-trans-${idx}-${lang}`,
        className: "min-h-11 min-w-11 inline-flex items-center justify-center text-slate-600 hover:text-indigo-700 hover:bg-indigo-50 rounded-full transition-colors"
      }, downloadingContentId === `dl-trans-${idx}-${lang}` ? /*#__PURE__*/React.createElement(RefreshCw, {
        size: 14,
        className: "animate-spin motion-reduce:animate-none",
        "aria-hidden": "true"
      }) : /*#__PURE__*/React.createElement(Download, {
        size: 14,
        "aria-hidden": "true"
      }))), canRetryTranslation && renderGlossaryRetryButton(item, idx, lang, retryState)) : null;
      return /*#__PURE__*/React.createElement("td", {
        role: "cell",
        "data-glossary-translation": true,
        "data-glossary-trans-col": langIdx % 2 === 0 ? 'right' : 'left',
        "data-glossary-trans-dir": glossaryLanguageInfo(lang).dir === 'rtl' ? 'rtl' : 'ltr',
        "data-glossary-trans-span": displayLanguages.length >= 2 && displayLanguages.length % 2 === 0 && langIdx === displayLanguages.length - 1 ? 'full' : undefined,
        "data-glossary-pane-playing": playingContentId === `trans-${idx}-${lang}` || playingContentId === `example-${idx}-${lang}` || playingContentId === `etym-${idx}-${lang}` ? 'true' : undefined,
        key: lang,
        "aria-busy": retryState && retryState.busy ? 'true' : undefined,
        className: "p-4 text-slate-800 border-l border-slate-200 align-top text-start"
      }, /*#__PURE__*/React.createElement("span", {
        "data-glossary-mobile-label": true,
        "aria-hidden": "true"
      }, glossaryLanguageLabel(lang)), /*#__PURE__*/React.createElement("div", {
        className: "flex w-full min-w-0 flex-col items-stretch gap-3"
      }, isEditingGlossary ? /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("textarea", _extends({}, glossaryLanguageAttrs(lang), {
        "aria-label": glossaryText('glossary.edit_translation_aria', 'Edit {lang} translation for {term}', {
          lang: glossaryLanguageLabel(lang),
          term: item.term
        }),
        value: translationRaw,
        placeholder: glossaryText('glossary.translation_cell_placeholder', 'Word: meaning'),
        onChange: e => handleGlossaryChange(idx, 'translations', glossaryUpdateTranslationWithText(translationEntry, e.target.value), lang),
        rows: getRows(translationRaw, 30),
        className: "w-full bg-white border border-blue-300 rounded px-2 py-1  focus:ring-2 focus:ring-blue-200 resize-y text-sm text-start"
      })), showTranslationTranslitEditor && /*#__PURE__*/React.createElement("div", {
        className: "w-full space-y-0.5 text-start",
        dir: "ltr"
      }, /*#__PURE__*/React.createElement("label", {
        htmlFor: `glossary-translit-${idx}-${lang}`,
        className: "block text-xs font-bold text-slate-600"
      }, glossaryText('glossary.transliteration_label', 'Transliteration'), " (", glossaryLanguageLabel(lang), ")"), /*#__PURE__*/React.createElement("input", {
        id: `glossary-translit-${idx}-${lang}`,
        type: "text",
        "data-glossary-edit-transliteration-lang": lang,
        dir: "ltr",
        "aria-label": glossaryText('glossary.edit_transliteration_lang_aria', 'Edit {lang} transliteration for {term}', {
          lang: glossaryLanguageLabel(lang),
          term: item.term
        }),
        value: translationTranslit,
        placeholder: glossaryText('glossary.transliteration_placeholder', 'Pronunciation in Latin letters (e.g. sha-LOM)'),
        onChange: e => handleGlossaryChange(idx, 'translations', glossaryUpdateTranslationTransliteration(translationEntry, e.target.value), lang),
        className: "w-full rounded border border-slate-300 bg-white px-2 py-1 text-xs text-slate-800 focus:ring-2 focus:ring-indigo-200"
      })), translationStatus && renderGlossaryTranslationStatus(translationStatus, retryState), translationActionsBar, (includeExampleSentence || !!companionExampleText.trim() || !!(item.example && String(item.example).trim())) && /*#__PURE__*/React.createElement("div", {
        className: "mt-1 w-full space-y-1 text-start",
        dir: isRtlLang(lang) ? 'rtl' : 'ltr'
      }, /*#__PURE__*/React.createElement("label", {
        htmlFor: `glossary-example-${idx}-${lang}`,
        className: "block text-xs font-bold text-slate-600"
      }, glossaryLocalizedMapValue(GLOSSARY_EXAMPLE_LABELS, lang) || glossaryText('glossary.example_sentence_label', 'Example sentence'), " (", glossaryLanguageLabel(lang), ")"), /*#__PURE__*/React.createElement("textarea", _extends({
        id: `glossary-example-${idx}-${lang}`,
        "data-glossary-edit-example-lang": lang
      }, glossaryLanguageAttrs(lang), {
        "aria-label": glossaryText('glossary.edit_example_lang_aria', 'Edit {lang} example sentence for {term}', {
          lang: glossaryLanguageLabel(lang),
          term: item.term
        }),
        value: companionExampleText,
        placeholder: glossaryLocalizedMapValue(GLOSSARY_EXAMPLE_LABELS, lang) || glossaryText('glossary.example_sentence_placeholder', 'Write a sentence using this word…'),
        onChange: e => handleGlossaryChange(idx, 'exampleByLang', e.target.value, lang),
        rows: getRows(companionExampleText, 30),
        className: "w-full rounded border border-slate-300 bg-white px-2 py-1 text-xs text-slate-800 focus:ring-2 focus:ring-indigo-200 resize-y"
      })))) : isEntryHiddenInStudy && translationRaw ? /*#__PURE__*/React.createElement("button", {
        type: "button",
        "data-glossary-reveal-translation": entryKey,
        onClick: () => toggleGlossaryReveal(entryKey),
        className: "min-h-11 self-start inline-flex items-center justify-center gap-2 rounded-xl border border-indigo-300 bg-indigo-50 px-4 py-2 text-sm font-bold text-indigo-900 hover:bg-indigo-100 transition-colors motion-reduce:transition-none focus-visible:ring-2 focus-visible:ring-indigo-600"
      }, /*#__PURE__*/React.createElement("span", {
        "aria-hidden": "true"
      }, "👁"), /*#__PURE__*/React.createElement("span", null, glossaryText('glossary.reveal_translation', 'Reveal {lang}', {
        lang: glossaryLanguageLabel(lang)
      }))) : /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
        dir: glossaryLanguageInfo(lang).dir === 'rtl' ? 'rtl' : 'ltr',
        className: "flex w-full items-start justify-between gap-2"
      }, /*#__PURE__*/React.createElement("div", {
        className: "min-w-0 flex-1"
      }, /*#__PURE__*/React.createElement("div", _extends({
        "data-glossary-prose": true,
        "data-glossary-translation-text": true
      }, glossaryLanguageAttrs(lang), {
        className: "text-lg text-slate-800 whitespace-pre-wrap text-start leading-relaxed"
      }), renderGlossaryFormattedTranslation(mv(translationRaw), lang, bt, activeGlossarySearchQuery)), showTransliteration && translationTranslit && /*#__PURE__*/React.createElement("div", {
        "data-glossary-translation-transliteration": lang,
        dir: "ltr",
        lang: "en",
        className: 'mt-1 text-sm italic font-medium text-indigo-800 ' + (glossaryLanguageInfo(lang).dir === 'rtl' ? 'text-right' : 'text-start')
      }, translationTranslit)), translationActionsBar), translationStatus && renderGlossaryTranslationStatus(translationStatus, retryState)), !isEditingGlossary && !isEntryHiddenInStudy && translationRaw && renderGlossaryExampleSentence(item, idx, entryKey, 'w-full border-t border-slate-200 pt-3 text-base text-slate-700 text-start leading-relaxed', 'text-indigo-700', {
        language: lang
      }), !isEditingGlossary && !isEntryHiddenInStudy && !glossarySameLanguage(lang, glossaryFieldLanguage(generatedContent, item, 'definition')) && renderGlossaryContextSentence(item, 'w-full border-t border-slate-200 pt-3 text-base text-slate-600 text-start leading-relaxed', 'text-slate-600', lang, {
        eyebrow: true
      }), translationRaw && !isEntryHiddenInStudy && (() => {
        const etyLangProse = glossaryLocalizedMapValue(item.etymologyByLang, lang);
        const hasOwnProse = typeof etyLangProse === 'string' && etyLangProse.trim() && etyLangProse.trim() !== 'NONE';
        const hasEnglishEty = !!(item.etymology || item.etymologyByLang && (item.etymologyByLang.English || Object.keys(item.etymologyByLang).length > 0));
        const ETYMOLOGY_LABELS = {
          Spanish: {
            roots: 'Raíces',
            show: 'Ver raíces',
            loading: 'Buscando raíces…',
            related: 'Palabras relacionadas:'
          },
          French: {
            roots: 'Racines',
            show: 'Voir les racines',
            loading: 'Recherche en cours…',
            related: 'Mots apparentés :'
          },
          German: {
            roots: 'Wortwurzeln',
            show: 'Wortwurzeln zeigen',
            loading: 'Wurzeln werden gesucht…',
            related: 'Verwandte Wörter:'
          },
          Italian: {
            roots: 'Radici',
            show: 'Mostra radici',
            loading: 'Ricerca radici…',
            related: 'Parole correlate:'
          },
          Portuguese: {
            roots: 'Raízes',
            show: 'Ver raízes',
            loading: 'Buscando raízes…',
            related: 'Palavras relacionadas:'
          },
          Dutch: {
            roots: 'Woordwortels',
            show: 'Woordwortels tonen',
            loading: 'Wortels zoeken…',
            related: 'Verwante woorden:'
          },
          Russian: {
            roots: 'Корни',
            show: 'Показать корни',
            loading: 'Поиск корней…',
            related: 'Родственные слова:'
          },
          Polish: {
            roots: 'Rdzenie',
            show: 'Pokaż rdzenie',
            loading: 'Szukanie rdzeni…',
            related: 'Słowa pokrewne:'
          },
          Ukrainian: {
            roots: 'Корені',
            show: 'Показати корені',
            loading: 'Пошук коренів…',
            related: 'Споріднені слова:'
          },
          Arabic: {
            roots: 'الجذور',
            show: 'عرض جذور الكلمة',
            loading: 'جاري البحث…',
            related: 'كلمات ذات صلة:'
          },
          Hebrew: {
            roots: 'שורשים',
            show: 'הצג שורשי מילה',
            loading: 'מחפש שורשים…',
            related: 'מילים קשורות:'
          },
          Hindi: {
            roots: 'शब्द-मूल',
            show: 'शब्द-मूल दिखाएँ',
            loading: 'मूल खोज रहे हैं…',
            related: 'संबंधित शब्द:'
          },
          Chinese: {
            roots: '词根',
            show: '显示词根',
            loading: '正在查找词根…',
            related: '相关词语：'
          },
          Japanese: {
            roots: '語源',
            show: '語源を表示',
            loading: '語源を検索中…',
            related: '関連語：'
          },
          Korean: {
            roots: '어근',
            show: '어근 보기',
            loading: '어근 검색 중…',
            related: '관련 단어:'
          },
          Vietnamese: {
            roots: 'Gốc từ',
            show: 'Xem gốc từ',
            loading: 'Đang tìm gốc từ…',
            related: 'Từ liên quan:'
          },
          Turkish: {
            roots: 'Kökler',
            show: 'Kökleri göster',
            loading: 'Kökler aranıyor…',
            related: 'İlgili kelimeler:'
          },
          Swahili: {
            roots: 'Mizizi',
            show: 'Onyesha mizizi',
            loading: 'Inatafuta mizizi…',
            related: 'Maneno yanayohusiana:'
          },
          Somali: {
            roots: 'Xididada',
            show: 'Muuji xididada',
            loading: 'Raadinta xididada…',
            related: 'Ereyada la xidhiidha:'
          },
          Tagalog: {
            roots: 'Ugat ng salita',
            show: 'Ipakita ang ugat',
            loading: 'Naghahanap ng ugat…',
            related: 'Mga kaugnay na salita:'
          }
        };
        const langLabels = glossaryLocalizedMapValue(ETYMOLOGY_LABELS, lang) || null;
        const rootsLabel = langLabels?.roots || t('glossary.etymology_label') || 'Word roots';
        const transHead = glossaryTranslatedTermHead(translationRaw);
        const primaryTermText = String(item.term || '').trim();
        const showOriginTermHint = !!(primaryTermText && transHead && transHead.toLowerCase() !== primaryTermText.toLowerCase());
        const rootsHeading = showOriginTermHint ? `${rootsLabel} (${primaryTermText})` : rootsLabel;
        const showLabel = langLabels?.show || t('glossary.actions.show_etymology') || 'Show word roots';
        const loadingLabel = langLabels?.loading || t('glossary.actions.generating_etymology') || 'Finding roots…';
        const relatedLabel = langLabels?.related || t('glossary.related_words_label') || 'Related words:';
        const primaryDefLangL = glossaryFieldLanguage(generatedContent, item, 'definition');
        const localizeRoot = function (r) {
          return localizeGlossaryRootForLang(r, lang, primaryDefLangL);
        };
        const validRootsL = Array.isArray(item.roots) ? item.roots.filter(r => r && typeof r.root === 'string' && r.root.trim()) : [];
        if (isEditingGlossary && (includeEtymology || hasOwnProse || hasEnglishEty)) {
          return /*#__PURE__*/React.createElement("div", {
            className: "mt-1 w-full space-y-1 text-start",
            dir: isRtlLang(lang) ? 'rtl' : 'ltr'
          }, /*#__PURE__*/React.createElement("label", {
            htmlFor: `glossary-ety-${idx}-${lang}`,
            className: "block text-xs font-bold text-indigo-800"
          }, rootsHeading, " (", glossaryLanguageLabel(lang), ")"), /*#__PURE__*/React.createElement("textarea", _extends({
            id: `glossary-ety-${idx}-${lang}`,
            "data-glossary-edit-etymology-lang": lang
          }, glossaryLanguageAttrs(lang), {
            "aria-label": glossaryText('glossary.edit_etymology_lang_aria', 'Edit {lang} word roots for {term}', {
              lang: glossaryLanguageLabel(lang),
              term: item.term
            }),
            value: hasOwnProse ? etyLangProse : '',
            placeholder: rootsHeading,
            onChange: e => handleGlossaryChange(idx, 'etymologyByLang', e.target.value, lang),
            rows: getRows(hasOwnProse ? etyLangProse : '', 30),
            className: "w-full rounded border border-indigo-300 bg-white px-2 py-1 text-xs text-slate-800 focus:ring-2 focus:ring-indigo-300 resize-y"
          })));
        }
        const defaultTransEtyOpen = glossaryDensity !== 'compact' && displayLanguages.length <= 1;
        if (hasOwnProse) {
          return /*#__PURE__*/React.createElement("details", {
            key: 'ety-lang-' + entryKey + '-' + lang + '-' + (defaultTransEtyOpen ? 'open' : 'compact'),
            "data-glossary-etymology-read": "true",
            open: defaultTransEtyOpen || undefined,
            onToggle: e => {
              var tr = e.currentTarget.closest('tr');
              if (tr) syncGlossaryRowTabStop(tr, glossaryRowFocusRef.current);
            },
            className: "w-full border-t border-slate-200 pt-3 text-sm",
            dir: isRtlLang(lang) ? 'rtl' : 'ltr'
          }, /*#__PURE__*/React.createElement("summary", {
            "data-glossary-section-label": "true",
            className: "cursor-pointer text-indigo-700 hover:text-indigo-900 select-none text-start"
          }, rootsHeading), /*#__PURE__*/React.createElement("div", {
            className: "mt-1.5 ps-3.5 border-s-2 border-indigo-200 space-y-2"
          }, /*#__PURE__*/React.createElement("div", {
            className: "flex items-start gap-2"
          }, /*#__PURE__*/React.createElement("p", _extends({}, glossaryLanguageAttrs(lang), {
            className: "text-sm text-slate-700 leading-relaxed flex-1"
          }), mv(etyLangProse)), /*#__PURE__*/React.createElement("button", {
            type: "button",
            "data-glossary-etymology-speak": "true",
            "data-glossary-single-audio": "true",
            onClick: () => handleUncachedGlossarySpeak(etyLangProse, `etym-${idx}-${lang}`, lang),
            disabled: isGeneratingAudio && playingContentId !== `etym-${idx}-${lang}`,
            className: `min-h-11 min-w-11 -mt-1.5 inline-flex items-center justify-center rounded-full bg-transparent transition-colors flex-shrink-0 ${playingContentId === `etym-${idx}-${lang}` ? 'text-red-700 bg-red-50' : 'text-slate-700 hover:text-indigo-700 hover:bg-indigo-50'}`,
            "aria-label": rootsHeading
          }, playingContentId === `etym-${idx}-${lang}` && isGeneratingAudio ? /*#__PURE__*/React.createElement(RefreshCw, {
            size: 14,
            className: "animate-spin motion-reduce:animate-none",
            "aria-hidden": "true"
          }) : /*#__PURE__*/React.createElement(Volume2, {
            size: 14,
            "aria-hidden": "true"
          }))), validRootsL.length > 0 && /*#__PURE__*/React.createElement("div", {
            role: "group",
            className: "space-y-1.5",
            "aria-label": t('glossary.etymology_roots_label') || 'Source roots',
            dir: "ltr"
          }, /*#__PURE__*/React.createElement("div", {
            className: "flex flex-wrap gap-1.5 justify-start"
          }, validRootsL.map((r, ri) => {
            const _loc = localizeRoot(r);
            const relatedL = _loc.relatedLocalized;
            const _langLoc = _loc.langLocalized;
            const _meaningLoc = _loc.meaningLocalized;
            return /*#__PURE__*/React.createElement("button", {
              key: ri,
              type: "button",
              "data-glossary-root-chip": "true",
              onClick: () => handleUncachedGlossarySpeak(`${r.root}${_meaningLoc ? ', ' + _meaningLoc : ''}${relatedL.length > 0 ? '. ' + relatedLabel + ' ' + relatedL.join(', ') : ''}`, `root-${idx}-${lang}-${ri}`, lang),
              title: `${_langLoc || ''}${relatedL.length > 0 ? (_langLoc ? ' · ' : '') + relatedLabel + ' ' + relatedL.join(', ') : ''}`.trim(),
              className: "inline-flex items-center gap-1.5 rounded-full bg-indigo-50 border border-indigo-200 px-2.5 py-1 text-xs hover:bg-indigo-100 hover:border-indigo-300 transition-colors text-indigo-900",
              "aria-label": `${r.root}${_langLoc ? ' (' + _langLoc + ')' : ''}${_meaningLoc ? ', ' + _meaningLoc : ''}${relatedL.length > 0 ? ', ' + relatedLabel + ' ' + relatedL.join(', ') : ''}`
            }, /*#__PURE__*/React.createElement(Volume2, {
              size: 12,
              className: "shrink-0 text-indigo-700",
              "aria-hidden": "true"
            }), /*#__PURE__*/React.createElement("span", {
              className: "font-bold"
            }, mv(r.root)), _langLoc && /*#__PURE__*/React.createElement("span", {
              className: "text-xs text-indigo-700 uppercase tracking-wide"
            }, _langLoc), _meaningLoc && /*#__PURE__*/React.createElement("span", {
              className: "text-slate-600"
            }, "= ", mv(_meaningLoc)));
          })), (() => {
            const allRelL = [];
            const seenL = new Set();
            validRootsL.forEach(r => {
              const relList = localizeRoot(r).relatedLocalized;
              relList.forEach(w => {
                const k = String(w || '').trim();
                if (k && !seenL.has(k.toLowerCase())) {
                  seenL.add(k.toLowerCase());
                  allRelL.push(k);
                }
              });
            });
            if (allRelL.length === 0) return null;
            return /*#__PURE__*/React.createElement("div", {
              "data-glossary-related-words": "true",
              className: "text-xs text-slate-600 leading-snug ps-1"
            }, /*#__PURE__*/React.createElement("span", {
              className: "font-semibold text-slate-700"
            }, relatedLabel), " ", allRelL.slice(0, 6).map((w, wi) => /*#__PURE__*/React.createElement("span", {
              key: wi
            }, wi > 0 && /*#__PURE__*/React.createElement("span", {
              className: "text-slate-600"
            }, ", "), /*#__PURE__*/React.createElement("span", {
              className: "font-medium text-indigo-800"
            }, mv(w)))));
          })())));
        }
        if (validRootsL.length > 0) {
          return /*#__PURE__*/React.createElement("details", {
            key: 'ety-roots-' + entryKey + '-' + lang + '-' + (defaultTransEtyOpen ? 'open' : 'compact'),
            "data-glossary-etymology-read": "true",
            open: defaultTransEtyOpen || undefined,
            onToggle: e => {
              var tr = e.currentTarget.closest('tr');
              if (tr) syncGlossaryRowTabStop(tr, glossaryRowFocusRef.current);
            },
            className: "w-full border-t border-slate-200 pt-3 text-sm",
            dir: isRtlLang(lang) ? 'rtl' : 'ltr'
          }, /*#__PURE__*/React.createElement("summary", {
            "data-glossary-section-label": "true",
            className: "cursor-pointer text-indigo-700 hover:text-indigo-900 select-none text-start"
          }, rootsHeading), /*#__PURE__*/React.createElement("div", {
            className: "mt-1.5 ps-3.5 border-s-2 border-indigo-200 space-y-2",
            dir: "ltr"
          }, /*#__PURE__*/React.createElement("div", {
            className: "flex flex-wrap gap-1.5 justify-start"
          }, validRootsL.map((r, ri) => {
            const _loc = localizeRoot(r);
            const relatedL = _loc.relatedLocalized;
            const _langLoc = _loc.langLocalized;
            const _meaningLoc = _loc.meaningLocalized;
            return /*#__PURE__*/React.createElement("button", {
              key: ri,
              type: "button",
              "data-glossary-root-chip": "true",
              onClick: () => handleUncachedGlossarySpeak(`${r.root}${_meaningLoc ? ', ' + _meaningLoc : ''}${relatedL.length > 0 ? '. ' + relatedLabel + ' ' + relatedL.join(', ') : ''}`, `root-${idx}-${lang}-${ri}`, lang),
              title: `${_langLoc || ''}${relatedL.length > 0 ? (_langLoc ? ' · ' : '') + relatedLabel + ' ' + relatedL.join(', ') : ''}`.trim(),
              className: "inline-flex items-center gap-1.5 rounded-full bg-indigo-50 border border-indigo-200 px-2.5 py-1 text-xs hover:bg-indigo-100 hover:border-indigo-300 transition-colors text-indigo-900",
              "aria-label": `${r.root}${_langLoc ? ' (' + _langLoc + ')' : ''}${_meaningLoc ? ', ' + _meaningLoc : ''}${relatedL.length > 0 ? ', ' + relatedLabel + ' ' + relatedL.join(', ') : ''}`
            }, /*#__PURE__*/React.createElement(Volume2, {
              size: 12,
              className: "shrink-0 text-indigo-700",
              "aria-hidden": "true"
            }), /*#__PURE__*/React.createElement("span", {
              className: "font-bold"
            }, mv(r.root)), _langLoc && /*#__PURE__*/React.createElement("span", {
              className: "text-xs text-indigo-700 uppercase tracking-wide"
            }, _langLoc), _meaningLoc && /*#__PURE__*/React.createElement("span", {
              className: "text-slate-600"
            }, "= ", mv(_meaningLoc)));
          })), /*#__PURE__*/React.createElement("button", {
            type: "button",
            hidden: !canEditGlossary,
            style: {
              display: canEditGlossary ? undefined : 'none'
            },
            onClick: () => handleGenerateTermEtymology(idx, item.term),
            disabled: isGeneratingEtymology[entryKey] || isGeneratingEtymology[idx] || !!glossaryTextDoor?.disabled,
            "aria-busy": !!(isGeneratingEtymology[entryKey] || isGeneratingEtymology[idx]),
            className: "mt-1 text-xs text-indigo-700 hover:text-indigo-900 disabled:opacity-50 disabled:cursor-wait flex items-center gap-1",
            title: glossaryTextDoor?.title || rootsHeading
          }, isGeneratingEtymology[entryKey] || isGeneratingEtymology[idx] ? /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(RefreshCw, {
            size: 10,
            className: "animate-spin motion-reduce:animate-none"
          }), " ", loadingLabel) : /*#__PURE__*/React.createElement(React.Fragment, null, "+ ", showLabel))));
        }
        if (includeEtymology || hasEnglishEty) {
          return /*#__PURE__*/React.createElement("button", {
            type: "button",
            hidden: !canEditGlossary,
            style: {
              display: canEditGlossary ? undefined : 'none'
            },
            onClick: () => handleGenerateTermEtymology(idx, item.term),
            disabled: isGeneratingEtymology[entryKey] || isGeneratingEtymology[idx] || !!glossaryTextDoor?.disabled,
            "aria-busy": !!(isGeneratingEtymology[entryKey] || isGeneratingEtymology[idx]),
            className: "mt-1 text-xs font-semibold text-indigo-700 hover:text-indigo-900 disabled:opacity-50 disabled:cursor-wait flex items-center gap-1 justify-start",
            title: glossaryTextDoor?.title || rootsHeading,
            dir: isRtlLang(lang) ? 'rtl' : 'ltr'
          }, isGeneratingEtymology[entryKey] || isGeneratingEtymology[idx] ? /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(RefreshCw, {
            size: 12,
            className: "animate-spin motion-reduce:animate-none"
          }), " ", loadingLabel) : /*#__PURE__*/React.createElement(React.Fragment, null, "+ ", showLabel));
        }
        return null;
      })()));
    }));
  }), filteredGlossaryData.length === 0 && /*#__PURE__*/React.createElement("tr", {
    role: "row"
  }, /*#__PURE__*/React.createElement("td", {
    role: "cell",
    colSpan: 2 + displayLanguages.length + (isEditingGlossary ? 1 : 0),
    className: "p-10 text-center text-slate-600"
  }, /*#__PURE__*/React.createElement("div", {
    "data-glossary-empty-state": "true",
    className: "flex flex-col items-center gap-3"
  }, /*#__PURE__*/React.createElement("span", {
    className: "text-4xl allo-empty-float select-none",
    "aria-hidden": "true"
  }, "📖"), (Array.isArray(generatedContent?.data) ? generatedContent.data.length : Array.isArray(generatedContent?.data?.terms) ? generatedContent.data.terms.length : 0) === 0 ? /*#__PURE__*/React.createElement("span", {
    className: "text-sm font-medium text-slate-700"
  }, t('glossary.no_terms')) : renderGlossaryEmptyState()))), filteredGlossaryData.length > 0 && glossaryVisibleRows.length === 0 && /*#__PURE__*/React.createElement("tr", {
    role: "row"
  }, /*#__PURE__*/React.createElement("td", {
    role: "cell",
    colSpan: 2 + displayLanguages.length + (isEditingGlossary ? 1 : 0),
    className: "p-8 text-center text-slate-700"
  }, /*#__PURE__*/React.createElement("div", {
    "data-glossary-study-empty": "true",
    className: "flex flex-col items-center gap-2"
  }, /*#__PURE__*/React.createElement("p", {
    className: "text-sm font-medium"
  }, glossaryStudyFilter === 'review' && glossaryStudyGotItCount === filteredGlossaryData.length ? glossaryText('glossary.study_review_all_rated', 'You marked every word familiar. A quiz can help you decide what to revisit.') : glossaryStudyFilter === 'review' ? glossaryText('glossary.study_review_empty', 'No words marked for review yet. Reveal a word and select Review again to focus on it here.') : glossaryStudyFilter === 'got-it' ? glossaryText('glossary.study_got_it_empty', 'No words marked Got it yet. Reveal a word and select Got it as you master each term.') : glossaryText('glossary.study_filter_empty', 'No words in this self-test group yet.')), /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: () => setGlossaryStudyFilter('all'),
    className: "min-h-11 rounded-lg border border-indigo-300 bg-white px-4 py-2 text-xs font-bold text-indigo-800 hover:bg-indigo-50 focus-visible:ring-2 focus-visible:ring-indigo-600"
  }, glossaryText('glossary.show_all_study_words', 'Show all words')))))))), glossaryHasDictionaryEntries && renderGlossaryDictionaryCredit(t, 'rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700', 'font-semibold text-indigo-800 underline underline-offset-2', generatedContent)), renderGlossaryUndoNotice(), zoomedGlossaryImage && zoomedGlossaryImage.item && zoomedGlossaryImage.item.image && (() => {
    var zoomItem = zoomedGlossaryImage.item;
    var zoomIdx = Number.isInteger(zoomedGlossaryImage.idx) ? zoomedGlossaryImage.idx : 0;
    var zoomKey = zoomedGlossaryImage.entryKey;
    var zoomHiddenInStudy = glossaryStudyActive && !glossaryRevealedKeys.has(zoomKey);
    var galleryPos = glossaryIllustratedRows.findIndex(function (r) {
      return getGlossaryEntryKey(r, r._originalIdx) === zoomKey;
    });
    var hasGalleryNav = glossaryIllustratedRows.length > 1 && galleryPos >= 0;
    var stepGallery = function (delta) {
      if (!hasGalleryNav) return;
      var nextIndex = (galleryPos + delta + glossaryIllustratedRows.length) % glossaryIllustratedRows.length;
      var nextRow = glossaryIllustratedRows[nextIndex];
      if (!nextRow) return;
      setZoomedGlossaryImage(function (prev) {
        return {
          item: nextRow,
          idx: nextRow._originalIdx,
          entryKey: getGlossaryEntryKey(nextRow, nextRow._originalIdx),
          opener: prev ? prev.opener : null
        };
      });
    };
    var zoomTermAudioId = 'term-' + zoomIdx;
    var zoomDefAudioId = 'def-' + zoomIdx;
    var zoomExampleText = typeof zoomItem.example === 'string' ? zoomItem.example.trim() : '';
    var zoomOrigin = glossaryWordOrigin(zoomItem, glossaryFieldLanguage(generatedContent, zoomItem, 'definition'));
    var zoomDetailsNode = renderGlossaryDetails(zoomItem, false);
    var zoomRoots = Array.isArray(zoomItem.roots) ? zoomItem.roots.filter(r => r && typeof r.root === 'string' && r.root.trim()) : [];
    return /*#__PURE__*/React.createElement("div", {
      "data-glossary-image-lightbox": "true",
      className: "fixed inset-0 z-[250] flex items-center justify-center bg-slate-900/80 p-4 sm:p-6 backdrop-blur-sm print:hidden",
      onClick: e => {
        if (e.target === e.currentTarget) closeGlossaryImageLightbox();
      }
    }, /*#__PURE__*/React.createElement("div", {
      ref: glossaryImageLightboxRef,
      role: "dialog",
      "aria-modal": "true",
      "aria-labelledby": "glossary-image-lightbox-title",
      tabIndex: -1,
      onKeyDown: e => {
        if (e.key === 'Escape') {
          if (e.defaultPrevented || e.isComposing || e.nativeEvent?.isComposing || e.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey || document.querySelector('[data-allo-reading-settings]')) return;
          try {
            if (e.target && typeof e.target.matches === 'function' && e.target.matches('select:open')) return;
          } catch (_) {}
          e.preventDefault();
          e.stopPropagation();
          closeGlossaryImageLightbox();
          return;
        }
        if (hasGalleryNav && !e.altKey && !e.ctrlKey && !e.metaKey && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
          e.preventDefault();
          var rtl = false;
          try {
            rtl = window.getComputedStyle(glossaryImageLightboxRef.current).direction === 'rtl';
          } catch (_) {}
          stepGallery(e.key === 'ArrowRight' === !rtl ? 1 : -1);
          return;
        }
        containModalFocus(e, glossaryImageLightboxRef.current, closeGlossaryImageLightbox);
      },
      className: "relative flex max-h-[90vh] w-full max-w-2xl flex-col gap-4 overflow-auto rounded-2xl border border-slate-300 bg-white allo-popover-solid p-5 sm:p-6 shadow-2xl"
    }, /*#__PURE__*/React.createElement("div", {
      className: "flex items-start justify-between gap-3"
    }, /*#__PURE__*/React.createElement("div", {
      className: "min-w-0 space-y-1"
    }, /*#__PURE__*/React.createElement("h3", _extends({
      id: "glossary-image-lightbox-title"
    }, glossaryLanguageAttrs(glossaryFieldLanguage(generatedContent, zoomItem, 'term')), {
      className: "text-2xl font-bold text-slate-900 tracking-tight break-words"
    }), zoomItem.emoji ? /*#__PURE__*/React.createElement("span", {
      "aria-hidden": "true",
      className: "me-1.5"
    }, zoomItem.emoji) : null, mv(zoomItem.term)), zoomDetailsNode), /*#__PURE__*/React.createElement("div", {
      className: "flex shrink-0 items-center gap-1.5"
    }, /*#__PURE__*/React.createElement("button", {
      type: "button",
      "data-glossary-lightbox-speak": true,
      onClick: () => handleGlossarySpeak(zoomItem, 'term', zoomItem.term, zoomTermAudioId, glossaryFieldLanguage(generatedContent, zoomItem, 'term')),
      disabled: isGeneratingAudio && playingContentId !== zoomTermAudioId,
      "aria-label": glossaryAudioActionLabel(zoomTermAudioId, 'term', zoomItem.term),
      title: glossaryAudioActionLabel(zoomTermAudioId, 'term', zoomItem.term),
      className: `min-h-11 min-w-11 inline-flex items-center justify-center rounded-full transition-colors focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 ${playingContentId === zoomTermAudioId ? 'bg-red-50 text-red-700' : 'bg-slate-100 text-slate-700 hover:bg-indigo-100 hover:text-indigo-800'}`
    }, playingContentId === zoomTermAudioId && isGeneratingAudio ? /*#__PURE__*/React.createElement(RefreshCw, {
      size: 16,
      className: "animate-spin motion-reduce:animate-none",
      "aria-hidden": "true"
    }) : playingContentId === zoomTermAudioId ? /*#__PURE__*/React.createElement(StopCircle, {
      size: 16,
      "aria-hidden": "true"
    }) : /*#__PURE__*/React.createElement(Volume2, {
      size: 16,
      "aria-hidden": "true"
    })), /*#__PURE__*/React.createElement("button", {
      ref: glossaryImageLightboxCloseRef,
      type: "button",
      "data-glossary-lightbox-close": "true",
      onClick: closeGlossaryImageLightbox,
      "aria-label": t('common.close'),
      className: "min-h-11 min-w-11 inline-flex items-center justify-center rounded-full bg-slate-100 text-slate-700 hover:bg-slate-200 focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2"
    }, /*#__PURE__*/React.createElement(X, {
      size: 18,
      "aria-hidden": "true"
    })))), /*#__PURE__*/React.createElement("div", {
      "data-glossary-lightbox-frame": "true",
      className: "flex items-center justify-center rounded-xl border border-slate-200 bg-slate-50 p-3"
    }, /*#__PURE__*/React.createElement("img", {
      src: zoomItem.image,
      alt: getGlossaryImageAlt(zoomItem),
      className: "max-h-[55vh] max-w-full w-auto h-auto rounded-lg object-contain bg-white"
    })), !zoomHiddenInStudy && /*#__PURE__*/React.createElement("div", {
      className: "space-y-3"
    }, zoomItem.def && /*#__PURE__*/React.createElement("div", {
      className: "flex items-start justify-between gap-2"
    }, /*#__PURE__*/React.createElement("p", _extends({
      "data-glossary-lightbox-definition": true
    }, glossaryLanguageAttrs(glossaryFieldLanguage(generatedContent, zoomItem, 'definition')), {
      className: "min-w-0 flex-1 text-base sm:text-lg leading-relaxed text-slate-800 whitespace-pre-wrap text-start"
    }), bt(mv(zoomItem.def))), /*#__PURE__*/React.createElement("button", {
      type: "button",
      "data-glossary-lightbox-speak-def": true,
      onClick: () => handleGlossarySpeak(zoomItem, 'definition', zoomItem.def, zoomDefAudioId, glossaryFieldLanguage(generatedContent, zoomItem, 'definition')),
      disabled: isGeneratingAudio && playingContentId !== zoomDefAudioId,
      "aria-label": glossaryAudioActionLabel(zoomDefAudioId, 'definition', zoomItem.term),
      title: glossaryAudioActionLabel(zoomDefAudioId, 'definition', zoomItem.term),
      className: `min-h-11 min-w-11 shrink-0 inline-flex items-center justify-center rounded-full transition-colors ${playingContentId === zoomDefAudioId ? 'bg-red-50 text-red-700' : 'text-slate-600 hover:bg-indigo-50 hover:text-indigo-700'}`
    }, playingContentId === zoomDefAudioId && isGeneratingAudio ? /*#__PURE__*/React.createElement(RefreshCw, {
      size: 14,
      className: "animate-spin motion-reduce:animate-none",
      "aria-hidden": "true"
    }) : playingContentId === zoomDefAudioId ? /*#__PURE__*/React.createElement(StopCircle, {
      size: 14,
      "aria-hidden": "true"
    }) : /*#__PURE__*/React.createElement(Volume2, {
      size: 14,
      "aria-hidden": "true"
    }))), zoomExampleText && /*#__PURE__*/React.createElement("div", _extends({
      "data-glossary-lightbox-example": true
    }, glossaryLanguageAttrs(glossaryFieldLanguage(generatedContent, zoomItem, 'definition')), {
      className: "border-t border-slate-200 pt-2.5 text-sm sm:text-base leading-relaxed text-slate-700 text-start"
    }), /*#__PURE__*/React.createElement("span", {
      className: "block mb-1 text-[0.6875rem] font-bold uppercase tracking-wider text-indigo-700"
    }, String(glossaryText('glossary.example_sentence_label', 'Example sentence:') || '').replace(/[:：]\s*$/, '')), /*#__PURE__*/React.createElement("p", null, bt(mv(zoomExampleText)))), zoomOrigin.text && /*#__PURE__*/React.createElement("div", {
      "data-glossary-lightbox-etymology": "true",
      className: "border-t border-slate-200 pt-2.5 space-y-2 text-start"
    }, /*#__PURE__*/React.createElement("span", {
      "data-glossary-lightbox-lang": "true",
      className: "block text-[0.6875rem] font-bold uppercase tracking-wider text-indigo-700"
    }, t('glossary.etymology_label') || 'Word roots'), /*#__PURE__*/React.createElement("div", {
      className: "flex items-start justify-between gap-2"
    }, /*#__PURE__*/React.createElement("p", _extends({}, glossaryLanguageAttrs(zoomOrigin.language), {
      className: "min-w-0 flex-1 text-sm leading-relaxed text-slate-700"
    }), bt(mv(zoomOrigin.text))), /*#__PURE__*/React.createElement("button", {
      type: "button",
      onClick: () => handleUncachedGlossarySpeak(zoomOrigin.text, `etym-${zoomIdx}`, zoomOrigin.language),
      disabled: isGeneratingAudio && playingContentId !== `etym-${zoomIdx}`,
      "aria-label": (t('glossary.etymology_label') || 'Word roots') + ': ' + zoomItem.term,
      className: `min-h-11 min-w-11 -mt-1.5 shrink-0 inline-flex items-center justify-center rounded-full transition-colors ${playingContentId === `etym-${zoomIdx}` ? 'bg-red-50 text-red-700' : 'text-slate-600 hover:bg-indigo-50 hover:text-indigo-700'}`
    }, /*#__PURE__*/React.createElement(Volume2, {
      size: 14,
      "aria-hidden": "true"
    }))), zoomRoots.length > 0 && /*#__PURE__*/React.createElement("div", {
      className: "flex flex-wrap gap-1.5"
    }, zoomRoots.map((r, ri) => /*#__PURE__*/React.createElement("span", {
      key: ri,
      className: "inline-flex items-center gap-1 rounded-full bg-indigo-50 border border-indigo-200 px-2.5 py-0.5 text-xs text-indigo-900"
    }, /*#__PURE__*/React.createElement("span", {
      className: "font-bold"
    }, mv(r.root)), r.lang && /*#__PURE__*/React.createElement("span", {
      className: "text-[0.6875rem] uppercase tracking-wide text-indigo-700"
    }, r.lang), r.meaning && /*#__PURE__*/React.createElement("span", {
      className: "text-slate-600"
    }, "= ", mv(r.meaning)))))), displayLanguages.filter(l => glossaryTranslationText(zoomItem.translations?.[l])).map(lang => {
      var tText = glossaryTranslationText(zoomItem.translations?.[lang]);
      var tTranslit = showTransliteration ? glossaryTranslationTransliteration(zoomItem.translations?.[lang]) : '';
      var tAudioId = 'trans-' + zoomIdx + '-' + lang;
      return /*#__PURE__*/React.createElement("div", {
        key: lang,
        "data-glossary-lightbox-translation": lang,
        className: "border-t border-slate-200 pt-2.5 flex items-start justify-between gap-2"
      }, /*#__PURE__*/React.createElement("div", {
        className: "min-w-0 flex-1 space-y-0.5 text-start"
      }, /*#__PURE__*/React.createElement("span", {
        "data-glossary-lightbox-lang": "true",
        className: "block text-[0.6875rem] font-bold uppercase tracking-wider text-indigo-700"
      }, glossaryLanguageLabel(lang)), /*#__PURE__*/React.createElement("p", _extends({}, glossaryLanguageAttrs(lang), {
        className: "text-base leading-relaxed text-slate-800 whitespace-pre-wrap text-start"
      }), renderGlossaryFormattedTranslation(mv(tText), lang, bt)), tTranslit && /*#__PURE__*/React.createElement("p", {
        "data-glossary-lightbox-transliteration": lang,
        dir: "ltr",
        lang: "en",
        className: 'text-xs italic font-medium text-indigo-800 ' + (glossaryLanguageInfo(lang).dir === 'rtl' ? 'text-right' : 'text-start')
      }, tTranslit)), /*#__PURE__*/React.createElement("button", {
        type: "button",
        onClick: () => handleGlossarySpeak(zoomItem, 'translation', tText, tAudioId, lang),
        disabled: isGeneratingAudio && playingContentId !== tAudioId,
        "aria-busy": playingContentId === tAudioId && !!isGeneratingAudio,
        "aria-label": glossaryAudioActionLabel(tAudioId, 'translation', zoomItem.term, lang),
        className: `min-h-11 min-w-11 shrink-0 inline-flex items-center justify-center rounded-full transition-colors ${playingContentId === tAudioId ? 'bg-red-50 text-red-700' : 'text-slate-600 hover:bg-indigo-50 hover:text-indigo-700'}`
      }, playingContentId === tAudioId && isGeneratingAudio ? /*#__PURE__*/React.createElement(RefreshCw, {
        size: 14,
        className: "animate-spin motion-reduce:animate-none",
        "aria-hidden": "true"
      }) : playingContentId === tAudioId ? /*#__PURE__*/React.createElement(StopCircle, {
        size: 14,
        "aria-hidden": "true"
      }) : /*#__PURE__*/React.createElement(Volume2, {
        size: 14,
        "aria-hidden": "true"
      })));
    })), hasGalleryNav && /*#__PURE__*/React.createElement("div", {
      "data-glossary-lightbox-nav": true,
      className: "flex items-center justify-between gap-2 border-t border-slate-200 pt-3"
    }, /*#__PURE__*/React.createElement("button", {
      type: "button",
      "data-glossary-lightbox-prev": true,
      onClick: () => stepGallery(-1),
      className: "min-h-11 inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 focus-visible:ring-2 focus-visible:ring-indigo-600"
    }, /*#__PURE__*/React.createElement("span", {
      "aria-hidden": "true"
    }, "←"), /*#__PURE__*/React.createElement("span", null, glossaryText('common.previous', 'Previous'))), /*#__PURE__*/React.createElement("span", {
      "data-glossary-lightbox-counter": true,
      className: "text-xs font-bold tabular-nums text-slate-600"
    }, galleryPos + 1 + ' / ' + glossaryIllustratedRows.length), /*#__PURE__*/React.createElement("button", {
      type: "button",
      "data-glossary-lightbox-next": true,
      onClick: () => stepGallery(1),
      className: "min-h-11 inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 focus-visible:ring-2 focus-visible:ring-indigo-600"
    }, /*#__PURE__*/React.createElement("span", null, glossaryText('common.next', 'Next')), /*#__PURE__*/React.createElement("span", {
      "aria-hidden": "true"
    }, "→")))));
  })(),
  // ── Phonics popup (sibling) ──
  // Mirrors the simplified-view popup at view_simplified_module.js:784–865.
  // Renders only when the host has set phonicsData (via handlePhonicsClick),
  // and only when the active view is glossary so it doesn't double-render
  // alongside the simplified-view copy if both views were ever to coexist.
  phonicsData && activeView === 'glossary' && (() => {
    var glossaryRows = Array.isArray(generatedContent?.data) ? generatedContent.data : [];
    var phonicsItem = glossaryRows.find(function (row, i) {
      return row && phonicsEntryRef.current && getGlossaryEntryKey(row, i) === phonicsEntryRef.current;
    }) || glossaryRows.find(function (row) {
      return row && String(row.term || '').trim().toLowerCase() === String(phonicsData.word || '').trim().toLowerCase();
    }) || null;
    var customSyl = glossaryCustomSyllables(phonicsItem);
    var customPhonetic = phonicsItem && typeof phonicsItem.phoneticSpelling === 'string' ? phonicsItem.phoneticSpelling.trim() : '';
    var customIpa = phonicsItem && typeof phonicsItem.ipa === 'string' ? phonicsItem.ipa.trim() : '';
    var hasCustomPhonics = !!(customSyl || customPhonetic || customIpa);
    var mergedPhonics = phonicsData.data || hasCustomPhonics ? {
      phoneticSpelling: customPhonetic || phonicsData.data && phonicsData.data.phoneticSpelling || '',
      ipa: customIpa || phonicsData.data && phonicsData.data.ipa || '',
      syllables: customSyl && customSyl.parts || phonicsData.data && phonicsData.data.syllables || (Array.isArray(phonicsData.localSyllables) ? phonicsData.localSyllables : []),
      stressedSyllable: customSyl ? customSyl.stress : phonicsItem && Number.isInteger(phonicsItem.stressedSyllable) ? phonicsItem.stressedSyllable : -1
    } : null;
    return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
      "aria-hidden": "true",
      className: "fixed inset-0 z-[250]",
      onClick: closePhonics
    }), /*#__PURE__*/React.createElement("div", {
      ref: phonicsDialogRef,
      "data-glossary-phonics-popup": "true",
      role: "dialog",
      "aria-modal": "true",
      "aria-labelledby": "glossary-phonics-popup-title",
      tabIndex: -1,
      onKeyDown: e => containModalFocus(e, phonicsDialogRef.current, closePhonics),
      className: "fixed z-[260] bg-white allo-popover-solid p-5 rounded-xl shadow-2xl border-2 border-emerald-200 w-80 animate-in zoom-in-95 duration-200 motion-reduce:animate-none motion-reduce:transition-none",
      style: glossaryPopupStyle(phonicsData, 20)
    }, /*#__PURE__*/React.createElement("div", {
      className: "flex justify-between items-start gap-2 mb-3"
    }, /*#__PURE__*/React.createElement("h5", {
      id: "glossary-phonics-popup-title",
      className: "min-w-0 break-words font-black text-emerald-900 text-2xl capitalize tracking-tight"
    }, phonicsData.word), /*#__PURE__*/React.createElement("button", {
      ref: phonicsCloseRef,
      type: "button",
      "data-phonics-close": "true",
      onClick: closePhonics,
      className: "min-h-11 min-w-11 shrink-0 inline-flex items-center justify-center text-slate-600 hover:text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-full p-1",
      "aria-label": t('common.close')
    }, /*#__PURE__*/React.createElement(X, {
      size: 14,
      "aria-hidden": "true"
    }))), phonicsData.isLoading && !hasCustomPhonics ? /*#__PURE__*/React.createElement("div", {
      className: "flex flex-col items-center justify-center py-6 gap-2 text-emerald-700"
    }, /*#__PURE__*/React.createElement(RefreshCw, {
      size: 24,
      className: "animate-spin motion-reduce:animate-none",
      "aria-hidden": "true"
    }), /*#__PURE__*/React.createElement("span", {
      className: "text-xs font-bold uppercase tracking-wider"
    }, t('glossary.popups.analyzing'))) : mergedPhonics ? /*#__PURE__*/React.createElement("div", {
      className: "space-y-4"
    }, mergedPhonics.phoneticSpelling && /*#__PURE__*/React.createElement("div", {
      "data-phonics-panel": "true",
      className: "flex items-center justify-between gap-2 bg-emerald-50 p-3 rounded-lg border border-emerald-100"
    }, /*#__PURE__*/React.createElement("div", {
      className: "min-w-0"
    }, /*#__PURE__*/React.createElement("div", {
      "data-phonics-label": "true",
      className: "text-xs font-bold text-emerald-700 uppercase tracking-wider mb-1"
    }, t('glossary.phonetic_spelling')), /*#__PURE__*/React.createElement("div", {
      className: "text-lg font-serif italic text-slate-800 break-words"
    }, "/", mergedPhonics.phoneticSpelling.replace(/^\/+|\/+$/g, ''), "/")), /*#__PURE__*/React.createElement("button", {
      type: "button",
      "data-phonics-replay": "true",
      "aria-label": t('glossary.popups.replay') || t('common.volume'),
      onClick: function () {
        if (phonicsData.audioUrl && !(typeof window !== 'undefined' && (typeof window.__alloIsGlobalMuted === 'function' ? !!window.__alloIsGlobalMuted() : !!window.__alloGlobalMute || !!window._alloGlobalMute || !!window.__alloGlobalMuted))) {
          var audio = new Audio(phonicsData.audioUrl);
          audio.playbackRate = voiceSpeed || 1;
          audio.play().catch(function () {});
        }
      },
      className: "min-h-11 min-w-11 shrink-0 inline-flex items-center justify-center bg-emerald-700 hover:bg-emerald-800 text-white p-2 rounded-full shadow-md transition-transform hover:scale-110 active:scale-95",
      title: t('glossary.popups.replay')
    }, /*#__PURE__*/React.createElement(Volume2, {
      size: 20,
      className: "fill-current"
    }))), renderPhonicsDictRow(phonicsData, t, playGlossaryDictionaryAudio), /*#__PURE__*/React.createElement("div", {
      className: "grid grid-cols-1 sm:grid-cols-2 gap-2"
    }, mergedPhonics.ipa && /*#__PURE__*/React.createElement("div", {
      "data-phonics-panel": "true",
      className: "bg-slate-50 p-2.5 rounded border border-slate-100"
    }, /*#__PURE__*/React.createElement("div", {
      "data-phonics-label": "true",
      className: "text-xs font-bold text-slate-600 uppercase tracking-wider mb-1"
    }, t('glossary.popups.ipa')), /*#__PURE__*/React.createElement("div", {
      className: "font-mono text-sm text-slate-700 break-words"
    }, mergedPhonics.ipa)), (mergedPhonics.syllables || []).length > 0 && /*#__PURE__*/React.createElement("div", {
      "data-phonics-panel": "true",
      className: "bg-slate-50 p-2.5 rounded border border-slate-100"
    }, /*#__PURE__*/React.createElement("div", {
      "data-phonics-label": "true",
      className: "text-xs font-bold text-slate-600 uppercase tracking-wider mb-1"
    }, t('glossary.popups.syllables')), /*#__PURE__*/React.createElement("div", {
      className: "flex flex-wrap items-center gap-0.5"
    }, mergedPhonics.syllables.map(function (syl, i) {
      var isStressed = mergedPhonics.stressedSyllable === i;
      return /*#__PURE__*/React.createElement(React.Fragment, {
        key: i
      }, i > 0 && /*#__PURE__*/React.createElement("span", {
        "data-phonics-dot": "true",
        className: "text-emerald-700 font-bold px-0.5",
        "aria-hidden": "true"
      }, "•"), /*#__PURE__*/React.createElement("span", {
        "data-phonics-syllable": "true",
        "data-phonics-stressed": isStressed ? 'true' : undefined,
        className: isStressed ? 'bg-emerald-100 px-1.5 rounded border-2 border-emerald-600 text-sm font-black text-emerald-950 shadow-sm' : 'bg-white px-1.5 rounded border border-slate-400 text-sm font-bold text-slate-700 shadow-sm'
      }, glossaryAiText(syl)));
    }))))) : (() => {
      // Say WHY there is no AI help (turned off for the class, or the check
      // failed), keep the dictionary recording and IPA, and offer a retry
      // when one can work. It used to say only "Could not analyze word."
      var availability = typeof phonicsData.getAiAvailability === 'function' ? phonicsData.getAiAvailability() : null;
      var aiOff = window.__alloStudentAiDisabled === true || availability === 'disabled' || availability == null && phonicsData.aiStatus === 'disabled';
      var canRetry = !aiOff && availability !== 'unavailable' && typeof phonicsData.retry === 'function';
      return /*#__PURE__*/React.createElement("div", {
        className: "space-y-2 py-2",
        "data-phonics-status": aiOff ? 'ai-disabled' : 'error'
      }, /*#__PURE__*/React.createElement("p", {
        role: "status",
        className: "text-center text-slate-700 text-xs font-bold"
      }, aiOff ? glossaryText('glossary.popups.ai_disabled', 'AI pronunciation help is turned off for this class.') : phonicsData.aiErrorReason === 'timeout' ? glossaryText('glossary.popups.timeout', 'The pronunciation check took too long.') : t('glossary.popups.failed')), Array.isArray(phonicsData.localSyllables) && phonicsData.localSyllables.length > 0 && /*#__PURE__*/React.createElement("div", {
        "data-phonics-panel": "true",
        className: "bg-slate-50 p-2.5 rounded border border-slate-100",
        "data-phonics-local-syllables": "1"
      }, /*#__PURE__*/React.createElement("div", {
        "data-phonics-label": "true",
        className: "text-xs font-bold text-slate-600 uppercase tracking-wider mb-1"
      }, t('glossary.popups.syllables')), /*#__PURE__*/React.createElement("div", {
        className: "flex flex-wrap items-center gap-0.5"
      }, phonicsData.localSyllables.map(function (syl, i) {
        return /*#__PURE__*/React.createElement(React.Fragment, {
          key: i
        }, i > 0 && /*#__PURE__*/React.createElement("span", {
          "data-phonics-dot": "true",
          className: "text-emerald-700 font-bold px-0.5",
          "aria-hidden": "true"
        }, "•"), /*#__PURE__*/React.createElement("span", {
          "data-phonics-syllable": "true",
          className: "bg-white px-1.5 rounded border border-slate-400 text-sm font-bold text-slate-700 shadow-sm"
        }, glossaryAiText(syl)));
      }))), renderPhonicsDictRow(phonicsData, t, playGlossaryDictionaryAudio), canRetry && /*#__PURE__*/React.createElement("button", {
        type: "button",
        "data-phonics-retry": "true",
        onClick: function () {
          phonicsData.retry();
        },
        className: "mx-auto flex min-h-11 items-center justify-center rounded-lg border border-emerald-300 bg-white px-3 py-2 text-xs font-bold text-emerald-800 hover:bg-emerald-50"
      }, glossaryText('glossary.popups.retry', 'Try again')));
    })()));
  })()));
}
GlossaryView.translationFingerprint = glossaryTranslationFingerprint;
GlossaryView.selectFlashcardOptions = selectGlossaryFlashcardOptions;
GlossaryView.vocabChecks = Object.freeze({
  closeMeaning: glossaryCloseMeaning,
  hasWord: glossaryHasWord,
  articleOnset: glossaryArticleOnset,
  blankArticle: glossaryBlankArticle,
  balancedDistractors: glossaryBalancedDistractors,
  selectFlashcardOptions: selectGlossaryFlashcardOptions
});
GlossaryView.helpers = Object.freeze({
  glossaryAuditTerms: glossaryAuditTerms,
  glossaryBuildStudySheetHtml: glossaryBuildStudySheetHtml,
  glossaryTranslationTransliteration: glossaryTranslationTransliteration,
  glossaryLanguageUsesNonLatinScript: glossaryLanguageUsesNonLatinScript,
  glossaryUpdateTranslationWithText: glossaryUpdateTranslationWithText,
  glossaryUpdateTranslationTransliteration: glossaryUpdateTranslationTransliteration,
  glossaryHasVowelMarks: glossaryHasVowelMarks,
  glossaryStripVowelMarks: glossaryStripVowelMarks,
  glossaryItemHasVowelMarks: glossaryItemHasVowelMarks
});

  window.AlloModules = window.AlloModules || {};
  window.AlloModules.GlossaryView = GlossaryView;
  window.AlloModules.ViewGlossaryModule = true;
})();
