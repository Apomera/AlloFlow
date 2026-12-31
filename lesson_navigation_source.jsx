// Only list text the student deliberately collected. Keep titles and notes
// in their own writing direction even when the controls use a different one.
function EvidenceShelf({ evidence, label, insert, onEmpty }) {
  const [confirm, setConfirm] = React.useState(null);
  const root = React.useRef(null);
  React.useEffect(() => {
    if (confirm != null && !evidence.cards.some(c => c.id === confirm)) setConfirm(null);
  }, [confirm, evidence.cards]);
  function remove(card, index) {
    if (card.kind === 'image' && confirm !== card.id) {
      setConfirm(card.id);
      return;
    }
    setConfirm(null);
    const next = evidence.cards.length === 1 ? null :
      root.current?.querySelectorAll('[data-evidence-remove]')[index < evidence.cards.length-1 ? index+1 : index-1];
    evidence.remove(card.id);
    if (next) next.focus();
    else onEmpty?.();
  }
  return <div data-evidence-shelf="" ref={root} onKeyDown={event => {
    if (confirm != null && event.key === 'Escape' && !event.isComposing && !event.nativeEvent?.isComposing) {
      event.preventDefault();
      event.stopPropagation();
      const idx = evidence.cards.findIndex(c => c.id === confirm);
      setConfirm(null);
      if (idx >= 0) root.current?.querySelectorAll('[data-evidence-remove]')[idx]?.focus();
    }
  }}>
    <p>{label('resource_nav.evidence_private', 'These notes clear when you close the lesson or switch roles or learners.')}{' '}
      {evidence.hasWriting && label('resource_nav.evidence_keep', 'To include a note in your work, insert it in a response.')}</p>
    {evidence.full && <p role="status">{label('resource_nav.evidence_limit', 'Remove a note to make room for another.')}</p>}
    {evidence.cards.length > 0 && <ol>
      {evidence.cards.map((card, index) => {
        const quote = card.kind === 'simplified';
        const where = card.label || card.title;
        const ask = confirm === card.id;
        return <li key={card.id} data-evidence-kind={card.kind}>
          <p><strong>{quote ? label('resource_nav.evidence_quote', 'Reading') : label('resource_nav.evidence_note', 'My observation')}</strong>
            {where && <> · <bdi>{where}</bdi></>}</p>
          <p dir="auto">{quote ? '“' + card.text + '”' : card.text}</p>
          <div data-evidence-actions="">
            {insert && <button type="button" data-evidence-insert="" onClick={() => insert(card)}>
              {label('resource_nav.evidence_insert', 'Insert in my response')}<span className="sr-only"> {index + 1}</span>
            </button>}
            <button type="button" data-evidence-remove="" onClick={() => remove(card, index)}>
              {ask ? label('resource_nav.evidence_confirm', 'Remove this note?') : label('resource_nav.evidence_remove', 'Remove')}
              <span className="sr-only"> {index + 1}</span>
            </button>
            {ask && <button type="button" data-evidence-cancel="" onClick={e => { e.currentTarget.previousElementSibling?.focus(); setConfirm(null); }}>
              {label('common.cancel', 'Cancel')}
            </button>}
          </div>
        </li>;
      })}
    </ol>}
    {evidence.openWriting && <button type="button" data-evidence-writing="" onClick={evidence.openWriting}>
      {label('resource_nav.evidence_writing', 'Open Writing Supports')}
    </button>}
  </div>;
}
ResourceContext.EvidenceShelf = EvidenceShelf;

// Learner-only companion to the regular collection pager. Keep the work
// visible until the student explicitly asks to see goals or reference material.
function LessonNavIcon({ name, size = 20 }) {
  const paths = {
    back: 'M9 5 2 12l7 7M2 12h20', next: 'M15 5l7 7-7 7M22 12H2',
    return: 'M8 5l-6 6 6 6M2 11h13a6 6 0 0 1 6 6v2',
    close: 'M5 5l14 14M5 19 19 5', down: 'm5 9 7 7 7-7',
    lesson: 'M4 5h1m4 0h11M4 12h1m4 0h11M4 19h1m4 0h11',
    goal: 'M20 12a8 8 0 1 1-8-8m4 8a4 4 0 1 1-4-4m0 4L22 2m-4 0v4h4',
    resources: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  };
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" data-lesson-icon={name}><path d={paths[name]} /></svg>;
}

function LessonNavigator({ route, navigation, history, index, study, text, title, hide }) {
  const { current, steps, position, next, previous, guide, home, goals, stations } = route;
  const dialog = React.useRef(null), trigger = React.useRef(null), last = React.useRef(null);
  const [panel, setPanel] = React.useState('');
  const [search, setSearch] = React.useState('');
  const [limit, setLimit] = React.useState(40);
  const id = React.useId();
  const label = (key, fallback, params) => text('resource_nav.' + key, fallback, params);
  // A missing or still-loading station must not renumber the written lesson.
  const authored = guide?.data?.resourceOrder;
  const canNumber = route.explicit && (!Array.isArray(authored) ||
    (steps.length === authored.length && (route.instructions || !authored.some(row => row?.instruction != null))));
  const stepCount = group => label('step_count','Step {n} of {total}', { n:group.step, total:group.total });
  const stepLabels = i => {
    if (!guide || !canNumber || i<0) return [];
    const group = route.instructions?.[i];
    const whole = stepCount(group || { step:i+1, total:steps.length });
    if (!group || group.parts===1) return [whole];
    const part = group.pictures
      ? label('picture_part','Picture {n} of {total}',{n:group.part, total:group.parts})
      : label('step_part','Part {n} of {total}',{n:group.part, total:group.parts});
    return [whole, part];
  };
  const count = text('resource_nav.counter', 'Resource {current} of {total}', { current:index + 1, total:history.length });
  const [step, part] = route.revisit ? [stepCount(route.revisit)] : stepLabels(position);
  const numbered = canNumber && guide && steps.length
    ? new Map(steps.map((row,i)=>[row,stepLabels(i).join(' · ')])) : null;
  const currentLabel = step ? [step, part].filter(Boolean).join(' · ') : numbered
    ? current === guide ? label('numbered_steps','Steps · {n}',{n:route.instructions?.[0]?.total || steps.length})
      : label('explore','Explore resources')
    : count;
  const nextLabel = route.nextRevisit ? stepCount(route.nextRevisit) : numbered?.get(next);
  const back = study?.returnTo;
  const returning = !!(back || home);
  const goBack = back ? back.type === 'quiz' ? text('visual_panel.ui.return_question', 'Return to question')
    : back.type === 'sentence-frames' ? text('visual_panel.ui.return_draft', 'Return to writing')
    : text('visual_panel.ui.return_diagram', 'Return to diagram')
    : home ? label('back_to', 'Return to {title}', { title:title(home) })
    : previous ? text('resource_nav.previous_named', 'Previous resource: {title}', { title:title(previous) }) : '';
  const proceed = route.review ? label('review', 'Review lesson') : next === guide && guide && !route.nextRevisit ? label('directions', 'Back to directions')
    : guide ? label('continue_lesson', 'Continue lesson') : label('next', 'Next resource');
  // In a quiz, name the other activity even when the narrow bar hides ordinary labels.
  const leavingQuiz = current.type === 'quiz';
  const destinationTitle = next && title(next);
  const activity = leavingQuiz && next && (next !== guide || route.nextRevisit)
    ? stations.get(String(next.id))?.typeLabel || destinationTitle : '';
  const nextAction = activity ? label('next_activity', 'Next activity') : proceed;
  const nextTitle = next && [nextAction, activity, nextLabel, activity !== destinationTitle && destinationTitle].filter(Boolean).join(' · ');
  const quizExit = leavingQuiz && <span data-lesson-quiz-exit="" className="min-w-0 text-xs leading-tight"
    style={{ maxInlineSize:'14rem', overflowWrap:'anywhere' }}>
    {returning ? <bdi style={{ display:'-webkit-box', WebkitBoxOrient:'vertical', WebkitLineClamp:2, overflow:'hidden' }}>{goBack}</bdi> : nextAction}
    {!returning && activity && <small className="truncate"><bdi>{activity}</bdi></small>}
  </span>;
  const lesson = guide ? label('lesson', 'Lesson') : label('resources', 'Resources');
  const practice = label('practice_goal', 'Practice a goal');
  const explore = label('explore', 'Explore resources');
  const close = () => {
    const el = dialog.current;
    if (el?.open) {
      if (el.close) el.close(); else el.removeAttribute('open');
    }
    trigger.current?.focus({ preventScroll:true });
    setPanel('');
  };
  const show = () => {
    const el = dialog.current;
    if (!el || el.open) return;
    setSearch('');
    setLimit(40);
    setPanel('');
    if (el.showModal) el.showModal(); else el.setAttribute('open', '');
    el.querySelector('[data-lesson-close]')?.focus({ preventScroll:true });
    el.scrollTop = 0;
  };
  const travel = (row, purpose, goal) => {
    const dest = route.destination(row, purpose, rememberLessonPlace(last.current, study));
    if (!dest) return;
    if (dialog.current?.open) close();
    if (goal) dest.focus = goal.resource === guide ? { goal:goal.id } : { game:goal.game };
    navigation.open(row, dest, purpose, guide);
  };
  const backAction = () => {
    if (dialog.current?.open) close();
    if (back) study.back();
    else if (home) travel(home, 'return');
    else if (previous) travel(previous, 'step');
  };
  React.useEffect(() => {
    const mark = event => {
      const el = event.target?.closest?.(lessonPlaceSelector);
      if (el && el.closest('#allo-resource')) last.current = el;
    };
    document.addEventListener('focusin', mark, true);
    document.addEventListener('pointerdown', mark, true);
    return () => {
      document.removeEventListener('focusin', mark, true);
      document.removeEventListener('pointerdown', mark, true);
    };
  }, []);
  React.useEffect(() => {
    if (navigation.visit && !study?.visit && !(navigation.visit.focus?.game && current.type === 'glossary')) {
      return restoreLessonPlace(navigation.visit.focus || {});
    }
  }, [navigation.visit, current.type]);
  const expanded = panel === 'resources';
  const searchText = search.trim().toLocaleLowerCase();
  const resources = expanded && numbered
    ? [guide,...steps,...history.filter(row=>row!==guide && !numbered.has(row))] : history;
  const matches = expanded ? resources.filter(row => !searchText ||
    (title(row) + ' ' + (stations.get(String(row.id))?.typeLabel || '')).toLocaleLowerCase().includes(searchText)) : [];
  const showGroup = name => {
    setPanel(panel === name ? '' : name);
    requestAnimationFrame(() => {
      const section = dialog.current?.querySelector('[data-lesson-section="' + name + '"]');
      if (section && dialog.current.open) section.scrollIntoView?.({ block:'nearest' });
    });
  };
  const hideLabel = text('resource_nav.hide', 'Hide resource navigation');
  return <nav data-lesson-navigator="" aria-label={text('resource_nav.label', 'Resource navigation')}>
    <div data-resource-nav-row="" data-lesson-actions="">
      {!returning && previous && <button type="button" className="text-start" data-lesson-back=""
        title={goBack} aria-label={goBack} onClick={backAction}>
        <LessonNavIcon name="back" />
      </button>}
      <button type="button" ref={trigger} data-lesson-menu="" aria-haspopup="dialog" aria-controls={id}
        onClick={show} aria-label={lesson + ' · ' + currentLabel} title={lesson + ' · ' + currentLabel}>
        <LessonNavIcon name="lesson" />
        {part ? <span data-lesson-substep="">{step}<small>{part}</small></span>
          : <span>{lesson}<small>{currentLabel}</small></span>}
      </button>
      {returning ? <button type="button" className="text-end" data-lesson-continue="return" data-lesson-back=""
        data-study-back={back?.type} aria-label={goBack} title={goBack} onClick={backAction}>
        {quizExit || <>
          <LessonNavIcon name="return" />
          <span className="lesson-bar-label">{goBack}</span>
          <span className="lesson-bar-short">{label('return','Return')}</span>
        </>}
      </button> : next && <button type="button" className="text-end" data-lesson-continue={route.review ? 'review' : ''} onClick={() => travel(next, 'step')}
        aria-label={nextTitle} title={nextTitle}>
        {quizExit || <>
          <span className="lesson-bar-label">{proceed}</span>
          <span className="lesson-bar-short">{route.review ? label('review_short', 'Review') : next === guide && !route.nextRevisit ? text('common.back','Back') : label('continue', 'Continue')}</span>
          <LessonNavIcon name="next" />
        </>}
      </button>}
      <button type="button" data-resource-nav-hide="" onClick={hide} aria-label={hideLabel} title={hideLabel}>
        <LessonNavIcon name="down" size={16} />
      </button>
    </div>
    <dialog id={id} ref={dialog} data-lesson-picker="" aria-modal="true" aria-labelledby={id + '-title'}
      onClick={e => { if (e.target === dialog.current) close(); }}
      onCancel={e => { e.preventDefault(); close(); }}
      onKeyDown={e => { if (e.key === 'Escape' && !e.defaultPrevented && !e.nativeEvent?.isComposing) { e.preventDefault(); e.stopPropagation(); close(); } }}>
      <header>
        <h2 id={id + '-title'}>{lesson}</h2>
        <button data-lesson-close="" type="button" aria-label={text('common.close','Close')} onClick={close}><LessonNavIcon name="close" /></button>
      </header>
      <div className="lesson-picker-body">
        <div className="lesson-current"><small>{currentLabel}</small><bdi>{title(current)}</bdi></div>
        {(back || home) && <button type="button" data-lesson-resume="" onClick={backAction}>
          <LessonNavIcon name="return"/><bdi>{goBack}</bdi>
        </button>}
        {next && next !== home && String(next.id) !== back?.resourceRef && <button type="button" data-lesson-next="" onClick={() => travel(next, 'step')}>
          <span><strong>{nextAction}</strong>{nextLabel && <small>{nextLabel}</small>}<bdi>{destinationTitle}</bdi></span><LessonNavIcon name="next" />
        </button>}
        {goals.length > 0 && <div>
          <button type="button" data-lesson-section="goals" aria-expanded={panel === 'goals'} aria-controls={id + '-goals'}
            onClick={() => showGroup('goals')}>
            <LessonNavIcon name="goal" /><span>{practice}</span><LessonNavIcon name="down" />
          </button>
          <div id={id + '-goals'} hidden={panel !== 'goals'} onKeyDown={e => {
            if (e.nativeEvent?.isComposing || !['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) return;
            const items = [...e.currentTarget.querySelectorAll('[data-lesson-goal]')];
            const idx = items.indexOf(e.target);
            if (idx < 0 || items.length < 2) return;
            e.preventDefault();
            const nextIdx = e.key === 'Home' ? 0 : e.key === 'End' ? items.length - 1
              : e.key === 'ArrowDown' ? (idx + 1) % items.length : (idx - 1 + items.length) % items.length;
            items[nextIdx]?.focus();
          }}>
            {goals.map(goal => <button type="button" key={goal.id} data-lesson-goal="" onClick={() => {
              if (goal.resource !== current) travel(goal.resource, 'goal', goal);
              else {
                close();
                if (current === guide) restoreLessonPlace({ goal:goal.id });
                else if (current.type === 'glossary' && goal.game) navigation.focusGoal(goal.game);
                else restoreLessonPlace({ game:goal.game });
              }
            }}>
              <span><bdi>{goal.label}</bdi>{goal.detail && <small dir="auto">{goal.detail}</small>}
                <small dir="auto">{title(goal.resource)}</small></span>
              <LessonNavIcon name="next" size={16} />
            </button>)}
          </div>
        </div>}
        <div>
          <button type="button" data-lesson-section="resources" aria-expanded={expanded} aria-controls={id + '-resources'}
            onClick={() => showGroup('resources')}>
            <LessonNavIcon name="resources" /><span>{explore}<small>{numbered ? label('result_count', '{count} resources', {count:history.length}) : count}</small></span><LessonNavIcon name="down" />
          </button>
          <div id={id + '-resources'} hidden={!expanded} onKeyDown={e => {
            if (e.nativeEvent?.isComposing || !['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) return;
            const items = [...e.currentTarget.querySelectorAll('[data-lesson-resource]')];
            const idx = items.indexOf(e.target);
            if (idx < 0 || !items.length) return;
            e.preventDefault();
            if (e.key === 'ArrowUp' && idx === 0) {
              const input = e.currentTarget.querySelector('input[type="search"]');
              if (input) { input.focus(); return; }
            }
            if (items.length < 2) return;
            const nextIdx = e.key === 'Home' ? 0 : e.key === 'End' ? items.length - 1
              : e.key === 'ArrowDown' ? (idx + 1) % items.length : (idx - 1 + items.length) % items.length;
            items[nextIdx]?.focus();
          }}>
            {history.length > 7 && <input type="search" autoComplete="off"
              aria-label={label('find_resource', 'Find a resource')} placeholder={label('find_resource', 'Find a resource')}
              value={search} onChange={e => {setSearch(e.target.value); setLimit(40);}}
              onKeyDown={e => {
                if (e.nativeEvent?.isComposing) return;
                if (e.key === 'Escape' && search) { e.preventDefault(); e.stopPropagation(); setSearch(''); setLimit(40); }
                else if (e.key === 'ArrowDown') {
                  const first = e.currentTarget.parentElement?.querySelector('[data-lesson-resource]');
                  if (first) { e.preventDefault(); first.focus(); }
                } else if (e.key === 'Enter' && searchText && matches.length === 1) {
                  e.preventDefault();
                  matches[0] === current ? close() : travel(matches[0], 'explore');
                }
              }} />}
            <p role="status" className="sr-only">{label('result_count', '{count} resources', { count:matches.length })}</p>
            {expanded && !matches.length && <p>{label('no_results', 'No matching resources')}</p>}
            {matches.slice(0, limit).map(row => <button type="button" data-lesson-resource="" key={lessonResourceKey(row)}
              aria-current={row === current ? 'step' : undefined} onClick={() => row === current ? close() : travel(row, 'explore')}>
              <span><bdi>{title(row)}</bdi>
                {numbered?.has(row) && <small>{numbered.get(row)}</small>}
                {stations.get(String(row.id))?.typeLabel && <small dir="auto">{stations.get(String(row.id)).typeLabel}</small>}</span>
              {row !== current && <LessonNavIcon name="next" size={16} />}
            </button>)}
            {matches.length > limit && <button type="button" data-lesson-show-more="" onClick={e => {
              const container = e.currentTarget.parentElement;
              const prevCount = limit;
              setLimit(v => v + 40);
              requestAnimationFrame(() => {
                const items = container?.querySelectorAll('[data-lesson-resource]');
                (items?.[prevCount] || items?.[items.length - 1])?.focus();
              });
            }}>{label('show_more','Show more')}</button>}
          </div>
        </div>
        {guide && guide !== next && guide !== current && <button type="button" data-lesson-directions="" onClick={() => travel(guide, 'directions')}>
          <LessonNavIcon name="return" />{label('directions','Back to directions')}
        </button>}
      </div>
    </dialog>
  </nav>;
}
