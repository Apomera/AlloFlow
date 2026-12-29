// The work area is visible only in guided practice or after a request for support.
// A single reversible action per step works with keyboard, touch and switch input.
let workspace=null;
function buildMoves(id,item){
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
function workbench(id,item){
 if(workspace?.item!==item)workspace={item,states:buildMoves(id,item),pos:0};
 const {pos,states}=workspace;
 return '<div class="work"><div id="math-objects" aria-hidden="true">'+states[pos].figure+'</div>'+
  '<div role="status" aria-live="polite" aria-atomic="true" id="objects-status" class="quiet-count">'+describeMove()+'</div>'+
  '<div class="row"><button id="undo" onclick="moveObject(-1)" '+(!pos?'disabled':'')+'>Undo</button>'+
  '<button class="main" id="move" onclick="moveObject(1)">'+(pos===states.length-1?'Start over':states[pos].move)+'</button>'+
  '<button id="count" aria-expanded="false" aria-controls="objects-status" onclick="toggleCount()">Show counts</button></div></div>';
}
function describeMove(){
 const {pos,states}=workspace;
 if(!pos)return 'At the start. Show counts for the quantities in the picture.';
 return states[pos-1].move+'. '+(pos===states.length-1?'Last move. ':'')+'Show counts for the quantities in the picture.';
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
 workspace.pos=Math.max(0,(pos+delta)%states.length);
 const state=states[workspace.pos];
 setSafeDom(el('math-objects'),state.figure);
 el('objects-status').textContent=el('count').getAttribute('aria-expanded')==='true'?state.status:describeMove();
 el('move').textContent=workspace.pos===states.length-1?'Start over':state.move;
 if(!workspace.pos&&document.activeElement===el('undo'))el('move').focus();
 el('undo').disabled=!workspace.pos;
}
