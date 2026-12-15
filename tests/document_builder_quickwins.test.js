// Document Builder quick-win fixes (2026-06-21, from the wihg9guy3 review). Honesty + resilience +
// generated-doc accessibility: the "Verified Sources" overclaim, the x.com over-reject dropping legit
// ed domains, the safeJsonParse-undefined Dialogue break, the unguarded section fallback losing whole
// docs, the literal-t() quiz aria-label, and the generated-doc html lang following the UI not the content
// language. This pins the behavioral logic that changed + anti-drift on the source.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const ce = readFileSync(resolve(process.cwd(), 'content_engine_source.jsx'), 'utf8');
const pipe = readFileSync(resolve(process.cwd(), 'doc_pipeline_source.jsx'), 'utf8');
const anti = readFileSync(resolve(process.cwd(), 'AlloFlowANTI.txt'), 'utf8');
const audit = readFileSync(resolve(process.cwd(), 'view_pdf_audit_source.jsx'), 'utf8');

// ── x.com host-anchored reject (mirror of the new pattern) ──
const X_REJECT = /\/\/(?:[^/]*\.)?(?:twitter|x)\.com(?:[/:?#]|$)/i;
describe('source filter: x.com is host-anchored (no longer eats phoenix.com / netflix.com)', () => {
  it('rejects the real X/Twitter host (+ subdomains)', () => {
    expect(X_REJECT.test('https://x.com/someuser')).toBe(true);
    expect(X_REJECT.test('https://twitter.com/x')).toBe(true);
    expect(X_REJECT.test('https://www.x.com/')).toBe(true);
    expect(X_REJECT.test('https://mobile.twitter.com/a')).toBe(true);
  });
  it('does NOT reject legitimate education domains that merely END in x.com', () => {
    expect(X_REJECT.test('https://www.phoenix.com/courses')).toBe(false); // University of Phoenix
    expect(X_REJECT.test('https://netflix.com/title')).toBe(false);
    expect(X_REJECT.test('https://essex.com/research')).toBe(false);
  });
});

// ── bibliography honesty (mirror of the changed generateBibliographyString) ──
const bib = (chunks, title) => {
  const t = title || 'Referenced Sources';
  if (!chunks || !chunks.length) return '';
  const caveat = 'These sources were surfaced by AI-assisted search and have not been independently verified — confirm each one before citing it.';
  let out = '\n\n### ' + t + '\n\n*' + caveat + '*\n\n';
  chunks.forEach((c, i) => { out += (i + 1) + '. [' + ((c.web && c.web.title) || 'Unknown Source') + '](' + ((c.web && c.web.uri) || '#') + ')\n\n'; });
  return out;
};
describe('bibliography honesty: no "Verified Sources" overclaim; carries a verify-before-citing caveat', () => {
  it('the default title is "Referenced Sources", never "Verified Sources"', () => {
    const out = bib([{ web: { title: 'A', uri: 'https://a.org' } }]);
    expect(out).toContain('### Referenced Sources');
    expect(out).not.toContain('Verified Sources');
  });
  it('every auto-bibliography includes the unverified caveat', () => {
    const out = bib([{ web: { title: 'A', uri: 'https://a.org' } }], 'Source Text References');
    expect(out).toMatch(/have not been independently verified/);
    expect(out).toContain('### Source Text References'); // explicit title still honored
  });
  it('empty grounding → empty string (no stray heading/caveat)', () => {
    expect(bib([])).toBe('');
  });
});

describe('anti-drift: content_engine quick-wins shipped', () => {
  it('safeJsonParse is shimmed from window.__alloUtils (unblocks Dialogue mode)', () => {
    expect(ce).toMatch(/var safeJsonParse = window\.__alloUtils && window\.__alloUtils\.safeJsonParse;/);
  });
  it('the x.com reject is host-anchored in the source', () => {
    expect(ce).toMatch(/\/\\\/\\\/\(\?:\[\^\/\]\*\\\.\)\?\(\?:twitter\|x\)\\\.com/);
    expect(ce).not.toMatch(/\/twitter\\\.com\|x\\\.com\/i/); // old unanchored pattern gone
  });
  it('generateBibliographyString defaults to Referenced Sources + adds the caveat', () => {
    expect(ce).toMatch(/title = title \|\| 'Referenced Sources';/);
    expect(ce).toMatch(/sources_unverified_note/);
    expect(ce).not.toMatch(/title = title \|\| 'Verified Sources';/);
  });
  it('the no-grounding section fallback is wrapped so one failure no longer aborts the whole doc', () => {
    expect(ce).toMatch(/} catch \(fallbackErr\) \{/);
    expect(ce).toMatch(/_sectionFailures\+\+;/);
    // Empty provider replies are also skipped; do not invent a rate-limit cause.
    expect(ce).toContain("sourceMessage('input.source_partial_generation'");
    expect(ce).toMatch(/could not be generated\. The rest were kept/);
  });
});

describe('anti-drift: generated-document accessibility fixes (doc_pipeline) + host', () => {
  it('the generated doc html lang follows the CONTENT language, not the UI language (WCAG 3.1.1)', () => {
    // The inline map became the named _documentLanguageMap; same content-first rule.
    // 2026-11-11: the lookup moved into _exportLangTag (shared with the document-language labels).
    expect(pipe).toContain('_exportLangTag(leveledTextLanguage || currentUiLanguage)');
    expect(pipe).toMatch(/<html lang="\$\{_documentLanguage\}" dir="\$\{direction\}"/);
  });
  it('the generated quiz radio no longer ships a literal t() aria-label (the <label> names it)', () => {
    expect(pipe).not.toMatch(/<input aria-label=\{t\('common\.text_field'\)\} type="radio"/);
    // Quiz radios now key off the per-control id base (worksheets swap in a
    // fillable circle); the <label> wrapper still provides the name.
    expect(pipe).toMatch(/<input type="radio" name="\$\{controlIdBase\}_answer"/);
  });
  it('the host bibliography wrapper default is aligned to Referenced Sources', () => {
    expect(anti).toMatch(/title = 'Referenced Sources'\) => \{/);
    expect(anti).not.toMatch(/title = 'Verified Sources'\) => \{/);
  });
});

describe('anti-drift: Document Builder block library ships literal aria-labels, not raw t() tokens', () => {
  // The block-library `html:` strings are inserted via execCommand('insertHTML') — raw HTML, not
  // JSX — so any `aria-label={t("…")}` would ship verbatim and a screen reader would announce the
  // i18n token. The whole library must use English literals (the Columns exemplar style).
  it('has NO double-quoted t() interpolations anywhere (the block-library injection form)', () => {
    const leaks = audit.match(/=\{t\("[^"]+"\)\}/g) || [];
    expect(leaks).toEqual([]);
  });
  it('the codemod left real, readable English literals in the block HTML', () => {
    expect(audit).toContain('aria-label="Remove callout"');
    expect(audit).toContain('aria-label="Section divider"');
    expect(audit).toContain('aria-label="Scoring rubric"');
    expect(audit).toContain('aria-label="Data table"');
    expect(audit).toContain('placeholder="Write your reflection here…"');
  });
  it('the Columns exemplar (already-correct literal) is untouched', () => {
    expect(audit).toContain('aria-label="Remove columns"');
  });
});

describe('anti-drift: DOCX export — per-<ol> numbering restart + document language', () => {
  // Validated out-of-band against the real docx@8.5.0 (C:\tmp\docxtest): two <ol>s emit distinct
  // abstractNum definitions (restart at 1), and docDefaults carries w:lang from spec.lang in both
  // the standard and academic style paths. These assertions pin the source shape that produced it.
  it('each ordered list gets its own numbering reference (no shared "allo-ol" counter)', () => {
    // 2026-12-14: cf737513fd replaced the bare counter with _olStarts (one entry per list,
    // nested sublist or explicit restart, holding its start value). The reference is still
    // minted once per list at use, and the config still has one entry per reference.
    expect(audit).toMatch(/_olRefs\[_lvl\] = 'allo-ol-' \+ _olStarts\.length;\s*\n\s*_olStarts\.push\(Number\.isSafeInteger\(it\.numberStart\) \? it\.numberStart : 1\);/); // per-<ol> reference at use
    expect(audit).toMatch(/numbering: \{ reference: _olRefs\[_lvl\], level: /);
    expect(audit).toMatch(/\(_olStarts\.length \? _olStarts : \[1\]\)\.map\(\(start, i\) => \(\{\s*\n\s*reference: 'allo-ol-' \+ i, levels: /); // one config entry per <ol>
    expect(audit).not.toMatch(/reference: 'allo-ol', level/);          // old single shared ref gone
    expect(audit).not.toMatch(/reference: 'allo-ol', levels/);
  });
  it('the document default language (w:lang) is wired from the CONTENT language (spec.lang)', () => {
    expect(audit).toMatch(/const _lang = \(spec\.lang \|\| 'en'\);/);
    // present in BOTH the base styles and the academic-override run (academic replaces styles)
    const langWires = audit.match(/language: \{ value: _lang \}/g) || [];
    expect(langWires.length).toBeGreaterThanOrEqual(2);
  });
});
