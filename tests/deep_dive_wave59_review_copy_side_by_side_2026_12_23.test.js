import { describe, it, expect } from 'vitest';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const Sbs = require('../desktop/mcp/review_copy_side_by_side.cjs');
const ReaderBar = require('../desktop/mcp/remediation_udl_reader_bar.cjs');
const TelemetryAgg = require('../dev-tools/aggregate_review_telemetry.cjs');

describe('Universal Editable + Side-by-Side Original PDF Review Copy (Wave 59)', () => {
  it('injects Edit & Sign toolbar, Structure & Tag-Tree editor, Side-by-Side PDF toggle, and clean frame-src CSP into a plain unsigned copy', () => {
    const plain = `<!DOCTYPE html><html lang="en"><head><meta http-equiv="Content-Security-Policy" content="default-src; img-src 'self' data:;'none';"><title>Budget Memo</title></head><body><a class="skip-link" href="#main">Skip</a><main id="main"><h1>Budget Memo</h1><p>Original text.</p></main></body></html>`;
    const res = Sbs.upgradeUnsignedReviewCopyHtml(plain, {
      originalPdfHref: '01_ORIGINAL_budget.pdf',
      baseName: 'budget_memo',
    });

    expect(res.changed).toBe(true);
    expect(res.addedEditSignBar).toBe(true);
    expect(res.hasSideBySidePdf).toBe(true);
    expect(res.html).toContain('id="allo-review-bar"');
    expect(res.html).toContain('REVIEW &amp; EDIT WORKBENCH');
    expect(res.html).not.toContain('DO NOT SHARE WITH STUDENTS');
    expect(res.html).toContain('id="allo-rv-edit-btn"');
    expect(res.html).toContain('id="allo-rv-xray-btn"');
    expect(res.html).toContain('id="allo-rv-struct-btn"');
    expect(res.html).toContain('id="allo-rv-diff-btn"');
    expect(res.html).toContain('allo_tts_flags::');
    expect(res.html).toContain('data-allo-struct-edits=');
    expect(res.html).toContain('alloflow.human_review_telemetry.v1');
    expect(res.html).toContain('allo-struct-dock');
    expect(res.html).toContain('allo-xray-layer');
    expect(res.html).toContain('Mark as Artifact');
    expect(res.html).toContain('Row 1 → TH (col)');
    expect(res.html).toContain('allo-sd-undo');
    expect(res.html).toContain('id="allo-rv-save-btn"');
    expect(res.html).toContain('id="allo-rv-sbs-btn"');
    expect(res.html).toContain("hs==='#split'");
    expect(res.html).toContain('01_ORIGINAL_budget.pdf');
    expect(res.html).toContain("frame-src 'self'");
    expect(res.html).not.toContain("default-src; img-src");
  });

  it('hoists #allo-review-bar out of <nav class="skip-nav"> so sticky review bar & dock never trap inside skip-nav', () => {
    const trapped = `<!DOCTYPE html><html lang="en"><head><title>APA</title></head><body><nav class="skip-nav"><a class="skip-link" href="#main">Skip</a><div id="allo-review-bar" data-allo-review-chrome="1"><div class="allo-rv-controls"><button id="allo-rv-edit-btn">Edit text</button></div><div id="allo-review-status"></div></div></nav><header><h1>APA</h1></header><main id="main"><p>Text</p></main></body></html>`;
    const res = Sbs.upgradeUnsignedReviewCopyHtml(trapped, { originalPdfHref: '01_ORIGINAL.pdf' });
    expect(res.html).toMatch(/<\/nav>\s*<div\b[^>]*id="allo-review-bar"/i);
  });

  it('includes opt-in per-sentence Review Audio flagger & JSON/CSV export in synced karaoke player', () => {
    const html = `<!DOCTYPE html><html lang="fr"><head><title>Doc</title></head><body><main><h1>Titre</h1><p>Bonjour.</p></main></body></html>`;
    const out = ReaderBar.injectSyncedReadAlongPlayer(html, {
      audioSrc: 'audio_fr_natural.mp3',
      cues: [{ start: 0, end: 2, text: 'Bonjour.' }],
      srclang: 'fr',
    });
    expect(out).toContain('Review Audio');
    expect(out).toContain('alloflow.tts_audio_flags.v1');
    expect(out).toContain('Export Audio Flags (.json)');
  });

  it('upgrades an existing #allo-review-bar cleanly without duplicating bars or scripts (idempotent)', () => {
    const existing = `<!DOCTYPE html><html lang="en"><head><title>[REVIEW COPY] Report</title></head><body>
      <div id="allo-review-bar" data-allo-review-chrome="1"><div class="allo-rv-controls"><button id="allo-rv-edit-btn">Edit text</button></div></div>
      <main><h1>Report</h1><p>Body</p></main></body></html>`;
    const first = Sbs.upgradeUnsignedReviewCopyHtml(existing, { originalPdfHref: '01_ORIGINAL_report.pdf' });
    const second = Sbs.upgradeUnsignedReviewCopyHtml(first.html, { originalPdfHref: '01_ORIGINAL_report.pdf' });

    expect(first.addedEditSignBar).toBe(false);
    expect(first.hasSideBySidePdf).toBe(true);
    expect((second.html.match(/id="allo-review-bar"/g) || []).length).toBe(1);
    expect((second.html.match(/id="allo-rv-sbs-btn"/g) || []).length).toBe(1);
    expect((second.html.match(/data-allo-sbs-script="1"/g) || []).length).toBe(1);
  });

  it('aggregates review telemetry JSON logs + standalone TTS flags into formula-safe cohort CSV and multi-rater summary', () => {
    const rec1 = {
      file: 'r1.json',
      data: {
        schema: 'alloflow.human_review_telemetry.v1',
        anonymized: true,
        document: { doc_id: 'bp_02', doc_lang: 'en' },
        session: { review_duration_sec: 120, reviewer_id: 'R01', reviewer_role: 'at_specialist' },
        text_metrics: { baseline_words: 500, final_words: 505, text_blocks_edited: 2, word_edit_distance: 5, wer_pct: 1.0, char_edit_distance: 20, cer_pct: 0.8 },
        structure_metrics: { total_structure_edits: 3, tag_reclassifications: 1, blocks_inserted: 1, blocks_deleted: 0, reading_order_moves: 1, merges_splits: 0, table_header_scope_fixes: 0, alt_text_edits: 0, artifact_toggles: 0, link_fixes: 0, lang_title_fixes: 0, undo_count: 1 },
        checker_delta: { issues_before: 2, issues_after: 0, issues_resolved: 2 },
        tts_audio_qa: { flagged_sentences: 0, reasons: {} },
      },
    };
    const rec2 = {
      file: 'r2.json',
      data: {
        schema: 'alloflow.human_review_telemetry.v1',
        anonymized: true,
        document: { doc_id: 'bp_02', doc_lang: 'en' },
        session: { review_duration_sec: 180, reviewer_id: '=R02', reviewer_role: 'native_speaker' },
        text_metrics: { baseline_words: 500, final_words: 500, text_blocks_edited: 1, word_edit_distance: 2, wer_pct: 0.4, char_edit_distance: 10, cer_pct: 0.4 },
        structure_metrics: { total_structure_edits: 1, tag_reclassifications: 0, blocks_inserted: 0, blocks_deleted: 0, reading_order_moves: 0, merges_splits: 0, table_header_scope_fixes: 1, alt_text_edits: 0, artifact_toggles: 0, link_fixes: 0, lang_title_fixes: 0, undo_count: 0 },
        checker_delta: { issues_before: 1, issues_after: 0, issues_resolved: 1 },
        tts_audio_qa: { flagged_sentences: 0, reasons: {} },
      },
    };
    const tts = [{ schema: 'alloflow.tts_audio_flags.v1', doc_id: 'bp_02', language: 'en', flags: [{ cueIndex: 3, reason: 'intonation' }] }];
    const out = TelemetryAgg.aggregateTelemetryRecords([rec1, rec2], tts);
    expect(out.summary.sessions_count).toBe(2);
    expect(out.summary.docs_with_multiple_reviewers).toBe(1);
    expect(out.summary.totals.tts_flagged_sentences).toBe(2);
    expect(out.summary.averages.mean_wer_pct).toBe(0.7);
    expect(out.csv).toContain('"\'=R02"');
  });

  it('blocks unsafe external or traversal PDF hrefs', () => {
    expect(Sbs.sanitizeSafeRelativePdfHref('https://evil.example/a.pdf')).toBe('');
    expect(Sbs.sanitizeSafeRelativePdfHref('../secret.pdf')).toBe('');
    expect(Sbs.sanitizeSafeRelativePdfHref('javascript:alert(1).pdf')).toBe('');
    expect(Sbs.sanitizeSafeRelativePdfHref('01_ORIGINAL_doc.pdf')).toBe('01_ORIGINAL_doc.pdf');
  });
});
