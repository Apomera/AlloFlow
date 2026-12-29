function LessonReadingEditor({ resource, batch, l, ui, ask, disabledAI, previewReading }) {
  const api = ResourceAdjustments;
  const initialValues = React.useMemo(()=>api.proposalSettings(resource,batch.suggestion.values),[resource,batch.suggestion.values]);
  const [values,setValues] = React.useState(()=>initialValues);
  const isCustomized = JSON.stringify(values) !== JSON.stringify(initialValues);
  const [edit,setEdit] = React.useState(false);
  const [preview,setPreview] = React.useState(null);
  const [notice,setNotice] = React.useState('');
  const [busy,setBusy] = React.useState(false);
  const [mode,setMode] = React.useState('both');
  const active = React.useRef(null), editBtnRef = React.useRef(null);
  const id = React.useId();
  const original = resource.type === 'analysis' ? resource.data.originalText : resource.data;
  const gradeName = target => {
    const n = api.grades.indexOf(target);
    return ui('input.level_options.'+(n === 0 ? 'k' : n === 13 ? 'college' : n === 14 ? 'grad' : 'g'+n),target);
  };
  const levels = [ui('analysis.level_simplest','Simplest'),ui('analysis.level_much_simpler','Much simpler'),
    ui('simplified.simpler_setting','Simpler'),ui('analysis.level_slightly_simpler','Slightly simpler'),ui('analysis.level_same','Same reading level'),
    ui('analysis.level_slightly_complex','Slightly more complex'),ui('simplified.complex_setting','More complex'),
    ui('analysis.level_much_complex','Much more complex'),ui('analysis.level_most_complex','Most complex')];
  const label = values.grade ? gradeName(values.grade) : levels[values.level - 1];
  const options = [
    ['shorterSentences',ui('simplified.adapt_shorter','Shorter sentences')],
    ['explainVocabulary',ui('simplified.adapt_explain_vocab','Explain unfamiliar words')],
    ['keepVocabulary',l('preserve_terms','Keep subject vocabulary')],['keepLength',l('keep_length','Keep a similar length')]
  ];
  const hasGoal = values.grade || values.level !== 5 || options.some(([key])=>values[key]) || values.keepTerms?.trim();
  const available = !disabledAI && api.canGenerate(ask) && typeof previewReading === 'function';
  const canPreview = !!hasGoal && available && !busy;
  const change = next=>{setValues({...values,...next});setPreview(null);setNotice('');};
  function cancel() { active.current=null;setBusy(false);setNotice(l('cancelled','Preview cancelled.')); }
  React.useLayoutEffect(()=>()=>{active.current=null;},[]);
  async function generate(retry) {
    if (!canPreview || active.current || !batch.isCurrent()) return false;
    const ticket = {};
    active.current = ticket;
    const isCurrent = ()=>active.current === ticket && batch.isCurrent();
    setBusy(true);setNotice('');
    try {
      const result = await previewReading(resource,{...values,label,retry,isCurrent});
      if (!isCurrent()) return false;
      if (!result?.draft || !result.draft.data || result.draft.type !== 'simplified' ||
          result.draft.instructionalText?.role !== 'supplemental' || result.draft.instructionalText?.form !== 'adapted') {
        setNotice(result?.message || (result?.reason === 'unchanged' ? l('same','No items changed. Try different settings or select other items.')
          : ui('analysis.adapt_failed','Could not prepare a new version. Your original is unchanged. Try again.')));
        return false;
      }
      setPreview(result);return true;
    } catch (_) {
      if (isCurrent()) setNotice(ui('analysis.adapt_failed','Could not prepare a new version. Your original is unchanged. Try again.'));
      return false;
    } finally {
      if (active.current === ticket) { active.current=null;setBusy(false); }
    }
  }
  React.useImperativeHandle(batch.handle,()=>({generate,cancel,canPreview,needsAI:true,busy,preview:!!preview,canSave:!!preview && !busy,
    reviewedCopy:()=>batch.isCurrent() && !busy && preview?.draft}));
  React.useLayoutEffect(()=>{batch.refresh();},[canPreview,!!preview,busy]);
  const link = 'min-h-11 rounded-lg px-2 text-sm font-semibold text-indigo-800 hover:underline';
  const field = 'mt-1 block min-h-11 w-full min-w-0 rounded-lg border border-slate-400 bg-white px-2 text-slate-900';
  return <div className="px-3 pb-1">
    <p className="my-1 font-semibold text-indigo-900" data-adjust-recommended>
      {[label,...options.filter(([key])=>values[key]).map(([,title])=>title)].join(' · ')}
    </p>
    <button ref={editBtnRef} type="button" className={link} data-batch-edit aria-expanded={edit}
      aria-label={(edit ? l('hide_settings','Hide settings') : l('edit_settings','Edit settings')) + (batch.subject ? ': ' + batch.subject : '')}
      aria-controls={id} onClick={()=>setEdit(!edit)}>
      {edit ? l('hide_settings','Hide settings') : l('edit_settings','Edit settings')}
    </button>
    {isCustomized && <>
      <span className="text-sm font-medium">{l('customized','Using your edits')}</span>
      <button type="button" className={link} data-batch-reset disabled={busy}
        onClick={()=>{setValues(initialValues);setPreview(null);setNotice('');}}>
        {l('reset_suggested','Reset to suggested')}
      </button>
    </>}
    <div id={id} hidden={!edit} className="my-2 rounded-xl border border-slate-200 bg-white p-3">
      <label className="block font-medium">{ui('wizard.grade_level','Target grade level')}
        <select className={field} data-adjust-grade value={values.grade || ''} onChange={event=>change({grade:event.target.value})}>
          <option value="">{ui('analysis.use_slider','Use slider')}</option>
          {api.grades.map(g=><option value={g} key={g}>{gradeName(g)}</option>)}
        </select>
      </label>
      {!values.grade && <label className="block py-2">{l('reading','Reading level')} · {label}
        <input type="range" data-adjust-level min="1" max="9" value={values.level} aria-valuetext={label} className="block h-11 w-full accent-indigo-700"
          onChange={e=>change({level:Number(e.target.value)})}/>
      </label>}
      {options.map(([key,title])=><label key={key} className="flex min-h-11 items-center gap-2">
        <input type="checkbox" className="h-5 w-5 shrink-0" checked={!!values[key]} data-adjust-option={key}
          onChange={event=>change({[key]:event.target.checked})}/>{title}</label>)}
      <label className="block">{ui('simplified.adapt_keep_terms','Preserve these essential terms')}
        <input type="text" className={field} value={values.keepTerms || ''} onChange={event=>change({keepTerms:event.target.value})}/>
      </label>
    </div>
    <p role="status" data-adjust-notice>{notice || (!hasGoal ? l('no_goal','Choose a different level or an additional option.')
      : !available ? l('unavailable','Text generation is unavailable. Check your AI settings.') : '')}</p>
    {preview && batch.reviewOpen && (() => {
      const countWords = s => String(s || '').trim().split(/\s+/u).filter(Boolean).length;
      const countSentences = s => String(s || '').trim().split(/[.!?。！？؟]+(?:\s+|$)/u).filter(x => x.trim()).length;
      return <div data-adjust-review className="min-w-0 rounded-xl border border-indigo-200 bg-white p-3">
      <p>{l('reading_review','Check names, numbers, important terms and meaning. The new reading is supplemental.')}</p>
      <p className="mt-1 text-xs font-medium text-indigo-900" data-adjust-summary>
        <bdi>{l('reading_delta','{beforeWords} → {afterWords} words · {beforeSentences} → {afterSentences} sentences',{
          beforeWords:countWords(original), afterWords:countWords(preview.draft.data),
          beforeSentences:countSentences(original), afterSentences:countSentences(preview.draft.data)
        })}</bdi>
      </p>
      <div className="my-2 flex flex-wrap" role="group" aria-label={l('compare','Compare versions')}>
        {['original','adjusted','both'].map(value=><button key={value} type="button" className={mode === value ? link+' bg-indigo-100' : link}
          aria-pressed={mode === value} data-adjust-mode={value} onClick={()=>setMode(value)}>
          {value === 'original' ? ui('simplified.reader_original','Original') : value === 'adjusted' ? l('adjusted','Adjusted') : ui('simplified.reader_both','Both')}
        </button>)}
      </div>
      <div className="grid gap-3" style={{gridTemplateColumns:'repeat(auto-fit,minmax(min(100%,15rem),1fr))'}}>
        {mode !== 'adjusted' && <div className="min-w-0"><b>{ui('simplified.reader_original','Original')}</b>
          <p dir="auto" className="whitespace-pre-wrap">{original}</p></div>}
        {mode !== 'original' && <div className="min-w-0"><b>{l('adjusted','Adjusted')}</b>
          <p dir="auto" className="whitespace-pre-wrap">{preview.draft.data}</p></div>}
      </div>
      <button type="button" className={link} data-adjust-retry onClick={batch.retry}>{l('again','Try again')}</button>
      <button type="button" className={link} data-adjust-discard onClick={()=>{setPreview(null); requestAnimationFrame(()=>editBtnRef.current?.focus({preventScroll:true}));}}>{l('discard','Discard preview')}</button>
    </div>;
    })()}
  </div>;
}

// The review owns preview scheduling and the final, single history update.
// Each native editor keeps its draft locally. Nothing here edits the active
// document, assignments, learner work, evaluation data or lesson defaults.
function LessonAdjustmentReview(props) {
  const {request, getCurrent, history, setHistory, t, onClose, onOpen, ask, disabledAI, getLanguage, getCompanion} = props;
  const api = ResourceAdjustments;
  const {l,ui} = React.useMemo(()=>adjustmentStrings(t),[t]);
  const titleId = React.useId();
  const dialog = React.useRef(null), title = React.useRef(null), body = React.useRef(null);
  const alive = React.useRef(true), work = React.useRef(null), committing = React.useRef(false);
  const dirty = React.useRef(false);
  const [rows] = React.useState(()=>api.lessonChoices(history,request).map(row=>({
    ...row,version:adjustmentVersion(row.source),handle:React.createRef(),card:React.createRef()
  })));
  const [goal,setGoal] = React.useState(api.goals.includes(request.goal) ? request.goal : 'access');
  const [confirm,setConfirm] = React.useState(null);
  const [confirmClose,setConfirmClose] = React.useState(false);
  const [running,setRunning] = React.useState(null);
  const [failedIds,setFailedIds] = React.useState([]);
  const [review,setReview] = React.useState([]);
  const [link,setLink] = React.useState(true);
  const [receipt,setReceipt] = React.useState(null);
  const [relinkedCount,setRelinkedCount] = React.useState(0);
  const [notice,setNotice] = React.useState('');
  const [,refresh] = React.useReducer(n=>n+1,0);
  const items = React.useMemo(()=>rows.map(row=>({...row,suggestion:api.recommend(row.source,goal,l)}))
    .filter(row=>row.suggestion),[rows,goal,l]);
  const canAsk = !disabledAI && api.canGenerate(ask);
  // Follow the goal until the teacher selects resources by hand. Explicit
  // choices survive goal changes, even when a preview needs a different setup.
  const [chosen,setSelection] = React.useState(null);
  const selection = chosen ?? items.filter(row=>row.preferred && (canAsk || !row.suggestion.needsAI)).map(row=>row.id);
  const selected = items.filter(row=>selection.includes(row.id));
  const needsAI = row=>row.handle.current?.needsAI ?? row.suggestion.needsAI;
  const unavailable = row=>needsAI(row) && !canAsk;
  const waiting = selected.filter(row=>!row.handle.current?.preview);
  const ready = waiting.filter(row=>row.handle.current?.canPreview && !unavailable(row));
  const aiCount = ready.filter(needsAI).length;
  const busy = !!running;
  const current = () => {
    const state=getCurrent?.(), scope=state?.revisionContext;
    return alive.current && state?.isTeacherMode && scope && !scope.isStudentLinkMode && !scope.isParentMode &&
      !scope.isIndependentMode && !scope.activeSession && !scope.busy && scope.ownershipToken === request.owner &&
      scope.activeUnitId === request.activeUnitId && scope.workspaceGeneration === request.workspace &&
      scope.recoveryId === request.recovery;
  };
  const unchanged = (row, records) => {
    const matches = (records || []).filter(item=>item && String(item.id) === row.id);
    return matches.length === 1 && adjustmentVersion(matches[0]) === row.version;
  };
  const valid = row=>current() && unchanged(row,getCurrent().history);
  const canSave = !busy && !confirm && selected.length > 0 && selected.every(row=>row.handle.current?.canSave && unchanged(row,history));
  const stale = ui('analysis.adapt_stale','This preview is no longer current. Check the original and preview again.');
  const toggle = (values,id)=>values.includes(id) ? values.filter(key=>key!==id) : [...values,id];
  const show = row=>requestAnimationFrame(()=>{
    if (row?.card.current) {
      row.card.current.focus({preventScroll:true});
      row.card.current.scrollIntoView?.({behavior:'auto',block:'start'});
    }
  });
  React.useLayoutEffect(()=>{
    alive.current=true;
    const node = dialog.current, previous = document.activeElement;
    const overflow=document.body.style.overflow;
    document.body.style.overflow='hidden';
    if (typeof node.showModal === 'function') node.showModal();
    else node.setAttribute('open','');
    title.current?.focus({preventScroll:true});
    return ()=>{
      alive.current=false; work.current=null;
      document.body.style.overflow=overflow;
      if (node.open) node.close?.();
      if (previous?.isConnected) previous.focus?.({preventScroll:true});
      else {
        const guide = document.getElementById('udl-guide-panel');
        guide?.querySelector('textarea:not([disabled]), input:not([type="hidden"]):not([disabled])')?.focus?.({preventScroll:true});
      }
    };
  },[]);
  React.useLayoutEffect(()=>{
    if (!receipt) return;
    if (!receipt.every(item=>history.some(h=>h?.id === item.id && h.type === item.type))) {
      committing.current=false;setReceipt(null);setNotice(stale);return;
    }
    title.current?.focus({preventScroll:true});
    if (body.current) body.current.scrollTop=0;
  }, [receipt,history]);
  function close() { alive.current=false;work.current=null;onClose(); }
  function requestClose() {
    if (!receipt && items.some(row=>row.handle.current?.preview) && !confirmClose) {
      setConfirmClose(true); return;
    }
    close();
  }
  function cancel() {
    const token=work.current;
    work.current=null;
    token?.active?.handle.current?.cancel();
    setRunning(null);setNotice(l('cancelled','Preview cancelled.'));
  }
  function chooseGoal(value) {
    if (busy || value === goal) return;
    if (dirty.current || items.some(row=>row.handle.current?.preview)) { setConfirm(value);return; }
    replaceGoal(value);
  }
  function replaceGoal(value) {
    dirty.current=false;
    setReview([]);setFailedIds([]);setNotice('');setConfirm(null);setConfirmClose(false);setGoal(value);
  }
  function select(ids) { setSelection(ids);setFailedIds(prev=>prev.filter(id=>ids.includes(id)));setNotice(''); }
  async function previewRows(targets, retry=false) {
    if (!targets.length || work.current || committing.current || !current() || confirm) return;
    const token = {};
    work.current=token;setNotice('');
    let first=null,failed=null;
    const targetIds=new Set(targets.map(r=>r.id));
    setFailedIds(prev=>prev.filter(id=>!targetIds.has(id)));
    try {
      for (const [index,row] of targets.entries()) {
        if (work.current !== token || !current()) return;
        token.active=row;
        setRunning({at:index+1,total:targets.length,id:row.id});
        let ok=false;
        try {
          if (valid(row) && row.handle.current?.canPreview && !unavailable(row)) ok=await row.handle.current.generate(retry);
        } catch (_) { /* a row reports its own validation issue */ }
        if (work.current !== token || !alive.current) return;
        if (!ok) { failed ||= row; setFailedIds(prev=>prev.includes(row.id) ? prev : [...prev,row.id]); }
        else first ||= row;
      }
      if (failed) setNotice(l('review_failed','Some previews need attention. Retry them or leave those resources out. Nothing has been saved.'));
      if (first) setReview(previous=>Array.from(new Set([...previous,first.id])));
      show(failed || first);
    } finally {
      if (work.current === token) { work.current=null;setRunning(null); }
    }
  }
  function save() {
    if (!canSave || committing.current || work.current || !current()) return;
    let pairs;
    try { pairs = selected.map(row=>({source:row.source,copy:row.handle.current?.reviewedCopy()})); }
    catch (_) { setNotice(l('check_preview','Check the preview before saving.'));return; }
    if (pairs.some(({copy})=>!copy?.id)) {setNotice(stale);return;}
    const copies = link ? api.linkDirections(pairs) : pairs.map(p=>p.copy);
    const ids=new Set(copies.map(item=>String(item.id)));
    const safe = records=>ids.size === copies.length && !records.some(row=>row && ids.has(String(row.id))) &&
      selected.every(row=>unchanged(row,records));
    if (!safe(getCurrent().history)) {setNotice(stale);return;}
    committing.current=true;
    setHistory(previous=>current() && safe(previous) ? [...previous,...copies] : previous);
    setRelinkedCount(link ? relinkTargets.length : 0);
    setNotice('');setReceipt(copies);
  }
  const kind = type => ({
    analysis:ui('common.analysis','Analyzed Source Text'), simplified:ui('common.adapted_text','Adapted Text'),
    quiz:l('quiz_name','Quiz'), glossary:l('glossary_name','Glossary'), math:l('math_name','Math practice'),
    'sentence-frames':l('frames_name','Writing supports'), 'note-taking':l('notes_name','Guided Notes'),
    outline:l('outline_name','Outline'), directions:l('directions_name','Clear Directions'),
    'anchor-chart':l('chart_name','Anchor chart'), 'concept-sort':l('sort_name','Concept sort'), faq:l('faq_name','FAQ')
  })[type];
  const live = current();
  const primary = 'max-w-full min-h-11 rounded-xl bg-indigo-700 px-4 py-2 text-sm font-bold text-white hover:bg-indigo-800 disabled:opacity-50';
  const secondary = 'max-w-full min-h-11 rounded-lg px-2 py-1 text-sm font-semibold text-indigo-800 hover:underline disabled:opacity-50';
  const canLink = selected.some(row=>row.source.type==='directions') && selected.length>1;
  const directionsRow = canLink ? selected.find(row=>row.source.type==='directions') : null;
  const relinkTargets = directionsRow ? api.relinkPreview(directionsRow.source, selected.filter(r=>r!==directionsRow).map(r=>r.source)) : [];
  const failedRows = selected.filter(row=>failedIds.includes(row.id) && !row.handle.current?.preview && row.handle.current?.canPreview && !unavailable(row));
  const previewedIds = selected.filter(row=>row.handle.current?.preview).map(row=>row.id);
  const allPreviewsOpen = previewedIds.length > 0 && previewedIds.every(id=>review.includes(id));
  const pendingSave = selected.filter(row=>row.handle.current?.preview && !row.handle.current?.canSave).length;
  return <dialog ref={dialog} data-lesson-adjustments className="no-print rounded-2xl border border-slate-300 bg-white p-0 text-start text-sm text-slate-900 shadow-xl"
    aria-modal="true" aria-labelledby={titleId} onKeyDown={e=>{if (e.key === 'Escape') { e.stopPropagation(); if (confirm) { e.preventDefault(); setConfirm(null); } else if (confirmClose) { e.preventDefault(); close(); } else if (!receipt && items.some(row=>row.handle.current?.preview)) { e.preventDefault(); setConfirmClose(true); } }}}
    onCancel={e=>{e.preventDefault(); if (confirm) setConfirm(null); else requestClose();}}
    style={{width:'min(52rem,calc(100vw - 1rem))',maxWidth:'none',maxHeight:'calc(100dvh - 1rem)',margin:'auto',overflowWrap:'anywhere'}}>
    <style>{`
      [data-lesson-adjustments] article {scroll-margin-block-start:.75rem}
      [data-lesson-adjustments]::backdrop{background:rgba(15,23,42,.5)}
      [data-lesson-adjustments] :is(summary, label, select, button, input){max-inline-size:100%;min-inline-size:0;white-space:normal;overflow-wrap:anywhere}
      [data-lesson-adjustments] :focus-visible{outline:3px solid #4f46e5;outline-offset:2px}
      @media (max-width:480px){[data-lesson-adjustments] :is(.px-4,.px-3,.p-4,.p-3){padding-inline:8px}}
    `}</style>
    <div className="flex min-h-0 min-w-0 flex-col" style={{maxHeight:'min(92dvh,60rem)'}}>
      <header className="flex shrink-0 min-w-0 items-center justify-between gap-2 border-b border-slate-200 px-4 py-2">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-indigo-800">✦ AlloBot</p>
          <h2 ref={title} id={titleId} tabIndex={-1} className="text-lg font-bold leading-tight">
            {receipt ? l('lesson_saved','New resources saved') : l('plan_title','Suggestions for this lesson')}
          </h2>
        </div>
        <button type="button" className={secondary} data-lesson-close onClick={requestClose}>{ui('common.close','Close')}</button>
      </header>
      <div ref={body} className="min-h-0 min-w-0 flex-1 overflow-y-auto bg-slate-50 p-4" style={{overscrollBehavior:'contain'}}>
        {!live ? <p role="alert">{stale}</p> : receipt ? <div className="space-y-2" data-lesson-saved>
          <p role="status">{receipt.length === 1 ? l('one_saved','Saved a new copy. The original is still in your lesson.')
            : l('copies_saved','Saved {n} new resources. The originals are still in your lesson.',{n:receipt.length})}</p>
          {relinkedCount > 0 && <p className="text-xs font-medium text-teal-900" data-lesson-relinked>
            {l('relinked_saved','Updated {n} matching activity links in the new directions copy.',{n:relinkedCount})}
          </p>}
          {receipt.map(copy=><div key={copy.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-teal-300 bg-white px-3 py-1">
            <bdi className="min-w-0 font-semibold">{copy.title}</bdi>
            <button type="button" data-open-copy={copy.type} className={secondary}
              aria-label={l('open','Open new copy') + ': ' + (copy.title || kind(copy.type))} onClick={()=>{
              const saved = getCurrent().history.find(item=>item?.id === copy.id && item.type === copy.type);
              if (current() && saved) {close();onOpen(saved);}
            }}>{l('open','Open new copy')}</button>
          </div>)}
        </div> : !items.length ? <p role="status">{l('no_matches','No supported materials matched this selection. Open a saved teacher resource and try again.')}</p>
        : <>
          <p className="mb-3 text-slate-700">{l('scope_help','Choose the resources to preview. Suggestions use the lesson materials only. You decide what to save.')}</p>
          <AdjustmentGoal value={goal} onChange={chooseGoal} l={l} disabled={busy}/>
          {items.length > 1 && <p className="mt-1 text-sm leading-relaxed text-indigo-950" data-lesson-rationale>
            {goal === 'guide' ? l('plan_guide','Model the first step, then offer hints for practice. Check that examples in one resource don’t give away answers in another.')
              : goal === 'independence' ? l('plan_independent','Reduce prompts across activities while keeping the goals and key terms visible. Leave students room to choose their own method.')
              : goal === 'extend' ? l('plan_extend','Ask for evidence or a second method. Check that each activity deepens the same learning goal.')
              : l('plan_access','Use consistent terms across resources. Make the wording easier to follow while keeping the same reasoning and evidence requirements.')}
          </p>}
          {confirm && <div role="alert" className="mt-2 rounded-lg border border-amber-300 bg-amber-50 p-3">
            <p>{l('change_goal','A new goal will replace your edits and previews in this review. Saved resources will stay unchanged.')}</p>
            <button type="button" data-goal-accept className={primary} onClick={()=>replaceGoal(confirm)}>{l('switch','Use new goal')}</button>
            <button type="button" data-goal-keep className={secondary} onClick={()=>setConfirm(null)}>{l('keep_mine','Keep my settings')}</button>
          </div>}
          {confirmClose && <div role="alert" data-close-confirm className="mt-2 rounded-lg border border-amber-300 bg-amber-50 p-3">
            <p>{l('unsaved_close','You have unsaved previews. Close without saving?')}</p>
            <button type="button" data-close-accept className={primary} onClick={close}>{l('close_discard','Close without saving')}</button>
            <button type="button" data-close-keep className={secondary} onClick={()=>setConfirmClose(false)}>{l('keep_reviewing','Keep reviewing')}</button>
          </div>}
          {request.ids?.length > items.length && <p role="status" className="my-2">{l('some_skipped','Only eligible, saved materials from this unit are shown.')}</p>}
          <div className="my-1 flex flex-wrap gap-x-1">
            {canAsk && <button type="button" className={secondary} data-lesson-all disabled={busy || !!confirm}
              onClick={()=>select(items.filter(row=>!unavailable(row)).map(row=>row.id))}>{l('select_available','Select available')}</button>}
            <button type="button" className={secondary} data-lesson-local disabled={busy || !!confirm}
              onClick={()=>select(items.filter(row=>!needsAI(row)).map(row=>row.id))}>{l('only_local','Only changes without AI')}</button>
            <button type="button" className={secondary} data-lesson-none disabled={busy || !!confirm || !selection.length}
              onClick={()=>select([])}>{l('none','Clear selection')}</button>
            {previewedIds.length > 1 && <button type="button" className={secondary} data-lesson-toggle-previews
              disabled={busy || !!confirm}
              onClick={()=>setReview(allPreviewsOpen ? [] : previewedIds)}>
              {allPreviewsOpen ? l('collapse_previews','Collapse all previews') : l('expand_previews','Expand all previews')}
            </button>}
          </div>
          <div className="space-y-3">
            {items.map(row=>{
              const {source,suggestion,id,handle}=row;
              const checked=selection.includes(id), controller=handle.current;
              const visible=review.includes(id), same=unchanged(row,history);
              const target = source.title || source.data?.main || source.data?.title;
              const subject=kind(source.type);
              const batch={suggestion,handle,refresh,subject,isCurrent:()=>valid(row),ensure:props.ensure,
                reviewOpen:visible,retry:()=>previewRows([row],true)};
              const rowBusy = running?.id === id;
              return <article key={id} ref={row.card} data-lesson-row={source.type} tabIndex={-1} aria-busy={rowBusy || undefined}
                className={'min-w-0 rounded-xl border bg-white pb-1 text-start '+(checked ? 'border-indigo-300' : 'border-slate-300')}>
                <div className="px-3 pt-2">
                  <label className="flex min-h-11 min-w-0 cursor-pointer items-center gap-2">
                    <input type="checkbox" className="h-5 w-5 shrink-0 accent-indigo-700" data-lesson-select checked={checked} disabled={busy || !!confirm}
                      onChange={()=>select(toggle(selection,id))}/>
                    <span className="min-w-0 flex-1"><b className="block text-base">{subject}</b>
                      {typeof target === 'string' && target !== subject && <bdi className="block text-sm">{target}</bdi>}</span>
                    <span className={'max-w-[40%] text-xs font-semibold '+(rowBusy ? 'text-amber-800' : needsAI(row) ? 'text-indigo-900' : 'text-teal-800')}>
                      {rowBusy ? l('preparing_row','Preparing preview…') : controller?.preview ? l('preview_ready','Preview ready') : needsAI(row) ? l('ai_tag','AI preview') : l('local_tag','No AI needed')}
                    </span>
                  </label>
                  {suggestion.facts && <p className="mt-1 text-xs font-medium text-slate-600">{suggestion.facts}</p>}
                  <p data-adjust-why className="my-1 text-slate-800"><b>{l('why','Why this may help')}</b> · {suggestion.why}</p>
                  {!same && <p role="alert">{stale}</p>}
                  {!checked && unavailable(row) && <p className="mb-2 text-xs">{l('needs_ai','These settings need AI for a preview. You can review them here.')}</p>}
                </div>
                <fieldset key={goal} disabled={busy || !!confirm || !same} hidden={!checked} className="m-0 min-w-0 border-0 p-0"
                  aria-label={subject} onChangeCapture={()=>{dirty.current=true;}}>
                  {row.reading ? <LessonReadingEditor {...props} batch={batch} resource={source} l={l} ui={ui}/>
                    : <ResourceAdjustmentEditor {...props} entries={row.entries} resource={source} batch={batch} l={l} ui={ui}
                      language={getLanguage(source)} companionLanguage={getCompanion(source)} open={checked}/>}
                  <div className="flex flex-wrap items-center gap-2 px-3">
                    {controller?.preview ? <button type="button" data-lesson-compare className={secondary} aria-expanded={visible}
                      aria-label={(visible ? l('hide_preview','Hide preview') : l('compare','Compare versions')) + ': ' + subject}
                      onClick={()=>setReview(toggle(review,id))}>{visible ? l('hide_preview','Hide preview') : l('compare','Compare versions')}</button>
                      : <button type="button" data-lesson-one className={secondary} disabled={!controller?.canPreview || unavailable(row)}
                          aria-label={l('one_preview','Preview this resource') + ': ' + subject}
                          onClick={()=>previewRows([row])}>{l('one_preview','Preview this resource')}</button>}
                    {controller?.preview && !controller.canSave && <span className="text-sm font-semibold">{l('check_preview','Check the preview before saving.')}</span>}
                  </div>
                </fieldset>
              </article>;
            })}
          </div>
          {canLink && <label className="mt-3 flex min-h-11 items-start gap-2 rounded-lg border border-slate-300 bg-white p-3">
            <input type="checkbox" className="mt-1 h-5 w-5 shrink-0 accent-indigo-700" data-lesson-link checked={link}
              disabled={busy || !!confirm} onChange={e=>setLink(e.target.checked)}/>
            <span className="min-w-0">
              {l('link_copies','In the new directions, link to the new copies of matching activities. Keep existing links for other activities and changed formats.')}
              <span className="mt-1 block text-xs font-medium text-indigo-900" data-relink-preview>
                {relinkTargets.length
                  ? <bdi>{l('relink_targets','Will relink: {items}',{items:relinkTargets.map(s=>s.title || kind(s.type)).join(', ')})}</bdi>
                  : l('relink_none','No other selected activities are linked from these directions.')}
              </span>
            </span>
          </label>}
          <p className="my-3 text-xs text-slate-700">{l('one_copy','Save a separate copy. Universal Settings, the original, assignments and student work stay unchanged.')}</p>
        </>}
      </div>
      {!receipt && live && !!items.length && <footer className="flex shrink-0 max-h-[36dvh] min-w-0 flex-wrap items-center justify-between gap-2 overflow-y-auto border-t border-slate-200 bg-white px-4 py-2">
        <div className="min-w-0 flex-1" role="status" aria-live="polite" data-lesson-status>
          <p className="font-semibold">{busy ? l('preparing_count','Preparing {at} of {total}',running)
            : l('count','{selected} of {total} selected',{selected:selected.length,total:items.length})}</p>
          {notice && <p>{notice}</p>}
          {!busy && !!aiCount && <p className="text-xs">{l('ai_count','Resources using AI for this preview · {n}',{n:aiCount})}</p>}
          {!busy && !notice && !canSave && !ready.length && selected.length > 0 && !canAsk && selected.every(unavailable) &&
            <p className="text-xs font-medium text-amber-900" data-offline-ai-hint>{l('all_need_ai','Selected resources need AI for a preview. Turn on AI or select a resource marked No AI needed.')}</p>}
          {!busy && !notice && !canSave && !!(pendingSave || (waiting.length>ready.length && (canAsk || !selected.every(unavailable)))) &&
            <p className="text-xs">{l('pending_changes','Edit or uncheck items that cannot be saved yet.')}</p>}
        </div>
        {!busy && !confirm && failedRows.length > 0 && <button className={secondary} type="button" data-lesson-retry-failed
          onClick={()=>previewRows(failedRows,true)}>{l('retry_failed','Retry failed · {n}',{n:failedRows.length})}</button>}
        {busy ? <button className={secondary} type="button" data-lesson-cancel onClick={cancel}>{l('cancel','Cancel preview')}</button>
          : canSave ? <button className={primary} type="button" data-lesson-save onClick={save}>
            {selected.length === 1 ? l('save', 'Save as new resource') : l('save_many','Save new copies · {n}',{n:selected.length})}</button>
          : <button className={primary} type="button" data-lesson-preview disabled={!ready.length || !!confirm} onClick={()=>previewRows(ready)}>
            {l('preview_many','Preview changes · {n}',{n:ready.length})}</button>}
      </footer>}
    </div>
  </dialog>;
}
ResourceContext.LessonAdjustmentReview = LessonAdjustmentReview;
