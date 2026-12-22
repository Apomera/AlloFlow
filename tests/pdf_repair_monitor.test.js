import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { indexOfOrThrow } from './helpers/anchored_slice.js';

const host = readFileSync('AlloFlowANTI.txt', 'utf8');
const start = indexOfOrThrow(host, '  const withPdfRepairMonitor =');
const end = indexOfOrThrow(host, '  useEffect(', { from: start });
const createBridge = new Function('window', host.slice(start, end) + '\nreturn withPdfRepairMonitor;');
const register = new Function('window', readFileSync('remediation_modules/pipeline/07_pdf_repair_monitor.js', 'utf8'));
const cleanup = [];
let win, connect, deps;
const minute = 60000;
const owner = { runId: 'current', documentEpoch: 7 };
function emit(name, detail) {
  win.dispatchEvent(new CustomEvent('alloflow:' + name, { detail }));
}
beforeEach(() => {
  vi.useFakeTimers();
  vi.spyOn(document, 'hidden', 'get').mockReturnValue(false);
  win = Object.assign(new EventTarget(), {
    AlloModules: {}, Event, __alloActivePdfRemediation: owner,
    __alloPdfFixAbortOwner: owner, __alloPdfFixAbortCtrl: new AbortController(),
  });
  connect = createBridge(win);
  deps = {
    pdfDocumentSelectionEpochRef: { current: 7 }, pdfFixStep: 'reading',
    pdfAutoContinueAbortRef: { current: false }, pdfAutoContinueAbortCtrlRef: { current: new AbortController() },
    warnLog: vi.fn(), addToast: vi.fn(), t: k => k,
    setPdfAutoContinueRunning: vi.fn(), setPdfFixLoading: vi.fn(), setPdfFixStep: vi.fn(),
  };
});
afterEach(() => {
  cleanup.splice(0).forEach(stop => stop());
  vi.restoreAllMocks();
  vi.useRealTimers();
});

it('subscribes during pipeline registration and rejects older chunks and documents', () => {
  const setLiveChunkStream = vi.fn();
  const stop = connect(m => m.observeProgress({
    ...deps, liveChunkSessionOwnerRef: { current: null }, setLiveChunkStream,
    setLiveChunkSessionActive: vi.fn(), setLiveChunkExpanded: vi.fn(),
    setLiveChunkRejected: vi.fn(), setChunkResumePrompt: vi.fn(),
  }));
  register(win);
  emit('chunk-session-start', { ...owner, runSequence: 2 });
  emit('chunk-session-start', { ...owner, runSequence: 1 });
  emit('chunk-session-start', { ...owner, documentEpoch: 6, runSequence: 3 });
  stop();
  emit('chunk-session-start', { ...owner, runSequence: 4 });
  expect(setLiveChunkStream).toHaveBeenCalledOnce();
});
it('cancels an unmounted subscription before the script arrives', () => {
  const start = vi.fn();
  connect(start)();
  register(win);
  expect(start).not.toHaveBeenCalled();
});
it('extends the eight-minute timeout only for activity from its own run', () => {
  register(win);
  cleanup.push(connect(m => m.watchRepair(deps)));
  vi.advanceTimersByTime(7 * minute);
  emit('pipeline-warn', owner);
  vi.advanceTimersByTime(7 * minute);
  expect(win.__alloPdfFixAbortCtrl.signal.aborted).toBe(false);
  emit('pipeline-warn', { ...owner, runId: 'different' });
  vi.advanceTimersByTime(minute);
  expect(win.__alloPdfFixAbortCtrl.signal.aborted).toBe(true);
  expect(win.__alloPdfWatchdogFired).toMatchObject({ ...owner, reason: 'idle-timeout' });
});
it('retires a timer when the document changes', () => {
  register(win);
  cleanup.push(connect(m => m.watchRepair(deps)));
  deps.pdfDocumentSelectionEpochRef.current++;
  vi.advanceTimersByTime(16 * minute);
  expect(win.__alloPdfFixAbortCtrl.signal.aborted).toBe(false);
  expect(deps.setPdfFixLoading).not.toHaveBeenCalled();
});
it.each([false, true])('limits auto-continue cancellation to its controller (replaced=%s)', replaced => {
  register(win);
  cleanup.push(connect(m => m.watchAutoContinue(deps)));
  if (replaced) deps.pdfAutoContinueAbortCtrlRef.current = new AbortController();
  const controller = deps.pdfAutoContinueAbortCtrlRef.current;
  vi.advanceTimersByTime(12 * minute);
  expect(controller.signal.aborted).toBe(!replaced);
  expect(deps.setPdfAutoContinueRunning).toHaveBeenCalledTimes(replaced ? 0 : 1);
});
it('cancels scheduled fidelity work without clearing a newer controller', () => {
  register(win);
  const current = { current: null }, epoch = { current: 0 };
  const stop = connect(m => m.checkFidelity({
    _pdfFidelityRepairEpochRef: epoch, _pdfFidelityRepairAbortCtrlRef: current,
  }));
  const prior = current.current;
  const next = current.current = new AbortController();
  stop();
  expect(prior.signal.aborted).toBe(true);
  expect(current.current).toBe(next);
  expect(vi.getTimerCount()).toBe(0);
});
