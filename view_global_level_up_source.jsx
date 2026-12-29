/**
 * AlloFlow — Global Level-Up Modal Module
 *
 * Celebratory full-screen modal shown when student levels up their global XP
 * (across all activities). Trophy icon, confetti, progress bar to next level,
 * "Continue Learning" button.
 *
 * Extracted from AlloFlowANTI.txt lines 24140-24181 (May 2026).
 *
 * Required props:
 *   AnimatedNumber                    — animated counter component (file-level const)
 *   ConfettiExplosion                 — confetti overlay component (file-level const)
 *   adventureState                    — { level, xp, xpToNextLevel, ... }
 *   handleSetShowGlobalLevelUpToFalse — close handler
 *   t                                 — translation function
 *
 * Icons (from window globals): Trophy
 */
const _GLOBAL_LEVEL_UP_A11Y_CSS = `
[data-global-level-up="true"] :where(button, a, summary, input, select, textarea, label) {
  touch-action: manipulation;
}
[data-global-level-up="true"] :where(button, a, summary, input, select, textarea, [tabindex]):focus-visible {
  outline: 2px solid #4f46e5;
  outline-offset: 2px;
}
@media (forced-colors: active) {
  [data-global-level-up="true"] .allo-docsuite {
    border: 1px solid CanvasText !important;
  }
  [data-global-level-up="true"] :focus-visible {
    outline: 2px solid Highlight !important;
    outline-offset: 2px !important;
  }
}
@media (prefers-reduced-motion: reduce) {
  [data-global-level-up="true"],
  [data-global-level-up="true"] * {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
@media print {
  [data-global-level-up="true"],
  div.fixed:has(> [data-global-level-up="true"]) {
    display: none !important;
  }
}
@media screen {
  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-global-level-up="true"] .allo-docsuite,
  [data-global-level-up="true"] .allo-docsuite[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) {
    background-color: var(--allo-rt-surface-raised, #fffaf5) !important;
    border-color: var(--allo-rt-border, #a85b2f) !important;
    color: var(--allo-rt-fg, #432714) !important;
  }
  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-global-level-up="true"] :where(div,section,article,aside,header,footer,p,code,kbd,label,span,li)[class*="bg-"]:not([class~="bg-yellow-400"]):not([class~="bg-indigo-900"]):not([class~="bg-indigo-700"]):not([role="progressbar"] > div) {
    background-color: var(--allo-rt-surface-muted, #f6dcc9) !important;
    background-image: none !important;
    border-color: var(--allo-rt-border, #a85b2f) !important;
    color: var(--allo-rt-fg, #432714) !important;
  }
  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-global-level-up="true"] :where(h1,h2,h3,h4,p,span,strong,em,li,label,legend,summary,kbd,div) {
    color: var(--allo-rt-fg, #432714) !important;
  }
  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-global-level-up="true"] [class~="bg-indigo-900"] {
    background-color: #312e81 !important;
    color: #fef08a !important;
  }
  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-global-level-up="true"] [class~="bg-indigo-700"] {
    background-color: #4338ca !important;
    color: #ffffff !important;
  }
  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-global-level-up="true"] [class~="bg-indigo-700"] * {
    color: #ffffff !important;
  }
  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-global-level-up="true"] .allo-docsuite,
  [data-global-level-up="true"] .allo-docsuite[data-reading-theme="dark"] {
    background-color: #1e293b !important;
    border-color: #facc15 !important;
    color: #f1f5f9 !important;
    color-scheme: dark;
  }
  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-global-level-up="true"] :where(div,section,article,aside,header,footer,p,code,kbd,label,span,li)[class*="bg-"]:not([class~="bg-yellow-400"]):not([class~="bg-indigo-900"]):not([class~="bg-indigo-700"]):not([role="progressbar"] > div) {
    background-color: #0f172a !important;
    background-image: none !important;
    border-color: #475569 !important;
    color: #f1f5f9 !important;
  }
  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-global-level-up="true"] :where(h1,h2,h3,h4,p,span,strong,em,li,label,legend,summary,kbd,div) {
    color: #f1f5f9 !important;
  }
  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-global-level-up="true"] #global-level-up-title {
    color: #fde68a !important;
  }
  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-global-level-up="true"] [class~="bg-indigo-900"] {
    background-color: #312e81 !important;
    border-color: #818cf8 !important;
    color: #fef08a !important;
  }
  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-global-level-up="true"] [class~="bg-indigo-700"] {
    background-color: #4338ca !important;
    border-color: #818cf8 !important;
    color: #ffffff !important;
  }
  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-global-level-up="true"] [class~="bg-indigo-700"] * {
    color: #ffffff !important;
  }
  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-global-level-up="true"] :focus-visible {
    outline: 3px solid #93c5fd !important;
    outline-offset: 2px !important;
  }
  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-global-level-up="true"] .allo-docsuite,
  [data-global-level-up="true"] .allo-docsuite[data-reading-theme="highContrast"] {
    background-color: #000000 !important;
    border: 3px solid #ffff00 !important;
    color: #ffffff !important;
    color-scheme: dark;
  }
  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-global-level-up="true"] :where(div,section,article,aside,header,footer,p,code,kbd,label,span,li)[class*="bg-"]:not([class~="bg-yellow-400"]):not([class~="bg-indigo-900"]):not([class~="bg-indigo-700"]):not([role="progressbar"] > div) {
    background-color: #000000 !important;
    background-image: none !important;
    border: 2px solid #ffffff !important;
    color: #ffffff !important;
  }
  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-global-level-up="true"] :where(h1,h2,h3,h4,p,span,strong,em,li,label,legend,summary,kbd,div) {
    color: #ffffff !important;
  }
  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-global-level-up="true"] :where(h1,h2,h3,h4) {
    color: #ffff00 !important;
  }
  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-global-level-up="true"] [class~="bg-indigo-900"] {
    background-color: #000000 !important;
    border: 2px solid #ffff00 !important;
    color: #ffff00 !important;
  }
  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-global-level-up="true"] [role="progressbar"] > div {
    background: #ffff00 !important;
  }
  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-global-level-up="true"] [class~="bg-indigo-700"] {
    background-color: #ffff00 !important;
    border: 2px solid #ffff00 !important;
    color: #000000 !important;
  }
  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-global-level-up="true"] [class~="bg-indigo-700"] * {
    color: #000000 !important;
  }
  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-global-level-up="true"] :focus-visible {
    outline: 3px solid #ffff00 !important;
    outline-offset: 2px !important;
  }
}
`;
function _ensureGlobalLevelUpA11yCss() {
  if (typeof document === 'undefined' || !document.head || typeof document.getElementById !== 'function' || typeof document.createElement !== 'function') return;
  if (document.getElementById('allo-global-level-up-a11y-css')) return;
  const s = document.createElement('style');
  s.id = 'allo-global-level-up-a11y-css';
  s.textContent = _GLOBAL_LEVEL_UP_A11Y_CSS;
  document.head.appendChild(s);
}
_ensureGlobalLevelUpA11yCss();

function GlobalLevelUpModal({
  AnimatedNumber,
  ConfettiExplosion,
  adventureState,
  handleSetShowGlobalLevelUpToFalse,
  t,
}) {
  const _rawT = t;
  const _gluFallbacks = {
    'common.new_badge': 'NEW',
    'common.xp': 'XP',
    'feedback.level_up_title': 'Level Up!',
    'feedback.level_reached': 'You reached Level {level}!',
    'feedback.next_milestone': 'Next Milestone',
    'feedback.continue_learning': 'Continue Learning',
  };
  t = (k, params) => {
    const val = typeof _rawT === 'function' ? (params !== undefined ? _rawT(k, params) : _rawT(k)) : '';
    if (typeof val === 'string' && val.trim() && val !== k) return val;
    let out = Object.prototype.hasOwnProperty.call(_gluFallbacks, k) ? _gluFallbacks[k] : (typeof val === 'string' ? val : '');
    if (params && typeof params === 'object' && typeof out === 'string') {
      Object.keys(params).forEach((name) => { out = out.split('{' + name + '}').join(String(params[name])); });
    }
    return out;
  };
  const Trophy = (window.AlloIcons && window.AlloIcons.Trophy) || window.Trophy || (() => null);
  const dialogRef = React.useRef(null);
  const continueButtonRef = React.useRef(null);
  const closeHandlerRef = React.useRef(handleSetShowGlobalLevelUpToFalse);
  closeHandlerRef.current = handleSetShowGlobalLevelUpToFalse;
  const safeAdventure = adventureState && typeof adventureState === 'object' ? adventureState : {};
  const safeLevel = safeAdventure.level ?? 1;
  const xpMax = Math.max(1, Number(safeAdventure.xpToNextLevel) || 1);
  const xpValue = Math.max(0, Math.min(xpMax, Number(safeAdventure.xp) || 0));
  const xpPercent = Math.max(0, Math.min(100, Math.round((xpValue / xpMax) * 100)));

  React.useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return undefined;
    _ensureGlobalLevelUpA11yCss();
    const previousFocus = document.activeElement;
    const isolatedSiblings = [];
    const seenSiblings = new Set();
    let branch = dialog;
    while (branch && branch.parentElement) {
      const parent = branch.parentElement;
      Array.from(parent.children).forEach((sibling) => {
        if (!sibling || sibling === branch || seenSiblings.has(sibling) || /^(SCRIPT|STYLE|LINK|TEMPLATE)$/i.test(sibling.tagName) || (typeof sibling.matches === 'function' && sibling.matches('[aria-live], [role="status"], [role="alert"], [data-toast-region], [data-allo-reading-settings]'))) return;
        seenSiblings.add(sibling);
        isolatedSiblings.push({
          el: sibling,
          hadInert: sibling.hasAttribute('inert'),
          prevInert: sibling.inert,
          prevAriaHidden: sibling.getAttribute('aria-hidden'),
        });
        sibling.inert = true;
        sibling.setAttribute('inert', '');
        sibling.setAttribute('aria-hidden', 'true');
      });
      if (parent === document.body) break;
      branch = parent;
    }
    // Shared scroll-lock counter: only the last dialog to close unlocks the page.
    const alloScrollLock = window.__alloScrollLockState || (window.__alloScrollLockState = { count: 0, prev: '' });
    const alloScrollLocked = !!document.body;
    if (alloScrollLocked && ++alloScrollLock.count === 1) { alloScrollLock.prev = document.body.style.overflow; document.body.style.overflow = 'hidden'; }
    const trapStack = window.__alloFocusTrapStack || (window.__alloFocusTrapStack = []);
    const trap = { root: dialog };
    trapStack.push(trap);
    const isTopTrap = () => trapStack[trapStack.length - 1] === trap;
    const getFocusable = () => Array.from(dialog.querySelectorAll(
      'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), summary, [contenteditable="true"], [tabindex]:not([tabindex="-1"])'
    )).filter((element) => {
      if (element.closest('[hidden], [inert], [aria-hidden="true"]')) return false;
      const closedDetails = element.closest('details:not([open])');
      if (closedDetails && !(element.tagName === 'SUMMARY' && element.parentElement === closedDetails)) return false;
      const style = typeof window.getComputedStyle === 'function' ? window.getComputedStyle(element) : null;
      if (style && (style.display === 'none' || style.visibility === 'hidden')) return false;
      const hasLayout = typeof dialog.getBoundingClientRect === 'function' && (dialog.getBoundingClientRect().width > 0 || dialog.getBoundingClientRect().height > 0);
      if (hasLayout && typeof element.getClientRects === 'function' && element.getClientRects().length === 0) return false;
      return true;
    });
    (continueButtonRef.current || dialog).focus();

    const handleKeyDown = (event) => {
      if (!dialog.isConnected || event.defaultPrevented) return;
      if (event.isComposing || event.nativeEvent?.isComposing || event.keyCode === 229) return;
      if (!isTopTrap()) return;
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.key === 'Escape') {
        if (typeof document !== 'undefined' && document.querySelector('[data-allo-reading-settings]')) return;
        try { if (event.target && typeof event.target.matches === 'function' && event.target.matches('select:open')) return; } catch (_) {}
        event.preventDefault();
        event.stopPropagation();
        closeHandlerRef.current();
        return;
      }
      if (event.key !== 'Tab') return;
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

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      if (alloScrollLocked) { alloScrollLock.count = Math.max(0, alloScrollLock.count - 1); if (alloScrollLock.count === 0 && document.body) document.body.style.overflow = alloScrollLock.prev; }
      isolatedSiblings.forEach(({ el, hadInert, prevInert, prevAriaHidden }) => {
        if (!hadInert) {
          el.inert = false;
          el.removeAttribute('inert');
        } else {
          /* already inert when this dialog opened: leave it as it is now */
        }
        if (prevAriaHidden === null) el.removeAttribute('aria-hidden');
        else if (prevAriaHidden !== 'true') el.setAttribute('aria-hidden', prevAriaHidden);
      });
      const wasTopTrap = isTopTrap();
      const trapIndex = trapStack.indexOf(trap);
      if (trapIndex !== -1) trapStack.splice(trapIndex, 1);
      if (!wasTopTrap) return;
      const focusLost = () => !document.activeElement || document.activeElement === document.body ||
        document.activeElement === document.documentElement || dialog.contains(document.activeElement);
      if (!focusLost()) return;
      if (previousFocus && previousFocus !== document.body && previousFocus !== document.documentElement &&
          previousFocus.isConnected && typeof previousFocus.focus === 'function' && !previousFocus.closest('[hidden], [inert], [aria-hidden="true"]')) {
        previousFocus.focus();
      }
      // A final answer can disappear while its reward is open. In that
      // case return to the new dialog's own starting point, e.g. the recap.
      if (!focusLost()) return;
      const remaining = trapStack[trapStack.length - 1];
      const owner = remaining && (remaining.root || remaining);
      const targets = Array.from(document.querySelectorAll('[role="dialog"][aria-modal="true"] [data-dialog-initial-focus]'))
        .filter(el => !el.disabled && !el.closest('[hidden], [inert], [aria-hidden="true"]') &&
          (!owner || owner.contains?.(el)) && isolatedSiblings.some(sibling => sibling.el.contains(el)));
      if (targets.length === 1) targets[0].focus({ preventScroll: true });
    };
  }, []);

  const pointerStartedInsideRef = React.useRef(false);
  const xpRemaining = Math.max(0, xpMax - xpValue);
  return (
    <div
      data-global-level-up="true"
      role="presentation"
      className="no-print print:hidden fixed inset-0 z-[200] flex items-center justify-center bg-black/80 backdrop-blur-sm p-2 sm:p-4 animate-in fade-in duration-500 motion-reduce:animate-none"
      onMouseDown={(event) => { pointerStartedInsideRef.current = event.target !== event.currentTarget; }}
      onClick={(event) => {
        if (pointerStartedInsideRef.current) { pointerStartedInsideRef.current = false; return; }
        if (event.target === event.currentTarget) handleSetShowGlobalLevelUpToFalse();
      }}
    >
      <div aria-hidden="true" className="motion-reduce:hidden"><ConfettiExplosion /></div>
      <div
        ref={dialogRef}
        data-help-key="global_level_up_modal"
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="global-level-up-title"
        aria-describedby="global-level-up-description"
        className="allo-docsuite bg-white rounded-3xl p-5 sm:p-8 md:p-12 text-center shadow-2xl border-4 border-yellow-400 relative overflow-y-auto max-h-[calc(100vh-1rem)] max-w-sm w-full transform transition-all animate-in zoom-in-50 duration-500 motion-reduce:animate-none motion-reduce:transform-none"
        onMouseDown={() => { pointerStartedInsideRef.current = true; }}
        onClick={(event) => event.stopPropagation()}
      >
        <div aria-hidden="true" className="absolute inset-0 opacity-20 bg-[radial-gradient(circle,rgba(250,204,21,1)0%,rgba(255,255,255,0)70%)] animate-pulse motion-reduce:animate-none"></div>
        <div className="relative z-10">
          <div aria-hidden="true" className="w-24 h-24 bg-yellow-400 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg border-4 border-white relative">
            <Trophy size={48} className="text-indigo-900 fill-current animate-bounce motion-reduce:animate-none" />
            <div className="absolute -top-2 -end-2 bg-indigo-900 text-yellow-300 text-xs font-black px-2 py-1 rounded-full border-2 border-white transform rotate-12 motion-reduce:transform-none">
              {t('common.new_badge')}
            </div>
          </div>
          <h2 id="global-level-up-title" className="text-3xl sm:text-4xl font-black text-indigo-900 mb-2 uppercase tracking-tight drop-shadow-sm">{t('feedback.level_up_title')}</h2>
          <p id="global-level-up-description" className="text-indigo-800 font-bold text-lg mb-6">{t('feedback.level_reached', { level: safeLevel })}</p>
          <div className="bg-indigo-50 rounded-xl p-4 mb-8 border border-indigo-200 shadow-inner">
            <div className="text-xs text-indigo-800 font-bold uppercase tracking-wider mb-1 flex justify-between gap-2">
              <span>{t('feedback.next_milestone')}</span>
              <span>{xpPercent}%</span>
            </div>
            <div
              className="w-full bg-indigo-200 rounded-full h-3 overflow-hidden border border-indigo-300"
              role="progressbar"
              aria-label={t('feedback.next_milestone')}
              aria-valuemin={0}
              aria-valuemax={xpMax}
              aria-valuenow={xpValue}
              aria-valuetext={`${xpValue} ${t('common.xp')} / ${xpMax} ${t('common.xp')}`}
            >
              <div
                aria-hidden="true"
                className="bg-gradient-to-r from-yellow-400 to-orange-500 h-full transition-all duration-1000 ease-out motion-reduce:transition-none"
                style={{ width: `${xpPercent}%` }}
              ></div>
            </div>
            <div className="flex justify-between text-xs font-mono font-bold text-indigo-800 mt-1.5 gap-2">
              <span><AnimatedNumber value={xpValue} /> {t('common.xp')}</span>
              <span>{xpMax} {t('common.xp')}</span>
            </div>
            <p data-testid="global-level-up-remaining" className="mt-2 text-xs font-semibold text-indigo-900">
              {xpRemaining > 0
                ? (t('feedback.xp_to_next_milestone', { amount: xpRemaining, xp: t('common.xp') || 'XP' }) || `${xpRemaining} ${t('common.xp') || 'XP'} to next milestone`)
                : (t('feedback.next_milestone_reached') || 'Next milestone reached!')}
            </p>
          </div>
          <button
            ref={continueButtonRef}
            type="button"
            data-help-key="global_level_up_continue"
            aria-label={t('feedback.continue_learning')}
            onClick={handleSetShowGlobalLevelUpToFalse}
            className="min-h-11 w-full py-3 rounded-xl bg-indigo-700 text-white font-bold text-lg shadow-lg hover:bg-indigo-800 hover:scale-[1.02] hover:shadow-indigo-500/30 transition-all motion-reduce:transition-none active:scale-95 motion-reduce:transform-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-700 focus-visible:ring-offset-2"
          >
            {t('feedback.continue_learning')}
          </button>
          <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
            {t('feedback.level_reached', { level: safeLevel })}
          </div>
        </div>
      </div>
    </div>
  );
}