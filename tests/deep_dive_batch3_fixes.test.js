// Deep dive 2026-07-09, batch 3 pipeline chunk (M16/M17/M1/M2/M6) — goldens + anti-drift pins.
//
// M16 — the Vision chunk post-process un-escaped `\n`/`\"`/`\t` on EVERY chunk, stripped or not,
//       corrupting literal backslash sequences in plain-text chunks (LaTeX `\theta` → TAB+"heta",
//       Windows paths) in the OCR ground truth. _safeStripJsonWrapper now reports { text, stripped }
//       and the rewrites run only when a JSON wrapper was actually stripped.
// M17 — the fresh-spawn Tesseract fallback passed { blocks: true } as a 4th arg the v5 STATIC
//       recognize API ignores, silently losing word boxes exactly when the shared worker failed.
//       Attempts now spawn a real worker (worker.recognize output form) and terminate it either way.
// M1  — the circle-back re-audit also covers a NULL/thrown final audit under a storm (used to ship
//       degraded immediately with the whole 10-min wait budget unused).
// M2  — the circle-back's wait and each re-audit are _withTimeout-clamped to the remaining budget so
//       they can never push a FINISHED remediation past the batch per-file wall.
// M6  — the circle-back ticks the visible status (updateProgress) instead of freezing the last
//       pass-4 message for up to 10 minutes, and stops spending when the run generation goes stale.
// View chunk (M12/M13/M14 + M6-view):
// M12 — the PDF/UA badge/panel state (lastTaggedValidation/veraPdfResult) survived document swaps:
//       doc A's "veraPDF: passes" rendered for doc B. Cleared at run entry + all three loaders.
// M13 — the popup veraPDF transports accepted 'verapdf-result' from ANY window (verdict forgery)
//       and posted student-document bytes with targetOrigin '*'. Source-filtered + origin-pinned.
// M14 — the signed trail fingerprinted withheld bytes as "the artifact actually shipped to
//       readers". A delivery ref now records gate-withholding and the trail says which it was.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const dp = readFileSync(resolve(process.cwd(), 'doc_pipeline_source.jsx'), 'utf8');
const view = readFileSync(resolve(process.cwd(), 'view_pdf_audit_source.jsx'), 'utf8');

describe('M16 — un-escape only after a REAL JSON unwrap (behavioral slice)', () => {
  const start = dp.indexOf('const _safeStripJsonWrapper = (chunkStr, chunkIdx) => {');
  const end = dp.indexOf('// Determine chunk strategy based on page count', start);
  expect(start).toBeGreaterThan(-1);
  // JSON.parse now passes _dpSafeJsonReviver (top of file); slice the real line in.
  const reviverLine = (dp.match(/^const _dpSafeJsonReviver = [^\r\n]+/m) || [])[0];
  if (!reviverLine) throw new Error('Missing source anchor: _dpSafeJsonReviver');
  const wrapper = new Function('window', reviverLine + '\n' + dp.slice(start, end) + '\nreturn _safeStripJsonWrapper;')({ __lastVisionStripTrail: [] });

  it('a plain-text chunk reports stripped:false and its text byte-identical (backslashes intact)', () => {
    const plain = 'The angle \\theta satisfies a \\neq b.\nSee C:\\temp\\notes.txt for details.';
    const r = wrapper(plain, 0);
    expect(r.stripped).toBe(false);
    expect(r.text).toBe(plain);
  });
  it('a real leading JSON header reports stripped:true with the extracted body', () => {
    // 2026-12-14: 311a3ff572 inverted the size rule (newer pin:
    // tests/remediation_refinement_r2_fidelity_extraction.test.js:169). A wrapper is unwrapped
    // only when it covers the whole payload (at most 20 trailing characters); the old
    // "<50% of the chunk" rule deleted the rest of any page that opened with a JSON object.
    const r = wrapper('{"text": "Recovered page text."}\n', 1);
    expect(r.stripped).toBe(true);
    expect(r.text).toBe('Recovered page text.');
    const fenced = wrapper('{"text": "Recovered page text."}\n```', 1);
    expect(fenced.stripped).toBe(true);
    expect(fenced.text).toBe('Recovered page text.');
    // A JSON object followed by real page prose is kept whole, byte for byte.
    const trailing = 'The rest of the page continues here with plenty of plain prose after the header object.';
    const kept = wrapper('{"text": "Recovered page text."}\n' + trailing, 1);
    expect(kept.stripped).toBe(false);
    expect(kept.text).toBe('{"text": "Recovered page text."}\n' + trailing);
  });
  it('a text-looking chunk that merely STARTS with { still refuses (b0d24ae3 posture preserved)', () => {
    const odd = '{not json at all — a brace-led paragraph';
    const r = wrapper(odd, 2);
    expect(r.stripped).toBe(false);
    expect(r.text).toBe(odd);
  });
  it('both call sites gate the un-escape on stripped', () => {
    // One of the two sites was rewritten from an early return to a ternary, so
    // counting the early-return spelling found 1 and read like a lost guard. It
    // is not: both still gate. Check the property directly at every
    // _safeStripJsonWrapper call site — if that site un-escapes at all, the
    // un-escape is reached only through a `stripped` test. This also catches a
    // NEW third call site that forgets the gate, which the count never could.
    const sites = [];
    for (let i = dp.indexOf('_safeStripJsonWrapper('); i !== -1; i = dp.indexOf('_safeStripJsonWrapper(', i + 1)) sites.push(i);
    expect(sites.length).toBeGreaterThanOrEqual(2);
    for (const at of sites) {
      const window = dp.slice(at, at + 400);
      const unescapeAt = window.indexOf("replace(/\\\\n/g, '\\n')");
      if (unescapeAt === -1) continue;              // this site does not un-escape at all
      expect(window.slice(0, unescapeAt)).toMatch(/\.stripped/);
    }
    // and no call site un-escapes a bare string anymore
    expect(dp).not.toContain('return unwrapped\n');
  });
});

describe('M17 — fresh-spawn OCR fallback keeps word boxes', () => {
  it('attempts spawn a real worker and use the worker-API output form (blocks + text)', () => {
    expect(dp).toContain('const _wk = await _createVerifiedTesseractWorker(a.l);');
    expect(dp).toContain("const asset = await _getTrustedDocumentRuntimeAsset('tesseract', 'worker');");
    expect(dp).toContain("return _wk.recognize(canvas, undefined, a.b ? { blocks: true, text: true } : { text: true });");
  });
  it('the broken static 4-arg call is gone', () => {
    expect(dp).not.toContain('window.Tesseract.recognize(canvas, a.l, undefined,');
  });
  it('every attempt terminates its worker (finally), including a boot that outlives the timeout', () => {
    expect(dp).toContain('finally { _cancelled = true; if (_w) { try { await _w.terminate(); } catch (_) {} } }');
    expect(dp).toContain("if (_cancelled) { try { _wk.terminate(); } catch (_) {} throw new Error('fresh-spawn attempt superseded'); }");
  });
});

describe('M1/M2/M6 — circle-back covers null audits, respects the wall, and keeps the status honest', () => {
  it('M1: the re-audit gate fires for absent-under-throttle, not only partial', () => {
    // 2026-08 pause telemetry: a paused run defers instead of circling back.
    expect(dp).toContain('const _reAuditNeeded = !_remediationThrottlePaused && ((verification && verification._partialAudit)');
    expect(dp).toContain('|| (_finalAuditThrottled && !_finalAuditHadUsableScore));');
  });
  it('M2: wait + re-audit are individually budget-clamped (abandon, never let the wall discard)', () => {
    expect(dp).toContain("}), Math.max(1000, _deferHardStop - Date.now() + 5000), 'deferred re-audit wait');");
    expect(dp).toContain("Math.max(5000, _deferHardStop - Date.now()), 'deferred re-audit round ' + _roundNow");
  });
  it('M6: the wait ticks the visible step and a gen bump stops the spend', () => {
    // Hoisted to run scope as _runGenStale and widened: the original generation
    // check is now the SECOND clause, behind an abort-signal check, so an
    // explicitly cancelled run reads as stale immediately instead of waiting for
    // a generation bump that a plain cancel never produces.
    expect(dp).toMatch(/const _runGenStale = \(\) => !!\(_runAbortSignal && _runAbortSignal\.aborted\)\s*\n\s*\|\| \(!_silentMode && typeof window !== 'undefined' && \(window\.__alloPdfRunGen \|\| 0\) !== _myRunGen\);/);
    expect(dp).toContain("onTick: (w) => { try { updateProgress(4, 'AI re-reading '");
    // The gen-stale exit moved to its own guarded warn+stop branch.
    expect(dp).toContain("if (Date.now() >= _deferHardStop) break;");
    expect(dp).toContain("Deferred re-audit: run superseded or cancelled");
  });
  it('M6 (view): the manual re-audit wait ticks a countdown instead of a static line', () => {
    expect(view).toContain('await _docPipeline.waitForGeminiCalm({ maxWaitMs: 240000, onTick:');
    expect(view).toContain("'s waited)'");
  });
});

describe('M12 — the PDF/UA badge never wears another document\'s verdict', () => {
  it('cleared at RUN ENTRY (covers fresh uploads that bypass the loaders)', () => {
    // M25 (batch 4) extended the same run-entry clear with the auto-skip flag.
    expect(view).toContain('try { setLastTaggedValidation(null); setVeraPdfResult(null); setVeraPdfAutoSkipped(null); _selectTaggedArtifact(null); } catch (_) {}');
  });
  it('cleared in all three doc-swap loaders (start-screen, sidebar, resume-incomplete)', () => {
    // each loader clears BOTH state slices; the resume loader also drops the bytes ref
    const clears = view.match(/setLastTaggedValidation\(null\);\s*\n\s*setVeraPdfResult\(null\);/g) || [];
    expect(clears.length).toBeGreaterThanOrEqual(3);
  });
});

describe('M13 — veraPDF popup transports are source-filtered and origin-pinned', () => {
  it('every popup listener requires ev.source === its own window', () => {
    // Each listener now also pins ev.origin to the validator origin in the same guard.
    const filtered = view.match(/if \(!ev \|\| ev\.source !== win \|\| \(VERAPDF_ORIGIN && VERAPDF_ORIGIN !== '\*' && ev\.origin !== VERAPDF_ORIGIN\)\) return;/g) || [];
    expect(filtered.length).toBeGreaterThanOrEqual(4); // validate, remediate, warm-ready, warm-validate
  });
  it('byte-bearing postMessages pin the validator origin — no \'*\' remains on verapdf sends', () => {
    expect(view).toContain("const VERAPDF_ORIGIN = (() => { try { return new URL(VERAPDF_VALIDATOR_URL).origin; } catch (_) { return '*'; } })();");
    expect(view).not.toMatch(/postMessage\(\{ type: 'verapdf-(?:validate|remediate)', bytes: bytes[^}]*\}, '\*'\)/);
  });
});

describe('M14 — the signed trail never claims withheld bytes were shipped', () => {
  it('a delivery ref records gate-withholding and real hand-overs', () => {
    expect(view).toContain('const _lastTaggedDeliveryRef = useRef(null);');
    // 2026-12-14: 311a3ff572 routes the writes through _setLastTaggedDelivery, which writes the
    // ref and bumps a render revision. One "download anyway" button still writes the ref directly.
    expect(view).toMatch(/const _setLastTaggedDelivery = \(val\) => \{\s*\n\s*_lastTaggedDeliveryRef\.current = val;/);
    const withheld = view.match(/_setLastTaggedDelivery\(\{ withheld: true, reason:/g) || [];
    expect(withheld.length).toBeGreaterThanOrEqual(4); // fidelity gate, structure gate, typeset gate, baseline decline
    const delivered = view.match(/_setLastTaggedDelivery\(\{ withheld: false \}\);|_lastTaggedDeliveryRef\.current = \{ withheld: false \};/g) || [];
    expect(delivered.length).toBeGreaterThanOrEqual(4); // main download, both gate "download anyway" buttons, typeset, baseline
  });
  it('the trail payload and its HTML rendering disclose the withheld state', () => {
    expect(view).toContain('withheldByGate: !!(_lastTaggedDeliveryRef.current && _lastTaggedDeliveryRef.current.withheld),');
    expect(view).toContain('this fingerprint identifies the produced artifact, not a distributed one');
    expect(view).toContain('withheld by a download gate — produced but NOT handed over in this session');
  });
});
