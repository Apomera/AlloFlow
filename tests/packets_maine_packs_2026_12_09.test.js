// @vitest-environment jsdom
// 2026-12-09: Kinyarwanda (rw), Kirundi (rn) and Pashto (ps) written home-language packs for Packets: Maine DOE
// translates its Language Use Survey into all three. Seeded from the main app's packs where the English matched and
// the wording was clean; the rest drafted. Not yet checked by a speaker.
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
  const lesson = TH.lessonFromPack([word('cat', 0, 'k', ['k', 'a', 't', 'm']), word('map', 2, 'p', ['m', 'a', 'p', 's'])], { core, banks: BANKS, title: 'Short a', lessonId: 'L-maine' }).lesson;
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

const NEW = [
  ['rw', 'Kinyarwanda', 'Ikinyarwanda', 'ltr', 'Amabwiriza (Ikinyarwanda)'],
  ['rn', 'Kirundi', 'Ikirundi', 'ltr', 'Amabwirizwa (Ikirundi)'],
  ['ps', 'Pashto', 'پښتو', 'rtl', 'لارښوونې (پښتو)'],
];

describe('Kinyarwanda, Kirundi and Pashto written packs', () => {
  it.each(NEW)('%s has every key the other packs have, all filled in, with no English left in', (code, name, nativeName, dir, heading) => {
    const p = SB.LANGUAGES[code];
    expect([p.code, p.name, p.nativeName, p.dir]).toEqual([code, name, nativeName, dir]);
    expect(SB.SUPPORTED_LANGUAGES).toContain(code);
    expect(SB.listLanguages().map((l) => l.code)).toContain(code);
    const esKeys = Object.keys(SB.LANGUAGES.es.strings).sort();
    expect(Object.keys(p.strings).sort()).toEqual(esKeys);
    for (const k of esKeys) {
      expect(typeof p.strings[k], k).toBe('string');
      expect(p.strings[k].trim().length, k).toBeGreaterThan(0);
      expect(p.strings[k], k).not.toMatch(/\b(the|and|your|with|without|please|pick|save|next|again)\b/i);
    }
    expect(p.strings.directions_heading).toBe(heading);
    expect(p.strings.intro_check).toBe(SB.CHECK_INTROS[code]);
    // The family note names the button by the words on it.
    expect(p.strings.family_note).toContain(p.strings.save_work);
    // The maker's own fallback list offers it too.
    expect(read('packets-make.js')).toContain("{ code: '" + code + "', label: '" + name + ' (');
  });

  it('Pashto is written in Arabic script with the Pashto letters, and none of the garbled main-app entries came along', () => {
    const all = Object.values(SB.LANGUAGES.ps.strings).join(' ');
    expect(all).toMatch(/[ټځڅډړږښګڼې]/); // Pashto-only letters
    expect(all).not.toMatch(/اا|حااول|اواپس|شراوع/); // doubled alef, "حااول", "اواپس", "شراوع"
    // No Latin letters except the QR code and the reading-tools button (Aa).
    expect(all.replace(/\b(QR|Aa)\b/g, '')).not.toMatch(/[A-Za-z]/);
  });

  it.each(NEW)('a Word Sounds file made with %s carries only that pack, opens in it, and stays closed', async (code, name, nativeName, dir) => {
    const html = build([code]);
    const report = await V.verifyPacket(html);
    expect(report.ok).toBe(true);
    expect(report.result).toBe('closed');
    expect(html).not.toContain('Kiswahili');
    const t = open(html);
    await tick();
    const btn = t.d.querySelector('[data-bilingual-bar] button[data-bilingual-lang="' + code + '"]');
    expect(btn.getAttribute('aria-pressed')).toBe('true');
    expect(t.d.getElementById('learner-adj').options[0].textContent).toBe('Pick an adjective / ' + SB.LANGUAGES[code].strings.pick_adjective);
    const banner = t.d.querySelector('[data-bilingual-banner="start"]');
    expect(banner.getAttribute('lang')).toBe(code);
    expect(banner.getAttribute('dir')).toBe(dir);
    t.dom.window.close();
  });
});
