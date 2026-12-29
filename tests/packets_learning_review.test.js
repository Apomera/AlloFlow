import { describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const reader = require('../packets_results_reader.js');
const review = require('../packets_learning_review.js');
const reviewUi = require('../packets_learning_review_ui.js');
const vault = require('../packets_rti_vault.js');

function makeSession({
  sessionId = 'sess-' + Math.random().toString(16).slice(2, 10),
  learner = 'Blue Heron 7',
  packetId = 'pf-' + 'a'.repeat(32),
  packetVersion = '2026.12.1',
  date = '2026-12-10',
  start = 1765324800000,
  integrity = 'ok',
  qrShort = false,
  items = [],
} = {}) {
  return reader.cleanSession({
    sessionId,
    learner,
    packetId,
    packetVersion,
    mode: 'practice',
    form: 'A',
    date,
    dateFromFile: false,
    start,
    integrity,
    qrShort,
    items: items.map((it, i) => ({
      n: i + 1,
      itemId: it.itemId || ('item-' + (i + 1)),
      activity: it.activity || 'word_read',
      word: it.word || 'sun',
      responses: it.responses || ['sun'],
      correct: it.correct !== false,
      firstTry: it.firstTry !== false,
      tries: it.tries || 1,
      attempted: it.attempted !== false,
      scored: it.scored !== false,
      supports: it.supports || '',
      helpLevel: it.helpLevel == null ? 0 : it.helpLevel,
      stepsSeen: it.stepsSeen || [],
      modeledFirst: !!it.modeledFirst,
      flag: it.flag || '',
    })),
  });
}

describe('Private class record (packets_learning_review)', () => {
  it('keeps two classes with the same learner code separate, preserves earlier owner on reassignment, and holds undone links', () => {
    const book = review.create();
    const classA = review.addClass(book, 'Room 101');
    const classB = review.addClass(book, 'Room 202');
    const heronA = review.confirmLearner(book, classA.id, 'Blue Heron 7');
    const heronB = review.confirmLearner(book, classB.id, 'Blue Heron 7');
    expect(heronA.id).not.toBe(heronB.id);

    const pktA = 'pf-' + '1'.repeat(32);
    const pktB = 'pf-' + '2'.repeat(32);
    review.register(book, [{ learner: heronA.id, code: 'Blue Heron 7', packetId: pktA, revision: 'v1', total: 1 }]);
    review.register(book, [{ learner: heronB.id, code: 'Blue Heron 7', packetId: pktB, revision: 'v1', total: 1 }]);

    const sA = makeSession({ sessionId: 's-a1', learner: 'Blue Heron 7', packetId: pktA, packetVersion: 'v1', items: [{ word: 'ship' }] });
    const sB = makeSession({ sessionId: 's-b1', learner: 'Blue Heron 7', packetId: pktB, packetVersion: 'v1', items: [{ word: 'chat' }] });
    const counts = review.addResults(book, [sA, sB]);
    expect(counts.added).toBe(2);
    expect(counts.linked).toBe(2);
    expect(review.evidence(book, heronA.id)).toHaveLength(1);
    expect(review.evidence(book, heronB.id)).toHaveLength(1);
    expect(review.evidence(book, heronA.id)[0].item.word).toBe('ship');
    expect(review.evidence(book, heronB.id)[0].item.word).toBe('chat');

    // Reassign code in Room 101: earlier owner keeps history
    const heronA2 = review.confirmLearner(book, classA.id, 'Blue Heron 7', heronA.id);
    expect(book.learners.find(l => l.id === heronA.id).retired).toBe(true);
    expect(review.evidence(book, heronA.id)).toHaveLength(1);
    expect(review.evidence(book, heronA2.id)).toHaveLength(0);

    // Undo link on sB and verify it is NOT automatically relinked on later imports
    review.link(book, 's-b1', '');
    expect(review.evidence(book, heronB.id)).toHaveLength(0);
    const dup = review.addResults(book, [sB]);
    expect(dup.duplicate).toBe(1);
    expect(dup.linked).toBe(0);
    expect(review.evidence(book, heronB.id)).toHaveLength(0);
  });

  it('deduplicates repeats, upgrades shortened QR returns to full text, and preserves conflicting copies for review', () => {
    const book = review.create();
    const cls = review.addClass(book, 'Period 2');
    const learner = review.confirmLearner(book, cls.id, 'L7');
    const pkt = 'pf-' + '3'.repeat(32);
    review.register(book, [{ learner: learner.id, code: 'L7', packetId: pkt, revision: 'v1', total: 1 }]);

    const fullWriting = 'The tide rose quickly | and the small boat drifted toward the harbor. ' + 'word '.repeat(60);
    const shortQr = makeSession({
      sessionId: 'write-1', learner: 'L7', packetId: pkt, packetVersion: 'v1', qrShort: true,
      items: [{ activity: 'comp_reflect', word: 'Explain', responses: [fullWriting.slice(0, 260)] }],
    });
    const fullFile = makeSession({
      sessionId: 'write-1', learner: 'L7', packetId: pkt, packetVersion: 'v1', qrShort: false,
      items: [{ activity: 'comp_reflect', word: 'Explain', responses: [fullWriting] }],
    });
    const conflicting = makeSession({
      sessionId: 'write-1', learner: 'L7', packetId: pkt, packetVersion: 'v1', qrShort: false,
      items: [{ activity: 'comp_reflect', word: 'Explain', responses: ['A completely different written answer.'] }],
    });

    expect(review.addResults(book, [shortQr]).added).toBe(1);
    expect(review.addResults(book, [fullFile]).fuller).toBe(1);
    expect(book.results.sessions).toHaveLength(1);
    expect(book.results.sessions[0].items[0].responses[0]).toBe(fullWriting);

    // Duplicate full file counts once
    expect(review.addResults(book, [fullFile]).duplicate).toBe(1);

    // Conflicting writing keeps both originals and blocks auto-linking until resolved
    const conf = review.addResults(book, [conflicting]);
    expect(conf.conflict).toBe(1);
    expect(book.conflicts).toHaveLength(1);
    expect(book.conflicts[0].resolution).toBe('pending');
    expect(book.conflicts[0].other.items[0].responses[0]).toBe('A completely different written answer.');

    // Round-trip serialize/parse preserves both conflicting copies
    const reopened = review.parse(review.serialize(book));
    expect(reopened.conflicts).toHaveLength(1);
    expect(reopened.results.sessions[0].items[0].responses[0]).toBe(fullWriting);
    expect(reopened.conflicts[0].other.items[0].responses[0]).toBe('A completely different written answer.');

    review.selectCopy(reopened, reopened.conflicts[0].id, false);
    expect(reopened.conflicts[0].resolution).toBe('reviewed');
  });

  it('validates files strictly, opens legacy results bundles, and supports locked vault round trips', async () => {
    const book = review.create();
    const cls = review.addClass(book, 'Reading Group');
    const learner = review.confirmLearner(book, cls.id, 'BLUE_HERON_91');
    const json = review.serialize(book);
    expect(review.parse(json).classes[0].name).toBe('Reading Group');

    // Rejects tampered, wrong version, and dangling reference files
    expect(() => review.parse(json.replace('"version":1', '"version":2'))).toThrow();
    expect(() => review.parse(json.replace(cls.id, '0'.repeat(32)))).toThrow();
    expect(() => review.parse('not json')).toThrow();

    // Opens legacy results bundle
    const legacy = reader.makeBundle({ sessions: [makeSession({ sessionId: 'legacy-1', items: [{ word: 'cat' }] })] });
    const migrated = review.openAny(JSON.stringify(legacy));
    expect(migrated.migrated).toBe(true);
    expect(migrated.book.results.sessions).toHaveLength(1);

    // Vault lock and unlock on another device (new session)
    const created = await vault.create('maple-river-cloud-77');
    const { text } = review.lockRecord(book, vault, created.session);
    expect(text).not.toContain('Reading Group');
    expect(text).not.toContain('BLUE_HERON_91');
    await expect(review.unlockRecord(text, vault, 'wrong-passphrase-1234')).rejects.toThrow();
    const unlocked = await review.unlockRecord(text, vault, 'maple-river-cloud-77');
    expect(unlocked.locked).toBe(true);
    expect(unlocked.book.learners[0].code).toBe('BLUE_HERON_91');
    expect(unlocked.book.classes[0].name).toBe('Reading Group');
  });

  it('compares and merges two divergent offline copies while keeping both originals intact', () => {
    const base = review.create();
    const cls = review.addClass(base, 'Math 3');
    const learner = review.confirmLearner(base, cls.id, 'M4');
    const pkt1 = 'pf-' + '4'.repeat(32);
    review.register(base, [{ learner: learner.id, code: 'M4', packetId: pkt1, revision: 'v1', total: 1 }]);
    const s1 = makeSession({
      sessionId: 'm-1', learner: 'M4', packetId: pkt1, packetVersion: 'v1', date: '2026-12-08',
      items: [{ activity: 'math_fact', word: '8 + 5', correct: true, firstTry: false, tries: 2, supports: 'math_prompted;math_corrected' }],
    });
    review.addResults(base, [s1]);
    const savedBase = review.serialize(base);

    // Copy A (laptop): adds a new return and saves a decision
    const laptop = review.parse(savedBase);
    const pkt2 = 'pf-' + '5'.repeat(32);
    review.register(laptop, [{ learner: learner.id, code: 'M4', packetId: pkt2, revision: 'v1', total: 1 }]);
    const s2 = makeSession({
      sessionId: 'm-2', learner: 'M4', packetId: pkt2, packetVersion: 'v1', date: '2026-12-09',
      items: [{ activity: 'math_fact', word: '8 + 5', correct: true, firstTry: true, tries: 1, supports: 'math_retained' }],
    });
    review.addResults(laptop, [s2]);
    review.decide(laptop, learner.id, 'math', 'Addition', { status: 'another', next: 'Try 8 + 4 tomorrow' });

    // Copy B (tablet): makes a different decision on the same skill
    const tablet = review.parse(savedBase);
    review.decide(tablet, learner.id, 'math', 'Addition', { status: 'pending', next: 'Review make-ten first' });

    const diff = review.compareCopies(laptop, tablet);
    expect(diff.relation).toBe('divergent');
    expect(diff.hasConflicts).toBe(true);
    expect(diff.decisionConflicts).toHaveLength(1);

    // Cannot merge without explicit decision choice
    expect(() => review.mergeCopies(laptop, tablet)).toThrow();

    const key = diff.decisionConflicts[0].key;
    const laptopBefore = review.serialize(laptop);
    const tabletBefore = review.serialize(tablet);
    const merged = review.mergeCopies(laptop, tablet, { decisions: { [key]: 'current' } });

    // Both originals remain untouched
    expect(review.serialize(laptop)).toBe(laptopBefore);
    expect(review.serialize(tablet)).toBe(tabletBefore);
    expect(merged.parents).toEqual([laptop.revisionId, tablet.revisionId]);
    expect(merged.results.sessions).toHaveLength(2);
    expect(merged.decisions.at(-1).next).toBe('Try 8 + 4 tomorrow');
  });

  it('distinguishes familiar vs unfamiliar reading samples and retention vs transfer in math, keeping pending and confirmed decisions distinct', () => {
    const book = review.create();
    const cls = review.addClass(book, 'Grade 4');
    const learner = review.confirmLearner(book, cls.id, 'S1');

    // Reading: 7/10 then 9/10 on familiar material, then an unfamiliar passage
    const makeTen = (correctCount, sid, pkt, date) => makeSession({
      sessionId: sid, learner: 'S1', packetId: pkt, packetVersion: 'v1', date,
      items: Array.from({ length: 10 }, (_, i) => ({
        itemId: 'w-' + i, activity: 'word_read', word: 'word' + i,
        correct: i < correctCount, firstTry: i < correctCount,
        supports: 'textLarger', helpLevel: 0,
      })),
    });
    const rPkt1 = 'pf-' + '6'.repeat(32), rPkt2 = 'pf-' + '7'.repeat(32);
    review.register(book, [
      { learner: learner.id, code: 'S1', packetId: rPkt1, revision: 'v1', total: 10 },
      { learner: learner.id, code: 'S1', packetId: rPkt2, revision: 'v1', total: 10 },
    ]);
    review.addResults(book, [
      makeTen(7, 'r-1', rPkt1, '2026-12-01'),
      makeTen(9, 'r-2', rPkt1, '2026-12-03'),
    ]);
    for (let i = 0; i < 10; i++) {
      review.observe(book, 'r-1', i, { subject: 'reading', skill: 'Word read', date: '2026-12-01', seen: 'familiar', help: 'none' });
      review.observe(book, 'r-2', i, { subject: 'reading', skill: 'Word read', date: '2026-12-03', seen: 'familiar', help: 'none' });
    }
    const recFamiliar = review.recommend(book, learner.id, 'reading', 'Word read');
    expect(recFamiliar.explanation).toContain('7 of 10 to 9 of 10');
    expect(recFamiliar.comparable).toBe(false);
    // Access tool (textLarger) does NOT count as an answer clue
    expect(recFamiliar.rows[0].tools.access).toContain('textLarger');
    expect(recFamiliar.rows[0].helped).toBe(false);
    // Cannot confirm progress on familiar material alone
    expect(() => review.decide(book, learner.id, 'reading', 'Word read', { status: 'confirmed', conclusion: 'progress' })).toThrow();

    // Save one pending suggestion
    const pendingDec = review.decide(book, learner.id, 'reading', 'Word read', { status: 'pending' });
    expect(pendingDec.status).toBe('pending');
    expect(pendingDec.conclusion).toBe('undecided');

    // Add unfamiliar passage on a later date
    review.addResults(book, [makeTen(9, 'r-3', rPkt2, '2026-12-10')]);
    for (let i = 0; i < 10; i++) {
      review.observe(book, 'r-3', i, { subject: 'reading', skill: 'Word read', date: '2026-12-10', seen: 'new', help: 'none' });
    }
    const recUnfamiliar = review.recommend(book, learner.id, 'reading', 'Word read');
    expect(recUnfamiliar.comparable).toBe(true);
    const confirmedDec = review.decide(book, learner.id, 'reading', 'Word read', {
      status: 'confirmed', conclusion: 'progress', next: 'Move to multi-syllable words',
    });
    expect(confirmedDec.status).toBe('confirmed');

    // Math: prompted correction 8 + 5, independent next-day retry 8 + 5, unfamiliar 8 + 4
    const mPkt1 = 'pf-' + '8'.repeat(32), mPkt2 = 'pf-' + '9'.repeat(32), mPkt3 = 'pf-' + 'b'.repeat(32);
    review.register(book, [
      { learner: learner.id, code: 'S1', packetId: mPkt1, revision: 'v1', total: 1 },
      { learner: learner.id, code: 'S1', packetId: mPkt2, revision: 'v1', total: 1 },
      { learner: learner.id, code: 'S1', packetId: mPkt3, revision: 'v1', total: 1 },
    ]);
    review.addResults(book, [
      makeSession({ sessionId: 'mf-1', learner: 'S1', packetId: mPkt1, packetVersion: 'v1', date: '2026-12-05',
        items: [{ activity: 'math_fact', word: '8 + 5', correct: true, firstTry: false, tries: 2, supports: 'math_prompted;math_corrected' }] }),
      makeSession({ sessionId: 'mf-2', learner: 'S1', packetId: mPkt2, packetVersion: 'v1', date: '2026-12-06',
        items: [{ activity: 'math_fact', word: '8 + 5', correct: true, firstTry: true, tries: 1, supports: 'math_retained' }] }),
      makeSession({ sessionId: 'mf-3', learner: 'S1', packetId: mPkt3, packetVersion: 'v1', date: '2026-12-07',
        items: [{ activity: 'math_fact', word: '8 + 4', correct: true, firstTry: true, tries: 1, supports: 'math_transferred' }] }),
    ]);
    review.observe(book, 'mf-3', 0, { subject: 'math', skill: 'Addition', date: '2026-12-07', seen: 'new', help: 'none' });
    const mathRec = review.recommend(book, learner.id, 'math', 'Addition');
    expect(mathRec.retained).toBeTruthy();
    expect(mathRec.fresh).toBeTruthy();
    expect(mathRec.comparable).toBe(true);
    expect(mathRec.explanation).toContain('retention');
    expect(mathRec.explanation).toContain('transfer');

    // Reopen and verify both pending and confirmed decisions survive distinctly
    const reopened = review.parse(review.serialize(book));
    expect(reopened.decisions.find(d => d.id === pendingDec.id).status).toBe('pending');
    expect(reopened.decisions.find(d => d.id === confirmedDec.id).status).toBe('confirmed');
    expect(reopened.decisions.find(d => d.id === confirmedDec.id).next).toBe('Move to multi-syllable words');
  });

  it('refuses private student pause files in packets_results_reader with explicit resume guidance', async () => {
    const pauseJson = JSON.stringify({ kind: 'alloflow-reading-pause/2', protection: true, work: 'abc' });
    const res1 = await reader.read(pauseJson, { name: 'pause.json' });
    expect(res1.ok).toBe(false);
    expect(res1.reason).toBe('pause_file');
    expect(res1.why).toMatch(/pause file/i);
    expect(res1.why).toMatch(/continue/i);

    const guidedContinue = '<!doctype html><html><body><script type="application/json" id="pw-place">{"state":{}}</script></body></html>';
    const res2 = await reader.read(guidedContinue, { name: 'Continue-step-4.html' });
    expect(res2.ok).toBe(false);
    expect(res2.reason).toBe('pause_file');
    expect(res2.why).toMatch(/student launcher/i);
  });

  it('mounts the Private Class Review UI cleanly, enforces decision guards, and merges divergent copies with explicit picks', () => {
    const src = readFileSync('packets_learning_review_ui.js', 'utf8');
    expect(src).not.toMatch(/innerHTML|outerHTML|insertAdjacentHTML|\bfetch\b|XMLHttpRequest|WebSocket|\beval\s*\(|new\s+Function|\bAI\b/);

    const dom = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>');
    const doc = dom.window.document;
    const host = doc.getElementById('host');
    const savedFiles = [];
    const sessions = [
      makeSession({
        sessionId: 'ui-s1', learner: 'Blue Heron 7', packetId: 'pf-' + 'c'.repeat(32), packetVersion: 'v1', date: '2026-12-08',
        items: [{ activity: 'word_read', word: 'ship', correct: true, firstTry: true, supports: 'textLarger', helpLevel: 0 }],
      }),
    ];
    const ctrl = reviewUi.mount(host, {
      review,
      getSessions: () => sessions,
      saveFile: (name, body) => { savedFiles.push({ name, body }); return true; },
    });

    // Add class and confirm learner
    host.querySelector('[data-cr-input="class-name"]').value = 'Room 101';
    host.querySelector('[data-cr-action="add-class"]').click();
    host.querySelector('[data-cr-input="learner-code"]').value = 'Blue Heron 7';
    host.querySelector('[data-cr-action="confirm-learner"]').click();

    // Sync loaded return and link it
    host.querySelector('[data-cr-action="sync"]').click();
    host.querySelector('[data-cr-link="ui-s1"]').click();
    expect(host.querySelector('[data-cr-unlink="ui-s1"]')).toBeTruthy();

    // Record an inline teacher observation on the evidence item
    const obsFold = host.querySelector('[data-cr-observe="ui-s1:0"]');
    expect(obsFold).toBeTruthy();
    obsFold.querySelector('[data-cr-obs-field="seen"]').value = 'familiar';
    obsFold.querySelector('[data-cr-obs-field="help"]').value = 'none';
    obsFold.querySelector('[data-cr-obs-save="ui-s1:0"]').click();
    expect(host.textContent).toContain('Seen: familiar');

    // Attempt to confirm progress without unfamiliar evidence -> blocked
    host.querySelector('[data-cr-decision="status"]').value = 'confirmed';
    host.querySelector('[data-cr-decision="conclusion"]').value = 'progress';
    host.querySelector('[data-cr-action="decide"]').click();
    expect(host.querySelector('[role="status"]').textContent).toMatch(/Keep the judgment open/i);

    // Save as pending suggestion with teacher rationale -> succeeds and stays labeled unconfirmed
    host.querySelector('[data-cr-decision="status"]').value = 'pending';
    host.querySelector('[data-cr-decision="conclusion"]').value = 'undecided';
    host.querySelector('[data-cr-decision="note"]').value = 'Waiting for unfamiliar passage next week';
    host.querySelector('[data-cr-action="decide"]').click();
    expect(host.querySelector('[data-cr-decisions]').textContent).toContain('[pending — unconfirmed]');
    expect(host.querySelector('[data-cr-decisions]').textContent).toContain('Waiting for unfamiliar passage next week');
    expect(host.textContent).toContain('Access tools (always preserved): textLarger');

    // Reassign code: preserves earlier owner in roster
    const firstLearnerId = ctrl.getBook().learners[0].id;
    host.querySelector('[data-cr-reassign="' + firstLearnerId + '"]').click();
    expect(host.querySelector('[data-cr-roster]').textContent).toContain('earlier owner');
    // Re-select earlier owner to continue saving & merging their decisions
    const learnerSel = host.querySelector('[data-cr-select="learner"]');
    learnerSel.value = firstLearnerId;
    learnerSel.dispatchEvent(new dom.window.Event('change', { bubbles: true }));

    // Save class record and export decisions CSV (unconfirmed suggestions labeled distinctly)
    host.querySelector('[data-cr-action="save"]').click();
    expect(savedFiles).toHaveLength(1);
    expect(savedFiles[0].name).toMatch(/^Teacher-class-review-.*\.json$/);
    host.querySelector('[data-cr-action="export-csv"]').click();
    expect(savedFiles).toHaveLength(2);
    expect(savedFiles[1].name).toMatch(/^Teacher-class-decisions-.*\.csv$/);
    expect(savedFiles[1].body).toContain('"pending (unconfirmed)"');
    expect(savedFiles[1].body).toContain('"earlier owner"');

    // Compare and merge a divergent copy with a conflicting decision
    const other = review.parse(savedFiles[0].body);
    review.decide(other, other.learners[0].id, 'reading', 'Word read', { status: 'another', next: 'Try unfamiliar passage' });
    ctrl.openFileText(review.serialize(other), true);
    expect(host.querySelector('[data-cr-merge]')).toBeTruthy();

    // Applying merge before choosing a conflict resolution is refused
    host.querySelector('[data-cr-action="apply-merge"]').click();
    expect(host.querySelector('[role="status"]').textContent).toMatch(/Choose which teaching decision/i);

    // Select 'incoming' and apply merge
    const incRadio = host.querySelector('[data-cr-merge] input[type="radio"][value="incoming"]');
    incRadio.checked = true;
    incRadio.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
    host.querySelector('[data-cr-action="apply-merge"]').click();
    expect(host.querySelector('[data-cr-merge]')).toBeNull();
    expect(host.querySelector('[data-cr-decisions]').textContent).toContain('Try unfamiliar passage');
    dom.window.close();
  });

  it('verifies exact downloaded bytes, shows full 1400-char writing and side-by-side conflicts, and offers offline follow-up', async () => {
    const handoff = require('../packets_handoff.js');
    const dom = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>');
    const doc = dom.window.document;
    const host = doc.getElementById('host');
    const savedFiles = [];
    const longWriting = ('Line one has a literal | bar.\n' + 'Explanation text '.repeat(82)).slice(0, 1400);
    expect(longWriting.length).toBe(1400);
    const pkt = 'pf-' + 'd'.repeat(32);
    const sessions = [
      makeSession({
        sessionId: 'write-full-1', learner: 'Blue Heron 7', packetId: pkt, packetVersion: 'v1', date: '2026-12-10',
        items: [{ activity: 'comp_reflect', word: 'Explain', responses: [longWriting] }],
      }),
    ];
    const ctrl = reviewUi.mount(host, {
      review, handoff,
      getSessions: () => sessions,
      saveFile: (name, body) => { savedFiles.push({ name, body }); return true; },
    });

    host.querySelector('[data-cr-input="class-name"]').value = 'Room 101';
    host.querySelector('[data-cr-action="add-class"]').click();
    host.querySelector('[data-cr-input="learner-code"]').value = 'Blue Heron 7';
    host.querySelector('[data-cr-action="confirm-learner"]').click();
    host.querySelector('[data-cr-action="sync"]').click();
    host.querySelector('[data-cr-link="write-full-1"]').click();

    // Full 1,400-character response rendered intact with line break and literal ' | '
    const writingBox = host.querySelector('[data-cr-writing="write-full-1:0"]');
    expect(writingBox).toBeTruthy();
    expect(writingBox.textContent).toContain('literal | bar.');
    expect(writingBox.textContent.length).toBe(1399); // 1400 chars minus the '\n' split into two <p> elements

    // Direct offline follow-up offer rendered without student code
    const offerBox = host.querySelector('[data-cr-followup-offer="comprehension"]');
    expect(offerBox).toBeTruthy();
    expect(offerBox.textContent).toContain('Save follow-up draft');
    expect(offerBox.querySelector('a[href="packets-comprehension.html#open-followup"]')).toBeTruthy();
    expect(offerBox.textContent).not.toContain('Blue Heron 7');

    // Save class record and verify downloaded bytes
    host.querySelector('[data-cr-action="save"]').click();
    expect(savedFiles).toHaveLength(1);
    const verifyInput = host.querySelector('[data-cr-file="verify"]');
    expect(verifyInput).toBeTruthy();

    // Wrong file rejected
    Object.defineProperty(verifyInput, 'files', { configurable: true, value: [{ size: 10, text: async () => '{"wrong":1}' }] });
    verifyInput.dispatchEvent(new dom.window.Event('change'));
    await new Promise(r => setTimeout(r, 0));
    expect(host.querySelector('[role="status"]').textContent).toMatch(/does not match/i);

    // Exact downloaded bytes verified
    Object.defineProperty(verifyInput, 'files', { configurable: true, value: [{ size: savedFiles[0].body.length, text: async () => savedFiles[0].body }] });
    verifyInput.dispatchEvent(new dom.window.Event('change'));
    await new Promise(r => setTimeout(r, 0));
    expect(host.querySelector('[role="status"]').textContent).toMatch(/Verified saved copy/i);
    expect(host.textContent).toContain('Verified saved copy');

    // Sync a conflicting second copy and verify side-by-side comparison text
    sessions.push(makeSession({
      sessionId: 'write-full-1', learner: 'Blue Heron 7', packetId: pkt, packetVersion: 'v1', date: '2026-12-10',
      items: [{ activity: 'comp_reflect', word: 'Explain', responses: ['Alternative conflicting explanation.'] }],
    }));
    host.querySelector('[data-cr-action="sync"]').click();
    const diffCard = host.querySelector('[data-cr-conflict-diff]');
    expect(diffCard).toBeTruthy();
    expect(diffCard.textContent).toContain('literal | bar.');
    expect(diffCard.textContent).toContain('Alternative conflicting explanation.');
    dom.window.close();
  });

  it('integrates inside packets-results.html, warns on beforeunload when unsaved, and clears completely on Start over', async () => {
    const dom = new JSDOM(readFileSync('packets-results.html', 'utf8'), {
      runScripts: 'outside-only',
      url: 'https://offline.test/packets-results.html',
    });
    const w = dom.window;
    w.TextEncoder = TextEncoder;
    w.TextDecoder = TextDecoder;
    w.confirm = () => true;
    w.scrollTo = w.HTMLElement.prototype.scrollIntoView = () => {};
    w.URL.createObjectURL = () => 'blob:offline';
    w.URL.revokeObjectURL = () => {};
    // Pre-attach the lazy-loaded modules (same globals loadLocalScript checks)
    w.AlloPacketLearningReview = review;
    w.AlloPacketLearningReviewUi = reviewUi;

    for (const s of w.document.querySelectorAll('script[src]')) {
      const src = s.getAttribute('src').split('?')[0];
      w.eval(readFileSync(src, 'utf8') + '\n//# sourceURL=' + src);
    }
    await new Promise(r => w.setTimeout(r, 0));

    // Open #class-review-fold and confirm it mounts with accessible section landmarks
    const fold = w.document.getElementById('class-review-fold');
    const body = w.document.getElementById('class-review-body');
    fold.open = true;
    fold.dispatchEvent(new w.Event('toggle'));
    expect(body.querySelector('#cr-sec-roster')).toBeTruthy();
    expect(body.querySelector('#cr-sec-links')).toBeTruthy();
    expect(body.querySelector('#cr-sec-evidence')).toBeTruthy();

    // Make an edit -> beforeunload must preventDefault
    body.querySelector('[data-cr-input="class-name"]').value = 'Room 303';
    body.querySelector('[data-cr-action="add-class"]').click();
    const ev = new w.Event('beforeunload', { cancelable: true });
    w.dispatchEvent(ev);
    expect(ev.defaultPrevented).toBe(true);

    // Click Start over -> cancelling keeps Private Class Review intact
    const startOver = w.document.getElementById('start-over');
    expect(startOver).toBeTruthy();
    startOver.click();
    w.document.getElementById('start-over-no').click();
    expect(fold.open).toBe(true);
    expect(body.textContent).toContain('Room 303');

    // Confirm Start over -> fold closes, body is wiped clean, and beforeunload clears
    startOver.click();
    w.document.getElementById('start-over-yes').click();
    expect(fold.open).toBe(false);
    expect(body.textContent).toBe('');
    const evAfter = new w.Event('beforeunload', { cancelable: true });
    w.dispatchEvent(evAfter);
    expect(evAfter.defaultPrevented).toBe(false);
    w.close();
  });

  it('preserves a 1400-char response with quotes, newline, Unicode, and literal | across both QR/File orders and restarts, and shows unlinked diagnostics + print summary', () => {
    const richWriting = ('She said "look at café — 日本語" | then paused.\n' + 'Evidence detail '.repeat(88)).slice(0, 1400);
    expect(richWriting.length).toBe(1400);
    const pkt = 'pf-' + 'e'.repeat(32);
    const shortQr = makeSession({
      sessionId: 'order-1', learner: 'Heron 9', packetId: pkt, packetVersion: 'v1', qrShort: true,
      items: [{ activity: 'comp_reflect', word: 'Explain', responses: [richWriting.slice(0, 260)] }],
    });
    const fullFile = makeSession({
      sessionId: 'order-1', learner: 'Heron 9', packetId: pkt, packetVersion: 'v1', qrShort: false,
      items: [{ activity: 'comp_reflect', word: 'Explain', responses: [richWriting] }],
    });

    // Order A: QR first -> restart -> full file
    const a1 = review.create();
    review.addResults(a1, [shortQr]);
    const a2 = review.parse(review.serialize(a1));
    const upgraded = review.addResults(a2, [fullFile]);
    expect(upgraded.fuller).toBe(1);
    expect(a2.results.sessions).toHaveLength(1);
    expect(a2.results.sessions[0].items[0].responses[0]).toBe(richWriting);

    // Order B: full file first -> restart -> QR summary
    const b1 = review.create();
    review.addResults(b1, [fullFile]);
    const b2 = review.parse(review.serialize(b1));
    const ignored = review.addResults(b2, [shortQr]);
    expect(ignored.duplicate).toBe(1);
    expect(b2.results.sessions).toHaveLength(1);
    expect(b2.results.sessions[0].items[0].responses[0]).toBe(richWriting);

    // UI shows unlinked diagnostic reason and renders printable summary with unconfirmed label
    const dom = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>');
    const host = dom.window.document.getElementById('host');
    reviewUi.mount(host, { review, getSessions: () => [fullFile] });
    host.querySelector('[data-cr-action="sync"]').click();
    expect(host.textContent).toContain('Activity/version not registered for this class');
    host.querySelector('[data-cr-input="class-name"]').value = 'Room 404';
    host.querySelector('[data-cr-action="add-class"]').click();
    host.querySelector('[data-cr-input="learner-code"]').value = 'Heron 9';
    host.querySelector('[data-cr-action="confirm-learner"]').click();
    host.querySelector('[data-cr-link="order-1"]').click();
    host.querySelector('[data-cr-unlink="order-1"]').click();
    expect(host.textContent).toContain('Held unlinked by earlier undo');
    host.querySelector('[data-cr-link="order-1"]').click();
    host.querySelector('[data-cr-action="decide"]').click();
    host.querySelector('[data-cr-action="print-summary"]').click();
    const sheet = host.querySelector('[data-cr-print-sheet]');
    expect(sheet).toBeTruthy();
    expect(sheet.textContent).toContain('unconfirmed suggestion');
    dom.window.close();
  });

  it('carries a real 1400-char Comprehension player response (quotes, newline, Unicode, literal |) through CSV & JSON into Private Class Review with return filtering', async () => {
    const { webcrypto } = require('node:crypto');
    require('../word_sounds_take_home_loader.js');
    const loader = globalThis.AlloWordSoundsTakeHome;
    const compBuilder = require('../packet_comprehension_builder.js');
    const lesson = compBuilder.buildLesson({
      mode: 'practice', includeModel: false,
      passageId: 'comp_hs_urban_canopy', includeReflect: true, includeOrganizer: false,
    });
    const reflectBlock = lesson.blocks.find(b => b.activity === 'comp_reflect');
    lesson.blocks = [{ ...reflectBlock, items: [reflectBlock.items[0]] }];
    const { html } = compBuilder.buildHtml({ loader, lesson, stationMode: false, adaptiveScaffold: false });

    const downloads = [], urls = new Map();
    const playerDom = new JSDOM(html, {
      url: 'https://school.invalid/comp.html',
      runScripts: 'dangerously',
      beforeParse(win) {
        Object.defineProperty(win, 'crypto', { value: webcrypto });
        win.TextEncoder = TextEncoder;
        win.TextDecoder = TextDecoder;
        win.Blob = class { constructor(parts) { this.body = parts.join(''); this.size = Buffer.byteLength(this.body); } };
        win.URL.createObjectURL = blob => { const u = 'blob:p-' + urls.size; urls.set(u, blob); return u; };
        win.URL.revokeObjectURL = u => urls.delete(u);
        win.HTMLAnchorElement.prototype.click = function () { downloads.push({ ...urls.get(this.href), name: this.download }); };
      },
    });
    const pw = playerDom.window;
    const $p = sel => pw.document.querySelector(sel);
    const nameIn = $p('#learner-name');
    if (nameIn) {
      nameIn.value = 'Canopy 12';
      nameIn.dispatchEvent(new pw.Event('input', { bubbles: true }));
    }
    const startBtn = Array.from(pw.document.querySelectorAll('button')).find(b => /Start/i.test(b.textContent));
    if (startBtn) startBtn.click();

    const rich1400 = ('"Urban trees" cool streets | café — 日本語.\n' + 'Canopy evidence '.repeat(86)).slice(0, 1400);
    expect(rich1400.length).toBe(1400);
    const area = $p('textarea.cp-textarea');
    expect(area).toBeTruthy();
    area.value = rich1400;
    area.dispatchEvent(new pw.Event('input', { bubbles: true }));
    const submitBtn = Array.from(pw.document.querySelectorAll('button')).find(b => /Save.*response|Submit|Check/i.test(b.textContent) && !b.disabled);
    expect(submitBtn).toBeTruthy();
    submitBtn.click();
    for (let step = 0; step < 5 && !$p('[data-save-csv]'); step++) {
      await new Promise(r => setTimeout(r, 40));
      const nextBtn = Array.from(pw.document.querySelectorAll('button')).find(b => /Next|Finish|Done|Continue|See/i.test(b.textContent) && !b.disabled && !b.closest('[data-reading-handoff]'));
      if (nextBtn) nextBtn.click();
    }
    const csvBtn = $p('[data-save-csv]');
    const jsonBtn = $p('[data-save-json]');
    expect(csvBtn).toBeTruthy();
    expect(jsonBtn).toBeTruthy();
    csvBtn.click();
    jsonBtn.click();
    await new Promise(r => setTimeout(r, 80));
    playerDom.window.close();

    const csvFile = downloads.find(d => /\.csv$/i.test(d.name));
    const jsonFile = downloads.find(d => /\.json$/i.test(d.name));
    expect(csvFile).toBeTruthy();
    expect(jsonFile).toBeTruthy();

    const fromCsv = await reader.read(csvFile.body, { name: csvFile.name });
    const fromJson = await reader.read(jsonFile.body, { name: jsonFile.name });
    expect(fromCsv.ok).toBe(true);
    expect(fromJson.ok).toBe(true);
    expect(fromCsv.sessions[0].items[0].responses[0]).toBe(rich1400);
    expect(fromJson.sessions[0].items[0].responses[0]).toBe(rich1400);

    // Sync both into Private Class Review -> deduplicates to 1 attempt, return filter works cleanly
    const uiDom = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>');
    const host = uiDom.window.document.getElementById('host');
    reviewUi.mount(host, { review, getSessions: () => [fromCsv.sessions[0], fromJson.sessions[0]] });
    host.querySelector('[data-cr-action="sync"]').click();
    expect(host.querySelector('[data-cr-return-list]').children).toHaveLength(1);
    const filter = host.querySelector('[data-cr-filter="returns"]');
    filter.value = 'linked';
    filter.dispatchEvent(new uiDom.window.Event('change', { bubbles: true }));
    expect(host.querySelector('[data-cr-return-list]').children).toHaveLength(0);
    const resetBtn = host.querySelector('[data-cr-action="reset-filter"]');
    expect(resetBtn).toBeTruthy();
    resetBtn.click();
    expect(host.querySelector('[data-cr-return-list]').children).toHaveLength(1);
    expect(host.querySelector('[data-cr-summary-strip]').textContent).toContain('0 linked return(s)');
    uiDom.window.close();
  }, 30000);

  it('enforces exact 2 MiB student and 16 MiB teacher byte limits across reader and private class review', async () => {
    expect(reader.MAX_BYTES).toBe(2 * 1024 * 1024);
    expect(reader.MAX_TEACHER_BYTES).toBe(16 * 1024 * 1024);
    expect(review.LIMIT).toBe(16 * 1024 * 1024);

    // Non-JSON student file just above 2 MiB is refused with too_big
    const overStudent = 'a'.repeat(reader.MAX_BYTES + 1);
    const resStudent = await reader.read(overStudent, { name: 'student.csv' });
    expect(resStudent.ok).toBe(false);
    expect(resStudent.reason).toBe('too_big');

    // JSON non-bundle student file at exact 2 MiB is NOT refused for size, at 2 MiB + 1 IS refused with too_big
    const atStudentJson = '{"kind":"not-a-bundle","pad":"' + 'x'.repeat(reader.MAX_BYTES - 32) + '"}';
    expect(reader.byteLength(atStudentJson)).toBe(reader.MAX_BYTES);
    const resAt = await reader.read(atStudentJson, { name: 'at-2mb.json' });
    expect(resAt.reason).not.toBe('too_big');

    const overStudentJson = '{"kind":"not-a-bundle","pad":"' + 'x'.repeat(reader.MAX_BYTES - 31) + '"}';
    expect(reader.byteLength(overStudentJson)).toBe(reader.MAX_BYTES + 1);
    const resOverJson = await reader.read(overStudentJson, { name: 'over-2mb.json' });
    expect(resOverJson.reason).toBe('too_big');

    // Teacher file over 16 MiB is refused by both reader and private class review
    const overTeacher = '{' + ' '.repeat(reader.MAX_TEACHER_BYTES) + '}';
    expect(reader.byteLength(overTeacher)).toBe(reader.MAX_TEACHER_BYTES + 2);
    const resTeacher = await reader.read(overTeacher, { name: 'huge-teacher.json' });
    expect(resTeacher.ok).toBe(false);
    expect(resTeacher.reason).toBe('teacher_too_big');
    expect(() => review.parse(overTeacher)).toThrow(/16 MiB/);
  });

  it('offers opt-in confirmation only for unique label matches and excludes ambiguous shared codes', () => {
    const dom = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>');
    const host = dom.window.document.getElementById('host');
    const sShared = makeSession({ sessionId: 'sh-1', learner: 'Blue Heron 7', items: [{ word: 'ship' }] });
    const sUnique = makeSession({ sessionId: 'un-1', learner: 'Loon 3', items: [{ word: 'chat' }] });
    reviewUi.mount(host, { review, getSessions: () => [sShared, sUnique] });

    // Create two classes both using Blue Heron 7, plus one unique Loon 3
    host.querySelector('[data-cr-input="class-name"]').value = 'Room A';
    host.querySelector('[data-cr-action="add-class"]').click();
    host.querySelector('[data-cr-input="learner-code"]').value = 'Blue Heron 7';
    host.querySelector('[data-cr-action="confirm-learner"]').click();
    host.querySelector('[data-cr-input="learner-code"]').value = 'Loon 3';
    host.querySelector('[data-cr-action="confirm-learner"]').click();

    host.querySelector('[data-cr-input="class-name"]').value = 'Room B';
    host.querySelector('[data-cr-action="add-class"]').click();
    host.querySelector('[data-cr-input="learner-code"]').value = 'Blue Heron 7';
    host.querySelector('[data-cr-action="confirm-learner"]').click();

    host.querySelector('[data-cr-action="sync"]').click();
    // Only 1 unique match (Loon 3), NOT the ambiguous Blue Heron 7
    const reviewBtn = host.querySelector('[data-cr-action="review-batch"]');
    expect(reviewBtn).toBeTruthy();
    expect(reviewBtn.textContent).toContain('1 unique label match');
    reviewBtn.click();
    const preview = host.querySelector('[data-cr-batch-preview]');
    expect(preview.textContent).toContain('Loon 3');
    expect(preview.textContent).not.toContain('Blue Heron 7');

    host.querySelector('[data-cr-action="confirm-batch-links"]').click();
    expect(host.querySelector('[data-cr-unlink="un-1"]')).toBeTruthy();
    expect(host.querySelector('[data-cr-link="sh-1"]')).toBeTruthy();
    dom.window.close();
  });

  it('renames a class to unblock merges, extracts a single class cleanly without mutating the source, and displays live file size', () => {
    const dom = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>');
    const host = dom.window.document.getElementById('host');
    const saved = [];
    const sA = makeSession({ sessionId: 'sp-a', learner: 'A1', items: [{ word: 'ship' }] });
    const sB = makeSession({ sessionId: 'sp-b', learner: 'B1', items: [{ word: 'chat' }] });
    const ctrl = reviewUi.mount(host, {
      review,
      getSessions: () => [sA, sB],
      saveFile: (name, body) => { saved.push({ name, body }); return true; },
    });

    host.querySelector('[data-cr-input="class-name"]').value = 'Room 101';
    host.querySelector('[data-cr-action="add-class"]').click();
    host.querySelector('[data-cr-input="learner-code"]').value = 'A1';
    host.querySelector('[data-cr-action="confirm-learner"]').click();

    host.querySelector('[data-cr-input="class-name"]').value = 'Room 202';
    host.querySelector('[data-cr-action="add-class"]').click();
    host.querySelector('[data-cr-input="learner-code"]').value = 'B1';
    host.querySelector('[data-cr-action="confirm-learner"]').click();

    host.querySelector('[data-cr-action="sync"]').click();
    host.querySelector('[data-cr-action="review-batch"]').click();
    host.querySelector('[data-cr-action="confirm-batch-links"]').click();

    // Rename currently selected Room 202 -> Room 202B
    host.querySelector('[data-cr-input="rename-class"]').value = 'Room 202B';
    host.querySelector('[data-cr-action="rename-class"]').click();
    expect(ctrl.getBook().classes.some(c => c.name === 'Room 202B')).toBe(true);
    expect(host.textContent).toMatch(/Size: \d+\.\d+ \/ 16 MiB/);

    // Split Room 202B into its own standalone validated file
    host.querySelector('[data-cr-action="split-class"]').click();
    expect(saved).toHaveLength(1);
    expect(saved[0].name).toMatch(/^Teacher-class-Room-202B-.*\.json$/);
    const extracted = review.parse(saved[0].body);
    expect(extracted.classes).toHaveLength(1);
    expect(extracted.classes[0].name).toBe('Room 202B');
    expect(extracted.learners.map(l => l.code)).toEqual(['B1']);
    expect(extracted.results.sessions.map(s => s.sessionId)).toEqual(['sp-b']);
    // Original multi-class record remains intact
    expect(ctrl.getBook().classes).toHaveLength(2);
    expect(ctrl.getBook().results.sessions).toHaveLength(2);

    // Independent copy with colliding class name "Room 101" surfaces merge blocker until 1-click resolved
    const otherBook = review.create();
    review.addClass(otherBook, 'Room 101');
    ctrl.openFileText(review.serialize(otherBook), true);
    expect(host.querySelector('[data-cr-merge-blocker="class-name"]')).toBeTruthy();
    expect(host.querySelector('[data-cr-merge-blocker="class-name"]').textContent).toContain('Room 101');

    // 1-click resolve renames local class, clears blocker, and merges cleanly
    host.querySelector('[data-cr-action="resolve-class-collision"]').click();
    expect(host.querySelector('[data-cr-merge-blocker="class-name"]')).toBeNull();
    host.querySelector('[data-cr-action="apply-merge"]').click();
    expect(ctrl.getBook().classes.map(c => c.name)).toContain('Room 101 (local)');
    expect(ctrl.getBook().classes.map(c => c.name)).toContain('Room 101');
    dom.window.close();
  });

  it('refuses catalog-ID activities and registers per-assignment offline .html activities via packets_verify_core to auto-link returns', async () => {
    require('../word_sounds_take_home_loader.js');
    const loader = globalThis.AlloWordSoundsTakeHome;
    const compBuilder = require('../packet_comprehension_builder.js');
    const verifier = require('../packets_verify_core.js');
    const lesson = compBuilder.buildLesson({ mode: 'practice', includeModel: false, passageId: 'comp_hs_urban_canopy', includeReflect: true });
    const { html: catalogHtml } = compBuilder.buildHtml({ loader, lesson, stationMode: false, adaptiveScaffold: false });
    // Stable catalog ID must be refused so two classes using the same catalog passage never cross-link
    expect(() => review.fromActivity(catalogHtml, verifier)).toThrow(/no unique assignment/i);

    // Per-assignment unique ID is accepted and auto-links matching returns
    const assignedLesson = { ...lesson, lessonId: 'pf-' + 'f'.repeat(32) };
    const { html } = compBuilder.buildHtml({ loader, lesson: assignedLesson, stationMode: false, adaptiveScaffold: false });
    const meta = review.fromActivity(html, verifier);

    const dom = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>');
    const host = dom.window.document.getElementById('host');
    const matchingReturn = makeSession({
      sessionId: 'act-match-1', learner: 'Hawk 5', packetId: meta.packetId, packetVersion: meta.revision,
      items: [{ activity: 'comp_reflect', word: 'Explain', responses: ['Student answer.'] }],
    });
    reviewUi.mount(host, {
      review,
      getSessions: () => [matchingReturn],
      ensureVerifier: async () => verifier,
    });

    host.querySelector('[data-cr-input="class-name"]').value = 'Period 1';
    host.querySelector('[data-cr-action="add-class"]').click();
    host.querySelector('[data-cr-input="learner-code"]').value = 'Hawk 5';
    host.querySelector('[data-cr-action="confirm-learner"]').click();
    host.querySelector('[data-cr-action="sync"]').click();
    expect(host.querySelector('[data-cr-link="act-match-1"]')).toBeTruthy();

    // Register the fresh .html activity -> auto-links Hawk 5's matching return immediately
    const actInput = host.querySelector('[data-cr-file="activity"]');
    Object.defineProperty(actInput, 'files', { configurable: true, value: [{ size: html.length, text: async () => html }] });
    actInput.dispatchEvent(new dom.window.Event('change'));
    await new Promise(r => setTimeout(r, 20));
    expect(host.querySelector('[data-cr-unlink="act-match-1"]')).toBeTruthy();
    dom.window.close();
  });

  it('seals a 1400-char result through real packets_qr_crypto, upgrades the shortened QR summary with the full return, and preserves keyboard focus + empty-class removal', async () => {
    const qr = require('../packets_qr_crypto.js');
    const kp = qr.generateKeyPair();
    const longText = ('"Photosynthesis" needs sunlight | water & CO2.\n' + 'Plant detail '.repeat(105)).slice(0, 1400);
    expect(longText.length).toBe(1400);
    const pkt = 'pf-' + 'a'.repeat(32);
    const fullResultJson = {
      kind: 'alloflow-take-home-result',
      format: 'alloflow-packet-result/1',
      version: 1,
      sessionId: 'qr-e2e-1',
      learner: 'Fern 8',
      packetId: pkt,
      packetVersion: '2',
      mode: 'practice',
      form: 'A',
      startedLocal: '2026-12-10 09:00',
      finishedLocal: '2026-12-10 09:05',
      durationS: 300,
      items: [{
        n: 1, itemId: 'reflect-1', activity: 'comp_reflect', word: 'Explain',
        responses: [longText], correct: true, firstTry: true, tries: 1, done: true, scored: false,
      }],
    };
    const sealed = qr.sealResult(fullResultJson, kp.publicKey);
    expect(sealed.code).toBeTruthy();
    expect(sealed.writingShort).toBe(true);
    const unsealed = qr.unsealResult(sealed.code, kp.secretKey);
    expect(unsealed.ok).toBe(true);
    const expanded = unsealed.result;

    const fullCopy = JSON.parse(JSON.stringify(expanded));
    delete fullCopy.qrShort;
    delete fullCopy.qrLeftOut;
    delete fullCopy.qrTruncated;
    fullCopy.items[0].responses = [longText];
    const qrRead = await reader.read(JSON.stringify(expanded), { name: 'qr-return.json' });
    const fullRead = await reader.read(JSON.stringify(fullCopy), { name: 'full-return.json' });
    expect(qrRead.ok).toBe(true);
    expect(fullRead.ok).toBe(true);
    expect(qrRead.sessions[0].qrShort).toBe(4);
    expect(qrRead.sessions[0].items[0].responses[0].length).toBeLessThanOrEqual(260);
    expect(fullRead.sessions[0].items[0].responses[0]).toBe(longText);

    const book = review.create();
    expect(review.addResults(book, [qrRead.sessions[0]]).added).toBe(1);
    const verifiedFull = { ...fullRead.sessions[0], integrity: 'ok' };
    expect(review.addResults(book, [verifiedFull]).fuller).toBe(1);
    expect(book.results.sessions).toHaveLength(1);
    expect(book.results.sessions[0].items[0].responses[0]).toBe(longText);

    // Keyboard focus restoration & safe empty-class removal in UI
    const dom = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>');
    const doc = dom.window.document;
    const host = doc.getElementById('host');
    const ctrl = reviewUi.mount(host, { review, getSessions: () => [fullRead.sessions[0]] });

    host.querySelector('[data-cr-input="class-name"]').value = 'Temp Class';
    host.querySelector('[data-cr-action="add-class"]').click();
    expect(doc.activeElement).toBe(host.querySelector('[data-cr-input="learner-code"]'));
    expect(host.querySelector('[data-cr-action="remove-empty-class"]')).toBeTruthy();
    host.querySelector('[data-cr-action="remove-empty-class"]').click();
    expect(ctrl.getBook().classes).toHaveLength(0);
    expect(doc.activeElement).toBe(host.querySelector('[data-cr-input="class-name"]'));

    host.querySelector('[data-cr-input="class-name"]').value = 'Biology 1';
    host.querySelector('[data-cr-action="add-class"]').click();
    host.querySelector('[data-cr-input="learner-code"]').value = 'Fern 8';
    host.querySelector('[data-cr-action="confirm-learner"]').click();
    expect(host.querySelector('[data-cr-action="remove-empty-class"]')).toBeNull();
    expect(() => review.removeEmptyClass(ctrl.getBook(), ctrl.getBook().classes[0].id)).toThrow(/no confirmed learners/);

    host.querySelector('[data-cr-action="sync"]').click();
    host.querySelector('[data-cr-link="qr-e2e-1"]').click();
    expect(doc.activeElement).toBe(host.querySelector('[data-cr-unlink="qr-e2e-1"]'));
    host.querySelector('[data-cr-unlink="qr-e2e-1"]').click();
    expect(doc.activeElement).toBe(host.querySelector('[data-cr-link="qr-e2e-1"]'));
    dom.window.close();
  });

  it('preserves zero-WCPM oral reading and keeps ungraded pathway_cer_write pending teacher review', async () => {
    const pkt = 'pf-' + 'c'.repeat(32);
    const csv = [
      'format,session_id,learner,packet_id,packet_version,mode,form,started_local,finished_local,duration_s,item_n,item_id,activity,activity_title,scored,word,target,responses,correct,first_try,tries,time_ms,supports,flag',
      `alloflow-packet-result/1,gr-obs-1,Cedar 4,${pkt},2,practice,A,2026-12-10 10:00,2026-12-10 10:04,240,1,wcpm-1,pathway_oral_wcpm,Oral reading observation,0,Passage A,0,0 WCPM,0,0,1,60000,oral_wcpm:0,`,
      `alloflow-packet-result/1,gr-obs-1,Cedar 4,${pkt},2,practice,A,2026-12-10 10:00,2026-12-10 10:04,240,2,cer-1,pathway_cer_write,Quick Evidence Write,0,Claim,,The plant grew faster because of sunlight.,0,0,1,120000,,`,
    ].join('\r\n') + '\r\n';
    const parsed = await reader.read(csv, { name: 'guided-obs.csv' });
    expect(parsed.ok).toBe(true);
    expect(parsed.sessions).toHaveLength(1);
    expect(parsed.sessions[0].items).toHaveLength(2);

    const book = review.create();
    const cls = review.addClass(book, 'Reading Tier 2');
    const student = review.confirmLearner(book, cls.id, 'Cedar 4');
    review.addResults(book, [parsed.sessions[0]]);
    review.link(book, 'gr-obs-1', student.id);

    const oralRows = review.evidence(book, student.id, 'reading', 'Oral reading');
    expect(oralRows).toHaveLength(1);
    expect(oralRows[0].item.responses[0]).toContain('0');
    expect(oralRows[0].written).toBe(true);
    expect(oralRows[0].reviewed).toBe(false);
    expect(oralRows[0].missing).toContain('teacher review');

    const cerRows = review.evidence(book, student.id, 'reading', 'Explain a reading');
    expect(cerRows).toHaveLength(1);
    expect(cerRows[0].item.responses[0]).toBe('The plant grew faster because of sunlight.');
    expect(cerRows[0].written).toBe(true);
    expect(cerRows[0].reviewed).toBe(false);
    expect(cerRows[0].missing).toContain('teacher review');
  });

  it('uses an inline masked password dialog and persistent recovery-code banner instead of window.prompt', async () => {
    const dom = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>');
    const doc = dom.window.document;
    const host = doc.getElementById('host');
    let promptCalled = false;
    dom.window.prompt = () => { promptCalled = true; return 'should-not-be-called'; };
    const saved = [];
    const fakeVault = {
      create: async (pass) => ({ session: { pass }, recoveryCode: 'RECV-9988-7766' }),
      lock: (obj, session) => ({ kind: 'packets-rti-locked/1', pass: session.pass, body: JSON.stringify(obj) }),
      unlock: async (raw, secret) => {
        const env = typeof raw === 'string' ? JSON.parse(raw) : raw;
        if (secret !== env.pass && secret !== 'RECV-9988-7766') throw new Error('Wrong passphrase.');
        return { file: JSON.parse(env.body), session: { pass: env.pass } };
      },
    };
    const ctrl = reviewUi.mount(host, {
      review,
      ensureVault: async () => fakeVault,
      saveFile: (name, body) => { saved.push({ name, body }); return true; },
    });

    host.querySelector('[data-cr-input="class-name"]').value = 'Room 5';
    host.querySelector('[data-cr-action="add-class"]').click();
    const lockChk = host.querySelector('input[type="checkbox"]');
    lockChk.checked = true;
    host.querySelector('[data-cr-action="save"]').click();
    await new Promise(r => setTimeout(r, 20));

    expect(promptCalled).toBe(false);
    const passInput = host.querySelector('[data-cr-pass-input]');
    expect(passInput).toBeTruthy();
    expect(passInput.type).toBe('password');

    // Toggle show/hide
    host.querySelector('[data-cr-pass-toggle]').click();
    expect(host.querySelector('[data-cr-pass-input]').type).toBe('text');
    host.querySelector('[data-cr-pass-toggle]').click();
    expect(host.querySelector('[data-cr-pass-input]').type).toBe('password');

    // Reject <10 chars inline
    host.querySelector('[data-cr-pass-input]').value = 'short';
    host.querySelector('[data-cr-pass-submit]').click();
    await new Promise(r => setTimeout(r, 20));
    expect(host.querySelector('[data-cr-pass-error]').textContent).toMatch(/10 characters/i);
    expect(saved).toHaveLength(0);

    // Valid passphrase locks and shows persistent recovery-code banner
    host.querySelector('[data-cr-pass-input]').value = 'classroom-passphrase-2026';
    host.querySelector('[data-cr-pass-submit]').click();
    await new Promise(r => setTimeout(r, 20));
    expect(saved).toHaveLength(1);
    expect(host.querySelector('[data-cr-recovery-code]').textContent).toBe('RECV-9988-7766');

    // Dismiss hides recovery code
    host.querySelector('[data-cr-recovery-dismiss]').click();
    expect(host.querySelector('[data-cr-recovery-card]')).toBeNull();

    // Reopen locked file via inline unlock dialog (no window.prompt)
    const ctrl2 = reviewUi.mount(host, { review, ensureVault: async () => fakeVault });
    ctrl2.openFileText(saved[0].body, false);
    await new Promise(r => setTimeout(r, 20));
    expect(promptCalled).toBe(false);
    expect(host.querySelector('[data-cr-passphrase-box="unlock"]')).toBeTruthy();
    host.querySelector('[data-cr-pass-input]').value = 'RECV-9988-7766';
    host.querySelector('[data-cr-pass-submit]').click();
    await new Promise(r => setTimeout(r, 20));
    expect(ctrl2.getBook().classes.map(c => c.name)).toEqual(['Room 5']);
    dom.window.close();
  });

  it('refuses private teacher class records, locked files, and teacher drafts in packets_verify_core without exposing class details', () => {
    const verifier = require('../packets_verify_core.js');
    const book = review.create();
    const cls = review.addClass(book, 'Secret Room 404');
    review.confirmLearner(book, cls.id, 'Falcon 19');
    const samples = [
      review.serialize(book),
      JSON.stringify({ kind: 'packets-rti-locked/1', version: 1, hint: 'Secret Room 404', payload: 'abc' }),
      JSON.stringify({ kind: 'alloflow-teacher-draft/1', editor: 'comprehension', title: 'Secret Room 404' }),
    ];
    for (const raw of samples) {
      const parts = verifier.readParts(Buffer.from(raw, 'utf8'));
      expect(parts.ok).toBe(false);
      expect(parts.kind).toBe('teacher_private');
      expect(parts.why).toMatch(/private teacher file/i);
      expect(parts.why).not.toContain('Secret Room 404');
      expect(parts.why).not.toContain('Falcon 19');
    }
  });

  it('toggles body.print-class-review for printable summaries and filters returns by student code or date', () => {
    const dom = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>');
    const doc = dom.window.document;
    const host = doc.getElementById('host');
    let sawPrintClass = false;
    dom.window.print = () => { sawPrintClass = doc.body.classList.contains('print-class-review'); };
    const s1 = makeSession({ sessionId: 'flt-1', learner: 'Maple 3', date: '2026-12-08', items: [{ word: 'ship' }] });
    const s2 = makeSession({ sessionId: 'flt-2', learner: 'Birch 9', date: '2026-12-11', items: [{ word: 'chat' }] });
    reviewUi.mount(host, { review, getSessions: () => [s1, s2] });

    host.querySelector('[data-cr-action="sync"]').click();
    expect(host.querySelectorAll('[data-cr-return-list] > li')).toHaveLength(2);

    const search = host.querySelector('[data-cr-filter="search"]');
    search.value = 'birch';
    search.dispatchEvent(new dom.window.Event('input'));
    expect(host.querySelectorAll('[data-cr-return-list] > li')).toHaveLength(1);
    expect(host.querySelector('[data-cr-return-list]').textContent).toContain('Birch 9');

    search.value = '2026-12-08';
    search.dispatchEvent(new dom.window.Event('input'));
    expect(host.querySelectorAll('[data-cr-return-list] > li')).toHaveLength(1);
    expect(host.querySelector('[data-cr-return-list]').textContent).toContain('Maple 3');

    search.value = 'nobody';
    search.dispatchEvent(new dom.window.Event('input'));
    expect(host.querySelectorAll('[data-cr-return-list] > li')).toHaveLength(0);
    host.querySelector('[data-cr-action="reset-filter"]').click();
    expect(host.querySelectorAll('[data-cr-return-list] > li')).toHaveLength(2);

    host.querySelector('[data-cr-action="print-summary"]').click();
    expect(sawPrintClass).toBe(true);
    dom.window.dispatchEvent(new dom.window.Event('afterprint'));
    expect(doc.body.classList.contains('print-class-review')).toBe(false);
    expect(host.querySelector('[data-cr-print-sheet]').textContent).toContain('Code names only.');
    dom.window.close();
  });

  it('auto-opens Private Class Review when a teacher drops a class record onto the main packets-results.html drop zone', async () => {
    const html = readFileSync('packets-results.html', 'utf8');
    const dom = new JSDOM(html, { runScripts: 'outside-only', url: 'https://school.test/packets-results.html' });
    const w = dom.window;
    w.TextEncoder = TextEncoder;
    w.TextDecoder = TextDecoder;
    w.scrollTo = w.HTMLElement.prototype.scrollIntoView = () => {};
    w.AlloPacketLearningReview = review;
    w.AlloPacketLearningReviewUi = reviewUi;
    for (const s of w.document.querySelectorAll('script[src]')) {
      const src = s.getAttribute('src').split('?')[0];
      w.eval(readFileSync(src, 'utf8') + '\n//# sourceURL=' + src);
    }
    await new Promise(r => setTimeout(r, 30));

    // Drop a roster-only private class record onto the main file input while on #state-empty
    const book = review.create();
    const cls = review.addClass(book, 'Period 4 ELA');
    review.confirmLearner(book, cls.id, 'Cedar 12');
    const raw = review.serialize(book);
    const fileInput = w.document.getElementById('files');
    expect(fileInput).toBeTruthy();
    const fakeFile = new w.File([raw], 'Teacher-class-review-2026-12-28.json', { type: 'application/json' });
    fakeFile.text = async () => raw;
    Object.defineProperty(fileInput, 'files', {
      configurable: true,
      value: [fakeFile],
    });
    fileInput.dispatchEvent(new w.Event('change'));
    await new Promise(r => setTimeout(r, 120));

    expect(w.document.getElementById('state-results').hidden).toBe(false);
    expect(w.document.getElementById('class-review-fold').open).toBe(true);
    expect(w.document.getElementById('class-review-body').textContent).toContain('Period 4 ELA');
    expect(w.document.getElementById('class-review-body').textContent).toContain('Cedar 12');
    dom.window.close();
  });

  it('distinguishes unfinished Your turn partial samples from complete Your turn returns in packets_results_reader', async () => {
    const partialJson = JSON.stringify({ kind: 'packets-reading-return/2', state: 'partial', code: 'K2', assignment: 'a1', answers: {} });
    const completeJson = JSON.stringify({ kind: 'packets-reading-return/2', state: 'complete', code: 'K2', assignment: 'a1', answers: {} });
    const pRes = await reader.read(partialJson, { name: 'your-turn-partial.json' });
    const cRes = await reader.read(completeJson, { name: 'your-turn-complete.json' });
    expect(pRes.ok).toBe(false);
    expect(pRes.reason).toBe('reading_partial');
    expect(pRes.why).toMatch(/does not count as finished/i);
    expect(cRes.ok).toBe(false);
    expect(cRes.reason).toBe('reading_return');
    expect(cRes.why).toMatch(/packets-reading-plan\.html/i);
  });

  it('exports formula-guarded observations CSV, prints observations in the review summary, and clears observations cleanly', () => {
    const dom = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>');
    const doc = dom.window.document;
    const host = doc.getElementById('host');
    const saved = [];
    dom.window.print = () => {};
    const s = makeSession({
      sessionId: 'obs-exp-1', learner: 'Wren 6', date: '2026-12-10',
      items: [{ activity: 'comp_reflect', word: 'Explain', responses: ['Sunlight helps plants make food.'] }],
    });
    const ctrl = reviewUi.mount(host, {
      review,
      getSessions: () => [s],
      saveFile: (name, body, type) => { saved.push({ name, body, type }); return true; },
    });

    host.querySelector('[data-cr-input="class-name"]').value = 'Room 12';
    host.querySelector('[data-cr-action="add-class"]').click();
    host.querySelector('[data-cr-input="learner-code"]').value = 'Wren 6';
    host.querySelector('[data-cr-action="confirm-learner"]').click();
    host.querySelector('[data-cr-action="sync"]').click();
    host.querySelector('[data-cr-link="obs-exp-1"]').click();

    const obsBox = host.querySelector('[data-cr-observe="obs-exp-1:0"]');
    obsBox.querySelector('[data-cr-obs-field="seen"]').value = review.SEEN.includes('unseen') ? 'unseen' : review.SEEN[1];
    obsBox.querySelector('[data-cr-obs-field="help"]').value = 'none';
    obsBox.querySelector('[data-cr-obs-field="rating"]').value = review.RATING.includes('met') ? 'met' : review.RATING[1];
    obsBox.querySelector('[data-cr-obs-field="note"]').value = '=SUM(1,2) independent explanation';
    obsBox.querySelector('[data-cr-obs-save="obs-exp-1:0"]').click();
    const expectedSeen = review.SEEN.includes('unseen') ? 'unseen' : review.SEEN[1];
    const expectedRating = review.RATING.includes('met') ? 'met' : review.RATING[1];

    // Export observations CSV (UTF-8 BOM + formula-guarded note)
    host.querySelector('[data-cr-action="export-obs-csv"]').click();
    expect(saved).toHaveLength(1);
    expect(saved[0].name).toMatch(/^Teacher-class-observations-.*\.csv$/);
    expect(saved[0].body.startsWith('\uFEFF')).toBe(true);
    expect(saved[0].body).toContain('"\'=SUM(1,2) independent explanation"');
    expect(saved[0].body).toContain('"' + expectedSeen + '"');
    expect(saved[0].body).toContain('"' + expectedRating + '"');

    // Printable review summary includes the observation
    host.querySelector('[data-cr-action="print-summary"]').click();
    const sheetText = host.querySelector('[data-cr-print-sheet]').textContent;
    expect(sheetText).toContain('1 teacher observation(s)');
    expect(sheetText).toContain('Teacher observations');
    expect(sheetText).toContain('Material: ' + expectedSeen);
    expect(sheetText).toContain('Rating: ' + expectedRating);

    // Clear observation removes it cleanly
    const clearBtn = host.querySelector('[data-cr-obs-clear="obs-exp-1:0"]');
    expect(clearBtn).toBeTruthy();
    clearBtn.click();
    expect(ctrl.getBook().observations.filter(n => !n.archived)).toHaveLength(0);
    expect(host.querySelector('[data-cr-obs-clear="obs-exp-1:0"]')).toBeNull();
    dom.window.close();
  });

  it('scopes CSV exports and printable summaries to the selected class when chosen', () => {
    const dom = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>');
    const doc = dom.window.document;
    const host = doc.getElementById('host');
    const saved = [];
    dom.window.print = () => {};
    const book = review.create();
    const c1 = review.addClass(book, 'Period 1');
    const c2 = review.addClass(book, 'Period 2');
    const l1 = review.confirmLearner(book, c1.id, 'Alpha 1');
    const l2 = review.confirmLearner(book, c2.id, 'Beta 2');
    const s1 = makeSession({ sessionId: 'sc-1', learner: 'Alpha 1', items: [{ activity: 'comp_reflect', word: 'Explain', responses: ['A1'] }] });
    const s2 = makeSession({ sessionId: 'sc-2', learner: 'Beta 2', items: [{ activity: 'comp_reflect', word: 'Explain', responses: ['B2'] }] });
    review.addResults(book, [s1, s2]);
    review.link(book, 'sc-1', l1.id);
    review.link(book, 'sc-2', l2.id);
    review.observe(book, 'sc-1', 0, { subject: 'reading', skill: 'Explain a reading', seen: review.SEEN[1], help: 'none', rating: review.RATING[1], note: 'P1 obs' });
    review.observe(book, 'sc-2', 0, { subject: 'reading', skill: 'Explain a reading', seen: review.SEEN[1], help: 'none', rating: review.RATING[1], note: 'P2 obs' });
    review.decide(book, l1.id, 'reading', 'Explain a reading', { status: 'confirmed', conclusion: review.CONCLUSIONS[1], next: 'Keep P1 plan', note: 'P1 note' });
    review.decide(book, l2.id, 'reading', 'Explain a reading', { status: 'confirmed', conclusion: review.CONCLUSIONS[1], next: 'Keep P2 plan', note: 'P2 note' });

    const ctrl = reviewUi.mount(host, {
      review,
      saveFile: (name, body) => { saved.push({ name, body }); return true; },
    });
    ctrl.openFileText(review.serialize(book), false);

    // Select Period 2 and switch export/print scope to selected class
    const clsSel = host.querySelector('select[aria-label="Select class"]');
    clsSel.value = c2.id;
    clsSel.dispatchEvent(new dom.window.Event('change'));
    const scopeSel = host.querySelector('[data-cr-export-scope]');
    expect(scopeSel).toBeTruthy();
    scopeSel.value = 'class';
    scopeSel.dispatchEvent(new dom.window.Event('change'));

    host.querySelector('[data-cr-action="export-csv"]').click();
    host.querySelector('[data-cr-action="export-obs-csv"]').click();
    host.querySelector('[data-cr-action="print-summary"]').click();

    expect(saved[0].name).toContain('Period-2');
    expect(saved[0].body).toContain('Beta 2');
    expect(saved[0].body).not.toContain('Alpha 1');
    expect(saved[1].name).toContain('Period-2');
    expect(saved[1].body).toContain('P2 obs');
    expect(saved[1].body).not.toContain('P1 obs');
    const sheetText = host.querySelector('[data-cr-print-sheet]').textContent;
    expect(sheetText).toContain('Period 2');
    expect(sheetText).toContain('Keep P2 plan');
    expect(sheetText).not.toContain('Keep P1 plan');
    dom.window.close();
  });

  it('shows at-a-glance overview counts, quick-jumps to unlinked/unreviewed work, and flags students needing review', () => {
    const dom = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>');
    const doc = dom.window.document;
    const host = doc.getElementById('host');
    const book = review.create();
    const cls = review.addClass(book, 'Room 7');
    const l1 = review.confirmLearner(book, cls.id, 'Oak 1');
    const l2 = review.confirmLearner(book, cls.id, 'Pine 2');
    const sLinked = makeSession({ sessionId: 'ov-1', learner: 'Pine 2', items: [{ activity: 'comp_reflect', word: 'Explain', responses: ['Because of rain.'] }] });
    const sUnlinked = makeSession({ sessionId: 'ov-2', learner: 'Elm 9', items: [{ word: 'ship' }] });
    review.addResults(book, [sLinked, sUnlinked]);
    review.link(book, 'ov-1', l2.id);

    const ctrl = reviewUi.mount(host, { review });
    ctrl.openFileText(review.serialize(book), false);

    const overview = host.querySelector('[data-cr-overview]');
    expect(overview).toBeTruthy();
    expect(overview.textContent).toContain('1 linked · 1 unlinked · 0 conflict(s) · 1 awaiting teacher review');

    // Learner option flags Pine 2 as "(1 to review)"
    const learnerOpts = Array.from(host.querySelectorAll('[data-cr-select="learner"] option')).map(o => o.textContent);
    expect(learnerOpts.some(t => t.includes('Pine 2') && t.includes('(1 to review)'))).toBe(true);
    expect(learnerOpts.some(t => t.includes('Oak 1') && !t.includes('to review'))).toBe(true);

    // Quick-jump to unlinked sets filter to unlinked
    host.querySelector('[data-cr-action="jump-unlinked"]').click();
    expect(host.querySelector('[data-cr-filter="returns"]').value).toBe('unlinked');
    expect(host.querySelectorAll('[data-cr-return-list] > li')).toHaveLength(1);

    // Quick-jump to unreviewed selects Pine 2 directly and flags the skill dropdown too
    host.querySelector('[data-cr-action="jump-unreviewed"]').click();
    expect(host.querySelector('[data-cr-select="learner"]').value).toBe(l2.id);
    const skillOpts = Array.from(host.querySelectorAll('[data-cr-select="skill"] option')).map(o => o.textContent);
    expect(skillOpts.some(t => t.includes('(1 to review)'))).toBe(true);
    dom.window.close();
  });

  it('shows a first-to-latest change comparison strip separating usual access tools from answer clues', () => {
    const dom = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>');
    const host = dom.window.document.getElementById('host');
    const book = review.create();
    const cls = review.addClass(book, 'Room 9');
    const student = review.confirmLearner(book, cls.id, 'Lark 4');
    const s1 = makeSession({
      sessionId: 'chg-1', learner: 'Lark 4', date: '2026-12-01',
      items: [{ activity: 'word_reading', word: 'ship', correct: true, firstTry: false, tries: 2, supports: 'large_print,hint' }],
    });
    const s2 = makeSession({
      sessionId: 'chg-2', learner: 'Lark 4', date: '2026-12-09',
      items: [{ activity: 'word_reading', word: 'chat', correct: true, firstTry: true, tries: 1, supports: 'large_print' }],
    });
    review.addResults(book, [s1, s2]);
    review.link(book, 'chg-1', student.id);
    review.link(book, 'chg-2', student.id);
    review.observe(book, 'chg-1', 0, { subject: 'reading', skill: 'Word reading', seen: 'familiar', help: 'clue', rating: review.RATING[1] });
    review.observe(book, 'chg-2', 0, { subject: 'reading', skill: 'Word reading', seen: review.SEEN[2], help: 'none', rating: review.RATING[1] });

    const ctrl = reviewUi.mount(host, { review });
    ctrl.openFileText(review.serialize(book), false);

    const changeEl = host.querySelector('[data-cr-change-summary]');
    expect(changeEl).toBeTruthy();
    expect(changeEl.textContent).toContain('Change across 2 attempts');
    expect(changeEl.textContent).toContain('2026-12-01');
    expect(changeEl.textContent).toContain('2026-12-09');
    expect(changeEl.textContent).toContain('material: familiar');
    expect(changeEl.textContent).toContain('material: ' + review.SEEN[2]);
    expect(changeEl.textContent).toContain('no answer clues');
    dom.window.close();
  });
});
