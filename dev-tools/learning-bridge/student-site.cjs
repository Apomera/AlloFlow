// Export only the public activity library to a new, independently hostable folder.
// Never recurse through the educator release or collect saved work from it.
'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {JSDOM}=require('jsdom'),JSZip=require('jszip');
const {checkOut,MANIFEST}=require('../build_packets_site.cjs');
const edition=require('./student-edition.js');
const sha256=b=>crypto.createHash('sha256').update(b).digest('hex');
function studentFiles(root,manifest){
  const entries=new Map(manifest.entries.map(e=>[e.path,e])),files=new Map();
  function checked(file){
    const entry=entries.get(file);
    if(!entry)throw Error('Missing Lab file '+file);
    const bytes=fs.readFileSync(path.join(root,file));
    if(bytes.length!==entry.bytes||sha256(bytes)!==entry.sha256)throw Error('Lab file changed. Check '+file);
    return bytes;
  }
  function data(file,assignment){
    const source=checked(file).toString().trim();
    if(!source.startsWith(assignment)||!source.endsWith(';'))throw Error('Unexpected data format '+file);
    return JSON.parse(source.slice(assignment.length,-1));
  }
  // Read only the new release's assets and catalog. Do not run any scripts.
  const themes=data('themes.js','window.labThemes = ');
  const featured=JSON.parse(checked('featured.json'));
  if(featured.format!=='alloflow-featured/1')throw Error('Unexpected school selection');
  const design={...themes[0],featured:featured.activities,mathLesson:featured.mathLesson};
  const activities=data('practice-catalog.js','window.labActivities=');
  if(!activities.length||activities.length!==manifest.practiceActivities)throw Error('Incomplete activity catalog');
  for(const a of activities)for(const choice of a.variants?Object.values(a.variants):[a]){
    if(!/^[a-z0-9_]+$/.test(choice.id))throw Error('Unexpected practice file');
    const file='practice/'+choice.id+'.html',bytes=checked(file);
    if(choice.sha256!==sha256(bytes)||files.has(file))throw Error('Check activity '+choice.id);
    files.set(file,bytes);
  }
  if(files.size!==manifest.practiceFiles)throw Error('Check practice downloads');
  for(const file of ['lab.css','mark.svg','coast.svg','packets_station_bilingual.js','library-text.js',
    'library.js','home-guide.js'])files.set(file,checked(file));
  const home=new JSDOM(checked('index.html').toString('utf8')).window.document;
  let student=fs.readFileSync(path.join(__dirname,'student.html'),'utf8');
  if(manifest.mathLessons){
    const {shared,addLessonLinks}=require('./landing.cjs');
    const {ids,publicFiles}=require('./math-lessons.cjs');
    const catalog=data('math-catalog.js','window.labMathLessons=');
    if(catalog.length!==ids.length||manifest.mathLessons!==ids.length||!home.getElementById('mathLessons'))
      throw Error('Incomplete lesson library');
    for(const [i,id] of ids.entries()){
      if(catalog[i].id!==id||catalog[i].label!=='M'+String(i+1).padStart(2,'0'))throw Error('Unexpected math lesson');
      // Neither setup JSON, projected teacher views nor monitoring probes may pass this boundary.
      for(const file of publicFiles(id,i+1))files.set(file,checked(file));
    }
    for(const file of shared)files.set(file,checked(file));
    student=addLessonLinks(student,false);
  }
  const dom=new JSDOM(student);
  const doc=dom.window.document;
  const library=home.getElementById('library'),guide=home.getElementById('homeGuide');
  if(!library||!guide||library.querySelector('script,iframe,form')||guide.querySelector('script,iframe,form'))
    throw Error('Check the student library and guide');
  library.querySelector('#jumpShort').remove();
  if(manifest.mathLessons){
    if(design.mathLesson!==undefined&&!require('./math-lessons.cjs').ids.includes(design.mathLesson))throw Error('Unknown featured lesson.');
    library.querySelector('#mathLessons').dataset.featured='{{school-math}}';
  }
  doc.getElementById('studentOptions').prepend(library.querySelector('.libraryTools'));
  guide.querySelector('#guideOpen').removeAttribute('href');
  guide.querySelector('#guideOpen').hidden=true;
  const sets=library.querySelectorAll('#studentSet option');
  for(const set of sets){
    for(const [attr,pattern] of [['student',/^Math-[a-z0-9-]+\.html$/i],['paper',/^Math-(?:[a-z0-9-]+-print|worksheet)\.html$/i]]){
      const name=set.dataset[attr];
      if(!pattern.test(name))throw Error('Unexpected student worksheet');
      const file='math-studio/Students/'+name;
      files.set(file,checked(file));
    }
  }
  if(!sets.length){
    doc.getElementById('studentStudioOpen').remove();
    guide.querySelector('#guideSource').hidden=true;
    guide.querySelector('#guideKind option[value="studio"]').remove();
  }
  doc.getElementById('main').append(library);
  doc.getElementById('sheet').before(guide);
  const template=dom.serialize();
  const settings=edition(template,activities,design);
  for(const link of doc.querySelectorAll('[href],[src]')){
    const url=link.getAttribute('href')||link.getAttribute('src');
    if(!url.startsWith('#')&&!files.has(url)&&!Object.hasOwn(settings,url))throw Error('Check student link '+url);
  }
  return {files,template,settings,name:design.name,activities,sets};
}
function browserKit(root,manifest,reportSize){
  const {files,template,settings}=studentFiles(root,manifest);
  if(reportSize){
    const bytes=[...files.values(),...Object.values(settings)].reduce((n,part)=>n+Buffer.byteLength(part),0);
    reportSize(Math.ceil(bytes/1e6));
  }
  // Large activity files already have a verified on-demand reader for HTTP and file URLs.
  const assets={};
  for(const [file,bytes] of files)if(!file.startsWith('practice/'))assets[file]=bytes.toString('base64');
  return 'window.labSchoolKit='+JSON.stringify({template,assets,practiceFiles:manifest.practiceFiles})+';';
}
async function exportStudents(source,destination,archive,previousStudent){
  const root=path.resolve(source),out=checkOut(destination);
  if(fs.existsSync(out)||(archive&&fs.existsSync(out+'.zip')))throw Error('Choose a new student release folder.');
  if(out.toLowerCase().startsWith(root.toLowerCase()+path.sep))throw Error('Keep the student release separate from the educator folder.');
  // Opt in only for local snapshots. A ZIP still contains independent file bytes.
  const prior=previousStudent?fs.realpathSync(previousStudent):null;
  if(prior&&(fs.existsSync(path.join(prior,MANIFEST))||!fs.existsSync(path.join(prior,'Read-me.txt'))||
     out.toLowerCase().startsWith(prior.toLowerCase()+path.sep)))throw Error('Choose a separate, read-only student site for practice reuse.');
  const manifest=JSON.parse(fs.readFileSync(path.join(root,MANIFEST),'utf8'));
  const {files,settings,name,activities,sets}=studentFiles(root,manifest);
  for(const [file,content] of Object.entries(settings))files.set(file,Buffer.from(content));
  fs.mkdirSync(out,{recursive:true});
  for(const [file,bytes] of files){
    const target=path.join(out,file);
    fs.mkdirSync(path.dirname(target),{recursive:true});
    const old=prior&&file.startsWith('practice/')&&path.join(prior,file);
    if(old&&fs.existsSync(old)&&fs.lstatSync(old).isFile()&&fs.realpathSync(old)===old&&bytes.equals(fs.readFileSync(old))){
      fs.linkSync(old,target);
      if(!bytes.equals(fs.readFileSync(target)))throw Error('Practice file changed during export '+file);
    }else fs.writeFileSync(target,bytes,{flag:'wx'});
  }
  if(archive){
    const zip=new JSZip();
    for(const [file,bytes] of files)zip.file(file,bytes,{createFolders:false});
    const data=await zip.generateAsync({type:'nodebuffer',compression:'DEFLATE',compressionOptions:{level:6}});
    const copy=await JSZip.loadAsync(data,{checkCRC32:true});
    for(const [file,bytes] of files)if(!bytes.equals(await copy.file(file).async('nodebuffer')))throw Error('Check ZIP '+file);
    fs.writeFileSync(out+'.zip',data,{flag:'wx'});
    console.log('Verified ZIP',data.length,'bytes');
  }
  console.log(name,activities.length,'activities,',sets.length,'worksheet sets,',manifest.mathLessons||0,'math lessons,',files.size,'student-site files');
}
if(require.main===module){
  const args=process.argv.slice(4),archive=args[0]==='--zip';
  if(archive)args.shift();
  if(!process.argv[3]||args.length&&(args.length!==2||args[0]!=='--reuse-practice'||!args[1]))
    throw Error('Use student-site.cjs <Lab folder> <new student folder> [--zip] [--reuse-practice <previous student folder>]');
  exportStudents(process.argv[2],process.argv[3],archive,args[1]).catch(error=>{console.error(error);process.exitCode=1});
}
module.exports={exportStudents,browserKit};
