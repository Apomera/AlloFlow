// A sequence of math pictures just for direct teaching. No part of a
// teacher key, return or data file is embedded in the markup. Stages are the
// starting quantities, the two answered steps, and the checked solution.
const ClassVisual=(()=>{
 const chunks=typeof module==='object'&&module.exports?require('./group_tasks.js'):GroupTasks;
 const groupArt=typeof module==='object'&&module.exports?require('./group_art.js'):GroupArt;
 const unknowns=typeof module==='object'&&module.exports?require('./missing_amounts.js'):MissingAmounts;
 const paired=typeof module==='object'&&module.exports?require('./paired_rows.js'):PairedRows;
 const columns=typeof module==='object'&&module.exports?require('./column_tasks.js'):ColumnTasks;
 const ink='#184b44',rust='#914113',pale='#e5f3ee',gold='#ffe2a4',white='#fff';
 const count=(n,unit)=>n+' '+unit+(n===1?'':'s');
 const rect=(x,y,w,h,fill=white,stroke=ink,rx=0,sw=1.7)=>
  '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+fill+'" stroke="'+stroke+'" rx="'+rx+'" stroke-width="'+sw+'"/>';
 const dot=(x,y,r,fill=ink)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'" stroke="'+ink+'" stroke-width="1.4"/>';
 const line=(x,y,a,b,color=ink,sw=2)=>'<path d="M'+x+' '+y+'L'+a+' '+b+'" stroke="'+color+'" stroke-width="'+sw+'"/>';
 const label=(x,y,t,size=20,fill=ink)=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'" font-weight="650" fill="'+fill+'" text-anchor="middle">'+t+'</text>';
 const cross=(x,y,r)=>line(x-r,y-r,x+r,y+r,rust,3)+line(x+r,y-r,x-r,y+r,rust,3);
 const svg=(body,alt,h=206)=>'<svg role="img" aria-label="'+alt+'" viewBox="0 0 360 '+h+'" xmlns="http://www.w3.org/2000/svg">'+body+'</svg>';

 function blocks(id,a,b,step){
  const final=step===3;
  let tens=Math.floor(a/10),ones=a%10,opened=false,bundled=false,added=0,removed=0;
  let title='Start';
  if(step){
   if(columns.ids.includes(id)){
    const rows=columns.steps({id,a,b,n:id==='regroupAdd'?a+b:a-b});
    const target=rows[Math.min(step,rows.length-1)];
    [title,tens,ones]=target;
    if(id==='regroupAdd'){
     added=step===1?b%10:0;bundled=step===2;
    }else{
     opened=id==='regroupSubtract'&&step<3;
     if(step===(opened?2:1)){removed=b%10;ones+=removed}
    }
   }else if(id==='unbundle'){
    tens--;ones+=10;opened=true;title='Open one ten';
    if(final){removed=b;title='Take away '+b}
   }else if(id==='trade'){
    if(step===1){added=b;ones+=b;title='Add '+count(b,'one')}
    else{tens++;ones+=b-10;bundled=true;title='Bundle ten ones'}
   }else if(id==='columns'){
    ones+=b%10;added=b%10;title='Add the ones';
    if(step>=2){tens+=Math.floor(b/10);title='Add the tens'}
   }else if(id==='bridge'){
    ones=step===1?10:step===2?0:a+b-10;
    tens=step===1?0:1;bundled=step>=2;added=step===1?10-a:ones;
    title=step===1?'Fill to ten':step===2?'Bundle ten ones':'Add the rest';
   }else if(id==='back'){
    ones=step===1?0:10;tens=step===1?1:0;
    opened=step>=2;title=step===1?'Stop at ten':'Open one ten';
    if(final){removed=b-(a-10);title='Take away '+removed+' more'}
   }else if(id==='teen'&&step>=2){ones=b;title='Add the extra ones';added=b}
  }
  let art=label(180,24,title,22)+rect(4,38,207,160,pale,ink,8)+rect(219,38,137,160,white,ink,8);
  const rodWidth=15,offset=108-((tens-1)*20+rodWidth+(tens>5?8:0))/2;
  for(let j=0;j<tens;j++){
   const x=offset+j*20+(j>=5?8:0),newRod=bundled&&j===tens-1;
   art+=rect(x,50,rodWidth,102,newRod?gold:white,newRod?rust:ink,1,2);
   for(let k=1;k<10;k++)art+=line(x,50+10.2*k,x+rodWidth,50+10.2*k,newRod?rust:ink,1.25);
   if(newRod)art+=line(x,158,x+rodWidth,158,rust,3);
  }
  for(let j=0;j<ones;j++){
   const x=231+(j%5)*23,y=51+Math.floor(j/5)*24+(j>=10?7:0);
   const out=j>=ones-removed,extra=j>=ones-(opened?10:added);
   art+=rect(x,y,18,18,out?white:extra?gold:ink,extra?rust:ink,1);
   if(out)art+=cross(x+9,y+9,7.5);
  }
  const showTens=id!=='unbundle'||step!==1;
  const aText=count(tens,'ten'),bText=count(ones-removed,'one');
  art+=label(108,185,showTens?aText:'Tens',21)+label(287,185,bText,21);
  const alt=title+'. '+(showTens?aText:Array(tens).fill('one rod').join(', '))+' and '+bText+(removed?' left. '+removed+' crossed out.':'.');
  return svg(art,alt);
 }
 function frames({id,a,b,n},step){
  const final=step===3,sub=id==='back'||id==='parts',two=id!=='ten'&&id!=='parts';
  const start=id==='ten'?b:a;
  let plus=0,minus=0,heading='Start with '+start;
  if(id==='ten'){
   heading=step===0?'A frame of ten':step===1?'Ten spaces':final?'Fill the frame':b+' filled';
   if(final)plus=n;
  }
  if(id==='parts'&&step>=2){minus=b;heading='Take away '+b}
  if(id==='teen'&&step>=2){plus=b;heading='Keep the ten'}
  if(id==='bridge'&&step){plus=step===1?10-a:b;heading=step===1?'Fill to ten':'Add the rest'}
  if(id==='back'&&step){minus=step===1?a-10:b;heading=step===1?'Stop at ten':'Take away the rest'}
  let art=label(180,27,heading,22);
  const unit=two?32:39,left=two?10:82.5;
  for(let j=0;j<(two?20:10);j++){
   const x=left+(j>=10?180:0)+j%5*unit,y=48+Math.floor(j%10/5)*unit;
   art+=rect(x,y,unit,unit)+(
    j<start-minus?dot(x+unit/2,y+unit/2,unit*.29):j<start?cross(x+unit/2,y+unit/2,unit*.29):
    j<start+plus?rect(x+unit*.25,y+unit*.25,unit*.5,unit*.5,gold,rust,2,2.5):'');
  }
  const change=minus?'Cross out '+minus:plus?'Add '+count(plus,'square'):'';
  if(change)art+=label(180,158,change,21,rust);
  return svg(art,(two?'Two ten-frames. ':'One ten-frame. ')+count(start,'dot')+' to start.'+(change?' '+change+'.':''),change?174:143);
 }
 function groups(c,step,countRows,stock){
  const {id,b}=c,final=step===3,take=id==='fraction'?b:['half','quarters','share','factor'].includes(id)?1:countRows;
  let per=0,filled=0,heading=stock==null?'Make equal groups':count(stock,'counter'),select=0;
  if(step){
   if(id==='groups'){
    per=b;filled=final?countRows:step;heading='Build '+count(filled,'row');
   }else if(id==='fraction'||final&&['share','half','quarters','factor'].includes(id)){
    per=stock/countRows;filled=countRows;
    select=step===1?1:take;heading='Count '+count(select,'row');
   }else if(id==='share'&&step===2){
    per=1;filled=countRows;heading=(stock-countRows)+' still to share';
   }
  }
  const row=Math.min(48,232/countRows),height=56+row*countRows;
  let art=label(180,25,heading,22);
  for(let j=0;j<countRows;j++){
   const y=39+j*row,selected=j<select,spacing=Math.min(280/per,row*.88);
   art+=label(21,y+row*.67,j+1,Math.min(row*.66,19));
   art+=rect(44,y,308,row-2,selected?gold:white,selected?rust:ink,4,selected?2.6:1.6);
   if(j>=filled)continue;
   for(let k=0;k<per;k++){
    const x=198+(k-(per-1)/2)*spacing,cy=y+row/2-1;
    art+=dot(x,cy,spacing*.34,select&&!selected?white:ink);
   }
  }
  const rows=count(countRows,'row'),used=count(filled,'row')+' with '+per+' in each.';
  const alt=(stock==null?'':count(stock,'counter')+'. ')+rows+'. '+(filled?used:'Rows are empty.')+
   (select?' Count '+count(select,'row')+'.':'')+(id==='share'&&step===2?' '+heading+'.':'');
  return svg(art,alt,height);
 }
 function lineJumps({a,b},step){
  const moves=step===3?b:step?1:0;
  const heading=step===2?count(b-1,'jump')+' left':step===3?count(b,'jump'):'Start at '+a;
  let art=label(180,24,heading,22)+line(15,88,345,88,ink,2.6);
  for(let i=0;i<=10;i++){
   const x=20+32*i;
   art+=line(x,81,x,95)+label(x,121,i,21);
   if(i===a)art+=dot(x,88,6);
   if(i>=a&&i<a+moves)art+='<path d="M'+x+' 75 q16 -52 32 0 l-9 -6 m9 6 l1 -12" stroke="'+rust+'" stroke-linecap="round" stroke-width="3" fill="none"/>';
   if(i===a+moves&&moves)art+=rect(x-6,82,12,12,gold,rust,1,2);
  }
  return svg(art,'Line from 0 to 10. Start at '+a+'.'+(moves?' Move right '+count(moves,'space')+' to '+(a+moves)+'.':'')+
   (step===2?' '+heading+'.':''),137);
 }
 function partWhole({id,a,b,n},step){
  const whole=(step>=2||step===1&&id==='box')?a:'?';
  const known=(step>=2||step===1&&id==='story')?b:'?',change=step===3?n:'?';
  const story=id==='story',left=story?known:change,right=story?change:known;
  const heading=story?'End':'Whole',l=story?'Start':'Missing part',r=story?'Change':'Known part';
  let art=rect(9,8,342,80,pale,ink,7)+label(180,35,heading,19)+label(180,73,whole,25);
  art+=rect(9,96,167,80,story?white:gold,ink,7)+rect(184,96,167,80,story?gold:white,ink,7)+
   label(93,122,l,18)+label(267,122,r,18)+label(93,160,left,25)+label(267,160,right,25);
  const value=v=>v==='?'?'unknown':v;
  return svg(art,heading+' '+value(whole)+'. '+l+' '+value(left)+'. '+r+' '+value(right)+'.',187);
 }
 function tenths({a},step){
  const grid=step>=2,side=17;
  let art=label(267,69,step?count(a,'tenth'):'Tenths',21);
  for(let i=0;i<10;i++){
   art+=rect(4+i*side,10,side,side*10,i<a?ink:white,ink,0,1.8);
   if(grid)for(let j=1;j<10;j++)art+=line(4+i*side,10+side*j,4+(i+1)*side,10+side*j,i<a?white:ink,1);
   if(i>0&&i<a)art+=line(4+i*side,11,4+i*side,179,white,1.7);
  }
  if(grid){
   art+=rect(4,10,side,side*10,'none',rust,0,3);
   art+=label(267,105,'10 hundredths',20,rust)+label(267,132,'in each column',19,rust);
  }
  return svg(art,a+' of 10 columns shaded.'+(grid?' Each column is split into 10 hundredths.':''),192);
 }
 function draw(c,step){
  const {id,a,b}=c;
  if(id==='own'||c.written){
   if(c.blocks)return blocks('start',c.blocks.start,0,0);
   if(c.counters)return groups(c,0,c.counters.count,c.counters.stock);
   return '';
  }
  if(chunks.allIds.includes(id))return groupArt.draw(c,step,'group-art',true);
  if(unknowns.ids.includes(id))return unknowns.diagram(c,step);
  if(['doubles','nearDoubles'].includes(id))return paired.graphic(paired.aligned(a,b),step);
  if(c.blocks||['columns','trade','unbundle',...columns.ids].includes(id))return blocks(id,a,b,step);
  if(['parts','ten','teen','bridge','back'].includes(id))return frames(c,step);
  if(id==='line')return lineJumps(c,step);
  if(id==='box'||id==='story')return partWhole(c,step);
  if(id==='tenths')return tenths(c,step);
  if(['groups','share','half','quarters','factor','fraction'].includes(id)){
   const rows=id==='groups'?a:id==='fraction'?4:b;
   return groups(c,step,rows,id==='groups'?null:a);
  }
  if(['equivalentScale','mixedImproper','fractionOps','decimalAdd','decimalSubtract','signedOps','ratioRate','linearEq'].includes(id)){
   const title=step>=3?c.proof:c.math.replace('□','?');
   const art=rect(12,18,336,120,pale,ink,10,2)+label(180,68,title.replace(/&/g,'&amp;').replace(/</g,'&lt;'),20,ink)+
    (step>=2?label(180,108,step>=3?'Answer: '+String(c.n):c.cue.slice(0,48),15,rust):'');
   return svg(art,title,156);
  }
  return '';
 }
 return {draw};
})();
if(typeof module==='object'&&module.exports)module.exports=ClassVisual;
