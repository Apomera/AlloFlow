import { describe, it, expect, vi, afterEach } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { createHash } from 'node:crypto';
import { loadAlloModule } from './setup.js';
import { presentCopies } from './helpers/build_mirrors.js';

const ROOT = process.cwd();
const readRepo = (rel) => readFileSync(resolve(ROOT, rel), 'utf8');
const sha256 = (s) => createHash('sha256').update(s).digest('hex');

const PHASE8_DELIVERABLES = [
  'view_pdf_audit_module.js',
  'sel_hub/sel_safety_layer.js',
  'sel_hub/sel_hub_module.js',
  'sel_hub/sel_tool_civicaction.js',
  'sel_hub/sel_tool_conflict.js',
  'sel_hub/sel_tool_crisiscompanion.js',
  'sel_hub/sel_tool_cultureexplorer.js',
  'sel_hub/sel_tool_digitalwellbeing.js',
  'sel_hub/sel_tool_emotions.js',
  'sel_hub/sel_tool_ethicalreasoning.js',
  'sel_hub/sel_tool_goals.js',
  'sel_hub/sel_tool_howl.js',
  'sel_hub/sel_tool_journal.js',
  'sel_hub/sel_tool_perma.js',
  'sel_hub/sel_tool_perspective.js',
  'sel_hub/sel_tool_safety.js',
  'sel_hub/sel_tool_selfadvocacy.js',
  'sel_hub/sel_tool_strengths.js',
  'sel_hub/sel_tool_teamwork.js',
  'sel_hub/sel_tool_thoughtrecord.js',
  'sel_hub/sel_tool_upstander.js',
  'stem_lab/stem_lab_module.js',
  'stem_lab/stem_tool_a11yauditor.js',
  'stem_lab/stem_tool_algebracas.js',
  'stem_lab/stem_tool_angles.js',
  'stem_lab/stem_tool_chembalance.js',
  'stem_lab/stem_tool_climateExplorer.js',
  'stem_lab/stem_tool_coding.js',
  'stem_lab/stem_tool_datastudio.js',
  'stem_lab/stem_tool_funcgrapher.js',
  'stem_lab/stem_tool_geo.js',
  'stem_lab/stem_tool_graphcalc.js',
  'stem_lab/stem_tool_inequality.js',
  'stem_lab/stem_tool_llm_literacy.js',
  'stem_lab/stem_tool_logiclab.js',
  'stem_lab/stem_tool_semiconductor.js',
  'stem_lab/stem_tool_solarsystem.js',
  'stem_lab/stem_tool_statslab.js',
];

function countUntypedReactButtons(src) {
  const n = src.length;
  let untyped = 0;
  let i = 0;
  function skipString(idx) {
    const q = src[idx++];
    while (idx < n) {
      if (src[idx] === '\\') { idx += 2; continue; }
      if (src[idx] === q) return idx + 1;
      idx++;
    }
    return idx;
  }
  function skipTemplate(idx) {
    idx++;
    while (idx < n) {
      if (src[idx] === '\\') { idx += 2; continue; }
      if (src[idx] === '`') return idx + 1;
      if (src[idx] === '$' && src[idx + 1] === '{') {
        idx += 2;
        let depth = 1;
        while (idx < n && depth > 0) {
          const ch = src[idx];
          if (ch === "'" || ch === '"') idx = skipString(idx);
          else if (ch === '`') idx = skipTemplate(idx);
          else if (ch === '/' && src[idx + 1] === '/') { idx = src.indexOf('\n', idx); if (idx < 0) idx = n; }
          else if (ch === '/' && src[idx + 1] === '*') { idx = src.indexOf('*/', idx + 2); idx = idx < 0 ? n : idx + 2; }
          else { if (ch === '{') depth++; else if (ch === '}') depth--; idx++; }
        }
        continue;
      }
      idx++;
    }
    return idx;
  }
  function skipWS(idx) {
    while (idx < n) {
      if (/\s/.test(src[idx])) { idx++; continue; }
      if (src[idx] === '/' && src[idx + 1] === '/') { idx = src.indexOf('\n', idx); if (idx < 0) return n; continue; }
      if (src[idx] === '/' && src[idx + 1] === '*') { idx = src.indexOf('*/', idx + 2); if (idx < 0) return n; idx += 2; continue; }
      break;
    }
    return idx;
  }
  function hasTopLevelTypeProp(openBraceIdx) {
    let idx = openBraceIdx + 1;
    let depth = 1;
    while (idx < n && depth > 0) {
      const ch = src[idx];
      if (ch === "'" || ch === '"') {
        if (depth === 1) {
          const endS = skipString(idx);
          const strVal = src.slice(idx + 1, endS - 1);
          const after = skipWS(endS);
          if (strVal === 'type' && src[after] === ':') return true;
          idx = endS;
          continue;
        }
        idx = skipString(idx); continue;
      }
      if (ch === '`') { idx = skipTemplate(idx); continue; }
      if (ch === '/' && src[idx + 1] === '/') { idx = src.indexOf('\n', idx); if (idx < 0) return false; continue; }
      if (ch === '/' && src[idx + 1] === '*') { idx = src.indexOf('*/', idx + 2); if (idx < 0) return false; idx += 2; continue; }
      if (ch === '{') { depth++; idx++; continue; }
      if (ch === '}') { depth--; if (depth === 0) return false; idx++; continue; }
      if (depth === 1 && /[A-Za-z_$]/.test(ch)) {
        const startId = idx;
        while (idx < n && /[A-Za-z0-9_$]/.test(src[idx])) idx++;
        const id = src.slice(startId, idx);
        const after = skipWS(idx);
        if (id === 'type' && src[after] === ':') return true;
        continue;
      }
      idx++;
    }
    return true;
  }
  const fnNames = new Set(['createElement', 'el', 'h', 'ce', '_e']);
  while (i < n) {
    const ch = src[i];
    if (ch === "'" || ch === '"') { i = skipString(i); continue; }
    if (ch === '`') { i = skipTemplate(i); continue; }
    if (ch === '/' && src[i + 1] === '/') { i = src.indexOf('\n', i); if (i < 0) break; continue; }
    if (ch === '/' && src[i + 1] === '*') { i = src.indexOf('*/', i + 2); if (i < 0) break; i += 2; continue; }
    if (/[A-Za-z_$]/.test(ch)) {
      const start = i;
      while (i < n && /[A-Za-z0-9_$]/.test(src[i])) i++;
      const ident = src.slice(start, i);
      if (!fnNames.has(ident)) continue;
      const prevNonWs = src.slice(Math.max(0, start - 20), start).trimEnd();
      if (ident === 'createElement' && prevNonWs.endsWith('document.')) continue;
      if (ident !== 'createElement' && prevNonWs.endsWith('.')) continue;
      const p1 = skipWS(i);
      if (src[p1] !== '(') continue;
      const p2 = skipWS(p1 + 1);
      if (src[p2] !== "'" && src[p2] !== '"') continue;
      const endStr = skipString(p2);
      if (src.slice(p2 + 1, endStr - 1) !== 'button') continue;
      const pComma = skipWS(endStr);
      if (src[pComma] !== ',') continue;
      const pArg2 = skipWS(pComma + 1);
      if (src[pArg2] === '{') {
        if (!hasTopLevelTypeProp(pArg2)) untyped++;
      } else if (src.slice(pArg2, pArg2 + 4) === 'null' && !/[A-Za-z0-9_$]/.test(src[pArg2 + 4] || '')) {
        untyped++;
      }
      continue;
    }
    i++;
  }
  return untyped;
}

afterEach(() => {
  vi.restoreAllMocks();
  document.body.innerHTML = '';
});

describe('Wave 22 — Phase 8: 100% SEL/STEM Button A11y Sweep, PPTX Quotes/HR/Logo, Hub Print Branding & Markdown Fidelity', () => {
  it('enforces 0 untyped React buttons across ALL sel_hub/*.js and stem_lab/*.js files plus Object.assign back buttons', () => {
    for (const dir of ['sel_hub', 'stem_lab']) {
      const files = readdirSync(resolve(ROOT, dir)).filter((f) => f.endsWith('.js')).sort();
      expect(files.length).toBeGreaterThan(50);
      const offenders = [];
      for (const f of files) {
        const c = countUntypedReactButtons(readRepo(join(dir, f)));
        if (c > 0) offenders.push(`${dir}/${f}:${c}`);
      }
      expect(offenders, `${dir} untyped React buttons`).toEqual([]);
    }

    // 2026-12-14: 4f44d6326a removed each SEL tool's own "Back to SEL Hub" button (the hub shell
    // owns back navigation; tests/sel_hub_no_duplicate_back_button.test.js forbids the per-tool
    // one). So in the three SEL tools the Object.assign back button must be gone, with no other
    // Object.assign button left behind for the literal-props scanner above to miss.
    for (const rel of [
      'sel_hub/sel_tool_civicaction.js',
      'sel_hub/sel_tool_cultureexplorer.js',
      'sel_hub/sel_tool_ethicalreasoning.js',
    ]) {
      const src = readRepo(rel);
      expect(src, `${rel} per-tool back button`).not.toContain('Back to SEL Hub');
      expect(src, `${rel} Object.assign button`).not.toMatch(/h\(\s*'button'\s*,\s*Object\.assign\(/);
    }
    for (const rel of [
      'stem_lab/stem_tool_a11yauditor.js',
      'stem_lab/stem_tool_semiconductor.js',
    ]) {
      const src = readRepo(rel);
      expect(src, `${rel} Object.assign back button`).toMatch(/h\(\s*'button'\s*,\s*Object\.assign\(\s*\{\s*type:\s*'button'/);
    }
  }, 15000);

  it('PPTX _docxSpecToSlides and _buildPptxBlobFromSlides preserve blockquotes (LTR/RTL accent bar), hr dividers, and school BrandProfile logo on slide master', async () => {
    const src = readRepo('view_pdf_audit_source.jsx');
    const sStart = src.indexOf('function _docxSpecToSlides(spec) {');
    const sEnd = src.indexOf('// end _docxSpecToSlides', sStart);
    const tStart = src.indexOf('const _PPTX_THEMES = {');
    const tEnd = src.indexOf('// end _pptx theme helpers', tStart);
    const bStart = src.indexOf('async function _buildPptxBlobFromSlides(deck, P, theme) {');
    const bEnd = src.indexOf('\n// Merge multiple TTS audio Blobs', bStart);
    expect(sStart).toBeGreaterThan(-1);
    expect(sEnd).toBeGreaterThan(sStart);
    expect(tStart).toBeGreaterThan(-1);
    expect(bStart).toBeGreaterThan(-1);
    expect(bEnd).toBeGreaterThan(bStart);

    const { _docxSpecToSlides, _buildPptxBlobFromSlides } = new Function(
      '_resolveActiveBrandForOffice',
      src.slice(sStart, sEnd) + '\n' + src.slice(tStart, tEnd) + '\n' + src.slice(bStart, bEnd) + '\nreturn { _docxSpecToSlides, _buildPptxBlobFromSlides };'
    )((brand) => brand || null);

    const deckLtr = _docxSpecToSlides({
      title: 'Civics Primary Source',
      lang: 'en',
      rtl: false,
      blocks: [
        { type: 'hr' }, // leading orphan hr must not start an empty slide
        { type: 'heading', level: 1, runs: [{ text: 'Primary Source Excerpt' }] },
        { type: 'paragraph', runs: [{ text: 'Opening context.' }] },
        { type: 'paragraph', quote: true, runs: [{ text: 'We hold these truths to be self-evident.' }] },
        { type: 'hr' },
        { type: 'paragraph', runs: [{ text: 'Closing discussion prompt.' }] },
      ],
    });
    expect(deckLtr.slides).toHaveLength(1);
    const items = deckLtr.slides[0].items;
    expect(items.find((x) => x.kind === 'text' && x.quote)).toMatchObject({
      kind: 'text',
      quote: true,
      text: 'We hold these truths to be self-evident.',
    });
    expect(items.some((x) => x.kind === 'hr')).toBe(true);

    const createMockP = () => {
      const state = { masters: [], slides: [] };
      class MockP {
        constructor() {
          this.ShapeType = { line: 'LINE', rect: 'RECT' };
        }
        defineSlideMaster(def) { state.masters.push(def); }
        addSlide(masterName) {
          const s = { masterName, texts: [], shapes: [], tables: [], images: [], notes: [] };
          s.addText = (payload, opts) => s.texts.push({ payload, opts });
          s.addShape = (type, opts) => s.shapes.push({ type, opts });
          s.addTable = (rows, opts) => s.tables.push({ rows, opts });
          s.addImage = (opts) => s.images.push(opts);
          s.addNotes = (n) => s.notes.push(n);
          state.slides.push(s);
          return s;
        }
        async write() { return new Blob(['pptx-ok']); }
      }
      return { MockP, state };
    };

    const logoDataUrl = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
    const brand = {
      name: 'Lincoln High School',
      headerText: 'Lincoln High',
      footerText: 'Lincoln High Civics',
      bgHex: 'FFFFFF',
      headingHex: '1E3A8A',
      bodyHex: '111827',
      borderHex: 'CBD5E1',
      font: 'Arial',
      logoDataUrl,
    };

    // LTR with logo, quote, and hr
    const ltr = createMockP();
    await _buildPptxBlobFromSlides({ ...deckLtr, brand }, ltr.MockP);
    expect(ltr.state.masters).toHaveLength(1);
    const ltrMasterObjs = ltr.state.masters[0].objects;
    const ltrLogoObj = ltrMasterObjs.find((o) => o.image);
    expect(ltrLogoObj).toBeTruthy();
    expect(ltrLogoObj.image.x).toBe(8.15);
    expect(ltrLogoObj.image.data).toContain('image/png;base64,');
    const ltrTitlePh = ltrMasterObjs.find((o) => o.placeholder).placeholder.options;
    expect(ltrTitlePh.w).toBe(7.55);

    const ltrSlide = ltr.state.slides[0];
    expect(ltrSlide.shapes.some((sh) => sh.type === 'RECT' && sh.opts.x === 0.55)).toBe(true);
    expect(ltrSlide.shapes.some((sh) => sh.type === 'LINE' && sh.opts.w === 8.9)).toBe(true);
    const ltrQuoteText = ltrSlide.texts.find((t) => Array.isArray(t.payload) && t.payload[0]?.text === 'We hold these truths to be self-evident.');
    expect(ltrQuoteText).toBeTruthy();
    expect(ltrQuoteText.payload[0].options.italic).toBe(true);
    expect(ltrQuoteText.opts.x).toBe(0.72);

    // RTL with logo and quote bar mirrored to reading-start (right edge)
    const deckRtl = _docxSpecToSlides({
      title: 'درس التاريخ',
      lang: 'ar',
      rtl: true,
      blocks: [
        { type: 'heading', level: 1, runs: [{ text: 'المصدر الأساسي' }] },
        { type: 'paragraph', quote: true, runs: [{ text: 'اقتباس تاريخي مهم' }] },
      ],
    });
    const rtl = createMockP();
    await _buildPptxBlobFromSlides({ ...deckRtl, brand }, rtl.MockP);
    const rtlMasterObjs = rtl.state.masters[0].objects;
    expect(rtlMasterObjs.find((o) => o.image).image.x).toBe(0.5);
    expect(rtlMasterObjs.find((o) => o.placeholder).placeholder.options.x).toBe(1.95);
    expect(rtl.state.slides[0].shapes.some((sh) => sh.type === 'RECT' && sh.opts.x === 9.39)).toBe(true);

    // Compiled bundle includes the same upgrades
    const built = readRepo('view_pdf_audit_module.js');
    expect(built).toContain('_pptxLogoDataUrl');
    expect(built).toContain('p.ShapeType.line');
  });

  it('SelHub.openSafePrintHtml and StemLab.openSafePopup propagate optional active BrandProfile header/footer + img-src data:; CSP and honor opt-out', () => {
    loadAlloModule('brand_profile_module.js');
    const BP = window.AlloModules.BrandProfile;
    expect(BP).toBeTruthy();

    const schoolProfile = {
      id: 'phase8-school',
      name: 'Oakridge Academy',
      header: { text: 'Oakridge Academy Student Support', showLogo: true },
      footer: { text: 'Oakridge Unified School District', showPageNumber: false },
      logo: {
        src: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
        alt: 'Oakridge crest',
        width: 40,
        height: 40,
      },
    };
    const origBP = window.AlloModules.BrandProfile;
    let activeProfile = schoolProfile;
    window.AlloModules.BrandProfile = Object.assign({}, origBP, {
      getActiveBrandProfile: () => activeProfile,
    });

    try {
      // Load real SEL safety layer + capture popup document writes
      window.SelHub = {};
      new Function(readRepo('sel_hub/sel_safety_layer.js'))();

      let selWritten = '';
      const mockWin = () => ({
        opener: window,
        document: {
          open() {},
          write(s) { selWritten = s; },
          close() {},
          getElementById() { return null; },
          querySelectorAll() { return []; },
        },
        focus() {},
        print() {},
      });
      vi.spyOn(window, 'open').mockImplementation(() => mockWin());

      const baseHtml = '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; base-uri \'none\'; form-action \'none\'; object-src \'none\'"><title>Plan</title></head><body><main><p>My Plan</p></main></body></html>';
      const res1 = window.SelHub.openSafePrintHtml(baseHtml, 'plan.html');
      expect(res1.opened).toBe(true);
      expect(selWritten).toContain('class="brand-header"');
      expect(selWritten).toContain('Oakridge Academy Student Support');
      expect(selWritten).toContain('class="brand-footer"');
      expect(selWritten).toContain('Oakridge Unified School District');
      expect(selWritten).toContain('img-src data:;');
      expect(selWritten).toContain('data-allo-sel-brand="1"');

      // Opt-out via brandProfile: false emits zero brand chrome
      selWritten = '';
      window.SelHub.openSafePrintHtml(baseHtml, 'plan.html', { brandProfile: false });
      expect(selWritten).not.toContain('class="brand-header"');
      expect(selWritten).not.toContain('class="brand-footer"');

      // Verify StemLab.openSafePopup propagates the same optional active BrandProfile
      const stemSrc = readRepo('stem_lab/stem_lab_module.js');
      const idx = stemSrc.indexOf('openSafePopup: function (html, fallbackFilename, opts) {');
      expect(idx).toBeGreaterThan(-1);
      const endIdx = stemSrc.indexOf('\n        },', idx) + '\n        }'.length;
      const openSafePopup = new Function('return ({ ' + stemSrc.slice(idx, endIdx) + ' }).openSafePopup;')();

      selWritten = '';
      const stemRes = openSafePopup(baseHtml, 'lab.html');
      expect(stemRes.opened).toBe(true);
      expect(selWritten).toContain('class="brand-header"');
      expect(selWritten).toContain('Oakridge Academy Student Support');
      expect(selWritten).toContain('class="brand-footer"');
      expect(selWritten).toContain('img-src data:;');
      expect(selWritten).toContain('data-allo-stem-brand="1"');

      // When no active brand profile is configured, zero extra chrome is added
      activeProfile = null;
      selWritten = '';
      openSafePopup(baseHtml, 'lab.html');
      expect(selWritten).not.toContain('class="brand-header"');
      expect(selWritten).not.toContain('data-allo-stem-brand="1"');
    } finally {
      window.AlloModules.BrandProfile = origBP;
    }
  });

  it('Document Builder _builderMarkdownFromRoot preserves <hr> thematic breaks and <blockquote> callouts', () => {
    const src = readRepo('view_export_preview_source.jsx');
    const start = src.indexOf('function _builderMarkdownFromRoot(root, options = {}) {');
    const end = src.indexOf('\nfunction _handleBuilderToolbarKeyDown(', start);
    expect(start).toBeGreaterThan(-1);
    expect(end).toBeGreaterThan(start);
    const _builderMarkdownFromRoot = new Function(src.slice(start, end) + '\nreturn _builderMarkdownFromRoot;')();

    const host = document.createElement('div');
    host.innerHTML = '<h2>Excerpt</h2><blockquote><p>Line one.</p><p>Line two.</p></blockquote><hr><p>After break.</p>';
    const { markdown } = _builderMarkdownFromRoot(host);
    expect(markdown).toContain('## Excerpt');
    expect(markdown).toContain('> Line one.');
    expect(markdown).toContain('> Line two.');
    expect(markdown).toContain('\n---\n');
    expect(markdown).toContain('After break.');
  });

  it('maintains 4-way SHA-256 mirror parity across all 38 Phase 8 deliverables', () => {
    const mirrors = presentCopies(['desktop/web-app/public', 'desktop/web-app/build', 'desktop/app-build']);
    for (const rel of PHASE8_DELIVERABLES) {
      const rootHash = sha256(readRepo(rel));
      for (const m of mirrors) {
        expect(sha256(readRepo(join(m, rel))), `${m}/${rel}`).toBe(rootHash);
      }
    }
  });
});
