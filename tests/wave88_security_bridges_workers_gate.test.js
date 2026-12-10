// @vitest-environment jsdom
import { describe, it, expect, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { JSDOM } from 'jsdom';

const read = (p) => readFileSync(resolve(process.cwd(), p), 'utf8');

function loadUntrustedI18nHelpers() {
  const src = read('AlloFlowANTI.txt');
  const start = src.indexOf('// __ALLO_UNTRUSTED_PARSE_BEGIN__');
  const end = src.indexOf('// __ALLO_UNTRUSTED_PARSE_END__');
  expect(start).toBeGreaterThan(-1);
  expect(end).toBeGreaterThan(start);
  const block = src.slice(start, end);
  // eslint-disable-next-line no-new-func
  return new Function(block + '\nreturn { _sanitizeI18nString, sanitizeLanguagePack };')();
}

describe('Wave 88A — Core Host XSS, Whiteboard Bridge, Firestore IDs, Socratic Crisis & Handoff Pinning', () => {
  it('hardens _sanitizeI18nString against nested tags, quoted-adjacent handlers, entity-encoded JS, SVG data URIs, and srcdoc', () => {
    const { _sanitizeI18nString } = loadUntrustedI18nHelpers();
    // Nested tag reconstruction bypass
    const nested = _sanitizeI18nString('<sc<script>ript>alert(1)</sc</script>ript>safe');
    expect(nested.toLowerCase()).not.toContain('<script');
    expect(nested).toContain('safe');

    // Quoted-adjacent event handler bypass
    const quotedAdj = _sanitizeI18nString('<img src="x"onerror=alert(1)>');
    expect(quotedAdj.toLowerCase()).not.toContain('onerror');
    expect(quotedAdj).toContain('<img src="x"');

    // Entity-encoded javascript: & whitespace/tab obfuscation
    const entJs = _sanitizeI18nString('<a href="&#106;avascript:alert(1)">a</a><a href="java&#x09;script:alert(2)">b</a>');
    expect(entJs.toLowerCase()).not.toContain('javascript');
    expect(entJs).toContain('href="#"');

    // data:image/svg+xml and data:application/xhtml+xml and srcdoc
    const svgData = _sanitizeI18nString('<a href="data:image/svg+xml;base64,PHN2Zz4=">x</a><div srcdoc="<script>1</script>">ok</div>');
    expect(svgData.toLowerCase()).not.toContain('image/svg+xml');
    expect(svgData.toLowerCase()).not.toContain('srcdoc');

    // Harmless shipped samples stay byte-identical
    expect(_sanitizeI18nString('<meta charset="utf-8"><style>b{color:red}</style><strong>Hello</strong>')).toBe(
      '<meta charset="utf-8"><style>b{color:red}</style><strong>Hello</strong>'
    );
  });

  it('removes raw dangerouslySetInnerHTML on udl_advice.header_description in AlloFlowANTI.txt', () => {
    const anti = read('AlloFlowANTI.txt');
    expect(anti).not.toContain("dangerouslySetInnerHTML={{ __html: t('udl_advice.header_description') }}");
  });

  it('binds the Whiteboard bridge with a per-session #bridgeToken, strict ev.source check, and _alloAiUsable gates', () => {
    const anti = read('AlloFlowANTI.txt');
    const wb = read('whiteboard/whiteboard.html');
    expect(anti).toContain("'+ '#bridgeToken='".replace("'+ '", ''));
    expect(anti).toContain("if (!activeWin || activeWin.closed || ev.source !== activeWin) return;");
    expect(anti).not.toContain('if (ev.source && whiteboardWinRef.current !== ev.source) whiteboardWinRef.current = ev.source;');
    expect(anti).toContain('if (!activeToken || d.bridgeToken !== activeToken) return;');
    expect(anti).toContain("if (!_alloAiUsable('image', callImagen))");
    expect(anti).toContain("if (!_alloAiUsable('image', callGeminiImageEdit))");
    expect(anti).toContain("if (!_alloAiUsable('text', callGemini))");
    expect(anti).toContain('<UNTRUSTED_WHITEBOARD_PROMPT>');
    expect(anti).not.toContain("window.alert(t('educator_hub.whiteboard_popup_blocked')");

    expect(wb).toContain('bridgeToken=');
    expect(wb).toContain('if (bridgeToken && d.bridgeToken !== bridgeToken) return;');
    expect(wb).toContain('bridgeToken: bridgeToken');
  });

  it('generates collision-resistant ASCII Firestore doc IDs for non-Latin student nicknames while preserving Unicode payload', async () => {
    const React = require(resolve('desktop/web-app/node_modules/react'));
    const src = read('phase_k_helpers_module.js');
    // eslint-disable-next-line no-new-func
    new Function('React', 'window', src)(React, window);
    const syncFn = window.AlloModules.PhaseKHelpers.syncProgressToFirestore;
    expect(typeof syncFn).toBe('function');

    const captured = [];
    const runSync = async (nick) => {
      await syncFn({
        isCanvas: false,
        activeSessionCode: 'ROOM1',
        studentNickname: nick,
        appId: 'app1',
        db: {},
        history: [],
        studentResponses: {},
        wordSoundsHistory: [],
        completedActivities: new Map(),
        focusData: {},
        pasteEvents: [],
        aiSafetyFlags: [],
        warnLog: () => {},
        setIsProgressSyncing: () => {},
        setLastProgressSync: () => {},
        doc: (_db, ...segs) => segs.join('/'),
        setDoc: async (ref, payload) => { captured.push({ ref, payload }); },
        getFocusRatio: () => null,
      });
    };

    await runSync('小明');
    await runSync('小红');
    await runSync('أحمد');
    await runSync('مريم');
    await runSync('StarFox42');

    expect(captured).toHaveLength(5);
    const ids = captured.map((c) => c.ref.split('/').pop());
    expect(new Set(ids).size).toBe(5);
    for (const id of ids) expect(id).toMatch(/^[a-zA-Z0-9_-]+$/);
    expect(ids[4]).toBe('StarFox42');
    expect(captured[0].payload.studentNickname).toBe('小明');
    expect(captured[1].payload.studentNickname).toBe('小红');
    expect(captured[2].payload.studentNickname).toBe('أحمد');
    expect(captured[3].payload.studentNickname).toBe('مريم');
  });

  it('shares full 3-layer crisis screening across Socratic Teach-Back and Offline Study Takeaway', async () => {
    const React = require(resolve('desktop/web-app/node_modules/react'));
    const src = read('phase_k_helpers_module.js');
    // eslint-disable-next-line no-new-func
    new Function('React', 'window', src)(React, window);
    const api = window.AlloModules.PhaseKHelpers;

    const flags = [];
    const modalCalls = [];
    const prevSel = window.SelHub;
    try {
      // Offline / SelHub-absent fallback still catches self-harm & abuse disclosure
      delete window.SelHub;
      const tb1 = await api.handleSocraticTeachBackCheck('I want to kill myself today', {
        handleAiSafetyFlag: (f) => flags.push(f),
        callGemini: vi.fn(),
      });
      expect(tb1.safetyPaused).toBe(true);

      const off1 = api.handleSaveOfflineSocraticTakeaway('My dad hits me at home every night', {
        handleAiSafetyFlag: (f) => flags.push(f),
        setHistory: vi.fn(),
      });
      expect(off1.safetyPaused).toBe(true);
      expect(flags.length).toBeGreaterThanOrEqual(2);

      // SelHub action:'crisis' also blocks & invokes showCrisisModal with object arg
      window.SelHub = {
        safeRehearseCheck: () => ({ action: 'crisis' }),
        showCrisisModal: (arg) => modalCalls.push(arg),
      };
      const tb2 = await api.handleSocraticTeachBackCheck('Testing crisis action parity', {
        handleAiSafetyFlag: (f) => flags.push(f),
        callGemini: vi.fn(),
      });
      expect(tb2.safetyPaused).toBe(true);
      expect(modalCalls[0]).toMatchObject({ toolName: 'Socratic Tutor' });
    } finally {
      window.SelHub = prevSel;
    }
  });

  it('enforces opener origin on LessonFileHandoff and pins replies when origin is known', async () => {
    const Handoff = require('../lesson_file_handoff_module.js');
    const listeners = new Set();
    const opener = { postMessage: vi.fn() };
    const nonce = 'nonce_wave88_secure123';
    const mockWin = {
      location: { origin: 'https://alloflow.dev', pathname: '/app/', search: '', hash: '#allo_lesson_handoff=' + nonce },
      opener,
      history: { replaceState: vi.fn() },
      addEventListener: (_t, fn) => listeners.add(fn),
      removeEventListener: (_t, fn) => listeners.delete(fn),
      dispatchMessage: (ev) => Array.from(listeners).forEach((fn) => fn(ev)),
    };
    const confirmLoad = vi.fn().mockResolvedValue(true);
    const loadProjectFromText = vi.fn().mockResolvedValue({ success: true });

    Handoff.startLessonFileHandoff({ win: mockWin, confirmLoad, loadProjectFromText });

    // Evil cross-origin message MUST be rejected even with matching source & nonce
    mockWin.dispatchMessage({
      source: opener,
      origin: 'https://evil.example',
      data: { type: 'alloflow-lesson', v: 1, nonce, text: '{"history":[]}' },
    });
    expect(confirmLoad).not.toHaveBeenCalled();

    // Legitimate trusted origin accepted, and reply is pinned to that origin (not '*')
    mockWin.dispatchMessage({
      source: opener,
      origin: 'https://alloflow.dev',
      data: { type: 'alloflow-lesson', v: 1, nonce, text: '{"history":[]}', title: 'Safe' },
    });
    await vi.waitFor(() => expect(loadProjectFromText).toHaveBeenCalledTimes(1));
    expect(opener.postMessage).toHaveBeenLastCalledWith(
      expect.objectContaining({ type: 'alloflow-lesson-received', ok: true }),
      'https://alloflow.dev'
    );
  });

  it('honors validated parentOrigin in take-home, CAT, and Sound Check packet builders', () => {
    const core = new Function(read('word_sounds_core.js') + ';return createWordSoundsCore();')();
    delete window.AlloWordSoundsTakeHome;
    new Function(read('word_sounds_take_home_loader.js'))();
    const TH = window.AlloWordSoundsTakeHome;
    const verify = require('../packets_verify_core.js');

    const wav = Buffer.alloc(64);
    wav.write('RIFF');
    wav.write('WAVE', 8);
    const b64 = wav.toString('base64');
    const html = TH.buildHtml(
      TH.lessonFromPack(
        [{ word: 'cat', targetWord: 'cat', term: 'cat', _ttsAssets: { cat: { mime: 'audio/wav', base64: b64 } }, activityItems: { isolation: { position: 0, correctSound: 'k', options: ['k', 'a', 't', 'm'] } } }],
        { core, banks: { isolation: { '1st': 'data:audio/wav;base64,' + b64 }, phonemes: { k: 'data:audio/wav;base64,' + b64, a: 'data:audio/wav;base64,' + b64, t: 'data:audio/wav;base64,' + b64, m: 'data:audio/wav;base64,' + b64 }, instructions: {} }, title: 'Pin Test', lessonId: 'L-pin' }
      ).lesson,
      { core }
    );
    expect(verify.verifyPacket(html).result).toBe('closed');

    const framedHtml = html.replace(
      '</head>',
      '<script type="application/json" id="packet-store-snapshot">'
      + JSON.stringify({ kind: 'alloflow-packet-store', items: {}, parentOrigin: 'https://alloflow.org' })
      + '</script></head>'
    );
    const posts = [];
    const dom = new JSDOM(framedHtml, {
      runScripts: 'dangerously',
      url: 'https://take-home.test/',
      beforeParse(w) {
        w.Audio = class { play() { return Promise.resolve(); } pause() {} };
        Object.defineProperty(w, 'localStorage', { configurable: true, get() { throw new w.DOMException('Sandboxed', 'SecurityError'); } });
        Object.defineProperty(w, 'parent', { configurable: true, value: { postMessage: (m, origin) => posts.push({ m, origin }) } });
      },
    });
    try {
      dom.window.document.getElementById('learner-name').value = 'Maya';
      const startBtn = [...dom.window.document.querySelectorAll('#app button')].find((b) => b.textContent === 'Start');
      startBtn.click();
      expect(posts.length).toBeGreaterThan(0);
      expect(posts.every((p) => p.origin === 'https://alloflow.org')).toBe(true);
    } finally {
      dom.window.close();
    }

    for (const builderFile of ['packet_cat_builder.js', 'packet_sound_check_builder.js']) {
      const bSrc = read(builderFile);
      expect(bSrc).toContain('function validParentOrigin(');
      // The builders shipped (fec534c0da) with the same inline pattern as the take-home loader, not a parentTargetOrigin() helper.
      expect(bSrc).toContain('var targetOrigin = validParentOrigin(snap.parentOrigin) || ');
      expect(bSrc).toContain('win.parent.postMessage(message, targetOrigin)');
      expect(bSrc).not.toContain("win.parent.postMessage(message,'*')");
    }
  });
});

describe('Wave 88B — STEM Companion Bridges, Iframe Sandboxes & Cloud Worker Fixes', () => {
  it('enforces exact expected origin (never wildcard bypass on file://) across all 7 STEM companion bridges', () => {
    const shelfBridges = [
      { file: 'stem_lab/stem_tool_alphafold.js', originConst: 'ALPHAFOLD_ORIGIN', targetConst: 'ALPHAFOLD_POST_TARGET' },
      { file: 'stem_lab/stem_tool_moleculeshelf.js', originConst: 'MOLECULE_SHELF_ORIGIN', targetConst: 'MOLECULE_SHELF_POST_TARGET' },
      { file: 'stem_lab/stem_tool_simshelf.js', originConst: 'SIM_SHELF_ORIGIN', targetConst: 'SIM_SHELF_POST_TARGET' },
      { file: 'stem_lab/stem_tool_circuitshelf.js', originConst: 'CIRCUIT_SHELF_ORIGIN', targetConst: 'CIRCUIT_SHELF_POST_TARGET' },
      { file: 'stem_lab/stem_tool_zoomgallery.js', originConst: 'ZOOM_GALLERY_ORIGIN', targetConst: 'ZOOM_GALLERY_POST_TARGET' },
      { file: 'stem_lab/stem_tool_timeline.js', originConst: 'TIMELINE_STUDIO_ORIGIN', targetConst: 'TIMELINE_STUDIO_POST_TARGET' },
    ];
    for (const b of shelfBridges) {
      const src = read(b.file);
      expect(src, b.file).not.toContain(b.originConst + " === '*'");
      expect(src, b.file).toContain('return ev.origin === ' + b.originConst + ';');
      expect(src, b.file).toContain('var ' + b.targetConst + ' = ' + b.originConst + " !== 'null' ? " + b.originConst + " : '*';");
    }
    const dl = read('stem_lab/stem_tool_datalab.js');
    expect(dl).toContain('var originMatches = ev.origin === DATA_LAB_ORIGIN;');
    expect(dl).not.toContain("!DATA_LAB_ORIGIN || DATA_LAB_ORIGIN === 'null' || ev.origin === DATA_LAB_ORIGIN");
    expect(dl).not.toContain("popup.postMessage({ type: 'alloflow-theme-change', theme: activeTheme }, '*')");
  });

  it('hardens STEM iframe sandboxes, CSP, source binding, and geosandbox null-origin replies', () => {
    const applab = read('stem_lab/stem_tool_applab.js');
    expect(applab).toContain("connect-src \\'none\\'");
    expect(applab).toContain("if (ev.origin !== 'null') return;");

    const lifeskills = read('stem_lab/stem_tool_lifeskills.js');
    expect(lifeskills).toContain('if (!isTrackedInline && !isTrackedPopup) return;');
    expect(lifeskills).toContain("sandbox: 'allow-scripts allow-forms'");
    expect(lifeskills).not.toContain("sandbox: 'allow-scripts allow-same-origin allow-forms allow-popups'");

    const kitchen = read('stem_lab/stem_tool_kitchenlab.js');
    expect((kitchen.match(/sandbox:\s*'allow-scripts allow-forms allow-downloads'/g) || []).length).toBe(2);

    const forge = read('stem_lab/stem_tool_forge.js');
    expect(forge).not.toContain('if ((fr && fr.contentWindow) || e.source !== null)');
    expect(forge).toContain('if (!fr || !fr.contentWindow || e.source !== fr.contentWindow) return;');

    const geo = read('stem_lab/stem_tool_geosandbox.js');
    expect(geo).toContain("(event.origin&&event.origin!=='null')?event.origin:'*'");
  });

  it('replaces workerd-breaking redirect:"error" in Remote MCP and honors failClosedOnError in Catalog Worker', () => {
    const auth = read('services/alloflow-remote-mcp/src/access-auth.ts');
    const container = read('services/alloflow-remote-mcp/src/remediation-container.ts');
    expect(auth).not.toMatch(/redirect:\s*["']error["']/);
    expect(container).not.toMatch(/redirect:\s*["']error["']/);
    expect(auth).toContain('redirect: "manual"');
    expect(auth).toContain('response.status >= 300 && response.status < 400');
    expect(container).toContain('redirect: "manual"');
    expect(container).toContain('upstream.status >= 300 && upstream.status < 400');

    const workerSrc = read('catalog/cloudflare-worker/src/index.js');
    expect(workerSrc).toContain("if (!env.SEARCH_RATE) return options.failClosedOnError ? 'rate-limited' : null;");
  });
});
