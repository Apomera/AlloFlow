import { describe, it, expect } from 'vitest';
import { sliceBetween } from './helpers/anchored_slice.js';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const ROOT = path.resolve(__dirname, '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

describe('Export Parity Wave 8 — CSV Safety, Sandboxed Print Fallbacks, STEM Lab & Studio HTML Exports', () => {
  describe('1. CSV formula-injection alignment (leading whitespace + pipe + control chars)', () => {
    it('packets_results_reader csvCell guards leading whitespace, pipe, and control chars and unguard reverses them', () => {
      const code = read('packets_results_reader.js');
      expect(code).toContain("[=+-@|]".replace('-', '\\-'));
      expect(code).toContain("function unguard(cell)");
      expect(code).toContain("/^'(?:[\\t\\r\\n\\v\\f\\u00A0\\uFEFF ]*[=+\\-@|]|[\\t\\r\\n])/");
      expect(code).toContain("/^(?:[\\t\\r\\n\\v\\f\\u00A0\\uFEFF ]*[=+\\-@|]|[\\t\\r\\n])/");

      // Exercise the exact regex contract
      const guardRe = /^(?:[\t\r\n\v\f\u00A0\uFEFF ]*[=+\-@|]|[\t\r\n])/;
      const unguardRe = /^'(?:[\t\r\n\v\f\u00A0\uFEFF ]*[=+\-@|]|[\t\r\n])/;
      for (const payload of ['=SUM(A1)', '  =1+1', '\u00A0+cmd', '\uFEFF-1', '|calc', '\tformula', '\r\ninject', '@SUM(1)']) {
        expect(guardRe.test(payload)).toBe(true);
        const guarded = "'" + payload;
        expect(unguardRe.test(guarded)).toBe(true);
        expect(guarded.slice(1)).toBe(payload);
      }
      expect(guardRe.test('Normal Student')).toBe(false);
    });

    it('all packet builders, take-home loader, BehaviorLens and Lingua share full formula-injection regex', () => {
      const targets = [
        'packets-print-cards.js',
        'word_sounds_take_home_loader.js',
        'packet_cat_builder.js',
        'packet_sound_check_builder.js',
        'behavior_lens_module.js',
        'lingua_practice_module.js',
      ];
      for (const rel of targets) {
        const src = read(rel);
        expect(src, `${rel} missing expanded CSV formula regex`).toContain("\\u00A0\\uFEFF ]*[=+\\-@|]");
      }
      // BehaviorLens Latency Recorder and Cumulative Record now route through csvCell
      const bl = read('behavior_lens_module.js');
      expect(bl).toContain("const header = ['Trial', 'Latency(s)', 'Response', 'Timestamp'].map(csvCell).join(',');");
      expect(bl).toContain("const header = ['Session', 'Count', 'Cumulative'].map(csvCell).join(',');");
    });
  });

  describe('2. Existing studio CSP, RTL, sandboxed print fallbacks and missing features', () => {
    it('BehaviorLens hardens all 6 CSP headers and wires blDownloadHtmlFallback on blocked print/popups', () => {
      const bl = read('behavior_lens_module.js');
      const csps = bl.match(/Content-Security-Policy" content="[^"]+"/g) || [];
      expect(csps.length).toBeGreaterThanOrEqual(7);
      for (const tag of csps) {
        expect(tag).toMatch(/base-uri \\?'none\\?'/);
        expect(tag).toMatch(/form-action \\?'none\\?'/);
        expect(tag).toMatch(/object-src \\?'none\\?'/);
      }
      expect(bl).toContain('function blDownloadHtmlFallback(');
      expect(bl).toContain("blDownloadHtmlFallback(html, 'CONFIDENTIAL_behaviorlens-panel.html')");
    });

    it('Report Writer supports RTL dir on buildReportPrintHtml, printReport fallback, and printable translated HTML', () => {
      const rw = read('report_writer_module.js');
      expect(rw).toContain("const safeDir = (dir === 'rtl' || dir === 'ltr') ? dir : (/^(?:ar|he|iw|fa|ur|ps|sd|yi|ckb|dv)(?:-|$)/i.test(safeLocale) ? 'rtl' : 'ltr');");
      expect(rw).toContain("object-src \\'none\\';");
      expect(rw).toContain('const buildTranslatedReportHtml = () => {');
      expect(rw).toMatch(/const printTranslatedReport = (?:async )?\(\) => \{/);
      expect(rw).toMatch(/const downloadTranslatedReportHtml = (?:async )?\(\) => \{/);
      expect(rw).toContain("evaluation-report-printable.html'");
    });

    it('PoetTree includes imagePoemUrl in broadsides, artwork in chapbooks, complete CSP and download fallback', () => {
      const pt = read('poet_tree_module.js');
      expect(pt).toContain('illustration: illustration || imagePoemUrl || null,');
      expect(pt).toContain("var rawArtwork = illustration || imagePoemUrl || '';");
      expect(pt).toContain("var rawPoemArt = p.illustration || p.imageUrl || p.imagePoemUrl || '';");
      expect(pt).toContain('var ptDownloadHtmlFallback = function');
      const csps = pt.match(/Content-Security-Policy" content="[^"]+"/g) || [];
      expect(csps.length).toBeGreaterThanOrEqual(2);
      for (const tag of csps) {
        expect(tag).toMatch(/base-uri \\?'none\\?'/);
        expect(tag).toMatch(/form-action \\?'none\\?'/);
        expect(tag).toMatch(/object-src \\?'none\\?'/);
      }
    });

    it('Reading Library, Fluency and Story Stage enforce complete CSP, dynamic lang/dir and download fallbacks', () => {
      const rl = read('reading_library_module.js');
      expect(rl).toContain("base-uri \\'none\\'; form-action \\'none\\'; object-src \\'none\\'");
      expect(rl).toContain("dlA.download = slug + '-printable.html'");

      const fl = read('fluency_module.js');
      expect(fl).toContain("base-uri \\'none\\'; form-action \\'none\\'; object-src \\'none\\'");
      expect(fl).toContain("var isRtl = options.dir === 'rtl'");

      const ss = read('story_stage_module.js');
      expect(ss).toContain("a.download = slug + '-storybook.html'");
      expect(ss).toContain("a.download = slug + '-script.html'");
      expect(ss).toContain("dir=\"rtl\"");
    });

    it('Comms Studio, Seating Chart, Meeting Docs, Family Announcements and Adventure built bundles include Wave 8 upgrades', () => {
      const cs = read('communications_studio_module.js');
      expect(cs).toContain("object-src 'none'");
      expect(cs).toContain('data-comms-download-html');

      const sc = read('seating_chart_module.js');
      expect(sc).toContain('@page{size:landscape;margin:10mm}');
      expect(sc).toContain("object-src 'none'");
      expect(sc).toContain('data-seating-download-svg');

      const md = read('meeting_docs_module.js');
      expect(md).toMatch(/a\.done \? ["']\[x\]["'] : ["']\[ \]["']/);
      expect(md).toMatch(/object-src \\?'none\\?'/);

      const fa = read('family_announcements_module.js');
      expect(fa).toContain('famannPrintHtml');
      expect(fa).toContain("object-src 'none'");
      expect(fa).toMatch(/famannSingleHtml[\s\S]*?<h1\b/);

      const adv = read('view_adventure_module.js');
      expect(adv).toMatch(/object-src \\?'none\\?'/);
      expect(adv).toContain('@media print');
    });
  });

  describe('3. STEM Lab shared printable helper and CSP hardening', () => {
    it('StemLab.buildPrintableHtml and openSafePopup enforce offline CSP, RTL, escaping and Blob fallback', () => {
      const src = read('stem_lab/stem_lab_module.js');
      expect(src).toContain('buildPrintableHtml: function (opts)');
      expect(src).toContain('openSafePopup: function (html, fallbackFilename, opts)');

      // Extract and execute the two helpers in an isolated VM context
      const snippet = '({ ' + sliceBetween(src, 'buildPrintableHtml: function (opts)', '// renderer.dispose() frees GPU objects').trim().replace(/,\s*$/, '') + ' })';
      let clickedDownload = '';
      const fakeDoc = {
        documentElement: { lang: 'ar', dir: 'rtl' },
        body: { appendChild() {}, removeChild() {} },
        createElement() {
          return {
            href: '',
            download: '',
            click() { clickedDownload = this.download; },
          };
        },
      };
      const ctx = {
        document: fakeDoc,
        window: { open: () => null },
        Blob: globalThis.Blob,
        URL: { createObjectURL: () => 'blob:fake', revokeObjectURL: () => {} },
        setTimeout: () => {},
      };
      const helpers = vm.runInNewContext(snippet, ctx);
      const html = helpers.buildPrintableHtml({ title: 'Test <script>x</script>', bodyHtml: '<p>Hello</p>' });
      expect(html).toContain('<html lang="ar" dir="rtl">');
      expect(html).toContain("default-src 'none'; style-src 'unsafe-inline'; img-src data: blob:; font-src data:; base-uri 'none'; form-action 'none'; object-src 'none'");
      expect(html).toContain('<meta name="referrer" content="no-referrer">');
      expect(html).toContain('&lt;script&gt;x&lt;/script&gt;');
      expect(html).toContain('@media print');

      const res = helpers.openSafePopup(html, 'stem-test.html');
      expect(res.opened).toBe(false);
      expect(res.downloaded).toBe(true);
      expect(clickedDownload).toBe('stem-test.html');
    });

    it('TypingPractice, SolarSystem, LifeSkills, CyberDefense and graphing tools enforce offline CSP and print CSS', () => {
      const tp = read('stem_lab/stem_tool_typingpractice.js');
      expect(tp).toContain("default-src \\'none\\'; style-src \\'unsafe-inline\\'; img-src data:; font-src data:; base-uri \\'none\\'; form-action \\'none\\'; object-src \\'none\\'");
      expect(tp).not.toContain('onclick="window.print()"');
      expect(tp).toContain('openSafePopup');

      const ss = read('stem_lab/stem_tool_solarsystem.js');
      expect(ss).toContain("base-uri \\'none\\'; form-action \\'none\\'; object-src \\'none\\'");
      expect(ss).toContain('@media print{:root{color-scheme:light');

      const cd = read('stem_lab/stem_tool_cyberdefense.js');
      expect(cd).toContain("base-uri \\'none\\'; form-action \\'none\\'; object-src \\'none\\'");
      expect(cd).toContain('openSafePopup');

      const ls = read('stem_lab/stem_tool_lifeskills.js');
      expect(ls).toContain("base-uri \\'none\\'; form-action \\'none\\'; object-src \\'none\\'");
      expect(ls).toContain('openSafePopup');

      // 2026-12-14: cf737513fd removed the copy of the graph-access helper that each graphing
      // tool carried inline (about 1,170 lines each). The printable report, with its offline CSP
      // and openSafePopup, now lives once in stem_lab/stem_graph_access.js, which the host loads
      // before each of these tools (stemModuleDependencies). Pin the one template, the wiring,
      // and that no tool brought back a private print template.
      const ga = read('stem_lab/stem_graph_access.js');
      expect(ga).toContain("default-src \\'none\\'; style-src \\'unsafe-inline\\'; img-src data:; font-src data:; script-src \\'none\\'; connect-src \\'none\\'; base-uri \\'none\\'; form-action \\'none\\'; object-src \\'none\\'");
      expect(ga).toContain('<meta name="referrer" content="no-referrer">');
      expect(ga).toContain("window.StemLab.openSafePopup(html, slug + '.html', { autoPrint: true, printDelayMs: 250 })");
      expect(ga).toContain('printReport: printReport');
      expect(ga).not.toContain('onclick="window.print()"');
      const host = read('AlloFlowANTI.txt');
      for (const g of ['stem_tool_calculus.js', 'stem_tool_coordgrid.js', 'stem_tool_dataplot.js', 'stem_tool_funcgrapher.js', 'stem_tool_graphcalc.js']) {
        const gs = read('stem_lab/' + g);
        expect(gs, g).toContain('var graphAccess = window.StemLab._graphAccess || window.__alloGraphAccess;');
        // Each graphing tool's printable Lab Sheet HTML export enforces strict offline CSP with object-src 'none'.
        expect(gs, g).toContain("object-src \\'none\\'; base-uri \\'none\\'; form-action \\'none\\'");
        expect(gs, g).not.toContain('onclick="window.print()"');
        expect(host, g).toMatch(new RegExp("'stem_lab/" + g.replace('.', '\\.') + "': \\[[^\\]]*'stem_lab/stem_graph_access\\.js'\\]"));
      }

      for (const tool of ['stem_tool_aquaculture.js', 'stem_tool_cellular.js', 'stem_tool_citylab.js', 'stem_tool_dinolab.js', 'stem_tool_gisstudio.js', 'stem_tool_migration.js', 'stem_tool_playlab.js', 'stem_tool_printingpress.js', 'stem_tool_renewables.js', 'stem_tool_titration.js']) {
        const ts = read('stem_lab/' + tool);
        expect(ts, tool).toContain('Content-Security-Policy');
        expect(ts, tool).toContain("object-src");
      }
    });
  });

  describe('4. Missing printable offline CSP HTML and ICS exports across major studios', () => {
    it('Live AAC, Test Prep, Research Hub (+ Educator), SpEd Timelines, MTSS, Dispro, Lingua, Concept Quest, Pictionary and Escape Room expose offline CSP HTML exports', () => {
      const checks = [
        ['live_aac_module.js', 'data-live-aac-export-html'],
        ['test_prep_hub_module.js', 'data-test-prep-notes-export-html'],
        ['research_hub_module.js', 'data-rh-download-html'],
        ['research_hub_educator_module.js', 'data-educator-export-brief-html'],
        ['sped_timelines_module.js', 'data-sped-export-html'],
        ['mtss_triage_module.js', 'data-mtss-export-html'],
        ['dispro_analyzer_module.js', 'data-dispro-export-html'],
        ['lingua_practice_module.js', 'data-lingua-export-html'],
        ['concept_quest_teacher_module.js', 'data-cq-export-debrief-html'],
        ['concept_pictionary_module.js', 'data-pictionary-export-debrief'],
        ['connected_escape_room_module.js', 'data-cer-teacher-download-debrief'],
      ];
      for (const [file, marker] of checks) {
        const src = read(file);
        expect(src, `${file} missing ${marker}`).toContain(marker);
        expect(src, `${file} missing strict CSP object-src 'none'`).toMatch(/object-src \\?'none\\?'/);
        expect(src, `${file} missing referrer no-referrer`).toContain('no-referrer');
      }

      // SpEd Timelines also supports RFC 5545 .ics calendar export
      const sped = read('sped_timelines_module.js');
      expect(sped).toContain('data-sped-export-ics');
      expect(sped).toContain('BEGIN:VCALENDAR');
      expect(sped).toContain('BEGIN:VEVENT');
    });

    it('Connected Escape Room buildEscapeDebriefPortfolioHtml supports teacherMode, RTL and strict CSP', async () => {
      const mod = await import('../connected_escape_room_quality.js');
      const html = mod.buildEscapeDebriefPortfolioHtml({
        room: { title: 'Photosynthesis Lab', mission: 'Trace energy', debrief: 'Summary', nodes: [{ id: 'n1', type: 'configure', name: 'Chloroplast' }] },
        progress: { solved: { n1: true }, hints: { n1: 1 }, attempts: { n1: 2 } },
        teacherMode: true,
        lang: 'he',
      });
      expect(html).toContain('<html lang="he" dir="rtl">');
      expect(html).toContain("object-src 'none';");
      expect(html).toContain('<meta name="referrer" content="no-referrer">');
      expect(html).toContain('Class Debrief Discussion Prompts');
    });
  });
});
