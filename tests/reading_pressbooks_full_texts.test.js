import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(__dirname, '..');
const LIB = path.join(ROOT, 'reading_library');
const importer = require(path.join(LIB, 'import_pressbooks_full_texts.js'));
const readJson = (file) => JSON.parse(fs.readFileSync(file, 'utf8'));

describe('Open Textbook Library Pressbooks pilot', () => {
  const cardIndex = readJson(path.join(LIB, 'index_cards.json'));
  const promoted = cardIndex.books.filter((b) => b.sourceId === 'open-textbook-library' && b.contentType === 'open-textbook-full-text');

  it('promotes only titles in the audited list, and none from the not-promoted list', () => {
    expect(promoted.length).toBeGreaterThan(0);
    for (const entry of promoted) {
      const id = Number(/^otl-(\d+)-/.exec(entry.slug)[1]);
      expect(importer.BOOKS[id], entry.slug).toBeTruthy();
      expect(importer.NOT_PROMOTED[id]).toBeUndefined();
    }
    for (const id of Object.keys(importer.NOT_PROMOTED)) {
      const entry = cardIndex.books.find((b) => b.slug.startsWith('otl-' + id + '-'));
      if (entry) expect(entry.contentType, entry.slug).toBe('textbook-source-card');
    }
  });

  it('records an open license, credit, and the chapter list for every promoted book', () => {
    for (const entry of promoted) {
      const book = readJson(path.join(LIB, entry.file));
      expect(book.licenseUrl).toMatch(importer.ALLOWED_LICENSE);
      expect(book.usagePolicy).toMatchObject({ access: 'mirrored', ai: true, attributionRequired: true });
      if (/by-sa/.test(book.licenseUrl)) expect(book.usagePolicy.shareAlike).toBe(true);
      if (book.usagePolicy.shareAlike) expect(book.pages[0].text).toMatch(/share your version under (the same license|CC BY-SA)/);
      // Re-runs keep the Open Textbook Library record, not the book's own site.
      expect(book.source.catalogUrl).toMatch(/^https:\/\/open\.umn\.edu\/opentextbooks\/textbooks\//);
      expect(book.mirror.catalogCard.contentType).toBe('textbook-source-card');
      expect(book.authors.length).toBeGreaterThan(0);
      expect(book.title).not.toMatch(/&amp;|&#\d+;/);
      expect(book.pages[0].text).toMatch(/^Source note: this is a text-only copy of /);
      expect(book.pages[0].text).toContain(book.license);
      expect(book.mirror.chapters.length).toBeGreaterThan(0);
      for (const chapter of book.mirror.chapters) expect(chapter.license).toMatch(importer.ALLOWED_LICENSE);
      expect(book.pages.every((p) => !p.img)).toBe(true);
      expect(entry.wordCount).toBe(book.stats.words);
      // Coverage rule: at most 10% of text chapters left out for other terms.
      const otherTerms = book.mirror.leftOut.filter((l) => l.reason !== 'no text').length;
      expect(importer.tooMuchLeftOut(otherTerms, book.mirror.chapters.length + otherTerms)).toBe(false);
      const marked = book.pages.slice(1).flatMap((p) => p.text.split(/\n\n+/)).filter((para) => importer.marksOtherTerms(para));
      expect(marked).toEqual([]);
    }
  });

  it('honors robots.txt rules that block the Pressbooks API and exports', () => {
    const rules = importer.parseRobots('User-agent: *\nDisallow: /*/wp-json/\nDisallow: /*/open/\nAllow: /\n');
    expect(rules).toEqual([
      { allow: false, path: '/*/wp-json/' },
      { allow: false, path: '/*/open/' },
      { allow: true, path: '/' },
    ]);
  });

  it('keeps a book only when at most 10% of its chapters are left out (exactly 10% is allowed)', () => {
    expect(importer.tooMuchLeftOut(1, 10)).toBe(false);
    expect(importer.tooMuchLeftOut(1, 11)).toBe(false);
    expect(importer.tooMuchLeftOut(2, 19)).toBe(true);
    expect(importer.tooMuchLeftOut(0, 5)).toBe(false);
  });

  it('turns LaTeX formulas into readable text instead of raw markup or nothing', () => {
    const t = importer.latexToText;
    expect(t(String.raw`\frac{3}{5}`)).toBe('3/5');
    expect(t(String.raw`P(H|E) = \dfrac{P(H)\times P(E|H)}{P(E)}`)).toBe('P(H|E) = (P(H) × P(E|H))/P(E)');
    expect(t(String.raw`\text{speed (m/s)} = \sqrt{\frac{gL}{2\pi}}`)).toBe('speed (m/s) = √(gL/2π)');
    expect(t(String.raw`\Delta G = \Delta H - T\Delta S`)).toBe('ΔG = ΔH - TΔS');
    expect(t(String.raw`25^\circ C`)).toBe('25°C');
    expect(t(String.raw`y = \sin(\theta) + x^{2}`)).toBe('y = sin(θ) + x^2');
    expect(t(String.raw`\begin{array}{r @{{}={}} l}\%\;change & \frac { { Q }_{ 2 }-{ Q }_{ 1 } }{ 2 } \\[1em] & 200/2 \\ & = 100 \end{array}`))
      .toBe('% change = (Q_2-Q_1)/2; = 200/2; = 100');
    expect(t(String.raw`{\text{10}}^{5}\phantom{\rule{0.25em}{0ex}}\Omega`)).toBe('10^5 Ω');
    expect(t(String.raw`\frac { I _ { 1 } } { I _ { 2 } } = \frac { D _ { 2 } ^ { 2 } } { D _ { 1 } ^ { 2 } }`)).toBe('I_1/I_2 = D_2^2/D_1^2');
    expect(t(String.raw`\dfrac{\delta{L}^{*}}{{k}_{L}{S}_{L}}`)).toBe('δL^*/(k_LS_L)');
    expect(t(String.raw`\frac{MU_1}{P_1} = \frac{2,900}{3}`)).toBe('MU_1/P_1 = 2,900/3');
    expect(t(String.raw`L\succsim L^\prime\Longleftrightarrow U(L^{\prime\prime})`)).toBe('L ≿ L′ ⟺ U(L′′)');
    // Combining marks, built from code points so an editor cannot fold them into precomposed letters.
    expect(t(String.raw`\bar{u} + \hat x`)).toBe('u' + String.fromCharCode(0x304) + ' + x' + String.fromCharCode(0x302));
    const { JSDOM } = require(require.resolve('jsdom', { paths: [path.join(ROOT, 'desktop/web-app/node_modules')] }));
    const html = String.raw`<html><body><div id="content"><section data-type="chapter"><h1 class="entry-title">T</h1>` +
      String.raw`<p>use the unit fraction[latex]\frac{1}{8}[/latex]to count to [latex]\frac{3}{8}[/latex].</p>` +
      String.raw`<p>Current is <img class="ql-img-inline-formula" alt="I\propto V\text{.}" src="f.svg"></p></section></div></body></html>`;
    const r = importer.extractChapter(html, JSDOM);
    expect(r.blocks.map((b) => b.text)).toEqual(['use the unit fraction 1/8 to count to 3/8.', 'Current is I ∝ V.']);
    expect(r.stats.math).toBe(3);
  });

  it('reads equations, matrices, MathML and raised or lowered text as print shows them', () => {
    const t = importer.latexToText;
    expect(t(String.raw`\begin{equation} \int\frac{dn}{n(1-n)} = \int r_0 d\tau \end{equation}`)).toBe('∫dn/(n(1-n)) = ∫r_0 dτ');
    expect(t(String.raw`\begin{align*} J=&\left( \begin{array}{cc} a & b \\ c & d \end{array} \right), \end{align*}`)).toBe('J = (a, b; c, d),');
    expect(t(String.raw`1 \text{m}^3 = 10^{(2\times3)}\text{cm}^3 \tag{6.6}`)).toBe('1 m^3 = 10^(2 × 3)cm^3 (6.6)');
    expect(t(String.raw`\frac{\sin{A}}{a}, \; 1.609~\textrm{km}, \; r\lt0, \; \sqrt[3]{x+1}`)).toBe('(sin A)/a, 1.609 km, r < 0, ∛(x+1)');
    expect(t(String.raw`\stackrel{\text{zero}}{\stackrel{}{0,}}\hfill`)).toBe('0, (zero)');
    expect(t(String.raw`\binom{n}{x} \mathrel{=} \binom nx`)).toBe('(n choose x) = (n choose x)');
    expect(t(String.raw`v_{in} \textgreater v_{out} \enspace \(\overline{x}\)`)).toBe('v_in > v_out x' + String.fromCharCode(0x305));
    // A hat over a letter, the limits of a sum, and a time signature.
    expect(t(String.raw`\stackrel{^}{y}=4.83`)).toBe('y' + String.fromCharCode(0x302) + ' = 4.83');
    expect(t(String.raw`\stackrel{11}{\underset{i = 1}{\Sigma }}{\epsilon }^{2}`)).toBe('Σ_(i = 1)^11 ε^2');
    expect(t(String.raw`\lim_{x} x`)).toBe('lim_x x');
    expect(t('^4_4')).toBe('4/4');
    expect(t(String.raw`\mathrm{V^6_5}`)).toBe('V^6_5');
    // Music: scale degrees with arrows, and stacked figures.
    expect(t(String.raw`\downarrow\hat{\mathsf{6}}`)).toBe('↓6' + String.fromCharCode(0x302));
    expect(t(String.raw`\mathrm{vii^{o}\begin{smallmatrix}6\\5\end{smallmatrix}}`)).toBe('vii°6/5');
    expect(t(String.raw`\mathrm{vii^{o7}}`)).toBe('vii°7');
    const { JSDOM } = require(require.resolve('jsdom', { paths: [path.join(ROOT, 'desktop/web-app/node_modules')] }));
    const page = (body) => '<html><body><div id="content"><section data-type="chapter"><h1 class="entry-title">T</h1>' + body + '</section></div></body></html>';
    const r = importer.extractChapter(page(
      '<p>Bernoulli says<math><mi>P</mi><mo>+</mo><mfrac><mn>1</mn><mn>2</mn></mfrac><mi>ρ</mi><msup><mi>V</mi><mn>2</mn></msup><mo>=</mo><msub><mi>P</mi><mn>0</mn></msub></math>holds.</p>' +
      '<p><math><mi>V</mi><mo>=</mo><msqrt><mfrac><mrow><mn>2</mn><mo>(</mo><msub><mi>P</mi><mn>0</mn></msub><mo>−</mo><mi>P</mi><mo>)</mo></mrow><mi>ρ</mi></mfrac></msqrt></math></p>' +
      '<p>An angstrom is 10<sup>-10</sup> m; glucose is C<sub>6</sub>H<sub>12</sub>O<sub>6</sub>; T<sub>alt</sub> = 288 <sup>o</sup>K.</p>' +
      '<p>The 19<sup>th</sup> century.<sup><a class="footnote" href="#f1">1</a></sup> Brand<sup>TM</sup>.</p>'), JSDOM);
    expect(r.blocks.map((b) => b.text)).toEqual([
      'Bernoulli says P + 1/2ρV^2 = P_0 holds.',
      'V = √(2(P_0 − P)/ρ)',
      'An angstrom is 10⁻¹⁰ m; glucose is C₆H₁₂O₆; T_alt = 288 °K.',
      'The 19th century.1 BrandTM.',
    ]);
    // Leader dots printed across a line become one ellipsis; a normal ellipsis stays.
    const dots = importer.extractChapter(page('<p>Makes spores …………………….. Fern (go to 4)</p><p>Page one ........ 12</p><p>Well… maybe. Wait....</p>'), JSDOM);
    expect(dots.blocks.map((b) => b.text)).toEqual(['Makes spores … Fern (go to 4)', 'Page one … 12', 'Well… maybe. Wait....']);
    // Raised letters: phonetics and exponents keep their meaning; words, notes and marks stay plain text.
    const letters = importer.extractChapter(page('<p>pit [p<sup>h</sup>], 2<sup>n</sup> rows, K<sup>B</sup>, e<sup>-kt</sup>, ' +
      'do<sup>&lt;w&gt;</sup>it, Angela <sup>SMITH</sup>, CHI<sup>CA</sup>GO, 150<sup>ieme</sup>, <sup>Notes:</sup> x</p>' +
      '<p>(<em>C</em><em><sup>W</sup>C</em><sup><em>W</em></sup>), k<sup>y</sup>, O<sub>2 →</sub>CO<sub>2</sub>, SO<sub>4</sub><sup>2–</sup>, ' +
      '60<sup>ο</sup>C, P(<sub>RT</sub>), cost.<sup>16,</sup></p>'), JSDOM);
    expect(letters.blocks.map((b) => b.text)).toEqual(['pit [p' + String.fromCharCode(0x2b0) + '], 2' + String.fromCharCode(0x207f) +
      ' rows, K^B, e^(-kt), do<w>it, Angela SMITH, CHICAGO, 150ieme, Notes: x',
    '(C^WC^W), k^y, O₂ →CO₂, SO₄²⁻, 60°C, P(RT), cost.¹⁶,']);
    const toc = (titles) => titles.map((title) => ({ title, part: 'P', url: title }));
    expect(importer.numberOrder(toc(['Intro', '2.3 C', '2.1 A', '2.2 B', '3.1 D'])).map((i) => i.title)).toEqual(['Intro', '2.1 A', '2.2 B', '2.3 C', '3.1 D']);
    // Not when a number repeats, and not across parts.
    expect(importer.numberOrder(toc(['2.2 B', '2.1 A', '2.1 A again'])).map((i) => i.title)).toEqual(['2.2 B', '2.1 A', '2.1 A again']);
    const split = [{ title: '1.2 B', part: 'One', url: 'b' }, { title: '1.1 A', part: 'Two', url: 'a' }];
    expect(importer.numberOrder(split)).toEqual(split);
  });

  it('keeps text beside a list, and the columns, captions and merged cells of tables', () => {
    const { JSDOM } = require(require.resolve('jsdom', { paths: [path.join(ROOT, 'desktop/web-app/node_modules')] }));
    const page = (body) => '<html><body><div id="content"><section data-type="chapter"><h1 class="entry-title">T</h1>' + body + '</section></div></body></html>';
    const read = (body) => importer.extractChapter(page(body), JSDOM).blocks.map((b) => b.text);
    // Loose text in a box, an opening panel, and a list boxed inside a list item.
    expect(read('<div>Consider: <strong>acid</strong> rain<ul><li>Will hands be exposed?</li></ul>Then wash.</div>'))
      .toEqual(['Consider: acid rain', '• Will hands be exposed?', 'Then wash.']);
    expect(read('<details><summary>Solution</summary><p>Matched pairs</p></details>')).toEqual(['Solution', 'Matched pairs']);
    expect(read('<ul><li><p>Gather:</p><div><ul><li>gloves</li></ul></div></li></ul>')).toEqual(['• Gather:', '• gloves']);
    // A glossary nested inside its own definitions.
    expect(read('<dl><dd><dl><dd><strong>Active immunity</strong><p>From the immune system.</p><p><strong>Antigen</strong></p></dd></dl></dd></dl>'))
      .toEqual(['Active immunity', 'From the immune system.', 'Antigen']);
    // Cells with paragraphs or lists keep their columns; the caption comes first.
    expect(read('<table class="lines"><caption>Table 1. Colds</caption><thead><tr><th></th><th><p>Cold</p></th><th><p>Flu</p></th></tr></thead>' +
      '<tbody><tr><td><p>Fever</p></td><td></td><td><p>High</p></td></tr><tr><td rowspan="2"><p>Signs</p></td><td><ul><li>cough</li><li>sneezing</li></ul></td><td><p>aches</p></td></tr>' +
      '<tr><td colspan="2"><p>tired</p></td></tr></tbody></table>'))
      .toEqual(['Table 1. Colds', '(blank) | Cold | Flu\nFever | (blank) | High\nSigns | cough; sneezing | aches\nSigns | tired | tired']);
    // A column every row merges into its neighbor is one column; a spacer column goes.
    expect(read('<table><tr><th colspan="2">Step</th><th></th><th>Why</th></tr><tr><td colspan="2"><p>Wash</p></td><td></td><td>Germs</td></tr></table>'))
      .toEqual(['Step | Why\nWash | Germs']);
    // Long cells read as labelled paragraphs.
    const long = Array.from({ length: 70 }, (_, i) => 'word' + i).join(' ');
    expect(read('<table><tr><th>Age</th><th>Milestone</th></tr><tr><td>2 months</td><td><p>' + long + '</p></td></tr></table>'))
      .toEqual(['2 months', 'Milestone: ' + long]);
    // A picture credit in a cell is still left out of the copy, and still checked.
    const credit = importer.extractChapter(page('<table><tr><th>A</th><th>B</th></tr><tr><td><p>Quartz</p><p>Figure 1 by X, CC BY-NC 4.0</p></td><td><p>hard</p></td></tr></table>'), JSDOM);
    expect(credit.blocks.map((b) => b.text)).toEqual(['A | B\nQuartz | hard']);
    expect(credit.flagged.length).toBe(1);
    // A long table is split, with its headings repeated.
    const big = read('<table><tr><th>N</th><th>Text</th></tr>' + Array.from({ length: 60 }, (_, i) => '<tr><td>' + i + '</td><td>one two three four five six seven eight nine</td></tr>').join('') + '</table>');
    expect(big.length).toBe(2);
    expect(big[1].split('\n')[0]).toBe('N | Text');
  });

  it('leaves out a chapter that marks other terms, and keeps one that does not', () => {
    const { JSDOM } = require(require.resolve('jsdom', { paths: [path.join(ROOT, 'desktop/web-app/node_modules')] }));
    const page = (body, license) => '<html><head><script type="application/ld+json">' +
      JSON.stringify({ '@type': 'Chapter', license: { url: license } }) +
      '</script></head><body><div id="content"><section data-type="chapter"><header><h1 class="entry-title">T</h1></header>' +
      body + '</section></div></body></html>';
    const ok = importer.extractChapter(page('<p>Plain open text about rocks and minerals.</p>', 'https://creativecommons.org/licenses/by/4.0/'), JSDOM);
    expect(ok.flagged).toEqual([]);
    expect(ok.blocks.map((b) => b.text)).toEqual(['Plain open text about rocks and minerals.']);
    const nc = importer.extractChapter(page('<p>Adapted from a text licensed CC BY-NC-SA 4.0.</p>', 'https://creativecommons.org/licenses/by/4.0/'), JSDOM);
    expect(nc.flagged.length).toBe(1);
    const sa = importer.extractChapter(page('<p>Adapted from Wikipedia, CC BY-SA 4.0.</p>', 'https://creativecommons.org/licenses/by/4.0/'), JSDOM);
    expect(sa.shareAlikeSource).toBe(true);
    // Prose about fair use is not a license; a permission or license note still is.
    const by = 'https://creativecommons.org/licenses/by/4.0/';
    expect(importer.extractChapter(page('<p>Many commercial and non-commercial activities depend upon fair use.</p>', by), JSDOM).flagged).toEqual([]);
    expect(importer.extractChapter(page('<p>Reprinted for non-commercial use only.</p>', by), JSDOM).flagged.length).toBe(1);
    expect(importer.extractChapter(page('<p>Available under Creative Commons Attribution-NonCommercial 3.0.</p>', by), JSDOM).flagged.length).toBe(1);
    expect(importer.extractChapter(page('<p>Photo courtesy of a company, used with permission.</p>', by), JSDOM).flagged.length).toBe(1);
    expect(importer.extractChapter(page('<p>© 2020 Someone. All rights reserved.</p>', by), JSDOM).flagged.length).toBe(1);
    // A section link (#...) inside a chapter is the same page, not a new chapter.
    const toc = new JSDOM('<ol class="toc"><li class="toc__chapter"><a href="/b/chapter/one/">One</a></li>' +
      '<li class="toc__chapter"><a href="/b/chapter/one/#section-2">Section 2</a></li></ol>').window.document;
    expect(importer.readToc(toc, 'https://example.org/b/').map((item) => item.url)).toEqual(['https://example.org/b/chapter/one/']);
    expect(importer.ALLOWED_LICENSE.test('https://creativecommons.org/licenses/by-nc/4.0/')).toBe(false);
    // Credits for images and videos (never copied) are left out of the copy, but the license
    // checks still read them. Credits for adapted text stay.
    const credits = importer.extractChapter(page('<p>Rocks form slowly.</p>' +
      '<p>Adapted from "Geology" by A. Writer, licensed under CC BY 4.0.</p>' +
      '<h2>Attributions</h2><p><strong>Quartz</strong><br><a href="https://commons.wikimedia.org/wiki/File:Q.jpg">Quartz</a> by B. Photo is used under a CC BY SA 3.0 license.</p>' +
      '<p>Figure 2.1 "Granite" is licensed under CC BY-NC 4.0</p>', by), JSDOM);
    expect(credits.blocks.map((b) => b.text)).toEqual(['Rocks form slowly.', 'Adapted from "Geology" by A. Writer, licensed under CC BY 4.0.']);
    expect(credits.mediaCreditsLeftOut.length).toBe(3);
    expect(credits.flagged.length).toBe(1);
    expect(credits.shareAlikeSource).toBe(true);
    // A heading that matches a video link's text is not a credit.
    const heading = importer.extractChapter(page('<h2>What is Creative Commons?</h2><p>Open licenses let people share.</p>' +
      '<p><a href="https://www.youtube.com/watch?v=x">What is Creative Commons?</a></p>', by), JSDOM);
    expect(heading.blocks[0].text).toBe('What is Creative Commons?');
  });

  it('labels chapters with the book\'s own numbers when it has them', () => {
    expect(importer.chapterLabels(['Preface', '1.1 Rocks', '1.2 Soil', 'Case Study Chapter 2', '2. Water', '2.1 Rivers', '2020 Election Results'])).toEqual(
      ['Preface', 'Section 1.1: Rocks', 'Section 1.2: Soil', 'Chapter 2: Case Study Chapter 2', 'Chapter 2: Water', 'Section 2.1: Rivers', '2020 Election Results']);
    expect(importer.chapterLabels(['Rocks', 'Minerals', '1. Water'])).toEqual(['Chapter 1: Rocks', 'Chapter 2: Minerals', 'Chapter 3: 1. Water']);
    // Numbered case studies count as the book's own numbers, so chapters are not renumbered in order.
    expect(importer.chapterLabels(['Foreword', '1. Paying', '2. Statements', 'Case 1.1: Pineville Hearing', 'Case 2.1: City of Davidson'])).toEqual(
      ['Foreword', 'Chapter 1: Paying', 'Chapter 2: Statements', 'Section 1.1: Case: Pineville Hearing', 'Section 2.1: Case: City of Davidson']);
    expect(importer.chapterLabels(['Foreword', '§97. The Legacy of Greek', '§98. The Greek Alphabet'])).toEqual(
      ['Foreword', 'Section 97: The Legacy of Greek', 'Section 98: The Greek Alphabet']);
    // A long book with its own parts gets one menu line per part; page titles follow as plain headings.
    const parted = [];
    for (let p = 1; p <= 3; p++) for (let c = 1; c <= 9; c++) parted.push({ title: p + '.' + c + ' Topic', part: ['I. Rocks', 'II. 2-Water', 'III. Chapter 3: Air'][p - 1] });
    const grouped = importer.menuLines([{ title: 'Preface', part: '' }].concat(parted));
    expect(grouped[0]).toEqual(['Preface']);
    expect(grouped[1]).toEqual(['Part 1: Rocks', '1.1 Topic']);
    expect(grouped[2]).toEqual(['1.2 Topic']);
    expect(grouped[10]).toEqual(['Part 2: Water', '2.1 Topic']);
    expect(grouped[19]).toEqual(['Chapter 3: Air', '3.1 Topic']);
    // A long chapter line whose title starts in capitals stays whole: the reader's menu shortens it
    // ("Chapter 1: To the Instructor: Optional Assignments, Activities and Extra Credit…").
    const long = importer.menuLines([{ title: '1. To the Instructor: Optional Assignments, Activities and Extra Credit Opportunities for Unit 1', part: '' }]);
    expect(long[0]).toEqual(['Chapter 1: To the Instructor: Optional Assignments, Activities and Extra Credit Opportunities for Unit 1']);
    // No chapter line drops out of the menu: one over 90 characters must be a label the reader
    // shortens ("Section 3: Connection of ..."), not a sentence-like line it skips.
    for (const entry of promoted) {
      const book = readJson(path.join(LIB, entry.file));
      const shortened = (line) => {
        const label = /^(chapter|section|part|book)\s+([ivxlcdm]+|\d+(\.\d+)*)\s*[.:—–-]/i.exec(line);
        return !!label && !/^\s*[a-z]/.test(line.slice(label[0].length));
      };
      // A sentence that starts with a label ("Chapter 3 presents the ...") is prose, not a chapter line.
      const sentence = (line) => /^\S+\s+\S+\s+[a-z]/.test(line);
      const tooLong = book.pages.map((p) => p.text.split('\n')[0]).filter((line) => /^(chapter|section|part|book)\s+(\d+|[ivxlcdm]+)\b/i.test(line) && line.length > 90 && !shortened(line) && !sentence(line));
      expect(tooLong, entry.file).toEqual([]);
    }
    // No promoted book shows two numbers at the start of a chapter line ("Chapter 2: 1.1 ...").
    for (const entry of promoted) {
      const book = readJson(path.join(LIB, entry.file));
      const doubled = book.pages.map((p) => p.text.split('\n')[0]).filter((line) => /^(Chapter|Section) [\d.]+: \d+(\.\d+)*\.?\s/.test(line));
      expect(doubled, entry.file).toEqual([]);
    }
  });
});
