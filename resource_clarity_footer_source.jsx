// One scan for the check and for "Draft descriptions": same images, same rule.
// Glossary, Word Sounds and Concept Sort keep the description in imageAlt, quiz questions in imageAltText.
const _RCF_ALT_KEYS = ['altText', 'alt', 'imageAlt', 'imageAltText', 'iconAlt'];
const _rcfHasAlt = item => _RCF_ALT_KEYS.some(key => typeof item[key] === 'string' && item[key].trim());
const _rcfDecorative = item => item.decorative === true || item.iconDecorative === true || item.imageDecorative === true;
const _rcfImageField = item => typeof item.imageUrl === 'string' ? 'imageUrl' : typeof item.image === 'string' ? 'image' : typeof item.iconUrl === 'string' ? 'iconUrl' : '';
function _rcfScanImages(resource) {
  const out = { images: 0, missing: [], stale: 0, partial: false };
  const stack = [[resource?.data, ['data']]], seen = new Set();
  let visited = 0;
  while (stack.length && visited < 3000) {
    const [item, path] = stack.pop();
    if (!item || typeof item !== 'object' || seen.has(item)) continue;
    seen.add(item); visited++;
    const field = _rcfImageField(item), image = field ? item[field] : '';
    if (image && !_rcfDecorative(item)) {
      out.images++;
      const altHash = item.altHash || item.imageAltHash;
      if (!_rcfHasAlt(item)) out.missing.push({ path, field, image });
      else if (altHash && typeof window.AlloModules?.AltText?.hashImage === 'function' && window.AlloModules.AltText.hashImage(image) !== altHash) out.stale++;
    }
    for (const key of Object.keys(item)) if (item[key] && typeof item[key] === 'object') stack.push([item[key], path.concat(Array.isArray(item) ? Number(key) : key)]);
  }
  out.partial = stack.length > 0;
  return out;
}
const _rcfGet = (root, path) => path.reduce((node, key) => (node == null ? node : node[key]), root);
const _rcfSet = (root, path, value) => {
  if (!path.length) return value;
  const [key, ...rest] = path;
  const copy = Array.isArray(root) ? root.slice() : { ...root };
  copy[key] = _rcfSet(root[key], rest, value);
  return copy;
};
// The nearby words that say what the picture is for.
function _rcfImageContext(owner, resource) {
  const pick = keys => keys.map(key => owner[key]).find(value => typeof value === 'string' && value.trim()) || '';
  const name = pick(['term', 'word', 'title', 'label', 'name', 'content', 'event', 'question', 'heading']);
  const detail = pick(['caption', 'def', 'definition', 'description', 'text', 'imagePrompt', 'imagenPrompt', 'prompt']);
  return ([name, detail].filter(Boolean).join(': ') || String(resource?.title || '')).slice(0, 600);
}
// Each schema keeps its description in its own fields.
function _rcfAltFields(type, target, owner, result, hash) {
  const decorative = result.decorative === true, alt = decorative ? '' : String(result.alt || '').trim();
  if (target.field === 'iconUrl') return { iconAlt: alt, iconAltSource: result.source, iconDecorative: decorative };
  if (['glossary', 'word-sounds', 'concept-sort'].includes(type)) return { imageAlt: alt, imageAltSource: result.source, imageDecorative: decorative, imageAltHash: hash };
  if (type === 'quiz' && target.field === 'imageUrl') return { imageAltText: alt, imageAltSource: result.source, imageDecorative: decorative, imageAltHash: hash };
  const key = type === 'timeline' || target.path.includes('panels') || 'alt' in owner ? 'alt' : 'altText';
  return { [key]: alt, altSource: result.source, decorative, altHash: hash };
}
// Drafts a description for each image that has none. Never replaces one that exists.
async function draftMissingImageDescriptions(resource, deps) {
  const { onUpdateResource, instanceId, language, signal, onProgress } = deps || {};
  const svc = typeof window !== 'undefined' ? window.AlloModules?.AltText : null;
  const targets = _rcfScanImages(resource).missing;
  const summary = { total: targets.length, drafted: 0, fromText: 0, decorative: 0, failed: 0, stopped: false };
  if (!svc || typeof svc.draftAlts !== 'function' || typeof onUpdateResource !== 'function') { summary.failed = targets.length; return summary; }
  for (let i = 0; i < targets.length; i++) {
    if (signal?.aborted) { summary.stopped = true; break; }
    onProgress?.(i, targets.length);
    const target = targets[i], owner = _rcfGet(resource, target.path);
    let result = null;
    try {
      [result] = await svc.draftAlts([{ id: 0, dataUrl: target.image, context: _rcfImageContext(owner || {}, resource) }],
        { language, callGeminiVision: typeof window.callGeminiVision === 'function' ? window.callGeminiVision : null, signal });
    } catch (_) {}
    if (signal?.aborted) { summary.stopped = true; break; }
    if (!result || (result.decorative !== true && !String(result.alt || '').trim())) { summary.failed++; continue; }
    const hash = typeof svc.hashImage === 'function' ? svc.hashImage(target.image) : '';
    const saved = onUpdateResource(resource.id, current => {
      const live = _rcfGet(current, target.path);
      // Skip when the image changed or someone described it while the draft was running.
      if (!live || typeof live !== 'object' || live[target.field] !== target.image || _rcfHasAlt(live) || _rcfDecorative(live)) return current;
      const fields = _rcfAltFields(current.type, target, live, result, hash);
      let next = _rcfSet(current, target.path, { ...live, ...fields });
      if (current.type === 'word-sounds' && Array.isArray(current.wsPreloadedWords)) {
        next = { ...next, wsPreloadedWords: current.wsPreloadedWords.map(word => (word && word.image === target.image && !_rcfHasAlt(word) && !_rcfDecorative(word) ? { ...word, ...fields } : word)) };
      }
      return next;
    }, instanceId ? { instanceId } : undefined);
    if (!saved) summary.failed++;
    else if (result.decorative === true) summary.decorative++;
    else { summary.drafted++; if (result.source !== 'vision') summary.fromText++; }
  }
  onProgress?.(summary.stopped ? summary.drafted + summary.decorative + summary.failed : targets.length, targets.length);
  return summary;
}

function _ensureResourceContextA11yCss() {
  if (typeof document === 'undefined' || !document.head || document.getElementById('allo-resource-context-a11y-css')) return document.getElementById('allo-resource-context-a11y-css');
  try {
    const st = document.createElement('style');
    st.id = 'allo-resource-context-a11y-css';
    st.textContent = [
      ':is([data-resource-clarity-footer],[data-help-key="topic_seed_notice"],[data-help-key="word_list_seed_notice"],[data-evidence-shelf]) :is(button,a,input,select,textarea,summary,[tabindex]):focus-visible{outline:3px solid #4338ca!important;outline-offset:2px!important}',
      '@media (prefers-reduced-motion: reduce){:is([data-resource-clarity-footer],[data-help-key="topic_seed_notice"],[data-help-key="word_list_seed_notice"],[data-evidence-shelf]),:is([data-resource-clarity-footer],[data-help-key="topic_seed_notice"],[data-help-key="word_list_seed_notice"],[data-evidence-shelf]) *{animation-duration:0.01ms!important;animation-iteration-count:1!important;transition-duration:0.01ms!important;scroll-behavior:auto!important}}',
      '@media (forced-colors: active){:is([data-resource-clarity-footer],[data-help-key="topic_seed_notice"],[data-help-key="word_list_seed_notice"],[data-evidence-shelf]){background:Canvas!important;color:CanvasText!important;border-color:CanvasText!important}:is([data-resource-clarity-footer],[data-help-key="topic_seed_notice"],[data-help-key="word_list_seed_notice"],[data-evidence-shelf]) :is(button,input,select,summary){border:1px solid ButtonText!important;color:ButtonText!important}:is([data-resource-clarity-footer],[data-help-key="topic_seed_notice"],[data-help-key="word_list_seed_notice"],[data-evidence-shelf]) :is(button,a,input,select,textarea,summary,[tabindex]):focus-visible{outline:3px solid Highlight!important;outline-offset:2px!important}:is([data-resource-clarity-footer],[data-help-key="topic_seed_notice"],[data-help-key="word_list_seed_notice"],[data-evidence-shelf]) :is([aria-current="true"],[aria-current="step"],[aria-pressed="true"]){background:Highlight!important;color:HighlightText!important;border-color:Highlight!important;forced-color-adjust:none!important}}'
    ].join('\n');
    document.head.appendChild(st);
    return st;
  } catch (_) {
    return null;
  }
}
_ensureResourceContextA11yCss();

function ResourceClarityFooter({ resource, history, index, teacher, sync, hasPrev, hasNext, onNavigate, onSelectResource, hideNavButtons = false, t, onUpdateResource, instanceId = '', language, lessonStudy, onStudyReady, lessonNavigation }) {
  _ensureResourceContextA11yCss();
  React.useEffect(() => {
    if (!onStudyReady) return;
    const items = resource?.type === 'image' ? resource.data?.visualPlan?.panels
      : resource?.type === 'quiz' ? resource.data?.questions : resource?.type === 'sentence-frames' ? resource.data?.items : null;
    const illustratedReading = resource?.type === 'simplified' && Array.isArray(history) && history.some(row => {
      const panels = row?.type === 'image' && row.data?.visualPlan?.panels;
      return Array.isArray(panels) && panels.some(panel => {
        const points = panel?.explorePoints ?? panel?.explore?.points;
        return Array.isArray(points) && points.some(point => point?.reading?.resourceRef === String(resource.id));
      });
    });
    if (!illustratedReading && (!Array.isArray(items) || !items.some(item => item?.explore || item?.studyKey))) return;
    // The alt-text service normally loads in the background. A linked
    // illustration needs its pixel identity before showing any points.
    const ready = () => {
      if (typeof window.AlloModules?.AltText?.hashImage !== 'function') return false;
      onStudyReady(true);
      return true;
    };
    if (ready()) return;
    const event = 'alloflow:module-registry-changed';
    window.addEventListener(event, ready);
    window.__alloPromoteModule?.('AltTextModule');
    return () => window.removeEventListener(event, ready);
  }, [resource, history, onStudyReady]);
  const studyVisit = !teacher && !sync ? lessonStudy?.visit : null;
  React.useEffect(() => {
    if (studyVisit) return focusLessonStudy(lessonStudy);
  }, [studyVisit]);
  const text = (key, fallback, params) => {
    const value = typeof t === 'function' ? t(key, params) : '';
    let result = typeof value === 'string' && value.trim() && value !== key ? value : fallback;
    Object.keys(params || {}).forEach(key => { result = result.split('{' + key + '}').join(String(params[key])); });
    return result;
  };
  const title = item => String(item?.title || item?.data?.title || item?.type || text('resource_nav.untitled', 'Untitled resource')).trim();
  const list = Array.isArray(history) ? history : [];
  const previous = list[index - 1], next = list[index + 1];
  const canSwitch = !sync && list.length > 1 && typeof onSelectResource === 'function';
  const [switcherOpen, setSwitcherOpen] = React.useState(false);
  const switcherRef = React.useRef(null);
  const switcherBtnRef = React.useRef(null);
  React.useEffect(() => { setSwitcherOpen(false); }, [resource?.id]);
  React.useEffect(() => {
    if (!switcherOpen) return undefined;
    const onPointerDown = (event) => {
      if (switcherRef.current && !switcherRef.current.contains(event.target)) setSwitcherOpen(false);
    };
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        setSwitcherOpen(false);
        switcherBtnRef.current?.focus();
      }
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [switcherOpen]);
  const focusResourceTarget = () => {
    requestAnimationFrame(() => requestAnimationFrame(() => { const heading=document.getElementById('alloflow-resource-heading'); const target=heading?.getClientRects().length ? heading : document.getElementById('allo-resource'); target?.focus(); }));
  };
  const route = lessonNavigation && !teacher && !sync && !hideNavButtons && lessonRouteFor(list, index, lessonNavigation);
  const backTo = studyVisit && lessonStudy.returnTo;
  const returnLabel = backTo?.type === 'quiz' ? text('visual_panel.ui.return_question', 'Return to question')
    : backTo?.type === 'sentence-frames' ? text('visual_panel.ui.return_draft', 'Return to writing')
    : text('visual_panel.ui.return_diagram', 'Return to diagram');
  const navigate = direction => {
    if (sync || direction === 'prev' && !hasPrev || direction === 'next' && !hasNext) return;
    setSwitcherOpen(false);
    onNavigate(direction);
    focusResourceTarget();
  };
  const selectFromSwitcher = (item) => {
    setSwitcherOpen(false);
    if (sync || !item || typeof onSelectResource !== 'function') return;
    onSelectResource(item);
    focusResourceTarget();
  };
  const issues = [];
  const scan = _rcfScanImages(resource), missing = scan.missing.length, stale = scan.stale;
  // "Draft descriptions": one AI call per image, started only by the teacher.
  const [draft, setDraft] = React.useState({ forId: null, busy: false, done: 0, total: 0, note: '' });
  const draftRun = React.useRef(null);
  React.useEffect(() => () => { try { draftRun.current?.abort(); } catch (_) {} }, []);
  const draftHere = draft.forId === resource?.id ? draft : { busy: false, done: 0, total: 0, note: '' };
  const canDraft = !!teacher && !sync && typeof onUpdateResource === 'function' && typeof window !== 'undefined' && typeof window.AlloModules?.AltText?.draftAlts === 'function';
  const runDraft = async () => {
    if (draftRun.current || !resource) return;
    const controller = typeof AbortController !== 'undefined' ? new AbortController() : { signal: null, abort() {} };
    draftRun.current = controller;
    const forId = resource.id;
    setDraft({ forId, busy: true, done: 0, total: missing, note: '' });
    let summary;
    try {
      summary = await draftMissingImageDescriptions(resource, { onUpdateResource, instanceId, language, signal: controller.signal,
        onProgress: (done, total) => setDraft(previous => (previous.forId === forId ? { ...previous, done, total } : previous)) });
    } catch (_) { summary = { total: missing, drafted: 0, fromText: 0, decorative: 0, failed: missing, stopped: false }; }
    if (draftRun.current === controller) draftRun.current = null;
    const parts = [];
    if (summary.drafted) parts.push(text(summary.drafted === 1 ? 'resource_check.draft_done_one' : 'resource_check.draft_done', summary.drafted === 1 ? '1 description drafted by AI. Read it before sharing.' : '{count} descriptions drafted by AI. Read them before sharing.', { count: summary.drafted }));
    if (summary.fromText) parts.push(text('resource_check.draft_from_text', '{count} written from the nearby text, because the picture could not be read.', { count: summary.fromText }));
    if (summary.decorative) parts.push(text('resource_check.draft_decorative', '{count} marked decorative.', { count: summary.decorative }));
    if (summary.failed) parts.push(text('resource_check.draft_failed', '{count} could not be drafted.', { count: summary.failed }));
    if (summary.stopped) parts.push(text('resource_check.draft_stopped', 'Stopped.'));
    setDraft(previous => (previous.forId === forId ? { forId, busy: false, done: 0, total: 0, note: parts.join(' ') } : previous));
  };
  if (missing) issues.push(text(missing===1?'resource_check.missing_image':'resource_check.missing_images', missing===1?'1 informative image needs a description.':'{count} informative images need descriptions.', { count: missing }));
  if (stale) issues.push(text(stale===1?'resource_check.stale_image':'resource_check.stale_images', stale===1?'1 image description needs review after an image change.':'{count} image descriptions need review after an image change.', { count: stale }));
  if (scan.partial) issues.push(text('resource_check.partial_scan', 'This large resource was only partly checked. Review the remaining content.'));
  const scope = resource?.data?.feedback?.sourceScope;
  if (resource?.type === 'note-taking' && resource.data?.feedback && scope?.status !== 'full') issues.push(text('resource_check.notes_scope', 'Saved notes feedback did not record full-source coverage. Review its source scope.'));
  if (resource?.type === 'timeline') {
    const items = Array.isArray(resource.data) ? resource.data : Array.isArray(resource.data?.items) ? resource.data.items : [];
    const unchecked = items.filter(item => typeof item?.verification?.factual !== 'boolean' || typeof item?.verification?.position !== 'boolean').length;
    const flagged = items.filter(item => item?.verification?.factual === false || item?.verification?.position === false).length;
    if (unchecked) issues.push(text(unchecked===1?'resource_check.timeline_one_unchecked':'resource_check.timeline_unchecked',unchecked===1?'1 timeline item has no saved AI review.':'{count} timeline items have no saved AI review.', { count: unchecked }));
    if (flagged) issues.push(text('resource_check.timeline_flagged', 'AI flagged {count} timeline items for review.', { count: flagged }));
    if (resource?.data?.research?.hasGrounding === false) issues.push(text('resource_check.timeline_ungrounded', 'This topic timeline was drafted without grounded web sources. Verify dates and facts before sharing.'));
  }
  if (resource?.type === 'simplified' || resource?.type === 'same-text-supported') {
    if (Number.isFinite(resource?.levelCheck?.checkedChars) && Number.isFinite(resource?.levelCheck?.totalChars) && resource.levelCheck.checkedChars < resource.levelCheck.totalChars) {
      issues.push(text('resource_check.simplified_level_partial', 'Reading-level check only reviewed {checked} of {total} characters. Review the rest of the passage.', { checked: resource.levelCheck.checkedChars, total: resource.levelCheck.totalChars }));
    }
    if (Number.isFinite(resource?.alignmentCheck?.checkedChars) && Number.isFinite(resource?.alignmentCheck?.totalChars) && resource.alignmentCheck.checkedChars < resource.alignmentCheck.totalChars) {
      issues.push(text('resource_check.simplified_rigor_partial', 'Rigor alignment check only reviewed {checked} of {total} characters. Review the rest of the passage.', { checked: resource.alignmentCheck.checkedChars, total: resource.alignmentCheck.totalChars }));
    }
  }
  if (resource?.type === 'math' && resource?.data?._verification?.reviewRequired === true) {
    issues.push(text('resource_check.math_review_required', 'This math set was edited and needs teacher review before sharing.'));
  }
  if (resource?.type === 'glossary') {
    const rawGlossary = resource.data;
    const terms = Array.isArray(rawGlossary) ? rawGlossary : (Array.isArray(rawGlossary?.terms) ? rawGlossary.terms : Array.isArray(rawGlossary?.items) ? rawGlossary.items : []);
    const activeTerms = terms.filter(entry => entry && typeof entry === 'object' && entry.isSelected !== false && entry.selected !== false);
    const missingDef = activeTerms.filter(entry => !String(entry.def || entry.definition || entry.meaning || '').trim()).length;
    if (missingDef) issues.push(text(missingDef === 1 ? 'resource_check.glossary_one_missing_def' : 'resource_check.glossary_missing_defs', missingDef === 1 ? '1 glossary term is missing a definition.' : '{count} glossary terms are missing definitions.', { count: missingDef }));
    const AD = typeof window !== 'undefined' ? window.AlloDictionary : null;
    if (AD && typeof AD.getCached === 'function') {
      const unmatched = activeTerms.filter(entry => {
        const word = String(entry.term || entry.word || '').trim();
        const def = String(entry.def || entry.definition || '').trim();
        if (!word || !def) return false;
        const cached = AD.getCached(word);
        if (!cached) return false;
        const sense = typeof AD.matchPassageSense === 'function' ? AD.matchPassageSense(cached, def) : (typeof AD.pickSense === 'function' ? AD.pickSense(cached, def) : null);
        return !sense || !sense.definition || (typeof sense.score === 'number' && sense.score <= 0);
      }).length;
      if (unmatched) issues.push(text(unmatched === 1 ? 'resource_check.glossary_one_unmatched_sense' : 'resource_check.glossary_unmatched_senses', unmatched === 1 ? '1 glossary term has a dictionary entry that did not match the lesson meaning. Review it before sharing.' : '{count} glossary terms have dictionary entries that did not match the lesson meaning. Review them before sharing.', { count: unmatched }));
    }
  }
  const seedKind = resource?.lessonPath?.seed?.kind;
  if (seedKind === 'topic' || seedKind === 'word-list') {
    issues.push(text('resource_check.non_passage_start', 'Generated without a pasted source passage ({kind} start). Verify factual accuracy before sharing.', { kind: seedKind }));
  }
  // Slim: one row of navigation; checks open above it. Hide is remembered on this device.
  const attention = teacher && issues.length ? text(issues.length===1?'resource_check.one_attention':'resource_check.attention',issues.length===1?'1 check needs attention':'{count} checks need attention', { count: issues.length }) : '';
  let navHidden = false;
  try { navHidden = !sync && localStorage.getItem('alloflow_resource_nav_hidden') === '1'; } catch (_) {}
  const setNavHidden = (event, value) => {
    const footer = event.currentTarget.closest('[data-resource-clarity-footer]');
    try { localStorage.setItem('alloflow_resource_nav_hidden', value ? '1' : '0'); } catch (_) {}
    if (!footer) return;
    footer.querySelector('[data-resource-nav-full]').hidden = value;
    footer.querySelector('[data-resource-nav-mini]').hidden = !value;
    footer.querySelector(value ? '[data-resource-nav-show]' : '[data-resource-nav-hide]')?.focus();
  };
  const button = 'min-h-11 min-w-0 rounded-lg px-2 py-1 text-sm font-bold text-indigo-800 hover:bg-indigo-50 disabled:opacity-50 disabled:cursor-not-allowed focus-visible:ring-2 focus-visible:ring-indigo-600';
  return <div key={resource?.id} data-resource-clarity-footer className="relative shrink-0 border-t border-slate-300 bg-slate-50 px-2 py-1 pe-2 sm:pe-28 no-print">
    <div data-resource-nav-full hidden={navHidden}>
    {route ? <LessonNavigator key={lessonResourceKey(route.current)}
      route={route} navigation={lessonNavigation} history={history} index={index} study={lessonStudy}
      text={text} title={title} hide={e => setNavHidden(e, true)} /> : <>
    <nav aria-label={text('resource_nav.label', 'Resource navigation')}><div data-resource-nav-row className={hideNavButtons && !sync ? 'flex flex-wrap items-center justify-center gap-x-3 gap-y-0.5' : 'grid grid-cols-2 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-x-2 gap-y-0.5'}>
      {(!hideNavButtons || !!sync) && <button type="button" disabled={!hasPrev || !!sync} onClick={() => navigate('prev')} className={button + ' order-2 sm:order-1 text-start truncate'} aria-label={previous ? text('resource_nav.previous_named', 'Previous resource: {title}', { title: title(previous) }) : text('resource_nav.previous', 'Previous resource')}><span aria-hidden="true" data-resource-nav-arrow>‹</span><span aria-hidden="true" dir="auto" data-resource-nav-title>{previous ? title(previous) : text('resource_nav.previous', 'Previous resource')}</span></button>}
      <div className={hideNavButtons && !sync ? 'flex flex-wrap items-center justify-center gap-x-3 text-center min-w-0' : 'order-1 col-span-2 sm:order-2 sm:col-span-1 flex flex-wrap sm:flex-col items-center justify-center gap-x-2 text-center min-w-0'}>
        {backTo && <button type="button" data-study-back={backTo.type} onClick={lessonStudy.back}
          className="min-h-11 min-w-0 max-w-full rounded-lg border border-indigo-300 bg-indigo-50 px-2 py-1 text-sm font-bold text-indigo-900 hover:bg-indigo-100"
          title={returnLabel} style={{ overflowWrap:'anywhere', lineHeight:1.3 }}>
          <span data-back-full="">{returnLabel}</span><span data-back-compact="">{text('common.back', 'Back')}<span className="sr-only">{' · ' + returnLabel}</span></span>
        </button>}
        {canSwitch ? (
          <div ref={switcherRef} className="relative inline-flex items-center">
            <button
              ref={switcherBtnRef}
              type="button"
              data-resource-switcher-btn="true"
              aria-haspopup="menu"
              aria-expanded={switcherOpen}
              aria-label={text('resource_nav.switch_pack_aria', 'Resource {current} of {total}. Jump to another resource in this pack', { current: index >= 0 ? index + 1 : '—', total: list.length })}
              title={text('resource_nav.switch_pack_title', 'Jump to any resource in this pack (Alt+[ / Alt+])')}
              onClick={() => setSwitcherOpen(prev => !prev)}
              className="min-h-11 inline-flex items-center gap-1 rounded-full border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-800 hover:border-indigo-400 hover:bg-indigo-50 hover:text-indigo-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 whitespace-nowrap transition-colors"
            >
              <span>{text('resource_nav.counter', 'Resource {current} of {total}', { current: index >= 0 ? index + 1 : '—', total: list.length })}</span>
              <span aria-hidden="true" className="text-xs opacity-75">{switcherOpen ? '▴' : '▾'}</span>
            </button>
            {switcherOpen && (
              <div
                role="menu"
                data-resource-switcher-menu="true"
                aria-label={text('resource_nav.switcher_menu_aria', 'Resources in this pack')}
                className="absolute bottom-full left-1/2 -translate-x-1/2 z-30 mb-1.5 w-72 max-w-[calc(100vw-2rem)] max-h-[50vh] overflow-y-auto rounded-xl border border-slate-300 bg-white p-1.5 text-start shadow-xl"
              >
                <div className="px-2.5 py-1 text-xs font-bold uppercase tracking-wider text-slate-600 flex items-center justify-between gap-2">
                  <span>{text('resource_nav.pack_jump_label', 'Jump to resource')}</span>
                  <span className="font-mono text-xs font-semibold text-slate-600">Alt+[ / ]</span>
                </div>
                {list.map((item, idx) => {
                  const isCurrent = idx === index || (item?.id != null && item.id === resource?.id);
                  const itemTitle = title(item);
                  const itemType = item?.type ? String(item.type).replace(/[-_]+/g, ' ') : '';
                  return (
                    <button
                      key={item?.id || idx}
                      type="button"
                      role="menuitem"
                      aria-current={isCurrent ? 'true' : undefined}
                      data-resource-switcher-item={idx}
                      data-resource-switcher-current={isCurrent ? 'true' : undefined}
                      onClick={() => selectFromSwitcher(item)}
                      className={'w-full min-h-11 rounded-lg px-2.5 py-2 text-start flex items-center justify-between gap-2 text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 ' + (isCurrent ? 'bg-indigo-50 text-indigo-950 font-bold border border-indigo-200' : 'text-slate-800 hover:bg-slate-100 font-medium')}
                    >
                      <span className="min-w-0 flex-1 truncate">
                        <span className="me-1.5 tabular-nums opacity-60">{idx + 1}.</span>
                        {itemTitle}
                      </span>
                      {itemType && (
                        <span className={'shrink-0 rounded-full px-2 py-0.5 text-xs font-bold uppercase tracking-wide ' + (isCurrent ? 'bg-indigo-700 text-white' : 'bg-slate-200/80 text-slate-700')}>
                          {itemType}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        ) : ((!hideNavButtons || sync || !teacher || list.length > 1) && (
          <span className="text-xs font-semibold text-slate-700 whitespace-nowrap">{text('resource_nav.counter', 'Resource {current} of {total}', { current: index >= 0 ? index + 1 : '—', total: list.length })}</span>
        ))}
        {teacher && <details data-resource-sharing-check className="text-xs text-slate-900" onKeyDown={e => {
          if (e.key !== 'Escape' || e.defaultPrevented || !e.currentTarget.open || e.isComposing || e.nativeEvent?.isComposing) return;
          e.preventDefault();
          e.stopPropagation();
          e.currentTarget.open = false;
          e.currentTarget.querySelector('summary')?.focus();
        }}>
          <summary className={'min-h-11 inline-flex items-center cursor-pointer rounded px-2 font-semibold focus-visible:ring-2 focus-visible:ring-indigo-600 ' + (attention ? 'text-amber-900' : 'text-slate-700')}>{text('resource_check.title', 'Before sharing')}{attention ? ' · ' + attention : ''}</summary>
          <div className="absolute inset-x-2 bottom-full z-20 mb-1 max-h-[50vh] overflow-auto rounded-lg border border-slate-300 bg-white p-3 text-start text-sm shadow-lg">
            <p className="text-xs text-slate-700">{text('resource_check.scope', 'Checks cover detected image descriptions, partial checks, unreviewed edits, non-passage starts, and saved Notes/Timeline review states. This is not a complete accessibility or accuracy review.')}</p>
            {issues.length ? <ul data-resource-check-issues className="mt-2 list-disc space-y-1 ps-5">{issues.map((issue, i) => <li key={i}>{issue}</li>)}</ul> : <p className="mt-2">{text('resource_check.no_flags', 'No concerns were found by these limited checks.')}</p>}
            {canDraft && (missing > 0 || draftHere.busy) && <div data-resource-draft-descriptions className="mt-2 flex flex-wrap items-center gap-2">
              <button type="button" data-resource-draft-run disabled={draftHere.busy} aria-busy={draftHere.busy || undefined} onClick={runDraft} title={text('resource_check.draft_hint', 'AI writes a description for each image that has none. One AI call per image. Descriptions you wrote are not changed.')} className="min-h-11 rounded-lg border border-indigo-700 bg-indigo-700 px-3 py-2 text-xs font-bold text-white hover:bg-indigo-800 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-700 focus-visible:ring-offset-2">
                {draftHere.busy ? text('resource_check.draft_running', 'Drafting {done} of {total}…', { done: Math.min(draftHere.done + 1, draftHere.total), total: draftHere.total }) : text(missing === 1 ? 'resource_check.draft_one' : 'resource_check.draft_many', missing === 1 ? 'Draft 1 description' : 'Draft {count} descriptions', { count: missing })}
              </button>
              {draftHere.busy && <button type="button" data-resource-draft-stop onClick={() => { try { draftRun.current?.abort(); } catch (_) {} }} className="min-h-11 rounded-lg border border-slate-400 bg-white px-3 py-2 text-xs font-bold text-slate-800 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600">{text('resource_check.draft_stop', 'Stop')}</button>}
            </div>}
            <p role="status" aria-live="polite" data-resource-draft-status className={draftHere.note ? 'mt-2 text-xs font-semibold text-slate-900' : 'sr-only'}>{draftHere.note}</p>
            <p className="mt-2 text-xs text-slate-700">{text('resource_check.manual', 'Preview the student view. Confirm that instructions, linked activities, audio, and sharing settings work for your learners.')}</p>
          </div>
        </details>}
      </div>
      <div className={hideNavButtons && !sync ? 'flex items-center justify-end gap-1' : 'order-3 flex min-w-0 items-center justify-end gap-1'}>
        {(!hideNavButtons || !!sync) && <button type="button" disabled={!hasNext || !!sync} onClick={() => navigate('next')} className={button + ' text-end truncate'} aria-label={next ? text('resource_nav.next_named', 'Next resource: {title}', { title: title(next) }) : text('resource_nav.next', 'Next resource')}><span aria-hidden="true" dir="auto" data-resource-nav-title>{next ? title(next) : text('resource_nav.next', 'Next resource')}</span><span aria-hidden="true" data-resource-nav-arrow>›</span></button>}
        {!sync && <button type="button" data-resource-nav-hide onClick={e => setNavHidden(e, true)} aria-label={text('resource_nav.hide', 'Hide resource navigation')} title={text('resource_nav.hide', 'Hide resource navigation')} className="min-h-11 min-w-11 shrink-0 rounded-lg text-slate-600 hover:bg-slate-200 focus-visible:ring-2 focus-visible:ring-indigo-600"><span aria-hidden="true">⌄</span></button>}
      </div>
    </div></nav>
    {sync && <p role="status" className="mt-1 text-center text-xs text-slate-700">{text('resource_nav.following', 'Following your teacher’s resource. Your teacher controls navigation during this live lesson.')}</p>}
    </>}
    </div>
    {!sync && <div data-resource-nav-mini hidden={!navHidden} className="text-center"><button type="button" data-resource-nav-show onClick={e => setNavHidden(e, false)} className="min-h-11 inline-flex items-center rounded px-3 text-xs font-semibold text-indigo-800 hover:underline focus-visible:ring-2 focus-visible:ring-indigo-600">{text('resource_nav.show', 'Show resource navigation')}{attention ? ' · ' + attention : ''}</button></div>}
  </div>;
}

function ResourceSeedNotice(props) {
  const { isTeacherMode, generatedContent, activeView, t, inputText, history, handleRestoreView, aiCapability, AlloAiSetupNotice, setSourceTopic, setActiveSidebarTab, setWorkspacePane, setShowSourceGen, setExpandedTools, addToast, _alloAiSetupDoorway, isProcessing, handleGenerate, setSourceVocabulary, seedFactCheckId, seedDataSignature, handleCheckSeedFacts } = props;
  const renderSeedFactCheck = (item) => {
      const check = item?.lessonPath?.factCheck;
      const busy = seedFactCheckId === item?.id;
      const claims = Array.isArray(check?.claims) ? check.claims : [];
      const groups = [['incorrect', t('common.seed_check_incorrect') || 'Likely wrong'], ['uncertain', t('common.seed_check_uncertain') || 'Can’t verify'], ['supported', t('common.seed_check_supported') || 'Supported']]
          .map(([verdict, label]) => [verdict, label, claims.filter(c => c.verdict === verdict)]).filter(group => group[2].length);
      return (
          <div data-seed-check className="mt-2">
              <button type="button" data-seed-check-run disabled={busy || !!seedFactCheckId || isProcessing} aria-busy={busy || undefined} onClick={handleCheckSeedFacts} className="min-h-11 rounded-lg border border-sky-700 bg-sky-700 px-3 py-2 text-xs font-bold text-white hover:bg-sky-800 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-700 focus-visible:ring-offset-2">
                  {busy ? (t('common.seed_check_running') || 'Checking the facts…') : claims.length ? (t('common.seed_check_again') || 'Check the facts again') : (t('common.seed_check_run') || 'Check the facts')}
              </button>
              <span role="status" aria-live="polite" className="sr-only">{busy ? (t('common.seed_check_running') || 'Checking the facts…') : ''}</span>
              {claims.length > 0 && (
                  <div data-seed-check-results className="mt-2 rounded-lg border border-sky-200 bg-white p-3 text-slate-900">
                      {check.signature !== seedDataSignature(item.data) && <p data-seed-check-stale className="m-0 mb-2 text-xs font-semibold text-amber-900">{t('common.seed_check_stale') || 'This resource changed after the check. Check again to include your edits.'}</p>}
                      {groups.map(([verdict, label, list]) => (
                          <section key={verdict} data-seed-check-group={verdict} className="mb-2">
                              <h4 className="m-0 text-xs font-bold">{label} ({list.length})</h4>
                              {verdict === 'uncertain' && <p className="m-0 text-xs italic text-slate-700">{t('common.seed_check_insufficient') || 'There is as yet insufficient data for a meaningful answer.'}{' '}<span className="not-italic">{'— '}{t('common.seed_check_insufficient_by') || 'Isaac Asimov, “The Last Question”'}</span></p>}
                              <ul className="m-0 mt-1 list-disc pl-5 text-xs">
                                  {list.map((c, i) => <li key={i}><span className="font-semibold">{c.claim}</span>{c.note ? ' — ' + c.note : ''}</li>)}
                              </ul>
                          </section>
                      ))}
                      <p className="m-0 text-xs text-slate-700">{t('common.seed_check_caveat') || 'AI checked this against its own knowledge, not a source, and it can be wrong too. Use it as a starting point for your review.'}</p>
                  </div>
              )}
          </div>
      );
  };
  return (<>
                {isTeacherMode && generatedContent && activeView === generatedContent.type && generatedContent.lessonPath?.seed?.kind === 'topic' && (
                    <div role="note" data-help-key="topic_seed_notice" className="mb-4 rounded-xl border border-sky-300 bg-sky-50 px-4 py-3 text-sm text-sky-950">
                        {t('common.topic_seed_notice', { topic: generatedContent.lessonPath.seed.text || '' }) || ('Made from the topic "' + (generatedContent.lessonPath.seed.text || '') + '", not from source material. Check the facts before sharing.')}
                        {String(inputText || '').trim() && <span data-seed-source-unused className="block mt-1 text-xs">{t('common.seed_source_unused') || 'Any passage in your source box was not used.'}</span>}
                        <span data-path-less-traveled className="block mt-1 text-xs italic font-semibold">{t('sidebar.path_fork_badge') || 'The path less traveled · experimental'}</span>
                        {renderSeedFactCheck(generatedContent)}
                        {(() => {
                            const seedPath = (Array.isArray(history) ? history : []).filter(item => item && ((item.lessonPath?.seed?.kind === 'topic' && item.lessonPath.seed.text === generatedContent.lessonPath.seed.text) || (item.lessonPath?.seed?.kind === 'word-list' && !!item.lessonPath.seed.topic && item.lessonPath.seed.topic === generatedContent.lessonPath.seed.text))).slice(-12);
                            return seedPath.length > 1 && (
                                <nav data-seed-path aria-label={t('common.seed_path_aria') || 'Resources made from this topic'} className="mt-2">
                                    <span className="text-xs font-semibold">{t('common.seed_path_label') || 'On this path:'}</span>
                                    <ul className="m-0 mt-1 flex list-none flex-wrap gap-2 p-0">
                                        {seedPath.map(item => (
                                            <li key={item.id}>
                                                {item.id === generatedContent.id
                                                    ? <span aria-current="true" className="inline-flex min-h-11 items-center rounded-full border border-sky-700 bg-sky-700 px-3 text-xs font-bold text-white">{item.title || item.type}{' · '}{t('common.seed_path_here') || 'here'}</span>
                                                    : <button type="button" onClick={() => handleRestoreView(item)} className="min-h-11 rounded-full border border-sky-400 bg-white px-3 text-xs font-bold text-sky-900 hover:bg-sky-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-700">{item.title || item.type}</button>}
                                            </li>
                                        ))}
                                    </ul>
                                </nav>
                            );
                        })()}
                        <div className="mt-2 flex flex-wrap gap-2">
                        {!aiCapability.text && <AlloAiSetupNotice t={t} />}
                        <button type="button" data-seed-next="topic" onClick={() => { setSourceTopic(generatedContent.lessonPath.seed.text || ''); setActiveSidebarTab('create'); setWorkspacePane('create'); setShowSourceGen(true); setExpandedTools(prev => prev.includes('source-input') ? prev : ['source-input', ...prev]); addToast(t('common.seed_next_toast') || 'The Road goes ever on and on. Add any details, then write your passage.', 'info'); }} className="min-h-11 rounded-lg border border-sky-400 bg-white px-3 py-2 text-xs font-bold text-sky-900 hover:bg-sky-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-700">{t('common.seed_next_passage_topic') || 'Write a passage on this topic'}</button>
                        {typeof window.__alloRequestSourceStart === 'function' && <button type="button" data-seed-next="words" disabled={!aiCapability.text} title={_alloAiSetupDoorway('text', t).title || undefined} onClick={() => { setActiveSidebarTab('create'); setWorkspacePane('create'); setExpandedTools(prev => prev.includes('source-input') ? prev : ['source-input', ...prev]); window.__alloRequestSourceStart('word-list', { topic: generatedContent.lessonPath.seed.text || '' }); }} className="min-h-11 rounded-lg border border-sky-400 bg-white px-3 py-2 text-xs font-bold text-sky-900 hover:bg-sky-100 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-700">{t('common.seed_next_words_topic') || 'Pick key words for this topic'}</button>}
                        {[['anchor-chart', t('common.seed_also_anchor_chart') || 'Also make an Anchor Chart'], ['concept-sort', t('common.seed_also_concept_sort') || 'Also make a Concept Sort'], ['quiz', t('common.seed_also_quiz') || 'Also make a Quick Quiz'], ['faq', t('common.seed_also_faq') || 'Also make a Study Guide / FAQ'], ['persona', t('common.seed_also_persona') || 'Also find interview candidates'], ['timeline', t('common.seed_also_timeline') || 'Also make a Sequence Builder']].filter(([type]) => type !== generatedContent.type).map(([type, label]) => (
                            <button key={type} type="button" data-seed-sibling={type} disabled={isProcessing || !aiCapability.text} title={_alloAiSetupDoorway('text', t).title || undefined} onClick={() => handleGenerate(type, null, false, null, { seed: { kind: 'topic', text: generatedContent.lessonPath.seed.text || '' } })} className="min-h-11 rounded-lg border border-sky-400 bg-white px-3 py-2 text-xs font-bold text-sky-900 hover:bg-sky-100 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-700">{label}</button>
                        ))}
                        </div>
                    </div>
                )}
                {isTeacherMode && generatedContent && activeView === generatedContent.type && generatedContent.lessonPath?.seed?.kind === 'word-list' && (
                    <div role="note" data-help-key="word_list_seed_notice" className="mb-4 rounded-xl border border-sky-300 bg-sky-50 px-4 py-3 text-sm text-sky-950">
                        {generatedContent.type === 'sentence-frames' ? (t('common.word_list_scaffolds_notice') || 'Made from your word list, not from source material. Check the prompts before sharing.') : generatedContent.type === 'concept-sort' ? (t('common.word_list_sort_notice') || 'Made from your word list, not from source material. Check the categories before sharing.') : generatedContent.type === 'memory-aid' ? (t('common.word_list_memory_aid_notice') || 'Made from your word list, not from source material. Check the memory cues before sharing.') : (t('common.word_list_seed_notice') || 'Made from your word list, not from source material. Check the definitions before sharing.')}
                        {generatedContent.lessonPath.seed.topic && <span data-seed-topic className="block mt-1 text-xs">{t('common.word_list_topic', { topic: generatedContent.lessonPath.seed.topic }) || ('Words for the topic "' + generatedContent.lessonPath.seed.topic + '"')}</span>}
                        {String(inputText || '').trim() && <span data-seed-source-unused className="block mt-1 text-xs">{t('common.seed_source_unused') || 'Any passage in your source box was not used.'}</span>}
                        <span data-path-less-traveled className="block mt-1 text-xs italic font-semibold">{t('sidebar.path_fork_badge') || 'The path less traveled · experimental'}</span>
                        {renderSeedFactCheck(generatedContent)}
                        {generatedContent.type === 'sentence-frames' && (() => {
                            const frames = generatedContent.data || {};
                            const written = (String(frames.text || '') + ' ' + (Array.isArray(frames.items) ? frames.items.map(item => (item && item.text) || '').join(' ') : '')).toLowerCase();
                            const unused = (generatedContent.lessonPath.seed.terms || []).filter(term => !written.includes(String(term).toLowerCase()));
                            return unused.length > 0 && <p data-seed-unused className="mb-0 mt-1 text-xs">{t('common.word_list_unused', { terms: unused.join(', ') }) || ('Not used in a prompt yet: ' + unused.join(', ') + '. These words are still in the word bank.')}</p>;
                        })()}
                        {(() => {
                            const wordKey = JSON.stringify(generatedContent.lessonPath.seed.terms || []);
                            const wordTopic = generatedContent.lessonPath.seed.topic || '';
                            const seedPath = (Array.isArray(history) ? history : []).filter(item => {
                                const seed = item && item.lessonPath?.seed;
                                if (!seed) return false;
                                if (seed.kind === 'word-list' && JSON.stringify(seed.terms || []) === wordKey) return true;
                                return !!wordTopic && ((seed.kind === 'topic' && seed.text === wordTopic) || (seed.kind === 'word-list' && seed.topic === wordTopic));
                            }).slice(-12);
                            return seedPath.length > 1 && (
                                <nav data-seed-path aria-label={wordTopic ? (t('common.seed_path_aria') || 'Resources made from this topic') : (t('common.seed_path_words_aria') || 'Resources made from this word list')} className="mt-2">
                                    <span className="text-xs font-semibold">{t('common.seed_path_label') || 'On this path:'}</span>
                                    <ul className="m-0 mt-1 flex list-none flex-wrap gap-2 p-0">
                                        {seedPath.map(item => (
                                            <li key={item.id}>
                                                {item.id === generatedContent.id
                                                    ? <span aria-current="true" className="inline-flex min-h-11 items-center rounded-full border border-sky-700 bg-sky-700 px-3 text-xs font-bold text-white">{item.title || item.type}{' · '}{t('common.seed_path_here') || 'here'}</span>
                                                    : <button type="button" onClick={() => handleRestoreView(item)} className="min-h-11 rounded-full border border-sky-400 bg-white px-3 text-xs font-bold text-sky-900 hover:bg-sky-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-700">{item.title || item.type}</button>}
                                            </li>
                                        ))}
                                    </ul>
                                </nav>
                            );
                        })()}
                        <div className="mt-2 flex flex-wrap gap-2">
                        {!aiCapability.text && <AlloAiSetupNotice t={t} />}
                        <button type="button" data-seed-next="word-list" onClick={() => { setSourceVocabulary((generatedContent.lessonPath.seed.terms || []).join(', ')); if (generatedContent.lessonPath.seed.topic) setSourceTopic(generatedContent.lessonPath.seed.topic); setActiveSidebarTab('create'); setWorkspacePane('create'); setShowSourceGen(true); setExpandedTools(prev => prev.includes('source-input') ? prev : ['source-input', ...prev]); addToast(t('common.seed_next_toast') || 'The Road goes ever on and on. Add any details, then write your passage.', 'info'); }} className="min-h-11 rounded-lg border border-sky-400 bg-white px-3 py-2 text-xs font-bold text-sky-900 hover:bg-sky-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-700">{t('common.seed_next_passage_words') || 'Write a passage that uses these words'}</button>
                        {[['glossary', t('common.seed_also_glossary_words') || 'Also make a Glossary of these words'], ['concept-sort', t('common.seed_also_concept_sort_words') || 'Also make a Concept Sort with these words'], ['sentence-frames', t('common.seed_also_scaffolds_words') || 'Also make Writing Supports with these words'], ['memory-aid', t('common.seed_also_memory_aid_words') || 'Also make Memory Aids with these words']].filter(([type]) => type !== generatedContent.type).map(([type, label]) => (
                            <button key={type} type="button" data-seed-sibling={'words-' + type} disabled={isProcessing || !aiCapability.text} title={_alloAiSetupDoorway('text', t).title || undefined} onClick={() => handleGenerate(type, null, false, null, { seed: generatedContent.lessonPath.seed })} className="min-h-11 rounded-lg border border-sky-400 bg-white px-3 py-2 text-xs font-bold text-sky-900 hover:bg-sky-100 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-700">{label}</button>
                        ))}
                        </div>
                    </div>
                )}
  </>);
}

const ResourceContext = { ResourceClarityFooter, ResourceSeedNotice, draftMissingImageDescriptions, ensureA11yCss: _ensureResourceContextA11yCss };
