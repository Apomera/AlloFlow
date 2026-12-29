#!/usr/bin/env node
// Compile the presentation rules of bundled Mulberry paths to SVG attributes.
// No CSS parser or stylesheet support is needed in the upload/pack sanitizer.
// Run with --write when the English symbol banks change. Default is a check.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const file = path.join(root, 'symbol_studio_module.js');

function pictureKey(svg) {
  let hash = 2166136261;
  for (let i = 0; i < svg.length; i++) hash = Math.imul(hash ^ svg.charCodeAt(i), 16777619);
  return svg.length.toString(36) + '.' + (hash >>> 0).toString(36);
}
const allowed = {
  fill: /^(?:none|#[\da-f]{3,8})$/i,
  stroke: /^(?:none|#[\da-f]{3,8})$/i,
  'stroke-width': /^\d*\.?\d+$/,
  'stroke-miterlimit': /^\d*\.?\d+$/,
  'stroke-linecap': /^(round|square|butt)$/
};
function compile(svg, intern) {
  const styles = Array.from(svg.matchAll(/<style>([\s\S]*?)<\/style>/g));
  if (styles.length !== 1) throw Error('Expected one style block');
  const rules = [];
  const unparsed = styles[0][1].replace(/([^{}]+)\{([^{}]+)\}/g, (_, selectors, block) => {
    const attrs = {};
    for (const part of block.split(';').filter(Boolean)) {
      const [key, val, extra] = part.trim().split(':');
      if (extra !== undefined || !Object.hasOwn(allowed, key) || !allowed[key].test(val)) throw Error('Unexpected paint: ' + part);
      attrs[key] = val;
    }
    // Group selectors have equal specificity. Later declarations override earlier ones.
    for (const selector of selectors.split(',')) {
      const match = /^\.st(\d{1,3})$/.exec(selector.trim());
      if (!match) throw Error('Unexpected selector: ' + selector);
      const index = Number(match[1]);
      rules[index] = { ...rules[index], ...attrs };
    }
    return '';
  });
  if (unparsed.trim()) throw Error('Incomplete style conversion');
  for (const path of svg.matchAll(/<[^>]*\sclass=[^>]*>/g)) {
    const cls = path[0].match(/\sclass="st(\d+)"/);
    if (!cls || !rules[Number(cls[1])] || /\s(?:style|fill|stroke[\w-]*)=/.test(path[0])) throw Error('Unsupported styled element');
  }
  return rules.map(attrs => intern(Object.entries(attrs).map(([key, val]) => key + '="' + val + '"').join(' ')));
}
function compileBundledPaint() {
  const paint = [], files = Object.create(null), ids = new Map();
  function intern(value) {
    if (!ids.has(value)) ids.set(value, paint.push(value) - 1);
    return ids.get(value);
  }
  for (const bank of [require('../word_sounds_symbols_en.js'), require('../reading_symbols_ext_en.js')]) {
    for (const shard of bank.shards) bank.add(JSON.parse(fs.readFileSync(path.join(root, shard.url), 'utf8')));
    for (const word of bank.words()) {
      const art = bank.get(word);
      if (!art || !art.svg || !/<style\b/i.test(art.svg) || files[art.file]) continue;
      files[art.file] = [pictureKey(art.svg), compile(art.svg, intern)];
    }
  }
  return { paint, files };
}
if (require.main === module) {
  const result = compileBundledPaint();
  const source = fs.readFileSync(file, 'utf8');
  const target = /^  var SS_BUNDLED_PAINT = .*;$/gm;
  if ((source.match(target) || []).length !== 1) throw Error('Missing or duplicate Symbol Studio paint table');
  const next = source.replace(target, () => '  var SS_BUNDLED_PAINT = ' + JSON.stringify(result) + ';');
  if (source !== next) {
    if (!process.argv.includes('--write')) throw Error('Run node dev-tools/build_symbol_studio_paint.cjs --write');
    if (fs.readFileSync(file, 'utf8') !== source) throw Error('Module changed during paint compilation');
    fs.writeFileSync(file, next);
  }
  console.log('Checked ' + Object.keys(result.files).length + ' drawings and ' + result.paint.length + ' distinct paint combinations.');
}
module.exports = { compileBundledPaint };
