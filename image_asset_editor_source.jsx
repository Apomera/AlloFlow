var _alloW2PropT = null;
function _alloW2T(key, fallback, params) {
  var fn = (typeof _alloW2PropT === 'function' ? _alloW2PropT : null) || (typeof window !== 'undefined' && typeof window.__alloT === 'function' ? window.__alloT : null);
  var val = null;
  if (fn) {
    try { val = params !== undefined ? fn(key, params) : fn(key); } catch (_) { val = null; }
  }
  var out = (typeof val === 'string' && val.trim() && val !== key) ? val : fallback;
  if (params && typeof params === 'object' && typeof out === 'string') {
    Object.keys(params).forEach(function (name) { out = out.split('{' + name + '}').join(String(params[name])); });
  }
  return out;
}
const IMAGE_ASSET_ACCEPT = 'image/png,image/jpeg,image/webp';
const IMAGE_ASSET_MAX_FILE_BYTES = 10 * 1024 * 1024;
const IMAGE_ASSET_MAX_SOURCE_CHARS = 15 * 1024 * 1024;
const IMAGE_ASSET_MAX_OUTPUT_CHARS = 6 * 1024 * 1024;
const IMAGE_ASSET_MAX_PIXELS = 40 * 1000 * 1000;

// A device preference, deliberately separate from imported project settings.
// Reads also work before this deferred module has loaded (see the API guards).
const AI_IMAGE_PREFERENCE_KEY = 'alloflow_ai_image_generation_enabled';
function readAiImagePreference() {
  try { return localStorage.getItem(AI_IMAGE_PREFERENCE_KEY) !== 'false'; } catch (_) { return true; }
}
if (!window.AlloImageGeneration) {
  let enabled = readAiImagePreference(), revision = 0, controller = new AbortController();
  if (!enabled) controller.abort();
  const listeners = new Set();
  const notify = () => {
    revision++;
    if (!enabled) controller.abort();
    else if (controller.signal.aborted) controller = new AbortController();
    listeners.forEach(fn => { try { fn(enabled); } catch (_) {} });
  };
  window.AlloImageGeneration = {
    isEnabled: () => enabled,
    revision: () => revision,
    signalFor(signal) {
      if (!signal) return controller.signal;
      if (typeof AbortSignal.any === 'function') return AbortSignal.any([signal, controller.signal]);
      const combined = new AbortController(), policySignal = controller.signal;
      const combinedRef = typeof WeakRef === 'function' ? new WeakRef(combined) : null;
      const onPolicyAbort = () => {
        const target = combinedRef ? combinedRef.deref() : combined;
        if (target) target.abort();
        signal.removeEventListener('abort', onCallerAbort);
      };
      const onCallerAbort = () => {
        combined.abort();
        policySignal.removeEventListener('abort', onPolicyAbort);
      };
      signal.addEventListener('abort', onCallerAbort, { once: true });
      policySignal.addEventListener('abort', onPolicyAbort, { once: true });
      if (signal.aborted || policySignal.aborted) {
        combined.abort();
        signal.removeEventListener('abort', onCallerAbort);
        policySignal.removeEventListener('abort', onPolicyAbort);
      }
      return combined.signal;
    },
    setEnabled(value) {
      enabled = value !== false;
      try { localStorage.setItem(AI_IMAGE_PREFERENCE_KEY, String(enabled)); } catch (_) {}
      notify();
    },
    subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); }
  };
  window.addEventListener('storage', event => {
    if (event.key === AI_IMAGE_PREFERENCE_KEY || event.key === null) { enabled = readAiImagePreference(); notify(); }
  });
}

function AiImageGenerationToggle() {
  const policy = window.AlloImageGeneration;
  const [enabled, setEnabled] = React.useState(policy.isEnabled);
  React.useEffect(() => policy.subscribe(setEnabled), [policy]);
  const helpId = React.useId();
  return <div className="mt-3" data-help-key="universal_image_generation">
    <label className="flex min-h-11 items-center gap-3 text-sm font-bold text-slate-800">
      <input type="checkbox" role="switch" checked={enabled} aria-describedby={helpId}
        onChange={event => { const next = event.target.checked; policy.setEnabled(next); _announceImageAssetEditorStatus(next ? _alloW2T("image_editor.ui.ai_image_generation_enabled", "AI image generation enabled.") : _alloW2T("image_editor.ui.ai_image_generation_disabled", "AI image generation disabled.")); }} className="h-5 w-5 accent-indigo-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 rounded" />{_alloW2T("image_editor.ui.allow_ai_image_generation", "Allow AI image generation")}</label>
    <p id={helpId} className="mt-1 text-xs text-slate-600">{_alloW2T("image_editor.ui.remembered_on_this_device_when_off", "Remembered on this device. When off, new AI pictures and AI image edits are skipped across resources. You can still upload images, draw, and use existing pictures.")}</p>
  </div>;
}

const IMAGE_ASSET_ASPECTS = Object.freeze({
  square: Object.freeze({ get label() { return _alloW2T("image_editor.ui.square_1_1", "Square (1:1)"); }, ratio: 1 }),
  landscape: Object.freeze({ get label() { return _alloW2T("image_editor.ui.landscape_4_3", "Landscape (4:3)"); }, ratio: 4 / 3 }),
  wide: Object.freeze({ get label() { return _alloW2T("image_editor.ui.wide_16_9", "Wide (16:9)"); }, ratio: 16 / 9 }),
  portrait: Object.freeze({ get label() { return _alloW2T("image_editor.ui.portrait_4_5", "Portrait (4:5)"); }, ratio: 4 / 5 }),
});

const _iaeString = (value, max = 1000) => String(value == null ? '' : value).slice(0, max);
const _iaeClamp = (value, min, max, fallback) => {
  const number = Number(value);
  return Number.isFinite(number) ? Math.min(max, Math.max(min, number)) : fallback;
};

function _iaeError(message, code) {
  const error = new Error(message);
  error.code = code || 'image-asset-error';
  return error;
}

function _iaeCanonicalMime(value) {
  const mime = _iaeString(value, 80).trim().toLowerCase();
  if (mime === 'image/jpg' || mime === 'image/jpeg') return 'image/jpeg';
  if (mime === 'image/png') return 'image/png';
  if (mime === 'image/webp') return 'image/webp';
  return '';
}

function _iaeMimeFromName(value) {
  const name = _iaeString(value, 500).trim().toLowerCase();
  if (/\.png$/.test(name)) return 'image/png';
  if (/\.jpe?g$/.test(name)) return 'image/jpeg';
  if (/\.webp$/.test(name)) return 'image/webp';
  return '';
}

function normalizeImageAssetSettings(value) {
  const raw = value && typeof value === 'object' ? value : {};
  const mode = raw.mode === 'crop' ? 'crop' : 'fit';
  const aspect = mode === 'crop' && Object.prototype.hasOwnProperty.call(IMAGE_ASSET_ASPECTS, raw.aspect)
    ? raw.aspect
    : (mode === 'crop' ? 'square' : 'original');
  return {
    mode,
    aspect,
    zoom: mode === 'crop' ? Math.round(_iaeClamp(raw.zoom, 100, 250, 100)) : 100,
    focalX: mode === 'crop' ? Math.round(_iaeClamp(raw.focalX, 0, 100, 50)) : 50,
    focalY: mode === 'crop' ? Math.round(_iaeClamp(raw.focalY, 0, 100, 50)) : 50,
  };
}

function validateImageAssetFile(file, options) {
  const maxFileBytes = Math.max(1, Number(options && options.maxFileBytes) || IMAGE_ASSET_MAX_FILE_BYTES);
  if (!file || typeof file !== 'object') {
    return { ok: false, code: 'missing-file', message: 'Choose an image file first.', mime: '' };
  }
  const size = Number(file.size);
  if (!Number.isFinite(size) || size <= 0) {
    return { ok: false, code: 'empty-file', message: 'That image file is empty or could not be read.', mime: '' };
  }
  if (size > maxFileBytes) {
    return { ok: false, code: 'file-too-large', message: 'Choose an image smaller than 10 MB.', mime: '' };
  }
  const declared = _iaeCanonicalMime(file.type);
  const declaredRaw = _iaeString(file.type, 80).trim();
  if (declaredRaw && !declared) {
    return { ok: false, code: 'unsupported-type', message: 'Use a PNG, JPEG, or WebP image.', mime: '' };
  }
  const mime = declared || _iaeMimeFromName(file.name);
  if (!mime) {
    return { ok: false, code: 'unsupported-type', message: 'Use a PNG, JPEG, or WebP image.', mime: '' };
  }
  return {
    ok: true,
    code: '',
    message: '',
    mime,
    name: _iaeString(file.name, 500).trim() || 'image',
    size,
  };
}

function _iaeDecodeBase64Prefix(payload) {
  try {
    const decoder = typeof window !== 'undefined' && typeof window.atob === 'function'
      ? window.atob.bind(window)
      : (typeof atob === 'function' ? atob : null);
    if (!decoder) return [];
    let prefix = payload.slice(0, 32);
    prefix = prefix.slice(0, prefix.length - (prefix.length % 4));
    if (!prefix) return [];
    const decoded = decoder(prefix);
    const bytes = [];
    for (let index = 0; index < decoded.length; index += 1) bytes.push(decoded.charCodeAt(index));
    return bytes;
  } catch (_) {
    return [];
  }
}

function _iaeHasRasterSignature(mime, payload) {
  const bytes = _iaeDecodeBase64Prefix(payload);
  if (mime === 'image/png') {
    return bytes.length >= 8
      && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47
      && bytes[4] === 0x0d && bytes[5] === 0x0a && bytes[6] === 0x1a && bytes[7] === 0x0a;
  }
  if (mime === 'image/jpeg') return bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  if (mime === 'image/webp') {
    return bytes.length >= 12
      && bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46
      && bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50;
  }
  return false;
}

function normalizeRasterDataUrl(value, maxChars) {
  const source = _iaeString(value, Math.max(100, Number(maxChars) || IMAGE_ASSET_MAX_SOURCE_CHARS) + 1).trim();
  const match = source.match(/^data:(image\/(?:png|jpe?g|webp));base64,([\s\S]+)$/i);
  if (!match) return '';
  const mime = _iaeCanonicalMime(match[1]);
  const payload = match[2].replace(/\s+/g, '');
  const limit = Math.max(100, Number(maxChars) || IMAGE_ASSET_MAX_SOURCE_CHARS);
  if (!mime || !payload || payload.length > limit || payload.length % 4 !== 0) return '';
  if (!/^[A-Za-z0-9+/]*={0,2}$/.test(payload) || !_iaeHasRasterSignature(mime, payload)) return '';
  const normalized = 'data:' + mime + ';base64,' + payload;
  return normalized.length <= limit ? normalized : '';
}

function imageAssetMime(value) {
  const normalized = normalizeRasterDataUrl(value, IMAGE_ASSET_MAX_SOURCE_CHARS);
  const match = normalized.match(/^data:(image\/(?:png|jpeg|webp));base64,/i);
  return match ? match[1].toLowerCase() : '';
}

function readImageAssetFile(file, options) {
  const validation = validateImageAssetFile(file, options);
  if (!validation.ok) return Promise.reject(_iaeError(validation.message, validation.code));
  if (typeof FileReader !== 'function') {
    return Promise.reject(_iaeError('Image reading is unavailable in this browser.', 'reader-unavailable'));
  }
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(_iaeError('That image could not be read. Try a different file.', 'read-failed'));
    reader.onload = () => {
      let result = _iaeString(reader.result, IMAGE_ASSET_MAX_SOURCE_CHARS + 1000);
      if (!/^data:image\/(?:png|jpe?g|webp);base64,/i.test(result)) {
        result = result.replace(/^data:[^;,]*;base64,/i, 'data:' + validation.mime + ';base64,');
      }
      const dataUrl = normalizeRasterDataUrl(result, IMAGE_ASSET_MAX_SOURCE_CHARS);
      if (!dataUrl || imageAssetMime(dataUrl) !== validation.mime) {
        reject(_iaeError('The file contents do not match a supported PNG, JPEG, or WebP image.', 'signature-mismatch'));
        return;
      }
      resolve({
        dataUrl,
        mime: validation.mime,
        name: validation.name,
        size: validation.size,
      });
    };
    try {
      reader.readAsDataURL(file);
    } catch (_) {
      reject(_iaeError('That image could not be read. Try a different file.', 'read-failed'));
    }
  });
}

function computeImageAssetTargetSize(sourceWidth, sourceHeight, settingsValue, options) {
  const width = Math.max(1, Number(sourceWidth) || 1);
  const height = Math.max(1, Number(sourceHeight) || 1);
  const settings = normalizeImageAssetSettings(settingsValue);
  const maxDimension = Math.max(1, Math.round(Number(options && options.maxDimension) || 1280));
  if (settings.mode === 'fit') {
    const scale = Math.min(1, maxDimension / Math.max(width, height));
    return { width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)) };
  }
  const ratio = IMAGE_ASSET_ASPECTS[settings.aspect].ratio;
  if (ratio >= 1) {
    const targetWidth = Math.max(1, Math.min(maxDimension, width, height * ratio));
    return { width: Math.max(1, Math.round(targetWidth)), height: Math.max(1, Math.round(targetWidth / ratio)) };
  }
  const targetHeight = Math.max(1, Math.min(maxDimension, height, width / ratio));
  return { width: Math.max(1, Math.round(targetHeight * ratio)), height: Math.max(1, Math.round(targetHeight)) };
}

function computeImageAssetDrawRect(sourceWidth, sourceHeight, targetWidth, targetHeight, settingsValue) {
  const sourceW = Math.max(1, Number(sourceWidth) || 1);
  const sourceH = Math.max(1, Number(sourceHeight) || 1);
  const targetW = Math.max(1, Number(targetWidth) || 1);
  const targetH = Math.max(1, Number(targetHeight) || 1);
  const settings = normalizeImageAssetSettings(settingsValue);
  if (settings.mode === 'fit') {
    const scale = Math.min(targetW / sourceW, targetH / sourceH);
    const drawWidth = sourceW * scale;
    const drawHeight = sourceH * scale;
    return {
      dx: (targetW - drawWidth) / 2,
      dy: (targetH - drawHeight) / 2,
      dw: drawWidth,
      dh: drawHeight,
    };
  }
  const scale = Math.max(targetW / sourceW, targetH / sourceH) * (settings.zoom / 100);
  const drawWidth = sourceW * scale;
  const drawHeight = sourceH * scale;
  const drawX = -(drawWidth - targetW) * (settings.focalX / 100);
  const drawY = -(drawHeight - targetH) * (settings.focalY / 100);
  return {
    dx: Object.is(drawX, -0) ? 0 : drawX,
    dy: Object.is(drawY, -0) ? 0 : drawY,
    dw: drawWidth,
    dh: drawHeight,
  };
}

function _iaeLoadImage(dataUrl) {
  return new Promise((resolve, reject) => {
    if (typeof Image !== 'function') {
      reject(_iaeError('Image editing is unavailable in this browser.', 'image-unavailable'));
      return;
    }
    const image = new Image();
    image.onload = () => {
      const width = Number(image.naturalWidth || image.width || 0);
      const height = Number(image.naturalHeight || image.height || 0);
      if (!width || !height || width * height > IMAGE_ASSET_MAX_PIXELS) {
        reject(_iaeError('That image is too large to edit safely. Try a smaller image.', 'pixel-limit'));
        return;
      }
      resolve({ image, width, height });
    };
    image.onerror = () => reject(_iaeError('That image could not be decoded. Try a different file.', 'decode-failed'));
    image.src = dataUrl;
  });
}

async function renderImageAsset(value, settingsValue, options) {
  const source = normalizeRasterDataUrl(value, IMAGE_ASSET_MAX_SOURCE_CHARS);
  if (!source) throw _iaeError('The selected image is not a supported raster image.', 'invalid-source');
  if (typeof document === 'undefined' || typeof document.createElement !== 'function') {
    throw _iaeError('Image editing is unavailable in this browser.', 'canvas-unavailable');
  }
  const decoded = await _iaeLoadImage(source);
  const settings = normalizeImageAssetSettings(settingsValue);
  const requestedMax = Math.max(256, Math.min(2048, Math.round(Number(options && options.maxDimension) || 1280)));
  const maxOutputChars = Math.max(1000, Number(options && options.maxOutputChars) || IMAGE_ASSET_MAX_OUTPUT_CHARS);
  const attempts = [
    { maxDimension: requestedMax, quality: 0.9 },
    { maxDimension: Math.max(256, Math.round(requestedMax * 0.8)), quality: 0.8 },
    { maxDimension: Math.max(256, Math.round(requestedMax * 0.62)), quality: 0.72 },
    { maxDimension: Math.max(256, Math.round(requestedMax * 0.46)), quality: 0.64 },
  ];

  for (let index = 0; index < attempts.length; index += 1) {
    const attempt = attempts[index];
    const target = computeImageAssetTargetSize(decoded.width, decoded.height, settings, attempt);
    const canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    try {
      canvas.width = target.width;
      canvas.height = target.height;
      const context = canvas.getContext('2d');
      if (!context) throw _iaeError('Image editing is unavailable in this browser.', 'canvas-unavailable');
      context.clearRect(0, 0, target.width, target.height);
      context.imageSmoothingEnabled = true;
      try { context.imageSmoothingQuality = 'high'; } catch (_) {}
      const draw = computeImageAssetDrawRect(decoded.width, decoded.height, target.width, target.height, settings);
      context.drawImage(decoded.image, draw.dx, draw.dy, draw.dw, draw.dh);
      const rendered = canvas.toDataURL('image/webp', attempt.quality);
      const dataUrl = normalizeRasterDataUrl(rendered, maxOutputChars);
      if (dataUrl) {
        return {
          dataUrl,
          mime: imageAssetMime(dataUrl),
          width: target.width,
          height: target.height,
          settings,
        };
      }
    } finally {
      try { canvas.width = 0; canvas.height = 0; } catch (_) {}
    }
  }
  throw _iaeError('The edited image is still too large to save. Try a smaller source image.', 'output-too-large');
}

function _ensureImageAssetEditorA11yCss() {
  if (typeof document === 'undefined' || !document.head || typeof document.getElementById !== 'function' || typeof document.createElement !== 'function') return;
  if (document.getElementById('allo-image-asset-editor-a11y-css')) return;
  const style = document.createElement('style');
  style.id = 'allo-image-asset-editor-a11y-css';
  style.textContent = [
    '[data-image-asset-editor="true"] :where(button, a, summary, input, select, textarea, label), [data-image-asset-picker="true"] :where(button, a, summary, input, select, textarea, label) { touch-action: manipulation; }',
    '[data-image-asset-editor="true"] :where(button, a, summary, input, select, textarea, [tabindex]):focus-visible, [data-image-asset-picker="true"] :where(button, a, summary, input, select, textarea, [tabindex]):focus-visible { outline: 2px solid #a21caf; outline-offset: 2px; }',
    '@media (forced-colors: active) { [data-image-asset-editor="true"] :focus-visible, [data-image-asset-picker="true"] :focus-visible { outline: 2px solid Highlight !important; outline-offset: 2px !important; } }',
    '@media (prefers-reduced-motion: reduce) { [data-image-asset-editor="true"], [data-image-asset-editor="true"] *, [data-image-asset-picker="true"], [data-image-asset-picker="true"] * { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; transition-duration: 0.01ms !important; scroll-behavior: auto !important; } }',
    '@media print { [data-image-asset-editor="true"], [data-image-asset-picker="true"], div.fixed:has(> [data-image-asset-editor="true"]), div.fixed:has(> [data-image-asset-picker="true"]) { display: none !important; } }',
    '@media screen {',
    '  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) :is([data-image-asset-editor="true"], [data-image-asset-picker="true"]) { background-color: var(--allo-rt-surface, #faf3e0) !important; color: var(--allo-rt-fg, #1f2937) !important; border-color: var(--allo-rt-border, #d6cbb3) !important; }',
    '  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) :is([data-image-asset-editor="true"], [data-image-asset-picker="true"]) :where(div, section, p, span, label)[class*="bg-"]:not([class*="bg-fuchsia-7"]):not([class*="bg-indigo-7"]):not([class*="bg-slate-9"]) { background-color: var(--allo-rt-surface-raised, #f4ead1) !important; color: var(--allo-rt-fg, #1f2937) !important; border-color: var(--allo-rt-border, #d6cbb3) !important; }',
    '  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) :is([data-image-asset-editor="true"], [data-image-asset-picker="true"]) :where(h1, h2, h3, h4, p, span, label, strong, div):not(.text-white):not([class*="bg-fuchsia-7"]):not([class*="bg-indigo-7"]) { color: var(--allo-rt-fg, #1f2937) !important; }',
    '  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) :is([data-image-asset-editor="true"], [data-image-asset-picker="true"]) :where(button:not([class*="bg-fuchsia-7"]):not([class*="bg-indigo-7"]), input, select, textarea) { background-color: var(--allo-rt-surface-raised, #f4ead1) !important; color: var(--allo-rt-fg, #1f2937) !important; border-color: var(--allo-rt-border, #94a3b8) !important; }',
    '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) :is([data-image-asset-editor="true"], [data-image-asset-picker="true"]) { background-color: #0f172a !important; color: #f1f5f9 !important; border-color: #334155 !important; }',
    '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) :is([data-image-asset-editor="true"], [data-image-asset-picker="true"]) :where(div, section, p, span, label)[class*="bg-"]:not([class*="bg-fuchsia-7"]):not([class*="bg-indigo-7"]):not([class*="bg-slate-9"]) { background-color: #1e293b !important; color: #f1f5f9 !important; border-color: #334155 !important; }',
    '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) :is([data-image-asset-editor="true"], [data-image-asset-picker="true"]) :where([class*="text-slate-"], [class*="text-gray-"], [class*="text-fuchsia-"], [class*="text-indigo-"], [class*="text-amber-"], [class*="text-red-"]):not(.text-white) { color: #e2e8f0 !important; }',
    '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) :is([data-image-asset-editor="true"], [data-image-asset-picker="true"]) :where(button:not([class*="bg-fuchsia-7"]):not([class*="bg-indigo-7"])) { background-color: #1e293b !important; color: #f1f5f9 !important; border-color: #475569 !important; }',
    '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) :is([data-image-asset-editor="true"], [data-image-asset-picker="true"]) :where(input, select, textarea) { background-color: #020617 !important; color: #f8fafc !important; border-color: #475569 !important; }',
    '  :is(.theme-contrast, [data-reading-theme="highContrast"]) :is([data-image-asset-editor="true"], [data-image-asset-picker="true"]) { background-color: #000000 !important; color: #ffffff !important; border: 2px solid #ffff00 !important; }',
    '  :is(.theme-contrast, [data-reading-theme="highContrast"]) :is([data-image-asset-editor="true"], [data-image-asset-picker="true"]) :where(div, section, p, span, label)[class*="bg-"] { background-color: #000000 !important; color: #ffffff !important; border-color: #ffff00 !important; }',
    '  :is(.theme-contrast, [data-reading-theme="highContrast"]) :is([data-image-asset-editor="true"], [data-image-asset-picker="true"]) :where(h1, h2, h3, h4, p, span, label, strong, div) { color: #ffffff !important; }',
    '  :is(.theme-contrast, [data-reading-theme="highContrast"]) :is([data-image-asset-editor="true"], [data-image-asset-picker="true"]) button { background-color: #000000 !important; color: #ffff00 !important; border: 2px solid #ffff00 !important; }',
    '  :is(.theme-contrast, [data-reading-theme="highContrast"]) :is([data-image-asset-editor="true"], [data-image-asset-picker="true"]) button * { color: #ffff00 !important; }',
    '  :is(.theme-contrast, [data-reading-theme="highContrast"]) :is([data-image-asset-editor="true"], [data-image-asset-picker="true"]) button:is([aria-pressed="true"], [class*="bg-fuchsia-7"], [class*="bg-indigo-7"]) { background-color: #ffff00 !important; color: #000000 !important; }',
    '  :is(.theme-contrast, [data-reading-theme="highContrast"]) :is([data-image-asset-editor="true"], [data-image-asset-picker="true"]) button:is([aria-pressed="true"], [class*="bg-fuchsia-7"], [class*="bg-indigo-7"]) * { color: #000000 !important; }',
    '  :is(.theme-contrast, [data-reading-theme="highContrast"]) :is([data-image-asset-editor="true"], [data-image-asset-picker="true"]) :where(input, select, textarea) { background-color: #000000 !important; color: #ffffff !important; border: 2px solid #ffff00 !important; }',
    '}'
  ].join('\n');
  document.head.appendChild(style);
}
try { _ensureImageAssetEditorA11yCss(); } catch (_) {}

function _announceImageAssetEditorStatus(message) {
  const text = typeof message === 'string' ? message.trim() : '';
  if (!text) return;
  try {
    if (typeof document !== 'undefined' && document.body) {
      let region = document.getElementById('allo-image-asset-editor-status');
      if (!region) {
        region = document.createElement('div');
        region.id = 'allo-image-asset-editor-status';
        region.setAttribute('role', 'status');
        region.setAttribute('aria-live', 'polite');
        region.setAttribute('aria-atomic', 'true');
        region.style.cssText = 'position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0';
        document.body.appendChild(region);
      }
      region.textContent = '';
      region.textContent = text;
    }
    if (typeof window !== 'undefined' && typeof window.announceToSR === 'function') window.announceToSR(text);
  } catch (_) {}
}

let _iaePickerId = 0;

function ImageAssetPicker(props) { if (props && typeof props.t === 'function') _alloW2PropT = props.t; 
  const idRef = React.useRef('');
  if (!idRef.current) idRef.current = props.id || 'image-asset-picker-' + String(++_iaePickerId);
  const inputId = idRef.current;
  const helpId = inputId + '-help';
  const errorId = inputId + '-error';
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState('');
  const mountedRef = React.useRef(true);
  const pickEpochRef = React.useRef(0);
  React.useEffect(() => {
    _ensureImageAssetEditorA11yCss();
    mountedRef.current = true;
    return () => { mountedRef.current = false; pickEpochRef.current++; };
  }, []);
  const readFile = typeof props.readFile === 'function' ? props.readFile : readImageAssetFile;

  const handleChange = async (event) => {
    const input = event.currentTarget;
    const file = input.files && input.files[0];
    if (!file) return;
    const epoch = ++pickEpochRef.current;
    setBusy(true);
    setError('');
    try {
      const result = await readFile(file, { maxFileBytes: props.maxFileBytes || IMAGE_ASSET_MAX_FILE_BYTES });
      if (!mountedRef.current || epoch !== pickEpochRef.current) return;
      _announceImageAssetEditorStatus(_alloW2T("image_editor.ui.image_loaded", "Image loaded for editing."));
      if (typeof props.onLoaded === 'function') props.onLoaded(result);
    } catch (reason) {
      if (!mountedRef.current || epoch !== pickEpochRef.current) return;
      const message = _iaeString(reason && reason.message, 500) || 'That image could not be opened.';
      setError(message);
      if (typeof props.onError === 'function') props.onError(reason);
    } finally {
      if (mountedRef.current && epoch === pickEpochRef.current) setBusy(false);
      try { input.value = ''; } catch (_) {}
    }
  };

  return (
    <div className={props.className || ''} data-image-asset-picker="true" aria-busy={busy}>
      <label htmlFor={inputId} className="block text-xs font-black text-slate-700">{props.label || _alloW2T("image_editor.ui.upload_an_image_from_this_device", "Upload an image from this device")}</label>
      <input
        id={inputId}
        type="file"
        accept={IMAGE_ASSET_ACCEPT}
        disabled={!!props.disabled || busy}
        onChange={handleChange}
        aria-describedby={helpId + (error ? ' ' + errorId : '')}
        className="mt-1 block min-h-11 w-full cursor-pointer rounded-xl border border-fuchsia-300 bg-white px-3 py-2 text-xs font-bold text-slate-700 file:mr-3 file:rounded-lg file:border-0 file:bg-fuchsia-100 file:px-3 file:py-2 file:font-black file:text-fuchsia-900 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fuchsia-600"
      />
      <p id={helpId} className="mt-1 text-xs leading-relaxed text-slate-600">{_alloW2T("image_editor.ui.png_jpeg_or_webp_up_to", "PNG, JPEG, or WebP; up to 10 MB. The file is processed in this browser, and only the resized result is saved with the resource.")}</p>
      {busy && <p role="status" aria-live="polite" aria-atomic="true" className="mt-1 text-xs font-bold text-fuchsia-900">{_alloW2T("image_editor.ui.reading_image", "Reading image…")}</p>}
      {error && <p id={errorId} role="alert" className="mt-1 text-xs font-bold text-red-700">{error}</p>}
    </div>
  );
}

function ImageAssetEditor(props) { if (props && typeof props.t === 'function') _alloW2PropT = props.t; 
  const headingRef = React.useRef('');
  if (!headingRef.current) headingRef.current = 'image-asset-editor-' + String(++_iaePickerId);
  const [settings, setSettings] = React.useState(() => normalizeImageAssetSettings(props.initialSettings));
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState('');
  const [liveStatus, setLiveStatus] = React.useState('');
  const announceEditor = (msg) => { setLiveStatus(msg); _announceImageAssetEditorStatus(msg); };
  const mountedRef = React.useRef(true);
  const applyEpochRef = React.useRef(0);
  const source = React.useMemo(() => normalizeRasterDataUrl(props.sourceDataUrl, IMAGE_ASSET_MAX_SOURCE_CHARS), [props.sourceDataUrl]);
  const renderer = typeof props.renderImageAsset === 'function' ? props.renderImageAsset : renderImageAsset;

  React.useEffect(() => {
    _ensureImageAssetEditorA11yCss();
    mountedRef.current = true;
    return () => { mountedRef.current = false; applyEpochRef.current++; };
  }, []);

  React.useEffect(() => {
    applyEpochRef.current++;
    setSettings(normalizeImageAssetSettings(props.initialSettings));
    setError('');
    setBusy(false);
  }, [props.sourceDataUrl]);

  const patchSettings = (patch, announcement) => {
    setSettings(current => normalizeImageAssetSettings(Object.assign({}, current, patch)));
    if (announcement) announceEditor(announcement);
  };
  const apply = async () => {
    if (!source || busy) return;
    const epoch = ++applyEpochRef.current;
    const snapshotSettings = normalizeImageAssetSettings(settings);
    setBusy(true);
    setError('');
    announceEditor(_alloW2T("image_editor.ui.preparing_image", "Preparing image…"));
    try {
      const result = await renderer(source, snapshotSettings, {
        maxDimension: props.maxDimension || 1280,
        maxOutputChars: props.maxOutputChars || IMAGE_ASSET_MAX_OUTPUT_CHARS,
      });
      if (!mountedRef.current || epoch !== applyEpochRef.current) return;
      const rawDataUrl = typeof result === 'string' ? result : result && result.dataUrl;
      const dataUrl = normalizeRasterDataUrl(rawDataUrl, props.maxOutputChars || IMAGE_ASSET_MAX_OUTPUT_CHARS);
      if (!dataUrl) throw _iaeError('The edited image could not be saved safely.', 'invalid-output');
      announceEditor(_alloW2T("image_editor.ui.edited_image_applied", "Edited image applied."));
      if (typeof props.onApply === 'function') {
        await props.onApply(Object.assign({}, result && typeof result === 'object' ? result : {}, {
          dataUrl,
          mime: imageAssetMime(dataUrl),
          settings: snapshotSettings,
        }));
      }
    } catch (reason) {
      if (!mountedRef.current || epoch !== applyEpochRef.current) return;
      const message = _iaeString(reason && reason.message, 500) || 'The image could not be edited.';
      setError(message);
      if (typeof props.onError === 'function') props.onError(reason);
    } finally {
      if (mountedRef.current && epoch === applyEpochRef.current) setBusy(false);
    }
  };

  if (!source) {
    return <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm font-bold text-red-800">{_alloW2T("image_editor.ui.the_selected_image_cannot_be_edited", "The selected image cannot be edited. Choose a PNG, JPEG, or WebP file.")}</p>;
  }

  const aspect = settings.mode === 'crop' ? IMAGE_ASSET_ASPECTS[settings.aspect].ratio : 4 / 3;
  const framingSummary = settings.mode === 'crop'
    ? 'Crop · ' + IMAGE_ASSET_ASPECTS[settings.aspect].label + ' · ' + settings.zoom + '%'
    : 'Fit · Original';
  const focalPresets = [
    { id: 'center', label: _alloW2T("image_editor.ui.center", "Center"), focalX: 50, focalY: 50 },
    { id: 'top', label: _alloW2T("image_editor.ui.top", "Top"), focalX: 50, focalY: 15 },
    { id: 'bottom', label: _alloW2T("image_editor.ui.bottom", "Bottom"), focalX: 50, focalY: 85 },
    { id: 'left', label: _alloW2T("image_editor.ui.left", "Left"), focalX: 15, focalY: 50 },
    { id: 'right', label: _alloW2T("image_editor.ui.right", "Right"), focalX: 85, focalY: 50 },
  ];
  const previewImageStyle = settings.mode === 'crop'
    ? {
        width: '100%',
        height: '100%',
        objectFit: 'cover',
        objectPosition: settings.focalX + '% ' + settings.focalY + '%',
        transform: 'scale(' + String(settings.zoom / 100) + ')',
        transformOrigin: settings.focalX + '% ' + settings.focalY + '%',
      }
    : { width: '100%', height: '100%', objectFit: 'contain' };

  return (
    <section
      data-image-asset-editor="true"
      className="rounded-2xl border-2 border-fuchsia-300 bg-white p-4"
      aria-labelledby={headingRef.current}
      aria-busy={busy}
      onKeyDown={(event) => {
        if (event.key === 'Escape' && !busy && !event.isComposing && !event.nativeEvent?.isComposing && event.keyCode !== 229 && event.nativeEvent?.keyCode !== 229 && !event.ctrlKey && !event.metaKey && !event.altKey && typeof props.onCancel === 'function') {
          event.preventDefault();
          event.stopPropagation();
          event.nativeEvent?.stopPropagation?.();
          props.onCancel();
        }
      }}
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h4 id={headingRef.current} className="text-sm font-black text-fuchsia-950">{_alloW2T("image_editor.ui.position_your_visual", "Position your visual")}</h4>
          <p className="mt-1 text-xs leading-relaxed text-slate-600">{_alloW2T("image_editor.ui.fit_keeps_the_whole_image_crop", "Fit keeps the whole image. Crop fills a chosen frame and lets you move the point of focus.")}</p>
        </div>
        <div className="flex flex-wrap items-center gap-1.5 max-w-full">
          <span data-testid="image-asset-summary" className="rounded-full bg-fuchsia-50 border border-fuchsia-200 px-2.5 py-1 text-xs font-bold text-fuchsia-950">{framingSummary}</span>
          {props.sourceName && <span className="max-w-full truncate rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-700">{_iaeString(props.sourceName, 120)}</span>}
        </div>
      </div>

      <div className="mt-3 grid gap-4 md:grid-cols-2">
        <div className="relative overflow-hidden rounded-xl border border-slate-300 bg-slate-100" style={{ aspectRatio: String(aspect) }}>
          <img src={source} alt={props.previewAlt || _alloW2T("image_editor.ui.preview_of_the_image_being_positioned", "Preview of the image being positioned")} className="block" style={previewImageStyle} />
          {settings.mode === 'crop' && (
            <div aria-hidden="true" data-testid="image-asset-focal-indicator" className="pointer-events-none absolute inset-0">
              <div className="absolute inset-x-0 top-1/3 h-px bg-white/50 shadow-sm" />
              <div className="absolute inset-x-0 top-2/3 h-px bg-white/50 shadow-sm" />
              <div className="absolute inset-y-0 left-1/3 w-px bg-white/50 shadow-sm" />
              <div className="absolute inset-y-0 left-2/3 w-px bg-white/50 shadow-sm" />
              <span
                className="absolute h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-fuchsia-700/80 shadow"
                style={{ left: settings.focalX + '%', top: settings.focalY + '%' }}
              />
            </div>
          )}
        </div>

        <div className="space-y-3">
          <fieldset disabled={busy}>
            <legend className="text-xs font-black text-slate-800">{_alloW2T("image_editor.ui.image_treatment", "Image treatment")}</legend>
            <div className="mt-1 grid gap-2 sm:grid-cols-2">
              <label className="flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-slate-300 px-3 py-2 text-sm font-bold text-slate-800">
                <input type="radio" name={headingRef.current + '-mode'} checked={settings.mode === 'fit'} disabled={busy} onChange={() => patchSettings({ mode: 'fit' }, 'Image framing set to fit whole image.')} className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fuchsia-600" />{_alloW2T("image_editor.ui.fit_whole_image", "Fit whole image")}</label>
              <label className="flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-slate-300 px-3 py-2 text-sm font-bold text-slate-800">
                <input type="radio" name={headingRef.current + '-mode'} checked={settings.mode === 'crop'} disabled={busy} onChange={() => patchSettings({ mode: 'crop', aspect: 'square' }, 'Image framing set to crop to frame.')} className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fuchsia-600" />{_alloW2T("image_editor.ui.crop_to_frame", "Crop to frame")}</label>
            </div>
          </fieldset>

          {settings.mode === 'crop' && (
            <React.Fragment>
              <label className="block text-xs font-black text-slate-700">{_alloW2T("image_editor.ui.frame_shape", "Frame shape")}<select value={settings.aspect} disabled={busy} onChange={(event) => { const nextAspect = event.target.value; patchSettings({ aspect: nextAspect }, 'Frame shape set to ' + ((IMAGE_ASSET_ASPECTS[nextAspect] && IMAGE_ASSET_ASPECTS[nextAspect].label) || nextAspect) + '.'); }} className="mt-1 min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-bold text-slate-900 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fuchsia-600">
                  {Object.keys(IMAGE_ASSET_ASPECTS).map(key => <option key={key} value={key}>{IMAGE_ASSET_ASPECTS[key].label}</option>)}
                </select>
              </label>
              <label className="block text-xs font-black text-slate-700">{_alloW2T("image_editor.ui.zoom", "Zoom")} <output className="font-medium">{settings.zoom}%</output>
                <input type="range" min="100" max="250" step="5" value={settings.zoom} aria-valuetext={`${settings.zoom}%`} disabled={busy} onChange={(event) => patchSettings({ zoom: event.target.value })} aria-label={_alloW2T("image_editor.ui.image_zoom", "Image zoom")} className="mt-1 block min-h-11 w-full accent-fuchsia-700 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fuchsia-600 rounded" />
              </label>
              <label className="block text-xs font-black text-slate-700">{_alloW2T("image_editor.ui.horizontal_focus", "Horizontal focus")} <output className="font-medium">{settings.focalX}%</output>
                <input type="range" min="0" max="100" step="5" value={settings.focalX} aria-valuetext={`${settings.focalX}%`} disabled={busy} onChange={(event) => patchSettings({ focalX: event.target.value })} aria-label={_alloW2T("image_editor.ui.horizontal_image_focus", "Horizontal image focus")} className="mt-1 block min-h-11 w-full accent-fuchsia-700 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fuchsia-600 rounded" />
              </label>
              <label className="block text-xs font-black text-slate-700">{_alloW2T("image_editor.ui.vertical_focus", "Vertical focus")} <output className="font-medium">{settings.focalY}%</output>
                <input type="range" min="0" max="100" step="5" value={settings.focalY} aria-valuetext={`${settings.focalY}%`} disabled={busy} onChange={(event) => patchSettings({ focalY: event.target.value })} aria-label={_alloW2T("image_editor.ui.vertical_image_focus", "Vertical image focus")} className="mt-1 block min-h-11 w-full accent-fuchsia-700 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fuchsia-600 rounded" />
              </label>
              <div>
                <div className="text-xs font-black text-slate-700 mb-1">{_alloW2T("image_editor.ui.quick_focus", "Quick focus")}</div>
                <div className="flex flex-wrap gap-1.5" role="group" aria-label={_alloW2T("image_editor.ui.quick_focal_point_presets", "Quick focal point presets")}>
                  {focalPresets.map(preset => {
                    const active = settings.focalX === preset.focalX && settings.focalY === preset.focalY;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        disabled={busy}
                        aria-pressed={active}
                        onClick={() => patchSettings({ focalX: preset.focalX, focalY: preset.focalY }, 'Image focus set to ' + preset.label + '.')}
                        className={'min-h-11 rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors motion-reduce:transition-none disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fuchsia-600 ' + (active ? 'border-fuchsia-700 bg-fuchsia-700 text-white' : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50')}
                      >
                        {preset.label}
                      </button>
                    );
                  })}
                </div>
              </div>
              <button type="button" disabled={busy} onClick={() => { setSettings(normalizeImageAssetSettings({ mode: 'crop', aspect: settings.aspect })); announceEditor('Image focus centered and zoom reset.'); }} className="min-h-11 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-bold text-slate-700 hover:bg-slate-50 transition-colors motion-reduce:transition-none disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fuchsia-600">{_alloW2T("image_editor.ui.center_and_reset_zoom", "Center and reset zoom")}</button>
            </React.Fragment>
          )}
        </div>
      </div>

      <p role="status" aria-live="polite" aria-atomic="true" data-image-asset-live="true" className="sr-only">{liveStatus}</p>
      {error && <p role="alert" className="mt-3 rounded-xl border border-red-200 bg-red-50 p-3 text-sm font-bold text-red-800">{error}</p>}
      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" onClick={apply} disabled={busy} className="min-h-11 rounded-xl bg-fuchsia-700 px-4 py-2 text-sm font-black text-white hover:bg-fuchsia-800 transition-colors motion-reduce:transition-none disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fuchsia-600 focus-visible:ring-offset-2">{busy ? _alloW2T("image_editor.ui.preparing_image", "Preparing image…") : _alloW2T("image_editor.ui.use_edited_image", "Use edited image")}</button>
        <button type="button" onClick={() => { announceEditor('Image editing cancelled.'); if (typeof props.onCancel === 'function') props.onCancel(); }} disabled={busy} className="min-h-11 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-bold text-slate-700 hover:bg-slate-50 transition-colors motion-reduce:transition-none disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-500">{_alloW2T("image_editor.ui.cancel", "Cancel")}</button>
      </div>
    </section>
  );
}
