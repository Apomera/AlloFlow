/**
 * AlloFlow — Kokoro Offer Modal Module
 *
 * Modal shown when cloud speech is unavailable, offering the
 * user the option to download Kokoro (~88MB browser-based offline voice).
 *
 * Pure props-driven; zero internal state. Conditional render lives at the
 * call site in AlloFlowANTI.txt; this component renders the modal contents
 * when invoked.
 *
 * Extracted from AlloFlowANTI.txt lines 20085-20122 (May 2026) as the
 * first proof-of-concept for the JSX render-block extraction pipeline.
 *
 * Required props:
 *   setShowKokoroOfferModal — closes the modal
 *   setSelectedVoice        — switches to Kokoro voice on download success
 *   addToast                — surface user-facing status messages
 */
const _KOKORO_OFFER_MODAL_A11Y_CSS = `
[data-kokoro-offer-modal="true"] :where(button, a, summary, input, select, textarea, label) {
  touch-action: manipulation;
}
[data-kokoro-offer-modal="true"] :where(button, a, summary, input, select, textarea, [tabindex]):focus-visible {
  outline: 2px solid #4f46e5;
  outline-offset: 2px;
}
@media (forced-colors: active) {
  [data-kokoro-offer-modal="true"] .allo-docsuite {
    border: 1px solid CanvasText !important;
  }
  [data-kokoro-offer-modal="true"] :focus-visible {
    outline: 2px solid Highlight !important;
    outline-offset: 2px !important;
  }
}
@media (prefers-reduced-motion: reduce) {
  [data-kokoro-offer-modal="true"],
  [data-kokoro-offer-modal="true"] * {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
@media print {
  [data-kokoro-offer-modal="true"],
  div.fixed:has(> [data-kokoro-offer-modal="true"]) {
    display: none !important;
  }
}
@media screen {
  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-kokoro-offer-modal="true"] .allo-docsuite,
  [data-kokoro-offer-modal="true"] .allo-docsuite[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) {
    background-color: var(--allo-rt-surface-raised, #fffaf5) !important;
    border-color: var(--allo-rt-border, #a85b2f) !important;
    color: var(--allo-rt-fg, #432714) !important;
  }
  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-kokoro-offer-modal="true"] :where(div,section,article,aside,header,footer,p,code,kbd,label,span,li)[class*="bg-"]:not([class~="bg-indigo-700"]) {
    background-color: var(--allo-rt-surface-muted, #f6dcc9) !important;
    background-image: none !important;
    border-color: var(--allo-rt-border, #a85b2f) !important;
    color: var(--allo-rt-fg, #432714) !important;
  }
  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-kokoro-offer-modal="true"] :where(h1,h2,h3,h4,p,span,strong,em,li,label,legend,summary,kbd,div) {
    color: var(--allo-rt-fg, #432714) !important;
  }
  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-kokoro-offer-modal="true"] button:not([class~="bg-indigo-700"]) {
    background-color: var(--allo-rt-control, #fffaf5) !important;
    border: 1.5px solid var(--allo-rt-border, #a85b2f) !important;
    color: var(--allo-rt-fg, #432714) !important;
  }
  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-kokoro-offer-modal="true"] [class~="bg-indigo-700"] {
    background-color: #4338ca !important;
    color: #ffffff !important;
  }
  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-kokoro-offer-modal="true"] .allo-docsuite,
  [data-kokoro-offer-modal="true"] .allo-docsuite[data-reading-theme="dark"] {
    background-color: #1e293b !important;
    border-color: #475569 !important;
    color: #f1f5f9 !important;
    color-scheme: dark;
  }
  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-kokoro-offer-modal="true"] :where(div,section,article,aside,header,footer,p,code,kbd,label,span,li)[class*="bg-"]:not([class~="bg-indigo-700"]) {
    background-color: #0f172a !important;
    background-image: none !important;
    border-color: #475569 !important;
    color: #f1f5f9 !important;
  }
  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-kokoro-offer-modal="true"] :where(h1,h2,h3,h4,p,span,strong,em,li,label,legend,summary,kbd,div) {
    color: #f1f5f9 !important;
  }
  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-kokoro-offer-modal="true"] button:not([class~="bg-indigo-700"]) {
    background-color: #0f172a !important;
    border: 1.5px solid #64748b !important;
    color: #f8fafc !important;
  }
  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-kokoro-offer-modal="true"] [class~="bg-indigo-700"] {
    background-color: #4338ca !important;
    border: 1.5px solid #818cf8 !important;
    color: #ffffff !important;
  }
  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-kokoro-offer-modal="true"] :focus-visible {
    outline: 3px solid #93c5fd !important;
    outline-offset: 2px !important;
  }
  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-kokoro-offer-modal="true"] .allo-docsuite,
  [data-kokoro-offer-modal="true"] .allo-docsuite[data-reading-theme="highContrast"] {
    background-color: #000000 !important;
    border: 2px solid #ffff00 !important;
    color: #ffffff !important;
    color-scheme: dark;
  }
  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-kokoro-offer-modal="true"] :where(div,section,article,aside,header,footer,p,code,kbd,label,span,li)[class*="bg-"]:not([class~="bg-indigo-700"]) {
    background-color: #000000 !important;
    background-image: none !important;
    border: 2px solid #ffffff !important;
    color: #ffffff !important;
  }
  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-kokoro-offer-modal="true"] :where(h1,h2,h3,h4,p,span,strong,em,li,label,legend,summary,kbd,div) {
    color: #ffffff !important;
  }
  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-kokoro-offer-modal="true"] :where(h1,h2,h3,h4) {
    color: #ffff00 !important;
  }
  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-kokoro-offer-modal="true"] button:not([class~="bg-indigo-700"]) {
    background-color: #000000 !important;
    border: 2px solid #ffff00 !important;
    color: #ffff00 !important;
  }
  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-kokoro-offer-modal="true"] [class~="bg-indigo-700"] {
    background-color: #ffff00 !important;
    border: 2px solid #ffff00 !important;
    color: #000000 !important;
  }
  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-kokoro-offer-modal="true"] :focus-visible {
    outline: 3px solid #ffff00 !important;
    outline-offset: 2px !important;
  }
}
`;
function _ensureKokoroOfferModalA11yCss() {
  if (typeof document === 'undefined' || !document.head || typeof document.getElementById !== 'function' || typeof document.createElement !== 'function') return;
  if (document.getElementById('allo-kokoro-offer-modal-a11y-css')) return;
  const s = document.createElement('style');
  s.id = 'allo-kokoro-offer-modal-a11y-css';
  s.textContent = _KOKORO_OFFER_MODAL_A11Y_CSS;
  document.head.appendChild(s);
}
_ensureKokoroOfferModalA11yCss();

function KokoroOfferModal({ setShowKokoroOfferModal: rawSetShowKokoroOfferModal, setSelectedVoice, addToast, studentChoice }) {
  // Host translator when present, English otherwise (this modal receives no t prop).
  const tr = (k, fb) => { const v = typeof window.__alloT === 'function' ? window.__alloT(k) : null; return typeof v === 'string' && v && v !== k ? v : fb; };
  const dialogRef = React.useRef(null);
  const studentOffer = typeof studentChoice === 'function';
  const dragFromInsideRef = React.useRef(false);
  const setShowKokoroOfferModal = (val) => {
    if (val === false && dragFromInsideRef.current) { dragFromInsideRef.current = false; return; }
    if (studentOffer && val === false) return studentChoice(false);
    if (typeof rawSetShowKokoroOfferModal === 'function') rawSetShowKokoroOfferModal(val);
  };
  const closeRef = React.useRef(rawSetShowKokoroOfferModal);
  closeRef.current = studentOffer ? studentChoice : rawSetShowKokoroOfferModal;
  React.useEffect(function () {
    const dialog = dialogRef.current;
    if (!dialog) return undefined;
    _ensureKokoroOfferModalA11yCss();
    const previousFocus = document.activeElement;
    const isolatedSiblings = [];
    let node = dialog;
    while (node && node.parentElement && node !== document.body) {
      const parent = node.parentElement;
      Array.from(parent.children).forEach(function (sibling) {
        if (sibling === node || /^(SCRIPT|STYLE|LINK|TEMPLATE)$/i.test(sibling.tagName) || (typeof sibling.matches === 'function' && sibling.matches('[aria-live], [role="status"], [role="alert"], [data-toast-region]'))) return;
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
      node = parent;
    }
    // Shared scroll-lock counter: only the last dialog to close unlocks the page.
    const alloScrollLock = window.__alloScrollLockState || (window.__alloScrollLockState = { count: 0, prev: '' });
    const alloScrollLocked = !!document.body;
    if (alloScrollLocked && ++alloScrollLock.count === 1) { alloScrollLock.prev = document.body.style.overflow; document.body.style.overflow = 'hidden'; }
    const trapStack = window.__alloFocusTrapStack || (window.__alloFocusTrapStack = []);
    const trap = { root: dialog };
    trapStack.push(trap);
    const isTopTrap = function () { return trapStack[trapStack.length - 1] === trap; };
    const getFocusable = function () {
      return Array.from(dialog.querySelectorAll(
        'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), summary, [contenteditable="true"], [tabindex]:not([tabindex="-1"])'
      )).filter(function (element) {
        if (element.closest('[hidden], [inert], [aria-hidden="true"]')) return false;
        const closedDetails = element.closest('details:not([open])');
        if (closedDetails && !(element.tagName === 'SUMMARY' && element.parentElement === closedDetails)) return false;
        const style = typeof window.getComputedStyle === 'function' ? window.getComputedStyle(element) : null;
        if (style && (style.display === 'none' || style.visibility === 'hidden')) return false;
        const hasLayout = typeof dialog.getBoundingClientRect === 'function' && (dialog.getBoundingClientRect().width > 0 || dialog.getBoundingClientRect().height > 0);
        if (hasLayout && typeof element.getClientRects === 'function' && element.getClientRects().length === 0) return false;
        return true;
      });
    };
    const first = getFocusable()[0];
    (first || dialog).focus();
    const onKeyDown = function (event) {
      if (event.target && typeof event.target.closest === 'function' && event.target.closest('[data-allo-reading-settings]')) return;
      if (!dialog.isConnected) return;
      if (event.isComposing || event.nativeEvent?.isComposing || event.keyCode === 229) return;
      if (!isTopTrap()) return;
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.key === 'Escape') { if (event.defaultPrevented || document.querySelector('[data-allo-reading-settings]')) return; try { if (event.target && typeof event.target.matches === 'function' && event.target.matches('select:open')) return; } catch (_) {} event.preventDefault(); event.stopPropagation(); if (typeof closeRef.current === 'function') closeRef.current(false); return; }
      if (event.key !== 'Tab') return;
      const focusable = getFocusable();
      if (!focusable.length) { event.preventDefault(); dialog.focus(); return; }
      const firstItem = focusable[0], lastItem = focusable[focusable.length - 1];
      if (!dialog.contains(document.activeElement) || document.activeElement === dialog) { event.preventDefault(); (event.shiftKey ? lastItem : firstItem).focus(); }
      else if (event.shiftKey && document.activeElement === firstItem) { event.preventDefault(); lastItem.focus(); }
      else if (!event.shiftKey && document.activeElement === lastItem) { event.preventDefault(); firstItem.focus(); }
    };
    document.addEventListener('keydown', onKeyDown);
    return function () {
      document.removeEventListener('keydown', onKeyDown);
      if (alloScrollLocked) { alloScrollLock.count = Math.max(0, alloScrollLock.count - 1); if (alloScrollLock.count === 0 && document.body) document.body.style.overflow = alloScrollLock.prev; }
      isolatedSiblings.forEach(function (entry) {
        if (!entry.hadInert) {
          entry.el.inert = false;
          entry.el.removeAttribute('inert');
        } else {
          /* already inert when this dialog opened: leave it as it is now */
        }
        if (entry.prevAriaHidden === null) entry.el.removeAttribute('aria-hidden');
        else if (entry.prevAriaHidden !== 'true') entry.el.setAttribute('aria-hidden', entry.prevAriaHidden);
      });
      let wasTopTrap = true;
      for (let i = trapStack.length - 1; i >= 0 && trapStack[i] !== trap; i--) {
        const other = trapStack[i] && trapStack[i].root;
        if (!other || !(other === dialog || (typeof other.contains === 'function' && (other.contains(dialog) || dialog.contains(other))))) { wasTopTrap = false; break; }
      }
      const trapIndex = trapStack.indexOf(trap);
      if (trapIndex !== -1) trapStack.splice(trapIndex, 1);
      if (wasTopTrap && previousFocus && previousFocus !== document.body && previousFocus !== document.documentElement && previousFocus.isConnected && typeof previousFocus.focus === 'function') previousFocus.focus();
    };
  }, []);
  const studentAiOff = !studentOffer && typeof window !== 'undefined' && window.__alloStudentAiDisabled === true;
  const useFastVoice = typeof window !== 'undefined' && typeof window.__loadKokoroFastTTS === 'function';
  const alreadyDownloading = typeof window !== 'undefined' && (window.__kokoroTTSDownloading === true || (useFastVoice && window.__kokoroFastTTSDownloading === true));
  const handleKokoroActionsKeyDown = (event) => {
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
    <div data-kokoro-offer-modal="true" className="no-print print:hidden fixed inset-0 z-[9998] bg-black/60 flex items-center justify-center p-4 animate-in fade-in duration-200 motion-reduce:animate-none" onMouseDown={() => { dragFromInsideRef.current = false; }} role="presentation" onClick={() => setShowKokoroOfferModal(false)}>
      <div ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="kokoro-offer-title" aria-describedby="kokoro-offer-reason kokoro-offer-description kokoro-offer-note" data-help-key="kokoro_offer_modal" tabIndex={-1} className="allo-docsuite bg-white rounded-2xl shadow-2xl border border-slate-200 p-6 max-w-md w-full max-h-[calc(100vh-2rem)] overflow-y-auto text-start animate-in zoom-in-95 duration-200 motion-reduce:animate-none" onMouseDown={(e) => { dragFromInsideRef.current = true; e.stopPropagation(); }} onClick={(e) => { dragFromInsideRef.current = false; e.stopPropagation(); }}>
        <div className="flex items-center gap-3 mb-4">
          <div className="bg-amber-100 p-3 rounded-full" aria-hidden="true"><span className="text-2xl">{'\uD83C\uDFA4'}</span></div>
          <div>
            <h2 id="kokoro-offer-title" className="text-lg font-bold text-slate-800">{studentOffer
              ? tr('voice_engine.student_choice_title', 'Which voice would you like to hear?')
              : tr('voice_engine.kokoro_offer_title', 'Cloud Voice Unavailable')}</h2>
            <p id="kokoro-offer-reason" className="text-xs text-slate-600">{studentOffer
              ? tr('voice_engine.student_choice_reason', 'There’s no recording for this part. You can listen with your device voice right away.')
              : tr('voice_engine.kokoro_offer_reason', 'Cloud speech did not complete. Check the audio status or technical details for the reported cause.')}</p>
          </div>
        </div>
        <div data-testid="kokoro-offer-facts" className="flex flex-wrap gap-1.5 mb-3">
          <span className="rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 text-xs font-bold text-indigo-900">
            {studentOffer ? tr('voice_engine.student_choice_size', '2.3 MB voice · about 27 MB with the speech engine')
              : useFastVoice ? tr('voice_engine.kokoro_fast_fact_size', '~2.3 MB · Instant') : tr('voice_engine.kokoro_fact_size', '~88 MB one-time')}
          </span>
          <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-900">
            {tr('voice_engine.kokoro_fact_local', 'Runs on this device')}
          </span>
          <span className="rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-xs font-bold text-slate-700">
            {tr('voice_engine.kokoro_fact_free', 'Free · English')}
          </span>
        </div>
        <p id="kokoro-offer-description" className="text-sm text-slate-600 mb-4">
          {studentOffer
            ? tr('voice_engine.student_choice_description', 'Heart Fast is a Kokoro voice that reads English on this device. It doesn’t send your reading to a voice service.')
            : useFastVoice
            ? tr('voice_engine.kokoro_fast_offer_description', 'Download Heart Fast (~2.3 MB), a compact distilled Kokoro voice. Once ready on this device, it generates English speech locally in a fraction of a second and saves cloud quota. All 27 Kokoro voices remain available in Voice Settings.')
            : tr('voice_engine.kokoro_offer_description', 'Download Kokoro, a free voice model (~88MB). Once ready on this device, it generates English speech locally. The first clip may still take time to generate.')}
        </p>
        <p id="kokoro-offer-note" className="text-xs text-slate-600 mb-4">
          {studentOffer
            ? tr('voice_engine.student_choice_note', 'AlloFlow will try to save the voice on this device. You may need a connection to start it again or download files the browser clears.')
            : tr('voice_engine.kokoro_offer_note', "This download prepares the voice model. Preparing and saving sentence clips for offline playback are separate steps. Model retention depends on this browser's storage; clearing it may require another download.")}
        </p>
        {studentAiOff && (
          <p role="status" data-testid="kokoro-student-notice" className="mb-4 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-950">
            {tr('voice_engine.kokoro_student_disabled', 'Voice model downloads are turned off in Student Mode. Your device voice is ready to use.')}
          </p>
        )}
        {!studentAiOff && alreadyDownloading && (
          <p role="status" data-testid="kokoro-downloading-notice" className="mb-4 rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-2 text-xs font-semibold text-indigo-900">
            {tr('voice_engine.kokoro_prep_running', 'Voice model preparation is already running. Check audio status for progress.')}
          </p>
        )}
        <div data-kokoro-offer-actions="true" onKeyDown={handleKokoroActionsKeyDown} className="flex flex-col sm:flex-row gap-3">
          <button type="button" onClick={() => { closeRef.current?.(false); if (!studentOffer) window.__kokoroOfferDeclined = true; }} className="flex-1 min-h-11 py-2.5 px-4 rounded-xl font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-slate-600 transition-colors motion-reduce:transition-none text-sm">
            {studentOffer ? tr('voice_engine.student_choice_device', 'Use device voice') : tr('voice_engine.kokoro_offer_decline', 'No Thanks')}
          </button>
          <button type="button" data-help-key="kokoro_offer_download" disabled={studentAiOff} onClick={() => {
            if (studentOffer) return studentChoice(true);
            closeRef.current?.(false);
            if (typeof window !== 'undefined' && window.__alloStudentAiDisabled === true) {
              if (typeof addToast === 'function') addToast(tr('voice_engine.kokoro_student_disabled', 'Voice model downloads are turned off in Student Mode. Your device voice is ready to use.'), 'info');
              return;
            }
            if (useFastVoice) {
              if (window.__kokoroFastTTSDownloading) {
                addToast(tr('voice_engine.kokoro_prep_running', 'Voice model preparation is already running. Check audio status for progress.'), 'info');
                return;
              }
              window.__kokoroFastTTSDownloading = true;
              addToast(tr('voice_engine.kokoro_fast_preparing', 'Preparing Heart Fast voice model (~2.3 MB)...'), 'info');
              Promise.resolve(window.__loadKokoroFastTTS()).then(ok => {
                window.__kokoroFastTTSDownloading = false;
                if (ok && window._kokoroFastTTS?.ready) { addToast(tr('voice_engine.kokoro_fast_ready', 'Heart Fast voice model ready. Runs locally with no cloud quota.'), 'success'); if (typeof setSelectedVoice === 'function') setSelectedVoice('af_heart_fast'); }
                else addToast(tr('voice_engine.kokoro_prep_failed', 'Voice model preparation did not finish. Check network access or browser storage, then try again.'), 'error');
              }).catch(() => {
                window.__kokoroFastTTSDownloading = false;
                addToast(tr('voice_engine.kokoro_prep_failed', 'Voice model preparation did not finish. Check network access or browser storage, then try again.'), 'error');
              });
              return;
            }
            if (window.__kokoroTTSDownloading) {
              addToast(tr('voice_engine.kokoro_prep_running', 'Voice model preparation is already running. Check audio status for progress.'), 'info');
              return;
            }
            if (typeof window.__loadKokoroTTS !== 'function') {
              addToast(tr('voice_engine.kokoro_loader_unavailable', 'Offline voice loader is unavailable. Please try again later.'), 'error');
              return;
            }
            window.__kokoroTTSDownloading = true;
            addToast(tr('voice_engine.kokoro_preparing', 'Preparing Kokoro voice model (~88MB download if not already stored)...'), 'info');
            Promise.resolve(window.__loadKokoroTTS()).then(ok => {
              window.__kokoroTTSDownloading = false;
              if (ok && window._kokoroTTS?.ready) { addToast(tr('voice_engine.kokoro_ready', 'Kokoro voice model ready. Sentence clips are prepared and saved separately.'), 'success'); if (typeof setSelectedVoice === 'function') setSelectedVoice('af_heart'); }
              else addToast(tr('voice_engine.kokoro_prep_failed', 'Voice model preparation did not finish. Check network access or browser storage, then try again.'), 'error');
            }).catch(() => {
              window.__kokoroTTSDownloading = false;
              addToast(tr('voice_engine.kokoro_prep_failed', 'Voice model preparation did not finish. Check network access or browser storage, then try again.'), 'error');
            });
          }} className="flex-1 min-h-11 py-2.5 px-4 rounded-xl font-bold text-white bg-indigo-700 hover:bg-indigo-800 disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-indigo-700 transition-colors motion-reduce:transition-none text-sm">
            {studentOffer ? tr('voice_engine.student_choice_download', 'Download Heart Fast') : tr('voice_engine.kokoro_offer_download', 'Download Voice')}
          </button>
        </div>
      </div>
    </div>
  );
}
