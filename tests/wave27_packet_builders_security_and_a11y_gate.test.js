import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(__dirname, '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

const cat = require(path.join(ROOT, 'packet_cat_builder.js'));
const sc = require(path.join(ROOT, 'packet_sound_check_builder.js'));
const pc = require(path.join(ROOT, 'packet_check_builder.js'));
const reader = require(path.join(ROOT, 'packets_results_reader.js'));
const V = require(path.join(ROOT, 'packets_verify_core.js'));

function loadLiteracyBanks() {
  const ctx = { window: {} };
  vm.runInNewContext(read('psychometric_literacy_probes.js'), ctx, { filename: 'psychometric_literacy_probes.js' });
  const probesMod = require(path.join(ROOT, 'psychometric_probes.js'));
  return {
    NWF_PROBE_BANKS: ctx.window.NWF_PROBE_BANKS,
    LNF_PROBE_BANKS: ctx.window.LNF_PROBE_BANKS,
    RAN_PROBE_BANKS: ctx.window.RAN_PROBE_BANKS,
    ORF_SCREENING_PASSAGES: probesMod.ORF_SCREENING_PASSAGES,
  };
}

describe('Wave 27 — Offline Packet Builders Security, Prototype-Safety & WCAG 2.1 AA Gate', () => {
  it('packet_cat_builder.js generates offline HTML with strict CSP, no-referrer, full WCAG CSS, prototype-safe readStore, and clean packets_verify_core report', () => {
    const pool = JSON.parse(read('packets_cat_pools/pool-01.json'));
    const built = cat.buildOfflineHtml({ pool, mode: 'student' });
    const html = built.html;

    expect(html).toContain('<meta http-equiv="Content-Security-Policy"');
    expect(html).toContain("default-src 'none'");
    expect(html).toContain("connect-src 'none'");
    expect(html).toContain("form-action 'none'");
    expect(html).toContain("base-uri 'none'");
    expect(html).toContain('<meta name="referrer" content="no-referrer">');

    // WCAG 2.1 AA focus-visible (including summary & tabindex), reduced-motion, forced-colors
    expect(html).toMatch(/button:focus-visible,select:focus-visible,input:focus-visible,summary:focus-visible,a:focus-visible,\[tabindex\]:focus-visible/);
    expect(html).toMatch(/@media\s*\(prefers-reduced-motion\s*:\s*reduce\)/);
    expect(html).toMatch(/@media\s*\(forced-colors\s*:\s*active\)/);

    // Embedded readStore uses prototype-pollution reviver
    expect(html).toContain('function safeJsonParse(raw)');
    expect(html).toContain("k==='__proto__'||k==='constructor'||k==='prototype'");
    expect(html).toContain('safeJsonParse(s.textContent');
    expect(html).toContain('safeJsonParse(r)');

    // Verify self-contained integrity & zero unexpected findings
    const report = V.verifyPacket(html);
    expect(report.result).toBe('closed');
    expect(report.counts.notExpected).toBe(0);
    expect(report.counts.look).toBe(0);
    expect(report.script.verdict).toBe('agree');
  });

  it('packet_sound_check_builder.js generates offline HTML with strict CSP, no-referrer, full WCAG CSS, prototype-safe readStore, and clean packets_verify_core report', () => {
    const built = sc.buildOfflineHtml({ form: 'A', mode: 'student', audio: null });
    const html = built.html;

    expect(html).toContain('<meta http-equiv="Content-Security-Policy"');
    expect(html).toContain("default-src 'none'");
    expect(html).toContain("connect-src 'none'");
    expect(html).toContain("form-action 'none'");
    expect(html).toContain("base-uri 'none'");
    expect(html).toContain('<meta name="referrer" content="no-referrer">');

    expect(html).toMatch(/button:focus-visible,select:focus-visible,input:focus-visible,summary:focus-visible,a:focus-visible,\[tabindex\]:focus-visible/);
    expect(html).toMatch(/@media\s*\(prefers-reduced-motion\s*:\s*reduce\)/);
    expect(html).toMatch(/@media\s*\(forced-colors\s*:\s*active\)/);

    expect(html).toContain('function safeJsonParse(raw)');
    expect(html).toContain("k==='__proto__'||k==='constructor'||k==='prototype'");
    expect(html).toContain('safeJsonParse(s.textContent');
    expect(html).toContain('safeJsonParse(r)');

    const report = V.verifyPacket(html);
    expect(report.result).toBe('closed');
    expect(report.counts.notExpected).toBe(0);
    expect(report.counts.look).toBe(0);
    expect(report.script.verdict).toBe('agree');
  });

  it('packet_check_builder.js Literacy CBM examiner HTML includes strict CSP, no-referrer, focus-visible, prefers-reduced-motion, and forced-colors', () => {
    const banks = loadLiteracyBanks();
    const out = pc.buildLiteracyCbmExaminerHtml('ORF', 'A', { banks, grade: '2' });
    const html = out.html;

    expect(html).toContain("default-src 'none'");
    expect(html).toContain("script-src 'none'");
    expect(html).toContain("connect-src 'none'");
    expect(html).toContain("form-action 'none'");
    expect(html).toContain("base-uri 'none'");
    expect(html).toContain('<meta name="referrer" content="no-referrer">');
    expect(html).toMatch(/:focus-visible/);
    expect(html).toMatch(/@media\s*\(prefers-reduced-motion\s*:\s*reduce\)/);
    expect(html).toMatch(/@media\s*\(forced-colors\s*:\s*active\)/);
  });

  it('packets_results_reader.js strips prototype-pollution keys when reading CSV adaptive summary score JSON', () => {
    const poisonedScore = JSON.stringify({
      score: 14,
      itemsCorrect: 14,
      itemsAttempted: 16,
      scoreUnit: 'words',
      measure: 'word_reading_cat',
    }).replace('{', '{"__proto__":{"wave27Polluted":true},"constructor":{"bad":1},"prototype":{"bad":2},');

    const csv = [
      '"format","session_id","packet_id","packet_version","form","mode","learner","started_local","finished_local","duration_s","item_n","item_id","activity","activity_title","scored","word","target","responses","correct","first_try","tries","time_ms","supports","flag"',
      '"alloflow-packet-result/1","sess-w27","word-reading-cat","v1","pool-01","check","Brave Owl","2026-12-03T10:00:00","2026-12-03T10:02:00","120","1","w1","cat_word","Word Reading CAT","1","cat","cat","cat","1","1","1","1100","",""',
      '"summary","title","Word Reading Check"',
      '"summary","score","' + poisonedScore.replace(/"/g, '""') + '"',
    ].join('\r\n');

    const parsed = reader.readCsv(csv, 'cat-results.csv');
    expect(({}).wave27Polluted).toBeUndefined();
    expect(Object.prototype.wave27Polluted).toBeUndefined();
    expect(parsed.sessions).toHaveLength(1);
    const score = parsed.sessions[0].score;
    expect(score).toBeTruthy();
    expect(Object.prototype.hasOwnProperty.call(score, '__proto__')).toBe(false);
    expect(Object.prototype.hasOwnProperty.call(score, 'constructor')).toBe(false);
    expect(Object.prototype.hasOwnProperty.call(score, 'prototype')).toBe(false);
    expect(score.score).toBe(14);
  });

  it('packets-check.js hardens recall() JSON.parse and printable math paper WCAG CSS', () => {
    const src = read('packets-check.js');
    const recallIdx = src.indexOf('function recall()');
    expect(recallIdx).toBeGreaterThan(-1);
    const recallSlice = src.slice(recallIdx, recallIdx + 900);
    expect(recallSlice).toMatch(/JSON\.parse\s*\([\s\S]*?__proto__[\s\S]*?constructor[\s\S]*?prototype/);

    const paperIdx = src.indexOf('function buildMathCheckPaperHtml');
    expect(paperIdx).toBeGreaterThan(-1);
    // 674ad195a5 grew the builder past 12000 chars (CSP now at ~+13000); slice the whole function instead.
    const paperEnd = src.indexOf('\n  }\n', paperIdx);
    expect(paperEnd).toBeGreaterThan(paperIdx);
    const paperSlice = src.slice(paperIdx, paperEnd);
    expect(paperSlice).toMatch(/default-src \\?'none\\?'/);
    expect(paperSlice).toMatch(/script-src \\?'none\\?'/);
    expect(paperSlice).toContain('<meta name="referrer" content="no-referrer">');
    expect(paperSlice).toMatch(/:focus-visible/);
    expect(paperSlice).toMatch(/@media\s*\(prefers-reduced-motion\s*:\s*reduce\)/);
    expect(paperSlice).toMatch(/@media\s*\(forced-colors\s*:\s*active\)/);
  });

  it('packets-qr.js enforces key-file size cap and prototype-pollution reviver on teacher key JSON upload', () => {
    const src = read('packets-qr.js');
    const idx = src.indexOf('MAX_KEY_FILE_BYTES');
    expect(idx).toBeGreaterThan(-1);
    const slice = src.slice(idx, idx + 1400);
    expect(slice).toContain('file.size > MAX_KEY_FILE_BYTES');
    expect(slice).toMatch(/JSON\.parse\s*\(\s*raw\s*,[\s\S]*?__proto__[\s\S]*?constructor[\s\S]*?prototype/);
  });

  it('all 6 Wave 27 hardened files have zero bare untrusted JSON.parse calls and match desktop/web-app/public mirrors byte-for-byte', () => {
    const files = [
      'packet_cat_builder.js',
      'packet_sound_check_builder.js',
      'packet_check_builder.js',
      'packets-check.js',
      'packets_results_reader.js',
      'packets-qr.js',
    ];
    for (const f of files) {
      const rootSrc = read(f);
      const mirrorSrc = read(path.join('desktop', 'web-app', 'public', f));
      expect(mirrorSrc, `${f} desktop mirror drift`).toBe(rootSrc);

      const lines = rootSrc.split(/\r?\n/);
      lines.forEach((line, i) => {
        if (!/JSON\.parse\s*\(/.test(line)) return;
        // Skip safe deep-clone idiom JSON.parse(JSON.stringify(...))
        if (/JSON\.parse\s*\(\s*JSON\.stringify\s*\(/.test(line)) return;
        const win = lines.slice(i, Math.min(lines.length, i + 4)).join(' ');
        expect(win, `Bare JSON.parse in ${f}:${i + 1}`).toMatch(/__proto__/);
      });
    }
  });
});
