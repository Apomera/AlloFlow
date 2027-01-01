# Contributing to AlloFlow

Thank you for contributing to AlloFlow! This project exists because educators and developers believe that high-quality, universally designed education should be free and accessible to everyone.

---

## Architecture Overview

AlloFlow uses a **Hub-and-Spoke** architecture: a single monolithic orchestrator loads lightweight spoke modules on demand, keeping memory usage low on school Chromebooks.

It is hub-and-spoke **twice over**: the core loads spoke modules, and one of those spokes (the STEM Lab) is itself a hub with its own plugin registry. That nesting is what makes the project contributable — a new STEM tool is one new file, with no edit to the hub and none to the core.

```
AlloFlowANTI.txt / App.jsx          ← Core orchestrator (55,897 lines)
├── word_sounds_module.js            ← Phonemic awareness studio
├── stem_lab/stem_lab_module.js      ← STEM Lab host + inline fallbacks
│   ├── stem_tool_solarsystem.js     ← STEM plugin
│   ├── stem_tool_bridgelab.js       ← STEM plugin
│   ├── stem_tool_cyberdefense.js    ← STEM plugin
│   └── stem_tool_*.js               ← 141 STEM tool files / 142 registered plugin IDs
├── sel_hub/sel_tool_*.js            ← 70 SEL plugins
├── behavior_lens_module.js          ← Clinical FBA/BIP suite
├── report_writer_module.js          ← Psychoeducational report wizard
├── symbol_studio_module.js          ← AAC & visual communication
├── student_analytics_module.js      ← RTI probes & dashboards
├── math_fluency_module.js           ← CBM math fluency probes
├── admin_hub_source.jsx             ← Leadership Hub (walkthroughs, MTSS, evaluation)
├── build-managed module entries     ← cinematic_studio, pd_core, doc_pipeline, etc.
├── help_strings.js                  ← Contextual help content
├── ui_strings.js                    ← English i18n master (63 lang packs in lang/)
└── audio_bank.json                  ← Pre-recorded phoneme audio
```

**Counts above were verified against the repository on 2026-08-18.** They drift; if you are reading this much later, re-check before quoting them:

```bash
grep -c '' AlloFlowANTI.txt                              # core orchestrator lines
ls stem_lab/stem_tool_*.js | wc -l                       # STEM tool files
grep -rl "window.StemLab.registerTool" stem_lab/ | wc -l # registered plugin IDs
ls sel_hub/sel_tool_*.js | wc -l                         # SEL plugins
ls lang/*.js | wc -l                                     # language packs
```

---

## 1. The Core Orchestrator (`AlloFlowANTI.txt` / `App.jsx`)

The core UI, state management, and primary interaction tools live in the single `AlloFlowANTI.txt` file (which compiles to `App.jsx`). It is currently **55,897 lines**. It peaked around 67K, shrank as heavy features were extracted into build-managed spoke modules and plugin families, and has grown again since — expect it to keep moving, and expect the number in this document to lag reality.

Yes, that is a very large file, and it is a deliberate trade rather than neglect. See the rules below.

**Rules:**
- **Keep the Canvas entry point self-contained.** Gemini Canvas cannot import local React files. Use the [verified Canvas export](./README.md#preparing-a-gemini-canvas-paste) for the published app. A local `AlloFlowANTI.txt` can require scripts that only exist on your machine. To move a feature out of the core, extract a [CDN module](#2-spoke-modules) and retain its registered loader in the single file.
- **Navigate by symbol.** The old `// @section` markers are essentially gone (two remain) — search for the component/const name directly (e.g. `AlloFlowContent`, `GEMINI_MODELS`, `export default function WrappedApp`).

**Finding code:**
```bash
# grep / ripgrep work fine on this file (the old "emoji breaks ripgrep" issue
# no longer applies). PowerShell Select-String also works.
grep -n "AlloFlowContent" AlloFlowANTI.txt
```

---

## 2. Spoke Modules

Heavy modules load dynamically at runtime. Each spoke is a self-contained JS file that registers itself on `window.AlloModules`.

**The loader contract.** `loadModule(name, url)` dedupes against `window.AlloModules[name]`, tracks in-flight loads in a registry with load generations so a re-entrant call cannot double-fetch, and appends `?v=<hash>` so every deploy invalidates both browser and CDN edge caches. A spoke is fetched the first time it is needed and never again — which is the whole point, because a school Chromebook cannot hold every simulation in one bundle.

**Where the module files come from.** Most spokes are *built*, not hand-edited:

```
<name>_source.jsx   →   _build_<name>_module.js   →   <name>_module.js
   (you edit this)          (the build script)          (what ships)
```

There are 139 `*_source.jsx` sources and 146 `_build_*.js` scripts. **Edit the `_source.jsx` and re-run its build script**; a change made directly to a generated `*_module.js` is overwritten on the next build. Files with no `_source.jsx` counterpart (including the `stem_lab/stem_tool_*.js` plugins) are authored directly.

| Module File | Purpose | Access |
|-------------|---------|--------|
| `word_sounds_module.js` | Phonemic awareness, 8 activity types, ORF | All users |
| `stem_lab/stem_lab_module.js` | STEM Lab host (141 tool files / 142 registered IDs) | All users |
| `behavior_lens_module.js` | FBA/BIP clinical suite, ABC data, IOA | TeacherGate |
| `report_writer_module.js` | Psychoeducational report wizard | TeacherGate |
| `symbol_studio_module.js` | AAC boards, visual schedules, social stories | TeacherGate |
| `student_analytics_module.js` | RTI probes, dashboard, screener | TeacherGate |
| `math_fluency_module.js` | CBM math fluency probes (K–8) | TeacherGate |

**Clinical modules (`behavior_lens_module.js`, `report_writer_module.js`):** Do NOT leave `console.log` statements that could output PII or ABA metrics to the developer console.

---

## 3. STEM Lab Plugin Architecture

STEM Lab tools use a **plugin pattern** — each tool is a self-contained IIFE that calls `window.StemLab.registerTool(id, config)` on load.

### Adding a New STEM Tool

1. Create `stem_lab/stem_tool_yourname.js` following this template:

```js
/**
 * stem_tool_yourname.js — [Tool Name]
 * [One-line description]
 * Registered tool ID: "yourToolId"
 */
(function () {
  'use strict';
  if (!window.StemLab || typeof window.StemLab.registerTool !== 'function') return;

  window.StemLab.registerTool('yourToolId', {
    label: 'Your Tool Name',   // `name` and `title` still work; `label` is canonical
    desc: 'One line shown on the tile',  // `description` is the legacy alias
    icon: '🔬',
    // Free-form string. 26 distinct values are in use; the common ones are
    // science (56), math (22), creative (8), applied (7), life-skills (7).
    // Prefer an existing lower-case value over inventing a near-duplicate.
    category: 'science',
    render: function (ctx) {
      var React = ctx.React;
      var el = React.createElement;
      // ... your render logic using ctx.toolData and ctx.setToolData
    }
  });
})();
```

2. Add the filename to the `stemToolModules` array in `AlloFlowANTI.txt` (search for `stemToolModules`; the plugins are lazy-loaded on first hub-open via `window.__alloEnsureStemPluginsLoaded`):
```js
var stemToolModules = [
  // ... existing tools ...
  'stem_lab/stem_tool_yourname.js'
];
```

3. **Do not** hand-edit `desktop/web-app/src/App.jsx` — `build.js` regenerates it from `AlloFlowANTI.txt` on every build. Just edit the monolith.

4. **No CDN-URL editing needed.** The loader prefixes each filename with `pluginCdnBase`, which `build.js --mode=prod` rewrites to the hashless Cloudflare base (`https://alloflow-cdn.pages.dev/`). Commit the new plugin file so it ships — see [CDN Modules](#4-cdn-module-resolution) below.

### Finding existing STEM tools
```bash
# List all registered tool IDs (each plugin calls registerTool)
grep -rl "window.StemLab.registerTool" stem_lab/
```

---

## 4. CDN Module Resolution

The Canvas host loads browser modules from the configured CDN. Desktop can use bundled assets. The web app also has a versioned delivery path under `/app/module-files/`. The loader checks approved files against the delivery manifest. A stale file or integrity value can prevent a tool from opening even when the source works in isolation.

After editing a module, regenerate its browser output if applicable. Use `node dev-tools/mirror_deliverables.cjs <file>` for the matching public copy. Coordinate changes to the host, version pins and caches with anyone currently refreshing them. Check the result with `node dev-tools/build_browser_delivery_manifest.cjs --check --host=AlloFlowANTI.txt` in a full checkout and open the tool from its hub. Leave CDN URLs and integrity values to the build tools.

---

## 5. Canvas Mode vs. Firebase Deploy

AlloFlow detects its environment at startup:

```js
// ✅ Correct way to detect Canvas vs. Firebase
const firebaseConfig = typeof __firebase_config !== 'undefined'
  ? JSON.parse(__firebase_config)
  : { apiKey: process.env.REACT_APP_API_KEY || '', ... };

// ❌ NEVER use typeof process as a guard — CRA removes the process global at build time
```

In Canvas mode, `apiKey` is intentionally empty (`""`). Canvas's proxy intercepts the request and injects the key server-side.

---

## 6. Development Workflow

### Start with a small checkout

For a documentation change or a first look at a tool, you can download just the files you need. This example uses Git Bash, macOS, or Linux. Substitute your fork URL if you plan to send a pull request.

```bash
git clone --branch staging --single-branch --depth=1 --filter=blob:none --no-checkout https://github.com/Apomera/AlloFlow.git
cd AlloFlow
git sparse-checkout set --no-cone '/README.md' '/CONTRIBUTING.md' '/SECURITY.md' '/AGENTS.md' '/.agent/workflows/alloflow-scope.md'
git checkout staging
git sparse-checkout add --no-cone '/stem_lab/stem_tool_angles.js' '/tests/angles_deep_wcag_browser.test.js'
```

The last command is optional. Quoted, root-relative patterns keep large files in the repository root, generated mirrors and media out of this checkout. [Partial clone](https://git-scm.com/docs/git-clone) fetches file contents on demand. [Sparse checkout](https://git-scm.com/docs/git-sparse-checkout) controls which paths appear on disk.

For local builds, browser tests, and parity checks, use a complete working tree. With enough space and a network connection, run `git sparse-checkout disable` to download the remaining files. History is still shallow. Checks that compare revisions may need additional history.

### Make and test a change

1. Work from `staging`. Confirm your branch and inspect local changes with `git status --short --branch`.
2. Edit the source and regenerate derived files. Keep delivery metadata current and check the feature through the real host. Use `node dev-tools/mirror_deliverables.cjs <file>` for browser assets. The root marketing page and the desktop web app have different HTML shells.
3. For Desktop local testing, use `npm.cmd run desktop:check`, `npm.cmd run desktop:smoke`, and `npm.cmd run desktop` from the repo root. Use `docker-compose up -d` only when testing the optional School Box Server stack.
4. If testing service worker cache changes in Chrome, disable QUIC: `chrome://flags/#enable-quic` → Disabled → Relaunch.
5. For AI backend changes, verify the selected provider path: built-in Desktop engine, LM Studio, Ollama (`http://localhost:11434`), LocalAI, Gemini, or custom endpoint as appropriate.
6. Open a pull request against `staging` describing the workflow, the change and your test results. Leave publication to the release maintainers. The release script commits, pushes and deploys.

Use [the issue forms](https://github.com/Apomera/AlloFlow/issues/new/choose) for bugs, accessibility barriers and ideas. Posts are public. Use fictional material and keep identifying details out of examples and attachments. Follow [SECURITY.md](./SECURITY.md#reporting-a-vulnerability) for private reports.

Use the [review kit permissions worksheet](./docs/review-kit-permissions.md) to track source terms and evidence for documents. Keep completed records private.

### Testing

For hands-on checks, try the [two classroom walkthroughs](./docs/classroom-workflow-check.md) with the built-in science lesson and a fictional worksheet. The checklist includes keyboard and screen reader tasks plus a place to record barriers and retests.

- `npm test` runs the native tests first and then Vitest.
- `npm run verify:security` runs the local security checks. Record the results and the exact commit in the [release evidence template](./docs/release-evidence-template.md).
- `npm run verify:gate:blocking` — the blocking static gate (render-crash checks, i18n JSON, module registry, build smoke, privacy). Run this before deploying; CI blocks on it.
- `npm run verify:gate:report` — the gate checks that still carry a counted backlog (unregistered, hard-coded or untranslated strings, SEL contrast, test hygiene). Every check runs and is reported; CI shows it without blocking. Move a check back to `verify:gate:blocking` in `package.json` once it passes again.
- `npm run verify:gate` — both halves; stops at the first failure.
- `npm run test:e2e` — Playwright end-to-end specs (PDF golden masters, etc.).
- See `dev-tools/README.md` for the full list of `verify:*` checks.

#### Pinning a region of a source file

Many suites here pin behaviour by reading a big source file and asserting on a
slice of it. Written the obvious way, that **fails open**:

```js
// DON'T: if either anchor moves, this keeps passing while testing nothing.
const branch = source.slice(source.indexOf(START), source.indexOf(END));
expect(branch).toContain('onClose={handleCloseDashboard}');
```

`indexOf` returns `-1` for an anchor that no longer matches, and `slice` reads a
negative bound as an offset from the *end* of the string. A stale END anchor
therefore grows the region to the whole file, so `toContain` passes against
unrelated code. This is not hypothetical: a dashboard suite pinned the wrong
component's close handler for weeks this way, and only its sibling assertion,
which happened to fail closed, ever complained.

Use the helper instead. It throws naming the anchor that moved, and points at
the closest surviving line:

```js
import { sliceBetween } from './helpers/anchored_slice.js';

const branch = sliceBetween(source, START, END, { file: 'AlloFlowANTI.txt', label: 'teacher branch' });
```

`npm run verify:anchored-slices` is the ratchet. It only blames files *you* have
in flight, so another session's work never blocks you. A line that must keep the
raw pattern — a fixture proving a detector works — takes an `allow-raw-slice`
comment on it or just above it.

To ask whether a suite pins anything at all, don't grep: destroy the code it
claims to pin and see if it notices.

```bash
node dev-tools/find_vacuous_pins.cjs tests/your_suite.test.js
```

It gutts each source file the suite reads, re-runs it, and reports any suite
that still passes. It writes to tracked files for a few seconds, so it refuses
any file with uncommitted work and keeps a recovery journal; run it on a quiet
tree.

---

## 7. Code Standards

- **Accessibility first** — ARIA labels on every interactive element; all games must be keyboard-navigable.
- **Zero PII logging** — No `console.log` of student names, IDs, scores, or clinical data.
- **Don't hand-edit CDN URLs** — `build.js` resolves modules to the Cloudflare base + a `?v=` cache-buster automatically (see §4).
- **Restorative language** — Clinical tools must use person-first, affirming language throughout.
- **FERPA-aligned by design** — Do not add hidden student-data flows. Any cloud or third-party data path must be explicit, minimized, and school-controlled wherever possible.

---

## Contributors

AlloFlow is built and maintained by:

- **Dr. Aaron Pomeranz, PsyD** — creator and maintainer. School psychologist; sets the pedagogical, clinical, and privacy direction, and writes most of the code.
- **Tyler Despain** — cybersecurity and IT. Security review, infrastructure, and deployment.

New contributors are genuinely welcome, and the plugin architecture in §3 exists precisely so that a first contribution can be one self-contained file. If you land a change, add yourself here in the same pull request.

Good first areas, if you want somewhere to start:

- **Write a STEM tool.** One file, one `registerTool` call (§3).
- **In-app help coverage.** `help_strings.js` covers the shell, sidebar, and hubs thoroughly, and currently covers none of the STEM Lab tools. `tool_index.json` already carries an id, label, description, topics, and keywords for every tool, so a baseline is generatable.
- **Screen-reader testing.** Automated checks and keyboard passes are not the same as someone who uses a screen reader daily.
- **Translation review.** 63 hand-translated language packs live in `lang/`, including several that rarely get support (Karen, Tigrinya, Marshallese, Maay Maay, Chin Hakha, Acholi). Reviewing one pack as a native speaker is a high-value hour.

---

## Code of Conduct

Be respectful. The end-users are teachers, clinicians, and diverse students. Contributions should default to accessibility, safety, and zero-PII design.
