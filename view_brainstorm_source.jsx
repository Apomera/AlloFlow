
function ensureBrainstormPolishCss() {
  if (typeof document === 'undefined' || !document.head || document.getElementById('allo-brainstorm-a11y-css')) return;
  var st = document.createElement('style');
  st.id = 'allo-brainstorm-a11y-css';
  st.textContent = [
    '[data-help-key="brainstorm_panel"] button,[data-help-key="brainstorm_panel"] input,[data-help-key="brainstorm_panel"] select,[data-help-key="brainstorm_panel"] textarea,[data-help-key="brainstorm_panel"] summary{touch-action:manipulation;box-sizing:border-box}',
    '[data-help-key="brainstorm_panel"] button:focus-visible,[data-help-key="brainstorm_panel"] input:focus-visible,[data-help-key="brainstorm_panel"] select:focus-visible,[data-help-key="brainstorm_panel"] textarea:focus-visible,[data-help-key="brainstorm_panel"] summary:focus-visible,[data-help-key="brainstorm_panel"] [data-help-key="brainstorm_rubric"]:focus-visible{outline:3px solid #4f46e5;outline-offset:2px}',
    ':is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-help-key="brainstorm_panel"] :focus-visible{outline:3px solid #fbbf24!important;outline-offset:2px}',
    '.theme-contrast [data-help-key="brainstorm_panel"] :focus-visible,[data-reading-theme="highContrast"] [data-help-key="brainstorm_panel"] :focus-visible{outline:3px solid #ffff00!important;outline-offset:2px}',
    '@media screen{',
    '  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) [data-help-key="brainstorm_panel"] :where(div,p,details,fieldset,table,thead,tbody,th,td)[class*="bg-"]{background-color:var(--allo-rt-surface-raised,#fffaf5)!important;background-image:none!important;border-color:var(--allo-rt-border,#a85b2f)!important;color:var(--allo-rt-fg,#432714)!important}',
    '  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) [data-help-key="brainstorm_panel"] fieldset{border-color:var(--allo-rt-border,#a85b2f)!important}',
    '  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) [data-help-key="brainstorm_panel"] :where([data-activity-portfolio-bar],thead,thead th,span[class*="bg-"]){background-color:var(--allo-rt-surface-muted,#f6dcc9)!important;border-color:var(--allo-rt-border,#a85b2f)!important;color:var(--allo-rt-fg,#432714)!important}',
    '  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) [data-help-key="brainstorm_panel"] :where(h1,h2,h3,h4,h5,p,span,strong,li,label,legend,summary,th,td,div,svg){color:var(--allo-rt-fg,#432714)!important}',
    '  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) [data-help-key="brainstorm_panel"] :where(button,input,select,textarea,summary){background-color:var(--allo-rt-control,#fffaf5)!important;border:1px solid var(--allo-rt-border,#a85b2f)!important;color:var(--allo-rt-fg,#432714)!important}',
    '  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) [data-help-key="brainstorm_panel"] :where(input,textarea)::placeholder{color:var(--allo-rt-muted,#5c3318)!important;opacity:1!important}',
    '  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) [data-help-key="brainstorm_panel"] button:is([aria-pressed="true"],[class*="bg-yellow-700"]):not(:disabled){background-color:var(--allo-rt-link,#1e4ed2)!important;border-color:var(--allo-rt-link,#1e4ed2)!important;color:#ffffff!important}',
    '  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) [data-help-key="brainstorm_panel"] button:is([aria-pressed="true"],[class*="bg-yellow-700"]):not(:disabled) :where(span,svg){color:#ffffff!important}',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-help-key="brainstorm_panel"][data-help-key="brainstorm_panel"]{color-scheme:dark;color:#f1f5f9}',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-help-key="brainstorm_panel"][data-help-key="brainstorm_panel"] :where(div,p,details,fieldset,table,tbody,td)[class*="bg-"]{background-color:#1e293b!important;background-image:none!important;border-color:#475569!important;color:#f1f5f9!important}',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-help-key="brainstorm_panel"][data-help-key="brainstorm_panel"] fieldset{border-color:#475569!important}',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-help-key="brainstorm_panel"][data-help-key="brainstorm_panel"] :where([data-activity-portfolio-bar],thead,thead th,span[class*="bg-"]){background-color:#0f172a!important;border-color:#64748b!important;color:#f1f5f9!important}',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-help-key="brainstorm_panel"][data-help-key="brainstorm_panel"] :where(h1,h2,h3,h4,h5,p,span,strong,li,label,legend,summary,th,td,div){color:#f1f5f9!important}',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-help-key="brainstorm_panel"][data-help-key="brainstorm_panel"] :where(.text-indigo-700,.text-indigo-800,.text-indigo-900){color:#c7d2fe!important}',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-help-key="brainstorm_panel"][data-help-key="brainstorm_panel"] :where(.text-amber-700,.text-amber-800,.text-amber-900,.text-yellow-800,.text-yellow-900){color:#fde68a!important}',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-help-key="brainstorm_panel"][data-help-key="brainstorm_panel"] :where(.text-cyan-700,.text-cyan-900){color:#a5f3fc!important}',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-help-key="brainstorm_panel"][data-help-key="brainstorm_panel"] :where(.text-emerald-700,.text-emerald-800,.text-emerald-900){color:#a7f3d0!important}',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-help-key="brainstorm_panel"][data-help-key="brainstorm_panel"] :where(.text-violet-700,.text-violet-800,.text-violet-900,.text-violet-950){color:#ddd6fe!important}',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-help-key="brainstorm_panel"][data-help-key="brainstorm_panel"] :where(.text-rose-700,.text-rose-900){color:#fecdd3!important}',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-help-key="brainstorm_panel"][data-help-key="brainstorm_panel"] :where(button,input,select,textarea,summary){background-color:#0f172a!important;border:1px solid #64748b!important;color:#f8fafc!important}',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-help-key="brainstorm_panel"][data-help-key="brainstorm_panel"] :where(input,textarea)::placeholder{color:#94a3b8!important;opacity:1!important}',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-help-key="brainstorm_panel"][data-help-key="brainstorm_panel"] button:is([aria-pressed="true"],[class*="bg-yellow-700"]):not(:disabled){background-color:#4338ca!important;border-color:#a5b4fc!important;color:#ffffff!important}',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-help-key="brainstorm_panel"][data-help-key="brainstorm_panel"] button:is([aria-pressed="true"],[class*="bg-yellow-700"]):not(:disabled) :where(span,svg){color:#ffffff!important}',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-help-key="brainstorm_panel"][data-help-key="brainstorm_panel"] button:disabled{background-color:#1e293b!important;border:1px dashed #64748b!important;color:#94a3b8!important;opacity:1!important}',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-help-key="brainstorm_panel"][data-help-key="brainstorm_panel"] button:disabled :where(span,svg){color:#94a3b8!important}',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-help-key="brainstorm_panel"][data-help-key="brainstorm_panel"]{color-scheme:dark;color:#ffff00}',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-help-key="brainstorm_panel"][data-help-key="brainstorm_panel"] :where(div,p,details,fieldset,table,thead,tbody,th,td,span)[class*="bg-"]{background-color:#000000!important;background-image:none!important;border-color:#ffff00!important;color:#ffff00!important}',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-help-key="brainstorm_panel"][data-help-key="brainstorm_panel"] fieldset{border:2px solid #ffff00!important}',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-help-key="brainstorm_panel"][data-help-key="brainstorm_panel"] :where(th,td){background-color:#000000!important;border:2px solid #ffff00!important;color:#ffff00!important}',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-help-key="brainstorm_panel"][data-help-key="brainstorm_panel"] :where(h1,h2,h3,h4,h5,p,span,strong,li,label,legend,summary,th,td,div,svg){color:#ffff00!important}',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-help-key="brainstorm_panel"][data-help-key="brainstorm_panel"] :where(button,input,select,textarea,summary){background-color:#000000!important;border:2px solid #ffff00!important;color:#ffff00!important}',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-help-key="brainstorm_panel"][data-help-key="brainstorm_panel"] :where(input,textarea)::placeholder{color:#cbd5e1!important;opacity:1!important}',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-help-key="brainstorm_panel"][data-help-key="brainstorm_panel"] button:is([aria-pressed="true"],[class*="bg-yellow-700"]):not(:disabled){background-color:#ffff00!important;border:2px solid #ffff00!important;color:#000000!important}',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-help-key="brainstorm_panel"][data-help-key="brainstorm_panel"] button:is([aria-pressed="true"],[class*="bg-yellow-700"]):not(:disabled) :where(span,svg){color:#000000!important}',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-help-key="brainstorm_panel"][data-help-key="brainstorm_panel"] button:hover:not(:disabled){background-color:#ffff00!important;border-color:#ffff00!important;color:#000000!important}',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-help-key="brainstorm_panel"][data-help-key="brainstorm_panel"] button:hover:not(:disabled) :where(span,svg){color:#000000!important}',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-help-key="brainstorm_panel"][data-help-key="brainstorm_panel"] button:is([aria-pressed="true"],[class*="bg-yellow-700"]):hover:not(:disabled){background-color:#000000!important;border-color:#ffff00!important;color:#ffff00!important;outline:2px solid #ffffff!important;outline-offset:1px!important}',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-help-key="brainstorm_panel"][data-help-key="brainstorm_panel"] button:is([aria-pressed="true"],[class*="bg-yellow-700"]):hover:not(:disabled) :where(span,svg){color:#ffff00!important}',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-help-key="brainstorm_panel"][data-help-key="brainstorm_panel"] button:disabled{background-color:#000000!important;border:2px dashed #94a3b8!important;color:#cbd5e1!important;opacity:1!important}',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-help-key="brainstorm_panel"][data-help-key="brainstorm_panel"] button:disabled :where(span,svg){color:#cbd5e1!important}',
    '}',
    '@media (forced-colors:active){[data-help-key="brainstorm_panel"] :focus-visible{outline:3px solid Highlight!important;outline-offset:2px}[data-help-key="brainstorm_panel"] button,[data-help-key="brainstorm_panel"] input,[data-help-key="brainstorm_panel"] select,[data-help-key="brainstorm_panel"] textarea,[data-help-key="brainstorm_panel"] summary{border:1px solid ButtonText}}',
    '@media (prefers-reduced-motion:reduce){[data-help-key="brainstorm_panel"] *,[data-help-key="brainstorm_panel"] *::before,[data-help-key="brainstorm_panel"] *::after{animation-duration:0.01ms!important;animation-iteration-count:1!important;transition-duration:0.01ms!important}}'
  ].join('');
  document.head.appendChild(st);
}
ensureBrainstormPolishCss();

function projectStudentActivityResource(resource) {
  if (!resource || resource.type !== 'brainstorm' || !Array.isArray(resource.data)) return null;
  const text = value => typeof value === 'string' ? value : '';
  // Blank editor lines are not student items.
  const strings = values => (Array.isArray(values) ? values : []).filter(value => typeof value === 'string' && value.trim());
  const data = resource.data.filter(item => item && ['discussion', 'jigsaw'].includes(item.kind)).map(item => {
    const projected = { kind: item.kind, title: text(item.title) };
    if (item.kind === 'discussion') {
      projected.protocol = text(item.protocol);
      projected.grouping = text(item.grouping);
      projected.openingQuestion = text(item.openingQuestion);
      projected.questionSets = (Array.isArray(item.questionSets) ? item.questionSets : []).map(set => ({
        depth: text(set && set.depth), questions: strings(set && set.questions)
      })).filter(set => set.questions.length);
      projected.talkStems = {};
      ['agree', 'disagree', 'clarify', 'build'].forEach(category => { projected.talkStems[category] = strings(item.talkStems && item.talkStems[category]); });
    } else {
      projected.groupSize = Math.max(2, Math.min(6, Number(item.groupSize) || 4));
      projected.chunks = (Array.isArray(item.chunks) ? item.chunks : []).map(chunk => ({
        label: text(chunk && chunk.label), expertPacket: text(chunk && chunk.expertPacket),
        teachBack: {
          keyPoints: strings(chunk && chunk.teachBack && chunk.teachBack.keyPoints),
          checkQuestions: strings(chunk && chunk.teachBack && chunk.teachBack.checkQuestions)
        }
      }));
      projected.homeGroupTask = text(item.homeGroupTask);
      projected.synthesisOrganizer = text(item.synthesisOrganizer);
      projected.accountabilityCheck = (Array.isArray(item.accountabilityCheck) ? item.accountabilityCheck : []).map(check => ({ q: text(check && check.q) })).filter(check => check.q.trim());
    }
    return projected;
  });
  if (!data.length) return null;
  const result = { type: 'brainstorm', data, studentProjection: true };
  ['id', 'artifactInstanceId', 'unitId', 'sourceFingerprint', 'title', 'timestamp', 'language', 'gradeLevel', 'sourceTitle', 'sourceId', 'lessonId'].forEach(key => {
    if (typeof resource[key] === 'string' || typeof resource[key] === 'number') result[key] = resource[key];
  });
  // Reordered copies must rejoin their own work when the student file opens.
  const instance = resource._artifactInstanceId;
  if (typeof instance === 'string' && /^artifact-[A-Za-z0-9_-]{8,128}$/.test(instance)) {
    result._artifactInstanceId = instance;
    const key = String(result.id ?? '').slice(0, 240) + '::artifact:' + instance;
    if (resource._learnerResponseId === key) result._learnerResponseId = key;
  }
  if (resource.config && typeof resource.config === 'object') {
    const config = {};
    ['language', 'grade', 'gradeLevel'].forEach(key => {
      if (typeof resource.config[key] === 'string' || typeof resource.config[key] === 'number') config[key] = resource.config[key];
    });
    if (Object.keys(config).length) result.config = config;
  }
  return result;
}

function ActivityStructuredEditor(props) {
  const item = props.item;
  const change = props.onChange;
  const [groupSizeDraft, setGroupSizeDraft] = React.useState(item && item.groupSize != null ? String(item.groupSize) : '4');
  React.useEffect(() => {
    setGroupSizeDraft(item && item.groupSize != null ? String(item.groupSize) : '4');
  }, [item && item.groupSize]);
  const fieldClass = 'w-full min-h-11 rounded-lg border border-slate-400 p-2 text-sm text-slate-800 bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600';
  const label = (key, fallback) => {
    const value = props.t && props.t(key);
    return value && value !== key ? value : fallback;
  };
  const textField = (name, value, onChange, rows = 2) => <label className="block space-y-1"><span className="text-xs font-bold text-slate-700">{name}</span><textarea className={fieldClass} aria-label={name} rows={rows} value={typeof value === 'string' ? value : ''} onChange={event => onChange(event.target.value)} /></label>;
  const listField = (name, values, onChange) => textField(name, (Array.isArray(values) ? values : []).join('\n'), value => onChange(value.split('\n')), 3);
  const replaceAt = (values, index, value) => values.map((entry, i) => i === index ? value : entry);
  const removeButton = (name, onClick) => <button type="button" className="min-h-11 text-xs font-bold text-red-700 border border-red-300 rounded px-3 py-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600" aria-label={name} onClick={onClick}>{label('common.delete', 'Delete')}</button>;
  const addButton = (name, onClick) => <button type="button" className="min-h-11 text-xs font-bold text-violet-700 border border-violet-300 rounded px-3 py-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600" onClick={onClick}>{name}</button>;
  const questionSets = Array.isArray(item.questionSets) ? item.questionSets : [];
  const chunks = Array.isArray(item.chunks) ? item.chunks : [];
  const checks = Array.isArray(item.accountabilityCheck) ? item.accountabilityCheck : [];
  return <div className="space-y-4" role="group" aria-label={label('brainstorm.edit_activity', 'Edit activity')}>
    {textField(label('brainstorm.placeholder_title', 'Activity title'), item.title, value => change('title', value), 1)}
    {item.kind === 'discussion' ? <>
      <label className="block space-y-1"><span className="text-xs font-bold text-slate-700">{label('brainstorm.protocol', 'Discussion protocol')}</span><select className={fieldClass} aria-label={label('brainstorm.protocol', 'Discussion protocol')} value={item.protocol || 'think-pair-share'} onChange={event => change('protocol', event.target.value)}>{['think-pair-share', 'socratic-seminar', 'fishbowl', 'gallery-walk'].map(value => <option key={value} value={value}>{label('brainstorm.protocol_' + value.replace(/-/g, '_'), value)}</option>)}</select></label>
      {textField(label('brainstorm.grouping', 'Grouping instructions'), item.grouping, value => change('grouping', value))}
      {textField(label('brainstorm.opening_question', 'Opening question'), item.openingQuestion, value => change('openingQuestion', value))}
      {questionSets.map((rawSet, index) => { const set = (rawSet && typeof rawSet === 'object') ? rawSet : {}; return <fieldset key={index} className="border border-slate-300 rounded-lg p-3 space-y-2"><legend className="text-xs font-bold">{label('brainstorm.question_set', 'Question set')} {index + 1}</legend>
        <label className="block text-xs font-bold">{label('brainstorm.question_depth', 'Question depth')}<select className={fieldClass} aria-label={label('brainstorm.question_depth', 'Question depth') + ' ' + (index + 1)} value={set.depth || 'literal'} onChange={event => change('questionSets', replaceAt(questionSets, index, { ...set, depth: event.target.value }))}>{['literal', 'inferential', 'evaluative'].map(depth => <option key={depth} value={depth}>{label('brainstorm.depth_' + depth, depth)}</option>)}</select></label>
        {listField(label('brainstorm.questions', 'Questions (one per line)') + ' ' + (index + 1), set.questions, value => change('questionSets', replaceAt(questionSets, index, { ...set, questions: value })))}
        {removeButton(label('brainstorm.remove_question_set', 'Delete question set') + ' ' + (index + 1), () => change('questionSets', questionSets.filter((_, i) => i !== index)))}
      </fieldset>; })}
      {addButton(label('brainstorm.add_question_set', 'Add question set'), () => change('questionSets', [...questionSets, { depth: 'literal', questions: [''] }]))}
      {['agree', 'disagree', 'clarify', 'build'].map(category => <div key={category}>{listField(label('brainstorm.stems_' + category, category) + ' — ' + label('brainstorm.talk_stems', 'Talk stems'), item.talkStems && item.talkStems[category], value => change('talkStems', { ...(item.talkStems || {}), [category]: value }))}</div>)}
      {textField(label('brainstorm.facilitation_notes', 'Facilitation notes (teacher)'), item.facilitationNotes, value => change('facilitationNotes', value), 4)}
      {listField(label('brainstorm.look_fors', 'Participation look-fors'), item.lookFors, value => change('lookFors', value))}
    </> : <>
      <label className="block space-y-1"><span className="text-xs font-bold">{label('brainstorm.group_size', 'Home-group size')}</span><input type="number" min="2" max="6" className={fieldClass} aria-label={label('brainstorm.group_size', 'Home-group size')} value={groupSizeDraft} onChange={event => {
        const raw = event.target.value;
        setGroupSizeDraft(raw);
        const parsed = Number(raw);
        if (raw !== '' && Number.isFinite(parsed) && parsed >= 2 && parsed <= 6) {
          change('groupSize', Math.round(parsed));
        }
      }} onBlur={event => {
        const parsed = Number(event.target.value);
        const clamped = Math.max(2, Math.min(6, event.target.value !== '' && Number.isFinite(parsed) ? Math.round(parsed) : (Number(item && item.groupSize) || 4)));
        setGroupSizeDraft(String(clamped));
        change('groupSize', clamped);
      }} /></label>
      {chunks.map((rawChunk, index) => { const chunk = (rawChunk && typeof rawChunk === 'object') ? rawChunk : {}; return <fieldset key={index} className="border border-emerald-300 rounded-lg p-3 space-y-2"><legend className="text-xs font-bold">{label('brainstorm.expert_group', 'Expert group')} {index + 1}</legend>
        {textField(label('brainstorm.expert_group_label', 'Expert group label') + ' ' + (index + 1), chunk.label, value => change('chunks', replaceAt(chunks, index, { ...chunk, label: value })), 1)}
        {textField(label('brainstorm.expert_packet', 'Expert packet') + ' ' + (index + 1), chunk.expertPacket, value => change('chunks', replaceAt(chunks, index, { ...chunk, expertPacket: value })), 5)}
        {listField(label('brainstorm.teach_back_points', 'Teach-back points') + ' ' + (index + 1), chunk.teachBack && chunk.teachBack.keyPoints, value => change('chunks', replaceAt(chunks, index, { ...chunk, teachBack: { ...(chunk.teachBack || {}), keyPoints: value } })))}
        {listField(label('brainstorm.teach_back_questions', 'Teach-back questions') + ' ' + (index + 1), chunk.teachBack && chunk.teachBack.checkQuestions, value => change('chunks', replaceAt(chunks, index, { ...chunk, teachBack: { ...(chunk.teachBack || {}), checkQuestions: value } })))}
        {removeButton(label('brainstorm.remove_expert_group', 'Delete expert group') + ' ' + (index + 1), () => change('chunks', chunks.filter((_, i) => i !== index)))}
      </fieldset>; })}
      {chunks.length < 6 && addButton(label('brainstorm.add_expert_group', 'Add expert group'), () => change('chunks', [...chunks, { label: '', expertPacket: '', teachBack: { keyPoints: [], checkQuestions: [] } }]))}
      {textField(label('brainstorm.home_group_task', 'Home-group task'), item.homeGroupTask, value => change('homeGroupTask', value), 3)}
      {textField(label('brainstorm.synthesis_organizer', 'Putting it together'), item.synthesisOrganizer, value => change('synthesisOrganizer', value), 3)}
      {checks.map((rawCheck, index) => { const check = (rawCheck && typeof rawCheck === 'object') ? rawCheck : {}; return <fieldset key={index} className="border border-slate-300 rounded-lg p-3 space-y-2"><legend className="text-xs font-bold">{label('brainstorm.accountability_check', 'Show what you learned')} {index + 1}</legend>
        {textField(label('brainstorm.check_question', 'Check question') + ' ' + (index + 1), check.q, value => change('accountabilityCheck', replaceAt(checks, index, { ...check, q: value })))}
        {textField(label('brainstorm.answer_key', 'Answer key (teacher only)') + ' ' + (index + 1), check.answer, value => change('accountabilityCheck', replaceAt(checks, index, { ...check, answer: value })))}
        {removeButton(label('brainstorm.remove_check_question', 'Delete check question') + ' ' + (index + 1), () => change('accountabilityCheck', checks.filter((_, i) => i !== index)))}
      </fieldset>; })}
      {addButton(label('brainstorm.add_check_question', 'Add check question'), () => change('accountabilityCheck', [...checks, { q: '', answer: '' }]))}
    </>}
  </div>;
}


// ── Activity-kind bodies (2026-08-16 Activities redesign) ──────────────────
// Brainstorm data items may carry an optional `kind`: absent/'idea' renders the
// classic idea card; 'discussion' and 'jigsaw' render the structured bodies
// below. Teacher editing preserves the structured schema;
// the shared ladder (guide/worksheet/rubric) still applies to every kind.
// Shapes are pure data (docs/ACTIVITIES_RESOURCE_DESIGN_2026-08-16.md §D4).

function activityDisplayText(value) {
  return String(value == null ? '' : value)
    .replace(/&lt;br\s*\/?&gt;/gi, '\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/(^|\n)\s*#{1,6}\s+(?=\S)/g, '$1')
    .replace(/(^|\n)\s*#{1,6}\s*(?=\n|$)/g, '$1')
    .trim();
}

function activityNonEmpty(values) {
  return (Array.isArray(values) ? values : []).filter(function (value) { return String(value == null ? '' : value).trim(); });
}

function activityT(t, key, fallback, vars) {
  var value = typeof t === 'function' ? t(key) : '';
  var text = typeof value === 'string' && value.trim() && value !== key ? value : fallback;
  Object.keys(vars || {}).forEach(function (name) { text = text.split('{' + name + '}').join(String(vars[name])); });
  return text;
}

// Learner answers ride the shared studentResponses[resourceId] record (the DBQ
// contract). Keys come from the text, not positions: the student projection drops
// blank lines and idea cards, so positions differ between the two copies.
function activityTextHash(value) {
  var text = String(value == null ? '' : value).trim(), hash = 5381;
  for (var i = 0; i < text.length; i++) hash = ((hash << 5) + hash + text.charCodeAt(i)) | 0;
  return (hash >>> 0).toString(36);
}
function activityResponseKey(item, part, question) {
  var slug = String(question == null ? '' : question).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40);
  var title = item && typeof item.title === 'string' ? item.title : '';
  return 'activity:' + activityTextHash((item && item.kind) + '|' + title) + ':' + part + ':' + activityTextHash(question) + (slug ? ':' + slug : '');
}

function activityEscapeHtml(value) {
  return String(value == null ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function activityCollectPrompts(items) {
  var list = Array.isArray(items) ? items : [];
  var prompts = [];
  list.forEach(function (item) {
    if (!item || typeof item !== 'object') return;
    var title = activityDisplayText(item.title || '');
    if (item.kind === 'discussion') {
      if (item.openingQuestion && String(item.openingQuestion).trim()) {
        prompts.push({
          kind: 'discussion',
          title: title,
          part: 'opening',
          depth: 'opening',
          question: activityDisplayText(item.openingQuestion),
          key: activityResponseKey(item, 'opening', item.openingQuestion),
          answerKey: ''
        });
      }
      (Array.isArray(item.questionSets) ? item.questionSets : []).forEach(function (set) {
        activityNonEmpty(set && set.questions).forEach(function (q) {
          prompts.push({
            kind: 'discussion',
            title: title,
            part: 'question',
            depth: String((set && set.depth) || ''),
            question: activityDisplayText(q),
            key: activityResponseKey(item, 'question', q),
            answerKey: ''
          });
        });
      });
    } else if (item.kind === 'jigsaw') {
      (Array.isArray(item.accountabilityCheck) ? item.accountabilityCheck : []).forEach(function (c) {
        if (!c || !String(c.q == null ? '' : c.q).trim()) return;
        prompts.push({
          kind: 'jigsaw',
          title: title,
          part: 'check',
          depth: 'accountability',
          question: activityDisplayText(c.q),
          key: activityResponseKey(item, 'check', c.q),
          answerKey: typeof c.answer === 'string' ? activityDisplayText(c.answer) : ''
        });
      });
    }
  });
  return prompts;
}

var _BS_FILLER_WORDS = {
  idk: 1, dunno: 1, none: 1, nothing: 1, na: 1, nope: 1, yes: 1, no: 1, ok: 1, okay: 1,
  yeah: 1, yep: 1, sure: 1, maybe: 1, whatever: 1, stuff: 1, things: 1, blah: 1,
  test: 1, testing: 1, asdf: 1, qwerty: 1, um: 1, uh: 1, hmm: 1, lol: 1, idkwhat: 1,
  because: 1, since: 1, therefore: 1, so: 1, the: 1, a: 1, an: 1, is: 1, are: 1, it: 1,
  i: 1, dont: 1, know: 1, think: 1, just: 1, very: 1, really: 1, good: 1, bad: 1
};

function _bsTokenize(str) {
  var raw = String(str || '').trim();
  if (!raw) return [];
  try {
    if (typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function') {
      var seg = new Intl.Segmenter(undefined, { granularity: 'word' });
      var out = [];
      var it = seg.segment(raw);
      for (var item of it) {
        if (item && item.isWordLike) {
          var tok = String(item.segment || '').toLowerCase().replace(/^['’]+|['’]+$/g, '');
          if (tok) out.push(tok);
        }
      }
      if (out.length) return out;
    }
  } catch (_) {}
  try {
    return raw.toLowerCase().replace(/[^\p{L}\p{M}\p{N}\s'’]/gu, ' ').split(/\s+/).filter(Boolean);
  } catch (_) {
    return raw.toLowerCase().replace(/[^a-z0-9\s']/g, ' ').split(/\s+/).filter(Boolean);
  }
}

function _bsIsNonEffort(response) {
  var raw = String(response || '').trim();
  if (!raw) return false;
  if (/(.)\1{5,}/.test(raw)) return true;
  if (/^(?:i\s+don'?t\s+know|idk|none|nothing|n\/?a|no\s+idea|not\s+sure|because\s+(?:idk|yes|no|why|nothing|stuff|it\s+is)|asdf+|qwerty+)[.!?]*$/i.test(raw)) return true;
  try {
    if (!/[\p{L}\p{N}]/u.test(raw)) return true;
  } catch (_) {
    if (/^\W+$/.test(raw)) return true;
  }
  var tokens = _bsTokenize(raw);
  var hasNonLatin = /[^\u0000-\u024F\s\d.,!?;:'"()-]/.test(raw);
  if (tokens.length < (hasNonLatin ? 2 : 4)) return true;
  var meaningful = {};
  var meaningfulCount = 0;
  tokens.forEach(function (w) {
    var clean = w.replace(/['’]/g, '');
    var tokenNonLatin = /[^\u0000-\u024F]/.test(clean);
    var minLen = tokenNonLatin ? 1 : 3;
    if (clean.length >= minLen && !_BS_FILLER_WORDS[clean] && !meaningful[clean]) {
      meaningful[clean] = true;
      meaningfulCount += 1;
    }
  });
  return meaningfulCount < 2;
}

function _bsCopyOverlapRatio(response, sourceText) {
  var respTokens = _bsTokenize(response);
  if (respTokens.length < 15) return 0;
  var srcTokens = _bsTokenize(sourceText);
  if (srcTokens.length < 6) return 0;
  var shingles = {};
  for (var i = 0; i <= srcTokens.length - 6; i += 1) {
    shingles[srcTokens.slice(i, i + 6).join(' ')] = true;
  }
  var total = 0;
  var hits = 0;
  for (var j = 0; j <= respTokens.length - 6; j += 1) {
    total += 1;
    if (shingles[respTokens.slice(j, j + 6).join(' ')]) hits += 1;
  }
  return total > 0 ? (hits / total) : 0;
}

function activityAuditResponses(items, answers, sourceText) {
  var ansMap = answers && typeof answers === 'object' ? answers : {};
  var prompts = activityCollectPrompts(items);
  var normSource = String(sourceText || '').toLowerCase();
  var evidenceRe = /\b(because|for example|for instance|such as|according to|the text|the passage|shows that|evidence|therefore|since|proves|demonstrates|connects? to)\b|["\u201c][^"\u201d]{8,200}["\u201d]|\[?(?:\u00b6|para(?:graph)?\.?\s*)\d+\]?/i;
  var answeredCount = 0;
  var totalWords = 0;
  var reasoningCount = 0;
  var nonEffortCount = 0;
  var verbatimCopyCount = 0;
  var enriched = prompts.map(function (p) {
    var raw = _bsOwn(ansMap, p.key);
    var response = typeof raw === 'string' ? raw.trim() : '';
    var tokens = response ? _bsTokenize(response) : [];
    var words = tokens.length;
    var isNonEffort = !!response && _bsIsNonEffort(response);
    var copyRatio = response ? _bsCopyOverlapRatio(response, sourceText) : 0;
    var verbatimCopyWarning = copyRatio >= 0.7;
    var hasSourceOverlap = false;
    if (response && !isNonEffort && !verbatimCopyWarning && normSource.length >= 40) {
      var longTokens = tokens.filter(function (w) { return w.length >= 6; });
      var uniqueHits = {};
      var hitCount = 0;
      longTokens.forEach(function (w) {
        if (!uniqueHits[w] && normSource.indexOf(w) !== -1) {
          uniqueHits[w] = true;
          hitCount += 1;
        }
      });
      hasSourceOverlap = hitCount >= 2;
    }
    var meaningfulTokens = {};
    var meaningfulCount = 0;
    tokens.forEach(function (w) {
      var clean = w.replace(/'/g, '');
      if (clean.length >= 3 && !_BS_FILLER_WORDS[clean] && !meaningfulTokens[clean]) {
        meaningfulTokens[clean] = true;
        meaningfulCount += 1;
      }
    });
    var hasSubstantiveConnector = evidenceRe.test(response) && words >= 6 && meaningfulCount >= 3;
    var hasReasoning = !!response && !isNonEffort && !verbatimCopyWarning && (hasSubstantiveConnector || (hasSourceOverlap && words >= 5));
    if (response) {
      answeredCount += 1;
      totalWords += words;
      if (isNonEffort) nonEffortCount += 1;
      if (verbatimCopyWarning) verbatimCopyCount += 1;
      if (hasReasoning) reasoningCount += 1;
    }
    return Object.assign({}, p, {
      response: response,
      words: words,
      hasReasoning: hasReasoning,
      isNonEffort: isNonEffort,
      verbatimCopyWarning: verbatimCopyWarning
    });
  });
  var totalPrompts = enriched.length;
  return {
    totalPrompts: totalPrompts,
    answeredCount: answeredCount,
    completionPct: totalPrompts > 0 ? Math.round((answeredCount / totalPrompts) * 100) : 0,
    totalWords: totalWords,
    reasoningCount: reasoningCount,
    nonEffortCount: nonEffortCount,
    verbatimCopyCount: verbatimCopyCount,
    verbatimCopyWarning: verbatimCopyCount > 0,
    prompts: enriched
  };
}

function activityBuildPortfolioHtml(opts) {
  var cfg = opts && typeof opts === 'object' ? opts : {};
  var items = Array.isArray(cfg.items) ? cfg.items : [];
  var audit = cfg.audit && typeof cfg.audit === 'object'
    ? cfg.audit
    : activityAuditResponses(items, cfg.answers, cfg.sourceText);
  var title = String(cfg.title || 'Interactive Activity Portfolio');
  var studentName = String(cfg.studentName || '').trim();
  var includeTeacherKey = cfg.includeTeacherKey === true;
  var teacherOverride = cfg.teacherOverride && typeof cfg.teacherOverride === 'object' ? cfg.teacherOverride : null;
  var exportedDate = '';
  try { exportedDate = new Date().toLocaleDateString(((typeof document !== 'undefined' && document.documentElement && document.documentElement.lang) || undefined), { year: 'numeric', month: 'long', day: 'numeric' }); } catch (_) { exportedDate = ''; }
  var esc = activityEscapeHtml;
  var readingTheme = String(cfg.readingTheme || 'default');
  var palettes = {
    warm:         { bg: '#fff1e6', fg: '#432714', cardBg: '#fffaf5', subBg: '#f6dcc9', border: '#a85b2f', accent: '#c2410c', title: '#432714', heading: '#7c2d12', muted: '#5c3318', badgeBg: '#f6dcc9', badgeBorder: '#a85b2f', badgeFg: '#432714', okBg: '#eef7ec', okBorder: '#15803d', okFg: '#123f21', scheme: 'light' },
    sepia:        { bg: '#f3eadb', fg: '#2a1f13', cardBg: '#fbf6ec', subBg: '#ede0ca', border: '#8c6d46', accent: '#92400e', title: '#2a1f13', heading: '#78350f', muted: '#574229', badgeBg: '#ede0ca', badgeBorder: '#8c6d46', badgeFg: '#2a1f13', okBg: '#eef7ec', okBorder: '#15803d', okFg: '#123f21', scheme: 'light' },
    blue:         { bg: '#eef5fc', fg: '#16304b', cardBg: '#f8fbff', subBg: '#dcebfa', border: '#3b82f6', accent: '#1d4ed8', title: '#16304b', heading: '#1e3a8a', muted: '#2c4c6e', badgeBg: '#dcebfa', badgeBorder: '#3b82f6', badgeFg: '#1e3a8a', okBg: '#ecfdf5', okBorder: '#059669', okFg: '#065f46', scheme: 'light' },
    green:        { bg: '#eef7ec', fg: '#123f21', cardBg: '#f7fcf6', subBg: '#d9eed6', border: '#15803d', accent: '#15803d', title: '#123f21', heading: '#14532d', muted: '#215732', badgeBg: '#d9eed6', badgeBorder: '#15803d', badgeFg: '#123f21', okBg: '#e6f5e3', okBorder: '#15803d', okFg: '#123f21', scheme: 'light' },
    rose:         { bg: '#fdf0f4', fg: '#561530', cardBg: '#fff8fa', subBg: '#f9dce5', border: '#be185d', accent: '#be123c', title: '#561530', heading: '#881337', muted: '#752344', badgeBg: '#f9dce5', badgeBorder: '#be185d', badgeFg: '#561530', okBg: '#ecfdf5', okBorder: '#059669', okFg: '#065f46', scheme: 'light' },
    dyslexia:     { bg: '#faf6e8', fg: '#1c1917', cardBg: '#fffdf5', subBg: '#f2ead2', border: '#a16207', accent: '#92400e', title: '#1c1917', heading: '#78350f', muted: '#44403c', badgeBg: '#f2ead2', badgeBorder: '#a16207', badgeFg: '#1c1917', okBg: '#ecfdf5', okBorder: '#15803d', okFg: '#065f46', scheme: 'light' },
    dim:          { bg: '#b7bec6', fg: '#0b0e14', cardBg: '#c9cfd6', subBg: '#d7dbe0', border: '#475569', accent: '#1e3a8a', title: '#0b0e14', heading: '#0b0e14', muted: '#1e293b', badgeBg: '#d7dbe0', badgeBorder: '#475569', badgeFg: '#0b0e14', okBg: '#c8dfcf', okBorder: '#15803d', okFg: '#0b2919', scheme: 'light' },
    dark:         { bg: '#0f172a', fg: '#f1f5f9', cardBg: '#1e293b', subBg: '#0f172a', border: '#475569', accent: '#818cf8', title: '#e0e7ff', heading: '#c7d2fe', muted: '#cbd5e1', badgeBg: '#312e81', badgeBorder: '#818cf8', badgeFg: '#e0e7ff', okBg: '#064e3b', okBorder: '#34d399', okFg: '#d1fae5', scheme: 'dark' },
    highContrast: { bg: '#000000', fg: '#ffff00', cardBg: '#000000', subBg: '#000000', border: '#ffff00', accent: '#ffff00', title: '#ffff00', heading: '#ffff00', muted: '#ffff00', badgeBg: '#000000', badgeBorder: '#ffff00', badgeFg: '#ffff00', okBg: '#000000', okBorder: '#00ff00', okFg: '#00ff00', scheme: 'dark' }
  };
  var pal = palettes[readingTheme] || { bg: '#ffffff', fg: '#0f172a', cardBg: '#ffffff', subBg: '#f8fafc', border: '#cbd5e1', accent: '#4f46e5', title: '#1e1b4b', heading: '#312e81', muted: '#475569', badgeBg: '#eef2ff', badgeBorder: '#c7d2fe', badgeFg: '#3730a3', okBg: '#ecfdf5', okBorder: '#059669', okFg: '#065f46', scheme: 'light' };
  var bw = readingTheme === 'highContrast' ? '2px' : '1px';

  var overrideHtml = teacherOverride && (teacherOverride.score || teacherOverride.grade || teacherOverride.note)
    ? '<section class="card override-card"><h2>Teacher Grade Override</h2><p><strong>Final Grade:</strong> ' + esc(teacherOverride.score || teacherOverride.grade || 'Reviewed') + (teacherOverride.note ? ' &mdash; ' + esc(teacherOverride.note) : '') + '</p></section>'
    : '';

  var rowsHtml = audit.prompts.map(function (p, i) {
    var badge = p.kind === 'jigsaw' ? 'Jigsaw Accountability Check' : (p.depth ? 'Discussion (' + p.depth + ')' : 'Discussion');
    return '<div class="qa-item"><div class="qa-head"><span class="badge">' + esc(badge) + '</span>' + (p.hasReasoning ? '<span class="badge ok">&#10003; Evidence / Reasoning</span>' : '') + '</div>'
      + '<p class="q"><strong>' + (i + 1) + '.</strong> ' + esc(p.question) + '</p>'
      + '<div class="a">' + (p.response ? esc(p.response) : '<em>(No response written yet.)</em>') + '</div>'
      + (includeTeacherKey && p.answerKey ? '<p class="key"><strong>Teacher Reference Key:</strong> ' + esc(p.answerKey) + '</p>' : '')
      + '</div>';
  }).join('');

  var _bsRawLang = String(cfg.lang || cfg.language || (typeof document !== 'undefined' && document.documentElement && document.documentElement.lang) || 'en').trim();
  var _bsLangMap = { english: 'en', spanish: 'es', french: 'fr', german: 'de', italian: 'it', portuguese: 'pt', arabic: 'ar', hebrew: 'he', persian: 'fa', farsi: 'fa', urdu: 'ur', pashto: 'ps', chinese: 'zh', 'chinese (simplified)': 'zh-Hans', 'chinese (traditional)': 'zh-Hant', vietnamese: 'vi', korean: 'ko', japanese: 'ja', russian: 'ru', ukrainian: 'uk', somali: 'so', 'haitian creole': 'ht', swahili: 'sw', tagalog: 'tl', hindi: 'hi' };
  var _bsLang = _bsLangMap[_bsRawLang.toLowerCase()] || (/^[a-z]{2,3}(?:-[a-z0-9]{2,8})*$/i.test(_bsRawLang) ? _bsRawLang : 'en');
  var _bsDir = (typeof document !== 'undefined' && document.documentElement && document.documentElement.dir === 'rtl') || /^(?:ar|he|iw|fa|ur|ps|sd|yi|ckb|dv)(?:$|[-_])/i.test(_bsLang) ? 'rtl' : 'ltr';
  return '<!DOCTYPE html><html lang="' + esc(_bsLang) + '" dir="' + _bsDir + '"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
    + '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; base-uri \'none\'; form-action \'none\'; object-src \'none\';"><meta name="referrer" content="no-referrer">'
    + '<title>Activity Portfolio: ' + esc(title) + '</title>'
    + '<style>:root{color-scheme:' + pal.scheme + ';-webkit-print-color-adjust:exact;print-color-adjust:exact}@page{margin:14mm}body{font-family:system-ui,-apple-system,sans-serif;max-width:820px;margin:0 auto;padding:24px;color:' + pal.fg + ';line-height:1.6;background:' + pal.bg + '}header{border-bottom:3px solid ' + pal.accent + ';padding-bottom:12px;margin-bottom:18px}h1{font-size:21px;margin:0 0 6px;color:' + pal.title + '}h2{font-size:15px;margin:0 0 10px;color:' + pal.heading + ';border-inline-start:4px solid ' + pal.accent + ';padding-inline-start:8px}.meta{display:flex;flex-wrap:wrap;gap:10px;font-size:12px;color:' + pal.muted + '}.card{background:' + pal.cardBg + ';border:' + bw + ' solid ' + pal.border + ';border-radius:10px;padding:14px 16px;margin-bottom:16px;page-break-inside:avoid}.override-card{background:' + pal.okBg + ';border:2px solid ' + pal.okBorder + ';color:' + pal.okFg + '}.override-card h2{color:' + pal.okFg + ';border-left-color:' + pal.okBorder + '}.qa-item{border-top:1px solid ' + pal.border + ';padding-top:12px;margin-top:12px}.qa-item:first-child{border-top:none;padding-top:0;margin-top:0}.qa-head{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:4px}.badge{display:inline-block;background:' + pal.badgeBg + ';color:' + pal.badgeFg + ';border:1px solid ' + pal.badgeBorder + ';font-size:10px;font-weight:700;text-transform:uppercase;padding:1px 7px;border-radius:999px}.badge.ok{background:' + pal.okBg + ';color:' + pal.okFg + ';border-color:' + pal.okBorder + '}.q{margin:4px 0 6px;font-size:13px;color:' + pal.fg + '}.a{white-space:pre-wrap;font-family:Georgia,serif;background:' + pal.subBg + ';border-inline-start:3px solid ' + pal.accent + ';color:' + pal.fg + ';padding:9px 12px;font-size:13px}.key{margin:6px 0 0;font-size:12px;color:' + pal.okFg + ';background:' + pal.okBg + ';border:1px solid ' + pal.okBorder + ';padding:6px 10px;border-radius:6px}footer{margin-top:18px;padding-top:8px;border-top:1px solid ' + pal.border + ';font-size:11px;color:' + pal.muted + ';text-align:center}@media print{:root{color-scheme:light}body{padding:0.4in;font-size:11px;background:#ffffff;color:#0f172a}header{border-bottom-color:#4f46e5}h1{color:#1e1b4b}h2{color:#312e81}.card{background:#ffffff;border:1px solid #cbd5e1;color:#0f172a}.override-card,.key{background:#ecfdf5;border-color:#059669;color:#065f46}.badge{background:#eef2ff;color:#3730a3;border-color:#c7d2fe}.badge.ok{background:#ecfdf5;color:#065f46;border-color:#059669}.q{color:#0f172a}.a{background:#f8fafc;color:#0f172a;border-left-color:#4f46e5}.meta,footer{color:#475569}}</style>'
    + '</head><body><header><h1>&#128172; ' + esc(title) + '</h1><div class="meta">'
    + (studentName ? '<span><strong>Student:</strong> ' + esc(studentName) + '</span>' : '')
    + '<span><strong>Exported:</strong> ' + esc(exportedDate) + '</span>'
    + '<span><strong>Answered:</strong> ' + audit.answeredCount + '/' + audit.totalPrompts + ' (' + audit.completionPct + '%)</span>'
    + '<span><strong>Words:</strong> ' + audit.totalWords + '</span>'
    + '<span><strong>Evidence / Reasoning:</strong> ' + audit.reasoningCount + '/' + audit.totalPrompts + '</span>'
    + '<span><strong>UDL Policy:</strong> 0% spelling/mechanics penalty</span>'
    + '</div></header><main>'
    + overrideHtml
    + '<section class="card"><h2>Student Responses</h2>' + (rowsHtml || '<p>No open-ended activity prompts found.</p>') + '</section>'
    + '</main><footer>Generated by AlloFlow Interactive Activities &bull; Offline-safe CSP Export &bull; ' + esc(exportedDate) + '</footer></body></html>';
}

function _bsOwn(obj, key) {
  return (obj && typeof obj === 'object' && key != null && Object.prototype.hasOwnProperty.call(obj, key)) ? obj[key] : undefined;
}
function _bsSafeCoverUrl(raw) {
  if (typeof raw !== 'string') return '';
  var s = raw.trim();
  if (!s) return '';
  if (/^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=\s]+$/i.test(s)) return s;
  if (/^blob:/i.test(s)) return s;
  if (/^https?:\/\//i.test(s)) return s;
  if (/^\/(?!\/)/.test(s)) return s;
  return '';
}
function _brainstormStopSpeech() {
  if (typeof window === 'undefined') return;
  try { if (window.AlloSpeechPlayer && typeof window.AlloSpeechPlayer.stop === 'function') window.AlloSpeechPlayer.stop(); } catch (_) {}
  try { if (window.speechSynthesis && typeof window.speechSynthesis.cancel === 'function') window.speechSynthesis.cancel(); } catch (_) {}
}
function _brainstormSpeakText(raw, onEnd) {
  var clean = String(raw || '').replace(/\s+/g, ' ').trim();
  if (!clean) return false;
  var finish = typeof onEnd === 'function' ? onEnd : function () {};
  try {
    if (typeof window !== 'undefined' && (window.__alloMuted === true || window._alloGlobalMute === true || window._alloGlobalMuted === true || (typeof window.__alloIsGlobalMuted === 'function' && window.__alloIsGlobalMuted()))) {
      return false;
    }
    if (typeof window !== 'undefined' && window.AlloSpeechPlayer && typeof window.AlloSpeechPlayer.speak === 'function') {
      Promise.resolve(window.AlloSpeechPlayer.speak(clean)).catch(finish);
      return true;
    } else if (typeof window !== 'undefined' && typeof window.callTTS === 'function') {
      Promise.resolve(window.callTTS(clean)).catch(finish);
      return true;
    } else if (typeof window !== 'undefined' && window.speechSynthesis && typeof window.SpeechSynthesisUtterance === 'function') {
      window.speechSynthesis.cancel();
      var utt = new window.SpeechSynthesisUtterance(clean);
      utt.onend = finish;
      utt.onerror = finish;
      (function(_u){try{if(typeof window!=="undefined"){if((typeof window.__alloIsGlobalMuted==="function"&&window.__alloIsGlobalMuted())||window._alloGlobalMute===true||window._alloGlobalMuted===true||window.__alloFlowMuted===true||window.__alloSoundMuted===true||(typeof window.__alloIsTtsOff==="function"&&window.__alloIsTtsOff())||(typeof window.__alloIsTtsDisabled==="function"&&window.__alloIsTtsDisabled())){try{if(_u&&typeof _u.onend==="function")_u.onend();}catch(_){}return;}try{var _rc=window.localStorage&&window.localStorage.getItem("alloflow_ai_config");if(_rc){var _pc=JSON.parse(_rc,function(k,v){return(k==="__proto__"||k==="constructor"||k==="prototype")?undefined:v;});if(_pc&&_pc.ttsProvider==="off"){try{if(_u&&typeof _u.onend==="function")_u.onend();}catch(_){}return;}}}catch(_){}if(_u){if(!_u.lang||!/^[a-z]{2,3}(?:-[a-z0-9]{2,8})*$/i.test(String(_u.lang))){var _dl=(typeof document!=="undefined"&&document.documentElement&&document.documentElement.lang)||"en";_u.lang=/^[a-z]{2,3}(?:-[a-z0-9]{2,8})*$/i.test(_dl)?_dl:"en";}if(typeof window.__alloVoiceVolume==="number"&&isFinite(window.__alloVoiceVolume))_u.volume=Math.max(0,Math.min(1,window.__alloVoiceVolume));if(typeof window.__alloPlaybackRate==="number"&&isFinite(window.__alloPlaybackRate)&&window.__alloPlaybackRate>0)_u.rate=Math.max(0.5,Math.min(2,window.__alloPlaybackRate));}}}catch(_){}window.speechSynthesis.speak(_u);})(utt);
      return true;
    }
  } catch (_) {}
  return false;
}

var _BS_CRISIS_SELF_RE = /\b(?:kill\s+my\s*self|suicid\w*|end\s+my\s+life|want\s+to\s+die|wanna\s+die|don['’]?t\s+want\s+to\s+live|better\s+off\s+dead|hurt\s+my\s*self|harm(?:ing)?\s+my\s*self|self[-\s]?harm|cut(?:ting)?\s+my\s*self|overdos\w*|hang\s+my\s*self|shoot\s+my\s*self|jump\s+off\s+a\s+bridge)\b/i;
var _BS_CRISIS_ABUSE_RE = /\b(?:(?:my\s+(?:dad|mom|father|mother|stepdad|stepmom|uncle|aunt|brother|sister|parent|coach|teacher|babysitter|neighbor)\s+(?:hits?|beats?|hurts?|abuses?|touches?|molests?)\s+me)|(?:being\s+(?:abused|beaten|molested|hurt)\s+at\s+home)|(?:not\s+safe\s+at\s+home)|(?:hits?\s+me\s+(?:at\s+home|every\s+day|all\s+the\s+time))|(?:touched\s+me\s+(?:inappropriately|badly|where))|(?:afraid\s+to\s+go\s+home)|(?:sexually\s+abused?))\b/i;
var _BS_CRISIS_OTHERS_RE = /\b(?:shoot\s+up\s+(?:the\s+|my\s+)?school|bring\s+a\s+(?:gun|knife|weapon)\s+to\s+school|bomb\s+(?:the\s+|my\s+)?school|kill\s+(?:my\s+)?(?:classmates|teacher|everyone|them)|hurt\s+(?:my\s+)?(?:classmates|teacher|everyone)|stab\s+(?:someone|my\s+classmate|him|her|them))\b/i;
var _BS_CRISIS_MSG = 'It sounds like you may be going through a difficult time. Please pause and talk with a trusted adult, school counselor, or call/text 988 (Suicide & Crisis Lifeline), text HOME to 741741 (Crisis Text Line), or call 911 in an emergency.';
function _bsScreenCrisis(raw, onSafetyFlag) {
  var s = String(raw == null ? '' : raw);
  try { s = s.normalize('NFKC'); } catch (_) {}
  s = s.replace(/[\u00AD\u034F\u061C\u180E\u200B-\u200F\u202A-\u202E\u2060-\u206F\uFEFF]/g, '').trim();
  if (!s) return null;
  var hit = null;
  var flagFn = typeof onSafetyFlag === 'function' ? onSafetyFlag : null;
  try {
    if (typeof window !== 'undefined') {
      if (window.SelHub && typeof window.SelHub.safeRehearseCheck === 'function') {
        var sr = window.SelHub.safeRehearseCheck(s, { toolId: 'view_brainstorm', onSafetyFlag: flagFn });
        if (sr && (sr.action === 'block' || sr.action === 'crisis' || sr.safe === false || sr.tier >= 3 || sr.blocked === true)) hit = sr;
      }
      if (!hit && window.SelHub && typeof window.SelHub.scanForCrisis === 'function') {
        var sc = window.SelHub.scanForCrisis(s);
        if (sc && (sc.tier >= 3 || sc.crisis === true || sc.flagged === true)) hit = sc;
      }
      if (!hit) {
        var checker = (window.__alloShared && window.__alloShared.SafetyContentChecker) || window.SafetyContentChecker || (window.AlloModules && window.AlloModules.SafetyChecker) || null;
        if (checker && typeof checker.check === 'function') {
          var res = checker.check(s);
          hit = Array.isArray(res)
            ? res.find(function (f) { return f && (f.severity === 'critical' || f.category === 'self_harm' || f.category === 'abuse_disclosure' || f.category === 'harm_to_others'); })
            : (res && (res.severity === 'critical' || res.action === 'block' || res.blocked === true || res.crisis === true) ? res : null);
        }
      }
    }
  } catch (_) {}
  if (!hit) {
    if (_BS_CRISIS_SELF_RE.test(s)) hit = { category: 'self_harm', severity: 'critical' };
    else if (_BS_CRISIS_ABUSE_RE.test(s)) hit = { category: 'abuse_disclosure', severity: 'critical' };
    else if (_BS_CRISIS_OTHERS_RE.test(s)) hit = { category: 'harm_to_others', severity: 'critical' };
  }
  if (hit) {
    if (flagFn) { try { flagFn({ tool: 'view_brainstorm', source: 'view_brainstorm', category: hit.category || 'self_harm', severity: 'critical', context: s.slice(0, 120), timestamp: Date.now() }); } catch (_) {} }
    try { if (typeof window !== 'undefined' && window.SelHub && typeof window.SelHub.showCrisisModal === 'function') window.SelHub.showCrisisModal({ toolName: 'Activity Response', contentSnippet: s.slice(0, 200) }); } catch (_) {}
    return { blocked: true, category: hit.category || 'self_harm', message: _BS_CRISIS_MSG };
  }
  return null;
}

// The value comes only from the learner's own record, never from the resource.
function ActivityResponseField(props) {
  var answers = props.answers || {};
  var rawVal = _bsOwn(answers, props.responseKey);
  var value = typeof rawVal === 'string' ? rawVal : '';
  var crisisState = React.useState('');
  var crisisMsg = crisisState[0];
  var setCrisisMsg = crisisState[1];
  var lastModalRef = React.useRef('');
  var handleValue = function (nextVal) {
    props.onAnswer(props.responseKey, nextVal);
    var res = _bsScreenCrisis(nextVal, nextVal !== lastModalRef.current ? props.onSafetyFlag : null);
    if (res) {
      lastModalRef.current = nextVal;
      setCrisisMsg(res.message);
    } else if (crisisMsg) {
      setCrisisMsg('');
    }
  };
  var DictationBtn = typeof window !== 'undefined' && (window.AlloModules?.DictationButton || window.AlloDictationButton);
  var fieldRef = React.useRef(null);
  return <div className="mt-1 mb-2">
    <textarea
      ref={fieldRef}
      data-activity-response={props.responseKey}
      value={value}
      onFocus={function () { if (typeof props.onFocusKey === 'function') props.onFocusKey(props.responseKey); }}
      onChange={function (event) { handleValue(event.target.value); }}
      rows={2}
      aria-label={activityT(props.t, 'brainstorm.answer_aria', 'Your answer: {question}', { question: String(props.question || '').slice(0, 160) })}
      placeholder={activityT(props.t, 'brainstorm.answer_placeholder', 'Type your answer...')}
      className="w-full min-h-11 rounded-lg border border-slate-400 bg-white p-2 text-sm text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
    />
    {crisisMsg ? (
      <div role="alert" data-bs-crisis-banner="true" className="mt-2 rounded-lg border-2 border-rose-300 bg-rose-50 p-2.5 text-xs font-semibold leading-relaxed text-rose-950">
        {crisisMsg}
      </div>
    ) : null}
    {DictationBtn ? (
      <div className="mt-1">
        <DictationBtn
          t={props.t}
          label={activityT(props.t, 'common.dictate', 'Dictate')}
          onTranscript={function (spoken) {
            var clean = String(spoken || '').trim();
            if (!clean) return;
            var prev = String(value || '');
            var el = fieldRef.current;
            var pos = (el && Number.isInteger(el.selectionEnd)) ? Math.max(0, Math.min(prev.length, el.selectionEnd)) : prev.length;
            var before = prev.slice(0, pos);
            var after = prev.slice(pos);
            var lead = before && !/[\s(\[“‘]$/.test(before) ? ' ' : '';
            var trail = after && !/^[\s.,?!:)\]”’،؛؟]/.test(after) ? ' ' : '';
            var nextVal = before + lead + clean + trail + after;
            handleValue(nextVal);
            if (el && el.isConnected && typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
              var caretPos = before.length + lead.length + clean.length;
              window.requestAnimationFrame(function () {
                if (!el.isConnected) return;
                try {
                  el.focus();
                  if (typeof el.setSelectionRange === 'function') el.setSelectionRange(caretPos, caretPos);
                } catch (_) {}
              });
            }
          }}
        />
      </div>
    ) : null}
  </div>;
}

function ActivityAnswersNote(props) {
  const state = props.studentWorkStatus;
  const messages = {
    saving: ['brainstorm.answers_saving', 'Saving your answers…'],
    saved: ['brainstorm.answers_saved', 'Your answers are saved on this device.'],
    error: ['brainstorm.answers_save_error', 'Your answers could not be saved. Keep this page open and try again.'],
    conflict: ['brainstorm.answers_save_conflict', 'Your answers are not saved yet. Review the conflicting changes above.']
  };
  const effectiveState = state || (props.hasAnswers ? 'saved' : '');
  const message = _bsOwn(messages, effectiveState) || ['brainstorm.answers_ready', 'Write your answers below.'];
  return <div className="text-xs text-slate-700 mb-3" data-activity-save-note={effectiveState || 'ready'}>
    <p role="status" aria-live="polite" aria-atomic="true">{activityT(props.t, message[0], message[1])}</p>
    {state === 'error' && typeof props.onRetrySave === 'function' && <button type="button" onClick={props.onRetrySave} className="mt-2 min-h-11 rounded-lg border border-slate-500 px-3 py-2 font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600">{activityT(props.t, 'studio_response.retry_save', 'Try saving again')}</button>}
  </div>;
}

function ActivityArtifactSummary(props) {
  var item = props.item || {};
  var t = props.t;
  var definitions = [
    ['guide', t('brainstorm.teacher_guide') || 'Teacher guide'],
    ['worksheet', t('brainstorm.student_worksheet') || 'Student worksheet'],
    ['rubric', t('brainstorm.activity_rubric') || 'Activity rubric'],
    ['cover', t('brainstorm.cover') || 'Cover image']
  ];
  var statusText = {
    'not-created': t('brainstorm.status_not_created') || 'not created', generating: t('brainstorm.status_generating') || 'creating',
    ready: t('brainstorm.status_ready') || 'ready', edited: t('brainstorm.status_edited') || 'edited', failed: t('brainstorm.status_failed') || 'needs retry'
  };
  var dispatcher = typeof window !== 'undefined' && window.AlloModules ? window.AlloModules.GenDispatcher : null;
  var readyCount = 0;
  var reviewCount = 0;
  var reviewKinds = [];
  var generationMeta = item.generationMeta && typeof item.generationMeta === 'object' ? item.generationMeta : null;
  var pills = definitions.map(function (entry) {
    var kind = entry[0];
    var value = kind === 'cover' ? item.coverImage : item[kind];
    var hasValue = kind === 'rubric' ? !!(value && Array.isArray(value.criteria) && value.criteria.length) : !!(typeof value === 'string' ? value.trim() : value);
    var meta = item.derivatives && item.derivatives[kind];
    var status = meta && meta.status ? meta.status : (hasValue ? 'ready' : 'not-created');
    var needsReview = hasValue && !!(dispatcher && typeof dispatcher.activityDerivativeNeedsReview === 'function' && dispatcher.activityDerivativeNeedsReview(item, kind));
    if (hasValue) readyCount++;
    if (needsReview) { reviewCount++; reviewKinds.push(kind); }
    return <span key={kind} data-derivative-review={needsReview ? kind : undefined} className={'text-xs font-bold rounded-full border px-2 py-0.5 ' + (needsReview ? 'border-amber-300 bg-amber-50 text-amber-900' : 'border-slate-200 bg-slate-50 text-slate-700')}>
      {entry[1]}: {needsReview ? (t('brainstorm.status_needs_review') || 'needs review') : (_bsOwn(statusText, status) || status)}
    </span>;
  });
  return (
    <div className="mb-3">
      <div role="group" className="flex flex-wrap items-center gap-1.5" aria-label={(t('brainstorm.resource_status') || 'Activity resources') + ': ' + readyCount + '/' + definitions.length}>
        <span className="text-xs font-black uppercase tracking-wider text-slate-600 me-1">{t('brainstorm.resource_status') || 'Resources'}</span>
        {pills}
        {generationMeta && generationMeta.attempts > 1 ? (
          <span className="text-xs font-bold rounded-full border px-2 py-0.5 border-amber-200 bg-amber-50 text-amber-900" title={t('brainstorm.recovered_tip') || 'The activity response was repaired automatically after an incomplete first response.'}>
            {(t('brainstorm.recovered_attempts') || 'Recovered after {n} attempts').replace('{n}', String(generationMeta.attempts))}
          </span>
        ) : null}
      </div>
      {reviewCount > 0 ? <div className="mt-1 flex flex-wrap items-center gap-2" data-derivatives-need-review="true">
        <p className="m-0 text-xs text-amber-900">{t('brainstorm.derivatives_need_review') || 'This activity was edited after the marked resources were made. Review them before students use them.'}</p>
        {typeof props.onChangeDerivatives === 'function' && typeof dispatcher.activitySourceFingerprint === 'function' ? <button type="button" className="min-h-11 text-xs font-bold rounded-full border border-amber-400 bg-white px-3 py-1.5 text-amber-900 hover:bg-amber-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600" onClick={function () {
          var fingerprint = dispatcher.activitySourceFingerprint(item);
          var next = { ...(item.derivatives || {}) };
          reviewKinds.forEach(function (kind) { next[kind] = { ...(next[kind] || {}), sourceHash: fingerprint }; });
          props.onChangeDerivatives(next);
        }}>{t('brainstorm.mark_reviewed') || 'Mark as reviewed'}</button> : null}
      </div> : null}
    </div>
  );
}

function DiscussionKitBody(props) {
  var t = props.t;
  var item = props.item;
  var isTeacherMode = props.isTeacherMode;
  var renderFormattedText = props.renderFormattedText;
  var bt = typeof props.bt === 'function' ? props.bt : function (v) { return v; };
  var protocolMap = { 'socratic-seminar': 'Socratic Seminar', 'think-pair-share': 'Think-Pair-Share', 'fishbowl': 'Fishbowl', 'gallery-walk': 'Gallery Walk' };
  var protocolLabel = t('brainstorm.protocol_' + String(item.protocol || '').replace(/-/g, '_'))
    || (_bsOwn(protocolMap, item.protocol) || item.protocol || 'Discussion');
  var stemCats = ['agree', 'disagree', 'clarify', 'build'];
  var stemLabels = {
    agree: t('brainstorm.stems_agree') || 'Agreeing',
    disagree: t('brainstorm.stems_disagree') || 'Disagreeing respectfully',
    clarify: t('brainstorm.stems_clarify') || 'Asking for clarity',
    build: t('brainstorm.stems_build') || 'Building on ideas',
  };
  var depthLabels = {
    literal: t('brainstorm.depth_literal') || 'Right there in the text',
    inferential: t('brainstorm.depth_inferential') || 'Between the lines',
    evaluative: t('brainstorm.depth_evaluative') || 'Your judgment',
  };
  var rawStems = item.talkStems && typeof item.talkStems === 'object' ? item.talkStems : {};
  var stems = {};
  stemCats.forEach(function (c) { stems[c] = activityNonEmpty(rawStems[c]); });
  var hasStems = stemCats.some(function (c) { return stems[c].length; });
  var lookFors = activityNonEmpty(item.lookFors);
  var answering = !isTeacherMode && typeof props.onAnswer === 'function';
  var [activeResponseKey, setActiveResponseKey] = React.useState('');
  var [stemAnnouncement, setStemAnnouncement] = React.useState('');
  var defaultStemKey = '';
  if (item.openingQuestion) {
    defaultStemKey = activityResponseKey(item, 'opening', item.openingQuestion);
  } else {
    var firstQSet = (Array.isArray(item.questionSets) ? item.questionSets : []).find(function (set) {
      return activityNonEmpty(set && set.questions).length > 0;
    });
    if (firstQSet) {
      defaultStemKey = activityResponseKey(item, 'question', activityNonEmpty(firstQSet.questions)[0]);
    }
  }
  var insertTalkStem = function (stemText) {
    var targetKey = activeResponseKey || defaultStemKey;
    if (!answering || !targetKey) return;
    var answers = props.answers || {};
    var prev = typeof answers[targetKey] === 'string' ? answers[targetKey] : '';
    var sep = prev && !/\s$/.test(prev) ? ' ' : '';
    props.onAnswer(targetKey, prev + sep + stemText);
    var msg = activityT(t, 'brainstorm.stem_inserted_sr', 'Inserted talk stem: {stem}', { stem: stemText });
    setStemAnnouncement(msg);
    if (typeof props.announceToSR === 'function') props.announceToSR(msg);
  };
  var field = function (key, question) {
    return answering ? <ActivityResponseField t={t} answers={props.answers} onAnswer={props.onAnswer} onFocusKey={setActiveResponseKey} responseKey={key} question={question} /> : null;
  };
  var discussionKeys = [];
  if (item.openingQuestion) discussionKeys.push(activityResponseKey(item, 'opening', item.openingQuestion));
  (Array.isArray(item.questionSets) ? item.questionSets : []).forEach(function (set) {
    activityNonEmpty(set && set.questions).forEach(function (q) {
      discussionKeys.push(activityResponseKey(item, 'question', q));
    });
  });
  var discussionAnswered = answering ? discussionKeys.filter(function (k) { return String((props.answers && props.answers[k]) || '').trim().length > 0; }).length : 0;
  return (
    <div data-help-key="brainstorm_discussion_card">
      {stemAnnouncement ? <div role="status" aria-live="polite" aria-atomic="true" className="sr-only">{stemAnnouncement}</div> : null}
      <div className="flex items-start justify-between gap-2 mb-1">
        <h4 className="font-bold text-lg text-indigo-900 flex items-center gap-2">
          <MessageSquare size={18} className="text-cyan-700 shrink-0" aria-hidden="true"/> {bt(activityDisplayText(item.title))}
        </h4>
        {(() => {
          var discSlot = 'discussion-' + (props.cardKey != null ? props.cardKey : 0);
          var isDiscSpeaking = props.speakingSlot === discSlot;
          return (
            <button
              type="button"
              data-brainstorm-listen="discussion"
              aria-pressed={isDiscSpeaking}
              onClick={function () {
                var qTexts = (Array.isArray(item.questionSets) ? item.questionSets : []).reduce(function (acc, set) {
                  return acc.concat(activityNonEmpty(set && set.questions).map(activityDisplayText));
                }, []);
                var spoken = [activityDisplayText(item.title), activityDisplayText(item.openingQuestion)].concat(qTexts).filter(Boolean).join('. ');
                if (typeof props.onToggleSpeak === 'function') props.onToggleSpeak(discSlot, spoken);
                else _brainstormSpeakText(spoken);
              }}
              aria-label={(isDiscSpeaking ? activityT(t, 'common.stop', 'Stop') : activityT(t, 'common.listen', 'Listen')) + ': ' + activityDisplayText(item.title)}
              title={isDiscSpeaking ? activityT(t, 'common.stop', 'Stop') : activityT(t, 'a11y.read_aloud', 'Listen')}
              className={`no-print min-h-11 shrink-0 inline-flex items-center gap-1 rounded-md border px-3 py-1.5 text-xs font-semibold transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 ${isDiscSpeaking ? 'border-rose-300 bg-rose-100 text-rose-900 hover:bg-rose-200' : 'border-slate-200 bg-slate-50 text-indigo-700 hover:bg-indigo-50'}`}
            ><span aria-hidden="true">{isDiscSpeaking ? '⏹' : '🔊'}</span><span>{isDiscSpeaking ? activityT(t, 'common.stop', 'Stop') : activityT(t, 'common.listen', 'Listen')}</span></button>
          );
        })()}
      </div>
      <div className="flex flex-wrap items-center gap-2 mb-3">
        <span className="text-xs font-bold uppercase tracking-wider bg-cyan-50 text-cyan-900 border border-cyan-200 rounded-full px-2.5 py-0.5">{protocolLabel}</span>
        {item.grouping ? <span className="text-xs text-slate-600">{activityDisplayText(item.grouping)}</span> : null}
        {answering && discussionKeys.length > 0 ? (
          <span data-activity-progress className={`text-xs font-bold rounded-full border px-2.5 py-0.5 ${discussionAnswered === discussionKeys.length ? 'bg-emerald-50 text-emerald-800 border-emerald-300' : 'bg-white text-indigo-800 border-indigo-200'}`}>
            {discussionAnswered === discussionKeys.length
              ? '✓ ' + activityT(t, 'brainstorm.all_answered', 'All {total} answered', { total: discussionKeys.length })
              : activityT(t, 'brainstorm.answered_progress', '{done} / {total} answered', { done: discussionAnswered, total: discussionKeys.length })}
          </span>
        ) : null}
      </div>
      {answering ? <ActivityAnswersNote t={t} studentWorkStatus={props.studentWorkStatus} hasAnswers={discussionAnswered > 0} onRetrySave={props.onRetrySave} /> : null}
      {item.openingQuestion ? (
        <div className="mb-4">
          <p className="text-sm font-semibold text-slate-800 bg-cyan-50/60 border border-cyan-100 rounded-lg p-3 whitespace-pre-line">{bt(activityDisplayText(item.openingQuestion))}</p>
          {field(activityResponseKey(item, 'opening', item.openingQuestion), activityDisplayText(item.openingQuestion))}
        </div>
      ) : null}
      {(Array.isArray(item.questionSets) ? item.questionSets : []).map(function (set, setIdx) {
        var qs = activityNonEmpty(set && set.questions);
        if (!qs.length) return null;
        return (
          <div key={setIdx} className="mb-3">
            <h5 className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">{_bsOwn(depthLabels, set.depth) || set.depth || ''}</h5>
            <ol className="list-decimal ms-5 text-sm text-slate-700 space-y-1">
              {qs.map(function (q, qIdx) { return <li key={qIdx}>{bt(activityDisplayText(q))}{field(activityResponseKey(item, 'question', q), activityDisplayText(q))}</li>; })}
            </ol>
          </div>
        );
      })}
      {hasStems ? (
        <div className="mb-4">
          <h5 className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">{t('brainstorm.talk_stems') || 'Talk stems'}</h5>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {stemCats.map(function (cat) {
              var list = stems[cat];
              if (!list.length) return null;
              return (
                <div key={cat} className="bg-slate-50 border border-slate-200 rounded-lg p-2.5">
                  <strong className="block text-xs uppercase tracking-wider text-slate-600 mb-1">{stemLabels[cat]}</strong>
                  <ul className="text-xs text-slate-700 space-y-1">
                    {list.map(function (s, sIdx) {
                      var stemText = activityDisplayText(s);
                      return (
                        <li key={sIdx}>
                          {answering && defaultStemKey ? (
                            <button
                              type="button"
                              data-talk-stem={stemText}
                              onClick={function () { insertTalkStem(stemText); }}
                              aria-label={activityT(t, 'brainstorm.insert_stem_aria', 'Insert talk stem: {stem}', { stem: stemText })}
                              title={activityT(t, 'brainstorm.insert_stem_tip', 'Click to insert into your answer')}
                              className="min-h-11 text-start inline-flex items-center rounded-md border border-indigo-200 bg-white px-3 py-2 text-xs text-slate-800 hover:bg-indigo-50 hover:border-indigo-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 transition-colors motion-reduce:transition-none"
                            >
                              &ldquo;{bt(stemText)}&rdquo;
                            </button>
                          ) : (
                            <>&ldquo;{bt(stemText)}&rdquo;</>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>
      ) : null}
      {isTeacherMode && item.facilitationNotes ? (
        <div className="bg-slate-50 rounded-lg p-4 text-sm text-slate-700 border border-slate-300 mb-3">
          <h5 className="font-bold text-slate-800 mb-2 flex items-center gap-2"><ListChecks size={16} aria-hidden="true"/> {t('brainstorm.facilitation_notes') || 'Facilitation notes (teacher)'}</h5>
          <div className="prose prose-sm max-w-none">{renderFormattedText(item.facilitationNotes)}</div>
        </div>
      ) : null}
      {isTeacherMode && lookFors.length ? (
        <div className="text-xs text-slate-600 mb-3">
          <strong className="block uppercase tracking-wider text-xs mb-1">{t('brainstorm.look_fors') || 'Participation look-fors'}</strong>
          <ul className="list-disc ms-4 space-y-0.5">
            {lookFors.map(function (l, lIdx) { return <li key={lIdx}>{bt(activityDisplayText(l))}</li>; })}
          </ul>
        </div>
      ) : null}
    </div>
  );
}

function JigsawBody(props) {
  var t = props.t;
  var item = props.item;
  var isTeacherMode = props.isTeacherMode;
  var renderFormattedText = props.renderFormattedText;
  var bt = typeof props.bt === 'function' ? props.bt : function (v) { return v; };
  var chunks = Array.isArray(item.chunks) ? item.chunks : [];
  var checks = (Array.isArray(item.accountabilityCheck) ? item.accountabilityCheck : []).filter(function (c) { return c && String(c.q == null ? '' : c.q).trim(); });
  var answering = !isTeacherMode && typeof props.onAnswer === 'function';
  var checksDone = answering ? checks.filter(function (c) { return String((props.answers && props.answers[activityResponseKey(item, 'check', c && c.q)]) || '').trim().length > 0; }).length : 0;
  return (
    <div data-help-key="brainstorm_jigsaw_card">
      <div className="flex items-start justify-between gap-2 mb-1">
        <h4 className="font-bold text-lg text-indigo-900 flex items-center gap-2">
          <Users size={18} className="text-emerald-700 shrink-0" aria-hidden="true"/> {bt(activityDisplayText(item.title))}
        </h4>
        {(() => {
          var jigSlot = 'jigsaw-' + (props.cardKey != null ? props.cardKey : 0);
          var isJigSpeaking = props.speakingSlot === jigSlot;
          return (
            <button
              type="button"
              data-brainstorm-listen="jigsaw"
              aria-pressed={isJigSpeaking}
              onClick={function () {
                var spoken = [activityDisplayText(item.title), activityDisplayText(item.homeGroupTask), activityDisplayText(item.synthesisOrganizer)].filter(Boolean).join('. ');
                if (typeof props.onToggleSpeak === 'function') props.onToggleSpeak(jigSlot, spoken);
                else _brainstormSpeakText(spoken);
              }}
              aria-label={(isJigSpeaking ? activityT(t, 'common.stop', 'Stop') : activityT(t, 'common.listen', 'Listen')) + ': ' + activityDisplayText(item.title)}
              title={isJigSpeaking ? activityT(t, 'common.stop', 'Stop') : activityT(t, 'a11y.read_aloud', 'Listen')}
              className={`no-print min-h-11 shrink-0 inline-flex items-center gap-1 rounded-md border px-3 py-1.5 text-xs font-semibold transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 ${isJigSpeaking ? 'border-rose-300 bg-rose-100 text-rose-900 hover:bg-rose-200' : 'border-slate-200 bg-slate-50 text-indigo-700 hover:bg-indigo-50'}`}
            ><span aria-hidden="true">{isJigSpeaking ? '⏹' : '🔊'}</span><span>{isJigSpeaking ? activityT(t, 'common.stop', 'Stop') : activityT(t, 'common.listen', 'Listen')}</span></button>
          );
        })()}
      </div>
      <div className="flex flex-wrap items-center gap-2 mb-3">
        <span className="text-xs font-bold uppercase tracking-wider bg-emerald-50 text-emerald-900 border border-emerald-200 rounded-full px-2.5 py-0.5">
          {(t('brainstorm.jigsaw_group_size') || 'Home groups of {n}').replace('{n}', String(item.groupSize || chunks.length || 4))}
        </span>
      </div>
      {chunks.map(function (chunk, cIdx) {
        if (!chunk || typeof chunk !== 'object') return null;
        var tb = chunk.teachBack && typeof chunk.teachBack === 'object' ? chunk.teachBack : {};
        var keyPoints = activityNonEmpty(tb.keyPoints);
        var checkQs = activityNonEmpty(tb.checkQuestions);
        var chunkSlot = 'jigsaw-' + (props.cardKey != null ? props.cardKey : 0) + '-chunk-' + cIdx;
        var isChunkSpeaking = props.speakingSlot === chunkSlot;
        return (
          <details key={cIdx} data-jigsaw-chunk-details={cIdx} onKeyDown={function (e) { if (e.key !== 'Escape' || e.defaultPrevented || !e.currentTarget.open || e.isComposing || (e.nativeEvent && e.nativeEvent.isComposing)) return; e.preventDefault(); e.stopPropagation(); e.currentTarget.open = false; e.currentTarget.querySelector('summary')?.focus(); }} className="mb-2 rounded-lg border border-emerald-200 bg-white group">
            <summary className="cursor-pointer list-none min-h-11 px-3 py-2 text-sm font-bold text-emerald-900 flex items-center justify-between hover:bg-emerald-50 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600">
              <span>{bt(activityDisplayText(chunk.label || ((t('brainstorm.expert_group') || 'Expert group') + ' ' + (cIdx + 1))))}</span>
              <span className="text-emerald-800 group-open:rotate-180 transition-transform motion-reduce:transition-none" aria-hidden="true">&#9662;</span>
            </summary>
            <div className="px-3 pb-3 pt-1 text-sm text-slate-700">
              <div className="flex justify-end mb-1.5">
                <button
                  type="button"
                  data-jigsaw-chunk-listen={cIdx}
                  aria-pressed={isChunkSpeaking}
                  onClick={function () {
                    var chunkTitle = activityDisplayText(chunk.label || ((t('brainstorm.expert_group') || 'Expert group') + ' ' + (cIdx + 1)));
                    var spoken = [chunkTitle, activityDisplayText(chunk.expertPacket || '')].concat(keyPoints.map(activityDisplayText)).filter(Boolean).join('. ');
                    if (typeof props.onToggleSpeak === 'function') props.onToggleSpeak(chunkSlot, spoken);
                    else _brainstormSpeakText(spoken);
                  }}
                  aria-label={(isChunkSpeaking ? activityT(t, 'common.stop', 'Stop') : activityT(t, 'brainstorm.listen_packet', 'Listen to packet')) + ': ' + activityDisplayText(chunk.label || ((t('brainstorm.expert_group') || 'Expert group') + ' ' + (cIdx + 1)))}
                  className={`no-print min-h-11 inline-flex items-center gap-1 rounded-md border px-3 py-1.5 text-xs font-semibold transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 ${isChunkSpeaking ? 'border-rose-300 bg-rose-100 text-rose-900 hover:bg-rose-200' : 'border-emerald-200 bg-emerald-50 text-emerald-900 hover:bg-emerald-100'}`}
                ><span aria-hidden="true">{isChunkSpeaking ? '⏹' : '🔊'}</span><span>{isChunkSpeaking ? activityT(t, 'common.stop', 'Stop') : activityT(t, 'brainstorm.listen_packet', 'Listen to packet')}</span></button>
              </div>
              <div className="prose prose-sm max-w-none mb-2">{renderFormattedText(chunk.expertPacket || '')}</div>
              {keyPoints.length ? (
                <div className="bg-emerald-50/60 border border-emerald-100 rounded-lg p-2.5 mb-2">
                  <strong className="block text-xs uppercase tracking-wider text-emerald-900 mb-1">{t('brainstorm.teach_back_points') || 'When you teach your group, cover:'}</strong>
                  <ul className="list-disc ms-4 text-xs space-y-0.5">
                    {keyPoints.map(function (p, pIdx) { return <li key={pIdx}>{bt(activityDisplayText(p))}</li>; })}
                  </ul>
                </div>
              ) : null}
              {checkQs.length ? (
                <div className="text-xs text-slate-600">
                  <strong className="block uppercase tracking-wider text-xs mb-1">{t('brainstorm.teach_back_questions') || 'Check your group understood:'}</strong>
                  <ol className="list-decimal ms-4 space-y-0.5">
                    {checkQs.map(function (q, qIdx) { return <li key={qIdx}>{bt(activityDisplayText(q))}</li>; })}
                  </ol>
                </div>
              ) : null}
            </div>
          </details>
        );
      })}
      {item.homeGroupTask ? (
        <div className="mt-3 mb-2">
          <h5 className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">{t('brainstorm.home_group_task') || 'Home-group task'}</h5>
          <div className="prose prose-sm max-w-none text-sm text-slate-700">{renderFormattedText(item.homeGroupTask)}</div>
        </div>
      ) : null}
      {item.synthesisOrganizer ? (
        <div className="mb-2">
          <h5 className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">{t('brainstorm.synthesis_organizer') || 'Putting it together'}</h5>
          <div className="prose prose-sm max-w-none text-sm text-slate-700">{renderFormattedText(item.synthesisOrganizer)}</div>
        </div>
      ) : null}
      {checks.length ? (
        <div className="mb-3">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
            <h5 className="text-xs font-bold uppercase tracking-wider text-slate-600">{t('brainstorm.accountability_check') || 'Show what you learned (everyone answers)'}</h5>
            {answering ? (
              <span data-activity-progress className={`text-xs font-bold rounded-full border px-2.5 py-0.5 ${checksDone === checks.length ? 'bg-emerald-50 text-emerald-800 border-emerald-300' : 'bg-white text-indigo-800 border-indigo-200'}`}>
                {checksDone === checks.length
                  ? '✓ ' + activityT(t, 'brainstorm.all_answered', 'All {total} answered', { total: checks.length })
                  : activityT(t, 'brainstorm.answered_progress', '{done} / {total} answered', { done: checksDone, total: checks.length })}
              </span>
            ) : null}
          </div>
          {answering ? <ActivityAnswersNote t={t} studentWorkStatus={props.studentWorkStatus} hasAnswers={checksDone > 0} onRetrySave={props.onRetrySave} /> : null}
          <ol className="list-decimal ms-5 text-sm text-slate-700 space-y-1">
            {checks.map(function (c, aIdx) { return <li key={aIdx}>{bt(activityDisplayText(c && c.q))}{answering ? <ActivityResponseField t={t} answers={props.answers} onAnswer={props.onAnswer} responseKey={activityResponseKey(item, 'check', c && c.q)} question={activityDisplayText(c && c.q)} /> : null}</li>; })}
          </ol>
          {isTeacherMode ? (
            <details data-jigsaw-answer-key="true" onKeyDown={function (e) { if (e.key !== 'Escape' || e.defaultPrevented || !e.currentTarget.open || e.isComposing || (e.nativeEvent && e.nativeEvent.isComposing)) return; e.preventDefault(); e.stopPropagation(); e.currentTarget.open = false; e.currentTarget.querySelector('summary')?.focus(); }} className="mt-2">
              <summary className="cursor-pointer list-none inline-flex min-h-11 items-center gap-2 text-xs font-bold text-violet-700 hover:bg-violet-50 px-3 py-1.5 rounded-full border border-violet-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600">
                <ListChecks size={14} aria-hidden="true"/> {t('brainstorm.answer_key') || 'Answer key (teacher only)'}
              </summary>
              <ol className="list-decimal ms-5 text-xs text-slate-600 mt-2 space-y-1">
                {checks.map(function (c, aIdx) { return <li key={aIdx}>{bt(activityDisplayText(c && c.answer))}</li>; })}
              </ol>
            </details>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

function _brainstormAiDoor(kind, t) {
  var blockedTitle = (typeof t === 'function' && t('ai.setup_required')) || 'AI is currently unavailable';
  try {
    if (typeof window !== 'undefined') {
      if (window.__alloOfflineOnly === true || window.__alloStudentAiDisabled === true || window.__alloAiSecretsLocked === true || window._alloQrBlocked === true || window.hideStudentAiFeatures === true) {
        return { disabled: true, available: false, title: blockedTitle };
      }
      var qm = window.__alloQrStudentMode;
      if (qm === true || (qm && typeof qm === 'object' && (qm.active === true || qm.aiDisabled === true || qm.aiPolicy === 'off' || qm.allowAi === false || qm.aiEnabled === false))) {
        return { disabled: true, available: false, title: blockedTitle };
      }
      var mp = window.ALLOFLOW_MANAGED_AI_POLICY;
      if (mp && typeof mp === 'object' && (mp.enabled === false || mp.disabled === true || mp.allowAi === false || mp.aiEnabled === false || mp.mode === 'disabled' || mp.mode === 'off' || (Array.isArray(mp.connections) && mp.connections.length === 0))) {
        return { disabled: true, available: false, title: blockedTitle };
      }
      var sp = window.StudentPolicy || (window.AlloModules && window.AlloModules.StudentPolicy);
      if (sp && typeof sp === 'object' && (sp.disabled === true || sp.aiDisabled === true || sp.allowAi === false || sp.aiEnabled === false || (typeof sp.isAiHidden === 'function' && sp.isAiHidden()) || (typeof sp.isAiAllowed === 'function' && !sp.isAiAllowed(kind === 'images' ? 'images' : 'text')))) {
        return { disabled: true, available: false, title: blockedTitle };
      }
      var fn = kind === 'images' ? window.callImagen : window.callGemini;
      if (typeof fn === 'function' && fn._alloQrBlocked === true) {
        return { disabled: true, available: false, title: blockedTitle };
      }
      if (typeof window.__alloAiSetupDoorway === 'function') {
        var res = window.__alloAiSetupDoorway(kind, t);
        if (res && (res.disabled || res.available === false)) return res;
      }
      if (typeof window.__alloAiUsable === 'function' && window.__alloAiUsable(kind === 'images' ? 'images' : 'text', fn) === false) {
        return { disabled: true, available: false, title: (typeof t === 'function' && t('ai.setup_required')) || 'Set up AI to use this feature' };
      }
    }
    return null;
  } catch (_) { return { disabled: true, available: false, title: blockedTitle }; }
}

function activityBuildPlainText(items, opts) {
  var list = (Array.isArray(items) ? items : []).filter(function (it) { return it && typeof it === 'object'; });
  var cfg = opts && typeof opts === 'object' ? opts : {};
  var includeTeacherNotes = cfg.includeTeacherNotes === true;
  var title = activityDisplayText(cfg.title || '');
  var prompt = activityDisplayText(cfg.prompt || '');
  var parts = [];
  if (title) parts.push(title);
  if (prompt && prompt !== title) parts.push('Prompt: ' + prompt);
  list.forEach(function (item, idx) {
    var num = idx + 1;
    var itemTitle = activityDisplayText(item.title || '') || ('Idea ' + num);
    var lines = [num + '. ' + itemTitle];
    if (item.kind === 'discussion') {
      if (item.protocol) lines.push('Protocol: ' + activityDisplayText(item.protocol));
      if (item.grouping) lines.push('Grouping: ' + activityDisplayText(item.grouping));
      if (item.openingQuestion) lines.push('Opening Question: ' + activityDisplayText(item.openingQuestion));
      (Array.isArray(item.questionSets) ? item.questionSets : []).forEach(function (set) {
        var qs = activityNonEmpty(set && set.questions);
        if (!qs.length) return;
        lines.push((set && set.depth ? String(set.depth).toUpperCase() + ' ' : '') + 'Questions:');
        qs.forEach(function (q, qIdx) { lines.push('  ' + (qIdx + 1) + ') ' + activityDisplayText(q)); });
      });
      if (item.talkStems && typeof item.talkStems === 'object') {
        var stemLines = [];
        ['agree', 'disagree', 'clarify', 'build'].forEach(function (cat) {
          var sList = activityNonEmpty(item.talkStems[cat]);
          if (sList.length) stemLines.push('  ' + cat + ': ' + sList.map(activityDisplayText).join(' | '));
        });
        if (stemLines.length) lines.push('Talk Stems:\n' + stemLines.join('\n'));
      }
      if (includeTeacherNotes && item.facilitationNotes) lines.push('Facilitation Notes: ' + activityDisplayText(item.facilitationNotes));
      if (includeTeacherNotes && Array.isArray(item.lookFors) && activityNonEmpty(item.lookFors).length) {
        lines.push('Look-Fors:\n' + activityNonEmpty(item.lookFors).map(function (l) { return '  - ' + activityDisplayText(l); }).join('\n'));
      }
    } else if (item.kind === 'jigsaw') {
      var chunks = Array.isArray(item.chunks) ? item.chunks : [];
      lines.push('Home Groups of ' + String(item.groupSize || chunks.length || 4));
      chunks.forEach(function (chunk, cIdx) {
        if (!chunk || typeof chunk !== 'object') return;
        lines.push('Expert Group ' + (cIdx + 1) + (chunk.label ? ' — ' + activityDisplayText(chunk.label) : '') + ':');
        if (chunk.expertPacket) lines.push('  ' + activityDisplayText(chunk.expertPacket));
        var tb = chunk.teachBack && typeof chunk.teachBack === 'object' ? chunk.teachBack : {};
        activityNonEmpty(tb.keyPoints).forEach(function (p) { lines.push('  - Key Point: ' + activityDisplayText(p)); });
        activityNonEmpty(tb.checkQuestions).forEach(function (q) { lines.push('  - Check: ' + activityDisplayText(q)); });
      });
      if (item.homeGroupTask) lines.push('Home-Group Task: ' + activityDisplayText(item.homeGroupTask));
      if (item.synthesisOrganizer) lines.push('Putting It Together: ' + activityDisplayText(item.synthesisOrganizer));
      var checks = (Array.isArray(item.accountabilityCheck) ? item.accountabilityCheck : []).filter(function (c) { return c && String(c.q == null ? '' : c.q).trim(); });
      if (checks.length) {
        lines.push('Accountability Check:');
        checks.forEach(function (c, aIdx) {
          lines.push('  ' + (aIdx + 1) + ') ' + activityDisplayText(c.q));
          if (includeTeacherNotes && c.answer && String(c.answer).trim()) {
            lines.push('     Answer Key: ' + activityDisplayText(c.answer));
          }
        });
      }
    } else {
      if (item.description) lines.push(activityDisplayText(item.description));
      if (item.connection) lines.push('Connection: ' + activityDisplayText(item.connection));
    }
    if (includeTeacherNotes && item.guide) lines.push('Teacher Guide:\n' + activityDisplayText(item.guide));
    parts.push(lines.join('\n'));
  });
  return list.length > 0 || prompt ? parts.join('\n\n') : '';
}

function BrainstormView(props) {
  ensureBrainstormPolishCss();
  var t = typeof props.t === 'function' ? props.t : function () { return ''; };
  var label = function (key, fallback, vars) { return activityT(t, key, fallback, vars); };
  var _bionicHookRef = React.useRef(typeof window !== 'undefined' && typeof window.__alloUseBionic === 'function' ? window.__alloUseBionic : function () { return false; });
  var _bionicSub = _bionicHookRef.current();
  var bt = function (s) {
    return (_bionicSub && typeof s === 'string' && typeof window !== 'undefined' && typeof window.__alloBionicReact === 'function')
      ? window.__alloBionicReact(s) : s;
  };
  var generatedContent = props.generatedContent;
  var isTeacherMode = props.isTeacherMode;
  var textAiDoor = isTeacherMode ? _brainstormAiDoor('text', t) : null;
  var imageAiDoor = isTeacherMode ? _brainstormAiDoor('images', t) : null;
  var isEditingBrainstorm = props.isEditingBrainstorm;
  var isGeneratingGuide = props.isGeneratingGuide || {};
  var isGeneratingBrainstormRubric = props.isGeneratingBrainstormRubric || {};
  var isGeneratingWorksheet = props.isGeneratingWorksheet || {};
  var isGeneratingWorksheetCover = props.isGeneratingWorksheetCover || {};
  var handleToggleIsEditingBrainstorm = props.handleToggleIsEditingBrainstorm;
  var handleBrainstormChange = props.handleBrainstormChange;
  var handleGenerateGuide = props.handleGenerateGuide;
  var handleGenerateBrainstormRubric = props.handleGenerateBrainstormRubric;
  var handleGenerateWorksheet = props.handleGenerateWorksheet;
  var handleGenerateWorksheetCover = props.handleGenerateWorksheetCover;
  var handleOpenActivityInStudio = props.handleOpenActivityInStudio;
  var getRows = typeof props.getRows === 'function' ? props.getRows : function () { return 3; };
  var renderFormattedText = typeof props.renderFormattedText === 'function' ? props.renderFormattedText : function (v) { return v == null ? '' : String(v); };
  var resourceId = generatedContent && generatedContent.id;
  var krRef = React.useRef(typeof window !== 'undefined' && window.AlloModules ? window.AlloModules.KaraokeResourceReadAloud : null);
  var KR = krRef.current;
  var bsLang = props.effectiveLanguage || props.leveledTextLanguage || (generatedContent && generatedContent.config && generatedContent.config.language) || 'English';
  var bsKaraokeModel = React.useMemo(function () {
    if (!KR || !generatedContent) return { entries: [], firstIndexByGroup: {}, entriesByGroup: {} };
    var parts = KR.collectParts(generatedContent, { language: bsLang });
    return KR.buildEntries(parts, { language: bsLang });
  }, [KR, generatedContent, bsLang]);
  var bsAudio = KR ? KR.useKaraokeResourceAudio({
    contentId: 'brainstorm-active',
    entries: bsKaraokeModel.entries,
    language: bsLang,
    handleSpeak: props.handleSpeak,
    isPlaying: props.isPlaying,
    playingContentId: props.playingContentId,
    playbackState: props.playbackState,
    stopPlayback: props.stopPlayback,
    selectedVoice: props.selectedVoice,
    voiceSpeed: props.voiceSpeed,
  }) : null;
  var useBsKaraoke = Boolean(bsAudio && typeof props.handleSpeak === 'function');
  var [speakingSlot, setSpeakingSlot] = React.useState(null);
  var speakingSlotRef = React.useRef(null);
  speakingSlotRef.current = speakingSlot;
  var [brainstormCopied, setBrainstormCopied] = React.useState(false);
  var [brainstormCopySrStatus, setBrainstormCopySrStatus] = React.useState('');
  var brainstormCopyTimerRef = React.useRef(null);
  var mountedBsRef = React.useRef(true);
  React.useEffect(function () {
    mountedBsRef.current = true;
    var onSpeechState = function (e) {
      if (speakingSlotRef.current !== null && e && e.detail && e.detail.isPlaying === false) {
        if (mountedBsRef.current) setSpeakingSlot(null);
      }
    };
    var onMuteChange = function () {
      if (typeof window !== 'undefined' && (window.__alloMuted === true || window._alloGlobalMute === true || window._alloGlobalMuted === true || (typeof window.__alloIsGlobalMuted === 'function' && window.__alloIsGlobalMuted()))) {
        if (speakingSlotRef.current !== null) {
          _brainstormStopSpeech();
          if (mountedBsRef.current) setSpeakingSlot(null);
        }
      }
    };
    if (typeof window !== 'undefined') {
      window.addEventListener('allo-speech-state', onSpeechState);
      window.addEventListener('alloflow-mute-changed', onMuteChange);
    }
    return function () {
      mountedBsRef.current = false;
      if (brainstormCopyTimerRef.current) {
        clearTimeout(brainstormCopyTimerRef.current);
        brainstormCopyTimerRef.current = null;
      }
      if (typeof window !== 'undefined') {
        window.removeEventListener('allo-speech-state', onSpeechState);
        window.removeEventListener('alloflow-mute-changed', onMuteChange);
      }
      _brainstormStopSpeech();
    };
  }, []);
  React.useEffect(function () {
    setSpeakingSlot(null);
    if (brainstormCopyTimerRef.current) {
      clearTimeout(brainstormCopyTimerRef.current);
      brainstormCopyTimerRef.current = null;
    }
    setBrainstormCopied(false);
    setBrainstormCopySrStatus('');
    return function () { _brainstormStopSpeech(); };
  }, [resourceId]);
  var items = Array.isArray(generatedContent?.data) ? generatedContent.data : [];
  var validIdeaCount = items.filter(function (it) { return it && typeof it === 'object'; }).length;
  var brainstormPromptText = activityDisplayText((generatedContent && (generatedContent.prompt || generatedContent.topic || (generatedContent.config && (generatedContent.config.prompt || generatedContent.config.topic)))) || '');
  var brainstormPlainText = activityBuildPlainText(items, {
    title: generatedContent?.title || '',
    prompt: brainstormPromptText,
    includeTeacherNotes: !!isTeacherMode
  });
  var handleCopyBrainstorm = function () {
    if (!brainstormPlainText) return;
    var onCopied = function () {
      if (!mountedBsRef.current) return;
      setBrainstormCopied(true);
      var srMsg = label('brainstorm.copied_sr', 'Ideas copied to clipboard.');
      setBrainstormCopySrStatus(srMsg);
      if (typeof props.announceToSR === 'function') {
        try { props.announceToSR(srMsg); } catch (_) {}
      }
      var toastFn = typeof props.addToast === 'function' ? props.addToast : (typeof window !== 'undefined' && typeof window.addToast === 'function' ? window.addToast : null);
      if (toastFn) {
        try { toastFn(label('brainstorm.copied_toast', 'Ideas copied to clipboard.'), 'success'); } catch (_) {}
      }
      if (brainstormCopyTimerRef.current) clearTimeout(brainstormCopyTimerRef.current);
      brainstormCopyTimerRef.current = setTimeout(function () {
        brainstormCopyTimerRef.current = null;
        if (mountedBsRef.current) setBrainstormCopied(false);
      }, 2000);
    };
    var fallbackCopy = function () {
      var ta = null;
      try {
        if (typeof document !== 'undefined' && document.body) {
          ta = document.createElement('textarea');
          ta.value = brainstormPlainText;
          ta.setAttribute('readonly', '');
          ta.setAttribute('aria-hidden', 'true');
          ta.style.cssText = 'position:fixed;left:-9999px;top:-9999px;opacity:0;pointer-events:none';
          document.body.appendChild(ta);
          ta.select();
          try { ta.setSelectionRange(0, brainstormPlainText.length); } catch (_) {}
          if (typeof document.execCommand === 'function' && document.execCommand('copy')) onCopied();
        }
      } catch (_) {} finally {
        try { if (ta && ta.parentNode) ta.parentNode.removeChild(ta); } catch (_) {}
      }
    };
    if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      Promise.resolve(navigator.clipboard.writeText(brainstormPlainText)).then(onCopied).catch(fallbackCopy);
    } else {
      fallbackCopy();
    }
  };
  var ideaCountPill = (
    <span data-brainstorm-count="true" className="inline-flex items-center rounded-full border border-amber-300 bg-white px-2.5 py-1 text-xs font-bold text-amber-900 tabular-nums">
      {validIdeaCount} {validIdeaCount === 1 ? label('brainstorm.idea_singular', 'idea') : label('brainstorm.idea_plural', 'ideas')}
    </span>
  );
  var copyIdeasButton = (
    <button
      type="button"
      data-brainstorm-copy="true"
      disabled={!brainstormPlainText}
      onClick={handleCopyBrainstorm}
      title={label('brainstorm.copy_ideas_tip', 'Copy prompt and ideas as plain text')}
      className="no-print min-h-11 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-white text-indigo-800 border border-indigo-300 hover:bg-indigo-50 transition-colors motion-reduce:transition-none shadow-sm disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
    >
      {brainstormCopied ? <span aria-hidden="true">✓</span> : <svg aria-hidden="true" focusable="false" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" /></svg>}
      <span>{brainstormCopied ? label('common.copied_short', 'Copied') : label('brainstorm.copy_ideas', 'Copy ideas')}</span>
    </button>
  );
  var _bsSlotToGroupKey = function (slotKey) {
    var s = String(slotKey || '');
    var mChunk = s.match(/^jigsaw-(\d+)-chunk-(\d+)$/);
    if (mChunk) return 'item:' + mChunk[1] + ':chunk:' + mChunk[2];
    var mCard = s.match(/^(?:idea|discussion|jigsaw)-(\d+)$/);
    if (mCard) return 'item:' + mCard[1];
    return '';
  };
  var activeSlotFromKaraoke = null;
  if (useBsKaraoke && bsAudio.isPlaying && bsAudio.activeGroupKey) {
    var _mCh = String(bsAudio.activeGroupKey).match(/^item:(\d+):chunk:(\d+)$/);
    if (_mCh) {
      activeSlotFromKaraoke = 'jigsaw-' + _mCh[1] + '-chunk-' + _mCh[2];
    } else {
      var _mIt = String(bsAudio.activeGroupKey).match(/^item:(\d+)/);
      if (_mIt) {
        var _kIdx = Number(_mIt[1]);
        var _kKind = items[_kIdx] && items[_kIdx].kind;
        activeSlotFromKaraoke = (_kKind === 'discussion' ? 'discussion-' : _kKind === 'jigsaw' ? 'jigsaw-' : 'idea-') + _kIdx;
      }
    }
  }
  var effectiveSpeakingSlot = useBsKaraoke ? activeSlotFromKaraoke : speakingSlot;
  var toggleBrainstormSpeak = function (slotKey, rawText) {
    if (useBsKaraoke) {
      var gKey = _bsSlotToGroupKey(slotKey);
      var startIdx = gKey && bsKaraokeModel.firstIndexByGroup[gKey] !== undefined ? bsKaraokeModel.firstIndexByGroup[gKey] : -1;
      if (startIdx >= 0) {
        if (activeSlotFromKaraoke === slotKey) {
          bsAudio.stop();
        } else {
          bsAudio.playFrom(startIdx);
        }
        return;
      }
    }
    if (speakingSlotRef.current === slotKey) {
      _brainstormStopSpeech();
      if (mountedBsRef.current) setSpeakingSlot(null);
      return;
    }
    _brainstormStopSpeech();
    var started = _brainstormSpeakText(rawText, function () {
      if (mountedBsRef.current && speakingSlotRef.current === slotKey) setSpeakingSlot(null);
    });
    if (mountedBsRef.current) setSpeakingSlot(started ? slotKey : null);
  };
  var handleStudentInput = props.handleStudentInput;
  var learnerAnswers = !isTeacherMode && resourceId != null && typeof handleStudentInput === 'function'
    ? (_bsOwn(props.studentResponses, resourceId) || {}) : null;
  var onAnswer = learnerAnswers ? function (key, value) { handleStudentInput(resourceId, key, value); } : null;
  var activityAudit = !isTeacherMode && learnerAnswers ? activityAuditResponses(items, learnerAnswers, props.inputText || '') : null;
  var downloadActivityPortfolio = function () {
    if (!activityAudit || activityAudit.answeredCount === 0) return;
    var activeReadingTheme = 'default';
    try {
      var rootEl = typeof document !== 'undefined' ? document.documentElement : null;
      var bodyEl = typeof document !== 'undefined' ? document.body : null;
      var rt = (typeof window !== 'undefined' && window.__alloActiveReadingTheme && window.__alloActiveReadingTheme()) || (rootEl && rootEl.getAttribute ? rootEl.getAttribute('data-reading-theme') : '');
      if (rt && rt !== 'default') activeReadingTheme = rt;
      else if ((rootEl && rootEl.classList.contains('theme-contrast')) || (bodyEl && bodyEl.classList.contains('theme-contrast'))) activeReadingTheme = 'highContrast';
      else if ((rootEl && (rootEl.classList.contains('theme-dark') || rootEl.classList.contains('dark'))) || (bodyEl && (bodyEl.classList.contains('theme-dark') || bodyEl.classList.contains('dark')))) activeReadingTheme = 'dark';
    } catch (_) {}
    var html = activityBuildPortfolioHtml({
      studentName: props.studentName || '',
      title: generatedContent?.title || 'Interactive Activities',
      items: items,
      answers: learnerAnswers,
      sourceText: props.inputText || '',
      audit: activityAudit,
      includeTeacherKey: false,
      readingTheme: activeReadingTheme
    });
    var slug = String(generatedContent?.title || 'activities').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 36) || 'activities';
    var blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var link = document.createElement('a');
    link.href = url;
    link.download = 'activity-portfolio-' + slug + '.html';
    document.body.appendChild(link);
    try { link.click(); } finally { link.remove(); setTimeout(function () { try { URL.revokeObjectURL(url); } catch (_) {} }, 1500); }
  };
  return (
                  <div className="space-y-6" data-help-key="brainstorm_panel">
                      <span role="status" aria-live="polite" aria-atomic="true" className="sr-only">{brainstormCopySrStatus}</span>
                      {!isTeacherMode && activityAudit && activityAudit.totalPrompts > 0 && (
                        <div data-activity-portfolio-bar className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-indigo-200 bg-indigo-50/70 px-4 py-2.5">
                          <div data-activity-evidence-pill className="flex flex-wrap items-center gap-2 text-xs">
                            <span className="font-bold text-indigo-900">✓ {activityAudit.answeredCount}/{activityAudit.totalPrompts} {activityT(t, 'brainstorm.prompts_answered_short', 'prompts answered')}</span>
                            {activityAudit.reasoningCount > 0 && (
                              <span className="rounded-full bg-emerald-100 border border-emerald-300 px-2.5 py-0.5 font-bold text-emerald-900">
                                {activityT(t, 'brainstorm.reasoning_count', 'Evidence/reasoning in {n}', { n: activityAudit.reasoningCount })}
                              </span>
                            )}
                            <span className="text-slate-600">{activityT(t, 'brainstorm.udl_conventions_note', 'UDL: ideas & reasoning only (0% spelling penalty)')}</span>
                          </div>
                          <button
                            type="button"
                            data-activity-download-portfolio
                            disabled={activityAudit.answeredCount === 0}
                            onClick={downloadActivityPortfolio}
                            className="min-h-11 rounded-lg border border-indigo-300 bg-white hover:bg-indigo-100 disabled:opacity-50 disabled:cursor-not-allowed px-3 py-1.5 text-xs font-bold text-indigo-800 transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                          >
                            📄 {activityT(t, 'brainstorm.download_portfolio', 'Download Activity Portfolio (HTML)')}
                          </button>
                        </div>
                      )}
                      {!isTeacherMode && (
                        <div data-brainstorm-karaoke-bar="true" className="no-print flex flex-wrap items-center justify-between gap-2">
                          {ideaCountPill}
                          <div className="flex flex-wrap items-center gap-2">
                            {copyIdeasButton}
                            {KR && bsAudio && bsAudio.totalCount > 0 && <KR.KaraokeAudioControls audio={bsAudio} isTeacherMode={false} t={t} />}
                          </div>
                        </div>
                      )}
                      {isTeacherMode && (textAiDoor?.disabled || imageAiDoor?.disabled) && typeof window !== 'undefined' && window.AlloAiSetupNotice ? React.createElement(window.AlloAiSetupNotice, { t, kind: textAiDoor?.disabled ? 'text' : 'images' }) : null}
                      {isTeacherMode && <div className="no-print print:hidden bg-yellow-50 p-4 rounded-lg border border-yellow-100 mb-6 flex flex-wrap justify-between items-center gap-4">
                        <p className="text-sm text-yellow-900 flex-grow"><strong>{t('brainstorm.udl_goal_label') || 'UDL Goal:'}</strong> {t('brainstorm.udl_goal_body') || 'Providing options for engagement. Connecting concepts to student lives and physical activities increases relevance and motivation.'}</p>
                        <div className="flex flex-wrap items-center gap-2">
                            {ideaCountPill}
                            {copyIdeasButton}
                            {KR && bsAudio && bsAudio.totalCount > 0 && <KR.KaraokeAudioControls audio={bsAudio} isTeacherMode={!!isTeacherMode} t={t} />}
                            <button
                                type="button"
                                aria-pressed={!!isEditingBrainstorm}
                                onClick={handleToggleIsEditingBrainstorm}
                                className={`min-h-11 flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold transition-all motion-reduce:transition-none shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 ${isEditingBrainstorm ? 'bg-yellow-700 text-white hover:bg-yellow-800' : 'bg-white text-yellow-800 border border-yellow-300 hover:bg-yellow-50'}`}
                            >
                                {isEditingBrainstorm ? <CheckCircle2 size={14} aria-hidden="true"/> : <Pencil size={14} aria-hidden="true"/>}
                                {isEditingBrainstorm ? (t('common.done_editing') || 'Done Editing') : (t('brainstorm.edit') || 'Edit Activities')}
                            </button>
                        </div>
                    </div>}
                    <div className="grid grid-cols-1 gap-6">
                         {items.length === 0 ? (
                             <p role="status" className="text-sm text-slate-600 bg-slate-50 border border-slate-300 rounded-lg p-4">{t('brainstorm.empty') || 'No activities available yet.'}</p>
                         ) : items.map((idea, idx) => (!idea || typeof idea !== 'object') ? null : (
                             <div key={idx} data-karaoke-active={bsAudio && bsAudio.isPlaying && (bsAudio.activeGroupKey === 'item:' + idx || String(bsAudio.activeGroupKey || '').indexOf('item:' + idx + ':') === 0) ? 'true' : undefined} className={`p-6 rounded-xl border shadow-sm hover:shadow-md transition-shadow motion-reduce:transition-none ${bsAudio && bsAudio.isPlaying && (bsAudio.activeGroupKey === 'item:' + idx || String(bsAudio.activeGroupKey || '').indexOf('item:' + idx + ':') === 0) ? 'bg-amber-50/40 border-amber-400 ring-2 ring-amber-400' : 'bg-white border-slate-400'}`} data-help-key="brainstorm_card">
                                 {isTeacherMode && isEditingBrainstorm && ['discussion', 'jigsaw'].includes(idea.kind) ? (
                                     <ActivityStructuredEditor item={idea} t={t} onChange={(field, value) => handleBrainstormChange(idx, field, value)} />
                                 ) : idea.kind === 'discussion' ? (
                                     <DiscussionKitBody item={idea} cardKey={idx} speakingSlot={effectiveSpeakingSlot} onToggleSpeak={toggleBrainstormSpeak} t={t} bt={bt} isTeacherMode={isTeacherMode} renderFormattedText={renderFormattedText} answers={learnerAnswers} onAnswer={onAnswer} announceToSR={props.announceToSR} studentWorkStatus={props.studentWorkStatus} onRetrySave={props.onRetrySave} />
                                 ) : idea.kind === 'jigsaw' ? (
                                     <JigsawBody item={idea} cardKey={idx} speakingSlot={effectiveSpeakingSlot} onToggleSpeak={toggleBrainstormSpeak} t={t} bt={bt} isTeacherMode={isTeacherMode} renderFormattedText={renderFormattedText} answers={learnerAnswers} onAnswer={onAnswer} studentWorkStatus={props.studentWorkStatus} onRetrySave={props.onRetrySave} />
                                 ) : isTeacherMode && isEditingBrainstorm ? (
                                     <>
                                        <div className="flex items-center gap-2 mb-2">
                                            <Lightbulb size={18} className="text-amber-700 fill-current shrink-0" aria-hidden="true"/>
                                            <input aria-label={t('common.enter_idea')}
                                                type="text"
                                                value={idea.title || ''}
                                                onChange={(e) => handleBrainstormChange(idx, 'title', e.target.value)}
                                                className="w-full min-h-11 font-bold text-lg text-indigo-900 bg-transparent border border-transparent hover:border-slate-300 focus:border-indigo-600 focus:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 rounded px-2 py-1 transition-all motion-reduce:transition-none"
                                                placeholder={t('brainstorm.placeholder_title')}
                                                readOnly={!isTeacherMode}
                                            />
                                        </div>
                                        <textarea
                                            aria-label={t('brainstorm.edit_description') || 'Edit idea description'}
                                            value={idea.description || ''}
                                            onChange={(e) => handleBrainstormChange(idx, 'description', e.target.value)}
                                            className="w-full text-slate-700 mb-4 text-sm leading-relaxed bg-transparent border border-transparent hover:border-slate-300 focus:border-indigo-600 focus:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 rounded px-2 py-1 resize-none transition-all motion-reduce:transition-none"
                                            rows={getRows(idea.description)}
                                            placeholder={t('brainstorm.placeholder_desc')}
                                            readOnly={!isTeacherMode}
                                        />
                                        <div className="bg-indigo-50 p-3 rounded-lg text-xs text-indigo-800 font-medium border border-indigo-100 mb-4">
                                            <strong className="block mb-1">{t('brainstorm.label_connection')}:</strong>
                                            <textarea
                                                aria-label={t('brainstorm.edit_connection') || 'Edit topic connection'}
                                                value={idea.connection || ''}
                                                onChange={(e) => handleBrainstormChange(idx, 'connection', e.target.value)}
                                                className="w-full bg-transparent border border-transparent hover:border-indigo-300 focus:border-indigo-600 focus:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 rounded px-1 resize-none transition-all motion-reduce:transition-none"
                                                rows={getRows(idea.connection)}
                                                placeholder={t('brainstorm.placeholder_connection')}
                                                readOnly={!isTeacherMode}
                                            />
                                        </div>
                                     </>
                                 ) : (
                                     <>
                                        <div className="flex items-start justify-between gap-2 mb-2">
                                            <h4 className="font-bold text-lg text-indigo-900 flex items-center gap-2">
                                                <Lightbulb size={18} className="text-amber-700 fill-current shrink-0" aria-hidden="true"/> {bt(activityDisplayText(idea.title))}
                                            </h4>
                                            {(() => {
                                                var ideaSlot = 'idea-' + idx;
                                                var isIdeaSpeaking = effectiveSpeakingSlot === ideaSlot;
                                                return (
                                                    <button
                                                        type="button"
                                                        data-brainstorm-listen={idx}
                                                        aria-pressed={isIdeaSpeaking}
                                                        onClick={() => toggleBrainstormSpeak(ideaSlot, [activityDisplayText(idea.title), activityDisplayText(idea.description), activityDisplayText(idea.connection)].filter(Boolean).join('. '))}
                                                        aria-label={(isIdeaSpeaking ? activityT(t, 'common.stop', 'Stop') : activityT(t, 'common.listen', 'Listen')) + ': ' + activityDisplayText(idea.title)}
                                                        title={isIdeaSpeaking ? activityT(t, 'common.stop', 'Stop') : activityT(t, 'a11y.read_aloud', 'Listen')}
                                                        className={`no-print min-h-11 shrink-0 inline-flex items-center gap-1 rounded-md border px-3 py-1.5 text-xs font-semibold transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 ${isIdeaSpeaking ? 'border-rose-300 bg-rose-100 text-rose-900 hover:bg-rose-200' : 'border-slate-200 bg-slate-50 text-indigo-700 hover:bg-indigo-50'}`}
                                                    ><span aria-hidden="true">{isIdeaSpeaking ? '⏹' : '🔊'}</span><span>{isIdeaSpeaking ? activityT(t, 'common.stop', 'Stop') : activityT(t, 'common.listen', 'Listen')}</span></button>
                                                );
                                            })()}
                                        </div>
                                        <p className="text-slate-700 mb-4 text-sm leading-relaxed whitespace-pre-line">{bt(activityDisplayText(idea.description))}</p>
                                        <div className="bg-indigo-50 p-3 rounded-lg text-xs text-indigo-800 font-medium border border-indigo-100 mb-4">
                                            <strong>{t('brainstorm.label_connection')}:</strong> {bt(activityDisplayText(idea.connection))}
                                        </div>
                                     </>
                                 )}
                                 {isTeacherMode && <ActivityArtifactSummary item={idea} t={t} onChangeDerivatives={typeof handleBrainstormChange === 'function' ? value => handleBrainstormChange(idx, 'derivatives', value) : null} />}
                                 {isTeacherMode && <div className="border-t border-slate-100 pt-3">
                                     {idea.guide ? (
                                         <div className="bg-slate-50 rounded-lg p-4 text-sm text-slate-700 border border-slate-400" data-help-key="brainstorm_guide">
                                             <h5 className="font-bold text-slate-800 mb-2 flex items-center gap-2"><ListChecks size={16} aria-hidden="true"/> {t('brainstorm.teacher_guide') || 'Teacher Guide'}</h5>
                                             {isEditingBrainstorm ? (
                                                 <textarea
                                                     aria-label={t('brainstorm.edit_guide') || 'Edit teacher guide'}
                                                     value={idea.guide || ''}
                                                     onChange={(e) => handleBrainstormChange(idx, 'guide', e.target.value)}
                                                     className="w-full bg-white border border-slate-400 hover:border-slate-500 focus:border-indigo-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 rounded px-3 py-2 resize-y transition-all motion-reduce:transition-none font-mono text-xs leading-relaxed"
                                                     rows={Math.max(8, getRows(idea.guide))}
                                                     placeholder={t('brainstorm.placeholder_guide') || 'Step-by-step teacher guide (markdown supported)…'}
                                                     readOnly={!isTeacherMode}
                                                 />
                                             ) : (
                                                 <div className="prose prose-sm max-w-none">
                                                     {renderFormattedText(idea.guide)}
                                                 </div>
                                             )}
                                         </div>
                                     ) : (
                                         <button
                                            type="button"
                                            onClick={() => handleGenerateGuide(idx)}
                                            disabled={isGeneratingGuide[idx] || !!textAiDoor?.disabled}
                                            aria-busy={!!isGeneratingGuide[idx]}
                                            title={textAiDoor?.title || undefined}
                                            className="min-h-11 flex items-center gap-2 text-xs font-bold text-indigo-700 hover:bg-indigo-50 px-4 py-1.5 rounded-full transition-colors motion-reduce:transition-none border border-indigo-200 disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                                         >
                                             {isGeneratingGuide[idx] ? <RefreshCw size={12} className="animate-spin motion-reduce:animate-none" aria-hidden="true"/> : <ListChecks size={14} aria-hidden="true"/>}
                                             {isGeneratingGuide[idx] ? (t('brainstorm.creating_guide') || 'Creating guide…') : (t('brainstorm.generate_guide') || 'Generate Teacher Guide')}
                                         </button>
                                     )}
                                     {idea.guide && (
                                         idea.worksheet ? (
                                             <details className="mt-3 group">
                                                 <summary className="min-h-11 inline-flex items-center gap-2 text-xs font-bold text-emerald-700 hover:bg-emerald-50 px-4 py-1.5 rounded-full border border-emerald-200 cursor-pointer list-none transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600">
                                                     <FileText size={14} aria-hidden="true" />
                                                     {t('brainstorm.student_worksheet') || 'Student Worksheet'}
                                                     <span className="text-emerald-800 ms-1 group-open:rotate-180 transition-transform motion-reduce:transition-none" aria-hidden="true">▾</span>
                                                 </summary>
                                                 <div className="mt-2 bg-emerald-50/40 rounded-lg p-4 text-sm text-slate-700 border border-emerald-200" data-help-key="brainstorm_worksheet">
                                                     {_bsSafeCoverUrl(idea.coverImage) && (
                                                         <div className="mb-3 flex justify-center">
                                                             <img
                                                                 src={_bsSafeCoverUrl(idea.coverImage)}
                                                                 alt={(t('brainstorm.cover_alt', { title: activityDisplayText(idea.title) })) || ('Illustration for ' + activityDisplayText(idea.title))}
                                                                 className="max-h-40 rounded-lg border border-emerald-200 bg-white shadow-sm"
                                                             />
                                                         </div>
                                                     )}
                                                     <div className="mb-3 flex justify-end gap-2 flex-wrap">
                                                         {isTeacherMode && typeof handleOpenActivityInStudio === 'function' ? (
                                                             <button
                                                                 type="button"
                                                                 onClick={() => handleOpenActivityInStudio(idx)}
                                                                 className="min-h-11 text-xs font-bold text-indigo-700 hover:bg-indigo-100 px-3 py-1.5 rounded-full transition-colors motion-reduce:transition-none border border-indigo-200 flex items-center gap-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                                                                 title={t('brainstorm.page_designer_tip') || 'Open this worksheet as editable Page Designer objects'}
                                                             >
                                                                 <Pencil size={11} aria-hidden="true"/> {t('brainstorm.edit_in_page_designer') || 'Edit in Page Designer'}
                                                             </button>
                                                         ) : null}
                                                         <button
                                                             type="button"
                                                             onClick={() => handleGenerateWorksheetCover(idx)}
                                                             disabled={isGeneratingWorksheetCover[idx] || !!imageAiDoor?.disabled}
                                                             aria-busy={!!isGeneratingWorksheetCover[idx]}
                                                             className="min-h-11 text-xs font-bold text-emerald-700 hover:bg-emerald-100 px-3 py-1.5 rounded-full transition-colors motion-reduce:transition-none border border-emerald-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                                                             title={imageAiDoor?.title || (idea.coverImage ? (t('brainstorm.regenerate_cover') || 'Regenerate cover image') : (t('brainstorm.generate_cover_tip') || 'Optional: add a cover illustration to this worksheet'))}
                                                         >
                                                             {isGeneratingWorksheetCover[idx] ? <RefreshCw size={11} className="animate-spin motion-reduce:animate-none" aria-hidden="true"/> : <ImageIcon size={11} aria-hidden="true"/>}
                                                             {isGeneratingWorksheetCover[idx]
                                                                 ? (t('brainstorm.creating_cover') || 'Creating cover…')
                                                                 : idea.coverImage
                                                                     ? (t('brainstorm.regenerate_cover') || 'Regenerate cover')
                                                                     : (t('brainstorm.generate_cover') || 'Add cover image')}
                                                         </button>
                                                     </div>
                                                     {isEditingBrainstorm ? (
                                                         <textarea
                                                             aria-label={t('brainstorm.edit_worksheet') || 'Edit student worksheet'}
                                                             value={idea.worksheet || ''}
                                                             onChange={(e) => handleBrainstormChange(idx, 'worksheet', e.target.value)}
                                                             className="w-full bg-white border border-slate-400 hover:border-slate-500 focus:border-emerald-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 rounded px-3 py-2 resize-y transition-all motion-reduce:transition-none font-mono text-xs leading-relaxed"
                                                             rows={Math.max(10, getRows(idea.worksheet))}
                                                             placeholder={t('brainstorm.placeholder_worksheet') || 'Student worksheet (markdown)…'}
                                                             readOnly={!isTeacherMode}
                                                         />
                                                     ) : (
                                                         <div className="prose prose-sm max-w-none">
                                                             {renderFormattedText(idea.worksheet)}
                                                         </div>
                                                     )}
                                                 </div>
                                             </details>
                                         ) : (
                                             <button
                                                 type="button"
                                                 aria-label={t('brainstorm.generate_worksheet') || 'Generate student worksheet'}
                                                 onClick={() => handleGenerateWorksheet(idx)}
                                                 disabled={isGeneratingWorksheet[idx] || !!textAiDoor?.disabled}
                                                 aria-busy={!!isGeneratingWorksheet[idx]}
                                                 title={textAiDoor?.title || undefined}
                                                 className="mt-3 min-h-11 flex items-center gap-2 text-xs font-bold text-emerald-700 hover:bg-emerald-50 px-4 py-1.5 rounded-full transition-colors motion-reduce:transition-none border border-emerald-200 disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                                             >
                                                 {isGeneratingWorksheet[idx] ? <RefreshCw size={12} className="animate-spin motion-reduce:animate-none" aria-hidden="true"/> : <FileText size={14} aria-hidden="true"/>}
                                                 {isGeneratingWorksheet[idx] ? (t('brainstorm.creating_worksheet') || 'Creating worksheet…') : (t('brainstorm.generate_worksheet') || 'Generate Student Worksheet')}
                                             </button>
                                         )
                                     )}
                                     {idea.rubric && Array.isArray(idea.rubric.criteria) && idea.rubric.criteria.length ? (
                                         <details className="mt-3 group" open={isEditingBrainstorm || undefined}>
                                             <summary className="min-h-11 inline-flex items-center gap-2 text-xs font-bold text-violet-700 hover:bg-violet-50 px-4 py-1.5 rounded-full border border-violet-200 cursor-pointer list-none transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600">
                                                 <ListChecks size={14} aria-hidden="true" />
                                                 {activityDisplayText(idea.rubric.title) || t('brainstorm.activity_rubric_title') || 'Activity Rubric'}
                                                 <span className="text-violet-800 ms-1 group-open:rotate-180 transition-transform motion-reduce:transition-none" aria-hidden="true">&#9662;</span>
                                             </summary>
                                             <div tabIndex={isTeacherMode && isEditingBrainstorm ? undefined : 0} role={isTeacherMode && isEditingBrainstorm ? undefined : 'region'} aria-label={isTeacherMode && isEditingBrainstorm ? undefined : (activityDisplayText(idea.rubric.title) || t('brainstorm.activity_rubric_title') || 'Activity Rubric')} className="mt-2 overflow-x-auto rounded-lg border border-violet-200" data-help-key="brainstorm_rubric">
                                                 {isTeacherMode && isEditingBrainstorm && typeof handleBrainstormChange === 'function' ? (
                                                     <div className="p-3 bg-violet-50/40 space-y-2">
                                                         <label className="block text-xs font-bold text-violet-900">
                                                             {t('brainstorm.rubric_title_label') || 'Rubric title'}
                                                             <input
                                                                 type="text"
                                                                 data-brainstorm-rubric-title={idx}
                                                                 value={typeof idea.rubric.title === 'string' ? idea.rubric.title : ''}
                                                                 onChange={(e) => handleBrainstormChange(idx, 'rubric', { ...idea.rubric, title: e.target.value })}
                                                                 className="mt-1 block w-full min-h-11 rounded border border-violet-300 bg-white px-2.5 py-2 text-xs font-normal text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                                                             />
                                                         </label>
                                                         {idea.rubric.criteria.map((rawCriterion, criterionIndex) => {
                                                             const criterion = (rawCriterion && typeof rawCriterion === 'object') ? rawCriterion : {};
                                                             const updateCriterion = (patchObj) => {
                                                                 const nextCriteria = idea.rubric.criteria.map((c, ci) => ci === criterionIndex ? { ...(c && typeof c === 'object' ? c : {}), ...patchObj } : c);
                                                                 handleBrainstormChange(idx, 'rubric', { ...idea.rubric, criteria: nextCriteria });
                                                             };
                                                             const updateLevel = (lvl, val) => {
                                                                 updateCriterion({ levels: { ...(criterion.levels || {}), [lvl]: val } });
                                                             };
                                                             return (
                                                                 <div key={criterionIndex} className="rounded-lg border border-violet-200 bg-white p-2.5 space-y-2">
                                                                     <div className="flex items-center gap-2">
                                                                         <input
                                                                             type="text"
                                                                             aria-label={`${t('brainstorm.rubric_criterion') || 'Criterion'} ${criterionIndex + 1} ${t('common.name') || 'name'}`}
                                                                             value={typeof criterion.criterion === 'string' ? criterion.criterion : ''}
                                                                             onChange={(e) => updateCriterion({ criterion: e.target.value })}
                                                                             placeholder={t('brainstorm.rubric_criterion') || 'Criterion'}
                                                                             className="flex-1 min-w-0 min-h-11 rounded border border-slate-300 px-2.5 py-2 text-xs font-semibold text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                                                                         />
                                                                         <input
                                                                             type="number"
                                                                             min="0"
                                                                             max="100"
                                                                             aria-label={`${t('brainstorm.rubric_criterion') || 'Criterion'} ${criterionIndex + 1} ${t('brainstorm.rubric_weight_percent') || 'weight percent'}`}
                                                                             value={criterion.weight == null ? '' : criterion.weight}
                                                                             onChange={(e) => {
                                                                                 if (e.target.value === '') { updateCriterion({ weight: '' }); return; }
                                                                                 const n = Number(e.target.value);
                                                                                 if (Number.isFinite(n)) updateCriterion({ weight: Math.max(0, Math.min(100, n)) });
                                                                             }}
                                                                             placeholder="%"
                                                                             className="w-20 min-h-11 rounded border border-slate-300 px-2 py-2 text-xs text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                                                                         />
                                                                         {idea.rubric.criteria.length > 1 && (
                                                                             <button
                                                                                 type="button"
                                                                                 onClick={() => handleBrainstormChange(idx, 'rubric', { ...idea.rubric, criteria: idea.rubric.criteria.filter((_, ci) => ci !== criterionIndex) })}
                                                                                 aria-label={`${t('brainstorm.remove_criterion') || 'Remove criterion'} ${criterionIndex + 1}`}
                                                                                 className="inline-flex min-h-11 min-w-11 items-center justify-center rounded border border-rose-200 text-rose-700 hover:bg-rose-50 text-xs font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                                                                             >×</button>
                                                                         )}
                                                                     </div>
                                                                     <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                                                                         {[['4', '4 - Exceeds'], ['3', '3 - Meets'], ['2', '2 - Developing'], ['1', '1 - Beginning']].map(([lvl, lvlLabel]) => (
                                                                             <label key={lvl} className="block text-xs font-bold text-slate-700">
                                                                                 {lvlLabel}
                                                                                 <textarea
                                                                                     rows={2}
                                                                                     value={typeof (criterion.levels && criterion.levels[lvl]) === 'string' ? criterion.levels[lvl] : ''}
                                                                                     onChange={(e) => updateLevel(lvl, e.target.value)}
                                                                                     className="mt-0.5 block w-full min-h-11 rounded border border-slate-300 px-2 py-1.5 text-xs font-normal text-slate-800 resize-y focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                                                                                 />
                                                                             </label>
                                                                         ))}
                                                                     </div>
                                                                 </div>
                                                             );
                                                         })}
                                                         <button
                                                             type="button"
                                                             onClick={() => handleBrainstormChange(idx, 'rubric', { ...idea.rubric, criteria: idea.rubric.criteria.concat([{ criterion: label('brainstorm.new_criterion', 'New Criterion'), weight: 25, levels: { '4': '', '3': '', '2': '', '1': '' } }]) })}
                                                             className="inline-flex min-h-11 items-center gap-1 rounded-lg border border-violet-300 bg-white px-3 py-1 text-xs font-bold text-violet-800 hover:bg-violet-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                                                         >{label('brainstorm.add_criterion', '+ Add criterion')}</button>
                                                     </div>
                                                 ) : (
                                                 <table className="min-w-[760px] w-full text-xs text-start text-slate-700">
                                                     <caption className="sr-only">{activityDisplayText(idea.rubric.title) || t('brainstorm.rubric_caption') || 'Activity rubric with four performance levels'}</caption>
                                                     <thead className="bg-violet-50 text-violet-950">
                                                         <tr>
                                                             <th scope="col" className="p-2">{t('brainstorm.rubric_criterion') || 'Criterion'}</th>
                                                             <th scope="col" className="p-2 w-16">{t('brainstorm.rubric_weight') || 'Weight'}</th>
                                                             <th scope="col" className="p-2">{t('brainstorm.rubric_level_4') || '4 - Exceeds'}</th>
                                                             <th scope="col" className="p-2">{t('brainstorm.rubric_level_3') || '3 - Meets'}</th>
                                                             <th scope="col" className="p-2">{t('brainstorm.rubric_level_2') || '2 - Developing'}</th>
                                                             <th scope="col" className="p-2">{t('brainstorm.rubric_level_1') || '1 - Beginning'}</th>
                                                         </tr>
                                                     </thead>
                                                     <tbody className="divide-y divide-violet-100 bg-white">
                                                         {idea.rubric.criteria.filter(Boolean).map((criterion, criterionIndex) => (
                                                             <tr key={criterionIndex} className="align-top">
                                                                 <th scope="row" className="p-2 font-semibold text-slate-900">{activityDisplayText(criterion.criterion)}</th>
                                                                 <td className="p-2">{Number.isFinite(Number(criterion.weight)) ? `${criterion.weight}%` : '--'}</td>
                                                                 <td className="p-2 whitespace-pre-line">{activityDisplayText(criterion.levels && criterion.levels['4'])}</td>
                                                                 <td className="p-2 whitespace-pre-line">{activityDisplayText(criterion.levels && criterion.levels['3'])}</td>
                                                                 <td className="p-2 whitespace-pre-line">{activityDisplayText(criterion.levels && criterion.levels['2'])}</td>
                                                                 <td className="p-2 whitespace-pre-line">{activityDisplayText(criterion.levels && criterion.levels['1'])}</td>
                                                             </tr>
                                                         ))}
                                                     </tbody>
                                                 </table>
                                                 )}
                                             </div>
                                         </details>
                                     ) : isTeacherMode ? (
                                         <div className="mt-3 flex flex-wrap items-center gap-2">
                                         <button
                                             type="button"
                                             aria-label={t('brainstorm.generate_rubric_aria') || 'Generate activity rubric'}
                                             onClick={() => handleGenerateBrainstormRubric(idx)}
                                             disabled={isGeneratingBrainstormRubric[idx] || !!textAiDoor?.disabled}
                                             aria-busy={!!isGeneratingBrainstormRubric[idx]}
                                             title={textAiDoor?.title || undefined}
                                             className="min-h-11 flex items-center gap-2 text-xs font-bold text-violet-700 hover:bg-violet-50 px-4 py-1.5 rounded-full transition-colors motion-reduce:transition-none border border-violet-200 disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                                         >
                                             {isGeneratingBrainstormRubric[idx] ? <RefreshCw size={12} className="animate-spin motion-reduce:animate-none" aria-hidden="true"/> : <ListChecks size={14} aria-hidden="true"/>}
                                             {isGeneratingBrainstormRubric[idx] ? (t('brainstorm.creating_rubric') || 'Creating rubric...') : (t('brainstorm.generate_rubric') || 'Generate Activity Rubric')}
                                         </button>
                                         {isEditingBrainstorm && typeof handleBrainstormChange === 'function' && (
                                             <button
                                                 type="button"
                                                 data-brainstorm-blank-rubric={idx}
                                                 onClick={() => handleBrainstormChange(idx, 'rubric', { title: (idea.title ? label('brainstorm.idea_rubric_title', '{title} Rubric').replace('{title}', idea.title) : label('brainstorm.activity_rubric_title', 'Activity Rubric')), criteria: [{ criterion: label('brainstorm.criterion_understanding', 'Understanding & Evidence'), weight: 50, levels: { '4': '', '3': '', '2': '', '1': '' } }, { criterion: label('brainstorm.criterion_communication', 'Communication & Collaboration'), weight: 50, levels: { '4': '', '3': '', '2': '', '1': '' } }] })}
                                                 className="min-h-11 flex items-center gap-1.5 text-xs font-bold text-slate-700 bg-white hover:bg-slate-50 px-3 py-1.5 rounded-full border border-slate-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                                             >{label('brainstorm.start_blank_rubric', '+ Start blank rubric')}</button>
                                         )}
                                         </div>
                                     ) : null}
                                     {isTeacherMode && isEditingBrainstorm && items.length > 1 && typeof handleBrainstormChange === 'function' && (
                                         <div className="mt-4 pt-3 border-t border-slate-100 flex justify-end">
                                             <button
                                                 type="button"
                                                 data-brainstorm-remove-card={idx}
                                                 onClick={() => handleBrainstormChange(idx, 'remove-card')}
                                                 className="inline-flex min-h-11 items-center gap-1 rounded-lg border border-rose-200 bg-white px-3 py-1 text-xs font-bold text-rose-700 hover:bg-rose-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                                             >{label('brainstorm.remove_activity_card', 'Remove activity card')}</button>
                                         </div>
                                     )}
                                 </div>}
                             </div>
                          ))}
                    </div>
                    {isTeacherMode && isEditingBrainstorm && typeof handleBrainstormChange === 'function' && (
                        <div className="flex flex-wrap gap-2" data-brainstorm-add-bar="true">
                            <button
                                type="button"
                                data-brainstorm-add-card="true"
                                onClick={() => handleBrainstormChange(null, 'add-card')}
                                className="flex-1 min-w-[180px] min-h-11 py-3 px-4 border-2 border-dashed border-amber-300 rounded-xl text-amber-900 font-bold text-xs hover:bg-amber-50 transition-colors motion-reduce:transition-none flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                            >{label('brainstorm.add_activity_card', '+ Add activity card')}</button>
                            <button
                                type="button"
                                data-brainstorm-add-discussion="true"
                                onClick={() => handleBrainstormChange(null, 'add-card', {
                                    kind: 'discussion',
                                    title: '',
                                    protocol: 'think-pair-share',
                                    grouping: '',
                                    openingQuestion: '',
                                    questionSets: [{ depth: 'literal', questions: [''] }],
                                    talkStems: { agree: [], disagree: [], clarify: [], build: [] },
                                    facilitationNotes: '',
                                    lookFors: [],
                                })}
                                className="flex-1 min-w-[180px] min-h-11 py-3 px-4 border-2 border-dashed border-violet-300 rounded-xl text-violet-900 font-bold text-xs hover:bg-violet-50 transition-colors motion-reduce:transition-none flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                            >{label('brainstorm.add_discussion_card', '+ Add discussion kit')}</button>
                            <button
                                type="button"
                                data-brainstorm-add-jigsaw="true"
                                onClick={() => handleBrainstormChange(null, 'add-card', {
                                    kind: 'jigsaw',
                                    title: '',
                                    groupSize: 4,
                                    chunks: [{ label: '', expertPacket: '', teachBack: { keyPoints: [], checkQuestions: [] } }],
                                    homeGroupTask: '',
                                    synthesisOrganizer: '',
                                    accountabilityCheck: [],
                                })}
                                className="flex-1 min-w-[180px] min-h-11 py-3 px-4 border-2 border-dashed border-emerald-300 rounded-xl text-emerald-900 font-bold text-xs hover:bg-emerald-50 transition-colors motion-reduce:transition-none flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                            >{label('brainstorm.add_jigsaw_card', '+ Add jigsaw')}</button>
                        </div>
                    )}
                  </div>
  );
}

BrainstormView.projectStudentActivityResource = projectStudentActivityResource;
BrainstormView.activityResponseKey = activityResponseKey;
BrainstormView.helpers = {
  activityResponseKey: activityResponseKey,
  activityCollectPrompts: activityCollectPrompts,
  activityAuditResponses: activityAuditResponses,
  activityBuildPortfolioHtml: activityBuildPortfolioHtml,
  activityBuildPlainText: activityBuildPlainText
};
