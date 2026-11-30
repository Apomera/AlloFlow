import { describe, it, expect } from 'vitest';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const prune = require('../dev-tools/prune_pages_assets.cjs');

describe('Cloudflare Pages .assetsignore prune script and file-count gate', () => {
  it('passes isolated selftest covering negation, globs, budget ceiling, oversized files, and safe pruning', () => {
    const res = prune.runSelftest();
    expect(res).toEqual({ ok: true, checks: 5 });
  });

  it('keeps the live repository under the 18,500-file CI budget and 25 MiB per-file Cloudflare limit', () => {
    const res = prune.analyzePagesBudget({ maxFiles: prune.DEFAULT_MAX_KEPT_FILES });
    expect(res.ok, res.errors.join('; ')).toBe(true);
    expect(res.keptFiles).toBeLessThanOrEqual(prune.DEFAULT_MAX_KEPT_FILES);
    expect(res.oversizedFiles).toEqual([]);
  });
});
