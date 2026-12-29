#!/usr/bin/env node
const fs = require('fs');
const path = require('path');
const babel = require('@babel/core');
const ROOT = __dirname;
const SOURCE = path.join(ROOT, 'live_aac_source.jsx');
const OUTPUT = path.join(ROOT, 'live_aac_module.js');
const PUBLIC = path.join(ROOT, 'desktop/web-app/public', 'live_aac_module.js');
function quickBoardPlayer() {
  // Studio is also shipped as a standalone script. Use its same local player
  // in the student bundle, so a live lesson needs no Studio or second download.
  const studio = fs.readFileSync(path.join(ROOT, 'symbol_studio_module.js'), 'utf8').replace(/\r\n/g, '\n');
  const open = '  // BEGIN shared Quick Board player\n';
  const start = studio.indexOf(open);
  const end = studio.indexOf('  // END shared Quick Board player', start);
  if (start < 0 || end <= start) throw new Error('Missing shared Quick Board player in Symbol Studio');
  return studio.slice(start + open.length, end);
}
function buildLiveAacModule(source) {
  const compiled = babel.transformSync(source, { plugins: ['@babel/plugin-transform-react-jsx'], configFile: false, babelrc: false }).code;
  return `(function() {\n'use strict';\nif (window.AlloModules && window.AlloModules.LiveAac) { console.log('[CDN] LiveAac already loaded, skipping'); return; }\nvar React = window.React;\nvar useState = React.useState;\nvar useEffect = React.useEffect;\nvar useRef = React.useRef;\n${quickBoardPlayer()}\n${compiled}\nconsole.log('[CDN] LiveAac loaded');\n})();\n`;
}
module.exports = { buildLiveAacModule };
if (require.main === module) {
  if (!fs.existsSync(SOURCE)) { console.error('Source not found:', SOURCE); process.exit(1); }
  const output = buildLiveAacModule(fs.readFileSync(SOURCE, 'utf8'));
  fs.mkdirSync(path.dirname(PUBLIC), { recursive: true });
  for (const target of [OUTPUT, PUBLIC]) {
    const temporary = target + '.build-' + process.pid + '.tmp';
    fs.writeFileSync(temporary, output, 'utf8');
    fs.renameSync(temporary, target);
  }
  console.log('Built live_aac_module.js and public mirror (' + Buffer.byteLength(output) + ' bytes)');
}
