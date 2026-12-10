#!/usr/bin/env node
/**
 * Promote Wikisource source cards for public-domain historical documents to
 * full, revision-pinned in-app texts. Each promoted text keeps its card's slug
 * and file, so reading sets and links keep working.
 *
 * Every page is checked before anything is copied: its license box and its
 * license templates must say public domain, and nothing on the page may name
 * a Creative Commons or other license. Anything else fails closed and the
 * card stays a card. Wikisource editor material (header box, license box,
 * page-scan numbers, editor footnotes) is left out; Open original shows it.
 *
 * Usage:
 *   node reading_library/import_wikisource_full_texts.js --survey --cache-dir <dir>
 *   node reading_library/import_wikisource_full_texts.js --fetch --cache-dir <dir> [--only slug,slug] [--dry-run]
 *
 * --fetch writes the book files, then refreshes their entries in index.json
 * (Wikisource entries live in the core index). Requests are serial and paced
 * under the anonymous Wikimedia limit; --cache-dir keeps raw API answers so a
 * rerun does not fetch again.
 */
'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { execFileSync } = require('child_process');
const wikibooks = require('./import_wikibooks_full_texts.js');
const { wrapLooseText } = require('./plain_blocks.js');

const ROOT = __dirname;
const INDEX_PATH = path.join(ROOT, 'index.json');
const API = 'https://en.wikisource.org/w/api.php';
const SITE = 'https://en.wikisource.org';
const COPYRIGHT_POLICY_URL = 'https://en.wikisource.org/wiki/Wikisource:Copyright_policy';
// Unidentified clients get 10 requests a minute (Wikimedia rate limits).
const USER_AGENT = 'Public-domain historical text reader import (serial requests, low volume)';
const PAUSE_MS = 6500;

// slug -> the Wikisource page holding the full text (chosen from the 2026-12-08
// survey: the card URLs for the Emancipation Proclamation, Monroe Doctrine,
// and Magna Carta are lists of versions, and Four Freedoms has no page of its
// own), plus the catalog text written for it.
//   edition: what this copy is, for the source note.
//   note: a teacher note about the text's history, if one is needed.
//   find: passages to point to by page number in the source note.
//   drop: page furniture left after extraction (exact block text).
const DOCUMENTS = {
  'wikisource-federalist-10-excerpt': {
    pages: ['The Federalist (Dawson)/10'],
    edition: 'It follows the 1863 Dawson edition of The Federalist, which reprints the essays as first published in New York newspapers under the pen name Publius.',
    description: 'The full text of Federalist No. 10 (1787), James Madison\'s essay on factions and why a large republic can control them.',
    drop: [/^The F(?:œ|oe)deralist:$/],
  },
  'wikisource-gettysburg-address-excerpt': {
    pages: ['Gettysburg Address (Bliss copy)'],
    edition: 'Lincoln wrote out five copies of the address that survive, and their wording differs slightly. This is the Bliss copy, the last one he wrote and the one usually reprinted.',
    description: 'The full text of Abraham Lincoln\'s Gettysburg Address (November 19, 1863), in the Bliss copy, the version usually reprinted.',
  },
  'wikisource-declaration-of-sentiments-excerpt': {
    pages: ['Declaration of Sentiments'],
    title: 'Declaration of Sentiments',
    edition: 'It is the declaration itself, with its list of grievances. The resolutions the convention also passed and the list of signers are not on this Wikisource page.',
    description: 'The full text of the Declaration of Sentiments, adopted at the 1848 women\'s rights convention in Seneca Falls, New York, with its list of grievances.',
  },
  'wikisource-what-to-the-slave-fourth-july-excerpt': {
    pages: ['What to the Slave Is the Fourth of July?'],
    title: 'What to the Slave Is the Fourth of July?',
    description: 'The full text of Frederick Douglass\'s speech of July 5, 1852, in Rochester, New York, on what Independence Day means to an enslaved person.',
  },
  'wikisource-aint-i-a-woman-source-card': {
    pages: ["Ain't I a Woman?"],
    edition: 'It is the version Frances Dana Gage published in 1863, with her written dialect removed.',
    note: 'Teacher note: Sojourner Truth gave this speech in 1851 in Akron, Ohio. Gage wrote her version 12 years later, and it differs from the report Marius Robinson published in 1851, which is closer to what Truth said and does not include the line "Ain\'t I a woman?" Comparing the two is a good source-analysis activity.',
    description: 'The full text of the speech Sojourner Truth gave at the 1851 women\'s rights convention in Akron, Ohio, as Frances Dana Gage reported it in 1863.',
  },
  'wikisource-emancipation-proclamation-source-card': {
    pages: ['Proclamation 95 (1863)'],
    edition: 'It is the final proclamation of January 1, 1863 (Proclamation 95), from the original manuscript.',
    description: 'The full text of the Emancipation Proclamation, which Abraham Lincoln issued on January 1, 1863, declaring enslaved people in the Confederate states free.',
  },
  'wikisource-four-freedoms-speech-source-card': {
    pages: ["Franklin Delano Roosevelt's Eighth State of the Union Address"],
    edition: 'It is Franklin D. Roosevelt\'s full Annual Message to Congress of January 6, 1941, now known as the Four Freedoms speech.',
    heading: 'Annual Message to Congress, January 6, 1941',
    find: [{ label: 'The four freedoms passage', match: /four essential human freedoms/ }],
    description: 'The full text of Franklin D. Roosevelt\'s January 6, 1941 message to Congress, which named four freedoms everyone in the world should have.',
  },
  'wikisource-monroe-doctrine-source-card': {
    pages: ["James Monroe's Seventh State of the Union Address"],
    heading: 'Annual Message to Congress, December 2, 1823',
    edition: 'It is James Monroe\'s full Annual Message to Congress of December 2, 1823. The Monroe Doctrine is not a separate document: it is two passages in this message.',
    find: [
      { label: 'The first Monroe Doctrine passage (no new European colonies in the Americas)', match: /not to be considered as subjects for future colonization/ },
      { label: 'The second (Europe must not interfere in the Americas)', match: /dangerous to our peace and safety/ },
    ],
    description: 'The full text of James Monroe\'s December 2, 1823 message to Congress, which contains the passages known as the Monroe Doctrine.',
  },
  'wikisource-washington-farewell-address-source-card': {
    pages: ["George Washington's Farewell Address"],
    edition: 'It is the address as published in newspapers in September 1796.',
    description: 'The full text of George Washington\'s 1796 Farewell Address, his advice to the nation on unity, political parties, and foreign alliances.',
  },
  'wikisource-lincoln-second-inaugural-source-card': {
    pages: ["Abraham Lincoln's Second Inaugural Address"],
    edition: 'It is the address Abraham Lincoln gave on March 4, 1865, near the end of the Civil War.',
    description: 'The full text of Abraham Lincoln\'s Second Inaugural Address (March 4, 1865), which ends "With malice toward none, with charity for all."',
  },
  'wikisource-rights-of-man-source-card': {
    pages: ['Rights of Man'],
    edition: 'It has both parts: Part One (1791), Paine\'s answer to Edmund Burke\'s attack on the French Revolution, and Part Two (1792). The numbered notes at the end are Paine\'s own. Use the chapter menu to move between sections.',
    sections: true,
    drop: [/^-$/],
    description: 'The full text of Thomas Paine\'s Rights of Man (1791 and 1792), a defense of the French Revolution and of government by the people.',
  },
  'wikisource-magna-carta-source-card': {
    pages: ['Select Historical Documents of the Middle Ages/Book I/Magna Carta'],
    edition: 'Magna Carta was written in Latin in 1215. This is the English translation by Ernest F. Henderson, published in 1892 in Select Historical Documents of the Middle Ages. Other translations use different wording.',
    authors: ['Ernest F. Henderson (translator)'],
    originalAuthors: ['Issued by King John of England, 1215'],
    drop: [/^VII\.$/, /^MAGNA CARTA\.$/, /^\(Stubbs' " ?Charters," pp\. 296 ff\.\)$/],
    description: 'The full text of Magna Carta (1215) in English translation: the 63 clauses King John agreed to that limited the power of the king.',
  },
  'wikisource-mayflower-compact-source-card': {
    pages: ['Mayflower Compact'],
    edition: 'It keeps the original spelling, followed by the names of the men who signed.',
    description: 'The full text of the Mayflower Compact (1620), the agreement the Mayflower passengers signed to govern themselves, with its list of signers.',
    replace: [[/\s*\[sig\]$/, '']],
    joinNames: 'Signed by: ',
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
function apiGet(params, cacheDir) {
  const query = new URLSearchParams(Object.assign({
    format: 'json', formatversion: '2', maxlag: '5'
  }, params)).toString();
  // The wiki is part of the key so a shared cache dir never mixes sites.
  const cacheFile = path.join(cacheDir, 'wikisource-' + sha256(API + '?' + query).slice(0, 40) + '.json');
  if (fs.existsSync(cacheFile)) return JSON.parse(fs.readFileSync(cacheFile, 'utf8'));
  const tmpBody = path.join(require('os').tmpdir(), 'wikisource_import_body_' + process.pid);
  const tmpHead = tmpBody + '.headers';
  let backoff = 60000;
  for (let attempt = 0; attempt < 10; attempt++) {
    const wait = lastFetchAt + PAUSE_MS - Date.now();
    if (wait > 0) sleepSync(wait);
    lastFetchAt = Date.now();
    const status = execFileSync('curl', [
      '-sSL', '--compressed', '--max-time', '90', '-o', tmpBody, '-D', tmpHead, '-w', '%{http_code}',
      '-A', USER_AGENT, '-H', 'Accept: application/json', API + '?' + query
    ], { encoding: 'utf8' }).trim();
    if (status === '429' || status === '503') {
      const header = /^retry-after:\s*(\d+)/im.exec(fs.readFileSync(tmpHead, 'utf8'));
      const ms = header ? (Number(header[1]) + 2) * 1000 : backoff;
      backoff = Math.min(backoff * 2, 15 * 60000);
      process.stdout.write('[HTTP ' + status + ': waiting ' + Math.round(ms / 1000) + ' s] ');
      sleepSync(ms);
      continue;
    }
    if (status !== '200') throw new Error('Wikisource API HTTP ' + status + ' for ' + query);
    const raw = fs.readFileSync(tmpBody, 'utf8');
    const data = JSON.parse(raw);
    if (data.error && data.error.code === 'maxlag') { sleepSync(10000); continue; }
    if (data.error) throw new Error('Wikisource API ' + data.error.code + ': ' + data.error.info);
    fs.mkdirSync(cacheDir, { recursive: true });
    fs.writeFileSync(cacheFile, raw);
    return data;
  }
  throw new Error('Wikisource API kept refusing (rate limit or lag) for ' + query);
}

function parsePage(title, cacheDir) {
  const data = apiGet({
    action: 'parse', page: title, prop: 'text|revid|displaytitle|templates|categories', redirects: '1',
    disableeditsection: '1', disabletoc: '1', disablelimitreport: '1'
  }, cacheDir);
  const parsed = data.parse;
  if (!parsed || typeof parsed.text !== 'string' || !parsed.revid) {
    throw new Error('Wikisource parse returned no text for ' + title);
  }
  return {
    title: parsed.title,
    pageid: parsed.pageid,
    revid: parsed.revid,
    html: parsed.text,
    templates: (parsed.templates || []).map((t) => t.title),
    categories: (parsed.categories || []).map((c) => c.category),
  };
}

function pinnedUrl(title, revid) {
  return SITE + '/w/index.php?title=' + encodeURIComponent(title.replace(/ /g, '_')) + '&oldid=' + revid;
}

const LICENSE_BOX = '.licenseContainer, .wst-license, .licenseBanner';
const PD_TEMPLATE = /^Template:(PD-|Pd-)/;
const OTHER_LICENSE = /creative ?commons|\bCC[- ]BY\b|GNU Free Documentation|\bGFDL\b|all rights reserved|fair use/i;

// Fail closed: a public-domain license box AND a PD-* template, and no other
// license named anywhere on the page.
function licenseCheck(page, doc) {
  const boxes = Array.from(doc.querySelectorAll(LICENSE_BOX));
  const boxText = clean(boxes.map((box) => box.textContent).join(' '));
  const pdTemplates = page.templates.filter((t) => PD_TEMPLATE.test(t));
  const problems = [];
  if (!boxes.length) problems.push('no license box');
  else if (!/public domain/i.test(boxText)) problems.push('license box does not say public domain');
  if (!pdTemplates.length) problems.push('no PD-* license template');
  if (OTHER_LICENSE.test(boxText)) problems.push('license box names another license');
  if (page.templates.some((t) => /^Template:(CC-|Cc-|GFDL|Copyvio|Fair use)/i.test(t))) problems.push('non-PD license template');
  return { ok: problems.length === 0, problems, boxText: boxText.slice(0, 400), pdTemplates };
}

// Wikisource chrome: header box, license box, scan page numbers, editor
// notes, and anything Wikisource itself marks as not for export.
const DROP_SELECTORS = [
  'style', 'script', 'link', 'meta', 'audio', 'video', '.mw-editsection', 'sup.reference',
  '.mw-references-wrap', 'ol.references', '.navbox', '.noprint', '.printfooter', '.toc', '#toc',
  '.thumb', 'figure', '.gallery', '.mw-empty-elt', '.catlinks', '.metadata', '.ambox',
  '#headertemplate', '.ws-header', '.wst-header', '.header_notes', '.ws-noexport',
  '.licenseContainer', '.wst-license', '.licenseBanner', '.pagenum', '.ws-pagenum', '.pagenumber',
  '.mw-cite-backlink', '.sisterproject', '.wst-sister', '.mw-kartographer-maplink',
].join(',');

function extractPage(page, JSDOM) {
  const dom = new JSDOM(page.html);
  try {
    const doc = dom.window.document;
    const root = doc.querySelector('.mw-parser-output') || doc.body;
    const license = licenseCheck(page, doc);
    const footnotes = root.querySelectorAll('sup.reference').length;
    const images = Array.from(root.querySelectorAll('img')).filter((img) => {
      const width = Number(img.getAttribute('width') || 0);
      return (!width || width >= 40) && !img.closest(LICENSE_BOX + ', #headertemplate, .ws-header, .wst-header');
    }).length;
    const subpageLinks = Array.from(root.querySelectorAll('a[href]'))
      .map((a) => wikibooks.linkTitle(a.getAttribute('href')))
      .filter((title) => title && title.startsWith(page.title + '/'));
    const versionsPage = page.templates.some((t) => /^Template:(Versions|Translations|Disambiguation|Edition list)/i.test(t));
    root.querySelectorAll(DROP_SELECTORS).forEach((node) => node.remove());
    // A line break inside a paragraph separates words (verse, signatures).
    root.querySelectorAll('br').forEach((br) => br.replaceWith(doc.createTextNode(' ')));
    wrapLooseText(root, doc);
    // Plain data tables (Paine's tax tables, lists of signers) read as one
    // "a | b | c" line per row instead of one paragraph per cell.
    root.querySelectorAll('table').forEach((table) => {
      const cells = Array.from(table.querySelectorAll('td, th'));
      const nested = cells.some((cell) => cell.querySelector('p, div, ul, ol, dl, table, blockquote, h1, h2, h3, h4, h5, h6'));
      if (!nested && table.querySelectorAll('tr').length >= 2) table.classList.add('wikitable');
    });
    const blocks = wikibooks.collectBlocks(root, []).map((block) => (
      block.kind === 'pre' ? block : Object.assign({}, block, { text: clean(block.text.replace(/\s*↑\s*/g, ' ')) })
    )).filter((block) => block.text && (block.kind === 'table' || /[A-Za-z]/.test(block.text)));
    return {
      blocks,
      license,
      stats: { words: blocks.reduce((sum, b) => sum + words(b.text), 0), footnotes, images, versionsPage,
        subpages: Array.from(new Set(subpageLinks)) },
    };
  } finally {
    dom.window.close();
  }
}

function cardBook(slug) {
  const file = path.join(ROOT, 'books', slug + '.json');
  return { file: 'books/' + slug + '.json', book: JSON.parse(fs.readFileSync(file, 'utf8')) };
}

// A subpage of a larger work (one Federalist essay, one appendix document)
// often has no license box of its own: Wikisource puts it on the work's root
// page. Then the root page must pass the same check.
function checkedPage(title, cacheDir, JSDOM) {
  const page = parsePage(title, cacheDir);
  const extracted = extractPage(page, JSDOM);
  let license = Object.assign({ checkedPage: page.title, checkedRevid: page.revid }, extracted.license);
  const slash = page.title.indexOf('/');
  if (!license.ok && slash > 0 && license.problems.every((p) => /^no /.test(p))) {
    const root = parsePage(page.title.slice(0, slash), cacheDir);
    license = Object.assign({ checkedPage: root.title, checkedRevid: root.revid }, extractPage(root, JSDOM).license);
  }
  return { page, extracted, license };
}

function survey(cacheDir, slugs) {
  const JSDOM = wikibooks.loadJsdom();
  for (const slug of slugs) {
    for (const title of DOCUMENTS[slug].pages) {
      try {
        const { page, extracted: ex, license } = checkedPage(title, cacheDir, JSDOM);
        ex.license = license;
        console.log(JSON.stringify({
          slug, title: page.title, revid: page.revid, words: ex.stats.words, footnotes: ex.stats.footnotes,
          images: ex.stats.images, versionsPage: ex.stats.versionsPage, subpages: ex.stats.subpages.slice(0, 40),
          subpageCount: ex.stats.subpages.length, license: ex.license,
          templates: page.templates.filter((t) => !/^Template:(Header|Plain sister|Sister|Small|Sc|Smallrefs|Right|Center|Gap)$/i.test(t)).slice(0, 30),
          first: ex.blocks.slice(0, 4).map((b) => b.text.slice(0, 160)),
          last: ex.blocks.slice(-3).map((b) => b.text.slice(0, 160)),
        }, null, 1));
      } catch (err) {
        console.log(JSON.stringify({ slug, title, error: err.message }));
      }
    }
  }
}

function sameText(a, b) {
  const norm = (value) => clean(value).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  return norm(a) === norm(b) || norm(a).endsWith(norm(b)) || norm(b).endsWith(norm(a));
}

// The document's blocks after the per-document drop and replace rules, with
// a leading heading that only repeats the title removed.
function documentBlocks(doc, extracted, titles) {
  let blocks = extracted.blocks.filter((block) => !(doc.drop || []).some((re) => re.test(block.text)));
  blocks = blocks.map((block) => {
    let text = block.text;
    for (const [re, to] of doc.replace || []) text = text.replace(re, to);
    return Object.assign({}, block, { text });
  });
  const first = blocks[0];
  if (first && (first.kind === 'heading' || words(first.text) <= 8) && titles.some((t) => sameText(first.text, t))) blocks = blocks.slice(1);
  return doc.joinNames ? joinNameRuns(blocks, doc.joinNames) : blocks;
}

// A run of five or more one-name paragraphs (a list of signers) becomes one
// comma-separated paragraph.
function joinNameRuns(blocks, prefix) {
  const isName = (block) => block.kind === 'text' && words(block.text) <= 4 && !/[.!?:;,]/.test(block.text);
  const out = [];
  for (let i = 0; i < blocks.length;) {
    let j = i;
    while (j < blocks.length && isName(blocks[j])) j++;
    if (j - i >= 5) {
      out.push({ kind: 'text', text: prefix + blocks.slice(i, j).map((b) => b.text).join(', ') + '.' });
      i = j;
    } else {
      out.push(blocks[i]);
      i++;
    }
  }
  return out;
}

// Rights of Man: a menu entry per preface and chapter, labeled with its part
// ("Part Two: Chapter I. Of society and civilisation"), so the reader's
// chapter menu (Part/Chapter/Preface lines at the top of a page) finds them.
function sectionGroups(blocks, title) {
  const groups = [];
  let part = '';
  let current = null;
  for (const block of blocks) {
    if (block.kind === 'heading') {
      const heading = clean(block.text);
      const partMatch = /^Part (One|Two)$/i.exec(heading);
      if (partMatch) part = 'Part ' + partMatch[1];
      let label;
      if (partMatch) label = part + ': Title page and dedication';
      else if (/^notes$/i.test(heading)) label = part + ': Notes (Paine\'s notes to both parts)';
      else if (sameText(heading, title)) label = part + ': ' + title + ' (main text)';
      else label = (part ? part + ': ' : '') + heading;
      current = { label, blocks: [] };
      groups.push(current);
      continue;
    }
    if (!current) { current = { label: title, blocks: [] }; groups.push(current); }
    current.blocks.push(block);
  }
  return groups.filter((group) => group.blocks.length);
}

function sourceNote(book, doc, page, license, pagesText, auditedAt) {
  const located = (doc.find || []).map((item) => {
    const index = pagesText.findIndex((text) => item.match.test(text));
    if (index < 0) throw new Error(book.title + ': could not find "' + item.label + '"');
    return item.label + ' is on page ' + (index + 1) + '.';
  });
  return [
    'Source note: this is the full text of "' + book.title + '" from Wikisource, copied on ' + auditedAt + ' from one page pinned to its revision.',
    doc.edition,
    licenseSentence(license.pdTemplates),
    'Wikisource headers, page-scan numbers, and editor notes were left out. Use Open original to see them.',
    located.join(' '),
    doc.note || '',
    'Historical texts can preserve dated language, assumptions, and viewpoints. Preview before assigning.',
  ].filter(Boolean).join(' ');
}

function licenseSentence(templates) {
  const names = templates.map((t) => t.replace(/^Template:/, '').toUpperCase());
  const reasons = [];
  if (names.includes('PD-USGOV')) reasons.push('it is a work of the United States federal government');
  if (names.includes('PD-OLD')) reasons.push('it is so old that its author died more than 100 years ago');
  if (names.includes('PD-US')) reasons.push((reasons.length ? 'this translation' : 'it') + ' was published before 1931');
  if (!reasons.length) throw new Error('No plain-language reason for license templates ' + names.join(', '));
  return 'Wikisource marks it as public domain: ' + reasons.join(', and ') + '.';
}

function makeBook(slug, card, doc, page, extracted, license) {
  const now = new Date();
  const mirroredAt = now.toISOString();
  // Local calendar date, not the UTC one.
  const today = [now.getFullYear(), now.getMonth() + 1, now.getDate()].map((n) => String(n).padStart(2, '0')).join('-');
  // A re-run over the same revision keeps the day it was copied.
  const auditedAt = card.mirror && card.mirror.revid === page.revid ? card.usagePolicy.auditedAt : today;
  // An excerpt card's title says "(Excerpt)"; the full text takes doc.title.
  const title = doc.title || card.title;
  const blocks = documentBlocks(doc, extracted, [card.title, title, page.title]);
  const groups = doc.sections ? sectionGroups(blocks, title) : [{ label: doc.heading || title, blocks }];
  const bodyPages = [];
  for (const group of groups) bodyPages.push(...wikibooks.chapterPages(group.label, group.blocks));
  const pageUrl = pinnedUrl(page.title, page.revid);
  const book = {
    schema: 'allo-reading-book@1',
    slug,
    title,
    description: doc.description,
    language: 'English',
    langCode: 'en',
    isRtl: false,
    level: '6',
    orientation: 'portrait',
    sourceId: 'wikisource',
    contentType: 'public-domain-full-text',
    subjects: card.subjects,
    authors: doc.authors || card.authors,
    illustrators: [],
    originalAuthors: doc.originalAuthors || [],
    publisher: 'Wikisource',
    license: 'Public Domain',
    licenseUrl: pinnedUrl(license.checkedPage, license.checkedRevid),
    source: { id: 'wikisource', name: 'Wikisource', url: pageUrl, host: 'Wikisource' },
    usagePolicy: {
      access: 'mirrored',
      mirror: true,
      adapt: true,
      ai: true,
      commercial: true,
      attributionRequired: true,
      shareAlike: false,
      auditedAt,
      auditSource: COPYRIGHT_POLICY_URL,
      reason: 'Wikisource marks this work as public domain (' + license.pdTemplates.map((t) => t.replace(/^Template:/, '')).join(', ') +
        ' on ' + license.checkedPage + '). No credit is legally required, but AlloFlow credits Wikisource and links to the pinned page it was copied from.',
      pinnedRevision: String(page.revid),
    },
    mirror: {
      mirroredAt,
      importer: 'reading_library/import_wikisource_full_texts.js',
      page: page.title,
      revid: page.revid,
      licenseCheckedOn: { title: license.checkedPage, revid: license.checkedRevid, templates: license.pdTemplates },
      omitted: { images: extracted.stats.images, editorFootnotes: extracted.stats.footnotes },
      contentDigest: 'sha256:' + sha256(bodyPages.join('\n\n')),
    },
    externalRecordId: String(page.pageid),
    pinnedRevision: String(page.revid),
    cover: card.cover || null,
    audio: null,
  };
  const pages = [sourceNote(book, doc, page, license, [''].concat(bodyPages), auditedAt)].concat(bodyPages);
  const level = wikibooks.readingLevel(pages);
  // Same cap as assign_levels.js for public-domain full texts: 5 or 6.
  book.level = level.grade !== null && level.grade <= 8.6 ? '5' : '6';
  book.readingGrade = level.grade;
  book.pages = pages.map((text, index) => ({ n: index + 1, img: null, text, sourceUrl: pageUrl }));
  book.stats = { pages: book.pages.length, words: book.pages.reduce((sum, p) => sum + words(p.text), 0) };
  return book;
}

function fetchBooks(cacheDir, slugs, dryRun) {
  const JSDOM = wikibooks.loadJsdom();
  const books = [];
  for (const slug of slugs) {
    const doc = DOCUMENTS[slug];
    const { file, book: card } = cardBook(slug);
    const { page, extracted, license } = checkedPage(doc.pages[0], cacheDir, JSDOM);
    if (!license.ok) throw new Error(slug + ': license check failed (' + license.problems.join('; ') + ') on ' + license.checkedPage);
    if (extracted.stats.versionsPage) throw new Error(slug + ': ' + page.title + ' is a list of versions, not a text');
    const book = makeBook(slug, card, doc, page, extracted, license);
    if (book.stats.words < 150) throw new Error(slug + ': only ' + book.stats.words + ' words');
    console.log('OK ' + slug + ': ' + book.stats.pages + ' pages, ' + book.stats.words + ' words, level ' + book.level +
      ' (grade ' + book.readingGrade + '), rev ' + page.revid);
    books.push({ file, book });
  }
  if (dryRun) return books;
  // All or nothing: book files are written only after every document passed.
  for (const { file, book } of books) fs.writeFileSync(path.join(ROOT, file), JSON.stringify(book, null, 2) + '\n');
  const raw = fs.readFileSync(INDEX_PATH, 'utf8');
  const index = JSON.parse(raw);
  if (raw !== JSON.stringify(index)) throw new Error('index.json is not compact JSON; refusing to rewrite its format.');
  let replaced = 0;
  for (const { file, book } of books) {
    const at = index.books.findIndex((entry) => entry.slug === book.slug);
    if (at < 0) throw new Error('index.json has no entry for ' + book.slug);
    index.books[at] = wikibooks.indexEntryFromBook(book, file);
    replaced++;
  }
  fs.writeFileSync(INDEX_PATH, JSON.stringify(index));
  console.log('Wrote ' + books.length + ' books; replaced ' + replaced + ' index.json entries.');
  return books;
}

function main() {
  const cacheDir = valueAfter('--cache-dir');
  if (!cacheDir) throw new Error('--cache-dir <dir> is required so reruns do not fetch again.');
  const only = valueAfter('--only');
  const slugs = only ? only.split(',') : Object.keys(DOCUMENTS);
  for (const slug of slugs) if (!DOCUMENTS[slug]) throw new Error('Unknown slug ' + slug);
  if (process.argv.includes('--survey')) return survey(cacheDir, slugs);
  if (process.argv.includes('--fetch')) return fetchBooks(cacheDir, slugs, process.argv.includes('--dry-run'));
  throw new Error('Use --survey or --fetch (see the header comment).');
}

if (require.main === module) main();

module.exports = { DOCUMENTS, apiGet, checkedPage, documentBlocks, extractPage, fetchBooks, licenseCheck, makeBook, parsePage, sectionGroups, DROP_SELECTORS };
