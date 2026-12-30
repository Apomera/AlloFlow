#!/usr/bin/env node
'use strict';

// Make a small, offline discussion copy from the reviewed staging files.
// Never scan the workspace for content or include the rest of the library.
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const crypto = require('node:crypto');
const { JSDOM } = require('jsdom');
const JSZip = require('jszip');
const { verifyReports, verifyCaregiver, verifyReviewPage } = require('./verify_review_kit_fidelity.cjs');
const { verifyLtss, copies } = require('./verify_ltss_fidelity.cjs');

const kit = path.resolve(__dirname, '../review_kits/usm-cutler-2026-12');
const sums = 'SHA256SUMS.txt';
const sha = data => crypto.createHash('sha256').update(data).digest('hex');
const read = name => fs.readFileSync(path.join(kit, name));
const topics = {
  'policy-impact': 'Policy, aging and disability',
  'mds-manuals-forms': 'MDS manuals and forms',
  'file-specs-billing': 'File specifications and billing',
  'rug-models-qi': 'Models and quality improvement',
  'mrhrc-flex': 'Rural health and Flex Monitoring Team reports',
};
const scopes = {
  tables: 'Report tables checked, source-owner confirmation pending',
  charts: 'Condensed edition with chart checks',
  hold: 'Draft on hold for content issues',
  review: 'Coverage needs review',
  reference: 'Reference or summary',
};

function makeIndex(hub, review) {
  const template = fs.readFileSync(path.join(__dirname, 'cutler_meeting_page.html'), 'utf8');
  const portfolio = JSON.parse(read('../usm-portfolio-2026-12/usm_portfolio_manifest.json'));
  const titles = new Map(portfolio.documents.filter(r => r.showcase === path.basename(kit)).map(r => [r.id, r]));
  const dom = new JSDOM(hub);
  const css = new JSDOM(review);
  try {
    const doc = dom.window.document;
    const headings = doc.createElement('div');
    const append = (parent, name, text) => {
      const el = doc.createElement(name);
      if (text) el.textContent = text;
      parent.append(el);
      return el;
    };
    let count = 0;
    for (const [id, topic] of Object.entries(topics)) {
      const cards = doc.querySelectorAll('#' + id + ' .primary-grid > .doc-card');
      if (!cards.length) throw new Error('Missing Cutler group ' + topic);
      const section = append(headings, 'details');
      append(section, 'summary', topic + ' (' + cards.length + ')');
      const list = append(section, 'ul');
      for (const card of cards) {
        const row = titles.get(card.id);
        const scope = scopes[card.dataset.scope];
        if (!row?.title || !scope || !row.pages || !titles.delete(card.id)) throw new Error('Check source ' + card.id);
        const source = new URL(row.sourceUrl);
        if (source.protocol !== 'https:' || source.username || source.password) throw new Error('Check source link ' + card.id);
        const item = append(list, 'li');
        append(item, 'a', row.title).href = source.href;
        const pages = row.pages + (row.pages === 1 ? ' source page' : ' source pages');
        append(item, 'span', [source.hostname, pages, scope].join('   ·   ')).className = 'small';
        count++;
      }
    }
    if (count !== 88 || titles.size) throw new Error('Review the 88 source records and meeting page');
    const style = css.window.document.querySelector('style').textContent;
    return Buffer.from(template.replace('/* chart-review styles */', () => style)
      .replace('<!-- grouped source records -->', () => headings.innerHTML).replace(/\r\n/g, '\n'));
  } finally {
    dom.window.close();
    css.window.close();
  }
}

function meetingFiles() {
  const checks = new Set(read(sums).toString().trim().split(/\r?\n/));
  const checked = name => {
    const bytes = read(name);
    if (!checks.has(sha(bytes) + '  ' + name)) throw new Error('Stale or missing checksum for ' + name);
    return bytes;
  };
  const files = new Map();
  const add = name => files.set(name, checked(name));
  for (const name of [
    'caregiver.html', 'caregiver-guide.pdf', 'caregiver-pilot.html', 'caregiver-brief.pdf',
    'caregiver-field-guide.html', 'caregiver-field-guide.pdf', 'caregiver-field-guide.txt',
    'caregiver-checks.json', 'chart-review.html', 'source_facts.json', 'ltss_source_facts.json',
  ]) add(name);
  const maine = 'cutler_disability_doc1';
  for (const id of [maine, 'cutler_mrhrc_19', 'cutler_mrhrc_29', 'cutler_mrhrc_30']) {
    const formats = id === maine ? Object.values(copies) : [copies.html, copies.pdf];
    for (const name of ['00_ORIGINAL_SOURCE.pdf', ...formats, '03_VALIDATION_SUMMARY.html', '03_VALIDATION_SUMMARY.json']) {
      add('remediated_documents/' + id + '/' + name);
    }
  }
  files.set('index.html', makeIndex(checked('index.html'), files.get('chart-review.html')));
  const names = [...files.keys()].sort();
  files.set(sums, Buffer.from(names.map(name => sha(files.get(name)) + '  ' + name + '\n').join('')));
  return files;
}

// Resolve from each file's own directory, including nested report pages.
function checkLocalLinks(files) {
  const links = [], ids = new Map();
  for (const [name, bytes] of files) {
    if (!name.endsWith('.html')) continue;
    const dom = new JSDOM(bytes, { url: 'file:///kit/' + name });
    try {
      const doc = dom.window.document;
      ids.set(name, new Set(Array.from(doc.querySelectorAll('[id]'), el => el.id)));
      for (const el of doc.querySelectorAll('[href],[src]')) {
        const ref = el.getAttribute('href') ?? el.getAttribute('src');
        if (el.localName === 'a' && /^(?:https?:|mailto:|tel:)/i.test(ref)) continue;
        if (/^data:image\//.test(ref)) continue;
        const u = new URL(ref, doc.baseURI);
        if (u.protocol !== 'file:' || u.host || !u.pathname.startsWith('/kit/')) {
          throw new Error('Unexpected reference in ' + name + ' to ' + ref);
        }
        links.push({ name, target: decodeURIComponent(u.pathname.slice(5)), id: decodeURIComponent(u.hash.slice(1)) });
      }
    } finally {
      dom.window.close();
    }
  }
  for (const { name, target, id } of links) {
    if (!files.has(target) || (id && target.endsWith('.html') && !ids.get(target)?.has(id))) {
      throw new Error('Broken meeting link from ' + name + ' to ' + target + (id ? '#' + id : ''));
    }
  }
  return links.length;
}

async function archiveFiles(files) {
  const zip = new JSZip();
  const date = new Date(JSON.parse(files.get('caregiver-checks.json')).checkedOn + 'T00:00:00Z');
  for (const name of [...files.keys()].sort()) zip.file(name, files.get(name), { date, createFolders: false });
  return zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE', compressionOptions: { level: 6 } });
}

async function buildMeetingKit() {
  const issues = [
    ...(await verifyReports()).issues, ...await verifyCaregiver(), ...verifyReviewPage(), ...(await verifyLtss()).issues,
  ];
  if (issues.length) throw new Error(issues.join('\n'));
  const files = meetingFiles();
  const links = checkLocalLinks(files);
  const archive = await archiveFiles(files);
  const output = fs.mkdtempSync(path.join(os.tmpdir(), 'alloflow-cutler-meeting-'));
  const stem = path.join(output, 'Cutler-caregiver-review');
  for (const [name, data] of files) {
    const file = path.join(stem, name);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, data, { flag: 'wx' });
  }
  fs.writeFileSync(stem + '.zip', archive, { flag: 'wx' });
  console.log(files.size, 'files,', links, 'local links. Extract the ZIP and open index.html.');
  console.log('Discussion copy for review', stem + '.zip');
}

if (require.main === module) {
  buildMeetingKit().catch(error => { console.error(error.message); process.exitCode = 1; });
}

module.exports = { meetingFiles, checkLocalLinks, archiveFiles };
