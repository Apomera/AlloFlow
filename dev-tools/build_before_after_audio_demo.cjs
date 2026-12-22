#!/usr/bin/env node
/**
 * Builds compact, offline Before vs. After Screen-Reader Audio Demos + synced
 * WebVTT (.vtt) captions pairing:
 *   - BEFORE: verbatim raw original PDF text extraction (pypdf)
 *   - AFTER:  live Chromium CDP Accessibility Tree (`Accessibility.getFullAXTree`)
 *             serialized from the remediated accessible HTML (headings, tables,
 *             links, buttons, inputs, checkboxes, radios, comboboxes, MathML)
 *
 * Synthesizes compact mono MP3 clips (< 400 KB each) strictly offline via local
 * Python `piper-tts` (`PiperVoice.load().synthesize_wav()`) + `ffmpeg`. Zero
 * cloud TTS, zero external downloads, zero compliance claims.
 *
 * Usage:
 *   node dev-tools/build_before_after_audio_demo.cjs \
 *     --orig-pdf <path.pdf> --html <path.html> \
 *     --out-dir <dir> --prefix <slug> --title <title> \
 *     [--pdf-page 1] [--before-start-match <str>] [--after-match <str>] \
 *     [--max-words 90] [--voice <lang>] [--voice-model <model.onnx>] \
 *     [--no-lexicon] [--json]
 *
 *   node dev-tools/build_before_after_audio_demo.cjs --batch <manifest.json> [--json]
 *
 *   node dev-tools/build_before_after_audio_demo.cjs \
 *     --text-file <script.txt> --out-mp3 <out.mp3> [--out-vtt <out.vtt>] \
 *     [--voice <lang>] [--voice-model <model.onnx>] [--max-mp3-bytes 0] [--json]
 */
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { execFileSync } = require('node:child_process');

const REPO_ROOT = path.resolve(__dirname, '..');
const VOICES_DIR = path.join(REPO_ROOT, 'tts-server', 'piper-voices');
const DEFAULT_VOICE = path.join(VOICES_DIR, 'en_US-amy-medium.onnx');
const MAX_MP3_BYTES = 400 * 1024;

const DEFAULT_TTS_LEXICON = {
  'PDF/UA-2': 'P D F U A 2',
  'PDF/UA-1': 'P D F U A 1',
  'PDF/UA': 'P D F U A',
  'WCAG': 'W C A G',
  'MathML': 'Math M L',
  'AcroForm': 'Acro Form',
  'AXTree': 'accessibility tree',
  'FERPA': 'Ferpa',
  'IEP': 'I E P',
  'DOJ': 'D O J',
  'ADA': 'A D A',
  'USM': 'U S M',
  'SMCC': 'S M C C',
  'PPS': 'P P S',
  'MECDHH': 'M E C D H H',
  'GBSD': 'G B S D',
  'FPAE': 'F P A E',
  'FPPS': 'F P P S',
  'WTPDF': 'W T P D F',
  'BRF': 'B R F',
  'EPUB': 'E pub',
};

let narrationPlanMod = null;
try {
  narrationPlanMod = require('../desktop/mcp/remediation_narration_plan.cjs');
} catch (_) {
  narrationPlanMod = null;
}

function parseArgs(argv) {
  const args = {
    origPdf: '',
    html: '',
    outDir: '',
    prefix: '',
    title: '',
    pdfPage: 1,
    beforeStartMatch: '',
    afterMatch: '',
    maxWords: 90,
    voiceLang: 'en',
    voiceModel: '',
    useLexicon: true,
    batchFile: '',
    textFile: '',
    outMp3: '',
    outVtt: '',
    maxMp3Bytes: MAX_MP3_BYTES,
    pythonBin: process.env.PIPER_PYTHON || '',
    ffmpegBin: 'ffmpeg',
    ffprobeBin: 'ffprobe',
    json: false,
    help: false,
  };
  for (let i = 2; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === '--orig-pdf') args.origPdf = argv[++i] || '';
    else if (a === '--html') args.html = argv[++i] || '';
    else if (a === '--out-dir') args.outDir = argv[++i] || '';
    else if (a === '--prefix') args.prefix = argv[++i] || '';
    else if (a === '--title') args.title = argv[++i] || '';
    else if (a === '--pdf-page') args.pdfPage = Math.max(1, parseInt(argv[++i] || '1', 10) || 1);
    else if (a === '--before-start-match') args.beforeStartMatch = argv[++i] || '';
    else if (a === '--after-match') args.afterMatch = argv[++i] || '';
    else if (a === '--max-words') args.maxWords = Math.max(25, Math.min(220, parseInt(argv[++i] || '90', 10) || 90));
    else if (a === '--voice') args.voiceLang = String(argv[++i] || 'en').trim().toLowerCase();
    else if (a === '--voice-model') args.voiceModel = argv[++i] || '';
    else if (a === '--no-lexicon') args.useLexicon = false;
    else if (a === '--batch') args.batchFile = argv[++i] || '';
    else if (a === '--text-file') args.textFile = argv[++i] || '';
    else if (a === '--out-mp3') args.outMp3 = argv[++i] || '';
    else if (a === '--out-vtt') args.outVtt = argv[++i] || '';
    else if (a === '--max-mp3-bytes') {
      const n = parseInt(argv[++i] || '0', 10);
      args.maxMp3Bytes = Number.isFinite(n) && n >= 0 ? n : MAX_MP3_BYTES;
    }
    else if (a === '--python') args.pythonBin = argv[++i] || '';
    else if (a === '--json') args.json = true;
    else if (a === '--help' || a === '-h') args.help = true;
    else throw new Error(`Unknown argument: ${a}`);
  }
  return args;
}

function printHelp() {
  console.log([
    'Usage:',
    '  node dev-tools/build_before_after_audio_demo.cjs --orig-pdf <pdf> --html <html> --out-dir <dir> --prefix <slug> --title <title> [--pdf-page 1] [--before-start-match <s>] [--after-match <s>] [--max-words 90] [--voice <lang>] [--voice-model <onnx>] [--no-lexicon] [--json]',
    '  node dev-tools/build_before_after_audio_demo.cjs --batch <manifest.json> [--json]',
    '  node dev-tools/build_before_after_audio_demo.cjs --text-file <txt> --out-mp3 <mp3> [--out-vtt <vtt>] [--voice <lang>] [--voice-model <onnx>] [--max-mp3-bytes 0] [--json]',
  ].join('\n'));
}

function resolvePythonBin(preferred, deps = {}) {
  const existsSync = deps.existsSync || fs.existsSync;
  const execFn = deps.execFileSync || execFileSync;
  const platform = deps.platform || process.platform;

  if (preferred) {
    if (existsSync(preferred)) return preferred;
    try {
      execFn(preferred, ['--version'], { stdio: 'ignore', shell: false, timeout: 5000 });
      return preferred;
    } catch (_) {
      // Fall through to cross-platform candidates
    }
  }
  const pathCandidates = platform === 'win32' ? ['python', 'python3'] : ['python3', 'python'];
  for (const cand of pathCandidates) {
    try {
      execFn(cand, ['--version'], { stdio: 'ignore', shell: false, timeout: 5000 });
      return cand;
    } catch (_) {
      // Try next
    }
  }
  if (platform === 'win32') {
    const winDefaults = ['C:\\Python314\\python.exe', 'C:\\Python313\\python.exe', 'C:\\Python312\\python.exe'];
    for (const wp of winDefaults) {
      if (existsSync(wp)) return wp;
    }
  }
  return preferred || (platform === 'win32' ? 'python' : 'python3');
}

function resolveVoiceModel(explicitModelPath, voiceLang = 'en', deps = {}) {
  const existsSync = deps.existsSync || fs.existsSync;
  const readdirSync = deps.readdirSync || fs.readdirSync;
  const voicesDir = deps.voicesDir || VOICES_DIR;
  const defaultVoice = deps.defaultVoice || DEFAULT_VOICE;
  const reqLang = String(voiceLang || 'en').trim().toLowerCase().replace(/_/g, '-');
  const baseLang = reqLang.split('-')[0] || 'en';

  if (explicitModelPath) {
    const resolved = path.resolve(explicitModelPath);
    if (existsSync(resolved)) {
      return {
        path: resolved,
        voiceModel: path.basename(resolved, '.onnx'),
        requestedLang: reqLang,
        fallbackUsed: false,
        note: '',
      };
    }
    throw new Error(`Explicit Piper voice model not found: ${resolved}`);
  }

  try {
    const files = readdirSync(voicesDir).filter((f) => f.endsWith('.onnx')).sort();
    const exactMatch = files.find((f) => f.toLowerCase().startsWith(reqLang.replace(/-/g, '_') + '-'));
    const langMatch = files.find((f) => f.toLowerCase().startsWith(baseLang + '_') || f.toLowerCase().startsWith(baseLang + '-'));
    const picked = exactMatch || langMatch;
    if (picked) {
      const full = path.join(voicesDir, picked);
      return {
        path: full,
        voiceModel: path.basename(picked, '.onnx'),
        requestedLang: reqLang,
        fallbackUsed: false,
        note: '',
      };
    }
  } catch (_) {
    // Fall through to default voice
  }

  return {
    path: defaultVoice,
    voiceModel: path.basename(defaultVoice, '.onnx'),
    requestedLang: reqLang,
    fallbackUsed: baseLang !== 'en',
    note: baseLang !== 'en'
      ? `No local Piper voice pack installed for "${reqLang}"; fell back honestly to "${path.basename(defaultVoice, '.onnx')}".`
      : '',
  };
}

function applyLexiconForTts(text, { enabled = true, lexicon = DEFAULT_TTS_LEXICON } = {}) {
  const raw = String(text || '');
  if (!enabled || !raw) return { text: raw, replacements: 0, source: 'disabled' };
  if (narrationPlanMod && typeof narrationPlanMod.applyPronunciationLexicon === 'function') {
    const res = narrationPlanMod.applyPronunciationLexicon(raw, lexicon, { mode: 'plain' });
    return { text: res.text, replacements: res.replacements, source: 'remediation_narration_plan' };
  }
  // Safe zero-dep fallback matching longest terms first
  let out = raw;
  let replacements = 0;
  const entries = Object.entries(lexicon || {}).sort((a, b) => b[0].length - a[0].length);
  for (const [term, alias] of entries) {
    const esc = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const re = new RegExp(`(?<![A-Za-z0-9])${esc}(?![A-Za-z0-9])`, 'g');
    out = out.replace(re, () => {
      replacements += 1;
      return String(alias);
    });
  }
  return { text: out, replacements, source: 'builtin_fallback' };
}

function trimToWords(text, maxWords) {
  const tokens = String(text || '').replace(/\s+/g, ' ').trim().split(' ').filter(Boolean);
  if (tokens.length <= maxWords) return tokens.join(' ');
  return tokens.slice(0, maxWords).join(' ');
}

function formatVttTimestamp(seconds) {
  const safe = Math.max(0, Number.isFinite(seconds) ? seconds : 0);
  const totalMs = Math.round(safe * 1000);
  const hh = Math.floor(totalMs / 3600000);
  const mm = Math.floor((totalMs % 3600000) / 60000);
  const ss = Math.floor((totalMs % 60000) / 1000);
  const ms = totalMs % 1000;
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}.${String(ms).padStart(3, '0')}`;
}

function splitCaptionCues(text, maxWordsPerCue = 14) {
  const clean = String(text || '').replace(/\s+/g, ' ').trim();
  if (!clean) return [];
  // Split on sentence-ending punctuation followed by whitespace/end so decimals like "0.1" stay intact.
  const sentences = clean.match(/(?:[^.!?]|\.(?!\s|$))+[.!?]*(?=\s|$)/g) || [clean];
  const cues = [];
  for (const s of sentences) {
    const words = s.trim().split(/\s+/).filter(Boolean);
    if (!words.length) continue;
    if (words.length <= maxWordsPerCue) {
      cues.push(words.join(' '));
    } else {
      for (let i = 0; i < words.length; i += maxWordsPerCue) {
        cues.push(words.slice(i, i + maxWordsPerCue).join(' '));
      }
    }
  }
  return cues;
}

function buildWebVtt(transcript, durationSec, opts = {}) {
  const cues = splitCaptionCues(transcript, opts.maxWordsPerCue || 14);
  const lines = ['WEBVTT', ''];
  if (!cues.length) return lines.join('\n');

  const wordCount = String(transcript || '').trim().split(/\s+/).filter(Boolean).length;
  const estDuration = Math.max(1, wordCount / 2.5);
  const totalDur = Number.isFinite(durationSec) && durationSec > 0 ? durationSec : estDuration;

  const weights = cues.map((c) => Math.max(4, c.length));
  const totalWeight = weights.reduce((a, b) => a + b, 0);

  let cursor = 0;
  for (let i = 0; i < cues.length; i += 1) {
    const start = cursor;
    const isLast = i === cues.length - 1;
    const rawEnd = isLast ? totalDur : cursor + (totalDur * weights[i]) / totalWeight;
    const end = Math.max(start + 0.05, Math.min(totalDur, rawEnd));
    lines.push(`${i + 1}`);
    lines.push(`${formatVttTimestamp(start)} --> ${formatVttTimestamp(end)}`);
    lines.push(cues[i]);
    lines.push('');
    cursor = isLast ? totalDur : end;
  }
  return lines.join('\n');
}

function extractRawPdfText(pythonBin, pdfPath, page1Based, startMatch, maxWords) {
  const py = [
    'import sys, pypdf',
    'rd = pypdf.PdfReader(sys.argv[1])',
    'pg = max(0, min(len(rd.pages) - 1, int(sys.argv[2]) - 1))',
    'sys.stdout.reconfigure(encoding="utf-8")',
    'sys.stdout.write(rd.pages[pg].extract_text() or "")',
  ].join('; ');
  const raw = execFileSync(pythonBin, ['-c', py, path.resolve(pdfPath), String(page1Based)], {
    encoding: 'utf8',
    shell: false,
    maxBuffer: 10 * 1024 * 1024,
  });
  let excerpt = raw;
  if (startMatch) {
    const idx = excerpt.toLowerCase().indexOf(startMatch.toLowerCase());
    if (idx >= 0) excerpt = excerpt.slice(idx);
  }
  // Keep raw kerning & broken ordering intact! Only collapse hard CRLF/tabs to spaces so TTS reads it faithfully.
  const display = excerpt.replace(/\r/g, '').trim();
  const compact = display.replace(/\s+/g, ' ').trim();
  if (!compact) {
    return {
      text: `No extractable text found on page ${page1Based} of this original PDF. Because it contains no embedded text layer, a screen reader receives silence or announces an empty page until OCR or accessible authoring is applied.`,
      emptyPdfText: true,
    };
  }
  return { text: trimToWords(compact, maxWords), emptyPdfText: false };
}

function loadPlaywright() {
  const cands = [
    path.join(REPO_ROOT, 'desktop', 'mcp', 'runtime', 'node_modules', 'playwright-core'),
    path.join(REPO_ROOT, 'node_modules', 'playwright-core'),
    path.join(REPO_ROOT, 'node_modules', 'playwright'),
  ];
  for (const c of cands) {
    if (fs.existsSync(c)) return require(c);
  }
  throw new Error('Playwright not found locally.');
}

const INTERACTIVE_OR_STEM_ROLES = new Set([
  'link',
  'button',
  'textbox',
  'searchbox',
  'spinbutton',
  'checkbox',
  'radio',
  'combobox',
  'listbox',
  'math',
  'Math',
  'MathMLMath',
]);

function serializeAxTreeToSpeech(nodes, afterMatch, maxWords) {
  const byId = new Map();
  for (const n of nodes || []) if (n && n.nodeId !== undefined) byId.set(n.nodeId, n);
  const roleOf = (n) => String((n && n.role && n.role.value) || '').trim();
  const nameOf = (n) => String((n && n.name && n.name.value) || '').replace(/\s+/g, ' ').trim();
  const valueOf = (n) => String((n && n.value && n.value.value !== undefined) ? n.value.value : '').replace(/\s+/g, ' ').trim();
  const propOf = (n, k) => {
    const p = (n && Array.isArray(n.properties)) ? n.properties.find((x) => x && x.name === k) : null;
    return p && p.value ? p.value.value : undefined;
  };

  function collectStaticText(nodeId, out, seen) {
    if (!nodeId || seen.has(nodeId)) return;
    seen.add(nodeId);
    const n = byId.get(nodeId);
    if (!n || n.ignored) {
      for (const cid of (n && n.childIds) || []) collectStaticText(cid, out, seen);
      return;
    }
    const r = roleOf(n);
    if (r === 'StaticText') {
      const nm = nameOf(n);
      if (nm) out.push(nm);
      return;
    }
    for (const cid of (n.childIds || [])) collectStaticText(cid, out, seen);
  }

  function hasInteractiveOrStemDescendant(nodeId, seen) {
    if (!nodeId || seen.has(nodeId)) return false;
    seen.add(nodeId);
    const n = byId.get(nodeId);
    if (!n) return false;
    for (const cid of (n.childIds || [])) {
      const c = byId.get(cid);
      if (!c) continue;
      if (!c.ignored && INTERACTIVE_OR_STEM_ROLES.has(roleOf(c))) return true;
      if (hasInteractiveOrStemDescendant(cid, seen)) return true;
    }
    return false;
  }

  function countTableDimensions(tableNodeId) {
    let rows = 0;
    let cols = 0;
    const seen = new Set();
    function scan(id) {
      if (!id || seen.has(id)) return;
      seen.add(id);
      const n = byId.get(id);
      if (!n) return;
      const r = roleOf(n);
      if (r === 'row') {
        rows += 1;
        let rowCols = 0;
        for (const cid of (n.childIds || [])) {
          const c = byId.get(cid);
          if (!c || c.ignored) continue;
          const cr = roleOf(c);
          if (cr === 'cell' || cr === 'columnheader' || cr === 'rowheader' || cr === 'gridcell') rowCols += 1;
        }
        if (rowCols > cols) cols = rowCols;
        return;
      }
      for (const cid of (n.childIds || [])) scan(cid);
    }
    scan(tableNodeId);
    return { rows, cols };
  }

  const root = (nodes || []).find((n) => roleOf(n) === 'main') || (nodes || [])[0];
  const segments = [];
  const visited = new Set();
  const roleStats = {};
  const bump = (r) => { roleStats[r] = (roleStats[r] || 0) + 1; };

  const labeledControlNames = new Set();
  for (const n of nodes || []) {
    if (!n || n.ignored) continue;
    const rr = roleOf(n);
    if (rr === 'textbox' || rr === 'searchbox' || rr === 'spinbutton' || rr === 'checkbox' || rr === 'radio' || rr === 'combobox' || rr === 'listbox') {
      const lbl = nameOf(n).toLowerCase();
      if (lbl) labeledControlNames.add(lbl);
    }
  }

  function pushSentence(str) {
    const clean = String(str || '').replace(/\s+/g, ' ').trim();
    if (!clean) return;
    segments.push(/[.!?:]$/.test(clean) ? clean : `${clean}.`);
  }

  function walk(nodeId) {
    if (!nodeId || visited.has(nodeId)) return;
    visited.add(nodeId);
    const n = byId.get(nodeId);
    if (!n || n.ignored) {
      for (const cid of (n && n.childIds) || []) walk(cid);
      return;
    }
    const r = roleOf(n);
    const nm = nameOf(n);

    if (r === 'main') {
      bump('main');
      pushSentence('Main landmark');
    } else if (r === 'heading') {
      const lvl = propOf(n, 'level') || 2;
      if (nm) {
        bump('heading');
        pushSentence(`Heading level ${lvl}: ${nm}`);
      }
      return;
    } else if (r === 'table') {
      bump('table');
      const dims = countTableDimensions(nodeId);
      const dimTxt = dims.rows > 0 ? ` (${dims.rows} rows${dims.cols > 0 ? `, ${dims.cols} columns` : ''})` : '';
      if (nm) pushSentence(`Table: ${nm}${dimTxt}`);
      else if (dimTxt) pushSentence(`Table${dimTxt}`);
    } else if (r === 'columnheader') {
      if (nm) {
        bump('columnheader');
        pushSentence(`Column header: ${nm}`);
      }
      return;
    } else if (r === 'rowheader') {
      if (nm) {
        bump('rowheader');
        pushSentence(`Row header: ${nm}`);
      }
      return;
    } else if (r === 'cell' || r === 'gridcell') {
      if (hasInteractiveOrStemDescendant(nodeId, new Set())) {
        for (const cid of (n.childIds || [])) walk(cid);
      } else if (nm) {
        pushSentence(nm);
      }
      return;
    } else if (r === 'link') {
      bump('link');
      let label = nm;
      if (!label) {
        const parts = [];
        collectStaticText(nodeId, parts, new Set());
        label = parts.join(' ').trim();
      }
      pushSentence(`Link: ${label || 'unlabeled'}`);
      return;
    } else if (r === 'button') {
      bump('button');
      const pressed = propOf(n, 'pressed');
      const suffix = pressed === true || pressed === 'true' ? ', pressed' : '';
      pushSentence(`Button: ${nm || 'unlabeled'}${suffix}`);
      return;
    } else if (r === 'textbox' || r === 'searchbox' || r === 'spinbutton') {
      bump(r);
      const val = valueOf(n);
      const req = propOf(n, 'required');
      const labelWord = r === 'searchbox' ? 'Search field' : (r === 'spinbutton' ? 'Number field' : 'Text field');
      const extras = [];
      if (req === true || req === 'true') extras.push('required');
      if (val) extras.push(`value ${val}`);
      pushSentence(`${labelWord}: ${nm || 'unlabeled'}${extras.length ? ', ' + extras.join(', ') : ''}`);
      return;
    } else if (r === 'checkbox') {
      bump('checkbox');
      const checked = propOf(n, 'checked');
      const state = checked === 'mixed' ? 'partially checked' : (checked === true || checked === 'true' ? 'checked' : 'unchecked');
      pushSentence(`Checkbox: ${nm || 'unlabeled'}, ${state}`);
      return;
    } else if (r === 'radio') {
      bump('radio');
      const checked = propOf(n, 'checked');
      const state = (checked === true || checked === 'true') ? 'selected' : 'not selected';
      pushSentence(`Radio button: ${nm || 'unlabeled'}, ${state}`);
      return;
    } else if (r === 'combobox' || r === 'listbox') {
      bump(r);
      const val = valueOf(n);
      const req = propOf(n, 'required');
      const labelWord = r === 'listbox' ? 'List box' : 'Combo box';
      const extras = [];
      if (req === true || req === 'true') extras.push('required');
      if (val) extras.push(`selected ${val}`);
      pushSentence(`${labelWord}: ${nm || 'unlabeled'}${extras.length ? ', ' + extras.join(', ') : ''}`);
      return;
    } else if (r === 'math' || r === 'Math' || r === 'MathMLMath') {
      bump('math');
      let expr = nm;
      if (!expr) {
        const parts = [];
        collectStaticText(nodeId, parts, new Set());
        expr = parts.join(' ').trim();
      }
      pushSentence(`Math: ${expr || 'equation'}`);
      return;
    } else if (r === 'LabelText') {
      const parts = [];
      collectStaticText(nodeId, parts, new Set());
      const lbl = parts.join(' ').replace(/\s+/g, ' ').trim();
      if (lbl && labeledControlNames.has(lbl.toLowerCase())) return;
      if (lbl) pushSentence(lbl);
      return;
    } else if (r === 'image' || r === 'img') {
      if (nm) {
        bump('image');
        pushSentence(`Graphic: ${nm}`);
      }
      return;
    } else if (r === 'paragraph' || r === 'listitem') {
      if (hasInteractiveOrStemDescendant(nodeId, new Set())) {
        for (const cid of (n.childIds || [])) walk(cid);
        return;
      }
      const parts = [];
      collectStaticText(nodeId, parts, new Set());
      const txt = parts.join(' ').replace(/\s+/g, ' ').trim();
      if (txt) pushSentence(txt);
      return;
    } else if (r === 'StaticText' && nm) {
      if (labeledControlNames.has(nm.toLowerCase())) {
        const parentIsCtrl = (nodes || []).some((p) => p && Array.isArray(p.childIds) && p.childIds.includes(nodeId) && (roleOf(p) === 'LabelText' || roleOf(p) === 'generic' || roleOf(p) === 'form'));
        if (parentIsCtrl) return;
      }
      segments.push(nm);
      return;
    }

    for (const cid of (n.childIds || [])) walk(cid);
  }

  if (root) walk(root.nodeId);

  let selected = segments;
  if (afterMatch) {
    const needle = afterMatch.toLowerCase();
    const segIdx = segments.findIndex((s) => s.toLowerCase().includes(needle));
    if (segIdx >= 0) selected = segments.slice(segIdx);
  }
  const joined = selected.join(' ').replace(/\s+/g, ' ').replace(/\. \./g, '.').trim();
  return {
    axNodeCount: (nodes || []).length,
    roleStats,
    transcript: trimToWords(joined, maxWords),
  };
}

async function extractLiveAxTreeTranscript(htmlPath, afterMatch, maxWords) {
  const pw = loadPlaywright();
  const browser = await pw.chromium.launch({ headless: true });
  try {
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const page = await context.newPage();
    const url = 'file:///' + path.resolve(htmlPath).replace(/\\/g, '/');
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });
    const client = await context.newCDPSession(page);
    const { nodes } = await client.send('Accessibility.getFullAXTree');
    return serializeAxTreeToSpeech(nodes || [], afterMatch, maxWords);
  } finally {
    await browser.close().catch(() => {});
  }
}

function synthesizeMp3(pythonBin, ffmpegBin, ffprobeBin, voiceModel, text, outMp3Path, opts = {}) {
  if (!fs.existsSync(voiceModel)) {
    throw new Error(`Local Piper voice model not found: ${voiceModel}`);
  }
  const maxBytes = opts.maxMp3Bytes !== undefined ? opts.maxMp3Bytes : MAX_MP3_BYTES;
  const tmpWav = path.join(os.tmpdir(), `alloflow_demo_${Date.now()}_${Math.random().toString(16).slice(2)}.wav`);
  try {
    fs.mkdirSync(path.dirname(outMp3Path), { recursive: true });
    const pyPiper = [
      'import sys, wave',
      'from piper import PiperVoice',
      'model_path, out_wav = sys.argv[1], sys.argv[2]',
      'text = sys.stdin.buffer.read().decode("utf-8").strip()',
      'voice = PiperVoice.load(model_path)',
      'with wave.open(out_wav, "wb") as wf:',
      '    voice.synthesize_wav(text, wf)',
    ].join('\n');
    execFileSync(
      pythonBin,
      ['-c', pyPiper, path.resolve(voiceModel), tmpWav],
      {
        input: text,
        encoding: 'utf8',
        shell: false,
        timeout: 180000,
      }
    );
    let bytes = 0;
    const bitrates = maxBytes > 0 ? ['48k', '40k', '32k', '24k'] : ['48k'];
    for (const br of bitrates) {
      execFileSync(
        ffmpegBin,
        ['-y', '-loglevel', 'error', '-i', tmpWav, '-ac', '1', '-ar', '22050', '-b:a', br, outMp3Path],
        { shell: false, timeout: 60000 }
      );
      bytes = fs.statSync(outMp3Path).size;
      if (maxBytes <= 0 || bytes <= maxBytes) break;
    }
    let durationSec = null;
    try {
      const out = execFileSync(
        ffprobeBin,
        ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=noprint_wrappers=1:nokey=1', outMp3Path],
        { encoding: 'utf8', shell: false, timeout: 15000 }
      ).trim();
      const val = parseFloat(out);
      if (Number.isFinite(val)) durationSec = +val.toFixed(1);
    } catch (_) {
      durationSec = null;
    }
    return { bytes, durationSec };
  } finally {
    if (fs.existsSync(tmpWav)) {
      try { fs.unlinkSync(tmpWav); } catch (_) {}
    }
  }
}

async function runSingleDemo(item) {
  const pythonBin = resolvePythonBin(item.pythonBin);
  const ffmpegBin = item.ffmpegBin || 'ffmpeg';
  const ffprobeBin = item.ffprobeBin || 'ffprobe';
  const maxWords = item.maxWords || 90;
  const pdfPage = item.pdfPage || 1;
  const voice = resolveVoiceModel(item.voiceModel || '', item.voiceLang || 'en');
  if (!/^[a-zA-Z0-9._-]+$/.test(item.prefix || '')) {
    throw new Error(`Invalid prefix: ${item.prefix}`);
  }
  fs.mkdirSync(item.outDir, { recursive: true });

  const beforeRaw = extractRawPdfText(pythonBin, item.origPdf, pdfPage, item.beforeStartMatch || '', maxWords);
  const beforeText = typeof beforeRaw === 'string' ? beforeRaw : beforeRaw.text;
  const beforeEmptyPdfText = typeof beforeRaw === 'object' ? Boolean(beforeRaw.emptyPdfText) : false;
  const axResult = await extractLiveAxTreeTranscript(item.html, item.afterMatch || '', maxWords);
  const afterText = axResult.transcript;

  const lexBefore = applyLexiconForTts(beforeText, { enabled: item.useLexicon !== false });
  const lexAfter = applyLexiconForTts(afterText, { enabled: item.useLexicon !== false });

  const beforeMp3 = path.join(item.outDir, `${item.prefix}_before_raw.mp3`);
  const afterMp3 = path.join(item.outDir, `${item.prefix}_after_accessible.mp3`);
  const beforeVtt = path.join(item.outDir, `${item.prefix}_before_raw.vtt`);
  const afterVtt = path.join(item.outDir, `${item.prefix}_after_accessible.vtt`);

  const beforeAudio = synthesizeMp3(pythonBin, ffmpegBin, ffprobeBin, voice.path, lexBefore.text, beforeMp3, { maxMp3Bytes: item.maxMp3Bytes });
  const afterAudio = synthesizeMp3(pythonBin, ffmpegBin, ffprobeBin, voice.path, lexAfter.text, afterMp3, { maxMp3Bytes: item.maxMp3Bytes });

  fs.writeFileSync(beforeVtt, buildWebVtt(beforeText, beforeAudio.durationSec), 'utf8');
  fs.writeFileSync(afterVtt, buildWebVtt(afterText, afterAudio.durationSec), 'utf8');

  const meta = {
    schema: 'alloflow.before_after_audio_demo.v2',
    prefix: item.prefix,
    title: item.title || item.prefix,
    pdfPage,
    voiceModel: voice.voiceModel,
    requestedLang: voice.requestedLang,
    voiceFallbackUsed: voice.fallbackUsed,
    ...(voice.note ? { voiceFallbackNote: voice.note } : {}),
    lexiconApplied: item.useLexicon !== false,
    lexiconReplacements: { before: lexBefore.replacements, after: lexAfter.replacements },
    axNodeCount: axResult.axNodeCount,
    axRoleStats: axResult.roleStats,
    beforeFile: path.basename(beforeMp3),
    beforeVttFile: path.basename(beforeVtt),
    beforeBytes: beforeAudio.bytes,
    beforeDurationSec: beforeAudio.durationSec,
    beforeEmptyPdfText,
    beforeTranscript: beforeText,
    afterFile: path.basename(afterMp3),
    afterVttFile: path.basename(afterVtt),
    afterBytes: afterAudio.bytes,
    afterDurationSec: afterAudio.durationSec,
    afterTranscript: afterText,
    advisoryOnly: true,
    complianceClaim: false,
    disclosure: 'Offline Piper TTS read-aloud of raw original PDF text extraction vs. Chromium live Accessibility Tree on the remediated HTML — simulated AT pre-flight demonstration, not a substitute for human NVDA/JAWS/VoiceOver testing.',
  };

  const manPath = path.join(item.outDir, 'audio_demo_manifest.json');
  let manifest = { schema: 'alloflow.audio_demo_manifest.v1', demos: [] };
  if (fs.existsSync(manPath)) {
    try { manifest = JSON.parse(fs.readFileSync(manPath, 'utf8')); } catch (_) {}
  }
  manifest.demos = (manifest.demos || []).filter((d) => d.prefix !== item.prefix);
  manifest.demos.push(meta);
  fs.writeFileSync(manPath, JSON.stringify(manifest, null, 2) + '\n', 'utf8');
  return meta;
}

async function runBatch(batchFile, defaults = {}) {
  const raw = JSON.parse(fs.readFileSync(path.resolve(batchFile), 'utf8'));
  const items = Array.isArray(raw) ? raw : (Array.isArray(raw.items) ? raw.items : []);
  if (!items.length) throw new Error('Batch manifest contains no items.');
  const results = [];
  for (const item of items) {
    // Strictly sequential: 1 Chromium/Piper instance at a time.
    results.push(await runSingleDemo({ ...defaults, ...item }));
  }
  return results;
}

async function main() {
  const args = parseArgs(process.argv);
  if (args.help) {
    printHelp();
    return;
  }

  if (args.batchFile) {
    const results = await runBatch(args.batchFile, {
      pythonBin: args.pythonBin,
      ffmpegBin: args.ffmpegBin,
      ffprobeBin: args.ffprobeBin,
      useLexicon: args.useLexicon,
      maxMp3Bytes: args.maxMp3Bytes,
    });
    if (args.json) console.log(JSON.stringify({ schema: 'alloflow.audio_demo_batch.v1', count: results.length, results }, null, 2));
    else console.log(`Built ${results.length} demo pair(s) sequentially.`);
    return;
  }

  if (args.textFile && args.outMp3) {
    const pythonBin = resolvePythonBin(args.pythonBin);
    const voice = resolveVoiceModel(args.voiceModel, args.voiceLang);
    const scriptText = fs.readFileSync(path.resolve(args.textFile), 'utf8').trim();
    const lex = applyLexiconForTts(scriptText, { enabled: args.useLexicon });
    const audio = synthesizeMp3(pythonBin, args.ffmpegBin, args.ffprobeBin, voice.path, lex.text, path.resolve(args.outMp3), { maxMp3Bytes: args.maxMp3Bytes });
    if (args.outVtt) {
      fs.mkdirSync(path.dirname(path.resolve(args.outVtt)), { recursive: true });
      fs.writeFileSync(path.resolve(args.outVtt), buildWebVtt(scriptText, audio.durationSec), 'utf8');
    }
    const summary = {
      schema: 'alloflow.audio_brief.v1',
      outMp3: path.basename(args.outMp3),
      ...(args.outVtt ? { outVtt: path.basename(args.outVtt) } : {}),
      voiceModel: voice.voiceModel,
      requestedLang: voice.requestedLang,
      voiceFallbackUsed: voice.fallbackUsed,
      lexiconApplied: args.useLexicon,
      lexiconReplacements: lex.replacements,
      bytes: audio.bytes,
      durationSec: audio.durationSec,
      advisoryOnly: true,
      complianceClaim: false,
    };
    if (args.json) console.log(JSON.stringify(summary, null, 2));
    else console.log(`Synthesized ${summary.outMp3}: ${summary.bytes}B (${summary.durationSec}s), voice=${summary.voiceModel}`);
    return;
  }

  if (!args.origPdf || !args.html || !args.outDir || !args.prefix) {
    printHelp();
    process.exit(2);
  }
  const meta = await runSingleDemo(args);
  if (args.json) {
    console.log(JSON.stringify(meta, null, 2));
  } else {
    console.log(`Built ${args.prefix}: before=${meta.beforeBytes}B (${meta.beforeDurationSec}s), after=${meta.afterBytes}B (${meta.afterDurationSec}s), voice=${meta.voiceModel}, axNodes=${meta.axNodeCount}`);
  }
}

if (require.main === module) {
  main().catch((err) => {
    console.error(err && err.stack ? err.stack : String(err));
    process.exit(1);
  });
}

module.exports = {
  DEFAULT_TTS_LEXICON,
  MAX_MP3_BYTES,
  parseArgs,
  resolvePythonBin,
  resolveVoiceModel,
  applyLexiconForTts,
  formatVttTimestamp,
  splitCaptionCues,
  buildWebVtt,
  serializeAxTreeToSpeech,
  extractRawPdfText,
  extractLiveAxTreeTranscript,
  synthesizeMp3,
  runSingleDemo,
  runBatch,
};
