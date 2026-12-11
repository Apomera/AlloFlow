// Some Wiktionary entries carry raw TeX. It must reach a reader, and the voice, as plain symbols.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';

const source = readFileSync('dictionary_loader.js', 'utf8');
afterEach(() => { vi.unstubAllGlobals(); delete window.AlloDictionary; localStorage.clear(); });
async function define(definition) {
  delete window.AlloDictionary;
  localStorage.clear();
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, status: 200, json: async () => [{ word: 'graph', meanings: [{ partOfSpeech: 'noun', definitions: [{ definition }] }] }] }));
  new Function(source)();
  return (await window.AlloDictionary.lookup('graph')).meanings[0].definitions[0].definition;
}

describe('dictionary text', () => {
  it('turns TeX into readable symbols', async () => {
    expect(await define(String.raw`A set of tuples (x_1, x_2, \ldots, x_m, y)\in\R^{m+1}.`)).toBe('A set of tuples (x₁, x₂, …, xₘ, y) ∈ ℝᵐ⁺¹.');
    expect(await define(String.raw`The ratio \frac{a}{b} where b \neq 0.`)).toBe('The ratio (a)/(b) where b ≠ 0.');
    expect(await define(String.raw`An \unknowncommand here.`)).toBe('An unknowncommand here.');
  });
  it.each(['A diagram showing how two things relate.', 'The file is named my_file_name and costs $5.', 'A value such as 10^2 or {a, b}.'])('leaves ordinary text alone: %s', async text => {
    expect(await define(text)).toBe(text);
  });
});
