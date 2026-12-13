// Build into a fresh directory so a previous district release stays available for rollback.
const fs = require('node:fs'), path = require('node:path'), crypto = require('node:crypto');
const site = require('../build_packets_site.cjs');
const out = site.checkOut(process.argv[2]);
if (fs.existsSync(out)) throw Error('Choose a new release folder.');
const brands = [...require('./brands.json')];
const args=process.argv.slice(3);
// A normal build stays public even on a machine used to prepare a pilot.
// Only an explicit local build may load a private brand or staff credits.
for(const brand of brands)if(Object.hasOwn(brand,'pilot')||Object.hasOwn(brand,'team'))throw Error('Pilot settings belong only in a local brand file');
const localIndex=args.indexOf('--local-brand');
if(localIndex>=0)args.splice(localIndex,1);
const localBrands=process.env.LAB_BRANDS?path.resolve(process.env.LAB_BRANDS):
  localIndex>=0?path.join(__dirname,'brands.local.json'):null;
let labPilot=null;
if(localBrands){
  if(!fs.existsSync(localBrands))throw Error('Check the local brand file');
  const local=JSON.parse(fs.readFileSync(localBrands,'utf8').replace(/^\uFEFF/,''));
  const text=(v,n)=>typeof v==='string'&&v.trim()&&v.length<=n;
  const color=v=>typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v);
  const member=t=>t&&text(t.name,64)&&text(t.role,64)&&(t.detail===undefined||text(t.detail,96));
  if(!Array.isArray(local)||!local.length||local.some((b,i)=>!b||!text(b.name,48)||!text(b.organization,64)||
    !color(b.color)||!color(b.sky)||(b.place!==undefined&&(typeof b.place!=='string'||b.place.length>64))||
    (b.pilot!==undefined&&(typeof b.pilot!=='boolean'||(i>0&&b.pilot)))||
    (b.team!==undefined&&(b.pilot!==true||!Array.isArray(b.team)||b.team.length>6||!b.team.every(member)))))
    throw Error('Check the local brand file');
  if(local[0].pilot===true)labPilot={team:(local[0].team||[]).map(({name,role,detail})=>({name,role,detail}))};
  brands.unshift(...local.map(({name,organization,place,color,sky})=>({name,organization,place,color,sky})));
  console.log('Using local brand',labPilot?'(pilot pages on)':'');
}
const designFile=args.length&&!args[0].startsWith('--')?args.shift():null;
const baseIndex=args.indexOf('--from-lab');
let base;
if(baseIndex>=0){
  const [,folder]=args.splice(baseIndex,2);
  if(!folder||folder.startsWith('--')||designFile)throw Error('Use --from-lab with one previous educator folder and no design file');
  base=fs.realpathSync(folder);
}
const mediaIndex=args.indexOf('--reuse-media');
let reuseMedia;
if(mediaIndex>=0){
  const [,folder]=args.splice(mediaIndex,2);
  if(!folder||folder.startsWith('--'))throw Error('Choose a read-only Lab release after --reuse-media');
  if(base&&fs.realpathSync(folder)!==base)throw Error('Reuse files only from the same frozen Lab');
  reuseMedia=require('./reuse-media.cjs').fromRelease(folder,out);
}
const dcIndex=args.findIndex(a=>a==='--district-config'||a.startsWith('--district-config='));
let districtConfig;
if(dcIndex>=0){
  const flag=args[dcIndex];
  if(flag.startsWith('--district-config=')){
    districtConfig=flag.slice('--district-config='.length);
    args.splice(dcIndex,1);
  }else{
    const [,file]=args.splice(dcIndex,2);
    if(!file||file.startsWith('--'))throw Error('Choose a district config JSON file after --district-config');
    districtConfig=file;
  }
}
if(args.length&&(args.length!==2||args[0]!=='--math-studio'||!args[1]))throw Error('Expected [design.json] [--district-config <config.json>] [--math-studio <validated Studio release folder>]');
const studio=args.length?require('./studio.cjs').readStudio(args[1]):null;
if(base&&!studio?.linked)throw Error('A Studio update requires a supported, verified Math Studio.');
if(designFile){
  const design = JSON.parse(fs.readFileSync(designFile,'utf8'));
  const palette=brands.find(b=>b.color===design.color);
  const label=(v,n)=>typeof v==='string' && v.trim() && v.length<=n;
  if(!palette || !label(design.name,48) || !label(design.organization,64)) throw Error('Invalid design file');
  if(design.place!=null&&(typeof design.place!=='string'||design.place.length>64))throw Error('Check the location in the design file');
  if(design.mathLesson!==undefined&&(!studio?.linked||!require('./math-lessons.cjs').ids.includes(design.mathLesson)))
    throw Error('Check the featured math lesson and the selected Studio release.');
  brands.unshift({...palette,name:design.name.trim(),organization:design.organization.trim(),place:(design.place||'').trim(),
    featured:design.featured,mathLesson:design.mathLesson});
}
const root = path.resolve(__dirname,'../..');
const dest = f=>path.join(out,f);
function writer(manifest){
  return function add(file,data){
    // A generated page must never modify a shared file in an earlier release.
    if(fs.existsSync(dest(file))&&fs.lstatSync(dest(file)).nlink>1)throw Error('Unexpected shared path '+file);
    fs.writeFileSync(dest(file),data);
    const row = {path:file,bytes:Buffer.byteLength(data),sha256:crypto.createHash('sha256').update(data).digest('hex')};
    const old = manifest.entries.find(e=>e.path===file);
    if(old) Object.assign(old,row);
    else manifest.entries.push(row);
  };
}
async function makePackets(){
  site.build({out,reuseMedia,mathStudio:!studio,districtConfig});
  const audio = {},directions={};
  const banks = fs.readFileSync(dest('packets-make.js'),'utf8');
  for(const [,code,name,file] of banks.matchAll(/lang: '([a-z]+)', name: '([^']+)', url: '(audio_bank_directions_[\w]+\.json)'/g)){
    const bank = require(dest(file));
    if(directions[code]||bank._meta?.language?.split('-')[0]!==code||bank._meta.clipCount!==48||
       bank._meta.missing.length||bank._meta.lineCount!==48)
      throw Error('Incomplete or mismatched Word Sounds bank '+file);
    const cues=bank.texts.instructions;
    audio[code]={name,text:cues.inst_blending,clip:bank.instructions.inst_blending,
      rhyme:{text:cues.inst_rhyming,clip:bank.instructions.inst_rhyming}};
    directions[code]=bank;
  }
  if (!audio.sw || !audio.es) throw Error('Check Word Sounds bank list');
  const clips={};
  for(const [file,keys] of [
    ['audio_bank/phonemes.json','m a p s u n f i sh'],
    ['word_audio_kokoro_bank.json','map sun fish cat hat run dish']
  ]){
    const bank=require(dest(file));
    for(const key of keys.split(' ')){
      const clip=(bank.words||bank)[key];
      if(!/^data:audio\//.test(clip)) throw Error('Missing sound '+key);
      clips[key]=clip;
    }
  }
  const manifest = JSON.parse(fs.readFileSync(dest(site.MANIFEST)));
  const add=writer(manifest);
  for(const file of [
    'lab.css','lab.js','brand.js','coast.svg','mark.svg','collection.js','reading.json','family.js','literacy.js',
    'linear.js','instruction.js','workspace.js','home-guide.js','math-family.js','library.js','library-text.js','featured.js',
    'student-edition.js','staff.css'
  ]){
    add(file,fs.readFileSync(path.join(__dirname,file)));
  }
  if(!fs.existsSync(dest('packets_zip.js')))add('packets_zip.js',fs.readFileSync(path.join(root,'packets_zip.js')));
  // The student exporter reads themes.js as a single JSON assignment. Staff
  // credits belong only to the educator home page, outside the student bundle.
  add('themes.js','window.labThemes = '+JSON.stringify(brands)+';');
  add('lab-pilot.js','window.labPilot = '+JSON.stringify(labPilot)+';');
  add('samples.js','window.labSamples = '+JSON.stringify(audio)+';window.bundledStory = '+JSON.stringify(require('./reading.json'))+';window.labClips = '+JSON.stringify(clips)+';');
  for(const folder of ['practice','practice-downloads'])fs.mkdirSync(dest(folder));
  manifest.practiceActivities=await require('./library.cjs').library(out,add,directions,brands[0].featured,brands[0].mathLesson);
  manifest.practiceFiles=manifest.entries.filter(e=>e.path.startsWith('practice/')).length;
  for(const {path:file} of manifest.entries.filter(e=>/^packets.*\.html$/.test(e.path))){
    const html = fs.readFileSync(dest(file),'utf8');
    add(file,html.replace('</head>','<script defer src="themes.js"></script><script defer src="brand.js"></script></head>')
      .replace('href="packets-mark.svg"','href="mark.svg"'));
  }
  manifest.edition=brands[0].name;
  return manifest;
}
async function build(){
  const lessons=await require('./math-lessons.cjs').buildLessons(studio);
  if(fs.existsSync(out))throw Error('Choose a new release folder.');
  const manifest=base?require('./studio-update.cjs').copyLab(base,out,studio,!!reuseMedia):await makePackets();
  const add=writer(manifest);
  const weekly=JSON.parse(fs.readFileSync(dest('featured.json'),'utf8'));
  if(studio){
    if(fs.existsSync(dest('math-studio')))throw Error('Check Studio integration point');
    fs.mkdirSync(dest('math-studio/Students'),{recursive:true});
    manifest.mathStudio={edition:studio.edition,files:studio.files.size};
    if(lessons){
      for(const role of ['Students','Teacher'])fs.mkdirSync(dest('math-lessons/'+role),{recursive:true});
      manifest.mathLessons=lessons.catalog.length;
    }
  }
  require('./landing.cjs').landing(studio,lessons,add,weekly.mathLesson);
  add('student-kit.js',require('./student-site.cjs').browserKit(out,manifest,mb=>{
    const district=fs.readFileSync(path.join(__dirname,'district.js'),'utf8');
    add('district.js',district.replace('{{student-mb}}',String(mb)));
  }));
  manifest.entries.sort((a,b)=>a.path.localeCompare(b.path));
  manifest.files=manifest.entries.length;
  manifest.bytes=manifest.entries.reduce((n,e)=>n+e.bytes,0);
  if(manifest.files+1>site.MAX_FILES||manifest.entries.some(e=>e.bytes>site.MAX_FILE_BYTES))
    throw Error('This build exceeds the standalone site builder’s file limits.');
  manifest.source='dev-tools/learning-bridge/build.cjs';
  fs.writeFileSync(dest(site.MANIFEST),JSON.stringify(manifest,null,1)+'\n');
  console.log(manifest.edition,manifest.files,'files',manifest.practiceActivities,'practice activities');
}
build().catch(error=>{console.error(error);process.exitCode=1});
