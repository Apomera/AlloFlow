import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const AuditBuilder = require('../dev-tools/showcase-core/comprehensive_audit_builder.cjs');
const ReaderV10 = require('../dev-tools/showcase-core/reader_v10_injector.cjs');
const HumanQa = require('../dev-tools/showcase-core/human_qa_workbench.cjs');
const ToolsPack = require('../dev-tools/showcase-core/universal_tools_pack.cjs');
const PublishBridge = require('../dev-tools/publish_verified_showcase_docs.cjs');
const BundleExport = require('../desktop/mcp/remediation_bundle_export.cjs');

function makeTempDoc() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'alloflow-v10-test-'));
  const docDir = path.join(dir, 'remediated_documents', '01_sample_notice');
  fs.mkdirSync(docDir, { recursive: true });
  const sampleHtml = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'; object-src 'none'">
<title>Sample School Notice</title>
</head>
<body>
<nav class="skip-nav"><a class="skip-link" href="#main-content">Skip to content</a></nav>
<main id="main-content">
  <h1>Sample School Notice 2026–2027</h1>
  <p>Portland Public Schools families are invited to review the annual calendar, emergency closing notices, nutrition guidelines, and bus schedule ahead of the new academic year. Translated copies and accessible formats are available upon request from the multilingual and multicultural family welcome center.</p>
  <h2>Key Dates</h2>
  <table><caption>Academic Dates</caption><thead><tr><th scope="col">Event</th><th scope="col">Date</th></tr></thead><tbody><tr><td>First Day</td><td>September 2, 2026</td></tr></tbody></table>
  <figure><img src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw==" alt="Source visual 1 extracted from document (draft — human alt-text review required)"></figure>
</main>
</body>
</html>`;
  fs.writeFileSync(path.join(docDir, '03_ACCESSIBLE_WEB_VERSION.html'), sampleHtml, 'utf8');
  fs.writeFileSync(path.join(docDir, '04_HUMAN_REVIEW_COPY_UNSIGNED.html'), sampleHtml, 'utf8');
  return { root: dir, docDir, sampleHtml };
}

describe('AlloFlow Showcase v10 Core Engine', () => {
  it('builds comprehensive qualitative audit report + canonical 03_VALIDATION_SUMMARY.json with zero JS in audit HTML', () => {
    const { root, docDir } = makeTempDoc();
    try {
      const res = AuditBuilder.buildDocComprehensiveAudit(docDir, { orgName: 'Test District' });
      expect(res.auditUpdated).toBe(true);
      expect(res.draftAltImages).toBe(1);
      expect(res.tables).toBe(1);
      expect(res.estimatedHumanQaMinutes).toBeGreaterThanOrEqual(7);

      const auditHtml = fs.readFileSync(path.join(docDir, '05_ACCESSIBILITY_CHECK_REPORT.html'), 'utf8');
      expect(auditHtml).toContain('Qualitative Analysis: Spotted Risks');
      expect(auditHtml).toContain('draft placeholder alt text');
      expect(auditHtml).not.toMatch(/<script\b/i);
      expect(auditHtml).not.toMatch(/\bonclick\s*=/i);

      const valJson = JSON.parse(fs.readFileSync(path.join(docDir, '03_VALIDATION_SUMMARY.json'), 'utf8'));
      expect(valJson.schema).toBe('alloflow.validation_summary.v2');
      expect(valJson.complianceClaim).toBe(false);
      expect(valJson.remediatedHtmlSha256).toMatch(/^[a-f0-9]{64}$/);
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
  });

  it('injects UDL Reading Tools bar and zero-egress local Read-Aloud karaoke fallback idempotently', () => {
    const { root, docDir } = makeTempDoc();
    try {
      const r1 = ReaderV10.upgradeDocReaderExperience(docDir);
      expect(r1.changed).toBe(true);
      expect(r1.audioMode).toBe('speech-fallback');
      const html = fs.readFileSync(path.join(docDir, '03_ACCESSIBLE_WEB_VERSION.html'), 'utf8');
      expect(html).toContain('data-allo-udl-bar="1"');
      expect(html).toContain('data-allo-v10-speech="1"');
      expect(html).toContain('Device Read-Aloud (Browser Voice — Studio Audio Not Yet Generated)');
      expect(html).toContain("connect-src 'none'");

      // Idempotent second call
      const r2 = ReaderV10.upgradeDocReaderExperience(docDir);
      expect(r2.changed).toBe(false);
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
  });

  it('wires recorded MP3 player when .mp3 exists without .vtt, removes browser SpeechSynthesis, and prefers Gemini over Piper', () => {
    const { root, docDir } = makeTempDoc();
    try {
      // Step 1: start with browser SpeechSynthesis fallback (no MP3 yet)
      const r0 = ReaderV10.upgradeDocReaderExperience(docDir);
      expect(r0.audioMode).toBe('speech-fallback');
      expect(fs.readFileSync(path.join(docDir, '03_ACCESSIBLE_WEB_VERSION.html'), 'utf8')).toContain('data-allo-v10-speech="1"');

      // Step 2: add Piper MP3 without VTT -> must replace browser fallback with recorded <audio controls> player
      fs.writeFileSync(path.join(docDir, '10_FULL_AUDIO_PIPER_TTS.mp3'), Buffer.from('ID3-fake-piper'));
      const r1 = ReaderV10.upgradeDocReaderExperience(docDir);
      expect(r1.changed).toBe(true);
      expect(r1.audioMode).toBe('recorded-mp3-player');
      expect(r1.mp3File).toBe('10_FULL_AUDIO_PIPER_TTS.mp3');
      const htmlPiper = fs.readFileSync(path.join(docDir, '03_ACCESSIBLE_WEB_VERSION.html'), 'utf8');
      expect(htmlPiper).toContain('data-allo-recorded-audio="1"');
      expect(htmlPiper).toContain('Piper Neural TTS');
      expect(htmlPiper).toContain('src="10_FULL_AUDIO_PIPER_TTS.mp3"');
      expect(htmlPiper).toContain("media-src 'self' file: data: blob:");
      expect(htmlPiper).not.toContain('data-allo-v10-speech="1"');
      expect(htmlPiper).not.toMatch(/\bonclick\s*=/i);

      // Idempotent second pass with Piper MP3 only
      const r1b = ReaderV10.upgradeDocReaderExperience(docDir);
      expect(r1b.changed).toBe(false);

      // Step 3: add Gemini 3.8 MP3 + VTT alongside Piper -> must prefer Gemini over Piper and upgrade to synced WebVTT karaoke
      fs.writeFileSync(path.join(docDir, '06_AUDIO_GEMINI38_EN.mp3'), Buffer.from('ID3-fake-gemini'));
      fs.writeFileSync(path.join(docDir, '06_AUDIO_GEMINI38_EN.vtt'), 'WEBVTT\n\n00:00:00.000 --> 00:00:03.000\nSample School Notice 2026–2027\n', 'utf8');
      expect(ReaderV10.pickPreferredMp3(['10_FULL_AUDIO_PIPER_TTS.mp3', '06_AUDIO_GEMINI38_EN.mp3', '06_AUDIO_PHONON_EN.mp3'])).toBe('06_AUDIO_GEMINI38_EN.mp3');
      expect(ReaderV10.pickPreferredMp3(['10_FULL_AUDIO_PIPER_TTS.mp3', '06_AUDIO_PHONON_EN.mp3'])).toBe('06_AUDIO_PHONON_EN.mp3');
      expect(ReaderV10.inferAudioEngineLabel('06_AUDIO_PHONON_EN.mp3')).toBe('Wren Fast Neural TTS');
      expect(ReaderV10.inferAudioEngineLabel('06_AUDIO_PHONON_HADLEY_EN.mp3')).toBe('Hadley Fast Neural TTS');
      expect(ReaderV10.inferAudioEngineLabel('06_AUDIO_HEART_EN.mp3')).toBe('Heart Fast Neural TTS');
      expect(ReaderV10.pickPreferredMp3(['10_FULL_AUDIO_PIPER_TTS.mp3', '06_AUDIO_KOKORO_EN.mp3'])).toBe('06_AUDIO_KOKORO_EN.mp3');

      const r2 = ReaderV10.upgradeDocReaderExperience(docDir);
      expect(r2.changed).toBe(true);
      expect(r2.audioMode).toBe('synced-mp3-karaoke');
      expect(r2.mp3File).toBe('06_AUDIO_GEMINI38_EN.mp3');
      const htmlGemini = fs.readFileSync(path.join(docDir, '03_ACCESSIBLE_WEB_VERSION.html'), 'utf8');
      expect(htmlGemini).toContain('data-allo-karaoke="1"');
      expect(htmlGemini).toContain('Gemini 3.8 Flash TTS');
      expect(htmlGemini).toContain('06_AUDIO_GEMINI38_EN.mp3');
      expect(htmlGemini).not.toContain('data-allo-recorded-audio="1"');
      expect(htmlGemini).not.toContain('data-allo-v10-speech="1"');
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
  });

  it('upgrades Human Review Workbench with 6-point SHA-256 attestation panel and enforces fail-closed IT publish bridge', () => {
    const { root, docDir } = makeTempDoc();
    try {
      const wb = HumanQa.upgradeHumanQaWorkbench(docDir);
      expect(wb.changed).toBe(true);
      const wbHtml = fs.readFileSync(path.join(docDir, '04_HUMAN_REVIEW_COPY_UNSIGNED.html'), 'utf8');
      expect(wbHtml).toContain('data-allo-v10-qa-workbench="1"');
      expect(wbHtml).toContain('Export Signed QA Attestation');

      // Test 1-click IT publish bridge: rejects unapproved/incomplete, approves complete 6/6 attestation
      const signoffsDir = path.join(root, 'signoffs');
      const outDir = path.join(root, 'it_bundle');
      fs.mkdirSync(signoffsDir, { recursive: true });
      fs.writeFileSync(path.join(signoffsDir, 'bad.json'), JSON.stringify({
        schema: 'alloflow.human_qa_attestation.v1',
        slug: '01_sample_notice',
        decision: 'IN_REVIEW',
        reviewerName: 'Pat',
        checkedCount: 3,
        totalChecks: 6,
      }));
      fs.writeFileSync(path.join(signoffsDir, 'good.json'), JSON.stringify({
        schema: 'alloflow.human_qa_attestation.v1',
        slug: '01_sample_notice',
        title: 'Sample School Notice 2026–2027',
        decision: 'APPROVED_FOR_PUBLISH',
        reviewerName: 'Jordan Lee',
        reviewerRole: 'at_specialist',
        assistiveTech: 'NVDA 2026 + Chrome',
        checkedCount: 6,
        totalChecks: 6,
        documentContentDigest: 'abc123',
      }));
      const pub = PublishBridge.publishVerifiedBundle({ showcaseDir: root, signoffsDir, outDir });
      expect(pub.approvedCount).toBe(1);
      expect(pub.rejectedCount).toBe(1);
      const cmsReady = fs.readFileSync(path.join(outDir, 'approved_docs', '01_sample_notice', '01_sample_notice_cms_ready.html'), 'utf8');
      expect(cmsReady).toContain('Sample School Notice 2026–2027');
      expect(cmsReady).not.toContain('Pre-Publish CMS Drop-In Draft');
      expect(fs.existsSync(path.join(outDir, 'IT_CMS_UPLOAD_MANIFEST.csv'))).toBe(true);
      expect(fs.existsSync(path.join(outDir, 'SHA256SUMS.txt'))).toBe(true);
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
  });

  it('generates universal tools/ pack and MCP bundle exporter emits v10 audit_report + cms_dropin cleanly', async () => {
    const { root, docDir, sampleHtml } = makeTempDoc();
    try {
      const aud = AuditBuilder.buildDocComprehensiveAudit(docDir, { orgName: 'Test District' });
      const tp = ToolsPack.buildUniversalToolsPack(root, [{ ...aud, slug: '01_sample_notice', sub: 'remediated_documents', webFile: '03_ACCESSIBLE_WEB_VERSION.html' }], { skipXray: true });
      expect(tp.cmsDropinCount).toBe(1);
      expect(fs.existsSync(path.join(root, 'tools', 'TITLE_II_EVIDENCE_BINDER.html'))).toBe(true);
      expect(fs.existsSync(path.join(root, 'tools', 'HUMAN_ACTION_QUEUE.html'))).toBe(true);
      expect(fs.existsSync(path.join(root, 'tools', 'NATIVE_HTML_CMS_DROPIN_PACK', 'index.html'))).toBe(true);

      // Verify desktop/mcp/remediation_bundle_export.cjs v10 hooks
      const mcpOut = path.join(root, 'mcp_out');
      fs.mkdirSync(mcpOut, { recursive: true });
      const bundle = await BundleExport.exportAccessibleBundle({
        htmlPath: path.join(docDir, '03_ACCESSIBLE_WEB_VERSION.html'),
        outputDir: mcpOut,
        stem: 'mcp_sample',
        title: 'MCP Sample Doc',
        formats: ['html', 'cms_dropin', 'review_copy', 'audit_report'],
        includeUdlReaderBar: true,
        includeReadAloudFallback: true,
        includeV10QaWorkbench: true,
        orgName: 'MCP Test Org',
      });
      const arts = bundle.manifest.artifacts;
      expect(arts.html.udlReaderBar).toBe(true);
      expect(arts.html.readAloudFallback).toBe(true);
      expect(arts.cms_dropin.zeroJs).toBe(true);
      expect(arts.review_copy.v10QaWorkbench).toBe(true);
      expect(arts.audit_report.gateStatus).toBeTruthy();

      // Verify Jan 1 desktop/mcp fixes: file:// media CSP, stale-hash exclusion, no duplicate Kokoro bar, MP3-over-SpeechSynthesis in bundle exporter
      const UdlBar = require('../desktop/mcp/remediation_udl_reader_bar.cjs');
      const withKaraoke = UdlBar.injectSyncedReadAlongPlayer(
        sampleHtml.replace('</main>', '<section data-allo-audio-bar="1"><p>Local Kokoro TTS</p><audio src="old.mp3"></audio><a href="doc.brf">Braille BRF</a></section></main>'),
        { audioSrc: '06_AUDIO_PHONON_EN.mp3', cues: [{ start: 0, end: 3, text: 'Sample' }], label: 'Listen (EN · Wren Fast Neural TTS)' }
      );
      expect(withKaraoke).toContain("media-src 'self' file: data: blob:");
      expect(withKaraoke).not.toContain('<details class="allo-seek-other"');
      expect(withKaraoke).not.toContain('Local Kokoro TTS');
      expect(withKaraoke).toContain('doc.brf');
      const fpBase = UdlBar.computeHtmlProseFingerprint(sampleHtml);
      const fpWithAudioChrome = UdlBar.computeHtmlProseFingerprint(
        sampleHtml.replace('</main>', '<section data-allo-recorded-audio="1"><p>Audio UI chrome</p></section><div data-allo-webform-link="1">Fill form</div></main>')
      );
      expect(fpWithAudioChrome).toBe(fpBase);

      const mcpOutMp3 = path.join(root, 'mcp_out_mp3');
      fs.mkdirSync(mcpOutMp3, { recursive: true });
      fs.writeFileSync(path.join(mcpOutMp3, '06_AUDIO_PHONON_EN.mp3'), Buffer.from('ID3-fake-wren'));
      const bundleMp3 = await BundleExport.exportAccessibleBundle({
        htmlPath: path.join(docDir, '03_ACCESSIBLE_WEB_VERSION.html'),
        outputDir: mcpOutMp3,
        stem: 'mcp_mp3_doc',
        title: 'MCP MP3 Doc',
        formats: ['html'],
        includeUdlReaderBar: true,
        includeReadAloudFallback: true,
      });
      expect(bundleMp3.manifest.artifacts.html.audioMode).toBe('recorded-mp3-player');
      const exportedMp3Html = fs.readFileSync(bundleMp3.manifest.artifacts.html.path, 'utf8');
      expect(exportedMp3Html).toContain('data-allo-recorded-audio="1"');
      expect(exportedMp3Html).toContain('Wren Fast Neural TTS');
      expect(exportedMp3Html).not.toContain('data-allo-v10-speech="1"');
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
  });
});
