import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { setup, teardown, mount, click } from './dataplot_deep_helpers.js';

// 2026-12-16: Data Plot reads its written chart description aloud in the app's voice,
// as the shared graph panel does in Calculus. Before, the description reached screen readers only.
beforeEach(() => setup());
afterEach(async () => { await teardown(); vi.restoreAllMocks(); });

const points = [{ x: 3, y: 9 }, { x: 1, y: 1 }, { x: 2, y: 4 }];

describe('Data Plot: Read aloud', () => {
  it('speaks the chart description through the host voice', async () => {
    const callTTS = vi.fn(() => Promise.resolve());
    await mount({ points }, { ctx: { callTTS } });
    const btn = document.querySelector('[data-dataplot-read]');
    expect(btn).not.toBeNull();
    expect(btn.textContent).toMatch(/Read aloud/);
    expect(btn.getAttribute('aria-describedby')).toBe('dp-chart-desc');
    await click(btn);
    expect(callTTS).toHaveBeenCalledTimes(1);
    expect(callTTS.mock.calls[0][0]).toBe(document.getElementById('dp-chart-desc').textContent);
  });

  it('falls back to an announcement when no voice is available', async () => {
    const m = await mount({ points }, { ctx: { callTTS: undefined } });
    await click(document.querySelector('[data-dataplot-read]'));
    const desc = document.getElementById('dp-chart-desc').textContent;
    await new Promise((r) => setTimeout(r, 250));
    expect(m.say.mock.calls.map((c) => c[0])).toContain(desc);
  });

  it('is not shown before there is any data', async () => {
    await mount({ points: [] });
    expect(document.querySelector('[data-dataplot-read]')).toBeNull();
  });
});
