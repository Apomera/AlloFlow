import { beforeAll, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createRequire } from 'node:module';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
const mdDir = resolve(process.cwd(), 'desktop/web-app/node_modules');

const inboxSrc = readFileSync(resolve(process.cwd(), 'view_submission_inbox_source.jsx'), 'utf8');
const exportSrc = readFileSync(resolve(process.cwd(), 'export_source.jsx'), 'utf8');
const previewSrc = readFileSync(resolve(process.cwd(), 'view_export_preview_source.jsx'), 'utf8');
const allopackLibSrc = readFileSync(resolve(process.cwd(), 'allopack-library.js'), 'utf8');
const phaseKSrc = readFileSync(resolve(process.cwd(), 'phase_k_helpers_source.jsx'), 'utf8');
const miscSrc = readFileSync(resolve(process.cwd(), 'misc_handlers_source.jsx'), 'utf8');

describe('Wave 7 — Interactive HTML Round-Trip, Submission Inbox, Lesson Files & LMS Parity', () => {
  beforeAll(() => {
    const React = require(resolve(mdDir, 'react'));
    globalThis.React = window.React = React;
    globalThis.ReactDOM = window.ReactDOM = require(resolve(mdDir, 'react-dom'));
    loadAlloModule('module_scope_extras_module.js');
    loadAlloModule('lesson_file_envelope_module.js');
    loadAlloModule('agent_core_resource_pack_module.js');
    loadAlloModule('doc_pipeline_module.js');
    loadAlloModule('export_module.js');
    loadAlloModule('view_submission_inbox_module.js');
  }, 60000);

  it('LessonFileEnvelope survives CRLF Windows/email line endings and accepts appUrl alias', () => {
    const env = window.AlloModules.LessonFileEnvelope;
    const rawJson = JSON.stringify({ history: [{ id: 'r1', type: 'simplified', title: 'Cells', data: 'Line 1\r\nLine 2' }] }, null, 2).replace(/\n/g, '\r\n');
    const html = env.build(rawJson, { title: 'Cells Lesson', kind: 'lesson', appUrl: 'https://staging.example.org/app/' });
    const crlfHtml = html.replace(/\r?\n/g, '\r\n');
    const parsed = env.read(crlfHtml);
    expect(parsed.ok).toBe(true);
    expect(parsed.meta.app).toBe('https://staging.example.org/app/');
    expect(allopackLibSrc).toContain("app: appUrl");
  });

  it('Submission Inbox supports guided-notes, CJK/object Cloze, Visual Plan labels, and all 6 freeform key families', () => {
    const api = window.AlloModules.SubmissionInbox;
    expect(api).toBeTruthy();
    // Verify compiled/source support for all 6 key families + guided-notes + CJK/object Cloze + vp-label
    expect(inboxSrc).toContain("findTypedResource(gnBlankMatch[1], ['note-taking', 'guided-notes'])");
    expect(inboxSrc).toContain('gnBlank.answer || gnBlank.expectedAnswer || gnBlank.expected');
    expect(inboxSrc).toContain("trStr.split(/[:\\uFF1A]/)[0].trim()");
    expect(inboxSrc).toContain("bare.match(/^(.+):vp-label:(\\d+):(\\d+)$/)");
    expect(inboxSrc).toContain("'transfer'");
    expect(inboxSrc).toContain(':(?:kwl|outline|frayer|story|cer|stw):\\d+$');
    expect(inboxSrc).toContain(':(?:disc:\\d+:\\d+:\\d+|jigsaw:\\d+:\\d+)$');
    expect(inboxSrc).toContain(':dbq:corrob-matrix:\\d+:(?:claim|agree|disagree)$');
    expect(inboxSrc).toContain('lab:[a-z0-9-]+|reading:(?:favorite-?line|thinkings?|connection|question)');
    expect(inboxSrc).toContain('memory:|');
  });

  it('Interactive HTML export includes Safari MIME negotiation, u.lang TTS, RTL logical CSS, split-pane scroll, shared-device privacy, print matchMedia, and interactive Timeline/DBQ controls', () => {
    const pipeline = window.AlloModules.createDocPipeline({
      t: (k) => k,
      language: 'ar',
      leveledTextLanguage: 'Arabic',
    });
    const html = pipeline.generateFullPackHTML([
      {
        id: 'tl1',
        type: 'timeline',
        title: 'Events',
        data: [
          { date: '1776', event: 'Declaration signed' },
          { date: '1787', event: 'Constitution drafted' },
        ],
      },
      {
        id: 'dbq1',
        type: 'dbq',
        title: 'Primary Sources',
        data: {
          essentialQuestion: 'Why did trade grow?',
          documents: [
            { id: 'A', title: 'Doc A', excerpt: 'Merchant ledger.' },
            { id: 'B', title: 'Doc B', excerpt: 'Port diary.' },
          ],
        },
      },
    ], 'History', false, {}, { includeTeacherKey: false, assessmentMode: true, language: 'Arabic', dir: 'rtl' });

    expect(html).toContain('MediaRecorder.isTypeSupported');
    expect(html).toContain('audio/mp4');
    expect(html).toContain('u.lang = spLang');
    expect(html).toContain('[dir="rtl"] .alloflow-tl-list');
    expect(html).toContain('border-inline-start');
    expect(html).toContain("window.matchMedia('print')");
    expect(html).toContain('window.__alloflowLearnerWorkspace');
    expect(html).toContain('tl1:timeline-date:');
    expect(html).toContain('dbq1:dbq:corrob-matrix:0:claim');
    expect(html).toContain("leftCol.addEventListener('scroll'");
  });

  it('Teacher Full Backup preserves settings and workspace state, and AlloPack validator accepts spec 0.1 and 1.0', () => {
    expect(phaseKSrc).toContain('defaultAdventureConfig:');
    expect(phaseKSrc).toContain('persistedLessonDNA: deps.persistedLessonDNA');
    expect(phaseKSrc).toContain('exportConfig: deps.exportConfig');
    expect(miscSrc).toContain('rawData.wordSoundsState.sessionScore !== undefined');
    expect(miscSrc).toContain('rawData?.allopack?.gradeLevel');
    expect(miscSrc).toContain('rawData?.persistedLessonDNA');
    const rpApi = window.AlloModules.AgentCoreResourcePack;
    expect(rpApi).toBeTruthy();
    const res = rpApi.validatePack({
      allopack: { spec: '1.0', title: 'Test', language: 'English', gradeLevel: '5', createdAt: new Date().toISOString() },
      sourceTopic: 'Cells',
      history: [{ id: 's1', type: 'simplified', title: 'Cells Reading', meta: 'Grade 5', data: 'Cells are the basic unit of life.' }],
    }, 'text');
    expect(res.errors.some((e) => e.code === 'invalid-envelope')).toBe(false);
  });

  it('QTI, H5P, Direct PPTX, and Google Forms support likert, opinion-mcq, q.passage, feedback, and safe defaults', () => {
    expect(exportSrc).toContain("if (kl === 'likert' || kl === 'likert-scale' || kl === 'rating') return 'likert';");
    expect(exportSrc).toContain("if (kl === 'opinion-mcq' || kl === 'opinion' || kl === 'poll') return 'opinion-mcq';");
    expect(exportSrc).toContain('const _qtiStemWithPassage =');
    expect(exportSrc).toContain("Answer: [answer_' + index + ']");
    expect(exportSrc).toContain('const allowH5pSampleKey = allowH5pSolutions && explicitH5pKey === true;');
    expect(exportSrc).toContain('const h5pLanguage = /^[a-z]{2,3}$/.test(language)');
    expect(exportSrc).toContain('if (_pptxIsRtl) pptx.rtlMode = true;');
    expect(exportSrc).toContain("if (/^https:\\/\\//i.test(s)) return { path: s };");
    expect(previewSrc).toContain("if (type === 'opinion-mcq' || type === 'likert')");
    expect(previewSrc).toContain('text(q.passage || q.stimulus)');
  });
});
