import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { learningHTML } from '../lesson_board_sharing.js';

const require = createRequire(import.meta.url);
const ROOT = path.resolve('.');

const WAVE38_SUBDIR_HTML = [
  'desktop/web-app/public/admin-submissions.html',
  'desktop/web-app/public/catalog.html',
  'desktop/web-app/public/contribute.html',
  'website/calculator.html',
  'website/features.html',
  'website/library.html',
  'docs/geology_explorer_spike.html',
  'docs/lesson-board-delivery-2026-09-19/live/student-learning-summary.html',
  'docs/lesson-board-library/live/student-learning-summary.html',
  'docs/lesson-board-teacher-recovery-2026-09-19/live/student-learning-summary.html',
];

describe('Wave 38: Subdirectory HTML CSP/Referrer/WCAG & Lesson Summary Export Security Gate', () => {
  it('enforces CSP (blocking objects, locking base-uri and form-action) and no-referrer across all 10 Wave 38 subdirectory HTML pages', () => {
    for (const rel of WAVE38_SUBDIR_HTML) {
      const html = fs.readFileSync(path.join(ROOT, rel), 'utf8');
      expect(html, `${rel} missing no-referrer`).toMatch(/<meta\s+name=["']referrer["']\s+content=["']no-referrer["']/i);
      const m = html.match(/<meta\s+http-equiv=["']Content-Security-Policy["']\s+content="([^"]+)"/i);
      expect(m, `${rel} missing CSP`).toBeTruthy();
      const csp = m[1];
      expect(/\b(?:object-src|default-src)\s+(?:'none'|&#39;none&#39;)/.test(csp), `${rel} must block object-src`).toBe(true);
      expect(/\bbase-uri\s+(?:'none'|&#39;none&#39;)/.test(csp), `${rel} must lock base-uri`).toBe(true);
      expect(/\bform-action\s+(?:'none'|&#39;none&#39;)/.test(csp), `${rel} must lock form-action`).toBe(true);
    }
  });

  it('hardens desktop Firebase pages (WCAG CSS, noopener noreferrer, 5 MB bound, proto-safe JSON.parse) and keeps desktop build copies in sync', () => {
    for (const name of ['admin-submissions.html', 'catalog.html', 'contribute.html']) {
      const pubPath = path.join(ROOT, 'desktop/web-app/public', name);
      const html = fs.readFileSync(pubPath, 'utf8');
      expect(html, `${name} missing :focus-visible`).toContain(':focus-visible');
      expect(html, `${name} missing prefers-reduced-motion`).toContain('prefers-reduced-motion');
      expect(html, `${name} missing forced-colors`).toContain('forced-colors');

      const pubBuf = fs.readFileSync(pubPath);
      for (const dir of ['desktop/app-build', 'desktop/web-app/build']) {
        const dest = path.join(ROOT, dir, name);
        if (fs.existsSync(dest)) {
          expect(Buffer.compare(pubBuf, fs.readFileSync(dest)), `Mirror drift: ${dir}/${name}`).toBe(0);
        }
      }
    }

    const catalog = fs.readFileSync(path.join(ROOT, 'desktop/web-app/public/catalog.html'), 'utf8');
    expect(catalog).not.toMatch(/target=["']_blank["']\s+rel=["']noopener["']/);

    const contribute = fs.readFileSync(path.join(ROOT, 'desktop/web-app/public/contribute.html'), 'utf8');
    expect(contribute).toContain('MAX_CONTRIBUTE_FILE_BYTES = 5 * 1024 * 1024');
    expect(contribute).toContain('JSON.parse(jsonText, _safeJsonReviver)');
    expect(contribute).toContain('JSON.parse(text, _safeJsonReviver)');

    // Runtime check on contribute.html's _safeJsonReviver
    const revMatch = contribute.match(/const _safeJsonReviver =[^\n]+/);
    expect(revMatch).toBeTruthy();
    const ctx = vm.createContext({ JSON, Object });
    vm.runInContext(
      `${revMatch[0]}\nthis.__parsed = JSON.parse('{"__proto__":{"pollutedW38":true},"constructor":{"bad":1},"title":"Safe Pack"}', _safeJsonReviver);`,
      ctx
    );
    expect(({}).pollutedW38).toBeUndefined();
    expect(Object.keys(ctx.__parsed)).toEqual(['title']);
  });

  it('lesson_board_sharing.learningHTML emits no-referrer, strict CSP, and WCAG focus/motion/forced-colors rules, and mirrors stay aligned', () => {
    const html = learningHTML({
      title: 'Water Cycle',
      subtitle: 'Lesson board learning summary',
      name: '',
      nameLabel: 'Name',
      context: 'My solo board learning.',
      sections: [{ heading: 'Summary', paragraphs: ['Done.'] }],
      footer: 'Created with AlloFlow.',
    });
    expect(html).toContain('<meta name="referrer" content="no-referrer">');
    expect(html).toContain("default-src &#39;none&#39;");
    expect(html).toContain(':focus-visible');
    expect(html).toContain('prefers-reduced-motion:reduce');
    expect(html).toContain('forced-colors:active');

    const rootBuf = fs.readFileSync(path.join(ROOT, 'lesson_board_module.js'));
    const pubBuf = fs.readFileSync(path.join(ROOT, 'desktop/web-app/public/lesson_board_module.js'));
    expect(Buffer.compare(rootBuf, pubBuf)).toBe(0);

    const manifestMod = require('../dev-tools/build_browser_delivery_manifest.cjs');
    const hosts = ['AlloFlowANTI.txt', 'desktop/web-app/src/AlloFlowANTI.txt', 'desktop/web-app/src/App.jsx'];
    const ids = hosts.map((rel) => manifestMod.readEmbeddedManifest(fs.readFileSync(path.join(ROOT, rel), 'utf8')).releaseId);
    expect(ids[0]).toBeTruthy();
    expect(ids[1]).toBe(ids[0]);
    expect(ids[2]).toBe(ids[0]);
  });
});
