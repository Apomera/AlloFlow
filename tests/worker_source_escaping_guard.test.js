import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';

const TEMPLATE_WORKER_FILES = [
  'kokoro_fast_tts_loader.js',
  'kokoro_tts_loader.js',
  'cinematic_studio_module.js',
];

describe('Repo-wide inline Web Worker template-literal regex escaping guard', () => {
  for (const file of TEMPLATE_WORKER_FILES) {
    it(`${file} has zero unescaped regex character classes inside WORKER_SOURCE template literals`, () => {
      const src = readFileSync(file, 'utf8');
      const matches = [...src.matchAll(/(?:WORKER_SOURCE|workerCode|workerSrc|workerScript)\s*=\s*`([\s\S]*?)`;/g)];
      expect(matches.length).toBeGreaterThan(0);
      for (const m of matches) {
        const lines = m[1].split('\n');
        const badLines = [];
        lines.forEach((line, idx) => {
          // Single backslash before s, d, w, b, S, D, W, B inside a regex literal gets swallowed
          // by the outer template literal (e.g. /\s+/g becomes /s+/g, stripping letter 's'!).
          if (/\/[^/\n]*\/[gimsuy]*/.test(line) && /(?<!\\)\\[sdwbSDWB]/.test(line)) {
            badLines.push(`line ${idx + 1}: ${line.trim()}`);
          }
        });
        expect(badLines, `${file} contains unescaped regex escape(s) in inline worker`).toEqual([]);
      }
    });
  }

  it('voice_module.js WHISPER_WORKER_SOURCE joins into valid JavaScript', () => {
    const src = readFileSync('voice_module.js', 'utf8');
    const start = src.indexOf('var WHISPER_WORKER_SOURCE = [');
    expect(start).toBeGreaterThan(-1);
    const end = src.indexOf("].join('\\n');", start);
    expect(end).toBeGreaterThan(start);
    const workerSrc = new Function('return ' + src.slice(start + 'var WHISPER_WORKER_SOURCE = '.length, end + "].join('\\n')".length))();
    expect(typeof workerSrc).toBe('string');
    expect(workerSrc.length).toBeGreaterThan(200);
    expect(() => new Function(workerSrc)).not.toThrow();
  });
});
