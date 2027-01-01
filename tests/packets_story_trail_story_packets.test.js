import { describe, expect, it, vi, afterEach } from 'vitest';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const trail = require('../packets_story_trail.js');
const read = file => fs.readFileSync(file, 'utf8');
const night = 'read-set-5-36-9';
const windows = [];
const controllers = [];
const url = 'https://example.test/packets-story-trail.html';

function page(html, hash = '') {
  const w = new JSDOM(html, { url: url + hash, runScripts: 'outside-only' }).window;
  windows.push(w);
  const d = w.document;
  w.HTMLElement.prototype.scrollIntoView = () => {};
  d.addEventListener('click', event => {
    if (event.target.closest('a[download]')) event.preventDefault();
  });
  const downloads = [];
  w.URL.createObjectURL = blob => { downloads.push(blob); return 'blob:download'; };
  w.URL.revokeObjectURL = () => {};
  const one = selector => d.querySelector(selector);
  const all = selector => Array.from(d.querySelectorAll(selector));
  const click = selector => {
    const button = one(selector);
    if (!button || button.disabled) throw new Error('Missing or disabled ' + selector);
    button.click();
  };
  const change = (sel, value, type = 'change') => {
    const control = one(sel);
    control.value = value;
    control.dispatchEvent(new w.Event(type, { bubbles: true }));
  };
  function solve(id, index) {
    const sentence = trail.listeningTask(id).data.questions[index][0];
    click('[data-st-listen-line="' + sentence + '"]');
    click('[data-st-practice="listen-next"]');
  }
  return { w, d, one, all, click, change, solve, downloads };
}

function readDownload(p, position = 0) {
  return new Promise((resolve, reject) => {
    const reader = new p.w.FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsText(p.downloads[position]);
  });
}

function teacher(hash) {
  const p = page(read('packets-story-trail.html'), hash);
  for (const file of ['packets_di_example_builder.js', 'packets_story_trail.js', 'qrcode.js',
    'packets_story_pathway.js', 'packets-story-trail.js']) p.w.eval(read(file));
  p.d.dispatchEvent(new p.w.Event('DOMContentLoaded'));
  return p;
}

function mount(p, listening = night, learner = '') {
  const ctrl = trail.mountStoryTrail(p.one('main'), {
    initialConfig: { listening, learner, packetOnly: true, seed: 'test-stories' },
    offlineStudent: true
  });
  controllers.push(ctrl);
  return ctrl;
}
afterEach(() => {
  controllers.splice(0).forEach(ctrl => ctrl.destroy());
  windows.splice(0).forEach(w => w.close());
});

describe('Story Trail reading packets', () => {
  it('keeps a stable, ordered, unique station key for one to five published readings', () => {
    expect(trail.readingPacketChoice(['read5', 'read36', 'read9'])).toBe(night);
    expect(trail.listeningIds(night)).toEqual(['read5', 'read36', 'read9']);
    expect(trail.readingPacketPlan(night)).toMatchObject({ title: 'After dark', questions: 9 });
    expect(trail.STORY_PACKET_STARTERS).toHaveLength(4);
    for (const { key, prompt } of trail.STORY_PACKET_STARTERS) {
      expect(trail.readingPacketPlan(key).prompt).toBe(prompt);
      expect(trail.readingPacketChoice(trail.listeningIds(key))).toBe(key);
    }
    for (const bad of ['', 'read-set-0', 'read-set-01', 'read-set-46', 'read-set-1-1', 'read-set-1-',
      'read-set-1-2-3-4-5-6', 'read-set-1-2<script>', 'read-set-__proto__', 'custom-all', 'read-all']) {
      expect(trail.readingPacketIds(bad)).toEqual([]);
      expect(trail.readingPacketPlan(bad)).toBeNull();
      expect(trail.buildStandaloneStoryTrailHtml({ packetOnly: true, listening: bad })).toBe('');
    }
    expect(trail.readingPacketChoice(['read2', 'read2'])).toBe('');
    expect(trail.readingPacketChoice(['custom-read'])).toBe('');
    expect(trail.readingPacketChoice(['read45', 'read44', 'read43', 'read42', 'read41'])).toBe('read-set-45-44-43-42-41');
  });

  it('offers a related text for every reading and cites evidence correctly in either order', () => {
    const { d } = page('<main></main>');
    const covered = new Set();
    for (const { key, title, prompt } of trail.READING_PAIRS) {
      const ids = trail.readingPacketIds(key);
      expect(ids).toHaveLength(2);
      ids.forEach(id => covered.add(id));
      const backwards = trail.readingPacketChoice(ids.slice().reverse());
      for (const order of [key, backwards]) {
        const plan = trail.readingPacketPlan(order);
        expect(plan).toMatchObject({ title, prompt, questions: 6, pairKey: key });
        const html = trail.buildPrintableAnthologyHtml(order, d, { audience: 'teacher' });
        const cite = html.match(/See reading (\d+), (sentence|line) (\d+) and reading (\d+), (sentence|line) (\d+)\./);
        expect(cite, order).toBeTruthy();
        for (let i = 0; i < 2; i++) {
          const reading = plan.readings[Number(cite[1 + 3 * i]) - 1];
          expect(reading.id).toBe(ids[i]);
          expect(cite[2 + 3 * i]).toBe(trail.readingUnit(reading.id));
          const text = trail.passageSentencesOf(trail.listeningTask(reading.id));
          expect(text[Number(cite[3 + 3 * i]) - 1], reading.title).toBeTruthy();
        }
      }
    }
    expect(covered).toEqual(new Set(trail.listeningIds('read-all')));
  }, 60000);

  it('renders every illustrated passage and points every question at an existing sentence', () => {
    const { d } = page('<main></main>');
    const newPictures = new Set();
    const cues = new Set(), skills = new Set();
    for (let n = 1; n <= 45; n++) {
      const id = 'read' + n, task = trail.listeningTask(id), data = task.data;
      const text = trail.passageSentencesOf(task);
      const wordBank = trail.collectPassageGlossaryEntries(text, 5, id);
      expect(wordBank, id).toHaveLength(data.packetWords.length);
      expect(wordBank.length, id).toBeGreaterThanOrEqual(2);
      const versions = text.concat(trail.SIMPLE_READ_SENTENCES[id]);
      for (const [word, meaning] of Object.entries(data.wordMeanings || {})) {
        expect(trail.packetPrintedWords(versions.join(' ')), id).toContain(word);
        const entry = trail.lookupStoryGlossaryEntry(word, id);
        if (meaning) expect(entry).toMatchObject({ word, context: true, def: meaning });
        else expect(entry).toBeNull();
      }
      const printedWords = text.join(' ').match(/\d+s?\b|[A-Za-z]+(?:['\u2019-][A-Za-z]+)*/gi);
      expect(trail.readingPacketPlan('read-set-' + n).readings[0].words).toBe(printedWords.length);
      if (n === 42) expect(printedWords).toHaveLength(169);
      expect(data.questions).toHaveLength(3);
      expect(data.bigIdea, id).toMatch(/\?/);
      const [first, second, example] = data.ideaModel;
      expect(first).not.toBe(second);
      expect(text[first - 1], id).toBeTruthy();
      expect(text[second - 1], id).toBeTruthy();
      expect(example.length, id).toBeGreaterThan(20);
      expect(data.coaching, id).toHaveLength(data.questions.length);
      data.coaching.forEach(([skill, cue], qi) => {
        expect(trail.READING_SKILLS[skill], id).toBeTruthy();
        expect(cue, id).not.toMatch(/\b(?:line|sentence|paragraph) \d|\b(?:first|last|second|third|fourth|fifth|sixth) sentence/i);
        expect(cue, id).not.toBe(data.questions[qi][2]);
        cues.add(cue);
        skills.add(skill);
      });
      for (const [line, question] of data.questions) {
        expect(text[line], id + ' ' + question).toBeTruthy();
        expect(question.trim()).not.toBe('');
      }
      if (n > 30) newPictures.add(data.picture);
      for (const index of n > 30 ? text.map((_, i) => i) : [0]) {
        const art = trail.readingFrame(d, task, index);
        art.still();
        expect(art.svg.outerHTML, id + ' line ' + index).not.toMatch(/NaN|Infinity|undefined|<script|<foreignObject/);
        expect(art.svg.querySelector('path,circle,rect,ellipse')).toBeTruthy();
      }
    }
    expect(newPictures.size).toBe(15);
    expect(cues.size).toBe(135);
    expect([...skills].sort()).toEqual(Object.keys(trail.READING_SKILLS).sort());
  }, 30000);

  it('gives every story a distinct teaching plan and keeps the guide out of student work', () => {
    const prompts = new Set();
    for (let i = 1; i <= 45; i++) {
      const key = 'read-set-' + i, id = 'read' + i;
      const guide = trail.buildPrintableAnthologyHtml(key, null, { audience: 'teacher' });
      const student = trail.buildPrintableAnthologyHtml(key, null, { audience: 'student' });
      const { data } = trail.listeningTask(id);
      expect(guide, id).not.toMatch(/undefined|<script|data-st-guide-plan/);
      expect(guide).toContain(trail.READ_PASSAGE_META[id].bandLabel);
      expect(data.teacherPrompts).toHaveLength(2);
      for (const prompt of data.teacherPrompts) {
        expect(guide).toContain(prompt);
        expect(student).not.toContain(prompt);
        prompts.add(prompt);
      }
      expect(student).toContain('Find two clues in the reading.');
      expect(student).not.toContain('In reading ___');
      if (data.sourceNote) {
        expect(guide).toContain(data.sourceNote);
        expect(student).toContain(data.sourceNote);
      }
    }
    expect(prompts.size).toBe(90);
  });

  it('numbers by line when a narration clip groups two or more sentences', () => {
    const key = 'read-set-10-11-21-25';
    const guide = page(trail.buildPrintableAnthologyHtml(key, null, { audience: 'teacher' }));
    expect(guide.all('[data-st-guide-plan] tbody tr')).toHaveLength(4);
    expect(guide.all('.sheet')).toHaveLength(5);
    expect(guide.one('[data-st-anthology-key-item="read10"]').textContent).toContain('Line 3');
    expect(guide.one('[data-st-anthology-key-item="read25"]').textContent).toContain('Sentence 3');
    const p = page('<main></main>');
    p.w.AlloPacketStoryTrailVoices = { words: {} };
    mount(p, key);
    p.click('[data-st-packet-start]');
    for (const id of ['read10', 'read11', 'read21']) {
      p.change('[data-st-packet-chooser]', id);
      expect(p.one('.st-listen-tip').textContent).toContain('numbered line');
      expect(p.one('[data-st-listen-sentence="2"]').getAttribute('aria-label')).toBe('Hear line 3');
      expect(p.all('[data-st-listen-line]')).toHaveLength(4);
    }
    p.change('[data-st-packet-chooser]', 'read25');
    expect(p.one('dialog[open]').textContent).toContain(trail.listeningTask('read25').data.sourceNote);
    expect(p.one('[data-st-listen-sentence="2"]').getAttribute('aria-label')).toBe('Hear sentence 3');
  });

  it('keeps numbered evidence, word banks and the final response in large-print student copies', () => {
    const key = 'read-set-10-1-45';
    const p = page(trail.buildPrintableAnthologyHtml(key, null, { audience: 'student', largePrint: true }));
    expect(p.one('[data-st-large-print="1"]')).toBeTruthy();
    expect(p.all('[data-st-print-glossary]')).toHaveLength(3);
    expect(p.all('.packet-response')).toHaveLength(3);
    expect(p.one('[data-st-print-connection]').matches('main > :last-child')).toBe(true);
    expect(p.one('[data-st-anthology-key],script')).toBeNull();
    const ids = trail.listeningIds(key);
    const expected = ids.flatMap(id => trail.passageSentencesOf(trail.listeningTask(id)).map((s, i) => [String(i + 1), s]));
    expect(p.all('.passage-line').map(row => [row.firstElementChild.textContent, row.lastElementChild.textContent])).toEqual(expected);
    const shelf = page('<main></main>');
    mount(shelf, key);
    const button = () => shelf.one('[data-st-packet-file="pages"]');
    expect(button().textContent).toBe('Save printable pages');
    shelf.click('[data-st-udl="largePrint"]');
    expect(button().textContent).toBe('Save large-print pages');
    shelf.click('[data-st-packet-start]');
    expect(shelf.one('[data-st-practice="print-packet"]').textContent).toBe('Large-print pages');
  });

  it('chooses definitions by story, including the same word on two different pages', () => {
    const d = page('<main></main>').d;
    const html = trail.buildPrintableAnthologyHtml('read-set-14-28-25', d, { audience: 'student' });
    const printed = page(html);
    const glossary = id => printed.one('[data-st-passage-id="' + id + '"] .vocab-bank').textContent;
    expect(glossary('read14')).toContain('looks after the lighthouse');
    expect(glossary('read28')).toContain('player who guards the goal');
    expect(glossary('read25')).toContain('part of a larger library system');
    expect(glossary('read25')).not.toContain('tree trunk');
    expect(trail.lookupStoryGlossaryEntry('branch').def).toContain('tree trunk');
    expect(trail.lookupStoryGlossaryEntry('fern', 'read31')).toBeNull();
    expect(trail.lookupStoryGlossaryEntry('ferns', 'read31').word).toBe('fern');
  });

  it('separates printable student pages, the teacher key and the private reading log', () => {
    const { d } = page('<main></main>');
    const build = audience => trail.buildPrintableAnthologyHtml(night, d, { audience });
    const student = page(build('student')).d, teacher = page(build('teacher')).d;
    const tasks = trail.listeningIds(night).map(id => trail.listeningTask(id));
    expect(Array.from(student.querySelectorAll('[data-st-anthology-toc-item]'), el => el.dataset.stAnthologyTocItem)).toEqual(trail.listeningIds(night));
    expect(student.querySelectorAll('[data-st-anthology-art]')).toHaveLength(3);
    expect(student.querySelector('[data-st-anthology-key-item],script')).toBeNull();
    expect(student.body.textContent).not.toMatch(/Gr [1-9]|Why it fits|One possible connection/);
    expect(teacher.querySelectorAll('[data-st-anthology-key-item]')).toHaveLength(3);
    expect(teacher.querySelector('[data-st-anthology-art],script')).toBeNull();
    const moved = trail.buildPrintableAnthologyHtml('read-set-9-36-5', d, { audience: 'teacher' });
    expect(moved).toContain('Fireflies use light to find one another (reading 3, sentence 6)');
    expect(moved).toContain('flies quietly (reading 1, sentences 3–4)');
    for (const task of tasks) {
      const answers = teacher.querySelector('[data-st-anthology-key-item="' + task.id + '"]').textContent;
      const [a, b, example] = task.data.ideaModel;
      expect(student.body.textContent).toContain(task.data.bigIdea);
      expect(student.body.textContent).not.toContain(example);
      expect(answers).toContain(task.data.bigIdea);
      expect(answers).toContain('Sentences ' + a + ' and ' + b + ' · ' + example);
      for (const [, cue] of task.data.coaching) {
        expect(answers).toContain(cue);
        expect(student.body.textContent).not.toContain(cue);
      }
      for (const [line, question, prompt] of task.data.questions) {
        expect(student.body.textContent).toContain(question);
        expect(answers).toContain(question);
        expect(answers).toContain(trail.passageSentencesOf(task)[line]);
        if (prompt) expect(answers).toContain(prompt);
      }
    }
    const state = { learner: 'PRIVATE_NAME', customPassage: { text: 'PRIVATE_TEXT' }, readingPackets: [
      { key: 'read-set-43', steps: [{ found: 3, finished: true }] },
      { key: night, steps: [{ found: 1, review: [0] }] }
    ] };
    const log = trail.buildReadingLogHtml(night, state);
    expect(log).toContain('Revisit question 1');
    expect(log).not.toContain('PRIVATE_');
    expect(log).not.toContain(trail.listeningTask('read43').title);
    expect(log).not.toContain('<script');
    expect(trail.buildReadingLogHtml('custom-all', state)).toBe('');
  }, 30000);

  function sharedReaders(otherPacket = night, secondProfile = '') {
    const a = page('<main></main>'), b = page('<main></main>');
    const store = a.w.localStorage, key = 'alloflow-story-trail-cottage/1';
    Object.defineProperty(b.w, 'localStorage', { value: store, configurable: true });
    mount(a);
    const right = mount(b, otherPacket, secondProfile);
    const notify = p => p.w.dispatchEvent(new p.w.StorageEvent('storage', { key, newValue: store.getItem(key) }));
    const saved = (packet = night) => trail.readingPacketProgress(JSON.parse(store.getItem(key)), packet).steps;
    return { a, b, right, store, key, notify, saved };
  }

  it('keeps the active question, picker and focus when another tab saves a clue', () => {
    const { a, b, notify, saved } = sharedReaders();
    a.click('[data-st-packet-card="read5"]');
    b.click('[data-st-packet-card="read36"]');
    const q = b.one('.st-listen-question');
    const button = b.one('[data-st-listen-line="1"]');
    button.focus();
    expect(b.d.activeElement).toBe(button);
    a.solve('read5', 0);
    notify(b);
    expect(b.one('.st-listen-question')).toBe(q);
    expect(b.d.activeElement).toBe(button);
    expect(b.one('[data-st-packet-chooser]').value).toBe('read36');
    expect(b.one('[data-st-packet-chooser]').options[0].textContent).toContain('1/3');
    b.solve('read36', 0);
    notify(a);
    expect(a.one('.st-listen-question').textContent).toContain(trail.listeningTask('read5').data.questions[1][1]);
    a.solve('read5', 1);
    notify(b);
    b.click('dialog[open] [data-st-practice="close"]');
    expect(b.one('[data-st-card-status="0"]').textContent).toContain('2 of 3');
    expect(saved().map(s => s.found)).toEqual([2, 1, 0]);
  });

  it('merges clues and first attempts even before a storage event can arrive', () => {
    const { a, b, saved } = sharedReaders();
    a.click('[data-st-packet-card="read5"]');
    b.click('[data-st-packet-card="read5"]');
    b.click('[data-st-listen-line="0"]');
    a.solve('read5', 0);
    a.solve('read5', 1);
    b.solve('read5', 0);
    expect(saved()[0]).toEqual({ found: 2, review: [0], finished: false });
    b.change('[data-st-packet-chooser]', 'read36');
    b.solve('read36', 0);
    a.solve('read5', 2);
    expect(saved()[0]).toEqual({ found: 3, review: [0], finished: true });
    expect(saved()[1].found).toBe(1);
  });

  it('preserves progress from a different packet and honors a removed local record', () => {
    const key2 = 'read-set-1-4';
    const { a, b, key, store, notify, saved } = sharedReaders(key2);
    a.click('[data-st-packet-start]');
    b.click('[data-st-packet-start]');
    a.solve('read5', 0);
    b.solve('read1', 0);
    expect(saved()[0].found).toBe(1);
    expect(saved(key2)[0].found).toBe(1);
    store.removeItem(key);
    notify(b);
    expect(b.one('dialog[open]')).toBeNull();
    expect(b.one('[data-st-card-status="0"]').textContent).toBe('Ready to read');
    expect(store.getItem(key)).toBeNull();
  });

  it('keeps reader profiles and guest practice separate on the same device', () => {
    for (const profile of ['River', 'Guest']) {
      const { a, b, notify, saved, store, right } = sharedReaders(night, profile);
      a.click('[data-st-packet-card="read5"]');
      b.click('[data-st-packet-card="read36"]');
      a.solve('read5', 0);
      notify(b);
      b.solve('read36', 0);
      expect(saved().map(s => s.found)).toEqual([1, 0, 0]);
      expect(right.getCottageState().readingPackets[0].steps.map(s => s.found)).toEqual([0, 1, 0]);
      const readerKeys = Object.keys(store).filter(k => k.startsWith('alloflow-story-trail-cottage/1/player-'));
      expect(readerKeys).toHaveLength(profile === 'Guest' ? 0 : 1);
    }
  });

  it('leaves a pending log import for the reader to confirm when another tab saves', () => {
    const { a, b, notify, saved } = sharedReaders();
    const log = trail.buildReadingLogHtml(night, { readingPackets: [{ key: night, steps: [{}, { found: 2 }] }] });
    b.w.FileReader = class {
      readAsText() { this.result = log; this.onload(); }
    };
    b.click('[data-st-packet-restore]');
    const picker = b.one('[data-st-bookmark-file]');
    Object.defineProperty(picker, 'files', { value: [{ size: log.length }] });
    picker.dispatchEvent(new b.w.Event('change', { bubbles: true }));
    const accept = b.one('[data-st-practice="use-bookmark"]');
    expect(accept.hidden).toBe(false);
    a.click('[data-st-packet-card="read9"]');
    a.solve('read9', 0);
    notify(b);
    expect(accept.isConnected).toBe(true);
    expect(saved().map(s => s.found)).toEqual([0, 0, 1]);
    accept.click();
    expect(saved().map(s => s.found)).toEqual([0, 2, 1]);
    expect(b.one('[data-st-card-status="2"]').textContent).toContain('1 of 3');
  });

  it('retains only bounded progress, merges duplicates and survives a backup', () => {
    const attack = { key: night, steps: [
      { found: 1, review: [0, 0, 1, 2, 8, '2'], answer: 'private' },
      { found: 12, finished: true, review: 'private' },
      { found: 2, finished: true }
    ] };
    const state = { readingPackets: [attack, { key: night, steps: [{ found: 3, finished: true }] },
      { key: 'read-set-1-1', steps: [] }, { key: 'read-set-46', steps: [] }] };
    const sanitized = trail.exportCottageBackup(state);
    const loaded = trail.importCottageBackup(JSON.stringify(sanitized));
    expect(loaded.ok).toBe(true);
    expect(loaded.cottage.readingPackets).toEqual([{ key: night, steps: [
      { found: 3, review: [0, 1], finished: true }, { found: 0, review: [], finished: false },
      { found: 2, review: [], finished: false }
    ] }]);
    expect(JSON.stringify(sanitized)).not.toContain('private');
    const tooMany = Array.from({ length: 45 }, (_, index) => ({ key: 'read-set-' + (index + 1), steps: [] }));
    expect(trail.importCottageBackup(JSON.stringify(trail.exportCottageBackup({ readingPackets: tooMany }))).cottage.readingPackets).toHaveLength(20);
  });

  it('aligns each numbered line, word bank, recording and guide quote in both reading versions', () => {
    const ids = trail.listeningIds('read-all');
    expect(ids.length).toBe(45);
    const doc = page('<main></main>').d;
    const packs = Object.assign({}, ...['early', 'growing', 'fluent'].map(band =>
      require('../packets_story_trail_plain_' + band + '.js')));
    for (const id of ids) {
      const key = trail.readingPacketChoice([id]);
      const { data } = trail.listeningTask(id), original = trail.readingPacketPlan(key);
      const shorter = trail.SIMPLE_READ_SENTENCES[id], plan = trail.readingPacketPlan(key, true);
      expect(shorter, id).toHaveLength(trail.passageSentencesOf(trail.listeningTask(id)).length);
      expect(plan.words).toBeLessThan(original.words);
      expect(plan.words).toBe(trail.passageWordCount(shorter));
      const words = trail.packetPrintedWords(shorter.join(' '));
      expect(plan.words).toBe(words.length);
      const preview = trail.collectPassageGlossaryEntries(shorter, 10, id);
      expect(preview.length, id).toBeGreaterThanOrEqual(3);
      const name = 'plain_' + trail.READ_PASSAGE_META[id].band;
      expect(trail.lessonRecordings({ packetOnly: true, listening: key }).sections.filter(s => s.startsWith('plain_'))).toEqual([name]);
      for (const line of shorter) expect(packs[name]['line:' + line]?.startsWith('data:audio/mpeg;base64,'), id).toBe(true);
      const guide = trail.buildPrintableAnthologyHtml(key, doc, { audience: 'teacher', simpleWording: true });
      const student = trail.buildPrintableAnthologyHtml(key, doc, { audience: 'student', simpleWording: true });
      const text = html => new doc.defaultView.DOMParser().parseFromString(html, 'text/html').body.textContent;
      const prompts = text(guide), pages = text(student);
      expect(student).toContain('data-st-print-simple');
      expect(pages).toContain(plan.words + ' words');
      expect(prompts).toContain(plan.words + ' words');
      for (const [n, question] of data.questions) {
        expect(pages, id).toContain(question);
        expect(prompts, id).toContain('“' + shorter[n] + '”');
      }
      for (const entry of preview) {
        const shown = entry.printedWord || entry.word;
        expect(words, id).toContain(shown);
        expect(pages, id).toContain(shown + ':');
        expect(prompts, id).toContain(shown);
        expect(pages, id).toContain(entry.def);
      }
      expect(prompts).not.toContain('right after the colon');
      expect(pages).not.toContain(data.ideaModel[2]);
    }
  }, 30000);

  function sailingReader() {
    const p = page('<main></main>');
    const uri = label => 'data:audio/mpeg;base64,' + Buffer.from(label).toString('base64');
    const original = uri('Original'), heard = [], plainLines = {};
    for (const id of ['read42', 'read45']) {
      for (const line of trail.SIMPLE_READ_SENTENCES[id]) plainLines[line] = uri(line);
    }
    p.w.AlloPacketStoryTrailVoices = {
      words: { longitude: uri('longitude') }, plainLines,
      passagesExt: { read42: { clips: Array(9).fill(original) }, read45: { clips: Array(9).fill(original) } },
      glossary: { 'gl:longitude': uri('meaning') }
    };
    p.w.Audio = class extends p.w.EventTarget {
      constructor(src) { super(); this.src = src; }
      play() { heard.push(Buffer.from(this.src.split(',')[1], 'base64').toString()); return Promise.resolve(); }
      pause() {}
    };
    const press = key => p.d.activeElement.dispatchEvent(new p.w.KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
    return { ...p, heard, press, ctrl: mount(p, 'read-set-42-45') };
  }

  it('can stay in the shorter edition across a packet without adding answers or changing the chosen clues', async () => {
    const { one, all, click, change, solve, ctrl, heard, ...p } = sailingReader();
    const short = trail.SIMPLE_READ_SENTENCES.read42;
    click('[data-st-packet-shorter]');
    expect(one('[data-st-card-length="0"]').textContent).toContain(trail.passageWordCount(short) + ' words');
    click('[data-st-packet-start]');
    expect(all('.st-listen-sent-text').map(s => s.textContent)).toEqual(short);
    expect(one('[data-st-simple-words]').closest('.st-packet-extra')).toBeNull();
    click('[data-st-listen-sentence="1"]');
    expect(heard).toEqual([short[1]]);
    click('[data-st-simple-words]');
    click('[data-st-listen-sentence="1"]');
    expect(heard.at(-1)).toBe('Original');
    click('[data-st-simple-words]');
    expect(ctrl.getCottageState().readingPackets).toEqual([]);
    for (let i = 0; i < 3; i++) solve('read42', i);
    click('[data-st-big-idea] summary');
    change('[data-st-idea-pick="0"]', '0');
    change('[data-st-idea-pick="1"]', '6');
    const quotes = () => all('.st-idea-quote').map(q => q.textContent);
    expect(quotes()).toEqual([short[0], short[6]]);
    click('[data-st-simple-words]');
    expect(quotes()[0]).toBe(trail.passageSentencesOf(trail.listeningTask('read42'))[0]);
    click('[data-st-simple-words]');
    expect(quotes()).toEqual([short[0], short[6]]);
    click('[data-st-practice="listen-next-task"]');
    expect(one('[data-st-simple-words]').getAttribute('aria-pressed')).toBe('true');
    for (let i = 0; i < 3; i++) solve('read45', i);
    for (const id of ['read42', 'read45']) {
      click('[data-st-hear-clue="' + id + '"]');
      const first = trail.listeningTask(id).data.questions[0][0];
      expect(heard.at(-1)).toBe(trail.SIMPLE_READ_SENTENCES[id][first]);
    }
    expect(ctrl.getCottageState().readingPackets[0].steps.map(s => s.found)).toEqual([3, 3]);
    click('dialog[open] [data-st-practice="close"]');
    expect(one('[data-st-packet-shorter]').getAttribute('aria-pressed')).toBe('true');
    click('[data-st-packet-file="pages"]');
    const printed = page(await readDownload(p));
    expect(printed.all('[data-st-print-simple]')).toHaveLength(2);
    expect(printed.one('.line-text').textContent).toBe(short[0]);
  });

  it('keeps one word Tab stop per line, can move between lines and stops a meaning on the second click', () => {
    const { d, click, one, all, press, heard, ctrl } = sailingReader();
    click('[data-st-packet-start]');
    click('[data-st-simple-words]');
    one('[data-st-listen-line="1"]').focus();
    press('w');
    expect(d.activeElement.dataset.stWordToken).toBe('finding');
    expect(all('[data-st-word-token][tabindex="0"]')).toHaveLength(9);
    press('ArrowRight');
    expect(d.activeElement.dataset.stWordToken).toBe('longitude');
    press('ArrowDown');
    expect(d.activeElement.dataset.stWordToken).toBe('could');
    press('W');
    expect(d.activeElement).toBe(one('[data-st-listen-line="2"]'));
    press('W');
    click('[data-st-word-token="longitude"]');
    click('[data-st-word-context="1"]');
    const hear = '[data-st-practice="word-help-hear-def"]';
    click(hear);
    expect(one(hear).textContent).toBe('Stop meaning');
    click(hear);
    expect(one(hear).textContent).toBe('Hear meaning');
    expect(heard).toEqual(['longitude', trail.SIMPLE_READ_SENTENCES.read42[1], 'meaning']);
    expect(ctrl.getCottageState().readingPackets).toEqual([]);
  });

  it('previews the chosen wording without changing the lesson and keeps family directions local to the packet', async () => {
    const p = teacher('#listening=read-set-42&homelang=es');
    const preview = p.one('#st-packet-language-preview');
    const lang = '#st-packet-language';
    expect(p.one(lang).value).toBe('auto');
    expect(preview.textContent).toBe(trail.PACKET_DIRECTIONS.es);
    expect(Object.keys(trail.PACKET_DIRECTIONS)).toEqual(Object.keys(trail.HOME_ENCOURAGEMENT));
    for (const [code, line] of Object.entries(trail.PACKET_DIRECTIONS)) {
      p.change(lang, code);
      expect(preview.lang).toBe(code);
      expect(preview.dir).toBe(trail.HOME_ENCOURAGEMENT[code].dir);
      expect(preview.textContent).toBe(line);
      expect(preview.hidden).toBe(false);
      const copy = trail.buildPrintableAnthologyHtml('read-set-42', p.d, { homeLang: code });
      expect(copy).toContain('lang="' + code + '" dir="' + preview.dir + '"');
      expect(copy).toContain('<p data-st-packet-directions="1">' + line + '</p>');
    }
    p.change(lang, '');
    expect(preview.hidden).toBe(true);
    expect(preview.textContent).toBe('');
    expect(p.one('#st-home-lang').value).toBe('es');
    p.change(lang, 'ar');
    p.click('#st-packet-simple');
    p.click('#st-packet-preview');
    expect(p.one('dialog[open] .st-listen-sent-text').textContent).toBe(trail.SIMPLE_READ_SENTENCES.read42[0]);
    p.click('[data-st-simple-words]');
    p.click('dialog[open] [data-st-practice="close"]');
    expect(p.one('#st-packet-simple').checked).toBe(true);
    expect(p.one('#st-packet-book-simple').checked).toBe(false);
    expect(p.one('#st-home-lang').value).toBe('es');
    p.click('#st-packet-large');
    const copy = page(await readDownload(p));
    expect(copy.one('.line-text').textContent).toBe(trail.SIMPLE_READ_SENTENCES.read42[0]);
    expect(copy.one('[lang="ar"][dir="rtl"] [data-st-packet-directions]').textContent).toBe(trail.PACKET_DIRECTIONS.ar);
    p.change('#st-home-lang', 'vi');
    expect(preview.lang).toBe('ar');
    p.change(lang, 'auto');
    expect(preview.lang).toBe('vi');
  }, 30000);

  it('starts the downloaded file and its student pages in the assigned wording, with one optional direction', async () => {
    const html = trail.buildStandaloneStoryTrailHtml({
      packetOnly: true, listening: night, simpleWording: true, homeLang: 'ur'
    });
    const p = page(html);
    for (const script of p.all('script')) p.w.eval(script.textContent);
    const label = p.one('p[data-st-packet-directions]');
    expect(label.lang).toBe('ur');
    expect(label.dir).toBe('rtl');
    expect(label.textContent).toBe(trail.PACKET_DIRECTIONS.ur);
    expect(Object.keys(p.w.AlloPacketStoryTrail.PACKET_DIRECTIONS)).toEqual(['ur']);
    expect(p.one('[data-st-packet-shorter]').getAttribute('aria-pressed')).toBe('true');
    p.click('[data-st-packet-file="pages"]');
    const print = page(await readDownload(p));
    expect(print.one('[data-st-packet-directions]').textContent).toBe(label.textContent);
    expect(print.one('.line-text').textContent).toBe(trail.SIMPLE_READ_SENTENCES.read5[0]);
    p.click('[data-st-packet-card="read5"]');
    expect(p.one('.st-listen-sent-text').textContent).toBe(trail.SIMPLE_READ_SENTENCES.read5[0]);
    p.click('[data-st-simple-words]');
    expect(p.one('.st-listen-sent-text').textContent).toBe(trail.passageSentencesOf(trail.listeningTask('read5'))[0]);
    const bad = trail.buildStandaloneStoryTrailHtml({
      packetOnly: true, listening: night, simpleWording: 'false', homeLang: ['ur']
    });
    expect(bad).not.toContain(trail.PACKET_DIRECTIONS.ur);
    expect(bad).not.toContain('"simpleWording":true');
  }, 30000);

  it('discards a stale download if the teacher changes either setting while the audio loads', async () => {
    const p = teacher('#listening=' + night);
    const api = p.w.AlloPacketStoryTrail;
    let finish;
    api.ensureKokoroVoices = () => new Promise(resolve => { finish = resolve; });
    api.packetWordsReady = () => true;
    for (const change of [() => p.change('#st-packet-language', 'ar'), () => p.click('#st-packet-simple')]) {
      p.click('#st-packet-offline');
      expect(p.one('#st-packet-offline').disabled).toBe(true);
      change();
      finish({});
      await new Promise(resolve => setTimeout(resolve, 0));
      expect(p.one('#st-packet-offline').disabled).toBe(false);
      expect(p.one('#st-packet-note').textContent).toContain('wording or family directions changed');
      expect(p.downloads).toHaveLength(0);
    }
  });

  it('keeps the teacher’s printed packet and whole-book choices independent and keeps the same reading numbers across editions', async () => {
    const p = teacher('#listening=read-set-42');
    p.one('#st-packet-books').open = true;
    p.change('#st-packet-volume', 'fluent');
    p.click('#st-packet-simple');
    p.click('#st-packet-large');
    const single = page(await readDownload(p));
    expect(single.one('main.large [data-st-print-simple]')).toBeTruthy();
    expect(single.one('.line-text').textContent).toBe(trail.SIMPLE_READ_SENTENCES.read42[0]);
    expect(p.one('#st-packet-book-simple').checked).toBe(false);
    p.click('#st-packet-book-simple');
    p.click('#st-packet-book-teacher');
    const book = page(await readDownload(p, 1));
    expect(book.all('.book-grid.to-text')).toHaveLength(15);
    const row = book.all('.book-grid.to-text')[trail.READ_PASSAGE_META.read42.readingNumber - 1];
    expect(row.querySelector('.length').textContent).toBe(String(trail.passageWordCount(trail.SIMPLE_READ_SENTENCES.read42)));
    expect(book.one(row.getAttribute('href')).textContent).toContain('Simpler wording');
    expect(book.one(row.getAttribute('href')).textContent).toContain(trail.SIMPLE_READ_SENTENCES.read42[3]);
    expect(p.one('#st-listening').value).toBe('read-set-42');
  });

  it('never substitutes the original sentence or an incomplete phrase when the simpler clip is missing', () => {
    const { w, click, one, heard, ctrl } = sailingReader();
    const line = trail.SIMPLE_READ_SENTENCES.read42[1];
    delete w.AlloPacketStoryTrailVoices.plainLines[line];
    click('[data-st-packet-shorter]');
    click('[data-st-packet-start]');
    const button = '[data-st-listen-sentence="1"]';
    click(button);
    expect(heard).toEqual([]);
    expect(one(button).getAttribute('aria-label')).toBe('Hear sentence 2');
    expect(one('dialog').textContent).toContain('could not play');
    for (const word of trail.packetPrintedWords(line)) {
      w.AlloPacketStoryTrailVoices.words[word] = 'data:audio/mpeg;base64,' + Buffer.from(word).toString('base64');
    }
    click(button);
    expect(heard).toEqual(['finding']);
    click('[data-st-simple-words]');
    expect(one(button).getAttribute('aria-label')).toBe('Hear sentence 2');
    expect(ctrl.getCottageState().readingPackets).toEqual([]);
  });

  it('keeps a reflection with the wording that was read and only compares like readings', () => {
    const { click, one, ctrl } = sailingReader();
    click('[data-st-packet-start]');
    click('[data-st-practice="packet-tools"]');
    click('[data-st-open-fluency]');
    click('[data-st-simple-words]');
    click('[data-st-fluency-untimed]');
    click('[data-st-simple-words]');
    expect(one('[data-st-fluency-status]').textContent).toContain('Simpler wording');
    click('[data-st-fluency-save]');
    const history = one('[data-st-fluency-history]');
    expect(history.hidden).toBe(true);
    expect(ctrl.getCottageState().fluencyChecks[0]).toMatchObject({ simpler: true, wordsRead: trail.passageWordCount(trail.SIMPLE_READ_SENTENCES.read42), wpm: 0 });
    click('[data-st-simple-words]');
    expect(history.textContent).toContain('1 read saved');
    click('[data-st-fluency-start]');
    expect(one('[data-st-simple-words]').disabled).toBe(true);
    click('[data-st-fluency-stop]');
    expect(one('[data-st-simple-words]').disabled).toBe(false);
  });

  it('lets a reader choose two different lines for a big idea without grading or saving the choices', () => {
    const p = page('<main></main>');
    const ctrl = mount(p);
    const task = trail.listeningTask('read5'), lines = trail.passageSentencesOf(task);
    p.click('[data-st-packet-start]');
    expect(p.one('[data-st-big-idea]')).toBeNull();
    for (let i = 0; i < 3; i++) p.solve(task.id, i);
    const before = JSON.stringify(ctrl.getCottageState().readingPackets);
    const box = p.one('[data-st-big-idea="read5"]');
    p.click('[data-st-big-idea] summary');
    expect(box.open).toBe(true);
    expect(box.textContent).toContain(task.data.bigIdea);
    expect(box.textContent).not.toContain(task.data.ideaModel[2]);
    const a = '[data-st-idea-pick="0"]', b = '[data-st-idea-pick="1"]';
    p.change(a, '0');
    expect(p.one(b).options[1].disabled).toBe(true);
    p.change(b, '0');
    expect(p.one(b).value).toBe('');
    p.change(b, '4');
    expect(p.one(a).options[5].disabled).toBe(true);
    expect(p.all('.st-idea-quote').map(q => q.textContent)).toEqual([lines[0], lines[4]]);
    expect(box.querySelector('[role=status]').textContent).toContain('two clues');
    p.change(a, '');
    expect(p.one(b).options[1].disabled).toBe(false);
    expect(box.querySelector('[role=status]').textContent).toBe('');
    expect(JSON.stringify(ctrl.getCottageState().readingPackets)).toEqual(before);
    p.click('[data-st-practice="listen-next-task"]');
    expect(p.one('[data-st-big-idea]')).toBeNull();
  });

  it('shows alternate clues only on the teacher key and keeps every option inside both wordings', () => {
    const expected = [
      ['read1', 3, 3], ['read4', 1, 1], ['read6', 3, 5], ['read10', 2, 3],
      ['read17', 2, 4], ['read21', 1, 4], ['read27', 1, 3], ['read27', 2, 2],
      ['read38', 2, 6], ['read43', 3, 4], ['read44', 3, 6], ['read44', 3, 9]
    ];
    const actual = [], related = [];
    for (let n = 1; n <= 45; n++) {
      const id = 'read' + n, key = 'read-set-' + n, task = trail.listeningTask(id);
      const original = trail.passageSentencesOf(task), shorter = trail.SIMPLE_READ_SENTENCES[id];
      const { data } = task;
      const claims = data.questions.map((q, index) => {
        const clue = trail.packetClue(data, index, trail.readingUnit(id));
        expect(clue.lines[0]).toBe(q[0] + 1);
        expect(new Set(clue.lines).size).toBe(clue.lines.length);
        expect(clue.answer).toBeTruthy();
        for (const line of clue.lines.slice(1)) {
          actual.push([id, index + 1, line]);
          expect(original[line - 1] && shorter[line - 1], id).toBeTruthy();
        }
        for (const [line, prompt] of Object.entries(clue.related || {})) {
          expect(original[line - 1] && shorter[line - 1], id).toBeTruthy();
          expect(clue.lines).not.toContain(Number(line));
          expect(prompt).toBeTruthy();
          related.push([id, index + 1, Number(line)]);
        }
        return clue;
      });
      if (data.packetClues) for (const i of Object.keys(data.packetClues)) expect(claims[Number(i) - 1]).toBeDefined();
      for (const simpleWording of [true, false]) {
        const guide = trail.buildPrintableAnthologyHtml(key, null, { audience: 'teacher', simpleWording });
        const student = trail.buildPrintableAnthologyHtml(key, null, { audience: 'student', simpleWording });
        expect(student).not.toContain('Also accept ');
        for (const clue of claims) if (clue.other) expect(guide, id).toContain(clue.other);
        if (data.packetRetell) {
          expect(guide, id).toContain(data.packetRetell);
          expect(student, id).toContain(data.packetRetell);
        }
      }
    }
    expect(actual).toEqual(expected);
    expect(related).toEqual([
      ['read6', 2, 2], ['read34', 3, 6], ['read36', 3, 7], ['read40', 2, 8],
      ['read41', 2, 4], ['read42', 1, 8], ['read44', 2, 7], ['read45', 2, 5], ['read45', 3, 9]
    ]);
  }, 30000);

  it('accepts either location for Sam in both versions without putting it on the retry list', () => {
    for (const simple of [false, true]) {
      const p = page('<main></main>'), ctrl = mount(p, 'read-set-21');
      if (simple) p.click('[data-st-packet-shorter]');
      p.click('[data-st-packet-start]');
      expect(p.one('dialog[open] .st-listen-question + .st-listen-tip').textContent).toContain('Several lines');
      p.click('[data-st-listen-line="3"]');
      expect(p.one('[data-st-listen-line="3"]').getAttribute('data-st-evidence-match')).toBe('1');
      expect(p.all('[data-st-evidence-found]').map(b => b.dataset.stListenLine)).toEqual(['0', '3']);
      expect(p.one('[data-st-practice="listen-next"]').hidden).toBe(false);
      expect(ctrl.getCottageState().readingPackets[0].steps[0]).toEqual({ found: 1, review: [], finished: false });
      p.click('[data-st-practice="listen-next"]');
      expect(p.one('dialog[open] .st-listen-question + .st-listen-tip').textContent).not.toContain('Several lines');
    }
  });

  it('recognizes a useful partial clue and gives the learner a reason to look again', () => {
    const p = page('<main></main>'), ctrl = mount(p, 'read-set-6');
    p.click('[data-st-packet-start]');
    p.solve('read6', 0);
    p.click('[data-st-listen-line="1"]');
    expect(p.one('.st-book-evidence[data-st-evidence="related"]').textContent).toContain('a place to hide');
    expect(p.one('[data-st-listen-line="1"]').getAttribute('data-st-evidence')).toBe('related');
    expect(p.one('[data-st-practice="listen-next"]').hidden).toBe(true);
    expect(ctrl.getCottageState().readingPackets[0].steps[0]).toEqual({ found: 1, review: [1], finished: false });
    p.solve('read6', 1);
    p.click('[data-st-listen-line="4"]');
    expect(p.one('dialog[open] .st-book-evidence[data-st-evidence="yes"]').textContent).toContain('seawater');
    expect(ctrl.getCottageState().readingPackets[0].steps[0]).toEqual({ found: 3, review: [1], finished: false });
  });

  it('can reuse a line for two questions and resume without inventing a selected answer', () => {
    const p = page('<main></main>'), key = 'read-set-44', ctrl = mount(p, key);
    p.click('[data-st-packet-start]');
    p.solve('read44', 0);
    p.solve('read44', 1);
    p.click('[data-st-listen-line="8"]');
    expect(p.one('[data-st-listen-line="5"] .st-evidence-badge').textContent).toContain('Q2 + Q3');
    expect(p.one('[data-st-listen-line="8"]').getAttribute('aria-pressed')).toBe('true');
    expect(p.one('dialog[open] .st-book-evidence[data-st-evidence="yes"]').textContent).toContain('might carry');
    expect(ctrl.getCottageState().readingPackets[0].steps[0]).toEqual({ found: 3, review: [], finished: false });
    p.click('dialog[open] [data-st-practice="close"]');
    controllers.pop().destroy();
    mount(p, key);
    p.click('[data-st-packet-start]');
    expect(p.all('[data-st-evidence-found]').map(b => b.dataset.stListenLine)).toEqual(['2', '5', '7', '8']);
    expect(p.one('[data-st-listen-line][aria-pressed="true"]')).toBeNull();
    expect(p.one('[data-st-evidence-match]')).toBeNull();
    p.click('[data-st-practice="listen-next"]');
    expect(p.one('dialog[open]').textContent).toContain(trail.listeningTask('read44').data.packetRetell);
    expect(p.all('[data-st-retell-anchor]').map(b => b.dataset.stRetellAnchor)).toEqual(['2', '5', '7', '8']);
    p.click('[data-st-retell-anchor="8"]');
    expect(p.one('[data-st-retell-anchor="8"]').getAttribute('aria-current')).toBe('true');
  });

  it('keeps the same supporting line in a comparison when the reader switches wording', () => {
    const p = page('<main></main>');
    mount(p, 'read-set-21-44');
    p.click('[data-st-packet-start]');
    for (let i = 0; i < 3; i++) p.solve('read21', i);
    p.click('[data-st-practice="listen-next-task"]');
    for (let i = 0; i < 3; i++) p.solve('read44', i);
    const groups = p.all('dialog[open] .st-packet-clues');
    const buttons = g => [...g.querySelectorAll('button[aria-pressed]')];
    expect(buttons(groups[0]).map(b => b.textContent)).toEqual(['Line 1', 'Line 2', 'Line 3', 'Line 4']);
    expect(buttons(groups[1]).map(b => b.textContent)).toEqual(['Sentence 3', 'Sentence 6', 'Sentence 8', 'Sentence 9']);
    buttons(groups[0]).find(b => b.textContent === 'Line 4').click();
    buttons(groups[1]).find(b => b.textContent === 'Sentence 9').click();
    for (const simple of [false, true, false]) {
      for (const [j, id, n] of [[0, 'read21', 3], [1, 'read44', 8]]) {
        const lines = simple ? trail.SIMPLE_READ_SENTENCES[id] : trail.passageSentencesOf(trail.listeningTask(id));
        expect(groups[j].querySelector('p').textContent).toContain(lines[n]);
        expect(buttons(groups[j]).filter(b => b.getAttribute('aria-pressed') === 'true')).toHaveLength(1);
      }
      p.click('[data-st-simple-words]');
    }
  });

  it('names all supported line numbers and an explanation in the teacher preview', () => {
    const p = teacher();
    p.click('#st-open-packet');
    p.change('#st-packet-pick', 'read21');
    const visible = p.one('#st-packet-sample').textContent;
    expect(visible).toContain('Also accept line 4.');
    expect(visible).toContain('The cat joins Sam there.');
  });

  it('brings the matching passage feedback, word clips and shorter narration into the full trail', () => {
    const cfg = { words: ['ship', 'chat', 'chin', 'shop'], listening: 'read-set-6', seed: 'test-audio' };
    const assignment = trail.lessonRecordings(cfg);
    for (const k of ['packet_shared', 'packet_growing', 'plain_growing']) expect(assignment.sections).toContain(k);
    expect(assignment.sections).not.toContain('packet_fluent');
    const previous = globalThis.AlloPacketStoryTrailVoices;
    const text = trail.SIMPLE_READ_SENTENCES.read6[0];
    const support = trail.packetClue(trail.listeningTask('read6').data, 2);
    const prompt = support.answer.split('. ')[0] + '.';
    const uri = name => 'data:audio/mpeg;base64,' + Buffer.from(name).toString('base64');
    let html;
    try {
      globalThis.AlloPacketStoryTrailVoices = {
        words: {}, phonemes: {}, cues: {}, packet_growing: { 'word:crab': uri('word') },
        plain_growing: { ['line:' + text]: uri('shorter'), ['line:' + prompt]: uri('feedback'), 'line:unassigned': uri('other') }
      };
      html = trail.buildStandaloneStoryTrailHtml(cfg);
    } finally {
      if (previous === undefined) delete globalThis.AlloPacketStoryTrailVoices;
      else globalThis.AlloPacketStoryTrailVoices = previous;
    }
    const voices = JSON.parse(html.split('window.AlloPacketStoryTrailVoices=')[1].split(';</script>')[0]);
    expect(voices.listeningQuestions[prompt]).toBe(uri('feedback'));
    expect(voices.plainLines[text]).toBe(uri('shorter'));
    expect(voices.words.crab).toBe(uri('word'));
    expect(html).not.toContain(uri('other'));
  });

  it('counts shorter lines that need word audio even when the original narration is present', () => {
    const previous = globalThis.AlloPacketStoryTrailVoices;
    const report = vi.fn(), id = 'read21', lines = trail.SIMPLE_READ_SENTENCES[id];
    const clip = 'data:audio/mpeg;base64,QUJD';
    try {
      globalThis.AlloPacketStoryTrailVoices = {
        words: {}, phonemes: {}, cues: {}, bookReads: { read21: lines.map(() => clip) },
        plain_early: Object.fromEntries(lines.slice(1).map(s => ['line:' + s, clip]))
      };
      trail.buildStandaloneStoryTrailHtml({ listening: 'read-set-21', packetOnly: true, onPacketAudioCheck: report });
    } finally {
      if (previous === undefined) delete globalThis.AlloPacketStoryTrailVoices;
      else globalThis.AlloPacketStoryTrailVoices = previous;
    }
    expect(report).toHaveBeenCalledWith(expect.any(Array), 1, true);
  });

  it('saves evidence and retries, resumes after reload and lets a learner compare completed stories', () => {
    const p = page('<main></main>'), { one, all, click, solve } = p;
    const key = 'read-set-36-5';
    let ctrl = mount(p, key);
    expect(one('[data-st-action="start-trail"]')).toBeNull();
    expect(all('[data-st-packet-card]')).toHaveLength(2);
    click('[data-st-packet-start]');
    const first = trail.listeningTask('read36');
    click('[data-st-listen-line="' + (first.data.questions[0][0] ? 0 : 1) + '"]');
    const explicitHint = first.data.questions[0][2];
    expect(one('dialog[open]').textContent).toContain(first.data.coaching[0][1]);
    expect(one('[data-st-practice="packet-hint"]').hidden).toBe(false);
    expect(one('dialog[open]').textContent).not.toContain(explicitHint);
    click('[data-st-practice="packet-hint"]');
    expect(one('dialog[open]').textContent).toContain(explicitHint);
    solve('read36', 0);
    click('dialog[open] [data-st-practice="close"]');
    expect(one('[data-st-card-status="0"]').textContent).toContain('1 of 3');
    expect(ctrl.getCottageState().readingPackets[0].steps[0]).toEqual({ found: 1, review: [0], finished: false });
    controllers.pop().destroy();
    ctrl = mount(p, key);
    expect(one('[data-st-packet-start]').textContent).toContain('Continue');
    click('[data-st-packet-start]');
    expect(one('.st-listen-question').textContent).toContain(first.data.questions[1][1]);
    solve('read36', 1);
    solve('read36', 2);
    click('[data-st-practice="listen-next-task"]');
    expect(one('[data-st-packet-chooser]').value).toBe('read5');
    solve('read5', 0);
    const second = trail.listeningTask('read5'), missed = second.data.questions[1];
    const wrong = '[data-st-listen-line="' + (missed[0] ? 0 : 1) + '"]';
    click(wrong);
    click(wrong);
    expect(one('dialog[open]').textContent).toContain(missed[2]);
    for (let i = 1; i < 3; i++) solve('read5', i);
    expect(one('[data-st-packet-connect]').textContent).toContain('Connect two readings');
    const clues = all('.st-packet-clues');
    expect(clues).toHaveLength(2);
    clues[0].querySelectorAll('button')[1].click();
    expect(clues[0].querySelector('p').textContent).toContain(trail.passageSentencesOf(first)[first.data.questions[1][0]]);
    expect(clues[1].querySelector('button').getAttribute('aria-pressed')).toBe('true');
    click('[data-st-practice="listen-done"]');
    expect(one('[data-st-packet-position]').textContent).toContain('2 of 2');
    expect(ctrl.getCottageState().readingPackets[0].steps.every(s => s.finished)).toBe(true);
    const finished = ctrl.getCottageState();
    click('[data-st-packet-discuss]');
    expect(one('[data-st-practice="packet-review"]').textContent).toContain('2 clues');
    click('[data-st-practice="packet-review"]');
    expect(one('.st-listen-question').textContent).toBe(first.data.questions[0][1]);
    solve('read36', 0);
    expect(one('.st-listen-question').textContent).toBe(missed[1]);
    expect(one('[data-st-evidence-found]')).toBeNull();
    solve('read5', 1);
    expect(one('dialog[open]').textContent).toContain('You revisited 2 clues.');
    click('[data-st-practice="listen-done"]');
    expect(ctrl.getCottageState().progressEntries).toEqual(finished.progressEntries);
    expect(ctrl.getCottageState().readingPackets).toEqual(finished.readingPackets);
    click('[data-st-packet-card="read5"]');
    expect(one('[data-st-packet-chooser]').value).toBe('read5');
  }, 30000);

  it('previews a portable log, keeps more advanced local clues and never reads another learner’s answers', () => {
    const p = page('<main></main>'), { one, click, w } = p;
    const ctrl = mount(p);
    const reads = [];
    w.FileReader = class {
      readAsText(f) { reads.push(() => { this.result = f.text; this.onload(); }); }
    };
    const pick = (text, size = text.length) => {
      const input = one('[data-st-bookmark-file]');
      Object.defineProperty(input, 'files', { value: [{ size, text }], configurable: true });
      input.dispatchEvent(new w.Event('change', { bubbles: true }));
    };
    click('[data-st-packet-start]');
    p.solve('read5', 0);
    p.solve('read5', 1);
    click('dialog[open] [data-st-practice="close"]');
    const old = ctrl.getCottageState();
    const other = 'read-set-5-9-36';
    const make = key => trail.buildReadingLogHtml(key, { learner: 'omitted', readingPackets: [
      { key, steps: [{ found: 1, review: [0] }, { found: 3, finished: true, review: [2] }] }
    ] });
    const log = make(night);
    expect(log).not.toContain('omitted');
    expect(log).toContain(trail.listeningTask('read5').data.coaching[0][1]);
    click('[data-st-packet-restore]');
    const apply = one('[data-st-practice="use-bookmark"]'), status = one('[data-st-bookmark-preview]');
    pick(log, 50000);
    expect(reads).toHaveLength(0);
    pick(log);
    pick(make(other));
    reads.pop()();
    reads.pop()();
    expect(apply.hidden).toBe(true);
    expect(status.textContent).toContain('different packet');
    for (const invalid of ['<script>throw Error(1)</script>', log + log, log.replace('found%22%3A1', 'found%22%3A999')]) {
      pick(invalid);
      reads.pop()();
      expect(apply.hidden).toBe(true);
    }
    pick(log);
    reads.pop()();
    expect(status.textContent).toContain('4 of 9 clues found');
    expect(apply.hidden).toBe(false);
    expect(ctrl.getCottageState()).toEqual(old);
    click('[data-st-practice="use-bookmark"]');
    expect(p.d.activeElement).toBe(one('[data-st-packet-start]'));
    const current = ctrl.getCottageState();
    expect(current.readingPackets[0].steps.slice(0, 2)).toEqual([
      { found: 2, finished: false, review: [0] }, { found: 3, finished: true, review: [2] }
    ]);
    expect(current.progressEntries).toEqual(old.progressEntries);
    expect(current.completedStories).toEqual(old.completedStories);
    click('[data-st-packet-start]');
    expect(one('.st-listen-question').textContent).toContain(trail.listeningTask('read5').data.questions[2][1]);
  });

  it('lets a teacher start with a suggested pair, inspect the mix and undo a replacement or clear', () => {
    const { one, click, change } = teacher();
    click('#st-open-packet');
    change('#st-packet-pick', 'read37');
    expect(one('#st-packet-pairs').textContent).toContain('A river of ice');
    click('[data-st-use-pair="read3"]');
    expect(one('#st-listening').value).toBe('read-set-37-3');
    expect(one('#st-packet-heading').textContent).toBe('Ice and water carve rock');
    expect(one('#st-packet-mix').textContent).toContain('Optional big ideas · 2');
    expect(one('#st-packet-pairs').hidden).toBe(true);
    click('[data-st-packet-starter="' + night + '"]');
    click('#st-packet-undo');
    expect(one('#st-listening').value).toBe('read-set-37-3');
    expect(one('#st-packet-undo').hidden).toBe(true);
    click('#st-packet-clear');
    expect(one('#st-packet-actions').hidden).toBe(true);
    click('#st-packet-undo');
    expect(one('#st-listening').value).toBe('read-set-37-3');
    click('[data-st-packet-id="read3"] [data-st-packet-move="remove"]');
    expect(one('#st-packet-prompt').textContent).toBe(trail.listeningTask('read37').data.bigIdea);
    click('[data-st-use-pair="read3"]');
    expect(one('#st-listening').value).toBe('read-set-37-3');
  });

  it('finds a teaching focus across levels without changing the assigned readings', () => {
    const { one, click, change, all } = teacher();
    click('#st-open-packet');
    click('[data-st-packet-starter="' + night + '"]');
    change('#st-packet-skill', 'main');
    expect(all('#st-packet-pick option').map(o => o.value)).toEqual(['read39', 'read42', 'read43']);
    change('#st-packet-band', 'growing');
    expect(all('#st-packet-pick option').map(o => o.value)).toEqual(['read39']);
    expect(one('#st-packet-sample .st-packet-target').textContent).toContain('What is the main idea');
    expect(one('#st-packet-sample').textContent).toContain(trail.listeningTask('read39').data.ideaModel[2]);
    change('#st-packet-search', 'missing topic', 'input');
    expect(one('#st-packet-add').disabled).toBe(true);
    expect(one('#st-packet-results').textContent).toMatch(/No matches/);
    click('#st-packet-reset');
    expect(all('#st-packet-pick option')).toHaveLength(45);
    expect(one('#st-listening').value).toBe(night);
  });

  it('builds and reorders a packet, checks it as a reader and keeps preview work off the learner shelf', () => {
    const { w, one, click, change, all, solve } = teacher();
    click('#st-open-packet');
    click('[data-st-packet-starter="' + night + '"]');
    expect(one('#st-listening').value).toBe(night);
    click('#st-packet-large');
    expect(one('#st-packet-note').textContent).toContain('large-print student pages without answers');
    click('[data-st-packet-id="read36"] [data-st-packet-move="up"]');
    expect(one('#st-listening').value).toBe('read-set-36-5-9');
    expect(one('#st-packet-heading').textContent).toBe('After dark');
    expect(one('[data-st-packet-starter="' + night + '"]').getAttribute('aria-pressed')).toBe('true');
    click('[data-st-packet-id="read9"] [data-st-packet-move="remove"]');
    expect(one('#st-packet-heading').textContent).not.toBe('After dark');
    change('#st-packet-search', 'owl at twilight', 'input');
    expect(one('#st-packet-pick').value).toBe('read9');
    click('#st-packet-add');
    expect(one('#st-packet-add').disabled).toBe(true);
    expect(all('[data-st-packet-id]').map(el => el.dataset.stPacketId)).toEqual(['read36', 'read5', 'read9']);
    const before = JSON.stringify(w.AlloPacketStoryTrail.loadCottageState(w));
    click('#st-packet-preview');
    expect(one('dialog[open] .st-packet-preview-note').textContent).toContain('no progress saved');
    click('[data-st-open-fluency]');
    click('[data-st-fluency-untimed]');
    click('[data-st-fluency-rubric-item]');
    click('[data-st-fluency-save]');
    for (let i = 0; i < 3; i++) solve('read36', i);
    click('[data-st-retell-done]');
    click('dialog[open] [data-st-practice="close"]');
    expect(JSON.stringify(w.AlloPacketStoryTrail.loadCottageState(w))).toBe(before);
    click('#st-packet-clear');
    expect(one('#st-packet-actions').hidden).toBe(true);
    expect(one('[data-st-packet-launch]')).toBeNull();
  }, 30000);

  it('clears an adventure visitor when changing lessons and restores an explicit story choice', () => {
    const p = teacher();
    const story = () => p.one('#st-story').value;
    p.click('[data-st-adventure-preset="mina-fractions"]');
    expect(story()).toBe('mina');
    p.click('[data-st-preset="cvc"]');
    expect(story()).toBe('');
    p.change('#st-story', 'bram');
    p.click('[data-st-adventure-preset="mina-fractions"]');
    expect(story()).toBe('mina');
    p.click('[data-st-preset="kiteBook"]');
    expect(story()).toBe('bram');
    p.click('[data-st-adventure-preset="mina-fractions"]');
    p.change('#st-story', 'oren');
    p.click('[data-st-preset="division"]');
    expect(story()).toBe('oren');
  });

  it('offers shorter spoken prompts only in teacher comparison while preserving the printed question and evidence', () => {
    const p = teacher('#listening=' + night);
    p.click('#st-open-packet');
    const toggle = '[data-st-compare-wording]';
    const support = '[data-st-ask-aloud]';
    p.change('#st-packet-pick', 'read1');
    expect(p.one(support).hidden).toBe(true);
    const panel = () => p.one('#st-packet-sample details');
    expect(panel().open).toBe(false);
    panel().open = true;
    p.click(toggle);
    expect(p.one(support).textContent).toContain('How did the splash change the water?');
    let count = 0;
    const seen = new Set();
    for (const id of trail.listeningIds('read-all')) {
      p.change('#st-packet-pick', id);
      expect(panel().open).toBe(true);
      const prompts = p.all(support);
      const original = trail.listeningTask(id).data.questions;
      const words = text => trail.passageWordCount([text]);
      const expected = original.map(([line, q], i) =>
        words(q) > words(trail.SIMPLE_READ_SENTENCES[id][line]) ? String(i + 1) : null).filter(Boolean);
      expect(prompts.map(e => e.dataset.stAskAloud), id).toEqual(expected);
      for (const el of prompts) {
        const [line, q] = original[Number(el.dataset.stAskAloud) - 1];
        const phrase = el.firstElementChild.lastChild.textContent;
        expect(el.hidden).toBe(false);
        expect(el.closest('p').firstChild.textContent.trim()).toBe(q);
        expect(el.closest('p').querySelector('strong').textContent).toContain(String(line + 1));
        expect(words(phrase)).toBeLessThan(words(q));
        expect(seen.has(phrase)).toBe(false);
        seen.add(phrase);
        count++;
      }
    }
    expect(count).toBe(20);
    p.change('#st-packet-pick', 'read5');
    p.click(toggle);
    expect(p.all(support).filter(el => !el.hidden)).toHaveLength(0);
    panel().open = false;
    p.change('#st-packet-pick', 'read21');
    expect(panel().open).toBe(false);
    expect(p.one('#st-listening').value).toBe(night);
    const file = trail.buildStandaloneStoryTrailHtml({ packetOnly: true, listening: night });
    for (const phrase of seen) expect(file).not.toContain(phrase);
  }, 30000);

  it('finds wording used only in the shorter version and previews it without changing the assignment or print options', () => {
    const p = teacher('#listening=' + night);
    p.click('#st-open-packet');
    expect(p.one('#st-packet-summary').textContent).toContain('275 words in the original · 184 in simpler wording');
    p.change('#st-packet-search', 'Sailors used the sun or stars', 'input');
    expect(p.all('#st-packet-pick option').map(o => o.value)).toEqual(['read42']);
    expect(p.one('.st-packet-excerpt').textContent).toContain(trail.SIMPLE_READ_SENTENCES.read42[0]);
    const toggle = '[data-st-compare-wording]';
    expect(p.one(toggle).getAttribute('aria-pressed')).toBe('true');
    expect(p.all('.st-packet-alternate').map(l => l.lastChild.textContent)).toEqual(trail.SIMPLE_READ_SENTENCES.read42);
    expect(p.one('#st-packet-sample').textContent).toContain('If the reader tries sentence 8');
    p.click(toggle);
    expect(p.one(toggle).getAttribute('aria-pressed')).toBe('false');
    expect(p.all('.st-packet-alternate')).toHaveLength(0);
    p.click(toggle);
    p.click('#st-packet-reset');
    p.change('#st-packet-pick', 'read21');
    expect(p.all('.st-packet-alternate').map(l => l.lastChild.textContent)).toEqual(trail.SIMPLE_READ_SENTENCES.read21);
    expect(p.one('#st-packet-simple').checked).toBe(false);
    expect(p.one('#st-packet-book-simple').checked).toBe(false);
    expect(p.one('#st-listening').value).toBe(night);
    expect(p.downloads).toHaveLength(0);
  });

  it('keeps the 15 contextual teacher notes and 17 source links out of student packets', async () => {
    const p = teacher('#listening=' + night);
    p.click('#st-open-packet');
    const refs = read('docs/story-packet-source-review.md');
    const readings = trail.listeningIds('read-all').filter(id => trail.listeningTask(id).data.sourceNote);
    for (const id of readings) {
      p.change('#st-packet-pick', id);
      expect(p.one('.st-packet-claim strong').textContent).toContain('Lines');
      expect(p.one('.st-packet-claim a').href).toMatch(/^https:\/\//);
    }
    p.change('#st-packet-pick', 'read1');
    expect(p.one('.st-packet-claim')).toBeNull();
    p.change('#st-packet-search', 'PRIVATE_SEARCH', 'input');
    p.click('#st-packet-claims');
    expect(p.one('#st-listening').value).toBe(night);
    expect(p.downloads).toHaveLength(1);
    const html = await readDownload(p), guide = page(html);
    expect(html).not.toMatch(/PRIVATE_SEARCH|undefined|NaN/);
    expect(guide.one('meta[http-equiv="Content-Security-Policy"]').content).toContain("default-src 'none'");
    expect(guide.all('script, form, iframe, link, [src]')).toHaveLength(0);
    expect(guide.all('section')).toHaveLength(5);
    expect(guide.all('article svg')).toHaveLength(15);
    expect(guide.all('.meta').map(m => m.lastChild.textContent).sort()).toEqual(readings.map(id => trail.listeningTask(id).title).sort());
    const links = guide.all('a');
    expect(links).toHaveLength(17);
    const offline = trail.buildStandaloneStoryTrailHtml({ listening: night, packetOnly: true });
    for (const a of links) {
      expect(a.protocol).toBe('https:');
      expect(a.relList.contains('noreferrer')).toBe(true);
      expect(refs).toContain(a.getAttribute('href'));
      expect(offline).not.toContain(a.getAttribute('href'));
    }
    p.w.URL.createObjectURL = () => { throw new Error('no download'); };
    p.click('#st-packet-claims');
    expect(p.one('#st-packet-planner-status').textContent).toContain('could not download');
  });

  it('makes a printable planner from the full library without copying private drafts or changing the assignment', async () => {
    const p = teacher('#listening=' + night);
    p.one('#st-packet-builder').open = true;
    p.change('#st-packet-search', 'PRIVATE_SEARCH', 'input');
    p.click('#st-packet-planner');
    expect(p.downloads).toHaveLength(1);
    expect(p.one('#st-listening').value).toBe(night);
    const html = await readDownload(p);
    const planner = page(html);
    expect(html).not.toMatch(/PRIVATE_SEARCH|undefined|NaN/);
    expect(planner.all('script, form, iframe, [src]')).toHaveLength(0);
    expect(planner.all('.sheet')).toHaveLength(7);
    expect(planner.all('article.route svg')).toHaveLength(trail.STORY_PACKET_STARTERS.length);
    expect(planner.all('article.conf')).toHaveLength(2);
    const rows = planner.all('tbody tr');
    expect(rows).toHaveLength(45);
    expect(planner.all('a')).toHaveLength(45 + 2 * trail.READING_PAIRS.length + 3 * trail.STORY_PACKET_STARTERS.length);
    for (const a of planner.all('a')) {
      expect(a.getAttribute('href')).toMatch(/^#(list-read\d+|pair-read-set-\d+-\d+)$/);
      expect(planner.one(a.hash)).toBeTruthy();
    }
    rows.forEach((row, index) => {
      expect(row.cells[0].textContent).toBe(String(1 + index % 15));
      const pair = planner.one(row.querySelector('a').hash);
      expect(pair.querySelector('a[href="#' + row.id + '"]').textContent).toBe(row.querySelector('th').textContent);
    });
    const titles = rows.map(row => row.querySelector('th').textContent);
    for (const id of trail.listeningIds('read-all')) {
      const task = trail.listeningTask(id);
      expect(titles).toContain(task.title);
      expect(planner.d.body.textContent).not.toContain(task.data.ideaModel[2]);
    }
    expect(planner.all('.double li')).toHaveLength(trail.READING_PAIRS.length);
    for (const pair of trail.READING_PAIRS) expect(planner.d.body.textContent).toContain(pair.prompt);
    p.w.URL.createObjectURL = () => { throw new Error('Download blocked'); };
    p.click('#st-packet-planner');
    expect(p.one('#st-packet-planner-status').textContent).toContain('could not download');
  });

  it.each([
    ['early', 'student'], ['growing', 'teacher'], ['fluent', 'large']
  ])('makes a complete %s reading book with a linked index for the %s edition', async (band, edition) => {
    const p = teacher('#listening=' + night);
    p.one('#st-packet-builder').open = true;
    p.one('#st-packet-books').open = true;
    p.change('#st-packet-search', 'PRIVATE_QUERY', 'input');
    p.change('#st-packet-volume', band);
    p.click('#st-packet-book-' + edition);
    expect(p.one('#st-packet-book-status').textContent).toContain('Saved');
    expect(p.one('#st-listening').value).toBe(night);
    expect(p.one('#st-packet-search').value).toBe('PRIVATE_QUERY');
    const html = await readDownload(p);
    expect(html).not.toMatch(/PRIVATE_QUERY|undefined|NaN|&gt;span/);
    expect(html).toContain('@page{margin-bottom:.65in;');
    for (const side of ['left', 'right']) {
      expect(html).toContain('@bottom-' + side + '{vertical-align:top;padding-top:3pt;');
    }
    expect(html).toContain('counter(page) " of " counter(pages)');
    const book = page(html);
    expect(book.one('meta[http-equiv="Content-Security-Policy"]').content).toContain("default-src 'none'");
    expect(book.all('script, form, iframe, [src], input, object, [style]')).toHaveLength(0);
    expect(book.all('.book-index')).toHaveLength(edition === 'large' ? 2 : 1);
    expect(book.all('main.large')).toHaveLength(edition === 'large' ? 1 : 0);
    expect(book.all('h1')).toHaveLength(1);
    const ids = book.all('[id]').map(e => e.id);
    expect(new Set(ids).size).toBe(ids.length);
    const records = trail.listeningIds('read-' + band).map(id => trail.readingPacketPlan('read-set-' + id.slice(4)).readings[0]);
    records.sort((a, b) => a.words - b.words || a.title.localeCompare(b.title, 'en'));
    const pages = book.all('.sheet');
    expect(book.all('.book-index svg')).toHaveLength(records.length);
    expect(book.all('.book-index a .name').map(a => a.textContent)).toEqual(records.map(r => r.title));
    const teacherCopy = edition === 'teacher';
    expect(book.all('[data-st-anthology-key-item]')).toHaveLength(teacherCopy ? 15 : 0);
    expect(book.all('[data-st-anthology-page]')).toHaveLength(teacherCopy ? 0 : 15);
    expect(book.all('[data-st-idea-prompt]')).toHaveLength(teacherCopy ? 0 : 15);
    const links = book.all('.to-text');
    for (const [i, a] of links.entries()) {
      const from = pages.indexOf(book.one(a.hash)) + 1;
      const end = i + 1 < links.length ? pages.indexOf(book.one(links[i + 1].hash)) : pages.length;
      expect(from).toBeGreaterThan(0);
      expect(a.querySelector('.pg').textContent).toBe(from === end ? String(from) : from + '–' + end);
      for (const sheet of pages.slice(from - 1, end)) {
        const back = sheet.querySelector('a.back');
        expect(book.one(back.hash)).toBe(a.closest('.book-index'));
        expect(back.textContent).toContain((i + 1) + '. ' + records[i].title);
      }
      const model = trail.listeningTask(records[i].id).data.ideaModel[2];
      expect(book.d.body.textContent.includes(model)).toBe(teacherCopy);
    }
    if (teacherCopy) {
      p.w.URL.createObjectURL = () => { throw new Error('Download blocked'); };
      p.click('#st-packet-book-teacher');
      expect(p.one('#st-packet-book-status').textContent).toContain('could not download');
    }
  });

  it('matches every offline group to the book index and can restore the previous lesson', () => {
    const p = teacher('#listening=' + night);
    p.one('#st-packet-builder').open = true;
    p.one('#st-packet-books').open = true;
    p.one('#st-packet-parts').open = true;
    const all = [];
    for (const band of ['early', 'growing', 'fluent']) {
      p.change('#st-packet-volume', band);
      expect(p.one('#st-listening').value).toBe(night);
      expect(p.all('#st-packet-groups li')).toHaveLength(15);
      for (const start of [1, 6, 11]) {
        const selector = '[data-st-book-group="' + start + '"]';
        const titles = p.one(selector).nextElementSibling;
        expect(titles.start).toBe(start);
        p.click(selector);
        const selection = trail.readingPacketPlan(p.one('#st-listening').value);
        expect(selection.readings).toHaveLength(5);
        const book = ['early', 'growing', 'fluent'].indexOf(band) + 1, part = (start - 1) / 5 + 1;
        expect(selection.title).toBe('Book ' + book + ' · Part ' + part);
        expect(selection.bookPart).toEqual({ book, part, start });
        const reordered = trail.readingPacketChoice(selection.readings.map(r => r.id).reverse());
        expect(trail.readingPacketPlan(reordered).bookPart).toBeNull();
        expect(trail.readingPacketPlan(reordered).title).not.toBe(selection.title);
        expect(selection.readings.map(r => r.title)).toEqual(Array.from(titles.children, el => el.textContent));
        expect(selection.readings.every(r => r.band === band)).toBe(true);
        expect(p.d.activeElement).toBe(p.one('#st-packet-heading'));
        all.push(...selection.readings.map(r => r.id));
        p.click('#st-packet-undo');
        expect(p.one('#st-listening').value).toBe(night);
      }
    }
    expect(all.sort()).toEqual(trail.listeningIds('read-all').slice().sort());
  });

  it('opens station assignments in order and refuses private or malformed assignment links', () => {
    const p = teacher('#listening=' + night);
    expect(p.one('#st-listening').value).toBe(night);
    p.click('[data-st-packet-start]');
    expect(p.all('[data-st-packet-chooser] option').map(option => option.value)).toEqual(trail.listeningIds(night));
    for (const value of ['read-set-1-1', 'read-set-99', 'custom-all', 'custom-read']) {
      const bad = teacher('#listening=' + value);
      expect(bad.one('[data-st-action="start-trail"]')).toBeNull();
      expect(bad.d.body.textContent).toMatch(/invalid reading selection|Custom readings stay/);
    }
  }, 30000);

  it('exports an offline reader with just the assigned stories and no unrelated lesson media, title or learner', () => {
    const audio = 'data:audio/mpeg;base64,QUJD';
    const fixture = { clips: [audio], marks: [[0]], durationsMs: [200] };
    const previous = globalThis.AlloPacketStoryTrailVoices;
    const config = {
      packetOnly: true, listening: night, words: 'PRIVATE_WORD', title: 'PRIVATE_LESSON', learner: 'PRIVATE_LEARNER',
      pictures: { cat: 'PRIVATE_IMAGE' }, customPassage: { title: 'PRIVATE_TITLE', text: 'PRIVATE_PASSAGE.' }
    };
    const need = trail.lessonRecordings(config);
    expect(need.sections).toContain('passages_ext');
    expect(need.sections).not.toContain('worlds');
    let html;
    try {
      globalThis.AlloPacketStoryTrailVoices = {
        words: { warm: audio }, worlds: { something: audio }, phonemes: {}, cues: {},
        listeningExt: { read5: fixture, read9: fixture, read4: fixture },
        passagesExt: { read36: fixture, read45: fixture }
      };
      html = trail.buildStandaloneStoryTrailHtml(config);
    } finally {
      if (previous === undefined) delete globalThis.AlloPacketStoryTrailVoices;
      else globalThis.AlloPacketStoryTrailVoices = previous;
    }
    expect(html).not.toMatch(/PRIVATE_|st-dl-postcard|<script[^>]*\ssrc=/i);
    expect(html).not.toContain('Sam walked down the narrow path');
    expect(html).not.toContain('Fireflies use light to find one another');
    expect(html).not.toContain('One frog glides under a leaf');
    expect(html).not.toContain('Choose where to begin');
    for (const id of trail.listeningIds(night)) {
      const data = trail.listeningTask(id).data;
      expect(html).toContain(data.bigIdea);
      expect(html).not.toContain(data.ideaModel[2]);
      for (const prompt of data.teacherPrompts) expect(html).not.toContain(prompt);
    }
    expect(Buffer.byteLength(html)).toBeLessThan(2720000);
    const p = page(html);
    for (const script of p.all('script')) p.w.eval(script.textContent);
    const bank = p.w.AlloPacketStoryTrailVoices;
    expect(Object.keys(bank.listeningExt)).toEqual(['read5', 'read9']);
    expect(Object.keys(bank.passagesExt)).toEqual(['read36']);
    expect(bank.worlds).toBeUndefined();
    expect(p.w.AlloPacketStoryTrail.buildTeacherPrepHtml).toBeUndefined();
    expect(p.all('[data-st-packet-card] svg')).toHaveLength(3);
    p.click('[data-st-packet-file="log"]');
    p.click('[data-st-packet-file="pages"]');
    expect(p.downloads).toHaveLength(2);
    p.click('[data-st-packet-card="read36"]');
    expect(p.one('[data-st-packet-chooser]').value).toBe('read36');
    expect(p.one('[data-st-reading-packet]').getAttribute('data-st-reading-packet')).toBe(night);
  }, 30000);

  it('keeps the ordered packet playable from a full offline adventure without the separate shelf', () => {
    const html = trail.buildStandaloneStoryTrailHtml({
      subject: 'phonics', words: ['ship', 'chat', 'thin', 'fish'], listening: night, seed: 'full-read'
    });
    const p = page(html);
    for (const script of p.all('script')) p.w.eval(script.textContent);
    expect(p.one('[data-st-packet-card]')).toBeNull();
    expect(p.one('[data-st-packet-launch]').getAttribute('data-st-packet-launch')).toBe(night);
    p.click('[data-st-packet-start]');
    expect(p.one('[data-st-reading-packet]').getAttribute('data-st-reading-packet')).toBe(night);
    expect(p.all('[data-st-packet-chooser] option').map(option => option.value)).toEqual(['read5', 'read36', 'read9']);
    expect(p.one('[data-st-packet-chooser]').value).toBe('read5');
    p.change('[data-st-packet-chooser]', 'read36');
    expect(p.one('[data-st-packet-chooser]').value).toBe('read36');
    p.solve('read36', 0);
    expect(p.one('[data-st-listen-line]')).toBeTruthy();
  }, 30000);

  it('keeps all custom sentences and the intended evidence line through save and reload', () => {
    const text = ['Dr. Chen measured 2.5 inches of rain.', '“Shall we check the pond?”', 'The path was wet.',
      ...Array.from({ length: 3 }, (_, i) => 'Observation ' + (i + 1) + ' ' + 'rain '.repeat(28).trim() + '.')].join('\n');
    const passage = trail.sanitizeCustomPassage({ text, question: 'What came last?', answerLine: 5, title: 'Pond log' });
    expect(passage.sentences).toHaveLength(6);
    expect(passage.sentences[0]).toBe('Dr. Chen measured 2.5 inches of rain.');
    expect(passage.sentences[5]).toContain('Observation 3');
    expect(trail.sanitizeCustomPassage(JSON.parse(JSON.stringify(passage)))).toEqual(passage);
    expect(trail.sanitizeCustomPassage({ text: 'One. Two. Three. Four. Five. Six. Seven.' })).toBeNull();
    expect(trail.inspectCustomPassageText('x'.repeat(221)).error).toContain('220');
    expect(trail.inspectCustomPassageText(('x'.repeat(150) + '. ').repeat(5)).error).toContain('700');
    const { w, one, change, click } = teacher();
    change('#st-custom-text', text, 'input');
    change('#st-custom-question', passage.question, 'input');
    change('#st-custom-answer-line', '5');
    expect(one('#st-custom-sentences li:last-child strong')).toBeTruthy();
    click('#st-save-custom-lib');
    expect(one('[data-st-custom-lib-load]')).toBeTruthy();
    change('#st-custom-text', 'A different draft.', 'input');
    click('[data-st-custom-lib-load]');
    expect(one('#st-custom-answer-line').value).toBe('5');
    expect(one('#st-custom-text').value).toContain('Observation 3');
    change('#st-custom-text', 'One. Two. Three. Four. Five. Six. Seven.', 'input');
    expect(one('#st-custom-text').getAttribute('aria-invalid')).toBe('true');
    expect(one('#st-save-custom-lib').disabled).toBe(true);
    const quota = { localStorage: { getItem: () => null, setItem: () => { throw new w.Error('quota'); } } };
    expect(trail.saveCustomPassageToLibrary(quota, passage).ok).toBe(false);
  }, 30000);

  it('ignores stale microphone access, stops tracks on errors and handles iPad media types', async () => {
    const { w, click, one, change } = teacher();
    const record = '#st-custom-audio-record', clear = '#st-custom-audio-clear', status = '#st-custom-audio-status';
    const stop = vi.fn(), stream = { getTracks: () => [{ stop }] };
    let resolveStream, recorder;
    const media = { getUserMedia: () => new Promise(resolve => { resolveStream = resolve; }) };
    Object.defineProperty(w.navigator, 'mediaDevices', { value: media });
    w.MediaRecorder = class {
      static isTypeSupported(type) { return type.startsWith('audio/mp4'); }
      constructor(_stream, opts) { this.mimeType = opts.mimeType; recorder = this; }
      start() { this.state = 'recording'; }
      stop() { this.state = 'inactive'; this.onstop(); }
    };
    change('#st-custom-text', 'We looked. We saw a moth.', 'input');
    click(record);
    expect(one(record).disabled).toBe(true);
    click(clear);
    resolveStream(stream);
    await Promise.resolve();
    expect(stop).toHaveBeenCalledOnce();
    expect(recorder).toBeUndefined();
    expect(one(record).disabled).toBe(false);
    click(record);
    resolveStream(stream);
    await Promise.resolve();
    expect(recorder.mimeType).toBe('audio/mp4;codecs=mp4a.40.2');
    recorder.onerror();
    expect(stop).toHaveBeenCalledTimes(2);
    expect(one(status).textContent).toContain('stopped early');
    expect(one(record).disabled).toBe(false);
    click(record);
    resolveStream(stream);
    await Promise.resolve();
    recorder.ondataavailable({ data: new w.Blob(['local'], { type: recorder.mimeType }) });
    click(record);
    await vi.waitFor(() => expect(one(status).textContent).toContain('Read-aloud attached'));
    expect(stop).toHaveBeenCalledTimes(3);
    const input = one('#st-custom-audio-file');
    Object.defineProperty(input, 'files', { value: [new w.File(['bad'], 'bad.jpg', { type: 'image/jpeg' })] });
    input.dispatchEvent(new w.Event('change'));
    expect(one(status).textContent).toContain('previous clip is still attached');
    click(clear);
    expect(one(clear).hidden).toBe(true);
  }, 30000);

  it('recomputes a defensible pace and preserves late-library rereads and reflections', () => {
    const state = {
      retoldPassages: ['read45', 'read45', 'read46', 'fake'],
      smoothStars: { read45: [true, false, true], read46: [true, true, true] },
      fluencyChecks: [
        { passageId: 'read45', wordsRead: 100, elapsedSec: 60, wcpm: 9999, rubric: ['invalid'] },
        { passageId: 'read36', wordsRead: 90, elapsedSec: 1 },
        { passageId: 'read1', wordsRead: 20, elapsedSec: 0 },
        { passageId: 'read99', wordsRead: 55, elapsedSec: 20 }
      ]
    };
    const restored = trail.importCottageBackup(JSON.stringify(trail.exportCottageBackup(state))).cottage;
    expect(restored.retoldPassages).toEqual(['read45']);
    expect(restored.smoothStars.read45).toEqual([true, false, true]);
    expect(restored.smoothStars.read46).toBeUndefined();
    expect(restored.fluencyChecks.map(r => r.wpm)).toEqual([100, 0, 0]);
    expect(restored.fluencyChecks[0].rubric).toEqual([]);
    expect(restored.fluencyChecks[0]).not.toHaveProperty('wcpm');
  });

  it('keeps word help beside the chosen line and replays its sentence when an isolated word is missing', () => {
    const p = page('<main></main>');
    const solo = 'data:audio/mpeg;base64,AAAA', sentence = 'data:audio/mpeg;base64,BBBB';
    const plays = [];
    p.w.Audio = class extends p.w.EventTarget {
      constructor(src) { super(); this.src = src; }
      play() { plays.push(this.src); return Promise.resolve(); }
      pause() {}
    };
    p.w.AlloPacketStoryTrailVoices = { words: { garden: solo }, passagesExt: {
      read36: { clips: Array.from({ length: 8 }, () => sentence), marks: [], durationsMs: [] }
    } };
    const ctrl = mount(p, 'read-set-36');
    p.click('[data-st-packet-start]');
    p.click('[data-st-practice="word-help"]');
    p.click('[data-st-word-token="pollinators"]');
    const tray = p.one('[data-st-word-helper-tray]');
    expect(tray.previousElementSibling.querySelector('[data-st-word-help-line="1"]')).toBeTruthy();
    expect(tray.querySelector('[data-st-syl-type-strip],[data-st-mouth-cue]')).toBeNull();
    expect(tray.textContent).toContain('Listen for “pollinators” in sentence 2.');
    expect(plays).toEqual([sentence]);
    p.click('[data-st-practice="word-help-hear"]');
    expect(tray.textContent).toContain('Hear sentence 2');
    p.click('[data-st-word-token="garden"]');
    expect(tray.textContent).toContain('Hear word');
    expect(plays).toEqual([sentence, solo]);
    p.click('[data-st-word-return]');
    expect(p.d.activeElement).toBe(p.one('[data-st-listen-line="1"]'));
    expect(tray.hidden).toBe(true);
    expect(ctrl.getCottageState().readingPackets.every(row => !row.steps[0].found)).toBe(true);
  });

  it('keeps mapped sound clues and declines to guess a rhyme or play another meaning', () => {
    const p = page('<main></main>');
    const unrelated = 'data:audio/mpeg;base64,RkZH';
    const plays = [];
    p.w.Audio = class extends p.w.EventTarget {
      constructor(src) { super(); this.src = src; }
      play() { plays.push(this.src); return Promise.resolve(); }
      pause() {}
    };
    p.w.AlloPacketStoryTrailVoices = { words: {}, glossary: { 'gl:branch': unrelated } };
    mount(p, 'read-set-25-10');
    p.click('[data-st-packet-start]');
    p.click('[data-st-practice="word-help"]');
    p.click('[data-st-word-token="branch"]');
    expect(p.one('[data-st-word-meaning]').textContent).toContain('larger library system');
    p.click('[data-st-practice="word-help-hear-def"]');
    expect(plays).not.toContain(unrelated);
    expect(p.one('[data-st-definition-note]').textContent).toContain('Read this meaning together');
    p.change('[data-st-packet-chooser]', 'read10');
    p.click('[data-st-practice="word-help"]');
    p.click('[data-st-word-token="hen"]');
    expect(p.one('[data-st-syl-type-strip]').textContent).toContain('Closed');
    expect(p.one('[data-st-word-meaning]').textContent).toContain('female chicken');
    expect(p.one('[data-st-word-helper-tray] [data-st-hear-mouth]')).toBeNull();
  });

  it('prepares every word in the prompts for offline use, including both reading orders', () => {
    const singles = Array.from({ length: 45 }, (_, i) => 'read-set-' + (i + 1));
    const paired = trail.READING_PAIRS.flatMap(({ key }) => [key, trail.readingPacketChoice(trail.readingPacketIds(key).reverse())]);
    const plans = [...singles, ...paired, ...trail.STORY_PACKET_STARTERS.map(p => p.key), 'read-set-3-45-1'];
    const prompts = new Set();
    const promptWords = prompt => prompt.toLowerCase().replaceAll('’', "'").match(/[a-z]+(?:'[a-z]+)?/g);
    for (const listening of plans) {
      const need = new Set(trail.lessonRecordings({ packetOnly: true, listening }).words);
      const plan = trail.readingPacketPlan(listening);
      const text = [plan.prompt, ...plan.readings.flatMap(({ id }) => {
        const data = trail.listeningTask(id).data;
        return [...data.coaching.map(row => row[1]), data.bigIdea, data.sourceNote].filter(Boolean);
      })];
      for (const prompt of text) {
        prompts.add(prompt);
        const tokens = promptWords(prompt);
        expect(tokens.filter(w => !need.has(w)), listening + ' ' + prompt).toEqual([]);
      }
    }
    expect(prompts.size).toBe(135 + 45 + 15 + paired.length / 2 + trail.STORY_PACKET_STARTERS.length + 1);
    // Loading the standalone bank registers it globally. Leave later tests with
    // the exact voice configuration they started with.
    const previous = globalThis.AlloPacketStoryTrailVoices;
    let bank;
    try {
      bank = require('../packets_story_trail_kokoro_bank.js');
    } finally {
      if (previous === undefined) delete globalThis.AlloPacketStoryTrailVoices;
      else globalThis.AlloPacketStoryTrailVoices = previous;
    }
    const index = JSON.parse(read('word_audio_shards/index.json')).words;
    for (const prompt of prompts) {
      expect(prompt).not.toMatch(/\d/);
      const words = promptWords(prompt);
      const gaps = words.filter(w => w === 'i' || w === 'a' ? !bank.letters[w] : !bank.words[w] && !index[w]);
      expect(gaps, prompt).toEqual([]);
    }
  });

  it('ships exact coaching lines and meanings with the selected bands, including reversed comparisons', () => {
    const packs = Object.assign({}, ...['early', 'growing', 'fluent', 'shared'].map(band =>
      require('../packets_story_trail_packet_' + band + '.js')));
    const bookAudio = Object.assign({}, ...['early', 'growing', 'fluent'].map(band =>
      require('../packets_story_trail_plain_' + band + '.js')));
    const plans = [
      ...trail.listeningIds('read-all').map(id => trail.readingPacketChoice([id])),
      ...[...trail.READING_PAIRS, ...trail.STORY_PACKET_STARTERS].flatMap(({ key }) =>
        [key, trail.readingPacketChoice(trail.readingPacketIds(key).reverse())]),
      'read-set-3-45-1'
    ];
    const absent = [];
    for (const listening of plans) {
      const plan = trail.readingPacketPlan(listening);
      const sections = trail.lessonRecordings({ packetOnly: true, listening }).sections.filter(k => k.startsWith('packet_') && k !== 'packet_shared');
      expect(sections).toEqual([...new Set(plan.readings.map(r => 'packet_' + r.band))]);
      const hasClip = text => sections.some(k => packs[k][text]?.startsWith('data:audio/mpeg;base64,'));
      const prompts = [plan.prompt];
      for (const row of plan.readings) {
        const data = trail.listeningTask(row.id).data;
        prompts.push(...data.coaching.map(c => c[1]), data.bigIdea, data.sourceNote);
        const feedback = bookAudio['plain_' + trail.READ_PASSAGE_META[row.id].band];
        const notes = Object.values(data.packetClues || {});
        const revised = [data.packetRetell, ...notes.flatMap(note => [note.answer, note.hint, ...Object.values(note.related || {})])];
        for (const text of revised.filter(Boolean)) {
          for (const line of text.match(/[^.!?]+[.!?]+[”"']?/g) || []) {
            if (!feedback['line:' + line.trim()]?.startsWith('data:audio/mpeg;base64,')) absent.push([row.id, line]);
          }
        }
        for (const def of Object.values(data.wordMeanings || {})) {
          if (def && !hasClip('meaning:' + def)) absent.push([row.id, def]);
        }
      }
      for (const text of prompts.filter(Boolean)) {
        for (const sentence of text.match(/[^.!?]+[.!?]+[”"']?/g) || []) {
          if (!hasClip('line:' + sentence.trim())) absent.push([listening, sentence]);
        }
      }
    }
    expect(absent).toEqual([]);
  });

  it('includes every word-family rhyme and vocab-web example in fresh offline packet downloads', () => {
    const initial = JSON.parse(read('packets_story_trail_kokoro_bank.js').split('var bank = ')[1].split(';\n')[0]);
    const packs = Object.assign({}, ...['early', 'growing', 'fluent', 'shared'].map(band =>
      require('../packets_story_trail_packet_' + band + '.js')));
    const missing = [];
    for (const id of trail.listeningIds('read-all')) {
      const band = trail.READ_PASSAGE_META[id].band;
      const pack = packs['packet_' + band];
      const text = trail.passageSentencesOf(trail.listeningTask(id)).concat(trail.SIMPLE_READ_SENTENCES[id]).join(' ');
      for (const word of new Set(trail.packetPrintedWords(text))) {
        const family = trail.getWordFamilyFriends(word, 4);
        const members = family && trail.WORD_FAMILY_BANKS[family.rime.slice(1)];
        const examples = members && members.includes(word) ? family.friends.slice() : [];
        const web = trail.getVocabWordWeb(word);
        if (web) examples.push(...web.synonyms, ...web.antonyms, ...web.related);
        for (const term of examples) {
          const uri = initial.words[term] || pack['word:' + term] || packs.packet_shared['word:' + term];
          if (!uri || !uri.startsWith('data:audio/mpeg;base64,')) missing.push([id, word, term]);
        }
      }
    }
    expect(missing).toEqual([]);

    const key = 'read-set-10-37-42';
    const previous = globalThis.AlloPacketStoryTrailVoices;
    let html;
    try {
      const freshBank = { ...initial, words: { ...initial.words } };
      for (const section of ['packet_early', 'packet_growing', 'packet_fluent', 'packet_shared']) {
        Object.assign(freshBank, { [section]: packs[section] });
      }
      globalThis.AlloPacketStoryTrailVoices = freshBank;
      html = trail.buildStandaloneStoryTrailHtml({ packetOnly: true, listening: key });
    } finally {
      if (previous === undefined) delete globalThis.AlloPacketStoryTrailVoices;
      else globalThis.AlloPacketStoryTrailVoices = previous;
    }
    const audio = JSON.parse(html.split('window.AlloPacketStoryTrailVoices=')[1].split(';</script>')[0]);
    expect(audio.words.runny).toMatch(/^data:audio\/mpeg;base64,/);
    expect(audio.words.bog).toMatch(/^data:audio\/mpeg;base64,/);
    const exportedMissing = [];
    for (const id of trail.listeningIds(key)) {
      const text = trail.passageSentencesOf(trail.listeningTask(id)).concat(trail.SIMPLE_READ_SENTENCES[id]).join(' ');
      for (const word of new Set(trail.packetPrintedWords(text))) {
        const family = trail.getWordFamilyFriends(word, 4);
        const members = family && trail.WORD_FAMILY_BANKS[family.rime.slice(1)];
        const examples = members && members.includes(word) ? family.friends.slice() : [];
        const web = trail.getVocabWordWeb(word);
        if (web) examples.push(...web.synonyms, ...web.antonyms, ...web.related);
        for (const term of examples) {
          if (!audio.words[term]?.startsWith('data:audio/mpeg;base64,')) exportedMissing.push([id, word, term]);
        }
      }
    }
    expect(exportedMissing).toEqual([]);
  });

  it('loads and embeds cognate bridge audio only for bilingual packets whose language has matching cognates', () => {
    const key = 'read-set-37';
    expect(trail.lessonRecordings({ packetOnly: true, listening: key, homeLang: 'es' }).sections).toContain('vocab_apply');
    expect(trail.lessonRecordings({ packetOnly: true, listening: key, homeLang: '' }).sections).not.toContain('vocab_apply');
    expect(trail.lessonRecordings({ packetOnly: true, listening: key, homeLang: 'ar' }).sections).not.toContain('vocab_apply');
    const initial = JSON.parse(read('packets_story_trail_kokoro_bank.js').split('var bank = ')[1].split(';\n')[0]);
    const vocabApply = require('../packets_story_trail_vocab_apply.js').vocabApply;
    const previous = globalThis.AlloPacketStoryTrailVoices;
    let esHtml, arHtml;
    try {
      globalThis.AlloPacketStoryTrailVoices = { ...initial, words: { ...initial.words }, vocabApply };
      esHtml = trail.buildStandaloneStoryTrailHtml({ packetOnly: true, listening: key, homeLang: 'es' });
      arHtml = trail.buildStandaloneStoryTrailHtml({ packetOnly: true, listening: key, homeLang: 'ar' });
    } finally {
      if (previous === undefined) delete globalThis.AlloPacketStoryTrailVoices;
      else globalThis.AlloPacketStoryTrailVoices = previous;
    }
    const esAudio = JSON.parse(esHtml.split('window.AlloPacketStoryTrailVoices=')[1].split(';</script>')[0]);
    const arAudio = JSON.parse(arHtml.split('window.AlloPacketStoryTrailVoices=')[1].split(';</script>')[0]);
    expect(esAudio.vocabApply['cog:liquid']).toMatch(/^data:audio\/mpeg;base64,/);
    expect(esAudio.vocabApply['cog:solid']).toMatch(/^data:audio\/mpeg;base64,/);
    expect(arAudio.vocabApply).toBeUndefined();
  });

  it('keeps optional recordings separate, uses a whole prompt and limits the export to assigned text', () => {
    const previous = globalThis.AlloPacketStoryTrailVoices;
    const key = 'read-set-6', task = trail.listeningTask('read6');
    const first = task.data.sourceNote.split('. ')[0] + '.';
    const full = 'data:audio/mpeg;base64,QUJD', word = 'data:audio/mpeg;base64,REVG';
    const unrelated = 'data:audio/mpeg;base64,SktM';
    let out;
    try {
      globalThis.AlloPacketStoryTrailVoices = {
        words: { here: word }, packet_growing: {
          ['line:' + first]: full, 'line:It is still salty.': full,
          'line:What happened to the owl?': unrelated, 'word:truss': unrelated
        }
      };
      out = trail.buildStandaloneStoryTrailHtml({ packetOnly: true, listening: key });
    } finally {
      if (previous === undefined) delete globalThis.AlloPacketStoryTrailVoices;
      else globalThis.AlloPacketStoryTrailVoices = previous;
    }
    const payload = JSON.parse(out.split('window.AlloPacketStoryTrailVoices=')[1].split(';</script>')[0]);
    expect(payload.packet_growing).toBeUndefined();
    expect(payload.listeningQuestions[first]).toBe(full);
    expect(out).not.toContain(unrelated);
    const p = page('<main></main>'), plays = [];
    p.w.AlloPacketStoryTrailVoices = payload;
    p.w.Audio = class extends p.w.EventTarget {
      constructor(src) { super(); this.src = src; }
      play() { plays.push(this.src); return Promise.resolve(); }
      pause() {}
    };
    mount(p, key);
    p.click('[data-st-packet-start]');
    p.click('[data-st-practice="hear-reading-note"]');
    expect(plays).toEqual([full]);
    expect(p.one('[data-st-word-state="current"]').textContent).toBe('Here');
    p.click('[data-st-practice="hear-reading-note"]');
    expect(p.one('[data-st-word-state="current"]')).toBeNull();
  });

  it('keeps the reading available when its optional audio pack fails, and retries by revision', async () => {
    const p = page('<main></main>'), requests = [];
    const bank = p.w.AlloPacketStoryTrailVoices = {
      words: {}, wordPacks: {}, packRevision: 'base', packetRevision: 'reader'
    };
    const sections = ['packet_fluent'];
    p.d.head.appendChild = el => {
      requests.push(new URL(el.src).search);
      if (requests.length === 1) el.dispatchEvent(new p.w.Event('error'));
      else {
        bank.packet_fluent = { 'word:clue': 'data:audio/mpeg;base64,QUJD' };
        el.dispatchEvent(new p.w.Event('load'));
      }
      return el;
    };
    for (let attempt = 0; attempt < 3; attempt++) {
      expect(await trail.ensureKokoroVoices(p.d, p.w, [], sections)).toBe(bank);
    }
    expect(requests).toEqual(['?v=reader', '?v=reader']);
  });

  it('offers one Word help selection for each printed date and hyphenated expression', () => {
    const p = page('<main></main>'), plays = [];
    const words = { '1761': 'data:audio/mpeg;base64,QUJD', '1970s': 'data:audio/mpeg;base64,REVG',
      'u-shaped': 'data:audio/mpeg;base64,R0hJ' };
    p.w.AlloPacketStoryTrailVoices = { words };
    p.w.Audio = class extends p.w.EventTarget {
      constructor(src) { super(); this.src = src; }
      play() { plays.push(this.src); return Promise.resolve(); }
      pause() {}
    };
    mount(p, 'read-set-42-45-3');
    p.click('[data-st-packet-start]');
    for (const [id, token] of [['read42', '1761'], ['read45', '1970s'], ['read3', 'u-shaped']]) {
      p.change('[data-st-packet-chooser]', id);
      p.click('[data-st-practice="word-help"]');
      expect(p.one('[data-st-word-token="s"]')).toBeNull();
      const selector = '[data-st-word-token="' + token + '"]';
      expect(p.all(selector)).toHaveLength(1);
      p.click(selector);
      expect(plays.at(-1)).toBe(words[token]);
      expect(p.one('.st-word-helper-word').textContent.toLowerCase()).toBe(token);
      p.click('[data-st-word-return]');
    }
  });

  it('reads the visible context note and drops the active word when the next reading has no note', () => {
    const p = page('<main></main>'), key = 'read-set-6-5';
    const src = 'data:audio/mpeg;base64,Q0ND';
    const plays = [];
    p.w.AlloPacketStoryTrailVoices = {
      words: Object.fromEntries(trail.lessonRecordings({ packetOnly: true, listening: key }).words.map(w => [w, src])),
      letters: { a: src, i: src }
    };
    p.w.Audio = class extends p.w.EventTarget {
      constructor(url) { super(); this.src = url; }
      play() { plays.push(this.src); return Promise.resolve(); }
      pause() {}
    };
    mount(p, key);
    p.click('[data-st-packet-start]');
    p.click('[data-st-practice="hear-reading-note"]');
    const note = p.one('.st-listen-room .st-practice-instruction');
    expect(note.textContent).toBe(trail.listeningTask('read6').data.sourceNote);
    expect(plays).toEqual([src]);
    expect(note.querySelector('[data-st-word-state="current"]').textContent).toBe('Here');
    p.change('[data-st-packet-chooser]', 'read5');
    expect(p.one('[data-st-practice="hear-reading-note"]')).toBeNull();
    expect(p.one('[data-st-word-state="current"]')).toBeNull();
  });

  it('speaks the visible cue and clears its word highlight before a stronger hint or a new question', () => {
    const p = page('<main></main>');
    const clip = 'data:audio/mpeg;base64,AAAA', plays = [];
    const task = trail.listeningTask('read5');
    const key = 'read-set-5';
    const words = trail.lessonRecordings({ packetOnly: true, listening: key }).words;
    p.w.AlloPacketStoryTrailVoices = {
      words: Object.fromEntries(words.map(w => [w, clip])),
      letters: { a: clip, i: clip }
    };
    p.w.Audio = class extends p.w.EventTarget {
      constructor(src) { super(); this.src = src; }
      play() { plays.push(this.src); return Promise.resolve(); }
      pause() {}
    };
    mount(p, key);
    const hear = '[data-st-practice="hear-packet-prompt"]';
    const current = '[data-st-word-state="current"]';
    p.click('[data-st-packet-launch] ' + hear);
    expect(plays).toEqual([clip]);
    expect(p.one(current).textContent).toBe(task.data.bigIdea.split(' ')[0]);
    p.click('[data-st-packet-launch] ' + hear);
    expect(p.one(current)).toBeNull();
    p.click('[data-st-packet-start]');
    expect(p.one('[data-st-practice="hear-feedback"]')).toBeNull();
    p.click('[data-st-listen-line="' + (task.data.questions[0][0] ? 0 : 1) + '"]');
    p.click('[data-st-practice="hear-feedback"]');
    expect(plays).toHaveLength(2);
    const active = p.one('.st-book-evidence ' + current);
    const feedback = active.closest('.st-book-evidence');
    expect(active.textContent).toBe(task.data.coaching[0][1].split(' ')[0]);
    p.click('[data-st-practice="packet-hint"]');
    expect(p.one(current)).toBeNull();
    expect(feedback.textContent).toContain(task.data.questions[0][2]);
    p.solve('read5', 0);
    expect(p.one('[data-st-practice="hear-feedback"]')).toBeNull();
    p.solve('read5', 1);
    p.solve('read5', 2);
    p.click('[data-st-big-idea] summary');
    p.click('[data-st-big-idea] ' + hear);
    expect(p.one('.st-idea-prompt ' + current).textContent).toBe(task.data.bigIdea.split(' ')[0]);
  });

  it('never plays a shortened question when a word recording is missing', () => {
    const p = page('<main></main>');
    const clip = 'data:audio/mpeg;base64,AAAA';
    const plays = [];
    p.w.Audio = class extends p.w.EventTarget {
      constructor(src) { super(); this.src = src; }
      play() { plays.push(this.src); return Promise.resolve(); }
      pause() {}
    };
    p.w.AlloPacketStoryTrailVoices = { words: { where: clip, does: clip, the: clip, red: clip, hen: clip } };
    mount(p, 'read-set-10');
    p.click('[data-st-packet-start]');
    p.click('[data-st-practice="hear-question"]');
    expect(plays).toEqual([]);
    expect(p.one('dialog[open] .st-question-notice').textContent).toContain('Read this part together');
    p.w.AlloPacketStoryTrailVoices.words.sit = clip;
    p.click('[data-st-practice="hear-question"]');
    expect(plays).toEqual([clip]);
  });

  it('validates every printed word before skipping the individual word loader', () => {
    const uri = 'data:audio/mpeg;base64,QUJD', key = 'read-set-42-45';
    const bank = { packetRevision: 'current', packet_shared: {}, words: {}, letters: { a: uri, i: uri } };
    for (const row of trail.readingPacketPlan(key).readings) {
      const pack = bank['packet_' + row.band] ||= {};
      const text = trail.passageSentencesOf(trail.listeningTask(row.id)).concat(trail.SIMPLE_READ_SENTENCES[row.id]).join(' ');
      for (const w of trail.packetPrintedWords(text)) {
        if (w !== 'a' && w !== 'i') pack['word:' + w] = uri;
      }
    }
    expect(trail.packetWordsReady(bank, key)).toBe(true);
    const section = bank['packet_' + trail.READ_PASSAGE_META.read42.band];
    delete section['word:1761'];
    expect(trail.packetWordsReady(bank, key)).toBe(false);
    bank.packet_shared['word:1761'] = uri;
    expect(trail.packetWordsReady(bank, key)).toBe(true);
    delete bank.packet_shared;
    expect(trail.packetWordsReady(bank, key)).toBe(false);
  });

  it('keeps a narrated packet usable after a missing speech clip and retries only the affected words', async () => {
    const p = teacher();
    const api = p.w.AlloPacketStoryTrail;
    p.click('#st-open-packet');
    p.change('#st-packet-pick', 'read5');
    p.click('#st-packet-add');
    const key = 'read-set-5';
    const need = api.lessonRecordings({ packetOnly: true, listening: key });
    const clip = 'data:audio/mpeg;base64,QUJD';
    const clips = api.passageSentencesOf(api.listeningTask('read5')).map(() => clip);
    const bank = p.w.AlloPacketStoryTrailVoices = {
      words: Object.fromEntries(need.words.map(w => [w, clip])), letters: { a: clip, i: clip },
      listeningExt: { read5: { clips } }
    };
    delete bank.words.think;
    p.w.__stShardMissedWords = { think: true, unrelated: true };
    p.click('#st-packet-offline');
    expect(p.downloads).toHaveLength(1);
    expect(p.one('#st-packet-note').textContent).toContain('retry the missing audio');
    expect(p.w.__stShardMissedWords).toEqual({ unrelated: true });
    const retried = [];
    p.w.__stLoadWordClips = words => {
      retried.push(...words);
      bank.words.think = clip;
      return Promise.resolve(true);
    };
    p.click('#st-packet-offline');
    await new Promise(resolve => setTimeout(resolve, 0));
    expect(retried).toEqual(['think']);
    expect(p.downloads).toHaveLength(2);
    expect(p.one('#st-packet-note').textContent).toMatch(/MB\).*save a reading log/);
    expect(p.one('#st-packet-note').textContent).not.toContain('missing audio');
    expect(p.one('#st-packet-note').textContent).toContain('Some prompts or definitions use separate word recordings.');
  });

  it('checks all four kinds of narration, including missing pages in a loaded pack', () => {
    const uri = 'data:audio/mpeg;base64,QUJD';
    const clips = id => trail.passageSentencesOf(trail.listeningTask(id)).map(() => uri);
    const key = 'read-set-1-7-22-45';
    const bank = { listening: { read1: uri }, listeningExt: { read7: { clips: clips('read7') } },
      bookReads: { read22: clips('read22') }, passagesExt: { read45: { clips: clips('read45') } } };
    expect(trail.packetRecordingsReady(bank, key)).toBe(true);
    expect(trail.packetRecordingsReady(bank, 'read-set-7-7')).toBe(false);
    for (const name of Object.keys(bank)) {
      expect(trail.packetRecordingsReady({ ...bank, [name]: {} }, key)).toBe(false);
    }
    delete bank.bookReads.read22[0];
    expect(trail.packetRecordingsReady(bank, key)).toBe(false);
    bank.bookReads.read22[0] = uri;
    bank.passagesExt.read45.clips.pop();
    expect(trail.packetRecordingsReady(bank, key)).toBe(false);
  });

  it('counts visible reading time, caps idle gaps and carries the total through a backup', () => {
    const p = page('<main></main>'), ctrl = mount(p, 'read-set-1');
    let now = Date.now(), visible = true;
    const clock = vi.spyOn(Date, 'now').mockImplementation(() => now);
    Object.defineProperty(p.d, 'visibilityState', { get: () => visible ? 'visible' : 'hidden' });
    try {
      p.click('[data-st-packet-start]');
      now += 5000;
      p.solve('read1', 0);
      visible = false;
      p.d.dispatchEvent(new p.w.Event('visibilitychange'));
      now += 3600000;
      visible = true;
      p.d.dispatchEvent(new p.w.Event('visibilitychange'));
      now += 10000;
      p.solve('read1', 1);
      now += 120000;
      p.solve('read1', 2);
      const state = ctrl.getCottageState();
      expect(state.activeSeconds).toBe(105);
      expect(Object.values(state.weeklyLog)).toEqual([105]);
      const saved = trail.exportCottageBackup(state);
      const restored = trail.importCottageBackup(JSON.stringify(saved)).cottage;
      expect(restored.activeSeconds).toBe(105);
      expect(restored.weeklyLog).toEqual(state.weeklyLog);
    } finally {
      clock.mockRestore();
    }
  }, 30000);

  it('puts the assigned skill first with the real number of questions in every setting', () => {
    const p = page('<main></main>');
    const initialConfig = { subject: 'math', title: 'Make 10', words: ['2+8', '4+6', '5+5'], seed: 'math-test' };
    const ctrl = trail.mountStoryTrail(p.one('main'), { initialConfig });
    controllers.push(ctrl);
    const expected = trail.createStoryRun(initialConfig);
    const total = expected.scenes.reduce((count, scene) => count + scene.trials.length, 0);
    for (const place of ['village', 'beach', 'cave']) {
      if (place !== 'village') p.click('[data-st-setting="' + place + '"]');
      const first = p.one('.st-stage').firstElementChild;
      expect(first.hasAttribute('data-st-lesson-launch')).toBe(true);
      expect(first.textContent).toContain('Make 10');
      expect(first.textContent).toContain(expected.goal);
      expect(first.textContent).toContain('3 stops · ' + total + ' questions');
      expect(first.querySelector('[data-st-action="start-trail"]')).toBeTruthy();
      expect(p.all('[data-st-action="start-trail"]')).toHaveLength(1);
    }
  }, 30000);
});
