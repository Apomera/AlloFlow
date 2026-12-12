// Run on a fresh release before changing the local launcher or handing a copy to IT.
'use strict';
const assert=require('node:assert/strict');
const path=require('node:path'),fs=require('node:fs'),{createHash}=require('node:crypto');
const {MANIFEST}=require('../build_packets_site.cjs');
const folder=path.resolve(process.argv[2]);
const manifest=JSON.parse(fs.readFileSync(path.join(folder,MANIFEST),'utf8'));
assert.equal(manifest.source,'dev-tools/learning-bridge/build.cjs');
const records=new Map(manifest.entries.map(e=>[e.path,e]));
assert.equal(records.size,manifest.entries.length,'Duplicate file in manifest');
assert.equal(records.size,manifest.files,'Manifest count');
const paths=fs.readdirSync(folder,{withFileTypes:true,recursive:true});
let bytes=0,files=0;
for(const entry of paths){
  if(entry.isDirectory())continue;
  assert(entry.isFile(),'Unexpected release entry '+entry.name);
  const file=path.join(entry.parentPath,entry.name);
  const relative=path.relative(folder,file).replaceAll('\\','/');
  if(relative===MANIFEST)continue;
  const expected=records.get(relative);
  assert(expected,'Unexpected file '+relative);
  const data=fs.readFileSync(file);
  assert.equal(data.length,expected.bytes,relative);
  assert.equal(createHash('sha256').update(data).digest('hex'),expected.sha256,relative);
  bytes+=data.length;
  files++;
}
assert.equal(files,manifest.files,'Missing release file');
assert.equal(bytes,manifest.bytes,'Total bytes');
assert.equal([...records.keys()].filter(f=>f.startsWith('practice/')).length,manifest.practiceFiles);
assert.equal([...records.keys()].filter(f=>f.startsWith('math-studio/')).length,manifest.mathStudio?.files||0);
if(process.argv[3]){
  const original=require('./studio.cjs').readStudio(process.argv[3]);
  assert.deepEqual(manifest.mathStudio,{edition:original.edition,files:original.files.size});
  for(const [file,data] of original.files){
    assert(data.equals(fs.readFileSync(path.join(folder,'math-studio',file))),file);
  }
  console.log('PASS Studio Edition',original.edition,'matches all',original.files.size,'original files');
}
console.log('PASS',manifest.edition,files,'SHA-256 hashes,',bytes,'bytes,',manifest.practiceActivities,'practice activities');
