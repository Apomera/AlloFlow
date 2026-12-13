import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

describe('UI Complexity D4 Step 1 — SEL Hub owns tool back navigation', () => {
  it('no SEL tool draws a duplicate raw "Back to SEL Hub" button inside the host shell', () => {
    const selDir = resolve('sel_hub');
    const offenders = readdirSync(selDir)
      .filter((f) => f.startsWith('sel_tool_') && f.endsWith('.js'))
      .sort()
      .filter((f) => readFileSync(resolve(selDir, f), 'utf8').includes('Back to SEL Hub'));
    expect(offenders).toEqual([]);
  });
});
