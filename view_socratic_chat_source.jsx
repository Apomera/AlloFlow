/**
 * AlloFlow — Socratic Chat Module
 *
 * Draggable, expandable Socratic-tutor chat panel that lives in the
 * bottom-right of the student view. Includes mic dictation, auto-read TTS
 * toggle, auto-send-on-pause toggle, expand/collapse, and a scrolling
 * message history with markdown rendering.
 *
 * Extracted from AlloFlowANTI.txt lines 24201-24320 (May 2026).
 *
 * Required props (28):
 *   handleSetShowSocraticChatToFalse, handleSocraticSubmit,
 *   handleToggleIsSocraticExpanded, handleToggleSocraticAutoRead,
 *   handleToggleSocraticAutoSend, isSocraticDictating, isSocraticDragging,
 *   isSocraticExpanded, isSocraticThinking, isTeacherMode, recognitionRef,
 *   renderFormattedText, setIsSocraticDictating, setIsSocraticDragging,
 *   setSocraticInput, showSocraticChat, socraticAutoRead, socraticAutoSend,
 *   socraticChatRef, socraticDragOffset, socraticInput, socraticLivePos,
 *   socraticMessages, socraticPosition, socraticScrollRef,
 *   studentProjectSettings, t, warnLog
 *
 * Icons (from window globals): MessageCircleQuestion, Volume2, Mic,
 * Maximize2, Minimize2, X, RefreshCw, Send
 */
function _ensureSocraticChatA11yCss() {
  if (typeof document === 'undefined' || !document.head || typeof document.getElementById !== 'function' || typeof document.createElement !== 'function') return;
  if (document.getElementById('allo-socratic-chat-a11y-css')) return;
  const style = document.createElement('style');
  style.id = 'allo-socratic-chat-a11y-css';
  style.textContent = [
    '[data-socratic-chat="true"] :where(button, a, summary, input, select, textarea, label) { touch-action: manipulation; box-sizing: border-box; }',
    '[data-socratic-chat="true"] :where(button, a, summary, input, select, textarea, [tabindex]):focus-visible { outline: 3px solid #0f766e; outline-offset: 2px; }',
    ':is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-socratic-chat="true"] :where(button, a, summary, input, select, textarea, [tabindex]):focus-visible { outline: 3px solid #fbbf24 !important; outline-offset: 2px !important; }',
    '.theme-contrast [data-socratic-chat="true"] :focus-visible, [data-reading-theme="highContrast"] [data-socratic-chat="true"] :focus-visible { outline: 3px solid #ffff00 !important; outline-offset: 2px !important; }',
    '@media screen {',
    '  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) [data-socratic-chat="true"][data-socratic-chat="true"] { background-color: var(--allo-rt-surface-raised, #fffaf5) !important; border-color: var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-fg, #432714) !important; }',
    '  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) [data-socratic-chat="true"][data-socratic-chat="true"] :where(div, section, form, details, p)[class*="bg-"]:not([data-socratic-meter="true"] > div):not([data-socratic-role="user"]) { background-color: var(--allo-rt-surface-raised, #fffaf5) !important; background-image: none !important; border-color: var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-fg, #432714) !important; }',
    '  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) [data-socratic-chat="true"][data-socratic-chat="true"] :where([data-socratic-header="true"], [data-socratic-source-drawer], [data-socratic-teachback-panel], [data-socratic-scaffold-bar], span[class*="bg-"]:not([data-socratic-score-badge="true"])) { background-color: var(--allo-rt-surface-muted, #f6dcc9) !important; border-color: var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-fg, #432714) !important; }',
    '  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) [data-socratic-chat="true"][data-socratic-chat="true"] [data-socratic-meter="true"] { background-color: var(--allo-rt-surface-muted, #f6dcc9) !important; border: 1px solid var(--allo-rt-border, #a85b2f) !important; }',
    '  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) [data-socratic-chat="true"][data-socratic-chat="true"] [data-socratic-meter="true"] > div { background-color: var(--allo-rt-link, #1e4ed2) !important; }',
    '  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) [data-socratic-chat="true"][data-socratic-chat="true"] :where(h1, h2, h3, h4, p, span, strong, li, label, summary, div, svg) { color: var(--allo-rt-fg, #432714) !important; }',
    '  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) [data-socratic-chat="true"][data-socratic-chat="true"] div[data-socratic-role="user"][data-socratic-role="user"] { background-color: var(--allo-rt-link, #1e4ed2) !important; border: 1px solid var(--allo-rt-link, #1e4ed2) !important; color: #ffffff !important; }',
    '  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) [data-socratic-chat="true"][data-socratic-chat="true"] div[data-socratic-role="user"][data-socratic-role="user"] :where(div, p, span, strong, svg) { color: #ffffff !important; }',
    '  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) [data-socratic-chat="true"][data-socratic-chat="true"] span[data-socratic-score-badge="true"][data-socratic-score-badge="true"] { background-color: var(--allo-rt-link, #1e4ed2) !important; border: 1px solid var(--allo-rt-link, #1e4ed2) !important; color: #ffffff !important; }',
    '  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) [data-socratic-chat="true"][data-socratic-chat="true"] :where(button, input, select, textarea, summary) { background-color: var(--allo-rt-control, #fffaf5) !important; border: 1px solid var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-fg, #432714) !important; }',
    '  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) [data-socratic-chat="true"][data-socratic-chat="true"] :where(input, textarea)::placeholder { color: var(--allo-rt-muted, #5c3318) !important; opacity: 1 !important; }',
    '  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) [data-socratic-chat="true"][data-socratic-chat="true"] button:is([aria-pressed="true"], [data-socratic-source-toggle][aria-expanded="true"], [data-socratic-action="teach-back"][aria-expanded="true"], [type="submit"], [data-socratic-offline-save], [data-socratic-teachback-submit]):not(:disabled) { background-color: var(--allo-rt-link, #1e4ed2) !important; border-color: var(--allo-rt-link, #1e4ed2) !important; color: #ffffff !important; }',
    '  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) [data-socratic-chat="true"][data-socratic-chat="true"] button:is([aria-pressed="true"], [data-socratic-source-toggle][aria-expanded="true"], [data-socratic-action="teach-back"][aria-expanded="true"], [type="submit"], [data-socratic-offline-save], [data-socratic-teachback-submit]):not(:disabled) :where(span, svg) { color: #ffffff !important; }',
    '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-socratic-chat="true"][data-socratic-chat="true"] { color-scheme: dark; background-color: #0f172a !important; border-color: #2dd4bf !important; color: #f1f5f9 !important; }',
    '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-socratic-chat="true"][data-socratic-chat="true"] :where(div, section, form, details, p)[class*="bg-"]:not([data-socratic-meter="true"] > div):not([data-socratic-role="user"]):not([data-socratic-header="true"]):not([data-socratic-crisis-notice]) { background-color: #1e293b !important; background-image: none !important; border-color: #475569 !important; color: #f1f5f9 !important; }',
    '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-socratic-chat="true"][data-socratic-chat="true"] [role="log"] { background-color: #0f172a !important; }',
    '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-socratic-chat="true"][data-socratic-chat="true"] div[data-socratic-header="true"][data-socratic-header="true"] { background-color: #115e59 !important; border-bottom: 1px solid #2dd4bf !important; color: #ffffff !important; }',
    '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-socratic-chat="true"][data-socratic-chat="true"] div[data-socratic-header="true"][data-socratic-header="true"] :where(h3, svg) { color: #ffffff !important; }',
    '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-socratic-chat="true"][data-socratic-chat="true"] :where([data-socratic-source-drawer], [data-socratic-teachback-panel], [data-socratic-scaffold-bar], form, span[class*="bg-"]:not([data-socratic-score-badge="true"])) { background-color: #0f172a !important; border-color: #64748b !important; color: #f1f5f9 !important; }',
    '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-socratic-chat="true"][data-socratic-chat="true"] div[data-socratic-crisis-notice][data-socratic-crisis-notice] { background-color: #4c0519 !important; border-color: #fb7185 !important; color: #ffe4e6 !important; }',
    '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-socratic-chat="true"][data-socratic-chat="true"] [data-socratic-meter="true"] { background-color: #0f172a !important; border: 1px solid #475569 !important; }',
    '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-socratic-chat="true"][data-socratic-chat="true"] [data-socratic-meter="true"] > div { background-color: #2dd4bf !important; }',
    '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-socratic-chat="true"][data-socratic-chat="true"] :where(h1, h2, h3, h4, p, span, strong, li, label, summary, div) { color: #f1f5f9 !important; }',
    '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-socratic-chat="true"][data-socratic-chat="true"] :where(.text-teal-800, .text-teal-900, .text-teal-950) { color: #99f6e4 !important; }',
    '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-socratic-chat="true"][data-socratic-chat="true"] :where(.text-amber-900) { color: #fde68a !important; }',
    '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-socratic-chat="true"][data-socratic-chat="true"] :where(.text-rose-800, .text-rose-900) { color: #fecdd3 !important; }',
    '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-socratic-chat="true"][data-socratic-chat="true"] div[data-socratic-role="user"][data-socratic-role="user"] { background-color: #115e59 !important; border: 1px solid #2dd4bf !important; color: #ffffff !important; }',
    '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-socratic-chat="true"][data-socratic-chat="true"] div[data-socratic-role="user"][data-socratic-role="user"] :where(div, p, span, strong, svg) { color: #ffffff !important; }',
    '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-socratic-chat="true"][data-socratic-chat="true"] span[data-socratic-score-badge="true"][data-socratic-score-badge="true"] { background-color: #115e59 !important; border: 1px solid #5eead4 !important; color: #ffffff !important; }',
    '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-socratic-chat="true"][data-socratic-chat="true"] :where(button, input, select, textarea, summary) { background-color: #0f172a !important; border: 1px solid #64748b !important; color: #f8fafc !important; }',
    '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-socratic-chat="true"][data-socratic-chat="true"] [data-socratic-header="true"] button:not(:disabled) { background-color: #134e4a !important; border: 1px solid #5eead4 !important; color: #ffffff !important; }',
    '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-socratic-chat="true"][data-socratic-chat="true"] :where(input, textarea)::placeholder { color: #94a3b8 !important; opacity: 1 !important; }',
    '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-socratic-chat="true"][data-socratic-chat="true"] button:is([aria-pressed="true"], [data-socratic-source-toggle][aria-expanded="true"], [data-socratic-action="teach-back"][aria-expanded="true"], [type="submit"], [data-socratic-offline-save], [data-socratic-teachback-submit]):not(:disabled) { background-color: #115e59 !important; border-color: #5eead4 !important; color: #ffffff !important; }',
    '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-socratic-chat="true"][data-socratic-chat="true"] button:is([aria-pressed="true"], [data-socratic-source-toggle][aria-expanded="true"], [data-socratic-action="teach-back"][aria-expanded="true"], [type="submit"], [data-socratic-offline-save], [data-socratic-teachback-submit]):not(:disabled) :where(span, svg) { color: #ffffff !important; }',
    '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-socratic-chat="true"][data-socratic-chat="true"] button:disabled { background-color: #0f172a !important; border: 1px dashed #475569 !important; color: #94a3b8 !important; opacity: 1 !important; }',
    '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-socratic-chat="true"][data-socratic-chat="true"] button:disabled :where(span, svg) { color: #94a3b8 !important; }',
    '  :is(.theme-contrast, [data-reading-theme="highContrast"]) [data-socratic-chat="true"][data-socratic-chat="true"] { color-scheme: dark; background-color: #000000 !important; border: 2px solid #ffff00 !important; color: #ffff00 !important; }',
    '  :is(.theme-contrast, [data-reading-theme="highContrast"]) [data-socratic-chat="true"][data-socratic-chat="true"] :where(div, section, form, details, p, span)[class*="bg-"]:not([data-socratic-meter="true"] > div):not([data-socratic-role="user"]):not([data-socratic-score-badge="true"]) { background-color: #000000 !important; background-image: none !important; border-color: #ffff00 !important; color: #ffff00 !important; }',
    '  :is(.theme-contrast, [data-reading-theme="highContrast"]) [data-socratic-chat="true"][data-socratic-chat="true"] div[data-socratic-header="true"][data-socratic-header="true"] { background-color: #000000 !important; border-bottom: 2px solid #ffff00 !important; color: #ffff00 !important; }',
    '  :is(.theme-contrast, [data-reading-theme="highContrast"]) [data-socratic-chat="true"][data-socratic-chat="true"] [data-socratic-meter="true"] { background-color: #000000 !important; border: 1px solid #ffff00 !important; }',
    '  :is(.theme-contrast, [data-reading-theme="highContrast"]) [data-socratic-chat="true"][data-socratic-chat="true"] [data-socratic-meter="true"] > div { background-color: #ffff00 !important; }',
    '  :is(.theme-contrast, [data-reading-theme="highContrast"]) [data-socratic-chat="true"][data-socratic-chat="true"] :where(h1, h2, h3, h4, p, span, strong, li, label, summary, div, svg) { color: #ffff00 !important; }',
    '  :is(.theme-contrast, [data-reading-theme="highContrast"]) [data-socratic-chat="true"][data-socratic-chat="true"] div[data-socratic-role="user"][data-socratic-role="user"] { background-color: #ffff00 !important; border: 2px solid #ffff00 !important; color: #000000 !important; }',
    '  :is(.theme-contrast, [data-reading-theme="highContrast"]) [data-socratic-chat="true"][data-socratic-chat="true"] div[data-socratic-role="user"][data-socratic-role="user"] :where(div, p, span, strong, svg) { color: #000000 !important; }',
    '  :is(.theme-contrast, [data-reading-theme="highContrast"]) [data-socratic-chat="true"][data-socratic-chat="true"] span[data-socratic-score-badge="true"][data-socratic-score-badge="true"] { background-color: #ffff00 !important; border: 2px solid #ffff00 !important; color: #000000 !important; }',
    '  :is(.theme-contrast, [data-reading-theme="highContrast"]) [data-socratic-chat="true"][data-socratic-chat="true"] :where(button, input, select, textarea, summary) { background-color: #000000 !important; border: 2px solid #ffff00 !important; color: #ffff00 !important; }',
    '  :is(.theme-contrast, [data-reading-theme="highContrast"]) [data-socratic-chat="true"][data-socratic-chat="true"] :where(input, textarea)::placeholder { color: #cbd5e1 !important; opacity: 1 !important; }',
    '  :is(.theme-contrast, [data-reading-theme="highContrast"]) [data-socratic-chat="true"][data-socratic-chat="true"] button:is([aria-pressed="true"], [data-socratic-source-toggle][aria-expanded="true"], [data-socratic-action="teach-back"][aria-expanded="true"], [type="submit"], [data-socratic-offline-save], [data-socratic-teachback-submit]):not(:disabled) { background-color: #ffff00 !important; border: 2px solid #ffff00 !important; color: #000000 !important; }',
    '  :is(.theme-contrast, [data-reading-theme="highContrast"]) [data-socratic-chat="true"][data-socratic-chat="true"] button:is([aria-pressed="true"], [data-socratic-source-toggle][aria-expanded="true"], [data-socratic-action="teach-back"][aria-expanded="true"], [type="submit"], [data-socratic-offline-save], [data-socratic-teachback-submit]):not(:disabled) :where(span, svg) { color: #000000 !important; }',
    '  :is(.theme-contrast, [data-reading-theme="highContrast"]) [data-socratic-chat="true"][data-socratic-chat="true"] button:disabled { background-color: #000000 !important; border: 2px dashed #94a3b8 !important; color: #cbd5e1 !important; opacity: 1 !important; }',
    '  :is(.theme-contrast, [data-reading-theme="highContrast"]) [data-socratic-chat="true"][data-socratic-chat="true"] button:disabled :where(span, svg) { color: #cbd5e1 !important; }',
    '}',
    '@media (forced-colors: active) { [data-socratic-chat="true"] { border: 1px solid CanvasText !important; } [data-socratic-chat="true"] :focus-visible { outline: 2px solid Highlight !important; outline-offset: 2px !important; } }',
    '@media (prefers-reduced-motion: reduce) { [data-socratic-chat="true"], [data-socratic-chat="true"] * { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; transition-duration: 0.01ms !important; scroll-behavior: auto !important; } }',
    '@media print { [data-socratic-chat="true"] { display: none !important; } }'
  ].join('\n');
  document.head.appendChild(style);
}
_ensureSocraticChatA11yCss();

function SocraticChat({
  alloBotRef = null,
  chatStyles = {},
  dokLevel = '',
  handleSaveOfflineSocraticTakeaway = null,
  handleSetShowSocraticChatToFalse,
  handleSocraticSubmit,
  handleSocraticTeachBackCheck = null,
  handleToggleIsSocraticExpanded,
  handleToggleSocraticAutoRead,
  handleToggleSocraticAutoSend,
  isSocraticDictating,
  isSocraticDragging,
  isSocraticExpanded,
  isSocraticThinking,
  onRoomTranscriptEvent = null,
  onSafetyFlag = null,
  recognitionRef,
  renderFormattedText,
  roomAiPaused = false,
  roomMonitorActive = false,
  setIsSocraticDictating,
  setIsSocraticDragging,
  setSocraticInput,
  socraticAutoRead,
  socraticAutoSend,
  socraticChatRef,
  socraticDragOffset,
  socraticInput,
  socraticLivePos,
  socraticMessages,
  socraticPosition,
  socraticScrollRef,
  socraticSourceText = '',
  socraticTopic = '',
  studentNickname = '',
  t,
  targetStandards = [],
  warnLog,
}) {
  const noop = () => null;
  const _w = typeof window !== 'undefined' ? window : {};
  const MessageCircleQuestion = _w.MessageCircleQuestion || noop;
  const Volume2 = _w.Volume2 || noop;
  const Mic = _w.Mic || noop;
  const Maximize2 = _w.Maximize2 || noop;
  const Minimize2 = _w.Minimize2 || noop;
  const X = _w.X || noop;
  const RefreshCw = _w.RefreshCw || noop;
  const Send = _w.Send || noop;
  const _socraticFallbacks = {
    'socratic.title': 'Socratic Tutor',
    'socratic.auto_read': 'Auto-read replies aloud',
    'socratic.auto_send': 'Auto-send voice input',
    'socratic.expand_tooltip': 'Expand chat',
    'socratic.collapse_tooltip': 'Collapse chat',
    'socratic.drag_hint': 'Drag to move chat',
    'socratic.placeholder': 'Ask a question or explain your thinking...',
    'socratic.listening': 'Listening...',
    'common.close': 'Close',
    'common.enter_socratic_input': 'Enter message for Socratic Tutor',
    'common.socratic_submit': 'Send message',
  };
  const _rawT = t;
  t = (k, ...rest) => {
    const v = typeof _rawT === 'function' ? _rawT(k, ...rest) : '';
    return (typeof v === 'string' && v.trim()) ? v : (_socraticFallbacks[k] || k);
  };
  const previousFocusRef = React.useRef(typeof document !== 'undefined' ? document.activeElement : null);
  const socraticInputRef = React.useRef(null);
  const isComposingRef = React.useRef(false);
  const spokeViaSynthRef = React.useRef(false);
  const [crisisNotice, setCrisisNotice] = React.useState('');
  const [chatCopied, setChatCopied] = React.useState(false);
  const copyTimerRef = React.useRef(null);
  React.useEffect(() => () => { if (copyTimerRef.current) clearTimeout(copyTimerRef.current); }, []);
  const handleCopySocraticChat = () => {
    const list = Array.isArray(socraticMessages) ? socraticMessages : [];
    if (!list.length) return;
    const text = list.map((m) => {
      const role = m && m.role === 'user' ? (studentNickname || socraticLabel('socratic.role_student', 'Student')) : socraticLabel('socratic.role_tutor', 'Tutor');
      const body = String((m && (m.text || m.content)) || '').trim();
      return body ? `${role}: ${body}` : '';
    }).filter(Boolean).join('\n\n');
    if (!text) return;
    const markCopied = () => {
      setChatCopied(true);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setChatCopied(false), 2000);
    };
    try {
      if (typeof window !== 'undefined' && typeof window.alloCopyText === 'function') {
        Promise.resolve(window.alloCopyText(text)).then((ok) => { if (ok !== false) markCopied(); }, () => {});
        return;
      }
      if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        navigator.clipboard.writeText(text).then(markCopied, () => {});
        return;
      }
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try { if (document.execCommand('copy')) markCopied(); } finally { ta.remove(); }
    } catch (_) {}
  };
  const isDictatingRef = React.useRef(!!isSocraticDictating);
  isDictatingRef.current = !!isSocraticDictating;
  const bionicOn = (typeof window !== 'undefined' && typeof window.__alloUseBionic === 'function') ? window.__alloUseBionic() : false;
  const bt = s => (bionicOn && typeof s === 'string' && typeof window !== 'undefined' && typeof window.__alloBionicReact === 'function') ? window.__alloBionicReact(s) : s;
  React.useEffect(() => {
    _ensureSocraticChatA11yCss();
    return () => {
    if (spokeViaSynthRef.current && typeof window !== 'undefined' && window.speechSynthesis && typeof window.speechSynthesis.cancel === 'function') {
      try { window.speechSynthesis.cancel(); } catch (_) {}
      spokeViaSynthRef.current = false;
    }
    if (isDictatingRef.current) {
      try { if (typeof setIsSocraticDictating === 'function') setIsSocraticDictating(false); } catch (_) {}
      try { if (recognitionRef && recognitionRef.current && typeof recognitionRef.current.stop === 'function') recognitionRef.current.stop(); } catch (_) {}
    }
    const prev = previousFocusRef.current;
    if (prev && prev.isConnected && typeof prev.focus === 'function') {
      try { prev.focus(); } catch (_) {}
    } else if (typeof document !== 'undefined') {
      try { document.querySelector('[data-help-key="socratic_toggle"]')?.focus(); } catch (_) {}
    }
    };
  }, []);

  // Theme-aware classes: fall back to the original teal-on-white styling when
  // chatStyles is empty (e.g., before the host wires it through), so the
  // component still renders in any state. When chatStyles is provided, the
  // container / body / bubbles / input area follow the active theme +
  // colorOverlay. Teal accent on header buttons, send button, and user
  // bubble is preserved for Socratic's brand identity in light mode; for
  // dark / contrast themes we hand off to chatStyles since the teal would
  // be illegible against those backgrounds.
  const _container = chatStyles.container || 'bg-white border-2 border-teal-500 shadow-2xl';
  const _header = chatStyles.header || 'bg-teal-800 text-white';
  const _body = chatStyles.body || 'bg-slate-50';
  const _modelBubble = chatStyles.modelBubble || 'bg-white text-slate-700 border border-slate-400';
  const _userBubble = chatStyles.userBubble || 'bg-teal-700 text-white';
  const _inputArea = chatStyles.inputArea || 'bg-white border-t border-slate-100';
  const _input = chatStyles.input || 'bg-white border-slate-400 text-slate-800 focus:ring-teal-200 focus:border-teal-400';
  const _thinkingBubble = chatStyles.modelBubble || 'bg-white border border-slate-400 text-slate-600';
  const _button = chatStyles.button || 'bg-teal-700 text-white hover:bg-teal-800';
  const _secondaryButton = chatStyles.secondaryButton || 'hover:bg-teal-700 text-teal-100 hover:text-white';
  const _inputMicButton = chatStyles.secondaryButton || 'text-teal-800 bg-slate-100 hover:bg-teal-100';
  const titleId = 'socratic-chat-title';
  const descId = 'socratic-chat-desc';
  const logId = 'socratic-chat-log';
  const socraticLabel = (key, fallback, vars) => {
    try {
      const translated = typeof t === 'function' ? t(key, vars) : '';
      if (typeof translated === 'string' && translated && translated !== key) return translated;
    } catch (_) {}
    let out = fallback;
    if (vars && typeof vars === 'object') {
      Object.keys(vars).forEach((k) => {
        out = out.split('{' + k + '}').join(String(vars[k] == null ? '' : vars[k]));
      });
    }
    return out;
  };
  const readSocraticAiAvailable = () => {
    try {
      if (typeof window === 'undefined') return false;
      if (window.__alloOfflineOnly === true || window.__alloStudentAiDisabled === true || window.__alloAiSecretsLocked === true || window._alloQrBlocked === true || window.hideStudentAiFeatures === true) return false;
      const qm = window.__alloQrStudentMode;
      if (qm === true || (qm && typeof qm === 'object' && (qm.active === true || qm.aiDisabled === true || qm.aiPolicy === 'off' || qm.allowAi === false || qm.aiEnabled === false))) return false;
      const mp = window.ALLOFLOW_MANAGED_AI_POLICY;
      if (mp && typeof mp === 'object' && (mp.enabled === false || mp.disabled === true || mp.allowAi === false || mp.aiEnabled === false || mp.mode === 'disabled' || mp.mode === 'off' || (Array.isArray(mp.connections) && mp.connections.length === 0))) return false;
      const sp = window.StudentPolicy || (window.AlloModules && window.AlloModules.StudentPolicy);
      if (sp && typeof sp === 'object' && (sp.disabled === true || sp.aiDisabled === true || sp.allowAi === false || sp.aiEnabled === false || (typeof sp.isAiHidden === 'function' && sp.isAiHidden()) || (typeof sp.isAiAllowed === 'function' && !sp.isAiAllowed('text')))) return false;
      if (typeof window.callGemini === 'function' && window.callGemini._alloQrBlocked === true) return false;
      if (typeof window.__alloAiUsable === 'function') return !!window.__alloAiUsable('text', window.callGemini);
      return true;
    } catch (_) { return false; }
  };
  const [socraticAiAvailable, setSocraticAiAvailable] = React.useState(readSocraticAiAvailable);
  const effectiveSocraticAiAvailable = socraticAiAvailable && !roomAiPaused;
  const emitRoomEvent = React.useCallback((kind, previewText, extra = {}) => {
    if (!roomMonitorActive || typeof onRoomTranscriptEvent !== 'function') return;
    const studentCode = String(studentNickname || 'Student').trim().slice(0, 40) || 'Student';
    const preview = String(previewText || '').replace(/\s+/g, ' ').trim().slice(0, kind === 'safety-flag' ? 120 : 180);
    if (!preview) return;
    try {
      onRoomTranscriptEvent({
        id: 'air-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7),
        kind,
        studentCode,
        preview,
        timestamp: Date.now(),
        ...extra,
      });
    } catch (_) {}
  }, [roomMonitorActive, onRoomTranscriptEvent, studentNickname]);
  React.useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const syncAi = () => setSocraticAiAvailable(readSocraticAiAvailable());
    syncAi();
    window.addEventListener('alloflow:ai-config-changed', syncAi);
    window.addEventListener('alloflow:student-ai-config-changed', syncAi);
    window.addEventListener('alloflow:ai-key-lock-changed', syncAi);
    return () => {
      window.removeEventListener('alloflow:ai-config-changed', syncAi);
      window.removeEventListener('alloflow:student-ai-config-changed', syncAi);
      window.removeEventListener('alloflow:ai-key-lock-changed', syncAi);
    };
  }, []);
  const canDictate = Boolean(recognitionRef && recognitionRef.current);
  const [viewportSize, setViewportSize] = React.useState(() => ({
    w: typeof window !== 'undefined' && window.innerWidth ? window.innerWidth : 1024,
    h: typeof window !== 'undefined' && window.innerHeight ? window.innerHeight : 768,
  }));
  const hasCustomPos = Boolean(socraticPosition && socraticPosition.x !== null && socraticPosition.y !== null);
  React.useEffect(() => {
    if (!hasCustomPos || typeof window === 'undefined') return undefined;
    const onResize = () => setViewportSize({ w: window.innerWidth || 1024, h: window.innerHeight || 768 });
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [hasCustomPos]);
  const viewportW = viewportSize.w;
  const viewportH = viewportSize.h;
  const panelW = Math.min(Math.max(200, viewportW - 16), isSocraticExpanded ? 768 : 320);
  const panelH = Math.min(Math.max(220, viewportH - 16), isSocraticExpanded ? 704 : 448);
  const clampedX = hasCustomPos ? Math.min(Math.max(8, viewportW - panelW - 8), Math.max(8, Number(socraticPosition.x) || 8)) : null;
  const clampedY = hasCustomPos ? Math.min(Math.max(8, viewportH - panelH - 8), Math.max(8, Number(socraticPosition.y) || 8)) : null;
  const defaultRight = viewportW < 440 ? '0.5rem' : '6rem';
  const defaultBottom = viewportH < 520 ? '0.5rem' : '6rem';
  const _isSocraticGlobalMuted = () => {
    if (typeof window === 'undefined') return false;
    try {
      if (window.__alloMuted === true || window._alloGlobalMute === true || window._alloGlobalMuted === true) return true;
      if (typeof window.__alloIsGlobalMuted === 'function' && window.__alloIsGlobalMuted()) return true;
    } catch (_) {}
    return false;
  };
  const _speakSocraticMessage = (text) => {
    if (_isSocraticGlobalMuted()) return;
    const cleanText = String(text || '')
      .replace(/\[([^\]\n]+)\]\([^)]+\)/g, '$1')
      .replace(/[*_`~#>]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    if (!cleanText) return;
    if (alloBotRef && alloBotRef.current && typeof alloBotRef.current.speak === 'function') {
      alloBotRef.current.speak(cleanText);
      return;
    }
    try {
      if (typeof window !== 'undefined' && window.speechSynthesis && typeof window.SpeechSynthesisUtterance === 'function') {
        window.speechSynthesis.cancel();
        spokeViaSynthRef.current = true;
        const utter = new window.SpeechSynthesisUtterance(cleanText);
        utter.onend = () => { spokeViaSynthRef.current = false; };
        utter.onerror = () => { spokeViaSynthRef.current = false; };
        (function(_u){try{if(typeof window!=="undefined"){if((typeof window.__alloIsGlobalMuted==="function"&&window.__alloIsGlobalMuted())||window._alloGlobalMute===true||window._alloGlobalMuted===true||window.__alloFlowMuted===true||window.__alloSoundMuted===true||(typeof window.__alloIsTtsOff==="function"&&window.__alloIsTtsOff())||(typeof window.__alloIsTtsDisabled==="function"&&window.__alloIsTtsDisabled())){try{if(_u&&typeof _u.onend==="function")_u.onend();}catch(_){}return;}try{var _rc=window.localStorage&&window.localStorage.getItem("alloflow_ai_config");if(_rc){var _pc=JSON.parse(_rc,function(k,v){return(k==="__proto__"||k==="constructor"||k==="prototype")?undefined:v;});if(_pc&&_pc.ttsProvider==="off"){try{if(_u&&typeof _u.onend==="function")_u.onend();}catch(_){}return;}}}catch(_){}if(_u){if(!_u.lang||!/^[a-z]{2,3}(?:-[a-z0-9]{2,8})*$/i.test(String(_u.lang))){var _dl=(typeof document!=="undefined"&&document.documentElement&&document.documentElement.lang)||"en";_u.lang=/^[a-z]{2,3}(?:-[a-z0-9]{2,8})*$/i.test(_dl)?_dl:"en";}if(typeof window.__alloVoiceVolume==="number"&&isFinite(window.__alloVoiceVolume))_u.volume=Math.max(0,Math.min(1,window.__alloVoiceVolume));if(typeof window.__alloPlaybackRate==="number"&&isFinite(window.__alloPlaybackRate)&&window.__alloPlaybackRate>0)_u.rate=Math.max(0.5,Math.min(2,window.__alloPlaybackRate));}}}catch(_){}window.speechSynthesis.speak(_u);})(utter);
      }
    } catch (err) {
      spokeViaSynthRef.current = false;
      if (typeof warnLog === 'function') warnLog('Socratic TTS replay failed:', err && err.message ? err.message : err);
    }
  };
  const startSocraticDrag = (clientX, clientY, targetEl, currentTargetEl) => {
    if (targetEl && targetEl.closest && targetEl.closest('button')) return false;
    const parentEl = currentTargetEl && currentTargetEl.parentElement;
    if (!parentEl || typeof parentEl.getBoundingClientRect !== 'function') return false;
    if (typeof setIsSocraticDragging === 'function') setIsSocraticDragging(true);
    const rect = parentEl.getBoundingClientRect();
    if (socraticDragOffset) socraticDragOffset.current = { x: clientX - rect.left, y: clientY - rect.top };
    if (socraticLivePos) socraticLivePos.current = { x: rect.left, y: rect.top };
    return true;
  };
  const handleSubmitForm = (e) => {
    if (e?.nativeEvent?.isComposing || isComposingRef.current) { e.preventDefault(); return; }
    e.preventDefault();
    const trimmed = String(socraticInput || '').trim();
    if (!effectiveSocraticAiAvailable || !trimmed || isSocraticThinking) return;
    let clean = String(trimmed || '');
    try { clean = clean.normalize('NFKC'); } catch (_) {}
    clean = clean.replace(/[\u00AD\u034F\u061C\u180E\u200B-\u200F\u202A-\u202E\u2060-\u206F\uFEFF]/g, '').trim();
    let crisisHit = null;
    try {
      const selHub = typeof window !== 'undefined' ? window.SelHub : null;
      if (selHub && typeof selHub.safeRehearseCheck === 'function') {
        const sr = selHub.safeRehearseCheck(clean, { toolId: 'socratic_chat', onSafetyFlag });
        if (sr && (sr.action === 'block' || sr.action === 'crisis' || sr.safe === false || sr.tier >= 3 || sr.blocked === true)) crisisHit = sr;
      }
      if (!crisisHit && selHub && typeof selHub.scanForCrisis === 'function') {
        const sc = selHub.scanForCrisis(clean);
        if (sc && (sc.tier >= 3 || sc.crisis === true || sc.flagged === true)) crisisHit = sc;
      }
      if (!crisisHit && typeof window !== 'undefined') {
        const safetyChecker = (window.__alloShared && window.__alloShared.SafetyContentChecker) || window.SafetyContentChecker || (window.AlloModules && window.AlloModules.SafetyChecker) || null;
        if (safetyChecker && typeof safetyChecker.check === 'function') {
          const checkRes = safetyChecker.check(clean);
          crisisHit = Array.isArray(checkRes)
            ? checkRes.find(f => f && (f.severity === 'critical' || f.category === 'self_harm' || f.category === 'abuse_disclosure' || f.category === 'harm_to_others'))
            : (checkRes && (checkRes.action === 'block' || checkRes.tier >= 3 || checkRes.blocked === true || checkRes.severity === 'critical' || checkRes.crisis === true) ? checkRes : null);
        }
      }
    } catch (_) {}
    if (!crisisHit) {
      if (/\b(?:kill\s+my\s*self|suicid\w*|end\s+my\s+life|want\s+to\s+die|wanna\s+die|don['’]?t\s+want\s+to\s+live|better\s+off\s+dead|hurt\s+my\s*self|harm(?:ing)?\s+my\s*self|self[-\s]?harm|cut(?:ting)?\s+my\s*self|overdos\w*|hang\s+my\s*self|shoot\s+my\s*self|jump\s+off\s+a\s+bridge)\b/i.test(clean)) crisisHit = { category: 'self_harm', severity: 'critical' };
      else if (/\b(?:(?:my\s+(?:dad|mom|father|mother|stepdad|stepmom|uncle|aunt|brother|sister|parent|coach|teacher|babysitter|neighbor)\s+(?:hits?|beats?|hurts?|abuses?|touches?|molests?)\s+me)|(?:being\s+(?:abused|beaten|molested|hurt)\s+at\s+home)|(?:not\s+safe\s+at\s+home)|(?:hits?\s+me\s+(?:at\s+home|every\s+day|all\s+the\s+time))|(?:touched\s+me\s+(?:inappropriately|badly|where))|(?:afraid\s+to\s+go\s+home)|(?:sexually\s+abused?))\b/i.test(clean)) crisisHit = { category: 'abuse_disclosure', severity: 'critical' };
      else if (/\b(?:shoot\s+up\s+(?:the\s+|my\s+)?school|bring\s+a\s+(?:gun|knife|weapon)\s+to\s+school|bomb\s+(?:the\s+|my\s+)?school|kill\s+(?:my\s+)?(?:classmates|teacher|everyone|them)|hurt\s+(?:my\s+)?(?:classmates|teacher|everyone)|stab\s+(?:someone|my\s+classmate|him|her|them))\b/i.test(clean)) crisisHit = { category: 'harm_to_others', severity: 'critical' };
    }
    if (crisisHit) {
      setCrisisNotice(socraticLabel('socratic.crisis_support', 'It sounds like you may be going through a hard time. Please talk with a trusted adult, school counselor, or call/text 988 (Suicide & Crisis Lifeline), text HOME to 741741 (Crisis Text Line), or call 911 in an emergency.'));
      if (typeof onSafetyFlag === 'function') { try { onSafetyFlag({ tool: 'socratic_chat', source: 'socratic_chat', category: crisisHit.category || 'self_harm', severity: 'critical', context: clean.slice(0, 120), timestamp: Date.now() }); } catch (_) {} }
      emitRoomEvent('safety-flag', clean, { category: crisisHit.category || 'self_harm', severity: 'critical' });
      try { if (typeof window !== 'undefined' && window.SelHub && typeof window.SelHub.showCrisisModal === 'function') window.SelHub.showCrisisModal({ toolName: 'Socratic Chat', contentSnippet: clean.slice(0, 200) }); } catch (_) {}
      return;
    }
    if (crisisNotice) setCrisisNotice('');
    emitRoomEvent('student-turn', clean);
    if (typeof handleSocraticSubmit === 'function') handleSocraticSubmit();
  };
  React.useEffect(() => {
    if (!socraticAiAvailable && socraticChatRef && socraticChatRef.current && typeof socraticChatRef.current.focus === 'function') {
      try { socraticChatRef.current.focus(); } catch (_) {}
    }
  }, [socraticAiAvailable]);
  const safeMessages = Array.isArray(socraticMessages) ? socraticMessages.filter(m => m && typeof m === 'object') : [];
  const lastEmittedTutorIdxRef = React.useRef(safeMessages.length);
  React.useEffect(() => {
    if (!roomMonitorActive || typeof onRoomTranscriptEvent !== 'function') {
      lastEmittedTutorIdxRef.current = safeMessages.length;
      return;
    }
    if (safeMessages.length > lastEmittedTutorIdxRef.current) {
      for (let i = lastEmittedTutorIdxRef.current; i < safeMessages.length; i += 1) {
        const msg = safeMessages[i];
        if (msg && msg.role === 'model' && !msg.isWelcome && msg.text) {
          emitRoomEvent('tutor-turn', msg.text);
        }
      }
    }
    lastEmittedTutorIdxRef.current = safeMessages.length;
  }, [safeMessages.length, roomMonitorActive, onRoomTranscriptEvent, emitRoomEvent]);
  const hasConversationTurns = safeMessages.some(m => !m.isWelcome);
  const rigorApi = typeof window !== 'undefined' && window.AlloModules ? window.AlloModules.SocraticRigor : null;
  const indexedSource = React.useMemo(() => {
    const raw = String(socraticSourceText || '').trim();
    if (!raw) return { paragraphs: [], numberedText: '' };
    if (rigorApi && typeof rigorApi.indexSourceParagraphs === 'function') return rigorApi.indexSourceParagraphs(raw);
    return {
      paragraphs: raw.split(/\n{2,}/).map((txt, idx) => ({ index: idx + 1, tag: '¶' + (idx + 1), text: txt.trim() })).filter(p => p.text).slice(0, 12),
      numberedText: ''
    };
  }, [socraticSourceText, rigorApi]);
  const [showSourceDrawer, setShowSourceDrawer] = React.useState(false);
  const [hintStepState, setHintStepState] = React.useState(1);
  const [showTeachBack, setShowTeachBack] = React.useState(false);
  const [teachBackDraft, setTeachBackDraft] = React.useState('');
  const [teachBackBusy, setTeachBackBusy] = React.useState(false);
  const [teachBackResult, setTeachBackResult] = React.useState(null);
  const [teachBackError, setTeachBackError] = React.useState('');
  const [teachBackRevMeta, setTeachBackRevMeta] = React.useState(null);
  const [offlineNoteDraft, setOfflineNoteDraft] = React.useState('');
  const [offlineNoteStatus, setOfflineNoteStatus] = React.useState('');

  const _downloadStudySheet = (opts) => {
    if (!rigorApi || typeof rigorApi.buildSocraticStudySheetHtml !== 'function') return;
    let activeReadingTheme = 'default';
    try {
      const rootEl = typeof document !== 'undefined' ? document.documentElement : null;
      const bodyEl = typeof document !== 'undefined' ? document.body : null;
      const rt = (typeof window !== 'undefined' && window.__alloActiveReadingTheme && window.__alloActiveReadingTheme()) || (rootEl && rootEl.getAttribute ? rootEl.getAttribute('data-reading-theme') : '');
      if (rt && rt !== 'default') activeReadingTheme = rt;
      else if ((rootEl && rootEl.classList.contains('theme-contrast')) || (bodyEl && bodyEl.classList.contains('theme-contrast'))) activeReadingTheme = 'highContrast';
      else if ((rootEl && (rootEl.classList.contains('theme-dark') || rootEl.classList.contains('dark'))) || (bodyEl && (bodyEl.classList.contains('theme-dark') || bodyEl.classList.contains('dark')))) activeReadingTheme = 'dark';
    } catch (_) {}
    const html = rigorApi.buildSocraticStudySheetHtml({
      studentName: studentNickname || 'Student',
      topic: opts.topic || socraticTopic || 'Lesson Study Check-In',
      kind: opts.kind || 'teach-back',
      explanation: opts.explanation || '',
      score: opts.score,
      proficiencyBand: opts.proficiencyBand,
      criteria: opts.criteria,
      evidenceCheck: opts.evidenceCheck,
      feedback: opts.feedback,
      nextStep: opts.nextStep,
      revisionCount: opts.revisionCount,
      revisionDelta: opts.revisionDelta,
      targetStandards,
      dokLevel,
      readingTheme: activeReadingTheme
    });
    const slug = String(opts.topic || socraticTopic || 'study-sheet').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'study-sheet';
    const filename = `socratic-study-sheet-${slug}.html`;
    try {
      const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
      if (typeof window !== 'undefined' && typeof window.safeDownloadBlob === 'function') {
        window.safeDownloadBlob(blob, filename);
        return;
      }
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => { try { URL.revokeObjectURL(url); } catch (_) {} }, 1000);
    } catch (_) {}
  };

  const handleRequestHintStep = () => {
    if (!effectiveSocraticAiAvailable || isSocraticThinking || typeof handleSocraticSubmit !== 'function') return;
    const nextStep = Math.min(4, hintStepState + 1);
    setHintStepState(nextStep);
    const promptText = socraticLabel('socratic.hint_step_prompt', 'Can you give me a smaller Step {step} hint?', { step: nextStep });
    emitRoomEvent('student-turn', promptText);
    handleSocraticSubmit({
      text: promptText,
      hintStep: nextStep
    });
  };

  const handleRequestSourceClue = () => {
    if (!effectiveSocraticAiAvailable || isSocraticThinking || typeof handleSocraticSubmit !== 'function') return;
    const clueStep = Math.max(2, hintStepState);
    setHintStepState(clueStep);
    const promptText = socraticLabel('socratic.source_clue_prompt', 'Which part of the lesson passage gives a clue for this?');
    emitRoomEvent('student-turn', promptText);
    handleSocraticSubmit({
      text: promptText,
      hintStep: clueStep,
      clueFocus: true
    });
  };

  const handleRunTeachBackCheck = async () => {
    if (teachBackBusy || !effectiveSocraticAiAvailable || typeof handleSocraticTeachBackCheck !== 'function') return;
    const clean = String(teachBackDraft || '').trim();
    if (clean.length < 6) {
      setTeachBackError('Write at least one sentence in your own words before checking.');
      return;
    }
    setTeachBackBusy(true);
    setTeachBackError('');
    try {
      const res = await handleSocraticTeachBackCheck(clean, teachBackRevMeta || {});
      if (res && res.error) {
        setTeachBackError(res.error);
      } else if (res) {
        setTeachBackResult(res);
        setTeachBackRevMeta(null);
      }
    } catch (_) {
      setTeachBackError('Could not complete the mastery check right now. Your draft is still here.');
    } finally {
      setTeachBackBusy(false);
    }
  };

  const handleSaveOfflineNote = () => {
    const clean = String(offlineNoteDraft || '').trim();
    if (clean.length < 4) {
      setOfflineNoteStatus('Write a brief takeaway before saving.');
      return;
    }
    if (typeof handleSaveOfflineSocraticTakeaway === 'function') {
      const res = handleSaveOfflineSocraticTakeaway(clean);
      if (res && res.error) setOfflineNoteStatus(res.error);
      else setOfflineNoteStatus('Saved to your work! You can also download a printable study sheet below.');
    } else {
      setOfflineNoteStatus('Ready — download your printable study sheet below.');
    }
  };

  const offlinePrompts = React.useMemo(() => {
    if (rigorApi && typeof rigorApi.buildOfflineStudyPrompts === 'function') {
      return rigorApi.buildOfflineStudyPrompts(indexedSource.paragraphs, socraticTopic);
    }
    return [
      'Explain the main idea of this lesson in 1–2 sentences using your own words.',
      'Which specific detail or example from the reading supports that idea?',
      'Write one question you still want to ask your teacher or classmate.'
    ];
  }, [rigorApi, indexedSource.paragraphs, socraticTopic]);

  return (
    <div
      ref={socraticChatRef}
      data-socratic-chat="true"
      tabIndex={-1}
      className={`fixed z-[210] ${_container} rounded-2xl flex flex-col overflow-hidden animate-in motion-reduce:animate-none slide-in-from-bottom-10 fade-in duration-300 ${isSocraticExpanded ? 'w-[48rem] h-[44rem]' : 'w-80 h-[28rem]'} max-w-[calc(100vw-1rem)] max-h-[calc(100dvh-1rem)]`}
      role="dialog"
      aria-modal="false"
      aria-labelledby={titleId}
      aria-describedby={descId}
      onKeyDown={(e) => {
        if (e.key === 'Escape' && !e.defaultPrevented && !e.ctrlKey && !e.metaKey && !e.altKey && !(e.isComposing || e.nativeEvent?.isComposing || e.keyCode === 229 || isComposingRef.current) && typeof handleSetShowSocraticChatToFalse === 'function') {
          if (typeof document !== 'undefined' && document.querySelector('[data-allo-reading-settings]')) return;
          try { if (e.target && typeof e.target.matches === 'function' && e.target.matches('select:open')) return; } catch (_) {}
          e.stopPropagation();
          handleSetShowSocraticChatToFalse();
        }
      }}
      style={{
        right: clampedX !== null ? 'auto' : defaultRight,
        bottom: clampedY !== null ? 'auto' : defaultBottom,
        left: clampedX !== null ? `${clampedX}px` : 'auto',
        top: clampedY !== null ? `${clampedY}px` : 'auto',
        cursor: isSocraticDragging ? 'grabbing' : 'auto',
        willChange: isSocraticDragging ? 'left, top' : 'auto',
      }}
    >
      <p id={descId} className="sr-only">{t('socratic.placeholder')}</p>
      <div
        data-socratic-header="true"
        className={`p-3 flex justify-between items-center shrink-0 cursor-grab active:cursor-grabbing select-none touch-none ${_header}`}
        onMouseDown={(e) => {
          if (startSocraticDrag(e.clientX, e.clientY, e.target, e.currentTarget)) e.preventDefault();
        }}
        onTouchStart={(e) => {
          const touch = e.touches && e.touches[0];
          if (touch) startSocraticDrag(touch.clientX, touch.clientY, e.target, e.currentTarget);
        }}
        title={t('socratic.drag_hint')}
      >
        <h3 id={titleId} className="font-bold text-sm flex items-center gap-2">
          <MessageCircleQuestion size={18} aria-hidden="true"/> {t('socratic.title')}
        </h3>
        <div className="flex items-center gap-1">
          {Array.isArray(socraticMessages) && socraticMessages.length > 0 && (
            <button
              type="button"
              data-socratic-copy="true"
              onClick={handleCopySocraticChat}
              className={`min-w-11 min-h-11 inline-flex items-center justify-center rounded transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 text-xs font-bold ${_secondaryButton}`}
              title={chatCopied ? socraticLabel('socratic.copied_chat', 'Copied conversation') : socraticLabel('socratic.copy_chat', 'Copy conversation')}
              aria-label={chatCopied ? socraticLabel('socratic.copied_chat', 'Copied conversation') : socraticLabel('socratic.copy_chat', 'Copy conversation')}
            >
              <span aria-hidden="true">{chatCopied ? '✓' : '📋'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleToggleSocraticAutoRead}
            data-help-key="socratic_auto_read"
            className={`min-w-11 min-h-11 inline-flex items-center justify-center rounded transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 ${socraticAutoRead ? _button : _secondaryButton}`}
            title={t('socratic.auto_read')}
            aria-label={t('socratic.auto_read')}
            aria-pressed={socraticAutoRead}
          >
            <Volume2 size={14} aria-hidden="true"/>
          </button>
          <button
            type="button"
            onClick={handleToggleSocraticAutoSend}
            disabled={!canDictate}
            data-help-key="socratic_auto_send"
            className={`min-w-11 min-h-11 inline-flex items-center justify-center rounded transition-colors motion-reduce:transition-none disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 ${socraticAutoSend && canDictate ? _button : _secondaryButton}`}
            title={canDictate ? t('socratic.auto_send') : socraticLabel('socratic.mic_unavailable', 'Voice input is not supported in this browser')}
            aria-label={t('socratic.auto_send')}
            aria-pressed={socraticAutoSend && canDictate}
          >
            <Mic size={14} aria-hidden="true"/>
          </button>
          <button
            type="button"
            onClick={handleToggleIsSocraticExpanded}
            data-help-key="socratic_expand"
            className={`min-w-11 min-h-11 inline-flex items-center justify-center rounded transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 ${_secondaryButton}`}
            title={isSocraticExpanded ? t('socratic.collapse_tooltip') : t('socratic.expand_tooltip')}
            aria-label={isSocraticExpanded ? t('socratic.collapse_tooltip') : t('socratic.expand_tooltip')}
            aria-expanded={isSocraticExpanded}
          >
            {isSocraticExpanded ? <Minimize2 size={14} aria-hidden="true"/> : <Maximize2 size={14} aria-hidden="true"/>}
          </button>
          <button type="button" data-help-key="socratic_close" data-help-ignore onClick={handleSetShowSocraticChatToFalse} className={`min-w-11 min-h-11 inline-flex items-center justify-center rounded transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 ${_secondaryButton}`} aria-label={t('common.close')}>
            <X size={14} aria-hidden="true"/>
          </button>
        </div>
      </div>
      <div
        id={logId}
        tabIndex={0}
        className={`flex-1 overflow-y-auto p-4 ${_body} space-y-3 custom-scrollbar focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-teal-500`}
        ref={socraticScrollRef}
        role="log"
        aria-live="polite"
        aria-relevant="additions text"
        aria-label={t('socratic.title')}
      >
        {roomMonitorActive && (
          <div role="status" data-socratic-room-monitor-badge="true" className="rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1.5 text-xs font-semibold text-indigo-900">
            {socraticLabel('socratic.room_monitor_active', 'Teacher room monitor active · Session-only pseudonym summary')}
          </div>
        )}
        {socraticAiAvailable && roomAiPaused && (
          <div role="status" data-socratic-room-paused="true" className="rounded-xl border border-amber-400 bg-amber-50 p-3 text-xs font-bold text-amber-950">
            {socraticLabel('socratic.room_ai_paused', 'AI tutor is paused by your teacher for this session. Existing messages remain readable below.')}
          </div>
        )}
        {crisisNotice && (
          <div role="alert" data-socratic-crisis-notice className="rounded-xl border-2 border-rose-500 bg-rose-50 p-3 text-xs font-semibold text-rose-900">
            {crisisNotice}
          </div>
        )}
        {!socraticAiAvailable && (
          <div className="space-y-2.5" data-socratic-offline-guide>
            <div role="status" className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs font-semibold text-amber-900">
              {socraticLabel('socratic.ai_unavailable', 'AI tutor is currently unavailable (AI is off or locked). Existing messages remain readable below.')}
            </div>
            <div className="rounded-xl border border-teal-200 bg-white p-3 text-xs text-slate-800 space-y-2 shadow-sm">
              <div className="font-black uppercase tracking-wider text-teal-900">Zero-AI Self-Check Study Guide</div>
              <ol style={{ paddingInlineStart: '1rem' }} className="list-decimal space-y-1 text-slate-700 leading-relaxed">
                {offlinePrompts.map((promptItem, pIdx) => <li key={pIdx}>{bt(promptItem)}</li>)}
              </ol>
              {indexedSource.paragraphs.length > 0 && (
                <details data-socratic-offline-passage="true" onKeyDown={(e) => { if (e.key !== 'Escape' || e.defaultPrevented || !e.currentTarget.open || e.isComposing || e.nativeEvent?.isComposing || e.keyCode === 229) return; e.preventDefault(); e.stopPropagation(); e.currentTarget.open = false; e.currentTarget.querySelector('summary')?.focus(); }} className="rounded-lg border border-teal-100 bg-teal-50/60 p-2">
                  <summary className="cursor-pointer font-bold text-teal-900 min-h-11 flex items-center py-1">Lesson Passage (¶1–¶{indexedSource.paragraphs.length})</summary>
                  <div className="mt-1.5 max-h-32 overflow-y-auto space-y-1.5 custom-scrollbar">
                    {indexedSource.paragraphs.slice(0, 6).map(para => (
                      <p key={para.index} className="leading-relaxed text-slate-700">
                        <span style={{ marginInlineEnd: '0.25rem' }} className="inline-block rounded bg-teal-100 px-1 font-mono text-xs font-bold text-teal-900">{para.tag}</span>
                        {para.text}
                      </p>
                    ))}
                  </div>
                </details>
              )}
              <label className="block space-y-1">
                <span className="font-bold text-slate-800">My Own-Words Study Takeaway</span>
                <textarea
                  data-socratic-offline-input
                  rows={3}
                  maxLength={2500}
                  value={offlineNoteDraft}
                  onChange={(e) => { setOfflineNoteDraft(e.target.value); if (offlineNoteStatus) setOfflineNoteStatus(''); }}
                  placeholder={socraticLabel('socratic.offline_note_placeholder', 'Write your main takeaway and cite a [¶1] detail...')}
                  className="w-full rounded-lg border border-slate-300 bg-white p-2 text-xs text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
                />
              </label>
              <div className="flex flex-wrap items-center gap-2">
                {typeof window !== 'undefined' && typeof window.AlloDictationButton === 'function' && React.createElement(window.AlloDictationButton, {
                  t,
                  label: socraticLabel('socratic.dictate_offline_note', 'Dictate study takeaway'),
                  onTranscript: (spoken) => {
                    const clean = String(spoken || '').trim();
                    if (!clean) return;
                    const prev = String(offlineNoteDraft || '');
                    const el = (socraticChatRef && socraticChatRef.current || document).querySelector('[data-socratic-offline-input]');
                    const hasExplicitCaret = el && Number.isInteger(el.selectionStart) && Number.isInteger(el.selectionEnd) && ((typeof document !== 'undefined' && document.activeElement === el) || el.selectionStart > 0 || el.selectionEnd > 0);
                    const start = hasExplicitCaret ? Math.max(0, Math.min(prev.length, el.selectionStart)) : prev.length;
                    const end = hasExplicitCaret ? Math.max(start, Math.min(prev.length, el.selectionEnd)) : start;
                    const before = prev.slice(0, start);
                    const after = prev.slice(end);
                    const lead = before && !/[\s(\[“‘]$/.test(before) ? ' ' : '';
                    const trail = after && !/^[\s.,?!:)\]”’،؛؟]/.test(after) ? ' ' : '';
                    const nextVal = (before + lead + clean + trail + after).slice(0, 2500);
                    setOfflineNoteDraft(nextVal);
                    if (offlineNoteStatus) setOfflineNoteStatus('');
                    if (el && el.isConnected && typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
                      const caretPos = Math.min(nextVal.length, before.length + lead.length + clean.length);
                      window.requestAnimationFrame(() => {
                        if (!el.isConnected) return;
                        try { el.focus(); if (typeof el.setSelectionRange === 'function') el.setSelectionRange(caretPos, caretPos); } catch (_) {}
                      });
                    }
                  }
                })}
                <button
                  type="button"
                  data-socratic-offline-save
                  onClick={handleSaveOfflineNote}
                  disabled={!offlineNoteDraft.trim()}
                  className="min-h-11 rounded-lg bg-teal-700 px-3 py-1.5 text-xs font-bold text-white hover:bg-teal-800 transition-colors motion-reduce:transition-none disabled:opacity-50"
                >
                  Save Study Note
                </button>
                {rigorApi && typeof rigorApi.buildSocraticStudySheetHtml === 'function' && (
                  <button
                    type="button"
                    data-socratic-offline-download
                    disabled={!offlineNoteDraft.trim()}
                    onClick={() => _downloadStudySheet({
                      kind: 'offline-study-note',
                      topic: socraticTopic || 'Lesson Study Note',
                      explanation: offlineNoteDraft.trim(),
                      evidenceCheck: typeof rigorApi.verifyTeachBackEvidence === 'function' ? rigorApi.verifyTeachBackEvidence(offlineNoteDraft, socraticSourceText) : null
                    })}
                    className="min-h-11 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-800 hover:bg-slate-50 transition-colors motion-reduce:transition-none disabled:opacity-50"
                  >
                    Download Study Sheet
                  </button>
                )}
              </div>
              {offlineNoteStatus && <p role="status" className="text-xs font-semibold text-teal-800">{offlineNoteStatus}</p>}
            </div>
          </div>
        )}
        {!hasConversationTurns && !isSocraticThinking && (
          <div data-socratic-role="model" className={`${_modelBubble} p-3 rounded-xl text-xs leading-relaxed`}>
            <p>{socraticLabel('socratic.empty_welcome', 'Ask a question about this lesson or share your thinking to get a guiding prompt.')}</p>
            {socraticAiAvailable && typeof setSocraticInput === 'function' && (
              <div data-socratic-starters className="mt-2.5 flex flex-col gap-1.5" role="group" aria-label={socraticLabel('socratic.starters_label', 'Starter prompts')} onKeyDown={(e) => {
                if (e.defaultPrevented || e.isComposing || e.nativeEvent?.isComposing || e.keyCode === 229 || e.altKey || e.ctrlKey || e.metaKey) return;
                if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) return;
                const btns = Array.from(e.currentTarget.querySelectorAll('button:not([disabled])'));
                const cur = btns.indexOf(e.target);
                if (cur < 0 || btns.length < 2) return;
                let nextIdx = cur;
                if (e.key === 'Home') nextIdx = 0;
                else if (e.key === 'End') nextIdx = btns.length - 1;
                else if (e.key === 'ArrowDown') nextIdx = (cur + 1) % btns.length;
                else nextIdx = (cur - 1 + btns.length) % btns.length;
                e.preventDefault();
                btns[nextIdx]?.focus();
              }}>
                {[
                  socraticLabel('socratic.starter_simpler', 'Can you explain this part in simpler words?'),
                  socraticLabel('socratic.starter_hint', 'Give me a small hint on where to start.'),
                  socraticLabel('socratic.starter_check', 'Ask me a question to check my understanding.'),
                ].map((starter, idx) => (
                  <button
                    key={idx}
                    type="button"
                    data-socratic-starter={idx}
                    onClick={() => {
                      setSocraticInput(starter);
                      try { socraticInputRef.current?.focus(); } catch (_) {}
                    }}
                    style={{ textAlign: 'start' }}
                    className={`min-h-11 w-full px-2.5 py-2 rounded-lg text-xs font-medium border transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 ${_modelBubble}`}
                  >
                    {bt(starter)}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
        {safeMessages.map((msg, i) => (
          <div key={i} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
            <div data-socratic-role={msg.role === 'user' ? 'user' : 'model'} className={`max-w-[90%] p-2.5 rounded-xl text-xs shadow-sm leading-relaxed ${msg.role === 'user' ? `${_userBubble} rounded-br-none` : `${_modelBubble} rounded-bl-none`}`}>
              {msg.role !== 'user' && (msg.hintLabel || msg.leakGuarded) && (
                <div className="mb-1 flex flex-wrap items-center gap-1 text-xs font-bold">
                  {msg.hintLabel && <span data-socratic-hint-badge className="rounded-full bg-teal-50 border border-teal-200 px-2 py-0.5 text-teal-800">{msg.hintLabel}</span>}
                  {msg.leakGuarded && <span data-socratic-guard-badge className="rounded-full bg-amber-50 border border-amber-200 px-2 py-0.5 text-amber-900">Guided reasoning</span>}
                </div>
              )}
              <div>{msg.role === 'user' ? bt(msg.text) : (typeof renderFormattedText === 'function' ? renderFormattedText(msg.text) : bt(msg.text))}</div>
              {msg.role !== 'user' && Array.isArray(msg.preflightStarters) && msg.preflightStarters.length > 0 && socraticAiAvailable && typeof setSocraticInput === 'function' && (
                <div className="mt-2 flex flex-col gap-1" data-socratic-preflight-starters>
                  {msg.preflightStarters.map((st, sIdx) => (
                    <button
                      key={sIdx}
                      type="button"
                      onClick={() => { setSocraticInput(st); try { socraticInputRef.current?.focus(); } catch (_) {} }}
                      style={{ textAlign: 'start' }}
                      className="min-h-11 w-full rounded-lg border border-teal-200 bg-teal-50/70 px-2 py-1 text-xs font-semibold text-teal-900 hover:bg-teal-100 transition-colors motion-reduce:transition-none"
                    >
                      {st}
                    </button>
                  ))}
                </div>
              )}
              {msg.role !== 'user' && msg.text && (
                <div className="mt-1.5 flex justify-end">
                  <button
                    type="button"
                    onClick={() => _speakSocraticMessage(msg.text)}
                    className="inline-flex items-center gap-1 min-h-11 px-2.5 py-0.5 rounded border border-teal-200 text-xs font-semibold text-teal-800 hover:bg-teal-50 underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                    aria-label={socraticLabel('socratic.listen_reply', 'Read tutor reply aloud')}
                    title={socraticLabel('socratic.listen_reply', 'Read tutor reply aloud')}
                  >
                    <Volume2 size={12} aria-hidden="true"/>
                    <span>{socraticLabel('common.listen', 'Listen')}</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}
        {isSocraticThinking && (
          <div className="flex items-start" role="status" aria-live="polite">
            <div className={`${_thinkingBubble} p-2 rounded-xl rounded-bl-none text-xs italic flex items-center gap-1 shadow-sm`}>
              <RefreshCw size={10} className="animate-spin motion-reduce:animate-none" aria-hidden="true"/> {t('socratic.thinking')}
            </div>
          </div>
        )}
      </div>
      {socraticAiAvailable && showSourceDrawer && indexedSource.paragraphs.length > 0 && (
        <section data-socratic-source-drawer aria-label={socraticLabel('socratic.source_passage_aria', 'Lesson source passage')} onKeyDown={(e) => { if (e.key !== 'Escape' || e.defaultPrevented || e.isComposing || e.nativeEvent?.isComposing || e.keyCode === 229) return; e.preventDefault(); e.stopPropagation(); const dlg = (socraticChatRef && socraticChatRef.current) || e.currentTarget.closest('[role="dialog"]'); setShowSourceDrawer(false); dlg?.querySelector('[data-socratic-source-toggle]')?.focus(); }} className="shrink-0 max-h-36 overflow-y-auto border-t border-teal-200 bg-teal-50/90 px-3 py-2 text-xs text-slate-800 space-y-1.5 custom-scrollbar">
          <div className="flex items-center justify-between gap-2">
            <span className="font-black uppercase tracking-wider text-teal-900">Lesson Passage (¶1–¶{indexedSource.paragraphs.length})</span>
            <button type="button" onClick={(e) => { const dlg = (socraticChatRef && socraticChatRef.current) || e.currentTarget.closest('[role="dialog"]'); setShowSourceDrawer(false); dlg?.querySelector('[data-socratic-source-toggle]')?.focus(); }} className="min-h-11 rounded border border-teal-300 bg-white px-2.5 py-1 font-bold text-teal-900 hover:bg-teal-100">Hide</button>
          </div>
          {indexedSource.paragraphs.slice(0, 8).map(para => (
            <div key={para.index} className="flex items-start justify-between gap-1.5 rounded bg-white p-1.5 border border-teal-100">
              <p className="min-w-0 flex-1 leading-relaxed">
                <span style={{ marginInlineEnd: '0.25rem' }} className="inline-block rounded bg-teal-100 px-1 font-mono font-bold text-teal-900">{para.tag}</span>
                {para.text}
              </p>
              {typeof setSocraticInput === 'function' && (
                <button type="button" data-socratic-cite-para={para.index} onClick={() => {
                  const prev = String(socraticInput || '');
                  const el = socraticInputRef.current;
                  const hasExplicitCaret = el && Number.isInteger(el.selectionStart) && Number.isInteger(el.selectionEnd) && ((typeof document !== 'undefined' && document.activeElement === el) || el.selectionStart > 0 || el.selectionEnd > 0);
                  const start = hasExplicitCaret ? Math.max(0, Math.min(prev.length, el.selectionStart)) : prev.length;
                  const end = hasExplicitCaret ? Math.max(start, Math.min(prev.length, el.selectionEnd)) : start;
                  const before = prev.slice(0, start);
                  const after = prev.slice(end);
                  const lead = before && !/[\s(\[“‘]$/.test(before) ? ' ' : '';
                  const tagText = '[' + para.tag + ']';
                  const trail = after && !/^[\s.,?!:)\]”’،؛؟]/.test(after) ? ' ' : (!after ? ' ' : '');
                  const nextVal = (before + lead + tagText + trail + after).slice(0, 2000);
                  setSocraticInput(nextVal);
                  const caretPos = Math.min(nextVal.length, before.length + lead.length + tagText.length + (trail ? 1 : 0));
                  try {
                    el?.focus();
                    if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
                      window.requestAnimationFrame(() => {
                        if (!el || !el.isConnected) return;
                        try { el.focus(); if (typeof el.setSelectionRange === 'function') el.setSelectionRange(caretPos, caretPos); } catch (_) {}
                      });
                    }
                  } catch (_) {}
                }} className="min-h-11 shrink-0 rounded border border-teal-200 bg-teal-50 px-2.5 py-1 font-bold text-teal-900 hover:bg-teal-100">
                  Cite
                </button>
              )}
            </div>
          ))}
        </section>
      )}
      {socraticAiAvailable && showTeachBack && (
        <section data-socratic-teachback-panel aria-label={socraticLabel('socratic.teachback_panel_aria', 'Explain it back mastery check')} onKeyDown={(e) => { if (e.key !== 'Escape' || e.defaultPrevented || e.isComposing || e.nativeEvent?.isComposing || e.keyCode === 229) return; e.preventDefault(); e.stopPropagation(); const dlg = (socraticChatRef && socraticChatRef.current) || e.currentTarget.closest('[role="dialog"]'); setShowTeachBack(false); dlg?.querySelector('[data-socratic-action="teach-back"]')?.focus(); }} className="shrink-0 max-h-72 overflow-y-auto border-t-2 border-teal-300 bg-teal-50/80 p-3 text-xs text-slate-800 space-y-2 custom-scrollbar">
          <div className="flex items-center justify-between gap-2">
            <span className="font-black uppercase tracking-wider text-teal-900">Explain It Back · Mastery Check</span>
            <button type="button" onClick={(e) => { const dlg = (socraticChatRef && socraticChatRef.current) || e.currentTarget.closest('[role="dialog"]'); setShowTeachBack(false); dlg?.querySelector('[data-socratic-action="teach-back"]')?.focus(); }} className="min-h-11 rounded border border-teal-300 bg-white px-2.5 py-1 text-xs font-bold text-teal-900 hover:bg-teal-100">Close</button>
          </div>
          {teachBackResult ? (
            <div className="space-y-2" data-socratic-teachback-result>
              <div className="flex flex-wrap items-center gap-1.5">
                <span data-socratic-score-badge="true" className="rounded-full bg-teal-700 px-2.5 py-0.5 font-black text-white">{teachBackResult.score}/100 · {teachBackResult.proficiencyBand}</span>
                {Number.isFinite(Number(teachBackResult.revisionDelta)) && (
                  <span className="rounded-full border border-emerald-300 bg-emerald-50 px-2 py-0.5 font-bold text-emerald-900">
                    Revision {teachBackResult.revisionDelta >= 0 ? '+' : ''}{teachBackResult.revisionDelta} pts
                  </span>
                )}
                {teachBackResult.evidenceCheck && (
                  <span className={`rounded-full border px-2 py-0.5 font-bold ${teachBackResult.evidenceCheck.hasGroundedEvidence ? 'border-teal-300 bg-white text-teal-900' : 'border-amber-300 bg-amber-50 text-amber-900'}`}>
                    {teachBackResult.evidenceCheck.hasGroundedEvidence ? '✓ Lesson evidence' : 'Add a ¶N clue or example'}
                  </span>
                )}
              </div>
              {teachBackResult.criteria && (
                <div className="grid grid-cols-3 gap-1.5">
                  {[['Accuracy', teachBackResult.criteria.accuracy], ['Evidence', teachBackResult.criteria.evidence], ['Clarity', teachBackResult.criteria.clarity]].map(([lbl, cObj]) => cObj ? (
                    <div key={lbl} className="rounded-lg border border-slate-200 bg-white p-1.5">
                      <div className="flex justify-between text-xs font-bold"><span>{lbl}</span><span className="text-teal-800">{cObj.score}/4</span></div>
                      <div data-socratic-meter="true" className="mt-1 h-1 rounded-full bg-slate-100 overflow-hidden"><div className="h-full bg-teal-600" style={{ width: `${(cObj.score / 4) * 100}%` }} /></div>
                    </div>
                  ) : null)}
                </div>
              )}
              <p className="rounded-lg border border-slate-200 bg-white p-2 leading-relaxed">{teachBackResult.feedback}</p>
              {teachBackResult.verbatimCopyWarning && (
                <p data-socratic-verbatim-warning="true" className="rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1.5 text-xs font-semibold text-amber-950">
                  Originality reminder: Put short direct quotes in quotation marks and explain the idea in your own words to reach Proficient (72+) or Exemplary (88+).
                </p>
              )}
              {teachBackResult.evidenceCheck && Array.isArray(teachBackResult.evidenceCheck.outOfRangeParagraphs) && teachBackResult.evidenceCheck.outOfRangeParagraphs.length > 0 && (
                <p data-socratic-out-of-range-citation="true" className="rounded-lg border border-rose-300 bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-900">
                  Citation check: Paragraph reference(s) {teachBackResult.evidenceCheck.outOfRangeParagraphs.map(n => `[¶${n}]`).join(', ')} are outside this passage. Cite a real paragraph from the reading.
                </p>
              )}
              {Number(teachBackResult.score) < 72 && (
                <p data-socratic-revise-for-xp="true" className="text-xs font-semibold text-teal-900">
                  Revise to reach Proficient (72+, +20 XP) or Exemplary (88+, +25 XP).
                </p>
              )}
              {teachBackResult.nextStep && <p className="text-xs text-teal-950"><strong>Next step:</strong> {teachBackResult.nextStep}</p>}
              <div className="flex flex-wrap items-center gap-2">
                {teachBackResult.canRevise && (
                  <button
                    type="button"
                    data-socratic-teachback-revise
                    onClick={() => {
                      setTeachBackRevMeta({
                        itemId: teachBackResult.itemId,
                        priorScore: teachBackResult.score,
                        priorNextStep: teachBackResult.nextStep,
                        revisionCount: Number(teachBackResult.revisionCount || 0) + 1
                      });
                      setTeachBackResult(null);
                    }}
                    className="min-h-11 rounded-lg border border-teal-400 bg-white px-2.5 py-1 text-xs font-bold text-teal-900 hover:bg-teal-100 transition-colors motion-reduce:transition-none"
                  >
                    Revise explanation
                  </button>
                )}
                {rigorApi && typeof rigorApi.buildSocraticStudySheetHtml === 'function' && (
                  <button
                    type="button"
                    data-socratic-download-study
                    onClick={() => _downloadStudySheet({
                      kind: 'teach-back',
                      topic: teachBackResult.topic || socraticTopic,
                      explanation: teachBackResult.explanation || teachBackDraft,
                      score: teachBackResult.score,
                      proficiencyBand: teachBackResult.proficiencyBand,
                      criteria: teachBackResult.criteria,
                      evidenceCheck: teachBackResult.evidenceCheck,
                      feedback: teachBackResult.feedback,
                      nextStep: teachBackResult.nextStep,
                      revisionCount: teachBackResult.revisionCount,
                      revisionDelta: teachBackResult.revisionDelta
                    })}
                    className="min-h-11 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-bold text-slate-800 hover:bg-slate-50 transition-colors motion-reduce:transition-none"
                  >
                    Download Study Sheet
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              <p className="text-xs leading-relaxed text-teal-950">
                Explain the main idea in your own words and include a lesson detail or <span className="font-mono font-bold">[¶1]</span> clue. Spelling/grammar are never penalized.
              </p>
              <textarea
                data-socratic-teachback-input
                aria-label={t('socratic.teachback_input_label') || 'Explain the main idea in your own words'}
                rows={3}
                maxLength={2500}
                value={teachBackDraft}
                onChange={(e) => { setTeachBackDraft(e.target.value); if (teachBackError) setTeachBackError(''); }}
                placeholder={socraticLabel('socratic.teachback_placeholder', 'In my own words, this works because...')}
                className="w-full rounded-lg border border-teal-300 bg-white p-2 text-xs text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
              />
              {teachBackError && <p role="alert" className="text-xs font-semibold text-rose-800">{teachBackError}</p>}
              <div className="flex flex-wrap items-center gap-2">
                {typeof window !== 'undefined' && typeof window.AlloDictationButton === 'function' && React.createElement(window.AlloDictationButton, {
                  t,
                  label: t('socratic.teachback_input_label') || 'Dictate explanation',
                  onTranscript: (spoken) => {
                    const clean = String(spoken || '').trim();
                    if (!clean) return;
                    const prev = String(teachBackDraft || '');
                    const el = (socraticChatRef && socraticChatRef.current || document).querySelector('[data-socratic-teachback-input]');
                    const hasExplicitCaret = el && Number.isInteger(el.selectionStart) && Number.isInteger(el.selectionEnd) && ((typeof document !== 'undefined' && document.activeElement === el) || el.selectionStart > 0 || el.selectionEnd > 0);
                    const start = hasExplicitCaret ? Math.max(0, Math.min(prev.length, el.selectionStart)) : prev.length;
                    const end = hasExplicitCaret ? Math.max(start, Math.min(prev.length, el.selectionEnd)) : start;
                    const before = prev.slice(0, start);
                    const after = prev.slice(end);
                    const lead = before && !/[\s(\[“‘]$/.test(before) ? ' ' : '';
                    const trail = after && !/^[\s.,?!:)\]”’،؛؟]/.test(after) ? ' ' : '';
                    const nextVal = (before + lead + clean + trail + after).slice(0, 2500);
                    setTeachBackDraft(nextVal);
                    if (teachBackError) setTeachBackError('');
                    if (el && el.isConnected && typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
                      const caretPos = Math.min(nextVal.length, before.length + lead.length + clean.length);
                      window.requestAnimationFrame(() => {
                        if (!el.isConnected) return;
                        try { el.focus(); if (typeof el.setSelectionRange === 'function') el.setSelectionRange(caretPos, caretPos); } catch (_) {}
                      });
                    }
                  }
                })}
                <button
                  type="button"
                  data-socratic-teachback-submit
                  disabled={teachBackBusy || !effectiveSocraticAiAvailable || !teachBackDraft.trim() || typeof handleSocraticTeachBackCheck !== 'function'}
                  onClick={handleRunTeachBackCheck}
                  className="min-h-11 rounded-lg bg-teal-700 px-3 py-1.5 text-xs font-bold text-white hover:bg-teal-800 transition-colors motion-reduce:transition-none disabled:opacity-50"
                >
                  {teachBackBusy ? 'Checking…' : 'Check my explanation'}
                </button>
              </div>
            </div>
          )}
        </section>
      )}
      {socraticAiAvailable && (
        <div data-socratic-scaffold-bar role="group" aria-label={socraticLabel('socratic.scaffold_bar_aria', 'Study supports')} onKeyDown={(e) => {
          if (e.defaultPrevented || e.isComposing || e.nativeEvent?.isComposing || e.keyCode === 229 || e.altKey || e.ctrlKey || e.metaKey) return;
          if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(e.key)) return;
          const btns = Array.from(e.currentTarget.querySelectorAll('button:not([disabled])')).filter(b => !b.hidden && !b.closest('[hidden], [inert]'));
          const cur = btns.indexOf(e.target);
          if (cur < 0 || btns.length < 2) return;
          let rtl = false;
          try { rtl = getComputedStyle(e.currentTarget).direction === 'rtl'; } catch (_) { rtl = false; }
          let nextIdx = cur;
          if (e.key === 'Home') nextIdx = 0;
          else if (e.key === 'End') nextIdx = btns.length - 1;
          else if ((e.key === 'ArrowRight' && !rtl) || (e.key === 'ArrowLeft' && rtl)) nextIdx = (cur + 1) % btns.length;
          else nextIdx = (cur - 1 + btns.length) % btns.length;
          e.preventDefault();
          btns[nextIdx]?.focus();
        }} className="shrink-0 flex flex-wrap items-center gap-1.5 border-t border-slate-200 bg-slate-50 px-2.5 py-1.5">
          <button
            type="button"
            data-socratic-action="hint"
            disabled={isSocraticThinking || roomAiPaused}
            onClick={handleRequestHintStep}
            className="min-h-11 rounded-full border border-teal-300 bg-white px-2.5 py-1 text-xs font-bold text-teal-900 hover:bg-teal-50 transition-colors motion-reduce:transition-none disabled:opacity-50"
          >
            Smaller hint ({hintStepState}/4)
          </button>
          <button
            type="button"
            data-socratic-action="source-clue"
            disabled={isSocraticThinking || roomAiPaused}
            onClick={handleRequestSourceClue}
            className="min-h-11 rounded-full border border-sky-300 bg-white px-2.5 py-1 text-xs font-bold text-sky-900 hover:bg-sky-50 transition-colors motion-reduce:transition-none disabled:opacity-50"
          >
            Passage clue
          </button>
          {indexedSource.paragraphs.length > 0 && (
            <button
              type="button"
              data-socratic-source-toggle
              aria-expanded={showSourceDrawer}
              onClick={() => setShowSourceDrawer(v => !v)}
              className={`min-h-11 rounded-full border px-2.5 py-1 text-xs font-bold transition-colors motion-reduce:transition-none ${showSourceDrawer ? 'border-teal-700 bg-teal-700 text-white' : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100'}`}
            >
              ¶1–¶{indexedSource.paragraphs.length}
            </button>
          )}
          {typeof handleSocraticTeachBackCheck === 'function' && (
            <button
              type="button"
              data-socratic-action="teach-back"
              aria-expanded={showTeachBack}
              onClick={() => setShowTeachBack(v => !v)}
              className={`min-h-11 rounded-full border px-2.5 py-1 text-xs font-bold transition-colors motion-reduce:transition-none ${showTeachBack ? 'border-indigo-700 bg-indigo-700 text-white' : 'border-indigo-300 bg-indigo-50 text-indigo-900 hover:bg-indigo-100'}`}
            >
              Explain it back
            </button>
          )}
        </div>
      )}
      <form hidden={!socraticAiAvailable} className={`p-3 ${_inputArea} ${socraticAiAvailable ? 'flex' : 'hidden'} gap-2 shrink-0`} onSubmit={handleSubmitForm}>
        <button
          type="button"
          onClick={() => {
            if (!canDictate || !socraticAiAvailable) return;
            if (isSocraticDictating) {
              if (typeof setIsSocraticDictating === 'function') setIsSocraticDictating(false);
              try { if (recognitionRef && recognitionRef.current) recognitionRef.current.stop(); } catch (_) {}
            } else {
              if (!recognitionRef || !recognitionRef.current) return;
              if (typeof setIsSocraticDictating === 'function') setIsSocraticDictating(true);
              try {
                recognitionRef.current.start();
              } catch(e) {
                if (typeof setIsSocraticDictating === 'function') setIsSocraticDictating(false);
                if (typeof warnLog === 'function') warnLog('Caught error:', e?.message || e);
              }
            }
          }}
          disabled={isSocraticThinking || !canDictate || !effectiveSocraticAiAvailable}
          className={`min-w-11 min-h-11 p-2 rounded-lg transition-colors motion-reduce:transition-none shadow-sm flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 focus-visible:ring-offset-2 ${isSocraticDictating ? 'bg-red-700 text-white animate-pulse motion-reduce:animate-none' : _inputMicButton}`}
          title={canDictate ? t('socratic.mic_tooltip') : socraticLabel('socratic.mic_unavailable', 'Voice input is not supported in this browser')}
          aria-label={canDictate ? t('socratic.mic_tooltip') : socraticLabel('socratic.mic_unavailable', 'Voice input is not supported in this browser')}
          aria-pressed={isSocraticDictating}
        >
          <Mic size={16} aria-hidden="true"/>
        </button>
        <input ref={socraticInputRef} aria-label={t('common.enter_socratic_input')}
          data-help-key="socratic_input"
          type="text"
          maxLength={2000}
          value={socraticInput ?? ''}
          onChange={(e) => { if (crisisNotice) setCrisisNotice(''); if (typeof setSocraticInput === 'function') setSocraticInput(e.target.value); }}
          onCompositionStart={() => { isComposingRef.current = true; }}
          onCompositionEnd={() => { isComposingRef.current = false; }}
          onKeyDown={(e) => { if (e.key === 'Enter' && (e.isComposing || e.nativeEvent?.isComposing || e.keyCode === 229 || e.nativeEvent?.keyCode === 229 || isComposingRef.current)) { e.preventDefault(); } }}
          placeholder={isSocraticDictating ? t('socratic.listening') : t('socratic.placeholder')}
          className={`flex-grow min-h-11 text-xs p-2 border ${_input} rounded-lg focus-visible:ring-2 focus-visible:outline-none transition-all motion-reduce:transition-none`}
          autoFocus
          disabled={isSocraticThinking || !effectiveSocraticAiAvailable}
          aria-controls={logId}
        />
        <button
          type="submit"
          aria-label={t('common.socratic_submit')}
          disabled={!effectiveSocraticAiAvailable || !String(socraticInput || '').trim() || isSocraticThinking}
          className={`min-w-11 min-h-11 p-2 rounded-lg disabled:opacity-60 disabled:cursor-not-allowed transition-colors motion-reduce:transition-none shadow-sm flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 focus-visible:ring-offset-2 ${_button}`}
        >
          {isSocraticThinking ? <RefreshCw size={16} className="animate-spin motion-reduce:animate-none" aria-hidden="true"/> : <Send size={16} aria-hidden="true"/>}
        </button>
      </form>
    </div>
  );
}

function SocraticDragLayer({
  socraticDragOffset, socraticChatRef, socraticLivePos, setSocraticPosition, setIsSocraticDragging,
}) {
  const socraticRafRef = React.useRef(null);
  React.useEffect(() => () => {
    if (socraticRafRef.current !== null) cancelAnimationFrame(socraticRafRef.current);
  }, []);
  const updateSocraticDragPos = (clientX, clientY) => {
      const rawX = clientX - socraticDragOffset.current.x;
      const rawY = clientY - socraticDragOffset.current.y;
      const rect = socraticChatRef.current ? socraticChatRef.current.getBoundingClientRect() : null;
      const w = rect && rect.width ? rect.width : 320;
      const h = rect && rect.height ? rect.height : 448;
      const maxX = Math.max(8, (typeof window !== 'undefined' ? window.innerWidth : 1024) - w - 8);
      const maxY = Math.max(8, (typeof window !== 'undefined' ? window.innerHeight : 768) - h - 8);
      const clampedX = Math.min(maxX, Math.max(8, rawX));
      const clampedY = Math.min(maxY, Math.max(8, rawY));
      socraticLivePos.current = { x: clampedX, y: clampedY };
      if (socraticRafRef.current !== null) cancelAnimationFrame(socraticRafRef.current);
      socraticRafRef.current = requestAnimationFrame(() => {
          if (socraticChatRef.current) {
              socraticChatRef.current.style.left = `${clampedX}px`;
              socraticChatRef.current.style.top = `${clampedY}px`;
              socraticChatRef.current.style.right = 'auto';
              socraticChatRef.current.style.bottom = 'auto';
          }
      });
  };
  const finishSocraticDrag = () => {
      if (socraticRafRef.current !== null) cancelAnimationFrame(socraticRafRef.current);
      setSocraticPosition({ x: socraticLivePos.current.x, y: socraticLivePos.current.y });
      setIsSocraticDragging(false);
  };
  return (
    <div
        role="presentation"
        aria-hidden="true"
        className="fixed inset-0 z-[109] cursor-grabbing touch-none"
        onMouseMove={(e) => updateSocraticDragPos(e.clientX, e.clientY)}
        onTouchMove={(e) => {
            const touch = e.touches && e.touches[0];
            if (touch) updateSocraticDragPos(touch.clientX, touch.clientY);
        }}
        onMouseUp={finishSocraticDrag}
        onMouseLeave={finishSocraticDrag}
        onTouchEnd={finishSocraticDrag}
        onTouchCancel={finishSocraticDrag}
    />
  );
}
