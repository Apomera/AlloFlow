const $ = id => document.getElementById(id);
// Parse only this app's templates. Translations and learner text are escaped at
// the call sites. Keep markup inert until its tags, attributes and URLs pass
// the same narrow checks for every screen, including the offline receipt.
const screenTags = new Set((
  'a article aside bdi button details div dl dt dd h1 h2 i img input label li nav ol option optgroup ' +
  'p progress section select small span strong summary ul svg circle ellipse g path rect text'
).split(' '));
const screenAttributes = new Set((
  'alt autocomplete class data-do data-download data-leave data-save-note data-slow dir for height hidden ' +
  'id inputmode label lang max maxlength role selected tabindex title type value width ' +
  'cx cy d fill focusable font-family font-size font-weight r rx ry stroke stroke-linecap stroke-linejoin ' +
  'stroke-width text-anchor transform viewBox x y xmlns'
).split(' '));
function screenFragment(markup) {
  const parsed = new DOMParser().parseFromString('<template>' + markup + '</template>', 'text/html');
  const template = parsed.querySelector('template');
  if (!template || parsed.body.hasChildNodes()) throw Error('Invalid study template');
  for (const el of template.content.querySelectorAll('*')) {
    const tag = el.localName;
    if (!screenTags.has(tag)) throw Error('Unexpected study element: ' + tag);
    for (const { name, value } of el.attributes) {
      if (screenAttributes.has(name) || name.startsWith('aria-')) continue;
      if (tag === 'details' && name === 'open' && value === '') continue;
      if (tag === 'a' && name === 'href' && value.startsWith('./pae-library.html?')) continue;
      if (tag === 'img' && name === 'src' && value.startsWith('data:image/svg+xml,')) continue;
      throw Error('Unexpected study attribute: ' + name);
    }
  }
  return document.importNode(template.content, true);
}

const { cards, sets, byGoal, languages } = course;
const params = new URLSearchParams(location.search);
const requestedLanguage = (params.get('lang') || new URLSearchParams(location.hash.slice(1)).get('lang') || '').toLowerCase().split(/[-_]/)[0];
const supported = code => languages.some(item => item.code === code);
const language = code => languages.find(item => item.code === code);
const nativeAudio = (card, code = p.lang) => {
  const item = language(code);
  if (!item?.recorded || code === 'en' || !card) return '';
  const tpl = item.libraryRecorded === false ? card.extraNative : card.native;
  return tpl ? tpl.replace('@', code) : '';
};
const fromLink = supported(requestedLanguage) ? requestedLanguage : '';
const browserLanguage = (navigator.language || 'en').split('-')[0];
const preferred = fromLink || (supported(browserLanguage) ? browserLanguage : 'en');
const initialShared = params.get('shared') === '1';
const incomingTheme = (params.get('theme') || '').toLowerCase();
const initialContrast = incomingTheme === 'contrast';
const initialNight = incomingTheme === 'night';
const initialLarge = params.get('large') === '1';
const initialQuiet = params.get('quiet') === '1' || document.documentElement.dataset.udlSrQuiet === '1' ||
  window.AlloPacketUdl?.isScreenReaderQuiet?.() === true;
const incomingGoal = (params.get('goal') || '').toLowerCase();
const initialGoal = model.goals.includes(incomingGoal) ? incomingGoal : '';
const localKit = location.protocol === 'file:';
const thresholds = [30, 60, 180, 600];
function applyIncomingComfort(target) {
  if (initialContrast) { target.contrast = true; target.night = false; }
  else if (initialNight) { target.night = true; target.contrast = false; }
  if (initialLarge) target.large = true;
  if (initialQuiet) target.quiet = true;
  return target;
}
let p = applyIncomingComfort(model.fresh(preferred));
let screen = 'language', previous = [], currentError = '', busy = false, attempt = -1;
let pinTask, pendingImport, pendingAction, pendingLanguage, lastTime = null, bannerTimer, lastBadge = 0, closingVisit;
let testResult = '', testLanguage = '', libraryNotice = false;
let libraryActivity = '';
let shownPhrase = '', phraseFilter = '', pickerLanguage = '';
const t = key => course.ui[p.lang][key];
const today = () => model.toDate(new Date());
const state = () => model.path(p);
const lesson = () => model.lesson(p);
const vault = profiles(window, model, key => {
  currentError = key;
  showSaveProblem();
  if (!$('save-problem')) notify(t(key));
});
const sound = createSound((button, text, code) => {
  // A missing narration voice must never reveal a listening exercise's caption.
  if (button?.id === 'step-say') { $('step-missing').hidden = false; return; }
  if (screen === 'learn') {
    const caption = $('caption');
    if (caption) {
      caption.hidden = false;
      const reveal = $('stage').querySelector('[data-do="reveal"]');
      // Keep keyboard focus if the audio failed just as the learner reached Show the words.
      if (reveal && reveal !== document.activeElement) reveal.hidden = true;
    }
  }
  if (button?.dataset.do.startsWith('play:preview-')) notify(text + ' · ' + course.ui[code].soundHelp, code, button);
  else notify(t('soundHelp'), p.lang, button);
}, () => p.slow);
let echoTimer = null, echoToken = 0, echoBtn = null;
function stopEcho() {
  echoToken++;
  clearTimeout(echoTimer);
  echoTimer = null;
  if (echoBtn) {
    echoBtn.classList.remove('playing');
    echoBtn.removeAttribute('aria-pressed');
    echoBtn = null;
  }
  const cue = $('echo-cue');
  if (cue) { cue.hidden = true; cue.className = 'echo-cue'; delete cue.dataset.phase; cue.textContent = ''; }
}
const audio = {
  stop() { stopEcho(); sound.stop(); },
  speak(...a) { stopEcho(); return sound.speak(...a); },
  hasVoice: lang => sound.hasVoice(lang)
};
const downloads = offlineCopies(updateDownloadStatus);
const stepsReader = createPageReader();
function escapeText(value) {
  return String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}
const en = text => '<bdi lang="en" dir="ltr">' + escapeText(text) + '</bdi>';
const fmt = num => num.toLocaleString(p.lang);
const dateLabel = (day, lang = p.lang) => new Date(day + 'T12:00:00').toLocaleDateString(lang, { year: 'numeric', month: 'short', day: 'numeric' });
function period(ms) {
  const minutes = Math.floor(ms / 60000);
  if (!minutes && ms > 0) return '< 1 ' + t('minutes');
  const h = Math.floor(minutes / 60);
  return [h && fmt(h) + ' ' + t('hours'), (!h || minutes % 60) && fmt(minutes % 60) + ' ' + t('minutes')].filter(Boolean).join(' ');
}
function button(action, inner, css = '', label = '', attrs = '') {
  return '<button type="button" data-do="' + escapeText(action) + '" class="' + css + '"' +
    (label ? ' aria-label="' + escapeText(label) + '"' : '') + (attrs ? ' ' + attrs : '') + '>' + inner + '</button>';
}
const control = (action, label, symbol, css = 'subtle', attrs = '') =>
  button(action, (symbol ? icon(symbol) : '') + '<span>' + escapeText(t(label)) + '</span>', css, '', attrs);
const primary = (action, key) => button(action, escapeText(t(key)) + icon('next'), 'primary');
const play = (id, label, large = false) => p.quiet && screen !== 'language' ? '' : button('play:' + id, icon('listen') +
  (large ? '<span>' + escapeText(label) + '</span>' : ''), large ? 'sound-large' : 'round sound', label);
// A preview may use a different language from the page. Set its language
// and reading direction before updating the live region.
function announce(text, code = p.lang, region = $('announcer')) {
  region.lang = code;
  region.dir = language(code).dir;
  region.textContent = text;
}
function notify(message, code, trigger) {
  clearTimeout(bannerTimer);
  const note = $('message');
  const prior = note.closest('.pick, .learning');
  if (prior) {
    prior.querySelector('[aria-describedby="message"]')?.removeAttribute('aria-describedby');
    note.hidden = true;
    $('announcer').after(note);
  }
  // Keep instructions above the language choices and a missing greeting
  // just below its row. Let the learner read until they choose again.
  const pick = message && screen === 'language' && $('stage').querySelector('.pick');
  const tile = trigger?.closest('.language-tile');
  const source = pick && (tile ? trigger : pick.querySelector('.listen'));
  const task = message && screen === 'learn' && $('stage').querySelector('.learning > .question, .learning > .example');
  if (pick) {
    if (tile) tile.after(note);
    else pick.querySelector('.language-grid').prepend(note);
    source.setAttribute('aria-describedby', note.id);
  } else if (task) {
    // A floating notice can cover all the picture answers on a short phone.
    // Put it next to the task and keep it available until the next action.
    const group = trigger?.closest('.choices, .tip, .tools');
    (group || task).after(note);
    trigger?.setAttribute('aria-describedby', note.id);
  }
  announce(message, code, note);
  note.hidden = !message;
  if (!message) return;
  if (pick) {
    note.scrollIntoView?.({ block: 'nearest' });
    (tile || source).scrollIntoView?.({ block: 'nearest' });
  } else if (task) {
    const focus = document.activeElement;
    if (focus?.matches('.learning button')) focus.scrollIntoView?.({ block: 'nearest' });
  } else {
    bannerTimer = setTimeout(() => { note.hidden = true; }, 6000);
  }
}
function routeLibrary() {
  const hash = location.hash;
  const station = /^#(?:library|(?:studio-)?tab-[a-z]+|tvm-lab|playlist-lab|prelit-lab|waitlist-welcome-card|diagnostic-lab|pae-takehome-packet)(?:$|[?&;])/i;
  if (!station.test(hash) && !/[#&?;](?:(?:playlist|path|tab|sub|lesson)=|coach(?:[&?;]|$))/i.test(hash)) return false;
  const url = new URL('./pae-library.html', location.href);
  if (fromLink) url.searchParams.set('lang', fromLink);
  if (onLoaner()) url.searchParams.set('shared', '1');
  if (initialGoal) url.searchParams.set('goal', initialGoal);
  if (initialContrast) url.searchParams.set('theme', 'contrast');
  else if (initialNight) url.searchParams.set('theme', 'night');
  if (initialLarge) url.searchParams.set('large', '1');
  if (initialQuiet) url.searchParams.set('quiet', '1');
  if (hash !== '#library') url.hash = hash;
  location.replace(url.href);
  return true;
}
function libraryHref(activity) {
  const query = new URLSearchParams();
  query.set('lang', p.lang);
  if (onLoaner()) query.set('shared', '1');
  if (p.goal && model.goals.includes(p.goal)) query.set('goal', p.goal);
  if (activity) query.set('activity', activity);
  if (p.contrast) query.set('theme', 'contrast');
  else if (p.night) query.set('theme', 'night');
  if (p.large) query.set('large', '1');
  if (p.quiet) query.set('quiet', '1');
  return './pae-library.html?' + query.toString();
}
function nextPractice() {
  const local = language(p.lang);
  const [id, label] = {
    english: ['read-along-stories', local.stories],
    school: ['diglit-typing', local.typing],
    citizen: ['uscis-civics', t('civics')],
    drive: ['career-road-signs', t('road')],
    health: ['maine-forms-lab', local.clinicForm],
    job: ['career-nmrc-interview', t('interview')]
  }[p.goal];
  return '<a class="next-practice" href="' + escapeText(libraryHref(id)) + '">' + icon('book') +
    '<span><small>' + escapeText(t('library')) + '</small>' + escapeText(label) + '</span>' + icon('next') + '</a>';
}
function linkLibrary(css = '') {
  const note = language(p.lang).libraryNote;
  const link = escapeText(libraryHref());
  return '<a class="library ' + css + '" href="' + link + '">' + icon('book') +
    '<span>' + escapeText(t('library')) + (note ? '<small>' + escapeText(note) + '</small>' : '') + '</span></a>';
}
function explainMissingLibrary() {
  libraryNotice = true;
  go('offline');
}
function quiet() {
  return control('quiet', 'quiet', p.quiet ? 'mute' : 'listen', 'subtle quiet', 'aria-pressed="' + p.quiet + '"');
}
function speedControl() {
  if (p.quiet) return '';
  const label = t(p.slow ? 'normalSpeed' : 'slow');
  return button('speed', icon('speed') + '<span>' + escapeText(label) + '</span>', 'subtle speed',
    label + ' · ' + t('speed'), 'data-slow="' + p.slow + '"');
}
function instructions() {
  if (screen === 'learn') return lesson().answered ? 'good' : active().q.instruction;
  return ({ language: 'language', goal: 'goal', home: 'continue', result: 'done' })[screen];
}
function listenButton() {
  const line = instructions();
  if (!line) return '';
  return button('listen', icon(p.quiet ? 'mute' : 'listen') + escapeText(t('listen')), 'listen', t('listen') + ' · ' + t(line));
}
function available() {
  if (localKit) return 'localKit';
  return downloads.state.ready ? 'ready' : !navigator.onLine ? 'disconnected' : 'online';
}
function saveNote() {
  return currentError ? '' : '<p class="note" data-save-note>' + escapeText(t(!vault.name ? 'volatile' : 'saved')) + '</p>';
}
function backupChoice() {
  return '<p class="note">' + escapeText(t('private')) + '</p>' + control('backup', 'backup', 'download', 'outline');
}
function showSaveProblem() {
  if (!currentError || !p.goal || $('save-problem') ||
      !['home', 'learn', 'result', 'menu', 'privacy', 'phrases', 'focus'].includes(screen)) return;
  const panel = $('stage').querySelector('.compact');
  if (!panel) return;
  panel.querySelector('[data-save-note]')?.remove();
  // The first failed save may coincide with opening a lesson. Keep recovery
  // available even after the temporary message is dismissed or the page redraws.
  panel.prepend(screenFragment('<div class="tip no-print" id="save-problem"><strong role="status">' +
    escapeText(t(currentError)) + '</strong>' + (screen === 'privacy' ? '' : backupChoice()) + '</div>'));
}
function onLoaner() {
  return initialShared || vault.shared();
}
function visitChoice() {
  if (p.goal || onLoaner() || previous.includes('people')) return '';
  return '<div class="visit-choice">' + control('people', 'shared', 'people', 'outline') +
    '<span>' + escapeText(t(vault.name ? 'saved' : 'guest')) + '</span></div>';
}
function visitSwitch() {
  return p.goal && onLoaner() && !['pin', 'confirm', 'menu', 'people', 'privacy'].includes(screen);
}
function bar() {
  if (screen === 'show') return '<div class="bar">' + button('back', icon('back'), 'round back', t('back')) + '</div>';
  const atStart = ['language', 'home', 'people'].includes(screen) && !previous.length;
  const left = atStart ? '<span class="brand" lang="en">' + icon('book') + 'AlloFlow</span>' :
    button('back', icon('back') + '<span class="wide">' + escapeText(t('back')) + '</span>', 'subtle back', t('back'));
  return '<div class="bar">' + left + '<div class="right">' +
    button('offline', '<span id="connection">' + connection() + '</span>', 'connection', '', 'aria-describedby="offline-description"') +
    '<span id="offline-description" class="sr-only">' + escapeText(t('offline')) + '</span>' +
    button('menu', icon('menu'), 'round menu', t('more')) + '</div></div>' +
    (visitSwitch() ? control('people', 'switch', 'people', 'subtle visit-switch') : '');
}
function connection() {
  const key = downloads.state.verifying ? 'checking' : downloads.state.busy ? (downloads.state.removing ? 'remove' : 'downloading') : available();
  return icon(({ ready: 'check', online: 'wifi', localKit: 'book' })[key] || 'download') + escapeText(t(key));
}
function header(key, artKey) {
  const narration = instructions() ? '' : button('explain:' + key, icon(p.quiet ? 'mute' : 'listen'),
    'round sound', t('listen') + ' · ' + t(key));
  return '<div class="section-heading">' + (artKey ? art(artKey) : '') + '<div class="between"><h1 tabindex="-1">' +
    escapeText(t(key)) + '</h1>' + narration + '</div></div>';
}
function startScreen() {
  const tiles = languages.map(item =>
    '<div class="language-tile" lang="' + item.code + '" dir="' + item.dir + '">' +
    button('language:' + item.code, escapeText(item.name), 'select-language') +
    play('preview-' + item.code, course.ui[item.code].preview + ' · ' + item.name) + '</div>').join('');
  return '<div class="start"><div class="welcome"><div><p class="eyebrow" lang="en">Learning Lab</p>' +
    '<h1 tabindex="-1">' + escapeText(t('intro')) + '</h1></div>' + coast + '</div>' +
    '<section class="pick" aria-labelledby="language-heading">' + visitChoice() + '<div class="between">' +
    '<h2 id="language-heading">' + escapeText(t('language')) + '</h2>' + listenButton() + '</div>' +
    '<div class="language-grid">' + tiles + '</div></section></div>';
}
function goalScreen() {
  return '<div class="compact"><div class="between">' + control('language', 'languageChange', 'globe') +
    listenButton() + '</div>' + header('goal') + visitChoice() + '<div class="goal-grid' + (p.quiet ? '' : ' with-audio') + '">' +
    model.goals.map(goal => '<div class="goal-option">' +
      button('goal:' + goal, art(goal) + '<span>' + escapeText(t(goal)) + '</span>',
        'goal-card goal-' + goal, '', 'lang="' + p.lang + '"') +
      (p.quiet ? '' : button('hear-goal:' + goal, icon('listen'), 'round sound goal-preview',
        t('listen') + ' · ' + t(goal))) + '</div>').join('') +
    '</div><div class="between tools">' + control('help', 'help', 'help', 'help',
      'id="help-choose" aria-controls="help-box" aria-expanded="false"') + quiet() + '</div>' +
    '<div id="help-box" hidden></div>' + (visitChoice() ? '' : saveNote()) + '</div>';
}
// A learner can try the actual greeting in both languages before choosing
// a goal. This preview is outside the lesson, timer and progress record.
function openSample(narrate) {
  const box = $('help-box');
  const button = $('help-choose');
  button.setAttribute('aria-expanded', 'true');
  box.replaceChildren(screenFragment('<p>' + escapeText(t('helpText')) + '</p>' + contentCard('pol-09', true) + primary('try-english', 'english')));
  box.hidden = false;
  box.scrollIntoView?.({ block: 'nearest' });
  if (!narrate) return;
  announce(t('helpText'));
  if (!p.quiet) instruction('helpText', button, [], () => {
    const pair = box.querySelector('.say-pair');
    if (pair) playPair('pol-09', pair);
    else playClip('card-pol-09', box.querySelector('[data-do="play:card-pol-09"]'));
  });
}
function homeScreen() {
  const track = state();
  const unit = sets[model.currentSet(p)];
  const row = lesson() || track.paused[p.short ? 'quick' : 'full'][model.currentSet(p)];
  const step = row ? (fmt(row.step + 1) + ' / ' + fmt(model.activities(row, p.short).length)) : '';
  const due = track.practiceAgain.some(item => item.due <= today());
  const pills = [
    track.number > 0 ? '<span class="home-pill">' + icon('check') + '<span>' + escapeText(t('lessons')) + ': <bdi>' + fmt(track.number) + '</bdi></span></span>' : '',
    due ? '<span class="home-pill is-due">' + icon('replay') + '<span>' + escapeText(t('revisit')) + '</span></span>' : ''
  ].filter(Boolean).join('');
  return '<div class="compact"><div class="between"><p class="eyebrow">' + escapeText(t(p.goal)) + '</p>' + listenButton() +
    '</div><div class="resume">' + art(cards[unit.opening].image) + '<div><p>' + escapeText(t('today')) +
    (step ? ' · <bdi>' + step + '</bdi>' : '') + '</p><h1 tabindex="-1">' + escapeText(t(unit.skill)) + '</h1>' +
    (pills ? '<div class="home-pills">' + pills + '</div>' : '') + '</div></div>' +
    '<div class="stack">' + primary('continue', 'continue') +
    control('length', p.short ? 'switchFull' : 'switchShort', 'timer', 'outline') + '</div>' +
    '<div class="between tools">' + control('focus', 'focus', 'target') + (p.phrases.length ? control('phrases', 'myPhrases', 'kept') : '') + '</div>' +
    '<div class="between tools">' + control('record', 'record', 'record') + quiet() + '</div>' + nextPractice() + saveNote() + '</div>';
}
function active() {
  const l = lesson();
  const list = model.activities(l, p.short);
  const stage = list[l.step];
  const earlier = stage === 'revisit' ? l.revisit : null;
  return { l, list, kind: earlier?.kind || stage, q: model.question(l, stage), unit: sets[earlier?.id || l.id], earlier };
}
function contentCard(key, preview = false) {
  const card = cards[key], meaning = card.meaning?.[p.lang];
  const pair = meaning && p.lang !== 'en' && !p.quiet && (language(p.lang).recorded || audio.hasVoice(p.lang))
    ? button('pair:' + key, icon('listen') + '<bdi>' + escapeText(language(p.lang).name) + '</bdi>' + icon('next') + en('English'),
      'outline say-pair', t('listen') + ' · ' + language(p.lang).name + ' · English') : '';
  const echo = !preview && screen === 'learn' && !p.quiet
    ? button('echo:' + key, icon('englishReply') + '<span>' + escapeText(t('practiceSay')) + '</span>', 'outline say-echo') : '';
  return '<div class="example">' + (!preview && model.phrases.includes(key) ? bookmark(key) : '') + art(card.image) +
    '<div class="bilingual"><div class="english-line">' + en(card.en) + play('card-' + key, t('listen') + ' · English') + '</div>' +
    (meaning ? '<div class="gloss"><span>' + escapeText(meaning) + '</span>' + play('native-' + key, t('listen') + ' · ' + language(p.lang).name) + '</div>' : '') +
    '</div>' + (pair || echo ? '<div class="say-actions">' + pair + echo + '</div>' : '') +
    (echo ? '<div id="echo-cue" class="echo-cue" role="status" hidden></div>' : '') + '</div>';
}
function option(q, value, i, l) {
  const card = value[0] === '@' ? cards[value.slice(1)] : null;
  const correct = i === q.answer && (l.answered || l.hint);
  const incorrect = !l.answered && attempt === i;
  const label = card ? card.en : value;
  const illustration = q.visual ? choicePicture(label) : '';
  const item = q.pictures ? art(card.image, label) : illustration + en(label);
  const css = 'answer' + (correct ? ' right-answer' : '') + (incorrect ? ' wrong-answer' : '');
  return '<div class="choice">' + button('answer:' + i, item +
    (correct ? icon('check') : incorrect ? icon('close') : ''), css, '', l.answered ? 'aria-disabled="true"' : '') +
    (q.pictures ? '' : play('option-' + i, t('listen') + ' · ' + label)) + '</div>';
}
function taskView(q, kind, l) {
  if (q.card && !q.choices) return contentCard(q.card);
  if (!q.choices) return '<div class="example">' + art(q.image) + '<div class="english-line">' + en(q.text) + play('prompt', t('listen') + ' · English') + '</div></div>';
  const card = cards[q.listen || q.card];
  const prompt = q.text || card?.en;
  const demonstrated = l.hint || l.answered || (l.focus === 'reading' && kind === 'word') || l.focus === 'support';
  const hidden = (q.listen || q.match) && !p.quiet && !demonstrated && !l.caption;
  const promptOnly = !q.image && !q.pictures;
  let block = '<div class="question' + (promptOnly ? ' long' : '') + '">';
  if (q.image) block += art(q.image, card?.en);
  if (q.passage) block += '<p class="passage">' + en(q.passage) + '</p>';
  if (prompt) {
    block += '<div class="question-line">' + play('prompt', t('listen') + ' · English', !!(q.listen || q.match)) +
      '<div id="caption"' + (hidden ? ' hidden' : '') + '>' + en(prompt) + '</div></div>';
    if (hidden) block += control('reveal', 'reveal', 'eye');
  }
  if (q.question) block += '<div class="english-line">' + en(q.question) +
    play('question', t('listen') + ' · ' + q.question) + '</div>';
  if (card?.meaning?.[p.lang] && (q.pictures || demonstrated || q.card || p.quiet)) {
    block += '<div class="gloss">' + escapeText(card.meaning[p.lang]) + play('native-' + (q.listen || q.card), t('listen') + ' · ' + language(p.lang).name) + '</div>';
  }
  block += '</div>';
  if ((l.tries || l.hint) && !l.answered) {
    const correct = q.choices[q.answer];
    const target = correct.startsWith('@') ? cards[correct.slice(1)] : null;
    const hint = kind === 'letter' ? card.letter.cue : q.why || card?.example;
    const clue = q.match ? (l.hint ? choicePicture(correct) + en(correct) : p.quiet ?
      icon('eye') + en(correct) : icon('listen') + escapeText(t('replay'))) :
      en(hint) + (l.hint ? '<div>' + (target ? art(target.image) + en(target.en) : en(correct)) + '</div>' : '');
    const hearHint = !q.match && !p.quiet ? play('hint', t('listen') + ' · ' + t('clue')) : '';
    block += '<div class="tip' + (hearHint ? ' has-audio' : '') + '" role="status"><div class="tip-body">' +
      (l.tries ? '<strong>' + escapeText(t('again')) + '</strong> ' : '') + clue + '</div>' + hearHint + '</div>';
  }
  if ((kind === 'reply' || q.match) && q.choices.every(value => !!choicePicture(value))) q.visual = true;
  block += '<div class="choices' + (q.pictures ? ' pictures' : kind === 'letter' ? ' letters' : q.visual ? ' scenes' : '') + '">' +
    q.choices.map((value, i) => option(q, value, i, l)).join('') + '</div>';
  return block;
}
function lessonScreen() {
  const { l, list, q, kind, unit, earlier } = active();
  const step = fmt(l.step + 1) + ' / ' + fmt(list.length);
  const label = l.answered ? 'good' : q.instruction;
  const focus = l.focus === 'normal' ? '' : '<span class="adapt">' + escapeText(t(l.focus)) + '</span>';
  return '<div class="compact learning">' +
    '<div class="between"><span class="eyebrow">' + escapeText(t(earlier ? 'revisit' : 'today')) + '</span>' +
    control('length', p.short ? 'switchFull' : 'switchShort', 'timer') + '</div>' +
    '<div class="unit-line"><strong>' + escapeText(t(unit.skill)) + '</strong><bdi>' + step + '</bdi></div>' +
    '<progress aria-label="' + escapeText(t('today')) + '" value="' + (l.step + 1) + '" max="' + list.length + '"></progress>' +
    (earlier ? '<p class="revisit-note">' + icon('replay') + escapeText(t('revisitNote')) + '</p>' : '') +
    '<div class="between prompt-title"><h1 tabindex="-1">' + escapeText(t(label)) + '</h1>' + listenButton() + '</div>' +
    taskView(q, kind, l) +
    '<div class="step-buttons">' + (q.choices && !l.answered ?
      (!l.hint ? control('hint', 'clue', 'help') : '') :
      primary('next', l.step === list.length - 1 ? 'finish' : 'next')) +
    '</div><div class="between tools">' + speedControl() + quiet() + '</div>' +
    (p.quiet ? '<p class="note">' + escapeText(t('quietText')) + '</p>' : '') + (focus || saveNote()) + '</div>';
}
function followUp() {
  const notes = [];
  const last = p.evidence[p.evidence.length - 1];
  if (last && last.first < last.checks && vault.name && !vault.failed) notes.push('reviewLater');
  if (!localKit && !onLoaner() && downloads.state.supported && !downloads.state.ready && !downloads.state.busy && navigator.onLine &&
      model.summary(p).lessons === 1) notes.push('offlineInvite');
  return notes;
}
function resultScreen() {
  const row = p.evidence[p.evidence.length - 1];
  const notes = followUp();
  const invite = notes.includes('offlineInvite') ? button('offline', icon('download') + '<span>' +
    escapeText(t('offlineInvite')) + ' <bdi>~' + packSize('guided') + ' MB</bdi></span>', 'invite') : '';
  const next = sets[model.currentSet(p)];
  const total = byGoal[p.goal].length;
  const done = new Set(p.evidence.filter(item => item.goal === p.goal).map(item => item.id)).size;
  const goalProgress = '<div class="result-goal-progress"><div class="between"><span>' + escapeText(t(p.goal)) +
    '</span><bdi>' + fmt(done) + ' / ' + fmt(total) + '</bdi></div><progress aria-label="' +
    escapeText(t(p.goal) + ' · ' + fmt(done) + ' / ' + fmt(total)) + '" value="' + done + '" max="' + total + '"></progress></div>';
  return '<div class="compact done"><div class="between"><p class="eyebrow">' + escapeText(t(p.goal)) + '</p>' +
    listenButton() + '</div><div class="medal">' + icon('star') + '</div>' + header('done') +
    '<h2>' + escapeText(t(row.skill)) + '</h2>' + goalProgress + invite +
    (lastBadge ? '<p class="badge">' + escapeText(t('milestone') + ' · ' + period(lastBadge * 60000)) + '</p>' : '') +
    '<p>' + escapeText(t('upNext')) + ' · ' + escapeText(t(next.skill)) + '</p>' +
    '<div class="stack">' + primary('continue', 'another') + control('unit:' + row.id, 'revisit', 'replay', 'outline') +
    control('record', 'record', 'record', 'outline') +
    control('home', 'home', 'home') + '</div>' +
    nextPractice() + (notes.includes('reviewLater') ? '<p class="note">' + escapeText(t('reviewLater')) + '</p>' : '') +
    saveNote() + '</div>';
}
function menuScreen() {
  let actions = '';
  if (p.goal) actions = control('home', 'home', 'home') + control('goal-edit', 'goalChange', 'target') +
    control('focus', 'focus', 'star') + control('phrases', 'myPhrases', p.phrases.length ? 'kept' : 'bookmark') + control('record', 'record', 'record');
  return '<div class="compact">' + header('more') + '<nav class="list">' + actions +
    control('language', 'languageChange', 'globe') + quiet() +
    control('large', 'largeText', p.large ? 'check' : 'eye', 'subtle comfort', 'aria-pressed="' + Boolean(p.large) + '"') +
    control('contrast', 'highContrast', p.contrast ? 'check' : 'eye', 'subtle comfort', 'aria-pressed="' + Boolean(p.contrast) + '"') +
    control('night', 'nightMode', p.night ? 'check' : 'eye', 'subtle comfort', 'aria-pressed="' + Boolean(p.night) + '"') +
    control('offline', 'offline', 'download') +
    (p.goal ? control('privacy', 'storage', 'lock') : control('restore', 'restore', 'record')) +
    control('people', 'switch', 'people') + linkLibrary() + '</nav><div class="lab-note"><h2 lang="en">Portland Adult Education · Learning Lab</h2><p>' +
    escapeText(t('lab')) + '</p><p lang="en" dir="ltr">14 Locust Street · Room 2 · Portland, ME</p></div></div>';
}
function bookmark(key) {
  const kept = p.phrases.includes(key);
  const label = t(kept ? 'dropPhrase' : 'keepPhrase');
  return button('keep:' + key, icon(kept ? 'kept' : 'bookmark'), 'round keep',
    label + ' · ' + cards[key].en, 'title="' + escapeText(label) + '" aria-pressed="' + kept + '"');
}
function cardLanguage(key) {
  return key === 'hlth-01' && p.lang !== 'en'
    ? '<span class="card-language" lang="en" dir="ltr">' + escapeText(language(p.lang).englishName) + '</span>' : '';
}
const phraseGroups = [
  ['', 'allPhrases', ''],
  ['clinic', 'clinic', 'clinic', 'hlth-'],
  ['bus', 'bus', 'bus', 'city-'],
  ['work', 'work', 'work', 'work-'],
  ['class', 'class', 'school', 'lab-'],
  ['conversation', 'conversation', 'welcome', 'pol-']
];
function phrasesScreen() {
  const preferred = ['hlth-01', 'lab-02', 'pol-07', 'pol-02'];
  const rest = [...new Set([...preferred, ...model.phrases])].filter(key => !p.phrases.includes(key));
  const activeGroup = phraseGroups.find(g => g[0] === phraseFilter && (!g[3] || rest.some(k => k.startsWith(g[3]))));
  const current = activeGroup ? activeGroup[0] : '';
  const shown = activeGroup?.[3] ? rest.filter(k => k.startsWith(activeGroup[3])) : rest;
  const hear = (id, code) => button('play:' + id, icon('listen') + '<bdi lang="' + code + '">' +
    escapeText(language(code).name) + '</bdi>', 'phrase-play', t('listen') + ' · ' + language(code).name);
  function phrase(key, paper = false) {
    const card = cards[key];
    const words = art(card.image) + '<span>' + en(card.en) + cardLanguage(key) + (card.meaning[p.lang] ?
      '<small>' + escapeText(card.meaning[p.lang]) + '</small>' : '') + '</span>';
    if (paper) return '<li>' + words + '</li>';
    return '<li><div class="phrase-row">' + button('show:' + key, words, 'phrase-open', t('showPhrase') + ' · ' +
      card.en + (card.meaning[p.lang] ? ' · ' + card.meaning[p.lang] : '')) + bookmark(key) + '</div>' +
      (p.quiet ? '' : '<div class="phrase-audio">' + hear('card-' + key, 'en') +
        (card.meaning[p.lang] ? hear('native-' + key, p.lang) : '') + '</div>') + '</li>';
  }
  const list = keys => '<ul class="phrase-list">' + keys.map(key => phrase(key)).join('') + '</ul>';
  const filters = '<div class="phrase-filters" role="group" aria-label="' + escapeText(t('allPhrases')) + '">' +
    phraseGroups.filter(g => !g[3] || rest.some(k => k.startsWith(g[3]))).map(([id, label, pic]) =>
      button('phrase-filter:' + id, (pic ? art(pic) : icon('book')) + '<span>' + escapeText(t(label)) + '</span>',
        'phrase-chip', '', 'aria-pressed="' + (current === id) + '"')).join('') + '</div>';
  return '<div class="compact phrase-book no-print">' + header('myPhrases') + '<p>' + escapeText(t('phraseTip')) + '</p>' +
    '<div class="between tools">' + speedControl() + quiet() + (p.phrases.length ? control('print', 'print', 'print') : '') + '</div>' +
    (p.phrases.length ? list(p.phrases) + saveNote() : '') +
    (rest.length ? '<details id="more-phrases"' + (p.phrases.length ? '' : ' open') + '><summary>' +
      escapeText(t(p.phrases.length ? 'morePhrases' : 'allPhrases')) + '</summary>' + filters + list(shown) + '</details>' : '') +
    '</div><ul class="phrase-paper">' + p.phrases.map(key => phrase(key, true)).join('') + '</ul>';
}
function showScreen() {
  const card = cards[shownPhrase];
  return '<div class="compact display-card" lang="en" dir="ltr">' + art(card.image) + '<h1 tabindex="-1">' +
    escapeText(card.en) + '</h1>' + cardLanguage(shownPhrase) +
    (p.quiet ? '' : '<div class="display-actions">' + play('card-' + shownPhrase, 'Listen', true) +
      '<span lang="' + p.lang + '" dir="' + language(p.lang).dir + '">' + speedControl() + '</span></div>') + '</div>';
}
function keepPhrase(key, trigger) {
  if (!model.phrases.includes(key)) return;
  const index = p.phrases.indexOf(key);
  if (index === -1) p.phrases.unshift(key);
  else p.phrases.splice(index, 1);
  save();
  if (screen === 'learn') {
    // Keep the lesson audio and the position of the Next button intact.
    trigger.replaceWith(screenFragment(bookmark(key)));
  } else {
    const expanded = $('more-phrases')?.open;
    draw(false);
    if ($('more-phrases') && (expanded || index !== -1)) $('more-phrases').open = true;
  }
  const next = $('stage').querySelector('[data-do="keep:' + key + '"]');
  next?.focus({ preventScroll: screen === 'learn' });
  announce(t('myPhrases') + ' · ' + fmt(p.phrases.length));
}
function focusScreen() {
  const modes = ['', 'normal', 'support', 'challenge'];
  const paused = state().paused[p.short ? 'quick' : 'full'];
  const completed = new Set(p.evidence.filter(row => row.goal === p.goal).map(row => row.id));
  const topic = id => {
    const row = lesson()?.id === id ? lesson() : paused[id];
    const saved = row ? '<small class="resume-step">' + escapeText(t('continue')) + ' · <bdi>' + fmt(row.step + 1) +
      ' / ' + fmt(model.activities(row, p.short).length) + '</bdi></small>' : '';
    const done = completed.has(id);
    const mark = done ? '<span class="topic-done">' + icon('check') + '<span class="sr-only">' + escapeText(t('good')) + '</span></span>' : '';
    const card = cards[sets[id].opening];
    return '<div class="topic' + (done ? ' is-done' : '') + '">' + button('unit:' + id, art(card.image) +
      '<span><span class="topic-title">' + escapeText(t(sets[id].skill)) + mark + '</span>' +
      '<small>' + en(card.en) + '</small>' + saved + '</span>', 'subtle') +
      (p.quiet ? '' : play('topic-' + id, t('listen') + ' · ' + card.en)) + '</div>';
  };
  return '<div class="compact">' + header('focus') + '<h2 class="pace-title">' + escapeText(t('newPace')) + '</h2><div class="list">' +
    modes.map(mode => control('pace:' + mode, mode || 'guide', state().focus === mode ? 'check' : 'target', 'subtle',
      'aria-pressed="' + (state().focus === mode) + '"')).join('') +
    '</div><h2>' + escapeText(t(p.goal)) + '</h2><div class="list focus">' +
    byGoal[p.goal].map(topic).join('') + '</div></div>';
}
function milestones(ms) {
  return '<h2>' + escapeText(t('milestone')) + '</h2><ol class="milestones">' +
    thresholds.map(n => '<li' + (ms >= n * 60000 ? ' class="met"' : '') + '>' +
      (ms >= n * 60000 ? '<span aria-hidden="true">✓ </span><span class="sr-only">' + escapeText(t('good')) + '</span>' : '') +
      escapeText(period(n * 60000)) + '</li>').join('') + '</ol>';
}
// A teacher preview starts with one lesson. Keep the selection out of progress,
// the address bar, the printable area and the body of a shared message.
let reviewChoice = '', reviewInEnglish = false;
function reviewRows() {
  const rows = p.evidence.slice().reverse();
  if (reviewChoice.startsWith('goal-')) return rows.filter(row => row.goal === reviewChoice.slice(5)).slice(0, 42);
  if (reviewChoice === '') return rows.filter(row => row.goal === p.goal).slice(0, 1);
  return rows[Number(reviewChoice)] ? [rows[Number(reviewChoice)]] : [];
}
function reviewPicker(selected) {
  const rows = p.evidence.slice().reverse();
  if (!rows.length) return '';
  let visible = t('chooseRecord');
  const option = (id, text, picked) => {
    if (picked) visible = text;
    return '<option value="' + id + '"' + (picked ? ' selected' : '') + '>' + escapeText(text) + '</option>';
  };
  const groups = [p.goal, ...model.goals.filter(g => g !== p.goal)].map(goal => {
    const items = rows.filter(row => row.goal === goal);
    if (!items.length) return '';
    const all = 'goal-' + goal;
    const single = items.map(row => option(rows.indexOf(row), t(row.skill) + ' · ' + dateLabel(row.day) + ' · ' +
      t(row.short ? 'short' : 'full') + ' · ' + '\u2066' + cards[sets[row.id].opening].en + '\u2069',
      selected.length === 1 && row === selected[0])).join('');
    return '<optgroup label="' + escapeText(t(goal)) + '">' + single + (items.length > 1 ?
      option(all, t('recentGoal') + ' (' + fmt(Math.min(42, items.length)) + ')', reviewChoice === all) : '') + '</optgroup>';
  }).join('');
  // Use the native picker for keyboards and phone menus. Its one-line
  // display clips long names, so wrap the same label on the closed control.
  const picker = rows.length === 1 && rows[0].goal === p.goal ? '' :
    '<label for="pick-record">' + escapeText(t('chooseRecord')) + '</label><div class="record-choice">' +
    '<span aria-hidden="true" dir="auto">' + escapeText(visible) + '</span>' + icon('expand') +
    '<select id="pick-record">' + (!selected.length ? option('', t('chooseRecord'), true) : '') + groups + '</select></div>';
  if (!picker && p.lang === 'en') return '';
  return '<div class="review-pick no-print">' + picker +
    (p.lang !== 'en' && selected.length ? button('record-language', icon('globe') + (reviewInEnglish ? escapeText(language(p.lang).name) :
      en('English')), 'subtle', t('review') + ' · ' + (reviewInEnglish ? language(p.lang).name : 'English'),
      'id="record-language"') : '') + '</div>';
}
function reviewExample(row) {
  const set = sets[row.id], prompt = cards[set.prompt], response = set.options[0];
  const phrase = prompt?.en || set.prompt;
  const answer = response.startsWith('@') ? cards[response.slice(1)] : null;
  const value = answer?.en || response;
  const lines = [{ text: phrase, audio: prompt?.audio || set.audio }];
  if (set.question) lines.push({ text: set.question, audio: set.questionAudio });
  lines.push({ text: value, audio: answer?.audio || 'pae_bridge_audio/' + course.answerClips[value] + '.mp3' });
  return lines;
}
function teacherPreview(rows) {
  const code = reviewInEnglish ? 'en' : p.lang;
  const label = key => escapeText(course.ui[code][key]);
  const number = n => n.toLocaleString(code);
  function example(row) {
    if (row.replyFirst === undefined) return '';
    const lines = reviewExample(row);
    const outcome = first => '<small>' + label(first ? 'checkFirst' : 'helpUsed') + '</small>';
    const prompt = lines.slice(0, -1).map(line => '<p>' + en(line.text) + '</p>').join('');
    // These are separate activities. Never present a different listening
    // target as a second answer to the preceding question.
    const heading = (n, key, id) => '<div class="between"><strong>' +
      (row.sample !== undefined ? number(n) + ' · ' : '') + label(key) + '</strong>' +
      play(id, course.ui[code].listen + ' · ' + course.ui[code][key] + ' · English') + '</div>';
    function answerLine(value, first, symbol) {
      // Reuse the lesson picture on paper. Embedding it as an image keeps
      // clock-face numbers and sign lettering out of the shared plain text.
      const drawing = choicePicture(value);
      const picture = drawing ? '<img width="64" height="64" alt="" src="data:image/svg+xml,' +
        encodeURIComponent(drawing.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ')) + '">' : '';
      return '<div class="sample-line">' + picture + '<div>' + icon(symbol) + en(value) +
        outcome(first) + '</div></div>';
    }
    const sample = row.sample !== undefined ? '<div class="worked-example">' +
      heading(2, sets[row.id].apply, 'sample') +
      answerLine(sets[row.id].options[row.sample], row.sampleFirst, 'listen') + '</div>' : '';
    return '<div class="worked-example">' + heading(1, 'exampleText', 'example') +
      prompt + answerLine(lines[lines.length - 1].text, row.replyFirst, 'englishReply') + '</div>' + sample;
  }
  const evidence = rows.map(row => '<li><p><strong>' + label(row.skill) + '</strong> · ' + escapeText(dateLabel(row.day, code)) +
    '</p><p>' + en(cards[sets[row.id].opening].en) + '</p><p>' + label('checkFirst') + ' <bdi>' +
    number(row.first) + '/' + number(row.checks) + '</bdi> · ' + label('helpUsed') + ' ' + number(row.checks - row.first) + '</p>' +
    (row.revisited ? '<p>' + label('revisit') + ' · ' + label(sets[row.revisited].skill) + '</p>' : '') +
    (rows.length === 1 ? example(row) : '') + '</li>').join('');
  return '<article id="receipt" lang="' + code + '" dir="' + language(code).dir + '"><p class="eyebrow" lang="en">AlloFlow · Learning Lab</p>' +
    '<div class="section-heading"><div class="between"><h1 tabindex="-1">' + label('review') + '</h1>' +
    button('explain:review', icon(p.quiet ? 'mute' : 'listen'), 'round sound', t('listen') + ' · ' + t('review')) + '</div></div>' +
    (rows.length ? '<p><strong>' + label(rows[0].goal) + '</strong></p><p>' + label('evidence') + '</p>' +
      '<ol class="evidence">' + evidence + '</ol>' : '<p>' + label('noLessons') + '</p>') +
    '<p class="disclaimer">' + label('personal') + '</p></article>';
}
function personalRecord() {
  const sum = model.summary(p);
  const stats = [[period(sum.time), 'time'], [fmt(sum.lessons), 'lessons'], [fmt(sum.days), 'days'], [fmt(sum.completed), 'action']];
  const suggestions = sets[model.currentSet(p)];
  const skillList = sum.skills.map(key => '<li>' + escapeText(t(key)) + '</li>').join('');
  const goalProgress = Object.keys(p.paths).map(goal => {
    const total = byGoal[goal].length;
    const done = new Set(p.evidence.filter(row => row.goal === goal).map(row => row.id)).size;
    const label = t(goal);
    return '<li><div class="between"><strong>' + escapeText(label) + '</strong><bdi>' + fmt(done) + ' / ' + fmt(total) +
      '</bdi></div><progress aria-label="' + escapeText(label + ' · ' + fmt(done) + ' / ' + fmt(total)) +
      '" value="' + done + '" max="' + total + '"></progress></li>';
  }).join('');
  return '<article id="receipt"><p class="eyebrow" lang="en">AlloFlow · Learning Lab</p>' + header('record') +
    '<p class="slip-name" lang="en" dir="ltr"><span>Name (write on paper only):</span><span class="slip-blank" aria-hidden="true"></span></p>' +
    '<p><strong>' + Object.keys(p.paths).map(goal => escapeText(t(goal))).join(' · ') + '</strong> · ' + escapeText(dateLabel(today())) +
    '</p><dl class="stats">' + stats.map(([value, key]) => '<div><dt>' + escapeText(t(key)) + '</dt><dd>' +
      escapeText(value) + '</dd></div>').join('') + '</dl>' +
    (goalProgress ? '<ul class="goal-progress">' + goalProgress + '</ul>' : '') + milestones(sum.time) +
    (skillList ? '<h2>' + escapeText(t('skills')) + '</h2><ul class="skills">' + skillList + '</ul>' : '') +
    '<h2>' + escapeText(t('upNext')) + '</h2><p>' + escapeText(t(suggestions.skill)) + ' · ' + en(cards[suggestions.opening].en) + '</p>' +
    '<p class="disclaimer">' + escapeText(t('personal')) + '</p></article>';
}
function recordScreen(review) {
  const rows = review ? reviewRows() : [];
  const visible = !review || rows.length > 0;
  return '<div class="compact records">' + (review ? reviewPicker(rows) + teacherPreview(rows) : personalRecord()) +
    '<div class="no-print stack">' + (visible ? '<p class="note">' + escapeText(t(review ? 'previewOnly' : 'privacyNotice')) + '</p>' +
    control('print', review ? 'print' : 'printSummary', 'print', 'primary') + control('share', navigator.share ? 'share' : 'save', navigator.share ? 'share' : 'download', 'outline') : '') +
    control(review ? 'record' : 'review', review ? 'record' : 'review', 'record') +
    (!review ? control('backup', 'backup', 'download') : '') +
    control('privacy', 'storage', 'lock') + '</div></div>';
}
function refreshReview(target) {
  draw(false);
  $(target)?.focus({ preventScroll: true });
  const rows = reviewRows();
  announce(rows.length ? t(rows[0].goal) + ' · ' + fmt(rows.length) + ' · ' + t('previewOnly') : t('noLessons'));
}
document.addEventListener('change', event => {
  if (screen === 'review' && event.target === $('pick-record')) {
    reviewChoice = event.target.value;
    refreshReview('pick-record');
  }
});
function updateDownloadStatus() {
  const status = $('connection');
  if (status) status.replaceChildren(screenFragment(connection()));
  const region = $('progress-region');
  if (!region) return;
  const d = downloads.state;
  const quotaFull = !localKit && d.supported && !d.verifying && !d.busy && Boolean(d.quota || d.error === 'storageFull');
  const key = localKit ? 'kitHelp' : !d.supported ? 'unsupported' : d.verifying ? 'checking' : d.busy ? (d.removing ? 'remove' : 'downloading') : quotaFull ? 'storageFull' : d.stale ? 'oldVersion' : d.error || available();
  $('progress-text').textContent = t(key);
  region.classList.toggle('storage-full', quotaFull);
  const canPlay = localKit || d.ready;
  if (!canPlay || testLanguage !== p.lang || d.busy) testResult = '';
  $('audio-warning').hidden = !canPlay || d.busy || !d.audioIssue || !!testResult;
  $('audio-check').hidden = !canPlay || d.busy;
  $('audio-check-result').textContent = testResult ? t(testResult) : '';
  $('audio-check-result').hidden = !testResult;
  $('audio-reply').hidden = testResult !== 'audioPlayed';
  $('audio-check').classList.toggle('heard', testResult === 'audioYes');
  $('audio-check').classList.toggle('no-sound', testResult === 'audioTips');
  $('audio-test-label').textContent = t(testResult ? 'replay' : 'audioTest');
  $('audio-test-quiet').hidden = !p.quiet;
  $('audio-test-label').parentElement.hidden = p.quiet;
  if (d.library) libraryNotice = false;
  $('library-notice').hidden = !libraryNotice;
  if (localKit || !d.supported) return;
  $('resume-pack').hidden = key !== 'missing';
  $('saved-languages').hidden = !d.available.length || d.busy;
  $('installed-names').replaceChildren(screenFragment(d.available.map(code => {
    const name = language(code).name;
    return '<span class="saved-chip"><bdi lang="' + code + '">' + escapeText(name) + '</bdi>' +
      button('remove-lang:' + code, icon('close'), 'chip-remove', t('remove') + ' · ' + name, 'data-download') + '</span>';
  }).join('')));
  const est = $('storage-estimate');
  if (est) {
    const mb = bytes => fmt(bytes >= 1e7 ? Math.round(bytes / 1e6) : Math.ceil(bytes / 1e5) / 10);
    const show = d.storageQuota > 0;
    est.hidden = !show;
    const usage = document.createElement('bdi');
    usage.textContent = '~' + mb(d.storageUsed || 0) + ' MB / ' + mb(d.storageQuota) + ' MB';
    est.replaceChildren(...(show ? [usage] : []));
  }
  const meter = $('download-meter');
  meter.hidden = !d.busy;
  if (d.total) { meter.max = d.total; meter.value = d.current; }
  else meter.removeAttribute('value');
  $('count-files').textContent = d.busy && d.total ? fmt(d.current) + ' / ' + fmt(d.total) : '';
  document.querySelectorAll('[data-download]').forEach(b => b.disabled = d.busy || !d.supported);
  $('check-download').hidden = !d.present || d.trackOnly;
  $('clear-downloads').hidden = !d.present;
  $('guided-badge').hidden = !d.ready;
  $('library-badge').hidden = !d.library;
  $('guided-save').hidden = d.ready && !d.stale;
  $('library-save').hidden = d.library && !d.stale;
  $('saved-return').hidden = !d.ready || d.busy;
}
function testSavedAudio(button) {
  if ((!localKit && !downloads.state.ready) || downloads.state.busy) return;
  if (p.quiet) { notify(t('quietText')); return; }
  testResult = '';
  testLanguage = p.lang;
  updateDownloadStatus();
  const finish = result => {
    if (screen !== 'offline' || testLanguage !== p.lang) return;
    testResult = result;
    updateDownloadStatus();
    if (result === 'audioPlayed') $('audio-reply').scrollIntoView?.({ block: 'nearest' });
  };
  // The file kit can only play relative MP3s. On the web, demand the saved
  // copies. Supplying no speech text prevents a voice from passing this test.
  const files = [cards.intro.audio];
  const localTest = nativeAudio(cards['pol-09'], p.lang);
  if (localTest) files.push(localTest);
  const next = () => {
    const file = files.shift();
    if (!file) return finish('audioPlayed');
    audio.speak(button, '', 'en', file, false, next, null,
      { savedOnly: !localKit, failed: () => finish('audioTips') });
  };
  next();
}
function packSize(mode) {
  return (Math.ceil(course.sizes[p.lang][mode] / 100000) / 10).toLocaleString(p.lang);
}
function downloadScreen() {
  function panel(mode, title) {
    const size = packSize(mode);
    return '<section class="download"><div><h2>' + escapeText(t(title)) + '</h2><p dir="auto">' +
      escapeText(language(p.lang).name) + ' · <bdi>~' + size + ' MB</bdi></p><span id="' + mode +
      '-badge" class="badge" hidden>' + icon('check') + escapeText(t('ready')) + '</span></div>' +
      control('download:' + mode, 'download', 'download', mode === 'guided' ? 'primary' : 'outline',
        'data-download id="' + mode + '-save"') + '</section>';
  }
  const transfers = localKit ? '' : !downloads.state.supported ? backupChoice() : '<p class="tip" id="resume-pack" hidden>' + escapeText(t('resumePack')) +
    '</p><div class="stack">' + control('verify', 'verify', 'check', 'outline', 'data-download id="check-download" hidden') +
    control(p.goal ? 'continue' : 'back', p.goal ? 'continue' : 'back', p.goal ? 'next' : 'back', 'primary', 'id="saved-return" hidden') +
    '</div>' + panel('guided', 'guide') + panel('library', 'library') +
    '<div id="saved-languages" class="saved-languages" hidden><p><strong>' + escapeText(t('savedLanguages')) + '</strong></p>' +
    '<div id="installed-names" class="saved-chips"></div></div>' +
    '<p id="storage-estimate" class="note storage-estimate" hidden></p>' +
    '<div class="stack">' + control('remove', 'remove', '', 'danger', 'data-download id="clear-downloads" hidden') + '</div>';
  return '<div class="compact">' + header(localKit ? 'localKit' : 'offline') +
    '<aside id="library-notice" class="tip" hidden><p>' + escapeText(t('libraryOffline')) + '</p>' +
    control('back', 'back', 'back', 'outline') + '</aside><p>' + escapeText(language(p.lang).voiceNote || t('audioPack')) +
    '</p><div id="progress-region"><strong id="progress-text" role="status"></strong> <bdi id="count-files"></bdi><progress hidden id="download-meter" aria-label="' +
    escapeText(t('download')) + '"></progress><p id="audio-warning" hidden>' + escapeText(t('soundHelp')) +
    '</p></div><div id="audio-check" hidden>' +
    button('audio-test', icon('listen') + '<span id="audio-test-label"></span>', 'outline') +
    '<div id="audio-test-quiet" hidden>' + control('quiet', 'unmute', 'listen', 'outline') + '</div><p id="audio-check-result" role="status"></p>' +
    '<div id="audio-reply" hidden>' + control('heard', 'audioYes', 'check', 'primary') +
    control('silent', 'audioNo', 'mute', 'outline') + '</div></div>' + transfers + '</div>';
}
function privacyScreen() {
  return '<div class="compact">' + header('storage') + saveNote() + '<p>' + escapeText(t('privacy')) +
    '</p><div class="list">' + ((vault.name || vault.vacant()) && !vault.locked && !vault.failed && vault.supported ? control('protect', 'protect', 'lock') : '') +
    (canUsePersonalDevice() && vault.name ? control('personal', 'myDevice', 'home') : '') +
    control('backup', 'backup', 'download') + control('restore', 'restore', 'record') +
    control('people', 'switch', 'people') + (vault.name ? control('delete', 'delete', '', 'danger') : '') +
    '</div><p class="note">' + escapeText(t('private')) + '</p></div>';
}
function canUsePersonalDevice() {
  if (initialShared || !vault.shared() || vault.locked || vault.failed) return false;
  const rows = vault.list();
  return !rows.length || (rows.length === 1 && !rows[0].locked && rows[0].name === vault.name);
}
// A dedicated loaner link offers guest practice and code-protected profiles.
// Personal profiles stay on the device, accessible from the normal picker.
// Check again on tap in case another tab reused the slot.
function visibleProfiles() {
  return vault.list().filter(row => !initialShared || (row.locked && !row.invalid));
}
function peopleScreen() {
  const list = visibleProfiles();
  const tiles = list.map(item => button('person:' + item.name,
    art(item.name) + '<span>' + escapeText(t('profile')) + ' ' + fmt(item.number) + '</span>' + (item.locked ? icon('lock') : ''),
    'profile', t('profile') + ' ' + fmt(item.number) + (item.locked ? ' · ' + t('code') : ''))).join('');
  return '<div class="compact"><div class="between">' + control('language', 'languageChange', 'globe') + quiet() +
    '</div>' + header('people') + '<p>' + escapeText(t('privacy')) +
    '</p><div class="stack">' + control('guest', 'guest', 'people', 'primary') + '</div>' +
    '<div class="people">' + tiles + '</div><div class="stack">' +
    (vault.vacant() && vault.supported ? control('new', 'new', 'lock', 'outline') : '') +
    (canUsePersonalDevice() ? control('personal', 'myDevice', 'home') : '') +
    (vault.vacant() ? control('restore', 'restore', 'record') : '') +
    '</div></div>';
}
const makingCode = () => ['new', 'protect', 'protectGuest', 'protectImport'].includes(pinTask.action);
function pinScreen() {
  const making = makingCode();
  const title = making ? 'tryCode' : 'code';
  return '<div class="compact pin">' + header(title, pinTask.name) + '<label for="code">' + escapeText(t('code')) +
    '</label><input type="password" inputmode="numeric" maxlength="6" id="code" autocomplete="off" dir="ltr">' +
    (making ? '<label for="repeat-code">' + escapeText(t('repeatCode')) +
      '</label><input type="password" inputmode="numeric" maxlength="6" id="repeat-code" autocomplete="off" dir="ltr">' : '') +
    '<p class="note">' + escapeText(t(making ? 'remember' : 'privacyNotice')) + '</p>' +
    '<div class="stack">' + primary('submit-code', making ? 'save' : 'unlock') + control('back', 'cancel') + '</div></div>';
}
function sharedImport() {
  return (initialShared || vault.shared()) && pendingImport && JSON.parse(pendingImport).type === 'local';
}
function confirmScreen() {
  if (pendingAction === 'import' && sharedImport()) {
    return '<div class="compact">' + header('restore') + '<p>' + escapeText(t('privacy')) + '</p><div class="stack">' +
      (vault.supported && vault.vacant() ? primary('confirmed', 'protect') : '') + control('read-guest', 'guest', 'people', 'outline') +
      control('back', 'cancel', '', 'subtle') + '</div></div>';
  }
  if (pendingAction === 'leaveLibrary' || pendingAction === 'guestEnd') {
    const leave = pendingAction === 'leaveLibrary'
      ? '<a class="library" data-leave href="' + escapeText(libraryHref(libraryActivity)) + '">' + icon('book') + escapeText(t('library')) + '</a>'
      : control('confirmed', 'switch', 'people');
    return '<div class="compact">' + header('exitGuest') + '<div class="stack">' +
      control('back', 'cancel', 'back', 'primary') + backupChoice() + leave + '</div></div>';
  }
  if (pendingAction === 'remove-lang') {
    const name = language(pendingLanguage).name;
    return '<div class="compact">' + header('remove') + '<p><bdi lang="' + pendingLanguage + '">' + escapeText(name) +
      '</bdi></p><div class="stack">' + control('back', 'cancel', 'back', 'primary') +
      button('confirmed', escapeText(t('remove')) + ' · <bdi>' + escapeText(name) + '</bdi>', 'danger') + '</div></div>';
  }
  const [title, label] = {
    delete: ['confirm', 'delete'], remove: ['clearAll', 'remove'], import: ['saveAs', 'restore']
  }[pendingAction];
  return '<div class="compact">' + header(title) + '<div class="stack">' + primary('confirmed', label) +
    control('back', 'cancel', '', 'outline') + '</div></div>';
}
function footer() {
  if (['pin', 'confirm', 'menu', 'show'].includes(screen)) return '';
  if (screen === 'people') return '<div class="foot-actions">' + linkLibrary() + '</div>';
  const local = p.goal && vault.name ? art(vault.name) : icon('people');
  const hideSwitch = visitSwitch() || (['language', 'goal'].includes(screen) && visitChoice());
  return '<div class="foot-actions">' + linkLibrary() + (hideSwitch ? '' : button('people', local +
    '<span>' + escapeText(t(p.goal ? 'switch' : 'shared')) + '</span>', 'subtle')) + '</div>' +
    (screen === 'language' || screen === 'home' ? '<p>' + escapeText(t('lab')) + '</p>' : '');
}
function draw(focus = true) {
  audio.stop();
  if ($('stage').contains($('message'))) notify('');
  if (screen !== 'offline') libraryNotice = false;
  const locale = language(p.lang);
  document.documentElement.lang = p.lang;
  document.documentElement.dir = locale.dir;
  document.documentElement.dataset.large = p.large ? 'true' : '';
  document.documentElement.dataset.contrast = p.contrast ? 'high' : '';
  document.documentElement.dataset.night = p.night && !p.contrast ? 'true' : '';
  document.body.dataset.screen = screen;
  const render = {
    language: startScreen, goal: goalScreen, home: homeScreen, learn: lessonScreen, result: resultScreen,
    menu: menuScreen, record: () => recordScreen(false), review: () => recordScreen(true), privacy: privacyScreen,
    people: peopleScreen, focus: focusScreen, pin: pinScreen, confirm: confirmScreen, offline: downloadScreen,
    phrases: phrasesScreen, show: showScreen
  }[screen];
  $('mast').replaceChildren(screenFragment(bar()));
  $('stage').replaceChildren(screenFragment(render()));
  showSaveProblem();
  $('foot').replaceChildren(screenFragment(footer()));
  stepsReader.offer();
  updateDownloadStatus();
  document.title = (screen === 'show' ? t('myPhrases') : $('stage').querySelector('h1')?.textContent) + ' · AlloFlow';
  if (focus) {
    const target = $('stage').querySelector('h1') || $('stage');
    target.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }
  lastTime = screen === 'learn' && !document.hidden ? performance.now() : null;
}
function go(to, reset = false) {
  if (reset) previous = [];
  else if (to !== screen) previous.push(screen);
  screen = to;
  attempt = -1;
  notify('');
  draw();
}
function back() {
  const card = screen === 'show' && shownPhrase;
  if (screen === 'confirm') pendingImport = null;
  if (screen === 'pin') pinTask = null;
  const fallback = p.goal ? 'home' : 'language';
  const to = previous.pop() || fallback;
  screen = to;
  attempt = -1;
  notify('');
  draw();
  if (card && screen === 'phrases') {
    if (!p.phrases.includes(card) && $('more-phrases')) $('more-phrases').open = true;
    $('stage').querySelector('[data-do="show:' + card + '"]')?.focus();
    shownPhrase = '';
  }
}
function checkpoint() {
  const now = performance.now();
  if (lastTime !== null && screen === 'learn' && p.goal) {
    const before = model.summary(p).time;
    model.practice(p, now - lastTime, today());
    const time = model.summary(p).time;
    const earned = thresholds.find(n => n * 60000 > before && n * 60000 <= time);
    if (earned) lastBadge = earned;
  }
  lastTime = screen === 'learn' && !document.hidden ? now : null;
}
function save() { if (p.goal) return vault.save(p); }
function begin() {
  model.start(p);
  save();
  go('learn', true);
  autoPlay();
}
function pending(action, code = '') {
  pendingAction = action;
  pendingLanguage = code;
  go('confirm');
}
function pin(action, name) {
  pinTask = { action, name };
  go('pin');
  $('code').focus({ preventScroll: true });
}
function spokenAudio(key, code = p.lang) {
  if (key === 'intro') return 'pae_bridge_audio/' + (code === 'en' ? '' : code + '/') + 'startintro.mp3';
  if (code !== 'en' && course.spokenLocal?.includes(key)) return 'pae_bridge_audio/' + code + '/' + key.toLowerCase() + '.mp3';
  if (course.spoken.includes(key)) return 'pae_bridge_audio/' + key.toLowerCase() + '.mp3';
  return '';
}
function instruction(key, button, more = [], after) {
  if (p.quiet) { notify(t('quietText')); return; }
  const url = spokenAudio(key);
  const preferRecording = Boolean(url) && (key === 'intro' || p.lang === 'en' || course.spokenLocal?.includes(key));
  const choice = key === 'helpText' ? 'english' : key;
  const highlight = screen === 'goal' && model.goals.includes(choice) ? $('stage').querySelector('[data-do="goal:' + choice + '"]') : null;
  audio.speak(button, t(key), p.lang, url, !preferRecording, () => {
    if (more.length) instruction(more[0], button, more.slice(1), after);
    else after?.();
  }, highlight);
}
function playClip(id, button) {
  if (p.quiet) { notify(t('quietText'), p.lang, button); return; }
  if (id.startsWith('preview-')) {
    notify('');
    button.scrollIntoView?.({ block: 'nearest' });
    const code = id.slice(8);
    const card = cards['pol-09'];
    const lang = language(code);
    audio.speak(button, code === 'en' ? card.en : card.meaning[code], code,
      lang?.previewAudio || (code === 'en' ? card.audio : nativeAudio(card, code)));
    return;
  }
  if (screen === 'focus' && id.startsWith('topic-')) {
    const card = cards[sets[id.slice(6)].opening];
    return audio.speak(button, card.example || card.en, 'en', card.audio);
  }
  if (screen === 'phrases' || screen === 'show' || screen === 'goal') {
    const key = id.slice(id.indexOf('-') + 1);
    if (!model.phrases.includes(key)) return;
    const card = cards[key];
    if (id.startsWith('native-')) return audio.speak(button, card.meaning[p.lang], p.lang, nativeAudio(card, p.lang));
    return audio.speak(button, card.en, 'en', card.audio);
  }
  if (screen === 'review' && (id === 'example' || id === 'sample')) {
    const row = reviewRows()[0];
    if (!row || row.replyFirst === undefined) return;
    if (id === 'sample') {
      if (row.sample === undefined) return;
      const value = sets[row.id].options[row.sample];
      return audio.speak(button, value, 'en', 'pae_bridge_audio/' + course.answerClips[value] + '.mp3');
    }
    const lines = reviewExample(row);
    const next = () => {
      const line = lines.shift();
      if (line) audio.speak(button, line.text, 'en', line.audio, false, next);
    };
    return next();
  }
  if (screen !== 'learn') return;
  const { l, kind, q } = active();
  if (id === 'hint') {
    if (!q.choices || l.answered || q.match || (!l.tries && !l.hint)) return;
    const correct = q.choices[q.answer];
    const target = correct.startsWith('@') ? cards[correct.slice(1)] : null;
    if (l.hint) {
      if (target) return audio.speak(button, target.example || target.en, 'en', target.audio);
      if (course.answerClips[correct]) return audio.speak(button, correct, 'en', 'pae_bridge_audio/' + course.answerClips[correct] + '.mp3');
    }
    const sourceCard = cards[q.listen || q.card];
    const hintText = kind === 'letter' ? sourceCard?.letter?.cue : q.why || sourceCard?.example || (target ? target.en : correct);
    return audio.speak(button, hintText, 'en');
  }
  let key = id.slice(id.indexOf('-') + 1);
  if (id === 'question') return audio.speak(button, q.question, 'en', q.questionAudio);
  if (id === 'prompt') {
    key = q.card || q.listen;
    if (!key) return audio.speak(button, q.passage || q.text, 'en', q.audio, false, () => {
      if (q.passage && q.text && audio.hasVoice('en')) audio.speak(button, q.text, 'en');
    });
  }
  if (id.startsWith('option-')) {
    const option = q.choices[Number(key)];
    if (q.instruction === 'letter') {
      const letter = Object.values(cards).find(card => card.letter && card.en[0].toUpperCase() === option)?.letter;
      return audio.speak(button, letter?.text || option, 'en', letter?.audio);
    }
    if (!option.startsWith('@')) {
      const clip = course.answerClips[option];
      return audio.speak(button, option, 'en', clip ? 'pae_bridge_audio/' + clip + '.mp3' : '');
    }
    key = option.slice(1);
  }
  const card = cards[key];
  if (id.startsWith('native-')) return audio.speak(button, card.meaning[p.lang], p.lang, nativeAudio(card, p.lang));
  audio.speak(button, card.example || card.en, 'en', card.audio, false, () => {
    const followup = $('stage').querySelector('[data-do="play:question"]');
    if (id === 'prompt' && followup) playClip('question', followup);
  });
}
function playPair(key, button) {
  if (p.quiet || !['learn', 'goal'].includes(screen)) return;
  const card = cards[key];
  const local = $('stage').querySelector('[data-do="play:native-' + key + '"]');
  const english = $('stage').querySelector('[data-do="play:card-' + key + '"]');
  const follow = () => audio.speak(button, card.example || card.en, 'en', card.audio, false, null, english);
  return audio.speak(button, card.meaning[p.lang], p.lang, nativeAudio(card, p.lang),
    false, follow, local, { failed: follow });
}
function playEcho(key, button) {
  if (p.quiet || screen !== 'learn' || !cards[key]) return;
  if (echoBtn === button) { audio.stop(); return; }
  audio.stop();
  const card = cards[key], english = $('stage').querySelector('[data-do="play:card-' + key + '"]'), token = ++echoToken;
  echoBtn = button;
  const show = (phase, text) => {
    const cue = $('echo-cue');
    if (!cue || token !== echoToken) return;
    cue.hidden = false;
    cue.dataset.phase = phase;
    cue.classList.toggle('is-speaking', phase === 'say');
    const label = document.createElement('span');
    label.textContent = text;
    cue.replaceChildren(label);
    if (phase === 'say') {
      const bar = document.createElement('span');
      bar.className = 'echo-bar';
      bar.setAttribute('aria-hidden', 'true');
      bar.append(document.createElement('i'));
      cue.append(bar);
    }
  };
  const done = () => { if (token === echoToken) stopEcho(); };
  show('listen', t('listen'));
  sound.speak(button, card.example || card.en, 'en', card.audio, false, () => {
    if (token !== echoToken || screen !== 'learn' || p.quiet) return stopEcho();
    button.classList.add('playing');
    button.setAttribute('aria-pressed', 'true');
    show('say', t('sayNow'));
    echoTimer = setTimeout(() => {
      echoTimer = null;
      if (token !== echoToken || screen !== 'learn' || p.quiet) return stopEcho();
      show('replay', t('replay'));
      sound.speak(button, card.example || card.en, 'en', card.audio, false, done, english, { failed: done });
    }, 2800);
  }, english, { failed: done });
}
function autoPlay() {
  if (p.quiet || screen !== 'learn' || lesson().answered) return;
  const button = $('stage').querySelector('[data-do^="play:"]');
  if (!button) return;
  const playPrompt = () => playClip(button.dataset.do.slice(5), button);
  if (active().earlier) return instruction('revisitNote', null, [], playPrompt);
  playPrompt();
}
function setLanguage(code) {
  p.lang = code;
  // Until someone picks a profile, this is only the language of the
  // visitor controls. Never open a profile or rewrite a shared invitation.
  if (!p.goal && previous.includes('people')) {
    pickerLanguage = code;
    pinTask = pendingImport = null;
    downloads.check(code);
    return go('people', true);
  }
  // A language-specific invitation must not undo a learner's later choice
  // on reload. Do not put personal preferences into shared-device URLs.
  if (fromLink && !vault.shared() && vault.name && /^https?:$/.test(location.protocol)) {
    const url = new URL(location.href);
    url.searchParams.delete('lang');
    if (/^#lang=/i.test(url.hash)) url.hash = '';
    try { history.replaceState(null, '', url.href); } catch (_) {}
  }
  save();
  downloads.check(code);
  if (!p.goal) go('goal', true);
  else go(lesson() && previous.includes('learn') ? 'learn' : 'home', true);
}
function setGoal(goal) {
  model.chooseGoal(p, goal);
  lastBadge = 0;
  begin();
}
function startVisit(person) {
  vault.reset(person);
  const selected = pickerLanguage || fromLink;
  p = { ...model.fresh(selected || preferred), quiet: p.quiet, large: p.large, contrast: p.contrast, night: p.night };
  currentError = '';
  pendingImport = pinTask = null;
  lastBadge = 0;
  testResult = '';
  downloads.check(p.lang);
  go(selected ? 'goal' : 'language', true);
}
function endVisit(externalChange = false) {
  if (closingVisit) return closingVisit;
  audio.stop();
  // Replace private content before the browser can freeze or snapshot the
  // page. Let the final save finish with its original key and profile.
  if (!externalChange) vault.setShared(true);
  // The next visitor gets the invitation or device language, even if the
  // previous person left while the phone was offline.
  pickerLanguage = '';
  p = model.fresh(preferred);
  downloads.check(preferred);
  shownPhrase = '';
  phraseFilter = '';
  reviewChoice = '';
  reviewInEnglish = false;
  announce('');
  lastBadge = 0;
  testResult = '';
  currentError = '';
  pendingImport = pinTask = null;
  go('people', true);
  const picker = peopleScreen();
  // The old visit has gone, but its last activity may still be saving.
  // Keep visible choices disabled until a tap can actually start a visit.
  const controls = document.querySelectorAll('button[data-do]:enabled');
  controls.forEach(control => { control.disabled = true; });
  $('stage').setAttribute('aria-busy', 'true');
  closingVisit = vault.flush().then(() => {
    vault.reset();
    closingVisit = null;
    $('stage').removeAttribute('aria-busy');
    controls.forEach(control => { control.disabled = false; });
    if (screen === 'people' && picker !== peopleScreen()) draw();
  });
  return closingVisit;
}
function resume(data) {
  // Respect a request for silence or display comfort before unlocking. Use the
  // profile's own language and keep a previously quiet profile quiet.
  if (!p.goal) {
    if (p.quiet) data.quiet = true;
    if (p.large) data.large = true;
    if (p.contrast) { data.contrast = true; data.night = false; }
    else if (p.night) { data.night = true; data.contrast = false; }
  }
  p = data;
  currentError = '';
  pendingImport = pinTask = null;
  lastBadge = 0;
  downloads.check(p.lang);
  go('home', true);
}
async function submitCode() {
  const code = vault.normalizeCode($('code').value);
  const repeated = makingCode() ? vault.normalizeCode($('repeat-code').value) : code;
  $('code').value = '';
  if ($('repeat-code')) $('repeat-code').value = '';
  if (!/^\d{6}$/.test(code) || repeated !== code) { notify(t('wrong')); $('code').focus(); return; }
  const task = pinTask;
  const { action, name } = task;
  // Never finish an unlock from a previous visit, even if the learner has
  // already returned from another app while the code was being checked.
  const current = () => task === pinTask && !document.hidden;
  try {
    if (action === 'open' || action === 'restore') {
      const data = action === 'open' ? await vault.open(name, code, current)
        : await vault.recover(pendingImport, code, current);
      if (!current()) return endVisit();
      resume(data);
    } else if (action === 'protectGuest' || action === 'protectImport') {
      const file = action === 'protectGuest' ? await vault.backup(p) : pendingImport;
      const data = await vault.recover(file, code, current);
      if (!current()) return endVisit();
      resume(data);
    } else if (action === 'new') {
      const fresh = { ...model.fresh(p.lang), quiet: p.quiet, large: p.large, contrast: p.contrast, night: p.night };
      vault.reset(name);
      await vault.protect(fresh, code);
      if (!current()) return endVisit();
      pinTask = null;
      p = fresh;
      currentError = '';
      go(pickerLanguage || fromLink ? 'goal' : 'language', true);
    } else {
      await vault.protect(p, code);
      await endVisit();
    }
  } catch (_) {
    if (action !== 'protect' && !current()) return endVisit();
    notify(t(makingCode() ? 'volatile' : 'wrong'));
    $('code')?.focus();
  }
}
function exportFile(name, data, type) {
  const href = URL.createObjectURL(new Blob([data], { type }));
  const link = document.createElement('a');
  link.href = href;
  link.download = name;
  document.body.appendChild(link);
  try { link.click(); } finally {
    link.remove();
    setTimeout(() => URL.revokeObjectURL(href), 30000);
  }
}
async function share() {
  const receipt = $('receipt');
  if (!receipt || (screen === 'review' && !reviewRows().length)) return;
  const title = receipt.querySelector('h1').textContent;
  const text = receipt.innerText;
  if (navigator.share) {
    try { await navigator.share({ title, text }); return; }
    catch (error) {
      // Cancelling a system sheet or locking a device must never leave a
      // surprise file on a shared phone. Printing remains a separate choice.
      if (error.name !== 'AbortError' && $('receipt') === receipt) notify(t('print'));
      return;
    }
  }
  exportFile('AlloFlow-' + screen + '.txt', text, 'text/plain;charset=utf-8');
}
async function confirmed() {
  if (pendingAction === 'delete') {
    if (await vault.erase()) await endVisit();
    else notify(t('lost'));
  } else if (pendingAction === 'remove-lang') {
    const code = pendingLanguage;
    back();
    if (supported(code) && downloads.state.available.includes(code)) await downloads.removeLang(code);
  } else if (pendingAction === 'remove') {
    back();
    downloads.run(p.lang, 'remove');
  } else if (pendingAction === 'guestEnd') await endVisit();
  else if (pendingAction === 'import') {
    if (JSON.parse(pendingImport).type === 'locked') pin('restore', vault.vacant());
    else if (sharedImport()) pin('protectImport', vault.vacant());
    else resume(await vault.recover(pendingImport));
  }
}
$('backup-file').addEventListener('change', async event => {
  const file = event.target.files[0];
  event.target.value = '';
  if (!file) return;
  const owner = p;
  try {
    if (file.size > 1500000 || !vault.vacant()) throw Error('Invalid size');
    const text = await file.text();
    if (owner !== p) return;
    const data = JSON.parse(text);
    if (data.format !== 'pae-practice-v1' || !['local', 'locked'].includes(data.type)) throw Error('Unknown backup');
    if (data.type === 'local') model.restore(data.progress);
    pendingImport = text;
    pending('import');
  } catch (_) { if (owner === p) notify(t('invalid')); }
});
function refreshTask(focusAnswer = false) {
  draw(false);
  const next = $('stage').querySelector('[data-do=next]');
  const tip = $('stage').querySelector('.learning .tip:not(#save-problem)');
  const target = next || (focusAnswer && $('stage').querySelector('.answer:not(.wrong-answer)'));
  if (target) target.focus({ preventScroll: true });
  if (next) next.scrollIntoView?.({ block: 'nearest' });
  else if (tip) tip.scrollIntoView?.({ block: 'nearest' });
}
async function dispatch(action, value, button) {
  switch (action) {
    case 'back': return back();
    case 'home': return go('home', true);
    case 'menu': return screen === 'menu' ? back() : go('menu');
    case 'offline': return go('offline');
    case 'language': return value ? setLanguage(value) : go('language');
    case 'goal-edit': return go('goal');
    case 'goal': return setGoal(value);
    case 'try-english': return setGoal('english');
    case 'help':
      if ($('help-box').hidden) return openSample(true);
      audio.stop();
      $('help-box').hidden = true;
      button.setAttribute('aria-expanded', 'false');
      return;
    case 'listen':
      if (screen === 'language') {
        notify('');
        return instruction('intro', button, ['language']);
      }
      return instruction(instructions(), button, screen === 'goal' ? model.goals : screen === 'result' ? followUp() : []);
    case 'hear-goal':
      if (screen === 'goal' && model.goals.includes(value)) return instruction(value, button);
      return;
    case 'explain': {
      if (p.quiet) return notify(t('quietText'));
      const d = downloads.state;
      const more = {
        offline: localKit ? ['kitHelp', 'audioTest'] : [...(libraryNotice ? ['libraryOffline'] : []), ...(d.verifying ? ['checking'] :
          (d.quota || d.error === 'storageFull') ? ['storageFull', 'download'] :
          d.ready ? ['ready', testResult || 'audioTest'] : ['offlineInvite', 'audioPack', 'download', 'verify'])],
        people: ['privacy', 'guest', 'new'],
        privacy: ['privacy', 'private'], record: ['personal', 'privacyNotice'], review: ['evidence'],
        pin: ['remember'], menu: ['languageChange', 'largeText', 'highContrast', 'nightMode', 'offline', 'switch', 'lab'], focus: ['guide', 'support', 'challenge'],
        phrases: ['phraseTip']
      }[screen] || [];
      const keys = [value, ...more];
      const recorded = keys.filter(key => spokenAudio(key));
      if (recorded.length) return instruction(recorded[0], button, recorded.slice(1));
      return audio.speak(button, keys.map(t).join('. '), p.lang);
    }
    case 'play': return playClip(value, button);
    case 'phrases': return go('phrases');
    case 'phrase-filter': {
      const group = phraseGroups.find(g => g[0] === value);
      if (screen !== 'phrases' || !group) return;
      phraseFilter = value;
      draw(false);
      if ($('more-phrases')) $('more-phrases').open = true;
      $('stage').querySelector('[data-do="phrase-filter:' + value + '"]')?.focus({ preventScroll: true });
      announce(t(group[1]));
      return;
    }
    case 'show':
      if (screen === 'phrases' && model.phrases.includes(value)) { shownPhrase = value; go('show'); }
      return;
    case 'keep': return keepPhrase(value, button);
    case 'pair': return playPair(value, button);
    case 'echo': return playEcho(value, button);
    case 'speed': {
      const expanded = screen === 'phrases' && $('more-phrases')?.open;
      p.slow = !p.slow;
      save();
      draw(false);
      if (expanded && $('more-phrases')) $('more-phrases').open = true;
      $('stage').querySelector('[data-do=speed]')?.focus({ preventScroll: true });
      announce(t(p.slow ? 'slow' : 'normalSpeed'));
      if (screen === 'learn' && !lesson()?.answered) autoPlay();
      return;
    }
    case 'quiet': {
      const keepSample = screen === 'goal' && !$('help-box').hidden;
      p.quiet = !p.quiet;
      save();
      draw(false);
      if (keepSample) openSample(false);
      $('stage').querySelector(screen === 'offline' && !p.quiet ? '[data-do=audio-test]' : '[data-do=quiet]')?.focus({ preventScroll: true });
      if (p.quiet) notify(t('quietText'));
      return;
    }
    case 'large':
      p.large = !p.large;
      save();
      draw(false);
      $('stage').querySelector('[data-do=large]')?.focus({ preventScroll: true });
      announce(t('largeText') + (p.large ? ' · ' + t('good') : ''));
      return;
    case 'contrast':
      p.contrast = !p.contrast;
      if (p.contrast) p.night = false;
      save();
      draw(false);
      $('stage').querySelector('[data-do=contrast]')?.focus({ preventScroll: true });
      announce(t('highContrast') + (p.contrast ? ' · ' + t('good') : ''));
      return;
    case 'night':
      p.night = !p.night;
      if (p.night) p.contrast = false;
      save();
      draw(false);
      $('stage').querySelector('[data-do=night]')?.focus({ preventScroll: true });
      announce(t('nightMode') + (p.night ? ' · ' + t('good') : ''));
      return;
    case 'continue':
      lastBadge = 0;
      return begin();
    case 'length':
      model.changeLength(p);
      return begin();
    case 'reveal':
      // Reading a transcript does not identify a choice or request an answer.
      lesson().caption = true;
      save();
      refreshTask(true);
      if ($('caption')) announce($('caption').textContent, 'en');
      return;
    case 'hint':
      lesson().hint = true;
      save();
      refreshTask(true);
      return;
    case 'answer': {
      if (lesson().answered) return;
      const correct = model.answer(p, Number(value), today());
      attempt = Number(value);
      save();
      refreshTask(true);
      announce(t(correct ? 'good' : 'again'));
      if (!p.quiet) {
        const retry = !correct && active().q.match;
        instruction(correct ? 'good' : 'again', null, [], retry ? autoPlay : null);
      }
      return;
    }
    case 'next': {
      const done = model.advance(p, today());
      save();
      go(done ? 'result' : 'learn', true);
      if (done && !p.quiet) instruction('done', null, followUp()); else autoPlay();
      return;
    }
    case 'review':
      reviewChoice = '';
      reviewInEnglish = false;
      return go(action);
    case 'record-language':
      reviewInEnglish = !reviewInEnglish;
      return refreshReview('record-language');
    case 'record': case 'privacy': case 'focus': return go(action);
    case 'pace':
      state().focus = value || '';
      save();
      return go('home', true);
    case 'unit':
      if (byGoal[p.goal].includes(value)) {
        model.select(p, value);
        begin();
      }
      return;
    case 'print': return window.print();
    case 'share': return share();
    case 'audio-test': return testSavedAudio(button);
    case 'heard': case 'silent':
      if (testResult !== 'audioPlayed') return;
      testResult = action === 'heard' ? 'audioYes' : 'audioTips';
      downloads.state.audioIssue = action === 'silent';
      updateDownloadStatus();
      $('audio-check').querySelector('button')?.focus({ preventScroll: true });
      return;
    case 'verify': audio.stop(); return downloads.check(p.lang, true);
    case 'download': audio.stop(); return downloads.run(p.lang, value);
    case 'remove-lang':
      if (supported(value) && downloads.state.available.includes(value)) return pending('remove-lang', value);
      return;
    case 'remove': case 'delete': return pending(action);
    case 'confirmed': return confirmed();
    case 'people':
      if (!p.goal && !onLoaner() && !vault.locked && ['language', 'goal'].includes(screen)) {
        // Selecting the kind of device is still part of this visitor's setup.
        // Keep their language and reading choices, without opening a profile.
        pickerLanguage = screen === 'goal' ? p.lang : '';
        vault.setShared(true);
        vault.reset();
        return go('people', true);
      }
      if (p.goal && (!vault.name || vault.failed)) return pending('guestEnd');
      return endVisit();
    case 'guest':
      vault.setShared(true);
      return startVisit('');
    case 'personal':
      if (!canUsePersonalDevice()) return;
      if (!vault.setShared(false)) return notify(t('volatile'));
      if (p.goal && vault.name) { await save(); return go('home', true); }
      return startVisit(vault.vacant());
    case 'new': {
      const name = vault.vacant();
      if (!name) return notify(t('volatile'));
      if (vault.supported) return pin('new', name);
      return notify(t('volatile'));
    }
    case 'person': {
      const row = visibleProfiles().find(item => item.name === value);
      if (!row || row.invalid) return notify(t('invalid'));
      if (row.locked) return pin('open', row.name);
      return resume(await vault.open(row.name));
    }
    case 'protect': return pin(vault.name ? 'protect' : 'protectGuest', vault.name || vault.vacant());
    case 'read-guest':
      if (screen === 'confirm' && pendingAction === 'import' && sharedImport()) {
        const data = model.restore(JSON.parse(pendingImport).progress);
        await vault.flush();
        vault.reset();
        resume(data);
      }
      return;
    case 'submit-code': return submitCode();
    case 'backup': {
      const data = await vault.backup(p);
      exportFile('AlloFlow-practice-' + today() + '.json', data, 'application/json');
      return;
    }
    case 'restore': return $('backup-file').click();
  }
}
async function activate(button) {
  if (!button || busy || closingVisit || button.disabled || button.getAttribute('aria-disabled') === 'true') return;
  const [action, value] = button.dataset.do.split(':');
  if (screen === 'learn' && $('message').closest('.learning')) notify('');
  checkpoint();
  if (screen === 'learn' && !['next', 'answer', 'length'].includes(action)) save();
  busy = true;
  try { await dispatch(action, value, button); }
  catch (_) { notify(t('invalid')); }
  finally { busy = false; }
}
document.addEventListener('click', event => {
  if (closingVisit) { event.preventDefault(); return; }
  // Keep the current activity, including guest work, in this tab when the
  // optional library is missing. File kits already contain both pages.
  const library = event.target.closest('a.library, a.next-practice');
  if (library && location.protocol !== 'file:' && !navigator.onLine && !downloads.state.library) {
    event.preventDefault();
    if (busy) return;
    checkpoint();
    if (screen === 'learn') save();
    return explainMissingLibrary();
  }
  if (library && !library.hasAttribute('data-leave') && p.goal && (!vault.name || vault.failed) &&
      !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
    event.preventDefault();
    if (busy) return;
    checkpoint();
    libraryActivity = new URL(library.href).searchParams.get('activity') || '';
    return pending('leaveLibrary');
  }
  activate(event.target.closest('button[data-do]'));
});
document.addEventListener('keydown', event => {
  if (stepsReader.open()) {
    if (event.key === 'Escape') { event.preventDefault(); stepsReader.close(); }
    return;
  }
  if (event.key === 'Enter' && screen === 'pin') {
    if (event.target === $('code') && $('repeat-code')) $('repeat-code').focus();
    else if (event.target === $('code') || event.target === $('repeat-code')) activate(document.querySelector('[data-do=submit-code]'));
  }
  if (screen === 'learn' && !busy && !event.repeat && !event.ctrlKey && !event.metaKey && !event.altKey) {
    const tag = event.target?.tagName;
    if (!['INPUT', 'TEXTAREA', 'SELECT'].includes(tag)) {
      if (/^[123]$/.test(event.key) && !lesson()?.answered) {
        const choice = $('stage').querySelector('[data-do="answer:' + (Number(event.key) - 1) + '"]');
        if (choice) { event.preventDefault(); activate(choice); return; }
      }
      if ((event.key === 'r' || event.key === 'R') && !p.quiet) {
        const promptBtn = $('stage').querySelector('[data-do="play:prompt"], [data-do^="play:card-"]');
        if (promptBtn) { event.preventDefault(); audio.stop(); activate(promptBtn); return; }
      }
      if (event.key === 'Enter' && !['BUTTON', 'A'].includes(tag) && !event.target?.closest?.('button,a')) {
        const nextBtn = $('stage').querySelector('[data-do="next"]');
        if (nextBtn) { event.preventDefault(); activate(nextBtn); return; }
      }
    }
  }
  if (event.key === 'Escape' && !busy) {
    const echoing = !!echoBtn;
    audio.stop();
    if (echoing) return;
    if ((screen === 'language' || screen === 'learn') && $('stage').contains($('message')) && !$('message').hidden) {
      const trigger = $('stage').querySelector('[aria-describedby="message"]');
      notify('');
      trigger?.focus({ preventScroll: true });
      return;
    }
    if (screen === 'goal' && $('help-box') && !$('help-box').hidden) {
      $('help-box').hidden = true;
      $('help-choose')?.setAttribute('aria-expanded', 'false');
      $('help-choose')?.focus({ preventScroll: true });
      return;
    }
    if (previous.length) back();
  }
});
function pause() {
  if (lastTime !== null) { checkpoint(); save(); }
  lastTime = null;
  audio.stop();
}
function foreground() {
  if (document.hidden || closingVisit) return;
  // A suspended phone tab may resume before its queued storage event.
  changedElsewhere();
  if (screen === 'learn') lastTime = performance.now();
}
window.addEventListener('blur', pause);
window.addEventListener('focus', foreground);
function hideVisit() {
  pause();
  if ($('code')) $('code').value = '';
  if ($('repeat-code')) $('repeat-code').value = '';
  if (screen === 'confirm' && pendingAction === 'import' && sharedImport()) back();
  if (vault.locked || (pinTask && pinTask.action !== 'protect')) endVisit();
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) hideVisit();
  else {
    foreground();
    // A suspended tab can miss a removal or storage eviction. Read the
    // existing registration only. Downloading still needs a deliberate tap.
    downloads.check(p.lang);
  }
});
window.addEventListener('pagehide', event => {
  hideVisit();
  // A shared guest must not reappear when the next visitor uses Back.
  // A normal tab switch stays resumable.
  if (event.persisted && p.goal && onLoaner() && !vault.name) endVisit();
});
function changedElsewhere() {
  if (!vault.changed()) return false;
  // The former view can be unlocked even though the *new* copy is private.
  // A deletion or lock in a second tab must remove the old receipt here,
  // without writing to the profile or changing the other tab's preferences.
  const current = vault.list().find(item => item.name === vault.name);
  if (vault.locked || !current || current.locked) endVisit(true);
  return true;
}
window.addEventListener('pageshow', () => {
  foreground();
  downloads.check(p.lang);
});
window.addEventListener('storage', changedElsewhere);
window.addEventListener('online', updateDownloadStatus);
window.addEventListener('offline', updateDownloadStatus);
function handleHash() {
  if (location.hash === '#library-offline') {
    try { history.replaceState(null, '', location.pathname + location.search); } catch (_) {}
    explainMissingLibrary();
    return true;
  }
  return routeLibrary();
}
window.addEventListener('hashchange', handleHash);

async function boot() {
  if (routeLibrary()) return;
  if (initialShared) vault.setShared(true);
  const last = vault.last();
  if (initialShared || vault.shared()) return go('people', true);
  if (last) {
    try {
      const restored = await vault.open(last);
      if (fromLink) restored.lang = fromLink;
      applyIncomingComfort(restored);
      resume(restored);
      return;
    } catch (_) { go('people', true); notify(t('invalid')); return; }
  }
  if (vault.list().length) return go('people', true);
  startVisit(vault.vacant());
}
boot().then(() => {
  if (location.hash !== '#library-offline') return;
  try { history.replaceState(null, '', location.pathname + location.search); } catch (_) {}
  explainMissingLibrary();
});
