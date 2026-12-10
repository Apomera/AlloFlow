#!/usr/bin/env node
/**
 * Promote featured Wikibooks discovery cards to text-only, revision-pinned
 * in-app books. Each promoted book keeps its card's slug and file, so reading
 * sets and links keep working. Wikibooks text is CC BY-SA 4.0 (the site's
 * rightsinfo is checked before anything is copied). Images, galleries, and
 * other media are left out because each file carries its own license and
 * credits. Books whose meaning depends on code layout, notation, diagrams, or
 * third-party quotations stay link-only cards (KEEP_AS_CARD).
 *
 * Usage:
 *   node reading_library/import_wikibooks_full_texts.js --survey --cache-dir <dir> [--report <file>]
 *   node reading_library/import_wikibooks_full_texts.js --fetch --cache-dir <dir> [--only 4255,82] [--dry-run]
 *
 * --survey fetches and measures every candidate but writes no book files.
 * --fetch writes the books in INCLUDE, then refreshes their entries in
 * index_cards.json (Wikibooks entries live in the lazily loaded card index).
 * Requests are serial with a pause, and --cache-dir keeps raw API answers so
 * a rerun does not fetch again.
 */
'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { execFileSync, spawnSync } = require('child_process');
const { latexToText, mathmlToText, raiseScripts } = require('./plain_math.js');
const { plainBreaks, wrapLooseText, plainTables } = require('./plain_blocks.js');

const ROOT = __dirname;
const CATALOG_PATH = path.join(ROOT, 'open_catalog.json');
const CARD_INDEX_PATH = path.join(ROOT, 'index_cards.json');
const API = 'https://en.wikibooks.org/w/api.php';
const COPYRIGHTS_URL = 'https://en.wikibooks.org/wiki/Wikibooks:Copyrights';
const LICENSE_URL = 'https://creativecommons.org/licenses/by-sa/4.0/';
// Wikimedia rate limits (mediawiki.org/wiki/Wikimedia_APIs/Rate_limits):
// unidentified clients get 10 requests a minute; a User-Agent with contact
// details ("Name/1.0 (https://site; you@example.org)") gets 200. Without
// WIKIBOOKS_IMPORT_UA this script stays under the anonymous limit.
const USER_AGENT = process.env.WIKIBOOKS_IMPORT_UA ||
  'Text-only open textbook reader import (serial requests, low volume)';
const PAUSE_MS = process.env.WIKIBOOKS_IMPORT_UA ? 600 : 6500;
const MAX_CHAPTERS = 400;
const TARGET_WORDS = 450;
const MAX_WORDS = 750;

// Featured books that stay link-only, with the reason recorded for audits.
const KEEP_AS_CARD = {
  8720: 'Ada code: the reader collapses indentation, so code examples would be wrong.',
  31445: 'C code: the reader collapses indentation, so code examples would be wrong.',
  10596: 'C# code: the reader collapses indentation, so code examples would be wrong.',
  4329: 'Haskell code: indentation is part of the language and the reader collapses it.',
  21004: 'LaTeX markup and rendered output examples cannot be shown as plain text.',
  179696: 'Python code: indentation is part of the language and the reader collapses it.',
  35679: 'Quotes the Harry Potter novels throughout; those excerpts are not under the Wikibooks license.',
  // Decided from the 2026-12-08 survey (formulas, code share, images per book).
  58766: 'Acoustics: 473 formulas; the equations carry the content.',
  12310: 'Algorithms: 278 formulas and 21% code.',
  78860: 'Basic Physics of Nuclear Medicine: 262 formulas and 319 figures.',
  45904: 'Control Systems: 1,604 formulas.',
  34580: 'Engineering Acoustics: 1,562 formulas.',
  44557: 'Formal Logic: 241 formulas in 1,765 words; the notation is the content.',
  150951: 'Fundamentals of Transportation: 974 formulas.',
  1317: 'High School Mathematics Extensions: 906 formulas.',
  82: 'Linear Algebra: 10,867 formulas.',
  18423: 'Blender 3D: 1,765 screenshots; the tutorials follow them step by step.',
  7296: 'Guitar: 813 chord, tab, and notation images.',
  21027: 'How To Assemble A Desktop PC: photo-led steps and 38% command listings.',
  20255: 'Knowing Knoppix: screenshot- and command-led; the reader collapses command indentation.',
  4255: 'Chess: positions are taught through board diagrams, which are images.',
  52311: 'Arimaa: positions are taught through board diagrams, which are images.',
  120727: 'Wikijunior Alphabet: a picture book with a few words per letter.',
  107187: 'Wikijunior Animal Alphabet: a picture book with a few words per letter.',
  169926: 'Wikijunior Food Alphabet: a picture book with a few words per letter.',
};

// Books promoted to in-app text after the 2026-12-08 survey. Subjects feed the
// Reading Library topic filters; descriptions are AlloFlow-written summaries
// checked against each book's chapter list; note adds a line to page 1.
const INCLUDE = {
  130351: { subjects: ['Biology', 'Animal anatomy', 'Physiology', 'Veterinary science'], description: 'How animal bodies are built and how they work, from cells, skin, and skeleton to the heart, gut, nerves, and hormones.' },
  19813: { subjects: ['Libraries', 'Information technology', 'Digital literacy'], description: 'Course material for library staff on finding information, supporting readers and learners, and using technology safely and legally.' },
  37861: { subjects: ['Education', 'Teaching', 'Educational technology', 'Blended learning'], description: 'What blended learning is, its main models, and the tools and teaching approaches K-12 teachers use to mix online and face-to-face work.' },
  289166: { subjects: ['Sports', 'Physical education', 'Coaching', 'Running'], description: 'A guide for coaches of young middle-distance runners, covering training, nutrition, competition, and sport psychology.' },
  70636: { subjects: ['Psychology', 'Cognitive science', 'Neuroscience'], description: 'University-level chapters on how the mind and brain handle problem solving, memory, language, imagery, comprehension, reasoning, and decisions.' },
  45673: { subjects: ['Communication', 'Media studies', 'Sociology'], description: 'Major ideas about how people communicate, from uncertainty reduction and propaganda to semiotics, the spread of innovations, and nonverbal communication.' },
  31135: { subjects: ['Philosophy', 'Psychology', 'Neuroscience'], description: 'A university-level survey of ideas about consciousness, from early and medieval philosophy to the scientific and philosophical problems studied today.' },
  260220: { subjects: ['Civics', 'Politics', 'Communication', 'Public speaking'], description: 'How political messages are made: speeches, debates, op-eds, press releases, social media, and websites, with attention to accuracy, audience, and fairness.' },
  9771: { subjects: ['History', 'European history', 'World history'], description: 'A survey of European history from the crises of the Middle Ages and the Renaissance through revolution, two world wars, and Europe since 1945.' },
  126301: { subjects: ['Health', 'First aid', 'Safety'], description: 'A first-aid manual: assessing a casualty, basic life support, bleeding, burns, fractures, medical emergencies, and poisoning.', note: 'Educational material only. It does not replace hands-on first-aid training; in an emergency, call your local emergency number.' },
  290332: { subjects: ['Earth science', 'Geology', 'Earth history'], description: 'How geologists read minerals, rocks, sediments, and fossils to work out the history of the Earth.' },
  10332: { subjects: ['Biology', 'Human body', 'Physiology', 'Health'], description: 'How the human body works, system by system, from cells and homeostasis to the nervous, cardiovascular, immune, and reproductive systems, genetics, and development.' },
  11308: { subjects: ['Anthropology', 'Human evolution', 'Archaeology'], description: 'The study of human origins: early hominid fossils, stone-tool traditions, dating methods, genetics, and the evolution of modern humans.' },
  15670: { subjects: ['Sociology', 'Social studies'], description: 'An introductory sociology textbook covering research methods, culture, socialization, groups, inequality, family, religion, politics, and social movements.' },
  959: { subjects: ['Languages', 'Latin', 'Grammar'], description: 'A beginner Latin course that builds the grammar step by step: cases, verb tenses, adjectives, pronouns, and reading practice.' },
  56888: { subjects: ['Education', 'Teaching', 'Learning theory'], description: 'Behaviorist, constructivist, social, and adult learning theories, and how learning happens in organizations.' },
  3941: { subjects: ['Psychology', 'Sleep', 'Dreams'], description: 'What lucid dreams are, and the techniques people use to recall dreams and become aware while dreaming.' },
  41207: { subjects: ['Business', 'Management', 'Teamwork'], description: 'How groups and teams work: cohesion, communication, conflict, motivation, diversity, groupthink, social loafing, and leadership.' },
  109023: { subjects: ['Languages', 'Miskito', 'Indigenous languages'], description: 'A beginner course in Miskito, an Indigenous language of Nicaragua and Honduras, with lessons and vocabulary lists.' },
  133317: { subjects: ['History', 'New Zealand', 'Pacific history'], description: 'New Zealand history from Polynesian settlement and Māori life through European arrival, the Treaty of Waitangi, the New Zealand Wars, and later events.' },
  16597: { subjects: ['Science', 'Animals', 'Big cats'], description: 'A Wikijunior book for young readers about lions, tigers, leopards, cheetahs, and other wild cats: how they live and why many are endangered.' },
  227187: { subjects: ['Science', 'Biology', 'Life science'], description: 'A Wikijunior introduction to biology for young readers: what life is, cells, body systems, and the kingdoms of living things.' },
  101854: { subjects: ['Geography', 'Europe', 'Social studies'], description: 'A Wikijunior tour of Europe: its geography, people, and languages, then a short profile of each country.' },
  60929: { subjects: ['History', 'England', 'Monarchy'], description: 'A Wikijunior history of the kings and queens of England, from the Anglo-Saxons to the House of Windsor.' },
  69888: { subjects: ['Languages', 'Linguistics', 'World languages'], description: 'A Wikijunior introduction to dozens of world languages: where each is spoken, how it is written, and some first words.' },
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
    .replace(/\u00ad|\u200b|\u200c|\u200d|\ufeff/g, '')
    .replace(/\u00a0/g, ' ')
    .replace(/[ \t]+/g, ' ')
    .replace(/ *\n */g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function words(value) {
  return clean(value).split(/\s+/).filter(Boolean).length;
}

function loadJsdom() {
  return require(require.resolve('jsdom', {
    paths: [path.join(ROOT, '..', 'desktop/web-app', 'node_modules')]
  })).JSDOM;
}

let lastFetchAt = 0;
let networkCalls = 0;
// When the pages of the current book were fetched (the newest of them), so a re-run from the cache keeps the date.
let newestPageAt = 0;
function apiGet(params, cacheDir) {
  const query = new URLSearchParams(Object.assign({
    format: 'json', formatversion: '2', maxlag: '5'
  }, params)).toString();
  const cacheFile = cacheDir ? path.join(cacheDir, sha256(query).slice(0, 40) + '.json') : null;
  if (cacheFile && fs.existsSync(cacheFile)) {
    newestPageAt = Math.max(newestPageAt, fs.statSync(cacheFile).mtimeMs);
    return JSON.parse(fs.readFileSync(cacheFile, 'utf8'));
  }
  const tmpBody = path.join(require('os').tmpdir(), 'wikibooks_import_body_' + process.pid);
  const tmpHead = tmpBody + '.headers';
  let backoff = 60000;
  for (let attempt = 0; attempt < 10; attempt++) {
    const wait = lastFetchAt + PAUSE_MS - Date.now();
    if (wait > 0) sleepSync(wait);
    lastFetchAt = Date.now();
    newestPageAt = lastFetchAt;
    networkCalls++;
    const status = execFileSync('curl', [
      '-sSL', '--compressed', '--max-time', '90', '-o', tmpBody, '-D', tmpHead, '-w', '%{http_code}',
      '-A', USER_AGENT, '-H', 'Accept: application/json', API + '?' + query
    ], { encoding: 'utf8' }).trim();
    if (status === '429' || status === '503') {
      // Honor Retry-After; without one, back off exponentially from a minute.
      const header = /^retry-after:\s*(\d+)/im.exec(fs.readFileSync(tmpHead, 'utf8'));
      const ms = header ? (Number(header[1]) + 2) * 1000 : backoff;
      backoff = Math.min(backoff * 2, 15 * 60000);
      process.stdout.write('[HTTP ' + status + ': waiting ' + Math.round(ms / 1000) + ' s] ');
      sleepSync(ms);
      continue;
    }
    if (status !== '200') throw new Error('Wikibooks API HTTP ' + status + ' for ' + query);
    const raw = fs.readFileSync(tmpBody, 'utf8');
    const data = JSON.parse(raw);
    if (data.error && data.error.code === 'maxlag') { sleepSync(10000); continue; }
    if (data.error) {
      const err = new Error('Wikibooks API ' + data.error.code + ': ' + data.error.info);
      err.code = data.error.code;
      throw err;
    }
    if (cacheFile) {
      fs.mkdirSync(cacheDir, { recursive: true });
      fs.writeFileSync(cacheFile, raw);
    }
    return data;
  }
  throw new Error('Wikibooks API kept refusing (rate limit or lag) for ' + query);
}

function verifySiteLicense(cacheDir) {
  const info = apiGet({ action: 'query', meta: 'siteinfo', siprop: 'rightsinfo' }, cacheDir);
  const rights = info.query && info.query.rightsinfo;
  if (!rights || !/creativecommons\.org\/licenses\/by-sa\/4\.0/i.test(rights.url || '')) {
    throw new Error('Wikibooks rightsinfo is not CC BY-SA 4.0: ' + JSON.stringify(rights));
  }
  return rights;
}

function parsePage(title, cacheDir) {
  const data = apiGet({
    action: 'parse', page: title, prop: 'text|revid|displaytitle', redirects: '1',
    disableeditsection: '1', disabletoc: '1', disablelimitreport: '1'
  }, cacheDir);
  const parsed = data.parse;
  if (!parsed || typeof parsed.text !== 'string' || !parsed.revid) {
    throw new Error('Wikibooks parse returned no text for ' + title);
  }
  return { title: parsed.title, pageid: parsed.pageid, revid: parsed.revid, html: parsed.text };
}

function pinnedUrl(title, revid) {
  return 'https://en.wikibooks.org/w/index.php?title=' + encodeURIComponent(title.replace(/ /g, '_')) +
    '&oldid=' + revid;
}

// Not reader chapters: single-page copies of the whole book (would duplicate
// every chapter), and pages written for the book's editors.
const SKIP_SUBPAGE = /^(print(able)? version|pdf( version)?|(the )?whole book|complete book|all in one( page)?|single page|cover|front ?cover|(the )?authors?|[\w ]* authors|(noted )?contributors|contributing|credits|acknowledge?ments?|copyright|license|licensing|gnu free documentation license|gfdl|index|todo|to do|sandbox|templates?|external links|about this book|about the book|collections?|book ?cat|feedback|wanted|stub|meta content|question page|hints for good writing|some useful syntax|links for possible sources|cross references|overall ?structure|what needs to be done[?]?|manual of style|list of images)(\/|$)/i;
const TOC_SUBPAGE = /^(contents|table of contents|toc)$/i;

function linkTitle(href) {
  if (!href) return null;
  const wiki = /^\/wiki\/([^?#]+)/.exec(href);
  if (wiki) return decodeURIComponent(wiki[1]).replace(/_/g, ' ');
  if (/[?&](action|oldid|diff|redlink)=/.test(href)) return null;
  const query = /[?&]title=([^&#]+)/.exec(href);
  return query ? decodeURIComponent(query[1].replace(/\+/g, ' ')).replace(/_/g, ' ') : null;
}

// Parse, use, then close the window: unclosed jsdom windows stay in memory
// (the first full survey ran out of heap after about 2,000 pages).
function withDoc(html, JSDOM, use) {
  const dom = new JSDOM(html);
  try {
    return use(dom.window.document);
  } finally {
    dom.window.close();
  }
}

function bookLinks(bookTitle, html, JSDOM) {
  return withDoc(html, JSDOM, (doc) => bookLinksIn(bookTitle, doc));
}

function bookLinksIn(bookTitle, doc) {
  const root = doc.querySelector('.mw-parser-output') || doc.body;
  root.querySelectorAll('.navbox, .printfooter, .catlinks').forEach((node) => node.remove());
  const prefix = bookTitle + '/';
  const links = [];
  const seen = new Set();
  // A link inside a sentence ("First aid is the first treatment ...") does not place or name a chapter that the book's
  // list of chapters also links to.
  const inSentence = (anchor) => {
    const p = anchor.closest('p');
    return !!p && clean(anchor.textContent).length < clean(p.textContent).length / 2 && /[.!?]$/.test(clean(p.textContent));
  };
  const listed = new Set(Array.from(root.querySelectorAll('a[href]')).filter((anchor) => !inSentence(anchor))
    .map((anchor) => linkTitle(anchor.getAttribute('href'))));
  for (const anchor of root.querySelectorAll('a[href]')) {
    if (anchor.classList.contains('new')) continue;
    const title = linkTitle(anchor.getAttribute('href'));
    if (!title || !title.startsWith(prefix)) continue;
    const sub = title.slice(prefix.length);
    if (!sub || SKIP_SUBPAGE.test(sub) || seen.has(title) || (listed.has(title) && inSentence(anchor))) continue;
    seen.add(title);
    links.push({ title, sub, label: clean(anchor.textContent) });
  }
  return links;
}

function chapterList(bookTitle, mainHtml, JSDOM, cacheDir) {
  let links = bookLinks(bookTitle, mainHtml, JSDOM);
  const toc = links.find((link) => TOC_SUBPAGE.test(link.sub));
  if (toc) {
    const tocPage = parsePage(toc.title, cacheDir);
    const inner = bookLinks(bookTitle, tocPage.html, JSDOM).filter((link) => !TOC_SUBPAGE.test(link.sub));
    if (inner.length > links.length / 2) links = inner;
    else links = links.filter((link) => link !== toc);
  }
  return links.slice(0, MAX_CHAPTERS);
}

// A formula as readable text: its TeX source, or its MathML (the API's current pages carry no TeX, and reading only
// TeX dropped every formula without a trace).
function mathText(node) {
  const annotation = node.querySelector('annotation[encoding="application/x-tex"]');
  const img = node.querySelector('img');
  let tex = clean((annotation && annotation.textContent) || (img && img.getAttribute('alt')) || '');
  const display = /^\{\\displaystyle\s*([\s\S]*)\}$/.exec(tex);
  if (display) tex = display[1].trim();
  if (tex) return latexToText(tex);
  const math = node.localName === 'math' ? node : node.querySelector('math');
  return math ? mathmlToText(math) : '';
}

const DROP_SELECTORS = [
  'style', 'script', 'link', 'meta', 'audio', 'video', '.mw-editsection', 'sup.reference',
  '.mw-references-wrap', 'ol.references', '.navbox', '.noprint', '.printfooter', '.toc', '#toc',
  '.thumb', 'figure', '.gallery', '.mw-empty-elt', '.catlinks', '.metadata', '.ambox',
  '.mbox-small', '.mediaContainer', '.mw-cite-backlink', '.mw-kartographer-maplink'
].join(',');
const BLOCK_TAGS = new Set(['P', 'UL', 'OL', 'DL', 'TABLE', 'PRE', 'BLOCKQUOTE', 'DIV', 'SECTION',
  'CENTER', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'FIGURE', 'HR']);

function hasBlockChild(node) {
  return Array.from(node.children).some((child) => BLOCK_TAGS.has(child.tagName));
}

// "Next Topic: Glossary", "← Lion | Tiger →": book navigation, not text.
function isNavLine(text) {
  if (/^[←«<].*[→»>]$/.test(text) && words(text) <= 30) return true;
  if (words(text) > 14) return false;
  return /^(?:[←→«»<>]\s*)?(?:next|previous|prev|back to|return to|up to|go to|continue to)\b(?:\s+(?:topic|page|chapter|section|lesson|module))?\s*(?:[:|→»>-]|$)/i.test(text);
}


function inlineText(node) {
  const clone = node.cloneNode(true);
  clone.querySelectorAll('ul, ol, dl').forEach((child) => child.remove());
  return clean(clone.textContent.replace(/\s*\n\s*/g, ' '));
}

// A block that is nearly all links and has no sentence is navigation
// (for example a book's chapter bar), not reading text.
function isLinkList(node, text) {
  const anchors = node.querySelectorAll ? node.querySelectorAll('a') : [];
  if (anchors.length < 3 || /[.!?]/.test(text)) return false;
  const linked = Array.from(anchors).reduce((sum, a) => sum + clean(a.textContent).length, 0);
  return linked / Math.max(1, text.length) > 0.7;
}

function pushText(node, blocks, minWords) {
  const text = inlineText(node);
  if (!text || words(text) < (minWords || 1) || isLinkList(node, text)) return;
  blocks.push({ kind: 'text', text });
}

function collectBlocks(node, blocks) {
  for (const child of Array.from(node.children)) {
    const tag = child.tagName;
    if (/^H[1-6]$/.test(tag)) {
      const text = clean(child.textContent);
      if (text) blocks.push({ kind: 'heading', text });
    } else if (tag === 'P') {
      pushText(child, blocks);
    } else if (tag === 'PRE') {
      const text = String(child.textContent || '').replace(/\r/g, '').replace(/\s+$/, '');
      if (text.trim()) blocks.push({ kind: 'pre', text });
    } else if (tag === 'UL' || tag === 'OL') {
      let n = 0;
      for (const item of Array.from(child.children).filter((li) => li.tagName === 'LI')) {
        n++;
        const text = inlineText(item);
        if (text) blocks.push({ kind: 'text', text: (tag === 'OL' ? n + '. ' : '• ') + text });
        item.querySelectorAll(':scope > ul, :scope > ol, :scope > dl').forEach((list) => collectBlocks({ children: [list] }, blocks));
      }
    } else if (tag === 'DL') {
      for (const item of Array.from(child.children)) pushText(item, blocks);
    } else if (tag === 'TABLE') {
      if (/\bwikitable\b/.test(child.className)) {
        const rows = Array.from(child.querySelectorAll('tr')).map((row) =>
          Array.from(row.children).map((cell) => inlineText(cell)).filter(Boolean).join(' | ')
        ).filter(Boolean);
        if (rows.length) blocks.push({ kind: 'table', text: rows.join('\n') });
      } else {
        for (const cell of child.querySelectorAll(':scope > * > tr > td, :scope > * > tr > th, :scope > tr > td, :scope > tr > th')) {
          if (hasBlockChild(cell)) collectBlocks(cell, blocks);
          else pushText(cell, blocks);
        }
      }
    } else if (BLOCK_TAGS.has(tag)) {
      if (hasBlockChild(child)) collectBlocks(child, blocks);
      else if (tag !== 'HR') pushText(child, blocks);
    } else {
      pushText(child, blocks, 3);
    }
  }
  return blocks;
}

function extractChapter(html, JSDOM) {
  return withDoc(html, JSDOM, (doc) => extractChapterIn(doc));
}

// Text that is nearly all links, with no sentence: a chapter bar ("Appendix A: Glossary — Appendix B: Behind the Scenes").
function isLinkBar(node) {
  const anchors = Array.from(node.querySelectorAll('a'));
  const text = clean(node.textContent);
  // A bar of numbered pages ("Chapter 1: 1 • 2 • 3").
  if (anchors.length >= 10 && anchors.filter((a) => /^\d+$/.test(clean(a.textContent))).length >= anchors.length * 0.8) return true;
  if (anchors.length < 2 || /[.!?](\s|$)/.test(text) || !/(^|\s)[—|•·←→>](\s|$)|^Wikivoyage has/.test(text)) return false;
  const letters = (t) => t.replace(/[^\p{L}\p{N}]/gu, '').length;
  return anchors.reduce((sum, a) => sum + letters(a.textContent), 0) > letters(text) * (node.tagName === 'TABLE' && anchors.length >= 8 ? 0.7 : 0.85);
}

// A lesson box or chapter bar drawn with a table: its lists and menu lines stay on lines of their own.
function isLayoutTable(table) {
  if (/\bwikitable\b/.test(table.className)) return false;
  const cells = Array.from(table.querySelectorAll('td, th'));
  if (cells.some((cell) => isNavLine(clean(cell.textContent)) || cell.querySelectorAll('.word-entry').length > 1)) return true;
  return !table.querySelector('th') && cells.some((cell) => cell.querySelector('dl') || cell.querySelectorAll('li').length > 1);
}

// A word that opens to show its meaning ("buk", then "n" and "book") reads as one line: "buk (n): book".
function plainWordEntries(root, doc) {
  root.querySelectorAll('.collapsible').forEach((box) => {
    const title = box.querySelector(':scope > .title');
    const body = box.querySelector(':scope > .body');
    if (!title || !body || body.querySelector('ul, ol, p, table, li') || words(title.textContent) > 4) return;
    const parts = Array.from(body.children).map((part) => ({ kind: !!part.querySelector('i'), text: clean(part.textContent) })).filter((part) => part.text);
    if (!parts.length || parts.length > 3) return;
    if (parts.every((part) => part.kind)) parts.forEach((part) => { part.kind = false; });
    const kind = parts.filter((part) => part.kind).map((part) => part.text).join(', ');
    const p = doc.createElement('p');
    p.className = 'word-entry';
    p.textContent = clean(title.textContent) + (kind ? ' (' + kind + ')' : '') + ': ' + parts.filter((part) => !part.kind).map((part) => part.text).join('; ');
    box.replaceWith(p);
  });
}

function extractChapterIn(doc) {
  const root = doc.querySelector('.mw-parser-output') || doc.body;
  const images = Array.from(root.querySelectorAll('img')).filter((img) => {
    if (img.closest('.mwe-math-element')) return false;
    const width = Number(img.getAttribute('width') || 0);
    return !width || width >= 40;
  }).length;
  const mathNodes = Array.from(root.querySelectorAll('.mwe-math-element'));
  const codeBlocks = root.querySelectorAll('pre, .mw-highlight').length;
  for (const node of mathNodes) node.replaceWith(doc.createTextNode(mathText(node)));
  raiseScripts(root, doc);
  root.querySelectorAll(DROP_SELECTORS).forEach((node) => node.remove());
  plainWordEntries(root, doc);
  plainBreaks(root, doc);
  wrapLooseText(root, doc);
  root.querySelectorAll('p').forEach((p) => { if (!p.closest('li, td, th') && isLinkBar(p)) p.remove(); });
  root.querySelectorAll('table').forEach((table) => { if (isLinkBar(table)) table.remove(); });
  plainTables(root, doc, { collect: collectBlocks, skip: isLayoutTable });
  const blocks = collectBlocks(root, []).filter((block) => block.kind === 'pre' || !isNavLine(block.text));
  const preWords = blocks.filter((block) => block.kind === 'pre').reduce((sum, block) => sum + words(block.text), 0);
  return {
    blocks,
    stats: {
      words: blocks.reduce((sum, block) => sum + words(block.text), 0),
      images, formulas: mathNodes.length, codeBlocks, preWords,
      tables: blocks.filter((block) => block.kind === 'table').length,
    }
  };
}

function splitLong(text) {
  const sentences = text.match(/[^.!?]+[.!?]+["')\]]*\s*|[^.!?]+$/g) || [text];
  const chunks = [];
  let current = '';
  for (const sentence of sentences) {
    if (current && words(current) + words(sentence) > MAX_WORDS) {
      chunks.push(current.trim());
      current = '';
    }
    current += sentence;
  }
  if (current.trim()) chunks.push(current.trim());
  return chunks;
}

function chapterPages(chapterLine, blocks) {
  const pages = [];
  let current = [chapterLine];
  let count = 0;
  const flush = () => {
    let trailing = [];
    while (current.length > 1 && current[current.length - 1].kind === 'heading') trailing.unshift(current.pop());
    // Keep any page with text, even one long paragraph on its own.
    if (current.some((block) => block.kind !== 'heading')) pages.push(current);
    current = trailing;
    count = trailing.reduce((sum, block) => sum + words(block.text), 0);
  };
  current[0] = { kind: 'heading', text: chapterLine };
  for (const block of blocks) {
    const pieces = block.kind === 'text' && words(block.text) > MAX_WORDS ? splitLong(block.text) : [block.text];
    for (const text of pieces) {
      const w = words(text);
      if (count >= TARGET_WORDS && (block.kind === 'heading' || count + w > MAX_WORDS)) flush();
      current.push({ kind: block.kind, text });
      count += w;
    }
  }
  if (current.some((block) => block.kind !== 'heading')) pages.push(current);
  else if (pages.length && current.length) pages[pages.length - 1].push(...current);
  return pages.map((page) => page.map((block) => block.text).join('\n\n'));
}

function chapterLine(index, label) {
  const text = clean(label).replace(/\s+/g, ' ');
  return /^chapter\b/i.test(text) ? text : 'Chapter ' + (index + 1) + ': ' + text;
}

function chapterLabel(link, parsedTitle, bookTitle) {
  const label = clean(link.label);
  if (label && label.length <= 80 && !/^(next|previous|back|up|here|this)$/i.test(label)) return label;
  const sub = parsedTitle.startsWith(bookTitle + '/') ? parsedTitle.slice(bookTitle.length + 1) : link.sub;
  return sub.split('/').pop();
}

function countSyllables(word) {
  let w = word.toLowerCase().replace(/[^a-z]/g, '');
  if (!w) return 0;
  if (w.length <= 3) return 1;
  w = w.replace(/(?:[^laeiouy]e|ed|es)$/, '').replace(/^y/, '');
  const groups = w.match(/[aeiouy]{1,2}/g);
  return Math.max(1, groups ? groups.length : 1);
}

// Same Flesch-Kincaid sample and bands as assign_levels.js.
function readingLevel(pages) {
  const body = pages.slice(1);
  const mid = Math.floor(body.length / 2);
  const sample = body.slice(0, 4).concat(body.slice(Math.max(4, mid), mid + 4)).join(' ')
    .split(/\s+/).slice(0, 6000).join(' ');
  const sentences = (sample.match(/[.!?]+(?:\s|$)/g) || []).length || 1;
  const tokens = sample.split(/\s+/).filter((token) => /[a-zA-Z]/.test(token));
  if (tokens.length < 100) return { level: '6', grade: null };
  const syllables = tokens.reduce((sum, token) => sum + countSyllables(token), 0);
  const grade = Math.round((0.39 * (tokens.length / sentences) + 11.8 * (syllables / tokens.length) - 15.59) * 10) / 10;
  return { level: grade <= 4.6 ? '4' : grade <= 8.6 ? '5' : '6', grade };
}

function wikibooksCards() {
  const catalog = JSON.parse(fs.readFileSync(CATALOG_PATH, 'utf8'));
  return (catalog.items || []).filter((item) => /^wikibooks-featured-\d+-/.test(item.slug)).map((item) => {
    const file = item.file || ('books/' + item.slug + '.json');
    const card = JSON.parse(fs.readFileSync(path.join(ROOT, file), 'utf8'));
    return { item, file, card, pageid: Number(/^wikibooks-featured-(\d+)-/.exec(item.slug)[1]) };
  });
}

function gatherBook(entry, JSDOM, cacheDir) {
  newestPageAt = 0;
  const bookTitle = entry.card.title;
  const main = parsePage(bookTitle, cacheDir);
  if (main.pageid !== entry.pageid) throw new Error('Page id changed for ' + bookTitle + ': ' + main.pageid);
  const links = chapterList(main.title, main.html, JSDOM, cacheDir);
  const chapters = [];
  const missing = [];
  const seen = new Set();
  const queue = links.map((link) => Object.assign({ depth: 0 }, link));
  const queued = new Set(queue.map((link) => link.title));
  for (let index = 0; index < queue.length; index++) {
    const link = queue[index];
    let page;
    try {
      page = parsePage(link.title, cacheDir);
    } catch (err) {
      missing.push({ title: link.title, error: err.message });
      continue;
    }
    if (seen.has(page.title)) continue;
    seen.add(page.title);
    const extracted = extractChapter(page.html, JSDOM);
    // A short chapter page that links to its own subpages is a hub (for
    // example ".../Cardiovascular System" -> Blood, The Heart, Circulation):
    // read those sections right after it, one level deep.
    if (link.depth === 0 && extracted.stats.words < 300) {
      const sections = bookLinks(main.title, page.html, JSDOM)
        .filter((sub) => sub.title.startsWith(page.title + '/') && !queued.has(sub.title))
        .map((sub) => Object.assign({ depth: 1 }, sub));
      sections.forEach((sub) => queued.add(sub.title));
      queue.splice(index + 1, 0, ...sections);
      if (sections.length && extracted.stats.words < 25) continue;
    }
    if (extracted.stats.words < 25) {
      missing.push({ title: page.title, error: 'under 25 words of text' });
      continue;
    }
    chapters.push({ link, page: { title: page.title, revid: page.revid }, extracted });
  }
  // A short block repeated word for word on at least half the chapters is a
  // banner or navigation bar (for example "Wikijunior" plus a language list).
  const boilerplate = [];
  if (chapters.length >= 4) {
    const counts = new Map();
    for (const chapter of chapters) {
      for (const text of new Set(chapter.extracted.blocks.filter((b) => b.kind !== 'heading').map((b) => b.text))) {
        counts.set(text, (counts.get(text) || 0) + 1);
      }
    }
    const limit = Math.max(3, Math.ceil(chapters.length / 2));
    // Keep recurring lines that carry meaning: a sentence introducing a list
    // ("After completing this section, you should know:") or an exercise label.
    const meaningful = (text) => (words(text) >= 4 && /:$/.test(text)) ||
      /^(test yourself|activity|exercise|review questions?|summary|worksheet|answers?)\b/i.test(text);
    const repeated = new Set(Array.from(counts)
      .filter(([text, n]) => n >= limit && words(text) <= 80 && !meaningful(text))
      .map(([text]) => text));
    for (const chapter of chapters) {
      chapter.extracted.blocks = chapter.extracted.blocks.filter((b) => b.kind === 'heading' || !repeated.has(b.text));
      chapter.extracted.stats.words = chapter.extracted.blocks.reduce((sum, b) => sum + words(b.text), 0);
    }
    boilerplate.push(...repeated);
  }
  const totals = chapters.reduce((sum, chapter) => {
    for (const key of Object.keys(chapter.extracted.stats)) sum[key] = (sum[key] || 0) + chapter.extracted.stats[key];
    return sum;
  }, {});
  const per1k = (n) => totals.words ? Math.round((n / totals.words) * 10000) / 10 : 0;
  return {
    main, chapters, missing, copiedAt: newestPageAt || Date.now(),
    survey: {
      pageid: entry.pageid, title: bookTitle, chapters: chapters.length, linked: links.length,
      missing: missing.length, words: totals.words || 0,
      imagesPer1k: per1k(totals.images || 0), formulasPer1k: per1k(totals.formulas || 0),
      codeShare: totals.words ? Math.round(((totals.preWords || 0) / totals.words) * 1000) / 10 : 0,
      images: totals.images || 0, formulas: totals.formulas || 0, codeBlocks: totals.codeBlocks || 0,
      tables: totals.tables || 0, boilerplate: boilerplate.map((text) => text.slice(0, 80)),
    }
  };
}

function sourceNote(title, gathered, include, auditedAt) {
  const s = gathered.survey;
  return [
    'Source note: this is a text-only copy of "' + title + '", a featured book on Wikibooks written by Wikibooks contributors.',
    'It was copied on ' + auditedAt + ' from ' + gathered.chapters.length + ' chapter pages, each pinned to its revision, and is shared under the Creative Commons Attribution-ShareAlike 4.0 license (CC BY-SA 4.0).',
    s.images ? 'Images, diagrams, and other media were left out because each file has its own license. Use Open original to see them.' : '',
    s.formulas ? 'Formulas appear in plain-text math notation.' : '',
    'Open original also lists every contributor. If you adapt this text, credit Wikibooks contributors and share your version under CC BY-SA 4.0.',
    include.note || '',
  ].filter(Boolean).join(' ');
}

function makeBook(entry, gathered, include, rights) {
  const mirroredAt = new Date().toISOString();
  const copied = new Date(gathered.copiedAt || Date.now());
  const auditedAt = [copied.getFullYear(), copied.getMonth() + 1, copied.getDate()].map((n) => String(n).padStart(2, '0')).join('-');
  const title = entry.card.title.replace(/^Wikijunior:\s*/, 'Wikijunior: ');
  const pages = [sourceNote(title, gathered, include, auditedAt)];
  const sourceUrls = [null];
  gathered.chapters.forEach((chapter, index) => {
    const line = chapterLine(index, chapterLabel(chapter.link, chapter.page.title, gathered.main.title));
    for (const text of chapterPages(line, chapter.extracted.blocks)) {
      pages.push(text);
      sourceUrls.push(pinnedUrl(chapter.page.title, chapter.page.revid));
    }
  });
  const mainUrl = pinnedUrl(gathered.main.title, gathered.main.revid);
  const readerPages = pages.map((text, index) => ({
    n: index + 1,
    img: null,
    text,
    sourceUrl: sourceUrls[index] || mainUrl,
  }));
  const level = readingLevel(pages);
  const s = gathered.survey;
  return {
    schema: 'allo-reading-book@1',
    slug: entry.card.slug,
    title,
    description: include.description + ' Text-only copy of the featured Wikibooks book' +
      (s.images ? '; images are at the original.' : '.'),
    language: 'English',
    langCode: 'en',
    isRtl: false,
    level: level.level,
    orientation: 'portrait',
    sourceId: 'wikibooks',
    contentType: 'open-textbook-full-text',
    subjects: include.subjects,
    authors: ['Wikibooks contributors'],
    illustrators: [],
    originalAuthors: [],
    publisher: 'Wikibooks (Wikimedia Foundation)',
    license: 'CC BY-SA 4.0',
    licenseUrl: LICENSE_URL,
    source: {
      id: 'wikibooks',
      name: 'Wikibooks',
      url: mainUrl,
      attributionUrl: 'https://en.wikibooks.org/w/index.php?title=' +
        encodeURIComponent(gathered.main.title.replace(/ /g, '_')) + '&action=history',
      host: 'Wikibooks',
    },
    usagePolicy: {
      access: 'mirrored',
      mirror: true,
      adapt: true,
      ai: true,
      commercial: true,
      attributionRequired: true,
      shareAlike: true,
      auditedAt,
      auditSource: COPYRIGHTS_URL,
      reason: 'Wikibooks text is CC BY-SA 4.0 (also GFDL). This text-only copy keeps the credit and license; media are left out because each file has its own license. Adapted versions must credit Wikibooks contributors and be shared under CC BY-SA 4.0.',
      pinnedRevision: String(gathered.main.revid),
    },
    mirror: {
      mirroredAt,
      importer: 'reading_library/import_wikibooks_full_texts.js',
      siteLicense: rights.url,
      chapterRevisions: gathered.chapters.map((chapter) => ({ title: chapter.page.title, revid: chapter.page.revid })),
      skippedLinks: gathered.missing.map((miss) => miss.title),
      omitted: { images: s.images, formulasAsText: s.formulas },
      contentDigest: 'sha256:' + sha256(pages.join('\n\n')),
    },
    externalRecordId: String(entry.pageid),
    pinnedRevision: String(gathered.main.revid),
    readingGrade: level.grade,
    cover: null,
    audio: null,
    pages: readerPages,
    stats: {
      pages: readerPages.length,
      words: readerPages.reduce((sum, page) => sum + words(page.text), 0),
    },
  };
}

// Same fields as mirror_books.js indexEntryFromBook.
function indexEntryFromBook(book, file) {
  return {
    slug: book.slug,
    title: book.title,
    description: book.description,
    language: book.language,
    langCode: book.langCode,
    isRtl: book.isRtl,
    level: book.level,
    sourceId: book.sourceId || (book.source && book.source.id) || 'storyweaver',
    contentType: book.contentType || 'story',
    ...((book.workKey || (book.source && book.source.workKey)) ? { workKey: book.workKey || book.source.workKey } : {}),
    ...(book.indexTier ? { indexTier: book.indexTier } : {}),
    subjects: book.subjects || [],
    license: book.license,
    licenseUrl: book.licenseUrl,
    source: book.source || null,
    cover: typeof book.cover === 'string' ? book.cover : (book.cover && book.cover.card) || null,
    authors: book.authors,
    illustrators: book.illustrators,
    publisher: book.publisher,
    hasAudio: !!book.audio,
    pageCount: book.stats.pages,
    wordCount: book.stats.words,
    file,
  };
}

function main() {
  const survey = process.argv.includes('--survey');
  const fetch = process.argv.includes('--fetch');
  const dryRun = process.argv.includes('--dry-run');
  const cacheDir = valueAfter('--cache-dir');
  if (!survey && !fetch) throw new Error('Use --survey or --fetch (see the header comment).');
  if (!cacheDir) throw new Error('--cache-dir <dir> is required so reruns do not fetch again.');
  const only = valueAfter('--only') ? new Set(valueAfter('--only').split(',').map(Number)) : null;
  verifySiteLicense(cacheDir); // fail before any book if the site license changed
  const entries = wikibooksCards().filter((entry) => {
    if (only && !only.has(entry.pageid)) return false;
    if (KEEP_AS_CARD[entry.pageid]) return false;
    return survey || INCLUDE[entry.pageid];
  });
  // jsdom's selector engine keeps every queried document alive even after
  // window.close() (about 35 MB per large page), so each book runs in its own
  // short-lived process and its memory is released when that process exits.
  const report = [];
  const written = [];
  const staging = fs.mkdtempSync(path.join(require('os').tmpdir(), 'wikibooks-import-'));
  try {
    for (const entry of entries) {
      process.stdout.write(entry.card.title + ' ... ');
      const out = path.join(staging, entry.pageid + '.json');
      const child = spawnSync(process.execPath, [
        '--max-old-space-size=4096', __filename, '--worker', String(entry.pageid),
        '--cache-dir', cacheDir, '--out', out
      ].concat(fetch ? ['--fetch'] : []), { stdio: ['ignore', 'inherit', 'inherit'], env: process.env });
      const result = child.status === 0 && fs.existsSync(out) ? JSON.parse(fs.readFileSync(out, 'utf8')) : null;
      if (!result || result.error) {
        const message = result ? result.error : 'worker exited with status ' + child.status;
        // A survey records the failure and moves on; a fetch must not write a partial set.
        if (fetch) throw new Error(entry.card.title + ': ' + message);
        report.push({ pageid: entry.pageid, title: entry.card.title, error: message });
        process.stdout.write('FAILED: ' + message + '\n');
        continue;
      }
      report.push(Object.assign({}, result.survey, { skipped: result.missing }));
      process.stdout.write(result.survey.chapters + ' chapters, ' + result.survey.words + ' words, ' +
        result.survey.images + ' images, ' + result.survey.formulas + ' formulas, code ' +
        result.survey.codeShare + '% (' + result.networkCalls + ' requests)\n');
      if (fetch) written.push({ book: result.book, file: entry.file });
    }
  } finally {
    fs.rmSync(staging, { recursive: true, force: true });
  }
  // Every book succeeded: only now write the book files.
  if (fetch && !dryRun) {
    for (const w of written) fs.writeFileSync(path.join(ROOT, w.file), JSON.stringify(w.book, null, 1) + '\n');
  }
  const reportFile = valueAfter('--report');
  if (reportFile) fs.writeFileSync(reportFile, JSON.stringify(report, null, 2) + '\n');
  if (fetch && !dryRun && written.length) {
    const cardIndex = JSON.parse(fs.readFileSync(CARD_INDEX_PATH, 'utf8'));
    const bySlug = new Map(written.map((w) => [w.book.slug, indexEntryFromBook(w.book, w.file)]));
    let replaced = 0;
    cardIndex.books = cardIndex.books.map((entry) => {
      if (!bySlug.has(entry.slug)) return entry;
      replaced++;
      return bySlug.get(entry.slug);
    });
    if (replaced !== written.length) throw new Error('Only ' + replaced + ' of ' + written.length + ' index entries were found.');
    fs.writeFileSync(CARD_INDEX_PATH, JSON.stringify(cardIndex)); // compact, like the shipped file
  }
  console.log(fetch ? (dryRun ? 'Would write ' : 'Wrote ') + written.length + ' books.' : 'Surveyed ' + report.length + ' books.');
}

// One book per process (see main). Writes { survey, missing, book?, networkCalls }
// or { error } to --out.
function worker() {
  const pageid = Number(valueAfter('--worker'));
  const cacheDir = valueAfter('--cache-dir');
  const out = valueAfter('--out');
  const fetch = process.argv.includes('--fetch');
  try {
    const entry = wikibooksCards().find((candidate) => candidate.pageid === pageid);
    if (!entry) throw new Error('No Wikibooks card for page id ' + pageid);
    const rights = verifySiteLicense(cacheDir);
    const gathered = gatherBook(entry, loadJsdom(), cacheDir);
    const result = { survey: gathered.survey, missing: gathered.missing, networkCalls };
    if (fetch) result.book = makeBook(entry, gathered, INCLUDE[pageid], rights);
    fs.writeFileSync(out, JSON.stringify(result));
  } catch (err) {
    fs.writeFileSync(out, JSON.stringify({ error: err.message }));
  }
}

if (require.main === module) {
  if (process.argv.includes('--worker')) worker();
  else main();
}

module.exports = { INCLUDE, KEEP_AS_CARD, indexEntryFromBook, parsePage, bookLinks, chapterPages, collectBlocks, extractChapter, gatherBook, linkTitle, loadJsdom, makeBook, readingLevel, verifySiteLicense, wikibooksCards, SKIP_SUBPAGE };
