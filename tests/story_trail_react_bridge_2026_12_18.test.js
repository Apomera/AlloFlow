import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';
import { sliceBetween } from './helpers/anchored_slice.js';

const require = createRequire(import.meta.url);
const engine = require('../packets_story_trail.js');

function transformJsx(jsxSource) {
  return execFileSync(
    process.execPath,
    ['-e', "let s='';process.stdin.setEncoding('utf8');process.stdin.on('data',d=>s+=d);process.stdin.on('end',()=>process.stdout.write(require('esbuild').transformSync(s,{loader:'jsx',format:'cjs'}).code));"],
    { input: jsxSource, encoding: 'utf8' }
  );
}

const ROOT = process.cwd();
const SRC_PATH = path.join(ROOT, 'desktop', 'web-app', 'src', 'story_trail_cottage.jsx');

describe('Story Trail React bridge (WordwrightCottagePanel)', () => {
  it('stays offline, zero-AI, and free of unsafe DOM or network calls', () => {
    const src = fs.readFileSync(SRC_PATH, 'utf8');
    expect(src).toContain('./packets_story_trail.js');
    expect(src).toContain('./packets_di_example_builder.js');
    expect(src).toContain('./packets-story-trail.css');
    expect(src).toContain('export function WordwrightCottagePanel');
    expect(src).toContain('export function convertHavenRewardToSouvenir');
    expect(src).toContain('export function ensureStoryTrailAssets');
    expect(src).toContain('exportBackupJson');
    expect(src).toContain('Save Cottage Backup (.json)');
    expect(src).toContain('getWorksheetHtml');
    expect(src).toContain('Print Trail Map &amp; Cards (.html)');
    expect(src).toContain('buildTeacherPrepHtml');
    expect(src).toContain('Print Teacher Prep (.html)');
    expect(src).toContain('buildStandaloneStoryTrailHtml');
    expect(src).toContain('Download 1-file Student Story Trail (.html)');
    expect(src).toContain('importBackupJson');
    expect(src).toContain('className="st-sr-only"');
    expect(src).toContain('ctrl.destroy()');
    expect(src).toContain('diScript.async = false;');
    expect(src).toContain('script.async = false;');
    expect(src).toContain('if (!ctrlRef.current) return;');
    expect(src).toContain('if (imported && imported.ok && imported.item)');
    expect(src).toContain('${imported.item.name}');
    expect(src).toContain('onRunCompleteRef');
    expect(src).toContain('onExportResultRef');
    expect(src).toContain('onListeningChange:');
    expect(src).toContain('onSoundList:');
    expect(src).toContain('getCurrentConfig');
    expect(src).toContain('mountedConfigKeyRef');
    expect(src).not.toContain('}, [ready, initialConfig, onRunComplete, onExportResult]);');
    expect(src).toContain('__proto__');
    expect(src).toContain('homeLang:');
    expect(src).toContain('soundBook:');
    expect(src).toContain('lessonRecordings');
    expect(src).toContain('saved memor');
    expect(src).toContain('dimmed light');
    expect(src).toContain('serializeRunVocabLines(curRun)');
    expect(src).toContain('getUdlPrefs');
    expect(src).toContain('defaultUdl:');
    expect(src).not.toContain('curRun.vocabEntries');

    const codeOnly = src.replace(/^\s*\/\/.*$/gm, '');
    expect(codeOnly).not.toMatch(/\binnerHTML\b|\bouterHTML\b|\beval\s*\(|\bfetch\s*\(|window\.(?:prompt|confirm|alert)\s*\(/);
  });

  it('deterministically converts private havenRewards into deduplicated cottage souvenirs', () => {
    // Load the helper body cleanly via dynamic Function check with minimal stubs (zero JSX transform needed)
    const src = fs.readFileSync(SRC_PATH, 'utf8');
    const fnSrc = sliceBetween(
      src,
      'export function convertHavenRewardToSouvenir(',
      '\nexport function serializeRunVocabLines(',
      { file: 'story_trail_cottage.jsx', label: 'convertHavenRewardToSouvenir' }
    ).replace('export function ', 'function ');
    const convert = new Function(`${fnSrc}\nreturn convertHavenRewardToSouvenir;`)();

    const empty = { unlockedIds: [] };
    const reward = { id: 'rw-101', reasonId: 'kind-peer', label: 'Helped a classmate read' };
    const a = convert(reward, empty, engine, []);
    const b = convert(reward, empty, engine, []);
    expect(a.ok).toBe(true);
    expect(a.item.id).toBe(b.item.id);
    expect(a.nextSeenIds).toEqual(['rw-101']);

    // Deduplicated once seen
    expect(convert(reward, empty, engine, a.nextSeenIds)).toEqual({ ok: false, reason: 'already_seen' });

    // Invalid inputs rejected safely
    expect(convert(null, empty, engine, []).ok).toBe(false);
    expect(convert({ reasonId: 'x' }, empty, engine, []).reason).toBe('missing_id');
    expect(convert(reward, empty, null, []).reason).toBe('engine_missing');
  });

  it('M66: reconstructs custom vocab definitions and sentence blanks from live Story Trail runs for standalone export', () => {
    const src = fs.readFileSync(SRC_PATH, 'utf8');
    const fnSrc = sliceBetween(
      src,
      'export function serializeRunVocabLines(',
      '\nexport function buildRunDiagSummary(',
      { file: 'story_trail_cottage.jsx', label: 'serializeRunVocabLines' }
    ).replace('export function ', 'function ');
    const serialize = new Function('PROTO_BLOCK', `${fnSrc}\nreturn serializeRunVocabLines;`)(
      { __proto__: 1, constructor: 1, prototype: 1 }
    );

    const run = engine.createStoryRun({
      subject: 'vocab',
      words: 'glacier | slow-moving mass of ice | The ___ carved a wide valley.\nmoraine | ridge of rocks left by moving ice',
      seed: 'm66-vocab',
      title: 'Ice Landforms'
    });
    const serialized = serialize(run);
    expect(serialized).toContain('glacier | slow-moving mass of ice | The ___ carved a wide valley.');
    expect(serialized).toContain('moraine | ridge of rocks left by moving ice');

    const html = engine.buildStandaloneStoryTrailHtml({ subject: 'vocab', words: serialized, seed: 'm66-vocab', title: 'Ice Landforms' });
    expect(html).toContain('slow-moving mass of ice');
    expect(html).toContain('The ___ carved a wide valley.');
    expect(html).toContain('ridge of rocks left by moving ice');

    expect(serialize(engine.createStoryRun({ subject: 'phonics', words: 'ship, chip', seed: 'm66-p' }))).toBeNull();
    expect(serialize(null)).toBeNull();
  });

  it('M68: includes scaffold diagnostic summary in React Teacher Prep HTML export', () => {
    const src = fs.readFileSync(SRC_PATH, 'utf8');
    expect(src).toContain('buildRunDiagSummary(api, curRun, window)');
    const fnSrc = sliceBetween(
      src,
      'export function buildRunDiagSummary(',
      '\nexport function WordwrightCottagePanel(',
      { file: 'story_trail_cottage.jsx', label: 'buildRunDiagSummary' }
    ).replace('export function ', 'function ');
    const buildDiag = new Function(`${fnSrc}\nreturn buildRunDiagSummary;`)();

    const mathRun = engine.createStoryRun({ subject: 'math', words: '6 + 4, 14 + 8, 35 + 18', seed: 'm68-diag' });
    const diagText = buildDiag(engine, mathRun, {});
    expect(diagText).toContain('2/3 facts have interactive ten-frames');
    expect(diagText).toContain('1 open number line');
    expect(diagText).toContain('1 larger fact uses strategy + worked example only');
    const prepHtml = engine.buildTeacherPrepHtml(mathRun, { diagText });
    expect(prepHtml).toContain('data-st-prep-diag="1"');
    expect(prepHtml).toContain('1 open number line');
    expect(buildDiag(engine, null, {})).toBe('');
  });

  it('wires AlloWordwrightCottageModal beside legacy AlloHaven in App.jsx and byte-identical AlloFlowANTI.txt', () => {
    const appPath = path.join(ROOT, 'desktop', 'web-app', 'src', 'App.jsx');
    const antiPath = path.join(ROOT, 'desktop', 'web-app', 'src', 'AlloFlowANTI.txt');
    const appBuf = fs.readFileSync(appPath);
    const antiBuf = fs.readFileSync(antiPath);
    expect(appBuf.equals(antiBuf)).toBe(true);

    const appSrc = appBuf.toString('utf8');
    expect(appSrc).toContain("const [allohavenMode, setAllohavenMode] = useState('classic');");
    expect(appSrc).toContain('isOpen={isAlloHavenOpen && allohavenMode === \'classic\'}');
    expect(appSrc).toContain('data-allohaven-switch-cottage="1"');
    expect(appSrc).toContain('<AlloWordwrightCottageModal');
    expect(appSrc).toContain('function AlloWordwrightCottageModal(');

    const modalSrc = sliceBetween(
      appSrc,
      'function AlloWordwrightCottageModal(',
      '\nfunction App() {',
      { file: 'App.jsx', label: 'AlloWordwrightCottageModal' }
    );
    expect(modalSrc).toContain('./packets_story_trail.js');
    expect(modalSrc).toContain('./packets_di_example_builder.js');
    expect(modalSrc).toContain('./packets-story-trail.css');
    expect(modalSrc).toContain('ev.defaultPrevented');
    expect(modalSrc).toContain('dialog[open], .st-sound-shelf[open], [data-st-journal], [data-st-album], .st-plaque');
    expect(modalSrc).toContain('prevFocusRef');
    expect(modalSrc).toContain('onCloseRef');
    expect(modalSrc).toContain('}, [isOpen]);');
    expect(modalSrc).not.toContain('}, [isOpen, onClose]);');
    expect(modalSrc).toContain('}, [isOpen, ready]);');
    expect(modalSrc).not.toContain('}, [isOpen, ready, studentNickname, disableAnimations]);');
    expect(modalSrc).toContain('onListeningChange:');
    expect(modalSrc).toContain('onSoundList:');
    expect(modalSrc).toContain('getCurrentConfig');
    expect(modalSrc).toContain('closeBtnRef');
    expect(modalSrc).toContain('modalRef');
    expect(modalSrc).toContain("ev.key === 'Tab'");
    expect(modalSrc).toContain('diScript.async = false;');
    expect(modalSrc).toContain('script.async = false;');
    expect(modalSrc).toContain('if (!ctrlRef.current) return;');
    expect(modalSrc).toContain('ctrl.destroy()');
    expect(modalSrc).toContain('aria-labelledby="allohaven-cottage-modal-title"');
    expect(modalSrc).toContain('getWorksheetHtml');
    expect(modalSrc).toContain('getFamilyCardHtml');
    expect(modalSrc).toContain('getWeekStripHtml');
    expect(modalSrc).toContain('getCertificateHtml');
    expect(modalSrc).toContain('data-st-react-keys="1"');
    expect(modalSrc).toContain('buildTeacherPrepHtml');
    expect(modalSrc).toContain('inspectRunScaffolds');
    expect(modalSrc).toContain('buildStandaloneStoryTrailHtml');
    expect(modalSrc).toContain('ensureKokoroVoices');
    expect(modalSrc).toContain('exportBackupJson');
    expect(modalSrc).toContain('importBackupJson');
    expect(modalSrc).toContain('className="sr-only"');
    expect(modalSrc).toContain('__proto__');
    expect(modalSrc).toContain('stopKokoroVoice');
    expect(modalSrc).toContain('getUdlPrefs');
    expect(modalSrc).toContain('defaultUdl:');
    expect(modalSrc).not.toContain('curRun.vocabEntries');
    expect(modalSrc).not.toMatch(/\binnerHTML\b|\bouterHTML\b|\beval\s*\(|\bfetch\s*\(|window\.(?:prompt|confirm|alert)\s*\(/);
  });

  it('M87: executes AlloWordwrightCottageModal and WordwrightCottagePanel behaviorally in JSDOM + React 18', async () => {
    const webModules = path.join(ROOT, 'desktop', 'web-app');
    const React = require(require.resolve('react', { paths: [webModules] }));
    const ReactDOMClient = require(require.resolve('react-dom/client', { paths: [webModules] }));
    const { act } = React;

    const dom = new JSDOM('<!doctype html><html><head></head><body><button id="opener">Open Cottage</button><div id="root"></div></body></html>', {
      url: 'http://127.0.0.1/',
      runScripts: 'outside-only',
    });
    const prevDescriptors = {};
    const saveGlobal = (key, value) => {
      prevDescriptors[key] = Object.getOwnPropertyDescriptor(globalThis, key);
      Object.defineProperty(globalThis, key, { value, configurable: true, writable: true });
    };
    const restoreGlobals = () => {
      for (const key of Object.keys(prevDescriptors)) {
        if (prevDescriptors[key]) Object.defineProperty(globalThis, key, prevDescriptors[key]);
        else delete globalThis[key];
      }
    };

    const capturedDownloads = [];
    const origGetClientRects = dom.window.HTMLElement.prototype.getClientRects;
    dom.window.HTMLElement.prototype.getClientRects = function () {
      return this.hidden ? [] : [{ width: 10, height: 10 }];
    };
    const origCreateObjectURL = dom.window.URL.createObjectURL;
    const origRevokeObjectURL = dom.window.URL.revokeObjectURL;
    dom.window.URL.createObjectURL = (blob) => {
      capturedDownloads.push({ blob, url: `blob:m87-${capturedDownloads.length}` });
      return `blob:m87-${capturedDownloads.length - 1}`;
    };
    dom.window.URL.revokeObjectURL = () => {};
    dom.window.HTMLAnchorElement.prototype.click = function () {
      if (capturedDownloads.length) capturedDownloads[capturedDownloads.length - 1].download = this.download;
    };

    try {
      saveGlobal('IS_REACT_ACT_ENVIRONMENT', true);
      saveGlobal('window', dom.window);
      saveGlobal('document', dom.window.document);
      saveGlobal('navigator', dom.window.navigator);
      saveGlobal('HTMLElement', dom.window.HTMLElement);
      saveGlobal('Event', dom.window.Event);
      saveGlobal('KeyboardEvent', dom.window.KeyboardEvent);
      saveGlobal('Blob', dom.window.Blob);
      saveGlobal('URL', dom.window.URL);

      dom.window.eval(fs.readFileSync(path.join(ROOT, 'packets_di_example_builder.js'), 'utf8'));
      dom.window.eval(fs.readFileSync(path.join(ROOT, 'packets_story_trail.js'), 'utf8'));
      dom.window.AlloPacketStoryTrail.ensureKokoroVoices = () => Promise.resolve(null);

      // Compile AlloWordwrightCottageModal from App.jsx
      const appSrc = fs.readFileSync(path.join(ROOT, 'desktop', 'web-app', 'src', 'App.jsx'), 'utf8');
      const modalSlice = sliceBetween(
        appSrc,
        'function AlloWordwrightCottageModal(',
        '\nfunction App() {',
        { file: 'App.jsx', label: 'AlloWordwrightCottageModal' }
      );
      const modalCode = transformJsx(`${modalSlice}\nmodule.exports = AlloWordwrightCottageModal;`);
      const modalMod = { exports: null };
      new Function('React', 'useState', 'useEffect', 'useRef', 'module', modalCode)(React, React.useState, React.useEffect, React.useRef, modalMod);
      const AlloWordwrightCottageModal = modalMod.exports;

      // Seed an unseen teacher note reward before opening
      dom.window.localStorage.setItem(
        'alloflow_allohaven_classroom_reward_inbox_v1',
        JSON.stringify([{ id: 'm87-rw-1', reasonId: 'kind-peer', label: 'Helped a partner blend' }])
      );

      const doc = dom.window.document;
      const opener = doc.getElementById('opener');
      opener.focus();
      let closed = 0;
      const root = ReactDOMClient.createRoot(doc.getElementById('root'));

      await act(async () => {
        root.render(React.createElement(AlloWordwrightCottageModal, {
          isOpen: true,
          onClose: () => { closed += 1; },
          onSwitchClassic: () => {},
          studentNickname: 'Maya',
          disableAnimations: false,
        }));
      });

      // 1. Focus lands on Close button on open; unseen teacher reward imported once
      const modalStatus = () => doc.querySelector('[data-allohaven-cottage-modal="1"] > div > p[role="status"]');
      expect(doc.activeElement.textContent.trim()).toBe('Close');
      expect(modalStatus().textContent).toContain('Teacher note souvenir ready:');
      expect(JSON.parse(dom.window.localStorage.getItem('alloflow-story-trail-rewards-seen/1'))).toContain('m87-rw-1');

      // 2. Tab / Shift+Tab wrap inside modal, and yield to inner dialog[open]
      const modal = doc.querySelector('[data-allohaven-cottage-modal="1"]');
      const focusables = () => [...modal.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), summary, [tabindex]:not([tabindex="-1"])')]
        .filter((el) => el && !el.hidden && (el.offsetParent !== null || el.getClientRects().length > 0));
      const list = focusables();
      const first = list[0];
      const last = list[list.length - 1];
      last.focus();
      act(() => {
        doc.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true }));
      });
      expect(doc.activeElement).toBe(first);
      act(() => {
        doc.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: 'Tab', shiftKey: true, bubbles: true, cancelable: true }));
      });
      expect(doc.activeElement).toBe(last);

      // Open Listening library inner dialog: Tab must NOT wrap to modal outer buttons, and assigning listening updates notice + standalone export
      await act(async () => {
        doc.querySelector('[data-st-action="listen-library"]').click();
      });
      const openDialog = doc.querySelector('dialog[open]');
      expect(openDialog).toBeTruthy();
      const dlgFocusables = [...openDialog.querySelectorAll('button:not([disabled]), select:not([disabled])')];
      dlgFocusables[dlgFocusables.length - 1].focus();
      const tabEv = new dom.window.KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true });
      act(() => { doc.dispatchEvent(tabEv); });
      expect(tabEv.defaultPrevented).toBe(false);

      const assignBtn = openDialog.querySelector('[data-st-practice="listen-assign"]');
      expect(assignBtn).toBeTruthy();
      await act(async () => { assignBtn.click(); });
      expect(modalStatus().textContent).toContain('to the next student file.');

      // Close listening dialog via its close button
      await act(async () => { openDialog.querySelector('[data-st-practice="close"]').click(); });
      expect(doc.querySelector('dialog[open]')).toBeNull();

      // Export 1-file Student Story Trail and verify listening task is embedded
      capturedDownloads.length = 0;
      const standaloneBtn = [...modal.querySelectorAll('button')].find((b) => b.textContent.includes('Download 1-file Student Story Trail'));
      await act(async () => {
        standaloneBtn.click();
        await Promise.resolve();
      });
      expect(capturedDownloads.length).toBeGreaterThanOrEqual(1);
      const exportedHtml = await capturedDownloads[0].blob.text();
      expect(capturedDownloads[0].download).toBe('AlloFlow-story-trail-student.html');
      expect(exportedHtml).toContain('"listening"');

      // 3. Place pending souvenir (opens plaque), verify Escape closes plaque and Trail Journal before modal
      const placePending = doc.querySelector('[data-st-action="place-pending"]');
      expect(placePending).toBeTruthy();
      await act(async () => { placePending.click(); });
      expect(doc.querySelector('.st-plaque')).toBeTruthy();
      act(() => {
        doc.querySelector('.st-plaque').dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
      });
      expect(doc.querySelector('.st-plaque')).toBeNull();
      expect(closed).toBe(0);

      await act(async () => { doc.querySelector('[data-st-action="toggle-journal"]').click(); });
      expect(doc.querySelector('[data-st-journal]')).toBeTruthy();
      act(() => {
        doc.querySelector('[data-st-journal]').dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
      });
      expect(doc.querySelector('[data-st-journal]')).toBeNull();
      expect(closed).toBe(0);
      act(() => {
        (doc.activeElement || modal).dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
      });
      expect(closed).toBe(1);

      // Verify M133/M148 modal parity: Family Card, 5-Day Week Strip, Certificate, group landmark, and keyboard + comfort legend
      const modalGroup = modal.querySelector('[role="group"][aria-label="Story Trail printables and backups"]');
      expect(modalGroup).toBeTruthy();
      const modalKeys = modal.querySelector('[data-st-react-keys="1"]');
      expect(modalKeys).toBeTruthy();
      expect(modalKeys.textContent).toContain('Warm dusk');
      expect(modalKeys.textContent).toContain('Wide spacing');
      for (const [label, fname, snippet] of [
        ['Print Family Card (.html)', 'AlloFlow-family-card.html', 'Family At-Home Card'],
        ['Print 5-Day Week Strip (.html)', 'AlloFlow-week-strip.html', '5-Day Week Strip:'],
        ['Print Certificate (.html)', 'AlloFlow-trail-certificate.html', 'Trail Milestone Certificate']
      ]) {
        const b = [...modal.querySelectorAll('button')].find((el) => el.textContent.trim() === label);
        expect(b, `missing modal button ${label}`).toBeTruthy();
        await act(async () => { b.click(); });
        const dl = capturedDownloads[capturedDownloads.length - 1];
        expect(dl.download).toBe(fname);
        expect(await dl.blob.text()).toContain(snippet);
      }

      // 4. Start trail errand, then re-render with changed studentNickname + disableAnimations=true: stays on trail and enables reducedMotion
      await act(async () => { doc.querySelector('[data-st-action="start-trail"]').click(); });
      expect(doc.querySelector('[data-st-choice]')).toBeTruthy();
      await act(async () => {
        root.render(React.createElement(AlloWordwrightCottageModal, {
          isOpen: true,
          onClose: () => { closed += 1; },
          onSwitchClassic: () => {},
          studentNickname: 'Noah',
          disableAnimations: true,
        }));
      });
      expect(doc.querySelector('[data-st-choice]')).toBeTruthy();
      expect(doc.querySelector('[data-st-udl="reducedMotion"]').getAttribute('aria-pressed')).toBe('true');

      // 5. Closing restores focus to opener; reopening clears stale notice and does not re-import already-seen reward
      await act(async () => {
        root.render(React.createElement(AlloWordwrightCottageModal, {
          isOpen: false,
          onClose: () => { closed += 1; },
          onSwitchClassic: () => {},
          studentNickname: 'Noah',
          disableAnimations: true,
        }));
      });
      expect(doc.activeElement).toBe(opener);

      await act(async () => {
        root.render(React.createElement(AlloWordwrightCottageModal, {
          isOpen: true,
          onClose: () => { closed += 1; },
          onSwitchClassic: () => {},
          studentNickname: 'Noah',
          disableAnimations: true,
        }));
      });
      expect(modal.isConnected).toBe(false);
      expect(modalStatus()).toBeNull();
      await act(async () => { root.unmount(); });

      // 6. WordwrightCottagePanel fallback Save results (.json) downloads instead of silently no-oping
      const panelSrc = fs.readFileSync(SRC_PATH, 'utf8');
      const panelCode = transformJsx(panelSrc);
      const panelMod = { exports: {} };
      const customRequire = (id) => (id === 'react' ? React : require(id));
      new Function('require', 'module', 'exports', panelCode)(customRequire, panelMod, panelMod.exports);
      const WordwrightCottagePanel = panelMod.exports.WordwrightCottagePanel;

      const panelRoot = ReactDOMClient.createRoot(doc.getElementById('root'));
      capturedDownloads.length = 0;
      await act(async () => {
        panelRoot.render(React.createElement(WordwrightCottagePanel, {
          initialConfig: { subject: 'math', words: '6 + 4', seed: 'm87-res', stop1: 'brook', stop2: 'garden' },
        }));
      });

      await act(async () => { doc.querySelector('[data-st-action="start-trail"]').click(); });
      for (let guard = 0; guard < 18; guard++) {
        const placeBtn = doc.querySelector('[data-st-action="place-pending"], [data-st-place], [data-st-action="place-item"]');
        const saveResBtn = [...doc.querySelectorAll('button')].find((b) => b.textContent.trim() === 'Save results (.json)');
        if (saveResBtn) break;
        const choices = [...doc.querySelectorAll('[data-st-choice]')];
        if (choices.length) {
          for (const ch of choices) {
            await act(async () => { ch.click(); });
            if (doc.querySelector('[data-st-post-decode="1"]')) break;
          }
          const nBtn = doc.querySelector('[data-st-action="next-trial"]');
          if (nBtn) await act(async () => { nBtn.click(); });
          continue;
        }
        const enterBtn = doc.querySelector('[data-st-action="enter-stop"]');
        if (enterBtn) { await act(async () => { enterBtn.click(); }); continue; }
        const pickZone = doc.querySelector('[data-st-zone]:not([disabled])');
        if (placeBtn) { await act(async () => { placeBtn.click(); }); continue; }
        if (doc.querySelector('.st-pending') && pickZone) { await act(async () => { pickZone.click(); }); continue; }
        break;
      }

      const saveResBtn = [...doc.querySelectorAll('button')].find((b) => b.textContent.trim() === 'Save results (.json)');
      expect(saveResBtn).toBeTruthy();
      await act(async () => { saveResBtn.click(); });
      expect(capturedDownloads.length).toBeGreaterThanOrEqual(1);
      const lastDl = capturedDownloads[capturedDownloads.length - 1];
      expect(lastDl.download).toBe('AlloFlow-story-trail-results.json');
      expect(JSON.parse(await lastDl.blob.text()).kind).toBe('alloflow-take-home-result');
      expect(doc.querySelector('section[aria-label="Wordwright\'s Cottage Story Trail"] > p[role="status"]').textContent).toContain('Downloaded Story Trail results JSON.');

      // Verify M100/M123/M131 React panel Family Card, 5-Day Week Strip, Certificate, and keyboard legend
      expect(doc.querySelector('[data-st-react-keys="1"]')).toBeTruthy();
      const fcBtn = [...doc.querySelectorAll('button')].find((b) => b.textContent.trim() === 'Print Family Card (.html)');
      const wkBtn = [...doc.querySelectorAll('button')].find((b) => b.textContent.trim() === 'Print 5-Day Week Strip (.html)');
      const certBtn = [...doc.querySelectorAll('button')].find((b) => b.textContent.trim() === 'Print Certificate (.html)');
      expect(fcBtn).toBeTruthy();
      expect(wkBtn).toBeTruthy();
      expect(certBtn).toBeTruthy();
      await act(async () => { fcBtn.click(); });
      const fcDl = capturedDownloads[capturedDownloads.length - 1];
      expect(fcDl.download).toBe('AlloFlow-family-card.html');
      expect(await fcDl.blob.text()).toContain('Family At-Home Card');
      await act(async () => { wkBtn.click(); });
      const wkDl = capturedDownloads[capturedDownloads.length - 1];
      expect(wkDl.download).toBe('AlloFlow-week-strip.html');
      expect(await wkDl.blob.text()).toContain('5-Day Week Strip:');
      await act(async () => { certBtn.click(); });
      const certDl = capturedDownloads[capturedDownloads.length - 1];
      expect(certDl.download).toBe('AlloFlow-trail-certificate.html');
      expect(await certDl.blob.text()).toContain('Trail Milestone Certificate');

      await act(async () => { panelRoot.unmount(); });
    } finally {
      dom.window.HTMLElement.prototype.getClientRects = origGetClientRects;
      dom.window.URL.createObjectURL = origCreateObjectURL;
      dom.window.URL.revokeObjectURL = origRevokeObjectURL;
      restoreGlobals();
    }
  }, 30000);

  it('M171: exposes Warm Dusk chrome hooks on WordwrightCottagePanel and AlloWordwrightCottageModal and keeps App.jsx byte-identical to AlloFlowANTI.txt', () => {
    const css = fs.readFileSync(path.join(ROOT, 'packets-story-trail.css'), 'utf8');
    const panelSrc = fs.readFileSync(path.join(ROOT, 'desktop', 'web-app', 'src', 'story_trail_cottage.jsx'), 'utf8');
    const appBuf = fs.readFileSync(path.join(ROOT, 'desktop', 'web-app', 'src', 'App.jsx'));
    const antiBuf = fs.readFileSync(path.join(ROOT, 'desktop', 'web-app', 'src', 'AlloFlowANTI.txt'));

    expect(appBuf.equals(antiBuf)).toBe(true);
    expect(panelSrc).toContain('className="st-react-wrap"');
    expect(panelSrc).toContain('className="st-react-notice"');
    const appSrc = appBuf.toString('utf8');
    expect(appSrc).toContain('st-cottage-modal-card bg-amber-50');
    expect(appSrc).toContain('st-cottage-modal-head flex flex-wrap');

    expect(css).toContain('.st-react-wrap:has(.st-shell[data-st-dusk="1"])');
    expect(css).toContain('.st-cottage-modal-card:has(.st-shell[data-st-dusk="1"])');
    expect(css).toContain('.st-cottage-modal-card:has(.st-shell[data-st-dusk="1"]) .st-cottage-modal-head');
  });

  it('forwards new Story Mode pathways (bridge/meadow/lighthouse & stop3) in React export summary and standalone HTML exports', async () => {
    const appBuf = fs.readFileSync(path.join(ROOT, 'desktop', 'web-app', 'src', 'App.jsx'));
    const antiBuf = fs.readFileSync(path.join(ROOT, 'desktop', 'web-app', 'src', 'AlloFlowANTI.txt'));
    expect(appBuf.equals(antiBuf)).toBe(true);

    const webModules = path.join(ROOT, 'desktop', 'web-app');
    const React = require(require.resolve('react', { paths: [webModules] }));
    const ReactDOMClient = require(require.resolve('react-dom/client', { paths: [webModules] }));
    const { act } = React;

    const dom = new JSDOM('<!doctype html><html><head></head><body><div id="root"></div></body></html>', {
      url: 'http://127.0.0.1/',
      runScripts: 'outside-only',
    });
    const prevDescriptors = {};
    const saveGlobal = (key, value) => {
      prevDescriptors[key] = Object.getOwnPropertyDescriptor(globalThis, key);
      Object.defineProperty(globalThis, key, { value, configurable: true, writable: true });
    };
    const restoreGlobals = () => {
      for (const key of Object.keys(prevDescriptors)) {
        if (prevDescriptors[key]) Object.defineProperty(globalThis, key, prevDescriptors[key]);
        else delete globalThis[key];
      }
    };

    const capturedDownloads = [];
    const origCreateObjectURL = dom.window.URL.createObjectURL;
    const origRevokeObjectURL = dom.window.URL.revokeObjectURL;
    dom.window.URL.createObjectURL = (blob) => {
      capturedDownloads.push({ blob, url: `blob:pathway-${capturedDownloads.length}` });
      return `blob:pathway-${capturedDownloads.length - 1}`;
    };
    dom.window.URL.revokeObjectURL = () => {};
    dom.window.HTMLAnchorElement.prototype.click = function () {
      if (capturedDownloads.length) capturedDownloads[capturedDownloads.length - 1].download = this.download;
    };

    try {
      saveGlobal('IS_REACT_ACT_ENVIRONMENT', true);
      saveGlobal('window', dom.window);
      saveGlobal('document', dom.window.document);
      saveGlobal('navigator', dom.window.navigator);
      saveGlobal('HTMLElement', dom.window.HTMLElement);
      saveGlobal('Event', dom.window.Event);
      saveGlobal('KeyboardEvent', dom.window.KeyboardEvent);
      saveGlobal('Blob', dom.window.Blob);
      saveGlobal('URL', dom.window.URL);

      dom.window.eval(fs.readFileSync(path.join(ROOT, 'packets_di_example_builder.js'), 'utf8'));
      dom.window.eval(fs.readFileSync(path.join(ROOT, 'packets_story_trail.js'), 'utf8'));
      dom.window.AlloPacketStoryTrail.ensureKokoroVoices = () => Promise.resolve(null);

      const panelSrc = fs.readFileSync(SRC_PATH, 'utf8');
      const panelCode = transformJsx(panelSrc);
      const panelMod = { exports: {} };
      const customRequire = (id) => (id === 'react' ? React : require(id));
      new Function('require', 'module', 'exports', panelCode)(customRequire, panelMod, panelMod.exports);
      const WordwrightCottagePanel = panelMod.exports.WordwrightCottagePanel;

      const doc = dom.window.document;
      const panelRoot = ReactDOMClient.createRoot(doc.getElementById('root'));
      await act(async () => {
        panelRoot.render(React.createElement(WordwrightCottagePanel, {
          initialConfig: {
            subject: 'phonics',
            words: 'ship, chip, shop, chop',
            seed: 'react-pathway-1',
            stop1: 'bridge',
            stop2: 'meadow',
            stop3: 'lighthouse',
          },
        }));
      });

      // React Export Summary includes Route: Mill Bridge -> Meadow -> Lighthouse
      const summaryEl = doc.querySelector('[data-st-react-export-summary="1"]') || doc.querySelector('.st-react-export-summary') || doc.querySelector('section[aria-label="Wordwright\'s Cottage Story Trail"]');
      expect(summaryEl.textContent).toContain('Route: Mill Bridge \u2192 Meadow \u2192 Lighthouse');

      // Standalone 1-file Student Story Trail export forwards stop1, stop2, and stop3
      const dlBtn = [...doc.querySelectorAll('button')].find((b) => b.textContent.includes('Download 1-file Student Story Trail'));
      expect(dlBtn).toBeTruthy();
      await act(async () => {
        dlBtn.click();
        await Promise.resolve();
      });
      expect(capturedDownloads.length).toBeGreaterThanOrEqual(1);
      const html = await capturedDownloads[capturedDownloads.length - 1].blob.text();
      const cfgMatch = html.match(/var cfg=(\{.*?\});var api=window\./);
      expect(cfgMatch).toBeTruthy();
      const exportedCfg = JSON.parse(cfgMatch[1]);
      expect([exportedCfg.stop1, exportedCfg.stop2, exportedCfg.stop3]).toEqual(['bridge', 'meadow', 'lighthouse']);

      await act(async () => { panelRoot.unmount(); });

      // AlloWordwrightCottageModal also forwards stop1, stop2, stop3 when trail is launched onto a new pathway
      const appSrc = appBuf.toString('utf8');
      const modalSlice = sliceBetween(
        appSrc,
        'function AlloWordwrightCottageModal(',
        '\nfunction App() {',
        { file: 'App.jsx', label: 'AlloWordwrightCottageModal' }
      );
      const modalCode = transformJsx(`${modalSlice}\nmodule.exports = AlloWordwrightCottageModal;`);
      const modalMod = { exports: null };
      new Function('React', 'useState', 'useEffect', 'useRef', 'module', modalCode)(React, React.useState, React.useEffect, React.useRef, modalMod);
      const AlloWordwrightCottageModal = modalMod.exports;

      // Seed Day 2 lastRoute = train-garden-lantern in Maya's per-learner slot so Day 3 auto-rotates to bridge-meadow-lighthouse
      const mayaSlot = '/player-' + engine.hashSeed('story/maya').toString(36) + '-' + engine.hashSeed('maya/local').toString(36);
      dom.window.localStorage.setItem(
        engine.STORE_KEY + mayaSlot,
        JSON.stringify({ day: 3, lastRoute: ['train', 'garden', 'lantern'] })
      );
      const modalRoot = ReactDOMClient.createRoot(doc.getElementById('root'));
      await act(async () => {
        modalRoot.render(React.createElement(AlloWordwrightCottageModal, {
          isOpen: true,
          onClose: () => {},
          onSwitchClassic: () => {},
          studentNickname: 'Maya',
          disableAnimations: false,
        }));
      });

      capturedDownloads.length = 0;
      const modalDlBtn = [...doc.querySelectorAll('button')].find((b) => b.textContent.includes('Download 1-file Student Story Trail'));
      expect(modalDlBtn).toBeTruthy();
      await act(async () => {
        modalDlBtn.click();
        await Promise.resolve();
      });
      expect(capturedDownloads.length).toBeGreaterThanOrEqual(1);
      const modalHtml = await capturedDownloads[capturedDownloads.length - 1].blob.text();
      const modalCfg = JSON.parse(modalHtml.match(/var cfg=(\{.*?\});var api=window\./)[1]);
      expect(modalCfg).toBeTruthy();
      expect([modalCfg.stop1, modalCfg.stop2, modalCfg.stop3]).toEqual(['bridge', 'meadow', 'lighthouse']);

      // Phase 8 React parity: strictly verify Print Valley Passport, Print passage sheet, and live exportSummary in AlloWordwrightCottageModal
      capturedDownloads.length = 0;
      const modalPassBtn = doc.querySelector('[data-st-valley-passport="1"]');
      expect(modalPassBtn).toBeTruthy();
      expect(modalPassBtn.textContent.trim()).toBe('Print Valley Passport (.html)');
      await act(async () => { modalPassBtn.click(); });
      expect(capturedDownloads.length).toBeGreaterThanOrEqual(1);
      const modalPassDl = capturedDownloads[capturedDownloads.length - 1];
      expect(modalPassDl.download).toBe('AlloFlow-valley-passport.html');
      const modalPassHtml = await modalPassDl.blob.text();
      expect(modalPassHtml).toContain("script-src 'none'");
      expect(modalPassHtml).not.toMatch(/<script\b/i);
      expect(modalPassHtml).not.toContain('Maya');

      const modalPrintPassageBtn = doc.querySelector('[data-st-print-passage="1"]');
      expect(modalPrintPassageBtn).toBeTruthy();
      expect(modalPrintPassageBtn.textContent.trim()).toBe('Print passage sheet (.html)');
      capturedDownloads.length = 0;
      await act(async () => { modalPrintPassageBtn.click(); });
      expect(capturedDownloads.length).toBeGreaterThanOrEqual(1);
      const modalSheetHtml = await capturedDownloads[capturedDownloads.length - 1].blob.text();
      expect(modalSheetHtml).toContain("script-src 'none'");
      expect(modalSheetHtml).not.toMatch(/<script\b/i);
      expect(modalSheetHtml).toContain('data-st-print-passage="1"');

      // Live export summary & Board view on AlloWordwrightCottageModal
      await act(async () => {
        doc.querySelector('[data-st-udl="boardView"]').click();
      });
      const modalSummary = doc.querySelector('[data-st-export-summary="1"]');
      expect(modalSummary).toBeTruthy();
      expect(modalSummary.textContent).toContain('Board view');

      // Phase 9 React parity on AlloWordwrightCottageModal: Math & Sentence printable delegation via Listening Room assign
      await act(async () => { doc.querySelector('[data-st-action="listen-library"]').click(); });
      await act(async () => { doc.querySelector('[data-st-listen-tab="math"]').click(); });
      await act(async () => { doc.querySelector('[data-st-listen-card="math1"]').click(); });
      await act(async () => { doc.querySelector('[data-st-practice="listen-assign"]').click(); });
      await act(async () => { doc.querySelector('[data-st-practice="close"]').click(); });
      capturedDownloads.length = 0;
      await act(async () => { doc.querySelector('[data-st-print-passage="1"]').click(); });
      const modalMathSheet = await capturedDownloads[capturedDownloads.length - 1].blob.text();
      expect(modalMathSheet).toContain("script-src 'none'");
      expect(modalMathSheet).not.toMatch(/<script\b/i);
      expect(modalMathSheet).toContain('data-st-print-math-art="1"');

      await act(async () => { doc.querySelector('[data-st-action="listen-library"]').click(); });
      await act(async () => { doc.querySelector('[data-st-listen-tab="sentence"]').click(); });
      await act(async () => { doc.querySelector('[data-st-listen-card="sentence4"]').click(); });
      await act(async () => { doc.querySelector('[data-st-practice="listen-assign"]').click(); });
      await act(async () => { doc.querySelector('[data-st-practice="close"]').click(); });
      capturedDownloads.length = 0;
      await act(async () => { doc.querySelector('[data-st-print-passage="1"]').click(); });
      const modalSentSheet = await capturedDownloads[capturedDownloads.length - 1].blob.text();
      expect(modalSentSheet).toContain("script-src 'none'");
      expect(modalSentSheet).not.toMatch(/<script\b/i);
      expect(modalSentSheet).toContain('data-st-print-sentence-art="1"');

      await act(async () => { modalRoot.unmount(); });
      dom.window.localStorage.removeItem(engine.UDL_STORE_KEY);

      // Phase 9 React parity on AlloWordwrightCottageModal: custom-all + customPassages forwarding in export summary, print passage, and standalone HTML
      const modalCustomPair = [
        { title: 'Pond Hop', scene: 'pond', text: 'A frog hopped on a log. Splash went the pond.' },
        { title: 'Owl Moon', scene: 'owl', text: 'A quiet owl glided past tall pines.' },
      ];
      const origMountStoryTrail = dom.window.AlloPacketStoryTrail.mountStoryTrail;
      dom.window.AlloPacketStoryTrail.mountStoryTrail = function (hostEl, opts) {
        const nextOpts = Object.assign({}, opts, {
          initialConfig: Object.assign({}, (opts && opts.initialConfig) || {}, {
            listening: 'custom-all',
            customPassages: modalCustomPair,
            homeLang: 'ar',
          }),
        });
        return origMountStoryTrail.call(this, hostEl, nextOpts);
      };
      const modalCustomRoot = ReactDOMClient.createRoot(doc.getElementById('root'));
      try {
        await act(async () => {
          modalCustomRoot.render(React.createElement(AlloWordwrightCottageModal, {
            isOpen: true,
            onClose: () => {},
            onSwitchClassic: () => {},
            studentNickname: 'Maya',
            disableAnimations: false,
          }));
        });
        expect(doc.querySelector('[data-st-export-summary="1"]').textContent).toContain('All 2 saved custom passages');
        capturedDownloads.length = 0;
        const modalCustomDlBtn = [...doc.querySelectorAll('button')].find((b) => b.textContent.includes('Download 1-file Student Story Trail'));
        await act(async () => {
          modalCustomDlBtn.click();
          await Promise.resolve();
        });
        const modalCustomHtml = await capturedDownloads[capturedDownloads.length - 1].blob.text();
        const modalCustomCfg = JSON.parse(modalCustomHtml.match(/var cfg=(\{.*?\});var api=window\./)[1]);
        expect(modalCustomCfg.listening).toBe('custom-all');
        expect(modalCustomCfg.customPassages).toHaveLength(2);
        expect(modalCustomCfg.customPassages.map((p) => p.title)).toEqual(['Pond Hop', 'Owl Moon']);

        capturedDownloads.length = 0;
        await act(async () => { doc.querySelector('[data-st-print-passage="1"]').click(); });
        const modalCustomSheet = await capturedDownloads[capturedDownloads.length - 1].blob.text();
        expect(modalCustomSheet).toContain('data-st-print-passage="1"');
        expect(modalCustomSheet).toContain('Pond Hop');
        expect(modalCustomSheet).toContain('data-st-print-bilingual="1"');
        expect(modalCustomSheet).toContain('dir="rtl"');

        // Phase 11 React parity on AlloWordwrightCottageModal: Print reading pack (.html) anthology download
        const modalAnthBtn = doc.querySelector('[data-st-print-anthology="1"]');
        expect(modalAnthBtn).toBeTruthy();
        expect(modalAnthBtn.textContent.trim()).toBe('Print reading pack (.html)');
        capturedDownloads.length = 0;
        await act(async () => { modalAnthBtn.click(); });
        const modalAnthHtml = await capturedDownloads[capturedDownloads.length - 1].blob.text();
        expect(modalAnthHtml).toContain("script-src 'none'");
        expect(modalAnthHtml).not.toMatch(/<script\b/i);
        expect(modalAnthHtml).toContain('data-st-anthology-cover="1"');
        expect(modalAnthHtml).toContain('data-st-anthology-toc="1"');
        expect(modalAnthHtml).toContain('data-st-anthology-key="1"');
        expect(modalAnthHtml).toContain('data-st-print-bilingual="1"');
        expect(modalAnthHtml).toContain('dir="rtl"');
      } finally {
        dom.window.AlloPacketStoryTrail.mountStoryTrail = origMountStoryTrail;
        await act(async () => { modalCustomRoot.unmount(); });
      }
      dom.window.localStorage.removeItem(engine.UDL_STORE_KEY);

      // Phase 5-8 React parity: WordwrightCottagePanel forwards classicMechanics + read-all + Board view + Valley Passport + Passage/Math/Sentence printables
      const classicRoot = ReactDOMClient.createRoot(doc.getElementById('root'));
      capturedDownloads.length = 0;
      await act(async () => {
        classicRoot.render(React.createElement(WordwrightCottagePanel, {
          initialConfig: {
            subject: 'phonics',
            words: 'ship, chip, shop, chop',
            seed: 'react-classic-1',
            stop1: 'bridge',
            stop2: 'meadow',
            stop3: 'lighthouse',
            listening: 'read-all',
            classicMechanics: true,
          },
        }));
      });
      await act(async () => {
        doc.querySelector('[data-st-udl="boardView"]').click();
      });
      const classicSummary = doc.querySelector('section[aria-label="Wordwright\'s Cottage Story Trail"]').textContent;
      expect(classicSummary).toContain('Classic multiple-choice');
      expect(classicSummary).toContain('Listening: All 45 animated passages');
      expect(classicSummary).toContain('Board view');

      const classicDlBtn = [...doc.querySelectorAll('button')].find((b) => b.textContent.includes('Download 1-file Student Story Trail'));
      await act(async () => {
        classicDlBtn.click();
        await Promise.resolve();
      });
      const classicHtml = await capturedDownloads[capturedDownloads.length - 1].blob.text();
      const classicCfg = JSON.parse(classicHtml.match(/var cfg=(\{.*?\});var api=window\./)[1]);
      expect(classicCfg.classicMechanics).toBe(true);
      expect(classicCfg.listening).toBe('read-all');
      expect(classicCfg.defaultUdl.boardView).toBe(true);

      const panelPassBtn = [...doc.querySelectorAll('button')].find((b) => b.textContent.trim() === 'Print Valley Passport (.html)');
      expect(panelPassBtn).toBeTruthy();
      await act(async () => { panelPassBtn.click(); });
      const panelPassDl = capturedDownloads[capturedDownloads.length - 1];
      expect(panelPassDl.download).toBe('AlloFlow-valley-passport.html');
      expect(await panelPassDl.blob.text()).toContain('data-st-world-map-svg="1"');

      // Phase 5-6 React parity: WordwrightCottagePanel handles read-early, read-growing, read-fluent, read4, read7, and customPassage V2 forwarding
      for (const [ltVal, expectedSnippet] of [
        ['read-early', 'Early animated passages'],
        ['read-growing', 'Growing animated passages'],
        ['read-fluent', 'Fluent animated passages'],
        ['read4', 'A seed wakes up'],
        ['read7', 'Beavers build a dam'],
      ]) {
        await act(async () => {
          classicRoot.render(React.createElement(WordwrightCottagePanel, {
            key: 'react-p6-' + ltVal,
            initialConfig: {
              subject: 'phonics',
              words: 'ship, chip',
              seed: 'react-p6-' + ltVal,
              listening: ltVal,
            },
          }));
        });
        expect(doc.querySelector('section[aria-label="Wordwright\'s Cottage Story Trail"]').textContent).toContain(expectedSnippet);
      }

      const customPassage = {
        title: 'Moon over the barn',
        scene: 'owl',
        text: 'A silver moon rose over the barn. A quiet owl opened its eyes. Soft wings glided over the field.',
        question: 'What woke up when the moon rose?',
        answerLine: 1,
      };
      capturedDownloads.length = 0;
      await act(async () => {
        classicRoot.render(React.createElement(WordwrightCottagePanel, {
          key: 'react-p6-custom',
          initialConfig: {
            subject: 'phonics',
            words: 'ship, chip',
            seed: 'react-p6-custom',
            listening: 'read-all',
            customPassage,
          },
        }));
      });
      expect(doc.querySelector('section[aria-label="Wordwright\'s Cottage Story Trail"]').textContent).toContain('Moon over the barn');
      const customDlBtn = [...doc.querySelectorAll('button')].find((b) => b.textContent.includes('Download 1-file Student Story Trail'));
      await act(async () => {
        customDlBtn.click();
        await Promise.resolve();
      });
      const customHtml = await capturedDownloads[capturedDownloads.length - 1].blob.text();
      const customCfg = JSON.parse(customHtml.match(/var cfg=(\{.*?\});var api=window\./)[1]);
      expect(customCfg.customPassage).toMatchObject({
        title: 'Moon over the barn',
        scene: 'owl',
        question: 'What woke up when the moon rose?',
        answerLine: 1,
      });

      // Phase 7-8 React parity: WordwrightCottagePanel prints Read Together, Math Story, and Sentence printable sheets
      capturedDownloads.length = 0;
      const printPassageBtn = doc.querySelector('[data-st-print-passage="1"]');
      expect(printPassageBtn).toBeTruthy();
      expect(printPassageBtn.textContent).toContain('Print passage sheet (.html)');
      await act(async () => { printPassageBtn.click(); });
      expect(capturedDownloads.length).toBeGreaterThanOrEqual(1);
      const printPassageHtml = await capturedDownloads[capturedDownloads.length - 1].blob.text();
      expect(printPassageHtml).toContain("script-src 'none'");
      expect(printPassageHtml).not.toMatch(/<script\b/i);
      expect(printPassageHtml).toContain('data-st-print-passage="1"');
      expect(printPassageHtml).toContain('A splash at the pond');

      // Math Story printable delegation (math1)
      capturedDownloads.length = 0;
      await act(async () => {
        classicRoot.render(React.createElement(WordwrightCottagePanel, {
          key: 'react-p8-math',
          initialConfig: { subject: 'math', words: '6 + 4', seed: 'react-p8-m', listening: 'math1' },
        }));
      });
      await act(async () => { doc.querySelector('[data-st-print-passage="1"]').click(); });
      const mathSheetHtml = await capturedDownloads[capturedDownloads.length - 1].blob.text();
      expect(mathSheetHtml).toContain("script-src 'none'");
      expect(mathSheetHtml).not.toMatch(/<script\b/i);
      expect(mathSheetHtml).toContain('data-st-print-math-art="1"');

      // Sentence printable delegation (sentence4)
      capturedDownloads.length = 0;
      await act(async () => {
        classicRoot.render(React.createElement(WordwrightCottagePanel, {
          key: 'react-p8-sent',
          initialConfig: { subject: 'phonics', words: 'ship, chip', seed: 'react-p8-s', listening: 'sentence4' },
        }));
      });
      await act(async () => { doc.querySelector('[data-st-print-passage="1"]').click(); });
      const sentSheetHtml = await capturedDownloads[capturedDownloads.length - 1].blob.text();
      expect(sentSheetHtml).toContain("script-src 'none'");
      expect(sentSheetHtml).not.toMatch(/<script\b/i);
      expect(sentSheetHtml).toContain('data-st-print-sentence-art="1"');

      // Phase 9-10 React parity on WordwrightCottagePanel: custom-all + customPassages + homeLang bilingual print forwarding
      const panelCustomPair = [
        { title: 'Glacier Stream', scene: 'ice', text: 'Cold blue water rushed from the glacier. Smooth stones shone below.' },
        { title: 'Firefly Porch', scene: 'firefly', text: 'Bright fireflies blinked by the porch steps. Summer night felt warm.' },
      ];
      capturedDownloads.length = 0;
      await act(async () => {
        classicRoot.render(React.createElement(WordwrightCottagePanel, {
          key: 'react-p9-custom-all',
          initialConfig: {
            subject: 'phonics',
            words: 'ship, chip',
            seed: 'react-p9-ca',
            listening: 'custom-all',
            customPassages: panelCustomPair,
            homeLang: 'ar',
          },
        }));
      });
      expect(doc.querySelector('section[aria-label="Wordwright\'s Cottage Story Trail"]').textContent).toContain('All 2 saved custom passages');
      const panelCaDlBtn = [...doc.querySelectorAll('button')].find((b) => b.textContent.includes('Download 1-file Student Story Trail'));
      await act(async () => {
        panelCaDlBtn.click();
        await Promise.resolve();
      });
      const panelCaHtml = await capturedDownloads[capturedDownloads.length - 1].blob.text();
      const panelCaCfg = JSON.parse(panelCaHtml.match(/var cfg=(\{.*?\});var api=window\./)[1]);
      expect(panelCaCfg.listening).toBe('custom-all');
      expect(panelCaCfg.customPassages).toHaveLength(2);
      expect(panelCaCfg.customPassages.map((p) => p.title)).toEqual(['Glacier Stream', 'Firefly Porch']);

      capturedDownloads.length = 0;
      await act(async () => { doc.querySelector('[data-st-print-passage="1"]').click(); });
      const panelCaSheet = await capturedDownloads[capturedDownloads.length - 1].blob.text();
      expect(panelCaSheet).toContain('data-st-print-passage="1"');
      expect(panelCaSheet).toContain('Glacier Stream');
      expect(panelCaSheet).toContain('data-st-print-bilingual="1"');
      expect(panelCaSheet).toContain('dir="rtl"');
      expect(panelCaSheet).toContain("script-src 'none'");
      expect(panelCaSheet).not.toMatch(/<script\b/i);

      // Phase 11 React parity on WordwrightCottagePanel: Print reading pack (.html) anthology download
      const panelAnthBtn = doc.querySelector('[data-st-print-anthology="1"]');
      expect(panelAnthBtn).toBeTruthy();
      expect(panelAnthBtn.textContent.trim()).toBe('Print reading pack (.html)');
      capturedDownloads.length = 0;
      await act(async () => { panelAnthBtn.click(); });
      const panelAnthHtml = await capturedDownloads[capturedDownloads.length - 1].blob.text();
      expect(panelAnthHtml).toContain("script-src 'none'");
      expect(panelAnthHtml).not.toMatch(/<script\b/i);
      expect(panelAnthHtml).toContain('data-st-anthology-cover="1"');
      expect(panelAnthHtml).toContain('data-st-anthology-toc="1"');
      expect(panelAnthHtml).toContain('data-st-anthology-key="1"');
      expect(panelAnthHtml).toContain('data-st-print-bilingual="1"');
      expect(panelAnthHtml).toContain('dir="rtl"');

      // Phase 15 React parity on WordwrightCottagePanel: Print flashcards (.html) cut-out deck download
      const panelFcBtn = doc.querySelector('[data-st-print-flashcards="1"]');
      expect(panelFcBtn).toBeTruthy();
      expect(panelFcBtn.textContent.trim()).toBe('Print flashcards (.html)');
      capturedDownloads.length = 0;
      await act(async () => { panelFcBtn.click(); });
      const panelFcHtml = await capturedDownloads[capturedDownloads.length - 1].blob.text();
      expect(panelFcHtml).toContain("script-src 'none'");
      expect(panelFcHtml).not.toMatch(/<script\b/i);
      expect(panelFcHtml).toContain('data-st-printable-flashcards="1"');
      expect(panelFcHtml).toContain('data-st-print-bilingual="1"');
      expect(panelFcHtml).toContain('dir="rtl"');

      // Phase 16 React parity on WordwrightCottagePanel: Print partner Bingo (.html) download
      const panelBingoBtn = doc.querySelector('[data-st-print-bingo="1"]');
      expect(panelBingoBtn).toBeTruthy();
      expect(panelBingoBtn.textContent.trim()).toBe('Print partner Bingo (.html)');
      capturedDownloads.length = 0;
      await act(async () => { panelBingoBtn.click(); });
      const panelBingoHtml = await capturedDownloads[capturedDownloads.length - 1].blob.text();
      expect(panelBingoHtml).toContain("script-src 'none'");
      expect(panelBingoHtml).not.toMatch(/<script\b/i);
      expect(panelBingoHtml).toContain('data-st-printable-bingo="1"');
      expect(panelBingoHtml).toContain('data-st-bingo-board="A"');
      expect(panelBingoHtml).toContain('data-st-bingo-board="B"');
      expect(panelBingoHtml).toContain('data-st-print-bilingual="1"');
      expect(panelBingoHtml).toContain('dir="rtl"');

      // Phase 17 React parity on WordwrightCottagePanel: Print word search (.html) download
      const panelWsBtn = doc.querySelector('[data-st-print-wordsearch="1"]');
      expect(panelWsBtn).toBeTruthy();
      expect(panelWsBtn.textContent.trim()).toBe('Print word search (.html)');
      capturedDownloads.length = 0;
      await act(async () => { panelWsBtn.click(); });
      const panelWsHtml = await capturedDownloads[capturedDownloads.length - 1].blob.text();
      expect(panelWsHtml).toContain("script-src 'none'");
      expect(panelWsHtml).not.toMatch(/<script\b/i);
      expect(panelWsHtml).toContain('data-st-printable-wordsearch="1"');
      expect(panelWsHtml).toContain('data-st-ws-grid="1"');
      expect(panelWsHtml).toContain('data-st-ws-clues="1"');
      expect(panelWsHtml).toContain('data-st-print-bilingual="1"');
      expect(panelWsHtml).toContain('dir="rtl"');

      // Phase 18 React parity on WordwrightCottagePanel: Print 3-in-1 station pack (.html) download
      const panelStationBtn = doc.querySelector('[data-st-print-station-pack="1"]');
      expect(panelStationBtn).toBeTruthy();
      expect(panelStationBtn.textContent.trim()).toBe('Print 3-in-1 station pack (.html)');
      capturedDownloads.length = 0;
      await act(async () => { panelStationBtn.click(); });
      const panelStationHtml = await capturedDownloads[capturedDownloads.length - 1].blob.text();
      expect(panelStationHtml).toContain("script-src 'none'");
      expect(panelStationHtml).not.toMatch(/<script\b/i);
      expect(panelStationHtml).toContain('data-st-printable-station-pack="1"');
      expect(panelStationHtml).toContain('data-st-station-page="1"');
      expect(panelStationHtml).toContain('data-st-station-page="2"');
      expect(panelStationHtml).toContain('data-st-station-page="3"');
      expect(panelStationHtml).toContain('dir="rtl"');

      // Strict Phase 1-18 parity on App.jsx & byte-identical AlloFlowANTI.txt
      expect(appBuf.equals(antiBuf)).toBe(true);
      expect(appSrc).toContain('buildPrintableAnthologyHtml');
      expect(appSrc).toContain('buildPrintableListeningPackHtml');
      expect(appSrc).toContain('buildPrintableFlashcardsHtml');
      expect(appSrc).toContain('Print flashcards (.html)');
      expect(appSrc).toContain('buildPrintableBingoHtml');
      expect(appSrc).toContain('Print partner Bingo (.html)');
      expect(appSrc).toContain('buildPrintableWordSearchHtml');
      expect(appSrc).toContain('Print word search (.html)');
      expect(appSrc).toContain('buildPrintableStationPackHtml');
      expect(appSrc).toContain('Print 3-in-1 station pack (.html)');
      expect(appSrc).toContain('math-all');
      expect(appSrc).toContain('sentence-all');
      expect(appSrc).toContain('Print reading pack (.html)');
      expect(appSrc).toContain('All 9 animated passages');
      expect(appSrc).toContain('Fluent animated passages');
      expect(appSrc).toContain('Board view');
      expect(appSrc).toContain('classicMechanics');
      expect(appSrc).toContain('customPassage');
      expect(appSrc).toContain('customPassages');
      expect(appSrc).toContain('custom-all');
      expect(appSrc).toContain('buildPrintableMathStoryHtml');
      expect(appSrc).toContain('buildPrintableSentenceHtml');
      expect(appSrc).toContain('Print Valley Passport (.html)');
      expect(appSrc).toContain('Print passage sheet (.html)');

      await act(async () => { classicRoot.unmount(); });
    } finally {
      dom.window.URL.createObjectURL = origCreateObjectURL;
      dom.window.URL.revokeObjectURL = origRevokeObjectURL;
      restoreGlobals();
    }
  }, 30000);

  it('Wave 3: wires local-only speakFallback, ordered ensureStoryTrailAssets, multi-souvenir havenRewards, and Valley Passport fidelity', async () => {
    const webModules = path.join(ROOT, 'desktop', 'web-app');
    const React = require(require.resolve('react', { paths: [webModules] }));
    const ReactDOMClient = require(require.resolve('react-dom/client', { paths: [webModules] }));
    const { act } = React;

    const panelSrc = fs.readFileSync(SRC_PATH, 'utf8');
    const panelCode = transformJsx(panelSrc);
    const panelMod = { exports: {} };
    const customRequire = (id) => (id === 'react' ? React : require(id));
    new Function('require', 'module', 'exports', panelCode)(customRequire, panelMod, panelMod.exports);
    const {
      WordwrightCottagePanel,
      createLocalSpeakFallback,
      ensureStoryTrailAssets,
      convertHavenRewardToSouvenir,
    } = panelMod.exports;

    // 1. Strict local-only speakFallback unit check (warmup, localService gate, sync cancel cleanup)
    let voicesCalls = 0;
    let cancelCalls = 0;
    const spokenUtts = [];
    let mockVoices = [{ name: 'Cloud EN', lang: 'en-US', localService: false }];
    class MockUtterance {
      constructor(text) {
        this.text = text;
        this.lang = '';
        this.voice = null;
        this.rate = 1;
        this.onend = null;
        this.onerror = null;
      }
    }
    const mockWin = {
      SpeechSynthesisUtterance: MockUtterance,
      speechSynthesis: {
        getVoices() { voicesCalls += 1; return mockVoices; },
        cancel() { cancelCalls += 1; },
        speak(utt) { spokenUtts.push(utt); },
      },
    };
    const bridge = createLocalSpeakFallback(mockWin);
    expect(voicesCalls).toBeGreaterThanOrEqual(1);

    // Cloud-only voice must be rejected strictly
    let cloudDone = 0;
    expect(bridge.speakFallback('Hello trail', 0.85, () => { cloudDone += 1; })).toBe(false);
    expect(cloudDone).toBe(1);
    expect(spokenUtts).toHaveLength(0);

    // Non-English local voice must be rejected strictly
    mockVoices = [{ name: 'Local ES', lang: 'es-ES', localService: true }];
    let esDone = 0;
    expect(bridge.speakFallback('Hello trail', 0.85, () => { esDone += 1; })).toBe(false);
    expect(esDone).toBe(1);
    expect(spokenUtts).toHaveLength(0);

    // Local English voice succeeds and stopFallbackSpeech settles synchronously once
    mockVoices = [
      { name: 'Cloud EN', lang: 'en-US', localService: false },
      { name: 'Local EN', lang: 'en-US', localService: true },
    ];
    let localDone = 0;
    expect(bridge.speakFallback('Hello trail', 0.8, () => { localDone += 1; })).toBe(true);
    expect(spokenUtts).toHaveLength(1);
    expect(spokenUtts[0].voice.name).toBe('Local EN');
    expect(spokenUtts[0].rate).toBe(0.8);
    expect(localDone).toBe(0);

    const prevCancel = cancelCalls;
    bridge.stopFallbackSpeech();
    expect(localDone).toBe(1);
    expect(cancelCalls).toBe(prevCancel + 1);
    // Late browser onerror after synchronous cancel must not double-settle
    spokenUtts[0].onerror();
    expect(localDone).toBe(1);

    // 2. ensureStoryTrailAssets injects CSS + DI + shards even when window.AlloPacketStoryTrail exists, and awaits shard loader
    const assetDom = new JSDOM('<!doctype html><html><head></head><body></body></html>', {
      url: 'http://127.0.0.1/',
      runScripts: 'outside-only',
    });
    assetDom.window.AlloPacketStoryTrail = { mock: true };
    let assetResolved = false;
    const assetPromise = ensureStoryTrailAssets(assetDom.window.document).then((ok) => {
      assetResolved = ok;
      return ok;
    });
    await Promise.resolve();
    expect(assetDom.window.document.querySelector('link[data-story-trail-css="1"]')).toBeTruthy();
    expect(assetDom.window.document.querySelector('script[data-story-trail-di="1"]')).toBeTruthy();
    const shardEl = assetDom.window.document.querySelector('script[data-story-trail-shards="1"]');
    expect(shardEl).toBeTruthy();
    expect(assetResolved).toBe(false);
    shardEl.dispatchEvent(new assetDom.window.Event('load'));
    expect(await assetPromise).toBe(true);
    expect(assetResolved).toBe(true);

    // 3. Behavioral JSDOM mount: speakFallback wiring, multi-souvenir havenRewards + preferredItemId, and Valley Passport via ctrl.getValleyPassportHtml
    const dom = new JSDOM('<!doctype html><html><head></head><body><div id="root"></div></body></html>', {
      url: 'http://127.0.0.1/',
      runScripts: 'outside-only',
    });
    const prevDescriptors = {};
    const saveGlobal = (key, value) => {
      prevDescriptors[key] = Object.getOwnPropertyDescriptor(globalThis, key);
      Object.defineProperty(globalThis, key, { value, configurable: true, writable: true });
    };
    const restoreGlobals = () => {
      for (const key of Object.keys(prevDescriptors)) {
        if (prevDescriptors[key]) Object.defineProperty(globalThis, key, prevDescriptors[key]);
        else delete globalThis[key];
      }
    };
    const capturedDownloads = [];
    const origCreateObjectURL = dom.window.URL.createObjectURL;
    const origRevokeObjectURL = dom.window.URL.revokeObjectURL;
    dom.window.URL.createObjectURL = (blob) => {
      capturedDownloads.push({ blob, url: `blob:w3-${capturedDownloads.length}` });
      return `blob:w3-${capturedDownloads.length - 1}`;
    };
    dom.window.URL.revokeObjectURL = () => {};
    dom.window.HTMLAnchorElement.prototype.click = function () {
      if (capturedDownloads.length) capturedDownloads[capturedDownloads.length - 1].download = this.download;
    };

    try {
      saveGlobal('IS_REACT_ACT_ENVIRONMENT', true);
      saveGlobal('window', dom.window);
      saveGlobal('document', dom.window.document);
      saveGlobal('navigator', dom.window.navigator);
      saveGlobal('HTMLElement', dom.window.HTMLElement);
      saveGlobal('Event', dom.window.Event);
      saveGlobal('KeyboardEvent', dom.window.KeyboardEvent);
      saveGlobal('Blob', dom.window.Blob);
      saveGlobal('URL', dom.window.URL);

      dom.window.eval(fs.readFileSync(path.join(ROOT, 'packets_di_example_builder.js'), 'utf8'));
      dom.window.eval(fs.readFileSync(path.join(ROOT, 'packets_story_trail.js'), 'utf8'));
      dom.window.AlloPacketStoryTrail.ensureKokoroVoices = () => Promise.resolve(null);
      dom.window.__stLoadWordClips = () => Promise.resolve(true);

      let mountedSpeakFallback = null;
      const importedPayloads = [];
      let passportCalls = 0;
      const origMount = dom.window.AlloPacketStoryTrail.mountStoryTrail;
      dom.window.AlloPacketStoryTrail.mountStoryTrail = function (hostEl, opts) {
        mountedSpeakFallback = opts && opts.speakFallback;
        const ctrl = origMount.call(this, hostEl, opts);
        const origImport = ctrl.importResultJson;
        ctrl.importResultJson = function (payload) {
          importedPayloads.push(payload);
          return origImport.call(this, payload);
        };
        const origPassport = ctrl.getValleyPassportHtml;
        ctrl.getValleyPassportHtml = function () {
          passportCalls += 1;
          return origPassport.call(this);
        };
        return ctrl;
      };

      const rw1 = { id: 'w3-rw-1', reasonId: 'kind-peer', label: 'Helped a classmate blend' };
      const rw2 = { id: 'w3-rw-2', reasonId: 'steady-focus', label: 'Finished calm math reading' };
      const expectedFirst = convertHavenRewardToSouvenir(rw1, { unlockedIds: [] }, dom.window.AlloPacketStoryTrail, []);

      const doc = dom.window.document;
      const root = ReactDOMClient.createRoot(doc.getElementById('root'));
      await act(async () => {
        root.render(React.createElement(WordwrightCottagePanel, {
          initialConfig: { subject: 'phonics', words: 'ship, chip, shop, chop', seed: 'w3-bridge-1' },
          havenRewards: [rw1, rw2],
        }));
      });

      // Local speakFallback passed to mountStoryTrail & exposed on window
      expect(typeof mountedSpeakFallback).toBe('function');
      expect(dom.window.__stSpeakFallback).toBe(mountedSpeakFallback);
      expect(typeof dom.window.__stStopFallbackSpeech).toBe('function');

      // Multi-souvenir batch converts BOTH rewards and forwards preferredItemId
      expect(importedPayloads).toHaveLength(2);
      expect(importedPayloads[0].preferredItemId).toBe(expectedFirst.item.id);
      expect(typeof importedPayloads[1].preferredItemId).toBe('string');
      const seenIds = JSON.parse(dom.window.localStorage.getItem('alloflow-story-trail-rewards-seen/1'));
      expect(seenIds).toContain('w3-rw-1');
      expect(seenIds).toContain('w3-rw-2');
      const noticeEl = doc.querySelector('.st-react-notice');
      expect(noticeEl.textContent).toContain('Teacher note souvenirs ready (2):');

      // Valley Passport delegates to ctrl.getValleyPassportHtml()
      const passBtn = [...doc.querySelectorAll('button')].find((b) => b.textContent.trim() === 'Print Valley Passport (.html)');
      expect(passBtn).toBeTruthy();
      await act(async () => { passBtn.click(); });
      expect(passportCalls).toBe(1);
      expect(capturedDownloads[capturedDownloads.length - 1].download).toBe('AlloFlow-valley-passport.html');

      await act(async () => { root.unmount(); });
      expect(dom.window.__stSpeakFallback).toBeUndefined();
      expect(dom.window.__stStopFallbackSpeech).toBeUndefined();

      // 4. AlloFlowANTI.txt / App.jsx modal parity checks
      const appBuf = fs.readFileSync(path.join(ROOT, 'desktop', 'web-app', 'src', 'App.jsx'));
      const antiBuf = fs.readFileSync(path.join(ROOT, 'desktop', 'web-app', 'src', 'AlloFlowANTI.txt'));
      expect(appBuf.equals(antiBuf)).toBe(true);
      const modalSrc = sliceBetween(
        appBuf.toString('utf8'),
        'function AlloWordwrightCottageModal(',
        '\nfunction App() {',
        { file: 'App.jsx', label: 'AlloWordwrightCottageModal' }
      );
      expect(modalSrc).toContain('./packets_story_trail_shard_loader.js');
      expect(modalSrc).toContain('speakFallback: speakLocalFallback');
      expect(modalSrc).toContain('window.__stSpeakFallback = speakLocalFallback');
      expect(modalSrc).toContain('window.__stStopFallbackSpeech = stopLocalFallback');
      expect(modalSrc).toContain('localService === true');
      expect(modalSrc).toContain('ctrlRef.current.getValleyPassportHtml');
    } finally {
      dom.window.URL.createObjectURL = origCreateObjectURL;
      dom.window.URL.revokeObjectURL = origRevokeObjectURL;
      restoreGlobals();
    }
  }, 30000);
});
