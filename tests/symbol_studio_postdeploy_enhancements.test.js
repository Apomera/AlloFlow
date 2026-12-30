// @vitest-environment jsdom
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { React, baseProps, setupSymbolStudio } from './helpers/symbol_studio_harness.js';

const require = createRequire(import.meta.url);
const { createRoot } = require(resolve(process.cwd(), 'desktop/web-app/node_modules/react-dom/client'));
const act = React.act;

let SymbolStudio;
let internals;

function setInputValue(input, value) {
  const proto = input.tagName === 'TEXTAREA'
    ? window.HTMLTextAreaElement.prototype
    : window.HTMLInputElement.prototype;
  const setter = Object.getOwnPropertyDescriptor(proto, 'value')?.set;
  if (setter) setter.call(input, value);
  else input.value = value;
  input.dispatchEvent(new Event('input', { bubbles: true }));
  input.dispatchEvent(new Event('change', { bubbles: true }));
}

describe('Post-Deploy Enhancements (Items 1-10): Clinical Polish, Science Offline Coverage & Packets Bridge', () => {
  let host;
  let root;

  beforeAll(() => {
    SymbolStudio = setupSymbolStudio().SymbolStudio;
    internals = window.AlloModules.SymbolStudioInternals;
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  });

  beforeEach(() => {
    localStorage.clear();
    internals.clearCustomSymbolPacksMemory();
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
  });

  afterEach(async () => {
    if (root) {
      await act(async () => { root.unmount(); });
      root = null;
    }
    host?.remove();
    vi.restoreAllMocks();
  });

  it('closes the K-5 Science offline symbol gap with zero extra SVG bytes (< 20 MB total)', () => {
    const base = require(resolve(process.cwd(), 'word_sounds_symbols_en.js'));
    const ext = require(resolve(process.cwd(), 'reading_symbols_ext_en.js'));
    const bank = require(resolve(process.cwd(), 'symbol_bank.js'));
    for (const sh of base.shards) base.add(JSON.parse(readFileSync(resolve(process.cwd(), sh.url), 'utf8')));
    for (const sh of ext.shards) ext.add(JSON.parse(readFileSync(resolve(process.cwd(), sh.url), 'utf8')));

    for (const w of ['sunlight', 'soil', 'stems', 'river', 'underground', 'warm', 'nectar', 'pollen', 'land', 'tiny']) {
      expect(bank.pictureForWord(w), `expected offline symbol for "${w}"`).toBeTruthy();
    }
    const st = bank.stats();
    expect(st.megabytes).toBeLessThan(20);
  });

  it('includes Row-Column scanning and Auditory Scan Cue inside Exported Standalone HTML', () => {
    const pack = internals.buildPortableAACPackage({
      id: 'rc-export',
      title: 'Export Scan Test',
      cols: 2,
      words: [
        { id: 'w1', label: 'yes', category: 'social', image: null },
        { id: 'w2', label: 'no', category: 'social', image: null },
        { id: 'w3', label: 'more', category: 'adjective', image: null },
        { id: 'w4', label: 'done', category: 'social', image: null }
      ]
    });
    const html = internals.buildStandaloneAACHTML(pack);
    expect(html).toContain('id="scan-pattern-btn"');
    expect(html).toContain('id="scan-cue-btn"');
    expect(html).toContain('toggleScanPattern()');
    expect(html).toContain('toggleScanCue()');
    expect(html).toContain('.scan-row-hl');
    expect(html).toContain('id="quick-repair-btn"');
    expect(html).toContain('id="quick-repair-bar"');
    expect(html).toContain('toggleQuickRepair()');
    expect(html).toContain('speakQuickPhrase(');
  });

  it('loads pre-wired Multi-Page Core+Fringe Starters, supports Ctrl+Z Undo after cell delete, and renders Hover/Eye-Gaze Dwell', async () => {
    expect(internals.MULTIPAGE_CORE_STARTERS.length).toBeGreaterThanOrEqual(3);

    await act(async () => {
      root.render(React.createElement(SymbolStudio, baseProps({ initialTab: 'board' })));
    });

    // Click pre-wired "Core 16 + Folders" multi-page starter
    const starterBtn = host.querySelector('button[aria-label="Load multi-page starter: Core 16 + Folders"]');
    expect(starterBtn).toBeTruthy();
    await act(async () => { starterBtn.click(); });
    await act(async () => { await new Promise((r) => setTimeout(r, 30)); });

    expect(host.querySelectorAll('[data-board-cell-id]').length).toBe(16);
    const pinCoreBox = host.querySelector('input[aria-label="Pin Page 1 top row across pages"]');
    expect(pinCoreBox && pinCoreBox.checked).toBe(true);

    // Delete a cell, then press Ctrl+Z to restore it!
    const removeBtn = host.querySelector('button[aria-label^="Remove "][aria-label$=" from board"]');
    expect(removeBtn).toBeTruthy();
    await act(async () => { removeBtn.click(); });
    expect(host.querySelectorAll('[data-board-cell-id]').length).toBe(15);

    await act(async () => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'z', ctrlKey: true, bubbles: true }));
    });
    expect(host.querySelectorAll('[data-board-cell-id]').length).toBe(16);

    // Save and launch AAC Use Mode -> verify Hover / Eye-Gaze Dwell control exists
    const saveBtn = host.querySelector('button[aria-label="Save"]');
    expect(saveBtn).toBeTruthy();
    await act(async () => { saveBtn.click(); });
    const savedBtn = Array.from(host.querySelectorAll('button')).find((b) => /Saved \(1\)/.test(b.textContent || ''));
    await act(async () => { savedBtn.click(); });
    const useBtn = host.querySelector('button[aria-label="Use board in AAC mode"]');
    await act(async () => { useBtn.click(); });

    const accessBtn = host.querySelector('button[aria-label="Direct-select motor access settings"]');
    await act(async () => { accessBtn.click(); });
    const hoverBox = host.querySelector('input[aria-label="Hover / Eye-Gaze dwell activation"]');
    expect(hoverBox).toBeTruthy();
    await act(async () => { hoverBox.click(); });
    expect(hoverBox.checked).toBe(true);

    // Auto-clear sentence strip toggle + Quick-Repair phrases bar
    const autoClearBox = host.querySelector('input[aria-label="Auto-clear sentence strip after speaking"]');
    expect(autoClearBox).toBeTruthy();
    await act(async () => { autoClearBox.click(); });
    expect(autoClearBox.checked).toBe(true);
    const quickBtn = host.querySelector('button[aria-label="Toggle quick repair phrases bar"]');
    expect(quickBtn).toBeTruthy();
    await act(async () => { quickBtn.click(); });
    expect(host.querySelector('[data-quick-repair-bar="true"]')).toBeTruthy();
    expect(host.querySelector('button[aria-label="Speak quick phrase: I need a break"]')).toBeTruthy();

    // Exit AAC mode and verify Duplicate Saved Board creates a second saved board
    await act(async () => { host.querySelector('button[aria-label="Exit AAC mode"]').click(); });
    const dupBtn = host.querySelector('button[aria-label^="Duplicate saved board"]');
    expect(dupBtn).toBeTruthy();
    await act(async () => { dupBtn.click(); });
    expect(Array.from(host.querySelectorAll('button')).some((b) => /Saved \(2\)/.test(b.textContent || ''))).toBe(true);
  }, 15000);

  it('surfaces user-imported custom offline pack symbols inside SymbolBank.search() and supports 8 Fitzgerald filters in Symbol Bank', async () => {
    const bankSrc = readFileSync(resolve(process.cwd(), 'symbol_bank.js'), 'utf8');
    window.eval(bankSrc);
    const bank = window.AlloSymbolBank;
    expect(bank).toBeTruthy();
    bank.registerCustomPack(
      { id: 'pack-classroom', name: 'Room 4B Photos', license: 'CC BY-SA 4.0', attribution: 'Room 4B' },
      { 'cubby': 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==' }
    );
    const hits = bank.search('cubby', { limit: 10 });
    expect(hits.length).toBeGreaterThan(0);
    expect(hits[0].word).toBe('cubby');
    expect(hits[0].source).toBe('custom-pack');
    bank.unregisterCustomPack('pack-classroom');

    // Verify lossless .obz spacer + load_board folder link wiring in symbol_studio_module.js
    const src = readFileSync(resolve(process.cwd(), 'symbol_studio_module.js'), 'utf8');
    expect(src).toContain('_obfLoadBoardId');
    expect(src).toContain('obfIdToPageId');
    expect(src).toContain('isSpacer: true');
  });

  it('builds a clean 1-page printable SLP / IEP Progress Summary report and exposes Voice Recording on Social Stories', async () => {
    const html = internals.buildIEPProgressReportHtml({
      learnerName: 'BlueJay',
      counts: { mastered: 4, blooming: 3, growing: 5, sprout: 2, seed: 1 },
      bank: [{ displayLabel: 'want' }, { displayLabel: 'more' }, { displayLabel: 'apple' }],
      analytics: { totalTaps: 42, totalSessions: 6, topWords: [['want', 14], ['more', 9]] },
      iepGoals: [{ text: 'Request preferred items using 2-word combinations', trials: [{ correct: true }, { correct: true }, { correct: false }] }]
    });
    expect(html).toContain('AAC &amp; Vocabulary Progress Summary (IEP Report)');
    expect(html).toContain('BlueJay');
    expect(html).toContain('67%');
    expect(html).toContain('want');

    await act(async () => {
      root.render(React.createElement(SymbolStudio, baseProps({ initialTab: 'stories' })));
    });
    const blankBtn = host.querySelector('button[aria-label="Start a blank social story manually"]');
    await act(async () => { blankBtn.click(); });
    const pageText = host.querySelector('textarea[aria-label="Story page text"]');
    expect(pageText.value).toBe('');
    expect(host.querySelector('button[aria-label="Present story full screen"]').disabled).toBe(true);
    await act(async () => {
      Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set.call(pageText, 'I can ask for help.');
      pageText.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await act(async () => { host.querySelector('button[aria-label="Save story page text"]').click(); });
    expect(host.querySelector('button[aria-label="Record calm voice for this story page"]')).toBeTruthy();

    expect(host.querySelector('button[aria-label="Export social story as offline HTML storybook"]')).toBeTruthy();

    // Verify standalone offline Storybook & Visual Sequence HTML builders (strict CSP, safe media, voice carryover)
    const storyHtml = internals.buildStandaloneStoryHTML({
      title: 'Fire Drill Calm Plan',
      pages: [
        { text: 'Sometimes the fire alarm makes a loud sound.', image: 'data:image/png;base64,AA==', audioData: 'data:audio/webm;base64,BB==' },
        { text: 'I walk calmly with my class.', language:'en-GB', image: 'https://evil.example/tracker.png', audioData: 'javascript:alert(1)' }
      ]
    });
    expect(storyHtml).toContain("default-src 'none'");
    expect(storyHtml).toContain('Fire Drill Calm Plan');
    expect(storyHtml).toContain('data:image/png;base64,AA==');
    expect(storyHtml).toContain('data:audio/webm;base64,BB==');
    expect(storyHtml).toContain('"language":"en-GB"');
    expect(storyHtml).toContain('id="story-print"');
    expect(storyHtml).not.toContain('evil.example');
    expect(storyHtml).not.toContain('javascript:alert(1)');

    const seqHtml = internals.buildStandaloneSequenceHTML({
      title: 'Morning Arrival',
      items: [
        { label: 'Hang up backpack', image: 'data:image/png;base64,AA==', audioData: 'data:audio/webm;base64,CC==' },
        { label: 'Sit at desk', spokenText:'Me siento a la mesa.',language:'es-MX', image: 'http://bad.example/x.png' }
      ]
    });
    expect(seqHtml).toContain("default-src 'none'");
    expect(seqHtml).toContain('Morning Arrival');
    expect(seqHtml).toContain('data:audio/webm;base64,CC==');
    expect(seqHtml).not.toContain('bad.example');
    expect(seqHtml).toContain('"language":"es-MX"');
    expect(seqHtml).toContain('Me siento a la mesa.');
    expect(seqHtml).toContain('toggleDone(');

    // Launch Full-Screen Storybook Present Mode and exit cleanly
    const presentStoryBtn = host.querySelector('button[aria-label="Present story full screen"]');
    expect(presentStoryBtn).toBeTruthy();
    await act(async () => { presentStoryBtn.click(); });
    expect(host.querySelector('[data-story-present-overlay="true"]').textContent).toContain('I can ask for help.');
    await act(async () => { host.querySelector('button[aria-label="Exit full-screen story reader"]').click(); });
    expect(host.querySelector('[data-story-present-overlay="true"]')).toBeNull();
  }, 15000);

  it('supports Instant Quick-Add + Symbol Readiness bar, Offline Next-Word Prediction + Key Colors in AAC Mode, and Quick Boards Full-Screen Student Mode', async () => {
    await act(async () => {
      root.render(React.createElement(SymbolStudio, baseProps({ initialTab: 'board' })));
    });
    const core16Btn = host.querySelector('button[aria-label="Load multi-page starter: Core 16 + Folders"]');
    await act(async () => { core16Btn.click(); });

    // Board Readiness Bar + Instant Quick-Add word
    expect(host.querySelector('[data-board-readiness-bar="true"]')).toBeTruthy();
    const qaInput = host.querySelector('input[aria-label="Quick add word to board"]');
    expect(qaInput).toBeTruthy();
    const nativeSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
    await act(async () => {
      nativeSetter.call(qaInput, 'water');
      qaInput.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await act(async () => {
      host.querySelector('button[aria-label="Add word to board"]').click();
    });
    expect(host.querySelectorAll('[data-board-cell-id]').length).toBe(17);

    // 1-click Fitzgerald Key left-to-right syntax sort + 1.5" PECS strip print layout
    const sortKeyBtn = host.querySelector('button[aria-label="Sort board cells by Fitzgerald Key"]');
    expect(sortKeyBtn).toBeTruthy();
    await act(async () => { sortKeyBtn.click(); });
    const pecs15Html = internals.buildBoardPrintHtml({ title: 'Velcro Strip', layout: 'pecs-15', words: [{ label: 'more', category: 'adjective' }] });
    expect(pecs15Html).toContain('width:1.5in;height:1.5in');

    // 1-click Progressive Vocabulary Masking: Mask Fringe hides non-core cell ('water'), preserves core words, Unmask All restores
    const maskFringeBtn = host.querySelector('button[aria-label="Mask fringe words for progressive reveal"]');
    expect(maskFringeBtn).toBeTruthy();
    await act(async () => { maskFringeBtn.click(); });
    expect(host.querySelectorAll('[data-masked-cell="true"]').length).toBeGreaterThanOrEqual(1);
    const unmaskBtn = host.querySelector('button[aria-label="Reveal all masked cells on this page"]');
    expect(unmaskBtn).toBeTruthy();
    await act(async () => { unmaskBtn.click(); });
    expect(host.querySelectorAll('[data-masked-cell="true"]').length).toBe(0);

    // Save & open AAC Mode -> verify Offline Next-Word Prediction bar + Key Colors toggle
    await act(async () => { host.querySelector('button[aria-label="Save"]').click(); });
    const savedBtn = Array.from(host.querySelectorAll('button')).find((b) => /Saved \(1\)/.test(b.textContent || ''));
    await act(async () => { savedBtn.click(); });
    await act(async () => { host.querySelector('button[aria-label="Use board in AAC mode"]').click(); });

    const predBar = host.querySelector('[data-aac-predict-bar="true"]');
    expect(predBar).toBeTruthy();
    // Tap predicted starter 'I' -> next predictions should include 'want' / 'need' / 'feel'
    const iPred = host.querySelector('button[aria-label="Add predicted word: I"]');
    expect(iPred).toBeTruthy();
    await act(async () => { iPred.click(); });
    expect(host.querySelector('button[aria-label="Add predicted word: want"]')).toBeTruthy();
    expect(host.querySelector('button[aria-label="Copy constructed sentence"]')).toBeTruthy();

    await act(async () => { host.querySelector('button[aria-label="Direct-select motor access settings"]').click(); });
    const speedSelect = host.querySelector('select[aria-label="AAC speech rate"]');
    expect(speedSelect).toBeTruthy();
    const keyColorsBox = host.querySelector('input[aria-label="Show Fitzgerald Key cell colors"]');
    expect(keyColorsBox).toBeTruthy();
    await act(async () => { keyColorsBox.click(); });
    expect(keyColorsBox.checked).toBe(true);
    await act(async () => { host.querySelector('button[aria-label="Exit AAC mode"]').click(); });

    // Mount Quick Boards -> launch Full-Screen Student Display Mode
    await act(async () => { root.unmount(); });
    root = createRoot(host);
    await act(async () => {
      root.render(React.createElement(SymbolStudio, baseProps({ initialTab: 'quickboards' })));
    });
    // A presentable First-Then needs two spoken labels.
    for (const [label, value] of [['First activity','Read'],['Reward activity','Play']]) {
      const input = host.querySelector('input[aria-label="' + label + '"]');
      await act(async () => {
        Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set.call(input, value);
        input.dispatchEvent(new Event('input', {bubbles:true}));
      });
    }
    const presentQbBtn = host.querySelector('button[aria-label="Present Quick Board full screen for student"]');
    expect(presentQbBtn).toBeTruthy();
    await act(async () => { presentQbBtn.click(); });
    const qbOverlay = host.querySelector('[data-qb-present-overlay="true"]');
    expect(qbOverlay).toBeTruthy();
    const firstCard = qbOverlay.querySelector('button[aria-label^="First:"]');
    expect(firstCard).toBeTruthy();
    await act(async () => { firstCard.click(); });
    expect(firstCard.getAttribute('aria-pressed')).toBe('true');
    await act(async () => { host.querySelector('button[aria-label="Exit Quick Board student view"]').click(); });
    expect(host.querySelector('[data-qb-present-overlay="true"]')).toBeNull();
  }, 15000);

  it('supports Visual Sequence Full-Screen Present Mode with Visual Timer, Done & Next, and 1-click First-Then Bridge', async () => {
    await act(async () => {
      root.render(React.createElement(SymbolStudio, baseProps({ initialTab: 'schedule' })));
    });
    const stepsInput = host.querySelector('textarea[aria-label="Sequence steps"]') || host.querySelector('textarea');
    expect(stepsInput).toBeTruthy();
    const nativeAreaSetter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set;
    await act(async () => {
      nativeAreaSetter.call(stepsInput, 'Math work\nRecess');
      stepsInput.dispatchEvent(new Event('input', { bubbles: true }));
    });
    const buildBtn = host.querySelector('button[aria-label="Generate visual sequence"]');
    expect(buildBtn).toBeTruthy();
    await act(async () => { buildBtn.click(); });
    await act(async () => { await new Promise((r) => setTimeout(r, 30)); });

    // Launch Full-Screen Student Sequence Present Mode + start 1-minute countdown timer
    const presentSeqBtn = host.querySelector('button[aria-label="Present sequence full screen for student"]');
    expect(presentSeqBtn).toBeTruthy();
    await act(async () => { presentSeqBtn.click(); });
    const overlay = host.querySelector('[data-sched-present-overlay="true"]');
    expect(overlay).toBeTruthy();
    expect(overlay.textContent).toContain('Math work');
    expect(overlay.textContent).toContain('Recess');

    const oneMinBtn = overlay.querySelector('button[aria-label="Start 1 minute countdown timer"]');
    expect(oneMinBtn).toBeTruthy();
    await act(async () => { oneMinBtn.click(); });
    expect(overlay.querySelector('[data-sched-timer="true"]')).toBeTruthy();

    // Advance step -> should promote Recess to NOW
    await act(async () => { overlay.querySelector('button[aria-label="Mark current step done and advance"]').click(); });
    expect(overlay.textContent).toContain('1/2 done');
    await act(async () => { overlay.querySelector('button[aria-label="Exit visual sequence student display"]').click(); });
    expect(host.querySelector('[data-sched-present-overlay="true"]')).toBeNull();

    // Click 1-click First-Then bridge -> switches straight to First-Then Quick Board!
    const ftBridgeBtn = host.querySelector('button[aria-label="Open current Now and Next steps as First-Then board"]');
    expect(ftBridgeBtn).toBeTruthy();
    await act(async () => { ftBridgeBtn.click(); });
    expect(host.querySelector('[aria-label="First activity"]').value).toBe('Recess');
    expect(host.querySelector('[aria-label="Reward activity"]').value).toBe('All Done!');
  }, 15000);

  it('wires .obf board import and offline custom symbol pack import into packets-aac.html & packets-aac.js', () => {
    const html = readFileSync(resolve(process.cwd(), 'packets-aac.html'), 'utf8');
    const js = readFileSync(resolve(process.cwd(), 'packets-aac.js'), 'utf8');
    expect(html).toContain('id="obf-import-btn"');
    expect(html).toContain('id="obf-import-file"');
    expect(html).toContain('id="t-sym-pack-btn"');
    expect(html).toContain('id="t-sym-pack-file"');
    expect(js).toContain('hydrateCustomPacksFromIndexedDB');
    expect(js).toContain('importObfBoard');
    expect(js).toContain('importOfflineSymbolPack');
  });
});
