#!/usr/bin/env node
/**
 * Day-1 Finalsite Resource Manager CSV -> PPS 990/v9 Manifest Auto-Matcher
 *
 * Matches a native Finalsite Resource Manager export CSV against
 * PPS_990_TRIAGE_MANIFEST.csv (or FINALSITE_UPLOAD_MANIFEST.csv) using
 * conservative confidence tiers — never silently guesses ambiguous rows.
 *
 * Usage:
 *   node docs/pps-showcase-v9-drafts/match_finalsite_csv.cjs \
 *     <manifest.csv> <finalsite_export.csv> [--out <matched.csv>] [--dry-run]
 */
'use strict';

const fs = require('fs');
const path = require('path');

function parseCsv(text) {
  const rows = [];
  let row = [], cur = '', inQ = false;
  const src = text.replace(/^\uFEFF/, '');
  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (inQ) {
      if (c === '"' && src[i + 1] === '"') { cur += '"'; i++; }
      else if (c === '"') inQ = false;
      else cur += c;
    } else {
      if (c === '"') inQ = true;
      else if (c === ',') { row.push(cur); cur = ''; }
      else if (c === '\r' && src[i + 1] === '\n') { row.push(cur); rows.push(row); row = []; cur = ''; i++; }
      else if (c === '\n' || c === '\r') { row.push(cur); rows.push(row); row = []; cur = ''; }
      else cur += c;
    }
  }
  if (cur.length || row.length) { row.push(cur); rows.push(row); }
  return rows.filter(r => r.some(cell => cell.trim() !== ''));
}

function csvEsc(v) {
  const s = String(v ?? '');
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

function findCol(headers, regexes) {
  for (const re of regexes) {
    const idx = headers.findIndex(h => re.test(h.trim()));
    if (idx >= 0) return idx;
  }
  return -1;
}

function normStem(s) {
  return String(s || '')
    .toLowerCase()
    .replace(/\.[a-z0-9]{2,5}$/i, '')
    .replace(/^[0-9]+_/, '')
    .replace(/_[0-9a-f]{6}$/i, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function normFilename(s) {
  return path.basename(String(s || '').split('?')[0].split('#')[0])
    .toLowerCase()
    .replace(/^01_original_/i, '')
    .trim();
}

function tokens(s) {
  const stop = new Set(['the', 'and', 'for', 'pdf', 'docx', 'xlsx', 'pps', 'portland', 'public', 'schools', 'policy', 'form', 'file', 'document', 'final', 'updated', 'copy']);
  return [...new Set(normStem(s).split(/\s+/).filter(t => t.length >= 3 && !stop.has(t)))];
}

function jaccard(a, b) {
  if (!a.length || !b.length) return 0;
  const sb = new Set(b);
  let inter = 0;
  for (const t of a) if (sb.has(t)) inter++;
  return inter / (a.length + b.length - inter);
}

const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
const outIdx = args.indexOf('--out');
const outPath = outIdx >= 0 ? args[outIdx + 1] : null;
const positional = args.filter((a, i) => !a.startsWith('--') && (outIdx < 0 || i !== outIdx + 1));

if (positional.length < 2) {
  console.error('Usage: node match_finalsite_csv.cjs <manifest.csv> <finalsite_export.csv> [--out <matched.csv>] [--dry-run]');
  process.exit(2);
}

const [manifestPath, exportPath] = positional;
const mRows = parseCsv(fs.readFileSync(manifestPath, 'utf8'));
const eRows = parseCsv(fs.readFileSync(exportPath, 'utf8'));
if (mRows.length < 2 || eRows.length < 2) {
  console.error('Both CSVs must include a header row and at least one data row.');
  process.exit(2);
}

const mh = mRows[0];
const eh = eRows[0];

const mSlugCol = findCol(mh, [/^slug$/i, /^docslug$/i]);
const mTitleCol = findCol(mh, [/^title$/i]);
const mOrigCol = findCol(mh, [/^originalfilename$/i, /^filename$/i, /^orig/i]);
const mUrlCol = findCol(mh, [/^matchedliveurl$/i, /liveurl/i, /^url$/i]);
const mUuidCol = findCol(mh, [/^matchedfinalsiteuuid$/i, /uuid/i]);

const eUrlCol = findCol(eh, [/^url$/i, /resource.*url/i, /public.*url/i, /cdn.*url/i, /link/i, /^path$/i]);
const eUuidCol = findCol(eh, [/uuid/i, /^resource\s*id$/i, /^id$/i]);
const eFileCol = findCol(eh, [/filename/i, /file\s*name/i, /^file$/i, /^name$/i]);
const eTitleCol = findCol(eh, [/^title$/i, /display\s*name/i, /^label$/i]);

if (eUrlCol < 0 && eUuidCol < 0) {
  console.error('Could not detect URL or UUID column in Finalsite export headers:', eh.join(', '));
  process.exit(2);
}

const uuidRe = /\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\b/i;

const resources = eRows.slice(1).map(r => {
  const url = eUrlCol >= 0 ? (r[eUrlCol] || '').trim() : '';
  const rawUuid = eUuidCol >= 0 ? (r[eUuidCol] || '').trim() : '';
  const uuid = (rawUuid.match(uuidRe) || url.match(uuidRe) || [''])[0].toLowerCase();
  const fname = eFileCol >= 0 ? (r[eFileCol] || '').trim() : normFilename(url);
  const title = eTitleCol >= 0 ? (r[eTitleCol] || '').trim() : fname;
  return {
    url,
    uuid,
    normFile: normFilename(fname || url),
    stem: normStem(title || fname),
    fileStem: normStem(fname),
    toks: tokens((title || '') + ' ' + (fname || '')),
  };
});

const byUuid = new Map();
const byFile = new Map();
const byStem = new Map();
for (const res of resources) {
  if (res.uuid) byUuid.set(res.uuid, [...(byUuid.get(res.uuid) || []), res]);
  if (res.normFile && res.normFile.length >= 4) byFile.set(res.normFile, [...(byFile.get(res.normFile) || []), res]);
  if (res.stem && res.stem.length >= 6) byStem.set(res.stem, [...(byStem.get(res.stem) || []), res]);
  if (res.fileStem && res.fileStem.length >= 6 && res.fileStem !== res.stem) {
    byStem.set(res.fileStem, [...(byStem.get(res.fileStem) || []), res]);
  }
}

const stats = {
  ALREADY_MATCHED: 0,
  EXACT_UUID: 0,
  EXACT_FILENAME: 0,
  NORMALIZED_STEM: 0,
  TOKEN_OVERLAP_REVIEW: 0,
  AMBIGUOUS_NEEDS_HUMAN: 0,
  UNMATCHED: 0,
};

const outHeader = [...mh, 'AutoMatchTier', 'AutoMatchCandidateURL', 'AutoMatchCandidateUUID', 'AutoMatchScore', 'AutoMatchNotes'];
const outLines = [outHeader.map(csvEsc).join(',')];

for (const row of mRows.slice(1)) {
  const slug = mSlugCol >= 0 ? (row[mSlugCol] || '').trim() : '';
  const title = mTitleCol >= 0 ? (row[mTitleCol] || '').trim() : '';
  const orig = mOrigCol >= 0 ? (row[mOrigCol] || '').trim() : '';
  const existingUrl = mUrlCol >= 0 ? (row[mUrlCol] || '').trim() : '';
  const existingUuid = mUuidCol >= 0 ? (row[mUuidCol] || '').trim().toLowerCase() : '';

  let tier = 'UNMATCHED', candUrl = '', candUuid = '', score = '', note = '';

  if (existingUrl) {
    tier = 'ALREADY_MATCHED';
    candUrl = existingUrl;
    candUuid = existingUuid;
    score = '1.00';
    note = 'Preserved existing matched URL';
  } else {
    const slugUuid = (existingUuid || (slug.match(uuidRe) || [''])[0]).toLowerCase();
    const nFile = normFilename(orig);
    const sStem = normStem(title);
    const slugStem = normStem(slug);

    if (slugUuid && byUuid.has(slugUuid)) {
      const hits = byUuid.get(slugUuid);
      if (hits.length === 1) { tier = 'EXACT_UUID'; candUrl = hits[0].url; candUuid = hits[0].uuid; score = '1.00'; }
      else { tier = 'AMBIGUOUS_NEEDS_HUMAN'; note = `${hits.length} export rows share UUID ${slugUuid}`; }
    } else if (nFile && byFile.has(nFile)) {
      const hits = byFile.get(nFile);
      if (hits.length === 1) { tier = 'EXACT_FILENAME'; candUrl = hits[0].url; candUuid = hits[0].uuid; score = '0.98'; }
      else { tier = 'AMBIGUOUS_NEEDS_HUMAN'; note = `${hits.length} export rows share filename ${nFile}`; }
    } else {
      const stemHits = new Set([...(byStem.get(sStem) || []), ...(byStem.get(slugStem) || [])]);
      if (stemHits.size === 1) {
        const h = [...stemHits][0];
        tier = 'NORMALIZED_STEM'; candUrl = h.url; candUuid = h.uuid; score = '0.92';
      } else if (stemHits.size > 1) {
        tier = 'AMBIGUOUS_NEEDS_HUMAN'; note = `${stemHits.size} export rows match normalized stem`;
      } else {
        const mToks = tokens(slug + ' ' + title + ' ' + orig);
        let best = null, bestScore = 0, ties = 0;
        for (const res of resources) {
          const sc = jaccard(mToks, res.toks);
          if (sc > bestScore + 0.001) { best = res; bestScore = sc; ties = 1; }
          else if (best && Math.abs(sc - bestScore) <= 0.001 && res.url !== best.url) { ties++; }
        }
        if (best && bestScore >= 0.55) {
          if (ties > 1) {
            tier = 'AMBIGUOUS_NEEDS_HUMAN'; score = bestScore.toFixed(2); note = `${ties} tied fuzzy candidates`;
          } else {
            tier = 'TOKEN_OVERLAP_REVIEW'; candUrl = best.url; candUuid = best.uuid; score = bestScore.toFixed(2);
            note = 'Verify candidate URL manually before replacing file in Finalsite';
          }
        }
      }
    }
  }

  stats[tier]++;
  outLines.push([...row, tier, candUrl, candUuid, score, note].map(csvEsc).join(','));
}

console.log('Finalsite CSV match summary:', stats);
if (!dryRun && outPath) {
  fs.writeFileSync(outPath, outLines.join('\n') + '\n', 'utf8');
  console.log('Wrote:', outPath);
} else if (!dryRun) {
  console.log('No --out specified; summary printed only (pass --out <file.csv> to write).');
}
