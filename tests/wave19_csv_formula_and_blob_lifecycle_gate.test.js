import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const ROOT = process.cwd();

describe('Wave 19: Workspace-wide CSV formula-injection, target=_blank, storage parse & Blob URL lifecycle gates', () => {
  it('enforces 0 <a target="_blank"> links missing noopener across *_source.jsx and remediation_modules/', () => {
    const files = fs.readdirSync(ROOT).filter((f) =>
      /_source\.jsx$/.test(f) &&
      f !== 'doc_pipeline_source.jsx' &&
      f !== 'view_pdf_audit_source.jsx' &&
      f !== 'word_sounds_setup_source.jsx'
    );
    for (const sub of ['remediation_modules/view', 'remediation_modules/pipeline']) {
      const dir = path.join(ROOT, sub);
      if (fs.existsSync(dir)) {
        for (const f of fs.readdirSync(dir).filter((x) => /\.(jsx?|js)$/.test(x))) {
          files.push(path.join(sub, f).replace(/\\/g, '/'));
        }
      }
    }

    const unsafe = [];
    for (const rel of files) {
      const lines = fs.readFileSync(path.join(ROOT, rel), 'utf8').split('\n');
      lines.forEach((line, i) => {
        if (/<a\b[^>]*target\s*=\s*["']_blank["']/.test(line)) {
          const ctx = lines.slice(i, Math.min(lines.length, i + 4)).join(' ');
          if (!/noopener/.test(ctx)) unsafe.push(`${rel}:${i + 1}`);
        }
      });
    }

    expect(unsafe).toEqual([]);
  });

  it('enforces 0 unguarded JSON.parse(localStorage.getItem(...)) calls across *_source.jsx', () => {
    const files = fs.readdirSync(ROOT).filter((f) =>
      /_source\.jsx$/.test(f) &&
      f !== 'doc_pipeline_source.jsx' &&
      f !== 'view_pdf_audit_source.jsx' &&
      f !== 'word_sounds_setup_source.jsx'
    );
    // 2026-12-14: 47369aed58 and 9203fab891 put two parses 15 and 17 lines into a try block
    // (quickstart_source.jsx:547, view_sidebar_panels_source.jsx:3407), past the 8-line window.
    // Beyond that window a parse counts as guarded only when an earlier `try {` is still open at it.
    const insideOpenTry = (lines, i) => {
      for (let j = i - 1; j >= Math.max(0, i - 40); j--) {
        const at = lines[j].search(/\btry\s*\{/);
        if (at === -1) continue;
        const body = [lines[j].slice(at).replace(/^try\s*\{/, ''), ...lines.slice(j + 1, i)].join('\n');
        let depth = 1;
        for (const ch of body) {
          if (ch === '{') depth++;
          else if (ch === '}' && --depth === 0) break;
        }
        if (depth > 0) return true;
      }
      return false;
    };
    const parseLine = "const cfg = JSON.parse(localStorage.getItem('k'));";
    const padding = Array(10).fill('if (a) { b(); }');
    expect(insideOpenTry(['try {', ...padding, parseLine], 11)).toBe(true);
    expect(insideOpenTry(['try { a(); } catch (_) {}', 'const read = () => {', ...padding, parseLine], 12)).toBe(false);
    const unguarded = [];
    for (const rel of files) {
      const lines = fs.readFileSync(path.join(ROOT, rel), 'utf8').split('\n');
      lines.forEach((line, i) => {
        if (/JSON\.parse\s*\(\s*localStorage\.getItem/.test(line)) {
          const ctx = lines.slice(Math.max(0, i - 8), Math.min(lines.length, i + 5)).join('\n');
          if (!/\btry\s*\{/.test(ctx) && !insideOpenTry(lines, i)) unguarded.push(`${rel}:${i + 1}`);
        }
      });
    }
    expect(unguarded).toEqual([]);
  });

  it('Live Share compiled _lsCsvCell neutralizes leading-whitespace, pipe, and control-char formula payloads and exports UTF-8 BOM', () => {
    const modCode = fs.readFileSync(path.join(ROOT, 'live_share_module.js'), 'utf8');
    // Extract compiled _lsCsvCell function and run real formula-injection payloads against it
    const fnMatch = modCode.match(/function _lsCsvCell\([\s\S]*?\n\}/);
    expect(fnMatch).toBeTruthy();
    const sandbox = {};
    vm.runInNewContext(`${fnMatch[0]}; this._lsCsvCell = _lsCsvCell;`, sandbox);
    const cell = sandbox._lsCsvCell;

    expect(cell('=HYPERLINK("https://evil.example","x")')).toBe('"\'=HYPERLINK(""https://evil.example"",""x"")"');
    expect(cell('  =1+1')).toBe("'  =1+1");
    expect(cell('\t+cmd|calc')).toBe("'\t+cmd|calc");
    expect(cell('\n-2+3')).toBe('"\'\n-2+3"');
    expect(cell('|cmd')).toBe("'|cmd");
    expect(cell(' @SUM(A1:A2)')).toBe("' @SUM(A1:A2)");
    // Normal numbers and prose stay unmangled
    expect(cell(42)).toBe('42');
    expect(cell(-5)).toBe('-5');
    expect(cell('María González')).toBe('María González');

    // CSV download includes UTF-8 BOM for Excel international character support
    expect(modCode).toMatch(/\\uFEFF['"]\s*\+\s*formatLiveShareResponsesCsv\(rows\)|\uFEFF['"]\s*\+\s*formatLiveShareResponsesCsv\(rows\)/);
  });

  it('Story Forge and Speech Setup compiled modules cleanly revoke replaced, interrupted, and finished audio Blob URLs', () => {
    const sfCode = fs.readFileSync(path.join(ROOT, 'story_forge_module.js'), 'utf8');
    // Re-recording revokes previous studentAudioUrl blob and syncs audioSegmentsRef
    expect(sfCode).toMatch(/const oldUrl = prev\[recordingParagraphId\]\?\.studentAudioUrl;[\s\S]{0,220}URL\.revokeObjectURL\(oldUrl\)/);
    // Unmount and close cancel active recordings and guard stale stopRecording before allocating Blob URLs
    const stopRevokes = sfCode.match(/recorderRef\.current\.stopRecording\(\)\)[\s\S]{0,180}URL\.revokeObjectURL\(res\.url\)/g) || [];
    const cancelsActive = /cancelRecording\(\);[\s\S]{0,300}\[cancelRecording\]/.test(sfCode) &&
      /recorder\.cancelRecording\(\);[\s\S]{0,450}resetStoryCapture\(\);/.test(sfCode) &&
      (sfCode.match(/if\s*\(\s*!current\(\)\s*\)\s*return resolve\(null\);[\s\S]{0,160}URL\.createObjectURL\(/g) || []).length >= 2;
    expect(stopRevokes.length >= 2 || cancelsActive).toBe(true);

    const ssCode = fs.readFileSync(path.join(ROOT, 'speech_setup_module.js'), 'utf8');
    expect(ssCode).toContain('_alloRevokeSliceUrl');
    expect(ssCode).toMatch(/var revokeCreatedSliceUrl = function\s*\(\)[\s\S]{0,450}URL\.revokeObjectURL\(toRevoke\)/);
    expect(ssCode).toMatch(/finishPlayback = function\s*\(\)[\s\S]{0,240}revokeCreatedSliceUrl\(\)/);
  });
});
