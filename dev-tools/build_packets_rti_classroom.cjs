#!/usr/bin/env node
// Build only the first classroom trial. No live roster, student returns,
// fixed research forms, reference distributions or staff-study files are inputs.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { JSDOM } = require('jsdom');
const zip = require('../packets_zip.js');
const maze = require('../packet_maze_builder.js');
const verify = require('../packets_verify_core.js');
const languages = require('../packets_station_bilingual.js');
require('../word_sounds_take_home_loader.js');
const root = path.join(__dirname, '..');
const prefix = 'portland-high-school-rti-';
const input = require('../docs/portland-high-school-rti-activities.json');
const directions = require('../docs/portland-high-school-rti-directions.json');
const read = file => fs.readFileSync(path.join(root, file));
const html = name => read('docs/' + prefix + name + '.html').toString('utf8');
const pdf = name => read('output/pdf/' + prefix + name + '.pdf');
const filename = 'output/' + prefix + 'classroom.zip';
const stakeholders = 'output/' + prefix + 'pilot-materials.zip';

const supportedLanguages = languages.listLanguages().filter(l => Array.isArray(directions[l.code]));

// Use the standard assigned practice screen to fix the single generic label.
// Apply these directions only to the classroom copies. The standard player
// and its other assignments retain their usual file hand-in and language UI.
const reflectionLanguages = {
  ...languages,
  listLanguages() {
    return supportedLanguages.slice();
  },
  bilingualBundle(...args) {
    const data = languages.bilingualBundle(...args);
    for (const [code, pack] of Object.entries(data.packs)) {
      if (!Array.isArray(directions[code])) {
        delete data.packs[code];
        continue;
      }
      const [task, reflection] = directions[code];
      pack.strings.intro = task;
      pack.directions = { maze_reading: task };
      pack.classNotes = { file: reflection };
      for (const key of ['family_note', 'learner_label', 'done_last_step', 'save_work']) delete pack.strings[key];
    }
    return data;
  }
};
const practiceLoader = {
  buildHtml(lesson, options) {
    // Visual simplification only. The browser can still store progress.
    // There is no mailbox or results collection in this trial.
    const css = [
      '[data-save-csv],[data-save-json],[data-copy-tsv],[data-end-score-hidden] .done-star{display:none!important}',
      '[data-end-score-hidden] .letters{font-size:1.1rem;font-weight:400;text-align:left;line-height:1.75;',
      'padding:1rem;border-inline-start:4px solid var(--accent);background:var(--soft);overflow-wrap:anywhere}'
    ].join('');
    return globalThis.AlloWordSoundsTakeHome.buildHtml({ ...lesson, hideEndScore: true }, {
      ...options, assignedPractice: true, extraCss: (options.extraCss || '') + '\n' + css
    });
  }
};

function activity(index) {
  const { title, passage, choices } = input[index];
  const practice = index < 4;
  const expected = maze.generateMaze(passage, { everyN: 10 }).items;
  assert.equal(expected.length, practice ? 5 : 3);
  assert.equal(choices.length, expected.length);
  const overrides = choices.map((set, i) => {
    const answer = expected[i].answer;
    assert.ok(set.length === 3 && new Set(set).size === 3 && set.includes(answer), title + ': ' + answer);
    return { choices: set, answer };
  });
  const params = { title, passage, everyN: 10, overrides };
  if (!practice) {
    // Only a printable task, with an additional teacher-authored explanation.
    // No feedback, retry, export, timer or digital comparison to practice.
    const check = maze.lessonFromMaze({ ...params, mode: 'probe', untimed: true, includeWarmup: false });
    assert.ok(!check.mazeMeta.passageId && !check.timeLimitS);
    return check.blocks[0].items;
  }
  const pack = maze.buildMazePacket({ ...params, mode: 'practice', learner: 'Reader',
    loader: practiceLoader, stationBilingual: reflectionLanguages, homeLanguages: supportedLanguages.map(l => l.code),
    labels: {
      intro: directions.en[0], done_last_step: directions.en[1],
      name_code_name: 'Class practice · {name}', mz_warmup_badge: 'Reading practice',
      // Keep the completed text available for pointing, rereading or copying
      // a clue. The reflection should not require recall of a vanished screen.
      finish: 'Finish practice', done_title: 'Find a clue in the passage', done_hidden: passage,
      mz_try_again: 'Look for a clue near the gap and try another word.',
      grown_ups: 'Class notes and privacy', grown_ups_file: 'The class only needs your reflection.',
      practice_again: 'Restart practice', keep_results: 'Stay here',
      practice_again_confirm: 'Restarting will clear your practice answers. Finish showing your clue first.',
      saved_device: 'This browser can remember your practice. Follow your class closing routine.',
      not_sent: 'Use your class closing routine. No file is due.',
      about_saves: 'The download buttons are hidden in these classroom examples. No file is due.',
      saved_device_off: 'This browser cannot keep your work. Tell your teacher before closing.',
      saving_work: 'Your browser is saving {file}. Tell your teacher so the file can be secured.',
      saved_file: 'Saved as {file}. Tell your teacher so the file can be secured.'
    }
  });
  const reopened = maze.readMazePacket(pack.html, verify);
  assert.ok(reopened.ok && reopened.mode === 'practice' && reopened.learner === 'Reader');
  assert.equal(reopened.passage, passage);
  assert.equal(reopened.itemCount, 5);
  assert.ok(!reopened.passageId && !reopened.benchmarkBand && !reopened.qrPublicKey);
  assert.deepEqual(reopened.homeLanguages, supportedLanguages.map(l => l.code));
  assert.match(pack.html, /connect-src 'none'/);
  return pack;
}

function classroom() {
  assert.equal(input.length, 6);
  assert.equal(new Set(input.map(t => t.passage)).size, 6);
  const doc = new JSDOM(html('field-guide'));
  const page = doc.window.document;
  for (const index of [4, 5]) {
    const items = activity(index);
    const paper = items.map((row, i) => row.before + row.blankNum + '. ( ' + row.choices.join(' / ') + ' )' +
      (i === items.length - 1 ? row.after : '')).join('');
    assert.equal(page.querySelector('[data-passage="' + (index - 3) + '"]').textContent, paper);
    assert.equal(page.querySelectorAll('#page-4 table:first-of-type tbody tr')[index - 4].cells[1].textContent,
      items.map(it => it.answer).join(', '));
  }
  const files = new Map();
  files.set('00-Read-me.txt', [
    'PORTLAND HIGH SCHOOL | Teacher planning materials',
    'Independent reading practice in one class, four weeks',
    '',
    'Extract this folder. Open 01-Teacher-guide.pdf. Use pages 1-3 for the core trial.',
    'Pages 4-5 are for separate approval. Keep the answer key and future material private.',
    'No roster, benchmark collection, login or grade-wide study is needed.',
    '',
    'Staff preview: open Practice/01-A-photo-at-the-pier.html in a school-approved browser.',
    'Use the preset Reader label. Try a wrong word, read the feedback and try again.',
    'At the end, use the full passage to show a clue that helped you choose a word.',
    'Check directions, supports, individual browser profiles and cleanup on the actual device.',
    'Review 02-Directions-for-review.txt with language staff first. The reading text is English.',
    'The label is fixed. Save buttons are hidden. Browser profiles can still remember answers.',
    'Do not use a shared profile. Follow approved retention and cleanup procedures.',
    'Follow school procedures if work remains visible or anyone saves a file by mistake.',
    '',
    'After local approval, share only the assigned practice file for that week.',
    'Use weeks 1 and 2 in class. An optional staffed block can replace class practice',
    'in week 3. Return to class in week 4. No timed benchmark or take-home work.',
    'The materials are examples. Staff should review the language and task fit first.',
    'The separate digital study simulation is optional staff training for a later question.'
  ].join('\r\n'));
  files.set('01-Teacher-guide.pdf', pdf('field-guide'));
  files.set('02-Directions-for-review.txt', [
    'DRAFT | Ask a qualified reviewer to check the two prompts for each language needed.',
    'The first prompt introduces practice. The second asks for a clue at the end.',
    'The text, choices and some controls and feedback remain in English.',
    'Confirm the language and variety with the student. Arrange additional access as needed.',
    'Rebuilding in the general maker can restore standard name and file hand-in prompts.',
    ...[{ code: 'en', name: 'English' }, ...supportedLanguages]
      .map(l => '\r\n' + l.name + ' (' + l.code + ')\r\n' + directions[l.code].join('\r\n'))
  ].join('\r\n'));
  for (let i = 0; i < 4; i++) {
    assert.ok(page.querySelector('#page-1').textContent.includes(input[i].title));
    files.set('Practice/0' + (i + 1) + '-' + input[i].title.replace(/ /g, '-') + '.html', activity(i).html);
  }
  doc.window.close();
  for (const name of ['LICENSE', 'THIRD_PARTY_LICENSES.md']) files.set(name, read(name));
  return files;
}

// Use only the public portions. Remove the internal account from the document
// before serialization so it is absent from HTML, print, links and copied text.
function publicCopy(kind) {
  const dom = new JSDOM(html('pilot'));
  const d = dom.window.document;
  const context = d.querySelector('#page-2');
  context.querySelector('#local-account').remove();
  context.querySelector('header span:last-child').textContent = 'Local context';
  context.setAttribute('aria-label', 'Local context');
  context.querySelector('footer span').textContent = 'School and district discussion / Planning only';
  const note = d.createElement('div');
  note.className = 'note';
  note.textContent = 'The question for PHS is whether teachers have a practical, shared way to offer reading practice and follow up on student response in high school. A tool designed for younger grades cannot answer that question on its own.';
  context.querySelector('h3 + p').after(note);
  const single = { brief: 1, letter: 6 }[kind];
  if (single) {
    const page = d.querySelector('#page-' + single);
    d.querySelector('main').replaceChildren(page);
    page.querySelector('footer b').textContent = '01 / 01';
    const title = single === 1 ? 'Four weeks of reading practice / Decision brief' : 'Reading practice / Draft family letter';
    d.title = 'Portland High School | ' + title;
    d.querySelector('meta[name=description]').setAttribute('content', title);
    if (single === 6) {
      const heading = page.querySelector('h2');
      const titleNode = d.createElement('h1');
      titleNode.style.fontSize = '25.8pt';
      titleNode.textContent = heading.textContent;
      heading.replaceWith(titleNode);
    }
  } else {
    assert.equal(kind, 'plan');
    d.title = 'Portland High School | Reading pilot for school and district discussion';
  }
  const out = dom.serialize();
  dom.window.close();
  assert.doesNotMatch(out, /local-account|declined to provide|account of the inquiry|PPS staff reportedly|Keep this page internal|[Ii]nternal review/);
  return out;
}

function community() {
  // The internal proposal contains a reported conversation. Check the titles
  // to catch an accidental substitution when assembling the shareable folder.
  const planning = pdf('plan');
  const brief = pdf('brief');
  assert.ok(planning.includes('/Title (Portland High School | Reading pilot for school and district discussion)'));
  assert.ok(brief.includes('/Title (Portland High School | Four weeks of reading practice / Decision brief)'));
  return new Map([
    ['00-Read-me.txt', [
      'PORTLAND HIGH SCHOOL | Proposed classroom reading pilot',
      'Start with the one-page decision brief. The six-page planning guide is',
      'available as a printable PDF and as a browser document for smaller screens.',
      '',
      'A short opening for a school meeting',
      '',
      'A student may understand a sentence and still be looking for the right',
      'English word. We want to give students a second try and a way to show us',
      'which clue helped. Can they use that strategy in a new text while the',
      'teacher works with a small group? We can start to answer that question',
      'in one class, in ten minutes a week. If it helps, teachers could share',
      'activities across subjects and show families what students can do on',
      'their own. Whether a separate check helps us adjust instruction is a',
      'second question we can leave for later.',
      '',
      'Questions for the team',
      '',
      '- Which existing resources could already meet this need in high school?',
      '- Which classroom and lesson would make ten minutes useful and realistic?',
      '- How will we hear from students who find the routine hard to use?',
      '- Who will report back after four weeks, and what would make us stop?',
      '',
      'The separate draft letter is for local completion, language access review and',
      'translation before distribution. It does not grant permission for student work.',
      'The school decides whether to try independent practice, allow a supervised',
      'change of setting or consider the optional check rehearsal.',
      '',
      'This folder contains no student records, exercises, answer keys or private',
      'correspondence. Source links require internet access. No deployment is implied.'
    ].join('\r\n')],
    ['01-Decision-brief.pdf', brief],
    ['02-Planning-guide.pdf', planning],
    ['02-Planning-guide.html', publicCopy('plan')],
    ['03-Family-letter-draft.html', publicCopy('letter')]
  ]);
}

// Recreate the four Letter PDFs offline. This is separate from the repeatable
// ZIP check because Chromium writes the creation date into each PDF.
async function printMaterials() {
  const browser = await require('playwright').chromium.launch({ headless: true });
  const outputs = new Map();
  try {
    const page = await browser.newPage({ offline: true, javaScriptEnabled: false });
    await page.emulateMedia({ media: 'print' });
    for (const [name, source, count] of [
      ['pilot', html('pilot'), 6], ['field-guide', html('field-guide'), 5],
      ['brief', publicCopy('brief'), 1], ['plan', publicCopy('plan'), 6]
    ]) {
      await page.setContent(source);
      const clearances = await page.locator('.page').evaluateAll(pages => pages.map(p =>
        p.getBoundingClientRect().bottom - parseFloat(getComputedStyle(p).paddingBottom) -
        p.querySelector('footer').getBoundingClientRect().bottom));
      assert.equal(clearances.length, count, name);
      assert.ok(clearances.every(n => n >= -1), name + ' exceeds page height');
      const bytes = await page.pdf({ printBackground: true, tagged: true, outline: true,
        preferCSSPageSize: true, displayHeaderFooter: false });
      assert.equal((bytes.toString('latin1').match(/\/Type\s*\/Page\b/g) || []).length, count, name);
      outputs.set(name, bytes);
    }
  } finally { await browser.close(); }
  const dest = path.join(root, 'output', 'pdf');
  fs.mkdirSync(dest, { recursive: true });
  for (const [name, bytes] of outputs) {
    fs.writeFileSync(path.join(dest, prefix + name + '.pdf'), bytes);
    console.log(name, bytes.length, 'bytes');
  }
}

function archive(files) {
  const writer = zip.create();
  for (const [name, source] of files) writer.add(name, Buffer.from(source));
  const bytes = Buffer.concat(writer.finish());
  const loaded = zip.readZip(bytes);
  assert.equal(loaded.length, files.size);
  for (const f of loaded) assert.ok(f.crcOk && Buffer.from(f.bytes).equals(Buffer.from(files.get(f.name))), f.name);
  return bytes;
}

async function main() {
  assert.ok(process.argv.length === 2 ||
    (process.argv.length === 3 && ['--print', '--check'].includes(process.argv[2])),
  'Use --print to refresh the PDFs and ZIPs or --check to verify the ZIPs without writing.');
  if (process.argv[2] === '--print') await printMaterials();
  for (const [file, map] of [[filename, classroom()], [stakeholders, community()]]) {
    const data = archive(map);
    if (process.argv.includes('--check')) assert.ok(data.equals(read(file)), 'Rebuild ' + file);
    else fs.writeFileSync(path.join(root, file), data);
    console.log(file, map.size, 'entries,', data.length, 'bytes');
  }
}
if (require.main === module) main().catch(e => { console.error(e); process.exitCode = 1; });
module.exports = { activity, publicCopy, filename, stakeholders };
