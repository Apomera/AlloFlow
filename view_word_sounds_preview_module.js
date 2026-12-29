/**
 * AlloFlow View - Word Sounds Preview Card
 *
 * Extracted from AlloFlowANTI.txt activeView==='word-sounds' && !isWordSoundsMode block.
 * Source range: 27 lines body. The simplest renderer in the project — a launcher
 * card with an educator-only review button and a learner launch button.
 * The actual modal lives in word_sounds_module.js (separate CDN module).
 */
(function() {
  'use strict';
  if (typeof window === 'undefined') return;
  if (window.AlloModules && window.AlloModules.WordSoundsPreviewView) {
    console.log('[CDN] ViewWordSoundsPreviewModule already loaded, skipping');
    return;
  }
  var React = window.React;
  if (!React) { console.error('[ViewWordSoundsPreviewModule] React not found on window'); return; }
  var Fragment = React.Fragment;

  var _lazyIcon = function (name) {
    return function (props) {
      var I = window.AlloIcons && window.AlloIcons[name];
      return I ? React.createElement(I, props) : null;
    };
  };
  var BookOpen = _lazyIcon('BookOpen');
  var Play = _lazyIcon('Play');

  function _wsIsGlobalMuted() {
  if (typeof window === 'undefined') return false;
  try {
    if (window.__alloGlobalMuted === true || window._alloGlobalMute === true) return true;
    if (typeof window.__alloIsGlobalMuted === 'function' && window.__alloIsGlobalMuted() === true) return true;
  } catch (_) {}
  return false;
}
function _wsIsTtsProviderOff() {
  if (typeof window === 'undefined') return false;
  try {
    if (typeof window.__alloIsTtsOff === 'function' && window.__alloIsTtsOff()) return true;
    if (typeof window.__alloIsTtsDisabled === 'function' && window.__alloIsTtsDisabled()) return true;
    var cfg = JSON.parse(window.localStorage.getItem('alloflow_ai_config') || '{}', function (k, v) {
      return k === '__proto__' || k === 'constructor' || k === 'prototype' ? undefined : v;
    });
    return !!(cfg && cfg.ttsProvider === 'off');
  } catch (_) {}
  return false;
}
var _WS_PREVIEW_LANG_TO_BCP47 = {
  english: 'en-US',
  spanish: 'es',
  french: 'fr',
  portuguese: 'pt',
  german: 'de',
  italian: 'it',
  arabic: 'ar',
  somali: 'so',
  vietnamese: 'vi',
  chinese: 'zh-CN',
  mandarin: 'zh-CN',
  cantonese: 'zh-HK',
  'chinese (simplified)': 'zh-Hans',
  'chinese (traditional)': 'zh-Hant',
  japanese: 'ja',
  korean: 'ko',
  russian: 'ru',
  ukrainian: 'uk',
  polish: 'pl',
  hindi: 'hi',
  hebrew: 'he',
  farsi: 'fa',
  persian: 'fa',
  dari: 'prs',
  pashto: 'ps',
  urdu: 'ur',
  thai: 'th',
  khmer: 'km',
  haitian: 'ht',
  'haitian creole': 'ht',
  swahili: 'sw',
  amharic: 'am',
  tigrinya: 'ti',
  tagalog: 'tl',
  filipino: 'fil',
  turkish: 'tr'
};
function _wsPreviewLangToBcp47(lang) {
  var raw = String(lang == null ? '' : lang).trim();
  if (!raw) return 'en-US';
  var lower = raw.toLowerCase();
  if (Object.prototype.hasOwnProperty.call(_WS_PREVIEW_LANG_TO_BCP47, lower)) return _WS_PREVIEW_LANG_TO_BCP47[lower];
  var base = lower.split(/\s*\(/)[0].trim();
  if (Object.prototype.hasOwnProperty.call(_WS_PREVIEW_LANG_TO_BCP47, base)) return _WS_PREVIEW_LANG_TO_BCP47[base];
  if (/^[a-z]{2,3}(?:-[a-z0-9]{2,8}){0,3}$/i.test(raw)) return raw;
  return 'en-US';
}
function _wsPreviewFindEmbeddedAudio(wordText, generatedContent, rawPreviewWords) {
  var key = String(wordText == null ? '' : wordText).trim().toLowerCase();
  if (!key) return null;
  var extract = function (asset) {
    if (typeof asset === 'string' && /^data:audio\/[a-z0-9.+-]+(?:;[a-z0-9.=+-]+)*;base64,[A-Za-z0-9+/=\s]+$/i.test(asset.trim())) return asset.trim();
    if (asset && typeof asset === 'object' && typeof asset.mime === 'string' && /^audio\/[a-z0-9.+-]+$/i.test(asset.mime.trim()) && typeof asset.base64 === 'string' && /^[A-Za-z0-9+/=\s]+$/.test(asset.base64.trim())) {
      return 'data:' + asset.mime.trim() + ';base64,' + asset.base64.trim();
    }
    return null;
  };
  var buckets = [];
  if (generatedContent && generatedContent._ttsAssets && typeof generatedContent._ttsAssets === 'object') buckets.push(generatedContent._ttsAssets);
  if (Array.isArray(rawPreviewWords)) {
    for (var i = 0; i < rawPreviewWords.length; i++) {
      var entry = rawPreviewWords[i];
      if (entry && typeof entry === 'object' && entry._ttsAssets && typeof entry._ttsAssets === 'object') buckets.push(entry._ttsAssets);
    }
  }
  for (var b = 0; b < buckets.length; b++) {
    var map = buckets[b];
    if (Object.prototype.hasOwnProperty.call(map, key)) {
      var direct = extract(map[key]);
      if (direct) return direct;
    }
    if (Object.prototype.hasOwnProperty.call(map, wordText)) {
      var exact = extract(map[wordText]);
      if (exact) return exact;
    }
  }
  return null;
}
function _wsHardAiBlocked(t) {
  if (typeof window === 'undefined') return true;
  try {
    if (window.__alloStudentAiDisabled === true) return true;
    if (window.__alloAiSecretsLocked === true) return true;
    if (window.__alloOfflineOnly === true) return true;
    if (window._alloQrBlocked === true) return true;
    if (window.hideStudentAiFeatures === true) return true;
    var qr = window.__alloQrStudentMode;
    if (qr === true || qr && typeof qr === 'object' && !(qr.allowAi === true && qr.aiDisabled !== true && qr.aiPolicy === 'student-byok')) return true;
    var mp = window.ALLOFLOW_MANAGED_AI_POLICY;
    if (mp != null) {
      // Managed AI v1 prohibits all non-text AI including cloud TTS, as well as disabled/empty policies.
      return true;
    }
    var sp = window.StudentPolicy || window.AlloModules && window.AlloModules.StudentPolicy;
    if (sp && typeof sp === 'object') {
      if (sp.disabled === true || sp.allowAi === false || sp.aiEnabled === false || sp.aiDisabled === true) return true;
      if (typeof sp.isAiDisabled === 'function' && sp.isAiDisabled()) return true;
      if (typeof sp.isAiBlocked === 'function' && sp.isAiBlocked()) return true;
      if (typeof sp.isAiAllowed === 'function' && sp.isAiAllowed('tts') === false) return true;
    }
    if (typeof window.__alloAiUsable === 'function' && !window.__alloAiUsable('tts')) return true;
    if (typeof window.__alloAiSetupDoorway === 'function') {
      var door = window.__alloAiSetupDoorway('tts', t);
      if (door && door.disabled) return true;
    }
  } catch (_) {
    return true;
  }
  return false;
}
var WORD_SOUNDS_PREVIEW_A11Y_CSS_ID = 'allo-word-sounds-preview-a11y-css';
function _ensureWordSoundsPreviewA11yCss() {
  if (typeof document === 'undefined' || !document.head || typeof document.getElementById !== 'function' || typeof document.createElement !== 'function') return;
  if (document.getElementById(WORD_SOUNDS_PREVIEW_A11Y_CSS_ID)) return;
  var style = document.createElement('style');
  style.id = WORD_SOUNDS_PREVIEW_A11Y_CSS_ID;
  style.textContent = ['[data-word-sounds-preview="true"] :where(button, a, summary, input, select, textarea, label) { touch-action: manipulation; }', '[data-word-sounds-preview="true"] :where(button, a, summary, input, select, textarea, [tabindex]):focus-visible { outline: 2px solid #4f46e5; outline-offset: 2px; }', '@media (forced-colors: active) {', '  [data-word-sounds-preview="true"] :where(button, a, summary, input, select, textarea, [tabindex]):focus-visible { outline: 2px solid Highlight !important; outline-offset: 2px !important; }', '}', '@media (prefers-reduced-motion: reduce) {', '  [data-word-sounds-preview="true"], [data-word-sounds-preview="true"] * { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; transition-duration: 0.01ms !important; scroll-behavior: auto !important; }', '}', '@media print {', '  [data-word-sounds-preview="true"], div.fixed:has(> [data-word-sounds-preview="true"]) { display: none !important; }', '}', /* Generic Reading Themes (warm, sepia, blue, green, rose, dyslexia, dim) */
  '@media screen {', ':where([data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"])) [data-word-sounds-preview="true"] [data-ws-preview-hero="true"] { background-image: none !important; background-color: var(--allo-rt-surface, #fff3e8) !important; border-color: var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-fg, #432714) !important; }', ':where([data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"])) [data-word-sounds-preview="true"] :where([data-ws-preview-words="true"], [data-ws-preview-actions-card="true"], [data-ws-preview-readiness="true"], [data-ws-preview-teacher-note="true"]) { background-color: var(--allo-rt-surface-raised, #fffaf5) !important; border-color: var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-fg, #432714) !important; }', ':where([data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"])) [data-word-sounds-preview="true"] [data-ws-preview-alert="true"] { background-color: var(--allo-rt-surface-muted, #f6dcc9) !important; border-color: var(--allo-rt-err, #b21f24) !important; color: var(--allo-rt-fg, #432714) !important; }', ':where([data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"])) [data-word-sounds-preview="true"] :where(h3, h4, p, summary) { color: var(--allo-rt-fg, #432714) !important; }', ':where([data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"])) [data-word-sounds-preview="true"] :where(.text-slate-600, .text-violet-600, .text-violet-700) { color: var(--allo-rt-muted, #6f4d3a) !important; }', ':where([data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"])) [data-word-sounds-preview="true"] [data-ws-preview-sequence="true"] > span { background-color: var(--allo-rt-surface-raised, #fffaf5) !important; border-color: var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-fg, #432714) !important; }', ':where([data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"])) [data-word-sounds-preview="true"] [data-ws-preview-sequence="true"] > span > span { color: var(--allo-rt-fg, #432714) !important; }', ':where([data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"])) [data-word-sounds-preview="true"] [data-ws-preview-teacher-btn="true"] { background-color: var(--allo-rt-control, #fffaf5) !important; border-color: var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-fg, #432714) !important; }', ':where([data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"])) [data-word-sounds-preview="true"] [data-ws-preview-teacher-btn="true"]:hover:not(:disabled) { background-color: var(--allo-rt-surface-hover, #f2cfb4) !important; }', ':where([data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"])) [data-word-sounds-preview="true"] [data-ws-preview-student-btn="true"] { background-color: var(--allo-rt-link, #1e4ed2) !important; border: 2px solid var(--allo-rt-link, #1e4ed2) !important; color: #ffffff !important; }', ':where([data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"])) [data-word-sounds-preview="true"] [data-ws-preview-student-btn="true"] span { color: inherit !important; }', ':where([data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"])) [data-word-sounds-preview="true"] [data-ws-preview-word] { background-color: var(--allo-rt-surface-muted, #f6dcc9) !important; border-color: var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-fg, #432714) !important; }', ':where([data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"])) [data-word-sounds-preview="true"] [data-ws-preview-word][aria-pressed="true"] { background-color: var(--allo-rt-link, #1e4ed2) !important; border-color: var(--allo-rt-link, #1e4ed2) !important; color: #ffffff !important; }', ':where([data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"])) [data-word-sounds-preview="true"] :where([data-ws-preview-present-btn="true"], [data-ws-worksheet-btn="true"], [data-testid="word-sounds-send-packet"], [data-ws-readiness-check-btn="true"], [data-ws-readiness-cancel-btn="true"], [data-ws-preview-show-all="true"]) { background-color: var(--allo-rt-control, #fffaf5) !important; border-color: var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-fg, #432714) !important; }', ':where([data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"])) [data-word-sounds-preview="true"] [data-ws-preview-readiness="true"][data-ws-readiness-status="ok"] [data-ws-readiness-headline="true"] { color: var(--allo-rt-ok, #126836) !important; }', ':where([data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"])) [data-word-sounds-preview="true"] [data-ws-preview-readiness="true"][data-ws-readiness-status="warn"] [data-ws-readiness-headline="true"] { color: var(--allo-rt-err, #b21f24) !important; }', ':where([data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"])) [data-word-sounds-preview="true"] :where(button, a, summary, [tabindex]):focus-visible { outline-color: var(--allo-rt-focus, #1d4ed8) !important; }', /* Dark Mode & Dark Reading Theme */
  ':is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-word-sounds-preview="true"]:not(:where(.allo-rt-light *)) { color-scheme: dark; }', ':is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-word-sounds-preview="true"]:not(:where(.allo-rt-light *)) [data-ws-preview-hero="true"] { background-image: none !important; background-color: #161d2e !important; border-color: #475569 !important; color: #f1f5f9 !important; }', ':is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-word-sounds-preview="true"]:not(:where(.allo-rt-light *)) :is([data-ws-preview-words="true"], [data-ws-preview-actions-card="true"], [data-ws-preview-readiness="true"], [data-ws-preview-teacher-note="true"], [data-ws-readiness-details="true"], [data-ws-readiness-count="true"]) { background-color: #1e293b !important; border-color: #475569 !important; color: #f1f5f9 !important; }', ':is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-word-sounds-preview="true"]:not(:where(.allo-rt-light *)) [data-ws-preview-alert="true"] { background-color: #451a03 !important; border-color: #f59e0b !important; color: #fde68a !important; }', ':is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-word-sounds-preview="true"]:not(:where(.allo-rt-light *)) :is(h3, h4, summary) { color: #f8fafc !important; }', ':is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-word-sounds-preview="true"]:not(:where(.allo-rt-light *)) :is(.text-slate-800, .text-slate-700, .text-violet-900) { color: #f1f5f9 !important; }', ':is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-word-sounds-preview="true"]:not(:where(.allo-rt-light *)) .text-slate-600 { color: #cbd5e1 !important; }', ':is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-word-sounds-preview="true"]:not(:where(.allo-rt-light *)) :is(.text-violet-700, .text-violet-600) { color: #ddd6fe !important; }', ':is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-word-sounds-preview="true"]:not(:where(.allo-rt-light *)) :is(.text-amber-900, .text-amber-800) { color: #fde68a !important; }', ':is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-word-sounds-preview="true"]:not(:where(.allo-rt-light *)) .text-indigo-900 { color: #c7d2fe !important; }', ':is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-word-sounds-preview="true"]:not(:where(.allo-rt-light *)) :is(.text-emerald-900, .text-emerald-700) { color: #6ee7b7 !important; }', ':is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-word-sounds-preview="true"]:not(:where(.allo-rt-light *)) [data-ws-preview-sequence="true"] > span { background-color: #1e293b !important; border-color: #64748b !important; color: #f1f5f9 !important; }', ':is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-word-sounds-preview="true"]:not(:where(.allo-rt-light *)) [data-ws-preview-sequence="true"] > span > span:first-child { color: #c4b5fd !important; }', ':is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-word-sounds-preview="true"]:not(:where(.allo-rt-light *)) [data-ws-preview-teacher-btn="true"] { background-color: #1e293b !important; border-color: #a78bfa !important; color: #f8fafc !important; }', ':is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-word-sounds-preview="true"]:not(:where(.allo-rt-light *)) [data-ws-preview-teacher-btn="true"]:hover:not(:disabled) { background-color: #334155 !important; border-color: #c4b5fd !important; }', ':is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-word-sounds-preview="true"]:not(:where(.allo-rt-light *)) [data-ws-preview-teacher-btn="true"] .text-violet-600 { color: #cbd5e1 !important; }', ':is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-word-sounds-preview="true"]:not(:where(.allo-rt-light *)) [data-ws-preview-student-btn="true"] { background-color: #4338ca !important; border: 2px solid #a5b4fc !important; color: #ffffff !important; }', ':is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-word-sounds-preview="true"]:not(:where(.allo-rt-light *)) [data-ws-preview-student-btn="true"]:hover:not(:disabled) { background-color: #3730a3 !important; }', ':is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-word-sounds-preview="true"]:not(:where(.allo-rt-light *)) [data-ws-preview-student-btn="true"] span { color: #ffffff !important; }', ':is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-word-sounds-preview="true"]:not(:where(.allo-rt-light *)) [data-ws-preview-student-btn="true"] .text-indigo-100 { color: #e0e7ff !important; }', ':is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-word-sounds-preview="true"]:not(:where(.allo-rt-light *)) [data-ws-preview-word] { background-color: #0f172a !important; border-color: #64748b !important; color: #f1f5f9 !important; }', ':is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-word-sounds-preview="true"]:not(:where(.allo-rt-light *)) button[data-ws-preview-word]:hover { background-color: #334155 !important; border-color: #a78bfa !important; }', ':is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-word-sounds-preview="true"]:not(:where(.allo-rt-light *)) [data-ws-preview-word][aria-pressed="true"] { background-color: #6d28d9 !important; border-color: #ddd6fe !important; color: #ffffff !important; }', ':is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-word-sounds-preview="true"]:not(:where(.allo-rt-light *)) :is([data-ws-preview-present-btn="true"], [data-ws-readiness-check-btn="true"], [data-ws-preview-show-all="true"]) { background-color: #0f172a !important; border-color: #a78bfa !important; color: #e9d5ff !important; }', ':is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-word-sounds-preview="true"]:not(:where(.allo-rt-light *)) :is([data-ws-preview-present-btn="true"], [data-ws-readiness-check-btn="true"], [data-ws-preview-show-all="true"]):hover:not(:disabled) { background-color: #334155 !important; }', ':is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-word-sounds-preview="true"]:not(:where(.allo-rt-light *)) [data-ws-worksheet-btn="true"] { background-color: #1e1b4b !important; border-color: #818cf8 !important; color: #e0e7ff !important; }', ':is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-word-sounds-preview="true"]:not(:where(.allo-rt-light *)) [data-ws-worksheet-btn="true"]:hover:not(:disabled) { background-color: #312e81 !important; }', ':is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-word-sounds-preview="true"]:not(:where(.allo-rt-light *)) [data-testid="word-sounds-send-packet"] { background-color: #064e3b !important; border-color: #34d399 !important; color: #d1fae5 !important; }', ':is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-word-sounds-preview="true"]:not(:where(.allo-rt-light *)) [data-testid="word-sounds-send-packet"]:hover:not(:disabled) { background-color: #065f46 !important; }', ':is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-word-sounds-preview="true"]:not(:where(.allo-rt-light *)) [data-ws-readiness-cancel-btn="true"] { background-color: #0f172a !important; border-color: #64748b !important; color: #f1f5f9 !important; }', ':is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-word-sounds-preview="true"]:not(:where(.allo-rt-light *)) [data-ws-preview-readiness="true"][data-ws-readiness-status="ok"] [data-ws-readiness-headline="true"] { color: #6ee7b7 !important; }', ':is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-word-sounds-preview="true"]:not(:where(.allo-rt-light *)) [data-ws-preview-readiness="true"][data-ws-readiness-status="warn"] [data-ws-readiness-headline="true"] { color: #fcd34d !important; }', ':is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-word-sounds-preview="true"]:not(:where(.allo-rt-light *)) :where(button, a, summary, [tabindex]):focus-visible { outline-color: #fbbf24 !important; }', /* High Contrast Mode & High Contrast Reading Theme */
  ':is(.theme-contrast, [data-reading-theme="highContrast"]) [data-word-sounds-preview="true"]:not(:where(.allo-rt-light *)) { color-scheme: dark; }', ':is(.theme-contrast, [data-reading-theme="highContrast"]) [data-word-sounds-preview="true"]:not(:where(.allo-rt-light *)) :is([data-ws-preview-hero="true"], [data-ws-preview-words="true"], [data-ws-preview-actions-card="true"], [data-ws-preview-readiness="true"], [data-ws-preview-teacher-note="true"], [data-ws-preview-alert="true"], [data-ws-readiness-details="true"], [data-ws-readiness-count="true"]) { background-image: none !important; background-color: #000000 !important; border: 2px solid #ffff00 !important; color: #ffff00 !important; }', ':is(.theme-contrast, [data-reading-theme="highContrast"]) [data-word-sounds-preview="true"]:not(:where(.allo-rt-light *)) :is(h3, h4, p, summary, span) { color: #ffff00 !important; }', ':is(.theme-contrast, [data-reading-theme="highContrast"]) [data-word-sounds-preview="true"]:not(:where(.allo-rt-light *)) [data-ws-preview-sequence="true"] > span { background-color: #000000 !important; border: 2px solid #ffff00 !important; color: #ffff00 !important; }', ':is(.theme-contrast, [data-reading-theme="highContrast"]) [data-word-sounds-preview="true"]:not(:where(.allo-rt-light *)) :is([data-ws-preview-teacher-btn="true"], [data-ws-preview-word], [data-ws-preview-present-btn="true"], [data-ws-worksheet-btn="true"], [data-testid="word-sounds-send-packet"], [data-ws-readiness-check-btn="true"], [data-ws-readiness-cancel-btn="true"], [data-ws-preview-show-all="true"]) { background-color: #000000 !important; border: 2px solid #ffff00 !important; color: #ffff00 !important; }', ':is(.theme-contrast, [data-reading-theme="highContrast"]) [data-word-sounds-preview="true"]:not(:where(.allo-rt-light *)) :is([data-ws-preview-teacher-btn="true"], button[data-ws-preview-word], [data-ws-preview-present-btn="true"], [data-ws-worksheet-btn="true"], [data-testid="word-sounds-send-packet"], [data-ws-readiness-check-btn="true"], [data-ws-readiness-cancel-btn="true"], [data-ws-preview-show-all="true"]):hover:not(:disabled) { background-color: #ffff00 !important; color: #000000 !important; }', ':is(.theme-contrast, [data-reading-theme="highContrast"]) [data-word-sounds-preview="true"]:not(:where(.allo-rt-light *)) :is([data-ws-preview-teacher-btn="true"], button[data-ws-preview-word]):hover:not(:disabled) span { color: #000000 !important; }', ':is(.theme-contrast, [data-reading-theme="highContrast"]) [data-word-sounds-preview="true"][data-word-sounds-preview="true"][data-word-sounds-preview="true"]:not(:where(.allo-rt-light *)) :is([data-ws-preview-student-btn="true"], [data-ws-preview-word][aria-pressed="true"]) { background-color: #ffff00 !important; border: 2px solid #ffff00 !important; color: #000000 !important; }', ':is(.theme-contrast, [data-reading-theme="highContrast"]) [data-word-sounds-preview="true"][data-word-sounds-preview="true"][data-word-sounds-preview="true"]:not(:where(.allo-rt-light *)) :is([data-ws-preview-student-btn="true"], [data-ws-preview-word][aria-pressed="true"]) span { color: inherit !important; }', ':is(.theme-contrast, [data-reading-theme="highContrast"]) [data-word-sounds-preview="true"]:not(:where(.allo-rt-light *)) [data-ws-preview-readiness="true"][data-ws-readiness-status="ok"] [data-ws-readiness-headline="true"] { color: #00ff00 !important; }', ':is(.theme-contrast, [data-reading-theme="highContrast"]) [data-word-sounds-preview="true"]:not(:where(.allo-rt-light *)) [data-ws-preview-readiness="true"][data-ws-readiness-status="warn"] [data-ws-readiness-headline="true"] { color: #ffff00 !important; }', ':is(.theme-contrast, [data-reading-theme="highContrast"]) [data-word-sounds-preview="true"]:not(:where(.allo-rt-light *)) :where(button, a, summary, [tabindex]):focus-visible { outline: 3px solid #00ffff !important; outline-offset: 2px !important; }', '}'].join('\n');
  document.head.appendChild(style);
}
_ensureWordSoundsPreviewA11yCss();
function WordSoundsPreviewView(props) {
  props = props && typeof props === 'object' ? props : {};
  function label(key, fallback, values) {
    var fullKey = 'word_sounds.' + key;
    var translated = typeof props.t === 'function' ? props.t(fullKey, values || {}) : '';
    var text = typeof translated === 'string' && translated && translated !== fullKey ? translated : fallback;
    return text.replace(/\{(\w+)\}/g, function (match, name) {
      return values && Object.prototype.hasOwnProperty.call(values, name) && values[name] != null ? String(values[name]) : match;
    });
  }
  var generatedContent = props.generatedContent;
  var wsActivitySequence = props.wsActivitySequence;
  var setWordSoundsActivity = props.setWordSoundsActivity;
  var setIsWordSoundsMode = props.setIsWordSoundsMode;
  var setWordSoundsAutoReview = props.setWordSoundsAutoReview;
  var prepareWordSoundsSession = props.prepareWordSoundsSession;
  var wordSoundsAudioCoverage = props.wordSoundsAudioCoverage;
  var requestIncompleteAudioConfirmation = props.requestIncompleteAudioConfirmation;
  var missingAudioLabels = wordSoundsAudioCoverage && Array.isArray(wordSoundsAudioCoverage.missingLabels) ? wordSoundsAudioCoverage.missingLabels : wordSoundsAudioCoverage && Array.isArray(wordSoundsAudioCoverage.missingWords) ? wordSoundsAudioCoverage.missingWords : [];
  // Treat an omitted role as the educator view so older call sites retain the
  // review path. Learner call sites pass false explicitly.
  var isTeacherMode = props.isTeacherMode !== false;
  // HostHandlers can arrive after a directly opened preview.
  var readinessApi = typeof window !== 'undefined' && window.AlloModules && window.AlloModules.WordSoundsReadiness;
  var refreshReadiness = React.useState(0)[1];
  React.useEffect(function () {
    if (readinessApi || typeof window === 'undefined' || !window.addEventListener) return;
    function onReady() {
      if (!window.AlloModules?.WordSoundsReadiness) return;
      window.removeEventListener('alloflow:module-registry-changed', onReady);
      refreshReadiness(1);
    }
    window.addEventListener('alloflow:module-registry-changed', onReady);
    window.__alloPromoteModule?.('HostHandlers');
    onReady();
    return function () {
      window.removeEventListener('alloflow:module-registry-changed', onReady);
    };
  }, [readinessApi]);
  var readinessResource = React.useMemo(function () {
    return generatedContent && Object.assign({}, generatedContent, {
      lessonPlanSequence: Array.isArray(wsActivitySequence) && wsActivitySequence.length ? wsActivitySequence : generatedContent.lessonPlanSequence
    });
  }, [generatedContent, wsActivitySequence]);
  var readinessBinding = readinessApi ? readinessApi.identity(readinessResource, {
    route: 'student-pack'
  }) : null;
  var readinessRunRef = React.useRef({
    binding: readinessBinding,
    controller: null,
    mounted: true,
    epoch: 0
  });
  var readinessCheckButtonRef = React.useRef(null);
  var readinessCancelButtonRef = React.useRef(null);
  var readinessPanelRef = React.useRef(null);
  var readinessState = React.useState({
    busy: false,
    notice: ''
  });
  var readinessStateValue = readinessState[0],
    setReadinessState = readinessState[1];
  var bankSyncState = React.useState(0);
  var setBankSyncTick = bankSyncState[1];
  React.useEffect(function () {
    if (typeof window === 'undefined' || typeof window.addEventListener !== 'function') return undefined;
    var onBankLoaded = function () {
      setBankSyncTick(function (v) {
        return v + 1;
      });
    };
    window.addEventListener('syllable_audio_bank_loaded', onBankLoaded);
    return function () {
      window.removeEventListener('syllable_audio_bank_loaded', onBankLoaded);
    };
  }, []);
  var readinessMatches = readinessRunRef.current.binding === readinessBinding;
  var readinessBusy = readinessMatches && readinessStateValue.busy;
  var readinessNotice = readinessMatches ? readinessStateValue.notice : '';
  React.useEffect(function () {
    var current = readinessRunRef.current;
    if (current.controller) current.controller.abort();
    current.binding = readinessBinding;
    current.controller = null;
    current.mounted = true;
    current.epoch += 1;
    setReadinessState({
      busy: false,
      notice: ''
    });
    return function () {
      current.mounted = false;
      current.epoch += 1;
      if (current.controller) current.controller.abort();
    };
  }, [readinessBinding]);
  React.useEffect(function () {
    if (typeof document === 'undefined') return;
    var active = document.activeElement;
    if (active && active !== document.body && !(readinessPanelRef.current && readinessPanelRef.current.contains(active))) return;
    var target = readinessBusy ? readinessCancelButtonRef.current : readinessNotice && readinessCheckButtonRef.current;
    if (target && target.isConnected && typeof target.focus === 'function') target.focus();
  }, [readinessBusy, readinessNotice]);
  var inspectedAudioCoverage = readinessApi ? readinessApi.inspect(readinessResource, {
    route: 'student-pack'
  }) : null;
  wordSoundsAudioCoverage = inspectedAudioCoverage || Object.assign({
    ready: 0,
    total: 0,
    missing: 0,
    embedded: 0,
    online: 0,
    deviceOnly: 0,
    unverified: 1,
    dependencies: [],
    missingLabels: []
  }, wordSoundsAudioCoverage && typeof wordSoundsAudioCoverage === 'object' ? wordSoundsAudioCoverage : {}, {
    complete: false,
    teacherLedReady: false
  });
  var requiresTeacherSpeech = Boolean(wordSoundsAudioCoverage && wordSoundsAudioCoverage.requiresTeacher);
  missingAudioLabels = wordSoundsAudioCoverage && Array.isArray(wordSoundsAudioCoverage.missingLabels) ? wordSoundsAudioCoverage.missingLabels : wordSoundsAudioCoverage && Array.isArray(wordSoundsAudioCoverage.missingWords) ? wordSoundsAudioCoverage.missingWords : [];
  var readinessCategoryNames = {
    "speech": label('readiness_category_speech', 'Words and text'),
    "phoneme": label('readiness_category_phoneme', 'Speech sounds'),
    "syllable": label('activity_syllable_blending', 'Syllable Blending'),
    "instruction": label('readiness_category_instruction', 'Instructions'),
    "feedback": label('readiness_category_feedback', 'Feedback'),
    "isolation": label('readiness_category_isolation', 'Sound position prompts'),
    "letter-name": label('readiness_category_letter_name', 'Letter names')
  };
  var readableAudioLabel = function (value) {
    var parts = String(value || '').split(': '),
      category = parts.shift(),
      name = parts.join(': ');
    if (category === 'instruction' || category === 'feedback') name = name.replace(/^(inst_|fb_)/, '').replace(/_/g, ' ');
    var catLabel = Object.prototype.hasOwnProperty.call(readinessCategoryNames, category) ? readinessCategoryNames[category] : category;
    return catLabel + ': ' + name;
  };
  var checkReadiness = function () {
    var current = readinessRunRef.current;
    if (!readinessApi || !readinessResource || current.controller || !current.mounted) return;
    var controller = new AbortController(),
      epoch = ++current.epoch,
      binding = readinessBinding;
    current.controller = controller;
    setReadinessState({
      busy: true,
      notice: ''
    });
    readinessApi.check(readinessResource, {
      route: 'student-pack',
      signal: controller.signal
    }).then(function (report) {
      if (!current.mounted || current.epoch !== epoch || current.binding !== binding) return;
      current.controller = null;
      setReadinessState({
        busy: false,
        notice: report && !report.cancelled && !report.stale ? 'checked' : 'cancelled'
      });
    }).catch(function () {
      if (!current.mounted || current.epoch !== epoch || current.binding !== binding) return;
      current.controller = null;
      setReadinessState({
        busy: false,
        notice: 'failed'
      });
    });
  };
  var cancelReadiness = function () {
    var current = readinessRunRef.current;
    current.epoch += 1;
    if (current.controller) current.controller.abort();
    current.controller = null;
    setReadinessState({
      busy: false,
      notice: 'cancelled'
    });
  };
  // A missing-audio confirmation can outlive the resource that opened it.
  // Keep its callback tied to the exact prepared lesson, guard rapid double-clicks,
  // and allow launching again if the preview stays mounted after returning.
  var launchContext = React.useMemo(function () {
    try {
      var dataWords = Array.isArray(generatedContent && generatedContent.data) ? generatedContent.data.length : 0;
      var preloadedWords = Array.isArray(generatedContent && generatedContent.wsPreloadedWords) ? generatedContent.wsPreloadedWords.length : 0;
      return JSON.stringify([generatedContent && generatedContent.id || '', generatedContent && generatedContent.sessionConfig ? (generatedContent.sessionConfig.language || '') + ':' + (generatedContent.sessionConfig.voice || '') + ':' + (generatedContent.sessionConfig.fixedForm ? '1' : '0') : '', dataWords, preloadedWords, Array.isArray(wsActivitySequence) ? wsActivitySequence.join(',') : '', Boolean(isTeacherMode)]);
    } catch (_) {
      return String(generatedContent && generatedContent.id || '') + ':' + String(Boolean(isTeacherMode));
    }
  }, [generatedContent, wsActivitySequence, isTeacherMode]);
  var launchRef = React.useRef({
    context: launchContext,
    launchingUntil: 0,
    mounted: true
  });
  if (launchRef.current.context !== launchContext) launchRef.current = {
    context: launchContext,
    launchingUntil: 0,
    mounted: true
  };
  React.useEffect(function () {
    _ensureWordSoundsPreviewA11yCss();
    launchRef.current.mounted = true;
    launchRef.current.launchingUntil = 0;
    return function () {
      launchRef.current.mounted = false;
    };
  }, []);
  var claimLaunch = function () {
    var current = launchRef.current;
    var now = Date.now();
    if (!current.mounted || current.context !== launchContext || now < current.launchingUntil) return false;
    current.launchingUntil = now + 600;
    return true;
  };
  var launchErrorState = React.useState('');
  var launchError = launchErrorState[0],
    setLaunchError = launchErrorState[1];
  var practiceState = React.useState({
    busy: false,
    notice: ''
  });
  var practiceStatus = practiceState[0],
    setPracticeStatus = practiceState[1];
  var practiceControllerRef = React.useRef(null);
  var worksheetState = React.useState({
    busy: false,
    notice: ''
  });
  var worksheetStatus = worksheetState[0],
    setWorksheetStatus = worksheetState[1];
  var worksheetBusyRef = React.useRef(false);
  var packetState = React.useState({
    busy: false,
    notice: ''
  });
  var packetStatus = packetState[0],
    setPacketStatus = packetState[1];
  var packetBusyRef = React.useRef(false);
  var canPresentPractice = isTeacherMode && !generatedContent?.sessionConfig?.fixedForm && !generatedContent?.sessionConfig?.studentLocked;
  var isAssessmentLocked = !!(generatedContent?.sessionConfig?.fixedForm || generatedContent?.sessionConfig?.studentLocked);
  var rawPreviewWords = Array.isArray(generatedContent?.wsPreloadedWords) && generatedContent.wsPreloadedWords.length ? generatedContent.wsPreloadedWords : Array.isArray(generatedContent?.data) ? generatedContent.data : [];
  var previewWords = !isAssessmentLocked ? rawPreviewWords.map(function (entry) {
    if (typeof entry === 'string') return entry.trim();
    if (entry && typeof entry === 'object') return String(entry.targetWord || entry.word || '').trim();
    return '';
  }).filter(Boolean) : [];
  var plannedSequence = Array.isArray(wsActivitySequence) && wsActivitySequence.length ? wsActivitySequence : Array.isArray(generatedContent?.lessonPlanSequence) ? generatedContent.lessonPlanSequence : [];
  var formatActivityStep = function (actId) {
    var clean = String(actId || '').trim();
    if (!clean) return '';
    var fallback = clean.replace(/_/g, ' ').replace(/^\w/, function (c) {
      return c.toUpperCase();
    });
    return label('activity_' + clean, fallback);
  };
  var speakingWordState = React.useState(null);
  var speakingWordIdx = speakingWordState[0],
    setSpeakingWordIdx = speakingWordState[1];
  var showAllWordsState = React.useState(false);
  var showAllPreviewWords = showAllWordsState[0],
    setShowAllPreviewWords = showAllWordsState[1];
  var previewSpeechTokenRef = React.useRef(0);
  var previewSpeechTimerRef = React.useRef(null);
  var previewAudioElRef = React.useRef(null);
  var previewMountedRef = React.useRef(true);
  var hasPreviewSpeech = typeof window !== 'undefined' && (window.AlloSpeechPlayer && typeof window.AlloSpeechPlayer.speak === 'function' || typeof window.speechSynthesis !== 'undefined' && typeof window.SpeechSynthesisUtterance === 'function');
  var stopPreviewWordSpeech = React.useCallback(function () {
    previewSpeechTokenRef.current += 1;
    if (previewSpeechTimerRef.current) {
      clearTimeout(previewSpeechTimerRef.current);
      previewSpeechTimerRef.current = null;
    }
    try {
      if (previewAudioElRef.current) {
        previewAudioElRef.current.onended = null;
        previewAudioElRef.current.onerror = null;
        previewAudioElRef.current.pause();
        previewAudioElRef.current = null;
      }
    } catch (_) {}
    try {
      if (typeof window !== 'undefined' && window.AlloSpeechPlayer && typeof window.AlloSpeechPlayer.stop === 'function') {
        window.AlloSpeechPlayer.stop();
      }
      if (typeof window !== 'undefined' && window.speechSynthesis && typeof window.speechSynthesis.cancel === 'function') {
        window.speechSynthesis.cancel();
      }
    } catch (_) {}
    if (previewMountedRef.current) setSpeakingWordIdx(null);
  }, []);
  React.useEffect(function () {
    previewMountedRef.current = true;
    var onSpeechState = function (event) {
      var detail = event && event.detail || {};
      var st = detail.state;
      if (detail.isPlaying === false || st === 'idle' || st === 'stopped' || st === 'ended' || st === 'error') {
        if (previewMountedRef.current) setSpeakingWordIdx(null);
      }
    };
    var onMuteChanged = function (event) {
      var muted = event && event.detail && event.detail.muted === true || _wsIsGlobalMuted();
      if (muted) stopPreviewWordSpeech();
    };
    if (typeof window !== 'undefined') {
      window.addEventListener('allo-speech-state', onSpeechState);
      window.addEventListener('alloflow-mute-changed', onMuteChanged);
    }
    return function () {
      previewMountedRef.current = false;
      if (typeof window !== 'undefined') {
        window.removeEventListener('allo-speech-state', onSpeechState);
        window.removeEventListener('alloflow-mute-changed', onMuteChanged);
      }
      stopPreviewWordSpeech();
    };
  }, [stopPreviewWordSpeech]);
  var speakPreviewWord = function (wordText, idx) {
    if (!wordText || requiresTeacherSpeech) return;
    if (_wsIsGlobalMuted() || _wsIsTtsProviderOff()) {
      stopPreviewWordSpeech();
      return;
    }
    if (speakingWordIdx === idx) {
      stopPreviewWordSpeech();
      return;
    }
    stopPreviewWordSpeech();
    var token = ++previewSpeechTokenRef.current;
    var lang = generatedContent?.sessionConfig?.language || props.wordSoundsLanguage || undefined;
    var bcp47Lang = _wsPreviewLangToBcp47(lang);
    var vol = typeof window !== 'undefined' && typeof window.__alloVoiceVolume === 'number' && isFinite(window.__alloVoiceVolume) ? Math.max(0, Math.min(1, window.__alloVoiceVolume)) : 1;
    var clearSpeech = function () {
      if (previewSpeechTimerRef.current) {
        clearTimeout(previewSpeechTimerRef.current);
        previewSpeechTimerRef.current = null;
      }
      if (previewAudioElRef.current) {
        try {
          previewAudioElRef.current.onended = null;
          previewAudioElRef.current.onerror = null;
        } catch (_) {}
        previewAudioElRef.current = null;
      }
      if (previewMountedRef.current && previewSpeechTokenRef.current === token) setSpeakingWordIdx(null);
    };
    try {
      var embeddedAudio = _wsPreviewFindEmbeddedAudio(wordText, generatedContent, rawPreviewWords);
      if (embeddedAudio && typeof Audio === 'function') {
        var clip = new Audio(embeddedAudio);
        clip.volume = vol;
        var clipSpeed = Number(props.ttsSpeed);
        if (Number.isFinite(clipSpeed) && clipSpeed > 0) clip.playbackRate = Math.max(0.5, Math.min(2, clipSpeed));
        previewAudioElRef.current = clip;
        clip.onended = clearSpeech;
        clip.onerror = clearSpeech;
        previewSpeechTimerRef.current = setTimeout(clearSpeech, 12000);
        setSpeakingWordIdx(idx);
        Promise.resolve(clip.play()).catch(clearSpeech);
        return;
      }
      if (!_wsHardAiBlocked(props.t) && typeof window !== 'undefined' && window.AlloSpeechPlayer && typeof window.AlloSpeechPlayer.speak === 'function') {
        window.AlloSpeechPlayer.stop && window.AlloSpeechPlayer.stop();
        setSpeakingWordIdx(idx);
        var res = window.AlloSpeechPlayer.speak(wordText, {
          language: bcp47Lang
        });
        if (res && typeof res.then === 'function') {
          res.catch(function () {}).finally(function () {
            if (previewMountedRef.current && previewSpeechTokenRef.current === token) setSpeakingWordIdx(null);
          });
        }
      } else if (typeof window !== 'undefined' && window.speechSynthesis && typeof window.SpeechSynthesisUtterance === 'function') {
        window.speechSynthesis.cancel();
        var utter = new window.SpeechSynthesisUtterance(wordText);
        utter.lang = bcp47Lang;
        var rawSpeed = Number(props.ttsSpeed);
        if (Number.isFinite(rawSpeed) && rawSpeed > 0) utter.rate = Math.max(0.5, Math.min(2, rawSpeed));
        utter.volume = vol;
        utter.onend = clearSpeech;
        utter.onerror = clearSpeech;
        previewSpeechTimerRef.current = setTimeout(clearSpeech, 12000);
        setSpeakingWordIdx(idx);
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
        })(utter);
      }
    } catch (_) {
      clearSpeech();
    }
  };
  React.useEffect(function () {
    setPracticeStatus({
      busy: false,
      notice: ''
    });
    setWorksheetStatus({
      busy: false,
      notice: ''
    });
    setPacketStatus({
      busy: false,
      notice: ''
    });
    setShowAllPreviewWords(false);
    worksheetBusyRef.current = false;
    packetBusyRef.current = false;
    stopPreviewWordSpeech();
    return function () {
      if (practiceControllerRef.current) practiceControllerRef.current.abort();
      practiceControllerRef.current = null;
      worksheetBusyRef.current = false;
      packetBusyRef.current = false;
    };
  }, [launchContext, stopPreviewWordSpeech]);
  var sendToWordSoundsPacket = async function () {
    if (!canPresentPractice || packetBusyRef.current) return;
    var sendFn = typeof props.onSendToWordSoundsPacket === 'function' ? props.onSendToWordSoundsPacket : typeof window !== 'undefined' && typeof window.__alloSendToWordSoundsPacket === 'function' ? window.__alloSendToWordSoundsPacket : null;
    if (typeof sendFn !== 'function') {
      setPacketStatus({
        busy: false,
        notice: 'Word Sounds Packet handoff is unavailable in this view.'
      });
      return;
    }
    var wsWords = Array.isArray(generatedContent?.wsPreloadedWords) && generatedContent.wsPreloadedWords.length ? generatedContent.wsPreloadedWords : Array.isArray(generatedContent?.data) ? generatedContent.data : [];
    var words = [];
    var seen = new Set();
    var pictures = {};
    wsWords.forEach(function (entry) {
      var w = typeof entry === 'string' ? entry.trim() : entry && typeof entry === 'object' ? String(entry.targetWord || entry.word || entry.term || '').trim() : '';
      if (!w) return;
      var k = w.toLowerCase();
      if (!seen.has(k)) {
        seen.add(k);
        words.push(w);
      }
      if (entry && typeof entry === 'object' && k !== '__proto__' && k !== 'constructor' && k !== 'prototype') {
        var rawImg = String(entry.imgUri || entry.image || entry.imageUrl || entry.pictureUri || '').trim();
        if (/^data:image\/(png|jpeg|jpg|webp|gif|svg\+xml)/i.test(rawImg) && !Object.prototype.hasOwnProperty.call(pictures, k)) {
          pictures[k] = rawImg;
        }
      }
    });
    if (!words.length) {
      setPacketStatus({
        busy: false,
        notice: 'No words are available to send.'
      });
      return;
    }
    packetBusyRef.current = true;
    setPacketStatus({
      busy: true,
      notice: ''
    });
    try {
      var ok = await sendFn({
        title: generatedContent?.title || label('modal_title', 'Word Sounds'),
        lang: generatedContent?.sessionConfig?.language || props.wordSoundsLanguage || 'English',
        words: words,
        pattern: String(generatedContent?.sessionConfig?.pattern || generatedContent?.sessionConfig?.phonicsPattern || generatedContent?.sessionConfig?.focusPattern || '').trim(),
        activities: plannedSequence.slice(),
        pictures: pictures
      });
      if (previewMountedRef.current) {
        setPacketStatus({
          busy: false,
          notice: ok === false ? 'Could not hand off draft to Word Sounds Packet.' : 'Sent word list to Word Sounds Packet in a new tab.'
        });
      }
    } catch (_) {
      if (previewMountedRef.current) {
        setPacketStatus({
          busy: false,
          notice: 'Could not hand off draft to Word Sounds Packet.'
        });
      }
    } finally {
      packetBusyRef.current = false;
    }
  };
  var downloadActivityWorksheet = async function () {
    if (!canPresentPractice || worksheetBusyRef.current) return;
    worksheetBusyRef.current = true;
    setWorksheetStatus({
      busy: true,
      notice: ''
    });
    try {
      var resolveBuilder = function () {
        if (typeof window === 'undefined') return null;
        if (window.AlloWordPracticeMedia && typeof window.AlloWordPracticeMedia.buildWordSoundsWorksheetHtml === 'function') {
          return window.AlloWordPracticeMedia.buildWordSoundsWorksheetHtml;
        }
        if (window.AlloModules && window.AlloModules.WordPractice && typeof window.AlloModules.WordPractice.buildWordSoundsWorksheetHtml === 'function') {
          return window.AlloModules.WordPractice.buildWordSoundsWorksheetHtml;
        }
        if (window.AlloPacketPrintCards && typeof window.AlloPacketPrintCards.buildWordSoundsWorksheetHtml === 'function') {
          return window.AlloPacketPrintCards.buildWordSoundsWorksheetHtml;
        }
        return null;
      };
      var buildFn = resolveBuilder();
      if (!buildFn && typeof window !== 'undefined' && typeof window.__alloLoadPlugin === 'function') {
        await window.__alloLoadPlugin('word_practice_module.js');
        buildFn = resolveBuilder();
      }
      if (!buildFn) throw new Error('Worksheet builder unavailable');
      var wsWords = Array.isArray(generatedContent?.wsPreloadedWords) && generatedContent.wsPreloadedWords.length ? generatedContent.wsPreloadedWords : generatedContent?.data || [];
      var wsTitle = generatedContent?.title || label('modal_title', 'Word Sounds');
      var wsInput = {
        title: wsTitle,
        words: wsWords,
        activities: plannedSequence.length ? plannedSequence : undefined,
        tracing: generatedContent?.sessionConfig?.tracingCases || 'both',
        symbols: typeof window !== 'undefined' && window.AlloModules && window.AlloModules.WordSoundsSymbols || null,
        matcher: typeof window !== 'undefined' && (window.AlloWordPictureMatcher || window.AlloModules && window.AlloModules.WordPictureMatcher) || null
      };
      var html = buildFn(wsInput, {
        pictures: true,
        answerKey: true,
        hints: true
      });
      if (!html || typeof html !== 'string') throw new Error('Empty worksheet');
      var rawWsTitle = String(wsTitle || '').trim();
      var slug = '';
      try {
        slug = rawWsTitle.normalize('NFC').toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, '-').replace(/^-+|-+$/g, '').slice(0, 60).replace(/-+$/, '');
      } catch (_) {
        slug = rawWsTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60).replace(/-+$/, '');
      }
      if (!slug && rawWsTitle) {
        var _wsh = 2166136261 >>> 0;
        for (var _wsi = 0; _wsi < rawWsTitle.length; _wsi++) {
          _wsh ^= rawWsTitle.charCodeAt(_wsi);
          _wsh = Math.imul(_wsh, 16777619) >>> 0;
        }
        slug = 'word-sounds-' + ('00000000' + _wsh.toString(16)).slice(-8);
      }
      slug = slug || 'word-sounds';
      var fname = slug + '-activity-worksheet.html';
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
      if (previewMountedRef.current) {
        setWorksheetStatus({
          busy: false,
          notice: label('worksheet_downloaded', 'Downloaded {file}. Open it in any browser to print.', {
            file: fname
          })
        });
      }
    } catch (_) {
      if (previewMountedRef.current) {
        setWorksheetStatus({
          busy: false,
          notice: label('worksheet_failed', 'The activity worksheet could not be prepared. Please try again.')
        });
      }
    } finally {
      worksheetBusyRef.current = false;
    }
  };
  var openWordPractice = async function () {
    if (!canPresentPractice || practiceControllerRef.current) return;
    var controller = new AbortController();
    practiceControllerRef.current = controller;
    setPracticeStatus({
      busy: true,
      notice: ''
    });
    try {
      if (typeof window.__alloOpenWordPractice !== 'function') throw new Error('Presentation tools unavailable');
      var words = Array.isArray(generatedContent?.wsPreloadedWords) && generatedContent.wsPreloadedWords.length ? generatedContent.wsPreloadedWords : generatedContent?.data || [];
      await window.__alloOpenWordPractice({
        words: words,
        title: generatedContent?.title || label('practice_title', 'Word Fluency Pop-Up'),
        language: generatedContent?.sessionConfig?.language || props.wordSoundsLanguage || 'English',
        source: 'word-sounds',
        callTTS: _wsHardAiBlocked(props.t) ? undefined : props.callTTS,
        selectedVoice: props.selectedVoice,
        ttsSpeed: props.ttsSpeed,
        t: props.t,
        currentUiLanguage: props.currentUiLanguage,
        signal: controller.signal
      });
      if (!controller.signal.aborted) setPracticeStatus({
        busy: false,
        notice: ''
      });
    } catch (_) {
      if (!controller.signal.aborted) setPracticeStatus({
        busy: false,
        notice: label('practice_open_failed', 'Presentation tools could not open. Please try again.')
      });
    } finally {
      if (practiceControllerRef.current === controller) practiceControllerRef.current = null;
    }
  };
  var launchPreparedActivity = function () {
    if (!claimLaunch()) return;
    setLaunchError('');
    try {
      var initialActivity = wsActivitySequence && wsActivitySequence.length > 0 ? wsActivitySequence[0] : 'counting';
      if (typeof prepareWordSoundsSession === 'function') {
        prepareWordSoundsSession({
          ...(generatedContent?.sessionConfig || {}),
          resourceId: generatedContent?.id || null,
          initialActivity
        });
      }
      setWordSoundsActivity(initialActivity);
      setWordSoundsAutoReview(false);
      setIsWordSoundsMode(true);
    } catch (_) {
      launchRef.current.launchingUntil = 0;
      setLaunchError(label('preview_launch_failed', 'The activity could not open. Please try again.'));
    }
  };
  var _wsIsRtl = function (node) {
    try {
      if (node && typeof window !== 'undefined' && typeof window.getComputedStyle === 'function') {
        if (window.getComputedStyle(node).direction === 'rtl') return true;
      }
      if (typeof document !== 'undefined') {
        if (document.documentElement?.dir === 'rtl' || document.body?.dir === 'rtl') return true;
      }
    } catch (_) {}
    return false;
  };
  var _wsGroupArrowKeyDown = function (e, itemSelector, orientation) {
    if (e.isComposing || e.nativeEvent?.isComposing || e.keyCode === 229 || e.altKey || e.ctrlKey || e.metaKey) return;
    var key = e.key;
    var allowH = orientation !== 'vertical';
    var allowV = orientation !== 'horizontal';
    if (key !== 'Home' && key !== 'End' && !(allowH && (key === 'ArrowRight' || key === 'ArrowLeft')) && !(allowV && (key === 'ArrowDown' || key === 'ArrowUp'))) return;
    var container = e.currentTarget;
    var items = Array.from(container.querySelectorAll(itemSelector)).filter(function (el) {
      return !el.disabled && !el.closest('[hidden], [inert], [aria-hidden="true"]');
    });
    if (items.length < 2) return;
    var current = e.target?.closest?.(itemSelector);
    var idx = items.indexOf(current);
    if (idx < 0) return;
    var rtl = _wsIsRtl(container);
    var hNext = rtl ? 'ArrowLeft' : 'ArrowRight';
    var hPrev = rtl ? 'ArrowRight' : 'ArrowLeft';
    var nextIdx = idx;
    if (allowH && key === hNext || allowV && key === 'ArrowDown') nextIdx = (idx + 1) % items.length;else if (allowH && key === hPrev || allowV && key === 'ArrowUp') nextIdx = (idx - 1 + items.length) % items.length;else if (key === 'Home') nextIdx = 0;else if (key === 'End') nextIdx = items.length - 1;else return;
    e.preventDefault();
    try {
      items[nextIdx].focus();
    } catch (_) {}
  };
  var _wsPanelKeyDown = function (e) {
    if (e.isComposing || e.nativeEvent?.isComposing || e.keyCode === 229 || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    if (e.key !== 'Escape') return;
    if (speakingWordIdx !== null) {
      e.preventDefault();
      e.stopPropagation();
      stopPreviewWordSpeech();
      return;
    }
    var activeEl = typeof document !== 'undefined' ? document.activeElement : null;
    var openDet = activeEl && typeof activeEl.closest === 'function' ? activeEl.closest('details[open]') : null;
    if (openDet && e.currentTarget.contains(openDet)) {
      openDet.open = false;
      var sum = openDet.querySelector(':scope > summary') || openDet.querySelector('summary');
      if (sum && typeof sum.focus === 'function') {
        try {
          sum.focus();
        } catch (_) {}
      }
      e.preventDefault();
      e.stopPropagation();
    }
  };
  return /*#__PURE__*/React.createElement("div", {
    "data-word-sounds-preview": "true",
    "data-help-key": "word_sounds_preview_panel",
    onKeyDown: _wsPanelKeyDown,
    className: "space-y-6"
  }, launchError && /*#__PURE__*/React.createElement("p", {
    "data-ws-preview-alert": "true",
    role: "alert",
    className: "rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900"
  }, launchError), /*#__PURE__*/React.createElement("div", {
    "data-ws-preview-hero": "true",
    className: "bg-gradient-to-br from-violet-50 to-indigo-50 p-6 rounded-2xl border border-violet-200 text-center"
  }, /*#__PURE__*/React.createElement("div", {
    className: "text-4xl mb-3",
    "aria-hidden": "true"
  }, "🎵"), /*#__PURE__*/React.createElement("h3", {
    className: "text-lg font-bold text-slate-800 mb-2"
  }, generatedContent?.title || label('modal_title', 'Word Sounds')), /*#__PURE__*/React.createElement("p", {
    className: "text-sm text-slate-600 mb-1"
  }, generatedContent?.configSummary || label('preview_ready', 'Ready to practice')), Array.isArray(generatedContent?.data) && /*#__PURE__*/React.createElement("p", {
    className: "text-xs text-violet-700 font-medium"
  }, label('preview_word_count', '{count} words loaded', {
    count: generatedContent.data.length
  })), !isAssessmentLocked && plannedSequence.length > 0 && /*#__PURE__*/React.createElement("div", {
    "data-ws-preview-sequence": "true",
    role: "group",
    className: "mt-3 flex flex-wrap items-center justify-center gap-1.5",
    "aria-label": label('preview_activity_plan', 'Planned activities')
  }, plannedSequence.map(function (actId, actIdx) {
    return /*#__PURE__*/React.createElement("span", {
      key: String(actId) + '-' + actIdx,
      className: "inline-flex items-center gap-1 rounded-full border border-violet-200 bg-white px-2.5 py-1 text-xs font-semibold text-violet-900"
    }, /*#__PURE__*/React.createElement("span", {
      className: "text-violet-700 font-bold"
    }, actIdx + 1, "."), /*#__PURE__*/React.createElement("span", null, formatActivityStep(actId)));
  })), !isTeacherMode && wordSoundsAudioCoverage && wordSoundsAudioCoverage.requiresTeacher && /*#__PURE__*/React.createElement("p", {
    "data-ws-preview-teacher-note": "true",
    role: "status",
    className: "mt-4 rounded-xl border border-violet-200 bg-white p-3 text-sm font-medium text-violet-900"
  }, label('preview_student_teacher_required_note', 'Your teacher needs to say marked words aloud for this lesson. Ask your teacher to begin.')), /*#__PURE__*/React.createElement("div", {
    "data-ws-primary-launch": "true",
    onKeyDown: function (e) {
      _wsGroupArrowKeyDown(e, 'button', 'horizontal');
    },
    className: `grid grid-cols-1 ${isTeacherMode ? 'sm:grid-cols-2' : ''} gap-3 mt-5`
  }, isTeacherMode && /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-ws-preview-teacher-btn": "true",
    onClick: () => {
      if (!claimLaunch()) return;
      setLaunchError('');
      try {
        const initialActivity = wsActivitySequence && wsActivitySequence.length > 0 ? wsActivitySequence[0] : 'counting';
        if (typeof prepareWordSoundsSession === 'function') {
          prepareWordSoundsSession({
            ...(generatedContent?.sessionConfig || {}),
            resourceId: generatedContent?.id || null,
            initialActivity
          });
        }
        setWordSoundsActivity(initialActivity);
        setIsWordSoundsMode(true);
        setWordSoundsAutoReview(true);
      } catch (_) {
        launchRef.current.launchingUntil = 0;
        setLaunchError(label('preview_launch_failed', 'The activity could not open. Please try again.'));
      }
    },
    className: "min-h-14 flex items-center justify-center gap-3 px-5 py-3 bg-white text-violet-800 font-bold rounded-xl border-2 border-violet-300 hover:bg-violet-100 hover:border-violet-500 shadow-sm hover:shadow-md transition-all motion-reduce:transition-none focus:outline-none focus:ring-2 focus:ring-violet-600 focus:ring-offset-2"
  }, /*#__PURE__*/React.createElement(BookOpen, {
    size: 20,
    "aria-hidden": "true"
  }), /*#__PURE__*/React.createElement("span", {
    className: "text-start"
  }, /*#__PURE__*/React.createElement("span", {
    className: "block"
  }, label('preview_teacher_review', 'Teacher: Review Words & Audio')), /*#__PURE__*/React.createElement("span", {
    className: "block text-xs font-medium text-violet-600"
  }, label('preview_teacher_hint', 'Check or edit the lesson before students begin')))), /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-ws-preview-student-btn": "true",
    disabled: !isTeacherMode && requiresTeacherSpeech,
    onClick: () => {
      if (isTeacherMode && wordSoundsAudioCoverage && !wordSoundsAudioCoverage.complete && !wordSoundsAudioCoverage.teacherLedReady && typeof requestIncompleteAudioConfirmation === 'function') {
        requestIncompleteAudioConfirmation(wordSoundsAudioCoverage, launchPreparedActivity);
        return;
      }
      launchPreparedActivity();
    },
    className: "min-h-14 flex items-center justify-center gap-3 px-5 py-3 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 shadow-lg hover:shadow-xl transition-all motion-reduce:transition-none motion-safe:hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 focus:outline-none focus:ring-2 focus:ring-indigo-700 focus:ring-offset-2"
  }, /*#__PURE__*/React.createElement(Play, {
    size: 20,
    "aria-hidden": "true"
  }), /*#__PURE__*/React.createElement("span", {
    className: "text-start"
  }, /*#__PURE__*/React.createElement("span", {
    className: "block"
  }, requiresTeacherSpeech ? isTeacherMode ? label('preview_teacher_led_start', 'Start teacher-led practice') : label('preview_teacher_required', 'Ask your teacher to begin') : isTeacherMode ? label('preview_student_practice', 'Student: Start Practice') : label('preview_start', 'Start Activity')), /*#__PURE__*/React.createElement("span", {
    className: "block text-xs font-medium text-indigo-100"
  }, requiresTeacherSpeech ? label('preview_teacher_led_hint', 'The teacher says each marked word aloud') : isTeacherMode ? label('preview_teacher_preview_hint', 'Preview or run the student activity on this device') : label('preview_start_hint', 'Begin the prepared activities now'))))), previewWords.length > 0 && /*#__PURE__*/React.createElement("details", {
    "data-ws-preview-words": "true",
    className: "mt-4 rounded-xl border border-violet-200 bg-white p-3 text-start"
  }, /*#__PURE__*/React.createElement("summary", {
    className: "min-h-11 flex items-center justify-between gap-2 cursor-pointer text-sm font-bold text-violet-900 focus-visible:ring-2 focus-visible:ring-violet-600 rounded-lg px-1"
  }, /*#__PURE__*/React.createElement("span", null, label('preview_words_heading', 'Preview words ({count})', {
    count: previewWords.length
  })), /*#__PURE__*/React.createElement("span", {
    className: "text-xs font-medium text-slate-600"
  }, !requiresTeacherSpeech && hasPreviewSpeech ? label('preview_words_tap_listen', 'Select a word to hear it') : label('preview_words_list_hint', 'Practice word list'))), /*#__PURE__*/React.createElement("div", {
    "data-ws-preview-words-list": "true",
    onKeyDown: function (e) {
      _wsGroupArrowKeyDown(e, 'button', 'both');
    },
    className: "mt-2.5 flex flex-wrap gap-1.5"
  }, (showAllPreviewWords ? previewWords : previewWords.slice(0, 30)).map(function (wordText, wIdx) {
    var canListenWord = !requiresTeacherSpeech && hasPreviewSpeech;
    var isSpeakingWord = speakingWordIdx === wIdx;
    return canListenWord ? /*#__PURE__*/React.createElement("button", {
      key: wordText + '-' + wIdx,
      type: "button",
      "data-ws-preview-word": wIdx,
      "aria-pressed": isSpeakingWord,
      "aria-label": label('preview_listen_word', 'Hear word: {word}', {
        word: wordText
      }),
      onClick: function () {
        speakPreviewWord(wordText, wIdx);
      },
      className: 'min-h-11 rounded-lg border px-3 py-1.5 text-sm font-semibold transition-colors motion-reduce:transition-none focus-visible:ring-2 focus-visible:ring-violet-600 ' + (isSpeakingWord ? 'border-violet-700 bg-violet-700 text-white' : 'border-violet-200 bg-violet-50 text-violet-950 hover:bg-violet-100')
    }, /*#__PURE__*/React.createElement("span", {
      "aria-hidden": "true"
    }, isSpeakingWord ? '⏹ ' : '🔊 '), wordText) : /*#__PURE__*/React.createElement("span", {
      key: wordText + '-' + wIdx,
      "data-ws-preview-word": wIdx,
      className: "inline-flex min-h-11 items-center rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm font-semibold text-slate-800"
    }, wordText);
  }), previewWords.length > 30 && /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-ws-preview-show-all": "true",
    "aria-expanded": showAllPreviewWords,
    onClick: function () {
      setShowAllPreviewWords(function (prev) {
        return !prev;
      });
    },
    className: "min-h-11 inline-flex items-center rounded-lg border border-violet-300 bg-white px-3 py-1.5 text-xs font-bold text-violet-800 hover:bg-violet-50 focus-visible:ring-2 focus-visible:ring-violet-600"
  }, showAllPreviewWords ? label('preview_words_show_fewer', 'Show fewer words') : label('preview_words_show_all', 'Show all {count} words', {
    count: previewWords.length
  })))), canPresentPractice && /*#__PURE__*/React.createElement("div", {
    "data-ws-preview-actions-card": "true",
    className: "mt-4 rounded-xl border border-violet-200 bg-white p-4 text-start"
  }, /*#__PURE__*/React.createElement("div", {
    "data-ws-preview-actions-bar": "true",
    onKeyDown: function (e) {
      _wsGroupArrowKeyDown(e, 'button', 'horizontal');
    },
    className: "flex flex-wrap items-center gap-2"
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-ws-preview-present-btn": "true",
    onClick: openWordPractice,
    disabled: practiceStatus.busy,
    "aria-busy": practiceStatus.busy,
    "aria-describedby": "word-sounds-preview-presentation-help",
    className: "min-h-11 rounded-lg border border-violet-300 px-4 py-2 text-sm font-bold text-violet-800 hover:bg-violet-50 disabled:opacity-60 focus:outline-none focus:ring-2 focus:ring-violet-600 focus:ring-offset-2"
  }, practiceStatus.busy ? label('practice_opening', 'Opening presentation tools…') : label('practice_present_export', 'Present & Export')), /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-ws-worksheet-btn": "true",
    onClick: downloadActivityWorksheet,
    disabled: worksheetStatus.busy,
    "aria-busy": worksheetStatus.busy,
    className: "min-h-11 rounded-lg border border-indigo-300 bg-indigo-50 px-4 py-2 text-sm font-bold text-indigo-900 hover:bg-indigo-100 disabled:opacity-60 transition-colors motion-reduce:transition-none focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:ring-offset-2"
  }, worksheetStatus.busy ? label('worksheet_building', 'Preparing worksheet…') : label('practice_activity_worksheet', 'Print / Download Activity Worksheet')), /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-testid": "word-sounds-send-packet",
    onClick: sendToWordSoundsPacket,
    disabled: packetStatus.busy || !previewWords.length,
    "aria-busy": packetStatus.busy,
    className: "min-h-11 rounded-lg border border-emerald-300 bg-emerald-50 px-4 py-2 text-sm font-bold text-emerald-900 hover:bg-emerald-100 disabled:opacity-60 transition-colors motion-reduce:transition-none focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:ring-offset-2"
  }, packetStatus.busy ? label('sending_to_packet', 'Sending to Packet…') : label('send_to_packet', 'Send to Word Sounds Packet'))), /*#__PURE__*/React.createElement("p", {
    id: "word-sounds-preview-presentation-help",
    className: "mt-2 text-sm text-slate-600"
  }, label('practice_export_help', 'Project these words or download HTML and PowerPoint with optional audio and prepared activities.')), practiceStatus.notice && /*#__PURE__*/React.createElement("p", {
    role: "status",
    "aria-live": "polite",
    "aria-atomic": "true",
    className: "mt-1 text-sm text-amber-900"
  }, practiceStatus.notice), worksheetStatus.notice && /*#__PURE__*/React.createElement("p", {
    role: "status",
    "aria-live": "polite",
    "aria-atomic": "true",
    className: "mt-1 text-sm text-indigo-900"
  }, worksheetStatus.notice), packetStatus.notice && /*#__PURE__*/React.createElement("p", {
    role: "status",
    "aria-live": "polite",
    "aria-atomic": "true",
    className: "mt-1 text-sm text-emerald-900"
  }, packetStatus.notice)), isTeacherMode && wordSoundsAudioCoverage && /*#__PURE__*/React.createElement("section", {
    ref: readinessPanelRef,
    "data-ws-preview-readiness": "true",
    "data-ws-readiness-status": wordSoundsAudioCoverage.complete ? 'ok' : 'warn',
    className: "mt-4 rounded-xl border border-violet-200 bg-white p-4 text-start",
    "aria-label": label('readiness_panel', 'Ready for students: audio check'),
    "aria-busy": readinessBusy,
    onKeyDown: event => {
      if (event.nativeEvent?.isComposing || event.isComposing || event.keyCode === 229 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      if (event.key === 'Escape' && readinessBusy) {
        event.preventDefault();
        cancelReadiness();
      }
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex flex-wrap items-start justify-between gap-3"
  }, /*#__PURE__*/React.createElement("div", {
    className: "min-w-0 flex-1"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex flex-wrap items-center gap-2"
  }, /*#__PURE__*/React.createElement("h4", {
    className: "font-bold text-slate-800"
  }, label('readiness_heading', 'Ready for students'), " ", /*#__PURE__*/React.createElement("span", {
    className: "text-sm font-medium"
  }, label('readiness_audio_qualifier', 'Audio check'))), /*#__PURE__*/React.createElement("span", {
    "data-ws-readiness-count": "true",
    className: "rounded-full border border-slate-300 bg-transparent px-2 py-0.5 text-xs font-semibold text-slate-700"
  }, wordSoundsAudioCoverage.ready, "/", wordSoundsAudioCoverage.total)), /*#__PURE__*/React.createElement("p", {
    "data-ws-readiness-headline": "true",
    role: "status",
    "aria-live": "polite",
    "aria-atomic": "true",
    className: `mt-1 text-sm font-bold ${wordSoundsAudioCoverage.complete ? 'text-emerald-700' : 'text-amber-800'}`
  }, readinessBusy ? label('readiness_checking', 'Checking local clips. This may take up to 30 seconds.') : wordSoundsAudioCoverage.teacherLedReady ? label('readiness_teacher_led_ready', 'Ready with a teacher present') : wordSoundsAudioCoverage.complete ? label('readiness_ready', 'Audio verified for this student pack') : label('readiness_review', 'Audio needs checking or review'), !readinessBusy && readinessNotice === 'cancelled' && /*#__PURE__*/React.createElement("span", {
    className: "block"
  }, label('readiness_cancelled', 'Audio check cancelled. Readiness is unconfirmed.')), !readinessBusy && readinessNotice === 'failed' && /*#__PURE__*/React.createElement("span", {
    className: "block"
  }, label('readiness_failed', 'Audio could not be checked. Review the lesson and try again.')))), /*#__PURE__*/React.createElement("div", {
    "data-ws-readiness-actions": "true",
    onKeyDown: function (e) {
      _wsGroupArrowKeyDown(e, 'button', 'horizontal');
    },
    className: "flex flex-wrap gap-2 shrink-0"
  }, /*#__PURE__*/React.createElement("button", {
    ref: readinessCheckButtonRef,
    "data-ws-readiness-check-btn": "true",
    type: "button",
    onClick: checkReadiness,
    disabled: readinessBusy || !readinessApi,
    className: "min-h-11 rounded-lg border border-violet-300 px-4 py-2 text-sm font-bold text-violet-800 hover:bg-violet-50 disabled:opacity-60 focus:outline-none focus:ring-2 focus:ring-violet-600 focus:ring-offset-2"
  }, label('readiness_check', 'Check prepared audio')), readinessBusy && /*#__PURE__*/React.createElement("button", {
    ref: readinessCancelButtonRef,
    "data-ws-readiness-cancel-btn": "true",
    type: "button",
    onClick: cancelReadiness,
    className: "min-h-11 rounded-lg border border-slate-300 px-4 py-2 text-sm font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-violet-600 focus:ring-offset-2"
  }, label('readiness_cancel', 'Cancel check')))), wordSoundsAudioCoverage.requiresTeacher && /*#__PURE__*/React.createElement("p", {
    className: "mt-2 text-sm text-violet-900"
  }, label('readiness_teacher_led_words', 'A teacher must say these words aloud: {words}. This lesson needs teacher support.', {
    words: Array.isArray(wordSoundsAudioCoverage.teacherLedWords) ? wordSoundsAudioCoverage.teacherLedWords.join(', ') : ''
  })), missingAudioLabels.length > 0 && /*#__PURE__*/React.createElement("p", {
    className: "mt-2 text-sm text-amber-900"
  }, label('preview_missing', 'Missing: {labels}', {
    labels: missingAudioLabels.slice(0, 5).map(readableAudioLabel).join(', ')
  }), missingAudioLabels.length > 5 && label('preview_more', ', plus {count} more', {
    count: missingAudioLabels.length - 5
  })), /*#__PURE__*/React.createElement("details", {
    "data-ws-readiness-details": "true",
    open: !wordSoundsAudioCoverage.complete && !wordSoundsAudioCoverage.teacherLedReady || undefined,
    className: "mt-2 rounded-lg border border-slate-200 bg-transparent px-3 py-1"
  }, /*#__PURE__*/React.createElement("summary", {
    className: "min-h-11 flex items-center justify-between gap-2 cursor-pointer text-xs font-bold text-slate-700 focus-visible:ring-2 focus-visible:ring-violet-600 rounded"
  }, /*#__PURE__*/React.createElement("span", null, label('readiness_audio_qualifier', 'Audio check')), /*#__PURE__*/React.createElement("span", {
    className: "font-normal text-slate-600"
  }, label('readiness_counts', '{ready} of {total} required audio clips ready ({embedded} saved in pack, {online} need internet, {deviceOnly} on this device only).', wordSoundsAudioCoverage))), /*#__PURE__*/React.createElement("div", {
    className: "space-y-1.5 pb-2 pt-1 text-xs"
  }, /*#__PURE__*/React.createElement("p", {
    className: "text-slate-600"
  }, label('readiness_limits', 'This checks prepared audio and syllable counts. Review the lesson content before sharing. Online app banks and device cache are not embedded in the student pack; this check cannot confirm them on another device.')), wordSoundsAudioCoverage.dependencies && wordSoundsAudioCoverage.dependencies.length > 0 && /*#__PURE__*/React.createElement("p", {
    className: "text-sm text-slate-700"
  }, label('readiness_dependencies', 'App or device audio to review: {labels}', {
    labels: wordSoundsAudioCoverage.dependencies.slice(0, 5).map(readableAudioLabel).join(', ')
  }), wordSoundsAudioCoverage.dependencies.length > 5 && label('preview_more', ', plus {count} more', {
    count: wordSoundsAudioCoverage.dependencies.length - 5
  })), wordSoundsAudioCoverage.omittedLabels && wordSoundsAudioCoverage.omittedLabels.length > 0 && /*#__PURE__*/React.createElement("p", {
    className: "text-sm text-amber-900"
  }, label('readiness_omitted', 'Prepared clips omitted from delivery: {labels}', {
    labels: wordSoundsAudioCoverage.omittedLabels.slice(0, 5).join(', ')
  }), wordSoundsAudioCoverage.omittedLabels.length > 5 && label('preview_more', ', plus {count} more', {
    count: wordSoundsAudioCoverage.omittedLabels.length - 5
  })), /*#__PURE__*/React.createElement("p", {
    className: "text-slate-600"
  }, label('readiness_recovery', 'For missing speech clips or older syllable boards, open Teacher: Review Words & Audio and choose Repair prepared lesson. Review any flagged items, then save the updated lesson before sharing.')))))));
}

  window.AlloModules = window.AlloModules || {};
  window.AlloModules.WordSoundsPreviewView = WordSoundsPreviewView;
  window.AlloModules.ViewWordSoundsPreviewModule = true;
})();
