// The work area supports reversible guided steps, interactive student-driven
// construction moves, and completion-problem fading.
let workspace=null;
function buildMoves(id,item){
 if(item&&item.visual&&item.visual[0]==='svg'){
  const steps=item.steps||[];
  const q=escAttr((item.q||'').replace(' = □',''));
  const frames=[{move:'Show first step',figure:picture({...item,moved:false}),status:'Start: '+(item.q||'')}];
  steps.forEach((st,i)=>{
   if(i<steps.length-1){
    const sTxt=escAttr(String(st.question||'').slice(0,74));
    const fig='<div class="pic"><svg class="ws-art" role="img" aria-label="Step '+(i+1)+' of '+steps.length+': '+sTxt+'" viewBox="0 0 360 112" xmlns="http://www.w3.org/2000/svg">'+
     '<rect x="8" y="8" width="344" height="96" rx="12" fill="#edf5ef" stroke="#146553" stroke-width="2"/>'+
     '<text x="24" y="32" font-family="system-ui,sans-serif" font-size="12" font-weight="700" fill="#146553">STEP '+(i+1)+' OF '+steps.length+'</text>'+
     '<text x="180" y="62" text-anchor="middle" font-family="Georgia,serif" font-size="20" font-weight="700" fill="#123e36">'+q+'</text>'+
     '<text x="180" y="88" text-anchor="middle" font-family="system-ui,sans-serif" font-size="13" fill="#163531">'+sTxt+'</text></svg></div>';
    frames.push({move:'Next step',figure:fig,status:'Step '+(i+1)+': '+st.question+' ('+st.answer+')'});
   }
  });
  frames.push({move:'Complete model',figure:'<div class="pic">'+item.visual[1]+'</div>',status:item.proof||('Answer: '+item.n)});
  return frames;
 }
 const [,a,b,take]=item.visual;
 const states=[];
 const add=(move,figure,status)=>states.push({move,figure,status});
 const tile=(style='')=>'<span class="cell">'+(style?'<i class="'+style+'"></i>':'')+'</span>';
 const group=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
 const pool=(n,type='sq')=>'<div class="pool">'+('<i class="'+type+'"></i>').repeat(n)+'</div>';
 const ten=(original,added)=>'<div class="frame">'+group(10,i=>tile(i<original?'dot':i<original+added?'sq':''))+'</div>';
 const each=(n,fn)=>{for(let i=0;i<=n;i++)fn(i)};
 const original=()=>picture(item);
 if(id==='parts'){
  each(a,i=>add('Move one aside',pool(a+b-i,'dot')+'<div class="tray">Moved aside'+pool(i)+'</div>',
   i+' moved aside · '+(a+b-i)+' still here'));
 }else if(id==='bridge'||id==='ten'){
  each(10-a,i=>add(id==='ten'?'Fill one space':'Move one into the frame',
   ten(a,i)+(id==='bridge'?pool(b-i):''),
   (a+i)+' inside · '+(10-a-i)+' spaces left · '+i+' added'+(id==='bridge'?' · '+(b-i)+' outside':'')));
 }else if(id==='teen'){
  each(b,i=>add('Count one more',ten(10,0)+pool(i)+'<div class="tray">Still to count'+pool(b-i,'dot')+'</div>',
   '10 + '+i+' = '+(10+i)+' · '+(b-i)+' still to count'));
 }else if(id==='back'){
  each(10+b-item.n,i=>add('Remove one',ten(10-Math.max(i-b,0),0)+pool(Math.max(b-i,0)),
   i+' removed · '+(10+b-i)+' left'+(i===b?' · At ten':'')));
 }else if(id==='line'){
  each(b,i=>add('Jump right',picture({visual:['line',a,i],moved:true}),
   i+' jumps from '+a+' · Now at '+(a+i)));
 }else if(id==='columns'){
  add('Combine ones',original(),'Keep the tens and ones in their own columns.');
  const ones=a%10+b%10;
  add('Combine tens',original().replace('</table>','<tr><td>?</td><td>'+ones+'</td></tr></table>'),
   a%10+' + '+b%10+' = '+ones+' ones');
  add('',picture({...item,moved:true}),Math.floor(a/10)+' + '+Math.floor(b/10)+' = '+Math.floor(item.n/10)+' tens · '+ones+' ones');
 }else if(id==='trade'||id==='unbundle'){
  const opening=id==='unbundle',t=a+(opening?-1:1),loose=b+(opening?10:-10);
  add(opening?'Open a ten':'Bundle ten ones',original(),a+' tens · '+b+' ones');
  const count=opening?a*10+b-item.n:0;
  each(count,i=>add('Remove one',picture({visual:['trade',t,loose-i]}),
   t+' tens · '+(loose-i)+' ones'+(opening?' · '+i+' removed':'')));
 }else if(id==='story'||id==='box'){
  each(a,i=>add('Cover one',original()+'<div class="pool">'+group(a+b,j=>j<i?'<i class="covered"></i>':'<i class="dot"></i>')+'</div>',
   i+' of '+a+' covered · '+(a+b-i)+' still showing'));
 }else if(id==='tenths'){
  each(a,i=>add('Shade a tenth',picture({visual:['grid',i,10]}),
   i+' tenths · '+(i*10)+' of 100 squares'));
 }else if(id==='quarters'||id==='fraction'){
  each(take,i=>add('Select another row',picture({visual:['fraction',a,b,i]}).replace('<b>'+i+'/4</b>','<b>'+take+'/4</b>'),
   i+' rows selected · '+b+' in each · '+(i*b)+' selected'));
 }else if(id==='groups'){
  each(a,i=>add('Count another row','<div class="array" style="--cols:'+b+'">'+group(a*b,j=>tile(j<i*b?'sq':'dot'))+'</div>',
   i+' rows counted · '+b+' in each · '+(i*b)+' counted'));
 }else if(['share','half','factor'].includes(id)){
  each(b,i=>add('Deal one to each row',
   '<div class="array" style="--cols:'+b+'">'+group(a*b,j=>tile(j%b<i?'sq':''))+'</div>'+
   '<div class="tray">Left to share'+pool(a*(b-i),'dot')+'</div>',
   a+' rows · '+i+' in each · '+(a*(b-i))+' left to share'));
 }else throw Error('Unknown work area');
 return states;
}
function buildControlsFor(id){
 if(id==='line'||id==='signedOps')return {add:'Jump +1',sub:'Jump −1',goal:'Build the jumps from the starting number.'};
 if(id==='trade'||id==='regroupAdd'||id==='carryPlaces')return {add:'Next trade step',sub:'Undo step',goal:'Combine by place and regroup 10 for 1.'};
 if(id==='unbundle'||id==='regroupSubtract'||id==='tradePlaces'||id==='crossZeros')return {add:'Open / step +1',sub:'Undo step',goal:'Open 1 larger place and subtract cleanly.'};
 if(id==='tenths'||id==='decimalAdd'||id==='decimalSubtract')return {add:'Next place step',sub:'Undo step',goal:'Align decimal places and work step by step.'};
 if(['groups','quarters','fraction','fiveGroups','splitTimes','areaTwoDigit'].includes(id))return {add:'Add next part',sub:'Remove part',goal:'Build each partial group or area box.'};
 if(['share','half','factor','shareTens','shareTrade','shareRemainders','shareThreeDigit'].includes(id))return {add:'Share next step',sub:'Undo step',goal:'Deal equal shares place by place.'};
 if(['makeWhole','equivalent','compareHalf','equivalentScale','mixedImproper','fractionOps'].includes(id))return {add:'Next strip step',sub:'Undo step',goal:'Compare equal parts and lengths on the model.'};
 if(id==='columns'||id==='wideAdd'||id==='wideSubtract')return {add:'Next place',sub:'Undo place',goal:'Align every place value column.'};
 if(id==='linearEq'||id==='ratioRate')return {add:'Next step',sub:'Undo step',goal:'Keep both sides balanced step by step.'};
 return {add:'Move +1',sub:'Move −1',goal:'Build the model one move at a time.'};
}
function workbench(id,item,opts={}){
 const fade=Boolean(opts&&opts.completion);
 if(workspace?.item!==item||workspace?.fade!==fade){
  const states=buildMoves(id,item);
  const startPos=fade?Math.max(0,states.length-2):0;
  workspace={id,item,states,pos:startPos,fade,startPos,buildMode:fade,buildMsg:''};
 }
 const {pos,states,buildMode,buildMsg}=workspace;
 const ctrl=buildControlsFor(id);
 const badge=fade?'<div class="work-fade-badge">Completion step · Finish the last move</div>':'';
 const guidedRow='<div class="row"><button type="button" id="undo" data-act="wb-move" data-arg="-1" '+(pos<=workspace.startPos?'disabled':'')+'>Undo</button>'+
  '<button type="button" class="main" id="move" data-act="wb-move" data-arg="1">'+(pos===states.length-1?'Start over':states[pos].move)+'</button>'+
  '<button type="button" id="count" aria-expanded="false" aria-controls="objects-status" data-act="wb-count">Show counts</button>'+
  '<button type="button" id="wb-mode" data-act="wb-mode">'+(buildMode?'Guided stepping':'Build it myself')+'</button></div>';
 const buildRow=buildMode?'<div class="work-build" id="wb-build"><p class="muted">'+ctrl.goal+'</p><div class="row">'+
  '<button type="button" id="wb-sub" data-act="wb-step" data-arg="-1" '+(!pos?'disabled':'')+'>'+ctrl.sub+'</button>'+
  '<button type="button" class="main" id="wb-add" data-act="wb-step" data-arg="1" '+(pos>=states.length-1?'disabled':'')+'>'+ctrl.add+'</button>'+
  '<button type="button" id="wb-check" data-act="wb-check">Check my build</button>'+
  '<button type="button" id="wb-reset" data-act="wb-reset">Reset</button></div>'+
  '<p id="wb-msg" class="work-build-msg" role="status">'+buildMsg+'</p></div>':'';
 return '<div class="work">'+badge+'<div id="math-objects" aria-hidden="true">'+states[pos].figure+'</div>'+
  '<div role="status" aria-live="polite" aria-atomic="true" id="objects-status" class="quiet-count">'+describeMove()+'</div>'+
  guidedRow+buildRow+'</div>';
}
function describeMove(){
 const {pos,states}=workspace;
 if(!pos)return 'At the start. Show counts for the quantities in the picture.';
 return states[pos-1].move+'. '+(pos===states.length-1?'Last move. ':'')+'Show counts for the quantities in the picture.';
}
function paintWorkbench(){
 if(!workspace||!el('math-objects'))return;
 const {pos,states}=workspace,state=states[pos];
 setSafeDom(el('math-objects'),state.figure);
 const showing=el('count')&&el('count').getAttribute('aria-expanded')==='true';
 if(el('objects-status'))el('objects-status').textContent=showing?state.status:describeMove();
 if(el('move'))el('move').textContent=pos===states.length-1?'Start over':state.move;
 if(el('undo'))el('undo').disabled=pos<=workspace.startPos;
 if(el('wb-sub'))el('wb-sub').disabled=pos<=0;
 if(el('wb-add'))el('wb-add').disabled=pos>=states.length-1;
 if(el('wb-msg'))el('wb-msg').textContent=workspace.buildMsg||'';
}
function toggleCount(){
 const showing=!el('objects-status').classList.toggle('quiet-count');
 el('count').textContent=showing?'Hide counts':'Show counts';
 el('count').setAttribute('aria-expanded',String(showing));
 el('objects-status').textContent=showing?workspace.states[workspace.pos].status:describeMove();
 if(showing&&typeof countSupport==='function')countSupport();
}
function moveObject(delta){
 const {pos,states}=workspace;
 workspace.pos=delta<0?Math.max(workspace.startPos,pos+delta):(pos+delta)%states.length;
 workspace.buildMsg='';
 paintWorkbench();
 if(workspace.pos===workspace.startPos&&document.activeElement===el('undo'))el('move')?.focus();
}
function stepBuild(delta){
 if(!workspace)return;
 const next=Math.max(0,Math.min(workspace.states.length-1,workspace.pos+delta));
 workspace.pos=next;
 workspace.buildMsg=next===workspace.states.length-1?'Model complete. Select Check my build or type your answer.':'Move '+next+' of '+(workspace.states.length-1)+'.';
 paintWorkbench();
}
function checkBuild(){
 if(!workspace)return;
 const last=workspace.states.length-1;
 if(workspace.pos===last){
  workspace.buildMsg='Your model matches the problem: '+workspace.states[last].status+'.';
 }else{
  const left=last-workspace.pos;
  workspace.buildMsg='Keep building: '+left+' more '+(left===1?'move':'moves')+' needed ('+workspace.states[workspace.pos].status+').';
 }
 paintWorkbench();
}
function resetBuild(){
 if(!workspace)return;
 workspace.pos=workspace.startPos;
 workspace.buildMsg='Reset to the starting position.';
 paintWorkbench();
}
function toggleBuildMode(){
 if(!workspace)return;
 workspace.buildMode=!workspace.buildMode;
 workspace.buildMsg='';
 const host=el('math-objects')?.closest('.work');
 if(host){const tmp=document.createElement('div');setSafeDom(tmp,workbench(workspace.id,workspace.item,{completion:workspace.fade}));if(tmp.firstElementChild)host.replaceWith(tmp.firstElementChild);}
}
if(typeof registerActions==='function'){
 registerActions({
  'wb-move':(_,arg)=>moveObject(Number(arg)),
  'wb-count':()=>toggleCount(),
  'wb-step':(_,arg)=>stepBuild(Number(arg)),
  'wb-check':()=>checkBuild(),
  'wb-reset':()=>resetBuild(),
  'wb-mode':()=>toggleBuildMode()
 });
}
