/**
 * AlloFlow — Math Studio (math_create_module.js)
 *
 * The former STEM Lab "Create" tab, moved home to the math tool per
 * docs/math_create_migration_plan.md (2026-08-17). Math-only end to end:
 * From Topic / From My Content / Solve One generation plus the Assessment
 * Builder. Output lands where it always did — the math view, Resources, and
 * the sidebar Fluency Probes panel. Plain JS, no source pair: this file IS
 * the source (same contract as math_fluency_module.js).
 *
 * The body below is the Create tab's code transplanted verbatim except for
 * three seams: setShowStemLab(false) became onClose(); the quick tool chips
 * now close this modal and open the STEAM Lab Explore tool they name; and
 * announceToSR is a local live region instead of the Lab's.
 */
(function () {
  'use strict';
var _alloE2PropT = null;
function _alloE2T(key, fallback, params) {
  var fn = (typeof _alloE2PropT === 'function' ? _alloE2PropT : null) || (typeof window !== 'undefined' && typeof window.__alloT === 'function' ? window.__alloT : null);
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
  if (typeof window === 'undefined') return;
  if (window.AlloModules && window.AlloModules.MathCreate) {
    console.log('[CDN] MathCreateModule already loaded, skipping');
    return;
  }
  var React = window.React;
  if (!React) { console.error('[MathCreateModule] React not found on window'); return; }

  function _ensureMathCreateA11yCss() {
    if (typeof document === 'undefined' || !document.head || typeof document.getElementById !== 'function' || typeof document.createElement !== 'function') return;
    if (document.getElementById('allo-math-create-a11y-css')) return;
    var st = document.createElement('style');
    st.id = 'allo-math-create-a11y-css';
    var SC = '[data-math-create-modal="true"]';
    var RT = 'html[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) body';
    var DARK = ['html.dark body', 'html.theme-dark body', 'html[data-reading-theme="dark"] body', 'html body.dark', 'html body.theme-dark', 'html body[data-reading-theme="dark"]', 'html body .dark', 'html body .theme-dark', 'html body [data-reading-theme="dark"]'];
    var HC = ['html.theme-contrast body', 'html[data-reading-theme="highContrast"] body', 'html body.theme-contrast', 'html body[data-reading-theme="highContrast"]', 'html body .theme-contrast', 'html body [data-reading-theme="highContrast"]'];
    var on = function (ps, suf) { return ps.map(function (p) { return p + ' ' + SC + suf; }).join(', '); };
    st.textContent = [
      SC + ' :where(button, a, input, select, textarea, summary, [role="button"], [role="tab"]) { touch-action: manipulation; }',
      SC + ' button[class*="from-indigo-7"] { background-color: #4338ca; }',
      SC + ' button[class*="from-emerald-7"] { background-color: #047857; }',
      SC + ' button[class*="from-violet-7"] { background-color: #6d28d9; }',
      SC + ' :where(button, a, input, select, textarea, summary, [tabindex]):focus-visible { outline: 3px solid #4f46e5 !important; outline-offset: 2px !important; }',
      '@media (prefers-reduced-motion: reduce) { ' + SC + ', ' + SC + ' * { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; transition-duration: 0.01ms !important; } }',
      '@media (forced-colors: active) { ' + SC + ' { background: Canvas !important; color: CanvasText !important; border: 2px solid CanvasText !important; } ' + SC + ' button, ' + SC + ' input, ' + SC + ' select, ' + SC + ' textarea { background: ButtonFace !important; color: ButtonText !important; border: 2px solid ButtonText !important; } ' + SC + ' :focus-visible { outline: 3px solid Highlight !important; outline-offset: 2px !important; } }',
      '@media print { [data-math-create-backdrop="true"], ' + SC + ' { display: none !important; } }',
      '@media screen {',
      RT + ' ' + SC + ' { background-color: var(--allo-rt-surface, #faf5eb) !important; color: var(--allo-rt-fg, #1f2937) !important; border-color: var(--allo-rt-border, #cbd5e1) !important; }',
      RT + ' ' + SC + ' :where(div, section, article, aside, header, footer, li, details, label):is([class*="bg-"], [style*="background"]):not([class*="bg-indigo-6"]):not([class*="bg-indigo-7"]):not([class*="bg-emerald-6"]):not([class*="bg-emerald-7"]):not([class*="bg-blue-6"]):not([class*="bg-blue-7"]) { background-color: var(--allo-rt-surface-raised, #fffdf8) !important; background-image: none !important; color: var(--allo-rt-fg, #1f2937) !important; border-color: var(--allo-rt-border, #cbd5e1) !important; }',
      RT + ' ' + SC + ' :where(h1, h2, h3, h4, p, span, label, li, strong, small, div):not(.text-white) { color: var(--allo-rt-fg, #1f2937) !important; }',
      RT + ' ' + SC + ' :where(input:not([type="checkbox"]):not([type="radio"]):not([type="range"]), select, textarea) { background-color: var(--allo-rt-control, var(--allo-rt-surface-raised, #fffdf8)) !important; color: var(--allo-rt-fg, #1f2937) !important; border-color: var(--allo-rt-border, #94a3b8) !important; }',
      RT + ' ' + SC + ' button:not([class*="bg-indigo-6"]):not([class*="bg-indigo-7"]):not([class*="from-indigo-7"]):not([class*="bg-emerald-6"]):not([class*="bg-emerald-7"]):not([class*="from-emerald-7"]):not([class*="bg-blue-6"]):not([class*="bg-blue-7"]):not([class*="bg-purple-6"]):not([class*="bg-purple-7"]):not([class*="from-violet-7"]) { background-color: var(--allo-rt-control, var(--allo-rt-surface-raised, #fffdf8)) !important; color: var(--allo-rt-fg, #1f2937) !important; border-color: var(--allo-rt-border, #94a3b8) !important; }',
      RT + ' ' + SC + ' button:is([class*="bg-indigo-6"], [class*="bg-indigo-7"], [class*="from-indigo-7"], [class*="bg-blue-6"], [class*="bg-blue-7"], [class*="bg-purple-6"], [class*="bg-purple-7"], [class*="from-violet-7"]) { background-color: #3730a3 !important; background-image: none !important; color: #ffffff !important; border-color: #312e81 !important; }',
      RT + ' ' + SC + ' button:is([class*="bg-emerald-6"], [class*="bg-emerald-7"], [class*="from-emerald-7"]) { background-color: #047857 !important; background-image: none !important; color: #ffffff !important; border-color: #065f46 !important; }',
      on(DARK, '') + ' { background-color: #0f172a !important; color: #f1f5f9 !important; border-color: #334155 !important; color-scheme: dark; }',
      on(DARK, ' :where(div, section, article, aside, header, footer, li, details, label):is([class*="bg-"], [style*="background"]):not([class*="bg-indigo-6"]):not([class*="bg-indigo-7"]):not([class*="bg-emerald-6"]):not([class*="bg-emerald-7"]):not([class*="bg-blue-6"]):not([class*="bg-blue-7"])') + ' { background-color: #1e293b !important; background-image: none !important; color: #f1f5f9 !important; border-color: #475569 !important; }',
      on(DARK, ' :where(h1, h2, h3, h4, p, span, label, li, strong, small, div):not(.text-white)') + ' { color: #f1f5f9 !important; }',
      on(DARK, ' :where(input:not([type="checkbox"]):not([type="radio"]):not([type="range"]), select, textarea)') + ' { background-color: #020617 !important; color: #f8fafc !important; border-color: #64748b !important; }',
      on(DARK, ' button:not([class*="bg-indigo-6"]):not([class*="bg-indigo-7"]):not([class*="from-indigo-7"]):not([class*="bg-emerald-6"]):not([class*="bg-emerald-7"]):not([class*="from-emerald-7"]):not([class*="bg-blue-6"]):not([class*="bg-blue-7"]):not([class*="bg-purple-6"]):not([class*="bg-purple-7"]):not([class*="from-violet-7"])') + ' { background-color: #1e293b !important; color: #f8fafc !important; border-color: #64748b !important; }',
      on(DARK, ' button:is([class*="bg-indigo-6"], [class*="bg-indigo-7"], [class*="from-indigo-7"], [class*="bg-blue-6"], [class*="bg-blue-7"], [class*="bg-purple-6"], [class*="bg-purple-7"], [class*="from-violet-7"])') + ' { background-color: #4338ca !important; background-image: none !important; color: #ffffff !important; border-color: #818cf8 !important; }',
      on(DARK, ' button:is([class*="bg-emerald-6"], [class*="bg-emerald-7"], [class*="from-emerald-7"])') + ' { background-color: #047857 !important; background-image: none !important; color: #ffffff !important; border-color: #34d399 !important; }',
      on(HC, '') + ', ' + on(HC, ' :where(div, section, article, aside, header, footer, li, details, label):is([class*="bg-"], [style*="background"])') + ' { background-color: #000000 !important; background-image: none !important; color: #ffffff !important; border-color: #ffff00 !important; color-scheme: dark; }',
      on(HC, ' :where(h1, h2, h3, h4, p, span, label, li, strong, small, div)') + ' { color: #ffffff !important; }',
      on(HC, ' :where(input:not([type="checkbox"]):not([type="radio"]):not([type="range"]), select, textarea)') + ' { background-color: #000000 !important; color: #ffffff !important; border: 2px solid #ffff00 !important; }',
      on(HC, ' button') + ' { background-color: #000000 !important; background-image: none !important; color: #ffff00 !important; border: 2px solid #ffff00 !important; }',
      on(HC, ' button *') + ' { color: #ffff00 !important; }',
      on(HC, ' :focus-visible') + ' { outline: 3px solid #ffff00 !important; outline-offset: 2px !important; }',
      '}'
    ].join('\n');
    document.head.appendChild(st);
  }
  _ensureMathCreateA11yCss();

  function _safeSignature(value) {
    try { return JSON.stringify(value); } catch (_) { return ''; }
  }
  function _isAiTextBlocked(callGemini) {
    try {
      if (callGemini && callGemini._alloQrBlocked === true) return true;
      if (typeof window === 'undefined') return true;
      if (window._alloQrBlocked === true || window.__alloStudentAiDisabled === true || window.__alloAiSecretsLocked === true || window.__alloOfflineOnly === true || window.hideStudentAiFeatures === true) return true;
      var qm = window.__alloQrStudentMode;
      if (qm === true || (qm && typeof qm === 'object' && (qm.active === true || qm.aiDisabled === true || qm.aiPolicy === 'off' || qm.allowAi === false || qm.aiEnabled === false))) return true;
      var mp = window.ALLOFLOW_MANAGED_AI_POLICY;
      if (mp && typeof mp === 'object' && (mp.enabled === false || mp.disabled === true || mp.allowAi === false || mp.aiEnabled === false || mp.mode === 'disabled' || mp.mode === 'off' || (Array.isArray(mp.connections) && mp.connections.length === 0))) return true;
      var sp = window.StudentPolicy || (window.AlloModules && window.AlloModules.StudentPolicy);
      if (sp && typeof sp === 'object' && (sp.disabled === true || sp.aiDisabled === true || sp.allowAi === false || sp.aiEnabled === false || (typeof sp.isStudentAiDisabled === 'function' && sp.isStudentAiDisabled()) || (typeof sp.hideStudentAiFeatures === 'function' && sp.hideStudentAiFeatures()) || (typeof sp.isAiHidden === 'function' && sp.isAiHidden()) || (typeof sp.isAiAllowed === 'function' && !sp.isAiAllowed('text')))) return true;
      if (typeof window.__alloAiUsable === 'function' && !window.__alloAiUsable('text', callGemini)) return true;
      return false;
    } catch (_) {
      return true;
    }
  }
  function _safeBlockQty(block) {
    var n = Number(block && block.quantity);
    return Number.isFinite(n) ? Math.max(0, Math.min(30, Math.floor(n))) : 0;
  }

  var _lazyIcon = function (name) {
    return function (p) {
      var I = (window.AlloIcons && window.AlloIcons[name]) || window[name];
      return I ? React.createElement(I, p) : null;
    };
  };
  var X = _lazyIcon('X');
  var Sparkles = _lazyIcon('Sparkles');
  var GripVertical = _lazyIcon('GripVertical');
  var ArrowLeft = _lazyIcon('ArrowLeft');

  function MathCreateModal(props) { if (props && typeof props.t === 'function') _alloE2PropT = props.t; 
    var t = props.t || function (k, f) { return typeof f === 'string' ? f : k; };
    var onCloseProp = props.onClose || function () {};
    var addToast = props.addToast || function () {};
    var mathInput = typeof props.mathInput === 'string' ? props.mathInput : '';
    var setMathInput = props.setMathInput || function () {};
    var mathMode = props.mathMode;
    var setMathMode = props.setMathMode || function () {};
    var mathQuantity = props.mathQuantity || 5;
    var setMathQuantity = props.setMathQuantity || function () {};
    var mathSubject = props.mathSubject;
    var stemLabCreateMode = props.stemLabCreateMode || 'topic';
    var setStemLabCreateMode = props.setStemLabCreateMode || function () {};
    var showAssessmentBuilder = props.showAssessmentBuilder || false;
    var setShowAssessmentBuilder = props.setShowAssessmentBuilder || function () {};
    var assessmentBlocks = Array.isArray(props.assessmentBlocks) ? props.assessmentBlocks.filter(function (b) { return b && typeof b === 'object'; }) : [];
    var assessmentRunRef = React.useRef(false);
    var assessmentCacheRef = React.useRef(null);
    var assessmentMountedRef = React.useRef(true);
    var srTimerRef = React.useRef(null);
    var focusTimerRef = React.useRef(null);
    var onCloseRef = React.useRef(onCloseProp);
    onCloseRef.current = onCloseProp;
    var onClose = function () { return onCloseRef.current(); };
    var _assessmentBusy = React.useState(false), assessmentBusy = _assessmentBusy[0], setAssessmentBusy = _assessmentBusy[1];
    var _assessmentResult = React.useState(null), assessmentResult = _assessmentResult[0], setAssessmentResult = _assessmentResult[1];
    React.useEffect(function () {
      assessmentMountedRef.current = true;
      return function () {
        assessmentMountedRef.current = false;
        if (srTimerRef.current) { clearTimeout(srTimerRef.current); srTimerRef.current = null; }
        if (focusTimerRef.current) { clearTimeout(focusTimerRef.current); focusTimerRef.current = null; }
      };
    }, []);
    var setAssessmentBlocks = props.setAssessmentBlocks || function () {};
    var handleGenerateMath = props.handleGenerateMath;
    var setActiveView = props.setActiveView || function () {};
    var setHistory = props.setHistory || function () {};
    var callGemini = props.callGemini;
    var setExpandedTools = props.setExpandedTools;
    var useMathSourceContext = props.useMathSourceContext;
    var hasSourceOrAnalysis = props.hasSourceOrAnalysis;
    var gradeLevel = props.gradeLevel;
    var setShowStemLab = props.setShowStemLab;
    var setStemLabTab = props.setStemLabTab;
    var setStemLabTool = props.setStemLabTool;

    // Live region: the Lab's announceToSR stayed with the Lab.
    function tr(key, fallback, params) {
      var v = '';
      if (typeof t === 'function') {
        try { v = params !== undefined ? t(key, params) : t(key); } catch (_) { v = ''; }
      }
      var out = typeof v === 'string' && v.trim() && v !== key ? v : fallback;
      if (params && typeof params === 'object' && typeof out === 'string') {
        Object.keys(params).forEach(function (name) { out = out.split('{' + name + '}').join(String(params[name])); });
      }
      return out;
    }
    var _sr = React.useState('');
    var srMsg = _sr[0], setSrMsg = _sr[1];
    function announceToSR(msg) {
      if (srTimerRef.current) clearTimeout(srTimerRef.current);
      setSrMsg('');
      srTimerRef.current = setTimeout(function () {
        srTimerRef.current = null;
        if (assessmentMountedRef.current) setSrMsg(String(msg || ''));
      }, 30);
    }

    // Use the same MathLive dialog as the Math view. A request belongs to the
    // exact committed authoring context; late keyboard results cannot overwrite
    // a changed input, reordered/deleted block, or a different restored plan.
    var keyboardContextRef = React.useRef({ signature: '', revision: 0, props: props });
    var keyboardRequestRef = React.useRef(0);
    var _keyboardBusy = React.useState(false), keyboardBusy = _keyboardBusy[0], setKeyboardBusy = _keyboardBusy[1];
    var keyboardSignature = _safeSignature([mathInput, stemLabCreateMode, mathMode, mathSubject, gradeLevel, showAssessmentBuilder, assessmentBlocks]);
    React.useLayoutEffect(function () {
      var previous = keyboardContextRef.current;
      keyboardContextRef.current = {
        signature: keyboardSignature,
        revision: previous.revision + (previous.signature === keyboardSignature ? 0 : 1),
        props: props
      };
    });
    function appendMath(value, latex) {
      var current = String(value || '').trimEnd();
      var equation = '\\(' + String(latex || '').trim() + '\\)';
      return current ? current + ' ' + equation : equation;
    }
    function openAuthoringMath(blockId) {
      if (keyboardBusy) return;
      var launchElement = document.activeElement;
      var context = keyboardContextRef.current;
      var revision = context.revision;
      var requestId = ++keyboardRequestRef.current;
      var blocks = context.props.assessmentBlocks || [];
      var matches = blockId == null ? [] : blocks.filter(function (block) { return block.id === blockId; });
      if (blockId != null && matches.length !== 1) return;
      var initialValue = blockId == null ? context.props.mathInput || '' : matches[0].directive || '';
      var current = function () {
        return assessmentMountedRef.current && keyboardRequestRef.current === requestId
          && keyboardContextRef.current.revision === revision;
      };
      setKeyboardBusy(true);
      Promise.resolve().then(function () {
        if (window.AlloMathInput) return window.AlloMathInput;
        if (typeof window.__alloLoadPlugin !== 'function') throw new Error('Math keyboard is unavailable');
        return window.__alloLoadPlugin('mathlive_loader.js').then(function () { return window.AlloMathInput; });
      }).then(function (input) {
        if (!current()) return null;
        if (!input || typeof input.promptEquation !== 'function') throw new Error('Math keyboard did not initialize');
        return input.promptEquation({
          title: blockId == null ? _alloE2T("math_create.ui.add_math_to_your_prompt", "Add math to your prompt") : _alloE2T("math_create.ui.add_math_to_this_block_directive", "Add math to this block directive"),
          insertLabel: 'Insert math',
          hint: _alloE2T("math_create.ui.enter_fractions_powers_or_roots_preview", "Enter fractions, powers, or roots. Preview the equation here, then insert it as inline math into your text.")
        });
      }).then(function (result) {
        if (!result || !String(result.latex || '').trim() || !current()) return;
        var latest = keyboardContextRef.current.props;
        if (blockId == null) {
          if (typeof latest.setMathInput === 'function') latest.setMathInput(function (previous) {
            return current() && previous === initialValue ? appendMath(previous, result.latex) : previous;
          });
        } else if (typeof latest.setAssessmentBlocks === 'function') {
          latest.setAssessmentBlocks(function (previous) {
            if (!current() || !Array.isArray(previous)) return previous;
            var matching = previous.filter(function (block) { return block.id === blockId; });
            if (matching.length !== 1 || (matching[0].directive || '') !== initialValue) return previous;
            return previous.map(function (block) {
              return block.id === blockId ? { ...block, directive: appendMath(block.directive, result.latex) } : block;
            });
          });
        }
      }).catch(function () {
        if (current()) addToast(_alloE2T("math_create.ui.math_keyboard_is_unavailable_you_can", "Math keyboard is unavailable. You can still type LaTeX into the field."), 'error');
      }).finally(function () {
        if (assessmentMountedRef.current && keyboardRequestRef.current === requestId) {
          setKeyboardBusy(false);
          // MathLive restores focus before its promise settles. The launcher
          // was disabled then, so retry once React has re-enabled it. Do not
          // steal focus after a context switch or from another active control.
          if (focusTimerRef.current) clearTimeout(focusTimerRef.current);
          focusTimerRef.current = setTimeout(function () {
            focusTimerRef.current = null;
            if (assessmentMountedRef.current && keyboardRequestRef.current === requestId
                && launchElement && launchElement.isConnected && !launchElement.disabled
                && document.activeElement === document.body) launchElement.focus();
          }, 0);
        }
      });
    }
    function authoringMathButton(blockId, label) {
      return React.createElement('button', {
        type: 'button', 'aria-label': label, disabled: keyboardBusy,
        className: 'mt-2 min-h-[44px] rounded-lg border border-indigo-300 bg-indigo-50 px-3 py-2 text-sm font-bold text-indigo-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-50',
        onClick: function () { openAuthoringMath(blockId); }
      }, _alloE2T("math_create.ui.math_keyboard", "Math keyboard"));
    }

    // Dialog semantics: focus the close button on open, trap Tab, close on
    // Escape, restore focus on unmount.
    var dialogRef = React.useRef(null);
    var closeBtnRef = React.useRef(null);
    var backdropDownRef = React.useRef(false);
    React.useEffect(function () {
      var previouslyFocused = document.activeElement;
      if (closeBtnRef.current) { try { closeBtnRef.current.focus(); } catch (_) {} }
      function onKeyDown(e) {
        // MathLive owns keyboard events in its nested dialog, including the
        // Escape event that removes that dialog during capture.
        if (e.defaultPrevented || (typeof Node === 'function' && e.target instanceof Node && dialogRef.current && !dialogRef.current.contains(e.target))) return;
        if (e.isComposing || e.keyCode === 229) return;
        if (e.key === 'Escape' && (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey)) return;
        if (e.key === 'Escape') { e.preventDefault(); onClose(); return; }
        if (e.key !== 'Tab' || e.altKey || e.ctrlKey || e.metaKey || !dialogRef.current) return;
        var focusables = Array.prototype.filter.call(
          dialogRef.current.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), summary, [contenteditable="true"], [tabindex]:not([tabindex="-1"])'),
          function (el) {
            if (el.closest && el.closest('[hidden], [inert], [aria-hidden="true"]')) return false;
            if (typeof el.getClientRects === 'function' && el.getClientRects().length === 0) return false;
            return true;
          }
        );
        if (!focusables.length) return;
        var first = focusables[0], last = focusables[focusables.length - 1];
        if (!dialogRef.current.contains(document.activeElement) || document.activeElement === dialogRef.current) {
          e.preventDefault();
          try { (e.shiftKey ? last : first).focus(); } catch (_) {}
          return;
        }
        if (e.shiftKey) { if (document.activeElement === first) { e.preventDefault(); try { last.focus(); } catch (_) {} } }
        else if (document.activeElement === last) { e.preventDefault(); try { first.focus(); } catch (_) {} }
      }
      document.addEventListener('keydown', onKeyDown);
      return function () {
        document.removeEventListener('keydown', onKeyDown);
        if (previouslyFocused && previouslyFocused !== document.body && previouslyFocused !== document.documentElement && previouslyFocused.isConnected && typeof previouslyFocused.focus === 'function') {
          try { previouslyFocused.focus(); } catch (_) {}
        }
      };
    }, []);

    var assessmentSignature = _safeSignature([assessmentBlocks.filter(block => block && block.type !== 'fluency'), gradeLevel, mathSubject, props.leveledTextLanguage, props.translationMode, props.currentUiLanguage]);
    var assessmentMatchesSettings = !!assessmentResult && assessmentCacheRef.current?.result === assessmentResult
      && assessmentCacheRef.current.signature === assessmentSignature;
    function isPreparedForReview(section) {
      return !section.error && Array.isArray(section.problems) && section.requested > 0
        && section.problems.length === section.requested
        && (section.preparation?.prepared ?? section.preparation?.accepted) === section.requested
        && section.problems.every(problem => problem._verification?.verified === true
          || (problem._verification?.reviewRequired === true
            && ['unsupported_verification', 'answer_needs_review'].includes(problem._verification.reason)));
    }
    var assessmentReviewOnly = assessmentMatchesSettings && Array.isArray(assessmentResult.sections) && assessmentResult.sections.length > 0
      && assessmentResult.sections.every(isPreparedForReview)
      && Array.isArray(assessmentResult.content?.problems)
      && assessmentResult.content.problems.some(problem => problem._verification?.reviewRequired === true);
    var totalAssessmentQty = assessmentBlocks.reduce((sum, block) => sum + _safeBlockQty(block), 0);
    var assessmentGenerateLabel = assessmentReviewOnly ? 'Prepared - open to review'
      : (assessmentBusy ? 'Preparing (' : assessmentMatchesSettings && assessmentResult.content?.preparation?.status === 'partial'
        ? 'Retry incomplete sections (' : 'Generate All (')
        + totalAssessmentQty + ' problems)';

    var body = showAssessmentBuilder
      ? React.createElement("div", {
          className: "space-y-4 max-w-3xl mx-auto animate-in fade-in duration-200"
        }, /*#__PURE__*/React.createElement("div", {
          className: "flex items-center justify-between"
        }, /*#__PURE__*/React.createElement("div", {
          className: "flex items-center gap-3"
        }, /*#__PURE__*/React.createElement("button", {
          type: "button",
          onClick: () => setShowAssessmentBuilder(false),
          className: "min-w-11 min-h-11 inline-flex items-center justify-center p-2 hover:bg-slate-100 rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600",
          'aria-label': _alloE2T("math_create.ui.back", "Back")
        }, /*#__PURE__*/React.createElement(ArrowLeft, {
          size: 18,
          className: "text-slate-700",
          "aria-hidden": "true"
        })), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h3", {
          className: "text-lg font-bold text-slate-800"
        }, _alloE2T("math_create.ui.assessment_builder", "📋 Assessment Builder")), /*#__PURE__*/React.createElement("p", {
          className: "text-xs text-slate-600"
        }, _alloE2T("math_create.ui.compose_blocks_of_different_problem_types", "Compose blocks of different problem types into a custom assessment"))))), /*#__PURE__*/React.createElement("div", {
          className: "space-y-2"
        }, assessmentBlocks.map((block, idx) => /*#__PURE__*/React.createElement("div", {
          key: block.id,
          className: "bg-white rounded-xl border-2 border-slate-200 hover:border-indigo-300 p-3 flex items-start gap-2 transition-all group",
          draggable: true,
          onDragStart: e => { if (e && e.dataTransfer && typeof e.dataTransfer.setData === 'function') e.dataTransfer.setData('blockIdx', idx.toString()); },
          onDragOver: e => e.preventDefault(),
          onDrop: e => {
            e.preventDefault();
            const rawIdx = e && e.dataTransfer && typeof e.dataTransfer.getData === 'function' ? e.dataTransfer.getData('blockIdx') : '';
            const fromIdx = parseInt(rawIdx, 10);
            if (!Number.isInteger(fromIdx) || fromIdx < 0 || fromIdx >= assessmentBlocks.length || fromIdx === idx) return;
            const newBlocks = [...assessmentBlocks];
            const [moved] = newBlocks.splice(fromIdx, 1);
            if (!moved) return;
            newBlocks.splice(idx, 0, moved);
            setAssessmentBlocks(newBlocks);
          }
        }, /*#__PURE__*/React.createElement("div", {
          // Reordering used to be drag-only: this column held nothing but a
          // GripVertical in a plain div, so a keyboard or touch user could not
          // change block order at all (WCAG 2.5.7 dragging movements, 2.1.1
          // keyboard). The drag handlers above are kept — they still work for a
          // mouse — and these two native buttons are the equivalent path, the
          // same shape stem_tool_geologyexplorer.js already uses for its
          // reorderable list.
          //
          // The labels carry the POSITION rather than the block type, because
          // block.type is a machine value ('word_problems') and several blocks
          // commonly share one type — "Move block 2 up" is the only phrasing
          // that identifies which row is about to move.
          className: "flex flex-col items-center pt-1 text-slate-600 group-hover:text-slate-700"
        }, /*#__PURE__*/React.createElement("button", {
          type: "button",
          onClick: () => {
            if (idx === 0) return;
            const nb = [...assessmentBlocks];
            const [moved] = nb.splice(idx, 1);
            nb.splice(idx - 1, 0, moved);
            setAssessmentBlocks(nb);
            // Focus stays on this button, and its label silently becomes the
            // block's NEW position — a change a screen reader will not reliably
            // report on its own, so the move would be invisible to the user who
            // most needs confirming. stem_tool_coding.js announces its reorders
            // for exactly this reason.
            announceToSR((_alloE2T("math_create.ui.block_moved_up_to_position", "Block moved up to position") + " ") + idx + (" " + _alloE2T("math_create.ui.of", "of") + " ") + assessmentBlocks.length + '.');
          },
          disabled: idx === 0,
          className: "px-1 leading-none text-xs rounded outline-none hover:text-indigo-700 focus-visible:ring-2 focus-visible:ring-indigo-600 disabled:opacity-30 disabled:hover:text-slate-600",
          style: { minWidth: "44px", minHeight: "44px" },
          "aria-label": (_alloE2T("math_create.ui.move_block", "Move block") + " ") + (idx + 1) + (" " + _alloE2T("math_create.ui.up", "up"))
        }, "▲"), /*#__PURE__*/React.createElement(GripVertical, {
          size: 16,
          className: "cursor-grab active:cursor-grabbing",
          "aria-hidden": "true"
        }), /*#__PURE__*/React.createElement("button", {
          type: "button",
          onClick: () => {
            if (idx >= assessmentBlocks.length - 1) return;
            const nb = [...assessmentBlocks];
            const [moved] = nb.splice(idx, 1);
            nb.splice(idx + 1, 0, moved);
            setAssessmentBlocks(nb);
            announceToSR((_alloE2T("math_create.ui.block_moved_down_to_position", "Block moved down to position") + " ") + (idx + 2) + (" " + _alloE2T("math_create.ui.of", "of") + " ") + assessmentBlocks.length + '.');
          },
          disabled: idx >= assessmentBlocks.length - 1,
          className: "px-1 leading-none text-xs rounded outline-none hover:text-indigo-700 focus-visible:ring-2 focus-visible:ring-indigo-600 disabled:opacity-30 disabled:hover:text-slate-600",
          style: { minWidth: "44px", minHeight: "44px" },
          "aria-label": (_alloE2T("math_create.ui.move_block", "Move block") + " ") + (idx + 1) + (" " + _alloE2T("math_create.ui.down", "down"))
        }, "▼")), /*#__PURE__*/React.createElement("div", {
          className: "flex-1 space-y-2", style: { minWidth: 0 }
        }, /*#__PURE__*/React.createElement("div", {
          className: "flex flex-wrap items-center gap-2"
        }, /*#__PURE__*/React.createElement("span", {
          className: "text-xs font-bold text-slate-700", "aria-hidden": "true"
        }, (_alloE2T("math_create.ui.part", "Part") + " ") + (idx + 1)), /*#__PURE__*/React.createElement("select", {
          // 'aria-label': 'Question type' also sat here. This object already ends
          // with "aria-label": "Block type", and the last duplicate key wins, so
          // the first was dead — the control has always announced "Block type".
          value: block.type,
          onChange: e => {
            const nb = [...assessmentBlocks];
            nb[idx] = { ...nb[idx], type: e.target.value };
            setAssessmentBlocks(nb);
          },
          className: "px-3 py-1.5 min-h-[44px] text-sm font-bold border border-slate-400 rounded-lg focus:ring-2 focus:ring-indigo-400 outline-none",
          style: { minWidth: 0, maxWidth: "100%" },
          "aria-label": _alloE2T("math_create.ui.block_type", "Block type")
        }, /*#__PURE__*/React.createElement("option", {
          value: "computation"
        }, _alloE2T("math_create.ui.computation", "🔢 Computation")), /*#__PURE__*/React.createElement("option", {
          value: "word_problems"
        }, _alloE2T("math_create.ui.word_problems", "📝 Word Problems")), /*#__PURE__*/React.createElement("option", {
          value: "fluency"
        }, _alloE2T("math_create.ui.fluency_drill", "⏱️ Fluency Drill")), /*#__PURE__*/React.createElement("option", {
          value: "volume"
        }, _alloE2T("math_create.ui.volume", "📦 Volume")), /*#__PURE__*/React.createElement("option", {
          value: "fractions"
        }, _alloE2T("math_create.ui.fractions", "🍕 Fractions")), /*#__PURE__*/React.createElement("option", {
          value: "geometry"
        }, _alloE2T("math_create.ui.geometry", "📐 Geometry")), /*#__PURE__*/React.createElement("option", {
          value: "step_by_step"
        }, _alloE2T("math_create.ui.step_by_step", "📊 Step-by-Step")), /*#__PURE__*/React.createElement("option", {
          value: "custom"
        }, _alloE2T("math_create.ui.custom", "✨ Custom")), /*#__PURE__*/React.createElement("option", {
          value: "manipulative"
        }, _alloE2T("math_create.ui.manipulative_response", "🧱 Manipulative Response"))), /*#__PURE__*/React.createElement("span", {
          className: "text-xs font-bold text-slate-700", "aria-hidden": "true"
        }, _alloE2T("math_create.ui.how_many", "How many")), /*#__PURE__*/React.createElement("input", {
          type: "number",
          min: "1",
          max: "30",
          value: block.quantity,
          onChange: e => {
            const nb = [...assessmentBlocks];
            nb[idx] = { ...nb[idx], quantity: Math.max(1, Math.min(30, parseInt(e.target.value, 10) || 1)) };
            setAssessmentBlocks(nb);
          },
          className: "w-16 px-2 py-1.5 min-h-[44px] text-sm font-mono border border-slate-400 rounded-lg text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600",
          "aria-label": _alloE2T("math_create.ui.quantity", "Quantity")
        }), block.type === 'fluency' && /*#__PURE__*/React.createElement("span", {
          className: "px-2 py-0.5 text-xs font-bold bg-amber-100 text-amber-800 rounded-full"
        }, _alloE2T("math_create.ui.timed", "⏱ Timed")), block.type === 'manipulative' && /*#__PURE__*/React.createElement("span", {
          className: "px-2 py-0.5 text-xs font-bold bg-indigo-100 text-indigo-800 rounded-full"
        }, _alloE2T("math_create.ui.hands_on", "🧱 Hands-on"))), block.type === 'manipulative' && React.createElement('select', {
          value: block.manipulativeTool || '',
          'aria-label': (_alloE2T("math_create.ui.block", "Block") + " ") + (idx + 1) + (" " + _alloE2T("math_create.ui.manipulative", "manipulative")),
          className: 'w-full min-h-[44px] px-3 py-2 text-sm border border-slate-400 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600',
          onChange: e => setAssessmentBlocks(assessmentBlocks.map((item, i) => i === idx ? { ...item, manipulativeTool: e.target.value } : item))
        }, React.createElement('option', {value:''}, _alloE2T("math_create.ui.choose_the_best_manipulative", "Choose the best manipulative")),
          (window.AlloModules?.MathManipulativeGrader?.activityOptions || []).map(option => React.createElement('option', {key:option.id,value:option.id}, option.label))), /*#__PURE__*/React.createElement("input", {
          value: block.directive,
          onChange: e => {
            const nb = [...assessmentBlocks];
            nb[idx] = { ...nb[idx], directive: e.target.value };
            setAssessmentBlocks(nb);
          },
          placeholder: _alloE2T("math_create.ui.what_should_these_problems_cover_e", "What should these problems cover? (e.g. single-digit multiplication)"),
          // The placeholder was the only name this field had, and a placeholder
          // is gone the moment the user types — so anyone returning to a filled
          // form got an unlabelled text box (WCAG 3.3.2).
          "aria-label": (_alloE2T("math_create.ui.block", "Block") + " ") + (idx + 1) + (" " + _alloE2T("math_create.ui.directive", "directive")),
          className: "w-full px-3 py-2 min-h-[44px] text-sm border border-slate-400 rounded-lg focus:ring-2 focus:ring-indigo-400 outline-none placeholder-slate-500"
        }), authoringMathButton(block.id, "Open math keyboard for block " + (idx + 1) + " directive")), /*#__PURE__*/React.createElement("button", {
          type: "button",
          onClick: () => setAssessmentBlocks(assessmentBlocks.filter((_, i) => i !== idx)),
          className: "p-1 text-slate-600 hover:text-red-700 transition-colors flex items-center justify-center rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600",
          style: { minWidth: "44px", minHeight: "44px", flex: "0 0 auto" },
          title: _alloE2T("math_create.ui.remove_this_part", "Remove this part"),
          "aria-label": (_alloE2T("math_create.ui.remove_block", "Remove block") + " ") + (idx + 1)
        }, /*#__PURE__*/React.createElement(X, {
          size: 14,
          "aria-hidden": "true"
        }))))), /*#__PURE__*/React.createElement("button", { type: "button", "aria-label": _alloE2T("math_create.ui.add_block", "+ Add Block"),
          onClick: () => setAssessmentBlocks([...assessmentBlocks, {
            id: 'b-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7),
            type: 'computation',
            quantity: 5,
            directive: ''
          }]),
          className: "w-full py-2.5 min-h-[44px] border-2 border-dashed border-slate-400 text-indigo-700 font-bold text-sm rounded-xl hover:border-indigo-400 hover:text-indigo-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 transition-all"
        }, _alloE2T("math_create.ui.add_block", "+ Add Block")), assessmentBlocks.length === 0 && /*#__PURE__*/React.createElement("p", {
          className: "text-sm text-slate-700", "data-math-studio-builder-empty": "true"
        }, _alloE2T("math_create.ui.an_assessment_is_made_of_parts", "An assessment is made of parts. Add one for each kind of problem you want, such as 5 computation problems and 3 word problems.")), assessmentResult && React.createElement("div", { role: "status", className: "rounded-lg border border-amber-300 p-3 text-sm" }, (assessmentResult.sections || []).map((section, index) => React.createElement("p", { key: section.id || index }, (_alloE2T("math_create.ui.section", "Section") + " ") + (index + 1) + ': ' + (section.preparation?.prepared ?? section.preparation?.accepted ?? 0) + '/' + section.requested + (" " + _alloE2T("math_create.ui.prepared", "prepared;") + " ") + (section.preparation?.verified || 0) + (" " + _alloE2T("math_create.ui.answer_calculations_verified", "answer calculations verified;") + " ") + (section.preparation?.reviewRequired || 0) + (" " + _alloE2T("math_create.ui.need_teacher_review", "need teacher review")) + (section.error ? ' — ' + section.error : section.status === 'partial' ? (isPreparedForReview(section) ? (" " + _alloE2T("math_create.ui.teacher_review_needed", "- teacher review needed")) : (" " + _alloE2T("math_create.ui.review_or_retry_needed", "- review or retry needed"))) : ''))), (assessmentResult.content?.problems?.length || 0) > 0 && React.createElement("button", { type: "button", disabled: assessmentBusy, className: "mt-2 min-h-[44px] rounded bg-indigo-700 px-3 py-2 text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600", onClick: () => {
          if (typeof props.setGeneratedContent === 'function') props.setGeneratedContent({ id: assessmentResult.id, type: 'math', title: assessmentResult.content.title, data: assessmentResult.content });
          setActiveView('math'); onClose();
        } }, _alloE2T("math_create.ui.open_prepared_assessment", "Open prepared assessment"))), assessmentBlocks.length > 0 && /*#__PURE__*/React.createElement("div", {
          className: "flex flex-wrap gap-3 pt-2"
        }, /*#__PURE__*/React.createElement("button", { type: "button", "aria-label": _alloE2T("math_create.ui.generate_assessment_problems", "Generate assessment problems"), disabled: assessmentBusy || assessmentReviewOnly, "aria-busy": assessmentBusy,
          onClick: () => {
            if (assessmentReviewOnly) return;
            const fluencyBlocks = assessmentBlocks.filter(b => b.type === 'fluency');
            if (fluencyBlocks.length > 0 && assessmentBlocks.length === fluencyBlocks.length) {
              // Route to the LIVE fluency panel (MathFluencyPanel, mounted in the
              // sidebar math accordion under mathMode === 'Fluency Probes').
              // The old call here, startMathFluencyProbe(false), was the host's
              // DEAD implementation: its overlay was removed, so this button
              // showed a toast and nothing else while a 120s timer ran — and
              // before the finishMathFluencyProbe guard landed, that timer then
              // recorded a fabricated 0-attempt CBM result into the student's
              // probe history. The panel owns its own state, so all this button
              // must do is put it on screen.
              // Hand the panel what the blocks actually carry: their total
              // quantity. It used to be silently discarded at this seam
              // (migration plan enhancement #2). Free-text directives are NOT
              // parsed into settings; the panel consumes this slot once, on
              // mount, preserving supported counts and explaining any constraints.
              try {
                window.__alloFluencyPendingConfig = {
                  problemCount: fluencyBlocks.reduce((s, b) => s + (Math.floor(Number(b.quantity)) || 0), 0),
                  at: Date.now()
                };
                // For the case where the panel is ALREADY mounted (teacher was
                // in Fluency Probes mode before opening Math Studio).
                window.dispatchEvent(new CustomEvent('alloflow:fluency-pending-config'));
              } catch (e) {}
              if (typeof setMathMode === 'function') setMathMode('Fluency Probes');
              if (typeof setExpandedTools === 'function') setExpandedTools(prev => (Array.isArray(prev) && prev.includes('math')) ? prev : [...(Array.isArray(prev) ? prev : []), 'math']);
              onClose();
              // Not the old "Fluency drill started!" key: nothing has started —
              // the panel opened, and saying otherwise is how this button lied
              // for a month. Fallback-first pattern matches the rest of this file.
              addToast(tr('stem.fluency.panel_opened', 'Fluency Probes is open in the Math panel. Set the operation and press Start.'), 'info');
              return;
            }
            const nonFluencyBlocks = assessmentBlocks.filter(b => b.type !== 'fluency');
            // A MIXED assessment reaches here (the branch above only fires when
            // EVERY block is fluency), and fluency blocks cannot be generated
            // into a printed document — they are a timed interactive probe. They
            // used to be dropped without a word, so a teacher who composed
            // "10 computation + 1 fluency" got a document silently missing a
            // section. Say what is happening instead.
            if (fluencyBlocks.length > 0) {
              addToast(t('stem.fluency.mixed_blocks_note') || ('Note: ' + fluencyBlocks.length + ' fluency block(s) are not part of the generated document. Run them from the Math panel’s Fluency Probes mode.'), 'warning');
            }
            if (assessmentRunRef.current) return;
            if (_isAiTextBlocked(callGemini)) { addToast(tr("math_create.ui.ai_text_generation_is_disabled_or", "AI text generation is disabled or locked right now."), 'warning'); return; }
            if (nonFluencyBlocks.reduce((sum, block) => sum + _safeBlockQty(block), 0) > 200) { addToast(tr("math_create.ui.an_assessment_can_contain_up_to", "An assessment can contain up to 200 problems. Reduce the section quantities and try again."), 'warning'); return; }
            const helpers = window.AlloModules && window.AlloModules.GenerationHelpers;
            if (!helpers || typeof helpers.generateMathAssessment !== 'function') { addToast(tr("math_create.ui.math_preparation_is_still_loading_please", "Math preparation is still loading. Please try again."), 'warning'); return; }
            assessmentRunRef.current = true;
            setAssessmentBusy(true);
            const signature = assessmentSignature;
            const cached = assessmentCacheRef.current?.signature === signature ? assessmentCacheRef.current : null;
            helpers.generateMathAssessment(nonFluencyBlocks, {
              callGemini, grade: gradeLevel, subject: mathSubject, language: props.leveledTextLanguage,
              translationMode: props.translationMode, uiLanguage: props.currentUiLanguage, resolveTranslationPolicy: props.resolveTranslationPolicy,
              resourceId: cached?.result.id, previousSections: cached?.result.sections,
              onProgress: ({ index, total }) => { if (assessmentMountedRef.current) announceToSR((_alloE2T("math_create.ui.preparing_section", "Preparing section") + " ") + (index + 1) + (" " + _alloE2T("math_create.ui.of", "of") + " ") + total); }
            }).then(result => {
              if (!assessmentMountedRef.current) return;
              if (!result || !result.content || !result.content.preparation || !Array.isArray(result.sections)) {
                addToast(tr("math_create.ui.assessment_preparation_returned_an_incomplet", "Assessment preparation returned an incomplete result. Please try again."), 'error');
                return;
              }
              assessmentCacheRef.current = { signature, result };
              setAssessmentResult(result);
              if (Array.isArray(result.content.problems) && result.content.problems.length) {
                const item = { id: result.id, type: 'math', data: result.content, title: result.content.title, meta: (mathSubject || 'Math') + ' - Assessment', timestamp: new Date(), config: { grade: gradeLevel, language: props.leveledTextLanguage || 'English' } };
                setHistory(previous => {
                  const list = Array.isArray(previous) ? previous : [];
                  return list.some(entry => entry && entry.id === item.id) ? list.map(entry => entry && entry.id === item.id ? item : entry) : [...list, item];
                });
              }
              const p = result.content.preparation;
              const missingCount = Math.max(0, (Number(p.requested) || 0) - (Number(p.accepted) || 0));
              addToast(tr("math_create.ui.assessment_preparation_summary_toast", "{requested} requested, {prepared} prepared, {verified} answer calculations verified, {reviewRequired} need teacher review; {missing} missing.", { requested: p.requested, prepared: p.prepared ?? p.accepted, verified: p.verified || 0, reviewRequired: p.reviewRequired, missing: missingCount }), p.verificationStatus === 'verified' ? 'success' : 'warning');
            }).catch(error => { if (assessmentMountedRef.current) addToast(tr("math_create.ui.assessment_preparation_failed_please_try_aga", "Assessment preparation failed. Please try again."), 'error'); })
              .finally(() => { assessmentRunRef.current = false; if (assessmentMountedRef.current) setAssessmentBusy(false); });
          },
          style: { minWidth: "220px" },
          className: "flex-1 min-h-[44px] py-3 bg-gradient-to-r from-indigo-700 to-blue-700 text-white font-bold rounded-xl text-sm hover:from-indigo-800 hover:to-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 transition-all shadow-lg shadow-indigo-200 flex items-center justify-center gap-2"
        }, /*#__PURE__*/React.createElement(Sparkles, {
          size: 16,
          "aria-hidden": "true"
        }), assessmentGenerateLabel), /*#__PURE__*/React.createElement("button", { type: "button", "aria-label": _alloE2T("math_create.ui.save_plan_to_resources", "Save plan to Resources"),
          onClick: () => {
            const stemAssessment = {
              id: 'stem-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8),
              type: 'stem-assessment',
              title: (_alloE2T("math_create.ui.assessment_plan", "Assessment plan -") + " ") + (mathSubject || _alloE2T("math_create.ui.general_math", "General Math")),
              timestamp: Date.now(),
              config: { grade: gradeLevel, language: props.leveledTextLanguage || 'English' },
              data: {
                resourceKind: 'plan',
                blocks: assessmentBlocks.map(b => ({
                  ...b
                })),
                subject: mathSubject || 'General Math',
                totalProblems: assessmentBlocks.reduce((s, b) => s + _safeBlockQty(b), 0),
                results: null
              }
            };
            setHistory(prev => [...(Array.isArray(prev) ? prev : []), stemAssessment]);
            addToast(tr("math_create.ui.assessment_plan_saved_toast", "Assessment plan saved to Resources ({count} blocks). Generated questions are saved separately.", { count: assessmentBlocks.length }), 'success');
          },
          className: "min-h-[44px] py-3 px-5 bg-gradient-to-r from-emerald-700 to-teal-700 text-white font-bold rounded-xl text-sm hover:from-emerald-800 hover:to-teal-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2 transition-all shadow-lg shadow-emerald-200 flex items-center justify-center gap-2"
        }, _alloE2T("math_create.ui.save_plan_to_resources_2", "💾 Save plan to Resources"))), React.createElement("p", { className: "text-sm text-slate-700", role: "note" }, _alloE2T("math_create.ui.save_plan_stores_the_block_settings", "Save plan stores the block settings. Generated questions, answer keys, and steps save automatically as a separate math resource. Student answers are saved when submitted; unsubmitted answers are not saved.")))
      : React.createElement("div", {
          className: "space-y-5 max-w-3xl mx-auto animate-in fade-in duration-200"
        }, /*#__PURE__*/React.createElement("div", {
          className: "flex flex-wrap items-center gap-2"
        }, [{
          id: 'topic',
          label: _alloE2T("math_create.ui.from_topic", "📋 From Topic")
        }, {
          id: 'content',
          label: '📖 From My Content'
        }, {
          id: 'solve',
          label: _alloE2T("math_create.ui.solve_one", "✏️ Solve One")
        }].map(m => /*#__PURE__*/React.createElement("button", { type: "button", "aria-label": m.label.replace(/[^\w\s]/g, '').trim() + (" " + _alloE2T("math_create.ui.mode", "mode")),
          // The chosen mode was shown by colour alone (WCAG 1.4.1, 4.1.2).
          "aria-pressed": stemLabCreateMode === m.id,
          key: m.id,
          onClick: () => setStemLabCreateMode(m.id),
          className: `min-h-[44px] px-4 py-2 rounded-xl text-sm font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 transition-all ${stemLabCreateMode === m.id ? 'bg-indigo-700 text-white shadow-lg shadow-indigo-200' : 'bg-white border border-slate-400 text-slate-700 hover:border-indigo-600 hover:text-indigo-700'}`
        }, m.label)), /*#__PURE__*/React.createElement("div", {
          className: "flex-1"
        }), /*#__PURE__*/React.createElement("button", {
          type: "button",
          // Direct door to the live timed-fluency panel (MathFluencyPanel in the
          // sidebar math accordion). Before this, Create's only fluency path was
          // hidden inside the Assessment Builder \u2014 compose blocks, set every one
          // to "fluency", press Generate \u2014 which nobody would discover. Same
          // routing as that branch; the panel owns its own state.
          "aria-label": t('stem.fluency.probe_button_aria') || 'Open the timed fluency probe in the Math panel',
          onClick: () => {
            if (typeof setMathMode === 'function') setMathMode('Fluency Probes');
            if (typeof setExpandedTools === 'function') setExpandedTools(prev => (Array.isArray(prev) && prev.includes('math')) ? prev : [...(Array.isArray(prev) ? prev : []), 'math']);
            onClose();
            addToast(tr('stem.fluency.panel_opened', 'Fluency Probes is open in the Math panel. Set the operation and press Start.'), 'info');
          },
          className: "min-h-[44px] px-4 py-2 rounded-xl text-sm font-bold bg-white text-indigo-700 border-2 border-indigo-200 hover:border-indigo-400 hover:bg-indigo-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 transition-all flex items-center gap-2"
        }, "\u23F1\uFE0F " + (t('stem.fluency.probe_button') || 'Fluency Probe')), /*#__PURE__*/React.createElement("button", { type: "button", "aria-label": _alloE2T("math_create.ui.open_assessment_builder", "Open assessment builder"),
          onClick: () => setShowAssessmentBuilder(true),
          className: "min-h-[44px] px-4 py-2 rounded-xl text-sm font-bold bg-gradient-to-r from-violet-700 to-purple-700 text-white shadow-lg shadow-purple-200 hover:from-violet-800 hover:to-purple-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-600 transition-all flex items-center gap-2"
        }, _alloE2T("math_create.ui.build_assessment", "📋 Build Assessment"))), stemLabCreateMode === 'topic' && /*#__PURE__*/React.createElement("div", {
          className: "flex flex-wrap items-center gap-2"
        }, /*#__PURE__*/React.createElement("span", {
          className: "text-xs font-bold text-slate-600 uppercase"
        }, _alloE2T("math_create.ui.style", "Style:")), [{
          // Values are the fixed mode ids the sidebar select and the math prompt use;
          // a translated label as the value broke both outside English.
          val: 'Step-by-Step',
          label: t('stem.solver.stepbystep') || 'Step-by-Step'
        }, {
          val: 'Conceptual',
          label: t('stem.solver.conceptual') || 'Conceptual'
        }, {
          val: 'Real-World Application',
          label: t('stem.solver.realworld') || 'Real-World'
        }].map(s => /*#__PURE__*/React.createElement("button", { type: "button", "aria-label": s.label + (" " + _alloE2T("math_create.ui.style_2", "style")),
          "aria-pressed": mathMode === s.val,
          key: s.val,
          // Choosing the active style again clears it. There was no way back to a
          // plain problem set once any style had been picked.
          onClick: () => setMathMode(mathMode === s.val ? 'Problem Set Generator' : s.val),
          className: `px-3 py-1.5 min-h-[44px] rounded-lg text-xs font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 transition-all ${mathMode === s.val ? 'bg-blue-100 text-blue-800 border border-blue-600' : 'bg-white border border-slate-400 text-slate-700 hover:border-blue-400'}`
        }, s.label)), /*#__PURE__*/React.createElement("span", {
          className: "text-xs text-slate-600", "data-math-studio-style-note": "true"
        }, ['Step-by-Step', 'Conceptual', 'Real-World Application'].indexOf(mathMode) === -1 ? _alloE2T("math_create.ui.optional_with_none_chosen_you_get", "Optional. With none chosen you get a standard problem set.") : _alloE2T("math_create.ui.choose_it_again_to_clear", "Choose it again to clear."))), /*#__PURE__*/React.createElement("div", {
          className: "bg-slate-50 rounded-xl p-4 border border-slate-400"
        }, /*#__PURE__*/React.createElement("textarea", {
          value: mathInput,
          onChange: e => setMathInput(e.target.value),
          placeholder: stemLabCreateMode === 'solve' ? _alloE2T("math_create.ui.enter_a_math_problem_to_solve", "Enter a math problem to solve step-by-step...") : stemLabCreateMode === 'content' ? _alloE2T("math_create.ui.paste_or_describe_content_to_generate", "Paste or describe content to generate math problems from...") : _alloE2T("math_create.ui.enter_topic_standard_or_description_e", "Enter topic, standard, or description (e.g. \"3rd grade multiplication word problems\")..."),
          className: "w-full h-28 px-4 py-3 text-sm border border-slate-500 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none resize-none bg-white text-slate-900",
          "aria-label": _alloE2T("math_create.ui.math_problem_input", "Math problem input")
        }), authoringMathButton(null, "Open math keyboard for math prompt"), stemLabCreateMode === 'content' && /*#__PURE__*/React.createElement("p", {
          // "From My Content" never needed the teacher to re-paste the lesson:
          // handleGenerateMath attaches the current source itself, gated on the
          // useMathSourceContext flag (a MathPanel checkbox, default on). The
          // placeholder said "Paste or describe content", so teachers pasted
          // text the app already holds. Say what will actually happen instead.
          className: "text-xs mt-2 font-semibold " + (useMathSourceContext !== false && hasSourceOrAnalysis ? "text-emerald-800" : "text-amber-800"),
          role: "note"
        }, useMathSourceContext !== false && hasSourceOrAnalysis
          ? (t('stem.solver.content_source_attached') || '📎 Your current lesson content is attached automatically. Describe what to focus on; no need to paste it.')
          : hasSourceOrAnalysis
            ? (t('stem.solver.content_source_off') || 'Source attachment is turned off in the Math panel settings, so only what you type here is used.')
            : (t('stem.solver.content_source_none') || 'No lesson content is loaded yet. Add source text first, or describe the content here.')
        ), stemLabCreateMode !== 'solve' && /*#__PURE__*/React.createElement("div", {
          className: "flex items-center gap-4 mt-3"
        }, /*#__PURE__*/React.createElement("span", {
          className: "text-xs font-bold text-slate-700"
        }, _alloE2T("math_create.ui.quantity_2", "Quantity:")), /*#__PURE__*/React.createElement("input", {
          type: "range",
          min: "1",
          max: "20",
          value: mathQuantity,
          onChange: e => setMathQuantity(parseInt(e.target.value, 10) || 1),
          // The visible "Quantity:" caption beside this slider is a <span>, which
          // names nothing. An unnamed range input announces only a bare number.
          "aria-label": _alloE2T("math_create.ui.quantity", "Quantity"),
          className: "flex-1 min-h-[44px] h-1.5 bg-indigo-200 rounded-lg appearance-none cursor-pointer accent-indigo-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
        }), /*#__PURE__*/React.createElement("span", {
          className: "text-sm font-bold text-indigo-700 w-8 text-center"
        }, mathQuantity))), /*#__PURE__*/React.createElement("button", { type: "button", "aria-label": tr("math.generate_problems_aria", "Generate math problems"),
          onClick: () => {
            if (_isAiTextBlocked(callGemini)) { addToast(tr("math_create.ui.ai_text_generation_is_disabled_or", "AI text generation is disabled or locked right now."), 'warning'); return; }
            // Resolve the mode ONCE and hand it to handleGenerateMath as
            // modeOverride. This button used to stage the mode and navigate to
            // the math view without ever generating — the teacher had to find
            // the sidebar's Generate themselves. The staging-vs-state race that
            // likely caused that (a freshly set mode is not yet readable) is
            // exactly what the modeOverride parameter exists for.
            let resolvedMode;
            if (stemLabCreateMode === 'content') {
              resolvedMode = 'Word Problems from Source';
            } else if (stemLabCreateMode === 'solve') {
              resolvedMode = 'Freeform Builder';
            } else {
              resolvedMode = (mathMode === 'Freeform Builder' || mathMode === 'Word Problems from Source') ? 'Problem Set Generator' : mathMode;
            }
            setMathMode(resolvedMode);
            if (typeof handleGenerateMath === 'function') {
              // switchView=true: handleGenerateMath clears stale content and
              // sets activeView('math') itself.
              handleGenerateMath(stemLabCreateMode === 'solve' ? 'Solve 1 problem: ' + mathInput : mathInput, true, resolvedMode);
              // Close so the teacher sees the generation progress they just
              // started. The old "stay open" comment here dated from when this
              // button generated nothing, so closing WAS abrupt: it dumped you
              // on an unchanged math view. Assessment building is unaffected —
              // the Builder has its own generate path and stays open.
              onClose();
            } else {
              // Older host without the handler in the bag: old behaviour.
              setActiveView('math');
            }
          },
          disabled: !mathInput.trim(),
          "aria-describedby": !mathInput.trim() ? "math-studio-generate-hint" : undefined,
          className: "w-full min-h-[44px] py-3 bg-gradient-to-r from-indigo-700 to-blue-700 text-white font-bold rounded-xl text-sm hover:from-indigo-800 hover:to-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 disabled:opacity-40 transition-all shadow-lg shadow-indigo-200 flex items-center justify-center gap-2"
        }, /*#__PURE__*/React.createElement(Sparkles, {
          size: 16,
          "aria-hidden": "true"
        }), " ", stemLabCreateMode === 'solve' ? _alloE2T("math_create.ui.solve_problem", "Solve Problem") : _alloE2T("math_create.ui.generate_problems", "Generate Problems")), !mathInput.trim() && /*#__PURE__*/React.createElement("p", {
          id: "math-studio-generate-hint", className: "text-xs text-slate-700 text-center", style: { marginTop: "6px" }
        }, stemLabCreateMode === 'solve' ? _alloE2T("math_create.ui.type_a_problem_above_to_turn", "Type a problem above to turn this on.") : stemLabCreateMode === 'content' ? _alloE2T("math_create.ui.paste_or_describe_your_content_above", "Paste or describe your content above to turn this on.") : _alloE2T("math_create.ui.type_a_topic_above_to_turn", "Type a topic above to turn this on.")), /*#__PURE__*/React.createElement("div", {
          className: "flex flex-wrap items-center gap-2 pt-1"
        }, /*#__PURE__*/React.createElement("span", {
          className: "text-xs text-slate-600 font-bold uppercase"
        }, _alloE2T("math_create.ui.tools", "Tools:")), [{
          // @tool volume
          id: 'volume',
          icon: '📦',
          label: t('stem.assessment.volume_explorer') || 'Volume Explorer'
        }, {
          id: 'numberline',
          icon: '📏',
          label: t('stem.assessment.number_line') || 'Number Line'
        }, {
          // @tool areamodel
          id: 'areamodel',
          icon: '🟧',
          label: t('stem.assessment.area_model') || 'Area Model'
        }, {
          id: 'fractionViz',
          icon: '🍕',
          label: t('stem.assessment.fraction_lab') || 'Fraction Lab'
        }].map(tool => /*#__PURE__*/React.createElement("button", { type: "button", "aria-label": (_alloE2T("math_create.ui.open", "Open") + " ") + tool.label,
          key: tool.id,
          onClick: () => {
            onClose();
            try { if (typeof window.__alloEnsureStemPluginLoaded === 'function') window.__alloEnsureStemPluginLoaded(tool.id); } catch (e) {}
            if (typeof setStemLabTool === 'function') setStemLabTool(tool.id);
            if (typeof setStemLabTab === 'function') setStemLabTab('explore');
            if (typeof setShowStemLab === 'function') setShowStemLab(true);
          },
          className: "min-h-[44px] px-3 py-1.5 text-xs font-bold bg-slate-50 text-slate-700 border border-slate-400 rounded-lg hover:bg-indigo-50 hover:text-indigo-700 hover:border-indigo-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 transition-all flex items-center gap-1"
        }, tool.icon, " ", tool.label))));

    return React.createElement("div", {
      "data-math-create-backdrop": "true",
      className: "fixed inset-0 z-[120] bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 no-print print:hidden",
      onMouseDown: function (e) { backdropDownRef.current = e.target === e.currentTarget; },
      onClick: function (e) {
        var startedOnBackdrop = backdropDownRef.current;
        backdropDownRef.current = false;
        if (startedOnBackdrop && e.target === e.currentTarget) onClose();
      }
    }, React.createElement("div", {
      ref: dialogRef,
      "data-math-create-modal": "true",
      role: "dialog",
      "aria-modal": "true",
      "aria-labelledby": "math-create-title",
      className: "allo-docsuite bg-white text-slate-900 rounded-2xl shadow-2xl w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden"
    }, React.createElement("div", {
      className: "flex items-center justify-between px-5 py-4 border-b border-slate-200 bg-gradient-to-r from-indigo-50 to-blue-50"
    }, React.createElement("div", null,
      React.createElement("h2", { id: "math-create-title", className: "font-bold text-slate-800 text-lg" }, "🧮 " + (t('math_create.title') || 'Math Studio')),
      React.createElement("p", { className: "text-xs text-slate-600" }, t('math_create.subtitle') || 'Create math problems, assessments, and fluency practice.')
    ), React.createElement("button", {
      ref: closeBtnRef, type: "button", onClick: onClose,
      className: "min-w-11 min-h-11 inline-flex items-center justify-center text-slate-700 hover:text-slate-900 text-2xl leading-none px-2 py-1 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600",
      "aria-label": t('common.close') || 'Close Math Studio'
    }, React.createElement(X, { size: 20, "aria-hidden": "true" }))),
      React.createElement("div", { className: "p-5 overflow-y-auto flex-1" }, body),
      React.createElement("div", { role: "status", "aria-live": "polite", "aria-atomic": "true", className: "sr-only" }, srMsg)
    ));
  }

  window.AlloModules = window.AlloModules || {};
  window.AlloModules.MathCreate = { MathCreateModal: MathCreateModal };
  Object.freeze(window.AlloModules.MathCreate);
  window.AlloModules.MathCreateModule = true;
})();
