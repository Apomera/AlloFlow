import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const read = (f) => readFileSync(f, 'utf8');

require('../word_sounds_take_home_loader.js');
const loader = globalThis.AlloWordSoundsTakeHome;
const reader = require('../packets_runtime/packets_results_reader.js');
const followup = require('../packets_followup.js');
const tracker = require('../packets-my-progress.js');

const EXPECTED_CSP = "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; font-src 'self' data:; connect-src 'none'; form-action 'none'; base-uri 'none'";
const BRITISH = /practis|standardis|licence|colour|\bmarking\b|\bmarked\b|\btick(?:ed|s)?\b|USB stick|\bwhilst\b|\bmaths\b|favour|behaviour|\bcentre\b/i;
const PROMISES = /\b(?:safe|safely|safety|safer|unsafe|secure|securely|security|insecure|guarantee[ds]?|certifi(?:ed|cation)|compliant|compliance|tamper-?proof|trusted|bulletproof)\b/i;
const JUDGING = /at grade level|at[- ]risk|\bnormal\b|below benchmark|\bnorms?\b|\bnormed\b|\bnational(?:ly)?\b|percentile|\bproficien|\bdeficit|\bfailing\b/i;
const GRADE_LABEL = /\b(?:grade|gr\.?)\s*\d|\b\d+(?:st|nd|rd|th)\s+grade\b|\bgrades?\s+\d/i;
const UNSAFE_SINK_RE = new RegExp(
  '\\b(' + [
    ['inner', 'HTML'].join(''),
    ['outer', 'HTML'].join(''),
    ['insertAdjacent', 'HTML'].join(''),
    ['document', 'write'].join('\\.'),
    'eval\\s*\\(',
    'new\\s+Function',
  ].join('|') + ')\\b'
);

const COUNT_WORDS = {
  1: 'one', 2: 'two', 3: 'three', 4: 'four', 5: 'five', 6: 'six', 7: 'seven',
  8: 'eight', 9: 'nine', 10: 'ten', 11: 'eleven', 12: 'twelve',
};

function sealCsv(resultObj) {
  const table = loader.resultsCsv(resultObj);
  const hash = loader.sha256(table.basis).hex;
  return table.text({ method: 'sha256', value: hash });
}

function buildResultObj({
  sessionId,
  packetId,
  title,
  mode = 'practice',
  measure = '',
  startedLocal,
  finishedLocal,
  durationMs,
  activeMs,
  activityTitles = {},
  items = [],
  score = null,
}) {
  const out = {
    kind: 'alloflow-take-home-result',
    schemaVersion: 3,
    player: 'alloflow-word-sounds-take-home/2',
    sessionId,
    packet: {
      id: packetId,
      version: 'v1',
      engine: 'alloflow-packet/1',
      form: mode === 'check' ? 'A' : '',
      mode,
    },
    lessonId: packetId,
    revision: 'v1',
    lessonTitle: title,
    activityTitles,
    learner: 'RiverFox4',
    learnerName: 'RiverFox4',
    startedLocal,
    finishedLocal,
    durationMs,
    activeMs: activeMs != null ? activeMs : durationMs,
    items,
  };
  if (score) out.score = score;
  if (measure) out.packet.measure = measure;
  return out;
}

describe('My Reading Progress — static HTML, CSS, and JS hygiene', () => {
  const htmlSrc = read('packets-my-progress.html');
  const cssSrc = read('packets-my-progress.css');
  const jsSrc = read('packets-my-progress.js');

  it('matches AlloFlow Packets site shell, strict CSP, file-count, 8-group top-menu, disclaimer, and footer rules', () => {
    const dom = new JSDOM(htmlSrc);
    const doc = dom.window.document;

    // Strict CSP placed before links/scripts
    const cspMeta = doc.querySelector('meta[http-equiv="Content-Security-Policy"]');
    expect(cspMeta).toBeTruthy();
    expect(cspMeta.getAttribute('content')).toBe(EXPECTED_CSP);
    const headChildren = [...doc.head.children];
    const cspIdx = headChildren.indexOf(cspMeta); // allow-raw-slice: array of DOM elements, not string slicing
    expect(headChildren.slice(0, cspIdx).every((el) => el.tagName === 'META')).toBe(true);

    // Product name appears exactly once on the page inside #product-name
    expect(htmlSrc.split('AlloFlow Packets').length - 1).toBe(1);
    expect(doc.getElementById('product-name')?.textContent).toBe('AlloFlow Packets');
    expect(cssSrc).not.toContain('AlloFlow Packets');
    expect(jsSrc).not.toContain('AlloFlow Packets');

    // Exact asset list & closed .proof with accurate #file-count word (+2 Guided Reader CSS/JS)
    const scripts = [...doc.querySelectorAll('script[src]')].map((s) => s.getAttribute('src'));
    expect(scripts).toEqual(['packets-page.js', 'packets_guided_reader.js', 'packets_runtime/packets_results_reader.js', 'packets_handoff.js', 'packets-my-progress.js']);
    const icons = [...doc.querySelectorAll('link[rel="icon"]')];
    const styles = [...doc.querySelectorAll('link[rel="stylesheet"]')];
    const expectedCount = 1 + icons.length + styles.length + scripts.length;
    expect(expectedCount).toBe(10);
    const proof = doc.querySelector('details.proof');
    expect(proof).toBeTruthy();
    expect(proof.hasAttribute('open')).toBe(false);
    expect(doc.getElementById('file-count')?.textContent.trim()).toBe(COUNT_WORDS[expectedCount]);

    // Canonical 10-group static top-menu (no headings inside nav)
    const groups = [...doc.querySelectorAll('details.top-menu > nav > .top-menu-group')];
    expect(groups).toHaveLength(10);
    expect(groups.map((g) => g.querySelector('.top-menu-label')?.textContent.trim())).toEqual([
      'Reading & sounds',
      'Vocabulary & writing',
      'Literacy teaching studios',
      'Math & STEM',
      'Math teaching studios',
      'STEM labs',
      'Life skills, communication & focus',
      'Packs & playlists',
      'School resources',
      'Results',
    ]);
    groups.forEach((g, idx) => {
      const id = 'top-menu-g' + (idx + 1);
      expect(g.getAttribute('role')).toBe('group');
      expect(g.getAttribute('aria-labelledby')).toBe(id);
      const lbl = g.firstElementChild;
      expect(lbl.tagName).toBe('SPAN');
      expect(lbl.id).toBe(id);
      expect(lbl.classList.contains('top-menu-label')).toBe(true);
    });
    expect(doc.querySelectorAll('details.top-menu > nav h1, details.top-menu > nav h2, details.top-menu > nav h3, details.top-menu > nav h4')).toHaveLength(0);

    // Every local href/src resolves to an existing file
    for (const node of doc.querySelectorAll('[href], [src]')) {
      const raw = node.getAttribute('href') || node.getAttribute('src');
      const base = raw.replace(/#.*$/, '');
      if (!base) continue;
      expect(existsSync(base === './' ? 'index.html' : base), raw).toBe(true);
    }

    // Honest disclaimer verbatim
    expect(doc.getElementById('progress-disclaimer')?.textContent.trim()).toBe(
      'These results guide practice. They do not set a grade. Saving progress on this device is optional.'
    );

    // Footer links + exact "Look inside a file" link to packets-verify.html
    const footerLinks = [...doc.querySelectorAll('footer a')].map((a) => [a.textContent.trim(), a.getAttribute('href')]);
    expect(footerLinks).toContainEqual(['Send feedback', 'packets-feedback.html#from-packets-my-progress']);
    expect(footerLinks).toContainEqual(['More from AlloFlow', './']);
    const verifyLinks = [...doc.querySelectorAll('a[href="packets-verify.html"]')];
    expect(verifyLinks.length).toBeGreaterThanOrEqual(1);
    for (const vl of verifyLinks) {
      expect(vl.textContent.trim()).toBe('Look inside a file');
    }

    // Heading hierarchy: one h1, no skipped heading levels
    const levels = [...doc.querySelectorAll('h1, h2, h3, h4, h5, h6')].map((h) => Number(h.tagName[1]));
    expect(levels.filter((l) => l === 1)).toEqual([1]);
    expect(levels[0]).toBe(1);
    levels.forEach((lvl, idx) => {
      if (idx > 0) expect(lvl - levels[idx - 1]).toBeLessThanOrEqual(1);
    });

    // Controls: every button has type="button", every form control has a label, IDs unique, aria refs valid
    for (const btn of doc.querySelectorAll('button')) {
      expect(btn.getAttribute('type'), btn.id || btn.textContent).toBe('button');
    }
    for (const ctrl of doc.querySelectorAll('input, select, textarea')) {
      const hasLabel = Boolean(
        (ctrl.getAttribute('aria-label') || '').trim()
        || (ctrl.id && doc.querySelector(`label[for="${ctrl.id}"]`)?.textContent.trim())
        || ctrl.closest('label')?.textContent.trim()
      );
      expect(hasLabel, ctrl.id || ctrl.tagName).toBe(true);
    }
    const allIds = [...doc.querySelectorAll('[id]')].map((n) => n.id);
    expect(new Set(allIds).size).toBe(allIds.length);
    for (const refNode of doc.querySelectorAll('[aria-describedby], [aria-labelledby]')) {
      const attr = refNode.getAttribute('aria-describedby') || refNode.getAttribute('aria-labelledby');
      for (const id of attr.split(/\s+/)) {
        expect(doc.getElementById(id), `missing #${id}`).toBeTruthy();
      }
    }

    // Zero inline scripts, inline styles, or inline event handlers
    expect(doc.querySelectorAll('style')).toHaveLength(0);
    for (const sc of doc.querySelectorAll('script')) {
      expect(sc.getAttribute('src')).toMatch(/^(?:packets_runtime\/)?[\w.-]+\.js$/);
      expect(sc.textContent.trim()).toBe('');
    }
    for (const el of doc.querySelectorAll('*')) {
      for (const attr of el.attributes) {
        expect(/^on|^style$/i.test(attr.name), `${el.tagName} ${attr.name}`).toBe(false);
        expect(/^\s*javascript:/i.test(attr.value), `${el.tagName} ${attr.name}`).toBe(false);
      }
    }

    // Zero exclamation marks, zero forbidden marketing/judging words, zero grade labels
    const pageText = doc.documentElement.textContent;
    expect(pageText).not.toContain('!');
    // Exclude the literal W3C header name "Content-Security-Policy" from marketing-word check.
    expect(pageText.replace(/Content-Security-Policy/g, '')).not.toMatch(PROMISES);
    // Exclude the canonical All tools nav menu ("RTI studies and local norms") from judging-word check.
    const mainAndProofText = (doc.querySelector('main')?.textContent || '') + '\n' + (doc.querySelector('details.proof')?.textContent || '');
    expect(mainAndProofText).not.toMatch(JUDGING);
    // The shared directory includes grade bands for teachers. Keep the student's page free of grade labels.
    expect(mainAndProofText).not.toMatch(GRADE_LABEL);

    dom.window.close();
  });

  it('has zero British spellings, zero external URLs, zero raw markup sinks, and full CSS accessibility/theme support', () => {
    for (const [name, src] of [
      ['packets-my-progress.html', htmlSrc],
      ['packets-my-progress.css', cssSrc],
      ['packets-my-progress.js', jsSrc],
    ]) {
      // Exclude authentic French translation word "standardisé" (standardis\u00e9) from English British-spelling check.
      expect(src.replace(/standardis(?:\\u00e9|é)/gi, ''), `${name} British spelling`).not.toMatch(BRITISH);
      expect(src, `${name} raw markup sink`).not.toMatch(UNSAFE_SINK_RE);
      expect(src, `${name} external URL`).not.toMatch(/(?:https?:)?\/\/[a-z0-9.-]+\.[a-z]{2,}/i);
    }
    expect(jsSrc).not.toMatch(/\b(XMLHttpRequest|WebSocket|EventSource|sendBeacon|fetch\s*\()\b/);
    expect(jsSrc).not.toMatch(/\.\s*cookie\b/);
    // Exclude literal W3C CSP header and directive names ("Content-Security-Policy", "'unsafe-inline'") from marketing-word check.
    expect(jsSrc.replace(/Content-Security-Policy|'unsafe-inline'/g, '')).not.toMatch(PROMISES);
    expect(jsSrc).not.toMatch(JUDGING);
    expect(jsSrc).not.toMatch(GRADE_LABEL);

    expect(cssSrc).not.toMatch(/@import|url\(|@font-face/i);
    expect(cssSrc).toContain(':focus-visible');
    expect(cssSrc).toContain('prefers-reduced-motion: reduce');
    expect(cssSrc).toContain('forced-colors: active');
    expect(cssSrc).toContain('@media print');
    expect(cssSrc).toContain('data-theme="dark"');
    expect(cssSrc).toContain('data-theme="warm"');
    expect(cssSrc).toContain('data-theme="sepia"');
    expect(cssSrc).toContain('data-theme="contrast"');
  });
});

describe('My Reading Progress — pure helper logic (summarizeSessions & recommendNextStep)', () => {
  it('recommends advance, parallel (including frequent-hints override), reteach, and empty tiers accurately', () => {
    // 1. Advance tier (>= 85% first-try & low hints)
    const adv = tracker.recommendNextStep({
      strand: 'word_study_morphology',
      items: 12,
      firstTry: 11,
      firstTryPct: 92,
      scaffoldItems: 1,
      scaffoldRatePct: 8,
    });
    expect(adv.tier).toBe('advance');
    expect(adv.headline).toBe('Show how you solve something new');
    expect(adv.detail).toContain('another day before changing tracks');
    expect(adv.links.map((l) => l.href)).toEqual([
      'packets-packs.html#path=path_912_reading',
      'packets-packs.html#path=path_68_reading',
    ]);

    // 2. Parallel tier from 65-84% first-try
    const parMid = tracker.recommendNextStep({
      strand: 'grammar_syntax',
      items: 10,
      firstTry: 7,
      firstTryPct: 70,
      scaffoldItems: 1,
      scaffoldRatePct: 10,
    });
    expect(parMid.tier).toBe('parallel');
    expect(parMid.headline).toBe('Build one parallel practice set in this strand');
    expect(parMid.links.map((l) => l.href)).toEqual(['packets-grammar.html']);

    // 3. Parallel tier from >= 85% first-try BUT frequent hints (>= 25%)
    const parHints = tracker.recommendNextStep({
      strand: 'comprehension_strategy',
      items: 10,
      firstTry: 9,
      firstTryPct: 90,
      scaffoldItems: 3,
      scaffoldRatePct: 30,
    });
    expect(parHints.tier).toBe('parallel');
    expect(parHints.links.map((l) => l.href)).toEqual(['packets-comprehension.html']);

    // 4. Reteach tier (< 65% first-try) includes matching maker + packets-cat.html
    const ret = tracker.recommendNextStep({
      strand: 'word_study_morphology',
      items: 10,
      firstTry: 5,
      firstTryPct: 50,
      scaffoldItems: 4,
      scaffoldRatePct: 40,
    });
    expect(ret.tier).toBe('reteach');
    expect(ret.headline).toBe('Slow down with Rule Cards & Read Aloud, or check decoding patterns');
    expect(ret.links.map((l) => l.href)).toEqual(['packets-morphology.html', 'packets-cat.html']);

    // 5. Maze fluency tiering
    const mazeRet = tracker.recommendNextStep({
      strand: 'maze_fluency',
      items: 15,
      firstTry: 8,
      firstTryPct: 53,
      scaffoldRatePct: 0,
      mazeThreeErrors: true,
    });
    expect(mazeRet.tier).toBe('reteach');
    expect(mazeRet.links.map((l) => l.href)).toEqual(['packets-maze.html', 'packets-cat.html']);

    // 6. Empty strand
    const empty = tracker.recommendNextStep({ strand: 'maze_fluency', items: 0, sessions: 0 });
    expect(empty.tier).toBe('none');
  });

  it('summarizes sessions and Maze fluency while withholding a referral from an earlier incomplete starter', () => {
    const sessions = [
      {
        sessionId: 'pl-low-z1',
        title: '3-Strand Reading Placement Check',
        mode: 'practice',
        measure: 'hs_reading_placement',
        date: '2026-12-18',
        start: Date.parse('2026-12-18T10:00:00Z'),
        activeS: 540,
        items: [
          { itemId: 'pl-ws-1', activity: 'hs_placement_item', word: 'word_study_z1', correct: false, firstTry: false, attempted: true },
          { itemId: 'pl-ws-2', activity: 'hs_placement_item', word: 'word_study_z1', correct: false, firstTry: false, attempted: true },
          { itemId: 'pl-ws-3', activity: 'hs_placement_item', word: 'word_study_z1', correct: true, firstTry: true, attempted: true },
          { itemId: 'pl-gr-1', activity: 'hs_placement_item', word: 'grammar_z1', correct: true, firstTry: true, attempted: true },
          { itemId: 'pl-gr-2', activity: 'hs_placement_item', word: 'grammar_z2', correct: true, firstTry: true, attempted: true },
          { itemId: 'pl-cp-1', activity: 'hs_placement_item', word: 'comprehension_z1', correct: true, firstTry: true, attempted: true },
          { itemId: 'pl-cp-2', activity: 'hs_placement_item', word: 'comprehension_z3', correct: true, firstTry: true, attempted: true },
        ],
      },
      {
        sessionId: 'unit-playlist-w1',
        title: 'Week 1 Reading Unit Playlist',
        mode: 'practice',
        date: '2026-12-20',
        start: Date.parse('2026-12-20T14:00:00Z'),
        activeS: 720,
        items: [
          { itemId: 'm1', activity: 'morph_peel', word: 'preview', correct: true, firstTry: true, attempted: true, supports: '' },
          { itemId: 'm2', activity: 'morph_meaning', word: 'rebuild', correct: true, firstTry: true, attempted: true, supports: '' },
          { itemId: 'g1', activity: 'gram_spot', word: 'clause1', correct: true, firstTry: false, attempted: true, supports: 'rule_card_used:1' },
          { itemId: 'g2', activity: 'gram_choice', word: 'clause2', correct: true, firstTry: true, attempted: true, supports: '' },
          { itemId: 'c1', activity: 'comp_passage_item', word: 'central_idea', correct: true, firstTry: true, attempted: true, supports: '' },
          { itemId: 'c2', activity: 'comp_evidence_click', word: 'evidence', correct: true, firstTry: false, attempted: true, supports: 'lookback_used:1' },
        ],
      },
      {
        sessionId: 'maze-check-1',
        title: 'Maze Reading Fluency Form A',
        mode: 'probe',
        measure: 'maze_correct_3m',
        date: '2026-12-21',
        start: Date.parse('2026-12-21T15:00:00Z'),
        activeS: 180,
        score: { measure: 'maze_correct_3m', score: 18, unit: 'items_correct', itemsCorrect: 18, itemsAttempted: 20, elapsedS: 180 },
        mazeNet: { correct: 18, incorrect: 2, net: 16 },
        mazeCeiling: false,
        items: Array.from({ length: 20 }, (_, i) => ({
          itemId: 'mz-' + (i + 1),
          activity: 'maze_reading',
          word: 'blank_' + (i + 1),
          correct: i < 18,
          firstTry: i < 18,
          attempted: true,
          supports: '',
        })),
      },
    ];

    const summary = tracker.summarizeSessions(sessions);
    expect(summary.snapshot.sessionCount).toBe(3);
    expect(summary.snapshot.distinctDays).toBe(3);
    expect(summary.snapshot.totalActiveSeconds).toBe(540 + 720 + 180);
    expect(summary.snapshot.totalMinutes).toBe(24);
    expect(summary.snapshot.placement).toBeTruthy();
    expect(summary.snapshot.placement.catNudge).toBe(false);
    expect(summary.snapshot.placement.strands.word_study.track).toBe('bridge');
    expect(summary.snapshot.placement.strands.comprehension.track).toBe('advanced');

    expect(summary.byStrand.word_study_morphology.firstTryPct).toBe(100);
    expect(summary.byStrand.word_study_morphology.recommendation.tier).toBe('advance');
    expect(summary.byStrand.grammar_syntax.firstTryPct).toBe(50);
    expect(summary.byStrand.grammar_syntax.ruleCardCount).toBe(1);
    expect(summary.byStrand.grammar_syntax.recommendation.tier).toBe('reteach');
    expect(summary.byStrand.comprehension_strategy.lookbackCount).toBe(1);
    expect(summary.byStrand.maze_fluency.firstTryPct).toBe(90);
    expect(summary.byStrand.maze_fluency.latestMazeScore).toBe(18);
    expect(summary.byStrand.maze_fluency.latestMazeNet).toBe(16);
    expect(summary.byStrand.maze_fluency.recommendation.tier).toBe('advance');

    // Compact round-trip keeps identical analytics
    const compacted = sessions.map((s) => tracker.compactSession(s));
    const roundTrip = tracker.summarizeSessions(JSON.parse(JSON.stringify(compacted)));
    expect(roundTrip.snapshot.totalMinutes).toBe(summary.snapshot.totalMinutes);
    expect(roundTrip.snapshot.placement.catNudge).toBe(false);
    expect(roundTrip.byStrand.maze_fluency.latestMazeScore).toBe(18);

    // Plain-text summary is clean and grade-label-free
    const txt = tracker.buildPlainTextSummary(summary);
    expect(txt).toContain('My Reading Progress Summary');
    expect(txt).toContain('Choose with a teacher');
    expect(txt).not.toContain('packets-cat.html');
    expect(txt).toContain('Maze Reading Fluency: 90% first-try');
    expect(txt).not.toMatch(GRADE_LABEL);
    expect(txt).not.toContain('!');
  });
});

describe('My Reading Progress — JSDOM end-to-end flow with real AlloWordSoundsTakeHome.resultsCsv files', () => {
  function bootDom(existingStorage = null) {
    const dom = new JSDOM(read('packets-my-progress.html'), {
      url: 'https://packets.test/packets-my-progress.html',
      runScripts: 'outside-only',
    });
    const w = dom.window;
    const d = w.document;
    // Keep dated fixtures independent of when this test runs.
    const DateClass = w.Date;
    w.Date = class extends DateClass {
      constructor(...args) { super(...(args.length ? args : [2026, 11, 21, 15, 0])); }
    };
    if (existingStorage) {
      w.localStorage.setItem(tracker.STORAGE_KEY, existingStorage);
    }
    for (const sc of d.querySelectorAll('script[src]')) {
      w.eval(read(sc.getAttribute('src')));
    }
    d.dispatchEvent(new w.Event('DOMContentLoaded'));
    return { dom, w, d };
  }

  it('shows the same scored, independent answers in the math snapshot and the detailed report', async () => {
    const { w, d } = bootDom();
    try {
      const text = JSON.stringify({
        kind: 'alloflow-math-pathway-backpack', learnerCode: 'Cedar15', currentStep: 20,
        attemptHistory: [
          { firstSeq: 1, step: 18, correct: false },
          { firstSeq: 1, step: 18, correct: true, supports: ['hint_1'] },
          { step: 19, correct: true, supports: ['listen_requested'] },
          { step: 20, correct: true, firstTry: true, supports: ['plot_target'] },
          { step: 20, attempted: false, correct: false },
          { step: 20, scored: false, correct: true }
        ]
      });
      const ctl = w.AlloPacketMyProgress._controller;
      expect((await ctl.handleFiles([{ name: 'math.json', text: async () => text }])).added).toBe(1);
      expect(d.getElementById('math-pathway-snapshot').textContent).toMatch(/1 of 3 correct without help on the first try \(33%\)/);
      expect(d.getElementById('math-pathway-banner').textContent).toContain('33%');
      expect(d.getElementById('math-pathway-snapshot').textContent).toContain('Step 20 of 20');
    } finally { w.close(); }
  });

  it('keeps completed stories and saved reading steps distinct from answers', () => {
    const reading = { kind: 'alloflow-reading-pathway-backpack', learnerCode: 'Oak', currentStep: 8 };
    const saved = (raw) => tracker.normalizeDroppedBackpack(raw, 'local.json').session;
    const empty = tracker.summarizeSessions([saved(reading)]);
    expect(empty.guidedPathway.items).toBe(0);
    expect(tracker.buildPlainTextSummary(empty)).not.toMatch(/0 of 0/);
    const completed = saved({
      kind: 'alloflow-story-trail-cottage-save',
      cottage: { day: 5, learnerCode: 'Oak', completedStories: ['one', 'two', 'three'] }
    });
    const progress = tracker.summarizeSessions([completed]);
    expect(progress.storyTrails[0]).toMatchObject({ attempted: 0, firstTry: 0, completedStories: 3, step: 0 });
    expect(progress.history[0].firstTryPct).toBeNull();
    expect(tracker.buildPlainTextSummary(progress)).toContain('3 stories completed');
    reading.attemptHistory = [
      { correct: true, supports: ['clue_requested'] }, { correct: true, supports: ['listen_requested'] },
      { correct: true, tries: 2 }, { correct: false, attempted: false }, { correct: true, scored: false }, { step: 8 }
    ];
    const measured = tracker.summarizeSessions([saved(reading)]);
    expect(measured.guidedPathway).toMatchObject({ items: 3, correct: 3, firstTry: 1, guidedCorrect: 1, listenRequests: 1 });
  });

  it('keeps practice-only typing out of speed comparisons through a Backpack round trip', async () => {
    const { w, d } = bootDom();
    const ctl = w.AlloPacketMyProgress._controller;
    const drill = { date: '2026-12-21T11:00:00Z', wpm: 212, accuracyPct: 95, durationSec: 8, metricComparable: false };
    try {
      const json = JSON.stringify(tracker.buildUnifiedStudentBackpack([], 45, {
        learner: 'River3', typingSessions: [drill],
      }));
      const student = tracker.parseProgressSnapshot(json).sessions;
      const teacher = (await reader.read(json)).sessions;
      for (const [record] of [student, teacher]) {
        expect(record.typingMetrics.metricComparable).toBe(false);
        expect(record.title).not.toContain('212');
      }
      expect(teacher[0].items[0].practice).toBe(true);
      expect((await ctl.handleFiles([{ name: 'practice.json', text: async () => json }])).added).toBe(1);
      const banner = d.getElementById('typing-pathway-banner');
      expect(banner.textContent).toContain('practice only');
      expect(banner.textContent).toContain('95% accuracy');
      expect(banner.textContent).not.toContain('Average');
      expect(d.querySelector('#history-host [data-label="Strand"]').textContent).toContain('95% accuracy · Practice only');
      expect(d.querySelector('#history-host [data-label="First-try %"]').textContent).toBe('\u2014');
      expect(banner.textContent).not.toContain('WPM');
      expect(d.getElementById('dashboard-sub').textContent).not.toContain('WPM');
      expect(d.getElementById('goal-milestones-grid').hidden).toBe(true);
    } finally { w.close(); }
  });

  it('keeps typing separate from reading time and counts a relayed drill once', async () => {
    const { w, d } = bootDom();
    const ctl = w.AlloPacketMyProgress._controller;
    const drill = { date: '2026-12-21T10:20:12.250Z', drillId: 'lesson', drillName: 'Home Row',
      wpm: 24, accuracyPct: 96, durationSec: 75, charsTyped: 150, errors: 6 };
    const typing = { kind: 'alloflow-typing-practice-result', schemaVersion: 1,
      learner: 'River3', masteryLevel: 0, tierLabel: 'Home Row', sessions: [drill] };
    const file = obj => ({ name: 'practice.json', text: async () => JSON.stringify(obj) });
    try {
      w.localStorage.setItem('alloflow-packets-typing-state/1', JSON.stringify({
        studentName: 'Other', sessions: [{ ...drill, wpm: 83 }],
      }));
      w.localStorage.setItem('alloflow-packets-stem/cer::graphCalc::default', JSON.stringify({ claim: 'Other work' }));
      expect((await ctl.handleFiles([file(typing)])).added).toBe(1);
      const banner = d.getElementById('typing-pathway-banner');
      expect(banner.textContent).toContain('1 session · Latest 24 WPM · Best 24 WPM · Average 96%');
      expect(banner.querySelector('a').hash).toBe('#zen=1&student=River3');
      expect(d.getElementById('dashboard-sub').textContent).toContain('1 typing session');
      expect(d.getElementById('history-host').textContent).toContain('Typing practice');
      expect(d.querySelector('#history-host [data-label="Strand"]').textContent).toContain('96% accuracy');
      expect(d.querySelector('#history-host [data-label="First-try %"]').textContent).toBe('\u2014');
      expect(d.getElementById('stem-labs-banner').textContent).not.toContain('Other work');
      expect(d.getElementById('goal-milestones-grid').hidden).toBe(true);
      expect(d.getElementById('launchpad-section').hidden).toBe(true);
      expect(ctl.getLastSummary().snapshot.totalActiveSeconds).toBe(0);
      expect((await ctl.handleFiles([file({ ...typing, learner: 'Other' })])).added).toBe(0);
      const bp = tracker.buildUnifiedStudentBackpack(ctl.getSessions(), 45, {
        learner: 'River3', typingSessions: [drill, { ...drill, date: '2026-12-21T11:00:00Z', durationSec: 8 }],
      });
      const json = JSON.stringify(bp);
      const student = tracker.parseProgressSnapshot(json).sessions;
      const teacher = (await reader.read(json)).sessions;
      for (const sessions of [student, teacher]) {
        expect(sessions).toHaveLength(2);
        expect(sessions.map(s => s.durationS).sort((a, b) => a - b)).toEqual([8, 75]);
        expect(sessions.map(s => s.typingMetrics.wpm)).toEqual([24, 24]);
      }
      const reading = buildResultObj({ sessionId: 'read1', packetId: 'reading', title: 'Reading',
        startedLocal: '2026-12-21T10:30:00', activeMs: 60000,
        items: [{ n: 1, activity: 'morph_peel', itemId: 'mp1', responses: ['try'], attempts: 1, done: true }] });
      expect((await ctl.handleFiles([file({ ...reading, learner: 'River3', learnerName: 'River3' })])).added).toBe(1);
      expect(ctl.getLastSummary().snapshot.totalActiveSeconds).toBe(60);
      expect(d.getElementById('goal-milestones-grid').hidden).toBe(false);
      expect(d.getElementById('launchpad-section').hidden).toBe(false);
      expect(banner.hidden).toBe(false);
      d.getElementById('erase-progress').click();
      expect(d.getElementById('dashboard').hidden).toBe(true);
      expect((await ctl.handleFiles([file(typing)])).added).toBe(1);
      expect(banner.textContent).toContain('Latest 24 WPM');
    } finally { w.close(); }
  });

  it('keeps original tries, clues, listening and extra Story Trail practice distinct in every return format', async () => {
    const { w, d } = bootDom();
    const file = (name, body) => ({ name, size: body.length, text: async () => body });
    const story = buildResultObj({
      sessionId: 'trail-42', packetId: 'story-trail-phonics-42', title: 'Clues at the shore',
      durationMs: 180000, activeMs: 0,
      items: ['ship', 'shop', 'chip', 'ship'].map((word, i) => ({
        n: i + 1, itemId: 'plank_build-' + i, activity: 'plank_build', word, target: word,
        responses: i ? [word] : ['chip', word], attempts: i ? 1 : 2, firstTry: i !== 0,
        correct: true, done: true, ms: 0,
        supports: [{}, { hint: 1 }, { audio: 1 }, { firmUp: 1 }][i],
      })),
    });
    story.player = 'alloflow-story-trail/1';
    story.trailMeta = { step: '4' };
    const csv = sealCsv(story);
    const mailbox = JSON.stringify({
      kind: 'alloflow-take-home-submission',
      takeHomeResult: { ...story, packet: { ...story.packet, id: 'PK-ROOM-42' } },
    });
    const direct = JSON.stringify(story);
    const bundle = JSON.stringify(reader.makeBundle({ sessions: (await reader.read(direct)).sessions }));
    try {
      for (const source of [direct, csv, mailbox, bundle]) {
        const parsed = await reader.read(source);
        expect(parsed.ok).toBe(true);
        const sessions = parsed.bundle ? parsed.bundle.sessions : parsed.sessions;
        expect(sessions[0].summary.storyTrail).toMatchObject({
          subject: 'phonics', attempted: 3, firstTry: 2, independent: 1, reviewed: 1, reviewRight: 1,
          target: 'ship', withHelp: 1, audio: 1,
        });
        if (source !== csv) expect(sessions[0].summary.storyTrail.step).toBe(4);
        expect(tracker.summarizeSessions(sessions).snapshot.totalActiveSeconds).toBe(0);
      }
      const dropped = await w.AlloPacketMyProgress._controller.handleFiles([
        file('story.json', direct), file('copy.csv', csv), file('portfolio.json', bundle), file('turn-in.json', mailbox),
      ]);
      expect(dropped).toEqual({ added: 1, duplicates: 3, skipped: 0 });
      const card = d.getElementById('story-progress');
      expect(card.hidden).toBe(false);
      expect(card.textContent).toContain('2 of 3 right on the first try');
      expect(card.textContent).toContain('1 of those without a clue or model');
      expect(card.textContent).toContain('1 of 1 right, counted separately');
      expect(card.querySelector('a').href).toContain('packets-pathway.html#step=4&zen=1&student=RiverFox4');
    } finally { w.close(); }
  });

  it('maps distinct weeks from CSV and JSON, follows the requested school level and refuses a group file', async () => {
    const { w, d } = bootDom();
    const ctl = w.AlloPacketMyProgress._controller;
    const file = (name, body) => ({ name, size: body.length, text: async () => body });
    const week = (n, id, band = 'ms') => buildResultObj({
      sessionId: id, packetId: 'oer_' + band + '_t2_w' + n,
      title: 'Reading Practice: Builder Week ' + n, durationMs: 10000,
      items: [{ n: 1, itemId: 'g1', activity: 'gram_spot', target: 'Subject', responses: ['Subject'],
        attempts: 1, firstTry: true, correct: true, done: true, ms: 10000 }],
    });
    try {
      const a = week(1, 'original');
      const b = week(2, 'someone-else');
      b.learner = b.learnerName = 'SecondReader';
      const dropped = await ctl.handleFiles([
        file('first.csv', sealCsv(a)), file('first.json', JSON.stringify(a)),
        file('again.json', JSON.stringify(week(1, 'again'))),
        file('third.json', JSON.stringify(week(3, 'third'))),
        file('group.json', JSON.stringify({ kind: 'alloflow-kiosk-station-bundle', domain: 'reading', sessions: [a, b] })),
      ]);
      expect(dropped).toEqual({ added: 3, duplicates: 1, skipped: 1 });
      const map = '[data-level-map-strand="grammar_syntax"] ';
      expect(d.querySelectorAll(map + '.is-done')).toHaveLength(2);
      expect(d.querySelector(map + '.is-now').getAttribute('data-level-week')).toBe('2');
      expect(d.querySelector(map + '.is-now').href).toContain('path_68_reading&auto=week&week=2&track=builder');
      expect(d.querySelector(map + '[data-level-week="3"]').href).toContain('path_68_reading&auto=week&week=3&track=builder');
      d.querySelector('[data-band-pick="hs"]').click();
      expect(d.querySelectorAll(map + '.is-done')).toHaveLength(0);
      await ctl.handleFiles([file('high.csv', sealCsv(week(1, 'high', 'hs')))]);
      expect(d.querySelectorAll(map + '.is-done')).toHaveLength(1);
      expect(d.querySelector(map + '.is-now').href).toContain('path_912_reading&auto=week&week=2');
      expect(ctl.getSessions().map(s => s.learner)).not.toContain('SecondReader');
    } finally { w.close(); }
  });

  it('holds affected saved answers on reload and keeps the current route, rule and version', () => {
    const base = { sessionId: 'old', learner: 'R2', packetId: 'oer_ms_t1_w8', title: 'Route', date: '2026-12-19',
      summary: { attempted: 1, firstTryPct: 100, accuracyPct: 100 }, activeS: 1200, dateFromFile: true,
      items: [{ itemId: 's3-nb_q2', activity: 'comp_evidence_click', attempted: true, correct: true, firstTry: true }] };
    const step = { sessionId: 'step', learner: 'R2', packetId: 'pathway-step-3', packetVersion: 'v2-offline-school',
      date: '2026-12-18', items: [{ itemId: 'a', activity: 'pathway_step', attempted: true, correct: false }],
      pathwayEvidence: { rule: 'coverage-2', route: 'offline', coverage: [] } };
    const current = tracker.compactSession({ ...base, sessionId: 'current', packetVersion: 'r2-aa22' });
    expect(current.readingReview).toBeUndefined();
    expect(current.items[0].practice).toBe(false);
    const old = { version: 1, sessions: [base, step] };
    const { w, d } = bootDom(JSON.stringify(old));
    try {
      const ctl = w.AlloPacketMyProgress._controller;
      const rechecked = ctl.getSessions();
      expect(rechecked[0].items[0]).toMatchObject({ correct: true, practice: true, provisional: true });
      expect(ctl.getLastSummary().byStrand.comprehension_strategy.items).toBe(0);
      expect(ctl.getLastSummary().snapshot.weekly.undated).toBe(1);
      expect(d.querySelector('[data-session-row="old"]').textContent).toContain('Earlier evidence key');
      expect(d.querySelector('[data-session-row="old"]').textContent).not.toContain('100%');
      expect(d.querySelector('[data-session-row="step"]').textContent).toContain('School coverage');
      const text = w.AlloPacketMyProgress.buildPlainTextSummary(ctl.getLastSummary());
      expect(text).toContain('nb_q2');
      expect(text).toContain('v2-offline-school');
      expect(text).toContain('coverage-2');
      const after = JSON.parse(JSON.stringify(rechecked.concat(current))).map(tracker.compactSession);
      expect(after[0].items[0].practice).toBe(true);
      expect(after[1].pathwayEvidence.rule).toBe('coverage-2');
      expect(after[2].items[0].practice).toBe(false);
    } finally { w.close(); }
  });

  it('erases the last saved row, clears written work, and cancels an unfinished import on a shared device', async () => {
    const s = { sessionId: 'writing', learner: 'R2', title: 'Fictional title', date: '2026-12-20',
      items: [{ itemId: 'q', activity: 'comp_reflect', practice: true, attempted: true, responses: ['Sample blue feather'] }] };
    const { w, d } = bootDom(JSON.stringify({ version: 1, sessions: [s] }));
    try {
      const ctl = w.AlloPacketMyProgress._controller;
      expect(d.getElementById('dashboard').textContent).toContain('Sample blue feather');
      d.getElementById('cert-name').value = 'RiverFox';
      d.querySelector('[data-session-row="writing"] button.row-remove').click();
      expect(w.localStorage.getItem(tracker.STORAGE_KEY)).toBeNull();
      expect(d.getElementById('dashboard').textContent).not.toMatch(/Sample blue feather|Fictional title/);
      expect(d.getElementById('cert-name').value).toBe('');
      expect(d.getElementById('remember-progress').checked).toBe(false);
      const result = buildResultObj({ sessionId: 'test', packetId: 'reading', title: 'In progress',
        startedLocal: '2026-12-21T10:30:00', activeMs: 60000,
        items: [{ n: 1, activity: 'morph_peel', itemId: 'mp1', responses: ['try'], attempts: 1, done: true }] });
      let unlock;
      const hold = new Promise(resolve => { unlock = resolve; });
      const pending = ctl.handleFiles([{ name: 'wait.json', text: () => hold }]);
      d.getElementById('erase-progress').click();
      unlock(JSON.stringify(result));
      expect((await pending).added).toBe(0);
      expect(ctl.getSessions()).toHaveLength(0);
      expect(d.getElementById('dashboard').hidden).toBe(true);
      const a = { ...result, learner: 'R3', learnerName: 'R3', sessionId: 'new' };
      const anon = { ...result, learner: '', learnerName: '', sessionId: 'blank' };
      const incoming = await ctl.handleFiles([a, anon].map(data => ({ name: 'next.json', text: async () => JSON.stringify(data) })));
      expect(incoming).toMatchObject({ added: 1, skipped: 1 });
      expect(ctl.getSessions().map(s => s.learner)).toEqual(['R3']);
      expect(w.localStorage.getItem(tracker.STORAGE_KEY)).toBeNull();
    } finally { w.close(); }
  });

  it('aligns the practice pack with the hint-aware suggestion for the same strand', () => {
    const items = [{ activity: 'gram_choice', itemId: '1', correct: true, firstTry: true, supports: 'hint:1' }];
    const sum = tracker.summarizeSessions([{ sessionId: 'hints', date: '2026-12-21', items }]);
    expect(sum.byStrand.grammar_syntax.recommendation.tier).toBe('parallel');
    expect(tracker.selectAdaptivePackTargets(sum).gramTier).toBe('builder');
  });

  it('counts only a strand with an attempted scored task, keeps wrong answers and stops at week 12', () => {
    const rows = Array.from({ length: 12 }, (_, i) => ({
      sessionId: 'attempt-' + i, packetId: 'oer_ms_t1_w' + (i + 1),
      items: [
        { activity: 'gram_spot', attempted: true, correct: false, firstTry: false },
        { activity: 'morph_peel', practice: true, firstTry: true },
        { activity: 'comp_reflect', responses: ['One clue I found.'] },
      ],
    }));
    const strands = tracker.summarizeSessions(rows).byStrand;
    expect(tracker.weeklyPlan(strands.grammar_syntax, 'ms')).toMatchObject({ recorded: 12, next: null });
    expect(tracker.weeklyPlan(strands.grammar_syntax, 'hs').next).toBe(1);
    expect(tracker.weeklyPlan(strands.word_study_morphology, 'ms').next).toBe(1);
    expect(tracker.weeklyPlan(strands.comprehension_strategy, 'ms').next).toBe(1);
  });

  it('loads real CSV outputs for Morphology, Comprehension, Grammar, and Placement Check, renders 3-strand bars, enforces opt-in localStorage, and erases cleanly', async () => {
    const morphCsv = sealCsv(buildResultObj({
      sessionId: 'e2e-morph-1',
      packetId: 'morph-prefixes-w1',
      title: 'Academic Prefixes Set 1',
      startedLocal: '2026-12-19T09:00:00-05:00',
      finishedLocal: '2026-12-19T09:10:00-05:00',
      durationMs: 600000,
      activeMs: 540000,
      activityTitles: { morph_peel: 'Morpheme Peel', morph_meaning: 'Meaning from Parts' },
      items: [
        { n: 1, itemId: 'mp-1', activity: 'morph_peel', word: 'preview', target: 'pre-view', responses: ['pre-view'], attempts: 1, firstTry: true, correct: true, done: true, ms: 5000, supports: {}, practice: null, flag: '' },
        { n: 2, itemId: 'mp-2', activity: 'morph_peel', word: 'rebuild', target: 're-build', responses: ['re-build'], attempts: 1, firstTry: true, correct: true, done: true, ms: 4800, supports: {}, practice: null, flag: '' },
        { n: 3, itemId: 'mm-1', activity: 'morph_meaning', word: 'contradict', target: 'say against', responses: ['say against'], attempts: 1, firstTry: true, correct: true, done: true, ms: 6000, supports: {}, practice: null, flag: '' },
        { n: 4, itemId: 'mm-2', activity: 'morph_meaning', word: 'transport', target: 'carry across', responses: ['carry across'], attempts: 1, firstTry: true, correct: true, done: true, ms: 5200, supports: {}, practice: null, flag: '' },
        { n: 5, itemId: 'mm-3', activity: 'morph_meaning', word: 'predict', target: 'say before', responses: ['say before'], attempts: 1, firstTry: true, correct: true, done: true, ms: 4900, supports: {}, practice: null, flag: '' },
        { n: 6, itemId: 'mm-4', activity: 'morph_meaning', word: 'inspect', target: 'look inside', responses: ['look inside'], attempts: 1, firstTry: true, correct: true, done: true, ms: 5100, supports: {}, practice: null, flag: '' },
      ],
    }));

    const compCsv = sealCsv(buildResultObj({
      sessionId: 'e2e-comp-1',
      packetId: 'comp-solar-microgrid',
      title: 'Solar Microgrids Guided Comprehension',
      startedLocal: '2026-12-20T10:00:00-05:00',
      finishedLocal: '2026-12-20T10:12:00-05:00',
      durationMs: 720000,
      activeMs: 660000,
      activityTitles: { comp_passage_item: 'Guided Comprehension', comp_evidence_click: 'Evidence Spotlight' },
      items: [
        { n: 1, itemId: 'cp-1', activity: 'comp_passage_item', word: 'central_idea', target: 'A', responses: ['A'], attempts: 1, firstTry: true, correct: true, done: true, ms: 8000, supports: {}, practice: null, flag: '' },
        { n: 2, itemId: 'cp-2', activity: 'comp_passage_item', word: 'inference', target: 'B', responses: ['B'], attempts: 1, firstTry: true, correct: true, done: true, ms: 9000, supports: {}, practice: null, flag: '' },
        { n: 3, itemId: 'cp-3', activity: 'comp_evidence_click', word: 'evidence_p2', target: '1-2', responses: ['1-2'], attempts: 1, firstTry: true, correct: true, done: true, ms: 7500, supports: {}, practice: null, flag: '' },
        { n: 4, itemId: 'cp-4', activity: 'comp_passage_item', word: 'vocab_context', target: 'C', responses: ['A', 'C'], attempts: 2, firstTry: false, correct: true, done: true, ms: 12000, supports: { lookback_used: 1 }, practice: null, flag: '' },
      ],
    }));

    const gramCsv = sealCsv(buildResultObj({
      sessionId: 'e2e-gram-1',
      packetId: 'gram-clauses-w1',
      title: 'Clause Combining & Commas',
      startedLocal: '2026-12-21T11:00:00-05:00',
      finishedLocal: '2026-12-21T11:09:00-05:00',
      durationMs: 540000,
      activeMs: 480000,
      activityTitles: { gram_spot: 'Spot the Structure', gram_choice: 'Choose the Edit' },
      items: [
        { n: 1, itemId: 'gr-1', activity: 'gram_spot', word: 'comma_splice_1', target: '1|but', responses: ['1|but'], attempts: 1, firstTry: true, correct: true, done: true, ms: 7000, supports: {}, practice: null, flag: '' },
        { n: 2, itemId: 'gr-2', activity: 'gram_spot', word: 'comma_splice_2', target: '2|so', responses: ['1|and', '2|so'], attempts: 2, firstTry: false, correct: true, done: true, ms: 11000, supports: { rule_card_used: 1 }, practice: null, flag: '' },
        { n: 3, itemId: 'gr-3', activity: 'gram_choice', word: 'subordinate_1', target: 'A', responses: ['B', 'C'], attempts: 2, firstTry: false, correct: false, done: true, ms: 13000, supports: { rule_card_used: 1 }, practice: null, flag: '' },
        { n: 4, itemId: 'gr-4', activity: 'gram_choice', word: 'appositive_1', target: 'D', responses: ['A', 'D'], attempts: 2, firstTry: false, correct: true, done: true, ms: 10000, supports: { rule_card_used: 1 }, practice: null, flag: '' },
      ],
    }));

    const placeCsv = sealCsv(buildResultObj({
      sessionId: 'e2e-place-1',
      packetId: 'hs-reading-placement-v1',
      title: '3-Strand Reading Placement Check',
      measure: 'hs_reading_placement',
      startedLocal: '2026-12-18T08:30:00-05:00',
      finishedLocal: '2026-12-18T08:40:00-05:00',
      durationMs: 600000,
      activeMs: 600000,
      activityTitles: { hs_placement_item: 'Reading Placement Item' },
      items: [
        { n: 1, itemId: 'pl-ws-1', activity: 'hs_placement_item', word: 'word_study_z1', target: 'A', responses: ['B'], attempts: 1, firstTry: false, correct: false, done: true, ms: 5000, supports: {}, practice: null, flag: '' },
        { n: 2, itemId: 'pl-ws-2', activity: 'hs_placement_item', word: 'word_study_z1', target: 'A', responses: ['B'], attempts: 1, firstTry: false, correct: false, done: true, ms: 5000, supports: {}, practice: null, flag: '' },
        { n: 3, itemId: 'pl-ws-3', activity: 'hs_placement_item', word: 'word_study_z1', target: 'A', responses: ['A'], attempts: 1, firstTry: true, correct: true, done: true, ms: 5000, supports: {}, practice: null, flag: '' },
        { n: 4, itemId: 'pl-gr-1', activity: 'hs_placement_item', word: 'grammar_z1', target: 'A', responses: ['A'], attempts: 1, firstTry: true, correct: true, done: true, ms: 5000, supports: {}, practice: null, flag: '' },
        { n: 5, itemId: 'pl-gr-2', activity: 'hs_placement_item', word: 'grammar_z2', target: 'A', responses: ['A'], attempts: 1, firstTry: true, correct: true, done: true, ms: 5000, supports: {}, practice: null, flag: '' },
        { n: 6, itemId: 'pl-cp-1', activity: 'hs_placement_item', word: 'comprehension_z1', target: 'A', responses: ['A'], attempts: 1, firstTry: true, correct: true, done: true, ms: 5000, supports: {}, practice: null, flag: '' },
        { n: 7, itemId: 'pl-cp-2', activity: 'hs_placement_item', word: 'comprehension_z3', target: 'A', responses: ['A'], attempts: 1, firstTry: true, correct: true, done: true, ms: 5000, supports: {}, practice: null, flag: '' },
      ],
    }));

    // Verify all 4 real CSVs parse cleanly with packets_runtime/packets_results_reader.js directly
    for (const [label, csv] of [['morph', morphCsv], ['comp', compCsv], ['gram', gramCsv], ['place', placeCsv]]) {
      const check = await reader.read(csv, { name: label + '.csv' });
      expect(check.ok, label).toBe(true);
    }

    const { w, d } = bootDom();

    // packets-page.js ran: title prefixed and CSP rule displayed
    expect(d.title).toBe('AlloFlow Packets: My progress');
    expect(d.querySelector('[data-show-rule]')?.textContent).toBe(EXPECTED_CSP);

    // Privacy default: checkbox OFF, nothing in localStorage, dashboard hidden
    const rememberBox = d.getElementById('remember-progress');
    expect(rememberBox.checked).toBe(false);
    expect(w.localStorage.getItem(tracker.STORAGE_KEY)).toBeNull();
    expect(d.getElementById('dashboard').hidden).toBe(true);

    // Load the 4 real CSV files through the controller (matching file-drop / file-picker path)
    const makeFile = (text, name) => ({
      name,
      size: text.length,
      lastModified: Date.parse('2026-12-21T12:00:00Z'),
      text: () => Promise.resolve(text),
    });
    const res = await w.AlloPacketMyProgress._controller.handleFiles([
      makeFile(morphCsv, 'morph.csv'),
      makeFile(compCsv, 'comp.csv'),
      makeFile(gramCsv, 'gram.csv'),
      makeFile(placeCsv, 'place.csv'),
    ]);
    expect(res.added).toBe(4);
    expect(res.skipped).toBe(0);

    // Dashboard visible, empty guide hidden
    expect(d.getElementById('dashboard').hidden).toBe(false);
    expect(d.getElementById('empty-guide').hidden).toBe(true);

    // Snapshot bar retains four sessions and 38 active minutes. Earlier forms cannot assign a next check.
    const snapText = d.getElementById('snapshot-bar').textContent;
    expect(snapText).toContain('4');
    expect(snapText).toContain('38 min');
    expect(d.querySelector('#snapshot-bar a[href="packets-cat.html"]')).toBeNull();

    // Keep the historical count. Avoid routing a student from a legacy score.
    const placeBanner = d.getElementById('placement-banner');
    expect(placeBanner.hidden).toBe(false);
    expect(placeBanner.textContent).toContain('Choose with a teacher');
    expect(placeBanner.querySelector('[data-cat-nudge="1"]')).toBeNull();
    expect(placeBanner.querySelector('a[href="packets-cat.html"]')).toBeNull();

    // All 3 reading strands + Maze card rendered with role="progressbar" and zero grade labels
    const cards = [...d.querySelectorAll('[data-strand-card]')];
    expect(cards).toHaveLength(4);

    const morphCard = d.querySelector('[data-strand-card="word_study_morphology"]');
    expect(morphCard.getAttribute('data-tier')).toBe('advance');
    const morphBar = morphCard.querySelector('[role="progressbar"]');
    expect(morphBar.getAttribute('aria-valuenow')).toBe('100');
    expect(morphBar.getAttribute('aria-valuemin')).toBe('0');
    expect(morphBar.getAttribute('aria-valuemax')).toBe('100');
    expect(morphCard.querySelector('a[href="packets-packs.html#path=path_912_reading"]')).toBeTruthy();
    expect(morphCard.querySelector('a[href="packets-packs.html#path=path_68_reading"]')).toBeTruthy();

    const compCard = d.querySelector('[data-strand-card="comprehension_strategy"]');
    expect(compCard.getAttribute('data-tier')).toBe('parallel');
    expect(compCard.querySelector('[role="progressbar"]').getAttribute('aria-valuenow')).toBe('75');
    expect(compCard.textContent).toContain('25% of items');
    expect(compCard.querySelector('a[href="packets-comprehension.html"]')).toBeTruthy();

    const gramCard = d.querySelector('[data-strand-card="grammar_syntax"]');
    expect(gramCard.getAttribute('data-tier')).toBe('reteach');
    expect(gramCard.querySelector('[role="progressbar"]').getAttribute('aria-valuenow')).toBe('25');
    expect(gramCard.textContent).toContain('75% of items');
    expect(gramCard.querySelector('a[href="packets-grammar.html"]')).toBeTruthy();
    expect(gramCard.querySelector('a[href="packets-cat.html"]')).toBeTruthy();

    for (const card of cards) {
      expect(card.textContent).not.toMatch(GRADE_LABEL);
      expect(card.textContent).not.toContain('!');
      expect(card.textContent).not.toMatch(JUDGING);
    }

    // Session history table shows all 4 rows with Remove buttons
    expect(d.querySelectorAll('[data-session-row]')).toHaveLength(4);

    // Opt-in localStorage: STILL NULL because checkbox is NOT checked yet
    expect(w.localStorage.getItem(tracker.STORAGE_KEY)).toBeNull();

    // Check "Remember my progress on this device" -> persists compact summaries
    rememberBox.checked = true;
    rememberBox.dispatchEvent(new w.Event('change'));
    const savedRaw = w.localStorage.getItem(tracker.STORAGE_KEY);
    expect(savedRaw).toBeTruthy();
    const savedParsed = JSON.parse(savedRaw);
    expect(savedParsed.sessions).toHaveLength(4);

    // Copy plain-text summary renders fallback textarea when clipboard API is absent
    d.getElementById('copy-summary').click();
    const copyBox = d.getElementById('copy-box');
    expect(copyBox.hidden).toBe(false);
    expect(copyBox.querySelector('textarea')?.value).toContain('Word Study & Morphology: 100% first-try');

    // Fresh page load restores from localStorage with rememberBox checked
    const second = bootDom(savedRaw);
    expect(second.d.getElementById('remember-progress').checked).toBe(true);
    expect(second.d.getElementById('dashboard').hidden).toBe(false);
    expect(second.d.querySelectorAll('[data-session-row]')).toHaveLength(4);

    // Click "Erase saved progress from this device" -> clears localStorage, unchecks box, hides dashboard
    second.d.getElementById('erase-progress').click();
    expect(second.w.localStorage.getItem(tracker.STORAGE_KEY)).toBeNull();
    expect(second.d.getElementById('remember-progress').checked).toBe(false);
    expect(second.d.getElementById('dashboard').hidden).toBe(true);
    expect(second.d.getElementById('empty-guide').hidden).toBe(false);
    expect(second.d.getElementById('privacy-said').textContent).toContain('erased');

    second.w.close();
    w.close();
  });

  it('handles JSON results (including Maze fluency), duplicate skips, bad file notices, row removal, uncheck privacy toggle, and clipboard copy', async () => {
    const mazeJsonObj = buildResultObj({
      sessionId: 'e2e-maze-json-1',
      packetId: 'maze-oceans-a',
      title: 'Maze Reading: Deep Ocean Vents',
      mode: 'check',
      measure: 'maze_correct_3m',
      startedLocal: '2026-12-21T14:00:00-05:00',
      finishedLocal: '2026-12-21T14:03:00-05:00',
      durationMs: 180000,
      activeMs: 180000,
      activityTitles: { maze_reading: 'Maze Reading' },
      score: {
        measure: 'maze_correct_3m',
        score: 9,
        scoreUnit: 'items_correct',
        itemsCorrect: 9,
        itemsAttempted: 10,
        timeLimitS: 180,
        elapsedS: 180,
        completion: 'complete',
        attempt: 1,
        flags: [],
      },
      items: Array.from({ length: 10 }, (_, i) => ({
        n: i + 1,
        itemId: 'mz-' + (i + 1),
        activity: 'maze_reading',
        word: 'blank-' + (i + 1),
        target: 'correct',
        responses: [i < 9 ? 'correct' : 'wrong'],
        attempts: 1,
        firstTry: i < 9,
        correct: i < 9,
        done: true,
        ms: 12000,
        supports: {},
        practice: null,
        flag: '',
      })),
    });
    const mazeJsonText = JSON.stringify(mazeJsonObj);

    // Placement check with HIGH Word Study Zone 1 (>= 60%) should NOT trigger catNudge
    const highPlaceCsv = sealCsv(buildResultObj({
      sessionId: 'e2e-place-high',
      packetId: 'hs-reading-placement-v1',
      title: '3-Strand Reading Placement Check',
      measure: 'hs_reading_placement',
      startedLocal: '2026-12-22T09:00:00-05:00',
      finishedLocal: '2026-12-22T09:09:00-05:00',
      durationMs: 540000,
      activeMs: 540000,
      activityTitles: { hs_placement_item: 'Reading Placement Item' },
      items: [
        { n: 1, itemId: 'ws_z1_1', activity: 'hs_placement_item', word: 'ws_z1', target: 'A', responses: ['A'], attempts: 1, firstTry: true, correct: true, done: true, ms: 5000, supports: {}, practice: null, flag: '' },
        { n: 2, itemId: 'ws_z1_2', activity: 'hs_placement_item', word: 'ws_z1', target: 'A', responses: ['A'], attempts: 1, firstTry: true, correct: true, done: true, ms: 5000, supports: {}, practice: null, flag: '' },
        { n: 3, itemId: 'ws_z3_1', activity: 'hs_placement_item', word: 'ws_z3', target: 'A', responses: ['A'], attempts: 1, firstTry: true, correct: true, done: true, ms: 5000, supports: {}, practice: null, flag: '' },
        { n: 4, itemId: 'gr_z1_1', activity: 'hs_placement_item', word: 'gr_z1', target: 'A', responses: ['A'], attempts: 1, firstTry: true, correct: true, done: true, ms: 5000, supports: {}, practice: null, flag: '' },
        { n: 5, itemId: 'gr_z3_1', activity: 'hs_placement_item', word: 'gr_z3', target: 'A', responses: ['A'], attempts: 1, firstTry: true, correct: true, done: true, ms: 5000, supports: {}, practice: null, flag: '' },
        { n: 6, itemId: 'cp_z1_1', activity: 'hs_placement_item', word: 'cp_z1', target: 'A', responses: ['A'], attempts: 1, firstTry: true, correct: true, done: true, ms: 5000, supports: {}, practice: null, flag: '' },
        { n: 7, itemId: 'cp_z3_1', activity: 'hs_placement_item', word: 'cp_z3', target: 'A', responses: ['A'], attempts: 1, firstTry: true, correct: true, done: true, ms: 5000, supports: {}, practice: null, flag: '' },
      ],
    }));

    const { w, d } = bootDom();
    let copiedText = '';
    Object.defineProperty(w.navigator, 'clipboard', {
      configurable: true,
      value: {
        writeText: (txt) => {
          copiedText = txt;
          return Promise.resolve();
        },
      },
    });

    const makeFile = (text, name) => ({
      name,
      size: text.length,
      lastModified: Date.parse('2026-12-22T12:00:00Z'),
      text: () => Promise.resolve(text),
    });

    const firstDrop = await w.AlloPacketMyProgress._controller.handleFiles([
      makeFile(mazeJsonText, 'maze.json'),
      makeFile(highPlaceCsv, 'place-high.csv'),
      makeFile('<!doctype html><script>alert(1)</script>', 'packet-itself.html'),
    ]);
    expect(firstDrop.added).toBe(2);
    expect(firstDrop.skipped).toBe(1);

    // Bad file notice shown as plain text, zero script injection
    const notice = d.getElementById('import-notice');
    expect(notice.hidden).toBe(false);
    expect(notice.textContent).toContain('packet-itself.html');
    expect(notice.querySelectorAll('script')).toHaveLength(0);

    // Maze card shows 90% advance tier & latest 3-min score
    const mazeCard = d.querySelector('[data-strand-card="maze_fluency"]');
    expect(mazeCard.getAttribute('data-tier')).toBe('advance');
    expect(mazeCard.querySelector('[role="progressbar"]').getAttribute('aria-valuenow')).toBe('90');
    expect(mazeCard.textContent).toContain('9 right (net 8)');

    // Even a high earlier score needs a teacher choice.
    const placeBanner = d.getElementById('placement-banner');
    expect(placeBanner.hidden).toBe(false);
    expect(placeBanner.textContent).toContain('Choose with a teacher');
    expect(placeBanner.textContent).not.toContain('Advanced Reader');
    expect(placeBanner.querySelector('[data-cat-nudge="1"]')).toBeNull();

    // Duplicate upload is skipped cleanly
    const dupDrop = await w.AlloPacketMyProgress._controller.handleFiles([
      makeFile(mazeJsonText, 'maze-copy.json'),
    ]);
    expect(dupDrop.added).toBe(0);
    expect(dupDrop.duplicates).toBe(1);

    // Opt-in ON then OFF deletes localStorage while keeping dashboard visible
    const rememberBox = d.getElementById('remember-progress');
    rememberBox.checked = true;
    rememberBox.dispatchEvent(new w.Event('change'));
    expect(w.localStorage.getItem(tracker.STORAGE_KEY)).toBeTruthy();

    // Row removal updates table and persisted storage
    const removeBtn = d.querySelector('[data-session-row="e2e-maze-json-1"] button.row-remove');
    expect(removeBtn).toBeTruthy();
    removeBtn.click();
    expect(d.querySelectorAll('[data-session-row]')).toHaveLength(1);
    expect(JSON.parse(w.localStorage.getItem(tracker.STORAGE_KEY)).sessions).toHaveLength(1);

    // Unchecking Remember deletes storage immediately while keeping in-tab session
    rememberBox.checked = false;
    rememberBox.dispatchEvent(new w.Event('change'));
    expect(w.localStorage.getItem(tracker.STORAGE_KEY)).toBeNull();
    expect(d.getElementById('dashboard').hidden).toBe(false);

    // Clipboard copy writes plain-text summary
    d.getElementById('copy-summary').click();
    await Promise.resolve();
    expect(copiedText).toContain('My Reading Progress Summary');
    expect(copiedText).not.toContain('Advanced Reader');
    expect(copiedText).toContain('Choose with a teacher');
    expect(d.getElementById('copy-said').textContent).toContain('Copied');

    w.close();
  });
});

describe('My Reading Progress — Weekly Goal Ring, Milestones, Printable Certificate & 1-Click Handoff', () => {
  function bootDom(existingStorage = null) {
    const dom = new JSDOM(read('packets-my-progress.html'), {
      url: 'https://packets.test/packets-my-progress.html',
      runScripts: 'outside-only',
    });
    const w = dom.window;
    const d = w.document;
    // Keep dated fixtures independent of when this test runs.
    const DateClass = w.Date;
    w.Date = class extends DateClass {
      constructor(...args) { super(...(args.length ? args : [2026, 11, 21, 15, 0])); }
    };
    if (existingStorage) {
      w.localStorage.setItem(tracker.STORAGE_KEY, existingStorage);
    }
    for (const sc of d.querySelectorAll('script[src]')) {
      w.eval(read(sc.getAttribute('src')));
    }
    d.dispatchEvent(new w.Event('DOMContentLoaded'));
    return { dom, w, d };
  }

  it('computes 7-day window weekly reading minutes accurately while preserving total logged minutes', () => {
    const sessions = [
      { sessionId: 'old-1', date: '2026-12-01', activeS: 1200 }, // 20 min — outside latest 7-day window
      { sessionId: 'recent-1', date: '2026-12-18', activeS: 600 }, // 10 min
      { sessionId: 'recent-2', date: '2026-12-19', activeS: 540 }, // 9 min
      { sessionId: 'recent-3', date: '2026-12-20', activeS: 660 }, // 11 min
      { sessionId: 'recent-4', date: '2026-12-21', activeS: 480 }, // 8 min
    ];

    const today = new Date(2026, 11, 21, 23, 45);
    const w45 = tracker.computeWeeklyMinutes(sessions, 45, today);
    expect(w45.goalMin).toBe(45);
    expect(w45.weeklyMinutes).toBe(38);
    expect(w45.totalMinutes).toBe(58);
    expect(w45.weeklySessionCount).toBe(4);
    expect(w45.pct).toBe(84);
    expect(w45.met).toBe(false);
    expect(w45.remainingMinutes).toBe(7);
    expect(w45.windowStartDate).toBe('2026-12-15');
    expect(w45.windowEndDate).toBe('2026-12-21');
    expect(w45.ariaLabel).toBe('38 of 45 weekly reading minutes completed');

    const w30 = tracker.computeWeeklyMinutes(sessions, 30, today);
    expect(w30.met).toBe(true);
    expect(w30.pct).toBe(100);
    expect(w30.remainingMinutes).toBe(0);
    expect(w30.ariaLabel).toContain('38 of 30 weekly reading minutes completed');

    const empty = tracker.computeWeeklyMinutes([], undefined);
    expect(empty.goalMin).toBe(45);
    expect(empty.weeklyMinutes).toBe(0);
    expect(empty.totalMinutes).toBe(0);
    expect(empty.met).toBe(false);
  });

  it('uses the local day, exact seconds, and only dated work for a weekly goal', () => {
    const t = new Date(2026, 2, 10, 0, 5);
    const past = { sessionId: 'one', date: '2026-03-03', activeS: 2150 };
    const near = { sessionId: 'two', date: '2026-03-04', activeS: 899 };
    const other = [
      { sessionId: 'undated', activeS: 4000 },
      { sessionId: 'copied', dateFromFile: true, date: '2026-03-10', activeS: 7000 },
      { sessionId: 'future', date: '2026-03-11', activeS: 950 },
      { sessionId: 'typo', date: '2026-02-30', activeS: 1800 }
    ];
    const minutes = input => tracker.computeWeeklyMinutes(input, 15, t);
    expect(minutes([past])).toMatchObject({ known: true, weeklySeconds: 0, weeklyMinutes: 0, met: false });
    expect(minutes(other)).toMatchObject({ known: false, weeklySeconds: null, met: false, undated: 3, future: 1 });
    expect(minutes([...other, past, near, near])).toMatchObject({
      known: true, weeklyMinutes: 14, weeklySeconds: 899, pct: 99, met: false, remainingMinutes: 1
    });
    const now = { sessionId: 'three', start: t.getTime(), activeS: 1 };
    expect(minutes([near, now])).toMatchObject({ weeklySeconds: 900, weeklyMinutes: 15, met: true });
    expect(tracker.computeWeeklyMinutes([near, now], 15, new Date(2026, 2, 17))).toMatchObject({ weeklySeconds: 0, met: false });
    const sum = tracker.summarizeSessions(Array.from({ length: 6 }, (_, i) => ({ ...past, sessionId: String(i) })), { now: t });
    expect(sum.milestones.map(m => m.label)).toEqual(['Six Reading Sessions']);
    expect(tracker.buildCertificateHtml(sum)).not.toContain('6-Week Practice Track');
  });

  it('builds a standalone strict-CSP printable certificate HTML with milestones, nickname escaping, and honest footer', () => {
    const sessions = [
      {
        sessionId: 'cert-m1',
        learner: 'RiverFox4',
        title: 'Academic Prefixes',
        date: '2026-12-19',
        activeS: 1500,
        items: [
          { itemId: 'm1', activity: 'morph_peel', word: 'preview', correct: true, firstTry: true, attempted: true },
          { itemId: 'm2', activity: 'morph_meaning', word: 'predict', correct: true, firstTry: true, attempted: true },
        ],
      },
      {
        sessionId: 'cert-g1',
        learner: 'RiverFox4',
        title: 'Clauses & Editing',
        date: '2026-12-20',
        activeS: 1500,
        items: [
          { itemId: 'g1', activity: 'gram_paragraph_edit', word: 'comma_splice', correct: true, firstTry: true, attempted: true },
          { itemId: 'g2', activity: 'gram_clause_tag', word: 'dependent_clause', correct: true, firstTry: true, attempted: true },
        ],
      },
      {
        sessionId: 'cert-c1',
        learner: 'RiverFox4',
        title: 'Solar Microgrids',
        date: '2026-12-21',
        activeS: 1500,
        items: [
          { itemId: 'c1', activity: 'comp_organizer', word: 'claim_evidence', correct: true, firstTry: true, attempted: true },
        ],
      },
    ];

    const summary = tracker.summarizeSessions(sessions, { weeklyGoalMin: 60, now: new Date(2026, 11, 21) });
    const ids = summary.milestones.map((m) => m.id);
    expect(ids).toEqual(expect.arrayContaining([
      'word_study_milestone',
      'grammar_milestone',
      'comprehension_milestone',
      'weekly_goal_met',
    ]));

    const certHtml = tracker.buildCertificateHtml(summary, {
      studentName: 'RiverFox4 <script>alert(1)</script>',
      weeklyGoalMin: 60,
    });

    const certDom = new JSDOM(certHtml);
    const certDoc = certDom.window.document;
    const csp = certDoc.querySelector('meta[http-equiv="Content-Security-Policy"]')?.getAttribute('content');
    expect(csp).toBe("default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; form-action 'none'; base-uri 'none'");
    expect(certDoc.querySelectorAll('script')).toHaveLength(0);
    expect(certHtml).not.toMatch(/(?:https?:)?\/\/[a-z0-9.-]+\.[a-z]{2,}/i);

    const visible = certDoc.documentElement.textContent;
    expect(visible).toContain('RiverFox4');
    expect(visible).toContain('Word Study Milestone');
    expect(visible).toContain('Grammar Milestone');
    expect(visible).toContain('Comprehension Milestone');
    expect(visible).toContain('Weekly Goal Met');
    expect(visible).toContain('75 min');
    expect(visible).toContain('Dec 21, 2026');
    expect(visible).toContain('Informal Self-Paced Reading Practice Summary');
    expect(visible).not.toContain('!');
    expect(visible).not.toMatch(GRADE_LABEL);
    expect(visible).not.toMatch(BRITISH);
    expect(visible).not.toMatch(JUDGING);
    expect(visible.replace(/Content-Security-Policy/g, '')).not.toMatch(PROMISES);
    certDom.window.close();
  });

  it('builds 1-click next-practice drafts for Morphology, Grammar, and Comprehension with missed items and fallback hashes', () => {
    const summary = tracker.summarizeSessions([
      {
        sessionId: 'np-1',
        date: '2026-12-21',
        activeS: 600,
        items: [
          { itemId: 'm1', activity: 'morph_peel', word: 'contradict', correct: false, firstTry: false, attempted: true },
          { itemId: 'm2', activity: 'morph_meaning', word: 'contradict', correct: true, firstTry: false, attempted: true },
          { itemId: 'm3', activity: 'morph_build', word: 'unpredictable', correct: true, firstTry: false, attempted: true },
          { itemId: 'g1', activity: 'gram_clause_tag', word: 'subordinate_clause', correct: false, firstTry: false, attempted: true },
          { itemId: 'g2', activity: 'gram_paragraph_edit', word: 'comma_splice', correct: true, firstTry: true, attempted: true },
          { itemId: 'c1', activity: 'comp_organizer', word: 'central_claim', correct: true, firstTry: false, attempted: true },
          { itemId: 'c2', activity: 'comp_passage_item', word: 'inference', correct: true, firstTry: true, attempted: true },
          { itemId: 'c3', activity: 'comp_evidence_click', word: 'evidence_p2', correct: true, firstTry: true, attempted: true },
        ],
      },
    ]);

    const mDraft = tracker.buildNextPracticeDraft('word_study_morphology', summary);
    expect(mDraft.kind).toBe('morphology');
    expect(mDraft.targetHref).toBe('packets-morphology.html');
    expect(mDraft.recommendationBand).toBe('reteach');
    expect(mDraft.words).toEqual(['contradict', 'unpredictable']);
    expect(mDraft.missedItems).toEqual(['contradict', 'unpredictable']);
    expect(mDraft.fallbackHref).toContain('packets-morphology.html#zone=bridge&words=');
    expect(mDraft.fallbackHref).toContain('contradict');

    const gDraft = tracker.buildNextPracticeDraft('grammar_syntax', summary);
    expect(gDraft.kind).toBe('grammar');
    expect(gDraft.targetHref).toBe('packets-grammar.html');
    expect(gDraft.recommendationBand).toBe('reteach');
    expect(gDraft.missedItems).toEqual(['subordinate_clause']);
    expect(gDraft.fallbackHref).toContain('packets-grammar.html#zone=bridge');

    const cDraft = tracker.buildNextPracticeDraft('comprehension_strategy', summary);
    expect(cDraft.kind).toBe('comprehension');
    expect(cDraft.targetHref).toBe('packets-comprehension.html');
    expect(cDraft.recommendationBand).toBe('parallel');
    expect(cDraft.missedItems).toEqual(['central_claim']);
    expect(cDraft.fallbackHref).toBe('packets-comprehension.html#zone=ms');

    expect(tracker.buildNextPracticeDraft('maze_fluency', summary)).toBeNull();
  });

  it('renders SVG weekly goal ring, persists weekly goal only on opt-in, generates certificate, and invokes AlloPacketHandoff.redirectDraft on 1-click practice buttons', async () => {
    const morphCsv = sealCsv(buildResultObj({
      sessionId: 'up4-morph-1',
      packetId: 'morph-w1',
      title: 'Prefixes Set 1',
      startedLocal: '2026-12-19T09:00:00-05:00',
      finishedLocal: '2026-12-19T09:15:00-05:00',
      durationMs: 900000,
      activeMs: 900000,
      activityTitles: { morph_peel: 'Morpheme Peel' },
      items: [
        { n: 1, itemId: 'm1', activity: 'morph_peel', word: 'preview', target: 'pre-view', responses: ['pre-view'], attempts: 1, firstTry: true, correct: true, done: true, ms: 5000, supports: {}, practice: null, flag: '' },
        { n: 2, itemId: 'm2', activity: 'morph_peel', word: 'contradict', target: 'contra-dict', responses: ['con-tradict', 'contra-dict'], attempts: 2, firstTry: false, correct: true, done: true, ms: 7000, supports: { step_down_rescue: 1 }, practice: null, flag: '' },
      ],
    }));

    const gramCsv = sealCsv(buildResultObj({
      sessionId: 'up4-gram-1',
      packetId: 'gram-w1',
      title: 'Paragraph Editing & Clauses',
      startedLocal: '2026-12-20T10:00:00-05:00',
      finishedLocal: '2026-12-20T10:13:00-05:00',
      durationMs: 780000,
      activeMs: 780000,
      activityTitles: { gram_paragraph_edit: 'Paragraph Editing', gram_clause_tag: 'Visual Clause Tagging' },
      items: [
        { n: 1, itemId: 'g1', activity: 'gram_paragraph_edit', word: 'comma_splice', target: 'fix', responses: ['fix'], attempts: 1, firstTry: true, correct: true, done: true, ms: 6000, supports: {}, practice: null, flag: '' },
        { n: 2, itemId: 'g2', activity: 'gram_clause_tag', word: 'subordinate_clause', target: 'dep', responses: ['ind', 'dep'], attempts: 2, firstTry: false, correct: true, done: true, ms: 8000, supports: { rule_card_used: 1 }, practice: null, flag: '' },
      ],
    }));

    const compCsv = sealCsv(buildResultObj({
      sessionId: 'up4-comp-1',
      packetId: 'comp-w1',
      title: 'Graphic Organizer Practice',
      startedLocal: '2026-12-21T11:00:00-05:00',
      finishedLocal: '2026-12-21T11:10:00-05:00',
      durationMs: 600000,
      activeMs: 600000,
      activityTitles: { comp_organizer: 'Graphic Organizer' },
      items: [
        { n: 1, itemId: 'c1', activity: 'comp_organizer', word: 'claim_box', target: 'A', responses: ['A'], attempts: 1, firstTry: true, correct: true, done: true, ms: 6000, supports: {}, practice: null, flag: '' },
        { n: 2, itemId: 'c2', activity: 'comp_organizer', word: 'evidence_box', target: 'B', responses: ['B'], attempts: 1, firstTry: true, correct: true, done: true, ms: 6000, supports: {}, practice: null, flag: '' },
      ],
    }));

    const { w, d } = bootDom();
    const makeFile = (text, name) => ({
      name,
      size: text.length,
      lastModified: Date.parse('2026-12-21T12:00:00Z'),
      text: () => Promise.resolve(text),
    });

    await w.AlloPacketMyProgress._controller.handleFiles([
      makeFile(morphCsv, 'm.csv'),
      makeFile(gramCsv, 'g.csv'),
      makeFile(compCsv, 'c.csv'),
    ]);

    // 15 + 13 + 10 = 38 weekly minutes against default 45 min goal
    const ring = d.querySelector('svg[role="img"][data-goal-ring="1"]');
    expect(ring).toBeTruthy();
    expect(ring.getAttribute('aria-label')).toBe('38 of 45 weekly reading minutes completed');
    expect(ring.getAttribute('data-goal-met')).toBe('0');

    // Comprehension got 100% -> Comprehension Milestone badge rendered
    expect(d.querySelector('[data-milestone="comprehension_milestone"]')).toBeTruthy();
    expect(d.querySelector('[data-milestone="weekly_goal_met"]')).toBeNull();

    // Change target selector to 30 min -> goal met! Still NOT persisted because Remember is OFF
    const goalSelect = d.getElementById('weekly-goal-select');
    goalSelect.value = '30';
    goalSelect.dispatchEvent(new w.Event('change'));
    expect(w.localStorage.getItem(tracker.STORAGE_KEY)).toBeNull();
    const updatedRing = d.querySelector('svg[role="img"][data-goal-ring="1"]');
    expect(updatedRing.getAttribute('data-goal-met')).toBe('1');
    expect(updatedRing.getAttribute('aria-label')).toContain('38 of 30 weekly reading minutes completed');
    expect(d.querySelector('[data-milestone="weekly_goal_met"]')).toBeTruthy();

    // Check Remember -> persists weeklyGoalMin: 30 inside alloflow-packets-my-progress/1 and restores cleanly
    const rememberBox = d.getElementById('remember-progress');
    rememberBox.checked = true;
    rememberBox.dispatchEvent(new w.Event('change'));
    const savedRaw = w.localStorage.getItem(tracker.STORAGE_KEY);
    expect(JSON.parse(savedRaw).weeklyGoalMin).toBe(30);

    const restored = bootDom(savedRaw);
    expect(restored.d.getElementById('weekly-goal-select').value).toBe('30');
    expect(restored.d.querySelector('[data-milestone="weekly_goal_met"]')).toBeTruthy();
    restored.w.close();

    // Download certificate button updates status and returns valid standalone certificate HTML
    d.getElementById('cert-name').value = 'SkyOwl9';
    const certHtml = w.AlloPacketMyProgress._controller.downloadCertificate();
    expect(certHtml).toContain('SkyOwl9');
    expect(certHtml).toContain('Comprehension Milestone');
    expect(certHtml).toContain('Weekly Goal Met');
    expect(d.getElementById('certificate-said').textContent).toContain('reading-progress-certificate-2026-12-21.html');

    // Mock AlloPacketHandoff.redirectDraft and test 1-click handoff button on all 3 strand cards
    const calls = [];
    w.AlloPacketHandoff = {
      redirectDraft: (draft, href) => {
        calls.push({ draft, href });
        return Promise.resolve(true);
      },
    };

    d.querySelector('[data-next-practice="word_study_morphology"]').click();
    d.querySelector('[data-next-practice="grammar_syntax"]').click();
    d.querySelector('[data-next-practice="comprehension_strategy"]').click();
    await Promise.resolve();

    expect(calls).toHaveLength(3);
    expect(calls[0].href).toBe('packets-morphology.html');
    expect(calls[0].draft.kind).toBe('morphology');
    expect(calls[0].draft.words).toEqual(['contradict']);
    expect(calls[0].draft.recommendationBand).toBe('reteach');

    expect(calls[1].href).toBe('packets-grammar.html');
    expect(calls[1].draft.kind).toBe('grammar');
    expect(calls[1].draft.missedItems).toEqual(['subordinate_clause']);
    expect(calls[1].draft.recommendationBand).toBe('reteach');

    expect(calls[2].href).toBe('packets-comprehension.html');
    expect(calls[2].draft.kind).toBe('comprehension');
    expect(calls[2].draft.recommendationBand).toBe('advance');

    // Fallback path when AlloPacketHandoff is unavailable: builds #zone=... / #words=... URL without throwing
    w.AlloPacketHandoff = null;
    expect(() => d.querySelector('[data-next-practice="word_study_morphology"]').click()).not.toThrow();

    w.close();
  });
});

describe('Results reader & follow-up registration — comp_organizer, gram_paragraph_edit, gram_clause_tag, and step_down_rescue', () => {
  it('registers the 3 new activity IDs in EXTENDED_ACTIVITIES and parses them cleanly via reader and followup', async () => {
    expect(reader.EXTENDED_ACTIVITIES.comp_organizer).toEqual(['Graphic Organizer', 'comprehension_strategy']);
    expect(reader.EXTENDED_ACTIVITIES.gram_paragraph_edit).toEqual(['Paragraph Editing', 'grammar_syntax']);
    expect(reader.EXTENDED_ACTIVITIES.gram_clause_tag).toEqual(['Visual Clause Tagging', 'grammar_syntax']);

    const csv = sealCsv(buildResultObj({
      sessionId: 'reg-new-acts-1',
      packetId: 'hs-reading-mix-v2',
      title: 'Reading & Syntax Lab',
      startedLocal: '2026-12-21T10:00:00-05:00',
      finishedLocal: '2026-12-21T10:12:00-05:00',
      durationMs: 720000,
      activeMs: 660000,
      activityTitles: {
        comp_organizer: 'Graphic Organizer',
        gram_paragraph_edit: 'Paragraph Editing',
        gram_clause_tag: 'Visual Clause Tagging',
      },
      items: [
        { n: 1, itemId: 'co-1', activity: 'comp_organizer', word: 'main_claim', target: 'A', responses: ['B', 'A'], attempts: 2, firstTry: false, correct: true, done: true, ms: 9000, supports: { step_down_rescue: 1, lookback_used: 1 }, practice: null, flag: '' },
        { n: 2, itemId: 'co-2', activity: 'comp_organizer', word: 'evidence_detail', target: 'C', responses: ['C'], attempts: 1, firstTry: true, correct: true, done: true, ms: 7000, supports: {}, practice: null, flag: '' },
        { n: 3, itemId: 'gp-1', activity: 'gram_paragraph_edit', word: 'run_on_fix', target: 'fixed', responses: ['wrong', 'fixed'], attempts: 2, firstTry: false, correct: true, done: true, ms: 10000, supports: { step_down_rescue: 1, rule_card_used: 1 }, practice: null, flag: '' },
        { n: 4, itemId: 'gc-1', activity: 'gram_clause_tag', word: 'dependent_clause', target: 'dep', responses: ['dep'], attempts: 1, firstTry: true, correct: true, done: true, ms: 6000, supports: {}, practice: null, flag: '' },
      ],
    }));

    const parsed = await reader.read(csv, { name: 'reading-mix.csv' });
    expect(parsed.ok).toBe(true);
    expect(parsed.sessions).toHaveLength(1);
    const sess = parsed.sessions[0];

    expect(sess.byActivity.map((a) => [a.activity, a.name, a.strand])).toEqual([
      ['comp_organizer', 'Graphic Organizer', 'comprehension_strategy'],
      ['gram_paragraph_edit', 'Paragraph Editing', 'grammar_syntax'],
      ['gram_clause_tag', 'Visual Clause Tagging', 'grammar_syntax'],
    ]);
    expect(sess.byStrand.map((s) => s.strand)).toEqual(['comprehension_strategy', 'grammar_syntax']);

    // Follow-up analyzer counts comp_organizer in comprehension_strategy and gram_paragraph_edit/gram_clause_tag in grammar_syntax
    const fu = followup.analyzeFollowup({
      scope: 'student',
      learner: { key: 'riverfox4', label: 'RiverFox4', sessions: [sess] },
    }, { reader });
    expect(fu.targets.comprehension_strategy).toBeTruthy();
    expect(fu.targets.comprehension_strategy.firstTryPct).toBe(50);
    expect(fu.targets.comprehension_strategy.missedItems).toEqual(['main_claim']);
    expect(fu.targets.grammar_syntax).toBeTruthy();
    expect(fu.targets.grammar_syntax.firstTryPct).toBe(50);
    expect(fu.targets.grammar_syntax.missedItems).toEqual(['run_on_fix']);

    // UDL support analysis maps step_down_rescue to its exact human label
    const udl = followup.analyzeUdlSupports([sess]);
    const rescueEntry = udl.itemSupports.find((entry) => entry.key === 'step_down_rescue');
    expect(rescueEntry).toBeTruthy();
    expect(rescueEntry.label).toBe('In-packet step-down rescue');
    expect(rescueEntry.items).toBe(2);
  });

  it('includes no-referrer, light color-scheme, forced-colors, and print resets on study plan and flashcard HTML exports', () => {
    const summary = tracker.summarizeSessions([{
      sessionId: 'sp-a11y-1',
      learner: 'CedarOwl2',
      date: '2026-12-21',
      activeS: 600,
      items: [
        { itemId: 'm1', activity: 'morph_peel', word: 'unpredictable', correct: false, firstTry: false, attempted: true },
        { itemId: 'm2', activity: 'morph_meaning', word: 'preview', correct: true, firstTry: true, attempted: true },
      ],
    }]);
    const studyPlan = tracker.buildStudyPlanHtml(summary, { studentName: 'CedarOwl2' });
    const flashcards = tracker.buildMyWordsFlashcardsHtml(summary, { studentName: 'CedarOwl2' });
    for (const html of [studyPlan, flashcards]) {
      expect(html).toContain('<meta name="referrer" content="no-referrer">');
      expect(html).toContain(':root{color-scheme:light}');
      expect(html).toContain('@media (forced-colors:active)');
      expect(html).toContain('@media print{body{padding:0;color:#000;background:#fff}');
    }
  });
});

describe('My Reading Progress — Cumulative Snapshot & Encrypted Local Vault', () => {
  it('round-trips cumulative progress snapshots and rejects invalid schemas', () => {
    const snap = tracker.buildProgressSnapshot([
      {
        sessionId: 'snap-1',
        learner: 'BlueJay',
        title: 'Week 1 Prefixes',
        date: '2026-12-20',
        activeS: 600,
        items: [{ itemId: 'i1', activity: 'morph_peel', word: 'preview', correct: true, firstTry: true, attempted: true }],
      },
    ], 60);
    expect(snap.schema).toBe(tracker.SNAPSHOT_SCHEMA);
    expect(snap.weeklyGoalMin).toBe(60);
    expect(snap.sessions).toHaveLength(1);

    const parsed = tracker.parseProgressSnapshot(JSON.stringify(snap));
    expect(parsed).toBeTruthy();
    expect(parsed.weeklyGoalMin).toBe(60);
    expect(parsed.sessions[0].sessionId).toBe('snap-1');
    expect(tracker.parseProgressSnapshot('{"schema":"other"}')).toBeNull();
    expect(tracker.parseProgressSnapshot('not-json')).toBeNull();
  });

  it('encrypts progress with Web Crypto (PBKDF2 + AES-GCM), rejects wrong passphrase, unlocks, locks, and erases', async () => {
    const dom = new JSDOM(read('packets-my-progress.html'), {
      url: 'https://packets.test/packets-my-progress.html',
      runScripts: 'outside-only',
    });
    const w = dom.window;
    const d = w.document;
    // Provide Node Web Crypto inside jsdom window
    const { webcrypto } = await import('node:crypto');
    Object.defineProperty(w, 'crypto', { value: webcrypto, configurable: true });
    w.localStorage.setItem(tracker.STORAGE_KEY, JSON.stringify({
      version: 1,
      weeklyGoalMin: 45,
      sessions: [{
        sessionId: 'vault-s1',
        learner: 'SecretOwl9',
        title: 'Private Passage Title',
        date: '2026-12-21',
        activeS: 900,
        items: [{ itemId: 'v1', activity: 'comp_organizer', word: 'evidence', correct: true, firstTry: true, attempted: true }],
      }],
    }));
    for (const sc of d.querySelectorAll('script[src]')) w.eval(read(sc.getAttribute('src')));
    d.dispatchEvent(new w.Event('DOMContentLoaded'));

    const pass = d.getElementById('vault-pass');
    const action = d.getElementById('vault-action');
    const lock = d.getElementById('vault-lock');
    const erase = d.getElementById('vault-erase');
    const status = d.getElementById('vault-status');

    const waitFor = async (fn, ms = 3000) => {
      const start = Date.now();
      while (Date.now() - start < ms) {
        if (fn()) return;
        await new Promise((r) => setTimeout(r, 25));
      }
    };
    pass.value = 'cozy-reading-2026';
    action.click();
    await waitFor(() => !!w.localStorage.getItem(tracker.VAULT_KEY));

    const storedRaw = w.localStorage.getItem(tracker.VAULT_KEY);
    expect(storedRaw).toBeTruthy();
    expect(storedRaw).not.toContain('SecretOwl9');
    expect(storedRaw).not.toContain('Private Passage Title');
    expect(lock.hidden).toBe(false);

    // Rotate passphrase while unlocked
    const rekey = d.getElementById('vault-rekey');
    expect(rekey.hidden).toBe(false);
    pass.value = 'new-cozy-pass-2027';
    rekey.click();
    await waitFor(() => d.getElementById('vault-status').textContent.includes('Passphrase updated'));
    const rotatedRaw = w.localStorage.getItem(tracker.VAULT_KEY);
    expect(rotatedRaw).toBeTruthy();
    expect(rotatedRaw).not.toBe(storedRaw);

    // Lock clears key in memory while keeping encrypted envelope
    lock.click();
    expect(lock.hidden).toBe(true);
    expect(w.localStorage.getItem(tracker.VAULT_KEY)).toBeTruthy();

    // Fresh tab with only rotated encrypted vault stored
    const dom2 = new JSDOM(read('packets-my-progress.html'), {
      url: 'https://packets.test/packets-my-progress.html',
      runScripts: 'outside-only',
    });
    const w2 = dom2.window;
    const d2 = w2.document;
    Object.defineProperty(w2, 'crypto', { value: webcrypto, configurable: true });
    w2.localStorage.setItem(tracker.VAULT_KEY, rotatedRaw);
    for (const sc of d2.querySelectorAll('script[src]')) w2.eval(read(sc.getAttribute('src')));
    d2.dispatchEvent(new w2.Event('DOMContentLoaded'));

    expect(d2.getElementById('dashboard').hidden).toBe(true);
    d2.getElementById('vault-pass').value = 'cozy-reading-2026';
    d2.getElementById('vault-action').click();
    await waitFor(() => d2.getElementById('vault-status').textContent.includes('Wrong passphrase'));
    expect(d2.getElementById('dashboard').hidden).toBe(true);
    expect(d2.getElementById('vault-status').textContent).toContain('Wrong passphrase');

    d2.getElementById('vault-pass').value = 'new-cozy-pass-2027';
    d2.getElementById('vault-action').click();
    await waitFor(() => !d2.getElementById('dashboard').hidden);
    expect(d2.getElementById('dashboard').hidden).toBe(false);
    expect(d2.querySelectorAll('[data-session-row="vault-s1"]')).toHaveLength(1);

    // Two-step inline erase
    d2.getElementById('vault-erase').click();
    expect(w2.localStorage.getItem(tracker.VAULT_KEY)).toBeTruthy();
    d2.getElementById('vault-erase').click();
    expect(w2.localStorage.getItem(tracker.VAULT_KEY)).toBeNull();
    expect(status.textContent).toBeTruthy();
    w.close();
    w2.close();
  });
});
