/**
 * Wave 36 Track 3: Decision Model Calibration Backtester & 1-Command Setup Doctor tests.
 * Zero Chromium launches, zero network calls, zero secret leaks.
 */
import { describe, it, expect } from 'vitest';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const Calibrator = require('../dev-tools/calibrate_decision_model.cjs');
const Doctor = require('../dev-tools/alloflow_doctor.cjs');

const CALIBRATE_CLI = path.resolve(__dirname, '../dev-tools/calibrate_decision_model.cjs');
const DOCTOR_CLI = path.resolve(__dirname, '../dev-tools/alloflow_doctor.cjs');

describe('Wave 36: calibrate_decision_model.cjs', () => {
  it('computes exact Brier Score, ECE, and bin reliability tables', () => {
    const perfect = [
      { probability: 1.0, label: 1 },
      { probability: 0.0, label: 0 },
    ];
    expect(Calibrator.computeBrierScore(perfect)).toBe(0);
    expect(Calibrator.computeECE(perfect, 10).ece).toBe(0);

    const worst = [
      { probability: 1.0, label: 0 },
      { probability: 0.0, label: 1 },
    ];
    expect(Calibrator.computeBrierScore(worst)).toBe(1);
    expect(Calibrator.computeECE(worst, 10).ece).toBe(1);

    // 4 predictions: 0.8 (y=1), 0.8 (y=0) -> bin [0.8,0.9] avgConf=0.8, avgAcc=0.5, gap=0.3
    //                0.2 (y=0), 0.2 (y=0) -> bin [0.2,0.3] avgConf=0.2, avgAcc=0.0, gap=0.2
    // Brier = ((0.2)^2 + (0.8)^2 + (0.2)^2 + (0.2)^2)/4 = (0.04+0.64+0.04+0.04)/4 = 0.19
    // ECE = 0.5*0.3 + 0.5*0.2 = 0.25
    const mixed = [
      { probability: 0.8, label: 1 },
      { probability: 0.8, label: 0 },
      { probability: 0.2, label: 0 },
      { probability: 0.2, label: 0 },
    ];
    expect(Calibrator.computeBrierScore(mixed)).toBe(0.19);
    expect(Calibrator.computeECE(mixed, 10).ece).toBe(0.25);
    expect(Calibrator.computeBrierScore([])).toBeNull();
    expect(Calibrator.computeECE([]).ece).toBeNull();
  });

  it('recommends valid 3-zone confidence thresholds and falls back conservatively on small samples', () => {
    const small = Calibrator.recommendThresholds([{ probability: 0.9, label: 1 }]);
    expect(small.basis).toBe('conservative_default_insufficient_samples');
    expect(small.lowThreshold).toBeLessThan(small.highThreshold);

    const sample = [
      { probability: 0.95, label: 1 },
      { probability: 0.92, label: 1 },
      { probability: 0.88, label: 1 },
      { probability: 0.60, label: 1 },
      { probability: 0.50, label: 0 },
      { probability: 0.12, label: 0 },
      { probability: 0.08, label: 0 },
      { probability: 0.05, label: 0 },
    ];
    const rec = Calibrator.recommendThresholds(sample, 0.90);
    expect(rec.lowThreshold).toBeGreaterThan(0);
    expect(rec.lowThreshold).toBeLessThan(rec.highThreshold);
    expect(rec.highThreshold).toBeLessThanOrEqual(1);
    expect(rec.acceptZoneCount + rec.rejectZoneCount + rec.reviewZoneCount).toBe(sample.length);
    expect(rec.basis).toBe('empirical_backtest');
  });

  it('runs real offline calibration backtest on the blind 25-PDF benchmark (CLI EXIT 0, zero egress)', () => {
    const stdout = execFileSync(process.execPath, [CALIBRATE_CLI, '--json'], {
      encoding: 'utf8',
      shell: false,
    });
    const report = JSON.parse(stdout);
    expect(report.schema).toBe('alloflow.decision_calibration_backtest.v1');
    expect(report.totalDocs).toBe(25);
    expect(report.providersUsed).toEqual(['offline_heuristic']);
    expect(report.externalEgressAttempted).toBe(false);
    expect(report.complianceClaim).toBe(false);
    expect(report.metrics.needsRescue.brierScore).toBeGreaterThanOrEqual(0);
    expect(report.metrics.needsRescue.brierScore).toBeLessThanOrEqual(1);
    expect(report.metrics.needsRescue.ece).toBeGreaterThanOrEqual(0);
    expect(report.metrics.needsRescue.ece).toBeLessThanOrEqual(1);
    expect(report.perDocument).toHaveLength(25);

    const md = execFileSync(process.execPath, [CALIBRATE_CLI, '--markdown'], {
      encoding: 'utf8',
      shell: false,
    });
    expect(md).toContain('# Decision Model Calibration Backtest');
    expect(md).toContain('`needsRescue`');
  });
});

describe('Wave 36: alloflow_doctor.cjs', () => {
  it('verifies live .mcpb SHA-256 and never leaks API keys or secrets from env', () => {
    const canaryGemini = 'CANARY_GEMINI_SECRET_991122';
    const canaryOpenai = 'CANARY_OPENAI_SECRET_334455';
    const canaryAnthropic = 'CANARY_ANTHROPIC_SECRET_667788';
    const childEnv = {
      ...process.env,
      GEMINI_API_KEY: canaryGemini,
      OPENAI_API_KEY: canaryOpenai,
      ANTHROPIC_API_KEY: canaryAnthropic,
    };

    const stdout = execFileSync(process.execPath, [DOCTOR_CLI, '--json'], {
      encoding: 'utf8',
      env: childEnv,
      shell: false,
    });
    expect(stdout).not.toContain(canaryGemini);
    expect(stdout).not.toContain(canaryOpenai);
    expect(stdout).not.toContain(canaryAnthropic);

    const report = JSON.parse(stdout);
    expect(report.schema).toBe('alloflow.doctor.v1');
    expect(report.secretsPrinted).toBe(false);
    const byId = Object.fromEntries(report.checks.map((c) => [c.id, c]));
    expect(byId.node_version.status).toBe('pass');
    expect(byId.verapdf_jar.status).toBe('pass');
    expect(byId.epubcheck_jar.status).toBe('pass');
    expect(byId.mcpb_artifact_sha256.status).toBe('pass');
    expect(byId.remote_mcp_runner_manifest.status).toBe('pass');
    expect(byId.tesseract_ocr).toBeDefined();
    expect(byId.python_pdf_libs).toBeDefined();
  });

  it('formats actionable Fix lines for failed or warned checks', () => {
    const formatted = Doctor.formatDoctorReport({
      overallStatus: 'fail',
      counts: { pass: 1, warn: 1, fail: 1, total: 3 },
      checks: [
        { id: 'node_version', label: 'Node.js', status: 'pass', detail: 'v24.0.0' },
        { id: 'tesseract_ocr', label: 'Tesseract', status: 'warn', detail: 'missing', fix: 'winget install UB-Mannheim.TesseractOCR' },
        { id: 'java', label: 'Java', status: 'fail', detail: 'missing', fix: 'winget install EclipseAdoptium.Temurin.21.JDK' },
      ],
    });
    expect(formatted).toContain('[PASS] Node.js');
    expect(formatted).toContain('[WARN] Tesseract');
    expect(formatted).toContain('[FAIL] Java');
    expect(formatted).toContain('Fix: winget install EclipseAdoptium.Temurin.21.JDK');
  });
});
