import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { describe, it, expect } from 'vitest';

const ROOT = path.resolve(__dirname, '..');
const HOST_FILES = [
  'AlloFlowANTI.txt',
  'desktop/web-app/src/AlloFlowANTI.txt',
  'desktop/web-app/src/App.jsx',
];

function extractFn(source, fnName) {
  const marker = `function ${fnName}(`;
  const start = source.indexOf(marker);
  if (start === -1) throw new Error(`Missing ${marker}`);
  const braceStart = source.indexOf('{', start);
  let depth = 0;
  for (let i = braceStart; i < source.length; i++) {
    if (source[i] === '{') depth++;
    else if (source[i] === '}') {
      depth--;
      if (depth === 0) return source.slice(start, i + 1);
    }
  }
  throw new Error(`Unclosed function ${fnName}`);
}

function loadResolverFrom(relPath) {
  const src = fs.readFileSync(path.join(ROOT, relPath), 'utf8');
  const normSrc = extractFn(src, '_alloNormalizeStemToolKey');
  const resolveSrc = extractFn(src, '_alloResolveStemShardIndices');
  const ctx = { ALLO_LANG_STEM_SHARD_COUNT: 12 };
  vm.createContext(ctx);
  vm.runInContext(`${normSrc}\n${resolveSrc}`, ctx);
  return { normSrc, resolveSrc, resolve: ctx._alloResolveStemShardIndices };
}

const shardIndex = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'lang/stem/shard_index.json'), 'utf8')
);

function loadFrenchShards(indices) {
  const stem = {};
  for (const idx of indices) {
    const data = JSON.parse(
      fs.readFileSync(path.join(ROOT, `lang/stem/french.p${idx}.js`), 'utf8')
    );
    Object.assign(stem, data.stem || {});
  }
  return stem;
}

describe('STEM shard routing companion resolution (3-host parity)', () => {
  const loaded = HOST_FILES.map((f) => ({ file: f, ...loadResolverFrom(f) }));
  const resolve = loaded[0].resolve;

  it('keeps _alloNormalizeStemToolKey and _alloResolveStemShardIndices identical across all 3 host files', () => {
    for (let i = 1; i < loaded.length; i++) {
      expect(loaded[i].normSrc).toBe(loaded[0].normSrc);
      expect(loaded[i].resolveSrc).toBe(loaded[0].resolveSrc);
    }
  });

  it('resolves paperTrail and papertrail to both shard 5 (paperTrail) and shard 8 (papertrail)', () => {
    expect(resolve('paperTrail', shardIndex)).toEqual([5, 8]);
    expect(resolve('papertrail', shardIndex)).toEqual([5, 8]);
    const stem = loadFrenchShards([5, 8]);
    expect(Object.keys(stem.paperTrail || {}).length).toBeGreaterThan(100);
    expect(Object.keys(stem.papertrail || {}).length).toBeGreaterThan(100);
  });

  it('resolves openBim and openbim directly to shard 12 instead of falling back to all 12 shards', () => {
    expect(resolve('openBim', shardIndex)).toEqual([12]);
    expect(resolve('openbim', shardIndex)).toEqual([12]);
    const stem = loadFrenchShards([12]);
    expect(Object.keys(stem.openbim || {}).length).toBeGreaterThan(0);
  });

  it('resolves cross-shard companion namespaces for molecule, music/musicSynth, and spaceStation', () => {
    expect(resolve('molecule', shardIndex)).toEqual([3, 11]);
    const molStem = loadFrenchShards([3, 11]);
    expect(Object.keys(molStem.molecule || {}).length).toBeGreaterThan(0);
    expect(Object.keys(molStem.periodic || {}).length).toBeGreaterThan(0);
    expect(Object.keys(molStem.chem_balance || {}).length).toBeGreaterThan(0);

    expect(resolve('music', shardIndex)).toEqual([1, 7, 12]);
    expect(resolve('musicSynth', shardIndex)).toEqual([1, 7, 12]);
    const musStem = loadFrenchShards([1, 7, 12]);
    expect(Object.keys(musStem.music || {}).length).toBeGreaterThan(0);
    expect(Object.keys(musStem.synth || {}).length).toBeGreaterThan(0);
    expect(Object.keys(musStem.synth_ui || {}).length).toBeGreaterThan(0);

    expect(resolve('spaceStation', shardIndex)).toEqual([1, 12]);
    expect(resolve('spacestation', shardIndex)).toEqual([1, 12]);
    const issStem = loadFrenchShards([1, 12]);
    expect(Object.keys(issStem.spacestation || {}).length).toBeGreaterThan(0);
    expect(Object.keys(issStem.iss || {}).length).toBeGreaterThan(0);
  });

  it('preserves single-shard lookup for standard tools and null fallback for unknown tools', () => {
    expect(resolve('cell', shardIndex)).toEqual([10]);
    expect(resolve('unknown_nonexistent_tool_xyz', shardIndex)).toBeNull();
  });
});
