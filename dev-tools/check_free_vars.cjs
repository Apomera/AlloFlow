#!/usr/bin/env node
/*
 * check_free_vars.cjs (2026-06-21) — catch undeclared-identifier (free variable) bugs that parse fine
 * but throw ReferenceError at runtime. Born from the `blendedInitial is not defined` fatal crash: a
 * `const blendedInitial` was renamed to `governingInitial`, but one reference inside a setState callback
 * still read `blendedInitial`. esbuild parsed it (valid identifier), the render-ref gate didn't scan it
 * (it's a free var in a callback, not a hook dep array), and the string-anti-drift tests didn't execute
 * it — so it shipped and crashed the whole app on every baseline audit.
 *
 * Strategy: esbuild-transform the JSX source to plain JS, parse with acorn, scope-analyze with
 * eslint-scope, and report any reference at module scope that resolves to NOTHING (not a declaration,
 * not a parameter, not a known runtime global). Those are almost always typos/rename-danglers.
 *
 * These source files are EXTRACTED FRAGMENTS that receive deps (React hooks, warnLog, lucide icons,
 * shared constants) from the host wrapper, so many identifiers read as "free" in isolation — that's the
 * injection contract, not a bug. To separate signal from noise we baseline the current known-free set
 * (dev-tools/free_vars_baseline.json) and FAIL only on names that are NOT baselined and NOT a runtime
 * global — i.e. a NEWLY introduced dangler (the blendedInitial case). Regenerate the baseline with
 * `--update` after an intentional change to the injection contract.
 *
 * Usage: node dev-tools/check_free_vars.cjs [--update] [file1.jsx ...]   (defaults to the big sources)
 * Exits 1 if any NEW (non-baselined) free variable is found.
 */
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const acorn = require('acorn');
const eslintScope = require('eslint-scope');

// Transform JSX → plain JS via the esbuild CLI (it isn't reliably require()-able here, but `npx esbuild`
// is what the rest of the toolchain uses). Reads from stdin, writes JS to stdout.
const jsxToJs = (src) => execSync('npx esbuild --loader=jsx --format=cjs', { input: src, maxBuffer: 64 * 1024 * 1024 }).toString();
// .js files are already plain JS — the STEM tools build their UI with
// React.createElement / h(), never JSX. Skipping the transform for them avoids
// 129 npx spawns per run (~30s) and one whole class of failure; acorn parses
// all 129 directly in ~3s.
const needsJsx = (rel) => /\.jsx$/i.test(rel);

// Browser + JS built-in globals that legitimately appear unresolved (the runtime provides them).
const KNOWN_GLOBALS = new Set([
  'window', 'document', 'navigator', 'location', 'history', 'console', 'globalThis', 'self',
  // The three value globals are easy to miss because they are not constructors:
  // isNaN/isFinite were already listed but NaN/Infinity/undefined were not, so
  // every file that writes `x = NaN` reported a phantom dangler and had to be
  // filtered by hand. escape/unescape are deprecated but still real globals.
  'NaN', 'Infinity', 'undefined', 'escape', 'unescape',
  'Math', 'JSON', 'Object', 'Array', 'String', 'Number', 'Boolean', 'Date', 'RegExp', 'Map', 'Set',
  'WeakMap', 'WeakSet', 'WeakRef', 'FinalizationRegistry', 'Promise', 'Symbol', 'Proxy', 'Reflect', 'Error', 'TypeError', 'RangeError', 'SyntaxError',
  'Function', 'parseInt', 'parseFloat', 'isNaN', 'isFinite', 'encodeURIComponent', 'decodeURIComponent',
  'encodeURI', 'decodeURI', 'setTimeout', 'clearTimeout', 'setInterval', 'clearInterval',
  'requestAnimationFrame', 'cancelAnimationFrame', 'queueMicrotask', 'structuredClone',
  'fetch', 'Request', 'Response', 'Headers', 'AbortController', 'AbortSignal', 'FormData', 'Blob', 'File',
  'FileReader', 'URL', 'URLSearchParams', 'TextEncoder', 'TextDecoder', 'atob', 'btoa',
  // Streams API (2026-08-04): standard platform globals. The PDF content-stream
  // inflater uses DecompressionStream behind a `typeof ... !== 'function'` guard,
  // so it cannot throw where the API is absent — but the gate had no entry for it
  // and reported a phantom rename-dangler. Listing them here (rather than
  // baselining the file) keeps the signal honest for every file: a real typo of
  // any OTHER name in the same file still fails.
  'CompressionStream', 'DecompressionStream', 'ReadableStream', 'WritableStream', 'TransformStream',
  'Uint8Array', 'Uint8ClampedArray', 'Int8Array', 'Uint16Array', 'Int16Array', 'Uint32Array', 'Int32Array',
  'Float32Array', 'Float64Array', 'ArrayBuffer', 'DataView', 'BigInt', 'Intl', 'performance', 'crypto',
  'DOMParser', 'XMLSerializer', 'Node', 'Element', 'HTMLElement', 'Image', 'Audio', 'Event', 'CustomEvent',
  // DOMPoint is a browser geometry constructor used by SVG pointer transforms.
  // https://www.w3.org/TR/geometry-1/#DOMPoint
  'DOMPoint',
  // Document and HTMLFormElement belong beside Node/Element/HTMLElement above: the
  // same standard DOM constructors, reached the same way. They were missing, so
  // doc_pipeline_source.jsx's named-control defence - which reads native getters off
  // Document.prototype / HTMLFormElement.prototype precisely BECAUSE a form's named
  // fields shadow them - was reported as a rename-dangler that 'throws ReferenceError
  // at runtime'. It does not: that code is inside a `typeof DOMParser === 'undefined'`
  // guard, so it only runs where these constructors exist.
  'Document', 'HTMLFormElement', 'DocumentFragment', 'ShadowRoot',
  // XPathResult is the standard DOM constant holder for document.evaluate(); the
  // doc_pipeline XPath lookup checks `typeof XPathResult === 'undefined'` first.
  'XPathResult',
  'KeyboardEvent', 'MouseEvent', 'PointerEvent', 'SpeechSynthesisUtterance', 'speechSynthesis',
  'MutationObserver', 'IntersectionObserver', 'ResizeObserver', 'getComputedStyle', 'matchMedia',
  'MediaRecorder', 'MediaStream', 'MediaSource',
  'localStorage', 'sessionStorage', 'indexedDB', 'IDBKeyRange', 'alert', 'confirm', 'prompt', 'btoa', 'AudioContext', 'AudioWorkletNode',
  'React', 'ReactDOM', 'process', 'require', 'module', 'exports', '__dirname', '__filename', 'Buffer',
  'WebSocket', 'Worker', 'Notification', 'CanvasRenderingContext2D', 'WebGLRenderingContext', 'WebGL2RenderingContext', 'Path2D', 'OffscreenCanvas',
  'webkitAudioContext', 'speechSynthesis', 'SpeechSynthesisUtterance', 'ClipboardItem', 'arguments',
  'RTCPeerConnection', 'RTCSessionDescription', 'RTCIceCandidate',
]);

const args = process.argv.slice(2);
const UPDATE = args.includes('--update');
// Treat any leading-dash argument as a flag, not a path. `--quiet` is the
// convention across the other gates, and this one used to pass it straight
// through as a filename: it then tried to read the repo root, died with
// EISDIR, and exited 1 on a CLEAN tree. A gate that fails green is worse than
// no gate — it gets muted, and the real regressions go with it.
const QUIET = args.includes('--quiet');
const files = args.filter((a) => !a.startsWith('--'));
// phase_o_misc_handlers_source.jsx joined the list 2026-07-27: `webSearchProvider`
// was used by both standards-lookup handlers but never destructured from deps
// (and never passed in the deps bag either), so the local-backend standards path
// threw ReferenceError instead of searching. Nothing caught it because this file
// was outside the gate's default set.
// stem_lab/stem_lab_module.js joined the list 2026-07-27. It is the STEM Lab
// HOST — it owns registerTool, ensureThree and (since the 3D work) the shared
// viewer shell makeBayViewer, so a dangler here breaks tools rather than one
// screen. Two were sitting in it, both invisible to every other gate:
//   · `_allStemTools` in _questAutoLabel — declared inside the explore-tab
//     render branch, so the quest builder's "Auto-generate smart quests" button
//     threw ReferenceError on every click and the live preview crashed as soon
//     as a tool was picked. Fixed.
//   · `sourceText` — typeof-guarded so it cannot throw, but dead: the fallback
//     always yields ''. Baselined, not fixed; see the note in the module.
// Unlike the *_source.jsx fragments this is a standalone IIFE, so a free
// variable here is far more likely to be a real bug than an injection contract.
// ALL stem_lab tools joined the list 2026-07-27. Until then the gate only saw
// the handful of files named above, so 129 tools went unexamined — and that is
// not theoretical: sweeping them by hand turned up ReferenceErrors in eighteen,
// including a quiz that awarded no XP for a correct answer (watercycle), an
// event system that threw on every random event (epidemic), seven Fraction Lab
// tabs that blanked the tool, and a GPU leak hidden behind a best-effort catch
// (weldlab). Every one of those was a live bug reaching students that no other
// gate could see. The backlog is empty as of a77d1acba, so this baseline
// captures only genuine injection-contract names.
if (!files.length) {
  // view_sidebar_panels_source.jsx added 2026-07-28: it holds all ~22 sidebar
  // tool panels and is one of the most frequently edited files in the repo, yet
  // it had no dangling-identifier coverage at all. Its baseline is large because
  // the module wrapper injects icon vars — that is expected, not a smell.
  // udl_chat + view_misc_modals added 2026-07-29: the two files the blueprint
  // work edits most had ZERO dangling-identifier coverage — a free identifier
  // there ships green and surfaces as udl_chat's generic catch ("something went
  // wrong") on the main plan-building path. Prerequisite for the plan archive.
  files.push('doc_pipeline_source.jsx', 'view_pdf_audit_source.jsx', 'gemini_api_source.jsx', 'immersive_reader_source.jsx', 'phase_o_misc_handlers_source.jsx', 'quickstart_source.jsx', 'view_sidebar_panels_source.jsx', 'udl_chat_source.jsx', 'view_misc_modals_source.jsx', 'allobot_source.jsx', 'stem_lab/stem_lab_module.js');
  const stemDir = path.resolve(__dirname, '..', 'stem_lab');
  if (fs.existsSync(stemDir)) {
    for (const f of fs.readdirSync(stemDir).sort()) {
      if (/^stem_tool_.*\.js$/.test(f)) files.push('stem_lab/' + f);
    }
  }
  // sel_hub added 2026-09-20: 72 SEL tools and the hub's own infrastructure had
  // NO dangling-identifier coverage at all, while the 149 STEM tools next door
  // have had it since the sweep that found eighteen live ReferenceErrors. These
  // tools run in front of students during counselling and crisis work, so a
  // free identifier there is the worst place to learn about one.
  //
  // First scan: 72 tools, 2 findings, both benign and baselined —
  //   advocacy: `addToast` used above its own `var` declaration, every such use
  //     already `typeof`-guarded (a previous author documented it at line 34).
  //   mindfulness: `MANTRAS_PHRASES` is defined NOWHERE in the repo. Guarded,
  //     so it does not throw, but the Mantras tab it gates can only ever render
  //     "Mantras library loading..." — and `mantrasContent` is never rendered
  //     at all. Dead half-built feature; reported, not silently "fixed".
  const selDir = path.resolve(__dirname, '..', 'sel_hub');
  if (fs.existsSync(selDir)) {
    for (const f of fs.readdirSync(selDir).sort()) {
      if (/\.js$/.test(f)) files.push('sel_hub/' + f);
    }
  }
}

const BASELINE_PATH = path.resolve(__dirname, 'free_vars_baseline.json');
const baseline = (!UPDATE && fs.existsSync(BASELINE_PATH)) ? JSON.parse(fs.readFileSync(BASELINE_PATH, 'utf8')) : {};
const newBaseline = {};
let totalBad = 0;
for (const rel of files) {
  const file = path.resolve(process.cwd(), rel);
  if (!fs.existsSync(file)) { console.error('  ! missing: ' + rel); continue; }
  const src = fs.readFileSync(file, 'utf8');
  let js;
  try {
    js = needsJsx(rel) ? jsxToJs(src) : src;
  } catch (e) { console.error('  ! esbuild failed for ' + rel + ': ' + e.message); totalBad++; continue; }

  let ast;
  try {
    ast = acorn.parse(js, { ecmaVersion: 'latest', sourceType: 'script', allowReturnOutsideFunction: true, ranges: true, locations: true });
  } catch (e) { console.error('  ! acorn parse failed for ' + rel + ': ' + e.message); totalBad++; continue; }

  const scopeManager = eslintScope.analyze(ast, { ecmaVersion: 2022, sourceType: 'script', ignoreEval: true });

  // Collect every unresolved reference (the identifier resolved to no declaration in any enclosing scope).
  const bad = new Map(); // name -> count
  const visit = (scope) => {
    for (const ref of scope.references) {
      if (ref.resolved) continue;
      const name = ref.identifier.name;
      if (KNOWN_GLOBALS.has(name)) continue;
      bad.set(name, (bad.get(name) || 0) + 1);
    }
    scope.childScopes.forEach(visit);
  };
  visit(scopeManager.globalScope);

  // Record EVERY free name for the (potentially regenerated) baseline.
  newBaseline[rel] = [...bad.keys()].sort();

  // A finding is actionable only if it is NOT in the file's baseline (the known injection contract).
  const allow = new Set(baseline[rel] || []);
  const fresh = [...bad.entries()].filter(([name]) => !allow.has(name));
  if (fresh.length) {
    console.error('\n  ✗ ' + rel + ': ' + fresh.length + ' NEW undeclared identifier(s) — not in the injection-contract baseline (likely a rename-dangler / typo that throws ReferenceError at runtime):');
    for (const [name, n] of fresh.sort((a, b) => b[1] - a[1])) {
      console.error('      ' + name + '  (×' + n + ')');
      totalBad++;
    }
  } else {
    if (!QUIET) console.log('  ✓ ' + rel + ': no NEW free variables (' + bad.size + ' baselined injection-contract names)');
  }
}

if (UPDATE) {
  fs.writeFileSync(BASELINE_PATH, JSON.stringify(newBaseline, null, 2) + '\n');
  console.log('check_free_vars: baseline updated → ' + path.relative(process.cwd(), BASELINE_PATH));
  process.exit(0);
}
if (totalBad) {
  console.error('\ncheck_free_vars: ' + totalBad + ' NEW undeclared identifier(s) — these throw ReferenceError at runtime. Fix, or (if an intentional contract change) re-baseline with `node dev-tools/check_free_vars.cjs --update`.');
  process.exit(1);
}
console.log('check_free_vars: all clean (no new free variables vs baseline).');
