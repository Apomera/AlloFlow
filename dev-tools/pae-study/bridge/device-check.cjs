'use strict';

// This is a staff worksheet. Build it from the same guide as the kit, without
// shipping a second copy of its curriculum or reading a learner's browser.
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');

module.exports = function deviceCheck(guide) {
  const body = guide.match(/id="lesson-data">(.+?)<\/script>/);
  if (!body) throw Error('Missing guided labels for the staff device check');
  const { languages, ui } = JSON.parse(body[1]);
  const template = fs.readFileSync(path.join(__dirname, 'device-check.html'), 'utf8').replace(/\r\n/g, '\n');
  const keys = new Set([...template.matchAll(/data-key="([A-Za-z]+)"/g)].map(match => match[1]));
  const cues = languages.map(({ code, name, englishName, recorded, dir }) => {
    const labels = {};
    for (const key of keys) {
      const label = ui[code][key];
      if (typeof label !== 'string' || !label.trim()) throw Error('Missing device prompt ' + code + '/' + key);
      labels[key] = label;
    }
    return { code, name, englishName, recorded, dir, labels };
  });
  const page = template.replace('__RELEASE__', createHash('sha256').update(guide).digest('hex').slice(0, 12))
    .replace('__CUES__', () => JSON.stringify(cues).replace(/</g, '\\u003c'));
  const hash = block => createHash('sha256').update(block).digest('base64');
  return page.replace('__CSS__', hash(page.match(/<style>([\s\S]+?)<\/style>/)[1]))
    .replace('__JS__', hash(page.match(/<script>([\s\S]+?)<\/script>/)[1]));
};
