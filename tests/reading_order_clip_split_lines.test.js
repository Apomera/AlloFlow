// A page whose body lines are split into two text objects at a clip edge (a macOS Quartz export of the FPPS
// stock-gift letter: "...to the Foundation for P" then "ortland Public Schools!", 1pt apart on one baseline)
// read as two columns: every left half first, then every right half, so the coverage gate missed
// "ortland", "informa", "documen" and the rest. A channel whose right-side lines continue left-side lines with
// no gap is not a gutter.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const dp = readFileSync(resolve(process.cwd(), 'doc_pipeline_source.jsx'), 'utf8');
const block = dp.match(/function _alloOrderTextItems\(items, opts\) \{[\s\S]*?\n  var _multi = \{ items: out,[^\r\n]*\};\r?\n  return _multi;\r?\n\}/);
if (!block) throw new Error('could not extract _alloOrderTextItems from source');
const order = new Function(block[0] + '\n; return _alloOrderTextItems;')();

const item = (str, x, y, width) => ({ str, transform: [11, 0, 0, 11, x, y], width, height: 11, fontName: 'g_d0_f3' });
const words = (text, x0, y) => { const out = []; let x = x0; for (const w of text.split(' ')) { const wd = w.length * 5.5; out.push(item(w, x, y, wd)); x += wd + 3; } return out; };
const joined = (items) => items.map((i) => i.str).join(' ').replace(/\s+/g, ' ').trim();

// The real page's pdf.js items (geometry as extracted; every letter and digit replaced): body lines split at x ~409.
const realPage = () => JSON.parse(readFileSync(resolve(process.cwd(), 'tests/fixtures/clip_split_lines_page.json'), 'utf8'))
  .map(([str, sx, sy, x, y, width, fontName]) => ({ str, transform: [sx, 0, 0, sy, x, y], width, height: sy, fontName }));

describe('lines split at a clip edge are not columns', () => {
  it('reads each line whole', () => {
    const items = realPage();
    const r = order(items);
    expect(r.applied).toBe(false);
    const ys = r.items.filter((i) => i.str.trim()).map((i) => i.transform[5]);
    // Top to bottom: no item comes after an item on a lower line.
    for (let k = 1; k < ys.length; k++) expect(ys[k]).toBeLessThanOrEqual(ys[k - 1] + 2);
    // and the right-hand pieces exist (the case is real): text past the clip edge on body lines
    expect(items.filter((i) => i.str.trim() && i.transform[4] >= 409.5).length).toBeGreaterThan(10);
  });

  it('still splits real columns with a gutter between them', () => {
    const items = []; let y = 700;
    for (let i = 0; i < 14; i++) {
      items.push(...words('Left column body text line number ' + i + ' reads here', 72, y));
      items.push(...words('Right column prose line ' + i + ' continues on', 330, y - 7));
      y -= 15;
    }
    const r = order(items);
    expect(r.applied).toBe(true);
    const text = joined(r.items);
    expect(text.indexOf('Left column body text line number 13')).toBeLessThan(text.indexOf('Right column prose line 0'));
  });
});
