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

describe('Wave 23: Icon-only button naming, 100% explicit button type, reduced-motion & focus-order gates', () => {
  it('verifies compiled StoryForge, LiveShareView, and ViewTimelineModule include Wave 23 accessibility fixes', () => {
    const sfCompiled = fs.readFileSync(path.join(ROOT, 'story_forge_module.js'), 'utf8');
    expect(sfCompiled).toMatch(/setGrammarResults\(\{\}\)[\s\S]{0,180}["']aria-label["']:\s*t\(["']common\.close["']\)\s*\|\|\s*["']Close["']/);
    expect(sfCompiled).toMatch(/setGrammarResults\(\{\}\)[\s\S]{0,360}min-h-11 min-w-11/);

    const lsCompiled = fs.readFileSync(path.join(ROOT, 'live_share_module.js'), 'utf8');
    const lsPulseMatches = lsCompiled.match(/animate-pulse motion-reduce:animate-none/g) || [];
    expect(lsPulseMatches.length).toBeGreaterThanOrEqual(3);

    const tlCompiled = fs.readFileSync(path.join(ROOT, 'view_timeline_module.js'), 'utf8');
    const tlSpinMatches = tlCompiled.match(/animate-spin motion-reduce:animate-none/g) || [];
    expect(tlSpinMatches.length).toBeGreaterThanOrEqual(2);
  });

  it('workspace gate: enforces explicit type= on EVERY JSX <button> across *_source.jsx', () => {
    const missing = [];
    for (const f of getSourceFiles()) {
      const rawSrc = fs.readFileSync(path.join(ROOT, f), 'utf8');
      const src = rawSrc.replace(/\{\/\*[\s\S]*?\*\/\}/g, (m) => m.replace(/[^\n]/g, ' '));
      const btnRe = /<button\b/g;
      let m;
      while ((m = btnRe.exec(src)) !== null) {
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
        if (openTag.length > 1500) continue;
        if (!/\btype\s*=/.test(openTag) && !/\{\.\.\./.test(openTag)) {
          const lineNum = src.slice(0, m.index).split(/\r?\n/).length;
          missing.push(`${f}:${lineNum}`);
        }
      }
    }
    expect(missing).toEqual([]);
  });

  it('workspace gate: enforces aria-label or aria-labelledby on every icon/symbol-only <button> across *_source.jsx', () => {
    const unlabeled = [];
    for (const f of getSourceFiles()) {
      const rawSrc = fs.readFileSync(path.join(ROOT, f), 'utf8');
      const src = rawSrc.replace(/\{\/\*[\s\S]*?\*\/\}/g, (m) => m.replace(/[^\n]/g, ' '));
      const btnRe = /<button\b/g;
      let m;
      while ((m = btnRe.exec(src)) !== null) {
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
        if (openTag.endsWith('/>') || openTag.length > 1500) continue;
        if (/aria-label(?:ledby)?\s*=|\{\.\.\./.test(openTag)) continue;

        const closeIdx = src.indexOf('</button>', pos + 1); // allow-raw-slice: guarded by closeIdx < 0
        if (closeIdx < 0 || closeIdx - pos > 500) continue;
        const inner = src.slice(pos + 1, closeIdx).trim();

        // Skip text-rendering child components like <AssessmentChoiceContent text={...}/>
        if (/<AssessmentChoiceContent\b/.test(inner)) continue;

        const strippedIcons = inner
          .replace(/<[A-Z][a-zA-Z0-9]*\b[^>]*\/>/g, '')
          .replace(/<svg\b[\s\S]*?<\/svg>/g, '')
          .replace(/<span\b[^>]*aria-hidden\s*=\s*["'{]true["'}][^>]*\/>/g, '')
          .replace(/<span\b[^>]*aria-hidden\s*=\s*["'{]true["'}][^>]*>[^<]*<\/span>/g, '')
          .trim();

        const isTernaryIconsOnly = /^\{\s*[^?{}]+\?\s*<[A-Z][a-zA-Z0-9]*\b[^>]*\/>\s*:\s*<[A-Z][a-zA-Z0-9]*\b[^>]*\/>\s*\}$/.test(inner);
        if (
          isTernaryIconsOnly ||
          strippedIcons === '' ||
          /^[✕✖×✗✘+−–—▲▼◄►◀▶▴▾★☆⋮⋯⚙🗑🔊🔇📋↺↻←→↑↓]+$/.test(strippedIcons)
        ) {
          const lineNum = src.slice(0, m.index).split(/\r?\n/).length;
          unlabeled.push(`${f}:${lineNum}`);
        }
      }
    }
    expect(unlabeled).toEqual([]);
  });

  it('workspace gate: enforces reduced-motion guards on every Tailwind animate-(spin|pulse|bounce|ping) class across *_source.jsx', () => {
    const unguarded = [];
    for (const f of getSourceFiles()) {
      const lines = fs.readFileSync(path.join(ROOT, f), 'utf8').split(/\r?\n/);
      lines.forEach((line, i) => {
        if (/^\s*\/\//.test(line)) return;
        // Skip CSS rule selectors defining reduced-motion overrides themselves
        if (/^\s*\.reduce-motion\b|@media\s*\(\s*prefers-reduced-motion|^\s*\.animate-(?:pulse|bounce|spin|ping)\b/.test(line)) return;
        if (/(?<![a-zA-Z0-9.:-])animate-(?:spin|pulse|bounce|ping)\b/.test(line)) {
          const ctx = lines.slice(Math.max(0, i - 1), Math.min(lines.length, i + 2)).join(' ');
          if (!/motion-reduce:animate-none|motion-safe:animate-|quizreducedMotionClass/.test(ctx)) {
            unguarded.push(`${f}:${i + 1}`);
          }
        }
      });
    }
    expect(unguarded).toEqual([]);
  });

  it('workspace gate: enforces zero positive tabIndex (> 0) and zero autoPlay attributes across *_source.jsx', () => {
    const posTab = [];
    const autoPlay = [];
    for (const f of getSourceFiles()) {
      const lines = fs.readFileSync(path.join(ROOT, f), 'utf8').split(/\r?\n/);
      lines.forEach((line, i) => {
        if (/^\s*\/\//.test(line)) return;
        if (/tabIndex\s*=\s*(?:\{\s*[1-9]\d*\s*\}|["'][1-9]\d*["'])/.test(line)) {
          posTab.push(`${f}:${i + 1}`);
        }
        // 674ad195a5 added a walkthrough voice-command parameter named autoPlay
        // (params: { autoPlay: true }, p.autoPlay). Flag only media autoplay: a JSX
        // attribute, or an autoPlay prop on a video/audio element.
        if (/(?:^|\s)autoPlay(?=\s*\/?>|=\{|=["']|\s+[A-Za-z_]|\s*$)/.test(line)
          || /\b(?:video|audio)\b[^\n]*\bautoPlay\s*:\s*(?!false\b)|['"]?autoPlay['"]?\s*:\s*(?:true|!0)\b[^\n]*\b(?:video|audio)\b/.test(line)) {
          autoPlay.push(`${f}:${i + 1}`);
        }
      });
    }
    expect(posTab).toEqual([]);
    expect(autoPlay).toEqual([]);
  });
});
