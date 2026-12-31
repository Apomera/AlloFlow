// misc_components_source.jsx — Miscellaneous React components CDN module
// Extracted from AlloFlowANTI.txt 2026-04-21 (v3 audit — Module E).
//
// Contents:
//   AnimatedNumber (36 lines) — RAF-based tween from displayed value to target
//   ClozeInput (76 lines) — fill-in-the-blank input with status state machine
//   WordSoundsReviewPanel (899 lines) — pre-activity review modal for Word Sounds
//     lessons incl. the Sound Swap phoneme manipulation feature (added in parallel
//     commit 22b0aeb). Props-driven, takes `t` as a prop (no LanguageContext).
//
// All three components are fully props-driven with no closures over
// AlloFlowContent state. WordSoundsReviewPanel is also consumed by
// word_sounds_module.js via window.WordSoundsReviewPanel — the registration
// footer below preserves that consumption path.
//
// Icons used in WSRP: Ban, ChevronDown, ChevronLeft, ImageIcon, Play,
// RefreshCw, Sparkles. ClozeInput uses LanguageContext for t().

const _safeMiscImageUrl = (raw) => {
  if (typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed || /[\x00-\x1F\x7F]/.test(trimmed)) return '';
  if (/^data:image\/(?:png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=_\-\s]+$/i.test(trimmed)) return trimmed;
  if (/^(?:blob:|https:\/\/)/i.test(trimmed)) return trimmed;
  if (/^\/(?!\/)/.test(trimmed) || /^\.\//.test(trimmed)) return trimmed;
  return '';
};

const AnimatedNumber = ({ value, duration = 1000, disableAnimations = false }) => {
  const [displayValue, setDisplayValue] = useState(value);
  const startTimeRef = useRef(null);
  const startValueRef = useRef(value);
  const animationFrameRef = useRef(null);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() =>
    typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updatePreference = () => setPrefersReducedMotion(media.matches);
    updatePreference();
    if (media.addEventListener) media.addEventListener('change', updatePreference);
    else if (media.addListener) media.addListener(updatePreference);
    return () => {
      if (media.removeEventListener) media.removeEventListener('change', updatePreference);
      else if (media.removeListener) media.removeListener(updatePreference);
    };
  }, []);
  useEffect(() => {
    if (disableAnimations || prefersReducedMotion) {
        setDisplayValue(value);
        return;
    }
    if (value === displayValue) return;
    startValueRef.current = displayValue;
    startTimeRef.current = null;
    const animate = (timestamp) => {
      if (!startTimeRef.current) startTimeRef.current = timestamp;
      const progress = timestamp - startTimeRef.current;
      const percentage = Math.min(progress / duration, 1);
      const ease = (x) => (x === 1 ? 1 : 1 - Math.pow(2, -10 * x));
      const current = Math.round(startValueRef.current + (value - startValueRef.current) * ease(percentage));
      setDisplayValue(current);
      if (progress < duration) {
        animationFrameRef.current = requestAnimationFrame(animate);
      }
    };
    if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
    }
    animationFrameRef.current = requestAnimationFrame(animate);
    return () => {
        if (animationFrameRef.current) {
            cancelAnimationFrame(animationFrameRef.current);
        }
    };
  }, [value, duration, disableAnimations, prefersReducedMotion]);
  return <>{displayValue}</>;
};

// Bold every occurrence of the target word inside a sentence/story preview —
// the teacher's eye should land on the word the item is about. English-only
// content (the sentence activities are language-gated), so \b is safe here.
const wsHighlightTarget = (text, target) => {
  const tw = String(target || '').trim();
  const s = String(text || '');
  if (!tw) return s;
  const esc = tw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return s.split(new RegExp(`\\b(${esc})\\b`, 'gi')).map((p, i) =>
    p.toLowerCase() === tw.toLowerCase()
      ? <strong key={i} className="text-sky-800 font-black">{p}</strong>
      : p
  );
};

function _ensureClozeBlankThemeCss() {
  if (typeof document === 'undefined' || !document.head || typeof document.getElementById !== 'function' || typeof document.createElement !== 'function') return;
  if (document.getElementById('allo-cloze-blank-theme-css')) return;
  const style = document.createElement('style');
  style.id = 'allo-cloze-blank-theme-css';
  style.textContent = [
    '[data-cloze-blank="true"] :where([data-cloze-feedback], [data-cloze-hint], [data-cloze-check]) { max-inline-size: 100%; white-space: normal; overflow-wrap: anywhere; }',
    '@media (max-width: 600px) { [data-cloze-blank="true"] input { font-size: max(1rem,16px); } }',
    ':is(.theme-dark,html.dark,[data-reading-theme="dark"],[data-reading-theme="slate"]) [data-cloze-blank="true"] [data-cloze-feedback] { background: #302512 !important; color: #fef3c7 !important; }',
    ':is(.theme-contrast,[data-reading-theme="highContrast"],[data-reading-theme="high-contrast"]) [data-cloze-blank="true"] :is([data-cloze-feedback],button) { background: #000 !important; color: #ff0 !important; border: 2px solid #ff0 !important; }',
    '[data-cloze-blank="true"] input::placeholder { color: #64748b; opacity: 1; }',
    // Reading Themes (warm, sepia, blue, green, rose, dyslexia, dim, dark, highContrast)
    '[data-reading-theme]:where(:not([data-reading-theme=""]):not([data-reading-theme="default"])) [data-cloze-blank="true"] input { background-color: var(--allo-rt-surface-raised, #ffffff) !important; color: var(--allo-rt-fg, #0f172a) !important; border-color: var(--allo-rt-border, #a85b2f) !important; }',
    '[data-reading-theme]:where(:not([data-reading-theme=""]):not([data-reading-theme="default"])) [data-cloze-blank="true"] input::placeholder { color: var(--allo-rt-muted, var(--allo-rt-fg, #6f4d3a)) !important; opacity: 1; }',
    '[data-reading-theme]:where(:not([data-reading-theme=""]):not([data-reading-theme="default"])) [data-cloze-blank="true"][data-cloze-armed="true"] input, [data-reading-theme]:where(:not([data-reading-theme=""]):not([data-reading-theme="default"])) [data-cloze-blank="true"][data-cloze-status="active"] input { background-color: var(--allo-rt-surface-muted, #f6dcc9) !important; border-color: var(--allo-rt-focus, #1d4ed8) !important; }',
    '[data-reading-theme]:where(:not([data-reading-theme=""]):not([data-reading-theme="default"])) [data-cloze-blank="true"][data-cloze-status="success"] input { background-color: color-mix(in srgb, var(--allo-rt-ok, #126836) 14%, var(--allo-rt-surface-raised, #ffffff)) !important; color: var(--allo-rt-ok, #126836) !important; border-color: var(--allo-rt-ok, #126836) !important; }',
    '[data-reading-theme]:where(:not([data-reading-theme=""]):not([data-reading-theme="default"])) [data-cloze-blank="true"][data-cloze-status="error"] input { background-color: color-mix(in srgb, var(--allo-rt-err, #b21f24) 12%, var(--allo-rt-surface-raised, #ffffff)) !important; color: var(--allo-rt-err, #b21f24) !important; border-color: var(--allo-rt-err, #b21f24) !important; }',
    '[data-reading-theme]:where(:not([data-reading-theme=""]):not([data-reading-theme="default"])) [data-cloze-blank="true"] [data-cloze-check-badge="true"] { background-color: var(--allo-rt-surface-raised, #ffffff) !important; color: var(--allo-rt-ok, #126836) !important; }',
    '[data-reading-theme]:where(:not([data-reading-theme=""]):not([data-reading-theme="default"])) [data-cloze-blank="true"] [data-cloze-passage-form="true"] { color: var(--allo-rt-ok, #126836) !important; }',
    // Dark Mode (.theme-dark, html.dark, dark reading theme)
    ':is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-cloze-blank="true"] input { background-color: #0f172a !important; color: #f8fafc !important; border-color: #60a5fa !important; }',
    ':is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-cloze-blank="true"] input::placeholder { color: #94a3b8 !important; opacity: 1; }',
    ':is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-cloze-blank="true"][data-cloze-armed="true"] input, :is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-cloze-blank="true"][data-cloze-status="active"] input { background-color: #1e3a8a !important; color: #ffffff !important; border-color: #93c5fd !important; }',
    ':is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-cloze-blank="true"][data-cloze-status="success"] input { background-color: #064e3b !important; color: #a7f3d0 !important; border-color: #34d399 !important; }',
    ':is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-cloze-blank="true"][data-cloze-status="error"] input { background-color: #7f1d1d !important; color: #fecaca !important; border-color: #f87171 !important; }',
    ':is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-cloze-blank="true"] [data-cloze-check-badge="true"] { background-color: #0f172a !important; color: #34d399 !important; }',
    ':is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-cloze-blank="true"] [data-cloze-passage-form="true"] { color: #6ee7b7 !important; }',
    // High Contrast (.theme-contrast, highContrast)
    ':is(.theme-contrast, [data-reading-theme="highContrast"]) [data-cloze-blank="true"] input { background-color: #000000 !important; color: #ffff00 !important; border: 2px solid #ffff00 !important; }',
    ':is(.theme-contrast, [data-reading-theme="highContrast"]) [data-cloze-blank="true"] input::placeholder { color: #ffff00 !important; opacity: 0.85; }',
    ':is(.theme-contrast, [data-reading-theme="highContrast"]) [data-cloze-blank="true"][data-cloze-armed="true"] input, :is(.theme-contrast, [data-reading-theme="highContrast"]) [data-cloze-blank="true"][data-cloze-status="active"] input { background-color: #ffff00 !important; color: #000000 !important; border: 2px solid #ffff00 !important; }',
    ':is(.theme-contrast, [data-reading-theme="highContrast"]) [data-cloze-blank="true"]:is([data-cloze-armed="true"], [data-cloze-status="active"]) input::placeholder { color: #000000 !important; opacity: 1; }',
    ':is(.theme-contrast, [data-reading-theme="highContrast"]) [data-cloze-blank="true"][data-cloze-status="success"] input { background-color: #003300 !important; color: #00ff00 !important; border: 2px solid #00ff00 !important; }',
    ':is(.theme-contrast, [data-reading-theme="highContrast"]) [data-cloze-blank="true"][data-cloze-status="error"] input { background-color: #000000 !important; color: #ff8080 !important; border: 2px dashed #ff8080 !important; }',
    ':is(.theme-contrast, [data-reading-theme="highContrast"]) [data-cloze-blank="true"] [data-cloze-check-badge="true"] { background-color: #000000 !important; color: #00ff00 !important; }',
    ':is(.theme-contrast, [data-reading-theme="highContrast"]) [data-cloze-blank="true"] [data-cloze-passage-form="true"] { color: #00ff00 !important; }'
  ].join('\n');
  document.head.appendChild(style);
}

const ClozeInput = React.memo(({ targetWord, onCorrect, isSolved, acceptedAnswers, displayWord, passageWord, meaning, sentenceContext }) => {
  const { t } = useContext(LanguageContext);
  useEffect(() => { _ensureClozeBlankThemeCss(); }, []);
  // The word that belongs in THIS blank is the one the blank replaced, which is
  // `passageWord`. It used to be derived from the lesson's language setting
  // instead (`displayWord`), which is wrong whenever an occurrence does not
  // match that setting: a Spanish passage that still carries the English term
  // in one sentence got the Spanish term wedged back in on solve.
  const _passage = passageWord || displayWord || targetWord;
  // What the learner themselves put in the blank, once it was accepted. Kept so
  // a correct answer is never silently rewritten into another language. Typing
  // the English term into a Spanish lesson used to flip the blank to Spanish,
  // which reads as "you were corrected" rather than "you were right".
  const [entered, setEntered] = useState('');
  const [val, setVal] = useState(isSolved ? _passage : '');
  const [status, setStatus] = useState(isSolved ? 'success' : 'neutral');
  const errorTimerRef = React.useRef(null);
  const clearErrorTimer = () => {
      if (errorTimerRef.current) {
          clearTimeout(errorTimerRef.current);
          errorTimerRef.current = null;
      }
  };
  const inputRef = React.useRef(null);
  const composing = React.useRef(false);
  const accepted = React.useRef(!!isSolved);
  const [feedback, setFeedback] = useState('');
  const helpId = React.useId();
  React.useLayoutEffect(() => {
      // The bank floats above the reading. A wrapped hint can now be
      // underneath it even though the input itself was visible.
      if (feedback && inputRef.current) inputRef.current.dispatchEvent(new CustomEvent('allo:cloze-feedback', { bubbles: true }));
  }, [feedback]);
  const tx = (key, fallback, params) => {
    const msg = t(key, params);
    return typeof msg === 'string' && msg.trim() && msg !== key ? msg : fallback;
  };
  useEffect(() => () => clearErrorTimer(), []);
  useEffect(() => {
      clearErrorTimer();
      composing.current = false;
      accepted.current = !!isSolved;
      setFeedback('');
      if (isSolved) {
          setVal(entered || _passage);
          setStatus('success');
      } else {
          setVal('');
          setEntered('');
          setStatus('neutral');
      }
  }, [isSolved, _passage, targetWord]);

  // Keep the existing accent leniency for Latin vocabulary. Marks in other
  // scripts can be vowels, tone signs or voicing (か and が are different).
  const normalize = raw => {
      if (raw == null) return '';
      let text = String(raw).trim().toLowerCase();
      try { text = text.normalize('NFD').replace(/(\p{Script=Latin})\p{M}+/gu, '$1').normalize('NFC'); } catch (_) {}
      // Preserve decimal points, signs, fractions, units and operators.
      // A space between digits must never make "1 2" into "12".
      if (/[\p{N}\p{Sm}#%‰°/⁄]/u.test(text)) {
          return text.replace(/\u2212/g, '-').replace(/⁄/g, '/')
              .replace(/\s*([+\-*/=<>%])\s*/gu, '$1').replace(/\s+/gu, ' ');
      }
      return text.replace(/[^\p{L}\p{N}\p{M}]/gu, '');
  };
  const answerMatches = (input, target) => {
      const a = normalize(input);
      const b = normalize(target);
      if (a && b) return a === b;
      // Punctuation alone must not become a match for every empty answer.
      const raw = value => String(value ?? '').toLowerCase().trim();
      return raw(target).length > 0 && raw(input) === raw(target);
  };

  const acceptedList = (Array.isArray(acceptedAnswers) ? acceptedAnswers : [])
    .concat([targetWord, _passage])
    .filter(Boolean);
  const isAcceptedAnswer = (value) => acceptedList.some((ans) => answerMatches(value, ans));
  // Keep one submission path across keyboard, drag, chip and IME commit.
  // A second event in the same React batch must not pay for a blank twice.
  const [bankPick, setBankPick] = useState(() => (typeof window !== 'undefined' && window.__alloClozeBankPick) || null);
  useEffect(() => {
      const onPick = (e) => setBankPick((e && e.detail) || null);
      window.addEventListener('allo-cloze-bank-pick', onPick);
      return () => window.removeEventListener('allo-cloze-bank-pick', onPick);
  }, []);
  const clearPick = () => {
      if (!bankPick && !window.__alloClozeBankPick) return;
      window.__alloClozeBankPick = null;
      try { window.dispatchEvent(new CustomEvent('allo-cloze-bank-pick', { detail: null })); } catch (_) {}
  };
  const checkAnswer = (raw, explicit) => {
      if (accepted.current || composing.current) return;
      clearErrorTimer();
      const answer = String(raw || '').trim();
      if (answer && isAcceptedAnswer(answer)) {
          accepted.current = true;
          clearPick();
          setVal(answer);
          setEntered(answer);
          setFeedback('');
          setStatus('success');
          if (onCorrect) onCorrect(targetWord);
          return;
      }
      if (explicit && answer) {
          setFeedback('retry');
          setStatus('error');
          // Only the brief highlight fades. The guidance remains until the
          // learner edits the response or deliberately dismisses it.
          errorTimerRef.current = setTimeout(() => {
              errorTimerRef.current = null;
              setStatus(prev => (prev === 'error' ? 'neutral' : prev));
          }, 800);
      } else {
          setFeedback('');
          setStatus('neutral');
      }
  };
  const handleDrop = e => {
      e.preventDefault();
      if (accepted.current) return;
      const text = e.dataTransfer?.getData('text/plain');
      if (text) checkAnswer(text, true);
      else setStatus('neutral');
  };
  const placeBankPick = () => {
      const word = window.__alloClozeBankPick || bankPick;
      if (!word || accepted.current) return false;
      checkAnswer(word, true);
      return true;
  };
  const armed = !!bankPick && status === 'neutral';
  const handleDragOver = e => {
      if (!accepted.current) {
          e.preventDefault();
          if (status !== 'active') setStatus('active');
      }
  };
  const handleDragLeave = () => {
      if (status === 'active') setStatus('neutral');
  };
  const handleChange = e => {
      if (accepted.current) return;
      clearPick();
      const next = e.target.value;
      setVal(next);
      if (!composing.current && !e.nativeEvent?.isComposing) checkAnswer(next, false);
  };
  const onKey = e => {
      if (composing.current || e.isComposing || e.nativeEvent?.isComposing || e.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === 'Escape' && (feedback || bankPick)) {
          e.preventDefault(); e.stopPropagation();
          clearPick(); clearErrorTimer(); setStatus(accepted.current ? 'success' : 'neutral'); setFeedback('');
          return;
      }
      if (e.key !== 'Enter') return;
      e.preventDefault();
      if (accepted.current) {
          const reader = inputRef.current?.closest('[data-simplified-reading-body]');
          const blanks = Array.from(reader?.querySelectorAll('[data-cloze-blank] input') || []);
          const index = blanks.indexOf(inputRef.current);
          const next = [...blanks.slice(index + 1), ...blanks.slice(0, index)].find(el => !el.readOnly && !el.disabled);
          if (next) { next.focus(); next.scrollIntoView?.({ block: 'center', inline: 'nearest' }); }
      } else if (!placeBankPick()) checkAnswer(val, true);
  };
  const clueText = () => {
      // Use the teacher's public definition only on request. Mask its
      // headword, including the other accepted language and passage form.
      let text = typeof meaning === 'string' ? meaning.trim() : '';
      const words = acceptedList.map(x => String(x).trim()).filter(Boolean).sort((a,b) => b.length - a.length);
      for (const term of words) {
          text = text.replace(new RegExp(term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'giu'), '…');
      }
      if (text && /[\p{L}\p{N}]/u.test(text) && !isAcceptedAnswer(text)) {
          return tx('games.fill_blank.hint_meaning', 'Meaning') + ' · ' + text;
      }
      const word = String(_passage || '').trim();
      const first = word.match(/^\p{L}\p{M}*/u)?.[0];
      if (first && word.length > first.length && !isAcceptedAnswer(first)) {
          return tx('games.fill_blank.hint_start', 'Starts with {letter}', { letter: first }).replace('{letter}', first);
      }
      return tx('games.fill_blank.hint_context', 'Which word fits the sentence? Try one from the word bank.');
  };

  // Size to the longest word the blank will hold, so a translated term does
  // not overflow a box measured against the English one.
  const width = Math.max(80, Math.max(String(targetWord || '').length, String(_passage || '').length) * 12) + 'px';
  // When the learner was right in a different language than the passage, the
  // sentence still has to read correctly. Show their answer in the blank and
  // the passage's own form beside it, rather than replacing one with the other.
  const _passageForm = String(_passage || '').trim();
  // answerMatches, not a bare normalize comparison: for a script the engine
  // cannot classify both sides normalize to '' and would compare equal, which
  // would silently suppress the annotation.
  const showPassageForm = status === 'success' && !!_passageForm && !!val
    && !answerMatches(val, _passageForm);
  // The reader counts solved blanks to decide the activity is complete.
  return (
      <span
        className="inline-block mx-1 relative align-middle"
        style={{ display: status !== 'success' && !!val.trim() ? 'inline' : undefined, maxWidth: 'calc(100% - 0.5rem)', overflowWrap: 'anywhere' }}
        data-cloze-blank="true"
        data-cloze-solved={status === 'success' ? 'true' : 'false'}
        data-cloze-status={status}
        data-cloze-armed={armed ? 'true' : undefined}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onClick={e => { if (!e.target.closest?.('button, [data-cloze-feedback]')) placeBankPick(); }}
      >
          <input
              ref={inputRef}
              type="text"
              dir="auto"
              value={val}
              onChange={handleChange}
              onCompositionStart={() => { composing.current = true; }}
              onCompositionEnd={e => {
                  composing.current = false;
                  if (!accepted.current) { clearPick(); setVal(e.currentTarget.value); checkAnswer(e.currentTarget.value, false); }
              }}
              onKeyDown={onKey}
              readOnly={status === 'success'}
              className={`
                  min-h-11 text-center border-b-2 px-1 py-0.5 text-sm font-bold transition-all motion-reduce:transition-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-indigo-600 focus:ring-2 focus-visible:ring-2 focus:ring-indigo-400 rounded-t
                  ${status === 'success' ? 'border-green-500 bg-green-50 text-green-800' :
                    status === 'error' ? 'border-red-500 bg-red-50 animate-pulse motion-reduce:animate-none' :
                    (status === 'active' || armed) ? 'border-indigo-500 bg-indigo-50 ring-2 ring-indigo-200' :
                    'border-indigo-300 bg-white focus:border-indigo-500 focus:bg-indigo-50 focus:ring-2 focus:ring-indigo-200'}
              `}
              style={{ width, maxWidth: 'calc(100% - 0.5rem)', verticalAlign: 'middle' }}
              placeholder="?"
              autoComplete="off"
              aria-label={t('games.fill_blank.input_label') || 'Fill in the blank'}
              aria-description={sentenceContext || undefined}
              aria-describedby={feedback ? helpId + ' ' + helpId + '-message' : helpId}
              aria-invalid={status === 'error' || !!feedback}
          />
          {status !== 'success' && !!val.trim() && !feedback && (
              <button type="button" data-cloze-check="true"
                onClick={() => { checkAnswer(val, true); inputRef.current?.focus(); }}
                className="ms-1 min-h-11 min-w-11 rounded-lg bg-indigo-700 px-2 text-xs font-bold text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2">
                  {tx('common.check', 'Check')}
              </button>
          )}
          {feedback && (
              <span data-cloze-feedback="true" dir="auto" className="block mt-1 rounded-lg border border-amber-400 bg-amber-50 p-2 text-sm font-medium leading-normal text-amber-950 whitespace-normal">
                  <span role="status" id={helpId + '-message'} aria-live="polite">
                      {feedback === 'clue' ? clueText() : tx('games.fill_blank.feedback', 'Try again. Read the words around the blank.')}
                  </span>
                  {feedback !== 'clue' && (
                      <button type="button" data-cloze-hint="true"
                        onClick={() => { setFeedback('clue'); inputRef.current?.focus(); }}
                        className="ms-1 min-h-11 min-w-11 px-2 rounded-lg border border-indigo-500 bg-white text-indigo-800 font-bold underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2">
                          {tx('games.fill_blank.hint_button', 'Show a clue')}
                      </button>
                  )}
              </span>
          )}
          {status === 'success' && (
              <span data-cloze-check-badge="true" aria-hidden="true" data-mc-end-neg="2" className="absolute -top-2 -end-2 text-green-700 bg-white rounded-full shadow-sm animate-in motion-reduce:animate-none zoom-in duration-300"><CheckCircle2 size={16} className="fill-green-100"/></span>
          )}
          {showPassageForm && (
              <span
                data-cloze-passage-form="true"
                className="ms-1 align-middle text-xs font-semibold text-green-700 whitespace-normal"
                title={t('games.fill_blank.passage_form', { word: _passageForm }) || `In the passage: ${_passageForm}`}
              >
                  ({_passageForm})
              </span>
          )}
          <span id={helpId} hidden>
              {sentenceContext ? sentenceContext + ' ' : ''}
              {status !== 'success' ? tx('games.fill_blank.enter_tip', 'Press Enter to check your answer.') : ''}
          </span>
          <span role="status" aria-live="polite" className="sr-only">
              {status === 'success' ? [
                    (t('games.fill_blank.correct') || 'Correct answer.'),
                    showPassageForm ? (t('games.fill_blank.passage_form', { word: _passageForm }) || `In the passage: ${_passageForm}`) : ''
                  ].filter(Boolean).join(' ')
                : ''}
          </span>
      </span>
  );
});

const WordSoundsReviewPanel = ({
    preloadedWords,
    wordDir,
    teacherSpokenWords,
    packMaintenance,
    onUpdateWord,
    onReorderWords,
    renderSyllableEditor,
    syllableReviewRequest,
    onStartActivity,
    onClose,
    onBackToSetup,
    onPlayAudio,
    onTeachSound,
    isTeachingSound,
    onRegenerateWord,
    // The focused phoneme checker (Gemini + eSpeak + dictionary in parallel,
    // with agreement metadata). The host has always passed it; this panel never
    // destructured it, so the "Check" button below ran a full word
    // regeneration instead — which is what the row's own regenerate control
    // already does, and which does not triangulate.
    onCheckPhonemes,
    onRegenerateOption,
    onRegenerateManipulationTask,
    onRegenerateAll,
    onRetryFailedTTS,
    regeneratingIndex,
    onGenerateImage,
    onRefineImage,
    generatingImageIndex,
    generatingImageSet,
    isLoading,
    onDeleteWord,
    t,
    activitySequence,
    currentActivity,
    setActivitySequence,
    isStudentLocked,
    setIsStudentLocked,
    imageVisibilityMode,
    setImageVisibilityMode,
    isProbeMode,
    // Words the student player skips in Word Families (no playable board),
    // computed by the player so this list and the skip always agree.
    wordFamilySkips,
    soundSortSkips,
    soundSwapSkips,
    // The activities this lesson was prepared for (a lesson-only pack), when the host knows them.
    preparedActivities
}) => {
    // Setup can select several activities; standalone sessions provide only
    // the current activity. Older hosts that provide neither retain the full
    // readiness overview rather than hiding warnings without a known scope.
    // A lesson's plan, then the activities it was prepared for, set the scope: a requirement of
    // an activity that is not in the lesson is never shown.
    const reviewActivities = Array.isArray(activitySequence) && activitySequence.length ? activitySequence
        : Array.isArray(preparedActivities) && preparedActivities.length ? preparedActivities
            : currentActivity ? [currentActivity] : null;
    const reviewsActivity = (...activities) => !reviewActivities || reviewActivities.some(activity => activities.includes(activity));
    const isGeneratingImage = index => generatingImageSet?.has?.(index) || generatingImageIndex === index;
    const teacherSpokenKey = JSON.stringify(teacherSpokenWords || []);
    const teacherSpokenKeys = React.useMemo(() => new Set(JSON.parse(teacherSpokenKey).map(value => String(value).normalize('NFC').trim().toLowerCase())), [teacherSpokenKey]);
    const isTeacherSpoken = React.useCallback(word => teacherSpokenKeys.has(String(word?.targetWord || word?.word || word?.term || '').normalize('NFC').trim().toLowerCase()), [teacherSpokenKeys]);
    // Two facts per word, never conflated. PORTABLE: a clip is saved in the
    // lesson for student devices (ttsReady / _ttsAssets, owned by setup).
    // RUNTIME: the word plays on this device now (_runtimeAudioReady);
    // _ttsFailed is a live attempt that failed in this session. A word with no
    // saved clip is not "failed": it has simply not been saved for students.
    const audioPackKey = (value) => String(value || '').trim().toLowerCase().replace(/\s+/g, ' ');
    const audioPortableKeys = React.useMemo(() => {
        const keys = new Set();
        (preloadedWords || []).forEach((item) => {
            if (item && item._ttsAssets && typeof item._ttsAssets === 'object') Object.keys(item._ttsAssets).forEach((key) => keys.add(audioPackKey(key)));
        });
        return keys;
    }, [preloadedWords]);
    const wordAudioState = (word) => {
        if (!word) return 'none';
        if (isTeacherSpoken(word)) return 'teacher';
        if (word.ttsReady || audioPortableKeys.has(audioPackKey(word.targetWord || word.word || word.term))) return 'ready';
        if (word._ttsFailed) return 'failed';
        return word._runtimeAudioReady ? 'device' : 'none';
    };
    // Match the host translator while tolerating missing keys and both placeholder conventions.
    const reviewText = (key, fallback, params = {}) => {
        const fullKey = 'word_sounds.' + key;
        const translated = typeof t === 'function' ? t(fullKey, params) : '';
        const template = typeof translated === 'string' && translated && translated !== fullKey ? translated : fallback;
        return template.replace(/\{\{?([a-zA-Z0-9_]+)\}?\}/g, (token, name) =>
            Object.prototype.hasOwnProperty.call(params, name) ? String(params[name]) : token);
    };
    React.useEffect(() => {
    }, []);
    const [, setAiConfigTick] = React.useState(0);
    React.useEffect(() => {
        if (typeof window === 'undefined') return undefined;
        const onChange = () => setAiConfigTick((v) => v + 1);
        const events = ['alloflow:ai-config-changed', 'alloflow:student-ai-config-changed', 'alloflow:ai-key-lock-changed', 'storage'];
        events.forEach((ev) => window.addEventListener(ev, onChange));
        return () => events.forEach((ev) => window.removeEventListener(ev, onChange));
    }, []);
    const _wsAiUsable = (kind, fn) => {
        if (typeof window !== 'undefined') {
            if (window._alloQrBlocked === true || window.__alloStudentAiDisabled === true || window.__alloAiSecretsLocked === true) {
                return false;
            }
        }
        if (fn && fn._alloQrBlocked === true) return false;
        if (typeof window !== 'undefined' && typeof window.__alloAiUsable === 'function') {
            return Boolean(window.__alloAiUsable(kind || 'text', fn));
        }
        return true;
    };
    const _wsTextAiReady = _wsAiUsable('text');
    const _wsImageAiReady = _wsAiUsable('images');
    const _AlloAiSetupNotice = typeof window !== 'undefined'
        ? ((window.AlloModules && (window.AlloModules.AlloAiSetupNotice || window.AlloModules.AiSetupNotice)) || window.AlloAiSetupNotice)
        : null;
    const [imageLoadErrors, setImageLoadErrors] = React.useState({});
    const [expandedIndex, setExpandedIndex] = React.useState(null);
    const [wordFilterQuery, setWordFilterQuery] = React.useState('');
    React.useEffect(() => {
        if (!syllableReviewRequest || !Number.isInteger(syllableReviewRequest.index)) return;
        setExpandedIndex(syllableReviewRequest.index);
        const timer = setTimeout(() => {
            const editor = reviewDialogRef.current?.querySelector('#ws-syllables-' + syllableReviewRequest.index);
            // The nested syllable review opens and focuses the requested count
            // or recording control. This deferred scroll must preserve that focus.
            editor?.scrollIntoView?.({ block: 'nearest' });
        }, 0);
        return () => clearTimeout(timer);
    }, [syllableReviewRequest?.index, syllableReviewRequest?.nonce]);
    const [showPhonemeBank, setShowPhonemeBank] = React.useState(null);
    // Phoneme-bank display: IPA-first (the language-neutral spine) by default,
    // with a toggle to letters-first for young readers, and a per-chip reveal of
    // the graphemes that spell each sound. Persisted so a teacher's choice sticks.
    const [bankLabelMode, setBankLabelMode] = React.useState(() => {
        try { return localStorage.getItem('alloWsBankLabelMode') || 'ipa'; } catch (_) { return 'ipa'; }
    });
    const [expandedBankKey, setExpandedBankKey] = React.useState(null);
    const setBankLabelModePersist = (m) => {
        setBankLabelMode(m);
        try { localStorage.setItem('alloWsBankLabelMode', m); } catch (_) {}
    };
    // Readiness fixes: which gap is running, and what the last one did. Only a
    // fix the teacher pressed reports an outcome.
    const [fixingGap, setFixingGap] = React.useState(null);
    const [gapFixResult, setGapFixResult] = React.useState(null);
    const unmountedRef = React.useRef(false);
    const phonemeRunRef = React.useRef(0);
    // The runner reads words through a ref, not the prop it closed over: a fix
    // updates host state, and the async loop needs to see the result to know
    // whether the gap actually closed.
    const latestWordsRef = React.useRef(preloadedWords);
    latestWordsRef.current = preloadedWords;
    // Synchronous lock. `fixingGap` drives the UI, but a state value read
    // inside an async loop is the value from the render that created the
    // closure, so it cannot serialise anything. The ref can.
    const gapBusyRef = React.useRef(false);
    React.useEffect(() => {
        unmountedRef.current = false;
        _ensureMiscComponentsA11yCss();
        return () => {
            unmountedRef.current = true;
            phonemeRunRef.current += 1;
        };
    }, []);
    // Runs one gap and RETURNS its tally. It does not write the outcome line,
    // so the same function serves a single fix and a combined run without the
    // second one overwriting its own result at every step.
    // How many words in a row may come back unchanged before the run gives up.
    // The dominant cause of a run of failures is the service rate-limiting
    // (Gemini imposes a 60-second cooldown), and hammering it makes the whole
    // session worse, including the audio prewarm.
    const GAP_FIX_GIVE_UP_AFTER = 3;
    const runOneGapFix = React.useCallback(async (gap) => {
        let fixed = 0;
        let unchanged = 0;
        let requested = 0;
        let stalled = false;
        if (!gap) return { fixed, unchanged, requested, stalled };
        setFixingGap(gap.key);
        if (gap.batch) {
            // Re-arms the prefetch for every affected word at once; the clips
            // then arrive in the background, so nothing here can be verified
            // yet. Reported as requested, which is what actually happened.
            try {
                await gap.batch();
                requested = gap.indices.length;
            } catch (e) {
                unchanged = gap.indices.length;
            }
        } else if (gap.each) {
            let inARow = 0;
            // Sequential on purpose: the host tracks a single
            // regeneratingIndex, and firing these in parallel would both
            // scramble that indicator and burst the rate limit that already
            // costs this panel 401s.
            for (const idx of gap.indices) {
                if (unmountedRef.current) break;
                try {
                    await gap.each(idx);
                } catch (e) {
                    // Rare: the host fixers catch their own errors. Falls
                    // through to the same verification either way.
                }
                // Let the host's state update land before reading it.
                await new Promise((r) => setTimeout(r, 0));
                const after = gap.currentItem ? gap.currentItem(idx) : (latestWordsRef.current || [])[idx];
                // VERIFY, do not assume. Every host fixer toasts its own
                // failure and resolves normally, so "the call returned" says
                // nothing. The gap predicate is the only honest signal.
                if (after && !gap.test(after)) {
                    fixed += 1;
                    inARow = 0;
                } else {
                    unchanged += 1;
                    inARow += 1;
                    if (inARow >= GAP_FIX_GIVE_UP_AFTER) { stalled = true; break; }
                }
            }
        }
        return { fixed, unchanged, requested, stalled };
    }, []);
    // Say what actually happened. A count of calls made would read as success
    // for words that did not change.
    const describeGapFix = ({ fixed, unchanged, requested, stalled }) => {
        const parts = [];
        if (fixed) parts.push(reviewText('review_fix_fixed', "{count} fixed", { count: fixed }));
        if (requested) parts.push(reviewText('review_fix_requested', "audio requested for {count} (arrives in the background)", { count: requested }));
        if (unchanged) parts.push(reviewText('review_fix_unchanged', "{count} unchanged", { count: unchanged }));
        if (!parts.length) return reviewText('review_fix_empty', "Nothing to do.");
        const summary = parts.join(', ') + '.';
        if (stalled) {
            return reviewText('review_fix_stalled', "{summary} Stopped early after several words stayed unchanged. Try again later, or edit those words by hand.", { summary });
        }
        return unchanged
            ? reviewText('review_fix_retry', "{summary} Try again, or edit those words by hand.", { summary })
            : summary;
    };
    const runGapFixes = React.useCallback(async (gaps) => {
        const list = (Array.isArray(gaps) ? gaps : [gaps]).filter(Boolean);
        if (!list.length || gapBusyRef.current) return;
        const _canRunGap = (g) => {
            if (!g || !g.needsNetwork) return true;
            if (g.key === 'images') return _wsAiUsable('images', onGenerateImage);
            if (g.key === 'audio' || g.key === 'audio_runtime') {
                const ttsLocal = typeof window !== 'undefined' && !!(window._kokoroTTS && window._kokoroTTS.ready);
                return ttsLocal || _wsAiUsable('audio', onRetryFailedTTS);
            }
            return _wsAiUsable('text');
        };
        const runnableList = list.filter(_canRunGap);
        if (!runnableList.length) {
            setReviewError({ message: t('toasts.ai_available') || 'AI is not available right now.' });
            return;
        }
        gapBusyRef.current = true;
        setGapFixResult(null);
        const total = { fixed: 0, unchanged: 0, requested: 0, stalled: false };
        try {
            for (const gap of runnableList) {
                if (unmountedRef.current) return;
                const tally = await runOneGapFix(gap);
                total.fixed += tally.fixed;
                total.unchanged += tally.unchanged;
                total.requested += tally.requested;
                // One stalled gap stops the whole run. If the service is in a
                // cooldown, the next gap would only extend it.
                if (tally.stalled) { total.stalled = true; break; }
            }
        } finally {
            gapBusyRef.current = false;
            if (!unmountedRef.current) {
                setFixingGap(null);
                setGapFixResult(describeGapFix(total));
            }
        }
    }, [runOneGapFix, t, onGenerateImage, onRetryFailedTTS]);
    const [imageRefinementInputs, setImageRefinementInputs] = React.useState({});
    const [draggedPhoneme, setDraggedPhoneme] = React.useState(null);
    const [dragOverIndex, setDragOverIndex] = React.useState(null);
    const [playingWordIndex, setPlayingWordIndex] = React.useState(null);
    const [regeneratingOptions, setRegeneratingOptions] = React.useState({});
    const [playingAudioKey, setPlayingAudioKey] = React.useState(null);
    const [audioProgress, setAudioProgress] = React.useState({ ready: 0, total: 0 });
    const [reviewError, setReviewError] = React.useState(null);
    const [isCountingGuideOpen, setIsCountingGuideOpen] = React.useState(false);
    const [deletedWordUndo, setDeletedWordUndo] = React.useState(null);
    const [showProbeEndConfirm, setShowProbeEndConfirm] = React.useState(false);
    const reviewDialogRef = React.useRef(null);
    const reviewBackRef = React.useRef(null);
    const probeConfirmRef = React.useRef(null);
    const probeCancelRef = React.useRef(null);
    const finishBackToSetup = () => (onBackToSetup || onClose)?.();
    const requestBackToSetup = () => {
        if (isProbeMode) setShowProbeEndConfirm(true);
        else finishBackToSetup();
    };
    const trapReviewFocus = (event, container, onEscape) => {
        if (!event || !container) return;
        if (typeof window !== 'undefined' && Array.isArray(window.__alloFocusTrapStack) && window.__alloFocusTrapStack.length > 0) {
            const top = window.__alloFocusTrapStack[window.__alloFocusTrapStack.length - 1];
            const topEl = top && (top.container || top.element || top);
            if (topEl && topEl !== container) return;
        }
        if (event.isComposing || (event.nativeEvent && event.nativeEvent.isComposing) || event.keyCode === 229 || event.ctrlKey || event.metaKey || event.altKey) return;
        if (event.key === 'Escape') { event.preventDefault(); if (onEscape) onEscape(); return; }
        if (event.key !== 'Tab') return;
        const hasLayout = typeof container.getClientRects === 'function' && container.getClientRects().length > 0;
        const focusable = Array.from(container.querySelectorAll('button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), a[href], [tabindex]:not([tabindex="-1"]), summary')).filter((el) => {
            if (!el || el.disabled) return false;
            if (el.closest('[hidden], [inert], [aria-hidden="true"]')) return false;
            const closedDetails = el.closest('details:not([open])');
            if (closedDetails && !(el.tagName === 'SUMMARY' && el.parentElement === closedDetails)) return false;
            if (typeof window !== 'undefined' && typeof window.getComputedStyle === 'function') {
                const style = window.getComputedStyle(el);
                if (style && (style.display === 'none' || style.visibility === 'hidden')) return false;
            }
            if (hasLayout && typeof el.getClientRects === 'function' && el.getClientRects().length === 0) return false;
            return true;
        });
        if (!focusable.length) { event.preventDefault(); container.focus(); return; }
        const first = focusable[0], last = focusable[focusable.length - 1];
        const active = document.activeElement;
        if (event.shiftKey) {
            if (active === first || active === container || !container.contains(active)) { event.preventDefault(); last.focus(); }
        } else if (active === last || !container.contains(active)) {
            event.preventDefault(); first.focus();
        }
    };
    React.useEffect(() => {
        const previouslyFocused = document.activeElement;
        const trapEntry = { id: 'word-sounds-review-dialog', get container() { return reviewDialogRef.current; } };
        if (typeof window !== 'undefined') {
            window.__alloFocusTrapStack = Array.isArray(window.__alloFocusTrapStack) ? window.__alloFocusTrapStack : [];
            window.__alloFocusTrapStack.push(trapEntry);
        }
        const timer = setTimeout(() => reviewBackRef.current?.focus(), 0);
        return () => {
            clearTimeout(timer);
            let wasTop = true;
            if (typeof window !== 'undefined' && Array.isArray(window.__alloFocusTrapStack)) {
                wasTop = !window.__alloFocusTrapStack.length || window.__alloFocusTrapStack[window.__alloFocusTrapStack.length - 1] === trapEntry;
                const idx = window.__alloFocusTrapStack.lastIndexOf(trapEntry);
                if (idx >= 0) window.__alloFocusTrapStack.splice(idx, 1);
            }
            if (wasTop && previouslyFocused && previouslyFocused !== document.body && previouslyFocused !== document.documentElement && previouslyFocused.isConnected !== false && typeof previouslyFocused.focus === 'function') {
                previouslyFocused.focus();
            }
        };
    }, []);
    React.useEffect(() => {
        if (!showProbeEndConfirm) return undefined;
        const previouslyFocused = document.activeElement;
        const trapEntry = { id: 'word-sounds-probe-confirm', get container() { return probeConfirmRef.current; } };
        if (typeof window !== 'undefined') {
            window.__alloFocusTrapStack = Array.isArray(window.__alloFocusTrapStack) ? window.__alloFocusTrapStack : [];
            window.__alloFocusTrapStack.push(trapEntry);
        }
        const timer = setTimeout(() => probeCancelRef.current?.focus(), 0);
        return () => {
            clearTimeout(timer);
            let wasTop = true;
            if (typeof window !== 'undefined' && Array.isArray(window.__alloFocusTrapStack)) {
                wasTop = !window.__alloFocusTrapStack.length || window.__alloFocusTrapStack[window.__alloFocusTrapStack.length - 1] === trapEntry;
                const idx = window.__alloFocusTrapStack.lastIndexOf(trapEntry);
                if (idx >= 0) window.__alloFocusTrapStack.splice(idx, 1);
            }
            if (wasTop && previouslyFocused && previouslyFocused !== document.body && previouslyFocused !== document.documentElement && previouslyFocused.isConnected !== false && typeof previouslyFocused.focus === 'function') {
                previouslyFocused.focus();
            }
        };
    }, [showProbeEndConfirm]);
    React.useEffect(() => {
        if (!preloadedWords || preloadedWords.length === 0) return;
        // A word is audio-ready when the portable pack carries its clip or a
        // prewarm actually cached one (ttsReady). Merely having phonemes was a
        // false positive — it counted every word as ready on sight.
        const normalizeAudioKey = (value) => String(value || '').trim().toLowerCase().replace(/\s+/g, ' ');
        const checkAudio = () => {
             const portableKeys = new Set();
             preloadedWords.forEach((item) => {
                 const assets = item && item._ttsAssets;
                 if (assets && typeof assets === 'object') {
                     Object.keys(assets).forEach((key) => portableKeys.add(normalizeAudioKey(key)));
                 }
             });
             const nextReady = preloadedWords.filter(w => !isTeacherSpoken(w) && (w.ttsReady === true || portableKeys.has(normalizeAudioKey(w.targetWord || w.word || w.term)))).length;
             const nextTotal = preloadedWords.filter(w => !isTeacherSpoken(w)).length;
             setAudioProgress(prev => (prev.ready === nextReady && prev.total === nextTotal) ? prev : { ready: nextReady, total: nextTotal });
        };
        let cancelled = false;
        let pollTimer = null;
        const pollAudioReadiness = () => {
            checkAudio();
            if (!cancelled) pollTimer = setTimeout(pollAudioReadiness, 1000);
        };
        pollAudioReadiness();
        return () => {
            cancelled = true;
            if (pollTimer) clearTimeout(pollTimer);
        };
    }, [preloadedWords, isTeacherSpoken]);
    const _sharedBank = (typeof window !== 'undefined' && (window.AlloPhonemeBankData || (window.AlloModules && window.AlloModules.PhonemeBankData))) || null;
    const PHONEME_BANK = (_sharedBank && _sharedBank.PHONEME_BANK) || {
        'Consonants': ['b', 'c', 'd', 'f', 'g', 'h', 'j', 'k', 'l', 'm', 'n', 'p', 'r', 's', 't', 'v', 'w', 'y', 'z'],
        'Digraphs': ['sh', 'zh', 'ch', 'th', 'dh', 'wh', 'ph', 'ck', 'ng', 'q'],
        // 'schwa' sits with the short vowels because that is where a teacher
        // looks for it, though pedagogically it is its own thing: the reduced
        // vowel of any unstressed syllable, spellable with any vowel letter.
        'Vowels (Short)': ['a', 'e', 'i', 'o', 'u', 'oo_short', 'schwa'],
        'Vowels (Long)': ['ee', 'oo', 'ue', 'aw', 'ai', 'ea', 'oa'],
        'Diphthongs': ['ay', 'ie', 'ow', 'oy'],
        'R-Controlled': ['ar', 'er', 'ir', 'or', 'ur', 'air', 'ear']
    };
    const estimateFirstPhoneme = (word) => {
        if (!word) return '';
        const w = word.toLowerCase();
        const EXCEPTIONS = {
            'city': 's', 'cent': 's', 'cell': 's', 'circle': 's', 'cycle': 's', 'cedar': 's', 'cereal': 's', 'center': 's',
            'gym': 'j', 'gem': 'j', 'giant': 'j', 'giraffe': 'j', 'gentle': 'j', 'germ': 'j', 'gist': 'j', 'ginger': 'j',
            'knight': 'n', 'knee': 'n', 'knob': 'n', 'knock': 'n', 'knot': 'n', 'know': 'n', 'knife': 'n',
            'wrap': 'r', 'wren': 'r', 'write': 'r', 'wrong': 'r', 'wrist': 'r',
            'gnaw': 'n', 'gnat': 'n', 'gnome': 'n',
            'psalm': 's', 'psychology': 's',
        };
        if (EXCEPTIONS[w]) return EXCEPTIONS[w];
        const digraphs = (PHONEME_BANK && PHONEME_BANK['Digraphs']) || ['sh', 'ch', 'th', 'wh', 'ph', 'ng', 'ck'];
        for (const dg of digraphs) { if (w.startsWith(dg)) return dg; }
        if (w.startsWith('kn')) return 'n';
        if (w.startsWith('wr')) return 'r';
        if (w.startsWith('gn')) return 'n';
        if (w.startsWith('c') && w.length > 1 && 'eiy'.includes(w[1])) return 's';
        if (w.startsWith('g') && w.length > 1 && 'eiy'.includes(w[1])) return 'j';
        return w.charAt(0);
    };
    const estimateLastPhoneme = (word) => {
        if (!word) return '';
        const w = word.toLowerCase();
        const EXCEPTIONS = {
            'come': 'm', 'some': 'm', 'done': 'n', 'gone': 'n', 'give': 'v', 'live': 'v', 'have': 'v',
            'nation': 'n', 'action': 'n',
        };
        if (EXCEPTIONS[w]) return EXCEPTIONS[w];
        const rControlled = (PHONEME_BANK && PHONEME_BANK['R-Controlled']) || ['ar', 'er', 'ir', 'or', 'ur'];
        for (const rc of rControlled) { if (w.endsWith(rc)) return rc; }
        const digraphs = (PHONEME_BANK && PHONEME_BANK['Digraphs']) || ['sh', 'ch', 'th', 'ng', 'ck'];
        for (const dg of digraphs) {
            if (dg === 'ck' && w.endsWith('ck')) return 'k';
            if (w.endsWith(dg)) return dg;
        }
        return w.slice(-1);
    };
const normalizePhoneme = (p, defaultGrapheme = null) => {
    if (!p) return { ipa: '', grapheme: '' };
    if (typeof p === 'object' && p.ipa) {
        return { ipa: p.ipa, grapheme: p.grapheme || p.ipa };
    }
    const grapheme = String(p).toLowerCase().trim();
    const GRAPHEME_TO_IPA = {
        'ng': 'ŋ', 'sh': 'ʃ', 'ch': 'tʃ', 'th': 'θ',
        'dh': 'ð', 'zh': 'ʒ', 'aw': 'ɔ', 'or': 'ɔr',
        'ee': 'i', 'oo': 'u', 'wh': 'w',
        'ā': 'eɪ', 'ē': 'i', 'ī': 'aɪ', 'ō': 'oʊ', 'ū': 'u',
        'ar': 'ɑr', 'er': 'ɛr', 'ir': 'ɛr', 'ur': 'ɛr',
    };
    const ipa = GRAPHEME_TO_IPA[grapheme] || grapheme;
    return { ipa, grapheme: defaultGrapheme || grapheme };
};
// A word's phonemes are a MIXED array: plain grapheme strings from the bank
// and from older packs, {ipa, grapheme} objects from the phoneme check and
// the eSpeak path. Every read for display, tooltips, or PHONEME_GUIDE lookups
// goes through here. Rendering the raw object crashed the whole panel
// ("Objects are not valid as a React child (found: object with keys
// {ipa, grapheme})") the first time Check wrote a real array into
// word.phonemes, so this is the single seam that keeps the chip text a string.
const phonemeLabel = (p) => (typeof p === 'string' ? p : (p && (p.grapheme || p.ipa)) || '');
    // Resolve a phoneme-bank key (a grapheme like "sh"/"ee"/"ar") to its IPA +
    // the graphemes that spell that sound + a key word, from the shared
    // GRAPHOPHONEME_ANCHORS table (exposed by word_sounds as window.__alloAnchor),
    // falling back to the local grapheme→IPA map. The graphemes list is what the
    // per-chip "spellings" reveal shows — the letters this sound corresponds with.
    const _bankIpaFallback = {
        schwa: 'ə',
        oo_short: 'ʊ', zh: 'ʒ', q: 'kw', ie: 'aɪ', ea: 'i', oy: 'ɔɪ',
        air: 'ɛr', ear: 'ɪr', ay: 'eɪ', ar: 'ɑr', aw: 'ɔ', ow: 'aʊ', ue: 'u'
    };
    const resolvePhonemeDisplay = (key) => {
        const anchors = (typeof window !== 'undefined' && window.__alloAnchor && window.__alloAnchor.GRAPHOPHONEME_ANCHORS) || {};
        if (_sharedBank && typeof _sharedBank.resolveDisplay === 'function') {
            return _sharedBank.resolveDisplay(key, anchors);
        }
        const a = anchors[key];
        if (a) return {
            ipa: a.ipa || normalizePhoneme(key).ipa || key,
            graphemes: (Array.isArray(a.graphemes) && a.graphemes.length) ? a.graphemes : [key],
            keyWord: a.keyWord || ''
        };
        return { ipa: _bankIpaFallback[key] || normalizePhoneme(key).ipa || key, graphemes: [key], keyWord: '' };
    };
    const _phonemeGuideLookup = (key) => {
        if (typeof PHONEME_GUIDE !== 'undefined' && PHONEME_GUIDE && PHONEME_GUIDE[key]) return PHONEME_GUIDE[key];
        if (_sharedBank && _sharedBank.PHONEME_GUIDE && _sharedBank.PHONEME_GUIDE[key]) return _sharedBank.PHONEME_GUIDE[key];
        return null;
    };
    // Descriptive keys have no letter to show, so they get their conventional
    // written form. Schwa's is the IPA symbol itself — it is the one sound with
    // no spelling of its own, which is the whole teaching point.
    const _bankDisplayGrapheme = (key) => (key === 'oo_short' ? 'ŏŏ' : key === 'schwa' ? 'ə' : key);
    // Sounds a teacher set are the teacher's: no later step may replace or question them.
    const teacherSounds = (word, phonemes) => ({ ...word, phonemes, phonemeSource: 'teacher', _soundsGlance: undefined, phonemeAlternates: undefined });
    const addPhoneme = (wordIdx, phoneme) => {
        const word = preloadedWords[wordIdx];
        const newPhonemes = [...(word.phonemes || []), phoneme];
        onUpdateWord(wordIdx, teacherSounds(word, newPhonemes));
    };
    const removePhoneme = (wordIdx, phonemeIdx) => {
        const word = preloadedWords[wordIdx];
        const newPhonemes = (word.phonemes || []).filter((_, i) => i !== phonemeIdx);
        onUpdateWord(wordIdx, teacherSounds(word, newPhonemes));
    };
    const handlePhonemeReorder = (wordIdx, fromIndex, toIndex) => {
        const word = preloadedWords[wordIdx];
        const phonemes = [...(word.phonemes || [])];
        const [moved] = phonemes.splice(fromIndex, 1);
        phonemes.splice(toIndex, 0, moved);
        onUpdateWord(wordIdx, { ...word, phonemes });
    };
    const handleDragStart = (e, phoneme, sourceType, sourceWordIdx = null, sourcePhonemeIdx = null) => {
        e.dataTransfer.effectAllowed = 'copyMove';
        setDraggedPhoneme({ phoneme, sourceType, sourceWordIdx, sourcePhonemeIdx });
    };
    const handleDragOver = (e, targetIdx) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'copy';
        setDragOverIndex(targetIdx);
    };
    const handleDrop = (e, wordIdx, dropPosition = null) => {
        e.preventDefault();
        if (!draggedPhoneme) return;
        const { phoneme, sourceType, sourceWordIdx, sourcePhonemeIdx } = draggedPhoneme;
        if (sourceType === 'bank') {
            if (dropPosition !== null) {
                const word = preloadedWords[wordIdx];
                const currentPhonemes = Array.isArray(word.phonemes) ? [...word.phonemes] : [];
                if (dropPosition >= 0 && dropPosition < currentPhonemes.length) {
                    currentPhonemes[dropPosition] = phoneme;
                    onUpdateWord(wordIdx, teacherSounds(word, currentPhonemes));
                }
            } else {
                addPhoneme(wordIdx, phoneme);
            }
        } else if (sourceType === 'word' && sourceWordIdx === wordIdx && dropPosition !== null) {
            handlePhonemeReorder(wordIdx, sourcePhonemeIdx, dropPosition);
        }
        setDraggedPhoneme(null);
        setDragOverIndex(null);
    };
    const handleDragEnd = () => {
        setDraggedPhoneme(null);
        setDragOverIndex(null);
    };
    const moveWord = (index, direction) => {
        if (!onReorderWords) return;
        const newIndex = direction === 'up' ? index - 1 : index + 1;
        if (newIndex < 0 || newIndex >= preloadedWords.length) return;
        const newList = [...preloadedWords];
        const [removed] = newList.splice(index, 1);
        newList.splice(newIndex, 0, removed);
        onReorderWords(newList);
        setExpandedIndex(null);
    };
    const focusReviewDeleteControl = (preferredIndex) => {
        setTimeout(() => {
            if (unmountedRef.current) return;
            const buttons = reviewDialogRef.current?.querySelectorAll('[data-word-delete-button]');
            const targetIndex = buttons?.length ? Math.min(preferredIndex, buttons.length - 1) : -1;
            const target = targetIndex >= 0 ? buttons[targetIndex] : reviewBackRef.current;
            target?.focus?.();
        }, 0);
    };
    const deleteReviewWord = (event, word, index) => {
        event.stopPropagation();
        if (typeof onDeleteWord !== 'function') {
            warnLog('onDeleteWord is not a function');
            return;
        }
        const label = word?.targetWord || word?.word || (t('common.word') || 'Word') + ' ' + (index + 1);
        setDeletedWordUndo({ word, index, label });
        setExpandedIndex(null);
        onDeleteWord(index);
        focusReviewDeleteControl(index);
    };
    const undoReviewWordDelete = () => {
        if (!deletedWordUndo || typeof onReorderWords !== 'function') return;
        const currentWords = Array.isArray(latestWordsRef.current) ? [...latestWordsRef.current] : [];
        const deletedId = deletedWordUndo.word?.id;
        const isAlreadyPresent = currentWords.some((item) => item === deletedWordUndo.word || (deletedId != null && item?.id === deletedId));
        if (!isAlreadyPresent) {
            currentWords.splice(Math.min(deletedWordUndo.index, currentWords.length), 0, deletedWordUndo.word);
            onReorderWords(currentWords);
        }
        const restoredIndex = Math.min(deletedWordUndo.index, Math.max(currentWords.length - 1, 0));
        setDeletedWordUndo(null);
        focusReviewDeleteControl(restoredIndex);
    };
    return (
        <div role="presentation" data-ws-review-backdrop="true" className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[200] flex items-center justify-center p-2 sm:p-4 animate-in motion-reduce:animate-none fade-in duration-300 no-print print:hidden">
            <div ref={reviewDialogRef} role="dialog" aria-modal="true" data-ws-review-dialog="true" aria-labelledby="word-sounds-review-title" aria-describedby="word-sounds-review-description" tabIndex={-1} onKeyDown={(event) => { const nested = event.target?.closest?.('[role="alertdialog"]'); if (nested) return; trapReviewFocus(event, reviewDialogRef.current, requestBackToSetup); }} className="bg-white rounded-2xl sm:rounded-3xl shadow-2xl max-w-4xl w-full max-h-[calc(100dvh-1rem)] sm:max-h-[90vh] overflow-hidden flex flex-col">
                <div data-ws-review-header="true" className="p-4 sm:p-6 border-b bg-gradient-to-r from-pink-700 to-violet-700 text-white flex-shrink-0">
                    <div className="flex flex-wrap items-center gap-2">
                        <h2 id="word-sounds-review-title" className="text-xl sm:text-2xl font-black">{t('word_sounds.pre_activity_review') || '📋 Pre-Activity Review'}</h2>
                        <div data-mc-sm-ms="2" className="relative ms-1 sm:ms-2">
                            <button
                                type="button"
                                aria-label={t('word_sounds.phonics_counting_guide_title') || 'Phonics Counting Guide'}
                                aria-expanded={isCountingGuideOpen}
                                aria-controls="word-sounds-counting-guide"
                                onClick={() => setIsCountingGuideOpen((open) => !open)}
                                onKeyDown={(event) => {
                                    if (event.isComposing || (event.nativeEvent && event.nativeEvent.isComposing) || event.keyCode === 229 || event.ctrlKey || event.metaKey || event.altKey) return;
                                    if (event.key === 'Escape' && isCountingGuideOpen) {
                                        event.preventDefault();
                                        event.stopPropagation();
                                        setIsCountingGuideOpen(false);
                                    }
                                }}
                                className="min-w-11 min-h-11 inline-flex items-center justify-center rounded-full text-white/90 hover:text-white hover:bg-white/15 focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-violet-500 text-base"
                            ><span aria-hidden="true">ℹ️</span></button>
                            {isCountingGuideOpen && <div id="word-sounds-counting-guide" role="note" data-mc-sm-start="0" className="absolute end-0 sm:start-0 sm:end-auto top-full mt-2 w-[min(18rem,calc(100vw-2rem))] p-3 bg-slate-800 text-white text-xs rounded-lg shadow-xl z-50">
                                <strong className="block mb-1">{t('word_sounds.phonics_counting_guide_title') || '📖 Phonics Counting Guide'}</strong>
                                <p className="mb-2">{t('word_sounds.r_controlled_explanation_prefix') || 'R-controlled vowels (ar, er, ir, or, ur) are counted as '}<strong>{t('word_sounds.single_sounds') || 'single sounds'}</strong>{t('word_sounds.r_controlled_explanation_suffix') || ' because the vowel and R blend together.'}</p>
                                <p className="text-slate-200">{t('word_sounds.r_controlled_example') || 'Example: "star" = 3 sounds (s-t-ar), not 4. This aligns with Orton-Gillingham and Wilson Reading methods.'}</p>
                            </div>}
                        </div>
                    </div>
                    <p id="word-sounds-review-description" className="text-sm text-white/95 mt-1 flex items-center gap-2 flex-wrap">
                        <span>{t('word_sounds.review_and_edit_words') || 'Review and edit words'} • {preloadedWords.length} {t('word_sounds.words_ready') || 'words ready'}</span>
                        {!isLoading && preloadedWords.length > 0 && (() => {
                            const readyCount = preloadedWords.filter((w) => {
                                const st = wordAudioState(w);
                                return st === 'ready' || st === 'teacher';
                            }).length;
                            const pct = Math.round((readyCount / preloadedWords.length) * 100);
                            return (
                                <span
                                    data-ws-review-readiness-bar="true"
                                    role="progressbar"
                                    aria-label={t('word_sounds.audio_readiness_label') || 'Student audio readiness'}
                                    aria-valuemin={0}
                                    aria-valuemax={preloadedWords.length}
                                    aria-valuenow={readyCount}
                                    aria-valuetext={`${readyCount} of ${preloadedWords.length} words ready for student devices (${pct}%)`}
                                    className="inline-flex items-center gap-2 bg-white/15 border border-white/25 rounded-full px-2.5 py-0.5 text-xs font-semibold text-white"
                                >
                                    <span>{readyCount}/{preloadedWords.length} {t('word_sounds.audio_ready_short') || 'audio ready'}</span>
                                    <span className="w-12 h-1.5 rounded-full bg-white/25 overflow-hidden" aria-hidden="true">
                                        <span className="block h-full bg-emerald-300 transition-all motion-reduce:transition-none" style={{ width: `${pct}%` }} />
                                    </span>
                                </span>
                            );
                        })()}
                        {isLoading && <span role="status" aria-live="polite" className="flex items-center gap-1 bg-white/20 px-2 py-0.5 rounded-full text-xs animate-pulse motion-reduce:animate-none"><div className="w-2 h-2 bg-white rounded-full animate-bounce motion-reduce:animate-none"/> {t('word_sounds.generating_more') || 'Generating more...'}</span>}
                        {!isLoading && preloadedWords.some(w => wordAudioState(w) === 'failed') && (
                            <span className="flex items-center gap-2 bg-red-500/30 border border-red-200/60 px-3 py-1 rounded-full text-xs">
                                <span>{reviewText('review_missing_audio', "Words missing audio: {count}", { count: preloadedWords.filter(w => wordAudioState(w) === 'failed').length })}</span>
                                {typeof onRetryFailedTTS === 'function' && (() => {
                                    const _retryAudioBlocked = !((typeof window !== 'undefined' && window._kokoroTTS && window._kokoroTTS.ready) || _wsAiUsable('audio', onRetryFailedTTS));
                                    return (
                                        <button
                                            type="button"
                                            disabled={_retryAudioBlocked}
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                if (_retryAudioBlocked) {
                                                    setReviewError({ message: t('toasts.ai_available') || 'AI is not available right now.' });
                                                    return;
                                                }
                                                onRetryFailedTTS();
                                            }}
                                            className="min-h-11 px-3 py-1 bg-white/90 hover:bg-white text-red-700 font-bold rounded-full text-xs disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-1"
                                            title={t('word_sounds.retry_audio_tooltip') || 'Retry audio generation for words that failed'}
                                        >{t('word_sounds.retry_audio') || 'Retry audio'}</button>
                                    );
                                })()}
                            </span>
                        )}
                    </p>
                    {reviewError && <p id="word-sounds-review-error" role="alert" className="mt-3 rounded-lg border border-red-200 bg-white px-3 py-2 text-sm font-semibold text-red-800">{reviewError.message}</p>}
                </div>
                {deletedWordUndo && (
                    <div data-ws-review-undo="true" className="mx-3 mt-3 sm:mx-6 sm:mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-950">
                        <span role="status" aria-live="polite" aria-atomic="true">&ldquo;{deletedWordUndo.label}&rdquo; {t('word_sounds.word_removed') || 'removed.'}</span>
                        {typeof onReorderWords === 'function' && (
                            <button type="button" onClick={undoReviewWordDelete} className="min-h-11 rounded-lg px-3 py-2 font-bold text-amber-900 underline decoration-2 underline-offset-2 hover:bg-amber-100 focus:outline-none focus:ring-2 focus:ring-amber-700">
                                {t('common.undo') || 'Undo'}
                            </button>
                        )}
                    </div>
                )}
                <div className="flex-1 overflow-y-auto p-3 sm:p-6 space-y-3 sm:space-y-4 custom-scrollbar">
                    {!_wsTextAiReady && !(typeof window !== 'undefined' && window.__alloStudentAiDisabled === true) && _AlloAiSetupNotice && (
                        <_AlloAiSetupNotice t={t} />
                    )}
                    {packMaintenance}
                    {teacherSpokenKeys.size > 0 && <p role="status" className="rounded-xl border border-violet-200 bg-violet-50 p-3 text-sm text-violet-900">{reviewText('review_teacher_spoken', 'Teacher-led lesson: say these words aloud during syllable counting: {words}.', { words: [...teacherSpokenKeys].join(', ') })}</p>}
                    {(() => {
                        const words = [...new Set((preloadedWords || []).flatMap(w => w?._instructionalCoverage?.untaughtWords || []))];
                        if (!words.length) return null;
                        const label = t('word_sounds.coverage_review', { words: words.join(', ') }) || 'Check taught spellings: {words}';
                        return <p role="note" className="rounded-lg bg-amber-50 border border-amber-300 p-3 text-sm text-amber-900">{label.replace(/\{\{?words\}?\}/g, words.join(', '))}</p>;
                    })()}
                    {(() => {
                        const skipped = reviewsActivity('word_families') && Array.isArray(wordFamilySkips) ? wordFamilySkips.filter(Boolean) : [];
                        if (!skipped.length) return null;
                        const words = skipped.join(', ');
                        const label = t('word_sounds.word_families_skipped_for_students', { count: skipped.length, words }) || '{count} skipped for students in Word Families (needs a reviewed word family): {words}';
                        return <p role="note" data-ws-word-family-skips="true" className="rounded-lg bg-amber-50 border border-amber-300 p-3 text-sm text-amber-900">{label.replace(/\{\{?count\}?\}/g, String(skipped.length)).replace(/\{\{?words\}?\}/g, words)}</p>;
                    })()}
                    {[['sound_sort', soundSortSkips, 'word_sounds.sound_sort_skipped_for_students', '{count} skipped for students in Sound Sort (no word set for that sound): {words}'],
                      ['manipulation', soundSwapSkips, 'word_sounds.sound_swap_skipped_for_students', '{count} skipped for students in Sound Swap (no checked one-sound change): {words}']].map(([activity, list, key, fallback]) => {
                        const skipped = reviewsActivity(activity) && Array.isArray(list) ? list.filter(Boolean) : [];
                        if (!skipped.length) return null;
                        const words = skipped.join(', ');
                        const label = t(key, { count: skipped.length, words }) || fallback;
                        return <p key={activity} role="note" data-ws-activity-skips={activity} className="rounded-lg bg-amber-50 border border-amber-300 p-3 text-sm text-amber-900">{label.replace(/\{\{?count\}?\}/g, String(skipped.length)).replace(/\{\{?words\}?\}/g, words)}</p>;
                    })}
                    {/* Pack completeness: what the student device will actually
                        have, per activity — portable audio, board answers,
                        decoding pictures. Rendered only when something is
                        missing so a complete pack stays uncluttered. */}
                    {!isLoading && preloadedWords.length > 0 && (() => {
                        const norm = (v) => String(v || '').trim().toLowerCase().replace(/\s+/g, ' ');
                        const portableKeys = new Set();
                        const imageKeysFor = words => {
                            const keys = new Set();
                            (words || []).forEach(item => {
                                if (item?._decodingAssets && typeof item._decodingAssets === 'object') Object.keys(item._decodingAssets).forEach(key => keys.add(norm(key)));
                                if (item?._aacAssets && typeof item._aacAssets === 'object') Object.keys(item._aacAssets).forEach(key => keys.add(norm(key)));
                                const word = norm(item && (item.targetWord || item.word || item.term));
                                if (word && item.image) keys.add(word);
                            });
                            return keys;
                        };
                        const imageKeys = imageKeysFor(preloadedWords);
                        preloadedWords.forEach((item) => {
                            if (item && item._ttsAssets && typeof item._ttsAssets === 'object') Object.keys(item._ttsAssets).forEach((k) => portableKeys.add(norm(k)));
                        });
                        // Each gap carries the PREDICATE that defines it, and
                        // its indices are derived from that same predicate, so
                        // the two cannot drift. The runner re-tests the
                        // predicate after each fix, because every host fixer
                        // swallows its own errors and resolves normally on
                        // failure — the only trustworthy signal that a fix
                        // landed is that the gap closed.
                        //
                        // `needsNetwork` means the fix calls out and will fail
                        // offline. It is NOT a cost warning: in Canvas the
                        // calls are environment-provided, and Kokoro TTS is a
                        // free on-device voice. What is actually scarce here is
                        // the rate limit, which the runner handles by stopping
                        // when the service starts refusing.
                        const gaps = [];
                        const addGap = (gap) => {
                            if (gap.activities && !reviewsActivity(...gap.activities)) return;
                            const indices = preloadedWords
                                .map((w, i) => (gap.test(w) ? i : -1))
                                .filter((i) => i >= 0);
                            if (!indices.length) return;
                            gaps.push({ ...gap, indices, text: gap.text(indices.length) });
                        };
                        // Kokoro is local, free and rate-limit-free, so on a
                        // Kokoro setup this fix touches no network at all.
                        const ttsIsLocal = typeof window !== 'undefined' && !!(window._kokoroTTS && window._kokoroTTS.ready);

                        // Two different problems that both sound like "no audio".
                        //
                        // PORTABLE audio is what travels to a student device, and
                        // it is written once, by the pack compiler in setup.
                        // Nothing in the player can create it: Retry audio fetches
                        // a blob that dies with the tab. So this line carries NO
                        // fix button — offering one that cannot close the gap
                        // would be worse than saying plainly what does.
                        // If the packing run itself reported trouble, say what
                        // happened rather than leaving the teacher to infer it
                        // from a count. A rate limit is recoverable by trying
                        // again later; nothing else about the pack is wrong.
                        const coverage = (preloadedWords[0] || {})._ttsCoverage;
                        const packNote = coverage && coverage.rateLimited
                            ? (coverage.gaveUp
                                ? reviewText('review_pack_stopped', " The last packing run was cut short by a rate limit. Re-prepare in setup, or use the Kokoro local voice.")
                                : reviewText('review_pack_recovered', " The last packing run hit a rate limit and recovered, so some audio may be missing."))
                            : reviewText('review_pack_silent', " Student devices may lack audio for these words or use a fallback voice; re-prepare the pack in setup.");
                        addGap({
                            key: 'audio',
                            // A word whose live attempt failed is listed once,
                            // under the runtime line below, which also says it
                            // is not saved for student devices.
                            test: (w) => w && !isTeacherSpoken(w) && !w.ttsReady && !portableKeys.has(norm(w.targetWord || w.word || w.term)) && !w._ttsFailed,
                            text: (n) => reviewText('review_gap_audio', "Words without portable audio: {count}.{note}", { count: n, note: packNote }),
                            each: null,
                        });

                        // RUNTIME failures are what Retry audio actually fixes:
                        // a fetch that failed this session on a device that can
                        // still reach TTS.
                        addGap({
                            key: 'audio_runtime',
                            test: (w) => w && w._ttsFailed && !isTeacherSpoken(w) && !w.ttsReady && !portableKeys.has(norm(w.targetWord || w.word || w.term)),
                            text: (n) => reviewText('review_gap_runtime_audio', "Words whose audio failed to load in this session: {count}", { count: n })
                                + reviewText('review_gap_runtime_not_saved', ". They are not saved for student devices either."),
                            label: t('word_sounds.fix_audio') || 'Retry audio',
                            needsNetwork: !ttsIsLocal,
                            // Batch by nature: it re-arms the prefetch for every
                            // word at once rather than taking an index. The
                            // clips then arrive in the background, so this one
                            // is reported as requested, not as fixed.
                            batch: onRetryFailedTTS,
                        });

                        addGap({
                            key: 'rhyme',
                            activities: ['rhyming'],
                            test: (w) => w && !(w.rhymeWord || (w.rhymes || [])[0]),
                            text: (n) => reviewText('review_gap_rhyme', "Rhyme Time words without a saved rhyme: {count}. Student devices will pick one; type your own in the word's details to choose it.", { count: n }),
                            // The player derives the board at runtime. The
                            // word regeneration callback repairs audio only,
                            // so it cannot resolve a missing saved rhyme.
                            each: null,
                        });

                        addGap({
                            key: 'task',
                            activities: ['manipulation'],
                            test: (w) => w && !(w.manipulationTask && w.manipulationTask.answer),
                            text: (n) => reviewText('review_gap_task', "Words without a Sound Swap answer: {count}. Unverified tasks are unavailable to students; choose another activity or review the task.", { count: n }),
                            label: t('word_sounds.fix_tasks') || 'Build tasks',
                            needsNetwork: true,
                            each: onRegenerateManipulationTask,
                        });

                        const missingDecodingChoices = (item, words = latestWordsRef.current) => {
                            const choices = item?.activityItems?.decoding?.choices;
                            if (!Array.isArray(choices)) return [];
                            const keys = imageKeysFor(words);
                            return [...new Set(choices.map(norm).filter(Boolean))].filter(choice => !keys.has(choice));
                        };
                        // Capture the reviewed row and board, then locate that
                        // same row before each request. A reorder is safe; a
                        // replacement or changed choice board ends the repair.
                        const currentDecodingRow = index => {
                            const original = preloadedWords[index];
                            if (!original) return null;
                            const key = norm(original.targetWord || original.word || original.term);
                            const matches = (latestWordsRef.current || []).map((item, currentIndex) => ({ item, index: currentIndex })).filter(({ item }) =>
                                item && norm(item.targetWord || item.word || item.term) === key &&
                                (original.id == null || item.id === original.id) && item.activityItems?.decoding === original.activityItems?.decoding);
                            return matches.length === 1 ? matches[0] : null;
                        };
                        const missingDecodingImgs = preloadedWords.reduce((sum, item) => sum + missingDecodingChoices(item).length, 0);
                        addGap({
                            key: 'images',
                            activities: ['decoding'],
                            test: item => missingDecodingChoices(item).length > 0,
                            currentItem: index => currentDecodingRow(index)?.item,
                            text: () => reviewText('review_gap_images', "Read & Match pictures missing: {count}", { count: missingDecodingImgs }),
                            label: t('word_sounds.fix_images') || 'Generate pictures',
                            needsNetwork: true,
                            each: onGenerateImage ? async index => {
                                const row = currentDecodingRow(index);
                                if (!row) return false;
                                const choices = missingDecodingChoices(row.item);
                                for (const choice of choices) {
                                    if (unmountedRef.current) return false;
                                    const current = currentDecodingRow(index);
                                    if (!current) return false;
                                    // A previous row can have prepared this
                                    // same choice while this repair was waiting.
                                    if (!missingDecodingChoices(current.item).includes(choice)) continue;
                                    const result = await onGenerateImage(current.index, choice, { purpose: 'decoding-choice' });
                                    if (result === false || unmountedRef.current) return false;
                                    await new Promise(resolve => setTimeout(resolve, 0));
                                }
                                return true;
                            } : null,
                        });

                        // Connected-text boards carry their own audio: the
                        // completed sentence or story is read back after a
                        // correct answer from a clip keyed by the full text.
                        // A rate-limited packing run can land every WORD clip
                        // and still miss these, and nothing else on this list
                        // would say so. No fix button for the same reason as
                        // portable word audio: only the setup compiler can
                        // write _ttsAssets.
                        addGap({
                            key: 'sentence_audio',
                            activities: ['read_sentence', 'read_passage', 'sentence_match'],
                            test: (w) => {
                                const b = w && w.activityItems;
                                if (!b) return false;
                                const texts = [
                                    reviewsActivity('read_sentence') && b.read_sentence && b.read_sentence.sentence,
                                    reviewsActivity('read_passage') && b.read_passage && b.read_passage.story,
                                    reviewsActivity('sentence_match') && b.sentence_match && b.sentence_match.sentence,
                                ].filter(Boolean);
                                return texts.some((s) => !portableKeys.has(norm(s)));
                            },
                            text: (n) => reviewText('review_gap_sentence_audio', "Words whose sentence or story read-back audio did not pack: {count}. On student devices the read-back will be missing or fall back to a lower-quality voice; re-prepare the pack in setup.", { count: n }),
                            each: null,
                        });

                        // Picture the Sentence reveals its tray only when EVERY
                        // tile has its picture (a half-loaded tray lets a child
                        // pick "the one that loaded"), so one missing image
                        // stalls the whole item on a student device.
                        const missingTileImgs = preloadedWords.reduce((sum, w) => {
                            const sm = w && w.activityItems && w.activityItems.sentence_match;
                            if (!sm) return sum;
                            const tiles = [...(sm.sequence || []), ...(sm.extras || [])];
                            return sum + tiles.filter((c) => !imageKeys.has(norm(c))).length;
                        }, 0);
                        addGap({
                            key: 'tile_images',
                            activities: ['sentence_match'],
                            test: (w) => {
                                const sm = w && w.activityItems && w.activityItems.sentence_match;
                                if (!sm) return false;
                                return [...(sm.sequence || []), ...(sm.extras || [])].some((c) => !imageKeys.has(norm(c)));
                            },
                            text: () => reviewText('review_gap_tiles', "Picture the Sentence tiles without a picture: {count}. The tray waits for every picture, so these items stall on student devices; re-prepare the pack in setup.", { count: missingTileImgs }),
                            each: null,
                        });

                        // Generated words the app cannot vouch for. Not an
                        // error: the curated lists are a few hundred words and
                        // a real vocabulary is far larger, so this is a "worth
                        // your eye" list, not a verdict. It is how "hon" — an
                        // informal clipping of "honey", and a flawless CVC that
                        // no shape rule can catch — reaches a teacher before it
                        // reaches a child.
                        // Each flagged word is tagged with the boards that show
                        // it, so a lesson lists only words its activities use.
                        // Packs prepared before the tags fall back to the
                        // activities whose words the old flag covered.
                        const UNVERIFIED_SOURCE_ACTIVITIES = {
                            rhyme: ['rhyming'], family: ['word_families'],
                            blending: ['blending', 'read_sentence', 'read_passage'],
                            sentence: ['read_sentence', 'read_passage'],
                        };
                        const unverifiedFor = (w) => {
                            if (!w || !Array.isArray(w._unverifiedWords)) return [];
                            const bySource = w._unverifiedBySource;
                            if (!bySource || typeof bySource !== 'object') {
                                return reviewsActivity('rhyming', 'word_families', 'read_sentence', 'read_passage') ? w._unverifiedWords : [];
                            }
                            return [...new Set(Object.entries(bySource)
                                .filter(([source, words]) => Array.isArray(words) && reviewsActivity(...(UNVERIFIED_SOURCE_ACTIVITIES[source] || [])))
                                .flatMap(([, words]) => words))];
                        };
                        addGap({
                            key: 'unverified',
                            activities: ['rhyming', 'word_families', 'blending', 'read_sentence', 'read_passage'],
                            test: (w) => unverifiedFor(w).length > 0,
                            text: (n) => {
                                const sample = [...new Set(preloadedWords.flatMap(unverifiedFor))].slice(0, 6);
                                return reviewText('review_gap_unverified_words', "Generated words outside the K-2 word lists: {count}. Examples: {words}. Worth a look before teaching them.", { count: n, words: sample.join(', ') });
                            },
                            // A judgement call, not a repair: the teacher edits
                            // or regenerates the word if they disagree.
                            each: null,
                        });

                        addGap({
                            key: 'edited',
                            test: (w) => w && w._packEdited,
                            text: (n) => reviewText('review_gap_edited', "Words edited since preparation (boards rebuild from your edits): {count}", { count: n }),
                            // Re-packing an edited word is not built yet, so
                            // there is deliberately no button here rather than
                            // one that quietly does something else.
                            each: null,
                        });

                        addGap({
                            key: 'phonemes',
                            activities: ['blending', 'segmentation', 'counting', 'isolation', 'manipulation', 'mapping', 'orthography', 'sound_sort', 'word_families', 'rhyming', 'decoding', 'spelling_bee'],
                            test: (w) => w && w._fallbackUsed,
                            // Generation now tries eSpeak before the spelling
                            // heuristic, so this means a real G2P engine could
                            // not do the word either.
                            text: (n) => reviewText('review_gap_phonemes', "With sounds estimated from spelling: {count}", { count: n }),
                            label: t('word_sounds.fix_phonemes') || 'Re-check sounds',
                            needsNetwork: true,
                            each: onCheckPhonemes,
                        });

                        // Sounds prepared without AI that are worth a glance: a second
                        // pronunciation, a schwa, or a word the sound dictionary lacks.
                        // Not an error, so there is no button: the teacher edits the
                        // sounds on the word's row if they disagree.
                        const glanceFor = (w) => (w && !w._fallbackUsed && w.phonemeSource !== 'teacher' && Array.isArray(w._soundsGlance) ? w._soundsGlance : []);
                        addGap({
                            key: 'sound_glance',
                            activities: ['blending', 'segmentation', 'counting', 'isolation', 'manipulation', 'mapping', 'sound_sort', 'rhyming'],
                            test: (w) => glanceFor(w).length > 0,
                            text: (n) => {
                                const flagged = preloadedWords.filter((w) => glanceFor(w).length > 0);
                                const reasons = new Set(flagged.flatMap(glanceFor));
                                const why = [
                                    reasons.has('alternate') ? reviewText('review_glance_alternate', 'said more than one way') : '',
                                    reasons.has('schwa') ? reviewText('review_glance_schwa', 'has a schwa') : '',
                                    reasons.has('not_dictionary') ? reviewText('review_glance_not_dictionary', 'not in the sound dictionary') : '',
                                ].filter(Boolean).join(', ');
                                return reviewText('review_gap_sound_glance', "Sounds worth a quick look ({why}): {count}. Words: {words}.",
                                    { count: n, why, words: flagged.slice(0, 6).map((w) => w.targetWord || w.word).join(', ') });
                            },
                            each: null,
                        });

                        // Stay mounted while a fix runs or its result shows: a fix
                        // that closes the last gap must still report (and announce) it.
                        if (!gaps.length && fixingGap === null && !gapFixResult) return null;
                        const busy = fixingGap !== null;
                        const fixable = gaps.filter((g) => g.each || g.batch);
                        const _gapAiBlocked = (g) => {
                            if (!g || !g.needsNetwork) return false;
                            if (g.key === 'images') return !_wsImageAiReady;
                            if (g.key === 'audio' || g.key === 'audio_runtime') return !((typeof window !== 'undefined' && window._kokoroTTS && window._kokoroTTS.ready) || _wsAiUsable('audio', onRetryFailedTTS));
                            return !_wsTextAiReady;
                        };
                        const runnableFixable = fixable.filter((g) => !_gapAiBlocked(g));
                        const fixableWords = new Set(fixable.flatMap((g) => g.indices)).size;
                        return (
                            <div data-ws-review-gaps="true" className="bg-amber-50 border border-amber-300 rounded-xl p-3 text-xs text-amber-900">
                                <div className="flex items-center justify-between gap-3 mb-1">
                                    <div className="font-bold">{t('word_sounds.pack_gaps_title') || 'Student-device readiness'}</div>
                                    {fixable.length > 1 && (
                                        <button
                                            type="button"
                                            data-ws-review-fix-all="true"
                                            onClick={() => runGapFixes(runnableFixable)}
                                            disabled={busy || !runnableFixable.length}
                                            aria-busy={busy}
                                            className={`shrink-0 min-h-11 px-3 py-1 rounded-full font-bold border transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-700 ${busy || !runnableFixable.length ? 'bg-white/60 text-amber-900 border-amber-200 disabled:opacity-50 disabled:cursor-not-allowed' : 'bg-amber-700 text-white border-amber-600 hover:bg-amber-800'}`}
                                        >
                                            {busy
                                                ? (t('word_sounds.fixing') || 'Fixing…')
                                                : `${t('word_sounds.fix_all') || 'Fix all'} (${fixableWords})`}
                                        </button>
                                    )}
                                </div>
                                <ul className="space-y-1">
                                    {gaps.map((g) => (
                                        <li key={g.key} data-review-gap={g.key} className="flex items-center justify-between gap-3">
                                            <span>{g.text}</span>
                                            {(g.each || g.batch) && (
                                                <button
                                                    type="button"
                                                    onClick={() => runGapFixes(g)}
                                                    disabled={busy || _gapAiBlocked(g)}
                                                    aria-busy={fixingGap === g.key}
                                                    className={`shrink-0 min-h-11 px-3 py-1 rounded-full font-bold border transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-700 ${busy || _gapAiBlocked(g) ? 'bg-white/60 text-amber-900 border-amber-200 disabled:opacity-50 disabled:cursor-not-allowed' : 'bg-white text-amber-900 border-amber-400 hover:bg-amber-100'}`}
                                                    // Not a cost warning. It marks the fixes that
                                                    // call out, so a teacher on school wifi knows
                                                    // which ones need a connection to work.
                                                    title={g.needsNetwork
                                                        ? (t('word_sounds.fix_needs_connection') || 'Needs an internet connection')
                                                        : undefined}
                                                >
                                                    {fixingGap === g.key
                                                        ? (t('word_sounds.fixing') || 'Fixing…')
                                                        : (<>{g.needsNetwork ? <span aria-hidden="true">☁️ </span> : null}{`${g.label} (${g.indices.length})`}</>)}
                                                </button>
                                            )}
                                        </li>
                                    ))}
                                </ul>
                                {/* No confirmation step. These calls are
                                    environment-provided in Canvas and Kokoro TTS
                                    is a free on-device voice, so there is no bill
                                    to warn about; what is actually scarce is the
                                    rate limit, and a dialog cannot prevent that.
                                    The runner stops when the service starts
                                    refusing and says so instead. */}
                                {/* Outcome is reported only for a fix the teacher
                                    pressed. Nothing is announced for work the
                                    pipeline did on its own before they got here. */}
                                {gapFixResult && (
                                    <p role="status" aria-live="polite" className="mt-2 font-semibold">{gapFixResult}</p>
                                )}
                            </div>
                        );
                    })()}
                    {preloadedWords.length === 0 ? (
                        <div className="text-center py-12 text-slate-600">
                            <div className="text-4xl mb-2" aria-hidden="true">⏳</div>
                            {isLoading ? <p role="status" aria-live="polite" className="animate-pulse motion-reduce:animate-none">{t('word_sounds.generating_new_words') || 'Generating new words... this may take a moment'}</p> : <p>{t('word_sounds.no_words_preloaded') || 'No words preloaded yet. Start the activity to generate words.'}</p>}
                        </div>
                    ) : (() => {
                        const normalizedFilter = String(wordFilterQuery || '').trim().toLowerCase();
                        const indexedWords = (preloadedWords || []).map((word, idx) => ({ word, idx }));
                        const visibleWords = normalizedFilter
                            ? indexedWords.filter(({ word }) => String(word?.targetWord || word?.word || '').toLowerCase().includes(normalizedFilter))
                            : indexedWords;
                        return (
                        <>
                        {preloadedWords.length >= 6 && (
                            <div data-ws-review-filter-bar="true" className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
                                <input
                                    type="search"
                                    data-ws-review-filter="true"
                                    value={wordFilterQuery}
                                    onChange={(e) => setWordFilterQuery(e.target.value)}
                                    onKeyDown={(e) => {
                                        if (e.isComposing || e.nativeEvent?.isComposing || e.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey) return;
                                        if (e.key === 'Escape' && wordFilterQuery) {
                                            e.preventDefault();
                                            e.stopPropagation();
                                            setWordFilterQuery('');
                                        }
                                    }}
                                    aria-label={t('word_sounds.filter_words_label') || 'Filter review words'}
                                    placeholder={t('word_sounds.filter_words_placeholder') || 'Filter words…'}
                                    className="flex-1 min-w-[10rem] min-h-11 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-700"
                                />
                                {wordFilterQuery && (
                                    <button
                                        type="button"
                                        data-ws-review-filter-clear="true"
                                        onClick={() => setWordFilterQuery('')}
                                        className="min-h-11 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-700"
                                    >
                                        {t('common.clear') || 'Clear'}
                                    </button>
                                )}
                                <span role="status" aria-live="polite" className="text-xs font-semibold text-slate-700">
                                    {visibleWords.length} / {preloadedWords.length} {t('word_sounds.words_shown') || 'words'}
                                </span>
                            </div>
                        )}
                        {visibleWords.length === 0 ? (
                            <div role="status" aria-live="polite" className="rounded-xl border border-slate-200 bg-slate-50 p-6 text-center text-sm text-slate-700">
                                {t('word_sounds.no_matching_words') || 'No words match your filter.'}
                            </div>
                        ) : visibleWords.map(({ word, idx }) => (
                            <div
                                key={word.id || `word-${word.targetWord || word.word}-${idx}`}
                                data-ws-review-card={expandedIndex === idx ? 'expanded' : 'collapsed'}
                                className={`border-2 rounded-2xl transition-all motion-reduce:transition-none ${expandedIndex === idx ? 'border-pink-300 bg-pink-50/50' : 'border-slate-100 hover:border-pink-200'}`}
                            >
                                <div className="p-3 sm:p-4 flex flex-wrap items-center justify-between gap-3 cursor-pointer"
                                    onClick={(event) => { if (event.target.closest('button, input, select, textarea, a, label, img')) return; setExpandedIndex(expandedIndex === idx ? null : idx); }}>
                                    <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2 sm:gap-3">
                                        <span className="text-xs font-mono text-slate-600 w-6">{idx + 1}.</span>
                                        <button type="button" data-help-key="word_sounds_review_play_word"
                                            onClick={async (e) => {
                                                e.stopPropagation();
                                                if (!onPlayAudio || playingWordIndex !== null) return;
                                                phonemeRunRef.current += 1;
                                                setPlayingWordIndex(idx);
                                                try {
                                                    const timeoutPromise = new Promise((_, reject) =>
                                                        setTimeout(() => reject(new Error('Audio timeout')), 5000)
                                                    );
                                                    await Promise.race([
                                                        onPlayAudio(word.targetWord || word.word),
                                                        timeoutPromise
                                                    ]);
                                                } catch (e) {
                                                    warnLog('Play audio error or timeout:', e);
                                                } finally {
                                                    setPlayingWordIndex(null);
                                                }
                                            }}
                                            // Always pressable: pressing tries the word and the
                                            // row reports the result. Only a word the teacher
                                            // says aloud has nothing to play.
                                            disabled={isTeacherSpoken(word) || playingWordIndex !== null}
                                            className={`min-w-11 min-h-11 rounded-full flex items-center justify-center transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-700 ${
                                                playingWordIndex === idx
                                                    ? 'bg-pink-200 text-pink-800 animate-pulse motion-reduce:animate-none'
                                                    : wordAudioState(word) === 'failed'
                                                        ? 'bg-red-100 hover:bg-red-200 text-red-700 border-2 border-red-300'
                                                        : playingWordIndex !== null
                                                            ? 'bg-pink-50 text-pink-500 cursor-not-allowed'
                                                            : 'bg-pink-100 hover:bg-pink-200 text-pink-800'
                                            }`}
                                            title={isTeacherSpoken(word) ? reviewText('review_teacher_says_word', 'Teacher says this word aloud') : playingWordIndex === idx ? (t('word_sounds.playing') || 'Playing...') : wordAudioState(word) === 'failed' ? reviewText('review_audio_failed_try_again', 'Audio failed: try again') : (wordAudioState(word) === 'none' && word._audioRequested) ? (t('word_sounds.loading_audio') || 'Loading audio...') : (t('word_sounds.play_word') || 'Play word')}
                                            aria-busy={!isTeacherSpoken(word) && (playingWordIndex === idx || (wordAudioState(word) === 'none' && !!word._audioRequested))}
                                            aria-label={isTeacherSpoken(word) ? reviewText('review_teacher_says_word', 'Teacher says this word aloud') : playingWordIndex === idx ? (t('word_sounds.playing') || 'Playing') : wordAudioState(word) === 'failed' ? reviewText('review_audio_failed_try_again', 'Audio failed: try again') : (wordAudioState(word) === 'none' && word._audioRequested) ? (t('word_sounds.loading_audio') || 'Loading audio') : (t('word_sounds.play_word') || 'Play word')}
                                        >
                                            {playingWordIndex === idx ? <RefreshCw size={18} className="animate-spin motion-reduce:animate-none" aria-hidden="true" /> : wordAudioState(word) === 'failed' ? <span aria-hidden="true">🔇</span> : <Volume2 size={18} aria-hidden="true" />}
                                        </button>
                                        {/* One audio state per word: icon and words, never colour alone.
                                            "Not saved for student devices" stays visible on purpose. */}
                                        {wordAudioState(word) !== 'teacher' && (() => {
                                            const audioState = wordAudioState(word);
                                            const look = audioState === 'ready'
                                                ? { icon: '✓', tone: 'bg-emerald-50 text-emerald-800 border-emerald-200', text: reviewText('review_audio_state_ready', 'Ready') }
                                                : audioState === 'device'
                                                    ? { icon: '💻', tone: 'bg-amber-50 text-amber-900 border-amber-200', text: reviewText('review_audio_state_device', 'Plays on this device; not saved for student devices') }
                                                    : audioState === 'failed'
                                                        ? { icon: '⚠', tone: 'bg-red-50 text-red-800 border-red-200', text: reviewText('review_audio_failed_try_again', 'Audio failed: try again') }
                                                        : { icon: '○', tone: 'bg-slate-50 text-slate-700 border-slate-200', text: reviewText('review_audio_state_none', 'No audio yet') };
                                            return (
                                                <span data-ws-audio-state={audioState} className={`inline-flex max-w-[14rem] items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-bold leading-tight ${look.tone}`}>
                                                    <span aria-hidden="true">{look.icon}</span>
                                                    <span>{look.text}</span>
                                                </span>
                                            );
                                        })()}
                                        {word.phonemes && Array.isArray(word.phonemes) && word.phonemes.length > 0 && (
                                            <button type="button"
                                                aria-label={t('common.play_phoneme_sequence') || 'Play phoneme sequence'}
                                                onClick={async (e) => {
                                                    e.stopPropagation();
                                                    if (onPlayAudio) {
                                                        const run = ++phonemeRunRef.current;
                                                        for (let i = 0; i < word.phonemes.length; i++) {
                                                            if (unmountedRef.current || phonemeRunRef.current !== run) break;
                                                            try { await onPlayAudio(phonemeLabel(word.phonemes[i])); } catch (err) { warnLog('Play phoneme error:', err); }
                                                            if (i + 1 < word.phonemes.length && phonemeRunRef.current === run) {
                                                                await new Promise(r => setTimeout(r, 900));
                                                            }
                                                        }
                                                    }
                                                }}
                                                className="min-w-11 min-h-11 bg-violet-100 hover:bg-violet-200 text-violet-800 rounded-full flex items-center justify-center transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-700"
                                                data-help-key="word_sounds_review_play_phonemes" title={t('common.play_phoneme_sequence') || 'Play phoneme sequence'}
                                            >
                                                <span className="text-sm font-bold" aria-hidden="true">🔤</span>
                                            </button>
                                        )}
                                        <div className="relative group/img">
                                            {(() => {
                                                const safeThumbImg = _safeMiscImageUrl(word.image);
                                                const thumbFailed = Boolean(safeThumbImg && imageLoadErrors[idx] === word.image);
                                                if (safeThumbImg && !word.imageFailed) {
                                                    return (
                                                        <div className="relative">
                                                            {!thumbFailed ? (
                                                                <img loading="lazy"
                                                                    src={safeThumbImg}
                                                                    alt={word.targetWord || word.word}
                                                                    className="w-12 h-12 rounded-lg object-cover border-2 border-indigo-200 shadow-sm"
                                                                    onError={() => {
                                                                        setImageLoadErrors((prev) => ({ ...prev, [idx]: word.image }));
                                                                    }}
                                                                />
                                                            ) : (
                                                                <span className="text-red-700 text-xs font-semibold">{t('word_sounds.image_error_badge') || '⚠️ Error'}</span>
                                                            )}
                                                            <button type="button"
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    if (!_wsAiUsable('images', onGenerateImage)) {
                                                                        setReviewError({ index: idx, message: t('toasts.ai_available') || 'AI is not available right now.' });
                                                                        return;
                                                                    }
                                                                    setImageLoadErrors((prev) => { if (!prev[idx]) return prev; const n = { ...prev }; delete n[idx]; return n; });
                                                                    onGenerateImage && onGenerateImage(idx, word.targetWord || word.word);
                                                                }}
                                                                disabled={isGeneratingImage(idx) || !_wsImageAiReady}
                                                                aria-busy={isGeneratingImage(idx)}
                                                                aria-label={isGeneratingImage(idx) ? (t('word_sounds.generating_image_aria') || 'Generating image') : (t('common.regenerate_image') || 'Regenerate image')}
                                                                data-mc-end-neg="2" className="absolute -top-2 -end-2 w-6 h-6 bg-white rounded-full min-w-11 min-h-11 shadow-lg flex items-center justify-center opacity-0 group-hover/img:opacity-100 group-focus-within/img:opacity-100 focus:opacity-100 transition-opacity motion-reduce:transition-none border border-indigo-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed"
                                                                data-help-key="word_sounds_review_image_gen" title={t('common.regenerate_image') || 'Regenerate image'}
                                                            >
                                                                {isGeneratingImage(idx) ? <RefreshCw size={10} className="animate-spin motion-reduce:animate-none text-indigo-700" aria-hidden="true"/> : <RefreshCw size={10} className="text-indigo-700" aria-hidden="true"/>}
                                                            </button>
                                                        </div>
                                                    );
                                                }
                                                return (
                                                    <button type="button"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            if (!_wsAiUsable('images', onGenerateImage)) {
                                                                setReviewError({ index: idx, message: t('toasts.ai_available') || 'AI is not available right now.' });
                                                                return;
                                                            }
                                                            setImageLoadErrors((prev) => { if (!prev[idx]) return prev; const n = { ...prev }; delete n[idx]; return n; });
                                                            onGenerateImage && onGenerateImage(idx, word.targetWord || word.word);
                                                        }}
                                                        disabled={isGeneratingImage(idx) || !_wsImageAiReady}
                                                        aria-busy={isGeneratingImage(idx)}
                                                        aria-label={isGeneratingImage(idx) ? (t('word_sounds.generating_image_aria') || 'Generating image') : undefined}
                                                        className={`min-h-11 px-3 py-2 rounded-lg border-2 flex items-center gap-2 text-sm font-bold transition-all motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed ${
                                                            isGeneratingImage(idx)
                                                                ? 'border-indigo-400 bg-indigo-100 text-indigo-800 animate-pulse motion-reduce:animate-none'
                                                                : 'border-dashed border-indigo-300 text-indigo-700 hover:border-indigo-500 hover:bg-indigo-50 hover:scale-105 motion-reduce:hover:scale-100'
                                                        }`}
                                                        data-help-key="word_sounds_review_image_gen" title={t('common.generate_image_for_this_word')}
                                                    >
                                                        {isGeneratingImage(idx) ? (
                                                            <><RefreshCw size={16} className="animate-spin motion-reduce:animate-none" aria-hidden="true"/> {t('word_sounds.generating_image') || 'Generating...'}</>
                                                        ) : (
                                                            <><ImageIcon size={16} aria-hidden="true"/> {t('word_sounds.add_image_button') || '+ Image'}</>
                                                        )}
                                                    </button>
                                                );
                                            })()}
                                        </div>
                                        <span className="min-w-0 break-words text-xl font-bold text-slate-800">{word.targetWord || word.word}</span>
                                        <select aria-label={(t('word_sounds.difficulty') || 'Difficulty') + ': ' + (word.targetWord || word.word || (t('common.word') || 'Word') + ' ' + (idx + 1))}
                                            value={word.difficulty || 'medium'}
                                            onClick={(e) => e.stopPropagation()}
                                            onChange={(e) => onUpdateWord(idx, { ...word, difficulty: e.target.value })}
                                            className={`min-h-11 text-xs font-bold px-2.5 py-1 rounded-full border cursor-pointer appearance-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-700 ${
                                                word.difficulty === 'easy' ? 'bg-green-100 text-green-800 border-green-300' :
                                                word.difficulty === 'hard' ? 'bg-red-100 text-red-800 border-red-300' :
                                                'bg-yellow-100 text-yellow-900 border-yellow-300'
                                            }`}
                                        >
                                            <option value="easy">{t('word_sounds.difficulty_easy') || '🟢 Easy'}</option>
                                            <option value="medium">{t('word_sounds.difficulty_medium') || '🟡 Medium'}</option>
                                            <option value="hard">{t('word_sounds.difficulty_hard') || '🔴 Hard'}</option>
                                        </select>
                                        <span className="text-xs bg-slate-100 text-slate-600 px-2 py-1 rounded-full">
                                            {t('word_sounds.sounds_count', { count: word.phonemes?.length || 0 }) || `${word.phonemes?.length || 0} sounds`}
                                        </span>
                                    </div>
                                    <div className="flex shrink-0 items-center gap-1 sm:gap-2" data-ws-review-row-actions="true">
                                        <div className="relative z-50">
                                            <button
                                                type="button"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    e.preventDefault();
                                                    if (!_wsAiUsable('text', onRegenerateWord)) {
                                                        setReviewError({ index: idx, message: t('toasts.ai_available') || 'AI is not available right now.' });
                                                        return;
                                                    }
                                                    if (regeneratingIndex !== null) {
                                                        debugLog("⏳ Already regenerating, ignoring click");
                                                        return;
                                                    }
                                                    debugLog("🔄 FORCE CLICK regen idx:", idx);
                                                    if (typeof onRegenerateWord === 'function') {
                                                        debugLog("✅ Calling onRegenerateWord for idx:", idx);
                                                        setReviewError(null);
                                                        onRegenerateWord(idx);
                                                    } else {
                                                        warnLog("❌ onRegenerateWord is not a function:", typeof onRegenerateWord);
                                                        setReviewError({ index: idx, message: t('word_sounds.regenerate_unavailable') || 'Regeneration is unavailable right now. Please close this review and try again.' });
                                                    }
                                                }}
                                                disabled={regeneratingIndex === idx || !_wsTextAiReady}
                                                aria-busy={regeneratingIndex === idx}
                                                aria-describedby={reviewError?.index === idx ? 'word-sounds-review-error' : undefined}
                                                aria-label={regeneratingIndex === idx ? (t('common.regenerating_word_aria') || 'Regenerating word') : (t('common.regenerate_this_word') || 'Regenerate this word')}
                                                className={`min-w-11 min-h-11 flex items-center justify-center rounded-full transition-colors motion-reduce:transition-none text-base font-bold border-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-700 disabled:opacity-50 disabled:cursor-not-allowed
                                                    ${regeneratingIndex === idx
                                                        ? 'bg-orange-200 border-orange-400 animate-spin motion-reduce:animate-none text-orange-800'
                                                        : 'bg-orange-50 border-orange-200 text-orange-700 hover:bg-orange-100 hover:border-orange-300 hover:scale-110 motion-reduce:hover:scale-100 shadow-sm'
                                                    }`}
                                                data-help-key="word_sounds_review_regen_word" title={t('common.regenerate_this_word') || 'Regenerate this word'}
                                                style={{ pointerEvents: 'auto', cursor: 'pointer' }}
                                            >
                                                <span aria-hidden="true">{regeneratingIndex === idx ? '⏳' : '🔄'}</span>
                                            </button>
                                        </div>
                                        <div className="flex flex-col gap-0.5">
                                            <button type="button"
                                                aria-label={(t('common.move_up') || 'Move up') + ': ' + (word.targetWord || word.word || (t('common.word') || 'Word') + ' ' + (idx + 1))}
                                                onClick={(e) => { e.stopPropagation(); moveWord(idx, 'up'); }}
                                                disabled={idx === 0}
                                                className={`min-w-11 min-h-11 flex items-center justify-center rounded text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-600 ${idx === 0 ? 'text-slate-400' : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'}`}
                                                data-help-key="word_sounds_review_move_word" title={t('common.move_up') || 'Move up'}
                                            ><span aria-hidden="true">▲</span></button>
                                            <button type="button"
                                                aria-label={(t('common.move_down') || 'Move down') + ': ' + (word.targetWord || word.word || (t('common.word') || 'Word') + ' ' + (idx + 1))}
                                                onClick={(e) => { e.stopPropagation(); moveWord(idx, 'down'); }}
                                                disabled={idx === preloadedWords.length - 1}
                                                className={`min-w-11 min-h-11 flex items-center justify-center rounded text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-600 ${idx === preloadedWords.length - 1 ? 'text-slate-400' : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'}`}
                                                data-help-key="word_sounds_review_move_word" title={t('common.move_down') || 'Move down'}
                                            ><span aria-hidden="true">▼</span></button>
                                        </div>
                                        <div className="relative z-50" style={{ pointerEvents: 'auto' }}>
                                            <button
                                                type="button"
                                                onClick={(event) => deleteReviewWord(event, word, idx)}
                                                aria-label={(t('common.delete_word') || 'Delete word') + ': ' + (word.targetWord || word.word || (t('common.word') || 'Word') + ' ' + (idx + 1))}
                                                className="min-w-11 min-h-11 flex items-center justify-center rounded-full bg-red-50 hover:bg-red-100 text-red-700 hover:text-red-800 transition-colors motion-reduce:transition-none border-2 border-red-200 hover:border-red-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 focus-visible:ring-offset-2"
                                                style={{ pointerEvents: 'auto', cursor: 'pointer', position: 'relative', zIndex: 100 }}
                                                data-word-delete-button="true"
                                                data-help-key="word_sounds_review_delete_word" title={t('common.delete_word') || 'Delete word'}
                                            ><span aria-hidden="true">🗑️</span></button>
                                        </div>
                                    <button type="button"
                                        onClick={() => setExpandedIndex(expandedIndex === idx ? null : idx)}
                                        aria-expanded={expandedIndex === idx}
                                        aria-controls={`word-sounds-details-${idx}`}
                                        aria-label={expandedIndex === idx ? (t('common.collapse') || 'Collapse word details') : (t('common.expand') || 'Expand word details')}
                                        className="min-w-11 min-h-11 inline-flex items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-600"
                                    >
                                        <ChevronDown size={20} aria-hidden="true" className={`transition-transform motion-reduce:transition-none ${expandedIndex === idx ? 'rotate-180' : ''}`} />
                                    </button>
                                    </div>
                                </div>
                                {expandedIndex === idx && (
                                    <div id={`word-sounds-details-${idx}`} className="border-t border-slate-100 p-4 space-y-4 animate-in motion-reduce:animate-none slide-in-from-top-2 duration-200">
                                        {typeof renderSyllableEditor === 'function' && renderSyllableEditor(word, idx)}
                                        <div>
                                            <div className="flex items-center justify-between mb-2">
                                                <div className="flex items-center gap-2">
                                                    <div className="flex items-center gap-2">
                                                    <label className="text-xs font-bold text-slate-600 uppercase tracking-wider">{t('word_sounds.phonemes') || 'Phonemes'}</label>
                                                    <button type="button"
                                                        onClick={() => {
                                                            const checkFn = onCheckPhonemes || onRegenerateWord;
                                                            if (!_wsAiUsable('text', checkFn)) {
                                                                setReviewError({ index: idx, message: t('toasts.ai_available') || 'AI is not available right now.' });
                                                                return;
                                                            }
                                                            checkFn && checkFn(idx);
                                                        }}
                                                        disabled={regeneratingIndex === idx || !_wsTextAiReady}
                                                        aria-busy={regeneratingIndex === idx}
                                                        className={`min-h-11 text-xs px-3 py-1 rounded-full flex items-center gap-1 font-bold transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-700 disabled:opacity-50 disabled:cursor-not-allowed ${regeneratingIndex === idx ? 'bg-slate-100 text-slate-700' : 'bg-violet-100 text-violet-800 hover:bg-violet-200'}`}
                                                        title={t('word_sounds.recheck_phonemes_tooltip') || 'Re-check phonemes with Gemini'}
                                                    >
                                                        {regeneratingIndex === idx ? <div className="animate-spin motion-reduce:animate-none h-3 w-3 border-2 border-current border-t-transparent rounded-full" aria-hidden="true" /> : <span aria-hidden="true">✨</span>}
                                                        {t('word_sounds.recheck_phonemes_button') || 'Check'}
                                                    </button>
                                                </div>
                                                </div>
                                                <button type="button"
                                                    aria-expanded={showPhonemeBank === idx}
                                                    data-help-key="word_sounds_review_phoneme_bank" onClick={() => setShowPhonemeBank(showPhonemeBank === idx ? null : idx)}
                                                    className={`min-h-11 text-xs px-3 py-1 rounded-full transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-700 ${showPhonemeBank === idx ? 'bg-pink-700 text-white' : 'bg-pink-100 text-pink-800 hover:bg-pink-200'}`}
                                                >
                                                    {showPhonemeBank === idx ? (t('word_sounds.close_bank') || '✕ Close Bank') : (t('word_sounds.add_sound') || '+ Add Sound')}
                                                </button>
                                            </div>
                                            <div
                                                dir={wordDir || 'ltr'}
                                                className={`flex flex-wrap gap-2 mb-2 min-h-[40px] p-2 rounded-lg border-2 border-dashed transition-colors motion-reduce:transition-none ${draggedPhoneme ? 'border-pink-300 bg-pink-50' : 'border-transparent'}`}
                                                onDragOver={(e) => e.preventDefault()}
                                                onDrop={(e) => handleDrop(e, idx)}
                                            >
                                                {(Array.isArray(word.phonemes) ? word.phonemes : []).map((p, i) => (
                                                    <div
                                                        key={i}
                                                        className={`group relative cursor-grab active:cursor-grabbing ${dragOverIndex === i ? 'ring-2 ring-pink-400' : ''}`}
                                                        role="group" aria-label={`${phonemeLabel(p) || 'Phoneme'}, position ${i + 1} of ${(word.phonemes || []).length}`}
                                                        draggable
                                                        onDragStart={(e) => handleDragStart(e, p, 'word', idx, i)}
                                                        data-keyboard-alternative="Use the Move earlier and Move later buttons"
                                                        onDragOver={(e) => handleDragOver(e, i)}
                                                        onDrop={(e) => { e.stopPropagation(); handleDrop(e, idx, i); }}
                                                        onDragEnd={handleDragEnd}
                                                    >
                                                        <span className="inline-flex items-center gap-1 px-3 py-1.5 bg-gradient-to-r from-pink-100 to-violet-100 text-violet-800 font-bold rounded-lg border-2 border-violet-200" title={typeof PHONEME_GUIDE !== 'undefined' && PHONEME_GUIDE[phonemeLabel(p)] ? `${PHONEME_GUIDE[phonemeLabel(p)].label} (${PHONEME_GUIDE[phonemeLabel(p)].ipa}) — ${PHONEME_GUIDE[phonemeLabel(p)].examples}` : phonemeLabel(p)}>
                                                            <span className="text-slate-600 text-xs me-1" aria-hidden="true">⠿</span>
                                                            {phonemeLabel(p)}
                                                            <button type="button" onClick={() => handlePhonemeReorder(idx, i, i - 1)} disabled={i === 0} aria-label={t('word_sounds.move_phoneme_earlier_aria', { phoneme: phonemeLabel(p) || 'phoneme' }) || `Move ${phonemeLabel(p) || 'phoneme'} earlier`} className="min-w-11 min-h-11 flex items-center justify-center rounded-full bg-violet-100 text-violet-800 hover:bg-violet-200 disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-700" title={t('word_sounds.move_earlier') || 'Move earlier'}><span aria-hidden="true">◀</span></button>
                                                            <button type="button" onClick={() => handlePhonemeReorder(idx, i, i + 1)} disabled={i === (word.phonemes || []).length - 1} aria-label={t('word_sounds.move_phoneme_later_aria', { phoneme: phonemeLabel(p) || 'phoneme' }) || `Move ${phonemeLabel(p) || 'phoneme'} later`} className="min-w-11 min-h-11 flex items-center justify-center rounded-full bg-violet-100 text-violet-800 hover:bg-violet-200 disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-700" title={t('word_sounds.move_later') || 'Move later'}><span aria-hidden="true">▶</span></button>
                                                            <button type="button"
                                                                aria-label={t('common.remove') || 'Remove sound'}
                                                                onClick={() => removePhoneme(idx, i)}
                                                                className="w-6 h-6 flex items-center justify-center rounded-full bg-red-100 min-w-11 min-h-11 text-red-700 hover:bg-red-200 text-xs opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 focus:opacity-100 transition-opacity motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-700"
                                                                title={t('common.remove')}
                                                            >×</button>
                                                        </span>
                                                    </div>
                                                ))}
                                                {((() => { const p = word.phonemes; const a = Array.isArray(p) ? p : (p?.phonemes && Array.isArray(p.phonemes)) ? p.phonemes : []; return a.length === 0; })()) && (
                                                    <span className="text-slate-600 text-sm italic">{t('word_sounds.no_phonemes_hint') || 'No phonemes - click "Add Sound" to build'}</span>
                                                )}
                                            </div>
                                            {showPhonemeBank === idx && (
                                                <div className="bg-slate-50 border-2 border-slate-200 rounded-xl p-3 mt-2 animate-in motion-reduce:animate-none slide-in-from-top-2">
                                                    <div className="flex items-center justify-between mb-2 gap-2 flex-wrap">
                                                        <span className="text-xs text-slate-600 italic">{t('word_sounds.phoneme_bank_hover_hint') || '💡 Hover any sound for teaching tips'}</span>
                                                        {/* IPA-first vs letters-first toggle. IPA is the language-neutral
                                                            spine (default); letters-first suits young readers. Each chip's
                                                            "spellings" reveal shows the graphemes the sound corresponds with. */}
                                                        <div className="inline-flex rounded-lg border border-slate-300 overflow-hidden text-xs font-bold shrink-0" role="group" aria-label={t('word_sounds.bank_label_mode') || 'Sound label style'}>
                                                            <button type="button" onClick={() => setBankLabelModePersist('ipa')}
                                                                aria-pressed={bankLabelMode === 'ipa'}
                                                                title={t('word_sounds.bank_show_ipa') || 'Show the sound in IPA (international phonetic symbols) first'}
                                                                className={`min-h-11 px-3 py-1 transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-700 ${bankLabelMode === 'ipa' ? 'bg-pink-700 text-white' : 'bg-white text-slate-700 hover:bg-pink-50'}`}>{t('word_sounds.bank_ipa_btn') || '/ʃ/ IPA'}</button>
                                                            <button type="button" onClick={() => setBankLabelModePersist('letters')}
                                                                aria-pressed={bankLabelMode === 'letters'}
                                                                title={t('word_sounds.bank_show_letters') || 'Show the letters (graphemes) first'}
                                                                className={`min-h-11 px-3 py-1 border-s border-slate-300 transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-700 ${bankLabelMode === 'letters' ? 'bg-pink-700 text-white' : 'bg-white text-slate-700 hover:bg-pink-50'}`}>{t('word_sounds.bank_letters_btn') || 'Aa letters'}</button>
                                                        </div>
                                                    </div>
                                                    {Object.entries(PHONEME_BANK).map(([category, phonemes]) => (
                                                        <div key={category} className="mb-3">
                                                            <div className="text-xs font-bold text-slate-600 uppercase mb-1" title={
                                                                category === 'Consonants' ? 'Single consonant sounds — pair voiced (b,d,g) with unvoiced (p,t,k)' :
                                                                category === 'Vowels (Short)' ? 'Quick vowel sounds — cat, pet, sit, hot, cup, book' :
                                                                category === 'Vowels (Long)' ? 'Longer vowel sounds — see, moon, cue, saw + vowel teams ai, ea, oa' :
                                                                category === 'Digraphs' ? 'Two letters that make ONE sound — sh, ch, th, wh, ng' :
                                                                category === 'R-Controlled' ? 'Bossy R changes the vowel sound — ar, er, ir, or, ur, air, ear' :
                                                                category === 'Diphthongs' ? 'Vowel sounds that glide — ay (day), ie (tie), ow (cow), oy (boy)' :
                                                                category
                                                            }>{category}</div>
                                                            <div className="flex flex-wrap gap-1">
                                                                {(Array.isArray(phonemes) ? phonemes : []).map(p => {
                                                                    // IPA-first chip: the sound (IPA) leads, the canonical
                                                                    // grapheme is the small caption; an expander reveals every
                                                                    // grapheme that spells the sound. `letters` mode flips lead
                                                                    // + caption for young readers. Click/drag still adds by the
                                                                    // grapheme key `p` (word phonemes stay grapheme-based).
                                                                    const _disp = resolvePhonemeDisplay(p);
                                                                    const _graph = _bankDisplayGrapheme(p);
                                                                    const _ipaLabel = '/' + _disp.ipa + '/';
                                                                    const _lead = bankLabelMode === 'ipa' ? _ipaLabel : _graph;
                                                                    const _caption = bankLabelMode === 'ipa' ? _graph : _ipaLabel;
                                                                    const _bankKey = idx + ':' + p;
                                                                    const _isExp = expandedBankKey === _bankKey;
                                                                    const _hasSpellings = Array.isArray(_disp.graphemes) && _disp.graphemes.length > 1;
                                                                    const _teachEntry = typeof window !== 'undefined' && window.__alloAnchor && typeof window.__alloAnchor.resolveTeachSoundEntry === 'function'
                                                                        ? window.__alloAnchor.resolveTeachSoundEntry(p) : null;
                                                                    const _canTeach = typeof onTeachSound === 'function' && !!_teachEntry;
                                                                    const _hasDetails = _hasSpellings || !!_teachEntry;
                                                                    const _addTitle = typeof PHONEME_GUIDE !== 'undefined' && PHONEME_GUIDE[p]
                                                                        ? `${PHONEME_GUIDE[p].label}: ${PHONEME_GUIDE[p].tip}${PHONEME_GUIDE[p].confusesWith?.length ? '\n⚠️ Often confused with: ' + PHONEME_GUIDE[p].confusesWith.join(', ') : ''}`
                                                                        : `Click or drag to add the ${_ipaLabel} sound (${_graph})`;
                                                                    return (
                                                                        <div key={p} className="inline-flex flex-col">
                                                                            <div className="inline-flex rounded overflow-hidden border border-slate-400 hover:border-pink-400 transition-colors motion-reduce:transition-none">
                                                                                <button type="button"
                                                                                    aria-label={(typeof PHONEME_GUIDE !== 'undefined' && PHONEME_GUIDE[p] ? PHONEME_GUIDE[p].label : _ipaLabel) + ' — ' + (t('common.play_tts') || 'Play sound')}
                                                                                    onClick={() => onPlayAudio && onPlayAudio(p)}
                                                                                    className="min-w-11 min-h-11 px-2 py-1 bg-slate-100 hover:bg-pink-200 text-slate-700 hover:text-pink-800 transition-colors motion-reduce:transition-none border-e border-slate-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-700"
                                                                                    title={typeof PHONEME_GUIDE !== 'undefined' && PHONEME_GUIDE[p] ? `🔊 ${PHONEME_GUIDE[p].label} (${PHONEME_GUIDE[p].ipa}) — ${PHONEME_GUIDE[p].examples}` : `Play the ${_ipaLabel} sound`}
                                                                                ><span aria-hidden="true">🔊</span></button>
                                                                                <button type="button"
                                                                                    onClick={() => addPhoneme(idx, p)}
                                                                                    draggable
                                                                                    onDragStart={(e) => handleDragStart(e, p, 'bank')}
                                                                                    data-keyboard-alternative="Activate this button to add the sound"
                                                                                    onDragEnd={handleDragEnd}
                                                                                    className="min-h-11 px-2.5 py-1 bg-white hover:bg-pink-100 transition-colors motion-reduce:transition-none cursor-grab active:cursor-grabbing flex flex-col items-center justify-center leading-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-700"
                                                                                    title={_addTitle}
                                                                                >
                                                                                    <span className={bankLabelMode === 'ipa' ? 'text-sm font-bold text-slate-800' : 'text-sm font-mono text-slate-800'}>{_lead}</span>
                                                                                    <span className={bankLabelMode === 'ipa' ? 'text-xs font-mono text-slate-600 mt-0.5' : 'text-xs text-slate-600 mt-0.5'}>{_caption}</span>
                                                                                </button>
                                                                                {_hasDetails && (
                                                                                    <button type="button"
                                                                                        onClick={() => setExpandedBankKey(_isExp ? null : _bankKey)}
                                                                                        aria-expanded={_isExp}
                                                                                        aria-label={(t('word_sounds.bank_show_spellings') || 'Show spellings for') + ' ' + _ipaLabel}
                                                                                        className="min-w-11 min-h-11 px-1.5 py-1 bg-slate-50 hover:bg-pink-100 text-slate-700 hover:text-pink-800 transition-colors motion-reduce:transition-none border-s border-slate-300 text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-700"
                                                                                        title={t('word_sounds.bank_show_spellings') || 'Show the letters that spell this sound'}
                                                                                    ><span aria-hidden="true">{_isExp ? '▴' : '⋯'}</span></button>
                                                                                )}
                                                                            </div>
                                                                            {_isExp && (
                                                                                <div className="mt-1 mb-1 px-2.5 py-2 bg-white border border-pink-200 rounded-lg text-xs text-slate-700 max-w-[240px]">
                                                                                    <span className="font-bold text-pink-800">{_ipaLabel}</span>
                                                                                    {(_disp.keyWord || (_teachEntry && _teachEntry.key)) ? <span className="text-slate-600"> · as in {_disp.keyWord || _teachEntry.key}</span> : null}
                                                                                    {Array.isArray(_disp.graphemes) && _disp.graphemes.length > 0 && (
                                                                                        <div className="mt-0.5 flex flex-wrap gap-1">
                                                                                            {_disp.graphemes.map((g, gi) => (
                                                                                                <span key={gi} className="px-1.5 py-0.5 bg-slate-100 rounded font-mono text-slate-700">{g}</span>
                                                                                            ))}
                                                                                        </div>
                                                                                    )}
                                                                                    {_teachEntry && _teachEntry.say && (
                                                                                        <p data-ws-bank-teach-tip={p} className="mt-1.5 text-xs text-slate-700 leading-snug">{_teachEntry.say}</p>
                                                                                    )}
                                                                                    {_canTeach && (
                                                                                        <button
                                                                                            type="button"
                                                                                            data-ws-bank-teach={p}
                                                                                            disabled={!!isTeachingSound}
                                                                                            aria-busy={!!isTeachingSound || undefined}
                                                                                            aria-label={_ipaLabel + ' — ' + (t('word_sounds.say_sound') || 'Say the sound')}
                                                                                            onClick={() => onTeachSound(p)}
                                                                                            className="mt-1.5 min-h-11 w-full inline-flex items-center justify-center gap-1.5 rounded-lg border border-pink-300 bg-pink-50 px-2.5 py-1.5 text-xs font-bold text-pink-900 hover:bg-pink-100 disabled:opacity-60 transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-700"
                                                                                        >
                                                                                            <span aria-hidden="true">🗣️</span>
                                                                                            <span>{t('word_sounds.say_sound') || 'Say the sound'}</span>
                                                                                        </button>
                                                                                    )}
                                                                                </div>
                                                                            )}
                                                                        </div>
                                                                    );
                                                                })}
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                        <div hidden={!reviewsActivity('rhyming')} data-ws-review-part="rhyming">
                                            <label className="text-xs font-bold text-orange-700 uppercase tracking-wider mb-2 block">{t('word_sounds.rhyme_options') || 'Rhyme Options'}</label>
                                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                                    <div className="flex items-center gap-1">
                                                    <input aria-label={t('common.rhyme_time_options') || 'Correct rhyming word'}
                                                        value={word.rhymeWord || ''}
                                                        onChange={(e) => onUpdateWord(idx, { ...word, rhymeWord: e.target.value }, { reviewedRhyme: true })}
                                                        className="flex-1 min-w-0 min-h-11 px-3 py-1.5 font-bold border-2 border-green-300 bg-green-50 rounded-lg focus:border-green-500 focus:ring-2 focus:ring-green-400 focus:ring-offset-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600"
                                                        data-help-key="word_sounds_review_distractor_input" placeholder={t('common.placeholder_correct_rhyme') || 'Correct rhyme'}
                                                    />
                                                    <span className="shrink-0 rounded-md bg-green-100 px-2 py-1 text-xs font-bold text-green-800">{t('word_sounds.review_answer_tag') || '✓ Answer'}</span>
                                                    </div>
                                                    {(word.rhymeDistractors || []).map((d, i) => (
                                                        <div key={i} className="flex items-center gap-1">
                                                            <input aria-label={t('common.enter_d') || `Rhyme distractor ${i + 1}`}
                                                                value={d}
                                                                onChange={(e) => {
                                                                    const newDist = [...(word.rhymeDistractors || [])];
                                                                    newDist[i] = e.target.value;
                                                                    onUpdateWord(idx, { ...word, rhymeDistractors: newDist }, { reviewedRhyme: true });
                                                                }}
                                                                className="flex-1 min-h-11 px-3 py-1.5 font-medium border-2 border-slate-200 rounded-lg focus:border-orange-400 focus:ring-2 focus:ring-orange-300 focus:ring-offset-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-600"
                                                                data-help-key="word_sounds_review_distractor_input" placeholder={t('common.placeholder_distractor') || 'Distractor'}
                                                            />
                                                            <button type="button"
                                                                aria-label={(t('common.play_tts') || 'Play') + ': ' + d}
                                                                aria-busy={playingAudioKey === `${idx}-rhyme-${i}` ? 'true' : undefined}
                                                                onClick={async (e) => {
                                                                    e.stopPropagation();
                                                                    const key = `${idx}-rhyme-${i}`;
                                                                    if (playingAudioKey) return;
                                                                    setPlayingAudioKey(key);
                                                                    try { await onPlayAudio(d); } finally { setPlayingAudioKey(null); }
                                                                }}
                                                                className="p-2 rounded-lg bg-slate-100 hover:bg-orange-100 text-slate-700 hover:text-orange-800 transition-colors motion-reduce:transition-none min-w-11 min-h-11 flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-700"
                                                                data-help-key="word_sounds_review_play_distractor" title={t('common.play_tts') || 'Play'}
                                                            >
                                                                {playingAudioKey === `${idx}-rhyme-${i}` ? <div className="animate-spin motion-reduce:animate-none h-4 w-4 border-2 border-current border-t-transparent rounded-full" aria-hidden="true" /> : <span aria-hidden="true">🔊</span>}
                                                            </button>
                                                            <button type="button"
                                                                aria-label={t('word_sounds.refresh_audio') || 'Refresh audio'}
                                                                aria-busy={regeneratingOptions[`${idx}-rhyme-${i}`] ? 'true' : undefined}
                                                                onClick={async () => {
                                                                    if (!_wsAiUsable('audio', onRegenerateOption)) {
                                                                        setReviewError({ index: idx, message: t('toasts.ai_available') || 'AI is not available right now.' });
                                                                        return;
                                                                    }
                                                                    if (!onRegenerateOption) return;
                                                                    const key = `${idx}-rhyme-${i}`;
                                                                    setRegeneratingOptions(prev => ({ ...prev, [key]: true }));
                                                                    try {
                                                                        await onRegenerateOption(idx, 'rhymeDistractors', i, d);
                                                                    } finally {
                                                                        setRegeneratingOptions(prev => { const n = {...prev}; delete n[key]; return n; });
                                                                    }
                                                                }}
                                                                disabled={!!regeneratingOptions[`${idx}-rhyme-${i}`] || !_wsAiUsable('audio', onRegenerateOption)}
                                                                className={`${regeneratingOptions[`${idx}-rhyme-${i}`] ? 'w-auto px-2 gap-1 bg-orange-200 text-orange-800' : 'min-w-11 bg-orange-50 hover:bg-orange-100 text-orange-700 hover:text-orange-900'} min-h-11 rounded-lg transition-colors motion-reduce:transition-none flex items-center justify-center text-xs font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-700 disabled:opacity-50 disabled:cursor-not-allowed`}
                                                                title={t('word_sounds.refresh_audio_tooltip') || 'Refresh audio (re-synthesize TTS for this word)'}
                                                            >
                                                                {regeneratingOptions[`${idx}-rhyme-${i}`] ? (<><RefreshCw size={14} className="animate-spin motion-reduce:animate-none" aria-hidden="true" /><span>{t('word_sounds.refreshing') || 'Refreshing…'}</span></>) : <span aria-hidden="true">🔄</span>}
                                                            </button>
                                                        </div>
                                                    ))}
                                                    <button type="button"
                                                        onClick={() => {
                                                            const newDist = [...(word.rhymeDistractors || []), ''];
                                                            onUpdateWord(idx, { ...word, rhymeDistractors: newDist }, { reviewedRhyme: true });
                                                        }}
                                                        className="justify-self-start min-h-11 px-3 py-1.5 bg-orange-100 text-orange-900 rounded-lg border-2 border-dashed border-orange-300 hover:bg-orange-200 text-sm font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-700"
                                                    >{t('word_sounds.add_distractor') || '+ Add'}</button>
                                                </div>
                                            </div>
                                        <div hidden={!reviewsActivity('blending')} data-ws-review-part="blending">
                                            <label className="text-xs font-bold text-violet-700 uppercase tracking-wider mb-2 block">{t('word_sounds.blend_options') || 'Blend Options'}</label>
                                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                                    <span className="flex items-center justify-between gap-2 px-3 py-1.5 font-bold bg-green-100 text-green-800 rounded-lg border-2 border-green-300">
                                                        <span className="min-w-0 break-words">{word.targetWord || word.word}</span>
                                                        <span className="shrink-0 text-xs">{t('word_sounds.review_answer_tag') || '✓ Answer'}</span>
                                                    </span>
                                                    {(word.blendingDistractors || []).map((d, i) => (
                                                        <div key={i} className="flex items-center gap-1">
                                                            <input aria-label={t('common.enter_d') || `Blend distractor ${i + 1}`}
                                                                value={d}
                                                                onChange={(e) => {
                                                                    const newDist = [...word.blendingDistractors];
                                                                    newDist[i] = e.target.value;
                                                                    onUpdateWord(idx, { ...word, blendingDistractors: newDist });
                                                                }}
                                                                className="flex-1 min-h-11 px-3 py-1.5 font-medium border-2 border-slate-200 rounded-lg focus:border-violet-400 focus:ring-2 focus:ring-violet-300 focus:ring-offset-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-600"
                                                            />
                                                            <button type="button"
                                                                aria-label={(t('common.play_tts') || 'Play') + ': ' + d}
                                                                aria-busy={playingAudioKey === `${idx}-blend-${i}` ? 'true' : undefined}
                                                                onClick={async (e) => {
                                                                    e.stopPropagation();
                                                                    const key = `${idx}-blend-${i}`;
                                                                    if (playingAudioKey) return;
                                                                    setPlayingAudioKey(key);
                                                                    try { await onPlayAudio(d); } finally { setPlayingAudioKey(null); }
                                                                }}
                                                                className="p-2 rounded-lg bg-slate-100 hover:bg-violet-100 text-slate-700 hover:text-violet-800 transition-colors motion-reduce:transition-none min-w-11 min-h-11 flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-700"
                                                                data-help-key="word_sounds_review_play_distractor" title={t('common.play_tts') || 'Play'}
                                                            >
                                                                {playingAudioKey === `${idx}-blend-${i}` ? <div className="animate-spin motion-reduce:animate-none h-4 w-4 border-2 border-current border-t-transparent rounded-full" aria-hidden="true" /> : <span aria-hidden="true">🔊</span>}
                                                            </button>
                                                            <button type="button"
                                                                aria-label={t('word_sounds.refresh_audio') || 'Refresh audio'}
                                                                aria-busy={regeneratingOptions[`${idx}-blend-${i}`] ? 'true' : undefined}
                                                                onClick={async () => {
                                                                    if (!_wsAiUsable('audio', onRegenerateOption)) {
                                                                        setReviewError({ index: idx, message: t('toasts.ai_available') || 'AI is not available right now.' });
                                                                        return;
                                                                    }
                                                                    if (!onRegenerateOption) return;
                                                                    const key = `${idx}-blend-${i}`;
                                                                    setRegeneratingOptions(prev => ({ ...prev, [key]: true }));
                                                                    try {
                                                                        await onRegenerateOption(idx, 'blendingDistractors', i, d);
                                                                    } finally {
                                                                        setRegeneratingOptions(prev => { const n = {...prev}; delete n[key]; return n; });
                                                                    }
                                                                }}
                                                                disabled={!!regeneratingOptions[`${idx}-blend-${i}`] || !_wsAiUsable('audio', onRegenerateOption)}
                                                                className={`${regeneratingOptions[`${idx}-blend-${i}`] ? 'w-auto px-2 gap-1 bg-violet-200 text-violet-800' : 'min-w-11 bg-violet-50 hover:bg-violet-100 text-violet-700 hover:text-violet-900'} min-h-11 rounded-lg transition-colors motion-reduce:transition-none flex items-center justify-center text-xs font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-700 disabled:opacity-50 disabled:cursor-not-allowed`}
                                                                title={t('word_sounds.refresh_audio_tooltip') || 'Refresh audio (re-synthesize TTS for this word)'}
                                                            >
                                                                {regeneratingOptions[`${idx}-blend-${i}`] ? (<><RefreshCw size={14} className="animate-spin motion-reduce:animate-none" aria-hidden="true" /><span>{t('word_sounds.refreshing') || 'Refreshing…'}</span></>) : <span aria-hidden="true">🔄</span>}
                                                            </button>
                                                        </div>
                                                    ))}
                                                    <button type="button"
                                                        onClick={() => {
                                                            const newDist = [...(word.blendingDistractors || []), ''];
                                                            onUpdateWord(idx, { ...word, blendingDistractors: newDist });
                                                        }}
                                                        className="justify-self-start min-h-11 px-3 py-1.5 bg-violet-100 text-violet-800 rounded-lg border-2 border-dashed border-violet-300 hover:bg-violet-200 text-sm font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-700"
                                                    >{t('word_sounds.add_distractor') || '+ Add'}</button>
                                                </div>
                                            </div>
                                        {(() => {
                                            {/* Connected text: the sentences the AI wrote for this word,
                                                surfaced where the teacher preps — taste lives here, not in
                                                the player. Read-only (edit = regenerate the word); each line
                                                has a play button so the teacher hears what students will. */}
                                            const _ct = word.activityItems || {};
                                            const _ctWord = word.targetWord || word.word || word.term;
                                            const _ctLines = [
                                                reviewsActivity('read_sentence') && _ct.read_sentence && _ct.read_sentence.sentence && { key: 'sent', icon: '💬', label: t('word_sounds.activity_read_sentence') || 'Finish the Sentence', text: _ct.read_sentence.sentence },
                                                reviewsActivity('read_passage') && _ct.read_passage && _ct.read_passage.story && { key: 'story', icon: '📚', label: t('word_sounds.activity_read_passage') || 'Read the Story', text: _ct.read_passage.story },
                                                reviewsActivity('sentence_match') && _ct.sentence_match && _ct.sentence_match.sentence && { key: 'pair', icon: '🖼️', label: t('word_sounds.activity_sentence_match') || 'Picture the Sentence', text: _ct.sentence_match.sentence },
                                            ].filter(Boolean);
                                            if (!_ctLines.length) return null;
                                            return (
                                                <div>
                                                    <label className="text-xs font-bold text-sky-800 uppercase tracking-wider mb-2 block">{t('word_sounds.connected_text_label') || 'Connected Text (sentence activities)'}</label>
                                                    <div className="space-y-1.5 p-3 bg-sky-50 border-2 border-sky-200 rounded-lg">
                                                        {_ctLines.map((line) => (
                                                            <div key={line.key} className="flex items-center gap-2 text-sm text-slate-700">
                                                                <span aria-hidden="true">{line.icon}</span>
                                                                <span className="sr-only">{line.label}:</span>
                                                                <span className="flex-1">{wsHighlightTarget(line.text, _ctWord)}</span>
                                                                <button type="button"
                                                                    aria-label={(t('common.play_tts') || 'Play') + ' — ' + line.label}
                                                                    aria-busy={playingAudioKey === `${idx}-ct-${line.key}` ? 'true' : undefined}
                                                                    onClick={async (e) => {
                                                                        e.stopPropagation();
                                                                        const key = `${idx}-ct-${line.key}`;
                                                                        if (playingAudioKey) return;
                                                                        setPlayingAudioKey(key);
                                                                        try { await onPlayAudio(line.text); } finally { setPlayingAudioKey(null); }
                                                                    }}
                                                                    className="p-2 rounded-lg bg-white hover:bg-sky-100 text-slate-700 hover:text-sky-800 transition-colors motion-reduce:transition-none min-w-11 min-h-11 flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-700"
                                                                    title={t('common.play_tts') || 'Play'}
                                                                >
                                                                    {playingAudioKey === `${idx}-ct-${line.key}` ? <div className="animate-spin motion-reduce:animate-none h-4 w-4 border-2 border-current border-t-transparent rounded-full" aria-hidden="true" /> : <span aria-hidden="true">🔊</span>}
                                                                </button>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                            );
                                        })()}
                                        <div hidden={!reviewsActivity('manipulation')} data-ws-review-part="manipulation">
                                            <div className="flex items-center justify-between mb-2">
                                                <label className="text-xs font-bold text-amber-700 uppercase tracking-wider block">{t('word_sounds.sound_swap_label') || 'Sound Swap (Manipulation Activity)'}</label>
                                                {word.manipulationTask?.type && (
                                                    <span className="text-xs font-bold uppercase px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300">
                                                        {word.manipulationTask.type}
                                                    </span>
                                                )}
                                            </div>
                                            {word.manipulationTask ? (
                                                <div className="space-y-2 p-3 bg-amber-50 border-2 border-amber-200 rounded-lg">
                                                    <div>
                                                        <label className="text-xs font-bold text-amber-900 uppercase tracking-wider block mb-1">{t('word_sounds.instruction_label') || 'Instruction (spoken to student)'}</label>
                                                        <div className="flex items-center gap-1">
                                                            <input
                                                                aria-label={t('word_sounds.sound_swap_instruction_aria') || 'Sound Swap instruction'}
                                                                value={word.manipulationTask.instruction || ''}
                                                                onChange={(e) => onUpdateWord(idx, { ...word, manipulationTask: { ...word.manipulationTask, instruction: e.target.value } })}
                                                                className="flex-1 min-h-11 px-3 py-1.5 text-sm font-medium border-2 border-amber-200 rounded-lg focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-300 bg-white"
                                                                placeholder={t('word_sounds.sound_swap_instruction_placeholder') || "Say 'word'. Now say it again, but leave out the /x/ sound."}
                                                            />
                                                            <button type="button"
                                                                aria-label={t('word_sounds.preview_instruction_tts_aria') || 'Preview instruction TTS'}
                                                                aria-busy={playingAudioKey === `${idx}-manip-instruction` ? 'true' : undefined}
                                                                onClick={async (e) => {
                                                                    e.stopPropagation();
                                                                    const key = `${idx}-manip-instruction`;
                                                                    if (playingAudioKey) return;
                                                                    setPlayingAudioKey(key);
                                                                    try { await onPlayAudio(word.manipulationTask.instruction); } finally { setPlayingAudioKey(null); }
                                                                }}
                                                                className="p-2 rounded-lg bg-slate-100 hover:bg-amber-100 text-slate-700 hover:text-amber-900 transition-colors motion-reduce:transition-none min-w-11 min-h-11 flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-700"
                                                                title={t('word_sounds.preview_instruction_tooltip') || 'Preview instruction'}
                                                            >
                                                                {playingAudioKey === `${idx}-manip-instruction` ? <div className="animate-spin motion-reduce:animate-none h-4 w-4 border-2 border-current border-t-transparent rounded-full" aria-hidden="true" /> : <span aria-hidden="true">🔊</span>}
                                                            </button>
                                                        </div>
                                                    </div>
                                                    <div>
                                                        <label className="text-xs font-bold text-amber-900 uppercase tracking-wider block mb-1">{t('word_sounds.answer_distractors_label') || 'Answer (correct) + Distractors'}</label>
                                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                                            <div className="flex items-center gap-1">
                                                                <input
                                                                    aria-label={t('word_sounds.correct_answer_aria') || 'Correct answer'}
                                                                    value={word.manipulationTask.answer || ''}
                                                                    onChange={(e) => onUpdateWord(idx, { ...word, manipulationTask: { ...word.manipulationTask, answer: e.target.value } })}
                                                                    className="flex-1 min-w-0 min-h-11 px-3 py-1.5 font-bold border-2 border-green-300 bg-green-50 rounded-lg focus:border-green-500 focus:outline-none focus:ring-2 focus:ring-green-300"
                                                                    placeholder={t('word_sounds.answer_placeholder') || 'answer'}
                                                                />
                                                                <button type="button"
                                                                    aria-label={t('word_sounds.preview_answer_aria') || 'Preview answer'}
                                                                    aria-busy={playingAudioKey === `${idx}-manip-answer` ? 'true' : undefined}
                                                                    onClick={async (e) => {
                                                                        e.stopPropagation();
                                                                        const key = `${idx}-manip-answer`;
                                                                        if (playingAudioKey) return;
                                                                        setPlayingAudioKey(key);
                                                                        try { await onPlayAudio(word.manipulationTask.answer); } finally { setPlayingAudioKey(null); }
                                                                    }}
                                                                    className="p-2 rounded-lg bg-slate-100 hover:bg-green-100 text-slate-700 hover:text-green-800 transition-colors motion-reduce:transition-none min-w-11 min-h-11 flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-700"
                                                                    title={t('word_sounds.preview_answer_tooltip') || 'Preview answer'}
                                                                >
                                                                    {playingAudioKey === `${idx}-manip-answer` ? <div className="animate-spin motion-reduce:animate-none h-4 w-4 border-2 border-current border-t-transparent rounded-full" aria-hidden="true" /> : <span aria-hidden="true">🔊</span>}
                                                                </button>
                                                            </div>
                                                            {(word.manipulationTask.distractors || []).map((d, i) => (
                                                                <div key={i} className="flex items-center gap-1">
                                                                    <input
                                                                        aria-label={`Distractor ${i + 1}`}
                                                                        value={d}
                                                                        onChange={(e) => {
                                                                            const newDist = [...(word.manipulationTask.distractors || [])];
                                                                            newDist[i] = e.target.value;
                                                                            onUpdateWord(idx, { ...word, manipulationTask: { ...word.manipulationTask, distractors: newDist } });
                                                                        }}
                                                                        className="flex-1 min-h-11 px-3 py-1.5 font-medium border-2 border-slate-200 rounded-lg focus:border-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-300 bg-white"
                                                                        placeholder={t('word_sounds.distractor_placeholder') || 'distractor'}
                                                                    />
                                                                    <button type="button"
                                                                        aria-label={t('word_sounds.preview_distractor_aria') || 'Preview distractor'}
                                                                        aria-busy={playingAudioKey === `${idx}-manip-d-${i}` ? 'true' : undefined}
                                                                        onClick={async (e) => {
                                                                            e.stopPropagation();
                                                                            const key = `${idx}-manip-d-${i}`;
                                                                            if (playingAudioKey) return;
                                                                            setPlayingAudioKey(key);
                                                                            try { await onPlayAudio(d); } finally { setPlayingAudioKey(null); }
                                                                        }}
                                                                        className="p-2 rounded-lg bg-slate-100 hover:bg-amber-100 text-slate-700 hover:text-amber-900 transition-colors motion-reduce:transition-none min-w-11 min-h-11 flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-700"
                                                                        title={t('word_sounds.preview_distractor_tooltip') || 'Preview distractor'}
                                                                    >
                                                                        {playingAudioKey === `${idx}-manip-d-${i}` ? <div className="animate-spin motion-reduce:animate-none h-4 w-4 border-2 border-current border-t-transparent rounded-full" aria-hidden="true" /> : <span aria-hidden="true">🔊</span>}
                                                                    </button>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </div>
                                                    <button type="button"
                                                        disabled={Boolean(regeneratingOptions[`${idx}-manip-regen`]) || !_wsTextAiReady}
                                                        aria-busy={regeneratingOptions[`${idx}-manip-regen`] ? 'true' : undefined}
                                                        onClick={async () => {
                                                            if (!_wsAiUsable('text', onRegenerateManipulationTask)) {
                                                                setReviewError({ index: idx, message: t('toasts.ai_available') || 'AI is not available right now.' });
                                                                return;
                                                            }
                                                            if (onRegenerateManipulationTask) {
                                                                const key = `${idx}-manip-regen`;
                                                                setRegeneratingOptions(prev => ({ ...prev, [key]: true }));
                                                                try { await onRegenerateManipulationTask(idx); } finally {
                                                                    setRegeneratingOptions(prev => { const n = {...prev}; delete n[key]; return n; });
                                                                }
                                                            }
                                                        }}
                                                        className="w-full min-h-11 flex items-center justify-center gap-2 px-3 py-2 bg-amber-100 text-amber-900 hover:bg-amber-200 border-2 border-amber-300 rounded-lg text-sm font-bold transition-all motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-700 disabled:opacity-50 disabled:cursor-not-allowed"
                                                        title={t('word_sounds.regenerate_sound_swap_tooltip') || 'Generate a fresh Sound Swap task for this word'}
                                                    >
                                                        {regeneratingOptions[`${idx}-manip-regen`] ? <><RefreshCw size={14} className="animate-spin motion-reduce:animate-none" aria-hidden="true"/> {t('word_sounds.regenerating') || 'Regenerating…'}</> : <><RefreshCw size={14} aria-hidden="true"/> {t('word_sounds.regenerate_task') || 'Regenerate Task'}</>}
                                                    </button>
                                                </div>
                                            ) : (
                                                <div className="p-3 bg-slate-50 border-2 border-dashed border-slate-300 rounded-lg flex items-center justify-between gap-3">
                                                    <span className="text-sm text-slate-600 italic">{t('word_sounds.no_sound_swap_yet') || 'No Sound Swap task generated for this word yet.'}</span>
                                                    <button type="button"
                                                        disabled={Boolean(regeneratingOptions[`${idx}-manip-regen`]) || !_wsTextAiReady}
                                                        onClick={async () => {
                                                            if (!_wsAiUsable('text', onRegenerateManipulationTask)) {
                                                                setReviewError({ index: idx, message: t('toasts.ai_available') || 'AI is not available right now.' });
                                                                return;
                                                            }
                                                            if (onRegenerateManipulationTask) {
                                                                const key = `${idx}-manip-regen`;
                                                                setRegeneratingOptions(prev => ({ ...prev, [key]: true }));
                                                                try { await onRegenerateManipulationTask(idx); } finally {
                                                                    setRegeneratingOptions(prev => { const n = {...prev}; delete n[key]; return n; });
                                                                }
                                                            }
                                                        }}
                                                        className="min-h-11 flex items-center gap-2 px-3 py-1.5 bg-amber-700 hover:bg-amber-800 text-white rounded-lg text-sm font-bold shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-700 disabled:opacity-50 disabled:cursor-not-allowed"
                                                    >
                                                        {regeneratingOptions[`${idx}-manip-regen`] ? <><RefreshCw size={14} className="animate-spin motion-reduce:animate-none" aria-hidden="true"/> {t('word_sounds.generating') || 'Generating…'}</> : <><Sparkles size={14} aria-hidden="true"/> {t('word_sounds.generate') || 'Generate'}</>}
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                        <div hidden={!reviewsActivity('isolation')} data-ws-review-part="isolation">
                                            <label className="text-xs font-bold text-slate-600 uppercase tracking-wider mb-2 block">{t('word_sounds.sound_positions_label') || 'Sound Positions (Find Sounds Activity)'}</label>
                                            <div className="flex flex-wrap gap-2">
                                                {(() => {
                                                    const phonemesRaw = word.phonemes;
                                                    const phonemeArray = Array.isArray(phonemesRaw) ? phonemesRaw : (phonemesRaw?.phonemes && Array.isArray(phonemesRaw.phonemes)) ? phonemesRaw.phonemes : [];
                                                    return phonemeArray;
                                                })().map((phoneme, soundIdx) => {
                                                    const ordinals = ['1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th', '9th', '10th'];
                                                    const ordinalLabel = ordinals[soundIdx] || `${soundIdx + 1}th`;
                                                    return (
                                                        <div key={soundIdx} className="flex items-center gap-1 bg-gradient-to-r from-violet-50 to-pink-50 border-2 border-violet-200 rounded-lg px-2 py-1">
                                                            <span className="text-xs font-bold text-slate-600">{ordinalLabel}:</span>
                                                            <span className="font-bold text-violet-700 text-lg">{phonemeLabel(phoneme)}</span>
                                                        </div>
                                                    );
                                                })}
                                                {(!word.phonemes || word.phonemes.length === 0) && (
                                                    <span className="text-slate-600 text-sm italic">{t('word_sounds.no_phonemes')}</span>
                                                )}
                                            </div>
                                        </div>
                                        <div className="mt-4 pt-4 border-t border-slate-200">
                                            <label className="text-xs font-bold text-indigo-700 uppercase tracking-wider mb-2 block flex items-center gap-2">
                                                <ImageIcon size={12} aria-hidden="true" /> {t('word_sounds.word_image_label') || 'Word Image'}
                                            </label>
                                            {(() => {
                                                const safeFullImg = _safeMiscImageUrl(word.image);
                                                return (
                                                    <div className="flex items-start gap-4">
                                                        <div className="flex-shrink-0">
                                                            {safeFullImg ? (
                                                                <img loading="lazy"
                                                                    src={safeFullImg}
                                                                    alt={word.targetWord || word.word}
                                                                    className="w-24 h-24 rounded-xl object-cover border-2 border-indigo-200 shadow-md"
                                                                />
                                                            ) : (
                                                                <div className="w-24 h-24 rounded-xl border-2 border-dashed border-slate-300 flex items-center justify-center text-slate-600 bg-slate-50">
                                                                    <ImageIcon size={32} aria-hidden="true" />
                                                                </div>
                                                            )}
                                                        </div>
                                                        <div className="flex-1 space-y-2">
                                                            <button type="button"
                                                                onClick={() => {
                                                                    if (!_wsAiUsable('images', onGenerateImage)) {
                                                                        setReviewError({ index: idx, message: t('toasts.ai_available') || 'AI is not available right now.' });
                                                                        return;
                                                                    }
                                                                    setImageLoadErrors((prev) => { if (!prev[idx]) return prev; const n = { ...prev }; delete n[idx]; return n; });
                                                                    onGenerateImage && onGenerateImage(idx, word.targetWord || word.word);
                                                                }}
                                                                disabled={isGeneratingImage(idx) || !_wsImageAiReady}
                                                                className={`w-full min-h-11 flex items-center justify-center gap-2 px-3 py-2 rounded-lg font-bold text-sm transition-all motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed ${
                                                                    safeFullImg
                                                                        ? 'bg-indigo-100 text-indigo-800 hover:bg-indigo-200 border border-indigo-200'
                                                                        : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-md'
                                                                }`}
                                                            >
                                                                {isGeneratingImage(idx) ? (
                                                                    <><RefreshCw size={14} className="animate-spin motion-reduce:animate-none" aria-hidden="true"/> {t('word_sounds.generating_image') || 'Generating...'}</>
                                                                ) : safeFullImg ? (
                                                                    <><RefreshCw size={14} aria-hidden="true"/> {t('word_sounds.regenerate_image_button') || 'Regenerate Image'}</>
                                                                ) : (
                                                                    <><Sparkles size={14} aria-hidden="true"/> {t('word_sounds.generate_image_button') || 'Generate Image'}</>
                                                                )}
                                                            </button>
                                                            {safeFullImg && (
                                                                <div className="space-y-2">
                                                                    <button type="button"
                                                                        onClick={() => {
                                                                            if (!_wsAiUsable('images', onRefineImage)) {
                                                                                setReviewError({ index: idx, message: t('toasts.ai_available') || 'AI is not available right now.' });
                                                                                return;
                                                                            }
                                                                            setImageLoadErrors((prev) => { if (!prev[idx]) return prev; const n = { ...prev }; delete n[idx]; return n; });
                                                                            onRefineImage && onRefineImage(idx, "Remove all text, labels, letters, and words from the image. Keep the illustration clean.");
                                                                        }}
                                                                        disabled={isGeneratingImage(idx) || !_wsImageAiReady}
                                                                        className="w-full min-h-11 flex items-center justify-center gap-1 px-2 py-1.5 bg-red-50 text-red-800 hover:bg-red-100 border border-red-200 rounded-lg text-xs font-bold transition-all motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-700 disabled:opacity-50 disabled:cursor-not-allowed"
                                                                    >
                                                                        <Ban size={12} aria-hidden="true"/> {t('word_sounds.remove_text_from_image') || 'Remove Text from Image'}
                                                                    </button>
                                                                    <div className="flex gap-1">
                                                                        <input aria-label={t('common.e_g_make_it_cuter_add_a_banana') || 'Describe image edit'}
                                                                            type="text"
                                                                            maxLength={500}
                                                                            value={imageRefinementInputs[idx] || ''}
                                                                            onChange={(e) => setImageRefinementInputs(prev => ({...prev, [idx]: String(e.target.value || '').slice(0, 500)}))}
                                                                            placeholder={t('word_sounds.image_refine_placeholder') || 'e.g., make it cuter, add a banana'}
                                                                            className="flex-1 min-h-11 text-xs border border-yellow-300 rounded-lg px-2 py-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600 focus:ring-2 focus:ring-yellow-400"
                                                                            onKeyDown={(e) => {
                                                                                if (e.isComposing || e.nativeEvent?.isComposing || e.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey) return;
                                                                                const promptText = String(imageRefinementInputs[idx] || '').trim();
                                                                                if (e.key === 'Enter' && onRefineImage && promptText && !isGeneratingImage(idx)) {
                                                                                    if (!_wsAiUsable('images', onRefineImage)) {
                                                                                        setReviewError({ index: idx, message: t('toasts.ai_available') || 'AI is not available right now.' });
                                                                                        return;
                                                                                    }
                                                                                    setImageLoadErrors((prev) => { if (!prev[idx]) return prev; const n = { ...prev }; delete n[idx]; return n; });
                                                                                    onRefineImage(idx, promptText);
                                                                                    setImageRefinementInputs(prev => ({...prev, [idx]: ''}));
                                                                                }
                                                                            }}
                                                                        />
                                                                        <button type="button"
                                                                            aria-label={t('common.refresh') || 'Apply image edit'}
                                                                            onClick={() => {
                                                                                if (isGeneratingImage(idx)) return;
                                                                                const promptText = String(imageRefinementInputs[idx] || '').trim();
                                                                                if (!_wsAiUsable('images', onRefineImage)) {
                                                                                    setReviewError({ index: idx, message: t('toasts.ai_available') || 'AI is not available right now.' });
                                                                                    return;
                                                                                }
                                                                                if (onRefineImage && promptText) {
                                                                                    setImageLoadErrors((prev) => { if (!prev[idx]) return prev; const n = { ...prev }; delete n[idx]; return n; });
                                                                                    onRefineImage(idx, promptText);
                                                                                    setImageRefinementInputs(prev => ({...prev, [idx]: ''}));
                                                                                }
                                                                            }}
                                                                            disabled={!String(imageRefinementInputs[idx] || '').trim() || isGeneratingImage(idx) || !_wsImageAiReady}
                                                                            className="min-w-11 min-h-11 px-3 py-1.5 bg-yellow-400 text-yellow-900 rounded-lg hover:bg-yellow-500 disabled:opacity-50 disabled:cursor-not-allowed font-bold text-xs transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-800 flex items-center justify-center"
                                                                        >
                                                                            {isGeneratingImage(idx) ? <RefreshCw size={12} className="animate-spin motion-reduce:animate-none" aria-hidden="true"/> : <Send size={12} aria-hidden="true"/>}
                                                                        </button>
                                                                    </div>
                                                                    <span className="text-xs text-slate-700 italic">{t('word_sounds.nano_mode_hint') || '✨ Nano Mode: Type custom edits like "make it blue" or "add a hat"'}</span>
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                );
                                            })()}
                                        </div>
                                    </div>
                                )}
                            </div>
                        ))}
                        </>
                        );
                    })()}
                </div>
                <div data-ws-review-footer="true" className="p-3 sm:p-4 border-t bg-slate-50 flex flex-col-reverse sm:flex-row sm:justify-between sm:items-center gap-3 flex-shrink-0">
                    <button
                        ref={reviewBackRef}
                        type="button"
                        aria-label={t('word_sounds.back_to_setup') || 'Back to Setup'}
                        onClick={requestBackToSetup}
                        data-help-key="word_sounds_review_back" className="w-full sm:w-auto min-h-11 px-4 py-2 text-slate-700 hover:text-slate-900 font-medium flex items-center justify-center gap-2 hover:bg-slate-100 rounded-lg transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-700 focus-visible:ring-offset-1"
                    >
                        <ChevronLeft size={18} aria-hidden="true" />
                        {t('word_sounds.back_to_setup') || 'Back to Setup'}
                    </button>
                    <div className="w-full sm:w-auto flex gap-3">
                        <button type="button"
                            aria-label={t('word_sounds.start_activity') || 'Start Activity'}
                            onClick={onStartActivity}
                            data-help-key="word_sounds_review_start" className="w-full sm:w-auto min-h-11 px-6 py-3 bg-gradient-to-r from-green-700 to-emerald-700 text-white rounded-full font-bold shadow-lg hover:shadow-xl hover:scale-105 motion-reduce:hover:scale-100 transition-all motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2 flex items-center justify-center gap-2"
                        >
                            <Play size={18} aria-hidden="true" /> {t('word_sounds.start_activity') || 'Start Activity'}
                        </button>
                    </div>
                </div>
            </div>
            {showProbeEndConfirm && (
                <div role="presentation" data-probe-confirm-backdrop="true" className="fixed inset-0 z-[220] bg-black/70 flex items-center justify-center p-4 no-print print:hidden">
                    <div ref={probeConfirmRef} data-probe-confirm-dialog="true" role="alertdialog" aria-modal="true" aria-labelledby="probe-end-title" aria-describedby="probe-end-message" tabIndex={-1} onKeyDown={(event) => { event.stopPropagation(); trapReviewFocus(event, probeConfirmRef.current, () => setShowProbeEndConfirm(false)); }} className="w-full max-w-sm rounded-2xl border-2 border-amber-300 bg-white p-6 shadow-2xl">
                        <h3 id="probe-end-title" className="text-lg font-black text-slate-900">{t('word_sounds.end_probe_title') || 'End probe early?'}</h3>
                        <p id="probe-end-message" className="mt-2 text-sm text-slate-700">{t('word_sounds.end_probe_message') || 'Current probe progress will be lost.'}</p>
                        <div className="mt-5 flex justify-end gap-2">
                            <button ref={probeCancelRef} data-probe-confirm-cancel="true" type="button" onClick={() => setShowProbeEndConfirm(false)} className="min-h-11 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-bold text-slate-700 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-700">{t('word_sounds.continue_probe') || 'Continue probe'}</button>
                            <button data-probe-confirm-end="true" type="button" onClick={() => { setShowProbeEndConfirm(false); finishBackToSetup(); }} className="min-h-11 rounded-lg bg-amber-700 px-4 py-2 text-sm font-bold text-white hover:bg-amber-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-800">{t('word_sounds.end_probe') || 'End probe'}</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

function _ensureMiscComponentsA11yCss() {
    if (typeof document === 'undefined' || !document.head || typeof document.getElementById !== 'function' || typeof document.createElement !== 'function') return;
    if (document.getElementById('allo-misc-components-a11y-css')) return;
    const st = document.createElement('style');
    st.id = 'allo-misc-components-a11y-css';
    st.textContent = [
        '[data-ws-review-dialog="true"] button,[data-ws-review-dialog="true"] a,[data-ws-review-dialog="true"] input,[data-ws-review-dialog="true"] select,[data-ws-review-dialog="true"] textarea,[data-ws-review-dialog="true"] summary,[data-probe-confirm-dialog="true"] button{touch-action:manipulation;}',
        '[data-ws-review-dialog="true"] button:focus-visible,[data-ws-review-dialog="true"] a:focus-visible,[data-ws-review-dialog="true"] input:focus-visible,[data-ws-review-dialog="true"] select:focus-visible,[data-ws-review-dialog="true"] textarea:focus-visible,[data-ws-review-dialog="true"] summary:focus-visible,[data-probe-confirm-dialog="true"] button:focus-visible{outline:2px solid #4f46e5;outline-offset:2px;}',
        '@media (forced-colors: active){[data-ws-review-dialog="true"] button:focus-visible,[data-ws-review-dialog="true"] a:focus-visible,[data-ws-review-dialog="true"] input:focus-visible,[data-ws-review-dialog="true"] select:focus-visible,[data-ws-review-dialog="true"] textarea:focus-visible,[data-ws-review-dialog="true"] summary:focus-visible,[data-probe-confirm-dialog="true"] button:focus-visible{outline:2px solid Highlight;outline-offset:2px;}}',
        '@media (prefers-reduced-motion: reduce){[data-ws-review-dialog="true"],[data-ws-review-dialog="true"] *,[data-ws-review-dialog="true"] *::before,[data-ws-review-dialog="true"] *::after,[data-probe-confirm-dialog="true"],[data-probe-confirm-dialog="true"] *{animation-duration:0.01ms !important;animation-iteration-count:1 !important;transition-duration:0.01ms !important;scroll-behavior:auto !important;}}',
        '@media print{[data-ws-review-backdrop="true"],[data-ws-review-dialog="true"],[data-probe-confirm-backdrop="true"],[data-probe-confirm-dialog="true"]{display:none !important;}}',
        /* Generic Reading Themes (warm, sepia, blue, green, rose, dyslexia, dim) */
        ':where([data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"])) :where([data-ws-review-dialog="true"], [data-probe-confirm-dialog="true"]) { background-color: var(--allo-rt-bg, #fff1e6) !important; color: var(--allo-rt-fg, #432714) !important; border: 1px solid var(--allo-rt-border, #a85b2f) !important; }',
        ':where([data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"])) [data-ws-review-dialog="true"] [data-ws-review-header="true"] { background-image: none !important; background-color: var(--allo-rt-surface-muted, #f6dcc9) !important; color: var(--allo-rt-fg, #432714) !important; border-bottom-color: var(--allo-rt-border, #a85b2f) !important; }',
        ':where([data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"])) [data-ws-review-dialog="true"] [data-ws-review-header="true"] :where(h2, p, span, button):not(#word-sounds-counting-guide):not(#word-sounds-counting-guide *) { color: var(--allo-rt-fg, #432714) !important; }',
        ':where([data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"])) [data-ws-review-dialog="true"] [data-ws-review-readiness-bar="true"] { background-color: var(--allo-rt-surface-raised, #fffaf5) !important; border-color: var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-fg, #432714) !important; }',
        ':where([data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"])) [data-ws-review-dialog="true"] #word-sounds-counting-guide { background-color: var(--allo-rt-surface-raised, #fffaf5) !important; border: 1px solid var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-fg, #432714) !important; }',
        ':where([data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"])) [data-ws-review-dialog="true"] #word-sounds-counting-guide p { color: var(--allo-rt-fg, #432714) !important; }',
        ':where([data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"])) [data-ws-review-dialog="true"] :where([data-ws-review-gaps="true"], [data-ws-review-undo="true"], [data-ws-review-filter-bar="true"], [data-ws-review-footer="true"]) { background-color: var(--allo-rt-surface-muted, #f6dcc9) !important; border-color: var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-fg, #432714) !important; }',
        ':where([data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"])) [data-ws-review-dialog="true"] [data-ws-review-card] { background-color: var(--allo-rt-surface-raised, #fffaf5) !important; border-color: var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-fg, #432714) !important; }',
        ':where([data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"])) [data-ws-review-dialog="true"] [data-ws-review-card="expanded"] { background-color: var(--allo-rt-surface, #fff3e8) !important; }',
        ':where([data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"])) [data-ws-review-dialog="true"] :where(input, select, textarea) { background-color: var(--allo-rt-control, #fffaf5) !important; color: var(--allo-rt-fg, #432714) !important; border-color: var(--allo-rt-border, #a85b2f) !important; }',
        ':where([data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"])) [data-ws-review-dialog="true"] :where(input, textarea)::placeholder { color: var(--allo-rt-muted, #6f4d3a) !important; opacity: 1 !important; }',
        ':where([data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"])) [data-ws-review-dialog="true"] [data-ws-audio-state] { background-color: var(--allo-rt-surface-raised, #fffaf5) !important; border-color: var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-fg, #432714) !important; }',
        ':where([data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"])) [data-ws-review-dialog="true"] :where([data-ws-review-filter-clear="true"], [data-help-key="word_sounds_review_back"]) { background-color: var(--allo-rt-control, #fffaf5) !important; border-color: var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-fg, #432714) !important; }',
        ':where([data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"])) [data-ws-review-dialog="true"] [data-help-key="word_sounds_review_start"] { background-image: none !important; background-color: var(--allo-rt-ok, #126836) !important; border: 2px solid var(--allo-rt-ok, #126836) !important; color: #ffffff !important; }',
        ':where([data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"])) [data-ws-review-dialog="true"] [data-ws-review-gaps="true"] button:not([data-ws-review-fix-all="true"]) { background-color: var(--allo-rt-control, #fffaf5) !important; border-color: var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-fg, #432714) !important; }',
        ':where([data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"])) [data-ws-review-dialog="true"] [data-ws-review-gaps="true"] [data-ws-review-fix-all="true"]:not(:disabled) { background-color: var(--allo-rt-link, #1e4ed2) !important; border-color: var(--allo-rt-link, #1e4ed2) !important; color: #ffffff !important; }',
        ':where([data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"])) [data-probe-confirm-dialog="true"] :where(h3, p) { color: var(--allo-rt-fg, #432714) !important; }',
        ':where([data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"])) [data-probe-confirm-dialog="true"] [data-probe-confirm-cancel="true"] { background-color: var(--allo-rt-control, #fffaf5) !important; border-color: var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-fg, #432714) !important; }',
        ':where([data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"])) [data-probe-confirm-dialog="true"] [data-probe-confirm-end="true"] { background-color: var(--allo-rt-err, #b21f24) !important; border: 2px solid var(--allo-rt-err, #b21f24) !important; color: #ffffff !important; }',
        ':where([data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"])) :where([data-ws-review-dialog="true"], [data-probe-confirm-dialog="true"]) :focus-visible { outline-color: var(--allo-rt-focus, #1d4ed8) !important; }',
        /* Dark Mode & Dark Reading Theme */
        ':is(.theme-dark, html.dark, [data-reading-theme="dark"]) :is([data-ws-review-dialog="true"], [data-probe-confirm-dialog="true"]) { color-scheme: dark; background-color: #0f172a !important; color: #f1f5f9 !important; border: 1px solid #334155 !important; }',
        ':is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-ws-review-dialog="true"] [data-ws-review-header="true"] { background-image: none !important; background-color: #1e1b4b !important; border-bottom-color: #475569 !important; color: #f8fafc !important; }',
        ':is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-ws-review-dialog="true"] [data-ws-review-header="true"] :is(h2, p, span) { color: #f8fafc !important; }',
        ':is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-ws-review-dialog="true"] [data-ws-review-readiness-bar="true"] { background-color: #312e81 !important; border-color: #818cf8 !important; color: #f8fafc !important; }',
        ':is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-ws-review-dialog="true"] #word-sounds-counting-guide { background-color: #0f172a !important; border: 1px solid #64748b !important; color: #f8fafc !important; }',
        ':is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-ws-review-dialog="true"] #word-sounds-review-error { background-color: #450a0a !important; border-color: #f87171 !important; color: #fecaca !important; }',
        ':is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-ws-review-dialog="true"] :is([data-ws-review-gaps="true"], [data-ws-review-undo="true"]) { background-color: #2c1f0a !important; border-color: #d97706 !important; color: #fde68a !important; }',
        ':is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-ws-review-dialog="true"] [data-ws-review-gaps="true"] button { background-color: #1e293b !important; border-color: #f59e0b !important; color: #fde68a !important; }',
        ':is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-ws-review-dialog="true"] [data-ws-review-gaps="true"] [data-ws-review-fix-all="true"]:not(:disabled) { background-color: #92400e !important; border-color: #fbbf24 !important; color: #ffffff !important; }',
        ':is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-ws-review-dialog="true"] [data-ws-review-undo="true"] button { color: #fde68a !important; }',
        ':is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-ws-review-dialog="true"] p[role="note"] { background-color: #2c1f0a !important; border-color: #d97706 !important; color: #fde68a !important; }',
        ':is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-ws-review-dialog="true"] :is([data-ws-review-filter-bar="true"], [data-ws-review-footer="true"]) { background-color: #162033 !important; border-color: #334155 !important; color: #f1f5f9 !important; }',
        ':is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-ws-review-dialog="true"] [data-ws-review-card="collapsed"] { background-color: #1e293b !important; border-color: #334155 !important; color: #f1f5f9 !important; }',
        ':is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-ws-review-dialog="true"] [data-ws-review-card="expanded"] { background-color: #172033 !important; border-color: #a855f7 !important; color: #f1f5f9 !important; }',
        ':is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-ws-review-dialog="true"] :is(.bg-white, .bg-slate-50, .bg-slate-100, .bg-violet-50, .bg-pink-50, .bg-indigo-50, .bg-orange-50, .bg-amber-50, .bg-emerald-50, .bg-red-50):not([data-ws-audio-state]):not([data-ws-review-gaps="true"]):not([data-ws-review-undo="true"]):not(button) { background-color: #1e293b !important; border-color: #475569 !important; color: #f1f5f9 !important; }',
        ':is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-ws-review-dialog="true"] :is(.text-slate-900, .text-slate-800) { color: #f8fafc !important; }',
        ':is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-ws-review-dialog="true"] :is(.text-slate-700, .text-slate-600, .text-slate-500) { color: #cbd5e1 !important; }',
        ':is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-ws-review-dialog="true"] :is(.text-violet-900, .text-violet-800, .text-violet-700) { color: #ddd6fe !important; }',
        ':is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-ws-review-dialog="true"] :is(.text-indigo-900, .text-indigo-800, .text-indigo-700) { color: #c7d2fe !important; }',
        ':is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-ws-review-dialog="true"] :is(.text-orange-800, .text-orange-700) { color: #fdba74 !important; }',
        ':is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-ws-review-dialog="true"] :is(.text-amber-950, .text-amber-900, .text-amber-800, .text-amber-700) { color: #fde68a !important; }',
        ':is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-ws-review-dialog="true"] :is(.text-pink-900, .text-pink-800, .text-pink-700) { color: #fbcfe8 !important; }',
        ':is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-ws-review-dialog="true"] :is(.text-emerald-900, .text-emerald-800, .text-emerald-700) { color: #6ee7b7 !important; }',
        ':is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-ws-review-dialog="true"] :is(.text-red-900, .text-red-800, .text-red-700) { color: #fecaca !important; }',
        ':is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-ws-review-dialog="true"] [data-ws-audio-state="ready"] { background-color: #064e3b !important; border-color: #34d399 !important; color: #d1fae5 !important; }',
        ':is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-ws-review-dialog="true"] [data-ws-audio-state="device"] { background-color: #451a03 !important; border-color: #f59e0b !important; color: #fde68a !important; }',
        ':is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-ws-review-dialog="true"] [data-ws-audio-state="failed"] { background-color: #450a0a !important; border-color: #f87171 !important; color: #fecaca !important; }',
        ':is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-ws-review-dialog="true"] [data-ws-audio-state="none"] { background-color: #0f172a !important; border-color: #64748b !important; color: #e2e8f0 !important; }',
        ':is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-ws-review-dialog="true"] button { background-color: #1e293b !important; color: #f8fafc !important; }',
        ':is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-ws-review-dialog="true"] [data-ws-review-header="true"] button { background-color: #312e81 !important; border: 1px solid #a5b4fc !important; color: #f8fafc !important; }',
        ':is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-ws-review-dialog="true"] [data-ws-review-header="true"] button.text-red-700 { background-color: #450a0a !important; border: 1px solid #f87171 !important; color: #fecaca !important; }',
        ':is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-ws-review-dialog="true"] [data-help-key="word_sounds_review_image_gen"] { background-color: #0f172a !important; border-color: #818cf8 !important; color: #c7d2fe !important; }',
        ':is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-ws-review-dialog="true"] button:is(.bg-white, .bg-slate-50, .bg-slate-100, .bg-indigo-50, .bg-violet-50) { background-color: #0f172a !important; border-color: #64748b !important; color: #f8fafc !important; }',
        ':is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-ws-review-dialog="true"] button:is(.bg-pink-100, .bg-pink-200) { background-color: #500724 !important; border: 1px solid #f472b6 !important; color: #fbcfe8 !important; }',
        ':is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-ws-review-dialog="true"] button.bg-violet-100 { background-color: #3b0764 !important; border: 1px solid #c084fc !important; color: #f3e8ff !important; }',
        ':is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-ws-review-dialog="true"] button:is(.bg-orange-50, .bg-orange-200) { background-color: #431407 !important; border-color: #fb923c !important; color: #fed7aa !important; }',
        ':is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-ws-review-dialog="true"] button:is(.bg-red-50, .bg-red-100) { background-color: #450a0a !important; border-color: #f87171 !important; color: #fecaca !important; }',
        ':is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-ws-review-dialog="true"] button.text-slate-400 { color: #94a3b8 !important; }',
        ':is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-ws-review-dialog="true"] :is(input, select, textarea) { background-color: #0b1220 !important; color: #f8fafc !important; border-color: #64748b !important; }',
        ':is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-ws-review-dialog="true"] :is(input, textarea)::placeholder { color: #94a3b8 !important; opacity: 1 !important; }',
        ':is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-ws-review-dialog="true"] [data-help-key="word_sounds_review_back"] { background-color: #1e293b !important; border: 1px solid #64748b !important; color: #f8fafc !important; }',
        ':is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-ws-review-dialog="true"] [data-help-key="word_sounds_review_start"] { background-image: none !important; background-color: #047857 !important; border: 1px solid #34d399 !important; color: #ffffff !important; }',
        ':is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-probe-confirm-dialog="true"] { border-color: #f59e0b !important; }',
        ':is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-probe-confirm-dialog="true"] h3 { color: #f8fafc !important; }',
        ':is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-probe-confirm-dialog="true"] p { color: #cbd5e1 !important; }',
        ':is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-probe-confirm-dialog="true"] [data-probe-confirm-cancel="true"] { background-color: #1e293b !important; border-color: #64748b !important; color: #f8fafc !important; }',
        ':is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-probe-confirm-dialog="true"] [data-probe-confirm-end="true"] { background-color: #92400e !important; border: 1px solid #fbbf24 !important; color: #ffffff !important; }',
        ':is(.theme-dark, html.dark, [data-reading-theme="dark"]) :is([data-ws-review-dialog="true"], [data-probe-confirm-dialog="true"]) :focus-visible { outline-color: #fbbf24 !important; }',
        /* High Contrast Mode & High Contrast Reading Theme */
        ':is(.theme-contrast, [data-reading-theme="highContrast"]) :is([data-ws-review-dialog="true"], [data-probe-confirm-dialog="true"]) { color-scheme: dark; background-color: #000000 !important; color: #ffff00 !important; border: 2px solid #ffff00 !important; }',
        ':is(.theme-contrast, [data-reading-theme="highContrast"]) [data-ws-review-dialog="true"] :where([data-ws-review-header="true"], [data-ws-review-gaps="true"], [data-ws-review-undo="true"], [data-ws-review-filter-bar="true"], [data-ws-review-footer="true"], [data-ws-review-card], [data-ws-review-readiness-bar="true"], p[role="note"], .bg-white, .bg-slate-50, .bg-slate-100, .bg-violet-50, .bg-pink-50, .bg-indigo-50, .bg-orange-50, .bg-amber-50, .bg-emerald-50, .bg-red-50) { background-image: none !important; background-color: #000000 !important; border-color: #ffff00 !important; color: #ffff00 !important; }',
        ':is(.theme-contrast, [data-reading-theme="highContrast"]) [data-ws-review-dialog="true"] :is(#word-sounds-counting-guide, #word-sounds-review-error) { background-color: #000000 !important; border: 2px solid #ffff00 !important; color: #ffff00 !important; }',
        ':is(.theme-contrast, [data-reading-theme="highContrast"]) [data-ws-review-dialog="true"] [data-ws-review-card="expanded"] { border: 2px solid #00ffff !important; }',
        ':is(.theme-contrast, [data-reading-theme="highContrast"]) :is([data-ws-review-dialog="true"], [data-probe-confirm-dialog="true"]) :is(h2, h3, p, span, label, li, strong) { color: #ffff00 !important; }',
        ':is(.theme-contrast, [data-reading-theme="highContrast"]) [data-ws-review-dialog="true"] [data-ws-audio-state] { background-color: #000000 !important; border: 2px solid #ffff00 !important; color: #ffff00 !important; }',
        ':is(.theme-contrast, [data-reading-theme="highContrast"]) [data-ws-review-dialog="true"] [data-ws-audio-state="ready"], :is(.theme-contrast, [data-reading-theme="highContrast"]) [data-ws-review-dialog="true"] [data-ws-audio-state="ready"] span { border-color: #00ff00 !important; color: #00ff00 !important; }',
        ':is(.theme-contrast, [data-reading-theme="highContrast"]) [data-ws-review-dialog="true"] [data-ws-audio-state="failed"], :is(.theme-contrast, [data-reading-theme="highContrast"]) [data-ws-review-dialog="true"] [data-ws-audio-state="failed"] span { border-color: #ff6666 !important; color: #ff6666 !important; }',
        ':is(.theme-contrast, [data-reading-theme="highContrast"]) :is([data-ws-review-dialog="true"], [data-probe-confirm-dialog="true"]) button { background-image: none !important; background-color: #000000 !important; border: 2px solid #ffff00 !important; color: #ffff00 !important; }',
        ':is(.theme-contrast, [data-reading-theme="highContrast"]) :is([data-ws-review-dialog="true"], [data-probe-confirm-dialog="true"]) button:hover:not(:disabled) { background-color: #ffff00 !important; color: #000000 !important; }',
        ':is(.theme-contrast, [data-reading-theme="highContrast"]) :is([data-ws-review-dialog="true"], [data-probe-confirm-dialog="true"]) button:hover:not(:disabled) span { color: #000000 !important; }',
        ':is(.theme-contrast, [data-reading-theme="highContrast"]) :is([data-ws-review-dialog="true"] [data-help-key="word_sounds_review_start"], [data-ws-review-dialog="true"] [data-ws-review-fix-all="true"]:not(:disabled), [data-probe-confirm-dialog="true"] [data-probe-confirm-end="true"]) { background-image: none !important; background-color: #ffff00 !important; border: 2px solid #ffff00 !important; color: #000000 !important; }',
        ':is(.theme-contrast, [data-reading-theme="highContrast"]) :is([data-ws-review-dialog="true"] [data-help-key="word_sounds_review_start"], [data-ws-review-dialog="true"] [data-ws-review-fix-all="true"]:not(:disabled), [data-probe-confirm-dialog="true"] [data-probe-confirm-end="true"]) span { color: #000000 !important; }',
        ':is(.theme-contrast, [data-reading-theme="highContrast"]) [data-ws-review-dialog="true"] :is(input, select, textarea) { background-color: #000000 !important; color: #ffff00 !important; border: 2px solid #ffff00 !important; }',
        ':is(.theme-contrast, [data-reading-theme="highContrast"]) [data-ws-review-dialog="true"] :is(input, textarea)::placeholder { color: #cbd5e1 !important; opacity: 1 !important; }',
        ':is(.theme-contrast, [data-reading-theme="highContrast"]) :is([data-ws-review-dialog="true"], [data-probe-confirm-dialog="true"]) :focus-visible { outline: 3px solid #00ffff !important; outline-offset: 2px !important; }',
        '[data-mc-end-neg="2"]{inset-inline-end:-0.5rem;}',
        '@media (min-width:640px){[data-mc-sm-ms="2"]{margin-inline-start:0.5rem;}[data-mc-sm-start="0"]{inset-inline-start:0;inset-inline-end:auto;}}',
        ':is(.theme-dark, html.dark, [data-reading-theme="dark"]) :is([data-ws-review-dialog="true"], [data-probe-confirm-dialog="true"]) button:is(:disabled,[aria-disabled="true"]) { background-color: #0f172a !important; color: #cbd5e1 !important; border: 2px dashed #64748b !important; opacity: 1 !important; cursor: not-allowed !important; }',
        ':is(.theme-dark, html.dark, [data-reading-theme="dark"]) :is([data-ws-review-dialog="true"], [data-probe-confirm-dialog="true"]) button:is(:disabled,[aria-disabled="true"]) * { color: #cbd5e1 !important; }',
        ':is(.theme-contrast, [data-reading-theme="highContrast"]) :is([data-ws-review-dialog="true"], [data-probe-confirm-dialog="true"]) button:is(:disabled,[aria-disabled="true"]), :is(.theme-contrast, [data-reading-theme="highContrast"]) :is([data-ws-review-dialog="true"], [data-probe-confirm-dialog="true"]) button:is(:disabled,[aria-disabled="true"]):hover { background-color: #000000 !important; background-image: none !important; color: #e2e8f0 !important; border: 2px dashed #94a3b8 !important; opacity: 1 !important; cursor: not-allowed !important; }',
        ':is(.theme-contrast, [data-reading-theme="highContrast"]) :is([data-ws-review-dialog="true"], [data-probe-confirm-dialog="true"]) button:is(:disabled,[aria-disabled="true"]) *, :is(.theme-contrast, [data-reading-theme="highContrast"]) :is([data-ws-review-dialog="true"], [data-probe-confirm-dialog="true"]) button:is(:disabled,[aria-disabled="true"]):hover * { color: #e2e8f0 !important; }',
    ].join('\n');
    document.head.appendChild(st);
}
try { _ensureMiscComponentsA11yCss(); } catch (_) {}

// ─── DictationButton (UDL Action & Expression — Speech-to-Text) ───────────────
// Lightweight, browser-guarded speech-to-text button that appends dictated
// phrases into learner writing surfaces. Automatically honors AlloFlow's
// local/offline SpeechRecognition shims when present, and returns null when
// speech recognition is unavailable in the runtime.
const DictationButton = ({ onTranscript, language, disabled = false, label, stopLabel, className = '', t }) => {
    const [listening, setListening] = React.useState(false);
    const [statusNote, setStatusNote] = React.useState('');
    const recognitionRef = React.useRef(null);
    const mountedRef = React.useRef(true);
    const onTranscriptRef = React.useRef(onTranscript);
    onTranscriptRef.current = onTranscript;

    const getRecognitionCtor = () => {
        if (typeof window === 'undefined') return null;
        return window.SpeechRecognition || window.webkitSpeechRecognition || null;
    };

    React.useEffect(() => {
        mountedRef.current = true;
        if (disabled) { setListening(false); setStatusNote(''); }
        return () => {
            mountedRef.current = false;
            const rec = recognitionRef.current;
            recognitionRef.current = null;
            if (rec) {
                try { rec.onresult = null; rec.onerror = null; rec.onend = null; } catch (_) {}
                try {
                    if (typeof rec.abort === 'function') rec.abort();
                    else if (typeof rec.stop === 'function') rec.stop();
                } catch (_) {}
            }
        };
    }, [disabled]);

    const Ctor = getRecognitionCtor();
    if (!Ctor) return null;

    const tr = (key, fallback) => {
        const val = typeof t === 'function' ? t(key) : '';
        return typeof val === 'string' && val.trim() && val !== key ? val : fallback;
    };
    const startText = label || tr('common.dictate', 'Dictate');
    const stopText = stopLabel || tr('common.stop_dictating', 'Stop dictating');

    const resolveLang = () => {
        if (language && typeof language === 'string') {
            try {
                if (window.AlloFlowLang && typeof window.AlloFlowLang.bcp47Full === 'function') {
                    const code = window.AlloFlowLang.bcp47Full(language);
                    if (code) return code;
                }
                if (typeof window.languageToTTSCode === 'function') {
                    const code = window.languageToTTSCode(language);
                    if (code) return code;
                }
            } catch (_) {}
            if (/^[a-z]{2,3}(?:-[A-Za-z0-9]+)*$/.test(language.trim())) return language.trim();
        }
        return (typeof document !== 'undefined' && document.documentElement && document.documentElement.lang) || 'en-US';
    };

    const toggle = () => {
        if (disabled) return;
        if (listening) {
            // stop() can deliver the final words before onend. A new session supersedes them.
            try { recognitionRef.current?.stop(); } catch (_) { recognitionRef.current = null; }
            setListening(false);
            return;
        }
        try {
            const rec = new Ctor();
            rec.continuous = false;
            rec.interimResults = false;
            rec.lang = resolveLang();
            rec.onresult = (event) => {
                if (!mountedRef.current || recognitionRef.current !== rec) return;
                const results = event && event.results;
                if (!results) return;
                const chunks = [];
                for (let i = (event.resultIndex || 0); i < results.length; i++) {
                    const alt = results[i] && results[i][0];
                    if (alt && typeof alt.transcript === 'string' && alt.transcript.trim()) {
                        chunks.push(alt.transcript.trim());
                    }
                }
                const spoken = chunks.join(' ').trim();
                if (spoken && typeof onTranscriptRef.current === 'function') {
                    const result = onTranscriptRef.current(spoken);
                    setStatusNote(result === 'character-limit'
                        ? tr('common.dictation_too_long', 'That exceeds the character limit. Try a shorter phrase.')
                        : tr('common.dictation_added', 'Added spoken text.'));
                }
            };
            rec.onerror = (event) => {
                if (!mountedRef.current || recognitionRef.current !== rec) return;
                const code = event && event.error;
                setListening(false);
                recognitionRef.current = null;
                if (event && event.alloMicLeftOff) {
                    setStatusNote(event.message);
                } else if (code === 'not-allowed' || code === 'service-not-allowed') {
                    setStatusNote(tr('common.dictation_mic_blocked', 'Microphone permission is blocked.'));
                } else if (code !== 'aborted' && code !== 'no-speech') {
                    setStatusNote(tr('common.dictation_error', 'Could not hear speech. Please try again.'));
                }
            };
            rec.onend = () => {
                if (!mountedRef.current || recognitionRef.current !== rec) return;
                setListening(false);
                recognitionRef.current = null;
            };
            recognitionRef.current = rec;
            setStatusNote('');
            setListening(true);
            rec.start();
        } catch (_) {
            setListening(false);
            recognitionRef.current = null;
            setStatusNote(tr('common.dictation_unavailable', 'Voice dictation is unavailable right now.'));
        }
    };

    return (
        <span className="inline-flex items-center gap-2 no-print">
            <button
                type="button"
                data-allo-dictation-btn="true"
                disabled={disabled}
                aria-pressed={listening}
                aria-label={listening ? stopText : startText}
                onClick={toggle}
                className={className || (
                    'min-h-11 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-bold transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 disabled:opacity-50 disabled:cursor-not-allowed ' +
                    (listening ? 'bg-rose-600 text-white border-rose-700 hover:bg-rose-700' : 'bg-white text-indigo-800 border-indigo-300 hover:bg-indigo-50')
                )}
            >
                <span aria-hidden="true">{listening ? '⏹️' : '🎙️'}</span>
                <span>{listening ? stopText : startText}</span>
            </button>
            {statusNote && <span role="status" aria-live="polite" className="text-xs text-slate-700">{statusNote}</span>}
        </span>
    );
};

// ─── Registration ───────────────────────────────────────────────────────────
window.AlloModules = window.AlloModules || {};
window.AlloModules.AnimatedNumber = AnimatedNumber;
window.AlloModules.ClozeInput = ClozeInput;
window.AlloModules.WordSoundsReviewPanel = WordSoundsReviewPanel;
window.AlloModules.DictationButton = DictationButton;
// Preserve existing consumption path for word_sounds_module.js.
window.WordSoundsReviewPanel = WordSoundsReviewPanel;
window.AlloDictationButton = DictationButton;
console.log('[MiscComponentsModule] 4 components registered.');

function installReadingRulerInput(setRulerY, setRulerSuspended) {
  let disposed = false;
  let positionFrame = null;
  let focusFrame = null;
  let pendingY = null;
  let suspendedRegion = null;
  const viewportHeight = () => {
    const height = Number(window.innerHeight);
    return Number.isFinite(height) && height > 0 ? height : 600;
  };
  const clampY = value => {
    const height = viewportHeight();
    const half = Math.min(50, height / 2);
    return Math.min(height - half, Math.max(half, Number.isFinite(value) ? value : height / 2));
  };
  const requestFrame = typeof window.requestAnimationFrame === 'function'
    ? callback => window.requestAnimationFrame(callback) : callback => window.setTimeout(callback, 16);
  const cancelFrame = typeof window.cancelAnimationFrame === 'function'
    ? frame => window.cancelAnimationFrame(frame) : frame => window.clearTimeout(frame);
  const exemptSelector = 'header, [role="banner"], [role="toolbar"], [data-immersive-toolbar], [data-allo-reading-settings], [role="dialog"]:not([data-allow-reading-ruler="true"]), [role="alertdialog"], #tour-header-settings, #tour-header-utils';
  const isOpenRegion = region => region && region.isConnected
    && !region.closest('[hidden], [aria-hidden="true"], dialog:not([open])');
  const findExemptRegion = target => {
    const region = target && typeof target.closest === 'function' ? target.closest(exemptSelector) : null;
    return isOpenRegion(region) ? region : null;
  };
  const queuePosition = value => {
    if (!Number.isFinite(value) || disposed) return;
    pendingY = value;
    if (positionFrame !== null) return;
    positionFrame = requestFrame(() => {
      positionFrame = null;
      if (disposed) return;
      const next = pendingY;
      pendingY = null;
      setRulerY(clampY(next));
    });
  };
  const syncTarget = (target, clientY) => {
    if (disposed) return;
    // A focused modal remains fully visible even when the pointer is over its backdrop.
    const activeModal = document.activeElement && typeof document.activeElement.closest === 'function'
      ? document.activeElement.closest('[role="dialog"]:not([data-allow-reading-ruler="true"]), [role="alertdialog"], [data-allo-reading-settings]') : null;
    suspendedRegion = findExemptRegion(target) || (isOpenRegion(activeModal) ? activeModal : null);
    setRulerSuspended(!!suspendedRegion);
    if (suspendedRegion) {
      if (positionFrame !== null) { cancelFrame(positionFrame); positionFrame = null; pendingY = null; }
      if (pauseObserver && document.body) pauseObserver.observe(document.body, {
        childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'aria-hidden', 'role', 'open']
      });
      return;
    }
    if (pauseObserver) pauseObserver.disconnect();
    if (Number.isFinite(clientY)) { queuePosition(clientY); return; }
    // Page containers do not represent a focused reading line.
    if (target && target !== document.body && target !== document.documentElement
        && typeof target.getBoundingClientRect === 'function') {
      const rect = target.getBoundingClientRect();
      if (Number.isFinite(rect.top) && Number.isFinite(rect.height) && rect.height > 0) queuePosition(rect.top + rect.height / 2);
    }
  };
  const syncFocusedElement = () => {
    if (focusFrame !== null || disposed) return;
    focusFrame = requestFrame(() => {
      focusFrame = null;
      if (!disposed) syncTarget(document.activeElement);
    });
  };
  // Observe only while paused. Removing/closing a focused panel can move focus to
  // body without a focusin event; resume then instead of waiting for a mouse move.
  const pauseObserver = typeof window.MutationObserver === 'function' ? new window.MutationObserver(() => {
    if (suspendedRegion && (!suspendedRegion.isConnected || !suspendedRegion.matches(exemptSelector)
        || suspendedRegion.closest('[hidden], [aria-hidden="true"], dialog:not([open])'))) syncFocusedElement();
  }) : null;
  const handlePointer = event => {
    if (event.isPrimary === false) return;
    syncTarget(event.target, event.clientY);
  };
  const handleTouch = event => {
    if (event.touches && event.touches.length === 1) syncTarget(event.target, event.touches[0].clientY);
  };
  const handleFocus = event => syncTarget(event.target);
  const handleKeyDown = event => {
    if (!event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;
    const tag = event.target && event.target.tagName ? String(event.target.tagName).toUpperCase() : '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (event.target && event.target.isContentEditable)) return;
    if (findExemptRegion(event.target)) return;
    event.preventDefault();
    const s = readingSettingsRef.current || {};
    const step = Math.max(18, Math.round((Number(s.baseFontSize) || 16) * (Number(s.lineHeight) || 1.6)));
    const dir = event.key === 'ArrowDown' ? 1 : -1;
    setRulerSuspended(false);
    setRulerY(current => clampY((Number.isFinite(current) ? current : viewportHeight() / 2) + step * dir));
  };
  const handleResize = () => setRulerY(current => clampY(current));
  const pointerSupported = typeof window.PointerEvent === 'function';
  const moveEvent = pointerSupported ? 'pointermove' : 'mousemove';
  const downEvent = pointerSupported ? 'pointerdown' : 'mousedown';
  const passive = { passive: true };
  setRulerY(current => clampY(current));
  syncTarget(document.activeElement);
  window.addEventListener(moveEvent, handlePointer, passive);
  window.addEventListener(downEvent, handlePointer, passive);
  window.addEventListener('touchstart', handleTouch, passive);
  window.addEventListener('touchmove', handleTouch, passive);
  window.addEventListener('focusin', handleFocus);
  window.addEventListener('focusout', syncFocusedElement);
  window.addEventListener('keydown', handleKeyDown);
  window.addEventListener('resize', handleResize);
  return () => {
    disposed = true;
    window.removeEventListener(moveEvent, handlePointer);
    window.removeEventListener(downEvent, handlePointer);
    window.removeEventListener('touchstart', handleTouch);
    window.removeEventListener('touchmove', handleTouch);
    window.removeEventListener('focusin', handleFocus);
    window.removeEventListener('focusout', syncFocusedElement);
    window.removeEventListener('keydown', handleKeyDown);
    window.removeEventListener('resize', handleResize);
    if (positionFrame !== null) cancelFrame(positionFrame);
    if (focusFrame !== null) cancelFrame(focusFrame);
    if (pauseObserver) pauseObserver.disconnect();
  };
}
