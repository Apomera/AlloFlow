// @vitest-environment jsdom
// (2026-12-15) Three documents of the Portland corpus were held by the coverage gate for text no reader of the page sees
// or for a ligature the text layer misreads:
//  - a field-trip form edited in Acrobat: white boxes over the old labels, the labels retyped on top, so each read twice;
//  - an agenda exported from Google Docs with a stray copy of a sentence (and "sks") filled white on the white page;
//  - a budget amendment ("su\0ered") and a motion ("staƯ", "oƯset") whose ligature glyphs have no or the wrong Unicode.
// The extractor now leaves out text the page does not show and reads Calibri's mis-mapped capitals back; the gate reads
// a lost ligature as the one that makes a word the output has. A parent letter's "❑" written "☐" is the same check box.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createRequire } from 'node:module';
import { sliceBetween } from './helpers/anchored_slice.js';

const require = createRequire(import.meta.url);
const SRC = readFileSync(process.env.ALLO_PIPELINE_SOURCE || resolve('doc_pipeline_source.jsx'), 'utf8');
const fns = sliceBetween(SRC, 'function _alloPaintedGlyphs(', '// Text per marked-content id');
const { painted, drop, ligs } = new Function(fns + '\nreturn { painted: _alloPaintedGlyphs, drop: _alloDropHiddenTextItems, ligs: _alloRepairMismappedLigatures };')();
const NP = require(process.env.ALLO_NARRATION_MODULE ? resolve(process.env.ALLO_NARRATION_MODULE) : '../desktop/mcp/remediation_narration_plan.cjs');

// pdf.js 3.11 operator ids, the ones the walker reads.
const OPS = { save: 10, restore: 11, transform: 12, setGState: 9, beginText: 31, endText: 32, setCharSpacing: 33, setWordSpacing: 34, setHScale: 35, setLeading: 36, setFont: 37, setTextRenderingMode: 38, setTextRise: 39, moveText: 40, setLeadingMoveText: 41, setTextMatrix: 42, nextLine: 43, showText: 44, setFillRGBColor: 59, constructPath: 91, rectangle: 19, moveTo: 13, lineTo: 14, fill: 22, eoFill: 23, stroke: 20, endPath: 28, clip: 29, eoClip: 30, paintImageXObject: 85, paintFormXObjectBegin: 74, paintFormXObjectEnd: 75 };
const glyphs = (s) => Array.from(s).map((c) => ({ unicode: c, width: 500, isSpace: c === ' ' }));
const text = (s, x, y, extra = []) => [[OPS.beginText, []], ...extra, [OPS.setFont, ['f1', 10]], [OPS.setTextMatrix, [1, 0, 0, 1, x, y]], [OPS.showText, [glyphs(s)]], [OPS.endText, []]];
const color = (r, g, b) => [[OPS.setFillRGBColor, [r, g, b]]];
const rect = (x, y, w, h, paint = OPS.fill) => [[OPS.constructPath, [[OPS.rectangle], [x, y, w, h], [x, x + w, y, y + h]]], [paint, []]];
const run = (ops) => { const g = painted(ops.map((o) => o[0]), ops.map((o) => o[1]), OPS); return g; };
const hiddenText = (ops) => run(ops).filter((g) => g.hidden).map((g) => g.u).join('');
const item = (str, x, y) => ({ str, transform: [10, 0, 0, 10, x, y], width: str.length * 5, height: 10 });

describe('_alloPaintedGlyphs: text the page does not show', () => {
  it('a label under a later white box is hidden, its retyped twin on top is not (Acrobat whiteout)', () => {
    const ops = [...color(0, 0, 0), ...text('Old label', 60, 480), ...color(255, 255, 255), ...rect(55, 470, 200, 30), ...color(0, 0, 0), ...text('New label', 60, 480)];
    expect(hiddenText(ops)).toBe('Oldlabel');
  });
  it('white text on the white page is hidden; white text on a dark band is not', () => {
    expect(hiddenText([...color(255, 255, 255), ...text('ghost', 40, 300)])).toBe('ghost');
    expect(hiddenText([...color(20, 40, 90), ...rect(30, 290, 300, 30), ...color(255, 255, 255), ...text('Banner', 40, 300)])).toBe('');
    // A photo under it counts as something dark too.
    expect(hiddenText([[OPS.save, []], [OPS.transform, [400, 0, 0, 300, 0, 200]], [OPS.paintImageXObject, ['img1', 10, 10]], [OPS.restore, []], ...color(255, 255, 255), ...text('Caption', 40, 300)])).toBe('');
  });
  it('a box that covers part of a line hides only the glyphs it covers', () => {
    // 10 pt glyphs of width 500 advance 5 pt each: "ABCDEF" from x 100 to 130; the box covers x 98..116.
    const g = run([...color(0, 0, 0), ...text('ABCDEF', 100, 400), ...color(255, 255, 255), ...rect(98, 395, 18, 20)]);
    expect(g.filter((x) => x.hidden).map((x) => x.u).join('')).toBe('ABC');
  });
  it('a box painted before the text, or a stroked box, does not hide it', () => {
    expect(hiddenText([...color(255, 255, 255), ...rect(55, 470, 200, 30), ...color(0, 0, 0), ...text('Shown', 60, 480)])).toBe('');
    expect(hiddenText([...color(0, 0, 0), ...text('Shown', 60, 480), ...rect(55, 470, 200, 30, OPS.stroke)])).toBe('');
  });
  it('a covering box that is not plainly opaque does not count (soft mask, multiply, partial alpha)', () => {
    const under = [...color(0, 0, 0), ...text('Under', 60, 480)];
    expect(hiddenText([...under, [OPS.setGState, [[['SMask', { subtype: 'Alpha' }]]]], ...color(255, 255, 255), ...rect(55, 470, 200, 30)])).toBe('');
    expect(hiddenText([...under, [OPS.setGState, [[['BM', 'multiply']]]], ...color(255, 255, 255), ...rect(55, 470, 200, 30)])).toBe('');
    expect(hiddenText([...under, [OPS.setGState, [[['ca', 0.5]]]], ...color(255, 255, 255), ...rect(55, 470, 200, 30)])).toBe('');
  });
  it('a box clipped to a shape that is not a rectangle does not count', () => {
    const clipCurve = [[OPS.constructPath, [[OPS.moveTo, OPS.lineTo, OPS.lineTo], [0, 0, 600, 0, 0, 800], [0, 600, 0, 800]]], [OPS.clip, []], [OPS.endPath, []]];
    expect(hiddenText([...color(0, 0, 0), ...text('Under', 60, 480), ...clipCurve, ...color(255, 255, 255), ...rect(55, 470, 200, 30)])).toBe('');
  });
  it("a scan's invisible OCR layer (render mode 3) is the page's text, never hidden", () => {
    expect(hiddenText([[OPS.setTextRenderingMode, [3]], ...text('Scanned words', 60, 480), [OPS.setTextRenderingMode, [0]], ...color(255, 255, 255), ...rect(0, 0, 612, 792)])).toBe('');
  });
  it('text drawn fully transparent is hidden (spreadsheet accounting brackets)', () => {
    expect(hiddenText([[OPS.save, []], [OPS.setGState, [[['ca', 0]]]], ...text('(', 227, 388), [OPS.restore, []], ...text('1,017.00', 238, 388)])).toBe('(');
  });
  it('follows TD leading the way pdf.js does: nextLine moves down by the TD offset', () => {
    // TD 0 -12 sets the leading; T* then moves another 12 down, under the white box at y 370..380 only.
    const ops = [...color(0, 0, 0), [OPS.beginText, []], [OPS.setFont, ['f1', 10]], [OPS.setTextMatrix, [1, 0, 0, 1, 100, 400]], [OPS.showText, [glyphs('a')]], [OPS.setLeadingMoveText, [0, -12]], [OPS.showText, [glyphs('b')]], [OPS.nextLine, []], [OPS.showText, [glyphs('c')]], [OPS.endText, []], ...color(255, 255, 255), ...rect(90, 372, 40, 10)];
    expect(hiddenText(ops)).toBe('c');
  });
  it('returns null for a path format it does not read, so nothing is dropped', () => {
    expect(painted([OPS.constructPath], [[new Float32Array(4)]], OPS)).toBe(null);
  });
});

describe('_alloDropHiddenTextItems: the items pdf.js built from those glyphs', () => {
  it('drops a hidden item whole and keeps its visible twin', () => {
    const g = [...'Oldlabel'].map((u) => ({ u, hidden: true })).concat([...'Newlabel'].map((u) => ({ u, hidden: false })));
    const r = drop([item('Old label', 60, 480), item('New label', 60, 480)], g);
    expect(r.items.map((x) => x.str)).toEqual(['New label']);
    expect(r.hiddenChars).toBe(8);
  });
  it('strips a hidden tail glued to a visible item (agenda: "level.sks")', () => {
    const g = [...'level.'].map((u) => ({ u, hidden: false })).concat([...'sks'].map((u) => ({ u, hidden: true })));
    const r = drop([item('level.s', 300, 128), item('ks', 318, 128)], g);
    expect(r.items.map((x) => x.str)).toEqual(['level.']);
  });
  it('leaves items alone when nothing is hidden or an item cannot be placed', () => {
    const items = [item('One', 0, 0), item('Two', 0, 0)];
    expect(drop(items, [...'OneTwo'].map((u) => ({ u, hidden: false }))).items).toBe(items);
    const r = drop([item('Zebra', 0, 0)], [...'abc'].map((u) => ({ u, hidden: true })));
    expect(r.items.map((x) => x.str)).toEqual(['Zebra']);
    expect(r.hiddenChars).toBe(0);
  });
  it('matches through compatibility forms (a ligature glyph and its letters)', () => {
    const r = drop([item('office', 0, 0)], [{ u: 'o', hidden: true }, { u: 'ﬃ', hidden: true }, { u: 'c', hidden: true }, { u: 'e', hidden: true }]);
    expect(r.items).toEqual([]);
  });
});

describe("_alloRepairMismappedLigatures: Word's Calibri ligatures read as Latin capitals", () => {
  it('reads them back after a lowercase letter', () => {
    expect(ligs('the staƯ and the oƯset').text).toBe('the staff and the offset');
    expect(ligs('informaƟon, seƩings, draŌ').text).toBe('information, settings, draft');
    expect(ligs('aƩƟc').text).toBe('atttic'); // two in a row: the second is read once the first is letters
  });
  it('leaves real Vietnamese and romanized Japanese alone', () => {
    expect(ligs('LUYỆN TẬP CÓ HƯỚNG DẪN').text).toBe('LUYỆN TẬP CÓ HƯỚNG DẪN');
    expect(ligs('Ōsaka and Ước').text).toBe('Ōsaka and Ước');
    expect(ligs('Ōsaka').fixed).toBe(0);
  });
});

describe('assessSourceCoverage: lost ligatures and check boxes', () => {
  const page = (b) => '<!doctype html><html lang="en"><head><title>t</title></head><body><main>' + b + '</main></body></html>';
  const cov = (src, out) => NP.assessSourceCoverage({ sourceText: src, outputHtml: page('<p>' + out + '</p>'), pages: [{ pageNum: 1, text: src }], method: 'pdfjs', pageErrors: [], lowConfidencePages: [] });
  const BASE = 'The board reviewed the amendment and the budget for the coming year with the committee ';
  it('a ligature with no Unicode reads as the one ligature that makes an output word', () => {
    expect(cov(BASE + 'and students su\u0000ered losses.', BASE + 'and students suffered losses.').status).toBe('matched');
    expect(cov(BASE + 'the staƯ and the oƯset.', BASE + 'the staff and the offset.').status).toBe('matched');
    expect(cov(BASE + 'the �nal oce.', BASE + 'the final office.').status).toBe('matched');
  });
  it('a word the output lost is still missing', () => {
    const r = cov(BASE + 'and students su\u0000ered losses.', BASE + 'and students losses.');
    expect(r.status).toBe('review_required');
  });
  it('a Latin capital before a lowercase run in real text is not read as a ligature', () => {
    expect(cov(BASE + 'in Ōsaka today.', BASE + 'in Osaka today.').status).toBe('review_required');
  });
  it('an empty check box is one symbol whichever glyph draws it; a ticked box is not an empty one', () => {
    expect(cov(BASE + '❑ Yes ❑ No', BASE + '☐ Yes ☐ No').status).toBe('matched');
    expect(cov(BASE + '☐ Yes □ No', BASE + '❑ Yes ❑ No').status).toBe('matched');
    expect(cov(BASE + '☑ Yes ☐ No', BASE + '☐ Yes ☐ No').status).toBe('review_required');
  });
  it('a kerned word split after two letters ("Ar ts") reads as the output word; real two-word text does not', () => {
    expect(cov(BASE + 'the Music and the Ar ts Fund', BASE + 'the Music and the Arts Fund').status).toBe('matched');
    expect(cov(BASE + 'the Music and the Ar ts Fund', BASE + 'the Music and the Fund').status).toBe('review_required');
    // "On ce" is not joined when "on" is itself an output word.
    expect(cov(BASE + 'On ce more', BASE + 'On once more').status).toBe('review_required');
  });
  it('an en dash a font maps to "fi" between two years reads as the range the output prints, and only that range', () => {
    expect(cov(BASE + '2025fi2026 INCOME', BASE + '2025–2026 INCOME').status).toBe('matched');
    expect(cov(BASE + '2025fi2026 INCOME', BASE + '2024–2026 INCOME').status).toBe('review_required');
  });
  it('a tracked run the layout interleaves with other text matches as pieces of whole output words; a dropped word still fails', () => {
    const src = BASE + 't o o u r g u e s t 2 0 2 2 ABDULKADIR ALI';
    expect(cov(src, BASE + 'Thank You to our guest speakers! 2022 ABDULKADIR ALI').status).toBe('matched');
    expect(cov(src, BASE + 'Thank You to our speakers! 2022 ABDULKADIR ALI').status).toBe('review_required');
  });
  it('capital letters inside a long tracked heading are not glued into short words before the run is checked', () => {
    const src = BASE + 'H A P P Y N E W Y E A R ! H E R E A R E S O M E L O C A L O R G A N I Z A T I O N S W E L O O K F O R W A R D T O S U P P O R T I N G I N 2 0 2 3 , see the site at example.org now';
    const out = 'Happy New Year! Here are some local organizations we look forward to supporting in 2023, see the site at example.org now';
    expect(cov(src, BASE + out).status).toBe('matched');
    expect(cov(src, BASE + out.replace('local ', '')).status).toBe('review_required');
  });
});

describe('wiring in the extractor', () => {
  const ex = sliceBetween(SRC, 'let _hiddenTextChars = 0;', 'const fullText = pages.map');
  it('leaves hidden text out of each page before it is ordered and joined, sharing the page operator list', () => {
    expect(ex).toContain('_alloDropHiddenTextItems(tc.items, _alloPaintedGlyphs(_pageOpList.fnArray, _pageOpList.argsArray, window.pdfjsLib.OPS))');
    expect(ex.indexOf('_alloPaintedGlyphs(')).toBeLessThan(ex.indexOf('_alloOrderTextItems('));
  });
  it('reads mis-mapped ligatures back in the joined page text and says how many', () => {
    expect(ex).toContain('_alloRepairMismappedLigatures(pageText)');
    expect(ex).toContain('_calibriLigFixed');
  });
});
