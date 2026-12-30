// Prepare a Studio-only update without incorporating concurrent changes to Packets.
// Only use a trusted, complete local educator build. Nothing runs from the old site.
'use strict';
const fs=require('node:fs'),path=require('node:path'),{execFileSync}=require('node:child_process');
const {createHash}=require('node:crypto'),{MANIFEST}=require('../build_packets_site.cjs');
const sha=data=>createHash('sha256').update(data).digest('hex');
function copyLab(root,out,studio,reuse){
  root=fs.realpathSync(root);
  const rel=path.relative(root,out);
  if(!rel||(!rel.startsWith('..'+path.sep)&&!path.isAbsolute(rel)))throw Error('Keep the new Lab outside the old release');
  const raw=fs.readFileSync(path.join(root,MANIFEST));
  const prior=JSON.parse(raw);
  if(!prior.mathLessons||!prior.mathStudio||!studio.linked||studio.edition<=prior.mathStudio.edition)
    throw Error('Choose an educator build and a newer verified Studio edition');
  // This also rejects unexpected files and symbolic links. The manifest is
  // compared again after verification and we copy only the verified inventory.
  execFileSync(process.execPath,[path.join(__dirname,'verify-release.cjs'),root],{stdio:'inherit'});
  const unchanged=()=>raw.equals(fs.readFileSync(path.join(root,MANIFEST)));
  if(!unchanged())throw Error('The previous Lab changed during verification');
  const replaced=/^(?:math-studio\/|math-lessons\/|(?:index|studio-review)\.html$|(?:student-kit|district|studio-downloads|math-(?:lessons|text|teacher|guidance|catalog))\.js$|math\.css$)/;
  const fixed=/^(?:practice\/[a-z0-9_-]+\.html|practice-downloads\/[a-z0-9_-]+\.js|audio_bank(?:\/|_)[\w-]+\.json|word_audio_(?:shards\/[\w-]+|kokoro_bank)\.json|runtime_assets\/[\w./-]+\.(?:wasm|data|onnx|plx2|json)|(?:reading_symbols|word_sounds_symbols)\/[\w-]+\.json)$/i;
  const entries=prior.entries.filter(row=>!replaced.test(row.path));
  // The landing page is rebuilt here. Its controls require matching Lab scripts.
  for(const name of ['lab.js','library.js','home-guide.js','math-family.js','workspace.js','student-edition.js']){
    const row=entries.find(e=>e.path===name);
    if(row?.sha256!==sha(fs.readFileSync(path.join(__dirname,name))))
      throw Error('The previous Lab uses a different '+name+'. Make a normal full build.');
  }
  // Use an independent directory and never reuse the containing folder.
  fs.mkdirSync(path.dirname(out),{recursive:true});
  fs.mkdirSync(out);
  let linked=0;
  for(const row of entries){
    const file=row.path,from=path.join(root,file),to=path.join(out,file);
    if(!file||file.split('/').some(s=>!s||s==='.'||s==='..'||/[\\:]/.test(s))||
       !fs.lstatSync(from).isFile()||fs.realpathSync(from)!==from)throw Error('Unexpected Lab file '+file);
    const data=fs.readFileSync(from);
    if(data.length!==row.bytes||sha(data)!==row.sha256)throw Error('The previous Lab changed at '+file);
    fs.mkdirSync(path.dirname(to),{recursive:true});
    if(reuse&&fixed.test(file)){
      fs.linkSync(from,to);
      linked+=row.bytes;
    }else fs.writeFileSync(to,data,{flag:'wx'});
  }
  if(!unchanged())throw Error('The previous Lab changed during copying');
  console.log('Preserved',entries.length,'files from Lab with Studio',prior.mathStudio.edition,'and shared',linked,'read-only bytes');
  return {...prior,entries,studioUpdate:{previousEdition:prior.mathStudio.edition,previousManifest:sha(raw)}};
}
module.exports={copyLab};
