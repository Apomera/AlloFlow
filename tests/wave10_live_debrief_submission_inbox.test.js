import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
const md = resolve(process.cwd(), 'desktop/web-app/node_modules');

let React;
let ReactDOMClient;
let act;
let liveApi;
let inboxApi;
let root;
let host;

const tick = () => new Promise(r => setTimeout(r, 15));
const readBlobText = blob => new Promise((res, rej) => {
  const reader = new FileReader();
  reader.onload = () => res(String(reader.result || ''));
  reader.onerror = () => rej(reader.error || new Error('FileReader failed'));
  reader.readAsText(blob);
});

beforeAll(() => {
  React = require(resolve(md, 'react'));
  ReactDOMClient = require(resolve(md, 'react-dom/client'));
  ({ act } = require(resolve(md, 'react-dom/test-utils')));
  global.React = window.React = React;
  global.ReactDOM = window.ReactDOM = require(resolve(md, 'react-dom'));
  global.IS_REACT_ACT_ENVIRONMENT = true;

  delete window.AlloModules;
  loadAlloModule('view_live_lesson_run_module.js');
  loadAlloModule('view_submission_inbox_module.js');
  liveApi = window.AlloModules.LiveLessonRun;
  inboxApi = window.AlloModules.SubmissionInbox;
});

afterEach(() => {
  if (root) {
    act(() => root.unmount());
    root = null;
  }
  if (host) {
    host.remove();
    host = null;
  }
  localStorage.clear();
  vi.restoreAllMocks();
});

describe('Wave 10: Live Lesson privacy-safe Class Debrief export', () => {
  const sampleSnapshots = [
    {
      activityId: 'act-feedback-1',
      family: 'polling',
      kind: 'feedback_response',
      phase: 'review',
      audienceUids: ['SECRET_UID_111', 'SECRET_UID_222', 'SECRET_UID_333'],
      participantStatus: {
        SECRET_UID_111: 'revised',
        SECRET_UID_222: 'submitted',
        SECRET_UID_333: 'waiting',
      },
      counts: { feedbackSent: 2, approved: 1, hidden: 0 },
      updatedAt: 500,
    },
    {
      activityId: 'act-rating-2',
      family: 'polling',
      kind: 'rating',
      phase: 'closed',
      audienceUids: ['SECRET_UID_444', 'SECRET_UID_555'],
      participantStatus: {
        SECRET_UID_444: 'submitted',
        SECRET_UID_555: 'submitted',
      },
      updatedAt: 400,
    },
  ];

  it('builds strict-CSP, XSS-safe offline HTML and plain text with zero student PII or UIDs', () => {
    const derived = liveApi.buildLiveClassDebrief({ activitySnapshots: sampleSnapshots }, 10);
    // Attach adversarial extra fields simulating accidental leakage inputs
    const augmented = derived.map(item => ({
      ...item,
      studentName: 'LEAK_STUDENT_NAME_JORDAN',
      prompt: 'LEAK_PROMPT_TEXT',
      response: 'LEAK_STUDENT_ANSWER',
      score: 42,
      drawing: 'LEAK_SKETCH_DATA',
    }));
    const xssUnit = 'Water Cycle <script>alert("xss")</script> & More';

    const html = liveApi.buildLiveClassDebriefHtml(augmented, {
      unitLabel: xssUnit,
      stepCount: 5,
      exportedAt: '2026-12-03',
    });
    const text = liveApi.buildLiveClassDebriefText(augmented, {
      unitLabel: xssUnit,
      stepCount: 5,
      exportedAt: '2026-12-03',
    });

    // Strict zero-script CSP
    expect(html).toContain(
      "content=\"default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'; object-src 'none';\""
    );
    expect(html).toContain('<meta name="referrer" content="no-referrer">');
    expect(html).not.toMatch(/<script\b/i);
    expect(html).not.toMatch(/\bonclick\s*=/i);

    // XSS escaping
    expect(html).toContain('Water Cycle &lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt; &amp; More');

    // Privacy invariant: ZERO UIDs, student names, prompts, answers, or drawings
    const forbidden = [
      'SECRET_UID_111',
      'SECRET_UID_222',
      'SECRET_UID_333',
      'SECRET_UID_444',
      'SECRET_UID_555',
      'LEAK_STUDENT_NAME_JORDAN',
      'LEAK_PROMPT_TEXT',
      'LEAK_STUDENT_ANSWER',
      'LEAK_SKETCH_DATA',
      'act-feedback-1',
    ];
    for (const secret of forbidden) {
      expect(html).not.toContain(secret);
      expect(text).not.toContain(secret);
    }

    // Contains accurate aggregate status metadata & planning space
    expect(html).toContain('Awaiting Review');
    expect(html).toContain('Follow-Up Opportunities');
    expect(html).toContain('Ready to Advance');
    expect(html).toContain('Next-Lesson Planning Notes');
    expect(text).toContain('Status metadata only');
    expect(text).toContain('Participation follow-up');
    expect(text).toContain('Ready to advance');
  });

  it('wires Save Debrief HTML and Copy Debrief buttons inside the mounted Class debrief panel', async () => {
    const blobs = [];
    const origCreateObjectURL = URL.createObjectURL;
    const origRevokeObjectURL = URL.revokeObjectURL;
    URL.createObjectURL = vi.fn(blob => {
      blobs.push(blob);
      return 'blob:debrief-test';
    });
    URL.revokeObjectURL = vi.fn();

    const writeText = vi.fn().mockResolvedValue(undefined);
    const origClipboard = navigator.clipboard;
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    });

    try {
      host = document.createElement('div');
      document.body.appendChild(host);
      root = ReactDOMClient.createRoot(host);
      await act(async () => {
        root.render(React.createElement(liveApi.LiveLessonRunPanel, {
          history: [{ id: 'step-1', type: 'simplified', title: 'Water Cycle Reading' }],
          getStudentSafeResources: items => items,
          currentItemId: 'step-1',
          currentResourceId: 'step-1',
          activeUnitLabel: 'Ecosystems Unit',
          roster: {
            SECRET_UID_111: { name: 'Ana Secret' },
            SECRET_UID_222: { name: 'Bo Secret' },
            SECRET_UID_333: { name: 'Cam Secret' },
          },
          activitySnapshots: sampleSnapshots,
          getTitle: item => item.title,
          getIcon: () => null,
          onOpenResource: vi.fn(),
          onSendToStudents: vi.fn(),
          t: () => undefined,
        }));
      });

      const debriefEl = host.querySelector('[data-live-class-debrief="derived-status-only"]');
      expect(debriefEl).toBeTruthy();

      const downloadBtn = debriefEl.querySelector('[data-live-debrief-download-html="true"]');
      const copyBtn = debriefEl.querySelector('[data-live-debrief-copy="true"]');
      expect(downloadBtn).toBeTruthy();
      expect(copyBtn).toBeTruthy();

      await act(async () => {
        downloadBtn.click();
        await Promise.resolve();
      });

      expect(URL.createObjectURL).toHaveBeenCalledTimes(1);
      expect(blobs.length).toBe(1);
      const htmlOut = await readBlobText(blobs[0]);
      expect(htmlOut).toContain('Ecosystems Unit');
      expect(htmlOut).not.toContain('SECRET_UID_111');
      expect(htmlOut).not.toContain('Ana Secret');
      expect(debriefEl.textContent).toContain('Saved privacy-safe class debrief HTML.');

      await act(async () => {
        copyBtn.click();
        await Promise.resolve();
      });

      expect(writeText).toHaveBeenCalledTimes(1);
      const copied = writeText.mock.calls[0][0];
      expect(copied).toContain('Ecosystems Unit');
      expect(copied).not.toContain('SECRET_UID_333');
      expect(copied).not.toContain('Cam Secret');
      expect(debriefEl.textContent).toContain('Copied privacy-safe class debrief summary.');
    } finally {
      URL.createObjectURL = origCreateObjectURL;
      URL.revokeObjectURL = origRevokeObjectURL;
      Object.defineProperty(navigator, 'clipboard', {
        configurable: true,
        value: origClipboard,
      });
    }
  });
});

describe('Wave 10: Offline Submission Inbox gradebook search, queue triage filters, and CSP HTML summary', () => {
  const sampleEntries = [
    {
      nickname: 'Maya <img src=x onerror=alert(1)>',
      className: 'Period 1 Science',
      docTitle: 'Cells & Diffusion',
      gradedAt: '2026-12-01T14:00:00.000Z',
      grades: { q1: { score: 92, status: 'correct' }, q2: { score: 88, status: 'correct' } },
      review: { state: 'reviewed' },
    },
    {
      nickname: 'Devon',
      className: 'Period 1 Science',
      docTitle: 'Cells & Diffusion',
      gradedAt: '2026-12-02T14:00:00.000Z',
      grades: { q1: { score: 58, status: 'partial' } },
      review: { state: 'pending' },
    },
    {
      nickname: 'Elena',
      className: 'Period 2 Humanities',
      docTitle: 'Primary Source DBQ',
      gradedAt: '2026-12-03T14:00:00.000Z',
      grades: { q1: { score: 78, status: 'correct' } },
      review: { state: 'reviewed' },
    },
  ];

  it('builds strict-CSP, XSS-safe printable Gradebook Summary HTML for both submission and student views', () => {
    const subHtml = inboxApi._meta.buildGradebookSummaryHtml(sampleEntries, {
      classFilter: 'Period 1 <Science>',
      searchQuery: 'Cells',
      groupBy: 'submission',
      exportedAt: '2026-12-03',
    });

    expect(subHtml).toContain(
      "content=\"default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'; object-src 'none';\""
    );
    expect(subHtml).toContain('<meta name="referrer" content="no-referrer">');
    expect(subHtml).not.toMatch(/<script\b/i);
    expect(subHtml).not.toMatch(/\bonclick\s*=/i);
    expect(subHtml).toContain('Maya &lt;img src=x onerror=alert(1)&gt;');
    expect(subHtml).toContain('Period 1 &lt;Science&gt;');
    expect(subHtml).toContain('90/100');
    expect(subHtml).toContain('58/100');
    expect(subHtml).toContain('Human reviewed');
    expect(subHtml).toContain('Pending review');
    expect(subHtml).toContain('2 / 3');

    const studentHtml = inboxApi._meta.buildGradebookSummaryHtml(sampleEntries, {
      groupBy: 'student',
      exportedAt: '2026-12-03',
    });
    expect(studentHtml).toMatch(/Average score|Avg of Avgs/);
    expect(studentHtml).toContain('Needs support');
    expect(studentHtml).toContain('On track');
  });

  it('supports saved gradebook search, printable HTML export, and expanded queue triage filters in mounted SubmissionInbox', async () => {
    localStorage.setItem('alloflow_offline_grades', JSON.stringify({
      'p1|Maya|Cells': sampleEntries[0],
      'p1|Devon|Cells': sampleEntries[1],
      'p2|Elena|DBQ': sampleEntries[2],
    }));

    const blobs = [];
    const origCreateObjectURL = URL.createObjectURL;
    const origRevokeObjectURL = URL.revokeObjectURL;
    URL.createObjectURL = vi.fn(blob => {
      blobs.push(blob);
      return 'blob:gradebook-summary';
    });
    URL.revokeObjectURL = vi.fn();

    const addToast = vi.fn();
    try {
      host = document.createElement('div');
      document.body.appendChild(host);
      root = ReactDOMClient.createRoot(host);
      await act(async () => {
        root.render(React.createElement(inboxApi.SubmissionInbox, {
          isOpen: true,
          onClose: vi.fn(),
          rosterKey: { classId: 'c1', students: { Devon: {} } },
          t: (k, fb) => fb || k,
          addToast,
        }));
        await tick();
      });

      const dialog = host.querySelector('[role="dialog"]');
      expect(dialog).toBeTruthy();

      // Open Gradebook panel
      const gbToggle = Array.from(dialog.querySelectorAll('button'))
        .find(b => b.textContent.includes('Gradebook'));
      await act(async () => {
        gbToggle.click();
      });

      const gbSearch = dialog.querySelector('[data-si-gradebook-search="true"]');
      expect(gbSearch).toBeTruthy();

      // Filter saved gradebook to "Devon"
      const setNativeValue = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
      await act(async () => {
        setNativeValue.call(gbSearch, 'Devon');
        gbSearch.dispatchEvent(new Event('input', { bubbles: true }));
      });

      const gbCount = dialog.querySelector('[data-si-gradebook-filter-count="true"]');
      expect(gbCount?.textContent).toContain('1 of 3 saved grades');

      const gbTable = dialog.querySelector('[aria-label="Saved gradebook table"]');
      expect(gbTable.textContent).toContain('Devon');
      expect(gbTable.textContent).not.toContain('Elena');

      // Download Summary HTML for the filtered gradebook view
      const summaryHtmlBtn = dialog.querySelector('[data-si-export-gradebook-html="true"]');
      expect(summaryHtmlBtn).toBeTruthy();
      await act(async () => {
        summaryHtmlBtn.click();
        await Promise.resolve();
      });
      expect(blobs.length).toBe(1);
      const gbHtml = await readBlobText(blobs[0]);
      expect(gbHtml).toContain('Devon');
      expect(gbHtml).not.toContain('Elena');
      expect(gbHtml).toContain("default-src 'none'");

      // Reset gradebook search
      const gbReset = dialog.querySelector('[data-si-gradebook-reset-filters="true"]');
      await act(async () => {
        gbReset.click();
      });
      expect(gbTable.textContent).toContain('Elena');

      // Import two submissions into the queue: one valid decrypted unscored, one invalid error
      const validPayload = JSON.stringify({
        kind: 'alloflow-student-submission',
        schemaVersion: 3,
        nickname: 'Devon',
        docTitle: 'Cells & Diffusion',
        timestamp: '2026-12-03T12:00:00.000Z',
        responses: { 'question:q1': 'Diffusion moves molecules from high to low concentration.' },
      });
      const validFile = new File([validPayload], 'devon.json', { type: 'application/json' });
      const badFile = new File(['corrupted'], 'broken.html', { type: 'text/html' });
      Object.defineProperty(validFile, 'text', { value: () => Promise.resolve(validPayload) });
      Object.defineProperty(badFile, 'text', { value: () => Promise.resolve('corrupted') });

      const fileInput = dialog.querySelector('input[aria-label="Submission files"]');
      Object.defineProperty(fileInput, 'files', { configurable: true, value: [validFile, badFile] });
      await act(async () => {
        fileInput.dispatchEvent(new Event('change', { bubbles: true }));
        await tick();
        await tick();
      });

      const statusSelect = dialog.querySelector('[data-si-queue-status-filter="true"]');
      expect(statusSelect).toBeTruthy();
      const optionValues = Array.from(statusSelect.querySelectorAll('option')).map(o => o.value);
      expect(optionValues).toEqual(expect.arrayContaining(['needs-grading', 'graded', 'flagged']));

      const setSelectValue = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, 'value').set;
      // Filter to needs-grading -> should show Devon (decrypted & unscored), hide error row
      await act(async () => {
        setSelectValue.call(statusSelect, 'needs-grading');
        statusSelect.dispatchEvent(new Event('change', { bubbles: true }));
      });
      const queueTable = dialog.querySelector('[aria-label="Imported submission queue table"]');
      expect(queueTable.textContent).toContain('Devon');
      expect(queueTable.textContent).not.toContain('broken.html');

      // Filter to graded -> none graded yet -> empty state
      await act(async () => {
        setSelectValue.call(statusSelect, 'graded');
        statusSelect.dispatchEvent(new Event('change', { bubbles: true }));
      });
      expect(queueTable.textContent).toContain('No submissions match the current filter.');

      // Filter to flagged (Needs attention) -> should show broken.html error row
      await act(async () => {
        setSelectValue.call(statusSelect, 'flagged');
        statusSelect.dispatchEvent(new Event('change', { bubbles: true }));
      });
      expect(queueTable.textContent).toContain('broken.html');
      expect(queueTable.textContent).not.toContain('Devon');
    } finally {
      URL.createObjectURL = origCreateObjectURL;
      URL.revokeObjectURL = origRevokeObjectURL;
    }
  });
});
