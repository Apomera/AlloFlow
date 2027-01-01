'use strict';

// This staff-only sheet travels beside site/ in the extracted pilot kit. Build
// from the release itself so the review cannot drift from what learners see.
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const digest = text => createHash('sha256').update(text).digest('base64');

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

function loadLibraryReviewExtras(rootDir, languages, prompts) {
  const uiI18nPath = path.join(rootDir, 'dev-tools', 'pae-study', 'ui_i18n.json');
  const prelitPath = path.join(rootDir, 'dev-tools', 'pae-study', 'preliterate_phonics.json');
  const uiI18n = JSON.parse(fs.readFileSync(uiI18nPath, 'utf8'));
  const prelit = JSON.parse(fs.readFileSync(prelitPath, 'utf8'));

  const libGuides = LIB_GUIDE_SLUGS.map(([slug, key]) => {
    const enText = uiI18n.languages?.en?.strings?.[key] || '';
    const enClip = prompts.clips['lib-guide-' + slug];
    const enAudio = enClip ? 'pae_bridge_audio/' + enClip.file : '';
    const local = {};
    const audio = {};
    if (enAudio) audio.en = enAudio;
    for (const { code } of languages) {
      if (code === 'en') {
        local.en = enText;
        continue;
      }
      local[code] = uiI18n.languages?.[code]?.strings?.[key] || '';
      const clip = prompts.clips[code + '/lib-guide-' + slug];
      if (clip) audio[code] = 'pae_bridge_audio/' + clip.file;
    }
    return { slug, key, en: enText, enAudio, local, audio };
  });

  const lesllaNums = (prelit.survivalNumeracy || []).map(row => {
    const enText = row.audioText || '';
    const enClip = prompts.clips['leslla-num-' + row.id];
    const enAudio = enClip ? 'pae_bridge_audio/' + enClip.file : '';
    const local = { en: enText };
    const audio = {};
    if (enAudio) audio.en = enAudio;
    for (const { code } of languages) {
      if (code === 'en') continue;
      local[code] = row.localizedAudioText?.[code] || '';
      const clip = prompts.clips[code + '/leslla-num-' + row.id];
      if (clip) audio[code] = 'pae_bridge_audio/' + clip.file;
    }
    return {
      id: row.id,
      category: row.category || '',
      title: row.title || row.id,
      en: enText,
      enAudio,
      local,
      audio,
    };
  });

  return { libGuides, lesllaNums };
}

function languageReview(guide, prompts, options = {}) {
  const rootDir = path.resolve(options.root || path.resolve(__dirname, '../../..'));
  const { languages, ui, cards, spoken, spokenLocal = [], answerClips } = JSON.parse(guide.match(/id="lesson-data">(.+?)<\/script>/)[1]);
  const words = Object.entries(cards).filter(([, row]) => row.meaning);
  const recordings = {};
  for (const key of spoken) {
    const clip = prompts.clips[key === 'intro' ? 'startintro' : key] || prompts.clips[key];
    if (clip && ui.en[key] === clip.text) recordings[key] = 'pae_bridge_audio/' + clip.file;
  }
  const localRecordings = {};
  for (const { code } of languages) {
    if (code === 'en') continue;
    const perLang = {};
    for (const key of spokenLocal) {
      const clip = prompts.clips[code + '/' + key];
      if (clip && ui[code]?.[key] === clip.text) perLang[key] = 'pae_bridge_audio/' + clip.file;
    }
    const localStart = prompts.clips[code + '/startintro'];
    if (localStart && ui[code]?.intro === localStart.text) perLang.intro = 'pae_bridge_audio/' + localStart.file;
    if (Object.keys(perLang).length) localRecordings[code] = perLang;
  }
  // Numeric labels are enumerated first by JS. Keep each task's choices
  // together in recording order so a reviewer can hear all three in a row.
  const replies = Object.entries(answerClips).sort(([, a], [, b]) => a.localeCompare(b)).map(([label, key]) => {
    const clip = prompts.clips[key];
    return [key, label, clip.text, 'pae_bridge_audio/' + clip.file];
  });
  const { libGuides, lesllaNums } = loadLibraryReviewExtras(rootDir, languages, prompts);
  // A review can resume after a visual change, but never silently carry an
  // old verdict across revised wording or replacement recordings.
  const content = { languages, ui, words, recordings, replies };
  const banks = ['pae_audio', 'pae_multilingual_audio', 'pae_prelit_audio'].map(dir =>
    JSON.parse(fs.readFileSync(path.join(rootDir, dir, 'manifest.json'), 'utf8')).clips);
  const edition = digest(JSON.stringify([content, prompts.clips, ...banks]));
  const data = JSON.stringify({ ...content, localRecordings, libGuides, lesllaNums, edition }).replace(/</g, '\\u003c');
  // The reviewer hears the same local voice and pace used by the guide.
  // Pass no audio URL for this check so English playback cannot mask a missing voice.
  const source = name => fs.readFileSync(path.join(__dirname, name), 'utf8').replace(/\r\n/g, '\n');
  const page = source('language-review.html').replace('__SOUND__', () => source('sound.js'))
    .replace('__NOTES__', () => source('review-notes.js'));
  return page.replace('__STYLE__', digest(page.match(/<style>([\s\S]*?)<\/style>/)[1]))
    .replace('__SCRIPT__', digest(page.match(/<script>([\s\S]*?)<\/script>/)[1]))
    .replace('__DATA__', () => data);
}

languageReview.LIB_GUIDE_SLUGS = LIB_GUIDE_SLUGS;
languageReview.loadLibraryReviewExtras = loadLibraryReviewExtras;

module.exports = languageReview;
