// Keep only portable speech provenance; imported lesson data cannot add fields
// to the delivery envelope through clip metadata.
function sanitizeWordSoundsAudioProvenance(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const out = { version: 1 };
  ['provider', 'engine', 'resolvedVoice', 'voice', 'language', 'model'].forEach(key => {
    if (Object.prototype.hasOwnProperty.call(value, key) && typeof value[key] === 'string' && value[key].length && value[key].length <= 120) out[key] = value[key];
  });
  if (['synthesized', 'recorded_bank', 'unknown', 'teacher_recording'].includes(value.source)) out.source = value.source;
  return Object.keys(out).length > 1 ? out : null;
}

// module_scope_extras_source.jsx — module-scope cleanup bundle (Round 4 Tier B)
//
// Three small, low-coupling items that have been sitting at module scope of
// AlloFlowANTI.txt through several extraction rounds:
//
//   1. Language utilities (L679-L749, ~70 lines)
//      - getSpeechLangCode(friendlyName) → BCP-47 code, e.g. "Spanish" → "es-ES"
//      - languageToTTSCode(friendlyName) → 2-letter ISO, e.g. "Spanish" → "es"
//      - isRtlLang(languageName) → boolean
//      - getContentDirection(languageName) → 'rtl' | 'ltr'
//
//   2. ErrorBoundary class (L1680-L1727, ~48 lines)
//      - React error boundary used throughout AlloFlow's component tree.
//      - Reads LanguageContext for translated strings.
//      - Renders an AlertCircle/RefreshCw "try again" panel on error.
//
//   3. Session asset sync (L1765-L1861, ~97 lines)
//      - uploadSessionAssets(appId, resources)  → swaps inline data:image refs
//        out for Firestore session_assets doc references; returns sanitized copy.
//      - hydrateSessionAssets(appId, resources) → reverse: fetches the docs
//        and patches the data: URIs back in.
//      - Used when sharing live sessions so the Firestore doc isn't enormous.
//
// All three are pure module-scope, no closures over AlloFlowContent state.
// Host shims rebind to module exports via the upgrade-hook pattern.

// ── 1. Language utilities ──

const getSpeechLangCode = (friendlyName) => {
    if (!friendlyName) return 'en-US';
    const raw = String(friendlyName).trim();
    const normalize = (str) => str.toLowerCase().trim();
    const input = normalize(raw);
    const map = {
        'english': 'en-US',
        'spanish': 'es-ES',
        'spanish (latin america)': 'es-419',
        'spanish (castilian)': 'es-ES',
        'french': 'fr-FR',
        'french (canadian)': 'fr-CA',
        'german': 'de-DE',
        'portuguese': 'pt-BR',
        'portuguese (brazil)': 'pt-BR',
        'portuguese (angola)': 'pt-AO',
        'portuguese (portugal)': 'pt-PT',
        'mandarin': 'zh-CN',
        'chinese': 'zh-CN',
        'chinese (mandarin)': 'zh-CN',
        'chinese (simplified)': 'zh-CN',
        'chinese (traditional)': 'zh-TW',
        'arabic': 'ar-SA',
        'vietnamese': 'vi-VN',
        'russian': 'ru-RU',
        'japanese': 'ja-JP',
        'italian': 'it-IT',
        'korean': 'ko-KR',
        'hindi': 'hi-IN',
        'dutch': 'nl-NL',
        'polish': 'pl-PL',
        'indonesian': 'id-ID',
        'turkish': 'tr-TR',
        'hebrew': 'he-IL',
        'swedish': 'sv-SE',
        'danish': 'da-DK',
        'norwegian': 'no-NO',
        'finnish': 'fi-FI',
        'icelandic': 'is-IS',
        'catalan': 'ca-ES',
        'greek': 'el-GR',
        'thai': 'th-TH',
        'czech': 'cs-CZ',
        'hungarian': 'hu-HU',
        'romanian': 'ro-RO',
        'ukrainian': 'uk-UA',
        'cantonese': 'zh-HK',
        'tagalog': 'fil-PH',
        'filipino': 'fil-PH',
        'bengali': 'bn-IN',
        'urdu': 'ur-PK',
        'malay': 'ms-MY',
        'swahili': 'sw-KE',
        'bulgarian': 'bg-BG',
        'croatian': 'hr-HR',
        'serbian': 'sr-RS',
        'slovak': 'sk-SK',
        'persian': 'fa-IR',
        'farsi': 'fa-IR',
        'tamil': 'ta-IN',
        'amharic': 'am-ET',
        'afrikaans': 'af-ZA',
        'kurdish': 'ku-TR',
        // 2026-07-12: languages that previously fell through to the 'en-US'
        // default — which silently ran ENGLISH speech recognition, TTS hints,
        // and (in Word Sounds) English G2P for these languages. Real codes let
        // every consumer make an honest per-language decision; unsupported
        // engines now fail visibly/fall back instead of pretending English.
        'somali': 'so-SO',
        'haitian creole': 'ht-HT',
        'haitian': 'ht-HT',
        'khmer': 'km-KH',
        'cambodian': 'km-KH',
        'lao': 'lo-LA',
        'burmese': 'my-MM',
        'myanmar': 'my-MM',
        'nepali': 'ne-NP',
        'marathi': 'mr-IN',
        'gujarati': 'gu-IN',
        'punjabi': 'pa-IN',
        'telugu': 'te-IN',
        'kannada': 'kn-IN',
        'malayalam': 'ml-IN',
        'sinhala': 'si-LK',
        'yoruba': 'yo-NG',
        'igbo': 'ig-NG',
        'hausa': 'ha-NG',
        'kinyarwanda': 'rw-RW',
        'kirundi': 'rn-BI',
        'lingala': 'ln-CD',
        'tigrinya': 'ti-ET',
        'oromo': 'om-ET',
        'mongolian': 'mn-MN',
        'hmong': 'hmn',
        'esperanto': 'eo',
        'latin': 'la',
        'pashto': 'ps-AF',
        'pushto': 'ps-AF',
        'dari': 'prs-AF',
        'georgian': 'ka-GE',
        'kazakh': 'kk-KZ',
        'armenian': 'hy-AM',
        'albanian': 'sq-AL',
        'macedonian': 'mk-MK',
        'acholi': 'ach-UG',
        'karen': 'kar-MM',
        'chin (hakha)': 'cnh-MM',
        'chin (falam)': 'cfm-MM',
        'maay maay': 'ymm-SO',
        'marshallese': 'mh-MH',
    };
    if (Object.prototype.hasOwnProperty.call(map, input)) return map[input];
    // Preserve real BCP-47 tags so "es" and "es-ES" do not silently
    // fall through to the English default (checked after friendly names so "Lao" -> "lo-LA").
    if (/^[A-Za-z]{2,3}(?:-[A-Za-z0-9]{2,8})*$/.test(raw)) {
        return raw.split('-').map((part, index) => {
            if (index === 0) return part.toLowerCase();
            if (/^[A-Za-z]{4}$/.test(part)) return part[0].toUpperCase() + part.slice(1).toLowerCase();
            if (/^(?:[A-Za-z]{2}|\d{3})$/.test(part)) return part.toUpperCase();
            return part.toLowerCase();
        }).join('-');
    }
    return 'en-US';
};
const languageToTTSCode = (friendlyName) => {
    const bcp47 = getSpeechLangCode(friendlyName);
    return bcp47.split('-')[0].toLowerCase();
};
const isRtlLang = (languageNameOrCode) => {
    if (!languageNameOrCode) return false;
    // Accept EITHER a BCP-47 code (the reliable signal — "ar", "fa-AF", "prs", "ckb") OR a free-text
    // language name, case-insensitively. BUGFIX (audit #12, 2026-06-15): the old check was an exact
    // case-sensitive English-name match, so "arabic", any language CODE, and Dari/Sindhi/Uyghur/
    // Divehi/Sorani all fell through to LTR — wrong text direction in the HTML download AND the
    // typeset tagged PDF for the Arabic-script/RTL languages AlloFlow's ELL/refugee users need.
    const s = String(languageNameOrCode).trim().toLowerCase();
    if (!s) return false;
    const code = s.split(/[-_]/)[0]; // BCP-47 primary subtag
    const rtlCodes = new Set(['ar', 'arc', 'he', 'iw', 'fa', 'prs', 'ur', 'ps', 'ku', 'ckb', 'sd', 'ug', 'yi', 'dv', 'syr', 'nqo']);
    if (rtlCodes.has(s) || rtlCodes.has(code)) return true;
    // Name path: WHOLE-WORD match so a substring like "manDARIn" can't false-trigger "dari".
    const rtlNames = new Set(['arabic', 'hebrew', 'persian', 'farsi', 'dari', 'urdu', 'kurdish', 'sorani',
        'pashto', 'pushto', 'yiddish', 'sindhi', 'uyghur', 'uighur', 'divehi', 'dhivehi', 'maldivian', 'aramaic', 'syriac']);
    return s.split(/[^a-z]+/).some((tok) => tok && rtlNames.has(tok));
};
const getContentDirection = (languageName) => {
    return isRtlLang(languageName) ? 'rtl' : 'ltr';
};

// ── 2. ErrorBoundary class ──
// LanguageContext is mirrored at window.AlloLanguageContext (build-script preamble
// aliases it). Icons resolved lazily via window.AlloIcons.

function _ensureErrorBoundaryA11yCss() {
  if (typeof document === 'undefined' || !document.head || typeof document.getElementById !== 'function' || typeof document.createElement !== 'function') return;
  if (document.getElementById('allo-error-boundary-a11y-css')) return;
  const st = document.createElement('style');
  st.id = 'allo-error-boundary-a11y-css';
  const SC = '[data-allo-error-boundary]';
  const RT = 'html[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) body';
  const DARK = ['html.dark body', 'html.theme-dark body', 'html[data-reading-theme="dark"] body', 'html body.dark', 'html body.theme-dark', 'html body[data-reading-theme="dark"]', 'html body .dark', 'html body .theme-dark', 'html body [data-reading-theme="dark"]'];
  const HC = ['html.theme-contrast body', 'html[data-reading-theme="highContrast"] body', 'html body.theme-contrast', 'html body[data-reading-theme="highContrast"]', 'html body .theme-contrast', 'html body [data-reading-theme="highContrast"]'];
  const on = (ps, suf) => ps.map((p) => `${p} ${SC}${suf}`).join(', ');
  st.textContent =
    '[data-allo-error-boundary] button,[data-allo-error-boundary] summary,[data-allo-error-boundary] a{touch-action:manipulation;}' +
    '[data-allo-error-boundary] button:focus-visible,[data-allo-error-boundary] summary:focus-visible,[data-allo-error-boundary] a:focus-visible{outline:2px solid #b91c1c !important;outline-offset:2px !important;}' +
    '@media (forced-colors: active){[data-allo-error-boundary]{background:Canvas !important;color:CanvasText !important;border:2px solid CanvasText !important;}[data-allo-error-boundary] button{background:ButtonFace !important;color:ButtonText !important;border:2px solid ButtonText !important;}[data-allo-error-boundary] button:focus-visible,[data-allo-error-boundary] summary:focus-visible,[data-allo-error-boundary] a:focus-visible{outline:2px solid Highlight !important;outline-offset:2px !important;}}' +
    '@media (prefers-reduced-motion: reduce){[data-allo-error-boundary],[data-allo-error-boundary] *,[data-allo-error-boundary] *::before,[data-allo-error-boundary] *::after{animation-duration:0.01ms !important;animation-iteration-count:1 !important;transition-duration:0.01ms !important;scroll-behavior:auto !important;}}' +
    '@media screen{' +
    `${RT} ${SC}{background:var(--allo-rt-surface,#faf5eb) !important;background-color:var(--allo-rt-surface,#faf5eb) !important;color:var(--allo-rt-fg,#1f2937) !important;border-color:var(--allo-rt-border,#cbd5e1) !important;}` +
    `${RT} ${SC} :where(div,details,pre):is([class*="bg-"],[style*="background"]){background:var(--allo-rt-surface-raised,#fffdf8) !important;background-color:var(--allo-rt-surface-raised,#fffdf8) !important;color:var(--allo-rt-fg,#1f2937) !important;}` +
    `${RT} ${SC} :where(h1,h2,h3,p,span,summary,pre,div):not(button *){color:var(--allo-rt-fg,#1f2937) !important;}` +
    `${RT} ${SC} button{background:#b91c1c !important;color:#ffffff !important;border:1px solid #991b1b !important;}` +
    `${on(DARK, '')}{background:#0f172a !important;background-color:#0f172a !important;color:#f1f5f9 !important;border:2px solid #ef4444 !important;color-scheme:dark;}` +
    `${on(DARK, ' .bg-red-100')}{background:#450a0a !important;color:#fecaca !important;}` +
    `${on(DARK, ' :where(h1,h2,h3,p,span,summary,pre,div):not(button *)')}{color:#f1f5f9 !important;}` +
    `${on(DARK, ' button')}{background:#b91c1c !important;color:#ffffff !important;border:1px solid #f87171 !important;}` +
    `${on(HC, '')},${on(HC, ' .bg-red-100')}{background:#000000 !important;background-color:#000000 !important;color:#ffffff !important;border:2px solid #ffff00 !important;color-scheme:dark;}` +
    `${on(HC, ' :where(h1,h2,h3,p,span,summary,pre,div)')}{color:#ffffff !important;}` +
    `${on(HC, ' button')}{background:#000000 !important;color:#ffff00 !important;border:2px solid #ffff00 !important;}` +
    `${on(HC, ' button *')}{color:#ffff00 !important;}` +
    `${on(HC, ' :focus-visible')}{outline:3px solid #ffff00 !important;outline-offset:2px !important;}` +
    '}';
  document.head.appendChild(st);
}
_ensureErrorBoundaryA11yCss();

class ErrorBoundary extends React.Component {
  static contextType = LanguageContext;
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }
  componentDidCatch(error, errorInfo) {
    console.error("ErrorBoundary caught an error:", error, errorInfo);
  }
  render() {
    const fallbackT = (key) => { const f = { 'errors.component_title': 'Something went wrong', 'errors.default_desc': 'This component encountered an error. Please try again.', 'errors.try_again': 'Try Again', 'common.refresh': 'Refresh', 'common.error_details': 'Error Details' }; return Object.prototype.hasOwnProperty.call(f, key) ? f[key] : key; };
    const t = (this.context && typeof this.context.t === 'function') ? this.context.t : fallbackT;
    if (this.state.hasError) {
      const safeErrorText = (() => {
        try {
          if (!this.state.error) return '';
          if (typeof this.state.error === 'string') return this.state.error;
          return String(this.state.error.message || this.state.error);
        } catch (_) {
          return 'Unknown error';
        }
      })();
      _ensureErrorBoundaryA11yCss();
      return (
        <div data-allo-error-boundary="true" className="w-full h-full min-h-[400px] flex flex-col items-center justify-center p-8 bg-red-50 border-2 border-red-200 rounded-xl text-center animate-in fade-in zoom-in duration-300 motion-reduce:animate-none relative z-50">
          <div className="bg-red-100 p-4 rounded-full text-red-700 mb-4 shadow-sm">
             <AlertCircle size={48} aria-hidden="true" />
          </div>
          <div role="alert" aria-live="assertive" aria-atomic="true">
            <h2 className="text-xl font-black text-red-900 mb-2">{this.props.title || t('errors.component_title')}</h2>
            <p className="text-sm text-red-800 mb-6 max-w-md font-medium leading-relaxed">
              {this.props.fallbackMessage || t('errors.default_desc')}
            </p>
          </div>
          <div className="flex gap-3">
              <button
                type="button"
                onClick={() => {
                    try {
                      if (typeof this.props.onRetry === 'function') this.props.onRetry();
                    } catch (retryErr) {
                      console.error('ErrorBoundary onRetry failed:', retryErr);
                    }
                    this.setState({ hasError: false, error: null });
                }}
                className="min-h-11 px-6 py-3 bg-red-700 hover:bg-red-800 text-white font-bold rounded-xl transition-colors motion-reduce:transition-none shadow-lg flex items-center gap-2 active:scale-95 motion-reduce:transform-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-700 focus-visible:ring-offset-2"
              >
                <RefreshCw size={16} aria-hidden="true" /> {this.props.retryLabel || t('errors.try_again')}
              </button>
          </div>
          {Boolean(this.state.error) && (
              <details className="mt-8 text-xs text-red-800 text-left max-w-sm">
                  <summary className="min-h-11 inline-flex items-center cursor-pointer font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-700 rounded">{t('common.error_details')}</summary>
                  <pre className="mt-2 whitespace-pre-wrap break-words">{safeErrorText}</pre>
              </details>
          )}
        </div>
      );
    }
    return this.props.children;
  }
}

// ── 3. Session asset sync ──
// Firestore deps (doc, db, setDoc, getDoc) are mirrored to window.* by the host;
// the build-script preamble aliases them as locals.

// Keep the resource index deliberately small. Firestore's hard document cap
// applies to the whole live-session document, not just resources; roster,
// poll, group, and presence state need room beside this manifest. Resource
// bodies and their media live in session_assets, so a smaller index has no
// effect on the student-facing resource size.
const SESSION_RESOURCE_INLINE_LIMIT = 256 * 1024;
const SESSION_RESOURCE_CHUNK_SIZE = 180 * 1024;
const SESSION_ASSET_WRITE_CONCURRENCY = 3;
const stripUndefinedForFirestore = (obj) => {
  if (obj === null || obj === void 0) return obj;
  if (Array.isArray(obj)) return obj.map((v) => v === void 0 ? null : stripUndefinedForFirestore(v));
  if (typeof obj === "object" && !(obj instanceof Date)) {
    return Object.fromEntries(
      Object.entries(obj).filter(([, v]) => v !== void 0).map(([k, v]) => [k, stripUndefinedForFirestore(v)])
    );
  }
  return obj;
};
const jsonByteLength = (value) => {
  const str = typeof value === "string" ? value : JSON.stringify(value);
  try {
    if (typeof TextEncoder !== "undefined") return new TextEncoder().encode(str).length;
  } catch (_) {
  }
  return str.length;
};
const hashStringForSessionAsset = (value) => {
  const str = typeof value === "string" ? value : JSON.stringify(value || "");
  let hash = 2166136261;
  for (let i = 0; i < str.length; i++) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(36);
};
const sanitizeSessionAssetIdPart = (value) => String(value || "x").replace(/[^a-zA-Z0-9_-]+/g, "_").slice(0, 80) || "x";
const makeSessionAssetId = (prefix, parts) => {
  if (Array.isArray(parts) && parts.length) {
    return [prefix].concat(parts.map(sanitizeSessionAssetIdPart)).join("_").slice(0, 420);
  }
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 11)}`;
};
const _resolveFirestoreDep = (name, localVal) => (typeof window !== "undefined" && window[name]) || localVal;
const _safeSessionJsonParse = (raw) => JSON.parse(raw, (k, v) => (k === "__proto__" || k === "constructor" || k === "prototype") ? undefined : v);
const getSessionAssetRef = (appId, assetId) => {
  if (typeof appId !== "string" || !/^[a-zA-Z0-9._-]{1,160}$/.test(appId) || appId === "." || appId === "..") {
    throw createSessionAssetHydrationError(assetId, "invalid-app-id");
  }
  if (typeof assetId !== "string" || !/^[a-zA-Z0-9_-]{1,420}$/.test(assetId)) {
    throw createSessionAssetHydrationError(assetId, "invalid-asset-id");
  }
  const docFn = _resolveFirestoreDep("doc", typeof doc !== "undefined" ? doc : null);
  const dbRef = _resolveFirestoreDep("db", typeof db !== "undefined" ? db : null);
  return docFn(dbRef, "artifacts", appId, "public", "data", "session_assets", assetId);
};
const getSessionAssetSecurityMetadata = (sessionCode) => {
  const ownerUid = typeof window !== "undefined" && window.__alloFirebase && window.__alloFirebase.auth && window.__alloFirebase.auth.currentUser && window.__alloFirebase.auth.currentUser.uid;
  const parentId = sanitizeSessionAssetIdPart(sessionCode);
  if (!ownerUid) throw new Error("Firebase Authentication must be ready before uploading session assets.");
  if (!sessionCode || parentId !== String(sessionCode)) throw new Error("A valid session or assignment ID is required for asset upload.");
  const parentKind = parentId.startsWith("HW-") ? "assignment" : "live";
  const now = new Date();
  const lifetimeMs = parentKind === "assignment" ? 30 * 24 * 60 * 60 * 1000 : 24 * 60 * 60 * 1000;
  return {
    ownerUid,
    parentId,
    parentKind,
    createdAt: now,
    expiresAt: new Date(now.getTime() + lifetimeMs)
  };
};
// Per-page-load memo of session_assets doc ids that already landed. ONLY
// valid for content-addressed ids (id derived from a hash of the payload) —
// mutable ids like res_*/manifest_* must never be memoized or a re-sync
// would skip their updated bodies. Entries are added per-doc on write
// success, so a partially-failed batch retries just the missing docs.
const _sessionAssetUploadMemo = new Set();
const _MAX_SESSION_ASSET_MEMO = 2000;
const _splitStringByUtf8Bytes = (text, maxBytes) => {
  const chunks = [];
  let start = 0;
  let bytes = 0;
  for (let i = 0; i < text.length; i++) {
    const cp = text.codePointAt(i);
    const charUnits = cp > 0xFFFF ? 2 : 1;
    const charBytes = cp <= 0x7F ? 1 : cp <= 0x7FF ? 2 : cp <= 0xFFFF ? 3 : 4;
    if (bytes + charBytes > maxBytes && i > start) {
      chunks.push(text.slice(start, i));
      start = i;
      bytes = 0;
    }
    bytes += charBytes;
    if (charUnits === 2) i++;
  }
  if (start < text.length || chunks.length === 0) chunks.push(text.slice(start));
  return chunks;
};
const enqueueChunkedStringAsset = (appId, assetId, kind, data, writeTasks, metadata = {}, options = {}) => {
  const memoWrites = !!options.contentAddressed;
  const pushSetDoc = (docId, payload) => {
    const memoKey = `${appId}|${docId}`;
    if (memoWrites && _sessionAssetUploadMemo.has(memoKey)) return;
    writeTasks.push(() => {
      const setDocFn = _resolveFirestoreDep("setDoc", typeof setDoc !== "undefined" ? setDoc : null);
      return Promise.resolve(setDocFn(getSessionAssetRef(appId, docId), payload)).then(() => {
        if (memoWrites) {
          if (_sessionAssetUploadMemo.size >= _MAX_SESSION_ASSET_MEMO) {
            const oldest = _sessionAssetUploadMemo.values().next().value;
            if (oldest !== undefined) _sessionAssetUploadMemo.delete(oldest);
          }
          _sessionAssetUploadMemo.add(memoKey);
        }
      });
    });
  };
  const text = typeof data === "string" ? data : JSON.stringify(data);
  if (jsonByteLength(text) > SESSION_RESOURCE_CHUNK_SIZE) {
    const chunkParts = _splitStringByUtf8Bytes(text, SESSION_RESOURCE_CHUNK_SIZE);
    const chunkIds = [];
    for (let idx = 0; idx < chunkParts.length; idx++) {
      const chunkId = `${assetId}_chunk_${chunkIds.length}`;
      chunkIds.push(chunkId);
      pushSetDoc(chunkId, stripUndefinedForFirestore({
        kind: `${kind}Chunk`,
        parent: assetId,
        index: chunkIds.length - 1,
        data: chunkParts[idx],
        ...metadata
      }));
    }
    pushSetDoc(assetId, stripUndefinedForFirestore({
      kind: `${kind}Chunks`,
      chunks: chunkIds,
      byteLength: jsonByteLength(text),
      ...metadata
    }));
  } else {
    pushSetDoc(assetId, stripUndefinedForFirestore({
      kind,
      data: text,
      byteLength: jsonByteLength(text),
      ...metadata
    }));
  }
};
const enqueueSessionResourceAsset = (appId, assetId, item, itemJson, writeTasks, metadata = {}) => {
  if (jsonByteLength(itemJson) > SESSION_RESOURCE_CHUNK_SIZE) {
    enqueueChunkedStringAsset(appId, assetId, "sessionResource", itemJson, writeTasks, {
      id: item && item.id,
      type: item && item.type,
      title: item && item.title,
      ...metadata
    });
  } else {
    writeTasks.push(() => {
      const setDocFn = _resolveFirestoreDep("setDoc", typeof setDoc !== "undefined" ? setDoc : null);
      return setDocFn(getSessionAssetRef(appId, assetId), stripUndefinedForFirestore({
        kind: "sessionResource",
        resource: item,
        byteLength: jsonByteLength(itemJson),
        ...metadata
      }));
    });
  }
};
const sanitizePortableAacImage = (value) => {
  if (typeof value !== "string") return null;
  if (/^data:image\/(?:png|jpe?g|webp|gif|avif);base64,[A-Za-z0-9+/]*={0,2}$/i.test(value)) return value;
  const match = value.match(/^data:image\/svg\+xml;base64,([A-Za-z0-9+/]*={0,2})$/i);
  if (!match || typeof atob !== "function") return null;
  try {
    const svg = atob(match[1]);
    if (!/<svg(?:\s|>)/i.test(svg)) return null;
    if (/<\s*(?:script|foreignObject|iframe|object|embed|link|style|image|audio|video|animate|set|use|a|feImage)\b/i.test(svg)
      || /<!\s*(?:DOCTYPE|ENTITY)\b|<\?xml-stylesheet\b/i.test(svg)
      || /[\s/>]on[a-z]+\s*=/i.test(svg)
      || /&#(?:x[0-9a-f]+|\d+);/i.test(svg)
      || /(?:href|xlink:href)\s*=\s*['"]\s*(?:https?:|\/\/|blob:|data:|javascript:|vbscript:)/i.test(svg)
      || /(?:url\s*\(|@import|javascript:|vbscript:|expression\s*\()/i.test(svg)) return null;
    return value;
  } catch (_) {
    return null;
  }
};
const _validatedPortablePreparedAudio = new WeakSet();
const sanitizePortableAacAudio = (audio, allowPrepared) => {
  if (!allowPrepared || !audio || typeof audio !== "object" || Array.isArray(audio) || audio.kind !== "prepared") return null;
  const data = typeof audio.data === "string" ? audio.data : "";
  const match = data.match(/^data:(audio\/(?:mpeg|mp3|mp4|aac|ogg|wav|webm|flac|x-wav));base64,[A-Za-z0-9+/]*={0,2}$/i);
  const mime = String(audio.mime || "").toLowerCase();
  if (!match || mime !== match[1].toLowerCase()) return null;
  const clean = { kind: "prepared", mime, data };
  if (audio.profile && typeof audio.profile === "object" && !Array.isArray(audio.profile)) {
    const profile = {};
    ["voice", "language", "provider", "engine", "model", "voiceResolverVersion"].forEach((key) => {
      const value = String(audio.profile[key] == null ? "" : audio.profile[key]).trim().slice(0, 80);
      if (value) profile[key] = value;
    });
    const rate = Number(audio.profile.synthesisRate);
    if (Number.isFinite(rate)) profile.synthesisRate = Math.max(0.25, Math.min(4, rate));
    if (Object.keys(profile).length) clean.profile = profile;
  }
  _validatedPortablePreparedAudio.add(clean);
  return clean;
};
const sanitizePortableAacResource = (item) => {
  if (!item || item.type !== "aac-board" || !item.data || typeof item.data !== "object") return item;
  const source = item.data;
  const privacy = source.metadata && source.metadata.privacy && typeof source.metadata.privacy === "object"
    ? source.metadata.privacy : {};
  const _safeCount = (v) => { const n = Number(v); return Number.isFinite(n) && n > 0 ? Math.floor(n) : 0; };
  let omittedImages = _safeCount(source.metadata && source.metadata.omittedNonportableImages);
  let omittedCustom = _safeCount(source.metadata && source.metadata.omittedCustomAudio);
  let omittedPrepared = _safeCount(source.metadata && source.metadata.omittedPreparedAudio);
  let preparedIncluded = false;
  const pages = (Array.isArray(source.pages) ? source.pages : []).slice(0, 12).map((page, pageIndex) => {
    const cells = (Array.isArray(page && page.cells) ? page.cells : []).slice(0, 64).map((cell, cellIndex) => {
      if (!cell || typeof cell !== "object") return null;
      const clean = {
        id: String(cell.id || "cell-" + (pageIndex + 1) + "-" + (cellIndex + 1)).slice(0, 96),
        index: Number.isFinite(Number(cell.index)) ? Math.max(0, Math.min(999, Math.round(Number(cell.index)))) : cellIndex,
        row: Number.isFinite(Number(cell.row)) ? Math.max(0, Math.min(99, Math.round(Number(cell.row)))) : 0,
        col: Number.isFinite(Number(cell.col)) ? Math.max(0, Math.min(99, Math.round(Number(cell.col)))) : 0,
        displayLabel: String(cell.displayLabel || "").slice(0, 160),
        vocalLabel: String(cell.vocalLabel || cell.displayLabel || "").slice(0, 240),
        originalLabel: String(cell.originalLabel || cell.displayLabel || "").slice(0, 160),
        description: String(cell.description || "").slice(0, 400),
        category: String(cell.category || "").slice(0, 80),
        image: sanitizePortableAacImage(cell.image),
      };
      if (cell.image && !clean.image) omittedImages += 1;
      if (cell.audio && cell.audio.kind === "custom") {
        omittedCustom += 1;
      } else if (cell.audio && cell.audio.kind === "prepared") {
        const audio = sanitizePortableAacAudio(cell.audio, privacy.preparedAudioIncluded === true);
        if (audio) {
          clean.audio = audio;
          preparedIncluded = true;
        } else {
          omittedPrepared += 1;
        }
      }
      return clean;
    }).filter(Boolean);
    return {
      id: String(page && page.id || "page-" + (pageIndex + 1)).slice(0, 96),
      title: String(page && page.title || "Page " + (pageIndex + 1)).slice(0, 160),
      cols: Number.isFinite(Number(page && page.cols)) ? Math.max(1, Math.min(12, Math.round(Number(page.cols)))) : 4,
      cells,
    };
  });
  return {
    id: item.id,
    type: item.type,
    title: item.title,
    data: {
      format: source.format,
      version: source.version,
      exportedAt: String(source.exportedAt || "").slice(0, 80),
      board: source.board && typeof source.board === "object" ? {
        id: String(source.board.id || "board").slice(0, 96),
        title: String(source.board.title || "AAC Board").slice(0, 160),
        locale: String(source.board.locale || "en-US").slice(0, 40),
        direction: source.board.direction === "rtl" ? "rtl" : "ltr",
      } : null,
      pages,
      metadata: {
        privacy: { customAudioIncluded: false, preparedAudioIncluded: preparedIncluded },
        omittedNonportableImages: omittedImages,
        omittedCustomAudio: omittedCustom,
        omittedPreparedAudio: omittedPrepared,
        warnings: Array.isArray(source.metadata && source.metadata.warnings)
          ? source.metadata.warnings.map((warning) => String(warning).slice(0, 240)).filter(Boolean).slice(0, 20) : [],
      },
    },
  };
};
const stripUnsafeLiveSessionFields = (value, keyName = "", options = {}, seen = new WeakSet()) => {
  if (value == null) return value;
  const isValidatedPrepared = typeof value === "object" && _validatedPortablePreparedAudio.has(value);
  const allowPreparedAudio = options.allowPreparedAudio === true || isValidatedPrepared;
  if (typeof value === "string") {
    if (/^(audioRecording|rawAudio|voiceClip|recording|karaokeStudentAudio)$/i.test(keyName)
      || (/^data:audio/i.test(value) && !allowPreparedAudio)) return null;
    return value;
  }
  if (typeof value === "object" && !(value instanceof Date)) {
    if (seen.has(value)) return null;
    seen.add(value);
  }
  if (Array.isArray(value)) return value.map((entry) => stripUnsafeLiveSessionFields(entry, keyName, options, seen));
  if (typeof value === "object" && !(value instanceof Date)) {
    const out = {};
    Object.keys(value).forEach((key) => {
      // The reference/teacher lane may contain vetted generated or teacher-
      // recorded clips. The student lane is private human work and must never
      // enter a class-wide asset, even though both lanes share the resource
      // object on the teacher device.
      if (/^(audioRecording|rawAudio|voiceClip|recording|mimeType|karaokeStudentAudio)$/i.test(key)
        || key === "__alloPortablePreparedAudio") return;
      const childVal = value[key];
      const childOptions = (key === "audio" && childVal && typeof childVal === "object" && _validatedPortablePreparedAudio.has(childVal))
        ? { ...options, allowPreparedAudio: true } : options;
      out[key] = stripUnsafeLiveSessionFields(childVal, key, childOptions, seen);
    });
    return out;
  }
  return value;
};
const compactLargeSessionResources = (appId, resources, writeTasks, options = {}) => {
  let resourcesJson = "";
  try {
    resourcesJson = JSON.stringify(resources);
  } catch (_) {
    return resources;
  }
  const shouldExternalize = options.alwaysExternalize || jsonByteLength(resourcesJson) > SESSION_RESOURCE_INLINE_LIMIT;
  if (!shouldExternalize) {
    return resources;
  }
  console.log("[SESSION DEBUG] Storing live-session resource bodies as refs outside the session doc.");
  const sessionCode = options.sessionCode || "session";
  const securityMetadata = options.securityMetadata || {};
  const manifest = resources.map((item, index) => {
    let itemJson = "";
    try {
      itemJson = JSON.stringify(item);
    } catch (_) {
      itemJson = JSON.stringify({
        id: item && item.id,
        type: item && item.type,
        title: item && item.title,
        data: item && item.data
      });
    }
    const itemHash = hashStringForSessionAsset(itemJson);
    const assetId = makeSessionAssetId("res", [sessionCode, index, item && item.id || item && item.type || "resource"]);
    enqueueSessionResourceAsset(appId, assetId, item, itemJson, writeTasks, securityMetadata);
    return stripUndefinedForFirestore({
      // Manifest fields are identifiers only. In particular, never copy
      // resource meta here: some generators attach previews or audio maps
      // there, which would put binary payload back into the session document.
      id: String(item && item.id || assetId).slice(0, 240),
      type: String(item && item.type || "resource").slice(0, 80),
      title: String(item && item.title || "").slice(0, 180),
      __alloResourceRef: assetId,
      __alloResourceBytes: jsonByteLength(itemJson),
      __alloResourceHash: itemHash,
      __alloResourceIndex: index
    });
  });
  let manifestJson = "";
  try {
    manifestJson = JSON.stringify(manifest);
  } catch (_) {
    return manifest;
  }
  if (jsonByteLength(manifestJson) <= SESSION_RESOURCE_INLINE_LIMIT) {
    return manifest;
  }
  const manifestHash = hashStringForSessionAsset(manifestJson);
  const manifestId = makeSessionAssetId("manifest", [sessionCode, manifestHash]);
  enqueueChunkedStringAsset(appId, manifestId, "sessionResourcesManifest", manifestJson, writeTasks, {
    count: manifest.length,
    hash: manifestHash,
    ...securityMetadata
  });
  return [stripUndefinedForFirestore({
    id: manifestId,
    type: "session-resources-manifest",
    title: "Live session resources",
    __alloResourcesManifestRef: manifestId,
    __alloResourceCount: manifest.length,
    __alloResourcesManifestHash: manifestHash,
    __alloResourceBytes: jsonByteLength(manifestJson)
  })];
};
const runFirestoreWriteTasks = async (writeTasks, concurrency = SESSION_ASSET_WRITE_CONCURRENCY) => {
  if (!Array.isArray(writeTasks) || writeTasks.length === 0) return;
  const safeConcurrency = Number.isFinite(Number(concurrency)) ? Math.floor(Number(concurrency)) : SESSION_ASSET_WRITE_CONCURRENCY;
  const workerCount = Math.max(1, Math.min(safeConcurrency, writeTasks.length));
  let nextIndex = 0;
  const workers = Array.from({ length: workerCount }, async () => {
    while (nextIndex < writeTasks.length) {
      const task = writeTasks[nextIndex++];
      await task();
    }
  });
  await Promise.all(workers);
};

const uploadSessionAssets = async (appId, resources, sessionCode) => {
  console.log("[SESSION DEBUG] uploadSessionAssets called, resources:", resources?.length);
  if (!resources || !Array.isArray(resources)) return;
  try {
    resources.forEach((r, i) => {
      try {
        structuredClone(r);
      } catch (cloneErr) {
        // Type only: a resource title can name a student.
        console.error(`[SESSION DEBUG] Resource ${i} (${r?.type}) CANNOT be cloned:`, cloneErr?.message);
        if (r && typeof r === "object") {
          Object.keys(r).forEach((key) => {
            try {
              structuredClone(r[key]);
            } catch (keyErr) {
              console.error(`[SESSION DEBUG]   Key "${key}" is NOT cloneable:`, keyErr?.message, typeof r[key]);
              if (key === "data" && r[key] && typeof r[key] === "object") {
                Object.keys(r[key]).forEach((subKey) => {
                  try {
                    structuredClone(r[key][subKey]);
                  } catch (subErr) {
                    console.error(`[SESSION DEBUG]     data.${subKey} is NOT cloneable:`, subErr?.message, typeof r[key][subKey]);
                  }
                });
              }
            }
          });
        }
      }
    });
  } catch (preCheckErr) {
    console.error("[SESSION DEBUG] Pre-check error:", preCheckErr);
  }
  const securityMetadata = getSessionAssetSecurityMetadata(sessionCode);
  // Only Word Sounds needs HostHandlers. Wait through the loader's mirror
  // retry and fail before writing anything if preparation is unavailable.
  if (resources.some(item => item?.type === 'word-sounds') && !window.AlloModules?.WordSoundsReadiness) {
    window.__alloPromoteModule?.('HostHandlers');
    if (window.__alloModuleRegistry?.HostHandlers?.status === 'pending') {
      await new Promise(resolve => {
        const finish = () => {
          clearTimeout(timeout);
          window.removeEventListener('alloflow:module-registry-changed', check);
          resolve();
        };
        const check = () => {
          if (window.AlloModules?.WordSoundsReadiness || window.__alloModuleRegistry?.HostHandlers?.status !== 'pending') finish();
        };
        const timeout = setTimeout(finish, 65000);
        window.addEventListener('alloflow:module-registry-changed', check);
        check();
      });
    }
  }
  const portableResources = resources.map((item) => {
    if (!item || item.type !== "word-sounds") return sanitizePortableAacResource(item);
    const readiness = typeof window !== "undefined" && window.AlloModules && window.AlloModules.WordSoundsReadiness;
    if (!readiness || typeof readiness.portable !== "function") throw new Error("Word Sounds audio preparation is unavailable. Reload and retry.");
    return readiness.portable(item);
  });
  const safeResources = structuredClone(stripUnsafeLiveSessionFields(portableResources));
  portableResources.forEach((item, index) => {
    const readiness = typeof window !== "undefined" && window.AlloModules && window.AlloModules.WordSoundsReadiness;
    if (item?.type === 'word-sounds' && typeof readiness?.restoreReviewedSyllables === 'function') {
      readiness.restoreReviewedSyllables(item, safeResources[index]);
    }
  });
  portableResources.forEach((item, index) => {
    if (!item || item.type !== "word-sounds") return;
    ["wsPreloadedWords", "data"].forEach((layout) => {
      if (!Array.isArray(item[layout]) || !Array.isArray(safeResources[index]?.[layout])) return;
      item[layout].forEach((word, wordIndex) => {
        const assets = word?._ttsAssets;
        const target = safeResources[index][layout][wordIndex];
        if (!assets || !target || typeof target !== "object") return;
        ["__proto__", "constructor", "prototype"].forEach((key) => {
          if (!Object.prototype.hasOwnProperty.call(assets, key)) return;
          if (!assets[key] || typeof assets[key] !== "object") return;
          if (!target._ttsAssets || typeof target._ttsAssets !== "object" || Array.isArray(target._ttsAssets)) target._ttsAssets = Object.create(null);
          Object.defineProperty(target._ttsAssets, key, { value: { mime: assets[key].mime, base64: assets[key].base64, ...(sanitizeWordSoundsAudioProvenance(assets[key].provenance) ? { provenance: sanitizeWordSoundsAudioProvenance(assets[key].provenance) } : {}) }, enumerable: true, configurable: true, writable: true });
        });
      });
    });
  });
  const writeTasks = [];
  const processField = (obj, key, assetSeed) => {
    if (!obj || typeof obj !== "object") return;
    const val = obj[key];
    if (val && typeof val === "string" && val.startsWith("data:image")) {
      const assetId = makeSessionAssetId("img", assetSeed.concat([key, hashStringForSessionAsset(val)]));
      obj[key] = `ref::${assetId}`;
      // Ids embed a content hash, so re-syncs can skip docs already written.
      enqueueChunkedStringAsset(appId, assetId, "sessionImage", val, writeTasks, securityMetadata, { contentAddressed: true });
    }
  };
  // Externalize a large JSON map (e.g. a Word Sounds portable audio pack)
  // as ONE content-hashed chunked asset. Keeps megabytes of stable media
  // out of the resource body, which is re-uploaded on every history sync.
  const processJsonField = (obj, key, prefix, sessionSeed) => {
    const val = obj && obj[key];
    if (!val || typeof val !== "object" || Array.isArray(val)) return;
    let json = "";
    try {
      json = JSON.stringify(val);
    } catch (_) {
      return;
    }
    if (jsonByteLength(json) <= 2048) return;
    const assetId = makeSessionAssetId(prefix, [sessionSeed, hashStringForSessionAsset(json)]);
    obj[key] = `jsonref::${assetId}`;
    enqueueChunkedStringAsset(appId, assetId, "sessionJson", json, writeTasks, securityMetadata, { contentAddressed: true });
  };
  safeResources.forEach((item, index) => {
    if (!item || typeof item !== "object") return;
    const seed = [sessionCode || "session", index, item.id || item.type || "resource"];
    if (item.type === "image" && item.data) {
      processField(item.data, "imageUrl", seed);
    }
    if (item.type === "glossary" && Array.isArray(item.data)) {
      item.data.forEach((term, termIndex) => {
        processField(term, "image", seed.concat(["term", termIndex]));
      });
    }
    if (item.type === "memory-aid" && item.data && Array.isArray(item.data.cards)) {
      item.data.cards.forEach((card, cardIndex) => {
        if (card && typeof card === "object") processField(card, "visualImage", seed.concat(["card", cardIndex]));
      });
    }
    if (item.type === "adventure" && item.data) {
      processField(item.data, "sceneImage", seed);
      if (item.data.snapshot && typeof item.data.snapshot === "object") {
        processField(item.data.snapshot, "sceneImage", seed.concat(["snapshot"]));
        if (Array.isArray(item.data.snapshot.inventory)) {
          item.data.snapshot.inventory.forEach((inv, invIndex) => {
            if (inv && typeof inv === "object") processField(inv, "image", seed.concat(["snapshot", "inventory", invIndex]));
          });
        }
      }
      if (Array.isArray(item.data.inventory)) {
        item.data.inventory.forEach((inv, invIndex) => processField(inv, "image", seed.concat(["inventory", invIndex])));
      }
    }
    if (item.type === "persona" && Array.isArray(item.data)) {
      item.data.forEach((p, personaIndex) => processField(p, "avatarUrl", seed.concat(["persona", personaIndex])));
    }
    if (item.type === "word-sounds" && Array.isArray(item.data)) {
      item.data.forEach((wordItem, wordIndex) => {
        if (!wordItem || typeof wordItem !== "object") return;
        processField(wordItem, "image", seed.concat(["word", wordIndex]));
        processJsonField(wordItem, "_ttsAssets", "wsaudio", sessionCode || "session");
        processJsonField(wordItem, "_decodingAssets", "wsimg", sessionCode || "session");
        processJsonField(wordItem, "_aacAssets", "wsaac", sessionCode || "session");
      });
    }
  });
  const firestoreResources = stripUndefinedForFirestore(safeResources);
  const resourcesForSessionDoc = compactLargeSessionResources(appId, firestoreResources, writeTasks, { alwaysExternalize: true, sessionCode, securityMetadata });
  await runFirestoreWriteTasks(writeTasks);
  return resourcesForSessionDoc;
};
const SESSION_ASSET_READ_ATTEMPTS = 3;
const SESSION_ASSET_RETRY_BASE_MS = 120;
const waitForSessionAssetRetry = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const createSessionAssetHydrationError = (assetId, reason, cause) => {
  const error = new Error('Live session resource is temporarily unavailable.');
  error.name = 'SessionAssetHydrationError';
  error.code = 'session-asset-unavailable';
  error.assetId = String(assetId || '').slice(0, 160);
  error.reason = String(reason || 'unavailable').slice(0, 80);
  if (cause) error.cause = cause;
  return error;
};
const getSessionAssetSnapshotWithRetry = async (appId, assetId, options = {}) => {
  const attempts = Math.max(1, Math.min(5, Math.round(Number(options.attempts) || SESSION_ASSET_READ_ATTEMPTS)));
  let lastError = null;
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      const getDocFn = _resolveFirestoreDep("getDoc", typeof getDoc !== "undefined" ? getDoc : null);
      const snap = await getDocFn(getSessionAssetRef(appId, assetId));
      if (snap && snap.exists()) return snap;
      lastError = createSessionAssetHydrationError(assetId, 'missing');
    } catch (error) {
      lastError = createSessionAssetHydrationError(assetId, 'read-failed', error);
    }
    if (attempt < attempts) await waitForSessionAssetRetry(SESSION_ASSET_RETRY_BASE_MS * attempt);
  }
  throw lastError || createSessionAssetHydrationError(assetId, 'unavailable');
};
const MAX_SESSION_ASSET_CHUNKS = 256;
const loadChunkedAssetString = async (appId, payload) => {
  if (!payload || !Array.isArray(payload.chunks) || payload.chunks.length === 0) {
    throw createSessionAssetHydrationError('', 'invalid-chunk-manifest');
  }
  if (payload.chunks.length > MAX_SESSION_ASSET_CHUNKS) {
    throw createSessionAssetHydrationError('', 'chunk-manifest-too-large');
  }
  const chunkSnaps = await Promise.all(payload.chunks.map((chunkId) => getSessionAssetSnapshotWithRetry(appId, chunkId)));
  return chunkSnaps.map((chunkSnap, index) => {
    const data = (chunkSnap.data() || {}).data;
    if (typeof data !== 'string') throw createSessionAssetHydrationError(payload.chunks[index], 'invalid-chunk');
    return data;
  }).join('');
};
const hydrateResourcesManifest = async (appId, resources) => {
  const source = Array.isArray(resources) ? resources : [];
  const expanded = [];
  for (const item of source) {
    if (!item || typeof item !== 'object' || !item.__alloResourcesManifestRef) {
      expanded.push(item);
      continue;
    }
    const manifestId = item.__alloResourcesManifestRef;
    const manifestSnap = await getSessionAssetSnapshotWithRetry(appId, manifestId);
    const payload = manifestSnap.data() || {};
    let manifestJson = '';
    if (payload.kind === 'sessionResourcesManifest' && typeof payload.data === 'string') {
      manifestJson = payload.data;
    } else if (payload.kind === 'sessionResourcesManifestChunks' && Array.isArray(payload.chunks)) {
      manifestJson = await loadChunkedAssetString(appId, payload);
    }
    if (!manifestJson) throw createSessionAssetHydrationError(manifestId, 'invalid-manifest');
    let manifestItems;
    try { manifestItems = _safeSessionJsonParse(manifestJson); }
    catch (error) { throw createSessionAssetHydrationError(manifestId, 'invalid-manifest-json', error); }
    if (!Array.isArray(manifestItems)) throw createSessionAssetHydrationError(manifestId, 'invalid-manifest-shape');
    expanded.push(...manifestItems);
  }
  return expanded;
};
const hydrateSessionAssets = async (appId, resources) => {
  const manifestResources = await hydrateResourcesManifest(appId, resources);
  const hydrated = structuredClone(manifestResources);
  await Promise.all(hydrated.map(async (item, index) => {
    if (!item || typeof item !== 'object' || !item.__alloResourceRef) return;
    const resourceId = item.__alloResourceRef;
    const snap = await getSessionAssetSnapshotWithRetry(appId, resourceId);
    const payload = snap.data() || {};
    if (payload.kind === 'sessionResource' && payload.resource) {
      hydrated[index] = payload.resource;
      return;
    }
    if (payload.kind === 'sessionResourceChunks' && Array.isArray(payload.chunks)) {
      const json = await loadChunkedAssetString(appId, payload);
      try { hydrated[index] = _safeSessionJsonParse(json); }
      catch (error) { throw createSessionAssetHydrationError(resourceId, 'invalid-resource-json', error); }
      return;
    }
    throw createSessionAssetHydrationError(resourceId, 'invalid-resource');
  }));
  const fetchPromises = [];
  const restoreField = (obj, key) => {
    if (!obj || typeof obj !== 'object') return;
    const val = obj[key];
    if (val && typeof val === 'string' && val.startsWith('ref::')) {
      const assetId = val.slice('ref::'.length);
      fetchPromises.push((async () => {
        const snap = await getSessionAssetSnapshotWithRetry(appId, assetId);
        const payload = snap.data() || {};
        const restored = payload.kind === 'sessionImageChunks' && Array.isArray(payload.chunks)
          ? await loadChunkedAssetString(appId, payload)
          : payload.data;
        if (typeof restored !== 'string') throw createSessionAssetHydrationError(assetId, 'invalid-image');
        obj[key] = restored;
      })());
    }
  };
  const restoreJsonField = (obj, key) => {
    const val = obj && obj[key];
    if (val && typeof val === 'string' && val.startsWith('jsonref::')) {
      const assetId = val.slice('jsonref::'.length);
      fetchPromises.push((async () => {
        const snap = await getSessionAssetSnapshotWithRetry(appId, assetId);
        const payload = snap.data() || {};
        const json = Array.isArray(payload.chunks) ? await loadChunkedAssetString(appId, payload) : payload.data;
        if (typeof json !== 'string') throw createSessionAssetHydrationError(assetId, 'invalid-json-asset');
        try { obj[key] = _safeSessionJsonParse(json); }
        catch (error) { throw createSessionAssetHydrationError(assetId, 'invalid-json-asset', error); }
      })());
    }
  };
  hydrated.forEach((item) => {
    if (!item || typeof item !== 'object') return;
    if (item.type === 'image' && item.data) restoreField(item.data, 'imageUrl');
    if (item.type === 'glossary' && Array.isArray(item.data)) item.data.forEach((term) => restoreField(term, 'image'));
    // Mirrors uploadSessionAssets; without it students got a ref:: string as the picture.
    if (item.type === 'memory-aid' && item.data && Array.isArray(item.data.cards)) item.data.cards.forEach((card) => {
      if (card && typeof card === 'object') restoreField(card, 'visualImage');
    });
    if (item.type === 'adventure' && item.data) {
      restoreField(item.data, 'sceneImage');
      if (item.data.snapshot && typeof item.data.snapshot === 'object') {
        restoreField(item.data.snapshot, 'sceneImage');
        if (Array.isArray(item.data.snapshot.inventory)) item.data.snapshot.inventory.forEach((inv) => {
          if (inv && typeof inv === 'object') restoreField(inv, 'image');
        });
      }
      if (Array.isArray(item.data.inventory)) item.data.inventory.forEach((inv) => restoreField(inv, 'image'));
    }
    if (item.type === 'persona' && Array.isArray(item.data)) item.data.forEach((persona) => restoreField(persona, 'avatarUrl'));
    if (item.type === 'word-sounds' && Array.isArray(item.data)) {
      item.data.forEach((wordItem) => {
        if (!wordItem || typeof wordItem !== 'object') return;
        restoreField(wordItem, 'image');
        restoreJsonField(wordItem, '_ttsAssets');
        restoreJsonField(wordItem, '_decodingAssets');
        restoreJsonField(wordItem, '_aacAssets');
      });
    }
  });
  await Promise.all(fetchPromises);
  return hydrated;
};
