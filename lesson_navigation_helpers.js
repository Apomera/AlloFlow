// Included in ResourceContext. An order is a list of resource references,
// never a completion rule. All lookups use the learner's current collection.
function lessonResourceKey(row) {
  const key = row?._artifactInstanceId || row?.id;
  return key != null ? JSON.stringify([row.type, String(key)]) : '';
}

// A single instruction can contain several resources. Only use authored
// grouping when the live route still matches every reference in order.
function lessonInstructionParts(guide, steps) {
  const data = guide?.data, order = data?.resourceOrder;
  if (!steps.length || !Array.isArray(order) || order.length !== steps.length) return null;
  const groups = [], revisits = new Map();
  const seen = new Map([[String(guide.id), guide]]);
  for (let i=0; i<steps.length; i++) {
    const step = order[i]?.instruction;
    // A return is a numbered task in its own right. It can refer only to
    // Directions or a station already encountered in this exact route.
    const before = order[i]?.revisitBefore;
    if (before != null) {
      const target = seen.get(before);
      if (!i || !target || target === steps[i-1] || step !== groups.length + 2) return null;
      groups.push([]);
      // A more precise destination is optional. Use only a known tab or an
      // existing, unique row in the referenced notebook, never a CSS selector.
      const location = order[i].revisitFocus;
      let focus = null;
      if (target.type === 'dbq' && location === 'essay') focus = { essay:true };
      if (target.type === 'note-taking' && target.data?.templateType === 'double-entry' &&
          typeof location === 'string' && location && Array.isArray(target.data.entries) &&
          target.data.entries.filter(entry => entry?.id === location).length === 1) {
        focus = { journalEntry:location };
      }
      revisits.set(i, { row:target, step:step-1, focus });
    }
    seen.set(String(steps[i].id), steps[i]);
    if (!Number.isInteger(step) || step<1 || order[i].resourceRef !== String(steps[i].id) ||
        (step !== groups.length && step !== groups.length+1)) return null;
    if (step > groups.length) groups.push([]);
    groups[step-1].push(steps[i]);
  }
  const lines = typeof data.body === 'string' && data.body.match(/^\s*\d+[.)]\s+/gm);
  if (!lines || lines.length!==groups.length || lines.some((s,i)=>parseInt(s,10)!==i+1)) return null;
  const parts = groups.flatMap((group,i)=>group.map((_,j)=>({
    step:i+1, total:groups.length, part:j+1, parts:group.length,
    pictures:group.every(member=>member.type==='image')
  })));
  revisits.forEach((entry,i) => {
    parts[i].before = { ...entry, total:groups.length };
  });
  return parts;
}

function lessonRouteFor(history, index, navigation) {
  if (!navigation || !Array.isArray(history) || history.length < 2 || !history[index]) return null;
  const current = history[index], byKey = new Map(), byId = new Map();
  const directions = [];
  for (const row of history) {
    if (!row?.type || !row.id) return null;
    const id = String(row.id), key = lessonResourceKey(row);
    if (byKey.has(key)) return null;
    byKey.set(key, row);
    // A duplicated public ID cannot safely resolve a directed link.
    byId.set(id, byId.has(id) ? null : row);
    if (row.type === 'directions') directions.push(row);
  }
  const visit = navigation.visit;
  // Differentiated guides are available when explicitly opened. Saving a
  // second version must not make the original route ambiguous for the class.
  const defaults = directions.filter(row => {
    const original = row.config?.adjustedFromDirections;
    const parent = original && byId.get(String(original));
    return !parent || parent === row || parent.type !== 'directions' || parent.unitId !== row.unitId;
  });
  const unit = current.unitId && defaults.filter(d => d.unitId === current.unitId);
  const origin = visit?.origin && byKey.get(visit.origin.key);
  const preferred = directions.find(row => lessonResourceKey(row) === visit?.guide)
    || (directions.includes(navigation.fromGuide) ? navigation.fromGuide : null);
  const guide = current.type === 'directions' ? current : preferred
    || (unit?.length === 1 ? unit[0] : defaults.length === 1 &&
      (!current.unitId || !defaults[0].unitId) ? defaults[0] : null);
  const facts = guide ? navigation.read(guide) : null;
  const grouped = !!facts?.choiceBoardView?.rule;
  const stations = new Map((facts?.stationViews || []).map(item => [item.id, item]));
  const ordered = facts?.orderedIds;
  const explicit = Array.isArray(ordered);
  const steps = grouped ? [] : !guide ? history.slice() :
    (explicit ? ordered : [...stations.keys()]).map(id => byId.get(id)).filter(row =>
      row && row.type !== 'directions' && stations.has(String(row.id)));
  const goals = (facts?.goalViews || []).filter(goal => !goal.missing && !goal.done).map(goal => {
    const row = !grouped && goal.resourceRef && byId.get(goal.resourceRef);
    return { id: goal.id, label: goal.label, detail: goal.progressText, game: goal.gameType,
      resource: row && stations.has(String(row.id)) ? row : guide };
  });
  const firstUnopened = steps.find(row => stations.get(String(row.id))?.visited === false);
  const instructions = explicit ? lessonInstructionParts(guide, steps) : null;
  // Resolve a second visit by the written step as well as the resource.
  // A direct jump to that same worksheet still opens its ordinary position.
  const beforeIndex = (row, step) => (step && instructions)
    ? instructions.findIndex(part => part.before?.row === row && part.before.step === step) : -1;
  const via = beforeIndex(current, visit?.revisit);
  const revisit = instructions?.[via]?.before;
  const position = revisit ? -1 : steps.indexOf(current);
  const home = origin && origin !== current ? origin : null;
  // Visiting a reference should not advance or reset the lesson sequence.
  const resume = home ? beforeIndex(home, visit.origin.revisit) : via;
  const resumedAt = home ? steps.indexOf(home) : position;
  const nextRevisit = resume < 0 && resumedAt >= 0 ? instructions?.[resumedAt+1]?.before : null;
  const prevRevisit = instructions?.[position]?.before;
  const next = resume >= 0 ? steps[resume]
    : resumedAt < 0 ? firstUnopened || (current !== guide ? guide : steps[0])
    : nextRevisit?.row || steps[resumedAt + 1] || guide;
  const previous = revisit ? steps[via-1] : prevRevisit?.row ||
    (position > 0 ? steps[position - 1] : current !== guide ? guide : null);
  const review = current === guide && !revisit && steps.length > 0 && !firstUnopened && !home;
  return { current, guide, steps, position, goals, grouped, explicit, stations,
    instructions, revisit, nextRevisit,
    next: next && next !== current ? next : null, previous, home, review,
    // A detour has one way back to the original task, even across several
    // resources. The host commits this change only after a successful open.
    destination(row, purpose, place) {
      if (!row || row === current || byKey.get(lessonResourceKey(row)) !== row) return null;
      const returning = purpose === 'return' && row === home;
      if (purpose === 'return' && !returning) return null;
      const detour = purpose === 'explore' || purpose === 'goal';
      const back = returning || (detour && row === home);
      // A learner may open a reading while answering a question, then follow
      // a diagram or quote it. Retain the sentence and the original task,
      // bounded to two places. A normal detour retains just the first task.
      const linkedReading = (current.type === 'simplified' && (
        (purpose === 'illustration' && row.type === 'image') ||
        (purpose === 'evidence' && row.type === 'sentence-frames')
      )) || (current.type === 'image' && purpose === 'evidence' && row.type === 'sentence-frames');
      const parent = back && visit.origin.parent;
      const through = purpose === 'step' && (row === nextRevisit?.row ? nextRevisit
        : row === prevRevisit?.row ? prevRevisit : null);
      const again = back ? visit.origin.revisit : through?.step;
      let origin = detour && row !== home ? (home ? visit.origin : { key:lessonResourceKey(current), place }) : null;
      if (origin && !home && revisit) origin.revisit = revisit.step;
      if (linkedReading) {
        origin = { key:lessonResourceKey(current), place };
        if (home) origin.parent = { key:visit.origin.key, place:visit.origin.place, revisit:visit.origin.revisit };
      } else if (parent && byKey.has(parent.key) && byKey.get(parent.key) !== row) {
        origin = { key:parent.key, place:parent.place };
      }
      return { guide: lessonResourceKey(guide), key: lessonResourceKey(row),
        origin, ...(again ? { revisit:again } : {}),
        focus: back ? visit.origin.place : again && row === guide ? { instruction:again } : through?.focus || null };
    },
  };
}
ResourceContext.lessonRouteFor = lessonRouteFor;

const lessonPlaceSelector = '[data-reading-sentence],[data-exact-sentence],[data-reading-picture],[data-assessment-choice],[data-quiz-question-stem],[data-study-prompt],[data-help-key="scaffolds_student_input"],[data-lesson-point],[data-visual-panel-index]';

// Original passages use offsets. Adaptations use sentence numbers. Keep
// the two namespaces separate, including when a sentence spans a gloss.
function lessonSentenceParts(pane, number, original) {
  const attribute = original ? 'data-exact-sentence' : 'data-reading-sentence';
  return [...pane.querySelectorAll('[' + attribute + ']')].filter(el =>
    el.getAttribute(attribute) === number && el.getClientRects().length);
}

// Keep a position, never a copy of student text. Use the last interacted
// target only while it is still visible. Keyboard and pointer use the same
// coordinates. Scrolling past a sentence moves the bookmark with the reader.
function rememberLessonPlace(last, study) {
  const pane = document.getElementById('allo-resource');
  if (!pane) return null;
  const area = pane.getBoundingClientRect();
  const top = Math.max(0, area.top), bottom = Math.min(window.innerHeight, area.bottom);
  const visible = el => {
    if (!el || !pane.contains(el) || !el.getClientRects().length) return false;
    const box = el.getBoundingClientRect();
    return box.bottom > top + 4 && box.top < bottom - 4;
  };
  let node = visible(last) ? last : null;
  if (!node) {
    const candidates = pane.querySelectorAll(lessonPlaceSelector);
    for (const candidate of candidates) {
      if (!visible(candidate)) continue;
      node = candidate;
      break;
    }
  }
  const scroll = Math.max(0, Math.round(pane.scrollTop + Math.max(0, -area.top)));
  if (!node) return { scroll };
  const companion = node.closest('[data-reading-picture]');
  if (companion) return { sentence:companion.dataset.rpSentence, original:companion.hasAttribute('data-rp-original'), part:Number(companion.dataset.rpPart) || 0, scroll };
  const sentence = node.closest('[data-reading-sentence],[data-exact-sentence]');
  if (sentence) {
    const original = sentence.hasAttribute('data-exact-sentence');
    const number = original ? sentence.dataset.exactSentence : sentence.dataset.readingSentence;
    return { sentence: number, original, part: lessonSentenceParts(pane, number, original).indexOf(sentence), scroll };
  }
  const question = node.closest('[id^="assessment-question-"]');
  if (question) return { question: question.id, choice: node.dataset.assessmentChoice, scroll };
  const prompt = node.matches('[data-study-prompt]') ? node :
    node.closest('[data-help-key="scaffolds_item"]')?.querySelector('[data-study-prompt]');
  if (prompt) return { prompt: prompt.dataset.studyPrompt, scroll };
  const figure = node.closest('[data-visual-panel-index]');
  if (figure) {
    const panel = Number(figure.dataset.visualPanelIndex);
    const active = node.matches?.('[data-lesson-point]') ? node : figure.querySelector('[data-lesson-point][aria-pressed=true]');
    const pointAttr = active?.dataset?.lessonPoint || null;
    const point = active && study?.points(panel)?.[Number(pointAttr.split('-')[1])];
    return { panel, point: pointAttr, image: point?.image, scroll };
  }
  return { scroll };
}

function restoreLessonPlace(place) {
  const pane = document.getElementById('allo-resource');
  if (!pane || !place) return;
  let done = false, timer, observer, frame, assigned = false;
  const events = ['pointerdown', 'keydown', 'wheel', 'touchstart'];
  const stop = () => {
    done = true;
    observer?.disconnect();
    clearTimeout(timer);
    if (frame) cancelAnimationFrame(frame);
    events.forEach(event => document.removeEventListener(event, stop, true));
  };
  const focus = (fallback = false) => {
    frame = 0;
    if (done || assigned) return;
    if (!pane.isConnected || document.querySelector('dialog[open], [aria-modal=true][role=dialog]:not([hidden])')) return stop();
    let node;
    if (place.instruction) {
      // Use the rendered numbered list so the learner can choose the
      // original link, including conditional or external activities.
      node = [...pane.querySelectorAll('[data-directions-body] ol > li')].find((li,i) =>
        (li.hasAttribute('value') ? li.value : i+1) === place.instruction);
    } else if (place.journalEntry) {
      const entries = [...pane.querySelectorAll('[data-help-key="double_entry_grid"] [data-note-entry]')];
      const matches = entries.filter(el => el.dataset.noteEntry === place.journalEntry);
      // The learner may have removed a row. In that case return to the journal.
      node = matches.length === 1 ? matches[0] : entries.length ? pane : null;
    } else if (place.essay) {
      node = pane.querySelector('[data-help-key="dbq_section_tabs"] [role="tab"][id$="-essay"]');
    } else if (place.goal) {
      node = [...pane.querySelectorAll('[data-lesson-objective]')].find(el => el.dataset.lessonObjective === place.goal);
      node = node?.querySelector('input[type=checkbox],textarea') || node;
    } else if (place.game) {
      // No selectors from the lesson and no synthetic click. Some games
      // open directly on a board instead of a launch button.
      const selector = place.game === 'timeline' ? '[data-lesson-game="timeline"]'
        : place.game === 'conceptSort' ? '[data-help-key="concept_sort_start_button"]'
        : '[data-organizer-game]';
      node = [...pane.querySelectorAll(selector)].find(el => el.getClientRects().length && !el.disabled);
    } else if (place.readingVersion) {
      node = [...pane.querySelectorAll('button[data-reading-version][aria-pressed=true]')].find(el =>
        el.dataset.readingVersion === place.readingVersion && !el.disabled && el.getClientRects().length);
    } else if (place.sentence != null) {
      const parts = lessonSentenceParts(pane, place.sentence, place.original);
      node = parts[place.part] || parts[0];
    } else if (place.question) {
      const item = document.getElementById(place.question);
      if (item && pane.contains(item)) {
        node = [...item.querySelectorAll('[data-assessment-choice]')].find(el => el.dataset.assessmentChoice === place.choice)
          || item.querySelector('[data-assessment-choice][aria-pressed=true]') || item.querySelector('[data-quiz-question-stem]') || item;
      }
    } else if (place.prompt != null) {
      node = [...pane.querySelectorAll('[data-study-prompt]')].find(el => el.dataset.studyPrompt === place.prompt);
    } else if (place.panel != null) {
      const pointKey = place.point || (place.image && place.image.panelIndex != null && place.image.pointIndex != null
        ? place.image.panelIndex + '-' + place.image.pointIndex : null);
      node = (pointKey && [...pane.querySelectorAll('[data-lesson-point]')].find(el => el.dataset.lessonPoint === pointKey))
        || [...pane.querySelectorAll('[data-visual-panel-index]')].find(el => Number(el.dataset.visualPanelIndex) === place.panel);
    } else if (!place.scroll) node = pane;
    if (!node || !node.getClientRects().length) {
      if (!fallback) return;
      node = pane;
    }
    assigned = true;
    observer?.disconnect();
    clearTimeout(timer);
    if (!node.matches('button, [tabindex], a, input, textarea, select')) node.tabIndex = -1;
    node.focus({ preventScroll:true });
    // A pointer return does not trigger :focus-visible. Mark this location
    // until focus moves, without changing selection or starting audio.
    if ((place.sentence != null || place.instruction) && node !== pane && document.activeElement === node) {
      node.dataset.lessonResumed = '';
      node.addEventListener('blur', () => { delete node.dataset.lessonResumed; }, { once:true });
    }
    if (node !== pane) {
      const block = place.readingVersion ? 'nearest' : place.instruction || place.journalEntry ? 'start' : 'center';
      const align = () => node.scrollIntoView({ block, inline:'nearest', behavior:'instant' });
      align();
      // A deferred map, image or localized font above the target can move
      // it outside the pane. Never take focus back after learner input.
      timer = setTimeout(() => {
        if (!done && node.isConnected && document.activeElement === node) {
          const outer = pane.getBoundingClientRect(), r = node.getBoundingClientRect();
          if (r.top < Math.max(0, outer.top) || r.bottom > Math.min(innerHeight, outer.bottom)) align();
        }
        stop();
      }, 380);
    } else {
      stop();
      const shell = pane.closest('[data-student-activity-shell]');
      if (shell && getComputedStyle(pane).overflowY === 'visible') shell.scrollTop = place.scroll || 0;
      else pane.scrollTop = place.scroll || 0;
    }
  };
  const schedule = () => { if (!frame && !done) frame = requestAnimationFrame(() => focus()); };
  if (typeof MutationObserver === 'function') {
    observer = new MutationObserver(schedule);
    observer.observe(pane, { childList: true, subtree: true });
  }
  events.forEach(event => document.addEventListener(event, stop, true));
  timer = setTimeout(() => focus(true), place.scroll && Object.keys(place).length === 1 ? 180 : 2500);
  schedule();
  return stop;
}
ResourceContext.rememberLessonPlace = rememberLessonPlace;
ResourceContext.restoreLessonPlace = restoreLessonPlace;
