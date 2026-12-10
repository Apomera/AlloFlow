import { describe, it, expect } from 'vitest';
import path from 'path';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(__dirname, '..');
const wikibooks = require(path.join(ROOT, 'reading_library', 'import_wikibooks_full_texts.js'));
const { JSDOM } = require(require.resolve('jsdom', { paths: [path.join(ROOT, 'desktop/web-app/node_modules')] }));

describe('Wikibooks full texts', () => {
  it('copies formulas and raised or lowered text instead of dropping or flattening them', () => {
    const math = (inner) => '<math class="mwe-math-element mwe-math-element-inline" xmlns="http://www.w3.org/1998/Math/MathML">' + inner + '</math>';
    const html = '<div class="mw-parser-output">' +
      '<p>The energy is ' + math('<mi>E</mi><mo>=</mo><mi>m</mi><msup><mi>c</mi><mn>2</mn></msup>') + ' for a mass.</p>' +
      '<p>From TeX: <span class="mwe-math-element"><math><semantics><mi>x</mi><annotation encoding="application/x-tex">{\\displaystyle {\\frac {1}{2}}}</annotation></semantics></math></span>.</p>' +
      '<p>Water is H<sub>2</sub>O and a light-year is 9.46 × 10<sup>12</sup> km.<sup class="reference"><a href="#n1">[1]</a></sup></p>' +
      '</div>';
    const texts = wikibooks.extractChapter(html, JSDOM).blocks.map((b) => b.text);
    expect(texts).toEqual([
      'The energy is E = mc^2 for a mass.',
      'From TeX: 1/2.',
      'Water is H₂O and a light-year is 9.46 × 10¹² km.',
    ]);
  });

  it('keeps loose text and table columns, and leaves chapter menus out', () => {
    const link = (t) => '<a href="/wiki/X">' + t + '</a>';
    const html = '<div class="mw-parser-output">' +
      '<table class="infobox"><tr><td>Chapter 1</td><td>' + Array.from({ length: 10 }, (_, i) => link(i + 1)).join(' • ') + '</td></tr></table>' +
      '<p>' + link('Appendix A: Glossary') + ' — ' + link('Appendix B: Sources') + '</p>' +
      '<div>Give rescue breaths to victims of:<ul><li>Trauma</li></ul><br>For others, start compressions.</div>' +
      '<table class="wikitable"><tr><th>Type</th><th>Place</th></tr><tr><td>Bends<br>Pain</td><td>Joints</td></tr><tr><td>Chokes</td><td>Lungs</td></tr></table>' +
      '<table><tr><td>Study</td><td><ul><li>Jan tara sa.</li><li>Luis sirpi sa.</li></ul></td></tr><tr><td>Practice</td><td>Say it.</td></tr></table>' +
      '<div class="collapsible"><div class="title">buk</div><div class="body"><div><i>n</i></div><div>book</div></div></div>' +
      '</div>';
    const texts = wikibooks.extractChapter(html, JSDOM).blocks.map((b) => b.text);
    expect(texts).toEqual([
      'Give rescue breaths to victims of:',
      '• Trauma',
      'For others, start compressions.',
      'Type | Place\nBends; Pain | Joints\nChokes | Lungs',
      'Study', '• Jan tara sa.', '• Luis sirpi sa.', 'Practice', 'Say it.',
      'buk (n): book',
    ]);
  });

  it('names and orders chapters by the chapter list, not by a link in a sentence, and skips editor pages', () => {
    const link = (page, t) => '<a href="/wiki/First_Aid/' + page + '">' + t + '</a>';
    const html = '<div class="mw-parser-output"><p>' + link('Consent', 'First aid') + ' is the first treatment given to an injured person.</p>' +
      '<p>' + link('Training', 'Training') + ' — ' + link('Consent', 'Consent') + '</p><p>' + link('Manual_of_Style', 'Manual of Style') + '</p></div>';
    expect(wikibooks.bookLinks('First Aid', html, JSDOM).map((l) => l.label)).toEqual(['Training', 'Consent']);
  });
});
