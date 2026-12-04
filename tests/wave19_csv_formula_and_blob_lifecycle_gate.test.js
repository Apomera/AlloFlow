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
    const unguarded = [];
    for (const rel of files) {
      const lines = fs.readFileSync(path.join(ROOT, rel), 'utf8').split('\n');
      lines.forEach((line, i) => {
        if (/JSON\.parse\s*\(\s*localStorage\.getItem/.test(line)) {
          const ctx = lines.slice(Math.max(0, i - 8), Math.min(lines.length, i + 5)).join('\n');
          if (!/\btry\s*\{/.test(ctx)) unguarded.push(`${rel}:${i + 1}`);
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
    // Unmount and close stopRecording revoke discarded blob URLs
    const stopRevokes = sfCode.match(/recorderRef\.current\.stopRecording\(\)\)[\s\S]{0,180}URL\.revokeObjectURL\(res\.url\)/g) || [];
    expect(stopRevokes.length).toBeGreaterThanOrEqual(2);

    const ssCode = fs.readFileSync(path.join(ROOT, 'speech_setup_module.js'), 'utf8');
    expect(ssCode).toContain('_alloRevokeSliceUrl');
    expect(ssCode).toMatch(/var revokeCreatedSliceUrl = function\s*\(\)[\s\S]{0,450}URL\.revokeObjectURL\(toRevoke\)/);
    expect(ssCode).toMatch(/finishPlayback = function\s*\(\)[\s\S]{0,240}revokeCreatedSliceUrl\(\)/);
  });
});
