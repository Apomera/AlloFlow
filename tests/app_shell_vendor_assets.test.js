// The browser shell (app/index.html on Cloudflare Pages) references vendor scripts by
// root-absolute path (/vendor/...). Pages serves the repo root, so every such file must
// exist under vendor/ at the root, not only under desktop/web-app/public/vendor/ (which
// only the React build sees). When one was missing, Pages answered the request with the
// SPA fallback page (HTTP 200, text/html), the browser refused it as a script, and touch
// drag-and-drop silently died on phones. Found live 2026-09-06, still live 2026-09-13.

import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { resolve } from 'node:path';

const ROOT = process.cwd();
const shell = readFileSync(resolve(ROOT, 'app', 'index.html'), 'utf8');

describe('browser shell vendor assets exist where Pages serves them', () => {
  const refs = [...shell.matchAll(/(?:src|href)="(\.?\/)vendor\/([^"?]+)/g)].map((m) => ({
    prefix: m[1],
    file: m[2],
    dir: m[1] === './' ? resolve(ROOT, 'app', 'vendor') : resolve(ROOT, 'vendor'),
    label: `${m[1]}vendor/${m[2]}`,
  }));

  it('the shell references at least the touch drag-and-drop polyfill', () => {
    expect(refs.map((r) => r.file)).toContain('drag-drop-touch-2.0.3.esm.min.js');
  });

  it.each(refs.length ? refs : [{ label: '(none)', file: '(none)' }])('$label is a real file where Pages serves it', ({ dir, file }) => {
    if (file === '(none)') return;
    const p = resolve(dir, file);
    expect(existsSync(p), p).toBe(true);
    expect(statSync(p).size).toBeGreaterThan(100);
    const head = readFileSync(p, 'utf8').slice(0, 200);
    expect(head.trimStart().startsWith('<'), file + ' looks like HTML, not a script').toBe(false);
  });

  it('the served vendor copy matches the React build copy byte for byte', () => {
    for (const { dir, file } of refs) {
      const a = resolve(dir, file);
      const b = resolve(ROOT, 'desktop', 'web-app', 'public', 'vendor', file);
      if (existsSync(b)) expect(readFileSync(a), file).toEqual(readFileSync(b));
      const rootCopy = resolve(ROOT, 'vendor', file);
      if (rootCopy !== a && existsSync(rootCopy)) expect(readFileSync(rootCopy), file).toEqual(readFileSync(a));
    }
  });
});
