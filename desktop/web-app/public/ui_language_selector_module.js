(function() {
'use strict';
if (typeof window === 'undefined') return;
if (window.AlloModules && window.AlloModules.UILanguageSelector) { console.log('[CDN] UiLanguageSelectorModule already loaded, skipping'); return; }
var React = window.React;
if (!React) { console.error('[UiLanguageSelector] React not found on window'); return; }
var LanguageContext = window.AlloLanguageContext;
var useState = React.useState;
var useRef = React.useRef;
var useContext = React.useContext;
var useEffect = React.useEffect;
var _lazyIcon = function (name) {
  return function (props) {
    var I = typeof window !== 'undefined' && window.AlloIcons && window.AlloIcons[name];
    return I ? React.createElement(I, props) : null;
  };
};
var Globe = _lazyIcon('Globe');
var RefreshCw = _lazyIcon('RefreshCw');
var FolderOpen = _lazyIcon('FolderOpen');
var Download = _lazyIcon('Download');
var ArrowRight = _lazyIcon('ArrowRight');
const _UI_LANGUAGE_SELECTOR_A11Y_CSS = `
[data-ui-language-selector="true"] :where(button, a, summary, input, select, textarea, label) {
  touch-action: manipulation;
}
[data-ui-language-selector="true"] :where(button, a, summary, input, select, textarea, [tabindex]):focus-visible {
  outline: 2px solid #4f46e5;
  outline-offset: 2px;
}
@media (forced-colors: active) {
  [data-ui-language-selector="true"] :focus-visible {
    outline: 2px solid Highlight !important;
    outline-offset: 2px !important;
  }
}
@media (prefers-reduced-motion: reduce) {
  [data-ui-language-selector="true"],
  [data-ui-language-selector="true"] * {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
@media print {
  [data-ui-language-selector="true"],
  div.fixed:has(> [data-ui-language-selector="true"]) {
    display: none !important;
  }
}
@media screen {
  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) [data-ui-language-selector="true"]:is([class*="bg-"]),
  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) [data-ui-language-selector="true"] :where(div,section,span,p,label)[class*="bg-"]:not([class*="bg-indigo-6"]):not([class*="bg-indigo-7"]) {
    background-color: var(--allo-rt-surface, #faf3e0) !important;
    color: var(--allo-rt-fg, #1f2937) !important;
    border-color: var(--allo-rt-border, #d6cbb3) !important;
  }
  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) [data-ui-language-selector="true"] :where([class*="text-slate-"],[class*="text-gray-"],[class*="text-indigo-"]):not(.text-white) {
    color: var(--allo-rt-fg, #1f2937) !important;
  }
  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) [data-ui-language-selector="true"] :where(button,input,select) {
    background-color: var(--allo-rt-surface-raised, #f4ead1) !important;
    color: var(--allo-rt-fg, #1f2937) !important;
    border-color: var(--allo-rt-border, #94a3b8) !important;
  }
  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) [data-ui-language-selector="true"] :is(button[class*="bg-indigo-6"],button[class*="bg-indigo-7"]) {
    background-color: #4338ca !important;
    color: #ffffff !important;
    border-color: #4338ca !important;
  }
  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-ui-language-selector="true"]:is([class*="bg-"]),
  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-ui-language-selector="true"] :where(div,section,span,p,label)[class*="bg-"]:not([class*="bg-indigo-6"]):not([class*="bg-indigo-7"]) {
    background-color: #0f172a !important;
    color: #f1f5f9 !important;
    border-color: #334155 !important;
  }
  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-ui-language-selector="true"] :where([class*="text-slate-"],[class*="text-gray-"],[class*="text-indigo-"]):not(.text-white) {
    color: #e2e8f0 !important;
  }
  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-ui-language-selector="true"] :where(button,input,select) {
    background-color: #1e293b !important;
    color: #f8fafc !important;
    border-color: #475569 !important;
  }
  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-ui-language-selector="true"] :is(button[class*="bg-indigo-6"],button[class*="bg-indigo-7"]) {
    background-color: #4338ca !important;
    color: #ffffff !important;
    border-color: #818cf8 !important;
  }
  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-ui-language-selector="true"] :focus-visible {
    outline: 2px solid #93c5fd !important;
    outline-offset: 2px !important;
  }
  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-ui-language-selector="true"]:is([class*="bg-"]),
  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-ui-language-selector="true"] :where(div,section,span,p,label)[class*="bg-"] {
    background-color: #000000 !important;
    color: #ffffff !important;
    border: 2px solid #ffff00 !important;
  }
  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-ui-language-selector="true"] :where(span,p,label,div) {
    color: #ffffff !important;
  }
  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-ui-language-selector="true"] :where(input,select) {
    background-color: #000000 !important;
    color: #ffffff !important;
    border: 2px solid #ffff00 !important;
  }
  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-ui-language-selector="true"] button {
    background-color: #000000 !important;
    color: #ffff00 !important;
    border: 2px solid #ffff00 !important;
  }
  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-ui-language-selector="true"] button * {
    color: #ffff00 !important;
  }
  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-ui-language-selector="true"] :is(button[class*="bg-indigo-6"],button[class*="bg-indigo-7"]) {
    background-color: #ffff00 !important;
    color: #000000 !important;
  }
  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-ui-language-selector="true"] :is(button[class*="bg-indigo-6"],button[class*="bg-indigo-7"]) * {
    color: #000000 !important;
  }
  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-ui-language-selector="true"] :focus-visible {
    outline: 3px solid #ffff00 !important;
    outline-offset: 2px !important;
  }
}
`;
const _ensureUiLanguageSelectorA11yCss = () => {
  if (typeof document === "undefined" || !document.head || typeof document.getElementById !== "function" || typeof document.createElement !== "function") return;
  if (document.getElementById("allo-ui-language-selector-a11y-css")) return;
  const s = document.createElement("style");
  s.id = "allo-ui-language-selector-a11y-css";
  s.textContent = _UI_LANGUAGE_SELECTOR_A11Y_CSS;
  document.head.appendChild(s);
};
try {
  _ensureUiLanguageSelectorA11yCss();
} catch (_) {
}
const UiLanguageSelector = (props = {}) => {
  const _langCtx = typeof window !== "undefined" && window.AlloLanguageContext || LanguageContext;
  const { t, currentUiLanguage, appliedUiLanguage, languageLoadState, setUiLanguage, isTranslating, progress, statusMessage, regenerateLanguage, exportLanguagePack, importLanguagePack } = (_langCtx ? useContext(_langCtx) : null) || {};
  const [manualInput, setManualInput] = useState("");
  const [unavailableLanguage, setUnavailableLanguage] = useState("");
  const displayedLanguage = appliedUiLanguage || currentUiLanguage;
  const languageTag = (name) => {
    try {
      const code = window.AlloFlowLang?.bcp47Full?.(name);
      return code === "en-US" && name !== "English" ? void 0 : code;
    } catch (_) {
      return void 0;
    }
  };
  const languageCopy = (key, fallback) => {
    try {
      const value = typeof t === "function" ? t(key) : "";
      return typeof value === "string" && value.trim() && value !== key ? value : fallback;
    } catch (_) {
      return fallback;
    }
  };
  const FALLBACK_LANGUAGE_OPTIONS = [
    { value: "English", endonym: "English" },
    { value: "Acholi", endonym: "Leb Acholi", provenance: "partial-draft" },
    { value: "Amharic", endonym: "\u12A0\u121B\u122D\u129B", provenance: "ai-drafted" },
    { value: "Arabic", endonym: "\u0627\u0644\u0639\u0631\u0628\u064A\u0629", provenance: "ai-drafted" },
    { value: "Bengali", endonym: "\u09AC\u09BE\u0982\u09B2\u09BE", provenance: "ai-drafted" },
    { value: "Burmese", endonym: "\u1019\u103C\u1014\u103A\u1019\u102C", provenance: "ai-drafted" },
    { value: "Chin (Falam)", endonym: "Laiholh (Falam)", provenance: "partial-draft" },
    { value: "Chin (Hakha)", endonym: "Laiholh (Hakha)", provenance: "partial-draft" },
    { value: "Chinese (Simplified)", endonym: "\u7B80\u4F53\u4E2D\u6587", provenance: "ai-drafted" },
    { value: "Chinese (Traditional)", endonym: "\u7E41\u9AD4\u4E2D\u6587", provenance: "ai-drafted" },
    { value: "Dari", endonym: "\u062F\u0631\u06CC", provenance: "ai-drafted" },
    { value: "Dutch", endonym: "Nederlands", provenance: "ai-drafted" },
    { value: "Esperanto", endonym: "Esperanto", provenance: "ai-drafted" },
    { value: "Farsi", endonym: "\u0641\u0627\u0631\u0633\u06CC", provenance: "ai-drafted" },
    { value: "French", endonym: "Fran\xE7ais", provenance: "ai-drafted" },
    { value: "French (Canadian)", endonym: "Fran\xE7ais (Canada)", provenance: "ai-drafted" },
    { value: "German", endonym: "Deutsch", provenance: "ai-drafted" },
    { value: "Greek", endonym: "\u0395\u03BB\u03BB\u03B7\u03BD\u03B9\u03BA\u03AC", provenance: "ai-drafted" },
    { value: "Gujarati", endonym: "\u0A97\u0AC1\u0A9C\u0AB0\u0ABE\u0AA4\u0AC0", provenance: "ai-drafted" },
    { value: "Haitian Creole", endonym: "Krey\xF2l Ayisyen", provenance: "ai-drafted" },
    { value: "Hausa", endonym: "Hausa", provenance: "ai-drafted" },
    { value: "Hebrew", endonym: "\u05E2\u05D1\u05E8\u05D9\u05EA", provenance: "ai-drafted" },
    { value: "Hindi", endonym: "\u0939\u093F\u0928\u094D\u0926\u0940", provenance: "ai-drafted" },
    { value: "Hmong", endonym: "Hmoob", provenance: "ai-drafted" },
    { value: "Igbo", endonym: "Igbo", provenance: "ai-drafted" },
    { value: "Indonesian", endonym: "Bahasa Indonesia", provenance: "ai-drafted" },
    { value: "Italian", endonym: "Italiano", provenance: "ai-drafted" },
    { value: "Japanese", endonym: "\u65E5\u672C\u8A9E", provenance: "ai-drafted" },
    { value: "Kannada", endonym: "\u0C95\u0CA8\u0CCD\u0CA8\u0CA1", provenance: "ai-drafted" },
    { value: "Karen", endonym: "\u1000\u100A\u102E\u1000\u103B\u102D\u102C\u103A", provenance: "partial-draft" },
    { value: "Khmer", endonym: "\u1797\u17B6\u179F\u17B6\u1781\u17D2\u1798\u17C2\u179A", provenance: "ai-drafted" },
    { value: "Kinyarwanda", endonym: "Ikinyarwanda", provenance: "ai-drafted" },
    { value: "Kirundi", endonym: "Ikirundi", provenance: "ai-drafted" },
    { value: "Korean", endonym: "\uD55C\uAD6D\uC5B4", provenance: "ai-drafted" },
    { value: "Lao", endonym: "\u0E9E\u0EB2\u0EAA\u0EB2\u0EA5\u0EB2\u0EA7", provenance: "ai-drafted" },
    { value: "Latin", endonym: "Latina", provenance: "ai-drafted" },
    { value: "Lingala", endonym: "Ling\xE1la", provenance: "partial-draft" },
    { value: "Maay Maay", endonym: "Af-Maay", provenance: "english-passthrough" },
    { value: "Malayalam", endonym: "\u0D2E\u0D32\u0D2F\u0D3E\u0D33\u0D02", provenance: "ai-drafted" },
    { value: "Marathi", endonym: "\u092E\u0930\u093E\u0920\u0940", provenance: "ai-drafted" },
    { value: "Marshallese", endonym: "Kajin \u1E42aje\u1E37", provenance: "partial-draft" },
    { value: "Nepali", endonym: "\u0928\u0947\u092A\u093E\u0932\u0940", provenance: "ai-drafted" },
    { value: "Pashto", endonym: "\u067E\u069A\u062A\u0648", provenance: "ai-drafted" },
    { value: "Polish", endonym: "Polski", provenance: "ai-drafted" },
    { value: "Portuguese (Angola)", endonym: "Portugu\xEAs (Angola)", provenance: "ai-drafted" },
    { value: "Portuguese (Brazil)", endonym: "Portugu\xEAs (Brasil)", provenance: "ai-drafted" },
    { value: "Portuguese (Portugal)", endonym: "Portugu\xEAs (Portugal)", provenance: "ai-drafted" },
    { value: "Punjabi", endonym: "\u0A2A\u0A70\u0A1C\u0A3E\u0A2C\u0A40", provenance: "ai-drafted" },
    { value: "Romanian", endonym: "Rom\xE2n\u0103", provenance: "ai-drafted" },
    { value: "Russian", endonym: "\u0420\u0443\u0441\u0441\u043A\u0438\u0439", provenance: "ai-drafted" },
    { value: "Somali", endonym: "Soomaali", provenance: "ai-drafted" },
    { value: "Spanish (Castilian)", endonym: "Espa\xF1ol (Espa\xF1a)", provenance: "ai-drafted" },
    { value: "Spanish (Latin America)", endonym: "Espa\xF1ol (Latinoam\xE9rica)", provenance: "ai-drafted" },
    { value: "Swahili", endonym: "Kiswahili", provenance: "ai-drafted" },
    { value: "Tagalog", endonym: "Tagalog", provenance: "ai-drafted" },
    { value: "Tamil", endonym: "\u0BA4\u0BAE\u0BBF\u0BB4\u0BCD", provenance: "ai-drafted" },
    { value: "Telugu", endonym: "\u0C24\u0C46\u0C32\u0C41\u0C17\u0C41", provenance: "ai-drafted" },
    { value: "Thai", endonym: "\u0E20\u0E32\u0E29\u0E32\u0E44\u0E17\u0E22", provenance: "ai-drafted" },
    { value: "Tigrinya", endonym: "\u1275\u130D\u122D\u129B", provenance: "ai-drafted" },
    { value: "Turkish", endonym: "T\xFCrk\xE7e", provenance: "ai-drafted" },
    { value: "Ukrainian", endonym: "\u0423\u043A\u0440\u0430\u0457\u043D\u0441\u044C\u043A\u0430", provenance: "ai-drafted" },
    { value: "Urdu", endonym: "\u0627\u0631\u062F\u0648", provenance: "ai-drafted" },
    { value: "Vietnamese", endonym: "Ti\u1EBFng Vi\u1EC7t", provenance: "ai-drafted" },
    { value: "Yoruba", endonym: "Yor\xF9b\xE1", provenance: "ai-drafted" }
  ];
  const [deployedLanguages, setDeployedLanguages] = useState(FALLBACK_LANGUAGE_OPTIONS.filter((d) => d.value !== "English"));
  const fileInputRef = useRef(null);
  const manualInputRef = useRef(null);
  useEffect(() => {
    _ensureUiLanguageSelectorA11yCss();
    let cancelled = false;
    let activeCtrl = null;
    const offlineOnly = typeof window !== "undefined" && window.__alloOfflineOnly === true;
    const urls = offlineOnly ? ["./lang/manifest.json"] : [
      "./lang/manifest.json",
      "https://alloflow-cdn.pages.dev/lang/manifest.json",
      "https://raw.githubusercontent.com/Apomera/AlloFlow/main/lang/manifest.json"
    ];
    (async () => {
      for (const u of urls) {
        if (cancelled) return;
        const ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
        activeCtrl = ctrl;
        const timer = ctrl ? setTimeout(() => ctrl.abort(), 8e3) : null;
        try {
          const fetchOpts = { cache: "no-cache", credentials: "omit", referrerPolicy: "no-referrer" };
          if (ctrl) fetchOpts.signal = ctrl.signal;
          const r = await fetch(u, fetchOpts);
          if (!r.ok) continue;
          const m = await r.json();
          if (m && Array.isArray(m.available)) {
            const options = new Map(FALLBACK_LANGUAGE_OPTIONS.map((entry) => [entry.value.toLowerCase(), entry]));
            const seen = /* @__PURE__ */ new Set();
            for (const entry of m.available) {
              if (typeof entry?.display !== "string") continue;
              const display = entry.display.trim().slice(0, 200);
              const id = display.toLowerCase();
              if (!id || id === "english" || id === "custom" || seen.has(id)) continue;
              seen.add(id);
              const known = options.get(id);
              const endonym = typeof entry.endonym === "string" && entry.endonym.trim().slice(0, 200);
              const provenance = entry.provenance === "needs-repair" ? entry.provenance : known && known.provenance !== "ai-drafted" ? known.provenance : typeof entry.provenance === "string" ? entry.provenance : "ai-drafted";
              options.set(id, { value: known?.value || display, endonym: endonym || known?.endonym || display, provenance });
            }
            if (!seen.size) continue;
            options.delete("english");
            const displays = Array.from(options.values()).sort((a, b) => a.value.localeCompare(b.value, "en"));
            if (!cancelled) setDeployedLanguages(displays);
            return;
          }
        } catch (_) {
        } finally {
          if (timer !== null) clearTimeout(timer);
          if (activeCtrl === ctrl) activeCtrl = null;
        }
      }
    })();
    return () => {
      cancelled = true;
      if (activeCtrl) {
        try {
          activeCtrl.abort();
        } catch (_) {
        }
      }
    };
  }, []);
  const commonLanguages = [
    { value: "English", endonym: "English" },
    ...deployedLanguages.filter((d) => d.value !== "English")
  ];
  const PROVENANCE_SUFFIX = {
    "english-passthrough": " " + languageCopy("language_selector.provenance_english_passthrough", "[English text, not yet translated]"),
    "partial-draft": " " + languageCopy("language_selector.provenance_partial_draft", "[partial draft, needs a native reviewer]"),
    "needs-repair": " " + languageCopy("language_selector.provenance_needs_repair", "[known errors, needs a native reviewer]")
  };
  const optionLabel = (entry) => {
    const endonym = entry.endonym || entry.value;
    const suffix = Object.prototype.hasOwnProperty.call(PROVENANCE_SUFFIX, entry.provenance) ? PROVENANCE_SUFFIX[entry.provenance] : "";
    if (endonym === entry.value) return entry.value + suffix;
    return endonym + " \u2014 " + entry.value + suffix;
  };
  const _langAiUsable = () => {
    if (typeof window === "undefined") return false;
    if (window.__alloStudentAiDisabled === true || window.__alloAiSecretsLocked === true || window.__alloQrStudentMode === true || window._alloQrBlocked === true || window.__alloOfflineOnly === true || window.hideStudentAiFeatures === true || window.ALLOFLOW_MANAGED_AI_POLICY != null && (window.ALLOFLOW_MANAGED_AI_POLICY.enabled === false || window.ALLOFLOW_MANAGED_AI_POLICY.version !== 1 || !Array.isArray(window.ALLOFLOW_MANAGED_AI_POLICY.connections) || window.ALLOFLOW_MANAGED_AI_POLICY.connections.length === 0)) {
      return false;
    }
    try {
      const sp = window.AlloModules && window.AlloModules.StudentPolicy;
      if (sp && typeof sp.isAiHidden === "function" && sp.isAiHidden()) return false;
    } catch (_) {
      return false;
    }
    if (typeof window.__alloAiUsable === "function") {
      try {
        return Boolean(window.__alloAiUsable("text"));
      } catch (_) {
        return false;
      }
    }
    return true;
  };
  const aiTranslationAllowed = _langAiUsable();
  const handleChange = (e) => {
    const val = e.target.value;
    setUnavailableLanguage("");
    if (val === "Custom") {
      manualInputRef.current?.focus();
    } else {
      if (typeof setUiLanguage === "function") setUiLanguage(val);
      setManualInput("");
    }
  };
  const handleManualSubmit = () => {
    const cleaned = String(manualInput || "").replace(/[\u0000-\u001f\u007f<>]/g, "").replace(/\s+/g, " ").trim().slice(0, 60);
    if (!cleaned) return;
    const lower = cleaned.normalize("NFC").toLowerCase();
    const matched = commonLanguages.find(
      (l) => l.value.normalize("NFC").toLowerCase() === lower || String(l.endonym || "").normalize("NFC").toLowerCase() === lower
    );
    if (!matched && !_langAiUsable()) {
      setUnavailableLanguage(cleaned);
      return;
    }
    setUnavailableLanguage("");
    if (typeof setUiLanguage === "function") setUiLanguage(matched ? matched.value : cleaned);
    setManualInput("");
  };
  const handleRegenerate = () => {
    if (!_langAiUsable()) return;
    const _setConfirm = typeof props.setConfirmDialog === "function" ? props.setConfirmDialog : typeof window !== "undefined" ? window.setConfirmDialog : null;
    const message = languageCopy("language_selector.confirm_refresh", "Regenerate language pack?");
    if (typeof _setConfirm === "function") {
      _setConfirm({ message, onConfirm: () => {
        if (typeof regenerateLanguage === "function") regenerateLanguage();
      } });
    } else if (typeof window !== "undefined" && typeof window.confirm === "function" && window.confirm(message)) {
      if (typeof regenerateLanguage === "function") regenerateLanguage();
    }
  };
  if (isTranslating && languageLoadState !== "checking") {
    const _rawProgress = Number(progress);
    const clampedProgress = Number.isFinite(_rawProgress) ? Math.max(0, Math.min(100, Math.round(_rawProgress))) : 0;
    let progressLabel = clampedProgress + "%";
    try {
      const tag = languageTag(displayedLanguage);
      if (tag) progressLabel = new Intl.NumberFormat(tag, { style: "percent" }).format(clampedProgress / 100);
    } catch (_) {
    }
    return /* @__PURE__ */ React.createElement("div", { "data-ui-language-selector": "true", className: "flex flex-col justify-center min-w-[260px] px-4 py-3 select-none bg-white rounded-lg border border-indigo-100 shadow-md animate-in motion-reduce:animate-none fade-in zoom-in-95", role: "status", "aria-live": "polite" }, /* @__PURE__ */ React.createElement("div", { className: "flex justify-between text-xs font-black text-indigo-800 mb-3 uppercase tracking-wider items-center" }, /* @__PURE__ */ React.createElement("span", { className: "break-words max-w-[180px]" }, statusMessage || languageCopy("language_selector.translating", "Translating...")), /* @__PURE__ */ React.createElement("bdi", { className: "shrink-0 ms-2" }, progressLabel)), /* @__PURE__ */ React.createElement(
      "div",
      {
        role: "progressbar",
        "aria-label": statusMessage || languageCopy("language_selector.status_generating", "Generating translation..."),
        "aria-valuemin": 0,
        "aria-valuemax": 100,
        "aria-valuenow": clampedProgress,
        "aria-valuetext": progressLabel,
        className: "w-full bg-slate-100 rounded-full h-4 overflow-hidden border border-slate-400 inner-shadow mb-2",
        dir: "ltr"
      },
      /* @__PURE__ */ React.createElement(
        "div",
        {
          className: "bg-indigo-600 h-full transition-all motion-reduce:transition-none duration-300 ease-out",
          style: { width: `${clampedProgress}%` }
        }
      )
    ), /* @__PURE__ */ React.createElement("div", { className: "flex justify-start items-center gap-1 text-xs text-indigo-700 font-bold uppercase tracking-wider animate-pulse motion-reduce:animate-none" }, /* @__PURE__ */ React.createElement(RefreshCw, { size: 12, "aria-hidden": "true", className: "animate-spin motion-reduce:animate-none" }), " ", languageCopy("language_selector.status_generating", "Generating translation...")));
  }
  const HIDDEN_DRAFT_PROVENANCE = /* @__PURE__ */ new Set(["partial-draft", "english-passthrough", "needs-repair"]);
  const _isRtlLanguageEntry = (entry) => {
    const val = String(entry?.value || "").trim().toLowerCase();
    if (/^(arabic|dari|farsi|persian|hebrew|pashto|urdu|yiddish|kurdish|sindhi|uyghur)\b/.test(val)) return true;
    return /[\u0590-\u05FF\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/.test(String(entry?.endonym || ""));
  };
  const dropdownLanguages = commonLanguages.filter(
    (lang) => lang.value === "English" || lang.value === currentUiLanguage || !HIDDEN_DRAFT_PROVENANCE.has(lang.provenance)
  );
  const ltrLanguages = dropdownLanguages.filter((lang) => lang.value !== "English" && !_isRtlLanguageEntry(lang));
  const rtlLanguages = dropdownLanguages.filter((lang) => lang.value !== "English" && _isRtlLanguageEntry(lang));
  const activeLanguageEntry = commonLanguages.find((l) => l.value === currentUiLanguage) || null;
  const activeLanguageTitle = activeLanguageEntry ? optionLabel(activeLanguageEntry) : String(currentUiLanguage || "English");
  const displayedEntry = commonLanguages.find((l) => l.value === displayedLanguage);
  const notice = unavailableLanguage ? languageCopy("language_selector.status_no_ai_custom", "No prebuilt language pack for {lang}, and AI translation is not set up.").replace("{lang}", () => unavailableLanguage) : statusMessage;
  const canRetry = !unavailableLanguage && !isTranslating && (languageLoadState === "error" || languageLoadState == null);
  const handlePackActionsKeyDown = (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const isRtl = typeof document !== "undefined" && (document.documentElement && document.documentElement.dir === "rtl" || event.currentTarget && typeof window !== "undefined" && typeof window.getComputedStyle === "function" && window.getComputedStyle(event.currentTarget).direction === "rtl");
    const nextKey = isRtl ? "ArrowLeft" : "ArrowRight";
    const prevKey = isRtl ? "ArrowRight" : "ArrowLeft";
    if (event.key !== nextKey && event.key !== prevKey && event.key !== "Home" && event.key !== "End") return;
    const items = Array.from(event.currentTarget.querySelectorAll("button:not([disabled])"));
    const idx = items.indexOf(document.activeElement);
    if (items.length < 2 || idx === -1) return;
    event.preventDefault();
    if (event.key === "Home") items[0].focus();
    else if (event.key === "End") items[items.length - 1].focus();
    else items[(idx + (event.key === nextKey ? 1 : -1) + items.length) % items.length].focus();
  };
  return /* @__PURE__ */ React.createElement("div", { "data-ui-language-selector": "true", className: "relative group z-50 pointer-events-auto flex flex-col gap-1.5 items-end" }, /* @__PURE__ */ React.createElement("div", { className: "bg-white/90 backdrop-blur-sm border border-indigo-100 rounded-xl shadow-sm p-1 flex flex-wrap items-center gap-1 min-w-0 max-w-full transition-all motion-reduce:transition-none hover:shadow-md hover:border-indigo-300" }, /* @__PURE__ */ React.createElement("div", { className: "flex flex-1 min-w-0 items-center gap-1" }, /* @__PURE__ */ React.createElement("div", { className: "bg-indigo-100 p-1.5 rounded-lg text-indigo-700 shrink-0", "aria-hidden": "true" }, /* @__PURE__ */ React.createElement(Globe, { size: 14, "aria-hidden": "true" })), /* @__PURE__ */ React.createElement(
    "select",
    {
      value: dropdownLanguages.some((l) => l.value === currentUiLanguage) ? currentUiLanguage : "Custom",
      onChange: handleChange,
      title: activeLanguageTitle,
      className: "bg-transparent min-h-11 text-xs font-bold text-slate-700 outline-none focus:ring-2 focus:ring-indigo-400 focus-visible:ring-2 focus-visible:ring-indigo-500 cursor-pointer py-1 pe-1 w-24 min-w-0 flex-1 truncate rounded",
      "aria-label": languageCopy("language_selector.select_label", "Select UI Language"),
      "data-help-key": "ui_language_select"
    },
    /* @__PURE__ */ React.createElement("option", { value: "English", lang: languageTag("English"), dir: "ltr" }, "English"),
    ltrLanguages.length > 0 && /* @__PURE__ */ React.createElement("optgroup", { label: "Languages (A\u2013Z)" }, ltrLanguages.map((lang) => /* @__PURE__ */ React.createElement("option", { key: lang.value, value: lang.value, lang: languageTag(lang.value), dir: "ltr" }, optionLabel(lang)))),
    rtlLanguages.length > 0 && /* @__PURE__ */ React.createElement("optgroup", { label: "Right-to-left languages" }, rtlLanguages.map((lang) => /* @__PURE__ */ React.createElement("option", { key: lang.value, value: lang.value, lang: languageTag(lang.value), dir: "rtl" }, optionLabel(lang)))),
    /* @__PURE__ */ React.createElement("option", { value: "Custom" }, languageCopy("language_selector.custom_option", "Custom..."))
  )), currentUiLanguage !== "English" && aiTranslationAllowed && /* @__PURE__ */ React.createElement(
    "button",
    {
      type: "button",
      onClick: handleRegenerate,
      className: "min-h-11 min-w-11 inline-flex items-center justify-center p-1 text-slate-600 hover:text-indigo-700 hover:bg-indigo-50 rounded-full transition-colors motion-reduce:transition-none focus-visible:ring-2 focus-visible:ring-indigo-500",
      title: languageCopy("language_selector.regenerate_tooltip", "Regenerate Translations"),
      "aria-label": languageCopy("language_selector.regenerate_tooltip", "Regenerate Translations"),
      "data-help-key": "ui_lang_regenerate_btn"
    },
    /* @__PURE__ */ React.createElement(RefreshCw, { size: 12, "aria-hidden": "true" })
  )), /* @__PURE__ */ React.createElement("div", { className: "flex flex-wrap items-center gap-1 min-w-0 max-w-full" }, /* @__PURE__ */ React.createElement("div", { "data-ui-lang-pack-actions": "true", onKeyDown: handlePackActionsKeyDown, className: "flex gap-1 bg-white/90 backdrop-blur-sm border border-indigo-100 rounded-lg p-1 shadow-sm transition-all motion-reduce:transition-none hover:shadow-md hover:border-indigo-300" }, /* @__PURE__ */ React.createElement(
    "input",
    {
      type: "file",
      ref: fileInputRef,
      onChange: (e) => {
        const file = e.target.files && e.target.files[0];
        e.target.value = "";
        if (file && typeof importLanguagePack === "function") importLanguagePack(file);
      },
      className: "hidden",
      accept: ".json",
      "aria-label": languageCopy("language_selector.upload_tooltip", "Import Language Pack")
    }
  ), /* @__PURE__ */ React.createElement(
    "button",
    {
      type: "button",
      onClick: () => fileInputRef.current && fileInputRef.current.click(),
      "data-help-key": "ui_lang_import_btn",
      className: "min-h-11 min-w-11 inline-flex items-center justify-center p-1.5 text-indigo-700 hover:bg-indigo-50 rounded transition-colors motion-reduce:transition-none focus-visible:ring-2 focus-visible:ring-indigo-500",
      title: languageCopy("language_selector.upload_tooltip", "Import Language Pack"),
      "aria-label": languageCopy("language_selector.upload_tooltip", "Import Language Pack")
    },
    /* @__PURE__ */ React.createElement(FolderOpen, { size: 12, "aria-hidden": "true" })
  ), displayedLanguage !== "English" && /* @__PURE__ */ React.createElement(
    "button",
    {
      type: "button",
      onClick: () => {
        if (typeof exportLanguagePack === "function") exportLanguagePack();
      },
      className: "min-h-11 min-w-11 inline-flex items-center justify-center p-1.5 text-indigo-700 hover:bg-indigo-50 rounded transition-colors motion-reduce:transition-none focus-visible:ring-2 focus-visible:ring-indigo-500",
      title: languageCopy("language_selector.download_tooltip", "Export Language Pack"),
      "aria-label": languageCopy("language_selector.download_tooltip", "Export Language Pack"),
      "data-help-key": "ui_lang_export_btn"
    },
    /* @__PURE__ */ React.createElement(Download, { size: 12, "aria-hidden": "true" })
  )), /* @__PURE__ */ React.createElement("div", { className: "flex flex-1 min-w-0 max-w-full items-center gap-1 bg-white/90 backdrop-blur-sm border border-indigo-100 rounded-lg p-1 shadow-sm transition-all motion-reduce:transition-none hover:shadow-md hover:border-indigo-300" }, /* @__PURE__ */ React.createElement(
    "input",
    {
      type: "text",
      ref: manualInputRef,
      dir: "auto",
      value: manualInput,
      maxLength: 60,
      onChange: (e) => {
        setUnavailableLanguage("");
        setManualInput(e.target.value.slice(0, 60));
      },
      onKeyDown: (e) => {
        if (e.nativeEvent?.isComposing || e.isComposing || e.keyCode === 229) return;
        if (e.altKey || e.ctrlKey || e.metaKey) return;
        if (e.key === "Enter" && !e.shiftKey) {
          e.preventDefault();
          handleManualSubmit();
        } else if (e.key === "Escape" && manualInput) {
          e.preventDefault();
          e.stopPropagation();
          setUnavailableLanguage("");
          setManualInput("");
        }
      },
      placeholder: languageCopy("language_selector.search_placeholder", "Enter Language..."),
      className: "min-h-11 text-xs bg-transparent outline-none focus:ring-2 focus:ring-indigo-400 focus-visible:ring-2 focus-visible:ring-indigo-500 w-28 min-w-0 flex-1 px-1 text-slate-700 placeholder:text-slate-600 rounded",
      "aria-label": languageCopy("language_selector.search_placeholder", "Enter Language..."),
      "data-help-key": "ui_lang_manual_input"
    }
  ), /* @__PURE__ */ React.createElement(
    "button",
    {
      type: "button",
      onClick: handleManualSubmit,
      disabled: !manualInput.trim(),
      className: "min-h-11 min-w-11 inline-flex items-center justify-center p-1 bg-indigo-100 text-indigo-700 rounded hover:bg-indigo-200 transition-colors motion-reduce:transition-none focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed",
      "aria-label": languageCopy("language_selector.set_custom_label", "Set Custom Language"),
      "data-help-key": "ui_lang_manual_submit"
    },
    /* @__PURE__ */ React.createElement(ArrowRight, { size: 10, className: "rtl:rotate-180", "aria-hidden": "true" })
  ))), notice && /* @__PURE__ */ React.createElement("div", { "data-ui-lang-status-notice": "", role: "status", "aria-live": "polite", className: "flex items-center flex-wrap gap-2 text-xs font-semibold text-amber-900 bg-amber-50 border border-amber-300 rounded-md px-2.5 py-1.5 text-start max-w-[20rem] leading-snug shadow-sm" }, /* @__PURE__ */ React.createElement("span", { style: { overflowWrap: "anywhere" } }, notice, !unavailableLanguage && displayedLanguage !== currentUiLanguage && /* @__PURE__ */ React.createElement(React.Fragment, null, " ", languageCopy("language_selector.current_language", "Current Language"), " ", /* @__PURE__ */ React.createElement("bdi", { lang: languageTag(displayedLanguage) }, displayedEntry?.endonym || displayedLanguage))), canRetry && typeof regenerateLanguage === "function" && /* @__PURE__ */ React.createElement(
    "button",
    {
      type: "button",
      "data-ui-lang-retry": "",
      onClick: () => regenerateLanguage(),
      className: "shrink-0 min-h-11 px-3 py-1.5 rounded bg-amber-200 hover:bg-amber-300 text-amber-950 font-bold text-xs focus-visible:ring-2 focus-visible:ring-amber-600"
    },
    languageCopy("live_share.try_again", "Try again")
  )), displayedLanguage && displayedLanguage !== "English" && languageLoadState !== "imported" && /* @__PURE__ */ React.createElement("p", { "data-ui-lang-ai-note": "", className: "text-xs font-medium text-slate-700 bg-white/90 border border-indigo-100 rounded-md px-2 py-0.5 text-start max-w-[18rem] leading-tight" }, languageCopy("language_selector.ai_translation_note", "Interface translated by AI; some screens are still in English.")));
};
window.AlloModules = window.AlloModules || {};
window.AlloModules.UILanguageSelector = (typeof UiLanguageSelector !== 'undefined') ? UiLanguageSelector : null;
window.UiLanguageSelectorExt = window.AlloModules.UILanguageSelector;
if (typeof window._upgradeUILanguageSelector === 'function') {
  try { window._upgradeUILanguageSelector(); } catch (e) { console.warn('[UILanguageSelector] upgrade hook failed', e); }
}
console.log('[CDN] UiLanguageSelectorModule loaded');
})();
