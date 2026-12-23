import { describe, it, expect } from 'vitest';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const WordQa = require('../dev-tools/tts_single_word_prosody_qa.cjs');
const WordAudio = require('../dev-tools/build_word_sounds_word_audio.cjs');

const RATE = 24000;
function makeSyntheticCarrierWav({ gap = 0.22, word = 0.48 } = {}) {
  const total = 0.9 + gap + word + 0.4;
  const out = new Float32Array(Math.round(total * RATE));
  const addTone = (at, sec, amp) => {
    const start = Math.round(at * RATE);
    const len = Math.round(sec * RATE);
    const ramp = Math.round(0.01 * RATE);
    for (let i = 0; i < len && start + i < out.length; i += 1) {
      const env = Math.min(1, i / ramp, (len - 1 - i) / ramp);
      out[start + i] += amp * env * Math.sin((2 * Math.PI * 220 * i) / RATE);
    }
  };
  addTone(0.18, 0.72, 0.25);           // carrier prefix ("Here is the word...")
  addTone(0.9 + gap, word, 0.22);      // target word ("hour") after clean silence gap
  return Buffer.from(WordAudio.pcmToWav(out, RATE).wav);
}

describe('Single-Word Prosody QA & Kokoro Carrier-Sentence Integration (Wave 58)', () => {
  it('detects isolated single words while excluding numbers and multi-word sentences', () => {
    expect(WordQa.isShortIsolatedWord('Hour')).toBe(true);
    expect(WordQa.isShortIsolatedWord('hour.')).toBe(true);
    expect(WordQa.isShortIsolatedWord('Monday:')).toBe(true);
    expect(WordQa.isShortIsolatedWord('2026')).toBe(false);
    expect(WordQa.isShortIsolatedWord('2.')).toBe(false);
    expect(WordQa.isShortIsolatedWord('Two words')).toBe(false);
  });

  it('selects context-disambiguating carriers for English homographs and native carriers for other languages', () => {
    const hour = WordQa.selectCarriersForWord('Hour:', 'en');
    expect(hour.homograph).toBe(true);
    expect(hour.bare).toBe('Hour');
    expect(hour.carriers[0]).toContain('...');
    expect(hour.carriers[0].toLowerCase()).toContain('hour');

    const es = WordQa.selectCarriersForWord('Lunes', 'es');
    expect(es.homograph).toBe(false);
    expect(es.carriers[0]).toBe('Aquí está la palabra... Lunes.');

    const ar = WordQa.selectCarriersForWord('التاريخ', 'ar');
    expect(ar.carriers[0]).toContain('...');
  });

  it('slices the target word cleanly out of a carrier WAV using WordAudio.cutCarrier + gentleTrim', async () => {
    const calls = [];
    const synthFn = async ({ text }) => {
      calls.push(text);
      return { bytes: makeSyntheticCarrierWav({ gap: 0.22, word: 0.48 }) };
    };

    const res = await WordQa.synthesizeIsolatedWordWithCarrier({
      text: 'Hour',
      language: 'en',
      synthFn,
    });

    expect(res.ok).toBe(true);
    expect(res.method).toBe('carrier_primary');
    expect(res.homograph).toBe(true);
    expect(calls[0]).toContain('...');
    // Cut WAV should be ~0.48s (+ gentle margins ~0.18s) — much shorter than full 2.0s carrier!
    expect(res.info.durationSec).toBeGreaterThan(0.4);
    expect(res.info.durationSec).toBeLessThan(1.1);
  });

  it('falls back cleanly to declarative single-word style if carrier has no clean pause', async () => {
    const calls = [];
    const synthFn = async ({ text }) => {
      calls.push(text);
      // Continuous tone with no silence gap -> cutCarrier rejects -> fallback invoked
      return { bytes: makeSyntheticCarrierWav({ gap: 0.01, word: 0.45 }) };
    };

    const res = await WordQa.synthesizeIsolatedWordWithCarrier({
      text: 'Date',
      language: 'en',
      synthFn,
    });

    expect(res.ok).toBe(true);
    expect(res.method).toBe('declarative_style_fallback');
    expect(calls.length).toBe(3); // primary carrier, retry carrier, declarative fallback
  });
});
