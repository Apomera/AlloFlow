import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';

const read = (file) => readFileSync(file, 'utf8');
const BANNED = /\b(test|tests|testing|assessment|assessments|probe|probes|norms?|normed|benchmarks?|at grade level|percentile|diagnos\w*|learners?)\b/i;

function mountHtml(file) {
  const dom = new JSDOM(read(file), {
    url: 'https://packets.test/' + file,
    runScripts: 'outside-only',
    pretendToBeVisual: true,
  });
  const w = dom.window;
  const d = w.document;
  const copied = [];
  Object.defineProperty(w.navigator, 'clipboard', {
    configurable: true,
    value: {
      writeText(text) {
        copied.push(String(text));
        return Promise.resolve();
      },
    },
  });
  w.fetch = () => Promise.resolve({ ok: false, status: 404, json: () => Promise.resolve({}) });
  for (const s of d.querySelectorAll('script[src]')) {
    const src = s.getAttribute('src');
    if (src) w.eval(read(src));
  }
  d.dispatchEvent(new w.Event('DOMContentLoaded', { bubbles: true }));
  return { w, d, copied };
}

describe('Phase 2 Pillar 2: Copy examiner directions parity in Maze Reading and Symbol Runner', () => {
  it('mounts Copy examiner directions in Maze Reading and reflects timed vs untimed accommodation', async () => {
    const { w, d, copied } = mountHtml('packets-maze.html');
    const btn = d.getElementById('maze-copy-directions');
    expect(btn).toBeTruthy();
    expect(btn.getAttribute('data-copy-examiner-directions')).toBe('1');

    // Switch to check mode (timed) and copy
    const checkRadio = d.querySelector('input[name="f-mode"][value="probe"]') || d.getElementById('f-mode-probe');
    if (checkRadio) {
      checkRadio.checked = true;
      checkRadio.dispatchEvent(new w.Event('change', { bubbles: true }));
    }
    btn.click();
    await new Promise((r) => setTimeout(r, 0));
    expect(copied).toHaveLength(1);
    expect(copied[0]).toContain('Maze Reading — Examiner Directions');
    expect(copied[0]).not.toMatch(BANNED);
    expect(d.getElementById('live-status').textContent).toContain('Copied examiner directions');

    // Toggle untimed accommodation and copy again
    const untimedBox = d.getElementById('f-untimed');
    if (untimedBox) {
      untimedBox.checked = true;
      untimedBox.dispatchEvent(new w.Event('change', { bubbles: true }));
      btn.click();
      await new Promise((r) => setTimeout(r, 0));
      expect(copied[1]).toContain('Untimed accommodation');
      expect(copied[1]).not.toMatch(BANNED);
    }
    w.close();
  });

  it('mounts Copy examiner directions in Symbol Runner and reflects timed check vs untimed accommodation', async () => {
    const { w, d, copied } = mountHtml('packets-symbol-runner.html');
    const btn = d.getElementById('sr-copy-directions');
    expect(btn).toBeTruthy();
    expect(btn.getAttribute('data-copy-examiner-directions')).toBe('1');

    const checkRadio = d.querySelector('input[name="sr-packet-mode"][value="check"]');
    expect(checkRadio).toBeTruthy();
    checkRadio.checked = true;
    checkRadio.dispatchEvent(new w.Event('change', { bubbles: true }));

    btn.click();
    await new Promise((r) => setTimeout(r, 0));
    expect(copied).toHaveLength(1);
    expect(copied[0]).toContain('Quick naming — Examiner Directions'); // 2026-12-09: plain wording (owner)
    expect(copied[0]).toContain('60-second timed check');
    expect(copied[0]).not.toMatch(BANNED);
    expect(d.getElementById('sr-status').textContent).toContain('Copied examiner directions');

    const untimedBox = d.getElementById('sr-untimed');
    expect(untimedBox).toBeTruthy();
    untimedBox.checked = true;
    untimedBox.dispatchEvent(new w.Event('change', { bubbles: true }));
    btn.click();
    await new Promise((r) => setTimeout(r, 0));
    expect(copied[1]).toContain('Untimed accommodation');
    expect(copied[1]).not.toMatch(BANNED);

    w.close();
  });
});
