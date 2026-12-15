import { describe, it, expect } from 'vitest';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { presentCopies } from './helpers/build_mirrors.js';

const ROOT = path.resolve(__dirname, '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const sha256 = (rel) => crypto.createHash('sha256').update(fs.readFileSync(path.join(ROOT, rel))).digest('hex');

describe('Wave 33 Enhancements — Offline Math Manipulatives & STEM Lab IME/Repeat Submit Guards, Maze Read-Aloud Key Safety & Life Skills Repeat Guard', () => {
  it('1. Offline Math Manipulatives guards all 4 Enter submission handlers (Equation Balance, Clock Read, Area Model 2x2, Area Model 1x2) against IME, repeat, and disabled submit', () => {
    const src = read('packet_manipulative_builder.js');
    const guardedInline = src.match(/on: \{ keydown: function \(e\) \{ if \(e\.key === 'Enter' && !e\.isComposing && e\.keyCode !== 229 && !e\.repeat && submitBtn && !submitBtn\.disabled\)/g) || [];
    expect(guardedInline.length).toBe(2);
    expect(src).toContain("var onEnter2 = function (e) { if (e.key === 'Enter' && !e.isComposing && e.keyCode !== 229 && !e.repeat && submit2Btn && !submit2Btn.disabled) { e.preventDefault(); submit2Btn.click(); } };");
    expect(src).toContain("var onEnter = function (e) { if (e.key === 'Enter' && !e.isComposing && e.keyCode !== 229 && !e.repeat && submitBtn && !submitBtn.disabled) { e.preventDefault(); submitBtn.click(); } };");
  });

  it('2. Offline STEM Lab guards all 3 quantitative Enter submission handlers (Circuit Lab, Data Lab, Force Lab) against IME composition and key-repeat', () => {
    const src = read('packet_stem_lab_builder.js');
    const guarded = src.match(/keydown: function \(ev\) \{ if \(ev\.key === 'Enter' && !ev\.isComposing && ev\.keyCode !== 229 && !ev\.repeat && submitBtn && !submitBtn\.disabled\) \{ ev\.preventDefault\(\); submitBtn\.click\(\); \} \}/g) || [];
    expect(guarded.length).toBe(3);
  });

  it('3. Offline Maze Read-Aloud ignores modifier/IME/input keys and prevents Escape bubbling; Life Skills calendar guards IME and key-repeat', () => {
    const mazeSrc = read('packet_maze_builder.js');
    const lifeSrc = read('packet_life_skills_builder.js');

    expect(mazeSrc).toContain('if (!ev || ev.ctrlKey || ev.metaKey || ev.altKey || ev.isComposing || ev.keyCode === 229) return;');
    expect(mazeSrc).toContain("if (tg === 'INPUT' || tg === 'TEXTAREA' || tg === 'SELECT' || (ev.target && ev.target.isContentEditable)) return;");
    expect(mazeSrc).toContain("if (k === 'Escape' || k === 'Esc') ev.preventDefault();");

    expect(lifeSrc).toContain('if (e.isComposing || e.keyCode === 229) return;');
    expect(lifeSrc).toContain("if (e.key === 'Enter' || e.key === ' ') { if (e.repeat) return; e.preventDefault(); toggleRow(); return; }");
  });

  it('4. All 4 Wave 33 deliverables have byte-identical 4-copy mirror parity across desktop/', () => {
    const files = [
      'packet_manipulative_builder.js',
      'packet_stem_lab_builder.js',
      'packet_maze_builder.js',
      'packet_life_skills_builder.js',
    ];
    const mirrors = presentCopies(['desktop/web-app/public', 'desktop/web-app/build', 'desktop/app-build']);
    for (const f of files) {
      const rootHash = sha256(f);
      for (const m of mirrors) {
        expect(sha256(path.join(m, f)), `${f} mirror drift in ${m}`).toBe(rootHash);
      }
    }
  });
});
