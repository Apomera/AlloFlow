// Curated block-restyle library (S3, 2026-06-23; hardened after adversarial review). The AI (a later slice)
// only SELECTS one of these vetted, structure-only transforms — it never authors freeform HTML. Every
// transform is DOM-level and TRIPLE-gated: reading order (checkReadingOrderPreserved), structural fidelity
// (the <a href>/<img> multisets are unchanged), and a context guard (no invalid nesting). It REFUSES rather
// than silently corrupt. These tests prove content-preservation INDEPENDENTLY and lock the specific
// content-loss bugs the review found (link multiplication, link/markup flatten, dropped image-only segment,
// eaten minus sign, dropped inline colour, invalid nesting, bogus prose-list).
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const dp = readFileSync(resolve(process.cwd(), 'doc_pipeline_source.jsx'), 'utf8');
const view = readFileSync(resolve(process.cwd(), 'view_pdf_audit_source.jsx'), 'utf8');
const mod = readFileSync(resolve(process.cwd(), 'doc_pipeline_module.js'), 'utf8');

const _s = dp.indexOf('function checkReadingOrderPreserved(beforeHtml, afterHtml) {');
const _e = dp.indexOf('\n// Convert an INTERACTIVE image-placeholder', _s);
if (_s === -1 || _e < 0) throw new Error('extraction markers for the restyle span are missing');
const span = dp.slice(_s, _e);
const restyleBlock = new Function(span + '\nreturn restyleBlock;')();
const checkReadingOrderPreserved = new Function(span + '\nreturn checkReadingOrderPreserved;')();

const preserves = (before, after) => checkReadingOrderPreserved(before, after).ok;
// count elements of a kind in an HTML string by re-parsing (what a real browser/export will see)
const countTag = (html, sel) => new DOMParser().parseFromString(html, 'text/html').querySelectorAll(sel).length;

describe('restyleBlock("callout"): wraps without touching content or text colour', () => {
  it('wraps a paragraph in a role=note aside and preserves the content', () => {
    const r = restyleBlock('<p>Remember to submit by Friday.</p>', 'callout', {});
    expect(r.ok).toBe(true);
    expect(r.kind).toBe('callout');
    expect(r.html).toMatch(/^<aside class="allo-callout" role="note"/);
    expect(r.html).toContain('<p>Remember to submit by Friday.</p>');
    expect(preserves('<p>Remember to submit by Friday.</p>', r.html)).toBe(true);
  });
  it('is contrast-safe by construction: decorative left border, NO background fill, no color override', () => {
    const r = restyleBlock('<p>Body text.</p>', 'callout', {});
    expect(r.html).toMatch(/border-inline-start:4px solid/); // fec534c0da: logical (RTL-safe) border
    expect(r.html).not.toMatch(/background(-color)?\s*:/i);
    expect(r.html).not.toMatch(/(^|[;"\s])color\s*:/i);
  });
  it('preserves inline markup and links inside the block (callout never flattens)', () => {
    const src = '<p>a <strong>bold</strong> <a href="https://x.test">link</a></p>';
    const r = restyleBlock(src, 'callout', {});
    expect(r.html).toContain('<strong>bold</strong>');
    expect(countTag(r.html, 'a[href="https://x.test"]')).toBe(1);
    expect(preserves(src, r.html)).toBe(true);
  });
  it('an optional label becomes the accessible name and is HTML/attr-escaped (no injection)', () => {
    const r = restyleBlock('<p>x</p>', 'callout', { label: 'A & B "<note>"' });
    expect(r.html).toContain('aria-label="A &amp; B &quot;&lt;note&gt;&quot;"');
    expect(r.html).not.toMatch(/<note>/);
  });
  it('refuses input with no element block', () => {
    expect(restyleBlock('just loose text', 'callout', {}).reason).toBe('no-block');
  });
});

describe('restyleBlock("list"): only when items are unambiguous; content preserved DOM-level', () => {
  it('splits TOP-LEVEL <br> lines into <li> (keeping inline markup) and preserves content', () => {
    const src = '<p>apples<br>bananas<br>cherries</p>';
    const r = restyleBlock(src, 'list', {});
    expect(r.ok).toBe(true);
    expect(countTag(r.html, 'li')).toBe(3);
    expect(preserves(src, r.html)).toBe(true);
  });
  it('strips a leading bullet glyph but never a meaningful character', () => {
    const r = restyleBlock('<p>• apples<br>• bananas</p>', 'list', {});
    expect(r.ok).toBe(true);
    expect(countTag(r.html, 'li')).toBe(2);
    expect(r.html).not.toContain('•');
  });
  it('splits a pure-text inline-bulleted series', () => {
    const r = restyleBlock('<p>red • green • blue</p>', 'list', {});
    expect(r.ok).toBe(true);
    expect(countTag(r.html, 'li')).toBe(3);
  });
  it('preserves inline markup in <br>-split items', () => {
    const src = '<p>a <strong>x</strong><br>b</p>';
    const r = restyleBlock(src, 'list', {});
    expect(r.ok).toBe(true);
    expect(r.html).toContain('<strong>x</strong>');
    expect(preserves(src, r.html)).toBe(true);
  });
  it('refuses a block that is already a list', () => {
    expect(restyleBlock('<ul><li>x</li><li>y</li></ul>', 'list', {}).reason).toBe('already-list');
  });
  it('refuses when there is no clear delimiter (won’t invent items)', () => {
    expect(restyleBlock('<p>just one sentence with no separators</p>', 'list', {}).reason).toBe('no-delimiter');
  });
});

describe('restyleBlock("heading"): re-tags a title paragraph to a real heading, content-preserving + OUTLINE-SAFE', () => {
  it('promotes a short paragraph to <h2> by default (no preceding heading) and preserves the text', () => {
    const r = restyleBlock('<p>Section Overview</p>', 'heading', {});
    expect(r.ok).toBe(true);
    expect(r.kind).toBe('heading');
    expect(r.html).toBe('<h2>Section Overview</h2>');
    expect(r.level).toBe(2);
    expect(preserves('<p>Section Overview</p>', r.html)).toBe(true);
  });
  it('chooses an outline-SAFE level = at most (preceding heading + 1), never skipping', () => {
    // preceding H2 → a subheading is H3; an over-deep request is clamped to H3 (no H2→H4 skip)
    expect(restyleBlock('<p>Sub topic</p>', 'heading', { level: 3, precedingLevel: 2 }).html).toBe('<h3>Sub topic</h3>');
    expect(restyleBlock('<p>Deep req</p>', 'heading', { level: 6, precedingLevel: 2 }).html).toBe('<h3>Deep req</h3>');
    // default (no requested level) under a preceding H3 → H4
    expect(restyleBlock('<p>Next</p>', 'heading', { precedingLevel: 3 }).level).toBe(4);
    // a same-or-higher section level is allowed (not a skip)
    expect(restyleBlock('<p>New section</p>', 'heading', { level: 2, precedingLevel: 3 }).html).toBe('<h2>New section</h2>');
  });
  it('NEVER creates an <h1> (clamps to 2) even when asked', () => {
    expect(restyleBlock('<p>Title</p>', 'heading', { level: 1, precedingLevel: 0 }).html).toBe('<h2>Title</h2>');
  });
  it('preserves inner markup, links, AND a11y attributes (id/lang/dir/aria) — re-tag only', () => {
    const src = '<p id="sec-methods" lang="es" dir="ltr" aria-label="Métodos">Métodos del <em>estudio</em> <a href="https://k.test">aquí</a></p>';
    const r = restyleBlock(src, 'heading', { precedingLevel: 1 });
    expect(r.html).toContain('<em>estudio</em>');
    expect(countTag(r.html, 'a[href="https://k.test"]')).toBe(1);
    expect(r.html).toMatch(/id="sec-methods"/);     // anchor/TOC target preserved
    expect(r.html).toMatch(/lang="es"/);            // SR pronunciation preserved
    expect(r.html).toMatch(/aria-label="Métodos"/); // accessible name preserved
    expect(preserves(src, r.html)).toBe(true);
  });
  it('refuses a block that is already a heading', () => {
    expect(restyleBlock('<h2>Already</h2>', 'heading', {}).reason).toBe('already-heading');
  });
  it('refuses a block too long to be a heading (>100 chars of prose)', () => {
    const longText = 'This is a full sentence of body prose that goes well past any reasonable heading length and must never become a heading.';
    expect(restyleBlock('<p>' + longText + '</p>', 'heading', {}).reason).toBe('too-long');
  });
  it('refuses NON-TITLE content the gate alone would pass (sentence prose, link-only, multi-line)', () => {
    expect(restyleBlock('<p>Please remember to bring your signed permission slip to the office before Friday afternoon.</p>', 'heading', {}).reason).toBe('not-title');
    expect(restyleBlock('<p><a href="/more">Read more about the study results here</a></p>', 'heading', {}).reason).toBe('link-only');
    expect(restyleBlock('<p>Chapter 1<br>An Introduction</p>', 'heading', {}).reason).toBe('multi-line');
  });
  it('refuses an outline-hostile ancestor (caller-detected) and an invalid-nesting target', () => {
    expect(restyleBlock('<p>Quick links</p>', 'heading', { badAncestor: true }).reason).toBe('bad-context');
    expect(restyleBlock('<li>Item</li>', 'heading', {}).reason).toMatch(/bad-context|no-block/);
  });
});

describe('precedingHeadingLevel + headingOutlineIssue (deterministic outline helpers)', () => {
  const grab = (decl, endMarker) => { const s = dp.indexOf(decl); const e = dp.indexOf(endMarker, s) + endMarker.length; return dp.slice(s, e); };
  const precedingHeadingLevel = new Function(grab('function precedingHeadingLevel(html, blockHtml) {', '\n}') + '\nreturn precedingHeadingLevel;')();
  const headingOutlineIssue = new Function(grab('function _headingOutlineIssue(html) {', '\n}\n') + '\nreturn _headingOutlineIssue;')();
  it('precedingHeadingLevel finds the nearest heading before the block', () => {
    const html = '<h1>Title</h1><h2>Sec</h2><p id="t">body here</p>';
    expect(precedingHeadingLevel(html, '<p id="t">body here</p>')).toBe(2);
    expect(precedingHeadingLevel('<p>no heading before me at all</p>', '<p>no heading before me at all</p>')).toBe(0);
  });
  it('headingOutlineIssue flags missing-h1 and level skips', () => {
    expect(headingOutlineIssue('<h2>a</h2><h3>b</h3>').missingH1).toBe(true);
    expect(headingOutlineIssue('<h1>a</h1><h2>b</h2>').missingH1).toBe(false);
    expect(headingOutlineIssue('<h1>a</h1><h2>b</h2><h4>c</h4>').skip).toBe(true);
    expect(headingOutlineIssue('<h1>a</h1><h2>b</h2><h3>c</h3>').skip).toBe(false);
    expect(headingOutlineIssue('<p>no headings</p>').missingH1).toBe(false);
  });
});

describe('regression: the content-loss bugs the adversarial review found are now refused, not silently shipped', () => {
  it('R4 — a hyperlink (or any inline element) spanning a <br> never multiplies into N links', () => {
    const src = '<p>Notes: <a href="mailto:t@s.edu">contact me<br>about your child<br>privately</a></p>';
    const r = restyleBlock(src, 'list', {});
    // the <br>s are INSIDE the <a> (not top-level) → only one item → refused, never 1→3 links
    expect(r.ok).toBe(false);
    // and if it had produced output it could never pass the fidelity gate (link count would change)
  });
  it('R5 — ";"/bullet split refuses when inline markup is present rather than flattening links away', () => {
    const r = restyleBlock('<p>Submit via <a href="https://forms.test/x">this form</a> • questions to staff</p>', 'list', {});
    expect(r.ok).toBe(false);
    expect(r.reason).toBe('inline-markup');
  });
  it('R6 — a <br> segment that is only an <img> keeps the image + its alt (not dropped)', () => {
    const src = '<p>Steps:<br><img alt="water cycle diagram" src="c.png"><br>Discuss.</p>';
    const r = restyleBlock(src, 'list', {});
    expect(r.ok).toBe(true);
    expect(countTag(r.html, 'li')).toBe(3);
    expect(countTag(r.html, 'img[alt="water cycle diagram"]')).toBe(1);
  });
  it('R7 — a leading minus/dash glued to content is preserved (not eaten as a bullet)', () => {
    const r = restyleBlock('<p>-10 to 20<br>then 30</p>', 'list', {});
    expect(r.ok).toBe(true);
    // "-10" must survive; a real bullet "- text" (dash+space) would be stripped, "-10" (no space) is content
    expect(r.html).toContain('-10 to 20');
  });
  it('R8 — the source block’s inline colour is carried onto the list so contrast is not lost', () => {
    const r = restyleBlock('<p style="color:#ffffff">one<br>two</p>', 'list', {});
    expect(r.ok).toBe(true);
    expect(r.html).toMatch(/<ul[^>]*color:\s*(#ffffff|rgb\(255, 255, 255\))/i);
  });
  it('R10 — ordinary prose containing ";" is NOT turned into a bogus list (bare-";" heuristic dropped)', () => {
    expect(restyleBlock('<p>The meeting is at 3; please arrive early.</p>', 'list', {}).reason).toBe('no-delimiter');
    expect(restyleBlock('<p>red; green; blue</p>', 'list', {}).reason).toBe('no-delimiter');
  });
});

describe('regression: invalid-nesting context guards (R3)', () => {
  for (const tag of ['li', 'dt', 'dd', 'figcaption']) {
    it(`refuses restyling a <${tag}> in place (would break the parent content model)`, () => {
      const html = `<${tag}>alpha<br>beta</${tag}>`;
      expect(restyleBlock(html, 'list', {}).reason).toMatch(/bad-context|no-block/);
      expect(restyleBlock(html, 'callout', {}).reason).toMatch(/bad-context|no-block/);
    });
  }
  it('list refuses a container with multiple block-level children (won’t collapse N blocks)', () => {
    expect(restyleBlock('<section><p>one</p><p>two</p></section>', 'list', {}).reason).toBe('multi-block');
  });
  it('callout MAY wrap a multi-block container (valid + content-preserving)', () => {
    const r = restyleBlock('<section><p>one</p><p>two</p></section>', 'callout', {});
    expect(r.ok).toBe(true);
    expect(preserves('<section><p>one</p><p>two</p></section>', r.html)).toBe(true);
  });
  it('refuses stacking a callout on an existing callout (no nested role=note landmarks)', () => {
    expect(restyleBlock('<aside class="allo-callout" role="note"><p>hi</p></aside>', 'callout', {}).reason).toBe('already-callout');
  });
});

describe('restyleBlock: every successful transform passes reading-order AND structural fidelity', () => {
  const cases = [
    ['<p>one two three</p>', 'callout'],
    ['<p>a <em>b</em> <a href="http://k.test">c</a></p>', 'callout'],
    ['<p>alpha<br>beta<br>gamma</p>', 'list'],
    ['<p>x marks the spot<br>y too</p>', 'list'],   // single-char content must survive the guard now
  ];
  it('content (text + links + images) survives for all of them', () => {
    for (const [src, kind] of cases) {
      const r = restyleBlock(src, kind, {});
      expect(r.ok, kind + ' on ' + src).toBe(true);
      expect(preserves(src, r.html), 'reading order for ' + src).toBe(true);
      expect(countTag(src, 'a[href]')).toBe(countTag(r.html, 'a[href]'));   // link fidelity
    }
  });
});

describe('restyleBlock: dispatcher guards', () => {
  it('no input → no-input', () => { expect(restyleBlock('', 'callout', {}).reason).toBe('no-input'); });
  it('unknown kind → unknown-kind', () => { expect(restyleBlock('<p>x</p>', 'bogus', {}).reason).toBe('unknown-kind'); });
});

describe('anti-drift: exported on the factory + wired into the region editor via the proven splice path', () => {
  it('restyleBlock is on the doc-pipeline factory API + survives the build', () => {
    expect(dp).toMatch(/restyleBlock: restyleBlock,/);
    expect(mod).toMatch(/restyleBlock/);
  });
  it('_restyleRegion runs the transform, splices via _spliceBlock, snapshots revert, surfaces a failed re-audit', () => {
    const h = view.slice(view.indexOf('const _restyleRegion = async (kind) => {'), view.indexOf('const _restyleRegion = async (kind) => {') + 5400);
    expect(h).toMatch(/_docPipeline\.restyleBlock\(original, kind, topts\)/);
    // Reads sourceHtml — the html this operation captured when it started —
    // rather than whatever pdfFixResult holds by the time the line runs, so a
    // concurrent commit cannot make the restyle level against a different doc.
    expect(h).toMatch(/precedingHeadingLevel\(sourceHtml, original\)/);   // outline-safe leveling
    expect(h).toMatch(/badAncestor = !!rgn\.badAncestor/);                                  // outline-hostile-ancestor refusal
    // Splices into the SAME captured sourceHtml the heading level was computed
    // against, so the restyle reads and writes one consistent snapshot.
    expect(h).toMatch(/const sp = _spliceBlock\(sourceHtml, original, res\.html\)/);
    // Commits through the shared _commitHtmlPendingVerification, which does the
    // ticket-guarded swap and invalidates the now-stale audits; the pre-command
    // html still rides along as _preCmdHtml so the generic undo covers a restyle.
    expect(h).toMatch(/_commitHtmlPendingVerification\(operationTicket, sp\.html, \{ _preCmdHtml: _before \}\)/);
    expect(h).toMatch(/await _reauditAndScore\(sp\.html, null, operationTicket\)/); // superseded restyle cannot score
    expect(h).toMatch(/why === 'reading-order'/);
    expect(h).toMatch(/why === 'bad-context'/);   // honest refusal for invalid-nesting targets
    expect(h).toMatch(/_rescore && _rescore\.ok === false/);   // surfaces a throttled re-audit (R11)
    expect(h).toMatch(/_warnHeadingOutline\(_before, sp\.html\)/);   // honest deterministic outline backstop
  });
  it('the region editor exposes the no-AI restyle chips with an honest label', () => {
    expect(view).toMatch(/onClick=\{\(\) => _restyleRegion\('callout'\)\}/);
    expect(view).toMatch(/onClick=\{\(\) => _restyleRegion\('list'\)\}/);
    expect(view).toMatch(/pdf_audit\.region\.restyle_label/);
  });
});
