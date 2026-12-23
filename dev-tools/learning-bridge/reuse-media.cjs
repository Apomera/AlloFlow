// Optional space saving for local builds on the same volume. Only immutable
// media is shared. A normal build always makes independent copies.
'use strict';
const fs=require('node:fs'),path=require('node:path'),{createHash}=require('node:crypto');
const {MANIFEST}=require('../build_packets_site.cjs');
const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
function fromRelease(folder,out){
  const root=fs.realpathSync(folder);
  const relative=path.relative(root,path.resolve(out));
  if(!relative||(!relative.startsWith('..'+path.sep)&&!path.isAbsolute(relative)))
    throw Error('Choose a fresh folder outside the previous Lab release.');
  const manifest=JSON.parse(fs.readFileSync(path.join(root,MANIFEST),'utf8'));
  if(manifest.source!=='dev-tools/learning-bridge/build.cjs'||!Array.isArray(manifest.entries))
    throw Error('Only a previous Learning Lab release can supply media.');
  const records=new Map(manifest.entries.map(row=>[row.path,row]));
  return (name,from,to)=>{
    if(!/^(?:word_audio_shards\/(?!index\.json$)[a-z0-9_-]+\.json|runtime_assets\/[a-z0-9_/-]+[\w.-]*\.(?:data|wasm|onnx|plx2|json)|audio_bank\/[a-z0-9_-]+\.json|word_audio_kokoro_bank\.json)$/i.test(name))
      return false;
    const row=records.get(name);
    if(!row||row.bytes!==fs.statSync(from).size)return false;
    const file=path.join(root,name);
    if(!fs.existsSync(file)||!fs.lstatSync(file).isFile()||fs.realpathSync(file)!==file)return false;
    const before=fs.statSync(file),source=fs.statSync(from);
    if(before.size!==row.bytes||(before.ino===source.ino&&before.dev===source.dev))return false;
    if(sha(fs.readFileSync(from))!==row.sha256||sha(fs.readFileSync(file))!==row.sha256)return false;
    // Never replace an existing destination. The caller checks the resulting
    // bytes again and adds the path to the ordinary standalone site manifest.
    fs.linkSync(file,to);
    return true;
  };
}
module.exports={fromRelease};
