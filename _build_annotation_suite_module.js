#!/usr/bin/env node
/**
 * Build annotation_suite_module.js — compiles annotation_suite_source.jsx
 * with esbuild (JSX → React.createElement). Mirrors the phase_k_helpers
 * build pattern. Phase 2 ships the extracted Sticker overlay; future
 * phases extend in the source file without changing this script.
 */
const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const esbuild = require('esbuild');
const writeGeneratedAtomic = require('./dev-tools/write_generated_atomic.cjs');

const ROOT = __dirname;
const SOURCE = path.join(ROOT, 'annotation_suite_source.jsx');
const INQUIRY_BRIDGE = path.join(ROOT, 'annotation_inquiry_bridge.js');
const OUTPUT = path.join(ROOT, 'annotation_suite_module.js');
const DEPLOY_OUT = path.join(ROOT, 'desktop/web-app', 'public', 'annotation_suite_module.js');

for (const requiredFile of [SOURCE, INQUIRY_BRIDGE]) {
  if (!fs.existsSync(requiredFile)) {
    console.error('Source not found:', requiredFile);
    process.exit(1);
  }
}

const source = fs.readFileSync(INQUIRY_BRIDGE, 'utf-8') + '\n' + fs.readFileSync(SOURCE, 'utf-8');

const entry = `
/* global React */
${source}
`;

let compiled = '';
try {
  console.log('Compiling annotation_suite_source.jsx with esbuild...');
  const res = esbuild.transformSync(entry, {
    loader: 'jsx',
    format: 'esm',
    jsx: 'transform',
    jsxFactory: 'React.createElement',
    jsxFragment: 'React.Fragment',
    target: 'es2020',
  });
  compiled = res.code
    .replace(/\/\*.*global.*\*\/\n/g, '')
    .replace(/\nexport default (require_[A-Za-z0-9_]+)\(\);?\s*$/, '\n$1();')
    .trim();
} catch (e) {
  console.error('esbuild compilation failed:', e && e.message ? e.message : e);
  process.exit(1);
}

const outputCode = `(function() {
'use strict';
if (typeof window === 'undefined') return;
if (window.AlloModules && window.AlloModules.AnnotationSuiteModule) { console.log('[CDN] AnnotationSuiteModule already loaded, skipping'); return; }
${compiled}
window.AlloModules = window.AlloModules || {};
window.AlloModules.AnnotationSuiteModule = true;
console.log('[AnnotationSuite] Toolbar + Overlay + helpers registered');
})();
`;

if (process.argv.includes('--check')) {
  const normalize = s => String(s).replace(/\r\n/g, '\n');
  const mismatches = [OUTPUT, DEPLOY_OUT].filter(p => !fs.existsSync(p) || normalize(fs.readFileSync(p, 'utf8')) !== normalize(outputCode));
  if (mismatches.length) {
    console.error('[AnnotationSuite] Drift detected in:', mismatches.join(', '));
    process.exit(1);
  }
  console.log('[AnnotationSuite] Up to date (' + outputCode.split('\n').length + ' lines)');
  process.exit(0);
}

writeGeneratedAtomic(OUTPUT, outputCode);
try {
  if (!fs.existsSync(path.dirname(DEPLOY_OUT))) fs.mkdirSync(path.dirname(DEPLOY_OUT), { recursive: true });
  writeGeneratedAtomic(DEPLOY_OUT, outputCode);
} catch (e) { console.warn('Sync failed:', e.message); }

try {
  execSync('node -c "' + OUTPUT + '"', { stdio: 'pipe' });
} catch (e) {
  console.error('[AnnotationSuite] Syntax check failed:');
  console.error((e.stderr && e.stderr.toString()) || e.message);
  process.exit(1);
}

console.log('[AnnotationSuite] Built ' + OUTPUT + ' (' + outputCode.split('\n').length + ' lines)');
