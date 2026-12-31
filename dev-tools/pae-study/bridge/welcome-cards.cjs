'use strict';

// A local print and language selection tool. Take the invitations from the tested
// guide across all 16 supported languages.
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const read = rel => fs.readFileSync(path.join(__dirname, rel), 'utf8').replace(/\r\n/g, '\n');
const sha = body => createHash('sha256').update(body).digest('base64');

module.exports = function welcomeCards(guide) {
  const { languages, ui, cards } = JSON.parse(guide.match(/id="lesson-data">(.+?)<\/script>/)[1]);
  const hello = cards['pol-09'];
  const multilingualClips = JSON.parse(read('../../../pae_multilingual_audio/manifest.json')).clips;
  const bridgeClips = JSON.parse(read('../../../pae_bridge_audio/manifest.json')).clips;
  const banks = {
    pae_multilingual_audio: new Map(Object.values(multilingualClips).map(clip => [clip.file, clip])),
    pae_bridge_audio: new Map(Object.values(bridgeClips).map(clip => [clip.file, clip]))
  };
  // Staff can put the language board on a second device with no network
  // or learner profiles. Only the guide's own greetings and public voluntary
  // invitation audio travel with it.
  function embedClip(folder, clip) {
    const bytes = fs.readFileSync(path.join(__dirname, '../../..', folder, clip.file));
    if (bytes.length !== clip.bytes || createHash('sha256').update(bytes).digest('hex') !== clip.sha256) {
      throw Error('Wrong embedded audio for ' + folder + '/' + clip.file);
    }
    return 'data:audio/mpeg;base64,' + bytes.toString('base64');
  }
  function sample(code, greeting, preview, libraryRecorded) {
    const pattern = libraryRecorded ? hello.native : hello.extraNative;
    const expected = pattern ? pattern.replace('@', code) : '';
    const slash = preview.indexOf('/');
    const folder = slash > 0 ? preview.slice(0, slash) : '';
    const file = slash > 0 ? preview.slice(slash + 1) : '';
    const clip = Object.hasOwn(banks, folder) ? banks[folder].get(file) : null;
    if (!clip || clip.lang !== code || clip.text !== greeting || expected !== preview) {
      throw Error('Check greeting for ' + code);
    }
    return embedClip(folder, clip);
  }
  const offerKeys = [['startintro', 'intro'], ['lab', 'lab'], ['privacyNotice', 'privacyNotice']];
  function offerAudio(code, text) {
    return offerKeys.map(([clipKey, textKey]) => {
      const id = code === 'en' ? clipKey : code + '/' + clipKey;
      const expectedFile = (code === 'en' ? '' : code + '/') + clipKey.toLowerCase() + '.mp3';
      const clip = bridgeClips[id];
      if (!clip || clip.lang !== code || clip.file !== expectedFile || clip.text !== text[textKey]) {
        throw Error('Check invitation audio for ' + id);
      }
      return embedClip('pae_bridge_audio', clip);
    });
  }
  const keys = ['intro', 'language', 'english', 'listen', 'quiet', 'short', 'continue', 'lab',
    'offlineInvite', 'online', 'offline', 'guide', 'download', 'verify', 'ready', 'audioTest', 'audioYes', 'audioNo', 'audioTips'];
  const labels = languages.map(({ code, name, englishName, dir, recorded, libraryRecorded, extraAudio, previewAudio }) => {
    const greeting = code === 'en' ? hello.en : hello.meaning[code];
    if (!/^[a-z]{2}$/.test(code) || !englishName || !greeting) throw Error('Missing language board label');
    const text = {};
    for (const key of [...keys, 'preview', 'soundHelp', 'privacyNotice', 'stop']) {
      if (!ui[code]?.[key]) throw Error('Missing invitation wording ' + code + ' ' + key);
      text[key] = ui[code][key];
    }
    const isPps = typeof extraAudio === 'boolean' ? !extraAudio : (typeof libraryRecorded === 'boolean' ? libraryRecorded : Boolean(recorded));
    const preview = previewAudio || (recorded ? 'pae_multilingual_audio/' + code + '/pb-pol-09.mp3' : '');
    return {
      code, name, englishName, dir,
      recorded: Boolean(recorded),
      libraryRecorded: isPps,
      extraAudio: !isPps,
      previewAudio: preview,
      text, greeting,
      clip: recorded ? sample(code, greeting, preview, isPps) : '',
      offerClips: offerAudio(code, text)
    };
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
