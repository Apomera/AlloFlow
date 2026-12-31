// Opt-In Built-In Guided Page Reader & Low-Vision Reflow Helper tests
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const ROOT = process.cwd();

function readSrc(rel) {
  return fs.readFileSync(path.join(ROOT, rel), 'utf8');
}

function runScriptInWindow(rel) {
  const code = readSrc(rel);
  vm.runInThisContext(code, { filename: path.join(ROOT, rel) });
}

function installSpeechMock(voices) {
  const spoken = [];
  const mockSynth = {
    getVoices: () => voices || [{ name: 'Local English', lang: 'en-US', localService: true, default: true }],
    speak: vi.fn((utt) => { spoken.push(utt); }),
    cancel: vi.fn(),
    pause: vi.fn(),
    resume: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  };
  class MockUtterance {
    constructor(text) {
      this.text = text;
      this.lang = '';
      this.rate = 1;
      this.voice = null;
      this.onend = null;
      this.onerror = null;
    }
  }
  window.speechSynthesis = mockSynth;
  window.SpeechSynthesisUtterance = MockUtterance;
  return { mockSynth, spoken };
}

function buildSamplePage() {
  document.body.textContent = '';

  const header = document.createElement('header');
  const nav = document.createElement('nav');
  nav.setAttribute('aria-label', 'Primary navigation');
  const navLink = document.createElement('a');
  navLink.href = '#practice';
  navLink.textContent = 'Go to practice';
  nav.appendChild(navLink);
  header.appendChild(nav);

  const controlsBar = document.createElement('div');
  controlsBar.className = 'pw-controls-bar';

  const main = document.createElement('main');
  main.id = 'main';
  const h1 = document.createElement('h1');
  h1.textContent = 'Guided Reading Pathway';

  const sec1 = document.createElement('section');
  sec1.id = 'pw-stage-section';
  sec1.className = 'pw-stage-card';
  const h2 = document.createElement('h2');
  h2.textContent = 'Question 1: Blend sounds';
  const p = document.createElement('p');
  p.textContent = 'Blend the sounds c, a, t.';
  const choiceBtn = document.createElement('button');
  choiceBtn.type = 'button';
  choiceBtn.textContent = 'cat';
  sec1.append(h2, p, choiceBtn);

  const sec2 = document.createElement('section');
  sec2.setAttribute('aria-label', 'Progress summary');
  const h3 = document.createElement('h3');
  h3.textContent = 'Recent scores';
  const table = document.createElement('table');
  const cap = document.createElement('caption');
  cap.textContent = 'Weekly mastery';
  const row = document.createElement('tr');
  const th = document.createElement('th');
  th.textContent = 'Step';
  const td = document.createElement('td');
  td.textContent = 'Mastered';
  row.append(th, td);
  table.append(cap, row);
  sec2.append(h3, table);

  const hiddenHeading = document.createElement('h2');
  hiddenHeading.hidden = true;
  hiddenHeading.textContent = 'Hidden heading';

  main.append(h1, controlsBar, sec1, sec2, hiddenHeading);
  document.body.append(header, main);
}

function resetAll() {
  if (window.AlloPacketGuidedReader) {
    try { window.AlloPacketGuidedReader.disable(); } catch (_) {}
  }
  document.documentElement.removeAttribute('data-udl-sr-quiet');
  document.documentElement.removeAttribute('data-allo-sr-quiet');
  document.documentElement.removeAttribute('data-gr-reflow');
  document.body.textContent = '';
  window.localStorage.clear();
  delete window.AlloPacketUdl;
  delete window.AlloPacketPage;
  delete window.AlloPacketGuidedReader;
}

describe('Strict CSP and static wiring checks for Guided Reader', () => {
  it('has zero innerHTML/outerHTML/insertAdjacentHTML, zero inline style=, and zero external URLs', () => {
    const js = readSrc('packets_guided_reader.js');
    const css = readSrc('packets-guided-reader.css');

    expect(js).not.toMatch(/\.innerHTML\b|\.outerHTML\b|insertAdjacentHTML\b/);
    expect(js).not.toMatch(/\bstyle\s*=/i);
    expect(js).not.toMatch(/setAttribute\s*\(\s*['"]style['"]/i);
    expect(js).not.toMatch(/\.style\./);
    expect(js).not.toMatch(/https?:\/\//i);
    expect(css).not.toMatch(/https?:\/\//i);
    expect(css).toContain(':root[data-gr-reflow="125"]');
    expect(css).toContain(':root[data-gr-reflow="150"]');
    expect(css).toContain(':root[data-gr-reflow="200"]');
    expect(css).toContain('@media (forced-colors: active)');

    const pwHtml = readSrc('packets-pathway.html');
    const mpwHtml = readSrc('packets-math-pathway.html');
    expect(pwHtml).toContain('href="packets-guided-reader.css"');
    expect(pwHtml).toContain('src="packets_guided_reader.js" defer');
    expect(mpwHtml).toContain('href="packets-guided-reader.css"');
    expect(mpwHtml).toContain('src="packets_guided_reader.js" defer');
  });
});

describe('Opt-In Guided Page Reader & Low-Vision Reflow Helper behavior', () => {
  beforeEach(() => {
    resetAll();
    buildSamplePage();
  });

  afterEach(() => {
    resetAll();
  });

  it('starts strictly OFF by default with clear non-replacement label and zero shortcut listeners', () => {
    const { spoken } = installSpeechMock();
    runScriptInWindow('packets-page.js');
    runScriptInWindow('packets_guided_reader.js');

    const gr = window.AlloPacketGuidedReader;
    expect(gr).toBeDefined();
    expect(gr.isEnabled()).toBe(false);
    expect(gr.isShortcutListenerBound()).toBe(false);
    expect(spoken).toHaveLength(0);

    const dock = document.getElementById('gr-reader-dock');
    expect(dock).not.toBeNull();
    expect(dock.hidden).toBe(true);
    expect(dock.textContent).toContain('NVDA');
    expect(dock.textContent).toContain('JAWS');
    expect(dock.textContent).toContain('VoiceOver');
    expect(dock.textContent).toContain('ChromeVox');

    const launchBtn = document.getElementById('gr-launch-btn');
    expect(launchBtn).not.toBeNull();
    expect(launchBtn.hidden).toBe(false);
    expect(launchBtn.getAttribute('aria-pressed')).toBe('false');
  });

  it('walks headings, landmarks, sections, tables, and controls with synchronized focus ring and Quick-Jump modal', () => {
    installSpeechMock();
    runScriptInWindow('packets-page.js');
    runScriptInWindow('packets_guided_reader.js');
    const gr = window.AlloPacketGuidedReader;

    expect(gr.enable()).toBe(true);
    expect(gr.isEnabled()).toBe(true);
    expect(gr.isShortcutListenerBound()).toBe(true);

    // Headings walker skips hidden headings
    const headings = gr.collectElements('heading');
    expect(headings.map((h) => h.textContent)).toEqual([
      'Guided Reading Pathway',
      'Question 1: Blend sounds',
      'Recent scores',
    ]);

    const firstH = gr.next('heading');
    expect(firstH.textContent).toBe('Guided Reading Pathway');
    expect(firstH.classList.contains('gr-current-focus')).toBe(true);
    expect(document.activeElement).toBe(firstH);
    expect(document.getElementById('gr-status-live').textContent).toContain('Heading 1');

    const secondH = gr.next('heading');
    expect(secondH.textContent).toBe('Question 1: Blend sounds');
    expect(firstH.classList.contains('gr-current-focus')).toBe(false);
    expect(secondH.classList.contains('gr-current-focus')).toBe(true);

    const backH = gr.prev('heading');
    expect(backH).toBe(firstH);

    // Landmarks, Sections, Tables, Controls
    expect(gr.collectElements('landmark').length).toBeGreaterThanOrEqual(3);
    expect(gr.collectElements('section').length).toBeGreaterThanOrEqual(2);
    const tbl = gr.next('table');
    expect(tbl.tagName).toBe('TABLE');
    expect(document.getElementById('gr-status-live').textContent).toContain('Weekly mastery');
    expect(gr.collectElements('control').length).toBeGreaterThanOrEqual(2);

    // Quick-Jump modal
    expect(gr.openQuickJump('heading')).toBe(true);
    const modal = document.getElementById('gr-quick-jump-modal');
    expect(modal.hidden).toBe(false);
    const qjItems = modal.querySelectorAll('.gr-qj-item');
    expect(qjItems.length).toBe(3);

    // Activate 3rd heading from modal -> closes modal and focuses heading
    qjItems[2].click();
    expect(modal.hidden).toBe(true);
    expect(document.activeElement.textContent).toBe('Recent scores');
    expect(document.activeElement.classList.contains('gr-current-focus')).toBe(true);

    // Open modal again and close via Escape
    gr.openQuickJump('table');
    expect(modal.hidden).toBe(false);
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    expect(modal.hidden).toBe(true);
  });

  it('supports offline local-only speech (0.6x-2.0x), Pause, Resume, Repeat, Escape-Stop, and fluid rem reflow', () => {
    const { mockSynth, spoken } = installSpeechMock();
    runScriptInWindow('packets-page.js');
    runScriptInWindow('packets_guided_reader.js');
    const gr = window.AlloPacketGuidedReader;
    gr.enable();

    // Rate labels & clamping 0.6x - 2.0x
    const rateLabels = Array.from(document.getElementById('gr-rate-select').options).map((o) => o.textContent);
    expect(rateLabels).toEqual(['0.6x', '0.8x', '1.0x', '1.25x', '1.5x', '1.75x', '2.0x']);
    expect(gr.setRate(0.2)).toBe(0.6);
    expect(gr.setRate(3.0)).toBe(2.0);
    expect(gr.setRate(1.5)).toBe(1.5);

    gr.next('heading');
    expect(gr.speakCurrent()).toBe(true);
    expect(spoken).toHaveLength(1);
    expect(spoken[0].rate).toBe(1.5);
    expect(spoken[0].voice.localService).toBe(true);

    expect(gr.pause()).toBe(true);
    expect(mockSynth.pause).toHaveBeenCalledTimes(1);
    expect(gr.resume()).toBe(true);
    expect(mockSynth.resume).toHaveBeenCalledTimes(1);

    expect(gr.repeat()).toBe(true);
    expect(spoken).toHaveLength(2);

    // Escape stops speech
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    expect(mockSynth.cancel).toHaveBeenCalled();
    expect(gr.getState().speaking).toBe(false);

    // Fluid rem low-vision reflow controls
    expect(gr.setReflow(125)).toBe(125);
    expect(document.documentElement.getAttribute('data-gr-reflow')).toBe('125');
    expect(gr.setReflow(150)).toBe(150);
    expect(document.documentElement.getAttribute('data-gr-reflow')).toBe('150');
    expect(gr.setReflow(200)).toBe(200);
    expect(document.documentElement.getAttribute('data-gr-reflow')).toBe('200');
    expect(gr.setReflow(100)).toBe(100);
    expect(document.documentElement.getAttribute('data-gr-reflow')).toBeNull();
  });

  it('rejects remote-only voices so speech stays strictly offline', () => {
    const { spoken } = installSpeechMock([
      { name: 'Cloud Voice', lang: 'en-US', localService: false, default: true },
    ]);
    runScriptInWindow('packets-page.js');
    runScriptInWindow('packets_guided_reader.js');
    const gr = window.AlloPacketGuidedReader;
    gr.enable();
    gr.next('heading');
    expect(gr.speakCurrent()).toBe(false);
    expect(spoken).toHaveLength(0);
    expect(document.getElementById('gr-status-live').textContent).toContain('No local offline speech voice');
  });

  it('enforces HARD MUTUAL EXCLUSION when srQuiet is enabled', () => {
    const { mockSynth } = installSpeechMock();
    runScriptInWindow('packets-page.js');
    runScriptInWindow('packets_guided_reader.js');
    const gr = window.AlloPacketGuidedReader;

    gr.enable();
    gr.next('heading');
    gr.speakCurrent();
    expect(gr.isEnabled()).toBe(true);
    expect(gr.isShortcutListenerBound()).toBe(true);
    expect(document.querySelector('.gr-current-focus')).not.toBeNull();

    // Turning on srQuiet immediately stops playback, removes shortcut listeners, clears focus ring, and hides Guided Reader + launch toggle
    window.AlloPacketUdl.setPref('srQuiet', true);

    expect(mockSynth.cancel).toHaveBeenCalled();
    expect(gr.isEnabled()).toBe(false);
    expect(gr.isShortcutListenerBound()).toBe(false);
    expect(document.querySelector('.gr-current-focus')).toBeNull();
    expect(document.getElementById('gr-reader-dock').hidden).toBe(true);
    expect(document.getElementById('gr-launch-btn').hidden).toBe(true);

    // Attempting to enable while srQuiet is active must fail safely
    expect(gr.enable()).toBe(false);
    expect(gr.isEnabled()).toBe(false);
    expect(gr.isShortcutListenerBound()).toBe(false);

    // Turning srQuiet back off restores launch button, while Guided Reader stays OFF until opted in
    window.AlloPacketUdl.setPref('srQuiet', false);
    expect(document.getElementById('gr-launch-btn').hidden).toBe(false);
    expect(gr.isEnabled()).toBe(false);
    expect(document.getElementById('gr-reader-dock').hidden).toBe(true);
  });
});
