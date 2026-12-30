'use strict';

// Script-free cards for a phone or printer. The draft wording and the
// pictures come from the same sources as Guided learning.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { createHash } = require('node:crypto');
const source = name => fs.readFileSync(path.join(__dirname, name), 'utf8').replace(/\r\n/g, '\n');
const escape = value => String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const prompts = ['hlth-01', 'lab-02', 'pol-07', 'pol-05', 'city-01', 'hlth-05', 'pol-12', 'pol-02'];

module.exports = function phraseSheets(guide) {
  const { languages, cards } = JSON.parse(guide.match(/id="lesson-data">(.+?)<\/script>/)[1]);
  // Run only the repository's drawing functions. Data from the lesson
  // goes through the HTML encoder and is never evaluated.
  const art = vm.runInNewContext(source('art.js') + '\nart', Object.create(null));
  const links = [], sheets = [];
  for (const [index, language] of languages.entries()) {
    const { code, dir, name, englishName } = language;
    if (!/^[a-z]{2}$/.test(code) || !['rtl', 'ltr'].includes(dir) || !englishName) throw Error('Invalid language');
    const page = index + 1;
    const native = '<bdi lang="' + code + '" dir="' + dir + '">' + escape(name) + '</bdi>';
    links.push('<a href="#sheet-' + code + '">' + page + ' ' + native + '</a>');
    const items = prompts.map((key, i) => {
      const row = cards[key];
      if (!row?.en || (code !== 'en' && !row.meaning?.[code])) throw Error('Missing phrase ' + key + ' in ' + code);
      const picture = art(row.image);
      if (picture.includes('undefined')) throw Error('Missing picture ' + key);
      const meaning = code === 'en' ? '<div class="line" aria-hidden="true"></div>' :
        '<p lang="' + code + '" dir="' + dir + '">' + escape(row.meaning[code]) + '</p>';
      const label = key === 'hlth-01' && code !== 'en' ? '<span class="language">' + escape(englishName) + '</span>' : '';
      return '<li data-key="' + key + '"><span class="number" aria-hidden="true">' + (i + 1) + '</span>' + label +
        picture + '<strong lang="en" dir="ltr">' + escape(row.en) + '</strong>' + meaning + '</li>';
    });
    sheets.push('<section class="sheet" id="sheet-' + code + '" aria-labelledby="title-' + code + '">' +
      '<header><div><span>AlloFlow · Everyday phrases</span><h2 id="title-' + code + '">' + native + '</h2></div>' +
      '<div class="guide">Cut along the dotted lines<br>Point to a picture or show a phrase</div></header>' +
      '<ol role="list">' + items.join('\n') + '</ol>' +
      '<footer><span>Practice cards · Draft for fluent review</span><span>' + page + ' / ' + languages.length + '</span></footer>' +
      '<a class="back" href="#all">All languages</a></section>');
  }
  const template = source('phrase-sheets.html');
  const style = template.match(/<style>([\s\S]*?)<\/style>/)[1];
  return template.replace('__STYLE__', createHash('sha256').update(style).digest('base64'))
    .replace('__LINKS__', () => links.join('\n')).replace('__SHEETS__', () => sheets.join('\n'));
};
