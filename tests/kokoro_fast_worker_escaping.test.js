import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';

function extractEvaluatedWorkerSource() {
  const src = readFileSync('kokoro_fast_tts_loader.js', 'utf8');
  let captured = '';
  const fakeWindow = {
    __alloCreateVerifiedWorker: (_runtime, workerSource) => {
      captured = workerSource;
      return Promise.reject(new Error('stop-after-capture'));
    },
    location: { href: 'http://localhost:3000/', origin: 'http://localhost:3000', hostname: 'localhost', pathname: '/' },
  };
  const fn = new Function('window', 'navigator', 'document', src);
  fn(fakeWindow, { userAgent: 'Chrome', platform: 'Win32', maxTouchPoints: 0 }, { documentElement: { dataset: {} } });
  fakeWindow._kokoroFastTTS.init().catch(() => {});
  return captured;
}

describe('kokoro_fast_tts_loader WORKER_SOURCE regex escaping', () => {
  it('preserves s and ss characters in splitSentences and compiles valid worker JS', () => {
    const workerSrc = extractEvaluatedWorkerSource();
    expect(workerSrc.length).toBeGreaterThan(1000);
    // Must parse as valid JS inside the worker without syntax errors
    expect(() => new Function(workerSrc)).not.toThrow();

    // Must NOT have /s+/g from unescaped /\s+/g in template literal
    expect(workerSrc).toContain("replace(/\\s+/g, ' ')");
    expect(workerSrc).not.toContain("replace(/s+/g, ' ')");
    expect(workerSrc).toContain('/^https:\\/\\//i.test(url)');
    expect(workerSrc).toContain("replace(/[.…\\s]+$/, '')");

    // Execute the worker's real splitSentences function
    const start = workerSrc.indexOf('const _ABBREV =');
    const end = workerSrc.indexOf('function splitPhonemes(', start);
    const splitSentences = new Function(workerSrc.slice(start, end) + '\nreturn splitSentences;')();

    expect(splitSentences('Miss Sally sells seashells by the seashore. It is awesome!')).toEqual([
      'Miss Sally sells seashells by the seashore.',
      'It is awesome!',
    ]);
    expect(splitSentences('Dr. Smith studies photosynthesis.   Students discuss fossils.')).toEqual([
      'Dr. Smith studies photosynthesis.',
      'Students discuss fossils.',
    ]);
  });
});
