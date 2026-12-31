import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
const MODULES_DIR = path.resolve(ROOT, 'desktop/web-app/node_modules');

let React;
let ReactDOMClient;
let act;
let host;
let root;

function getSourceFiles() {
  return fs.readdirSync(ROOT).filter((f) =>
    /_source\.jsx$/.test(f) &&
    f !== 'doc_pipeline_source.jsx' &&
    f !== 'view_pdf_audit_source.jsx' &&
    !/^word_sounds_/.test(f)
  );
}

beforeAll(() => {
  React = require(path.resolve(MODULES_DIR, 'react'));
  ReactDOMClient = require(path.resolve(MODULES_DIR, 'react-dom/client'));
  ({ act } = require(path.resolve(MODULES_DIR, 'react-dom/test-utils')));
  global.React = window.React = React;
  global.IS_REACT_ACT_ENVIRONMENT = true;
  loadAlloModule('view_video_ref_player_module.js');
});

afterEach(() => {
  if (root) {
    try { act(() => root.unmount()); } catch (_) {}
    root = null;
  }
  if (host) {
    host.remove();
    host = null;
  }
});

describe('Wave 22: Keyboard file-picker, 100% form-control labeling & AudioContext resilience gates', () => {
  it('mounts compiled VideoRefPlayerOverlay with a native keyboard-accessible <button type="button"> Choose file trigger', () => {
    const Overlay = window.AlloModules?.VideoRefPlayer?.VideoRefPlayerOverlay;
    expect(typeof Overlay).toBe('function');

    host = document.createElement('div');
    document.body.appendChild(host);
    root = ReactDOMClient.createRoot(host);

    act(() => {
      root.render(React.createElement(Overlay, {
        item: { title: 'Sample Video', data: {} },
        onClose: () => {},
        t: (k) => k,
      }));
    });

    const btn = host.querySelector('button[type="button"][data-video-ref-choose-file="true"]');
    expect(btn).toBeTruthy();
    expect(btn.querySelector('input[type="file"]')).toBeNull();

    const input = host.querySelector('input[type="file"]');
    expect(input).toBeTruthy();
    const clickSpy = vi.spyOn(input, 'click').mockImplementation(() => {});
    act(() => { btn.click(); });
    expect(clickSpy).toHaveBeenCalledTimes(1);
    clickSpy.mockRestore();
  });

  it('survives AudioContext constructor throwing NotAllowedError in compiled remediation_audio_module.js', () => {
    const compiled = fs.readFileSync(path.join(ROOT, 'remediation_audio_module.js'), 'utf8');
    const sandbox = {
      window: {
        AudioContext: function BlockedAudioContext() {
          throw new Error('AudioContext creation blocked');
        },
        AlloModules: {},
      },
      console,
      setTimeout,
      clearTimeout,
      Date,
      Set,
    };
    sandbox.self = sandbox.window;
    vm.runInNewContext(compiled, sandbox);
    const mod = sandbox.window.AlloModules.RemediationAudio;
    expect(mod).toBeTruthy();
    expect(() => mod.playStart && mod.playStart()).not.toThrow();
    expect(() => mod.playSuccess && mod.playSuccess()).not.toThrow();
  });

  it('verifies compiled LiveShareView, LessonMapView, and SocraticChat carry accessible aria-labels on Wave 22 form controls', () => {
    const lsCompiled = fs.readFileSync(path.join(ROOT, 'live_share_module.js'), 'utf8');
    expect(lsCompiled).toMatch(/["']data-live-share-turn-input["'][\s\S]{0,200}["']aria-label["']/);
    expect(lsCompiled).toMatch(/["']data-live-share-pulse-input["'][\s\S]{0,200}["']aria-label["']/);

    const lmCompiled = fs.readFileSync(path.join(ROOT, 'view_lesson_map_module.js'), 'utf8');
    expect(lmCompiled).toMatch(/["']data-lesson-map-paste-textarea["'][\s\S]{0,200}["']aria-label["']/);
    expect(lmCompiled).toMatch(/lesson_map\.student_interests[\s\S]{0,260}value:\s*interestDraft/);

    const socCompiled = fs.readFileSync(path.join(ROOT, 'view_socratic_chat_module.js'), 'utf8');
    expect(socCompiled).toMatch(/["']data-socratic-teachback-input["'][\s\S]{0,220}["']aria-label["']/);
  });

  it('workspace gate: enforces zero keyboard-unreachable <label>/<span> wrappers around hidden <input type="file"> across *_source.jsx', () => {
    const violations = [];
    for (const f of getSourceFiles()) {
      const lines = fs.readFileSync(path.join(ROOT, f), 'utf8').split(/\r?\n/);
      for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        if (!/type\s*=\s*["']file["']/.test(line)) continue;
        const isHidden = /\bhidden\b|display:\s*['"]?none|className\s*=\s*["'][^"']*\bhidden\b/.test(line);
        if (!isHidden) continue;
        const back = lines.slice(Math.max(0, i - 8), i + 1).join(' ');
        const inLabel = /<label\b/.test(back) && back.lastIndexOf('<label') > back.lastIndexOf('</label>');
        const inSpan = /<span\b/.test(back) && back.lastIndexOf('<span') > back.lastIndexOf('</span>');
        if ((inLabel || inSpan) && !/tabIndex|sr-only/.test(back)) {
          violations.push(`${f}:${i + 1}`);
        }
      }
    }
    expect(violations).toEqual([]);
  });

  it('workspace gate: enforces 100% programmatic labeling on JSX <input>/<select>/<textarea> controls across *_source.jsx', () => {
    const violations = [];
    // Known factory helper whose returned <select> is rendered directly inside <label> on the next lines
    const allowedFactoryHelpers = new Set(['view_simplified_source.jsx:sentencePicker']);

    for (const f of getSourceFiles()) {
      const rawSrc = fs.readFileSync(path.join(ROOT, f), 'utf8');
      // Strip JSX block comments {/* ... */} preserving line counts so comment mentions never trip
      const src = rawSrc.replace(/\{\/\*[\s\S]*?\*\/\}/g, (match) => match.replace(/[^\n]/g, ' '));
      const tagRe = /<(input|select|textarea)\b/g;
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
        if (openTag.length > 1500) continue;
        if (/\btype\s*=\s*["']hidden["']|\bhidden\b|className\s*=\s*["'][^"']*\bhidden\b|aria-hidden\s*=\s*["'{]true/.test(openTag)) continue;
        if (/aria-label(?:ledby)?\s*=|\bid\s*=|\{\.\.\./.test(openTag)) continue;

        const lookback = src.slice(Math.max(0, m.index - 1200), m.index);
        if (lookback.lastIndexOf('<label') > lookback.lastIndexOf('</label>')) continue;
        if (allowedFactoryHelpers.has(`${f}:sentencePicker`) && /\bvar\s+sentencePicker\s*=\s*\([^)]*\)\s*=>\s*\(?\s*$/.test(lookback)) {
          // The select starts on its own line. Require a label at every call site.
          const calls = src.match(/\bsentencePicker\s*\(/g) || [];
          const labeled = src.match(/<label\b[^>]*>[^<]*\{\s*sentencePicker\s*\([^)]*\)\s*\}\s*<\/label>/g) || [];
          if (calls.length && calls.length === labeled.length) continue;
        }

        const lineNum = src.slice(0, m.index).split(/\r?\n/).length;
        violations.push(`${f}:${lineNum} <${m[1]}>`);
      }
    }
    expect(violations).toEqual([]);
  });

  it('workspace gate: enforces try/catch guards around all AudioContext instantiations across *_source.jsx', () => {
    const unguarded = [];
    for (const f of getSourceFiles()) {
      const lines = fs.readFileSync(path.join(ROOT, f), 'utf8').split(/\r?\n/);
      for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        if (/^\s*\/\//.test(line)) continue;
        if (/new\s+(?:\(?\s*window\.)?(?:webkit)?AudioContext\b|new\s+AudioCtx\b|new\s+ACtx\b|new\s+Ctx\s*\(/.test(line)) {
          let depth = 0;
          let inTry = /\btry\s*\{/.test(line);
          for (let j = i - 1; !inTry && j >= Math.max(0, i - 30); j--) {
            const l = lines[j];
            for (let k = l.length - 1; k >= 0; k--) {
              if (l[k] === '}') depth++;
              else if (l[k] === '{') {
                if (depth === 0) {
                  if (/\btry\s*$/.test(l.slice(0, k))) { inTry = true; break; }
                } else {
                  depth--;
                }
              }
            }
          }
          if (!inTry) unguarded.push(`${f}:${i + 1}`);
        }
      }
    }
    expect(unguarded).toEqual([]);
  });
});
