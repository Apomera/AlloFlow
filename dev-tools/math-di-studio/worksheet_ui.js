const el=id=>document.getElementById(id);
const sheets=createSheets(skills,SheetMath);
const worksheetReview=createReturnReview(sheets,SheetView,DigitalSheet);
const copyCSS=el('sheet-css').textContent;
const worksheetFiles=createWorksheetFiles({sheets,view:SheetView,digital:DigitalSheet,assets:digitalAssets,css:copyCSS,
 Zip:globalThis.JSZip,program:teacherProgram,shell:teacherShell});
const privateCopy=el('local-worksheet');
let snapshot=null;
if(privateCopy){
 try{snapshot=worksheetFiles.decode(privateCopy.content.textContent)}catch{}
 privateCopy.remove();
 el('studio-home').hidden=true;el('teacher-label').textContent='Private teacher copy · Save again after editing';
 document.title='Private teacher copy · Worksheet builder';
}
const [target,help,copies]=privateCopy?[]:location.hash.slice(1).split('/');
const start=skills.some(x=>x.id===target)?target:'bridge';
if(el('digital-qr-pk')){
 el('digital-qr-pk').value=digitalAssets.qrPublicKey||'';
}
const option=(select,text,value)=>select.add(new Option(text,value));
let own=false,keyShown=false,current=null,revision=0,changed=false,versions=[];
let generated=sheets.generate(sheets.base(start));
if(['guide','model','plain','tools'].includes(help))generated.support=help;
if(/^[1-6]$/.test(copies))generated.copies=Number(copies);
const sample=target==='sample'&&sampleSets.find(set=>set.id===help);
if(sample)generated=sheets.restore(sample.setup);
for(const l of skills)option(el('skill'),l.title,l.id);
function choices(){
 const id=el('skill').value,prior=el('review').value;
 el('review').replaceChildren();option(el('review'),'Just the main skill','');
 for(const l of skills)if(l.id!==id)option(el('review'),l.title,l.id);
 if(prior&&prior!==id)el('review').value=prior;
 el('level').replaceChildren();
 SheetMath.ranges[id].forEach((label,i)=>option(el('level'),label,String(i)));
 el('level').value='1';
}
function sourceMode(mode){
 own=mode==='own';keyShown=false;
 el('studio').setAttribute('aria-pressed',String(!own));el('own').setAttribute('aria-pressed',String(own));
 el('generated').hidden=own;el('manual').hidden=!own;
 update();
}
function changeSkill(){choices();update('build')}
function showLessonSettings(){
 const active=sheets.lessons.planned(generated),control=el('lesson-basics');
 if(!active)control.setAttribute('aria-expanded','false');
 const show=!active||control.getAttribute('aria-expanded')==='true';
 el('lesson-in-use').hidden=!active;
 el('standard-settings').hidden=!show;
 el('lesson-basic-note').hidden=!active||!show;
 if(!active)return;
 const plan=sheets.lessons,counts=new Map(),limits=new Set();
 for(const token of generated.items){
  const m=token[4];
  if(!m?.bounds)continue;
  const step=plan.phases[m.step]||'Practice';
  counts.set(step,(counts.get(step)||0)+1);
  const label=plan.describe(m.id,m.level,m.bounds,[...operandNames[m.id],'Answer']);
  if(label)limits.add(label);
 }
 el('lesson-phases').textContent=[...counts].map(([label,n])=>label+' '+n).join(' · ')||'Custom example';
 el('lesson-applied-limits').textContent=[...limits].join(' / ')||'Choose Edit to adjust a problem.';
 el('lesson-append').disabled=generated.count>=24||current?.number>1;
}
el('lesson-basics').onclick=()=>{
 const b=el('lesson-basics');
 b.setAttribute('aria-expanded',String(b.getAttribute('aria-expanded')!=='true'));showLessonSettings();
};
function toggleDefaults(button){
 const hide=!el('defaults').hidden;
 el('defaults').hidden=hide;button.setAttribute('aria-expanded',String(!hide));
}
function common(){
 return {size:el('size').value,layout:el('layout').value,title:el('title').value,directions:el('directions').value.replace(/\s*\n\s*/g,' '),
  columns:el('columns').value,space:el('space').value,workRows:+el('work-rows').value,font:el('font').value,nameLine:el('nameLine').checked,
  choiceCount:+el('choice-count').value,stripMode:el('strip-mode').value,digitMode:el('digit-mode').value,jumpMode:el('jump-mode').value,blockMode:el('block-mode').value,counterMode:el('counter-mode').value,promptMode:el('prompt-mode').value,
  digital:{textSize:el('digital-size').value,words:el('digital-words').checked,spaced:el('digital-spaced').checked,dark:el('digital-dark').checked,
   pad:el('digital-pad').checked,single:el('digital-single').checked,bySection:!el('digital-group-view').hidden&&el('digital-scope').value==='part',contrast:el('digital-contrast').checked,work:el('digital-work').value,aids:el('digital-aids').value}};
}
let resizing=null;
el('count').addEventListener('focus',()=>{resizing=generated});
el('count').addEventListener('blur',()=>{resizing=null});
function update(action='',index=-1){
 const oldNumbers=action==='fresh'&&versions[0]?.code;
 revision++;changed=true;
 el('warning').textContent='';
 el('work-size').hidden=el('space').value==='blank';
 el('stack-note').hidden=el('layout').value!=='stack';
 el('title').placeholder=own?'Math practice':skills.find(s=>s.id===el('skill').value).title;
 el('scaffold').textContent={
  tools:'Use a blank math model on every problem. Draw or place counters on the printout.',
  guide:'Solve the first problem together with a blank model. Later problems have no cues.',
  model:'Keep the example and remove the prompt on the first problem.',
  plain:'Skip automatic examples and prompts.'
 }[el('support').value];
 try{
  if(own){
   versions=sheets.versions({version:generated.version,source:'own',...common(),lines:el('lines').value,example:el('example').value});
  }else{
   const config={...generated,...common(),skill:el('skill').value,review:el('review').value,count:el('count').valueAsNumber,
    level:+el('level').value,format:el('format').value,support:el('support').value,copies:+el('copies').value};
   if(action==='build'||action==='reset'){delete config.starter;delete config.modelPair}
   const next=action==='resize'?sheets.resize(resizing||generated,config.count):
    action==='build'?sheets.rebuild(generated,config):action?sheets.generate(config,action==='reset'?'start':action,index):config;
   versions=sheets.versions(next);generated=versions[0].s;
   if(action==='resize')el('review').value=generated.review;
   if(next.support!==config.support){
    el('support').value=next.support;
    el('scaffold').textContent='The new model matches a kept problem. The model is off to protect the answer.';
   }
   if(generated.items.some(t=>t[4]&&(t[4].tip||t[4].mat!=='auto')))el('scaffold').textContent+=' Individual hints and work mat choices take priority.';
  }
  fitPrint(versions);
 }catch(e){
  el('warning').textContent=e.message;
  if((action==='swap'||action==='fresh')&&current){el('warning').focus({preventScroll:true});return false}
  versions=[];
 }
 const last=action?0:+el('version').value;
 el('versions').hidden=versions.length<=1;el('version').replaceChildren();
 versions.forEach((v,i)=>option(el('version'),'Version '+(i+1),i));
 if(versions[last])el('version').value=String(last);
 preview();remember();
 if(oldNumbers&&oldNumbers===versions[0]?.code)el('status').textContent+=' · No change. Release kept questions or widen the number limits.';
}
function displayCopy(key){keyShown=key;preview()}
function preview(){
 current=versions[+el('version').value]||null;rememberView();
 for(const id of ['print','open-contrast','teach-sheet','file','save','export-open','digital','simple','download-digital'])el(id).disabled=!current;
 for(const id of ['add','open-bank','worked-examples','batch','edit-room','edit-sections','arrange','use-list'])el(id).disabled=!current||current.number>1||(id==='add'||id==='open-bank')&&current.cards.length>=24;
 el('mobile-add').disabled=el('add').disabled;
 const exceptions=current?.s.items?.flatMap((t,i)=>t[4]?.choiceCount!==undefined&&!t[4]?.picks?[i+1]:[])||[];
 el('choice-exceptions').textContent=exceptions.length?' Separate settings on '+(exceptions.length===1?'problem ':'problems ')+exceptions.join(', ')+'.':'';
 const selected=current?.s.items?.flatMap((t,i)=>t[4]?.picks?[i+1]:[])||[];
 if(selected.length)el('choice-exceptions').textContent+=' Your choices stay fixed on '+(selected.length===1?'problem ':'problems ')+selected.join(', ')+'.';
 el('apply-choices').textContent=selected.length?'Use for all automatic choices':'Use for all number problems';
 el('apply-choices').hidden=!exceptions.length;
 const withStrips=current?.cards.filter(c=>c.strips).length||0;
 el('strip-settings').hidden=!withStrips&&!current?.cards.some(c=>c.stripTask)&&el('strip-mode').value==='off';
 el('strip-status').textContent=current?' Strips on '+withStrips+' of '+current.cards.length+' problems.':'';
 if(current?.cards.some(c=>c.rank)&&el('choice-count').value==='4')
  el('choice-exceptions').textContent+=' Comparison questions have three possible signs.';
 const withDigits=current?.cards.filter(c=>c.digits).length||0;
 const withWide=current?.cards.some(c=>SheetMath.wide.ids.includes(c.id));
 el('digit-mode').querySelector('[value="off"]').textContent=withWide?'Follow teaching support':'No automatic columns';
 el('digit-mode').querySelector('[value="never"]').hidden=!withWide&&el('digit-mode').value!=='never';
 el('digit-settings').hidden=!withDigits&&!current?.cards.some(sheets.digitMatch)&&el('digit-mode').value==='off';
 el('digit-status').textContent=!current?'':withDigits?' Columns on '+withDigits+' of '+current.cards.length+' problems.':
  el('digit-mode').value==='together'?' No matching Together problems.':
  el('digit-mode').value==='never'?' Automatic columns are off.':el('digit-mode').value!=='off'?' No matching problems set to Follow worksheet.':'';
 const withJumps=current?.cards.filter(c=>c.jumps).length||0;
 el('jump-settings').hidden=!withJumps&&!current?.cards.some(sheets.jumpMatch)&&el('jump-mode').value==='off';
 el('jump-status').textContent=!current?'':withJumps?' Jumps on '+withJumps+' of '+current.cards.length+' problems.':
  el('jump-mode').value==='together'?' No matching Together problems.':
  el('jump-mode').value!=='off'?' No matching problems set to Follow worksheet.':'';
 const withBlocks=current?.cards.filter(c=>c.blocks).length||0;
 el('block-settings').hidden=!withBlocks&&!current?.cards.some(sheets.blockMatch)&&el('block-mode').value==='off';
 el('block-status').textContent=!current?'':withBlocks?' Blocks on '+withBlocks+' of '+current.cards.length+' problems.':
  el('block-mode').value==='together'?' No matching Together problems.':
  el('block-mode').value!=='off'?' No matching problems set to Follow worksheet.':'';
 const counting=current?.cards.filter(c=>c.counters).length||0;
 el('counter-settings-all').hidden=!counting&&!current?.cards.some(c=>sheets.counterSkills.includes(c.id))&&el('counter-mode').value==='off';
 el('counter-status').textContent=!current?'':counting?' Counters on '+counting+' of '+current.cards.length+' problems.':
  el('counter-mode').value==='together'?' No matching Together problems.':
  el('counter-mode').value!=='off'?' No matching problems set to Follow worksheet.':'';
 el('prompt-settings-all').hidden=el('prompt-mode').value==='off'&&!!current&&current.cards.every(c=>c.id==='own'||c.written);
 const prompted=current?.cards.filter(c=>c.prompts).length||0;
 const separate=current?.s.items?.flatMap((t,i)=>t[4]?.prompts!==undefined?[i+1]:[])||[];
 el('prompt-status').textContent=!current?'':prompted?' Steps on '+prompted+' of '+current.cards.length+' problems.':
  el('prompt-mode').value==='together'?' No matching problems. Under Edit, use the Together label.':
  el('prompt-mode').value!=='off'?' No matching Studio problems.':'';
 if(separate.length)el('prompt-status').textContent+=' Individual settings on '+(separate.length===1?'problem ':'problems ')+separate.join(', ')+'.';
 if(own){
  const room=24-generated.count,added=current?.cards.length||0;
  el('append-list').disabled=!added||added>room;
  el('list-info').textContent=added>room?'Your sheet has room for '+room+' more. Shorten the list or use it as a new sheet.':
   added?'Adding this list takes your sheet from '+generated.count+' to '+(generated.count+added)+' problems.':'Check the list before adding it.';
 }
 showLessonSettings();
 const customOnly=(generated.support==='plain'||generated.starter&&generated.support==='model')&&generated.copies===1&&generated.items.every(t=>['own','written'].includes(t[4]?.id));
 if(!customOnly)el('custom-state').querySelector('button').setAttribute('aria-expanded','false');
 el('custom-state').hidden=!customOnly;
 el('defaults').hidden=customOnly&&el('custom-state').querySelector('button').getAttribute('aria-expanded')!=='true';
 el('refresh').disabled=!current||generated.items.every(t=>t[3]);
 el('release').hidden=!generated.items.some(t=>t[3]||t[4]?.authored||t[4]?.room||t[4]?.hideHelp||t[4]?.section||t[4]?.pageBefore||t[4]?.demo);
 const overrides=current?.cards.filter(c=>c.room).length||0;
 el('room-status').textContent=overrides?overrides+(overrides===1?' problem has':' problems have')+' separate writing space settings.':
  'Use the default throughout or set different space on selected problems.';
 const parts=current?.parts?.length||0,breaks=current?.cards.filter((c,i)=>i&&c.pageBefore).length||0;
 el('digital-group-view').hidden=parts<2;el('digital-plain-view').hidden=parts>=2;
 el('digital-scope').value=current?.s.digital?.single?'one':current?.s.digital?.bySection?'part':'all';
 el('section-status').textContent=parts||breaks?parts+' named section'+(parts===1?'':'s')+' · '+breaks+' manual page break'+(breaks===1?'':'s'):
  'Group problems under a heading or start a new print page.';
 el('student').setAttribute('aria-pressed',String(!keyShown));el('key').setAttribute('aria-pressed',String(keyShown));
 el('print').textContent=keyShown?'Print key / PDF':'Print sheet / PDF';
 el('file').hidden=!keyShown;el('digital').hidden=keyShown;
 if(el('digital-dialog').open)refreshDigital();
 el('share').textContent=keyShown?'Private teacher copy. Check the code against the student sheet. Keep the worked solutions separate.':
  'Choose Digital HTML for an interactive student file or print the same questions on paper.';
 if(!current){
  el('preview').replaceChildren();el('paper').replaceChildren();sheetNavigation.update();el('status').textContent='Check the settings to continue.';
  return;
 }
 const count=current.cards.length,n=versions.reduce((sum,v)=>sum+v.pages.length,0);
 if(versions.length>1)el('print').textContent=keyShown?'Print all keys':'Print all sheets';
 const notes=[keyShown?'Private key':'Student preview',count+(count===1?' problem':' problems'),n+(n===1?' page':' pages')+' to print',current.code];
 if(new Set(versions.map(v=>v.code)).size!==versions.length)notes.push('Identical versions included');
 else if(versions.length>1){
  const sets=versions.map(v=>JSON.stringify(v.cards.map(sheets.lessons.identity).sort()));
  if(new Set(sets).size<sets.length)notes.push('Some versions use the same facts');
 }
 if(current.repeated)notes.push('Some problems repeat');
 if(current.custom)notes.push('Check story wording and units');
 if(current.number>1)notes.push('Edit on version 1');
 const models=current.cards.filter(c=>c.demo).length+(current.model?1:0);
 if(models>1)notes.push(models+' worked examples');
 const paused=current.cards.filter(c=>c.hideHelp).length;
 if(paused)notes.push('Help hidden on '+paused+' · Edit several to restore');
 if(keyShown&&current.cards.some(c=>c.written))notes.push('Verify your written answers');
 el('status').textContent=notes.join(' · ');
 setSafeDom(el('preview'),SheetView.pages(current,keyShown,true));
 el('preview').querySelectorAll('input').forEach(x=>x.tabIndex=-1);
 sheetNavigation.update();
 setSafeDom(el('paper'),versions.map(v=>SheetView.pages(v,keyShown)).join(''));
}
function keepItem(i){
 generated.items[i][3]=!generated.items[i][3];update();
 el('preview').querySelectorAll('.ws-edit')[i].firstChild.focus({preventScroll:true});
}
function swapItem(i){
 if(update('swap',i)===false)return;
 el('preview').querySelectorAll('.ws-edit')[i].children[1].focus({preventScroll:true});
 el('status').textContent+=' · Problem '+(i+1)+' changed';
}
function printCopy(){if(current)window.print()}
function download(body,mime,filename){
 const url=URL.createObjectURL(new Blob([body],{type:mime}));
 const link=document.createElement('a');
 link.href=url;link.download=filename;document.body.append(link);link.click();link.remove();
 setTimeout(()=>URL.revokeObjectURL(url),30000);
}
function downloadCopy(){
 if(current)download(SheetView.file(current,keyShown,copyCSS),'text/html;charset=utf-8','Math-'+current.code+(keyShown?'-teacher-key':'-student')+'.html');
}
let digitalURL='';
function releaseDigital(){
 if(digitalURL)URL.revokeObjectURL(digitalURL);
 digitalURL='';el('try-digital').removeAttribute('href');
}
el('digital-dialog').addEventListener('close',releaseDigital);
function refreshDigital(){
 releaseDigital();
 if(!current||keyShown)return;
 el('digital-info').textContent=current.title+(current.number?' · Version '+current.number:'')+' · '+current.code;
 const {s,cards}=current;
 const areas=cards.filter(c=>WritingSpace.notes(s,c)),grids=areas.filter(c=>WritingSpace.settings(s,c).kind==='grid');
 el('digital-room').textContent=areas.length?'Writing space on '+areas.length+' of '+cards.length+' problems.'+
  (grids.length?' Grid paper lets students line up digits or switch to plain text.':''):
  s.digital?.work==='off'?'Digital notes are off. Print and simple HTML keep their writing areas.':
  'These problems have no extra writing space. Use Edit several to change that.';
 el('aid-info').textContent=DigitalSheet.describe(current,SheetView);
 const html=DigitalSheet.file(current,SheetView,digitalAssets);
 digitalURL=URL.createObjectURL(new Blob([html],{type:'text/html;charset=utf-8'}));
 el('try-digital').href=digitalURL;
 studentPreview.render();
}
function digitalOptions(){
 if(!current||keyShown)return;
 refreshDigital();el('digital-dialog').showModal();
 el('digital-dialog').querySelector('.dialog-body').scrollTop=0;
}
function downloadDigital(){
 if(!current||keyShown)return;
 download(DigitalSheet.file(current,SheetView,digitalAssets),'text/html;charset=utf-8','Math-'+current.code+'-digital.html');
}
function saveSetup(){
 if(!current)return;
 download(JSON.stringify(sheets.restore(versions[0].s)),'application/json','Worksheet-'+versions[0].code+'.json');
 changed=false;el('status').textContent='Setup saved · Use Open setup to edit this copy later.';
}
function applySetup(s,retain=false){
 if(!retain){
  undoStack.length=0;redoStack.length=0;coalesce='';
  el('lines').value=el('lines').defaultValue;el('example').value='';
  if(s.source==='own')generated=sheets.generate(sheets.base(start));
 }
 resizing=null;
 if(s.source==='studio')generated=s;
 el('skill').value=generated.skill;choices();
 for(const k of ['review','count','level','format','support','copies'])el(k).value=String(generated[k]);
 if(s.source==='own'){
  el('lines').value=s.lines;el('example').value=s.example;
 }
 for(const k of ['title','directions','size','layout'])el(k).value=s[k];
 el('work-rows').value=String(s.workRows||2);
 el('columns').value=s.columns||'auto';el('space').value=s.space||'blank';
 el('font').value=s.font||'sans';el('nameLine').checked=s.nameLine!==false;
 el('digital-group-view').hidden=!s.digital?.bySection;
 el('digital-scope').value=s.digital?.bySection?'part':s.digital?.single?'one':'all';
 el('digital-single').checked=!!s.digital?.single;
 el('digital-size').value=s.digital?.textSize||'auto';
 el('digital-words').checked=!!s.digital?.words;el('digital-spaced').checked=!!s.digital?.spaced;
 el(s.digital?.contrast?'digital-contrast':s.digital?.dark?'digital-dark':'digital-paper').checked=true;
 el('digital-pad').checked=!!s.digital?.pad;
 el('digital-work').value=s.digital?.work||'optional';
 el('choice-count').value=String(s.choiceCount||0);
 el('strip-mode').value=s.stripMode||'off';
 el('digit-mode').value=s.digitMode||'off';
 el('jump-mode').value=s.jumpMode||'off';
 el('block-mode').value=s.blockMode||'off';
 el('counter-mode').value=s.counterMode||'off';
 el('prompt-mode').value=s.promptMode||'off';
 el('digital-aids').value=s.digital?.aids||'same';
 if(!retain)el('customize').open=Boolean(s.title||s.directions);
 el('version').replaceChildren();sourceMode(s.source);changed=false;
}
async function loadSetup(input){
 const file=input.files[0];input.value='';
 if(!file)return;
 const stamp=++revision;
 try{
  if(file.size>262144)throw Error();
  const config=sheets.restore(JSON.parse(await file.text()));
  if(stamp!==revision)return;
  if(changed&&!confirm('Replace these worksheet settings? Save your setup first if you want to keep it.'))return;
  applySetup(config);
  if(current){
   el('student').focus({preventScroll:true});
   el('work').scrollIntoView({block:'start'});
  }
 }catch{
  if(stamp===revision)el('warning').textContent='Choose a saved worksheet setup JSON. The current worksheet has not changed.';
 }
}
const studentPreview=prepareStudentPreview();
const sheetNavigation=createWorksheetNavigation();
initializeEditor();applySetup(snapshot?.setup||generated);
if(snapshot?.selected){el('version').value=String(snapshot.selected);preview()}
// Delegated CSP-safe event dispatcher (replaces inline onclick/onchange/oninput).
(function bindWorksheetEvents(){
 function dispatch(kind,node){
  if(!node)return;
  const act=node.dataset[kind],arg=node.dataset.arg;
  if(!act)return;
  switch(act){
   case 'save-setup': saveSetup(); break;
   case 'open-setup': el('setup-file')?.click(); break;
   case 'load-setup': loadSetup(node); break;
   case 'scroll': el(arg)?.scrollIntoView({behavior:'smooth'}); break;
   case 'edit-row': editRow(Number(arg)); break;
   case 'starter': starter(node.value); break;
   case 'source-mode': sourceMode(arg); break;
   case 'toggle-defaults': toggleDefaults(node); break;
   case 'change-skill': changeSkill(); break;
   case 'update': update(arg||''); break;
   case 'use-list': useList(arg==='append'); break;
   case 'apply-choices': applyChoices(); break;
   case 'display-copy': displayCopy(arg==='key'); break;
   case 'digital-options': digitalOptions(); break;
   case 'download-copy': downloadCopy(); break;
   case 'print-copy': printCopy(); break;
   case 'preview': preview(); break;
   case 'arrange-rows': arrangeRows(); break;
   case 'travel': travel(Number(arg)); break;
   case 'close-dialog': el(arg)?.close(); break;
   case 'digital-scope': el('digital-single').checked=node.value==='one'; update(); break;
   case 'qr-key':
    digitalAssets.qrPublicKey=(node.value||'').trim();
    if(el('digital-dialog')?.open)refreshDigital();
    break;
   case 'backup-setup': saveSetup(); break;
   case 'download-digital': downloadDigital(); break;
   case 'keep-item': keepItem(Number(arg)); break;
   case 'swap-item': swapItem(Number(arg)); break;
   case 'desk-preview': toggleDeskPreview(); break;
   case 'cancel-desk': cancelDesk(); break;
   case 'desk-prev': visitDesk(deskIndex()-1); break;
   case 'desk-next': visitDesk(deskIndex()+1); break;
   case 'desk-add': loadProblem(deskIndex(),false,true); break;
   case 'desk-go': visitDesk(Number(node.value)); break;
   case 'choose-type': chooseType(arg); break;
   case 'choose-range': chooseRange(); break;
   case 'pick-values': pickValues(); break;
   case 'draft': showDraft(); break;
   case 'choose-right': chooseRight(); break;
   case 'rotate-wide': rotateWidePair(); break;
   case 'choice-fields': choiceFields(true); break;
   case 'answer-config': answerEditor.configure(); break;
   case 'prompt-fields': promptFields(true); break;
   case 'clear-step-2': fillStep(2); showDraft(); break;
   case 'strip-set': chooseStripSet(node.value); break;
   case 'update-strip': updateStrip(arg||undefined); break;
   case 'jump-range': pickJumpRange(node.value); break;
   case 'resume-desk': resumeDesk(); break;
   case 'reset-desk': resetDesk(); break;
   case 'apply-row': applyRow(); break;
   case 'apply-order': applyOrder(); break;
   case 'step-format': changeStepFormat(Number(arg)); break;
  }
 }
 document.addEventListener('click',e=>{
  const t=e.target&&e.target.closest?e.target.closest('[data-act]'):null;
  if(t&&!t.disabled)dispatch('act',t);
 });
 document.addEventListener('change',e=>{
  const t=e.target&&e.target.closest?e.target.closest('[data-chg]'):null;
  if(t)dispatch('chg',t);
 });
 document.addEventListener('input',e=>{
  const t=e.target&&e.target.closest?e.target.closest('[data-inp]'):null;
  if(t)dispatch('inp',t);
 });
})();
// A browser can reuse an existing editor tab when following a local link.
// Route only known Studio links. Keep class, review and editing dialogs open,
// and offer a choice before replacing a draft or showing a different copy.
if(!privateCopy){
 const offer=el('linked-sheet'),label=el('linked-title'),open=el('linked-open'),keep=el('linked-stay');
 let clean=revision,prior=location.hash,pending=null;
 function reveal(){
  if(!pending||document.querySelector('dialog[open]'))return;
  offer.hidden=false;
  open.textContent=pending.finder?'Open skill finder':'Open linked worksheet';
  label.textContent=pending.finder?pending.title+' · Browsing leaves your worksheet unchanged.':pending.title+' · '+(current?'Undo can bring back your current worksheet.':'Finish or undo the current edit before opening the link.');
  if(!offer.contains(document.activeElement)){
   label.focus({preventScroll:true});offer.scrollIntoView({block:'nearest'});
  }
 }
 function follow(){
  if(!pending||pending.hash!==location.hash)return;
  if(document.querySelector('dialog[open]'))return;
  if(pending.finder){
   const id=pending.finder;
   pending=null;offer.hidden=true;
   SkillFinder.open(id,true);return;
  }
  if(!current){reveal();return}
  const {setup,plan,title,hash}=pending;
  pending=null;offer.hidden=true;keyShown=false;
  commitSheet(setup);clean=revision;changed=false;prior=hash;
  el('status').textContent+=' · '+title+' opened. Undo returns to the previous worksheet.';
  // The lesson planner opens on top of the selected worksheet.
  if(plan)el('open-lesson').click();
  else{el('student').focus({preventScroll:true});el('work').scrollIntoView({block:'start'})}
 }
 open.onclick=follow;
 keep.onclick=()=>{
  offer.hidden=true;pending=null;
  // Leave the visible draft intact even if a local viewer forbids URL changes.
  try{history.replaceState(history.state,'',location.href.split('#')[0]+prior)}catch{}
  el(current?'student':'warning').focus();
 };
 document.addEventListener('close',()=>{if(pending&&offer.hidden)reveal()},true);
 window.addEventListener('hashchange',event=>{
  if(event.newURL!==location.href)return;
  pending=null;offer.hidden=true;
  const hash=location.hash,parts=hash.slice(1).split('/'),[id,mode,n]=parts;
  const set=id==='sample'&&parts.length===2&&sampleSets.find(row=>row.id===mode);
  const skill=skills.find(row=>row.id===(hash?id:'bridge'));
  if(!set&&(!skill||parts.length>3||mode&&!['guide','model','plain','tools','plan','find'].includes(mode)||n&&!/^[1-6]$/.test(n)))return;
  // Skill links open a reference. They do not load a different worksheet.
  if(skill&&mode==='find'){
   if(parts.length===2){pending={hash,finder:id,title:skill.title};follow()}
   return;
  }
  const setup=set?sheets.restore(set.setup):sheets.generate(sheets.base(skill.id));
  if(!set&&mode&&mode!=='plan')setup.support=mode;
  if(!set&&n)setup.copies=Number(n);
  pending={hash,setup,title:set?set.name:skill.title,plan:!set&&mode==='plan'};
  if(changed||revision!==clean||keyShown||!current||document.querySelector('dialog[open]'))reveal();
  else follow();
 });
}
