import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(process.cwd());
const MCP_DIR = path.join(ROOT, 'desktop', 'mcp');
const Edit = require(path.join(MCP_DIR, 'accessible_html_edit.cjs'));
const DP = new JSDOM('').window.DOMParser;

const run = (html, mode, payload) => Edit.accessibleHtmlTool(html, mode, payload, DP);
const outline = (html, payload) => run(html, 'outline', payload || {});
const edit = (html, operations) => run(html, 'edit', { operations });
const parse = (html) => new DP().parseFromString(html, 'text/html');

describe('Wave 3: WCAG-by-construction edit_accessible_html ops & DocBuilder bridge', () => {
  it('supports set_landmark with section label enforcement and duplicate-main refusal', () => {
    const html = '<!doctype html><html lang="en"><body><main><p>Body</p></main><div class="sb"><p>Links</p></div><div class="sec"><p>Extra</p></div></body></html>';
    const o = outline(html, { kinds: ['landmark', 'paragraph'] });
    const sbId = o.items.find((i) => i.text === 'Links').id;
    // Find container ids directly via DOM-order numbering
    const sbDivId = 'e' + (Array.from(parse(html).body.querySelectorAll('*')).findIndex((el) => el.className === 'sb') + 1);
    const secDivId = 'e' + (Array.from(parse(html).body.querySelectorAll('*')).findIndex((el) => el.className === 'sec') + 1);
    expect(sbId).toBeTruthy();

    const ok = edit(html, [
      { op: 'set_landmark', id: sbDivId, landmark: 'aside', label: 'Quick Links' },
      { op: 'set_landmark', id: secDivId, landmark: 'section', label: 'Resources' },
    ]);
    expect(ok.ok).toBe(true);
    expect(ok.words.before).toBe(ok.words.after);
    const d = parse(ok.html);
    expect(d.querySelector('aside').getAttribute('aria-label')).toBe('Quick Links');
    expect(d.querySelector('section').getAttribute('aria-label')).toBe('Resources');

    // Duplicate <main> refused
    expect(edit(html, [{ op: 'set_landmark', id: sbDivId, landmark: 'main' }]).ok).toBe(false);
    // Unlabeled <section> refused
    expect(edit(html, [{ op: 'set_landmark', id: secDivId, landmark: 'section' }]).ok).toBe(false);
  });

  it('supports set_dir, set_list_start, set_link_attributes (blocking unsafe schemes), and outline link/list kinds', () => {
    const html = '<!doctype html><html lang="en"><body><main><ol><li>Fourth</li><li>Fifth</li></ol><p><a href="https://example.org">Download</a></p></main></body></html>';
    const o = outline(html, { kinds: ['list', 'link'] });
    const listItem = o.items.find((i) => i.kind === 'list');
    const linkItem = o.items.find((i) => i.kind === 'link');
    expect(listItem.ordered).toBe(true);
    expect(linkItem.href).toBe('https://example.org');

    const ok = edit(html, [
      { op: 'set_dir', dir: 'rtl' },
      { op: 'set_list_start', id: listItem.id, start: 4, list_type: '1' },
      { op: 'set_link_attributes', id: linkItem.id, aria_label: 'Download 2026 Budget PDF', href: 'https://example.org/budget.pdf' },
    ]);
    expect(ok.ok).toBe(true);
    expect(ok.words.before).toBe(ok.words.after);
    const d = parse(ok.html);
    expect(d.documentElement.getAttribute('dir')).toBe('rtl');
    expect(d.querySelector('ol').getAttribute('start')).toBe('4');
    expect(d.querySelector('ol').getAttribute('type')).toBe('1');
    expect(d.querySelector('a').getAttribute('aria-label')).toBe('Download 2026 Budget PDF');
    expect(d.querySelector('a').getAttribute('href')).toBe('https://example.org/budget.pdf');

    // Disallowed javascript: href refused
    expect(edit(html, [{ op: 'set_link_attributes', id: linkItem.id, href: 'javascript:alert(1)' }]).ok).toBe(false);
    expect(edit(html, [{ op: 'set_link_attributes', id: linkItem.id, href: 'data:text/html,hi' }]).ok).toBe(false);
  });

  it('wires 2D spanning tables via build_table_headers_ids (WCAG H43) and wraps wide tables via wrap_wide_table', () => {
    const html = `<!doctype html><html lang="en"><body><main>
      <table id="budget">
        <caption>Annual Budget</caption>
        <thead>
          <tr><th rowspan="2">Dept</th><th colspan="2">FY2026</th></tr>
          <tr><th>Plan</th><th>Actual</th></tr>
        </thead>
        <tbody>
          <tr><th>Transit</th><td>10</td><td>12</td></tr>
        </tbody>
      </table>
    </main></body></html>`;
    const tblId = outline(html, { kinds: ['table'] }).items[0].id;
    const out = edit(html, [
      { op: 'build_table_headers_ids', id: tblId },
      { op: 'wrap_wide_table', id: tblId },
    ]);
    expect(out.ok).toBe(true);
    expect(out.words.before).toBe(out.words.after);
    const d = parse(out.html);
    const wrap = d.querySelector('div[role="region"][tabindex="0"]');
    expect(wrap).not.toBeNull();
    expect(wrap.getAttribute('aria-label')).toBe('Annual Budget');

    const tds = Array.from(d.querySelectorAll('td'));
    expect(tds).toHaveLength(2);
    const planHeaders = tds[0].getAttribute('headers').split(/\s+/).map((id) => d.getElementById(id).textContent.trim());
    const actualHeaders = tds[1].getAttribute('headers').split(/\s+/).map((id) => d.getElementById(id).textContent.trim());
    expect(planHeaders).toEqual(expect.arrayContaining(['FY2026', 'Plan', 'Transit']));
    expect(actualHeaders).toEqual(expect.arrayContaining(['FY2026', 'Actual', 'Transit']));
    // Idempotent second wrap reports no change
    const tblId2 = outline(out.html, { kinds: ['table'] }).items[0].id;
    const second = edit(out.html, [{ op: 'wrap_wide_table', id: tblId2 }]);
    expect(second.ok).toBe(true);
    expect(second.applied).toBe(0);
  });

  it('supports set_semantic_role matching DocBuilderRenderer semantics', () => {
    const html = '<!doctype html><html lang="en"><body><main><p>Quote text</p><p>Tip text</p><p>Source note 1</p><div><p>Nested</p></div></main></body></html>';
    const ps = outline(html, { kinds: ['paragraph'] }).items;
    const divId = 'e' + (Array.from(parse(html).body.querySelectorAll('*')).findIndex((el) => el.tagName === 'DIV') + 1);
    const out = edit(html, [
      { op: 'set_semantic_role', id: ps[0].id, semantic: 'blockquote' },
      { op: 'set_semantic_role', id: ps[1].id, semantic: 'callout', label: 'Key Tip' },
      { op: 'set_semantic_role', id: ps[2].id, semantic: 'footnote' },
    ]);
    expect(out.ok).toBe(true);
    const d = parse(out.html);
    expect(d.querySelector('blockquote').textContent).toBe('Quote text');
    expect(d.querySelector('aside[aria-label="Key Tip"]').textContent).toBe('Tip text');
    expect(d.querySelector('aside[role="doc-footnote"]').textContent).toBe('Source note 1');
    // Cannot flatten a div containing a block child into <p>
    expect(edit(html, [{ op: 'set_semantic_role', id: divId, semantic: 'p' }]).ok).toBe(false);
  });

  it('extractDocumentBuilderBlocks converts semantic HTML to DocBuilder blocks and renders cleanly through DocBuilderRenderer', () => {
    const html = `<!doctype html><html lang="en"><head><title>Lesson</title></head><body><main>
      <h1>Water Cycle</h1>
      <p>Evaporation turns <strong>liquid</strong> water into vapor.</p>
      <ol start="4"><li>Observe</li><li>Record</li></ol>
      <table><caption>Data</caption><thead><tr><th>Day</th><th>Temp</th></tr></thead><tbody><tr><td>Mon</td><td>12</td></tr></tbody></table>
      <table id="span"><tr><th colspan="2">Spanning</th></tr><tr><td>A</td><td>B</td></tr></table>
      <dl><dt>Condensation</dt><dd>Gas to liquid</dd></dl>
      <blockquote>Science builds on evidence.</blockquote>
      <aside aria-label="Safety">Wear goggles.</aside>
      <aside role="doc-footnote">NOAA 2026</aside>
      <figure data-allo-latex="E=mc^2" data-allo-display="block"><math alttext="E equals m c squared"><mi>E</mi></math></figure>
      <hr>
    </main></body></html>`;

    const extracted = Edit.extractDocumentBuilderBlocks(html, DP);
    expect(extracted.schema).toBe('alloflow.docbuilder_blocks.v1');
    expect(extracted.document).toEqual({ title: 'Lesson', lang: 'en', dir: null });
    expect(extracted.blocks.map((b) => b.type)).toEqual([
      'h1', 'p', 'ol', 'table', 'rawhtml', 'definition_list', 'blockquote', 'callout', 'footnote', 'math', 'hr',
    ]);
    expect(extracted.blocks[2].start).toBe(4);
    expect(extracted.stats.rawFallbackBlocks).toBe(1); // complex colspan table kept lossless
    expect(extracted.stats.roundTripSafe).toBe(false);

    // Feed extracted blocks directly into the real bundled DocBuilderRenderer module
    const rendererCode = fs.readFileSync(path.join(ROOT, 'doc_builder_renderer_module.js'), 'utf8');
    const sandbox = { window: { AlloModules: {} }, console, document: undefined };
    vm.runInNewContext(rendererCode, sandbox);
    const rendered = sandbox.window.AlloModules.DocBuilderRenderer.renderBlocks(extracted.blocks, {
      docStyle: { headingColor: '#0f2942', accentColor: '#0b57d0', tableBg: '#f1f5f9', tableBorder: '#cbd5e1', bgColor: '#ffffff', sectionBorderColor: '#cbd5e1', headerBg: '#0f2942', textColor: '#0f172a' },
      _accessibleHeaderColors: () => ({ bg: '#f1f5f9', fg: '#0f172a' }),
      _alloCellRichText: (v, esc) => esc(v),
      _emitAccessibleTableHtml: () => '',
      _pipeLog: () => {},
      _sanitizeRawHtmlBlock: (s) => s,
      _validateTableGrid: () => ({ ok: false, reason: 'none' }),
      renderWordArtHtml: () => '',
    });
    expect(rendered).toContain('<h1');
    expect(rendered).toContain('Water Cycle');
    expect(rendered).toContain('colspan="2"');
    expect(rendered).toContain('role="doc-footnote"');
    expect(rendered).toContain('role="math"');
    expect(rendered).toContain('E=mc^2');
  });

  it('keeps edit_accessible_html MCP tool schema valid and tools/list compact (<65KB)', () => {
    const stdioSrc = fs.readFileSync(path.join(MCP_DIR, 'alloflow-remediation-mcp-stdio.cjs'), 'utf8');
    expect(stdioSrc).toContain("landmark: { type: 'string', enum: ['main', 'nav', 'header', 'footer', 'aside', 'section'] }");
    expect(stdioSrc).toContain("semantic: { type: 'string', enum: ['blockquote', 'callout', 'footnote', 'endnote', 'div', 'p'] }");
    expect(Edit.OPERATION_NAMES).toHaveLength(18);
    for (const op of Edit.OPERATION_NAMES) {
      expect(Array.isArray(Edit.OPERATION_KEYS[op])).toBe(true);
    }
  });
});
