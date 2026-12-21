import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();

function getSourceFiles() {
  return fs.readdirSync(ROOT).filter((f) =>
    /_source\.jsx$/.test(f) &&
    f !== 'doc_pipeline_source.jsx' &&
    f !== 'view_pdf_audit_source.jsx' &&
    !/^word_sounds_/.test(f)
  );
}

describe('Wave 24: WCAG 2.4.7 focus-visible, observer/matchMedia cleanup & anchor safety gates', () => {
  it('verifies compiled ViewTimelineModule and LessonMapView carry Wave 24 focus-visible, reduced-motion, and Escape-to-clear fixes', () => {
    const tlCompiled = fs.readFileSync(path.join(ROOT, 'view_timeline_module.js'), 'utf8');
    expect(tlCompiled).toMatch(/focus-within:ring-2 focus-within:ring-indigo-600[\s\S]{0,450}["']data-timeline-mode-select["'][\s\S]{0,450}focus-visible:ring-2 focus-visible:ring-indigo-600/);
    // Zero bare 'animate-spin' without motion-reduce:animate-none in ViewTimelineModule
    const bareSpin = tlCompiled.match(/['"]animate-spin['"]/g) || [];
    expect(bareSpin).toEqual([]);

    const lmCompiled = fs.readFileSync(path.join(ROOT, 'view_lesson_map_module.js'), 'utf8');
    const searchIdx = lmCompiled.indexOf('"data-lesson-map-activity-search":true');
    expect(searchIdx).toBeGreaterThan(-1);
    const searchSlice = lmCompiled.slice(Math.max(0, searchIdx - 200), searchIdx + 1600);
    expect(searchSlice).toMatch(/step3SearchInputRef/);
    expect(searchSlice).toMatch(/isComposing/);
    expect(searchSlice).toMatch(/focus-visible:ring-2 focus-visible:ring-indigo-600/);
    expect(searchSlice).toMatch(/step3SearchInputRef\.current\?\.focus\(\)/);
  });

  it('workspace gate: enforces visible focus indicators on EVERY interactive JSX element using outline-none across *_source.jsx', () => {
    const violations = [];
    for (const f of getSourceFiles()) {
      const rawSrc = fs.readFileSync(path.join(ROOT, f), 'utf8');
      const src = rawSrc.replace(/\{\/\*[\s\S]*?\*\/\}/g, (m) => m.replace(/[^\n]/g, ' '));
      const tagRe = /<(button|a|input|select|textarea|summary)\b/g;
      let m;
      while ((m = tagRe.exec(src)) !== null) {
        const lineStart = src.lastIndexOf('\n', m.index) + 1;
        const beforeOnLine = src.slice(lineStart, m.index);
        if (/^\s*\/\//.test(beforeOnLine) || /`[^`]*$/.test(beforeOnLine)) continue;

        let pos = m.index + m[0].length;
        let brace = 0;
        let inStr = null;
        while (pos < src.length) {
          const ch = src[pos];
          if (inStr) {
            if (ch === '\\') { pos += 2; continue; }
            if (ch === inStr) inStr = null;
          } else {
            if (ch === '"' || ch === "'" || ch === '`') inStr = ch;
            else if (ch === '{') brace++;
            else if (ch === '}') brace = Math.max(0, brace - 1);
            else if (ch === '>' && brace === 0) break;
          }
          pos++;
        }
        const openTag = src.slice(m.index, pos + 1);
        if (openTag.length > 1800) continue;
        if (!/(?:focus:|focus-visible:)?outline-none\b/.test(openTag)) continue;
        if (/tabIndex\s*=\s*\{\s*-1\s*\}/.test(openTag)) continue;

        // Require a strong visible focus replacement (ring, outline, shadow, bg, underline — NOT a lone 1px border change)
        const hasStrongFocus = /focus(?:-visible)?:ring|focus(?:-visible)?:outline-(?!none)|focus(?:-visible)?:shadow|focus(?:-visible)?:bg-|focus(?:-visible)?:underline/.test(openTag);
        if (!hasStrongFocus) {
          const lineNum = src.slice(0, m.index).split(/\r?\n/).length;
          violations.push(`${f}:${lineNum} <${m[1]}>`);
        }
      }
    }
    expect(violations).toEqual([]);
  });

  it('workspace gate: enforces zero inline CSS outline:none/0 without focus-visible/box-shadow replacement and zero matchMedia listener leaks', () => {
    const cssOutlineNone = [];
    const matchMediaLeaks = [];

    for (const f of getSourceFiles()) {
      const lines = fs.readFileSync(path.join(ROOT, f), 'utf8').split(/\r?\n/);
      lines.forEach((line, i) => {
        if (/^\s*\/\//.test(line)) return;
        if (/outline\s*:\s*(?:none|0)\b/i.test(line) && !/focus-visible|outline:\s*2px|outline:\s*3px|box-shadow/i.test(line)) {
          const ctx = lines.slice(Math.max(0, i - 1), Math.min(lines.length, i + 3)).join(' ');
          if (!/focus-visible|box-shadow|ring/i.test(ctx)) {
            cssOutlineNone.push(`${f}:${i + 1}`);
          }
        }
        if (/matchMedia\s*\([^)]*\)\.(?:addEventListener|addListener)\s*\(/.test(line) || /\b(?:mql|mq|mediaQuery)\.(?:addEventListener|addListener)\s*\(/.test(line)) {
          const ctx = lines.slice(i, Math.min(lines.length, i + 25)).join('\n');
          if (!/removeEventListener|removeListener/.test(ctx)) {
            matchMediaLeaks.push(`${f}:${i + 1}`);
          }
        }
      });
    }

    expect(cssOutlineNone).toEqual([]);
    expect(matchMediaLeaks).toEqual([]);
  });

  it('workspace gate: enforces zero dead <a href="#"> or unsafe <a href="javascript:..."> anchors across *_source.jsx', () => {
    const badAnchors = [];
    for (const f of getSourceFiles()) {
      const lines = fs.readFileSync(path.join(ROOT, f), 'utf8').split(/\r?\n/);
      lines.forEach((line, i) => {
        if (/^\s*\/\//.test(line)) return;
        // href="#' + id + '" builds an in-page link to a real target id in an exported page; it is not a dead anchor.
        const dynamicFragment = /<a\b[^>]*href\s*=\s*"#'\s*\+\s*\S/.test(line);
        if (/<a\b[^>]*href\s*=\s*["']\s*(?:#|javascript:)/i.test(line) && !dynamicFragment && !/skip|main-content|content|top/i.test(line)) {
          badAnchors.push(`${f}:${i + 1}`);
        }
      });
    }
    expect(badAnchors).toEqual([]);
  });
});
