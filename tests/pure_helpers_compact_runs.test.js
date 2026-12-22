import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { indexOfOrThrow } from './helpers/anchored_slice.js';

const PH = () => window.AlloModules.PureHelpers;

const deps = {
  _alloDiagnosticReason: (value) => ({ code: /quota/i.test(String(value)) ? 'quota' : 'generation-failure', summary: 'redacted:' + String(value).slice(0, 12) }),
  _alloDiagnosticResourceType: (type) => (typeof type === 'string' && type ? type : 'unknown'),
  _alloDiagnosticBoundedInt: (value, max) => (Number.isFinite(value) ? Math.max(0, Math.min(max, Math.floor(value))) : 0),
  _alloDiagnosticTimestamp: (value) => (Number.isFinite(value) ? value : null),
  _alloDiagnosticRunId: (id, prefix) => (typeof id === 'string' && id ? id : prefix + '-run'),
  ALLO_GENERATION_MAX_RESOURCES: 2,
  _alloSanitizeFullPackPreflight: (preflight) => ({ sanitized: true, count: Object.keys(preflight || {}).length }),
  ALLO_GENERATION_MAX_GROUPS: 1,
};

describe('PureHelpers compact run records', () => {
  it('exports both functions', () => {
    expect(typeof PH()._compactBlueprintRunForStorage).toBe('function');
    expect(typeof PH()._compactFullPackRunForStorage).toBe('function');
  });

  it('refuses to run without the host deps bag instead of throwing a ReferenceError later', () => {
    expect(() => PH()._compactBlueprintRunForStorage({ rows: {} })).toThrow(/missing deps/);
    expect(() => PH()._compactFullPackRunForStorage({ groups: {} })).toThrow(/missing deps/);
    expect(PH()._compactBlueprintRunForStorage(null, false, deps)).toBe(null);
  });

  it('blueprint: strips sensitive fields, bounds rows, and redacts failure reasons', () => {
    const run = {
      runId: 'bp-1', status: 'partial', apiKey: 'SECRET', prompt: 'never store',
      rows: {
        a: { tool: 'quiz', status: 'completed', rawResponse: 'big', index: 1 },
        b: { tool: 'glossary', status: 'failed', failReason: 'quota exceeded for key', failureCode: 'x' },
        c: { tool: 'faq', status: 'queued' },
      },
    };
    const out = PH()._compactBlueprintRunForStorage(run, false, deps);
    expect(out.apiKey).toBeUndefined();
    expect(out.prompt).toBeUndefined();
    expect(Object.keys(out.rows)).toEqual(['a', 'b']); // bounded by ALLO_GENERATION_MAX_RESOURCES = 2
    expect(out.rows.a.rawResponse).toBeUndefined();
    expect(out.rows.b.failReason).toBe('redacted:quota exceed');
    expect(out.rows.b.failureCode).toBe('quota');
    expect(run.rows.b.failReason).toBe('quota exceeded for key'); // input untouched

    const diag = PH()._compactBlueprintRunForStorage(run, true, deps);
    expect(Object.keys(diag.rows)).toEqual(['row-1', 'row-2']); // keys anonymised
    expect(diag.runId).toBe('bp-1');
    expect(diag.rows[`row-1`].tool).toBe('quiz');
    expect(diag.rows[`row-2`].failureCode).toBe('quota');
  });

  it('full pack: sanitises preflight in diagnostics mode and bounds groups', () => {
    const run = {
      runId: 'fp-1', status: 'running', targetMode: 'all-groups',
      preflight: { reason: 'timeout while planning', selected: [{ id: 's1', prompt: 'x' }], skipped: [{ id: 'k1', reason: 'quota' }] },
      resources: { r1: { type: 'quiz', status: 'landed', stack: 'trace' } },
      groups: {
        g1: { status: 'completed', resources: { x: { type: 'faq', status: 'completed' } } },
        g2: { status: 'queued', resources: {} },
      },
    };
    const out = PH()._compactFullPackRunForStorage(run, false, deps);
    expect(Object.keys(out.groups)).toEqual(['g1']); // ALLO_GENERATION_MAX_GROUPS = 1
    expect(out.resources.r1.stack).toBeUndefined();
    expect(out.preflight.selected[0].prompt).toBeUndefined();
    expect(out.preflight.skipped[0].failureCode).toBe('quota');

    const diag = PH()._compactFullPackRunForStorage(run, true, deps);
    expect(diag.preflight).toEqual({ sanitized: true, count: 3 });
    expect(diag.planPayload).toBe(null);
    expect(Object.keys(diag.groups)).toEqual(['group-1']);
    expect(diag.targetMode).toBe('all-groups');
  });
});

describe('host persistence with deferred PureHelpers', () => {
  const host = readFileSync('AlloFlowANTI.txt', 'utf8');
  const slice = (start, end) => {
    const i = indexOfOrThrow(host, start);
    const j = indexOfOrThrow(host, end, { from: i });
    if (i < 0 || j < 0) throw Error(start);
    return host.slice(i, j);
  };

  it('loads the same compactors in every desktop copy', () => {
    expect(host).toContain("loadModule('PureHelpersModule',");
    const built = readFileSync('pure_helpers_module.js', 'utf8');
    for (const dir of ['desktop/web-app/public', 'desktop/web-app/build', 'desktop/app-build']) {
      if (dir !== 'desktop/web-app/public' && !existsSync(dir)) continue;
      expect(readFileSync(dir + '/pure_helpers_module.js', 'utf8')).toBe(built);
    }
  });

  it('waits for both functions and detaches on readiness or unmount', () => {
    const source = slice('  const [_runCompactors,', '  const _alloCompactRunDeps');
    const mount = new Function('window', 'useState', 'useEffect', source);
    for (const unmount of [true, false]) {
      const target = new EventTarget();
      const states = [];
      let cleanup;
      mount(target, initial => [initial, v => states.push(v)], effect => { cleanup = effect(); });
      const notify = () => target.dispatchEvent(new Event('alloflow:module-registry-changed'));
      target.AlloModules = { PureHelpers: { _compactBlueprintRunForStorage() {} } };
      notify();
      expect(states).toEqual([null]);
      if (unmount) cleanup();
      target.AlloModules.PureHelpers = PH();
      notify();
      notify();
      expect(states).toEqual(unmount ? [null] : [null, PH()]);
      cleanup();
    }
  });

  it.each(['blueprint', 'fullPack'])('preserves %s storage until ready and honors explicit resets', kind => {
    const bp = kind === 'blueprint';
    const body = slice('    if (!_' + kind + 'HydratedRef.current) return;', bp
      ? '  }, [activeBlueprint, blueprintExecutionResult, _runCompactors]);'
      : '  }, [fullPackRun, _runCompactors]);');
    const wrappers = slice('  const _alloCompactRunDeps', '  useEffect(')
      + slice('  const _compactFullPackRunForStorage =', '  useEffect(');
    const writes = [];
    const ctx = {
      ...deps, _runCompactors: undefined, activeBlueprint: null, blueprintExecutionResult: null, fullPackRun: null,
      ['_' + kind + 'HydratedRef']: { current: true },
      ['_' + kind + 'CompactPersistenceRef']: { current: false },
      ['_' + kind + 'StorageWarningRef']: { current: false },
      ALLO_BLUEPRINT_STORE_KEY: 'bp', ALLO_FULL_PACK_STORE_KEY: 'fp',
      ALLO_BLUEPRINT_STORE_VERSION: 1, ALLO_FULL_PACK_STORE_VERSION: 1,
      ALLO_BLUEPRINT_CAPABILITY_FINGERPRINT: 'a', ALLO_FULL_PACK_CAPABILITY_FINGERPRINT: 'b',
      safeRemoveItem: key => writes.push(key),
      localStorage: { setItem: (_, data) => writes.push(JSON.parse(data)) },
    };
    const persist = new Function('{' + Object.keys(ctx).join(',') + '}', wrappers + body);
    persist(ctx);
    const field = bp ? 'blueprintExecutionResult' : 'fullPackRun';
    ctx[field] = { runId: 'saved', rows: {}, resources: {}, groups: {} };
    ctx._runCompactors = null;
    persist(ctx);
    expect(writes).toEqual([]);
    ctx._runCompactors = PH();
    persist(ctx);
    expect(writes[0].run.runId).toBe('saved');
    ctx[field] = null;
    ctx._runCompactors = null;
    persist(ctx);
    expect(writes[1]).toBe(bp ? 'bp' : 'fp');
    if (bp) {
      ctx.activeBlueprint = { resourcePlan: [] };
      persist(ctx);
      expect(writes[2]).toMatchObject({ plan: ctx.activeBlueprint, run: null });
    }
  });
});
