'use strict';

// The pilot kit reuses these six pictures for its cut-out listening cards.
// Only the staff handout includes the six complete spoken sentences.
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const digest = (value, format = 'hex') => createHash('sha256').update(value).digest(format);
const read = name => fs.readFileSync(path.join(__dirname, name));
const tasks = {
  bus: { title: 'Bus numbers', unit: 'route', values: [2, 5, 10] },
  time: { title: 'Appointment times', unit: 'visit', values: [10, 3, 9] }
};
const words = { 2: 'two', 3: 'three', 5: 'five', 9: 'nine', 10: 'ten' };

module.exports = function listeningCards(guide) {
  const { sets } = JSON.parse(guide.match(/id="lesson-data">(.+?)<\/script>/)[1]);
  const bank = JSON.parse(read('pilot-clips/manifest.json'));
  const content = {};
  for (const [key, { title, unit, values }] of Object.entries(tasks)) {
    content[key] = { title, cards: values.map(n => {
      const label = key === 'bus' ? 'Bus ' + n : n + ':00';
      const text = key === 'bus' ? 'Take bus ' + words[n] + '.' : 'Your appointment is at ' + words[n] + '.';
      const file = key + '-' + n + '.mp3';
      const clip = bank.clips[file], bytes = read('pilot-clips/' + file);
      if (!sets[unit].options.includes(label) || !clip || clip.text !== text ||
        bytes.length !== clip.bytes || digest(bytes) !== clip.sha256) throw Error('Check pilot cue ' + file);
      return { n, label, text, audio: 'data:audio/mpeg;base64,' + bytes.toString('base64') };
    }) };
  }
  let html = read('listening-cards.html').toString('utf8').replace(/\r\n/g, '\n');
  for (const name of ['style', 'script']) {
    const body = html.match(new RegExp('<' + name + '>([\\s\\S]*?)</' + name + '>'))[1];
    html = html.replace('__' + name.toUpperCase() + '__', digest(body, 'base64'));
  }
  return html.replace('__DATA__', () => JSON.stringify(content).replace(/</g, '\\u003c'));
};
