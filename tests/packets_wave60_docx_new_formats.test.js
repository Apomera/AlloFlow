// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { TextDecoder } from 'node:util';
import { indexOfOrThrow } from './helpers/anchored_slice.js';

const require = createRequire(import.meta.url);
const docx = require('../packets_docx.js');
const zipLib = require('../packets_zip.js');

const TINY_PNG_URI =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';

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

function unpackDocx(res) {
  expect(res).toBeTruthy();
  expect(res.bytes).toBeInstanceOf(Uint8Array);
  expect(res.size).toBeGreaterThan(200);
  expect(res.filename).toMatch(/\.docx$/i);
  const files = parseStoreZip(res.bytes);
  expect(files['[Content_Types].xml']).toBeDefined();
  expect(files['_rels/.rels']).toBeDefined();
  expect(files['word/_rels/document.xml.rels']).toBeDefined();
  expect(files['word/styles.xml']).toBeDefined();
  expect(files['word/document.xml']).toBeDefined();
  const dec = new TextDecoder('utf-8');
  return {
    files,
    docXml: dec.decode(files['word/document.xml']),
    stylesXml: dec.decode(files['word/styles.xml']),
    relsXml: dec.decode(files['word/_rels/document.xml.rels']),
    ctXml: dec.decode(files['[Content_Types].xml']),
  };
}

function assertMonochromeOoxml(xml) {
  const colors = [...xml.matchAll(/w:(?:color|fill)="([0-9A-Fa-f]{6})"/g)].map((m) => m[1].toUpperCase());
  for (const hex of colors) {
    const r = hex.slice(0, 2);
    const g = hex.slice(2, 4);
    const b = hex.slice(4, 6);
    expect(r === g && g === b, `Non-monochrome OOXML color #${hex}`).toBe(true);
  }
}

describe('Wave 60 Task 1: Optional UDL Self-Reflection Footer across existing .docx builders', () => {
  const builders = [
    {
      name: 'buildWordSoundsDocx',
      run: (extra) => docx.buildWordSoundsDocx({
        title: 'Phonics Practice',
        answerKeyOn: true,
        sections: [{ activity: 'decoding', label: 'Read Words', items: [{ word: 'ship' }, { word: 'chat' }] }],
        ...(extra.onModel ? { selfReflection: extra.selfReflection } : {}),
      }, { zip: zipLib, ...(!extra.onModel && extra.selfReflection !== undefined ? { selfReflection: extra.selfReflection } : {}) }),
    },
    {
      name: 'buildVocabDocx',
      run: (extra) => docx.buildVocabDocx({
        title: 'Science Vocabulary',
        answerKeyOn: true,
        entries: [
          { word: 'habitat', meaning: 'the natural home of a plant or animal' },
          { word: 'migrate', meaning: 'to move from one region to another' },
        ],
        ...(extra.onModel ? { selfReflection: extra.selfReflection } : {}),
      }, { zip: zipLib, ...(!extra.onModel && extra.selfReflection !== undefined ? { selfReflection: extra.selfReflection } : {}) }),
    },
    {
      name: 'buildReadAlongDocx',
      run: (extra) => docx.buildReadAlongDocx({
        title: 'Pond Life',
        answerKeyOn: true,
        paragraphs: ['Frogs live near ponds. They leap into the water.'],
        questions: [{ kind: 'mc', prompt: 'Where do frogs live?', choices: ['Ponds', 'Deserts'], answer: 0 }],
        ...(extra.onModel ? { selfReflection: extra.selfReflection } : {}),
      }, { zip: zipLib, ...(!extra.onModel && extra.selfReflection !== undefined ? { selfReflection: extra.selfReflection } : {}) }),
    },
    {
      name: 'buildMathWorksheetDocx',
      run: (extra) => docx.buildMathWorksheetDocx({
        title: 'Addition Practice',
        answerKeyOn: true,
        facts: [{ a: 7, b: 5, op: 'add', answer: '12' }, { a: 8, b: 6, op: 'add', answer: '14' }],
        ...(extra.onModel ? { selfReflection: extra.selfReflection } : {}),
      }, { zip: zipLib, ...(!extra.onModel && extra.selfReflection !== undefined ? { selfReflection: extra.selfReflection } : {}) }),
    },
    {
      name: 'buildMazeWorksheetDocx',
      run: (extra) => docx.buildMazeWorksheetDocx({
        title: 'CBM-Maze Reading',
        answerKeyOn: true,
        items: [{ before: 'The dog ran ', choices: ['fast', 'blue', 'table'], answer: 'fast', after: ' across the yard.' }],
        ...(extra.onModel ? { selfReflection: extra.selfReflection } : {}),
      }, { zip: zipLib, ...(!extra.onModel && extra.selfReflection !== undefined ? { selfReflection: extra.selfReflection } : {}) }),
    },
    {
      name: 'buildChoiceWorksheetDocx',
      run: (extra) => docx.buildChoiceWorksheetDocx({
        title: 'States of Matter Sort',
        activity: 'concept_sort',
        answerKeyOn: true,
        categories: ['Solid', 'Liquid'],
        cards: [{ text: 'Ice cube', category: 'Solid' }, { text: 'Water', category: 'Liquid' }],
        ...(extra.onModel ? { selfReflection: extra.selfReflection } : {}),
      }, { zip: zipLib, ...(!extra.onModel && extra.selfReflection !== undefined ? { selfReflection: extra.selfReflection } : {}) }),
    },
  ];

  builders.forEach(({ name, run }) => {
    it(`${name}: omits self-reflection by default and appends it before the Teacher Answer Key when enabled`, () => {
      const offDoc = unpackDocx(run({}));
      expect(offDoc.docXml).not.toContain('How did this feel?');
      expect(offDoc.docXml).not.toContain('Felt confident');
      expect(offDoc.docXml).not.toContain('One thing I noticed or want to ask:');

      // Enabled via model.selfReflection = true
      const onModelDoc = unpackDocx(run({ onModel: true, selfReflection: true }));
      expect(onModelDoc.docXml).toContain('How did this feel?');
      expect(onModelDoc.docXml).toContain('[ ] Felt confident    [ ] Needed a little help    [ ] Want more practice');
      expect(onModelDoc.docXml).toContain('One thing I noticed or want to ask: ________________________________________');

      // Must appear BEFORE the page-broken Teacher Answer Key!
      const reflectIdx = onModelDoc.docXml.indexOf('How did this feel?');
      const keyBreakIdx = onModelDoc.docXml.indexOf('<w:br w:type="page"/>');
      expect(keyBreakIdx).toBeGreaterThan(0);
      expect(reflectIdx).toBeGreaterThan(0);
      expect(reflectIdx).toBeLessThan(keyBreakIdx);

      // Enabled via opts.selfReflection = true
      const onOptsDoc = unpackDocx(run({ onModel: false, selfReflection: true }));
      expect(onOptsDoc.docXml).toContain('How did this feel?');
      expect(onOptsDoc.docXml.indexOf('How did this feel?')).toBeLessThan(onOptsDoc.docXml.indexOf('<w:br w:type="page"/>'));
    });
  });

  it('places self-reflection before Teacher Read-Aloud Script in buildWordSoundsDocx when answerKeyOn is false', () => {
    const res = docx.buildWordSoundsDocx({
      title: 'Listening Sounds',
      answerKeyOn: false,
      teacherReadAloud: true,
      selfReflection: true,
      sections: [{ activity: 'blending', label: 'Blend Sounds', items: [{ word: 'cat', sounds: ['k', 'a', 't'] }] }],
    }, { zip: zipLib });
    const { docXml } = unpackDocx(res);
    const reflectIdx = docXml.indexOf('How did this feel?');
    const scriptBreakIdx = docXml.indexOf('<w:br w:type="page"/>');
    expect(reflectIdx).toBeGreaterThan(0);
    expect(scriptBreakIdx).toBeGreaterThan(reflectIdx);
    expect(docXml).toContain('Teacher Read-Aloud Script');
  });
});

describe('Wave 60 Task 2: buildVocabFrayerDocx (4-Quadrant Monochrome Frayer Models)', () => {
  it('builds 2 cards per page with page breaks, pre-filled definition/example, embedded picture, A4, OpenDyslexic, Arabic bidi, and optional selfReflection', () => {
    const res = docx.buildVocabFrayerDocx({
      title: 'Ecosystem Vocabulary',
      words: [
        {
          word: 'ecosystem',
          definition: 'living and nonliving things interacting in one place',
          example: 'a coral reef or desert',
          pictureUri: TINY_PNG_URI,
        },
        {
          word: 'predator',
          meaning: 'an animal that hunts other animals for food',
          example: 'hawk',
        },
        {
          word: 'decomposer',
        },
      ],
      fontFamily: 'OpenDyslexic',
      pageSize: 'a4',
      bilingualLang: 'ar',
      selfReflection: true,
    }, { zip: zipLib });

    const { files, docXml, stylesXml, relsXml } = unpackDocx(res);
    expect(docXml).toContain('<w:pgSz w:w="11906" w:h="16838"/>');
    expect(stylesXml).toContain('w:ascii="OpenDyslexic"');
    expect(docXml).toContain('<w:bidi/>');
    expect(docXml).toContain('<w:rtl/>');
    expect(docXml).toContain('Target Word:');
    expect(docXml).toContain('ecosystem');
    expect(docXml).toContain('predator');
    expect(docXml).toContain('decomposer');
    expect(docXml).toContain('Definition');
    expect(docXml).toContain('Characteristics / Picture');
    expect(docXml).toContain('Examples');
    expect(docXml).toContain('Non-Examples');
    expect(docXml).toContain('living and nonliving things interacting in one place');
    expect(docXml).toContain('a coral reef or desert');
    expect(docXml).toContain('How did this feel?');

    // 3 words -> 2 pages -> exactly 1 page break between pair 1 (words 1-2) and pair 2 (word 3)
    const breaks = docXml.match(/<w:br w:type="page"\/>/g) || [];
    expect(breaks).toHaveLength(1);
    const page1 = docXml.slice(0, indexOfOrThrow(docXml, '<w:br w:type="page"/>'));
    const page2 = docXml.slice(indexOfOrThrow(docXml, '<w:br w:type="page"/>'));
    expect(page1).toContain('ecosystem');
    expect(page1).toContain('predator');
    expect(page1).not.toContain('decomposer');
    expect(page2).toContain('decomposer');

    // Embedded PNG image in Characteristics / Picture
    expect(files['word/media/image1.png']).toBeDefined();
    expect(relsXml).toContain('media/image1.png');
    assertMonochromeOoxml(docXml);
  });

  it('defaults to Letter page size, Arial font, and no self-reflection footer when omitted', () => {
    const res = docx.buildVocabFrayerDocx({
      title: 'Basic Words',
      words: ['solar', 'lunar'],
    }, { zip: zipLib });
    const { docXml, stylesXml } = unpackDocx(res);
    expect(docXml).toContain('<w:pgSz w:w="12240" w:h="15840"/>');
    expect(stylesXml).toContain('w:ascii="Arial"');
    expect(docXml).not.toContain('How did this feel?');
    expect(docXml).not.toContain('<w:br w:type="page"/>');
    assertMonochromeOoxml(docXml);
  });
});

describe('Wave 60 Task 3: buildCornellNotesDocx (Cornell Notes & Reading Response)', () => {
  it('builds 2-column Cornell Notes with pre-filled vocabWords, Academic Sentence Frames, Summary Box, Atkinson Hyperlegible, A4, Arabic bidi, and selfReflection', () => {
    const res = docx.buildCornellNotesDocx({
      title: 'The Water Cycle',
      vocabWords: [
        { word: 'evaporation', meaning: 'liquid turning into water vapor' },
        { word: 'condensation', meaning: 'water vapor cooling into droplets' },
      ],
      prompts: [
        'The main idea of this passage is...',
        'One detail from the text that supports this is...',
        'A question I still have is...',
      ],
      fontFamily: 'Atkinson Hyperlegible',
      pageSize: 'a4',
      bilingualLang: 'ar',
      selfReflection: true,
    }, { zip: zipLib });

    const { docXml, stylesXml } = unpackDocx(res);
    expect(docXml).toContain('<w:pgSz w:w="11906" w:h="16838"/>');
    expect(stylesXml).toContain('w:ascii="Atkinson Hyperlegible"');
    expect(docXml).toContain('<w:bidi/>');
    expect(docXml).toContain('<w:rtl/>');
    expect(docXml).toContain('Name:');
    expect(docXml).toContain('Date:');
    expect(docXml).toContain('Cues &amp; Key Words');
    expect(docXml).toContain('Notes &amp; Text Evidence');
    expect(docXml).toContain('evaporation');
    expect(docXml).toContain('condensation');
    expect(docXml).toContain('Academic Sentence Frames');
    expect(docXml).toContain('The main idea of this passage is...');
    expect(docXml).toContain('One detail from the text that supports this is...');
    expect(docXml).toContain('A question I still have is...');
    expect(docXml).toContain('Summary Box');
    expect(docXml).toContain('How did this feel?');
    assertMonochromeOoxml(docXml);
  });

  it('fills default Academic Sentence Frames and omits self-reflection when not passed', () => {
    const res = docx.buildCornellNotesDocx({
      title: 'Rainforests',
      vocabWords: ['canopy'],
      bilingualLang: 'es',
    }, { zip: zipLib });

    const { docXml } = unpackDocx(res);
    expect(docXml).toContain('Instrucciones (Espa\u00f1ol)');
    expect(docXml).toContain('The main idea of this passage is...');
    expect(docXml).toContain('One detail from the text that supports this is...');
    expect(docXml).toContain('A question I still have is...');
    expect(docXml).not.toContain('How did this feel?');
    expect(docXml).not.toContain('<w:bidi/>');
    assertMonochromeOoxml(docXml);
  });
});

describe('Wave 60 Task 4: buildCerLabReportDocx (CER STEM Lab Report)', () => {
  it('builds a monochrome CER Lab Report with Investigation Question, Data table, Claim, Evidence, Reasoning, A4, OpenDyslexic, Arabic bidi, and selfReflection', () => {
    const res = docx.buildCerLabReportDocx({
      title: 'Series Circuit Investigation',
      activity: 'stem_circuit',
      scenario: 'Series circuit (6 V battery, Bulb 1: 3 ohms, Bulb 2: 3 ohms).',
      fontFamily: 'OpenDyslexic',
      pageSize: 'a4',
      bilingualLang: 'ar',
      selfReflection: true,
    }, { zip: zipLib });

    const { docXml, stylesXml } = unpackDocx(res);
    expect(docXml).toContain('<w:pgSz w:w="11906" w:h="16838"/>');
    expect(stylesXml).toContain('w:ascii="OpenDyslexic"');
    expect(docXml).toContain('<w:bidi/>');
    expect(docXml).toContain('<w:rtl/>');
    expect(docXml).toContain('Name:');
    expect(docXml).toContain('Date:');
    expect(docXml).toContain('Series circuit (6 V battery, Bulb 1: 3 ohms, Bulb 2: 3 ohms).');
    expect(docXml).toContain('1. Investigation Question &amp; Prediction');
    expect(docXml).toContain('2. Data &amp; Observations');
    expect(docXml).toContain('Switches Closed');
    expect(docXml).toContain('3. Claim');
    expect(docXml).toContain('Based on our investigation, I claim that...');
    expect(docXml).toContain('4. Evidence');
    expect(docXml).toContain('My data shows that...');
    expect(docXml).toContain('5. Reasoning');
    expect(docXml).toContain('This evidence supports my claim because...');
    expect(docXml).toContain('How did this feel?');
    assertMonochromeOoxml(docXml);
  });

  it('adapts Data & Observations columns for stem_data_explorer and stem_geometry_grid and omits self-reflection by default', () => {
    const dataRes = unpackDocx(docx.buildCerLabReportDocx({
      title: 'Plant Growth Data',
      activity: 'stem_data_explorer',
      scenario: 'Compare sunny vs shady plant heights in cm.',
      fontFamily: 'Atkinson Hyperlegible',
      pageSize: 'letter',
    }, { zip: zipLib }));
    expect(dataRes.docXml).toContain('<w:pgSz w:w="12240" w:h="15840"/>');
    expect(dataRes.stylesXml).toContain('w:ascii="Atkinson Hyperlegible"');
    expect(dataRes.docXml).toContain('Group / Condition');
    expect(dataRes.docXml).toContain('Median / Mean');
    expect(dataRes.docXml).not.toContain('How did this feel?');
    assertMonochromeOoxml(dataRes.docXml);

    const geoRes = unpackDocx(docx.buildCerLabReportDocx({
      title: 'Garden Perimeter Lab',
      activity: 'stem_geometry_grid',
      scenario: 'Test rectangles with area 12 sq units.',
    }, { zip: zipLib }));
    expect(geoRes.docXml).toContain('Area (sq units)');
    expect(geoRes.docXml).toContain('Perimeter (units)');
    assertMonochromeOoxml(geoRes.docXml);
  });
});

describe('Wave 60 Hygiene: zero raw URLs in packets_docx.js and new test file', () => {
  it('contains zero raw http(s):// or //domain.tld URLs in packets_docx.js', () => {
    const src = readFileSync('packets_docx.js', 'utf8');
    expect(src).not.toMatch(/https?:\/\//i);
    expect(src).not.toMatch(/(?:^|['"`\s])\/\/[a-z0-9.-]+\.[a-z]{2,}/i);
  });
});
