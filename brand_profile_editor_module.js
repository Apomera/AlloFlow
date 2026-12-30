(function() {
'use strict';
if (window.AlloModules && window.AlloModules.BrandProfileEditor) { console.log('[CDN] BrandProfileEditor already loaded, skipping'); return; }
// brand_profile_editor_source.jsx — Brand Settings editor UI for AlloFlow
//
// The DATA layer lives in brand_profile_module.js (window.AlloModules.BrandProfile):
// CRUD + validation + WCAG contrast + CSS/HTML adapters, all localStorage-backed.
// This module is the UI that lets a teacher CREATE / edit / select brand
// profiles so the Document Builder + PDF export pipeline have something to read.
//
// Registered as window.AlloModules.BrandProfileEditor (a React component),
// opened from the Educator Hub via the standard CDNModuleGate pattern.
// build.js wraps this source in an IIFE + dedup guard (see COMPILE_PAIRS).
//
// Conventions: global React (hooks via React.useState etc.), Tailwind classes
// for chrome, INLINE styles for the brand PREVIEW (renders actual brand colors;
// React auto-escapes the text, so no XSS in the preview). All persistence goes
// through the data module's validated API — this file never touches localStorage.

let _alloW2DTFn = null;
function _alloW2DT(key, english, params) {
  const fn = typeof _alloW2DTFn === 'function' ? _alloW2DTFn : typeof window !== 'undefined' && typeof window.__alloT === 'function' ? window.__alloT : null;
  let value = '';
  try {
    value = fn ? fn(key, params) : '';
  } catch (_) {
    value = '';
  }
  const out = typeof value === 'string' && value && value !== key ? value : english;
  if (params && typeof params === 'object') {
    return String(out).replace(/\{([^{}]+)\}/g, (m, k) => params[k] !== undefined && params[k] !== null ? String(params[k]) : m);
  }
  return out;
}
const FONT_CHOICES = [{
  get label() {
    return _alloW2DT('brand_profile.ui.font_inter', 'Inter / system sans');
  },
  value: "'Inter', system-ui, sans-serif"
}, {
  get label() {
    return _alloW2DT('brand_profile.ui.font_georgia', 'Georgia serif');
  },
  value: "Georgia, 'Times New Roman', serif"
}, {
  get label() {
    return _alloW2DT('brand_profile.ui.font_system_serif', 'System serif');
  },
  value: "ui-serif, Georgia, serif"
}, {
  get label() {
    return _alloW2DT('brand_profile.ui.font_verdana', 'Verdana (high legibility)');
  },
  value: "Verdana, Geneva, sans-serif"
}, {
  get label() {
    return _alloW2DT('brand_profile.ui.font_atkinson', 'Atkinson Hyperlegible');
  },
  value: "'Atkinson Hyperlegible', system-ui, sans-serif"
}, {
  get label() {
    return _alloW2DT('brand_profile.ui.font_monospace', 'Monospace');
  },
  value: "ui-monospace, 'Cascadia Code', monospace"
}];
const COLOR_FIELDS = [{
  key: 'heading',
  get label() {
    return _alloW2DT('brand_profile.ui.color_heading', 'Heading');
  }
}, {
  key: 'body',
  get label() {
    return _alloW2DT('brand_profile.ui.color_body', 'Body text');
  }
}, {
  key: 'accent',
  get label() {
    return _alloW2DT('brand_profile.ui.color_accent', 'Accent / links');
  }
}, {
  key: 'bg',
  get label() {
    return _alloW2DT('brand_profile.ui.color_bg', 'Page background');
  }
}, {
  key: 'cardBg',
  get label() {
    return _alloW2DT('brand_profile.ui.color_card_bg', 'Card background');
  }
}, {
  key: 'cardBorder',
  get label() {
    return _alloW2DT('brand_profile.ui.color_card_border', 'Card border');
  }
}];
const BRAND_PALETTE_PRESETS = [{
  id: 'classic_navy',
  get label() {
    return _alloW2DT('brand_profile.ui.preset_classic_navy', 'Classic Navy');
  },
  colors: {
    heading: '#1e3a5f',
    accent: '#1d4ed8',
    body: '#1f2937',
    bg: '#ffffff',
    cardBg: '#f8fafc',
    cardBorder: '#cbd5e1'
  }
}, {
  id: 'forest_slate',
  get label() {
    return _alloW2DT('brand_profile.ui.preset_forest_slate', 'Forest Slate');
  },
  colors: {
    heading: '#14532d',
    accent: '#0f766e',
    body: '#1e293b',
    bg: '#ffffff',
    cardBg: '#f0fdf4',
    cardBorder: '#bbf7d0'
  }
}, {
  id: 'warm_burgundy',
  get label() {
    return _alloW2DT('brand_profile.ui.preset_warm_heritage', 'Warm Heritage');
  },
  colors: {
    heading: '#7f1d1d',
    accent: '#9a3412',
    body: '#292524',
    bg: '#fffdf9',
    cardBg: '#fef7ed',
    cardBorder: '#fed7aa'
  }
}, {
  id: 'high_contrast_ink',
  get label() {
    return _alloW2DT('brand_profile.ui.preset_high_contrast_ink', 'High-Contrast Ink');
  },
  colors: {
    heading: '#0f172a',
    accent: '#4338ca',
    body: '#000000',
    bg: '#ffffff',
    cardBg: '#f1f5f9',
    cardBorder: '#94a3b8'
  }
}];
function paletteMatches(current, presetColors) {
  if (!current || !presetColors) return false;
  return COLOR_FIELDS.every(function (f) {
    return normHex(current[f.key]).toLowerCase() === normHex(presetColors[f.key]).toLowerCase();
  });
}

// Access the data module lazily (load-order safe).
function BP() {
  return typeof window !== 'undefined' && window.AlloModules && window.AlloModules.BrandProfile || null;
}
function normHex(v) {
  let h = String(v || '').trim();
  if (h && h[0] !== '#') h = '#' + h;
  return h;
}
function toPickerHex(v) {
  const h = normHex(v);
  if (/^#[0-9a-fA-F]{6}$/.test(h)) return h;
  if (/^#[0-9a-fA-F]{3}$/.test(h)) {
    return '#' + h[1] + h[1] + h[2] + h[2] + h[3] + h[3];
  }
  return '#000000';
}
function _ensureBrandProfileEditorA11yCss() {
  if (typeof document === 'undefined' || !document.head || typeof document.getElementById !== 'function' || typeof document.createElement !== 'function') return;
  if (document.getElementById('allo-brand-profile-editor-a11y-css')) return;
  const style = document.createElement('style');
  style.id = 'allo-brand-profile-editor-a11y-css';
  style.textContent = '[data-brand-profile-editor="true"] button,[data-brand-profile-editor="true"] a,[data-brand-profile-editor="true"] summary,[data-brand-profile-editor="true"] [role="button"],[data-brand-profile-editor="true"] input,[data-brand-profile-editor="true"] select,[data-brand-profile-editor="true"] textarea,[data-brand-profile-editor="true"] label{touch-action:manipulation}' + '[data-brand-profile-editor="true"] :focus-visible{outline:2px solid #2563eb;outline-offset:2px}' + '.theme-contrast [data-brand-profile-editor="true"] :focus-visible{outline:2px solid #ffff00 !important;outline-offset:2px !important}' + '[data-brand-profile-editor="true"][data-reading-theme]:not([data-reading-theme="default"]){background:var(--allo-rt-bg, #ffffff) !important;color:var(--allo-rt-fg, #0f172a) !important;font-family:var(--allo-font-family, inherit);line-height:var(--allo-line-height, inherit);letter-spacing:var(--allo-letter-spacing, inherit)}' + '[data-brand-profile-editor="true"][data-reading-theme]:not([data-reading-theme="default"]) .bg-slate-50,[data-brand-profile-editor="true"][data-reading-theme]:not([data-reading-theme="default"]) .bg-white:not([data-brand-preview="true"]){background:var(--allo-rt-surface, var(--allo-rt-bg, #ffffff)) !important;color:var(--allo-rt-fg, #0f172a) !important;border-color:var(--allo-rt-border, #cbd5e1) !important}' + '@media (forced-colors: active){[data-brand-profile-editor="true"][role="dialog"],[data-brand-profile-editor="true"][role="alertdialog"]{border:2px solid CanvasText !important}[data-brand-profile-editor="true"] :focus-visible{outline:2px solid Highlight !important;outline-offset:2px !important}}' + '@media (prefers-reduced-motion: reduce){[data-brand-profile-editor="true"],[data-brand-profile-editor="true"] *{animation-duration:0.001ms !important;animation-iteration-count:1 !important;transition-duration:0.001ms !important;scroll-behavior:auto !important}}' + '@media print{[data-brand-profile-editor="true"],div.fixed:has(>[data-brand-profile-editor="true"]){display:none !important}}' + '@media screen{' + '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) [data-brand-profile-editor="true"]{background-color:var(--allo-rt-surface,#faf3e0)!important;color:var(--allo-rt-fg,#1f2937)!important;border-color:var(--allo-rt-border,#d6cbb3)!important}' + '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) [data-brand-profile-editor="true"] :where(div,section,aside,header,footer,p,span,label)[class*="bg-"]:not([data-brand-preview="true"]):not([data-brand-preview="true"] *):not([class*="bg-indigo-6"]):not([class*="bg-indigo-7"]):not([class*="bg-blue-6"]):not([class*="bg-blue-7"]):not([class*="bg-red-6"]):not([class*="bg-red-7"]){background-color:var(--allo-rt-surface-raised,#f4ead1)!important;background-image:none!important;color:var(--allo-rt-fg,#1f2937)!important;border-color:var(--allo-rt-border,#d6cbb3)!important}' + '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) [data-brand-profile-editor="true"] :where(h1,h2,h3,h4,p,span,label,li,div):not([data-brand-preview="true"]):not([data-brand-preview="true"] *):not(.text-white):not([class*="bg-indigo-6"]):not([class*="bg-indigo-7"]):not([class*="bg-blue-6"]):not([class*="bg-blue-7"]):not([class*="bg-red-6"]):not([class*="bg-red-7"]){color:var(--allo-rt-fg,#1f2937)!important}' + '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) [data-brand-profile-editor="true"] :where(input:not([type="color"]),select,textarea){background-color:var(--allo-rt-surface,#faf3e0)!important;color:var(--allo-rt-fg,#1f2937)!important;border-color:var(--allo-rt-border,#94a3b8)!important}' + ':is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-brand-profile-editor="true"]{background-color:#0f172a!important;color:#f1f5f9!important;border:1px solid #334155!important}' + ':is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-brand-profile-editor="true"] :where(div,section,aside,header,footer,p,span,label)[class*="bg-"]:not([data-brand-preview="true"]):not([data-brand-preview="true"] *):not([class*="bg-indigo-6"]):not([class*="bg-indigo-7"]):not([class*="bg-blue-6"]):not([class*="bg-blue-7"]):not([class*="bg-red-6"]):not([class*="bg-red-7"]){background-color:#1e293b!important;background-image:none!important;color:#f1f5f9!important;border-color:#334155!important}' + ':is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-brand-profile-editor="true"] :where([class*="text-slate-"],[class*="text-gray-"],[class*="text-indigo-"],[class*="text-blue-"],[class*="text-emerald-"],[class*="text-amber-"],[class*="text-red-"]):not([data-brand-preview="true"]):not([data-brand-preview="true"] *):not(.text-white){color:#e2e8f0!important}' + ':is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-brand-profile-editor="true"] :where(button:not([class*="bg-indigo-6"]):not([class*="bg-indigo-7"]):not([class*="bg-blue-6"]):not([class*="bg-blue-7"]):not([class*="bg-red-6"]):not([class*="bg-red-7"])){background-color:#1e293b!important;color:#f1f5f9!important;border-color:#475569!important}' + ':is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-brand-profile-editor="true"] :where(input:not([type="color"]),select,textarea){background-color:#020617!important;color:#f8fafc!important;border-color:#475569!important}' + ':is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-brand-profile-editor="true"] a:not([data-brand-preview="true"] *){color:#93c5fd!important}' + ':is(.theme-contrast,[data-reading-theme="highContrast"]) [data-brand-profile-editor="true"]{background-color:#000000!important;color:#ffffff!important;border:2px solid #ffff00!important}' + ':is(.theme-contrast,[data-reading-theme="highContrast"]) [data-brand-profile-editor="true"] :where(div,section,aside,header,footer,p,span,label)[class*="bg-"]:not([data-brand-preview="true"]):not([data-brand-preview="true"] *){background-color:#000000!important;background-image:none!important;color:#ffffff!important;border-color:#ffff00!important}' + ':is(.theme-contrast,[data-reading-theme="highContrast"]) [data-brand-profile-editor="true"] :where(h1,h2,h3,h4,p,span,label,li,div):not([data-brand-preview="true"]):not([data-brand-preview="true"] *){color:#ffffff!important}' + ':is(.theme-contrast,[data-reading-theme="highContrast"]) [data-brand-profile-editor="true"] button{background-color:#000000!important;background-image:none!important;color:#ffff00!important;border:2px solid #ffff00!important}' + ':is(.theme-contrast,[data-reading-theme="highContrast"]) [data-brand-profile-editor="true"] button *{color:#ffff00!important}' + ':is(.theme-contrast,[data-reading-theme="highContrast"]) [data-brand-profile-editor="true"] button:is([aria-pressed="true"],[class*="bg-indigo-6"],[class*="bg-indigo-7"],[class*="bg-blue-6"],[class*="bg-blue-7"]){background-color:#ffff00!important;color:#000000!important;border-color:#ffff00!important}' + ':is(.theme-contrast,[data-reading-theme="highContrast"]) [data-brand-profile-editor="true"] button:is([aria-pressed="true"],[class*="bg-indigo-6"],[class*="bg-indigo-7"],[class*="bg-blue-6"],[class*="bg-blue-7"]) *{color:#000000!important}' + ':is(.theme-contrast,[data-reading-theme="highContrast"]) [data-brand-profile-editor="true"] :where(input:not([type="color"]),select,textarea){background-color:#000000!important;color:#ffffff!important;border:2px solid #ffff00!important}' + 'html body [data-brand-profile-editor="true"] [data-brand-preview="true"]{background-color:var(--bp-bg,#ffffff)!important;background-image:none!important;color:var(--bp-body,#1f2937)!important;border-color:var(--bp-card-border,#cbd5e1)!important}' + 'html body [data-brand-profile-editor="true"] [data-brand-preview="true"] [data-bp-header="true"]{background-color:var(--bp-heading,#1e3a8a)!important;color:var(--bp-bg,#ffffff)!important}' + 'html body [data-brand-profile-editor="true"] [data-brand-preview="true"] [data-bp-header="true"] *{color:var(--bp-bg,#ffffff)!important}' + 'html body [data-brand-profile-editor="true"] [data-brand-preview="true"] [data-bp-inner="true"]{background-color:var(--bp-bg,#ffffff)!important;color:var(--bp-body,#1f2937)!important}' + 'html body [data-brand-profile-editor="true"] [data-brand-preview="true"] [data-bp-heading="true"]{color:var(--bp-heading,#1e3a8a)!important;background-color:transparent!important}' + 'html body [data-brand-profile-editor="true"] [data-brand-preview="true"] [data-bp-body="true"]{color:var(--bp-body,#1f2937)!important;background-color:transparent!important}' + 'html body [data-brand-profile-editor="true"] [data-brand-preview="true"] [data-bp-body="true"] > span{color:var(--bp-accent,#2563eb)!important;background-color:transparent!important}' + 'html body [data-brand-profile-editor="true"] [data-brand-preview="true"] [data-bp-card="true"]{background-color:var(--bp-card-bg,#f8fafc)!important;border-color:var(--bp-card-border,#cbd5e1)!important;color:var(--bp-body,#1f2937)!important}' + 'html body [data-brand-profile-editor="true"] [data-brand-preview="true"] [data-bp-card="true"] *{color:var(--bp-body,#1f2937)!important;background-color:transparent!important}' + 'html body [data-brand-profile-editor="true"] [data-brand-preview="true"] [data-bp-footer="true"]{background-color:var(--bp-bg,#ffffff)!important;border-top-color:var(--bp-card-border,#cbd5e1)!important;color:var(--bp-body,#1f2937)!important}' + 'html body [data-brand-profile-editor="true"] [data-brand-preview="true"] [data-bp-footer="true"] *{color:var(--bp-body,#1f2937)!important;background-color:transparent!important}' + '}';
  document.head.appendChild(style);
}
try {
  _ensureBrandProfileEditorA11yCss();
} catch (_) {}
function BrandProfileEditor(props) {
  React.useEffect(function () {
    _ensureBrandProfileEditorA11yCss();
  }, []);
  const rawOnClose = props.onClose || function () {};
  if (typeof props.t === 'function') _alloW2DTFn = props.t;
  const t = function (k, d, params) {
    const p = params && typeof params === 'object' ? params : d && typeof d === 'object' ? d : undefined;
    const fb = typeof d === 'string' ? d : k;
    return _alloW2DT(k, fb, p);
  };
  const addToast = typeof props.addToast === 'function' ? props.addToast : function () {};
  const api = BP();
  const blankDraft = React.useCallback(function () {
    const d = api ? api.DEFAULT_COLORS : {
      heading: '#1e3a5f',
      accent: '#2563eb',
      body: '#1f2937',
      bg: '#ffffff',
      cardBg: '#f8fafc',
      cardBorder: '#e2e8f0'
    };
    const f = api ? api.DEFAULT_FONTS : {
      body: "'Inter', system-ui, sans-serif",
      heading: null
    };
    return {
      id: null,
      name: '',
      colors: Object.assign({}, d),
      fonts: Object.assign({}, f),
      logo: null,
      header: {
        text: '',
        showLogo: false
      },
      footer: {
        text: '',
        showPageNumber: false
      }
    };
  }, [api]);
  const [profiles, setProfiles] = React.useState([]);
  const [activeId, setActiveId] = React.useState(null);
  const [draft, setDraft] = React.useState(blankDraft);
  const [profileQuery, setProfileQuery] = React.useState('');
  const profileComposingRef = React.useRef(false);
  const fileInputRef = React.useRef(null);
  const importInputRef = React.useRef(null);
  const dialogRef = React.useRef(null);
  const closeButtonRef = React.useRef(null);
  const deleteDialogRef = React.useRef(null);
  const deleteTriggerRef = React.useRef(null);
  const [deleteRequest, setDeleteRequest] = React.useState(null);
  React.useEffect(function () {
    if (!deleteRequest) return undefined;
    const dialog = deleteDialogRef.current;
    if (!dialog) return undefined;
    const trapStack = window.__alloFocusTrapStack || (window.__alloFocusTrapStack = []);
    const deleteTrap = {
      root: dialog
    };
    trapStack.push(deleteTrap);
    const isTopTrap = function () {
      return trapStack[trapStack.length - 1] === deleteTrap;
    };
    const cancel = dialog.querySelector('[data-safe-default="true"]');
    if (cancel) cancel.focus();else dialog.focus();
    const getFocusable = function () {
      return Array.from(dialog.querySelectorAll('button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')).filter(function (el) {
        if (el.closest('[hidden], [inert], [aria-hidden="true"]')) return false;
        if (typeof window !== 'undefined' && typeof window.getComputedStyle === 'function') {
          for (let node = el; node && node !== dialog.parentElement; node = node.parentElement) {
            const st = window.getComputedStyle(node);
            if (st && (st.display === 'none' || st.visibility === 'hidden')) return false;
            if (node === dialog) break;
          }
        }
        return true;
      });
    };
    const onKeyDown = function (event) {
      if (event.target && typeof event.target.closest === 'function' && event.target.closest('[data-allo-reading-settings]')) return;
      if (event.defaultPrevented || !isTopTrap()) return;
      if (event.key === 'Escape') {
        if (event.nativeEvent && event.nativeEvent.isComposing || event.isComposing || event.keyCode === 229 || event.ctrlKey || event.metaKey || event.altKey) return;
        event.preventDefault();
        event.stopPropagation();
        closeDeleteDialog();
        return;
      }
      if (event.key !== 'Tab') return;
      if (event.nativeEvent && event.nativeEvent.isComposing || event.isComposing || event.keyCode === 229 || event.ctrlKey || event.metaKey || event.altKey) return;
      const focusable = getFocusable();
      if (!focusable.length) {
        event.preventDefault();
        dialog.focus();
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (!dialog.contains(document.activeElement) || document.activeElement === dialog) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
      } else if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return function () {
      document.removeEventListener('keydown', onKeyDown);
      const idx = trapStack.indexOf(deleteTrap);
      if (idx !== -1) trapStack.splice(idx, 1);
      const trigger = deleteTriggerRef.current;
      if (trigger && trigger.isConnected && typeof trigger.focus === 'function') trigger.focus();
    };
  }, [Boolean(deleteRequest)]);
  const onCloseRef = React.useRef(rawOnClose);
  onCloseRef.current = rawOnClose;
  const backdropDownRef = React.useRef(false);
  React.useEffect(function () {
    const dialog = dialogRef.current;
    if (!dialog || typeof document === 'undefined') return undefined;
    const previousFocus = document.activeElement;
    const trapStack = window.__alloFocusTrapStack || (window.__alloFocusTrapStack = []);
    const trap = {
      root: dialog
    };
    trapStack.push(trap);
    const isTopTrap = function () {
      return trapStack[trapStack.length - 1] === trap;
    };
    const isolated = [];
    const seenSiblings = new Set();
    let cursor = dialog.parentElement || dialog;
    while (cursor && cursor.parentElement) {
      const parent = cursor.parentElement;
      Array.from(parent.children).forEach(function (sibling) {
        if (!sibling || sibling === cursor || seenSiblings.has(sibling) || !sibling.tagName || /^(SCRIPT|STYLE|LINK|TEMPLATE)$/i.test(sibling.tagName) || typeof sibling.matches === 'function' && sibling.matches('[aria-live], [role="status"], [role="alert"], [data-toast-region], [data-allo-reading-settings]')) return;
        seenSiblings.add(sibling);
        isolated.push({
          sibling: sibling,
          hadInert: sibling.hasAttribute('inert'),
          prevInert: sibling.inert,
          ariaHidden: sibling.getAttribute('aria-hidden')
        });
        try {
          sibling.inert = true;
        } catch (_) {}
        try {
          sibling.setAttribute('inert', '');
        } catch (_) {}
        try {
          sibling.setAttribute('aria-hidden', 'true');
        } catch (_) {}
      });
      if (parent === document.body) break;
      cursor = parent;
    }
    const body = document.body;
    const scrollLock = window.__alloScrollLockState || (window.__alloScrollLockState = {
      count: 0,
      prev: ''
    });
    let scrollLocked = false;
    try {
      if (body) {
        scrollLocked = true;
        if (++scrollLock.count === 1) {
          scrollLock.prev = body.style.overflow;
          body.style.overflow = 'hidden';
        }
      }
    } catch (_) {}
    if (!dialog.contains(document.activeElement)) (closeButtonRef.current || dialog).focus();
    const getFocusable = function () {
      return Array.from(dialog.querySelectorAll('button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), summary, [tabindex]:not([tabindex="-1"])')).filter(function (el) {
        if (el.closest('[hidden], [inert], [aria-hidden="true"]')) return false;
        const closedDetails = el.closest('details:not([open])');
        if (closedDetails && !(el.tagName === 'SUMMARY' && el.parentElement === closedDetails)) return false;
        if (typeof window !== 'undefined' && typeof window.getComputedStyle === 'function') {
          for (let node = el; node && node !== dialog.parentElement; node = node.parentElement) {
            const st = window.getComputedStyle(node);
            if (st && (st.display === 'none' || st.visibility === 'hidden')) return false;
            if (node === dialog) break;
          }
        }
        return true;
      });
    };
    const onKeyDown = function (event) {
      if (event.target && typeof event.target.closest === 'function' && event.target.closest('[data-allo-reading-settings]')) return;
      if (event.defaultPrevented || !dialog.isConnected || !isTopTrap()) return;
      if (event.key === 'Escape') {
        if (event.nativeEvent && event.nativeEvent.isComposing || event.isComposing || event.keyCode === 229 || event.ctrlKey || event.metaKey || event.altKey) return;
        try {
          if (event.target && typeof event.target.matches === 'function' && event.target.matches('select:open')) return;
        } catch (_) {}
        event.preventDefault();
        event.stopPropagation();
        if (dialog.querySelector('[data-brand-listen="true"][aria-pressed="true"]')) {
          if (typeof stopBrandSpeechRef.current === 'function') stopBrandSpeechRef.current();
          return;
        }
        const openDetails = event.target && typeof event.target.closest === 'function' ? event.target.closest('details[open]') : null;
        if (openDetails && dialog.contains(openDetails)) {
          openDetails.open = false;
          const sum = openDetails.querySelector(':scope > summary');
          if (sum && typeof sum.focus === 'function') sum.focus({
            preventScroll: true
          });
          return;
        }
        if (typeof stopBrandSpeechRef.current === 'function') stopBrandSpeechRef.current();
        if (typeof onCloseRef.current === 'function') onCloseRef.current();
        return;
      }
      if (event.key !== 'Tab') return;
      if (event.nativeEvent && event.nativeEvent.isComposing || event.isComposing || event.keyCode === 229 || event.ctrlKey || event.metaKey || event.altKey) return;
      const focusable = getFocusable();
      if (!focusable.length) {
        event.preventDefault();
        dialog.focus();
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (!dialog.contains(document.activeElement) || document.activeElement === dialog) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
      } else if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return function () {
      document.removeEventListener('keydown', onKeyDown);
      try {
        if (scrollLocked && body) {
          scrollLock.count = Math.max(0, scrollLock.count - 1);
          if (scrollLock.count === 0) body.style.overflow = scrollLock.prev;
        }
      } catch (_) {}
      isolated.forEach(function (entry) {
        const sibling = entry.sibling;
        if (!sibling || !sibling.isConnected) return;
        if (!entry.hadInert) {
          try {
            sibling.inert = false;
          } catch (_) {}
          try {
            sibling.removeAttribute('inert');
          } catch (_) {}
        } else {
          /* already inert when this dialog opened: leave it as it is now */
        }
        if (entry.ariaHidden == null) {
          try {
            sibling.removeAttribute('aria-hidden');
          } catch (_) {}
        } else {
          try {
            if (entry.ariaHidden !== 'true') sibling.setAttribute('aria-hidden', entry.ariaHidden);
          } catch (_) {}
        }
      });
      const wasTop = isTopTrap();
      const idx = trapStack.lastIndexOf(trap);
      if (idx !== -1) trapStack.splice(idx, 1);
      if (wasTop && previousFocus && previousFocus.isConnected && previousFocus !== document.body && previousFocus !== document.documentElement) {
        if (typeof previousFocus.focus === 'function') previousFocus.focus();
      }
    };
  }, []);
  const refresh = React.useCallback(function () {
    if (!api) return;
    try {
      setProfiles(api.listBrandProfiles());
      const active = api.getActiveBrandProfile();
      setActiveId(active ? active.id : null);
    } catch (e) {/* read failures already warn in the data module */}
  }, [api]);
  React.useEffect(function () {
    refresh();
    function onChange() {
      refresh();
    }
    window.addEventListener('alloflow:brand-profile-changed', onChange);
    return function () {
      window.removeEventListener('alloflow:brand-profile-changed', onChange);
    };
  }, [refresh]);

  // Live validation of the current draft (errors block save; warnings advise).
  const validation = React.useMemo(function () {
    if (!api) return {
      ok: true,
      errors: [],
      warnings: []
    };
    try {
      return api.validateBrandProfile(draft);
    } catch (e) {
      return {
        ok: false,
        errors: ['Validation failed: ' + e.message],
        warnings: []
      };
    }
  }, [api, draft]);
  function setColor(key, value) {
    const raw = String(value == null ? '' : value);
    const trimmed = raw.trim();
    const next = trimmed && trimmed[0] !== '#' ? '#' + trimmed : raw;
    setDraft(function (d) {
      return Object.assign({}, d, {
        colors: Object.assign({}, d.colors, {
          [key]: next
        })
      });
    });
  }
  function applyPreset(preset) {
    if (!preset || !preset.colors) return;
    setDraft(function (d) {
      return Object.assign({}, d, {
        colors: Object.assign({}, d.colors, preset.colors)
      });
    });
    addToast(t('brand.preset_applied', 'Applied ' + preset.label + ' palette'), 'info');
  }
  function setField(key, value) {
    setDraft(function (d) {
      return Object.assign({}, d, {
        [key]: value
      });
    });
  }
  function setHeader(patch) {
    setDraft(function (d) {
      return Object.assign({}, d, {
        header: Object.assign({}, d.header, patch)
      });
    });
  }
  function setFooter(patch) {
    setDraft(function (d) {
      return Object.assign({}, d, {
        footer: Object.assign({}, d.footer, patch)
      });
    });
  }
  function editProfile(p) {
    setArmRemoveLogo(false);
    setDraft(JSON.parse(JSON.stringify(p)));
  }
  function newProfile() {
    setArmRemoveLogo(false);
    setDraft(blankDraft());
  }
  function autoFix() {
    if (!api) return;
    try {
      const res = api.autoFixBrandColors(draft, 4.5);
      setDraft(function (d) {
        return Object.assign({}, d, {
          colors: res.profile.colors
        });
      });
      if (res.fixes && res.fixes.length) {
        addToast(t('brand.autofix_applied', 'Adjusted ' + res.fixes.length + ' color(s) to meet contrast'), 'success');
      } else {
        addToast(t('brand.autofix_none', 'Colors already meet contrast'), 'info');
      }
    } catch (e) {
      addToast(t('brand.autofix_failed', 'Auto-fix failed: ') + e.message, 'error');
    }
  }
  function save() {
    if (!api) return;
    const res = api.saveBrandProfile(draft);
    if (res.ok) {
      addToast(t('brand.saved', 'Brand profile saved'), 'success');
      if (res.warnings && res.warnings.length) {
        addToast(res.warnings.length + ' ' + t('brand.contrast_warnings', 'contrast warning(s) — see editor'), 'info');
      }
      setDraft(function (d) {
        return Object.assign({}, d, {
          id: res.id
        });
      });
      refresh();
    } else {
      addToast(res.errors && res.errors[0] || t('brand.save_failed', 'Could not save — fix the errors shown'), 'error');
    }
  }
  function makeActive(id) {
    if (!api) return;
    if (api.setActiveBrandProfile(id)) {
      addToast(t('brand.set_active', 'Active brand set'), 'success');
      refresh();
    }
  }
  function requestRemove(event, id, name) {
    deleteTriggerRef.current = event.currentTarget;
    setDeleteRequest({
      id: id,
      name: name || t('brand.unnamed', 'unnamed profile')
    });
  }
  const mountedRef = React.useRef(true);
  const deleteFocusTimerRef = React.useRef(null);
  const [armRemoveLogo, setArmRemoveLogo] = React.useState(false);
  React.useEffect(function () {
    mountedRef.current = true;
    return function () {
      mountedRef.current = false;
      if (deleteFocusTimerRef.current) {
        window.clearTimeout(deleteFocusTimerRef.current);
        deleteFocusTimerRef.current = null;
      }
    };
  }, []);
  function closeDeleteDialog() {
    setDeleteRequest(null);
    if (deleteFocusTimerRef.current) window.clearTimeout(deleteFocusTimerRef.current);
    deleteFocusTimerRef.current = window.setTimeout(function () {
      deleteFocusTimerRef.current = null;
      if (!mountedRef.current) return;
      const trigger = deleteTriggerRef.current;
      if (trigger && trigger.isConnected && typeof trigger.focus === 'function') trigger.focus();else if (closeButtonRef.current) closeButtonRef.current.focus();
    }, 0);
  }
  function confirmRemove() {
    if (!api || !deleteRequest) return;
    const id = deleteRequest.id;
    if (api.deleteBrandProfile(id)) {
      addToast(t('brand.deleted', 'Brand profile deleted'), 'success');
      if (draft.id === id) newProfile();
      refresh();
    }
    closeDeleteDialog();
  }
  function exportProfile(id) {
    if (!api) return;
    const json = api.exportBrandProfile(id);
    if (!json) {
      addToast(t('brand.export_failed', 'Nothing to export'), 'error');
      return;
    }
    try {
      const blob = new Blob([json], {
        type: 'application/json;charset=utf-8'
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = (id || 'brand-profile') + '.alloflow-brand.json';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(function () {
        try {
          URL.revokeObjectURL(url);
        } catch (_) {}
      }, 1500);
    } catch (e) {
      addToast(t('brand.export_failed_error', 'Export failed: ') + e.message, 'error');
    }
  }
  function onImportFile(e) {
    if (!api) return;
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    if (typeof file.size === 'number' && file.size > 2 * 1024 * 1024) {
      addToast(t('brand.import_too_large', 'Brand profile file exceeds the 2 MB safety limit.'), 'error');
      e.target.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onload = function () {
      if (!mountedRef.current) return;
      const res = api.importBrandProfile(String(reader.result || ''));
      if (res.ok) {
        addToast(t('brand.imported', 'Brand profile imported'), 'success');
        refresh();
        const imported = api.getBrandProfile(res.id);
        if (imported) editProfile(imported);
      } else {
        addToast(res.errors && res.errors[0] || t('brand.import_failed', 'Import failed'), 'error');
      }
    };
    reader.onerror = function () {
      if (mountedRef.current) addToast(t('brand.import_failed', 'Import failed'), 'error');
    };
    reader.readAsText(file);
    e.target.value = '';
  }
  function safeRasterLogoSrc(raw) {
    if (typeof raw !== 'string') return '';
    var trimmed = raw.trim();
    if (!trimmed || trimmed.length > 750 * 1024) return '';
    return /^data:image\/(?:png|jpe?g|webp|gif);base64,[A-Za-z0-9+/=]+$/i.test(trimmed) ? trimmed : '';
  }
  function onLogoFile(e) {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    if (!/^image\/(?:png|jpe?g|webp|gif)$/i.test(String(file.type || ''))) {
      addToast(t('brand.logo_raster_only', 'Please choose a PNG, JPEG, WebP, or GIF image'), 'error');
      e.target.value = '';
      return;
    }
    if (file.size > 512 * 1024) {
      addToast(t('brand.logo_too_big', 'Logo is over 512 KB — please use a smaller image'), 'error');
      e.target.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onload = function () {
      if (!mountedRef.current) return;
      const safeSrc = safeRasterLogoSrc(String(reader.result || ''));
      if (!safeSrc) {
        addToast(t('brand.logo_raster_only', 'Please choose a PNG, JPEG, WebP, or GIF image'), 'error');
        return;
      }
      setArmRemoveLogo(false);
      setDraft(function (d) {
        return Object.assign({}, d, {
          logo: {
            src: safeSrc,
            alt: d.logo && d.logo.alt || '',
            width: null,
            height: null
          }
        });
      });
    };
    reader.onerror = function () {
      if (mountedRef.current) addToast(t('brand.logo_read_failed', 'Could not read logo file'), 'error');
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  }
  function setLogoAlt(alt) {
    setDraft(function (d) {
      return Object.assign({}, d, {
        logo: d.logo ? Object.assign({}, d.logo, {
          alt: alt
        }) : {
          src: '',
          alt: alt
        }
      });
    });
  }
  function removeLogo() {
    setDraft(function (d) {
      return Object.assign({}, d, {
        logo: null,
        header: Object.assign({}, d.header, {
          showLogo: false
        })
      });
    });
  }
  const c = draft.colors || {};
  const headingFont = draft.fonts && draft.fonts.heading || draft.fonts && draft.fonts.body || 'inherit';
  const bodyFont = draft.fonts && draft.fonts.body || 'inherit';
  const contrastPairs = React.useMemo(function () {
    if (!api || typeof api.contrastRatio !== 'function') return [];
    const bgHex = normHex(c.bg);
    if (!api.isValidHex(bgHex)) return [];
    return [{
      key: 'heading',
      label: t('brand.contrast_heading', 'Heading'),
      hex: normHex(c.heading)
    }, {
      key: 'body',
      label: t('brand.contrast_body', 'Body'),
      hex: normHex(c.body)
    }, {
      key: 'accent',
      label: t('brand.contrast_accent', 'Accent'),
      hex: normHex(c.accent)
    }].map(function (item) {
      const ratio = api.isValidHex(item.hex) ? api.contrastRatio(item.hex, bgHex) : 0;
      return {
        key: item.key,
        label: item.label,
        ratio: ratio,
        formatted: ratio > 0 ? ratio.toFixed(1) + ':1' : '—',
        passesAA: ratio >= 4.5,
        passesAAA: ratio >= 7
      };
    });
  }, [api, c.heading, c.body, c.accent, c.bg]);
  const normalizedProfileQuery = profileQuery.trim().toLowerCase();
  const visibleProfiles = React.useMemo(function () {
    if (!normalizedProfileQuery) return profiles;
    return profiles.filter(function (p) {
      return String(p && p.name || '').toLowerCase().indexOf(normalizedProfileQuery) !== -1;
    });
  }, [profiles, normalizedProfileQuery]);
  const brandMountedRef = React.useRef(true);
  const bionicOn = typeof window !== 'undefined' && typeof window.__alloUseBionic === 'function' ? window.__alloUseBionic() : false;
  const bt = function (str) {
    return bionicOn && typeof window !== 'undefined' && typeof window.__alloBionicReact === 'function' && typeof str === 'string' ? window.__alloBionicReact(str) : str;
  };
  const [readingTheme, setReadingTheme] = React.useState(function () {
    try {
      return typeof window !== 'undefined' && window.__alloReadingSettings && typeof window.__alloReadingSettings.get === 'function' ? (window.__alloReadingSettings.get() || {}).readingTheme || 'default' : 'default';
    } catch (_) {
      return 'default';
    }
  });
  const [rsReady, setRsReady] = React.useState(function () {
    try {
      return typeof window !== 'undefined' && (typeof window.__alloOpenReadingSettings === 'function' && !!(window.__alloReadingSettings && typeof window.__alloReadingSettings.get === 'function') || !!(window.AlloModules && window.AlloModules.UIFontLibrary && typeof window.AlloModules.UIFontLibrary.readingSettingsAvailable === 'function' && window.AlloModules.UIFontLibrary.readingSettingsAvailable()));
    } catch (_) {
      return false;
    }
  });
  const [isSpeaking, setIsSpeaking] = React.useState(false);
  const speakingRef = React.useRef(false);
  const isBrandGlobalMuted = function () {
    if (typeof window === 'undefined') return false;
    if (typeof window.__alloIsGlobalMuted === 'function') {
      try {
        if (window.__alloIsGlobalMuted()) return true;
      } catch (_) {}
    }
    return !!(window.__alloMuted || window._alloGlobalMute || window._alloGlobalMuted);
  };
  const stopBrandSpeech = React.useCallback(function () {
    speakingRef.current = false;
    if (brandMountedRef.current) setIsSpeaking(false);
    try {
      if (typeof window !== 'undefined' && window.AlloSpeechPlayer && typeof window.AlloSpeechPlayer.stop === 'function') window.AlloSpeechPlayer.stop();
    } catch (_) {}
    try {
      if (typeof window !== 'undefined' && window.speechSynthesis && typeof window.speechSynthesis.cancel === 'function') window.speechSynthesis.cancel();
    } catch (_) {}
  }, []);
  const stopBrandSpeechRef = React.useRef(stopBrandSpeech);
  stopBrandSpeechRef.current = stopBrandSpeech;
  const handleBrandClose = function () {
    stopBrandSpeech();
    if (typeof onCloseRef.current === 'function') onCloseRef.current();
  };
  const onClose = function (e) {
    if (e && e.target) {
      if (typeof e.target.closest === 'function' && e.target.closest('[data-allo-reading-settings]')) return;
      const allow = backdropDownRef.current;
      backdropDownRef.current = false;
      if (!allow || e.target !== e.currentTarget) return;
    }
    handleBrandClose();
  };
  React.useEffect(function () {
    brandMountedRef.current = true;
    const syncRs = function () {
      try {
        if (typeof window !== 'undefined' && window.__alloReadingSettings && typeof window.__alloReadingSettings.get === 'function') {
          setReadingTheme((window.__alloReadingSettings.get() || {}).readingTheme || 'default');
        }
        const avail = typeof window !== 'undefined' && (typeof window.__alloOpenReadingSettings === 'function' && !!(window.__alloReadingSettings && typeof window.__alloReadingSettings.get === 'function') || !!(window.AlloModules && window.AlloModules.UIFontLibrary && typeof window.AlloModules.UIFontLibrary.readingSettingsAvailable === 'function' && window.AlloModules.UIFontLibrary.readingSettingsAvailable()));
        setRsReady(avail);
      } catch (_) {}
    };
    const onMute = function () {
      if (isBrandGlobalMuted()) stopBrandSpeech();
    };
    const onSpeechState = function (ev) {
      if (ev && ev.detail && ev.detail.speaking === false && speakingRef.current) {
        speakingRef.current = false;
        if (brandMountedRef.current) setIsSpeaking(false);
      }
    };
    syncRs();
    if (typeof window !== 'undefined') {
      window.addEventListener('alloflow:reading-settings-changed', syncRs);
      window.addEventListener('alloflow:module-registry-changed', syncRs);
      window.addEventListener('alloflow-mute-changed', onMute);
      window.addEventListener('allo-speech-state', onSpeechState);
    }
    return function () {
      brandMountedRef.current = false;
      if (typeof window !== 'undefined') {
        window.removeEventListener('alloflow:reading-settings-changed', syncRs);
        window.removeEventListener('alloflow:module-registry-changed', syncRs);
        window.removeEventListener('alloflow-mute-changed', onMute);
        window.removeEventListener('allo-speech-state', onSpeechState);
      }
      if (speakingRef.current) stopBrandSpeech();
    };
  }, [stopBrandSpeech]);
  const openBrandReadingSettings = function () {
    try {
      if (typeof window !== 'undefined' && typeof window.__alloOpenReadingSettings === 'function') {
        window.__alloOpenReadingSettings();
        return;
      }
      if (typeof window !== 'undefined' && window.AlloModules && window.AlloModules.UIFontLibrary && typeof window.AlloModules.UIFontLibrary.openReadingSettings === 'function') {
        window.AlloModules.UIFontLibrary.openReadingSettings();
      }
    } catch (_) {}
  };
  const toggleBrandSpeech = function () {
    if (speakingRef.current) {
      stopBrandSpeech();
      return;
    }
    if (isBrandGlobalMuted()) return;
    // Strictly static privacy-safe guidance: never speaks profile names, school/district headers, footers, or logo text.
    const text = [t('brand.title', 'Brand Settings') + '.', t('brand.subtitle', 'Customize school colors, readable body font, optional logo, and header or footer bands for exported documents and PDFs.'), t('brand.listen_guide', 'Pick an accessible starter palette or adjust colors, check the live contrast readout on the right, and save or activate your profile locally on this device.')].join(' ');
    speakingRef.current = true;
    setIsSpeaking(true);
    try {
      if (typeof window !== 'undefined' && window.AlloSpeechPlayer && typeof window.AlloSpeechPlayer.speak === 'function') {
        const p = window.AlloSpeechPlayer.speak(text, {
          onEnd: function () {
            speakingRef.current = false;
            if (brandMountedRef.current) setIsSpeaking(false);
          },
          onError: function () {
            speakingRef.current = false;
            if (brandMountedRef.current) setIsSpeaking(false);
          }
        });
        if (p && typeof p.then === 'function') {
          p.then(function () {
            speakingRef.current = false;
            if (brandMountedRef.current) setIsSpeaking(false);
          }).catch(function () {
            speakingRef.current = false;
            if (brandMountedRef.current) setIsSpeaking(false);
          });
        }
        return;
      }
      if (typeof window !== 'undefined' && window.speechSynthesis && typeof window.SpeechSynthesisUtterance === 'function') {
        window.speechSynthesis.cancel();
        const u = new window.SpeechSynthesisUtterance(text);
        u.onend = function () {
          speakingRef.current = false;
          if (brandMountedRef.current) setIsSpeaking(false);
        };
        u.onerror = function () {
          speakingRef.current = false;
          if (brandMountedRef.current) setIsSpeaking(false);
        };
        (function (_u) {
          try {
            if (typeof window !== "undefined") {
              if (typeof window.__alloIsGlobalMuted === "function" && window.__alloIsGlobalMuted() || window._alloGlobalMute === true || window._alloGlobalMuted === true || window.__alloFlowMuted === true || window.__alloSoundMuted === true || typeof window.__alloIsTtsOff === "function" && window.__alloIsTtsOff() || typeof window.__alloIsTtsDisabled === "function" && window.__alloIsTtsDisabled()) {
                try {
                  if (_u && typeof _u.onend === "function") _u.onend();
                } catch (_) {}
                return;
              }
              try {
                var _rc = window.localStorage && window.localStorage.getItem("alloflow_ai_config");
                if (_rc) {
                  var _pc = JSON.parse(_rc, function (k, v) {
                    return k === "__proto__" || k === "constructor" || k === "prototype" ? undefined : v;
                  });
                  if (_pc && _pc.ttsProvider === "off") {
                    try {
                      if (_u && typeof _u.onend === "function") _u.onend();
                    } catch (_) {}
                    return;
                  }
                }
              } catch (_) {}
              if (_u) {
                if (!_u.lang || !/^[a-z]{2,3}(?:-[a-z0-9]{2,8})*$/i.test(String(_u.lang))) {
                  var _dl = typeof document !== "undefined" && document.documentElement && document.documentElement.lang || "en";
                  _u.lang = /^[a-z]{2,3}(?:-[a-z0-9]{2,8})*$/i.test(_dl) ? _dl : "en";
                }
                if (typeof window.__alloVoiceVolume === "number" && isFinite(window.__alloVoiceVolume)) _u.volume = Math.max(0, Math.min(1, window.__alloVoiceVolume));
                if (typeof window.__alloPlaybackRate === "number" && isFinite(window.__alloPlaybackRate) && window.__alloPlaybackRate > 0) _u.rate = Math.max(0.5, Math.min(2, window.__alloPlaybackRate));
              }
            }
          } catch (_) {}
          window.speechSynthesis.speak(_u);
        })(u);
        return;
      }
    } catch (_) {}
    speakingRef.current = false;
    if (brandMountedRef.current) setIsSpeaking(false);
  };
  const canOpenBrandReadingSettings = rsReady || typeof window !== 'undefined' && (typeof window.__alloOpenReadingSettings === 'function' || !!(window.AlloModules && window.AlloModules.UIFontLibrary && typeof window.AlloModules.UIFontLibrary.readingSettingsAvailable === 'function' && window.AlloModules.UIFontLibrary.readingSettingsAvailable()));
  return /*#__PURE__*/React.createElement("div", {
    className: "no-print print:hidden fixed inset-0 z-[260] bg-black/50 flex items-center justify-center p-4",
    role: "presentation",
    onClick: onClose,
    onMouseDown: function (e) {
      if (e.target && typeof e.target.closest === 'function' && e.target.closest('[data-allo-reading-settings]')) return;
      backdropDownRef.current = e.target === e.currentTarget;
    }
  }, /*#__PURE__*/React.createElement("div", {
    ref: dialogRef,
    "data-brand-profile-editor": "true",
    "data-help-key": "brand_editor_panel",
    "data-reading-theme": readingTheme && readingTheme !== 'default' ? readingTheme : undefined,
    tabIndex: -1,
    className: "allo-docsuite bg-white rounded-2xl shadow-2xl w-full max-w-5xl max-h-[92vh] flex flex-col overflow-hidden",
    role: "dialog",
    "aria-modal": "true",
    "aria-labelledby": "brand-settings-title",
    "aria-describedby": "brand-settings-subtitle",
    "aria-hidden": deleteRequest ? 'true' : undefined,
    inert: deleteRequest ? '' : undefined,
    onClick: function (e) {
      e.stopPropagation();
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex items-center justify-between gap-2 px-5 py-3 border-b border-slate-200 bg-slate-50 shrink-0"
  }, /*#__PURE__*/React.createElement("div", {
    className: "min-w-0"
  }, /*#__PURE__*/React.createElement("h2", {
    id: "brand-settings-title",
    className: "text-lg font-bold text-slate-800 flex items-center gap-2"
  }, /*#__PURE__*/React.createElement("span", {
    "aria-hidden": "true"
  }, "\uD83C\uDFA8"), " ", t('brand.title', 'Brand Settings')), /*#__PURE__*/React.createElement("p", {
    id: "brand-settings-subtitle",
    className: "text-xs text-slate-600"
  }, bt(t('brand.subtitle', 'Customize school colors, readable body font, optional logo, and header or footer bands for exported documents and PDFs.')))), /*#__PURE__*/React.createElement("div", {
    "data-brand-header-actions": "true",
    onKeyDown: function (e) {
      if (e.defaultPrevented || e.isComposing || e.nativeEvent && e.nativeEvent.isComposing || e.keyCode === 229 || e.altKey || e.ctrlKey || e.metaKey) return;
      if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(e.key)) return;
      const btns = Array.from(e.currentTarget.querySelectorAll('button:not([disabled])')).filter(el => !el.hidden && el.getAttribute('aria-hidden') !== 'true');
      const cur = btns.indexOf(e.target);
      if (cur < 0 || btns.length < 2) return;
      let rtl = false;
      try {
        rtl = getComputedStyle(e.currentTarget).direction === 'rtl';
      } catch (_) {
        rtl = false;
      }
      let next = cur;
      if (e.key === 'Home') next = 0;else if (e.key === 'End') next = btns.length - 1;else if (e.key === 'ArrowRight' && !rtl || e.key === 'ArrowLeft' && rtl) next = (cur + 1) % btns.length;else next = (cur - 1 + btns.length) % btns.length;
      e.preventDefault();
      btns[next] && btns[next].focus();
    },
    className: "flex items-center gap-1.5 shrink-0"
  }, canOpenBrandReadingSettings && /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-brand-reading-settings": "true",
    "data-help-key": "brand_editor_reading_settings",
    "aria-haspopup": "dialog",
    onClick: openBrandReadingSettings,
    "aria-label": t('reading_settings.title', 'Reading settings'),
    title: t('reading_settings.title', 'Reading settings'),
    className: "min-w-11 min-h-11 px-2.5 inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white text-xs font-bold text-slate-700 hover:bg-slate-100"
  }, /*#__PURE__*/React.createElement("span", {
    "aria-hidden": "true"
  }, "Aa")), /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-brand-listen": "true",
    "data-help-key": "brand_editor_listen",
    "aria-pressed": isSpeaking,
    onClick: toggleBrandSpeech,
    className: 'min-h-11 px-3 inline-flex items-center justify-center rounded-lg border text-xs font-bold ' + (isSpeaking ? 'border-blue-600 bg-blue-600 text-white' : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100')
  }, isSpeaking ? t('common.stop', 'Stop') : t('common.listen', 'Listen')), /*#__PURE__*/React.createElement("button", {
    type: "button",
    ref: closeButtonRef,
    onClick: handleBrandClose,
    "aria-label": t('common.close', 'Close'),
    className: "p-2 min-w-11 min-h-11 inline-flex items-center justify-center rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-200 transition-colors motion-reduce:transition-none text-xl leading-none"
  }, "\xD7"))), !api ? /*#__PURE__*/React.createElement("div", {
    className: "p-8 text-center text-slate-600"
  }, t('brand.unavailable', 'Brand Profile module not loaded.')) : /*#__PURE__*/React.createElement("div", {
    className: "flex flex-col lg:flex-row flex-1 min-h-0 overflow-y-auto lg:overflow-hidden"
  }, /*#__PURE__*/React.createElement("aside", {
    "aria-label": t('brand.profiles_list', 'Saved brand profiles'),
    className: "w-full lg:w-56 shrink-0 border-b lg:border-b-0 lg:border-e border-slate-200 bg-slate-50 flex flex-col max-h-56 lg:max-h-none"
  }, /*#__PURE__*/React.createElement("div", {
    className: "p-3 flex flex-col gap-2 border-b border-slate-200"
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: newProfile,
    className: "w-full min-h-11 px-3 py-2 rounded-lg bg-blue-600 text-white text-sm font-bold hover:bg-blue-700 focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors motion-reduce:transition-none"
  }, "+ ", t('brand.new', 'New profile')), /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: function () {
      importInputRef.current && importInputRef.current.click();
    },
    className: "w-full min-h-11 px-3 py-2 rounded-lg bg-white border border-slate-300 text-slate-700 text-sm font-medium hover:bg-slate-100 focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors motion-reduce:transition-none"
  }, "\u2B06 ", t('brand.import', 'Import JSON')), /*#__PURE__*/React.createElement("input", {
    ref: importInputRef,
    "aria-label": t('brand.import_file', 'Import brand profile JSON file'),
    type: "file",
    accept: ".json,application/json",
    onChange: onImportFile,
    className: "hidden"
  })), profiles.length > 0 && /*#__PURE__*/React.createElement("div", {
    className: "px-3 pt-2 pb-1 flex flex-col gap-1.5 border-b border-slate-200/70"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex items-center justify-between text-xs font-bold uppercase tracking-wide text-slate-600"
  }, /*#__PURE__*/React.createElement("span", null, t('brand.saved_count', 'Saved')), /*#__PURE__*/React.createElement("span", {
    className: "rounded-full bg-slate-200 px-1.5 py-0.5 text-xs font-bold text-slate-700"
  }, visibleProfiles.length, normalizedProfileQuery ? '/' + profiles.length : '')), profiles.length >= 5 && /*#__PURE__*/React.createElement("div", {
    className: "relative"
  }, /*#__PURE__*/React.createElement("input", {
    type: "search",
    value: profileQuery,
    "aria-label": t('brand.search_profiles', 'Filter saved brand profiles'),
    placeholder: t('brand.search_profiles_ph', 'Find profile…'),
    onCompositionStart: function () {
      profileComposingRef.current = true;
    },
    onCompositionEnd: function () {
      profileComposingRef.current = false;
    },
    onChange: function (e) {
      setProfileQuery(e.target.value);
    },
    onKeyDown: function (e) {
      if (profileComposingRef.current || e.nativeEvent && e.nativeEvent.isComposing || e.isComposing || e.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === 'Escape' && profileQuery) {
        e.preventDefault();
        e.stopPropagation();
        setProfileQuery('');
      }
    },
    className: "w-full min-h-11 px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs text-slate-900 focus:ring-2 focus:ring-blue-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-600"
  }))), /*#__PURE__*/React.createElement("div", {
    className: "flex-1 overflow-y-auto p-2"
  }, profiles.length === 0 ? /*#__PURE__*/React.createElement("p", {
    className: "text-xs text-slate-600 p-2"
  }, t('brand.empty', 'No brand profiles yet. Create one to brand your documents and PDFs.')) : visibleProfiles.length === 0 ? /*#__PURE__*/React.createElement("div", {
    className: "p-2 text-center"
  }, /*#__PURE__*/React.createElement("p", {
    className: "text-xs text-slate-600"
  }, t('brand.no_profile_match', 'No saved profiles match your search.')), /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: function () {
      setProfileQuery('');
    },
    className: "mt-2 min-h-11 px-3 py-1 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-100 focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors motion-reduce:transition-none"
  }, t('brand.clear_filter', 'Show all'))) : visibleProfiles.map(function (p) {
    const isActive = p.id === activeId;
    const isEditing = p.id === draft.id;
    return /*#__PURE__*/React.createElement("div", {
      key: p.id,
      className: 'mb-1 rounded-lg border px-2 py-2 ' + (isEditing ? 'border-blue-400 bg-blue-50' : 'border-transparent hover:bg-white')
    }, /*#__PURE__*/React.createElement("div", {
      className: "flex items-center justify-between gap-1"
    }, /*#__PURE__*/React.createElement("button", {
      type: "button",
      onClick: function () {
        editProfile(p);
      },
      "aria-pressed": isEditing,
      style: {
        minHeight: '44px'
      },
      className: "text-left text-sm font-semibold text-slate-800 truncate flex-1 min-h-6",
      title: p.name
    }, p.name || _alloW2DT("brand_profile.ui.unnamed", "(unnamed)")), isActive && /*#__PURE__*/React.createElement("span", {
      className: "text-xs font-bold uppercase text-green-700 bg-green-100 px-1.5 py-0.5 rounded"
    }, t('brand.active', 'Active'))), /*#__PURE__*/React.createElement("div", {
      className: "flex flex-wrap items-center gap-2 mt-1"
    }, !isActive && /*#__PURE__*/React.createElement("button", {
      type: "button",
      onClick: function () {
        makeActive(p.id);
      },
      style: {
        minHeight: '44px'
      },
      className: "inline-flex min-h-6 items-center text-xs text-blue-700 hover:underline"
    }, t('brand.use', 'Set active')), /*#__PURE__*/React.createElement("button", {
      type: "button",
      onClick: function () {
        exportProfile(p.id);
      },
      style: {
        minHeight: '44px'
      },
      className: "inline-flex min-h-6 items-center text-xs text-slate-600 hover:underline"
    }, t('brand.export', 'Export')), /*#__PURE__*/React.createElement("button", {
      type: "button",
      onClick: function (event) {
        requestRemove(event, p.id, p.name);
      },
      style: {
        minHeight: '44px'
      },
      className: "inline-flex min-h-6 items-center text-xs text-red-700 hover:underline"
    }, t('brand.delete', 'Delete'))));
  }))), /*#__PURE__*/React.createElement("div", {
    className: "flex-1 overflow-y-auto p-5 min-w-0"
  }, /*#__PURE__*/React.createElement("label", {
    className: "block mb-4"
  }, /*#__PURE__*/React.createElement("span", {
    className: "text-xs font-bold uppercase tracking-wide text-slate-600"
  }, t('brand.name', 'Profile name')), /*#__PURE__*/React.createElement("input", {
    value: draft.name,
    "aria-label": t('brand.name', 'Profile name'),
    onChange: function (e) {
      setField('name', e.target.value);
    },
    maxLength: 80,
    placeholder: t('brand.name_ph', 'e.g. Riverview Middle School'),
    className: "mt-1 w-full min-h-11 px-3 py-2 border border-slate-300 rounded-lg text-sm text-slate-900 focus:ring-2 focus:ring-blue-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-600"
  })), /*#__PURE__*/React.createElement("div", {
    className: "mb-4"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex flex-wrap items-center justify-between gap-2"
  }, /*#__PURE__*/React.createElement("span", {
    className: "text-xs font-bold uppercase tracking-wide text-slate-600"
  }, t('brand.colors', 'Colors')), /*#__PURE__*/React.createElement("span", {
    className: "text-xs text-slate-600"
  }, t('brand.presets_hint', 'WCAG AA starter palettes'))), /*#__PURE__*/React.createElement("div", {
    "data-help-key": "brand_editor_palettes",
    className: "flex flex-wrap gap-1.5 mt-1.5 mb-2.5",
    role: "group",
    "aria-label": t('brand.presets_group', 'Accessible color palette presets')
  }, BRAND_PALETTE_PRESETS.map(function (preset) {
    const isMatch = paletteMatches(c, preset.colors);
    return /*#__PURE__*/React.createElement("button", {
      key: preset.id,
      type: "button",
      "aria-pressed": isMatch,
      onClick: function () {
        applyPreset(preset);
      },
      className: 'min-h-11 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-semibold transition-colors motion-reduce:transition-none focus-visible:ring-2 focus-visible:ring-blue-500 ' + (isMatch ? 'border-blue-600 bg-blue-50 text-blue-900' : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50')
    }, /*#__PURE__*/React.createElement("span", {
      className: "inline-flex items-center gap-0.5 shrink-0",
      "aria-hidden": "true"
    }, /*#__PURE__*/React.createElement("span", {
      className: "w-3 h-3 rounded-full border border-slate-300",
      style: {
        background: preset.colors.heading
      }
    }), /*#__PURE__*/React.createElement("span", {
      className: "w-3 h-3 rounded-full border border-slate-300",
      style: {
        background: preset.colors.accent
      }
    }), /*#__PURE__*/React.createElement("span", {
      className: "w-3 h-3 rounded-full border border-slate-300",
      style: {
        background: preset.colors.cardBg
      }
    })), /*#__PURE__*/React.createElement("span", null, preset.label));
  })), /*#__PURE__*/React.createElement("div", {
    className: "grid grid-cols-2 gap-2 mt-1"
  }, COLOR_FIELDS.map(function (f) {
    const val = normHex(c[f.key]);
    const valid = api.isValidHex(val);
    return /*#__PURE__*/React.createElement("div", {
      key: f.key,
      className: "flex items-center gap-2"
    }, /*#__PURE__*/React.createElement("input", {
      type: "color",
      "aria-label": f.label,
      value: valid ? toPickerHex(val) : '#000000',
      onChange: function (e) {
        setColor(f.key, e.target.value);
      },
      className: "w-11 h-11 rounded border border-slate-300 shrink-0 cursor-pointer"
    }), /*#__PURE__*/React.createElement("div", {
      className: "flex-1 min-w-0"
    }, /*#__PURE__*/React.createElement("div", {
      className: "text-xs text-slate-600 truncate"
    }, f.label), /*#__PURE__*/React.createElement("input", {
      value: val,
      "aria-label": f.label + (" " + _alloW2DT("brand_profile.ui.hex_value", "hex value")),
      "aria-invalid": !valid,
      "aria-describedby": !valid ? 'brand-validation-status' : undefined,
      onChange: function (e) {
        setColor(f.key, e.target.value);
      },
      className: 'w-full min-h-11 px-2 py-1 border rounded text-xs font-mono ' + (valid ? 'border-slate-300 text-slate-800' : 'border-red-400 text-red-700')
    })));
  })), /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: autoFix,
    className: "mt-2 min-h-11 px-3 py-1.5 rounded-lg bg-amber-100 text-amber-800 text-xs font-bold hover:bg-amber-200 transition-colors motion-reduce:transition-none"
  }, "\u2728 ", t('brand.autofix', 'Auto-fix contrast'))), /*#__PURE__*/React.createElement("label", {
    className: "block mb-4"
  }, /*#__PURE__*/React.createElement("span", {
    className: "text-xs font-bold uppercase tracking-wide text-slate-600"
  }, t('brand.font', 'Body font')), /*#__PURE__*/React.createElement("select", {
    value: bodyFont,
    "aria-label": t('brand.font', 'Body font'),
    onChange: function (e) {
      setDraft(function (d) {
        return Object.assign({}, d, {
          fonts: Object.assign({}, d.fonts, {
            body: e.target.value
          })
        });
      });
    },
    className: "mt-1 w-full min-h-11 px-3 py-2 border border-slate-300 rounded-lg text-sm text-slate-900 bg-white focus:ring-2 focus:ring-blue-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-600"
  }, FONT_CHOICES.concat(FONT_CHOICES.some(function (x) {
    return x.value === bodyFont;
  }) ? [] : [{
    label: _alloW2DT("brand_profile.ui.current", "Current"),
    value: bodyFont
  }]).map(function (f) {
    return /*#__PURE__*/React.createElement("option", {
      key: f.value,
      value: f.value
    }, f.label);
  }))), /*#__PURE__*/React.createElement("div", {
    className: "mb-4"
  }, /*#__PURE__*/React.createElement("span", {
    className: "text-xs font-bold uppercase tracking-wide text-slate-600"
  }, t('brand.logo', 'Logo (optional)')), /*#__PURE__*/React.createElement("div", {
    className: "mt-1 flex items-start gap-3"
  }, draft.logo && safeRasterLogoSrc(draft.logo.src) ? /*#__PURE__*/React.createElement("img", {
    src: safeRasterLogoSrc(draft.logo.src),
    alt: draft.logo.alt || '',
    className: "h-12 w-auto max-w-[96px] rounded border border-slate-200 bg-white object-contain"
  }) : null, /*#__PURE__*/React.createElement("div", {
    className: "flex-1"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex gap-2"
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: function () {
      fileInputRef.current && fileInputRef.current.click();
    },
    className: "min-h-11 px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-slate-700 text-xs font-medium hover:bg-slate-100"
  }, draft.logo && safeRasterLogoSrc(draft.logo.src) ? t('brand.logo_replace', 'Replace') : t('brand.logo_upload', 'Upload logo')), draft.logo && safeRasterLogoSrc(draft.logo.src) && /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: function () {
      if (!armRemoveLogo) {
        setArmRemoveLogo(true);
        return;
      }
      setArmRemoveLogo(false);
      removeLogo();
    },
    className: 'min-h-11 px-3 py-1.5 rounded-lg text-xs font-medium ' + (armRemoveLogo ? 'bg-red-700 text-white' : 'text-red-800 hover:bg-red-50')
  }, armRemoveLogo ? t('brand.logo_remove_confirm', 'Tap again to remove') : t('brand.logo_remove', 'Remove')), /*#__PURE__*/React.createElement("input", {
    ref: fileInputRef,
    "aria-label": t('brand.logo_file', 'Upload logo image file'),
    type: "file",
    accept: "image/png,image/jpeg,image/webp,image/gif",
    onChange: onLogoFile,
    className: "hidden"
  })), draft.logo && safeRasterLogoSrc(draft.logo.src) && /*#__PURE__*/React.createElement("input", {
    "aria-label": t('brand.logo_alt', 'Logo alternative text'),
    value: draft.logo.alt || '',
    onChange: function (e) {
      setLogoAlt(e.target.value);
    },
    placeholder: t('brand.logo_alt_ph', 'Logo alt text (required) — describe the logo'),
    className: "mt-1 w-full min-h-11 px-2.5 py-1.5 border border-slate-300 rounded text-xs text-slate-800 focus:ring-2 focus:ring-blue-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-600"
  })))), /*#__PURE__*/React.createElement("div", {
    className: "grid grid-cols-1 gap-3 mb-2"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("span", {
    className: "text-xs font-bold uppercase tracking-wide text-slate-600"
  }, t('brand.header', 'Header band')), /*#__PURE__*/React.createElement("input", {
    "aria-label": t('brand.header_text', 'Header text'),
    value: draft.header.text,
    onChange: function (e) {
      setHeader({
        text: e.target.value
      });
    },
    maxLength: 200,
    placeholder: t('brand.header_ph', 'Header text (e.g. school name)'),
    className: "mt-1 w-full min-h-11 px-3 py-1.5 border border-slate-300 rounded-lg text-sm text-slate-900 focus:ring-2 focus:ring-blue-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-600"
  }), /*#__PURE__*/React.createElement("label", {
    className: "min-h-11 flex items-center gap-2 mt-1 text-xs text-slate-600 cursor-pointer"
  }, /*#__PURE__*/React.createElement("input", {
    type: "checkbox",
    className: "w-4 h-4",
    checked: !!draft.header.showLogo,
    onChange: function (e) {
      setHeader({
        showLogo: e.target.checked
      });
    }
  }), " ", t('brand.header_logo', 'Show logo in header'))), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("span", {
    className: "text-xs font-bold uppercase tracking-wide text-slate-600"
  }, t('brand.footer', 'Footer band')), /*#__PURE__*/React.createElement("input", {
    "aria-label": t('brand.footer_text', 'Footer text'),
    value: draft.footer.text,
    onChange: function (e) {
      setFooter({
        text: e.target.value
      });
    },
    maxLength: 200,
    placeholder: t('brand.footer_ph', 'Footer text (e.g. © School 2026)'),
    className: "mt-1 w-full min-h-11 px-3 py-1.5 border border-slate-300 rounded-lg text-sm text-slate-900 focus:ring-2 focus:ring-blue-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-600"
  }), /*#__PURE__*/React.createElement("label", {
    className: "min-h-11 flex items-center gap-2 mt-1 text-xs text-slate-600 cursor-pointer"
  }, /*#__PURE__*/React.createElement("input", {
    type: "checkbox",
    className: "w-4 h-4",
    checked: !!draft.footer.showPageNumber,
    onChange: function (e) {
      setFooter({
        showPageNumber: e.target.checked
      });
    }
  }), " ", t('brand.footer_page', 'Show page numbers'))))), /*#__PURE__*/React.createElement("aside", {
    "aria-label": t('brand.preview_panel', 'Live brand preview'),
    className: "w-full lg:w-72 shrink-0 border-t lg:border-t-0 lg:border-l border-slate-200 flex flex-col"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex-1 overflow-y-auto p-3"
  }, /*#__PURE__*/React.createElement("span", {
    className: "text-xs font-bold uppercase tracking-wide text-slate-600"
  }, t('brand.preview', 'Preview')), /*#__PURE__*/React.createElement("div", {
    "data-brand-preview": "true",
    "data-help-key": "brand_editor_preview",
    className: "mt-1 rounded-lg overflow-hidden border border-slate-200",
    style: {
      background: c.bg,
      fontFamily: bodyFont,
      '--bp-bg': c.bg,
      '--bp-heading': c.heading,
      '--bp-body': c.body,
      '--bp-accent': c.accent,
      '--bp-card-bg': c.cardBg,
      '--bp-card-border': c.cardBorder
    }
  }, (draft.header.text || draft.header.showLogo && draft.logo && safeRasterLogoSrc(draft.logo.src)) && /*#__PURE__*/React.createElement("div", {
    "data-bp-header": "true",
    style: {
      background: c.heading,
      color: c.bg,
      padding: '8px 10px',
      display: 'flex',
      alignItems: 'center',
      gap: '8px'
    }
  }, draft.header.showLogo && draft.logo && safeRasterLogoSrc(draft.logo.src) && /*#__PURE__*/React.createElement("img", {
    src: safeRasterLogoSrc(draft.logo.src),
    alt: draft.logo.alt || '',
    style: {
      maxHeight: '24px',
      width: 'auto'
    }
  }), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: '12px',
      fontWeight: 700
    }
  }, draft.header.text)), /*#__PURE__*/React.createElement("div", {
    "data-bp-inner": "true",
    style: {
      padding: '10px'
    }
  }, /*#__PURE__*/React.createElement("div", {
    "data-bp-heading": "true",
    style: {
      color: c.heading,
      fontFamily: headingFont,
      fontWeight: 800,
      fontSize: '15px'
    }
  }, t('brand.preview_heading', 'Sample Heading')), /*#__PURE__*/React.createElement("p", {
    "data-bp-body": "true",
    style: {
      color: c.body,
      fontSize: '12px',
      margin: '4px 0'
    }
  }, t('brand.preview_body', 'Body text shows how readable your colors are.'), " ", /*#__PURE__*/React.createElement("span", {
    style: {
      color: c.accent,
      textDecoration: 'underline'
    }
  }, t('brand.preview_link', 'a link')), "."), /*#__PURE__*/React.createElement("div", {
    "data-bp-card": "true",
    style: {
      background: c.cardBg,
      border: '1px solid ' + c.cardBorder,
      borderRadius: '6px',
      padding: '6px',
      marginTop: '4px'
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      color: c.body,
      fontSize: '12px'
    }
  }, t('brand.preview_card', 'A card / callout box.')))), (draft.footer.text || draft.footer.showPageNumber) && /*#__PURE__*/React.createElement("div", {
    "data-bp-footer": "true",
    style: {
      borderTop: '1px solid ' + c.cardBorder,
      color: c.body,
      padding: '6px 10px',
      fontSize: '12px',
      display: 'flex',
      justifyContent: 'space-between'
    }
  }, /*#__PURE__*/React.createElement("span", null, draft.footer.text), draft.footer.showPageNumber && /*#__PURE__*/React.createElement("span", null, t('brand.preview_page', 'Page 1')))), contrastPairs.length > 0 && /*#__PURE__*/React.createElement("div", {
    "data-testid": "brand-contrast-readout",
    className: "mt-2.5 rounded-lg border border-slate-200 bg-slate-50 p-2"
  }, /*#__PURE__*/React.createElement("div", {
    className: "text-xs font-bold uppercase tracking-wide text-slate-600 mb-1"
  }, t('brand.contrast_ratios', 'Contrast vs. background')), /*#__PURE__*/React.createElement("div", {
    className: "grid grid-cols-3 gap-1"
  }, contrastPairs.map(function (item) {
    return /*#__PURE__*/React.createElement("div", {
      key: item.key,
      className: 'rounded border px-1.5 py-1 text-center ' + (item.passesAA ? 'border-emerald-200 bg-emerald-50 text-emerald-900' : 'border-amber-300 bg-amber-50 text-amber-900')
    }, /*#__PURE__*/React.createElement("div", {
      className: "text-xs font-semibold truncate"
    }, item.label), /*#__PURE__*/React.createElement("div", {
      className: "text-xs font-extrabold font-mono"
    }, item.formatted), /*#__PURE__*/React.createElement("div", {
      className: "text-xs font-bold"
    }, item.passesAAA ? 'AAA' : item.passesAA ? 'AA ✓' : _alloW2DT("brand_profile.ui.low", "Low")));
  }))), /*#__PURE__*/React.createElement("div", {
    id: "brand-validation-status",
    className: "mt-3 space-y-1",
    role: "status",
    "aria-live": "polite",
    "aria-atomic": "false"
  }, validation.errors.map(function (er, i) {
    return /*#__PURE__*/React.createElement("div", {
      key: 'e' + i,
      className: "text-xs text-red-700 bg-red-50 border border-red-200 rounded px-2 py-1"
    }, "\u26D4 ", er);
  }), validation.warnings.map(function (w, i) {
    return /*#__PURE__*/React.createElement("div", {
      key: 'w' + i,
      className: "text-xs text-amber-900 bg-amber-50 border border-amber-200 rounded px-2 py-1"
    }, "\u26A0\uFE0F ", w);
  }), validation.ok && validation.warnings.length === 0 && /*#__PURE__*/React.createElement("div", {
    className: "text-xs text-green-900 bg-green-50 border border-green-200 rounded px-2 py-1"
  }, "\u2713 ", t('brand.passes', 'Meets WCAG AA contrast')))), /*#__PURE__*/React.createElement("div", {
    className: "p-3 border-t border-slate-200 bg-slate-50 flex flex-col gap-2"
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: save,
    disabled: !validation.ok,
    className: 'w-full min-h-11 px-3 py-2 rounded-lg text-sm font-bold transition-colors motion-reduce:transition-none ' + (validation.ok ? 'bg-blue-600 text-white hover:bg-blue-700' : 'bg-slate-200 text-slate-600 cursor-not-allowed')
  }, t('brand.save', 'Save profile')), draft.id && draft.id !== activeId && /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: function () {
      makeActive(draft.id);
    },
    className: "w-full min-h-11 px-3 py-1.5 rounded-lg bg-green-700 text-white text-sm font-bold hover:bg-green-800 transition-colors motion-reduce:transition-none"
  }, t('brand.set_active', 'Set as active brand')))))), deleteRequest && /*#__PURE__*/React.createElement("div", {
    className: "no-print print:hidden fixed inset-0 z-[270] bg-black/60 flex items-center justify-center p-4",
    role: "presentation",
    onClick: function (event) {
      event.stopPropagation();
    }
  }, /*#__PURE__*/React.createElement("div", {
    ref: deleteDialogRef,
    "data-brand-profile-editor": "true",
    "data-reading-theme": readingTheme && readingTheme !== 'default' ? readingTheme : undefined,
    tabIndex: -1,
    role: "alertdialog",
    "aria-modal": "true",
    "aria-labelledby": "brand-delete-dialog-title",
    "aria-describedby": "brand-delete-dialog-description",
    onClick: function (event) {
      event.stopPropagation();
    },
    className: "allo-docsuite w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
  }, /*#__PURE__*/React.createElement("h3", {
    id: "brand-delete-dialog-title",
    className: "text-lg font-bold text-slate-900"
  }, t('brand.delete_title', 'Delete brand profile?')), /*#__PURE__*/React.createElement("p", {
    id: "brand-delete-dialog-description",
    className: "mt-3 text-sm text-slate-700"
  }, t('brand.delete_confirm', 'Delete brand profile'), " \"", deleteRequest.name, "\"? ", t('brand.delete_permanent', 'This cannot be undone.')), /*#__PURE__*/React.createElement("div", {
    className: "mt-6 flex justify-end gap-3"
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-safe-default": "true",
    onClick: closeDeleteDialog,
    className: "min-h-11 rounded-lg border border-slate-400 px-4 py-2 font-bold text-slate-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 focus:ring-2 focus:ring-blue-500"
  }, t('common.cancel', 'Cancel')), /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: confirmRemove,
    className: "min-h-11 rounded-lg bg-red-700 px-4 py-2 font-bold text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600 focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
  }, t('brand.delete', 'Delete'))))));
}
if (typeof window !== 'undefined') {
  window.AlloModules = window.AlloModules || {};
  window.AlloModules.BrandProfileEditor = BrandProfileEditor;
}
})();
