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

function openFile({ scores, beforeParse, html = page } = {}) {
  if (scores) html = html.replace('id="pae-start" type="application/json">{}', () =>
    'id="pae-start" type="application/json">' + JSON.stringify(scores).replace(/</g, '\\u003c'));
  const { window: win } = new JSDOM(html, {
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
    expect(civics.filter(q => q.is6520)).toHaveLength(20);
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
    const html = await save.mock.calls[0][0].text();
    expect(html.includes('never-include')).toBe(false);
    expect(JSON.parse(html.match(/id="pae-start" type="application\/json">(.*?)<\/script>/)[1])).toEqual({
      pack: casas.id, marks: { 'hiset-001': true, 'casas-001': false }, spoken: { correct: 9, total: 10 },
    });
    const { $ } = openFile({ html });
    expect($('coverage').textContent).toBe('1 of 100 tried');
    expect($('last-oral').textContent).toContain('9 of 10');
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
