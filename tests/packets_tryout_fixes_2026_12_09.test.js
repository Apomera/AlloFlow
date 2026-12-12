// @vitest-environment jsdom
// 2026-12-09, fixes for a first teacher tryout (from the owner's review "Packets review and next languages"):
// 1. A Word Sounds file made with ONE home language opens in it (with several it opens in English, as before), and the
//    two code-name lists and the "Type a name instead" button carry that language too. A shared device goes back to it
//    for the next student.
// 2. The maker shows the home-language choice in view on step 3, under Title (it was in a closed fold).
// 3. The front page says about 10 minutes for Word Sounds practice (the maker's own estimate for its usual length).
// 5. Step 1 shows three help choices; Guided practice and Choose myself are in "More help choices".
// 7. Shared-device mode is described in plain words.
import { describe, it, expect } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const read = (f) => readFileSync(f, 'utf8');
const core = new Function(read('word_sounds_core.js') + ';return createWordSoundsCore();')();
delete window.AlloWordSoundsTakeHome;
new Function(read('word_sounds_take_home_loader.js'))();
const TH = window.AlloWordSoundsTakeHome;
const SB = require('../packets_station_bilingual.js');
const squash = (s) => String(s || '').replace(/\s+/g, ' ').trim();

const wav = (tag) => { const b = Buffer.alloc(64); b.write('RIFF'); b.write('WAVE', 8); b.write(String(tag).slice(0, 8), 44); return b.toString('base64'); };
const uri = (tag) => 'data:audio/wav;base64,' + wav(tag);
const BANKS = {
  isolation: { '1st': uri('q1'), '2nd': uri('q2'), '3rd': uri('q3') },
  phonemes: { k: uri('k'), a: uri('a'), t: uri('t'), m: uri('m'), p: uri('p'), s: uri('s') },
  instructions: { fb_great_job: uri('gj'), fb_try_again_listen: uri('ta') },
};
const word = (w, position, correct, options) => ({ word: w, targetWord: w, term: w, _ttsAssets: { [w]: { mime: 'audio/wav', base64: wav(w) } }, activityItems: { isolation: { position, correctSound: correct, options } } });
function build(langs, extra) {
  const lesson = TH.lessonFromPack([word('cat', 0, 'k', ['k', 'a', 't', 'm']), word('map', 2, 'p', ['m', 'a', 'p', 's'])], { core, banks: BANKS, title: 'Short a', lessonId: 'L-tryout' }).lesson;
  lesson.homeLanguages = langs;
  Object.assign(lesson, extra || {});
  return TH.buildHtml(lesson, { core, stationBilingual: SB });
}
function open(html) {
  const dom = new JSDOM(html, { runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://take-home.test/', beforeParse(w) {
    w.Audio = class { constructor() { this.src = ''; } play() { setTimeout(() => { if (this.onended) this.onended(); }, 0); return Promise.resolve(); } pause() {} };
    w.HTMLMediaElement.prototype.play = function () { return Promise.resolve(); };
    w.HTMLMediaElement.prototype.pause = function () {};
    w.HTMLElement.prototype.scrollIntoView = function () {};
  } });
  return { dom, w: dom.window, d: dom.window.document };
}
const tick = () => new Promise((r) => setTimeout(r, 20));

describe('1. the student file opens in the one home language the teacher picked', () => {
  it('one language (Portuguese): pressed when the file opens, and the name lists and button say it too', async () => {
    const t = open(build(['pt']));
    await tick();
    const btn = t.d.querySelector('[data-bilingual-bar] button[data-bilingual-lang="pt"]');
    expect(btn.getAttribute('aria-pressed')).toBe('true');
    expect(t.d.getElementById('learner-adj').options[0].textContent).toBe('Pick an adjective / Escolha um adjetivo');
    expect(t.d.getElementById('learner-animal').options[0].textContent).toBe('Pick an animal / Escolha um animal');
    expect(t.d.querySelector('[data-name-mode]').getAttribute('data-bi-label')).toBe('Digitar um nome');
    // The values stay English: the results name the student the same way in any language.
    expect(t.d.getElementById('learner-adj').options[1].value).toBe(t.d.getElementById('learner-adj').options[1].textContent);
    // Pressed off: English only, and the lists say English only.
    btn.click();
    await tick();
    expect(btn.getAttribute('aria-pressed')).toBe('false');
    expect(t.d.getElementById('learner-adj').options[0].textContent).toBe('Pick an adjective');
    expect(t.d.querySelector('[data-name-mode]').hasAttribute('data-bi-label')).toBe(false);
    t.dom.window.close();
  });

  it('several languages: opens in English, as before (no one language is the student\'s)', async () => {
    const t = open(build(['pt', 'es']));
    await tick();
    expect(t.d.querySelector('[data-bilingual-bar] button[data-bilingual-lang=""]').getAttribute('aria-pressed')).toBe('true');
    expect(t.d.getElementById('learner-adj').options[0].textContent).toBe('Pick an adjective');
    t.dom.window.close();
  });

  it('every one of the 10 languages has the four name-picker words', () => {
    const t = open(build(['es']));
    const packs = JSON.parse(/var lesson=(.*);\nvar labels=/.exec(build(['es', 'pt', 'fr', 'ar', 'vi', 'zh', 'so', 'ht', 'sw', 'fa']))[1]).bilingual.packs;
    expect(Object.keys(packs).sort()).toEqual(['ar', 'es', 'fa', 'fr', 'ht', 'pt', 'so', 'sw', 'vi', 'zh']);
    for (const code of Object.keys(packs)) {
      for (const k of ['pick_adjective', 'pick_animal', 'type_name_instead', 'pick_code_instead']) {
        expect(typeof packs[code].strings[k], code + ' ' + k).toBe('string');
        expect(packs[code].strings[k].length, code + ' ' + k).toBeGreaterThan(2);
      }
    }
    t.dom.window.close();
  });

  it('reset() goes back to the language the file opened in (the next student on a shared device)', () => {
    const dom = new JSDOM('<!doctype html><html><body><div id="bar"></div></body></html>');
    const doc = dom.window.document;
    const el = (tag, attrs, kids) => { const n = doc.createElement(tag); Object.entries(attrs || {}).forEach(([k, v]) => { if (k === 'on') Object.entries(v).forEach(([e, f]) => n.addEventListener(e, f)); else if (k === 'text') n.textContent = v; else n.setAttribute(k, v); }); (kids || []).forEach((c) => c && n.appendChild(c)); return n; };
    const data = SB.bilingualBundle(['pt']);
    const bi = SB.takeHomeBilingual({ doc, el, lesson: { bilingual: data }, bar: doc.getElementById('bar') });
    expect(bi.lang()).toBe('pt');
    bi.setLang('');
    expect(bi.lang()).toBe('');
    bi.reset();
    expect(bi.lang()).toBe('pt');
    dom.window.close();
  });
});

describe('2, 5, 7. the maker page', () => {
  const doc = new JSDOM(read('packets-make.html')).window.document;
  const inClosedFold = (node) => { for (let n = node.parentElement; n; n = n.parentElement) if (n.tagName === 'DETAILS') return true; return false; };

  it('2. the home-language block is in view on step 3, right after Title, and not in any fold', () => {
    const block = doc.getElementById('home-lang-block');
    expect(block.closest('#step-3')).not.toBeNull();
    expect(inClosedFold(block)).toBe(false);
    const picker = block.querySelector('#home-language-choices');
    expect(picker.open).toBe(false);
    expect(picker.querySelector('summary').textContent).toContain('home language');
    expect(picker.contains(doc.getElementById('bilingual-langs'))).toBe(true);
    expect(doc.getElementById('home-language-now').textContent).toBe('English only');
    expect(doc.getElementById('save').closest('details')).toBeNull();
    let prev = block.previousElementSibling;
    expect(prev.id).toBe('title-field');
    expect(squash(doc.querySelector('#station-bilingual-fold > summary').textContent)).toBe('Shared devices and footer');
    expect(doc.getElementById('station-bilingual-fold').contains(doc.getElementById('bilingual-langs'))).toBe(false);
  });

  it('5. Practice or check shows three choices, with Guided practice and Choose myself in "More help choices"', () => {
    const radios = [...doc.querySelectorAll('input[name="help-mode"]')];
    const help = doc.getElementById('help-choices');
    expect(help.open).toBe(false);
    expect(help.querySelector('summary').textContent).toContain('Practice or check');
    expect(radios.filter((r) => r.closest('details') === help).map((r) => r.value)).toEqual(['standard', 'dynamic', 'check']);
    expect([...doc.querySelectorAll('#more-help-modes input[name="help-mode"]')].map((r) => r.value)).toEqual(['practice', 'custom']);
    expect(squash(doc.querySelector('#more-help-modes > summary').textContent)).toBe('More help choices');
  });

  it('7. shared-device mode in plain words (no "encrypted QR deck", no "zero browser storage")', () => {
    const label = squash(doc.getElementById('f-station-mode').closest('label').textContent);
    const hint = squash(doc.getElementById('station-mode-hint').textContent);
    expect(label).toBe('Shared device mode');
    expect(hint).not.toMatch(/deck|encrypted|zero browser storage|Station Mode/i);
    expect(hint).toContain('up to 15');
  });

  it('5. the maker opens "More help choices" when a choice inside it is the one chosen', () => {
    const js = read('packets-make.js');
    expect(js).toMatch(/\(mode === 'practice' \|\| mode === 'custom'\) && \$\('more-help-modes'\)\) \$\('more-help-modes'\)\.open = true/);
  });
});

describe('3. the front page time for Word Sounds practice', () => {
  it('says about 10 minutes, the maker\'s estimate for its usual length (half a minute a question)', () => {
    const front = read('packets.html');
    expect(front).toContain('<span>Practice · ~10 min (Phonics &amp; sounds)</span>'); // 2026-12-09: plain wording (owner)
    expect(front).not.toContain('~5 min (Word Sounds)');
  });
});
