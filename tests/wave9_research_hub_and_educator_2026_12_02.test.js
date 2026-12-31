import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import fs from 'node:fs';
import { loadAlloModule } from './setup.js';
import { setupHub, internals } from './helpers/research_hub_harness.js';

const require = createRequire(import.meta.url);
const modulesDir = resolve(process.cwd(), 'desktop/web-app/node_modules');

let React;
let ReactDOMClient;
let act;
let axe;
let ResearchHub;
let educatorView;
let host;
let root;

beforeAll(() => {
  React = require(resolve(modulesDir, 'react'));
  ReactDOMClient = require(resolve(modulesDir, 'react-dom/client'));
  act = React.act || require(resolve(modulesDir, 'react-dom/test-utils')).act;
  try { axe = require(resolve(modulesDir, 'axe-core')); } catch (_) { axe = require('axe-core'); }
  global.React = window.React = React;
  global.IS_REACT_ACT_ENVIRONMENT = true;

  setupHub();
  delete window.AlloModules;
  delete window.ResearchHub;
  loadAlloModule('research_hub_module.js');
  loadAlloModule('research_hub_educator_module.js');
  ResearchHub = window.AlloModules && window.AlloModules.ResearchHub;
  educatorView = window.ResearchHub && window.ResearchHub.getEducatorView && window.ResearchHub.getEducatorView();
  if (!ResearchHub || !educatorView) throw new Error('ResearchHub or Educator view failed to load');
});

afterEach(() => {
  if (root) { act(() => root.unmount()); root = null; }
  if (host) { host.remove(); host = null; }
  window.localStorage.clear();
  delete window.SafetyContentChecker;
  delete window.alloCopyText;
});

function mountElement(element) {
  host = document.createElement('div');
  document.body.appendChild(host);
  root = ReactDOMClient.createRoot(host);
  act(() => { root.render(element); });
  return host;
}

describe('Wave 9 — Evidence Graph & CSL-JSON hardening', () => {
  it('preserves provenance.sourceUrl and provenance.sourceRecordId across graph, RO-Crate, and CSL-JSON', () => {
    const j = internals().emptyJournal();
    j.capturedArtifacts = [{
      id: 'cap-1',
      title: 'Water Quality Chart',
      sourceToolId: 'data_lab',
      sourceToolName: 'Data Lab',
      sourceToolVersion: '2.1.0',
      summary: 'Observed turbidity change.',
      learnerNote: 'Turbidity rose after heavy rainfall.',
      provenance: {
        sourceUrl: 'https://example.org/dataset/42',
        sourceRecordId: 'rec-42',
        generatedAt: '2026-04-15T12:00:00Z',
      },
      integrationContract: {
        citation: { text: 'Data Lab v2.1.0' },
      },
    }];
    const graph = internals().buildEvidenceGraph(j);
    const node = graph.nodes.find((n) => n.id === 'artifact:cap-1');
    expect(node).toBeTruthy();
    expect(node.url).toBe('https://example.org/dataset/42');
    expect(node.provenance.sourceRecordId).toBe('rec-42');

    const csl = internals().buildCslJson(j);
    expect(csl).toHaveLength(1);
    expect(csl[0].URL).toBe('https://example.org/dataset/42');
    expect(csl[0].issued['date-parts']).toEqual([[2026, 4, 15]]);

    const crate = internals().buildRoCrate(j, graph);
    const artifactEntity = crate['@graph'].find((e) => e['@id'] === 'urn:alloflow:artifact:cap-1');
    expect(artifactEntity).toBeTruthy();
    expect(artifactEntity.url).toBe('https://example.org/dataset/42');
    expect(artifactEntity.identifier).toBe('artifact:cap-1');
  });

  it('normalizes numeric years, YYYY-MM, and Month YYYY dates without 1970 epoch or timezone drift, and falls back publisher/URL', () => {
    const j = internals().emptyJournal();
    j.sources = [
      { id: 's1', title: 'Numeric Year Source', citation: 'https://example.edu/paper', year: 2024, provenance: { publishingOrg: 'River Institute' } },
      { id: 's2', title: 'Year Month Source', year: '2025-07' },
      { id: 's3', title: 'Month Name Source', year: 'March 2023' },
      { id: 's4', title: 'Ancient BCE Source', year: -44 },
    ];
    const csl = internals().buildCslJson(j);
    expect(csl[0].issued['date-parts']).toEqual([[2024]]);
    expect(csl[0].publisher).toBe('River Institute');
    expect(csl[0].URL).toBe('https://example.edu/paper');
    expect(csl[1].issued['date-parts']).toEqual([[2025, 7]]);
    expect(csl[2].issued['date-parts']).toEqual([[2023, 3]]);
    expect(csl[3].issued['date-parts']).toEqual([[-44]]);
  });
});

describe('Wave 9 — Core Hub privacy, audit, persistence, and AI pipeline hardening', () => {
  it('detects AWS AKIA and JWT secrets while avoiding false positives on URLs and DOIs', () => {
    const aws = internals().enforceCapturePrivacy({ sourceToolId: 't1', summary: 'key AKIAIOSFODNN7EXAMPLE leaked' });
    expect(aws.ok).toBe(false);
    expect(aws.findings.some((f) => f.code === 'secret_detected')).toBe(true);

    const jwt = internals().enforceCapturePrivacy({ sourceToolId: 't1', summary: 'eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxMjM0NTY3ODkwIn0.abcdefghijklmno' });
    expect(jwt.ok).toBe(false);
    expect(jwt.findings.some((f) => f.code === 'secret_detected')).toBe(true);

    const urlCapture = internals().enforceCapturePrivacy({
      sourceToolId: 't1',
      summary: 'Bounded observation with clean provenance.',
      sourceUrl: 'https://example.org/ACGTACGTACGTACGTACGTACGTACGTACGTACGTACGTACGT',
    });
    expect(urlCapture.ok).toBe(true);
    expect(urlCapture.value.sourceUrl).toContain('ACGTACGT');
  });

  it('audits contradicting-only claims, unvetted counterEvidenceIds, and null-entries safely', () => {
    const audit = internals().buildInquiryAudit({
      activeLane: 'scientific',
      claims: [null, { id: 'c1', text: 'Only contradicted claim' }],
      claimEvidenceLinks: [
        null,
        { id: 'l1', claimId: 'c1', relationship: 'contradicts', evidenceIds: ['e1'], counterEvidenceIds: ['s-bad'], warrant: 'This contradicts the claim.' },
      ],
      sources: [null, { id: 's-bad', sift: { tier: 'failed_SIFT' } }],
      capturedArtifacts: [null],
    });
    const codes = audit.issues.map((i) => i.code);
    expect(codes).toContain('unsupported_claims');
    expect(codes).toContain('unvetted_linked_sources');
  });

  it('windows source_count and integration health counts inside buildResearchHubAlloSheetEnvelope', () => {
    const now = Date.parse('2026-12-01T12:00:00Z');
    const oldTs = Date.parse('2026-01-01T12:00:00Z');
    const j = internals().emptyJournal();
    j.sources = [{ id: 's-new', ts: now, citation: 'Recent' }, { id: 's-old', ts: oldTs, citation: 'Old' }];
    j.capturedArtifacts = [
      {
        id: 'a-new', ts: now, title: 'New', learnerNote: 'Note',
        integrationContract: {
          schemaVersion: 1, id: 'data_lab', name: 'Data Lab', version: '1.0.0',
          reviewedAt: '2026-01-01', reviewAfter: '2099-01-01',
          license: { spdx: 'MIT' }, citation: { text: 'Data Lab v1.0.0' },
          supportedMethodPacks: ['scientific_investigation'],
          capabilities: { captureArtifact: true },
          privacy: { learnerApprovalRequired: true, directIdentifiersAllowed: false },
          reproducibility: { requiredFields: ['softwareVersion', 'limitations'] },
        },
        reproducibilityReceipt: { status: 'complete' },
      },
      { id: 'a-old', ts: oldTs, title: 'Old' },
    ];
    const env30 = window.buildResearchHubAlloSheetEnvelope({ journal: j }, { dateRange: '30d', createdAt: '2026-12-01T12:00:00Z' });
    const overview30 = env30.tables.find((t) => t.id === 'research-overview').rows[0].values;
    expect(overview30.source_count).toBe(1);
    expect(overview30.integration_healthy_count).toBe(1);
    expect(overview30.integration_action_count).toBe(0);
  });

  it('opens corrupt or top-level-array localStorage read-only with a recovery backup instead of wiping', () => {
    window.localStorage.setItem(internals().STORAGE_KEY, '[1,2,3]');
    const jArr = internals().loadJournal();
    expect(jArr.loadWarning).toBeTruthy();
    expect(internals().saveJournal(jArr)).toBe(false);
    expect(window.localStorage.getItem(internals().RECOVERY_STORAGE_KEY)).toBeTruthy();

    window.localStorage.clear();
    window.localStorage.setItem(internals().STORAGE_KEY, '{corrupt');
    const jBad = internals().loadJournal();
    expect(jBad.loadWarning).toBeTruthy();
    expect(internals().saveJournal(jBad)).toBe(false);
    expect(window.localStorage.getItem(internals().RECOVERY_STORAGE_KEY)).toContain('{corrupt');
  });

  it('distinguishes large media blobs that differ only in their tail bytes', () => {
    const pad = 'A'.repeat(internals().MEDIA_INLINE_THRESHOLD_BYTES);
    const j1 = internals().emptyJournal();
    j1.evidenceCards = [{ id: 'e1', audioBase64: 'data:audio/webm;base64,' + pad + '1111' }];
    const j2 = internals().emptyJournal();
    j2.evidenceCards = [{ id: 'e1', audioBase64: 'data:audio/webm;base64,' + pad + '9999' }];
    const ex1 = internals().extractLargeResearchMedia(j1);
    const ex2 = internals().extractLargeResearchMedia(j2);
    expect(ex1.entries[0].id).not.toBe(ex2.entries[0].id);
  });

  it('rejects non-string primitives in *_questions arrays via enforceQuestionFormat', () => {
    const telemetry = { rejected: 0, fixedKeys: [] };
    const out = internals().enforceQuestionFormat({ probe_questions: [42, true, 'What changed?'] }, 0, telemetry);
    expect(out.probe_questions).toEqual(['What changed?']);
    expect(telemetry.rejected).toBe(2);
  });

  it('runs crisis safety before truncation, scrubs PII, guards pre-aborted signals, refunds empty responses, and guards concurrent calls', async () => {
    let journalState = internals().emptyJournal();
    const setJournal = (updater) => { journalState = typeof updater === 'function' ? updater(journalState) : updater; };

    // 1. Crisis signal beyond 9000-char truncation cap is still caught
    const safetyFlag = vi.fn();
    window.SafetyContentChecker = {
      check: (txt) => (txt.includes('CRISIS_MARKER_AT_END') ? [{ category: 'self_harm' }] : []),
    };
    const aiFn = vi.fn(async () => JSON.stringify({ probe_questions: ['What else could explain this?'] }));
    const ask1 = internals()._makeAskResearchCoach({ ai: { generateText: aiFn }, onSafetyFlag: safetyFlag, addToast: vi.fn() }, journalState, setJournal);
    const longRes = await ask1({
      id: 'model_surfacer',
      buildPrompt: () => 'x'.repeat(10000) + ' CRISIS_MARKER_AT_END',
    }, {});
    expect(longRes.blockedReason).toBe('safety_self_harm');
    expect(safetyFlag).toHaveBeenCalledTimes(1);
    expect(aiFn).not.toHaveBeenCalled();

    // 2. PII scrubbed before sending to model & before saving to aiHistory
    delete window.SafetyContentChecker;
    const ask2 = internals()._makeAskResearchCoach({ ai: { generateText: aiFn }, addToast: vi.fn() }, journalState, setJournal);
    const piiRes = await ask2({
      id: 'model_surfacer',
      buildPrompt: () => 'Student alice@school.edu called 555-123-4567 with token sk-abcdefghijklmnopqrstuvwxyz123456',
    }, {});
    expect(piiRes.ok).toBe(true);
    const sentPrompt = aiFn.mock.calls[0][0];
    expect(sentPrompt).not.toContain('alice@school.edu');
    expect(sentPrompt).not.toContain('555-123-4567');
    expect(sentPrompt).not.toContain('sk-abcdefghijklmnopqrstuvwxyz123456');
    expect(journalState.aiHistory[0].in).not.toContain('alice@school.edu');

    // 3. Pre-aborted signal returns aborted without charging quota
    const countBeforeAbort = journalState.aiCallCount;
    const ac = new AbortController();
    ac.abort();
    const ask3 = internals()._makeAskResearchCoach({ ai: { generateText: aiFn }, addToast: vi.fn() }, journalState, setJournal);
    const abortRes = await ask3({ id: 'model_surfacer', buildPrompt: () => 'hello' }, {}, ac.signal);
    expect(abortRes.blockedReason).toBe('aborted');
    expect(journalState.aiCallCount).toBe(countBeforeAbort);

    // 4. Empty AI response refunds aiCallCount
    const emptyAi = vi.fn(async () => '   ');
    const ask4 = internals()._makeAskResearchCoach({ ai: { generateText: emptyAi }, addToast: vi.fn() }, journalState, setJournal);
    const emptyRes = await ask4({ id: 'model_surfacer', buildPrompt: () => 'hello' }, {});
    expect(emptyRes.blockedReason).toBe('empty_response');
    expect(journalState.aiCallCount).toBe(countBeforeAbort);

    // 5. Validator-rejected AI drift does not trigger student burst lockout
    const now = Date.now();
    journalState.aiHistory = Array.from({ length: 7 }, (_, i) => ({
      ts: now - 1000, touchpoint: 'model_surfacer', blocked: true, rejectReason: 'bad_schema_' + i,
    }));
    const ask5 = internals()._makeAskResearchCoach({ ai: { generateText: aiFn }, addToast: vi.fn() }, journalState, setJournal);
    const notLocked = await ask5({ id: 'model_surfacer', buildPrompt: () => 'valid prompt' }, {});
    expect(notLocked.blockedReason).not.toBe('rate_limit_burst');

    // 6. Overlapping in-flight call on same touchpoint is blocked cleanly
    let releaseCall;
    const slowAi = vi.fn(() => new Promise((r) => { releaseCall = () => r(JSON.stringify({ probe_questions: ['Why did it shift?'] })); }));
    const ask6 = internals()._makeAskResearchCoach({ ai: { generateText: slowAi }, addToast: vi.fn() }, journalState, setJournal);
    const pFirst = ask6({ id: 'wonder_sorter', buildPrompt: () => 'first' }, {});
    const pSecond = await ask6({ id: 'wonder_sorter', buildPrompt: () => 'second' }, {});
    expect(pSecond.blockedReason).toBe('in_flight');
    releaseCall();
    const resFirst = await pFirst;
    expect(resFirst.ok).toBe(true);
  });
});

describe('Wave 9 — Research Hub UI, UDL, WCAG & pedagogical additions', () => {
  it('renders Markdown export, Citation preview, Ethics self-check, and passes axe with 0 serious/critical violations', async () => {
    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    try {
      const seed = internals().emptyJournal();
      seed.questionTitle = 'Why does stream turbidity spike after storms?';
      seed.sources = [{ id: 's1', title: 'Watershed Report', citation: 'River Lab 2025', year: 2025, sift: { tier: 'secondary_corroborated' } }];
      seed.claims = [{ id: 'c1', text: 'Runoff carries silt into streams after heavy rain.' }];
      seed.evidenceCards = [{ id: 'e1', text: 'Measured 45 NTU after rain.' }];
      seed.claimEvidenceLinks = [{ id: 'l1', claimId: 'c1', evidenceIds: ['e1'], warrant: 'Direct turbidity measurement after storm.' }];
      window.localStorage.setItem(internals().STORAGE_KEY, JSON.stringify(seed));

      mountElement(React.createElement(ResearchHub, { isOpen: true, onClose: vi.fn(), addToast: vi.fn(), t: () => '' }));
      await act(async () => { await new Promise((r) => setTimeout(r, 150)); });

      // Open portfolio details
      const portfolio = host.querySelector('[data-inquiry-portfolio="true"]');
      expect(portfolio).toBeTruthy();
      portfolio.open = true;

      // Citation preview renders formatted reference + missing URL cue + copy button
      const citPreview = host.querySelector('[data-research-citations-preview="true"]');
      expect(citPreview).toBeTruthy();
      expect(citPreview.textContent).toContain('Watershed Report');
      expect(citPreview.textContent).toContain('URL');

      // Ethics self-check renders non-punitive signals
      const ethics = host.querySelector('[data-research-ethics-check="true"]');
      expect(ethics).toBeTruthy();
      expect(ethics.textContent).toContain('Research ethics');
      expect(ethics.textContent).not.toMatch(/\bgrade\b|\bscore\b|\bpoints\b/i);

      // Markdown export button present and helper scrubs PII
      expect(host.querySelector('[data-download-markdown-portfolio="true"]')).toBeTruthy();
      const md = window.ResearchHub.helpers.buildInquiryPortfolioMarkdown(
        { ...seed, questionTitle: 'Contact student@example.org about turbidity?' },
      );
      expect(md).toContain('# Contact [email omitted] about turbidity?');
      expect(md).toContain('## References & Provenance');

      // CSS contrast/dark/forced-colors rules installed
      const styleEl = document.getElementById('allo-research-hub-a11y-css');
      expect(styleEl.textContent).toContain('.theme-contrast [data-help-key="research_hub"] button:hover:not(:disabled)');
      expect(styleEl.textContent).toContain('.rh-header :is(button,select,a):focus-visible');
      expect(styleEl.textContent).toContain('[aria-pressed="true"]');

      const results = await axe.run(host.querySelector('[role="dialog"]'), {
        rules: { 'color-contrast': { enabled: false }, region: { enabled: false } },
      });
      expect(results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')).toEqual([]);
      expect(errSpy).not.toHaveBeenCalled();
    } finally {
      errSpy.mockRestore();
    }
  });

  it('shows truthful Read-only recovery status in Command Center and blocks capture acceptance in read-only mode', async () => {
    window.localStorage.setItem(internals().STORAGE_KEY, '{corrupt-json');
    const toastSpy = vi.fn();
    window.ResearchHub.captureArtifact({
      sourceToolId: 'data_lab',
      title: 'Queued Plot',
      summary: 'Summary of observed trend.',
    });

    mountElement(React.createElement(ResearchHub, { isOpen: true, onClose: vi.fn(), addToast: toastSpy, t: () => '' }));
    await act(async () => { await new Promise((r) => setTimeout(r, 150)); });

    const command = host.querySelector('[data-research-command="true"]');
    expect(command.textContent).toContain('Read-only recovery');
    const approveBtn = host.querySelector('[data-capture-consent="true"]');
    expect(approveBtn).toBeTruthy();
    expect(approveBtn.disabled).toBe(true);
    expect(window.ResearchHub.getCaptureInboxCount()).toBe(1);
  });

  it('dismisses Reset alertdialog on Escape even when focus moved outside the inner card', async () => {
    mountElement(React.createElement(ResearchHub, { isOpen: true, onClose: vi.fn(), addToast: vi.fn(), t: () => '' }));
    const resetBtn = Array.from(host.querySelectorAll('button')).find((b) => b.textContent.includes('Reset this inquiry'));
    await act(async () => { resetBtn.click(); });
    expect(host.querySelector('[role="alertdialog"]')).toBeTruthy();

    // Simulate focus falling outside the alertdialog card onto document.body
    document.body.focus();
    await act(async () => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    });
    expect(host.querySelector('[role="alertdialog"]')).toBeFalsy();
  });

  it('VoiceNoteBlock offers playback speed control and ExemplarPair announces recorded judgment', async () => {
    const { VoiceNoteBlock, ExemplarPair } = window.ResearchHub.primitives;
    const onJudgment = vi.fn();
    mountElement(React.createElement('div', null,
      React.createElement(VoiceNoteBlock, { t: () => '', label: 'Lab memo', initialBase64: 'data:audio/webm;base64,AA==', initialDuration: 5, onChange: vi.fn() }),
      React.createElement(ExemplarPair, { t: () => '', criterion: 'Evidence link', strongExample: 'Strong A', weakExample: 'Weak B', onJudgment }),
    ));
    const speedSel = host.querySelector('select[aria-label*="playback speed"]');
    expect(speedSel).toBeTruthy();
    expect(speedSel.style.minHeight).toBe('44px');
    expect(host.querySelector('audio').style.minHeight).toBe('44px');

    const btnA = Array.from(host.querySelectorAll('button')).find((b) => b.textContent.includes('Example A'));
    const ta = host.querySelector('textarea');
    await act(async () => { btnA.click(); });
    await act(async () => {
      Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set.call(ta, 'Example A cites measured data directly.');
      ta.dispatchEvent(new Event('input', { bubbles: true }));
      ta.dispatchEvent(new Event('change', { bubbles: true }));
    });
    const recordBtn = Array.from(host.querySelectorAll('button')).find((b) => b.textContent.includes('Record my judgment'));
    await act(async () => { recordBtn.click(); });
    expect(onJudgment).toHaveBeenCalledTimes(1);
    expect(host.textContent).toContain('Judgment recorded.');
  });
});

describe('Wave 9 — Research Hub Educator Dashboard hardening, WCAG, and assessment tools', () => {
  it('preserves exact 2-button contract, handles corrupt/partial journals safely, checks 3-point Foreclosure Coda, and passes axe', async () => {
    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    try {
      const richJournal = {
        v: 3, // triggers earlier-version notice
        devLevel: '9_12',
        activeLane: 'humanities',
        activeMethodPack: 'humanistic_interpretation',
        questionTitle: 'Whose memories shape the archive? Contact teacher@school.org',
        claims: [null, { id: 'c1', text: 'Cross-lane scientific claim without snapshots', label: 'working' }],
        criteriaWeightLog: [null, { ts: Date.now(), criterionId: 'cost', fromWeight: 2, toWeight: 5, afterMatrixFilled: true }],
        sources: [
          null,
          {
            id: 's1',
            sift: {
              tier: 'unvetted',
              tierHistory: [
                { fromTier: 'failed_SIFT', toTier: 'unvetted' }, // must NOT count as promotion
                { fromTier: 'weird_tier', toTier: 'unvetted' },  // must NOT count as downgrade
              ],
            },
            humanitiesContext: { relationshipType: 'primary', historicalContext: 'City archive 1968', inquiryRelationship: 'challenges' },
          },
        ],
        claimEvidenceLinks: [
          null,
          {
            id: 'l1',
            warrant: 'Archive photo reveals omitted neighborhood residents.',
            qualifierRevisionLog: [
              { fromQualifier: 'always', toQualifier: null, deltaJaccard: 0.4 },
              { fromQualifier: 'all', toQualifier: 'in documented districts', deltaJaccard: 0.35 },
            ],
            warrantRevisionLog: [],
          },
        ],
        positionalitySnapshots: [{ v: 1, ts: Date.now(), materialRelationshipText: 'Local resident', obscuringField: 'suburban transit commuters' }],
        humanitiesPosition: { text: 'Public archives reflect institutional priorities.', whatThisClaimDoesNotSpeakTo: 'private family photo albums' },
        absentVoices: [{ id: 'av1', whoseVoiceText: 'unhoused residents in 1968' }],
        compositions: [
          { v: 1, genreChoice: { id: 'op_ed', label: 'Op-ed' }, foreclosureCodaText: '' }, // empty coda must NOT be complete!
        ],
        authorshipLog: [{ ts: Date.now(), chars: 420 }], // must render even with empty aiHistory!
        aiHistory: [],
        loopBacks: [{ id: 'lb1', fromStage: 'warrant', toStage: 'sift', whyChipId: 'counterevidence', returnedToOrigin: true, ts: Date.now() }],
      };

      const copyMock = vi.fn(() => true);
      window.alloCopyText = copyMock;

      mountElement(educatorView.render({ t: () => '', journal: richJournal, onExit: vi.fn() }));

      // Exact button contract: 674ad195a5 added a third, 'Printable brief (HTML)' (data-educator-export-brief-html).
      const buttons = host.querySelectorAll('button');
      expect(buttons.length).toBe(3);
      expect(host.querySelectorAll('button[data-educator-export-brief-html]').length).toBe(1);

      // Legacy v3 notice + object genreChoice rendered safely
      expect(host.textContent).toContain('Earlier portfolio version (v3)');
      expect(host.textContent).toContain('Op-ed');

      // Foreclosure Coda empty => NOT complete
      expect(host.textContent).toContain('Foreclosure Coda — not yet written');

      // SIFT failed_SIFT -> unvetted NOT counted as promotion; unknown tier NOT counted as downgrade
      expect(host.textContent).toContain('0 promotion(s)');
      expect(host.textContent).toContain('0 downgrade(s) — good data');

      // Pending qualifier contraction distinguished from completed contraction
      expect(host.textContent).toContain('1 qualifier contraction(s), 1 pending');

      // Authorship paste log renders even when aiHistory is empty!
      expect(host.textContent).toContain('1 paste event(s)');

      // Partial-work cross-lane panels render without needing modelSnapshots or buildLog
      expect(host.textContent).toContain('Cross-lane scientific claim without snapshots');
      expect(host.textContent).toContain('Criteria weights changed');

      // Process-vs-Product Evidence Matrix table has accessible caption + headers, zero auto-grades
      const matrix = host.querySelector('[data-educator-evidence-matrix="true"]');
      expect(matrix).toBeTruthy();
      expect(matrix.querySelector('table caption')).toBeTruthy();
      expect(matrix.querySelectorAll('th[scope="col"]').length).toBe(3);
      expect(matrix.querySelectorAll('th[scope="row"]').length).toBe(5);

      // Conferencing prompts & PII-scrubbed downloadable Markdown brief
      const prompts = host.querySelector('[data-educator-conference-prompts="true"]');
      expect(prompts).toBeTruthy();
      expect(prompts.textContent).toContain('Paste events logged');
      const briefLink = host.querySelector('a[data-educator-export-brief="true"]');
      expect(briefLink).toBeTruthy();
      expect(briefLink.getAttribute('download')).toBe('inquiry-conference-brief.md');
      // 674ad195a5: the brief is built on click and saved as a Blob download (href is now a
      // placeholder), so capture the Blob instead of decoding a data: URL.
      const briefBlobs = [];
      const origCreateUrl = URL.createObjectURL;
      const origRevokeUrl = URL.revokeObjectURL;
      const origAnchorClick = HTMLAnchorElement.prototype.click;
      URL.createObjectURL = (blob) => { briefBlobs.push(blob); return 'blob:conference-brief'; };
      URL.revokeObjectURL = () => {};
      HTMLAnchorElement.prototype.click = function () {};
      try {
        await act(async () => { briefLink.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true })); });
      } finally {
        URL.createObjectURL = origCreateUrl;
        URL.revokeObjectURL = origRevokeUrl;
        HTMLAnchorElement.prototype.click = origAnchorClick;
      }
      expect(briefBlobs).toHaveLength(1);
      expect(briefBlobs[0].type).toBe('text/markdown;charset=utf-8');
      const decodedBrief = typeof briefBlobs[0].text === 'function'
        ? await briefBlobs[0].text()
        : await new Promise((r) => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsText(briefBlobs[0]); });
      expect(decodedBrief).not.toContain('teacher@school.org');
      expect(decodedBrief).toContain('[email redacted]');

      // Run axe-core before triggering copy timeout so timer doesn't fire during async axe
      const results = await axe.run(host.querySelector('[data-research-hub-educator="true"]'), {
        rules: { 'color-contrast': { enabled: false }, region: { enabled: false } },
      });
      expect(results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')).toEqual([]);

      // Copy summary scrubs PII
      const copyBtn = host.querySelector('[data-educator-copy-summary="true"]');
      await act(async () => { copyBtn.click(); await Promise.resolve(); });
      expect(copyMock).toHaveBeenCalledTimes(1);
      expect(copyMock.mock.calls[0][0]).not.toContain('teacher@school.org');
      expect(copyMock.mock.calls[0][0]).toContain('[email redacted]');

      // Focus Lens filter switches visible panels cleanly
      const lensSelect = host.querySelector('select[data-educator-focus-filter="true"]');
      expect(lensSelect).toBeTruthy();
      await act(async () => {
        Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set.call(lensSelect, 'provenance');
        lensSelect.dispatchEvent(new Event('change', { bubbles: true }));
      });
      expect(host.querySelector('[data-educator-evidence-matrix="true"]')).toBeFalsy();
      expect(host.textContent).toContain('Method, episodes, and tool provenance');
      expect(errSpy).not.toHaveBeenCalled();
    } finally {
      errSpy.mockRestore();
    }
  });

  it('static source checks verify 0 sub-12px fonts and exact 2 buttons in Educator module', () => {
    const rhSrc = fs.readFileSync('research_hub_source.jsx', 'utf8');
    const rheSrc = fs.readFileSync('research_hub_educator_source.jsx', 'utf8');
    expect(rhSrc.match(/fontSize:\s*'(8|9|10|11)px'/g) || []).toEqual([]);
    expect(rheSrc.match(/fontSize:\s*'(8|9|10|11)px'/g) || []).toEqual([]);
    expect(rhSrc.match(/<button\b(?![^>]*\btype=)/g) || []).toEqual([]);
    // 674ad195a5 added the 'Printable brief (HTML)' button.
    expect((rheSrc.match(/<button\b/g) || []).length).toBe(3);
  });
});
