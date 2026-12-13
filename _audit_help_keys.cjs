#!/usr/bin/env node
// _audit_help_keys.cjs — Audit help-mode coverage.
//
// Usage:  node _audit_help_keys.cjs
//
// 1. Parse help_strings.js to get the set of DEFINED help keys.
// 2. Scan all *_source.jsx + AlloFlowANTI.txt + *_module.js for
//    `data-help-key="..."` and `data-help-key={'...'}` references.
// 3. Report which referenced keys have no help string (missing coverage),
//    and which defined keys are never referenced (dead entries).
//
// Run before deploys after adding/renaming any data-help-key attribute,
// or before shipping a new tool that needs help-mode coverage.
//
// Sibling: _audit_help_anchors.cjs (finds Panels/Cards with no data-help-key
// at all — the "feature is help-mode-blind" gap class, different from this one).
// Sibling: _check_tool_catalog.cjs (validates tool registry sync).

const fs = require('fs');
const path = require('path');

const ROOT = __dirname;

// ─── 1. Load help_strings.js ─────────────────────────────────────
let helpSrc = fs.readFileSync(path.join(ROOT, 'help_strings.js'), 'utf8');
// Strip leading // comments before the {
helpSrc = helpSrc.replace(/^\/\/[^\n]*\n/gm, '').trim();
let HELP = null;
try {
  // eslint-disable-next-line no-eval
  HELP = eval('(' + helpSrc + ')');
} catch (e) {
  console.error('Failed to eval help_strings.js:', e.message);
  process.exit(1);
}
const definedKeys = new Set(Object.keys(HELP));

// ─── 2. Walk files for data-help-key="..." references ────────────
function listFiles(dir) {
  const out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.isDirectory()) {
      if (['node_modules','dist','_archive','desktop/web-app','graphify-out',
           '.git','docker','tts-server','website','pilot','examples',
           'tests','test_data','a11y-audit','dev-tools','src',
           'my-video','sel_hub','stem_lab','Lesson JSONs','Phoneme library',
           'audio_banks','Letter Name audio','audio_input','audio_input2',
           'audio_input3','audio_input4','Feedback','Instructions List',
           'scripts'].includes(e.name)) continue;
      out.push(...listFiles(path.join(dir, e.name)));
    } else if (/_source\.jsx$/.test(e.name) || e.name === 'AlloFlowANTI.txt' || /_module\.js$/.test(e.name)) {
      out.push(path.join(dir, e.name));
    }
  }
  return out;
}
const files = listFiles(ROOT);

// Matches all three reference shapes:
//   JSX source:               data-help-key="foo"     data-help-key={'foo'}
//   Compiled React.createElement object literal:   "data-help-key": "foo"   'data-help-key': 'foo'
// The compiled form lives in _module.js files (Babel output of JSX sources)
// where the attribute name itself is wrapped in quotes as a JS object key.
// Missing this form caused 181 keys to be falsely flagged as dead in an
// earlier audit run.
const refRe = /['"]?data-help-key['"]?\s*[=:]\s*(?:\{?\s*['"]([a-z][\w-]*)['"]\s*\}?)/g;

// Ternary data-help-key expressions in JSX and compiled React.createElement output:
//   - view_header_source.jsx:      data-help-key={isTeacherMode ? "header_view_student" : "header_view_teacher"}
//   - view_simplified_source.jsx:  data-help-key={mode === 'add-glossary' ? 'simplified_add_term' : 'simplified_' + mode + '_mode'}
//   - games_source.jsx:            data-help-key={isInteractiveCard ? undefined : 'concept_sort_card_item'}
//   - walkthrough_copilot_source.jsx: 'data-help-key': hasModalShell ? undefined : 'wcop_panel'
const ternaryRe = /['"]?data-help-key['"]?\s*[=:]\s*\{?\s*[^?{}\n,;]+\?\s*([^:{}\n,;]+?)\s*:\s*([^}\n,;]+)/g;

// Components that forward a literal `helpKey` prop straight into `data-help-key`:
//   - view_sidebar_panels_source.jsx: <ResourceCustomInstructions helpKey="..." /> -> <div data-help-key={helpKey}>
//   - research_hub_educator_source.jsx: <Panel helpKey="..." /> -> <section data-help-key={props.helpKey || undefined}>
// Scoped to these forwarding components so unrelated metadata objects with a `helpKey` field are not misread.
const propJsxRe = /<(?:ResourceCustomInstructions|Panel)\b[^>]*?\bhelpKey\s*=\s*(?:\{\s*)?['"]([a-z][\w-]*)['"]/g;
const propCompiledRe = /React\.createElement\(\s*(?:ResourceCustomInstructions|Panel)\s*,\s*\{[^}]*?\bhelpKey\s*:\s*['"]([a-z][\w-]*)['"]/g;

// Finite runtime families: check every complete key, not a non-existent prefix.
// Unknown concatenations still fail as missing instead of silently escaping coverage.
const dynamicFamilies = {
  pdf_audit_view_mode_: ['single', 'batch', 'web'].map(mode => `pdf_audit_view_mode_${mode}_btn`),
  schoolrewards_step_: ['approval', 'project', 'code', 'portal', 'index', 'manifest', 'setup', 'deployed', 'connected', 'verified'].map(step => `schoolrewards_step_${step}`),
  adventure_permission_: ['allowCloudImageStorage', 'allowCustomInstructions', 'allowDifficultySwitch', 'allowLanguageSwitch', 'allowModeSwitch', 'allowVisualsToggle', 'lockAllSettings'].map(k => `adventure_permission_${k}`),
  adventure_setting_: ['art_style', 'difficulty', 'input_mode', 'language', 'protagonist_age', 'adventureChanceMode', 'adventureConsistentCharacters', 'adventureFluencyEnabled', 'adventureTypingPaceEnabled', 'isAdventureStoryMode', 'isSocialStoryMode', 'useLowQualityVisuals'].map(k => `adventure_setting_${k}`),
  dbq_mode_: ['standard', 'perspectives', 'search', 'links', 'custom'].map(mode => `dbq_mode_${mode}`),
  // view_simplified_source.jsx renderReadingModeButton():
  //   ['read', 'define', 'phonics', 'explain'] + teacherReadingModes ['add-glossary' (handled by ternary literal), 'revise']
  simplified_: ['read', 'define', 'phonics', 'explain', 'revise'].map(mode => `simplified_${mode}_mode`),
};

function expandTernaryBranch(rawBranch) {
  let b = rawBranch.trim();
  if (b.endsWith(')') && !b.includes('(')) b = b.slice(0, -1).trim();
  if (/^(?:undefined|void\s+0|null)$/.test(b)) return [];
  const lit = b.match(/^['"]([a-z][\w-]*)['"]$/);
  if (lit) return [lit[1]];
  const concat = b.match(/^['"]([a-z][\w-]*)['"]\s*\+/);
  if (concat) {
    return dynamicFamilies[concat[1]] ? dynamicFamilies[concat[1]] : [concat[1]];
  }
  return [];
}

const refsByKey = new Map();   // key -> { count, files: Set }
function recordRef(k, rel) {
  if (!refsByKey.has(k)) refsByKey.set(k, { count: 0, files: new Set() });
  const e = refsByKey.get(k);
  e.count++;
  e.files.add(rel);
}
for (const file of files) {
  let txt;
  try { txt = fs.readFileSync(file, 'utf8'); } catch (_) { continue; }
  const rel = path.relative(ROOT, file).replace(/\\/g, '/');
  let m;
  refRe.lastIndex = 0;
  while ((m = refRe.exec(txt))) {
    const keys = /^\s*\+/.test(txt.slice(refRe.lastIndex)) && dynamicFamilies[m[1]]
      ? dynamicFamilies[m[1]] : [m[1]];
    for (const k of keys) recordRef(k, rel);
  }
  ternaryRe.lastIndex = 0;
  while ((m = ternaryRe.exec(txt))) {
    for (const k of [...expandTernaryBranch(m[1]), ...expandTernaryBranch(m[2])]) recordRef(k, rel);
  }
  propJsxRe.lastIndex = 0;
  while ((m = propJsxRe.exec(txt))) recordRef(m[1], rel);
  propCompiledRe.lastIndex = 0;
  while ((m = propCompiledRe.exec(txt))) recordRef(m[1], rel);
}

const referencedKeys = new Set(refsByKey.keys());

// Missing: referenced but not defined
const missing = [...referencedKeys].filter(k => !definedKeys.has(k)).sort();
// Dead: defined but not referenced
const dead = [...definedKeys].filter(k => !referencedKeys.has(k)).sort();

// Summary
const lines = [];
lines.push('====================================================');
lines.push('  HELP MODE COVERAGE AUDIT');
lines.push('====================================================');
lines.push('');
lines.push(`Files scanned: ${files.length}`);
lines.push(`Defined help keys (help_strings.js): ${definedKeys.size}`);
lines.push(`Referenced help keys (data-help-key attrs): ${referencedKeys.size}`);
lines.push(`  - With definition: ${referencedKeys.size - missing.length}`);
lines.push(`  - MISSING definition: ${missing.length}`);
lines.push(`Dead entries (defined but never referenced): ${dead.length}`);
lines.push('');
lines.push('--- MISSING help strings (referenced, no definition) ---');
for (const k of missing) {
  const e = refsByKey.get(k);
  lines.push(`  ${k}  [${e.count}x in ${e.files.size} file(s)]`);
  for (const f of [...e.files].slice(0, 2)) lines.push(`     - ${f}`);
}
lines.push('');
lines.push('--- DEAD entries (defined but never used) ---');
for (const k of dead.slice(0, 80)) {
  lines.push(`  ${k}`);
}
if (dead.length > 80) lines.push(`  ... and ${dead.length - 80} more`);
lines.push('');
lines.push('--- Top sections of MISSING keys (by snake_case prefix) ---');
const sec = {};
for (const k of missing) {
  const p = k.split('_')[0];
  sec[p] = (sec[p] || 0) + 1;
}
for (const [s, n] of Object.entries(sec).sort((a,b) => b[1]-a[1])) {
  lines.push(`  ${n.toString().padStart(4,' ')}  ${s}`);
}

const reportPath = path.join(ROOT, 'a11y-audit', 'help_audit.txt');
try {
  if (!fs.existsSync(path.dirname(reportPath))) fs.mkdirSync(path.dirname(reportPath), { recursive: true });
  fs.writeFileSync(reportPath, lines.join('\n'));
  console.log(`Wrote ${path.relative(ROOT, reportPath)} — ${missing.length} missing, ${dead.length} dead`);
} catch (e) {
  // Fallback: write to repo root if a11y-audit/ isn't writable
  fs.writeFileSync(path.join(ROOT, 'help_audit.txt'), lines.join('\n'));
  console.log(`Wrote help_audit.txt — ${missing.length} missing, ${dead.length} dead`);
}

if (missing.length > 0) {
  console.error('\n❌ Missing help strings detected. Add entries to help_strings.js.');
  process.exit(1);
}
