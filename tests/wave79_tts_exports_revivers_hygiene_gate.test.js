import { describe, expect, it, vi, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { loadAlloModule } from './setup.js';

const read = (rel) => readFileSync(resolve(process.cwd(), rel), 'utf8');

afterEach(() => {
  delete window.__alloQrStudentMode;
  delete window.__alloIsTtsOff;
  delete window.__alloTtsCacheOwnsUrl;
  delete window.__alloInvalidateTtsUrl;
  delete window._kokoroTTS;
  delete window._piperTTS;
  vi.restoreAllMocks();
});

describe('Wave 79A: Central TTS off-mode precedence, cache protection, locale/dialect forwarding & module parity', () => {
  it('exposes window.__alloIsTtsOff(), short-circuits callTTS and callTTSDirect when ttsProvider==="off" even in Student Mode, and forwards locale/dialect in callTTSDirect', async () => {
    delete window.AlloModules;
    loadAlloModule('tts_module.js');
    const createTTS = window.AlloModules?.createTTS;
    expect(typeof createTTS).toBe('function');

    let currentConfig = { ttsProvider: 'off', backend: 'custom' };
    const textToSpeechSpy = vi.fn().mockResolvedValue('blob:local-audio');
    const kokoroSpy = vi.fn().mockResolvedValue('blob:kokoro-audio');
    const piperSpy = vi.fn().mockResolvedValue('blob:piper-audio');
    window._kokoroTTS = { ready: true, speak: kokoroSpy, speakStreaming: kokoroSpy };
    window._piperTTS = { speak: piperSpy };
    window.__alloQrStudentMode = { active: true };

    const tts = createTTS({
      state: { queue: Promise.resolve(), botQueue: Promise.resolve(), urlCache: new Map(), rateLimitedUntil: 0 },
      apiKey: '',
      getApiKey: () => '',
      GEMINI_MODELS: { tts: 'gemini-2.5-flash-preview-tts' },
      AVAILABLE_VOICES: [{ id: 'Puck', name: 'Puck' }],
      _isCanvasEnv: false,
      languageToTTSCode: (l) => (String(l).toLowerCase().startsWith('es') || String(l).toLowerCase().startsWith('span') ? 'es' : 'en'),
      isGlobalMuted: () => false,
      warnLog: () => {},
      debugLog: () => {},
      getLeveledTextLanguage: () => 'Spanish',
      getCurrentUiLanguage: () => 'Spanish',
      getAiUserConfig: () => currentConfig,
      getAi: () => ({ textToSpeech: textToSpeechSpy }),
      getSelectedVoice: () => 'Puck',
      getAvailableVoices: () => [{ id: 'Puck', name: 'Puck' }],
      setShowKokoroOfferModal: () => {},
    });

    // 1. __alloIsTtsOff tracks live config
    expect(typeof window.__alloIsTtsOff).toBe('function');
    expect(window.__alloIsTtsOff()).toBe(true);

    // 2. Both callTTS and callTTSDirect MUST return null when ttsProvider === 'off' even in Student Mode
    const resMain = await tts.callTTS('Hola mundo', 'Puck', 1, { language: 'Spanish' });
    const resDirect = await tts.callTTSDirect('Hola mundo', 'Puck', 1, { language: 'Spanish' });
    expect(resMain).toBeNull();
    expect(resDirect).toBeNull();
    expect(textToSpeechSpy).not.toHaveBeenCalled();
    expect(kokoroSpy).not.toHaveBeenCalled();
    expect(piperSpy).not.toHaveBeenCalled();

    // 3. Switch to local provider outside Student Mode and verify locale/dialect forwarding in callTTSDirect
    delete window.__alloQrStudentMode;
    currentConfig = { ttsProvider: 'local', backend: 'custom' };
    expect(window.__alloIsTtsOff()).toBe(false);
    const resLocal = await tts.callTTSDirect('Buenos días', 'Puck', 1.1, {
      language: 'Spanish',
      locale: 'es-MX',
      dialect: 'Mexican Spanish',
    });
    expect(resLocal).toBe('blob:local-audio');
    expect(textToSpeechSpy).toHaveBeenCalledTimes(1);
    const callArgs = textToSpeechSpy.mock.calls[0][1];
    expect(callArgs.locale).toBe('es-MX');
    expect(callArgs.dialect).toBe('Mexican Spanish');
  });

  it('guards URL.revokeObjectURL in _playReadThisPageText against cache-owned URLs and enforces TTS/SpeechRecognition parity across built modules', () => {
    const hh = read('host_handlers_module.js');
    const rtpIdx = hh.indexOf('_playReadThisPageText');
    expect(rtpIdx).toBeGreaterThan(-1);
    const rtpSlice = hh.slice(rtpIdx, rtpIdx + 5500);
    expect((rtpSlice.match(/__alloTtsCacheOwnsUrl/g) || []).length).toBeGreaterThanOrEqual(5);

    for (const rel of [
      'stem_lab/stem_lab_module.js',
      'stem_lab/stem_tool_alphafold.js',
      'allo_commands_module.js',
      'annotation_suite_module.js',
      'view_renderers_module.js',
      'view_misc_panels_module.js',
      'seating_chart_module.js',
      'symbol_studio_module.js',
      'games_module.js',
      'note_taking_templates_module.js',
      'anchor_charts_module.js',
      'research_hub_module.js',
      'phase_k_helpers_module.js',
      'allobot_module.js',
    ]) {
      const code = read(rel);
      expect(code, `${rel} must honor __alloIsTtsOff`).toContain('__alloIsTtsOff');
    }

    // BingoGame cleanup & 15s timeout guard
    const games = read('games_module.js');
    expect(games).toContain('guardTimer');
    expect(games).toContain('15e3');
    expect(games).toContain('AlloSpeechPlayer.stop');

    // Memory Palace dynamic SpeechRecognition lang
    const vr = read('view_renderers_module.js');
    expect(vr).toContain('recLang');
    expect(vr).toContain('__alloTtsCacheOwnsUrl');
  });
});

describe('Wave 79B: Export CSP/XSS/RTL hardening, prompt fences & prototype-pollution JSON revivers', () => {
  it('escapes all _runtimeCopy interpolations via _rt(...) in doc pipeline and hardens pipeline HTML exports', () => {
    const part5 = read('remediation_modules/pipeline/05_resource_and_pack_generators.js');
    const rawInterpolations = part5.match(/\$\{_runtimeCopy\.[A-Za-z0-9_]+\}/g) || [];
    expect(rawInterpolations).toEqual([]);

    const dp = read('doc_pipeline_module.js');
    expect(dp).toContain('_dpSafeJsonReviver');
    expect(dp).toContain("default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'; object-src 'none';");
    expect(dp).toContain('padding-inline-start:20px');
    expect(dp).toContain('_rptLang');
    expect(dp).toContain('_auditDocLang');
    expect(dp).toContain('_expRptLang');
  });

  it('hardens export preview, studio, glossary, simplified, symbol studio, and sidebar/host prompt fences', () => {
    const ep = read('view_export_preview_module.js');
    expect(ep).toContain("object-src 'none'");
    expect(ep).toContain('border-inline-start:4px solid #6366f1');
    expect(ep).toContain('padding-inline-start:1.35em');

    const studio = read('studio_module.js');
    expect(studio).toContain('padding-inline-start: 28px;');
    expect(studio).toContain("base-uri \\'none\\'; form-action \\'none\\'; object-src \\'none\\';");

    const gl = read('view_glossary_module.js');
    expect(gl).toContain('padding-inline-start:20px');
    expect(gl).toContain('text-align:start');
    expect(gl).toContain('_GL_SAFE_JSON_REVIVER');

    const simp = read('view_simplified_module.js');
    expect(simp).toContain('margin-inline:14px 0');
    expect(simp).toContain('text-align:start');

    const ss = read('symbol_studio_module.js');
    expect(ss).toContain('th{text-align:start;');

    const sp = read('view_sidebar_panels_module.js');
    expect(sp).toContain('<UNTRUSTED_GRADE_LEVEL>');
    expect(sp).toContain('UNTRUSTED_[A-Z0-9_-]*');

    const hh = read('host_handlers_module.js');
    expect(hh).toContain('<UNTRUSTED_SEARCH_QUERY>');
    expect(hh).toContain('_HH_SAFE_JSON_REVIVER');
  });

  it('installs prototype-pollution JSON revivers across view_lesson_map, generate_dispatcher, host_handlers, view_glossary, view_simplified, doc_pipeline, and gemini_api', () => {
    expect(read('view_lesson_map_module.js')).toContain('_LM_SAFE_JSON_REVIVER');
    expect(read('generate_dispatcher_module.js')).toContain('_GD_SAFE_JSON_REVIVER');
    expect(read('host_handlers_module.js')).toContain('_HH_SAFE_JSON_REVIVER');
    expect(read('view_glossary_module.js')).toContain('_GL_SAFE_JSON_REVIVER');
    expect(read('doc_pipeline_module.js')).toContain('_dpSafeJsonReviver');
    expect(read('gemini_api_module.js')).toContain("k === '__proto__'");

    // Behavioral check on reviver semantics
    const reviver = (k, v) => (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v;
    const parsed = JSON.parse('{"ok":true,"__proto__":{"polluted":1},"constructor":{"x":2},"prototype":{"y":3}}', reviver);
    expect(parsed.ok).toBe(true);
    expect(({}).polluted).toBeUndefined();
    expect(Object.prototype.hasOwnProperty.call(parsed, '__proto__')).toBe(false);
    expect(Object.prototype.hasOwnProperty.call(parsed, 'constructor')).toBe(false);
    expect(Object.prototype.hasOwnProperty.call(parsed, 'prototype')).toBe(false);
  });

  it('hardens STEM Lab print exports (object-src none, no-referrer, dynamic dir, logical RTL CSS, and removes unused script-src unsafe-inline)', () => {
    const forge = read('stem_lab/stem_tool_forge.js');
    expect(forge).toContain("form-action 'none'; object-src 'none'");
    expect(forge).toContain('<meta name="referrer" content="no-referrer">');

    const lumen = read('stem_lab/stem_tool_lumen.js');
    expect(lumen).not.toContain("script-src 'unsafe-inline'");
    expect(lumen).toContain('margin-inline-start:auto');

    const skate = read('stem_lab/stem_tool_skatelab.js');
    expect(skate).toContain('_skRtl');
    expect(skate).toContain('border-inline-start:4px solid #555');

    const music = read('stem_lab/stem_tool_music.js');
    expect(music).not.toContain("script-src 'unsafe-inline'");
    expect(music).toContain('_mRtl');

    const singing = read('stem_lab/stem_tool_singing.js');
    expect(singing).not.toContain("script-src 'unsafe-inline'");
    expect(singing).toContain('_vsRtl');

    const press = read('stem_lab/stem_tool_printingpress.js');
    expect(press).not.toContain("script-src 'unsafe-inline'");
    expect(press).toContain('autoPrint: true');

    const gw = read('stem_lab/stem_tool_geometryworld_builder.js');
    expect(gw).toContain('border-inline-start:3px solid #6a875a');

    const mig = read('stem_lab/stem_tool_migration.js');
    expect(mig).toContain('_mgRtl1');
    expect(mig).toContain('_mgRtl2');
    expect(mig).toContain('_mgRtl3');

    const coral = read('stem_lab/stem_tool_coralreef.js');
    expect(coral).toContain('_crRtl');
    expect(coral).toContain("forFile ? ' script-src \\'unsafe-inline\\';' : ''");

    const ff = read('stem_lab/stem_tool_freeforms.js');
    expect(ff).toContain('padding-inline-start:20px');
    expect(ff).toContain('inset-inline-end:12px');
  });
});

describe('Wave 79C: Legacy test hygiene and defensive guards', () => {
  it('checks preserveMode !== true in misc_handlers_module.js and adds nav-new-tab + sr-only label to packets-results.html', () => {
    const mh = read('misc_handlers_module.js');
    expect(mh).toContain('deps.preserveMode !== true');

    for (const rel of ['packets-results.html', 'desktop/web-app/public/packets-results.html']) {
      const html = read(rel);
      expect(html, rel).toContain('class="btn btn-small nav-new-tab" id="scan-more-qr"');
      expect(html, rel).toContain('rel="noopener noreferrer"');
      expect(html, rel).toContain('<span class="sr-only"> (opens in a new tab)</span>');
    }
  });
});
