// Presentation only. Screen selection and command dispatch stay in the host.
(function () {
  'use strict';
  window.AlloModules = window.AlloModules || {};
  if (window.AlloModules.VoiceCommandsView) return;
  const React = window.React;
  function _ensureVoiceCommandsA11yCss() {
    if (typeof document === 'undefined' || !document.head || typeof document.getElementById !== 'function' || typeof document.createElement !== 'function') return;
    if (document.getElementById('allo-voice-commands-a11y-css')) return;
    try {
      const st = document.createElement('style');
      st.id = 'allo-voice-commands-a11y-css';
      const SC = '[data-voice-help-modal="true"], [data-voice-review-strip="true"], [data-voice-global-dock="true"]';
      st.textContent =
        `:is(${SC}) :where(button, a, summary, input, select, textarea, [tabindex]):focus-visible { outline: 3px solid #93c5fd !important; outline-offset: 2px !important; }\n` +
        `@media (prefers-reduced-motion: reduce) { :is(${SC}), :is(${SC}) * { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; transition-duration: 0.01ms !important; scroll-behavior: auto !important; } }\n` +
        `@media (forced-colors: active) { :is(${SC}), [data-voice-help-modal="true"] [role="dialog"] { background: Canvas !important; color: CanvasText !important; border: 2px solid CanvasText !important; } :is(${SC}) button { background: ButtonFace !important; color: ButtonText !important; border: 2px solid ButtonText !important; } :is(${SC}) button[aria-pressed="true"] { background: Highlight !important; color: HighlightText !important; border-color: Highlight !important; } :is(${SC}) :focus-visible { outline: 3px solid Highlight !important; outline-offset: 2px !important; } }`;
      document.head.appendChild(st);
    } catch (_) {}
  }
  _ensureVoiceCommandsA11yCss();
  const screens = {
    'confirm': { chips: ['Read dialog', 'Confirm', 'Cancel'],
      hint: 'Confirmation dialog active. Say read dialog, confirm, or cancel.' },
    'prompt': { chips: ['Read prompt', 'Accept', 'Cancel'],
      hint: 'Input prompt active. Say read prompt, enter followed by your answer, or cancel.' },
    'audit-close': { chips: ['Save and close', 'Discard and close', 'Cancel'],
      hint: 'Unsaved PDF audit close guard active. Say save and close, discard and close, or cancel.' },
    'voice-help': { chips: ['Read commands', 'Scroll down', 'Close'],
      hint: 'Voice Commands guide active. Say read commands, scroll down, or close.' },
    'end-session-preview': { chips: ['Read summary', 'Keep session open', 'End session now'],
      hint: 'End Live Session review active. Say read summary, keep session open, or end session now.' },
    'save': { chips: ['Read filename', 'Save lesson only', 'Save now', 'Cancel'],
      hint: 'Save dialog active. Say read filename, set filename to, save now, or cancel.' },
    'student-submit': { chips: ['Where am I', 'Submit now', 'Cancel'],
      hint: 'Submit Work dialog active. Say where am I, submit now, or cancel.' },
    'voice-settings': { chips: ['Read voice settings', 'Faster', 'Louder', 'Patient listening mode', 'Close'],
      hint: 'Voice Settings active. Say use Whisper, faster, louder, patient listening mode, or close.' },
    'text-settings': { chips: ['Read text settings', 'Bigger text', 'Warm theme', 'High contrast theme', 'Reading ruler', 'Close'],
      hint: 'Text Settings active. Say bigger text, warm theme, high contrast theme, dyslexia font, reading ruler, or close.' },
    'translate': { chips: ['Translate to Spanish', 'Current resource only', 'Whole workspace', 'Translate now', 'Cancel'],
      hint: 'Translation dialog active. Say translate to Spanish, current resource only, whole workspace, translate now, or cancel.' },
    'delivery': { chips: ['Prepare live lesson', 'Preview walkthrough', 'Share by QR', 'Print or export', 'Cancel'],
      hint: 'Delivery review active — nothing shared with students yet.' },
    'timer': { chips: ['Start timer', 'Pause timer', 'Set timer to 15 minutes', 'Add 5 minutes', 'How much time is left', 'Close timer'],
      hint: 'Study Timer active. Say start timer, pause timer, set timer to 15 minutes, add 5 minutes, or close timer.' },
    'notebook': { chips: ['List entries', 'Open entry 1', 'Describe notebook', 'Close notebook'],
      hint: 'Notebook active. Say list entries, open entry 1, or close notebook.' },
    'directions': { chips: ['Read directions', 'Auto draft goals', 'Save directions', 'Cancel'],
      hint: 'Assignment Directions active. Say set title to, dictate directions, add goal, save directions, or cancel.' },
    'source-gen': { chips: ['Describe source generator', 'Set length to short', 'Set tone to narrative', 'Generate passage', 'Close'],
      hint: 'Source Generator active. Say set topic to, set level to, set length to, set tone to, generate passage, or close.' },
    'export': { chips: ['Switch to worksheet', 'Include answer key', 'High contrast theme', 'Print now', 'Close export'],
      hint: 'Print and Export review active. Say switch to worksheet, include answer key, print now, or close export.' },
    'export-menu': { chips: ['Print', 'Worksheet', 'HTML', 'Slides', 'Close'],
      hint: 'Export Menu active. Say print, worksheet, HTML, slides, export QTI, or close.' },
    'url-source': { chips: ['Where am I', 'Run search', 'Import url', 'Close'],
      hint: 'Online Resource Finder active. Say search for a topic, set url to an address, import url, or close.' },
    'read-this-page': { chips: ['Read', 'Pause', 'Next', 'Previous', 'Repeat', 'Close reader'],
      hint: 'Read This Page active. Say read, pause, resume, next, previous, repeat, or close reader.' },
    'student-signals': { chips: ["I'm stuck", 'Slow down', 'Repeat that', "I'm ready", 'Close'],
      hint: "Teacher Signal panel active. Say I'm stuck, slow down, repeat that, I'm ready, or close." },
    'project-settings': { chips: ['Read project settings', 'Toggle dictation', 'Guided preset', 'Balanced preset', 'Close'],
      hint: 'Project Settings active. Say read project settings, turn on or turn off dictation or socratic tutor, guided preset, or close.' },
    'ai-setup': { chips: ['Read AI status', 'Close AI settings'],
      hint: 'AI Setup active. Say read AI status or close AI settings. API keys are entered manually for privacy.' },
    'hints-modal': { chips: ['Read messages', 'Read hints', 'Clear messages', 'Close'],
      hint: 'Hints and Messages active. Say read messages, read hints, apply hint 1, clear messages, or close.' },
    'info-modal': { chips: ['About', 'Features', 'Privacy', 'Open source', 'Close'],
      hint: 'AlloFlow Info active. Say about, features, privacy, atlas, open source, or close.' },
    'visual-supports': { chips: ['First then boards', 'Visual schedules', 'Close visual supports'],
      hint: 'Visual Supports active. Say first then boards, visual schedules, or close visual supports.' },
    'student-entry': { chips: ['Different codename', 'Start new work', 'Go back'],
      hint: 'Student setup active. Say different codename, start new work, or go back.' },
    'xp-modal': { chips: ['Read progress', 'Read history', 'Close'],
      hint: 'XP and Level Progress active. Say read progress, read history, or close.' },
    'udl-guide': { chips: ['Read last reply', 'Expand', 'Save chat', 'Close guide'],
      hint: 'UDL Guide active. Say read last reply, ask followed by your question, expand, save chat, or close.' },
    'class-session': { chips: ['Session status', 'Open groups', 'End session', 'Close'],
      hint: 'Live Class Session dialog active. Say session status, open groups, switch pacing mode, end session, or close.' },
    'learning-hub': { chips: ['List tools', 'Reading library', 'Test prep', 'SEL hub', 'Close'],
      hint: 'Learning Hub active. Say list tools, reading library, test prep, SEL hub, STEAM lab, or close.' },
    'educator-hub': { chips: ['List tools', 'Accessibility lab', 'Community catalog', 'Close'],
      hint: 'Educator Hub active. Say list tools, accessibility lab, community catalog, class analytics, or close.' },
    'group-session': { chips: ['List groups', 'Close groups'],
      hint: 'Class Groups active. Say list groups, create group followed by a name, or close groups.' },
    'storybook-export': { chips: ['Export storybook', 'Export text only', 'Close'],
      hint: 'Adventure Storybook Export active. Say export storybook, export with pictures, export text only, or close.' },
    'word-sounds': { chips: ['Next word', 'Previous word', 'Reveal answer', 'Pace class', 'Close'],
      hint: 'Word Sounds active. Say next word, previous word, reveal answer, pace class, or close.' },
  };

  const listeningPhrases = ['Patient listening mode', 'Voice status', 'What did you hear', 'Use on-device Whisper', 'Use auto voice', 'Pause voice', 'Stop listening', 'Yes / Sí', 'Cancel / Cancelar'];
  const readingPhrases = ['Read this page', 'Speak faster', 'Speak slower', 'Normal voice speed', 'Louder', 'Quieter', 'Scroll down', 'Scroll up', 'Scroll to top'];
  const studyPhrases = ['Where am I', 'Open text settings', 'Open voice settings', 'Command study timer', 'Command open my notebook', 'Open recent messages', 'Open my XP', 'About AlloFlow', 'Command translate', 'Open project settings'];
  // The app dispatches a known phrase. Its translated description is display
  // text only, so importing a language file cannot change a voice command.
  const phraseKeys = Object.freeze({
    "Confirm": "common.confirm",
    "Cancel": "common.cancel",
    "Close": "common.close",
    "Print": "common.print",
    "Pause": "common.pause",
    "Next": "common.next",
    "Previous": "common.previous",
    "Expand": "common.expand",
    "Repeat": "voice.repeat_button",
    "Read filename": "save_dialog.cmd_read_filename",
    "Reading ruler": "reading_settings.ruler",
    "Different codename": "modals.entry.cmd_randomize_codename",
    "Start new work": "modals.entry.cmd_start_new_work",
    "Go back": "common.back",
    "Yes / Sí": "common.activity_controls.yes",
    "Cancel / Cancelar": "common.cancel",
    "HTML": ""
  });
  const listedPhrases = new Map([
    ...Object.values(screens).flatMap(screen => screen.chips),
    ...listeningPhrases, ...readingPhrases, ...studyPhrases
  ].map(phrase => [phrase.toLowerCase(), phrase]));
  const dockStyle = { maxHeight: '55vh', overflowY: 'auto', overflowWrap: 'anywhere' };

  function _ensureVoiceCommandsA11yCss() {
    if (typeof document === 'undefined' || !document.head || typeof document.getElementById !== 'function' || typeof document.createElement !== 'function') return;
    if (document.getElementById('allo-voice-commands-a11y-css')) return;
    const st = document.createElement('style');
    st.id = 'allo-voice-commands-a11y-css';
    st.textContent = [
      '@media print { [data-voice-help-modal], [data-voice-review-strip], [data-voice-global-dock] { display: none !important; } }',
      '@media (prefers-reduced-motion: reduce) { [data-voice-help-modal] *, [data-voice-review-strip] *, [data-voice-global-dock] * { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; transition-duration: 0.01ms !important; scroll-behavior: auto !important; } }',
      '@media (forced-colors: active) { [data-voice-help-modal] > div, [data-voice-review-strip], [data-voice-global-dock] { background: Canvas !important; color: CanvasText !important; border: 2px solid CanvasText !important; } [data-voice-help-modal] button, [data-voice-review-strip] button, [data-voice-global-dock] button { background: ButtonFace !important; color: ButtonText !important; border: 1px solid ButtonText !important; } [data-voice-help-modal] :focus-visible, [data-voice-review-strip] :focus-visible, [data-voice-global-dock] :focus-visible { outline: 3px solid Highlight !important; outline-offset: 2px !important; } }',
      ':is(html.theme-contrast, html[data-reading-theme="highContrast"], body.theme-contrast) :is([data-voice-help-modal] > div, [data-voice-review-strip], [data-voice-global-dock]) { background-color: #000000 !important; color: #ffff00 !important; border: 2px solid #ffff00 !important; }',
      ':is(html.theme-contrast, html[data-reading-theme="highContrast"], body.theme-contrast) :is([data-voice-help-modal], [data-voice-review-strip], [data-voice-global-dock]) :where(h2, h3, p, span, bdi) { color: #ffff00 !important; }',
      ':is(html.theme-contrast, html[data-reading-theme="highContrast"], body.theme-contrast) :is([data-voice-help-modal], [data-voice-review-strip], [data-voice-global-dock]) button { background-color: #000000 !important; color: #ffff00 !important; border: 2px solid #ffff00 !important; }',
      ':is(html.theme-contrast, html[data-reading-theme="highContrast"], body.theme-contrast) :is([data-voice-help-modal], [data-voice-review-strip], [data-voice-global-dock]) button[aria-pressed="true"] { background-color: #ffff00 !important; color: #000000 !important; border-color: #ffff00 !important; }',
      ':is(html.theme-contrast, html[data-reading-theme="highContrast"], body.theme-contrast) :is([data-voice-help-modal], [data-voice-review-strip], [data-voice-global-dock]) :focus-visible { outline: 3px solid #ffff00 !important; outline-offset: 2px !important; }'
    ].join('\n');
    document.head.appendChild(st);
  }

  window.AlloModules.VoiceCommandsView = function VoiceCommandsView({
    showVoiceHelpModal, setShowVoiceHelpModal, screenActions, handleVoiceQuickCommand,
    reviewKind, showDock, voiceInterimText, alloVoiceSessionStatus, disableAnimations,
    lastVoiceNarration, hasSelectedMode, t, stopAudio, stopVoice
  }) {
    const closeHelpBtnRef = React.useRef(null);
    const helpDialogRef = React.useRef(null);
    const helpPointerInsideRef = React.useRef(false);
    const closeHelpRef = React.useRef(setShowVoiceHelpModal);
    closeHelpRef.current = setShowVoiceHelpModal;
    React.useEffect(() => { _ensureVoiceCommandsA11yCss(); }, []);

    React.useEffect(() => {
      if (!showVoiceHelpModal || typeof document === 'undefined') return undefined;
      const dialog = helpDialogRef.current;
      if (!dialog) return undefined;
      const previousFocus = document.activeElement;
      const backdrop = dialog.parentElement;
      const isolated = [];
      const seen = new Set();
      let branch = backdrop || dialog;
      while (branch && branch.parentElement) {
        const parent = branch.parentElement;
        Array.from(parent.children || []).forEach((node) => {
          const liveSel = '[aria-live], [role="status"], [role="alert"], [data-toast-region], [data-voice-review-strip], [data-voice-global-dock]';
          if (!node || node === branch || seen.has(node) || /^(SCRIPT|STYLE|LINK|TEMPLATE)$/i.test(node.tagName) || (typeof node.matches === 'function' && node.matches(liveSel)) || (typeof node.querySelector === 'function' && !!node.querySelector(liveSel))) return;
          seen.add(node);
          isolated.push({
            node,
            hadInert: node.hasAttribute('inert'),
            ariaHidden: node.getAttribute('aria-hidden'),
          });
          try { node.inert = true; } catch (_) {}
          node.setAttribute('inert', '');
          node.setAttribute('aria-hidden', 'true');
        });
        if (parent === document.body) break;
        branch = parent;
      }
      const alloScrollLock = window.__alloScrollLockState || (window.__alloScrollLockState = { count: 0, prev: '' });
      const alloScrollLocked = !!document.body;
      if (alloScrollLocked && ++alloScrollLock.count === 1) { alloScrollLock.prev = document.body.style.overflow; document.body.style.overflow = 'hidden'; }
      const trapStack = window.__alloFocusTrapStack || (window.__alloFocusTrapStack = []);
      const trap = { root: dialog };
      trapStack.push(trap);
      const isTopTrap = () => trapStack[trapStack.length - 1] === trap;
      const getFocusable = () => Array.from(dialog.querySelectorAll(
        'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), summary, [tabindex]:not([tabindex="-1"])'
      )).filter((el) => !el.closest('[hidden], [inert], [aria-hidden="true"]'));
      const closeBtn = closeHelpBtnRef.current || dialog.querySelector('[data-voice-help-close="true"]');
      try { (closeBtn || getFocusable()[0] || dialog).focus(); } catch (_) {}
      const onKeyDown = (event) => {
        if (!dialog.isConnected || event.defaultPrevented || event.isComposing || event.nativeEvent?.isComposing || event.keyCode === 229 || !isTopTrap() || event.altKey || event.ctrlKey || event.metaKey) return;
        if (event.target && typeof event.target.closest === 'function' && event.target.closest('[data-allo-reading-settings]')) return;
        if (event.key === 'Escape') {
          if (typeof document !== 'undefined' && document.querySelector('[data-allo-reading-settings]')) return;
          try { if (event.target && typeof event.target.matches === 'function' && event.target.matches('select:open')) return; } catch (_) {}
          event.preventDefault();
          event.stopPropagation();
          if (typeof closeHelpRef.current === 'function') closeHelpRef.current(false);
          return;
        }
        if (event.key !== 'Tab') return;
        const focusable = getFocusable();
        if (!focusable.length) { event.preventDefault(); dialog.focus(); return; }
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
      return () => {
        document.removeEventListener('keydown', onKeyDown);
        if (alloScrollLocked) { alloScrollLock.count = Math.max(0, alloScrollLock.count - 1); if (alloScrollLock.count === 0 && document.body) document.body.style.overflow = alloScrollLock.prev; }
        isolated.forEach(({ node, hadInert, ariaHidden }) => {
          if (!node || !node.isConnected) return;
          if (!hadInert) { node.removeAttribute('inert'); try { node.inert = false; } catch (_) {} }
          if (ariaHidden == null) node.removeAttribute('aria-hidden');
          else if (ariaHidden !== 'true') node.setAttribute('aria-hidden', ariaHidden);
        });
        let wasTopTrap = true;
        for (let i = trapStack.length - 1; i >= 0 && trapStack[i] !== trap; i--) {
          const other = trapStack[i] && trapStack[i].root;
          if (!other || !(other === dialog || (typeof other.contains === 'function' && (other.contains(dialog) || dialog.contains(other))))) { wasTopTrap = false; break; }
        }
        const trapIndex = trapStack.indexOf(trap);
        if (trapIndex !== -1) trapStack.splice(trapIndex, 1);
        if (wasTopTrap && previousFocus && previousFocus !== document.body && previousFocus !== document.documentElement && previousFocus.isConnected && typeof previousFocus.focus === 'function') {
          try { previousFocus.focus(); } catch (_) {}
        }
      };
    }, [showVoiceHelpModal]);

    const handleVoiceRovingKeyDown = (event) => {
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
    const tr = (key, fallback, params) => {
      const label = typeof t === 'function' ? t(key) : undefined;
      const text = typeof label === 'string' && label.trim() && label !== key ? label : fallback;
      return params ? text.replace(/\{(\w+)\}/g, (token, name) =>
        Object.hasOwn(params, name) ? String(params[name]) : token) : text;
    };
    const shownPhrase = (command) => {
      const phrase = listedPhrases.get(String(command).toLowerCase());
      if (!phrase) return <bdi>“{command}”</bdi>;
      const key = Object.hasOwn(phraseKeys, phrase) ? phraseKeys[phrase]
        : 'voice.actions.' + phrase.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
      const label = key ? tr(key, phrase) : phrase;
      const [en, es] = phrase.split(' / ');
      const showLabel = label.toLowerCase() !== phrase.toLowerCase();
      return <span className="inline-flex max-w-full flex-col items-center gap-0.5" style={{ overflowWrap: 'anywhere' }}>
        {showLabel && <span>{label}</span>}
        <span dir="ltr" className={showLabel ? 'font-normal opacity-90' : ''}>
          <bdi lang="en">“{en}”</bdi>{es && <> / <bdi lang="es">“{es}”</bdi></>}
        </span>
      </span>;
    };
    const hear = text => tr('voice.hearing', 'Hearing: “{text}”', { text: '\u2068' + text + '\u2069' });
    const statusLabel = (paused, speaking) => {
      if (paused) return tr('voice.paused_badge', 'Paused');
      if (speaking) return tr('voice.speaking_badge', 'Speaking');
      const state = alloVoiceSessionStatus?.state;
      if (state === 'starting') return tr('voice.starting_badge', 'Starting');
      if (state === 'processing' || state === 'transcribing' || state === 'recovering') return tr('voice.processing_badge', 'Processing');
      return tr('voice.listening_badge', 'Listening');
    };
    const reviewHint = screen => {
      if (reviewKind === 'delivery') return tr('voice.review_delivery', screen.hint);
      if (reviewKind === 'ai-setup') return tr('voice.review_ai', screen.hint);
      const title = tr('voice.screen.' + reviewKind.replace(/-/g, '_'), '');
      return title ? tr('voice.review_hint', screen.hint, { screen: title }) : screen.hint;
    };
    return (
      <>
        {showVoiceHelpModal && (() => {
          const _vhActions = [...new Set((Array.isArray(screenActions) ? screenActions : []).filter(item => typeof item === 'string' && item.trim()))];
          const _vhRun = (phrase) => { setShowVoiceHelpModal(false); handleVoiceQuickCommand(phrase); };
          return (
            <div
              data-voice-help-modal="true"
              data-help-key="voice_commands_modal"
              role="presentation"
              className="no-print fixed inset-0 z-[2147483058] flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm"
              onMouseDown={(ev) => { helpPointerInsideRef.current = ev.target !== ev.currentTarget; }}
              onClick={(ev) => {
                if (helpPointerInsideRef.current) { helpPointerInsideRef.current = false; return; }
                if (ev.target === ev.currentTarget) setShowVoiceHelpModal(false);
              }}
            >
              <div
                ref={helpDialogRef}
                tabIndex={-1}
                role="dialog"
                aria-modal="true"
                aria-labelledby="allo-voice-help-title"
                onMouseDown={() => { helpPointerInsideRef.current = true; }}
                onClick={(ev) => ev.stopPropagation()}
                className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-2xl border-2 border-indigo-400/70 bg-slate-900 p-5 text-start text-slate-50 shadow-2xl"
              >
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-slate-700 pb-3">
                  <div>
                    <h2 id="allo-voice-help-title" className="text-lg font-black text-white">{tr('voice.help_title', "Voice Commands Quick Reference")}</h2>
                    <p className="text-xs text-slate-300">{tr('voice.help_intro', "Choose an action or say a phrase in quotation marks. Press {toggle} to turn Voice Access on or off. Press {space} to stop spoken replies.", { toggle: '\u2066Alt+Shift+V\u2069', space: tr('voice.space_key', 'Space') })}</p>
                  </div>
                  <button
                    ref={closeHelpBtnRef}
                    type="button"
                    data-voice-help-close="true"
                    onClick={() => setShowVoiceHelpModal(false)}
                    className="min-h-11 rounded-full border border-slate-600 bg-slate-800 px-4 py-2 text-xs font-bold text-white hover:bg-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                  >
                    {tr('common.close', "Close")}
                  </button>
                </div>
                <div className="space-y-4 text-xs">
                  {_vhActions.length > 0 && (
                    <div>
                      <h3 className="mb-2 text-xs font-black uppercase tracking-wider text-emerald-300">{tr('voice.help_here', "On this screen")}</h3>
                      <div data-voice-help-group="screen" onKeyDown={handleVoiceRovingKeyDown} className="flex flex-wrap gap-1.5">
                        {_vhActions.map((act) => (
                          <button
                            key={act}
                            type="button"
                            data-help-key="voice_commands_screen_action"
                            onClick={() => _vhRun(act)}
                            className="min-h-11 rounded-full border border-emerald-400/60 bg-emerald-950/70 px-3 py-1 font-bold text-emerald-100 hover:bg-emerald-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                          >
                            {shownPhrase(act)}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                  <div>
                    <h3 className="mb-2 text-xs font-black uppercase tracking-wider text-indigo-300">{tr('voice.help_listening', "Listening and safety")}</h3>
                    <div className="flex flex-wrap gap-1.5">
                      {listeningPhrases.map((item) => (
                        <span key={item} className="inline-flex min-h-9 items-center rounded-full border border-slate-700 bg-slate-800 px-3 py-1 font-semibold text-slate-100">{shownPhrase(item)}</span>
                      ))}
                    </div>
                  </div>
                  <div>
                    <h3 className="mb-2 text-xs font-black uppercase tracking-wider text-indigo-300">{tr('voice.help_reading', "Reading, voice and scrolling")}</h3>
                      <div data-voice-help-group="reading" onKeyDown={handleVoiceRovingKeyDown} className="flex flex-wrap gap-1.5">
                      {readingPhrases.map((item) => (
                        <button
                          key={item}
                          type="button"
                          data-help-key="voice_commands_reading_action"
                          onClick={() => _vhRun(item)}
                          className="min-h-11 rounded-full border border-indigo-400/50 bg-indigo-950/70 px-3 py-1 font-bold text-indigo-100 hover:bg-indigo-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                        >
                          {shownPhrase(item)}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <h3 className="mb-2 text-xs font-black uppercase tracking-wider text-indigo-300">{tr('voice.help_settings', "Accessibility and study tools")}</h3>
                    <div data-voice-help-group="study" onKeyDown={handleVoiceRovingKeyDown} className="flex flex-wrap gap-1.5">
                      {studyPhrases.map((item) => (
                        <button
                          key={item}
                          type="button"
                          data-help-key="voice_commands_study_action"
                          onClick={() => _vhRun(item)}
                          className="min-h-11 rounded-full border border-slate-600 bg-slate-800 px-3 py-1 font-bold text-slate-100 hover:bg-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                        >
                          {shownPhrase(item)}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })()}
        {Object.hasOwn(screens, reviewKind) && (() => {
          const { chips: _rvChips } = screens[reviewKind];
          const _rvFallback = reviewHint(screens[reviewKind]);
          const _rvInterim = String(voiceInterimText || '').trim();
          const _rvLoop = typeof window !== 'undefined' && window.__alloVoiceLoop && typeof window.__alloVoiceLoop.getState === 'function' ? window.__alloVoiceLoop.getState() : null;
          const _rvSpeaking = !!(_rvLoop && _rvLoop.speaking) || (alloVoiceSessionStatus && alloVoiceSessionStatus.state === 'speaking');
          const _rvPaused = !!(_rvLoop && _rvLoop.paused) || (alloVoiceSessionStatus && alloVoiceSessionStatus.state === 'paused');
          const _rvMicMeter = (window.AlloModules && window.AlloModules.AlloMicMeter) || null;
          return (
            <div
              data-voice-review-strip="true"
              data-help-key="voice_commands_review_strip"
              role="region"
              aria-label={tr('voice.review_strip_aria', "Active voice review controls")}
              style={dockStyle}
              className="no-print fixed bottom-3 left-1/2 z-[2147483050] flex w-[min(95vw,52rem)] -translate-x-1/2 flex-wrap items-center justify-between gap-2 rounded-2xl border-2 border-indigo-400 bg-indigo-950/95 px-3.5 py-2 text-xs text-white shadow-2xl backdrop-blur"
            >
              <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
                <span className="inline-flex max-w-full flex-wrap items-center gap-1 rounded-full bg-indigo-700 px-2.5 py-0.5 text-xs font-black text-indigo-100">
                  <span aria-hidden="true">{_rvPaused ? '⏸️' : _rvSpeaking ? '🔊' : '🎙️'}</span>
                  {statusLabel(_rvPaused, _rvSpeaking)}
                </span>
                {_rvMicMeter && !_rvPaused && !_rvSpeaking && <_rvMicMeter active placement="inline" motionDisabled={disableAnimations} />}
                <span role="status" aria-live="polite" style={{ flexBasis: '12rem', overflowWrap: 'anywhere' }} data-voice-interim={_rvInterim ? 'true' : undefined} className={`break-words font-semibold ${_rvInterim ? 'italic text-amber-200' : 'text-indigo-50'}`}>
                  {_rvInterim ? hear(_rvInterim) : (String(lastVoiceNarration || '').trim() || _rvFallback)}
                </span>
              </div>
              <div data-voice-review-chips="true" onKeyDown={handleVoiceRovingKeyDown} className="flex flex-wrap items-center gap-1.5">
              {_rvSpeaking && stopAudio}
                {_rvChips.map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    data-review-voice-chip={chip}
                    data-help-key="voice_commands_screen_action"
                    title={tr('voice.click_or_say', "Choose this action or say “{command}”.", { command: chip })}
                    onClick={() => handleVoiceQuickCommand(chip)}
                    className="min-h-11 rounded-full border border-indigo-300/70 bg-indigo-900 px-3 py-1 text-xs font-bold text-indigo-100 hover:bg-indigo-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                  >
                    {shownPhrase(chip)}
                  </button>
                ))}
              </div>
            </div>
          );
        })()}
        {showDock && (() => {
          const _gdLoop = typeof window !== 'undefined' && window.__alloVoiceLoop && typeof window.__alloVoiceLoop.getState === 'function' ? window.__alloVoiceLoop.getState() : null;
          const _gdPaused = !!(_gdLoop && _gdLoop.paused) || (alloVoiceSessionStatus && alloVoiceSessionStatus.state === 'paused');
          const _gdSpeaking = !!(_gdLoop && _gdLoop.speaking) || (alloVoiceSessionStatus && alloVoiceSessionStatus.state === 'speaking');
          const _gdPatient = !!(_gdLoop && _gdLoop.patientMode);
          const _gdInterim = String(voiceInterimText || '').trim();
          const _gdMicMeter = (window.AlloModules && window.AlloModules.AlloMicMeter) || null;
          const engine = alloVoiceSessionStatus?.owner === 'agent-command' ? alloVoiceSessionStatus : null;
          const engineKey = ({ 'local-whisper': 'engine_whisper', 'browser-whisper': 'engine_whisper',
            'gemini-audio': 'engine_gemini', 'web-speech': 'engine_browser', off: 'engine_off' })[engine?.engine];
          const engineLabel = engine ? String(alloVoiceSessionStatus.engineLabel || '') : '';
          const _vEngineLabel = engineKey ? tr('voice.' + engineKey, engineLabel) : engineLabel;
          const _gdFallback = !hasSelectedMode
            ? tr('voice.dock_start', "Voice Access is on. Choose your role or open Commands for examples.")
            : tr('voice.dock_general', "Voice Access is on. Choose Commands for examples or press {toggle} to turn it off.", { toggle: '\u2066Alt+Shift+V\u2069' });
          return (
            <div
              data-voice-global-dock="true"
              data-help-key="voice_commands_global_dock"
              role="region"
              aria-label={tr('voice.global_dock_aria', "Live Voice Access dock")}
              style={dockStyle}
              className="no-print fixed bottom-3 left-1/2 z-[2147483050] flex w-[min(95vw,52rem)] -translate-x-1/2 flex-wrap items-center justify-between gap-2 rounded-2xl border-2 border-emerald-400/80 bg-slate-950/95 px-3.5 py-2 text-xs text-white shadow-2xl backdrop-blur"
            >
              <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
                <span className="inline-flex max-w-full flex-wrap items-center gap-1 rounded-full bg-emerald-500/20 border border-emerald-400/60 px-2.5 py-0.5 text-xs font-black text-emerald-200">
                  <span aria-hidden="true">{_gdPaused ? '⏸️' : _gdSpeaking ? '🔊' : '🎙️'}</span>
                  {statusLabel(_gdPaused, _gdSpeaking)}{_vEngineLabel ? <span className="opacity-90"> · {_vEngineLabel}</span> : null}
                </span>
                {_gdMicMeter && !_gdPaused && !_gdSpeaking && <_gdMicMeter active placement="inline" motionDisabled={disableAnimations} />}
                {_gdPatient && (
                  <span data-voice-patient-badge="true" className="inline-flex shrink-0 items-center rounded-full bg-amber-400/20 border border-amber-300/60 px-2 py-0.5 text-xs font-black text-amber-200">
                    {tr('voice.patient_badge', "Longer pauses")}
                  </span>
                )}
                <span role="status" aria-live="polite" style={{ flexBasis: '12rem', overflowWrap: 'anywhere' }} data-voice-interim={_gdInterim ? 'true' : undefined} className={`min-w-0 flex-1 break-words font-semibold ${_gdInterim ? 'italic text-amber-200' : 'text-slate-100'}`}>
                  {_gdInterim ? hear(_gdInterim) : (String(lastVoiceNarration || '').trim() || _gdFallback)}
                </span>
              </div>
              <div data-voice-dock-actions="true" onKeyDown={handleVoiceRovingKeyDown} className="flex min-w-0 flex-wrap items-center gap-1.5">
              {_gdSpeaking && stopAudio}
                <button
                  type="button"
                  data-voice-dock-patient="true"
                  data-help-key="voice_commands_patient_mode"
                  aria-pressed={_gdPatient}
                  onClick={() => handleVoiceQuickCommand('patient listening mode')}
                  className={`min-h-11 rounded-full border px-3 py-1 text-xs font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${_gdPatient ? 'border-amber-300 bg-amber-400 text-amber-950' : 'border-slate-600 bg-slate-800 text-slate-100 hover:bg-slate-700'}`}
                >
                  {_gdPatient ? tr('voice.patient_on', "Longer pauses on") : tr('voice.patient_mode', "Allow longer pauses")}
                </button>
                <button
                  type="button"
                  data-voice-dock-help="true"
                  data-help-key="voice_commands_what_can_i_say"
                  onClick={() => handleVoiceQuickCommand('what can I say')}
                  className="min-h-11 rounded-full border border-slate-600 bg-slate-800 px-3 py-1 text-xs font-bold text-slate-100 hover:bg-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  {tr('voice.help_ask', "What can I say?")}
                </button>
                <button
                  type="button"
                  data-voice-dock-commands="true"
                  data-help-key="voice_commands_open_guide"
                  onClick={() => setShowVoiceHelpModal(true)}
                  className="min-h-11 rounded-full border border-indigo-400/70 bg-indigo-900/80 px-3 py-1 text-xs font-bold text-indigo-100 hover:bg-indigo-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  {tr('voice.help_open', "Commands")}
                </button>
                <button
                  type="button"
                  data-voice-dock-pause="true"
                  data-help-key="voice_commands_pause"
                  onClick={() => {
                    const lp = typeof window !== 'undefined' ? window.__alloVoiceLoop : null;
                    if (!lp) return;
                    if (_gdPaused) lp.resume?.();
                    else lp.pause?.();
                  }}
                  className="min-h-11 rounded-full border border-slate-600 bg-slate-800 px-3 py-1 text-xs font-bold text-slate-100 hover:bg-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  {_gdPaused ? tr('common.activity_controls.resume', 'Resume') : tr('common.pause', 'Pause')}
                </button>
                <button
                  type="button"
                  data-voice-dock-stop="true"
                  data-help-key="voice_commands_stop"
                onClick={stopVoice}
                  className="min-h-11 rounded-full border border-rose-400/70 bg-rose-900/80 px-3 py-1 text-xs font-bold text-rose-100 hover:bg-rose-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  {tr('common.stop', "Stop")}
                </button>
              </div>
            </div>
          );
        })()}
      </>
    );
  };
})();
