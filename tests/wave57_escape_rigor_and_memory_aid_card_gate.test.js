import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { execFileSync } from 'node:child_process';

const require2 = createRequire(import.meta.url);
const MODULES_DIR = resolve(process.cwd(), 'desktop/web-app/node_modules');
const React = require2(resolve(MODULES_DIR, 'react'));
const ReactDOMClient = require2(resolve(MODULES_DIR, 'react-dom/client'));
const act = React.act;
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

let ConnectedEscapeRoomQuality;
let MemoryAidReviewCard;
let TeacherHelpers;

const mountedRoots = [];

function mountEl(element) {
  const container = document.createElement('div');
  document.body.appendChild(container);
  const root = ReactDOMClient.createRoot(container);
  mountedRoots.push({ root, container });
  act(() => root.render(element));
  return container;
}

beforeAll(() => {
  window.React = React;
  globalThis.React = React;
  window.AlloModules = window.AlloModules || {};
  window.AlloLanguageContext = React.createContext({ t: (k) => k });
  window.__alloT = (k) => k;
  window.AlloIcons = window.AlloIcons || {};
  if (!window.URL.createObjectURL) window.URL.createObjectURL = () => 'blob:wave57';
  if (!window.URL.revokeObjectURL) window.URL.revokeObjectURL = () => {};

  new Function(readFileSync(resolve(process.cwd(), 'connected_escape_room_module.js'), 'utf8'))();
  ConnectedEscapeRoomQuality = window.AlloModules.ConnectedEscapeRoomQuality;

  new Function(readFileSync(resolve(process.cwd(), 'teacher_module.js'), 'utf8'))();
  MemoryAidReviewCard = window.AlloModules.MemoryAidReviewCard;
  TeacherHelpers = window.AlloModules.TeacherAdventureWritingInternals;
});

afterEach(async () => {
  vi.restoreAllMocks();
  while (mountedRoots.length) {
    const { root, container } = mountedRoots.pop();
    await act(async () => root.unmount());
    container.remove();
  }
});

const SOLAR_ROOM = {
  title: 'Solar Lab Escape',
  mission: 'Restore clean power to the science station.',
  debrief: 'Solar panels convert sunlight directly into electrical energy.',
  nodes: [
    { id: 'n1', type: 'inspect', name: 'Panel Schematic', reward: { id: 'r1', name: 'Photovoltaic Diagram', text: 'Sunlight knocks electrons loose.' } },
    { id: 'n2', type: 'configure', name: 'Inverter Console', objective: 'Convert DC to AC', explanation: 'Inverters change direct current into alternating current for classroom outlets.', sourceQuote: 'Photovoltaic cells generate direct current that an inverter converts to alternating current.', reward: { id: 'r2', name: 'Grid Calibration Key', text: 'AC power stabilized.' } }
  ]
};

describe('Wave 57A: Connected Escape Room Reflection Non-Effort, Verbatim Copy & Portfolio Notices', () => {
  it('catches non-effort filler even with connectives and blocks unquoted verbatim room copy-paste while allowing quoted evidence', () => {
    const filler = ConnectedEscapeRoomQuality.auditEscapeReflectionEvidence('idk because asdf', SOLAR_ROOM);
    expect(filler.isNonEffort).toBe(true);
    expect(filler.meetsTwoDiscoveryGoal).toBe(false);
    expect(filler.hasTransferOrReasoning).toBe(false);
    expect(filler.band).toBe('not_yet');
    expect(filler.capsApplied).toContain('non_effort_cap');

    const copiedText = 'Solar panels convert sunlight directly into electrical energy. Photovoltaic cells generate direct current that an inverter converts to alternating current. Inverters change direct current into alternating current for classroom outlets.';
    const copied = ConnectedEscapeRoomQuality.auditEscapeReflectionEvidence(copiedText, SOLAR_ROOM);
    expect(copied.isNonEffort).toBe(false);
    expect(copied.verbatimCopyWarning).toBe(true);
    expect(copied.meetsTwoDiscoveryGoal).toBe(false);
    expect(copied.hasTransferOrReasoning).toBe(false);
    expect(copied.band).toBe('developing');
    expect(copied.capsApplied).toContain('verbatim_source_copy_cap');

    // Quoted excerpt + own-words explanation is protected
    const quotedGood = ConnectedEscapeRoomQuality.auditEscapeReflectionEvidence(
      'Using the Photovoltaic Diagram and Grid Calibration Key, "Photovoltaic cells generate direct current that an inverter converts to alternating current" worked together because homes need AC power. For example, rooftop panels use an inverter box too.',
      SOLAR_ROOM
    );
    expect(quotedGood.verbatimCopyWarning).toBe(false);
    expect(quotedGood.meetsTwoDiscoveryGoal).toBe(true);
    expect(quotedGood.hasTransferOrReasoning).toBe(true);
    expect(quotedGood.band).toBe('proficient');

    // Non-Latin ELL text is never misclassified as non-effort
    const ell = ConnectedEscapeRoomQuality.auditEscapeReflectionEvidence('太阳能电池板把阳光变成电能', SOLAR_ROOM);
    expect(ell.isNonEffort).toBe(false);
  });

  it('includes Originality Notice in exported Escape Room Debrief Portfolio HTML when verbatimCopyWarning fires', () => {
    const copiedText = 'Solar panels convert sunlight directly into electrical energy. Photovoltaic cells generate direct current that an inverter converts to alternating current. Inverters change direct current into alternating current for classroom outlets.';
    const html = ConnectedEscapeRoomQuality.buildEscapeDebriefPortfolioHtml({
      studentName: 'Sam',
      room: SOLAR_ROOM,
      progress: { solved: { n1: true, n2: true }, hints: { n2: 0 }, attempts: { n2: 1 } },
      reflectionText: copiedText
    });
    expect(html).toContain('Content-Security-Policy');
    expect(html).toContain("default-src 'none'");
    expect(html).toContain('Originality Notice');
  });
});

describe('Wave 57B: Teacher Dashboard MemoryAidReviewCard, Grade Override & Student Master Portfolio', () => {
  const MEMORY_AID_ITEM = {
    id: 'ma-item-1',
    type: 'memory-aid',
    title: 'Taxonomy & Plate Tectonics Memory Aids',
    data: {
      title: 'Taxonomy & Plate Tectonics Memory Aids',
      cards: [
        {
          id: 'c1',
          target: 'Taxonomic Ranks',
          type: 'acronym-acrostic',
          essentialFacts: ['Kingdom, Phylum, Class, Order, Family, Genus, Species'],
          studentDraft: 'KPCOFGS',
          studentReasoning: 'First letters match Kingdom down to Species.',
          feedback: {
            status: 'aligned',
            strength: 'Accurate 7-letter acronym.',
            accuracyCheck: 'All 7 taxonomic ranks preserved in order.',
            nextStep: 'Add a fun sentence.'
          }
        },
        {
          id: 'c2',
          target: 'Plate Tectonics',
          type: 'analogy-pattern',
          essentialFacts: ['Lithospheric plates move across the ductile asthenosphere.'],
          studentDraft: 'Plate tectonics explains how lithospheric plates move across the ductile asthenosphere causing earthquakes.',
          studentReasoning: '',
          feedback: {
            status: 'needs-check',
            verbatimCopyWarning: true,
            capsApplied: ['verbatim_source_copy_cap'],
            strength: 'Includes key terms.',
            accuracyCheck: 'Copied source phrasing without a retrieval cue.',
            nextStep: 'Create an analogy in your own words.'
          }
        }
      ]
    }
  };

  it('renders MemoryAidReviewCard with alignment/originality badges, integrity callout, override save, and CSP HTML export', () => {
    const blobs = [];
    const RealBlob = window.Blob;
    vi.spyOn(window, 'Blob').mockImplementation(function (parts, opts) {
      blobs.push(Array.isArray(parts) ? parts.join('') : String(parts));
      return new RealBlob(parts, opts);
    });

    const onSaveOverride = vi.fn();
    const container = mountEl(React.createElement(MemoryAidReviewCard, {
      item: MEMORY_AID_ITEM,
      studentName: '<script>xss()</script>Taylor',
      studentId: 'stu-taylor',
      teacherOverride: null,
      onSaveOverride,
      addToast: vi.fn()
    }));

    const card = container.querySelector('[data-testid="teacher-memory-aid-review"]');
    expect(card).not.toBeNull();
    expect(card.textContent).toContain('Drafted: 2/2');
    expect(card.textContent).toContain('Aligned: 1');
    expect(container.querySelector('[data-testid="teacher-memory-aid-needscheck-badge"]')?.textContent).toContain('Needs check: 1');
    expect(container.querySelector('[data-testid="teacher-memory-aid-verbatim-badge"]')?.textContent).toContain('Verbatim copy: 1');
    expect(container.querySelector('[data-testid="teacher-memory-aid-card-verbatim-1"]')).not.toBeNull();
    expect(container.querySelector('[data-testid="teacher-memory-aid-integrity-callout"]')?.textContent).toContain('verbatim copy-paste');

    // Save Teacher Grade Override
    act(() => { container.querySelector('[data-testid="teacher-memory-aid-override-toggle"]').click(); });
    const scoreInput = container.querySelector('[data-testid="teacher-memory-aid-override-score"]');
    act(() => {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
      setter.call(scoreInput, '3/4 Developing');
      scoreInput.dispatchEvent(new Event('input', { bubbles: true }));
    });
    act(() => {
      container.querySelector('[data-testid="teacher-memory-aid-override-form"]').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    });
    expect(onSaveOverride).toHaveBeenCalledWith('stu-taylor', 'ma-item-1', { score: '3/4 Developing', note: '' });

    // Export CSP HTML
    act(() => { container.querySelector('[data-testid="teacher-memory-aid-export-html"]').click(); });
    expect(blobs[0]).toContain("default-src 'none'");
    expect(blobs[0]).not.toContain('<script>xss()');
    expect(blobs[0]).toContain('Originality &amp; Fidelity Notice');
    expect(blobs[0]).toContain('KPCOFGS');
  });

  it('summarizes Memory Aid submissions and integrity alerts inside Student Master Portfolio HTML', () => {
    const html = TeacherHelpers.buildStudentMasterPortfolioHtml({
      id: 'stu-taylor',
      studentNickname: 'Taylor',
      history: [MEMORY_AID_ITEM],
      responses: {}
    });
    expect(html).toContain('Memory Aid Studio');
    expect(html).toContain('Drafted 2/2');
    expect(html).toContain('1 aligned');
    expect(html).toContain('Memory Aid verbatim copy');
  });
});

describe('Wave 57C: 64-Item, 15-Surface Grading Calibration Benchmark', () => {
  it('passes all deterministic checks across all 64 items including escape_reflection', () => {
    const out = execFileSync(process.execPath, [resolve(process.cwd(), 'dev-tools/grade_calibration_benchmark.cjs'), '--offline', '--json'], {
      encoding: 'utf8'
    });
    const parsed = JSON.parse(out);
    expect(parsed.summary.itemCount).toBeGreaterThanOrEqual(64);
    expect(parsed.summary.deterministicPassed).toBe(parsed.summary.deterministicTotal);
    const escRows = parsed.rows.filter(r => r.surface === 'escape_reflection');
    expect(escRows).toHaveLength(4);
    escRows.forEach(r => {
      expect(r.deterministicFailures).toEqual([]);
      expect(r.predictedBand).toBe(r.teacherBand);
    });
  });
});
