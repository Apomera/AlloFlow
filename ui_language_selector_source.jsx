// ui_language_selector_source.jsx — UiLanguageSelector component CDN module
// Extracted from AlloFlowANTI.txt lines 1622-1749 (May 2026, Round 3 Tier A).
//
// Pure consumer of LanguageContext (mirrored to window.AlloLanguageContext at
// AlloFlowANTI.txt:1583 so identity is preserved across the module boundary).
// Renders the header language picker: select + custom input + import/export
// + regenerate. Used at exactly one site in the monolith (AlloFlowContent
// header, line ~22034, no props).
//
// Confirmation is injected by the header. Standalone consumers retain a native
// confirmation fallback; rebuilding a language pack never silently skips it.
//
// Icons: Globe, RefreshCw, FolderOpen, Download, ArrowRight (resolved
// lazily from window.AlloIcons at render time).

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
  if (typeof document === 'undefined' || !document.head || typeof document.getElementById !== 'function' || typeof document.createElement !== 'function') return;
  if (document.getElementById('allo-ui-language-selector-a11y-css')) return;
  const s = document.createElement('style');
  s.id = 'allo-ui-language-selector-a11y-css';
  s.textContent = _UI_LANGUAGE_SELECTOR_A11Y_CSS;
  document.head.appendChild(s);
};
try { _ensureUiLanguageSelectorA11yCss(); } catch (_) {}

const UiLanguageSelector = (props = {}) => {
  const _langCtx = (typeof window !== 'undefined' && window.AlloLanguageContext) || LanguageContext;
  const { t, currentUiLanguage, appliedUiLanguage, languageLoadState, setUiLanguage, isTranslating, progress, statusMessage, regenerateLanguage, exportLanguagePack, importLanguagePack } = (_langCtx ? useContext(_langCtx) : null) || {};
  const [manualInput, setManualInput] = useState('');
  const [unavailableLanguage, setUnavailableLanguage] = useState('');
  const displayedLanguage = appliedUiLanguage || currentUiLanguage;
  const languageTag = (name) => {
    try {
      const code = window.AlloFlowLang?.bcp47Full?.(name);
      return code === 'en-US' && name !== 'English' ? undefined : code;
    } catch (_) { return undefined; }
  };
  const languageCopy = (key, fallback) => {
    try {
      const value = typeof t === 'function' ? t(key) : '';
      return typeof value === 'string' && value.trim() && value !== key ? value : fallback;
    } catch (_) {
      return fallback;
    }
  };
const FALLBACK_LANGUAGE_OPTIONS = [
  { value: "English", endonym: "English" },
  { value: "Acholi", endonym: "Leb Acholi", provenance: "partial-draft" },
  { value: "Amharic", endonym: "\u12a0\u121b\u122d\u129b", provenance: "ai-drafted" },
  { value: "Arabic", endonym: "\u0627\u0644\u0639\u0631\u0628\u064a\u0629", provenance: "ai-drafted" },
  { value: "Bengali", endonym: "\u09ac\u09be\u0982\u09b2\u09be", provenance: "ai-drafted" },
  { value: "Burmese", endonym: "\u1019\u103c\u1014\u103a\u1019\u102c", provenance: "ai-drafted" },
  { value: "Chin (Falam)", endonym: "Laiholh (Falam)", provenance: "partial-draft" },
  { value: "Chin (Hakha)", endonym: "Laiholh (Hakha)", provenance: "partial-draft" },
  { value: "Chinese (Simplified)", endonym: "\u7b80\u4f53\u4e2d\u6587", provenance: "ai-drafted" },
  { value: "Chinese (Traditional)", endonym: "\u7e41\u9ad4\u4e2d\u6587", provenance: "ai-drafted" },
  { value: "Dari", endonym: "\u062f\u0631\u06cc", provenance: "ai-drafted" },
  { value: "Dutch", endonym: "Nederlands", provenance: "ai-drafted" },
  { value: "Esperanto", endonym: "Esperanto", provenance: "ai-drafted" },
  { value: "Farsi", endonym: "\u0641\u0627\u0631\u0633\u06cc", provenance: "ai-drafted" },
  { value: "French", endonym: "Fran\u00e7ais", provenance: "ai-drafted" },
  { value: "French (Canadian)", endonym: "Fran\u00e7ais (Canada)", provenance: "ai-drafted" },
  { value: "German", endonym: "Deutsch", provenance: "ai-drafted" },
  { value: "Greek", endonym: "\u0395\u03bb\u03bb\u03b7\u03bd\u03b9\u03ba\u03ac", provenance: "ai-drafted" },
  { value: "Gujarati", endonym: "\u0a97\u0ac1\u0a9c\u0ab0\u0abe\u0aa4\u0ac0", provenance: "ai-drafted" },
  { value: "Haitian Creole", endonym: "Krey\u00f2l Ayisyen", provenance: "ai-drafted" },
  { value: "Hausa", endonym: "Hausa", provenance: "ai-drafted" },
  { value: "Hebrew", endonym: "\u05e2\u05d1\u05e8\u05d9\u05ea", provenance: "ai-drafted" },
  { value: "Hindi", endonym: "\u0939\u093f\u0928\u094d\u0926\u0940", provenance: "ai-drafted" },
  { value: "Hmong", endonym: "Hmoob", provenance: "ai-drafted" },
  { value: "Igbo", endonym: "Igbo", provenance: "ai-drafted" },
  { value: "Indonesian", endonym: "Bahasa Indonesia", provenance: "ai-drafted" },
  { value: "Italian", endonym: "Italiano", provenance: "ai-drafted" },
  { value: "Japanese", endonym: "\u65e5\u672c\u8a9e", provenance: "ai-drafted" },
  { value: "Kannada", endonym: "\u0c95\u0ca8\u0ccd\u0ca8\u0ca1", provenance: "ai-drafted" },
  { value: "Karen", endonym: "\u1000\u100a\u102e\u1000\u103b\u102d\u102c\u103a", provenance: "partial-draft" },
  { value: "Khmer", endonym: "\u1797\u17b6\u179f\u17b6\u1781\u17d2\u1798\u17c2\u179a", provenance: "ai-drafted" },
  { value: "Kinyarwanda", endonym: "Ikinyarwanda", provenance: "ai-drafted" },
  { value: "Kirundi", endonym: "Ikirundi", provenance: "ai-drafted" },
  { value: "Korean", endonym: "\ud55c\uad6d\uc5b4", provenance: "ai-drafted" },
  { value: "Lao", endonym: "\u0e9e\u0eb2\u0eaa\u0eb2\u0ea5\u0eb2\u0ea7", provenance: "ai-drafted" },
  { value: "Latin", endonym: "Latina", provenance: "ai-drafted" },
  { value: "Lingala", endonym: "Ling\u00e1la", provenance: "partial-draft" },
  { value: "Maay Maay", endonym: "Af-Maay", provenance: "english-passthrough" },
  { value: "Malayalam", endonym: "\u0d2e\u0d32\u0d2f\u0d3e\u0d33\u0d02", provenance: "ai-drafted" },
  { value: "Marathi", endonym: "\u092e\u0930\u093e\u0920\u0940", provenance: "ai-drafted" },
  { value: "Marshallese", endonym: "Kajin \u1e42aje\u1e37", provenance: "partial-draft" },
  { value: "Nepali", endonym: "\u0928\u0947\u092a\u093e\u0932\u0940", provenance: "ai-drafted" },
  { value: "Pashto", endonym: "\u067e\u069a\u062a\u0648", provenance: "ai-drafted" },
  { value: "Polish", endonym: "Polski", provenance: "ai-drafted" },
  { value: "Portuguese (Angola)", endonym: "Portugu\u00eas (Angola)", provenance: "ai-drafted" },
  { value: "Portuguese (Brazil)", endonym: "Portugu\u00eas (Brasil)", provenance: "ai-drafted" },
  { value: "Portuguese (Portugal)", endonym: "Portugu\u00eas (Portugal)", provenance: "ai-drafted" },
  { value: "Punjabi", endonym: "\u0a2a\u0a70\u0a1c\u0a3e\u0a2c\u0a40", provenance: "ai-drafted" },
  { value: "Romanian", endonym: "Rom\u00e2n\u0103", provenance: "ai-drafted" },
  { value: "Russian", endonym: "\u0420\u0443\u0441\u0441\u043a\u0438\u0439", provenance: "ai-drafted" },
  { value: "Somali", endonym: "Soomaali", provenance: "ai-drafted" },
  { value: "Spanish (Castilian)", endonym: "Espa\u00f1ol (Espa\u00f1a)", provenance: "ai-drafted" },
  { value: "Spanish (Latin America)", endonym: "Espa\u00f1ol (Latinoam\u00e9rica)", provenance: "ai-drafted" },
  { value: "Swahili", endonym: "Kiswahili", provenance: "ai-drafted" },
  { value: "Tagalog", endonym: "Tagalog", provenance: "ai-drafted" },
  { value: "Tamil", endonym: "\u0ba4\u0bae\u0bbf\u0bb4\u0bcd", provenance: "ai-drafted" },
  { value: "Telugu", endonym: "\u0c24\u0c46\u0c32\u0c41\u0c17\u0c41", provenance: "ai-drafted" },
  { value: "Thai", endonym: "\u0e20\u0e32\u0e29\u0e32\u0e44\u0e17\u0e22", provenance: "ai-drafted" },
  { value: "Tigrinya", endonym: "\u1275\u130d\u122d\u129b", provenance: "ai-drafted" },
  { value: "Turkish", endonym: "T\u00fcrk\u00e7e", provenance: "ai-drafted" },
  { value: "Ukrainian", endonym: "\u0423\u043a\u0440\u0430\u0457\u043d\u0441\u044c\u043a\u0430", provenance: "ai-drafted" },
  { value: "Urdu", endonym: "\u0627\u0631\u062f\u0648", provenance: "ai-drafted" },
  { value: "Vietnamese", endonym: "Ti\u1ebfng Vi\u1ec7t", provenance: "ai-drafted" },
  { value: "Yoruba", endonym: "Yor\u00f9b\u00e1", provenance: "ai-drafted" },
];
  const [deployedLanguages, setDeployedLanguages] = useState(FALLBACK_LANGUAGE_OPTIONS.filter((d) => d.value !== 'English')); // sorted display names from manifest
  const fileInputRef = useRef(null);
  const manualInputRef = useRef(null);
  // Fetch the language-pack manifest from Cloudflare on mount. The dropdown
  // shows only languages with actual deployed packs (plus English as the source
  // language, plus Custom… for free-form input that triggers regenerateLanguage).
  // Mirrors the URL+fallback pattern used by language_matcher_module.js so it
  // works even when CF Pages is briefly unavailable.
  useEffect(() => {
    _ensureUiLanguageSelectorA11yCss();
    let cancelled = false;
    let activeCtrl = null;
    const offlineOnly = typeof window !== 'undefined' && window.__alloOfflineOnly === true;
    const urls = offlineOnly
      ? ['./lang/manifest.json']
      : [
          './lang/manifest.json',
          'https://alloflow-cdn.pages.dev/lang/manifest.json',
          'https://raw.githubusercontent.com/Apomera/AlloFlow/main/lang/manifest.json'
        ];
    (async () => {
      for (const u of urls) {
        if (cancelled) return;
        const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
        activeCtrl = ctrl;
        const timer = ctrl ? setTimeout(() => ctrl.abort(), 8000) : null;
        try {
          const fetchOpts = { cache: 'no-cache', credentials: 'omit', referrerPolicy: 'no-referrer' };
          if (ctrl) fetchOpts.signal = ctrl.signal;
          const r = await fetch(u, fetchOpts);
          if (!r.ok) continue;
          const m = await r.json();
          if (m && Array.isArray(m.available)) {
            // Keep the endonym alongside the English display name. The VALUE
            // stays the English display (that is what setUiLanguage and the
            // pack lookup expect); only the LABEL changes.
            // A stale or filtered manifest must not remove languages bundled
            // with the app. Review warnings apply to this UI, including offline.
            const options = new Map(FALLBACK_LANGUAGE_OPTIONS.map(entry => [entry.value.toLowerCase(), entry]));
            const seen = new Set();
            for (const entry of m.available) {
              if (typeof entry?.display !== 'string') continue;
              const display = entry.display.trim().slice(0, 200);
              const id = display.toLowerCase();
              if (!id || id === 'english' || id === 'custom' || seen.has(id)) continue;
              seen.add(id);
              const known = options.get(id);
              const endonym = typeof entry.endonym === 'string' && entry.endonym.trim().slice(0, 200);
              const provenance = entry.provenance === 'needs-repair' ? entry.provenance
                : known && known.provenance !== 'ai-drafted' ? known.provenance
                : typeof entry.provenance === 'string' ? entry.provenance : 'ai-drafted';
              options.set(id, { value: known?.value || display, endonym: endonym || known?.endonym || display, provenance });
            }
            if (!seen.size) continue;
            options.delete('english');
            const displays = Array.from(options.values()).sort((a, b) => a.value.localeCompare(b.value, 'en'));
            if (!cancelled) setDeployedLanguages(displays);
            return;
          }
        } catch (_) { /* try next URL */ }
        finally {
          if (timer !== null) clearTimeout(timer);
          if (activeCtrl === ctrl) activeCtrl = null;
        }
      }
      // The bundled language choices stay available if the manifest cannot load.
    })();
    return () => {
      cancelled = true;
      if (activeCtrl) { try { activeCtrl.abort(); } catch (_) {} }
    };
  }, []);
  // English is always available (it's the source language, not in the manifest).
  // Other languages come from the Cloudflare manifest so the picker stays in sync
  // with what's actually been built and deployed.
  const commonLanguages = [
    { value: 'English', endonym: 'English' },
    ...deployedLanguages.filter(d => d.value !== 'English'),
  ];
  // Label a language in ITSELF, not in whatever language the UI happens to be.
  //
  // This list previously showed the English `display` name, translated through
  // t('languages_list.<name>') when a key happened to exist. Only 14 of 64
  // options had one, so the list read as a half-translated mix ("Inglés,
  // Acholi, Amharic, Árabe, Bengali...") — and even a complete set would fail
  // the person the picker exists for: someone who reads only Somali cannot find
  // their language in a Vietnamese-labelled list. An endonym is legible to its
  // own speaker whatever the current UI language is, which is why OS and
  // browser pickers work this way. It is also 63 strings instead of 63x63.
  //
  // Always show both names when they differ. A separator is used instead of
  // another pair of parentheses so variants such as "Español (España)" and
  // "Spanish (Castilian)" remain readable and unambiguous.
  const PROVENANCE_SUFFIX = {
    'english-passthrough': ' ' + languageCopy('language_selector.provenance_english_passthrough', '[English text, not yet translated]'),
    'partial-draft': ' ' + languageCopy('language_selector.provenance_partial_draft', '[partial draft, needs a native reviewer]'),
    'needs-repair': ' ' + languageCopy('language_selector.provenance_needs_repair', '[known errors, needs a native reviewer]')
  };
  const optionLabel = (entry) => {
    const endonym = entry.endonym || entry.value;
    const suffix = Object.prototype.hasOwnProperty.call(PROVENANCE_SUFFIX, entry.provenance) ? PROVENANCE_SUFFIX[entry.provenance] : '';
    if (endonym === entry.value) return entry.value + suffix;
    return endonym + ' — ' + entry.value + suffix;
  };
  const _langAiUsable = () => {
    if (typeof window === 'undefined') return false;
    if (
      window.__alloStudentAiDisabled === true ||
      window.__alloAiSecretsLocked === true ||
      window.__alloQrStudentMode === true ||
      window._alloQrBlocked === true ||
      window.__alloOfflineOnly === true ||
      window.hideStudentAiFeatures === true ||
      (window.ALLOFLOW_MANAGED_AI_POLICY != null && (
        window.ALLOFLOW_MANAGED_AI_POLICY.enabled === false ||
        window.ALLOFLOW_MANAGED_AI_POLICY.version !== 1 ||
        !Array.isArray(window.ALLOFLOW_MANAGED_AI_POLICY.connections) ||
        window.ALLOFLOW_MANAGED_AI_POLICY.connections.length === 0
      ))
    ) {
      return false;
    }
    try {
      const sp = window.AlloModules && window.AlloModules.StudentPolicy;
      if (sp && typeof sp.isAiHidden === 'function' && sp.isAiHidden()) return false;
    } catch (_) { return false; }
    if (typeof window.__alloAiUsable === 'function') {
      try { return Boolean(window.__alloAiUsable('text')); } catch (_) { return false; }
    }
    return true;
  };
  const aiTranslationAllowed = _langAiUsable();
  const handleChange = (e) => {
    const val = e.target.value;
    setUnavailableLanguage('');
    if (val === "Custom") {
        manualInputRef.current?.focus();
    } else {
        if (typeof setUiLanguage === 'function') setUiLanguage(val);
        setManualInput('');
    }
  };
  const handleManualSubmit = () => {
    const cleaned = String(manualInput || '')
      .replace(/[\u0000-\u001f\u007f<>]/g, '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 60);
    if (!cleaned) return;
    const lower = cleaned.normalize('NFC').toLowerCase();
    const matched = commonLanguages.find((l) =>
      l.value.normalize('NFC').toLowerCase() === lower || String(l.endonym || '').normalize('NFC').toLowerCase() === lower
    );
    if (!matched && !_langAiUsable()) {
      setUnavailableLanguage(cleaned);
      return;
    }
    setUnavailableLanguage('');
    if (typeof setUiLanguage === 'function') setUiLanguage(matched ? matched.value : cleaned);
    setManualInput('');
  };
  const handleRegenerate = () => {
      if (!_langAiUsable()) return;
      const _setConfirm = typeof props.setConfirmDialog === 'function' ? props.setConfirmDialog
        : (typeof window !== 'undefined' ? window.setConfirmDialog : null);
      const message = languageCopy('language_selector.confirm_refresh', 'Regenerate language pack?');
      if (typeof _setConfirm === 'function') {
        _setConfirm({ message, onConfirm: () => { if (typeof regenerateLanguage === 'function') regenerateLanguage(); } });
      } else if (typeof window !== 'undefined' && typeof window.confirm === 'function' && window.confirm(message)) {
        if (typeof regenerateLanguage === 'function') regenerateLanguage();
      }
  };
  if (isTranslating && languageLoadState !== 'checking') {
      const _rawProgress = Number(progress);
      const clampedProgress = Number.isFinite(_rawProgress) ? Math.max(0, Math.min(100, Math.round(_rawProgress))) : 0;
    let progressLabel = clampedProgress + '%';
    try {
      const tag = languageTag(displayedLanguage);
      if (tag) progressLabel = new Intl.NumberFormat(tag, { style: 'percent' }).format(clampedProgress / 100);
    } catch (_) {}
      return (
          <div data-ui-language-selector="true" className="flex flex-col justify-center min-w-[260px] px-4 py-3 select-none bg-white rounded-lg border border-indigo-100 shadow-md animate-in motion-reduce:animate-none fade-in zoom-in-95" role="status" aria-live="polite">
              <div className="flex justify-between text-xs font-black text-indigo-800 mb-3 uppercase tracking-wider items-center">
                  <span className="break-words max-w-[180px]">{statusMessage || languageCopy('language_selector.translating', 'Translating...')}</span>
                  <bdi className="shrink-0 ms-2">{progressLabel}</bdi>
              </div>
              <div
                  role="progressbar"
                  aria-label={statusMessage || languageCopy('language_selector.status_generating', 'Generating translation...')}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={clampedProgress}
                  aria-valuetext={progressLabel}
                  className="w-full bg-slate-100 rounded-full h-4 overflow-hidden border border-slate-400 inner-shadow mb-2"
                  dir="ltr"
              >
                  <div
                      className="bg-indigo-600 h-full transition-all motion-reduce:transition-none duration-300 ease-out"
                      style={{ width: `${clampedProgress}%` }}
                  ></div>
              </div>
              <div className="flex justify-start items-center gap-1 text-xs text-indigo-700 font-bold uppercase tracking-wider animate-pulse motion-reduce:animate-none">
                  <RefreshCw size={12} aria-hidden="true" className="animate-spin motion-reduce:animate-none" /> {languageCopy('language_selector.status_generating', 'Generating translation...')}
              </div>
          </div>
      );
  }
  const HIDDEN_DRAFT_PROVENANCE = new Set(['partial-draft', 'english-passthrough', 'needs-repair']);
  const _isRtlLanguageEntry = (entry) => {
    const val = String(entry?.value || '').trim().toLowerCase();
    if (/^(arabic|dari|farsi|persian|hebrew|pashto|urdu|yiddish|kurdish|sindhi|uyghur)\b/.test(val)) return true;
    return /[\u0590-\u05FF\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/.test(String(entry?.endonym || ''));
  };
  const dropdownLanguages = commonLanguages.filter((lang) =>
    lang.value === 'English' ||
    lang.value === currentUiLanguage ||
    !HIDDEN_DRAFT_PROVENANCE.has(lang.provenance)
  );
  const ltrLanguages = dropdownLanguages.filter((lang) => lang.value !== 'English' && !_isRtlLanguageEntry(lang));
  const rtlLanguages = dropdownLanguages.filter((lang) => lang.value !== 'English' && _isRtlLanguageEntry(lang));
  const activeLanguageEntry = commonLanguages.find((l) => l.value === currentUiLanguage) || null;
  const activeLanguageTitle = activeLanguageEntry ? optionLabel(activeLanguageEntry) : String(currentUiLanguage || 'English');
  const displayedEntry = commonLanguages.find(l => l.value === displayedLanguage);
  const notice = unavailableLanguage
    ? languageCopy('language_selector.status_no_ai_custom', 'No prebuilt language pack for {lang}, and AI translation is not set up.')
        .replace('{lang}', () => unavailableLanguage)
    : statusMessage;
  const canRetry = !unavailableLanguage && !isTranslating && (languageLoadState === 'error' || languageLoadState == null);
  const handlePackActionsKeyDown = (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const isRtl = typeof document !== 'undefined' && ((document.documentElement && document.documentElement.dir === 'rtl') || (event.currentTarget && typeof window !== 'undefined' && typeof window.getComputedStyle === 'function' && window.getComputedStyle(event.currentTarget).direction === 'rtl'));
    const nextKey = isRtl ? 'ArrowLeft' : 'ArrowRight';
    const prevKey = isRtl ? 'ArrowRight' : 'ArrowLeft';
    if (event.key !== nextKey && event.key !== prevKey && event.key !== 'Home' && event.key !== 'End') return;
    const items = Array.from(event.currentTarget.querySelectorAll('button:not([disabled])'));
    const idx = items.indexOf(document.activeElement);
    if (items.length < 2 || idx === -1) return;
    event.preventDefault();
    if (event.key === 'Home') items[0].focus();
    else if (event.key === 'End') items[items.length - 1].focus();
    else items[(idx + (event.key === nextKey ? 1 : -1) + items.length) % items.length].focus();
  };
  return (
    <div data-ui-language-selector="true" className="relative group z-50 pointer-events-auto flex flex-col gap-1.5 items-end">
        <div className="bg-white/90 backdrop-blur-sm border border-indigo-100 rounded-xl shadow-sm p-1 flex flex-wrap items-center gap-1 min-w-0 max-w-full transition-all motion-reduce:transition-none hover:shadow-md hover:border-indigo-300">
            <div className="flex flex-1 min-w-0 items-center gap-1">
            <div className="bg-indigo-100 p-1.5 rounded-lg text-indigo-700 shrink-0" aria-hidden="true">
                <Globe size={14} aria-hidden="true" />
            </div>
            <select
                value={dropdownLanguages.some(l => l.value === currentUiLanguage) ? currentUiLanguage : "Custom"}
                onChange={handleChange}
                title={activeLanguageTitle}
                className="bg-transparent min-h-11 text-xs font-bold text-slate-700 outline-none focus:ring-2 focus:ring-indigo-400 focus-visible:ring-2 focus-visible:ring-indigo-500 cursor-pointer py-1 pe-1 w-24 min-w-0 flex-1 truncate rounded"
                aria-label={languageCopy('language_selector.select_label', 'Select UI Language')}
                data-help-key="ui_language_select"
            >
                <option value="English" lang={languageTag('English')} dir="ltr">English</option>
                {ltrLanguages.length > 0 && (
                    <optgroup label="Languages (A–Z)">
                        {ltrLanguages.map(lang => (
                            <option key={lang.value} value={lang.value} lang={languageTag(lang.value)} dir="ltr">{optionLabel(lang)}</option>
                        ))}
                    </optgroup>
                )}
                {rtlLanguages.length > 0 && (
                    <optgroup label="Right-to-left languages">
                        {rtlLanguages.map(lang => (
                            <option key={lang.value} value={lang.value} lang={languageTag(lang.value)} dir="rtl">{optionLabel(lang)}</option>
                        ))}
                    </optgroup>
                )}
                <option value="Custom">{languageCopy('language_selector.custom_option', 'Custom...')}</option>
            </select>
            </div>
            {currentUiLanguage !== 'English' && aiTranslationAllowed && (
                <button type="button"
                    onClick={handleRegenerate}
                    className="min-h-11 min-w-11 inline-flex items-center justify-center p-1 text-slate-600 hover:text-indigo-700 hover:bg-indigo-50 rounded-full transition-colors motion-reduce:transition-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                    title={languageCopy('language_selector.regenerate_tooltip', 'Regenerate Translations')}
                    aria-label={languageCopy('language_selector.regenerate_tooltip', 'Regenerate Translations')}
                    data-help-key="ui_lang_regenerate_btn"
                >
                    <RefreshCw size={12} aria-hidden="true" />
                </button>
            )}
        </div>
        <div className="flex flex-wrap items-center gap-1 min-w-0 max-w-full">
            <div data-ui-lang-pack-actions="true" onKeyDown={handlePackActionsKeyDown} className="flex gap-1 bg-white/90 backdrop-blur-sm border border-indigo-100 rounded-lg p-1 shadow-sm transition-all motion-reduce:transition-none hover:shadow-md hover:border-indigo-300">
                <input
                    type="file"
                    ref={fileInputRef}
                    onChange={(e) => {
                        const file = e.target.files && e.target.files[0];
                        e.target.value = '';
                        if (file && typeof importLanguagePack === 'function') importLanguagePack(file);
                    }}
                    className="hidden"
                    accept=".json"
                    aria-label={languageCopy('language_selector.upload_tooltip', 'Import Language Pack')}
                />
                {/* The help anchor lives on the visible button, not the hidden input: a tour step
                    or help-mode click resolving the key must land on something a user can see. */}
                <button type="button"
                    onClick={() => fileInputRef.current && fileInputRef.current.click()} data-help-key="ui_lang_import_btn"
                    className="min-h-11 min-w-11 inline-flex items-center justify-center p-1.5 text-indigo-700 hover:bg-indigo-50 rounded transition-colors motion-reduce:transition-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                    title={languageCopy('language_selector.upload_tooltip', 'Import Language Pack')}
                    aria-label={languageCopy('language_selector.upload_tooltip', 'Import Language Pack')}
                >
                    <FolderOpen size={12} aria-hidden="true" />
                </button>
                {displayedLanguage !== 'English' && (
                    <button type="button"
                        onClick={() => { if (typeof exportLanguagePack === 'function') exportLanguagePack(); }}
                        className="min-h-11 min-w-11 inline-flex items-center justify-center p-1.5 text-indigo-700 hover:bg-indigo-50 rounded transition-colors motion-reduce:transition-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                        title={languageCopy('language_selector.download_tooltip', 'Export Language Pack')}
                        aria-label={languageCopy('language_selector.download_tooltip', 'Export Language Pack')}
                        data-help-key="ui_lang_export_btn"
                    >
                        <Download size={12} aria-hidden="true" />
                    </button>
                )}
            </div>
            <div className="flex flex-1 min-w-0 max-w-full items-center gap-1 bg-white/90 backdrop-blur-sm border border-indigo-100 rounded-lg p-1 shadow-sm transition-all motion-reduce:transition-none hover:shadow-md hover:border-indigo-300">
                <input
                    type="text"
                    ref={manualInputRef}
                    dir="auto"
                    value={manualInput}
                    maxLength={60}
                    onChange={(e) => { setUnavailableLanguage(''); setManualInput(e.target.value.slice(0, 60)); }}
                    onKeyDown={(e) => {
                      if (e.nativeEvent?.isComposing || e.isComposing || e.keyCode === 229) return;
                      if (e.altKey || e.ctrlKey || e.metaKey) return;
                      if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleManualSubmit(); }
                      else if (e.key === 'Escape' && manualInput) {
                        e.preventDefault();
                        e.stopPropagation();
                        setUnavailableLanguage('');
                        setManualInput('');
                      }
                    }}
                    placeholder={languageCopy('language_selector.search_placeholder', 'Enter Language...')}
                    // w-20 (80 px) clipped the placeholder to "Enter Languag" on the welcome screen (2026-09-13).
                    className="min-h-11 text-xs bg-transparent outline-none focus:ring-2 focus:ring-indigo-400 focus-visible:ring-2 focus-visible:ring-indigo-500 w-28 min-w-0 flex-1 px-1 text-slate-700 placeholder:text-slate-600 rounded"
                    aria-label={languageCopy('language_selector.search_placeholder', 'Enter Language...')}
                    data-help-key="ui_lang_manual_input"
                />
                <button type="button"
                    onClick={handleManualSubmit}
                    disabled={!manualInput.trim()}
                    className="min-h-11 min-w-11 inline-flex items-center justify-center p-1 bg-indigo-100 text-indigo-700 rounded hover:bg-indigo-200 transition-colors motion-reduce:transition-none focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed"
                    aria-label={languageCopy('language_selector.set_custom_label', 'Set Custom Language')}
                    data-help-key="ui_lang_manual_submit"
                >
                    <ArrowRight size={10} className="rtl:rotate-180" aria-hidden="true" />
                </button>
            </div>
        </div>
        {notice && (
            <div data-ui-lang-status-notice="" role="status" aria-live="polite" className="flex items-center flex-wrap gap-2 text-xs font-semibold text-amber-900 bg-amber-50 border border-amber-300 rounded-md px-2.5 py-1.5 text-start max-w-[20rem] leading-snug shadow-sm">
                <span style={{ overflowWrap: 'anywhere' }}>
                  {notice}
                  {!unavailableLanguage && displayedLanguage !== currentUiLanguage && <>
                    {' '}{languageCopy('language_selector.current_language', 'Current Language')}{' '}
                    <bdi lang={languageTag(displayedLanguage)}>{displayedEntry?.endonym || displayedLanguage}</bdi>
                  </>}
                </span>
                {canRetry && typeof regenerateLanguage === 'function' && (
                    <button
                        type="button"
                        data-ui-lang-retry=""
                        onClick={() => regenerateLanguage()}
                        className="shrink-0 min-h-11 px-3 py-1.5 rounded bg-amber-200 hover:bg-amber-300 text-amber-950 font-bold text-xs focus-visible:ring-2 focus-visible:ring-amber-600"
                    >
                        {languageCopy('live_share.try_again', 'Try again')}
                    </button>
                )}
            </div>
        )}
        {displayedLanguage && displayedLanguage !== 'English' && languageLoadState !== 'imported' && (
            <p data-ui-lang-ai-note="" className="text-xs font-medium text-slate-700 bg-white/90 border border-indigo-100 rounded-md px-2 py-0.5 text-start max-w-[18rem] leading-tight">
                {languageCopy('language_selector.ai_translation_note', 'Interface translated by AI; some screens are still in English.')}
            </p>
        )}
    </div>
  );
};
