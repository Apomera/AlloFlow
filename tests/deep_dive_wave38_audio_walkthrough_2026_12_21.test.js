import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const AudioDemo = require('../dev-tools/build_before_after_audio_demo.cjs');
const Walkthrough = require('../dev-tools/screen_reader_walkthrough.cjs');

describe('Wave 38B — Audio Demo & Speech Walkthrough Engine Upgrades', () => {
  it('serializeAxTreeToSpeech voices link, button, textbox, checkbox, radio, combobox, math, and table dimensions', () => {
    const nodes = [
      { nodeId: '1', role: { value: 'main' }, childIds: ['2', '3', '4', '5', '6', '7', '8', '9', '10'] },
      { nodeId: '2', role: { value: 'heading' }, name: { value: 'Accessible Intake Form' }, properties: [{ name: 'level', value: { value: 1 } }], childIds: [] },
      { nodeId: '3', role: { value: 'paragraph' }, childIds: ['3a', '3b'] },
      { nodeId: '3a', role: { value: 'StaticText' }, name: { value: 'Read the' }, childIds: [] },
      { nodeId: '3b', role: { value: 'link' }, name: { value: 'FERPA Notice' }, childIds: [] },
      { nodeId: '4', role: { value: 'textbox' }, name: { value: 'Student Name' }, value: { value: 'Ada' }, properties: [{ name: 'required', value: { value: true } }], childIds: [] },
      { nodeId: '5', role: { value: 'checkbox' }, name: { value: 'Consent granted' }, properties: [{ name: 'checked', value: { value: 'true' } }], childIds: [] },
      { nodeId: '6', role: { value: 'radio' }, name: { value: 'Email delivery' }, properties: [{ name: 'checked', value: { value: 'false' } }], childIds: [] },
      { nodeId: '7', role: { value: 'combobox' }, name: { value: 'Campus' }, value: { value: 'Portland' }, childIds: [] },
      { nodeId: '8', role: { value: 'button' }, name: { value: 'Submit Request' }, properties: [{ name: 'pressed', value: { value: 'true' } }], childIds: [] },
      { nodeId: '9', role: { value: 'MathMLMath' }, name: { value: 'E equals m c squared' }, childIds: [] },
      {
        nodeId: '10',
        role: { value: 'table' },
        name: { value: 'Schedule' },
        childIds: ['10r1', '10r2'],
      },
      { nodeId: '10r1', role: { value: 'row' }, childIds: ['10c1', '10c2'] },
      { nodeId: '10c1', role: { value: 'columnheader' }, name: { value: 'Day' }, childIds: [] },
      { nodeId: '10c2', role: { value: 'columnheader' }, name: { value: 'Time' }, childIds: [] },
      { nodeId: '10r2', role: { value: 'row' }, childIds: ['10d1', '10d2'] },
      { nodeId: '10d1', role: { value: 'rowheader' }, name: { value: 'Monday' }, childIds: [] },
      { nodeId: '10d2', role: { value: 'cell' }, name: { value: '8:20 AM' }, childIds: [] },
    ];

    const res = AudioDemo.serializeAxTreeToSpeech(nodes, '', 220);
    expect(res.transcript).toContain('Heading level 1: Accessible Intake Form.');
    expect(res.transcript).toContain('Link: FERPA Notice.');
    expect(res.transcript).toContain('Text field: Student Name, required, value Ada.');
    expect(res.transcript).toContain('Checkbox: Consent granted, checked.');
    expect(res.transcript).toContain('Radio button: Email delivery, not selected.');
    expect(res.transcript).toContain('Combo box: Campus, selected Portland.');
    expect(res.transcript).toContain('Button: Submit Request, pressed.');
    expect(res.transcript).toContain('Math: E equals m c squared.');
    expect(res.transcript).toContain('Table: Schedule (2 rows, 2 columns).');
    expect(res.roleStats.math).toBe(1);
    expect(res.roleStats.checkbox).toBe(1);
    expect(res.roleStats.link).toBe(1);
  });

  it('buildWebVtt emits valid non-overlapping WebVTT cues spanning exact duration', () => {
    const vtt = AudioDemo.buildWebVtt(
      'Heading level 1: Title. Weak voltages below 0.1 volts split cleanly across cues. Second sentence ends here.',
      30.0,
      { maxWordsPerCue: 8 }
    );
    expect(vtt).toContain('0.1');
    expect(vtt.startsWith('WEBVTT\n\n')).toBe(true);
    const tsLines = vtt.split('\n').filter((l) => l.includes(' --> '));
    expect(tsLines.length).toBeGreaterThanOrEqual(3);
    const re = /^(\d{2}):(\d{2}):(\d{2})\.(\d{3}) --> (\d{2}):(\d{2}):(\d{2})\.(\d{3})$/;
    let prevEnd = 0;
    const toSec = (h, m, s, ms) => Number(h) * 3600 + Number(m) * 60 + Number(s) + Number(ms) / 1000;
    for (const line of tsLines) {
      const m = re.exec(line);
      expect(m).not.toBeNull();
      const start = toSec(m[1], m[2], m[3], m[4]);
      const end = toSec(m[5], m[6], m[7], m[8]);
      expect(end).toBeGreaterThan(start);
      expect(start).toBeGreaterThanOrEqual(prevEnd - 0.002);
      prevEnd = end;
    }
    expect(Math.abs(prevEnd - 30.0)).toBeLessThan(0.01);
  });

  it('resolveVoiceModel falls back honestly when non-English pack is absent and resolvePythonBin checks python3 first on POSIX', () => {
    const voice = AudioDemo.resolveVoiceModel('', 'so', {
      readdirSync: () => ['en_US-amy-medium.onnx'],
      defaultVoice: '/voices/en_US-amy-medium.onnx',
    });
    expect(voice.fallbackUsed).toBe(true);
    expect(voice.voiceModel).toBe('en_US-amy-medium');
    expect(voice.note).toContain('so');

    const py = AudioDemo.resolvePythonBin('', {
      platform: 'linux',
      existsSync: () => false,
      execFileSync: (bin) => {
        if (bin === 'python3') return 'Python 3.12.0';
        throw new Error('not found');
      },
    });
    expect(py).toBe('python3');

    const lex = AudioDemo.applyLexiconForTts('Verify WCAG and PDF/UA-2 for USM MathML.');
    expect(lex.replacements).toBeGreaterThanOrEqual(3);
    expect(lex.text).toContain('W C A G');
    expect(lex.text).toContain('P D F U A 2');
  });

  it('computeDomAxDiff catches aria-hidden focusables, missing AXTree roles, and unnamed AXTree nodes', () => {
    const html = [
      '<html><body>',
      '<h1>Form Title</h1>',
      '<div aria-hidden="true"><button>Hidden Trap</button></div>',
      '<a href="/doc">Read doc</a>',
      '<input id="n1" type="text"><label for="n1">Name</label>',
      '<input id="orphan" type="text">',
      '<math aria-label="x squared"><mi>x</mi></math>',
      '<img src="chart.png">',
      '</body></html>',
    ].join('\n');

    const staticDiff = Walkthrough.computeDomAxDiff(html);
    expect(staticDiff.mode).toBe('static_dom_audit');
    expect(staticDiff.ariaHiddenFocusable.length).toBe(1);
    expect(staticDiff.issues.some((i) => i.code === 'ARIA_HIDDEN_FOCUSABLE')).toBe(true);
    expect(staticDiff.issues.some((i) => i.code === 'UNNAMED_FORM_CONTROL')).toBe(true);
    expect(staticDiff.issues.some((i) => i.code === 'MISSING_ALT')).toBe(true);

    const liveDiff = Walkthrough.computeDomAxDiff(html, [
      { nodeId: '1', role: { value: 'heading' }, name: { value: 'Form Title' } },
      { nodeId: '2', role: { value: 'link' }, name: { value: '' } },
      { nodeId: '3', role: { value: 'textbox' }, name: { value: 'Name' } },
      // Missing math + image + second textbox in AXTree!
    ]);
    expect(liveDiff.mode).toBe('dom_vs_axtree');
    expect(liveDiff.missingInAxRoles.some((r) => r.role === 'math')).toBe(true);
    expect(liveDiff.missingInAxRoles.some((r) => r.role === 'control')).toBe(true);
    expect(liveDiff.unnamedAxNodes.length).toBe(1);
    expect(liveDiff.issues.some((i) => i.code === 'UNNAMED_AX_NODE')).toBe(true);

    const mathLiveDiff = Walkthrough.computeDomAxDiff('<main><math aria-label="a">a</math></main>', [
      { nodeId: '1', role: { value: 'MathMLMath' }, name: { value: 'a' } },
    ]);
    expect(mathLiveDiff.axCounts.math).toBe(1);
    expect(mathLiveDiff.missingInAxRoles).toEqual([]);

    const sectionHtml = Walkthrough.renderDomAxDiffHtmlSection(liveDiff);
    expect(sectionHtml).toContain('Live DOM vs. Chromium AXTree Diff');
    expect(sectionHtml).toContain('MISSING_IN_AXTREE');
  });

  it('probeAssistiveTechReadOnly detects NVDA/JAWS on win32, VoiceOver on darwin, and Orca on linux', () => {
    const winRes = Walkthrough.probeAssistiveTechReadOnly({
      platform: 'win32',
      existsSync: (p) =>
        p === 'C:\\Program Files (x86)\\NVDA\\nvda.exe' ||
        p === 'C:\\Program Files\\Freedom Scientific\\JAWS' ||
        p === 'C:\\Program Files\\Freedom Scientific\\JAWS\\2026\\jfw.exe',
      readdirSync: () => ['2026'],
      execFileSync: () => { throw new Error('none'); },
    });
    expect(winRes.nvdaAvailable).toBe(true);
    expect(winRes.availableAssistiveTech).toEqual(['NVDA', 'JAWS']);

    const macRes = Walkthrough.probeAssistiveTechReadOnly({
      platform: 'darwin',
      existsSync: (p) => p === '/System/Library/CoreServices/VoiceOver.app',
      execFileSync: () => { throw new Error('none'); },
    });
    expect(macRes.availableAssistiveTech).toEqual(['VoiceOver']);
    expect(macRes.nvdaAvailable).toBe(false);

    const linuxRes = Walkthrough.probeAssistiveTechReadOnly({
      platform: 'linux',
      existsSync: () => false,
      execFileSync: (cmd, args) => (cmd === 'which' && args[0] === 'orca' ? '/usr/local/bin/orca\n' : ''),
    });
    expect(linuxRes.availableAssistiveTech).toEqual(['Orca']);

    // Verify CLI writes walkthrough HTML containing DOM/AX diff section without launching Chromium
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'allo_w38_wt_'));
    try {
      const inHtml = path.join(tmpDir, 'sample.html');
      const outHtml = path.join(tmpDir, 'walkthrough.html');
      const outJson = path.join(tmpDir, 'walkthrough.json');
      fs.writeFileSync(inHtml, '<!DOCTYPE html><html lang="en"><head><title>T</title></head><body><main><h1>Hi</h1><p>Hello world.</p></main></body></html>', 'utf8');
      execFileSync(process.execPath, [
        path.resolve('dev-tools/screen_reader_walkthrough.cjs'),
        '--html', inHtml,
        '--out-html', outHtml,
        '--out-json', outJson,
        '--at-probe',
      ], { shell: false });
      const writtenHtml = fs.readFileSync(outHtml, 'utf8');
      const writtenJson = JSON.parse(fs.readFileSync(outJson, 'utf8'));
      expect(writtenHtml).toContain('id="dom-ax-diff"');
      expect(writtenJson.domAxDiff.mode).toBe('static_dom_audit');
      expect(writtenJson.atProbe).toBeTruthy();
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});
