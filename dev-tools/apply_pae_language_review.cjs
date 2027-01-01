#!/usr/bin/env node
'use strict';

// Staff CLI for validating, triaging, and applying exported PAE language review
// JSON files (`pae-language-review-v1`). Zero external dependencies, safe
// dry-run by default, strict edition and cross-file conflict checks, atomic
// JSON writes, and structured audio re-recording queue output.
const fs = require('node:fs');
const path = require('node:path');
const { createHash, randomBytes } = require('node:crypto');

const REVIEW_FORMAT = 'pae-language-review-v1';
const RECORDED_LANGUAGES = ['en', 'pt', 'fr', 'ar', 'so', 'sw', 'es', 'ht', 'vi', 'zh', 'ln', 'rw'];
const EXTRA_LANGUAGES = ['km', 'rn', 'ps', 'fa'];
const SUPPORTED_LANGUAGES = [...RECORDED_LANGUAGES, ...EXTRA_LANGUAGES];
const PAGE_READER_FILE = 'dev-tools/pae-study/bridge/page-reader.json';
const PAGE_READER_KEYS = ['stepReader', 'stepFind'];
const VALID_RESULTS = new Set(['clear', 'words', 'sound', 'both']);
const MAX_NOTE_LENGTH = 400;
const MAX_FILE_BYTES = 1_000_000;
const DEFAULT_ROOT = path.resolve(__dirname, '..');
const VOICE_NOTE_EN = 'Guided phrases and core instructions include recorded English and home-language audio (draft synthetic speech awaiting fluent review). Additional prompts use voices installed on this device.';
const LIBRARY_NOTE_EN = 'The full study library opens in English.';
const FOLLOW_UP_COMMANDS = [
  'node dev-tools/build_pae_study.cjs',
  'node dev-tools/mirror_deliverables.cjs pae-study.html pae-library.html pae-offline-sw.js pae_bridge_audio/manifest.json',
  'node dev-tools/build_pae_study.cjs --check',
  'node dev-tools/package_pae_pilot.cjs',
];
const BRIDGE_AUDIO_COMMAND = 'node dev-tools/build_pae_bridge_audio.cjs';
const LIB_GUIDE_SLUGS = Object.freeze([
  ['welcome', 'libGuideWelcome'],
  ['esol', 'libGuideEsol'],
  ['hiset', 'libGuideHiset'],
  ['casas', 'libGuideCasas'],
  ['uscis', 'libGuideUscis'],
  ['diglit', 'libGuideDiglit'],
  ['career', 'libGuideCareer'],
  ['hours', 'libGuideHours'],
]);
const LIB_GUIDE_SLUG_BY_KEY = new Map(LIB_GUIDE_SLUGS.map(([slug, key]) => [key, slug]));

const RETRYABLE_FS_CODES = new Set(['EBUSY', 'EPERM', 'EACCES', 'UNKNOWN']);
const WAIT_BUFFER = new Int32Array(new SharedArrayBuffer(4));

const digestBase64 = text => createHash('sha256').update(text).digest('base64');
const digestHex = bytes => createHash('sha256').update(bytes).digest('hex');

function readJsonFile(absPath, label) {
  let raw;
  try {
    raw = fs.readFileSync(absPath, 'utf8');
  } catch (err) {
    throw new Error(`Unable to read ${label || absPath}: ${err.message}`);
  }
  try {
    return JSON.parse(raw);
  } catch (err) {
    throw new Error(`Invalid JSON in ${label || absPath}: ${err.message}`);
  }
}

function atomicWriteFile(absPath, content) {
  const expected = Buffer.isBuffer(content) ? content : Buffer.from(String(content), 'utf8');
  const dir = path.dirname(absPath);
  fs.mkdirSync(dir, { recursive: true });
  const tmpPath = path.join(dir, `${path.basename(absPath)}.tmp-${process.pid}-${randomBytes(6).toString('hex')}`);
  try {
    fs.writeFileSync(tmpPath, expected);
    if (!fs.readFileSync(tmpPath).equals(expected)) {
      throw new Error(`Temporary file failed byte verification: ${absPath}`);
    }
    let lastErr;
    for (let attempt = 1; attempt <= 20; attempt += 1) {
      try {
        fs.renameSync(tmpPath, absPath);
        lastErr = null;
        break;
      } catch (err) {
        lastErr = err;
        if (!RETRYABLE_FS_CODES.has(err?.code) || attempt === 20) throw err;
        Atomics.wait(WAIT_BUFFER, 0, 0, Math.min(500, 40 * attempt));
      }
    }
    if (lastErr) throw lastErr;
    if (!fs.readFileSync(absPath).equals(expected)) {
      throw new Error(`Written file failed byte verification: ${absPath}`);
    }
  } catch (err) {
    try { if (fs.existsSync(tmpPath)) fs.unlinkSync(tmpPath); } catch (_) {}
    throw err;
  }
}

/**
 * Loads the current PAE guide lesson-data and audio manifests and computes the
 * exact `edition` hash matching `dev-tools/pae-study/bridge/language-review.cjs`.
 */
function loadReviewContext(rootOrOptions = DEFAULT_ROOT) {
  const opts = typeof rootOrOptions === 'string'
    ? { root: rootOrOptions }
    : (rootOrOptions && typeof rootOrOptions === 'object' ? rootOrOptions : {});
  const root = path.resolve(opts.root || DEFAULT_ROOT);
  const guideHtml = typeof opts.guideHtml === 'string'
    ? opts.guideHtml
    : fs.readFileSync(path.join(root, 'pae-study.html'), 'utf8');
  const match = guideHtml.match(/id="lesson-data">(.+?)<\/script>/);
  if (!match) {
    throw new Error(`Could not find lesson-data script block in ${path.join(root, 'pae-study.html')}`);
  }
  const { languages, ui, cards, spoken, spokenLocal = [], answerClips } = JSON.parse(match[1]);
  const prompts = opts.prompts || readJsonFile(path.join(root, 'pae_bridge_audio', 'manifest.json'), 'pae_bridge_audio/manifest.json');
  const words = Object.entries(cards).filter(([, row]) => row.meaning);
  const recordings = {};
  for (const key of spoken) {
    const clip = prompts.clips[key === 'intro' ? 'startintro' : key] || prompts.clips[key];
    if (clip && ui.en[key] === clip.text) {
      recordings[key] = 'pae_bridge_audio/' + clip.file;
    }
  }
  const localRecordings = {};
  for (const { code } of languages) {
    if (code === 'en') continue;
    const perLang = {};
    for (const key of spokenLocal) {
      const clip = prompts.clips[code + '/' + key];
      if (clip && ui[code]?.[key] === clip.text) {
        perLang[key] = 'pae_bridge_audio/' + clip.file;
      }
    }
    const localStart = prompts.clips[code + '/startintro'];
    if (localStart && ui[code]?.intro === localStart.text) {
      perLang.intro = 'pae_bridge_audio/' + localStart.file;
    }
    if (Object.keys(perLang).length) localRecordings[code] = perLang;
  }
  const replies = Object.entries(answerClips)
    .sort(([, a], [, b]) => a.localeCompare(b))
    .map(([label, key]) => {
      const clip = prompts.clips[key];
      if (!clip) throw new Error(`Missing bridge audio clip for spoken choice ${key}`);
      return [key, label, clip.text, 'pae_bridge_audio/' + clip.file];
    });
  const content = { languages, ui, words, recordings, replies };
  const banks = Array.isArray(opts.banks)
    ? opts.banks
    : ['pae_audio', 'pae_multilingual_audio', 'pae_prelit_audio'].map(dir =>
        readJsonFile(path.join(root, dir, 'manifest.json'), `${dir}/manifest.json`).clips);
  const edition = digestBase64(JSON.stringify([content, prompts.clips, ...banks]));

  const languagesByCode = new Map(languages.map(lang => [lang.code, lang]));
  const wordsById = new Map(words);
  const repliesById = new Map(replies.map(([key, label, spokenText, audio]) => [key, { key, label, spoken: spokenText, audio }]));

  const uiI18nPath = path.join(root, 'dev-tools', 'pae-study', 'ui_i18n.json');
  const prelitPath = path.join(root, 'dev-tools', 'pae-study', 'preliterate_phonics.json');
  const uiI18n = opts.uiI18n || (fs.existsSync(uiI18nPath) ? readJsonFile(uiI18nPath, 'dev-tools/pae-study/ui_i18n.json') : null);
  const prelitPhonics = opts.prelitPhonics || (fs.existsSync(prelitPath) ? readJsonFile(prelitPath, 'dev-tools/pae-study/preliterate_phonics.json') : null);

  const libGuidesByKey = new Map();
  if (uiI18n && uiI18n.languages && uiI18n.languages.en && uiI18n.languages.en.strings) {
    for (const [slug, key] of LIB_GUIDE_SLUGS) {
      if (typeof uiI18n.languages.en.strings[key] !== 'string') continue;
      const local = {};
      const audio = {};
      const clipIds = {};
      for (const { code } of languages) {
        local[code] = uiI18n.languages?.[code]?.strings?.[key] || '';
        const clipId = code === 'en' ? `lib-guide-${slug}` : `${code}/lib-guide-${slug}`;
        clipIds[code] = clipId;
        const clip = prompts.clips[clipId];
        audio[code] = clip ? 'pae_bridge_audio/' + clip.file : `pae_bridge_audio/${clipId}.mp3`;
      }
      libGuidesByKey.set(key, {
        slug,
        key,
        en: uiI18n.languages.en.strings[key],
        enAudio: audio.en || `pae_bridge_audio/lib-guide-${slug}.mp3`,
        local,
        audio,
        clipIds,
      });
    }
  }

  const lesllaNumsById = new Map();
  if (prelitPhonics && Array.isArray(prelitPhonics.survivalNumeracy)) {
    for (const row of prelitPhonics.survivalNumeracy) {
      if (!row || typeof row.id !== 'string') continue;
      const local = { en: row.audioText || '' };
      const audio = {};
      const clipIds = {};
      for (const { code } of languages) {
        if (code !== 'en') {
          local[code] = row.localizedAudioText?.[code] || '';
        }
        const clipId = code === 'en' ? `leslla-num-${row.id}` : `${code}/leslla-num-${row.id}`;
        clipIds[code] = clipId;
        const clip = prompts.clips[clipId];
        audio[code] = clip ? 'pae_bridge_audio/' + clip.file : `pae_bridge_audio/${clipId}.mp3`;
      }
      lesllaNumsById.set(row.id, {
        id: row.id,
        category: row.category || '',
        title: row.title || row.id,
        en: row.audioText || '',
        enAudio: audio.en || `pae_bridge_audio/leslla-num-${row.id}.mp3`,
        local,
        audio,
        clipIds,
      });
    }
  }

  function knownItems(code) {
    const lang = languagesByCode.get(code);
    if (!lang || !ui[code]) return new Set();
    const keys = [...Object.keys(ui[code]), ...['libraryNote', 'voiceNote'].filter(key => lang[key])];
    return new Set([
      ...keys.map(id => 'text.' + id),
      ...words.map(([id]) => 'word.' + id),
      ...replies.map(([id]) => 'choice.' + id),
      ...[...libGuidesByKey.keys()].map(key => 'libGuide.' + key),
      ...[...lesllaNumsById.keys()].map(id => 'lesllaNum.' + id),
    ]);
  }

  return {
    root,
    edition,
    content,
    languages,
    languagesByCode,
    ui,
    words,
    wordsById,
    recordings,
    localRecordings,
    replies,
    repliesById,
    libGuidesByKey,
    lesllaNumsById,
    cards,
    spoken,
    spokenLocal,
    answerClips,
    prompts,
    knownItems,
  };
}

/**
 * Computes the current `edition` hash matching `pae-study.html` and
 * `dev-tools/pae-study/bridge/language-review.cjs`.
 */
function computeCurrentEdition(rootOrOptions = DEFAULT_ROOT) {
  return loadReviewContext(rootOrOptions).edition;
}

function buildSafeFileLabels(filePaths) {
  const absPaths = filePaths.map(p => path.resolve(p));
  const baseCounts = new Map();
  for (const abs of absPaths) {
    const base = path.basename(abs);
    baseCounts.set(base, (baseCounts.get(base) || 0) + 1);
  }
  return absPaths.map((abs, idx) => {
    const base = path.basename(abs);
    if (baseCounts.get(base) === 1) return base;
    const parent = path.basename(path.dirname(abs));
    return parent ? `${parent}/${base}#${idx + 1}` : `${base}#${idx + 1}`;
  });
}

function makeStructuredError(code, message, details = {}) {
  const err = new Error(message);
  err.code = code;
  Object.assign(err, details);
  return err;
}

/**
 * Reads, validates, and merges one or more `pae-language-review-v1` JSON files.
 * Fails closed on invalid schema, unsupported language, edition mismatch
 * (unless `allowEditionMismatch: true`), duplicate IDs within a single file,
 * or cross-file disagreements on the same `(language, id)`.
 */
function loadAndValidateReviews(filePaths, options = {}) {
  if (!Array.isArray(filePaths) || filePaths.length === 0) {
    throw makeStructuredError('VALIDATION_ERROR', 'Provide at least one PAE language review JSON file.');
  }
  const context = options.context || loadReviewContext(options.root || DEFAULT_ROOT);
  const allowEditionMismatch = Boolean(options.allowEditionMismatch);
  const labels = buildSafeFileLabels(filePaths);

  const errors = [];
  const editionMismatches = [];
  const warnings = [];
  const parsedBatches = [];

  for (let i = 0; i < filePaths.length; i += 1) {
    const filePath = filePaths[i];
    const label = labels[i];
    let stat;
    try {
      stat = fs.statSync(filePath);
    } catch (err) {
      errors.push(`${label}: cannot read file (${err.code || err.message})`);
      continue;
    }
    if (!stat.isFile()) {
      errors.push(`${label}: path is not a regular file`);
      continue;
    }
    if (stat.size > MAX_FILE_BYTES) {
      errors.push(`${label}: file exceeds ${MAX_FILE_BYTES} bytes (${stat.size} bytes)`);
      continue;
    }
    let data;
    try {
      data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    } catch (err) {
      errors.push(`${label}: invalid JSON (${err.message})`);
      continue;
    }
    if (!data || typeof data !== 'object' || Array.isArray(data)) {
      errors.push(`${label}: review root must be a JSON object`);
      continue;
    }
    if (data.format !== REVIEW_FORMAT) {
      errors.push(`${label}: invalid format ${JSON.stringify(data.format)} (expected ${JSON.stringify(REVIEW_FORMAT)})`);
      continue;
    }
    if (typeof data.language !== 'string' || !SUPPORTED_LANGUAGES.includes(data.language) || !context.languagesByCode.has(data.language)) {
      errors.push(`${label}: unsupported language ${JSON.stringify(data.language)} (expected one of ${SUPPORTED_LANGUAGES.join(', ')})`);
      continue;
    }
    if (typeof data.edition !== 'string' || !data.edition.trim()) {
      errors.push(`${label}: missing or invalid edition string`);
      continue;
    }
    const editionMatched = data.edition === context.edition;
    if (!editionMatched) {
      if (allowEditionMismatch) {
        warnings.push(`${label} (${data.language}): edition mismatch overridden via --allow-edition-mismatch (file=${data.edition.slice(0, 12)}..., current=${context.edition.slice(0, 12)}...)`);
      } else {
        editionMismatches.push({
          file: label,
          language: data.language,
          fileEdition: data.edition,
          currentEdition: context.edition,
        });
      }
    }
    if (!Array.isArray(data.items) || data.items.length === 0) {
      errors.push(`${label}: items must be a non-empty array`);
      continue;
    }

    const allowed = context.knownItems(data.language);
    const seenInFile = new Set();
    let fileItemErrors = 0;

    for (let j = 0; j < data.items.length; j += 1) {
      const item = data.items[j];
      const loc = `${label}[items[${j}]]`;
      if (!item || typeof item !== 'object' || Array.isArray(item)) {
        errors.push(`${loc}: item must be an object`);
        fileItemErrors += 1;
        continue;
      }
      if (typeof item.id !== 'string' || !item.id) {
        errors.push(`${loc}: missing or non-string item id`);
        fileItemErrors += 1;
        continue;
      }
      if (seenInFile.has(item.id)) {
        errors.push(`${loc}: duplicate item id ${JSON.stringify(item.id)} within the same file`);
        fileItemErrors += 1;
        continue;
      }
      if (!allowed.delete(item.id)) {
        errors.push(`${loc}: unknown item id ${JSON.stringify(item.id)} for language ${data.language}`);
        fileItemErrors += 1;
        continue;
      }
      seenInFile.add(item.id);
      if (typeof item.result !== 'string' || !VALID_RESULTS.has(item.result)) {
        errors.push(`${loc} (${item.id}): invalid result ${JSON.stringify(item.result)} (expected clear|words|sound|both)`);
        fileItemErrors += 1;
        continue;
      }
      if (typeof item.note !== 'string') {
        errors.push(`${loc} (${item.id}): note must be a string`);
        fileItemErrors += 1;
        continue;
      }
      if (item.note.length > MAX_NOTE_LENGTH) {
        errors.push(`${loc} (${item.id}): note exceeds ${MAX_NOTE_LENGTH} characters (${item.note.length})`);
        fileItemErrors += 1;
        continue;
      }
      if (item.result === 'clear' && item.note !== '') {
        errors.push(`${loc} (${item.id}): result "clear" must have an empty note`);
        fileItemErrors += 1;
      }
    }

    if (fileItemErrors === 0) {
      parsedBatches.push({
        file: label,
        language: data.language,
        edition: data.edition,
        editionMatched,
        items: data.items,
      });
    }
  }

  if (errors.length > 0) {
    throw makeStructuredError(
      'VALIDATION_ERROR',
      `Review validation failed with ${errors.length} error(s); no files were modified:\n- ${errors.join('\n- ')}`,
      { errors, editionMismatches, conflicts: [] }
    );
  }

  if (editionMismatches.length > 0) {
    const lines = editionMismatches.map(m =>
      `${m.file} (${m.language}): file edition ${m.fileEdition} does not match current edition ${m.currentEdition}`
    );
    throw makeStructuredError(
      'EDITION_MISMATCH',
      `Edition mismatch detected (${editionMismatches.length} file(s)); no files were modified. Pass --allow-edition-mismatch to override:\n- ${lines.join('\n- ')}`,
      { errors: [], editionMismatches, conflicts: [] }
    );
  }

  const mergedByLang = new Map();
  const conflicts = [];
  let duplicateCount = 0;

  for (const batch of parsedBatches) {
    let langMap = mergedByLang.get(batch.language);
    if (!langMap) {
      langMap = new Map();
      mergedByLang.set(batch.language, langMap);
    }
    for (const item of batch.items) {
      const prior = langMap.get(item.id);
      if (prior) {
        if (prior.result !== item.result || prior.note.trim() !== item.note.trim()) {
          conflicts.push({
            language: batch.language,
            id: item.id,
            first: { file: prior.sources[0], result: prior.result, note: prior.note },
            second: { file: batch.file, result: item.result, note: item.note },
          });
        } else {
          duplicateCount += 1;
          if (!prior.sources.includes(batch.file)) prior.sources.push(batch.file);
        }
      } else {
        langMap.set(item.id, {
          language: batch.language,
          id: item.id,
          result: item.result,
          note: item.note,
          trimmedNote: item.note.trim(),
          sources: [batch.file],
        });
      }
    }
  }

  if (conflicts.length > 0) {
    const lines = conflicts.map(c =>
      `(${c.language}, ${c.id}): ${c.first.file} [${c.first.result}: ${JSON.stringify(c.first.note)}] vs ${c.second.file} [${c.second.result}: ${JSON.stringify(c.second.note)}]`
    );
    throw makeStructuredError(
      'CONFLICT',
      `Cross-file review conflict on ${conflicts.length} item(s); no files were modified:\n- ${lines.join('\n- ')}`,
      { errors: [], editionMismatches: [], conflicts }
    );
  }

  const byLanguage = {};
  const mergedItems = [];
  for (const code of SUPPORTED_LANGUAGES) {
    const langMap = mergedByLang.get(code);
    if (!langMap) continue;
    const entries = [...langMap.values()];
    byLanguage[code] = entries;
    mergedItems.push(...entries);
  }

  return {
    format: REVIEW_FORMAT,
    edition: context.edition,
    allowEditionMismatch,
    files: parsedBatches.map(b => ({
      file: b.file,
      language: b.language,
      edition: b.edition,
      editionMatched: b.editionMatched,
      itemCount: b.items.length,
    })),
    warnings,
    duplicateCount,
    mergedItems,
    byLanguage,
  };
}

function isLibraryLanguage(langObj) {
  if (typeof langObj.extraAudio === 'boolean') return !langObj.extraAudio;
  return typeof langObj.libraryRecorded === 'boolean'
    ? langObj.libraryRecorded
    : !EXTRA_LANGUAGES.includes(langObj.code);
}

function resolveItemMapping(context, language, id) {
  const langObj = context.languagesByCode.get(language);
  if (!langObj) throw new Error(`Unknown language ${language}`);
  const isLibraryLang = isLibraryLanguage(langObj);

  if (id.startsWith('text.')) {
    const key = id.slice(5);
    if (key === 'voiceNote' || key === 'libraryNote') {
      return {
        kind: 'extra_note',
        key,
        sourceFile: 'dev-tools/pae-study/bridge/extra-glosses.json',
        sourcePath: `${language}.${key}`,
        autoApplicable: true,
        englishText: key === 'voiceNote' ? VOICE_NOTE_EN : LIBRARY_NOTE_EN,
        localText: langObj[key],
        audioPaths: [],
        englishAudioPath: null,
        localAudioPath: null,
        deviceVoiceNote: `Device voice only for ${langObj.englishName} (${language}) — no recorded local MP3 for ${id}.`,
      };
    }
    const enAudio = context.recordings[key] || null;
    const hasLocalStart = key === 'intro' && Boolean(
      context.localRecordings?.[language]?.intro ||
      context.prompts?.clips?.[language + '/startintro'] ||
      enAudio === 'pae_bridge_audio/startintro.mp3'
    );
    const localAudio = language !== 'en'
      ? (context.localRecordings?.[language]?.[key] ||
        (hasLocalStart
          ? `pae_bridge_audio/${language}/startintro.mp3`
          : (Array.isArray(context.spokenLocal) && context.spokenLocal.includes(key)
            ? `pae_bridge_audio/${language}/${key.toLowerCase()}.mp3`
            : null)))
      : null;
    let deviceVoiceNote = null;
    if (language === 'en') {
      if (!enAudio) {
        deviceVoiceNote = `No recorded bridge MP3 for ${id}; spoken via device voice if read aloud.`;
      }
    } else if (!localAudio) {
      if (!langObj.recorded) {
        deviceVoiceNote = enAudio
          ? `Device voice only for ${langObj.englishName} (${language}) — no recorded local MP3 (English prompt clip: ${enAudio}).`
          : `Device voice only for ${langObj.englishName} (${language}) — no recorded MP3 for ${id}.`;
      } else {
        deviceVoiceNote = enAudio
          ? `Local UI prompt uses device voice for ${langObj.englishName} (${language}); English prompt clip: ${enAudio}.`
          : `Local UI prompt uses device voice for ${langObj.englishName} (${language}) — no recorded MP3 for ${id}.`;
      }
    }
    const bridgeClipId = language === 'en'
      ? (enAudio ? (key === 'intro' ? 'startintro' : key) : null)
      : (localAudio ? `${language}/${key === 'intro' ? 'startintro' : key}` : null);
    const readerIndex = PAGE_READER_KEYS.indexOf(key);
    return {
      kind: readerIndex < 0 ? 'bridge_ui' : 'page_reader',
      key,
      sourceFile: readerIndex < 0 ? `dev-tools/pae-study/bridge/${language}.json` : PAGE_READER_FILE,
      sourcePath: readerIndex < 0 ? key : `${language}[${readerIndex}]`,
      autoApplicable: true,
      englishText: context.ui.en[key],
      localText: context.ui[language][key],
      audioPaths: localAudio ? [localAudio] : (enAudio ? [enAudio] : []),
      englishAudioPath: enAudio,
      localAudioPath: localAudio,
      bridgeClipId,
      deviceVoiceNote,
    };
  }

  if (id.startsWith('libGuide.')) {
    const key = id.slice(9);
    const guideEntry = context.libGuidesByKey.get(key);
    if (!guideEntry) throw new Error(`Unknown library spoken guide ${key}`);
    const audioPath = guideEntry.audio[language] || null;
    const bridgeClipId = guideEntry.clipIds[language] || (language === 'en' ? `lib-guide-${guideEntry.slug}` : `${language}/lib-guide-${guideEntry.slug}`);
    return {
      kind: 'lib_guide',
      key,
      slug: guideEntry.slug,
      sourceFile: 'dev-tools/pae-study/ui_i18n.json',
      sourcePath: `languages.${language}.strings.${key}`,
      autoApplicable: true,
      englishText: guideEntry.en,
      localText: guideEntry.local[language] || '',
      audioPaths: audioPath ? [audioPath] : [],
      englishAudioPath: guideEntry.enAudio,
      localAudioPath: language === 'en' ? null : audioPath,
      bridgeClipId,
      deviceVoiceNote: null,
    };
  }

  if (id.startsWith('lesllaNum.')) {
    const drillId = id.slice(10);
    const drill = context.lesllaNumsById.get(drillId);
    if (!drill) throw new Error(`Unknown LESLLA survival math prompt ${drillId}`);
    const audioPath = drill.audio[language] || null;
    const bridgeClipId = drill.clipIds[language] || (language === 'en' ? `leslla-num-${drillId}` : `${language}/leslla-num-${drillId}`);
    return {
      kind: 'leslla_num',
      key: drillId,
      sourceFile: 'dev-tools/pae-study/preliterate_phonics.json',
      sourcePath: language === 'en'
        ? `survivalNumeracy[id="${drillId}"].audioText`
        : `survivalNumeracy[id="${drillId}"].localizedAudioText.${language}`,
      autoApplicable: true,
      englishText: drill.en,
      localText: drill.local[language] || '',
      audioPaths: audioPath ? [audioPath] : [],
      englishAudioPath: drill.enAudio,
      localAudioPath: language === 'en' ? null : audioPath,
      bridgeClipId,
      deviceVoiceNote: null,
    };
  }

  if (id.startsWith('word.')) {
    const wordId = id.slice(5);
    const card = context.wordsById.get(wordId);
    if (!card) throw new Error(`Unknown word card ${wordId}`);

    let bank;
    let bankFile;
    let bankRecordId;
    let bankSection;
    let bankFieldPath;
    if (card.audio.startsWith('pae_multilingual_audio/en/')) {
      bank = 'phrasebook_12lang.json';
      bankFile = 'dev-tools/pae-study/phrasebook_12lang.json';
      bankRecordId = path.basename(card.audio, '.mp3');
      bankSection = 'phrases';
      bankFieldPath = `phrases[id="${bankRecordId}"].text.${language}`;
    } else if (card.audio.startsWith('pae_audio/prelit-sight-')) {
      bank = 'preliterate_phonics.json';
      bankFile = 'dev-tools/pae-study/preliterate_phonics.json';
      bankRecordId = path.basename(card.audio, '.mp3');
      bankSection = 'sightWords';
      bankFieldPath = language === 'en'
        ? `sightWords[id="${bankRecordId}"].word|spokenScript`
        : `sightWords[id="${bankRecordId}"].translations.${language}`;
    } else if (card.audio.startsWith('pae_audio/prelit-sign-')) {
      bank = 'preliterate_phonics.json';
      bankFile = 'dev-tools/pae-study/preliterate_phonics.json';
      bankRecordId = path.basename(card.audio, '.mp3');
      bankSection = 'survivalSigns';
      bankFieldPath = language === 'en'
        ? `survivalSigns[id="${bankRecordId}"].label|spokenScript`
        : `survivalSigns[id="${bankRecordId}"].translations.${language}`;
    } else {
      throw new Error(`Unrecognized audio bank path for ${id}: ${card.audio}`);
    }

    if (!isLibraryLang) {
      const hasRecordedExtraCard = Boolean(langObj.recorded && card.extraNative);
      const localAudioPath = hasRecordedExtraCard ? card.extraNative.replace('@', language) : null;
      return {
        kind: 'extra_gloss',
        key: wordId,
        bank,
        bankRecordId,
        bankSection,
        sourceFile: 'dev-tools/pae-study/bridge/extra-glosses.json',
        sourcePath: `${language}.meaning.${wordId}`,
        autoApplicable: true,
        englishText: card.en,
        localText: card.meaning[language],
        audioPaths: localAudioPath ? [localAudioPath] : [],
        englishAudioPath: card.audio,
        localAudioPath,
        bridgeClipId: localAudioPath ? `${language}/card-${wordId}` : null,
        deviceVoiceNote: localAudioPath
          ? null
          : `Device voice only for ${langObj.englishName} (${language}) — no recorded local MP3 (English reference clip: ${card.audio}).`,
      };
    }

    const localAudioPath = language === 'en' ? null : card.native.replace('@', language);
    return {
      kind: 'shared_bank_word',
      key: wordId,
      bank,
      bankRecordId,
      bankSection,
      sourceFile: bankFile,
      sourcePath: bankFieldPath,
      autoApplicable: false,
      englishText: card.en,
      localText: language === 'en' ? (card.example || card.en) : card.meaning[language],
      audioPaths: localAudioPath ? [localAudioPath] : [card.audio],
      englishAudioPath: card.audio,
      localAudioPath,
      deviceVoiceNote: null,
    };
  }

  if (id.startsWith('choice.')) {
    const choiceKey = id.slice(7);
    const reply = context.repliesById.get(choiceKey);
    if (!reply) throw new Error(`Unknown spoken choice ${choiceKey}`);
    return {
      kind: 'spoken_choice',
      key: choiceKey,
      sourceFile: 'dev-tools/pae-study/bridge/answer-clips.json',
      sourcePath: choiceKey,
      autoApplicable: false,
      englishText: `${reply.label} (spoken: "${reply.spoken}")`,
      localText: reply.spoken,
      buttonLabel: reply.label,
      spokenText: reply.spoken,
      audioPaths: [reply.audio],
      englishAudioPath: reply.audio,
      localAudioPath: null,
      bridgeClipId: choiceKey,
      deviceVoiceNote: null,
    };
  }

  throw new Error(`Unsupported item id prefix: ${id}`);
}

// Use the same lookup when preparing a review and just before applying it.
// A newer translation must not be replaced by a previously prepared plan.
function translationValue(source, language, { kind, key }) {
  switch (kind) {
    case 'bridge_ui': return source[key];
    case 'page_reader': return source[language]?.[PAGE_READER_KEYS.indexOf(key)];
    case 'extra_note': return source[language]?.[key];
    case 'extra_gloss': return source[language]?.meaning?.[key];
    case 'lib_guide': return source.languages?.[language]?.strings?.[key];
    case 'leslla_num': {
      const row = Array.isArray(source.survivalNumeracy)
        ? source.survivalNumeracy.find(item => item && item.id === key)
        : null;
      return language === 'en' ? row?.audioText : row?.localizedAudioText?.[language];
    }
  }
}

/**
 * Plans source updates, shared-bank / manual follow-ups, and the structured
 * audio re-recording queue from validated review data without mutating disk.
 */
function planReviewUpdates(validated, options = {}) {
  const context = options.context || loadReviewContext(options.root || DEFAULT_ROOT);
  const root = context.root;

  const diskJsonCache = new Map();
  function readDiskJson(relFile) {
    if (!diskJsonCache.has(relFile)) {
      diskJsonCache.set(relFile, readJsonFile(path.join(root, relFile), relFile));
    }
    return diskJsonCache.get(relFile);
  }

  const triage = {
    total: 0,
    clear: 0,
    words: 0,
    sound: 0,
    both: 0,
    flagged: 0,
    autoTextUpdates: 0,
    unchangedTextUpdates: 0,
    manualReviewCount: 0,
    rerecordingCount: 0,
    uniqueAudioFiles: 0,
  };

  const perLanguage = {};
  const textUpdates = [];
  const unchangedUpdates = [];
  const manualReviewItems = [];
  const rerecordingQueue = [];
  const uniqueAudioSet = new Set();
  const selectiveBridgeClipIdsSet = new Set();
  const targetFileSet = new Set();

  for (const item of validated.mergedItems) {
    const langObj = context.languagesByCode.get(item.language);
    if (!perLanguage[item.language]) {
      perLanguage[item.language] = {
        englishName: langObj.englishName,
        recorded: Boolean(langObj.recorded),
        libraryRecorded: isLibraryLanguage(langObj),
        total: 0,
        clear: 0,
        words: 0,
        sound: 0,
        both: 0,
        autoTextUpdates: 0,
        manualReviewCount: 0,
        rerecordingCount: 0,
      };
    }
    const langStats = perLanguage[item.language];
    triage.total += 1;
    triage[item.result] += 1;
    langStats.total += 1;
    langStats[item.result] += 1;
    if (item.result !== 'clear') triage.flagged += 1;

    const mapping = resolveItemMapping(context, item.language, item.id);
    const wantsTextUpdate = item.result === 'words' || item.result === 'both';
    const wantsAudioReview = item.result === 'sound' || item.result === 'both';

    if (wantsTextUpdate) {
      if (mapping.autoApplicable) {
        if (item.trimmedNote.length > 0) {
          const diskObj = readDiskJson(mapping.sourceFile);
          const currentDiskText = translationValue(diskObj, item.language, mapping);
          if (typeof currentDiskText !== 'string') {
            throw new Error(`Missing target key ${mapping.sourcePath} in ${mapping.sourceFile}`);
          }
          if (currentDiskText === item.trimmedNote) {
            unchangedUpdates.push({
              language: item.language,
              englishName: langObj.englishName,
              id: item.id,
              result: item.result,
              kind: mapping.kind,
              file: mapping.sourceFile,
              jsonPath: mapping.sourcePath,
              currentText: currentDiskText,
              proposedText: item.trimmedNote,
              sources: item.sources,
            });
          } else {
            if (mapping.bridgeClipId) {
              selectiveBridgeClipIdsSet.add(mapping.bridgeClipId);
              if (mapping.kind === 'lib_guide' || mapping.kind === 'leslla_num') {
                for (const mp3 of mapping.audioPaths) uniqueAudioSet.add(mp3);
              }
            }
            textUpdates.push({
              language: item.language,
              englishName: langObj.englishName,
              id: item.id,
              result: item.result,
              kind: mapping.kind,
              key: mapping.key,
              file: mapping.sourceFile,
              jsonPath: mapping.sourcePath,
              currentText: currentDiskText,
              proposedText: item.trimmedNote,
              englishText: mapping.englishText,
              englishAudioAdvisory: item.language === 'en' && mapping.englishAudioPath ? mapping.englishAudioPath : null,
              localAudioAdvisory: item.language !== 'en' && mapping.localAudioPath ? mapping.localAudioPath : null,
              bridgeClipId: mapping.bridgeClipId || null,
              sources: item.sources,
            });
            targetFileSet.add(mapping.sourceFile);
            langStats.autoTextUpdates += 1;
          }
        } else {
          manualReviewItems.push({
            language: item.language,
            englishName: langObj.englishName,
            id: item.id,
            result: item.result,
            kind: mapping.kind,
            reason: 'missing_replacement_note',
            detail: 'Flagged for wording check without a suggested replacement string.',
            sourceFile: mapping.sourceFile,
            sourcePath: mapping.sourcePath,
            bank: mapping.bank || null,
            bankRecordId: mapping.bankRecordId || null,
            englishText: mapping.englishText,
            localText: mapping.localText,
            note: item.trimmedNote,
            audioPaths: mapping.audioPaths,
            englishAudioPath: mapping.englishAudioPath,
            localAudioPath: mapping.localAudioPath,
            sources: item.sources,
          });
          langStats.manualReviewCount += 1;
        }
      } else {
        const isSharedBank = mapping.kind === 'shared_bank_word';
        manualReviewItems.push({
          language: item.language,
          englishName: langObj.englishName,
          id: item.id,
          result: item.result,
          kind: mapping.kind,
          reason: isSharedBank ? 'shared_bank_word' : 'spoken_choice',
          detail: isSharedBank
            ? `Shared 12-language library bank (${mapping.bank}); coordinate wording edit with recorded audio manifest.`
            : 'Spoken English answer choice (answer-clips.json / curriculum.cjs); coordinate button label, transcript, and pae_bridge_audio clip.',
          sourceFile: mapping.sourceFile,
          sourcePath: mapping.sourcePath,
          bank: mapping.bank || null,
          bankRecordId: mapping.bankRecordId || null,
          englishText: mapping.englishText,
          localText: mapping.localText,
          note: item.trimmedNote,
          audioPaths: mapping.audioPaths,
          englishAudioPath: mapping.englishAudioPath,
          localAudioPath: mapping.localAudioPath,
          sources: item.sources,
        });
        langStats.manualReviewCount += 1;
      }
    }

    if (wantsAudioReview) {
      for (const mp3 of mapping.audioPaths) uniqueAudioSet.add(mp3);
      if (mapping.bridgeClipId) selectiveBridgeClipIdsSet.add(mapping.bridgeClipId);
      rerecordingQueue.push({
        language: item.language,
        englishName: langObj.englishName,
        recordedLanguage: langObj.recorded,
        id: item.id,
        kind: mapping.kind,
        result: item.result,
        audioPaths: mapping.audioPaths,
        localAudioPath: mapping.localAudioPath,
        englishAudioPath: mapping.englishAudioPath,
        bridgeClipId: mapping.bridgeClipId || null,
        deviceVoiceNote: mapping.deviceVoiceNote,
        englishText: mapping.englishText,
        localText: mapping.localText,
        proposedText: (item.result === 'both' && item.trimmedNote) ? item.trimmedNote : null,
        note: item.trimmedNote,
        sourceFile: mapping.sourceFile,
        sourcePath: mapping.sourcePath,
        bank: mapping.bank || null,
        bankRecordId: mapping.bankRecordId || null,
        sources: item.sources,
      });
      langStats.rerecordingCount += 1;
    }
  }

  const uniqueAudioPaths = [...uniqueAudioSet].sort();
  const selectiveBridgeClipIds = [...selectiveBridgeClipIdsSet].sort();
  const selectiveReRecordCommand = selectiveBridgeClipIds.length > 0
    ? `${BRIDGE_AUDIO_COMMAND} --force --ids ${selectiveBridgeClipIds.join(',')}`
    : null;
  triage.autoTextUpdates = textUpdates.length;
  triage.unchangedTextUpdates = unchangedUpdates.length;
  triage.manualReviewCount = manualReviewItems.length;
  triage.rerecordingCount = rerecordingQueue.length;
  triage.uniqueAudioFiles = uniqueAudioPaths.length;

  return {
    format: REVIEW_FORMAT,
    edition: context.edition,
    root,
    warnings: validated.warnings,
    filesProcessed: validated.files,
    duplicateCount: validated.duplicateCount,
    triage,
    perLanguage,
    textUpdates,
    unchangedUpdates,
    manualReviewItems,
    rerecordingQueue,
    uniqueAudioPaths,
    selectiveBridgeClipIds,
    selectiveReRecordCommand,
    targetFiles: [...targetFileSet].sort(),
  };
}

function assertSafeTranslationValue(value, contextLabel) {
  if (typeof value !== 'string' || !value.trim()) {
    throw new Error(`Refusing to write empty translation for ${contextLabel}`);
  }
  if (/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/.test(value)) {
    throw new Error(`Refusing to write control characters in ${contextLabel}`);
  }
  if (/<\/script|<\/style/i.test(value)) {
    throw new Error(`Refusing to write unsafe closing HTML tag in ${contextLabel}`);
  }
  if (/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i.test(value) || /\b\d{3}-\d{2}-\d{4}\b/.test(value)) {
    throw new Error(`Refusing to write potential PII (email or SSN pattern) in ${contextLabel}`);
  }
}

/**
 * Validate all planned changes before writing any source file. Keep language
 * keys, reader label positions, LF endings and trailing newlines intact.
 */
function applyReviewPlan(plan, options = {}) {
  const root = path.resolve(options.root || plan.root || DEFAULT_ROOT);
  const dryRun = Boolean(options.dryRun);
  const selectiveCommand = plan.selectiveReRecordCommand || null;
  const needsBridgeAudioRegen = Boolean(selectiveCommand) ||
    plan.textUpdates.some(u => u.englishAudioAdvisory || u.localAudioAdvisory) ||
    plan.rerecordingQueue.some(q => q.audioPaths.some(p => p.startsWith('pae_bridge_audio/')));
  const followUpCommands = needsBridgeAudioRegen
    ? [selectiveCommand || BRIDGE_AUDIO_COMMAND, ...FOLLOW_UP_COMMANDS]
    : [...FOLLOW_UP_COMMANDS];

  if (dryRun) {
    return {
      applied: false,
      dryRun: true,
      writtenFiles: [],
      updatedCount: 0,
      followUpCommands,
    };
  }

  const updatesByFile = new Map();
  for (const update of plan.textUpdates) {
    let list = updatesByFile.get(update.file);
    if (!list) {
      list = [];
      updatesByFile.set(update.file, list);
    }
    list.push(update);
  }

  // Stage and strictly validate every target file in memory before touching disk.
  const staged = [];
  for (const [relFile, updates] of updatesByFile) {
    const absPath = path.join(root, relFile);
    const before = readJsonFile(absPath, relFile);
    const after = JSON.parse(JSON.stringify(before));

    for (const update of updates) {
      if (translationValue(before, update.language, update) !== update.currentText) {
        throw new Error(`Translation changed since review: ${relFile} (${update.jsonPath}). Review the latest text first.`);
      }
    }

    if (relFile === PAGE_READER_FILE) {
      for (const code of SUPPORTED_LANGUAGES) {
        const labels = after[code];
        if (!Array.isArray(labels) || labels.length !== PAGE_READER_KEYS.length ||
            labels.some(label => typeof label !== 'string' || !label.trim())) {
          throw new Error(`Invalid page reader labels for ${code} in ${relFile}`);
        }
      }
      for (const update of updates) {
        const index = PAGE_READER_KEYS.indexOf(update.key);
        if (update.kind !== 'page_reader' || index < 0 || !SUPPORTED_LANGUAGES.includes(update.language)) {
          throw new Error(`Unsupported page reader label ${update.jsonPath}`);
        }
        assertSafeTranslationValue(update.proposedText, `${relFile} (${update.jsonPath})`);
        after[update.language][index] = update.proposedText;
      }
    } else if (relFile === 'dev-tools/pae-study/bridge/extra-glosses.json') {
      const expectedTopKeys = Object.keys(before);
      for (const update of updates) {
        assertSafeTranslationValue(update.proposedText, `${relFile} (${update.jsonPath})`);
        if (!Object.prototype.hasOwnProperty.call(after, update.language)) {
          throw new Error(`Missing language ${update.language} in ${relFile}`);
        }
        if (update.kind === 'extra_note') {
          if (!Object.prototype.hasOwnProperty.call(after[update.language], update.key)) {
            throw new Error(`Missing key ${update.jsonPath} in ${relFile}`);
          }
          after[update.language][update.key] = update.proposedText;
        } else if (update.kind === 'extra_gloss') {
          if (!after[update.language].meaning || !Object.prototype.hasOwnProperty.call(after[update.language].meaning, update.key)) {
            throw new Error(`Missing gloss key ${update.jsonPath} in ${relFile}`);
          }
          after[update.language].meaning[update.key] = update.proposedText;
        } else {
          throw new Error(`Unsupported update kind ${update.kind} for ${relFile}`);
        }
      }
      // Verify exact schema/key integrity across all 4 extra languages.
      if (JSON.stringify(Object.keys(after)) !== JSON.stringify(expectedTopKeys)) {
        throw new Error(`Top-level key mismatch while updating ${relFile}`);
      }
      for (const code of EXTRA_LANGUAGES) {
        const entry = after[code];
        const orig = before[code];
        if (!entry || !orig) throw new Error(`Missing extra language ${code} in ${relFile}`);
        const reqKeys = ['name', 'dir', 'voiceNote'];
        if (Object.prototype.hasOwnProperty.call(orig, 'libraryNote')) reqKeys.push('libraryNote');
        for (const reqKey of reqKeys) {
          if (typeof entry[reqKey] !== 'string' || !entry[reqKey].trim()) {
            throw new Error(`Invalid ${code}.${reqKey} in ${relFile}`);
          }
        }
        if (JSON.stringify(Object.keys(entry.meaning)) !== JSON.stringify(Object.keys(orig.meaning))) {
          throw new Error(`Meaning key mismatch for ${code} in ${relFile}`);
        }
        for (const [mKey, mVal] of Object.entries(entry.meaning)) {
          if (typeof mVal !== 'string' || !mVal.trim()) {
            throw new Error(`Empty gloss ${code}.meaning.${mKey} in ${relFile}`);
          }
        }
      }
    } else if (/^dev-tools\/pae-study\/bridge\/[a-z]{2}\.json$/.test(relFile)) {
      const expectedKeys = Object.keys(before);
      for (const update of updates) {
        assertSafeTranslationValue(update.proposedText, `${relFile} (${update.jsonPath})`);
        if (!Object.prototype.hasOwnProperty.call(after, update.key)) {
          throw new Error(`Unknown bridge UI key ${update.key} in ${relFile}`);
        }
        after[update.key] = update.proposedText;
      }
      const afterKeys = Object.keys(after);
      if (afterKeys.length !== expectedKeys.length || afterKeys.some((k, idx) => k !== expectedKeys[idx])) {
        throw new Error(`Key set mismatch while updating ${relFile}`);
      }
      for (const key of afterKeys) {
        if (typeof after[key] !== 'string' || !after[key].trim()) {
          throw new Error(`Invalid empty translation for key ${key} in ${relFile}`);
        }
      }
    } else if (relFile === 'dev-tools/pae-study/ui_i18n.json') {
      const expectedLangOrder = Object.keys(before.languages || {});
      for (const update of updates) {
        assertSafeTranslationValue(update.proposedText, `${relFile} (${update.jsonPath})`);
        if (update.kind !== 'lib_guide' || !LIB_GUIDE_SLUG_BY_KEY.has(update.key)) {
          throw new Error(`Refusing to update non-libGuide key ${update.key} in ${relFile}`);
        }
        const targetStrings = after.languages?.[update.language]?.strings;
        if (!targetStrings || !Object.prototype.hasOwnProperty.call(targetStrings, update.key)) {
          throw new Error(`Missing key ${update.jsonPath} in ${relFile}`);
        }
        targetStrings[update.key] = update.proposedText;
      }
      if (JSON.stringify(Object.keys(after.languages || {})) !== JSON.stringify(expectedLangOrder)) {
        throw new Error(`Language key mismatch while updating ${relFile}`);
      }
      for (const code of expectedLangOrder) {
        const beforeKeys = Object.keys(before.languages[code].strings || {});
        const afterKeys = Object.keys(after.languages[code].strings || {});
        if (JSON.stringify(afterKeys) !== JSON.stringify(beforeKeys)) {
          throw new Error(`String key mismatch for ${code} in ${relFile}`);
        }
        for (const [, key] of LIB_GUIDE_SLUGS) {
          const val = after.languages[code].strings[key];
          if (typeof val !== 'string' || !val.trim()) {
            throw new Error(`Invalid empty ${code}.${key} in ${relFile}`);
          }
        }
      }
    } else if (relFile === 'dev-tools/pae-study/preliterate_phonics.json') {
      if (!Array.isArray(after.survivalNumeracy) || !Array.isArray(before.survivalNumeracy)) {
        throw new Error(`Missing survivalNumeracy array in ${relFile}`);
      }
      const byId = new Map(after.survivalNumeracy.map(row => [row.id, row]));
      for (const update of updates) {
        assertSafeTranslationValue(update.proposedText, `${relFile} (${update.jsonPath})`);
        if (update.kind !== 'leslla_num') {
          throw new Error(`Unsupported update kind ${update.kind} for ${relFile}`);
        }
        const row = byId.get(update.key);
        if (!row) {
          throw new Error(`Missing survivalNumeracy item ${update.key} in ${relFile}`);
        }
        if (update.language === 'en') {
          if (typeof row.audioText !== 'string') {
            throw new Error(`Missing audioText for ${update.key} in ${relFile}`);
          }
          row.audioText = update.proposedText;
        } else {
          if (!row.localizedAudioText || !Object.prototype.hasOwnProperty.call(row.localizedAudioText, update.language)) {
            throw new Error(`Missing localizedAudioText.${update.language} for ${update.key} in ${relFile}`);
          }
          row.localizedAudioText[update.language] = update.proposedText;
        }
      }
      if (after.survivalNumeracy.length !== before.survivalNumeracy.length) {
        throw new Error(`survivalNumeracy length mismatch while updating ${relFile}`);
      }
      for (let idx = 0; idx < after.survivalNumeracy.length; idx += 1) {
        const cur = after.survivalNumeracy[idx];
        const orig = before.survivalNumeracy[idx];
        if (cur.id !== orig.id) throw new Error(`survivalNumeracy order mismatch at index ${idx} in ${relFile}`);
        if (typeof cur.audioText !== 'string' || !cur.audioText.trim()) {
          throw new Error(`Empty audioText for ${cur.id} in ${relFile}`);
        }
        if (orig.localizedAudioText) {
          if (JSON.stringify(Object.keys(cur.localizedAudioText || {})) !== JSON.stringify(Object.keys(orig.localizedAudioText))) {
            throw new Error(`localizedAudioText key mismatch for ${cur.id} in ${relFile}`);
          }
          for (const [langCode, val] of Object.entries(cur.localizedAudioText)) {
            if (typeof val !== 'string' || !val.trim()) {
              throw new Error(`Empty localizedAudioText.${langCode} for ${cur.id} in ${relFile}`);
            }
          }
        }
      }
    } else {
      throw new Error(`Refusing to auto-write unsupported target file: ${relFile}`);
    }

    // Page Reader stores one compact pair per language. Preserve its ordering.
    const serialized = relFile === PAGE_READER_FILE
      ? '{\n' + Object.entries(after).map(([code, labels]) =>
        '  ' + JSON.stringify(code) + ': ' + JSON.stringify(labels)).join(',\n') + '\n}\n'
      : JSON.stringify(after, null, 2) + '\n';
    staged.push({
      relFile,
      absPath,
      content: serialized,
      updateCount: updates.length,
    });
  }

  for (const item of staged) {
    atomicWriteFile(item.absPath, item.content);
  }

  return {
    applied: true,
    dryRun: false,
    writtenFiles: staged.map(s => ({
      file: s.relFile,
      updateCount: s.updateCount,
      bytes: Buffer.byteLength(s.content, 'utf8'),
    })),
    updatedCount: plan.textUpdates.length,
    followUpCommands,
  };
}

/**
 * Checks every unique MP3 path in `plan.uniqueAudioPaths` against disk and
 * its audio folder's `manifest.json` (`pae_bridge_audio`, `pae_audio`,
 * `pae_multilingual_audio`, `pae_prelit_audio`).
 */
function validateQueueAudio(plan, options = {}) {
  const root = path.resolve(options.root || plan.root || DEFAULT_ROOT);
  const context = options.context || null;
  const manifestIndexCache = new Map();

  function getManifestIndex(folder) {
    if (manifestIndexCache.has(folder)) return manifestIndexCache.get(folder);
    let clips = null;
    if (folder === 'pae_bridge_audio' && context?.prompts?.clips) {
      clips = context.prompts.clips;
    } else {
      const manifestPath = path.join(root, folder, 'manifest.json');
      if (fs.existsSync(manifestPath)) {
        clips = readJsonFile(manifestPath, `${folder}/manifest.json`).clips || {};
      }
    }
    const byFile = new Map();
    if (clips) {
      for (const [id, clip] of Object.entries(clips)) {
        if (clip && typeof clip.file === 'string') {
          byFile.set(clip.file, { id, clip });
        }
      }
    }
    manifestIndexCache.set(folder, byFile);
    return byFile;
  }

  const entries = [];
  for (const relPath of plan.uniqueAudioPaths || []) {
    const slash = relPath.indexOf('/');
    const folder = slash > 0 ? relPath.slice(0, slash) : '';
    const fileInFolder = slash > 0 ? relPath.slice(slash + 1) : relPath;
    const byFile = folder ? getManifestIndex(folder) : new Map();
    const manifestEntry = byFile.get(fileInFolder) || null;
    const absPath = path.join(root, relPath);

    let exists = false;
    let diskBytes = 0;
    let diskSha256 = null;
    let validMp3Header = false;
    try {
      const stat = fs.statSync(absPath);
      if (stat.isFile()) {
        exists = true;
        const buf = fs.readFileSync(absPath);
        diskBytes = buf.length;
        diskSha256 = digestHex(buf);
        validMp3Header = buf.length > 0 && (buf.subarray(0, 3).toString() === 'ID3' || buf[0] === 0xff);
      }
    } catch (_) {
      exists = false;
    }

    const inManifest = Boolean(manifestEntry);
    const manifestBytes = manifestEntry ? manifestEntry.clip.bytes : null;
    const manifestSha256 = manifestEntry ? manifestEntry.clip.sha256 : null;
    const manifestMatch = Boolean(
      exists &&
      inManifest &&
      diskBytes === manifestBytes &&
      diskSha256 === manifestSha256
    );
    const status = !exists
      ? 'missing'
      : !inManifest
        ? 'unlisted_in_manifest'
        : !manifestMatch
          ? 'manifest_mismatch'
          : 'ok';

    entries.push({
      path: relPath,
      manifest: folder ? `${folder}/manifest.json` : null,
      manifestId: manifestEntry ? manifestEntry.id : null,
      exists,
      missing: !exists,
      inManifest,
      manifestMatch,
      validMp3Header,
      diskBytes,
      manifestBytes,
      diskSha256,
      manifestSha256,
      status,
    });
  }

  return {
    checked: entries.length,
    exists: entries.filter(e => e.exists).length,
    missing: entries.filter(e => e.missing).length,
    manifestMatch: entries.filter(e => e.manifestMatch).length,
    mismatched: entries.filter(e => e.exists && !e.manifestMatch).length,
    allValid: entries.every(e => e.exists && e.manifestMatch),
    entries,
  };
}

function escapeMdCell(text) {
  return String(text ?? '')
    .replace(/\r?\n/g, ' ')
    .replace(/\|/g, '\\|')
    .trim();
}

/**
 * Formats a clean Markdown re-recording queue from a review plan.
 */
function formatQueueMarkdown(plan, audioValidation = null) {
  const lines = [];
  const recordedEntries = plan.rerecordingQueue.filter(item => item.audioPaths.length > 0);
  const deviceOnlyEntries = plan.rerecordingQueue.filter(item => item.audioPaths.length === 0);

  lines.push('# PAE Audio Re-Recording Queue');
  lines.push('');
  lines.push(`- **Edition:** \`${plan.edition}\``);
  lines.push(`- **Audio-flagged items:** ${plan.rerecordingQueue.length} (${recordedEntries.length} with recorded MP3 paths, ${deviceOnlyEntries.length} device-voice only)`);
  lines.push(`- **Unique MP3 paths:** ${plan.uniqueAudioPaths.length}`);
  if (plan.warnings.length > 0) {
    lines.push(`- **Warnings:** ${plan.warnings.map(escapeMdCell).join('; ')}`);
  }
  lines.push('');

  if (plan.rerecordingQueue.length === 0) {
    lines.push('_No audio items flagged for re-recording._');
    lines.push('');
  } else {
    if (recordedEntries.length > 0) {
      lines.push('## Recorded MP3s to Re-Record');
      lines.push('');
      lines.push('| Language | Item ID | Verdict | MP3 Path(s) | English Reference | Current Local Text | Reviewer Note / Proposed Text |');
      lines.push('| --- | --- | --- | --- | --- | --- | --- |');
      for (const item of recordedEntries) {
        const pathsCell = item.audioPaths.map(p => `\`${p}\``).join(', ');
        const noteParts = [];
        if (item.note) noteParts.push(item.note);
        if (item.deviceVoiceNote) noteParts.push(`_${item.deviceVoiceNote}_`);
        const noteCell = noteParts.length ? escapeMdCell(noteParts.join(' — ')) : '_(no note)_';
        lines.push(`| ${escapeMdCell(`${item.englishName} (${item.language})`)} | \`${escapeMdCell(item.id)}\` | \`${item.result}\` | ${pathsCell} | ${escapeMdCell(item.englishText)} | ${escapeMdCell(item.localText)} | ${noteCell} |`);
      }
      lines.push('');
    }

    if (deviceOnlyEntries.length > 0) {
      lines.push('## Device-Voice Languages & Prompts Without Recorded Local MP3');
      lines.push('');
      lines.push('| Language | Item ID | Verdict | Audio / Device-Voice Note | English Reference | Current Local Text | Reviewer Note |');
      lines.push('| --- | --- | --- | --- | --- | --- | --- |');
      for (const item of deviceOnlyEntries) {
        const audioNote = item.deviceVoiceNote || 'No recorded MP3';
        lines.push(`| ${escapeMdCell(`${item.englishName} (${item.language})`)} | \`${escapeMdCell(item.id)}\` | \`${item.result}\` | ${escapeMdCell(audioNote)} | ${escapeMdCell(item.englishText)} | ${escapeMdCell(item.localText)} | ${escapeMdCell(item.note || '(no note)')} |`);
      }
      lines.push('');
    }

    if (plan.uniqueAudioPaths.length > 0) {
      lines.push('## Unique MP3 Paths');
      lines.push('');
      for (const mp3 of plan.uniqueAudioPaths) {
        lines.push(`- \`${mp3}\``);
      }
      lines.push('');
    }
  }

  if (plan.manualReviewItems.length > 0) {
    lines.push('## Shared Bank & Manual Wording Follow-Ups');
    lines.push('');
    lines.push('| Language | Item ID | Verdict | Source Target | Current Text | Reviewer Note |');
    lines.push('| --- | --- | --- | --- | --- | --- |');
    for (const item of plan.manualReviewItems) {
      const target = `\`${item.sourceFile}\` :: \`${item.sourcePath}\``;
      lines.push(`| ${escapeMdCell(`${item.englishName} (${item.language})`)} | \`${escapeMdCell(item.id)}\` | \`${item.result}\` | ${target} | ${escapeMdCell(item.localText)} | ${escapeMdCell(item.note || item.detail)} |`);
    }
    lines.push('');
  }

  if (plan.selectiveReRecordCommand) {
    lines.push('## Selective Re-Recording Command');
    lines.push('');
    lines.push('```sh');
    lines.push(plan.selectiveReRecordCommand);
    lines.push('```');
    lines.push('');
  }

  if (audioValidation) {
    lines.push('## Audio Validation (`--validate-audio`)');
    lines.push('');
    lines.push(`- **Checked:** ${audioValidation.checked} | **Exists:** ${audioValidation.exists} | **Missing:** ${audioValidation.missing} | **Manifest match:** ${audioValidation.manifestMatch}`);
    lines.push('');
    if (audioValidation.entries.length > 0) {
      lines.push('| MP3 Path | Status | Exists | Manifest Match | Disk Bytes | Manifest Bytes |');
      lines.push('| --- | --- | --- | --- | --- | --- |');
      for (const entry of audioValidation.entries) {
        lines.push(`| \`${escapeMdCell(entry.path)}\` | \`${entry.status}\` | ${entry.exists ? 'yes' : 'no'} | ${entry.manifestMatch ? 'yes' : 'no'} | ${entry.diskBytes} | ${entry.manifestBytes ?? 'n/a'} |`);
      }
      lines.push('');
    }
  }

  return lines.join('\n');
}

function usageText() {
  return [
    'Usage:',
    '  node dev-tools/apply_pae_language_review.cjs [--apply] [--allow-edition-mismatch] [--validate-audio] [--report-json=<path>] [--queue-md=<path>] <review1.json> [review2.json ...]',
    '',
    'Options:',
    '  --apply                     Atomically apply planned text updates to bridge/<lang>.json, page-reader.json, extra-glosses.json, ui_i18n.json (libGuide.*), and preliterate_phonics.json (lesllaNum.*) (default is safe dry-run)',
    '  --dry-run                   Preview triage, diff, and re-recording queue without writing repo files (default)',
    '  --allow-edition-mismatch    Proceed with a warning if review edition differs from current pae-study.html / manifests',
    '  --validate-audio            Verify every queued MP3 path against disk and audio manifest.json (reports exists/missing/manifestMatch)',
    '  --report-json=<path>        Write full machine-readable JSON triage report to <path>',
    '  --queue-md=<path>           Write Markdown audio re-recording queue to <path>',
    '  --root=<dir>                Override repository root directory (defaults to repo root)',
    '  --help, -h                  Show this help message',
  ].join('\n');
}

function parseCliArgs(argv) {
  const opts = {
    apply: false,
    dryRun: false,
    allowEditionMismatch: false,
    validateAudio: false,
    reportJson: null,
    queueMd: null,
    root: DEFAULT_ROOT,
    help: false,
    files: [],
  };

  for (const arg of argv) {
    if (arg === '--help' || arg === '-h') {
      opts.help = true;
    } else if (arg === '--apply') {
      opts.apply = true;
    } else if (arg === '--dry-run') {
      opts.dryRun = true;
    } else if (arg === '--allow-edition-mismatch') {
      opts.allowEditionMismatch = true;
    } else if (arg === '--validate-audio') {
      opts.validateAudio = true;
    } else if (arg.startsWith('--report-json=')) {
      const val = arg.slice('--report-json='.length).trim();
      if (!val) throw new Error('Missing path after --report-json=');
      opts.reportJson = val;
    } else if (arg.startsWith('--queue-md=')) {
      const val = arg.slice('--queue-md='.length).trim();
      if (!val) throw new Error('Missing path after --queue-md=');
      opts.queueMd = val;
    } else if (arg.startsWith('--root=')) {
      const val = arg.slice('--root='.length).trim();
      if (!val) throw new Error('Missing directory after --root=');
      opts.root = path.resolve(val);
    } else if (arg.startsWith('-')) {
      throw new Error(`Unknown option: ${arg}`);
    } else {
      opts.files.push(arg);
    }
  }

  if (opts.apply && opts.dryRun) {
    throw new Error('Cannot combine --apply and --dry-run.');
  }
  if (!opts.help && opts.files.length === 0) {
    throw new Error('Provide at least one review JSON file.');
  }
  return opts;
}

function formatConsoleSummary(plan, applyResult, audioValidation = null) {
  const lines = [];
  lines.push(`PAE Language Review Triage [${applyResult.applied ? 'APPLY' : 'DRY RUN'}]`);
  lines.push(`Edition: ${plan.edition}`);
  lines.push(`Inputs: ${plan.filesProcessed.length} file(s), ${plan.triage.total} unique item(s)` +
    (plan.duplicateCount ? ` (${plan.duplicateCount} identical duplicate mark(s) merged)` : ''));

  if (plan.warnings.length > 0) {
    lines.push('');
    lines.push('Warnings:');
    for (const warning of plan.warnings) lines.push(`  ! ${warning}`);
  }

  lines.push('');
  lines.push(`Triage: ${plan.triage.clear} clear · ${plan.triage.words} words · ${plan.triage.sound} sound · ${plan.triage.both} both (${plan.triage.flagged} flagged)`);
  for (const [code, stats] of Object.entries(plan.perLanguage)) {
    const audioTag = !stats.recorded ? ', device voice' : (stats.libraryRecorded === false ? ', guided audio' : '');
    lines.push(`  - ${code} (${stats.englishName}${audioTag}): ${stats.total} total (${stats.clear} clear, ${stats.words} words, ${stats.sound} sound, ${stats.both} both)`);
  }

  lines.push('');
  lines.push(`Planned source JSON text updates (${plan.textUpdates.length}):`);
  if (plan.textUpdates.length === 0) {
    lines.push('  (none)');
  } else {
    for (const u of plan.textUpdates) {
      lines.push(`  - [${u.language}] ${u.id} -> ${u.file} (${u.jsonPath})`);
      lines.push(`      - current:  ${JSON.stringify(u.currentText)}`);
      lines.push(`      + proposed: ${JSON.stringify(u.proposedText)}`);
      if (u.englishAudioAdvisory) {
        lines.push(`      ! note: English prompt MP3 ${u.englishAudioAdvisory} may need re-recording to match revised English text`);
      }
      if (u.localAudioAdvisory) {
        lines.push(`      ! note: Localized bridge MP3 ${u.localAudioAdvisory} may need re-recording to match revised text`);
      }
    }
  }
  if (plan.unchangedUpdates.length > 0) {
    lines.push(`  (${plan.unchangedUpdates.length} update(s) already matched current source text and were skipped)`);
  }

  if (plan.manualReviewItems.length > 0) {
    lines.push('');
    lines.push(`Shared-bank & manual wording follow-ups (${plan.manualReviewItems.length}):`);
    for (const m of plan.manualReviewItems) {
      lines.push(`  - [${m.language}] ${m.id} (${m.result}) -> ${m.sourceFile} :: ${m.sourcePath}`);
      lines.push(`      current: ${JSON.stringify(m.localText)}`);
      lines.push(`      note:    ${JSON.stringify(m.note || '(no suggested text)')}`);
      lines.push(`      reason:  ${m.detail}`);
    }
  }

  lines.push('');
  lines.push(`Audio re-recording queue (${plan.rerecordingQueue.length} item(s), ${plan.uniqueAudioPaths.length} unique MP3 path(s)):`);
  if (plan.rerecordingQueue.length === 0) {
    lines.push('  (none)');
  } else {
    for (const q of plan.rerecordingQueue) {
      const target = q.audioPaths.length
        ? q.audioPaths.join(', ')
        : `[${q.deviceVoiceNote || 'device voice only'}]`;
      lines.push(`  - [${q.language}] ${q.id} (${q.result}) -> ${target}`);
      lines.push(`      EN: ${JSON.stringify(q.englishText)} | Local: ${JSON.stringify(q.localText)}${q.note ? ` | Note: ${JSON.stringify(q.note)}` : ''}`);
      if (q.audioPaths.length > 0 && q.deviceVoiceNote) {
        lines.push(`      voice: ${q.deviceVoiceNote}`);
      }
    }
  }

  if (plan.selectiveReRecordCommand) {
    lines.push('');
    lines.push('Selective bridge audio re-recording command:');
    lines.push(`  ${plan.selectiveReRecordCommand}`);
  }

  if (audioValidation) {
    lines.push('');
    lines.push(`Audio validation (--validate-audio): ${audioValidation.checked} checked · ${audioValidation.exists} exist · ${audioValidation.missing} missing · ${audioValidation.manifestMatch} manifestMatch`);
    for (const entry of audioValidation.entries) {
      lines.push(`  - [${entry.status}] ${entry.path} (exists=${entry.exists}, manifestMatch=${entry.manifestMatch}${entry.exists ? `, ${entry.diskBytes} B` : ''})`);
    }
  }

  lines.push('');
  if (applyResult.applied) {
    if (applyResult.writtenFiles.length === 0) {
      lines.push('Apply complete: 0 source files needed changes.');
    } else {
      lines.push(`Applied ${applyResult.updatedCount} text update(s) across ${applyResult.writtenFiles.length} file(s):`);
      for (const wf of applyResult.writtenFiles) {
        lines.push(`  - ${wf.file} (${wf.updateCount} update(s), ${wf.bytes} bytes)`);
      }
    }
    lines.push('');
    lines.push('Follow-up commands:');
    for (const cmd of applyResult.followUpCommands) {
      lines.push(`  ${cmd}`);
    }
  } else {
    lines.push(`Dry run complete. No source files were modified. Re-run with --apply to write ${plan.textUpdates.length} update(s) across ${plan.targetFiles.length} file(s).`);
  }

  return lines.join('\n');
}

function runCli(argv = process.argv.slice(2)) {
  const opts = parseCliArgs(argv);
  if (opts.help) {
    return { exitCode: 0, stdout: usageText() };
  }
  const context = loadReviewContext(opts.root);
  const validated = loadAndValidateReviews(opts.files, {
    context,
    allowEditionMismatch: opts.allowEditionMismatch,
  });
  const plan = planReviewUpdates(validated, { context });
  const applyResult = applyReviewPlan(plan, { root: opts.root, dryRun: !opts.apply });
  const audioValidation = opts.validateAudio ? validateQueueAudio(plan, { root: opts.root, context }) : null;

  if (opts.reportJson) {
    const reportBody = {
      format: plan.format,
      mode: applyResult.applied ? 'apply' : 'dry-run',
      edition: plan.edition,
      warnings: plan.warnings,
      filesProcessed: plan.filesProcessed,
      duplicateCount: plan.duplicateCount,
      triage: plan.triage,
      perLanguage: plan.perLanguage,
      textUpdates: plan.textUpdates,
      unchangedUpdates: plan.unchangedUpdates,
      manualReviewItems: plan.manualReviewItems,
      rerecordingQueue: plan.rerecordingQueue,
      uniqueAudioPaths: plan.uniqueAudioPaths,
      selectiveBridgeClipIds: plan.selectiveBridgeClipIds,
      selectiveReRecordCommand: plan.selectiveReRecordCommand,
      ...(audioValidation ? { audioValidation } : {}),
      applied: applyResult,
    };
    atomicWriteFile(path.resolve(opts.reportJson), JSON.stringify(reportBody, null, 2) + '\n');
  }

  if (opts.queueMd) {
    atomicWriteFile(path.resolve(opts.queueMd), formatQueueMarkdown(plan, audioValidation));
  }

  return {
    exitCode: 0,
    stdout: formatConsoleSummary(plan, applyResult, audioValidation),
    plan,
    applyResult,
    audioValidation,
  };
}

if (require.main === module) {
  try {
    const result = runCli(process.argv.slice(2));
    if (result.stdout) console.log(result.stdout);
    process.exit(result.exitCode);
  } catch (err) {
    console.error('Error: ' + (err && err.message ? err.message : String(err)));
    if (!err?.code) {
      console.error('\n' + usageText());
    }
    process.exit(1);
  }
}

module.exports = {
  REVIEW_FORMAT,
  RECORDED_LANGUAGES,
  EXTRA_LANGUAGES,
  SUPPORTED_LANGUAGES,
  VALID_RESULTS,
  MAX_NOTE_LENGTH,
  LIB_GUIDE_SLUGS,
  FOLLOW_UP_COMMANDS,
  loadReviewContext,
  computeCurrentEdition,
  loadAndValidateReviews,
  planReviewUpdates,
  applyReviewPlan,
  validateQueueAudio,
  formatQueueMarkdown,
  parseCliArgs,
  runCli,
};
