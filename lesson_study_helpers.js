// Included in ResourceContext. References in picture guides use the same
// resourceRef as Directions, plus an item key that survives reordering.
// Resolve against the current learner's filtered resources, never against
// the unfiltered teacher collection. A broken link leaves a readable picture.
function _studyKey(value) {
  return typeof value === 'string' && /^[a-zA-Z0-9][a-zA-Z0-9_-]{0,79}$/.test(value) ? value : '';
}
function _studyUnique(rows, matches) {
  let found = -1;
  if (!Array.isArray(rows)) return found;
  for (let i = 0; i < rows.length; i++) {
    if (!matches(rows[i])) continue;
    if (found !== -1) return -1;
    found = i;
  }
  return found;
}
function _studyItem(ref, type, byId) {
  const key = _studyKey(ref?.itemKey);
  const item = key && typeof ref.resourceRef === 'string' ? byId.get(ref.resourceRef) : null;
  if (!item || item.type !== type) return null;
  const data = item.data, quiz = type === 'quiz';
  const rows = quiz ? data?.questions : data?.items;
  const index = _studyUnique(rows, row => row?.studyKey === key);
  if (index === -1 || rows[index].selected === false || rows[index].isSelected === false) return null;
  if (quiz) {
    const settings = data.deliverySettings || {}, q = rows[index];
    // Do not create an alternate path around pacing, timing or release.
    if (data.answerKeysWithheld || settings.quickCheckMode || settings.timeLimitMinutes > 0 ||
        settings.pacing === 'one-at-a-time' || (settings.feedbackTiming !== undefined && settings.feedbackTiming !== 'immediate') ||
        q.keyWithheld || q.answerKeyUnderReview || (q.type || 'mcq') !== 'mcq' ||
        !Array.isArray(q.options) || q.options.length < 2 || !q.question ||
        (q.keyCheck && q.keyCheck.status !== 'confirmed')) return null;
  } else if (typeof rows[index].text !== 'string' || !rows[index].text.trim()) return null;
  return { type, resourceRef: ref.resourceRef, itemKey: key, index };
}
// These short comparisons are independent of the gradebook. Never infer
// an answer from a linked assessment or offer a route around its settings.
function _studyPractice(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const clean = {};
  for (const key of ['question','first','second','hint']) {
    const s = raw[key];
    if (typeof s !== 'string' || !s.trim() || s.length > (key==='question'||key==='hint' ? 360 : 160)) return null;
    clean[key] = s.trim();
  }
  if (clean.first.toLowerCase() === clean.second.toLowerCase() ||
      (raw.correctIndex !== 0 && raw.correctIndex !== 1)) return null;
  return { ...clean, correctIndex: raw.correctIndex };
}
function _studyPoints(panel, override, hashImage) {
  const guide = panel?.explore;
  // Store the list next to the picture metadata. This leaves room for each
  // linked resourceRef inside the AlloPack nesting limit. Older local drafts
  // may still have the list inside explore.
  const points = panel?.explorePoints ?? guide?.points;
  if (!guide || !Array.isArray(points) || !points.length || points.length > 8 ||
      !_studyKey(panel.id) || panel.decorative || panel.failed || panel.type !== 'image' ||
      !guide.imageHash || typeof panel.imageUrl !== 'string' || !panel.imageUrl ||
      (override && override !== panel.imageUrl) || typeof hashImage !== 'function' ||
      hashImage(panel.imageUrl) !== guide.imageHash) return [];
  return points.filter(point =>
    _studyKey(point?.id) && _studyUnique(points, row => row?.id === point.id) >= 0 &&
    typeof point.label === 'string' && point.label.trim() && point.label.length <= 60 &&
    typeof point.description === 'string' && point.description.trim() && point.description.length <= 800 &&
    [point.x, point.y].every(v => Number.isFinite(v) && v >= 0 && v <= 100));
}
function _studySameTarget(a, b) {
  return !!(a && b && a.type === b.type && a.resourceRef === b.resourceRef &&
    a.panelId === b.panelId && a.pointId === b.pointId && a.itemKey === b.itemKey);
}
// A reading link names both an exact passage and a verified point. Imported
// lessons may have lost or replaced either resource since the author linked it.
function _studyReadingFor(resource, byId, history, hashImage, navigation) {
  const clean = s => s.replace(/[*_~\x60]/g, '').replace(/\s+/g, ' ').trim();
  const inline = url => typeof url === 'string' && /^data:image\/(?:webp|png|jpeg|gif|avif);base64,/i.test(url);
  const text = clean(resource.data);
  const key = String(resource.id);
  const inUnit = row => !resource.unitId || !row?.unitId || resource.unitId === row.unitId;
  const links = [];
  for (const picture of byId.values()) {
    if (picture?.type !== 'image' || !inUnit(picture)) continue;
    const annotations = picture.data?.annotations, panels = picture.data?.visualPlan?.panels;
    if (!Array.isArray(panels) || annotations?.challengeActive || annotations?.challengeMode) continue;
    panels.forEach((panel, panelIndex) => {
      if (!panel?.explore || !inline(panel.imageUrl) ||
          _studyUnique(panels, row => row?.id === panel.id) !== panelIndex) return;
      const points = _studyPoints(panel, annotations?.imageOverrides?.[panelIndex], hashImage);
      points.forEach((point, pointIndex) => {
        const anchor = point.reading;
        if (anchor?.resourceRef !== key || typeof anchor.cue !== 'string') return;
        const cue = clean(anchor.cue);
        if (cue.length < 6 || cue.length > 240 || !text.includes(cue) || text.indexOf(cue) !== text.lastIndexOf(cue)) return;
        const source = byId.get(anchor.glossaryRef);
        let word = null;
        if (source?.type === 'glossary' && inUnit(source) && typeof anchor.term === 'string' &&
            anchor.term.trim() && anchor.term.length <= 100) {
          const index = _studyUnique(source.data, w => w?.term === anchor.term);
          const row = index >= 0 && source.data[index];
          if (row && row.selected !== false && row.isSelected !== false &&
              typeof row.def === 'string' && row.def.trim() && row.def.length <= 1200) {
            const illustrated = !row.imageDecorative && inline(row.image) && row.imageAltHash &&
              row.imageAltHash === hashImage(row.image) && typeof row.imageAlt === 'string' && row.imageAlt.trim();
            word = { term: row.term, definition: row.def.trim(),
              ...(illustrated ? { url:row.image, alt:row.imageAlt } : {}) };
          }
        }
        const aspect = panel.explore.aspectRatio;
        const image = { type:'image', resourceRef:String(picture.id), panelId:panel.id, panelIndex, pointId:point.id, pointIndex };
        links.push({ image, cue, word, x:point.x, y:point.y, label:point.label.trim(), description:point.description.trim(),
          url:panel.imageUrl, alt:typeof panel.alt === 'string' && (!panel.altHash || panel.altHash === panel.explore.imageHash) ? panel.alt : '',
          aspectRatio:Number.isFinite(aspect) && aspect >= .125 && aspect <= 8 ? aspect : null });
      });
    });
  }
  if (!links.length) return null;
  const index = history.indexOf(resource);
  const route = index >= 0 && typeof navigation?.open === 'function' && lessonRouteFor(history, index, navigation);
  // Open only through the ordinary guarded navigator. A picture has its
  // own sentence return even when the learner opened the reading as help.
  function explore(link, sentence, part, original = false) {
    if (!links.includes(link) || !Number.isSafeInteger(sentence) || sentence < 0) return;
    const row = byId.get(link.image.resourceRef);
    const destination = route.destination(row, 'illustration', { sentence:String(sentence), original:original === true, part });
    if (!destination) return;
    navigation.open(row, { ...destination, focus: { image:link.image } }, 'explore', route.guide);
  }
  return { reading: { links, explore:route && !route.grouped ? explore : null } };
}

function lessonStudyFor({ resource, history, visit, hashImage, open, onUse, navigation }) {
  const type = resource?.type;
  if (!Array.isArray(history) || !resource?.id || !['image', 'quiz', 'sentence-frames', 'simplified'].includes(type)) return null;
  const data = resource.data;
  const rows = type === 'quiz' ? data?.questions : type === 'image' ? data?.visualPlan?.panels : data?.items;
  if (type === 'simplified') {
    if (typeof data !== 'string' || !data || data.length > 500000) return null;
  } else if (!Array.isArray(rows) || !rows.some(row => type === 'image' ? row?.explore : row?.studyKey)) return null;
  const byId = new Map();
  for (const item of history) {
    if (!item?.id) continue;
    const id = String(item.id);
    byId.set(id, byId.has(id) ? null : item);
  }
  const current = byId.get(String(resource.id));
  if (!current || current.type !== type || current._artifactInstanceId !== resource._artifactInstanceId) return null;
  if (type === 'simplified') return current.data === data ? _studyReadingFor(current, byId, history, hashImage, navigation) : null;
  const links = [];
  for (const picture of byId.values()) {
    if (picture?.type !== 'image' || (type === 'image' && picture !== current)) continue;
    const annotations = picture.data?.annotations, panels = picture.data?.visualPlan?.panels;
    if (!Array.isArray(panels) || annotations?.challengeActive || annotations?.challengeMode) continue;
    panels.forEach((panel, panelIndex) => {
      if (!panel?.explore || _studyUnique(panels, row => row?.id === panel.id) !== panelIndex) return;
      const points = _studyPoints(panel, annotations?.imageOverrides?.[panelIndex], hashImage);
      points.forEach((point, pointIndex) => {
        const image = { type: 'image', resourceRef: String(picture.id), panelId: panel.id, panelIndex, pointId: point.id, pointIndex };
        const check = _studyItem(point.check, 'quiz', byId);
        const writing = _studyItem(point.explain, 'sentence-frames', byId);
        if (type !== 'image' && (type === 'quiz' ? check : writing)?.resourceRef !== String(current.id)) return;
        const aspect = panel.explore.aspectRatio;
        links.push({ image, check, writing, practice: _studyPractice(point.practice), imageHash: panel.explore.imageHash, label: point.label, description: point.description, x: point.x, y: point.y,
          aspectRatio: Number.isFinite(aspect) && aspect >= 0.125 && aspect <= 8 ? aspect : null });
      });
    });
  }
  if (!links.length) return null;
  const here = link => type === 'image' ? link.image : type === 'quiz' ? link.check : link.writing;
  const matches = links.find(link => _studySameTarget(here(link), visit?.target));
  const target = matches ? here(matches) : null;
  // A reverse link must still describe an edge in this exact lesson.
  const origin = target && links.find(link => _studySameTarget(here(link), target) &&
    [link.image, link.check, link.writing].some(dest => _studySameTarget(dest, visit?.origin)));
  const returnTo = origin && [origin.image, origin.check, origin.writing].find(dest => _studySameTarget(dest, visit.origin));
  // A return has no back-link. Keep the actual point for the optional learner
  // reflection until the next trip, without recording a visit as evidence.
  const fromPicture = type === 'quiz' && target && links.find(link =>
    _studySameTarget(link.check, target) && _studySameTarget(link.image, visit.viaPicture) &&
    link.imageHash === visit.viaPicture?.imageHash);
  const travel = (link, next, viaBackButton = false) => {
    if (!links.includes(link) || !next || ![link.image, link.check, link.writing].includes(next) ||
        next.type === type || typeof open !== 'function') return;
    const back = _studySameTarget(next, returnTo);
    // "See diagram" is a request for support, even when the student
    // originally came from that diagram. Keep a route to the same answer.
    const revisit = back && (next.type !== 'image' || viaBackButton);
    const request = { target: next, origin: revisit ? null : here(link), returning: revisit };
    if (type === 'image' && next.type === 'quiz') request.viaPicture = { ...link.image, imageHash: link.imageHash };
    open(byId.get(next.resourceRef), request);
  };
  return {
    visit: target ? visit : null, target, returnTo, returning: !!(target && visit.returning),
    back: returnTo ? () => travel(origin, returnTo, true) : null,
    points: panelIndex => type === 'image' ? links.filter(link => link.image.panelIndex === panelIndex) : [],
    forItem: index => type === 'image' ? null : (matches && target.index === index ? origin || fromPicture || matches : links.find(link => here(link).index === index)),
    fromPicture: index => fromPicture && target.index === index ? fromPicture : null,
    picturesFor: index => type === 'quiz' ? links.filter(link => link.check?.index === index) : [],
    travel,
    usePoint: link => { if (type === 'image' && links.includes(link)) onUse?.(link, returnTo); }
  };
}
ResourceContext.lessonStudyFor = lessonStudyFor;

// Scratch work stays out of studentResponses and the saved project. A
// sentence is a quotation. An observation is the learner's own text.
function lessonEvidenceFor({ resource, history, scope, notebook, update, study, navigation }) {
  if (!scope || !resource?.id || typeof update !== 'function' || !Array.isArray(history) ||
      !['image', 'simplified', 'sentence-frames', 'note-taking'].includes(resource.type)) return null;
  const available = row => row?.id && !row.config?.assessmentMode && !row.data?.assessmentMode;
  if (!available(resource)) return null;
  const rows = new Map();
  for (const row of history) {
    if (!available(row) || (row.unitId || '') !== (resource.unitId || '')) continue;
    const key = lessonResourceKey(row);
    rows.set(key, rows.has(key) ? null : row);
  }
  const source = lessonResourceKey(resource);
  const here = rows.get(source);
  if (!here || here.id !== resource.id || here.type !== resource.type ||
      here._artifactInstanceId !== resource._artifactInstanceId) return null;

  // Check the actual content again when using a note. A change of
  // illustration, passage, lesson or learner must never retarget a note.
  const panelOf = (row, id) => {
    const annotations = row.data?.annotations;
    if (annotations?.challengeActive || annotations?.challengeMode) return null;
    const panels = row.data?.visualPlan?.panels;
    const i = _studyUnique(panels, panel => panel?.id === id);
    if (i < 0) return null;
    const panel = panels[i], replacement = annotations?.imageOverrides?.[i];
    if (panel.failed || panel.decorative || (replacement && replacement !== panel.imageUrl)) return null;
    return panel;
  };
  const valid = card => {
    const row = rows.get(card.source);
    if (!row || row.id !== card.resourceId || row?.type !== card.kind || card.unit !== row.unitId) return false;
    if (card.kind === 'simplified') return row.data === card.passage;
    const panel = panelOf(row, card.panelId);
    if (!panel || panel.imageUrl !== card.picture || panel.explore?.imageHash !== card.imageHash) return false;
    const points = panel.explorePoints ?? panel.explore?.points;
    const index = _studyUnique(points, p => p?.id === card.pointId);
    return index >= 0 && points[index].label === card.label && points[index].description === card.description;
  };
  const cards = notebook?.scope === scope ? notebook.cards.filter(valid) : [];
  const limit = 12;
  const remove = id => {
    if (!cards.some(card => card.id === id)) return;
    update(prev => prev?.scope !== scope ? prev : { scope, cards:prev.cards.filter(card => card.id !== id) });
  };
  const put = entry => {
    const card = { ...entry, kind:here.type, source, resourceId:here.id, unit:here.unitId };
    if (!valid(card) || !card.text || card.text.length > 800) return;
    update(prev => {
      const others = prev?.scope === scope ? prev.cards.filter(row => row.id !== card.id) : [];
      if (others.filter(valid).length >= limit) return prev;
      return { scope, cards:[card, ...others] };
    });
  };
  function sentence(text, index, part, original = false) {
    if (here.type !== 'simplified' || typeof here.data !== 'string' || here.data !== resource.data ||
        !Number.isSafeInteger(index) || index < 0 || !Number.isSafeInteger(part) || part < 0 ||
        typeof text !== 'string' || !text.trim() || text.length > 800) return null;
    const isOrig = original === true;
    const id = JSON.stringify(isOrig ? [source, 'quote', index, part, 'original', text.trim()] : [source, 'quote', index, part, text.trim()]);
    return { id, saved:cards.some(card => card.id === id), save:() => put({ id, passage:here.data, text:text.trim(), index, part, original:isOrig }) };
  }
  function observation(link) {
    if (!link || here.type !== 'image' || !study?.points(link.image?.panelIndex)?.includes(link)) return null;
    const { panelId, pointId } = link.image;
    const panel = panelOf(here, panelId);
    if (!panel || panel.explore?.imageHash !== link.imageHash) return null;
    const id = JSON.stringify([source, 'note', panelId, pointId]);
    return { id, saved:cards.find(card => card.id === id)?.text || '',
      save:note => typeof note === 'string' && note.length <= 500 &&
        put({ id, panelId, pointId, text:note.trim(), label:link.label,
          description:link.description, picture:panel.imageUrl, imageHash:link.imageHash }) };
  }
  const writing = [...rows.values()].filter(row => row?.type === 'sentence-frames' && (
    row.data?.mode === 'paragraph' ? /\[[^\]]+\]/.test(row.data.text) :
    Array.isArray(row.data?.items) && row.data.items.some(item => item?.text?.trim?.() && item.selected !== false && item.isSelected !== false)
  ));
  const route = cards.length && writing.length === 1 && (here.type === 'simplified' || here.type === 'image') && navigation?.open
    ? lessonRouteFor(history, history.indexOf(here), navigation) : null;
  function openWriting() {
    let place;
    if (here.type === 'simplified') {
      const quote = cards.find(card => card.source === source);
      place = quote ? { sentence:String(quote.index), part:quote.part, original:!!quote.original } : rememberLessonPlace();
    } else {
      const note = cards.find(card => card.source === source && card.kind === 'image');
      const panels = here.data?.visualPlan?.panels;
      const panelIndex = note && Array.isArray(panels) ? _studyUnique(panels, p => p?.id === note.panelId) : -1;
      const matched = panelIndex >= 0 ? study?.points(panelIndex)?.find(link => link.image.pointId === note.pointId) : null;
      place = matched ? { panel:panelIndex, point:panelIndex + '-' + matched.image.pointIndex, image:matched.image } : rememberLessonPlace(null, study);
    }
    const destination = route.destination(writing[0], writing[0] === route.home ? 'explore' : 'evidence', place);
    if (destination) navigation.open(writing[0], destination, 'explore', route.guide);
  }
  return {
    context:JSON.stringify([scope, source, here.unitId]),
    cards:cards.map(({id, kind, source:key, label, text}) => ({ id, kind, label, text,
      title:typeof rows.get(key).title === 'string' ? rows.get(key).title : '' })),
    full:cards.length >= limit, sentence, observation, remove, Shelf:ResourceContext.EvidenceShelf,
    hasWriting:writing.length > 0, openWriting:route && !route.grouped ? openWriting : null
  };
}
ResourceContext.lessonEvidenceFor = lessonEvidenceFor;


// The resource and the footer load independently. Wait for the destination
// to mount, but never move focus again after the learner starts interacting.
function focusLessonStudy(study) {
  const root = document.getElementById('allo-resource');
  if (!root || !study?.target) return;
  const { type, index, panelIndex, pointIndex } = study.target;
  let observer, frame, timer, done = false;
  const events = ['pointerdown', 'keydown', 'wheel', 'touchstart'];
  const stop = () => {
    done = true;
    observer?.disconnect();
    if (frame) cancelAnimationFrame(frame);
    clearTimeout(timer);
    events.forEach(name => document.removeEventListener(name, stop, true));
  };
  const focus = () => {
    frame = 0;
    if (done || !root.isConnected) return stop();
    const question = type === 'quiz' && root.querySelector('#assessment-question-' + index);
    const selected = question && study.returning && question.querySelector('[data-assessment-choice][aria-pressed="true"]');
    const target = type === 'image' ? root.querySelector('[data-lesson-point="' + panelIndex + '-' + pointIndex + '"]')
      : type === 'sentence-frames' ? root.querySelector('[data-study-prompt="' + index + '"]')
      : selected || question && question.querySelector('[data-quiz-question-stem]');
    if (!target || !target.getClientRects().length) return;
    if (document.querySelector('dialog[open], [role="dialog"][aria-modal="true"]:not([hidden])')) return stop();
    stop();
    if (!target.matches('button, [tabindex]')) target.tabIndex = -1;
    target.focus({ preventScroll: true });
    const figure = target.closest('figure'), picture = figure?.querySelector('img');
    if (picture && target.getBoundingClientRect().bottom - picture.getBoundingClientRect().top < Math.min(root.clientHeight, window.innerHeight) - 24) {
      picture.scrollIntoView({ block: 'start', inline: 'nearest' });
    } else if (type === 'sentence-frames' || (type === 'quiz' && !selected)) {
      const card = type === 'sentence-frames' ? target.closest('[data-help-key="scaffolds_item"]') : question;
      (card || target).scrollIntoView({ block: 'start', inline: 'nearest' });
    } else target.scrollIntoView({ block: 'center', inline: 'nearest' });
  };
  const schedule = () => { if (!frame && !done) frame = requestAnimationFrame(focus); };
  if (typeof MutationObserver === 'function') {
    observer = new MutationObserver(schedule);
    observer.observe(root, { childList:true, subtree:true });
  }
  events.forEach(name => document.addEventListener(name, stop, true));
  timer = setTimeout(stop, 12000);
  schedule();
  return stop;
}
ResourceContext.focusLessonStudy = focusLessonStudy;
