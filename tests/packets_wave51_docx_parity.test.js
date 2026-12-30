// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const read = (file) => readFileSync(file, 'utf8');
const docx = require('../packets_docx.js');
const zipLib = require('../packets_zip.js');
const cards = require('../packets-print-cards.js');

const PNG_1X1 = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
const SVG_SAMPLE = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40"><circle cx="20" cy="20" r="15"/></svg>');

function parseStoreZip(bytes) {
  const buf = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  const view = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
  const dec = new TextDecoder('utf-8');
  const entries = {};
  let off = 0;
  while (off + 30 <= buf.length && view.getUint32(off, true) === 0x04034b50) {
    const compSize = view.getUint32(off + 18, true);
    const nameLen = view.getUint16(off + 26, true);
    const extraLen = view.getUint16(off + 28, true);
    const name = dec.decode(buf.subarray(off + 30, off + 30 + nameLen));
    const dataStart = off + 30 + nameLen + extraLen;
    entries[name] = buf.subarray(dataStart, dataStart + compSize);
    off = dataStart + compSize;
  }
  return entries;
}

function readXmlParts(res) {
  const files = parseStoreZip(res.bytes);
  const dec = new TextDecoder('utf-8');
  return {
    files,
    docXml: dec.decode(files['word/document.xml']),
    stylesXml: dec.decode(files['word/styles.xml']),
  };
}

const doms = [];
afterEach(() => {
  while (doms.length) {
    try { doms.pop().window.close(); } catch (_) {}
  }
  vi.restoreAllMocks();
});

describe('Wave 51: DOCX Page Size (A4 / Letter) & Dyslexia-Friendly Font Family', () => {
  it('supports Letter (12240x15840) and A4 (11906x16838) plus custom fontFamily across all 11 builders', () => {
    const builders = [
      ['buildWordSoundsDocx', () => docx.buildWordSoundsDocx({ title: 'WS', sections: [{ activity: 'decoding', items: [{ word: 'cat' }] }] }, { zip: zipLib, pageSize: 'a4', fontFamily: 'Lexend' })],
      ['buildVocabDocx', () => docx.buildVocabDocx({ title: 'Vocab', wordBank: ['erosion'], entries: [{ word: 'erosion' }] }, { zip: zipLib, pageSize: 'a4', fontFamily: 'Atkinson Hyperlegible' })],
      ['buildReadAlongDocx', () => docx.buildReadAlongDocx({ title: 'RA', paragraphs: [{ text: 'The river flows.' }] }, { zip: zipLib, pageSize: 'a4', fontFamily: 'OpenDyslexic' })],
      ['buildMathWorksheetDocx', () => docx.buildMathWorksheetDocx({ title: 'Math', facts: ['3 + 4'] }, { zip: zipLib, pageSize: 'a4', fontFamily: 'Verdana' })],
      ['buildMazeWorksheetDocx', () => docx.buildMazeWorksheetDocx({ title: 'Maze', paragraphs: [['The ', { num: 1, choices: ['cat', 'run', 'blue'], answer: 'cat' }, ' slept.']] }, { zip: zipLib, pageSize: 'a4', fontFamily: 'Lexend' })],
      ['buildChoiceWorksheetDocx', () => docx.buildChoiceWorksheetDocx({ title: 'Choice', activity: 'tiered_writing', prompt: 'Write a summary.' }, { zip: zipLib, pageSize: 'a4', fontFamily: 'Atkinson Hyperlegible' })],
      ['buildGeneralHandoutDocx', () => docx.buildGeneralHandoutDocx({ title: 'Handout', sections: [{ heading: 'Steps', items: ['Step 1'] }] }, { zip: zipLib, pageSize: 'a4', fontFamily: 'OpenDyslexic' })],
      ['buildWordCardsDocx', () => docx.buildWordCardsDocx({ title: 'Cards', cards: [{ word: 'sun' }] }, { zip: zipLib, pageSize: 'a4', fontFamily: 'Verdana' })],
      ['buildScoringSheetDocx', () => docx.buildScoringSheetDocx({ title: 'Score', sections: [{ label: 'S1', items: [{ script: 'cat', answer: 'cat' }] }] }, { zip: zipLib, pageSize: 'a4', fontFamily: 'Lexend' })],
      ['buildSymbolRunnerDocx', () => docx.buildSymbolRunnerDocx({ title: 'SR', items: [{ display: 'b', answer: 'b' }, { display: 'd', answer: 'd' }] }, { zip: zipLib, pageSize: 'a4', fontFamily: 'OpenDyslexic' })],
      ['buildPlaylistPassportDocx', () => docx.buildPlaylistPassportDocx({ title: 'Unit', stages: [{ label: 'Stage 1', domain: 'ELA' }] }, { zip: zipLib, pageSize: 'a4', fontFamily: 'Atkinson Hyperlegible' })],
    ];

    const expectedFonts = [
      'Lexend', 'Atkinson Hyperlegible', 'OpenDyslexic', 'Verdana',
      'Lexend', 'Atkinson Hyperlegible', 'OpenDyslexic', 'Verdana',
      'Lexend', 'OpenDyslexic', 'Atkinson Hyperlegible',
    ];

    builders.forEach(([name, run], idx) => {
      const { docXml, stylesXml } = readXmlParts(run());
      expect(docXml, name + ' A4 pgSz').toContain('<w:pgSz w:w="11906" w:h="16838"/>');
      expect(stylesXml, name + ' fontFamily').toContain('w:ascii="' + expectedFonts[idx] + '"');
      expect(stylesXml, name + ' hAnsi font').toContain('w:hAnsi="' + expectedFonts[idx] + '"');
    });

    // Default remains US Letter + Arial
    const def = readXmlParts(docx.buildWordSoundsDocx({
      title: 'Default',
      sections: [{ activity: 'decoding', items: [{ word: 'sun' }] }],
    }, { zip: zipLib }));
    expect(def.docXml).toContain('<w:pgSz w:w="12240" w:h="15840"/>');
    expect(def.stylesXml).toContain('w:ascii="Arial"');
  });
});

describe('Wave 51: Syllable Dots, Read-Along Bold-Start & ShowSupports Guard', () => {
  const sylLookup = (w) => {
    const map = {
      rabbit: ['rab', 'bit'],
      basket: ['bas', 'ket'],
      erosion: ['e', 'ro', 'sion'],
      sediment: ['sed', 'i', 'ment'],
      sunlight: ['sun', 'light'],
      butterfly: ['but', 'ter', 'fly'],
    };
    return map[w] || null;
  };

  it('applies syllable dots in Word Sounds and Vocab DOCX while excluding no-syllable activities', () => {
    const wsRes = readXmlParts(docx.buildWordSoundsDocx({
      title: 'Syllable Dots Test',
      syllablesOn: true,
      syllablesSrc: sylLookup,
      answerKeyOn: false,
      teacherReadAloud: false,
      sections: [
        { activity: 'decoding', label: 'Word Reading', items: [{ word: 'rabbit' }] },
        { activity: 'rhyming', label: 'Rhyme Time', items: [{ word: 'basket', choices: ['rabbit', 'cat'] }] },
        { activity: 'syllable_counting', label: 'Syllable Counting', items: [{ word: 'butterfly', values: ['1', '2', '3'] }] },
      ],
    }, { zip: zipLib, showListeningWords: true }));
    expect(wsRes.docXml).toContain('rab\u00b7bit');
    expect(wsRes.docXml).toContain('bas\u00b7ket');
    // syllable_counting must NOT give away syllable breaks on the student sheet
    expect(wsRes.docXml).toContain('butterfly');
    expect(wsRes.docXml).not.toContain('but\u00b7ter\u00b7fly');

    const vocabRes = readXmlParts(docx.buildVocabDocx({
      title: 'Science Vocab',
      syllablesOn: true,
      syllablesSrc: sylLookup,
      wordBank: ['erosion', 'sediment'],
      matchWords: [{ num: 1, word: 'erosion', answerLetter: 'A', meaning: 'wearing away of rock' }],
      matchDefs: [{ letter: 'A', meaning: 'wearing away of rock' }],
      answerKeyOn: false,
    }, { zip: zipLib }));
    expect(vocabRes.docXml).toContain('e\u00b7ro\u00b7sion');
    expect(vocabRes.docXml).toContain('sed\u00b7i\u00b7ment');
  });

  it('renders syllable dots and real OOXML <w:b/> Bold-Start runs in Read-Along DOCX and honors showSupports: false', () => {
    const res = readXmlParts(docx.buildReadAlongDocx({
      title: 'Garden Story',
      syllablesOn: true,
      syllablesSrc: sylLookup,
      boldStart: true,
      showSupports: false,
      paragraphs: [{ text: 'The rabbit saw sunlight.' }],
      customSupports: [{ quote: 'sunlight', text: 'Light from the sun.' }],
      answerKeyOn: false,
    }, { zip: zipLib }));

    // Syllable dots applied before Bold-Start split: "rab·bit" -> bold leading run + non-bold tail run
    expect(res.docXml).toContain('<w:b/>');
    expect(res.docXml).toMatch(/<w:r><w:rPr>[\s\S]*?<w:b\/>[\s\S]*?<\/w:rPr><w:t xml:space="preserve">rab<\/w:t><\/w:r><w:r>[\s\S]*?<w:t xml:space="preserve">\u00b7bit<\/w:t><\/w:r>/);
    expect(res.docXml).toMatch(/<w:r><w:rPr>[\s\S]*?<w:b\/>[\s\S]*?<\/w:rPr><w:t xml:space="preserve">sun\u00b7l<\/w:t><\/w:r><w:r>[\s\S]*?<w:t xml:space="preserve">ight<\/w:t><\/w:r>/);

    // Part 2 Reading Notes & Visual Supports must be suppressed when showSupports: false
    expect(res.docXml).not.toContain('Reading Notes &amp; Visual Supports');
    expect(res.docXml).not.toContain('Light from the sun.');
  });
});

describe('Wave 51: Word Sounds DOCX Parity Fixes (Thumbnails, Zero Phantom Credits, Custom Prompt, Scoops, Spans, Sentence Match, Read-Aloud)', () => {
  it('embeds Rhyming choice thumbnails, Sound Sort bank thumbnails, and handles pictureFor({ uri }) objects with zero phantom credits', () => {
    // 1. Real PNG returned as { uri } object by pictureFor -> embedded in Rhyming choices, Sound Sort bank, and item lead
    const picObjFor = (w) => {
      const low = String(w || '').toLowerCase();
      if (low === 'cat' || low === 'hat' || low === 'sun' || low === 'sock') {
        return { uri: PNG_1X1, set: 'mulberry' };
      }
      return null;
    };
    const withPics = readXmlParts(docx.buildWordSoundsDocx({
      title: 'Picture Parity',
      pictureFor: picObjFor,
      credits: ['Pictures: Mulberry Symbols (CC BY-SA 4.0).'],
      answerKeyOn: false,
      sections: [
        { activity: 'rhyming', label: 'Rhyme Time', items: [{ word: 'cat', choices: ['hat', 'dog'], answer: 'hat' }] },
        { activity: 'sound_sort', label: 'Sound Sort', items: [{ word: 'sun', mode: 'first', sound: 's', chips: [{ text: 'sun', member: true }, { text: 'sock', member: true }] }] },
      ],
    }, { zip: zipLib }));

    expect(withPics.files['word/media/image1.png']).toBeDefined();
    // Expect drawings in both Rhyming (lead + choice) and Sound Sort bank
    const drawingMatches = withPics.docXml.match(/<w:drawing>/g) || [];
    expect(drawingMatches.length).toBeGreaterThanOrEqual(4);
    expect(withPics.docXml).toContain('Mulberry Symbols');

    // 2. Non-raster SVG-only URIs -> 0 images embedded -> ZERO phantom credits in footer!
    const svgOnly = readXmlParts(docx.buildWordSoundsDocx({
      title: 'No Phantom Credits',
      pictureFor: () => ({ uri: SVG_SAMPLE, set: 'mulberry' }),
      credits: ['Pictures: Mulberry Symbols (CC BY-SA 4.0).'],
      answerKeyOn: false,
      sections: [
        { activity: 'rhyming', label: 'Rhyme Time', items: [{ word: 'cat', choices: ['hat', 'dog'], answer: 'hat' }] },
      ],
    }, { zip: zipLib }));
    expect(svgOnly.files['word/media/image1.png']).toBeUndefined();
    expect(svgOnly.docXml).not.toContain('Mulberry Symbols');
  });

  it('fixes read_sentence customPromptNoBlank duplication, adds syllable_counting scoops, mapping spans, and sentence_match rendering', () => {
    const res = readXmlParts(docx.buildWordSoundsDocx({
      title: 'Activity Parity',
      answerKeyOn: true,
      showListeningWords: true,
      sections: [
        {
          activity: 'read_sentence',
          label: 'Read a Sentence',
          items: [
            {
              word: 'cat',
              before: 'The little cat slept by the window.',
              after: '',
              customPrompt: 'The little cat slept by the window.',
              customPromptNoBlank: true,
              options: ['cat', 'dog'],
              answer: 'cat',
            },
          ],
        },
        {
          activity: 'syllable_counting',
          label: 'Syllable Counting',
          items: [{ word: 'rabbit', values: ['1', '2', '3', '4'], count: 2, syllables: ['rab', 'bit'] }],
        },
        {
          activity: 'mapping',
          label: 'Sound Mapping',
          items: [{ word: 'ship', phonemes: ['sh', 'i', 'p'], graphemes: ['sh', 'i', 'p'], spans: [2, 1, 1], soundCount: 3 }],
        },
        {
          activity: 'sentence_match',
          label: 'Sentence Match',
          items: [
            {
              word: 'cat',
              sentence: 'The cat sat on the mat.',
              sequence: ['cat', 'mat'],
              extras: ['sun'],
              choices: [
                { text: 'mat', pictureUri: PNG_1X1 },
                { text: 'cat', pictureUri: PNG_1X1 },
                { text: 'sun', pictureUri: PNG_1X1 },
              ],
            },
          ],
        },
      ],
    }, { zip: zipLib }));

    const [studentXml, keyXml] = res.docXml.split('<w:br w:type="page"/>');

    // read_sentence customPromptNoBlank: appears exactly ONCE and without '______________' appended to it
    const promptHits = studentXml.match(/The little cat slept by the window\./g) || [];
    expect(promptHits).toHaveLength(1);
    expect(studentXml).not.toContain('window.______________');

    // syllable_counting scoop arcs
    expect(studentXml).toContain('\u25E1');
    expect(studentXml).toContain('Scoops:');

    // mapping spans [2, 1, 1]: first box width should be 2x the width of box 2 and box 3!
    const gridCols = Array.from(studentXml.matchAll(/<w:gridCol w:w="(\d+)"\/>/g)).map((m) => Number(m[1]));
    const spanTripletIdx = gridCols.findIndex((w, i) => i + 2 < gridCols.length && w === gridCols[i + 1] * 2 && gridCols[i + 1] === gridCols[i + 2]);
    expect(spanTripletIdx).toBeGreaterThanOrEqual(0);

    // sentence_match dedicated rendering: sentence prompt + [ ___ ] boxes + embedded pictures + answer key order
    expect(studentXml).toContain('The cat sat on the mat.');
    expect(studentXml).toContain('[ ___ ]');
    expect(res.files['word/media/image1.png']).toBeDefined();
    expect(keyXml).toContain('Order: 1. cat, 2. mat');
  });

  it('adds a concise Teacher Read-Aloud Script page on listening worksheets when showListeningWords=false and answerKeyOn=false (unless teacherReadAloud=false)', () => {
    const baseListening = {
      title: 'Listening Check',
      showListeningWords: false,
      answerKeyOn: false,
      sections: [
        { activity: 'counting', label: 'Sound Counting', items: [{ word: 'shark', values: ['1', '2', '3'] }] },
        { activity: 'blending', label: 'Blend Sounds', items: [{ word: 'ship', sounds: ['sh', 'i', 'p'] }] },
        { activity: 'orthography', label: 'Sight & Spell', items: [{ word: 'frog', soundCount: 4 }] },
      ],
    };

    const withScript = readXmlParts(docx.buildWordSoundsDocx(baseListening, { zip: zipLib }));
    const parts = withScript.docXml.split('<w:br w:type="page"/>');
    expect(parts).toHaveLength(2);
    expect(parts[0]).not.toContain('shark');
    expect(parts[0]).not.toContain('frog');
    expect(parts[1]).toContain('Teacher Read-Aloud Script');
    expect(parts[1]).toContain('shark');
    expect(parts[1]).toContain('/sh/');
    expect(parts[1]).toContain('frog');

    // Explicitly suppressed via teacherReadAloud: false
    const suppressed = readXmlParts(docx.buildWordSoundsDocx(baseListening, { zip: zipLib, teacherReadAloud: false }));
    expect(suppressed.docXml).not.toContain('<w:br w:type="page"/>');
    expect(suppressed.docXml).not.toContain('Teacher Read-Aloud Script');
    expect(suppressed.docXml).not.toContain('shark');
  });
});

describe('Wave 51: Symbol Runner & Unit Playlist DOCX Builders + Maker Wiring', () => {
  it('builds Symbol Runner .docx (5x8 RAN grid + Cut-and-Fold Flashcards + CCC table + Teacher Key)', () => {
    const res = docx.buildSymbolRunnerDocx({
      title: 'Confusable Letters',
      modeLabel: 'Letters that look alike (b, d, p, q)',
      items: [
        { display: 'b', answer: 'b', promptRule: 'Say letter b', pictureUri: PNG_1X1 },
        { display: 'd', answer: 'd', promptRule: 'Say letter d' },
        { display: 'p', answer: 'p', promptRule: 'Say letter p' },
        { display: 'q', answer: 'q', promptRule: 'Say letter q' },
      ],
    }, { zip: zipLib });

    const { files, docXml } = readXmlParts(res);
    expect(res.filename).toBe('confusable-letters-symbol-runner.docx');
    expect(files['word/media/image1.png']).toBeDefined();
    expect(docXml).toContain('5\u00d78 Naming Grid');
    expect(docXml).toContain('Cut-and-Fold Flashcards');
    expect(docXml).toContain('Cover, Copy, Compare Sheet');
    expect(docXml).toContain('Teacher Key &amp; 60-Second Scoring Record');
    expect(docXml).toContain('1. Look &amp; Say (Fold to Cover)');
    expect(docXml).toContain('Items Correct / 60 s:');
  });

  it('builds Unit Playlist Student Passport .docx with stage badges, domains, notes & completion checkboxes', () => {
    const res = docx.buildPlaylistPassportDocx({
      title: 'Water Cycle Mini-Unit',
      adaptiveScaffold: true,
      homeLanguages: ['es', 'ar'],
      stages: [
        { label: 'Sort States of Water', domain: 'Science', itemCount: 8, summary: 'Group solid, liquid, and gas cards.' },
        { label: 'Sequence Evaporation to Rain', domain: 'Science', itemCount: 5, summary: 'Order the cycle stages.' },
        { label: 'Explain the Cycle', domain: 'Writing', itemCount: 1, summary: 'Write a 3-sentence explanation.' },
      ],
    }, { zip: zipLib });

    const { docXml } = readXmlParts(res);
    expect(res.filename).toBe('water-cycle-mini-unit-unit-passport.docx');
    expect(docXml).toContain('Water Cycle Mini-Unit \u2014 Unit Passport');
    expect(docXml).toContain('STAGE 1');
    expect(docXml).toContain('STAGE 2');
    expect(docXml).toContain('STAGE 3');
    expect(docXml).toContain('Science');
    expect(docXml).toContain('Writing');
    expect(docXml).toContain('\u2610 Started');
    expect(docXml).toContain('\u2610 Finished stage');
    expect(docXml).toContain('\u2610 Checked feedback');
    expect(docXml).toContain('My quick note or question:');
    expect(docXml).toContain('All 3 stages completed and final work saved.');
    expect(docXml).toContain('es, ar');
  });

  it('wires 1-click Download Word (.docx) cleanly in packets-symbol-runner.html with strict CSP preserved', async () => {
    const html = read('packets-symbol-runner.html');
    expect(html).toContain('id="sr-save-docx"');
    expect(html).not.toContain('src="packets_docx.js"'); // lazy-loaded, not in static head!
    const downloads = [];
    const blobs = [];
    const dom = new JSDOM(html, {
      runScripts: 'outside-only',
      url: 'https://packets.test/packets-symbol-runner.html',
      beforeParse(w) {
        w.Blob = class { constructor(parts, opts) { this.parts = parts; this.type = opts && opts.type; } };
        w.URL.createObjectURL = (b) => { blobs.push(b); return 'blob:sr-docx'; };
        w.URL.revokeObjectURL = () => {};
        w.HTMLAnchorElement.prototype.click = function () { downloads.push(this.getAttribute('download')); };
        w.HTMLElement.prototype.scrollIntoView = function () {};
      },
    });
    doms.push(dom);
    const w = dom.window;
    const d = w.document;
    for (const sc of d.querySelectorAll('script[src]')) {
      const src = sc.getAttribute('src');
      if (src && !src.includes('pptxgenjs')) w.eval(read(src));
    }
    // Simulate lazy script load returning packets_docx.js
    const origAppend = d.head.appendChild.bind(d.head);
    d.head.appendChild = (node) => {
      const ret = origAppend(node);
      if (node && node.tagName === 'SCRIPT' && node.getAttribute('src') === 'packets_docx.js') {
        w.eval(read('packets_docx.js'));
        if (typeof node.onload === 'function') node.onload();
      }
      return ret;
    };

    const btn = d.getElementById('sr-save-docx');
    expect(btn).not.toBeNull();
    btn.click();
    for (let i = 0; i < 40 && !downloads.length; i++) await new Promise((r) => setTimeout(r, 15));

    expect(downloads[0]).toMatch(/\.docx$/);
    const bytes = Buffer.concat(blobs[0].parts.map((p) => Buffer.from(p)));
    const { docXml } = readXmlParts({ bytes });
    expect(docXml).toContain('5\u00d78 Naming Grid');
    expect(docXml).toContain('Cut-and-Fold Flashcards');
  });

  it('wires 1-click Download Word (.docx) in packets-playlist.html with strict CSP and an accurate 23-file count', async () => {
    const html = read('packets-playlist.html');
    expect(html).toContain('id="download-docx"');
    expect(html).toContain('<span id="file-count">twenty-three</span>');
    expect(html).not.toContain('src="packets_docx.js"');
    const downloads = [];
    const blobs = [];
    const dom = new JSDOM(html, {
      runScripts: 'outside-only',
      url: 'https://packets.test/packets-playlist.html',
      beforeParse(w) {
        w.Blob = class { constructor(parts, opts) { this.parts = parts; this.type = opts && opts.type; } };
        w.URL.createObjectURL = (b) => { blobs.push(b); return 'blob:pl-docx'; };
        w.URL.revokeObjectURL = () => {};
        w.HTMLAnchorElement.prototype.click = function () { downloads.push(this.getAttribute('download')); };
        w.HTMLElement.prototype.scrollIntoView = function () {};
      },
    });
    doms.push(dom);
    const w = dom.window;
    const d = w.document;
    expect(d.querySelector('script[src="packets_teacher_drafts.js"]')).not.toBeNull();
    expect(1 + d.querySelectorAll('script[src], link[rel="stylesheet"], link[rel="icon"]').length).toBe(23);
    for (const sc of d.querySelectorAll('script[src]')) w.eval(read(sc.getAttribute('src')));
    d.dispatchEvent(new w.Event('DOMContentLoaded'));

    // Navigate to Step 3 so playlist builds
    d.getElementById('next-1').click();
    d.getElementById('next-2').click();

    const origAppend = d.head.appendChild.bind(d.head);
    d.head.appendChild = (node) => {
      const ret = origAppend(node);
      if (node && node.tagName === 'SCRIPT' && node.getAttribute('src') === 'packets_docx.js') {
        w.eval(read('packets_docx.js'));
        if (typeof node.onload === 'function') node.onload();
      }
      return ret;
    };

    const btn = d.getElementById('download-docx');
    expect(btn).not.toBeNull();
    btn.click();
    for (let i = 0; i < 40 && !downloads.length; i++) await new Promise((r) => setTimeout(r, 15));

    expect(downloads[0]).toMatch(/-unit-passport\.docx$/);
    const docxBlob = blobs.find((b) => b && b.type === docx.MIME) || blobs[blobs.length - 1];
    const bytes = Buffer.concat(docxBlob.parts.map((p) => Buffer.from(p)));
    const { docXml } = readXmlParts({ bytes });
    expect(docXml).toContain('Unit Passport');
    expect(docXml).toContain('STAGE 1');
    expect(docXml).toContain('\u2610 Started');
  });

  it('contains zero raw http(s):// or //domain.tld URLs in modified owned files', () => {
    for (const file of [
      'packets_docx.js',
      'packets-symbol-runner.js',
      'packets-symbol-runner.html',
      'packets-playlist.js',
      'packets-playlist.html',
    ]) {
      const src = read(file);
      expect(src, file + ' raw http(s)://').not.toMatch(/https?:\/\//i);
      expect(src, file + ' raw //domain.tld').not.toMatch(/['"`\s(]\/\/[a-z0-9-]+(?:\.[a-z0-9-]+)+\b/i);
    }
  });
});
