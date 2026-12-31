#!/usr/bin/env node
// Node core only. Build the same local reader for Reading Library and a one-file Chromebook bookmark.
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, 'allopedia', file), 'utf8').replace(/\r\n?/g, '\n');
const readJson = file => JSON.parse(read(file + '.json'));
const hash = source => "'sha256-" + createHash('sha256').update(source).digest('base64') + "'";
const { ALL_ARTICLE_IDS, ALL_CATEGORIES, SUPPORTED_LANGS, ALL_SECTIONS, EXPECTED_OVERVIEW_CLIP_COUNT, EXPECTED_CATEGORY_CLIP_COUNT } = require('./build_allopedia_audio.cjs');
function detectReadyStudioCapabilities() {
  try {
    const manifestPath = path.join(root, 'allopedia_audio', 'manifest.json');
    if (fs.existsSync(manifestPath)) {
      const m = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
      let sections = ['t0'];
      if (Array.isArray(m.sections) && m.sections.length) {
        sections = m.sections.filter((s) => ALL_SECTIONS.includes(s));
      } else if (m.clips && typeof m.clips === 'object') {
        const counts = {};
        for (const entry of Object.values(m.clips)) {
          const sec = (entry && entry.section) || 't0';
          counts[sec] = (counts[sec] || 0) + 1;
        }
        const ready = ALL_SECTIONS.filter((s) => (counts[s] || 0) === EXPECTED_OVERVIEW_CLIP_COUNT);
        if (ready.length) sections = ready;
      }
      const catCount = (m.sectionCounts && Number(m.sectionCounts.cat)) || 0;
      const categories = (m.hasCategoryAudio === true || catCount === EXPECTED_CATEGORY_CLIP_COUNT)
        ? [...ALL_CATEGORIES]
        : [];
      return { sections, categories };
    }
  } catch (_) {}
  return { sections: ['t0'], categories: [] };
}
const studioCaps = detectReadyStudioCapabilities();
const data = {
  index: readJson('index'),
  languages: readJson('interface'),
  editions: {},
  studioAudio: {
    base: './allopedia_audio/',
    langs: [...SUPPORTED_LANGS],
    articles: [...ALL_ARTICLE_IDS],
    categories: studioCaps.categories,
    sections: studioCaps.sections,
  },
};
const ids = Object.keys(data.index);
const languages = ['en', 'es', 'fr', 'pt', 'ar', 'so'];
const text = s => typeof s === 'string' && s.trim().length > 0;
const list = (v, n) => Array.isArray(v) && v.length === n && v.every(text);
if (ids.length < 100) throw Error('Expected at least 100 articles in the AlloPedia set, found ' + ids.length);

for (const lang of languages) {
  const ui = data.languages[lang];
  if (!ui || !Object.keys(data.languages.en).every(k => typeof ui[k] === typeof data.languages.en[k])) throw Error('Check interface for ' + lang);
  const edition = data.editions[lang] = readJson(lang);
  for (const id of ids) {
    const a = edition[id], meta = data.index[id];
    if (!a || !text(a.title) || !list(a.parts, 2) || !list(a.tabs, 5) ||
        !Array.isArray(a.glossary) || a.glossary.length !== 3 || !a.glossary.every(pair => list(pair, 2)) ||
        !text(a.activity) || !text(ui.categories[meta.category]) || !list(ui.tabs[meta.tabGroup], 5)) {
      throw Error('Incomplete article or controls for ' + lang + '/' + id);
    }
  }
}

// The build output is also the single inline script in the air-gapped copy.
const css = read('reader.css');
const script = [
  '// AlloPedia K–3. Generated from allopedia/ with node dev-tools/build_allopedia_k3.cjs',
  "(function (root) {\n'use strict';",
  'const data = ' + JSON.stringify(data).replace(/</g, '\\u003c') + ';',
  'const css = ' + JSON.stringify(css) + ';',
  read('diagrams.js'),
  read('reader.js'),
  "})(typeof window !== 'undefined' ? window : globalThis);",
  ''
].join('\n');
if (/<\/script\b/i.test(script)) throw Error('Unexpected script terminator');
const html = [
  '<!doctype html>',
  '<html lang="en">',
  '<head>',
  '<meta charset="utf-8">',
  '<meta name="viewport" content="width=device-width, initial-scale=1">',
  '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src ' + hash(script) + '; style-src ' + hash(css) + '; media-src \'self\'; worker-src \'self\'; connect-src \'none\'; object-src \'none\'; form-action \'none\'; base-uri \'none\'">',
  '<meta name="referrer" content="no-referrer">',
  '<title>AlloPedia K–3 · AlloFlow Reading Library</title>',
  '<meta name="description" content="Explore ' + ids.length + ' illustrated articles in six languages. Listen with on-device voices, picture-browse, compare English, and save printable fact sheets. Works offline in this one file.">',
  '</head>',
  '<body class="allopedia-page">',
  '<a class="ap-skip" href="#allopedia-standalone">Skip to AlloPedia reader</a>',
  '<main id="allopedia-standalone" tabindex="-1"><p>AlloPedia needs JavaScript to open the offline reader.</p></main>',
  '<script>' + script + '</script>',
  '</body>',
  '</html>',
  ''
].join('\n');
for (const [file, output] of [['allopedia_k3_articles.js', script], ['allopedia-k3.html', html]]) {
  const target = path.join(root, file);
  if (process.argv.includes('--check')) {
    if (!fs.existsSync(target) || fs.readFileSync(target, 'utf8').replace(/\r\n?/g, '\n') !== output) {
      console.error('Rebuild ' + file + ' with node dev-tools/build_allopedia_k3.cjs');
      process.exitCode = 1;
    }
  } else fs.writeFileSync(target, output);
}
