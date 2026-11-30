#!/usr/bin/env node
// run_script_chain.cjs — run EVERY check of an `a && b && c` npm script and report them all.
//
// WHY: an `&&` chain stops at its first failure, so one red check hides every check after it.
// On 2026-11-29 verify:gate had been red for five weeks at check 7 of 48 (a translation
// ratchet); nobody could see that 12 more checks were red behind it, or that the crash checks
// at positions 45-47 had not run in CI at all. This runner keeps going and prints one line per
// check plus the tail of each failure.
//
//   node dev-tools/run_script_chain.cjs verify:gate:backlog
//   node dev-tools/run_script_chain.cjs verify:gate:backlog --package=<path/to/package.json>
//
// The list of checks stays in package.json (one place); this file only changes how it is run.
// Exit 0 when every check passes, 1 when any fails, 2 on a usage error.
'use strict';
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const args = process.argv.slice(2);
const name = args.find((a) => !a.startsWith('--'));
const packageArg = args.find((a) => a.startsWith('--package='));
const packagePath = packageArg ? path.resolve(packageArg.slice(10)) : path.resolve(__dirname, '..', 'package.json');
const TAIL_LINES = 25;

function splitChain(script) {
  return String(script).split(' && ').map((part) => part.trim()).filter(Boolean);
}

function run() {
  if (!name) { console.error('usage: node dev-tools/run_script_chain.cjs <npm-script-name> [--package=<path>]'); return 2; }
  let scripts;
  try { scripts = JSON.parse(fs.readFileSync(packagePath, 'utf8')).scripts || {}; }
  catch (error) { console.error('Could not read ' + packagePath + ': ' + error.message); return 2; }
  if (typeof scripts[name] !== 'string') { console.error('No npm script named ' + name + ' in ' + packagePath); return 2; }
  const parts = splitChain(scripts[name]);
  const cwd = path.dirname(packagePath);
  const failed = [];
  console.log(name + ': ' + parts.length + ' check(s), every one runs');
  parts.forEach((command, index) => {
    const started = Date.now();
    const result = spawnSync(command, { cwd, shell: true, encoding: 'utf8', maxBuffer: 256 * 1024 * 1024, env: process.env });
    const seconds = Math.round((Date.now() - started) / 1000);
    const ok = result.status === 0;
    console.log((ok ? 'ok   ' : 'FAIL ') + String(seconds).padStart(4) + 's  [' + (index + 1) + '/' + parts.length + '] ' + command);
    if (ok) return;
    failed.push(command);
    const text = String(result.stdout || '') + '\n' + String(result.stderr || '') + (result.error ? '\n' + result.error.message : '');
    const lines = text.split(/\r?\n/).filter((line) => line.trim() && !/^\s+at /.test(line));
    for (const line of lines.slice(-TAIL_LINES)) console.log('        ' + (line.length > 300 ? line.slice(0, 300) + ' …' : line));
  });
  console.log('');
  console.log(name + ': ' + (parts.length - failed.length) + ' passed, ' + failed.length + ' failed of ' + parts.length);
  for (const command of failed) console.log('  FAIL ' + command);
  return failed.length ? 1 : 0;
}

module.exports = { splitChain };
if (require.main === module) process.exitCode = run();
