#!/usr/bin/env node
// Keep directions formatting identical in the host and self-contained document exports.
// --check reports what would change and writes nothing (exit 1 if anything is stale).
// CDN pins are NOT touched: release pins name a commit, so after committing run
// dev-tools/cache_bust_module_urls.cjs --hash=<commit> <changed modules>.
const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '..');
const CHECK = process.argv.includes('--check');
const pending = new Map(), changed = [];
const rel = file => path.relative(root, path.resolve(root, file)).split(path.sep).join('/');
const read = file => pending.has(rel(file)) ? pending.get(rel(file)) : fs.readFileSync(path.resolve(root, file), 'utf8');
function write(file,value){const target=path.resolve(root,file);if(!target.startsWith(root+path.sep))throw Error('Outside workspace');const previous=read(file);if(previous===value)return;changed.push(rel(file));if(CHECK){pending.set(rel(file),value);return;}const next=target+'.directions-next',backup=target+'.directions-backup';if(fs.existsSync(next)||fs.existsSync(backup))throw Error('Temporary file already exists');fs.writeFileSync(next,value);if(fs.readFileSync(target,'utf8')!==previous)throw Error('Concurrent change');fs.renameSync(target,backup);try{fs.renameSync(next,target);}catch(e){fs.renameSync(backup,target);throw e;}fs.unlinkSync(backup);}
const begin = '// BEGIN SHARED DIRECTIONS MARKDOWN';
const end = '// END SHARED DIRECTIONS MARKDOWN';
const shared = begin + '\n' + read('directions_markdown_source.js').trim() + '\n' + end + '\n\n';
const hosts = ['AlloFlowANTI.txt', 'desktop/web-app/src/AlloFlowANTI.txt', 'desktop/web-app/src/App.jsx'];
// doc_pipeline_source.jsx is assembled from remediation_modules/pipeline/* by the build;
// edit the part that holds the block, or the next build reverts the change.
const manifestPath = path.join(root, 'remediation_modules', 'pipeline_manifest.cjs');
const manifest = fs.existsSync(manifestPath) ? require(manifestPath) : null;
const pipelinePart = manifest ? manifest.DOC_PIPELINE_PARTS.find(part => read(part).includes(begin)) : null;
if (manifest && !pipelinePart) throw Error('No remediation_modules/pipeline part holds ' + begin);
for (const file of [...hosts, pipelinePart || 'doc_pipeline_source.jsx']) {
 let source = read(file);
 if (source.includes(begin)) {
   const a=source.indexOf(begin), b=source.indexOf(end,a)+end.length;
   source=source.slice(0,a)+shared.trimEnd()+source.slice(b);
 } else if (hosts.includes(file)) {
   const a=source.indexOf('function _alloParsePreviewMarkdown('), b=source.indexOf('function _alloBuildDirectionsResultAdapter(',a);
   if(a<0||b<a) throw Error('Missing host formatter anchors: '+file);
   source=source.slice(0,a)+shared+source.slice(b);
 } else {
   source=shared+source;
 }
 write(file,source);
}
if (manifest) write('doc_pipeline_source.jsx', manifest.DOC_PIPELINE_PARTS.map(read).join(''));
const result = require('../_build_view_directions_result_module.js').buildDirectionsResultModule(read('view_directions_result_source.jsx'));
for (const file of ['view_directions_result_module.js','desktop/web-app/public/view_directions_result_module.js']) write(file,result);
require('../_build_view_directions_composer_module.js').build({writeFile:write});
// Same wrapper and footer as build.js and _build_doc_pipeline_module.js.
const pipeline = require('../_build_simple_iife_module.js').wrapSimpleIife({source:read('doc_pipeline_source.jsx'),guardKey:'DocPipelineModule',footer:read('remediation_review_helpers.js')});
for (const file of ['doc_pipeline_module.js','desktop/web-app/public/doc_pipeline_module.js','desktop/app-build/doc_pipeline_module.js','desktop/web-app/build/doc_pipeline_module.js']) if (fs.existsSync(path.join(root, path.dirname(file)))) write(file,pipeline);
const publicCopy='desktop/web-app/src/doc_pipeline_module_public_copy.js';
if(fs.existsSync(path.join(root,publicCopy))) write(publicCopy,pipeline);
const modules = [...new Set(changed.filter(f => /^[a-z0-9_]+_module\.js$/.test(f)))];
if (!changed.length) { console.log('Directions sources and modules are in sync.'); process.exit(0); }
console.log((CHECK ? 'Would change:\n  ' : 'Changed:\n  ') + changed.join('\n  '));
if (modules.length) console.log('After committing, re-pin: node dev-tools/cache_bust_module_urls.cjs --hash=<commit> ' + modules.join(' '));
if (CHECK) process.exit(1);
