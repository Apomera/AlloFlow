'use strict';

const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '../../..');
const source = name => fs.readFileSync(path.join(__dirname, name), 'utf8').replace(/\r\n/g, '\n');
const json = value => JSON.stringify(value).replace(/</g, '\\u003c');
const recorded = ['en', 'pt', 'fr', 'ar', 'so', 'sw', 'es', 'ht', 'vi', 'zh', 'ln', 'rw'];
// A cut-out interpreter request needs a label an English-speaking reader
// can recognize after the sheet heading has been removed.
const englishNames = { en:'English', pt:'Portuguese', fr:'French', ar:'Arabic', so:'Somali', sw:'Swahili',
  es:'Spanish', ht:'Haitian Creole', vi:'Vietnamese', zh:'Chinese', ln:'Lingala', rw:'Kinyarwanda',
  km:'Khmer', rn:'Kirundi', ps:'Pashto', fa:'Persian' };
const spoken = ['language', 'goal', 'helpText', 'say', 'intro', 'picture', 'word', 'letter', 'reply', 'check', 'good',
  'again', 'done', 'continue', 'english', 'school', 'citizen', 'drive', 'health', 'job', 'next', 'finish',
  'audioTest', 'audioPlayed', 'audioTips', 'revisitNote', 'privacy', 'personal', 'evidence', 'download', 'verify', 'guest', 'ready',
  'libraryOffline', 'offlineInvite', 'unmute', 'checking', 'reviewLater', 'lab', 'privacyNotice', 'quietText', 'private', 'remember'];

function buildBridge(content, library, digest) {
  const course = require('./curriculum.cjs')(content);
  const extra = JSON.parse(source('extra-glosses.json'));
  const startOrder = [...recorded, 'km', 'rn', 'ps', 'fa'];
  const ui = {};
  const languages = startOrder.map(code => {
    const locale = content.i18n.languages[code] || extra[code];
    const strings = JSON.parse(source(code + '.json'));
    const keys = Object.keys(ui.en || strings);
    if (Object.keys(strings).length !== keys.length || keys.some(k => typeof strings[k] !== 'string' || !strings[k].trim())) {
      throw Error('Incomplete PAE bridge translations in ' + code);
    }
    ui[code] = strings;
    if (extra[code]) {
      for (const [key, card] of Object.entries(course.cards)) {
        if (!card.meaning) continue;
        const gloss = extra[code].meaning[key];
        if (!gloss?.trim()) throw Error('Missing ' + code + ' gloss for ' + key);
        card.meaning[code] = gloss;
      }
    }
    return { code, name: locale.nativeName || locale.name, englishName: englishNames[code], dir: locale.dir, recorded: recorded.includes(code),
      libraryNote: extra[code]?.libraryNote, voiceNote: extra[code]?.voiceNote };
  });
  const needed = new Set();
  const record = url => {
    if (url.includes('@')) {
      for (const lang of recorded.slice(1)) needed.add(url.replace('@', lang));
    } else needed.add(url);
  };
  for (const entry of Object.values(course.cards)) {
    record(entry.audio);
    if (entry.native) record(entry.native);
    if (entry.letter) record(entry.letter.audio);
  }
  for (const list of Object.values(course.challenge)) for (const q of list) if (q.audio) record(q.audio);
  const preview = lang => 'pae_multilingual_audio/' + lang + '/pb-pol-09.mp3';
  for (const lang of recorded) record(preview(lang));
  const files = {};
  for (const folder of ['pae_audio', 'pae_prelit_audio', 'pae_multilingual_audio']) {
    const clips = JSON.parse(fs.readFileSync(path.join(root, folder, 'manifest.json'), 'utf8')).clips;
    for (const clip of Object.values(clips)) {
      const url = folder + '/' + clip.file;
      const match = /^(?:([a-z]{2})\/)?[a-z0-9_-]+\.mp3$/.exec(clip.file);
      if (!match || files[url] || !/^[0-9a-f]{64}$/.test(clip.sha256) || !Number.isSafeInteger(clip.bytes) || clip.bytes <= 0 ||
          (match[1] && !startOrder.includes(match[1]))) throw Error('Invalid PAE audio entry ' + url);
      const locale = match[1] && match[1] !== 'en' && preview(match[1]) !== url ? match[1] : '';
      files[url] = [Buffer.from(clip.sha256, 'hex').toString('base64'), clip.bytes, Number(needed.has(url)), locale];
    }
  }
  const prompts = { language: 'en', source: 'AlloFlow guided practice, synthetic speech', clips: {} };
  const lines = new Map(spoken.map(key => [key, key === 'intro' ? course.cards.intro.en : ui.en[key]]));
  lines.set('trip', course.cards.trip.en);
  // Numbers and words must be audible even on a phone with no English voice.
  // Index by the answer, never the shuffled position of a button.
  const replies = new Set(Object.values(course.sets).flatMap(set => set.options.filter(label => !label.startsWith('@'))));
  course.answerClips = {};
  for (const [key, [label, transcript]] of Object.entries(JSON.parse(source('answer-clips.json')))) {
    if (!/^answer-[0-9]{2}$/.test(key) || !replies.delete(label) || !transcript) throw Error('Unknown spoken choice ' + key);
    course.answerClips[label] = key;
    lines.set(key, transcript);
  }
  if (replies.size) throw Error('Missing spoken choices: ' + [...replies].join(', '));
  for (const set of Object.values(course.sets)) {
    if (set.audio) lines.set(path.basename(set.audio, '.mp3'), set.prompt);
    if (set.questionAudio) lines.set(path.basename(set.questionAudio, '.mp3'), set.question);
  }
  for (const [key, text] of lines) {
    const url = 'pae_bridge_audio/' + key.toLowerCase() + '.mp3';
    const audio = fs.readFileSync(path.join(root, url));
    if (audio.length < 1000 || !(audio.subarray(0, 3).toString() === 'ID3' || audio[0] === 255)) throw Error('Invalid prompt ' + url);
    files[url] = [digest(audio, 'base64'), audio.length, 1, ''];
    prompts.clips[key] = { file: path.basename(url), text, bytes: audio.length, sha256: digest(audio) };
  }
  for (const url of needed) if (!files[url]) throw Error('Missing guided audio ' + url);
  const sizes = {};
  for (const code of startOrder) {
    const rows = Object.values(files).filter(row => !row[3] || row[3] === code);
    sizes[code] = rows.reduce((acc, row) => {
      acc.guided += row[2] ? row[1] : 0;
      acc.library += row[1];
      return acc;
    }, { guided: 0, library: Buffer.byteLength(library) });
  }
  const model = require('./learning.cjs').toString().replace(/\r\n/g, '\n');
  const profiles = require('./profiles.cjs').toString().replace(/\r\n/g, '\n');
  const sourceScript = [
    "(() => {\n'use strict';",
    'const course = JSON.parse(document.getElementById("lesson-data").textContent);',
    'const model = (' + model + ')(course);',
    'const profiles = ' + profiles + ';',
    ...['art.js', 'recording.js', 'sound.js', 'downloads.js', 'app.js'].map(source),
    '})();'
  ].join('\n');
  const { transformSync } = require('esbuild');
  const sourceStyles = source('bridge.css');
  // Preserve the exact media queries and selectors used for touch, focus
  // and print. Compact whitespace without changing their browser targets.
  const styles = transformSync(sourceStyles, {
    loader: 'css', minifyWhitespace: true, charset: 'utf8', legalComments: 'none'
  }).code;
  // Keep the first visit small. The full course data stays readable for the
  // staff tools, and both the original and the shipped script are checked.
  const script = transformSync(sourceScript, {
    target: 'es2020', minify: true, charset: 'utf8', legalComments: 'none'
  }).code;
  // JavaScript's dynamic Function constructor is case-sensitive. esbuild
  // also emits ordinary anonymous functions as lowercase function(...).
  const denied = text => /<\/script|\beval\s*\(|getUserMedia|SpeechRecognition|XMLHttpRequest|WebSocket|sendBeacon|\bfetch\(/i.test(text) ||
    /\bFunction\s*\(/.test(text);
  if (denied(sourceScript) || denied(script) || /<\/style/i.test(sourceStyles) || /<\/style/i.test(styles)) {
    throw Error('The guided page must use local content and must not request a microphone.');
  }
  const template = source('bridge.html')
    .replace('__CSS_HASH__', digest(styles, 'base64')).replace('__JS_HASH__', digest(script, 'base64'))
    .replace('__CSS__', () => styles).replace('__JS__', () => script);
  // Both packs contain this page. Its size is part of its own estimate, so
  // repeat if a larger estimate added a digit to the embedded data.
  let pageBytes = 0, html;
  for (let pass = 0; pass < 4; pass++) {
    html = template.replace('__DATA__', () => json({ ...course, languages, ui, sizes, spoken }));
    const delta = Buffer.byteLength(html) - pageBytes;
    if (!delta) break;
    if (pass === 3) throw Error('Unstable PAE download estimate');
    pageBytes += delta;
    for (const row of Object.values(sizes)) { row.guided += delta; row.library += delta; }
  }
  if (!html.includes("connect-src 'none'") || !html.includes("worker-src 'self'")) throw Error('Unsafe guided page');
  // District offline builds stamp both pages. Accept those exact bytes as
  // well as the unmodified release, never an arbitrary HTML response.
  for (const [name, body] of [['pae-study.html', html], ['pae-library.html', library]]) {
    const referrer = '<meta name="referrer" content="no-referrer">';
    const stamped = body.replace(referrer, referrer + '\n<meta name="alloflow-offline-only" content="1">');
    files[name] = [digest(body, 'base64'), Buffer.byteLength(body), Number(body === html), '',
      digest(stamped, 'base64'), Buffer.byteLength(stamped)];
  }
  const version = digest(json(files)).slice(0, 20);
  const worker = source('offline-worker.js').replace('__INVENTORY__', () => json({ version, languages: startOrder, files }));
  return { html, worker, prompts: JSON.stringify(prompts, null, 2) + '\n' };
}
module.exports = { buildBridge, spoken };
