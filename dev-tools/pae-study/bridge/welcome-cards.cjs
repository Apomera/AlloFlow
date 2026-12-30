'use strict';

// A local print and language selection tool. Take the invitations from the tested
// guide, including the languages that have no separate library translation.
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const read = rel => fs.readFileSync(path.join(__dirname, rel), 'utf8').replace(/\r\n/g, '\n');
const sha = body => createHash('sha256').update(body).digest('base64');

module.exports = function welcomeCards(guide) {
  const { languages, ui, cards } = JSON.parse(guide.match(/id="lesson-data">(.+?)<\/script>/)[1]);
  const hello = cards['pol-09'];
  const bank = JSON.parse(read('../../../pae_multilingual_audio/manifest.json')).clips;
  const recordings = new Map(Object.values(bank).map(clip => [clip.file, clip]));
  // Staff can put the language board on a second device with no network
  // or learner profiles. Only the guide's own greeting travels with it.
  function sample(code, greeting) {
    const file = code + '/pb-pol-09.mp3';
    const clip = recordings.get(file);
    if (!clip || clip.lang !== code || clip.text !== greeting || hello.native.replace('@', code) !== 'pae_multilingual_audio/' + file) {
      throw Error('Check greeting for ' + code);
    }
    const bytes = fs.readFileSync(path.join(__dirname, '../../../pae_multilingual_audio', file));
    if (bytes.length !== clip.bytes || createHash('sha256').update(bytes).digest('hex') !== clip.sha256) {
      throw Error('Wrong greeting audio for ' + code);
    }
    return 'data:audio/mpeg;base64,' + bytes.toString('base64');
  }
  const keys = ['intro', 'language', 'english', 'listen', 'quiet', 'short', 'continue', 'lab',
    'offlineInvite', 'online', 'offline', 'guide', 'download', 'verify', 'ready', 'audioTest', 'audioYes', 'audioNo', 'audioTips'];
  const labels = languages.map(({ code, name, englishName, dir, recorded }) => {
    const greeting = code === 'en' ? hello.en : hello.meaning[code];
    if (!/^[a-z]{2}$/.test(code) || !englishName || !greeting) throw Error('Missing language board label');
    const text = {};
    for (const key of [...keys, 'preview', 'soundHelp', 'privacyNotice', 'stop']) {
      if (!ui[code]?.[key]) throw Error('Missing invitation wording ' + code + ' ' + key);
      text[key] = ui[code][key];
    }
    return { code, name, englishName, dir, text, greeting, clip: recorded ? sample(code, greeting) : '' };
  });
  // Use the same local matrix encoder as the library, omitting its optional
  // HTML generation methods. The page only draws black cells on white.
  const encoder = read('../../../qrcode.js').replace(/_this\.createTableTag = [\s\S]*?(?=return _this;)/, '');
  const html = read('welcome-cards.html')
    .replace('__ENCODER__', () => encoder)
    .replace('__ART__', () => read('art.js'))
    .replace('__SOUND__', () => read('sound.js'))
    .replace('__DATA__', () => JSON.stringify(labels).replace(/</g, '\\u003c'));
  return html.replace('__STYLE__', sha(html.match(/<style>([\s\S]*?)<\/style>/)[1]))
    .replace('__SCRIPT__', sha(html.match(/<script>([\s\S]*?)<\/script>/)[1]));
};
