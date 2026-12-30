// @vitest-environment jsdom
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { React, baseProps, setupSymbolStudio } from './helpers/symbol_studio_harness.js';
import { indexOfOrThrow } from './helpers/anchored_slice.js';

const require = createRequire(import.meta.url);
const { createRoot } = require(resolve(process.cwd(), 'desktop/web-app/node_modules/react-dom/client'));
const act = React.act;

let SymbolStudio;
let internals;

const SAFE_SVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#4f46e5"/></svg>';
const EVIL_SVG = '<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>';
const SAFE_DATA_SVG = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(SAFE_SVG);

describe('Symbol Studio Phase 4 + Offline Symbol Packs + Expanded Open-Access Bank', () => {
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
    internals.clearCustomSymbolPacksMemory();
    host?.remove();
    vi.restoreAllMocks();
  });

  it('ships massively expanded commercial-safe offline SymbolBank (>= 6,000 words, >= 2,900 SVGs, < 20 MB)', () => {
    const base = require(resolve(process.cwd(), 'word_sounds_symbols_en.js'));
    const ext = require(resolve(process.cwd(), 'reading_symbols_ext_en.js'));
    const bank = require(resolve(process.cwd(), 'symbol_bank.js'));
    for (const sh of base.shards) base.add(JSON.parse(readFileSync(resolve(process.cwd(), sh.url), 'utf8')));
    for (const sh of ext.shards) ext.add(JSON.parse(readFileSync(resolve(process.cwd(), sh.url), 'utf8')));

    const st = bank.stats();
    expect(st.words).toBeGreaterThanOrEqual(6000);
    expect(st.symbols).toBeGreaterThanOrEqual(2900);
    expect(st.megabytes).toBeLessThan(20);
    expect(bank.pictureForWord('library')).toBeTruthy();
    expect(bank.pictureForWord('bakery')).toBeTruthy();
    expect(bank.pictureForWord('microscope')).toBeTruthy();
  });

  it('parses custom offline symbol packs, blocks unsafe SVGs, tags NC licenses, and prioritizes custom packs in resolveOfflineSymbol', async () => {
    const parsed = internals.parseCustomSymbolPackJson(JSON.stringify({
      name: 'School ARASAAC Pack',
      license: 'CC BY-NC-SA 4.0',
      attribution: 'ARASAAC Pictograms',
      symbols: {
        photosynthesis: SAFE_SVG,
        evil_script: EVIL_SVG
      }
    }));

    expect(parsed.meta.name).toBe('School ARASAAC Pack');
    expect(parsed.meta.count).toBe(1);
    expect(parsed.meta.rejected).toBe(1);
    expect(parsed.meta.nonCommercial).toBe(true);
    expect(parsed.symbols.photosynthesis).toMatch(/^data:image\/svg\+xml;charset=utf-8,/);
    expect(parsed.symbols.evil_script).toBeUndefined();

    internals.registerCustomSymbolPackInMemory(parsed.meta, parsed.symbols);
    const resolved = await internals.resolveOfflineSymbol('photosynthesis');
    expect(resolved).toBeTruthy();
    expect(resolved.source).toBe('custom-pack');
    expect(resolved.attribution.nonCommercial).toBe(true);
    expect(resolved.attribution.notice).toContain('Not for sale');
  });

  it('keeps Phase 4 Lesson-to-AAC controls hidden when no lesson is active, and builds boards & sequences offline when active', async () => {
    // 1. Without activeLessonText, zero extra button clutter appears
    await act(async () => {
      root.render(React.createElement(SymbolStudio, baseProps({ initialTab: 'board' })));
    });
    expect(host.querySelector('button[aria-label="Build board from active lesson"]')).toBeNull();

    // 2. With activeLessonText, the offline Lesson-to-AAC bridge works in 1 click without AI
    const lessonText = '1. Observe the green leaves under sunlight.\n2. Water the roots and garden plants.\n3. Record butterfly and flower growth in your science notebook.';
    await act(async () => {
      root.render(React.createElement(SymbolStudio, baseProps({
        initialTab: 'board',
        activeLessonText: lessonText,
        activeLessonTitle: 'Plant Science Lab'
      })));
    });

    const fromLessonBtn = host.querySelector('button[aria-label="Build board from active lesson"]');
    expect(fromLessonBtn).toBeTruthy();
    await act(async () => { fromLessonBtn.click(); });
    await act(async () => { await new Promise((r) => setTimeout(r, 40)); });

    const cells = host.querySelectorAll('[data-board-cell-id]');
    expect(cells.length).toBeGreaterThanOrEqual(5);
    const titleInput = host.querySelector('input[aria-label="Board title"]');
    expect(titleInput.value).toContain('Plant Science Lab');

    // 3. Switch to Sequences tab and pull steps from the active lesson
    const seqTab = host.querySelector('#ss-tab-schedule');
    await act(async () => { seqTab.click(); });
    const pullStepsBtn = host.querySelector('button[aria-label="Pull steps from active lesson"]');
    expect(pullStepsBtn).toBeTruthy();
    await act(async () => { pullStepsBtn.click(); });
    await act(async () => { await new Promise((r) => setTimeout(r, 40)); });

    const stepsArea = host.querySelector('textarea[aria-label="Sequence steps, one per line"]');
    expect(stepsArea.value).toContain('Observe the green leaves');
    expect(stepsArea.value).toContain('Water the roots');
  }, 15000);

  it('preserves safe bounded step images when pushing Visual Sequences to Live Sessions', async () => {
    const pushed = [];
    const savedSchedule = {
      id: 'seq-live-1',
      title: 'Morning Routine',
      items: [
        { id: 's1', label: 'wash hands', image: SAFE_DATA_SVG },
        { id: 's2', label: 'huge photo', image: 'data:image/png;base64,' + 'A'.repeat(60000) }
      ]
    };
    localStorage.setItem('alloSchedules', JSON.stringify([savedSchedule]));

    await act(async () => {
      root.render(React.createElement(SymbolStudio, baseProps({
        initialTab: 'schedule',
        liveSession: {
          active: true,
          push: async (payload) => { pushed.push(payload); }
        }
      })));
    });

    const savedBtn = host.querySelector('button[aria-label="Toggle saved sequences"]');
    expect(savedBtn).toBeTruthy();
    await act(async () => { savedBtn.click(); });

    const pushBtn = host.querySelector('button[aria-label="Push sequence to student screens"]');
    expect(pushBtn).toBeTruthy();
    await act(async () => { pushBtn.click(); });
    await act(async () => { await new Promise((r) => setTimeout(r, 20)); });

    expect(pushed.length).toBe(1);
    expect(pushed[0].type).toBe('schedule');
    expect(pushed[0].items[0].image).toMatch(/^data:image\/svg\+xml;base64,/); // compact safe SVG preserved!
    expect(pushed[0].items[1].image).toBeNull(); // > 48 KB image safely bounded out!
  }, 15000);

  it('wires activeLessonText in AlloFlowANTI.txt strictly inside the lazy SymbolStudio CDNModuleGate (zero impact on non-users)', () => {
    const hostSrc = readFileSync(resolve(process.cwd(), 'AlloFlowANTI.txt'), 'utf8');
    const gateStart = indexOfOrThrow(hostSrc, '<CDNModuleGate moduleKey="SymbolStudio"');
    const gateEnd = indexOfOrThrow(hostSrc, '</CDNModuleGate>', { from: gateStart });
    expect(gateStart).toBeGreaterThan(0);
    const gateBlock = hostSrc.slice(gateStart, gateEnd);
    expect(gateBlock).toContain('activeLessonText:');
    expect(gateBlock).toContain('activeLessonTitle:');
  });
});
