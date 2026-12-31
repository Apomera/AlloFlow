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
const topicPacks = [
  {
    id: 'school',
    label: 'School & Waitlist',
    items: [
      ['pb-lab-01', 'school'], ['pb-lab-02', 'slowTalk'], ['pb-lab-03', 'class'], ['pb-lab-05', 'help'],
      ['pb-lab-06', 'clock'], ['pb-lab-08', 'english'], ['pb-lab-09', 'forms'], ['pb-lab-12', 'tomorrow']
    ]
  },
  {
    id: 'health',
    label: 'Health & Clinic',
    items: [
      ['pb-hlth-01', 'english'], ['pb-hlth-02', 'clock'], ['pb-hlth-03', 'pharmacy'], ['pb-hlth-04', 'doctor'],
      ['pb-hlth-05', 'pharmacy'], ['pb-hlth-06', 'health'], ['pb-hlth-07', 'forms'], ['pb-hlth-11', 'date']
    ]
  },
  {
    id: 'work',
    label: 'Work & Job',
    items: [
      ['pb-work-01', 'morning'], ['pb-work-02', 'forms'], ['pb-work-03', 'clock'], ['pb-work-04', 'clinic'],
      ['pb-work-05', 'pay'], ['pb-work-06', 'help'], ['pb-work-09', 'job'], ['pb-work-11', 'thanks']
    ]
  },
  {
    id: 'transit',
    label: 'Transit & Housing',
    items: [
      ['pb-city-01', 'bus'], ['pb-city-02', 'rent'], ['pb-city-03', 'pay'], ['pb-city-04', 'bus'],
      ['pb-city-05', 'directions'], ['pb-city-06', 'wash'], ['pb-city-08', 'reading'], ['pb-city-09', 'drive']
    ]
  },
  {
    id: 'community',
    label: 'Community & Everyday',
    items: [
      ['pb-pol-01', 'slowTalk'], ['pb-pol-02', 'thanks'], ['pb-pol-04', 'english'], ['pb-pol-05', 'phone'],
      ['pb-pol-07', 'directions'], ['pb-pol-09', 'welcome'], ['pb-pol-10', 'wash'], ['pb-pol-12', 'forms']
    ]
  }
];

function renderCard({ key, index, code, dir, englishName, en, meaningText, picture, showLanguage }) {
  const meaning = code === 'en' ? '<div class="line" aria-hidden="true"></div>' :
    '<p lang="' + code + '" dir="' + dir + '">' + escape(meaningText) + '</p>';
  const label = showLanguage && code !== 'en' ? '<span class="language">' + escape(englishName) + '</span>' : '';
  return '<li data-key="' + key + '"><span class="number" aria-hidden="true">' + (index + 1) + '</span>' + label +
    picture + '<strong lang="en" dir="ltr">' + escape(en) + '</strong>' + meaning + '</li>';
}

module.exports = function phraseSheets(guide) {
  const { languages, cards } = JSON.parse(guide.match(/id="lesson-data">(.+?)<\/script>/)[1]);
  const phrasebook = JSON.parse(fs.readFileSync(path.join(__dirname, '../phrasebook_12lang.json'), 'utf8'));
  const byPhraseId = new Map(phrasebook.phrases.map(row => [row.id, row]));
  // Run only the repository's drawing functions. Data from the lesson
  // goes through the HTML encoder and is never evaluated.
  const art = vm.runInNewContext(source('art.js') + '\nart', Object.create(null));
  const links = [], starterSheets = [];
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
      return renderCard({
        key, index: i, code, dir, englishName,
        en: row.en, meaningText: row.meaning?.[code] || '',
        picture, showLanguage: key === 'hlth-01'
      });
    });
    starterSheets.push('<section class="sheet" id="sheet-' + code + '" aria-labelledby="title-' + code + '">' +
      '<header><div><span>AlloFlow · Everyday phrases</span><h2 id="title-' + code + '">' + native + '</h2></div>' +
      '<div class="guide">Cut along the dotted lines<br>Point to a picture or show a phrase</div></header>' +
      '<ol role="list">' + items.join('\n') + '</ol>' +
      '<footer><span>Practice cards · Draft for fluent review</span><span>' + page + ' / ' + languages.length + '</span></footer>' +
      '<a class="back" href="#all">All languages</a></section>');
  }

  const packButtons = [
    '<label class="pack-tab"><input type="radio" name="pack" id="pack-starter" value="starter" checked><span>Starter 8 · Everyday essentials</span></label>'
  ];
  const groups = ['<div class="pack-group" data-pack="starter">\n' + starterSheets.join('\n') + '\n</div>'];

  for (const pack of topicPacks) {
    packButtons.push('<label class="pack-tab"><input type="radio" name="pack" id="pack-' + pack.id + '" value="' + pack.id + '"><span>' + escape(pack.label) + '</span></label>');
    const packSheets = [];
    for (const [index, language] of languages.entries()) {
      const { code, dir, name, englishName } = language;
      const page = index + 1;
      const native = '<bdi lang="' + code + '" dir="' + dir + '">' + escape(name) + '</bdi>';
      const items = pack.items.map(([phraseId, artKey], i) => {
        const row = byPhraseId.get(phraseId);
        if (!row?.text?.en || (code !== 'en' && !row.text?.[code])) throw Error('Missing topic phrase ' + phraseId + ' in ' + code);
        const picture = art(artKey);
        if (picture.includes('undefined')) throw Error('Missing picture ' + artKey + ' for ' + phraseId);
        return renderCard({
          key: phraseId.replace(/^pb-/, ''), index: i, code, dir, englishName,
          en: row.text.en, meaningText: row.text[code] || '',
          picture, showLanguage: i === 0
        });
      });
      const sheetId = 'pack-' + pack.id + '-' + code;
      const titleId = 'title-' + pack.id + '-' + code;
      packSheets.push('<section class="topic-sheet" data-lang="' + code + '" data-pack="' + pack.id + '" id="' + sheetId + '" aria-labelledby="' + titleId + '">' +
        '<header><div><span>AlloFlow · Everyday phrases · ' + escape(pack.label) + '</span><h2 id="' + titleId + '">' + native + '</h2></div>' +
        '<div class="guide">Cut along the dotted lines<br>Point to a picture or show a phrase</div></header>' +
        '<ol role="list">' + items.join('\n') + '</ol>' +
        '<footer><span>' + escape(pack.label) + ' · Draft for fluent review</span><span>' + page + ' / ' + languages.length + '</span></footer>' +
        '<a class="back" href="#all">All languages</a></section>');
    }
    groups.push('<div class="pack-group" data-pack="' + pack.id + '">\n' + packSheets.join('\n') + '\n</div>');
  }

  const template = source('phrase-sheets.html');
  const style = template.match(/<style>([\s\S]*?)<\/style>/)[1];
  return template.replace('__STYLE__', createHash('sha256').update(style).digest('base64'))
    .replace('__PACKS__', () => packButtons.join('\n'))
    .replace('__LINKS__', () => links.join('\n'))
    .replace('__SHEETS__', () => groups.join('\n'));
};
module.exports.topicPacks = topicPacks;
