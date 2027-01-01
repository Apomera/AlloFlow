import { Blob } from 'node:buffer';
import { execFileSync } from 'node:child_process';
import { createHash, webcrypto } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
const { JSDOM } = require('jsdom');
const publicFile = file => readFileSync(resolve('desktop/web-app/public', file));
const page = publicFile('pae-library.html').toString('utf8');
const manifest = JSON.parse(publicFile('test_prep/pack_manifest.json'));
const { bank, civics } = JSON.parse(page.match(/<script id="pae-bank" type="application\/json">(.*?)<\/script>/)[1]);
const [hiset, casas, uscis] = bank;
const entryFor = pack => manifest.entries.find(entry => entry.id === pack.id);
const hash = (bytes, encoding = 'hex') => createHash('sha256').update(bytes).digest(encoding);
const sessions = [];
let Hub;

function openFile({ scores, beforeParse, html = page, url } = {}) {
  if (scores) html = html.replace('id="pae-start" type="application/json">{}', () =>
    'id="pae-start" type="application/json">' + JSON.stringify(scores).replace(/</g, '\\u003c'));
  const { window: win } = new JSDOM(html, {
    ...(url ? { url } : {}),
    runScripts: 'dangerously',
    beforeParse(w) {
      w.scrollTo = vi.fn();
      w.print = vi.fn();
      beforeParse?.(w);
    },
  });
  sessions.push(win);
  const $ = id => win.document.getElementById(id);
  return { win, $, click: id => $(id).click() };
}

function captureStudyCopies() {
  let last;
  return {
    beforeParse(w) {
      w.Blob = Blob;
      w.URL.createObjectURL = blob => { last = blob; return 'blob:test'; };
      w.URL.revokeObjectURL = vi.fn();
      w.HTMLAnchorElement.prototype.click = vi.fn();
    },
    async save(view, action = 'save') {
      last = null;
      view.click(action);
      view.click('confirm-private-file');
      const html = await last.text();
      const seed = JSON.parse(html.match(/id="pae-start" type="application\/json">(.*?)<\/script>/)[1]);
      return { html, seed };
    },
  };
}

function itemScores(track, domain, tried, right) {
  const items = track.items.filter(q => q.domainId === domain).slice(0, tried);
  return Object.fromEntries(items.map((q, i) => [q.id, i < right]));
}

beforeAll(() => {
  const React = require(resolve('desktop/web-app/node_modules/react'));
  global.React = window.React = React;
  loadAlloModule('test_prep_hub_module.js');
  Hub = window.AlloModules.TestPrepHub;
});

afterEach(() => {
  for (const win of sessions.splice(0)) win.close();
  localStorage.clear();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('Adult education offline study file', () => {
  it('ships the same 300 questions as the three versioned Hub packs and uses no remote scripts or voice recognition', async () => {
    // The React launcher needs jsdom. Run the real, read-only builder with
    // Node's own TextEncoder and typed arrays to check every shipped byte.
    execFileSync(process.execPath, [resolve('dev-tools/build_pae_study.cjs'), '--check'], { windowsHide: true });
    expect(readFileSync('pae-library.html', 'utf8')).toBe(page);
    const hub = publicFile('test_prep_hub_module.js').toString('utf8');
    const pins = JSON.parse(hub.match(/TEST_PREP_PAE_BUNDLE\s*=\s*(\{[^\n]+?\});/)[1]);
    expect(pins.librarySha256).toBe(hash(page));
    for (const [, body] of page.matchAll(/<(?:style|script)>([\s\S]*?)<\/(?:style|script)>/g)) {
      expect(page.includes("'sha256-" + hash(body, 'base64') + "'")).toBe(true);
    }
    expect(page.includes("connect-src 'none'")).toBe(true);
    expect(/SpeechRecognition|localStorage|sessionStorage|indexedDB|<script[^>]+src=|\bfetch\(/i.test(page)).toBe(false);
    expect(new Set(civics.map(q => q.id)).size).toBe(100);
    expect(civics.some(q => 'is6520' in q)).toBe(false);
    expect(bank.map(p => p.title)).toEqual(['HiSET', 'CASAS', 'USCIS']);
    vi.stubGlobal('crypto', webcrypto);
    vi.stubGlobal('fetch', async url => new Response(publicFile(new URL(url, 'https://localhost/').pathname.slice(1))));
    for (const pack of bank) {
      const entry = entryFor(pack);
      const loaded = await Hub.loadManifestPack(entry, { register: false });
      expect(Hub.validatePack(loaded).valid).toBe(true);
      expect(entry.sha256).toBe(pack.sha256);
      expect(pack.domains).toHaveLength(5);
      expect(new Set(pack.items.map(q => q.topic)).size).toBe(20);
      expect(pack.items).toHaveLength(100);
      for (const q of pack.items) {
        const check = loaded.items.find(item => item.id === q.id);
        expect([check.domainId, check.prompt, check.choices, check.answerIndex, check.rationale])
          .toEqual([q.domainId, q.prompt, q.choices, q.answerIndex, q.rationale]);
      }
    }
  });

  it('keeps the real-world constraints that determine the keyed answers in each public pack', () => {
    const questions = new Map(bank.flatMap(pack => pack.items.map(q => [q.id, q])));
    const keyed = id => {
      const item = questions.get(id);
      return item.choices[item.answerIndex];
    };
    expect(keyed('uscis-058')).toBe('Cherokee, Navajo, and Hopi.');
    expect(keyed('uscis-083')).toBe('When is Memorial Day in the United States?');
    expect(questions.get('uscis-099').prompt).toMatch(/passes.*speaking, reading, and writing/i);
    expect(keyed('uscis-099')).toMatch(/only civics.*60 to 90 days/i);
    expect(keyed('casas-040')).toMatch(/billing-dispute address.*60 days/i);
    expect(questions.get('casas-041').prompt).toMatch(/latest bus/i);
    expect(keyed('casas-041')).toContain('7:15 a.m.');
    expect(questions.get('casas-055').prompt).toContain('any garage, even with the door open');
    expect(questions.get('casas-065').prompt).toMatch(/passed the required background check/i);
    expect(keyed('casas-075')).toMatch(/dangerous fumes/i);
    expect(questions.get('casas-075').prompt).not.toMatch(/chlorine gas/i);
    expect(questions.get('hiset-021').prompt.replace('_____', keyed('hiset-021'))).toContain('Consequently, the clinic');
    expect(questions.get('hiset-059').prompt).toMatch(/15-foot guy wire.*9 feet/i);
    expect(keyed('hiset-059')).toBe('12 feet');
    expect(questions.get('hiset-070').rationale).toMatch(/natural selection.*inherited/i);
    expect(questions.get('hiset-072').prompt).toContain('dropped from rest');
    expect(parseFloat(keyed('hiset-072'))).toBeCloseTo(2 * 9.8 * 5);
  });

  it('keeps the optional math reading and sample form instructions with their own question', () => {
    const { $, click } = openFile({
      scores: { marks: { 'hiset-047': false, 'casas-009': false }, credMarks: { 'acc-072': false } },
    });
    const support = $('prompt-support');
    click('studio-tab-career');
    $('cred-tracks').lastElementChild.click();
    click('cred-retry-btn');
    expect($('prompt').textContent).toContain('6a^2 b^5');
    expect($('hear-question').dataset.audioUrl).toBe('./pae_bridge_audio/mcq-acc-072.mp3');
    expect(support.querySelector('summary').textContent).toBe('Math in words');
    expect(support.querySelector('p').textContent).toContain('six times a squared times b to the fifth power');
    expect(support.querySelector('[data-math-voice]').hidden).toBe(true);
    support.querySelector('details').open = true;
    click('home');
    click('studio-tab-dashboard');
    $('tracks').children[0].click();
    click('retry');
    expect(support.querySelector('details').open).toBe(false);
    expect(support.textContent).toContain('quantity two x minus five');
    click('home');
    $('tracks').children[1].click();
    click('retry');
    expect(support.textContent).toContain('Monday through Friday');
    expect(support.querySelector('details')).toBeNull();
    expect($('prompt').getAttribute('aria-describedby')).toBe(support.id);
    click('home');
    click('oral10');
    expect(support.hidden).toBe(true);
    expect(support.textContent).toBe('');
    expect($('prompt').hasAttribute('aria-describedby')).toBe(false);
  });

  it('catches stale notation when a question changes', () => {
    const { questionSupport } = require('../dev-tools/pae-study/question_readings.cjs');
    expect(() => questionSupport('acc-072', 'New expression')).toThrow(/math reading for acc-072/);
    expect(questionSupport('hiset-001', 'Read the passage')).toEqual({});
  });

  it('prints all 15 skills, distinguishes low coverage and recommends a weak domain', () => {
    const marks = {
      ...itemScores(hiset, 'hiset-reading', 11, 9),
      ...itemScores(hiset, 'hiset-math', 20, 11),
      ...itemScores(casas, 'casas-basic-comm', 4, 4),
      ...itemScores(uscis, 'uscis-history', 5, 4),
    };
    const { win, $, click } = openFile({ scores: { marks } });
    const domain = id => $('domains').querySelector('[data-domain="' + id + '"]').textContent;
    expect(domain('hiset-reading')).toMatch(/82%.*9 of 11 correct.*Ready for a challenge/);
    expect(domain('hiset-math')).toMatch(/55%.*11 of 20 correct.*Needs practice/);
    expect($('next-title').textContent).toBe('Mathematics');
    expect($('coverage').textContent).toBe('31 of 100 tried');
    $('tracks').children[1].click();
    expect(domain('casas-basic-comm')).toContain('Try 1 more');
    expect($('topic-list').options[0].text).toMatch(/^EFL 1/);
    $('tracks').children[2].click();
    expect(domain('uscis-history')).toContain('Ready for a challenge');
    click('print');
    expect(win.print).toHaveBeenCalledOnce();
    expect($('printed').querySelectorAll('table')).toHaveLength(3);
    expect($('printed').querySelectorAll('tbody tr')).toHaveLength(15);
    expect($('printed').textContent).toMatch(/9 \/ 11.*82%.*11 \/ 20.*55%/);
    click('clear');
    click('keep');
    expect($('coverage').textContent).toBe('5 of 100 tried');
    click('clear');
    click('reset');
    expect($('coverage').textContent).toBe('0 of 100 tried');
    win.dispatchEvent(new win.Event('beforeprint'));
    expect($('printed').textContent).not.toContain('82%');
  });

  it('requires an answer, explains each one and counts a corrected item only once', () => {
    const { $, click } = openFile();
    const respond = correct => {
      const item = hiset.items.find(q => q.prompt === $('prompt').textContent);
      const choice = correct ? item.answerIndex : (item.answerIndex + 1) % 4;
      expect($('check').disabled).toBe(true);
      $('options').querySelector('input[value="' + choice + '"]').click();
      click('check');
      expect($('why').textContent).toBe(item.rationale);
      expect($('model').textContent).toContain(item.choices[item.answerIndex]);
      click('advance');
    };
    click('next-set');
    for (let i = 0; i < 5; i++) respond(i !== 0);
    expect($('result').textContent).toBe('4 of 5 correct');
    click('done');
    expect($('domains').textContent).toContain('80%');
    click('retry');
    expect($('position').textContent).toBe('Question 1 of 1');
    respond(true);
    click('done');
    expect($('coverage').textContent).toBe('5 of 100 tried');
    expect($('domains').textContent).toContain('100%');
    expect($('retry').hidden).toBe(true);
  });

  it('maps local recordings to both special lists and searches and prints the active edition only', () => {
    const { win, $, click } = openFile();
    click('studio-tab-uscis');
    for (const [year, references] of [
      ['2025', [2,7,12,20,30,36,38,39,44,52,61,66,74,78,86,94,113,115,121,126]],
      ['2008', [6,11,13,17,20,27,28,44,45,49,54,56,70,75,78,85,94,95,97,99]]
    ]) {
      $('uscis-version').value = year;
      $('uscis-version').dispatchEvent(new win.Event('change'));
      if (!$('uscis-6520-sync').checked) click('uscis-6520-sync');
      expect($('officer-6520-sync').checked).toBe(true);
      const rows = () => [...$('civics-deck-grid').children].map(tile => ({
        id: Number(tile.textContent.match(/#(\d+)/)[1]),
        question: tile.querySelector('h3').textContent,
        url: tile.querySelector('.actions button').dataset.audioUrl
      }));
      const cards = rows();
      $('civics-deck-nav').querySelector('[data-i18n="studioNext"]').click();
      cards.push(...rows());
      expect(cards.map(c => c.id)).toEqual(references);
      const entry = n => cards.find(c => c.id === n);
      if (year === '2025') {
        expect(entry(30).question).toContain('Speaker');
        expect(entry(30).url).toContain('civics-031.mp3');
        expect(entry(44).question).toMatch(/veto/i);
        expect(entry(44).url).toBe('./pae_bridge_audio/uscis-civics-sup-veto.mp3');
        expect(entry(61).question).toContain('Governor');
        expect(entry(126).question).toContain('three');
      } else {
        expect(entry(6).question).toContain('First Amendment');
        expect(entry(27).question).toContain('month');
        expect(entry(70).question).toContain('first person');
        expect(entry(97).question).toContain('star');
      }
      click('civics-print-page');
      expect($('printed').textContent).toContain(year + ' · 65/20');
      expect($('printed').querySelectorAll('.civics-handout strong')).toHaveLength(10);
      expect($('printed').textContent).toContain(cards[19].question);
      expect($('printed').textContent).not.toContain(cards[0].question);
      $('civics-search').value = '#' + cards[0].id;
      $('civics-search').dispatchEvent(new win.Event('input'));
      expect(rows()).toEqual([cards[0]]);
    }
  });

  it('uses one visit reference per handoff and counts a timed minute once on a loaner', () => {
    vi.useFakeTimers();
    try {
      const { win, $, click } = openFile({
        url: 'https://example.test/pae-library.html?shared=1&activity=diglit-typing&goal=school',
        beforeParse(w) { w.Date.now = () => Date.now(); }
      });
      expect(win.document.activeElement.id).toBe('diglit-typing-title');
      expect($('pae-activity-return').href).toContain('shared=1');
      expect($('pae-end-visit').hidden).toBe(false);
      click('studio-tab-hiset');
      const firstPrompt = $('hiset-prompt-question').textContent;
      $('hiset-prompt-select').selectedIndex = 2;
      $('hiset-prompt-select').dispatchEvent(new win.Event('change'));
      expect($('hiset-prompt-question').textContent).not.toBe(firstPrompt);
      $('hiset-draft').value = 'Synthetic writing';
      $('hiset-draft').dispatchEvent(new win.Event('input'));
      click('studio-tab-hours');
      $('log-track').selectedIndex = 2;
      $('log-note').value = 'Synthetic practice note';
      click('timer-toggle');
      vi.advanceTimersByTime(61000);
      click('timer-log');
      const payload = () => JSON.parse($('waitlist-slip-qr-wrap').getAttribute('data-qr-payload').slice(5));
      const first = payload();
      expect(first.m).toEqual([0,1,1,1]);
      expect($('todays-goal-pill').textContent).toContain('1/10 min');
      expect(first.r).toEqual([expect.stringMatching(/^[a-f0-9]{16}$/), 1, 15]);
      expect(JSON.stringify(first)).not.toContain('Synthetic');
      $('custom-min').value = '12';
      click('add-custom-min');
      expect(payload().r[0]).toBe(first.r[0]);
      expect(payload().m).toEqual([0,13,13,2]);
      // Keep the twelve self-reported minutes in history only.
      expect($('todays-goal-pill').textContent).toContain('1/10 min');
      click('clear-hours');
      expect($('hiset-draft').value).toBe('');
      expect($('hiset-prompt-select').selectedIndex).toBe(0);
      expect($('hiset-prompt-question').textContent).toBe(firstPrompt);
      expect($('log-track').selectedIndex).toBe(0);
      expect($('pae-activity-return')).toBeNull();
      expect(win.location.search).toBe('?shared=1');
      click('studio-tab-hours');
      $('custom-min').value = '5';
      click('add-custom-min');
      expect(payload().r[0]).not.toBe(first.r[0]);
      expect(payload().m).toEqual([0,5,5,1]);
      expect($('todays-goal-pill').textContent).toContain('0/10 min');
      $('log-note').value = 'Synthetic second visit';
      win.dispatchEvent(new win.PageTransitionEvent('pageshow', { persisted: true }));
      expect($('log-note').value).toBe('');
    } finally {
      vi.useRealTimers();
    }
  });

  it.each([10, 20])('uses %i different oral questions, local speech only and separate self-rated results', count => {
    const speak = vi.fn();
    const voices = [{ lang: 'en-US', localService: false }];
    const { $, click } = openFile({ beforeParse(w) {
      w.speechSynthesis = { getVoices: () => voices, speak, cancel: vi.fn() };
      w.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };
    } });
    click('oral' + count);
    expect(speak).not.toHaveBeenCalled();
    expect($('hear-question').hidden).toBe(true);
    expect($('record').hidden).toBe(true);
    voices.push({ lang: 'en-US', localService: true });
    const seen = new Set();
    for (let i = 0; i < count; i++) {
      seen.add($('prompt').textContent);
      expect($('feedback').hidden).toBe(true);
      click('reveal');
      expect($('model').textContent).toBe(civics.find(q => q.q === $('prompt').textContent).a);
      if (i) click('hear-answer');
      click(i < 8 ? 'got-it' : 'again');
    }
    expect(seen.size).toBe(count);
    expect(speak).toHaveBeenCalledTimes((count - 1) * 2);
    expect(speak.mock.calls.every(([utterance]) => utterance.voice === voices[1])).toBe(true);
    expect($('result').textContent).toBe('8 of ' + count + ' self-rated correct');
    expect($('review').querySelectorAll('details')).toHaveLength(count - 8);
    click('done');
    $('tracks').children[2].click();
    expect($('coverage').textContent).toBe('0 of 100 tried');
    expect($('last-oral').textContent).toContain('8 of ' + count);
  });

  it('cancels delayed microphone access on leaving, and still supports practice after denial', async () => {
    const stop = vi.fn();
    let grant;
    const getUserMedia = vi.fn().mockImplementationOnce(() => new Promise(resolve => { grant = resolve; }))
      .mockRejectedValueOnce(new Error('Denied'));
    const { win, $, click } = openFile({ beforeParse(w) {
      w.navigator.mediaDevices = { getUserMedia };
      w.MediaRecorder = vi.fn();
      w.URL.createObjectURL = vi.fn();
    } });
    click('oral10');
    expect(getUserMedia).not.toHaveBeenCalled();
    click('record');
    expect(getUserMedia).toHaveBeenCalledWith({ audio: true, video: false });
    click('home');
    grant({ getTracks: () => [{ stop }] });
    await vi.waitFor(() => expect(stop).toHaveBeenCalledOnce());
    expect(win.MediaRecorder).not.toHaveBeenCalled();
    click('oral10');
    click('record');
    await vi.waitFor(() => expect($('mic-note').textContent).toContain('No microphone access'));
    click('reveal');
    click('got-it');
    expect($('position').textContent).toBe('Question 2 of 10');
  });

  it('exports only known marks and the last completed interview into a re-openable file', async () => {
    const save = vi.fn(() => 'blob:test');
    const scores = { marks: { 'hiset-001': true, 'casas-001': false, 'unknown-001': true, 'uscis-002': 'invalid' },
      pack: casas.id, spoken: { correct: 9, total: 10, recording: 'never-include-voice' }, name: 'never-include-name' };
    const { click } = openFile({ scores, beforeParse(w) {
      w.Blob = Blob;
      w.URL.createObjectURL = save;
      w.HTMLAnchorElement.prototype.click = vi.fn();
    } });
    click('save');
    click('confirm-private-file');
    const html = await save.mock.calls[0][0].text();
    expect(html.includes('never-include')).toBe(false);
    expect(JSON.parse(html.match(/id="pae-start" type="application\/json">(.*?)<\/script>/)[1])).toEqual({
      pack: casas.id,
      marks: { 'hiset-001': true, 'casas-001': false },
      spoken: { correct: 9, total: 10 },
      spacedReview: {
        'hiset-001': { box: 3, misses: 0, highConfidenceMiss: false, lastConfidence: '', seq: 1 },
        'casas-001': { box: 1, misses: 1, highConfidenceMiss: false, lastConfidence: '', seq: 2 },
      },
    });
    const { $ } = openFile({ html });
    expect($('coverage').textContent).toBe('1 of 100 tried');
    expect($('last-oral').textContent).toContain('9 of 10');
  });

  it('remembers the day and step in each daily path without counting navigation as completed practice', async () => {
    const { beforeParse, save } = captureStudyCopies();
    const first = openFile({ beforeParse });
    const controls = view => (name, index) => view.$('pae-guided-paths-mount').querySelectorAll('.pae-gp-' + name)[index].click();
    const choose = controls(first);
    expect((await save(first)).seed.guided).toBeUndefined();
    choose('path-card', 1);
    expect((await save(first)).seed.guided.activePathId).toBe('work-portland-life');
    choose('day-btn', 5);
    choose('step-dot', 2);
    choose('path-card', 2);
    choose('step-dot', 1);
    choose('path-card', 0);
    const leaving = new first.win.MouseEvent('click', { bubbles: true, cancelable: true });
    expect(first.$('pae-return-guided').dispatchEvent(leaving)).toBe(false);
    first.click('cancel-private-file');
    const { html, seed } = await save(first);
    expect(seed.guided).toMatchObject({
      activePathId: 'newcomer-starter', activeStepIndex: 0, completedLessonIds: [],
      lessonIndexByPath: { 'work-portland-life': 5 },
      stepIndexByPath: { 'work-portland-life': 2, 'citizenship-driving': 1 }
    });
    expect(seed.today?.items || []).toEqual([]);
    const next = openFile({ html, beforeParse });
    const resume = controls(next);
    const mount = next.$('pae-guided-paths-mount');
    resume('path-card', 1);
    expect(mount.querySelector('[aria-current="step"].pae-gp-day-btn').dataset.lessonIndex).toBe('5');
    expect(mount.querySelector('.pae-gp-step-badge').dataset.gpStepNumber).toBe('3');
    resume('path-card', 2);
    expect(mount.querySelector('.pae-gp-step-badge').dataset.gpStepNumber).toBe('2');
    next.click('pae-next-student-btn');
    expect((await save(next)).seed.guided).toBeUndefined();
  });

  it('resets the actual listening language and both early reading selectors before the next shared visit', () => {
    const { $, click, win } = openFile({ url: 'https://example.test/pae-library.html?shared=1' });
    const change = (el, value) => {
      el.value = value;
      el.dispatchEvent(new win.Event('change', { bubbles: true }));
    };
    const language = () => $('pae-guided-paths-mount').querySelector('.pae-gp-select');
    const checkLanguages = lang => {
      expect(language().value).toBe(lang);
      for (const field of ['prelit-gloss-lang', 'prelit-signs-gloss-lang']) expect($(field).value).toBe(lang);
      for (const list of ['prelit-sight-grid', 'prelit-signs-grid']) {
        const voices = Array.from($(list).querySelectorAll('[data-prelit-gloss-lang]'), btn => btn.dataset.prelitGlossLang);
        expect(new Set(voices)).toEqual(new Set([lang]));
      }
    };
    click('studio-tab-esol');
    checkLanguages('pt');
    change(language(), 'ar');
    change($('prelit-signs-gloss-lang'), 'ar');
    checkLanguages('ar');
    click('pae-end-visit');
    checkLanguages('pt');
    change($('ui-lang'), 'fa');
    click('pae-end-visit');
    expect($('ui-lang').value).toBe('en');
    checkLanguages('pt');
  });

  it('keeps practice counts across private copies before the English activities load, then clears the next visit', async () => {
    const { sentenceBuilder } = require('../dev-tools/pae-study/esol_pronunciation_grammar.json');
    const { beforeParse, save } = captureStudyCopies();
    const first = openFile({ beforeParse });
    const { $, click, win } = first;
    click('studio-tab-esol');
    $('prelit-numeracy-mount').querySelector('[data-choice-idx="0"]').click();
    $('pron-lab-mount').querySelector('[data-ear-side="A"]').click();
    for (const tile of sentenceBuilder[0].tiles) {
      const choices = win.document.querySelectorAll('.pae-sent-bank button');
      Array.from(choices).find(el => !el.disabled && el.dataset.tileWord === tile).click();
    }
    win.document.querySelector('.pae-sent-check-btn').click();
    $('sent-gram-lab-mount').querySelector('[data-sg-mode="grammar"]').click();
    $('sent-gram-lab-mount').querySelector('[data-choice-idx="0"]').click();
    $('sent-gram-lab-mount').querySelector('[data-choice-idx="0"]').click();
    expect($('todays-goal-pill').textContent).toContain('4/5');
    const { html, seed } = await save(first);
    expect(seed.today.items).toHaveLength(4);
    expect(Object.keys(seed.practice).sort()).toEqual(['ears', 'grammar', 'numbers', 'sentences']);
    const second = openFile({ html, beforeParse });
    expect(second.$('pron-lab-mount').children).toHaveLength(0);
    expect((await save(second)).seed.practice).toEqual(seed.practice);
    second.click('studio-tab-hours');
    const counts = () => second.win.PaeStudyV4Addons.decodeSlipQrPayload(second.$('waitlist-slip-qr-wrap').dataset.qrPayload).esolDrills;
    const expected = { minimalPairs: 1, sentenceBuilder: 1, grammarCloze: 1, lesllaNumeracy: 1 };
    expect(counts()).toMatchObject(expected);
    second.click('studio-tab-esol');
    expect(second.$('pron-lab-mount').querySelector('[data-ear-side="A"]').getAttribute('aria-pressed')).toBe('true');
    second.click('studio-tab-hours');
    expect(counts()).toMatchObject(expected);
    second.click('pae-next-student-btn');
    second.click('studio-tab-hours');
    expect(Object.values(counts()).every(value => value === 0)).toBe(true);
    const cleared = await save(second);
    expect(cleared.seed).not.toHaveProperty('practice');
    expect(cleared.seed.today?.items || []).toEqual([]);
  });

  it('keeps cumulative activity separate from today and drops invalid choices and unknown keys', async () => {
    const { grammarCloze, minimalPairs } = require('../dev-tools/pae-study/esol_pronunciation_grammar.json');
    const ids = hiset.items.slice(0, 5).map(q => q.id);
    const old = {
      marks: Object.fromEntries(ids.map(id => [id, true])),
      today: { date: '2020-01-01', seconds: 600, items: ids },
      activeTimeByTrack: { hiset: 700 },
      practice: {
        grammar: { [grammarCloze[0].id]: 50, custom: 'private' },
        ears: { [minimalPairs[0].id]: 'yes' }, numbers: { arbitrary: 0 }
      },
      checkDrafts: { formA: Array(15).fill('private'), formB: [2], arbitrary: [1] }
    };
    const { beforeParse, save } = captureStudyCopies();
    const view = openFile({ scores: old, beforeParse });
    const { $ } = view;
    expect($('todays-goal-pill').classList.contains('is-met')).toBe(false);
    expect($('todays-goal-pill').textContent).toContain('0/5');
    expect($('diag-paused').hidden).toBe(true);
    const { seed } = await save(view);
    expect(seed).not.toHaveProperty('practice');
    expect(seed).not.toHaveProperty('checkDrafts');
    expect(seed.activeTimeByTrack.hiset).toBe(700);
    expect(seed.marks).toEqual(old.marks);
  });

  it('resumes an unscored check in a private file and protects the earlier A and B results until replacement', async () => {
    const { beforeParse, save } = captureStudyCopies();
    const first = openFile({ beforeParse, url: 'https://example.test/pae-library.html#tab=diagnostic' });
    const { $, click } = first;
    expect($('more-tools-diagnostic').open).toBe(true);
    expect(first.win.document.activeElement).toBe($('diagnostic-title'));
    expect($('diagnostic-title').textContent).toBe('15 practice questions');
    click('diag-start-a');
    $('diag-choices').querySelector('input[value="1"]').click();
    click('diag-submit');
    expect($('diag-results').hidden).toBe(true);
    expect($('diag-incomplete').textContent).toContain('14');
    expect(first.win.document.activeElement).toBe($('diag-incomplete'));
    expect($('diag-q-pos').textContent).toContain('2 of 15');
    click('diag-cancel');
    expect(first.win.document.activeElement).toBe($('diag-start-a'));
    expect($('diag-start-a').textContent).toContain('1/15');
    expect($('check-resume').hidden).toBe(false);
    const leaving = new first.win.MouseEvent('click', { bubbles: true, cancelable: true });
    expect($('pae-return-guided').dispatchEvent(leaving)).toBe(false);
    expect($('pae-private-file').hasAttribute('open')).toBe(true);
    expect($('private-leave-note').hidden).toBe(false);
    expect($('private-leave').href).toBe($('pae-return-guided').href);
    expect($('include-private-text').checked).toBe(false);
    click('cancel-private-file');
    expect($('pae-private-file').hasAttribute('open')).toBe(false);
    const { html, seed: draft } = await save(first, 'diag-save');
    expect(draft).not.toHaveProperty('diagResults');
    expect(draft.checkDrafts.formA).toEqual([1, ...Array(14).fill(null)]);
    expect(draft.today.items).toEqual(['diag-a-01']);
    const reopened = openFile({ html, beforeParse });
    const read = reopened.$, tap = reopened.click;
    expect(read('check-resume-actions').textContent).toContain('1/15');
    read('check-resume-actions').querySelector('button').click();
    expect(read('check-resume').hidden).toBe(true);
    expect(read('diag-q-pos').textContent).toContain('2 of 15');
    tap('diag-prev');
    expect(read('diag-choices').querySelector('input:checked').value).toBe('1');
    const finish = () => {
      for (let i = 0; i < 15; i++) {
        read('diag-palette').children[i].click();
        read('diag-choices').querySelector('input').click();
      }
      tap('diag-submit');
    };
    finish();
    expect(read('diag-answer-review-list').textContent).toContain('during the posted');
    expect(read('diag-paused').hidden).toBe(true);
    tap('diag-start-b');
    finish();
    expect(read('diag-gain-panel').hidden).toBe(false);
    tap('diag-start-a');
    finish();
    expect(read('diag-replace').hidden).toBe(false);
    expect(read('diag-replace-note').textContent).toContain('clears B');
    tap('diag-keep');
    expect(read('diag-gain-panel').hidden).toBe(false);
    tap('diag-submit');
    tap('diag-confirm');
    expect(read('diag-gain-panel').hidden).toBe(true);
    const { seed: replaced } = await save(reopened);
    expect(replaced.diagResults.formB).toBeNull();
    expect(replaced).not.toHaveProperty('checkDrafts');
    expect(read('diag-gain-headline').textContent).toBe('');
    expect(read('diag-skills').querySelectorAll('th[scope="row"]')).toHaveLength(5);
    expect(read('diag-next-step').querySelector('button')).not.toBeNull();
    tap('pae-next-student-btn');
    expect(read('diag-choices').children).toHaveLength(0);
    expect(read('diag-answer-review-list').children).toHaveLength(0);
    expect(read('diag-summary-kpis').textContent).toBe('');
  });

  it('follows old classroom links and jumps from the current view to the chosen station', () => {
    const { $, win } = openFile({ url: 'https://example.test/pae-library.html#tab-hours' });
    expect($('tab-hours').hidden).toBe(false);
    const go = hash => {
      win.history.replaceState(null, '', hash);
      win.dispatchEvent(new win.HashChangeEvent('hashchange'));
    };
    go('#studio-tab-esol');
    expect(win.document.activeElement).toBe($('studio-tab-esol'));
    go('#sub=essays');
    expect($('more-tools-hiset').open).toBe(true);
    expect(win.document.activeElement).toBe($('hiset-model-essays-title'));
    go('#sub=numeracy');
    expect($('prelit-panel-numeracy').hidden).toBe(false);
    expect(win.document.activeElement).toBe($('prelit-numeracy-heading'));
    go('#sub=cdl');
    expect($('v4-exam-tab-cdl').getAttribute('aria-selected')).toBe('true');
    expect(win.document.activeElement).toBe($('v4-exam-tab-cdl'));
    go('#tvm-lab');
    expect(win.document.documentElement.dataset.paeMode).toBe('coach');
    expect(win.document.activeElement).toBe($('tvm-title'));
    go('#tab=constructor');
    expect($('tab-hours').hidden).toBe(false);
  });

  it('moves only among visible study areas in either direction and returns to the chosen activity', () => {
    const { win, $, click } = openFile();
    const key = (node, key) => node.dispatchEvent(new win.KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
    const assertArea = name => {
      const button = $('studio-tab-' + name);
      expect(win.document.activeElement).toBe(button);
      expect(button.classList.contains('is-focus-hidden')).toBe(false);
      expect(button.getAttribute('aria-selected')).toBe('true');
      expect($('tab-' + name).hidden).toBe(false);
    };
    click('goal-focus-toggle');
    key($('studio-tab-dashboard'), 'ArrowRight');
    assertArea('esol');
    key(win.document.activeElement, 'ArrowRight');
    assertArea('casas');
    key(win.document.activeElement, 'End');
    assertArea('hours');
    key(win.document.activeElement, 'Home');
    assertArea('dashboard');
    $('ui-lang').value = 'ar';
    $('ui-lang').dispatchEvent(new win.Event('change', { bubbles: true }));
    key($('studio-tab-dashboard'), 'ArrowLeft');
    assertArea('esol');
    click('studio-activities');
    const math = () => $('studio-activity-list').querySelector('[data-section="prelit-tab-numeracy"]');
    math().click();
    expect($('prelit-tab-numeracy').getAttribute('aria-selected')).toBe('true');
    expect(win.document.activeElement).toBe($('prelit-numeracy-heading'));
    expect($('studio-return').nextElementSibling).toBe($('prelit-panel-numeracy'));
    click('studio-return');
    expect(win.document.activeElement).toBe(math());
    const task = () => $('studio-activity-list').querySelector('[data-section="read-along-title"]');
    task().click();
    expect(win.document.activeElement).toBe($('read-along-title'));
    expect($('studio-activity-list').hidden).toBe(true);
    click('studio-return');
    expect(win.document.activeElement).toBe(task());
    key(task(), 'Escape');
    expect($('studio-activity-list').hidden).toBe(true);
    expect(win.document.activeElement).toBe($('studio-activities'));
    key($('studio-tab-esol'), 'ArrowRight');
    assertArea('dashboard');
    expect($('studio-return')).toBeNull();
    click('studio-activities');
    $('studio-activity-list').querySelector('[data-section="diagnostic-title"]').click();
    expect($('more-tools-diagnostic').open).toBe(true);
    expect(win.document.activeElement).toBe($('diagnostic-title'));
  });

  it('opens the built-in 6-drill typing sandbox online, offline, on file: and with a saved pack', () => {
    const { win, $, click } = openFile({ url: 'https://alloflow.example/pae-library.html' });
    click('studio-tab-diglit');
    expect($('diglit-typing-sandbox')).not.toBeNull();
    expect($('diglit-typing-picker').children).toHaveLength(6);
    expect($('diglit-typing-completed').textContent).toBe('0 of 6 drills completed');
    expect($('typing-link').getAttribute('href')).toBe('#diglit-typing-input');

    const target = $('diglit-typing-target').textContent;
    expect(target).toBe('Alex Rivera - Student Intake Form');

    // Partial input with 1 typo -> live character classes & accuracy
    const input = $('diglit-typing-input');
    input.value = 'Alex X';
    input.dispatchEvent(new win.Event('input', { bubbles: true }));
    expect($('diglit-typing-target').querySelectorAll('.typing-char.ok')).toHaveLength(5);
    expect($('diglit-typing-target').querySelectorAll('.typing-char.wrong')).toHaveLength(1);
    expect($('diglit-typing-accuracy').textContent).toBe('Accuracy: 83%');
    expect($('diglit-typing-feedback').classList.contains('is-mismatch')).toBe(true);

    // Exact match -> 100% accuracy, WPM readout, and completed counter increment
    input.value = target;
    input.dispatchEvent(new win.Event('input', { bubbles: true }));
    expect($('diglit-typing-accuracy').textContent).toBe('Accuracy: 100%');
    expect($('diglit-typing-wpm').textContent).toMatch(/^WPM: \d+$/);
    expect($('diglit-typing-completed').textContent).toBe('1 of 6 drills completed');
    expect($('diglit-typing-feedback').textContent).toContain('Exact match!');

    // Clear resets input & live metrics
    click('diglit-typing-clear');
    expect(input.value).toBe('');
    expect($('diglit-typing-accuracy').textContent).toBe('Accuracy: —');
    expect($('diglit-typing-wpm').textContent).toBe('WPM: 0');

    // Next drill advances cleanly to drill 2
    click('diglit-typing-next');
    expect($('diglit-typing-drill-title').textContent).toContain('Portland Address');
    expect($('diglit-typing-target').textContent).toContain('Portland, ME 04101');

    // A site-only deployment has no separate typing HTML file.
    let preventedOnline = null;
    const stopNav = ev => {
      preventedOnline = ev.defaultPrevented;
      ev.preventDefault();
    };
    win.document.addEventListener('click', stopNav);
    $('typing-link').dispatchEvent(new win.MouseEvent('click', { bubbles: true, cancelable: true }));
    win.document.removeEventListener('click', stopNav);
    expect(preventedOnline).toBe(true);
    expect(win.document.activeElement.id).toBe('diglit-typing-input');

    // Offline (!navigator.onLine): #typing-link IS intercepted and focuses typing drill
    Object.defineProperty(win.navigator, 'onLine', { configurable: true, value: false });
    const offlineClick = new win.MouseEvent('click', { bubbles: true, cancelable: true });
    $('typing-link').dispatchEvent(offlineClick);
    expect(offlineClick.defaultPrevented).toBe(true);
    expect(win.document.activeElement).toBe($('diglit-typing-input'));
    expect($('status').textContent).toMatch(/offline typing drill/i);

    // file: protocol also intercepts #typing-link
    const fileWin = openFile({ url: 'file:///C:/pae/pae-library.html' });
    fileWin.click('studio-tab-diglit');
    const fileClick = new fileWin.win.MouseEvent('click', { bubbles: true, cancelable: true });
    fileWin.$('typing-link').dispatchEvent(fileClick);
    expect(fileClick.defaultPrevented).toBe(true);
    expect(fileWin.win.document.activeElement).toBe(fileWin.$('diglit-typing-input'));
  });

  it('boots km/rn/ps/fa natively across all 16 library languages with dir=rtl for fa/ps, hidden fallback banner, return link preservation, and pae_bridge_audio/ routing', () => {
    const kmPlayed = [];
    const km = openFile({
      url: 'https://alloflow.example/pae-library.html?lang=km',
      beforeParse(w) {
        w.Audio = class {
          constructor(src = '') { this.src = src; this.paused = true; }
          canPlayType(type) { return type === 'audio/mpeg' ? 'probably' : ''; }
          play() { this.paused = false; kmPlayed.push(this.src); return Promise.resolve(); }
          pause() { this.paused = true; }
          removeAttribute() {}
        };
      },
    });
    expect(km.win.document.documentElement.lang).toBe('km');
    expect(km.win.document.documentElement.getAttribute('dir')).toBe('ltr');
    expect(km.$('ui-lang').value).toBe('km');
    expect(km.$('pae-guided-lang-banner').hidden).toBe(true);
    expect(km.$('pae-return-guided').href).toBe('https://alloflow.example/pae-study.html?lang=km');

    // Phrasebook routes Khmer audio through pae_bridge_audio/km/ (both reused card-* and new lib-pb-* clips)
    km.click('studio-tab-esol');
    const kmPbButtons = Array.from(km.$('pb-grid').querySelectorAll('button[data-pb-listen-lang="km"]'));
    expect(kmPbButtons.length).toBeGreaterThan(0);
    kmPbButtons[0].click();
    expect(kmPlayed[0]).toMatch(/^\.\/pae_bridge_audio\/km\/(?:card-|lib-pb-)[a-z0-9_-]+\.mp3$/);

    const faPlayed = [];
    const fa = openFile({
      url: 'https://alloflow.example/pae-library.html?lang=fa&shared=1',
      beforeParse(w) {
        w.Audio = class {
          constructor(src = '') { this.src = src; this.paused = true; }
          canPlayType(type) { return type === 'audio/mpeg' ? 'probably' : ''; }
          play() { this.paused = false; faPlayed.push(this.src); return Promise.resolve(); }
          pause() { this.paused = true; }
          removeAttribute() {}
        };
      },
    });
    expect(fa.win.document.documentElement.lang).toBe('fa');
    expect(fa.win.document.documentElement.getAttribute('dir')).toBe('rtl');
    expect(fa.$('ui-lang').value).toBe('fa');
    expect(fa.$('pae-guided-lang-banner').hidden).toBe(true);
    expect(fa.$('pae-return-guided').href).toBe('https://alloflow.example/pae-study.html?lang=fa&shared=1');

    // Persian phrasebook & pre-literate sight-word gloss buttons route to pae_bridge_audio/fa/ with RTL gloss
    fa.click('studio-tab-esol');
    const faPbButtons = Array.from(fa.$('pb-grid').querySelectorAll('button[data-pb-listen-lang="fa"]'));
    expect(faPbButtons.length).toBeGreaterThan(0);
    faPbButtons[0].click();
    expect(faPlayed[0]).toMatch(/^\.\/pae_bridge_audio\/fa\/(?:card-|lib-pb-)[a-z0-9_-]+\.mp3$/);

    const faGlossBtn = fa.$('prelit-sight-grid').querySelector('button[data-prelit-gloss-lang="fa"]');
    expect(faGlossBtn).not.toBeNull();
    expect(fa.$('prelit-sight-grid').querySelector('.prelit-gloss').getAttribute('dir')).toBe('rtl');
    faGlossBtn.click();
    expect(faPlayed[1]).toMatch(/^\.\/pae_bridge_audio\/fa\/(?:card-|lib-prelit-)[a-z0-9_-]+\.mp3$/);

    // Switching UI language updates the top return link while keeping shared=1
    fa.$('ui-lang').value = 'ar';
    fa.$('ui-lang').dispatchEvent(new fa.win.Event('change', { bubbles: true }));
    expect(fa.$('pae-guided-lang-banner').hidden).toBe(true);
    expect(fa.$('pae-return-guided').href).toBe('https://alloflow.example/pae-study.html?lang=ar&shared=1');

    // Hash fallback (#lang=ps) boots RTL Pashto natively; ?lang=rn boots LTR Kirundi natively
    const ps = openFile({ url: 'https://alloflow.example/pae-library.html#lang=ps' });
    expect(ps.win.document.documentElement.lang).toBe('ps');
    expect(ps.win.document.documentElement.getAttribute('dir')).toBe('rtl');
    expect(ps.$('pae-guided-lang-banner').hidden).toBe(true);
    expect(ps.$('pae-return-guided').href).toBe('https://alloflow.example/pae-study.html?lang=ps');

    const rn = openFile({ url: 'https://alloflow.example/pae-library.html?lang=rn' });
    expect(rn.win.document.documentElement.lang).toBe('rn');
    expect(rn.win.document.documentElement.getAttribute('dir')).toBe('ltr');
    expect(rn.$('pae-guided-lang-banner').hidden).toBe(true);
    expect(rn.$('pae-return-guided').href).toBe('https://alloflow.example/pae-study.html?lang=rn');
  });

  it('shows a storage-full message on PAE_OFFLINE_ERROR { quota: true }, calls navigator.storage.persist() strictly opt-in on PAE_OFFLINE_READY, and supports #pae-offline-verify-btn SHA-256 checks', async () => {
    const swListeners = [];
    const postedToWorker = [];
    const persist = vi.fn(async () => true);
    const estimate = vi.fn(async () => ({ usage: 12000000, quota: 250000000 }));
    const activeWorker = {
      scriptURL: 'https://alloflow.example/pae-offline-sw.js',
      postMessage: vi.fn(msg => postedToWorker.push(msg)),
    };
    const reg = { scope: 'https://alloflow.example/pae-', active: activeWorker };
    const { win, $ } = openFile({
      url: 'https://alloflow.example/pae-library.html',
      beforeParse(w) {
        Object.defineProperty(w.navigator, 'serviceWorker', {
          configurable: true,
          value: {
            getRegistration: vi.fn(async () => reg),
            addEventListener(type, fn) {
              if (type === 'message') swListeners.push(fn);
            },
          },
        });
        Object.defineProperty(w.navigator, 'storage', {
          configurable: true,
          value: { persist, estimate },
        });
      },
    });

    // Never calls storage.persist() on page load or passive status checks
    expect(persist).not.toHaveBeenCalled();
    expect($('pae-offline-verify-btn').hidden).toBe(true);
    for (const fn of swListeners) {
      fn({ origin: 'https://alloflow.example', data: { type: 'PAE_OFFLINE_STATUS', ready: true, cached: 239, total: 239 } });
    }
    expect(persist).not.toHaveBeenCalled();
    expect($('pae-offline-verify-btn').hidden).toBe(false);

    // Clicking Verify saved files sends CHECK_PAE_OFFLINE with verify: true, tracks progress, and finishes cleanly
    $('pae-offline-verify-btn').click();
    await vi.waitFor(() => expect(postedToWorker.some(m => m.type === 'CHECK_PAE_OFFLINE' && m.verify === true)).toBe(true));
    expect(postedToWorker.find(m => m.verify === true)).toEqual({
      type: 'CHECK_PAE_OFFLINE',
      mode: 'library',
      homeLang: 'en',
      verify: true,
    });
    expect($('pae-offline-verify-btn').disabled).toBe(true);
    for (const fn of swListeners) {
      fn({ origin: 'https://alloflow.example', data: { type: 'PAE_OFFLINE_PROGRESS', verify: true, cached: 120, total: 239, lang: 'en' } });
    }
    expect($('pae-offline-status').textContent).toContain('Verifying saved offline files');
    expect($('pae-offline-status').textContent).toContain('120 / 239');
    for (const fn of swListeners) {
      fn({ origin: 'https://alloflow.example', data: { type: 'PAE_OFFLINE_STATUS', verify: true, ready: true, cached: 239, total: 239, lang: 'en' } });
    }
    expect($('pae-offline-verify-btn').disabled).toBe(false);
    expect($('pae-offline-status').classList.contains('is-ready')).toBe(true);
    expect($('pae-offline-status').textContent).toContain('Verified saved offline files');

    // Missing/damaged files during verification report an error and re-enable buttons for repair
    $('pae-offline-verify-btn').click();
    await vi.waitFor(() => expect($('pae-offline-verify-btn').disabled).toBe(true));
    for (const fn of swListeners) {
      fn({ origin: 'https://alloflow.example', data: { type: 'PAE_OFFLINE_STATUS', verify: true, ready: false, present: true, cached: 237, total: 239, lang: 'en' } });
    }
    expect($('pae-offline-verify-btn').disabled).toBe(false);
    expect($('pae-offline-status').classList.contains('is-error')).toBe(true);
    expect($('pae-offline-status').textContent).toContain('237 / 239');

    // Restore ready state so #typing-link intercepts to offline typing drill
    for (const fn of swListeners) {
      fn({ origin: 'https://alloflow.example', data: { type: 'PAE_OFFLINE_STATUS', ready: true, cached: 239, total: 239 } });
    }
    const swClick = new win.MouseEvent('click', { bubbles: true, cancelable: true });
    $('typing-link').dispatchEvent(swClick);
    expect(swClick.defaultPrevented).toBe(true);

    // Quota error shows dedicated low-storage guidance instead of generic connection error
    for (const fn of swListeners) {
      fn({ origin: 'https://alloflow.example', data: { type: 'PAE_OFFLINE_ERROR', quota: true, lang: 'en', library: true } });
    }
    expect($('pae-offline-status').classList.contains('is-error')).toBe(true);
    expect($('pae-offline-status').textContent).toBe(
      'Browser storage is full. Free space on this device or download the smaller Guided pack instead.'
    );
    expect($('status').textContent).toContain('Browser storage is full');

    // Opt-in PAE_OFFLINE_READY calls navigator.storage.persist() once, renders per-language chips + storage estimate
    for (const fn of swListeners) {
      fn({
        origin: 'https://alloflow.example',
        data: {
          type: 'PAE_OFFLINE_READY',
          cached: 239,
          total: 239,
          lang: 'en',
          savedLangs: ['en', 'so', 'fa'],
          available: ['en', 'so', 'fa'],
          cachedFiles: 239,
          cachedBytes: 5570500,
          langBytes: { en: 0, so: 2150400, fa: 3420100 },
        },
      });
    }
    expect(persist).toHaveBeenCalledOnce();
    expect($('pae-offline-status').classList.contains('is-ready')).toBe(true);
    expect($('pae-offline-saved-langs').hidden).toBe(false);
    expect($('pae-offline-lang-chips').querySelectorAll('.pae-offline-lang-chip')).toHaveLength(3);
    // Core English chip is protected (zero remove button)
    const enChip = $('pae-offline-lang-chips').querySelector('[data-saved-lang="en"]');
    expect(enChip.classList.contains('is-core')).toBe(true);
    expect(enChip.querySelector('button[data-remove-lang]')).toBeNull();
    // Storage estimate readout rendered asynchronously via navigator.storage.estimate()
    await vi.waitFor(() => expect($('pae-offline-storage-estimate').hidden).toBe(false));
    expect($('pae-offline-storage-estimate').textContent).toContain('~12 MB / 250 MB');

    // Removing Somali sends REMOVE_PAE_LANG { homeLang: 'so', mode: 'library' } and updates chips even when uiLang === 'en'
    const soRemoveBtn = $('pae-offline-lang-chips').querySelector('button[data-remove-lang="so"]');
    expect(soRemoveBtn).not.toBeNull();
    win.confirm = vi.fn().mockReturnValueOnce(false).mockReturnValueOnce(true);
    soRemoveBtn.click();
    expect(win.confirm.mock.calls[0][0]).toContain('Soomaali');
    expect(postedToWorker.some(m => m.type === 'REMOVE_PAE_LANG')).toBe(false);
    soRemoveBtn.click();
    await vi.waitFor(() => expect(postedToWorker.some(m => m.type === 'REMOVE_PAE_LANG' && m.homeLang === 'so' && m.mode === 'library')).toBe(true));
    expect(soRemoveBtn.disabled).toBe(true);
    for (const fn of swListeners) {
      fn({
        origin: 'https://alloflow.example',
        data: {
          type: 'PAE_OFFLINE_STATUS',
          lang: 'so',
          library: true,
          ready: true,
          present: true,
          removed: true,
          removedLang: 'so',
          removedFiles: 45,
          removedBytes: 2150400,
          savedLangs: ['en', 'fa'],
          available: ['en', 'fa'],
          cachedFiles: 194,
          cachedBytes: 3420100,
          langBytes: { en: 0, fa: 3420100 },
        },
      });
    }
    expect($('pae-offline-lang-chips').querySelectorAll('.pae-offline-lang-chip')).toHaveLength(2);
    expect($('pae-offline-lang-chips').querySelector('[data-saved-lang="so"]')).toBeNull();
    expect($('pae-offline-lang-chips').querySelector('[data-saved-lang="en"]')).not.toBeNull();
    expect($('pae-offline-lang-chips').querySelector('[data-saved-lang="fa"]')).not.toBeNull();
    expect($('pae-offline-status').textContent).toContain('Language pack removed');

    // Switching UI language to Persian localizes offline chips & storage label cleanly in RTL
    $('ui-lang').value = 'fa';
    $('ui-lang').dispatchEvent(new win.Event('change', { bubbles: true }));
    expect(win.document.documentElement.getAttribute('dir')).toBe('rtl');
    expect($('pae-offline-storage-estimate').textContent).toContain('حافظه مرورگر مصرف‌شده');
    expect($('pae-offline-lang-chips').querySelector('[data-saved-lang="en"] .pae-offline-core-tag').textContent).toContain('اصلی');
  });

  it('decodes cached MP3 blobs via Web Audio when HTMLAudioElement rejects with NotSupportedError and releases AudioContext on stopPlayback()', async () => {
    const file = 'pae_audio/prelit-alpha-a.mp3';
    const bytes = readFileSync(resolve(file));
    const catalog = { version: 'b'.repeat(20), files: { [file]: hash(bytes, 'base64') } };
    const nodes = [];
    const closeSpy = vi.fn(async () => {});
    const controller = { scriptURL: 'https://alloflow.example/pae-offline-sw.js' };

    const { $, click } = openFile({
      url: 'https://alloflow.example/pae-library.html',
      beforeParse(w) {
        Object.defineProperty(w, 'crypto', { configurable: true, value: webcrypto });
        Object.defineProperty(w.navigator, 'serviceWorker', {
          configurable: true,
          value: { controller, getRegistration: async () => null, addEventListener: vi.fn() },
        });
        w.caches = {
          match: async (_, opts) => opts.cacheName.endsWith('catalog')
            ? { json: async () => catalog }
            : new Response(bytes),
        };
        w.Blob = Blob;
        w.URL.createObjectURL = () => 'blob:cached-mp3';
        w.URL.revokeObjectURL = vi.fn();
        w.Audio = class {
          canPlayType(type) { return type === 'audio/mpeg' ? 'probably' : ''; }
          play() { return Promise.reject(new w.DOMException('MP3 blob unsupported', 'NotSupportedError')); }
          pause() {}
          removeAttribute() {}
        };
        w.AudioContext = class {
          state = 'running';
          async decodeAudioData(data) {
            if (hash(Buffer.from(data)) !== hash(bytes)) throw Error('unexpected bytes');
            return { duration: 1.5 };
          }
          close = closeSpy;
          createBufferSource() {
            const node = { start: vi.fn(), stop: vi.fn(), disconnect: vi.fn(), connect: vi.fn(), playbackRate: { value: 1 } };
            nodes.push(node);
            return node;
          }
        };
      },
    });

    click('studio-tab-esol');
    const alphaBtn = $('prelit-alpha-grid').querySelector('button');
    alphaBtn.click();
    await vi.waitFor(() => expect(nodes).toHaveLength(1));
    expect(nodes[0].start).toHaveBeenCalledOnce();
    expect(nodes[0].playbackRate.value).toBe(1);
    expect($('prelit-audio-stop').hidden).toBe(false);

    // Stopping playback tears down BufferSource and closes AudioContext cleanly
    click('prelit-audio-stop');
    expect(nodes[0].stop).toHaveBeenCalledOnce();
    expect(nodes[0].disconnect).toHaveBeenCalledOnce();
    expect(nodes[0].onended).toBeNull();
    expect(closeSpy).toHaveBeenCalledTimes(1);
    expect($('prelit-audio-stop').hidden).toBe(true);

    // Natural end also closes AudioContext and hides stop control
    alphaBtn.click();
    await vi.waitFor(() => expect(nodes).toHaveLength(2));
    nodes[1].onended();
    expect(closeSpy).toHaveBeenCalledTimes(2);
    expect($('prelit-audio-stop').hidden).toBe(true);
  });

  it('plays studio MP3s for USCIS Civics Q&A (1.0x/0.75x), N-400 + Voice Simulator, Maine BMV Road Signs, and CASAS Practice from pae_bridge_audio/', async () => {
    const played = [];
    const { $, click } = openFile({
      url: 'https://alloflow.example/pae-library.html',
      beforeParse(w) {
        w.Audio = class {
          constructor(src = '') {
            this.src = src;
            this.playbackRate = 1;
            this.defaultPlaybackRate = 1;
            this.paused = true;
          }
          canPlayType(type) { return type === 'audio/mpeg' ? 'probably' : ''; }
          play() {
            this.paused = false;
            played.push({ src: this.src, rate: this.playbackRate });
            return Promise.resolve();
          }
          pause() { this.paused = true; }
          removeAttribute() {}
        };
      },
    });

    click('studio-tab-uscis');
    const firstTile = $('civics-deck-grid').querySelector('.mod-tile');
    const firstCivicsButtons = firstTile.querySelector('.actions').querySelectorAll('button');
    firstCivicsButtons[0].click();
    firstCivicsButtons[1].click();
    const pad3 = String(civics[0].id).padStart(3, '0');
    const expectedCivicsUrl = './pae_bridge_audio/uscis-civics-' + pad3 + '.mp3';
    expect(played.slice(0, 2)).toEqual([
      { src: expectedCivicsUrl, rate: 1 },
      { src: expectedCivicsUrl, rate: 0.75 },
    ]);

    // USCIS Civics example answer audio (1.0x / 0.75x)
    const firstCivicsAnsButtons = firstTile.querySelector('details .civics-ans-actions').querySelectorAll('button');
    firstCivicsAnsButtons[0].click();
    firstCivicsAnsButtons[1].click();
    const expectedAnsUrl = './pae_bridge_audio/uscis-civics-ans-' + pad3 + '.mp3';
    expect(played.slice(2, 4)).toEqual([
      { src: expectedAnsUrl, rate: 1 },
      { src: expectedAnsUrl, rate: 0.75 },
    ]);
    expect($('uscis-audio-stop').hidden).toBe(false);
    click('uscis-audio-stop');
    expect($('uscis-audio-stop').hidden).toBe(true);

    // N-400 Officer practice cards (1.0x / 0.75x + sample reply) + Turn-by-Turn N-400 Voice Simulator (partner + model reply)
    click('uscis-tab-n400');
    const firstN400Tile = $('n400-list').querySelector('.mod-tile');
    const firstN400Buttons = firstN400Tile.querySelector('.actions').querySelectorAll('button');
    firstN400Buttons[0].click();
    firstN400Buttons[1].click();
    firstN400Buttons[2].click();
    const firstN400DetReplyBtn = firstN400Tile.querySelector('details .n400-ans-actions button');
    expect(firstN400DetReplyBtn).not.toBeNull();
    firstN400DetReplyBtn.click();
    expect(played.slice(4, 8)).toEqual([
      { src: './pae_bridge_audio/uscis-n400-01.mp3', rate: 1 },
      { src: './pae_bridge_audio/uscis-n400-01.mp3', rate: 0.75 },
      { src: './pae_bridge_audio/uscis-ans-n400-01.mp3', rate: 1 },
      { src: './pae_bridge_audio/uscis-ans-n400-01.mp3', rate: 1 },
    ]);

    const simPlayBtn = $('n400-voice-sim-mount').querySelector('.pae-vs-play-btn')
      || Array.from($('n400-voice-sim-mount').querySelectorAll('button')).find(b => /play partner/i.test(b.textContent));
    expect(simPlayBtn).not.toBeNull();
    simPlayBtn.click();
    await vi.waitFor(() => expect(played.length).toBeGreaterThanOrEqual(9));
    expect(played[8].src).toBe('./pae_bridge_audio/uscis-n400-01.mp3');

    const simModelBtn = $('n400-voice-sim-mount').querySelector('.pae-vs-play-model-btn');
    expect(simModelBtn).not.toBeNull();
    expect(simModelBtn.dataset.audioUrl).toBe('./pae_bridge_audio/uscis-ans-n400-01.mp3');
    simModelBtn.click();
    await vi.waitFor(() => expect(played.length).toBeGreaterThanOrEqual(10));
    expect(played[9].src).toBe('./pae_bridge_audio/uscis-ans-n400-01.mp3');

    // ESOL Roleplays spoken model reply (1.0x / 0.75x) + Voice Simulator model reply
    click('studio-tab-esol');
    const firstRpChoice = $('rp-choices').querySelector('button');
    expect(firstRpChoice).not.toBeNull();
    firstRpChoice.click();
    expect($('rp-feedback').hidden).toBe(false);
    expect($('rp-hear-ideal').dataset.audioUrl).toBe('./pae_bridge_audio/rp-model-rp-clinic-t1.mp3');
    click('rp-hear-ideal');
    click('rp-hear-ideal-slow');
    expect(played.slice(-2)).toEqual([
      { src: './pae_bridge_audio/rp-model-rp-clinic-t1.mp3', rate: 1 },
      { src: './pae_bridge_audio/rp-model-rp-clinic-t1.mp3', rate: 0.75 },
    ]);
    expect($('rp-audio-stop').hidden).toBe(false);
    click('rp-audio-stop');
    expect($('rp-audio-stop').hidden).toBe(true);

    const rpSimModelBtn = $('rp-voice-sim-mount').querySelector('.pae-vs-play-model-btn');
    expect(rpSimModelBtn).not.toBeNull();
    expect(rpSimModelBtn.dataset.audioUrl).toBe('./pae_bridge_audio/rp-model-rp-clinic-t1.mp3');
    const beforeRpSim = played.length;
    rpSimModelBtn.click();
    await vi.waitFor(() => expect(played.length).toBeGreaterThan(beforeRpSim));
    expect(played[played.length - 1].src).toBe('./pae_bridge_audio/rp-model-rp-clinic-t1.mp3');

    // Maine BMV Road Signs study card + Quiz Mode audio + Maine CNA Clinical Math studio audio
    click('studio-tab-career');
    const firstSignCard = $('signs-study-grid').querySelector('.sign-card');
    const firstSignBtns = firstSignCard.querySelectorAll('.actions button');
    expect(firstSignBtns[0].textContent).toMatch(/Flip for Maine Rule/i);
    expect(firstSignBtns[1].dataset.audioUrl).toBe('./pae_bridge_audio/bmv-sign-stop.mp3');
    firstSignBtns[1].click();
    expect(played[played.length - 1]).toEqual({ src: './pae_bridge_audio/bmv-sign-stop.mp3', rate: 1 });
    expect($('signs-audio-stop').hidden).toBe(false);
    click('signs-audio-stop');
    expect($('signs-audio-stop').hidden).toBe(true);

    click('signs-mode-quiz');
    expect($('signs-q-listen').dataset.audioUrl).toBe('./pae_bridge_audio/bmv-sign-stop.mp3');
    click('signs-q-listen');
    expect(played[played.length - 1]).toEqual({ src: './pae_bridge_audio/bmv-sign-stop.mp3', rate: 1 });
    click('signs-audio-stop');

    const firstCmBtn = $('cm-list').querySelector('.cm-listen-btn');
    expect(firstCmBtn).not.toBeNull();
    expect(firstCmBtn.dataset.audioUrl).toBe('./pae_bridge_audio/cna-math-cm-time-1.mp3');
    firstCmBtn.click();
    expect(played[played.length - 1]).toEqual({ src: './pae_bridge_audio/cna-math-cm-time-1.mp3', rate: 1 });
    expect($('cm-audio-stop').hidden).toBe(false);
    click('cm-audio-stop');
    expect($('cm-audio-stop').hidden).toBe(true);

    // CASAS STEPS & GOALS Practice Simulator studio audio (1.0x / 0.75x)
    click('studio-tab-casas');
    const casasListen = $('casas-v4-sim-mount').querySelector('.pae-casas-listen-btn');
    const casasSlow = $('casas-v4-sim-mount').querySelector('.pae-casas-listen-slow-btn');
    expect(casasListen.dataset.audioUrl).toBe('./pae_bridge_audio/casas-prac-casas-a-01.mp3');
    casasListen.click();
    casasSlow.click();
    expect(played.slice(-2)).toEqual([
      { src: './pae_bridge_audio/casas-prac-casas-a-01.mp3', rate: 1 },
      { src: './pae_bridge_audio/casas-prac-casas-a-01.mp3', rate: 0.75 },
    ]);
    expect($('casas-audio-stop').hidden).toBe(false);
    click('casas-audio-stop');
    expect($('casas-audio-stop').hidden).toBe(true);

    // Diagnostic Pre/Post studio audio (Form A item 1)
    click('studio-tab-dashboard');
    click('diag-start-a');
    expect($('diag-listen').dataset.audioUrl).toBe('./pae_bridge_audio/diag-diag-a-01.mp3');
    click('diag-listen');
    expect(played[played.length - 1]).toEqual({ src: './pae_bridge_audio/diag-diag-a-01.mp3', rate: 1 });
    expect($('diag-audio-stop').hidden).toBe(false);
    click('diag-audio-stop');
    expect($('diag-audio-stop').hidden).toBe(true);

    // HiSET Writing Workshop prompt + Passage A & Passage B studio audio
    click('studio-tab-hiset');
    expect($('hiset-write-listen').dataset.audioUrl).toBe('./pae_bridge_audio/hiset-write-hiset-transit.mp3');
    click('hiset-write-listen');
    expect(played[played.length - 1]).toEqual({ src: './pae_bridge_audio/hiset-write-hiset-transit.mp3', rate: 1 });
    expect($('hiset-write-audio-stop').hidden).toBe(false);
    click('hiset-write-audio-stop');
    expect($('hiset-write-audio-stop').hidden).toBe(true);

    expect($('hiset-passage-a-listen').dataset.audioUrl).toBe('./pae_bridge_audio/hiset-passage-hiset-transit-a.mp3');
    expect($('hiset-passage-b-listen').dataset.audioUrl).toBe('./pae_bridge_audio/hiset-passage-hiset-transit-b.mp3');
    click('hiset-passage-a-listen');
    click('hiset-passage-b-listen');
    expect(played.slice(-2)).toEqual([
      { src: './pae_bridge_audio/hiset-passage-hiset-transit-a.mp3', rate: 1 },
      { src: './pae_bridge_audio/hiset-passage-hiset-transit-b.mp3', rate: 1 },
    ]);
    click('hiset-write-audio-stop');

    // HiSET Simulated Exam question studio audio (same 100 HiSET MCQ clips)
    click('hiset-exam-start');
    expect($('hiset-exam-listen').dataset.audioUrl).toMatch(/^\.\/pae_bridge_audio\/mcq-hiset-\d+\.mp3$/);
    click('hiset-exam-listen');
    expect(played[played.length - 1].src).toBe($('hiset-exam-listen').dataset.audioUrl);
    expect($('hiset-exam-audio-stop').hidden).toBe(false);
    click('hiset-exam-next');
    expect($('hiset-exam-audio-stop').hidden).toBe(true);

    // NMRC Job Interview sample answer (1.0x / 0.75x) + Voice Simulator modelAudioUrl + Timed CNA/CDL Exams
    click('studio-tab-career');
    expect($('nmrc-hear-ans').dataset.audioUrl).toBe('./pae_bridge_audio/nmrc-ans-nmrc-hc-01.mp3');
    click('nmrc-hear-ans');
    click('nmrc-hear-ans-slow');
    expect(played.slice(-2)).toEqual([
      { src: './pae_bridge_audio/nmrc-ans-nmrc-hc-01.mp3', rate: 1 },
      { src: './pae_bridge_audio/nmrc-ans-nmrc-hc-01.mp3', rate: 0.75 },
    ]);
    expect($('nmrc-audio-stop').hidden).toBe(false);
    click('nmrc-audio-stop');
    expect($('nmrc-audio-stop').hidden).toBe(true);

    const nmrcSimModelBtn = $('nmrc-voice-sim-mount').querySelector('.pae-vs-play-model-btn');
    expect(nmrcSimModelBtn).not.toBeNull();
    expect(nmrcSimModelBtn.dataset.audioUrl).toBe('./pae_bridge_audio/nmrc-ans-nmrc-hc-01.mp3');
    const beforeNmrcSim = played.length;
    nmrcSimModelBtn.click();
    await vi.waitFor(() => expect(played.length).toBeGreaterThan(beforeNmrcSim));
    expect(played[played.length - 1].src).toBe('./pae_bridge_audio/nmrc-ans-nmrc-hc-01.mp3');

    const cnaListenBtn = $('cna-timed-exam-mount').querySelector('.pae-exam-listen-btn');
    expect(cnaListenBtn).not.toBeNull();
    expect(cnaListenBtn.dataset.audioUrl).toBe('./pae_bridge_audio/cna-exam-cna-timed-01.mp3');
    cnaListenBtn.click();
    expect(played[played.length - 1]).toEqual({ src: './pae_bridge_audio/cna-exam-cna-timed-01.mp3', rate: 1 });
    expect($('cred-exam-audio-stop').hidden).toBe(false);
    click('v4-exam-tab-cdl');
    expect($('cred-exam-audio-stop').hidden).toBe(true);
    const cdlListenBtn = $('cdl-timed-exam-mount').querySelector('.pae-exam-listen-btn');
    expect(cdlListenBtn.dataset.audioUrl).toBe('./pae_bridge_audio/cdl-exam-cdl-timed-01.mp3');
    cdlListenBtn.click();
    expect(played[played.length - 1]).toEqual({ src: './pae_bridge_audio/cdl-exam-cdl-timed-01.mp3', rate: 1 });
    click('cred-exam-audio-stop');

    // Northstar Digital Literacy module + 5 task prompt studio audio (14 modules + 70 tasks)
    click('studio-tab-diglit');
    const firstModBtn = $('diglit-grid').querySelector('button');
    expect(firstModBtn).not.toBeNull();
    firstModBtn.click();
    expect($('diglit-listen').dataset.audioUrl).toBe('./pae_bridge_audio/diglit-mod-dl-chromebook.mp3');
    click('diglit-listen');
    expect(played[played.length - 1]).toEqual({ src: './pae_bridge_audio/diglit-mod-dl-chromebook.mp3', rate: 1 });
    expect($('diglit-audio-stop').hidden).toBe(false);
    const firstTaskListen = $('diglit-tasks').querySelector('.diglit-task-listen');
    expect(firstTaskListen).not.toBeNull();
    expect(firstTaskListen.dataset.audioUrl).toBe('./pae_bridge_audio/diglit-task-dl-chromebook-1.mp3');
    firstTaskListen.click();
    expect(played[played.length - 1]).toEqual({ src: './pae_bridge_audio/diglit-task-dl-chromebook-1.mp3', rate: 1 });
    click('diglit-back');
    expect($('diglit-audio-stop').hidden).toBe(true);

    // Core & Credential MCQ Practice Runner studio audio (600 MCQ clips — even without local Web Speech voices)
    click('studio-tab-dashboard');
    click('next-set');
    expect($('hear-question').hidden).toBe(false);
    expect($('hear-question').dataset.audioUrl).toMatch(/^\.\/pae_bridge_audio\/mcq-hiset-\d+\.mp3$/);
    click('hear-question');
    expect(played[played.length - 1].src).toBe($('hear-question').dataset.audioUrl);
    expect($('stop-speech').hidden).toBe(false);
    click('stop-speech');
    expect($('stop-speech').hidden).toBe(true);
    click('home');

    // Career Credential MCQ Practice Runner (Maine CNA / CDL-B / ACCUPLACER)
    click('studio-tab-career');
    click('cred-practice-btn');
    expect($('hear-question').hidden).toBe(false);
    expect($('hear-question').dataset.audioUrl).toMatch(/^\.\/pae_bridge_audio\/mcq-(?:cna|cdl|acc)-\d+\.mp3$/);
    click('hear-question');
    expect(played[played.length - 1].src).toBe($('hear-question').dataset.audioUrl);
    click('home');

    // CASAS Authentic Document question studio audio (36 clips)
    click('studio-tab-casas');
    const firstCasasQBtn = $('casas-doc-questions').querySelector('.casas-q-listen');
    expect(firstCasasQBtn).not.toBeNull();
    expect(firstCasasQBtn.dataset.audioUrl).toBe('./pae_bridge_audio/casas-doc-q-casas-doc-01-q1.mp3');
    firstCasasQBtn.click();
    expect(played[played.length - 1]).toEqual({ src: './pae_bridge_audio/casas-doc-q-casas-doc-01-q1.mp3', rate: 1 });
    expect($('casas-audio-stop').hidden).toBe(false);
    click('casas-audio-stop');
    expect($('casas-audio-stop').hidden).toBe(true);

    // ESOL/Workforce module question studio audio (50 clips) + global Escape stop-audio shortcut
    click('studio-tab-esol');
    const firstEsolBtn = $('esol-grid').querySelector('button');
    expect(firstEsolBtn).not.toBeNull();
    firstEsolBtn.click();
    const firstEsolQBtn = $('esol-questions').querySelector('.esol-q-listen');
    expect(firstEsolQBtn).not.toBeNull();
    expect(firstEsolQBtn.dataset.audioUrl).toBe('./pae_bridge_audio/esol-q-esol-l1-01-1.mp3');
    firstEsolQBtn.click();
    expect(played[played.length - 1]).toEqual({ src: './pae_bridge_audio/esol-q-esol-l1-01-1.mp3', rate: 1 });
    expect($('esol-stop').hidden).toBe(false);

    // Escape on a <select> does not interfere; Escape elsewhere stops active playback cleanly
    const KbdEvent = $('esol-pace').ownerDocument.defaultView.KeyboardEvent;
    const escOnSelect = new KbdEvent('keydown', { key: 'Escape', bubbles: true });
    $('esol-pace').dispatchEvent(escOnSelect);
    expect($('esol-stop').hidden).toBe(false);
    const escGlobal = new KbdEvent('keydown', { key: 'Escape', bubbles: true });
    $('esol-stop').ownerDocument.dispatchEvent(escGlobal);
    expect($('esol-stop').hidden).toBe(true);
    click('esol-back');
  });

  it('filters Phrasebook (English + home language) and USCIS Civics 100 (#number + keyword) live and resets cleanly on clearAllSession()', () => {
    const { win, $, click } = openFile({ url: 'https://alloflow.example/pae-library.html?lang=fa' });

    // 1. Phrasebook live search in English and Persian + Clear button
    click('studio-tab-esol');
    expect($('pb-grid').querySelectorAll('.mod-tile')).toHaveLength(60);
    expect($('pb-search-clear').hidden).toBe(true);

    $('pb-search').value = 'pharmacy';
    $('pb-search').dispatchEvent(new win.Event('input', { bubbles: true }));
    const enMatches = $('pb-grid').querySelectorAll('.mod-tile');
    expect(enMatches.length).toBeGreaterThan(0);
    expect(enMatches.length).toBeLessThan(60);
    expect($('pb-search-clear').hidden).toBe(false);
    expect($('pb-search-status').textContent).toContain('of 60 phrases match');

    // Clear button restores all 60 phrases
    click('pb-search-clear');
    expect($('pb-search').value).toBe('');
    expect($('pb-search-clear').hidden).toBe(true);
    expect($('pb-grid').querySelectorAll('.mod-tile')).toHaveLength(60);

    // Persian (fa) home-language search matches RTL phrasebook text
    const firstFaText = $('pb-grid').querySelector('.pb-home').textContent.trim();
    const faSnippet = firstFaText.slice(0, 6);
    $('pb-search').value = faSnippet;
    $('pb-search').dispatchEvent(new win.Event('input', { bubbles: true }));
    const faMatches = $('pb-grid').querySelectorAll('.mod-tile');
    expect(faMatches.length).toBeGreaterThan(0);
    expect(faMatches.length).toBeLessThan(60);

    // 2. USCIS Civics 100 live search by #number and keyword
    click('studio-tab-uscis');
    expect($('civics-deck-grid').querySelectorAll('.mod-tile')).toHaveLength(10);
    expect($('civics-deck-nav').textContent).toContain('1–10 / 100');
    $('civics-deck-more').querySelector('[data-i18n="studioNext"]').click();
    expect($('civics-deck-nav').textContent).toContain('11–20 / 100');
    expect($('civics-deck-grid').textContent).toContain(civics[10].q);
    $('civics-search').value = '#23';
    $('civics-search').dispatchEvent(new win.Event('input', { bubbles: true }));
    const numMatches = $('civics-deck-grid').querySelectorAll('.mod-tile');
    expect(numMatches).toHaveLength(1);
    expect(numMatches[0].textContent).toContain('#23');
    expect($('civics-search-clear').hidden).toBe(false);

    $('civics-search').value = 'Constitution';
    $('civics-search').dispatchEvent(new win.Event('input', { bubbles: true }));
    const kwMatches = $('civics-deck-grid').querySelectorAll('.mod-tile');
    expect(kwMatches.length).toBeGreaterThan(0);
    expect(kwMatches.length).toBeLessThan(100);
    expect($('civics-search-status').textContent).toContain('of 100 civics questions match');

    // Empty-state message for non-matching query
    $('civics-search').value = 'zzzz-no-match-999';
    $('civics-search').dispatchEvent(new win.Event('input', { bubbles: true }));
    expect($('civics-deck-grid').querySelectorAll('.mod-tile')).toHaveLength(0);
    expect($('civics-deck-grid').textContent).toMatch(/No civics questions match/i);

    // Next Student / clearAllSession resets both search filters cleanly
    click('pae-next-student-btn');
    expect($('pb-search').value).toBe('');
    expect($('pb-grid').querySelectorAll('.mod-tile')).toHaveLength(60);
    expect($('civics-search').value).toBe('');
    expect($('civics-deck-grid').querySelectorAll('.mod-tile')).toHaveLength(10);
    expect($('civics-deck-nav').textContent).toContain('1–10 / 100');
  });

  it('supports Phase 9 per-choice rationales, Leitner Boxes 1-3 spaced review (prioritizing high-confidence misses), domain mastery bars, 1-tap strikethrough, optional confidence check, and zero-localStorage save/restore', async () => {
    const blobs = [];
    const { win, $, click } = openFile({
      url: 'https://alloflow.example/pae-library.html',
      beforeParse(w) {
        w.URL.createObjectURL = vi.fn(blob => { blobs.push(blob); return 'blob:phase9-save'; });
        w.URL.revokeObjectURL = vi.fn();
      },
    });

    // 1. Start a 5-question HiSET set
    click('next-set');
    const q0 = hiset.items.find(q => q.prompt === $('prompt').textContent);
    expect(Array.isArray(q0.choiceRationales) && q0.choiceRationales.length === 4).toBe(true);

    // 1-tap choice strikethrough (click + right-click) and auto-restore on radio pick
    const firstRow = $('options').querySelector('.mcq-choice-row');
    const firstStrike = firstRow.querySelector('.strike-btn');
    expect(firstStrike.getAttribute('aria-pressed')).toBe('false');
    firstStrike.click();
    expect(firstRow.classList.contains('struck')).toBe(true);
    expect(firstStrike.getAttribute('aria-pressed')).toBe('true');
    expect(firstStrike.textContent).toBe('Restore');
    firstRow.dispatchEvent(new win.MouseEvent('contextmenu', { bubbles: true, cancelable: true }));
    expect(firstRow.classList.contains('struck')).toBe(false);
    expect(firstStrike.getAttribute('aria-pressed')).toBe('false');
    firstStrike.click();
    expect(firstRow.classList.contains('struck')).toBe(true);
    // Picking the struck choice radio auto-restores it and enables Check without requiring confidence
    firstRow.querySelector('input[type="radio"]').click();
    expect(firstRow.classList.contains('struck')).toBe(false);
    expect($('check').disabled).toBe(false);

    // Optional non-blocking confidence toggle (Sure / Unsure / Guessing)
    const sureBtn = $('confidence-bar').querySelector('[data-confidence="sure"]');
    const guessBtn = $('confidence-bar').querySelector('[data-confidence="guess"]');
    sureBtn.click();
    expect(sureBtn.getAttribute('aria-pressed')).toBe('true');
    sureBtn.click();
    expect(sureBtn.getAttribute('aria-pressed')).toBe('false');

    // Answer Q0 WRONG without confidence -> regular Box 1 miss
    const wrong0 = (q0.answerIndex + 1) % 4;
    $('options').querySelector('input[value="' + wrong0 + '"]').click();
    click('check');
    expect($('choice-why').hidden).toBe(false);
    expect($('choice-why').classList.contains('is-wrong')).toBe(true);
    expect($('choice-why').textContent).toContain(q0.choiceRationales[wrong0]);
    expect($('why').textContent).toBe(q0.rationale);
    expect($('spaced-outcome').hidden).toBe(false);
    expect($('spaced-outcome').textContent).toContain('1/3');
    click('advance');

    // Answer Q1 WRONG WITH confidence = Sure -> high-confidence Box 1 miss (highest priority!)
    const q1 = hiset.items.find(q => q.prompt === $('prompt').textContent);
    const wrong1 = (q1.answerIndex + 1) % 4;
    $('options').querySelector('input[value="' + wrong1 + '"]').click();
    sureBtn.click();
    expect(sureBtn.getAttribute('aria-pressed')).toBe('true');
    click('check');
    expect($('choice-why').textContent).toContain(q1.choiceRationales[wrong1]);
    expect($('spaced-outcome').classList.contains('is-high-priority')).toBe(true);
    expect($('spaced-outcome').textContent).toContain('High-priority review');
    click('advance');

    // Answer Q2 RIGHT with Guessing -> Box 2 (reinforcement due)
    const q2 = hiset.items.find(q => q.prompt === $('prompt').textContent);
    $('options').querySelector('input[value="' + q2.answerIndex + '"]').click();
    guessBtn.click();
    click('check');
    expect($('choice-why').classList.contains('is-correct')).toBe(true);
    expect($('choice-why').textContent).toContain(q2.choiceRationales[q2.answerIndex]);
    expect($('spaced-outcome').textContent).toContain('2/3');
    click('advance');

    // Answer Q3 & Q4 RIGHT without guessing -> Box 3 Mastered
    for (let i = 0; i < 2; i += 1) {
      const q = hiset.items.find(it => it.prompt === $('prompt').textContent);
      $('options').querySelector('input[value="' + q.answerIndex + '"]').click();
      click('check');
      expect($('spaced-outcome').textContent).toContain('3/3');
      click('advance');
    }

    // Review summary includes per-choice distractor rationale for missed items
    expect($('review').textContent).toContain(q0.choiceRationales[wrong0]);
    expect($('review').textContent).toContain(q1.choiceRationales[wrong1]);
    click('done');

    // 2. Domain mastery bars + Review due items (3) button + high-priority aria-label
    expect($('spaced-review-btn').hidden).toBe(false);
    expect($('spaced-review-btn').textContent).toBe('Review due items (3)');
    expect($('spaced-review-btn').getAttribute('aria-label')).toContain('High-priority review');
    const domCard = $('domains').querySelector('[data-domain="' + q0.domainId + '"]');
    expect(domCard.querySelector('progress.mastery-meter')).not.toBeNull();
    expect(domCard.querySelector('.domain-mastery-meta').textContent).toContain('5/20 tried');
    expect(domCard.querySelector('.domain-mastery-meta').textContent).toContain('2/20 Mastered');
    expect(domCard.querySelector('.domain-due-pill').textContent).toContain('3 Due for review');

    // 3. Offline backup save/restore preserves Leitner queue via #pae-start with zero localStorage
    click('save');
    click('confirm-private-file');
    expect(blobs).toHaveLength(1);
    const savedHtml = await blobs[0].text();
    const restored = openFile({ html: savedHtml, url: 'https://alloflow.example/pae-library.html' });
    expect(restored.$('spaced-review-btn').hidden).toBe(false);
    expect(restored.$('spaced-review-btn').textContent).toBe('Review due items (3)');

    // 4. Drilling Review due items prioritizes Q1 (high-confidence miss) FIRST, then Q0 (Box 1), then Q2 (Box 2)
    restored.click('spaced-review-btn');
    expect(restored.$('position').textContent).toBe('Question 1 of 3');
    expect(restored.$('prompt').textContent).toBe(q1.prompt);
    expect(restored.$('spaced-box-badge').hidden).toBe(false);
    expect(restored.$('spaced-box-badge').textContent).toContain('High-priority review');

    // Answer all 3 due items correctly: Q1 (Box 1 -> 2), Q0 (Box 1 -> 2), Q2 (Box 2 -> 3 Mastered!)
    const seenOrder = [];
    for (let i = 0; i < 3; i += 1) {
      const cur = hiset.items.find(it => it.prompt === restored.$('prompt').textContent);
      seenOrder.push(cur.id);
      restored.$('options').querySelector('input[value="' + cur.answerIndex + '"]').click();
      restored.click('check');
      restored.click('advance');
    }
    expect(seenOrder).toEqual([q1.id, q0.id, q2.id]);
    restored.click('done');
    expect(restored.$('retry').hidden).toBe(true);
    expect(restored.$('spaced-review-btn').hidden).toBe(false);
    expect(restored.$('spaced-review-btn').textContent).toBe('Review due items (2)');

    // Drill the remaining 2 Box 2 items -> both promote to Box 3 Mastered -> due queue empties!
    restored.click('spaced-review-btn');
    for (let i = 0; i < 2; i += 1) {
      const cur = hiset.items.find(it => it.prompt === restored.$('prompt').textContent);
      restored.$('options').querySelector('input[value="' + cur.answerIndex + '"]').click();
      restored.click('check');
      restored.click('advance');
    }
    restored.click('done');
    expect(restored.$('spaced-review-btn').hidden).toBe(true);
    expect(restored.$('domains').querySelector('[data-domain="' + q0.domainId + '"] .domain-mastery-meta').textContent).toContain('5/20 Mastered');

    // 5. Localization (Persian RTL) + Next Student wipes Leitner queue cleanly
    $('ui-lang').value = 'fa';
    $('ui-lang').dispatchEvent(new win.Event('change', { bubbles: true }));
    expect(win.document.documentElement.getAttribute('dir')).toBe('rtl');
    expect($('spaced-review-btn').textContent).toContain('مرور پرسش‌های موعدرسیده (3)');
    expect($('confidence-label').textContent).toContain('چقدر مطمئن هستید');
    click('pae-next-student-btn');
    expect($('spaced-review-btn').hidden).toBe(true);
  });

  it('gets pack sizes from the worker and isolates English and numeric fragments in ar/ps/fa RTL', () => {
    // 1. Source ui_i18n.json and built pae-library.html contain zero stale ~10 MB / ~6 MB / ~35 MB / ~72 MB / ~80 MB / 237 studio strings
    const rawI18n = JSON.parse(readFileSync(resolve('dev-tools/pae-study/ui_i18n.json'), 'utf8'));
    for (const code of rawI18n.order) {
      const btn = rawI18n.languages[code].strings.offlineHomeSaveBtn;
      expect(btn, `${code}.offlineHomeSaveBtn`).not.toMatch(/[0-9]\s*(?:MB|Mo|ميجابايت)/);
      expect(JSON.stringify(rawI18n.languages[code].strings)).not.toMatch(/~10\s*(?:MB|Mo|ميجابايت)|约\s*10\s*MB|~6\s*MB|~35\s*MB|~72\s*(?:MB|Mo|ميجابايت)|约\s*72\s*MB|~80\s*(?:MB|Mo|ميجابايت)|约\s*80\s*MB|237/);
    }
    expect(page).not.toMatch(/~10\s*(?:MB|Mo|ميجابايت)|~6\s*MB|~35\s*MB|~72\s*(?:MB|Mo|ميجابايت)|~80\s*(?:MB|Mo|ميجابايت)|all 237 studio audio clips/i);
    expect(page).not.toMatch(/~87\s*(?:MB|Mo|ميجابايت)|Guided pack \(~9 MB\)/);

    // 2. RTL BiDi isolation across fa, ar, ps with active 1-answer domain state
    for (const rtlLang of ['fa', 'ar', 'ps']) {
      const { win, $ } = openFile({
        url: 'https://alloflow.example/pae-library.html?lang=' + rtlLang,
        scores: { marks: { 'hiset-001': false } },
      });
      expect(win.document.documentElement.getAttribute('dir')).toBe('rtl');
      expect(win.document.documentElement.lang).toBe(rtlLang);

      // English numeric & sentence blocks carry dir="ltr" so numbers and punctuation never invert
      expect($('coverage').getAttribute('dir')).toBe('ltr');
      expect($('coverage').textContent).toBe('1 of 100 tried');
      expect($('track-name').getAttribute('dir')).toBe('ltr');
      expect($('next-title').getAttribute('dir')).toBe('ltr');
      expect($('next-reason').getAttribute('dir')).toBe('ltr');
      expect($('tracks').getAttribute('dir')).toBe('ltr');

      const readingRow = $('domains').querySelector('[data-domain="hiset-reading"]');
      expect(readingRow.querySelector('h3').getAttribute('dir')).toBe('ltr');
      expect(readingRow.querySelector('.percent').getAttribute('dir')).toBe('ltr');
      expect(readingRow.querySelector('.numbers p').getAttribute('dir')).toBe('ltr');
      expect(readingRow.querySelector('.numbers p').textContent).toBe('0 of 1 correct');
      expect(readingRow.querySelector('.flag').getAttribute('dir')).toBe('ltr');
      expect(readingRow.querySelector('.flag').textContent).toBe('Try 4 more');
      expect(readingRow.querySelectorAll('.domain-mastery-meta bdi[dir="ltr"]').length).toBeGreaterThanOrEqual(3);

      const writingRow = $('domains').querySelector('[data-domain="hiset-writing"]');
      expect(writingRow.querySelector('.numbers p').getAttribute('dir')).toBe('ltr');
      expect(writingRow.querySelector('.numbers p').textContent).toBe('20 questions');
      // High-frequency dashboard chrome is localized (not raw English)
      expect(writingRow.querySelector('.flag').textContent).not.toBe('Not started');
      expect(writingRow.querySelector('.domain-practice-btn').textContent).not.toBe('Practice');
      expect($('interview-title').textContent).not.toBe('Civics mock interview');
      expect(win.document.querySelector('[data-i18n="howRealTestDifferent"]').textContent).not.toBe('How is the real test different?');
      expect(win.document.querySelector('.key p[lang="en"]').getAttribute('dir')).toBe('ltr');
      expect(win.document.querySelector('.interview p[lang="en"]').getAttribute('dir')).toBe('ltr');
    }
  });

  it('supports Phase 10 selective per-track offline downloads/removal, LESLLA Survival Numeracy SVG studio, and Zero-PII Waitlist Study Summary Slip', async () => {
    const swListeners = [];
    const postedToWorker = [];
    const played = [];
    const activeWorker = {
      scriptURL: 'https://alloflow.example/pae-offline-sw.js',
      postMessage: vi.fn(msg => postedToWorker.push(msg)),
    };
    const reg = { scope: 'https://alloflow.example/pae-', active: activeWorker };
    const { win, $, click } = openFile({
      url: 'https://alloflow.example/pae-library.html',
      beforeParse(w) {
        Object.defineProperty(w.navigator, 'serviceWorker', {
          configurable: true,
          value: {
            register: vi.fn(async () => reg),
            getRegistration: vi.fn(async () => reg),
            addEventListener(type, fn) { if (type === 'message') swListeners.push(fn); },
          },
        });
        w.Audio = class FakeAudio {
          constructor(src) { this.src = src || ''; this.playbackRate = 1; }
          canPlayType() { return 'probably'; }
          play() { played.push({ src: this.src, rate: this.playbackRate }); return Promise.resolve(); }
          pause() {}
          removeAttribute() {}
        };
      },
    });

    // 1. Selective Per-Track Offline UI: live trackSizes MB, live fullLibraryBytes MB, save & remove track
    const emit = data => swListeners.forEach(fn => fn({ origin: 'https://alloflow.example', data }));
    emit({
      type: 'PAE_OFFLINE_STATUS',
      ready: false,
      present: false,
      lang: 'en',
      savedLangs: [],
      savedTracks: [],
      trackSizes: { esol: 30800000, hiset: 20500000, uscis: 13100000, workforce: 19100000, diglit: 8400000 },
      fullLibraryBytes: 71500000,
      guidedBytes: 7500000,
    });
    expect($('pae-offline-save-btn').textContent).toContain('~72 MB');
    expect($('pae-offline-save-btn').textContent.match(/MB/g)).toHaveLength(1);
    expect($('pae-offline-home-shortcut').textContent).toBe($('pae-offline-save-btn').textContent);
    expect($('pae-offline-track-buttons').querySelectorAll('button[data-offline-track]')).toHaveLength(5);
    const diglitTrackBtn = $('pae-offline-track-buttons').querySelector('[data-offline-track="diglit"]');
    expect(diglitTrackBtn.textContent).toContain('~8.4 MB');
    diglitTrackBtn.click();
    await vi.waitFor(() => expect(postedToWorker.some(m => m.type === 'SAVE_PAE_OFFLINE' && m.mode === 'library' && m.track === 'diglit' && m.homeLang === 'en')).toBe(true));

    emit({
      type: 'PAE_OFFLINE_READY',
      ready: true,
      lang: 'en',
      track: 'diglit',
      cached: 86,
      total: 86,
      savedLangs: ['en'],
      savedTracks: ['diglit'],
      trackSizes: { esol: 30800000, hiset: 20500000, uscis: 13100000, workforce: 19100000, diglit: 8400000 },
      fullLibraryBytes: 71500000,
      guidedBytes: 7500000,
    });
    emit({
      type: 'PAE_OFFLINE_STATUS', verify: true, lang: 'en', ready: false, present: true, cached: 86, total: 2157,
      selection: { guided: false, tracks: ['diglit'], cached: 86, total: 86 }, savedTracks: ['diglit'],
    });
    expect($('pae-offline-status').classList.contains('is-ready')).toBe(true);
    expect($('pae-offline-status').textContent).toContain('Digital Skills');
    expect($('pae-offline-status').textContent).toContain('86 / 86');
    expect($('pae-offline-status').textContent).not.toContain('2157');
    click('pae-offline-home-shortcut');
    expect(win.document.activeElement).toBe($('pae-offline-verify-btn'));
    expect($('pae-offline-saved-tracks').hidden).toBe(false);
    const diglitChipRm = $('pae-offline-track-chips').querySelector('button[data-remove-track="diglit"]');
    expect(diglitChipRm).not.toBeNull();
    win.confirm = vi.fn().mockReturnValueOnce(false).mockReturnValueOnce(true);
    diglitChipRm.click();
    expect(win.confirm.mock.calls[0][0]).toContain('all languages');
    expect(postedToWorker.some(m => m.type === 'REMOVE_PAE_TRACK')).toBe(false);
    diglitChipRm.click();
    await vi.waitFor(() => expect(postedToWorker.some(m => m.type === 'REMOVE_PAE_TRACK' && m.track === 'diglit' && m.homeLang === 'en')).toBe(true));
    emit({
      type: 'PAE_OFFLINE_STATUS',
      lang: 'en',
      ready: true,
      present: true,
      removed: true,
      removedTrack: 'diglit',
      removedFiles: 84,
      savedLangs: ['en'],
      savedTracks: [],
      trackSizes: { esol: 30800000, hiset: 20500000, uscis: 13100000, workforce: 19100000, diglit: 8400000 },
      fullLibraryBytes: 71500000,
      guidedBytes: 7500000,
    });
    expect($('pae-offline-saved-tracks').hidden).toBe(true);
    expect($('pae-offline-lang-chips').querySelector('[data-saved-lang="en"].is-core')).not.toBeNull();
    expect($('pae-offline-status').textContent).toContain('Track removed');

    // 2. LESLLA Survival Numeracy Interactive Visual Studio (inside Pre-Literate & Phonics section)
    click('studio-tab-esol');
    click('prelit-tab-numeracy');
    expect($('prelit-panel-numeracy').hidden).toBe(false);
    const numMount = $('prelit-numeracy-mount');
    expect(numMount.querySelector('.pae-num-visual svg[data-visual-type="money"]')).not.toBeNull();
    const listenNum = numMount.querySelector('.pae-num-listen-btn');
    expect(listenNum.dataset.audioUrl).toBe('./pae_bridge_audio/leslla-num-money-01.mp3');
    listenNum.click();
    numMount.querySelector('.pae-num-slow-toggle').click();
    listenNum.click();
    expect(played.slice(-2)).toEqual([
      { src: './pae_bridge_audio/leslla-num-money-01.mp3', rate: 1 },
      { src: './pae_bridge_audio/leslla-num-money-01.mp3', rate: 0.75 },
    ]);
    // Answer 1 drill and check immediate choiceRationales feedback
    numMount.querySelector('[data-choice-idx="0"]').click();
    expect(numMount.querySelector('.pae-num-fb').hidden).toBe(false);
    expect(numMount.textContent).toContain('1 of 25 completed');

    // 3. Zero-PII Waitlist Study Summary Slip (accessible from Dashboard & Hours tab, isolated print, wiped on Clear all)
    click('studio-tab-dashboard');
    click('dashboard-slip-open-btn');
    expect($('tab-hours').hidden).toBe(false);
    expect($('waitlist-slip-preview').textContent).toContain('Math 1/25');
    // Log 15 min study session -> slip updates live
    $('tab-hours').querySelector('[data-quick-min="15"]').click();
    click('add-custom-min');
    expect($('waitlist-slip-preview').textContent).toContain('15 min total · 0 min active · 0 min timer · 15 min self-reported · 1 log entry');
    // Print 1-Page Intake Slip populates #printed with blank paper-only write-in name line & honest disclaimer
    click('waitlist-slip-print-btn');
    expect(win.print).toHaveBeenCalledOnce();
    expect($('printed').querySelector('.slip-print-sheet')).not.toBeNull();
    expect($('printed').querySelector('.slip-paper-name-line').textContent).toContain('write on paper only');
    expect($('printed').textContent).toContain('15 min total');
    expect($('printed').textContent).toContain('Survival Numeracy: 1/25');
    expect($('printed').textContent).toContain('Independent self-study practice summary only');
    expect($('printed').querySelectorAll('input, textarea')).toHaveLength(0);

    // Persian RTL localization of track buttons + slip title
    $('ui-lang').value = 'fa';
    $('ui-lang').dispatchEvent(new win.Event('change', { bubbles: true }));
    expect(win.document.documentElement.getAttribute('dir')).toBe('rtl');
    expect($('waitlist-slip-title').textContent).toContain('برگه خلاصه مطالعه');
    expect($('pae-offline-track-buttons').querySelector('[data-offline-track="diglit"]').textContent).toContain('مهارت‌های دیجیتال');

    // Clear all wipes LESLLA numeracy, hours, slip preview, and #printed cleanly
    click('pae-next-student-btn');
    expect($('waitlist-slip-preview').textContent).toContain('0 min total · 0 min active · 0 min timer · 0 min self-reported · 0 log entries');
    expect($('waitlist-slip-preview').textContent).toContain('Math 0/25');
    expect($('printed').textContent).toBe('');
  });

  it('supports Phase 11 parity: Domain Quick Lessons, In-Quiz Exam Toolkit, Personal Study Plan, Pronunciation/Sentence/Grammar labs, Idle-Aware Active Timer, and Zero-PII Verified Slip JSON', async () => {
    vi.useFakeTimers();
    const downloads = [];
    const audioCalls = [];
    try {
      const { win, $, click } = openFile({
        url: 'https://alloflow.example/pae-library.html',
        beforeParse(w) {
          w.Date.now = () => Date.now();
          w.Blob = Blob;
          w.URL.createObjectURL = blob => { downloads.push(blob); return 'blob:p11-' + downloads.length; };
          w.URL.revokeObjectURL = vi.fn();
          w.HTMLAnchorElement.prototype.click = vi.fn();
          w.print = vi.fn();
          w.Audio = class FakeAudio {
            constructor(src) { this.src = src || ''; this.playbackRate = 1; }
            canPlayType() { return 'probably'; }
            play() { audioCalls.push({ src: this.src, rate: this.playbackRate }); return Promise.resolve(); }
            pause() {}
            removeAttribute() {}
          };
        },
      });

      // #3 Unified "My Personal Study Plan" renders 5 actionable steps with progress meter
      expect($('study-plan-steps').children).toHaveLength(5);
      expect($('study-plan-progress').max).toBe(5);
      expect($('study-plan-count').textContent).toBe('0 of 5 steps');

      // #1 Domain Quick Lessons beside domains -> audio (1.0x & 0.75x) + guided check + Practice jump
      const qlBtn = $('domains').querySelector('[data-lesson-domain="hiset-reading"]');
      expect(qlBtn).not.toBeNull();
      qlBtn.click();
      expect($('quick-lesson-view').hidden).toBe(false);
      click('ql-listen');
      click('ql-listen-slow');
      expect(audioCalls.slice(0, 2)).toEqual([
        { src: './pae_bridge_audio/lesson-hiset-reading.mp3', rate: 1 },
        { src: './pae_bridge_audio/lesson-hiset-reading.mp3', rate: 0.75 },
      ]);
      $('ql-check-choices').querySelector('[data-ql-choice="0"]').click();
      expect($('ql-check-fb').hidden).toBe(false);
      expect($('ql-badge').textContent).toContain('Completed');

      // #2 In-Quiz Exam Toolkit inside #lesson (visible for MCQ, hidden for oral civics) + HiSET Simulated Exam
      click('ql-start-practice');
      expect($('lesson').hidden).toBe(false);
      expect($('lesson-toolkit-mount').hidden).toBe(false);
      const calcIn = $('lesson-toolkit-mount').querySelector('.pae-calc-expr-input');
      calcIn.value = 'sqrt(144)+8';
      $('lesson-toolkit-mount').querySelector('[data-toolkit-calc-key="EVAL"]').click();
      expect($('lesson-toolkit-mount').querySelector('.pae-calc-readout-val').textContent).toBe('20');
      click('home');
      click('studio-tab-hiset');
      expect($('hiset-exam-toolkit-mount').querySelector('.pae-toolkit-drawer')).not.toBeNull();
      click('studio-tab-dashboard');

      // Oral interview hides Exam Toolkit
      click('oral10');
      expect($('lesson-toolkit-mount').hidden).toBe(true);
      click('home');

      // #4 & #5 Pronunciation Lab (20 pairs), Sentence Builder (20) & Grammar Cloze (25) + Voice Compare mounts
      click('studio-tab-esol');
      expect($('pron-lab-mount').querySelector('.pae-pron-listen-btn').dataset.audioUrl).toBe('./pae_bridge_audio/pron-pair-01.mp3');
      $('pron-lab-mount').querySelector('[data-ear-side="A"]').click();
      expect($('sent-gram-lab-mount').querySelector('.pae-sent-listen-btn').dataset.audioUrl).toBe('./pae_bridge_audio/esol-sent-01.mp3');
      $('sent-gram-lab-mount').querySelector('[data-sg-mode="grammar"]').click();
      expect($('sent-gram-lab-mount').querySelector('.pae-gram-listen-btn').dataset.audioUrl).toBe('./pae_bridge_audio/esol-gram-01.mp3');
      $('sent-gram-lab-mount').querySelector('[data-choice-idx="0"]').click();
      expect($('rp-voice-compare-mount').querySelector('.pae-vc-box')).not.toBeNull();
      expect($('shadow-voice-compare-mount').querySelector('.pae-vc-box')).not.toBeNull();
      expect($('pb-voice-compare-mount').querySelector('.pae-vc-box')).not.toBeNull();

      // #6 Idle-Aware Active Study Timer: ticks while active, pauses after 180s idle, resumes on keydown, pauses on hidden tab
      vi.advanceTimersByTime(125000);
      expect($('active-timer-pill').textContent).toContain('2 min');
      expect($('active-timer-pill').classList.contains('is-paused')).toBe(false);
      // Advance 185s with no user events -> pauses at 180s idle
      vi.advanceTimersByTime(185000);
      expect($('active-timer-pill').classList.contains('is-paused')).toBe(true);
      expect($('active-timer-pill').textContent).toContain('Paused');
      const pausedText = $('active-timer-pill').textContent;
      vi.advanceTimersByTime(120000);
      expect($('active-timer-pill').textContent).toBe(pausedText);
      // User keydown resumes active timer
      win.document.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'a', bubbles: true }));
      expect($('active-timer-pill').classList.contains('is-paused')).toBe(false);
      // Visibility hidden pauses immediately
      Object.defineProperty(win.document, 'visibilityState', { configurable: true, value: 'hidden' });
      win.document.dispatchEvent(new win.Event('visibilitychange'));
      expect($('active-timer-pill').classList.contains('is-paused')).toBe(true);

      // Export Zero-PII Waitlist Study Summary Slip JSON & verify SHA-256 verificationCode
      click('studio-tab-hours');
      click('waitlist-slip-export-json-btn');
      const slipJson = JSON.parse(await downloads.at(-1).text());
      expect(slipJson.type).toBe('pae-waitlist-summary-slip-v1');
      expect(Object.keys(slipJson.tracks).sort()).toEqual(['acc', 'casas', 'cdl', 'cna', 'hiset', 'uscis']);
      expect(slipJson.lessonsCompleted).toBe(1);
      expect(slipJson.activeMinutes).toBeGreaterThanOrEqual(2);
      expect(slipJson.esolDrills.minimalPairs).toBe(1);
      expect(slipJson.esolDrills.grammarCloze).toBe(1);
      expect(slipJson.verificationCode).toMatch(/^PAE-[0-9A-F]{4}-[0-9A-F]{4}$/);
      expect($('waitlist-slip-code').textContent).toBe(slipJson.verificationCode);
      for (const piiKey of ['name', 'email', 'phone', 'dob', 'studentId', 'address', 'ssn', 'learnerCode']) {
        expect(slipJson).not.toHaveProperty(piiKey);
      }

      // Verify SHA-256 checksum matches independent Node crypto calculation
      const { verificationCode, ...bodyOnly } = slipJson;
      const canonical = val => {
        if (val === null || typeof val !== 'object') return JSON.stringify(val);
        if (Array.isArray(val)) return '[' + val.map(canonical).join(',') + ']';
        return '{' + Object.keys(val).sort().map(k => JSON.stringify(k) + ':' + canonical(val[k])).join(',') + '}';
      };
      const expectedHex = hash('pae-slip-v1|' + canonical(bodyOnly));
      expect(verificationCode).toBe('PAE-' + expectedHex.slice(0, 4).toUpperCase() + '-' + expectedHex.slice(4, 8).toUpperCase());

      // Save backup HTML preserves lessonsDone & activeTimeByTrack, then Clear All wipes everything cleanly
      click('save');
      click('confirm-private-file');
      const savedHtml = await downloads.at(-1).text();
      const seed = JSON.parse(savedHtml.match(/id="pae-start" type="application\/json">(.*?)<\/script>/)[1]);
      expect(seed.lessonsDone).toEqual({ 'hiset-reading': true });
      expect(seed.activeTimeByTrack.esol).toBeGreaterThanOrEqual(120);

      click('pae-next-student-btn');
      expect($('active-timer-pill').textContent).toContain('0 min');
      expect($('waitlist-slip-preview').textContent).toContain('Lessons 0/30');
    } finally {
      vi.useRealTimers();
    }
  });

  it('supports Phase 12 Leveled Read-Along Portland Stories (EFL 1-4), tap-to-define vocab, backup/slip round-trip, and zero double Correct! feedback', async () => {
    const downloads = [];
    const audioCalls = [];
    const { win, $, click } = openFile({
      url: 'https://alloflow.example/pae-library.html',
      beforeParse(w) {
        w.Blob = Blob;
        w.URL.createObjectURL = blob => { downloads.push(blob); return 'blob:p12-' + downloads.length; };
        w.URL.revokeObjectURL = vi.fn();
        w.HTMLAnchorElement.prototype.click = vi.fn();
        w.Audio = class FakeAudio {
          constructor(src) { this.src = src || ''; this.playbackRate = 1; }
          canPlayType() { return 'probably'; }
          play() { audioCalls.push({ src: this.src, rate: this.playbackRate }); return Promise.resolve(); }
          pause() {}
          removeAttribute() {}
        };
      },
    });

    // Quick Lesson guided check never prints duplicate "Correct! Correct:"
    $('domains').querySelector('[data-lesson-domain="hiset-reading"]').click();
    const qlBtns = Array.from($('ql-check-choices').querySelectorAll('button'));
    for (const b of qlBtns) {
      b.click();
      expect($('ql-check-fb').textContent).not.toMatch(/Correct!\s*Correct:/i);
    }
    click('ql-back');

    // Open ESOL tab -> Read-Along Stories Lab
    click('studio-tab-esol');
    const raMount = $('read-along-lab-mount');
    expect(raMount).not.toBeNull();
    expect(raMount.querySelectorAll('[data-ra-efl]')).toHaveLength(5);
    expect(raMount.querySelector('[data-ra-efl="all"]').textContent).toContain('12');

    // Filter to EFL 1 and play studio audio (1.0x & 0.75x)
    raMount.querySelector('[data-ra-efl="1"]').click();
    expect(raMount.querySelector('.pae-ra-listen-btn').dataset.audioUrl).toBe('./pae_bridge_audio/story-efl1-metro.mp3');
    raMount.querySelector('.pae-ra-listen-btn').click();
    raMount.querySelector('.pae-ra-slow-btn').click();
    expect(audioCalls.slice(-2)).toEqual([
      { src: './pae_bridge_audio/story-efl1-metro.mp3', rate: 1 },
      { src: './pae_bridge_audio/story-efl1-metro.mp3', rate: 0.75 },
    ]);

    // Follow sentence-by-sentence stepping + tap-to-define inline vocab button
    raMount.querySelector('.pae-ra-sent-next').click();
    expect(raMount.querySelector('.read-along-sentence.is-active').dataset.sentenceIdx).toBe('1');
    const vocabBtn = raMount.querySelector('.read-along-sentence .read-along-vocab-btn');
    expect(vocabBtn).not.toBeNull();
    vocabBtn.click();
    expect(raMount.querySelector('.read-along-vocab-card').hidden).toBe(false);

    // Answer both comprehension checks -> zero double Correct!, story completed
    const qCards = Array.from(raMount.querySelectorAll('.read-along-q-card'));
    expect(qCards).toHaveLength(2);
    for (const qc of qCards) {
      for (const b of qc.querySelectorAll('button.pae-num-choice-btn')) {
        b.click();
        expect(qc.querySelector('.pae-num-fb').textContent).not.toMatch(/Correct!\s*Correct:/i);
      }
    }
    expect(raMount.textContent).toContain('1 of 12 stories completed');

    // Slip JSON counts readAlongStories: 1 and saves/restores storiesDone in offline backup HTML
    click('studio-tab-hours');
    expect($('waitlist-slip-preview').textContent).toContain('Stories 1/12');
    click('waitlist-slip-export-json-btn');
    const slipJson = JSON.parse(await downloads.at(-1).text());
    expect(slipJson.esolDrills.readAlongStories).toBe(1);
    const { verificationCode, ...bodyOnly } = slipJson;
    const canonical = val => {
      if (val === null || typeof val !== 'object') return JSON.stringify(val);
      if (Array.isArray(val)) return '[' + val.map(canonical).join(',') + ']';
      return '{' + Object.keys(val).sort().map(k => JSON.stringify(k) + ':' + canonical(val[k])).join(',') + '}';
    };
    const expectedHex = hash('pae-slip-v1|' + canonical(bodyOnly));
    expect(verificationCode).toBe('PAE-' + expectedHex.slice(0, 4).toUpperCase() + '-' + expectedHex.slice(4, 8).toUpperCase());

    click('save');
    click('confirm-private-file');
    const savedHtml = await downloads.at(-1).text();
    const seed = JSON.parse(savedHtml.match(/id="pae-start" type="application\/json">(.*?)<\/script>/)[1]);
    expect(seed.storiesDone).toEqual({ 'story-efl1-metro': true });

    // Re-open restored HTML confirms storiesDone persists
    const restored = openFile({ html: savedHtml });
    restored.click('studio-tab-esol');
    expect(restored.$('read-along-lab-mount').textContent).toContain('1 of 12 stories completed');

    // Persian RTL translates Read-Along title and Clear All wipes storiesDone cleanly
    $('ui-lang').value = 'fa';
    $('ui-lang').dispatchEvent(new win.Event('change', { bubbles: true }));
    expect(win.document.documentElement.getAttribute('dir')).toBe('rtl');
    expect($('read-along-title').textContent).toContain('داستان');
    click('pae-next-student-btn');
    expect($('read-along-lab-mount').textContent).toContain('0 of 12 stories completed');
    expect($('waitlist-slip-preview').textContent).toContain('Stories 0/12');
  });

  it('supports Phase 13 Slip QR (PAE1), L1 Phonology/Cognates (ar/es), SVG Visual Math in Math Quick Lessons & Exam Toolkit, Projector Mode, and URL hash deep-links', () => {
    // 1. Deep-link boot to Read-Along + Projector Mode
    const deep1 = openFile({ url: 'https://alloflow.example/pae-library.html#tab=esol&sub=read-along&projector=1' });
    expect(deep1.$('tab-esol').hidden).toBe(false);
    expect(deep1.win.document.body.classList.contains('projector-mode')).toBe(true);
    expect(deep1.$('pae-projector-exit-btn').hidden).toBe(false);
    // Escape exits Projector Mode cleanly
    deep1.win.document.dispatchEvent(new deep1.win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(deep1.win.document.body.classList.contains('projector-mode')).toBe(false);
    expect(deep1.$('pae-projector-exit-btn').hidden).toBe(true);

    // 2. L1 Phonology tips (ar Arabic RTL) & Language Bridge Cognates (es Spanish)
    deep1.$('ui-lang').value = 'ar';
    deep1.$('ui-lang').dispatchEvent(new deep1.win.Event('change', { bubbles: true }));
    expect(deep1.win.document.documentElement.getAttribute('dir')).toBe('rtl');
    expect(deep1.$('pron-l1-bridge').hidden).toBe(false);
    expect(deep1.$('pron-l1-bridge').textContent).toContain('Tips for Arabic speakers');
    const firstFocusBtn = deep1.$('pron-l1-bridge').querySelector('[data-focus-pair]');
    expect(firstFocusBtn).not.toBeNull();
    firstFocusBtn.click();
    expect(deep1.$('ra-cognate-bridge').hidden).toBe(false);

    deep1.$('ui-lang').value = 'es';
    deep1.$('ui-lang').dispatchEvent(new deep1.win.Event('change', { bubbles: true }));
    expect(deep1.$('ra-cognate-summary').textContent).toContain('Spanish');
    expect(deep1.$('ra-cognate-body').querySelectorAll('.l1-cognate-item').length).toBeGreaterThanOrEqual(8);

    deep1.$('ui-lang').value = 'en';
    deep1.$('ui-lang').dispatchEvent(new deep1.win.Event('change', { bubbles: true }));
    expect(deep1.$('pron-l1-bridge').hidden).toBe(true);
    expect(deep1.$('ra-cognate-bridge').hidden).toBe(true);

    // 3. Deep-link boot directly into hiset-math Quick Lesson -> SVG Visual Math Manipulatives mounted + Exam Toolkit 4th tab
    const deep2 = openFile({
      url: 'https://alloflow.example/pae-library.html#tab=hiset&lesson=hiset-math',
      beforeParse(w) { w.print = vi.fn(); },
    });
    expect(deep2.$('quick-lesson-view').hidden).toBe(false);
    expect(deep2.$('ql-visual-math-mount').hidden).toBe(false);
    expect(deep2.$('ql-visual-math-mount').querySelector('svg[data-vmath-svg="balance"]')).not.toBeNull();
    deep2.$('ql-visual-math-mount').querySelector('[data-balance-action="sub"]').click();
    deep2.$('ql-visual-math-mount').querySelector('[data-balance-action="div"]').click();
    expect(deep2.$('ql-visual-math-mount').textContent).toContain('Each x equals 4');

    // Launch practice -> Exam Toolkit has 4th Visual Math tab
    deep2.click('ql-start-practice');
    expect(deep2.$('lesson-toolkit-mount').querySelector('[data-toolkit-tab="visual"]')).not.toBeNull();
    deep2.$('lesson-toolkit-mount').querySelector('[data-toolkit-tab="visual"]').click();
    expect(deep2.$('lesson-toolkit-mount').querySelector('svg[data-vmath-svg="bars"]')).not.toBeNull();
    deep2.click('home');

    // 4. Slip inline SVG QR (screen + print) encodes compact PAE1|... payload matching SHA-256 verification code
    deep2.click('studio-tab-hours');
    const qrWrap = deep2.$('waitlist-slip-qr-wrap');
    expect(qrWrap.querySelector('svg')).not.toBeNull();
    const qrPayload = qrWrap.dataset.qrPayload;
    expect(qrPayload.startsWith('PAE1|')).toBe(true);
    const decoded = deep2.win.PaeStudyV4Addons.decodeSlipQrPayload(qrPayload);
    expect(decoded.verificationCode).toBe(deep2.$('waitlist-slip-code').textContent);
    deep2.click('waitlist-slip-print-btn');
    expect(deep2.$('printed').querySelector('.slip-print-qr-row svg')).not.toBeNull();
  });

  it('supports Phase 14 Goal Focus Mode, Today Goal & Milestone Certificate, UDL Reading Comfort (Themes/Ruler/Dyslexia/Large Text + Arabic RTL fix), and 6-Stop Director Tour', () => {
    const { win, $, click } = openFile({
      url: 'https://alloflow.example/pae-library.html',
      beforeParse(w) { w.print = vi.fn(); },
    });

    // 1. Goal Launcher Focus Mode hides unrelated tabs while keeping Dashboard & Study Hours visible
    expect($('goal-launcher')).not.toBeNull();
    expect($('todays-goal-pill').textContent).toContain("Today's goal");
    $('goal-launchers').querySelector('[data-goal-id="citizenship"]').click();
    click('goal-focus-toggle');
    expect(win.document.body.classList.contains('focus-goal-mode')).toBe(true);
    expect($('studio-tab-uscis').classList.contains('is-focus-hidden')).toBe(false);
    expect($('studio-tab-dashboard').classList.contains('is-focus-hidden')).toBe(false);
    expect($('studio-tab-hours').classList.contains('is-focus-hidden')).toBe(false);
    expect($('studio-tab-diglit').classList.contains('is-focus-hidden')).toBe(true);
    click('goal-focus-toggle');
    expect(win.document.body.classList.contains('focus-goal-mode')).toBe(false);

    // 2. UDL Reading Comfort: Warm Paper, Soft Night, AAA High Contrast, Reading Ruler, Dyslexia Spacing, Large Text
    click('pae-theme-warm');
    expect(win.document.documentElement.dataset.theme).toBe('warm');
    click('pae-theme-night');
    expect(win.document.documentElement.dataset.theme).toBe('night');
    click('pae-theme-contrast');
    expect(win.document.documentElement.dataset.theme).toBe('contrast');
    expect(win.document.documentElement.dataset.udlHc).toBe('1');
    click('pae-ruler-toggle');
    expect($('pae-reading-ruler').hidden).toBe(false);
    click('pae-dyslexia-toggle');
    expect(win.document.body.classList.contains('dyslexia-spacing')).toBe(true);
    click('pae-large-text-toggle');
    expect(win.document.body.classList.contains('large-text')).toBe(true);

    // Arabic RTL fix: #pron-l1-bridge English tips carry lang="en" dir="ltr"
    $('ui-lang').value = 'ar';
    $('ui-lang').dispatchEvent(new win.Event('change', { bubbles: true }));
    expect($('pron-l1-bridge').querySelector('.l1-tips-list').getAttribute('dir')).toBe('ltr');
    expect($('pron-l1-bridge').querySelector('.l1-tips-list').getAttribute('lang')).toBe('en');
    $('ui-lang').value = 'en';
    $('ui-lang').dispatchEvent(new win.Event('change', { bubbles: true }));

    // 3. Milestone Certificate unlocks on completing 1 Quick Lesson & prints clean zero-PII 1-page certificate
    $('domains').querySelector('[data-lesson-domain="hiset-reading"]').click();
    $('ql-check-choices').querySelector('[data-ql-choice="0"]').click();
    click('ql-back');
    click('studio-tab-hours');
    expect($('milestone-cert-status').textContent).toContain('1 of 4 milestones earned');
    click('milestone-cert-print-btn');
    expect(win.print).toHaveBeenCalledOnce();
    expect($('printed').querySelector('.milestone-cert-print')).not.toBeNull();
    expect($('printed').textContent).toContain('write on paper only');
    expect($('printed').querySelectorAll('input, textarea')).toHaveLength(0);

    // Clear all resets Focus Mode, Themes, Ruler, Dyslexia Spacing, Large Text & Milestones cleanly
    click('pae-next-student-btn');
    expect(win.document.documentElement.dataset.theme).toBeUndefined();
    expect($('pae-reading-ruler').hidden).toBe(true);
    expect(win.document.body.classList.contains('dyslexia-spacing')).toBe(false);
    expect(win.document.body.classList.contains('large-text')).toBe(false);
    expect($('milestone-cert-status').textContent).toContain('Complete any milestone');

    // 4. 6-Stop Director Showcase Tour launches ONLY via #tour=1 or ?tour=1 and exits cleanly on Escape
    expect($('pae-director-tour').hidden).toBe(true);
    const tour = openFile({ url: 'https://alloflow.example/pae-library.html#tour=1' });
    expect(tour.$('pae-director-tour').hidden).toBe(false);
    expect(tour.$('tour-step-badge').textContent).toBe('Step 1 of 6');
    for (let s = 2; s <= 6; s += 1) {
      tour.click('tour-next');
      expect(tour.$('tour-step-badge').textContent).toBe('Step ' + s + ' of 6');
    }
    tour.win.document.dispatchEvent(new tour.win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(tour.$('pae-director-tour').hidden).toBe(true);
  });

  it('starts practice clocks on request or first answer and protects work during the tour', () => {
    vi.useFakeTimers();
    try {
      const { $, click } = openFile({ url: 'https://example.test/pae-library.html?shared=1' });
      click('studio-tab-casas');
      click('studio-tab-career');
      const mounts = ['cna-timed-exam-mount', 'cdl-timed-exam-mount', 'casas-v4-sim-mount'].map($);
      const time = () => mounts.map(p => p.querySelector('.pae-timer-pill').textContent.split(' ').at(-1));
      const toggle = i => mounts[i].querySelector('.pae-timer-pill + .actions button').click();
      vi.advanceTimersByTime(61000);
      expect(time()).toEqual(['20:00', '20:00', '25:00']);
      mounts[0].querySelector('input[type=radio]').click();
      vi.advanceTimersByTime(7000);
      click('v4-exam-tab-cdl');
      toggle(1);
      vi.advanceTimersByTime(8000);
      click('studio-tab-casas');
      mounts[2].querySelector('input[type=radio]').click();
      vi.advanceTimersByTime(9000);
      toggle(2);
      vi.advanceTimersByTime(5000);
      expect(time()).toEqual(['19:53', '19:52', '24:51']);
      toggle(2);
      vi.advanceTimersByTime(2000);
      expect(time()[2]).toBe('24:49');

      click('studio-tab-hiset');
      click('hiset-exam-start');
      click('hiset-timer-toggle');
      const hiSet = () => [$('hiset-exam-timer').textContent, $('hiset-timer-display').textContent];
      const before = hiSet();
      const scratch = () => $('lesson-toolkit-mount').querySelector('textarea');
      scratch().value = 'Synthetic learner notes';
      click('pae-start-tour-btn');
      vi.advanceTimersByTime(65000);
      expect(hiSet()).toEqual(before);
      for (let step = 1; step < 4; step++) click('tour-next');
      expect(scratch().value).toBe('');
      scratch().value = 'Example';
      click('tour-exit');
      expect(scratch().value).toBe('Synthetic learner notes');
      vi.advanceTimersByTime(1000);
      expect(hiSet()).not.toEqual(before);
      click('pae-start-tour-btn');
      for (let step = 1; step < 4; step++) click('tour-next');
      click('pae-end-visit');
      expect(scratch().value).toBe('');
      expect(time()).toEqual(['20:00', '20:00', '25:00']);
    } finally { vi.useRealTimers(); }
  });

  it('shows each tour example on a saved track without adding demo time, practice or scores', async () => {
    vi.useFakeTimers();
    try {
      const { beforeParse, save } = captureStudyCopies();
      const scores = { pack: casas.id, marks: { [casas.items[0].id]: true }, activeTimeByTrack: { casas: 125 } };
      const tour = openFile({ url: 'https://example.test/pae-library.html#tour=1', scores,
        beforeParse(w) { beforeParse(w); w.Date.now = () => Date.now(); },
      });
      const { $, click, win } = tour;
      const example = id => {
        expect($('tour-example').getAttribute('aria-controls')).toBe(id);
        expect($(id).classList.contains('is-tour-highlight')).toBe(true);
        expect($(id).closest('[hidden], details:not([open])')).toBeNull();
        expect(win.document.activeElement).toBe($('director-tour-title'));
        click('tour-example');
        expect($(id).contains(win.document.activeElement)).toBe(true);
      };
      example('read-along-lab');
      vi.advanceTimersByTime(65000);
      const answers = $('read-along-lab').querySelectorAll('[data-ra-choice][data-choice-idx="0"]');
      expect(answers.length).toBeGreaterThan(0);
      answers.forEach(button => button.click());
      click('tour-next');
      example('pronunciation-lab');
      $('pron-lab-mount').querySelector('[data-ear-side="A"]').click();
      click('tour-next');
      example('ql-visual-math-mount');
      $('ql-check-choices').querySelector('[data-ql-choice="0"]').click();
      expect($('ql-check-fb').hidden).toBe(false);
      click('tour-next');
      example('lesson-toolkit-mount');
      expect($('lesson-toolkit-mount').querySelector('details').open).toBe(true);
      $('options').querySelector('input').click();
      click('check');
      expect($('feedback').hidden).toBe(false);
      click('tour-next');
      example('pae-offline-home-panel');
      expect($('more-tools-offline').open).toBe(true);
      click('tour-next');
      example('waitlist-slip-card');
      click('tour-next');
      expect($('pae-director-tour').hidden).toBe(true);
      expect(win.document.querySelector('.is-tour-highlight')).toBeNull();
      expect(win.document.documentElement.style.scrollPaddingTop).toBe('');
      const { seed } = await save(tour);
      expect(seed.pack).toBe(casas.id);
      expect(seed.marks).toEqual(scores.marks);
      expect(seed.activeTimeByTrack).toEqual(scores.activeTimeByTrack);
      // Opening an older saved score seeds one review record. Demo turns must leave it intact.
      expect(seed.spacedReview).toEqual({
        [casas.items[0].id]: { box: 3, misses: 0, highConfidenceMiss: false, lastConfidence: '', seq: 1 },
      });
      for (const key of ['lessonsDone', 'practice', 'today', 'storiesDone']) {
        expect(seed[key], key).toBeUndefined();
      }
      click('studio-tab-esol');
      expect($('pron-lab-mount').querySelector('[data-ear-side="A"]').getAttribute('aria-pressed')).toBe('false');
      $('pron-lab-mount').querySelector('[data-ear-side="A"]').click();
      vi.advanceTimersByTime(62000);
      const actual = (await save(tour)).seed;
      expect(actual.activeTimeByTrack.esol).toBeGreaterThanOrEqual(60);
      expect(Object.keys(actual.practice.ears)).toHaveLength(1);
      expect(actual.today.items).toHaveLength(1);
    } finally {
      vi.useRealTimers();
    }
  });

  it('supports Phase 15 Career Resume Workshop, 60-Term Vocab Flashcards (with backup save/restore), versioned civics interview + Maine Officeholders Card, and PAE 4-Step Roadmap', async () => {
    const downloads = [];
    const audioCalls = [];
    const { win, $, click } = openFile({
      url: 'https://alloflow.example/pae-library.html',
      beforeParse(w) {
        w.Blob = Blob;
        w.URL.createObjectURL = blob => { downloads.push(blob); return 'blob:p15-' + downloads.length; };
        w.URL.revokeObjectURL = vi.fn();
        w.HTMLAnchorElement.prototype.click = vi.fn();
        w.print = vi.fn();
        w.Audio = class FakeAudio {
          constructor(src) { this.src = src || ''; this.playbackRate = 1; }
          canPlayType() { return 'probably'; }
          play() { audioCalls.push({ src: this.src, rate: this.playbackRate }); return Promise.resolve(); }
          pause() {}
          removeAttribute() {}
        };
      },
    });

    // 1. Career Resume & Cover Letter Workshop (4 Maine industries, print & download, wiped on Clear all)
    click('studio-tab-career');
    const resMount = $('career-resume-mount');
    expect(resMount.querySelectorAll('[data-resume-industry]')).toHaveLength(4);
    const nameInput = resMount.querySelector('[data-resume-field="name"]');
    nameInput.value = 'Sam Portland';
    nameInput.dispatchEvent(new win.Event('input', { bubbles: true }));
    resMount.querySelector('.pae-resume-print-btn').click();
    expect(win.print).toHaveBeenCalledTimes(1);
    expect($('printed').querySelector('.resume-print-sheet').textContent).toContain('Sam Portland');

    // 2. 60-Term Track Vocabulary Flashcards (quick-jump from Dashboard, flip, audio, backup round-trip)
    click('studio-tab-dashboard');
    click('dashboard-vocab-open-btn');
    expect($('tab-esol').hidden).toBe(false);
    const vocMount = $('vocab-flashcard-mount');
    expect(vocMount.querySelectorAll('[data-vocab-track]')).toHaveLength(7);
    vocMount.querySelector('[data-vocab-track="hiset"]').click();
    vocMount.querySelector('.pae-vocab-listen-btn').click();
    expect(audioCalls.at(-1)).toEqual({ src: './pae_bridge_audio/vocab-hiset-01.mp3', rate: 1 });
    vocMount.querySelector('.pae-vocab-card').click();
    vocMount.querySelector('.pae-vocab-know-btn').click();
    expect(vocMount.textContent).toContain('1 of 60 mastered');

    // Save offline backup preserves vocabMastered and restores cleanly (never saves Resume contact name)
    click('save');
    click('confirm-private-file');
    const savedHtml = await downloads.at(-1).text();
    expect(savedHtml.includes('Sam Portland')).toBe(false);
    const seed = JSON.parse(savedHtml.match(/id="pae-start" type="application\/json">(.*?)<\/script>/)[1]);
    expect(seed.vocabMastered).toEqual({ 'vocab-hiset-01': true });
    const restored = openFile({ html: savedHtml });
    restored.click('studio-tab-esol');
    expect(restored.$('vocab-flashcard-mount').textContent).toContain('1 of 60 mastered');

    // The general deck has recordings. Changing versions clears earlier scores.
    click('studio-tab-uscis');
    const offMount = $('uscis-officer-mount');
    offMount.querySelector('.pae-officer-start-btn').click();
    offMount.querySelector('.pae-officer-play-q').click();
    expect(audioCalls.at(-1).src).toMatch(/^\.\/pae_bridge_audio\/uscis-civics-\d{3}\.mp3$/);
    offMount.querySelector('.pae-officer-accurate-btn').click();
    $('officer-version').value = '2008';
    $('officer-version').dispatchEvent(new win.Event('change'));
    expect(offMount.querySelector('.pae-officer-scorebar')).toBeNull();
    expect($('uscis-version').value).toBe('2008');
    offMount.querySelector('.pae-officer-start-btn').click();
    for (let i = 0; i < 6; i += 1) offMount.querySelector('.pae-officer-accurate-btn').click();
    expect(offMount.textContent).toContain('Practice goal reached');
    expect($('uscis-maine-officeholders').textContent).toContain('maine.gov');
    click('uscis-officeholders-print-btn');
    expect($('printed').textContent).toContain('Governor of Maine');

    // 4. PAE 4-Step Roadmap in Study Hours tab
    click('studio-tab-hours');
    expect($('pae-roadmap-card').querySelectorAll('.pae-roadmap-step')).toHaveLength(4);
    expect($('pae-roadmap-card').textContent).toContain('14 Locust St');

    // Clear all wipes Resume contact fields, Vocab mastered count, and USCIS Officer mock cleanly
    click('pae-next-student-btn');
    expect(resMount.querySelector('.pae-resume-preview').textContent).toContain('[Your Name]');
    expect(resMount.querySelector('.pae-resume-preview').textContent).not.toContain('Sam Portland');
    expect(vocMount.textContent).toContain('0 of 60 mastered');
    expect($('civics-version').value).toBe('general');
    expect($('officer-6520-sync').disabled).toBe(true);
  });

  it('supports Phase 16 CASAS Listening STEPS, HiSET Chart/Experiment Lab, Score 2/4/6 Model Essays, Maine Paycheck/Budget Simulator, and deep-links', () => {
    const audioCalls = [];
    const { win, $, click } = openFile({
      url: 'https://alloflow.example/pae-library.html#tab=casas&sub=listening',
      beforeParse(w) {
        w.Audio = class FakeAudio {
          constructor(src) { this.src = src || ''; this.playbackRate = 1; }
          canPlayType() { return 'probably'; }
          play() { audioCalls.push({ src: this.src, rate: this.playbackRate }); return Promise.resolve(); }
          pause() {}
          removeAttribute() {}
        };
      },
    });

    // 1. Deep-link opened CASAS Listening STEPS with transcript hidden by default
    expect($('tab-casas').hidden).toBe(false);
    const listenMount = $('casas-listening-mount');
    expect(listenMount.querySelectorAll('[data-casas-listen-efl]')).toHaveLength(7);
    expect(listenMount.querySelector('.pae-listen-transcript').hidden).toBe(true);
    listenMount.querySelector('.pae-casas-listen-play').click();
    expect(audioCalls.at(-1)).toEqual({ src: './pae_bridge_audio/casas-listen-01.mp3', rate: 1 });
    listenMount.querySelector('.pae-casas-listen-trans-btn').click();
    expect(listenMount.querySelector('.pae-listen-transcript').hidden).toBe(false);

    // 2. HiSET Science & Social Chart/Experiment Lab + Annotated Model Essays
    click('studio-tab-hiset');
    const chartMount = $('hiset-chart-lab-mount');
    expect(chartMount.querySelector('.pae-chart-visual')).not.toBeNull();
    chartMount.querySelector('.pae-hiset-lab-listen').click();
    expect(audioCalls.at(-1)).toEqual({ src: './pae_bridge_audio/hiset-lab-01.mp3', rate: 1 });

    const essayMount = $('hiset-model-essays-mount');
    expect(essayMount.querySelectorAll('[data-model-score]')).toHaveLength(3);
    essayMount.querySelector('[data-model-score="6"]').click();
    expect(essayMount.querySelector('[data-model-score="6"]').getAttribute('aria-selected')).toBe('true');

    // 3. Maine Paycheck, Overtime & Monthly Budget Simulator + Clear All reset
    click('studio-tab-career');
    const budMount = $('maine-budget-mount');
    expect(budMount.querySelector('svg[data-budget-svg="stacked"]')).not.toBeNull();
    const wageIn = budMount.querySelector('[data-budget-field="wage"]');
    wageIn.value = '25';
    wageIn.dispatchEvent(new win.Event('input', { bubbles: true }));
    expect(budMount.textContent).toContain('$1150.00');
    click('pae-next-student-btn');
    expect(budMount.querySelector('[data-budget-field="wage"]').value).toBe('18.5');
  });

  it('supports Phase 17 Quick-Find activity search (resume, balance scale, listening, N-400), Escape/Clear-All reset, and language-specific download labels across all 16 locales', () => {
    const { win, $, click } = openFile({
      url: 'https://alloflow.example/pae-library.html',
    });
    const input = $('pae-quick-find-input');
    const clearBtn = $('pae-quick-find-clear');
    const resultsBox = $('pae-quick-find-results');
    const list = $('pae-quick-find-list');
    expect(input).not.toBeNull();
    expect(resultsBox.hidden).toBe(true);
    expect(clearBtn.hidden).toBe(true);

    const typeQuery = q => {
      input.value = q;
      input.dispatchEvent(new win.Event('input', { bubbles: true }));
    };

    // 1. "resume" -> Career Resume & Cover Letter Workshop
    typeQuery('resume');
    expect(resultsBox.hidden).toBe(false);
    expect(clearBtn.hidden).toBe(false);
    const resumeHits = list.querySelectorAll('button.quick-find-hit');
    expect(resumeHits.length).toBeGreaterThanOrEqual(1);
    expect(resumeHits.length).toBeLessThanOrEqual(6);
    expect(resumeHits[0].dataset.quickFindId).toBe('career-resume');
    resumeHits[0].click();
    expect($('tab-career').hidden).toBe(false);
    expect(resultsBox.hidden).toBe(true);
    expect(input.value).toBe('');

    // 2. "balance scale" -> HiSET Math Quick Lesson + Visual Math Balance Scale manipulative
    click('studio-tab-dashboard');
    typeQuery('balance scale');
    const balHits = list.querySelectorAll('button.quick-find-hit');
    expect(balHits.length).toBeGreaterThanOrEqual(1);
    expect(balHits[0].dataset.quickFindId).toBe('visual-math-manipulatives');
    balHits[0].click();
    expect($('quick-lesson-view').hidden).toBe(false);
    expect($('ql-visual-math-mount').hidden).toBe(false);
    expect($('ql-visual-math-mount').querySelector('svg[data-vmath-svg="balance"]')).not.toBeNull();

    // 3. "listening" -> CASAS Listening STEPS Audio-First Studio
    click('ql-done-btn');
    click('studio-tab-dashboard');
    typeQuery('listening');
    const listenHits = list.querySelectorAll('button.quick-find-hit');
    expect(listenHits[0].dataset.quickFindId).toBe('casas-listening');
    listenHits[0].click();
    expect($('tab-casas').hidden).toBe(false);

    // 4. "N-400" -> USCIS tab with N-400 sub-tab active
    click('studio-tab-dashboard');
    typeQuery('N-400');
    const n400Hits = list.querySelectorAll('button.quick-find-hit');
    expect(n400Hits[0].dataset.quickFindId).toBe('uscis-n400');
    n400Hits[0].click();
    expect($('tab-uscis').hidden).toBe(false);
    expect($('uscis-tab-n400').getAttribute('aria-selected')).toBe('true');

    // 5. "model essay" opens #more-tools-hiset disclosure automatically
    click('studio-tab-dashboard');
    typeQuery('model essay');
    const essayHits = list.querySelectorAll('button.quick-find-hit');
    expect(essayHits[0].dataset.quickFindId).toBe('hiset-model-essays');
    essayHits[0].click();
    expect($('tab-hiset').hidden).toBe(false);
    expect($('more-tools-hiset').open).toBe(true);

    // 6. Broad query caps results at 6 max, Escape clears cleanly, and Clear All wipes active search
    click('studio-tab-dashboard');
    typeQuery('a');
    expect(list.querySelectorAll('button.quick-find-hit').length).toBeLessThanOrEqual(6);
    input.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    expect(input.value).toBe('');
    expect(resultsBox.hidden).toBe(true);
    expect(clearBtn.hidden).toBe(true);

    typeQuery('paystub');
    expect(resultsBox.hidden).toBe(false);
    click('pae-next-student-btn');
    expect(input.value).toBe('');
    expect(resultsBox.hidden).toBe(true);

    // 7. Localized Quick-Find strings & size-free offline labels across all 16 locales
    const rawI18n = JSON.parse(readFileSync(resolve('dev-tools/pae-study/ui_i18n.json'), 'utf8'));
    expect(rawI18n.order).toHaveLength(16);
    for (const code of rawI18n.order) {
      const s = rawI18n.languages[code].strings;
      expect(s.offlineHomeSaveBtn, `${code}.offlineHomeSaveBtn`).not.toMatch(/[0-9]\s*(?:MB|Mo|ميجابايت)/);
      expect(s.quickFindLabel, `${code}.quickFindLabel`).toBeTruthy();
      expect(s.quickFindPlaceholder, `${code}.quickFindPlaceholder`).toBeTruthy();
      expect(s.quickFindClear, `${code}.quickFindClear`).toBeTruthy();
      expect(s.quickFindEmpty, `${code}.quickFindEmpty`).toBeTruthy();
    }
    expect(page).toContain('Save for Offline Home Use');
    expect($('pae-offline-save-btn').textContent).not.toContain('~80 MB');
  });

  it('supports Phase 18+19 16-language studio chrome, 8 spoken tab orientation guides, PPS Parent Bridge, Pre->Post Growth Chart SVG, Bilingual LESLLA audio, and Point-Tap-Speak cards', () => {
    const audioCalls = [];
    const { win, $, click } = openFile({
      url: 'https://alloflow.example/pae-library.html',
      beforeParse(w) {
        w.Audio = class FakeAudio {
          constructor(src) { this.src = src || ''; this.playbackRate = 1; }
          canPlayType() { return 'probably'; }
          play() { audioCalls.push({ src: this.src, rate: this.playbackRate }); return Promise.resolve(); }
          pause() {}
          removeAttribute() {}
        };
      },
    });
    const rawI18n = JSON.parse(readFileSync(resolve('dev-tools/pae-study/ui_i18n.json'), 'utf8'));

    // 1. All 8 spoken home-language orientation buttons present & route EN -> lib-guide-<k>.mp3
    const guideKeys = ['welcome', 'esol', 'hiset', 'casas', 'uscis', 'diglit', 'career', 'hours'];
    for (const k of guideKeys) {
      const btn = win.document.querySelector('button.pae-home-guide-btn[data-guide-key="' + k + '"]');
      expect(btn, 'home-guide ' + k).not.toBeNull();
      btn.click();
      expect(audioCalls.at(-1).src).toBe('./pae_bridge_audio/lib-guide-' + k + '.mp3');
    }

    // 2. Switch across ar, so, km, fa -> spoken orientation URLs, live studio chrome, and Bilingual LESLLA audio
    click('studio-tab-esol');
    click('studio-tab-casas');
    click('studio-tab-career');
    click('studio-tab-dashboard');
    const setLang = code => {
      $('ui-lang').value = code;
      $('ui-lang').dispatchEvent(new win.Event('change', { bubbles: true }));
    };
    for (const code of ['ar', 'so', 'km', 'fa']) {
      setLang(code);
      const s = rawI18n.languages[code].strings;
      win.document.querySelector('button.pae-home-guide-btn[data-guide-key="esol"]').click();
      expect(audioCalls.at(-1).src).toBe('./pae_bridge_audio/' + code + '/lib-guide-esol.mp3');
      expect($('read-along-lab-mount').querySelector('.pae-ra-listen-btn').textContent).toBe(s.studioListen);
      expect($('vocab-flashcard-mount').querySelector('.pae-vocab-flip-btn').textContent).toBe(s.studioFlipCard);
      expect($('casas-listening-mount').querySelector('.pae-casas-listen-play').textContent).toBe(s.studioListen);
      expect($('career-resume-mount').querySelector('.pae-resume-print-btn').textContent).toBe(s.studioPrint);
      const numHomeBtn = $('prelit-numeracy-mount').querySelector('.pae-num-home-btn');
      expect(numHomeBtn.hidden).toBe(false);
      numHomeBtn.click();
      expect(audioCalls.at(-1).src).toBe('./pae_bridge_audio/' + code + '/leslla-num-money-01.mp3');
    }

    // 3. Point, Tap & Speak Communication Cards (5 settings, bilingual EN + AR RTL playback)
    setLang('ar');
    click('studio-tab-esol');
    expect($('tap-speak-cats').querySelectorAll('button')).toHaveLength(5);
    const firstCard = $('tap-speak-grid').querySelector('.tap-speak-card');
    expect(firstCard).not.toBeNull();
    expect(firstCard.querySelector('.tap-speak-half.is-home').getAttribute('dir')).toBe('rtl');
    firstCard.querySelector('.tap-speak-half.is-en .tap-speak-play-btn').click();
    expect(audioCalls.at(-1).src).toContain('/en/');
    firstCard.querySelector('.tap-speak-half.is-home .tap-speak-play-btn').click();
    expect(audioCalls.at(-1).src).toContain('/ar/');

    // 4. PPS Parent & Family Digital Bridge + Quick-Find jump + Clear All wipe
    setLang('en');
    click('studio-tab-dashboard');
    const qf = $('pae-quick-find-input');
    qf.value = 'infinite campus';
    qf.dispatchEvent(new win.Event('input', { bubbles: true }));
    const ppsHit = $('pae-quick-find-list').querySelector('button.quick-find-hit');
    expect(ppsHit.dataset.quickFindId).toBe('pps-parent-bridge');
    ppsHit.click();
    expect($('tab-diglit').hidden).toBe(false);
    expect($('pps-parent-bridge-mount').textContent).toContain('Sample Student');
    $('pps-parent-bridge-mount').querySelector('[data-pps-item-id="pps-campus-01"] [data-choice-idx="0"]').click();
    expect($('pps-parent-bridge-mount').textContent).toContain('1 of 11 completed');
    click('pae-next-student-btn');
    expect($('pps-parent-bridge-mount').textContent).toContain('0 of 11 completed');

    // 5. Pre -> Post Diagnostic Growth SVG Chart inside Diagnostic summary AND Waitlist Study Summary Slip (screen + print)
    click('diag-start-a');
    click('diag-submit');
    expect($('diag-results').hidden).toBe(true);
    expect($('diag-incomplete').hidden).toBe(false);
    for (let i = 0; i < 15; i++) {
      $('diag-choices').querySelector('input').click();
      if (i < 14) click('diag-next');
    }
    click('diag-submit');
    expect($('diag-growth-chart-mount').hidden).toBe(false);
    expect($('diag-growth-chart-mount').querySelector('svg[data-diag-growth-svg="strands"]')).not.toBeNull();
    expect($('waitlist-slip-preview').querySelector('svg[data-diag-growth-svg="strands"]')).not.toBeNull();
    click('waitlist-slip-print-btn');
    expect($('printed').querySelector('svg[data-diag-growth-svg="strands"]')).not.toBeNull();
  });

  it('supports Phase 20 lazy tab mounting, Bridge<->Library continuity handoff, 45 static data-i18n bindings, <=6 polite live regions, and deterministic focus/Escape handoff', async () => {
    const rawStudyHtml = readFileSync(resolve('dev-tools/pae-study/study.html'), 'utf8');
    const rawI18n = JSON.parse(readFileSync(resolve('dev-tools/pae-study/ui_i18n.json'), 'utf8'));

    // 1. Static study.html aria-live="polite" consolidated to <= 6 regions + dedicated announcer
    const politeMatches = rawStudyHtml.match(/aria-live="polite"/g) || [];
    expect(politeMatches.length).toBeLessThanOrEqual(6);
    expect(politeMatches.length).toBeGreaterThanOrEqual(4);
    expect(rawStudyHtml).toContain('id="pae-polite-announcer"');

    // 2. Pillar 1: Lazy tab mounting — only #tab-dashboard mounts on boot; inactive tabs mount on demand
    const boot = openFile({ url: 'https://alloflow.example/pae-library.html' });
    expect(boot.win.__paePerf.mountedTabs()).toEqual(['tab-dashboard']);
    expect(boot.win.__paePerf.isTabMounted('tab-dashboard')).toBe(true);
    expect(boot.$('tab-dashboard').dataset.mounted).toBe('true');
    for (const lazyTab of ['tab-esol', 'tab-hiset', 'tab-casas', 'tab-uscis', 'tab-diglit', 'tab-career', 'tab-hours']) {
      expect(boot.win.__paePerf.isTabMounted(lazyTab), lazyTab).toBe(false);
      expect(boot.$(lazyTab).dataset.mounted, lazyTab).toBeUndefined();
    }
    const bootNodes = boot.win.document.querySelectorAll('*').length;

    // Clicking ESOL mounts tab-esol on demand
    boot.click('studio-tab-esol');
    expect(boot.win.__paePerf.isTabMounted('tab-esol')).toBe(true);
    expect(boot.$('tab-esol').dataset.mounted).toBe('true');
    expect(boot.$('prelit-alpha-grid').children.length).toBe(26);
    expect(boot.$('read-along-lab-mount').children.length).toBeGreaterThan(0);

    // Quick-Find jump mounts tab-uscis on demand, focuses target, and announces via #pae-polite-announcer
    boot.click('studio-tab-dashboard');
    const qfInput = boot.$('pae-quick-find-input');
    qfInput.value = 'N-400';
    qfInput.dispatchEvent(new boot.win.Event('input', { bubbles: true }));
    await vi.waitFor(() => expect(boot.$('pae-polite-announcer').textContent).toBe(rawI18n.languages.en.strings.findCount + ' · 1'));
    const n400Hit = boot.$('pae-quick-find-list').querySelector('button.quick-find-hit');
    n400Hit.click();
    expect(boot.win.__paePerf.isTabMounted('tab-uscis')).toBe(true);
    expect(boot.$('tab-uscis').dataset.mounted).toBe('true');
    expect(boot.$('civics-deck-grid').children.length).toBe(10);
    expect(boot.$('civics-deck-nav').textContent).toContain('1–10 / 100');
    expect(boot.win.document.activeElement).toBe(boot.$('uscis-tab-n400'));

    // Mount all remaining tabs and confirm substantial initial DOM node savings (>= 40%)
    for (const tabBtn of ['studio-tab-hiset', 'studio-tab-casas', 'studio-tab-diglit', 'studio-tab-career', 'studio-tab-hours']) {
      boot.click(tabBtn);
    }
    expect(boot.win.__paePerf.mountedTabs()).toHaveLength(8);
    const fullNodes = boot.win.document.querySelectorAll('*').length;
    expect(bootNodes).toBeLessThan(Math.round(fullNodes * 0.6));

    // 3. Pillar 4: All 45 static data-i18n bindings present and localize cleanly across LTR (es) and RTL (ar)
    const keys45 = [
      'comfortBarLabel', 'comfortScreenReader', 'comfortHighContrast', 'comfortThemeLight', 'comfortThemeWarm',
      'comfortThemeNight', 'comfortThemeAaa', 'comfortReadingRuler', 'comfortDyslexiaSpacing', 'comfortLargeText',
      'comfortFocusMode', 'comfortProjectorMode', 'comfortStartTour',
      'dashGoalHeading', 'dashQuickFindHeading', 'dashDiagnosticHeading', 'dashDiagnosticStartBtn',
      'dashDiagnosticRetakeBtn', 'dashStudyPlanHeading', 'dashPracticeRunnerHeading', 'dashBackupHeading',
      'dashOfflinePackHeading', 'dashSummarySlipHeading', 'dashClearAllBtn', 'dashReturnGuidedBtn',
      'prelitSubAlphabet', 'prelitSubSightWords', 'prelitSubSigns', 'prelitSubSpoken', 'prelitSubMath',
      'prelitSubNumbers', 'prelitSubTapSpeak',
      'secEsolHeading', 'secReadAlongHeading', 'secPronunciationHeading', 'secHisetHeading',
      'secHisetEssayHeading', 'secHisetChartsHeading', 'secCasasHeading', 'secUscisHeading',
      'secDiglitHeading', 'secPpsParentHeading', 'secCareerHeading', 'secPaycheckHeading', 'secHoursHeading',
    ];
    expect(keys45).toHaveLength(45);
    for (const code of ['es', 'ar']) {
      boot.$('ui-lang').value = code;
      boot.$('ui-lang').dispatchEvent(new boot.win.Event('change', { bubbles: true }));
      const enStrs = rawI18n.languages.en.strings;
      const locStrs = rawI18n.languages[code].strings;
      for (const k of keys45) {
        const node = boot.win.document.querySelector('[data-i18n="' + k + '"]');
        expect(node, `${code} missing [data-i18n="${k}"]`).not.toBeNull();
        expect(node.textContent, `${code}.${k}`).toBe(locStrs[k]);
        expect(node.textContent, `${code}.${k} must differ from EN`).not.toBe(enStrs[k]);
      }
    }

    // 4. Pillar 4: Deterministic keyboard focus handoff & Escape trigger restoration (Quick Lesson + Director Tour)
    boot.$('ui-lang').value = 'en';
    boot.$('ui-lang').dispatchEvent(new boot.win.Event('change', { bubbles: true }));
    boot.click('studio-tab-dashboard');
    const qlTrigger = boot.$('domains').querySelector('[data-lesson-domain="hiset-reading"]');
    qlTrigger.focus();
    qlTrigger.click();
    expect(boot.$('quick-lesson-view').hidden).toBe(false);
    expect(boot.win.document.activeElement).toBe(boot.$('ql-title'));
    boot.win.document.dispatchEvent(new boot.win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(boot.$('quick-lesson-view').hidden).toBe(true);
    expect(boot.win.document.activeElement).toBe(boot.$('domains').querySelector('[data-lesson-domain="hiset-reading"]'));

    // Quick-Find -> Quick Lesson -> Escape restores focus cleanly to #pae-quick-find-input
    qfInput.focus();
    qfInput.value = 'balance scale';
    qfInput.dispatchEvent(new boot.win.Event('input', { bubbles: true }));
    qfInput.dispatchEvent(new boot.win.KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    boot.win.document.activeElement.click();
    expect(boot.$('quick-lesson-view').hidden).toBe(false);
    expect(boot.win.document.activeElement).toBe(boot.$('ql-title'));
    boot.win.document.dispatchEvent(new boot.win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(boot.$('quick-lesson-view').hidden).toBe(true);
    expect(boot.win.document.activeElement).toBe(qfInput);

    expect(boot.$('pae-director-tour').getAttribute('role')).toBe('region');
    expect(boot.$('pae-director-tour').getAttribute('aria-label')).toBeTruthy();
    boot.$('pae-settings').open = true;
    boot.$('pae-start-tour-btn').focus();
    boot.click('pae-start-tour-btn');
    expect(boot.$('pae-director-tour').hidden).toBe(false);
    expect(boot.win.document.activeElement).toBe(boot.$('director-tour-title'));
    boot.click('tour-next');
    expect(boot.$('tour-step-badge').textContent).toBe('Step 2 of 6');
    expect(boot.win.document.activeElement).toBe(boot.$('director-tour-title'));
    await vi.waitFor(() => expect(boot.$('pae-polite-announcer').textContent).toContain('Step 2 of 6'));
    boot.win.document.dispatchEvent(new boot.win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(boot.$('pae-director-tour').hidden).toBe(true);
    expect(boot.win.document.activeElement).toBe(boot.$('pae-settings-label'));

    // 5. Pillar 3: Bridge <-> Library continuity handoff (incoming params, goal routing, outgoing sync, hash precedence, sanitization)
    const handoff = openFile({
      url: 'https://alloflow.example/pae-library.html?lang=es&theme=night&large=1&quiet=1&goal=drive&shared=1',
    });
    expect(handoff.win.document.documentElement.lang).toBe('es');
    expect(handoff.win.document.documentElement.dataset.theme).toBe('night');
    expect(handoff.win.document.body.classList.contains('large-text')).toBe(true);
    expect(handoff.win.document.documentElement.dataset.udlSrQuiet).toBe('1');
    expect(handoff.$('tab-career').hidden).toBe(false);
    expect(handoff.win.__paePerf.isTabMounted('tab-career')).toBe(true);
    expect(handoff.$('v4-exam-tab-cdl').getAttribute('aria-selected')).toBe('true');
    expect(handoff.$('cdl-timed-exam-mount').hidden).toBe(false);
    const retUrl1 = new URL(handoff.$('pae-return-guided').href);
    expect(retUrl1.searchParams.get('lang')).toBe('es');
    expect(retUrl1.searchParams.get('shared')).toBe('1');
    expect(retUrl1.searchParams.get('theme')).toBe('night');
    expect(retUrl1.searchParams.get('large')).toBe('1');
    expect(retUrl1.searchParams.get('quiet')).toBe('1');

    // Dynamic outgoing sync when comfort controls change
    handoff.click('pae-theme-contrast');
    handoff.click('pae-large-text-toggle');
    handoff.click('pae-sr-quiet');
    const retUrl2 = new URL(handoff.$('pae-return-guided').href);
    expect(retUrl2.searchParams.get('theme')).toBe('contrast');
    expect(retUrl2.searchParams.get('large')).toBeNull();
    expect(retUrl2.searchParams.get('quiet')).toBeNull();

    // health goal -> Career + CNA timed exam; explicit hash overrides goal; malformed/PII params ignored
    const health = openFile({ url: 'https://alloflow.example/pae-library.html?goal=health' });
    expect(health.$('tab-career').hidden).toBe(false);
    expect(health.$('v4-exam-tab-cna').getAttribute('aria-selected')).toBe('true');
    expect(health.$('cna-timed-exam-mount').hidden).toBe(false);

    const hashOverride = openFile({ url: 'https://alloflow.example/pae-library.html?theme=warm&goal=drive#tab=esol' });
    expect(hashOverride.win.document.documentElement.dataset.theme).toBe('warm');
    expect(hashOverride.$('tab-esol').hidden).toBe(false);
    expect(hashOverride.win.__paePerf.isTabMounted('tab-career')).toBe(false);

    const sanitized = openFile({ url: 'https://alloflow.example/pae-library.html?theme=evil&goal=hack&name=SecretName' });
    expect(sanitized.win.document.documentElement.dataset.theme).toBeUndefined();
    expect(sanitized.$('tab-dashboard').hidden).toBe(false);
    expect(sanitized.$('pae-return-guided').href).not.toContain('SecretName');
    expect(sanitized.$('pae-return-guided').href).not.toContain('evil');

    // 6. RTL polish: Guided Reader launch button localizes via comfortGuidedReader + English USCIS intro carries lang=en dir=ltr
    const arBoot = openFile({ url: 'https://alloflow.example/pae-library.html?lang=ar&goal=citizen' });
    const grBtn = arBoot.$('gr-launch-btn');
    if (grBtn) {
      await vi.waitFor(() => expect(grBtn.textContent).toBe(rawI18n.languages.ar.strings.comfortGuidedReader));
      expect(grBtn.dataset.i18n).toBe('comfortGuidedReader');
      expect(grBtn.hasAttribute('dir')).toBe(false);
    }
    const uscisIntro = arBoot.$('uscis-suite').querySelector(':scope > p.small');
    expect(uscisIntro).not.toBeNull();
    expect(uscisIntro.getAttribute('lang')).toBe('en');
    expect(uscisIntro.getAttribute('dir')).toBe('ltr');
  });
});

describe('Test Prep Hub study download', () => {
  it('keeps the latest independent response to each question in matching packs only', () => {
    const entry = entryFor(hiset);
    const raw = JSON.parse(publicFile(entry.packUrl));
    const content = Hub.resolvePackContentIdentity(raw, entry);
    const first = raw.items[0];
    const progress = Hub.recordAttempt({}, { ...raw, items: [first] }, { [first.id]: first.answerIndex }, {}, Date.now(), content);
    expect(Hub.paeStudySnapshot(progress).marks).toEqual({ [first.id]: true });
    const attempt = progress.attempts[0];
    const changed = { ...attempt, completedAt: attempt.completedAt + 1, label: 'sensitive',
      assistedItemIds: ['hiset-002'], itemResults: { 'hiset-001': { correct: false }, 'hiset-002': { correct: true },
        'casas-001': { correct: true }, 'hiset-101': { correct: true }, '</script>': { correct: true } } };
    const newer = { ...attempt, completedAt: attempt.completedAt + 2 };
    const snapshot = Hub.paeStudySnapshot({ attempts: [changed, attempt, { ...newer, timedOut: true },
      { ...newer, mode: 'guided-review' }, { ...newer, packContentFingerprint: 'sha256:' + '0'.repeat(64) }] });
    expect(snapshot).toEqual({ pack: hiset.id, marks: { 'hiset-001': false } });
  });

  it.each([false, true])('uses the correct site root for both links and verified downloads without sending scores (desktop %s)', async desktop => {
    const prior = location.href;
    history.replaceState(null, '', '/app/index.html');
    vi.stubGlobal('_isDesktopBundledApp', desktop);
    const { createRoot } = require(resolve('desktop/web-app/node_modules/react-dom/client'));
    const { act } = React;
    const save = vi.fn(() => 'blob:study');
    let bytes = Buffer.from('stale page');
    const request = vi.fn(async uri => String(uri).includes('pack_manifest.json')
      ? new Response(JSON.stringify(manifest)) : new Response(bytes));
    vi.stubGlobal('fetch', request);
    vi.stubGlobal('crypto', webcrypto);
    vi.stubGlobal('Blob', Blob);
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
    vi.stubGlobal('URL', class extends URL { static createObjectURL = save; static revokeObjectURL = vi.fn(); });
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    const entry = entryFor(hiset);
    const raw = JSON.parse(publicFile(entry.packUrl));
    Hub.recordAttempt({}, { ...raw, items: [raw.items[0]] }, { 'hiset-001': raw.items[0].answerIndex }, {}, Date.now(),
      { ...Hub.resolvePackContentIdentity(raw, entry), label: 'sensitive local note' });
    const host = document.createElement('div');
    document.body.append(host);
    const root = createRoot(host);
    try {
      await act(async () => root.render(React.createElement(Hub.TestPrepHub, { isOpen: true, onClose() {} })));
      const card = host.querySelector('[data-test-prep-pae-study]');
      const button = card.querySelector('[data-pae-save]');
      expect(button.textContent).toContain('with my scores');
      const link = card.querySelector('a');
      expect(link.href).toMatch(/\/pae-study\.html\?v=[0-9a-f]{12}$/);
      expect(link.rel).toContain('noreferrer');
      const libraryLink = card.querySelector('a[href*="pae-library.html"]');
      const prefix = desktop ? '/app/' : '/';
      expect(new URL(link.href).pathname).toBe(prefix + 'pae-study.html');
      expect(new URL(libraryLink.href).pathname).toBe(prefix + 'pae-library.html');
      expect(libraryLink.href).toMatch(/\/pae-library\.html\?v=[0-9a-f]{12}$/);
      expect(libraryLink.rel).toContain('noreferrer');
      expect(request.mock.calls.filter(([url]) => String(url).includes('pae-library'))).toHaveLength(0);
      expect(request.mock.calls.filter(([url]) => String(url).includes('pae-study'))).toHaveLength(0);
      async function download() {
        await act(async () => button.click());
        for (let i = 0; i < 50 && button.disabled; ++i) {
          await act(async () => new Promise(resolve => setTimeout(resolve, 10)));
        }
      }
      await download();
      expect(card.textContent).toContain('could not be verified');
      expect(save).not.toHaveBeenCalled();
      bytes = Buffer.from(page);
      await download();
      const requests = request.mock.calls.filter(([url]) => String(url).includes('pae-library'));
      expect(requests).toHaveLength(2);
      for (const [url, options] of requests) {
        expect(new URL(url, location.href).href).toBe(libraryLink.href);
        expect(options.credentials).toBe('omit');
        expect(options.referrerPolicy).toBe('no-referrer');
        expect(options.body).toBeUndefined();
      }
      expect(save).toHaveBeenCalledOnce();
      const html = await save.mock.calls[0][0].text();
      expect(html.includes('sensitive local note')).toBe(false);
      expect(openFile({ html }).$('coverage').textContent).toBe('1 of 100 tried');
    } finally {
      await act(async () => root.unmount());
      host.remove();
      history.replaceState(null, '', prior);
    }
  });
});
