import fs from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

// dev-tools/apply_learning_library_format_normalization.cjs adds the structure the
// hub renders (native vectors, concept specs, glossary ids and chapter links) to
// generated learning libraries without editing any existing text.
const require = createRequire(import.meta.url);
const root = process.cwd();
const pass = require(resolve(root, 'dev-tools/apply_learning_library_format_normalization.cjs'));
const hub = pass.hubValidators;
const fixture = JSON.parse(fs.readFileSync(resolve(root, 'tests/fixtures/test_prep_learning_library_format_normalization_fixture.json'), 'utf8'));
const clone = (value) => JSON.parse(JSON.stringify(value));

// Every primitive leaf of `before` must exist unchanged at the same path in `after`.
function changedLeaves(before, after, where = '', out = []) {
  if (before === null || typeof before !== 'object') {
    if (before !== after) out.push(where || '/');
    return out;
  }
  if (after === null || typeof after !== 'object') { out.push(where || '/'); return out; }
  for (const key of Object.keys(before)) changedLeaves(before[key], after[key], `${where}/${key}`, out);
  return out;
}

const svgTexts = (svg) => Array.from(String(svg).matchAll(/<text\b[^>]*>([\s\S]*?)<\/text>/g))
  .map((match) => match[1].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim()).filter(Boolean);
const decodeEntities = (value) => value.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');

function renderStatus(lib, diagramId) {
  const payload = hub.payloads(lib).find((entry) => entry.id === diagramId);
  if (!payload) return 'text-fallback';
  if (hub.prepareNative(payload, 'native-diagram-test').ok) return 'native';
  if (hub.prepareConcept(payload).ok) return 'concept';
  return 'text-fallback';
}

describe('learning-library format normalization pass', () => {
  it('converts every structured or SVG diagram shape into one the hub renders and leaves text-only diagrams as text fallback', () => {
    const before = fixture.library;
    const lib = clone(before);
    const report = pass.normalizeLibrary(lib, 'aapc_cpc_foundation_pilot');
    expect(report.rejected).toEqual([]);
    const expected = {
      svgMarkup: 'native',
      svg: 'native',
      'top-level nodes/edges': 'concept',
      'spec without format': 'concept',
      'v1 without readingOrder': 'concept',
      asciiDiagram: 'text-fallback',
      textVisual: 'text-fallback',
    };
    for (const [diagramId, shape] of Object.entries(fixture.diagramShapes)) {
      expect(renderStatus(before, diagramId), `${diagramId} before`).toBe('text-fallback');
      expect(renderStatus(lib, diagramId), `${diagramId} (${shape}) after`).toBe(expected[shape]);
    }
    expect(report.textOnly.sort()).toEqual(Object.entries(fixture.diagramShapes)
      .filter(([, shape]) => expected[shape] === 'text-fallback').map(([id]) => id).sort());
  });

  it("gives text-only diagrams' placements the diagram's own title and plain text, never ascii art", () => {
    const lib = clone(fixture.library);
    const report = pass.normalizeLibrary(lib, 'aapc_cpc_foundation_pilot');
    const textOnly = fixture.library.diagrams.filter((diagram) => pass.classifyDiagram(diagram) === 'text-only');
    expect(textOnly.length).toBe(2);
    expect(report.textOnlyWithText.sort()).toEqual(textOnly.map((diagram) => diagram.id).sort());
    for (const diagram of textOnly) {
      const placements = lib.diagramPlacements.filter((placement) => placement.diagramId === diagram.id);
      expect(placements.length, diagram.id).toBeGreaterThan(0);
      for (const placement of placements) {
        expect(placement.textFallbackDerivedBy).toBe(pass.TOOL);
        expect(placement.title).toBe(diagram.title);
        const description = placement.description;
        expect(description.split('\n')[0], diagram.id).toBe((diagram.altText || diagram.accessibilityDescription).replace(/\s+/g, ' ').trim());
        // Arrows and separators are spoken words, not "dash greater-than" or "vertical bar".
        expect(description).not.toMatch(/->|=>|\s\|\s|\+--|-{3,}/);
        if (diagram.asciiDiagram) {
          for (const line of diagram.asciiDiagram.split('\n').filter((entry) => entry.trim().length > 20)) {
            expect(description.includes(line.trim()), `${diagram.id} ascii art kept out`).toBe(false);
          }
          for (const takeaway of diagram.keyTakeaways || []) expect(description).toContain(takeaway);
        }
        if (diagram.textVisual) {
          const firstLine = diagram.textVisual.split('\n')[0].replace(/\s+/g, ' ').trim();
          expect(description).toContain(firstLine.split(' -> ')[0].split(' | ')[0]);
          expect(description.split('\n').length).toBeGreaterThan(diagram.textVisual.split('\n').length);
        }
      }
    }
    // A re-run refreshes its own derived text when the diagram's text changes, and the guard allows it.
    const rerun = clone(lib);
    const edited = rerun.diagrams.find((diagram) => diagram.id === textOnly[0].id);
    edited.altText = 'Updated summary -> new wording.';
    const snapshot = clone(rerun);
    pass.normalizeLibrary(rerun, 'aapc_cpc_foundation_pilot');
    const refreshed = rerun.diagramPlacements.find((placement) => placement.diagramId === edited.id);
    expect(refreshed.description.split('\n')[0]).toBe('Updated summary → new wording.');
    expect(() => pass.assertStringsPreserved(pass.withoutDerivedFields(snapshot), rerun)).not.toThrow();
    expect(() => pass.assertStringsPreserved(snapshot, rerun)).toThrow(/Learner text changed/);
    // An author's own placement text is never replaced.
    const authored = clone(fixture.library);
    const target = authored.diagramPlacements.find((placement) => placement.diagramId === textOnly[0].id);
    target.description = 'Authored description.';
    pass.normalizeLibrary(authored, 'aapc_cpc_foundation_pilot');
    expect(target.description).toBe('Authored description.');
    expect(target.textFallbackDerivedBy).toBeUndefined();
  });

  it('never changes or removes existing learner text, numbers, or flags', () => {
    const before = fixture.library;
    const lib = clone(before);
    pass.normalizeLibrary(lib, 'aapc_cpc_foundation_pilot');
    expect(changedLeaves(before, lib)).toEqual([]);
    expect(() => pass.assertStringsPreserved(before, lib)).not.toThrow();
    // The guard itself rejects an edited string.
    const tampered = clone(lib);
    tampered.diagrams[0].caption += ' (edited)';
    expect(() => pass.assertStringsPreserved(before, tampered)).toThrow(/Learner text changed/);
  });

  it('projects SVG diagrams faithfully: every source label, in order, and the source viewBox', () => {
    const lib = clone(fixture.library);
    pass.normalizeLibrary(lib, 'aapc_cpc_foundation_pilot');
    const svgDiagrams = fixture.library.diagrams.filter((diagram) => typeof (diagram.svgMarkup ?? diagram.svg) === 'string');
    expect(svgDiagrams.length).toBe(2);
    for (const diagram of svgDiagrams) {
      const source = diagram.svgMarkup ?? diagram.svg;
      const payload = lib.nativeDiagrams.find((entry) => entry.id === diagram.id);
      expect(payload, diagram.id).toBeTruthy();
      expect(payload.format).toBe('alloflow-inert-vector-v1');
      expect(payload.origin).toBe('learning-library-svg-markup');
      expect(payload.readingOrder.map((entry) => entry.text)).toEqual(svgTexts(source).map(decodeEntities));
      const [, viewBox] = source.match(/viewBox="([^"]+)"/);
      const { minX, minY, width, height } = payload.vector.viewBox;
      expect([minX, minY, width, height].join(' ')).toBe(viewBox.trim().split(/[\s,]+/).map(Number).join(' '));
      expect(payload.safety.rawMarkupStored).toBe(false);
    }
  });

  it('gives every glossary record a unique id and links terms only to sections whose text contains them', () => {
    const lib = clone(fixture.library);
    const report = pass.normalizeLibrary(lib, 'aapc_cpc_foundation_pilot');
    const ids = lib.glossary.map((record) => record.id);
    expect(ids.every((id) => typeof id === 'string' && id.length > 0)).toBe(true);
    expect(new Set(ids).size).toBe(ids.length);
    // Records that already had an id keep it.
    fixture.library.glossary.forEach((record, index) => {
      if (typeof record.id === 'string') expect(lib.glossary[index].id).toBe(record.id);
    });
    expect(report.glossary.idsAdded).toBe(fixture.library.glossary.filter((record) => typeof record.id !== 'string').length);
    expect(report.glossary.linked).toBeGreaterThan(0);
    const sections = new Map(lib.chapters.flatMap((chapter) => chapter.sections.map((section) => [section.id, { chapter, section }])));
    for (const record of lib.glossary) {
      if (!record.linkage) continue;
      expect(record.linkage.derivedBy).toBe(pass.TOOL);
      expect(record.linkage.occurrences.length).toBeGreaterThan(0);
      for (const entry of record.linkage.occurrences) {
        const found = sections.get(entry.sectionId);
        expect(found, `${record.term} -> ${entry.sectionId}`).toBeTruthy();
        expect(entry.chapterId).toBe(found.chapter.id);
        expect(entry.occurrences).toBeGreaterThan(0);
        const haystack = [found.section.heading, found.section.content, ...(found.section.keyTerms || [])].join(' ').toLowerCase();
        expect(record.linkage.matchedForms.some((form) => haystack.includes(form)), `${record.term} text in ${entry.sectionId}`).toBe(true);
      }
    }
    // A term absent from every section gets no invented link.
    const absent = lib.glossary.find((record) => record.term === 'Main Idea vs. Topic');
    expect(absent.linkage).toBeUndefined();
    expect(pass.termVariants('Main Idea vs. Topic')).toEqual(expect.arrayContaining(['main idea', 'topic']));
    expect(pass.termVariants('Service Control Policy (SCP)')).toEqual(expect.arrayContaining(['service control policy', 'scp']));
  });

  it('is idempotent on the fixture and on every shipped library it processes, and never touches EPPP', () => {
    const once = clone(fixture.library);
    pass.normalizeLibrary(once, 'aapc_cpc_foundation_pilot');
    const twice = clone(once);
    pass.normalizeLibrary(twice, 'aapc_cpc_foundation_pilot');
    expect(twice).toEqual(once);

    const stems = pass.processableStems();
    expect(stems).not.toContain('eppp');
    expect(pass.UNTOUCHED.has('eppp')).toBe(true);
    expect(stems.length).toBeGreaterThan(100);
    const textOnly = [];
    for (const stem of stems) {
      const raw = fs.readFileSync(resolve(root, `test_prep/${stem}_learning_library.json`), 'utf8');
      const lib = JSON.parse(raw);
      const report = pass.normalizeLibrary(lib, stem);
      expect(JSON.stringify(lib, null, 2) + '\n', `${stem} already normalized on disk`).toBe(raw);
      expect(report.rejected, `${stem} rejected conversions`).toEqual([]);
      for (const diagram of lib.diagrams || []) {
        const status = renderStatus(lib, diagram.id);
        if (status === 'text-fallback') {
          expect(pass.classifyDiagram(diagram), `${stem}/${diagram.id} only text stays fallback`).toBe('text-only');
          textOnly.push(`${stem}/${diagram.id}`);
          for (const placement of (lib.diagramPlacements || []).filter((entry) => entry.diagramId === diagram.id)) {
            expect(placement.title, `${stem}/${diagram.id} fallback title`).toBe(diagram.title);
            expect(String(placement.description || '').length, `${stem}/${diagram.id} fallback text`).toBeGreaterThan(80);
            expect(placement.description, `${stem}/${diagram.id} no ascii art`).not.toMatch(/\+--|-{3,}>|->|=>/);
          }
        }
      }
    }
    expect(textOnly.length).toBe(51);
  }, 120_000);

  it('runs in the full pack rebuild right after the study-tools polish pass', () => {
    const builder = fs.readFileSync(resolve(root, 'dev-tools/build_test_prep_pack_manifest.cjs'), 'utf8');
    const polish = builder.indexOf("'apply_learning_library_study_tools_polish.cjs'), '--write']");
    const normalize = builder.indexOf("'apply_learning_library_format_normalization.cjs'), '--write']");
    const stamp = builder.indexOf("'stamp_learning_library_identity.cjs')");
    expect(polish).toBeGreaterThan(0);
    expect(normalize).toBeGreaterThan(polish);
    expect(stamp).toBeGreaterThan(normalize);
  });
});
