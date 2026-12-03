#!/usr/bin/env node
const fs = require('fs');
const path = require('path');
const babel = require('@babel/core');
const writeGeneratedAtomic = require('./dev-tools/write_generated_atomic.cjs');
const ROOT = __dirname;
const SOURCE = path.join(ROOT, 'shared_activity_source.jsx');
const OUTPUT = path.join(ROOT, 'shared_activity_module.js');
const PUBLIC = path.join(ROOT, 'desktop/web-app/public/shared_activity_module.js');
function buildSharedActivityModule(source) {
  const compiled = babel.transformSync(source, { plugins: ['@babel/plugin-transform-react-jsx'], configFile: false, babelrc: false }).code;
  return `(function() {\n'use strict';\nif (typeof window === 'undefined') return;\nif (window.AlloModules && window.AlloModules.SharedActivity) { console.log('[CDN] SharedActivity already loaded, skipping'); return; }\nvar React = window.React;\nvar _alloMailboxCallWithRetry = function() {\n  var call = window.__alloSharedActivityMailboxCallWithRetry;\n  if (typeof call !== 'function') return Promise.reject(new Error('Shared activity mailbox transport is not ready'));\n  return call.apply(window, arguments);\n};\n${compiled}\nconsole.log('[CDN] SharedActivity loaded');\n})();\n`;
}
module.exports = { buildSharedActivityModule };
if (require.main === module) {
  if (!fs.existsSync(SOURCE)) { console.error('Source not found:', SOURCE); process.exit(1); }
  const output = buildSharedActivityModule(fs.readFileSync(SOURCE, 'utf8'));
  if (process.argv.includes('--check')) {
    const normalize = s => String(s).replace(/\r\n/g, '\n');
    const mismatches = [OUTPUT, PUBLIC].filter(p => !fs.existsSync(p) || normalize(fs.readFileSync(p, 'utf8')) !== normalize(output));
    if (mismatches.length) {
      console.error('SharedActivity module drift detected in:', mismatches.join(', '));
      process.exit(1);
    }
    console.log('SharedActivity module is up to date (' + Buffer.byteLength(output) + ' bytes)');
    process.exit(0);
  }
  writeGeneratedAtomic(OUTPUT, output);
  fs.mkdirSync(path.dirname(PUBLIC), { recursive: true });
  writeGeneratedAtomic(PUBLIC, output);
  console.log('Built shared_activity_module.js and public mirror (' + Buffer.byteLength(output) + ' bytes)');
}
