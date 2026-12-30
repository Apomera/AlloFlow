/**
 * AlloFlow — Onboarding Coach Module (Tier 1 + Tier 2 + Tier 3)
 *
 * Tier 1 surface: "Not sure? Ask AlloBot" floating launcher + static help
 * panel that shows the 4 LaunchPad mode descriptions plus a CTA to launch
 * the existing TourOverlay.
 *
 * Tier 3 additions (this revision):
 *   - "Have a question? Ask AlloBot" expandable disclosure below the tour CTA
 *     (open by default on viewports ≥ 600px, collapsed on mobile to keep the
 *     calm 4-card LaunchPad feel for users who only want to pick a mode).
 *   - Chat conversation pane that displays the last 4 turn-pairs as alternating
 *     bubbles. Buffer is owned by AlloOnboarding so the panel can re-mount
 *     without losing the conversation.
 *   - Text input with 500-char hard cap + live counter (visible when > 450).
 *     Live FERPA scrub-preview banner appears under the input as the user
 *     types (debounced 300ms; uses AlloOnboarding.previewScrub).
 *   - Single-shot LLM call (no streaming) via AlloOnboarding.askCoach.
 *     Thinking indicator runs in 3 phases: immediate dots; "still working"
 *     sub-line at 2.5s; Cancel button at 8s.
 *   - First-run consent modal that gates the very first send with an
 *     honest Gemini disclosure. Persisted via recordCoachConsent().
 *   - Action chips render as pill buttons under the bot bubble: pick_mode
 *     dispatches through the host-provided pickMode(key) callback so the
 *     educator password gate stays single-source-of-truth in the host.
 *     start_tour fires setRunTour. open_help collapses the chat pane back
 *     to static help.
 *   - Error states surface distinct messages for no_compatible_backend,
 *     network, rate_limit_*, safety_blocked, consent_required, and
 *     pii_high_risk — each with a recovery affordance.
 *
 * Tier 2 additions (prior revision):
 *   - "Read help aloud" toggle row inside the panel, wired to
 *     window.AlloOnboarding.setOnboardingTTSEnabled (defaults OFF; layered
 *     ON TOP of the existing global mute — no parallel state).
 *   - Panel-open emits an aria-live announce() via window.AlloOnboarding.
 *     This is the AT-safe channel: NVDA/JAWS/VoiceOver users get the same
 *     orientation cue without any speech-synthesis collision.
 *   - "Start the tour" click is a user gesture, so it's safe to fire a
 *     short TTS cue if the user has opted in — satisfies iOS Safari's
 *     pre-gesture-unlock requirement on first use.
 *   - When the user flips the toggle ON, we play a tiny "Voice on…" cue
 *     so they get immediate confirmation TTS works on their device, and
 *     (separately) so iOS Safari's gesture-unlock is consumed inside the
 *     same click handler.
 *
 * Tier 2 wiring lives in onboarding_helpers_module.js. This file only
 * consumes the public window.AlloOnboarding surface. If the helpers
 * module hasn't loaded yet (or the CDN fetch failed), every Tier 2 path
 * here degrades to a silent no-op — Tier 1 still works.
 *
 * Visibility: the host should render this only while LaunchPad is showing
 * (same conditional as <LaunchPadView/>) — see AlloFlowANTI.txt render site.
 *
 * Source for built module: onboarding_coach_module.js (via
 * _build_onboarding_coach_module.js).
 */
var ONBOARDING_COACH_A11Y_CSS_ID = 'allo-onboarding-coach-a11y-css';
function _ensureOnboardingCoachA11yCss() {
  if (typeof document === 'undefined' || !document.head || typeof document.getElementById !== 'function' || typeof document.createElement !== 'function') return;
  if (document.getElementById(ONBOARDING_COACH_A11Y_CSS_ID)) return;
  var style = document.createElement('style');
  style.id = ONBOARDING_COACH_A11Y_CSS_ID;
  style.textContent = [
    '[data-onboarding-coach="true"], [data-onboarding-coach="true"] :where(button, a, summary, input, select, textarea, label) { touch-action: manipulation; }',
    '[data-onboarding-coach="true"]:focus-visible, [data-onboarding-coach="true"] :where(button, a, summary, input, select, textarea, [tabindex]):focus-visible { outline: 2px solid #4f46e5; outline-offset: 2px; }',
    '.theme-dark [data-onboarding-coach="true"] [role="dialog"], .theme-dark [data-onboarding-coach="true"] [role="alertdialog"] { background: #0f172a !important; color: #f1f5f9 !important; border: 1px solid #334155 !important; }',
    '.theme-dark [data-onboarding-coach="true"] [role="dialog"] [data-help-key], .theme-dark [data-onboarding-coach="true"] [role="dialog"] textarea { background: #1e293b !important; color: #f1f5f9 !important; border-color: #475569 !important; }',
    '.theme-dark [data-onboarding-coach="true"] [role="dialog"] h2, .theme-dark [data-onboarding-coach="true"] [role="dialog"] h3, .theme-dark [data-onboarding-coach="true"] [role="dialog"] p, .theme-dark [data-onboarding-coach="true"] [role="dialog"] strong, .theme-dark [data-onboarding-coach="true"] [role="alertdialog"] h2, .theme-dark [data-onboarding-coach="true"] [role="alertdialog"] p { color: #f1f5f9 !important; }',
    '.theme-contrast [data-onboarding-coach="true"] [role="dialog"], .theme-contrast [data-onboarding-coach="true"] [role="alertdialog"] { background: #000000 !important; color: #ffff00 !important; border: 2px solid #ffff00 !important; }',
    '.theme-contrast [data-onboarding-coach="true"] [role="dialog"] :where(div, button, textarea, h2, h3, p, span, strong) { background-color: #000000 !important; background-image: none !important; color: #ffff00 !important; border-color: #ffff00 !important; }',
    '.theme-contrast [data-onboarding-coach="true"]:focus-visible, .theme-contrast [data-onboarding-coach="true"] :where(button, a, summary, input, select, textarea, [tabindex]):focus-visible { outline: 2px solid #ffff00 !important; outline-offset: 2px !important; }',
    '[data-onboarding-coach="true"] [role="dialog"][data-reading-theme]:not([data-reading-theme="default"]), [data-onboarding-coach="true"] [role="alertdialog"][data-reading-theme]:not([data-reading-theme="default"]) { background: var(--allo-rt-bg, #ffffff) !important; color: var(--allo-rt-fg, #0f172a) !important; font-family: var(--allo-font-family, inherit); line-height: var(--allo-line-height, inherit); letter-spacing: var(--allo-letter-spacing, inherit); }',
    '[data-onboarding-coach="true"] [role="dialog"][data-reading-theme]:not([data-reading-theme="default"]) [data-help-key], [data-onboarding-coach="true"] [role="dialog"][data-reading-theme]:not([data-reading-theme="default"]) textarea { background: var(--allo-rt-surface, var(--allo-rt-bg, #ffffff)) !important; color: var(--allo-rt-fg, #0f172a) !important; border-color: var(--allo-rt-border, #cbd5e1) !important; }',
    '@media (forced-colors: active) {',
    '  [data-onboarding-coach="true"] [role="dialog"], [data-onboarding-coach="true"] [role="alertdialog"] { background: Canvas !important; color: CanvasText !important; border: 2px solid CanvasText !important; }',
    '  [data-onboarding-coach="true"] :where(button, input, select, textarea) { background: ButtonFace !important; color: ButtonText !important; border: 2px solid ButtonText !important; }',
    '  [data-onboarding-coach="true"]:focus-visible, [data-onboarding-coach="true"] :where(button, a, summary, input, select, textarea, [tabindex]):focus-visible { outline: 2px solid Highlight !important; outline-offset: 2px !important; }',
    '}',
    '@media (prefers-reduced-motion: reduce) {',
    '  [data-onboarding-coach="true"], [data-onboarding-coach="true"] * { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; transition-duration: 0.01ms !important; scroll-behavior: auto !important; }',
    '}',
    '@media print { [data-onboarding-coach="true"] { display: none !important; } }',
    '@media screen {',
    '  html[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) body [data-onboarding-coach="true"] [role="dialog"], html[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) body [data-onboarding-coach="true"] [role="alertdialog"], html[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) body [data-onboarding-coach="true"] :where(div, section, article, aside, header, footer, details, li):is([class*="bg-"], [style*="background"], [data-help-key]):not([class*="bg-indigo-6"]):not([class*="bg-indigo-7"]):not([class*="bg-emerald-7"]) { background: var(--allo-rt-surface, #faf5eb) !important; background-color: var(--allo-rt-surface, #faf5eb) !important; background-image: none !important; color: var(--allo-rt-fg, #1f2937) !important; border-color: var(--allo-rt-border, #cbd5e1) !important; }',
    '  html[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) body [data-onboarding-coach="true"] :where(h1, h2, h3, h4, p, span, label, li, strong, small, summary, div):not(.text-white) { color: var(--allo-rt-fg, #1f2937) !important; }',
    '  html[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) body [data-onboarding-coach="true"] :where(input:not([type="checkbox"]):not([type="radio"]):not([type="range"]), select, textarea) { background: var(--allo-rt-control, var(--allo-rt-surface-raised, #fffdf8)) !important; color: var(--allo-rt-fg, #1f2937) !important; border-color: var(--allo-rt-border, #94a3b8) !important; }',
    '  html[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) body [data-onboarding-coach="true"] button:not([class*="bg-indigo-6"]):not([class*="bg-indigo-7"]):not([class*="bg-emerald-7"]):not([class*="bg-slate-9"]) { background: var(--allo-rt-control, var(--allo-rt-surface-raised, #fffdf8)) !important; color: var(--allo-rt-fg, #1f2937) !important; border-color: var(--allo-rt-border, #94a3b8) !important; }',
    '  html[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) body [data-onboarding-coach="true"] button:is([class*="bg-indigo-6"], [class*="bg-indigo-7"], [class*="bg-slate-9"]) { background: #3730a3 !important; color: #ffffff !important; border-color: #312e81 !important; }',
    '  :is(html.dark body, html.theme-dark body, html[data-reading-theme="dark"] body, html body.dark, html body.theme-dark, html body[data-reading-theme="dark"], html body .dark, html body .theme-dark, html body [data-reading-theme="dark"]) [data-onboarding-coach="true"] :is([role="dialog"], [role="alertdialog"]) { background: #0f172a !important; background-color: #0f172a !important; color: #f1f5f9 !important; border: 1px solid #334155 !important; color-scheme: dark; }',
    '  :is(html.dark body, html.theme-dark body, html[data-reading-theme="dark"] body, html body.dark, html body.theme-dark, html body[data-reading-theme="dark"], html body .dark, html body .theme-dark, html body [data-reading-theme="dark"]) [data-onboarding-coach="true"] :where(div, section, article, aside, header, footer, details, li):is([class*="bg-"], [style*="background"], [data-help-key]):not([class*="bg-indigo-6"]):not([class*="bg-indigo-7"]):not([class*="bg-emerald-7"]) { background: #1e293b !important; background-color: #1e293b !important; background-image: none !important; color: #f1f5f9 !important; border-color: #475569 !important; }',
    '  :is(html.dark body, html.theme-dark body, html[data-reading-theme="dark"] body, html body.dark, html body.theme-dark, html body[data-reading-theme="dark"], html body .dark, html body .theme-dark, html body [data-reading-theme="dark"]) [data-onboarding-coach="true"] :where(h1, h2, h3, h4, p, span, label, li, strong, small, summary, div):not(.text-white) { color: #f1f5f9 !important; }',
    '  :is(html.dark body, html.theme-dark body, html[data-reading-theme="dark"] body, html body.dark, html body.theme-dark, html body[data-reading-theme="dark"], html body .dark, html body .theme-dark, html body [data-reading-theme="dark"]) [data-onboarding-coach="true"] :where(input:not([type="checkbox"]):not([type="radio"]):not([type="range"]), select, textarea) { background: #020617 !important; color: #f8fafc !important; border-color: #64748b !important; }',
    '  :is(html.dark body, html.theme-dark body, html[data-reading-theme="dark"] body, html body.dark, html body.theme-dark, html body[data-reading-theme="dark"], html body .dark, html body .theme-dark, html body [data-reading-theme="dark"]) [data-onboarding-coach="true"] button:not([class*="bg-indigo-6"]):not([class*="bg-indigo-7"]):not([class*="bg-emerald-7"]) { background: #1e293b !important; color: #f8fafc !important; border-color: #64748b !important; }',
    '  :is(html.dark body, html.theme-dark body, html[data-reading-theme="dark"] body, html body.dark, html body.theme-dark, html body[data-reading-theme="dark"], html body .dark, html body .theme-dark, html body [data-reading-theme="dark"]) [data-onboarding-coach="true"] button:is([class*="bg-indigo-6"], [class*="bg-indigo-7"]) { background: #4338ca !important; color: #ffffff !important; border-color: #818cf8 !important; }',
    '  :is(html.theme-contrast body, html[data-reading-theme="highContrast"] body, html body.theme-contrast, html body[data-reading-theme="highContrast"], html body .theme-contrast, html body [data-reading-theme="highContrast"]) [data-onboarding-coach="true"] :is([role="dialog"], [role="alertdialog"]), :is(html.theme-contrast body, html[data-reading-theme="highContrast"] body, html body.theme-contrast, html body[data-reading-theme="highContrast"], html body .theme-contrast, html body [data-reading-theme="highContrast"]) [data-onboarding-coach="true"] :where(div, section, article, aside, header, footer, details, li):is([class*="bg-"], [style*="background"], [data-help-key]) { background: #000000 !important; background-color: #000000 !important; background-image: none !important; color: #ffffff !important; border: 2px solid #ffff00 !important; color-scheme: dark; }',
    '  :is(html.theme-contrast body, html[data-reading-theme="highContrast"] body, html body.theme-contrast, html body[data-reading-theme="highContrast"], html body .theme-contrast, html body [data-reading-theme="highContrast"]) [data-onboarding-coach="true"] :where(h1, h2, h3, h4, p, span, label, li, strong, small, summary, div) { color: #ffffff !important; }',
    '  :is(html.theme-contrast body, html[data-reading-theme="highContrast"] body, html body.theme-contrast, html body[data-reading-theme="highContrast"], html body .theme-contrast, html body [data-reading-theme="highContrast"]) [data-onboarding-coach="true"] :where(input:not([type="checkbox"]):not([type="radio"]):not([type="range"]), select, textarea) { background: #000000 !important; color: #ffffff !important; border: 2px solid #ffff00 !important; }',
    '  :is(html.theme-contrast body, html[data-reading-theme="highContrast"] body, html body.theme-contrast, html body[data-reading-theme="highContrast"], html body .theme-contrast, html body [data-reading-theme="highContrast"]) [data-onboarding-coach="true"] button { background: #000000 !important; background-image: none !important; color: #ffff00 !important; border: 2px solid #ffff00 !important; }',
    '  :is(html.theme-contrast body, html[data-reading-theme="highContrast"] body, html body.theme-contrast, html body[data-reading-theme="highContrast"], html body .theme-contrast, html body [data-reading-theme="highContrast"]) [data-onboarding-coach="true"] button * { color: #ffff00 !important; }',
    '  :is(html.theme-contrast body, html[data-reading-theme="highContrast"] body, html body.theme-contrast, html body[data-reading-theme="highContrast"], html body .theme-contrast, html body [data-reading-theme="highContrast"]) [data-onboarding-coach="true"]:focus-visible, :is(html.theme-contrast body, html[data-reading-theme="highContrast"] body, html body.theme-contrast, html body[data-reading-theme="highContrast"], html body .theme-contrast, html body [data-reading-theme="highContrast"]) [data-onboarding-coach="true"] :focus-visible { outline: 3px solid #ffff00 !important; outline-offset: 2px !important; }',
    '}',
  ].join('\n');
  document.head.appendChild(style);
}
_ensureOnboardingCoachA11yCss();

function useCoachDialogFocus(isOpen, dialogRef, onClose, initialFocusRef, fallbackReturnRef) {
  var closeRef = React.useRef(onClose);
  closeRef.current = onClose;
  React.useEffect(function () {
    if (!isOpen) return undefined;
    _ensureOnboardingCoachA11yCss();
    var dialog = dialogRef.current;
    if (!dialog) return undefined;
    var previousFocus = document.activeElement;
    var trap = { root: dialog };
    var stack = typeof window !== 'undefined' ? (window.__alloFocusTrapStack = window.__alloFocusTrapStack || []) : [];
    stack.push(trap);
    var scrollLock = typeof window !== 'undefined' ? (window.__alloScrollLockState = window.__alloScrollLockState || { count: 0, prev: '' }) : null;
    if (scrollLock && document.body) {
      if (scrollLock.count === 0) {
        scrollLock.prev = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
      }
      scrollLock.count += 1;
    }
    var hiddenSiblings = [];
    var rootHost = (typeof document !== 'undefined' && document.getElementById('root')) || (typeof document !== 'undefined' && document.body);
    if (rootHost && dialog) {
      Array.prototype.slice.call(rootHost.children || []).forEach(function (child) {
        if (!child || child === dialog || child.contains(dialog)) return;
        if (!child.tagName || /^(SCRIPT|STYLE|LINK|TEMPLATE)$/i.test(child.tagName)) return;
        if (typeof child.matches === 'function' && child.matches('[aria-live], [role="status"], [role="alert"], [data-toast-region], [role="log"], [data-allo-reading-settings]')) return;
        var role = child.getAttribute && child.getAttribute('role');
        if (role === 'status' || role === 'alert' || role === 'log' || (child.hasAttribute && child.hasAttribute('aria-live'))) return;
        hiddenSiblings.push({
          node: child,
          hadInert: child.hasAttribute('inert'),
          prevAriaHidden: child.getAttribute('aria-hidden')
        });
        child.setAttribute('inert', '');
        child.setAttribute('aria-hidden', 'true');
      });
    }
    var isVisibleFocusable = function (el) {
      if (!el || el.disabled || el.hidden || el.getAttribute('aria-hidden') === 'true') return false;
      if (typeof el.closest === 'function') {
        if (el.closest('[hidden], [inert], [aria-hidden="true"]')) return false;
        var closedDetails = el.closest('details:not([open])');
        if (closedDetails && !(el.tagName === 'SUMMARY' && el.parentElement === closedDetails)) return false;
      }
      if (typeof window !== 'undefined' && typeof window.getComputedStyle === 'function') {
        for (var cur = el; cur && cur !== dialog.parentElement; cur = cur.parentElement) {
          var cs = window.getComputedStyle(cur);
          if (cs && (cs.display === 'none' || cs.visibility === 'hidden')) return false;
          if (cur === dialog) break;
        }
      }
      return true;
    };
    var getFocusable = function () { return Array.from(dialog.querySelectorAll('button:not([disabled]), [href], input:not([disabled]), textarea:not([disabled]), select:not([disabled]), summary, [tabindex]:not([tabindex="-1"])')).filter(isVisibleFocusable); };
    var initial = initialFocusRef && initialFocusRef.current;
    (initial || getFocusable()[0] || dialog).focus();
    var onKeyDown = function (event) {
      if (event.target && typeof event.target.closest === 'function' && event.target.closest('[data-allo-reading-settings]')) return;
      if (event.defaultPrevented || !dialog.isConnected) return;
      if ((event.nativeEvent && event.nativeEvent.isComposing) || event.isComposing || event.keyCode === 229 || event.ctrlKey || event.metaKey || event.altKey) return;
      var topTrap = stack[stack.length - 1];
      if (topTrap && (topTrap.root || topTrap) !== dialog) return;
      if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); closeRef.current(); return; }
      if (event.key !== 'Tab') return;
      var focusable = getFocusable();
      if (!focusable.length) { event.preventDefault(); dialog.focus(); return; }
      var first = focusable[0];
      var last = focusable[focusable.length - 1];
      if (!dialog.contains(document.activeElement) || document.activeElement === dialog) { event.preventDefault(); (event.shiftKey ? last : first).focus(); }
      else if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', onKeyDown);
    return function () {
      document.removeEventListener('keydown', onKeyDown);
      hiddenSiblings.forEach(function (entry) {
        if (!entry.hadInert) entry.node.removeAttribute('inert');
        if (entry.prevAriaHidden === null) entry.node.removeAttribute('aria-hidden');
        else entry.node.setAttribute('aria-hidden', entry.prevAriaHidden);
      });
      if (scrollLock && document.body) {
        scrollLock.count = Math.max(0, scrollLock.count - 1);
        if (scrollLock.count === 0) document.body.style.overflow = scrollLock.prev;
      }
      var idx = stack.lastIndexOf(trap);
      var wasTop = stack.length > 0 && idx === stack.length - 1;
      if (idx !== -1) stack.splice(idx, 1);
      if (!wasTop) return;
      var target = previousFocus && previousFocus !== document.body && previousFocus !== document.documentElement && document.contains(previousFocus) ? previousFocus : fallbackReturnRef && fallbackReturnRef.current;
      if (target && typeof target.focus === 'function' && (typeof target.isConnected !== 'boolean' || target.isConnected)) target.focus();
    };
  }, [isOpen, dialogRef, initialFocusRef, fallbackReturnRef]);
}

function OnboardingCoach(props) {
  var t = (typeof props.t === 'function') ? props.t : function (k) { return k; };
  var setRunTour = props.setRunTour;
  // Tier 3 — host-provided callback that dispatches a mode-selection key
  // through the SAME setter sequence LaunchPad uses (including the educator
  // password gate). Keeps the gate logic single-source-of-truth in the host.
  // If absent, pick_mode chips degrade to a polite "select that card on the
  // LaunchPad behind me" message rather than firing setters directly.
  var pickMode = (typeof props.pickMode === 'function') ? props.pickMode : null;
  // Role-first hosts (2026-10-16+) embed the coach in the Launch Pad, which then
  // shows role doors. Older hosts render it standalone beside the four mode cards.
  var roleDoors = props.embedded === true;
  // Same rule as the Launch Pad: a missing key falls back to English, not the key.
  var copy = function (key, fallback) {
    var value = t(key);
    return value && value !== key ? value : fallback;
  };

  var _open = React.useState(false);
  var isOpen = _open[0]; var setIsOpen = _open[1];

  // Tier 2 — TTS opt-in state, sourced from AlloOnboarding (which itself
  // reads localStorage AND respects the global mute). Recomputed on every
  // panel open so a global-mute toggle elsewhere takes effect without
  // remounting the coach.
  var _tts = React.useState(false);
  var ttsEnabled = _tts[0]; var setTtsEnabled = _tts[1];
  var _mute = React.useState(false);
  var globalMuted = _mute[0]; var setGlobalMuted = _mute[1];

  React.useEffect(function () { _ensureOnboardingCoachA11yCss(); }, []);

  React.useEffect(function () {
    if (!isOpen) return;
    var ao = window.AlloOnboarding;
    if (ao && typeof ao.isOnboardingTTSEnabled === 'function') {
      try { setTtsEnabled(!!ao.isOnboardingTTSEnabled()); } catch (_) {}
    }
    try {
      var muted = (typeof window.__alloIsGlobalMuted === 'function')
        ? !!window.__alloIsGlobalMuted()
        : (window.localStorage && window.localStorage.getItem('alloflow-global-muted') === 'true');
      setGlobalMuted(muted);
    } catch (_) { /* private mode — assume not muted */ }

    // AT-safe orientation cue (works regardless of TTS opt-in). The clear+
    // rewrite inside announce() makes the screen reader pick it up reliably.
    if (ao && typeof ao.announce === 'function') {
      // The stored announcement names the four old mode cards, so role-door
      // hosts compose it from the strings the panel actually shows.
      var msg = roleDoors
        ? [copy('onboarding.panel_title', 'Hi! I’m AlloBot.'),
           copy('launch_pad.role_title', 'How will you use AlloFlow today?'),
           modes.map(function (m) { return m.title; }).join(', ') + '.',
           typeof setRunTour === 'function' ? copy('onboarding.start_tour_cta', 'Start the tour') + '.' : ''
          ].join(' ').trim()
        : (t('onboarding.panel_open_announcement') ||
        ('AlloBot onboarding open. Four mode options are listed: Full AlloFlow, ' +
         'Guided Mode, Learning Tools, and Educator Tools. A Start the Tour ' +
         'button is at the bottom.'));
      try { ao.announce(msg, { politeness: 'polite' }); } catch (_) {}
    }
  }, [isOpen]);

  // ═══════════════════════════════════════════════════════════════════════
  // TIER 3 — Q&A state + handlers
  // ═══════════════════════════════════════════════════════════════════════
  var _isMobile = (typeof window !== 'undefined' && window.innerWidth < 600);
  var _chatExp = React.useState(!_isMobile);
  var chatExpanded = _chatExp[0]; var setChatExpanded = _chatExp[1];

  var _inp = React.useState(''); var inputText = _inp[0]; var setInputText = _inp[1];
  var _inflight = React.useState(false); var inFlight = _inflight[0]; var setInFlight = _inflight[1];
  var _phase = React.useState(0); var thinkingPhase = _phase[0]; var setThinkingPhase = _phase[1];
  var _err = React.useState(null); var coachError = _err[0]; var setCoachError = _err[1];
  var _convo = React.useState([]); var conversation = _convo[0]; var setConversation = _convo[1];
  var _usage = React.useState({ remaining: 20, cap: 20, used: 0, isOnline: true });
  var usage = _usage[0]; var setUsage = _usage[1];
  var _scrub = React.useState({ flags: [], riskLevel: 'none', scrubbed: '' });
  var scrubPreview = _scrub[0]; var setScrubPreview = _scrub[1];
  var _consent = React.useState(false); var showConsent = _consent[0]; var setShowConsent = _consent[1];
  var _pending = React.useState(null); var pendingSend = _pending[0]; var setPendingSend = _pending[1];
  // Chips from the most recent bot reply (held outside AlloOnboarding's
  // text-only buffer so the helper module stays decoupled from UI shape).
  var _chips = React.useState([]); var lastChips = _chips[0]; var setLastChips = _chips[1];
  var _confirmReset = React.useState(false); var confirmReset = _confirmReset[0]; var setConfirmReset = _confirmReset[1];
  var _envTick = React.useState(0); var setEnvTick = _envTick[1];

  var abortRef = React.useRef(null);
  var backdropDownRef = React.useRef(false);
  var thinkTimer1Ref = React.useRef(null);
  var thinkTimer2Ref = React.useRef(null);
  var scrubTimerRef = React.useRef(null);
  var chatPaneRef = React.useRef(null);
  var inputRef = React.useRef(null);
  var launcherRef = React.useRef(null);
  var panelRef = React.useRef(null);
  var consentRef = React.useRef(null);
  var consentDeclineRef = React.useRef(null);
  var mountedRef = React.useRef(true);
  var wasNearBottomRef = React.useRef(true);
  React.useEffect(function () {
    mountedRef.current = true;
    var bumpEnv = function () { if (mountedRef.current) setEnvTick(function (n) { return n + 1; }); };
    var events = ['alloflow:ai-config-changed', 'alloflow:student-ai-config-changed', 'alloflow:ai-key-lock-changed', 'online', 'offline'];
    if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
      events.forEach(function (ev) { window.addEventListener(ev, bumpEnv); });
    }
    return function () {
      mountedRef.current = false;
      if (typeof window !== 'undefined' && typeof window.removeEventListener === 'function') {
        events.forEach(function (ev) { window.removeEventListener(ev, bumpEnv); });
      }
      if (abortRef.current) {
        try { abortRef.current.abort(); } catch (_) {}
        abortRef.current = null;
      }
    };
  }, []);
  // Refresh conversation buffer + usage when the panel opens or after each
  // successful turn — AlloOnboarding owns the buffer so the panel can be
  // unmounted/remounted without losing context.
  var refreshCoachState = function () {
    var ao = window.AlloOnboarding;
    if (!ao) return;
    try {
      if (typeof ao.getCoachBuffer === 'function') setConversation(ao.getCoachBuffer());
      if (typeof ao.getCoachUsage === 'function') setUsage(ao.getCoachUsage());
    } catch (_) {}
  };
  React.useEffect(function () { if (isOpen) refreshCoachState(); }, [isOpen]);

  // Refresh usage automatically when the post-reply cooldown expires so Send
  // and Enter re-enable without requiring the user to close/reopen the panel.
  React.useEffect(function () {
    if (!isOpen || !usage.cooldownMsRemaining || usage.cooldownMsRemaining <= 0) return;
    var timerId = setTimeout(function () {
      if (mountedRef.current) refreshCoachState();
    }, usage.cooldownMsRemaining + 50);
    return function () { clearTimeout(timerId); };
  }, [isOpen, usage.cooldownMsRemaining]);

  // FERPA scrub preview — debounced 300ms.
  React.useEffect(function () {
    if (scrubTimerRef.current) clearTimeout(scrubTimerRef.current);
    if (!inputText) { setScrubPreview({ flags: [], riskLevel: 'none', scrubbed: '' }); return; }
    scrubTimerRef.current = setTimeout(function () {
      var ao = window.AlloOnboarding;
      if (!ao || typeof ao.previewScrub !== 'function') return;
      try { setScrubPreview(ao.previewScrub(inputText)); } catch (_) {}
    }, 300);
    return function () { if (scrubTimerRef.current) clearTimeout(scrubTimerRef.current); };
  }, [inputText]);

  // Thinking-indicator phase escalation while a request is in flight.
  React.useEffect(function () {
    if (!inFlight) {
      setThinkingPhase(0);
      if (thinkTimer1Ref.current) clearTimeout(thinkTimer1Ref.current);
      if (thinkTimer2Ref.current) clearTimeout(thinkTimer2Ref.current);
      return;
    }
    setThinkingPhase(0);
    thinkTimer1Ref.current = setTimeout(function () { setThinkingPhase(1); }, 2500);
    thinkTimer2Ref.current = setTimeout(function () { setThinkingPhase(2); }, 8000);
    return function () {
      if (thinkTimer1Ref.current) clearTimeout(thinkTimer1Ref.current);
      if (thinkTimer2Ref.current) clearTimeout(thinkTimer2Ref.current);
    };
  }, [inFlight]);

  // Conditional auto-scroll — track whether the user was near the bottom
  // BEFORE new bubbles render so tall replies still scroll cleanly into view.
  var lastConvMarker = conversation.length > 0
    ? (String(conversation.length) + ':' + String(conversation[conversation.length - 1].ts || conversation[conversation.length - 1].text || '').slice(0, 32))
    : '0';
  React.useEffect(function () {
    var el = chatPaneRef.current;
    if (!el) return;
    if (wasNearBottomRef.current) el.scrollTop = el.scrollHeight;
  }, [lastConvMarker, inFlight]);

  var coachAvailable = (function () {
    var ao = window.AlloOnboarding;
    return !!(ao && typeof ao.isCoachAvailable === 'function' && ao.isCoachAvailable());
  })();

  var canSend = (function () {
    if (inFlight) return false;
    if (!inputText.trim()) return false;
    if (inputText.length > 500) return false;
    if (usage.remaining <= 0) return false;
    if (usage.cooldownMsRemaining && usage.cooldownMsRemaining > 0) return false;
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return false;
    return true;
  })();

  // Send handler — gates on consent, then calls askCoach + handles the result.
  // Passes the live Tier 2 screen scan so the bot can ground its reply in
  // what's actually on-screen ("you're on the LaunchPad now, the four mode
  // cards are visible"). FERPA defense-in-depth still applies inside
  // askCoach — if the question text trips any PII pattern, screen + recent
  // are both dropped from the outbound payload.
  var doSend = function (questionText) {
    var ao = window.AlloOnboarding;
    if (!ao || typeof ao.askCoach !== 'function') return;
    setCoachError(null);
    setInFlight(true);
    var controller = (typeof AbortController !== 'undefined') ? new AbortController() : null;
    abortRef.current = controller;
    var screenCtx = null;
    try {
      if (typeof ao.readVisibleScreen === 'function') screenCtx = ao.readVisibleScreen();
    } catch (_) {}
    Promise.resolve(ao.askCoach({
      question: questionText,
      screen: screenCtx,
      layout: roleDoors ? 'roles' : 'modes',
      signal: controller ? controller.signal : null,
    })).then(function (res) {
      if (!mountedRef.current || abortRef.current !== controller) return;
      setInFlight(false);
      abortRef.current = null;
      refreshCoachState();
      if (res && res.blocked) {
        setCoachError({ reason: res.blockedReason, answer: res.answer, meta: res.meta });
        // Polite aria-live announcement so screen readers know what happened.
        if (ao.announce && res.answer) {
          try { ao.announce(res.answer, { politeness: 'polite' }); } catch (_) {}
        }
        return;
      }
      setInputText('');
      setScrubPreview({ flags: [], riskLevel: 'none', scrubbed: '' });
      setLastChips(Array.isArray(res && res.actions) ? res.actions : []);
      // Refresh after the bot reply lands.
      refreshCoachState();
      if (ao.announce && res && res.answer) {
        try {
          ao.announce(
            (t('onboarding.coach_reply_announce_prefix') || 'AlloBot replied: ') +
              res.answer.slice(0, 160) +
              (res.actions && res.actions.length
                ? '. ' + res.actions.length + ' suggested action' + (res.actions.length === 1 ? '' : 's') + '.'
                : ''),
            { politeness: 'polite' }
          );
        } catch (_) {}
      }
    }).catch(function (e) {
      if (!mountedRef.current || abortRef.current !== controller) return;
      setInFlight(false);
      abortRef.current = null;
      if (e && e.name === 'AbortError') return;
      setCoachError({ reason: 'network', answer: t('common.generic_error') });
    });
  };

  var handleSendClick = function () {
    if (!canSend) return;
    var q = inputText.trim();
    var ao = window.AlloOnboarding;
    // Consent gate — show modal if first send.
    if (ao && typeof ao.hasCoachConsent === 'function' && !ao.hasCoachConsent()) {
      setPendingSend(q);
      setShowConsent(true);
      return;
    }
    doSend(q);
  };

  var handleConsentAccept = function () {
    var ao = window.AlloOnboarding;
    if (ao && typeof ao.recordCoachConsent === 'function') {
      try { ao.recordCoachConsent(); } catch (_) {}
    }
    setShowConsent(false);
    var q = pendingSend;
    setPendingSend(null);
    if (q) doSend(q);
  };
  var handleConsentDecline = function () {
    setShowConsent(false);
    setPendingSend(null);
  };

  var handleCancel = function () {
    if (abortRef.current) {
      var prev = abortRef.current;
      abortRef.current = null;
      try { prev.abort(); } catch (_) {}
    }
    setInFlight(false);
  };

  var closePanel = function () {
    handleCancel();
    setConfirmReset(false);
    setIsOpen(false);
  };
  var handlePanelEscape = function () {
    if (speakingRef.current) { stopCoachSpeech(); return; }
    if (confirmReset) { setConfirmReset(false); return; }
    closePanel();
  };

  useCoachDialogFocus(isOpen, panelRef, handlePanelEscape, null, launcherRef);
  useCoachDialogFocus(showConsent, consentRef, handleConsentDecline, consentDeclineRef, panelRef);

  var handleCoachRovingKeyDown = function (event) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    var isRtl = typeof document !== 'undefined' && ((document.documentElement && document.documentElement.dir === 'rtl') || (event.currentTarget && typeof window !== 'undefined' && typeof window.getComputedStyle === 'function' && window.getComputedStyle(event.currentTarget).direction === 'rtl'));
    var nextKey = isRtl ? 'ArrowLeft' : 'ArrowRight';
    var prevKey = isRtl ? 'ArrowRight' : 'ArrowLeft';
    if (event.key !== nextKey && event.key !== prevKey && event.key !== 'Home' && event.key !== 'End') return;
    var items = Array.prototype.slice.call(event.currentTarget.querySelectorAll('button:not([disabled])'));
    var idx = items.indexOf(document.activeElement);
    if (items.length < 2 || idx === -1) return;
    event.preventDefault();
    if (event.key === 'Home') items[0].focus();
    else if (event.key === 'End') items[items.length - 1].focus();
    else items[(idx + (event.key === nextKey ? 1 : -1) + items.length) % items.length].focus();
  };

  var coachSpeechMountedRef = React.useRef(true);
  var coachBionicHookRef = React.useRef(typeof window !== 'undefined' && typeof window.__alloUseBionic === 'function' ? window.__alloUseBionic : function () { return false; });
  var bionicOn = !!coachBionicHookRef.current();
  var bt = function (str) { return (bionicOn && typeof window !== 'undefined' && typeof window.__alloBionicReact === 'function' && typeof str === 'string') ? window.__alloBionicReact(str) : str; };
  var _rtState = React.useState(function () {
    try {
      return (typeof window !== 'undefined' && window.__alloReadingSettings && typeof window.__alloReadingSettings.get === 'function')
        ? ((window.__alloReadingSettings.get() || {}).readingTheme || 'default')
        : 'default';
    } catch (_) { return 'default'; }
  });
  var readingTheme = _rtState[0], setReadingTheme = _rtState[1];
  var _rsState = React.useState(function () {
    try {
      return typeof window !== 'undefined' && (
        (typeof window.__alloOpenReadingSettings === 'function' && !!(window.__alloReadingSettings && typeof window.__alloReadingSettings.get === 'function')) ||
        !!(window.AlloModules && window.AlloModules.UIFontLibrary && typeof window.AlloModules.UIFontLibrary.readingSettingsAvailable === 'function' && window.AlloModules.UIFontLibrary.readingSettingsAvailable())
      );
    } catch (_) { return false; }
  });
  var rsReady = _rsState[0], setRsReady = _rsState[1];
  var _spState = React.useState(false);
  var isSpeaking = _spState[0], setIsSpeaking = _spState[1];
  var speakingRef = React.useRef(false);
  var isCoachGlobalMuted = function () {
    if (typeof window === 'undefined') return false;
    if (typeof window.__alloIsGlobalMuted === 'function') { try { if (window.__alloIsGlobalMuted()) return true; } catch (_) {} }
    return !!(window.__alloMuted || window._alloGlobalMute || window._alloGlobalMuted);
  };
  var stopCoachSpeech = React.useCallback(function () {
    speakingRef.current = false;
    if (coachSpeechMountedRef.current) setIsSpeaking(false);
    try { if (typeof window !== 'undefined' && window.AlloSpeechPlayer && typeof window.AlloSpeechPlayer.stop === 'function') window.AlloSpeechPlayer.stop(); } catch (_) {}
    try { if (typeof window !== 'undefined' && window.speechSynthesis && typeof window.speechSynthesis.cancel === 'function') window.speechSynthesis.cancel(); } catch (_) {}
  }, []);
  React.useEffect(function () {
    if (!isOpen && speakingRef.current) stopCoachSpeech();
  }, [isOpen, stopCoachSpeech]);
  React.useEffect(function () {
    coachSpeechMountedRef.current = true;
    var syncRs = function () {
      try {
        if (typeof window !== 'undefined' && window.__alloReadingSettings && typeof window.__alloReadingSettings.get === 'function') {
          setReadingTheme((window.__alloReadingSettings.get() || {}).readingTheme || 'default');
        }
        var avail = typeof window !== 'undefined' && (
          (typeof window.__alloOpenReadingSettings === 'function' && !!(window.__alloReadingSettings && typeof window.__alloReadingSettings.get === 'function')) ||
          !!(window.AlloModules && window.AlloModules.UIFontLibrary && typeof window.AlloModules.UIFontLibrary.readingSettingsAvailable === 'function' && window.AlloModules.UIFontLibrary.readingSettingsAvailable())
        );
        setRsReady(avail);
      } catch (_) {}
    };
    var onMute = function () { if (isCoachGlobalMuted()) stopCoachSpeech(); };
    var onSpeechState = function (ev) {
      if (ev && ev.detail && ev.detail.speaking === false && speakingRef.current) {
        speakingRef.current = false;
        if (coachSpeechMountedRef.current) setIsSpeaking(false);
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
      coachSpeechMountedRef.current = false;
      if (typeof window !== 'undefined') {
        window.removeEventListener('alloflow:reading-settings-changed', syncRs);
        window.removeEventListener('alloflow:module-registry-changed', syncRs);
        window.removeEventListener('alloflow-mute-changed', onMute);
        window.removeEventListener('allo-speech-state', onSpeechState);
      }
      if (speakingRef.current) stopCoachSpeech();
    };
  }, [stopCoachSpeech]);
  var openCoachReadingSettings = function () {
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
  var toggleCoachSpeech = function () {
    if (speakingRef.current) { stopCoachSpeech(); return; }
    if (isCoachGlobalMuted()) return;
    // Strictly static FERPA-safe guidance: never speaks user questions, conversation history, or AI responses.
    var text = [
      copy('onboarding.panel_title', 'Hi! I’m AlloBot.'),
      copy('onboarding.panel_subtitle', 'Pick the option that best fits how you’ll use AlloFlow today.'),
      copy('onboarding.listen_guide', 'You can pick a starting role, launch the guided tour, or open Ask AlloBot for general questions without typing student data.'),
    ].join(' ');
    speakingRef.current = true;
    setIsSpeaking(true);
    try {
      if (typeof window !== 'undefined' && window.AlloSpeechPlayer && typeof window.AlloSpeechPlayer.speak === 'function') {
        var p = window.AlloSpeechPlayer.speak(text, {
          onEnd: function () { speakingRef.current = false; if (coachSpeechMountedRef.current) setIsSpeaking(false); },
          onError: function () { speakingRef.current = false; if (coachSpeechMountedRef.current) setIsSpeaking(false); },
        });
        if (p && typeof p.then === 'function') {
          p.then(function () { speakingRef.current = false; if (coachSpeechMountedRef.current) setIsSpeaking(false); }).catch(function () { speakingRef.current = false; if (coachSpeechMountedRef.current) setIsSpeaking(false); });
        }
        return;
      }
      if (typeof window !== 'undefined' && window.speechSynthesis && typeof window.SpeechSynthesisUtterance === 'function') {
        window.speechSynthesis.cancel();
        var u = new window.SpeechSynthesisUtterance(text);
        u.onend = function () { speakingRef.current = false; if (coachSpeechMountedRef.current) setIsSpeaking(false); };
        u.onerror = function () { speakingRef.current = false; if (coachSpeechMountedRef.current) setIsSpeaking(false); };
        (function(_u){try{if(typeof window!=="undefined"){if((typeof window.__alloIsGlobalMuted==="function"&&window.__alloIsGlobalMuted())||window._alloGlobalMute===true||window._alloGlobalMuted===true||window.__alloFlowMuted===true||window.__alloSoundMuted===true||(typeof window.__alloIsTtsOff==="function"&&window.__alloIsTtsOff())||(typeof window.__alloIsTtsDisabled==="function"&&window.__alloIsTtsDisabled())){try{if(_u&&typeof _u.onend==="function")_u.onend();}catch(_){}return;}try{var _rc=window.localStorage&&window.localStorage.getItem("alloflow_ai_config");if(_rc){var _pc=JSON.parse(_rc,function(k,v){return(k==="__proto__"||k==="constructor"||k==="prototype")?undefined:v;});if(_pc&&_pc.ttsProvider==="off"){try{if(_u&&typeof _u.onend==="function")_u.onend();}catch(_){}return;}}}catch(_){}if(_u){if(!_u.lang||!/^[a-z]{2,3}(?:-[a-z0-9]{2,8})*$/i.test(String(_u.lang))){var _dl=(typeof document!=="undefined"&&document.documentElement&&document.documentElement.lang)||"en";_u.lang=/^[a-z]{2,3}(?:-[a-z0-9]{2,8})*$/i.test(_dl)?_dl:"en";}if(typeof window.__alloVoiceVolume==="number"&&isFinite(window.__alloVoiceVolume))_u.volume=Math.max(0,Math.min(1,window.__alloVoiceVolume));if(typeof window.__alloPlaybackRate==="number"&&isFinite(window.__alloPlaybackRate)&&window.__alloPlaybackRate>0)_u.rate=Math.max(0.5,Math.min(2,window.__alloPlaybackRate));}}}catch(_){}window.speechSynthesis.speak(_u);})(u);
        return;
      }
    } catch (_) {}
    speakingRef.current = false;
    if (coachSpeechMountedRef.current) setIsSpeaking(false);
  };
  var canOpenCoachReadingSettings = rsReady || (typeof window !== 'undefined' && (typeof window.__alloOpenReadingSettings === 'function' || !!(window.AlloModules && window.AlloModules.UIFontLibrary && typeof window.AlloModules.UIFontLibrary.readingSettingsAvailable === 'function' && window.AlloModules.UIFontLibrary.readingSettingsAvailable())));

  var handleResetConversation = function () {
    if (!confirmReset) {
      setConfirmReset(true);
      return;
    }
    handleCancel();
    setConfirmReset(false);
    var ao = window.AlloOnboarding;
    if (ao && typeof ao.resetCoachConversation === 'function') {
      try { ao.resetCoachConversation({ resetCounter: false }); } catch (_) {}
    }
    setConversation([]);
    setCoachError(null);
    setLastChips([]);
    refreshCoachState();
  };

  // Action chip dispatcher — handles pick_mode (closes panel + pickMode),
  // start_tour (closes panel + setRunTour), open_help (collapses chat),
  // open_link (no-op for now; placeholder for future AI Backend Settings).
  var handleChipClick = function (chip) {
    if (!chip || !chip.kind) return;
    if (chip.kind === 'pick_mode') {
      var k = chip.key;
      if (!k) return;
      closePanel();
      if (pickMode) {
        try { pickMode(k); } catch (_) {}
      }
      return;
    }
    if (chip.kind === 'start_tour') {
      closePanel();
      if (typeof setRunTour === 'function') setRunTour(true);
      return;
    }
    if (chip.kind === 'open_help') {
      setChatExpanded(false);
      setCoachError(null);
      return;
    }
    if (chip.kind === 'open_link') {
      // Reserved for future — close the panel and let the host decide.
      closePanel();
      return;
    }
  };

  // Chip label — host overrides for pick_mode via t() to stay i18n-consistent.
  var chipLabel = function (chip) {
    if (chip.kind === 'pick_mode') {
      // Role-door chips reuse the Launch Pad door labels.
      var door = modes.filter(function (m) { return m.key === chip.key; })[0];
      if (roleDoors && door) return door.title;
      if (roleDoors && chip.key === 'full') return copy('launch_pad.teacher_full_link', 'Open the full workspace instead');
      var titleKey = 'launch_pad.' + chip.key + '_title';
      var label = t(titleKey);
      if (!label || label === titleKey) {
        var fallback = {
          full: 'Full Workspace', guided: 'Guided Mode',
          learning_tools: 'Learning Tools', educator: 'Educator Tools',
        };
        label = Object.prototype.hasOwnProperty.call(fallback, chip.key) ? fallback[chip.key] : chip.key;
      }
      return label;
    }
    if (chip.kind === 'start_tour')
      return t('onboarding.start_tour_cta') || 'Start the tour';
    if (chip.kind === 'open_help')
      return t('onboarding.show_offline_help') || 'Show offline help';
    if (chip.kind === 'open_link')
      return t('onboarding.open_settings') || 'Open settings';
    return '';
  };

  // The 4 LaunchPad modes. Title + description draw from the same i18n keys
  // LaunchPad itself uses (so any future lang-pack work flows through here too).
  // "Best if..." is hand-written guidance for 0-familiarity users — these are
  // new keys (onboarding.*_best_if); the t() fallback renders the English when
  // the lang pack hasn't been translated yet.
  // Role-door hosts: describe the doors the Launch Pad shows, with its own keys,
  // so labels match it in every language.
  var teacherPrefersFull = false;
  try { teacherPrefersFull = window.localStorage.getItem('alloflow_teacher_workspace') === 'full'; } catch (_) {}
  var guidedBestIf = copy('onboarding.guided_best_if', 'Best if you’re brand new and want a calmer interface that holds your hand at each step.');
  var fullBestIf = copy('onboarding.full_best_if', 'Best if you want full control and you’re comfortable exploring on your own.');
  var modes = roleDoors ? [
    {
      key: 'teacher',
      icon: '\u{1F9D1}‍\u{1F3EB}',
      title: copy('roles.teacher', 'Teacher'),
      desc: teacherPrefersFull
        ? copy('launch_pad.teacher_return_full', 'Create and adapt lessons in your full workspace.')
        : copy('launch_pad.teacher_guided_desc', 'Create and adapt lessons with step-by-step guidance.'),
      bestIf: teacherPrefersFull ? fullBestIf : guidedBestIf,
      alt: (teacherPrefersFull
        ? copy('launch_pad.teacher_guided_link', 'Open Guided Mode instead')
        : copy('launch_pad.teacher_full_link', 'Open the full workspace instead')) + ': ' + (teacherPrefersFull ? guidedBestIf : fullBestIf),
    },
    {
      key: 'student',
      icon: '\u{1F392}',
      title: copy('roles.student', 'Student'),
      desc: copy('launch_pad.student_desc', 'Join your class or explore learning activities.'),
      bestIf: copy('onboarding.student_best_if', 'Best if you’re a student, with or without a class code from your teacher.'),
    },
    {
      key: 'family',
      icon: '\u{1F3E0}',
      title: copy('launch_pad.door_family', 'Family'),
      desc: copy('launch_pad.door_family_desc', 'Support your child\'s reading at home.'),
      bestIf: copy('onboarding.family_best_if', 'Best if you’re a parent or caregiver helping a child read at home.'),
    },
    {
      key: 'specialist',
      icon: '\u{1F4CB}',
      title: copy('launch_pad.professional_tools', 'Professional tools'),
      desc: copy('launch_pad.professional_tools_desc', 'BehaviorLens, Report Writer, and tools for school support professionals.'),
      bestIf: copy('onboarding.specialist_best_if', 'Best if you’re a school psychologist, counselor, or other support professional.'),
    },
    {
      key: 'adult',
      icon: '\u{1F4DA}',
      title: copy('launch_pad.learn_independently', 'Learn independently'),
      desc: '',
      bestIf: copy('onboarding.independent_best_if', 'Best if you’re an adult learning on your own, for example for a course or a licensing exam.'),
    },
  ] : [
    {
      key: 'full',
      icon: '\u{1F680}',
      title: t('launch_pad.full_title') || 'Full AlloFlow',
      desc:  t('launch_pad.full_desc')  || 'All AlloFlow features unlocked. Full power-user surface.',
      bestIf: t('onboarding.full_best_if') ||
        'Best if you want full control and you’re comfortable exploring on your own.',
    },
    {
      key: 'guided',
      icon: '\u{1F9ED}',
      title: t('launch_pad.guided_title') || 'Guided Mode',
      desc:  t('launch_pad.guided_desc')  || 'A simpler, step-by-step interface that walks you through each task.',
      bestIf: t('onboarding.guided_best_if') ||
        'Best if you’re brand new and want a calmer interface that holds your hand at each step.',
    },
    {
      key: 'learning_tools',
      icon: '\u{1F9E0}',
      title: t('launch_pad.learning_tools_title') || 'Learning Tools',
      desc:  t('launch_pad.learning_tools_desc')  || 'STEAM Lab, StoryForge, SEL Hub, Research Hub & more — explore, create, investigate, and grow.',
      bestIf: t('onboarding.learning_tools_best_if') ||
        'Best if you’re a student or independent learner who wants to jump into activities right away.',
    },
    {
      key: 'educator',
      icon: '\u{1F6E0}\u{FE0F}',
      title: t('launch_pad.educator_tools_title') || 'Educator Tools',
      desc:  t('launch_pad.educator_tools_desc')  || 'BehaviorLens, Report Writer, and professional clinical tools — password protected.',
      bestIf: t('onboarding.educator_best_if') ||
        'Best if you’re a teacher, clinician, or school psychologist on a password-protected workstation.',
    },
  ];

  var starterPrompts = roleDoors ? [
    copy('onboarding.starter_role_teacher', 'Which workspace fits a first-time teacher?'),
    copy('onboarding.starter_role_student', 'How do students join a class?'),
    copy('onboarding.starter_role_offline', 'What works offline without AI?'),
  ] : [
    copy('onboarding.starter_mode_guided', 'What is the difference between Guided and Full mode?'),
    copy('onboarding.starter_mode_learning', 'Which tools are best for independent students?'),
    copy('onboarding.starter_mode_offline', 'What works offline without AI?'),
  ];

  var applyStarterPrompt = function (promptText) {
    setInputText(promptText);
    setCoachError(null);
    if (inputRef.current && typeof inputRef.current.focus === 'function') {
      try { inputRef.current.focus(); } catch (_) {}
    }
  };

  // Toggle handler — flips per-feature opt-in and (when turning ON) speaks
  // a tiny confirmation cue. The cue serves two purposes:
  //   1. UX: the user gets immediate confirmation TTS works on this device.
  //   2. Browser: the iOS Safari pre-gesture-unlock requirement is consumed
  //      inside this very click handler, so subsequent speak() calls within
  //      the same session are eligible to fire from useEffects later.
  var toggleTTS = function () {
    var next = !ttsEnabled;
    var ao = window.AlloOnboarding;
    if (ao && typeof ao.setOnboardingTTSEnabled === 'function') {
      try { ao.setOnboardingTTSEnabled(next); } catch (_) {}
    }
    setTtsEnabled(next);
    if (next && !globalMuted && ao && typeof ao.speak === 'function') {
      try { ao.speak(t('onboarding.tts_test_cue') || 'Voice on. I will read help out loud.'); } catch (_) {}
    } else if (!next && ao && typeof ao.cancel === 'function') {
      try { ao.cancel(); } catch (_) {}
    }
  };

  var openTour = function () {
    closePanel();
    var ao = window.AlloOnboarding;
    if (ao && typeof ao.isOnboardingTTSEnabled === 'function' && ao.isOnboardingTTSEnabled()) {
      try { ao.speak(t('onboarding.tour_starting_speech') || 'Starting the tour.'); } catch (_) {}
    }
    if (typeof setRunTour === 'function') setRunTour(true);
  };

  return (
    <React.Fragment>
      {/* Floating launcher — anchored bottom-right, visible whenever LaunchPad renders.
          z-index sits above LaunchPad content but below the panel overlay (9100). */}
      {!isOpen && (
        <button
          ref={launcherRef}
          type="button"
          onClick={function () { setIsOpen(true); }}
          aria-label={t('onboarding.ask_allobot_aria') || 'Open AlloBot onboarding help'}
          data-help-key="onboarding_ask_allobot_button"
          data-onboarding-coach="true"
          className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-700 focus-visible:ring-offset-2"
          style={{
            position: props.embedded ? 'relative' : 'fixed', bottom: props.embedded ? undefined : '24px', insetInlineEnd: props.embedded ? undefined : '24px', zIndex: 9000,
            minHeight: '44px', padding: '10px 20px', borderRadius: '999px',
            backgroundColor: '#4338ca',
            backgroundImage: 'linear-gradient(135deg, #7c3aed 0%, #4338ca 100%)',
            color: '#fff', border: 'none', fontWeight: 700, fontSize: '14px',
            cursor: 'pointer',
            boxShadow: '0 6px 16px rgba(124,58,237,0.45)',
            display: 'flex', alignItems: 'center', gap: '8px',
            transition: (typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) ? 'none' : 'transform 0.15s, box-shadow 0.15s',
          }}
          onMouseDown={function (e) {
            var reduce = typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            if (!reduce) e.currentTarget.style.transform = 'scale(0.97)';
          }}
          onMouseUp={function (e) { e.currentTarget.style.transform = 'scale(1)'; }}
          onMouseLeave={function (e) { e.currentTarget.style.transform = 'scale(1)'; }}
        >
          <span aria-hidden="true">{'\u{1F916}'}</span>
          <span>{t('onboarding.ask_allobot_label') || 'Not sure? Ask AlloBot'}</span>
        </button>
      )}

      {/* Panel overlay — centered modal with the TTS toggle, 4 mode cards, and tour CTA. */}
      {isOpen && (
        <div
          role="presentation"
          aria-hidden={showConsent ? 'true' : undefined}
          inert={showConsent ? '' : undefined}
          data-help-key="onboarding_panel"
          data-onboarding-coach="true"
          style={{
            position: 'fixed', inset: 0, zIndex: 9100,
            background: 'rgba(15,23,42,0.7)', backdropFilter: 'blur(4px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px',
          }}
          onMouseDown={function (e) { if (e.target && typeof e.target.closest === 'function' && e.target.closest('[data-allo-reading-settings]')) return; backdropDownRef.current = e.target === e.currentTarget; }}
          onClick={function (e) { if (e.target && typeof e.target.closest === 'function' && e.target.closest('[data-allo-reading-settings]')) return; var shouldClose = backdropDownRef.current && e.target === e.currentTarget; backdropDownRef.current = false; if (shouldClose) closePanel(); }}
        >
          <div
            ref={panelRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-labelledby="onboarding-panel-title"
            aria-describedby="onboarding-panel-description"
            data-reading-theme={readingTheme && readingTheme !== 'default' ? readingTheme : undefined}
            onClick={function (e) { e.stopPropagation(); }}
            style={{
              background: '#fff', borderRadius: '20px',
              maxWidth: '720px', width: '100%',
              maxHeight: '90vh', overflowY: 'auto',
              textAlign: 'start',
              boxShadow: '0 25px 60px rgba(0,0,0,0.35)',
            }}
          >
            {/* Header — purple gradient to match the AlloBot brand chrome */}
            <div style={{
              padding: '18px 22px',
              backgroundColor: '#4338ca',
              backgroundImage: 'linear-gradient(135deg, #7c3aed 0%, #4338ca 100%)',
              color: '#fff',
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              borderRadius: '20px 20px 0 0',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <span style={{ fontSize: '32px' }} aria-hidden="true">{'\u{1F916}'}</span>
                <div>
                  <h2 id="onboarding-panel-title" style={{ margin: 0, fontSize: '18px', fontWeight: 800 }}>
                    {t('onboarding.panel_title') || 'Hi! I’m AlloBot.'}
                  </h2>
                  <p id="onboarding-panel-description" style={{ margin: '2px 0 0', fontSize: '12px', color: '#eef2ff' }}>
                    {bt(t('onboarding.panel_subtitle') ||
                      'Pick the option that best fits how you’ll use AlloFlow today.')}
                  </p>
                </div>
              </div>
              <div data-onboarding-header-actions="true" onKeyDown={handleCoachRovingKeyDown} style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
                {canOpenCoachReadingSettings && (
                  <button
                    type="button"
                    data-onboarding-reading-settings="true"
                    data-help-key="onboarding_reading_settings"
                    aria-haspopup="dialog"
                    onClick={openCoachReadingSettings}
                    aria-label={copy('reading_settings.title', 'Reading settings')}
                    title={copy('reading_settings.title', 'Reading settings')}
                    className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-indigo-700"
                    style={{
                      background: 'rgba(255,255,255,0.18)', color: '#fff',
                      border: '1px solid rgba(255,255,255,0.35)',
                      borderRadius: '8px', padding: '6px 10px',
                      minWidth: '44px', minHeight: '44px',
                      cursor: 'pointer', fontSize: '12px', fontWeight: 700,
                    }}
                  ><span aria-hidden="true">Aa</span></button>
                )}
                <button
                  type="button"
                  data-onboarding-listen="true"
                  data-help-key="onboarding_listen"
                  aria-pressed={isSpeaking}
                  onClick={toggleCoachSpeech}
                  className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-indigo-700"
                  style={{
                    background: isSpeaking ? '#ffffff' : 'rgba(255,255,255,0.18)',
                    color: isSpeaking ? '#312e81' : '#fff',
                    border: '1px solid rgba(255,255,255,0.35)',
                    borderRadius: '8px', padding: '6px 12px',
                    minHeight: '44px',
                    cursor: 'pointer', fontSize: '12px', fontWeight: 700,
                  }}
                >{isSpeaking ? copy('common.stop', 'Stop') : copy('common.listen', 'Listen')}</button>
                <button
                  type="button"
                  onClick={closePanel}
                  aria-label={t('common.close') || 'Close'}
                  className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-indigo-700"
                  style={{
                    background: 'rgba(255,255,255,0.18)', color: '#fff',
                    border: '1px solid rgba(255,255,255,0.3)',
                    borderRadius: '8px', padding: '6px 12px',
                    minWidth: '44px', minHeight: '44px',
                    cursor: 'pointer', fontSize: '14px', fontWeight: 700,
                  }}
                >{'✕'}</button>
              </div>
            </div>

            {/* Body */}
            <div style={{ padding: '18px 22px', display: 'flex', flexDirection: 'column', gap: '12px' }}>

              {/* Tier 2 — TTS toggle row.
                  Placement (above mode cards, below subtitle) per the a11y
                  reviewer: doesn't compete with the close button (header) and
                  isn't cropped on small viewports (footer). Honest sub-label
                  tells AT users to leave it OFF. */}
              <div
                data-help-key="onboarding_tts_row"
                style={{
                  padding: '12px 14px', borderRadius: '12px',
                  border: '1px solid #e2e8f0', background: '#f8fafc',
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  gap: '12px',
                }}
              >
                <div style={{ flex: 1, minWidth: 0 }}>
                  <label htmlFor="allobot-tts-toggle" style={{
                    margin: 0, fontSize: '13px', fontWeight: 700, color: '#1e293b',
                    display: 'block', cursor: 'pointer',
                  }}>
                    <span aria-hidden="true">{'\u{1F50A} '}</span>
                    {t('onboarding.tts_toggle_label') || 'Read help aloud'}
                  </label>
                  <p style={{ margin: '2px 0 0', fontSize: '12px', color: '#475569', lineHeight: 1.45 }}>
                    {globalMuted
                      ? (t('onboarding.tts_unavailable_globally_muted') ||
                         'Sound is muted globally. Un-mute in the main toolbar to hear AlloBot.')
                      : (t('onboarding.tts_toggle_sublabel') ||
                         'Off by default. If you use a screen reader, leave this off — your reader already reads this panel.')}
                  </p>
                </div>
                <button
                  id="allobot-tts-toggle"
                  type="button"
                  role="switch"
                  aria-checked={ttsEnabled}
                  aria-label={t('onboarding.tts_toggle_label') || 'Read help aloud'}
                  onClick={toggleTTS}
                  className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-700 focus-visible:ring-offset-2 rounded-full"
                  style={{
                    flexShrink: 0,
                    display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                    minWidth: '48px', minHeight: '44px',
                    border: 'none', background: 'transparent', cursor: 'pointer', padding: '9px 0',
                  }}
                >
                  <span
                    aria-hidden="true"
                    style={{
                      display: 'block', position: 'relative',
                      width: '48px', height: '26px', borderRadius: '999px',
                      background: ttsEnabled ? '#15803d' : '#64748b',
                      transition: (typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) ? 'none' : 'background 0.15s',
                    }}
                  >
                    <span
                      style={{
                        position: 'absolute',
                        top: '3px', left: ttsEnabled ? '25px' : '3px',
                        width: '20px', height: '20px', borderRadius: '50%',
                        background: '#fff',
                        transition: (typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) ? 'none' : 'left 0.15s',
                        boxShadow: '0 1px 3px rgba(0,0,0,0.25)',
                      }}
                    />
                  </span>
                </button>
              </div>

              {/* Mode cards */}
              {modes.map(function (m) {
                var isProtectedMode = (m.key === 'educator' || m.key === 'specialist');
                return (
                  <div key={m.key}
                    data-help-key={'onboarding_mode_' + m.key}
                    style={{
                      border: '1px solid #e2e8f0', borderRadius: '14px', padding: '14px',
                      background: '#fafafa',
                      display: 'flex', alignItems: 'flex-start', gap: '14px', flexWrap: 'wrap',
                    }}>
                    <span style={{ fontSize: '34px', flexShrink: 0, lineHeight: 1 }} aria-hidden="true">
                      {m.icon}
                    </span>
                    <div style={{ flex: '1 1 240px', minWidth: 0 }}>
                      <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 800, color: '#1e293b' }}>
                        {m.title}
                      </h3>
                      {m.desc ? (
                        <p style={{ margin: '4px 0 6px', fontSize: '12px', color: '#475569', lineHeight: 1.5 }}>
                          {m.desc}
                        </p>
                      ) : null}
                      <p style={{
                        margin: m.desc ? 0 : '4px 0 0', fontSize: '12px', color: '#6d28d9',
                        fontWeight: 700, lineHeight: 1.45,
                      }}>
                        <span aria-hidden="true">{'\u{1F4A1} '}</span>
                        {m.bestIf}
                      </p>
                      {m.alt ? (
                        <p data-coach-alt="" style={{ margin: '6px 0 0', fontSize: '12px', color: '#475569', lineHeight: 1.45 }}>
                          <span aria-hidden="true">{'↪ '}</span>
                          {m.alt}
                        </p>
                      ) : null}
                    </div>
                    {pickMode && (
                      <button
                        type="button"
                        data-coach-pick-mode={m.key}
                        aria-label={copy('onboarding.choose_mode_prefix', 'Choose') + ' ' + m.title + (isProtectedMode ? ' (' + copy('onboarding.password_protected', 'password-protected') + ')' : '')}
                        onClick={function () {
                          closePanel();
                          try { pickMode(m.key); } catch (_) {}
                        }}
                        className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-700 focus-visible:ring-offset-2"
                        style={{
                          minHeight: '44px', padding: '8px 14px', borderRadius: '999px',
                          background: '#fff', border: '1px solid #c4b5fd',
                          color: '#5b21b6', fontWeight: 700, fontSize: '12px',
                          cursor: 'pointer', whiteSpace: 'nowrap', flexShrink: 0,
                          alignSelf: 'center',
                          display: 'inline-flex', alignItems: 'center', gap: '6px',
                        }}
                      >
                        <span>{copy('onboarding.choose_mode_cta', 'Choose')}</span>
                        {isProtectedMode && (
                          <span aria-hidden="true" style={{ fontSize: '12px' }}>{'\u{1F510}'}</span>
                        )}
                      </button>
                    )}
                  </div>
                );
              })}

              {/* Tour CTA — only fires if setRunTour was actually wired by the host */}
              {typeof setRunTour === 'function' && (
                <div
                  data-help-key="onboarding_tour_cta"
                  style={{
                    marginTop: '6px', padding: '14px', borderRadius: '14px',
                    background: 'linear-gradient(135deg, #fef3c7 0%, #fef9c3 100%)',
                    border: '1px solid #fbbf24',
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    gap: '12px', flexWrap: 'wrap',
                  }}
                >
                  <div style={{ flex: 1, minWidth: '200px' }}>
                    <p style={{ margin: 0, fontSize: '13px', fontWeight: 700, color: '#78350f' }}>
                      {t('onboarding.tour_offer_title') || 'Want me to show you around first?'}
                    </p>
                    <p style={{ margin: '3px 0 0', fontSize: '12px', color: '#78350f' }}>
                      {t('onboarding.tour_offer_desc') ||
                        'I’ll walk you through the workspace before you choose.'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={openTour}
                    className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-900 focus-visible:ring-offset-2"
                    style={{
                      minHeight: '44px', padding: '10px 18px', borderRadius: '999px',
                      background: '#b45309', color: '#fff', border: 'none',
                      fontWeight: 800, fontSize: '13px', cursor: 'pointer',
                      boxShadow: '0 2px 6px rgba(217,119,6,0.45)',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    <span aria-hidden="true">{'\u{1F3AF} '}</span>
                    {t('onboarding.start_tour_cta') || 'Start the tour'}
                  </button>
                </div>
              )}

              {/* ════════════════════════════════════════════════════════
                  Tier 3 — "Have a question? Ask AlloBot" expandable
                  disclosure. Lives below the tour CTA so users who only want
                  to pick a mode aren't visually overwhelmed. Default open on
                  ≥ 600px, collapsed on mobile.
                  ════════════════════════════════════════════════════════ */}
              <div
                data-help-key="onboarding_coach_chat"
                style={{
                  marginTop: '4px', borderRadius: '14px',
                  border: '1px solid #e2e8f0', background: '#fff',
                  overflow: 'hidden',
                }}
              >
                <button
                  type="button"
                  onClick={function () { setChatExpanded(!chatExpanded); }}
                  aria-expanded={chatExpanded}
                  aria-controls="onboarding-coach-qa-body"
                  className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-violet-700"
                  style={{
                    width: '100%', minHeight: '44px', padding: '12px 14px', textAlign: 'start',
                    border: 'none', background: 'transparent', cursor: 'pointer',
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    gap: '8px',
                  }}
                >
                  <span style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                    <span aria-hidden="true" style={{ fontSize: '20px' }}>{'\u{1F4AC}'}</span>
                    <span style={{ fontSize: '13px', fontWeight: 800, color: '#1e293b' }}>
                      {t('onboarding.coach_ask_disclosure') || 'Have a question? Ask AlloBot'}
                    </span>
                    {conversation.length > 0 && (
                      <span
                        data-coach-message-count={conversation.length}
                        style={{
                          fontSize: '12px', fontWeight: 700, color: '#5b21b6',
                          background: '#f5f3ff', border: '1px solid #ddd6fe',
                          borderRadius: '999px', padding: '1px 8px',
                        }}
                      >
                        {conversation.length + ' ' + (conversation.length === 1
                          ? copy('onboarding.message_singular', 'message')
                          : copy('onboarding.message_plural', 'messages'))}
                      </span>
                    )}
                  </span>
                  <span aria-hidden="true" style={{
                    fontSize: '12px', color: '#6d28d9', fontWeight: 700,
                    transform: chatExpanded ? 'rotate(180deg)' : 'rotate(0)',
                    transition: (typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) ? 'none' : 'transform 0.15s',
                  }}>{'▾'}</span>
                </button>

                {chatExpanded && (
                  <div id="onboarding-coach-qa-body" style={{ padding: '0 14px 14px' }}>
                    {/* Coach unavailable — non-Gemini backend or missing callGemini */}
                    {!coachAvailable && (
                      typeof window !== 'undefined' && typeof window.AlloAiSetupNotice === 'function'
                        ? React.createElement('div', { style: { marginBottom: '10px' } }, React.createElement(window.AlloAiSetupNotice, { t: t, kind: 'text' }))
                        : (
                          <div style={{
                            marginBottom: '10px', padding: '10px 12px', borderRadius: '10px',
                            background: '#fff7ed', border: '1px solid #fb923c',
                            fontSize: '12px', color: '#9a3412', lineHeight: 1.5,
                          }}>
                            <strong>{t('onboarding.coach_no_backend_title') || 'AlloBot Coach needs Google Gemini.'}</strong>
                            <br />
                            {t('onboarding.coach_no_backend_body') ||
                              'Switch your AI backend to Google Gemini in Settings, or use the static help cards above.'}
                          </div>
                        )
                    )}

                    {/* Conversation pane */}
                    {coachAvailable && conversation.length > 0 && (
                      <div role="log"
                        ref={chatPaneRef}
                        onScroll={function (e) {
                          var el = e.currentTarget;
                          wasNearBottomRef.current = (el.scrollHeight - el.scrollTop - el.clientHeight) < 40;
                        }}
                        aria-live="polite"
                        aria-label={t('onboarding.coach_conversation_aria') || 'AlloBot conversation'}
                        style={{
                          marginBottom: '10px', maxHeight: '260px', overflowY: 'auto',
                          padding: '4px 2px', display: 'flex', flexDirection: 'column', gap: '8px',
                        }}
                      >
                        {conversation.map(function (m, idx) {
                          var isUser = m.role === 'user';
                          return (
                            <div key={idx} style={{
                              display: 'flex',
                              justifyContent: isUser ? 'flex-end' : 'flex-start',
                            }}>
                              <div style={{
                                maxWidth: '85%', padding: '8px 12px', borderRadius: '14px',
                                fontSize: '12px', lineHeight: 1.5,
                                background: isUser ? '#f1f5f9' : '#f5f3ff',
                                color: isUser ? '#0f172a' : '#3b0764',
                                border: isUser ? '1px solid #e2e8f0' : '1px solid #ddd6fe',
                                borderTopRightRadius: isUser ? '4px' : '14px',
                                borderTopLeftRadius: isUser ? '14px' : '4px',
                                whiteSpace: 'pre-wrap', wordBreak: 'break-word',
                              }}>
                                {m.text}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {/* Thinking indicator — 3 phases. Single AlloBot bubble; Cancel button stays outside aria-live. */}
                    {coachAvailable && inFlight && (
                      <div
                        style={{
                          marginBottom: '10px', display: 'flex',
                          justifyContent: 'flex-start',
                        }}
                      >
                        <div style={{
                          maxWidth: '85%', padding: '10px 14px', borderRadius: '14px',
                          background: '#f5f3ff', border: '1px solid #ddd6fe',
                          fontSize: '12px', color: '#3b0764', lineHeight: 1.5,
                          borderTopLeftRadius: '4px',
                        }}>
                          <div aria-live="polite" aria-busy="true" aria-atomic="true">
                            <span aria-hidden="true" style={{ display: 'inline-block', marginInlineEnd: '6px' }}>
                              {'\u{1F916}'}
                            </span>
                            <span style={{ fontWeight: 700 }}>
                              {t('onboarding.coach_thinking') || 'AlloBot is thinking…'}
                            </span>
                            {thinkingPhase >= 1 && (
                              <div style={{ marginTop: '4px', fontSize: '12px', color: '#6d28d9' }}>
                                {t('onboarding.coach_thinking_long') ||
                                  'Still working — Gemini is taking a moment.'}
                              </div>
                            )}
                          </div>
                          {thinkingPhase >= 2 && (
                            <button
                              type="button"
                              onClick={handleCancel}
                              style={{
                                marginTop: '6px', padding: '8px 14px', minHeight: '44px', borderRadius: '999px',
                                background: '#fff', border: '1px solid #d4d4d8',
                                color: '#3f3f46', fontSize: '12px', fontWeight: 700,
                                cursor: 'pointer',
                              }}
                            >
                              {t('onboarding.coach_cancel') || 'Cancel'}
                            </button>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Action chips — from the latest bot reply or error */}
                    {coachAvailable && !inFlight && coachError && (
                      <div style={{
                        marginBottom: '10px', padding: '10px 12px', borderRadius: '10px',
                        background: '#fef2f2', border: '1px solid #fca5a5',
                        fontSize: '12px', color: '#7f1d1d', lineHeight: 1.5,
                      }}>
                        <strong>{(function () {
                          var r = coachError.reason;
                          if (r === 'consent_required') return t('onboarding.coach_consent_required') || 'Consent required.';
                          if (r === 'no_compatible_backend') return t('onboarding.coach_no_backend') || 'AlloBot Coach needs Google Gemini.';
                          if (r === 'network') return t('onboarding.coach_network_error') || 'Network problem.';
                          if (r === 'rate_limit_session') return t('onboarding.coach_rate_limit') || "You've used today's coach quota.";
                          if (r === 'rate_limit_cooldown') return t('onboarding.coach_cooldown') || 'One moment…';
                          if (r === 'rate_limit_upstream') return t('onboarding.coach_upstream') || 'AlloBot is taking a quick breather.';
                          if (r === 'pii_detected' || r === 'pii_high_risk') return t('onboarding.coach_pii') || 'Looks like student data.';
                          if (r === 'safety_blocked') return t('onboarding.coach_safety') || 'Cannot answer that.';
                          if (r === 'injection') return t('onboarding.coach_injection') || 'Can only help with onboarding.';
                          if (r === 'input_too_long') return t('onboarding.coach_too_long') || 'Question too long.';
                          if (r === 'off_topic') return t('onboarding.coach_off_topic') || 'Off topic.';
                          return t('onboarding.coach_error') || 'Something went wrong.';
                        })()}</strong>
                        {coachError.answer ? (<div style={{ marginTop: '4px' }}>{coachError.answer}</div>) : null}
                        {coachError.reason === 'network' && (
                          <button
                            type="button"
                            onClick={function () { if (inputText.trim()) doSend(inputText.trim()); }}
                            style={{
                              marginTop: '6px', padding: '8px 14px', minHeight: '44px', borderRadius: '999px',
                              background: '#fff', border: '1px solid #fca5a5',
                              color: '#7f1d1d', fontSize: '12px', fontWeight: 700,
                              cursor: 'pointer',
                            }}
                          >
                            {t('onboarding.coach_retry') || 'Try again'}
                          </button>
                        )}
                      </div>
                    )}

                    {/* Action chips from the latest bot reply */}
                    {coachAvailable && !inFlight && lastChips.length > 0 && (
                      <div data-coach-action-chips="true" onKeyDown={handleCoachRovingKeyDown} style={{
                        marginBottom: '10px', display: 'flex', flexWrap: 'wrap', gap: '8px',
                      }}>
                        {lastChips.map(function (chip, ci) {
                          var label = chipLabel(chip);
                          if (!label) return null;
                          var isEducator = (chip.kind === 'pick_mode' && chip.key === 'educator');
                          return (
                            <button
                              key={ci}
                              type="button"
                              onClick={function () { handleChipClick(chip); }}
                              aria-label={label + (isEducator ? ' (password-protected)' : '')}
                              style={{
                                padding: '8px 14px', borderRadius: '999px',
                                background: '#fff', border: '1px solid #c4b5fd',
                                color: '#5b21b6', fontSize: '12px', fontWeight: 700,
                                cursor: 'pointer',
                                minHeight: '44px',
                                display: 'inline-flex', alignItems: 'center', gap: '6px',
                              }}
                            >
                              <span aria-hidden="true">
                                {chip.kind === 'pick_mode' ? '\u{1F9ED}' :
                                 chip.kind === 'start_tour' ? '\u{1F3AF}' :
                                 chip.kind === 'open_help' ? '\u{1F4DA}' : '\u{1F517}'}
                              </span>
                              <span>{label}</span>
                              {isEducator && (
                                <span aria-hidden="true" style={{ fontSize: '12px' }}>
                                  {'\u{1F510}'}
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {/* Live PII warning banner */}
                    {coachAvailable && scrubPreview.flags.length > 0 && (
                      <div
                        role="alert"
                        style={{
                          marginBottom: '10px', padding: '10px 12px', borderRadius: '10px',
                          background: scrubPreview.riskLevel === 'high' ? '#fef2f2' : '#fefce8',
                          border: '1px solid ' + (scrubPreview.riskLevel === 'high' ? '#fca5a5' : '#fde047'),
                          fontSize: '12px',
                          color: scrubPreview.riskLevel === 'high' ? '#7f1d1d' : '#713f12',
                          lineHeight: 1.5,
                        }}
                      >
                        <strong>
                          <span aria-hidden="true">{'\u{26A0}\u{FE0F} '}</span>
                          {scrubPreview.riskLevel === 'high'
                            ? (t('onboarding.coach_pii_high_warn') || 'Looks like student data.')
                            : (t('onboarding.coach_pii_low_warn') || 'Looks like a real name.')}
                        </strong>
                        <div style={{ marginTop: '3px' }}>
                          {scrubPreview.riskLevel === 'high'
                            ? (t('onboarding.coach_pii_high_advice') ||
                               'AlloBot will scrub this before sending. To send anyway, rephrase without identifiers.')
                            : (t('onboarding.coach_pii_low_advice') ||
                               'AlloBot can scrub the name before sending, or you can send as typed.')}
                        </div>
                      </div>
                    )}

                    {/* Starter prompt chips — shown before the first message so new users have safe, privacy-clean examples */}
                    {coachAvailable && conversation.length === 0 && !inFlight && (
                      <div
                        data-coach-starter-chips=""
                        style={{ marginBottom: '10px' }}
                      >
                        <p style={{ margin: '0 0 6px', fontSize: '12px', fontWeight: 700, color: '#475569' }}>
                          {copy('onboarding.starter_prompts_heading', 'Try asking:')}
                        </p>
                        <div onKeyDown={handleCoachRovingKeyDown} style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                          {starterPrompts.map(function (promptText, pIdx) {
                            return (
                              <button
                                key={pIdx}
                                type="button"
                                data-coach-starter-prompt={pIdx}
                                onClick={function () { applyStarterPrompt(promptText); }}
                                className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-700 focus-visible:ring-offset-2"
                                style={{
                                  minHeight: '44px', padding: '8px 12px', borderRadius: '999px',
                                  background: '#f5f3ff', border: '1px solid #ddd6fe',
                                  color: '#4c1d95', fontSize: '12px', fontWeight: 600,
                                  cursor: 'pointer', textAlign: 'start',
                                }}
                              >
                                {promptText}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Input row */}
                    {coachAvailable && (
                      <div style={{ display: 'flex', gap: '8px', alignItems: 'flex-end' }}>
                        <div style={{ flex: 1 }}>
                          <textarea
                            ref={inputRef}
                            data-help-key="onboarding_coach_input"
                            value={inputText}
                            onChange={function (e) { setInputText(e.target.value); }}
                            onKeyDown={function (e) {
                              var composing = !!(e.isComposing || (e.nativeEvent && e.nativeEvent.isComposing) || e.keyCode === 229);
                              if (composing || e.ctrlKey || e.metaKey || e.altKey) return;
                              if (e.key === 'Escape' && inputText) {
                                e.preventDefault();
                                e.stopPropagation();
                                if (e.nativeEvent && typeof e.nativeEvent.preventDefault === 'function') e.nativeEvent.preventDefault();
                                setInputText('');
                                return;
                              }
                              if (e.key === 'Enter' && !e.shiftKey) {
                                e.preventDefault();
                                handleSendClick();
                              }
                            }}
                            maxLength={500}
                            rows={2}
                            disabled={inFlight}
                            placeholder={t('onboarding.coach_input_placeholder') ||
                              'Ask AlloBot anything about getting started…'}
                            aria-label={t('onboarding.coach_input_aria') || 'Ask AlloBot a question'}
                            className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-700 focus-visible:ring-offset-1"
                            style={{
                              width: '100%', boxSizing: 'border-box',
                              padding: '8px 10px', borderRadius: '10px',
                              border: '1px solid ' + (inputText.length > 480 ? '#b45309' : '#cbd5e1'),
                              fontSize: '13px', fontFamily: 'inherit', resize: 'vertical',
                              minHeight: '44px', maxHeight: '120px',
                              background: inFlight ? '#f8fafc' : '#fff',
                              color: '#0f172a',
                            }}
                          />
                          <div style={{
                            marginTop: '4px',
                            display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap',
                            fontSize: '12px',
                            color: '#475569',
                          }}>
                            <span>
                              {usage.remaining <= 5
                                ? (usage.remaining === 0
                                    ? (t('onboarding.coach_limit_reached') ||
                                       "You've used today's coach quota. Reload to reset.")
                                    : ((usage.remaining + '') + ' ' +
                                       (t('onboarding.coach_questions_remaining') ||
                                         'questions left this session')))
                                : copy('onboarding.coach_input_hint', 'Enter to send · Shift+Enter for new line · Esc clears draft')}
                            </span>
                            {(inputText.length > 0 || usage.remaining <= 5) && (
                              <span
                                data-coach-char-count=""
                                style={{
                                  color: inputText.length > 480 ? '#92400e' : '#475569',
                                  fontWeight: inputText.length > 450 ? 700 : 500,
                                  fontVariantNumeric: 'tabular-nums',
                                }}
                              >
                                {inputText.length}/500
                              </span>
                            )}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={handleSendClick}
                          disabled={!canSend}
                          aria-label={t('onboarding.coach_send') || 'Send question to AlloBot'}
                          className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-700 focus-visible:ring-offset-2"
                          style={{
                            padding: '10px 16px', minHeight: '44px', minWidth: '44px', borderRadius: '999px',
                            background: canSend ? '#7c3aed' : '#64748b',
                            color: '#fff', border: 'none',
                            fontWeight: 800, fontSize: '13px',
                            cursor: canSend ? 'pointer' : 'not-allowed',
                            whiteSpace: 'nowrap', flexShrink: 0,
                            boxShadow: canSend ? '0 2px 6px rgba(124,58,237,0.4)' : 'none',
                          }}
                        >
                          {inFlight
                            ? (t('onboarding.coach_sending') || '…')
                            : (t('onboarding.coach_send') || 'Send')}
                        </button>
                      </div>
                    )}

                    {coachAvailable && conversation.length > 0 && (
                      <div style={{ marginTop: '8px', display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                        <button
                          type="button"
                          onClick={handleResetConversation}
                          className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-700 focus-visible:ring-offset-2 rounded"
                          style={{
                            background: 'transparent', border: 'none', padding: '2px 0', minHeight: '44px',
                            display: 'inline-flex', alignItems: 'center',
                            color: confirmReset ? '#991b1b' : '#475569', fontSize: '12px',
                            fontWeight: confirmReset ? 700 : 500,
                            cursor: 'pointer', textDecoration: 'underline',
                          }}
                        >
                          {confirmReset
                            ? (t('onboarding.coach_reset_confirm') || 'Clear conversation? Click again to confirm')
                            : (t('onboarding.coach_reset_conversation') || 'Start over')}
                        </button>
                        {confirmReset && (
                          <button
                            type="button"
                            onClick={function () { setConfirmReset(false); }}
                            className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-700 focus-visible:ring-offset-2 rounded"
                            style={{
                              background: 'transparent', border: 'none', padding: '2px 0', minHeight: '44px',
                              display: 'inline-flex', alignItems: 'center',
                              color: '#475569', fontSize: '12px',
                              cursor: 'pointer', textDecoration: 'underline',
                            }}
                          >
                            {t('common.cancel') || 'Cancel'}
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>

              <p style={{
                margin: '10px 0 0', fontSize: '12px', color: '#475569',
                textAlign: 'center', fontStyle: 'italic',
              }}>
                {t('onboarding.panel_footer') ||
                  'You can change this any time from Start & setup at the top of the page.'}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════════
          Tier 3 — First-run consent modal. Gates the very first send
          with an honest Google Gemini disclosure. Persisted in
          localStorage via AlloOnboarding.recordCoachConsent(). Re-prompts
          on backend change or after 180 days.
          ═══════════════════════════════════════════════════════════════ */}
      {showConsent && (
        <div
          role="presentation"
          data-onboarding-coach="true"
          style={{
            position: 'fixed', inset: 0, zIndex: 9200,
            background: 'rgba(15,23,42,0.85)', backdropFilter: 'blur(6px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px',
          }}
        >
          <div
            ref={consentRef}
            tabIndex={-1}
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="onboarding-consent-title"
            aria-describedby="onboarding-consent-description"
            data-reading-theme={readingTheme && readingTheme !== 'default' ? readingTheme : undefined}
            style={{
              background: '#fff', borderRadius: '20px',
              maxWidth: '520px', width: '100%',
              padding: '24px',
              textAlign: 'start',
              boxShadow: '0 30px 70px rgba(0,0,0,0.4)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '14px' }}>
              <span aria-hidden="true" style={{ fontSize: '36px' }}>{'\u{1F6E1}\u{FE0F}'}</span>
              <h2 id="onboarding-consent-title" style={{ margin: 0, fontSize: '17px', fontWeight: 800, color: '#0f172a' }}>
                {t('onboarding.coach_consent_title') || 'A heads-up about AlloBot'}
              </h2>
            </div>
            <p id="onboarding-consent-description" style={{ margin: '0 0 14px', fontSize: '13px', color: '#334155', lineHeight: 1.55 }}>
              {t('onboarding.coach_consent_body') || (
                "AlloBot is powered by Google Gemini. When you ask a question, the text you type is " +
                "sent over the internet to Google's servers and may be logged there. AlloFlow blocks " +
                "student data from your screen automatically, but it cannot read your mind — please " +
                "do not type student names, ID numbers, test scores, addresses, or birthdays into " +
                "the chat. Ask about strategies and tools in general terms."
              )}
            </p>
            <div data-coach-consent-actions="true" onKeyDown={handleCoachRovingKeyDown} style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', flexWrap: 'wrap' }}>
              <button
                ref={consentDeclineRef}
                type="button"
                onClick={handleConsentDecline}
                className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-600 focus-visible:ring-offset-2"
                style={{
                  padding: '10px 16px', minHeight: '44px', borderRadius: '999px',
                  background: '#f1f5f9', color: '#334155', border: 'none',
                  fontWeight: 700, fontSize: '13px', cursor: 'pointer',
                }}
              >
                {t('onboarding.coach_consent_decline') || 'Not now'}
              </button>
              <button
                type="button"
                onClick={handleConsentAccept}
                className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-700 focus-visible:ring-offset-2"
                style={{
                  padding: '10px 18px', minHeight: '44px', borderRadius: '999px',
                  background: '#7c3aed', color: '#fff', border: 'none',
                  fontWeight: 800, fontSize: '13px', cursor: 'pointer',
                  boxShadow: '0 2px 6px rgba(124,58,237,0.45)',
                }}
              >
                {t('onboarding.coach_consent_accept') || 'I understand — start using AlloBot'}
              </button>
            </div>
          </div>
        </div>
      )}
    </React.Fragment>
  );
}
