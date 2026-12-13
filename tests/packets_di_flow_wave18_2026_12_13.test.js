// Wave 18 Direct Instruction flow enhancements (2026-12-13):
// 1) Results Small-Group & 1-on-1 DI Huddle threads teacher-marked Read-Along openMarks into
//    smallGroupDiHuddleReport / smallGroupDiHuddleText / smallGroupDiHuddleHtml, and resolves
//    target-item #rehearse=...&script=1 links for vocab_teach, literacy_scaffolds, and quick_naming stations.
// 2) Maze Reading & Vocabulary live tally bar in packets-print-cards.js strips "Blank #N: " prefixes
//    so Maze & Vocab misses render Word-Card DI drill, Vocab practice (missed), and Blend missed words links.
// 3) Order-independent hash handling & Check-mode protection in packets-present-export.js (#rehearse= + #words=),
//    packets-maze.js (#script=1&practice-mode / #script=1&check-mode), and packets-read-along.js.
import { describe, it, expect, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(import.meta.dirname, '..');
const read = (rel) => readFileSync(path.join(ROOT, rel), 'utf8');
const reader = require(path.join(ROOT, 'packets_results_reader.js'));
const cards = require(path.join(ROOT, 'packets-print-cards.js'));

const opened = [];
afterEach(() => {
  while (opened.length) {
    try { opened.pop().close(); } catch (_) {}
  }
});

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
async function waitUntil(fn, timeout = 8000) {
  const end = Date.now() + timeout;
  while (Date.now() < end) {
    const v = fn();
    if (v) return v;
    await wait(25);
  }
  return fn();
}

describe('Wave 18 DI Flow Enhancements (2026-12-13)', () => {
  it('threads Read-Along openMarks and resolves dynamic literacy #rehearse=...&script=1 links in Small-Group & 1-on-1 DI Huddles', () => {
    const openSession = {
      sessionId: 'ra-open-w18',
      mode: 'practice',
      learner: 'Amina',
      readAlong: {
        byPage: [
          { page: 1, answers: [{ question: 1, answer: 'Because the river dried up.' }] },
        ],
      },
      items: [
        {
          itemId: 'read_along-01',
          activity: 'read_along',
          word: 'Page 1',
          responses: ['read', '1: Because the river dried up.'],
          questionMeta: [
            { n: 1, id: 'q-open-1', page: 1, kind: 'open', skill: 'inference', prompt: 'Why did the frogs leave?' },
          ],
        },
        { itemId: 'vm-1', activity: 'vocab_meaning', word: 'habitat', target: 'natural home', correct: false, firstTry: false, supports: { taughtWord: 1 } },
        { itemId: 'vm-2', activity: 'vocab_meaning', word: 'habitat', target: 'natural home', correct: false, firstTry: false, supports: { afterTeaching: 1 } },
        { itemId: 'map-1', activity: 'mapping', word: 'frog', target: 'f r o g', correct: false, firstTry: false, supports: { firstSoundHint: 1 } },
        { itemId: 'sr-1-new', activity: 'symbol_runner', word: 'b', target: 'b', correct: false, firstTry: false },
        { itemId: 'sr-2-known', activity: 'symbol_runner', word: 's', target: 's', correct: true, firstTry: true },
      ],
    };
    const learners = [{ label: 'Amina', sessions: [openSession] }];

    // Without openMarks, open-ended question is unmarked so Read-Along inference station is absent.
    const withoutMarks = reader.smallGroupDiHuddleReport(learners);
    expect(withoutMarks.stations.some((s) => s.key === 'read_along_comp:inference')).toBe(false);

    // Dynamic literacy station hrefs carry missed targets + &script=1
    const vocabSt = withoutMarks.stations.find((s) => s.key === 'vocab_teach');
    expect(vocabSt && vocabSt.href).toBe('packets-vocab.html#rehearse=habitat&script=1');
    const scafSt = withoutMarks.stations.find((s) => s.key === 'literacy_scaffolds');
    expect(scafSt && scafSt.href).toBe('packets-make.html#rehearse=frog&script=1');
    const qnSt = withoutMarks.stations.find((s) => s.key === 'quick_naming');
    expect(qnSt && qnSt.href).toBe('packets-symbol-runner.html#rehearse=b&script=1');

    // With teacher openMarks marking the open-ended inference response as 'not_yet':
    const mKey = reader.openMarkKey('ra-open-w18', 1, 1, 'q-open-1');
    const openMarks = { [mKey]: 'not_yet' };
    const withMarks = reader.smallGroupDiHuddleReport(learners, openMarks);
    const raSt = withMarks.stations.find((s) => s.key === 'read_along_comp:inference');
    expect(raSt).toBeTruthy();
    expect(raSt.domain).toBe('Read-Along Comprehension');
    expect(raSt.students).toContain('Amina');

    const txt = reader.smallGroupDiHuddleText(learners, { openMarks });
    expect(txt).toContain('[Read-Along Comprehension]');
    const html = reader.smallGroupDiHuddleHtml(learners, { openMarks, date: '2026-12-13' });
    expect(html).toContain('Read-Along Comprehension');

    // Verify packets-results.js forwards state.openMarks at both group and 1-on-1 huddle sites
    const resSrc = read('packets-results.js');
    expect(resSrc).toContain('reader.smallGroupDiHuddleReport(activeLearners, state.openMarks)');
    expect(resSrc).toContain('reader.smallGroupDiHuddleReport([learner], state.openMarks)');
    expect(resSrc).toContain('openMarks: state.openMarks');
  });

  it('strips "Blank #N: " prefixes in Maze DI live tally and renders Word-Card, Vocab, and Blend links for Maze & Vocab misses', () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>', { url: 'https://packets.test/packets-maze.html' });
    const w = dom.window;
    const d = w.document;
    opened.push(w);
    const pc = cards.create(d, w);

    // 1) Maze DI script
    pc.openMazeDiScript({
      title: 'Pond Habitat Maze',
      mode: 'practice',
      items: [
        { blankNum: 1, before: 'Frogs live in a wet', answer: 'habitat', choices: ['habitat', 'pencil', 'pillow'], after: 'near a pond.' },
        { blankNum: 2, before: 'Cool water flows down the', answer: 'stream', choices: ['stream', 'button', 'ladder'], after: 'every spring.' },
        { blankNum: 3, before: 'Tall leaves shade the', answer: 'canopy', choices: ['canopy', 'shoe', 'ticket'], after: 'above the trees.' },
      ],
    });
    const mazeMissBtns = [...d.querySelectorAll('#print-di-script-view [data-di-mark="miss"]')];
    expect(mazeMissBtns.length).toBe(3);
    mazeMissBtns[0].click();
    mazeMissBtns[1].click();

    const mazeBar = d.querySelector('#print-di-script-view [data-di-missed-bar="1"]');
    expect(mazeBar && !mazeBar.hidden).toBe(true);
    const mazeWordsLink = mazeBar.querySelector('[data-di-followup-drill="words"]');
    const mazeVocabLink = mazeBar.querySelector('[data-di-followup-drill="vocab"]');
    const mazeBlendLink = mazeBar.querySelector('[data-di-blend-missed="1"]');
    expect(mazeWordsLink && mazeWordsLink.getAttribute('href')).toBe('packets-present-export.html#words=habitat%2Cstream&script=1');
    expect(mazeVocabLink && mazeVocabLink.getAttribute('href')).toBe('packets-vocab.html#rehearse=habitat%2Cstream&script=1');
    expect(mazeBlendLink && mazeBlendLink.getAttribute('href')).toBe('packets-make.html#rehearse=habitat%2Cstream&teach=words');

    // 2) Vocab DI script with single-word + two-word missed entries
    pc.openVocabDiScript({
      title: 'Forest Words',
      mode: 'practice',
      entries: [
        { word: 'habitat', def: 'a natural home for a plant or animal', example: 'A pond is a frog habitat.' },
        { word: 'rain forest', def: 'a thick forest with lots of rain', example: 'Monkeys live in a rain forest.' },
        { word: 'canopy', def: 'the top layer of trees', example: 'Birds nest in the canopy.' },
      ],
    });
    const vocMissBtns = [...d.querySelectorAll('#print-di-script-view [data-di-mark="miss"]')];
    expect(vocMissBtns.length).toBeGreaterThanOrEqual(2);
    vocMissBtns[0].click();
    vocMissBtns[1].click();

    const vocBar = d.querySelector('#print-di-script-view [data-di-missed-bar="1"]');
    expect(vocBar.querySelector('[data-di-followup-drill="vocab"]').getAttribute('href')).toContain('packets-vocab.html#rehearse=habitat%2Crain%20forest&script=1');
    // Blend link filters to single-word items cleanly
    expect(vocBar.querySelector('[data-di-blend-missed="1"]').getAttribute('href')).toBe('packets-make.html#rehearse=habitat&teach=words');
  });

  it('supports order-independent hashes and Check-mode guards in Present Export, Maze, and Read-Along', async () => {
    // 1) Present Export: #script=1&rehearse=ship,chat (reversed order + rehearse= alias!)
    const peDom = new JSDOM(read('packets-present-export.html'), {
      runScripts: 'outside-only',
      pretendToBeVisual: true,
      url: 'https://packets.test/packets-present-export.html#script=1&rehearse=ship,chat',
    });
    opened.push(peDom.window);
    const pew = peDom.window, ped = pew.document;
    pew.TextEncoder = TextEncoder; pew.TextDecoder = TextDecoder;
    pew.URL.createObjectURL = () => 'blob:pe-w18'; pew.URL.revokeObjectURL = () => {};
    pew.HTMLElement.prototype.scrollIntoView = function () {};
    pew.AlloPacketPrintCards = cards.create(ped, pew);
    for (const s of [...ped.querySelectorAll('script[src]')]) {
      const src = s.getAttribute('src');
      if (!src) continue;
      if (src === 'packets_vocab_bank_en.js') pew.eval(read('tests/fixtures/packets_vocab_bank_fixture.js'));
      else pew.eval(read(src));
    }
    const peModal = await waitUntil(() => {
      const el = ped.getElementById('print-di-script-view');
      return el && !el.hidden ? el : null;
    }, 6000);
    expect(peModal).toBeTruthy();
    expect(peModal.textContent.toLowerCase()).toContain('ship');
    expect(peModal.textContent.toLowerCase()).toContain('chat');

    // 2) Maze: #script=1&check-mode forces probe/check mode and blocks script
    const mzDom = new JSDOM(read('packets-maze.html'), {
      runScripts: 'outside-only',
      pretendToBeVisual: true,
      url: 'https://packets.test/packets-maze.html#script=1&check-mode',
    });
    opened.push(mzDom.window);
    const mzw = mzDom.window, mzd = mzw.document;
    mzw.TextEncoder = TextEncoder; mzw.TextDecoder = TextDecoder;
    mzw.URL.createObjectURL = () => 'blob:mz-w18'; mzw.URL.revokeObjectURL = () => {};
    for (const s of [...mzd.querySelectorAll('script[src]')]) {
      const src = s.getAttribute('src');
      if (src) mzw.eval(read(src));
    }
    await wait(60);
    expect(mzd.querySelector('input[name="mode"][value="probe"]').checked).toBe(true);
    expect(mzd.getElementById('print-di-script-view')).toBeNull();

    // 2b) Maze: #script=1&practice-mode switches to practice mode
    const mzDom2 = new JSDOM(read('packets-maze.html'), {
      runScripts: 'outside-only',
      pretendToBeVisual: true,
      url: 'https://packets.test/packets-maze.html#script=1&practice-mode',
    });
    opened.push(mzDom2.window);
    const mzw2 = mzDom2.window, mzd2 = mzw2.document;
    mzw2.TextEncoder = TextEncoder; mzw2.TextDecoder = TextDecoder;
    mzw2.URL.createObjectURL = () => 'blob:mz-w18-2'; mzw2.URL.revokeObjectURL = () => {};
    for (const s of [...mzd2.querySelectorAll('script[src]')]) {
      const src = s.getAttribute('src');
      if (src) mzw2.eval(read(src));
    }
    await wait(60);
    expect(mzd2.querySelector('input[name="mode"][value="practice"]').checked).toBe(true);

    // 3) Read-Along: #check-mode&script=1 blocks script; #practice-mode&script=1 switches out of check & opens script
    const raDom = new JSDOM(read('packets-read-along.html'), {
      runScripts: 'outside-only',
      pretendToBeVisual: true,
      url: 'https://packets.test/packets-read-along.html',
    });
    opened.push(raDom.window);
    const raw = raDom.window, rad = raw.document;
    raw.TextEncoder = TextEncoder; raw.TextDecoder = TextDecoder;
    raw.URL.createObjectURL = () => 'blob:ra-w18'; raw.URL.revokeObjectURL = () => {};
    raw.AlloPacketPrintCards = cards.create(rad, raw);
    for (const s of [...rad.querySelectorAll('script[src]')]) {
      const src = s.getAttribute('src');
      if (src) raw.eval(read(src));
    }
    // Load a passage so sentences are ready (wait past 250ms input debounce)
    const raText = rad.getElementById('f-text');
    raText.value = 'Frogs live near ponds. They catch insects with long tongues.';
    raText.dispatchEvent(new raw.Event('input', { bubbles: true }));
    await waitUntil(() => raw.AlloPacketReadAlongPage.state.sentences.length >= 2, 3000);

    // #check-mode&script=1 -> switches to check and blocks Teacher DI script
    raw.history.replaceState(null, '', '/packets-read-along.html#check-mode&script=1');
    await raw.AlloPacketReadAlongPage.takeHanded();
    await wait(30);
    expect(rad.getElementById('chk-help-mode').value).toBe('check');
    const raViewBlocked = rad.getElementById('preview-ra-script-view');
    expect(!raViewBlocked || raViewBlocked.hidden).toBe(true);

    // #practice-mode&script=1 -> switches out of check to practice and opens Teacher DI script
    raw.history.replaceState(null, '', '/packets-read-along.html#practice-mode&script=1');
    await raw.AlloPacketReadAlongPage.takeHanded();
    const raViewOpen = await waitUntil(() => {
      const el = rad.getElementById('preview-ra-script-view');
      return el && !el.hidden ? el : null;
    }, 3000);
    expect(rad.getElementById('chk-help-mode').value).toBe('practice');
    expect(raViewOpen).toBeTruthy();
  }, 45000);

  it('maintains static hygiene (no regex lookbehind in Wave 18 additions)', () => {
    for (const f of ['packets_results_reader.js', 'packets-print-cards.js', 'packets-present-export.js', 'packets-maze.js', 'packets-read-along.js']) {
      const src = read(f);
      expect(src).not.toContain('(?<=');
    }
  });
});
