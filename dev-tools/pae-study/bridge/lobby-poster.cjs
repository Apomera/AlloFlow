'use strict';

// Offline 1-Page US Letter Waiting-Room Lobby QR Poster for Portland Adult Education
// (14 Locust St). Renders all 16 languages in native script/RTL and embeds qrcode.js
// under strict SHA-256 CSP so staff can generate a custom hosted QR code offline.
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');

const read = rel => fs.readFileSync(path.join(__dirname, rel), 'utf8').replace(/\r\n/g, '\n');
const sha = body => createHash('sha256').update(body).digest('base64');
const escape = value => String(value ?? '').replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));

function lobbyPoster(guide) {
  const { languages } = JSON.parse(guide.match(/id="lesson-data">(.+?)<\/script>/)[1]);
  if (!Array.isArray(languages) || languages.length !== 16) {
    throw Error('Expected 16 languages for lobby poster, got ' + (languages ? languages.length : 0));
  }
  const chips = languages.map(({ code, name, englishName, dir }) => {
    if (!/^[a-z]{2}$/.test(code) || !name || !englishName || (dir !== 'ltr' && dir !== 'rtl')) {
      throw Error('Invalid language metadata for lobby poster: ' + code);
    }
    return `<li class="lang-chip" lang="${escape(code)}" dir="${escape(dir)}"><span class="native">${escape(name)}</span><span class="eng" lang="en" dir="ltr">${escape(englishName)}</span></li>`;
  }).join('\n');

  const encoder = read('../../../qrcode.js').replace(/_this\.createTableTag = [\s\S]*?(?=return _this;)/, '');
  const html = read('lobby-poster.html')
    .replace('__LANG_CHIPS__', () => chips)
    .replace('__ENCODER__', () => encoder);
  return html
    .replace('__STYLE__', sha(html.match(/<style>([\s\S]*?)<\/style>/)[1]))
    .replace('__SCRIPT__', sha(html.match(/<script>([\s\S]*?)<\/script>/)[1]));
}

module.exports = lobbyPoster;
