#!/usr/bin/env node
'use strict';

// Format normalization for non-EPPP learning libraries (2026-12-09).
// Many generated libraries store diagrams and glossaries in shapes the Test Prep
// Hub does not render: raw SVG markup, top-level nodes/edges, concept specs with
// no format or reading order, and glossary records with no id or chapter links.
// This idempotent post-pass only ADDS structure; it never edits or removes an
// existing string, so learner text is unchanged:
//   - svgMarkup / svg diagrams  -> an alloflow-inert-vector-v1 payload with the
//     same id in nativeDiagrams (migrateLegacySvgDiagram, the EPPP migrator);
//   - structured diagrams       -> spec.format, edge ids, and the accessibility
//     fields the concept renderer needs (reading order = node order);
//   - glossary records          -> a stable id when missing, and
//     linkage.occurrences counted in chapter section text (none if no match);
//   - text-only diagrams        -> their placement gets the diagram's title and
//     plain text (altText/textVisual/textAlternative/keyTakeaways, never ascii
//     art) so the hub's text fallback shows it instead of a generic notice.
// Every conversion is checked with the hub's own validators, evaluated from
// test_prep_hub_source.jsx; a rejected conversion is not written and keeps the
// text fallback. Text-only diagrams (ascii, textVisual, altText only) are left
// as text fallback. EPPP is never touched.
//
// Usage: node dev-tools/apply_learning_library_format_normalization.cjs --check|--write [--pack <stem>]

const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { writeGeneratedFile } = require('./write_generated_file.cjs');
const {
  migrateLegacySvgDiagram,
  normalizeTerm,
  normalizeWhitespace,
  sha256,
} = require('./eppp_native_learning_payloads.cjs');

const TOOL = 'apply_learning_library_format_normalization';
const root = path.resolve(__dirname, '..');
const testPrepDir = path.join(root, 'test_prep');
const deployDir = path.join(root, 'desktop', 'web-app', 'public', 'test_prep');
// eppp: native EPPP pipeline. ap_us_history_foundation_pilot: owned by the AP
// pilot generator and pinned by its tests; its unlinked glossary is a known gap.
const UNTOUCHED = new Set(['eppp', 'ap_us_history_foundation_pilot']);

const stableId = (prefix, value) => `${prefix}-${sha256(value).slice(0, 16)}`;
const slug = (value) => normalizeWhitespace(value).replace(/[^a-zA-Z0-9]+/g, '-').replace(/^-+|-+$/g, '').toLowerCase();
const plain = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const text = (value) => (typeof value === 'string' ? value.trim() : '');
const firstText = (...values) => values.map(text).find(Boolean) || '';

// The hub's validators, evaluated from source so this pass accepts exactly what the hub renders.
function loadHubValidators() {
  const source = fs.readFileSync(path.join(root, 'test_prep_hub_source.jsx'), 'utf8');
  const start = source.indexOf('const TEST_PREP_NATIVE_VECTOR_PRIMITIVES');
  const end = source.indexOf('\nfunction testPrepRenderNativeVectorNodes(', start);
  const slugStart = source.indexOf('function testPrepSlug(');
  const slugEnd = source.indexOf('\n}\n', slugStart) + 3;
  if (start < 0 || end < 0 || slugStart < 0) throw new Error('Hub diagram validators not found in test_prep_hub_source.jsx.');
  const sandbox = { testPrepUnsafeKey: () => false };
  vm.runInNewContext(`${source.slice(slugStart, slugEnd)}\n${source.slice(start, end)}\n` +
    'this.api = { prepareNative: testPrepPrepareNativeDiagram, prepareConcept: testPrepPrepareConceptDiagram, payloads: testPrepLearningLibraryDiagramPayloads };',
  sandbox, { filename: 'test-prep-hub-diagram-validators.js' });
  return sandbox.api;
}
const hub = loadHubValidators();

function classifyDiagram(diagram) {
  if (!plain(diagram)) return 'invalid';
  if (plain(diagram.spec) && diagram.spec.format === 'alloflow-diagram-v1') return 'concept-v1';
  if (typeof diagram.svgMarkup === 'string' || typeof diagram.svg === 'string') return 'svg';
  if (Array.isArray(diagram.nodes) && Array.isArray(diagram.edges)) return 'top-level-graph';
  if (plain(diagram.spec) && Array.isArray(diagram.spec.nodes)) return 'spec-without-format';
  return 'text-only';
}

function conceptTextEquivalent(nodes, edges) {
  const labelById = new Map(nodes.map((node) => [String(node.id), text(node.label)]));
  const lines = nodes.map((node) => (text(node.detail) ? `${text(node.label)}: ${text(node.detail)}` : text(node.label)));
  for (const edge of edges) {
    if (lines.length >= 100) break;
    const from = labelById.get(String(edge.from)) || String(edge.from);
    const to = labelById.get(String(edge.to)) || String(edge.to);
    lines.push(`${from} -> ${to}${text(edge.label) ? `: ${text(edge.label)}` : ''}`);
  }
  return lines.filter(Boolean);
}

// Adds only missing fields; returns the normalized clone, or null when the hub would still reject it.
function normalizeConceptDiagram(diagram, kind) {
  const next = JSON.parse(JSON.stringify(diagram));
  if (kind === 'top-level-graph') {
    if (!plain(next.spec)) {
      next.spec = {
        format: 'alloflow-diagram-v1',
        layout: firstText(next.layout, next.type, next.diagramType, typeof next.kind === 'string' ? next.kind : '') || 'concept-map',
        derivedFrom: 'top-level-nodes-edges',
        nodes: next.nodes.map((node) => {
          const copy = { id: node && node.id, label: node && node.label };
          if (node && node.detail !== undefined) copy.detail = node.detail;
          return copy;
        }),
        edges: next.edges.map((edge) => ({ from: edge && edge.from, to: edge && edge.to, label: edge && edge.label !== undefined ? edge.label : '' })),
      };
    }
  } else {
    if (!next.spec.format) next.spec.format = 'alloflow-diagram-v1';
    if (!next.spec.layout) next.spec.layout = firstText(next.diagramType, next.type) || 'concept-map';
  }
  const spec = next.spec;
  const usedEdgeIds = new Set((spec.edges || []).map((edge) => plain(edge) && edge.id).filter(Boolean).map(String));
  (spec.edges || []).forEach((edge, index) => {
    if (!plain(edge) || edge.id) return;
    let candidate = `e${index + 1}`;
    for (let n = 1; usedEdgeIds.has(candidate); n += 1) candidate = `e${index + 1}-${n}`;
    usedEdgeIds.add(candidate);
    edge.id = candidate;
  });
  if (!plain(next.accessibility)) next.accessibility = {};
  const accessibility = next.accessibility;
  const nodes = (spec.nodes || []).filter(plain);
  if (!Array.isArray(accessibility.readingOrder)) accessibility.readingOrder = nodes.map((node) => String(node.id || ''));
  if (!text(accessibility.shortAlt)) {
    accessibility.shortAlt = firstText(accessibility.altText, next.altText, next.accessibleTextSummary, next.caption, next.title);
  }
  if (!text(accessibility.longDescription)) {
    accessibility.longDescription = firstText(next.longDescription, next.description, next.textAlternative,
      next.textAccessibleAlternative, next.textSummary, next.accessibleTextSummary,
      typeof next.textEquivalent === 'string' ? next.textEquivalent : '', next.caption, next.altText,
      accessibility.altText, next.title);
  }
  const hasEquivalent = Array.isArray(accessibility.textEquivalent) && accessibility.textEquivalent.some((entry) => text(entry));
  if (!hasEquivalent) {
    accessibility.textEquivalent = Array.isArray(next.textEquivalent) && next.textEquivalent.some((entry) => text(entry))
      ? next.textEquivalent.slice(0, 100)
      : conceptTextEquivalent(nodes, (spec.edges || []).filter(plain));
  }
  accessibility.normalizedBy = accessibility.normalizedBy || TOOL;
  const prepared = hub.prepareConcept(next);
  return prepared.ok ? { diagram: next } : { reason: prepared.reason };
}

function nativeVectorFor(diagram, placements, stem) {
  const svg = typeof diagram.svgMarkup === 'string' ? diagram.svgMarkup : diagram.svg;
  const payload = migrateLegacySvgDiagram({
    svg,
    title: diagram.title,
    caption: diagram.caption,
    description: firstText(diagram.altText, diagram.description, diagram.accessibilityDescription),
  }, {
    id: diagram.id,
    origin: 'learning-library-svg-markup',
    placementIds: placements.filter((placement) => placement.diagramId === diagram.id)
      .map((placement) => placement.id || `${placement.diagramId}@${placement.sectionId}`),
    legacySource: `test_prep/${stem}_learning_library.json#diagrams/${diagram.id}`,
  });
  const prepared = hub.prepareNative(payload, `native-diagram-${slug(diagram.id)}`);
  return prepared.ok ? { payload } : { reason: prepared.reason };
}

// Text-only diagrams have no payload, so the hub shows the placement's title and
// description as the diagram's text alternative (and reads it aloud). Give it the
// diagram's own plain text: never asciiDiagram art, which screen readers garble.
const readableLine = (line) => line.replace(/\s+/g, ' ').replace(/\s*->\s*/g, ' → ').replace(/\s*=>\s*/g, ' ⇒ ').replace(/\s+\|\s+/g, '; ').trim();
function textOnlyFallback(diagram) {
  const lines = [];
  const summary = firstText(diagram.altText, diagram.accessibilityDescription, diagram.description);
  if (summary) lines.push(summary);
  if (text(diagram.textVisual)) {
    lines.push(...diagram.textVisual.split(/\r?\n/).map(readableLine).filter(Boolean));
  } else if (text(diagram.textAlternative) && diagram.textAlternative.trim() !== summary) {
    lines.push(...diagram.textAlternative.split(/\s+\|\s+/).map(readableLine).filter(Boolean));
  }
  const takeaways = (Array.isArray(diagram.keyTakeaways) ? diagram.keyTakeaways : []).map(text).filter(Boolean);
  if (takeaways.length) lines.push('Key takeaways:', ...takeaways);
  return lines.map(readableLine).filter(Boolean).join('\n');
}

function applyTextOnlyFallback(diagram, placements) {
  const description = textOnlyFallback(diagram);
  let applied = false;
  for (const placement of placements) {
    if (placement.diagramId !== diagram.id) continue;
    const ours = placement.textFallbackDerivedBy === TOOL;
    // Never override text an author put on the placement.
    if (!ours && (placement.description !== undefined || placement.learnerPurpose !== undefined)) continue;
    if (!description) continue;
    const titleIsOurs = ours ? placement.textFallbackTitle === true : placement.title === undefined;
    if (titleIsOurs && text(diagram.title)) {
      placement.title = diagram.title;
      placement.textFallbackTitle = true;
    }
    placement.description = description;
    placement.textFallbackDerivedBy = TOOL;
    applied = true;
  }
  return applied;
}

function domainLabelResolver(lib) {
  const labels = new Map();
  const weights = lib.blueprint && Array.isArray(lib.blueprint.unitWeights) ? lib.blueprint.unitWeights : [];
  for (const weight of weights) if (plain(weight) && weight.id && text(weight.label)) labels.set(String(weight.id), text(weight.label));
  for (const record of Array.isArray(lib.glossary) ? lib.glossary : []) {
    if (plain(record) && record.domainId && text(record.domain) && !labels.has(String(record.domainId))) labels.set(String(record.domainId), text(record.domain));
  }
  return (chapter) => text(chapter.domain) || labels.get(String(chapter.domainId)) || '';
}

function sectionSearchText(section) {
  const keyTerms = (Array.isArray(section.keyTerms) ? section.keyTerms : [])
    .map((entry) => (typeof entry === 'string' ? entry : plain(entry) ? firstText(entry.term, entry.label) : ''));
  const content = text(section.content) || (Array.isArray(section.contentBlocks) ? section.contentBlocks
    .map((block) => (plain(block) ? firstText(block.text, block.content) : '')).join('\n') : '');
  return normalizeWhitespace([section.heading, section.title, content, ...keyTerms]
    .filter((value) => typeof value === 'string' && value).join('\n')).toLocaleLowerCase('en-US');
}

function boundedCount(haystack, needle) {
  if (!needle) return 0;
  const escaped = needle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return Array.from(haystack.matchAll(new RegExp(`(^|[^\\p{L}\\p{N}])${escaped}(?=$|[^\\p{L}\\p{N}])`, 'gu'))).length;
}

// The term, the term without a trailing parenthetical, a short parenthetical
// abbreviation, and each side of an "X vs. Y" contrast term.
function termVariants(term) {
  const full = normalizeTerm(term);
  const variants = new Set([full]);
  const match = full.match(/^(.*?)\s*\(([^()]{1,12})\)$/);
  if (match) {
    if (match[1].trim().length >= 3) variants.add(match[1].trim());
    if (/^[\p{L}\p{N}.+&/ -]+$/u.test(match[2]) && match[2].trim().length >= 2) variants.add(match[2].trim());
  }
  const sides = full.split(/\s+vs\.?\s+/);
  if (sides.length === 2 && sides.every((side) => side.trim().length >= 3)) sides.forEach((side) => variants.add(side.trim()));
  return [...variants];
}

function normalizeGlossary(lib, stem) {
  const glossary = Array.isArray(lib.glossary) ? lib.glossary : [];
  const domainLabel = domainLabelResolver(lib);
  const sections = (Array.isArray(lib.chapters) ? lib.chapters : []).filter(plain).flatMap((chapter) => (
    (Array.isArray(chapter.sections) ? chapter.sections : []).filter(plain).map((section) => ({ chapter, section, haystack: sectionSearchText(section) }))
  ));
  const usedIds = new Set(glossary.map((record) => plain(record) && typeof record.id === 'string' ? record.id : null).filter(Boolean));
  const prefix = `${slug(stem)}-term`;
  const stats = { idsAdded: 0, linked: 0, unlinked: 0, foreignLinkage: 0 };
  glossary.forEach((record, index) => {
    if (!plain(record) || !text(record.term) || !text(record.definition)) return;
    if (typeof record.id !== 'string') {
      let id = stableId(prefix, normalizeTerm(record.term));
      if (usedIds.has(id)) id = stableId(prefix, `${normalizeTerm(record.term)}#${index + 1}`);
      if (usedIds.has(id)) throw new Error(`${stem}: cannot derive a unique glossary id for "${record.term}".`);
      usedIds.add(id);
      record.id = id;
      stats.idsAdded += 1;
    }
    if (record.linkage !== undefined && !(plain(record.linkage) && record.linkage.derivedBy === TOOL)) {
      stats.foreignLinkage += 1;
      return;
    }
    const variants = termVariants(record.term);
    const occurrences = [];
    for (const { chapter, section, haystack } of sections) {
      const count = Math.max(...variants.map((variant) => boundedCount(haystack, variant)));
      if (!count) continue;
      const entry = { chapterId: chapter.id, chapterTitle: chapter.title };
      if (chapter.domainId !== undefined && chapter.domainId !== null && chapter.domainId !== '') {
        entry.domainId = chapter.domainId;
        const label = domainLabel(chapter);
        if (label) entry.domain = label;
      }
      entry.sectionId = section.id;
      if (text(section.heading)) entry.sectionHeading = section.heading;
      entry.occurrences = count;
      occurrences.push(entry);
    }
    if (!occurrences.length) {
      if (record.linkage !== undefined) delete record.linkage;
      stats.unlinked += 1;
      return;
    }
    record.linkage = {
      method: 'case-folded-unicode-normalized-bounded-occurrence',
      derivedBy: TOOL,
      matchedForms: variants,
      occurrenceCount: occurrences.reduce((sum, entry) => sum + entry.occurrences, 0),
      chapterIds: [...new Set(occurrences.map((entry) => entry.chapterId))],
      occurrences,
    };
    stats.linked += 1;
  });
  return stats;
}

// The input minus fields this pass derived on an earlier run (each carries its
// marker), so a re-run may refresh them while authored text stays guarded.
function withoutDerivedFields(lib) {
  const copy = JSON.parse(JSON.stringify(lib));
  if (Array.isArray(copy.nativeDiagrams)) {
    copy.nativeDiagrams = copy.nativeDiagrams.filter((payload) => !(plain(payload) && payload.origin === 'learning-library-svg-markup'));
  }
  for (const diagram of Array.isArray(copy.diagrams) ? copy.diagrams : []) {
    if (plain(diagram) && plain(diagram.spec) && diagram.spec.derivedFrom === 'top-level-nodes-edges') delete diagram.spec;
  }
  for (const placement of Array.isArray(copy.diagramPlacements) ? copy.diagramPlacements : []) {
    if (!plain(placement) || placement.textFallbackDerivedBy !== TOOL) continue;
    delete placement.description;
    if (placement.textFallbackTitle === true) delete placement.title;
  }
  for (const record of Array.isArray(copy.glossary) ? copy.glossary : []) {
    if (plain(record) && plain(record.linkage) && record.linkage.derivedBy === TOOL) delete record.linkage;
  }
  return copy;
}

// Every string leaf of the original must survive at the same path with the same value.
function assertStringsPreserved(before, after, where = '') {
  if (typeof before === 'string') {
    if (after !== before) throw new Error(`Learner text changed at ${where || '/'}`);
    return;
  }
  if (Array.isArray(before)) {
    if (!Array.isArray(after) || after.length < before.length) throw new Error(`Array shrank at ${where}`);
    before.forEach((value, index) => assertStringsPreserved(value, after[index], `${where}/${index}`));
    return;
  }
  if (plain(before)) {
    if (!plain(after)) throw new Error(`Object replaced at ${where}`);
    for (const key of Object.keys(before)) assertStringsPreserved(before[key], after[key], `${where}/${key}`);
  }
}

function normalizeLibrary(lib, stem) {
  const report = { native: 0, concept: 0, alreadyRendering: 0, textOnly: [], textOnlyWithText: [], rejected: [], glossary: null };
  const diagrams = Array.isArray(lib.diagrams) ? lib.diagrams : [];
  const placements = (Array.isArray(lib.diagramPlacements) ? lib.diagramPlacements : []).filter(plain);
  const existingNative = Array.isArray(lib.nativeDiagrams) ? lib.nativeDiagrams : [];
  const foreignNative = existingNative.filter((payload) => !(plain(payload) && payload.origin === 'learning-library-svg-markup'));
  const converted = [];
  diagrams.forEach((diagram, index) => {
    const kind = classifyDiagram(diagram);
    if (kind === 'concept-v1' && hub.prepareConcept(diagram).ok) { report.alreadyRendering += 1; return; }
    if (kind === 'svg') {
      const result = nativeVectorFor(diagram, placements, stem);
      if (result.payload) { converted.push(result.payload); report.native += 1; } else report.rejected.push(`${diagram.id}: ${result.reason}`);
      return;
    }
    if (kind === 'top-level-graph' || kind === 'spec-without-format' || kind === 'concept-v1') {
      const result = normalizeConceptDiagram(diagram, kind);
      if (result.diagram) { diagrams[index] = result.diagram; report.concept += 1; } else report.rejected.push(`${diagram && diagram.id}: ${result.reason}`);
      return;
    }
    report.textOnly.push(diagram && diagram.id);
    if (plain(diagram) && applyTextOnlyFallback(diagram, placements)) report.textOnlyWithText.push(diagram.id);
  });
  if (converted.length || existingNative.length) {
    const nextNative = foreignNative.concat(converted);
    if (nextNative.length) lib.nativeDiagrams = nextNative; else delete lib.nativeDiagrams;
  }
  report.glossary = normalizeGlossary(lib, stem);
  return report;
}

function processableStems() {
  const manifest = JSON.parse(fs.readFileSync(path.join(testPrepDir, 'pack_manifest.json'), 'utf8'));
  return [...new Set((manifest.entries || [])
    .filter((entry) => plain(entry) && entry.learningLibraryUrl)
    .map((entry) => String(entry.learningLibraryUrl).split('/').pop().replace(/_learning_library\.json$/, '')))]
    .filter((stem) => !UNTOUCHED.has(stem))
    .sort();
}

function main() {
  const args = process.argv.slice(2);
  const write = args.includes('--write');
  const check = args.includes('--check');
  const packIndex = args.indexOf('--pack');
  const onlyPack = packIndex >= 0 ? args[packIndex + 1] : null;
  if (write === check) {
    console.error('Usage: apply_learning_library_format_normalization.cjs --check|--write [--pack <stem>]');
    process.exit(2);
  }
  const stems = processableStems().filter((stem) => !onlyPack || stem === onlyPack);
  if (onlyPack && !stems.length) {
    console.error(`No processable learning library for --pack ${onlyPack}.`);
    process.exit(2);
  }

  const totals = { libraries: 0, changed: 0, native: 0, concept: 0, textOnly: 0, textOnlyWithText: 0, rejected: 0, idsAdded: 0, linked: 0, unlinked: 0 };
  for (const stem of stems) {
    const fileName = `${stem}_learning_library.json`;
    const raw = fs.readFileSync(path.join(testPrepDir, fileName), 'utf8');
    const original = JSON.parse(raw);
    const lib = JSON.parse(raw);
    const report = normalizeLibrary(lib, stem);
    assertStringsPreserved(withoutDerivedFields(original), lib);
    const json = JSON.stringify(lib, null, 2) + '\n';
    const changed = json !== raw;
    totals.libraries += 1;
    totals.native += report.native;
    totals.concept += report.concept;
    totals.textOnly += report.textOnly.length;
    totals.textOnlyWithText += report.textOnlyWithText.length;
    totals.rejected += report.rejected.length;
    totals.idsAdded += report.glossary.idsAdded;
    totals.linked += report.glossary.linked;
    totals.unlinked += report.glossary.unlinked;
    if (changed) totals.changed += 1;
    if (changed || report.textOnly.length || report.rejected.length) {
      console.log(`${stem}: ${changed ? 'WOULD CHANGE' : 'unchanged'}; native vectors ${report.native}, concept diagrams ${report.concept}, ` +
        `text-only ${report.textOnly.length}, rejected ${report.rejected.length}; glossary ids added ${report.glossary.idsAdded}, ` +
        `terms linked ${report.glossary.linked}, unlinked ${report.glossary.unlinked}`);
      for (const reason of report.rejected) console.log(`  rejected ${reason}`);
    }
    if (changed && write) {
      for (const dir of [testPrepDir, deployDir]) writeGeneratedFile(path.join(dir, fileName), json, 'utf8');
    }
  }
  console.log(`${TOOL}: ${totals.libraries} libraries, ${totals.changed} ${write ? 'written' : 'would change'}; ` +
    `diagrams -> native vector ${totals.native}, concept ${totals.concept}, text-only ${totals.textOnly} (own text on placement ${totals.textOnlyWithText}), rejected ${totals.rejected}; ` +
    `glossary ids added ${totals.idsAdded}, terms linked ${totals.linked}, unlinked ${totals.unlinked}.`);
  if (check && totals.changed) process.exit(1);
}

if (require.main === module) main();

module.exports = {
  TOOL,
  UNTOUCHED,
  assertStringsPreserved,
  withoutDerivedFields,
  classifyDiagram,
  hubValidators: hub,
  normalizeLibrary,
  processableStems,
  termVariants,
};
