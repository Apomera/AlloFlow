// Import only a finished, clean Studio distribution. Preserve its relative links and native packets.
const fs=require('node:fs');
const path=require('node:path');
// Stable classroom labels. Never use the sample order or a worksheet code to
// identify a set. In particular, Try first and Teach and fade share a code.
const worksheetNumbers=Object.fromEntries([
  'try','teach','pick','coach','steps','counters','blocks','jumps','strips','writing',
  'decision','doubles','compare','regroup','contrast','sections','lesson','difference',
  'quotient','explain','digits','path','places'
].map((name,i)=>[name,'W'+String(i+1).padStart(2,'0')]));
function worksheetChooser(files,downloads,studentOptions,supportsAnswers){
  // Read data only. Never execute a Studio script or copy its answer data into the landing page.
  const html=files.get('Worksheets.html').toString();
  const catalog=html.match(/,sampleSets=(\[.*?\]),digitalAssets=/s);
  if(!catalog){
    console.warn('Studio sample format changed. Use Sample sets in the worksheet editor.');
    return '';
  }
  const samples=JSON.parse(catalog[1]);
  const escape=text=>String(text).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
  if(supportsAnswers){
    for(const sample of samples)if(!Object.hasOwn(worksheetNumbers,sample.id))throw Error('Choose a classroom number for '+sample.id);
    samples.sort((a,b)=>worksheetNumbers[a.id].localeCompare(worksheetNumbers[b.id]));
  }
  const ids=new Set();
  const options=samples.map(s=>{
    if(!/^[a-z0-9_-]+$/i.test(s.id)||ids.has(s.id)||
      !files.has('Students/'+s.html)||!files.has('Students/'+s.print)||!files.has(s.key)||s.key.includes('/'))
      throw Error('Invalid Studio worksheet links for '+s.name);
    ids.add(s.id);
    downloads[s.html]=files.get('Students/'+s.html).toString('base64');
    const number=supportsAnswers?worksheetNumbers[s.id]:'';
    const label=escape((number?number+' · ':'')+s.name);
    studentOptions.push(`<option value="${s.id}" data-number="${number}" data-student="${s.html}" data-paper="${s.print}" data-info="${escape(s.description)}">${label}</option>`);
    return `<option value="${s.id}" data-number="${number}" data-student="${s.html}" data-paper="${s.print}" data-key="${s.key}" data-info="${escape(s.description)}" data-code="${escape(s.code)}">${label}</option>`;
  });
  if(!options.length)return '';
  return `<details class="handoff" id="worksheetShelf"><summary>Ready-made worksheets · ${options.length} sets</summary>
<label for="studioSet">Choose a worksheet</label>
<select id="studioSet">${options.join('')}</select>
<p id="studioInfo" aria-live="polite"></p>
<div class="studioPair">
<div><h3>For students</h3>
<a id="studioDownload" download>Download student HTML ↓</a>
<button id="sendWorksheet" class="outline" aria-haspopup="dialog">Add family directions</button>
<span id="studioStatus" role="status"></span>
<a id="studioPreview" target="_blank" rel="noopener">Try the activity ↗</a>
<a id="studioPaper" target="_blank" rel="noopener">Open printable copy ↗</a></div>
<div><h3>For teachers</h3>
<a id="studioEdit" target="_blank" rel="noopener">Edit or review this set ↗</a>
<a id="studioKey" target="_blank" rel="noopener">Open answer key ↗</a>
<p>Keep the key and saved setup private.</p></div>
</div>
<details><summary>How do I review returned work?</summary>
<ol><li>Share the student HTML. Students open it in a browser and choose <strong>Save my work</strong>. They send the latest My-math HTML back to you.${supportsAnswers?' If a smaller file is needed, students can choose <strong>Save answers only</strong> and return just the JSON. Keep the original worksheet to reopen the answers.':''}</li>
<li>Select the same worksheet name here. Some sets share a code. Choose <strong>Edit or review this set</strong>. For a customized worksheet, open your saved teacher setup first.</li>
<li>Choose <strong>Review student work</strong>, then <strong>Choose saved work</strong>. For paper responses, choose <strong>Review a paper copy</strong>.</li></ol>
<p>Use Packets Results for returned Packets files. Studio worksheets are reviewed in the worksheet editor.</p></details></details>`;
}
function readStudio(folder){
  const files=new Map();
  for(const prefix of ['', 'Students/']){
    const dir=path.resolve(folder,prefix);
    if(!fs.lstatSync(dir).isDirectory())throw Error('Missing Studio directory '+dir);
    for(const item of fs.readdirSync(dir,{withFileTypes:true})){
      if(!prefix&&item.name==='Students'&&item.isDirectory())continue;
      const file=prefix+item.name;
      if(!item.isFile()||(!/^[a-z0-9_-]+\.html$/i.test(item.name)&&file!=='Read-me.txt'))
        throw Error('Use a clean Studio build. Unexpected file '+file);
      files.set(file,fs.readFileSync(path.join(dir,item.name)));
    }
  }
  for(const file of ['Start.html','Worksheets.html','Read-me.txt','Students/Mixed-practice.html']){
    if(!files.get(file)?.length)throw Error('Incomplete Studio release. Missing '+file);
  }
  const edition=files.get('Read-me.txt').toString().match(/^# Math Intervention Studio .*Edition (\d+)/)?.[1];
  if(!edition)throw Error('Unrecognized Math Intervention Studio release');
  const release=require('./math-lessons.cjs').linkedRelease(Number(edition),files);
  const downloads=Object.create(null),studentOptions=[];
  const links=`<section id="studio" class="studioLinks" aria-labelledby="studioHeading" hidden>
<div class="eyebrow">Teacher tools · Edition ${edition}</div>
<h2 id="studioHeading">Math Intervention Studio</h2>
<p>Teach a skill, choose a ready-made set or build a worksheet. Share only the student files.</p>
<div class="launch"><a class="primary" href="math-studio/Start.html" target="_blank" rel="noopener">Open lesson library ↗</a>
<a href="math-studio/Worksheets.html" target="_blank" rel="noopener">Build a worksheet ↗</a></div>
${worksheetChooser(files,downloads,studentOptions,!!release)}
<button class="helpLink" id="studioToReturns">I have work to review →</button>
</section>`;
  const practice=studentOptions.length?`<details id="studentWorksheets" class="handoff">
<summary>Math worksheets · ${studentOptions.length} interactive and printable sets</summary>
<label for="studentSet">Choose a worksheet</label>
<select id="studentSet">${studentOptions.join('')}</select>
<p id="studentSetInfo" aria-live="polite"></p>
<div class="launch"><a class="primary" id="studentDigital" target="_blank" rel="noopener">Start worksheet ↗</a>
<a id="studentPrintable" target="_blank" rel="noopener">Print a copy ↗</a>
<button id="studentHelp" class="helpLink" aria-haspopup="dialog">How to return work</button></div>
<p>Use <strong>Save my work</strong> to keep your answers. Open your newest My-math file to continue.${release?'<span class="mathT" id="studentSetReminder" hidden></span>':''}</p>
</details>`:'';
  if(release&&studentOptions.length!==release.sets)throw Error('Incomplete Studio worksheet set');
  return {edition:Number(edition),files,links,downloads,practice,linked:!!release,
    worksheetNumbers:release?worksheetNumbers:{}};

}
module.exports={readStudio};
