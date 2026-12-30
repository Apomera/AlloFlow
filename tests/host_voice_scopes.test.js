import { readFileSync } from 'node:fs';
import { indexOfOrThrow } from './helpers/anchored_slice.js';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { loadAlloModule } from './setup.js';

const source = readFileSync('AlloFlowANTI.txt', 'utf8');
const start = indexOfOrThrow(source, '  let voiceControls;', { file: 'AlloFlowANTI.txt' });
const effect = indexOfOrThrow(source, '  useEffect(', { from: start, file: 'AlloFlowANTI.txt' });
const end = indexOfOrThrow(source, '  const enableGlobalVoiceAccess =', { from: effect, file: 'AlloFlowANTI.txt' });
const bridge = source.slice(start, effect);
const dependencies = bridge.match(/create\(\{([\s\S]*?)\}\)/)[1].split(',').map(s => s.trim()).filter(Boolean);
const publish = new Function('hostVoiceRef', ...dependencies, bridge);
const attach = new Function('hostVoiceRef', 'window', 'useEffect', source.slice(effect, end));
const cleanups = [];
let commands;
beforeAll(() => {
  window.React = { createElement: vi.fn() };
  loadAlloModule('allo_commands_module.js');
  commands = window.AlloModules.AlloCommands;
});
afterEach(() => {
  cleanups.splice(0).forEach(fn => fn());
  vi.useRealTimers();
});

function render(ref, props = {}) {
  const values = {
    _alloCmdCtxRef: { current: {} }, _getWalkthroughSteps: () => [],
    getWalkthroughVoiceState: () => ({}), voiceHelpVoiceSurfaceRef: { current: null },
    udlGuideVoiceSurfaceRef: { current: null }, ...props,
  };
  publish(ref, ...dependencies.map(name => values[name]));
}
function mount(ref, modules = { AlloCommands: commands }) {
  let cleanup;
  attach(ref, { AlloModules: modules }, fn => { cleanup = fn(); });
  cleanups.push(cleanup);
  return cleanup;
}
const active = id => commands.listActiveCommandScopes({}).find(scope => scope.id === id);

describe('host voice command registration', () => {
  it('routes to the latest dialog and callback without registering again', async () => {
    const ref = {}, oldCancel = vi.fn(), onCancel = vi.fn();
    render(ref, { confirmDialog: { onCancel: oldCancel } });
    mount(ref);
    const dialog = active('confirm-dialog');
    expect(dialog.priority).toBe(150);
    const setConfirmDialog = vi.fn();
    render(ref, { confirmDialog: { onCancel }, setConfirmDialog });
    expect(active('confirm-dialog')).toBe(dialog);
    const kernel = commands.createCommandKernel(() => ({}), { channel: 'voice' });
    const result = await kernel.handleUtterance('cancel', { allowAi: false });
    expect(result).toMatchObject({ handled: true, commandId: 'confirm_dialog_cancel' });
    expect(oldCancel).not.toHaveBeenCalled();
    expect(onCancel).toHaveBeenCalledOnce();
    expect(setConfirmDialog).toHaveBeenCalledOnce();
    render(ref);
    expect(active('confirm-dialog')).toBeUndefined();
  });

  it('handles delayed module delivery, stale cleanup and remounts', () => {
    vi.useFakeTimers();
    const modules = {}, ref = {};
    render(ref, { confirmDialog: {} });
    const first = mount(ref, modules);
    modules.AlloCommands = commands;
    vi.advanceTimersByTime(250);
    expect(active('confirm-dialog')).toBeDefined();
    const second = mount(ref);
    first();
    expect(active('confirm-dialog')).toBeDefined();
    second();
    expect(active('confirm-dialog')).toBeUndefined();
    const late = {};
    mount(ref, late)();
    late.AlloCommands = commands;
    vi.advanceTimersByTime(500);
    expect(active('confirm-dialog')).toBeUndefined();
  });
});
