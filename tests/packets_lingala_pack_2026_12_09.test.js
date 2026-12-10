// @vitest-environment jsdom
// 2026-12-09: Lingala (ln) written home-language pack for Packets.
// Seeded from the main app's lang/lingala.js where the English matched; the rest drafted. Not yet checked by a speaker.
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
const V = require('../packets_verify_core.js');

const wav = (tag) => { const b = Buffer.alloc(64); b.write('RIFF'); b.write('WAVE', 8); b.write(String(tag).slice(0, 8), 44); return b.toString('base64'); };
const uri = (tag) => 'data:audio/wav;base64,' + wav(tag);
const BANKS = {
  isolation: { '1st': uri('q1'), '2nd': uri('q2'), '3rd': uri('q3') },
  phonemes: { k: uri('k'), a: uri('a'), t: uri('t'), m: uri('m'), p: uri('p'), s: uri('s') },
  instructions: { fb_great_job: uri('gj'), fb_try_again_listen: uri('ta') },
};
const word = (w, position, correct, options) => ({ word: w, targetWord: w, term: w, _ttsAssets: { [w]: { mime: 'audio/wav', base64: wav(w) } }, activityItems: { isolation: { position, correctSound: correct, options } } });
function build(langs) {
  const lesson = TH.lessonFromPack([word('cat', 0, 'k', ['k', 'a', 't', 'm']), word('map', 2, 'p', ['m', 'a', 'p', 's'])], { core, banks: BANKS, title: 'Short a', lessonId: 'L-lingala' }).lesson;
  lesson.homeLanguages = langs;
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

describe('Lingala written pack', () => {
  it('has every key the other packs have, all filled in, with no English left in', () => {
    const ln = SB.LANGUAGES.ln;
    expect(ln).toBeTruthy();
    expect([ln.code, ln.name, ln.nativeName, ln.dir]).toEqual(['ln', 'Lingala', 'Lingála', 'ltr']);
    expect(SB.SUPPORTED_LANGUAGES).toContain('ln');
    expect(SB.listLanguages().map((l) => l.code)).toContain('ln');
    const esKeys = Object.keys(SB.LANGUAGES.es.strings).sort();
    expect(Object.keys(ln.strings).sort()).toEqual(esKeys);
    for (const k of esKeys) {
      expect(typeof ln.strings[k], k).toBe('string');
      expect(ln.strings[k].trim().length, k).toBeGreaterThan(0);
      expect(ln.strings[k], k).not.toMatch(/\b(the|and|your|with|without|please|pick|save|next)\b/i);
    }
    expect(ln.strings.directions_heading).toBe('Malako (Lingála)');
    expect(ln.strings.intro_check).toBe(SB.CHECK_INTROS.ln);
    // The family note names the button by the words on it.
    expect(ln.strings.family_note).toContain('"' + ln.strings.save_work + '"');
  });

  it('the Word Sounds maker offers Lingala even when the shared picker is missing', () => {
    expect(read('packets-make.js')).toContain("{ code: 'ln', label: 'Lingala (Ling\\u00e1la)' }");
  });

  it('a Word Sounds file made with Lingala carries only that pack, opens in it, and stays closed', async () => {
    const html = build(['ln']);
    const report = await V.verifyPacket(html);
    expect(report.ok).toBe(true);
    expect(report.result).toBe('closed');
    expect(html).not.toContain('Kiswahili');
    const t = open(html);
    await tick();
    const btn = t.d.querySelector('[data-bilingual-bar] button[data-bilingual-lang="ln"]');
    expect(btn.getAttribute('aria-pressed')).toBe('true');
    expect(t.d.getElementById('learner-adj').options[0].textContent).toBe('Pick an adjective / ' + SB.LANGUAGES.ln.strings.pick_adjective);
    expect(t.d.querySelector('[data-name-mode]').getAttribute('data-bi-label')).toBe(SB.LANGUAGES.ln.strings.type_name_instead);
    const banner = t.d.querySelector('[data-bilingual-banner="start"]');
    expect(banner.getAttribute('lang')).toBe('ln');
    expect(banner.getAttribute('dir')).toBe('ltr');
    expect(banner.textContent).toContain('Malako');
    t.dom.window.close();
  });
});
