// Some Listening library passages play recordings made for other Packets pages:
// the Pathway mini-books, and sentences from the comprehension passages.
// These checks fail if one is recorded again and the text or the word timing
// no longer matches what Story Trail prints.
import { beforeAll, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import { JSDOM } from 'jsdom';

const ROOT = process.cwd();
const PACKS = { 1: 'steps_01_04.js', 5: 'steps_05_08.js', 9: 'steps_09_12.js', 13: 'steps_13_16.js' };
const REST_FRAMES = 12;
const read = (file) => readFileSync(resolve(ROOT, file), 'utf8');

// The current mono 24 kHz mini-books use 64 kbit/s with an ID3 tag and an
// Info frame. Comprehension uses raw 32 kbit/s frames at the same sample rate.
const isComp = (id) => typeof api.MINIBOOK_READS[id] === 'string';
const frameSeconds = 576 / 24000;
function countFrames(bytes, id, page = false) {
  const kind = isComp(id) ? 0x44 : 0x84;
  const size = isComp(id) ? 96 : 192;
  let at = 0;
  if (page && !isComp(id)) {
    expect(bytes.toString('ascii', 0, 3)).toBe('ID3');
    at = 10 + bytes.subarray(6, 10).reduce((n, b) => n * 128 + b, 0);
    expect(bytes.readUIntBE(at, 3)).toBe(0xfff384);
    expect(bytes.toString('ascii', at + 13, at + 17)).toBe('Info');
    at += size;
  }
  let frames = 0;
  while (at < bytes.length) {
    if (bytes[at] !== 0xff || bytes[at + 1] !== 0xf3 || (bytes[at + 2] & 0xfd) !== kind) return -1;
    at += size + ((bytes[at + 2] >> 1) & 1);
    frames += 1;
  }
  return at === bytes.length ? frames : -1;
}
const decode = (uri) => Buffer.from(uri.split(',')[1], 'base64');

let win;
let api;
let ids;
const task = (id) => api.listeningTask(id);
const pagesFor = (id) => {
  const step = api.MINIBOOK_READS[id];
  if (isComp(id)) return win.AlloStoryTrailCompReads.reads[step];
  return win.AlloPathwayBookAudio[Math.floor((step - 1) / 4) * 4 + 1].books[step];
};

beforeAll(() => {
  const dom = new JSDOM('<!doctype html><html><head></head><body></body></html>', { runScripts: 'outside-only', url: 'https://example.test/' });
  win = dom.window;
  win.eval(read('packets_story_trail.js'));
  for (const file of Object.values(PACKS)) win.eval(read(`packets_pathway_book_audio/${file}`));
  win.eval(read('packets_story_trail_comp_reads.js'));
  api = win.AlloPacketStoryTrail;
  ids = Object.keys(api.MINIBOOK_READS);
}, 60000);

describe('Story Trail passages that share recordings with other Packets pages', () => {
  it('prints exactly what each recording says, with the recorded word times', () => {
    expect(ids).toHaveLength(21);
    expect(ids.filter(isComp)).toEqual(['read26', 'read27', 'read28', 'read29', 'read30']);
    const bank = { words: {}, wordPacks: {} };
    api.adoptMinibookReads(win, bank);
    for (const id of ids) {
      const pages = pagesFor(id);
      const data = api.minibookTiming(win, bank, id);
      expect(data.sampleRate, id).toBe(24000);
      expect(Array.from(task(id).data.sentences), id).toEqual(pages.map((page) => page.text));
      if (!isComp(id)) expect(data.wordMarks.map((row) => Array.from(row)), id).toEqual(pages.map((page) => Array.from(page.marks)));
      let frames = 0;
      pages.forEach((page, i) => {
        expect(data.marks[i], `${id} sentence ${i + 1}`).toBeCloseTo(frames * frameSeconds, 2);
        const count = countFrames(decode(page.src), id, true);
        expect(count, `${id} sentence ${i + 1}`).toBeGreaterThan(0);
        // One time per word, always moving forward, and all inside the clip.
        const times = Array.from(data.wordMarks[i]);
        expect(times, `${id} sentence ${i + 1}`).toHaveLength(page.text.split(/\s+/).length);
        expect(times[0]).toBe(0);
        expect(times.every((ms, k) => k === 0 || ms > times[k - 1]), `${id} sentence ${i + 1}`).toBe(true);
        expect(times[times.length - 1]).toBeLessThan(count * frameSeconds * 1000);
        frames += count + (i < pages.length - 1 ? REST_FRAMES : 0);
      });
      expect(data.duration, id).toBeCloseTo(frames * frameSeconds, 2);
    }
  });

  it('joins the pages into one recording made only of whole MP3 frames', () => {
    const bank = { words: {}, wordPacks: {} };
    api.adoptMinibookReads(win, bank);
    expect(Object.keys(bank.bookReads)).toEqual(ids);
    for (const id of ids) {
      const joined = countFrames(decode(api.minibookRecording(win, bank, id)), id);
      expect(joined * frameSeconds, id).toBeCloseTo(api.minibookTiming(win, bank, id).duration, 2);
    }
  });

  it('still joins older 22.05 kHz pages but rejects truncated or mismatched replacements', () => {
    const frame = Buffer.alloc(156);
    frame.writeUInt32BE(0xfff360c4);
    const uri = (b) => 'data:audio/mpeg;base64,' + b.toString('base64');
    const bank = { bookReads: { read10: [uri(frame), uri(frame)] } };
    expect(api.minibookTiming(win, bank, 'read10').sampleRate).toBe(22050);
    expect(decode(api.minibookRecording(win, bank, 'read10'))).toHaveLength((REST_FRAMES + 2) * 156);
    for (const replacement of [uri(frame.subarray(0, 155)), pagesFor('read10')[0].src]) {
      bank.bookReads.read10 = [uri(frame), replacement];
      expect(api.minibookTiming(win, bank, 'read10')).toBeNull();
      expect(api.minibookRecording(win, bank, 'read10')).toBe('');
    }
  });

  it('uses the comprehension recordings as they are now', () => {
    const check = spawnSync(process.execPath, ['dev-tools/build_story_trail_comp_reads.cjs', '--check'], { cwd: ROOT, encoding: 'utf8' });
    expect(check.stdout.trim()).toBe('packets_story_trail_comp_reads.js is up to date.');
    expect(check.status).toBe(0);
  }, 30000);

  it('loads only the recordings a passage needs', () => {
    const only = { AlloStoryTrailCompReads: win.AlloStoryTrailCompReads };
    const bank = { words: {}, wordPacks: {} };
    api.adoptMinibookReads(only, bank);
    expect(Object.keys(bank.bookReads)).toEqual(ids.filter(isComp));
  });

  it('refuses a recording that no longer matches the printed passage', () => {
    const shelf = win.AlloPathwayBookAudio[1].books[3];
    const original = shelf[1].text;
    shelf[1].text = 'A big bug fell into a jug in the mud.';
    const bank = { words: {}, wordPacks: {} };
    api.adoptMinibookReads(win, bank);
    shelf[1].text = original;
    expect(bank.bookReads.read10).toBeUndefined();
    expect(bank.bookReads.read11).toHaveLength(4);
    const comp = win.AlloStoryTrailCompReads.reads.comp_hilo_food_truck;
    const said = comp[3].text;
    comp[3].text = 'At lunch, the line can get short.';
    const later = { words: {}, wordPacks: {} };
    api.adoptMinibookReads(win, later);
    comp[3].text = said;
    expect(later.bookReads.read27).toBeUndefined();
    expect(later.bookReads.read28).toHaveLength(6);
  });

  it('keeps existing word recordings and adds only the missing passage words', () => {
    const heart = 'data:audio/mpeg;base64,AAAA';
    const bank = { words: { frog: heart }, wordPacks: { green: 3 } };
    api.adoptMinibookReads(win, bank);
    expect(bank.words.frog).toBe(heart);
    expect(bank.words.green).toBeUndefined();
    expect(bank.words.clump).toMatch(/^data:audio\/mpeg;base64,/);
  });

  it('highlights the word being spoken, including both parts of a hyphenated word', () => {
    const oyster = task('read20');
    const start = oyster.data.marks[2];
    const at = (seconds) => api.resolveKaraokeTokenAtTime(oyster, 2, start + seconds, {});
    expect(at(0.1)).toBe(0); // "Wave"
    expect(at(0.6)).toBe(1); // "height"
    expect(at(0.9)).toBe(2); // "readings"
    expect(at(7.2)).toBe(15); // "energy"
    expect(at(-0.5)).toBe(-1);
  });

  it('gives every new passage three answerable questions, a phrase guide and scene labels', () => {
    for (const id of ids) {
      const { data } = task(id);
      const count = data.sentences.length;
      expect(data.questions).toHaveLength(3);
      for (const [line, question, hint, answer] of data.questions) {
        expect(line).toBeGreaterThanOrEqual(0);
        expect(line).toBeLessThan(count);
        expect(question.endsWith('?')).toBe(true);
        expect(hint && answer).toBeTruthy();
      }
      expect(api.SCENE_BEAT_LABELS[id]).toHaveLength(count);
      expect(api.VALID_PASSAGE_SCENES).toContain(data.picture);
      data.sentences.forEach((sentence, i) => {
        const echo = api.echoSentence(id, i);
        expect(echo.text).toBe(sentence);
        expect(echo.groups.map((group) => group.text).join(' ')).toBe(sentence);
        const end = data.marks[i + 1] || data.duration;
        for (const group of echo.groups) {
          expect(group.at).toBeGreaterThanOrEqual(data.marks[i] - 0.01);
          expect(group.at).toBeLessThan(end);
        }
      });
    }
  });

  it('draws the same picture again after a pause or a replay', () => {
    for (const id of ids) {
      task(id).data.sentences.forEach((_, i) => {
        const frame = api.readingFrame(win.document, task(id), i);
        const start = task(id).data.marks[i];
        frame.seek(start + 1.7);
        const first = frame.svg.outerHTML;
        frame.seek(start + 3);
        frame.seek(start + 0.2);
        frame.seek(start + 1.7);
        expect(frame.svg.outerHTML === first, `${id} scene ${i + 1}`).toBe(true);
        expect(/NaN|undefined|Infinity/.test(first), `${id} scene ${i + 1}`).toBe(false);
      });
    }
  }, 60000);
});
