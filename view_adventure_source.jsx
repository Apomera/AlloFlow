
function adventureSettingsText(t, key, fallback) {
  const value = t('adventure.learning_settings.' + key);
  return value && value !== 'adventure.learning_settings.' + key ? value : fallback;
}

// Solo turns need text AI; a live class adventure does not (the teacher's device generates).
function _aiUsable(kind, fn) {
  if (typeof fn !== 'function' || fn._alloQrBlocked === true) return false;
  if (typeof window !== 'undefined') {
    try {
      const qrMode = window.__alloQrStudentMode;
      const qrBlocked = qrMode === true || (qrMode && typeof qrMode === 'object' && (qrMode.active === true || qrMode.aiEnabled === false || qrMode.allowAi === false || qrMode.aiDisabled === true || qrMode.aiPolicy === 'off'));
      if (window.__alloOfflineOnly === true || window.__alloStudentAiDisabled === true || window.__alloAiSecretsLocked === true || window._alloQrBlocked === true || qrBlocked) return false;
      const mp = window.ALLOFLOW_MANAGED_AI_POLICY;
      if (mp && typeof mp === 'object') {
        if (mp.enabled === false || mp.disabled === true || mp.allowAi === false || mp.aiEnabled === false || mp.aiDisabled === true || mp.mode === 'disabled' || mp.mode === 'off' || mp.aiPolicy === 'off') return false;
        if (Array.isArray(mp.connections) && mp.connections.length === 0) return false;
        if ((kind === 'images' || kind === 'image') && mp.allowImages === false) return false;
      }
      const sp = window.StudentPolicy || (window.AlloModules && window.AlloModules.StudentPolicy);
      if (sp && typeof sp === 'object') {
        if (sp.allowAi === false || sp.aiEnabled === false || sp.aiDisabled === true) return false;
        if (typeof sp.isAiAllowed === 'function' && sp.isAiAllowed(kind || 'text') === false) return false;
      }
      if (typeof window.__alloAiUsable === 'function') return Boolean(window.__alloAiUsable(kind, fn));
    } catch (_) {
      return false;
    }
  }
  return true;
}


function adventureVisualTokens(theme = 'light', immersive = false) {
  const contrast = theme === 'contrast';
  const dark = contrast || immersive || theme === 'dark';
  return {
    '--av-ink': dark ? '#f8fafc' : '#0f172a',
    '--av-muted': dark ? '#cbd5e1' : '#475569',
    '--av-surface': contrast ? '#000000' : dark ? '#0f172a' : '#ffffff',
    '--av-wash': contrast ? '#000000' : dark ? '#19263b' : '#f4f7fb',
    '--av-control': contrast ? '#ffffff' : '#64748b',
    '--av-line': contrast ? '#ffffff' : dark ? '#64748b' : '#cbd5e1',
    '--av-accent': contrast ? '#fde047' : dark ? '#67e8f9' : '#115e59',
    '--av-shadow': contrast ? 'none' : dark ? '0 16px 36px #02061740' : '0 12px 32px #1e3a5f12',
    '--av-focus': contrast ? '#fde047' : dark ? '#67e8f9' : '#4338ca'
  };
}


function adventureDecisionCount(state) {
  // The opening scene is turn one, before the learner has completed a decision.
  const recorded = state.stats && state.stats.decisions;
  const legacyTurn = Number(state.turnCount);
  return Math.max(0, Math.floor(typeof recorded === 'number' && Number.isFinite(recorded)
    ? recorded : (Number.isFinite(legacyTurn) ? legacyTurn : 1) - 1));
}

function AdventureDecisionProgress({ state, t, theme, immersive = false }) {
  const completed = adventureDecisionCount(state);
  const bounded = value => Math.max(3, Math.min(50, Math.round(Number(value) || 20)));
  const limit = Object.prototype.hasOwnProperty.call(state, 'episodeTurnLimit')
    ? (state.episodeTurnLimit == null ? null : bounded(state.episodeTurnLimit))
    : (state.enableAutoClimax ? null : bounded(state.climaxMinTurns));
  const label = adventureSettingsText(t, 'episode_progress', 'Episode progress');
  const detail = completed + ' ' + adventureSettingsText(t, 'decisions_completed', 'completed') + ' · ' +
    (state.isGameOver ? adventureSettingsText(t, 'episode_ended', 'Episode ended')
      : limit == null ? adventureSettingsText(t, 'open', 'Open-ended')
      : Math.max(0, limit - completed) + ' ' + adventureSettingsText(t, 'decisions_remaining', 'remaining'));
  return <div data-adventure-progress style={adventureVisualTokens(theme, immersive)} className="mb-3 text-[var(--av-muted)]">
    <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 text-xs leading-relaxed">
      <span className="font-bold text-[var(--av-ink)]">{label}</span>
      <span className="tabular-nums">{detail}</span>
    </div>
    {limit != null && <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={limit}
      aria-valuenow={Math.min(limit, completed)} aria-valuetext={detail}
      className="mt-2 h-1.5 overflow-hidden rounded-full bg-[var(--av-wash)] border border-[var(--av-control)]">
      <div className="h-full rounded-full bg-[var(--av-accent)]" style={{ width: Math.min(100, completed / limit * 100) + '%' }} />
    </div>}
  </div>;
}

function AdventureProfileMark({ profile = 'guided', className = '' }) {
  return <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false" className={className}>
    <circle cx="32" cy="32" r="29" fill="currentColor" fillOpacity=".08" stroke="none"/>
    {profile === 'debate' ? <>
      <path d="M10 15h29a5 5 0 0 1 5 5v14a5 5 0 0 1-5 5H22l-9 7v-7a5 5 0 0 1-5-5V20a5 5 0 0 1 2-5Z" fill="currentColor" fillOpacity=".08"/>
      <path d="M29 43h14l9 6v-7a5 5 0 0 0 4-5V26a5 5 0 0 0-5-5M17 24h17M17 31h11"/>
      <circle cx="46" cy="13" r="2" fill="currentColor" stroke="none"/>
    </> : profile === 'systems' ? <>
      <path d="M18 18h28v28H18Z" strokeDasharray="3 4"/>
      <circle cx="18" cy="18" r="5" fill="currentColor" fillOpacity=".18"/><circle cx="46" cy="18" r="5"/><circle cx="46" cy="46" r="5" fill="currentColor" fillOpacity=".18"/><circle cx="18" cy="46" r="5"/>
      <path d="M32 21c-3 5-8 9-8 14a8 8 0 0 0 16 0c0-5-5-9-8-14Z" fill="currentColor" fillOpacity=".1"/><path d="M28 36c0 2 1 3 3 3"/>
    </> : profile === 'social' ? <>
      <circle cx="21" cy="25" r="6"/><circle cx="43" cy="25" r="6"/>
      <path d="M9 48v-4a12 12 0 0 1 24 0v4M33 48v-4a12 12 0 0 1 22 0v4M26 13c4-4 8-4 12 0M30 13h-4V9"/>
      <path d="m26 46 6 5 7-6" fill="currentColor" fillOpacity=".1"/>
    </> : <>
      <path d="m6 43 14-19 12 15 9-11 17 21" fill="currentColor" fillOpacity=".1"/>
      <path d="M26 58c22-8 15-14 5-15s-10-6 1-11" strokeDasharray="3 3"/>
      <circle cx="43" cy="14" r="5"/><path d="M18 13v6M15 16h6"/>
    </>}
  </svg>;
}


function adventureEpisodeDepleted(state) {
  const energy = state.energy == null || state.energy === '' ? NaN : Number(state.energy);
  return Number.isFinite(energy) && energy <= 0 && !state.canStartSequel;
}

// The storybook setting counts XP EARNED in the adventure, but state.xp restarts at
// each level-up (adventure_session_handlers: the first level takes 100, each next
// one 1.5 times the last). Add the finished levels back. The host's Mission Report
// card uses the same numbers through window.AlloModules.AdventureStorybookGate.
function adventureXpEarned(state) {
  var xp = Number.isFinite(Number(state && state.xp)) ? Math.max(0, Number(state.xp)) : 0;
  var level = Math.max(1, Math.min(100, Math.floor(Number(state && state.level) || 1)));
  for (var i = 1, need = 100; i < level; i++) { xp += need; need = Math.floor(need * 1.5); }
  return xp;
}
function adventureStorybookXpNeeded(state, minimumXP) {
  var threshold = Number.isFinite(Number(minimumXP)) ? Math.max(0, Number(minimumXP)) : 0;
  return Math.max(0, threshold - adventureXpEarned(state));
}
window.AlloModules = window.AlloModules || {};
window.AlloModules.AdventureStorybookGate = { xpEarned: adventureXpEarned, xpNeeded: adventureStorybookXpNeeded };

// A private end-of-episode note. A vote, automated evaluation and a student's
// own explanation are separate, even when the teacher is leading the story.
function AdventureEpisodeNote({ journal, state, social, prompt, t }) {
  const label = (key, fallback) => adventureSettingsText(t, 'recap_' + key, fallback);
  const field = React.useId();
  const prior = _offlineEntry((findOfflineReflection(journal.history, journal.book.id) || { data: {} }).data.reflections, 'ending');
  const [draft, setDraft] = React.useState(() => journal.book.draft || journal.book.lastSaved || {
    text: prior?.text || '', turn: '', paragraph: '', quote: ''
  });
  const [saved, setSaved] = React.useState(!!prior && !journal.book.draft);
  const change = patch => {
    const next = { ...draft, ...patch };
    journal.book.draft = next;
    setDraft(next);
    setSaved(false);
  };
  const turns = React.useMemo(() => {
    if (journal.shared || !Array.isArray(state.history)) return [];
    const points = [];
    let next = state.currentScene;
    for (let i = state.history.length - 1; i >= 0 && points.length < 50; --i) {
      const item = state.history[i];
      if (item?.type === 'scene') next = item;
      if (item?.type === 'choice' && typeof item.text === 'string' && item.text.trim()) {
        points.unshift({ label: _offlineStr(item.text, 300), next: _offlineStr(next?.text, 500) });
      }
    }
    return points;
  }, [state.history, state.currentScene, journal.shared]);
  const choice = draft.turn !== '' && turns[Number(draft.turn)];
  const paragraphs = React.useMemo(() => {
    const api = typeof window !== 'undefined' && window.AlloModules?.AdventureRubric;
    const source = state.readingSource?.text;
    if (!source || journal.hideSource || typeof api?.formatNumberedSource !== 'function') return [];
    return api.formatNumberedSource(source, 28000).paragraphs || [];
  }, [state.readingSource?.text, journal.hideSource]);
  const paragraph = paragraphs.find(p => String(p.num) === draft.paragraph);
  const lines = React.useMemo(() => paragraph ? offlineQuoteLines(paragraph.text) : [], [paragraph]);
  const citation = paragraph && lines.includes(draft.quote) ? { paragraph: paragraph.num, quote: draft.quote } : null;
  const save = () => {
    if (saved || !draft.text.trim()) return;
    const context = { shared: journal.shared, social: !!social };
    if (choice) context.decision = choice;
    if (citation) context.citation = citation;
    const title = _offlineStr(state.readingSource?.title, 120) || label('episode_note', 'Adventure reflection');
    if (saveAdventureReflection(journal.setHistory, journal.book.id, title,
        { id: 'ending', text: journal.shared ? '' : state.currentScene?.text || '' }, draft.text, t, { episode: context })) {
      journal.book.lastSaved = draft;
      journal.book.draft = null;
      setSaved(true);
    }
  };
  return <details data-adventure-episode-note onKeyDown={e => { if (e.key !== 'Escape' || e.defaultPrevented || !e.currentTarget.open || e.isComposing || e.nativeEvent?.isComposing || e.keyCode === 229) return; e.preventDefault(); e.stopPropagation(); e.currentTarget.open = false; e.currentTarget.querySelector('summary')?.focus(); }} className="mt-3 min-w-0 border-t border-[var(--av-line)]" style={{ overflowWrap: 'anywhere' }}>
    <summary className="min-h-11 cursor-pointer py-3 text-sm font-bold text-[var(--av-accent)]">
      {label('write_note', 'Write my own reflection')}
    </summary>
    <div className="grid min-w-0 gap-3 pt-1">
      {journal.shared && <p className="m-0 text-sm">{label('own_opinion', 'The class made a choice together. You can disagree. Only your own explanation goes in this reflection.')}</p>}
      {turns.length > 0 && <label className="grid min-w-0 gap-1 text-sm font-bold">
        {label('decision_select', 'Look back at a decision')}
        <select value={draft.turn} data-recap-decision className={OFFLINE_FIELD + ' min-w-0'} onChange={e => change({ turn: e.target.value })}>
          <option value="">{label('whole_story', 'The whole story')}</option>
          {turns.map((turn, i) => <option key={i} value={i}>{i + 1} · {turn.label}</option>)}
        </select>
      </label>}
      {choice?.next && <blockquote className="m-0 text-sm" data-recap-consequence>
        <strong>{label('what_followed', 'What happened next')}</strong>
        <p dir="auto">{choice.next}</p>
      </blockquote>}
      {paragraphs.length > 0 && <>
        <label className="grid min-w-0 gap-1 text-sm font-bold">
          {label('find_source', 'Add evidence from the reading (optional)')}
          <select value={draft.paragraph} data-recap-paragraph className={OFFLINE_FIELD + ' min-w-0'}
            onChange={e => change({ paragraph: e.target.value, quote: '' })}>
            <option value="">{label('no_detail', 'No passage selected')}</option>
            {paragraphs.map(p => <option key={p.num} value={p.num}>{p.label} · {p.text.slice(0, 80)}</option>)}
          </select>
        </label>
        {paragraph && <fieldset className="m-0 grid min-w-0 gap-2 border-0 p-0" data-recap-evidence>
          <legend className="text-sm font-semibold">{label('pick_line', 'Choose the line that supports your thinking.')}</legend>
          {lines.map((line, i) => <button key={i} type="button" aria-pressed={draft.quote === line}
            onClick={() => change({ quote: draft.quote === line ? '' : line })}
            className={OFFLINE_SECONDARY + ' text-left font-normal'} dir="auto">
            {draft.quote === line && <span aria-hidden="true">✓</span>}{line}
          </button>)}
        </fieldset>}
      </>}
      {prior?.firstText && <div className="text-sm">
        <strong>{label('first_note', 'My first thought')}</strong>
        <p dir="auto" className="whitespace-pre-wrap">{_offlineStr(prior.firstText, 1000)}</p>
      </div>}
      <label htmlFor={field} className="text-sm font-semibold">{social
        ? label('consider_view', 'How might someone else see it? What could you ask them, or try next?') : prompt}</label>
      <textarea id={field} rows={4} maxLength={1000} dir="auto" aria-describedby={field + '-count'}
        className={OFFLINE_FIELD} value={draft.text} onChange={e => change({ text: e.target.value })} />
      <span id={field + '-count'} className="text-xs text-[var(--av-muted)] tabular-nums">{draft.text.length} / 1000</span>
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" data-recap-save className={OFFLINE_SECONDARY} disabled={saved || !draft.text.trim()} onClick={save}>
          {prior ? label('save_revision', 'Save revision') : label('save_note', 'Save to my work')}
        </button>
        <span role="status" className="text-xs text-[var(--av-muted)]">{saved ? label('saved_note', 'Saved to your work.') : label('unscored', 'For reflection only. No score.')}</span>
      </div>
    </div>
  </details>;
}

function AdventureEpisodeRecap({ state, t, theme, immersive = false, mode, social,
  minimumXP, isProcessing, onExport, onSequel, canContinue = true, journal }) {
  if (!state.isGameOver) return null;
  const label = (key, fallback) => adventureSettingsText(t, 'recap_' + key, fallback);
  const _isDefeat = adventureEpisodeDepleted(state);
  const completed = adventureDecisionCount(state);
  const level = Number(state.level);
  const xp = adventureXpEarned(state);
  const threshold = Number.isFinite(Number(minimumXP)) ? Math.max(0, Number(minimumXP)) : 0;
  const concepts = Array.from(new Map((Array.isArray(state.stats?.conceptsFound) ? state.stats.conceptsFound : [])
    .filter(value => typeof value === 'string' && value.trim())
    .map(value => [value.trim().toLocaleLowerCase(), value.trim()])).values());
  const profile = mode === 'system' ? 'systems' : mode === 'debate' ? 'debate' : social ? 'social' : 'guided';
  const prompts = {
    systems: ['systems_reflection', 'Which change helped most, and what tradeoff would you plan for next time?'],
    debate: ['debate_reflection', 'Which claim had the strongest evidence? How would you respond to a counterargument?'],
    social: ['social_reflection', 'Whose perspective did you consider? What could you say or do differently next time?'],
    guided: ['story_reflection', 'Which decision changed the story most? What evidence from the lesson supported it?']
  };
  const prompt = prompts[profile];
  const busy = !!(isProcessing || state.isLoading);
  const rubricApi = typeof window !== 'undefined' ? window.AlloModules?.AdventureRubric : null;
  const portfolio = rubricApi && typeof rubricApi.extractAdventureWritingPortfolio === 'function' ? rubricApi.extractAdventureWritingPortfolio(state) : null;
  const downloadWritingPortfolio = () => {
    if (!rubricApi || typeof rubricApi.renderAdventurePortfolioHtml !== 'function') return;
    try {
      const isWriting = !!(portfolio && portfolio.hasRubricData);
      const docTitle = isWriting ? 'Adventure Writing Portfolio' : 'Adventure Decision Portfolio';
      const body = rubricApi.renderAdventurePortfolioHtml(state, { isTeacher: false });
      const rawLang = String((typeof document !== 'undefined' && document.documentElement && document.documentElement.lang) || 'en').trim();
      const safeLang = /^[a-z]{2,3}(?:-[a-z0-9]{2,8})*$/i.test(rawLang) ? rawLang : 'en';
      const isRtl = (typeof document !== 'undefined' && document.documentElement && document.documentElement.dir === 'rtl') || /^(?:ar|he|iw|fa|ur|ps|sd|yi|ckb|dv)(?:-|$)/i.test(safeLang);
      const html = '<!doctype html><html lang="' + safeLang + '"' + (isRtl ? ' dir="rtl"' : '') + '><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; img-src data:; base-uri \'none\'; form-action \'none\'; object-src \'none\';"><meta name="referrer" content="no-referrer"><title>' + docTitle + '</title><style>:root{color-scheme:light;print-color-adjust:exact;-webkit-print-color-adjust:exact}@page{margin:14mm}body{max-width:860px;margin:24px auto;padding:0 16px;background:#ffffff;color:#1e293b}@media print{body{margin:0;padding:0;background:#ffffff}}</style></head><body><main>' + body + '</main></body></html>';
      const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = isWriting ? 'adventure-writing-portfolio.html' : 'adventure-decision-portfolio.html';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (_) {}
  };
  const buttonClass = 'min-h-11 rounded-xl border border-[var(--av-control)] px-4 py-3 text-sm font-bold flex items-center justify-center gap-2 text-[var(--av-ink)] bg-[var(--av-wash)] hover:bg-[var(--av-surface)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--av-focus)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--av-surface)] disabled:opacity-50 disabled:cursor-not-allowed';
  return <section data-adventure-recap tabIndex={-1} aria-label={label('title', 'Episode recap')} style={adventureVisualTokens(theme, immersive)}
    className="w-full max-w-4xl mx-auto rounded-3xl border border-[var(--av-line)] border-t-[3px] border-t-[var(--av-accent)] bg-[var(--av-surface)] p-4 sm:p-6 text-[var(--av-ink)] shadow-[var(--av-shadow)] min-w-0 [overflow-wrap:break-word] [word-break:normal] [hyphens:none] space-y-4">
    <div className="flex items-start gap-3">
      <AdventureProfileMark profile={profile} className="w-12 h-12 sm:w-16 sm:h-16 shrink-0 text-[var(--av-accent)]" />
      <div className="min-w-0">
        <p className="text-xs font-bold text-[var(--av-accent)] mb-1">{state.canStartSequel
          ? label('chapter_complete', 'Chapter complete') : label('ended', 'Episode ended')}</p>
        <h3 className="text-xl sm:text-2xl font-bold tracking-tight">{label('title', 'Episode recap')}</h3>
      </div>
    </div>
    <p role="status" aria-live="polite" aria-atomic="true" className="text-sm leading-relaxed text-[var(--av-muted)]">{_isDefeat
      ? (mode === 'system' ? label('stability_depleted', 'Stability reached zero. Use what happened to plan your next attempt.')
        : label('energy_depleted', 'Out of energy — the journey ends here. Every attempt teaches something!'))
      : label('review_intro', 'Look back at your decisions, then take one useful idea into your next adventure.')}</p>
    <dl className="grid grid-cols-2 gap-3">
      <div className="rounded-xl border border-[var(--av-line)] bg-[var(--av-wash)] p-3">
        <dt className="text-xs leading-relaxed text-[var(--av-muted)]">{label('decisions', 'Decisions completed')}</dt>
        <dd className="mt-1 text-2xl font-bold tabular-nums">{completed}</dd>
      </div>
      <div className="rounded-xl border border-[var(--av-line)] bg-[var(--av-wash)] p-3">
        <dt className="text-xs leading-relaxed text-[var(--av-muted)]">{portfolio && portfolio.hasRubricData ? label('rubric_avg', 'AI Rubric average') : (portfolio && portfolio.choiceEvaluatedCount > 0 ? label('optimal_choices', 'Evidence-optimal choices') : label('level', 'Story level reached'))}</dt>
        <dd className="mt-1 text-2xl font-bold tabular-nums">{portfolio && portfolio.hasRubricData ? `${portfolio.avgOverallScore.toFixed(2)}/4` : (portfolio && portfolio.choiceEvaluatedCount > 0 ? `${portfolio.choiceOptimalCount}/${portfolio.choiceEvaluatedCount}` : (Number.isFinite(level) && level > 0 ? Math.floor(level) : '—'))}</dd>
      </div>
    </dl>
    {portfolio && portfolio.hasRubricData && <div data-adventure-recap-rubric className="rounded-xl border border-[var(--av-line)] bg-[var(--av-wash)] p-3 space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-bold text-[var(--av-accent)]">{label('writing_summary', 'Writing rubric summary (AI estimate — teacher reviewable)')}</p>
        {portfolio.revisedCount > 0 && <span className="text-xs font-semibold text-[var(--av-muted)]">Revisions improved: {portfolio.improvedOnRevisionCount}/{portfolio.revisedCount}</span>}
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {portfolio.criterionAverages.map(c => <div key={c.id} className="rounded-lg border border-[var(--av-line)] bg-[var(--av-surface)] px-3 py-2 flex items-center justify-between text-xs">
          <span className="font-semibold">{c.name}{c.coachingOnly ? ' (coaching)' : ''}</span>
          <strong className="tabular-nums text-[var(--av-accent)]">{c.average.toFixed(1)}/4</strong>
        </div>)}
      </div>
      {Array.isArray(portfolio.turnTrajectory) && portfolio.turnTrajectory.length >= 2 && <div data-adventure-turn-trajectory className="pt-1 space-y-1">
        <p className="text-xs font-bold text-[var(--av-muted)]">Turn-by-turn writing growth</p>
        <div className="flex flex-wrap items-center gap-1.5">
          {portfolio.turnTrajectory.map((pt, idx) => <React.Fragment key={pt.turn}>
            {idx > 0 && <span aria-hidden="true" className="text-xs text-[var(--av-muted)]">→</span>}
            <span className="rounded-full border border-[var(--av-line)] bg-[var(--av-surface)] px-2.5 py-0.5 text-xs font-bold tabular-nums" title={pt.archetype}>T{pt.turn}: {pt.score.toFixed(1)}/4</span>
          </React.Fragment>)}
        </div>
      </div>}
      {Array.isArray(portfolio.standards) && portfolio.standards.length > 0 && <div className="flex flex-wrap items-center gap-1.5 pt-1">
        <span className="text-xs font-bold text-[var(--av-muted)]">Standards practiced:</span>
        {portfolio.standards.slice(0, 6).map((s, i) => <span key={i} className="rounded-full border border-[var(--av-line)] bg-[var(--av-surface)] px-2 py-0.5 text-xs font-semibold text-[var(--av-ink)]">{s.code || s}</span>)}
      </div>}
    </div>}
    {portfolio && portfolio.choiceEvaluatedCount > 0 && <div data-adventure-recap-choices className="rounded-xl border border-[var(--av-line)] bg-[var(--av-wash)] p-3 flex flex-wrap items-center justify-between gap-2 text-xs">
      <span className="font-bold text-[var(--av-accent)]">🧭 Evidence-Optimal Decisions</span>
      <span className="font-bold tabular-nums text-[var(--av-ink)]">{portfolio.choiceOptimalCount} / {portfolio.choiceEvaluatedCount} ({Math.round((portfolio.choiceOptimalCount / portfolio.choiceEvaluatedCount) * 100)}%)</span>
    </div>}
    {portfolio && Array.isArray(portfolio.spiraledMastered) && portfolio.spiraledMastered.length > 0 && <div data-adventure-recap-spiraled className="rounded-xl border border-[var(--av-accent)] bg-[var(--av-wash)] p-3 space-y-1.5">
      <p className="text-xs font-bold text-[var(--av-accent)]">✨ Concepts mastered on revisit</p>
      <p className="text-xs text-[var(--av-muted)]">You revisited an earlier tricky concept in a new situation and nailed it:</p>
      <ul className="flex flex-wrap gap-1.5 m-0 p-0 list-none">
        {portfolio.spiraledMastered.map((concept, idx) => <li key={idx} className="rounded-full border border-[var(--av-line)] bg-[var(--av-surface)] px-2.5 py-0.5 text-xs font-semibold text-[var(--av-ink)]">✓ {concept}</li>)}
      </ul>
    </div>}
    <details className="border-y border-[var(--av-line)]">
      <summary className="min-h-11 py-3 cursor-pointer text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--av-focus)] rounded-lg">
        {label('concepts', 'Concepts to revisit')} <span className="text-[var(--av-muted)] tabular-nums">({concepts.length})</span>
      </summary>
      {concepts.length ? <>
        <p className="text-xs leading-relaxed text-[var(--av-muted)] mb-3">{label('concepts_hint', 'Check these ideas against the lesson, then explain one in your own words.')}</p>
        <ul className="flex flex-wrap gap-2 pb-3">{concepts.map(concept => <li key={concept.toLocaleLowerCase()} className="max-w-full rounded-xl border border-[var(--av-line)] bg-[var(--av-wash)] px-3 py-2 text-xs font-semibold">{concept}</li>)}</ul>
      </> : <p className="text-xs leading-relaxed text-[var(--av-muted)] pb-3">{label('no_concepts', 'Use your journey notebook to choose one idea worth revisiting.')}</p>}
    </details>
    <div className="rounded-xl border-l-[3px] border-[var(--av-accent)] bg-[var(--av-wash)] p-3">
      <p className="text-xs font-bold text-[var(--av-accent)] mb-2">{label('reflect', 'Take one idea with you')}</p>
      <p className="text-sm leading-relaxed">{label(prompt[0], prompt[1])}</p>
      {journal && !!state.isImmersiveMode === immersive && <AdventureEpisodeNote key={journal.book.id} journal={journal}
        state={state} social={social} prompt={label(prompt[0], prompt[1])} t={t} />}
    </div>
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      {portfolio && (portfolio.hasRubricData || portfolio.choiceEvaluatedCount > 0) && <button type="button" data-adventure-download-portfolio onClick={downloadWritingPortfolio} disabled={busy} className={buttonClass}>
        <Download size={17} aria-hidden="true" /><span>{portfolio.hasRubricData ? label('download_portfolio', 'Download Writing Evidence Portfolio') : label('download_decision_portfolio', 'Download Decision Evidence Portfolio')}</span>
      </button>}
      {state.canStartSequel && canContinue && typeof onSequel === 'function' && <button type="button"
        onClick={onSequel} disabled={busy} className={buttonClass}>
        <Sparkles size={17} aria-hidden="true" /><span>{t('adventure.start_sequel') || 'Start next chapter'}</span>
      </button>}
      {xp >= threshold && typeof onExport === 'function' ? <button type="button"
        onClick={onExport} disabled={busy} aria-busy={isProcessing || undefined} className={buttonClass}>
        {isProcessing ? <RefreshCw size={17} aria-hidden="true" className="animate-spin motion-reduce:animate-none" /> : <BookOpen size={17} aria-hidden="true" />}
        <span>{isProcessing ? (t('adventure.storybook_writing') || 'Creating storybook…') : (t('adventure.storybook') || 'Export Storybook')}</span>
      </button> : xp < threshold ? <p className="text-xs leading-relaxed text-[var(--av-muted)] flex items-start gap-2 py-2">
        <Lock size={15} className="shrink-0 mt-0.5" aria-hidden="true" />
        <span>{t('adventure.storybook_locked', { needed: Math.max(0, threshold - xp) }) || `Earn ${Math.max(0, threshold - xp)} more XP to unlock Storybook export.`}</span>
      </p> : null}
    </div>
    {state.canStartSequel && !canContinue && <p className="text-xs leading-relaxed text-[var(--av-muted)]">{label('teacher_continues', 'Your teacher can continue the story with the class.')}</p>}
  </section>;
}


function AdventureTurnStatus({ state, t, theme, immersive = false }) {
  if (!state.isLoading || state.isGameOver) return null;
  const choice = typeof state.pendingChoice === 'string' ? state.pendingChoice.trim() : '';
  const stage = typeof state.loadingStage === 'string' ? state.loadingStage.trim() : '';
  return <section data-adventure-turn-status aria-label={adventureSettingsText(t, 'turn_status', 'Turn status')}
    style={adventureVisualTokens(theme, immersive)}
    className="w-full max-w-4xl mx-auto min-w-0 rounded-2xl border border-[var(--av-line)] bg-[var(--av-surface)] p-4 sm:p-5 shadow-[var(--av-shadow)] text-[var(--av-ink)] [overflow-wrap:break-word] [word-break:normal] [hyphens:none]">
    <div className="flex items-start gap-3">
      <span aria-hidden="true" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--av-wash)] border border-[var(--av-line)] text-[var(--av-accent)]">
        <RefreshCw size={18} className="animate-spin motion-reduce:animate-none" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-bold">{adventureSettingsText(t, 'turn_preparing', 'Preparing the next scene')}</p>
        <p role="status" aria-live="polite" aria-atomic="true" className="mt-1 text-xs leading-relaxed text-[var(--av-muted)]">
          {stage || adventureSettingsText(t, 'turn_waiting', 'The story is unfolding…')}
        </p>
      </div>
    </div>
    {choice && <div className="mt-4 rounded-xl border-l-[3px] border-[var(--av-accent)] bg-[var(--av-wash)] p-3">
      <p className="text-xs font-semibold text-[var(--av-accent)] mb-1.5">{adventureSettingsText(t, 'turn_decision', 'Your decision')}</p>
      <blockquote className="text-sm leading-relaxed whitespace-pre-wrap text-[var(--av-ink)]">{choice}</blockquote>
    </div>}
  </section>;
}

function AdventureTurnRecovery({ t, theme, immersive = false, loading, onRetry }) {
  return <div data-adventure-turn-recovery role="alert" aria-atomic="true" style={adventureVisualTokens(theme, immersive)}
    className="w-full min-w-0 rounded-2xl border border-[var(--av-line)] bg-[var(--av-surface)] p-4 sm:p-5 text-[var(--av-ink)] shadow-[var(--av-shadow)] [overflow-wrap:break-word] [word-break:normal] [hyphens:none]">
    <div className="flex items-start gap-3">
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[var(--av-line)] bg-[var(--av-wash)] text-[var(--av-accent)]">
        <WifiOff size={24} aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <h3 className="text-sm sm:text-base font-bold">{t('adventure.interrupted_title') || 'Turn interrupted'}</h3>
        <p className="mt-1 text-sm leading-relaxed text-[var(--av-muted)]">{t('adventure.interrupted_desc') || 'Your story is safe. Try again to continue.'}</p>
      </div>
    </div>
    <button type="button" onClick={onRetry} disabled={loading || typeof onRetry !== 'function'}
      className="mt-4 min-h-11 w-full sm:w-auto px-4 py-3 flex items-center justify-center gap-2 rounded-xl border border-[var(--av-control)] bg-[var(--av-wash)] text-[var(--av-ink)] text-sm font-semibold hover:bg-[var(--av-surface)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--av-focus)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--av-surface)] disabled:opacity-50 disabled:cursor-not-allowed">
      <RefreshCw size={16} aria-hidden="true" className={loading ? 'animate-spin motion-reduce:animate-none' : ''} />{t('adventure.retry_action') || 'Try again'}
    </button>
  </div>;
}

function AdventureLearningProfiles(props) {
  const { adventureState: state, t, setAdventureState } = props;
  const dark = props.theme === 'dark' || props.theme === 'contrast';
  const contrast = props.theme === 'contrast';
  const accents = { guided: ['#047857', '#a7f3d0', '#ecfdf5'], debate: ['#0369a1', '#7dd3fc', '#f0f9ff'], systems: ['#92400e', '#fcd34d', '#fffbeb'], social: ['#6d28d9', '#c4b5fd', '#f5f3ff'] };
  if (!props.isTeacherMode || typeof setAdventureState !== 'function') return null;
  const profiles = [
    { id: 'guided', title: 'Guided Story', goal: 'Explore a story using ideas from your lesson.', detail: '12 decisions · 3 choices · peaceful exploration', mode: 'choice', free: false, peaceful: true, social: false, difficulty: 'Story', turns: 12, choices: 3 },
    { id: 'debate', title: 'Evidence Debate', goal: 'Choose a position, then support it with evidence.', detail: '12 decisions · write or dictate · compare evidence', mode: 'debate', free: true, peaceful: true, social: false, difficulty: 'Normal', turns: 12, choices: 3 },
    { id: 'systems', title: 'Systems Challenge', goal: 'Test changes and compare their resource tradeoffs.', detail: '20 decisions · 4 choices · resource tradeoffs', mode: 'system', free: false, peaceful: true, social: false, difficulty: 'Normal', turns: 20, choices: 4 },
    { id: 'social', title: 'Social Practice', goal: 'Practise perspectives, boundaries, and repair.', detail: '12 decisions · 4 choices · perspectives and repair', mode: 'choice', free: false, peaceful: true, social: true, difficulty: 'Story', turns: 12, choices: 4 }
  ];
  const apply = profile => {
    if (state.isLoading || props.isProcessing || state.currentScene) return;
    props.setAdventureInputMode(profile.mode);
    props.setAdventureDifficulty(profile.difficulty);
    props.setAdventureFreeResponseEnabled(profile.free);
    props.setAdventureChanceMode(false);
    props.setIsAdventureStoryMode(profile.peaceful);
    props.setIsSocialStoryMode(profile.social);
    props.setEnableFactionResources(profile.mode === 'system');
    // Keep manually authored resources when reapplying a profile.
    if (profile.mode === 'system' && props.factionResourceMode !== 'manual') props.setFactionResourceMode('ai');
    setAdventureState(previous => ({ ...previous, episodeTurnLimit: profile.turns, lastEpisodeTurnLimit: profile.turns, episodeLengthMode: 'preset', enableAutoClimax: true, choiceCount: profile.choices, learningProfile: profile.id }));
  };
  return <section aria-label={adventureSettingsText(t, 'profiles', 'Learning profiles')} style={adventureVisualTokens(props.theme)} className="mb-5 rounded-3xl border border-[var(--av-line)] bg-[var(--av-surface)] p-4 sm:p-5 text-[var(--av-ink)] shadow-[var(--av-shadow)]">
    <p className="font-bold text-sm tracking-wide">{adventureSettingsText(t, 'profiles', 'Learning profiles')}</p>
    <p className="text-xs text-[var(--av-muted)] leading-relaxed mt-1 mb-4 max-w-2xl">{adventureSettingsText(t, 'profiles_hint', 'Choose a starting experience, then adjust the settings below. Your lesson, language and custom instructions stay in place.')}</p>
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      {profiles.map(profile => {
        const active = state.learningProfile === profile.id && props.adventureInputMode === profile.mode && props.adventureFreeResponseEnabled === profile.free && props.adventureDifficulty === profile.difficulty && !props.adventureChanceMode && props.isAdventureStoryMode === profile.peaceful && props.isSocialStoryMode === profile.social && state.episodeTurnLimit === profile.turns && state.enableAutoClimax && state.choiceCount === profile.choices && !!props.enableFactionResources === (profile.mode === 'system');
        const colors = accents[profile.id];
        const accent = contrast ? '#fde047' : colors[dark ? 1 : 0];
        return <button type="button" key={profile.id} aria-pressed={state.learningProfile === profile.id} disabled={state.isLoading || props.isProcessing || !!state.currentScene} onClick={() => apply(profile)} style={{ '--av-profile': accent, borderColor: active ? accent : undefined, backgroundColor: active ? (dark ? 'var(--av-wash)' : colors[2]) : 'var(--av-surface)' }} className="group relative min-h-24 min-w-0 flex items-center gap-3 rounded-2xl border-2 border-[var(--av-line)] p-3 sm:p-4 text-start hover:border-[var(--av-profile)] hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--av-focus)] focus-visible:ring-offset-2 transition-[border-color,box-shadow] motion-reduce:transition-none disabled:opacity-50">
          <span style={{ color: accent }} className="shrink-0"><AdventureProfileMark profile={profile.id} className="w-12 h-12 sm:w-14 sm:h-14"/></span>
          <span className="block min-w-0 pe-2">
            <span className="block text-sm font-bold leading-snug">{adventureSettingsText(t, 'profile_' + profile.id, profile.title)}</span>
            <span className="block mt-1.5 text-xs leading-relaxed text-[var(--av-ink)]">{adventureSettingsText(t, 'profile_' + profile.id + '_goal', profile.goal)}</span>
            <span className="block mt-1.5 text-xs leading-relaxed text-[var(--av-muted)]">{adventureSettingsText(t, 'profile_' + profile.id + '_detail', profile.detail)}</span>
          </span>
          {state.learningProfile === profile.id && !active && <span className="block text-xs font-semibold text-[var(--av-muted)]">{adventureSettingsText(t, 'customized', 'Customized')}</span>}
          {active && <svg viewBox="0 0 20 20" aria-hidden="true" focusable="false" className="absolute end-2 top-2 h-4 w-4 text-[var(--av-profile)]" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="m4 10 4 4 8-8"/></svg>}
        </button>;
      })}
    </div>
  </section>;
}

function AdventureResourceSummary({ resources, t }) {
  const items = (Array.isArray(resources) ? resources : []).filter(Boolean);
  const label = (key, fallback) => adventureSettingsText(t, key, fallback);
  const rows = values => <dl className="flex flex-wrap gap-2 min-w-0">{values.map((resource, index) =>
    <div key={resource.name + '-' + index} className="min-w-0 max-w-full bg-[var(--av-wash)] border border-[var(--av-line)] rounded-xl px-2.5 py-2 flex flex-wrap items-baseline gap-1.5 text-xs [overflow-wrap:break-word] [word-break:normal] [hyphens:none]">
      <dt className="min-w-0 text-[var(--av-muted)]"><span aria-hidden="true">{resource.icon || '📦'} </span><span>{resource.name}</span></dt>
      <dd className="text-[var(--av-ink)] font-bold tabular-nums">{resource.quantity}{resource.unit && <span className="text-[var(--av-muted)] font-normal ml-0.5">{resource.unit}</span>}</dd>
    </div>)}</dl>;
  return <section data-adventure-resources aria-label={label('resources_heading', 'Resources')} className="w-full pt-2 border-t border-[var(--av-line)] min-w-0">
    {rows(items.slice(0, 5))}
    {items.length > 5 && <details className="mt-2">
      <summary className="min-h-11 py-3 cursor-pointer rounded-lg text-xs font-semibold text-[var(--av-ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--av-focus)]">{label('more_resources', 'More resources')} ({items.length - 5})</summary>
      {rows(items.slice(5))}
    </details>}
  </section>;
}

function AdventureConsequenceCard({ consequence, t, immersive = false, theme = 'light' }) {
  var bionicOn = (typeof window !== 'undefined' && typeof window.__alloUseBionic === 'function') ? window.__alloUseBionic() : false;
  var bt = function (s) { return (bionicOn && typeof s === 'string' && typeof window !== 'undefined' && typeof window.__alloBionicReact === 'function') ? window.__alloBionicReact(s) : s; };
  if (!consequence || consequence.version !== 1) return null;
  var label = function (key, fallback) { var value = t('adventure.debrief.' + key); return value && value !== 'adventure.debrief.' + key ? value : fallback; };
  var ratings = { strategic_success: ['effective', 'Effective strategy', '✓'], partial_success: ['partial', 'Partly supported strategy', '◐'], misconception: ['revisit', 'Reasoning to revisit', '!'], neutral: ['unrated', 'Strategy not rated', '·'] };
  var rating = ratings[consequence.reasoning] || ratings.neutral;
  var changes = (Array.isArray(consequence.changes) ? consequence.changes : []).filter(function (c) { return c && Number.isFinite(c.before) && Number.isFinite(c.after); }).slice(0, 12);
  var concepts = (Array.isArray(consequence.concepts) ? consequence.concepts : []).filter(function (c) { return typeof c === 'string'; }).slice(0, 6);
  var rubEval = consequence.rubricEvaluation && typeof consequence.rubricEvaluation === 'object' ? consequence.rubricEvaluation : null;
  var choiceEval = consequence.choiceEvaluation && typeof consequence.choiceEvaluation === 'object' ? consequence.choiceEvaluation : null;
  var evChecks = rubEval && Array.isArray(rubEval.evidenceChecks) ? rubEval.evidenceChecks : [];
  return (
    <section aria-label={label('title', 'Decision debrief')} style={adventureVisualTokens(theme, immersive)} className="not-italic rounded-2xl border border-[var(--av-line)] border-t-[3px] border-t-[var(--av-accent)] bg-[var(--av-surface)] p-4 space-y-4 min-w-0 break-words text-[var(--av-ink)] shadow-[var(--av-shadow)]">
      <div className="flex flex-wrap items-center gap-2">
        <span className={`text-xs uppercase tracking-wider font-bold text-[var(--av-accent)]`}>{label('title', 'Decision debrief')}</span>
        <span data-adventure-debrief-rating={rating[0]} className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-semibold bg-[var(--av-wash)] text-[var(--av-ink)] border border-[var(--av-line)]`}><span aria-hidden="true">{rating[2]}</span><span>{label(rating[0], rating[1])}</span></span>
        {rubEval && Number.isFinite(Number(rubEval.weightedScore)) && <span data-adventure-debrief-rubric className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold bg-[var(--av-wash)] text-[var(--av-accent)] border border-[var(--av-accent)] tabular-nums">{Number(rubEval.weightedScore).toFixed(2)}/4 · {rubEval.bandLabel || ''}</span>}
        {!rubEval && consequence.needsTeacherReview === true && <span data-adventure-needs-teacher-review className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold bg-[var(--av-wash)] text-[var(--av-ink)] border border-[var(--av-accent)]">Needs teacher review · 0 XP</span>}
        {!rubEval && choiceEval && choiceEval.tierLabel && <span data-adventure-debrief-choice-tier={choiceEval.tier || ''} className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold bg-[var(--av-wash)] text-[var(--av-accent)] border border-[var(--av-accent)]">{choiceEval.tierLabel}{choiceEval.readingAnchor ? ' · ' + choiceEval.readingAnchor : ''}</span>}
      </div>
      {typeof consequence.explanation === 'string' && consequence.explanation && <p className="text-sm leading-relaxed whitespace-pre-wrap">{bt(consequence.explanation.slice(0, 1800))}</p>}
      {!rubEval && choiceEval && (choiceEval.rationale || choiceEval.misconceptionTag || choiceEval.optionalRationaleText) && <div data-adventure-choice-diagnosis className="rounded-xl border border-[var(--av-line)] bg-[var(--av-wash)] p-3 space-y-1.5 text-xs">
        <p className="m-0 font-bold text-[var(--av-accent)]">Decision Diagnosis{choiceEval.readingAnchor ? ' (' + choiceEval.readingAnchor + ')' : ''}</p>
        {choiceEval.rationale && <p className="m-0 leading-relaxed text-[var(--av-ink)]">{bt(choiceEval.rationale)}</p>}
        {choiceEval.misconceptionTag && <p className="m-0 leading-relaxed text-[var(--av-ink)]"><strong>Concept to revisit:</strong> {choiceEval.misconceptionTag}</p>}
        {choiceEval.optionalRationaleText && <p className="m-0 leading-relaxed text-[var(--av-muted)] border-s-2 border-[var(--av-accent)] ps-2.5"><strong>Your rationale:</strong> {choiceEval.optionalRationaleText}</p>}
      </div>}
      {rubEval && Array.isArray(rubEval.criteria) && rubEval.criteria.length > 0 && <div className="space-y-2">
        <div className="flex flex-wrap gap-2">
          {rubEval.criteria.map(function (crit) {
            return <span key={crit.id} className="rounded-lg border border-[var(--av-line)] bg-[var(--av-wash)] px-2.5 py-1 text-xs"><strong>{crit.name}:</strong> <span className="tabular-nums font-bold">{crit.level}/4</span>{crit.coachingOnly ? ' (coaching)' : ''}</span>;
          })}
        </div>
        {evChecks.length > 0 && <ul className="space-y-1 text-xs">
          {evChecks.map(function (ec, idx) {
            var evLabel = ec.status === 'accurate' ? 'Verified in source' : ec.status === 'partial' ? 'Partial match' : ec.status === 'misread' ? 'Misreads source' : ec.status === 'not_in_source' ? 'Not in source' : 'Needs reading evidence';
            return <li key={idx} className="rounded-lg border border-[var(--av-line)] bg-[var(--av-wash)] px-2.5 py-1.5"><strong>{evLabel}{ec.paragraphRef ? ' (' + ec.paragraphRef + ')' : ''}:</strong> {ec.studentClaim}{ec.note ? ' — ' + ec.note : ''}</li>;
          })}
        </ul>}
        {rubEval.sceneEchoWarning && <p data-adventure-scene-echo-notice className="text-xs rounded-lg border border-[var(--av-accent)] bg-[var(--av-wash)] px-2.5 py-1.5"><strong>Reading evidence needed:</strong> Repeating or paraphrasing the story scene does not count as textual evidence. Cite a specific fact from the reading and explain why it supports your claim.</p>}
        {rubEval.verbatimCopyWarning && <p className="text-xs rounded-lg border border-[var(--av-accent)] bg-[var(--av-wash)] px-2.5 py-1.5"><strong>Originality reminder:</strong> Put short source quotes in quotation marks and explain the evidence in your own words to reach Proficient/Exemplary.</p>}
        {rubEval.draftComparison && <p className="text-xs rounded-lg border-s-2 border-[var(--av-accent)] bg-[var(--av-wash)] px-2.5 py-1.5"><strong>Revision growth:</strong> {rubEval.draftComparison}</p>}
      </div>}
      <div>
        <p className="text-xs font-bold mb-3 text-[var(--av-muted)]">{label('changes', 'Recorded story changes')}</p>
        {changes.length > 0 ? <dl className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {changes.map(function (change, index) { return <div key={index} className="rounded-xl border border-[var(--av-line)] bg-[var(--av-wash)] px-3 py-3 min-w-0">
            <dt className="text-xs text-[var(--av-muted)] mb-1">{typeof change.key === 'string' && (change.key.startsWith('resource:') || change.key.startsWith('inventory:')) ? String(change.label || '').slice(0, 80) : label('metric_' + change.key, String(change.label || '').slice(0, 80))}</dt>
            <dd className="tabular-nums flex flex-wrap items-baseline gap-x-2 gap-y-1"><span className="text-sm text-[var(--av-muted)]">{change.before}</span><span role="img" className="text-[var(--av-accent)]" aria-label={label('to', 'to')}>→</span><strong className="text-lg leading-tight">{change.after}</strong>{change.unit && <span className="text-xs text-[var(--av-muted)]">{String(change.unit).slice(0, 30)}</span>}</dd>
          </div>; })}
        </dl> : <p className="text-xs">{label('no_changes', 'No tracked values changed this turn.')}</p>}
      </div>
      <p className={`text-xs leading-relaxed text-[var(--av-muted)]`}>
        {label('ai_note', 'Strategy feedback is AI guidance, not a grade.')}
        {consequence.chanceMode && <> {Number.isFinite(consequence.chanceRoll) && <strong>{label('die', 'Chance die')}: {consequence.chanceRoll}/20. </strong>}{label('chance_note', 'Chance can change the story result without changing the quality of your reasoning.')}</>}
      </p>
      {(consequence.choice || concepts.length > 0 || consequence.learningFeedback) && <details className={`border-t pt-2 border-[var(--av-line)]`}>
        <summary className={`cursor-pointer text-xs font-semibold min-h-11 inline-flex items-center py-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 ${immersive || theme === 'dark' || theme === 'contrast' ? 'focus-visible:outline-cyan-300' : 'focus-visible:outline-teal-800'}`}>{label('reflect', 'Review your decision')}</summary>
        {typeof consequence.choice === 'string' && <p className="text-sm mt-3 whitespace-pre-wrap border-s-2 border-[var(--av-accent)] ps-3 leading-relaxed">{bt(consequence.choice.slice(0, 1200))}</p>}
        {concepts.length > 0 && <p className="text-xs mt-2"><strong>{label('concepts', 'Concepts to check')}: </strong>{concepts.join(' · ')}</p>}
        <div className="mt-4 grid grid-cols-1 gap-2">{Object.entries(consequence.learningFeedback || {}).filter(([key, value]) => ['evidence', 'reasoning', 'counterpoint', 'immediate', 'delayed', 'tradeoff'].includes(key) && typeof value === 'string').map(([key, value]) => <p key={key} className="text-xs leading-relaxed rounded-xl border border-[var(--av-line)] bg-[var(--av-wash)] p-3"><strong className="block mb-1">{label('feedback_' + key, { evidence: 'Evidence', reasoning: 'Reasoning', counterpoint: 'Counterargument / next step', immediate: 'Immediate effect', delayed: 'Possible delayed effect', tradeoff: 'Tradeoff' }[key])}: </strong><span>{bt(value.slice(0, 360))}</span></p>)}</div>
        {consequence.mode === 'system' && <p className="text-xs mt-2">{label('forecast_note', 'AI scenario estimates. Delayed effects are predictions, not scheduled changes; check the lesson evidence.')}</p>}
        <p className="text-xs mt-2">{label('next', 'Which part of your reasoning would you keep or change next time?')}</p>
      </details>}
    </section>
  );
}



function AdventureHistoryEntry({ entry, t, theme, immersive = false, renderFormattedText }) {
  if (!entry || typeof entry !== 'object') return null;
  if (entry.type === 'feedback' && entry.consequence?.version === 1) {
    return <AdventureConsequenceCard consequence={entry.consequence} t={t} theme={theme} immersive={immersive} />;
  }
  const choice = entry.type === 'choice';
  const label = choice ? adventureSettingsText(t, 'journal_choice', 'Your decision')
    : entry.type === 'scene' ? adventureSettingsText(t, 'journal_scene', 'Story context')
    : entry.type === 'feedback' ? adventureSettingsText(t, 'journal_feedback', 'Feedback')
    : entry.type === 'assist' ? adventureSettingsText(t, 'journal_assist', 'Guiding Hand support')
    : adventureSettingsText(t, 'journal_note', 'Story note');
  return <article aria-label={label} style={adventureVisualTokens(theme, immersive)}
    className={'rounded-2xl border bg-[var(--av-surface)] p-4 min-w-0 [overflow-wrap:break-word] [word-break:normal] [hyphens:none] text-[var(--av-ink)] ' +
      (choice ? 'border-[var(--av-accent)] border-l-[3px]' : 'border-[var(--av-line)]')}>
    <p className="text-xs font-bold text-[var(--av-accent)] mb-2 flex items-center gap-2">
      {choice ? <MousePointerClick size={14} aria-hidden="true" /> : entry.type === 'scene' ? <BookOpen size={14} aria-hidden="true" /> : <Sparkles size={14} aria-hidden="true" />}
      {label}
    </p>
    <div className={'text-sm leading-relaxed whitespace-pre-wrap ' + (entry.type === 'scene' ? 'font-serif' : '')}>
      {renderFormattedText(typeof entry.text === 'string' ? entry.text : '', !choice, immersive || theme === 'dark' || theme === 'contrast')}
    </div>
  </article>;
}

function adventureRecentHistory(history) {
  const entries = Array.isArray(history) ? history : [];
  let start = 0;
  entries.forEach((entry, index) => {
    if (entry?.type === 'scene') start = index + 1;
    else if (entry?.type === 'choice') start = index;
  });
  return entries.slice(start);
}

function adventureBuildStoryPlainText(state, opts) {
  const st = state && typeof state === 'object' ? state : {};
  const cfg = opts && typeof opts === 'object' ? opts : {};
  const clean = (raw) => String(raw == null ? '' : raw)
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/(?<!\*)\*([^*\n]+)\*(?!\*)/g, '$1')
    .trim();
  const title = clean(cfg.title || '');
  const parts = [];
  const entries = (Array.isArray(st.history) ? st.history : []).filter(e => e && typeof e === 'object');
  let lastSceneText = '';
  entries.forEach((entry) => {
    if (entry.type === 'choice') {
      const txt = clean(entry.text);
      if (txt) parts.push('Decision: ' + txt);
    } else if (entry.type === 'scene') {
      const txt = clean(entry.text);
      if (txt) {
        lastSceneText = txt;
        parts.push(txt);
      }
    } else if (entry.type === 'feedback') {
      const debrief = entry.consequence && entry.consequence.version === 1 && typeof entry.consequence.explanation === 'string'
        ? clean(entry.consequence.explanation)
        : clean(entry.text);
      if (debrief) parts.push('Feedback: ' + debrief);
    } else if (entry.type === 'assist') {
      const txt = clean(entry.text);
      if (txt) parts.push('Guiding Hand: ' + txt);
    } else {
      const txt = clean(entry.text);
      if (txt) parts.push(txt);
    }
  });
  // Only include the currently visible scene text (never hidden future branches or unchosen option keys).
  const currentText = st.currentScene && typeof st.currentScene.text === 'string' ? clean(st.currentScene.text) : '';
  if (currentText && currentText !== lastSceneText) {
    parts.push(currentText);
  }
  if (!parts.length && typeof st.narrativeLedger === 'string' && st.narrativeLedger.trim()) {
    parts.push(clean(st.narrativeLedger));
  }
  if (!parts.length) return '';
  return (title ? title + '\n\n' : '') + parts.join('\n\n');
}

function AdventureJourneyNotebook({ history, t, theme, immersive = false, renderFormattedText }) {
  const notebookRef = React.useRef(null);
  const [expanded, setExpanded] = React.useState(false);
  const entries = (Array.isArray(history) ? history : []).filter(entry => entry && typeof entry === 'object');
  React.useEffect(() => {
    if (!entries.length) setExpanded(false);
  }, [entries.length]);
  if (!entries.length) return null;
  const label = adventureSettingsText(t, 'journal_title', 'Journey notebook');
  const decisions = entries.filter(entry => entry.type === 'choice').length;
  return <details ref={notebookRef} data-adventure-notebook style={adventureVisualTokens(theme, immersive)}
    onToggle={event => setExpanded(event.currentTarget.open)}
    onKeyDown={event => {
      if (event.key !== 'Escape' || event.defaultPrevented || !event.currentTarget.open || event.isComposing || event.nativeEvent?.isComposing || event.keyCode === 229) return;
      event.preventDefault();
      event.stopPropagation();
      event.currentTarget.open = false;
      setExpanded(false);
      event.currentTarget.querySelector('summary')?.focus();
    }}
    className="w-full max-w-4xl mx-auto rounded-2xl border border-[var(--av-line)] bg-[var(--av-surface)] text-[var(--av-ink)] min-w-0 shadow-[var(--av-shadow)]">
    <summary className="list-none cursor-pointer min-h-11 p-4 rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--av-focus)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--av-surface)] [&::-webkit-details-marker]:hidden">
      <span className="flex items-center gap-3">
        <span aria-hidden="true" className="shrink-0 w-10 h-10 rounded-xl border border-[var(--av-line)] bg-[var(--av-wash)] text-[var(--av-accent)] flex items-center justify-center"><History size={19} /></span>
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-bold">{label}</span>
          <span className="block text-xs text-[var(--av-muted)] mt-1">{adventureSettingsText(t, 'journal_decisions', 'Recorded decisions')}: <span className="tabular-nums">{decisions}</span></span>
        </span>
        <span aria-hidden="true" className="text-[var(--av-accent)] text-xl font-semibold w-5 text-center shrink-0">{expanded ? '−' : '+'}</span>
      </span>
    </summary>
    {expanded && <div className="px-4 pb-4">
      <p className="border-t border-[var(--av-line)] pt-3 pb-4 text-xs leading-relaxed text-[var(--av-muted)]">{adventureSettingsText(t, 'journal_hint', 'Follow the story, your decisions, and what changed. Use the lesson to check the feedback.')}</p>
      <ol aria-label={adventureSettingsText(t, 'journal_records', 'Story records')} className="ms-1 ps-4 border-s border-[var(--av-line)] space-y-3">
        {entries.map((entry, index) => <li key={index} className="relative min-w-0">
          <span aria-hidden="true" className="absolute -left-[21px] top-5 w-2 h-2 rounded-full bg-[var(--av-accent)]" />
          <AdventureHistoryEntry entry={entry} t={t} theme={theme} immersive={immersive} renderFormattedText={renderFormattedText} />
        </li>)}
      </ol>
      <button type="button" onClick={() => {
        if (!notebookRef.current) return;
        notebookRef.current.open = false;
        notebookRef.current.querySelector('summary')?.focus();
      }} className="mt-4 min-h-11 w-full rounded-xl border border-[var(--av-control)] bg-[var(--av-wash)] px-3 py-2 text-sm font-bold text-[var(--av-ink)] hover:bg-[var(--av-surface)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--av-focus)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--av-surface)]">
        {adventureSettingsText(t, 'journal_close', 'Close notebook')}
      </button>
    </div>}
  </details>;
}

function useAdventureDialogFocus(isOpen, dialogRef, onClose) {
  var closeHandlerRef = React.useRef(onClose);
  closeHandlerRef.current = onClose;
  React.useEffect(function () {
    if (!isOpen) return undefined;
    var dialog = dialogRef.current;
    if (!dialog) return undefined;
    var previousFocus = document.activeElement;
    var win = typeof window !== 'undefined' ? window : null;
    var trapEntry = { id: 'adventure-dialog', root: dialog, container: dialog };
    if (win) {
      if (!Array.isArray(win.__alloFocusTrapStack)) win.__alloFocusTrapStack = [];
      win.__alloFocusTrapStack.push(trapEntry);
    }
    var isTopTrap = function () {
      if (!win || !Array.isArray(win.__alloFocusTrapStack) || !win.__alloFocusTrapStack.length) return true;
      return win.__alloFocusTrapStack[win.__alloFocusTrapStack.length - 1] === trapEntry;
    };
    var getFocusable = function () {
      return Array.from(dialog.querySelectorAll('button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), summary, [tabindex]:not([tabindex="-1"])')).filter(function (el) {
        if (!el || el.closest('[hidden], [aria-hidden="true"], [inert]')) return false;
        var closedDetails = el.closest('details:not([open])');
        if (closedDetails && !(el.tagName === 'SUMMARY' && el.parentElement === closedDetails)) return false;
        if (typeof window !== 'undefined' && typeof window.getComputedStyle === 'function') {
          for (var cur = el; cur && cur !== dialog.parentElement; cur = cur.parentElement) {
            var cs = window.getComputedStyle(cur);
            if (cs && (cs.display === 'none' || cs.visibility === 'hidden')) return false;
            if (cur === dialog) break;
          }
        }
        return true;
      });
    };
    (getFocusable()[0] || dialog).focus();
    var onKeyDown = function (event) {
      if (event.defaultPrevented) return;
      if (event.__alloAdvDialogHandled) return;
      event.__alloAdvDialogHandled = true;
      if (!isTopTrap()) return;
      if (event.isComposing || (event.nativeEvent && event.nativeEvent.isComposing) || event.keyCode === 229 || event.ctrlKey || event.metaKey || event.altKey) return;
      if (event.key === 'Escape' && document.querySelector('[data-allo-reading-settings]')) return;
      try { if (event.key === 'Escape' && event.target && typeof event.target.matches === 'function' && event.target.matches('select:open')) return; } catch (_) {}
      if (event.key === 'Escape') { event.preventDefault(); closeHandlerRef.current(); return; }
      if (event.key !== 'Tab') return;
      var focusable = getFocusable();
      if (!focusable.length) { event.preventDefault(); dialog.focus(); return; }
      var first = focusable[0];
      var last = focusable[focusable.length - 1];
      if (event.shiftKey && (document.activeElement === first || document.activeElement === dialog || !dialog.contains(document.activeElement))) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && (document.activeElement === last || document.activeElement === dialog || !dialog.contains(document.activeElement))) { event.preventDefault(); first.focus(); }
    };
    var onDocKeyDown = function (event) {
      if (event.defaultPrevented) return;
      if (event.__alloAdvDialogHandled) return;
      onKeyDown(event);
    };
    dialog.addEventListener('keydown', onKeyDown);
    document.addEventListener('keydown', onDocKeyDown);
    return function () {
      dialog.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('keydown', onDocKeyDown);
      if (win && Array.isArray(win.__alloFocusTrapStack)) {
        var idx = win.__alloFocusTrapStack.lastIndexOf(trapEntry);
        if (idx !== -1) win.__alloFocusTrapStack.splice(idx, 1);
      }
      if (previousFocus && (previousFocus.isConnected === false || previousFocus === document.body || previousFocus === document.documentElement)) previousFocus = null;
      try {
        if (previousFocus && typeof previousFocus.focus === 'function') previousFocus.focus();
      } catch (_) {}
    };
  }, [isOpen, dialogRef]);
}

// Adventure free response is composition, not a transcription drill. Reuse the
// Typing Lab's five-characters-per-word convention, but keep the result local to
// the current turn and descriptive only. Pasted/dictated responses retain a word
// count while the comparative WPM value is intentionally suppressed.
function useAdventureTypingPace(enabled, text, dictationActive) {
  var startedAtRef = React.useRef(null);
  var pausedAtRef = React.useRef(null);
  var pausedMsRef = React.useRef(0);
  var assistedRef = React.useRef(null);
  var _tickState = React.useState(0);
  var tick = _tickState[0];
  var setTick = _tickState[1];

  var reset = React.useCallback(function () {
    startedAtRef.current = null;
    pausedAtRef.current = null;
    pausedMsRef.current = 0;
    assistedRef.current = null;
    setTick(function (value) { return value + 1; });
  }, []);
  var pause = React.useCallback(function () {
    if (startedAtRef.current && !pausedAtRef.current) pausedAtRef.current = Date.now();
  }, []);
  var resume = React.useCallback(function () {
    if (!startedAtRef.current || !pausedAtRef.current) return;
    pausedMsRef.current += Date.now() - pausedAtRef.current;
    pausedAtRef.current = null;
  }, []);
  var markAssisted = React.useCallback(function (kind) {
    assistedRef.current = kind || 'assisted';
    setTick(function (value) { return value + 1; });
  }, []);
  var noteChange = React.useCallback(function (nextText, nativeEvent) {
    if (!enabled) return;
    var value = String(nextText || '');
    if (!value) { reset(); return; }
    if (!startedAtRef.current) startedAtRef.current = Date.now();
    var inputType = String(nativeEvent && nativeEvent.inputType || '');
    if (dictationActive || inputType === 'insertFromDictation' || inputType === 'insertFromSpeech') {
      assistedRef.current = 'dictation';
    } else if (inputType === 'insertFromPaste' || inputType === 'insertFromDrop' || inputType === 'insertFromYank') {
      assistedRef.current = 'paste';
    }
    setTick(function (value2) { return value2 + 1; });
  }, [dictationActive, enabled, reset]);

  React.useEffect(function () {
    if (!enabled || !text) return undefined;
    var timer = setInterval(function () {
      if (assistedRef.current || pausedAtRef.current || (typeof document !== 'undefined' && document.hidden)) return;
      setTick(function (value) { return value + 1; });
    }, 1000);
    return function () { clearInterval(timer); };
  }, [enabled, text]);
  React.useEffect(function () {
    if (!enabled || !text) reset();
  }, [enabled, text, reset]);
  React.useEffect(function () {
    if (!enabled) return undefined;
    var onVisibility = function () { if (document.hidden) pause(); else resume(); };
    document.addEventListener('visibilitychange', onVisibility);
    return function () { document.removeEventListener('visibilitychange', onVisibility); };
  }, [enabled, pause, resume]);

  var now = Date.now();
  var activeMs = startedAtRef.current
    ? Math.max(0, now - startedAtRef.current - pausedMsRef.current - (pausedAtRef.current ? now - pausedAtRef.current : 0))
    : 0;
  var charCount = Array.from(String(text || '')).length;
  var wordCount = String(text || '').trim() ? String(text).trim().split(/\s+/).length : 0;
  var wpm = activeMs > 0 && charCount > 0 ? Math.round((charCount / 5) / (activeMs / 60000)) : 0;
  void tick;
  return {
    activeMs: activeMs,
    assisted: assistedRef.current,
    markAssisted: markAssisted,
    noteChange: noteChange,
    pause: pause,
    resume: resume,
    wordCount: wordCount,
    wpm: wpm
  };
}

function AdventureFluencyPractice(props) {
  var open = props.open;
  var t = props.t;
  var rawSceneText = String(props.sceneText || '').trim();
  var sceneText = rawSceneText
    .replace(/^\s{0,3}#{1,6}\s+/gm, '')
    .replace(/^\s*>\s?/gm, '')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[*_`~]/g, '')
    .replace(/^\s*(?:Narrator|AI|Scene)\s*:\s*/i, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
  var dialogRef = React.useRef(null);
  var recorderRef = React.useRef(null);
  var streamRef = React.useRef(null);
  var chunksRef = React.useRef([]);
  var passageRef = React.useRef(null);
  var runIdRef = React.useRef(0);
  var stopAndAnalyzeRef = React.useRef(null);
  var _statusState = React.useState('idle');
  var status = _statusState[0];
  var setStatus = _statusState[1];
  var _elapsedState = React.useState(0);
  var elapsedSeconds = _elapsedState[0];
  var setElapsedSeconds = _elapsedState[1];
  var _resultState = React.useState(null);
  var result = _resultState[0];
  var setResult = _resultState[1];
  var _errorState = React.useState('');
  var error = _errorState[0];
  var setError = _errorState[1];
  var _cloudState = React.useState(false);
  var allowCloud = _cloudState[0];
  var setAllowCloud = _cloudState[1];
  var _aiRevState = React.useState(0);
  var setAiRev = _aiRevState[1];
  React.useEffect(function () {
    if (typeof window === 'undefined' || typeof window.addEventListener !== 'function') return undefined;
    var onAiChange = function () { setAiRev(function (n) { return n + 1; }); };
    var evts = ['alloflow:ai-config-changed', 'alloflow:student-ai-config-changed', 'alloflow:ai-key-lock-changed', 'storage'];
    evts.forEach(function (ev) { window.addEventListener(ev, onAiChange); });
    return function () { evts.forEach(function (ev) { window.removeEventListener(ev, onAiChange); }); };
  }, []);
  // Gate on the host's audio function itself, as the Fluency module does. Any other
  // function standing in for it would let a blocked audio path look usable.
  var cloudAudioReady = _aiUsable('audio', typeof window !== 'undefined' ? window.callGeminiAudio : null);
  var _savedState = React.useState(false);
  var saved = _savedState[0];
  var setSaved = _savedState[1];

  var stopTracks = React.useCallback(function () {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(function (track) { try { track.stop(); } catch (_) {} });
      streamRef.current = null;
    }
  }, []);
  var closePractice = React.useCallback(function () {
    runIdRef.current += 1;
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      try { recorderRef.current.onstop = null; recorderRef.current.onerror = null; recorderRef.current.stop(); } catch (_) {}
    }
    recorderRef.current = null;
    stopTracks();
    setStatus('idle');
    setElapsedSeconds(0);
    setResult(null);
    setError('');
    setSaved(false);
    props.onClose();
  }, [props.onClose, stopTracks]);
  useAdventureDialogFocus(open, dialogRef, closePractice);
  React.useEffect(function () {
    return function () {
      runIdRef.current += 1;
      if (recorderRef.current && recorderRef.current.state !== 'inactive') {
        try { recorderRef.current.onstop = null; recorderRef.current.onerror = null; recorderRef.current.stop(); } catch (_) {}
      }
      recorderRef.current = null;
      stopTracks();
    };
  }, [stopTracks]);
  React.useEffect(function () {
    if (!open) return;
    runIdRef.current += 1;
    setStatus('idle');
    setElapsedSeconds(0);
    setResult(null);
    setError('');
    setSaved(false);
    setAllowCloud(false);
  }, [open, props.sceneId]);
  React.useEffect(function () {
    if (status !== 'recording') {
      setElapsedSeconds(0);
      return undefined;
    }
    var timer = setInterval(function () {
      var started = passageRef.current ? passageRef.current.startedAt : Date.now();
      var secs = Math.max(0, Math.floor((Date.now() - started) / 1000));
      setElapsedSeconds(secs);
      if (secs >= 180 && stopAndAnalyzeRef.current) {
        clearInterval(timer);
        stopAndAnalyzeRef.current();
      }
    }, 500);
    return function () { clearInterval(timer); };
  }, [status]);

  var blobToBase64 = function (blob) {
    return new Promise(function (resolve, reject) {
      var reader = new FileReader();
      reader.onloadend = function () { resolve(String(reader.result || '').split(',')[1] || ''); };
      reader.onerror = function () { reject(reader.error || new Error('Could not read the recording.')); };
      reader.readAsDataURL(blob);
    });
  };
  var startRecording = async function () {
    var runId = ++runIdRef.current;
    setError('');
    setResult(null);
    setSaved(false);
    if (!sceneText) { setError(t('adventure.fluency_no_scene') || 'There is no scene passage to read yet.'); return; }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || typeof MediaRecorder === 'undefined') {
      setError(t('adventure.fluency_microphone_unavailable') || 'Microphone recording is not available in this browser.');
      return;
    }
    try {
      if (typeof props.stopPlayback === 'function') props.stopPlayback();
      var stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (runIdRef.current !== runId) {
        stream.getTracks().forEach(function (track) { try { track.stop(); } catch (_) {} });
        return;
      }
      streamRef.current = stream;
      var mimeCandidates = ['audio/webm;codecs=opus', 'audio/webm', 'audio/ogg;codecs=opus'];
      var mimeType = mimeCandidates.find(function (candidate) { return !MediaRecorder.isTypeSupported || MediaRecorder.isTypeSupported(candidate); }) || '';
      var recorder = mimeType ? new MediaRecorder(stream, { mimeType: mimeType }) : new MediaRecorder(stream);
      chunksRef.current = [];
      recorder.ondataavailable = function (event) { if (event.data && event.data.size > 0) chunksRef.current.push(event.data); };
      recorderRef.current = recorder;
      passageRef.current = {
        text: sceneText,
        sceneId: props.sceneId,
        turnCount: props.turnCount,
        language: props.language,
        startedAt: Date.now()
      };
      recorder.start();
      setStatus('recording');
    } catch (recordingError) {
      stopTracks();
      if (runIdRef.current === runId) {
        setError(t('errors.microphone_access_denied') || 'Microphone access was denied or unavailable.');
        setStatus('idle');
      }
    }
  };
  var cancelProcessing = function () {
    runIdRef.current += 1;
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      try { recorderRef.current.onstop = null; recorderRef.current.onerror = null; recorderRef.current.stop(); } catch (_) {}
    }
    recorderRef.current = null;
    stopTracks();
    setStatus('idle');
    setError('');
  };
  var stopAndAnalyze = async function () {
    var recorder = recorderRef.current;
    if (!recorder || recorder.state === 'inactive') return;
    var runId = ++runIdRef.current;
    setStatus('processing');
    setError('');
    try {
      var blob = await new Promise(function (resolve, reject) {
        recorder.onstop = function () {
          var type = recorder.mimeType || 'audio/webm';
          resolve(new Blob(chunksRef.current, { type: type }));
        };
        recorder.onerror = function (event) { reject(event.error || new Error('Recording failed.')); };
        recorder.stop();
      });
      stopTracks();
      recorderRef.current = null;
      if (runIdRef.current !== runId) return;
      var captured = passageRef.current;
      var durationMs = Date.now() - captured.startedAt;
      if (!blob || blob.size === 0 || durationMs < 350) {
        setError(t('adventure.fluency_too_short') || 'Recording was too short or empty. Please read the passage aloud and try again.');
        setStatus('idle');
        return;
      }
      var durationSeconds = Math.max(1, durationMs / 1000);
      var audioBase64 = await blobToBase64(blob);
      if (runIdRef.current !== runId) return;
      var fluency = window.AlloModules && window.AlloModules.Fluency;
      if (!fluency) throw new Error(t('adventure.fluency_engine_unavailable') || 'Reading analysis is still loading. Please try again.');
      var analysis = null;
      if (typeof fluency.analyzeFluencyLocal === 'function') {
        analysis = await fluency.analyzeFluencyLocal(audioBase64, blob.type || 'audio/webm', captured.text, { language: captured.language });
      }
      if (runIdRef.current !== runId) return;
      if (!analysis && allowCloud && cloudAudioReady && typeof fluency.analyzeFluencyWithGemini === 'function') {
        analysis = await fluency.analyzeFluencyWithGemini(audioBase64, blob.type || 'audio/webm', captured.text);
      }
      if (runIdRef.current !== runId) return;
      if (!analysis || !Array.isArray(analysis.wordData)) {
        throw new Error(allowCloud
          ? (t('adventure.fluency_analysis_failed') || 'The reading could not be analyzed. Your recording was not saved.')
          : (t('adventure.fluency_local_unavailable') || 'On-device analysis is unavailable. Enable cloud analysis to use Google Gemini, or try again on a School Box device.'));
      }
      var passageMetadata = typeof fluency.createFluencyPassageMetadata === 'function'
        ? fluency.createFluencyPassageMetadata(captured.text, {
            passageId: 'adventure-' + String(captured.sceneId || captured.turnCount || Date.now()),
            title: (t('adventure.scene_title', { turn: String(captured.turnCount || '') }) || 'Adventure scene {turn}').replace('{turn}', String(captured.turnCount || '')).trim(),
            grade: props.gradeLevel,
            language: captured.language,
            calibrated: false
          })
        : { passageId: 'adventure-' + String(captured.sceneId || captured.turnCount || Date.now()), calibrated: false };
      var totalWords = passageMetadata.wordCount || captured.text.split(/\s+/).filter(Boolean).length;
      var metrics = fluency.calculateLocalFluencyMetrics(analysis.wordData, durationSeconds, totalWords, analysis.insertions || []);
      var recordId = 'adventure-fluency-' + Date.now().toString(36);
      setResult({
        recordId: recordId,
        timestamp: new Date().toISOString(),
        sourceKind: 'adventure-scene',
        sourceText: captured.text,
        sceneId: captured.sceneId,
        turnCount: captured.turnCount,
        audioBase64: audioBase64,
        mimeType: blob.type || 'audio/webm',
        durationSeconds: durationSeconds,
        passageMetadata: passageMetadata,
        wordData: analysis.wordData,
        insertions: analysis.insertions || [],
        feedback: analysis.feedback || '',
        confidence: analysis.confidence || null,
        prosody: analysis.prosody || null,
        method: analysis.method || 'cloud-ai',
        accuracy: metrics.accuracy,
        wcpm: metrics.wcpm,
        correctWords: metrics.correctWords,
        metrics: Object.assign({}, metrics, { durationSeconds: durationSeconds, totalWords: totalWords })
      });
      setStatus('complete');
    } catch (analysisError) {
      stopTracks();
      recorderRef.current = null;
      if (runIdRef.current !== runId) return;
      setError(analysisError && analysisError.message ? analysisError.message : (t('adventure.fluency_analysis_failed') || 'The reading could not be analyzed.'));
      setStatus('idle');
    }
  };
  stopAndAnalyzeRef.current = stopAndAnalyze;
  var saveResult = async function () {
    if (!result || typeof props.onSave !== 'function' || saved) return;
    try {
      await props.onSave(result);
      setSaved(true);
    } catch (saveError) {
      setError(saveError && saveError.message ? saveError.message : (t('adventure.fluency_save_failed') || 'The reading result could not be saved.'));
    }
  };
  if (!open) return null;
  var formatTimer = function (sec) {
    var m = Math.floor(sec / 60);
    var s = sec % 60;
    return m + ':' + (s < 10 ? '0' : '') + s;
  };
  return (
    <div role="presentation" className="no-print print:hidden fixed inset-0 z-[260] flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-3" onMouseDown={(event) => { if (event.target === event.currentTarget && status !== 'recording' && status !== 'processing') closePractice(); }}>
      <div ref={dialogRef} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="adventure-fluency-title" aria-describedby="adventure-fluency-description" style={adventureVisualTokens(props.theme)} className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border-2 border-[var(--av-line)] bg-[var(--av-surface)] text-[var(--av-ink)] p-5 shadow-2xl focus-visible:ring-2 focus-visible:ring-[var(--av-focus)]">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="adventure-fluency-title" className="text-xl font-black text-[var(--av-ink)] flex items-center gap-2"><Mic size={20} aria-hidden="true"/> {t('adventure.fluency_title') || 'Practice reading this scene'}</h2>
            <p id="adventure-fluency-description" className="mt-1 text-sm text-[var(--av-muted)]">{t('adventure.fluency_description') || 'Read the AI narrator\u2019s passage aloud. Results are descriptive practice only, not a benchmark score.'}</p>
          </div>
          <button type="button" onClick={closePractice} className="min-w-11 min-h-11 rounded-full p-2 text-[var(--av-ink)] hover:bg-[var(--av-wash)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--av-focus)]" aria-label={t('common.close') || 'Close'}><X size={20} aria-hidden="true"/></button>
        </div>
        <div tabIndex={0} role="region" aria-label={t('adventure.fluency_passage_label') || 'Scene reading passage'} className="mt-4 max-h-56 overflow-y-auto rounded-xl border border-[var(--av-line)] bg-[var(--av-wash)] p-4 text-sm font-medium leading-relaxed whitespace-pre-line text-[var(--av-ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--av-focus)]">{sceneText}</div>
        <label className="mt-4 flex min-h-11 items-start gap-3 rounded-xl border border-[var(--av-line)] bg-[var(--av-wash)] p-3 text-sm text-[var(--av-muted)]">
          <input type="checkbox" checked={allowCloud && cloudAudioReady} disabled={status === 'recording' || status === 'processing' || !cloudAudioReady} onChange={(event) => setAllowCloud(event.target.checked)} className="mt-0.5 h-5 w-5 shrink-0 rounded text-[var(--av-accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--av-focus)] focus-visible:ring-offset-1"/>
          <span><strong className="block text-[var(--av-ink)]">{t('adventure.fluency_cloud_label') || 'Allow cloud analysis if on-device analysis is unavailable'}</strong>{t('adventure.fluency_cloud_desc') || 'When enabled, this recording may be sent to Google Gemini for word-by-word analysis. The recording is not saved unless you choose Save below.'}{!cloudAudioReady && <span className="mt-1 block text-xs font-semibold text-amber-800">{t('adventure.fluency_cloud_unavailable') || 'Cloud analysis is unavailable right now because AI audio is off or not configured. On-device reading practice still works.'}</span>}</span>
        </label>
        {error && <div role="alert" className="mt-4 rounded-xl border border-red-400 bg-red-50 p-3 text-sm font-bold text-red-900">{error}</div>}
        {status === 'complete' && result && (
          <div className="mt-4 rounded-xl border border-[var(--av-line)] bg-[var(--av-wash)] p-4">
            <div className="grid grid-cols-2 gap-3 text-center">
              <div className="rounded-xl border border-[var(--av-line)] bg-[var(--av-surface)] p-3 shadow-sm"><div className="text-3xl font-black text-[var(--av-accent)]">{result.wcpm}</div><div className="text-xs font-bold uppercase tracking-wide text-[var(--av-muted)]">{t('fluency.wcpm_label') || 'Words correct per minute'}</div></div>
              <div className="rounded-xl border border-[var(--av-line)] bg-[var(--av-surface)] p-3 shadow-sm"><div className="text-3xl font-black text-[var(--av-accent)]">{result.accuracy}%</div><div className="text-xs font-bold uppercase tracking-wide text-[var(--av-muted)]">{t('fluency.accuracy_score') || 'Accuracy'}</div></div>
            </div>
            <p className="mt-3 text-xs font-bold text-[var(--av-ink)]">{t('adventure.fluency_descriptive_note') || 'Adventure passages are AI-generated and uncalibrated. Use this result for practice and reflection only.'}</p>
            {result.feedback && <p className="mt-2 text-sm text-[var(--av-muted)]">{result.feedback}</p>}
          </div>
        )}
        <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
          {status === 'recording' ? (
            <div className="flex flex-wrap items-center justify-center gap-3">
              <span role="timer" aria-live="off" className="rounded-lg border border-[var(--av-line)] bg-[var(--av-wash)] px-3 py-2 text-xs font-black tabular-nums text-[var(--av-ink)]">{formatTimer(elapsedSeconds)} / 3:00</span>
              <button type="button" onClick={stopAndAnalyze} className="min-h-11 rounded-xl bg-red-700 px-5 py-3 font-black text-white hover:bg-red-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-700 focus-visible:ring-offset-2"><span aria-hidden="true">{'\u25A0'}</span> {t('fluency.stop_recording') || 'Stop and analyze'}</button>
            </div>
          ) : status === 'processing' ? (
            <div className="flex flex-wrap items-center justify-center gap-2">
              <div role="status" aria-live="polite" aria-busy="true" className="min-h-11 rounded-xl border border-[var(--av-line)] bg-[var(--av-wash)] px-5 py-3 font-black text-[var(--av-ink)]"><RefreshCw size={16} className="me-2 inline animate-spin motion-reduce:animate-none" aria-hidden="true"/> {t('fluency.processing') || 'Analyzing reading...'}</div>
              <button type="button" onClick={cancelProcessing} className="min-h-11 rounded-xl border border-[var(--av-line)] bg-[var(--av-surface)] px-4 py-3 font-bold text-[var(--av-ink)] hover:bg-[var(--av-wash)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--av-focus)]">{t('common.cancel') || 'Cancel'}</button>
            </div>
          ) : (
            <button type="button" onClick={startRecording} className="min-h-11 rounded-xl bg-rose-700 px-5 py-3 font-black text-white hover:bg-rose-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-700 focus-visible:ring-offset-2"><Mic size={16} className="me-2 inline" aria-hidden="true"/> {status === 'complete' ? (t('adventure.fluency_try_again') || 'Try again') : (t('fluency.start_recording') || 'Start recording')}</button>
          )}
          {status === 'complete' && result && (
            <button type="button" onClick={saveResult} disabled={saved} className="min-h-11 rounded-xl border-2 border-[var(--av-accent)] bg-[var(--av-surface)] px-5 py-3 font-black text-[var(--av-accent)] hover:bg-[var(--av-wash)] disabled:cursor-default disabled:opacity-70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--av-focus)] focus-visible:ring-offset-2">{saved ? (t('adventure.fluency_saved') || 'Saved to reading history') : (t('adventure.fluency_save') || 'Save to reading history')}</button>
          )}
        </div>
        {saved && <p data-adventure-fluency-saved="true" role="status" aria-live="polite" className="mt-3 text-center text-xs font-bold text-[var(--av-accent)]"><span aria-hidden="true">✓ </span>{t('adventure.fluency_saved') || 'Saved to reading history'}</p>}
      </div>
    </div>
  );
}

function _ensureAdventureViewA11yCss() {
  if (typeof document === 'undefined' || !document.head || typeof document.getElementById !== 'function' || typeof document.createElement !== 'function') return;
  if (document.getElementById('allo-adventure-view-a11y-css')) return;
  const style = document.createElement('style');
  style.id = 'allo-adventure-view-a11y-css';
  style.textContent =
    '[data-av-inset-row="true"]{inset-inline-start:.75rem;inset-inline-end:.75rem}' +
    '@media (min-width:640px){[data-av-inset-row="true"]{inset-inline-start:1rem;inset-inline-end:1rem}[data-av-sm-start="4"]{inset-inline-start:1rem;inset-inline-end:auto}[data-av-sm-end="3"]{inset-inline-end:.75rem;inset-inline-start:auto}}' +
    '[data-adventure-view] button,[data-adventure-view] a,[data-adventure-view] summary,[data-adventure-view] [role="button"],[data-adventure-view] input,[data-adventure-view] select,[data-adventure-view] textarea{touch-action:manipulation}' +
    '[data-adventure-view] :focus-visible{outline:2px solid var(--av-focus,#4338ca);outline-offset:2px}' +
    '@media (forced-colors: active){[data-adventure-view] :focus-visible{outline:2px solid Highlight !important;outline-offset:2px !important}}' +
    '@media (prefers-reduced-motion: reduce){[data-adventure-view],[data-adventure-view] *{animation-duration:0.001ms !important;animation-iteration-count:1 !important;transition-duration:0.001ms !important;scroll-behavior:auto !important}}' +
    '@media screen{' +
    ':is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-adventure-view] :focus-visible{outline:3px solid #93c5fd!important;outline-offset:2px!important}' +
    ':is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-adventure-view] button:disabled{background-color:#0f172a!important;border:1px dashed #64748b!important;color:#94a3b8!important;opacity:1!important}' +
    ':is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-adventure-view] button:disabled *{color:#94a3b8!important}' +
    ':is(.theme-contrast,[data-reading-theme="highContrast"]) [data-adventure-view] :focus-visible{outline:3px solid #ffff00!important;outline-offset:2px!important}' +
    ':is(.theme-contrast,[data-reading-theme="highContrast"]) [data-adventure-view] button:hover:not(:disabled){background-color:#ffff00!important;border-color:#ffff00!important;color:#000000!important}' +
    ':is(.theme-contrast,[data-reading-theme="highContrast"]) [data-adventure-view] button:hover:not(:disabled) *{color:#000000!important}' +
    ':is(.theme-contrast,[data-reading-theme="highContrast"]) [data-adventure-view] button:disabled{background-color:#000000!important;border:2px dashed #94a3b8!important;color:#cbd5e1!important;opacity:1!important}' +
    ':is(.theme-contrast,[data-reading-theme="highContrast"]) [data-adventure-view] button:disabled *{color:#cbd5e1!important}' +
    '}';
  document.head.appendChild(style);
}
try { _ensureAdventureViewA11yCss(); } catch (_) {}

function AdventureView(props) {
  React.useEffect(() => { _ensureAdventureViewA11yCss(); }, []);
  const [showFullIllustration, setShowFullIllustration] = React.useState(false);
  const [showOfflinePanel, setShowOfflinePanel] = React.useState(false);
  const [showStudentStoryPanel, setShowStudentStoryPanel] = React.useState(false);
  const [confirmRestart, setConfirmRestart] = React.useState(false);
  const adventureRootRef = React.useRef(null);
  const advMountedRef = React.useRef(true);
  const [storyCopied, setStoryCopied] = React.useState(false);
  const [storyCopySrStatus, setStoryCopySrStatus] = React.useState('');
  const storyCopyTimerRef = React.useRef(null);
  const choiceShortcutRef = React.useRef(null);
  React.useEffect(() => {
    advMountedRef.current = true;
    return () => {
      advMountedRef.current = false;
      if (storyCopyTimerRef.current) {
        clearTimeout(storyCopyTimerRef.current);
        storyCopyTimerRef.current = null;
      }
    };
  }, []);
  // "Full illustration" opens the scene art at viewport size (2026-09-14). It used to swap
  // object-fit at the same fixed height, which barely changed anything on screen.
  // Immersive reader: the decision debrief can be dismissed per feedback entry (index into
  // history); a new debrief shows again.
  const [dismissedDebriefIndex, setDismissedDebriefIndex] = React.useState(-1);
  const [, setAdvAiStateRev] = React.useState(0);
  React.useEffect(() => {
    if (typeof window === 'undefined' || typeof window.addEventListener !== 'function') return undefined;
    const onAiChange = () => setAdvAiStateRev(n => n + 1);
    const evts = ['alloflow:ai-config-changed', 'alloflow:student-ai-config-changed', 'alloflow:ai-key-lock-changed', 'storage'];
    evts.forEach(ev => window.addEventListener(ev, onAiChange));
    return () => evts.forEach(ev => window.removeEventListener(ev, onAiChange));
  }, []);
  const fullIllustrationButtonRef = React.useRef(null);
  const fullIllustrationCloseRef = React.useRef(null);
  const closeFullIllustration = React.useCallback(() => {
    setShowFullIllustration(false);
    try {
      const btn = fullIllustrationButtonRef.current;
      if (btn && btn.isConnected !== false) btn.focus({ preventScroll: true });
    } catch (_) {}
  }, []);
  React.useEffect(() => {
    if (!showFullIllustration) return undefined;
    const win = typeof window !== 'undefined' ? window : null;
    const trapEntry = { id: 'adventure-full-illustration', get root() { return fullIllustrationCloseRef.current; } };
    if (win) {
      if (!Array.isArray(win.__alloFocusTrapStack)) win.__alloFocusTrapStack = [];
      win.__alloFocusTrapStack.push(trapEntry);
    }
    const isTopTrap = () => !win || !Array.isArray(win.__alloFocusTrapStack) || !win.__alloFocusTrapStack.length
      || win.__alloFocusTrapStack[win.__alloFocusTrapStack.length - 1] === trapEntry;
    try { fullIllustrationCloseRef.current?.focus({ preventScroll: true }); } catch (_) {}
    const onKey = (event) => {
      if (event.defaultPrevented) return;
      if (!isTopTrap()) return;
      if (event.isComposing || (event.nativeEvent && event.nativeEvent.isComposing) || event.keyCode === 229 || event.ctrlKey || event.metaKey || event.altKey) return;
      if (event.key === 'Escape') {
        if (document.querySelector('[data-allo-reading-settings]')) return;
        try { if (event.target && typeof event.target.matches === 'function' && event.target.matches('select:open')) return; } catch (_) {}
        event.preventDefault();
        event.stopPropagation();
        closeFullIllustration();
      } else if (event.key === 'Tab') {
        event.preventDefault();
        try { fullIllustrationCloseRef.current?.focus({ preventScroll: true }); } catch (_) {}
      }
    };
    document.addEventListener('keydown', onKey, true);
    return () => {
      document.removeEventListener('keydown', onKey, true);
      if (win && Array.isArray(win.__alloFocusTrapStack)) {
        const idx = win.__alloFocusTrapStack.lastIndexOf(trapEntry);
        if (idx !== -1) win.__alloFocusTrapStack.splice(idx, 1);
      }
    };
  }, [showFullIllustration, closeFullIllustration]);
  // State (object-bundle)
  var adventureState = props.adventureState;
  var setAdventureState = props.setAdventureState;
  var episodeLimit = Object.prototype.hasOwnProperty.call(adventureState, 'episodeTurnLimit') ? adventureState.episodeTurnLimit : (adventureState.enableAutoClimax ? null : Math.max(3, Math.min(50, Number(adventureState.climaxMinTurns) || 20)));
  var glossLanguage = window.AlloModules?.AdventureHandlers?.adventureGlossLanguage?.(props) || 'English';
  // State reads
  var t = props.t;
  var globalPoints = props.globalPoints;
  var soundEnabled = props.soundEnabled;
  var activeView = props.activeView;
  var showLedger = props.showLedger;
  var isProcessing = props.isProcessing;
  var adventureImageSize = props.adventureImageSize;
  var adventureAutoRead = props.adventureAutoRead;
  var adventureTypingPaceEnabled = props.adventureTypingPaceEnabled;
  var adventureFluencyEnabled = props.adventureFluencyEnabled;
  var isDictationMode = props.isDictationMode;
  var adventureTextInput = props.adventureTextInput;
  var adventureInputMode = props.adventureInputMode;
  var isSocialStoryMode = props.isSocialStoryMode;
  var adventureArtStyle = props.adventureArtStyle;
  var adventureCustomArtStyle = props.adventureCustomArtStyle;
  var universalImageStyle = props.universalImageStyle;
  var useLowQualityVisuals = props.useLowQualityVisuals;
  var enableFactionResources = props.enableFactionResources;
  var isZenMode = props.isZenMode;
  var showNewGameSetup = props.showNewGameSetup;
  var hasSavedAdventure = props.hasSavedAdventure;
  var isEditingOptions = props.isEditingOptions;
  var editingOptionsBuffer = props.editingOptionsBuffer;
  var adventureChanceMode = props.adventureChanceMode;
  var isAdventureStoryMode = props.isAdventureStoryMode;
  var adventureConsistentCharacters = props.adventureConsistentCharacters;
  var adventureFreeResponseEnabled = props.adventureFreeResponseEnabled;
  var adventureDifficulty = props.adventureDifficulty;
  var adventureLanguageMode = props.adventureLanguageMode;
  var selectedLanguages = props.selectedLanguages;
  var adventureCustomInstructions = props.adventureCustomInstructions;
  var isTeacherMode = props.isTeacherMode;
  var studentProjectSettings = props.studentProjectSettings;
  var failedAdventureAction = props.failedAdventureAction;
  var selectedInventoryItem = props.selectedInventoryItem;
  var showImmersiveInventory = props.showImmersiveInventory;
  var immersiveHideUI = props.immersiveHideUI;
  var immersiveShowChoices = props.immersiveShowChoices;
  var sessionData = props.sessionData;
  var currentUserUid = props.currentUserUid;
  var activeSessionCode = props.activeSessionCode;
  var isPlaying = props.isPlaying;
  var playbackState = props.playbackState;
  var playingContentId = props.playingContentId;
  var theme = props.theme;
  var STYLE_IMAGE_PIXELATED = props.STYLE_IMAGE_PIXELATED;
  // Refs
  var adventureScrollRef = props.adventureScrollRef;
  var adventureInputRef = props.adventureInputRef;
  // Setters
  var setAdventureInputMode = props.setAdventureInputMode;
  var setAdventureDifficulty = props.setAdventureDifficulty;
  var setAdventureLanguageMode = props.setAdventureLanguageMode;
  var setAdventureFreeResponseEnabled = props.setAdventureFreeResponseEnabled;
  var setAdventureChanceMode = props.setAdventureChanceMode;
  var setIsAdventureStoryMode = props.setIsAdventureStoryMode;
  var setAdventureConsistentCharacters = props.setAdventureConsistentCharacters;
  var setAdventureArtStyle = props.setAdventureArtStyle;
  var setAdventureCustomArtStyle = props.setAdventureCustomArtStyle;
  var setUseLowQualityVisuals = props.setUseLowQualityVisuals;
  var setEnableFactionResources = props.setEnableFactionResources;
  var setAdventureCustomInstructions = props.setAdventureCustomInstructions;
  var setAdventureTextInput = props.setAdventureTextInput;
  var setIsDictationMode = props.setIsDictationMode;
  var setSelectedInventoryItem = props.setSelectedInventoryItem;
  var setShowImmersiveInventory = props.setShowImmersiveInventory;
  var setShowLedger = props.setShowLedger;
  var setShowStorybookExportModal = props.setShowStorybookExportModal;
  var setAdventureImageSize = props.setAdventureImageSize;
  var setAdventureAutoRead = props.setAdventureAutoRead;
  var setAdventureTypingPaceEnabled = props.setAdventureTypingPaceEnabled;
  var setAdventureFluencyEnabled = props.setAdventureFluencyEnabled;
  // Handlers (lifted in this session's prep + existing)
  var handleToggleAdventureImmersive = props.handleToggleAdventureImmersive;
  var handleExitAdventureImmersive = props.handleExitAdventureImmersive;
  var handleSetEnableAutoClimax = props.handleSetEnableAutoClimax;
  var handleSetClimaxMinTurns = props.handleSetClimaxMinTurns;
  var handleAddOptionSlot = props.handleAddOptionSlot;
  var handleAdventureChoice = props.handleAdventureChoice;
  var handleAdventureCrashRecovery = props.handleAdventureCrashRecovery;
  var handleAdventureTextSubmit = props.handleAdventureTextSubmit;
  var handleAdventureContinueFromReview = props.handleAdventureContinueFromReview;
  var [checkedMoves, setCheckedMoves] = React.useState({});
  var [sourceFilter, setSourceFilter] = React.useState('');
  var [eliminatedOptions, setEliminatedOptions] = React.useState({});
  var [showTeacherChoiceKey, setShowTeacherChoiceKey] = React.useState(false);
  var [showAnchorHint, setShowAnchorHint] = React.useState(false);
  React.useEffect(() => {
    setCheckedMoves({});
    setSourceFilter('');
    setEliminatedOptions({});
    setShowTeacherChoiceKey(false);
    setShowAnchorHint(false);
  }, [adventureState.turnCount]);
  var toggleEliminateOption = function (idx) {
    setEliminatedOptions(function (prev) {
      var next = Object.assign({}, prev);
      next[idx] = !prev[idx];
      return next;
    });
  };
  var handleBroadcastOptions = props.handleBroadcastOptions;
  var handleCloseShop = props.handleCloseShop;
  var handleOptionBufferChange = props.handleOptionBufferChange;
  var handleRemoveOptionSlot = props.handleRemoveOptionSlot;
  var handleResumeAdventure = props.handleResumeAdventure;
  var handleRetryAdventureTurn = props.handleRetryAdventureTurn;
  var handleSelectInventoryItem = props.handleSelectInventoryItem;
  var handleSetIsEditingOptionsToFalse = props.handleSetIsEditingOptionsToFalse;
  var handleSetIsZenModeToTrue = props.handleSetIsZenModeToTrue;
  var handleSetSelectedInventoryItemToNull = props.handleSetSelectedInventoryItemToNull;
  var handleSetShowLedgerToFalse = props.handleSetShowLedgerToFalse;
  var handleSetShowLedgerToTrue = props.handleSetShowLedgerToTrue;
  var handleSetShowNewGameSetupToFalse = props.handleSetShowNewGameSetupToFalse;
  var handleSetShowNewGameSetupToTrue = props.handleSetShowNewGameSetupToTrue;
  var handleSetShowStorybookExportModalToTrue = props.handleSetShowStorybookExportModalToTrue;
  var handleShopPurchase = props.handleShopPurchase;
  var handleSpeak = props.handleSpeak;
  var prewarmAdventureAudio = props.prewarmAdventureAudio;   // scene TTS pre-warm (2026-07-16)
  var handleAdventureHint = props.handleAdventureHint;       // once-per-scene free-response Strategy Hint
  var handleStartAdventure = props.handleStartAdventure;
  var handleStartOptionEdit = props.handleStartOptionEdit;
  var handleStartSequel = props.handleStartSequel;
  var handleToggleImmersiveHideUI = props.handleToggleImmersiveHideUI;
  var handleToggleImmersiveShowChoices = props.handleToggleImmersiveShowChoices;
  var handleUseItem = props.handleUseItem;
  var toggleDemocracyMode = props.toggleDemocracyMode;
  var openAdventureActionVote = props.openAdventureActionVote;
  var studentAiAllowed = props.studentAiAllowed !== false;
  var p2pAdventureProposals = Array.isArray(props.p2pAdventureProposals) ? props.p2pAdventureProposals : [];
  var p2pAdventureBallot = props.p2pAdventureBallot && typeof props.p2pAdventureBallot === 'object' ? props.p2pAdventureBallot : null;
  var p2pAdventureBallotVotes = props.p2pAdventureBallotVotes && typeof props.p2pAdventureBallotVotes === 'object' ? props.p2pAdventureBallotVotes : {};
  var onSubmitP2pProposal = typeof props.onSubmitP2pProposal === 'function' ? props.onSubmitP2pProposal : null;
  var onLaunchP2pBallot = typeof props.onLaunchP2pBallot === 'function' ? props.onLaunchP2pBallot : null;
  var onSubmitP2pBallotVote = typeof props.onSubmitP2pBallotVote === 'function' ? props.onSubmitP2pBallotVote : null;
  var onCloseP2pBallot = typeof props.onCloseP2pBallot === 'function' ? props.onCloseP2pBallot : null;
  var onClearP2pProposals = typeof props.onClearP2pProposals === 'function' ? props.onClearP2pProposals : null;
  var onApplyP2pAction = typeof props.onApplyP2pAction === 'function' ? props.onApplyP2pAction : null;
  // Pure helpers
  var bionicOn = (typeof window !== 'undefined' && typeof window.__alloUseBionic === 'function') ? window.__alloUseBionic() : false;
  var bt = function (s) { return (bionicOn && typeof s === 'string' && typeof window !== 'undefined' && typeof window.__alloBionicReact === 'function') ? window.__alloBionicReact(s) : s; };
  var renderFormattedText = props.renderFormattedText;
  var formatInteractiveText = props.formatInteractiveText;
  var splitTextToSentences = props.splitTextToSentences;
  var stopPlayback = props.stopPlayback;
  var saveAdventureFluencyResult = props.saveAdventureFluencyResult;
  var executeStartAdventure = props.executeStartAdventure;
  var adventureEffects = props.adventureEffects;
  // Components
  var ErrorBoundary = props.ErrorBoundary;
  var AdventureAmbience = props.AdventureAmbience;
  var AdventureAudioControls = props.AdventureAudioControls || (typeof window !== 'undefined' && window.AlloModules && window.AlloModules.AdventureAudioControls);
  var AdventureShop = props.AdventureShop;
  var AnimatedNumber = props.AnimatedNumber;
  var ClimaxProgressBar = props.ClimaxProgressBar;
  var ConfettiExplosion = props.ConfettiExplosion;
  var InventoryGrid = props.InventoryGrid;
  var flowRef = React.useRef(null);
  var priorSceneRef = React.useRef(adventureState.currentScene);
  var priorEndingRef = React.useRef(adventureState.isGameOver);
  var [statusToolsOpen, setStatusToolsOpen] = React.useState(adventureInputMode === 'system' || adventureInputMode === 'debate');
  React.useEffect(() => { setStatusToolsOpen(adventureInputMode === 'system' || adventureInputMode === 'debate'); }, [adventureInputMode]);
  // ── P2P Adventure Democracy Mode 2.0 state (timer, written proposals, Single vs Top-3 Ranked Choice IRV) ──
  var [p2pProposalDraft, setP2pProposalDraft] = React.useState('');
  var [p2pCrisisAlert, setP2pCrisisAlert] = React.useState(false);
  var [p2pProposalSent, setP2pProposalSent] = React.useState(false);
  var [selectedProposalIds, setSelectedProposalIds] = React.useState([]);
  var [p2pBallotMode, setP2pBallotMode] = React.useState('ranked3');
  var [p2pBallotTimerSec, setP2pBallotTimerSec] = React.useState(60);
  var [myRankedChoices, setMyRankedChoices] = React.useState([]);
  var [myBallotSubmittedRound, setMyBallotSubmittedRound] = React.useState('');
  var voteClockOffset = !isTeacherMode && Number.isFinite(Number(props.classClockOffsetMs)) ? Number(props.classClockOffsetMs) : 0;
  var sessionVoteEndsAt = Number(sessionData?.democracy?.isActive && sessionData?.democracy?.timerEndsAt) || 0;
  var p2pVoteEndsAt = Number(p2pAdventureBallot?.open && p2pAdventureBallot?.timerEndsAt) || 0;
  var localSessionVoteEndsAt = sessionVoteEndsAt ? sessionVoteEndsAt + voteClockOffset : 0;
  var localP2pVoteEndsAt = p2pVoteEndsAt ? p2pVoteEndsAt + voteClockOffset : 0;
  var [democracyClockNow, setDemocracyClockNow] = React.useState(() => Date.now());
  React.useEffect(() => {
    var deadlines = [localSessionVoteEndsAt, localP2pVoteEndsAt].filter((v, i, a) => v > 0 && a.indexOf(v) === i);
    if (!deadlines.length) return undefined;
    var watch = typeof props.watchDeadline === 'function' ? props.watchDeadline : null;
    var cleanups = deadlines.map(function (endsAt) {
      if (watch) return watch(endsAt, function (now) { setDemocracyClockNow(now); });
      setDemocracyClockNow(Date.now());
      var id = window.setInterval(function () {
        var now = Date.now();
        setDemocracyClockNow(now);
        if (now >= endsAt + 1000) window.clearInterval(id);
      }, 1000);
      return function () { window.clearInterval(id); };
    });
    return function () { cleanups.forEach(function (fn) { if (typeof fn === 'function') fn(); }); };
  }, [localSessionVoteEndsAt, localP2pVoteEndsAt, props.watchDeadline]);
  React.useEffect(() => {
    setMyRankedChoices([]);
    setMyBallotSubmittedRound('');
  }, [p2pAdventureBallot?.roundId]);
  React.useEffect(() => {
    setP2pProposalSent(false);
    setSelectedProposalIds([]);
  }, [adventureState?.turnCount]);
  var [headerCollapsed, setHeaderCollapsed] = React.useState(() => {
    try {
      return typeof window !== 'undefined' && window.localStorage && window.localStorage.getItem('alloflow_adventure_header_collapsed') === 'true';
    } catch (_) {
      return false;
    }
  });
  var toggleHeaderCollapsed = function () {
    setHeaderCollapsed(function (prev) {
      var next = !prev;
      try {
        if (typeof window !== 'undefined' && window.localStorage) {
          window.localStorage.setItem('alloflow_adventure_header_collapsed', next ? 'true' : 'false');
        }
      } catch (_) {}
      return next;
    });
  };
  var isSidebarCollapsed = !!props.isFullscreen;
  var onToggleSidebar = typeof props.handleToggleIsFullscreen === 'function' ? props.handleToggleIsFullscreen : null;
  // Own scrolling here: the host used to jump past the new scene to the bottom.
  React.useEffect(() => {
    const newReadingPoint = priorSceneRef.current !== adventureState.currentScene || (!priorEndingRef.current && adventureState.isGameOver);
    priorSceneRef.current = adventureState.currentScene;
    priorEndingRef.current = adventureState.isGameOver;
    if (adventureState.isImmersiveMode) return;
    const frame = requestAnimationFrame(() => {
      const flow = flowRef.current;
      if (!flow) return;
      const target = flow.querySelector(adventureState.isGameOver ? '[data-adventure-recap]' : failedAdventureAction ? '[data-adventure-turn-recovery]' : adventureState.isLoading ? '[data-adventure-turn-status]' : '[data-adventure-current-scene]');
      flow.scrollTop = target ? Math.max(0, target.getBoundingClientRect().top - flow.getBoundingClientRect().top + flow.scrollTop - 16) : 0;
      if (newReadingPoint && target && !adventureState.isLoading && document.activeElement?.closest('[data-adventure-actions]')) {
        target.focus({ preventScroll: true });
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [adventureState.currentScene, adventureState.isGameOver, adventureState.isLoading, adventureState.isImmersiveMode, failedAdventureAction]);
  // Follow the active karaoke sentence only while keyboard focus is already on an adventure sentence.
  React.useEffect(() => {
    if (playingContentId !== 'adventure-active') return;
    const idx = playbackState?.currentIdx;
    if (!Number.isInteger(idx) || idx < 0) return;
    const root = flowRef.current;
    if (!root || typeof document === 'undefined') return;
    const focused = document.activeElement;
    if (!focused || !root.contains(focused) || !focused.hasAttribute('data-adventure-sentence')) return;
    const activeEl = root.querySelector('[data-adventure-sentence="' + idx + '"]');
    if (activeEl && activeEl !== focused && typeof activeEl.focus === 'function') {
      try { activeEl.focus({ preventScroll: true }); } catch (_) {}
    }
  }, [playingContentId, playbackState?.currentIdx]);
  var ledgerDialogRef = React.useRef(null);
  var inventoryDialogRef = React.useRef(null);
  var immersiveInventoryRef = React.useRef(null);
  var immersiveInventoryButtonRef = React.useRef(null);
  var autoOpenedRecapRef = React.useRef(false);
  // Keep the same personal note when switching between reading and immersive
  // mode. Never use a class code, an access token or the child's name as its ID.
  var episodeBook = React.useMemo(function () {
    if (!adventureState.isGameOver || isTeacherMode || typeof props.setHistory !== 'function') return null;
    return { id: 'episode-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2) };
  }, [adventureState.isGameOver, activeSessionCode, isTeacherMode, adventureState.turnCount, typeof props.setHistory]);
  var episodeJournal = episodeBook && {
    book: episodeBook, history: props.history, setHistory: props.setHistory, shared: !!activeSessionCode,
    hideSource: (adventureState.rigorConfig || props.adventureRigorConfig || {}).showSourceDrawer === false
  };
  useAdventureDialogFocus(showLedger, ledgerDialogRef, handleSetShowLedgerToFalse);
  useAdventureDialogFocus(!!selectedInventoryItem, inventoryDialogRef, handleSetSelectedInventoryItemToNull);
  React.useEffect(() => {
    if (!adventureState.isGameOver) {
      autoOpenedRecapRef.current = false;
      return;
    }
    if (adventureState.isImmersiveMode && !autoOpenedRecapRef.current) {
      autoOpenedRecapRef.current = true;
      if (typeof props.setImmersiveShowChoices === 'function') props.setImmersiveShowChoices(true);
      else if (!immersiveShowChoices && typeof handleToggleImmersiveShowChoices === 'function') handleToggleImmersiveShowChoices();
    }
  }, [adventureState.isGameOver, adventureState.isImmersiveMode, immersiveShowChoices, handleToggleImmersiveShowChoices, props.setImmersiveShowChoices]);
  React.useEffect(() => {
    if (immersiveHideUI && showImmersiveInventory && typeof setShowImmersiveInventory === 'function') {
      setShowImmersiveInventory(false);
    }
  }, [immersiveHideUI, showImmersiveInventory, setShowImmersiveInventory]);
  React.useEffect(() => {
    if (!showImmersiveInventory || typeof setShowImmersiveInventory !== 'function') return undefined;
    const onDocClick = (event) => {
      if (immersiveInventoryRef.current && !immersiveInventoryRef.current.contains(event.target)) {
        setShowImmersiveInventory(false);
      }
    };
    const onKey = (event) => {
      if (event.defaultPrevented || event.isComposing || (event.nativeEvent && event.nativeEvent.isComposing) || event.keyCode === 229 || event.ctrlKey || event.metaKey || event.altKey) return;
      if (typeof window !== 'undefined' && Array.isArray(window.__alloFocusTrapStack) && window.__alloFocusTrapStack.length > 0) return;
      if (event.key === 'Escape') {
        if (document.querySelector('[data-allo-reading-settings]')) return;
        try { if (event.target && typeof event.target.matches === 'function' && event.target.matches('select:open')) return; } catch (_) {}
        event.preventDefault();
        event.stopPropagation();
        setShowImmersiveInventory(false);
        try {
          if (immersiveInventoryButtonRef.current && immersiveInventoryButtonRef.current.isConnected !== false) {
            immersiveInventoryButtonRef.current.focus({ preventScroll: true });
          }
        } catch (_) {}
      }
    };
    document.addEventListener('click', onDocClick);
    document.addEventListener('keydown', onKey, true);
    return () => {
      document.removeEventListener('click', onDocClick);
      document.removeEventListener('keydown', onKey, true);
    };
  }, [showImmersiveInventory, setShowImmersiveInventory]);
  var _fluencyOpenState = React.useState(false);
  var adventureFluencyOpen = _fluencyOpenState[0];
  var setAdventureFluencyOpen = _fluencyOpenState[1];
  var optionAudioRef = React.useRef(null);
  var stopOptionAudio = React.useCallback(function () {
    if (optionAudioRef.current) {
      try {
        optionAudioRef.current.onended = null;
        optionAudioRef.current.onerror = null;
        optionAudioRef.current.pause();
        optionAudioRef.current.currentTime = 0;
      } catch (_) {}
      optionAudioRef.current = null;
    }
  }, []);
  React.useEffect(() => {
    var onMute = function () {
      var mutedNow = typeof window !== 'undefined' && (typeof window.__alloIsGlobalMuted === 'function' ? !!window.__alloIsGlobalMuted() : (!!window.__alloGlobalMute || !!window._alloGlobalMute || !!window.__alloGlobalMuted));
      if (mutedNow) stopOptionAudio();
    };
    if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
      window.addEventListener('alloflow-mute-changed', onMute);
      window.addEventListener('pagehide', stopOptionAudio);
    }
    return () => {
      if (typeof window !== 'undefined' && typeof window.removeEventListener === 'function') {
        window.removeEventListener('alloflow-mute-changed', onMute);
        window.removeEventListener('pagehide', stopOptionAudio);
      }
      stopOptionAudio();
    };
  }, [stopOptionAudio]);
  React.useEffect(() => {
    stopOptionAudio();
  }, [adventureState.turnCount, adventureState.isGameOver, activeView, stopOptionAudio]);
  React.useEffect(() => {
    if (isDictationMode && typeof setIsDictationMode === 'function' && (activeView !== 'adventure' || !adventureFreeResponseEnabled || !adventureState.currentScene || adventureState.isLoading || adventureState.isGameOver)) {
      setIsDictationMode(false);
    }
  }, [isDictationMode, activeView, adventureFreeResponseEnabled, adventureState.currentScene, adventureState.isLoading, adventureState.isGameOver, setIsDictationMode]);
  var typingPace = useAdventureTypingPace(adventureTypingPaceEnabled && adventureFreeResponseEnabled, adventureTextInput, isDictationMode);
  var handleAdventureTextChange = function (event) {
    typingPace.noteChange(event.target.value, event.nativeEvent);
    setAdventureTextInput(event.target.value);
  };
  var renderTypingPace = function (isDark) {
    if (!adventureTypingPaceEnabled || !adventureFreeResponseEnabled || !adventureTextInput) return null;
    var text = typingPace.assisted
      ? typingPace.wordCount + ' ' + (typingPace.wordCount === 1 ? 'word' : 'words') + ' \u00B7 ' + (t('adventure.typing_pace_assisted') || 'assisted input')
      : typingPace.wpm + ' ' + (t('adventure.typing_pace_wpm') || 'WPM') + ' \u00B7 ' + typingPace.wordCount + ' ' + (typingPace.wordCount === 1 ? 'word' : 'words');
    return <div role="status" aria-live="off" className={(isDark ? 'border-white/20 bg-black/40 text-white/80' : 'border-indigo-200 bg-indigo-50 text-indigo-900') + ' w-fit rounded-full border px-2.5 py-1 text-xs font-bold tabular-nums'}>{text}</div>;
  };
  var isDebateSetup = adventureInputMode === 'debate' && adventureState.debatePhase === 'setup';
  var hasDebatePositions = isDebateSetup && Array.isArray(adventureState.currentScene?.options) && adventureState.currentScene.options.length > 0;
  var usesWrittenResponse = adventureFreeResponseEnabled && !hasDebatePositions;
  // A restored finished choice story has no options; offer its ending instead of an empty choice area.
  var sceneHasNoChoices = !!adventureState.currentScene && !adventureState.isGameOver && !adventureState.isLoading && !usesWrittenResponse
    && !(Array.isArray(adventureState.currentScene.options) && adventureState.currentScene.options.length);
  var renderStoryEndedActions = function () {
    return <div data-adventure-story-ended className="flex flex-col items-center gap-3 p-4 text-center">
      <p className="text-sm font-semibold text-[var(--av-ink)]">{adventureSettingsText(t, 'story_ended_notice', 'This story has reached its ending.')}</p>
      <div className="flex flex-wrap justify-center gap-2">
        {typeof setAdventureState === 'function' && <button type="button" onClick={() => setAdventureState(prev => ({ ...prev, isGameOver: true, isLoading: false }))} className="min-h-11 px-4 py-2 rounded-xl font-bold text-sm border-2 border-[var(--av-accent)] bg-[var(--av-wash)] text-[var(--av-ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--av-focus)] focus-visible:ring-offset-2">{adventureSettingsText(t, 'show_ending', 'Show the ending and recap')}</button>}
        {typeof handleStartAdventure === 'function' && !(!isTeacherMode && activeSessionCode) && <button type="button" onClick={handleStartAdventure} disabled={isProcessing} className="min-h-11 px-4 py-2 rounded-xl font-bold text-sm border border-[var(--av-control)] bg-[var(--av-surface)] text-[var(--av-ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--av-focus)] focus-visible:ring-offset-2 disabled:opacity-50">{adventureSettingsText(t, 'restart_confirm_button', 'Open new adventure setup')}</button>}
      </div>
    </div>;
  };
  var renderDebateSetupGuide = function () {
    if (!isDebateSetup) return null;
    return <p data-adventure-debate-setup className="text-sm leading-relaxed text-[var(--av-muted)]">{hasDebatePositions
      ? adventureSettingsText(t, 'debate_choose_position', 'First, choose a position to explore. You can revise it as you consider the evidence.')
      : adventureSettingsText(t, 'debate_write_position', 'Start by stating the position you want to explore and one reason for it.')}</p>;
  };
  var hasEmptyAdventureStory = !adventureState.currentScene && (!Array.isArray(adventureState.history) || adventureState.history.length === 0);
  React.useEffect(() => {
    if (hasEmptyAdventureStory) {
      if (storyCopyTimerRef.current) {
        clearTimeout(storyCopyTimerRef.current);
        storyCopyTimerRef.current = null;
      }
      setStoryCopied(false);
      setStoryCopySrStatus('');
    }
  }, [hasEmptyAdventureStory]);
  var adventureStoryPlainText = adventureBuildStoryPlainText(adventureState, {
    title: props.sourceTopic || (typeof t === 'function' && t('adventure.title') !== 'adventure.title' ? t('adventure.title') : '') || 'Adventure Story'
  });
  var handleCopyAdventureStory = function () {
    if (!adventureStoryPlainText) return;
    var onStoryCopied = function () {
      if (!advMountedRef.current) return;
      setStoryCopied(true);
      var srMsg = adventureSettingsText(t, 'story_copied_sr', 'Story copied to clipboard.');
      setStoryCopySrStatus(srMsg);
      if (typeof props.announceToSR === 'function') {
        try { props.announceToSR(srMsg); } catch (_) {}
      }
      var toastFn = typeof props.addToast === 'function' ? props.addToast : (typeof window !== 'undefined' && typeof window.addToast === 'function' ? window.addToast : null);
      if (toastFn) {
        try { toastFn(adventureSettingsText(t, 'story_copied_toast', 'Story copied to clipboard.'), 'success'); } catch (_) {}
      }
      if (storyCopyTimerRef.current) clearTimeout(storyCopyTimerRef.current);
      storyCopyTimerRef.current = setTimeout(function () {
        storyCopyTimerRef.current = null;
        if (advMountedRef.current) setStoryCopied(false);
      }, 2000);
    };
    var fallbackCopyStory = function () {
      var ta = null;
      try {
        if (typeof document !== 'undefined' && document.body) {
          ta = document.createElement('textarea');
          ta.value = adventureStoryPlainText;
          ta.setAttribute('readonly', '');
          ta.setAttribute('aria-hidden', 'true');
          ta.style.cssText = 'position:fixed;left:-9999px;top:-9999px;opacity:0;pointer-events:none';
          document.body.appendChild(ta);
          ta.select();
          try { ta.setSelectionRange(0, adventureStoryPlainText.length); } catch (_) {}
          if (typeof document.execCommand === 'function' && document.execCommand('copy')) {
            onStoryCopied();
          }
        }
      } catch (_) {} finally {
        try { if (ta && ta.parentNode) ta.parentNode.removeChild(ta); } catch (_) {}
      }
    };
    if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      Promise.resolve(navigator.clipboard.writeText(adventureStoryPlainText)).then(onStoryCopied).catch(fallbackCopyStory);
    } else {
      fallbackCopyStory();
    }
  };
  var renderCopyStoryButton = function (immersiveVariant) {
    var copyLabel = adventureSettingsText(t, 'copy_story', 'Copy story');
    var copiedLabel = (typeof t === 'function' && t('common.copied') && t('common.copied') !== 'common.copied') ? t('common.copied') : 'Copied';
    return (
      <button type="button"
        data-adventure-copy-story="true"
        onClick={handleCopyAdventureStory}
        disabled={!adventureStoryPlainText}
        title={storyCopied ? copiedLabel : adventureSettingsText(t, 'copy_story_tip', 'Copy story log as plain text')}
        aria-label={storyCopied ? copiedLabel : copyLabel}
        className={immersiveVariant
          ? 'min-w-11 min-h-11 bg-black/50 backdrop-blur-md text-white border border-white/40 px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1.5 hover:bg-white/20 transition-all motion-reduce:transition-none shadow-sm disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-300 focus-visible:ring-offset-2 focus-visible:ring-offset-black'
          : 'min-w-11 min-h-11 flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold transition-colors motion-reduce:transition-none border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--av-focus)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--av-surface)] bg-[var(--av-surface)] text-[var(--av-ink)] border-[var(--av-control)] hover:bg-[var(--av-wash)] disabled:opacity-50 disabled:cursor-not-allowed'}
      >
        {storyCopied
          ? <span aria-hidden="true">✓</span>
          : <svg aria-hidden="true" focusable="false" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" /></svg>}
        <span className="inline">{storyCopied ? copiedLabel : copyLabel}</span>
      </button>
    );
  };
  React.useEffect(() => {
    if (typeof window === 'undefined' || typeof window.addEventListener !== 'function') return undefined;
    var onChoiceShortcutKeyDown = function (event) {
      var st = choiceShortcutRef.current;
      if (!st || !st.canTrigger) return;
      if (!event || event.defaultPrevented || event.repeat) return;
      if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
      if (event.isComposing || (event.nativeEvent && event.nativeEvent.isComposing) || event.keyCode === 229 || (event.nativeEvent && event.nativeEvent.keyCode === 229)) return;
      var key = String(event.key || '');
      if (!/^[1-4]$/.test(key)) return;
      var isBlockedNode = function (node) {
        if (!node || typeof node !== 'object') return false;
        var tag = String(node.tagName || '').toUpperCase();
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
        if (node.isContentEditable) return true;
        if (typeof node.getAttribute === 'function') {
          var ce = node.getAttribute('contenteditable');
          if (ce === '' || ce === 'true' || ce === 'plaintext-only') return true;
          var role = node.getAttribute('role');
          if (role === 'textbox' || role === 'combobox' || role === 'searchbox' || role === 'spinbutton') return true;
        }
        if (typeof node.closest === 'function' && node.closest('input, textarea, select, [contenteditable=""], [contenteditable="true"], [contenteditable="plaintext-only"], [role="textbox"], [role="combobox"], [role="searchbox"], [role="spinbutton"], [role="dialog"], [role="alertdialog"], dialog[open]')) {
          return true;
        }
        return false;
      };
      if (isBlockedNode(event.target) || (typeof document !== 'undefined' && isBlockedNode(document.activeElement))) return;
      if (typeof window !== 'undefined' && Array.isArray(window.__alloFocusTrapStack) && window.__alloFocusTrapStack.length > 0) return;
      if (typeof document !== 'undefined') {
        var openDialogs = document.querySelectorAll('[role="dialog"]:not([aria-hidden="true"]):not([hidden]), [role="alertdialog"]:not([aria-hidden="true"]):not([hidden]), dialog[open]');
        for (var d = 0; d < openDialogs.length; d++) {
          if (!adventureRootRef.current || !openDialogs[d].contains(adventureRootRef.current)) return;
        }
      }
      var idx = Number(key) - 1;
      if (idx < 0 || idx >= Math.min(4, st.options.length)) return;
      if (typeof st.onChoose !== 'function') return;
      event.preventDefault();
      st.onChoose(st.options[idx]);
    };
    window.addEventListener('keydown', onChoiceShortcutKeyDown);
    return function () { window.removeEventListener('keydown', onChoiceShortcutKeyDown); };
  }, []);
  var renderAdventureChoiceEliminate = function (idx) {
    if (usesWrittenResponse || isDebateSetup || isSocialStoryMode) return null;
    var isCrossed = !!eliminatedOptions[idx];
    return (
      <button
        type="button"
        data-adventure-choice-eliminate={idx}
        aria-pressed={isCrossed}
        aria-label={isCrossed ? ('Restore choice ' + (idx + 1)) : ('Cross out choice ' + (idx + 1))}
        title={isCrossed ? 'Restore choice' : 'Cross out choice (elimination strategy)'}
        disabled={adventureState.isLoading}
        onClick={function () { toggleEliminateOption(idx); }}
        className={'min-w-11 min-h-11 shrink-0 rounded-xl flex items-center justify-center text-xs font-black transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--av-focus)] disabled:opacity-50 ' + (isCrossed ? 'bg-[var(--av-wash)] text-[var(--av-accent)]' : 'text-[var(--av-muted)] hover:bg-[var(--av-wash)] hover:text-[var(--av-ink)]')}
      >
        <span aria-hidden="true" className={isCrossed ? '' : 'line-through'}>{isCrossed ? '↩' : 'S'}</span>
      </button>
    );
  };
  var hasAdventureReasoningCue = function (raw) {
    var s = String(raw || '').trim();
    if (!s) return false;
    var norm = s.normalize ? s.normalize('NFD').replace(/[\u0300-\u036f]/g, '') : s;
    if (/\b(because|since|therefore|thus|so that|that is why|this shows|which shows|this means|this proves|proves|demonstrates|suggests|supports|explains|means that|as a result|consequently|in order to|leads to|results in|which makes|for example|for instance|porque|ya que|por eso|por lo tanto|debido a|esto muestra|demuestra|significa que|por ejemplo|como resultado|parce que|puisque|donc|car|c'est pourquoi|cela montre|par exemple|en consequence|prouve|weil|deshalb|daher|denn|dadurch|zum beispiel|dies zeigt|pois|portanto|por isso|isso mostra|por exemplo|perche|quindi|percio|infatti|per esempio)\b/i.test(norm)) {
      return true;
    }
    return /(因为|因為|所以|因此|由于|由於|这说明|這說明|这表明|這表明|例如|导致|導致|なぜなら|だから|そのため|例えば|つまり|これにより|لأن|لان|لذلك|بسبب|وهذا يدل|هذا يوضح|على سبيل المثال|علي سبيل المثال)/.test(s);
  };
  var foldAdventureSearchText = function (raw) {
    var s = String(raw || '').toLowerCase();
    if (s.normalize) s = s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    return s.replace(/[\u064B-\u065F\u0670\u0640]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي')
      .replace(/[٠-٩]/g, function (d) { return String(d.charCodeAt(0) - 0x0660); })
      .replace(/[۰-۹]/g, function (d) { return String(d.charCodeAt(0) - 0x06F0); })
      .replace(/[０-９]/g, function (d) { return String(d.charCodeAt(0) - 0xFF10); });
  };
  var matchesSourceParagraphFilter = function (p, rawQuery) {
    var q = foldAdventureSearchText(rawQuery).trim();
    if (!q) return true;
    var numMatch = q.match(/^(?:¶\s*|p\.?\s*|para(?:graph)?\.?\s*|parrafo\s*|paragraphe\s*|absatz\s*|paragrafo\s*|第\s*|الفقرة\s*)?(\d{1,3})\s*(?:段(?:落)?|段落目)?$/i);
    if (numMatch && Number(numMatch[1]) === Number(p && p.num)) return true;
    if (foldAdventureSearchText(p && p.text).includes(q)) return true;
    if (foldAdventureSearchText(p && p.label).includes(q)) return true;
    if (foldAdventureSearchText(p && p.heading).includes(q)) return true;
    return false;
  };
  var renderChoiceStudyTools = function (immersive) {
    if (usesWrittenResponse || isDebateSetup || isSocialStoryMode) return null;
    var rubricApi = typeof window !== 'undefined' ? window.AlloModules?.AdventureRubric : null;
    var rawRigor = adventureState.rigorConfig || props.adventureRigorConfig || {};
    var rigorCfg = rubricApi && typeof rubricApi.normalizeRigorConfig === 'function'
      ? rubricApi.normalizeRigorConfig(rawRigor)
      : { choiceRigorMode: rawRigor.choiceRigorMode || 'standards', showSourceDrawer: rawRigor.showSourceDrawer !== false, choiceOptionalRationale: !!rawRigor.choiceOptionalRationale };
    if (rigorCfg.choiceRigorMode === 'exploratory') return null;
    var sourceRaw = (adventureState.readingSource && adventureState.readingSource.text) || props.inputText || '';
    var numberedSrc = (rigorCfg.showSourceDrawer !== false && sourceRaw && rubricApi && typeof rubricApi.formatNumberedSource === 'function')
      ? rubricApi.formatNumberedSource(sourceRaw, 28000)
      : null;
    var hasSourceDrawer = !!(numberedSrc && Array.isArray(numberedSrc.paragraphs) && numberedSrc.paragraphs.length > 0);
    var adaptiveScaffold = (rubricApi && typeof rubricApi.computeAdaptiveChoiceScaffold === 'function')
      ? rubricApi.computeAdaptiveChoiceScaffold(adventureState.history, {
          currentScene: adventureState.currentScene,
          gradeLevel: props.gradeLevel,
          isSocialStoryMode: !!isSocialStoryMode,
          choiceRigorMode: rigorCfg.choiceRigorMode
        })
      : null;
    var showRationaleBox = (!!rigorCfg.choiceOptionalRationale || !!(adaptiveScaffold && adaptiveScaffold.suggestOptionalRationale))
      && !(democracyActive && !isTeacherMode)
      && typeof setAdventureState === 'function';
    var hasTeacherKey = !!(isTeacherMode && adventureState.currentScene && Array.isArray(adventureState.currentScene.choiceDesign) && adventureState.currentScene.choiceDesign.length > 0);
    var teacherKeySummary = (hasTeacherKey && showTeacherChoiceKey && rubricApi && typeof rubricApi.summarizeLiveChoiceVotes === 'function')
      ? rubricApi.summarizeLiveChoiceVotes(adventureState.currentScene, democracyActive ? democracyVotes : {})
      : null;
    var eliminatedCount = Object.values(eliminatedOptions).filter(Boolean).length;
    var showAdaptiveBanner = !!(adaptiveScaffold && (adaptiveScaffold.streakMode === 'escalate' || (adaptiveScaffold.streakMode === 'scaffold' && adaptiveScaffold.readingAnchorHint)));
    if (!hasSourceDrawer && !showRationaleBox && !hasTeacherKey && !showAdaptiveBanner && eliminatedCount === 0) return null;
    var filterNorm = String(sourceFilter || '').trim();
    var filteredParas = hasSourceDrawer
      ? (filterNorm
        ? numberedSrc.paragraphs.filter(function (p) { return matchesSourceParagraphFilter(p, filterNorm); })
        : numberedSrc.paragraphs)
      : [];
    var choiceSourceBlocks = (hasSourceDrawer && !filterNorm && Array.isArray(numberedSrc.blocks) && numberedSrc.blocks.length > 0)
      ? numberedSrc.blocks
      : null;
    var choiceDraftCitations = (hasSourceDrawer && showRationaleBox && rubricApi && typeof rubricApi.extractParagraphCitations === 'function')
      ? rubricApi.extractParagraphCitations(adventureState.choiceRationaleDraft || '', numberedSrc.paragraphs.length)
      : { allRefs: [], validRefs: [], outOfRangeRefs: [] };
    var rationaleId = 'adventure-choice-rationale-' + (immersive ? 'immersive' : 'standard');
    return (
      <div className="col-span-full space-y-2.5">
        {(showAdaptiveBanner || hasTeacherKey || eliminatedCount > 0) && (
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              {adaptiveScaffold && adaptiveScaffold.streakMode === 'escalate' && (
                <span data-adventure-adaptive-badge="escalate" className="inline-flex items-center gap-1 rounded-full border border-[var(--av-accent)] bg-[var(--av-wash)] px-2.5 py-1 text-xs font-bold text-[var(--av-accent)]">
                  🔥 Challenge Streak ({adaptiveScaffold.optimalStreak} optimal) — closer tradeoffs unlocked
                </span>
              )}
              {adaptiveScaffold && adaptiveScaffold.streakMode === 'scaffold' && adaptiveScaffold.readingAnchorHint && (
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    data-adventure-anchor-hint-btn
                    aria-expanded={showAnchorHint}
                    onClick={function () { setShowAnchorHint(function (v) { return !v; }); }}
                    className="min-h-11 rounded-full border border-[var(--av-control)] bg-[var(--av-surface)] px-3 py-1 text-xs font-bold text-[var(--av-ink)] hover:bg-[var(--av-wash)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--av-focus)]"
                  >
                    🧭 {showAnchorHint ? 'Hide Reading Hint' : 'Need a reading hint?'}
                  </button>
                  {showAnchorHint && (
                    <span data-adventure-anchor-hint-text role="status" className="text-xs font-semibold text-[var(--av-accent)]">
                      Re-read <strong>{adaptiveScaffold.readingAnchorHint}</strong> in the Source Reading drawer before choosing.
                    </span>
                  )}
                </div>
              )}
              {eliminatedCount > 0 && (
                <button
                  type="button"
                  data-adventure-clear-eliminated
                  onClick={function () { setEliminatedOptions({}); }}
                  className="min-h-11 rounded-full border border-[var(--av-line)] bg-[var(--av-surface)] px-2.5 py-1 text-xs font-semibold text-[var(--av-muted)] hover:text-[var(--av-ink)] hover:bg-[var(--av-wash)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--av-focus)]"
                >
                  ↩ Restore {eliminatedCount} crossed-out
                </button>
              )}
            </div>
            {hasTeacherKey && (
              <button
                type="button"
                data-adventure-teacher-key-toggle
                aria-pressed={showTeacherChoiceKey}
                onClick={function () { setShowTeacherChoiceKey(function (v) { return !v; }); }}
                className="min-h-11 rounded-full border border-[var(--av-accent)] bg-[var(--av-surface)] px-3 py-1 text-xs font-bold text-[var(--av-accent)] hover:bg-[var(--av-wash)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--av-focus)]"
              >
                {showTeacherChoiceKey ? '🔒 Hide Teacher Key' : '🔑 Teacher Key (Private)'}
              </button>
            )}
          </div>
        )}
        {hasTeacherKey && showTeacherChoiceKey && teacherKeySummary && (
          <section data-adventure-teacher-key-panel aria-label={t('adventure.teacher_key_panel_aria', 'Private teacher answer key and misconceptions')} className="rounded-xl border-2 border-[var(--av-accent)] bg-[var(--av-surface)] p-3 space-y-2.5 text-xs text-[var(--av-ink)]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <strong className="text-[var(--av-accent)] uppercase tracking-wide">🔑 Teacher Answer Key &amp; Distractor Rationale (Private — Hidden from Students)</strong>
              {teacherKeySummary.totalVotes > 0 && (
                <span className="font-bold tabular-nums text-[var(--av-muted)]">
                  Live Poll: {teacherKeySummary.optimalVotePct}% optimal · {teacherKeySummary.misconceptionVotePct}% misconception ({teacherKeySummary.totalVotes} vote{teacherKeySummary.totalVotes === 1 ? '' : 's'})
                </span>
              )}
            </div>
            {teacherKeySummary.thinkPairShareAlert && (
              <div data-adventure-tps-alert role="status" className="rounded-lg border border-amber-400 bg-amber-50 p-2.5 text-amber-950 font-semibold">
                💬 <strong>Think-Pair-Share Alert:</strong> {teacherKeySummary.thinkPairShareAlert.pct}% of votes ({teacherKeySummary.thinkPairShareAlert.voteCount}) picked Option #{teacherKeySummary.thinkPairShareAlert.optionIndex + 1} ({teacherKeySummary.thinkPairShareAlert.misconceptionTag}){teacherKeySummary.thinkPairShareAlert.readingAnchor ? (' — pause to inspect ' + teacherKeySummary.thinkPairShareAlert.readingAnchor + ' together!') : ' — pause to discuss!'}
              </div>
            )}
            {adventureState.currentScene?.choiceAudit?.giveawayFlags?.length > 0 && (
              <div data-adventure-teacher-giveaway-audit role="status" className="rounded-lg border border-sky-300 bg-sky-50 p-2 text-sky-950">
                🔍 <strong>Item Quality Audit:</strong> {adventureState.currentScene.choiceAudit.giveawaySummary} Next turn automatically tightens length &amp; tone parity.
              </div>
            )}
            <ul className="space-y-1.5 m-0 p-0 list-none">
              {teacherKeySummary.rows.map(function (row) {
                var tierColor = row.tier === 'optimal' ? 'bg-emerald-100 text-emerald-900 border-emerald-300'
                  : row.tier === 'plausible_tradeoff' ? 'bg-sky-100 text-sky-900 border-sky-300'
                  : row.tier === 'partial_evidence' ? 'bg-amber-100 text-amber-900 border-amber-300'
                  : 'bg-rose-100 text-rose-900 border-rose-300';
                return (
                  <li key={row.index} className="rounded-lg border border-[var(--av-line)] bg-[var(--av-wash)] p-2 space-y-0.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-black">#{row.index + 1}</span>
                        <span className={'rounded-full border px-2 py-0.5 text-xs font-bold ' + tierColor}>{row.tierLabel}</span>
                        {row.readingAnchor && <span className="font-bold text-[var(--av-accent)]">{row.readingAnchor}</span>}
                      </div>
                      {teacherKeySummary.totalVotes > 0 && (
                        <span className="font-bold tabular-nums text-[var(--av-muted)]">{row.voteCount} ({row.pct}%)</span>
                      )}
                    </div>
                    {row.rationale && <p className="m-0 leading-relaxed">{row.rationale}</p>}
                    {row.misconceptionTag && <p className="m-0 font-semibold text-rose-800">Misconception targeted: {row.misconceptionTag}</p>}
                  </li>
                );
              })}
            </ul>
          </section>
        )}
        {hasSourceDrawer && (
          <details data-adventure-choice-source-drawer onKeyDown={function (e) { if (e.key !== 'Escape' || e.defaultPrevented || !e.currentTarget.open || e.isComposing || (e.nativeEvent && e.nativeEvent.isComposing) || e.keyCode === 229) return; e.preventDefault(); e.stopPropagation(); e.currentTarget.open = false; e.currentTarget.querySelector('summary')?.focus(); }} className="rounded-xl border border-[var(--av-line)] bg-[var(--av-surface)] text-[var(--av-ink)]">
            <summary className="min-h-11 px-3 py-2 cursor-pointer text-xs font-bold flex flex-wrap items-center justify-between gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--av-focus)] rounded-xl">
              <span>📖 Source Reading ({numberedSrc.paragraphs.length} paragraph{numberedSrc.paragraphs.length === 1 ? '' : 's'} — check evidence before choosing)</span>
              <span className="flex items-center gap-2">
                {choiceDraftCitations.validRefs.length > 0 && (
                  <span data-adventure-choice-cited-summary className="rounded-full border border-[var(--av-accent)] bg-[var(--av-wash)] px-2 py-0.5 text-xs font-bold text-[var(--av-accent)]">
                    ✓ Cited: {choiceDraftCitations.validRefs.map(function (n) { return '¶' + n; }).join(', ')}
                  </span>
                )}
                <span className="text-[var(--av-muted)] font-semibold">Show / hide</span>
              </span>
            </summary>
            <div className="border-t border-[var(--av-line)] p-3 space-y-2">
              {(numberedSrc.paragraphs.length > 4 || sourceFilter) && (
                <div className="flex items-center gap-2">
                  <input
                    type="search"
                    aria-label={t('adventure.filter_source_paragraphs_aria', 'Filter source reading paragraphs')}
                    value={sourceFilter}
                    onChange={function (e) { setSourceFilter(e.target.value); }}
                    onKeyDown={function (e) {
                      if (e.isComposing || (e.nativeEvent && e.nativeEvent.isComposing) || e.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey) return;
                      if (e.key === 'Escape' && sourceFilter) {
                        e.preventDefault();
                        e.stopPropagation();
                        if (e.nativeEvent && typeof e.nativeEvent.stopPropagation === 'function') e.nativeEvent.stopPropagation();
                        if (numberedSrc.paragraphs.length <= 4) {
                          var det = e.currentTarget.closest && e.currentTarget.closest('details');
                          var sum = det && det.querySelector('summary');
                          try { if (sum && typeof sum.focus === 'function') sum.focus(); } catch (_) {}
                        }
                        setSourceFilter('');
                      }
                    }}
                    placeholder={t('adventure.filter_source_placeholder', 'Find a keyword or ¶ number...')}
                    className="flex-1 min-h-11 rounded-lg border border-[var(--av-control)] bg-[var(--av-surface)] px-2.5 py-1 text-xs text-[var(--av-ink)] placeholder:text-[var(--av-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--av-focus)]"
                  />
                  {sourceFilter && (
                    <button
                      type="button"
                      data-adventure-source-filter-clear
                      onClick={function (e) {
                        var prev = e.currentTarget.previousElementSibling;
                        var target = prev;
                        if (numberedSrc.paragraphs.length <= 4) {
                          var det = e.currentTarget.closest && e.currentTarget.closest('details');
                          target = (det && det.querySelector('summary')) || prev;
                        }
                        setSourceFilter('');
                        try { target && typeof target.focus === 'function' && target.focus(); } catch (_) {}
                      }}
                      aria-label={t('adventure.clear_source_filter_aria', 'Clear source paragraph filter')}
                      className="min-h-11 min-w-11 px-2.5 rounded-lg border border-[var(--av-control)] bg-[var(--av-surface)] text-xs font-bold text-[var(--av-ink)] hover:bg-[var(--av-wash)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--av-focus)]"
                    >Clear</button>
                  )}
                  {filterNorm && <span className="text-xs font-bold text-[var(--av-muted)] tabular-nums shrink-0">{filteredParas.length}/{numberedSrc.paragraphs.length}</span>}
                </div>
              )}
              <div className="max-h-52 overflow-y-auto space-y-2 pe-1">
                {choiceSourceBlocks ? choiceSourceBlocks.map(function (block, bIdx) {
                  if (block.kind === 'heading') {
                    return (
                      <div key={'ch-' + bIdx} data-adventure-source-heading className={(block.level <= 1 ? 'text-xs font-extrabold tracking-wide pt-1' : 'text-xs font-bold pt-1.5') + ' text-[var(--av-ink)] border-b border-[var(--av-line)] pb-1'}>
                        {bt(block.text)}
                      </div>
                    );
                  }
                  var isChoiceCitedBlock = choiceDraftCitations.validRefs.indexOf(block.num) >= 0;
                  return (
                    <div key={'cp-' + block.num} className={'rounded-lg border p-2 text-xs leading-relaxed ' + (isChoiceCitedBlock ? 'border-[var(--av-accent)] bg-[var(--av-surface)]' : 'border-[var(--av-line)] bg-[var(--av-wash)]')}>
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="font-bold text-[var(--av-accent)] me-1.5">{block.label}</span>
                          {isChoiceCitedBlock && <span className="me-1.5 rounded-full border border-[var(--av-accent)] bg-[var(--av-wash)] px-1.5 py-0.5 text-xs font-bold text-[var(--av-accent)]">✓ Cited</span>}
                          <span>{bt(block.text)}</span>
                        </div>
                        {showRationaleBox && (
                          <button
                            type="button"
                            data-adventure-choice-cite={block.label}
                            onClick={function () {
                              setAdventureState(function (prev) {
                                var cur = String((prev && prev.choiceRationaleDraft) || '').trimEnd();
                                var sep = cur ? ' ' : '';
                                return { ...prev, choiceRationaleDraft: (cur + sep + block.label + ' ').slice(0, 400) };
                              });
                              setTimeout(function () {
                                try { var inp = document.getElementById(rationaleId); if (inp) inp.focus(); } catch (_) {}
                              }, 0);
                            }}
                            className="shrink-0 min-h-11 px-2 py-1 rounded-lg border border-[var(--av-control)] bg-[var(--av-surface)] text-xs font-bold text-[var(--av-accent)] hover:bg-[var(--av-wash)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--av-focus)]"
                            aria-label={'Cite ' + block.label + ' in your rationale'}
                          >Cite {block.label}</button>
                        )}
                      </div>
                    </div>
                  );
                }) : filteredParas.length === 0 ? (
                  <p className="m-0 py-1 text-xs italic text-[var(--av-muted)]">No paragraphs match “{sourceFilter}”.</p>
                ) : filteredParas.map(function (para) {
                  var isChoiceCitedPara = choiceDraftCitations.validRefs.indexOf(para.num) >= 0;
                  return (
                    <div key={para.num} className={'rounded-lg border p-2 text-xs leading-relaxed ' + (isChoiceCitedPara ? 'border-[var(--av-accent)] bg-[var(--av-surface)]' : 'border-[var(--av-line)] bg-[var(--av-wash)]')}>
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          {para.heading && <div className="text-xs font-bold text-[var(--av-muted)] mb-0.5">{bt(para.heading)}</div>}
                          <span className="font-bold text-[var(--av-accent)] me-1.5">{para.label}</span>
                          {isChoiceCitedPara && <span className="me-1.5 rounded-full border border-[var(--av-accent)] bg-[var(--av-wash)] px-1.5 py-0.5 text-xs font-bold text-[var(--av-accent)]">✓ Cited</span>}
                          <span>{bt(para.text)}</span>
                        </div>
                        {showRationaleBox && (
                          <button
                            type="button"
                            data-adventure-choice-cite={para.label}
                            onClick={function () {
                              setAdventureState(function (prev) {
                                var cur = String((prev && prev.choiceRationaleDraft) || '').trimEnd();
                                var sep = cur ? ' ' : '';
                                return { ...prev, choiceRationaleDraft: (cur + sep + para.label + ' ').slice(0, 400) };
                              });
                              setTimeout(function () {
                                try { var inp = document.getElementById(rationaleId); if (inp) inp.focus(); } catch (_) {}
                              }, 0);
                            }}
                            className="shrink-0 min-h-11 px-2 py-1 rounded-lg border border-[var(--av-control)] bg-[var(--av-surface)] text-xs font-bold text-[var(--av-accent)] hover:bg-[var(--av-wash)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--av-focus)]"
                            aria-label={'Cite ' + para.label + ' in your rationale'}
                          >Cite {para.label}</button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </details>
        )}
        {showRationaleBox && (
          <div data-adventure-choice-rationale className="rounded-xl border border-[var(--av-line)] bg-[var(--av-surface)] p-3 space-y-1.5">
            <label htmlFor={rationaleId} className="block text-xs font-bold text-[var(--av-ink)]">
              Why this choice? <span className="font-normal text-[var(--av-muted)]">({adaptiveScaffold && adaptiveScaffold.suggestOptionalRationale && !rigorCfg.choiceOptionalRationale ? 'Challenge Streak bonus — optional: explain which ¶ detail supports your pick' : 'Optional — cite a detail or ¶ number before clicking an option below'})</span>
            </label>
            <input
              id={rationaleId}
              type="text"
              maxLength={400}
              disabled={adventureState.isLoading || liveStudentWaiting}
              value={adventureState.choiceRationaleDraft || ''}
              onChange={function (e) { var val = e.target.value; setAdventureState(function (prev) { return { ...prev, choiceRationaleDraft: val }; }); }}
              placeholder={t('adventure.rationale_placeholder', 'Optional: In ¶__, the text explains..., so this choice avoids...')}
              className="w-full min-h-10 rounded-lg border border-[var(--av-control)] bg-[var(--av-wash)] px-3 py-2 text-xs text-[var(--av-ink)] placeholder:text-[var(--av-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--av-focus)] disabled:opacity-50"
            />
            {hasSourceDrawer && choiceDraftCitations.outOfRangeRefs.length > 0 && (
              <p role="status" data-adventure-choice-invalid-citation className="m-0 rounded-lg border border-[var(--av-accent)] bg-[var(--av-wash)] px-2.5 py-1 text-xs font-semibold text-[var(--av-ink)]">
                Check citation: {choiceDraftCitations.outOfRangeRefs.map(function (n) { return '¶' + n; }).join(', ')} is outside this reading (¶1–¶{numberedSrc.paragraphs.length}).
              </p>
            )}
            {String(adventureState.choiceRationaleDraft || '').trim().length > 0 && (() => {
              var cTrim = String(adventureState.choiceRationaleDraft || '').trim();
              var hasChoiceCite = choiceDraftCitations.validRefs.length > 0;
              var hasChoiceReason = hasAdventureReasoningCue(cTrim);
              return (
                <div data-adventure-choice-readiness className="flex flex-wrap items-center gap-1.5 text-[11px]" role="group" aria-label={t('adventure.live_rationale_check_aria', 'Live rationale check')}>
                  {hasSourceDrawer && (
                    <button
                      type="button"
                      data-adventure-choice-ready-citation={hasChoiceCite ? 'ok' : 'tip'}
                      aria-label={hasChoiceCite ? 'Open Source Reading to check cited paragraphs' : 'Open Source Reading to cite a paragraph'}
                      onClick={function () {
                        var drawer = document.querySelector('[data-adventure-choice-source-drawer]');
                        if (drawer) {
                          drawer.open = true;
                          var sum = drawer.querySelector('summary');
                          if (sum && typeof sum.focus === 'function') sum.focus();
                          if (typeof drawer.scrollIntoView === 'function') drawer.scrollIntoView({ behavior: (typeof window !== 'undefined' && typeof window.__alloScrollBehavior === 'function') ? window.__alloScrollBehavior() : (typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'), block: 'nearest' });
                        }
                      }}
                      className={'cursor-pointer rounded-full border px-2 py-0.5 font-semibold hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--av-focus)] ' + (hasChoiceCite ? 'border-[var(--av-accent)] bg-[var(--av-wash)] text-[var(--av-accent)]' : 'border-[var(--av-line)] bg-[var(--av-surface)] text-[var(--av-muted)]')}
                    >
                      {hasChoiceCite ? ('✓ Cited ' + choiceDraftCitations.validRefs.map(function (n) { return '¶' + n; }).join(', ')) : ('Tip: cite ¶1–¶' + numberedSrc.paragraphs.length)}
                    </button>
                  )}
                  <span data-adventure-choice-ready-reasoning={hasChoiceReason ? 'ok' : 'tip'} className={'rounded-full border px-2 py-0.5 font-semibold ' + (hasChoiceReason ? 'border-[var(--av-accent)] bg-[var(--av-wash)] text-[var(--av-accent)]' : 'border-[var(--av-line)] bg-[var(--av-surface)] text-[var(--av-muted)]')}>
                    {hasChoiceReason ? '✓ Explains why' : 'Tip: explain why'}
                  </span>
                </div>
              );
            })()}
          </div>
        )}
      </div>
    );
  };
  var renderAdventureComposer = function (immersive) {
    var inputId = 'adventure-response-' + (immersive ? 'immersive' : 'standard');
    var isDebate = adventureInputMode === 'debate';
    var rubricApi = typeof window !== 'undefined' ? window.AlloModules?.AdventureRubric : null;
    var activeRubric = adventureState.activeRubric || (rubricApi && typeof rubricApi.buildActiveRubric === 'function' ? rubricApi.buildActiveRubric({ gradeLevel: props.gradeLevel, inputMode: adventureInputMode || 'choice', isSocialStoryMode: !!isSocialStoryMode, languageMode: adventureLanguageMode || 'English', rigorConfig: props.adventureRigorConfig || adventureState.rigorConfig, standardsContext: props.standardsContext, standardsInput: props.standardsInput, dokLevel: props.dokLevel }) : null);
    var rigorConfig = adventureState.rigorConfig || props.adventureRigorConfig || { rigorMode: 'standards', conventionsPolicy: 'coaching_0', showSourceDrawer: true };
    var isRigorous = rigorConfig.rigorMode !== 'exploratory';
    var writingTask = adventureState.currentScene && adventureState.currentScene.writingTask && typeof adventureState.currentScene.writingTask === 'object' ? adventureState.currentScene.writingTask : null;
    var pendingReview = adventureState.pendingReview && adventureState.pendingReview.turnCount === adventureState.turnCount ? adventureState.pendingReview : null;
    var preflightWarning = adventureState.preflightWarning && adventureState.preflightWarning.draftText === adventureTextInput ? adventureState.preflightWarning : null;
    var sourceRaw = (adventureState.readingSource && adventureState.readingSource.text) || props.inputText || '';
    var numberedSource = (rigorConfig.showSourceDrawer !== false && sourceRaw && rubricApi && typeof rubricApi.formatNumberedSource === 'function')
      ? rubricApi.formatNumberedSource(sourceRaw, 28000)
      : null;
    var strictGrammarActive = isRigorous && (rigorConfig.conventionsPolicy === 'strict_35' || rigorConfig.conventionsPolicy === 'language_50');
    var grammarPct = rigorConfig.conventionsPolicy === 'language_50' ? '50%' : rigorConfig.conventionsPolicy === 'strict_35' ? '35%' : '';
    var academicStems = (rubricApi && typeof rubricApi.getSentenceStarters === 'function')
      ? rubricApi.getSentenceStarters({
          archetype: writingTask && writingTask.archetype,
          gradeBand: activeRubric && activeRubric.gradeBand,
          gradeLevel: props.gradeLevel,
          inputMode: adventureInputMode,
          isSocialStoryMode: !!isSocialStoryMode
        })
      : (isDebate
        ? ['I support this position because according to ¶__, ...', 'Although the opposing view argues that..., the reading in ¶__ shows...', 'This evidence proves my claim because...']
        : adventureInputMode === 'system'
          ? ['The binding constraint here is..., so I recommend...', 'According to ¶__, this policy will cause...', 'The main tradeoff we accept is..., which is justified because...']
          : ['I choose ___ because according to ¶__, ...', 'In ¶__, the reading explains that..., which means...', 'The other option is weaker because...']);
    var insertIntoDraft = function (snippet) {
      if (typeof setAdventureTextInput !== 'function') return;
      var el = adventureInputRef && adventureInputRef.current;
      var hasSel = el && typeof el.selectionStart === 'number' && typeof el.selectionEnd === 'number' && ((typeof document !== 'undefined' && document.activeElement === el) || el.selectionStart > 0 || el.selectionEnd > 0);
      var start = hasSel ? el.selectionStart : null;
      var end = hasSel ? el.selectionEnd : null;
      var nextCursorPos = null;
      setAdventureTextInput(function (prev) {
        var cur = String(prev || '');
        if (start !== null && end !== null && start <= cur.length && end <= cur.length) {
          var before = cur.slice(0, start);
          var after = cur.slice(end);
          var padBefore = before && !/\s$/.test(before) ? ' ' : '';
          var padAfter = after && !/^\s/.test(after) && !/\s$/.test(snippet) ? ' ' : '';
          nextCursorPos = before.length + padBefore.length + snippet.length;
          return before + padBefore + snippet + padAfter + after;
        }
        var existing = cur.trimEnd();
        var combined = existing ? (existing + ' ' + snippet) : snippet;
        nextCursorPos = combined.length;
        return combined;
      });
      setTimeout(function () {
        try {
          if (el) {
            el.focus();
            if (nextCursorPos !== null && typeof el.setSelectionRange === 'function') {
              el.setSelectionRange(nextCursorPos, nextCursorPos);
            }
          }
        } catch (_) {}
      }, 0);
    };
    var sourceFilterNorm = String(sourceFilter || '').trim();
    var filteredParagraphs = (numberedSource && Array.isArray(numberedSource.paragraphs))
      ? (sourceFilterNorm
        ? numberedSource.paragraphs.filter(function (p) { return matchesSourceParagraphFilter(p, sourceFilterNorm); })
        : numberedSource.paragraphs)
      : [];
    var composerSourceBlocks = (numberedSource && !sourceFilterNorm && Array.isArray(numberedSource.blocks) && numberedSource.blocks.length > 0)
      ? numberedSource.blocks
      : null;
    var draftCitations = (numberedSource && rubricApi && typeof rubricApi.extractParagraphCitations === 'function')
      ? rubricApi.extractParagraphCitations(adventureTextInput, numberedSource.paragraphs.length)
      : { allRefs: [], validRefs: [], outOfRangeRefs: [] };
    var targetMinWords = (isRigorous && rubricApi && rubricApi.GRADE_BANDS && activeRubric && activeRubric.gradeBand && rubricApi.GRADE_BANDS[activeRubric.gradeBand])
      ? rubricApi.GRADE_BANDS[activeRubric.gradeBand].minWords
      : null;
    var requiredMovesTotal = (writingTask && Array.isArray(writingTask.requiredMoves)) ? writingTask.requiredMoves.length : 0;
    var checkedMovesCount = requiredMovesTotal > 0
      ? writingTask.requiredMoves.filter(function (m) { return !!checkedMoves[m.id]; }).length
      : 0;
    var guidance = writingTask
      ? (writingTask.suggestedLength ? ('Target: ' + writingTask.suggestedLength + '. Ground your answer in the reading.') : 'Address every checklist step below and cite details from the reading.')
      : isDebateSetup
      ? adventureSettingsText(t, 'debate_write_position', 'Start by stating the position you want to explore and one reason for it.')
      : isDebate
      ? adventureSettingsText(t, 'response_debate_guide', 'State your claim and connect it to evidence from the scene.')
      : adventureInputMode === 'system'
        ? adventureSettingsText(t, 'response_system_guide', 'Propose a change, then explain the outcome you expect.')
        : isSocialStoryMode
          ? adventureSettingsText(t, 'response_social_guide', 'What could you say or do? Consider your needs, the other person’s perspective, and any boundaries or support you need.')
          : adventureSettingsText(t, 'response_action_guide', 'Describe what you want to do and why.');
    return <section data-adventure-composer aria-labelledby={inputId + '-label'} style={adventureVisualTokens(theme, immersive)}
      className="min-w-0 rounded-2xl border border-[var(--av-line)] bg-[var(--av-surface)] p-3 sm:p-4 text-[var(--av-ink)] shadow-[var(--av-shadow)] space-y-3">
      {writingTask && (
        <div data-adventure-writing-task className="rounded-xl border-2 border-[var(--av-accent)] bg-[var(--av-wash)] p-3 space-y-2.5">
          <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
            <span className="rounded-full bg-[var(--av-accent)] text-[var(--av-surface)] px-2.5 py-0.5">{writingTask.archetypeLabel || 'Writing Challenge'}</span>
            {writingTask.dokLevel && <span className="rounded-full border border-[var(--av-line)] bg-[var(--av-surface)] px-2 py-0.5 text-[var(--av-ink)]">DOK {writingTask.dokLevel}</span>}
            {Array.isArray(writingTask.standardCodes) && writingTask.standardCodes.slice(0, 3).map(function (code) {
              return <span key={code} className="rounded-full border border-[var(--av-line)] bg-[var(--av-surface)] px-2 py-0.5 text-[var(--av-muted)]">{code}</span>;
            })}
            {strictGrammarActive && <span className="rounded-full border border-[var(--av-accent)] bg-[var(--av-surface)] px-2 py-0.5 text-[var(--av-accent)]">Strict Grammar ({grammarPct})</span>}
          </div>
          <p className="m-0 text-sm font-bold leading-relaxed text-[var(--av-ink)]">{bt(writingTask.prompt)}</p>
          {Array.isArray(writingTask.requiredMoves) && writingTask.requiredMoves.length > 0 && (
            <fieldset className="border-0 p-0 m-0 space-y-1">
              <legend className="text-xs font-bold text-[var(--av-muted)] mb-1">Checklist — include each part before checking your answer ({checkedMovesCount}/{requiredMovesTotal} checked):</legend>
              {writingTask.requiredMoves.map(function (move) {
                var isChecked = !!checkedMoves[move.id];
                var reviewMove = pendingReview && Array.isArray(pendingReview.evaluation?.requiredMovesStatus)
                  ? pendingReview.evaluation.requiredMovesStatus.find(function (m) { return m.id === move.id; })
                  : null;
                return <label key={move.id} className="flex items-start gap-2 text-xs leading-relaxed cursor-pointer py-0.5">
                  <input type="checkbox" checked={isChecked} onChange={function (e) { setCheckedMoves(function (prev) { return { ...prev, [move.id]: e.target.checked }; }); }} className="mt-0.5 h-4 w-4 shrink-0 accent-[var(--av-accent)]" />
                  <span className="flex-1">{move.label}</span>
                  {reviewMove && <span className="shrink-0 font-bold text-[var(--av-accent)]">{reviewMove.status === 'met' ? '✓ Met' : reviewMove.status === 'partial' ? '◐ Partial' : '✕ Missing'}</span>}
                </label>;
              })}
            </fieldset>
          )}
        </div>
      )}
      {(numberedSource || activeRubric || isRigorous) && (
        <div
          data-adventure-writing-tools="true"
          onKeyDown={function (e) {
            if (e.isComposing || (e.nativeEvent && e.nativeEvent.isComposing) || e.keyCode === 229 || e.altKey || e.ctrlKey || e.metaKey) return;
            if (e.target && e.target.tagName === 'SUMMARY' && (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Home' || e.key === 'End')) {
              var summaries = Array.from(e.currentTarget.querySelectorAll(':scope > details > summary'));
              var idx = summaries.indexOf(e.target);
              if (idx >= 0 && summaries.length >= 2) {
                var nextIdx = idx;
                if (e.key === 'ArrowDown') nextIdx = (idx + 1) % summaries.length;
                else if (e.key === 'ArrowUp') nextIdx = (idx - 1 + summaries.length) % summaries.length;
                else if (e.key === 'Home') nextIdx = 0;
                else if (e.key === 'End') nextIdx = summaries.length - 1;
                e.preventDefault();
                e.stopPropagation();
                try { summaries[nextIdx].focus(); } catch (_) {}
              }
            }
          }}
          className="flex flex-col gap-1.5"
        >
          {numberedSource && numberedSource.paragraphs.length > 0 && (
            <details data-adventure-source-drawer onKeyDown={function (e) { if (e.key !== 'Escape' || e.defaultPrevented || !e.currentTarget.open || e.isComposing || (e.nativeEvent && e.nativeEvent.isComposing) || e.keyCode === 229) return; e.preventDefault(); e.stopPropagation(); e.currentTarget.open = false; e.currentTarget.querySelector('summary')?.focus(); }} className="rounded-xl border border-[var(--av-line)] bg-[var(--av-wash)] px-3 py-2">
              <summary className="cursor-pointer min-h-11 flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-[var(--av-ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--av-focus)] rounded-lg">
                <span>📖 Source Reading ({numberedSource.paragraphs.length} paragraph{numberedSource.paragraphs.length === 1 ? '' : 's'}) — open to cite evidence</span>
                {draftCitations.validRefs.length > 0 && (
                  <span data-adventure-cited-summary className="rounded-full border border-[var(--av-accent)] bg-[var(--av-surface)] px-2 py-0.5 text-xs font-bold text-[var(--av-accent)]">
                    ✓ Cited: {draftCitations.validRefs.map(function (n) { return '¶' + n; }).join(', ')}
                  </span>
                )}
              </summary>
              <div className="mt-2 space-y-2 border-t border-[var(--av-line)] pt-2">
                {draftCitations.outOfRangeRefs.length > 0 && (
                  <p role="status" data-adventure-invalid-citation className="m-0 rounded-lg border border-[var(--av-accent)] bg-[var(--av-surface)] px-2.5 py-1.5 text-xs font-semibold text-[var(--av-ink)]">
                    Check citation: {draftCitations.outOfRangeRefs.map(function (n) { return '¶' + n; }).join(', ')} is outside this reading (¶1–¶{numberedSource.paragraphs.length}).
                  </p>
                )}
                {(numberedSource.paragraphs.length > 4 || sourceFilter) && (
                  <div className="flex items-center gap-2">
                    <input
                      type="search"
                      aria-label={t('adventure.filter_source_paragraphs_aria', 'Filter source reading paragraphs')}
                      value={sourceFilter}
                      onChange={function (e) { setSourceFilter(e.target.value); }}
                      onKeyDown={function (e) {
                        if (e.isComposing || (e.nativeEvent && e.nativeEvent.isComposing) || e.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey) return;
                        if (e.key === 'Escape' && sourceFilter) {
                          e.preventDefault();
                          e.stopPropagation();
                          if (e.nativeEvent && typeof e.nativeEvent.stopPropagation === 'function') e.nativeEvent.stopPropagation();
                          if (numberedSource.paragraphs.length <= 4) {
                            var det = e.currentTarget.closest && e.currentTarget.closest('details');
                            var sum = det && det.querySelector('summary');
                            try { if (sum && typeof sum.focus === 'function') sum.focus(); } catch (_) {}
                          }
                          setSourceFilter('');
                        }
                      }}
                      placeholder={t('adventure.filter_source_placeholder', 'Find a keyword or ¶ number...')}
                      className="flex-1 min-h-11 rounded-lg border border-[var(--av-control)] bg-[var(--av-surface)] px-2.5 py-1 text-xs text-[var(--av-ink)] placeholder:text-[var(--av-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--av-focus)]"
                    />
                    {sourceFilter && (
                      <button
                        type="button"
                        data-adventure-source-filter-clear
                        onClick={function (e) {
                          var prev = e.currentTarget.previousElementSibling;
                          var target = prev;
                          if (numberedSource.paragraphs.length <= 4) {
                            var det = e.currentTarget.closest && e.currentTarget.closest('details');
                            target = (det && det.querySelector('summary')) || prev;
                          }
                          setSourceFilter('');
                          try { target && typeof target.focus === 'function' && target.focus(); } catch (_) {}
                        }}
                        aria-label={t('adventure.clear_source_filter_aria', 'Clear source paragraph filter')}
                        className="min-h-11 min-w-11 px-2.5 rounded-lg border border-[var(--av-control)] bg-[var(--av-surface)] text-xs font-bold text-[var(--av-ink)] hover:bg-[var(--av-wash)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--av-focus)]"
                      >Clear</button>
                    )}
                    {sourceFilterNorm && (
                      <span className="text-xs font-bold text-[var(--av-muted)] tabular-nums shrink-0">{filteredParagraphs.length}/{numberedSource.paragraphs.length}</span>
                    )}
                  </div>
                )}
                <div className="max-h-60 overflow-y-auto space-y-2 pe-1">
                  {composerSourceBlocks ? composerSourceBlocks.map(function (block, bIdx) {
                    if (block.kind === 'heading') {
                      return <div key={'fh-' + bIdx} data-adventure-source-heading className={(block.level <= 1 ? 'text-xs font-extrabold tracking-wide pt-1' : 'text-xs font-bold pt-1.5') + ' text-[var(--av-ink)] border-b border-[var(--av-line)] pb-1'}>
                        {bt(block.text)}
                      </div>;
                    }
                    var isCitedBlock = draftCitations.validRefs.indexOf(block.num) >= 0;
                    return <div key={'fp-' + block.num} className={'rounded-lg border p-2.5 text-xs leading-relaxed space-y-1.5 ' + (isCitedBlock ? 'border-[var(--av-accent)] bg-[var(--av-surface)]' : 'border-[var(--av-line)] bg-[var(--av-surface)]')}>
                      <div className="flex items-center justify-between gap-2">
                        <span className="flex items-center gap-1.5">
                          <span className="font-black text-[var(--av-accent)]">{block.label}</span>
                          {isCitedBlock && <span className="rounded-full bg-[var(--av-wash)] border border-[var(--av-accent)] px-1.5 py-0.5 text-xs font-bold text-[var(--av-accent)]">✓ Cited in draft</span>}
                        </span>
                        <button type="button" onClick={function () { insertIntoDraft('According to ' + block.label + ', '); }} className="min-h-11 px-3 py-1 rounded-lg border border-[var(--av-control)] bg-[var(--av-wash)] text-xs font-bold text-[var(--av-ink)] hover:bg-[var(--av-surface)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--av-focus)]">Cite {block.label}</button>
                      </div>
                      <p className="m-0 text-[var(--av-ink)]">{bt(block.text)}</p>
                    </div>;
                  }) : filteredParagraphs.length === 0 ? (
                    <p className="m-0 py-2 text-xs italic text-[var(--av-muted)]">No paragraphs match “{sourceFilter}”.</p>
                  ) : filteredParagraphs.map(function (para) {
                    var isCitedInDraft = draftCitations.validRefs.indexOf(para.num) >= 0;
                    return <div key={para.num} className={'rounded-lg border p-2.5 text-xs leading-relaxed space-y-1.5 ' + (isCitedInDraft ? 'border-[var(--av-accent)] bg-[var(--av-surface)]' : 'border-[var(--av-line)] bg-[var(--av-surface)]')}>
                      <div className="flex items-center justify-between gap-2">
                        <span className="flex flex-wrap items-center gap-1.5">
                          <span className="font-black text-[var(--av-accent)]">{para.label}</span>
                          {para.heading && <span className="text-xs font-semibold text-[var(--av-muted)]">{bt(para.heading)}</span>}
                          {isCitedInDraft && <span className="rounded-full bg-[var(--av-wash)] border border-[var(--av-accent)] px-1.5 py-0.5 text-xs font-bold text-[var(--av-accent)]">✓ Cited in draft</span>}
                        </span>
                        <button type="button" onClick={function () { insertIntoDraft('According to ' + para.label + ', '); }} className="min-h-11 px-3 py-1 rounded-lg border border-[var(--av-control)] bg-[var(--av-wash)] text-xs font-bold text-[var(--av-ink)] hover:bg-[var(--av-surface)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--av-focus)]">Cite {para.label}</button>
                      </div>
                      <p className="m-0 text-[var(--av-ink)]">{bt(para.text)}</p>
                    </div>;
                  })}
                </div>
              </div>
            </details>
          )}
          {activeRubric && Array.isArray(activeRubric.criteria) && activeRubric.criteria.length > 0 && isRigorous && (
            <details data-adventure-rubric-drawer onKeyDown={function (e) { if (e.key !== 'Escape' || e.defaultPrevented || !e.currentTarget.open || e.isComposing || (e.nativeEvent && e.nativeEvent.isComposing) || e.keyCode === 229) return; e.preventDefault(); e.stopPropagation(); e.currentTarget.open = false; e.currentTarget.querySelector('summary')?.focus(); }} className="rounded-xl border border-[var(--av-line)] bg-[var(--av-wash)] px-3 py-2">
              <summary className="cursor-pointer min-h-11 flex items-center justify-between text-xs font-bold text-[var(--av-ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--av-focus)] rounded-lg">
                <span>📋 Grading Rubric ({activeRubric.gradeLabel}{strictGrammarActive ? ' · Strict Grammar ' + grammarPct : ''})</span>
              </summary>
              <div className="mt-2 space-y-2 border-t border-[var(--av-line)] pt-2 text-xs">
                {Array.isArray(activeRubric.standards) && activeRubric.standards.length > 0 && (
                  <p className="m-0 text-[var(--av-muted)]"><strong>Standards: </strong>{activeRubric.standards.slice(0, 5).map(function (s) { return s.code; }).join(' · ')}</p>
                )}
                <div className="space-y-1.5">
                  {activeRubric.criteria.map(function (c) {
                    return <div key={c.id} className="rounded-lg border border-[var(--av-line)] bg-[var(--av-surface)] p-2">
                      <div className="flex items-center justify-between gap-2 font-bold">
                        <span>{c.name}</span>
                        <span className="text-[var(--av-accent)]">{c.coachingOnly ? 'Coaching only (0%)' : (Math.round((c.weight || 0) * 100) + '%')}</span>
                      </div>
                      <p className="m-0 mt-1 text-xs text-[var(--av-muted)]"><strong>4 (Exemplary):</strong> {c.levels && c.levels[4]}</p>
                      <p className="m-0 mt-0.5 text-xs text-[var(--av-muted)]"><strong>3 (Proficient):</strong> {c.levels && c.levels[3]}</p>
                    </div>;
                  })}
                </div>
              </div>
            </details>
          )}
          {isRigorous && (
            <details
              data-adventure-starters-drawer
              onKeyDown={function (e) {
                if (e.key !== 'Escape' || e.defaultPrevented || !e.currentTarget.open || e.isComposing || (e.nativeEvent && e.nativeEvent.isComposing) || e.keyCode === 229) return;
                e.preventDefault();
                e.stopPropagation();
                e.currentTarget.open = false;
                e.currentTarget.querySelector('summary')?.focus();
              }}
              className="rounded-xl border border-[var(--av-line)] bg-[var(--av-wash)] px-3 py-1.5"
            >
              <summary className="cursor-pointer min-h-11 flex items-center justify-between text-xs font-bold text-[var(--av-ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--av-focus)] rounded-lg">
                <span>✍️ Optional academic sentence starters</span>
              </summary>
              <div
                data-adventure-starter-chips="true"
                onKeyDown={function (e) {
                  if (e.isComposing || (e.nativeEvent && e.nativeEvent.isComposing) || e.keyCode === 229 || e.altKey || e.ctrlKey || e.metaKey) return;
                  if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft' && e.key !== 'Home' && e.key !== 'End') return;
                  var btns = Array.from(e.currentTarget.querySelectorAll('button:not([disabled])'));
                  if (btns.length < 2) return;
                  var idx = btns.indexOf(e.target && e.target.closest ? e.target.closest('button') : null);
                  if (idx < 0) return;
                  var isRtl = false;
                  try { isRtl = (typeof window !== 'undefined' && typeof window.getComputedStyle === 'function' && window.getComputedStyle(e.currentTarget).direction === 'rtl') || (typeof document !== 'undefined' && (document.documentElement?.dir === 'rtl' || document.body?.dir === 'rtl')); } catch (_) {}
                  var nextKey = isRtl ? 'ArrowLeft' : 'ArrowRight';
                  var prevKey = isRtl ? 'ArrowRight' : 'ArrowLeft';
                  var nextIdx = idx;
                  if (e.key === nextKey) nextIdx = (idx + 1) % btns.length;
                  else if (e.key === prevKey) nextIdx = (idx - 1 + btns.length) % btns.length;
                  else if (e.key === 'Home') nextIdx = 0;
                  else if (e.key === 'End') nextIdx = btns.length - 1;
                  else return;
                  e.preventDefault();
                  try { btns[nextIdx].focus(); } catch (_) {}
                }}
                className="mt-2 flex flex-wrap gap-1.5 border-t border-[var(--av-line)] pt-2"
              >
                {academicStems.map(function (stem, sIdx) {
                  return <button key={sIdx} type="button" onClick={function () { insertIntoDraft(stem + ' '); }} className="min-h-11 px-2.5 py-1.5 rounded-lg border border-[var(--av-control)] bg-[var(--av-surface)] text-xs text-start text-[var(--av-ink)] hover:bg-[var(--av-wash)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--av-focus)]">↳ &ldquo;{stem}&rdquo;</button>;
                })}
              </div>
            </details>
          )}
        </div>
      )}
      {pendingReview && pendingReview.evaluation && (
        <div data-adventure-revision-card role="status" aria-live="polite" className="rounded-xl border-2 border-[var(--av-accent)] bg-[var(--av-wash)] p-3 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <strong className="text-sm text-[var(--av-ink)]">Rubric Check (Draft {pendingReview.revisionAttempt}) — AI Estimate</strong>
            <div className="flex flex-wrap items-center gap-1.5">
              {Array.isArray(pendingReview.drafts) && pendingReview.drafts.length >= 2 && (() => {
                var firstScore = Number(pendingReview.drafts[0] && pendingReview.drafts[0].weightedScore);
                var latestScore = Number(pendingReview.evaluation.weightedScore);
                if (!Number.isFinite(firstScore) || !Number.isFinite(latestScore)) return null;
                var delta = latestScore - firstScore;
                var deltaStr = (delta >= 0 ? '+' : '') + delta.toFixed(2);
                return <span className="rounded-full border border-[var(--av-line)] bg-[var(--av-surface)] px-2 py-0.5 text-xs font-bold text-[var(--av-ink)] tabular-nums">Draft 1: {firstScore.toFixed(2)} → {latestScore.toFixed(2)} ({deltaStr})</span>;
              })()}
              <span className="rounded-full border border-[var(--av-accent)] bg-[var(--av-surface)] px-2.5 py-0.5 text-xs font-black text-[var(--av-accent)] tabular-nums">{Number(pendingReview.evaluation.weightedScore).toFixed(2)}/4 · {pendingReview.evaluation.bandLabel}</span>
            </div>
          </div>
          <p className="m-0 text-xs leading-relaxed text-[var(--av-ink)]"><strong>Strength:</strong> {pendingReview.evaluation.strength}</p>
          <p className="m-0 text-xs leading-relaxed text-[var(--av-ink)]"><strong>How to strengthen:</strong> {pendingReview.evaluation.revisionDirective}</p>
          {(pendingReview.evaluation.band === 'developing' || pendingReview.evaluation.band === 'not_yet') && (() => {
            var scoredCriteria = Array.isArray(pendingReview.evaluation.criteria)
              ? pendingReview.evaluation.criteria.filter(function (c) { return c && !c.coachingOnly && Number.isFinite(Number(c.level)); })
              : [];
            var lowestCriterion = scoredCriteria.length
              ? scoredCriteria.reduce(function (min, cur) { return Number(cur.level) < Number(min.level) ? cur : min; }, scoredCriteria[0])
              : null;
            return (
              <div className="space-y-1">
                <p className="m-0 text-xs font-semibold text-[var(--av-accent)]">
                  {pendingReview.evaluation.xpBase > 0
                    ? ('This draft earns +' + pendingReview.evaluation.xpBase + ' XP as-is — revise to reach Proficient (+50 XP) or Exemplary (+100 XP).')
                    : 'Revise to reach Proficient (+50 XP) or Exemplary (+100 XP).'}
                </p>
                {lowestCriterion && Number(lowestCriterion.level) < 3 && (
                  <p data-adventure-revision-target className="m-0 text-xs text-[var(--av-ink)]">
                    <strong>Biggest lift to Proficient:</strong> strengthen <strong>{lowestCriterion.name}</strong> (currently {lowestCriterion.level}/4).
                  </p>
                )}
              </div>
            );
          })()}
          {pendingReview.evaluation.draftComparison && <p className="m-0 text-xs leading-relaxed text-[var(--av-muted)]"><strong>Compared to previous draft:</strong> {pendingReview.evaluation.draftComparison}</p>}
          {Array.isArray(pendingReview.evaluation.criteria) && (
            <div className="flex flex-wrap gap-1.5">
              {pendingReview.evaluation.criteria.map(function (c) {
                return <span key={c.id} className="rounded-lg border border-[var(--av-line)] bg-[var(--av-surface)] px-2 py-1 text-xs"><strong>{c.name}:</strong> <span className="tabular-nums font-bold">{c.level}/4</span>{c.coachingOnly ? ' (coaching)' : ''}</span>;
              })}
            </div>
          )}
          {Array.isArray(pendingReview.evaluation.evidenceChecks) && pendingReview.evaluation.evidenceChecks.length > 0 && (
            <ul className="m-0 pl-0 list-none space-y-1 text-xs">
              {pendingReview.evaluation.evidenceChecks.map(function (ec, idx) {
                var tag = ec.status === 'accurate' ? '✓ Verified' : ec.status === 'partial' ? '◐ Partial' : ec.status === 'misread' ? '! Misreads source' : ec.status === 'not_in_source' ? '✕ Not in source' : '! Needs evidence';
                var refNumM = String(ec.paragraphRef || '').match(/\d+/);
                var refNum = refNumM ? Number(refNumM[0]) : 0;
                var canJumpSource = !!(numberedSource && Array.isArray(numberedSource.paragraphs) && numberedSource.paragraphs.length > 0 && ec.status !== 'accurate');
                var validRefJump = canJumpSource && refNum >= 1 && refNum <= numberedSource.paragraphs.length;
                return <li key={idx} className="rounded-lg border border-[var(--av-line)] bg-[var(--av-surface)] px-2.5 py-1.5 flex flex-wrap items-start justify-between gap-2">
                  <span className="flex-1 min-w-0"><strong>{tag}{ec.paragraphRef ? ' (' + ec.paragraphRef + ')' : ''}:</strong> {ec.studentClaim}{ec.note ? ' — ' + ec.note : ''}</span>
                  {canJumpSource && (
                    <button
                      type="button"
                      data-adventure-evidence-jump={validRefJump ? ('¶' + refNum) : 'all'}
                      onClick={function (e) {
                        setSourceFilter(validRefJump ? ('¶' + refNum) : '');
                        var sec = e.currentTarget && e.currentTarget.closest && e.currentTarget.closest('section');
                        var drawer = (sec && sec.querySelector('[data-adventure-source-drawer]')) || document.querySelector('[data-adventure-source-drawer]');
                        if (drawer) {
                          drawer.open = true;
                          var sum = drawer.querySelector('summary');
                          if (sum && typeof sum.focus === 'function') sum.focus();
                          if (typeof drawer.scrollIntoView === 'function') drawer.scrollIntoView({ behavior: (typeof window !== 'undefined' && typeof window.__alloScrollBehavior === 'function') ? window.__alloScrollBehavior() : (typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'), block: 'nearest' });
                        }
                      }}
                      className="shrink-0 min-h-11 px-3 py-1.5 rounded-lg border border-[var(--av-control)] bg-[var(--av-wash)] text-xs font-bold text-[var(--av-accent)] hover:bg-[var(--av-surface)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--av-focus)]"
                    >{validRefJump ? ('Check ¶' + refNum) : 'Open reading'}</button>
                  )}
                </li>;
              })}
            </ul>
          )}
          {Array.isArray(pendingReview.evaluation.grammarIssues) && pendingReview.evaluation.grammarIssues.length > 0 && (
            <div className="rounded-lg border border-[var(--av-line)] bg-[var(--av-surface)] p-2 text-xs space-y-1">
              <strong className="block">Grammar &amp; mechanics focus:</strong>
              {pendingReview.evaluation.grammarIssues.map(function (g, i) { return <p key={i} className="m-0">{g.issue}{g.hint ? ' — ' + g.hint : ''}</p>; })}
            </div>
          )}
          <div className="flex flex-wrap gap-2 pt-1">
            <button type="button" onClick={function () { try { adventureInputRef && adventureInputRef.current && adventureInputRef.current.focus(); } catch (_) {} }} className="min-h-11 px-4 py-2 rounded-xl border border-[var(--av-accent)] bg-[var(--av-accent)] text-[var(--av-surface)] text-xs font-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--av-focus)]">Edit draft above, then click Re-check</button>
            {!pendingReview.evaluation.requireRevision && typeof handleAdventureContinueFromReview === 'function' && (
              <button type="button" data-adventure-continue-from-review onClick={function () { handleAdventureContinueFromReview(); }} disabled={adventureState.isLoading} className="min-h-11 px-4 py-2 rounded-xl border border-[var(--av-control)] bg-[var(--av-surface)] text-[var(--av-ink)] text-xs font-bold hover:bg-[var(--av-wash)] disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--av-focus)]">Continue story with this answer</button>
            )}
            {pendingReview.evaluation.requireRevision && (
              <p className="m-0 text-xs text-[var(--av-muted)] self-center">Mastery Check: revise your draft once using the feedback above to unlock story continuation.</p>
            )}
          </div>
        </div>
      )}
      {adventureState.crisisAlert && (
        <div data-adventure-crisis-alert role="alert" className="rounded-xl border-2 border-red-600 bg-red-50 p-3 text-xs text-red-950 space-y-2">
          <p className="m-0 font-bold leading-relaxed">{adventureState.crisisAlert.message}</p>
          <div className="flex flex-wrap gap-2">
            <a href="tel:988" className="min-h-11 inline-flex items-center px-3 py-1.5 rounded-lg bg-red-700 text-white font-bold no-underline">Call or Text 988</a>
            <a href="sms:741741" className="min-h-11 inline-flex items-center px-3 py-1.5 rounded-lg border border-red-600 bg-white text-red-900 font-bold no-underline">Text HOME to 741741</a>
            {typeof setAdventureState === 'function' && (
              <button type="button" onClick={function () { setAdventureState(function (p) { return { ...p, crisisAlert: null }; }); }} className="min-h-11 px-3 py-1.5 rounded-lg border border-red-400 bg-white text-red-900 font-semibold">Dismiss</button>
            )}
          </div>
        </div>
      )}
      {preflightWarning && (
        <div data-adventure-preflight-warning role="alert" className="rounded-xl border border-[var(--av-accent)] bg-[var(--av-wash)] p-3 text-xs space-y-2">
          <p className="m-0 font-semibold text-[var(--av-ink)]">{preflightWarning.message}</p>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={function () { if (typeof setAdventureState === 'function') setAdventureState(function (p) { return { ...p, preflightWarning: null }; }); try { adventureInputRef && adventureInputRef.current && adventureInputRef.current.focus(); } catch (_) {} }} className="min-h-11 px-3 py-1.5 rounded-lg border border-[var(--av-accent)] bg-[var(--av-accent)] text-[var(--av-surface)] font-bold">Keep editing</button>
            <button type="button" data-adventure-submit-anyway onClick={function () { handleAdventureTextSubmit({ text: adventureTextInput, bypassPreflight: true, isDictated: isDictationMode }); }} disabled={adventureState.isLoading} className="min-h-11 px-3 py-1.5 rounded-lg border border-[var(--av-control)] bg-[var(--av-surface)] text-[var(--av-ink)] font-bold">Submit anyway</button>
          </div>
        </div>
      )}
      {isDictationMode && strictGrammarActive && (
        <p role="status" className="m-0 rounded-lg border border-[var(--av-line)] bg-[var(--av-wash)] px-3 py-2 text-xs text-[var(--av-ink)]"><strong>Dictation reminder:</strong> Grammar &amp; mechanics count for {grammarPct} on this task. Review punctuation, capitalization, and sentence boundaries before submitting.</p>
      )}
      <div className="flex items-start gap-3">
        <span aria-hidden="true" className="hidden sm:flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--av-line)] bg-[var(--av-wash)] text-[var(--av-accent)]"><Pencil size={18} /></span>
        <div className="min-w-0">
          <label id={inputId + '-label'} htmlFor={inputId} className="block text-sm font-black leading-relaxed">
            {pendingReview ? 'Revise your written response' : isDebateSetup ? adventureSettingsText(t, 'response_position_label', 'Your position') : isDebate ? adventureSettingsText(t, 'response_argument_label', 'Your argument') : isSocialStoryMode ? adventureSettingsText(t, 'response_social_label', 'What could you say or do?') : isRigorous ? adventureSettingsText(t, 'response_written_label', 'Your written response') : adventureSettingsText(t, 'response_action_label', 'Your next action')}
          </label>
          <p id={inputId + '-guide'} className="m-0 mt-1 text-xs leading-relaxed text-[var(--av-muted)]">{guidance}</p>
        </div>
      </div>
      <textarea id={inputId} ref={adventureInputRef}
        data-help-key="adventure_input_field" value={adventureTextInput}
        aria-describedby={inputId + '-guide ' + inputId + '-keys'}
        onChange={handleAdventureTextChange} onFocus={typingPace.resume} onBlur={typingPace.pause}
        onPaste={() => typingPace.markAssisted('paste')}
        placeholder={writingTask ? 'Write your response using evidence from the reading...' : isDebate ? t('adventure.placeholder_debate') : t('adventure.placeholder_action')}
        rows={isRigorous ? 5 : 4} autoFocus={immersive}
        className="block w-full min-w-0 min-h-[120px] max-h-64 resize-y rounded-xl border border-[var(--av-control)] bg-[var(--av-wash)] p-3 text-base leading-relaxed text-[var(--av-ink)] placeholder:text-[var(--av-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--av-focus)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--av-surface)]"
        onKeyDown={(e) => {
          // Enter may confirm an input-method candidate instead of submitting.
          if (e.isComposing || e.nativeEvent?.isComposing || e.keyCode === 229 || e.nativeEvent?.keyCode === 229 || e.altKey) return;
          if (isRigorous) {
            // Multi-sentence academic writing: bare Enter inserts a newline; Ctrl/Cmd + Enter submits.
            if (e.key === 'Enter' && (e.ctrlKey || e.metaKey) && String(adventureTextInput || '').trim() && !adventureState.isLoading) {
              e.preventDefault();
              handleAdventureTextSubmit();
            }
            return;
          }
          if (e.ctrlKey || e.metaKey) return;
          if (e.key === 'Enter' && !e.shiftKey && String(adventureTextInput || '').trim() && !adventureState.isLoading) {
            e.preventDefault();
            handleAdventureTextSubmit();
          }
        }}
      />
      <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
        <p id={inputId + '-keys'} className="m-0 text-xs leading-relaxed text-[var(--av-muted)]">{isRigorous ? adventureSettingsText(t, 'response_keyboard_help_rigor', 'Enter for a new line · Ctrl/Cmd + Enter to check response.') : adventureSettingsText(t, 'response_keyboard_help', 'Enter to send · Shift + Enter for a new line.')}</p>
        <div className="flex items-center gap-2">
          {renderTypingPace(immersive || theme !== 'light')}
          {!adventureTypingPaceEnabled && String(adventureTextInput || '').trim().length > 0 && (() => {
            var trimNow = String(adventureTextInput).trim();
            var wc = (rubricApi && typeof rubricApi.countWords === 'function') ? rubricApi.countWords(trimNow, adventureLanguageMode) : trimNow.split(/\s+/).length;
            return <span data-adventure-composer-count="true" className="text-xs font-semibold tabular-nums text-[var(--av-muted)]">{wc} {wc === 1 ? 'word' : 'words'}{targetMinWords ? (' · ~' + targetMinWords + '+ target') : ''}</span>;
          })()}
          {String(adventureTextInput || '').trim().length > 0 && !adventureState.isLoading && typeof setAdventureTextInput === 'function' && (
            <button
              type="button"
              data-adventure-composer-clear="true"
              onClick={() => { setAdventureTextInput(''); try { adventureInputRef && adventureInputRef.current && adventureInputRef.current.focus(); } catch (_) {} }}
              className="min-h-11 px-3 py-1.5 rounded-xl border border-[var(--av-control)] bg-[var(--av-wash)] text-xs font-bold text-[var(--av-ink)] hover:bg-[var(--av-surface)] transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--av-focus)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--av-surface)]"
            >
              {t('common.clear') || 'Clear'}
            </button>
          )}
        </div>
      </div>
      {isRigorous && numberedSource && draftCitations.outOfRangeRefs.length > 0 && (
        <p role="status" data-adventure-inline-invalid-citation className="mt-2 m-0 rounded-lg border border-[var(--av-accent)] bg-[var(--av-wash)] px-3 py-1.5 text-xs font-semibold text-[var(--av-ink)]">
          Check citation: {draftCitations.outOfRangeRefs.map(function (n) { return '¶' + n; }).join(', ')} is outside this reading (¶1–¶{numberedSource.paragraphs.length}). Open Source Reading above to check paragraph numbers.
        </p>
      )}
      {isRigorous && String(adventureTextInput || '').trim().length > 0 && (() => {
        var draftTrim = String(adventureTextInput || '').trim();
        var wcNow = (rubricApi && typeof rubricApi.countWords === 'function') ? rubricApi.countWords(draftTrim, adventureLanguageMode) : draftTrim.split(/\s+/).length;
        var hasMinLen = !targetMinWords || wcNow >= targetMinWords;
        var hasSourceParas = !!(numberedSource && Array.isArray(numberedSource.paragraphs) && numberedSource.paragraphs.length > 0);
        var hasValidCite = draftCitations.validRefs.length > 0;
        var hasReasoning = hasAdventureReasoningCue(draftTrim);
        return (
          <div data-adventure-draft-readiness className="mt-2 flex flex-wrap items-center gap-1.5 text-[11px]" role="group" aria-label={t('adventure.live_draft_check_aria', 'Live draft check')}>
            {targetMinWords && (
              <span data-adventure-ready-length={hasMinLen ? 'ok' : 'tip'} className={'rounded-full border px-2 py-0.5 font-semibold ' + (hasMinLen ? 'border-[var(--av-accent)] bg-[var(--av-wash)] text-[var(--av-accent)]' : 'border-[var(--av-line)] bg-[var(--av-surface)] text-[var(--av-muted)]')}>
                {hasMinLen ? ('✓ Length (' + wcNow + ' words)') : (wcNow + ' / ' + targetMinWords + '+ words')}
              </span>
            )}
            {hasSourceParas && (
              <button
                type="button"
                data-adventure-ready-citation={hasValidCite ? 'ok' : 'tip'}
                aria-label={hasValidCite ? 'Open Source Reading to check cited paragraphs' : 'Open Source Reading to cite a paragraph'}
                onClick={function (e) {
                  var sec = e.currentTarget && e.currentTarget.closest && e.currentTarget.closest('section');
                  var drawer = (sec && sec.querySelector('[data-adventure-source-drawer]')) || document.querySelector('[data-adventure-source-drawer]');
                  if (drawer) {
                    drawer.open = true;
                    var sum = drawer.querySelector('summary');
                    if (sum && typeof sum.focus === 'function') sum.focus();
                    if (typeof drawer.scrollIntoView === 'function') drawer.scrollIntoView({ behavior: (typeof window !== 'undefined' && typeof window.__alloScrollBehavior === 'function') ? window.__alloScrollBehavior() : (typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'), block: 'nearest' });
                  }
                }}
                className={'cursor-pointer rounded-full border px-2 py-0.5 font-semibold hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--av-focus)] ' + (hasValidCite ? 'border-[var(--av-accent)] bg-[var(--av-wash)] text-[var(--av-accent)]' : 'border-[var(--av-line)] bg-[var(--av-surface)] text-[var(--av-muted)]')}
              >
                {hasValidCite ? ('✓ Cited ' + draftCitations.validRefs.map(function (n) { return '¶' + n; }).join(', ')) : ('Tip: cite ¶1–¶' + numberedSource.paragraphs.length)}
              </button>
            )}
            <span data-adventure-ready-reasoning={hasReasoning ? 'ok' : 'tip'} className={'rounded-full border px-2 py-0.5 font-semibold ' + (hasReasoning ? 'border-[var(--av-accent)] bg-[var(--av-wash)] text-[var(--av-accent)]' : 'border-[var(--av-line)] bg-[var(--av-surface)] text-[var(--av-muted)]')}>
              {hasReasoning ? '✓ Explains why' : 'Tip: explain why'}
            </span>
          </div>
        );
      })()}
      <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:justify-between">
        <button type="button" data-adventure-dictation
          aria-pressed={isDictationMode}
          onClick={() => {
            const newState = !isDictationMode;
            setIsDictationMode(newState);
            if (newState) setTimeout(() => { if (adventureInputRef.current) adventureInputRef.current.focus(); }, 100);
          }}
          className={'min-h-11 min-w-0 rounded-xl border border-[var(--av-control)] px-4 py-2.5 text-sm font-bold flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--av-focus)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--av-surface)] ' + (isDictationMode ? 'bg-[var(--av-wash)] text-[var(--av-accent)]' : 'bg-[var(--av-surface)] text-[var(--av-ink)] hover:bg-[var(--av-wash)]')}
        >
          {isDictationMode ? <Mic size={18} aria-hidden="true" /> : <MicOff size={18} aria-hidden="true" />}
          <span>{isDictationMode ? adventureSettingsText(t, 'response_dictation_stop', 'Stop dictation') : adventureSettingsText(t, 'response_dictation_start', 'Dictate')}</span>
        </button>
        <button type="button" data-help-key="adventure_input_send" onClick={() => handleAdventureTextSubmit()}
          disabled={!String(adventureTextInput || '').trim() || adventureState.isLoading}
          aria-busy={adventureState.isLoading ? 'true' : undefined}
          className="min-h-11 min-w-0 rounded-xl border border-[var(--av-accent)] bg-[var(--av-accent)] px-5 py-2.5 text-sm font-black text-[var(--av-surface)] flex items-center justify-center gap-2 hover:underline disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--av-focus)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--av-surface)]"
        >
          <Send size={18} aria-hidden="true" />
          <span>{pendingReview ? 'Re-check revised response' : isRigorous ? 'Check & submit response' : isDebate ? adventureSettingsText(t, 'response_argument_send', 'Send argument') : adventureSettingsText(t, 'response_action_send', 'Send action')}</span>
        </button>
      </div>
    </section>;
  };
  var xpMax = Math.max(1, Number(adventureState.xpToNextLevel) || 1);
  var xpValue = Math.max(0, Math.min(xpMax, Number(adventureState.xp) || 0));
  var xpProgressPercent = Math.max(0, Math.min(100, (xpValue / xpMax) * 100));
  var energyValue = Math.max(0, Math.min(100, Number(adventureState.energy) || 0));
  var adventureThemeAnchor = (Array.isArray(adventureState.history) ? adventureState.history : []).find(function (entry) { return entry && entry.type === 'scene' && entry.text; });
  var adventureThemeSeed = activeSessionCode
    ? 'session:' + String(activeSessionCode)
    : 'solo:' + String((adventureThemeAnchor && adventureThemeAnchor.text) || (adventureState.currentScene && adventureState.currentScene.text) || adventureInputMode || 'adventure');
  var debateMomentumValue = Math.max(0, Math.min(100, Number(adventureState.debateMomentum) || 0));
  var democracyActive = !!(sessionData && sessionData.democracy && sessionData.democracy.isActive);
  // A live student with class voting off cannot choose (the handler only shows a
  // toast), so the choices are disabled and say why instead of looking live.
  var liveStudentWaiting = !isTeacherMode && !!activeSessionCode && !democracyActive;
  var soloStudentAiOff = !isTeacherMode && !activeSessionCode && !_aiUsable('text', typeof window !== 'undefined' ? window.callGemini : undefined);
  // Offline adventure (adventure_offline_source.jsx): a solo learner plays the teacher's saved story, no AI calls.
  var offlineAdventure = findOfflineAdventure(props.history);
  var offlinePlay = !isTeacherMode && !activeSessionCode && !!offlineAdventure && (soloStudentAiOff || offlineAdventure.offlineOnly);
  var renderOfflineButton = function () {
    if (!isTeacherMode || typeof props.setHistory !== 'function') return null;
    return <button type="button" data-adventure-offline-open aria-haspopup="dialog" onClick={() => setShowOfflinePanel(true)}
      className="min-w-11 min-h-11 flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold transition-colors motion-reduce:transition-none border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--av-focus)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--av-surface)] bg-[var(--av-surface)] text-[var(--av-ink)] border-[var(--av-control)] hover:bg-[var(--av-wash)]">
      <WifiOff size={14} aria-hidden="true" /> {offlineText(t, 'button', 'Offline version')}{offlineAdventure ? ' ✓' : ''}
    </button>;
  };
  // Student author mode: a solo learner writes their own branching story (no AI). Teacher switch
  // studentProjectSettings.allowStudentStories, on unless set to false.
  var studentStoryAllowed = !isTeacherMode && !activeSessionCode && typeof props.setHistory === 'function'
    && !(studentProjectSettings && studentProjectSettings.allowStudentStories === false);
  var studentStoryItem = studentStoryAllowed ? findStudentStory(props.history) : null;
  var renderStudentStoryButton = function () {
    if (!studentStoryAllowed) return null;
    return <button type="button" data-adventure-student-story-open aria-haspopup="dialog" onClick={() => setShowStudentStoryPanel(true)}
      className="min-w-11 min-h-11 flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-semibold transition-colors motion-reduce:transition-none border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--av-focus)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--av-surface)] bg-[var(--av-surface)] text-[var(--av-ink)] border-[var(--av-control)] hover:bg-[var(--av-wash)]">
      <Pencil size={14} aria-hidden="true" /> {offlineText(t, 'student_button', 'Write your own adventure')}{studentStoryItem ? ' ✓' : ''}
    </button>;
  };
  var storybookXpNeeded = adventureStorybookXpNeeded(adventureState, studentProjectSettings && studentProjectSettings.adventureMinXP);
  var democracyVotes = democracyActive && sessionData.democracy.votes && typeof sessionData.democracy.votes === 'object'
    ? sessionData.democracy.votes : {};
  var democracyTotalVotes = Object.keys(democracyVotes).length;
  var democracyRosterTotal = sessionData && sessionData.roster && typeof sessionData.roster === 'object'
    ? Object.keys(sessionData.roster).length : 0;
  var democracyAudienceTotal = Math.max(democracyTotalVotes, Number(sessionData && sessionData.participantCount) || democracyRosterTotal);
  var currentUserVote = !isTeacherMode && currentUserUid && Object.prototype.hasOwnProperty.call(democracyVotes, currentUserUid)
    ? String(democracyVotes[currentUserUid]).trim() : '';
  var normalizeAdventureVoteOption = function (option) {
    return String(typeof option === 'object' && option && option.action ? option.action : option).trim();
  };
  var formatCountdown = function (endsAt) {
    if (!endsAt) return '';
    var remSec = Math.max(0, Math.ceil((endsAt + voteClockOffset - democracyClockNow) / 1000));
    if (remSec <= 0) return 'Time’s up!';
    var mins = Math.floor(remSec / 60);
    var secs = remSec % 60;
    return mins + ':' + String(secs).padStart(2, '0') + ' left';
  };
  var renderP2pDemocracyHub = function (isDark) {
    if (!activeSessionCode) return null;
    var ballot = p2pAdventureBallot;
    var ballotOpen = !!(ballot && ballot.open && Array.isArray(ballot.options) && ballot.options.length >= 2);
    var ballotOptions = ballotOpen ? ballot.options : [];
    var ballotIsRanked = ballotOpen && ballot.mode === 'ranked3';
    var tally = ballotOpen ? _advTallyRankedChoiceIRV(ballotOptions, Object.values(p2pAdventureBallotVotes || {})) : null;
    var timerLabel = ballotOpen && ballot.timerEndsAt ? formatCountdown(ballot.timerEndsAt) : '';
    var cardCls = (isDark
      ? 'md:col-span-2 bg-slate-900/90 border-teal-400/50 text-slate-100'
      : 'sm:col-span-2 bg-white border-teal-300 text-slate-900') + ' rounded-xl border-2 p-3 text-xs space-y-2.5 shadow-sm';
    if (!isTeacherMode) {
      if (ballotOpen && onSubmitP2pBallotVote) {
        var maxRanks = ballotIsRanked ? Math.min(3, ballotOptions.length) : 1;
        var alreadyVoted = myBallotSubmittedRound === String(ballot.roundId || '');
        return (
          <div data-adventure-p2p-ballot className={cardCls} role="region" aria-label={t('adventure.class_vote_ballot_aria', 'Class vote ballot')}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <strong className="flex items-center gap-1.5 text-sm">
                <Users size={15} aria-hidden="true" />
                {ballotIsRanked ? ('Rank your top ' + maxRanks + ' choices (Ranked Choice)') : 'Vote for your favorite class idea'}
              </strong>
              {timerLabel && <span data-adventure-vote-timer className="rounded-full bg-amber-100 px-2.5 py-0.5 font-black text-amber-900 tabular-nums">⏱ {timerLabel}</span>}
            </div>
            <p className="m-0 opacity-85">
              {ballotIsRanked
                ? 'Tap choices in order of preference (#1 = first choice). Tap again to remove.'
                : 'Tap one option to submit your vote directly to your teacher (closed-loop P2P).'}
            </p>
            <div className="space-y-1.5">
              {ballotOptions.map(function (optText, idx) {
                var rankIdx = myRankedChoices.indexOf(idx);
                var isPicked = rankIdx >= 0;
                return (
                  <button key={idx} type="button" data-adventure-ballot-opt={idx}
                    onClick={function () {
                      if (!ballotIsRanked) {
                        setMyRankedChoices([idx]);
                        onSubmitP2pBallotVote(ballot.roundId, [idx]);
                        setMyBallotSubmittedRound(String(ballot.roundId || ''));
                        return;
                      }
                      setMyRankedChoices(function (prev) {
                        if (prev.includes(idx)) return prev.filter(function (v) { return v !== idx; });
                        if (prev.length >= maxRanks) return prev;
                        return prev.concat([idx]);
                      });
                    }}
                    className={'w-full min-h-11 rounded-lg border px-3 py-2 text-start font-semibold flex items-center gap-2 transition-colors motion-reduce:transition-none ' + (isPicked
                      ? 'border-teal-700 bg-teal-700 text-white'
                      : (isDark ? 'border-slate-600 bg-slate-800 text-slate-100 hover:bg-slate-700' : 'border-slate-300 bg-slate-50 text-slate-900 hover:bg-teal-50'))}
                  >
                    <span className={'inline-flex h-6 min-w-6 items-center justify-center rounded-full px-1.5 text-xs font-black ' + (isPicked ? 'bg-white text-teal-800' : 'bg-slate-200 text-slate-700')}>
                      {isPicked ? ('#' + (rankIdx + 1)) : (idx + 1)}
                    </span>
                    <span className="min-w-0 flex-1 [overflow-wrap:break-word] [word-break:normal]">{optText}</span>
                  </button>
                );
              })}
            </div>
            {ballotIsRanked && (
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <span className="opacity-80">{myRankedChoices.length ? ('Selected: ' + myRankedChoices.map(function (i, r) { return '#' + (r + 1) + ' Option ' + (i + 1); }).join(', ')) : 'Pick 1 to ' + maxRanks + ' choices'}</span>
                <button type="button" data-adventure-submit-ranked
                  disabled={!myRankedChoices.length}
                  onClick={function () {
                    if (!myRankedChoices.length) return;
                    onSubmitP2pBallotVote(ballot.roundId, myRankedChoices);
                    setMyBallotSubmittedRound(String(ballot.roundId || ''));
                  }}
                  className="min-h-11 rounded-lg bg-teal-700 px-3.5 py-2 font-black text-white hover:bg-teal-800 disabled:opacity-50"
                >{alreadyVoted ? 'Update ranked vote' : 'Submit ranked vote'}</button>
              </div>
            )}
            {alreadyVoted && <p role="status" className="m-0 font-bold text-emerald-600">✓ Vote sent to your teacher!</p>}
          </div>
        );
      }
      if ((adventureFreeResponseEnabled || democracyActive) && onSubmitP2pProposal) {
        var checkAdventureProposalCrisis = function (raw) {
          var norm = String(raw == null ? '' : raw);
          try { norm = norm.normalize('NFKC'); } catch (_) {}
          norm = norm.replace(/[\u00AD\u034F\u061C\u180E\u200B-\u200F\u202A-\u202E\u2060-\u206F\uFEFF]/g, '').replace(/[\u2018\u2019\u02bc\uFF07]/g, "'").replace(/\s+/g, ' ').trim();
          if (!norm) return null;
          try {
            var checker = typeof window !== 'undefined' && ((window.__alloShared && window.__alloShared.SafetyContentChecker) || window.SafetyContentChecker || (window.AlloModules && (window.AlloModules.SafetyChecker || window.AlloModules.SafetyContentChecker)));
            if (checker && typeof checker.check === 'function') {
              var res = checker.check(norm);
              if (Array.isArray(res)) {
                var hit = res.find(function (f) { return f && (f.severity === 'critical' || f.category === 'self_harm' || f.category === 'abuse_disclosure' || f.category === 'harm_to_others'); });
                if (hit) return { flagged: true, category: hit.category || 'self_harm' };
              } else if (res && (res.blocked || res.flagged || res.isCrisis || res.severity === 'critical')) {
                return { flagged: true, category: res.category || 'self_harm' };
              }
            }
          } catch (_) {}
          if (/\b(kill\s+my\s*self|suicid\w*|end\s+my\s+life|want\s+to\s+die|wanna\s+die|better\s+off\s+dead|hurt\s+my\s*self|self[\s-]*harm|cut(?:ting)?\s+my\s*self|overdos\w*\s+on|hang\s+my\s*self)\b/i.test(norm)) return { flagged: true, category: 'self_harm' };
          if (/\b((?:my\s+(?:dad|mom|father|mother|stepdad|stepmom|uncle|aunt|brother|sister|parent|coach|teacher|babysitter|neighbor)\s+(?:hits?|beats?|hurts?|abuses?|touches?|molests?)\s+me)|(?:being\s+(?:abused|beaten|molested|hurt)\s+at\s+home)|(?:hits?\s+me\s+(?:at\s+home|every\s+day|all\s+the\s+time))|(?:touched\s+me\s+(?:inappropriately|badly|where))|(?:afraid\s+to\s+go\s+home)|(?:sexually\s+abused?))\b/i.test(norm)) return { flagged: true, category: 'abuse_disclosure' };
          if (/\b(shoot\s+up\s+(?:the\s+)?school|bring\s+a\s+gun\s+to\s+school|kill\s+(?:my\s+)?(?:classmates|teacher|everyone|them)|bomb\s+(?:the\s+)?school|hurt\s+(?:my\s+)?(?:classmates|teacher|everyone)|stab\s+(?:someone|my\s+classmate|him|her|them))\b/i.test(norm)) return { flagged: true, category: 'harm_to_others' };
          return null;
        };
        var submitSafeP2pProposal = function () {
          var trimmed = p2pProposalDraft.trim();
          if (!trimmed) return;
          var crisisHit = checkAdventureProposalCrisis(trimmed);
          if (crisisHit) {
            setP2pCrisisAlert(true);
            try { if (typeof props.onSafetyFlag === 'function') props.onSafetyFlag({ tool: 'adventure_p2p_proposal', category: crisisHit.category, severity: 'critical', timestamp: Date.now() }); } catch (_) {}
            try { if (typeof window !== 'undefined' && window.SelHub && typeof window.SelHub.showCrisisModal === 'function') window.SelHub.showCrisisModal({ toolName: 'Adventure Mode', contentSnippet: trimmed.slice(0, 200) }); } catch (_) {}
            return;
          }
          setP2pCrisisAlert(false);
          onSubmitP2pProposal(trimmed);
          setP2pProposalDraft('');
          setP2pProposalSent(true);
        };
        return (
          <div data-adventure-p2p-proposal className={cardCls} role="region" aria-label={t('adventure.send_idea_teacher_aria', 'Send written idea to teacher')}>
            <strong className="block">Suggest what the class should do next (private P2P to teacher)</strong>
            <div className="flex flex-col sm:flex-row gap-2">
              <input type="text" value={p2pProposalDraft} onChange={function (e) { setP2pProposalDraft(e.target.value); if (p2pCrisisAlert) setP2pCrisisAlert(false); }}
                onKeyDown={function (e) {
                  if (e.isComposing || (e.nativeEvent && e.nativeEvent.isComposing) || e.keyCode === 229) return;
                  if (e.key === 'Enter' && p2pProposalDraft.trim()) {
                    e.preventDefault();
                    submitSafeP2pProposal();
                  }
                }}
                maxLength={280}
                placeholder={t('adventure.write_idea_placeholder', 'Write your idea for the next move...')}
                aria-label={t('adventure.write_idea_aria', 'Write your idea for the next move')}
                className={'flex-1 min-h-11 rounded-lg border px-3 py-2 text-sm ' + (isDark ? 'border-slate-600 bg-slate-800 text-white' : 'border-slate-300 bg-white text-slate-900')}
              />
              <button type="button" data-adventure-send-proposal
                disabled={!p2pProposalDraft.trim()}
                onClick={submitSafeP2pProposal}
                className="min-h-11 rounded-lg bg-teal-700 px-3.5 py-2 font-black text-white hover:bg-teal-800 disabled:opacity-50"
              >Send to teacher</button>
            </div>
            {p2pCrisisAlert && <div role="alert" data-adventure-crisis-alert="true" className="rounded-lg border-2 border-red-600 bg-red-50 p-2.5 text-xs font-bold text-red-900">If you or someone you know is in crisis, please talk to a trusted adult, call or text 988 (Suicide &amp; Crisis Lifeline), text HOME to 741741 (Crisis Text Line), or call 911 for immediate danger.</div>}
            {p2pProposalSent && <p role="status" className="m-0 font-bold text-emerald-600">✓ Idea sent privately to your teacher’s device.</p>}
          </div>
        );
      }
      return null;
    }
    // Teacher P2P Curation & Ranked-Choice Voting Panel
    if (!onLaunchP2pBallot) return null;
    var sceneChoices = (adventureState.currentScene?.options || []).map(normalizeAdventureVoteOption).filter(Boolean);
    var curatedProposals = p2pAdventureProposals.filter(function (p) { return selectedProposalIds.includes(p.id); }).map(function (p) { return p.text; });
    var launchCandidates = curatedProposals.length >= 2 ? curatedProposals : sceneChoices;
    return (
      <div data-adventure-teacher-p2p-hub className={cardCls} role="region" aria-label={t('adventure.class_ideas_voting_aria', 'Class ideas and ranked choice voting')}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <strong className="flex items-center gap-1.5">
            <Users size={15} aria-hidden="true" />
            Class Ideas &amp; Ranked Choice Voting (Closed-Loop P2P)
          </strong>
          {p2pAdventureProposals.length > 0 && onClearP2pProposals && (
            <button type="button" onClick={function () { setSelectedProposalIds([]); onClearP2pProposals(); }}
              className="rounded-md border border-slate-300 px-2 py-1 text-xs font-bold hover:bg-slate-100 text-slate-700">Clear ideas ({p2pAdventureProposals.length})</button>
          )}
        </div>
        {p2pAdventureProposals.length > 0 ? (
          <div className="space-y-1.5">
            <p className="m-0 opacity-80">Student written ideas (visible only on your device). Pick one to play directly, or check 2+ finalists to put to a class vote:</p>
            {p2pAdventureProposals.map(function (prop) {
              var checked = selectedProposalIds.includes(prop.id);
              return (
                <div key={prop.id} className={'flex flex-wrap items-center gap-2 rounded-lg border px-2.5 py-1.5 ' + (isDark ? 'border-slate-700 bg-slate-800' : 'border-slate-200 bg-slate-50')}>
                  <input type="checkbox" checked={checked}
                    aria-label={'Include idea from ' + (prop.name || 'student') + ' in class vote'}
                    onChange={function () {
                      setSelectedProposalIds(function (prev) { return prev.includes(prop.id) ? prev.filter(function (x) { return x !== prop.id; }) : prev.concat([prop.id]); });
                    }}
                    className="h-5 w-5 rounded accent-teal-600"
                  />
                  <span className="min-w-0 flex-1 font-medium [overflow-wrap:break-word]"><strong>{prop.name || 'Student'}:</strong> {prop.text}</span>
                  {onApplyP2pAction && (
                    <button type="button" onClick={function () { onApplyP2pAction(prop.text); }}
                      className="min-h-11 rounded-md bg-indigo-700 px-2.5 py-1 text-xs font-bold text-white hover:bg-indigo-800">Use now</button>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <p className="m-0 opacity-75">Students can send written ideas privately to your device over P2P, or you can launch a Single / Top-3 Ranked Choice vote on the current scene choices.</p>
        )}
        <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-slate-200/70">
          <div className="inline-flex rounded-lg border border-slate-300 overflow-hidden" role="group" data-adventure-voting-method="true" aria-label={t('adventure.voting_method_aria', 'Voting method')} onKeyDown={function (e) {
            if (e.defaultPrevented || e.isComposing || (e.nativeEvent && e.nativeEvent.isComposing) || e.keyCode === 229 || e.altKey || e.ctrlKey || e.metaKey) return;
            if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(e.key)) return;
            var btns = Array.from(e.currentTarget.querySelectorAll('button:not([disabled])')).filter(function (b) { return !b.hidden && !b.closest('[hidden], [inert]'); });
            var cur = btns.indexOf(e.target);
            if (cur < 0 || btns.length < 2) return;
            var rtl = false;
            try { rtl = getComputedStyle(e.currentTarget).direction === 'rtl'; } catch (_) { rtl = false; }
            var nextIdx = cur;
            if (e.key === 'Home') nextIdx = 0;
            else if (e.key === 'End') nextIdx = btns.length - 1;
            else if ((e.key === 'ArrowRight' && !rtl) || (e.key === 'ArrowLeft' && rtl)) nextIdx = (cur + 1) % btns.length;
            else nextIdx = (cur - 1 + btns.length) % btns.length;
            e.preventDefault();
            btns[nextIdx]?.focus();
          }}>
            <button type="button" onClick={function () { setP2pBallotMode('single'); }} aria-pressed={p2pBallotMode === 'single'}
              className={'min-h-11 px-3 py-1.5 font-bold ' + (p2pBallotMode === 'single' ? 'bg-teal-700 text-white' : 'bg-white text-slate-700 hover:bg-slate-50')}>Single vote</button>
            <button type="button" onClick={function () { setP2pBallotMode('ranked3'); }} aria-pressed={p2pBallotMode === 'ranked3'}
              className={'min-h-11 px-3 py-1.5 font-bold ' + (p2pBallotMode === 'ranked3' ? 'bg-teal-700 text-white' : 'bg-white text-slate-700 hover:bg-slate-50')}>Top-3 Ranked (IRV)</button>
          </div>
          <label className="inline-flex items-center gap-1 font-semibold">
            <span>⏱</span>
            <select aria-label={t('adventure.voting_timer_aria', 'Voting timer')} value={p2pBallotTimerSec} onChange={function (e) { setP2pBallotTimerSec(Number(e.target.value) || 0); }}
              className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs font-bold text-slate-800">
              <option value={0}>No timer</option>
              <option value={30}>30s</option>
              <option value={60}>60s</option>
              <option value={90}>90s</option>
            </select>
          </label>
          <button type="button" data-adventure-launch-p2p-ballot
            disabled={launchCandidates.length < 2}
            onClick={function () { onLaunchP2pBallot({ options: launchCandidates, mode: p2pBallotMode, timerSeconds: p2pBallotTimerSec }); }}
            className="min-h-11 rounded-lg bg-teal-700 px-3 py-1.5 font-black text-white hover:bg-teal-800 disabled:opacity-50"
          >
            {curatedProposals.length >= 2 ? ('Vote on ' + curatedProposals.length + ' selected ideas') : 'Launch ranked/class vote'}
          </button>
          {ballotOpen && onCloseP2pBallot && (
            <button type="button" onClick={onCloseP2pBallot}
              className="min-h-11 rounded-lg border border-rose-300 bg-rose-50 px-2.5 py-1.5 font-bold text-rose-800 hover:bg-rose-100">Close ballot</button>
          )}
        </div>
        {ballotOpen && tally && (
          <div data-adventure-irv-results className={'rounded-lg border p-2.5 space-y-1.5 ' + (isDark ? 'border-teal-400/40 bg-teal-950/50' : 'border-teal-200 bg-teal-50/70')}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-black">{ballotIsRanked ? 'Top-3 Ranked Choice (IRV) Live Tally' : 'Class Vote Live Tally'} · {tally.totalBallots} ballot{tally.totalBallots === 1 ? '' : 's'}</span>
              {timerLabel && <span data-adventure-vote-timer className="rounded-full bg-amber-100 px-2 py-0.5 font-black text-amber-900 tabular-nums">⏱ {timerLabel}</span>}
            </div>
            {ballotOptions.map(function (optText, idx) {
              var firstCount = tally.firstChoiceCounts[idx] || 0;
              var isWin = tally.winnerIndex === idx && tally.totalBallots > 0;
              return (
                <div key={idx} className="flex items-center justify-between gap-2 text-xs">
                  <span className={isWin ? 'font-black text-teal-800' : ''}>{isWin ? '🏆 ' : ''}{idx + 1}. {optText}</span>
                  <span className="shrink-0 font-bold tabular-nums">{firstCount} #1 vote{firstCount === 1 ? '' : 's'}</span>
                </div>
              );
            })}
            {ballotIsRanked && tally.rounds.length > 1 && (
              <p className="m-0 text-xs opacity-80">IRV resolved in {tally.rounds.length} rounds.</p>
            )}
            {tally.totalBallots > 0 && tally.winnerText && onApplyP2pAction && (
              <button type="button" data-adventure-apply-irv-winner
                onClick={function () { onApplyP2pAction(tally.winnerText); if (onCloseP2pBallot) onCloseP2pBallot(); }}
                className="min-h-11 rounded-lg bg-indigo-700 px-3 py-1.5 font-black text-white hover:bg-indigo-800"
              >▶ Play winning action: “{tally.winnerText.slice(0, 60)}”</button>
            )}
          </div>
        )}
      </div>
    );
  };
  var renderDemocracyStatus = function (isDark) {
    var sessionTimerLabel = democracyActive && sessionData?.democracy?.timerEndsAt ? formatCountdown(sessionData.democracy.timerEndsAt) : '';
    if (!democracyActive && liveStudentWaiting) {
      return (
        <>
          <div role="status" data-adventure-live-wait
            className={(isDark
              ? 'md:col-span-2 bg-indigo-950/80 border-indigo-300 text-indigo-100'
              : 'sm:col-span-2 bg-indigo-50 border-indigo-300 text-indigo-950') + ' rounded-xl border px-3 py-2 text-xs'}>
            <strong className="block">{t('adventure.teacher_controls_live') || 'The teacher controls this class adventure.'}</strong>
            <span className="mt-0.5 block">{t('adventure.wait_for_class_vote') || 'When your teacher opens class voting, you can choose here.'}</span>
          </div>
          {renderP2pDemocracyHub(isDark)}
        </>
      );
    }
    if (!democracyActive) return renderP2pDemocracyHub(isDark);
    var message = isTeacherMode
      ? (democracyAudienceTotal > 0
        ? democracyTotalVotes + ' of ' + democracyAudienceTotal + ' students voted'
        : democracyTotalVotes + ' student votes received')
      : (currentUserVote
        ? 'Vote submitted. Choose another option to change it.'
        : 'Class Vote is ON — tap an option to cast your vote until the teacher continues.');
    return (
      <>
        <div role="status" aria-live="polite" aria-atomic="true"
          className={(isDark
            ? 'md:col-span-2 bg-teal-500/15 border-teal-300/40 text-teal-50'
            : 'sm:col-span-2 bg-teal-50 border-teal-300 text-teal-950') + ' flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs font-bold'}>
          <div className="flex items-center gap-2 min-w-0">
            <Users size={15} aria-hidden="true" className="shrink-0" />
            <span>{message}</span>
            {sessionTimerLabel && <span data-adventure-vote-timer className="rounded-full bg-amber-100 px-2 py-0.5 font-black text-amber-900 tabular-nums">⏱ {sessionTimerLabel}</span>}
          </div>
          {isTeacherMode && typeof toggleDemocracyMode === 'function' && (
            <div className="flex flex-wrap items-center gap-1" role="group" data-adventure-vote-timer-group="true" aria-label={t('adventure.vote_timer_aria', 'Vote timer')} onKeyDown={function (e) {
              if (e.defaultPrevented || e.isComposing || (e.nativeEvent && e.nativeEvent.isComposing) || e.keyCode === 229 || e.altKey || e.ctrlKey || e.metaKey) return;
              if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(e.key)) return;
              var btns = Array.from(e.currentTarget.querySelectorAll('button:not([disabled])')).filter(function (b) { return !b.hidden && !b.closest('[hidden], [inert]'); });
              var cur = btns.indexOf(e.target);
              if (cur < 0 || btns.length < 2) return;
              var rtl = false;
              try { rtl = getComputedStyle(e.currentTarget).direction === 'rtl'; } catch (_) { rtl = false; }
              var nextIdx = cur;
              if (e.key === 'Home') nextIdx = 0;
              else if (e.key === 'End') nextIdx = btns.length - 1;
              else if ((e.key === 'ArrowRight' && !rtl) || (e.key === 'ArrowLeft' && rtl)) nextIdx = (cur + 1) % btns.length;
              else nextIdx = (cur - 1 + btns.length) % btns.length;
              e.preventDefault();
              btns[nextIdx]?.focus();
            }}>
              {[30, 60, 90].map(function (sec) {
                return (
                  <button key={sec} type="button" data-adventure-timer-btn={sec}
                    onClick={function () { toggleDemocracyMode({ active: true, keepVotes: true, timerSeconds: sec }); }}
                    className="min-h-11 rounded-md border border-teal-400/60 bg-white/90 px-2.5 py-1 text-xs font-bold text-teal-900 hover:bg-teal-100"
                  >⏱ {sec}s</button>
                );
              })}
              {sessionData?.democracy?.timerEndsAt ? (
                <button type="button" onClick={function () { toggleDemocracyMode({ active: true, keepVotes: true, timerSeconds: 0 }); }}
                  className="min-h-11 rounded-md border border-slate-300 bg-white/90 px-2.5 py-1 text-xs font-bold text-slate-700 hover:bg-slate-100">Clear</button>
              ) : null}
            </div>
          )}
        </div>
        {renderP2pDemocracyHub(isDark)}
      </>
    );
  };

  var renderAdventureChoiceListen = function (opt, idx) {
    const optionText = typeof opt === 'object' && opt?.action ? opt.action : String(opt);
    return <button type="button" data-adventure-listen
      aria-label={(t('common.listen') || 'Listen') + ': ' + optionText}
      title={t('common.listen')}
      onClick={event => {
        event.stopPropagation();
        stopOptionAudio();
        if (typeof opt === 'object' && opt?.audio) {
          const safeAudioUrl = String(opt.audio).trim();
          if (!/^(?:data:audio\/|blob:|https:\/\/)/i.test(safeAudioUrl)) return;
          const _advMuted = typeof window !== 'undefined' && (typeof window.__alloIsGlobalMuted === 'function' ? !!window.__alloIsGlobalMuted() : (!!window.__alloGlobalMute || !!window._alloGlobalMute || !!window.__alloGlobalMuted));
          if (_advMuted) return;
          if (typeof stopPlayback === 'function') stopPlayback();
          const audio = new Audio(safeAudioUrl);
          optionAudioRef.current = audio;
          var releaseAudio = function () {
            if (optionAudioRef.current === audio) optionAudioRef.current = null;
            audio.onended = null;
            audio.onerror = null;
          };
          audio.onended = releaseAudio;
          audio.onerror = releaseAudio;
          Promise.resolve(audio.play()).catch(releaseAudio);
        } else if (handleSpeak) {
          handleSpeak(optionText, 'adventure-option-' + idx);
        }
      }}
      className="min-w-11 min-h-11 shrink-0 self-start mt-2 me-2 flex items-center justify-center rounded-xl border border-[var(--av-control)] bg-[var(--av-surface)] text-[var(--av-ink)] hover:bg-[var(--av-wash)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--av-focus)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--av-surface)]">
      <Volume2 size={17} aria-hidden="true" />
    </button>;
  };
  var adventureChoiceClass = function (isMyVote, isReading) {
    return 'min-w-0 rounded-2xl border-2 text-[var(--av-ink)] shadow-sm transition-colors motion-reduce:transition-none motion-reduce:transform-none ' +
      (isReading || isMyVote ? 'border-[var(--av-accent)] bg-[var(--av-wash)]' : 'border-[var(--av-control)] bg-[var(--av-surface)] hover:border-[var(--av-focus)]');
  };
  var renderAdventureChoiceStatus = function (isDemocracy, isMyVote, voteCount, percent, isReading) {
    if (!(isDemocracy && isTeacherMode) && !isMyVote && !isReading) return null;
    return <div className="mx-3 mb-3 pt-2 border-t border-[var(--av-line)] flex flex-wrap items-center gap-2 text-[var(--av-accent)]">
      {isDemocracy && isTeacherMode && <>
        <span aria-live="polite" aria-atomic="true" className={`text-xs font-bold tabular-nums`}>{t('adventure.vote_status', { count: voteCount, percent: percent })}</span>
        <span aria-hidden="true" className="h-1 w-12 rounded-full overflow-hidden bg-[var(--av-wash)] border border-[var(--av-control)]"><span className="block h-full bg-[var(--av-accent)]" style={{ width: percent + '%' }}/></span>
      </>}
      {isMyVote && <span className="text-xs font-bold flex items-center gap-1.5"><svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" focusable="false"><path d="m3 8 3 3 7-7" /></svg>{adventureSettingsText(t, 'your_vote', 'Your vote')}</span>}
      {isReading && <span className="text-xs font-bold flex items-center gap-1.5"><Volume2 size={14} aria-hidden="true" />{adventureSettingsText(t, 'listening', 'Listening')}</span>}
    </div>;
  };

  var renderStrategyHintCard = function (isDark) {
    var hint = adventureState.currentHint;
    if (!hint || hint.turn !== adventureState.turnCount) return null;
    var notice = hint.notice || hint.text;
    return (
      <div
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className={isDark
          ? 'p-3 rounded-xl bg-amber-500/15 border border-amber-400/40 text-amber-50 text-sm backdrop-blur-sm'
          : 'p-3 rounded-xl bg-amber-50 border border-amber-300 text-amber-950 text-sm'}
      >
        <div className="flex items-center gap-2 font-black mb-2">
          <span aria-hidden="true">{'\u{1F4A1}'}</span>
          <span>{t('adventure.hint_card_title') || 'Strategy Hint'}</span>
        </div>
        {hint.loading ? (
          <div>{t('adventure.hint_loading') || 'Building a strategy hint...'}</div>
        ) : (
          <div className="space-y-2">
            {notice && (
              <div>
                <span className="font-black uppercase tracking-wide text-xs me-2">
                  {t('adventure.hint_notice_label') || 'Notice'}
                </span>
                <span>{notice}</span>
              </div>
            )}
            {hint.connect && (
              <div>
                <span className="font-black uppercase tracking-wide text-xs me-2">
                  {t('adventure.hint_connect_label') || 'Connect'}
                </span>
                <span>{hint.connect}</span>
              </div>
            )}
            {hint.tryStep && (
              <div>
                <span className="font-black uppercase tracking-wide text-xs me-2">
                  {t('adventure.hint_try_label') || 'Try'}
                </span>
                <span>{hint.tryStep}</span>
              </div>
            )}
            {hint.starter && (
              <button
                type="button"
                onClick={() => {
                  setAdventureTextInput(prev => {
                    const existing = String(prev || '').trimEnd();
                    return existing ? existing + ' ' + hint.starter + ' ' : hint.starter + ' ';
                  });
                  try { adventureInputRef && adventureInputRef.current && adventureInputRef.current.focus(); } catch (_) {}
                }}
                className={isDark
                  ? 'min-h-11 mt-1 px-3 py-1.5 rounded-lg bg-amber-400/20 border border-amber-300/40 text-amber-50 text-xs font-bold hover:bg-amber-400/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-300'
                  : 'min-h-11 mt-1 px-3 py-1.5 rounded-lg bg-amber-100 border border-amber-400 text-amber-950 text-xs font-bold hover:bg-amber-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-700'}
                title={t('adventure.hint_use_starter') || 'Use this sentence starter'}
              >
                <span aria-hidden="true">{'\u21B3'} </span>"{hint.starter}"
              </button>
            )}
            <div className={isDark ? 'text-xs text-amber-100 italic' : 'text-xs text-amber-900 italic'}>
              {t('adventure.hint_footer') || 'The next move is still yours.'}
            </div>
          </div>
        )}
      </div>
    );
  };
  var renderStrategyHintButton = function (isDark) {
    if (!handleAdventureHint) return null;
    var hint = adventureState.currentHint;
    var hintLoading = !!(hint && hint.turn === adventureState.turnCount && hint.loading);
    var hintUsed = adventureState.hintUsedTurn === adventureState.turnCount;
    var hintAiReady = _aiUsable('text', props.callGemini || (typeof window !== 'undefined' ? window.callGemini : undefined));
    return (
      <div className={isDark ? 'w-full' : 'self-start'}>
        <button
          type="button"
          onClick={() => handleAdventureHint()}
          disabled={adventureState.isLoading || hintLoading || hintUsed || !hintAiReady}
          className={isDark
            ? 'min-h-11 w-full bg-transparent border border-amber-400/40 text-amber-200 p-2 rounded-xl text-xs font-bold hover:bg-amber-400/10 transition-colors motion-reduce:transition-none disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-300 focus-visible:ring-offset-2 focus-visible:ring-offset-black'
            : 'min-h-11 px-3 py-2 rounded-xl border border-amber-400 text-amber-900 text-xs font-bold hover:bg-amber-50 transition-colors motion-reduce:transition-none disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-700 focus-visible:ring-offset-2'}
          title={t('adventure.hint_button_title') || 'Get one grounded clue and a response strategy'}
        >
          <span aria-hidden="true">{'\u{1F4A1}'} </span>
          {hintUsed ? (t('adventure.hint_used') || 'Clue used this scene') : (t('adventure.hint_button') || 'Give me a clue')}
        </button>
        {!hintUsed && (
          <div className={isDark ? 'mt-1 text-center text-xs text-amber-100' : 'mt-1 text-xs text-slate-700'}>
            {t('adventure.hint_button_helper') || 'One clue per scene. You still decide what happens.'}
          </div>
        )}
      </div>
    );
  };
  choiceShortcutRef.current = {
    canTrigger: Boolean(
      (activeView == null || activeView === 'adventure')
      && adventureState && adventureState.currentScene
      && Array.isArray(adventureState.currentScene.options) && adventureState.currentScene.options.length > 0
      && !adventureState.isGameOver
      && !adventureState.isLoading
      && !isProcessing
      && !failedAdventureAction
      && !isEditingOptions
      && !usesWrittenResponse
      && !liveStudentWaiting
      && !offlinePlay
      && !showLedger
      && !selectedInventoryItem
      && !showImmersiveInventory
      && !showFullIllustration
      && !adventureFluencyOpen
      && !showOfflinePanel
      && !showStudentStoryPanel
      && !adventureState.isShopOpen
      && !adventureState.isReviewingCharacters
      && (!adventureState.isImmersiveMode || (immersiveShowChoices && !immersiveHideUI))
    ),
    options: (adventureState && adventureState.currentScene && Array.isArray(adventureState.currentScene.options)) ? adventureState.currentScene.options : [],
    onChoose: handleAdventureChoice
  };
  return (
                  <ErrorBoundary
                      title={t('adventure.error.title')}
                      fallbackMessage={t('adventure.error.fallback')}
                      retryLabel={t('adventure.error.retry')}
                      onRetry={handleAdventureCrashRecovery}
                  >
                  <div ref={adventureRootRef} data-adventure-view className="flex-1 min-h-0 h-full flex flex-col gap-3 relative">
                      <span role="status" aria-live="polite" aria-atomic="true" className="sr-only">{storyCopySrStatus}</span>
                      {showOfflinePanel && isTeacherMode && <AdventureOfflinePanel history={props.history} setHistory={props.setHistory} callGemini={props.callGemini} t={t} theme={theme}
                          settings={adventureOfflineSettings(props, (props.adventureLanguageMode && props.adventureLanguageMode !== 'English') ? (props.adventureLanguageMode === 'All + English' ? (Array.isArray(props.selectedLanguages) && props.selectedLanguages.length ? props.selectedLanguages.join(' + ') : glossLanguage) : props.adventureLanguageMode) : glossLanguage)} onClose={() => setShowOfflinePanel(false)} />}
                      {showStudentStoryPanel && studentStoryAllowed && <AdventureOfflinePanel studentMode history={props.history} setHistory={props.setHistory} t={t} theme={theme} onClose={() => setShowStudentStoryPanel(false)} />}
                      <ClimaxProgressBar climaxState={adventureState.climax} />
                      <AdventureAmbience
                          sceneText={adventureState.currentScene?.text}
                          soundParams={adventureState.currentScene?.soundParams}
                          themeSeed={adventureThemeSeed}
                          active={!adventureState.isGameOver && soundEnabled && activeView === 'adventure' && !!(props.adventureSoundEffects !== false)}
                          sfxEnabled={soundEnabled && activeView === 'adventure'}
                          volume={0.2}
                      />
                      {adventureState.isShopOpen && (<ErrorBoundary fallbackMessage="The adventure shop encountered an error.">
                          <AdventureShop
                              gold={adventureState.gold}
                              globalXP={globalPoints}
                              energy={adventureState.energy}
                              inventory={adventureState.inventory}
                              chanceMode={props.adventureChanceMode}
                              activeXpBoost={adventureState.activeXpMultiplier}
                              activeGoldBuffTurns={adventureState.activeGoldBuffTurns}
                              onClose={handleCloseShop}
                              onPurchase={handleShopPurchase}
                          />
                      </ErrorBoundary>
                      )}
                      {showLedger && (
                        <div role="presentation" className="no-print print:hidden fixed inset-0 z-[200] flex items-center justify-center bg-black/60 backdrop-blur-sm p-2 sm:p-4 animate-in fade-in duration-200 motion-reduce:animate-none" onMouseDown={e => { if (e.target === e.currentTarget) handleSetShowLedgerToFalse(); }}>
                            <div ref={ledgerDialogRef} tabIndex={-1} className="bg-white rounded-2xl shadow-2xl p-4 sm:p-6 max-w-md w-full max-h-[calc(100vh-1rem)] overflow-y-auto relative border-4 border-indigo-200 transition-all animate-in zoom-in-95 motion-reduce:animate-none" role="dialog" aria-modal="true" aria-labelledby="adventure-ledger-title" aria-describedby="adventure-ledger-subtitle" onClick={e => e.stopPropagation()}>
                                <button type="button" onClick={handleSetShowLedgerToFalse} data-av-sm-end="3" className="absolute top-2 end-2 sm:top-3 min-w-11 min-h-11 text-slate-700 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-full p-2 transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-700 focus-visible:ring-offset-2" aria-label={t('common.close') || 'Close'}><X size={20} aria-hidden="true"/></button>
                                <div className="flex flex-col items-center text-center mb-4">
                                    <div className="w-12 h-12 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600 mb-2">
                                        <BookOpen size={24} aria-hidden="true" />
                                    </div>
                                    <h3 id="adventure-ledger-title" className="text-xl font-black text-indigo-900">{t('adventure.ledger_title') || 'Journey Ledger'}</h3>
                                    <p id="adventure-ledger-subtitle" className="text-xs text-slate-700">{t('adventure.ledger_subtitle') || 'Your story summary so far'}</p>
                                </div>
                                <div role="region" aria-label={t('adventure.ledger_title')} tabIndex={0} className="bg-slate-50 p-4 rounded-xl border border-slate-400 text-sm text-slate-700 leading-relaxed max-h-[50vh] overflow-y-auto custom-scrollbar whitespace-pre-line font-serif focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-700 focus-visible:ring-offset-2">
                                    {adventureState.narrativeLedger || t('adventure.ledger_empty') || 'Your adventure ledger will fill in as you play.'}
                                </div>
                                <div className="mt-4 flex flex-col gap-2">
                                    {/* Same XP lock as the episode recap (it was bypassed here). */}
                                    {storybookXpNeeded > 0 && <p data-ledger-storybook-locked className="text-xs text-slate-700">{t('adventure.storybook_locked', { needed: storybookXpNeeded }) || `Earn ${storybookXpNeeded} more XP to unlock Storybook export.`}</p>}
                                    <button type="button"
                                        aria-label={t('adventure.storybook')}
                                        onClick={() => {
                                            setShowLedger(false);
                                            setShowStorybookExportModal(true);
                                        }}
                                        disabled={isProcessing || adventureState.history.length === 0 || storybookXpNeeded > 0} aria-busy={isProcessing}
                                        className="min-h-11 w-full px-6 py-3 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 transition-colors motion-reduce:transition-none flex items-center justify-center gap-2 shadow-md disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-700 focus-visible:ring-offset-2"
                                    >
                                        {isProcessing ? <RefreshCw size={18} className="animate-spin motion-reduce:animate-none" aria-hidden="true"/> : <Download size={18} aria-hidden="true" />}
                                        {t('adventure.storybook') || 'Export Storybook'}
                                    </button>
                                    <button type="button"
                                        onClick={handleSetShowLedgerToFalse}
                                        className="min-h-11 w-full px-6 py-2 text-slate-700 font-bold hover:text-slate-900 transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-700 focus-visible:ring-offset-2 rounded-xl"
                                    >
                                        {t('common.close') || 'Close'}
                                    </button>
                                </div>
                            </div>
                        </div>
                      )}
                      <div data-adventure-header role="region" aria-label={adventureSettingsText(t, 'header_controls', 'Adventure controls')} style={{ ...adventureVisualTokens(theme), backgroundColor: 'var(--av-surface)', color: 'var(--av-ink)', backgroundImage: theme === 'contrast' ? 'none' : 'linear-gradient(120deg, var(--av-wash), var(--av-surface) 70%)' }} className={`rounded-3xl border border-[var(--av-line)] border-t-[3px] border-t-[var(--av-accent)] text-[var(--av-ink)] ${headerCollapsed ? 'px-3 py-2 sm:px-4 sm:py-2 gap-0' : 'p-2.5 sm:p-3.5 gap-2.5'} flex flex-col shadow-[var(--av-shadow)] shrink-0 relative max-h-[42vh] overflow-y-auto overscroll-contain ${adventureState.isImmersiveMode || !adventureState.currentScene ? 'hidden' : ''}`}>
                        {adventureEffects.levelUp && (
                            <div className="absolute inset-0 z-50 flex items-center justify-center pointer-events-none bg-black/20 backdrop-blur-[1px]">
                                <div aria-hidden="true"><ConfettiExplosion /></div>
                                <div className="bg-yellow-400 text-indigo-900 px-8 py-4 rounded-2xl border-4 border-white shadow-2xl font-black text-2xl animate-in zoom-in duration-300 rotate-3 motion-reduce:animate-none motion-reduce:transform-none" role="status" aria-live="assertive" aria-atomic="true">
                                    {t('adventure.feedback.level_up', { level: adventureEffects.levelUp })}
                                </div>
                            </div>
                        )}

                        <div className="flex items-center justify-between gap-2 flex-wrap min-w-0">
                                <h3 className="font-bold text-base sm:text-lg tracking-tight flex items-center gap-2.5 min-w-0"><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-teal-950 border border-teal-700 shadow-sm"><MapIcon size={18} className="text-yellow-300" aria-hidden="true"/></span><span className="min-w-0 [overflow-wrap:break-word] [word-break:normal] [hyphens:none]">{t('adventure.title')}</span></h3>
                                <div className="flex items-center gap-1.5 shrink-0">
                                    {!isZenMode && onToggleSidebar && (
                                        <button type="button"
                                            data-adventure-toggle-sidebar
                                            aria-pressed={isSidebarCollapsed}
                                            aria-label={isSidebarCollapsed ? (t('common.restore_view') || 'Show left panel') : (t('common.maximize_view') || 'Collapse left panel')}
                                            title={isSidebarCollapsed ? (t('common.restore_view') || 'Show left panel') : (t('common.maximize_view') || 'Collapse left panel')}
                                            onClick={onToggleSidebar}
                                            className={`min-w-11 min-h-11 flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold transition-colors motion-reduce:transition-none border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--av-focus)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--av-surface)] ${isSidebarCollapsed ? 'bg-[var(--av-wash)] text-[var(--av-ink)] border-[var(--av-accent)] ring-1 ring-[var(--av-accent)]' : 'bg-[var(--av-surface)] text-[var(--av-ink)] border-[var(--av-control)] hover:bg-[var(--av-wash)]'}`}
                                        >
                                            {isSidebarCollapsed ? <Minimize size={14} aria-hidden="true" /> : <Maximize size={14} aria-hidden="true" />}
                                            <span className="hidden sm:inline">{isSidebarCollapsed ? (adventureSettingsText(t, 'show_left_panel', 'Show panel')) : (adventureSettingsText(t, 'hide_left_panel', 'Hide panel'))}</span>
                                        </button>
                                    )}
                                    <button type="button"
                                        data-adventure-header-toggle
                                        aria-expanded={!headerCollapsed}
                                        aria-controls="adventure-header-controls"
                                        aria-label={headerCollapsed ? (adventureSettingsText(t, 'show_header_controls', 'Show adventure controls')) : (adventureSettingsText(t, 'hide_header_controls', 'Hide adventure controls'))}
                                        title={headerCollapsed ? (adventureSettingsText(t, 'show_header_controls', 'Show adventure controls')) : (adventureSettingsText(t, 'hide_header_controls', 'Hide adventure controls'))}
                                        onClick={toggleHeaderCollapsed}
                                        className="min-w-11 min-h-11 flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold transition-colors motion-reduce:transition-none border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--av-focus)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--av-surface)] bg-[var(--av-surface)] text-[var(--av-ink)] border-[var(--av-control)] hover:bg-[var(--av-wash)]"
                                    >
                                        <span aria-hidden="true">{headerCollapsed ? '▸' : '▾'}</span>
                                        <span>{headerCollapsed ? (adventureSettingsText(t, 'show_controls', 'Controls')) : (adventureSettingsText(t, 'hide_controls', 'Hide controls'))}</span>
                                    </button>
                                </div>
                        </div>
                        <div id="adventure-header-controls" className={headerCollapsed ? 'hidden' : 'flex flex-col gap-2'}>
                        <div data-adventure-toolbar className="grid grid-cols-2 sm:grid-cols-3 items-stretch gap-2 relative z-10 min-w-0 shrink-0 border-t border-[var(--av-line)] pt-2.5" role="group" aria-label={adventureSettingsText(t, 'header_tools', 'Story tools')}>
                            <button type="button"
                                aria-label={t('adventure.ledger_tooltip') || 'Story log'}
                                onClick={handleSetShowLedgerToTrue}
                                className="min-w-11 min-h-11 flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold transition-colors motion-reduce:transition-none border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--av-focus)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--av-surface)] bg-[var(--av-surface)] text-[var(--av-ink)] border-[var(--av-control)] hover:bg-[var(--av-wash)]"
                                title={t('adventure.ledger_tooltip') || 'Story log'}
                            >
                                <BookOpen size={14} className="fill-current" aria-hidden="true"/>
                                <span className="inline">{t('adventure.log_button') || 'Story log'}</span>
                            </button>
                            {!adventureState.isImmersiveMode && Boolean(adventureState.currentScene) && renderCopyStoryButton(false)}
                            <button type="button"
                                aria-label={adventureState.isImmersiveMode ? (t('adventure.exit_immersive') || 'Exit immersive view') : (t('adventure.enter_immersive') || 'Enter immersive view')}
                                aria-pressed={adventureState.isImmersiveMode}
                                onClick={handleToggleAdventureImmersive}
                                className={`min-w-11 min-h-11 flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold transition-colors motion-reduce:transition-none border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--av-focus)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--av-surface)] ${adventureState.isImmersiveMode ? 'bg-yellow-400 text-indigo-900 border-yellow-500 shadow-[0_0_10px_rgba(250,204,21,0.5)]' : 'bg-[var(--av-surface)] text-[var(--av-ink)] border-[var(--av-control)] hover:bg-[var(--av-wash)]'}`}
                                title={adventureState.isImmersiveMode ? (t('adventure.exit_immersive') || 'Exit immersive view') : (t('adventure.enter_immersive') || 'Enter immersive view')}
                            >
                                <Monitor size={14} aria-hidden="true"/>
                                <span className="inline">{adventureState.isImmersiveMode ? (t('adventure.view_standard') || 'Standard') : (t('adventure.view_immersive') || 'Immersive')}</span>
                            </button>
                            <button type="button"
                                aria-label={adventureAutoRead ? (t('adventure.auto_read_disable') || 'Turn off auto-read') : (t('adventure.auto_read_enable') || 'Turn on auto-read')}
                                aria-pressed={adventureAutoRead}
                                data-help-key="adventure_immersive_autoread"
                                onClick={() => {
                                    const newState = !adventureAutoRead;
                                    setAdventureAutoRead(newState);
                                    if (!newState) stopPlayback();
                                }}
                                className={`min-w-11 min-h-11 flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold transition-colors motion-reduce:transition-none border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--av-focus)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--av-surface)] ${adventureAutoRead ? 'bg-[var(--av-wash)] text-[var(--av-ink)] border-[var(--av-accent)] ring-1 ring-[var(--av-accent)]' : 'bg-[var(--av-surface)] text-[var(--av-ink)] border-[var(--av-control)] hover:bg-[var(--av-wash)]'}`}
                                title={adventureAutoRead ? (t('adventure.auto_read_disable') || 'Turn off auto-read') : (t('adventure.auto_read_enable') || 'Turn on auto-read')}
                            >
                                {adventureAutoRead ? <Volume2 size={14} className="fill-current animate-pulse motion-reduce:animate-none" aria-hidden="true"/> : <VolumeX size={14} aria-hidden="true"/>}
                                <span className="inline">{t('adventure.auto_read_status_label') || 'Auto-read'}: {adventureAutoRead ? (t('common.on') || 'On') : (t('common.off') || 'Off')}</span>
                            </button>
                            {adventureFluencyEnabled && adventureState.currentScene && (
                                <button type="button"
                                    aria-label={t('adventure.fluency_title') || 'Practice reading this scene'}
                                    aria-haspopup="dialog"
                                    data-help-key="adventure_scene_reading_practice"
                                    onClick={() => { stopPlayback(); setAdventureFluencyOpen(true); }}
                                    className="min-w-11 min-h-11 flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold transition-colors motion-reduce:transition-none border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--av-focus)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--av-surface)] bg-rose-800 text-rose-100 border-rose-500 hover:bg-rose-700"
                                    title={t('adventure.fluency_title') || 'Practice reading this scene'}
                                >
                                    <Mic size={14} aria-hidden="true"/>
                                    <span className="inline">{t('adventure.fluency_button_short') || 'Reading practice'}</span>
                                </button>
                            )}
                        </div>
                        <details data-adventure-status-tools open={statusToolsOpen} onToggle={event => setStatusToolsOpen(event.currentTarget.open)} className="min-w-0 text-[var(--av-ink)]">
                          <summary className="min-h-11 cursor-pointer rounded-xl px-2 py-3 text-xs font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--av-focus)]">{adventureSettingsText(t, 'status_tools', 'Story status & more tools')}</summary>
                        <div className="text-[var(--av-ink)] min-w-0 relative z-10">
                            <div tabIndex={0} role="group" aria-label={adventureSettingsText(t, 'story_status', 'Adventure status')} className="flex flex-wrap items-center gap-2 sm:gap-3 min-w-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--av-focus)]">
                                {adventureInputMode === 'system' && (
                                    <div className="bg-[var(--av-wash)] text-[var(--av-ink)] border border-[var(--av-line)] px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5">
                                        <span aria-hidden="true">🏛️</span> {t('adventure.system_simulation')}
                                    </div>
                                )}
                                <div data-adventure-meter="xp" className="basis-28 flex-1 min-w-0 bg-[var(--av-surface)] px-3 py-2.5 rounded-2xl text-xs font-bold border border-[var(--av-line)] flex flex-wrap items-center gap-x-2 gap-y-2 relative">
                                    <span className="text-[var(--av-ink)]">{t('common.level_abbrev') || 'Lvl'} {adventureState.level}</span><span className="ms-auto text-[var(--av-muted)] text-xs font-medium tabular-nums">{xpValue}/{xpMax} {t('common.xp') || 'XP'}</span>
                                    <div className="w-full h-2 bg-[var(--av-wash)] border border-[var(--av-line)] rounded-full overflow-hidden" role="progressbar" aria-label={t('common.xp') || 'XP'} aria-valuemin={0} aria-valuemax={xpMax} aria-valuenow={xpValue} aria-valuetext={t('adventure.tooltips.xp', { current: xpValue, next: xpMax })}>
                                        <div
                                            className="h-full bg-[var(--av-accent)] transition-all duration-1000 ease-out motion-reduce:transition-none" aria-hidden="true"
                                            style={{ width: xpProgressPercent + '%' }}
                                        ></div>
                                    </div>
                                    {adventureEffects.xp !== null && (
                                        <div role="status" aria-live="polite" aria-atomic="true" className={`absolute -top-8 left-1/2 transform -translate-x-1/2 bg-slate-900/95 px-2.5 py-0.5 rounded-full border border-white/20 shadow-lg font-black text-sm animate-[ping_0.8s_ease-out_reverse] motion-reduce:animate-none motion-reduce:transform-none pointer-events-none z-20 whitespace-nowrap ${adventureEffects.xp < 0 ? 'text-red-300' : 'text-yellow-300'}`}>
                                            {adventureEffects.xp > 0 ? '+' : ''}{adventureEffects.xp} {t('common.xp') || 'XP'}
                                        </div>
                                    )}
                                </div>
                                <div data-adventure-meter="energy"
                                    className={`basis-28 flex-1 min-w-0 px-3 py-2.5 rounded-2xl text-xs font-bold border flex flex-wrap items-center gap-x-2 gap-y-2 relative transition-colors duration-200 motion-reduce:transition-none ${
                                        adventureInputMode === 'system'
                                            ? 'bg-[var(--av-surface)] border-[var(--av-line)]'
                                            : adventureEffects.energy < 0
                                                ? 'border-red-600 bg-[var(--av-surface)]'
                                                : 'bg-[var(--av-surface)] border-[var(--av-line)]'
                                    }`}
                                    title={adventureInputMode === 'system' ? t('adventure.tooltips.stability', { value: energyValue }) : t('adventure.tooltips.energy', { value: energyValue })}
                                >
                                    <span className="flex items-center gap-1.5 text-[var(--av-ink)]"><Zap size={13} aria-hidden="true" className="shrink-0" />{adventureInputMode === 'system' ? adventureSettingsText(t, 'header_stability', 'Stability') : adventureSettingsText(t, 'header_energy', 'Energy')}</span>
                                    <span className="ms-auto tabular-nums text-[var(--av-ink)]"><AnimatedNumber value={energyValue} /></span>
                                    <div className="w-full h-2 bg-[var(--av-wash)] border border-[var(--av-line)] rounded-full overflow-hidden relative" role="progressbar" aria-label={adventureInputMode === 'system' ? (t('adventure.tooltips.stability', { value: energyValue }) || `Stability: ${energyValue}%`) : (t('adventure.tooltips.energy', { value: energyValue }) || `Energy: ${energyValue}%`)} aria-valuemin={0} aria-valuemax={100} aria-valuenow={energyValue} aria-valuetext={(t('adventure.meter_valuetext', { meter: adventureInputMode === 'system' ? (t('adventure.stability') || 'Stability') : (t('adventure.energy') || 'Energy'), value: energyValue, level: energyValue < 20 ? (t('adventure.level_low') || 'Low') : energyValue < 50 ? (t('adventure.level_moderate') || 'Moderate') : (t('adventure.level_strong') || 'Strong') }) || '{meter}: {value} of 100 ({level})').replace('{meter}', adventureInputMode === 'system' ? (t('adventure.stability') || 'Stability') : (t('adventure.energy') || 'Energy')).replace('{value}', String(energyValue)).replace('{level}', energyValue < 20 ? (t('adventure.level_low') || 'Low') : energyValue < 50 ? (t('adventure.level_moderate') || 'Moderate') : (t('adventure.level_strong') || 'Strong'))}>
                                        <div
                                            aria-hidden="true" className={`h-full transition-all duration-500 motion-reduce:transition-none ${
                                                adventureInputMode === 'system'
                                                    ? (theme === 'contrast' ? 'bg-yellow-300' : 'bg-amber-500')
                                                    : adventureState.energy < 20 || adventureEffects.energy < 0
                                                        ? 'bg-red-500 animate-pulse motion-reduce:animate-none'
                                                        : (theme === 'contrast' ? 'bg-yellow-300' : 'bg-amber-500')
                                            }`}
                                            style={{ width: energyValue + '%' }}
                                        ></div>
                                    </div>
                                    {adventureEffects.energy !== null && (
                                        <div role="status" aria-live="polite" aria-atomic="true" className={`absolute -top-8 left-1/2 transform -translate-x-1/2 bg-slate-900/95 px-2.5 py-0.5 rounded-full border border-white/20 shadow-lg font-black text-sm animate-[ping_0.8s_ease-out_reverse] motion-reduce:animate-none motion-reduce:transform-none pointer-events-none z-20 whitespace-nowrap ${adventureEffects.energy > 0 ? 'text-emerald-300' : 'text-red-300'}`}>
                                            {adventureEffects.energy > 0 ? '+' : ''}{adventureEffects.energy}
                                        </div>
                                    )}
                                </div>
                                <button type="button"
                                    onClick={() => setAdventureState(prev => ({ ...prev, isShopOpen: true }))}
                                    aria-label={(t('adventure.shop_title') || 'Adventure Shop') + ' — ' + t('adventure.tooltips.gold', { value: adventureState.gold })}
                                    className="min-w-11 min-h-11 bg-[var(--av-wash)] hover:border-[var(--av-focus)] px-3 py-2 rounded-xl text-xs font-semibold border border-[var(--av-line)] flex flex-wrap items-center gap-1.5 text-[var(--av-ink)] transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--av-focus)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--av-surface)]"
                                    title={(t('adventure.shop_title') || 'Shop') + ': ' + t('adventure.tooltips.gold', { value: adventureState.gold })}
                                >
                                    <span aria-hidden="true">💰</span><span>{adventureSettingsText(t, 'header_gold', 'Gold')}</span><span className="tabular-nums font-bold">{adventureState.gold}</span>
                                    {adventureState.activeGoldBuffTurns > 0 && (
                                        <span className="text-xs ms-1 bg-yellow-400 text-black px-1 rounded-full">
                                            {adventureState.activeGoldBuffTurns}
                                        </span>
                                    )}
                                </button>
                                {/* Live concepts chip (2026-07-16): stats.conceptsFound was accumulated every
                                    turn but only shown on the game-over Mission Report — now visible DURING
                                    play so students/teachers see learning progress as it happens. */}
                                {(adventureState.stats?.conceptsFound || []).length > 0 && (
                                    <div role="group" className="bg-[var(--av-wash)] px-3 py-2 rounded-xl text-xs font-semibold border border-[var(--av-line)] flex flex-wrap items-center gap-1.5 text-[var(--av-ink)] min-w-0"
                                        title={(t('adventure.mission_report.concepts_secured') || 'Concepts secured') + ': ' + adventureState.stats.conceptsFound.join(', ')}
                                        aria-label={(t('adventure.mission_report.concepts_secured') || 'Concepts secured') + ': ' + adventureState.stats.conceptsFound.join(', ')}
                                    >
                                        <span aria-hidden="true">🔑</span><span>{adventureSettingsText(t, 'header_concepts', 'Concepts')}</span><span className="tabular-nums font-bold">{adventureState.stats.conceptsFound.length}</span>
                                    </div>
                                )}
                                {Number(adventureState.activeXpMultiplier) > 1 && Number(adventureState.activeXpBoostTurns) > 0 && (
                                    <div role="group" className="bg-[var(--av-wash)] px-3 py-2 rounded-xl text-xs font-semibold border border-[var(--av-line)] flex items-center gap-1.5 text-[var(--av-ink)] min-w-0"
                                        title={(t('adventure.xp_boost_active') || `${adventureState.activeXpMultiplier}x XP boost`) + ` (${adventureState.activeXpBoostTurns})`}
                                    >
                                        <span aria-hidden="true">⚡</span><span className="tabular-nums font-bold">{adventureState.activeXpMultiplier}× {t('common.xp') || 'XP'} ({adventureState.activeXpBoostTurns})</span>
                                    </div>
                                )}
                                {props.adventureChanceMode !== false && Number(adventureState.activeRollModifier) !== 0 && (
                                    <div role="group" className="bg-[var(--av-wash)] px-3 py-2 rounded-xl text-xs font-semibold border border-[var(--av-line)] flex items-center gap-1.5 text-[var(--av-ink)] min-w-0"
                                        title={t('adventure.roll_modifier_active') || 'Active d20 roll modifier'}
                                    >
                                        <span aria-hidden="true">🎲</span><span className="tabular-nums font-bold">{Number(adventureState.activeRollModifier) > 0 ? '+' : ''}{adventureState.activeRollModifier} d20</span>
                                    </div>
                                )}
                                <InventoryGrid
                                    inventory={adventureState.inventory}
                                    onSelect={handleSelectInventoryItem}
                                />
                                {adventureInputMode === 'system' && enableFactionResources && (adventureState.systemResources || []).length > 0 && (
                                    <AdventureResourceSummary resources={adventureState.systemResources} t={t} />
                                )}
                            </div>
                            {adventureInputMode === 'debate' && (
                                <div className="w-full mt-3">
                                    <div className="relative w-full h-4 bg-slate-700 rounded-full border border-slate-600 overflow-hidden shadow-inner" role="progressbar" aria-label={t('adventure.debate_you') + ' / ' + t('adventure.debate_opponent')} aria-valuemin={0} aria-valuemax={100} aria-valuenow={debateMomentumValue} aria-valuetext={t('adventure.debate_you') + ': ' + debateMomentumValue + '; ' + t('adventure.debate_opponent') + ': ' + (100 - debateMomentumValue)}>
                                        <div
                                            aria-hidden="true" className={`h-full transition-all duration-500 ease-out motion-reduce:transition-none ${
                                                adventureState.debateMomentum > 60 ? 'bg-green-500' :
                                                adventureState.debateMomentum < 40 ? 'bg-red-500' :
                                                'bg-yellow-500'
                                            }`}
                                            style={{ width: debateMomentumValue + '%' }}
                                        ></div>
                                        <div className="absolute top-0 bottom-0 left-1/2 w-0.5 bg-white/30 z-10" aria-hidden="true"></div>
                                        <div className="absolute inset-0 flex items-center justify-center z-20 pointer-events-none" aria-hidden="true">
                                            <span className="text-xs font-black text-white bg-black/75 px-1.5 rounded tracking-wider">
                                                {debateMomentumValue}/100
                                            </span>
                                        </div>
                                    </div>
                                    <div className="flex justify-between gap-3 text-xs font-semibold text-[var(--av-muted)] mt-1.5 px-1">
                                        <span>{t('adventure.debate_opponent')}</span>
                                        <span>{t('adventure.debate_you')}</span>
                                    </div>
                                </div>
                            )}
                            <p className="text-xs leading-relaxed text-[var(--av-muted)] mt-2">{t('adventure.explore_hint')}</p>
                        </div>
<div className="flex flex-wrap gap-2 mt-3">                            {AdventureAudioControls && <AdventureAudioControls soundEnabled={soundEnabled} t={t} />}
                            {isTeacherMode && adventureState.currentScene && !adventureState.isGameOver && (
                                <button type="button"
                                    data-help-key="adventure_edit_options" onClick={handleStartOptionEdit}
                                    disabled={isEditingOptions}
                                    className={`min-w-11 min-h-11 flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold transition-colors motion-reduce:transition-none border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--av-focus)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--av-surface)] ${isEditingOptions ? 'bg-[var(--av-wash)] text-[var(--av-muted)] border-[var(--av-line)] opacity-50 cursor-not-allowed' : 'bg-[var(--av-surface)] text-[var(--av-ink)] border-[var(--av-control)] hover:bg-[var(--av-wash)]'}`}
                                    title={t('adventure.edit_options_tooltip') || 'Edit choices'}
                                    aria-label={t('adventure.edit_options_tooltip') || 'Edit choices'}
                                >
                                    <Pencil size={14} aria-hidden="true" /> <span className="hidden xl:inline">{t('adventure.edit_options_btn') || 'Edit choices'}</span>
                                </button>
                            )}
                            {isTeacherMode && activeSessionCode && (
                                <button type="button"
                                    data-help-key="democracy_toggle"
                                    onClick={() => {
                                        if (sessionData?.democracy?.isActive && !studentAiAllowed) {
                                            if (typeof addToast === 'function') addToast(t('adventure.class_vote_ai_disabled_toast', 'Class Vote stays ON while Student AI is disabled (enable Student AI in session settings for individual student adventures).'), 'info');
                                            return;
                                        }
                                        toggleDemocracyMode();
                                    }}
                                    className={`min-w-11 min-h-11 flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold transition-colors motion-reduce:transition-none border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--av-focus)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--av-surface)] ${
                                        sessionData?.democracy?.isActive
                                        ? 'bg-teal-700 text-white border-teal-500 ring-2 ring-teal-400'
                                        : 'bg-[var(--av-surface)] text-[var(--av-ink)] border-[var(--av-control)] hover:bg-[var(--av-wash)]'
                                    }`}
                                    title={sessionData?.democracy?.isActive
                                        ? (studentAiAllowed ? 'Class Vote is ON — click to switch to Individual AI Adventure' : 'Class Vote is ON by default while Student AI is off')
                                        : (t('adventure.tooltips.democracy_toggle') || 'Turn on Class Vote (Democracy Mode)')}
                                    aria-label={t('adventure.tooltips.democracy_toggle') || 'Toggle Class Vote (Democracy Mode)'}
                                    aria-pressed={!!sessionData?.democracy?.isActive}
                                >
                                    {sessionData?.democracy?.isActive ? <Users size={14} aria-hidden="true" /> : <User size={14} aria-hidden="true" />}
                                    <span className="hidden sm:inline">{sessionData?.democracy?.isActive ? (t('adventure.democracy_on') || 'Class Vote ON') : (t('adventure.democracy_off') || 'Class Vote OFF')}</span>
                                </button>
                            )}
                            {!isZenMode && (
                            <button type="button"
                                aria-label={t('adventure.maximize_tooltip') || 'Focus view'}
                                onClick={handleSetIsZenModeToTrue}
                                className="min-w-11 min-h-11 flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold transition-colors motion-reduce:transition-none border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--av-focus)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--av-surface)] bg-[var(--av-surface)] text-[var(--av-ink)] border-[var(--av-control)] hover:bg-[var(--av-wash)]"
                                title={t('adventure.maximize_tooltip') || 'Focus view'}
                            >
                                <Maximize size={14} aria-hidden="true"/>
                                <span className="hidden sm:inline">{t('adventure.view_button') || 'Focus'}</span>
                            </button>
                            )}
                            {/* Not for a live student: the teacher's next broadcast overwrites a student's restart. */}
                            {renderOfflineButton()}
                            {!(!isTeacherMode && activeSessionCode) && !soloStudentAiOff && !offlinePlay && <button type="button"
                                data-help-key="adventure_start_btn"
                                onClick={() => {
                                    const hasProgress = Boolean(adventureState.currentScene || (Array.isArray(adventureState.history) && adventureState.history.length > 0));
                                    if (hasProgress && !confirmRestart) { setConfirmRestart(true); return; }
                                    setConfirmRestart(false);
                                    handleStartAdventure();
                                }}
                                onBlur={() => { if (confirmRestart) setConfirmRestart(false); }}
                                disabled={adventureState.isLoading || isProcessing}
                                className={`min-w-11 min-h-11 flex items-center gap-2 border px-3 py-2 rounded-xl text-xs font-semibold transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--av-focus)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--av-surface)] ${confirmRestart ? 'bg-rose-50 text-rose-800 border-rose-500 hover:bg-rose-100' : 'bg-[var(--av-surface)] text-[var(--av-ink)] border-[var(--av-control)] hover:bg-[var(--av-wash)]'}`}
                            >
                                <RefreshCw size={14} className={adventureState.isLoading ? "animate-spin motion-reduce:animate-none" : ""} aria-hidden="true" /> {confirmRestart ? (t('adventure.confirm_restart') || 'Confirm restart') : (t('adventure.restart') || 'Restart')}
                            </button>}
</div>
                        </details>
                        </div>
                    </div>
                    {!adventureState.isImmersiveMode && !adventureState.currentScene && !isZenMode && onToggleSidebar && (
                        <div className="flex justify-end shrink-0">
                            <button type="button"
                                data-adventure-toggle-sidebar
                                aria-pressed={isSidebarCollapsed}
                                aria-label={isSidebarCollapsed ? (t('common.restore_view') || 'Show left panel') : (t('common.maximize_view') || 'Collapse left panel')}
                                title={isSidebarCollapsed ? (t('common.restore_view') || 'Show left panel') : (t('common.maximize_view') || 'Collapse left panel')}
                                onClick={onToggleSidebar}
                                className="min-w-11 min-h-11 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 shadow-sm transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2"
                            >
                                {isSidebarCollapsed ? <Minimize size={14} aria-hidden="true" /> : <Maximize size={14} aria-hidden="true" />}
                                <span>{isSidebarCollapsed ? (adventureSettingsText(t, 'show_left_panel', 'Show panel')) : (adventureSettingsText(t, 'hide_left_panel', 'Hide panel'))}</span>
                            </button>
                        </div>
                    )}
                    <div data-adventure-canvas style={adventureVisualTokens(theme)} className="flex-grow min-h-0 bg-[var(--av-wash)] rounded-3xl border border-[var(--av-line)] shadow-inner overflow-hidden flex flex-col relative">
                        <div data-adventure-flow ref={node => { flowRef.current = node; if (adventureScrollRef) adventureScrollRef.current = node; }} className={adventureState.isImmersiveMode ? 'contents' : 'flex-grow min-h-0 overflow-y-auto overscroll-contain custom-scrollbar'}>
                        {!adventureState.isImmersiveMode ? (
                        <div data-adventure-story className={`p-4 sm:p-6 space-y-6${isPlaying && playingContentId === 'adventure-active' && !adventureState.currentScene && !adventureState.isLoading ? ' pb-24' : ''}`}>
                            {!adventureState.currentScene && adventureState.history.length === 0 && !adventureState.isLoading && (
                                <div className="min-h-full flex flex-col items-center py-4 sm:py-10 animate-in fade-in zoom-in duration-300 motion-reduce:animate-none">
                                    {offlinePlay ? (
                                        <AdventureOfflinePlayer key={offlineAdventure.item.id} story={offlineAdventure.story} t={t} theme={theme}
                                            onReflect={typeof props.setHistory === 'function' ? (scene, text, review) => saveOfflineReflection(props.setHistory, offlineAdventure.item, offlineAdventure.story, scene, text, t, review) : undefined}
                                            reflections={(findOfflineReflection(props.history, offlineAdventure.item.id) || { data: {} }).data.reflections} />
                                    ) : soloStudentAiOff ? (
                                        <p data-adventure-solo-ai-off role="status" className="max-w-md my-auto text-center text-sm font-medium text-[var(--av-ink)]">
                                            {adventureSettingsText(t, 'solo_needs_ai', "Adventure needs AI, which isn't available here. Join your teacher's live adventure to play.")}
                                        </p>
                                    ) : hasSavedAdventure && !showNewGameSetup ? (
                                        <div style={adventureVisualTokens(theme)} className="max-w-md w-full text-center space-y-6 my-auto">
                                            <div className="bg-[var(--av-surface)] text-[var(--av-ink)] p-4 sm:p-8 rounded-3xl shadow-[var(--av-shadow)] border-2 border-[var(--av-line)]">
                                                <div className="w-20 h-20 bg-[var(--av-wash)] rounded-full flex items-center justify-center mx-auto mb-4 text-[var(--av-accent)] shadow-sm border-2 border-[var(--av-line)]">
                                                    <MapIcon size={40} aria-hidden="true" />
                                                </div>
                                                <h2 className="text-2xl font-black text-[var(--av-ink)] mb-2">{t('adventure.paused_title')}</h2>
                                                <p className="text-[var(--av-muted)] mb-6 font-medium">
                                                    {t('adventure.paused_desc')}
                                                </p>
                                                <button type="button"
                                                    aria-label={t('adventure.resume') || 'Resume adventure'}
                                                    data-help-key="adventure_resume_btn" onClick={handleResumeAdventure}
                                                    className="min-h-11 w-full py-4 bg-[var(--av-accent)] text-[var(--av-surface)] border border-[var(--av-accent)] rounded-xl font-black text-lg shadow-lg hover:scale-105 hover:underline transition-all motion-reduce:transition-none motion-reduce:transform-none flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--av-focus)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--av-surface)]"
                                                >
                                                    <History size={20} aria-hidden="true"/> {t('adventure.resume') || 'Resume adventure'}
                                                </button>
                                            </div>
                                            <button type="button"
                                                aria-label={t('adventure.start_overwrite') || 'Start new adventure'}
                                                onClick={handleSetShowNewGameSetupToTrue}
                                                className="min-h-11 text-[var(--av-ink)] hover:text-red-700 font-bold text-xs flex items-center justify-center gap-2 transition-colors motion-reduce:transition-none px-3 py-2 uppercase tracking-wider rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--av-focus)] focus-visible:ring-offset-2"
                                            >
                                                <RefreshCw size={12} aria-hidden="true"/> {t('adventure.start_overwrite') || 'Start new adventure'}
                                            </button>
                                        </div>
                                    ) : (
                                        <div style={adventureVisualTokens(theme)} className="w-full max-w-5xl bg-[var(--av-surface)] text-[var(--av-ink)] rounded-2xl shadow-[var(--av-shadow)] border-2 border-[var(--av-line)] overflow-hidden relative my-auto">
                                            {hasSavedAdventure && (
                                                <button type="button"
                                                    aria-label={t('adventure.back_to_resume') || 'Back to saved adventure'}
                                                    onClick={handleSetShowNewGameSetupToFalse}
                                                    data-av-sm-start="4" className="absolute top-2 start-2 sm:top-4 min-w-11 min-h-11 text-white hover:bg-white/20 p-2 rounded-full transition-colors motion-reduce:transition-none z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-indigo-600"
                                                    title={t('adventure.back_to_resume') || 'Back to saved adventure'}
                                                >
                                                    <ArrowDown className="rotate-90" size={20} aria-hidden="true"/>
                                                </button>
                                            )}
                                            <div className={`p-5 sm:p-7 text-white flex justify-between items-center relative overflow-hidden ${theme === 'contrast' ? 'bg-black border-b-2 border-white' : 'bg-gradient-to-br from-indigo-950 via-indigo-900 to-teal-900'}`}>
                                                <div className="flex-grow text-center px-8 sm:px-12 relative z-10">
                                                    <h2 className="text-xl sm:text-2xl font-black uppercase tracking-wide sm:tracking-widest flex items-center justify-center gap-2">
                                                        <MapIcon size={24} aria-hidden="true"/> {t('adventure.title')}
                                                    </h2>
                                                    <p className="text-white text-sm font-medium mt-2 leading-relaxed">{!isTeacherMode && studentProjectSettings.adventurePermissions?.lockAllSettings ? adventureSettingsText(t, 'ready_title', 'Your adventure is ready') : t('adventure.setup_subtitle')}</p>
                                                </div>
                                            </div>
                                            <div className="p-4 sm:p-6">
                                                {props.sourceTopic && <p className="mb-3 text-sm font-semibold text-[var(--av-ink)]" style={adventureVisualTokens(theme)}>{props.sourceTopic}</p>}
                                                <AdventureSetupSummary {...props}/>
                                                <AdventureLearningProfiles {...props}/>
                                            {(() => {
                                                const _teacherDoor = typeof window !== 'undefined' && typeof window.__alloAiSetupDoorway === 'function' ? window.__alloAiSetupDoorway('text', t) : null;
                                                const _teacherAiReady = _aiUsable('text', props.callGemini || (typeof window !== 'undefined' ? window.callGemini : undefined)) && !(_teacherDoor && _teacherDoor.disabled);
                                                const _AlloAiSetupNotice = typeof window !== 'undefined'
                                                    ? ((window.AlloModules && (window.AlloModules.AlloAiSetupNotice || window.AlloModules.AiSetupNotice)) || window.AlloAiSetupNotice)
                                                    : null;
                                                return (
                                                    <>
                                                        <div className="py-4 mb-4 flex justify-center">
                                                            <button type="button"
                                                                aria-label={t('adventure.start')}
                                                                onClick={() => executeStartAdventure()}
                                                                disabled={adventureState.isLoading || (isTeacherMode && !_teacherAiReady)} aria-busy={adventureState.isLoading}
                                                                title={isTeacherMode && !_teacherAiReady && _teacherDoor ? _teacherDoor.title : undefined}
                                                                className="min-h-11 w-full md:w-auto px-8 sm:px-16 py-4 bg-[var(--av-accent)] text-[var(--av-surface)] border border-[var(--av-accent)] font-black text-lg rounded-full shadow-xl hover:shadow-2xl hover:scale-105 hover:underline transition-all motion-reduce:transition-none motion-reduce:transform-none flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--av-focus)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--av-surface)]"
                                                            >
                                                                <Sparkles size={20} className="animate-pulse motion-reduce:animate-none" aria-hidden="true"/>
                                                                {t('adventure.start')}
                                                            </button>
                                                        </div>
                                                        {isTeacherMode && !_teacherAiReady && !(typeof window !== 'undefined' && window.__alloStudentAiDisabled === true) && _AlloAiSetupNotice && (
                                                            <div className="mb-4"><_AlloAiSetupNotice t={t} /></div>
                                                        )}
                                                    </>
                                                );
                                            })()}
                                                {isTeacherMode && <div className="-mt-4 mb-4 flex justify-center">{renderOfflineButton()}</div>}
                                                <AdventureSetupFields {...props} hideSummary/>
                                            </div>
                                        </div>
                                    )}
                                    {studentStoryAllowed && <div data-adventure-student-story-entry className="mt-4 flex justify-center" style={adventureVisualTokens(theme)}>{renderStudentStoryButton()}</div>}
                                </div>
                            )}
                            {!adventureState.isImmersiveMode && !adventureState.currentScene && Boolean(adventureStoryPlainText) && (
                                <div className="w-full max-w-4xl mx-auto flex justify-end">{renderCopyStoryButton(false)}</div>
                            )}
                            <AdventureJourneyNotebook history={adventureState.history} t={t} theme={theme} renderFormattedText={renderFormattedText} />
                            {adventureRecentHistory(adventureState.history).map((entry, i) => (
                                <div key={i} data-adventure-recent className="w-full max-w-4xl mx-auto animate-in motion-reduce:animate-none fade-in slide-in-from-bottom-2 duration-500">
                                    <AdventureHistoryEntry entry={entry} t={t} theme={theme} renderFormattedText={renderFormattedText} />
                                </div>
                            ))}
                            {adventureState.crisisAlert && (
                                <div data-adventure-crisis-alert role="alert" className="w-full max-w-4xl mx-auto mb-3 rounded-2xl border-2 border-red-600 bg-red-50 p-4 text-sm text-red-950 space-y-2 shadow-sm">
                                    <p className="m-0 font-bold leading-relaxed">{adventureState.crisisAlert.message}</p>
                                    <div className="flex flex-wrap gap-2">
                                        <a href="tel:988" className="min-h-11 inline-flex items-center px-3 py-1.5 rounded-lg bg-red-700 text-white text-xs font-bold no-underline">Call or Text 988</a>
                                        <a href="sms:741741" className="min-h-11 inline-flex items-center px-3 py-1.5 rounded-lg border border-red-600 bg-white text-red-900 text-xs font-bold no-underline">Text HOME to 741741</a>
                                        {typeof setAdventureState === 'function' && (
                                            <button type="button" onClick={function () { setAdventureState(function (p) { return { ...p, crisisAlert: null }; }); }} className="min-h-11 px-3 py-1.5 rounded-lg border border-red-400 bg-white text-red-900 text-xs font-semibold">Dismiss</button>
                                        )}
                                    </div>
                                </div>
                            )}
                            {!failedAdventureAction && <AdventureTurnStatus state={adventureState} t={t} theme={theme} />}
                            {adventureState.currentScene && (
                                <div role="region" data-adventure-current-scene tabIndex={-1} aria-labelledby="adventure-current-scene-heading" className="flex justify-center animate-in fade-in slide-in-from-bottom-4 duration-700 motion-reduce:animate-none">
                                    <div style={adventureVisualTokens(theme)} className="w-full max-w-4xl bg-[var(--av-surface)] text-[var(--av-ink)] p-4 sm:p-6 rounded-3xl border border-[var(--av-line)] border-t-[3px] border-t-[var(--av-accent)] shadow-[var(--av-shadow)] relative min-w-0">
                                        <div className="flex flex-wrap justify-between items-center gap-3 mb-4">
                                            <div className="flex flex-wrap items-center gap-3 min-w-0">
                                                <h4 id="adventure-current-scene-heading" className="text-xs font-bold text-[var(--av-accent)] uppercase tracking-wider flex items-center gap-2"><Flag size={12} aria-hidden="true"/> {t('adventure.current_scene')}</h4>
                                                {!adventureState.isGameOver && !adventureState.isLoading && <button type="button" data-adventure-jump-to-actions
                                                  className="min-h-11 px-3 py-2 text-xs font-semibold rounded-xl border border-[var(--av-control)] text-[var(--av-ink)] bg-[var(--av-wash)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--av-focus)]"
                                                  onClick={() => { const target = flowRef.current?.querySelector('[data-adventure-actions="standard"]'); if (target) { flowRef.current.scrollTop += target.getBoundingClientRect().top - flowRef.current.getBoundingClientRect().top; target.focus({ preventScroll: true }); } }}>
                                                  {usesWrittenResponse ? adventureSettingsText(t, 'jump_to_response', 'Write a response ↓') : adventureSettingsText(t, 'jump_to_choices', 'Go to choices ↓')}
                                                </button>}
                                            </div>
                                            {(adventureState.sceneImage || adventureState.sceneImagePreview) && (
                                                <div data-adventure-image-controls className="flex flex-wrap items-center gap-2 w-full sm:w-auto min-w-0">
                                                    <label className="min-w-0 flex flex-wrap items-center gap-x-2 gap-y-1 rounded-xl border border-[var(--av-line)] bg-[var(--av-wash)] px-3 text-[var(--av-muted)]">
                                                        <span className="flex items-center gap-1.5 text-xs font-semibold"><ImageIcon size={14} aria-hidden="true" />{t('common.adjust_image_size')}</span>
                                                        <input aria-label={t('common.adjust_image_size')} aria-valuetext={adventureImageSize + ' px'}
                                                            type="range" min="150" max="600" step="50" value={adventureImageSize}
                                                            onChange={(e) => setAdventureImageSize(Number(e.target.value))}
                                                            className="w-24 h-11 max-w-full cursor-pointer accent-[var(--av-accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--av-focus)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--av-surface)] rounded-lg"
                                                        />
                                                        <span aria-hidden="true" className="text-xs font-medium tabular-nums">{adventureImageSize} px</span>
                                                    </label>
                                                    <button type="button" ref={fullIllustrationButtonRef} aria-haspopup="dialog" aria-expanded={showFullIllustration} onClick={() => setShowFullIllustration(true)}
                                                        className="min-h-11 min-w-0 px-3 py-2 rounded-xl border border-[var(--av-control)] text-[var(--av-ink)] bg-[var(--av-surface)] hover:bg-[var(--av-wash)] aria-pressed:bg-[var(--av-wash)] aria-pressed:border-[var(--av-accent)] aria-pressed:ring-1 aria-pressed:ring-[var(--av-accent)] text-xs font-semibold flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--av-focus)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--av-surface)]">
                                                        <Maximize size={14} aria-hidden="true" className="shrink-0" />{adventureSettingsText(t, 'full_illustration', 'Full illustration')}
                                                    </button>
                                                    {showFullIllustration && (
                                                        <div data-adventure-illustration-lightbox role="presentation" className="no-print print:hidden fixed inset-0 z-[260] flex items-center justify-center bg-slate-950/90 backdrop-blur-sm p-3 sm:p-6" onMouseDown={(event) => { if (event.target === event.currentTarget) closeFullIllustration(); }}>
                                                            <div role="dialog" aria-modal="true" aria-label={adventureSettingsText(t, 'full_illustration', 'Full illustration')} className="relative flex w-full items-center justify-center">
                                                                <img src={adventureState.sceneImage || adventureState.sceneImagePreview} alt="" decoding="async" className="block h-auto w-[96vw] max-w-[1600px] max-h-[92vh] rounded-2xl object-contain shadow-2xl" />
                                                                <button ref={fullIllustrationCloseRef} type="button" onClick={closeFullIllustration} aria-label={t('common.close') || 'Close'}
                                                                    className="absolute end-2 top-2 min-h-11 min-w-11 rounded-full border border-white/40 bg-black/70 p-2 text-white hover:bg-black/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-300 focus-visible:ring-offset-2 focus-visible:ring-offset-black">
                                                                    <X size={18} aria-hidden="true" />
                                                                </button>
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                        {(adventureState.sceneImage || adventureState.sceneImagePreview) ? (
                                        <div data-adventure-illustration className="mb-5 rounded-2xl overflow-hidden bg-[var(--av-wash)] border border-[var(--av-line)] shadow-inner relative group transition-all duration-300 motion-reduce:transition-none" style={{ minHeight: adventureImageSize + 'px' }}>
                                            {(adventureState.sceneImage || adventureState.sceneImagePreview) ? (
                                                <>
                                                    <img loading="lazy"
                                                        src={adventureState.sceneImage || adventureState.sceneImagePreview}
                                                        alt=""
                                                        style={{ height: `${adventureImageSize}px`, objectFit: 'cover', filter: !adventureState.sceneImage && adventureState.sceneImagePreview ? 'blur(1.5px) saturate(0.9)' : 'none' }}
                                                        className="block w-full animate-in fade-in duration-500 transition-[filter,opacity] motion-reduce:animate-none motion-reduce:transition-none"
                                                        decoding="async"
                                                    />
                                                    {!adventureState.sceneImage && adventureState.sceneImagePreview && (
                                                        <div role="status" aria-live="polite" className="absolute start-3 bottom-3 bg-slate-950/80 text-white text-xs font-bold px-3 py-2 rounded-full shadow-lg backdrop-blur-sm">
                                                            {adventureState.imagePolishStage === 'matching' ? (t('adventure.matching_cast') || 'Matching your cast…') : (t('adventure.polishing_scene') || 'Polishing scene details…')}
                                                        </div>
                                                    )}
                                                    <div aria-hidden="true" className="absolute top-2 end-2 bg-black/60 text-white text-xs px-2 py-1 rounded-full opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity motion-reduce:transition-none backdrop-blur-sm">
                                                        <Sparkles size={10} className="inline me-1"/> {t('adventure.nano_badge')}
                                                    </div>
                                                </>
                                            ) : (
                                                <div role="status" aria-live="polite" aria-atomic="true" className="absolute inset-0 flex items-center justify-center text-[var(--av-muted)] flex-col gap-2">
                                                    {adventureState.isImageLoading ? (
                                                        <>
                                                            <ImageIcon size={24} className="animate-pulse motion-reduce:animate-none" aria-hidden="true"/>
                                                            <span className="text-xs font-medium animate-pulse motion-reduce:animate-none">{adventureState.loadingStage || t('adventure.generating_scene')}</span>
                                                        </>
                                                    ) : (
                                                        <>
                                                            <ImageIcon size={24} className="opacity-40" aria-hidden="true"/>
                                                            <p className="text-sm font-bold">{t('adventure.no_image')}</p>
                                                        </>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                        ) : adventureState.isImageLoading ? <p role="status" className="mb-3 text-xs text-[var(--av-muted)]">{adventureState.loadingStage && <span>{adventureState.loadingStage} </span>}{adventureSettingsText(t, 'illustration_loading', 'Creating an illustration. You can start reading now.')}</p> : null}
                                        <div data-adventure-prose className="prose prose-sm text-[var(--av-ink)] font-medium font-serif text-base leading-relaxed max-w-[68ch] mx-auto [overflow-wrap:break-word] [word-break:normal] [hyphens:none]">
                                            <div className="space-y-4" onPointerEnter={() => { if (prewarmAdventureAudio && adventureState.currentScene) prewarmAdventureAudio(adventureState.currentScene.text, adventureState.currentScene.voices); }}>
                                                {(() => {
                                                    const paragraphs = adventureState.currentScene.text.split(/\n{2,}/);
                                                    let sentenceCounter = 0;
                                                    return paragraphs.map((para, pIdx) => {
                                                        const isTable = para.trim().startsWith('|') || para.includes('\n|');
                                                        if (isTable) {
                                                            return (
                                                                <div key={pIdx} className="overflow-x-auto my-3 text-sm not-italic">
                                                                    {renderFormattedText(para, false, theme === 'dark' || theme === 'contrast')}
                                                                </div>
                                                            );
                                                        }
                                                        const sentences = splitTextToSentences(para);
                                                        if (sentences.length === 0) return null;
                                                        return (
                                                            <p key={pIdx} className="mb-4 leading-relaxed">
                                                                {sentences.map((s, sIdx) => {
                                                                    const currentGlobalIdx = sentenceCounter;
                                                                    sentenceCounter++;
                                                                    const isActive = playbackState.currentIdx === currentGlobalIdx && playingContentId === 'adventure-active';
                                                                    const isHtmlHeader = /^<h([1-6])[^>]*>/i.test(s.trim());
                                                                    const isHeader = s.trim().startsWith('#') || isHtmlHeader;
                                                                    const cleanText = isHeader ? (isHtmlHeader ? s.trim().replace(/<\/?h[1-6][^>]*>/gi, '') : s.trim().replace(/^#+\s*/, '')) : s;
                                                                    // Per-sentence read-aloud: the sentence TEXT is the control (click or
                                                                    // Enter/Space). The former inline speaker button (52c353dea) was removed
                                                                    // 2026-07-16 per Aaron — redundant with click-to-karaoke and visually
                                                                    // clunky — while keeping its keyboard/SR semantics on the span itself.
                                                                    return (
                                                                        <span
                                                                            key={sIdx}
                                                                            id={`sentence-${currentGlobalIdx}`}
                                                                            role="button"
                                                                            tabIndex={0}
                                                                            aria-pressed={isActive}
                                                                            data-adventure-sentence={currentGlobalIdx}
                                                                            data-karaoke-sentence={currentGlobalIdx}
                                                                            data-karaoke-active={isActive ? 'true' : undefined}
                                                                            aria-label={(t('adventure.read_aloud_title') || t('common.click_read_aloud') || 'Read aloud') + ': ' + cleanText.replace(/\*\*/g, '').trim()}
                                                                            title={t('adventure.read_aloud_title') || t('common.click_read_aloud')}
                                                                            onClick={(e) => {
                                                                                if (e.target !== e.currentTarget && e.target?.closest?.('button, a, [role="button"]')) return;
                                                                                e.stopPropagation();
                                                                                if (e.detail > 0 && typeof e.currentTarget?.blur === 'function') e.currentTarget.blur();
                                                                                handleSpeak(adventureState.currentScene.text, 'adventure-active', currentGlobalIdx);
                                                                            }}
                                                                            onKeyDown={(e) => {
                                                                                if (e.isComposing || e.nativeEvent?.isComposing || e.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey) return;
                                                                                if (e.key === 'Enter' || e.key === ' ') {
                                                                                    if (e.target !== e.currentTarget && e.target?.closest?.('button, a, [role="button"]')) return;
                                                                                    e.preventDefault();
                                                                                    e.stopPropagation();
                                                                                    handleSpeak(adventureState.currentScene.text, 'adventure-active', currentGlobalIdx);
                                                                                }
                                                                            }}
                                                                            className={`transition-colors duration-300 motion-reduce:transition-none rounded px-1 py-0.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-400 ${isActive ? 'bg-yellow-200 text-black shadow-sm' : 'hover:bg-[var(--av-wash)]'} ${isHeader ? 'font-bold block text-lg mt-2' : ''}`}
                                                                        >
                                                                            {formatInteractiveText(cleanText.replace(/\*\*([^*]+)\*\*/g, '$1'), false, (theme === 'dark' || theme === 'contrast') && !isActive)}
                                                                            {" "}
                                                                        </span>
                                                                    );
                                                                })}
                                                            </p>
                                                        );
                                                    });
                                                })()}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}
                            {adventureState.isGameOver && (() => {
                                const _isDefeat = adventureEpisodeDepleted(adventureState);
                                return <>
                                    {!_isDefeat && adventureState.canStartSequel && <div aria-hidden="true"><ConfettiExplosion /></div>}
                                    <AdventureEpisodeRecap journal={episodeJournal} state={adventureState} t={t} theme={theme} mode={adventureInputMode} social={props.isSocialStoryMode} minimumXP={studentProjectSettings.adventureMinXP} isProcessing={isProcessing} onExport={handleSetShowStorybookExportModalToTrue} onSequel={handleStartSequel} canContinue={(isTeacherMode || !activeSessionCode) && !soloStudentAiOff} />
                                </>;
                            })()}
                        </div>
                        ) : (
                            <div className="relative w-full h-full bg-black rounded-xl overflow-hidden shadow-2xl group select-none relative">
                                <style>{`
                                  @keyframes adventure-ken-burns {
                                    0% { transform: scale(1) translate(0, 0); }
                                    100% { transform: scale(1.1) translate(-1%, -1%); }
                                  }
                                  .adventure-ken-burns { animation: adventure-ken-burns 20s ease-in-out infinite alternate; }
                                  @media (prefers-reduced-motion: reduce) {
                                    .adventure-ken-burns { animation: none; }
                                  }
                                `}</style>
                                {(adventureState.sceneImage || adventureState.sceneImagePreview) ? (
                                    <img loading="lazy"
                                        src={adventureState.sceneImage || adventureState.sceneImagePreview}
                                        className={`absolute inset-0 w-full h-full ${immersiveHideUI ? 'object-contain' : 'object-cover'} transition-opacity duration-700 adventure-ken-burns motion-reduce:animate-none motion-reduce:transition-none`}
                                        alt=""
                                    />
                                ) : (
                                    <div role="status" aria-live="polite" aria-atomic="true" className="absolute inset-0 bg-slate-900 flex items-center justify-center flex-col gap-4 text-slate-200">
                                        {adventureState.isImageLoading ? (
                                            <>
                                                <RefreshCw size={48} className="animate-spin motion-reduce:animate-none text-indigo-300" aria-hidden="true"/>
                                                <p className="text-sm font-bold animate-pulse motion-reduce:animate-none">{adventureState.loadingStage || t('adventure.generating_scene')}</p>
                                            </>
                                        ) : (
                                            <>
                                                <ImageIcon size={48} className="opacity-40" aria-hidden="true"/>
                                                <p className="text-sm font-bold">{t('adventure.no_image')}</p>
                                            </>
                                        )}
                                    </div>
                                )}
                                {!adventureState.sceneImage && adventureState.sceneImagePreview && (
                                    <div role="status" aria-live="polite" className="absolute left-1/2 top-5 -translate-x-1/2 z-20 bg-black/75 text-white text-xs font-bold px-4 py-2 rounded-full shadow-lg backdrop-blur-sm">
                                        {adventureState.imagePolishStage === 'matching' ? (t('adventure.matching_cast') || 'Matching your cast…') : (t('adventure.polishing_scene') || 'Polishing scene details…')}
                                    </div>
                                )}
                                {theme !== 'contrast' && (
                                    <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent opacity-90 pointer-events-none"></div>
                                )}
                                <div data-av-inset-row="true" className="absolute top-4 grid grid-cols-[minmax(0,1fr)_auto] gap-2 items-start z-40">
                                    {/* One wrapping row of content-sized pills: as a column, the meter pills stretched to
                                        the full width of the illustration and read as two bars across the scene. */}
                                    <div className="flex flex-wrap items-center gap-2 min-w-0">
                                        <div className="bg-black/60 backdrop-blur-md text-white border border-white/20 px-3 py-1 rounded-full text-xs font-bold w-fit max-w-full break-words shadow-sm">
                                            {t('common.level_abbrev')} {adventureState.level}
                                        </div>
                                        {adventureInputMode === 'system' && (
                                            <div className="bg-gradient-to-r from-amber-600/80 to-amber-800/80 backdrop-blur-md text-amber-100 border border-amber-400/50 px-3 py-1 rounded-full text-xs font-bold w-fit shadow-lg flex items-center gap-1.5 animate-pulse motion-reduce:animate-none">
                                                {t('adventure.system_simulation')}
                                            </div>
                                        )}
                                        <div className="flex w-fit max-w-full items-center gap-2 bg-black/60 backdrop-blur-md p-1 pe-3 rounded-full border border-white/20 shadow-sm" title={adventureInputMode === 'system' ? t('adventure.tooltips.stability', { value: energyValue }) : t('adventure.tooltips.energy', { value: energyValue })}>
                                            <div className={`p-1 rounded-full ${adventureInputMode === 'system' ? 'bg-amber-500/20' : 'bg-yellow-500/20'}`}>
                                                <Zap size={12} aria-hidden="true" className={`fill-current ${adventureInputMode === 'system' ? 'text-amber-400' : 'text-yellow-400'}`} />
                                            </div>
                                            <div className="w-12 sm:w-24 min-w-0 h-2 bg-black/50 rounded-full overflow-hidden border border-white/10" role="progressbar" aria-label={adventureInputMode === 'system' ? (t('adventure.tooltips.stability', { value: energyValue }) || `Stability: ${energyValue}%`) : (t('adventure.tooltips.energy', { value: energyValue }) || `Energy: ${energyValue}%`)} aria-valuemin={0} aria-valuemax={100} aria-valuenow={energyValue} aria-valuetext={(t('adventure.meter_valuetext', { meter: adventureInputMode === 'system' ? (t('adventure.stability') || 'Stability') : (t('adventure.energy') || 'Energy'), value: energyValue, level: energyValue < 20 ? (t('adventure.level_low') || 'Low') : energyValue < 50 ? (t('adventure.level_moderate') || 'Moderate') : (t('adventure.level_strong') || 'Strong') }) || '{meter}: {value} of 100 ({level})').replace('{meter}', adventureInputMode === 'system' ? (t('adventure.stability') || 'Stability') : (t('adventure.energy') || 'Energy')).replace('{value}', String(energyValue)).replace('{level}', energyValue < 20 ? (t('adventure.level_low') || 'Low') : energyValue < 50 ? (t('adventure.level_moderate') || 'Moderate') : (t('adventure.level_strong') || 'Strong'))}>
                                                <div
                                                    aria-hidden="true" className={`h-full transition-all duration-500 motion-reduce:transition-none ${adventureInputMode === 'system' ? 'bg-gradient-to-r from-amber-400 to-amber-600' : 'bg-gradient-to-r from-yellow-400 to-orange-500'}`}
                                                    style={{ width: energyValue + '%' }}
                                                ></div>
                                            </div>
                                        </div>
                                        <div className="flex w-fit max-w-full items-center gap-2 bg-black/60 backdrop-blur-md p-1 pe-3 rounded-full border border-white/20 shadow-sm" title={t('adventure.tooltips.xp', { current: adventureState.xp, next: adventureState.xpToNextLevel })}>
                                            <div className="bg-indigo-500/20 p-1 rounded-full">
                                                <Trophy size={12} className="text-indigo-300 fill-current" aria-hidden="true" />
                                            </div>
                                            <div className="w-12 sm:w-24 min-w-0 h-2 bg-black/50 rounded-full overflow-hidden border border-white/10" role="progressbar" aria-label={t('common.xp') || 'XP'} aria-valuemin={0} aria-valuemax={xpMax} aria-valuenow={xpValue} aria-valuetext={t('adventure.tooltips.xp', { current: xpValue, next: xpMax })}>
                                                <div
                                                    className="h-full bg-gradient-to-r from-indigo-400 to-purple-500 transition-all duration-500 motion-reduce:transition-none" aria-hidden="true"
                                                    style={{ width: xpProgressPercent + '%' }}
                                                ></div>
                                            </div>
                                        </div>
                                        {Number(adventureState.activeXpMultiplier) > 1 && Number(adventureState.activeXpBoostTurns) > 0 && (
                                            <div
                                                className="bg-black/60 backdrop-blur-md text-amber-200 border border-amber-400/40 px-2.5 py-1 rounded-full text-xs font-bold flex items-center gap-1 shadow-sm tabular-nums"
                                                title={(t('adventure.xp_boost_active') || `${adventureState.activeXpMultiplier}x XP boost`) + ` (${adventureState.activeXpBoostTurns})`}
                                            >
                                                <span aria-hidden="true">⚡</span>
                                                <span>{adventureState.activeXpMultiplier}× ({adventureState.activeXpBoostTurns})</span>
                                            </div>
                                        )}
                                        {props.adventureChanceMode !== false && Number(adventureState.activeRollModifier) !== 0 && (
                                            <div
                                                className="bg-black/60 backdrop-blur-md text-indigo-200 border border-indigo-400/40 px-2.5 py-1 rounded-full text-xs font-bold flex items-center gap-1 shadow-sm tabular-nums"
                                                title={t('adventure.roll_modifier_active') || 'Active d20 roll modifier'}
                                            >
                                                <span aria-hidden="true">🎲</span>
                                                <span>{Number(adventureState.activeRollModifier) > 0 ? '+' : ''}{adventureState.activeRollModifier} d20</span>
                                            </div>
                                        )}
                                        {adventureInputMode === 'debate' && (
                                            <div
                                                className="bg-black/60 backdrop-blur-md text-white border border-white/20 px-2.5 py-1 rounded-full text-xs font-bold flex items-center gap-1 shadow-sm tabular-nums"
                                                title={t('adventure.debate_you') + ': ' + debateMomentumValue + '%'}
                                            >
                                                <Scale size={12} aria-hidden="true" className="text-teal-300" />
                                                <span>{debateMomentumValue}%</span>
                                            </div>
                                        )}
                                    </div>
                                    <div className="flex flex-col items-end gap-2">
                                        <div className="flex gap-2">
                                            <button type="button"
                                                aria-label={adventureAutoRead ? t('adventure.auto_read_off_tooltip') : t('adventure.auto_read_on_tooltip')}
                                                aria-pressed={adventureAutoRead}
                                                data-help-key="adventure_immersive_autoread"
                                                onClick={() => {
                                                    const newState = !adventureAutoRead;
                                                    setAdventureAutoRead(newState);
                                                    if (!newState) stopPlayback();
                                                }}
                                                className={`min-w-11 min-h-11 backdrop-blur-md border p-2 rounded-full transition-all motion-reduce:transition-none shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-300 focus-visible:ring-offset-2 focus-visible:ring-offset-black ${adventureAutoRead ? 'bg-indigo-600 text-white border-indigo-400 ring-2 ring-indigo-400/50' : 'bg-black/50 text-white/70 border-white/20 hover:bg-white/20 hover:text-white'}`}
                                                title={adventureAutoRead ? t('adventure.auto_read_off_tooltip') : t('adventure.auto_read_on_tooltip')}
                                            >
                                                {adventureAutoRead ? <Volume2 size={16} className="fill-current" aria-hidden="true" /> : <VolumeX size={16} aria-hidden="true" />}
                                            </button>
                                            {adventureFluencyEnabled && adventureState.currentScene && (
                                                <button type="button"
                                                    aria-label={t('adventure.fluency_title') || 'Practice reading this scene'}
                                                    aria-haspopup="dialog"
                                                    data-help-key="adventure_immersive_reading_practice"
                                                    onClick={() => { stopPlayback(); setAdventureFluencyOpen(true); }}
                                                    className="min-w-11 min-h-11 bg-rose-800/90 backdrop-blur-md text-white border border-rose-400 p-2 rounded-full hover:bg-rose-700 transition-all motion-reduce:transition-none shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-300 focus-visible:ring-offset-2 focus-visible:ring-offset-black"
                                                    title={t('adventure.fluency_title') || 'Practice reading this scene'}
                                                >
                                                    <Mic size={16} aria-hidden="true" />
                                                </button>
                                            )}
                                            <button type="button"
                                                aria-label={immersiveHideUI ? t('adventure.show_ui') : t('adventure.hide_ui')}
                                                aria-pressed={immersiveHideUI}
                                                data-help-key="adventure_immersive_toggle_ui" onClick={handleToggleImmersiveHideUI}
                                                className={`min-w-11 min-h-11 backdrop-blur-md border p-2 rounded-full transition-all motion-reduce:transition-none shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-300 focus-visible:ring-offset-2 focus-visible:ring-offset-black ${immersiveHideUI ? 'bg-indigo-600 text-white border-indigo-400 ring-2 ring-indigo-400/50' : 'bg-black/50 text-white/70 border-white/20 hover:bg-white/20 hover:text-white'}`}
                                                title={immersiveHideUI ? t('adventure.show_ui') : t('adventure.hide_ui')}
                                            >
                                                {immersiveHideUI ? <EyeOff size={16} aria-hidden="true" /> : <Eye size={16} aria-hidden="true" />}
                                            </button>
                                            <button type="button"
                                                aria-label={t('adventure.tooltips.exit_immersive') || 'Exit immersive mode'}
                                                data-help-key="adventure_immersive_exit" onClick={handleExitAdventureImmersive}
                                                className="min-w-11 min-h-11 bg-black/50 backdrop-blur-md text-white border border-white/40 p-2 rounded-full hover:bg-white/20 transition-all motion-reduce:transition-none shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-300 focus-visible:ring-offset-2 focus-visible:ring-offset-black"
                                                title={t('adventure.tooltips.exit_immersive') || 'Exit immersive mode'}
                                            >
                                                <Minimize size={16} aria-hidden="true" />
                                            </button>
                                        </div>
                                        {adventureState.isImmersiveMode && Boolean(adventureStoryPlainText) && renderCopyStoryButton(true)}
                                        <button type="button"
                                            onClick={() => setAdventureState(prev => ({ ...prev, isShopOpen: true }))}
                                            aria-label={(t('adventure.shop_title') || 'Adventure Shop') + ' — ' + t('adventure.tooltips.gold', { value: adventureState.gold })}
                                            title={(t('adventure.shop_title') || 'Shop') + ': ' + t('adventure.tooltips.gold', { value: adventureState.gold })}
                                            className="min-w-11 min-h-11 bg-black/50 backdrop-blur-md text-yellow-300 border border-yellow-500/60 hover:bg-white/20 px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1 shadow-sm transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-300 focus-visible:ring-offset-2 focus-visible:ring-offset-black"
                                        >
                                            <span className="text-sm" aria-hidden="true">💰</span> {adventureState.gold}
                                            {Number(adventureState.activeGoldBuffTurns) > 0 && (
                                                <span className="ml-0.5 text-xs text-amber-200 tabular-nums">+{adventureState.activeGoldBuffTurns}</span>
                                            )}
                                        </button>
                                        <div ref={immersiveInventoryRef} className="relative">
                                            <button type="button"
                                                ref={immersiveInventoryButtonRef}
                                                aria-label={t('adventure.inventory') || 'Inventory'}
                                                aria-expanded={showImmersiveInventory}
                                                aria-controls="adventure-immersive-inventory"
                                                data-help-key="adventure_immersive_inventory" onClick={(e) => {
                                                    e.stopPropagation();
                                                    setShowImmersiveInventory(!showImmersiveInventory);
                                                }}
                                                className={`min-w-11 min-h-11 backdrop-blur-md border p-2 rounded-full transition-all motion-reduce:transition-none shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-300 focus-visible:ring-offset-2 focus-visible:ring-offset-black ${
                                                    showImmersiveInventory
                                                    ? 'bg-indigo-600 text-white border-indigo-400 ring-2 ring-indigo-400/50'
                                                    : 'bg-black/50 text-white border-white/20 hover:bg-white/20'
                                                }`}
                                                title={t('adventure.inventory')}
                                            >
                                                <Backpack size={16} aria-hidden="true" />
                                            </button>
                                            {showImmersiveInventory && (
                                                <div id="adventure-immersive-inventory" role="region" aria-label={t('adventure.inventory')} className="absolute top-full right-0 mt-2 w-72 max-w-[calc(100vw-2rem)] max-h-[65vh] overflow-y-auto overscroll-contain bg-black/80 backdrop-blur-md border border-white/40 rounded-xl p-2 shadow-xl z-50 flex flex-col gap-2 animate-in fade-in slide-in-from-top-2 motion-reduce:animate-none">
                                                    {adventureInputMode === 'system' && enableFactionResources && (
                                                        <div className="border-b border-amber-500/30 pb-2">
                                                            <div className="text-xs font-bold text-amber-200 uppercase tracking-wide mb-1 flex items-center gap-1">
                                                                <span aria-hidden="true">📊</span> {t('adventure.system_state')}
                                                            </div>
                                                            {(adventureState.systemResources || []).length > 0 ? (
                                                                <div className="grid grid-cols-1 gap-1 min-w-0">
                                                                    {adventureState.systemResources.map((resource, idx) => (
                                                                        <div
                                                                            key={`${resource.name}-${idx}`}
                                                                            className="bg-gradient-to-r from-amber-900/40 to-amber-800/20 border border-amber-600/30 rounded-lg px-2 py-1 flex items-center gap-1.5 hover:border-amber-400/50 transition-all motion-reduce:transition-none cursor-default"
                                                                            title={`${resource.name}: ${resource.quantity}${resource.unit || ''} (${resource.type || 'strategic'})`}
                                                                        >
                                                                            <span className="text-sm" aria-hidden="true">{resource.icon || '📊'}</span>
                                                                            <div className="flex flex-col leading-relaxed min-w-0 [overflow-wrap:break-word] [word-break:normal] [hyphens:none]">
                                                                                <span className="text-xs text-amber-100">{resource.name}</span>
                                                                                <span className="text-xs text-amber-200 font-bold">{resource.quantity}{resource.unit && <span className="text-amber-200 font-normal ml-0.5 text-xs">{resource.unit}</span>}</span>
                                                                            </div>
                                                                        </div>
                                                                    ))}
                                                                </div>
                                                            ) : (
                                                                <div className="text-center text-xs text-amber-100 py-1 italic">
                                                                    {t('adventure.system_no_state_vars') || 'No state variables yet'}
                                                                </div>
                                                            )}
                                                        </div>
                                                    )}
                                                    <div>
                                                        {adventureInputMode === 'system' && (
                                                            <div className="text-xs font-bold text-indigo-300 uppercase tracking-wide mb-1 flex items-center gap-1">
                                                                <span aria-hidden="true">📜</span> {t('adventure.policies_agreements') || 'Policies & Agreements'}
                                                            </div>
                                                        )}
                                                        {adventureState.inventory.length > 0 ? (
                                                            <div className="grid grid-cols-4 gap-2">
                                                                {adventureState.inventory.map((item) => (
                                                                    <button
                                                                        key={item.id}
                                                                        type="button"
                                                                        aria-label={item.name}
                                                                        onClick={(e) => {
                                                                            e.stopPropagation();
                                                                            setSelectedInventoryItem(item);
                                                                            setShowImmersiveInventory(false);
                                                                        }}
                                                                        className="group relative w-11 h-11 bg-white/10 rounded-lg border border-white/40 hover:bg-indigo-600 hover:border-indigo-400 flex items-center justify-center transition-all motion-reduce:transition-none overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-300 focus-visible:ring-offset-2 focus-visible:ring-offset-black"
                                                                        title={item.name}
                                                                    >
                                                                        {item.image ? (
                                                                            <img loading="lazy" src={item.image} alt="" className="w-full h-full object-contain p-1" />
                                                                        ) : (
                                                                            <span className="text-xs font-bold text-white">{item.icon || item.name.charAt(0)}</span>
                                                                        )}
                                                                    </button>
                                                                ))}
                                                            </div>
                                                        ) : (
                                                            <div className="text-center text-xs text-slate-200 py-2 italic">
                                                                {adventureInputMode === 'system' ? (t('adventure.no_policies_enacted') || 'No policies enacted') : t('adventure.inventory_empty')}
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                                {!immersiveHideUI && (
                                <div className="absolute top-36 sm:top-40 bottom-0 left-0 right-0 px-2 sm:px-4 pb-2 z-30 flex flex-col justify-end pointer-events-none">
                                    {/* The panel starts below the HUD (top-36/40) and caps at the remaining height, so a long
                                        debrief scrolls inside the panel instead of pushing "Make a Choice" under the meters. */}
                                    <div className="pointer-events-auto bg-black/70 backdrop-blur-md border-t-2 border-white/20 p-3 pt-6 sm:p-6 rounded-2xl shadow-lg relative min-h-[200px] max-h-full overflow-hidden flex flex-col justify-center">
                                        <div className="flex justify-center shrink-0 mb-4">
                                             <button
                                                 type="button"
                                                 aria-pressed={immersiveShowChoices}
                                                 aria-label={immersiveShowChoices ? t('adventure.return_to_story') : (adventureState.isGameOver ? adventureSettingsText(t, 'recap_title', 'Episode recap') : t('adventure.make_a_choice'))}
                                                data-help-key="adventure_choice_toggle" onClick={handleToggleImmersiveShowChoices}
                                                className="min-h-11 bg-indigo-600 text-white text-xs font-bold px-6 py-2 rounded-full border-2 border-white/20 shadow-lg hover:bg-indigo-700 hover:scale-105 transition-all motion-reduce:transition-none motion-reduce:transform-none flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-300 focus-visible:ring-offset-2 focus-visible:ring-offset-black"
                                             >
                                                {immersiveShowChoices || adventureState.isGameOver ? <BookOpen size={14} aria-hidden="true"/> : <MousePointerClick size={14} aria-hidden="true"/>}
                                                {immersiveShowChoices ? t('adventure.return_to_story') : (adventureState.isGameOver ? adventureSettingsText(t, 'recap_title', 'Episode recap') : t('adventure.make_a_choice'))}
                                             </button>
                                        </div>
                                        {immersiveShowChoices ? (
                                            <div data-adventure-actions="immersive" tabIndex={0} role="region" aria-label={adventureSettingsText(t, 'available_actions', 'Available actions')} style={adventureVisualTokens(theme, true)} className="min-h-0 max-h-[55vh] overflow-y-auto overscroll-contain p-1 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-300 animate-in motion-reduce:animate-none fade-in slide-in-from-bottom-4 duration-300">
                                                {adventureState.currentScene && <AdventureDecisionProgress state={adventureState} t={t} theme={theme} immersive />}
                                                {!failedAdventureAction && <AdventureTurnStatus state={adventureState} t={t} theme={theme} immersive />}
                                                {!adventureState.isGameOver && !failedAdventureAction && renderDebateSetupGuide()}
                                                {adventureState.isGameOver ? (
                                                    <AdventureEpisodeRecap journal={episodeJournal} state={adventureState} t={t} theme={theme} mode={adventureInputMode} social={props.isSocialStoryMode} minimumXP={studentProjectSettings.adventureMinXP} isProcessing={isProcessing} onExport={handleSetShowStorybookExportModalToTrue} onSequel={handleStartSequel} canContinue={(isTeacherMode || !activeSessionCode) && !soloStudentAiOff} immersive />
                                                ) : failedAdventureAction ? (
                                                    <AdventureTurnRecovery t={t} theme={theme} immersive loading={adventureState.isLoading} onRetry={handleRetryAdventureTurn} />
                                                ) : (
                                                    adventureState.currentScene && (
                                                        sceneHasNoChoices ? renderStoryEndedActions() : usesWrittenResponse ? (
                                                            <div className="flex flex-col gap-3">
                                                                {!isTeacherMode && activeSessionCode ? (
                                                                    <div role="status" className="rounded-xl border border-indigo-300 bg-indigo-950/80 p-4 text-sm text-indigo-100">
                                                                        <strong className="block text-white">{t('adventure.teacher_controls_live') || 'The teacher controls this class adventure.'}</strong>
                                                                        <span className="mt-1 block">{t('adventure.wait_for_action_round') || 'When a class-action round opens, submit your idea in the private live prompt. Free responses and votes are sent peer to peer.'}</span>
                                                                    </div>
                                                                ) : (
                                                                    <>
                                                                        {isTeacherMode && activeSessionCode && typeof openAdventureActionVote === 'function' ? (
                                                                            <div className="rounded-xl border border-emerald-300 bg-emerald-950/70 p-3">
                                                                                <button
                                                                                    type="button"
                                                                                    onClick={openAdventureActionVote}
                                                                                    className="min-h-11 w-full rounded-lg border border-emerald-300 bg-emerald-700 px-3 py-2 text-sm font-black text-white hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-200 focus-visible:ring-offset-2 focus-visible:ring-offset-black"
                                                                                >
                                                                                    <Users size={16} aria-hidden="true" /> {t('adventure.collect_class_actions') || 'Collect and vote on class actions'}
                                                                                </button>
                                                                                <p className="m-0 mt-2 text-xs leading-snug text-emerald-100">{t('adventure.collect_class_actions_privacy') || 'Student proposals and votes use the existing peer-to-peer Live Polling channel and are not written to the session document.'}</p>
                                                                            </div>
                                                                        ) : null}
                                                                        {renderStrategyHintCard(true)}
                                                                        {renderAdventureComposer(true)}
                                                                        {renderStrategyHintButton(true)}
                                                                    </>
                                                                )}
                                                            </div>
                                                        ) : (
                                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                                                {renderChoiceStudyTools(true)}
                                                                {renderDemocracyStatus(true)}
                                                                {(() => {
                                                                    const mainTextParagraphs = adventureState.currentScene.text.split(/\n{2,}/);
                                                                    const isTable = (p) => p.trim().startsWith('|') || p.includes('\n|');
                                                                    const textSentenceCount = mainTextParagraphs.flatMap(p => isTable(p) ? [] : splitTextToSentences(p)).length;
                                                                    return adventureState.currentScene.options.map((opt, idx) => {
                                                                        const isDemocracy = democracyActive && !isDebateSetup;
                                                                        const optionValue = normalizeAdventureVoteOption(opt);
                                                                        const voteCount = isTeacherMode ? Object.values(democracyVotes).filter(v => String(v).trim() === optionValue).length : 0;
                                                                        const percent = isTeacherMode && democracyTotalVotes > 0 ? Math.round((voteCount / democracyTotalVotes) * 100) : 0;
                                                                        const isMyVote = isDemocracy && !isTeacherMode && !!currentUserVote && currentUserVote === optionValue;
                                                                        const isReadingThisOption = isPlaying && (playingContentId === 'adventure-option-' + idx ||
                                                                          (playingContentId === 'adventure-active' && playbackState.currentIdx === (textSentenceCount + idx)));
                                                                        const isEliminated = !!eliminatedOptions[idx];
                                                                        return (
                                                                            <div key={idx} data-adventure-choice data-eliminated={isEliminated || undefined} data-reading={isReadingThisOption || undefined} onContextMenu={function (e) { if (!isDebateSetup && !isSocialStoryMode) { e.preventDefault(); toggleEliminateOption(idx); } }} className={adventureChoiceClass(isMyVote, isReadingThisOption)}>
                                                                                <div className="flex items-start gap-1">
                                                                                    <button type="button" data-help-key="adventure_choice_btn" onClick={() => handleAdventureChoice(opt)} disabled={adventureState.isLoading || liveStudentWaiting}
                                                                                        aria-keyshortcuts={idx < 4 ? String(idx + 1) : undefined}
                                                                                        aria-pressed={isDemocracy && !isTeacherMode ? isMyVote : undefined}
                                                                                        className="min-h-11 min-w-0 flex-1 flex flex-col sm:flex-row items-start gap-2 sm:gap-3 p-3 rounded-xl text-start text-sm leading-relaxed font-semibold hover:bg-[var(--av-wash)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--av-focus)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--av-surface)] disabled:opacity-50 disabled:cursor-not-allowed">
                                                                                        <span aria-hidden="true" className="w-7 h-7 shrink-0 rounded-lg border border-[var(--av-control)] bg-[var(--av-wash)] text-[var(--av-accent)] flex items-center justify-center text-xs font-bold">{idx + 1}</span>
                                                                                        <span className={'min-w-0 pt-0.5 [overflow-wrap:break-word] [word-break:normal] [hyphens:none]' + (isEliminated ? ' line-through opacity-50' : '')}>{bt(typeof opt === 'object' && opt !== null ? String(opt.action || opt.text || opt.label || '') : String(opt ?? ''))}</span>
                                                                                    </button>
                                                                                    {renderAdventureChoiceEliminate(idx)}
                                                                                    {renderAdventureChoiceListen(opt, idx)}
                                                                                </div>
                                                                                {renderAdventureChoiceStatus(isDemocracy, isMyVote, voteCount, percent, isReadingThisOption)}
                                                                            </div>
                                                                        );
                                                                    });
                                                                })()}
                                                            </div>
                                                        )
                                                    )
                                                )}
                                            </div>
                                        ) : (
                                            <div data-adventure-reader tabIndex={0} role="region" aria-label={adventureSettingsText(t, 'story_and_feedback', 'Story and feedback')} style={adventureVisualTokens(theme, true)} className="min-h-0 max-h-[55vh] overflow-y-auto overscroll-contain p-1 space-y-4 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-300 animate-in motion-reduce:animate-none fade-in slide-in-from-bottom-4 duration-300">
                                                {failedAdventureAction ? <AdventureTurnRecovery t={t} theme={theme} immersive loading={adventureState.isLoading} onRetry={handleRetryAdventureTurn} /> : <AdventureTurnStatus state={adventureState} t={t} theme={theme} immersive />}
                                                {(() => {
                                                    const lastFeedback = adventureState.history.slice().reverse().find(h => h && h.type === 'feedback');
                                                    const lastFeedbackIndex = lastFeedback ? adventureState.history.lastIndexOf(lastFeedback) : -1;
                                                    if (lastFeedback && dismissedDebriefIndex !== lastFeedbackIndex) {
                                                        return (
                                                            <div data-adventure-immersive-debrief className="relative">
                                                                <button type="button" onClick={() => setDismissedDebriefIndex(lastFeedbackIndex)}
                                                                    aria-label={adventureSettingsText(t, 'dismiss_debrief', 'Dismiss decision debrief')} title={adventureSettingsText(t, 'dismiss_debrief', 'Dismiss decision debrief')}
                                                                    className="absolute end-2 top-2 z-10 min-h-11 min-w-11 rounded-full border border-white/30 bg-black/60 p-2 text-white hover:bg-black/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-300 focus-visible:ring-offset-2 focus-visible:ring-offset-black">
                                                                    <X size={16} aria-hidden="true" />
                                                                </button>
                                                                <div role="status" aria-live="polite" aria-atomic="true" className="text-yellow-300 text-sm mb-3 italic font-medium border-b border-white/20 pb-2">
                                                                    {lastFeedback.consequence?.version === 1 ? <AdventureConsequenceCard consequence={lastFeedback.consequence} t={t} theme={theme} immersive/> : renderFormattedText(lastFeedback.text, false, true)}
                                                                </div>
                                                            </div>
                                                        );
                                                    }
                                                    return null;
                                                })()}
                                                <div role="region" aria-label={t('adventure.current_scene')} className="text-lg md:text-xl text-slate-100 font-medium leading-relaxed font-serif text-shadow-sm min-h-[80px]">
                                                    {adventureState.currentScene && (
                                                            <div className="space-y-4" onPointerEnter={() => { if (prewarmAdventureAudio && adventureState.currentScene) prewarmAdventureAudio(adventureState.currentScene.text, adventureState.currentScene.voices); }}>
                                                                {(() => {
                                                                    const paragraphs = adventureState.currentScene.text.split(/\n{2,}/);
                                                                    let sentenceCounter = 0;
                                                                    return paragraphs.map((para, pIdx) => {
                                                                        const isTable = para.trim().startsWith('|') || para.includes('\n|');
                                                                        if (isTable) {
                                                                            return (
                                                                                <div key={pIdx} className="overflow-x-auto my-3 text-sm not-italic">
                                                                                    {renderFormattedText(para, false, true)}
                                                                                </div>
                                                                            );
                                                                        }
                                                                        const sentences = splitTextToSentences(para);
                                                                        if (sentences.length === 0) return null;
                                                                        return (
                                                                            <p key={pIdx} className="mb-4 leading-relaxed">
                                                                                {sentences.map((s, sIdx) => {
                                                                                    const currentGlobalIdx = sentenceCounter;
                                                                                    sentenceCounter++;
                                                                                    const isActive = playbackState.currentIdx === currentGlobalIdx && playingContentId === 'adventure-active';
                                                                                    const isHtmlHeader = /^<h([1-6])[^>]*>/i.test(s.trim());
                                                                                    const isHeader = s.trim().startsWith('#') || isHtmlHeader;
                                                                                    const cleanText = isHeader ? (isHtmlHeader ? s.trim().replace(/<\/?h[1-6][^>]*>/gi, '') : s.trim().replace(/^#+\s*/, '')) : s;
                                                                                    // Per-sentence read-aloud (immersive/dark theme): the sentence TEXT is
                                                                                    // the control — inline speaker button removed 2026-07-16 per Aaron
                                                                                    // (see the light-theme renderer above for the rationale).
                                                                                    return (
                                                                                        <span
                                                                                            key={sIdx}
                                                                                            id={`sentence-${currentGlobalIdx}`}
                                                                                            role="button"
                                                                                            tabIndex={0}
                                                                                            aria-pressed={isActive}
                                                                                            data-adventure-sentence={currentGlobalIdx}
                                                                                            aria-label={(t('adventure.read_aloud_title') || t('common.click_read_aloud') || 'Read aloud') + ': ' + cleanText.replace(/\*\*/g, '').trim()}
                                                                                            title={t('adventure.read_aloud_title') || t('common.click_read_aloud')}
                                                                                            onClick={(e) => {
                                                                                                if (e.target !== e.currentTarget && e.target?.closest?.('button, a, [role="button"]')) return;
                                                                                                e.stopPropagation();
                                                                                                if (e.detail > 0 && typeof e.currentTarget?.blur === 'function') e.currentTarget.blur();
                                                                                                handleSpeak(adventureState.currentScene.text, 'adventure-active', currentGlobalIdx);
                                                                                            }}
                                                                                            onKeyDown={(e) => {
                                                                                                if (e.isComposing || e.nativeEvent?.isComposing || e.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey) return;
                                                                                                if (e.key === 'Enter' || e.key === ' ') {
                                                                                                    if (e.target !== e.currentTarget && e.target?.closest?.('button, a, [role="button"]')) return;
                                                                                                    e.preventDefault();
                                                                                                    e.stopPropagation();
                                                                                                    handleSpeak(adventureState.currentScene.text, 'adventure-active', currentGlobalIdx);
                                                                                                }
                                                                                            }}
                                                                                            className={`transition-colors duration-300 motion-reduce:transition-none rounded px-1 py-0.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-400 ${
                                                                                                isActive
                                                                                                    ? 'bg-cyan-700 text-white shadow-sm ring-2 ring-cyan-400/50'
                                                                                                    : 'hover:bg-white/10'
                                                                                            } ${isHeader ? 'font-bold block text-2xl mt-2 text-yellow-400' : ''}`}
                                                                                        >
                                                                                            {formatInteractiveText(cleanText.replace(/\*\*([^*]+)\*\*/g, '$1'), false, true)}
                                                                                            {" "}
                                                                                        </span>
                                                                                    );
                                                                                })}
                                                                            </p>
                                                                        );
                                                                    });
                                                                })()}
                                                            </div>
                                                    )}
                                                </div>
                                                <AdventureJourneyNotebook history={adventureState.history} t={t} theme={theme} renderFormattedText={renderFormattedText} immersive />
                                            </div>
                                        )}
                                    </div>
                                </div>
                                )}
                            </div>
                        )}
                        {!adventureState.isImmersiveMode && (adventureState.currentScene || adventureState.isLoading) && (
                        <div data-adventure-actions="standard" tabIndex={-1} role="region" aria-label={adventureSettingsText(t, 'available_actions', 'Available actions')} style={adventureVisualTokens(theme)} className={`p-4${isPlaying && playingContentId === 'adventure-active' ? ' pb-24' : ''} bg-[var(--av-surface)] border-t border-[var(--av-line)] shrink-0`}>
                            <div className="w-full max-w-4xl mx-auto">
                            {adventureState.currentScene && <AdventureDecisionProgress state={adventureState} t={t} theme={theme} />}
                            {adventureState.currentScene && !adventureState.isGameOver ? (
                                <div className="space-y-3">
                                    {renderDebateSetupGuide()}
                                    {failedAdventureAction ? (
                                        <AdventureTurnRecovery t={t} theme={theme} loading={adventureState.isLoading} onRetry={handleRetryAdventureTurn} />
                                    ) : isEditingOptions ? (
                                        <div className="flex flex-col gap-2 p-4 bg-indigo-50 rounded-xl border border-indigo-100 mb-4 animate-in motion-reduce:animate-none fade-in">
                                            <div className="flex justify-between items-center mb-2">
                                                <h4 className="text-xs font-bold text-indigo-800 uppercase tracking-wider">{t('adventure.editing_header')}</h4>
                                                <div className="text-xs text-indigo-800 italic">{t('adventure.editing_subtext')}</div>
                                            </div>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                                {editingOptionsBuffer.map((opt, idx) => (
                                                    <div key={idx} className="flex gap-2">
                                                        <input aria-label={t('adventure.option_placeholder', { n: idx + 1 })}
                                                            type="text"
                                                            value={typeof opt === 'string' ? opt : (opt?.action || '')}
                                                            onChange={(e) => handleOptionBufferChange(idx, e.target.value)}
                                                            className="min-h-11 flex-grow p-3 rounded-xl border-2 border-indigo-600 text-sm font-bold text-indigo-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-700 focus-visible:ring-offset-2"
                                                            placeholder={t('adventure.option_placeholder', { n: idx + 1 })}
                                                        />
                                                        <button
                                                            type="button" aria-label={(t('adventure.tooltips.remove_option') || 'Remove option') + ' ' + (idx + 1)}
                                                            onClick={() => handleRemoveOptionSlot(idx)}
                                                            className="min-w-11 min-h-11 p-2 text-red-700 hover:bg-red-50 rounded-lg transition-colors motion-reduce:transition-none border border-transparent hover:border-red-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-700 focus-visible:ring-offset-2"
                                                            title={t('adventure.tooltips.remove_option')}
                                                        >
                                                            <X size={16} aria-hidden="true" />
                                                        </button>
                                                    </div>
                                                ))}
                                                <button type="button"
                                                    onClick={handleAddOptionSlot}
                                                    className="min-h-11 p-3 rounded-xl border-2 border-dashed border-indigo-600 text-indigo-800 hover:bg-indigo-50 font-bold text-sm transition-all motion-reduce:transition-none flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-700 focus-visible:ring-offset-2"
                                                >
                                                    <Plus size={16} aria-hidden="true" /> {t('adventure.add_option')}
                                                </button>
                                            </div>
                                            <div className="flex gap-2 mt-4 pt-3 border-t border-indigo-100">
                                                <button type="button"
                                                    onClick={handleBroadcastOptions}
                                                    className="min-h-11 flex-grow bg-green-700 text-white font-bold py-3 rounded-xl shadow-md hover:bg-green-800 transition-all motion-reduce:transition-none flex items-center justify-center gap-2 active:scale-95 motion-reduce:transform-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-800 focus-visible:ring-offset-2"
                                                >
                                                    <Wifi size={18} aria-hidden="true" /> {t('adventure.broadcast')}
                                                </button>
                                                <button type="button"
                                                    onClick={handleSetIsEditingOptionsToFalse}
                                                    className="min-h-11 px-6 py-3 bg-white text-slate-700 font-bold rounded-xl border border-slate-500 hover:bg-slate-50 transition-all motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-700 focus-visible:ring-offset-2"
                                                >
                                                    {t('common.cancel')}
                                                </button>
                                            </div>
                                        </div>
                                    ) : sceneHasNoChoices ? (
                                        renderStoryEndedActions()
                                    ) : (!usesWrittenResponse) ? (
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                            {renderChoiceStudyTools(false)}
                                            {renderDemocracyStatus(theme !== 'light')}
                                            {(() => {
                                                const mainTextParagraphs = adventureState.currentScene.text.split(/\n{2,}/);
                                                const isTable = (p) => p.trim().startsWith('|') || p.includes('\n|');
                                                const textSentenceCount = mainTextParagraphs.flatMap(p => isTable(p) ? [] : splitTextToSentences(p)).length;
                                                return adventureState.currentScene.options.map((opt, idx) => {
                                                    const isDebateSetup = adventureInputMode === 'debate' && adventureState.debatePhase === 'setup';
                                                    const isDemocracy = democracyActive && !isDebateSetup;
                                                    const optionValue = normalizeAdventureVoteOption(opt);
                                                    const voteCount = isTeacherMode ? Object.values(democracyVotes).filter(v => String(v).trim() === optionValue).length : 0;
                                                    const percent = isTeacherMode && democracyTotalVotes > 0 ? Math.round((voteCount / democracyTotalVotes) * 100) : 0;
                                                    const isMyVote = isDemocracy && !isTeacherMode && !!currentUserVote && currentUserVote === optionValue;
                                                    const isReadingThisOption = isPlaying && (playingContentId === 'adventure-option-' + idx ||
                                                      (playingContentId === 'adventure-active' && playbackState.currentIdx === (textSentenceCount + idx)));
                                                    const isEliminated = !!eliminatedOptions[idx];
                                                    return (
                                                        <div key={idx} data-adventure-choice data-eliminated={isEliminated || undefined} data-reading={isReadingThisOption || undefined} onContextMenu={function (e) { if (!isDebateSetup && !isSocialStoryMode) { e.preventDefault(); toggleEliminateOption(idx); } }} className={adventureChoiceClass(isMyVote, isReadingThisOption)}>
                                                            <div className="flex items-start gap-1">
                                                                <button type="button" data-help-key="adventure_choice_btn" onClick={() => handleAdventureChoice(opt)} disabled={adventureState.isLoading || liveStudentWaiting}
                                                                    aria-keyshortcuts={idx < 4 ? String(idx + 1) : undefined}
                                                                    aria-pressed={isDemocracy && !isTeacherMode ? isMyVote : undefined}
                                                                    className="min-h-11 min-w-0 flex-1 flex flex-col sm:flex-row items-start gap-2 sm:gap-3 p-3 rounded-xl text-start text-sm leading-relaxed font-semibold hover:bg-[var(--av-wash)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--av-focus)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--av-surface)] disabled:opacity-50 disabled:cursor-not-allowed">
                                                                    <span aria-hidden="true" className="w-7 h-7 shrink-0 rounded-lg border border-[var(--av-control)] bg-[var(--av-wash)] text-[var(--av-accent)] flex items-center justify-center text-xs font-bold">{isDebateSetup ? <Scale size={14} aria-hidden="true" /> : idx + 1}</span>
                                                                    <span className={'min-w-0 pt-0.5 [overflow-wrap:break-word] [word-break:normal] [hyphens:none]' + (isEliminated ? ' line-through opacity-50' : '')}>{bt(typeof opt === 'object' && opt !== null ? String(opt.action || opt.text || opt.label || '') : String(opt ?? ''))}</span>
                                                                </button>
                                                                {renderAdventureChoiceEliminate(idx)}
                                                                {renderAdventureChoiceListen(opt, idx)}
                                                            </div>
                                                            {renderAdventureChoiceStatus(isDemocracy, isMyVote, voteCount, percent, isReadingThisOption)}
                                                        </div>
                                                    );
                                                });
                                            })()}
                                        </div>
                                    ) : !isTeacherMode && activeSessionCode ? (
                                        <div role="status" data-adventure-live-wait className="rounded-xl border border-indigo-300 bg-indigo-50 p-4 text-sm text-indigo-950">
                                            <strong className="block">{t('adventure.teacher_controls_live') || 'The teacher controls this class adventure.'}</strong>
                                            <span className="mt-1 block">{t('adventure.wait_for_action_round') || 'When a class-action round opens, submit your idea in the private live prompt. Free responses and votes are sent peer to peer.'}</span>
                                        </div>
                                    ) : (
                                        <div className="space-y-3">
                                            {isTeacherMode && activeSessionCode && typeof openAdventureActionVote === 'function' ? (
                                                <div className="rounded-xl border border-emerald-300 bg-emerald-50 p-3">
                                                    <button
                                                        type="button"
                                                        onClick={openAdventureActionVote}
                                                        className="min-h-11 w-full rounded-lg border border-emerald-700 bg-emerald-700 px-3 py-2 text-sm font-black text-white hover:bg-emerald-800 transition-colors motion-reduce:transition-none flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-800 focus-visible:ring-offset-2"
                                                    >
                                                        <Users size={16} aria-hidden="true" /> {t('adventure.collect_class_actions') || 'Collect and vote on class actions'}
                                                    </button>
                                                    <p className="m-0 mt-2 text-xs leading-snug text-emerald-950">{t('adventure.collect_class_actions_privacy') || 'Student proposals and votes use the existing peer-to-peer Live Polling channel and are not written to the session document.'}</p>
                                                </div>
                                            ) : null}
                                            {handleAdventureHint && (
                                                <div className="w-full flex flex-col gap-2">
                                                    {renderStrategyHintCard(theme !== 'light')}
                                                </div>
                                            )}
                                            {renderAdventureComposer(false)}
                                            {handleAdventureHint && (
                                                <div className="w-full flex flex-col gap-2">
                                                    {renderStrategyHintButton(theme !== 'light')}
                                                </div>
                                            )}
                                        </div>
                                    )}
                                    {adventureState.canStartSequel && (isTeacherMode || !activeSessionCode) && !soloStudentAiOff && (
                                        <div style={adventureVisualTokens(theme)} className="w-full mt-6 pt-6 border-t border-[var(--av-line)] animate-in fade-in slide-in-from-bottom-4 motion-reduce:animate-none flex flex-col items-center">
                                            <p className="text-xs font-bold text-[var(--av-muted)] uppercase tracking-widest mb-3">
                                                {t('adventure.sequel_prompt')}
                                            </p>
                                            <button type="button"
                                                aria-label={t('adventure.start_sequel')}
                                                onClick={handleStartSequel}
                                                className="min-h-11 bg-gradient-to-r from-indigo-700 to-purple-700 text-white px-8 py-4 rounded-xl font-black text-lg shadow-xl hover:scale-105 hover:shadow-2xl transition-all motion-reduce:transition-none motion-reduce:transform-none flex items-center gap-3 border-2 border-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-700 focus-visible:ring-offset-2"
                                            >
                                                <Sparkles size={20} aria-hidden="true" />
                                                {t('adventure.start_sequel') || 'Start next chapter'}
                                            </button>
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <div className="text-center text-xs text-[var(--av-muted)]">
                                    {adventureState.isGameOver ? adventureSettingsText(t, 'ending_guidance', 'Review your journey above and choose what to do next.') : adventureState.isLoading ? t('adventure.status.waiting') : null}
                                </div>
                            )}
                            </div>
                        </div>
                        )}
                        </div>
                    </div>
                    <AdventureFluencyPractice
                        open={adventureFluencyOpen}
                        onClose={() => setAdventureFluencyOpen(false)}
                        onSave={saveAdventureFluencyResult}
                        t={t}
                        theme={theme}
                        sceneText={adventureState.currentScene?.text || ''}
                        sceneId={adventureState.currentScene?.id || adventureState.turnCount}
                        turnCount={adventureState.turnCount}
                        language={(adventureLanguageMode && adventureLanguageMode !== 'English') ? (adventureLanguageMode === 'All + English' ? (Array.isArray(selectedLanguages) && selectedLanguages.length ? selectedLanguages.join(', ') : glossLanguage) : adventureLanguageMode) : glossLanguage}
                        gradeLevel={props.gradeLevel}
                        callGemini={props.callGemini}
                        stopPlayback={stopPlayback}
                    />
                    {selectedInventoryItem && (
                        <div role="presentation" className="no-print print:hidden fixed inset-0 z-[200] flex items-center justify-center bg-black/60 backdrop-blur-sm p-2 sm:p-4 animate-in fade-in duration-200 motion-reduce:animate-none" onMouseDown={e => { if (e.target === e.currentTarget) handleSetSelectedInventoryItemToNull(); }}>
                            <div ref={inventoryDialogRef} tabIndex={-1} className="bg-white rounded-2xl shadow-2xl p-4 sm:p-6 max-w-sm w-full max-h-[calc(100vh-1rem)] overflow-y-auto relative border-4 border-indigo-200 transition-all animate-in zoom-in-95 motion-reduce:animate-none" role="dialog" aria-modal="true" aria-labelledby="adventure-inventory-item-title" aria-describedby="adventure-inventory-item-description" onClick={e => e.stopPropagation()}>
                                <button type="button" onClick={handleSetSelectedInventoryItemToNull} data-av-sm-end="3" className="absolute top-2 end-2 sm:top-3 min-w-11 min-h-11 text-slate-700 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-full p-2 transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-700 focus-visible:ring-offset-2" aria-label={t('common.close') || 'Close'}><X size={20} aria-hidden="true"/></button>
                                <div className="flex flex-col items-center text-center">
                                    <div className="w-24 h-24 bg-indigo-50 rounded-xl border-2 border-indigo-100 flex items-center justify-center mb-4 shadow-inner relative overflow-hidden group">
                                        {selectedInventoryItem.image ? (
                                            <img loading="lazy" src={selectedInventoryItem.image} alt="" className="w-full h-full object-contain pixelated" style={STYLE_IMAGE_PIXELATED} />
                                        ) : (
                                            <span className="text-4xl" aria-hidden="true">{selectedInventoryItem.icon || "📦"}</span>
                                        )}
                                        <div aria-hidden="true" className="absolute inset-0 bg-indigo-500/10 blur-xl rounded-full"></div>
                                    </div>
                                    <h3 id="adventure-inventory-item-title" className="text-xl font-black text-indigo-900 mb-1">{selectedInventoryItem.name}</h3>
                                    <span className="inline-block max-w-full truncate whitespace-nowrap text-xs font-bold uppercase tracking-wider bg-indigo-100 text-indigo-800 px-2 py-0.5 rounded-full mb-3 border border-indigo-300" title={t(`adventure.effects.${selectedInventoryItem.effectType}_label`) || t(`adventure.effects.${selectedInventoryItem.effectType}`) || selectedInventoryItem.effectType || "Consumable"}>
                                        {t(`adventure.effects.${selectedInventoryItem.effectType}_label`) || t(`adventure.effects.${selectedInventoryItem.effectType}`) || selectedInventoryItem.effectType || "Consumable"}
                                    </span>
                                    <p id="adventure-inventory-item-description" className="text-sm text-slate-700 mb-6 leading-relaxed bg-slate-50 p-3 rounded-lg border border-slate-300 w-full">
                                        {selectedInventoryItem.description || t('adventure.inventory_fallback_desc') || 'A useful item collected during your adventure.'}
                                    </p>
                                    <div className="flex gap-3 w-full">
                                        {selectedInventoryItem.effectType === 'key_item' ? (
                                            <button type="button"
                                                disabled
                                                className="min-h-11 flex-1 bg-slate-100 text-slate-700 font-bold py-3 rounded-xl border-2 border-slate-300 cursor-not-allowed flex items-center justify-center gap-2"
                                            >
                                                <Lock size={16} aria-hidden="true"/> {t('adventure.key_item_btn') || 'Key Item'}
                                            </button>
                                        ) : (
                                            <button type="button"
                                                onClick={handleUseItem}
                                                className="min-h-11 flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-xl shadow-lg shadow-indigo-200 transition-all motion-reduce:transition-none active:scale-95 motion-reduce:transform-none flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-700 focus-visible:ring-offset-2"
                                            >
                                                <Sparkles size={16} aria-hidden="true"/> {t('adventure.use_item') || 'Use Item'}
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                  </div>
                  </ErrorBoundary>
  );
}

// Pure deterministic Instant-Runoff Voting (IRV) / Single-Vote tally helper.
// Each ballot is an array of 0-based option indices in preference order (e.g. [2, 0, 1]).
function _advTallyRankedChoiceIRV(options, rawBallots) {
  var list = Array.isArray(options) ? options : [];
  var n = list.length;
  var ballots = (Array.isArray(rawBallots) ? rawBallots : [])
    .map(function (b) {
      var arr = Array.isArray(b) ? b : (b && Array.isArray(b.ranking) ? b.ranking : []);
      var seen = new Set();
      return arr.map(Number).filter(function (idx) {
        if (!Number.isInteger(idx) || idx < 0 || idx >= n || seen.has(idx)) return false;
        seen.add(idx);
        return true;
      });
    })
    .filter(function (arr) { return arr.length > 0; });
  var firstChoiceCounts = Array(n).fill(0);
  ballots.forEach(function (arr) { firstChoiceCounts[arr[0]] += 1; });
  if (!n || !ballots.length) {
    return { winnerIndex: -1, winnerText: '', rounds: [], totalBallots: 0, firstChoiceCounts: firstChoiceCounts };
  }
  var active = new Set();
  for (var i = 0; i < n; i++) active.add(i);
  var rounds = [];
  var winnerIndex = -1;
  while (active.size > 0) {
    var counts = {};
    active.forEach(function (idx) { counts[idx] = 0; });
    var activeBallots = 0;
    ballots.forEach(function (arr) {
      var pick = arr.find(function (idx) { return active.has(idx); });
      if (pick !== undefined) {
        counts[pick] += 1;
        activeBallots += 1;
      }
    });
    rounds.push({ counts: Object.assign({}, counts), activeBallots: activeBallots });
    if (activeBallots === 0) break;
    var entries = Array.from(active).map(function (idx) { return { idx: idx, count: counts[idx] }; });
    entries.sort(function (a, b) { return b.count - a.count || a.idx - b.idx; });
    if (entries[0].count > activeBallots / 2 || active.size === 1) {
      winnerIndex = entries[0].idx;
      break;
    }
    var minCount = entries[entries.length - 1].count;
    var toEliminate = entries.filter(function (e) { return e.count === minCount; });
    if (toEliminate.length === active.size) {
      winnerIndex = entries[0].idx;
      break;
    }
    // Eliminate lowest candidate (deterministic tie-break: highest index)
    active.delete(toEliminate[toEliminate.length - 1].idx);
  }
  return {
    winnerIndex: winnerIndex,
    winnerText: winnerIndex >= 0 ? String(list[winnerIndex] || '') : '',
    rounds: rounds,
    totalBallots: ballots.length,
    firstChoiceCounts: firstChoiceCounts,
  };
}
AdventureView.tallyRankedChoiceIRV = _advTallyRankedChoiceIRV;
