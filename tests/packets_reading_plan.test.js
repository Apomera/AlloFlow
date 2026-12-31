import { describe, it, expect } from 'vitest';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const m = require('../packets_reading_plan.js');
const c = require('../packets_reading_lessons.js');
const catalog = require('../packets_starter_packs.js');

const options = {
  group: 'RIVER7', codes: 'FALCON8 FOX3', start: '2025-12-10', due: '2025-12-17',
  language: 'es', week: 3, band: 'ms', set: 1,
  levels: { word: 'bridge', sentence: 'builder', meaning: 'advanced' },
  reasons: { word: 'work', sentence: 'work', meaning: 'sample' }
};

function newClass(overrides) {
  const study = m.emptyStudy();
  const p = m.addGroup(study, { ...options, ...overrides });
  return { study, p };
}

function attempt(p, phase = 'apply', date = p.start, code = p.codes[0]) {
  const a = m.emptyAttempt(m.task(p, phase), code, 'file');
  a.date = date;
  for (const target of m.TARGETS) a.answers[target] = { response: 'an answer', mode: 'typed', help: 'none' };
  return a;
}

function rate(study, p, a, changes) {
  const { row } = m.register(study, a);
  const marks = Object.fromEntries(m.TARGETS.map(k => [k, { level: 'independent' }]));
  return m.rate(study, p, row, { ...marks, ...changes });
}

describe('A teaching plan for more than one reading level', () => {
  it('offers a specific teaching move for every recorded pattern and a spelling goal at every level', () => {
    for (const target of m.TARGETS) {
      for (const error of Object.keys(m.ERRORS[target])) expect(c.teachingMoves[target][error].length).toBeGreaterThan(50);
    }
    expect(Object.keys(c.spellingGoals)).toEqual(Object.keys(c.skillNames.word));
  });

  it('mixes real catalog stages from the selected age band, level and week', () => {
    for (const band of ['ms', 'hs']) for (let week = 1; week <= 12; week++) {
      for (const [i, word] of ['bridge', 'builder', 'advanced'].entries()) {
        const p = m.makePlan({ ...options, week, band, levels: { ...options.levels, word } });
        const config = m.unitConfig(p, catalog);
        expect(config.sources).toEqual([i + 1, 2, 3].map(n => 'oer_' + band + '_t' + n + '_w' + week));
        expect(config.stages.map(s => s.activity.split('_')[0])).toEqual(['morph', 'gram', 'comp']);
        expect(config.homeLanguages).toEqual(['es']);
      }
    }
    const { p } = newClass({ levels: { ...options.levels, word: 'sound' } });
    expect(m.unitConfig(p, catalog).stages).toHaveLength(2);
    expect(c.lesson(p, 'apply').skill.word).toMatch(/sh and ch/);
    expect(() => m.makePlan({ ...options, reasons: {} })).toThrow();
    expect(() => m.makePlan({ ...options, due: options.start })).toThrow();
    expect(() => m.makePlan({ ...options, set: 5 })).toThrow();
    expect(() => m.roster('K7 k7')).toThrow();
    expect(() => m.roster('=formula')).toThrow();
    expect(() => m.date('2025-02-29')).toThrow();
    expect(m.plusDays('2024-02-28', 1)).toBe('2024-02-29');
  });

  it('keeps the teaching example, scored tasks and spare separate across all 80 sets of words', () => {
    const { p } = newClass();
    for (const word of Object.keys(c.skillNames.word)) {
      const words = new Set(), texts = new Set();
      for (let set = 1; set <= 4; set++) for (const phase of c.phases) {
        const material = c.lesson({ ...p, set, levels: { ...p.levels, word } }, phase);
        const { learner, keys } = material;
        for (const value of [learner.word, learner.invented, keys.spell]) {
          expect(words.has(value)).toBe(false);
          words.add(value);
        }
        expect(JSON.stringify(learner)).not.toMatch(new RegExp('\\b' + keys.spell + '\\b', 'i'));
        expect(learner.second.length).toBeGreaterThan(15);
        expect(texts.has(learner.passage)).toBe(false);
        texts.add(learner.passage);
      }
      expect(words.size).toBe(60);
    }
  });

  it('withholds reading, spelling and invented words from weekly and Guided Reading practice', () => {
    const playlist = require('../packet_playlist_builder.js');
    const windowBuilder = require('../packet_pathway_builder.js');
    const words = new Set();
    function collect(o) {
      for (const token of JSON.stringify(o).toLowerCase().match(/\b[a-z]+\b/g) || []) words.add(token);
    }
    for (const unit of [...catalog.MS_READING_UNITS, ...catalog.HS_READING_UNITS]) {
      const config = { ...unit.buildConfig, stages: unit.buildConfig.stages.filter(s => /^(comp_|gram_|morph_)/.test(s.activity)) };
      const weekly = playlist.lessonFromPlaylist(config);
      collect([weekly.blocks, weekly.stretchItems]);
    }
    for (let step = 1; step <= 16; step++) {
      const data = windowBuilder.buildPayload({ currentStep: step, radius: 0, schoolMode: true });
      collect([data.items, data.books, data.storyForms, data.warmUpCards]);
    }
    for (const word of Object.keys(c.skillNames.word)) for (let set = 1; set <= 4; set++) {
      for (const phase of ['apply', 'later', 'spare']) {
        const q = c.lesson({ ...options, set, levels: { ...options.levels, word } }, phase);
        for (const term of [q.learner.word, q.learner.invented, q.keys.spell]) {
          expect(words.has(term), [word, set, phase, term].join('/')).toBe(false);
        }
      }
    }
  }, 20000);

  it('never prints a dictated word in the learner material or an earlier sample in the set', () => {
    const languages = Object.keys(c.languages);
    expect(languages.length).toBeGreaterThanOrEqual(23);
    let count = 0;
    for (const language of languages) for (let set = 1; set <= 4; set++) {
      for (const word of Object.keys(c.skillNames.word)) for (const sentence of Object.keys(c.skillNames.sentence)) {
        for (const meaning of Object.keys(c.skillNames.meaning)) {
          let earlier = '';
          for (const phase of c.phases) {
            const q = c.lesson({ language, set, levels: { word, sentence, meaning } }, phase);
            earlier += ' ' + JSON.stringify(q.learner);
            expect(earlier).not.toMatch(new RegExp('\\b' + q.keys.spell + '\\b', 'i'));
            count++;
          }
        }
      }
    }
    // Four sets, 4 × 3 × 3 skill combinations and five phases per language.
    expect(count).toBe(languages.length * 4 * 4 * 3 * 3 * 5);
  });

  it('uses 80 contextual lines without showing a different reserved response or the clock repair', () => {
    const lines = new Map(), reserved = new Set();
    for (let set = 1; set <= 4; set++) for (const phase of c.phases) for (const word of Object.keys(c.skillNames.word)) {
      const plan = { ...options, set, levels: { ...options.levels, word } }, q = c.lesson(plan, phase);
      const a = q.learner;
      expect(a.line).toMatch(new RegExp('\\b' + a.word + '\\b', 'i'));
      lines.set(a.line, a.word);
      if (phase !== 'model' && phase !== 'entry') [a.word, a.invented, q.keys.spell].forEach(w => reserved.add(w));
      if (set === 4 && phase === 'entry') expect(a.line).not.toMatch(/clock|date|repair|guidebook|fixed/);
    }
    expect(lines.size).toBe(80);
    for (const [line, word] of lines) {
      for (const term of line.toLowerCase().match(/[a-z]+/g)) if (term !== word) expect(reserved.has(term)).toBe(false);
    }
  });

  it('keeps an earlier word line but holds the reading inference it suggested', () => {
    for (const [set, word, meaning] of [[2,'builder','builder'],[2,'advanced','builder'],[3,'bridge','builder'],
      [3,'bridge','advanced'],[4,'bridge','advanced'],[4,'builder','advanced'],[4,'advanced','advanced']]) {
      const { p, study } = newClass({ set, levels: { word, sentence: 'builder', meaning } });
      p.version = c.PREVIOUS;
      const row = rate(study, p, attempt(p, 'entry'));
      expect(m.evidence(study, p, row, 'meaning')).toMatchObject({ retired: true, independent: false });
      expect(m.evidence(study, p, row, 'word').independent).toBe(true);
      if (set === 4 && word === 'bridge') expect(c.lesson(p, 'entry').learner.line).toContain('fixed the clock');
      expect(c.retiredSample({ ...p, version: c.VERSION }, 'entry', 'meaning')).toBe(false);
    }
  });

  it('keeps 16 independent sentence situations separate from each reading passage', () => {
    const seen = new Set();
    for (let set = 1; set <= 4; set++) for (const phase of m.PHASES) {
      for (const sentence of ['bridge', 'builder', 'advanced']) {
        const plan = { ...options, set, levels: { ...options.levels, sentence } };
        const fresh = c.lesson(plan, phase);
        const old = c.lesson({ ...plan, version: c.PREVIOUS }, phase);
        expect(fresh.learner.sentence).not.toBe(old.learner.sentence);
        expect(fresh.learner.passage.toLowerCase()).not.toContain(fresh.keys.sentence.split('. ')[0].toLowerCase());
        expect(c.retiredSample(plan, phase, 'sentence')).toBe(false);
        expect(c.retiredSample(plan, phase, 'meaning')).toBe(false);
        seen.add(fresh.learner.sentence);
      }
    }
    expect(seen.size).toBe(48);
  });

  it('gives teachers distinct reasoning for all 20 two-source and contrast keys without showing it to learners', () => {
    const comparisons = new Set(), expectations = new Set();
    for (let set = 1; set <= 4; set++) for (const phase of c.phases) {
      const current = c.lesson({ ...options, set, version: c.VERSION }, phase);
      const comparison = current.keys.meaning.split(' Accept')[0];
      const expectation = current.keys.sentence.split(' Accept')[0].split('. ')[1];
      expect(comparison.length).toBeGreaterThan(88);
      expect(expectation.length).toBeGreaterThan(25);
      expect(JSON.stringify(current.learner)).not.toContain(expectation);
      expect(JSON.stringify(current.learner)).not.toContain(comparison);
      comparisons.add(comparison);
      expectations.add(expectation);
    }
    expect(comparisons.size).toBe(20);
    expect(expectations.size).toBe(20);
  });

  it('reopens a version 3 plan and marks only the old modeled sentence for a new check', () => {
    const { p, study } = newClass();
    expect(c.lesson(p, 'apply').learner.passage).not.toMatch(/although|rerun/i);
    expect(c.lesson(p, 'apply').learner.question).toContain('two later races');
    p.version = c.PREVIOUS;
    const original = c.lesson(p, 'apply');
    expect(original.learner.passage).toContain('Although the blue boat finished first');
    expect(original.keys.sentence).toContain('Although the blue boat finished first');
    expect(original.keys.spell).toBe('nutmeg');
    const first = rate(study, p, attempt(p));
    expect(m.evidence(study, p, first, 'sentence')).toMatchObject({ independent: false, retired: true });
    for (const k of ['word', 'spell', 'meaning']) expect(m.evidence(study, p, first, k).independent).toBe(true);
    const copy = m.restore(JSON.parse(JSON.stringify(study)));
    expect(c.lesson(copy.plans[0], 'apply')).toEqual(original);
    expect(m.opsSummary(copy).independent).toBe(3);
    expect(m.nextGroups(copy).find(g => g.key === 'sentence' && g.codes.includes('FALCON8')).freshPlan).toBe(true);
    const revised = m.addGroup(copy, { ...options, group: 'FRESH' });
    const repeated = rate(copy, revised, attempt(revised));
    expect(m.evidence(copy, revised, repeated, 'meaning').fresh).toBe(false);
    expect(() => m.register(copy, { ...attempt(revised), version: c.PREVIOUS })).toThrow(/version/);
  });

  it('reserves a new meaning check for earlier combinations that included an answer clue', () => {
    for (const [set, phase, sentence, meaning] of [[1, 'entry', 'bridge', 'builder'], [2, 'apply', 'advanced', 'bridge'],
      [2, 'spare', 'builder', 'bridge'], [3, 'spare', 'bridge', 'bridge'], [4, 'later', 'bridge', 'bridge']]) {
      const { p, study } = newClass({ set, levels: { word: 'bridge', sentence, meaning } });
      p.version = c.PREVIOUS;
      const row = rate(study, p, attempt(p, phase));
      expect(m.evidence(study, p, row, 'meaning')).toMatchObject({ independent: false, retired: true, note: expect.stringContaining('reading clue') });
      expect(m.evidence(study, p, row, 'sentence').retired).toBe(false);
      expect(c.retiredSample({ ...p, version: c.VERSION }, phase, 'meaning')).toBe(false);
    }
  });

  it('keeps an old task and key together while holding affected observations', () => {
    const { p, study } = newClass();
    const current = c.lesson(p, 'apply');
    expect(current.keys.spell).toBe('nutmeg');
    p.version = c.PRIOR;
    const old = c.lesson(p, 'apply');
    expect(old.keys.spell).toBe('insect');
    expect(old.learner.word).toBe('contest');
    const row = rate(study, p, attempt(p));
    expect(m.evidence(study, p, row, 'word')).toMatchObject({ retired: true, independent: false });
    expect(m.evidence(study, p, row, 'spell')).toMatchObject({ retired: true, independent: false });
    expect(m.evidence(study, p, row, 'sentence')).toMatchObject({ retired: true, independent: false });
    expect(m.evidence(study, p, row, 'meaning').independent).toBe(true);
    const restored = m.restore(JSON.parse(JSON.stringify(study)));
    expect(c.lesson(restored.plans[0], 'apply')).toEqual(old);
    expect(m.task(restored.plans[0], 'apply').version).toBe(c.PRIOR);
    expect(m.opsSummary(restored).independent).toBe(1);
    const updated = m.addGroup(restored, { ...options, group: 'NEW3' });
    expect(updated.version).toBe(c.VERSION);
    expect(() => m.register(restored, { ...attempt(updated), version: c.PRIOR })).toThrow(/version/);
  });

  it('makes a standalone task without codes, keys, a network or a saved roster', () => {
    for (const language of Object.keys(c.languages)) {
      const { p } = newClass({ language });
      const html = m.studentHtml(p, 'apply');
      expect(html).not.toMatch(/FALCON8|FOX3|insect|nutmeg|localStorage|sessionStorage|XMLHttpRequest|fetch\(/i);
      expect(html).toContain("connect-src 'none'");
      const doc = new JSDOM(html).window.document;
      const task = JSON.parse(doc.getElementById('task').textContent);
      expect(task.body.directions).toEqual(c.languages[language]);
      expect(task.body.passage).toContain('boat');
      expect(task).not.toHaveProperty('keys');
      expect(doc.querySelectorAll('script[src],link[href],form[action]')).toHaveLength(0);
      for (const target of m.TARGETS) expect(doc.querySelector('#' + target + '-response').labels.length).toBeGreaterThan(0);
      doc.defaultView.close();
    }
  });
});

describe('Return, review and recovery', () => {
  it('keeps the first return and only resumes the same task for the same reader', () => {
    const { study, p } = newClass();
    const a = attempt(p);
    a.state = 'partial';
    a.answers.meaning = { response: '', help: 'skip', mode: 'typed' };
    expect(m.register(study, a).status).toBe('partial');
    expect(m.register(study, a).status).toBe('duplicate');
    expect(m.ledger(p, 'apply')[0].status).toBe('Partial');
    expect(m.nextGroups(study).some(g => g.action.includes('Recover'))).toBe(true);
    expect(m.opsSummary(study).received).toBe(0);
    expect(() => m.register(study, { ...a, code: p.codes[1] })).toThrow(/different learner/);
    expect(() => m.register(study, { ...a, assignment: 'other' })).toThrow();
    expect(() => m.register(study, { ...a, code: 'K99' })).toThrow();
    expect(() => m.register(study, { ...a, rule: 'other' })).toThrow();
    expect(() => m.register(study, { ...a, date: '2999-01-01' })).toThrow();
    expect(() => m.register(study, attempt(p))).toThrow(/different response/);
    const done = { ...attempt(p), attempt: a.attempt };
    const omit = structuredClone(done);
    omit.answers.word = { mode: 'oral', help: 'skip', response: '' };
    expect(() => m.register(study, omit)).toThrow(/omits/);
    expect(m.register(study, done).status).toBe('resumed');
    expect(m.register(study, done).status).toBe('duplicate');
    const changed = structuredClone(done);
    changed.answers.meaning.response = 'overwritten';
    expect(() => m.register(study, changed)).toThrow();
    expect(p.attempts).toHaveLength(1);
    expect(m.opsSummary(study).received).toBe(1);
    expect(m.restore(JSON.parse(JSON.stringify(study)))).toEqual(study);
  });

  it('keeps the earliest saved writing after corrections, duplicate submissions and reopening', () => {
    const { study, p } = newClass();
    const a = attempt(p);
    a.state = 'partial';
    a.answers.word.response = 'bit';
    m.register(study, a);
    const another = structuredClone(a);
    another.answers.word.response = 'bat';
    m.register(study, another);
    const done = structuredClone(another);
    done.answers.word.response = 'bag';
    done.state = 'complete';
    const final = m.register(study, done).row;
    expect(final.data.firstSaved).toEqual({ word: 'bit' });
    expect(final.data.answers.word.response).toBe('bag');
    expect(m.register(study, done).status).toBe('duplicate');
    expect(m.restore(JSON.parse(JSON.stringify(study)))).toEqual(study);
    const second = attempt(p, 'apply', p.start, 'FOX3');
    expect(() => m.register(study, { ...second, firstSaved: { word: 'x'.repeat(1201) } })).toThrow();
    second.firstSaved = { word: 'bo', secret: 'ignored' };
    expect(m.register(study, second).row.data.firstSaved).toEqual({ word: 'bo' });
    expect(() => m.register(study, { ...second, firstSaved: { word: 'bug' } })).toThrow(/draft/);
    expect(JSON.stringify(m.historyFor(study, 'FALCON8'))).not.toMatch(/"bit"|"bag"/);
  });

  it('holds early partial exposure and reported support across resume, repeat imports and restoration', () => {
    const { study, p } = newClass({ codes: 'K1' });
    rate(study, p, attempt(p));
    const partial = attempt(p, 'later', '2025-12-11');
    partial.answers.word.help = 'model';
    partial.access = 'together';
    partial.state = 'partial';
    expect(m.register(study, partial).status).toBe('partial');
    const done = { ...attempt(p, 'later', p.due), attempt: partial.attempt };
    const row = rate(study, p, done);
    expect(row.data.firstDate).toBe(partial.date);
    expect(row.ratings.word.level).toBe('supported');
    expect(row.ratings.meaning.level).toBe('supported');
    expect(row.data.answers.word.help).toBe('none');
    expect(m.evidence(study, p, row, 'spell')).toMatchObject({ independent: false, early: true });
    expect(m.opsSummary(study).checked).toBe(0);
    expect(m.register(study, done).status).toBe('duplicate');
    expect(m.restore(JSON.parse(JSON.stringify(study)))).toEqual(study);
    const spare = attempt(p, 'spare', p.due);
    expect(() => m.register(study, { ...spare, firstDate: '2025-12-18' })).toThrow();
    const other = rate(study, p, { ...spare, firstDate: '2025-12-16', history: { word: 'clue', access: 'heard' } });
    expect(m.evidence(study, p, other, 'meaning')).toMatchObject({ early: true, listened: true });
    expect(other.ratings.word.level).toBe('supported');
  });

  it('keeps a word or spelling concern open across different prefixes at the same level', () => {
    const levels = { ...options.levels, word: 'builder' };
    const { study, p } = newClass({ levels, codes: 'K1' });
    rate(study, p, attempt(p), { word: { level: 'developing', error: 'part' } });
    const next = m.addGroup(study, { ...options, levels, codes: 'K1', start: '2025-12-17', due: '2025-12-24', set: 2 });
    rate(study, next, attempt(next, 'apply', next.start));
    const help = m.nextGroups(study).find(g => g.key === 'word' && g.action === 'Teach in a small group');
    expect(help.plan.id).toBe(p.id);
    expect(help.target).toContain('re-');
  });

  it('distinguishes a missing return, absence, unobserved skill, support and a fresh response', () => {
    const { study, p } = newClass();
    expect(m.nextGroups(study).every(g => g.action === 'Collect a starting sample')).toBe(true);
    m.setAbsent(p, 'FOX3', 'apply', true);
    const a = attempt(p);
    a.access = 'heard';
    a.answers.word.mode = 'oral';
    a.answers.word.help = 'directions';
    a.answers.spell = { mode: 'paper', response: '', help: 'skip' };
    a.answers.sentence.help = 'clue';
    const row = rate(study, p, a, { sentence: { level: 'independent', error: 'contrast' } });
    expect(m.evidence(study, p, row, 'word').independent).toBe(true);
    expect(row.ratings.spell.level).toBe('unseen');
    expect(row.ratings.sentence.level).toBe('supported');
    expect(m.evidence(study, p, row, 'meaning')).toMatchObject({ listened: true, independent: false, level: 'supported' });
    const groups = m.nextGroups(study);
    expect(groups.some(g => g.focus === 'Missed the contrast' && g.codes[0] === 'FALCON8')).toBe(true);
    expect(groups.filter(g => g.codes.includes('FOX3')).every(g => g.action === 'Offer the missed task')).toBe(true);
    expect(m.opsSummary(study)).toMatchObject({ expected: 2, received: 1, absent: 1, attempted: 3, independent: 1 });
    rate(study, p, attempt(p, 'apply', p.start, 'FOX3'), { word: { level: 'developing', error: 'join' } });
    expect(m.opsSummary(study).absent).toBe(0);
    expect(m.nextGroups(study).some(g => g.focus === 'Could not blend the parts')).toBe(true);
    const snapshot = JSON.parse(JSON.stringify(study));
    expect(m.restore(snapshot)).toEqual(study);
    snapshot.plans[0].attempts[0].reviewed = '2999-02-01';
    expect(() => m.restore(snapshot)).toThrow(/date/);
  });

  it('requires a prior application, a new prompt and a real interval for delayed evidence', () => {
    const { study, p } = newClass({ codes: 'K1' });
    const a = rate(study, p, attempt(p, 'later', '2025-12-12'));
    expect(m.evidence(study, p, a, 'word')).toMatchObject({ early: true, independent: false });
    const applied = rate(study, p, attempt(p));
    expect(m.opsSummary(study)).toMatchObject({ due: 1, checked: 0, acknowledged: 0 });
    const newSample = rate(study, p, attempt(p, 'spare', p.due));
    expect(m.evidence(study, p, newSample, 'word')).toMatchObject({ fresh: true, early: false, independent: true });
    expect(m.opsSummary(study)).toMatchObject({ checked: 1, independent: 4 });
    expect(m.nextGroups(study)).toHaveLength(0);
    const second = m.addGroup(study, { ...options, codes: 'K1', start: '2025-12-18', due: '2025-12-25' });
    const repeated = rate(study, second, attempt(second));
    expect(m.evidence(study, second, repeated, 'word')).toMatchObject({ fresh: false, independent: false });
    expect(m.evidence(study, p, applied, 'word').independent).toBe(true);
    expect(m.opsSummary(study)).toMatchObject({ checked: 1, due: 2, independent: 4 });
  });

  it('logs one group lesson, protects first responses and schedules only the readers taught', () => {
    const { study, p } = newClass({ codes: 'FALCON8 FOX3 K4' });
    const needs = { word: { level: 'developing', error: 'join' } };
    for (const reader of p.codes) rate(study, p, attempt(p, 'apply', p.start, reader), needs);
    const before = JSON.stringify(p.attempts);
    const log = { source: 'apply', key: 'word', codes: ['FALCON8', 'FOX3'], error: 'join',
      method: 'model', minutes: 5, date: '2025-12-16', due: '2025-12-23' };
    for (const broken of [{ minutes: 0 }, { method: 'unknown' }, { codes: ['K9'] }, { codes: [] },
      { codes: ['FOX3','FOX3'] }, { source: 'entry' }, { due: log.date }, { date: '2999-01-01' }]) {
      expect(() => m.logLesson(p, { ...log, ...broken })).toThrow();
    }
    const saved = m.logLesson(p, log);
    expect(() => m.logLesson(p, log)).toThrow(/already/);
    expect(JSON.stringify(p.attempts)).toBe(before);
    expect(m.opsSummary(study)).toMatchObject({ lessons: 1, attendances: 2, teachingMinutes: 5, independent: 9, checked: 0 });
    const group = m.nextGroups(study).filter(g => g.key === 'word');
    expect(group.find(g => g.action === 'Teach in a small group').codes).toEqual(['K4']);
    expect(group.find(g => g.action === 'Follow up after teaching')).toMatchObject({
      due: log.due, phase: 'later', codes: log.codes, source: 'apply'
    });
    expect(m.ledger(p, 'later', p.due).map(s => s.status)).toEqual(['Scheduled','Scheduled','Missing']);
    const single = m.historyFor(study, 'FOX3');
    expect(single.find(r => r.lessonId)).toMatchObject({ minutes: 5, method: 'Modeled the skill', due: log.due });
    expect(JSON.stringify(single)).not.toMatch(/FALCON8|K4|an answer/);
    expect(single.find(r => r.phase === 'apply').marks.word.summary).toContain('Could not blend the parts');
    expect(m.historyFor(study, 'K4').some(row => row.lessonId)).toBe(false);
    expect(m.historyFor(study, 'K9')).toEqual([]);
    m.logLesson(p, { ...saved, minutes: 6 });
    expect(m.opsSummary(study)).toMatchObject({ lessons: 1, attendances: 2, teachingMinutes: 6 });
    const early = rate(study, p, attempt(p, 'later', p.due));
    expect(m.evidence(study, p, early, 'word')).toMatchObject({ independent: false, early: true });
    expect(m.evidence(study, p, early, 'meaning').independent).toBe(true);
    expect(m.opsSummary(study).checked).toBe(0);
    const backup = JSON.parse(JSON.stringify(study));
    expect(m.restore(backup)).toEqual(study);
    backup.plans[0].lessons.push(saved);
    expect(() => m.restore(backup)).toThrow(/lesson/);
    const check = rate(study, p, attempt(p, 'spare', log.due));
    expect(m.evidence(study, p, check, 'word').independent).toBe(true);
    expect(m.opsSummary(study).checked).toBe(1);
    expect(m.nextGroups(study).some(g => g.codes.includes('FALCON8'))).toBe(false);
  });

  it('never sends a learner back to the same spare or converts teaching into credit', () => {
    const { study, p } = newClass({ codes: 'K1' });
    rate(study, p, attempt(p));
    const trouble = { sentence: { level: 'supported', error: 'contrast' } };
    rate(study, p, attempt(p, 'later', p.due), trouble);
    const log = { source: 'later', key: 'sentence', codes: ['K1'], error: 'contrast',
      method: 'guided', minutes: 6, date: p.due, due: '2025-12-24' };
    m.logLesson(p, log);
    expect(m.ledger(p, 'spare', p.due)[0]).toMatchObject({ status: 'Scheduled', due: log.due });
    expect(m.nextGroups(study)[0]).toMatchObject({ action: 'Follow up after teaching', phase: 'spare' });
    const last = rate(study, p, attempt(p, 'spare', log.due), trouble);
    expect(m.nextGroups(study)[0]).toMatchObject({ action: 'Teach in a small group', source: 'spare' });
    m.logLesson(p, { ...log, source: 'spare', date: log.due, due: '2025-12-31' });
    expect(m.nextGroups(study)[0]).toMatchObject({ action: 'Plan a new sample', freshPlan: true });
    expect(m.evidence(study, p, last, 'sentence').independent).toBe(false);
    expect(m.restore(JSON.parse(JSON.stringify(study)))).toEqual(study);
  });

  it('opens an earlier teacher file without losing records and detects missing new lesson lists', () => {
    const { study, p } = newClass();
    rate(study, p, attempt(p));
    const old = JSON.parse(JSON.stringify(study));
    delete old.plans[0].lessons;
    expect(() => m.restore(old)).toThrow(/lessons/);
    old.kind = 'packets-reading-plan/2';
    expect(m.restore(old)).toEqual(study);
  });

  it('separates missing, absent, unfinished and reviewed returns and counts only distinct weeks of activity', () => {
    const { p, study } = newClass({ codes: 'A1 A2 A3 A4 A5' });
    m.setAbsent(p, 'A1', 'apply', true);
    const unfinished = attempt(p, 'apply', p.start, 'A2');
    unfinished.state = 'partial';
    m.register(study, unfinished, p.start);
    const one = rate(study, p, attempt(p, 'apply', p.start, 'A3'));
    one.received = one.reviewed = p.start;
    const later = rate(study, p, attempt(p, 'apply', m.plusDays(p.start, 6), 'A4'));
    later.received = m.plusDays(p.start, 6);
    later.reviewed = m.plusDays(p.start, 9);
    expect(m.opsSummary(study, p.due)).toMatchObject({ expected: 5, missing: 1, partial: 1, absent: 1,
      pendingReview: 1, received: 2, attempted: 4, activeWeeks: 1 });
    expect(m.opsSummary(study)).toMatchObject({ activeWeeks: 1, pendingReview: 0, attempted: 8 });
    m.addGroup(study, { ...options, start: '2025-11-01', due: '2025-11-08', group: 'EMPTY' });
    expect(m.opsSummary(study, p.due)).toMatchObject({ activeWeeks: 1, fourWeeks: false, missing: 3 });
  });

  it('routes a mixed class by assignment and preserves all 235 returns on a second import after recovery', () => {
    const study = m.emptyStudy(), batch = [];
    for (let week = 1; week <= 4; week++) {
      const start = m.plusDays(options.start, 7 * (week - 1)), due = m.plusDays(start, 7);
      for (let g = 0; g < 3; g++) {
        const codes = Array.from({ length: 10 }, (_, i) => 'R' + (g * 10 + i + 1));
        const p = m.addGroup(study, { ...options, group: 'ROOM' + g, codes, start, due, week, set: week });
        for (const phase of ['apply', 'later']) {
          for (const code of codes) {
            if (week === 1 && code === 'R1') { m.setAbsent(p, code, phase, true); continue; }
            if (week === 1 && (code === 'R2' || (code === 'R3' && phase === 'later'))) continue;
            const a = attempt(p, phase, phase === 'apply' ? start : due, code);
            if (week === 1 && code === 'R3') a.state = 'partial';
            a.answers.word.response = [p.group, code, week, phase].join('/');
            batch.push(a);
          }
        }
      }
    }
    // One reader worked in two sittings. The teacher receives the draft first.
    const first = batch.find(a => a.code === 'R4' && a.phase === 'apply');
    first.answers.word.help = 'clue';
    const draft = JSON.parse(JSON.stringify(first));
    draft.state = 'partial';
    draft.answers.sentence = { mode: 'typed', help: 'model', response: 'earlier answer' };
    m.register(study, draft);
    batch.sort((a, b) => a.code.localeCompare(b.code));
    for (const a of batch) m.register(study, a);
    const p = study.plans[0];
    const row = m.recordFor(p, 'R4', 'apply');
    row.acknowledged = true;
    m.rate(study, p, row, Object.fromEntries(m.TARGETS.map(k => [k, { level: 'independent' }])));
    const backup = JSON.stringify(study), reopened = m.restore(JSON.parse(backup));
    expect(batch).toHaveLength(235);
    expect(batch.filter(a => m.register(reopened, a).status !== 'duplicate')).toEqual([]);
    expect(JSON.stringify(reopened)).toBe(backup);
    for (const plan of reopened.plans) {
      for (const { data } of plan.attempts) {
        expect(data.answers.word.response).toBe([plan.group, data.code, plan.week, data.phase].join('/'));
      }
    }
    const saved = m.recordFor(reopened.plans[0], 'R4', 'apply');
    expect(saved.data.firstSaved.sentence).toBe('earlier answer');
    expect(saved.ratings.word.level).toBe('supported');
    expect(saved.ratings.sentence.level).toBe('supported');
    expect(m.opsSummary(reopened)).toMatchObject({ expected: 120, received: 117, absent: 1, missing: 1,
      partial: 1, acknowledged: 1, pendingReview: 116, attempted: 4, independent: 2, readyForDiscussion: false });
  });

  it('only suggests a pilot discussion after rehearsal, confirmed returns, follow-up and weekly workload', () => {
    const { study, p } = newClass({ codes: 'K1' });
    expect(m.opsSummary(study).readyForDiscussion).toBe(false);
    const app = rate(study, p, attempt(p));
    const later = rate(study, p, attempt(p, 'later', p.due));
    later.acknowledged = true;
    const ops = { rehearsals: 5, withoutCoaching: 4, unresolved: 0, accessTest: true, admin: [18, 13, 12, 10] };
    m.updateOps(study, ops);
    expect(m.opsSummary(study).readyForDiscussion).toBe(false);
    app.acknowledged = true;
    // A single completed week and a later check cannot demonstrate a month of use.
    expect(m.opsSummary(study)).toMatchObject({ activeWeeks: 1, fourWeeks: true, readyForDiscussion: false });
    app.received = app.reviewed = p.start;
    later.received = later.reviewed = p.due;
    for (let set = 2; set <= 4; set++) {
      const start = m.plusDays(p.start, 7 * (set - 1)), due = m.plusDays(start, 7);
      const group = m.addGroup(study, { ...options, start, due, set, group: 'SET' + set, codes: 'K1' });
      for (const [phase, day] of [['apply', start], ['later', due]]) {
        const observation = rate(study, group, attempt(group, phase, day));
        observation.received = observation.reviewed = day;
        observation.acknowledged = true;
      }
    }
    expect(m.opsSummary(study)).toMatchObject({ activeWeeks: 4, readyForDiscussion: true });
    expect(m.opsSummary(m.restore(JSON.parse(JSON.stringify(study))))).toEqual(m.opsSummary(study));
    expect(m.opsSummary(study, '2026-01-05')).toMatchObject({ fourWeeks: false, readyForDiscussion: false });
    expect(m.opsSummary(study, '2026-01-06').fourWeeks).toBe(true);
    for (const changes of [{ accessTest: false }, { unresolved: 1 }, { admin: [18, 15, 14, 11] }, { withoutCoaching: 3 }]) {
      m.updateOps(study, { ...ops, ...changes });
      expect(m.opsSummary(study).readyForDiscussion).toBe(false);
    }
    expect(() => m.updateOps(study, { ...ops, withoutCoaching: 6 })).toThrow();
  });
});
