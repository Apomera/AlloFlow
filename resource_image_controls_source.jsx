// Shared authoring controls address the fields consumed by views/exporters.
function _ensureResourceImageControlsA11yCss() {
  if (typeof document === 'undefined' || !document.head) return;
  if (document.getElementById('allo-resource-image-controls-a11y-css')) return;
  try {
    const s = document.createElement('style');
    s.id = 'allo-resource-image-controls-a11y-css';
    const SCOPES = ['[data-resource-images]', '[data-resource-image-input]'];
    const RT_LIGHT = 'html[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) body';
    const DARK_P = ['html.dark body', 'html.theme-dark body', 'html[data-reading-theme="dark"] body', 'html body.dark', 'html body.theme-dark', 'html body[data-reading-theme="dark"]', 'html body .dark', 'html body .theme-dark', 'html body [data-reading-theme="dark"]'];
    const HC_P = ['html.theme-contrast body', 'html[data-reading-theme="highContrast"] body', 'html body.theme-contrast', 'html body[data-reading-theme="highContrast"]', 'html body .theme-contrast', 'html body [data-reading-theme="highContrast"]'];
    const on = (prefixes, suffix) => prefixes.map(p => SCOPES.map(sc => `${p} ${sc}:not(:where(.allo-rt-light *))${suffix}`).join(', ')).join(', ');
    const selfOn = (prefixes, sel) => prefixes.map(p => `${p} ${sel}:not(:where(.allo-rt-light *))`).join(', ');
    s.textContent = `
${SCOPES.map(sc => `${sc} button, ${sc} textarea, ${sc} input`).join(', ')} { touch-action: manipulation; }
${SCOPES.map(sc => `${sc} button:focus-visible, ${sc} textarea:focus-visible, ${sc} input:focus-visible`).join(', ')} { outline: 3px solid #2563eb !important; outline-offset: 2px !important; }
@media (prefers-reduced-motion: reduce) {
  ${SCOPES.map(sc => `${sc}, ${sc} *`).join(', ')} { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; transition-duration: 0.01ms !important; }
}
@media (forced-colors: active) {
  [data-resource-images], [data-resource-image-input] { background: Canvas !important; color: CanvasText !important; border: 2px solid CanvasText !important; }
  ${SCOPES.map(sc => `${sc} button, ${sc} textarea, ${sc} input`).join(', ')} { background: ButtonFace !important; color: ButtonText !important; border: 2px solid ButtonText !important; }
  ${SCOPES.map(sc => `${sc} :focus-visible`).join(', ')} { outline: 3px solid Highlight !important; outline-offset: 2px !important; }
}
@media print {
  [data-resource-images], [data-resource-image-input] { display: none !important; }
}
@media screen {
  ${RT_LIGHT} [data-resource-images] { background-color: var(--allo-rt-surface, #faf5eb) !important; color: var(--allo-rt-fg, #1f2937) !important; border-color: var(--allo-rt-border, #cbd5e1) !important; }
  ${RT_LIGHT} [data-resource-image-input] { background-color: var(--allo-rt-surface-raised, #fffdf8) !important; color: var(--allo-rt-fg, #1f2937) !important; border-color: var(--allo-rt-border, #cbd5e1) !important; }
  ${RT_LIGHT} [data-resource-images] button,
  ${RT_LIGHT} [data-resource-image-input] button,
  ${RT_LIGHT} [data-resource-image-input] textarea,
  ${RT_LIGHT} [data-resource-image-input] input { background-color: var(--allo-rt-control, var(--allo-rt-surface-raised, #fffdf8)) !important; color: var(--allo-rt-fg, #1f2937) !important; border-color: var(--allo-rt-border, #94a3b8) !important; }
  ${RT_LIGHT} [data-resource-images] h4,
  ${RT_LIGHT} [data-resource-images] label,
  ${RT_LIGHT} [data-resource-images] p,
  ${RT_LIGHT} [data-resource-images] .text-slate-600,
  ${RT_LIGHT} [data-resource-images] .text-slate-700,
  ${RT_LIGHT} [data-resource-image-input] .text-slate-600,
  ${RT_LIGHT} [data-resource-image-input] .text-slate-700 { color: var(--allo-rt-fg, #1f2937) !important; }

  ${selfOn(DARK_P, '[data-resource-images]')} { background-color: #0f172a !important; color: #f1f5f9 !important; border-color: #475569 !important; }
  ${selfOn(DARK_P, '[data-resource-image-input]')} { background-color: #1e293b !important; color: #f1f5f9 !important; border-color: #475569 !important; }
  ${on(DARK_P, ' button')} { background-color: #1e293b !important; color: #f8fafc !important; border-color: #64748b !important; }
  ${on(DARK_P, ' button[aria-expanded="true"]')} { background-color: #312e81 !important; color: #e0e7ff !important; border-color: #818cf8 !important; }
  ${on(DARK_P, ' button:hover:not(:disabled)')} { background-color: #334155 !important; }
  ${on(DARK_P, ' textarea')}, ${on(DARK_P, ' input')} { background-color: #0f172a !important; color: #f8fafc !important; border-color: #64748b !important; }
  ${on(DARK_P, ' h4')}, ${on(DARK_P, ' label')}, ${on(DARK_P, ' p')} { color: #f1f5f9 !important; }
  ${on(DARK_P, ' .text-slate-600')}, ${on(DARK_P, ' .text-slate-700')} { color: #cbd5e1 !important; }
  ${on(DARK_P, ' [role="alert"]')}, ${on(DARK_P, ' .text-red-700')} { color: #fca5a5 !important; }

  ${selfOn(HC_P, '[data-resource-images]')},
  ${selfOn(HC_P, '[data-resource-image-input]')} { background-color: #000000 !important; color: #ffffff !important; border: 2px solid #ffff00 !important; }
  ${on(HC_P, ' button')} { background-color: #000000 !important; color: #ffffff !important; border: 2px solid #ffffff !important; }
  ${on(HC_P, ' button[aria-expanded="true"]')} { background-color: #000000 !important; color: #ffff00 !important; border: 2px solid #ffff00 !important; box-shadow: inset 0 0 0 2px #ffff00 !important; }
  ${on(HC_P, ' button[aria-expanded="true"] span')} { color: #ffff00 !important; }
  ${on(HC_P, ' textarea')}, ${on(HC_P, ' input')} { background-color: #000000 !important; color: #ffffff !important; border: 2px solid #ffff00 !important; }
  ${on(HC_P, ' h4')}, ${on(HC_P, ' label')}, ${on(HC_P, ' p')}, ${on(HC_P, ' span')} { color: #ffffff !important; }
  ${on(HC_P, ' [role="alert"]')}, ${on(HC_P, ' .text-red-700')} { color: #ffff00 !important; }
  ${on(HC_P, ' :focus-visible')} { outline: 3px solid #ffff00 !important; outline-offset: 2px !important; }
}`;
    document.head.appendChild(s);
  } catch (_) {}
}
_ensureResourceImageControlsA11yCss();

const RESOURCE_IMAGE_FIELDS = new Set(['image', 'imageUrl', 'iconUrl', 'visualImage', 'avatarUrl', 'portrait', 'sceneImage', 'leftImageUrl', 'rightImageUrl', 'coverImage', 'backgroundImage', 'referenceImage', 'imageSrc']);
function _riT(tProp, key, fallback, params) {
  const fn = typeof tProp === 'function' ? tProp : (typeof window !== 'undefined' && typeof window.__alloT === 'function' ? window.__alloT : null);
  let out = null;
  if (fn) {
    try {
      const val = params ? fn(key, params) : fn(key);
      if (typeof val === 'string' && val && val !== key) out = val;
    } catch (_) {}
  }
  if (!out) out = fallback;
  if (params && typeof out === 'string') {
    Object.keys(params).forEach(k => { out = out.split('{' + k + '}').join(String(params[k])); });
  }
  return out;
}
const _riGet = (value, path) => path.reduce((node, key) => node == null ? undefined : node[key], value);
function _riSet(value, path, next) {
  if (!path.length) return next;
  const [key, ...rest] = path;
  if (['__proto__', 'constructor', 'prototype'].includes(String(key))) return value;
  const copy = Array.isArray(value) ? value.slice() : (value == null && typeof key === 'number' ? [] : { ...(value || {}) });
  copy[key] = _riSet(copy[key], rest, next);
  return copy;
}
const _riLabel = node => String(node?.term || node?.word || node?.label || node?.title || node?.name || node?.event || node?.question || node?.caption || (typeof node?.content === 'string' ? node.content : '') || '').slice(0, 140);
const _riIdentity = node => String(node?.entryId || node?.glossaryEntryId || node?.id || node?.term || node?.word || node?.name || node?.event || node?.question || node?.label || '');
function _riImageStamp(image) { let hash = 2166136261; for (let i = 0; i < image.length; i++) hash = Math.imul(hash ^ image.charCodeAt(i), 16777619); return image.length + ':' + (hash >>> 0); }
function resourceImageSlots(resource, t) {
  if (!resource || typeof resource !== 'object') return [];
  const slots = [], seen = new Set();
  const tr = (key, fallback, params) => _riT(t, key, fallback, params);
  const htmlSlots = (html, path) => {
    if (!/<(?:img|figure)\b/i.test(html) || typeof DOMParser === 'undefined') return;
    const doc = new DOMParser().parseFromString(html, 'text/html');
    const nodes = [...doc.querySelectorAll('img, figure[data-img-placeholder]')].filter(node => node.tagName === 'IMG' || !node.querySelector('img'));
    nodes.forEach((node, htmlIndex) => {
      const key = JSON.stringify(path) + ':html:' + htmlIndex;
      const ownerId = node.id || node.parentElement?.id || 'html-' + htmlIndex + ':' + _riImageStamp((node.parentElement?.textContent || '').slice(0, 500));
      slots.push({ key, path, field: 'html', htmlIndex, htmlSource: html, ownerId, value: node.getAttribute('src') || '', alt: node.getAttribute('alt') || node.getAttribute('data-allo-alt') || '', label: node.getAttribute('alt') || node.getAttribute('data-allo-alt') || tr('resource_images.slot_document_image', 'Document image {n}', { n: htmlIndex + 1 }) });
    });
  };
  const add = (path, label, altKey) => {
    const key = JSON.stringify(path);
    if (seen.has(key)) return;
    const value = _riGet(resource, path), owner = _riGet(resource, path.slice(0, -1));
    if (value != null && typeof value !== 'string') return;
    seen.add(key);
    const field = path[path.length - 1];
    const altField = altKey || (field === 'iconUrl' ? 'iconAlt' : field === 'visualImage' ? 'visualAlt' : ['glossary', 'word-sounds', 'concept-sort'].includes(resource.type) ? 'imageAlt' : resource.type === 'timeline' || path.includes('panels') ? 'alt' : ('alt' in (owner || {}) ? 'alt' : 'altText'));
    const ownerId = path.map((_, index) => index ? _riIdentity(_riGet(resource, path.slice(0, index))) : '').filter(Boolean).join('|');
    slots.push({ key, path, field, ownerId, label: label || _riLabel(owner) || tr('resource_images.slot_image', 'Image {n}', { n: slots.length + 1 }),
      value: value || '', alt: String(owner?.[altField] || ''), altField });
  };
  const entries = (array, path, field, labelKey, labelFallback) => (Array.isArray(array) ? array : []).forEach((entry, i) => {
    if (entry && typeof entry === 'object') add([...path, i, field], _riLabel(entry) || tr(labelKey, labelFallback + ' {n}', { n: i + 1 }));
  });
  const data = resource.data;
  if (['glossary', 'word-sounds'].includes(resource.type)) entries(data, ['data'], 'image', 'resource_images.slot_word', 'Word');
  if (resource.type === 'word-sounds' && (!Array.isArray(data) || !data.length)) entries(resource.wsPreloadedWords, ['wsPreloadedWords'], 'image', 'resource_images.slot_word', 'Word');
  if (['timeline', 'concept-sort'].includes(resource.type)) entries(data?.items, ['data', 'items'], 'image', 'resource_images.slot_item', 'Item');
  if (resource.type === 'anchor-chart') entries(data?.sections, ['data', 'sections'], 'iconUrl', 'resource_images.slot_section', 'Section');
  if (resource.type === 'memory-aid') entries(data?.cards, ['data', 'cards'], 'visualImage', 'resource_images.slot_memory_aid', 'Memory aid');
  if (resource.type === 'applied-challenge') add(['data', 'visual', 'image'], tr('resource_images.slot_scenario_illustration', 'Scenario illustration'), 'alt');
  if (resource.type === 'image') {
    if (data?.visualPlan?.panels?.length) entries(data.visualPlan.panels, ['data', 'visualPlan', 'panels'], 'imageUrl', 'resource_images.slot_panel', 'Panel');
    else add(['data', 'imageUrl'], tr('resource_images.slot_lesson_image', 'Lesson image'), 'altText');
  }
  if (resource.type === 'quiz' && Array.isArray(data?.questions)) data.questions.forEach((q, i) => {
    if (!q || typeof q !== 'object') return;
    add(['data', 'questions', i, 'imageUrl'], tr('resource_images.slot_question', 'Question {n}', { n: i + 1 }), 'imageAltText');
    if (Array.isArray(q.options)) q.options.forEach((option, j) => add(['data', 'questions', i, 'optionImageUrls', j], tr('resource_images.slot_question_choice', 'Question {n} — choice {choice}', { n: i + 1, choice: j + 1 })));
  });
  if (resource.type === 'adventure') {
    add(['data', 'sceneImage'], tr('resource_images.slot_current_scene', 'Current scene'), 'sceneImageAlt');
    entries(data?.characters, ['data', 'characters'], 'portrait', 'resource_images.slot_character', 'Character');
    entries(data?.inventory, ['data', 'inventory'], 'image', 'resource_images.slot_inventory', 'Inventory');
  }
  if (resource.type === 'persona') entries(Array.isArray(data) ? data : data?.characters, Array.isArray(data) ? ['data'] : ['data', 'characters'], 'avatarUrl', 'resource_images.slot_character', 'Character');
  // Existing fields in other schemas (DBQ, diagrams, cards, document blocks).
  // Do not walk backups, credits, or drawing internals.
  const visit = (node, path, depth) => {
    if (typeof node === 'string') { htmlSlots(node, path); return; }
    if (!node || typeof node !== 'object' || depth > 18) return;
    Object.entries(node).forEach(([key, value]) => {
      if (['originalImage', 'imageAssets', 'whiteboardScene', 'imageAttribution', 'sourceSnapshot', 'annotations', 'frames', 'imageCache'].includes(key)) return;
      const next = [...path, Array.isArray(node) ? Number(key) : key];
      if (RESOURCE_IMAGE_FIELDS.has(key) || (key === 'src' && /image|figure|picture/.test(node.type || node.kind || ''))) {
        if (value && typeof value === 'object') visit(value, next, depth + 1);
        else if (!(resource.type === 'image' && path.length === 1 && key === 'imageUrl' && data?.visualPlan?.panels?.length)) add(next);
      } else if (['images', 'optionImageUrls', 'answerImageUrls', 'evidenceImageUrls'].includes(key) && value && typeof value === 'object') {
        Object.keys(value).forEach(id => add([...next, Array.isArray(value) ? Number(id) : id], _riLabel(node) || tr('resource_images.slot_image', 'Image {n}', { n: id })));
      } else if (typeof value === 'object' || (typeof value === 'string' && /<(?:img|figure)\b/i.test(value))) visit(value, next, depth + 1);
    });
  };
  visit(data, ['data'], 0);
  return slots;
}

function replaceResourceImage(resource, slot, result) {
  if (!resource || !slot || !result) return resource;
  const live = resourceImageSlots(resource).find(item => item.key === slot.key);
  if (!live || live.value !== slot.value || live.ownerId !== slot.ownerId) return resource;
  if (slot.field === 'html' && live.htmlSource !== slot.htmlSource) return resource;
  const image = result.dataUrl === slot.value ? slot.value : normalizeRasterDataUrl(result.dataUrl);
  if (!image) return resource;
  let next;
  if (slot.field === 'html') {
    const html = _riGet(resource, slot.path), doc = new DOMParser().parseFromString(html, 'text/html');
    const nodes = [...doc.querySelectorAll('img, figure[data-img-placeholder]')].filter(node => node.tagName === 'IMG' || !node.querySelector('img'));
    const node = nodes[slot.htmlIndex]; if (!node) return resource;
    const img = node.tagName === 'IMG' ? node : doc.createElement('img');
    img.setAttribute('src', image); img.setAttribute('alt', String(result.alt || '').slice(0, 1600));
    if (node !== img) {
      img.style.maxWidth = '100%';
      const container = node.querySelector('[id$="-container"]');
      if (container) container.replaceChildren(img);
      else { [...node.childNodes].filter(child => child.nodeName !== 'FIGCAPTION').forEach(child => child.remove()); node.insertBefore(img, node.firstChild); }
    }
    next = _riSet(resource, slot.path, /<!doctype|<html\b/i.test(html) ? '<!DOCTYPE html>\n' + doc.documentElement.outerHTML : doc.body.innerHTML);
  } else next = _riSet(resource, slot.path, image);
  const parentPath = slot.path.slice(0, -1), owner = _riGet(next, parentPath);
  const alt = String(result.alt || '').slice(0, 1600);
  if (slot.field !== 'html' && owner && !Array.isArray(owner) && parentPath[parentPath.length - 1] !== 'images') {
    const cleaned = { ...owner, [slot.altField]: alt, imageSource: image === slot.value ? owner.imageSource : result.scene ? 'author-drawing' : 'author-upload', altSource: alt ? 'user' : '', altHash: '', decorative: false };
    if (image !== slot.value) ['imageAttribution', 'imageCreditBand', 'whiteboardScene'].forEach(key => delete cleaned[key]);
    if (slot.altField === 'imageAlt') Object.assign(cleaned, { imageAlt: alt, imageAltSource: alt ? 'author' : '', imageAltHash: '', imageDecorative: false });
    if (slot.field === 'imageUrl' && parentPath.includes('panels')) { delete cleaned.frames; delete cleaned.motionSteps; cleaned.failed = false; }
    if (slot.field === 'visualImage') Object.assign(cleaned, { visualSource: 'uploaded', visualKind: 'image', visualStatus: 'ready', visualAlt: alt, visualAltSource: alt ? 'author' : '', visualNeedsReview: true, visualReview: { status: 'unreviewed' } });
    if (resource.type === 'applied-challenge') Object.assign(cleaned, { source: 'uploaded', reviewed: false });
    if (slot.field === 'portrait') Object.assign(cleaned, { isUserUploaded: true, uploadConsent: true, isGenerating: false });
    next = _riSet(next, parentPath, cleaned);
  }
  if (resource.type === 'image' && parentPath.includes('panels') && slot.path[3] === 0) next = _riSet(next, ['data', 'imageUrl'], image);
  if (['optionImageUrls', 'answerImageUrls', 'evidenceImageUrls'].includes(parentPath[parentPath.length - 1])) {
    next = _riSet(next, [...parentPath.slice(0, -1), parentPath[parentPath.length - 1].replace('Urls', 'AltTexts'), slot.field], alt);
  }
  if (resource.type === 'word-sounds' && Array.isArray(resource.wsPreloadedWords) && slot.path[0] === 'data') {
    const original = resource.data[slot.path[1]];
    next.wsPreloadedWords = resource.wsPreloadedWords.map(word => {
      if (_riIdentity(word) !== _riIdentity(original)) return word;
      const updated = { ...word, image, imageAlt: alt, imageAltSource: 'author', imageAltHash: '', imageDecorative: false, imageSource: result.scene ? 'author-drawing' : 'author-upload' };
      if (image !== slot.value) ['imageAttribution', 'imageCreditBand', 'whiteboardScene'].forEach(key => delete updated[key]);
      return updated;
    });
  }
  const imageAssets = { ...(next.imageAssets || {}) };
  const updatedSlot = resourceImageSlots(next).find(item => item.key === slot.key);
  imageAssets[slot.key] = { ownerId: updatedSlot?.ownerId || slot.ownerId, imageStamp: _riImageStamp(image), alt, scene: result.scene || null };
  return { ...next, imageAssets };
}

function validResourceDrawingScene(scene) {
  if (!scene || typeof scene !== 'object' || Array.isArray(scene) || !Array.isArray(scene.elements) || scene.elements.length > 5000) return false;
  const badKey = obj => !obj || typeof obj !== 'object' ? false : Object.keys(obj).some(k => k === '__proto__' || k === 'constructor' || k === 'prototype');
  if (badKey(scene) || badKey(scene.files)) return false;
  if (scene.elements.some(element => {
    if (!element || typeof element !== 'object' || badKey(element) || ['embeddable', 'iframe', 'magicframe'].includes(element.type)) return true;
    if (typeof element.link === 'string' && element.link.trim() && !/^https?:\/\//i.test(element.link.trim())) return true;
    return false;
  })) return false;
  if (Object.values(scene.files || {}).some(file => !file || badKey(file) || !normalizeRasterDataUrl(file.dataURL, 2 * 1024 * 1024))) return false;
  try { return JSON.stringify(scene).length <= 2 * 1024 * 1024; } catch (_) { return false; }
}

// The Whiteboard lives on the CDN. Canvas and the /app/ shell have no ./whiteboard/
// of their own, so a page-relative URL opened a 404 or the app itself.
const RESOURCE_WHITEBOARD_ORIGIN = 'https://alloflow-cdn.pages.dev';
function resourceDrawingWhiteboardUrl(loc, token, hostOrigin) {
  const host = String(loc.hostname || '').toLowerCase(), web = /^https?:$/.test(loc.protocol);
  const url = web && /^(localhost|127\.0\.0\.1)$/.test(host) ? new URL('./whiteboard/whiteboard.html', loc.href)
    : new URL('/whiteboard/whiteboard.html', web && /(^|\.)alloflow-cdn\.pages\.dev$/.test(host) ? loc.origin : RESOURCE_WHITEBOARD_ORIGIN);
  url.search = '?imageSlot=' + encodeURIComponent(token) + '&host=' + encodeURIComponent(hostOrigin) + '&v=4';
  return url;
}

// A separate channel, the exact popup, both origins and a one-time token bind the
// reply to its slot; it never creates an extra history resource.
function openResourceDrawing({ scene, title, onSave, onCancel, onError, onStatus, t }) {
  const tr = (key, fallback, params) => _riT(t, key, fallback, params);
  const token = window.crypto?.randomUUID?.() || Date.now().toString(36) + Math.random().toString(36).slice(2);
  const hostOrigin = (typeof window.origin === 'string' && window.origin) || window.location.origin;
  const url = resourceDrawingWhiteboardUrl(window.location, token, hostOrigin), base = url.origin;
  const popup = window.open(url.href, '_blank', 'width=1120,height=800');
  if (!popup) { onError?.(new Error(tr('resource_images.allow_popups', 'Allow pop-ups for AlloFlow, then choose Draw again.'))); return () => {}; }
  let done = false, saving = false, connected = false, cancelRequested = false;
  const post = payload => { try { popup.postMessage({ ...payload, token }, base); } catch (_) {} };
  const cleanup = () => { done = true; window.removeEventListener('message', receive); clearInterval(closedTimer); clearTimeout(connectTimer); clearTimeout(slowTimer); };
  const receive = async event => {
    if (done || event.source !== popup || event.origin !== base || event.data?.token !== token) return;
    const data = event.data;
    if (data.type === 'alloasset-hello') { connected = true; clearTimeout(connectTimer); clearTimeout(slowTimer); onStatus?.(tr('resource_images.draw_in_whiteboard', 'Draw in the Whiteboard, then choose Use drawing.')); post({ type: 'alloasset-ack', title, scene: validResourceDrawingScene(scene) ? scene : null }); return; }
    if (data.type === 'alloasset-closed') { cleanup(); onCancel?.(); return; }
    if (data.type !== 'alloasset-save' || saving) return;
    saving = true;
    try {
      const png = normalizeRasterDataUrl(data.png);
      if (!png || !validResourceDrawingScene(data.scene)) throw Error(tr('resource_images.drawing_too_large', 'The drawing is too large to save as an editable image. Remove large embedded photos and try again.'));
      const accepted = await onSave({ dataUrl: png, scene: data.scene });
      if (done) return;
      if (accepted === false) throw Error(tr('resource_images.image_changed_while_open', 'This image changed while the drawing was open. Export your drawing or reopen the image slot.'));
      post({ type: 'alloasset-saved' }); cleanup();
    } catch (error) { post({ type: 'alloasset-error', message: error.message }); onError?.(error, { recoverable: true }); }
    finally { saving = false; if (cancelRequested && !done) { post({ type: 'alloasset-disconnected' }); cleanup(); } }
  };
  window.addEventListener('message', receive);
  const closedTimer = setInterval(() => { if (popup.closed && !saving) { cleanup(); onCancel?.(); } }, 700);
  // The Whiteboard downloads Excalidraw before it says hello, so a slow network is
  // not a failure yet; a window with no link back (some desktop shells) never will.
  const slowTimer = setTimeout(() => { if (!connected && !done) onStatus?.(tr('resource_images.whiteboard_still_connecting', 'Still connecting to the Whiteboard. If it says it has no link back to AlloFlow, choose Export PNG there, then Upload image here.')); }, 8000);
  const connectTimer = setTimeout(() => { if (!connected && !done) { cleanup(); onError?.(Error(tr('resource_images.whiteboard_connect_failed', 'The Whiteboard could not connect. You can still draw there: choose Export PNG, then Upload image here.'))); } }, 30000);
  popup.focus?.();
  return () => { if (saving) { cancelRequested = true; return; } if (!done) { post({ type: 'alloasset-disconnected' }); cleanup(); } };
}

function ResourceImageInput({ label, value = '', scene, alt = '', disabled = false, onApply, t }) {
  const tr = (key, fallback, params) => _riT(t, key, fallback, params);
  const resolvedLabel = label || tr('resource_images.default_label', 'Image');
  const [editor, setEditor] = React.useState(null), [description, setDescription] = React.useState(alt);
  const [message, setMessage] = React.useState(''), [isError, setIsError] = React.useState(false), [busy, setBusy] = React.useState(false);
  const alive = React.useRef(true), cancelDrawing = React.useRef(null), trigger = React.useRef(null), openerRef = React.useRef(null);
  const disabledRef = React.useRef(disabled); disabledRef.current = disabled;
  const descriptionRef = React.useRef(description); descriptionRef.current = description;
  const restoreOpenerFocus = () => {
    const candidate = (openerRef.current && openerRef.current.isConnected) ? openerRef.current : trigger.current;
    openerRef.current = null;
    if (candidate && typeof document !== 'undefined' && candidate !== document.body && candidate !== document.documentElement && candidate.isConnected && typeof candidate.focus === 'function') {
      try { candidate.focus(); } catch (_) {}
    }
  };
  React.useEffect(() => { setDescription(alt); }, [alt, value]);
  React.useEffect(() => { alive.current = true; return () => { alive.current = false; cancelDrawing.current?.(); }; }, []);
  const finish = async result => {
    if (!alive.current || disabledRef.current) return false;
    const accepted = await onApply({ ...result, alt: descriptionRef.current });
    if (!alive.current) return accepted !== false;
    if (accepted === false) { setIsError(true); setMessage(tr('resource_images.image_changed_reopen', 'This image changed. Reopen its controls and try again.')); setBusy(false); return false; }
    setEditor(null); setIsError(false); setMessage(tr('resource_images.image_saved', 'Image saved.')); setBusy(false); restoreOpenerFocus(); return true;
  };
  const button = 'min-h-11 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-bold text-slate-800 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 disabled:opacity-50';
  return <section className="rounded-xl border border-slate-300 bg-white p-3 text-slate-900" data-resource-image-input>
    <h4 className="mb-2 font-bold">{resolvedLabel}</h4>
    {value && <img src={value} alt={alt || ''} className="mb-3 max-h-40 max-w-full rounded object-contain" />}
    <label className="block text-sm">{tr('resource_images.image_description_label', 'Image description')}
      <textarea value={description} maxLength={1600} disabled={disabled || busy} onChange={event => setDescription(event.target.value)} className="mt-1 block min-h-16 w-full rounded border border-slate-400 p-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600" />
    </label>
    <div className="my-2 flex flex-wrap gap-2">
      {/* Stays usable while a drawing is pending: Export PNG + upload is the fallback when the Whiteboard cannot link back. */}
      <ImageAssetPicker label={tr('resource_images.upload_image', 'Upload image')} disabled={disabled} onLoaded={result => { cancelDrawing.current?.(); cancelDrawing.current = null; if (typeof document !== 'undefined' && document.activeElement && document.activeElement !== document.body && document.activeElement !== document.documentElement) { openerRef.current = document.activeElement; } setBusy(false); setIsError(false); setEditor(result); setMessage(''); }} onError={error => { setIsError(true); setMessage(error.message); }} />
      <button ref={trigger} type="button" className={button} disabled={disabled || busy} onClick={() => {
        cancelDrawing.current?.();
        openerRef.current = trigger.current;
        setBusy(true); setIsError(false); setMessage(tr('resource_images.draw_in_whiteboard', 'Draw in the Whiteboard, then choose Use drawing.'));
        cancelDrawing.current = openResourceDrawing({ scene, title: resolvedLabel, t, onSave: finish,
          onCancel: () => { if (alive.current) { setBusy(false); setIsError(false); setMessage(tr('resource_images.drawing_closed', 'Drawing closed.')); restoreOpenerFocus(); } },
          onError: (error, meta) => { if (alive.current) { if (!meta?.recoverable) setBusy(false); setIsError(true); setMessage(error.message); } },
          onStatus: text => { if (alive.current) { setIsError(false); setMessage(text); } } });
      }}>{scene ? tr('resource_images.edit_drawing', 'Edit drawing') : tr('resource_images.draw_with_excalidraw', 'Draw with Excalidraw')}</button>
      {value && <button type="button" className={button} disabled={disabled || busy} onClick={() => {
        setBusy(true); setIsError(false);
        finish({ dataUrl: value, scene }).catch(error => { if (alive.current) { setBusy(false); setIsError(true); setMessage(error?.message || tr('resource_images.description_save_failed', 'The image description could not be saved.')); } });
      }}>{tr('resource_images.save_description', 'Save description')}</button>}
    </div>
    {editor && <ImageAssetEditor sourceDataUrl={editor.dataUrl} onApply={result => finish(result).catch(error => { if (alive.current) { setIsError(true); setMessage(error?.message || tr('resource_images.image_save_failed', 'The image could not be saved.')); } })} onCancel={() => { setEditor(null); restoreOpenerFocus(); }} />}
    <p className={isError ? 'text-sm font-semibold text-red-700' : 'text-sm text-slate-700'} role={isError ? 'alert' : 'status'}>{message}</p>
  </section>;
}

function ResourceImagesPanel({ resource, onUpdateResource, disabled = false, instanceId = '', t }) {
  const tr = (key, fallback, params) => _riT(t, key, fallback, params);
  const [open, setOpen] = React.useState(false);
  const current = React.useRef(resource); current.current = resource;
  const slots = resourceImageSlots(resource, t);
  const [enabled, setEnabled] = React.useState(() => (typeof window !== 'undefined' && window.AlloImageGeneration?.isEnabled) ? window.AlloImageGeneration.isEnabled() : false);
  React.useEffect(() => (typeof window !== 'undefined' && typeof window.AlloImageGeneration?.subscribe === 'function') ? window.AlloImageGeneration.subscribe(setEnabled) : undefined, []);
  if (!slots.length) return null;
  return <div className={`no-print text-slate-900 ${open ? 'mb-4 rounded-xl border border-slate-300 bg-slate-50 p-3' : 'mb-2 inline-block rounded-lg border border-slate-200 bg-slate-50/80 px-1.5 py-0.5'}`} data-resource-images data-help-key="resource_images_panel">
    <button type="button" data-help-key="resource_images_toggle" aria-expanded={open} onClick={() => setOpen(!open)} className={`inline-flex min-h-11 items-center gap-1.5 rounded-lg px-2 text-xs font-bold transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 ${open ? 'bg-indigo-50 text-indigo-900 hover:bg-indigo-100 text-sm px-2.5' : 'text-slate-700 hover:bg-slate-200/70'}`}><span aria-hidden="true">{open ? '▾' : '▸'}</span>{tr('resource_images.panel_toggle', 'Resource images ({count}) — upload or draw', { count: slots.length })}</button>
    {open && !enabled && <p className="mt-1 px-2 text-sm text-slate-600">{tr('resource_images.ai_off_note', 'AI image generation is off. Add your own images below.')}</p>}
    {open && <div className="mt-3 grid gap-3 sm:grid-cols-2">
      {slots.map(slot => {
        const saved = resource.imageAssets?.[slot.key];
        const ownsSaved = saved?.imageStamp === _riImageStamp(slot.value) && saved?.ownerId === slot.ownerId;
        const scene = ownsSaved ? saved.scene : (resource.type === 'image' && slot.path.length === 2 ? resource.data?.whiteboardScene : null);
        return <ResourceImageInput key={slot.key + ':' + slot.ownerId} label={slot.label} value={slot.value} alt={ownsSaved ? saved.alt : slot.alt} scene={scene} disabled={disabled} t={t}
          onApply={result => {
            const live = resourceImageSlots(current.current, t).find(item => item.key === slot.key);
            if (!live || live.value !== slot.value || live.ownerId !== slot.ownerId) return false;
            if (slot.field === 'html' && live.htmlSource !== slot.htmlSource) return false;
            return onUpdateResource(resource.id, previous => replaceResourceImage(previous, slot, result), { instanceId });
          }} />;
      })}
    </div>}
  </div>;
}
