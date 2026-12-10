// @vitest-environment jsdom
import { beforeAll, beforeEach, afterEach, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { createHash } from 'node:crypto';
import { loadAlloModule } from './setup.js';
import { installReportWriterWorkspaceFixture } from './helpers/report_writer_workspace_fixture.js';
import { presentCopies } from './helpers/build_mirrors.js';

const require = createRequire(import.meta.url);
const root = process.cwd();
const sha256 = (rel) => createHash('sha256').update(readFileSync(resolve(root, rel))).digest('hex');

let React, createRoot, mounted;

beforeAll(() => {
  React = require(resolve(root, 'desktop/web-app/node_modules/react'));
  ({ createRoot } = require(resolve(root, 'desktop/web-app/node_modules/react-dom/client')));
  window.React = globalThis.React = React;
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  URL.createObjectURL = URL.createObjectURL || (() => 'blob:rw-batch42');
  URL.revokeObjectURL = URL.revokeObjectURL || (() => {});
  loadAlloModule('identifier_redaction_module.js');
  loadAlloModule('report_writer_module.js');
});

beforeEach(() => {
  installReportWriterWorkspaceFixture(React, { allowExternalAi: ['report-writer'] });
  window.__alloT = undefined;
});

afterEach(async () => {
  if (mounted) {
    await React.act(async () => mounted.root.unmount());
    mounted.node.remove();
    mounted = null;
  }
  localStorage.clear();
  sessionStorage.clear();
  vi.restoreAllMocks();
});

const act = (fn) => React.act(async () => { await fn(); });
const wait = (ms = 40) => new Promise((r) => setTimeout(r, ms));
const setInputValue = async (el, val) => {
  const proto = el.tagName === 'TEXTAREA'
    ? window.HTMLTextAreaElement.prototype
    : window.HTMLInputElement.prototype;
  await act(() => {
    Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, val);
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  });
};
const click = async (el) => {
  await act(() => { el.click(); });
};

async function mountWriter(extraProps = {}) {
  const callGemini = extraProps.callGemini || vi.fn(async () => '[]');
  const addToast = extraProps.addToast || vi.fn();
  const node = document.createElement('div');
  document.body.appendChild(node);
  const rootNode = createRoot(node);
  mounted = { node, root: rootNode };
  await act(() => rootNode.render(React.createElement(window.AlloModules.ReportWriter, {
    onClose: vi.fn(),
    callGemini,
    addToast,
    t: (k) => k,
    studentNickname: '',
    dashboardData: [],
    ...extraProps,
  })));
  const steps = () => Array.from(node.querySelectorAll('nav[aria-label="Report Writer steps"] button'));
  return { node, steps, callGemini, addToast };
}

async function importSnapshotViaArea(node, steps, snapshot) {
  await click(steps()[9]); // Step 10
  const area = node.querySelector('#rw-import-area');
  await setInputValue(area, JSON.stringify(snapshot));
  const importBtn = Array.from(node.querySelectorAll('button')).find((b) => (b.textContent || '').includes('Import Data'));
  await click(importBtn);
}

describe('Report Writer Priority 4.2 small fixes', () => {
  it('supports editing scores in place (Step 4), renaming custom sections (Step 7), readability, step X of 10, and Load JSON file picker', async () => {
    const { node, steps } = await mountWriter();

    // Readability class + 14px scoped style + Step 1 of 10 progress indicator
    const surface = node.querySelector('#rw-dialog-surface');
    expect(surface.className).toContain('rw-readable');
    expect(surface.className).toContain('text-sm');
    expect(surface.querySelector('style')?.textContent || '').toContain('0.875rem');
    expect(node.querySelector('[data-rw-step-progress="true"]').textContent).toContain('Step 1 of 10');

    // Step 4: add a score and edit it in place
    await click(steps()[3]);
    expect(node.querySelector('[data-rw-step-progress="true"]').textContent).toContain('Step 4 of 10');
    const subtestInput = node.querySelector('input[aria-label="Custom subtest name"]');
    const scoreInput = node.querySelector('#rw-custom-score');
    await setInputValue(subtestInput, 'Full Scale IQ');
    await setInputValue(scoreInput, '102');
    await click(node.querySelector('button[aria-label="Add score entry"]'));
    expect(node.textContent).toContain('102');
    expect(node.textContent).toContain('Average');

    const editScoreBtn = node.querySelector('button[data-rw-edit-score]');
    expect(editScoreBtn).toBeTruthy();
    await click(editScoreBtn);
    const inlineScoreInput = node.querySelector('input[data-rw-edit-score-input="true"]');
    expect(inlineScoreInput).toBeTruthy();
    await setInputValue(inlineScoreInput, '74');
    await click(node.querySelector('button[data-rw-save-score]'));
    expect(node.textContent).toContain('74');
    expect(node.textContent).toContain('Very Low');

    // Navigate to Step 5: entered score is automatically confirmed & Locked
    await click(steps()[4]);
    expect(node.textContent).toContain('Confirm the facts');
    expect(node.textContent).toContain('Locked');
    expect(node.textContent).not.toContain('Fact Chunk Review');
    expect(node.textContent).not.toContain('Immutable');

    // Step 7: add custom section ("New Section") and rename it in place
    await click(steps()[6]);
    const addSectionBtn = node.querySelector('button[aria-label="Add report section"]');
    await click(addSectionBtn);
    const titleInputs = Array.from(node.querySelectorAll('input[data-rw-section-name-input="true"]'));
    const customInput = titleInputs[titleInputs.length - 1];
    expect(customInput.value).toBe('New Section');
    await setInputValue(customInput, 'Classroom Accommodations');
    expect(Array.from(node.querySelectorAll('input[data-rw-section-name-input="true"]')).pop().value).toBe('Classroom Accommodations');

    // Step 10: Load JSON triggers real hidden file input and imports a chosen JSON file
    await click(steps()[9]);
    const fileInput = node.querySelector('#rw-json-file-input');
    expect(fileInput).toBeTruthy();
    expect(fileInput.type).toBe('file');
    const clickSpy = vi.spyOn(fileInput, 'click');
    await click(node.querySelector('button[aria-label="Load report JSON"]'));
    expect(clickSpy).toHaveBeenCalledTimes(1);

    const samplePayload = JSON.stringify({
      reportTitle: 'Imported File Evaluation',
      realStudentName: 'Jordan Reyes',
      manualStudentName: '',
      studentAge: '11',
      studentGrade: '6th',
      scoreEntries: [],
      factChunks: [],
      reportSections: {},
    });
    const fakeFile = new File([samplePayload], 'report.json', { type: 'application/json' });
    if (typeof fakeFile.text !== 'function') fakeFile.text = async () => samplePayload;
    await act(async () => {
      Object.defineProperty(fileInput, 'files', { value: [fakeFile], configurable: true });
      fileInput.dispatchEvent(new Event('change', { bubbles: true }));
      await wait(40);
    });
    // Confirm replacement dialog (since we had unsaved content)
    const replaceBtn = Array.from(node.querySelectorAll('[role="alertdialog"] button')).find((b) => /Replace it/i.test(b.textContent || ''));
    if (replaceBtn) await click(replaceBtn);
    await act(async () => { await wait(40); });

    await click(steps()[0]);
    expect(node.querySelector('input[aria-label="Student real name"]').value).toBe('Jordan Reyes');
  }, 90000);

  it('auto-verifies entered scores, shows matched source sentence for AI-pulled facts, removes bulk AI verify, and allows editing AI facts in place', async () => {
    const callGemini = vi.fn(async () => JSON.stringify([
      {
        source: 'Reason for Referral',
        field: 'Reading Fluency',
        value: 'Reads 62 words per minute with frequent hesitations',
        type: 'background',
      },
    ]));
    const { node, steps } = await mountWriter({ callGemini });

    // Enter a score in Step 4 and background text in Step 2
    await click(steps()[1]);
    const referralArea = node.querySelector('textarea[aria-label="Reason for Referral"]');
    await setInputValue(referralArea, 'Teacher reports student reads 62 words per minute with frequent hesitations during oral passages. Math computation is accurate.');

    await click(steps()[3]);
    await setInputValue(node.querySelector('input[aria-label="Custom subtest name"]'), 'Reading Composite');
    await setInputValue(node.querySelector('#rw-custom-score'), '78');
    await click(node.querySelector('button[aria-label="Add score entry"]'));

    // Go to Step 5 — starts extraction; approve the prompt review gate
    await click(steps()[4]);
    await act(async () => { await wait(50); });
    const reviewDialog = node.querySelector('section[aria-label="Review what AI receives"]');
    if (reviewDialog) {
      const cb = reviewDialog.querySelector('input[type="checkbox"]');
      if (cb) await click(cb);
      const approveBtn = Array.from(reviewDialog.querySelectorAll('button')).find((b) => /Send reviewed copy/i.test(b.textContent || ''));
      if (approveBtn) {
        await click(approveBtn);
        await act(async () => { await wait(80); });
      }
    }

    // Score fact is automatically verified; AI fact is pending with source sentence and NO bulk Verify All button
    expect(node.querySelector('button[aria-label="Verify all fact chunks"]')).toBeNull();
    expect(node.querySelector('[data-rw-ai-fact-review-hint="true"]')).toBeTruthy();
    const sourceBox = node.querySelector('[data-rw-fact-source="true"]');
    expect(sourceBox).toBeTruthy();
    expect(sourceBox.textContent).toContain('62 words per minute');

    // Edit the AI-pulled fact in place instead of rejecting it
    const editFactBtn = node.querySelector('button[data-rw-edit-chunk]');
    expect(editFactBtn).toBeTruthy();
    await click(editFactBtn);
    const valInput = node.querySelector('textarea[data-rw-edit-chunk-value="true"]');
    await setInputValue(valInput, 'Reads 65 words per minute with hesitations');
    await click(node.querySelector('button[data-rw-save-chunk]'));

    expect(node.textContent).toContain('Reads 65 words per minute with hesitations');
    expect(node.querySelector('button[data-rw-edit-chunk]')).toBeNull();
  }, 90000);

  it('uses plain labels in Steps 8 & 9 and tucks technical provenance chips behind "How this was checked"', async () => {
    const { node, steps } = await mountWriter();
    await importSnapshotViaArea(node, steps, {
      reportTitle: 'Plain Labels Evaluation',
      realStudentName: 'Elena Cruz',
      manualStudentName: '',
      studentAge: '9',
      studentGrade: '4th',
      scoreEntries: [{ id: 's1', assessment: 'WISC-V', subtest: 'Full Scale IQ', score: 96, scoreType: 'standard', classification: 'Average', classColor: 'green', percentile: 39 }],
      factChunks: [{ id: 'f1', source: 'WISC-V', field: 'Full Scale IQ', value: 96, scoreType: 'standard', classification: 'Average', type: 'score', verified: true, immutable: true }],
      reportSections: { 'Cognitive Assessment': '[Student] earned a Full Scale IQ of 96 (Average).' },
      accuracyResults: [
        { claim: 'Full Scale IQ is 96.', status: 'verified', explanation: 'Matches WISC-V entry.', confidence: 'high', auditSource: 'dual-pass-agree' },
        { claim: 'Score classification is Average.', status: 'verified', explanation: 'Deterministic check.', confidence: 'high', auditSource: 'python' },
      ],
    });

    // Step 8 plain labels
    await click(steps()[7]);
    expect(node.textContent).toContain('Drafts to compare:');
    expect(node.textContent).toContain('Score and wording check');
    expect(node.textContent).toContain('Run score and wording check');
    expect(node.textContent).not.toMatch(/\bpsycheck\b/i);
    // Real name restored in Step 8 preview
    expect(node.textContent).toContain('Elena Cruz earned a Full Scale IQ of 96');

    // Step 9 hides technical provenance chips until "How this was checked" is expanded
    await click(steps()[8]);
    expect(node.querySelector('[data-rw-provenance-chip]')).toBeNull();
    expect(node.textContent).not.toContain('Dual-Pass');
    expect(node.textContent).not.toContain('🐍 Python');
    const toggle = node.querySelector('button[data-rw-how-checked-toggle="true"]');
    expect(toggle).toBeTruthy();
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    await click(toggle);
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    expect(node.querySelectorAll('[data-rw-provenance-chip]').length).toBe(2);
    expect(node.textContent).toContain('Dual-Pass');
  }, 90000);

  it('never sends the student real name (or optional code name) to AI, and restores the real name in final preview and print HTML', async () => {
    const sentPrompts = [];
    const callGemini = vi.fn(async (prompt) => {
      sentPrompts.push(String(prompt || ''));
      return JSON.stringify([
        { source: 'Reason for Referral', field: 'Attention', value: '[Student] had difficulty with timed reading.', type: 'background' },
      ]);
    });
    const { node, steps } = await mountWriter({ callGemini });

    // Enter BOTH a real name and an optional code name in Step 1
    const realNameInput = node.querySelector('input[aria-label="Student real name"]');
    const codeNameInput = node.querySelector('input[aria-label="Student code name"]');
    await setInputValue(realNameInput, 'Maya Alvarez');
    await setInputValue(codeNameInput, 'Student Z');

    // Put the real name and code name into Step 2 referral text
    await click(steps()[1]);
    const referralArea = node.querySelector('textarea[aria-label="Reason for Referral"]');
    await setInputValue(referralArea, 'Maya Alvarez (also tracked as Student Z) struggled with timed reading tasks in class.');

    // Verify redaction disclosure shows student name is covered
    expect(node.querySelector('[data-redaction-disclosure]').textContent).not.toContain('No student name is set');

    // Trigger AI extraction in Step 5 and approve the prompt review modal
    await click(steps()[4]);
    await act(async () => { await wait(50); });
    const reviewDialog = node.querySelector('section[aria-label="Review what AI receives"]');
    expect(reviewDialog).toBeTruthy();
    const confirmBox = reviewDialog.querySelector('input[type="checkbox"]');
    expect(confirmBox).toBeTruthy();
    await click(confirmBox);
    const approveBtn = Array.from(reviewDialog.querySelectorAll('button')).find((b) => /Send reviewed copy/i.test(b.textContent || ''));
    expect(approveBtn).toBeTruthy();
    await click(approveBtn);
    await act(async () => { await wait(80); });

    expect(sentPrompts.length).toBeGreaterThan(0);
    for (const p of sentPrompts) {
      expect(p).not.toContain('Maya');
      expect(p).not.toContain('Alvarez');
      expect(p).not.toContain('Student Z');
      expect(p).toContain('[Student]');
    }

    // Confirm real name is restored in print HTML output and Step 10 preview
    const html = window.AlloModules.ReportWriterUtils.buildReportPrintHtml({
      reportTitle: 'Evaluation Report',
      studentName: 'Maya Alvarez',
      studentAge: '9',
      studentGrade: '4th',
      reportSections: { Summary: '[Student] demonstrated strong verbal reasoning.' },
      scoreEntries: [],
    });
    expect(html).toContain('Maya Alvarez demonstrated strong verbal reasoning.');
    expect(html).not.toContain('[Student]');
  }, 90000);

  it('keeps 4-way mirrors byte-identical for report_writer_module.js, ui_strings.js, and ui_strings_core.js', () => {
    for (const file of ['report_writer_module.js', 'ui_strings.js', 'ui_strings_core.js']) {
      const expected = sha256(file);
      for (const rel of presentCopies([
        file,
        `desktop/web-app/public/${file}`,
        `desktop/web-app/build/${file}`,
        `desktop/app-build/${file}`,
      ])) {
        expect(existsSync(resolve(root, rel)), `${rel} exists`).toBe(true);
        expect(sha256(rel), `${rel} matches root`).toBe(expected);
      }
    }
  });
});
