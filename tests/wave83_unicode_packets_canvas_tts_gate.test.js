import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const ROOT = process.cwd();
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

function evalSafetyLayer(winOverrides = {}) {
  const src = read('sel_hub/sel_safety_layer.js');
  const utterances = [];
  function FakeUtterance(text) {
    this.text = text;
    this.lang = '';
    this.rate = 1;
    this.volume = 1;
  }
  const synth = {
    canceled: 0,
    cancel() { this.canceled++; },
    speak(u) { utterances.push(u); },
  };
  const win = {
    document: {
      title: 'Test SEL',
      documentElement: { lang: 'es-MX', dir: 'ltr' },
      body: { innerText: 'My SEL reflection line 1\nLine 2' },
      createElement: () => ({}),
      getElementById: () => null,
      querySelector: () => null,
    },
    location: { protocol: 'https:', hostname: 'alloflow.app', href: 'https://alloflow.app/' },
    speechSynthesis: synth,
    SpeechSynthesisUtterance: FakeUtterance,
    ...winOverrides,
  };
  const ctx = vm.createContext({
    window: win,
    document: win.document,
    SpeechSynthesisUtterance: FakeUtterance,
    console,
    setTimeout,
    clearTimeout,
  });
  vm.runInContext(src, ctx, { filename: 'sel_hub/sel_safety_layer.js' });
  return { win, synth, utterances };
}

describe('Wave 83 — Non-Latin Unicode Unblocking, Packet Security, Canvas Dialog/Print, TTS Parity & JSON Revivers', () => {
  describe('83A. Non-Latin Unicode Unblocking & Learner-ID/Filename Collision Prevention', () => {
    it('replaces ASCII-only tokenizers and word counts with Unicode/Intl.Segmenter across all 8 grading/studio modules', () => {
      expect(read('view_brainstorm_source.jsx')).toMatch(/Intl\.Segmenter/);
      expect(read('view_brainstorm_source.jsx')).toMatch(/\\p\{L\}\\p\{M\}\\p\{N\}/);

      const dbq = read('view_dbq_source.jsx');
      expect(dbq).toMatch(/function dbqCountWords\(text\)/);
      expect(dbq).toMatch(/Intl\.Segmenter/);
      expect(dbq).toMatch(/dbqCountWords\(o\.essayText/);

      const pt = read('poet_tree_module.js');
      expect(pt).toMatch(/function _ptUnicodeWords/);
      expect(pt).toMatch(/\\p\{L\}\\p\{M\}/);
      expect(pt).toMatch(/rhymeQuery\.trim\(\)\.toLowerCase\(\);[\s\S]{0,120}\\p\{L\}\\p\{M\}\\p\{N\}/);

      expect(read('view_sentence_frames_source.jsx')).toMatch(/function _scaffoldTokenize/);
      expect(read('view_concept_sort_source.jsx')).toMatch(/function _csTokenize/);
      expect(read('view_timeline_source.jsx')).toMatch(/function _tlTokenize/);

      const mf = read('math_fluency_module.js');
      expect(mf).toMatch(/\\p\{L\}\\p\{M\}\\p\{N\}/);

      // Video Studio chapter titles preserve non-Latin and stay byte-identical between module & HTML
      const vsMod = read('video_studio_module.js');
      const vsHtml = read('video_studio/video_studio.html');
      expect(vsMod).toMatch(/vsChapterTitleFromText[\s\S]{0,200}\\p\{L\}\\p\{M\}\\p\{N\}/);
      expect(vsHtml).toMatch(/vsChapterTitleFromText[\s\S]{0,200}\\p\{L\}\\p\{M\}\\p\{N\}/);
    });

    it('upgrades ASCII slugifiers to Unicode + deterministic hash fallback across all 15 packet, Life Skills, and SEL files', () => {
      const slugFiles = [
        'packet_cat_builder.js',
        'packet_sound_check_builder.js',
        'packet_check_builder.js',
        'packets-results.js',
        'life_skills_outing/engine.js',
        'life_skills_outing/outing.js',
        'life_skills_kitchen/life_skills_kitchen.html',
        'life_skills_laundry/life_skills_laundry.html',
        'life_skills_repair/life_skills_repair.html',
        'life_skills_safety/life_skills_safety.html',
        'life_skills_transit/life_skills_transit.html',
        'life_skills_capstone/life_skills_capstone.html',
        'sel_hub/sel_tool_compassion.js',
        'sel_hub/sel_tool_execfunction.js',
        'sel_hub/sel_tool_growthmindset.js',
      ];
      for (const f of slugFiles) {
        const src = read(f);
        expect(src, `${f} must preserve Unicode letters/digits`).toMatch(/\\p\{L\}\\p\{M\}\\p\{N\}/);
        expect(src, `${f} must include deterministic FNV-1a hash fallback`).toMatch(/2166136261/);
      }

      // Runtime proof on life_skills_outing/engine.js cleanScope: distinct non-Latin learners never collide
      const engSrc = read('life_skills_outing/engine.js');
      const m = engSrc.match(/function cleanScope\([^)]*\)\{[^\n]+\}/);
      expect(m).toBeTruthy();
      const fn = vm.runInNewContext(`(${m[0]})`);
      expect(fn('李明')).toBe('李明');
      expect(fn('王芳')).toBe('王芳');
      expect(fn('李明')).not.toBe(fn('王芳'));
      expect(fn('أحمد')).toBe('أحمد');
      expect(fn('!!!')).not.toBe(fn('???'));
    });
  });

  describe('83B. Offline Packet Privacy/CSP/CSV Hardening, Logical RTL CSS & Prototype-Pollution JSON Revivers', () => {
    it('adds no-referrer to word_sounds_take_home_loader, hardens cbmCsvCell, and enforces explicit CSP directives', () => {
      const ws = read('word_sounds_take_home_loader.js');
      expect(ws).toMatch(/<meta name="referrer" content="no-referrer">/);

      // Runtime test on packet_check_builder.js cbmCsvCell formula injection hardening
      const pcb = read('packet_check_builder.js');
      const cm = pcb.match(/function cbmCsvCell\(value\)\s*\{[\s\S]*?\n\s*\}/);
      expect(cm).toBeTruthy();
      const cbmCsvCell = vm.runInNewContext(`(${cm[0]})`);
      expect(cbmCsvCell('=SUM(A1:A2)')).toBe(`"'=SUM(A1:A2)"`);
      expect(cbmCsvCell('  =CMD()')).toBe(`"'  =CMD()"`);
      expect(cbmCsvCell('\uFEFF+1+1')).toBe(`"'\uFEFF+1+1"`);
      expect(cbmCsvCell('\u00A0|calc')).toBe(`"'\u00A0|calc"`);
      expect(cbmCsvCell('\tfoo')).toBe(`"'\tfoo"`);
      expect(cbmCsvCell('\nbar')).toBe(`"'\nbar"`);
      expect(cbmCsvCell('Normal student')).toBe('"Normal student"');

      // Explicit object-src 'none' / connect-src 'none'
      expect(read('packet_cat_builder.js')).toMatch(/object-src 'none'; connect-src 'none'/);
      expect(read('packet_sound_check_builder.js')).toMatch(/object-src 'none'; connect-src 'none'/);
      expect(pcb).toMatch(/object-src \\'none\\'; connect-src \\'none\\'/);
      expect(read('lesson_board_sharing.js')).toMatch(/object-src &#39;none&#39;; connect-src &#39;none&#39;/);
      expect(read('export_handlers_module.js')).toMatch(/object-src \\'none\\'; connect-src \\'none\\'/);
      expect(read('export_module.js')).toMatch(/object-src 'none'; connect-src 'none'/);
      for (const f of ['mtss_triage_source.jsx', 'sped_timelines_source.jsx', 'dispro_analyzer_source.jsx', 'view_alignment_report_source.jsx']) {
        expect(read(f), `${f} must include connect-src 'none'`).toMatch(/object-src \\'none\\'; connect-src \\'none\\'/);
      }
      expect(read('view_session_modal_source.jsx')).toMatch(/object-src 'none'; connect-src 'none'/);
      expect(read('it_coach/it_coach.html')).toMatch(/content="default-src 'self';/);
    });

    it('expands RTL language detection, dynamic ?lang=/dir on companion HTMLs, and logical RTL CSS across the 7 views', () => {
      const aac = read('packet_aac_builder.js');
      expect((aac.match(/ar\|fa\|he\|iw\|ur\|ps\|sd\|yi\|ckb\|dv\|ug\|ku/g) || []).length).toBeGreaterThanOrEqual(3);

      for (const h of [
        'life_skills_outing/life_skills_outing.html',
        'life_skills_kitchen/life_skills_kitchen.html',
        'life_skills_laundry/life_skills_laundry.html',
        'life_skills_repair/life_skills_repair.html',
        'life_skills_safety/life_skills_safety.html',
        'life_skills_transit/life_skills_transit.html',
        'life_skills_capstone/life_skills_capstone.html',
        'video_studio/video_studio.html',
      ]) {
        expect(read(h), `${h} must bootstrap ?lang=/dir`).toMatch(/document\.documentElement\.dir='rtl'/);
      }

      for (const f of [
        'poet_tree_module.js',
        'view_dbq_source.jsx',
        'view_concept_sort_source.jsx',
        'view_timeline_source.jsx',
        'view_outline_source.jsx',
        'view_brainstorm_source.jsx',
        'view_math_source.jsx',
      ]) {
        expect(read(f), `${f} must use logical RTL CSS properties`).toMatch(/(?:border-inline-start|padding-inline-start|margin-inline-start|text-align:start)/);
      }
    });

    it('adds prototype-pollution JSON revivers across all 15 Wave 83B JSON targets', () => {
      const reviverTargets = [
        'word_sounds_take_home_loader.js',
        'packet_aac_builder.js',
        'packet_vocab_builder.js',
        'packets_main_app_compiler.js',
        'export_module.js',
        'view_header_source.jsx',
        'view_dbq_source.jsx',
        'view_quiz_source.jsx',
        'lesson_board_ui.jsx',
        'lesson_board_scenery_generation.jsx',
        'lesson_board_sandbox_ui.jsx',
        'view_student_save_adventure_source.jsx',
        'lingua_practice_module.js',
        'math_fluency_module.js',
        'view_assignment_center_source.jsx',
      ];
      for (const f of reviverTargets) {
        expect(read(f), `${f} must strip __proto__/constructor/prototype in JSON.parse`).toMatch(/__proto__/);
      }
    });
  });

  describe('83C. Canvas Dialog/Print Compatibility & Central ttsProvider === "off" Parity', () => {
    it('replaces native alert/confirm dialogs and adds Blob/iframe print fallbacks across views, studios, and 45 SEL tools', () => {
      expect(read('view_project_settings_source.jsx')).not.toMatch(/\bwindow\.alert\s*\(/);
      expect(read('view_project_settings_source.jsx')).toMatch(/allo-project-settings-warning-toast/);

      expect(read('it_coach/it_coach.html')).toMatch(/function showCoachConfirmDialog/);
      const vsHtml = read('video_studio/video_studio.html');
      expect(vsHtml).toMatch(/function vsShowConfirmModal/);
      // fec534c0da moved the last one (confirmUnknownOriginSend) to vsShowConfirmModal, so no native confirm remains.
      const vsCodeNoComments = vsHtml.replace(/\/\/[^\n]*/g, '');
      const nativeConfirmCalls = vsCodeNoComments.match(/\b(?:window\.)?confirm\s*\(/g) || [];
      expect(nativeConfirmCalls.length).toBe(0);
      expect(vsCodeNoComments).toMatch(/function confirmUnknownOriginSend\(\)[\s\S]{0,1200}vsShowConfirmModal\(/);

      expect(read('export_handlers_module.js')).toMatch(/_alloPrintableDocument/);
      expect(read('export_handlers_module.js')).toMatch(/_alloSendToPrint[\s\S]*?offerPrintableCopy/);
      expect(read('mind_map_module.js')).toMatch(/throughline-unit-outline\.html/);
      expect(read('view_lesson_teaching_script_source.jsx')).toMatch(/teaching-script-spoken-print\.html/);
      expect(read('view_lesson_plan_source.jsx')).toMatch(/lesson-plan-summary\.html/);

      // SEL print fallback helper + 45 SEL tools wired
      expect(read('sel_hub/sel_safety_layer.js')).toMatch(/window\.SelHub\.printCurrentPage/);
      expect(read('sel_hub/sel_tool_cultureexplorer.js')).toMatch(/culture-explorer-interview\.html/);
      expect(read('sel_hub/sel_tool_digitalwellbeing.js')).toMatch(/CONFIDENTIAL-digital-wellbeing-packet\.html/);
      expect(read('sel_hub/sel_tool_upstander.js')).toMatch(/CONFIDENTIAL-upstander-counselor-packet\.html/);

      const selTools = fs.readdirSync(path.join(ROOT, 'sel_hub')).filter(f => /^sel_tool_.*\.js$/.test(f));
      const wiredPrint = selTools.filter(f => read(`sel_hub/${f}`).includes('SelHub.printCurrentPage'));
      expect(wiredPrint.length).toBeGreaterThanOrEqual(44);
    });

    it('runtime: SelHub.speakFallback enforces ttsProvider === "off", __alloIsTtsOff, global mute, clamped volume/rate, and BCP-47 lang', () => {
      // Allowed normal case: clamps rate & volume, sets BCP-47 lang
      let env = evalSafetyLayer({ __alloVoiceVolume: 2.5, __alloPlaybackRate: 4.0 });
      expect(env.win.SelHub.speakFallback('Hola mundo')).toBe(true);
      expect(env.utterances.length).toBe(1);
      expect(env.utterances[0].lang).toBe('es-MX');
      expect(env.utterances[0].volume).toBe(1);
      expect(env.utterances[0].rate).toBe(2);

      // Suppressed when __alloIsTtsOff() returns true
      env = evalSafetyLayer({ __alloIsTtsOff: () => true });
      expect(env.win.SelHub.speakFallback('Blocked')).toBe(false);
      expect(env.utterances.length).toBe(0);

      // Suppressed when alloflow_ai_config has ttsProvider === 'off'
      env = evalSafetyLayer({ localStorage: { getItem: () => JSON.stringify({ ttsProvider: 'off' }) } });
      expect(env.win.SelHub.speakFallback('Blocked')).toBe(false);
      expect(env.utterances.length).toBe(0);

      // Suppressed when globally muted
      env = evalSafetyLayer({ __alloIsGlobalMuted: () => true });
      expect(env.win.SelHub.speakFallback('Blocked')).toBe(false);
      expect(env.utterances.length).toBe(0);
    });

    it('enforces ttsProvider === "off", __alloIsTtsOff, volume, rate, and BCP-47 lang across immersive_reader, 9 educator panels, views, 26 SEL tools, and companions', () => {
      const mustHaveTtsParity = [
        'immersive_reader_source.jsx',
        'admin_hub_source.jsx',
        'mtss_triage_source.jsx',
        'sped_timelines_source.jsx',
        'dispro_analyzer_source.jsx',
        'walkthrough_copilot_source.jsx',
        'brand_profile_editor_source.jsx',
        'onboarding_coach_source.jsx',
        'view_educator_hub_modal_source.jsx',
        'view_analysis_source.jsx',
        'story_stage_module.js',
        'student_interaction_source.jsx',
        'view_brainstorm_source.jsx',
        'view_concept_sort_source.jsx',
        'view_dbq_source.jsx',
        'view_lesson_plan_source.jsx',
        'view_lesson_teaching_script_source.jsx',
        'view_math_source.jsx',
        'view_outline_source.jsx',
        'view_quiz_source.jsx',
        'view_sentence_frames_source.jsx',
        'view_socratic_chat_source.jsx',
        'view_timeline_source.jsx',
        'life_skills_outing/outing.js',
        'it_coach/it_coach.html',
        'video_studio/video_studio.html',
      ];
      for (const f of mustHaveTtsParity) {
        const src = read(f);
        expect(src, `${f} must check __alloIsTtsOff`).toMatch(/__alloIsTtsOff/);
        expect(src, `${f} must check ttsProvider === 'off'`).toMatch(/ttsProvider\s*===\s*['"]off['"]/);
        expect(src, `${f} must clamp __alloVoiceVolume`).toMatch(/__alloVoiceVolume/);
        expect(src, `${f} must clamp __alloPlaybackRate`).toMatch(/__alloPlaybackRate/);
      }

      const selTools = fs.readdirSync(path.join(ROOT, 'sel_hub')).filter(f => /^sel_tool_.*\.js$/.test(f));
      const ttsSelTools = selTools.filter(f => {
        const s = read(`sel_hub/${f}`);
        return /SelHub\.speakFallback|__alloIsTtsOff/.test(s);
      });
      expect(ttsSelTools.length).toBeGreaterThanOrEqual(26);
    });
  });
});
