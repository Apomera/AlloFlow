import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import vm from 'node:vm';

const read = (p) => readFileSync(resolve(process.cwd(), p), 'utf8');

function runScriptInSandbox(filePath, extraGlobals = {}) {
  const code = read(filePath);
  const win = { AlloModules: {}, ...extraGlobals };
  const mod = { exports: {} };
  const ctx = vm.createContext({
    window: win,
    globalThis: win,
    module: mod,
    exports: mod.exports,
    URL,
    URLSearchParams,
    Map,
    Set,
    Promise,
    Error,
    Date,
    Object,
    Array,
    String,
    Number,
    Boolean,
    RegExp,
    Math,
    JSON,
    console,
    ...extraGlobals,
  });
  vm.runInContext(code, ctx);
  return { win, exports: mod.exports };
}

describe('Wave 87 — Non-Latin Unicode, AlloSheet BOM/CSV, Canvas Dialog/Print, RTL CSS & JSON Revivers Gate', () => {
  describe('87A — Non-Latin Unicode Hard-Blocks & 24 Filename Slugifiers', () => {
    it('packet_maze_builder.js tokenizes non-Latin Unicode passages and detects CJK/Arabic sentence boundaries', () => {
      const { win } = runScriptInSandbox('packet_maze_builder.js');
      const maze = win.AlloPacketMaze;
      expect(maze).toBeTruthy();

      const arSrc = read('packet_maze_builder.js');
      expect(arSrc).toContain('/^[\\p{L}\\p{M}]{3,12}$/u');
      expect(arSrc).toContain('/[.!?。！？؟]/');

      const out = maze.generateMaze('تشرق الشمس كل صباح على المدينة الجميلة. يذهب الطلاب إلى المدرسة بحماس كل يوم؟ يتعلمون العلوم والرياضيات معا!', { everyN: 3 });
      expect(out.stats.totalWords).toBeGreaterThanOrEqual(12);
    });

    it('text_inquiry_core.js splits CJK/Arabic sentences and text_inquiry_search.js matches non-Latin metadata', () => {
      const coreEnv = runScriptInSandbox('text_inquiry/text_inquiry_core.js');
      const core = coreEnv.win.AlloFlowTextInquiryCore;
      expect(core).toBeTruthy();
      const sents = core.splitSentences('太阳升起来了。学生们去上学！他们喜欢学习吗？');
      expect(sents.length).toBe(3);
      const arSents = core.splitSentences('ذهب الطالب إلى المدرسة؟ نعم درس العلوم.');
      expect(arSents.length).toBe(2);

      const searchEnv = runScriptInSandbox('text_inquiry/text_inquiry_search.js', {
        location: { origin: 'https://alloflow-cdn.pages.dev', protocol: 'https:', search: '' },
        addEventListener: () => {},
        setTimeout,
        clearTimeout,
      });
      const search = searchEnv.win.AlloFlowTextInquirySearch;
      expect(search).toBeTruthy();
      const match = search.compareMetadataField('العلوم الطبيعية', 'العلوم الطبيعية الحديثة');
      expect(match.kind).toBe('ok');
      const cjkMatch = search.compareMetadataField('光合作用', '植物的光合作用研究');
      expect(cjkMatch.kind).toBe('ok');

      const tiHtml = read('text_inquiry/text_inquiry.html');
      expect(tiHtml).toContain('\\p{L}\\p{M}\\p{N}');
    });

    it('allo_sheet_casebook.js matches Unicode parameter aliases and produces Unicode+hash filenames', () => {
      const { exports: Casebook } = runScriptInSandbox('allo_sheet/allo_sheet_casebook.js');
      const tables = Casebook.buildTables({
        title: 'دراسة الحرارة',
        caseLabel: 'عينة',
        cases: ['عينة 1'],
        parameters: [{ label: 'درجة الحرارة', aliases: ['الحرارة', 'درجة الحرارة'], type: 'number', unit: '°C' }],
      }, '2026-12-07T00:00:00.000Z');
      expect(tables[0].fileName).toContain('.csv');
      expect(tables[0].fileName).not.toBe('.csv');

      const src = read('allo_sheet/allo_sheet_casebook.js');
      expect(src).toContain('(?<![\\\\p{L}\\\\p{M}\\\\p{N}_])');
      expect(src).toContain('fnv1aHex');
    });

    it('view_export_preview_source.jsx citation fingerprint preserves non-Latin citations & symbol_studio allows Unicode phonics', () => {
      const vep = read('view_export_preview_source.jsx');
      expect(vep).toMatch(/_builderCitationSourceFingerprint[\s\S]*?\\p\{L\}\\p\{N\}/);
      expect(vep).toMatch(/_builderCitationSourceFingerprint[\s\S]*?fnv1a/);

      const sym = read('symbol_studio_module.js');
      expect(sym).toContain('/^[\\p{L}\\p{M}]+$/u.test(w.displayLabel)');
    });

    it('connected_escape_room_transfer.js and all 24 filename slugifiers preserve Unicode + deterministic FNV-1a fallback', async () => {
      const transfer = await import(resolve(process.cwd(), 'connected_escape_room_transfer.js'));
      expect(transfer.roomFileName('مختبر العلوم')).toBe('escape-room-مختبر-العلوم.alloroom.json');
      expect(transfer.roomFileName('🔬🧪')).toMatch(/^escape-room-room-[0-9a-f]{8}\.alloroom\.json$/);
      expect(transfer.roomFileName('🔬🧪')).not.toBe(transfer.roomFileName('🌍🚀'));

      const files = [
        'packet_choice_builder.js',
        'packet_life_skills_builder.js',
        'packet_manipulative_builder.js',
        'packet_maze_builder.js',
        'packet_playlist_builder.js',
        'packet_sel_builder.js',
        'packet_stem_lab_builder.js',
        'behavior_lens_module.js',
        'symbol_studio_module.js',
        'seating_chart_source.jsx',
        'allohaven_module.js',
        'cinematic_studio_module.js',
        'studio_module.js',
        'anchor_charts_source.jsx',
        'report_writer_module.js',
        'remediation_modules/pipeline/05_resource_and_pack_generators.js',
        'meeting_docs_source.jsx',
        'whiteboard/whiteboard.html',
        'alphafold_explorer/alphafold_explorer.html',
        'allo_sheet/allo_sheet.js',
        'connected_escape_room_transfer.js',
        'connected_escape_room_debrief.jsx',
        'connected_escape_room_source.jsx',
        'view_directions_result_source.jsx',
        'view_word_sounds_preview_source.jsx',
      ];
      for (const f of files) {
        const src = read(f);
        expect(src, `${f} missing Unicode \\p{L}\\p{M}\\p{N} filename slug`).toMatch(/\\p\{L\}\\p\{M\}\\p\{N\}/);
        expect(src, `${f} missing FNV-1a hash fallback`).toMatch(/2166136261|fnv1a/);
      }
    });
  });

  describe('87B — AlloSheet Double-BOM, CSV Formula Guards, Canvas Dialog/Print & RTL/Lang', () => {
    it('fixes double UTF-8 BOM in allo_sheet.js and hardens CSV formula guards across symbol_studio, allohaven, and doc_pipeline', () => {
      const asSrc = read('allo_sheet/allo_sheet.js');
      expect(asSrc).toContain('csvText.charCodeAt(0) === 0xFEFF ? csvText');
      expect(asSrc).not.toContain("new Blob(['\\uFEFF' + csvText]");

      const sym = read('symbol_studio_module.js');
      expect(sym).toContain('\\u00A0\\uFEFF\\u200B-\\u200F');
      expect(sym).toContain("csvCell(t.ts || '')");

      const ah = read('allohaven_module.js');
      expect(ah).toContain('\\u00A0\\uFEFF\\u200B-\\u200F');

      const dp = read('remediation_modules/pipeline/02b_core_audit_and_batch.js');
      expect(dp).toContain('\\u00A0\\uFEFF\\u200B-\\u200F');
      expect(dp).toContain("_csvCell(f.status || '')");
    });

    it('replaces window.confirm in immersive_geometry.html and hardens print fallbacks in allohaven, behavior_lens, and anchor_charts', () => {
      const ig = read('immersive_geometry/immersive_geometry.html');
      expect(ig).not.toContain('window.confirm(');
      expect(ig).toContain('showStartOverDialog');
      expect(ig).toContain("setAttribute('role', 'alertdialog')");

      const ah = read('allohaven_module.js');
      expect(ah).toContain('function _havenPrintWithFallback');
      const printCalls = ah.split(/\r?\n/).filter((l) => /window\.print\s*\(/.test(l) && !/^\s*\/\//.test(l));
      expect(printCalls.length).toBe(1);

      const bl = read('behavior_lens_module.js');
      expect(bl).toContain("window.addEventListener('beforeprint'");
      expect(bl).toContain('if (beforePrintFired) return;');

      const ac = read('anchor_charts_source.jsx');
      expect(ac).toContain("window.addEventListener('beforeprint'");
    });

    it('propagates ?lang= and dir="rtl" across all 9 standalone apps and makes zoom_gallery fmtLen locale-aware', () => {
      const htmlApps = [
        'sim_shelf/sim_shelf.html',
        'zoom_gallery/zoom_gallery.html',
        'alphafold_explorer/alphafold_explorer.html',
        'circuit_shelf/circuit_shelf.html',
        'molecule_shelf/molecule_shelf.html',
        'immersive_geometry/immersive_geometry.html',
        'whiteboard/whiteboard.html',
        'text_inquiry/text_inquiry.html',
      ];
      for (const f of htmlApps) {
        const src = read(f);
        expect(src, `${f} missing ?lang= reader`).toContain("get('lang')");
        expect(src, `${f} missing dir rtl setter`).toContain("document.documentElement.dir=");
      }
      const asJs = read('allo_sheet/allo_sheet.js');
      expect(asJs).toContain("get('lang')");
      expect(asJs).toContain('document.documentElement.dir =');

      const zg = read('zoom_gallery/zoom_gallery.html');
      expect(zg).not.toContain("toLocaleString('en-US')");
      expect(zg).toContain('toLocaleString(activeLocale)');
    });

    it('uses logical RTL CSS and expanded RTL language detection in behavior_lens, symbol_studio, and doc_pipeline', () => {
      const bl = read('behavior_lens_module.js');
      expect(bl).toContain('padding-inline-start:20px');
      expect(bl).toContain('text-align:start;padding:6px 10px');

      const sym = read('symbol_studio_module.js');
      expect(sym).toContain('prs|ur|ps|ku|ckb|sd|ug|yi|dv');
      expect(sym).toContain('padding-inline-start:18px');

      const dp1 = read('remediation_modules/pipeline/01_pure_helpers_and_policies.js');
      expect(dp1).toContain('inset-inline-start:-9999px');
      expect(dp1).toContain('border-inline-start:4px solid #4f46e5');
      expect(dp1).not.toContain('left:-9999px');

      const dp5 = read('remediation_modules/pipeline/05_resource_and_pack_generators.js');
      expect(dp5).toContain('border-inline-start:4px solid #6366f1');
      expect(dp5).toContain('padding-inline-start:24px');
    });
  });

  describe('87C — Prototype-Pollution JSON Revivers & Suggestion HTML Sanitization', () => {
    it('sanitizes replacementHtml locally inside _builderReplaceSuggestionHtml', () => {
      const vep = read('view_export_preview_source.jsx');
      expect(vep).toMatch(/function _builderReplaceSuggestionHtml[\s\S]*?_builderSanitizeTemplateHtml\(doc/);
    });

    it('adds prototype-stripping revivers to JSON.parse across doc_pipeline, escape room, 6 packet builders, seating chart, and symbol studio', () => {
      const reviverFiles = [
        'remediation_modules/pipeline/03b_core_fix_loop.js',
        'remediation_modules/pipeline/05_resource_and_pack_generators.js',
        'connected_escape_room_source.jsx',
        'connected_escape_room_collaboration.jsx',
        'packet_life_skills_builder.js',
        'packet_manipulative_builder.js',
        'packet_maze_builder.js',
        'packet_playlist_builder.js',
        'packet_read_along_builder.js',
        'packet_sel_builder.js',
        'seating_chart_source.jsx',
        'symbol_studio_module.js',
      ];
      for (const f of reviverFiles) {
        const lines = read(f).split(/\r?\n/);
        const bare = lines.filter((l) => {
          if (!/JSON\.parse\s*\(/.test(l)) return false;
          if (/^\s*\/\//.test(l)) return false;
          return !/function\s*\(\s*[a-z_]+\s*,\s*[a-z_]+\s*\)|__proto__|_safeJsonRev|_annoSafeRev|_safeRev|reviver|\(k,\s*v\)|\(key,\s*val/i.test(l);
        });
        expect(bare, `${f} still has bare JSON.parse: ${bare.join(' | ')}`).toHaveLength(0);
      }
    });
  });
});
