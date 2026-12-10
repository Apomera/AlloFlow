#!/usr/bin/env node
/**
 * Promote U.S. government source cards to full in-app texts where the
 * publishing site itself states that its text may be copied:
 *   - USGS: "USGS-authored or produced data and information are considered to
 *     be in the U.S. Public Domain."
 *   - NOAA National Ocean Service (oceanservice.noaa.gov): "Information
 *     presented on this website is considered public information and may be
 *     distributed or copied, unless specifically noted otherwise."
 * Each statement is fetched and must still be present, or nothing is written
 * (fails closed). A page whose text carries a copyright notice also fails.
 *
 * Not promoted (2026-12-08 audit, see GOVERNMENT_RIGHTS.md): NASA pages
 * (Space Place and Climate Kids are produced at JPL, which Caltech manages,
 * and no NASA page licenses its text) and www.noaa.gov education collections
 * (no statement covers their text). They stay link-only cards.
 *
 * Images, captions, and sidebars are left out: many carry their own credits.
 * Each promoted text keeps its card's slug and file.
 *
 * Usage:
 *   node reading_library/import_government_full_texts.js --survey --cache-dir <dir> [--only slug]
 *   node reading_library/import_government_full_texts.js --fetch --cache-dir <dir> [--dry-run]
 */
'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { execFileSync } = require('child_process');
const wikibooks = require('./import_wikibooks_full_texts.js');
const { raiseScripts } = require('./plain_math.js');
const { plainBreaks, wrapLooseText, plainTables } = require('./plain_blocks.js');

const ROOT = __dirname;
const INDEX_FILES = ['index.json', 'index_cards.json'].map((name) => path.join(ROOT, name));
const USER_AGENT = 'Mozilla/5.0 (educational reader import; low volume)';
const PAUSE_MS = 3000;

const RIGHTS = {
  usgs: {
    url: 'https://www.usgs.gov/information-policies-and-instructions/copyrights-and-credits',
    statement: 'USGS-authored or produced data and information are considered to be in the U.S. Public Domain.',
    publisher: 'U.S. Geological Survey',
    credit: 'U.S. Geological Survey',
    // The statement covers what USGS produces: its main site and its Publications Warehouse.
    hosts: ['www.usgs.gov', 'pubs.usgs.gov'],
  },
  oceanservice: {
    url: 'https://oceanservice.noaa.gov/disclaimer.html',
    statement: 'Information presented on this website is considered public information and may be distributed or copied, unless specifically noted otherwise.',
    publisher: 'NOAA National Ocean Service',
    credit: 'NOAA National Ocean Service',
    // "This website" only: other NOAA sites are not covered.
    hosts: ['oceanservice.noaa.gov'],
  },
};

const OS = 'https://oceanservice.noaa.gov/education/';
const tutorial = (dir, names) => names.map((name) => OS + dir + '/' + name + '.html');

const DYNAMIC_EARTH = [
  ['preface', 'Preface'],
  ['historical', 'Historical perspective'],
  ['inside', 'Inside the Earth (sidebar)'],
  ['tectonic', 'What is a tectonic plate? (sidebar)'],
  ['wegener', 'Alfred Lothar Wegener: Moving continents (sidebar)'],
  ['polar', 'Polar dinosaurs in Australia? (sidebar)'],
  ['developing', 'Developing the theory'],
  ['stripes', 'Magnetic stripes and isotopic clocks (sidebar)'],
  ['HHH', 'Harry Hammond Hess: Spreading the seafloor (sidebar)'],
  ['exploring', 'Exploring the deep ocean floor: Hot springs and strange creatures (sidebar)'],
  ['understanding', 'Understanding plate motions'],
  ['himalaya', 'The Himalayas: Two continents collide (sidebar)'],
  ['hotspots', 'Hotspots: Mantle thermal plumes'],
  ['Wilson', 'J. Tuzo Wilson: Discovering transforms and hotspots (sidebar)'],
  ['Hawaiian', 'The long trail of the Hawaiian hotspot (sidebar)'],
  ['unanswered', 'Some unanswered questions'],
  ['Pangaea', 'What went on before the break-up of Pangaea? (sidebar)'],
  ['tectonics', 'Plate tectonics and people'],
  ['Endnotes', 'Endnotes'],
];

const DOCUMENTS = {
  // Curated excerpts replaced by the whole USGS article (2026-12-08).
  'usgs-science-of-earthquakes-excerpt': {
    rights: 'usgs',
    container: 'div.field--name--field-content',
    pages: ['https://www.usgs.gov/programs/earthquake-hazards/science-earthquakes'],
    title: 'The Science of Earthquakes',
    drop: [/^Children's Privacy Policy$/],
    authors: ['Lisa Wald, U.S. Geological Survey'],
    description: 'The full text of the USGS article on the science of earthquakes: faults, plate boundaries, seismic waves, how earthquakes are recorded and measured, and whether they can be predicted.',
  },
  'usgs-water-cycle-excerpt': {
    rights: 'usgs',
    container: 'div.field--name--field-content',
    pages: ['https://www.usgs.gov/water-science-school/water-cycle'],
    title: 'The Water Cycle',
    // Links to the Water Science School's other water cycle pages.
    stopAtHeading: /^Read more about the components of the water cycle/i,
    authors: ['USGS Water Science School'],
    description: 'The full text of the USGS Water Science School article on the water cycle: where water is stored, how it moves, what drives the cycle, and how people and climate change affect it.',
  },
  'usgs-volcanoes-affect-climate-excerpt': {
    rights: 'usgs',
    container: 'div.field--name--field-content',
    pages: ['https://www.usgs.gov/programs/VHP/volcanoes-can-affect-climate'],
    title: 'Volcanoes Can Affect Climate',
    authors: ['USGS Volcano Hazards Program'],
    description: 'The full text of the USGS article on how volcanoes affect climate: sulfate aerosols, cooling, the ozone layer, and why volcanoes emit far less carbon dioxide than human activities.',
  },
  // USGS General Interest Publication (1996); the online edition has the book's full text.
  'usgs-plate-tectonics-card': {
    rights: 'usgs',
    container: 'body',
    legacyHtml: true,
    // Each chapter, then the sidebar essays it links to (the ~100-word figure pages are left out).
    pages: DYNAMIC_EARTH.map(([name]) => 'https://pubs.usgs.gov/gip/dynamic/' + name + '.html'),
    chapterTitles: DYNAMIC_EARTH.map(([, title]) => title),
    // Links back to the contents, the next chapter, and the sidebar and figure
    // pages; then ordering details and agency boilerplate after the reading list.
    drop: [/^"?Contents"?$/, /^"[^"]+"$/, /^USGS Home Page$/i, /^\|.*\|$/, /^This publication is one of a series/,
      /^U\.S\. Geological Survey Branch of Information Services/, /^The paper version of this book can be ordered/,
      /^USGS Information Services Box/, /^Or call toll-free/, /^Visit the U\.S\. Geological Survey Earth Science/,
      /^As the Nation's principal conservation agency/],
    title: 'This Dynamic Earth',
    homeUrl: 'https://pubs.usgs.gov/gip/dynamic/dynamic.html',
    published: 'The book was published in 1996 (online version 1.20), so phrases such as "some 30 years ago" count from then, and some facts are out of date.',
    authors: ['W. Jacquelyne Kious', 'Robert I. Tilling'],
    description: 'The full text of This Dynamic Earth, the U.S. Geological Survey\'s book on plate tectonics: continental drift, how the theory developed, plate boundaries, hotspots, and what plate tectonics means for people.',
  },
  'usgs-groundwater-science-card': {
    rights: 'usgs',
    container: '#overview',
    pages: ['https://www.usgs.gov/water-science-school/science/groundwater-what-groundwater'],
    // Link galleries and related-page lists that follow the article.
    stopAtHeading: /^(Groundwater Photo Gallery|Groundwater Data for the Nation|Groundwater Information by Topic|Water Science School Home|Related)/i,
    // Site navigation, media credits, and links to other pages and quizzes.
    drop: [/^• /, /^Sources\/Usage:/, /icon made by/i, /true\/false quiz/i, /^Want to learn more about groundwater/],
    title: 'Groundwater: What Is Groundwater?',
    authors: ['USGS Water Science School'],
    description: 'The full text of the USGS Water Science School article on groundwater: what it is, where it is stored, how it moves, and how wells reach it.',
  },
  'noaa-estuaries-card': {
    rights: 'oceanservice',
    container: 'div.container > div.row > div.col-md-8',
    pages: tutorial('tutorial_estuaries', ['est01_whatis', 'est02_economy', 'est03_ecosystem', 'est04_geology',
      'est05_circulation', 'est06_habitats', 'est07_adaptations', 'est08_natdisturb', 'est09_humandis',
      'est10_monitor', 'est11_future', 'est12_references']),
    title: 'Estuaries Tutorial',
    authors: ['NOAA National Ocean Service'],
    description: 'The full NOAA Estuaries Tutorial in 12 chapters: what estuaries are, how they form and circulate, the life they support, and how people disturb and monitor them.',
  },
  'noaa-tides-and-water-levels-card': {
    rights: 'oceanservice',
    container: 'div.inner_content > div.row > div.span8',
    // Every page's h1 is the tutorial name and the text has no headings, so
    // chapter titles come from the tutorial's own table of contents.
    chapterTitles: ['What Are Tides?', 'What Causes Tides?', 'Gravity, Inertia, and Bulges', 'Changing Angles and Tides',
      'The Frequency of Tides', 'Tidal Variations', 'Types and Causes of Tidal Cycles', 'What Else Affects Tides?',
      'Monitoring the Tides', 'Measuring Tides: The Old System', 'Measuring Tides: The New System', 'References'],
    pages: tutorial('tutorial_tides', ['tides01_intro', 'tides02_cause', 'tides03_gravity', 'tides04_angle',
      'tides05_lunarday', 'tides06_variations', 'tides07_cycles', 'tides08_othereffects', 'tides09_monitor',
      'tides10_oldmeasure', 'tides11_newmeasure', 'tides12_references']),
    title: 'Tides and Water Levels Tutorial',
    authors: ['NOAA National Ocean Service'],
    description: 'The full NOAA Tides and Water Levels Tutorial in 12 chapters: what causes tides, why they vary, and how tides are measured.',
  },
  'noaa-marine-debris-card': {
    rights: 'oceanservice',
    container: 'div.container > div.row > div.col-md-9',
    pages: ['https://oceanservice.noaa.gov/facts/marinedebris.html'],
    title: 'What Is Marine Debris?',
    authors: ['NOAA National Ocean Service'],
    description: 'The full text of NOAA\'s short fact page on marine debris: what it is, where it comes from, and why it harms ocean life.',
  },
};

function valueAfter(flag) {
  const index = process.argv.indexOf(flag);
  return index === -1 ? null : process.argv[index + 1];
}

function sha256(value) {
  return crypto.createHash('sha256').update(String(value || ''), 'utf8').digest('hex');
}

function sleepSync(ms) {
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
}

function clean(value) {
  return String(value || '')
    .replace(/­|​|‌|‍|﻿/g, '')
    .replace(/ /g, ' ')
    .replace(/[ \t]+/g, ' ')
    .replace(/ *\n */g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function words(value) {
  return clean(value).split(/\s+/).filter(Boolean).length;
}

let lastFetchAt = 0;
function fetchHtml(url, cacheDir) {
  const cacheFile = path.join(cacheDir, 'gov-' + sha256(url).slice(0, 40) + '.html');
  if (fs.existsSync(cacheFile)) return fs.readFileSync(cacheFile, 'utf8');
  const wait = lastFetchAt + PAUSE_MS - Date.now();
  if (wait > 0) sleepSync(wait);
  lastFetchAt = Date.now();
  const tmp = path.join(require('os').tmpdir(), 'gov_import_' + process.pid + '.html');
  const status = execFileSync('curl', ['-sSL', '-m', '60', '-A', USER_AGENT, '-o', tmp, '-w', '%{http_code}', url],
    { encoding: 'utf8' }).trim();
  if (status !== '200') throw new Error('HTTP ' + status + ' for ' + url);
  const html = fs.readFileSync(tmp, 'utf8');
  fs.mkdirSync(cacheDir, { recursive: true });
  fs.writeFileSync(cacheFile, html);
  return html;
}

function verifyRights(key, cacheDir, JSDOM) {
  const rights = RIGHTS[key];
  const dom = new JSDOM(fetchHtml(rights.url, cacheDir));
  try {
    const text = clean(dom.window.document.body.textContent).replace(/\s+/g, ' ');
    if (!text.includes(rights.statement)) throw new Error(key + ' rights statement not found on ' + rights.url);
  } finally {
    dom.window.close();
  }
  return rights;
}

const DROP_SELECTORS = [
  'script', 'style', 'noscript', 'nav', 'figure', 'figcaption', 'img', 'picture', 'video', 'audio', 'iframe',
  'button', '.btn', '.card-highlight', '.breadcrumb', '.usa-breadcrumb', '.sr-only', '.visually-hidden',
  '.field--name-field-image', '.image-caption', '.media', '.usgs-image', '.share', '.social',
].join(',');
const NAV_TEXT = /^(previous|next|back to top|top|go back|start tutorial|«|»|<|>)\b/i;
const COPYRIGHT = /©|\bcopyright\b|all rights reserved/i;

// 1990s pages (USGS This Dynamic Earth) put text straight in <body>, split by
// <p> or a double <br>, with figure links in <h5> and section titles in <h2>/<h3>.
// A paragraph that is almost all italic is a figure caption (it often credits
// another owner), so it is left out with its picture.
const LEGACY_BREAK = new Set(['P', 'DIV', 'UL', 'OL', 'TABLE', 'TR', 'BLOCKQUOTE', 'HR', 'CENTER', 'DL']);
function legacyBlocks(root) {
  root.querySelectorAll('script, style, noscript, img, h5, #usgsfooter').forEach((node) => node.remove());
  const blocks = [];
  let parts = [];
  let brs = 0;
  const flush = () => {
    const text = clean(parts.map((p) => p.text).join('')).replace(/\s+/g, ' ');
    const letters = (value) => value.replace(/\s+/g, '').length;
    const italic = parts.filter((p) => p.italic).reduce((sum, p) => sum + letters(p.text), 0);
    if (text && !(italic / Math.max(1, letters(text)) >= 0.8)) blocks.push({ kind: 'text', text });
    parts = [];
    brs = 0;
  };
  const isItalic = (node) => {
    for (let n = node.parentElement; n && n !== root; n = n.parentElement) if (/^(I|EM)$/.test(n.tagName)) return true;
    return false;
  };
  const walk = (node) => {
    for (const child of Array.from(node.childNodes)) {
      if (child.nodeType === 3) {
        if (child.textContent.trim()) brs = 0;
        parts.push({ text: child.textContent, italic: isItalic(child) });
        continue;
      }
      if (child.nodeType !== 1) continue;
      const tag = child.tagName;
      if (tag === 'BR') {
        brs++;
        if (brs >= 2) flush(); else parts.push({ text: ' ', italic: false });
        continue;
      }
      if (/^H[1-4]$/.test(tag)) {
        flush();
        const text = clean(child.textContent).replace(/\s+/g, ' ');
        if (text) blocks.push({ kind: 'heading', text });
        continue;
      }
      if (tag === 'LI') {
        flush();
        const text = clean(child.textContent).replace(/\s+/g, ' ');
        if (text) blocks.push({ kind: 'text', text: '• ' + text });
        continue;
      }
      if (LEGACY_BREAK.has(tag)) { flush(); walk(child); flush(); continue; }
      walk(child);
    }
  };
  walk(root);
  flush();
  return blocks;
}

function extractPage(html, doc, JSDOM) {
  const dom = new JSDOM(html);
  try {
    const d = dom.window.document;
    const root = d.querySelector(doc.container);
    if (!root) throw new Error('No ' + doc.container + ' on page');
    let h1 = clean((d.querySelector('h1') || {}).textContent || '');
    const images = root.querySelectorAll('img').length;
    let blocks;
    raiseScripts(root, d);
    if (doc.legacyHtml) {
      blocks = legacyBlocks(root);
    } else {
      root.querySelectorAll(DROP_SELECTORS).forEach((node) => node.remove());
      plainBreaks(root, d);
      wrapLooseText(root, d);
      plainTables(root, d, { collect: wikibooks.collectBlocks });
      blocks = wikibooks.collectBlocks(root, []);
    }
    blocks = blocks.filter((block) => block.text && !NAV_TEXT.test(block.text) &&
      !(doc.drop || []).some((re) => re.test(block.text)));
    if (doc.stopAtHeading) {
      const stop = blocks.findIndex((block) => block.kind === 'heading' && doc.stopAtHeading.test(block.text));
      if (stop >= 0) blocks = blocks.slice(0, stop);
    }
    // The page title opens the chapter line, so it is not repeated as text.
    blocks = blocks.filter((block, i) => !(i < 3 && block.kind === 'heading' && /^(estuaries tutorial|tides and water levels tutorial)$/i.test(block.text)));
    if (blocks.length && blocks[0].kind === 'heading' && clean(blocks[0].text) === h1) blocks = blocks.slice(1);
    const text = blocks.map((block) => block.text).join('\n');
    if (COPYRIGHT.test(text)) throw new Error('copyright notice in page text: ' + (text.match(new RegExp('.{0,60}(' + COPYRIGHT.source + ').{0,60}', 'i')) || [''])[0]);
    return { h1, blocks, images, words: blocks.reduce((sum, block) => sum + words(block.text), 0) };
  } finally {
    dom.window.close();
  }
}

function findIndexEntry(slug) {
  for (const file of INDEX_FILES) {
    const index = JSON.parse(fs.readFileSync(file, 'utf8'));
    const entry = index.books.find((book) => book.slug === slug);
    if (entry) return { file, entry };
  }
  throw new Error('No index entry for ' + slug);
}

function makeBook(slug, doc, chapters, rights, card) {
  const now = new Date();
  const mirroredAt = now.toISOString();
  // Local calendar date, not the UTC one.
  const today = [now.getFullYear(), now.getMonth() + 1, now.getDate()].map((n) => String(n).padStart(2, '0')).join('-');
  // A re-run over the same saved pages keeps the day they were copied.
  const before = (card.mirror && card.mirror.pages) || [];
  const samePages = before.length === chapters.length && chapters.every((chapter, i) => before[i].sha256 === chapter.sha256);
  const auditedAt = samePages ? card.usagePolicy.auditedAt : today;
  const multi = chapters.length > 1;
  const pages = [];
  const urls = [];
  chapters.forEach((chapter, i) => {
    const label = multi ? 'Chapter ' + (i + 1) + ': ' + chapter.h1 : doc.title;
    for (const text of wikibooks.chapterPages(label, chapter.extracted.blocks)) {
      pages.push(text);
      urls.push(chapter.url);
    }
  });
  const images = chapters.reduce((sum, chapter) => sum + chapter.extracted.images, 0);
  const note = [
    'Source note: this is the full text of "' + doc.title + '" by the ' + rights.credit + ', copied on ' + auditedAt +
      (multi ? ' from its ' + chapters.length + ' web pages.' : ' from its web page.'),
    'The ' + rights.publisher + ' states: "' + rights.statement + '"',
    images ? 'Images, diagrams, and captions were left out because some have their own credits. Use Open original to see them.' : '',
    // A dated publication says when it was written instead (its facts are not current).
    doc.published || 'Facts and figures are as of the copy date; Open original shows the current version.',
  ].filter(Boolean).join(' ');
  const allPages = [note].concat(pages);
  const level = wikibooks.readingLevel(allPages);
  const firstUrl = chapters[0].url;
  const book = {
    schema: 'allo-reading-book@1',
    slug,
    title: doc.title,
    description: doc.description,
    language: 'English',
    langCode: 'en',
    isRtl: false,
    level: level.level,
    orientation: 'portrait',
    sourceId: card.sourceId,
    contentType: 'science-article',
    subjects: card.subjects,
    authors: doc.authors,
    illustrators: [],
    originalAuthors: [],
    publisher: rights.publisher,
    license: 'Public Domain (U.S. government work)',
    licenseUrl: rights.url,
    source: Object.assign({}, card.source, { url: doc.homeUrl || firstUrl }),
    usagePolicy: {
      access: 'mirrored',
      mirror: true,
      adapt: true,
      ai: true,
      commercial: true,
      attributionRequired: true,
      shareAlike: false,
      auditedAt,
      auditSource: rights.url,
      reason: 'The ' + rights.publisher + ' states: "' + rights.statement + '" Credit is requested; page 1 and the footer give it. Images are left out.',
    },
    mirror: {
      mirroredAt,
      importer: 'reading_library/import_government_full_texts.js',
      pages: chapters.map((chapter) => ({ url: chapter.url, title: chapter.h1, sha256: chapter.sha256 })),
      rightsStatement: { url: rights.url, text: rights.statement },
      omitted: { images },
      contentDigest: 'sha256:' + sha256(pages.join('\n\n')),
    },
    readingGrade: level.grade,
    cover: card.cover || null,
    audio: null,
  };
  book.pages = allPages.map((text, i) => ({ n: i + 1, img: null, text, sourceUrl: urls[i - 1] || firstUrl }));
  book.stats = { pages: book.pages.length, words: book.pages.reduce((sum, p) => sum + words(p.text), 0) };
  return book;
}

function gather(slug, cacheDir, JSDOM) {
  const doc = DOCUMENTS[slug];
  const rights = verifyRights(doc.rights, cacheDir, JSDOM);
  for (const url of doc.pages) {
    if (!RIGHTS[doc.rights].hosts.includes(new URL(url).host)) throw new Error(slug + ': ' + url + ' is not on a site the ' + doc.rights + ' statement covers');
  }
  const chapters = doc.pages.map((url) => {
    const html = fetchHtml(url, cacheDir);
    return { url, sha256: sha256(html), h1: '', extracted: extractPage(html, doc, JSDOM) };
  });
  chapters.forEach((chapter, i) => { chapter.h1 = (doc.chapterTitles && doc.chapterTitles[i]) || chapter.extracted.h1; });
  // An old page's own title heading repeats its chapter title: keep it once.
  if (doc.legacyHtml) {
    for (const chapter of chapters) {
      const first = chapter.extracted.blocks[0];
      if (first && first.kind === 'heading' && clean(first.text) === chapter.h1.replace(/ \(sidebar\)$/, '')) chapter.extracted.blocks.shift();
    }
  }
  return { doc, rights, chapters };
}

function main() {
  const cacheDir = valueAfter('--cache-dir');
  if (!cacheDir) throw new Error('--cache-dir <dir> is required so reruns do not fetch again.');
  const only = valueAfter('--only');
  const slugs = only ? only.split(',') : Object.keys(DOCUMENTS);
  const JSDOM = wikibooks.loadJsdom();
  if (process.argv.includes('--survey')) {
    for (const slug of slugs) {
      const { chapters } = gather(slug, cacheDir, JSDOM);
      for (const chapter of chapters) {
        console.log('== ' + slug + ' | ' + chapter.h1 + ' | ' + chapter.extracted.words + ' words, ' + chapter.extracted.images + ' images');
        for (const block of chapter.extracted.blocks) console.log('   ' + block.kind[0] + ': ' + block.text.slice(0, 140).replace(/\n/g, ' / '));
      }
    }
    return;
  }
  if (!process.argv.includes('--fetch')) throw new Error('Use --survey or --fetch.');
  const books = [];
  for (const slug of slugs) {
    const { doc, rights, chapters } = gather(slug, cacheDir, JSDOM);
    const file = 'books/' + slug + '.json';
    const card = JSON.parse(fs.readFileSync(path.join(ROOT, file), 'utf8'));
    const book = makeBook(slug, doc, chapters, rights, card);
    if (book.stats.words < 150) throw new Error(slug + ': only ' + book.stats.words + ' words');
    console.log('OK ' + slug + ': ' + book.stats.pages + ' pages, ' + book.stats.words + ' words, level ' + book.level);
    books.push({ file, book });
  }
  if (process.argv.includes('--dry-run')) return;
  for (const { file, book } of books) fs.writeFileSync(path.join(ROOT, file), JSON.stringify(book, null, 2) + '\n');
  for (const indexFile of INDEX_FILES) {
    const raw = fs.readFileSync(indexFile, 'utf8');
    const index = JSON.parse(raw);
    const compact = raw === JSON.stringify(index);
    let replaced = 0;
    for (const { file, book } of books) {
      const at = index.books.findIndex((entry) => entry.slug === book.slug);
      if (at < 0) continue;
      if (!compact) throw new Error(path.basename(indexFile) + ' is not compact JSON; refusing to rewrite its format.');
      index.books[at] = Object.assign(wikibooks.indexEntryFromBook(book, file),
        index.books[at].indexTier ? { indexTier: index.books[at].indexTier } : {});
      replaced++;
    }
    if (replaced) {
      fs.writeFileSync(indexFile, JSON.stringify(index));
      console.log('Replaced ' + replaced + ' entries in ' + path.basename(indexFile));
    }
  }
}

if (require.main === module) main();

module.exports = { DOCUMENTS, RIGHTS, extractPage, findIndexEntry, makeBook, verifyRights };
