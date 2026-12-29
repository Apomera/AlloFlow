// All displayed text comes from the local editions. Only the diagram renderer
// supplies SVG markup. Text and attributes are escaped even for the export API.
const esc = value => String(value == null ? '' : value).replace(/[&<>"']/g, ch => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[ch]);
const own = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);
const languageOf = lang => own(data.languages, lang) ? String(lang) : 'en';
const direction = lang => lang === 'ar' ? 'rtl' : 'ltr';
const langAttrs = lang => `lang="${lang}" dir="${direction(lang)}"`;
const normalizeUrlLang = raw => {
  const trimmed = String(raw || '').trim().toLowerCase();
  if (!trimmed) return '';
  const base = trimmed.split(/[-_]/)[0];
  return /^[a-z]{2}$/.test(base) ? base : '';
};
const parseUrlLangSearch = searchStr => {
  const s = String(searchStr || '');
  if (!s) return '';
  try {
    const val = new URLSearchParams(s).get('lang');
    if (val != null) return normalizeUrlLang(val);
  } catch (_) {}
  const m = s.match(/(?:^\?|&)lang=([^&#]+)/i);
  if (!m) return '';
  try { return normalizeUrlLang(decodeURIComponent(m[1])); }
  catch (_) { return normalizeUrlLang(m[1]); }
};
const parseUrlLangHash = hashStr => {
  const h = String(hashStr || '').replace(/^#/, '');
  if (!h) return '';
  const m = h.match(/(?:^|[&?;])lang=([^&?;#]+)/i);
  if (!m) return '';
  try { return normalizeUrlLang(decodeURIComponent(m[1])); }
  catch (_) { return normalizeUrlLang(m[1]); }
};
const readLocationLang = loc => {
  if (!loc) return '';
  const fromSearch = parseUrlLangSearch(loc.search);
  if (fromSearch && own(data.languages, fromSearch)) return languageOf(fromSearch);
  const fromHash = parseUrlLangHash(loc.hash);
  if (fromHash && own(data.languages, fromHash)) return languageOf(fromHash);
  return '';
};
const categories = {
  animals: 'monarch-butterfly', maine: 'portland-head-light', science: 'water-cycle',
  'earth-space': 'solar-system', biographies: 'mae-jemison', communities: 'bus-drivers',
  health: 'amazing-heart'
};
const ids = Object.keys(data.index);
const tabIds = ['overview','place','action','timeline','facts'];

function listCategories(language) {
  const lang = languageOf(language);
  return Object.keys(categories).map(id => ({ id, title: data.languages[lang].categories[id], article: categories[id] }));
}

function getArticleById(id, language) {
  if (!own(data.index, id)) return null;
  const lang = languageOf(language);
  const { category, band, tabGroup } = data.index[id];
  const { title, parts, tabs, glossary, activity } = data.editions[lang][id];
  const labels = data.languages[lang].tabs[tabGroup];
  return {
    id, category, title, lang, dir: direction(lang), lexileBand: band, parts: parts.slice(),
    altText: `${title}. 1. ${parts[0]}. 2. ${parts[1]}.`,
    tabs: tabs.map((text, i) => ({ id: tabIds[i], label: labels[i], text })),
    glossary: glossary.map(([word, definition]) => ({ word, definition })),
    handsOnActivity: activity
  };
}

function listArticles(categoryId, language) {
  return ids.filter(id => !categoryId || categoryId === 'all' || data.index[id].category === categoryId)
    .map(id => getArticleById(id, language));
}

function formatCitation(art, year) {
  if (typeof art === 'string') art = getArticleById(art);
  if (!art) return '';
  const ui = data.languages[languageOf(art.lang)];
  return `"${art.title}." AlloPedia K-3 Explorer, AlloFlow Reading Library. ${ui.accessed} ${year || new Date().getFullYear()}.`;
}

function partKey(art, compare) {
  const en = compare ? getArticleById(art.id) : null;
  return '<figcaption>' + art.parts.map((part,i) =>
    `<span><b>${i+1}</b> ${esc(part)}${en ? ` <small lang="en" dir="ltr">${esc(en.parts[i])}</small>` : ''}</span>`
  ).join('') + '</figcaption>';
}

const sheetCSS = `
  body{font:16px/1.48 system-ui,sans-serif;color:#16394a;background:white;margin:auto;padding:20px;max-width:760px}
  article{display:flow-root}h1{font-size:1.8em;margin:.3em 0}h2{font-size:1.12em;margin:.65em 0 .1em}p{margin:0}
  figure{float:right;width:39%;margin:0 0 12px 18px;break-inside:avoid}
  [dir=rtl] figure{float:left;margin:0 18px 12px 0}svg{width:100%;display:block;border-radius:9px}
  figcaption{font-size:.95em}figcaption span{display:block}figcaption b{padding:0 .4em;border:1px solid;border-radius:50%}
  section{break-inside:avoid}ul{margin:0;padding-inline-start:1.25em}.draw{min-height:6em;padding:.6em;border:1px dashed;margin:.7em 0;break-inside:avoid}
  footer{font-size:.9em;clear:both}article+article{border-top:2px solid;padding-top:1rem;margin-top:1rem}
  @media(max-width:460px){figure,[dir=rtl] figure{width:100%;margin:0 0 1em}}
  @media print{body{font-size:12pt;line-height:1.38;margin:0;max-width:none;padding:0}h1{font-size:1.55em}h2{margin-top:.38em}
    figure{width:34%}.draw{min-height:5.5em}article+article{break-before:page;border:none;padding:0;margin:0}}
`;
function sheet(art, year) {
  const ui = data.languages[art.lang];
  return `<article ${langAttrs(art.lang)}>
    <p><strong>AlloPedia K-3 Explorer</strong> · ${esc(ui.categories[art.category])} · ${ui.band} <bdi dir="ltr">${esc(art.lexileBand)}</bdi></p>
    <h1>${esc(art.title)}</h1><figure>${diagram(art)}${partKey(art)}</figure>
    ${art.tabs.map(t => `<section><h2>${esc(t.label)}</h2><p>${esc(t.text)}</p></section>`).join('')}
    <section><h2>${art.lang==='en' ? 'Words to Know' : ui.words}</h2><ul>${art.glossary.map(g => `<li><strong>${esc(g.word)}</strong> · ${esc(g.definition)}</li>`).join('')}</ul></section>
    <section><h2>${ui.activity}</h2><p>${esc(art.handsOnActivity)}</p></section>
    <div class="draw">${ui.draw}</div>
    <footer><strong>${ui.cite}</strong> · <bdi>${esc(formatCitation(art,year))}</bdi></footer></article>`;
}

function buildMiniFactSheetHtml(articleId, opts = {}) {
  const id = typeof articleId === 'object' && articleId ? articleId.id : articleId;
  const art = getArticleById(id, opts.lang || opts.language || (articleId && articleId.lang));
  if (!art) throw Error('Unknown AlloPedia article');
  const lang = art.lang;
  const showEnglish = lang !== 'en' && (opts.bilingual || opts.compare);
  return `<!doctype html>
<html ${langAttrs(lang)}><head><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; connect-src 'none'; object-src 'none'; form-action 'none'; base-uri 'none'">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(art.title)} · AlloPedia K–3 · ${data.languages[lang].sheet}</title>
<style>@page{size:${opts.pageSize === 'a4' ? 'A4' : 'letter'};margin:12mm}${sheetCSS}</style>
</head><body>${sheet(art,opts.year)}${showEnglish ? sheet(getArticleById(id), opts.year) : ''}</body></html>`;
}

// speechSynthesis boundary indices count UTF-16 code units, including spaces.
// Retain punctuation, apostrophes, diacritics and spacing exactly as displayed.
function phrases(text, lang) {
  let parts;
  try {
    parts = Array.from(new Intl.Segmenter(lang, { granularity: 'sentence' }).segment(text), s => s.segment);
  } catch (_) {
    parts = text.match(/.*?[.!?؟]+(?:\s+|$)|.+$/gu) || [text];
  }
  return parts.map(segment => {
    const words = [];
    let html = '', end = 0;
    const pattern = /[^\s]+/gu;
    let hit;
    while ((hit = pattern.exec(segment))) {
      html += esc(segment.slice(end,hit.index)) + `<span data-word="${words.length}">${esc(hit[0])}</span>`;
      words.push(hit.index);
      end = pattern.lastIndex;
    }
    return { text: segment, words, html: html + esc(segment.slice(end)) };
  }).filter(part => part.words.length);
}

const icons = {
  sound: '<path d="M3 9h4l5-5v16l-5-5H3Zm13-2q5 5 0 10m3-13q8 8 0 16"/>',
  pace: '<path d="M2 12Q12-2 22 12Q12 26 2 12Zm7 0a3 3 0 1 1 6 0a3 3 0 1 1-6 0"/>',
  stop: '<rect x="5" y="5" width="14" height="14" rx="2" fill="currentColor"/>',
  pause: '<rect x="6" y="4" width="4" height="16" rx="1" fill="currentColor"/><rect x="14" y="4" width="4" height="16" rx="1" fill="currentColor"/>',
  play: '<polygon points="6,4 20,12 6,20" fill="currentColor"/>',
  prev: '<path d="M15 5l-7 7 7 7"/>', next: '<path d="M9 5l7 7-7 7"/>',
  download: '<path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/>',
  copy: '<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M15 5V3H3v12h2"/>',
  book: '<path d="M2 5Q7 3 12 6Q17 3 22 5V19Q17 17 12 20Q7 17 2 19ZM12 6V20"/>',
  reset: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8m0-5v5h5"/>',
  remove: '<path d="M18 6 6 18M6 6l12 12"/>'
};
const icon = name => `<svg class="ap-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${icons[name]}</svg>`;
const studioCatalog = data.studioAudio || { base: './allopedia_audio/', langs: [], articles: [] };
const studioLangSet = new Set(studioCatalog.langs || []);
const studioArticleSet = new Set(studioCatalog.articles || []);
function hasStudioAudio(articleId, language) {
  const code = languageOf(language);
  return Boolean(articleId && studioArticleSet.has(String(articleId)) && studioLangSet.has(code));
}
function getStudioAudioUrl(articleId, language) {
  const code = languageOf(language);
  if (!hasStudioAudio(articleId, code)) return '';
  return `${studioCatalog.base || './allopedia_audio/'}${articleId}-${code}.mp3`;
}
const canPlayMp3 = win => {
  try {
    if (!win || typeof win.Audio !== 'function') return false;
    const probe = new win.Audio();
    return Boolean(probe && typeof probe.play === 'function' &&
      (typeof probe.canPlayType !== 'function' || probe.canPlayType('audio/mpeg') !== ''));
  } catch (_) { return false; }
};
const localVoice = (win, lang) => {
  // Do not let the browser substitute its default or an online voice.
  try {
    if (typeof win.SpeechSynthesisUtterance !== 'function') return null;
    const voices = win.speechSynthesis.getVoices().filter(v => v && v.localService === true &&
      String(v.lang).toLowerCase().split(/[-_]/)[0] === lang);
    return voices.find(v => v.default) || voices[0] || null;
  } catch (_) { return null; }
};

function mount(host, options = {}) {
  const doc = host.ownerDocument, win = doc.defaultView;
  const style = doc.createElement('style');
  style.textContent = css;
  const app = doc.createElement('div');
  app.className = 'ap-reader';
  host.replaceChildren(style,app);
  const heading = options.embedded ? 'h3' : 'h1';
  const subheading = options.embedded ? 'h4' : 'h2';
  const find = selector => app.querySelector(selector);
  const findAll = selector => Array.from(app.querySelectorAll(selector));
  const controls = (action, label, image, attrs='') =>
    `<button type="button" data-do="${action}" ${attrs}>${image ? icon(image) : ''}${label}</button>`;
  const initialUrlLang = options.lang ? '' : readLocationLang(win && win.location);
  let lang = languageOf(options.lang || initialUrlLang), compare = false, audioFirst = Boolean(options.audioFirst), armedTile = '';
  let lastSearch = String((win && win.location && win.location.search) || '');
  let category = '', id = '', tab = 0, glossary = -1;
  let speed = 1, active = null, timer = null, speech = null, audioEl = null, audioPaused = false, session = 0, views = {};
  const failedStudioUrls = new Set();
  const OFFLINE_SW_URL = './allopedia-offline-sw.js';
  const OFFLINE_CACHE_NAME = 'alloflow-allopedia-offline-v1';
  let offlineBusy = false, offlineActive = false, offlineHasHtml = false, offlineCachedLangs = new Set(), mounted = true;
  const swApiOf = () => {
    try { return win.navigator && win.navigator.serviceWorker ? win.navigator.serviceWorker : null; }
    catch (_) { return null; }
  };
  const isFileProtocol = () => {
    try { return Boolean(win.location && win.location.protocol === 'file:'); }
    catch (_) { return false; }
  };
  const isHttpProtocol = () => {
    try { return Boolean(win.location && (win.location.protocol === 'https:' || win.location.protocol === 'http:')); }
    catch (_) { return false; }
  };
  const isAllopediaSwReg = reg => Boolean(reg && [reg.active, reg.waiting, reg.installing].some(
    w => w && String(w.scriptURL || '').indexOf('allopedia-offline-sw.js') >= 0
  ));
  const isCurrentLangSaved = () => offlineCachedLangs.has(lang);
  const formatTemplate = (tpl, vars) => String(tpl || '').replace(/\{(\w+)\}/g, (_, k) => own(vars, k) ? String(vars[k]) : '');
  const audioRate = () => [0.78, 1.0, 1.18][speed] || 1.0;
  const studioAvailable = (articleId, code) => {
    const url = getStudioAudioUrl(articleId, code);
    return Boolean(url && !failedStudioUrls.has(url) && canPlayMp3(win));
  };
  const studioAvailableForPanel = code => tab === 0 && studioAvailable(id, code);
  const state = code => views[code];
  const translations = () => compare && lang !== 'en' ? [lang,'en'] : [lang];
  const inEnglish = text => compare && lang !== 'en' ? `<small lang="en" dir="ltr">${esc(text)}</small>` : '';
  const note = (message,code=lang,selector='.ap-status') => {
    const out = find(selector);
    if (out) { out.lang = code; out.dir = direction(code); out.textContent = message; }
  };
  function title(text, en) {
    return `<${heading} class="ap-title" tabindex="-1">${esc(text)}${inEnglish(en)}</${heading}>`;
  }
  function header(ui) {
    const choices = Object.keys(data.languages).map(code =>
      `<option value="${code}" ${langAttrs(code)} ${code===lang?'selected':''}>${data.languages[code].name}</option>`).join('');
    return `<header class="ap-header">
      ${controls('home','<bdi lang="en" dir="ltr">AlloPedia <span>K–3</span></bdi>','book','class="ap-mark" aria-label="AlloPedia K–3 · '+ui.home+'"')}
      <div class="ap-bar">
        <label class="ap-audio-toggle"><input type="checkbox" data-setting="audioFirst" data-testid="allopedia-audio-first-toggle" ${audioFirst?'checked':''}>${icon('sound')}${ui.audioBrowse}</label>
        <label>${ui.language} <select data-setting="lang" data-testid="allopedia-language">${choices}</select></label>
        ${lang !== 'en' ? `<label><input type="checkbox" data-setting="compare" ${compare?'checked':''}>${ui.compare}</label>` : ''}
        ${!options.embedded ? controls('offline-save', esc(offlineActive && isCurrentLangSaved() ? ui.offlineSaved : ui.offlineSave), 'download', `id="allopedia-offline-save-btn" class="ap-offline-save" data-testid="allopedia-offline-save" data-offline-lang-saved="${offlineActive && isCurrentLangSaved() ? 'true' : 'false'}"${offlineBusy ? ' disabled aria-busy="true"' : ''}`) : ''}
        ${!options.embedded ? controls('offline-clear', esc(ui.offlineClear), 'remove', `id="allopedia-offline-clear-btn" class="ap-offline-clear" data-testid="allopedia-offline-clear"${offlineActive ? '' : ' hidden'}${offlineBusy ? ' disabled' : ''}`) : ''}
        ${controls('next-student', esc(ui.nextStudent), 'reset', 'id="allopedia-next-student-btn" class="ap-next-student" data-testid="allopedia-next-student"')}
      </div></header>
      ${category ? `<nav class="ap-crumb" aria-label="${ui.topics}">${controls('home',ui.home,'prev')}${id ? controls('category',esc(ui.categories[category]),'prev') : ''}</nav>` : ''}`;
  }
  function wordSpans(text) {
    let html = '', end = 0, count = 0;
    const pattern = /[^\s]+/gu;
    let hit;
    while ((hit = pattern.exec(text))) {
      html += esc(text.slice(end, hit.index)) + `<span data-tile-word="${count++}">${esc(hit[0])}</span>`;
      end = pattern.lastIndex;
    }
    return html + esc(text.slice(end));
  }
  function gallery(ui) {
    const cards = category ? listArticles(category,lang) : listCategories(lang);
    const en = data.languages.en;
    const prefix = category ? 'a:' : 'c:';
    return `<div class="ap-intro">
      ${title(category ? ui.categories[category] : ui.choose,category ? en.categories[category] : en.choose)}
      <p>${audioFirst ? ui.audioHint : ui.hint}${inEnglish(audioFirst ? en.audioHint : en.hint)}</p>
      ${audioFirst ? `<div class="ap-bar ap-audio-bar">${controls('tour',ui.listenChoices,'sound','class="ap-primary" data-testid="allopedia-listen-choices"')}</div>` : ''}</div>
      <div class="ap-gallery ${category?'ap-articles':'ap-topics'}">
      ${cards.map(card => {
        const art = category ? card : getArticleById(card.article,lang);
        const enTitle = category ? getArticleById(card.id).title : en.categories[card.id];
        const key = prefix + card.id;
        const armed = audioFirst && armedTile === key;
        const tileStudio = Boolean(category && studioAvailable(card.id, lang));
        return `<div class="ap-tile${armed?' ap-tile-armed':''}" data-tile-key="${esc(key)}" data-tile-phrase="${esc(card.title)}"${category ? ` data-tile-article="${esc(card.id)}"` : ''}${tileStudio ? ' data-studio-audio="true"' : ''}><button type="button" class="ap-select" data-allopedia-${category?'article':'category'}="${card.id}"${armed?' data-spoken-ready="true"':''}>
          ${diagram(art,true)}<span class="ap-tile-label">${audioFirst ? wordSpans(card.title) : esc(card.title)}${inEnglish(enTitle)}</span>
          ${tileStudio ? `<em class="ap-tile-studio">${esc(ui.studioVoice)}</em>` : ''}
          ${armed ? `<em class="ap-ready-cue">${esc(ui.tapAgainOpen)}</em>` : ''}
          <small>${category ? `<bdi dir="ltr" title="${ui.band}">${art.lexileBand}</bdi>` : `${listArticles(card.id).length} ${ui.articles}`} ${icon('next')}</small></button>
          ${controls('title','','sound',`class="ap-say" data-phrase="${esc(card.title)}" data-lang="${lang}" aria-label="${esc(ui.read+' · '+card.title)}"`)}</div>`;
      }).join('')}</div>`;
  }
  function readingPanel(code) {
    const art = getArticleById(id,code), ui = data.languages[code], section = art.tabs[tab];
    const sentences = phrases(section.text,code);
    views[code] = { sentences, index: 0 };
    return `<section class="ap-panel" data-edition="${code}" ${langAttrs(code)} aria-label="${esc(art.title+' · '+section.label+' · '+ui.name)}">
      <div class="ap-bar">
        ${controls('read',ui.read,'sound','class="ap-primary" data-testid="allopedia-read-aloud"')}
        ${controls('pause',ui.pause,'pause','hidden data-testid="allopedia-audio-pause"')}
        ${controls('pace',ui.pace,'pace')}
        <span class="ap-voice-badge" data-testid="allopedia-voice-badge" hidden></span>
        <strong>${ui.name} · ${esc(section.label)}</strong>
      </div>
      <p class="ap-passage">${sentences.map((s,i)=>`<span data-sentence="${i}">${s.html}</span>`).join('')}</p>
      <div class="ap-stepper">
        ${controls('prev','','prev',`aria-label="${ui.prev}" disabled`)}
        <span class="ap-count" aria-live="polite">${ui.sentence} <bdi dir="ltr">1 / ${sentences.length}</bdi></span>
        ${controls('next','','next',`aria-label="${ui.next}" ${sentences.length===1?'disabled':''}`)}
        ${controls('replay',ui.replay,'sound')}
      </div>
      <p class="ap-voice-note"></p>
    </section>`;
  }
  function pairedItem(code, kind) {
    const art = getArticleById(id,code), ui=data.languages[code], term = art.glossary[glossary];
    const content = kind==='define' ? `<strong>${esc(term.word)}</strong> · ${esc(term.definition)}` : esc(art.handsOnActivity);
    const name = kind==='define' ? term.word : ui.activity;
    return `<div class="ap-pair" ${langAttrs(code)}><p>${content}</p>${controls(kind,'','sound',`data-lang="${code}" aria-label="${esc(ui.read+' · '+name)}"`)}</div>`;
  }
  function article(ui) {
    const art = getArticleById(id,lang), en = getArticleById(id), codes = translations();
    const compareNow = codes.length===2;
    const sheetNow = codes.map(code=>sheet(getArticleById(id,code))).join('');
    return `<div class="ap-screen">
      <div class="ap-headline">${title(art.title,en.title)}
        <label>${ui.speed} <select data-setting="speed">${[ui.slow,ui.normal,ui.fast].map((name,i) =>
          `<option value="${i}" ${speed===i?'selected':''}>${name}</option>`).join('')}</select></label>
      </div>
      <div role="tablist" aria-label="${ui.sections}" class="ap-tabs">
        ${art.tabs.map((t,i)=>`<button type="button" role="tab" id="allopedia-tab-${t.id}" data-tab="${i}" aria-selected="${tab===i}" aria-controls="allopedia-tabpanel" tabindex="${tab===i?'0':'-1'}">${esc(t.label)}${inEnglish(en.tabs[i].label)}</button>`).join('')}
      </div>
      <div class="ap-feature">
        <figure>${diagram(art)}${partKey(art,compareNow)}</figure>
        <div id="allopedia-tabpanel" role="tabpanel" aria-labelledby="allopedia-tab-${art.tabs[tab].id}" tabindex="0">${codes.map(readingPanel).join('')}</div>
      </div>
      <div class="ap-more">
        <section aria-label="${ui.words}" class="ap-card">
          <${subheading}>${ui.words}${inEnglish(data.languages.en.words)}</${subheading}>
          <div class="ap-bar">${art.glossary.map((term,i)=>
            `<button type="button" data-term="${i}" aria-expanded="${glossary===i}" aria-controls="allopedia-glossary">${esc(term.word)}${inEnglish(en.glossary[i].word)}</button>`).join('')}</div>
          <div id="allopedia-glossary" ${glossary<0 ? 'hidden' : 'data-testid="allopedia-glossary-card"'}>${glossary<0 ? '' : codes.map(code=>pairedItem(code,'define')).join('')}</div>
        </section>
        <section class="ap-card ap-activity">
          <${subheading}>${ui.activity}${inEnglish(data.languages.en.activity)}</${subheading}>
          ${codes.map(code=>pairedItem(code,'activity')).join('')}
        </section>
      </div>
      <footer><div class="ap-bar">${controls('download',ui.download,'download','data-testid="allopedia-download-sheet"')}${controls('copy',ui.copy,'copy','data-testid="allopedia-copy-citation"')}</div>
        <div class="ap-status ap-copy-status" role="status"></div>
        <p>${ui.cite} · <bdi data-testid="allopedia-citation-text">${esc(formatCitation(art))}</bdi></p>
      </footer>
      </div><div class="ap-print">${sheetNow}</div>`;
  }
  function render(focus, resetScroll = false) {
    stop();
    views = {};
    app.lang = lang;
    app.dir = direction(lang);
    if (!options.embedded && doc && doc.documentElement) {
      doc.documentElement.lang = lang;
      doc.documentElement.dir = direction(lang);
    }
    app.classList.toggle('ap-audio-first', audioFirst);
    const ui = data.languages[lang];
    const screen = id ? 'article' : category ? 'category' : 'root';
    app.setAttribute('data-testid','allopedia-k3-'+screen);
    app.innerHTML = `<div class="ap-wrap">${header(ui)}<div class="ap-status" role="status" aria-live="polite"></div>${id ? article(ui) : gallery(ui)}</div>`;
    refreshVoices();
    const target = focus && find(focus);
    if (target) target.focus({preventScroll:true});
    if (resetScroll) {
      if (options.embedded) host.scrollTop = 0;
      else {
        if (doc.scrollingElement) doc.scrollingElement.scrollTop = 0;
        if (win.scrollY && typeof win.scrollTo === 'function') { try { win.scrollTo(0, 0); } catch (_) {} }
      }
      if (target && target.classList.contains('ap-select') && target.scrollIntoView) target.scrollIntoView({ block:'nearest' });
    }
  }

  const edition = code => find(`[data-edition="${code}"]`);
  function refreshVoices() {
    for (const code of Object.keys(views)) {
      const studio = studioAvailableForPanel(code);
      const available = localVoice(win,code);
      const ui = data.languages[code];
      const panel = edition(code);
      const badge = panel.querySelector('.ap-voice-badge');
      if (badge) {
        if (studio) {
          badge.hidden = false;
          badge.dataset.voiceSource = 'studio';
          badge.textContent = ui.studioVoice;
          badge.setAttribute('aria-label', ui.studioVoice);
        } else if (available) {
          badge.hidden = false;
          badge.dataset.voiceSource = 'device';
          badge.textContent = ui.deviceVoice;
          badge.setAttribute('aria-label', ui.deviceVoice);
        } else {
          badge.hidden = true;
          badge.removeAttribute('data-voice-source');
          badge.textContent = '';
        }
      }
      panel.querySelector('.ap-voice-note').textContent = (studio || available) ? '' : ui.noVoice;
      panel.querySelector('[data-do=read]').disabled = !(studio || available);
      panel.querySelector('[data-do=replay]').disabled = !available;
    }
    for (const button of findAll('[data-lang]')) {
      const tile = button.closest('.ap-tile');
      const artId = tile && tile.dataset.tileArticle;
      const hasStudio = Boolean(artId && studioAvailable(artId, button.dataset.lang));
      button.disabled = !(hasStudio || localVoice(win, button.dataset.lang));
    }
  }
  function mark(code, i, word = -1) {
    const view = state(code), panel = edition(code);
    if (!view || !panel) return;
    const current = panel.querySelector(`[data-sentence="${i}"]`);
    if (!current) return;
    for (const el of panel.querySelectorAll('.ap-word')) el.classList.remove('ap-word');
    const target = current.querySelector(`[data-word="${word}"]`);
    if (target) target.classList.add('ap-word');
    if (current.classList.contains('ap-current')) return;
    for (const el of panel.querySelectorAll('.ap-current')) el.classList.remove('ap-current');
    current.classList.add('ap-current');
    view.index = i;
    panel.querySelector('.ap-count bdi').textContent = `${i+1} / ${view.sentences.length}`;
    panel.querySelector('[data-do=prev]').disabled = i===0;
    panel.querySelector('[data-do=next]').disabled = i===view.sentences.length-1;
  }
  function stop() {
    session++;
    if (timer != null) { win.clearTimeout(timer); timer = null; }
    if (speech) {
      speech.onend = speech.onerror = speech.onboundary = null;
      speech = null;
      try { win.speechSynthesis.cancel(); } catch (_) {}
    }
    if (audioEl) {
      audioEl.onended = audioEl.onerror = audioEl.ontimeupdate = audioEl.onloadedmetadata = null;
      try { audioEl.pause(); audioEl.currentTime = 0; } catch (_) {}
      audioEl = null;
    }
    audioPaused = false;
    for (const pb of findAll('[data-do=pause]')) {
      pb.hidden = true;
      pb.removeAttribute('aria-pressed');
    }
    if (active) {
      const { button } = active;
      button.innerHTML = active.original;
      button.removeAttribute('aria-pressed');
      if (active.aria) button.setAttribute('aria-label',active.aria);
      active = null;
    }
    for (const el of findAll('.ap-word')) el.classList.remove('ap-word');
    for (const el of findAll('.ap-tile-active')) el.classList.remove('ap-tile-active');
  }
  function paceTileWords(tile, done) {
    const stamp = session;
    const words = Array.from(tile.querySelectorAll('[data-tile-word]'));
    const rate = [0.68,0.88,1.04][speed];
    let idx = 0;
    const step = () => {
      if (stamp !== session) return;
      for (const el of tile.querySelectorAll('.ap-word')) el.classList.remove('ap-word');
      if (idx >= words.length) { done && done(); return; }
      words[idx++].classList.add('ap-word');
      timer = win.setTimeout(step, 380 / rate);
    };
    if (words.length) step();
    else timer = win.setTimeout(() => { if (stamp === session && done) done(); }, 650 / rate);
  }
  function previewTile(tile, button) {
    stop();
    const ui = data.languages[lang];
    const key = tile.dataset.tileKey || '';
    const phrase = tile.dataset.tilePhrase || '';
    armedTile = key;
    for (const el of findAll('.ap-tile-armed')) {
      el.classList.remove('ap-tile-armed');
      const sel = el.querySelector('.ap-select');
      if (sel) sel.removeAttribute('data-spoken-ready');
      const cue = el.querySelector('.ap-ready-cue');
      if (cue) cue.remove();
    }
    tile.classList.add('ap-tile-armed', 'ap-tile-active');
    button.setAttribute('data-spoken-ready', 'true');
    const labelEl = button.querySelector('.ap-tile-label');
    if (labelEl && !button.querySelector('.ap-ready-cue')) {
      const cue = doc.createElement('em');
      cue.className = 'ap-ready-cue';
      cue.textContent = ui.tapAgainOpen;
      labelEl.after(cue);
    }
    const mutedNow = Boolean(options.muted && options.muted());
    const artId = tile.dataset.tileArticle || '';
    const stamp = session;
    note(phrase + ' · ' + ui.tapAgainOpen, lang);
    const runDeviceOrPacer = () => {
      if (stamp !== session) return;
      const voice = mutedNow ? null : localVoice(win, lang);
      if (!voice) {
        paceTileWords(tile, () => { tile.classList.remove('ap-tile-active'); });
        return;
      }
      try {
        const u = new win.SpeechSynthesisUtterance(phrase);
        speech = u;
        u.voice = voice;
        u.lang = voice.lang;
        u.rate = [0.68,0.88,1.04][speed];
        const words = Array.from(tile.querySelectorAll('[data-tile-word]'));
        if (words.length) words[0].classList.add('ap-word');
        u.onboundary = ev => {
          if (stamp !== session || speech !== u || (ev.name && ev.name!=='word') || !Number.isInteger(ev.charIndex)) return;
          const hits = [];
          const pattern = /[^\s]+/gu;
          let m;
          while ((m = pattern.exec(phrase))) hits.push(m.index);
          let w = 0;
          while (w+1 < hits.length && hits[w+1] <= ev.charIndex) w++;
          for (const el of words) el.classList.remove('ap-word');
          if (words[w]) words[w].classList.add('ap-word');
        };
        u.onerror = () => {
          if (speech === u) { speech = null; paceTileWords(tile, () => { tile.classList.remove('ap-tile-active'); }); }
        };
        u.onend = () => {
          if (stamp !== session || speech !== u) return;
          speech = null;
          for (const el of words) el.classList.remove('ap-word');
          tile.classList.remove('ap-tile-active');
        };
        win.speechSynthesis.speak(u);
      } catch (_) {
        paceTileWords(tile, () => { tile.classList.remove('ap-tile-active'); });
      }
    };
    if (!mutedNow && artId && studioAvailable(artId, lang)) {
      const url = getStudioAudioUrl(artId, lang);
      try {
        const a = new win.Audio(url);
        audioEl = a;
        a.preload = 'auto';
        a.playbackRate = audioRate();
        const words = Array.from(tile.querySelectorAll('[data-tile-word]'));
        if (words.length) words[0].classList.add('ap-word');
        const fallback = () => {
          if (stamp !== session || audioEl !== a) return;
          audioEl = null;
          failedStudioUrls.add(url);
          refreshVoices();
          runDeviceOrPacer();
        };
        a.onerror = fallback;
        a.onended = () => {
          if (stamp !== session || audioEl !== a) return;
          audioEl = null;
          for (const el of words) el.classList.remove('ap-word');
          tile.classList.remove('ap-tile-active');
        };
        const p = a.play();
        if (p && typeof p.catch === 'function') p.catch(fallback);
        return;
      } catch (_) {
        failedStudioUrls.add(url);
        refreshVoices();
      }
    }
    runDeviceOrPacer();
  }
  function tourChoices(button) {
    const alreadyRunning = active && active.button === button;
    stop();
    note('');
    if (alreadyRunning) return;
    const tiles = findAll('.ap-tile');
    if (!tiles.length) return;
    const ui = data.languages[lang], stamp = session;
    const mutedNow = Boolean(options.muted && options.muted());
    const voice = mutedNow ? null : localVoice(win, lang);
    active = { button, original: button.innerHTML, aria: button.getAttribute('aria-label'), silent: !voice };
    button.setAttribute('aria-pressed', 'true');
    button.innerHTML = icon('stop') + ui.stop;
    const playAt = i => {
      if (stamp !== session) return;
      for (const el of findAll('.ap-tile-active')) el.classList.remove('ap-tile-active');
      for (const el of findAll('.ap-word')) el.classList.remove('ap-word');
      if (i >= tiles.length) { stop(); return; }
      const tile = tiles[i];
      const phrase = tile.dataset.tilePhrase || '';
      tile.classList.add('ap-tile-active');
      note(phrase, lang);
      if (!voice || (options.muted && options.muted())) {
        paceTileWords(tile, () => { timer = win.setTimeout(() => playAt(i + 1), 240); });
        return;
      }
      try {
        const u = new win.SpeechSynthesisUtterance(phrase);
        speech = u;
        u.voice = voice;
        u.lang = voice.lang;
        u.rate = [0.68,0.88,1.04][speed];
        u.onerror = () => { if (speech === u) { speech = null; stop(); note(ui.failed, lang); } };
        u.onend = () => {
          if (stamp !== session || speech !== u) return;
          speech = null;
          playAt(i + 1);
        };
        win.speechSynthesis.speak(u);
      } catch (_) { stop(); note(ui.failed, lang); }
    };
    playAt(0);
  }
  function togglePause(button, code) {
    if (!audioEl) return;
    const ui = data.languages[code];
    if (audioPaused) {
      try {
        audioEl.playbackRate = audioRate();
        const p = audioEl.play();
        if (p && typeof p.catch === 'function') p.catch(() => { stop(); note(ui.failed, code); });
        audioPaused = false;
        button.removeAttribute('aria-pressed');
        button.innerHTML = icon('pause') + ui.pause;
      } catch (_) { stop(); note(ui.failed, code); }
    } else {
      try {
        audioEl.pause();
        audioPaused = true;
        button.setAttribute('aria-pressed', 'true');
        button.innerHTML = icon('play') + ui.resume;
      } catch (_) { stop(); }
    }
  }
  function begin(button,code,mode) {
    const alreadyRunning = active && active.button === button;
    stop();
    note('');
    if (alreadyRunning) return;
    const ui = data.languages[code], view = state(code), stamp = session;
    const art = getArticleById(id,code);
    const term = art && art.glossary[glossary];
    const excerpt = mode==='title' ? button.dataset.phrase : mode==='define' ? term.word+'. '+term.definition : mode==='activity' ? art.handsOnActivity : '';
    const silent = mode==='pace', single = mode==='replay' || !!excerpt;
    const rate = [0.68,0.88,1.04][speed];
    const first = mode==='replay' ? view.index : 0;
    const tile = mode==='title' ? button.closest('.ap-tile') : null;
    const studioTargetId = mode==='read' ? (tab === 0 ? id : '') : mode==='title' ? (tile && tile.dataset.tileArticle || '') : '';
    const useStudio = !silent && Boolean(studioTargetId && studioAvailable(studioTargetId, code));
    if (useStudio) {
      if (options.muted && options.muted()) { note(ui.muted, code); return; }
      const url = getStudioAudioUrl(studioTargetId, code);
      const panel = mode==='read' ? edition(code) : null;
      const pauseBtn = panel && panel.querySelector('[data-do=pause]');
      active = { button, original: button.innerHTML, aria: button.getAttribute('aria-label'), silent: false, studio: true };
      button.setAttribute('aria-pressed', 'true');
      if (active.aria) button.setAttribute('aria-label', ui.stop);
      button.innerHTML = icon('stop') + (active.aria ? '' : ui.stop);
      if (pauseBtn) {
        pauseBtn.hidden = false;
        pauseBtn.removeAttribute('aria-pressed');
        pauseBtn.innerHTML = icon('pause') + ui.pause;
      }
      if (mode==='read' && view) mark(code, 0);
      const fallbackToDeviceOrPacer = () => {
        if (stamp !== session) return;
        failedStudioUrls.add(url);
        stop();
        refreshVoices();
        if (localVoice(win, code)) {
          begin(button, code, mode);
        } else if (mode === 'read') {
          const paceBtn = panel && panel.querySelector('[data-do=pace]');
          if (paceBtn) begin(paceBtn, code, 'pace');
          note(ui.noVoice, code);
        } else {
          note(ui.noVoice, code);
        }
      };
      try {
        const a = new win.Audio(url);
        audioEl = a;
        a.preload = 'auto';
        a.playbackRate = audioRate();
        if (mode === 'read' && view && view.sentences.length > 1) {
          a.ontimeupdate = () => {
            if (stamp !== session || audioEl !== a) return;
            const dur = Number(a.duration);
            if (!Number.isFinite(dur) || dur <= 0) return;
            const ratio = Math.max(0, Math.min(0.9999, Number(a.currentTime) / dur));
            const idx = Math.min(view.sentences.length - 1, Math.floor(ratio * view.sentences.length));
            mark(code, idx);
          };
        }
        a.onerror = fallbackToDeviceOrPacer;
        a.onended = () => {
          if (stamp !== session || audioEl !== a) return;
          stop();
        };
        const p = a.play();
        if (p && typeof p.catch === 'function') p.catch(fallbackToDeviceOrPacer);
        return;
      } catch (_) {
        fallbackToDeviceOrPacer();
        return;
      }
    }
    const voice = silent ? null : localVoice(win,code);
    if (!silent && !voice) { refreshVoices(); note(ui.noVoice,code); return; }
    if (!silent && options.muted && options.muted()) { note(ui.muted,code); return; }
    active = { button, original: button.innerHTML, aria: button.getAttribute('aria-label'), silent };
    button.setAttribute('aria-pressed','true');
    if (active.aria) button.setAttribute('aria-label',ui.stop);
    button.innerHTML = icon('stop') + (active.aria ? '' : ui.stop);
    function fail() {
      if (stamp !== session) return;
      stop();
      note(ui.failed,code);
    }
    function play(i) {
      if (stamp !== session) return;
      if ((single && i>first) || (!excerpt && i===view.sentences.length)) { stop(); return; }
      const part = !excerpt && view.sentences[i];
      if (silent) {
        let word = 0;
        const tick = () => {
          if (stamp !== session) return;
          if (word >= part.words.length) { play(i+1); return; }
          mark(code,i,word++);
          timer = win.setTimeout(tick, (word===part.words.length?740:445)/rate);
        };
        tick();
        return;
      }
      try {
        if (options.muted && options.muted()) { stop(); note(ui.muted,code); return; }
        if (!excerpt) mark(code,i);
        const u = new win.SpeechSynthesisUtterance(excerpt || part.text);
        speech = u;
        u.voice = voice;
        u.lang = voice.lang;
        u.rate = rate;
        if (!excerpt) u.onboundary = ev => {
          if (stamp !== session || speech !== u || (ev.name && ev.name!=='word') || !Number.isInteger(ev.charIndex)) return;
          let word = 0;
          while (word+1<part.words.length && part.words[word+1]<=ev.charIndex) word++;
          mark(code,i,word);
        };
        u.onerror = () => { if (speech===u) { speech=null; fail(); } };
        u.onend = () => {
          if (stamp !== session || speech!==u) return;
          speech = null;
          play(i+1);
        };
        win.speechSynthesis.speak(u);
      } catch (_) { fail(); }
    }
    play(first);
  }
  function changeTab(index) {
    tab = index;
    glossary = -1;
    render(`[data-tab="${index}"]`);
  }
  function selectTerm(index) {
    stop();
    glossary = glossary === index ? -1 : index;
    for (const b of findAll('[data-term]')) b.setAttribute('aria-expanded',String(Number(b.dataset.term)===glossary));
    const slot = find('#allopedia-glossary');
    slot.hidden = glossary<0;
    slot.innerHTML = glossary<0 ? '' : translations().map(code=>pairedItem(code,'define')).join('');
    if (glossary<0) slot.removeAttribute('data-testid');
    else slot.setAttribute('data-testid','allopedia-glossary-card');
    refreshVoices();
  }
  async function copySource() {
    const here = id, code = lang;
    const citation = formatCitation(getArticleById(here,code));
    try {
      await win.navigator.clipboard.writeText(citation);
      if (id===here && code===lang) note(data.languages[code].copied,code,'.ap-copy-status');
    } catch (_) {
      if (id!==here || code!==lang) return;
      note(data.languages[code].manual,code,'.ap-copy-status');
      try {
        const selection = win.getSelection(), range = doc.createRange();
        range.selectNodeContents(find('[data-testid=allopedia-citation-text]'));
        selection.removeAllRanges();
        selection.addRange(range);
      } catch (_) {}
    }
  }
  function download() {
    let url;
    const link = doc.createElement('a');
    try {
      const blob = new win.Blob([buildMiniFactSheetHtml(id,{lang,compare})],{type:'text/html;charset=utf-8'});
      link.href = url = win.URL.createObjectURL(blob);
      link.download = `allopedia-${id}${lang==='en'?'':'-'+lang+(compare?'-en':'')}-fact-sheet.html`;
      doc.body.appendChild(link);
      link.click();
    } catch (_) { note(data.languages[lang].downloadError,lang,'.ap-copy-status'); }
    finally {
      link.remove();
      if (url) win.setTimeout(()=>win.URL.revokeObjectURL(url),1000);
    }
  }
  function nextStudentReset() {
    const hadSpeech = Boolean(speech);
    stop();
    if (!hadSpeech) {
      try { if (win.speechSynthesis && typeof win.speechSynthesis.cancel === 'function') win.speechSynthesis.cancel(); } catch (_) {}
    }
    compare = false;
    audioFirst = Boolean(options.audioFirst);
    armedTile = '';
    category = '';
    id = '';
    tab = 0;
    glossary = -1;
    speed = 1;
    for (const field of findAll('input[type="search"], input[type="text"]')) field.value = '';
    for (const radio of findAll('input[type="radio"]')) radio.checked = false;
    render('.ap-title', true);
    const ui = data.languages[lang];
    note(ui.nextStudentCleared, lang);
  }
  function syncOfflineControls() {
    const ui = data.languages[lang];
    const saveBtn = find('#allopedia-offline-save-btn');
    const clearBtn = find('#allopedia-offline-clear-btn');
    const langSaved = offlineActive && isCurrentLangSaved();
    if (saveBtn) {
      saveBtn.disabled = offlineBusy;
      saveBtn.setAttribute('data-offline-lang-saved', langSaved ? 'true' : 'false');
      saveBtn.setAttribute('aria-busy', offlineBusy ? 'true' : 'false');
      saveBtn.innerHTML = icon('download') + esc(langSaved ? ui.offlineSaved : ui.offlineSave);
    }
    if (clearBtn) {
      clearBtn.hidden = !offlineActive;
      clearBtn.disabled = offlineBusy;
      clearBtn.innerHTML = icon('remove') + esc(ui.offlineClear);
    }
  }
  function waitForActiveWorker(reg, swApi) {
    if (!reg) return Promise.resolve(null);
    if (reg.active) return Promise.resolve(reg.active);
    return new Promise(resolve => {
      let settled = false;
      const finish = w => {
        if (settled) return;
        settled = true;
        resolve(w || reg.active || reg.waiting || reg.installing || null);
      };
      const pending = reg.installing || reg.waiting;
      if (pending && typeof pending.addEventListener === 'function') {
        const onState = () => {
          if (pending.state === 'activated' || pending.state === 'redundant') {
            try { pending.removeEventListener('statechange', onState); } catch (_) {}
            finish(reg.active || (pending.state === 'activated' ? pending : null));
          }
        };
        pending.addEventListener('statechange', onState);
      }
      if (swApi && swApi.ready && typeof swApi.ready.then === 'function') {
        swApi.ready.then(readyReg => {
          if (readyReg && readyReg.active && isAllopediaSwReg(readyReg)) finish(readyReg.active);
        }).catch(() => {});
      }
      win.setTimeout(() => finish(reg.active || reg.waiting || reg.installing || null), 4000);
    });
  }
  function onSwMessage(ev) {
    if (!mounted || !ev || !ev.data || typeof ev.data !== 'object') return;
    const msg = ev.data;
    const ui = data.languages[lang];
    const msgLang = own(data.languages, msg.lang) ? msg.lang : lang;
    const msgLangName = data.languages[msgLang].name;
    if (msg.type === 'ALLOPEDIA_OFFLINE_PROGRESS') {
      const done = Number(msg.cached || 0);
      const total = Number(msg.total || 0);
      if (total <= 1) {
        note(formatTemplate(ui.offlineSaving, { lang: msgLangName }), lang);
      } else {
        note(formatTemplate(ui.offlineProgress, { lang: msgLangName, done, total }), lang);
      }
      return;
    }
    if (msg.type === 'ALLOPEDIA_OFFLINE_READY') {
      offlineBusy = false;
      offlineHasHtml = msg.hasHtml !== false;
      if (Array.isArray(msg.cachedLanguages)) {
        offlineCachedLangs = new Set(msg.cachedLanguages);
      } else if (Number(msg.audioCount || 0) > 0) {
        offlineCachedLangs.add(msgLang);
      }
      offlineActive = Boolean(offlineHasHtml || offlineCachedLangs.size > 0 || Number(msg.cached || 0) > 0);
      syncOfflineControls();
      note(formatTemplate(ui.offlineReady, { lang: msgLangName, count: Number(msg.audioCount || 0) }), lang);
      return;
    }
    if (msg.type === 'ALLOPEDIA_OFFLINE_STATUS') {
      offlineHasHtml = Boolean(msg.hasHtml);
      offlineCachedLangs = new Set(Array.isArray(msg.cachedLanguages) ? msg.cachedLanguages : []);
      offlineActive = Boolean(offlineHasHtml || offlineCachedLangs.size > 0 || Number(msg.cachedCount || 0) > 0);
      syncOfflineControls();
      return;
    }
    if (msg.type === 'ALLOPEDIA_OFFLINE_CLEARED') {
      offlineBusy = false;
      offlineActive = false;
      offlineHasHtml = false;
      offlineCachedLangs = new Set();
      syncOfflineControls();
      note(ui.offlineRemoved, lang);
      return;
    }
    if (msg.type === 'ALLOPEDIA_OFFLINE_ERROR') {
      offlineBusy = false;
      if (Array.isArray(msg.cachedLanguages)) {
        offlineCachedLangs = new Set(msg.cachedLanguages);
      }
      if (typeof msg.hasHtml === 'boolean') offlineHasHtml = msg.hasHtml;
      offlineActive = Boolean(offlineHasHtml || offlineCachedLangs.size > 0);
      syncOfflineControls();
      note(ui.offlineError, lang);
    }
  }
  function saveOffline() {
    if (offlineBusy) return;
    const ui = data.languages[lang];
    if (isFileProtocol()) {
      note(ui.offlineFileNote, lang);
      return;
    }
    const swApi = swApiOf();
    if (!swApi || typeof swApi.register !== 'function' || !isHttpProtocol()) {
      note(ui.offlineUnavailable, lang);
      return;
    }
    offlineBusy = true;
    syncOfflineControls();
    note(formatTemplate(ui.offlineSaving, { lang: ui.name }), lang);
    const targetLang = lang;
    Promise.resolve().then(() => swApi.register(OFFLINE_SW_URL, { scope: './' }))
      .then(reg => waitForActiveWorker(reg, swApi))
      .then(worker => {
        if (!mounted) return;
        if (!worker || typeof worker.postMessage !== 'function') {
          throw new Error('No active offline worker');
        }
        worker.postMessage({ type: 'CACHE_ALLOPEDIA_LANG', lang: targetLang });
      })
      .catch(() => {
        if (!mounted) return;
        offlineBusy = false;
        syncOfflineControls();
        note(data.languages[lang].offlineUnavailable, lang);
      });
  }
  function clearOffline() {
    if (offlineBusy) return;
    const swApi = swApiOf();
    offlineBusy = true;
    syncOfflineControls();
    const finishCleared = () => {
      if (!mounted) return;
      offlineBusy = false;
      offlineActive = false;
      offlineHasHtml = false;
      offlineCachedLangs = new Set();
      syncOfflineControls();
      note(data.languages[lang].offlineRemoved, lang);
    };
    const getReg = swApi && typeof swApi.getRegistration === 'function'
      ? swApi.getRegistration('./').catch(() => null)
      : Promise.resolve(null);
    getReg.then(reg => {
      if (reg && isAllopediaSwReg(reg)) {
        const worker = reg.active || reg.waiting || reg.installing;
        if (worker && typeof worker.postMessage === 'function') {
          try { worker.postMessage({ type: 'CLEAR_ALLOPEDIA_OFFLINE' }); } catch (_) {}
        }
        return Promise.resolve(reg.unregister()).catch(() => false);
      }
      return false;
    }).then(() => {
      if (win.caches && typeof win.caches.delete === 'function') {
        return win.caches.delete(OFFLINE_CACHE_NAME).catch(() => false);
      }
      return false;
    }).then(finishCleared, finishCleared);
  }
  function click(ev) {
    const b = ev.target.closest('button');
    if (!b || b.disabled || !app.contains(b)) return;
    const d = b.dataset;
    if (d.allopediaCategory) {
      const tile = b.closest('.ap-tile');
      const key = 'c:' + d.allopediaCategory;
      if (audioFirst && tile && armedTile !== key) { previewTile(tile, b); return; }
      armedTile = ''; category=d.allopediaCategory; render('.ap-title',true); return;
    }
    if (d.allopediaArticle) {
      const tile = b.closest('.ap-tile');
      const key = 'a:' + d.allopediaArticle;
      if (audioFirst && tile && armedTile !== key) { previewTile(tile, b); return; }
      armedTile = ''; id=d.allopediaArticle; tab=0; glossary=-1; render('.ap-title',true); return;
    }
    if (d.tab != null) { changeTab(Number(d.tab)); return; }
    if (d.term != null) { selectTerm(Number(d.term)); return; }
    const panel = b.closest('[data-edition]');
    const code = d.lang || (panel && panel.dataset.edition) || lang;
    switch(d.do) {
      case 'category': {
        const old = id;
        armedTile = ''; id='';
        render(`[data-allopedia-article="${old}"]`,true);
        break;
      }
      case 'home': {
        const old = category;
        armedTile = ''; category=''; id='';
        render(old ? `[data-allopedia-category="${old}"]` : '.ap-title',true);
        break;
      }
      case 'next-student': nextStudentReset(); break;
      case 'offline-save': saveOffline(); break;
      case 'offline-clear': clearOffline(); break;
      case 'tour': tourChoices(b); break;
      case 'prev': case 'next':
        stop();
        mark(code,state(code).index+(d.do==='prev'?-1:1));
        if (b.disabled) panel.querySelector(`[data-do="${d.do==='prev'?'next':'prev'}"]`).focus({preventScroll:true});
        break;
      case 'pause': togglePause(b, code); break;
      case 'read': case 'pace': case 'replay': case 'define': case 'activity': case 'title':
        begin(b,code,d.do); break;
      case 'copy': copySource(); break;
      case 'download': download(); break;
    }
  }
  function change(ev) {
    const input = ev.target;
    switch (input.dataset.setting) {
      case 'lang': armedTile=''; lang=languageOf(input.value); render('[data-setting=lang]'); break;
      case 'compare': compare=input.checked; render('[data-setting=compare]'); break;
      case 'audioFirst': armedTile=''; audioFirst=input.checked; render('[data-setting=audioFirst]'); break;
      case 'speed':
        speed=Number(input.value);
        if (audioEl) { try { audioEl.playbackRate = audioRate(); } catch (_) {} }
        else stop();
        break;
    }
  }
  function keyboard(ev) {
    if (ev.target.dataset.tab == null || ev.ctrlKey || ev.altKey || ev.metaKey) return;
    const count = tabIds.length;
    const sign = direction(lang)==='rtl' ? -1 : 1;
    const next = { ArrowLeft:tab-sign, ArrowRight:tab+sign, Home:0, End:count-1 }[ev.key];
    if (typeof next==='number') { ev.preventDefault(); changeTab((next+count)%count); }
  }
  function mute(ev) {
    if (active && !active.silent && (ev.detail && ev.detail.muted || options.muted && options.muted())) stop();
  }
  function onHashChange() {
    const loc = win && win.location;
    if (!loc) return;
    const hashCode = parseUrlLangHash(loc.hash);
    let nextLang = '';
    if (hashCode && own(data.languages, hashCode)) {
      nextLang = languageOf(hashCode);
    } else {
      const curSearch = String(loc.search || '');
      if (curSearch !== lastSearch) {
        lastSearch = curSearch;
        const searchCode = parseUrlLangSearch(curSearch);
        if (searchCode && own(data.languages, searchCode)) {
          nextLang = languageOf(searchCode);
        }
      }
    }
    if (nextLang && nextLang !== lang) {
      armedTile = '';
      lang = nextLang;
      render(null);
    }
  }
  app.addEventListener('click',click);
  app.addEventListener('change',change);
  app.addEventListener('keydown',keyboard);
  win.addEventListener('alloflow-mute-changed',mute);
  win.addEventListener('hashchange',onHashChange);
  win.addEventListener('pagehide',stop);
  try { win.speechSynthesis.addEventListener('voiceschanged',refreshVoices); } catch (_) {}
  const swApiInit = !options.embedded ? swApiOf() : null;
  if (swApiInit && typeof swApiInit.addEventListener === 'function') {
    try { swApiInit.addEventListener('message', onSwMessage); } catch (_) {}
  }
  if (swApiInit && isHttpProtocol() && typeof swApiInit.getRegistration === 'function') {
    swApiInit.getRegistration('./').then(reg => {
      if (!mounted || !isAllopediaSwReg(reg)) return;
      const worker = reg.active || reg.waiting || reg.installing;
      if (worker && typeof worker.postMessage === 'function') {
        try { worker.postMessage({ type: 'CHECK_ALLOPEDIA_OFFLINE' }); } catch (_) {}
      }
    }).catch(() => {});
  }
  render(options.embedded ? '.ap-title' : null);
  return function cleanup() {
    mounted = false;
    stop();
    if (swApiInit && typeof swApiInit.removeEventListener === 'function') {
      try { swApiInit.removeEventListener('message', onSwMessage); } catch (_) {}
    }
    win.removeEventListener('alloflow-mute-changed',mute);
    win.removeEventListener('hashchange',onHashChange);
    win.removeEventListener('pagehide',stop);
    try { win.speechSynthesis.removeEventListener('voiceschanged',refreshVoices); } catch (_) {}
    app.removeEventListener('click',click);
    app.removeEventListener('change',change);
    app.removeEventListener('keydown',keyboard);
    app.remove();
    style.remove();
  };
}

const api = {
  VERSION: 2, CATEGORIES: listCategories(), ARTICLES: listArticles(),
  languages: Object.keys(data.languages), listCategories, listArticles, getArticleById,
  hasStudioAudio, getStudioAudioUrl,
  formatCitation, buildMiniFactSheetHtml, diagram, mount
};
if (typeof module!=='undefined' && module.exports) module.exports = api;
root.AlloPediaK3 = api;
root.AlloModules = root.AlloModules || {};
root.AlloModules.AlloPediaK3 = api;
if (root.document) {
  const standalone = root.document.getElementById('allopedia-standalone');
  if (standalone) mount(standalone);
}
