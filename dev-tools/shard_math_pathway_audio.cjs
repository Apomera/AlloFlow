#!/usr/bin/env node
'use strict';
// Splits packets_pathway_narration_audio.js (290 Vertex AI Gemini 3.8 Flash TTS Kore clips)
// into 5 small lazy-loaded shards under packets_math_pathway_audio/:
//   - common.js       (Placement items + Strategy Wall cards)
//   - steps_01_05.js  (Steps 1-5 prompts, hints, worked models, capstones)
//   - steps_06_10.js  (Steps 6-10)
//   - steps_11_14.js  (Steps 11-14)
//   - steps_15_18.js  (Steps 15-18)
//   - steps_19_20.js  (Steps 19-20)
// Each shard merges directly into window.AlloPathwayNarrationAudio.{clips, aliases}.
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'packets_math_pathway_audio');
const MIRRORS = ['desktop/web-app/public', 'desktop/app-build', 'desktop/web-app/build'];

function shardForStep(step) {
  const s = Number(step) || 0;
  if (s >= 1 && s <= 5) return 'steps_01_05';
  if (s >= 6 && s <= 10) return 'steps_06_10';
  if (s >= 11 && s <= 14) return 'steps_11_14';
  if (s >= 15 && s <= 18) return 'steps_15_18';
  if (s >= 19 && s <= 20) return 'steps_19_20';
  return 'common';
}

function main() {
  const cli = require(path.join(ROOT, 'dev-tools', 'upgrade_pathway_story_vertex_tts.cjs'));
  const mathBank = require(path.join(ROOT, 'packets_math_pathway_bank.js'));
  const monoPath = path.join(ROOT, 'packets_pathway_narration_audio.js');
  const sb = {};
  if (fs.existsSync(OUT_DIR)) {
    for (const name of fs.readdirSync(OUT_DIR).filter((f) => f.endsWith('.js')).sort()) {
      new Function('window', 'module', fs.readFileSync(path.join(OUT_DIR, name), 'utf8')).call(sb, sb, undefined);
    }
  }
  if (fs.existsSync(monoPath)) {
    new Function('window', 'module', fs.readFileSync(monoPath, 'utf8')).call(sb, sb, undefined);
  }
  const srcBank = sb.AlloPathwayNarrationAudio || { clips: {}, aliases: {} };
  if (!Object.keys(srcBank.clips || {}).length) {
    throw new Error('No source math audio clips found in packets_pathway_narration_audio.js or packets_math_pathway_audio/');
  }

  const shards = {
    common: { clips: {}, aliases: {} },
    steps_01_05: { clips: {}, aliases: {} },
    steps_06_10: { clips: {}, aliases: {} },
    steps_11_14: { clips: {}, aliases: {} },
    steps_15_18: { clips: {}, aliases: {} },
    steps_19_20: { clips: {}, aliases: {} },
  };
  const assigned = new Set();

  function put(shardName, rawText) {
    const rawTrim = String(rawText || '').trim();
    const spoken = cli.mathTextToSpeech(rawTrim);
    if (!spoken) return;
    const clip = srcBank.clips[spoken] || srcBank.clips[rawTrim];
    if (!clip) return;
    shards[shardName].clips[spoken] = clip;
    if (rawTrim && rawTrim !== spoken) shards[shardName].aliases[rawTrim] = spoken;
    assigned.add(spoken);
  }

  // 1. Placement items + Strategy Wall cards -> common
  (mathBank.PLACEMENT_ITEMS || []).forEach((pl) => { if (pl && pl.prompt) put('common', pl.prompt); });
  (mathBank.STRATEGY_CARDS || []).forEach((sc) => {
    if (sc && sc.concrete) put('common', sc.concrete);
    if (sc && sc.visual) put('common', sc.visual);
  });

  // 2. Milestones & Capstones -> step-range shards
  (mathBank.MILESTONES || []).forEach((ms) => {
    const sh = shardForStep(ms.step);
    (ms.items || []).forEach((it) => {
      if (it.prompt) put(sh, it.prompt);
      if (it.hint) put(sh, it.hint);
    });
    (ms.miniLessonSteps || []).forEach((st) => put(sh, st));
  });
  const capByStep = mathBank.CAPSTONE_BY_STEP || {};
  Object.keys(capByStep).forEach((sKey) => {
    const sh = shardForStep(Number(sKey));
    const list = Array.isArray(capByStep[sKey]) ? capByStep[sKey] : [];
    list.forEach((cp) => {
      if (cp && cp.prompt) put(sh, cp.prompt);
      if (cp && cp.hint) put(sh, cp.hint);
    });
  });

  // Any remaining clips -> common so nothing is ever lost
  Object.keys(srcBank.clips || {}).forEach((k) => {
    if (!assigned.has(k)) shards.common.clips[k] = srcBank.clips[k];
  });

  fs.mkdirSync(OUT_DIR, { recursive: true });
  const header = '// Generated locally by dev-tools/shard_math_pathway_audio.cjs (Vertex AI Gemini 3.8 Flash TTS Kore).\n';
  for (const [name, data] of Object.entries(shards)) {
    const filename = `${name}.js`;
    const body = header
      + '(function (root) {\n  "use strict";\n'
      + `  var bank = root.AlloPathwayNarrationAudio || (root.AlloPathwayNarrationAudio = { model: ${JSON.stringify(srcBank.model || cli.MODEL)}, voice: ${JSON.stringify(srcBank.voice || cli.VOICE_MATH)}, made: ${JSON.stringify(srcBank.made || '')}, clips: {}, aliases: {}, shards: {} });\n`
      + '  if (!bank.clips) bank.clips = {};\n'
      + '  if (!bank.aliases) bank.aliases = {};\n'
      + '  if (!bank.shards) bank.shards = {};\n'
      + `  var part = ${JSON.stringify(data)};\n`
      + '  Object.keys(part.clips).forEach(function (k) { bank.clips[k] = part.clips[k]; });\n'
      + '  Object.keys(part.aliases).forEach(function (k) { bank.aliases[k] = part.aliases[k]; });\n'
      + `  bank.shards[${JSON.stringify(name)}] = true;\n`
      + '  if (typeof module !== "undefined" && module && module.exports) module.exports = part;\n'
      + '})(typeof window !== "undefined" ? window : globalThis);\n';
    const dest = path.join(OUT_DIR, filename);
    fs.writeFileSync(dest, body, 'utf8');
    for (const m of MIRRORS) {
      const mDir = path.join(ROOT, m, 'packets_math_pathway_audio');
      if (fs.existsSync(path.join(ROOT, m))) {
        fs.mkdirSync(mDir, { recursive: true });
        fs.writeFileSync(path.join(mDir, filename), body, 'utf8');
      }
    }
    console.log(`  packets_math_pathway_audio/${filename}: ${Math.round(Buffer.byteLength(body) / 1024)} KB (${Object.keys(data.clips).length} clips, ${Object.keys(data.aliases).length} aliases)`);
  }
}

main();
