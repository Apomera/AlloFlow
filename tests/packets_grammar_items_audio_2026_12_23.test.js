import { describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);

require('../word_sounds_take_home_loader.js');
const loader = globalThis.AlloWordSoundsTakeHome;
const verifyCore = require('../packets_verify_core.js');
globalThis.AlloPacketVerify = verifyCore;
const gramBank = require('../packets_grammar_bank.js');
globalThis.AlloGrammarBank = gramBank;
const gramAudio = require('../packets_gram_model_audio.js');
globalThis.AlloGramModelAudio = gramAudio;
const gramBuilder = require('../packet_grammar_builder.js');
const audioBuilder = require('../dev-tools/build_packets_gram_audio.cjs');

const MP3_URI_RE = /^data:audio\/mpeg;base64,[A-Za-z0-9+/=]{60,}$/;

describe('Grades 6-12 Grammar Item Audio (Vertex Kore)', () => {
  it('ships 360 recorded bank items plus 124 model and paragraph clips across all 31 units and matches its mirror', () => {
    const planned = audioBuilder.planUnits();
    expect(planned.unitCount).toBe(31);
    expect(planned.paragraphCount).toBe(31);
    expect(planned.itemCount).toBe(360);

    const check = audioBuilder.checkModule(planned);
    expect(check.ok).toBe(true);
    expect(check.bad).toBe(0);

    expect(gramAudio.provider).toBe('vertex-gemini');
    expect(gramAudio.voice).toBe('Kore');
    expect(gramAudio.itemCount).toBe(planned.itemCount);
    expect(gramAudio.clipCount).toBe(484);

    for (const it of planned.items) {
      const rec = gramAudio.items[it.id];
      expect(rec, it.id).toBeTruthy();
      expect(rec.audio, it.id).toMatch(MP3_URI_RE);
      expect(rec.hash, it.id).toBe(it.hash);
      expect(rec.text, it.id).toBe(it.text);
    }

    const rootBytes = readFileSync('packets_gram_model_audio.js');
    const pubBytes = readFileSync('desktop/web-app/public/packets_gram_model_audio.js');
    expect(pubBytes.equals(rootBytes)).toBe(true);
  });

  it('embeds item audio in Practice packets, omits in Check/customText, and passes verifyPacket closed', () => {
    const prac = gramBuilder.buildLesson({ bank: gramBank, unitId: 'gram_z2_subord', mode: 'practice', itemCount: 15 });
    const withKey = [];
    for (const blk of prac.blocks) {
      if (['gram_spot', 'gram_clause_build', 'gram_choice', 'gram_clause_tag'].includes(blk.activity)) {
        for (const it of blk.items) {
          if (it.itemAudioKey) {
            withKey.push(it.itemAudioKey);
            expect(prac.audio[it.itemAudioKey]).toMatch(MP3_URI_RE);
          }
        }
      }
    }
    expect(withKey.length).toBeGreaterThanOrEqual(8);

    const chk = gramBuilder.buildLesson({ bank: gramBank, unitId: 'gram_z2_subord', mode: 'probe', itemCount: 15 });
    expect(chk.audio).toBeUndefined();

    const built = gramBuilder.buildHtml({ unitId: 'gram_z2_subord', mode: 'practice', itemCount: 10, loader });
    expect(built.html).toContain("connect-src 'none'");
    const verified = verifyCore.verifyPacket(built.html);
    expect(verified.ok).toBe(true);
    expect(verified.result).toBe('closed');
    expect(verified.counts && verified.counts.bad || 0).toBe(0);
  });

  it('plays embedded item audio via ctx.play() without invoking deviceVoice in all 4 renderers', async () => {
    const dom = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>');
    const doc = dom.window.document;
    const el = (tag, attrs, children) => {
      const n = doc.createElement(tag);
      if (attrs) {
        for (const [k, v] of Object.entries(attrs)) {
          if (k === 'text') n.textContent = v;
          else if (k === 'class') n.className = v;
          else if (k === 'on') { for (const [ev, fn] of Object.entries(v)) n.addEventListener(ev, fn); }
          else if (v !== undefined && v !== null) n.setAttribute(k, String(v));
        }
      }
      if (Array.isArray(children)) children.forEach((c) => { if (c) n.appendChild(typeof c === 'string' ? doc.createTextNode(c) : c); });
      return n;
    };

    const targetActs = ['gram_spot', 'gram_clause_build', 'gram_choice', 'gram_clause_tag'];
    const seen = new Set();

    for (const u of gramBank.UNITS) {
      if (seen.size === targetActs.length) break;
      const lesson = gramBuilder.buildLesson({ bank: gramBank, unitId: u.id, mode: 'practice', itemCount: 15 });
      for (const blk of lesson.blocks) {
        if (!targetActs.includes(blk.activity) || seen.has(blk.activity)) continue;
        const item = blk.items.find((x) => x && x.itemAudioKey);
        if (!item) continue;
        seen.add(blk.activity);

        const host = doc.getElementById('host');
        host.textContent = '';
        const play = vi.fn(() => Promise.resolve(true));
        const speak = vi.fn();
        const deviceVoice = vi.fn(() => ({ speak }));
        const ctx = {
          root: host,
          mode: 'practice',
          el,
          play,
          deviceVoice,
          support: () => {},
          answer: () => {},
        };
        gramBuilder.ADAPTERS[blk.activity].render(item, ctx);
        const btn = host.querySelector('button[data-gram-hear-item]');
        expect(btn, blk.activity).toBeTruthy();
        btn.click();
        await Promise.resolve();
        expect(play, blk.activity).toHaveBeenCalledWith(item.itemAudioKey);
        expect(speak, blk.activity).not.toHaveBeenCalled();
      }
    }

    expect(seen.size).toBe(4);
  });
});
