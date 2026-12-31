'use strict';

// This staff-only sheet travels beside site/ in the extracted pilot kit. Build
// from the release itself so the review cannot drift from what learners see.
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const digest = text => createHash('sha256').update(text).digest('base64');

module.exports = function languageReview(guide, prompts) {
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
  // A review can resume after a visual change, but never silently carry an
  // old verdict across revised wording or replacement recordings.
  const content = { languages, ui, words, recordings, replies };
  const banks = ['pae_audio', 'pae_multilingual_audio', 'pae_prelit_audio'].map(dir =>
    JSON.parse(fs.readFileSync(path.resolve(__dirname, '../../..', dir, 'manifest.json'), 'utf8')).clips);
  const edition = digest(JSON.stringify([content, prompts.clips, ...banks]));
  const data = JSON.stringify({ ...content, localRecordings, edition }).replace(/</g, '\\u003c');
  // The reviewer hears the same local voice and pace used by the guide.
  // Pass no audio URL for this check so English playback cannot mask a missing voice.
  const source = name => fs.readFileSync(path.join(__dirname, name), 'utf8').replace(/\r\n/g, '\n');
  const page = source('language-review.html').replace('__SOUND__', () => source('sound.js'))
    .replace('__NOTES__', () => source('review-notes.js'));
  return page.replace('__STYLE__', digest(page.match(/<style>([\s\S]*?)<\/style>/)[1]))
    .replace('__SCRIPT__', digest(page.match(/<script>([\s\S]*?)<\/script>/)[1]))
    .replace('__DATA__', () => data);
};
