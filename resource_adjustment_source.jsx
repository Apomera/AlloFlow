// Loaded with the existing ResourceContext module. Keep the collapsed control
// inexpensive. Only the teacher who opens it needs the editor and comparison.
function adjustmentStrings(t) {
  const ui = (key, fallback, params) => {
    const value = typeof t === 'function' ? t(key, params) : null;
    const translated = typeof value === 'string' && value && value !== key ? value : fallback;
    return translated.replace(/\{(\w+)}/g, (match, name) => params?.[name] ?? match);
  };
  const l = (key, fallback, params) => ui('resource_nav.adjust.' + key, fallback, params);
  return { ui, l };
}

// A recommendation is calculated locally. Exploring goals never changes an
// editor, starts generation, or exposes the passage to a service.
function AdjustmentGoal({ value, onChange, l, disabled }) {
  return <label className="block min-w-0 text-sm font-semibold text-slate-800">
    {l('goal_label','What would help?')}
    <select data-adjust-goal value={value} disabled={disabled} onChange={event=>onChange(event.target.value)}
      className="mt-1 block min-h-11 w-full min-w-0 rounded-lg border border-slate-400 bg-white px-2 text-sm text-slate-900">
      <option value="access">{l('access_goal','Reduce reading effort')}</option>
      <option value="guide">{l('guide_goal','Give more guidance')}</option>
      <option value="independence">{l('independent_goal','Encourage independence')}</option>
      <option value="extend">{l('deeper_goal','Deepen thinking')}</option>
    </select>
  </label>;
}
function AdjustmentSuggestion({ resource, request, onUse, onLesson, busy, describe, l, ai, hasPreview }) {
  const requested = request?.values?.suggest;
  const [goal,setGoal] = React.useState(requested || '');
  const button = React.useRef(null);
  const id = React.useId();
  React.useEffect(()=>{ if (requested) setGoal(requested); },[request]);
  const api = ResourceAdjustments;
  const suggestion = React.useMemo(()=>goal ? api.recommend(resource,goal,l) : null,[resource,goal,l]);
  const dismiss = () => { setGoal(''); button.current?.focus({preventScroll:true}); };
  const style = 'min-h-11 max-w-full rounded-lg px-2 py-1 text-sm font-semibold text-indigo-800 hover:underline disabled:opacity-50';
  return <div data-adjust-suggestions className="no-print mb-1 min-w-0 text-start">
    <button ref={button} type="button" data-adjust-suggest aria-expanded={!!goal} aria-controls={id}
      className={style} disabled={busy} onClick={()=>setGoal(goal ? '' : 'access')}>
      <span aria-hidden="true">✦ </span>{l('suggest','Suggest adjustments')} · AlloBot
    </button>
    <div id={id} hidden={!goal} onKeyDown={e => { if (e.key === 'Escape' && goal) { e.stopPropagation(); dismiss(); } }}>
      {goal && <div className="mb-3 min-w-0 space-y-2 rounded-xl border border-indigo-200 bg-white p-3 text-sm text-slate-800">
        <AdjustmentGoal l={l} value={goal} onChange={setGoal} disabled={busy}/>
        {suggestion ? <>
          <div role="status" aria-atomic="true" className="space-y-1">
            {suggestion.facts && <p className="text-xs font-medium text-slate-600">{suggestion.facts}</p>}
            <p className="font-semibold text-indigo-900" data-adjust-recommended>{describe(suggestion.values).filter(Boolean).join(' · ')}</p>
            <p data-adjust-why><b>{l('why','Why this may help')}</b> · {suggestion.why}</p>
            <p className="text-xs text-slate-700">{suggestion.needsAI
              ? ai ? l('ai_preview','Only a preview will use AI.') : l('needs_ai','These settings need AI for a preview. You can review them here.')
              : l('local_preview','You can preview this change without AI.')}</p>
            {hasPreview && <p>{l('reset_notice','Using these settings will clear the current preview.')}</p>}
          </div>
          <div className="flex flex-wrap gap-1">
            <button type="button" className="min-h-11 max-w-full rounded-lg bg-indigo-700 px-3 py-2 font-semibold text-white disabled:opacity-50"
              data-suggestion-use disabled={busy} onClick={()=>{onUse(suggestion);dismiss();}}>{l('use_proposal','Use suggested settings')}</button>
            <button type="button" className={style} data-suggestion-dismiss onClick={dismiss}>{l('keep_mine','Keep my settings')}</button>
          </div>
        </> : <p role="status">{l('no_suggestion','Open a saved teacher resource to see suggestions.')}</p>}
        {onLesson && <button type="button" data-suggest-lesson className={style} disabled={busy}
          onClick={()=>onLesson(goal)}>{l('lesson_suggest','Suggest adjustments across this lesson')}</button>}
      </div>}
    </div>
  </div>;
}

function ResourceAdjustment(props) {
  const { teacher, resource, t } = props;
  const [open, setOpen] = React.useState(false);
  const [mounted, setMounted] = React.useState(false);
  const id = React.useId();
  const entries = React.useMemo(() => ResourceAdjustments.available(resource), [resource]);
  const toggleRef = React.useRef(null);
  const [proposal, setProposal] = React.useState(null);
  React.useImperativeHandle(props.adjustmentRef, () => {
    if (!teacher || !entries.length || props.isProcessing) return null;
    return {
      resource,
      open(values) {
        const state = props.getCurrent?.();
        if (!state?.isTeacherMode || state.generatedContent !== resource || state.revisionContext?.activeSession || state.revisionContext?.isStudentLinkMode ||
            state.revisionContext?.isParentMode || state.revisionContext?.isIndependentMode ||
            !adjustmentAnchor(resource, state.history)) return false;
        props.reveal?.();
        if (values && Object.keys(values).length) setProposal({ values });
        setMounted(true);
        setOpen(true);
        requestAnimationFrame(() => {
          toggleRef.current?.focus();
          toggleRef.current?.scrollIntoView?.({ block: 'start' });
        });
        return true;
      }
    };
  });
  if (!teacher || !entries.length) return null;
  const { l, ui } = adjustmentStrings(t);
  const title = resource.type === 'faq' ? l('faq', 'Adjust FAQ')
    : resource.type === 'directions' ? l('directions', 'Adjust directions')
    : resource.type === 'anchor-chart' ? l('chart', 'Adjust anchor chart')
    : resource.type === 'concept-sort' ? l('sort', 'Adjust concept sort')
    : resource.type === 'quiz' ? l('quiz', 'Adjust quiz')
    : resource.type === 'math' ? l('math', 'Adjust math practice')
    : resource.type === 'note-taking' ? l('notes', 'Adjust guided notes')
    : resource.type === 'outline' ? l('outline', 'Create guided notes')
    : resource.type === 'glossary' ? l('glossary', 'Adjust definitions') : l('frames', 'Adjust writing support');
  return <section className="no-print my-3 min-w-0 rounded-xl border border-indigo-200 bg-indigo-50 text-sm text-slate-800"
    data-resource-adjustment={resource.type} aria-label={title} style={{ overflowWrap: 'anywhere', containerType: 'inline-size' }}>
    <style>{`
      @container (max-width: 18rem) {
        [data-resource-adjustment] :is(.px-2, .px-3, .px-4, .p-3) { padding-inline: 6px; }
        [data-resource-adjustment] :is(button, label, input, select, summary, h2, h3) { min-inline-size: 0; max-inline-size: 100%; overflow-wrap: anywhere; }
        [data-resource-adjustment] input[type=checkbox] { width: 20px; height: 20px; }
        [data-resource-adjustment] input[type=text] { flex-basis: 100%; }
        [data-resource-adjustment] .gap-2 { column-gap: 6px; }
      }
    `}</style>
    <button type="button" ref={toggleRef} aria-expanded={open} aria-controls={id} data-adjust-toggle
      className="flex min-h-11 w-full min-w-0 items-center gap-2 rounded-xl px-3 py-2 text-start text-sm font-bold text-indigo-800 hover:bg-indigo-100"
      onClick={() => { setMounted(true); setOpen(!open); }}>
      <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" className="shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        <path d="M3 6h3m6 0h9M3 17h9m6 0h3"/><circle cx="9" cy="6" r="3"/><circle cx="15" cy="17" r="3"/>
      </svg>
      <span className="min-w-0 flex-1">{title}</span>
      <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" className="shrink-0" fill="none" stroke="currentColor" strokeWidth="2">
        <path d={open ? 'M6 15l6-6 6 6' : 'M6 9l6 6 6-6'}/>
      </svg>
    </button>
    <div hidden={!open} id={id}>{mounted && <ResourceAdjustmentEditor {...props} proposal={proposal} ui={ui} l={l} open={open} entries={entries} />}</div>
  </section>;
}

function adjustmentAnchor(resource, history) {
  if (!ResourceAdjustments.teacherMaterial(resource)) return null;
  const matches = (history || []).filter(item => item?.id === resource.id && item.type === resource.type);
  const original = resource._artifactInstanceId
    ? matches.find(item => item._artifactInstanceId === resource._artifactInstanceId)
    : matches.length === 1 ? matches[0] : matches.find(item => item === resource);
  return ResourceAdjustments.teacherMaterial(original) ? original : null;
}

function adjustmentVersion(resource) {
  if (!resource) return '';
  return JSON.stringify([resource.type, resource.id, resource._artifactInstanceId, resource.unitId, resource.title,
    resource.sourceArtifactId, resource.sourceFingerprint, resource.sourceSnapshot, resource.instructionalText,
    resource.studentId, resource.submissionId, resource.isStudentWork, resource.isSubmission,
    resource.answerKeysWithheld, resource.answerWithheld,
    resource.config, resource.updatedAt, resource.data]);
}

function ResourceAdjustmentEditor(props) {
  const { resource, history, entries, gradeLevel, language, companionLanguage, ask, disabledAI, cleanJson, isProcessing,
    ui, l, getCurrent, setHistory, onOpen, open } = props;
  const api = ResourceAdjustments, type = resource.type;
  const batch = props.batch;
  const [editOptions, setEditOptions] = React.useState(false);
  const quiz = type === 'quiz', glossary = type === 'glossary', frames = type === 'sentence-frames';
  const math = type === 'math', notes = type === 'note-taking' || type === 'outline';
  const sort = type === 'concept-sort', chart = type === 'anchor-chart';
  const directions = type === 'directions';
  const faq = type === 'faq';
  const canShowEvidence = faq && !!(resource.sourceText || resource.config?.sourceText || resource.config?.generationInputText ||
    resource.sourceSnapshot?.text || resource.config?.sourceSnapshot?.text || entries.some(({row}) =>
      row.supportingText || row.supportingPassage || row.evidence || row.quote || row.sourceRef));
  const wording = !math || entries.some(entry => api.hasProse(entry.name));
  const id = React.useId();
  // Command proposals can only prefill the same controls. An existing
  // draft, selection or preview stays in place until the teacher agrees.
  const [accepted, setAccepted] = React.useState(props.proposal);
  const suggested = request => request?.values && !request.values.suggest ? api.proposalSettings(resource, request.values, entries.length) : {};
  const [settings, setSettings] = React.useState(() => ({
    ...api.defaults, ...api.initialSettings(resource),
    ...(math ? { level: 5, mathSupport: entries.some(e => e.row.practiceCues?.length) ? '' : 'start' } : {}),
    ...(notes ? { bank: !!resource.data.showWordBank } : {}),
    ...suggested(props.proposal),
    ...(batch?.suggestion.settings || {})
  }));
  const lastGrade = React.useRef('');
  const [selection, setSelection] = React.useState(null);
  const [pending, setPending] = React.useState(false);
  const [notice, setNotice] = React.useState('');
  const [preview, setPreview] = React.useState(null);
  const [included, setIncluded] = React.useState([]);
  const [mode, setMode] = React.useState('both');
  const [savedId, setSavedId] = React.useState('');
  const active = React.useRef(null), saving = React.useRef(false);
  const focus = React.useRef(null), slider = React.useRef(null), grade = React.useRef(null);
  const start = React.useRef(null), review = React.useRef(null), receipt = React.useRef(null);
  const saved = savedId && history.find(item => item.id === savedId && (item.type === type || notes));
  const busy = pending || isProcessing;
  const count = selection === null ? entries.length : selection.length;
  const tooMany = notes && count > 100;
  const plan = sort && api.sortPlan(resource, entries.filter(e => !selection || selection.includes(e.index)), settings);
  const plainSort = sort && settings.sortSupport === 'standard' && settings.level === 5 && !settings.grade &&
    !selection && !settings.cardCount && !settings.rotate && !settings.describe && !settings.newSet &&
    Object.entries(api.sortPreset(resource.data)).every(([k, v]) => settings[k] === v);
  const ready = !tooMany && !plan?.invalid && !plainSort && api.hasGoal(type, settings);
  const practice = notes && type === 'note-taking' && entries.some(e => !e.row.blank)
    ? entries.filter(e => e.row.blank && (!selection || selection.includes(e.index))).length
    : type === 'outline' ? Math.ceil(count / 2) : Math.floor(count / 2);
  const blanks = notes ? Math.min(count, settings.blanks ?? practice) : 0;
  const invalidHighlight = chart && settings.highlight && preview?.changes.some(({ index, after }) =>
    included.includes(index) && after.keyTerms?.some((word, i) => word.trim() && !after.bullets[i].includes(word.trim())));
  const invalidTerm = notes && preview?.changes.some(entry => entry.blank && !api.noteParts(entry.row, entry.term));
  const bank = notes && settings.bank && preview ? Array.from(new Set(preview.changes
    .filter(e => e.blank).map(e => api.noteParts(e.row, e.term)?.answer).filter(Boolean))).sort((a, b) => a.localeCompare(b)) : [];
  const needsAI = api.needsModel(type, settings, plan);
  const aiOff = needsAI && (disabledAI || !api.canGenerate(ask));
  const choices = quiz && entries.some(({ row }) => ['mcq', 'multi-select', 'opinion-mcq'].includes(row.type || 'mcq'));
  const translations = glossary && entries.some(({ row }) => api.translationsOf(row).length);
  const stale = ui('analysis.adapt_stale', 'This preview is no longer current. Check the original and preview again.');
  const primary = 'min-h-11 max-w-full rounded-xl bg-indigo-700 px-4 py-2 text-sm font-bold text-white hover:bg-indigo-800 disabled:cursor-not-allowed disabled:opacity-50';
  const secondary = 'min-h-11 max-w-full rounded-lg px-2 py-1 text-sm font-bold text-indigo-800 hover:underline disabled:opacity-50';
  const select = 'mt-1 block min-h-11 w-full min-w-0 rounded-lg border border-slate-400 bg-white px-2 text-sm font-medium text-slate-900';
  const summary = 'min-h-11 cursor-pointer py-3 font-semibold text-indigo-800';
  const levels = [
    ui('analysis.level_simplest', 'Simplest'), ui('analysis.level_much_simpler', 'Much simpler'),
    ui('simplified.simpler_setting', 'Simpler'), ui('analysis.level_slightly_simpler', 'Slightly simpler'),
    ui('analysis.level_same', 'Same reading level'), ui('analysis.level_slightly_complex', 'Slightly more complex'),
    ui('simplified.complex_setting', 'More complex'), ui('analysis.level_much_complex', 'Much more complex'),
    ui('analysis.level_most_complex', 'Most complex')
  ];
  const demand = [l('keep', 'Keep the same thinking skills'), l('recall', 'Recall and identify'),
    l('apply', 'Apply a concept'), l('reason', 'Analyze and reason')];
  const supports = [l('strong', 'Full sentence frames'), l('moderate', 'Partial sentences'),
    l('light', 'Short starters'), l('independent', 'Independent writing')];
  const examples = [l('strong_hint', 'The river changed because ___, which caused ___.'),
    l('moderate_hint', 'The river changed because ___.'),
    l('light_hint', 'One change to the river…'), l('independent_hint', 'Explain how the river changed and why.')];
  const depthNames = [l('quick', 'Quick answer'), l('brief', 'Brief'), ui('simplified.reader_original', 'Original'),
    l('detailed', 'Detailed explanation'), l('deeper', 'Deeper exploration')];
  const stepNames = [l('one_step', 'One step at a time'), l('chunks', 'Short groups'), ui('simplified.reader_original', 'Original'),
    l('concise', 'Concise'), l('independent_steps', 'Independent planning')];
  const stepHints = [settings.checkpoints ? l('step_guide', 'Show one step and a self-check above the full directions.') : l('single_step', 'Show one step at a time above the full directions.'),
    l('step_chunks', 'Group two steps at a time. Keep the full directions available.'),
    l('step_original', 'Show all directions together. Keep the teacher’s order.'),
    l('step_brief', 'Make each instruction shorter and more direct.'),
    l('step_plan', 'Keep every requirement and leave optional planning to the learner.')];
  const stepIndex = directions ? api.directionModes.indexOf(settings.directionMode) : 2;
  const detailNames = [l('key_points', 'Key points'), l('brief', 'Brief'), l('original_detail', 'Original detail'),
    l('explain_more', 'Add explanations'), l('in_depth', 'In depth')];
  const sortNames = [l('guided', 'Guided'), l('supported', 'Supported'), l('standard', 'Standard'),
    l('challenging', 'Challenging'), l('advanced', 'Advanced')];
  const supportIndex = sort ? api.sortLevels.indexOf(settings.sortSupport) : -1;
  const sortDescriptions = [
    l('guided_hint', 'Fewer cards and a worked example for each category.'),
    l('supported_hint', 'Students can open a hint for each category.'),
    l('standard_hint', 'Start with the cards and supports in this resource.'),
    l('challenging_hint', 'Add a card to each category when possible and hide picture cues.'),
    l('advanced_hint', 'Sort without cues and explain each placement before checking.')
  ];
  const deckSize = n => l('play_cards', '{n} cards to sort', { n });
  function describeProposal(p) {
    const next = suggested({ values: p });
    const field = (label, value) => value && label + ' · ' +
      (value === 'hide' ? l('hide_label', 'Hide') : l('show_label', 'Show'));
    return [
      next.grade ? gradeName(next.grade) : next.level && levels[next.level - 1],
      next.detail && detailNames[next.detail - 1],
      next.depth && depthNames[next.depth - 1],
      next.directionMode && stepNames[api.directionModes.indexOf(next.directionMode)],
      p.thinking && demand[next.thinking],
      next.maxChoices && l('up_to', 'Reduce to {count} when possible', { count: next.maxChoices }),
      next.clue && l('clue', 'Include a short clue in each question'),
      next.distractors && l('distractors', 'Reword incorrect choices too'),
      next.analogy && l('analogy_label', 'Analogy'),
      next.pronunciation && l('pronounce', 'Pronunciation'),
      next.followUp && l('follow_label', 'Follow-up question'),
      field(l('source_label', 'Source support'), p.evidence),
      field(l('checks_label', 'Self-checks'), p.checkpoints),
      field(l('action_label', 'Action words'), p.actions),
      next.support != null && supports[next.support],
      next.mathTask && tasks[next.mathTask],
      next.mathSupport && guidance[next.mathSupport],
      next.blanks != null && noteName(next.blanks),
      field(l('bank_label', 'Word bank'), p.bank),
      next.sortSupport && sortNames[api.sortLevels.indexOf(next.sortSupport)],
      p.cards && deckSize(p.cards),
      field(l('examples_label', 'Examples'), p.examples),
      field(l('cues_label', 'Picture cues'), p.pictures),
      field(l('hints_label', 'Category hints'), p.hints),
      p.reasons && l('reasons_label', 'Reasons for placements') + ' · ' +
        (p.reasons === 'require' ? l('require_label', 'Required') : l('optional_label', 'Optional')),
      p.practice && l('new_set', 'Create a different set of cards with AI'),
      p.vocabulary && (chart ? l('highlight', 'Highlight key vocabulary') : l('faq_words', 'Explain a difficult word')),
      p.misconceptions && l('misconception', 'Show a common mix-up and its correction'),
      p.starters && l('starter', 'Add a sentence starter')
    ].filter(Boolean);
  }
  const groupName = sort ? sortNames[supportIndex] : '';
  const cardTotal = preview && sort ? preview.changes.reduce((n, group) => n + group.cards.filter(c => !c.omit).length, 0) : 0;
  function changePreview(index, update) {
    setPreview({ ...preview, changes: preview.changes.map(group => group.index === index ? update(group) : group) });
    setNotice('');
  }
  const gradeName = value => {
    const n = api.grades.indexOf(value);
    return ui('input.level_options.' + (n === 0 ? 'k' : n === 13 ? 'college' : n === 14 ? 'grad' : 'g' + n), value);
  };
  const noteName = n => n ? l('blank_count', '{blanks} of {count} points with blanks', { blanks: n, count }) : l('complete', 'Completed outline');
  const levelName = notes ? noteName(blanks) : frames ? supports[settings.support] : settings.grade ? gradeName(settings.grade) : levels[settings.level - 1];
  const tasks = { '': l('task_keep', 'Keep the current task'), split: l('split', 'Break into smaller steps'),
    explain: l('explain', 'Explain the reasoning'), another: l('another', 'Solve a second way'), none: l('task_none', 'Original problem only') };
  const guidance = { '': l('cue_keep', 'Keep the current prompts'), start: l('start', 'A starting cue'),
    plan: l('plan', 'A step-by-step plan'), none: l('cue_none', 'No extra prompts') };
  const scope = l('count', '{selected} of {total} selected', { selected: count, total: entries.length });
  const all = () => entries.map(entry => entry.index);
  const toggle = (list, index) => list.includes(index) ? list.filter(i => i !== index) : [...list, index];
  function adjustNote(index, values) {
    const changes = preview.changes.map(e => e.index === index ? { ...e, ...values } : e);
    setPreview({ ...preview, changes });
    setSettings({ ...settings, blanks: changes.filter(e => e.blank).length });
    setNotice('');
  }
  function rotateBlanks() {
    const rows = preview.changes;
    const changes = rows.map((row, i) => ({ ...row, blank: rows[(i + rows.length - 1) % rows.length].blank }));
    setPreview({ ...preview, changes });
    if (mode === 'original') setMode('adjusted');
    setNotice(l('moved', 'Blanks moved to different points. Review the new answer keys.'));
    focus.current = review;
  }
  function change(values, nextSelection = selection) {
    setSettings({ ...settings, ...values, ...(faq && values.depth ? { resetDepth: true } : {}),
      ...(faq && values.evidence === false ? { resetEvidence: true } : {}), ...(sort && nextSelection !== selection ? { cardCount: 0, rotate: 0 } : {}),
      ...(values.highlight ? { removeHighlights: false } : {}), ...(values.hints === false ? { describe: false } : {}) });
    setSelection(nextSelection);
    setPreview(null);
    setSavedId('');
    setNotice('');
  }
  function current(ticket) {
    const now = getCurrent(), scope = now?.revisionContext;
    return !!now?.isTeacherMode && !scope?.activeSession && !scope?.isStudentLinkMode && !scope?.isParentMode && !scope?.isIndependentMode &&
      ticket.workspace === scope?.workspaceGeneration && ticket.recovery === scope?.recoveryId &&
      (batch ? batch.isCurrent() : ticket.version === adjustmentVersion(now.generatedContent)) &&
      ticket.saved === adjustmentVersion(adjustmentAnchor(ticket.source, now.history));
  }
  React.useLayoutEffect(() => () => { active.current = null; }, []);
  React.useLayoutEffect(() => {
    if (open && !batch) focus.current?.current?.focus();
    focus.current = null;
  });
  React.useLayoutEffect(() => {
    const ticket = active.current || preview?.ticket;
    if (ticket && !current(ticket)) {
      active.current = null;
      setPending(false);
      setPreview(null);
      setSelection(null);
      setNotice(stale);
    }
  }, [resource, history, preview]);
  React.useLayoutEffect(() => {
    if (savedId) {
      saving.current = false;
      if (!saved) { setSavedId(''); setNotice(stale); }
    }
  }, [savedId, saved]);

  function errorMessage(err) {
    const messages = {
      chartEmpty: l('empty_chart', 'Keep at least one point in every section.'),
      sortCount: l('sort_count', 'Choose at least two categories and keep at least one card in each.'),
      duplicate: l('duplicate', 'A card or example repeats. Review the original or try another set.'),
      sortClue: l('sort_clue', 'A hint may give away a card. Try again or edit hints without AI.'),
      facts: l('facts', 'A number changed. Try again or keep the original wording.'),
      key: l('key_error', 'Review the answer key and choices in the original quiz. Each correct answer must still match.'),
      clue: l('clue_error', 'A clue repeats a correct answer. Try again or turn off clues.'),
      numbers: l('number_error', 'The proposed question changed a number. Try again to keep the original values.'),
      math: l('math_error', 'The wording could change the math or reveal the answer. Try again or keep the same reading level.'),
      equation: l('equation', 'Equations stay unchanged. Select a word problem or adjust the math task or support.'),
      term: l('term_error', 'Use a word or phrase exactly as it appears in the point.'),
      blank: l('blank_error', 'A response space is missing or changed. Try again with the original prompts.'),
      translation: l('translation_error', 'The translated choices or definitions no longer match. Check the original and try again.'),
      pronunciation: l('sound_error', 'The syllables did not match the term. Try again or turn off pronunciation.'),
      instruction: l('step_error', 'A number, link, activity name or step changed. Keep the original wording or try again.'),
      same: l('same', 'No items changed. Try different settings or select other items.'),
      invalid: l('invalid', 'The preview did not match the selected items. Try again.'),
      unavailable: l('unavailable', 'Text generation is unavailable. Check your AI settings.'),
      stale
    };
    const prefix = Number.isInteger(err?.index) ? l('item', 'Item {number}', { number: err.index + 1 }) + ' · ' : '';
    return prefix + (messages[err?.code] || ui('analysis.adapt_failed', 'Could not prepare a new version. Your original is unchanged. Try again.'));
  }
  async function generate(retry) {
    if (busy || active.current || !count || !ready || aiOff) return;
    const state = getCurrent();
    const ticket = {
      source: resource, version: adjustmentVersion(resource), saved: adjustmentVersion(adjustmentAnchor(resource, history)),
      workspace: state?.revisionContext?.workspaceGeneration, recovery: state?.revisionContext?.recoveryId
    };
    if (!ticket.saved || !current(ticket)) { setNotice(stale); return; }
    active.current = ticket;
    setPending(true);
    setNotice('');
    setSavedId('');
    try {
      if (batch?.ensure) await batch.ensure(type);
      const changes = await api.prepare(resource, notes ? { ...settings, blanks } : settings, selection || all(), {
        ask, cleanJson, language, companionLanguage, disabledAI, retry, t: props.t, l, history: notes || chart ? history : null,
        isCurrent: () => active.current === ticket && current(ticket),
        onProgress: (done, total) => setNotice(total > 8 ? l('progress', 'Preparing preview · {done} of {total} ready', { done, total }) : l('preparing', 'Preparing preview…'))
      });
      if (active.current !== ticket) return;
      if (retry && JSON.stringify(preview?.changes) === JSON.stringify(changes)) {
        setNotice(l('identical', 'The new preview was identical. Your previous preview is still here.'));
        return;
      }
      setPreview({ ticket, changes });
      // Keep the teacher's previous exclusions when retrying the same request.
      const excluded = new Set(retry && preview?.changes ? preview.changes.filter(entry => !included.includes(entry.index)).map(entry => entry.index) : []);
      setIncluded(changes.map(entry => entry.index).filter(index => !excluded.has(index)));
      setMode(notes ? 'adjusted' : 'both');
      setNotice('');
      focus.current = review;
      return true;
    } catch (error) {
      if (active.current === ticket) setNotice(errorMessage(error));
    } finally {
      if (active.current === ticket) { active.current = null; setPending(false); }
    }
  }
  const canSave = !!preview && !!included.length && !invalidTerm && !invalidHighlight && !busy;
  function reviewedCopy() {
    if (!canSave || !current(preview.ticket)) return null;
    const { ticket, changes } = preview;
    const name = resource.title || resource.data?.title || resource.data?.main || (faq ? l('faq_name', 'FAQ') : directions ? l('directions_name', 'Clear Directions')
      : chart ? l('chart_name', 'Anchor chart')
      : sort ? l('sort_name', 'Concept sort') : math ? l('math_name', 'Math practice')
      : notes ? l('notes_name', 'Guided Notes') : quiz ? l('quiz_name', 'Quiz') : glossary ? l('glossary_name', 'Glossary') : l('frames_name', 'Writing Scaffolds'));
    const applied = sort ? changes.map(group => ({ ...group, cards: group.cards.filter(c => !c.omit) }))
      : changes.filter(entry => included.includes(entry.index));
    const unchangedReading = math ? !applied.some(({ row, after }) => row.question !== after.question || row.question_en !== after.question_en)
      : !settings.grade && settings.level === 5;
    const suffix = directions ? [stepNames[stepIndex], !unchangedReading && levelName].filter(Boolean).join(' · ')
      : faq ? [settings.depth !== 3 && depthNames[settings.depth-1], !unchangedReading && levelName].filter(Boolean).join(' · ') || l('adjusted', 'Adjusted')
      : sort ? [groupName, deckSize(cardTotal), !unchangedReading && levelName].filter(Boolean).join(' · ')
      : chart ? [settings.detail !== 3 && detailNames[settings.detail - 1], !unchangedReading && levelName].filter(Boolean).join(' · ') || l('adjusted', 'Adjusted')
      : notes ? (blanks ? l('notes_title', 'Guided Notes ({count})', { count: blanks }) : noteName(0))
      : math ? [!unchangedReading && (settings.grade ? l('math_reading', '{level} reading', { level: levelName }) : levelName),
        settings.mathTask && tasks[settings.mathTask], settings.mathSupport && guidance[settings.mathSupport]].filter(Boolean).join(' · ')
      : !frames && unchangedReading ? l('adjusted', 'Adjusted') : levelName;
    const title = name + ' · ' + suffix;
    const targetType = notes ? (blanks ? 'note-taking' : 'outline') : type;
    const copyId = targetType + '-' + (window.crypto?.randomUUID?.() || Date.now() + '-' + Math.random().toString(36).slice(2));
    const copy = api.makeCopy(ticket.source, applied, title, copyId, settings);
    if (batch) copy.config.adjustmentSourceId = ticket.source.id;
    return copy;
  }
  function save() {
    if (!canSave || batch || saving.current) return;
    const { ticket } = preview;
    try {
      const copy = reviewedCopy();
      if (!copy) { setNotice(stale); setPreview(null); return; }
      const copyId = copy.id;
      saving.current = true;
      setHistory(previous => {
        const source = adjustmentAnchor(ticket.source, previous);
        if (!source || adjustmentVersion(source) !== ticket.saved || previous.some(row => row?.id === copyId)) return previous;
        return [...previous, copy];
      });
      setSavedId(copyId);
      setNotice('');
      setPreview(null);
      focus.current = receipt;
    } catch (error) { saving.current = false; setNotice(errorMessage(error)); }
  }

  // A lesson owns the single history write. Its rows reuse these exact
  // settings, comparisons, editable keys and validation, including retries.
  const canPreview = !busy && !!count && ready && !aiOff;
  React.useImperativeHandle(batch?.handle, () => ({
    canPreview, needsAI, canSave, preview: !!preview, busy, generate, reviewedCopy,
    cancel() { active.current = null; setPending(false); setNotice(l('cancelled','Preview cancelled.')); }
  }));
  React.useLayoutEffect(() => { batch?.refresh(); }, [canPreview, needsAI, canSave, !!preview, busy]);

  function option(key, label) {
    return <label className="flex min-h-11 items-center gap-2">
      <input type="checkbox" className="h-5 w-5 shrink-0" data-adjust-option={key} checked={settings[key]} disabled={busy}
        onChange={e => key === 'bank' && preview ? setSettings({ ...settings, bank: e.target.checked }) : change({ [key]: e.target.checked })} />{label}
    </label>;
  }
  const readingControl = wording ? <>
      <div className="flex flex-wrap items-center justify-between gap-x-2">
        <span className="font-bold text-indigo-800">{(math || chart || directions || faq) && l('reading', 'Reading level') + ' · '}{levelName}</span>
        {!frames && <button type="button" data-adjust-grade-mode className={secondary} disabled={busy} onClick={() => {
          const target = lastGrade.current || (faq && resource.config?.faqReadingGrade) || (directions && resource.config?.directionReadingGrade) || (math && resource.config?.mathReadingGrade) || (chart && resource.config?.chartReadingGrade) || (sort && resource.config?.cardReadingGrade) || resource.config?.grade || resource.config?.gradeLevel || gradeLevel;
          const normalized = window.AlloModules?.InstructionalContext?.normalizeGradeLabel?.(target) || target;
          focus.current = settings.grade ? slider : grade;
          change({ grade: settings.grade ? '' : api.grades.includes(normalized) ? normalized : '5th Grade' });
        }}>{settings.grade ? ui('analysis.use_slider', 'Use slider') : ui('analysis.choose_grade', 'Choose a grade')}</button>}
      </div>
      {settings.grade ? <label className="block font-semibold">{ui('wizard.grade_level', 'Target grade level')}
        <select ref={grade} className={select} data-adjust-grade disabled={busy} value={settings.grade}
          onChange={e => { lastGrade.current = e.target.value; change({ grade: e.target.value }); }}>
          {api.grades.map(value => <option value={value} key={value}>{gradeName(value)}</option>)}
        </select>
      </label> : <>
        <input ref={slider} type="range" min={frames ? 0 : 1} max={frames ? 3 : 9} step="1" data-adjust-slider
          aria-label={frames ? l('support', 'Amount of writing support') : ui('analysis.adjust_reading_level', 'Adjust reading level')}
          aria-valuetext={levelName} value={frames ? settings.support : settings.level} list={id + '-ticks'} disabled={busy}
          className="block h-11 w-full min-w-0 cursor-pointer accent-indigo-700"
          onChange={e => change({ [frames ? 'support' : 'level']: Number(e.target.value) })} />
        <datalist id={id + '-ticks'}>{(frames ? supports : levels).map((name, index) => <option key={index} value={index + (frames ? 0 : 1)} label={name} />)}</datalist>
        <div className="flex justify-between gap-2 text-xs font-medium text-slate-700" aria-hidden="true">
          <span>{frames ? l('more', 'More support') : levels[2]}</span>
          {!frames && <span className="text-center">{ui('simplified.reader_original', 'Original')}</span>}
          <span className="text-end">{frames ? l('less', 'Less support') : levels[6]}</span>
        </div>
        {frames && <p className="mt-2 text-slate-700" data-adjust-sample><b>{l('sample', 'Example')}</b> · {examples[settings.support]}</p>}
      </>}
      </> : <p className="text-xs text-slate-700">{l('math_symbols', 'These problems use math notation. The original equations stay the same.')}</p>;
  return <div className="min-w-0 px-3 pb-3 sm:px-4">
    {!props.batch && <AdjustmentSuggestion resource={resource} l={l} ai={!disabledAI && api.canGenerate(ask)}
      request={props.proposal} busy={busy} hasPreview={!!preview} describe={describeProposal}
      onUse={suggestion => { change(suggestion.settings); setAccepted(props.proposal); }}
      onLesson={props.startAdjustmentPlan}/>}
    {props.proposal && !props.proposal.values.suggest && accepted !== props.proposal && <div className="mb-2 rounded-lg bg-white p-3 text-sm" data-adjust-proposal
      onKeyDown={e => { if (e.key === 'Escape') { e.stopPropagation(); setAccepted(props.proposal); requestAnimationFrame(() => start.current?.focus({ preventScroll: true })); } }}>
      <p>{l('proposal', 'AlloBot suggested these settings. Applying them will clear the current preview.')}</p>
      <ul className="my-2 list-inside list-disc">{describeProposal(props.proposal.values).map((label, i) =>
        <li key={i}><bdi>{label}</bdi></li>)}</ul>
      <button type="button" disabled={busy} className={secondary} data-adjust-use onClick={() => {
        change(suggested(props.proposal)); setAccepted(props.proposal);
      }}>{l('use_proposal', 'Use suggested settings')}</button>
      <button type="button" className={secondary} data-adjust-keep onClick={() => {
        setAccepted(props.proposal); requestAnimationFrame(() => start.current?.focus({ preventScroll: true }));
      }}>{l('keep_mine', 'Keep my settings')}</button>
    </div>}
    {batch && <>
      <p className="my-1 font-semibold text-indigo-900" data-adjust-recommended>
        {l('initial_pick','Suggested settings')} · {describeProposal(batch.suggestion.values).join(' · ')}
      </p>
      <button type="button" className={secondary} data-batch-edit aria-expanded={editOptions}
        aria-label={(editOptions ? l('hide_settings','Hide settings') : l('edit_settings','Edit settings')) + (batch.subject ? ': ' + batch.subject : '')}
        aria-controls={id + '-settings'} onClick={()=>setEditOptions(!editOptions)}>
        {editOptions ? l('hide_settings','Hide settings') : l('edit_settings','Edit settings')}
      </button>
      {(selection || JSON.stringify(settings) !== JSON.stringify(batch.suggestion.settings)) && <>
        <span className="text-sm font-medium">{l('customized','Using your edits')}</span>
        <button type="button" className={secondary} data-batch-reset disabled={busy}
          onClick={() => change(batch.suggestion.settings, null)}>
          {l('reset_suggested', 'Reset to suggested')}
        </button>
      </>}
    </>}
    <div id={id + '-settings'} hidden={!!batch && !editOptions}>
    <p className="mb-2 text-sm text-slate-700">
      {faq ? l('faq_intro', 'Adjust wording and answer depth separately. Keep the meaning, source references and translations together.')
        : directions ? l('step_intro', 'Change how instructions are presented. Goals, choices, activity links and completion rules stay the same.')
        : chart ? l('chart_hint', 'Adjust wording and detail separately. Keep the headings and pictures. Save a reference copy without student responses.')
        : sort ? l('sort_hint', 'Choose how much help to give. Each card keeps its category. Examples do not count toward the score.')
        : quiz ? l('quiz_hint', 'Change the wording while keeping the answers and learning goal. Adjust the thinking skills separately.')
        : math ? l('math_hint', 'Keep the calculation and answer key. Choose what students do, how much help they see and how the problem reads.')
        : notes ? l('notes_hint', 'Choose how many points students complete. The rest become examples. Set it to zero for a completed outline.')
        : glossary ? l('glossary_hint', 'Keep the original terms and pictures. Adjust how each term is explained.')
        : l('frames_hint', 'Keep the writing goal and word bank. Choose how much of each sentence to start for the writer.')}
    </p>
    <div className="min-w-0 rounded-lg border border-indigo-200 bg-white p-3">
      {directions && <div className="mb-3 border-b border-slate-200 pb-3">
        <div className="font-bold text-indigo-800">{l('step_level', 'Instructional support')} · {stepNames[stepIndex]}</div>
        <input type="range" min="0" max="4" step="1" data-adjust-pace value={stepIndex} disabled={busy}
          aria-label={l('step_level', 'Instructional support')} aria-valuetext={stepNames[stepIndex]}
          className="block h-11 w-full min-w-0 cursor-pointer accent-indigo-700"
          onChange={e => change({ ...api.directionPreset(api.directionModes[Number(e.target.value)]), changeGuide: true })} />
        <div className="flex justify-between gap-2 text-xs font-medium text-slate-700" aria-hidden="true">
          <span>{l('more', 'More support')}</span><span>{stepNames[2]}</span><span>{l('less', 'Less support')}</span>
        </div>
        <p className="mt-2 text-sm text-slate-700">{stepHints[stepIndex]}</p>
      </div>}
      {sort && <>
        <div className="flex flex-wrap items-center justify-between gap-1 font-bold text-indigo-800">
          <span>{l('sort_support', 'Sorting support')} · {groupName}</span>
          <span className="text-sm font-medium" data-adjust-count>{deckSize(plan.count)}</span>
        </div>
        <input type="range" min="0" max="4" step="1" data-adjust-support value={supportIndex} disabled={busy}
          className="block h-11 w-full min-w-0 cursor-pointer accent-indigo-700"
          aria-label={l('sort_support', 'Sorting support')} aria-valuetext={groupName}
          onChange={e => change(api.sortPreset(resource.data, api.sortLevels[Number(e.target.value)]))} />
        <div className="flex justify-between gap-2 text-xs font-medium text-slate-700" aria-hidden="true">
          <span>{sortNames[0]}</span><span>{sortNames[2]}</span><span>{sortNames[4]}</span>
        </div>
        <p className="mt-2" data-adjust-preset>{sortDescriptions[supportIndex]}</p>
      </>}
      {math && <div className="mb-2 grid min-w-0 gap-2" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 13rem), 1fr))' }}>
        <label className="min-w-0 font-semibold">{l('math_task', 'Math challenge')}
          <select data-adjust-task value={settings.mathTask} className={select} disabled={busy} onChange={e => change({ mathTask: e.target.value })}>
            {Object.entries(tasks).filter(([v]) => v !== 'none' || entries.some(e => e.row.practiceTask)).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>
        <label className="min-w-0 font-semibold">{l('math_support', 'Practice support')}
          <select data-adjust-guidance value={settings.mathSupport} className={select} disabled={busy} onChange={e => change({ mathSupport: e.target.value })}>
            {Object.entries(guidance).filter(([v]) => v !== 'none' || entries.some(e => e.row.practiceCues?.length)).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>
      </div>}
      {notes ? <>
        <div className="flex flex-wrap items-center justify-between gap-2 font-bold text-indigo-800">
          <span>{levelName}</span><span className="text-xs font-medium">{blanks ? l('notes_name', 'Guided Notes') : ''}</span>
        </div>
        <input type="range" min="0" max={count || 1} step="1" data-adjust-slider value={blanks} disabled={busy || !count}
          className="block h-11 w-full min-w-0 cursor-pointer accent-indigo-700"
          aria-label={l('blanks', 'Number of blanks')} aria-valuetext={levelName}
          onChange={e => change({ blanks: Number(e.target.value) })} />
        <div className="flex flex-wrap justify-between gap-x-1">
          <button type="button" className={secondary} disabled={busy || !count} onClick={() => change({ blanks: 0 })}>{l('filled', 'All filled in')}</button>
          {count > 1 && <button type="button" className={secondary} disabled={busy} onClick={() => change({ blanks: Math.ceil(count / 2) })}>{l('half', 'About half')}</button>}
          <button type="button" className={secondary} disabled={busy || !count} onClick={() => change({ blanks: count })}>{l('every', 'Blank in each')}</button>
        </div>
        {blanks > 0 && option('bank', l('bank', 'Show a word bank for the blanks'))}
      </> : !sort && readingControl}
      {faq && <div className="mt-4 border-t border-slate-200 pt-3">
        <div className="font-bold text-indigo-800">{l('depth', 'Answer depth')} · {depthNames[settings.depth-1]}</div>
        <input type="range" min="1" max="5" step="1" data-adjust-depth value={settings.depth} disabled={busy}
          aria-label={l('depth', 'Answer depth')} aria-valuetext={depthNames[settings.depth-1]}
          className="block h-11 w-full min-w-0 cursor-pointer accent-indigo-700"
          onChange={e => change({ depth: Number(e.target.value) })} />
        <div className="flex justify-between gap-2 text-xs font-medium text-slate-700" aria-hidden="true">
          <span>{depthNames[0]}</span><span>{depthNames[2]}</span><span className="text-end">{depthNames[4]}</span>
        </div>
        {settings.depth !== 3 && <p className="mt-2 text-sm text-slate-700">{settings.depth < 3
          ? l('lead_hint', 'Show the first {n} sentence(s) up front. Readers can open the rest. Audio and print keep the whole answer.', { n: settings.depth })
          : settings.depth === 4 ? l('explain_hint', 'Explain why the answer makes sense.')
          : l('connection_hint', 'Add an explanation and connect it to a related idea.')}</p>}
      </div>}
      {chart && <div className="mt-4 border-t border-slate-200 pt-3">
        <div className="font-bold text-indigo-800">{l('detail', 'Amount of detail')} · {detailNames[settings.detail - 1]}</div>
        <input type="range" min="1" max="5" step="1" data-adjust-detail value={settings.detail} disabled={busy}
          aria-label={l('detail', 'Amount of detail')} aria-valuetext={detailNames[settings.detail - 1]}
          className="block h-11 w-full min-w-0 cursor-pointer accent-indigo-700"
          onChange={e => change({ detail: Number(e.target.value) })} />
        <div className="flex justify-between gap-2 text-xs font-medium text-slate-700" aria-hidden="true">
          <span>{detailNames[0]}</span><span>{ui('simplified.reader_original', 'Original')}</span><span>{detailNames[4]}</span>
        </div>
        {settings.detail !== 3 && <p className="mt-2 text-xs text-slate-700">{settings.detail === 1
          ? l('key_hint', 'Keep one point per section. Choose which point under Sections.')
          : settings.detail === 2 ? l('brief_hint', 'Keep the first two thirds of the points, rounded up.')
          : settings.detail === 4 ? l('explain_hint', 'Add a short explanation to each selected section.')
          : l('depth_hint', 'Add an explanation and a connection to everyday life.')}</p>}
      </div>}
      {math && <p className="mt-1 text-xs text-slate-700">{needsAI
        ? l('math_grade', 'Only the wording of word problems changes. The math grade stays the same. Review reworded problems in the copy before students use automatic checking.')
        : l('math_local', 'Practice prompts work offline. Students see them during practice and on worksheets.')}</p>}
      {quiz && <label className="mt-3 block font-semibold">{l('thinking', 'Thinking skills')}
        <select data-adjust-thinking className={select} disabled={busy} value={settings.thinking} onChange={e => change({ thinking: Number(e.target.value) })}>
          {demand.map((name, index) => <option key={index} value={index}>{name}</option>)}
        </select>
      </label>}
    </div>
    {(quiz || glossary || chart || sort || directions || faq) && <details data-adjust-more>
      <summary className={summary}>{ui('simplified.compare_more_options', 'More options')}</summary>
      <div className="mb-2 min-w-0 rounded-lg border border-indigo-200 bg-white px-3 py-2">
        {faq ? <>
          {(settings.level !== 5 || settings.grade) && option('questions', l('faq_questions', 'Adjust question wording too'))}
          {canShowEvidence && option('evidence', l('faq_evidence', 'Open existing source support with each answer'))}
          {option('examples', l('faq_examples', 'Add an everyday example'))}
          {option('analogy', l('faq_analogy', 'Include a familiar analogy'))}
          {option('vocabulary', l('faq_words', 'Explain a difficult word'))}
          {option('misconception', l('misconception', 'Show a common mix-up and its correction'))}
          {option('followUp', l('faq_follow', 'Ask a follow-up thinking question'))}
        </> : directions ? <>
          {option('actions', l('actions', 'Highlight action words at the start of steps'))}
          {option('checkpoints', l('checkpoints', 'Add a pause to check each group of steps'))}
          {option('vocabulary', l('step_words', 'Explain unfamiliar words in context'))}
          {option('responseExample', l('response_stem', 'Give a response starter without the answer'))}
        </> : chart ? <>
          <label className="block font-semibold">{l('worked', 'Worked examples')}
            <select data-adjust-worked value={settings.worked} className={select} disabled={busy} onChange={e => change({ worked: e.target.value })}>
              <option value="">{l('as_is', 'Keep as is')}</option>
              <option value="add">{l('worked_add', 'Add or refresh one per section')}</option>
              <option value="remove">{l('worked_remove', 'Remove added or labeled examples')}</option>
            </select>
          </label>
          {option('highlight', l('highlight', 'Highlight key vocabulary'))}
          {!settings.highlight && entries.some(e => e.row.keyTerms?.length) && option('removeHighlights', l('unmark', 'Remove vocabulary highlights'))}
          {option('misconception', l('misconception', 'Show a common mix-up and its correction'))}
          {option('starter', l('starter', 'Add a sentence starter'))}
        </> : sort ? <>
          <label className="block font-semibold">{l('cards', 'Number of playable cards')}
            <select className={select} data-adjust-cards value={settings.cardCount} disabled={busy}
              onChange={e => change({ cardCount: Number(e.target.value), rotate: 0 })}>
              <option value={0}>{l('auto', 'Use the slider setting')}</option>
              {Array.from({ length: Math.max(0, plan.limit - Math.max(2, count) + 1) }, (_, i) =>
                <option key={i} value={i + Math.max(2, count)}>{deckSize(i + Math.max(2, count))}</option>)}
            </select>
          </label>
          {option('sortExamples', l('examples_per_group', 'Show one unscored example per category'))}
          {option('hints', l('sort_hints', 'Include editable category hints'))}
          {settings.hints && option('describe', l('describe', 'Draft new category descriptions with AI'))}
          {resource.data.items.some(item => item.image) && option('pictures', l('pictures', 'Show existing picture cues'))}
          {option('reasons', l('reasons', 'Require a reason for each placement before checking'))}
          {option('newSet', l('new_set', 'Create a different set of cards with AI'))}
          <div className="mt-2 border-t border-slate-200 pt-2">
            <p className="mb-1 font-semibold">{l('card_text', 'Card wording')}</p>
            {readingControl}
          </div>
        </> : quiz ? <>
          {choices && <>
            <label className="block font-semibold">{l('choices', 'Number of choices')}
              <select data-adjust-choices value={settings.maxChoices} className={select} disabled={busy} onChange={e => change({ maxChoices: Number(e.target.value) })}>
                <option value="0">{l('same_choices', 'Keep all choices')}</option>
                {[2, 3, 4].map(n => <option key={n} value={n}>{l('up_to', 'Reduce to {count} when possible', { count: n })}</option>)}
              </select>
            </label>
            <p className="mt-1 text-xs text-slate-700">{l('choices_hint', 'Every correct answer stays. Questions with multiple answers keep at least three choices.')}</p>
            {option('distractors', l('distractors', 'Reword incorrect choices too'))}
          </>}
          {option('vocabulary', l('vocabulary', 'Explain difficult words in each question'))}
          {option('clue', l('clue', 'Include a short clue in each question'))}
        </> : <>
          {option('examples', l('examples', 'Add or refresh example sentences'))}
          {option('analogy', l('analogy', 'Include a familiar analogy in each definition'))}
          {option('pronunciation', l('pronunciation', 'Fill in missing pronunciation and syllables'))}
          {translations && option('translate', l('translate', 'Update existing translations with the definitions'))}
        </>}
      </div>
    </details>}
    {(entries.length > 1 || chart) && <details data-adjust-scope>
      <summary className={summary}>{directions ? l('steps', 'Instructions to reword or highlight') : chart ? l('sections', 'Sections') : sort ? l('groups', 'Categories to include') : quiz || faq ? l('questions', 'Questions') : math ? l('problems', 'Problems') : notes ? l('points', 'Points to copy') : glossary ? l('terms', 'Terms') : l('prompts', 'Prompts')} · {scope}</summary>
      <div className="mb-3 min-w-0 rounded-lg border border-indigo-200 bg-white px-3">
        <div className="flex flex-wrap gap-1">
          <button type="button" className={secondary} disabled={busy || count === entries.length} onClick={() => change({}, null)}>{l('all', 'Select all')}</button>
          {math && wording && entries.some(e => !api.hasProse(e.name)) &&
            <button type="button" data-adjust-word-problems className={secondary} disabled={busy}
              onClick={() => change({}, entries.filter(e => api.hasProse(e.name)).map(e => e.index))}>
              {l('words_only', 'Select word problems')}
            </button>}
          {notes && entries.some((e, i) => i && e.row.group === entries[i - 1].row.group) &&
            <button type="button" className={secondary} data-adjust-brief disabled={busy} onClick={() => change({}, entries.filter((e, i) => !i || e.row.group !== entries[i - 1].row.group).map(e => e.index))}>
              {l('first_points', 'First point per section')}
            </button>}
          <button type="button" className={secondary} data-adjust-clear disabled={busy || !count} onClick={() => change({}, [])}>{l('none', 'Clear selection')}</button>
        </div>
        <div className="max-h-64 overflow-y-auto">
          {entries.map(({ index, name, row }) => <div key={index}><label className="flex min-h-11 items-center gap-2 py-1">
            <input type="checkbox" data-adjust-index={index} className="h-5 w-5 shrink-0" checked={!selection || selection.includes(index)}
              disabled={busy} onChange={() => change({}, toggle(selection || all(), index))} />
            <span className="min-w-0">{index + 1}. {notes && row.heading && <bdi className="font-semibold">{row.heading} · </bdi>}<bdi>{name}</bdi></span>
            {sort && <span className="ms-auto text-xs">{api.cardRows(resource.data, row).length}</span>}
          </label>
          {chart && settings.detail === 1 && row.bullets.length > 1 && (!selection || selection.includes(index)) &&
            <select data-adjust-key-point={index} className={select} disabled={busy}
              value={settings.pointIndices?.[index] || 0} aria-label={l('point_for', 'Key point for {label}', { label: name })}
              onChange={e => change({ pointIndices: { ...settings.pointIndices, [index]: Number(e.target.value) } })}>
              {row.bullets.map((value, i) => <option key={i} value={i}>{value}</option>)}
            </select>}
          </div>)}
        </div>
      </div>
    </details>}
    {glossary && translations && !settings.translate && <p className="my-2 text-sm">{l('keep_translations', 'The copy will keep the original translations.')}</p>}
    {sort && !plan.invalid && <p className="mt-2 text-sm font-medium text-indigo-900" data-adjust-plan>
      {deckSize(plan.count)} · {l('groups_count', '{n} categories', { n: count })}
      {settings.sortExamples && <> · {l('model_count', '{n} examples', { n: count })}</>}
      {!!(plan.added || plan.examples) && <> · {l('draft_count', 'New with AI · {cards} cards, {examples} examples', { cards: plan.added, examples: plan.examples })}</>}
    </p>}
    <p className="my-2 text-xs text-slate-700">{sort || chart || directions || faq ? l('one_copy', 'Save a separate copy. Universal Settings, the original, assignments and student work stay unchanged.')
      : l('safe', 'Save a separate copy. The original, assignments and student work stay unchanged.')}</p>
    </div>
    {(!count || !ready || aiOff) && <p className="mb-2 font-medium" role="status">{!count ? l('choose', 'Select at least one item.')
      : plan?.invalid ? l('sort_count', 'Choose at least two categories and keep at least one card in each.')
      : tooMany ? l('limit', 'Choose up to 100 points for one copy.')
      : !ready ? l('no_goal', 'Choose a different level or an additional option.')
      : faq ? l('faq_off', 'For an offline copy, keep the wording, choose Quick answer or Brief and turn off new writing.')
      : directions ? l('step_off', 'For an offline copy, keep the same reading level, choose One step at a time or Short groups, and turn off new writing.')
      : chart ? l('chart_off', 'For an offline copy, keep the reading level and choose fewer points or highlight vocabulary. Turn off new writing.')
      : sort ? l('sort_off', 'For an offline copy, keep the wording and use existing cards. Try Guided or Supported and turn off AI options.')
      : math ? l('math_offline', 'Text generation is unavailable. Use Same reading level to adjust the math challenge and practice support offline.')
      : quiz && choices ? l('local', 'Text generation is unavailable. To reduce choices offline, use the same reading level and thinking skills, then choose fewer answers in More options.')
      : l('unavailable', 'Text generation is unavailable. Check your AI settings.')}</p>}
    <div role="status" aria-atomic="true" className="mb-2 font-semibold" data-adjust-notice>{notice}</div>
    {pending && !batch && <button type="button" className={secondary} data-adjust-cancel onClick={() => {
      active.current = null;
      setPending(false);
      setNotice(l('cancelled', 'Preview cancelled.'));
      focus.current = preview ? review : start;
    }}>{l('cancel', 'Cancel preview')}</button>}
    {saved && <div className="mb-3 rounded-lg border border-teal-300 bg-teal-50 p-3 text-teal-950" data-adjust-saved>
      <p role="status" tabIndex={-1} ref={receipt} className="font-bold">{l('saved', 'Saved a new copy')} · <bdi>{saved.title}</bdi></p>
      <button type="button" className={secondary} data-adjust-open onClick={() => onOpen(saved)}>{l('open', 'Open new copy')}</button>
    </div>}
    {!batch && !preview && !pending && <button type="button" data-adjust-preview ref={start} disabled={busy || !count || !ready || aiOff}
      className={primary} onClick={() => generate(false)}>{l('preview', 'Preview changes')}</button>}
    {preview && (!batch || batch.reviewOpen) && <div className="min-w-0 rounded-xl border border-indigo-200 bg-white p-3" data-adjust-review aria-busy={!!pending}>
      <h2 tabIndex={-1} ref={review} className="text-base font-bold text-slate-900">
        {l('review', 'Review changes')} · {sort ? deckSize(cardTotal) : notes ? levelName : l('count', '{selected} of {total} selected', { selected: included.length, total: preview.changes.length })}
      </h2>
      {!sort && !notes && entries.length > 0 && <p className="mt-1 text-xs font-medium text-indigo-900" data-adjust-summary>
        <bdi>{l('changes_summary', '{changed} of {total} items adjusted', { changed: included.length, total: entries.length })}</bdi>
      </p>}
      <p className="mt-1 text-sm text-slate-700">{sort ? l('check_sort', 'Check the category for each card and example. Uncheck cards to leave them out. Keep one playable card in each category.')
          : faq ? l('check_faq', 'Check facts, translations and source notes. Make sure the opening makes sense on its own.')
          : directions ? l('check_steps', 'Check every action and requirement. Step grouping and self-checks apply to the whole copy. Wording changes apply only to the selected instructions.')
          : chart ? l('check_chart', 'Check that each point still matches its heading, picture and the lesson.')
          : quiz ? l('check_key', 'The copy keeps the original answer keys. Check that each question still has the intended answer before sharing.')
        : math ? l('check_math', 'Check that the same solution still works. Students answer the original math task. Extra prompts are for practice only.')
        : notes ? l('check_notes', 'Choose which points need a blank. Type or pick a word from the point to change the answer. Only blanks count toward progress.')
        : glossary ? l('check_definition', 'Check the meaning, examples and pronunciation before sharing.')
        : l('check_prompt', 'Check that each prompt still asks for the intended writing.')}</p>
      {directions && <div className="my-2 rounded-lg bg-indigo-50 p-3 text-sm font-medium text-indigo-950" data-adjust-guide>
        {stepNames[stepIndex]} · {stepHints[stepIndex]}
        {settings.checkpoints && <p className="mt-1">{l('step_pause', 'Pause and check. What have you finished? What comes next?')}</p>}
      </div>}
      {!notes && !sort && <p className="mt-1 text-sm text-slate-700">{l('unchecked', 'Unchecked items keep their original wording in the copy.')}</p>}
      {!notes && !sort && preview.changes.length > 1 && <div className="my-1 flex flex-wrap gap-1">
        <button type="button" className={secondary} data-adjust-include-all
          disabled={busy || included.length === preview.changes.length}
          onClick={() => setIncluded(preview.changes.map(c => c.index))}>{l('all', 'Select all')}</button>
        <button type="button" className={secondary} data-adjust-include-none
          disabled={busy || !included.length}
          onClick={() => setIncluded([])}>{l('none', 'Clear selection')}</button>
      </div>}
      <div role="group" aria-label={l('compare', 'Compare versions')} className="my-2 flex flex-wrap gap-1">
        {['original', 'adjusted', 'both'].map(side => <button type="button" key={side} data-adjust-mode={side} aria-pressed={side === mode}
          className={side === mode ? primary : secondary} onClick={() => setMode(side)}>
          {side === 'original' ? ui('simplified.reader_original', 'Original') : side === 'adjusted' ? l('adjusted', 'Adjusted') : ui('simplified.reader_both', 'Both')}
        </button>)}
      </div>
      {!!bank.length && mode !== 'original' && <div data-adjust-bank className="mb-3 rounded-lg bg-teal-50 p-3 text-teal-950">
        <b>{l('word_bank', 'Word bank')}</b> · <bdi>{bank.join(' · ')}</bdi>
      </div>}
      {sort ? preview.changes.map(group => <AdjustmentCategory key={group.index} group={group} data={resource.data}
        {...{ settings, mode, busy, l, ui }} changeCategory={changePreview} />) : preview.changes.map(({ index, row, after, blank, term }) => notes ?
        <AdjustmentPoint key={index} {...{ index, row, blank, term, mode, busy, id, l, ui, adjustNote }} />
        : <div data-adjust-pair={index} key={index} className="min-w-0 border-t border-slate-200 py-2">
        <div className="flex flex-wrap items-center justify-between gap-x-2">
          <label className="flex min-h-11 items-center gap-2 font-semibold">
            <input type="checkbox" className="h-5 w-5 shrink-0" data-adjust-include={index} checked={included.includes(index)}
              disabled={busy} onChange={() => setIncluded(toggle(included, index))} />
            {l('include', 'Use change for item {number}', { number: index + 1 })}
          </label>
          {(() => {
            const changed = JSON.stringify(row) !== JSON.stringify(after);
            return <span data-adjust-item-diff={changed ? 'changed' : 'same'}
              className={'rounded-full px-2 py-0.5 text-xs font-semibold ' + (changed ? 'bg-indigo-100 text-indigo-900' : 'bg-slate-100 text-slate-600')}>
              {changed ? l('item_changed', 'Changed') : l('item_same', 'No text change')}
            </span>;
          })()}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 15rem), 1fr))', gap: '0.75rem' }}>
          {mode !== 'adjusted' && <AdjustmentSide splitSentences={props.splitSentences} row={row} type={type} original l={l} ui={ui} />}
          {mode !== 'original' && <AdjustmentSide splitSentences={props.splitSentences} row={after} type={type} l={l} ui={ui} />}
        </div>
        {chart && settings.highlight && mode !== 'original' && included.includes(index) && <details data-adjust-vocabulary={index}>
          <summary className={summary}>{l('choose_highlights', 'Edit highlighted words')}</summary>
          {after.bullets.map((value, i) => {
            const term = after.keyTerms?.[i] || '';
            const field = id + '-word-' + index + '-' + i;
            return <label className="mb-2 block font-medium" dir="auto" key={field}>
              {value}
              <input type="text" list={field} data-adjust-word={index + '-' + i} disabled={busy} className={select}
                aria-label={l('mark_for', 'Highlight in “{point}”', { point: value })} value={term} maxLength={120}
                aria-invalid={!!term.trim() && !value.includes(term.trim())}
                onChange={e => {
                  const next = [...after.keyTerms];
                  next[i] = e.target.value;
                  changePreview(index, entry => ({ ...entry, after: { ...entry.after, keyTerms: next } }));
                }} />
              <datalist id={field}>{api.candidateTerms(value).map(word => <option key={word} value={word} />)}</datalist>
            </label>;
          })}
        </details>}
      </div>)}
      {invalidHighlight && <p role="status" className="mt-2 text-sm font-semibold text-rose-800">
        {l('highlight_fix', 'Choose words from the point itself or clear the highlight before saving.')}
      </p>}
      {invalidTerm && <p role="status" className="mt-2 text-sm font-semibold text-rose-800">
        {l('review_term', 'Review the highlighted answer keys in Adjusted before saving.')}
      </p>}
      <div className="mt-3 flex flex-wrap items-center gap-1">
        {!batch && <button type="button" data-adjust-save className={primary} disabled={busy || !included.length || !!invalidTerm || !!invalidHighlight} onClick={save}>{l('save', 'Save as new resource')}</button>}
        {needsAI && <button type="button" className={secondary} data-adjust-retry disabled={busy || aiOff} onClick={() => batch ? batch.retry() : generate(true)}>{l('again', 'Try again')}</button>}
        {sort && plan.canRotate && <button type="button" className={secondary} data-adjust-rotate disabled={busy} onClick={() => {
          change({ rotate: settings.rotate + 1 }); focus.current = start;
        }}>{l('other_cards', 'Choose other cards')}</button>}
        {notes && blanks > 0 && blanks < count && <button type="button" className={secondary} data-adjust-rotate
          disabled={busy || !!invalidTerm} onClick={rotateBlanks}>{l('rotate', 'Try other blanks')}</button>}
        <button type="button" data-adjust-discard className={secondary} disabled={busy} onClick={() => {
          setPreview(null); setNotice(l('discarded', 'Preview discarded. Your original is unchanged.')); focus.current = start;
        }}>{l('discard', 'Discard preview')}</button>
      </div>
    </div>}
  </div>;
}

function AdjustmentCategory({ group, data, settings, mode, busy, changeCategory, l, ui }) {
  const { index, row, after, cards } = group;
  const count = cards.filter(c => !c.omit).length;
  const side = original => {
    const category = original ? row : after;
    const list = original ? ResourceAdjustments.cardRows(data, row).map(card => ({ content: card.content, original: card })) : cards;
    const pictures = original ? !data.hidePictures : settings.pictures;
    return <div data-adjust-side={original ? 'original' : 'adjusted'}
      className={'min-w-0 rounded-lg border p-3 ' + (original ? 'border-slate-200 bg-slate-50' : 'border-indigo-200 bg-indigo-50')}>
      <h3 className="text-xs font-bold text-slate-700">{original ? ui('simplified.reader_original', 'Original') : l('adjusted', 'Adjusted')}</h3>
      {original && typeof category.sortHint === 'string' && <p dir="auto" className="mt-1">{category.sortHint}</p>}
      {!original && settings.hints && <label className="mt-2 block font-semibold">{l('category_hint', 'Category hint')}
        <textarea data-adjust-hint={index} className="mt-1 block min-h-11 w-full rounded-lg border border-slate-400 p-2 text-sm font-medium"
          aria-label={l('hint_for', 'Hint for {label}', { label: row.label })} dir="auto"
          disabled={busy} value={after.sortHint} maxLength={300} rows={2}
          onChange={e => changeCategory(index, g => ({ ...g, after: { ...g.after, sortHint: e.target.value } }))} />
      </label>}
      {typeof category.sortExample === 'string' && category.sortExample && <p className="mb-1 mt-2 rounded bg-teal-50 p-2 text-teal-950" data-adjust-model>
        <b>{l('model', 'Example only')}</b> · <bdi>{category.sortExample}</bdi>
      </p>}
      <ul className="mt-2 space-y-1">
        {list.map((item, i) => {
          const src = pictures && item.original?.image;
          const content = <>
            {typeof src === 'string' && /^data:image\/(?:png|webp|gif|jpe?g);base64,/i.test(src) &&
              <img className="h-9 w-9 shrink-0 rounded object-contain" alt={item.original.imageDecorative ? '' : item.original.imageAlt || ''} src={src} />}
            <bdi>{item.content}</bdi>
            {!item.original && <span className="text-xs font-bold">{l('new_card', 'New card')}</span>}
          </>;
          return <li key={i}>{original ? <div className="flex min-h-11 items-center gap-2">{content}</div> :
            <label className="flex min-h-11 cursor-pointer items-center gap-2">
              <input data-adjust-card={index + '-' + i} className="h-5 w-5 shrink-0" type="checkbox" checked={!item.omit}
                disabled={busy || (!item.omit && count === 1)}
                onChange={() => changeCategory(index, g => ({ ...g, cards: g.cards.map((c, k) => i === k ? { ...c, omit: !c.omit } : c) }))} />
              {content}
            </label>}</li>;
        })}
      </ul>
    </div>;
  };
  return <div data-adjust-pair={index} className="min-w-0 border-t border-slate-200 py-2">
    <h3 className="mb-2 font-bold"><bdi>{row.label}</bdi></h3>
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 15rem), 1fr))', gap: '0.75rem' }}>
      {mode !== 'adjusted' && side(true)}
      {mode !== 'original' && side(false)}
    </div>
  </div>;
}

function AdjustmentPoint({ index, row, blank, term, mode, busy, id, l, ui, adjustNote }) {
  const parts = blank && ResourceAdjustments.noteParts(row, term);
  const original = row.blank && ResourceAdjustments.noteParts(row, row.term);
  const errorId = id + '-term-' + index;
  const line = p => <p dir="auto" className="whitespace-pre-wrap font-medium">{p ? <>{p.before}<span className="font-bold text-indigo-800">________</span>{p.after}</> : row.text}</p>;
  return <div data-adjust-pair={index} className="min-w-0 border-t border-slate-200 py-2">
    <div className="flex flex-wrap items-center justify-between gap-x-2">
      <bdi className="text-xs font-bold text-slate-700">{index + 1}. {row.heading}</bdi>
      <label className="flex min-h-11 items-center gap-2 font-semibold">
        <input type="checkbox" className="h-5 w-5 shrink-0" checked={blank} data-adjust-include={index}
          disabled={busy} aria-label={l('blank_at', 'Leave a blank in point {n}', { n: index + 1 })}
          onChange={e => adjustNote(index, { blank: e.target.checked })} />
        {l('leave_blank', 'Leave a blank')}
      </label>
    </div>
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 15rem), 1fr))', gap: '0.75rem' }}>
      {mode !== 'adjusted' && <div data-adjust-side="original" className="min-w-0 rounded-lg bg-slate-50 p-3">
        <h3 className="mb-1 text-xs font-bold text-slate-700">{ui('simplified.reader_original', 'Original')}</h3>
        {line(original)}
        {original && <p className="mt-2">{l('key', 'Answer key')} · <bdi>{original.answer}</bdi></p>}
      </div>}
      {mode !== 'original' && <div data-adjust-side="adjusted" className="min-w-0 rounded-lg bg-indigo-50 p-3">
        {mode === 'both' && <h3 className="mb-1 text-xs font-bold text-slate-700">{l('adjusted', 'Adjusted')}</h3>}
        {line(parts)}
        {blank && <label className="mt-2 flex flex-wrap items-center gap-2 text-sm font-semibold">
          {l('key', 'Answer key')}
          <input type="text" list={errorId + '-words'} className="min-h-11 min-w-0 max-w-full flex-1 rounded-lg border border-slate-400 bg-white px-2 font-medium text-slate-900"
            data-adjust-term={index} disabled={busy} value={term} dir="auto"
            aria-label={l('term_at', 'Answer key for point {n}', { n: index + 1 })} aria-invalid={!parts} aria-describedby={!parts ? errorId : undefined}
            onChange={e => adjustNote(index, { term: e.target.value })} />
          <datalist id={errorId + '-words'}>
            {ResourceAdjustments.candidateTerms(row.text).map(word => <option value={word} key={word} />)}
          </datalist>
        </label>}
        {blank && !parts && <p id={errorId} className="mt-1 text-sm font-semibold text-rose-800">
          {l('term_error', 'Use a word or phrase exactly as it appears in the point.')}
        </p>}
      </div>}
    </div>
  </div>;
}

function AdjustmentAnswer({ row, splitSentences, l }) {
  const parts = (splitSentences ? splitSentences(row.answer) : row.answer.split(/(?<=[.!?؟。])\s+/)).filter(s => s?.trim());
  const lead = [1,2].includes(row.answerLead) ? row.answerLead : parts.length;
  if (lead >= parts.length) return <p className="mt-2" dir="auto">{row.answer}</p>;
  return <div className="mt-2" dir="auto">
    <p>{parts.slice(0, lead).join(' ')}</p>
    <details><summary className="min-h-11 cursor-pointer rounded-md py-3 font-semibold text-indigo-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600">{l('full_answer', 'Read the rest of the answer')}</summary>
      <p>{parts.slice(lead).join(' ')}</p>
    </details>
  </div>;
}

function AdjustmentSide({ row, type, original, l, ui, splitSentences }) {
  const api = ResourceAdjustments;
  const values = [row.correctAnswers, row.correctAnswer, row.expectedFill, row.expectedAnswer, row.correctValue,
    row.correctEvidence, row.correctPartnerForWrong, row.orderingPrinciple, row.rubric].flat()
    .filter(value => (typeof value === 'string' && value.trim()) || Number.isFinite(value));
  if (!values.length && Number.isInteger(row.correctIndex) && typeof row.options?.[row.correctIndex] === 'string') {
    values.push(row.options[row.correctIndex]);
  }
  const example = row.example || row.exampleSentence;
  const parts = Array.isArray(row.syllables) ? row.syllables.map(p => typeof p === 'string' ? p : p?.syllable || p?.text || '').filter(Boolean) : [];
  return <div className={'min-w-0 rounded-lg border p-3 ' + (original ? 'border-slate-200 bg-slate-50' : 'border-indigo-200 bg-indigo-50')}
    data-adjust-side={original ? 'original' : 'adjusted'}>
    <h3 className="mb-2 text-xs font-bold text-slate-700">{original ? ui('simplified.reader_original', 'Original') : l('adjusted', 'Adjusted')}</h3>
    <p dir="auto" className="whitespace-pre-wrap font-semibold">{type === 'directions' ? api.stem(type, row).split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
      i % 2 ? <strong key={i} className="font-extrabold text-indigo-900">{part.slice(2, -2)}</strong> : part) : api.stem(type, row)}</p>
    {type === 'faq' && <>
      <AdjustmentAnswer row={row} l={l} splitSentences={splitSentences} />
      {row.answer_en && <p className="mt-2 text-sm italic" dir="auto">{row.answer_en}</p>}
      {row.openEvidence && <p className="mt-2 text-xs font-medium text-indigo-800">{l('faq_evidence', 'Open existing source support with each answer')}</p>}
      {typeof (row.evidence || row.quote || row.sourceRef) === 'string' && <p className="mt-2 text-xs" dir="auto">{row.evidence || row.quote || row.sourceRef}</p>}
    </>}
    {type === 'anchor-chart' && <>
      {typeof row.iconUrl === 'string' && /^data:image\/(?:png|webp|gif|jpe?g);base64,/i.test(row.iconUrl) &&
        <img src={row.iconUrl} className="my-2 h-14 w-14 rounded object-contain" alt={row.iconDecorative ? '' : row.iconAlt || ''} />}
      <ul className="mt-2 list-inside list-disc space-y-1">{row.bullets.map((s, i) => {
        const term = row.keyTerms?.[i], at = typeof term === 'string' && term ? s.indexOf(term) : -1;
        return <li key={i} dir="auto">{at < 0 ? s : <>{s.slice(0, at)}<mark>{term}</mark>{s.slice(at + term.length)}</>}</li>;
      })}</ul>
    </>}
    {type === 'math' && <>
      {typeof row.practiceTask === 'string' && row.practiceTask && <p className="mt-2" dir="auto">{row.practiceTask}</p>}
      {Array.isArray(row.practiceCues) && <ol className="mt-2 list-inside list-decimal space-y-1">
        {row.practiceCues.filter(v => typeof v === 'string').map((cue, i) => <li dir="auto" key={i}>{cue}</li>)}
      </ol>}
      <p className="mt-2 font-semibold text-teal-900">{l('key', 'Answer key')} · <bdi>{api.mathKey(row)}</bdi></p>
    </>}
    {type === 'glossary' ? <>
      <p dir="auto" className="mt-1 whitespace-pre-wrap">{api.definition(row)}</p>
      {typeof example === 'string' && example && <p className="mt-2"><b>{l('sample', 'Example')}</b> · <bdi>{example}</bdi></p>}
      {(parts.length > 0 || typeof row.phoneticSpelling === 'string' && row.phoneticSpelling) && <p className="mt-2">
        <b>{l('pronounce', 'Pronunciation')}</b> · <bdi>{[row.phoneticSpelling, parts.join('·')].filter(s => typeof s === 'string' && s).join(' / ')}</bdi></p>}
      {api.translationsOf(row).map(item => <p className="mt-2" key={item.lang}><bdi className="font-semibold">{item.lang}</bdi> · <bdi>{item.prefix + item.definition}</bdi></p>)}
    </> : <>
      {[row.question_en, row.text_en].filter(s => typeof s === 'string' && s).map((other, i) => <p key={i} className="mt-2 whitespace-pre-wrap" dir="auto">{other}</p>)}
      {type === 'quiz' && Array.isArray(row.options) && <ol className="mt-2 list-inside list-decimal space-y-1">
        {row.options.map((option, i) => <li key={i}>
          <bdi>{typeof option === 'string' ? option : ''}</bdi>
          {typeof row.options_en?.[i] === 'string' && <span> · <bdi>{row.options_en[i]}</bdi></span>}
        </li>)}
      </ol>}
      {type === 'quiz' && values.length > 0 && <p className="mt-2 font-semibold text-teal-900">
        {l('key', 'Answer key')} · <bdi>{values.join(' · ')}</bdi></p>}
    </>}
  </div>;
}

// The two reading tools own their comparison and save workflows. An
// assistant request must not replace a teacher's comparison or terms.
function ReadingAdjustmentOffer({ resource, adjustmentRef, getCurrent, reveal, t, busy, apply, expand, startAdjustmentPlan, hasPreview, ask, disabledAI }) {
  const [offer, setOffer] = React.useState(null);
  const region = React.useRef(null);
  const { l, ui } = adjustmentStrings(t);
  const valid = () => {
    const live = getCurrent?.();
    return !busy && live?.isTeacherMode && !live.revisionContext?.activeSession && !live.revisionContext?.isParentMode && !live.revisionContext?.isIndependentMode &&
      !live.revisionContext?.isStudentLinkMode && live.generatedContent === resource &&
      !!adjustmentAnchor(resource, live.history);
  };
  function open(values) {
    if (!valid()) return false;
    reveal?.();
    expand?.();
    if (values && Object.keys(values).length) setOffer({ values, version: adjustmentVersion(resource) });
    requestAnimationFrame(() => {
      region.current?.focus({ preventScroll: true });
      region.current?.scrollIntoView?.({ block: 'center' });
    });
    return true;
  }
  React.useImperativeHandle(adjustmentRef, () => valid() ? { resource, open } : null);
  if (!adjustmentAnchor(resource, getCurrent?.()?.history)) return null;
  const api = ResourceAdjustments;
  const active = offer && offer.version === adjustmentVersion(resource) ? offer : null;
  const next = active && !active.values.suggest && api.proposalSettings(resource, active.values);
  function describe(p) {
    const next = api.proposalSettings(resource,p);
    return [next.grade || (next.level === 3 ? ui('simplified.simpler_setting','Simpler')
      : next.level === 6 ? l('slight_up','Slightly more challenging') : next.level === 7 ? ui('simplified.complex_setting','More complex') : ''),
      next.shorterSentences && ui('simplified.adapt_shorter','Shorter sentences'),
      next.explainVocabulary && ui('simplified.adapt_explain_vocab','Explain unfamiliar words'),
      next.keepVocabulary && l('preserve_terms','Keep subject vocabulary'), next.keepLength && l('keep_length','Keep a similar length')];
  }
  return <div data-reading-suggestions ref={region} tabIndex={-1} className="min-w-0 text-start">
    <AdjustmentSuggestion resource={resource} request={active} l={l} ai={!disabledAI && api.canGenerate(ask)} busy={busy}
      hasPreview={hasPreview} describe={describe} onLesson={startAdjustmentPlan}
      onUse={suggestion => { if (valid()) { apply(api.proposalSettings(resource,suggestion.values)); setOffer(null); } }}/>
    {next && <div className="my-2 rounded-xl border border-indigo-200 bg-white p-3 text-sm text-slate-800" data-adjust-proposal
      onKeyDown={e => { if (e.key === 'Escape') { e.stopPropagation(); setOffer(null); region.current?.focus({ preventScroll: true }); } }}>
      <p className="font-semibold">{l('proposal','AlloBot suggested these settings. Applying them will clear the current preview.')}</p>
      <p className="my-2">{describe(active.values).filter(Boolean).join(' · ')}</p>
      <button type="button" disabled={busy} data-adjust-use className="min-h-11 rounded-xl bg-indigo-700 px-3 py-2 font-semibold text-white"
        onClick={() => { if (valid()) { apply(next); setOffer(null); } }}>{l('use_proposal','Use suggested settings')}</button>
      <button type="button" className="min-h-11 px-3 py-2 font-semibold text-indigo-800" data-adjust-keep
        onClick={() => { setOffer(null); region.current?.focus({ preventScroll: true }); }}>
        {l('keep_mine','Keep my settings')}</button>
    </div>}
  </div>;
}

ResourceContext.ReadingAdjustmentOffer = ReadingAdjustmentOffer;
ResourceContext.ResourceAdjustment = ResourceAdjustment;
ResourceContext.adjustments = ResourceAdjustments;
