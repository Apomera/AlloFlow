// History is local to this editor tab. Only validated, active setups can
// leave it. Coalesce a typing session into one undo step.
const undoStack=[],redoStack=[];
let coalesce='',restoring=false,historyPlans=null;
// Browsing a variant is not an edit. Remember which variant was in view
// so Undo and Redo reopen the same problems and the same matching code.
function rememberView(){
 if(!restoring&&current&&historyPlans===versions&&undoStack.length)undoStack.at(-1).view=versions.indexOf(current);
}
function historyButtons(){
 el('undo').disabled=!undoStack.length||!!current&&undoStack.length===1;
 el('redo').disabled=!current||!redoStack.length;
}
function remember(){
 if(restoring)return;
 if(current){
  // Remember both tabs locally so undoing an append restores the original
  // destination and the pasted draft. Downloads only contain the active tab.
  const next=JSON.stringify([versions[0].s,own?generated:[el('lines').value,el('example').value]]);
  const target=document.activeElement;
  const field=target?.matches('aside input:not([type=checkbox]),aside textarea')?target.id:'';
  if(undoStack.at(-1)?.setup!==next){
   if(field&&coalesce===field&&undoStack.length>1)undoStack.pop();
   undoStack.push({setup:next,view:0});
   if(undoStack.length>60)undoStack.shift();
   redoStack.length=0;
  }
  historyPlans=versions;rememberView();
  coalesce=field;
 }
 historyButtons();
}
function travel(direction){
 if(direction<0&&current&&undoStack.length>1)redoStack.push(undoStack.pop());
 else if(direction>0&&current&&redoStack.length)undoStack.push(redoStack.pop());
 else if(current||!undoStack.length||direction>0)return;
 const key=keyShown;
 restoring=true;
 try{
  const {setup,view}=undoStack.at(-1);
  const [active,other]=JSON.parse(setup);
  if(active.source==='own')generated=other;
  else [el('lines').value,el('example').value]=other;
  applySetup(active,true);
  if(versions[view])el('version').value=String(view);
  historyPlans=versions;
 }finally{restoring=false}
 displayCopy(key);coalesce='';changed=true;historyButtons();
 el('status').textContent+=' · '+(direction<0?'Undone':'Redone');
}
let answerEditor;
function initializeEditor(){
 answerEditor=createAnswerEditor();
 for(const letter of 'ABCD'){
  const row=document.createElement('div'),control=document.createElement('label'),pick=document.createElement('input'),answer=document.createElement('input');
  control.className='check';pick.type='radio';pick.name='correct-choice';pick.id='correct-'+letter;
  pick.setAttribute('aria-label','Mark '+letter+' correct');
  control.append(pick,letter);
  answer.id='option-'+letter;answer.type='text';answer.maxLength=36;
  answer.setAttribute('aria-label','Choice '+letter);
  row.append(control,answer);el('choice-rows').append(row);
 }
 document.addEventListener('focusout',()=>{coalesce=''});
 document.addEventListener('keydown',e=>{
  if(!(e.ctrlKey||e.metaKey)||e.altKey||e.target.matches('input,textarea,select')||document.querySelector('dialog[open]'))return;
  const k=e.key.toLowerCase();
  if(k==='z'||k==='y'){e.preventDefault();travel(k==='y'||e.shiftKey?1:-1)}
 });
 for(let i=2;i<=10;i++)option(el('counter-groups'),String(i),i);
 for(const l of skills)option(el('row-skill'),l.title,l.id);
 for(const id of ['jump-min','jump-max','jump-by'])el(id).addEventListener('input',()=>{el('jump-range').value=''});
 el('problem-dialog').addEventListener('input',e=>{if(!e.target.matches('select'))showDraft()});
 el('desk-fields').addEventListener('focusin',e=>{deskLastField=e.target});
 el('problem-dialog').addEventListener('cancel',e=>{e.preventDefault();cancelDesk()});
 const list=el('order-list');
 list.addEventListener('dragstart',e=>{
  dragRow=Number(e.target.closest('li').dataset.i);
  e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',String(dragRow));
 });
 list.addEventListener('dragover',e=>{
  const li=e.target.closest('li');if(!li||dragRow===null)return;
  e.preventDefault();list.querySelector('.over')?.classList.remove('over');li.classList.add('over');
 });
 list.addEventListener('drop',e=>{
  e.preventDefault();
  const li=e.target.closest('li');
  if(li&&dragRow!==null)orderChange('move',dragRow,Number(li.dataset.i));
  dragRow=null;
 });
 list.addEventListener('dragend',()=>{dragRow=null;list.querySelector('.over')?.classList.remove('over')});
}
// A long written answer can take more space than its question. Measure both
// copies using the print styles at a little less than A4 width, and leave
// room for the shorter Letter page. Break in the same place on both copies.
let measure;
function fitPrint(plans){
 if(!measure){
  const host=document.createElement('div');
  host.inert=true;host.setAttribute('aria-hidden','true');
  host.style.cssText='position:fixed;left:-5000px;top:0;width:686px;height:1px;overflow:hidden;visibility:hidden;contain:strict';
  document.body.append(host);
  const root=host.attachShadow({mode:'closed'}),style=document.createElement('style');
  const rules=Array.from(el('sheet-css').sheet.cssRules).flatMap(rule=>{
   if(rule.type!==CSSRule.MEDIA_RULE)return [rule.cssText];
   return rule.conditionText==='print'?Array.from(rule.cssRules,r=>r.cssText):[];
  });
  style.textContent=rules.join('\n')+'\n.ws-copy .ws-page{min-height:0}';
  measure=document.createElement('div');root.append(style,measure);
 }
 for(const v of plans)if(v.parts)SheetSections.fit(v,measure,SheetView);
 let check=plans;
 while(check.length){
  setSafeDom(measure,check.map(v=>SheetView.pages(v)+SheetView.pages(v,true)).join(''));
  const copies=measure.children;
  check=check.filter((v,j)=>{
   const a=copies[j*2].children,b=copies[j*2+1].children;
   const before=v.pages.length;
   let changedLayout=false;
   const width=v.s.columns==='single'||v.s.size==='large'?1:2;
   v.pages=v.pages.flatMap((page,i)=>{
    if(Math.max(a[i].offsetHeight,b[i].offsetHeight)<=940)return [page];
    if(!page.cards.length)return [page];
    const split=v.parts?SheetSections.rows(page.cards,width).at(-1).at:Math.floor((page.cards.length-1)/width)*width;
    // Keep oversized first rows intact by giving the model its own page.
    if(!split&&!page.model){
     if(page.tight){
      const item=page.cards[0];
      if(page.splitStep)return [page];
      if(page.sidePad||!WritingSpace.settings(v.s,item).rows){
       if(!item.prompts?.some(p=>p.options))return [page];
       return [{...page,splitStep:'steps'},{...page,splitStep:'answer',skipDemo:true}];
      }
      changedLayout=true;
      return [{...page,sidePad:true}];
     }
     if(page.cards[0]?.demo&&!page.skipDemo){
      // Keep the full example and the first practice row legible even
      // when a teacher uses long text, a work mat and large type.
      return [{start:page.start,model:null,cards:[],demoPage:true},{...page,skipDemo:true}];
     }
     // A single row can still be too tall with long custom steps and
     // choices. Give each card the full width without shrinking its text.
     // Re-measure compact pages with a writing pad. If one is still
     // too tall, try placing the mat and prompts beside the writing area.
     changedLayout=page.cards.some(c=>WritingSpace.settings(v.s,c).rows||c.prompts?.some(p=>p.options))||changedLayout;
     return page.cards.map((c,j)=>({model:null,start:page.start+j,cards:[c],tight:true,skipDemo:!j&&!!page.skipDemo}));
    }
    return [{...page,cards:page.cards.slice(0,split)},{model:null,start:page.start+split,cards:page.cards.slice(split)}];
   });
   return changedLayout||v.pages.length!==before;
  });
 }
 measure.replaceChildren();
}
function applyChoices(){
 if(!current||own)return;
 const s=sheets.restore(versions[0].s);
 for(const token of s.items)if(token[4]&&!token[4].picks)delete token[4].choiceCount;
 commitSheet(s);
 el('choice-count').focus({preventScroll:true});
 el('status').textContent+=' · Automatic choices now follow Number answers. Undo restores individual settings.';
}
function starter(name){
 if(!name)return;
 if(name==='blank'){editRow(0,true);return}
 const id=el('skill').value,selection=el('review').value;
 if(['arrays','products','shares'].includes(name)){
  keyShown=false;commitSheet(sheets.restore(sampleSets.find(set=>set.id===name).setup));
  el('status').textContent+=' · Show the model, try two with the chart, then let the learner choose a method.';
  return;
 }
 if(name==='digits'||name==='places'){
  keyShown=false;commitSheet(sheets.restore(sampleSets.find(set=>set.id===name).setup));
  el('status').textContent+=' · Model the trades. Guide two problems, then put the chart away.';
  return;
 }
 if(['doubles','difference','quotient','path','exchange'].includes(name)){
  keyShown=false;commitSheet(sheets.restore(sampleSets.find(set=>set.id===name).setup));
  el('status').textContent+=' · '+({exchange:'Ask which dividend leaves a ten to trade.',path:'Trace the first trade in each example.',doubles:'Line up the rows.',difference:'Point to the amount left.',quotient:'Point to the size of one group.'})[name]+
   ' Use Plan a lesson to change the comparison.';
  return;
 }
 if(name==='strips'){
  keyShown=false;commitSheet(worksheetReview.stripStart(id));
  el('status').textContent+=' · Compare the strips together, then try new fractions without a mat.';
  return;
 }
 if(name==='jumps'){
  keyShown=false;commitSheet(worksheetReview.jumpStart(id));
  el('status').textContent+=' · Watch each jump. Guide two problems, then try two without the line.';
  return;
 }
 if(name==='blocks'){
  keyShown=false;commitSheet(worksheetReview.blockStart(id));
  el('status').textContent+=' · Model the example. Use blocks for two problems together, then try two without blocks.';
  return;
 }
 if(name==='counters'){
  keyShown=false;commitSheet(worksheetReview.counterStart(id));
  el('status').textContent+=' · Use counters on the first two problems. Try the next two without a mat.';
  return;
 }
 if(name==='steps'){
  keyShown=false;commitSheet(worksheetReview.stepStart(id));
  el('status').textContent+=' · Model both steps. Work through the first two together, then try two without prompts.';
  return;
 }
 if(name==='coach'){
  keyShown=false;commitSheet(worksheetReview.coachStart(id));
  el('status').textContent+=' · Model the example. Solve two together, then let the learner try two new problems.';
  return;
 }
 if(name==='pick'){
  keyShown=false;commitSheet(sheets.choiceStart(id));
  el('status').textContent+=' · Start with 2 choices, then 3, then 4. Write the last answer without choices.';
  return;
 }
 if(name==='try'){
  keyShown=false;commitSheet(sheets.tryFirst(id));
  el('status').textContent+=' · Choose Digital HTML for one problem at a time with optional hints.';
  return;
 }
 const options={
  teach:{},review:{count:6,review:selection||(id==='parts'?'line':'parts'),support:'plain'},
  exit:{count:3,columns:'single',title:'Exit ticket',support:'plain'},
  group:{copies:3},facts:{format:'math',count:12,support:'plain'}
 };
 const s=sheets.generate({...sheets.base(id),...options[name]});
 if(name==='group')s.items[0][3]=true;
 commitSheet(s);el('status').textContent+=' · Template applied';
}
function commitSheet(s,index=-1){
 const key=keyShown;
 coalesce='';applySetup(s,true);displayCopy(key);changed=true;historyButtons();
 if(index>=0){
  const trigger=el('preview').querySelectorAll('.edit-row')[index];
  trigger?.focus({preventScroll:true});trigger?.closest('.ws-item').scrollIntoView({block:'nearest'});
 }
}
function useList(append=false){
 if(!current||!own)return;
 const before=generated;
 const next=append?sheets.appendList({...before,...common()},current.s):sheets.editable(current.s);
 commitSheet(next,append?before.count:0);
 if(append&&before.support!==next.support)el('status').textContent+=' · Matching example hidden to protect the answer';
}
// Studio choices only include pairs that work for that skill and range.
const operandNames={
 fiveGroups:['Groups','In each group'],splitTimes:['First factor','Second factor'],
 shareTens:['Total','Groups'],shareTrade:['Total','Groups'],
 startMinus:['Taken','Left'],missingTake:['Start','Left'],startDivide:['Groups','In each group'],missingGroups:['Total','In each group'],
 doubles:['Top row','Bottom row'],nearDoubles:['Top row','Bottom row'],
 makeWhole:['Shaded parts','Equal parts'],equivalent:['Shaded parts','Equal parts'],compareHalf:['Shaded parts','Equal parts'],
 parts:['Whole set','Move away'],ten:['Total','Already filled'],teen:['Full ten','Extra ones'],
 bridge:['First group','Add'],back:['Start','Take away'],trade:['Start','Add'],
 groups:['Groups','In each group'],share:['Total','Groups'],half:['Whole set','Equal parts'],
 tenths:['Tenths','Scale'],story:['End','Start'],box:['Total','Known part'],line:['Start','Jumps'],
 wideAdd:['First number','Add'],carryPlaces:['First number','Add'],wideSubtract:['Start','Take away'],tradePlaces:['Start','Take away'],crossZeros:['Start','Take away'],
 regroupAdd:['First number','Add'],columnSubtract:['Start','Take away'],regroupSubtract:['Start','Take away'],
 columns:['First number','Add'],unbundle:['Start','Take away'],quarters:['Whole set','Equal parts'],
 fraction:['Whole set','Quarters to use'],factor:['Product','Known factor'],
 equivalentScale:['Numerator','Denominator'],mixedImproper:['Total parts','Denominator'],fractionOps:['First number','Denominator'],
 areaTwoDigit:['First factor','Second factor'],shareRemainders:['Total','Groups'],shareThreeDigit:['Total','Groups'],
 decimalAdd:['First decimal (×10/×100)','Second decimal'],decimalSubtract:['Start decimal','Subtract decimal'],
 signedOps:['Start integer','Change'],ratioRate:['First quantity','Units or scale'],linearEq:['Coefficient','Constant code']
};
const stripSets={
 fourths:[{parts:4,given:0,locked:false}],
 thirds:[{parts:3,given:0,locked:false},{parts:6,given:0,locked:false}],
 eighths:[{parts:4,given:0,locked:false},{parts:8,given:0,locked:false}],
 half:[{parts:8,given:0,locked:false},{parts:2,given:1,locked:true}]
};
function stripGiven(id,n){
 const box=el('strip-'+id+'-given'),parts=+el('strip-'+id+'-parts').value;
 box.replaceChildren();
 for(let i=0;i<=parts;i++)option(box,i,i);
 box.value=String(Math.min(parts,n));
}
function setStrips(rows){
 el('strip-pair').checked=rows.length===2;
 el('strip-B-settings').hidden=rows.length===1;
 for(const [i,key] of ['A','B'].entries()){
  const row=rows[i]||stripSets.thirds[1],id='strip-'+key+'-';
  const p=el(id+'parts');p.replaceChildren();
  for(let n=2;n<=12;n++)option(p,n,n);
  p.value=String(row.parts);stripGiven(key,row.given);
  el(id+'lock').checked=row.locked;
 }
 el('strip-set').value=Object.keys(stripSets).find(k=>JSON.stringify(stripSets[k])===JSON.stringify(rows))||'';
}
function chooseStripSet(key){
 if(!stripSets[key])return;
 setStrips(stripSets[key]);showDraft();
}
function updateStrip(key){
 if(key)stripGiven(key,+el('strip-'+key+'-given').value);
 el('strip-B-settings').hidden=!el('strip-pair').checked;
 el('strip-set').value='';showDraft();
}
function readStrips(){
 const keys=el('strip-pair').checked?['A','B']:['A'];
 return StripModel.config(keys.map(key=>{
  const id='strip-'+key+'-';
  return {parts:+el(id+'parts').value,given:+el(id+'given').value,locked:el(id+'lock').checked};
 }));
}
const jumpRanges={'10':[0,10,1],'20':[0,20,1],signed:[-10,10,1],'50':[0,50,5],'100':[0,100,10]};
function setJumpRange({min,max,by,start}){
 for(const [key,value] of Object.entries({min,max,by,start}))el('jump-'+key).value=value??'';
 el('jump-range').value=Object.keys(jumpRanges).find(key=>jumpRanges[key].join() === [min,max,by].join())||'';
}
function pickJumpRange(key){
 if(!key)return;
 const [min,max,by]=jumpRanges[key];
 setJumpRange({min,max,by,start:null});showDraft();
}
function readLine(){
 const get=key=>{
  const value=el('jump-'+key).value.trim().replace(/^−/,'-');
  if(key==='start'&&value==='')return null;
  if(!/^-?\d{1,4}$/.test(value))throw Error('Use integers for both endpoints and a positive step.');
  return Number(value);
 };
 return JumpLine.config({min:get('min'),max:get('max'),by:get('by'),start:get('start')});
}
let desk,editBase,editIndex,editKind,pairs=[],rowResult=null;
let deskInitial='',deskBack,deskTemplate,deskStaged,deskCard,deskPreparing=false,deskLastField=null;
function editRow(i,blank=false){
 if(!blank&&(!current||current.number>1))return;
 const setup=blank?sheets.generate({...sheets.base(el('skill').value),title:'Math practice',count:1,support:'plain'}):current.s;
 desk=createProblemDesk(sheets,setup,blank);
 editBase=desk.start;deskBack=editBase.count-1;deskStaged=false;
 deskConfirm(false);
 toggleDeskPreview(false);
 loadProblem(i,blank);
}
function loadProblem(i,blank=false,similar=false){
 deskTemplate=similar?desk.similar(editBase,deskBack):null;
 el('desk-origin').hidden=!similar;
 el('desk-origin').textContent=similar?'After problem '+(deskBack+1)+'. Write any custom steps and hints again.':'';
 deskPreparing=true;deskInitial='';deskLastField=null;
 editIndex=i;
 const token=blank?null:editBase.items[i],meta=token?.[4]||deskTemplate?.meta,add=i<0;
 const prior=add?editBase.items.at(-1)[4]:null;
 const previous=prior?.id;
 const kind=blank?'written':['own','written'].includes(meta?.id||previous)?meta?.id||previous:'skill';
 el('editor-title').textContent=blank?'Start a new worksheet':add?'Add a problem':'Edit problem '+(i+1);
 el('desk-key').open=false;
 el('row-skill').value=kind==='skill'&&(meta||prior)?(meta||prior).id:editBase.skill;
 el('row-style').value=String(token?.[2]??deskTemplate?.style??0);
 el('row-limits').checked=true;
 el('row-hold').disabled=false;el('row-hold').checked=token?.[3]??deskTemplate?.hold??true;
 const custom=Array.isArray(meta?.prompts);
 el('prompt-type').dataset.previous='';
 el('prompt-type').value=custom?'custom':meta?.prompts||'';
 el('row-prompts').open=Boolean(meta?.prompts);
 for(const j of [1,2]){
  const entry=custom?meta.prompts[j-1]:null;
  fillStep(j,entry);
 }
 el('row-tip').value=meta?.tip||'';el('row-mat').value=meta?.mat||'auto';
 el('digit-start').value=meta?.digits?.mode||'aligned';
 el('digit-width').value=String(meta?.digits?.width||0);
 el('block-start').value=meta?.blockStart??'';
 el('counter-groups').value=String(meta?.counterGroups??3);
 el('counter-stock').value=meta?.counterStock??'';
 el('row-step').value=meta?.step||'';
 el('row-hide').checked=!!meta?.hideHelp;
 const section=meta?.section||(add&&!blank&&!similar?editBase.items.at(-1)[4].section:null);
 el('row-space').value=meta?.room?.kind||'default';
 el('row-work-rows').value=String(meta?.room?.rows||editBase.workRows||4);
 el('row-room').open=!!meta?.room;
 el('row-section').open=!!(section||meta?.pageBefore);
 el('row-section-title').value=section?.title||'';
 el('row-section-directions').value=section?.directions||'';
 el('row-page').checked=!!meta?.pageBefore;
 el('row-page').disabled=blank||i===0&&!meta?.pageBefore;
 el('row-help').open=Boolean(meta?.step||meta?.tip||meta&&meta.mat!=='auto');
 const c=deskCard=add||blank?null:sheets.plan(editBase).cards[i];
 if(c?.baseCue&&meta?.tip===c.baseCue)el('row-tip').value=c.cue;
 setStrips(meta?.strips||c?.strips||stripSets.fourths);
 setJumpRange(meta?.jumps||c?.jumps||{min:0,max:20,by:1,start:null});
 const fact=c?.id==='own'?c:null;
 const empty=deskTemplate?.op;
 el('fact-a').value=empty?'':fact?.a??8;el('fact-b').value=empty?'':fact?.b??5;
 el('fact-op').value=deskTemplate?.op||fact?.proof.split(' ')[1]||'+';
 el('blank').value=deskTemplate?.op?String(deskTemplate.find):fact?.math.startsWith('□')?'0':fact&&fact.math.split(' ')[2]==='□'?'1':'2';
 el('fact-story').value=fact?.custom?fact.q:'';
 el('fact-unit').value=meta?.unit||'';
 el('written-q').value=meta?.question||'';el('written-a').value=meta?.answer||'';
 el('written-reason').value=meta?.reason||'';
 answerEditor.load(meta);
 el('row-count').value=String(meta?.choiceCount??'');
 el('written-mode').value=meta?.options?(meta.multiple?'many':'one'):'text';
 el('written-count').value=String(meta?.options?.length||3);
 for(const [j,letter] of [...'ABCD'].entries()){
  const key=el('correct-'+letter);
  key.checked=false;
  key.type=meta?.multiple?'checkbox':'radio';
  key.checked=!!meta?.correct?.includes(j);el('option-'+letter).value=meta?.options?.[j]||'';
 }
 choiceFields(false);
 el('reading').value=meta?.reading||'';el('row-reading').open=Boolean(meta?.reading);
 editKind=kind;
 chooseRange(meta?.level??prior?.level??editBase.level,kind==='skill'?token:null);
 chooseType(kind);
 // Preserve a row that was only visited. Form defaults (including the
 // authored marker) must not lock generated items on a later rebuild.
 if(token)deskInitial=JSON.stringify(rowToken());
 deskPreparing=false;
 showDraft();
 const dialog=el('problem-dialog');
 if(!dialog.open)dialog.showModal();
 dialog.scrollTop=el('desk-fields').scrollTop=el('desk-preview').scrollTop=0;
 const field=el('desk-fields').offsetWidth?el('type-'+kind):el('desk-preview');
 field.focus({preventScroll:true});
}
function choiceFields(changed){
 const mode=el('written-mode').value,count=+el('written-count').value;
 el('written-entry').hidden=mode!=='text';el('written-picks').hidden=mode==='text';
 const picked=[...'ABCD'].filter(letter=>el('correct-'+letter).checked);
 if(changed&&mode!=='text'&&el('written-a').value.trim()&&[...'ABCD'].every(l=>!el('option-'+l).value)){
  el('option-A').value=el('written-a').value.trim();picked.push('A');
 }
 for(const [j,letter] of [...'ABCD'].entries()){
  const key=el('correct-'+letter);
  key.closest('div').hidden=j>=count;
  // Switching a second checked box to radio would clear the first one.
  key.checked=false;
  key.type=mode==='many'?'checkbox':'radio';
  key.checked=j<count&&(mode==='many'?picked.includes(letter):picked[0]===letter);
 }
 if(changed)showDraft();
}
function stepOptions(j){
 const format=el('prompt-format-'+j).value;
 if(format==='text')return null;
 return format==='custom'?el('prompt-list-'+j).value.split(/\r?\n/).map(s=>s.trim()).filter(Boolean):DecisionSteps.presets[format];
}
function refreshStep(j){
 const options=stepOptions(j),format=el('prompt-format-'+j).value;
 el('prompt-list-box-'+j).hidden=format!=='custom';
 el('prompt-typed-'+j).hidden=!!options;el('prompt-choice-'+j).hidden=!options;
 if(!options)return;
 const key=el('prompt-expected-'+j),prior=key.value;
 if(key.dataset.values!==JSON.stringify(options)){
  key.dataset.values=JSON.stringify(options);key.replaceChildren();
  option(key,'Teacher review','');options.forEach(s=>option(key,s,s));
  if(options.includes(prior))key.value=prior;
 }
}
function changeStepFormat(j){
 const input=el('prompt-format-'+j),list=el('prompt-list-'+j),presets=DecisionSteps.presets;
 const old=input.dataset.format;
 if(input.value==='custom'&&!list.value&&presets[old])list.value=presets[old].join('\n');
 const previous=old==='text'?el('prompt-key-'+j).value:el('prompt-expected-'+j).value;
 input.dataset.format=input.value;
 refreshStep(j);
 if(stepOptions(j)?.includes(previous))el('prompt-expected-'+j).value=previous;
 showDraft();
}
function fillStep(j,p){
 const choices=p?.options,answer=p?.answer||'',input=el('prompt-format-'+j);
 const preset=Object.keys(DecisionSteps.presets).find(k=>JSON.stringify(DecisionSteps.presets[k])===JSON.stringify(choices));
 input.value=choices?preset||'custom':'text';input.dataset.format=input.value;
 el('prompt-q-'+j).value=p?.q||'';
 el('prompt-key-'+j).value=choices?'':answer;
 el('prompt-list-'+j).value=choices&&!preset?choices.join('\n'):'';
 refreshStep(j);el('prompt-expected-'+j).value=choices?answer:'';
}
function writtenStep(j){
 refreshStep(j);
 const q=el('prompt-q-'+j).value.trim(),options=stepOptions(j);
 return options?{q,options,answer:el('prompt-expected-'+j).value}:{q,answer:el('prompt-key-'+j).value.trim()};
}
function promptFields(changed){
 const selector=el('prompt-type'),studio=editKind==='skill',hold=el('row-hold');
 el('prompt-skill').disabled=!studio;
 el('prompt-decision').disabled=!studio;
 if(!studio&&['skill','decision'].includes(selector.value))selector.value='';
 el('prompt-decision-note').hidden=selector.value!=='decision';
 const custom=selector.value==='custom';
 el('prompt-custom').hidden=!custom;el('prompt-lock').hidden=!studio;
 if(studio&&(custom||answerEditor.active())&&!hold.disabled){
  hold.dataset.prior=String(hold.checked);hold.checked=true;hold.disabled=true;
 }else if((!studio||!custom&&!answerEditor.active())&&hold.disabled){
  hold.checked=hold.dataset.prior==='true';hold.disabled=false;
 }
 if(changed&&studio&&custom&&[1,2].every(j=>!el('prompt-q-'+j).value&&!el('prompt-key-'+j).value)){
  const card={id:el('row-skill').value,a:+el('row-a').value,b:+el('row-b').value};
  const steps=SheetMath.wide.ids.includes(card.id)&&!SheetMath.wide.valid(card.id,[card.a,card.b])?[]:selector.dataset.previous==='decision'?DecisionSteps.make(card):SheetMath.prompts(card);
  for(const j of [1,2])fillStep(j,steps[j-1]);
 }
 selector.dataset.previous=selector.value;
 if(changed)showDraft();
}
function chooseType(kind){
 if(editKind!==kind)el('reading').value='';
 el('row-reading').hidden=kind==='skill';
 el('number-picks').hidden=kind==='written';
 editKind=kind;
 promptFields(false);
 for(const type of ['skill','own','written']){
  el('pick-'+type).hidden=type!==kind;el('type-'+type).setAttribute('aria-pressed',String(kind===type));
 }
 el('mat-skill').disabled=kind!=='skill';
 if(kind!=='skill'&&el('row-mat').value==='skill')el('row-mat').value='auto';
 showDraft();
}
function chooseRange(level=1,token=null){
 const id=el('row-skill').value;
 el('row-level').replaceChildren();
 SheetMath.ranges[id].forEach((label,i)=>option(el('row-level'),label,i));
 el('row-level').value=String(level);
 el('left-label').textContent=operandNames[id][0];el('right-label').textContent=operandNames[id][1];
 pickValues(token);
}
function rowBounds(){
 const m=editBase.items[editIndex]?.[4]||deskTemplate?.meta;
 const id=el('row-skill').value,level=+el('row-level').value;
 if(!m?.bounds||m.id!==id||m.level!==level){
  el('row-limits-label').hidden=true;
  return;
 }
 const summary=sheets.lessons.describe(id,level,m.bounds,[...operandNames[id],'Answer']);
 el('row-limits-text').textContent=summary;el('row-limits-label').hidden=!summary;
 if(!summary||el('row-limits').checked)return m.bounds;
}
function pickValues(token){
 const id=el('row-skill').value;
 const bounds=rowBounds();
 pairs=sheets.available(editBase,id,+el('row-level').value,bounds);
 const wide=SheetMath.wide.ids.includes(id);
 WideEntry.fields('row-a','row-b',wide);
 el('wide-picker').hidden=!wide;
 if(wide){
  const prior=document.activeElement===el('row-limits')&&WideEntry.read('row-a','row-b');
  const pair=token||prior||desk.nextPair(editBase,editIndex,id,pairs,SheetMath,deskTemplate?.meta.id===id?editBase.items[deskBack]:null);
  setWidePair(pair);
  el('wide-fresh').disabled=!pairs.length;
  return;
 }
 if(!token&&document.activeElement===el('row-limits')&&el('row-a').value&&el('row-b').value)
  token=pairs.find(([a,b])=>a===+el('row-a').value&&b===+el('row-b').value);
 if(token&&!pairs.some(t=>t[0]===token[0]&&t[1]===token[1]))pairs=[token,...pairs];
 const left=el('row-a');left.replaceChildren();
 for(const a of [...new Set(pairs.map(pair=>pair[0]))].sort((a,b)=>a-b))option(left,a,a);
 const pair=token||desk.nextPair(editBase,editIndex,id,pairs,SheetMath,deskTemplate?.meta.id===id?editBase.items[deskBack]:null);
 left.value=pair?String(pair[0]):'';left.disabled=left.length<2;
 chooseRight(pair?.[1]);
}
function setWidePair(pair){
 el('row-a').value=Number.isInteger(pair?.[0])?pair[0]:'';
 el('row-b').value=Number.isInteger(pair?.[1])?pair[1]:'';
 showDraft();
}
function rotateWidePair(){
 const [a,b]=WideEntry.read('row-a','row-b');
 const i=pairs.findIndex(p=>p[0]===a&&p[1]===b);
 if(pairs.length)setWidePair(pairs[(i+1)%pairs.length]);
}
function chooseRight(number=+el('row-b').value){
 const a=+el('row-a').value,right=el('row-b');right.replaceChildren();
 const values=pairs.filter(pair=>pair[0]===a).map(p=>p[1]).sort((a,b)=>a-b);
 for(const b of values)option(right,b,b);
 if(values.includes(number))right.value=String(number);
 right.disabled=right.length<2;
 showDraft();
}
function rowToken(){
 return answerEditor.attach(questionToken());
}
function questionToken(){
 const lineText=id=>el(id).value.trim().replace(/\s*\n\s*/g,' ');
 const common={tip:el('row-tip').value.trim(),mat:el('row-mat').value,authored:true};
 if(editIndex>=0&&editBase.items[editIndex]?.[4].demo)common.demo=editBase.items[editIndex][4].demo;
 const title=lineText('row-section-title'),directions=lineText('row-section-directions');
 if(title||directions)common.section={title,directions};
 const room=el('row-space').value;
 el('row-work-size').hidden=['default','none'].includes(room);
 if(room!=='default')common.room=WritingSpace.config(room,+el('row-work-rows').value);
 if(el('row-page').checked)common.pageBefore=true;
 if(el('row-hide').checked)common.hideHelp=true;
 if(common.mat==='digits')common.digits={mode:el('digit-start').value,width:+el('digit-width').value};
 if(common.mat==='strips'&&editKind!=='skill')common.strips=readStrips();
 if(common.mat==='jumps'&&editKind!=='skill')common.jumps=readLine();
 if(common.mat==='blocks'&&editKind!=='skill'){
  const start=el('block-start').value.trim();
  if(start){
   if(!/^\d{1,2}$/.test(start))throw Error('Enter a whole number from 0 to 99.');
   common.blockStart=Number(start);
  }
 }
 if(common.mat==='counters'&&editKind!=='skill'){
  common.counterGroups=+el('counter-groups').value;
  const total=el('counter-stock').value.trim();
  if(total){
   if(!/^\d+$/.test(total))throw Error('Use a whole number for the counter total.');
   common.counterStock=Number(total);
  }
 }
 const mode=el('prompt-type').value;
 if(mode==='custom'){
  common.prompts=[1,2].map(writtenStep);
  if(!common.prompts[1].q&&!common.prompts[1].answer&&!common.prompts[1].options)common.prompts.pop();
 }else if(mode)common.prompts=mode;
 if(el('row-step').value)common.step=el('row-step').value;
 if(editKind!=='written'&&el('row-count').value!=='')common.choiceCount=+el('row-count').value;
 if(editKind==='skill'){
  if(deskCard?.baseCue&&common.tip===deskCard.cue)common.tip=deskCard.baseCue;
  const id=el('row-skill').value;
  if(SheetMath.wide.ids.includes(id)){
   const message=WideEntry.message(id,WideEntry.read('row-a','row-b'),+el('row-level').value);
   if(message)throw Error(message);
  }
  if(!el('row-a').value||!el('row-b').value)throw Error('No unused facts fit here. Widen the range or change the skill or example.');
  const bounds=rowBounds();
  if(bounds)common.bounds=bounds;
  return [+el('row-a').value,+el('row-b').value,+el('row-style').value,el('row-hold').checked,
   {...common,id:el('row-skill').value,level:+el('row-level').value}];
 }
 common.reading=lineText('reading');
 if(editKind==='written'&&el('written-mode').value!=='text'){
  const letters=[...'ABCD'].slice(0,+el('written-count').value);
  common.options=letters.map(l=>el('option-'+l).value.trim());
  common.multiple=el('written-mode').value==='many';
  common.correct=letters.flatMap((l,i)=>el('correct-'+l).checked?[i]:[]);
 }
 if(editKind==='written')return [0,0,0,true,{...common,id:'written',question:lineText('written-q'),
  answer:el('written-a').value,reason:lineText('written-reason')}];
 const a=SheetMath.wide.ungroup(el('fact-a').value.trim()),b=SheetMath.wide.ungroup(el('fact-b').value.trim()),op=el('fact-op').value;
 if(!/^\d{1,4}$/.test(a)||!/^\d{1,4}$/.test(b))throw Error('Enter both whole numbers, from 0 to 9999.');
 const fact=sheets.ownFact(a+op+b,'Equation'),blank=+el('blank').value;
 let line=blank===2?fact.math:(blank===0?'□':a)+' '+op+' '+(blank===1?'□':b)+' = '+fact.n;
 const story=lineText('fact-story');
 if(story)line+=' | '+story;
 return [0,0,0,true,{...common,id:'own',line,unit:el('fact-unit').value.trim()}];
}
function showDraft(){
 if(deskPreparing)return;
 const custom=editKind!=='skill',canCount=custom||sheets.counterSkills.includes(el('row-skill').value);
 const canAlign=custom?editKind!=='written'&&['+','−'].includes(el('fact-op').value):sheets.digitSkills.includes(el('row-skill').value);
 el('mat-digits').disabled=!canAlign;
 if(!canAlign&&el('row-mat').value==='digits')el('row-mat').value='auto';
 el('row-digits').hidden=el('row-mat').value!=='digits';
 const canStrip=custom||sheets.stripSkills.includes(el('row-skill').value);
 el('mat-strips').disabled=!canStrip;
 if(!canStrip&&el('row-mat').value==='strips')el('row-mat').value='auto';
 el('row-strips').hidden=el('row-mat').value!=='strips';
 el('custom-strips').hidden=!custom;el('auto-strips').hidden=custom;
 el('row-count').querySelector('[value="4"]').disabled=!custom&&el('row-skill').value==='compareHalf';
 if(el('row-count').selectedOptions[0]?.disabled)el('row-count').value='3';
 const canJump=custom||sheets.jumpSkills.includes(el('row-skill').value);
 el('mat-jumps').disabled=!canJump;
 if(!canJump&&el('row-mat').value==='jumps')el('row-mat').value='auto';
 el('row-jumps').hidden=el('row-mat').value!=='jumps';
 el('custom-jumps').hidden=!custom;el('auto-jumps').hidden=custom;
 const canBuild=custom||sheets.blockSkills.includes(el('row-skill').value);
 el('mat-blocks').disabled=!canBuild;
 if(!canBuild&&el('row-mat').value==='blocks')el('row-mat').value='auto';
 el('row-blocks').hidden=el('row-mat').value!=='blocks';el('custom-blocks').hidden=!custom;
 el('mat-counters').disabled=!canCount;
 if(!canCount&&el('row-mat').value==='counters')el('row-mat').value='auto';
 el('counter-settings').hidden=el('row-mat').value!=='counters';
 el('custom-counters').hidden=!custom;el('auto-counters').hidden=custom;
 const i=deskIndex();
 try{
  const next=desk.preview(editBase,editIndex,rowToken(),deskInitial,i);
  const plan=sheets.plan(next),c=plan.cards[i];
  answerEditor.preview(c);
  const text=desk.summary(plan,i,SheetView,DigitalSheet);
  el('reading').placeholder=DigitalSheet.words(c.q);
  el('draft-section').textContent=c.section?[c.section.title,c.section.directions].filter(Boolean).join(' · '):'';
  // Use the print card itself. Keep its response fields out of the tab
  // order and its radio groups separate from the worksheet behind us.
  const page=el('draft-mat'),s=plan.s;
  page.className='ws-copy ws-'+s.size+' ws-'+s.columns+' ws-'+s.space+' ws-'+s.font;
  setSafeDom(page,SheetView.card(c,i,plan,false,true,false,{preview:true}));
  for(const input of page.querySelectorAll('input,textarea')){
   input.disabled=true;input.removeAttribute('name');
  }
  for(const [id,selector] of Object.entries({q:'.ws-q,.ws-stack',tip:'.ws-hint',prompts:'.ws-prompts',options:'.ws-pick'})){
   const node=page.querySelector(selector);if(node)node.id='draft-'+id;
  }
  el('draft-room').textContent=text.area;
  const repeats=desk.repeats(plan,i);
  el('desk-repeat').textContent=repeats.length?'Also in '+(repeats.length===1?'problem ':'problems ')+repeats.join(', ')+'. Keep it for review or change the question.':'';
  el('draft-reading').textContent='Read aloud · '+text.reading;
  el('draft-support').textContent=text.access;
  el('draft-answer').textContent='Answer · '+SheetView.keyAnswer(c)+(SheetView.counterKey(c)?' · '+SheetView.counterKey(c):'')+
   (c.prompts||[]).map((p,j)=>'\nStep '+(j+1)+' · '+(p.answer||'Teacher review')).join('');
  el('draft-method').textContent=[c.proof,c.method].filter(Boolean).join(' · ');
  el('draft-error').textContent='';rowResult=next;
  deskNav(plan);
 }catch(e){
  rowResult=null;
  if(el('draft-error').textContent!==e.message)el('draft-error').textContent=e.message;
  deskNav(null);
 }
 el('draft').hidden=!rowResult;el('desk-empty').hidden=!!rowResult;
 el('apply-row').disabled=!rowResult;
}
function deskIndex(){return editIndex>=0?editIndex:deskTemplate?deskBack+1:editBase.count}
function deskNav(plan){
 const i=deskIndex(),items=plan?.cards||sheets.plan(editBase).cards;
 if(!plan&&editIndex<0)items.splice(i,0,{q:'Incomplete'});
 const updated=desk.changes(rowResult||editBase).map(j=>!plan&&editIndex<0&&j>=i?j+1:j);
 const select=el('desk-go');
 select.replaceChildren();
 for(let j=0;j<Math.max(i+1,items.length);j++){
  const label=j===i&&!rowResult?'Incomplete':items[j].q;
  option(select,(j+1)+' · '+label+(updated.includes(j)?' · Edited':''),j);
 }
 select.value=String(i);
 select.disabled=!rowResult||items.length<2;
 el('desk-prev').disabled=!rowResult||i===0;
 el('desk-next').disabled=!rowResult||i+1>=items.length;
 el('desk-add').disabled=!rowResult||items.length>=24;
 const remove=editIndex<0||desk.added(editBase,i)&&editBase.count>1;
 el('desk-reset').disabled=!remove&&(desk.blank&&editBase.count===1||!!rowResult&&!updated.includes(i));
 el('desk-reset').textContent=editIndex<0?'Skip new':remove?'Remove new':'Reset';
 el('desk-reset').title=remove?'Drop this added problem':'Restore this problem as it was when you opened the editor';
 el('apply-row').textContent=desk.blank?'Create worksheet':updated.length>1?'Save '+updated.length+' changes':
  editIndex<0?'Add to sheet':updated.length&&!updated.includes(i)?'Save changes':'Save problem';
 const status='Problem '+(i+1)+' of '+select.length+(updated.length?' · '+updated.length+' changed':'');
 if(el('desk-state').textContent!==status)el('desk-state').textContent=status;
}
function visitDesk(index){
 const origin=deskIndex();
 showDraft();
 if(!rowResult||index===origin||index>=rowResult.count||index===-1&&rowResult.count>=24)return;
 if(index===-1){
  deskBack=origin;toggleDeskPreview(false);
 }
 editBase=rowResult;deskStaged=desk.changes(editBase).length>0;
 loadProblem(index,false,index===-1);
}
function resetDesk(){
 const {sheet,index}=desk.reset(editBase,editIndex,deskBack);
 editBase=sheet;
 loadProblem(index);
}
function toggleDeskPreview(force){
 const preview=el('problem-dialog').classList.toggle('show-preview',force??!el('problem-dialog').classList.contains('show-preview'));
 const button=el('desk-view');
 button.setAttribute('aria-expanded',String(preview));
 button.textContent=preview?'Edit fields':'Preview';
 if(!el('problem-dialog').open)return;
 if(preview){
  el('desk-preview').scrollTop=0;el('desk-preview').focus();
 }else (deskLastField?.offsetWidth?deskLastField:el('type-'+editKind)).focus();
}
function deskConfirm(asking){
 // While a decision is pending, keyboard navigation stays on the two
 // possible actions. Escape from this prompt always keeps the draft.
 for(const node of el('problem-dialog').children)if(node!==el('desk-confirm'))node.inert=asking;
 el('desk-confirm').hidden=!asking;el('desk-actions').hidden=asking;
}
function cancelDesk(){
 if(!el('desk-confirm').hidden){resumeDesk();return}
 const total=desk.changes(rowResult||editBase).length;
 if(total<2&&(!deskStaged||!total)){el('problem-dialog').close();return}
 deskConfirm(true);
 el('desk-resume').focus();
}
function resumeDesk(){
 deskConfirm(false);
 (el('apply-row').disabled?el('desk-reset'):el('apply-row')).focus();
}
function applyRow(){
 showDraft();if(!rowResult)return;
 const i=deskIndex();
 el('problem-dialog').close();
 if(desk.changes(rowResult).length)commitSheet(desk.finish(rowResult),i);
}
let ordering=null,dragRow=null;
function arrangeRows(){
 if(!current||current.number>1)return;
 ordering=sheets.editable(current.s);dragRow=null;drawOrder();
 el('order-dialog').showModal();el('order-dialog').querySelector('.dialog-body').scrollTop=0;
}
function drawOrder(){
 const list=el('order-list');list.replaceChildren();
 const {cards}=sheets.plan(ordering);
 cards.forEach((c,i)=>{
  const li=document.createElement('li');li.dataset.i=i;li.draggable=true;
  const q=document.createElement('div');q.textContent=(c.demo?'With example · ':'')+(c.section?c.section.title+' · ':'')+(i+1)+'. '+(c.step&&SheetView.stepLabel(c)!==c.section?.title?SheetView.stepLabel(c)+' · ':'')+c.q;li.append(q);
  const buttons=document.createElement('div');buttons.className='line';
  for(const [action,label,disabled,to] of [['Move up','↑',i===0,i-1],['Move down','↓',i===cards.length-1,i+1],
   ['Duplicate','Copy',cards.length===24],['Remove','Remove',cards.length===1]]){
   const button=document.createElement('button');button.textContent=label;button.disabled=disabled;
   button.setAttribute('aria-label',action+' problem '+(i+1));
   button.onclick=()=>orderChange(to===undefined?action.toLowerCase():'move',i,to);
   buttons.append(button);
  }
  if(i||c.pageBefore){
   const label=document.createElement('label'),page=document.createElement('input');
   label.className='check';page.type='checkbox';page.checked=!!c.pageBefore;
   page.setAttribute('aria-label','New page before problem '+(i+1));
   page.onchange=()=>{
    const m=ordering.items[i][4];
    if(page.checked)m.pageBefore=true;
    else delete m.pageBefore;
    el('order-status').textContent=(page.checked?'Added':'Removed')+' page break before problem '+(i+1);
   };
   label.append(page,'New page');buttons.prepend(label);
  }
  li.append(buttons);list.append(li);
 });
 el('order-status').textContent=cards.length+' of 24 problems';
}
function orderChange(action,i,to){
 ordering=sheets.edit(ordering,action,i,to);drawOrder();
 const dest=action==='move'?to:Math.min(ordering.count-1,i+(action==='duplicate'?1:0));
 const row=el('order-list').children[dest];row.tabIndex=-1;row.focus();
 el('order-status').textContent+=' · '+(action==='move'?'Moved to '+(dest+1):action==='duplicate'?'Copied':'Removed');
}
function applyOrder(){
 el('order-dialog').close();commitSheet(ordering);
}
