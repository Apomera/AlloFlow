#!/usr/bin/env node
// Make an offline staff exercise with this checkout's actual RTI runtime.
// No staff files, identity keys, downloads or arbitrary folders are inputs.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const { webcrypto } = require('node:crypto');
const { JSDOM } = require('jsdom');
const { plan } = require('./build_packets_site.cjs');
const zip = require('../packets_zip.js');
const root = path.join(__dirname, '..');
const filename = 'output/portland-high-school-rti-staff-rehearsal.zip';
const read = file => fs.readFileSync(path.join(root, file));
const text = file => read(file).toString('utf8');
const scripts = [...text('packets-rti.html').matchAll(/<script src="([^"]+)"/g)].map(m => m[1]);

function staffPage() {
  const dom = new JSDOM(text('packets-rti.html'));
  const doc = dom.window.document, one = query => {
    const node = doc.querySelector(query);
    assert.ok(node, 'Update the rehearsal shell for ' + query);
    return node;
  };
  doc.documentElement.setAttribute('data-rehearsal-only', '');
  doc.title = 'AlloFlow Packets | RTI staff rehearsal';
  one('meta[name="description"]').content = 'Optional simulation of a larger study with fictional records on this device.';
  one('script[src="packets-page.js"]').remove();
  for (const node of doc.querySelectorAll('script[src], link[href]')) {
    const attr = node.tagName === 'SCRIPT' ? 'src' : 'href';
    node.setAttribute(attr, 'app/' + node.getAttribute(attr));
  }
  const rtiEntry = one('script[src="app/packets-rti.js"]');
  for (const lazy of ['word_sounds_wordlist_en.js', 'word_sounds_take_home_loader.js', 'packet_maze_builder.js', 'packets_qr_crypto.js']) {
    if (!doc.querySelector('script[src="app/' + lazy + '"]')) {
      const s = doc.createElement('script');
      s.setAttribute('src', 'app/' + lazy);
      s.setAttribute('defer', '');
      rtiEntry.before(s);
    }
  }
  one('.top-menu').remove();
  one('.brand').setAttribute('href', '#main');
  function localLink(node, title, file) {
    node.textContent = title;
    node.setAttribute('href', file);
    node.setAttribute('target', '_blank');
    node.setAttribute('rel', 'noopener');
  }
  localLink(one('.top-link'), 'Coordinator exercise (PDF)', '01-Coordinator-exercise.pdf');
  localLink(one('.boundary a'), 'Staff field guide (PDF)', '02-Staff-field-guide.pdf');
  one('.foot-row p:last-child').textContent = 'Staff practice only. Keep test content and downloads private.';
  one('#checks a[href="packets-maze.html"]').closest('details').remove();
  one('.rti-cap').textContent = 'Staff only · Offline rehearsal';
  one('h1').textContent = 'Practice the Grade 9 study workflow';
  one('.intro').textContent = 'Optional simulation of a larger study. The four-week classroom pilot uses a separate practice kit. For this exercise, choose Open study and select 01-reading.json in Practice. Use fictional records only. Keep assessment material away from students.';
  one('#setup-title').textContent = 'Practice with fictional records';
  one('#practice-info').textContent = 'Try sample data opens a read-only example. Start a rehearsal opens 12 fictional codes for the timed exercise in the staff field guide. Open study accepts rehearsal studies only.';
  one('#practice-info + p').remove();
  one('#training-note p:last-child').textContent = 'For the coordinator case, follow the exercise in the header and choose Fall. For a fresh timed rehearsal, use the current benchmark and H001, then follow page 2 of the staff field guide.';
  // Keep the service controls in the DOM for shared event bindings. Hide the
  // field-study setup and roster creation through all reset and open states.
  let reachedPartner = false;
  for (let node = one('#config'); node; node = node.nextElementSibling) {
    if (node.id === 'partner-setup') { reachedPartner = true; break; }
    node.hidden = true;
  }
  assert.ok(reachedPartner);
  one('#generate').closest('details').hidden = true;
  for (const el of doc.querySelectorAll('nav.sec-ribbon')) el.remove();
  const stepsNav = doc.querySelector('nav.steps');
  if (stepsNav) stepsNav.classList.remove('rti-role-hidden');
  const allowedHrefs = new Set(['#main', '01-Coordinator-exercise.pdf', '02-Staff-field-guide.pdf']);
  for (const a of [...doc.querySelectorAll('a[href]')]) {
    if (!allowedHrefs.has(a.getAttribute('href'))) {
      if (a.classList.contains('btn')) a.remove();
      else a.replaceWith(doc.createTextNode(a.textContent || ''));
    }
  }
  for (const a of doc.querySelectorAll('a[href]')) assert.ok(allowedHrefs.has(a.getAttribute('href')));
  assert.match(one('meta[http-equiv="Content-Security-Policy"]').content, /connect-src 'none'/);
  const html = dom.serialize();
  dom.window.close();
  return html;
}

function runtime() {
  const ctx = { TextEncoder, TextDecoder, btoa, atob, crypto: webcrypto, console, setTimeout, clearTimeout };
  ctx.window = ctx;
  vm.createContext(ctx);
  const extraLazy = ['word_sounds_wordlist_en.js', 'word_sounds_take_home_loader.js', 'packet_maze_builder.js', 'packets_qr_crypto.js'].filter(f => !scripts.includes(f));
  const vmScripts = [...extraLazy, ...scripts];
  for (const file of vmScripts) {
    if (file === 'packets-page.js' || file === 'packets-rti.js') continue;
    vm.runInContext(text(file), ctx, { filename: file });
  }
  return { T: ctx.AlloRTI, F: ctx.AlloRTIForms };
}

function practiceFiles() {
  const { T, F } = runtime();
  const fall = '2027-09-15', review = '2027-10-20';
  const d = T.rehearsal(fall), math = T.companion(d, 'arithmetic');
  const codes = d.roster.map(r => r.code);
  const mark = (study, code, letter, date, correct, condition = 'Standard') => {
    const f = T.canonical(study, letter);
    const digits = f.measure === 'arithmetic' ? f.items.filter(it => !it.practice).slice(0, correct)
      .reduce((n, item) => n + String(item.answer).length, 0) : null;
    const score = digits === null ? correct : Math.round(digits * 60 / f.limit);
    return { sid: F.digest(['fictional-case', f.fp, code, date]), code, date, letter, condition, score, correct,
      fp: f.fp, digits, attempted: correct + 2, flag: '', seconds: f.limit };
  };
  T.append(d, codes.slice(0, 11).map((id, i) => mark(d, id, 'A', fall, 8 + i, i === 10 ? 'Interrupted' : 'Standard')));
  T.append(math, codes.slice(0, 11).filter(id => id !== 'H010').map((id, i) => mark(math, id, 'A', fall, 5 + i)));
  T.miss(math, { code: 'H010', date: fall, letter: 'A', reason: 'Exposed without score' });
  for (const x of [d, math]) T.miss(x, { code: 'H012', date: fall, letter: 'A', reason: 'Absent' });
  T.recordRooms(d, 0, 'PRACTICE', [{ site: 'PRACTICE', form: 'A', room: 'R001', status: 'Complete', date: fall,
    minutes: 19, observed: 'Yes', protocol: 'As planned', returns: 'Reconciled', barrier: 'None' }]);
  for (const [i, code] of codes.slice(0, 4).entries()) {
    T.log(d, 'plans', { code, date: '2027-10-04', target: '2028-03-31', frequency: 2, minutes: 20, size: 4,
      focus: 'Reading for meaning. Simulated baseline from comparable practice.', baseline: 8 + i, goal: 15 + i,
      strategy: 'A teacher models how to find the main idea before students practice in pairs.' });
  }
  d.instruction = T.instructionBatch(d, T.instructionTemplate(d, '2027-10-04', review, [1, 3])).instruction;
  for (const { code, date } of d.instruction) {
    if (code === 'H003' && date === '2027-10-13') continue;
    const absent = code === 'H002' && date === '2027-10-06';
    const short = code === 'H004' && date === '2027-10-18';
    const extended = code === 'H001' && date === review;
    T.log(d, 'visits', { code, date, attendance: absent ? 'Absent' : 'Present', minutes: absent ? 0 : short ? 10 : extended ? 30 : 20,
      fidelity: absent ? 'Not delivered' : short ? 'Partial' : 'As planned', note: '' });
  }
  T.log(d, 'visits', { code: 'H004', date: '2027-10-19', attendance: 'Present', minutes: 15, fidelity: 'Changed', note: 'Extra practice' });
  d.schedule = T.scheduleBatch(d, T.scheduleTemplate(d, '2027-10-04', 3, 14)).schedule;
  const probes = [];
  for (const [i, code] of codes.slice(0, 4).entries()) {
    probes.push(mark(d, code, 'D', '2027-10-04', 8 + i));
    if (code === 'H003') T.miss(d, { code, date: '2027-10-18', letter: 'E', reason: 'Exposed without score' });
    else probes.push(mark(d, code, 'E', '2027-10-18', 9 + i));
  }
  T.append(d, probes);
  const late = T.missingLogs(d, review).replace(/,,,$/, ',Present,20,As planned');
  const outcomes = later => [T.columns.join(','), ...codes.map((code, i) => {
    if (!later && ['H009', 'H012'].includes(code)) return null;
    const date = later ? '2028-05-16' : code === 'H010' ? '2027-11-01' : '2027-09-17';
    const score = [72, 79, 74, 78, 86, 80, 90, 84, 88, 91, 84, 87][i] + (later ? i % 3 + 2 : 0);
    return [code, date, later ? 'READ_SPRING' : 'READ_FALL', score, '', 'development', '', '', ''].join(',');
  }).filter(Boolean)].join('\r\n');
  const reading = T.save(d), arithmetic = T.save(math);
  T.verifyCopy(d, reading);
  T.verifyCopy(math, arithmetic);
  return new Map([['01-reading.json', JSON.stringify(reading)], ['02-arithmetic.json', JSON.stringify(arithmetic)],
    ['03-late-log.csv', late], ['04-fall-outcomes.csv', outcomes(false)], ['05-spring-outcomes.csv', outcomes(true)]]);
}

function bundle() {
  const allowed = plan({ pages: ['packets.html', 'packets-rti.html'] }).files;
  const files = new Map();
  const startHtml = staffPage();
  files.set('Start-here.html', Buffer.from(startHtml));
  files.set('01-Coordinator-exercise.pdf', read('output/pdf/portland-high-school-rti-rehearsal.pdf'));
  files.set('02-Staff-field-guide.pdf', read('output/pdf/portland-high-school-rti-digital-rehearsal.pdf'));
  for (const [name, data] of practiceFiles()) files.set('Practice/' + name, Buffer.from(data));
  const neededAssets = new Set(['packets_docx.js']);
  for (const [, asset] of startHtml.matchAll(/(?:src|href)="app\/([^"]+)"/g)) neededAssets.add(asset);
  for (const [file, reasons] of allowed) {
    if (reasons.includes('license')) files.set(file, read(file));
    else if (neededAssets.has(file)) files.set('app/' + file, read(file));
  }
  for (const [, asset] of files.get('Start-here.html').toString().matchAll(/(?:src|href)="(app\/[^"]+)"/g)) {
    assert.ok(files.has(asset), 'Missing offline file ' + asset);
  }
  assert.ok(files.has('LICENSE') && files.has('THIRD_PARTY_LICENSES.md'));
  const archive = zip.create();
  for (const [name, bytes] of files) archive.add(name, bytes);
  const data = Buffer.concat(archive.finish());
  const entries = zip.readZip(data);
  assert.equal(entries.length, files.size);
  for (const { name, bytes, crcOk } of entries) assert.ok(crcOk && Buffer.from(bytes).equals(files.get(name)), name);
  return data;
}
if (require.main === module) {
  const data = bundle();
  if (process.argv.includes('--check')) assert.ok(read(filename).equals(data), 'Rebuild the rehearsal ZIP for this checkout.');
  else fs.writeFileSync(path.join(root, filename), data);
  console.log('Staff rehearsal ZIP verified', filename, data.length, 'bytes');
}
module.exports = { filename, practiceFiles, bundle };
