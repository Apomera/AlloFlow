// Crisis details survive translation (2026-09-28).
//
// Crisis Companion and TIPP give students phone numbers, text keywords and web
// addresses. A translation that reformats "741741", translates the keyword HOME,
// or drops "988" sends a student in crisis to nothing. For every translated
// string in sel.crisiscompanion / sel.tipp / sel.safety, in both copies of every
// pack: each run of 3+ digits, each keyword and each web address in the English
// must appear verbatim.
//
// Widened 2026-12-10: anywhere else in a pack (StoryForge, PoetTree, PDF audit,
// STEAM Lab shards...), a string whose English names 988 or 741741 keeps its crisis
// numbers in ASCII digits and, for 741741, the keyword HOME.
import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';

const ROOT = process.cwd();
const flat = (d, p = '', out = {}) => { for (const [k, v] of Object.entries(d || {})) { if (v && typeof v === 'object') flat(v, p + k + '.', out); else if (typeof v === 'string') out[p + k] = v; } return out; };
const EN = flat(JSON.parse(readFileSync(resolve(ROOT, 'ui_strings.js'), 'utf8')));
const GROUPS = ['sel.crisiscompanion.', 'sel.tipp.', 'sel.safety.'];
const DOMAIN = /\b[a-z0-9-]+(?:\.[a-z0-9-]+)*\.(?:org|gov|com|info|net|edu)(?:\/[A-Za-z0-9_/.-]*)?/gi;
function mustKeep(en) {
  const out = new Set(en.match(/\d{3,}/g) || []);
  for (const w of ['HOME', 'START']) if (new RegExp('\\b' + w + '\\b').test(en)) out.add(w);
  for (const d of en.match(DOMAIN) || []) out.add(d.replace(/\.$/, ''));
  return [...out];
}

const CRISIS_NUMBER = /\b(?:988|741741)\b/;
const CRISIS_KEEP = /\b(?:988|741741|911|1-\d{3}-\d{3}-\d{4})\b/g;
function mustKeepElsewhere(en) {
  if (!CRISIS_NUMBER.test(en)) return [];
  const out = new Set(en.match(CRISIS_KEEP) || []);
  if (/\b741741\b/.test(en) && /\bHOME\b/.test(en)) out.add('HOME');
  return [...out];
}
const KEEP_ELSEWHERE = new Map(Object.keys(EN)
  .filter((k) => !GROUPS.some((g) => k.startsWith(g)))
  .map((k) => [k, mustKeepElsewhere(EN[k])])
  .filter(([, keep]) => keep.length));
function lostElsewhere(pack, lang, bad) {
  let n = 0;
  for (const [k, keep] of KEEP_ELSEWHERE) {
    const v = pack[k];
    if (typeof v !== 'string' || v === EN[k]) continue;
    n++;
    const lost = keep.filter((t) => !v.includes(t));
    if (lost.length) bad.push(lang + ' ' + k + ' lost ' + lost.join(','));
  }
  return n;
}

describe('crisis details stay verbatim in every pack', () => {
  const langs = readdirSync(resolve(ROOT, 'lang')).filter((f) => f.endsWith('.js')).map((f) => f.slice(0, -3));
  let checked = 0; let packsWithCrisis = 0; let elsewhere = 0; let inShards = 0;
  for (const dir of ['lang', 'desktop/web-app/public/lang']) {
    it(dir, () => {
      const bad = [];
      for (const lang of langs) {
        let pack;
        try { pack = flat(JSON.parse(readFileSync(resolve(ROOT, dir, lang + '.js'), 'utf8'))); } catch (e) { continue; }
        let any = false;
        for (const [k, v] of Object.entries(pack)) {
          if (!GROUPS.some((g) => k.startsWith(g)) || typeof EN[k] !== 'string') continue;
          if (k.startsWith('sel.crisiscompanion.')) any = true;
          const lost = mustKeep(EN[k]).filter((t) => !v.includes(t));
          checked++;
          if (lost.length) bad.push(lang + ' ' + k + ' lost ' + lost.join(','));
        }
        elsewhere += lostElsewhere(pack, lang, bad);
        if (any && dir === 'lang') packsWithCrisis++;
      }
      expect(bad).toEqual([]);
      // Parses all 63 full packs: 25-40 s per copy, far past the 5 s default.
    }, 300000);
  }
  it('lang/stem shards', () => {
    const bad = [];
    for (const f of readdirSync(resolve(ROOT, 'lang/stem')).filter((n) => n.endsWith('.js'))) {
      inShards += lostElsewhere(flat(JSON.parse(readFileSync(resolve(ROOT, 'lang/stem', f), 'utf8'))), f, bad);
    }
    expect(bad).toEqual([]);
  }, 300000);
  it('actually checked translated crisis strings', () => {
    // Ratchet (2026-10-16, owner decision): 21 of 63 packs carry reviewed crisis text.
    // The rest need human-reviewed translation (not machine output); raise this as packs land.
    // See docs/i18n_debt_2026-10-16.md.
    expect(packsWithCrisis).toBeGreaterThanOrEqual(21);
    expect(checked).toBeGreaterThan(50 * 500);
    expect(KEEP_ELSEWHERE.size).toBeGreaterThan(60);
    expect(elsewhere).toBeGreaterThan(1000);
    expect(inShards).toBeGreaterThan(100);
  });
});
