#!/usr/bin/env node
'use strict';
// Dedicated fail-closed runner for non-remediation app readiness suites
// (K-5, teacher dashboard, history/restore, storage/encryption, workspace theme).
// Separated from remediation_validation.json so remediation CI hashes & runs stay
// strictly scoped to document remediation without reducing total CI coverage.
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { randomUUID } = require('node:crypto');
const ROOT = path.resolve(__dirname, '..');
const manifest = require('./app_readiness_validation.json');
const { summarizeUnit } = require('./remediation_validation.cjs');
const relative = name => path.relative(ROOT, path.resolve(ROOT, name)).replace(/\\/g, '/');

function validateAppReadinessManifest(selection = manifest) {
  const files = selection && selection.unit;
  if (!Array.isArray(files) || !files.length || new Set(files).size !== files.length) {
    throw new Error('Invalid app-readiness unit suite selection');
  }
  for (const file of files) {
    if (relative(file) !== file || !file.startsWith('tests/') || !file.endsWith('.test.js') || !fs.existsSync(path.join(ROOT, file))) {
      throw new Error('Missing or invalid app-readiness suite: ' + file);
    }
  }
  return files;
}

function runAppReadiness(options = {}) {
  const files = validateAppReadinessManifest(options.manifest || manifest);
  const reportDir = path.resolve(ROOT, options.reportDir || 'test-results/app-readiness-validation');
  fs.mkdirSync(reportDir, { recursive: true });
  const unitReportPath = path.join(reportDir, 'vitest-' + randomUUID() + '.json');
  const vitestCli = path.join(ROOT, 'node_modules', 'vitest', 'vitest.mjs');
  const args = [vitestCli, 'run', ...files, '--maxWorkers=1', '--reporter=default', '--reporter=json', '--outputFile=' + unitReportPath];
  const res = spawnSync(process.execPath, args, { cwd: ROOT, stdio: 'inherit', env: process.env });
  if (res.error) throw res.error;
  if (!fs.existsSync(unitReportPath)) {
    throw new Error('App readiness validation produced no JSON report (exit ' + res.status + ')');
  }
  const report = JSON.parse(fs.readFileSync(unitReportPath, 'utf8'));
  const summary = summarizeUnit(report, files);
  if (res.status !== 0) {
    throw new Error('App readiness validation exited with status ' + res.status);
  }
  return summary;
}

if (require.main === module) {
  const args = process.argv.slice(2);
  if (args.includes('--list')) {
    const files = validateAppReadinessManifest();
    console.log(JSON.stringify({ unitCount: files.length, unit: files }, null, 2));
    process.exit(0);
  }
  const summary = runAppReadiness();
  console.log('[verify:app-readiness] PASS: ' + summary.files + ' suites, ' + summary.passed + ' tests passed.');
}

module.exports = { manifest, validateAppReadinessManifest, runAppReadiness };
