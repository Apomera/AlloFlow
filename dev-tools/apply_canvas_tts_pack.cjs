#!/usr/bin/env node
'use strict';

/**
 * AlloFlow — 1-Command Canvas TTS Pack Showcase Applicator (Wave 58).
 *
 * Consumes a downloaded `alloflow.canvas_tts_pack.v1` JSON export from
 * `AlloFlow_Canvas_TTS_Studio.jsx`:
 *   1. Imports all clips into the mode-independent v5 shared narration cache and
 *      stitches gapless loudnorm MP3 + exact-timing WebVTT via `import_canvas_tts_pack.cjs`.
 *   2. Maps completed Executive Audio Brief jobs -> live Desktop showcase roots
 *      (`00_EXECUTIVE_AUDIO_BRIEF.mp3` + `.vtt`), updating clickable Karaoke cues,
 *      duration labels, and voice attribution in `index.html` / `00_START_HERE.html`.
 *   3. Maps completed dual-mode PPS multilingual jobs (`natural` + `accessible`) ->
 *      `<PPS_v9>/multilingual/<slug>/`, wiring the dual-track switcher into
 *      `accessible_<lang>.html` via `injectSyncedReadAlongPlayer`.
 *   4. Recomputes `SHA256SUMS.txt` on every touched showcase (preserving valid paths)
 *      and optionally runs `validate_showcase_package.cjs` on every touched showcase.
 *
 * Fail-closed target allowlist: never writes outside configured showcase roots.
 * Advisory helper only (`complianceClaim: false`).
 */

const crypto = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const Importer = require(path.join(__dirname, 'import_canvas_tts_pack.cjs'));
const ReaderBar = require(path.join(__dirname, '..', 'desktop', 'mcp', 'remediation_udl_reader_bar.cjs'));
const Validator = require(path.join(__dirname, 'validate_showcase_package.cjs'));

const DESKTOP_DEFAULT = 'C:\\Users\\cabba\\OneDrive\\Desktop';

function defaultShowcaseTargets(desktopDir = DESKTOP_DEFAULT) {
  return {
    brief_pps: path.join(desktopDir, 'AlloFlow-PPS-Evidence-Package-UPDATED-v9'),
    brief_usm: path.join(desktopDir, 'AlloFlow-USM-Roux-Showcase'),
    brief_binghamton: path.join(desktopDir, 'AlloFlow-Binghamton-Psych-Showcase'),
    brief_maine_hub: path.join(desktopDir, 'AlloFlow-Maine-Portfolio-Hub'),
    brief_federal: path.join(desktopDir, 'AlloFlow-Federal-A11y-Showcase'),
    brief_umaine: path.join(desktopDir, 'AlloFlow-Maine-Portfolio-Hub', 'umaine'),
    brief_maine_civic: path.join(desktopDir, 'AlloFlow-Maine-Civic-SMCC-Showcase'),
    brief_cast_aem: path.join(desktopDir, 'AlloFlow-CAST-AEM-Showcase'),
    brief_iris: path.join(desktopDir, 'AlloFlow-Iris-Network-Showcase'),
    brief_fpps: path.join(desktopDir, 'AlloFlow-FPPS-Evidence-Package'),
    brief_fpae: path.join(desktopDir, 'AlloFlow-FPAE-Evidence-Package'),
    brief_mecdhh: path.join(desktopDir, 'AlloFlow-MECDHH-GBSD-Showcase'),
  };
}

function escapeHtml(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function formatClock(sec) {
  const s = Math.max(0, Math.floor(Number(sec) || 0));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${r < 10 ? '0' : ''}${r}`;
}

function writeAtomic(targetPath, data) {
  fs.mkdirSync(path.dirname(targetPath), { recursive: true });
  const tmp = `${targetPath}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmp, data);
  fs.renameSync(tmp, targetPath);
}

function sha256File(filePath) {
  return crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');
}

/**
 * Update clickable karaoke cue buttons, duration badge, and voice note inside
 * an existing `#exec-karaoke` section in `index.html` / `00_START_HERE.html`.
 */
function updateExecBriefHtml(html, { vttText, durationSec, mp3Bytes, model, voice }) {
  const cues = ReaderBar.parseWebVttCues(vttText);
  if (!cues.length) return { html, updated: false };

  let out = String(html || '');
  const clock = formatClock(durationSec);
  const kib = (mp3Bytes / 1024).toFixed(1);
  let matched = false;

  // Format A: Wave 56/57/58 standard `.allo-karaoke-cues`
  const alloRe = /(<div\s+class="allo-karaoke-cues"[^>]*>)[\s\S]*?(<\/div>)/i;
  if (alloRe.test(out)) {
    const cueButtons = cues.map((c) => (
      `<button type="button" class="allo-karaoke-cue" data-start="${c.start}" data-end="${c.end}"><span class="allo-karaoke-time">${escapeHtml(formatClock(c.start))}</span><span>${escapeHtml(c.text)}</span></button>`
    )).join('');
    out = out.replace(alloRe, `<div class="allo-karaoke-cues" role="group" aria-label="Clickable transcript cues (${cues.length} sentences)">${cueButtons}</div>`);
    matched = true;
  }

  // Format B: PPS v9 Wave 56 `.w56-k-wrap` (`id="exec-karaoke-cues"`)
  const w56Re = /(<div\s+class="w56-k-wrap"\s+id="exec-karaoke-cues"[^>]*>)[\s\S]*?(<\/div>)/i;
  if (w56Re.test(out)) {
    const w56Buttons = cues.map((c, idx) => (
      `    <button type="button" class="w56-k-cue" data-cue-idx="${idx}" data-start="${c.start.toFixed(3)}" data-end="${c.end.toFixed(3)}"><span class="w56-k-time">${escapeHtml(formatClock(c.start))}</span><span>${escapeHtml(c.text)}</span></button>`
    )).join('\n');
    out = out.replace(w56Re, `$1\n${w56Buttons}\n  $2`);
    out = out.replace(/(<span\s+id="exec-audio-status"[^>]*>)\d+\s+synced (?:cues|sentences) ready(<\/span>)/i, `$1${cues.length} synced sentences ready$2`);
    matched = true;
  }

  // Format C: Binghamton `.karaoke-list` (`id="exec-karaoke-list"`)
  const bingRe = /(<ol\s+class="karaoke-list"\s+id="exec-karaoke-list"[^>]*>)[\s\S]*?(<\/ol>)/i;
  if (bingRe.test(out)) {
    const padClock = (sec) => {
      const s = Math.max(0, Math.floor(Number(sec) || 0));
      return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
    };
    const bingItems = cues.map((c, idx) => (
      `        <li><button type="button" class="k-cue" data-start="${c.start.toFixed(3)}" data-end="${c.end.toFixed(3)}" data-idx="${idx}"><span class="k-time">${escapeHtml(padClock(c.start))}</span>${escapeHtml(c.text)}</button></li>`
    )).join('\n');
    out = out.replace(bingRe, `$1\n${bingItems}\n      $2`);
    matched = true;
  }

  if (!matched) return { html: out, updated: false };

  // Refresh duration clock & Piper attribution across the executive audio section
  out = out.replace(
    /(<section\b[^>]*(?:id="exec-karaoke"|data-wave56-karaoke="1"|data-allo-exec-audio="1")[\s\S]*?<\/section>)/i,
    (sec) => sec
      .replace(/Executive Audio Brief(?:ing)? \(\d+:\d{2}(?:,\s*[\d.]+\s*KiB)?\)/g, `Executive Audio Brief (${clock}, ${kib} KiB)`)
      .replace(/Executive Portfolio Audio Briefing \(\d+:\d{2}\)/g, `Executive Portfolio Audio Briefing (${clock})`)
      .replace(/Overview\) \(\d+:\d{2}\)/g, `Overview) (${clock})`)
      .replace(/local Piper TTS <code>[^<]+<\/code>, [\d.]+ KiB/gi, `Gemini TTS <code>${escapeHtml(model)}</code> (${escapeHtml(voice)}), ${kib} KiB`)
      .replace(/local Piper TTS <code>[^<]+<\/code>/gi, `Gemini TTS <code>${escapeHtml(model)}</code> (${escapeHtml(voice)})`)
      .replace(/Offline Piper TTS \(<code>[^<]+<\/code>\) &middot; \d+:\d{2} &middot; [\d.]+ KiB/gi, `Gemini TTS (<code>${escapeHtml(model)}</code> &middot; ${escapeHtml(voice)}) &middot; ${clock} &middot; ${kib} KiB`)
      .replace(/Gemini TTS <code>[^<]+<\/code> \([^)]+\), [\d.]+ KiB/gi, `Gemini TTS <code>${escapeHtml(model)}</code> (${escapeHtml(voice)}), ${kib} KiB`)
      .replace(/Draft synthetic narration \(<code>en_US-amy-medium<\/code>\)/gi, `Studio-grade narration (<code>${escapeHtml(model)}</code> &middot; ${escapeHtml(voice)}, ${clock}, ${kib} KiB)`)
      .replace(/<code>en_US-amy-medium<\/code>/gi, `<code>${escapeHtml(model)}</code> (${escapeHtml(voice)})`)
  );
  return { html: out, updated: out !== html, cueCount: cues.length };
}

/**
 * Rebuild SHA256SUMS.txt cleanly for a showcase root directory (excluding SHA256SUMS.txt itself).
 */
function rebuildSha256Sums(rootDir) {
  const base = path.resolve(rootDir);
  const entries = [];
  function walk(dir) {
    for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
      if (ent.name === '.git' || ent.name === 'node_modules') continue;
      const full = path.join(dir, ent.name);
      if (ent.isDirectory()) walk(full);
      else if (ent.isFile()) {
        const rel = path.relative(base, full).replace(/\\/g, '/');
        if (rel === 'SHA256SUMS.txt') continue;
        entries.push({ rel, hash: sha256File(full) });
      }
    }
  }
  walk(base);
  entries.sort((a, b) => (a.rel < b.rel ? -1 : a.rel > b.rel ? 1 : 0));
  const content = entries.map((e) => `${e.hash}  ${e.rel}`).join('\n') + '\n';
  writeAtomic(path.join(base, 'SHA256SUMS.txt'), content);
  return entries.length;
}

function resolveShowcaseRootForSha(targetDir, desktopDir) {
  // For nested sub-showcases like Maine-Portfolio-Hub/umaine, SHA256SUMS.txt lives at the hub root
  const direct = path.join(targetDir, 'SHA256SUMS.txt');
  if (fs.existsSync(direct)) return targetDir;
  const parent = path.dirname(targetDir);
  if (path.resolve(parent) !== path.resolve(desktopDir) && fs.existsSync(path.join(parent, 'SHA256SUMS.txt'))) {
    return parent;
  }
  return targetDir;
}

function applyCanvasTtsPack(opts = {}) {
  const desktopDir = path.resolve(opts.desktopDir || DESKTOP_DEFAULT);
  const targets = { ...defaultShowcaseTargets(desktopDir), ...(opts.targets || {}) };
  const ppsMultilingualDir = path.resolve(opts.ppsMultilingualDir || path.join(targets.brief_pps, 'multilingual'));
  const stagingDir = path.resolve(opts.stagingDir || fs.mkdtempSync(path.join(os.tmpdir(), 'alloflow-canvas-apply-')));
  const cleanupStaging = !opts.stagingDir;
  const dryRun = Boolean(opts.dryRun);

  try {
    const importRep = Importer.importCanvasTtsPack({
      packPath: opts.packPath,
      packData: opts.packData,
      outDir: stagingDir,
      stateDir: opts.stateDir,
      runtimeHash: opts.runtimeHash || 'canvas-tts-v1',
      loudnorm: opts.loudnorm !== false,
    });

    const packModel = String((opts.packData && opts.packData.model) || opts.model || 'gemini-2.5-flash-preview-tts');
    const packVoice = String((opts.packData && opts.packData.voice) || opts.voice || 'Kore');

    const briefsApplied = [];
    const mlPaired = new Map();
    const touchedRoots = new Set();

    for (const out of importRep.outputs) {
      if (targets[out.jobId]) {
        const destDir = path.resolve(targets[out.jobId]);
        if (!fs.existsSync(destDir)) continue;
        const mp3Dest = path.join(destDir, '00_EXECUTIVE_AUDIO_BRIEF.mp3');
        const vttDest = path.join(destDir, '00_EXECUTIVE_AUDIO_BRIEF.vtt');
        const vttText = fs.readFileSync(out.vttPath, 'utf8');
        const htmlUpdated = [];

        if (!dryRun) {
          writeAtomic(mp3Dest, fs.readFileSync(out.mp3Path));
          writeAtomic(vttDest, vttText);
          for (const fname of ['index.html', '00_START_HERE.html']) {
            const hp = path.join(destDir, fname);
            if (!fs.existsSync(hp)) continue;
            const res = updateExecBriefHtml(fs.readFileSync(hp, 'utf8'), {
              vttText,
              durationSec: out.durationSec,
              mp3Bytes: out.mp3Bytes,
              model: packModel,
              voice: packVoice,
            });
            if (res.updated) {
              writeAtomic(hp, res.html);
              htmlUpdated.push(fname);
            }
          }
          touchedRoots.add(resolveShowcaseRootForSha(destDir, desktopDir));
        }

        briefsApplied.push({
          jobId: out.jobId,
          destDir,
          durationSec: out.durationSec,
          mp3Bytes: out.mp3Bytes,
          cueCount: out.cueCount,
          htmlUpdated,
        });
        continue;
      }

      // Match pps/<slug>/audio_<lang>_(natural|accessible)
      const relNorm = path.relative(stagingDir, out.mp3Path).replace(/\\/g, '/');
      const m = /^pps\/([A-Za-z0-9._-]+)\/audio_([a-z]{2,4})_(natural|accessible)\.mp3$/i.exec(relNorm);
      if (m) {
        const [, slug, lang, mode] = m;
        const key = `${slug}|${lang}`;
        if (!mlPaired.has(key)) mlPaired.set(key, { slug, lang, natural: null, accessible: null });
        mlPaired.get(key)[mode] = out;
      }
    }

    const multilingualApplied = [];
    for (const entry of mlPaired.values()) {
      const docDir = path.join(ppsMultilingualDir, entry.slug);
      if (!fs.existsSync(docDir)) continue;
      const tracks = [];
      if (entry.natural) {
        const natMp3 = `audio_${entry.lang}_natural.mp3`;
        const natVtt = `audio_${entry.lang}_natural.vtt`;
        if (!dryRun) {
          writeAtomic(path.join(docDir, natMp3), fs.readFileSync(entry.natural.mp3Path));
          writeAtomic(path.join(docDir, natVtt), fs.readFileSync(entry.natural.vttPath));
          // Also upgrade default audio_<lang>.mp3 if present so legacy links immediately play Gemini voice
          const legacyMp3 = path.join(docDir, `audio_${entry.lang}.mp3`);
          if (fs.existsSync(legacyMp3)) writeAtomic(legacyMp3, fs.readFileSync(entry.natural.mp3Path));
        }
        tracks.push({
          id: 'natural',
          label: 'Natural Voice',
          audioSrc: natMp3,
          vttSrc: natVtt,
          srclang: entry.lang,
          trackLabel: `${entry.lang.toUpperCase()} captions`,
          vttText: fs.readFileSync(entry.natural.vttPath, 'utf8'),
        });
      }
      if (entry.accessible) {
        const accMp3 = `audio_${entry.lang}_accessible.mp3`;
        const accVtt = `audio_${entry.lang}_accessible.vtt`;
        if (!dryRun) {
          writeAtomic(path.join(docDir, accMp3), fs.readFileSync(entry.accessible.mp3Path));
          writeAtomic(path.join(docDir, accVtt), fs.readFileSync(entry.accessible.vttPath));
        }
        tracks.push({
          id: 'accessible',
          label: 'Screen-Reader Cues',
          audioSrc: accMp3,
          vttSrc: accVtt,
          srclang: entry.lang,
          trackLabel: `${entry.lang.toUpperCase()} screen-reader captions`,
          vttText: fs.readFileSync(entry.accessible.vttPath, 'utf8'),
        });
      }

      const htmlPath = path.join(docDir, `accessible_${entry.lang}.html`);
      let htmlInjected = false;
      if (!dryRun && tracks.length && fs.existsSync(htmlPath)) {
        const origHtml = fs.readFileSync(htmlPath, 'utf8');
        if (!origHtml.includes('data-allo-karaoke="1"')) {
          const updatedHtml = ReaderBar.injectSyncedReadAlongPlayer(origHtml, {
            id: `allo-gemini-karaoke-${entry.lang}`,
            label: `Listen & Read Along (${entry.lang.toUpperCase()} · Gemini TTS)`,
            tracks,
          });
          if (updatedHtml !== origHtml) {
            writeAtomic(htmlPath, updatedHtml);
            htmlInjected = true;
          }
        }
      }
      if (!dryRun) touchedRoots.add(resolveShowcaseRootForSha(targets.brief_pps, desktopDir));
      multilingualApplied.push({
        slug: entry.slug,
        lang: entry.lang,
        modes: tracks.map((t) => t.id),
        htmlInjected,
      });
    }

    const shaUpdated = [];
    const validations = [];
    if (!dryRun) {
      for (const root of touchedRoots) {
        if (fs.existsSync(path.join(root, 'SHA256SUMS.txt'))) {
          const count = rebuildSha256Sums(root);
          shaUpdated.push({ root, fileCount: count });
        }
        if (opts.validate) {
          const v = Validator.validateShowcasePackage({ dir: root });
          validations.push({ root, ok: v.ok, blockers: v.blockers.length, warnings: v.warnings.length });
        }
      }
    }

    return {
      ok: true,
      dryRun,
      importSummary: {
        clipsImported: importRep.clipsImported,
        clipsReused: importRep.clipsReused,
        clipsInvalid: importRep.clipsInvalid.length,
        jobsRendered: importRep.jobsRendered,
        jobsTotal: importRep.jobsTotal,
      },
      briefsApplied,
      multilingualApplied,
      shaUpdated,
      validations,
      advisoryOnly: true,
      complianceClaim: false,
    };
  } finally {
    if (cleanupStaging) {
      try { fs.rmSync(stagingDir, { recursive: true, force: true }); } catch (_) {}
    }
  }
}

function parseCliArgs(argv) {
  const out = { packPath: '', stateDir: '', dryRun: false, validate: false, json: false };
  for (let i = 2; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === '--pack') out.packPath = argv[++i] || '';
    else if (a === '--state-dir') out.stateDir = argv[++i] || '';
    else if (a === '--dry-run') out.dryRun = true;
    else if (a === '--validate') out.validate = true;
    else if (a === '--json') out.json = true;
    else if (a === '--help' || a === '-h') out.help = true;
  }
  return out;
}

if (require.main === module) {
  const args = parseCliArgs(process.argv);
  if (args.help || !args.packPath) {
    console.log('Usage: node dev-tools/apply_canvas_tts_pack.cjs --pack <downloaded.json> [--state-dir <dir>] [--dry-run] [--validate] [--json]');
    process.exit(args.help ? 0 : 2);
  }
  const rep = applyCanvasTtsPack(args);
  if (args.json) {
    console.log(JSON.stringify(rep, null, 2));
  } else {
    console.log(`Applied Canvas TTS pack: ${rep.briefsApplied.length} executive brief(s), ${rep.multilingualApplied.length} multilingual doc/lang pair(s), ${rep.shaUpdated.length} SHA256SUMS refreshed.`);
  }
}

module.exports = {
  defaultShowcaseTargets,
  updateExecBriefHtml,
  rebuildSha256Sums,
  applyCanvasTtsPack,
};
