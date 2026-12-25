import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const ROOT = process.cwd();
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const sha256 = (rel) => crypto.createHash('sha256').update(fs.readFileSync(path.join(ROOT, rel))).digest('hex');

describe('Round 31: AlloStudio Print/Forced-Colors/RTL, Research Hub + Polling + Inbox + Export Preview Logical RTL & Public CSS Polish', () => {
  it('adds @media print, artboard-safe Forced Colors, and logical UI chrome spacing/borders to studio_module.js', () => {
    const code = read('studio_module.js');
    expect(code).toContain('@media print { .st-root { display: none !important; } }');
    expect(code).toContain(':not([data-st-canvas-viewport] *)');
    expect(code).toContain('forced-color-adjust: none; background: Highlight !important; color: HighlightText !important');
    expect(code).toContain('marginInlineStart');
    expect(code).toContain('borderInlineStart');
    expect(code).toContain('borderInlineEnd');
  });

  it('removes all physical inline RTL spacing/accent props from Research Hub, Research Hub Educator, Live Polling, and Submission Inbox', () => {
    const targets = [
      'research_hub_source.jsx',
      'research_hub_module.js',
      'research_hub_educator_source.jsx',
      'research_hub_educator_module.js',
      'live_polling_module.js',
      'view_submission_inbox_source.jsx',
      'view_submission_inbox_module.js',
    ];
    for (const file of targets) {
      const code = read(file);
      expect(code, `${file} should have 0 physical inline RTL spacing/accent props`).not.toMatch(
        /\b(borderLeft|borderRight|paddingLeft|paddingRight|marginLeft|marginRight)\b/
      );
      expect(code).toMatch(/\b(marginInlineStart|marginInlineEnd|paddingInlineStart|paddingInlineEnd|borderInlineStart)\b/);
    }
  });

  it('uses logical RTL properties on Export Preview UI outline/tree/comment cards while preserving DOCX inch-indent math', () => {
    for (const file of ['view_export_preview_source.jsx', 'view_export_preview_module.js']) {
      const code = read(file);
      expect(code).toContain('paddingInlineStart');
      expect(code).toContain('borderInlineStartColor');
      expect(code).toContain('borderInlineStartWidth');
      // DOCX inch-indent geometry remains intact
      expect(code).toContain('marginLeft');
    }
  });

  it('adds print hiding, reduced-motion, and logical RTL rules across all 9 updated public CSS stylesheets', () => {
    const wave3 = read('promotion-wave3-shell.css');
    expect(wave3).toContain('@media print');
    expect(wave3).toContain('.mobile-nav, .mobile-nav-group, .footer-link-groups, .tool-noscript-note { display: none !important; }');

    for (const css of ['promo-discover.css', 'promo-explore.css']) {
      const code = read(css);
      expect(code).toContain('@media (prefers-reduced-motion: reduce)');
      expect(code).toContain('animation-duration: 0.01ms !important');
    }

    const wave2 = read('promotion-wave2.css');
    expect(wave2).toContain('border-inline-start: 4px solid var(--promo-teal)');
    expect(wave2).toContain('padding-inline-start: 14px');
    expect(wave2).toContain('border-inline-start: 5px solid var(--promo-teal)');
    expect(wave2).toContain('border-inline-start-color: var(--promo-coral)');

    const about = read('about.css');
    expect(about).toContain('border-inline-start: 5px solid #4f46e5');
    expect(about).toContain('border-inline-start: 4px solid #0f766e');
    expect(about).toContain('border-inline-start-width: 5px');
    expect(about).toContain('border-inline-start-color: #ffff00');
    // Ensure High Contrast 2px rules do not out-specify .about-callout 5px border-inline-start-width via compound selectors inside :is()
    expect(about).not.toContain('.about-callout, .about-answer-list, .about-actions .btn-primary');
    const shared = read('shared.css');
    expect(shared).not.toContain('.jump-pill, .nav-links .cta-btn');

    const principles = read('principles.css');
    expect(principles).toContain('border-inline-start: 4px solid #0f766e');
    expect(principles).toContain('border-start-end-radius: 10px');
    expect(principles).toContain('border-end-end-radius: 10px');
    expect(principles).toContain('border-inline-start: 5px solid #4338ca');

    const manual = read('tool-manual.css');
    expect(manual).toContain('margin-inline-end: 10px');
    expect(manual).toContain('padding-inline-start: 22px');
    expect(manual).toContain('border-inline-start: 4px solid var(--mn-accent)');
    expect(manual).toContain('border-inline-start: 2px solid var(--mn-line)');

    const finder = read('tool-finder.css');
    expect(finder).toContain('margin-inline-start: 4px');
    expect(finder).toContain('border-inline-start: 4px solid #3730a3');

    const home = read('promo-home.css');
    expect(home).toContain('border-inline-start:3px solid #0f766e');
    expect(home).toContain('border-inline-start:4px solid #4338ca');
  });

  it('keeps all 10 mirrored deliverables SHA-256 synchronized in desktop/web-app/public, desktop/web-app/build, and desktop/app-build', () => {
    const mirrored = [
      'studio_module.js',
      'live_polling_module.js',
      'research_hub_module.js',
      'research_hub_educator_module.js',
      'view_submission_inbox_module.js',
      'view_export_preview_module.js',
      'shared.css',
      'promo-discover.css',
      'promo-explore.css',
      'promo-home.css',
    ];
    for (const file of mirrored) {
      const rootHash = sha256(file);
      for (const dir of [
        path.join('desktop', 'web-app', 'public'),
        path.join('desktop', 'web-app', 'build'),
        path.join('desktop', 'app-build'),
      ]) {
        expect(sha256(path.join(dir, file)), `${dir}/${file} mirror drift`).toBe(rootHash);
      }
    }
  });
});
