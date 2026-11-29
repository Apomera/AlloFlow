// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { TextDecoder, TextEncoder } from 'node:util';
import { JSDOM } from 'jsdom';

const read = (file) => readFileSync(file, 'utf8');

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

const doms = [];
afterEach(() => {
  while (doms.length) {
    try { doms.pop().window.close(); } catch (_) {}
  }
  vi.restoreAllMocks();
});

function openMathPracticePage(extraScripts = []) {
  const blobs = [];
  const downloads = [];
  const dom = new JSDOM(read('packets-math-practice.html'), {
    runScripts: 'outside-only',
    url: 'https://packets.test/packets-math-practice.html',
    beforeParse(w) {
      w.TextEncoder = TextEncoder;
      w.TextDecoder = TextDecoder;
      w.Blob = class {
        constructor(parts, opts) {
          this.parts = parts;
          this.body = parts.map((p) => (typeof p === 'string' ? p : '')).join('');
          this.type = opts && opts.type;
          this.size = this.body ? Buffer.byteLength(this.body) : 100;
        }
      };
      w.URL.createObjectURL = (b) => { blobs.push(b); return 'blob:mp-' + blobs.length; };
      w.URL.revokeObjectURL = () => {};
      w.HTMLAnchorElement.prototype.click = function () { downloads.push(this.getAttribute('download')); };
      w.HTMLElement.prototype.scrollIntoView = function () {};
    },
  });
  doms.push(dom);
  const w = dom.window;
  const d = w.document;
  for (const sc of d.querySelectorAll('script[src]')) w.eval(read(sc.getAttribute('src')));
  for (const extra of extraScripts) w.eval(read(extra));
  return { w, d, blobs, downloads };
}

function openMathCheckPage() {
  const blobs = [];
  const downloads = [];
  const prints = [];
  const dom = new JSDOM(read('packets-check.html'), {
    runScripts: 'outside-only',
    url: 'https://packets.test/packets-check.html',
    beforeParse(w) {
      w.TextEncoder = TextEncoder;
      w.TextDecoder = TextDecoder;
      w.Blob = class {
        constructor(parts, opts) {
          this.parts = parts;
          this.body = parts.map((p) => (typeof p === 'string' ? p : '')).join('');
          this.type = opts && opts.type;
          this.size = this.body ? Buffer.byteLength(this.body) : 100;
        }
      };
      w.URL.createObjectURL = (b) => { blobs.push(b); return 'blob:chk-' + blobs.length; };
      w.URL.revokeObjectURL = () => {};
      w.HTMLAnchorElement.prototype.click = function () { downloads.push(this.getAttribute('download')); };
      w.HTMLElement.prototype.scrollIntoView = function () {};
      w.print = () => {
        const paper = w.document.getElementById('paper');
        prints.push({
          paperOn: w.document.body.classList.contains('paper-on'),
          density: paper ? paper.getAttribute('data-density') : null,
          pageSize: paper ? paper.getAttribute('data-page-size') : null,
          includeKey: paper ? paper.getAttribute('data-include-key') : null,
          teacherHidden: !!w.document.querySelector('#paper .paper-teacher')?.hidden,
        });
      };
    },
  });
  doms.push(dom);
  const w = dom.window;
  const d = w.document;
  for (const sc of d.querySelectorAll('script[src]')) w.eval(read(sc.getAttribute('src')));
  return { w, d, blobs, downloads, prints };
}

describe('Wave 51 Pillar 1: Math Fact Practice HTML Print Parity', () => {
  const SAMPLE_FACTS = [
    { a: 7, b: 5, op: 'add' },
    { a: 14, b: 6, op: 'sub' },
    { a: 6, b: 8, op: 'mul' },
    { a: 24, b: 4, op: 'div' },
    { a: 9, b: 4, op: 'add' },
    { a: 8, b: 3, op: 'mul' },
  ];

  it('honors horizontal vs stacked vertical layout in both independent and scaffolded HTML worksheets', () => {
    const { w } = openMathPracticePage();
    const { buildMathWorksheetHtml } = w.AlloMathWorksheet;

    const horizHtml = buildMathWorksheetHtml({
      title: 'Horizontal Facts',
      facts: SAMPLE_FACTS,
      layout: 'horizontal',
      scaffolded: false,
    });
    const hDoc = new JSDOM(horizHtml).window.document;
    expect(hDoc.querySelector('main.ws-sheet').getAttribute('data-layout')).toBe('horizontal');
    expect(hDoc.querySelectorAll('.ws-stack')).toHaveLength(0);
    expect(hDoc.querySelectorAll('.ws-item')).toHaveLength(6);
    expect(hDoc.querySelector('.ws-item').textContent).toContain('7 + 5 =');

    const vertHtml = buildMathWorksheetHtml({
      title: 'Vertical Facts',
      facts: SAMPLE_FACTS,
      layout: 'vertical',
      scaffolded: false,
    });
    const vDoc = new JSDOM(vertHtml).window.document;
    expect(vDoc.querySelector('main.ws-sheet').getAttribute('data-layout')).toBe('vertical');
    expect(vDoc.querySelector('.ws-grid').classList.contains('ws-grid-vertical')).toBe(true);
    expect(vDoc.querySelectorAll('.ws-item-vertical')).toHaveLength(6);
    const stacks = [...vDoc.querySelectorAll('.ws-stack')];
    expect(stacks).toHaveLength(6);
    expect(stacks[0].querySelector('.ws-stack-a').textContent).toBe('7');
    expect(stacks[0].querySelector('.ws-stack-op').textContent).toBe('+');
    expect(stacks[0].querySelector('.ws-stack-b').textContent).toBe('5');
    expect(stacks[0].querySelector('.ws-stack-ans')).not.toBeNull();

    // Scaffolded vertical cards pair stacked problems with SVG visual aids and Workspace boxes
    const scaffVertHtml = buildMathWorksheetHtml({
      title: 'Scaffolded Vertical',
      facts: SAMPLE_FACTS.slice(0, 3),
      layout: 'vertical',
      scaffolded: true,
    });
    const svDoc = new JSDOM(scaffVertHtml).window.document;
    expect(svDoc.querySelectorAll('.ws-card .ws-stack')).toHaveLength(3);
    expect(svDoc.querySelectorAll('.ws-card svg.aid-svg')).toHaveLength(3);
    expect(svDoc.querySelectorAll('.ws-card .ws-work')).toHaveLength(3);
  });

  it('honors compact / standard / primary density, dyslexia-friendly offline fonts, and Letter / A4 @page rules', () => {
    const { w } = openMathPracticePage();
    const { buildMathWorksheetHtml } = w.AlloMathWorksheet;

    const compactHtml = buildMathWorksheetHtml({
      title: 'Compact Sheet',
      facts: SAMPLE_FACTS,
      density: 'compact',
      fontFamily: 'arial',
      pageSize: 'letter',
    });
    const primaryHtml = buildMathWorksheetHtml({
      title: 'Primary Sheet',
      facts: SAMPLE_FACTS,
      density: 'primary',
      fontFamily: 'opendyslexic',
      pageSize: 'a4',
    });
    const lexendHtml = buildMathWorksheetHtml({
      title: 'Easy Read Sheet',
      facts: SAMPLE_FACTS,
      density: 'standard',
      fontFamily: 'lexend',
      pageSize: 'a4',
    });

    // Density attributes and proportional sizing
    expect(compactHtml).toContain('data-density="compact"');
    expect(compactHtml).toContain('font-size: 13.5px;');
    expect(compactHtml).toContain('@page { size: letter portrait; margin: 9mm; }');

    expect(primaryHtml).toContain('data-density="primary"');
    expect(primaryHtml).toContain('font-size: 21px;');
    expect(primaryHtml).toContain('@page { size: A4 portrait; margin: 14mm; }');
    expect(primaryHtml).toContain("font-family: 'OpenDyslexic', 'Comic Sans MS', Verdana, sans-serif;");
    expect(primaryHtml).toContain('data-font="opendyslexic"');
    expect(primaryHtml).toContain('data-page-size="a4"');

    expect(lexendHtml).toContain("font-family: 'Lexend', 'Atkinson Hyperlegible', Verdana, Arial, sans-serif;");
    expect(lexendHtml).toContain('data-font="lexend"');
    expect(lexendHtml).toContain('@page { size: A4 portrait; margin: 12mm; }');

    // Strictly offline: zero remote URLs, zero @font-face network loads, script-src 'none'
    for (const h of [compactHtml, primaryHtml, lexendHtml]) {
      expect(h).not.toMatch(/https?:\/\//i);
      expect(h).not.toMatch(/@font-face/i);
      expect(h).toContain("script-src 'none'");
    }
  });

  it('produces deterministic seeded Form A / B / C shuffles with 1-to-1 aligned Teacher Answer Keys', () => {
    const { w } = openMathPracticePage();
    const { buildMathWorksheetHtml } = w.AlloMathWorksheet;

    const extractOrder = (html) => {
      const doc = new JSDOM(html).window.document;
      const prompts = [...doc.querySelectorAll('.ws-item .ws-expr')].map((el) => el.textContent.replace(/\s*=\s*$/, '').trim());
      const keys = [...doc.querySelectorAll('.ak-grid li')].map((li) => {
        const clone = li.cloneNode(true);
        const n = clone.querySelector('.ak-n');
        if (n) n.remove();
        return clone.textContent.split('=')[0].trim();
      });
      return { prompts, keys, badge: doc.querySelector('.ws-form-badge')?.textContent.trim() || '' };
    };

    const formA = extractOrder(buildMathWorksheetHtml({ title: 'Mixed Facts', facts: SAMPLE_FACTS, form: 'A', includeAnswerKey: true }));
    const formB1 = extractOrder(buildMathWorksheetHtml({ title: 'Mixed Facts', facts: SAMPLE_FACTS, form: 'B', includeAnswerKey: true }));
    const formB2 = extractOrder(buildMathWorksheetHtml({ title: 'Mixed Facts', facts: SAMPLE_FACTS, form: 'B', includeAnswerKey: true }));
    const formC = extractOrder(buildMathWorksheetHtml({ title: 'Mixed Facts', facts: SAMPLE_FACTS, form: 'C', includeAnswerKey: true }));

    // Deterministic
    expect(formB1.prompts).toEqual(formB2.prompts);
    // Distinct orders across A, B, C
    expect(formB1.prompts).not.toEqual(formA.prompts);
    expect(formC.prompts).not.toEqual(formA.prompts);
    expect(formC.prompts).not.toEqual(formB1.prompts);
    // Same multiset of facts
    expect([...formB1.prompts].sort()).toEqual([...formA.prompts].sort());
    expect([...formC.prompts].sort()).toEqual([...formA.prompts].sort());
    // Answer key matches student sheet order 1-to-1
    expect(formA.keys).toEqual(formA.prompts);
    expect(formB1.keys).toEqual(formB1.prompts);
    expect(formC.keys).toEqual(formC.prompts);
    expect([formA.badge, formB1.badge, formC.badge]).toEqual(['Form A', 'Form B', 'Form C']);
  });

  it('wires Step 3 worksheet options (#f-ws-layout, #f-ws-density, #f-ws-font, #f-ws-page-size, #f-ws-form) into HTML, DOCX, and Bundle exports 1-to-1', async () => {
    const { w, d, blobs, downloads } = openMathPracticePage(['packets_docx.js']);

    // Navigate Step 1 -> Step 2 -> Step 3
    const radAdd = d.querySelector('input[name="kind"][value="add"]');
    radAdd.checked = true;
    radAdd.dispatchEvent(new w.Event('change', { bubbles: true }));
    const firstSet = d.querySelector('input[name="set"]');
    firstSet.checked = true;
    firstSet.dispatchEvent(new w.Event('change', { bubbles: true }));
    d.getElementById('next-1').click();
    const radCcc = d.querySelector('input[name="method"][value="ccc"]');
    radCcc.checked = true;
    radCcc.dispatchEvent(new w.Event('change', { bubbles: true }));
    d.getElementById('next-2').click();
    for (let i = 0; i < 60 && d.getElementById('download-worksheet').hidden; i++) {
      await new Promise((r) => setTimeout(r, 15));
    }

    // Set Step 3 options
    d.getElementById('f-ws-support').value = 'independent';
    d.getElementById('f-ws-layout').value = 'vertical';
    d.getElementById('f-ws-density').value = 'primary';
    d.getElementById('f-ws-font').value = 'lexend';
    d.getElementById('f-ws-page-size').value = 'a4';
    d.getElementById('f-ws-form').value = 'B';
    d.getElementById('f-ws-key').checked = true;

    d.getElementById('download-worksheet').click();
    expect(downloads.some((n) => n && n.endsWith('-math-worksheet.html'))).toBe(true);
    const htmlStr = blobs[blobs.length - 1].body;
    expect(htmlStr).toContain('data-layout="vertical"');
    expect(htmlStr).toContain('data-density="primary"');
    expect(htmlStr).toContain('data-font="lexend"');
    expect(htmlStr).toContain('data-page-size="a4"');
    expect(htmlStr).toContain('data-form="B"');
    expect(htmlStr).toContain('class="ws-stack"');
    expect(htmlStr).toContain('@page { size: A4 portrait; margin: 14mm; }');

    // Download DOCX and verify Form B subtitle & matching first problem
    const wsDoc = new JSDOM(htmlStr).window.document;
    const firstStack = wsDoc.querySelector('.ws-stack');
    const firstA = firstStack.querySelector('.ws-stack-a').textContent;
    const firstB = firstStack.querySelector('.ws-stack-b').textContent;

    d.getElementById('download-docx').click();
    for (let i = 0; i < 60 && !downloads.some((n) => n && n.endsWith('-math-worksheet.docx')); i++) {
      await new Promise((r) => setTimeout(r, 15));
    }
    const docxBlob = blobs[blobs.length - 1];
    const docxBytes = Buffer.concat(docxBlob.parts.map((p) => Buffer.from(p)));
    const docxXml = new TextDecoder().decode(parseStoreZip(docxBytes)['word/document.xml']);
    expect(docxXml).toContain('Form B');
    expect(docxXml).toContain(firstA);
    expect(docxXml).toContain(firstB);
  });
});

describe('Wave 51 Pillar 2: Unified SVG Math Visual Aids (Zero Canvas Drift)', () => {
  it('eliminates legacy Canvas 2D drawing duplicates and generates CSP-safe data:image/svg+xml URIs from strategyAidFor()', async () => {
    const src = read('packets-math-practice.js');
    for (const oldFn of ['function drawTenFrame', 'function drawNumberLine', 'function drawArrayGrid', 'function drawEqualGroups', 'function drawPartWhole']) {
      expect(src).not.toContain(oldFn);
    }
    expect(src.match(/(?:https?:)?\/\/[a-z0-9.-]+\.[a-z]{2,}[^\s"'<>)]*/gi) || []).toEqual([]);

    const { w } = openMathPracticePage();
    const api = w.AlloMathWorksheet;

    const cases = [
      { a: 4, b: 3, op: 'add', expectText: 'Ten-frame' },
      { a: 14, b: 6, op: 'sub', expectText: 'Start at 14' },
      { a: 3, b: 4, op: 'mul', expectText: 'Array dot grid' },
      { a: 12, b: 3, op: 'div', expectText: 'Share 12 into 3 equal groups' },
      { expr: '3 + ? = 9', hasEquals: true, a: null, b: null, op: '', expectText: 'Show your thinking' },
    ];
    for (const c of cases) {
      const svg = api.strategyAidFor(c);
      const uri = api.strategyAidSvgDataUri(c);
      expect(uri.startsWith('data:image/svg+xml;charset=utf-8,')).toBe(true);
      const decoded = decodeURIComponent(uri.slice('data:image/svg+xml;charset=utf-8,'.length));
      expect(decoded).toContain(c.expectText);
      expect(decoded).toContain('xmlns="http://www.w3.org/2000/svg"');
      // Exact structural parity with strategyAidFor()
      expect(decoded.replace(/\s+xmlns="[^"]+"/, '')).toBe(svg);
    }

    // Delegates cleanly to AlloPacketDocx.rasterizeSvgDataUri when available
    const fakePng = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
    const seenUris = [];
    w.AlloPacketDocx = {
      rasterizeSvgDataUri: vi.fn(async (svgUri) => {
        seenUris.push(svgUri);
        return fakePng;
      }),
    };
    const res1 = await api.renderMathAidPng({ a: 4, b: 3, op: 'add' });
    expect(res1).toBe(fakePng);
    expect(seenUris).toHaveLength(1);
    expect(seenUris[0].startsWith('data:image/svg+xml;charset=utf-8,')).toBe(true);
    expect(seenUris[0]).not.toContain('blob:');

    // Offscreen SVG->Canvas fallback works with mocked Image + Canvas and NEVER uses blob: URLs
    delete w.AlloPacketDocx;
    const createUrlSpy = vi.spyOn(w.URL, 'createObjectURL');
    const mockWin = {
      Image: class {
        set src(val) {
          this._src = val;
          this.naturalWidth = 100;
          this.naturalHeight = 40;
          if (typeof this.onload === 'function') this.onload();
        }
        get src() { return this._src; }
      },
      setTimeout: w.setTimeout.bind(w),
      clearTimeout: w.clearTimeout.bind(w),
    };
    const mockDoc = {
      createElement: () => ({
        width: 0,
        height: 0,
        getContext: () => ({ fillStyle: '', fillRect: () => {}, drawImage: () => {} }),
        toDataURL: () => fakePng,
      }),
    };
    const res2 = await api.renderMathAidPng({ a: 6, b: 4, op: 'mul' }, mockWin, mockDoc);
    expect(res2).toBe(fakePng);
    expect(createUrlSpy).not.toHaveBeenCalled();

    // Safe fallback to SVG data URI in JSDOM when Canvas is unavailable
    const res3 = await api.renderMathAidPng({ a: 6, b: 4, op: 'mul' });
    expect(res3.startsWith('data:image/svg+xml;charset=utf-8,')).toBe(true);
  });
});

describe('Wave 51 Pillar 3: Math Check Browser Print & DOCX Parity', () => {
  it('wires #f-docx-density, #f-docx-page-size, and #f-docx-key into browser print sheets as well as .docx', async () => {
    const { w, d, blobs, downloads, prints } = openMathCheckPage();

    // Build a 60-problem custom check so pagination differences across density & page size are clearly observable
    const radOwn = d.querySelector('input[name="check"][value="own"]');
    radOwn.checked = true;
    radOwn.dispatchEvent(new w.Event('change', { bubbles: true }));
    d.getElementById('next-1').click();
    const problems = Array.from({ length: 45 }, (_, i) => `${i + 2} + ${(i % 9) + 1}`).join('\n');
    const box = d.getElementById('f-problems');
    box.value = problems;
    box.dispatchEvent(new w.Event('input', { bubbles: true }));
    for (let i = 0; i < 60 && d.getElementById('own-list').children.length !== 45; i++) {
      await new Promise((r) => setTimeout(r, 15));
    }
    d.getElementById('next-2').click();
    for (let i = 0; i < 60 && d.getElementById('print').hidden; i++) {
      await new Promise((r) => setTimeout(r, 15));
    }

    const paper = d.getElementById('paper');
    const teacher = d.querySelector('#paper .paper-teacher');
    const learnerSheets = () => d.querySelectorAll('#paper-learner .paper-sheet:not(.paper-empty)').length;
    const colsOf = () => Number(/cols-(\d)/.exec(d.getElementById('paper-items-1').className)[1]);

    // Default: standard, letter, includeKey=true
    expect(paper.getAttribute('data-density')).toBe('standard');
    expect(paper.getAttribute('data-page-size')).toBe('letter');
    expect(paper.getAttribute('data-include-key')).toBe('true');
    expect(teacher.hidden).toBe(false);
    const stdCols = colsOf();
    const stdSheets = learnerSheets();

    // Switch to primary (Large print): fewer columns and more learner sheets
    d.getElementById('f-docx-density').value = 'primary';
    d.getElementById('f-docx-density').dispatchEvent(new w.Event('change', { bubbles: true }));
    expect(paper.getAttribute('data-density')).toBe('primary');
    expect(colsOf()).toBeLessThanOrEqual(3);
    expect(colsOf()).toBeLessThan(stdCols);
    expect(learnerSheets()).toBeGreaterThan(stdSheets);

    // Switch to compact: tighter fit -> fewer or equal sheets than standard
    d.getElementById('f-docx-density').value = 'compact';
    d.getElementById('f-docx-density').dispatchEvent(new w.Event('change', { bubbles: true }));
    expect(paper.getAttribute('data-density')).toBe('compact');
    expect(learnerSheets()).toBeLessThanOrEqual(stdSheets);

    // Switch to A4 + uncheck Teacher Answer Key: teacher page hidden, no blank separator page
    d.getElementById('f-docx-density').value = 'primary';
    d.getElementById('f-docx-page-size').value = 'a4';
    d.getElementById('f-docx-key').checked = false;
    d.getElementById('f-docx-key').dispatchEvent(new w.Event('change', { bubbles: true }));
    expect(paper.getAttribute('data-page-size')).toBe('a4');
    expect(paper.getAttribute('data-include-key')).toBe('false');
    expect(teacher.hidden).toBe(true);
    expect(d.querySelectorAll('#paper-learner .paper-empty')).toHaveLength(0);

    // Click Print -> printPaper() honors active options
    d.getElementById('print').click();
    expect(prints).toHaveLength(1);
    expect(prints[0]).toEqual({
      paperOn: true,
      density: 'primary',
      pageSize: 'a4',
      includeKey: 'false',
      teacherHidden: true,
    });

    // Download .docx also honors active options (primary + no key)
    d.getElementById('download-docx').click();
    for (let i = 0; i < 40 && !downloads.some((n) => n && n.endsWith('.docx')); i++) {
      await new Promise((r) => setTimeout(r, 15));
    }
    const docxBlob = blobs[blobs.length - 1];
    const docxBytes = Buffer.concat(docxBlob.parts.map((p) => Buffer.from(p)));
    const xml = new TextDecoder().decode(parseStoreZip(docxBytes)['word/document.xml']);
    expect(xml).not.toContain('Teacher Answer Key');
    expect(xml).toContain('w:top="1080"');
  });
});
