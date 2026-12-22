import { describe, expect, it, vi } from 'vitest';
import { sliceBetween } from './helpers/anchored_slice.js';
import { readFileSync } from 'node:fs';

const host = readFileSync('AlloFlowANTI.txt', 'utf8');
const bridgeSource = readFileSync('allo_sheet/host_bridge.js', 'utf8');
const callback = sliceBetween(host, '  const openAlloSheet =', '  // Build only when the teacher panel opens.', { file: 'AlloFlowANTI.txt' });
const sources = Array.from(host.matchAll(/onOpenAlloSheet[:={ ]+\(artifact\) => openAlloSheet\(artifact, '([^']+)'\)/g), m => m[1]);

function setup(transfer) {
  const bridge = { open: vi.fn(), openTransfer: vi.fn(() => transfer) };
  const win = { AlloSheetHostBridge: bridge };
  const doc = document.implementation.createHTMLDocument();
  doc.body.classList.add('theme-light');
  doc.documentElement.classList.add('theme-contrast');
  new Function('window', 'document', bridgeSource)(win, doc);
  const toast = vi.fn();
  const open = new Function('window', 't', 'addToast', callback + '\nreturn openAlloSheet;')(win, key => key, toast);
  return { open, toast, bridge, win };
}

describe('AlloSheet host handoffs', () => {
  it('routes each existing tool through the shared bridge', () => {
    expect(sources).toEqual(['tables', 'fluency', 'polling', 'inbox', 'analytics', 'a11y', 'research', 'tables']);
  });

  it.each([...new Set(sources)])('reports acceptance separately from delivery for %s', async source => {
    let decide;
    const decision = new Promise(resolve => { decide = resolve; });
    const { open, bridge, toast } = setup({ delivered: Promise.resolve(), decision });
    const artifact = {};
    const pending = open(artifact, source);
    expect(bridge.openTransfer).toHaveBeenCalledWith({ theme: 'contrast', artifact });
    expect(await pending).toBe(true);
    expect(toast).not.toHaveBeenCalled();
    decide({ status: 'accepted' });
    await decision;
    expect(toast).toHaveBeenCalledWith('toasts.allosheet_opened_' + source, 'success');
  });

  it('preserves missing, blocked and legacy popup results', () => {
    const { open, bridge, toast, win } = setup(null);
    expect(open({}, 'polling')).toBe(false);
    expect(toast).toHaveBeenCalledWith('toasts.allosheet_popup_blocked', 'error');
    delete bridge.openTransfer;
    bridge.open.mockReturnValue({});
    expect(open({}, 'polling')).toBe(true);
    delete win.AlloSheetHostBridge;
    expect(open({}, 'polling')).toBe(false);
    expect(toast).toHaveBeenLastCalledWith('toasts.allosheet_loading', 'error');
  });

  it('keeps cancellations informational and suppresses duplicate errors before receipt', async () => {
    const cancelled = setup({ delivered: Promise.resolve(), decision: Promise.resolve({ status: 'cancelled' }) });
    await cancelled.open({}, 'inbox');
    expect(cancelled.toast).toHaveBeenCalledWith('toasts.allosheet_summary_canceled', 'info');
    const failed = setup({ delivered: Promise.reject(Error('delivery')), decision: Promise.reject(Error('review')) });
    await expect(failed.open({}, 'inbox')).rejects.toThrow('delivery');
    expect(failed.toast).not.toHaveBeenCalled();
  });

  it('reports a review failure after a successful receipt', async () => {
    let reject;
    const decision = new Promise((_, fail) => { reject = fail; });
    const { open, toast } = setup({ delivered: Promise.resolve(), decision });
    await open({}, 'analytics');
    reject(Error('review failed'));
    await expect(decision).rejects.toThrow('review failed');
    expect(toast).toHaveBeenCalledWith('review failed', 'error');
  });
});
