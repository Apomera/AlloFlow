// 2026-11-29: AI Settings "Off (disable image generation)" used to stop only the
// local engines (ai_backend honours imageProvider 'off'); with a Gemini key, cloud
// images were still made, because the Gemini image path never read the setting.
// The host now gates callImagen, the Gemini image-edit function it installs, and
// the header's image route on the same check.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';

const anti = readFileSync('AlloFlowANTI.txt', 'utf8');
const slice = (from, to) => {
  const a = anti.indexOf(from); const b = anti.indexOf(to, a);
  expect(a, from).toBeGreaterThan(-1); expect(b, to).toBeGreaterThan(a);
  return anti.slice(a, b);
};
const helpers = slice('function _alloImageProviderOff() {', 'function _alloWrapCallGeminiForProvenance(fn) {');
const build = (config) => new Function('_readAlloAiUserConfig', `${helpers}; return { _alloImageProviderOff, _alloGateImageEditForProviderOff };`)(() => config());

describe('image provider "Off"', () => {
  it('is read from the saved AI config, and a broken config does not turn images off', () => {
    expect(build(() => ({ imageProvider: 'off' }))._alloImageProviderOff()).toBe(true);
    expect(build(() => ({ imageProvider: 'auto' }))._alloImageProviderOff()).toBe(false);
    expect(build(() => { throw new Error('bad json'); })._alloImageProviderOff()).toBe(false);
  });

  it('makes the gated Gemini image edit return null without calling the cloud', async () => {
    let config = { imageProvider: 'off' };
    const { _alloGateImageEditForProviderOff } = build(() => config);
    const calls = [];
    const cloud = async (...args) => { calls.push(args); return 'data:image/png;base64,AAA'; };
    cloud.someFlag = 'kept';
    const gated = _alloGateImageEditForProviderOff(cloud);
    expect(await gated('draw a cat', null)).toBeNull();
    expect(calls).toHaveLength(0);
    config = { imageProvider: 'auto' };
    expect(await gated('draw a cat', null)).toBe('data:image/png;base64,AAA');
    expect(calls).toHaveLength(1);
    expect(gated.someFlag).toBe('kept');
    expect(_alloGateImageEditForProviderOff(gated)).toBe(gated);
  });

  it('is wired into the Gemini install, callImagen and the header image route', () => {
    expect(anti).toContain('callGeminiImageEdit = _alloGateImageEditForProviderOff(api.callGeminiImageEdit);');
    const imagen = slice('  async function callImagen(prompt, width = 300', '    if (!imageAllowed()) return null;');
    expect(imagen).toContain('if (_alloImageProviderOff()) return false;');
    const route = slice('  const _alloImageRoute = () => {', '  if (typeof window !== \'undefined\') window.__alloImageRoute = _alloImageRoute;');
    expect(route).toContain('_alloImageProviderOff()');
  });
});
