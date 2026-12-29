// 2026-12-07 round 3, the smaller fixes: the guide's Sound Check level links, the Results page's hand-off fallback
// (no window opened by script), and plain names for the teach-card notes a Vocabulary or Math Practice file saves.
import { describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(__dirname, '..');
const read = (name) => fs.readFileSync(path.join(ROOT, name), 'utf8');
const SC = require('../packet_sound_check_builder.js');
const builder = require('../word_sounds_packet_builder.js');

// One function of a page script, by name, as source (two-space indent, closed by a line that is just "  }").
const fnSource = (src, name) => {
  const start = src.indexOf('  function ' + name + '(');
  expect(start, name).toBeGreaterThan(-1);
  const end = src.indexOf('\n  }\n', start);
  return src.slice(start, end + 4);
};

describe('the Sound Skills guide links each level to the activities the Sound Check recommends for it', () => {
  const guide = read('packets-sound-skills-guide.html');
  const rows = [...guide.matchAll(/<td><strong>(\d)\. ([^<]+)<\/strong><\/td>[\s\S]*?<a href="packets-make\.html#activities=([a-z_,]+)">([^<]+)<\/a>/g)]
    .map((m) => ({ level: Number(m[1]), name: m[2], acts: m[3].split(','), text: m[4].replace(/&amp;/g, '&') }));

  it('all seven levels, the same activities in the same order', () => {
    expect(rows.map((r) => r.level)).toEqual([1, 2, 3, 4, 5, 6, 7]);
    const levels = SC.levels || SC.LEVELS;
    expect(Array.isArray(levels) && levels.length).toBe(7);
    rows.forEach((r) => {
      const lv = levels.find((x) => x.level === r.level);
      expect(r.acts, 'level ' + r.level).toEqual(lv.activities.slice());
      // Every one is an activity the Word Sounds maker can build from a word list.
      r.acts.forEach((a) => expect(builder.SUPPORTED_ACTIVITIES, a).toContain(a));
      expect(r.text.split(', ')).toHaveLength(r.acts.length);
    });
  });

  it('level 2 is Rhyme Time and Word Families, and level 7 is the three sound activities (not spelling ones)', () => {
    expect(rows[1]).toMatchObject({ acts: ['rhyming', 'word_families'], text: 'Rhyme Time, Word Families' });
    expect(rows[6]).toMatchObject({ acts: ['isolation', 'segmentation', 'blending'], text: 'Find Sounds, Break it Down, Blend Sounds' });
    expect(guide).not.toContain('#activities=rhyming,isolation');
    expect(guide).not.toContain('#activities=orthography,word_scramble,spelling_bee');
  });
});

describe('the Results page: a failed hand-off to a maker', () => {
  const src = read('packets-results.js');

  it('opens no window by script; the button is followed as the plain link it already is', () => {
    expect(src).not.toMatch(/window\.open/);
    expect(src).not.toMatch(/location\s*\.\s*(?:href|assign|replace)/);
    expect(src.match(/\.catch\(function \(\) \{ openAsPlainLink\(link\); \}\)/g)).toHaveLength(3);
    expect(src.match(/if \(link\.getAttribute\('data-plain-link'\) === '1'\) return;/g)).toHaveLength(3);
  });

  it('keeps a usable secondary literacy link when draft handoff is unavailable, rejected or throws', async () => {
    const { window } = new JSDOM('', { url: 'https://packets.test/packets-results.html' });
    try {
      const buildLink = new Function('window', 'el', 'add', 'NEW_TAB',
        ['navButton', 'openAsPlainLink', 'secondaryPracticeLink'].map(name => fnSource(src, name)).join('\n') +
        '\nreturn secondaryPracticeLink;')(window, tag => window.document.createElement(tag), (a, b) => a.append(b), '');
      for (const mode of ['unavailable', 'reject', 'throw', 'success']) {
        const draft = { kind: 'grammar', zone: 'bridge' };
        const calls = [];
        window.AlloPacketHandoff = mode === 'unavailable' ? null : {
          redirectDraft(...args) {
            calls.push(args);
            if (mode === 'throw') throw Error('unavailable');
            return mode === 'reject' ? Promise.reject(Error('unavailable')) : Promise.resolve(true);
          }
        };
        const link = buildLink('Build Grammar practice', 'packets-grammar.html#zone=bridge', draft);
        expect(link.tagName).toBe('A');
        expect(link.target).toBe('_blank');
        expect(link.relList.contains('noopener')).toBe(true);
        expect(link.href).toBe('https://packets.test/packets-grammar.html#zone=bridge');
        let navigations = 0;
        link.addEventListener('click', e => {
          if (!e.defaultPrevented) navigations++;
          e.preventDefault();
        });
        link.dispatchEvent(new window.MouseEvent('click', { cancelable: true }));
        await Promise.resolve();
        expect(calls).toEqual(mode === 'unavailable' ? [] : [[draft, 'packets-grammar.html', true]]);
        expect(navigations).toBe(mode === 'success' ? 0 : 1);
        if (mode === 'reject' || mode === 'throw') {
          link.click();
          expect(calls).toHaveLength(1);
          expect(navigations).toBe(2);
        }
      }
    } finally { window.close(); }
  });

  it('follows the link once, and leaves it a plain link for the next press', () => {
    const openAsPlainLink = new Function(fnSource(src, 'openAsPlainLink') + '\nreturn openAsPlainLink;')();
    const attrs = {};
    let clicks = 0;
    const link = { getAttribute: (k) => (k in attrs ? attrs[k] : null), setAttribute: (k, v) => { attrs[k] = String(v); }, click: () => { clicks++; } };
    openAsPlainLink(link);
    expect([clicks, attrs['data-plain-link']]).toEqual([1, '1']);
    // A second failure does not press it again (no loop), and a link that cannot be pressed does not throw.
    openAsPlainLink(link);
    expect(clicks).toBe(1);
    expect(() => openAsPlainLink({ getAttribute: () => null, setAttribute() {}, click() { throw new Error('blocked'); } })).not.toThrow();
    expect(() => openAsPlainLink(null)).not.toThrow();
  });
});

describe('the Results page names the teach-card notes in plain words', () => {
  const src = read('packets-results.js');
  const humanize = new Function('own', 'TOOL_NAMES', fnSource(src, 'humanizeLearnerSupportKey') + '\nreturn humanizeLearnerSupportKey;')(
    (o, k) => Object.prototype.hasOwnProperty.call(o, k), {});

  it('taughtWord, taughtFact and afterTeaching, as the student files write them', () => {
    expect(humanize('taughtWord')).toBe('Teach card shown (the word and its meaning)');
    expect(humanize('taughtFact')).toBe('Teach card shown (the fact, worked)');
    expect(humanize('afterTeaching')).toBe('Answered after a teach card');
    // The student files do write these names.
    const loader = read('word_sounds_take_home_loader.js');
    expect(loader).toContain("ctx.support('taughtWord')");
    expect(loader).toContain("ctx.support('taughtFact')");
    expect(loader).toContain('rec.supports.afterTeaching');
  });

  it('the names that were already plain stay as they were', () => {
    expect(humanize('workedExample')).toBe('Worked examples');
    expect(humanize('hint')).toBe('Hints & adaptive scaffolds');
    expect(humanize('read_aloud')).toBe('Read aloud');
    expect(humanize('')).toBe('');
  });
});
