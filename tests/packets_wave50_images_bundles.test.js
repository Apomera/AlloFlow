// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { TextDecoder, TextEncoder } from 'node:util';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const read = (file) => readFileSync(file, 'utf8');
const WAIT = (ms = 25) => new Promise((r) => setTimeout(r, ms));

const matcher = require('../word_picture_matcher.js');
const semanticBridge = require('../word_picture_semantic_en.js');
const SYMBOLS = require('../word_sounds_symbols_en.js');
const EXT_SYMBOLS = require('../reading_symbols_ext_en.js');
const MEANING_AUDIO = require('../dev-tools/build_packets_meaning_audio.cjs');
const STARTER_PACKS = require('../packets_starter_packs.js');
const VOCAB_BUILDER = require('../packet_vocab_builder.js');

for (const shard of SYMBOLS.shards) SYMBOLS.add(JSON.parse(read(shard.url)));
for (const shard of EXT_SYMBOLS.shards) EXT_SYMBOLS.add(JSON.parse(read(shard.url)));

const CUSTOM_PNG_B64 = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
const CUSTOM_PNG_URI = 'data:image/png;base64,' + CUSTOM_PNG_B64;

const SOUND_URLS = [
  'audio_bank/phonemes.json',
  'audio_bank/isolation.json',
  'audio_bank/instructions.json',
  'word_audio_kokoro_bank.json',
  'audio_bank_kokoro.json',
];
const tinyClip = (p) => 'data:audio/webm;base64,' + Buffer.from('clip ' + p).toString('base64');
const shrinkSounds = (v, p) => (typeof v === 'string'
  ? (v.startsWith('data:audio') ? tinyClip(p) : v)
  : (v && typeof v === 'object'
    ? Object.fromEntries(Object.entries(v).map(([k, inner]) => [k, shrinkSounds(inner, p + '/' + k)]))
    : v));
const SOUNDS = Object.fromEntries(SOUND_URLS.map((url) => {
  const text = read(url);
  return [url, JSON.stringify(shrinkSounds(JSON.parse(text.charCodeAt(0) === 0xFEFF ? text.slice(1) : text), url))];
}));

class FakeOfflineAudioContext {
  constructor(channels, length, rate) { this.length = length; this.sampleRate = rate; this.destination = {}; this.played = null; }
  decodeAudioData(buffer, done) { done({ duration: 0.004, bytes: new Uint8Array(buffer) }); }
  createBufferSource() { const self = this; return { connect() {}, start() {}, set buffer(value) { self.played = value; } }; }
  startRendering() {
    const from = this.played.bytes;
    const samples = new Float32Array(this.length);
    for (let i = 0; i < samples.length; i++) samples[i] = from[from.length - 1 - (i % from.length)] / 128 - 1;
    return Promise.resolve({ getChannelData: () => samples });
  }
}

const doms = [];
afterEach(() => {
  while (doms.length) {
    try { doms.pop().window.close(); } catch (_) {}
  }
});

function readZipEntries(bytes) {
  const u8 = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  const view = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
  const dec = new TextDecoder('utf-8');
  const entries = Object.create(null);
  let pos = 0;
  while (pos + 30 <= u8.length) {
    const sig = view.getUint32(pos, true);
    if (sig !== 0x04034b50) break;
    const compSize = view.getUint32(pos + 18, true);
    const nameLen = view.getUint16(pos + 26, true);
    const extraLen = view.getUint16(pos + 28, true);
    const nameStart = pos + 30;
    const name = dec.decode(u8.subarray(nameStart, nameStart + nameLen));
    const dataStart = nameStart + nameLen + extraLen;
    entries[name] = u8.slice(dataStart, dataStart + compSize);
    pos = dataStart + compSize;
  }
  return entries;
}

function concatParts(parts) {
  const enc = new TextEncoder();
  const chunks = (parts || []).map((p) => {
    if (p instanceof Uint8Array) return p;
    if (ArrayBuffer.isView(p)) return new Uint8Array(p.buffer, p.byteOffset, p.byteLength);
    if (p instanceof ArrayBuffer) return new Uint8Array(p);
    return enc.encode(String(p));
  });
  const total = chunks.reduce((s, c) => s + c.byteLength, 0);
  const out = new Uint8Array(total);
  let off = 0;
  for (const c of chunks) {
    out.set(c, off);
    off += c.byteLength;
  }
  return out;
}

function captureZipDownload(w) {
  let lastBytes = null;
  let lastFilename = '';
  const OrigBlob = w.Blob;
  const partsByBlob = new WeakMap();
  const blobsByUrl = new Map();
  let seq = 0;

  w.Blob = function CapturedBlob(parts, opts) {
    const b = new OrigBlob(parts, opts);
    partsByBlob.set(b, parts);
    return b;
  };
  w.Blob.prototype = OrigBlob.prototype;

  w.URL.createObjectURL = (blob) => {
    const u = `blob:bundle-${++seq}`;
    blobsByUrl.set(u, blob);
    return u;
  };
  w.URL.revokeObjectURL = () => {};

  const origClick = w.HTMLAnchorElement.prototype.click;
  w.HTMLAnchorElement.prototype.click = function () {
    if (this.download && this.download.endsWith('.zip')) {
      lastFilename = this.download;
      const b = blobsByUrl.get(this.href);
      if (b && partsByBlob.has(b)) lastBytes = concatParts(partsByBlob.get(b));
    }
    return origClick ? origClick.call(this) : undefined;
  };

  return {
    get filename() { return lastFilename; },
    get bytes() { return lastBytes; },
  };
}

async function waitFor(pred, timeoutMs = 8000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    if (pred()) return true;
    await WAIT(25);
  }
  return false;
}

describe('Wave 50 Task 1: Word Sounds Classroom Bundle resolves ownFor (custom uploads & { none: true })', () => {
  it('embeds custom uploaded pictures and omits { none: true } suppressed pictures across bundled HTML and Word Cards .docx', async () => {
    const dom = new JSDOM(read('packets-make.html'), {
      runScripts: 'outside-only',
      pretendToBeVisual: true,
      url: 'https://site.test/packets-make.html',
    });
    doms.push(dom);
    const w = dom.window;
    const d = w.document;
    w.TextEncoder = TextEncoder;
    w.TextDecoder = TextDecoder;
    w.OfflineAudioContext = FakeOfflineAudioContext;
    w.scrollTo = () => {};
    w.HTMLElement.prototype.scrollIntoView = () => {};

    const ownStore = Object.create(null);
    w.fetch = async (url) => {
      const s = String(url);
      if (SOUNDS[s]) return { ok: true, status: 200, headers: { get: () => null }, text: async () => SOUNDS[s] };
      if (/^symbols_en\/|^reading_symbols_ext\//.test(s)) {
        try {
          return { ok: true, status: 200, headers: { get: () => null }, text: async () => read(s) };
        } catch (_) {}
      }
      return { ok: false, status: 404, headers: { get: () => null }, text: async () => '' };
    };
    const cap = captureZipDownload(w);

    const scripts = [...d.querySelectorAll('script[src]')].map((s) => s.getAttribute('src'));
    for (const src of scripts) {
      w.eval(read(src));
      if (src === 'packets_my_words.js' && w.AlloPacketMyWords) {
        w.AlloPacketMyWords.getMany = async (words) => {
          const out = {};
          for (const word of (words || [])) {
            const k = String(word || '').toLowerCase();
            if (ownStore[k]) out[word] = ownStore[k];
          }
          return out;
        };
      }
      if (src === 'word_sounds_symbols_en.js' && w.AlloModules && w.AlloModules.WordSoundsSymbols) {
        const wsSym = w.AlloModules.WordSoundsSymbols;
        for (const sh of wsSym.shards) wsSym.add(JSON.parse(read(sh.url)));
      }
    }
    w.eval(read('packets_docx.js'));

    // Capture the exact model passed into buildWordCardsDocx so we can assert both card URIs and DOCX bytes
    let capturedCardsModel = null;
    const origBuildCards = w.AlloPacketDocx.buildWordCardsDocx;
    w.AlloPacketDocx.buildWordCardsDocx = function (model, opts) {
      capturedCardsModel = model;
      return origBuildCards.call(this, model, opts);
    };

    const $ = (id) => d.getElementById(id);
    const fire = (node, type) => node.dispatchEvent(new w.Event(type, { bubbles: true }));
    const loaded = await waitFor(() => $('loading').hidden && !$('step-1').hidden, 8000);
    expect(loaded).toBe(true);

    // Choose "Type my own words" with 3 concrete pictured words: cat, dog, sun
    const ownRadio = d.querySelector('input[name="mode"][value="own"]');
    ownRadio.checked = true;
    fire(ownRadio, 'change');
    $('f-own').value = 'cat, dog, sun';
    fire($('f-own'), 'input');
    await WAIT(300);

    // Ensure pictures are ON
    if (!$('f-pictures').checked) {
      $('f-pictures').checked = true;
      fire($('f-pictures'), 'change');
    }

    $('next-1').click();
    $('next-2').click();
    const ready = await waitFor(() => !$('download-bundle').hidden, 8000);
    expect(ready).toBe(true);

    // Simulate Wave 49 inline teacher picture edits made on Step 3 right before downloading the bundle:
    //   - "cat" gets a custom uploaded PNG
    //   - "dog" has its picture removed ({ none: true }), even though lastLesson.images already held "dog"
    //   - "sun" keeps its built-in Mulberry symbol
    ownStore.cat = { picture: { dataUri: CUSTOM_PNG_URI, credit: { own: true } } };
    ownStore.dog = { picture: { none: true } };

    $('download-bundle').click();
    const downloaded = await waitFor(() => !!cap.bytes, 6000);
    expect(downloaded).toBe(true);
    expect($('download-bundle').disabled).toBe(false);

    const entries = readZipEntries(cap.bytes);
    const dec = new TextDecoder('utf-8');
    const scaffHtml = dec.decode(entries['02-Worksheet-Scaffolded.html']);
    const keyHtml = dec.decode(entries['04-Teacher-Answer-Key.html']);

    // Custom uploaded PNG data URI must be embedded in bundled HTML worksheets
    expect(scaffHtml).toContain(CUSTOM_PNG_URI);
    expect(keyHtml).toContain(CUSTOM_PNG_URI);

    // Parse scaffolded HTML DOM to verify exact pictures rendered: cat = custom PNG, sun = built-in SVG, dog = omitted
    const scaffDom = new JSDOM(scaffHtml);
    doms.push(scaffDom);
    const wsImgs = [...scaffDom.window.document.querySelectorAll('img.ws-pic')];
    expect(wsImgs.length).toBeGreaterThan(0);
    expect(wsImgs.some((img) => img.getAttribute('src') === CUSTOM_PNG_URI)).toBe(true);
    expect(wsImgs.some((img) => /^data:image\/svg\+xml/i.test(img.getAttribute('src') || ''))).toBe(true);

    // Verify no item row for "dog" contains a picture img
    const dogRows = [...scaffDom.window.document.querySelectorAll('.ws-item')].filter((row) => {
      const txt = (row.textContent || '').toLowerCase();
      return /\bdog\b/.test(txt);
    });
    for (const row of dogRows) {
      expect(row.querySelector('img.ws-pic')).toBeNull();
    }
    // Also verify no ws-pic img anywhere in the scaffolded sheet has alt mentioning "dog"
    expect(wsImgs.some((img) => /\bdog\b/i.test(img.getAttribute('alt') || ''))).toBe(false);

    // Verify Word Cards .docx model & archive
    expect(capturedCardsModel).toBeTruthy();
    const byWord = Object.fromEntries(capturedCardsModel.cards.map((c) => [c.word.toLowerCase(), c]));
    expect(byWord.cat.pictureUri).toBe(CUSTOM_PNG_URI);
    expect(byWord.dog.pictureUri).toBe('');
    expect(byWord.sun.pictureUri).toMatch(/^data:image\/svg\+xml/i);

    const cardsZip = readZipEntries(entries['07-Word-Cards.docx']);
    expect(cardsZip['word/document.xml']).toBeTruthy();
    const customBytes = Buffer.from(CUSTOM_PNG_B64, 'base64');
    const mediaEntries = Object.entries(cardsZip).filter(([name]) => name.startsWith('word/media/'));
    expect(mediaEntries.some(([, data]) => Buffer.from(data).equals(customBytes))).toBe(true);
  }, 15000);
});

describe('Wave 50 Task 2: strictConcrete -er/irregular hardening & homograph detection', () => {
  const STRICT_OPTS = {
    symbols: SYMBOLS,
    readingSymbolsExt: EXT_SYMBOLS,
    semantic: semanticBridge,
    preferDiagrams: false,
    strictConcrete: true,
  };

  const ACADEMIC_OPTS = {
    symbols: SYMBOLS,
    readingSymbolsExt: EXT_SYMBOLS,
    semantic: semanticBridge,
    preferDiagrams: true,
  };

  it('rejects false -er agent/object stems in strictConcrete mode', () => {
    for (const w of ['batter', 'zipper', 'runner', 'swimmer', 'slipper', 'copper', 'banner']) {
      const hit = matcher.matchWord({ word: w }, STRICT_OPTS);
      expect(hit, `expected null for "${w}" in strictConcrete mode, got ${hit && hit.word}`).toBeNull();
    }
  });

  it('guards IRREGULAR_BASES left -> leave in strictConcrete mode when left is not an exact symbol', () => {
    const leaveOnlyBank = {
      has: (w) => w === 'leave',
      get: (w) => (w === 'leave' ? { svg: '<svg/>', label: 'leave', set: 'mulberry', file: '' } : null),
    };
    const strictHit = matcher.matchWord({ word: 'left' }, {
      symbols: leaveOnlyBank,
      useReadingExt: false,
      preferDiagrams: false,
      strictConcrete: true,
    });
    expect(strictHit).toBeNull();

    // Non-strict mode still preserves irregular base lookup
    const nonStrictHit = matcher.matchWord({ word: 'left' }, {
      symbols: leaveOnlyBank,
      useReadingExt: false,
      preferDiagrams: false,
      strictConcrete: false,
    });
    expect(nonStrictHit && nonStrictHit.word).toBe('leave');
  });

  it('exposes HOMOGRAPHS and isHomograph(), tags hit.homograph = true, and skips homographs when skipHomographs: true', () => {
    expect(matcher.HOMOGRAPHS).toBeTruthy();
    expect(typeof matcher.isHomograph).toBe('function');

    for (const h of ['bat', 'bank', 'crane', 'date', 'jam', 'nail', 'palm', 'seal', 'spring']) {
      expect(matcher.isHomograph(h), `expected isHomograph("${h}") === true`).toBe(true);
      expect(matcher.isHomograph(h.toUpperCase())).toBe(true);

      const tagged = matcher.matchWord({ word: h }, STRICT_OPTS);
      expect(tagged, `expected match for "${h}" without skipHomographs`).toBeTruthy();
      expect(tagged.homograph).toBe(true);

      const skipped = matcher.matchWord({ word: h }, { ...STRICT_OPTS, skipHomographs: true });
      expect(skipped, `expected null for "${h}" with skipHomographs: true`).toBeNull();
    }

    // Non-homographs are unaffected
    expect(matcher.isHomograph('cat')).toBe(false);
    expect(matcher.isHomograph('frog')).toBe(false);
    const catHit = matcher.matchWord({ word: 'cat' }, { ...STRICT_OPTS, skipHomographs: true });
    expect(catHit && catHit.word).toBe('cat');
    expect(catHit && catHit.homograph).toBeUndefined();
  });

  it('keeps strictConcrete: false academic Vocabulary matching behavior unchanged', () => {
    for (const w of ['erosion', 'photosynthesis', 'fraction', 'gravity']) {
      const hit = matcher.matchWord({ word: w }, ACADEMIC_OPTS);
      expect(hit, `expected academic match for "${w}"`).toBeTruthy();
      expect(hit.svg).toContain('<svg');
    }
    // Non-strict mode still supports -er stemming (e.g. runner -> run when exact symbol absent)
    const runnerAcademic = matcher.matchWord({ word: 'runner' }, ACADEMIC_OPTS);
    expect(runnerAcademic).toBeTruthy();
  });
});

describe('Wave 50 Task 3: build_packets_meaning_audio.cjs collects starter Fill-in-the-blank sentences', () => {
  it('collects curated ___ blank sentences from packets_starter_packs.js and formats them with spokenText()', () => {
    expect(typeof MEANING_AUDIO.collectMeanings).toBe('function');
    expect(typeof MEANING_AUDIO.collectStarterBlankSentences).toBe('function');

    const starterPack = STARTER_PACKS.packById('oer_vocab_tier2_g35');
    expect(starterPack && starterPack.draft && Array.isArray(starterPack.draft.entries)).toBe(true);

    const expectedAsks = starterPack.draft.entries.map((entry) => {
      const b = VOCAB_BUILDER.blankSentence(entry.example, entry.word, { base: entry.word, pos: entry.pos });
      expect(b.ask, `expected blankSentence for ${entry.word}`).toContain('___');
      return MEANING_AUDIO.shownText(b.ask);
    });

    const collectedDefault = MEANING_AUDIO.collectMeanings();
    expect(Array.isArray(collectedDefault.starterBlanks)).toBe(true);
    const starterTexts = new Set(collectedDefault.starterBlanks.map((m) => m.text));
    for (const ask of expectedAsks) {
      expect(starterTexts.has(ask), `missing starter blank sentence in starterBlanks: "${ask}"`).toBe(true);
    }

    // With includeStarterBlanks: true (used by CLI main()), starter ___ sentences appear directly in meanings
    const collectedAll = MEANING_AUDIO.collectMeanings(undefined, { includeStarterBlanks: true });
    const allTexts = new Set(collectedAll.meanings.map((m) => m.text));
    for (const ask of expectedAsks) {
      expect(allTexts.has(ask), `missing starter blank sentence in meanings: "${ask}"`).toBe(true);
      const spoken = MEANING_AUDIO.spokenText(ask);
      expect(spoken).not.toContain('___');
      expect(spoken.toLowerCase()).toContain('blank');
      expect(spoken).toMatch(/[.!?]$/);
    }

    // Spot-check exact spokenText transformation on a starter sentence
    expect(MEANING_AUDIO.spokenText('We can ___ the chart to see which plant grew fastest.'))
      .toBe('We can... blank... the chart to see which plant grew fastest.');
    expect(MEANING_AUDIO.spokenText('___ the two maps before writing your answer.'))
      .toBe('Blank... the two maps before writing your answer.');
  });
});
