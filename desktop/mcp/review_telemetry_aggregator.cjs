#!/usr/bin/env node
'use strict';

/**
 * AlloFlow Research Telemetry Aggregator (Wave 66).
 *
 * Ingests a folder of exported `alloflow.human_review_telemetry.v1` JSON files
 * (and optional standalone `alloflow.tts_audio_flags.v1` JSON files, auto-joined
 * by doc_id + language) and compiles:
 *   1. A formula-safe tidy multi-document `.csv` ready for R / SPSS / Python pandas.
 *   2. A cohort summary `.json` (means, medians, totals, breakdowns by language &
 *      reviewer role, plus multi-rater overlap count for inter-rater reliability).
 *
 * Usage:
 *   node dev-tools/aggregate_review_telemetry.cjs --in <folder> --out <summary.csv> [--json <summary.json>]
 */

const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');

const MAX_TELEMETRY_FILES = 5000;
const MAX_TELEMETRY_DEPTH = 12;
const MAX_TELEMETRY_FILE_BYTES = 25 * 1024 * 1024;

function safeJsonReviver(k, v) {
  return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v;
}

function readBoundedJsonNoFollow(filePath, maxBytes = MAX_TELEMETRY_FILE_BYTES) {
  const ls = fs.lstatSync(filePath);
  if (ls.isSymbolicLink() || !ls.isFile() || ls.size > maxBytes) return null;
  const fd = fs.openSync(filePath, fs.constants.O_RDONLY | (fs.constants.O_NOFOLLOW || 0));
  try {
    const st = fs.fstatSync(fd);
    if (!st.isFile() || st.size > maxBytes) return null;
    const raw = fs.readFileSync(fd, 'utf8');
    return JSON.parse(raw, safeJsonReviver);
  } finally {
    fs.closeSync(fd);
  }
}

function writeFileAtomic(targetPath, content) {
  const abs = path.resolve(targetPath);
  fs.mkdirSync(path.dirname(abs), { recursive: true });
  const tmp = `${abs}.${process.pid}-${crypto.randomBytes(6).toString('hex')}.tmp`;
  let renamed = false;
  try {
    fs.writeFileSync(tmp, content, { encoding: 'utf8', flag: 'wx', mode: 0o600 });
    fs.renameSync(tmp, abs);
    renamed = true;
  } finally {
    if (!renamed) {
      try { fs.unlinkSync(tmp); } catch (_) {}
    }
  }
}

const CSV_COLUMNS = Object.freeze([
  'source_file',
  'doc_id',
  'doc_lang',
  'reviewer_id',
  'reviewer_role',
  'review_duration_sec',
  'baseline_words',
  'final_words',
  'text_blocks_edited',
  'word_edit_distance',
  'wer_pct',
  'char_edit_distance',
  'cer_pct',
  'total_structure_edits',
  'tag_reclassifications',
  'blocks_inserted',
  'blocks_deleted',
  'reading_order_moves',
  'merges_splits',
  'table_header_scope_fixes',
  'alt_text_edits',
  'artifact_toggles',
  'link_fixes',
  'lang_title_fixes',
  'undo_count',
  'checker_issues_before',
  'checker_issues_after',
  'checker_issues_resolved',
  'tts_flagged_sentences',
  'tts_flag_reasons_json',
  'anonymized',
]);

function csvSafeCell(v) {
  let s = String(v == null ? '' : v);
  if (/^[\s]*[=+\-@]|^[\t\r\n]/.test(s)) s = "'" + s;
  return '"' + s.replace(/"/g, '""') + '"';
}

function finiteNum(v, fallback = 0) {
  if (v === null || v === undefined || v === '') return fallback;
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
}

function normalizeDocKey(v) {
  const s = String(v || '').trim().toLowerCase().replace(/\\/g, '/');
  if (!s) return '';
  const base = path.posix.basename(s);
  return base.replace(/\.(?:html?|pdf|json)$/i, '');
}

function walkJsonFiles(dir, out = [], depth = 0) {
  if (depth >= MAX_TELEMETRY_DEPTH || out.length >= MAX_TELEMETRY_FILES) return out;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    if (out.length >= MAX_TELEMETRY_FILES) break;
    if (ent.isSymbolicLink()) continue;
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) walkJsonFiles(p, out, depth + 1);
    else if (ent.isFile() && /\.json$/i.test(ent.name)) out.push(p);
  }
  return out;
}

function median(nums) {
  if (!nums.length) return 0;
  const s = [...nums].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

function round2(n) {
  return Math.round((Number(n) || 0) * 100) / 100;
}

function aggregateTelemetryRecords(records, standaloneTtsFlags = [], opts = {}) {
  // Index standalone TTS flag exports by exact doc_id + lang (and normalized basename stem + lang)
  const ttsIndex = new Map();
  const ttsStemIndex = new Map();
  for (const tf of standaloneTtsFlags) {
    if (!tf || tf.schema !== 'alloflow.tts_audio_flags.v1') continue;
    const lang = String(tf.language || tf.lang || 'en').toLowerCase();
    const docKey = String(tf.doc_id || tf.page || '').trim().toLowerCase();
    if (!docKey) continue;
    const key = `${docKey}::${lang}`;
    const stemKey = `${normalizeDocKey(docKey)}::${lang}`;
    const addToBucket = (map, mapKey) => {
      const bucket = map.get(mapKey) || { count: 0, reasons: {} };
      const items = Array.isArray(tf.flags) ? tf.flags : [];
      bucket.count += items.length;
      for (const it of items) {
        const r = String(it?.reason || 'unspecified');
        bucket.reasons[r] = (bucket.reasons[r] || 0) + 1;
      }
      map.set(mapKey, bucket);
    };
    addToBucket(ttsIndex, key);
    addToBucket(ttsStemIndex, stemKey);
  }

  const rows = [];
  const reviewersByDoc = new Map();
  const byLang = {};
  const byRole = {};

  for (const item of records) {
    const rec = item.data;
    if (!rec || rec.schema !== 'alloflow.human_review_telemetry.v1') continue;
    const doc = rec.document || {};
    const ses = rec.session || {};
    const tm = rec.text_metrics || {};
    const sm = rec.structure_metrics || {};
    const cd = rec.checker_delta || {};
    const tts = rec.tts_audio_qa || {};

    const docId = String(doc.doc_id || 'unknown');
    const docLang = String(doc.doc_lang || 'en').toLowerCase();
    const revId = String(ses.reviewer_id || 'anonymous');
    const revRole = String(ses.reviewer_role || 'unspecified');

    // Join standalone TTS flags strictly by exact doc_id::lang or exact stem::lang (never fuzzy substring match)
    let ttsCount = finiteNum(tts.flagged_sentences, 0);
    let ttsReasons = Object.assign({}, tts.reasons || {});
    if (ttsCount === 0 && (ttsIndex.size > 0 || ttsStemIndex.size > 0)) {
      const docIdLower = docId.trim().toLowerCase();
      if (docIdLower && docIdLower !== 'unknown') {
        const exactHit = ttsIndex.get(`${docIdLower}::${docLang}`) || ttsStemIndex.get(`${normalizeDocKey(docIdLower)}::${docLang}`);
        if (exactHit) {
          ttsCount += exactHit.count;
          for (const [r, n] of Object.entries(exactHit.reasons)) ttsReasons[r] = (ttsReasons[r] || 0) + n;
        }
      }
    }

    const row = {
      source_file: String(item.file || ''),
      doc_id: docId,
      doc_lang: docLang,
      reviewer_id: revId,
      reviewer_role: revRole,
      review_duration_sec: finiteNum(ses.review_duration_sec, 0),
      baseline_words: finiteNum(tm.baseline_words, 0),
      final_words: finiteNum(tm.final_words, 0),
      text_blocks_edited: finiteNum(tm.text_blocks_edited, 0),
      word_edit_distance: finiteNum(tm.word_edit_distance, 0),
      wer_pct: finiteNum(tm.wer_pct, 0),
      char_edit_distance: finiteNum(tm.char_edit_distance, 0),
      cer_pct: finiteNum(tm.cer_pct, 0),
      total_structure_edits: finiteNum(sm.total_structure_edits, 0),
      tag_reclassifications: finiteNum(sm.tag_reclassifications, 0),
      blocks_inserted: finiteNum(sm.blocks_inserted, 0),
      blocks_deleted: finiteNum(sm.blocks_deleted, 0),
      reading_order_moves: finiteNum(sm.reading_order_moves, 0),
      merges_splits: finiteNum(sm.merges_splits, 0),
      table_header_scope_fixes: finiteNum(sm.table_header_scope_fixes, 0),
      alt_text_edits: finiteNum(sm.alt_text_edits, 0),
      artifact_toggles: finiteNum(sm.artifact_toggles, 0),
      link_fixes: finiteNum(sm.link_fixes, 0),
      lang_title_fixes: finiteNum(sm.lang_title_fixes, 0),
      undo_count: finiteNum(sm.undo_count, 0),
      checker_issues_before: finiteNum(cd.issues_before, 0),
      checker_issues_after: finiteNum(cd.issues_after, 0),
      checker_issues_resolved: finiteNum(cd.issues_resolved, 0),
      tts_flagged_sentences: ttsCount,
      tts_flag_reasons_json: JSON.stringify(ttsReasons),
      anonymized: Boolean(rec.anonymized),
    };
    rows.push(row);

    const rSet = reviewersByDoc.get(docId) || new Set();
    rSet.add(revId);
    reviewersByDoc.set(docId, rSet);

    if (!byLang[docLang]) byLang[docLang] = { sessions: 0, werSum: 0, structEdits: 0, ttsFlags: 0 };
    byLang[docLang].sessions++;
    byLang[docLang].werSum += row.wer_pct;
    byLang[docLang].structEdits += row.total_structure_edits;
    byLang[docLang].ttsFlags += row.tts_flagged_sentences;

    if (!byRole[revRole]) byRole[revRole] = { sessions: 0, durationSum: 0, structEdits: 0, textBlocksEdited: 0 };
    byRole[revRole].sessions++;
    byRole[revRole].durationSum += row.review_duration_sec;
    byRole[revRole].structEdits += row.total_structure_edits;
    byRole[revRole].textBlocksEdited += row.text_blocks_edited;
  }

  const n = rows.length;
  const mean = (fn) => (n ? round2(rows.reduce((a, r) => a + fn(r), 0) / n) : 0);
  const sum = (fn) => rows.reduce((a, r) => a + fn(r), 0);

  let multiRaterDocs = 0;
  for (const s of reviewersByDoc.values()) {
    if (s.size >= 2) multiRaterDocs++;
  }

  const skippedMalformedFiles = Math.max(0, Math.floor(finiteNum(opts && opts.skippedMalformedFiles, 0)));
  const summary = {
    schema: 'alloflow.review_telemetry_cohort_summary.v1',
    generated_at: new Date().toISOString(),
    sessions_count: n,
    unique_documents: reviewersByDoc.size,
    docs_with_multiple_reviewers: multiRaterDocs,
    ...(skippedMalformedFiles > 0 ? { skipped_malformed_files: skippedMalformedFiles } : {}),
    totals: {
      baseline_words: sum((r) => r.baseline_words),
      text_blocks_edited: sum((r) => r.text_blocks_edited),
      total_structure_edits: sum((r) => r.total_structure_edits),
      checker_issues_resolved: sum((r) => r.checker_issues_resolved),
      tts_flagged_sentences: sum((r) => r.tts_flagged_sentences),
      review_duration_sec: sum((r) => r.review_duration_sec),
    },
    averages: {
      mean_wer_pct: mean((r) => r.wer_pct),
      median_wer_pct: round2(median(rows.map((r) => r.wer_pct))),
      mean_cer_pct: mean((r) => r.cer_pct),
      mean_structure_edits: mean((r) => r.total_structure_edits),
      mean_review_duration_sec: mean((r) => r.review_duration_sec),
      median_review_duration_sec: round2(median(rows.map((r) => r.review_duration_sec))),
    },
    by_language: Object.fromEntries(
      Object.entries(byLang).map(([k, v]) => [
        k,
        {
          sessions: v.sessions,
          mean_wer_pct: round2(v.werSum / v.sessions),
          total_structure_edits: v.structEdits,
          total_tts_flags: v.ttsFlags,
        },
      ]),
    ),
    by_reviewer_role: Object.fromEntries(
      Object.entries(byRole).map(([k, v]) => [
        k,
        {
          sessions: v.sessions,
          mean_duration_sec: round2(v.durationSum / v.sessions),
          total_structure_edits: v.structEdits,
          total_text_blocks_edited: v.textBlocksEdited,
        },
      ]),
    ),
  };

  const csvLines = [
    CSV_COLUMNS.map(csvSafeCell).join(','),
    ...rows.map((r) => CSV_COLUMNS.map((col) => csvSafeCell(r[col])).join(',')),
  ];

  return { rows, summary, csv: csvLines.join('\n') + '\n' };
}

function runCli(argv = process.argv.slice(2)) {
  const args = {};
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--in') args.inDir = argv[++i];
    else if (argv[i] === '--out') args.outCsv = argv[++i];
    else if (argv[i] === '--json') args.outJson = argv[++i];
  }
  if (!args.inDir) {
    console.error('Usage: node dev-tools/aggregate_review_telemetry.cjs --in <folder> --out <summary.csv> [--json <summary.json>]');
    process.exit(2);
  }
  const files = walkJsonFiles(args.inDir);
  const telemetryRecords = [];
  const ttsRecords = [];
  let skippedMalformedFiles = 0;
  for (const f of files) {
    try {
      const data = readBoundedJsonNoFollow(f);
      if (data?.schema === 'alloflow.human_review_telemetry.v1') {
        telemetryRecords.push({ file: path.relative(args.inDir, f).replace(/\\/g, '/'), data });
      } else if (data?.schema === 'alloflow.tts_audio_flags.v1') {
        ttsRecords.push(data);
      }
    } catch (err) {
      skippedMalformedFiles += 1;
      process.stderr.write(`Skipping malformed JSON ${path.relative(args.inDir, f)}: ${String((err && err.message) || err).slice(0, 120)}\n`);
    }
  }
  const result = aggregateTelemetryRecords(telemetryRecords, ttsRecords, { skippedMalformedFiles });
  if (args.outCsv) {
    writeFileAtomic(args.outCsv, result.csv);
  }
  if (args.outJson) {
    writeFileAtomic(args.outJson, JSON.stringify(result.summary, null, 2) + '\n');
  }
  console.log(JSON.stringify(result.summary, null, 2));
}

if (require.main === module) {
  runCli();
}

module.exports = {
  CSV_COLUMNS,
  aggregateTelemetryRecords,
  csvSafeCell,
};
