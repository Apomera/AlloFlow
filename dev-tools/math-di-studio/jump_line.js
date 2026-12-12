// Public number-line operations. Never accepts a solution, answer, lesson,
// key or learner profile. Keep the work path separate from the answer box.
const JumpLine=(()=>{
 const maxMoves=24;
 const point=(line,n)=>Number.isInteger(n)&&n>=line.min&&n<=line.max&&(n-line.min)%line.by===0;
 const count=line=>(line.max-line.min)/line.by;
 const labels=n=>n<0?'−'+Math.abs(n):String(n);
 const words=n=>n<0?'negative '+Math.abs(n):String(n);
 function config(raw){
  const {min,max,by,start}=raw||{};
  if(![min,max,by].every(Number.isInteger)||min< -1000||max>1000||max<=min||by<1||by>1000)
   throw Error('Enter increasing whole-number endpoints from −1000 to 1000 and a positive step up to 1000.');
  if((max-min)%by||count(raw)>20||count(raw)<2)
   throw Error('Choose a step that makes 2 to 20 equal spaces between the endpoints.');
  if(start!==null&&!point(raw,start))throw Error('Start on a marked number or let the student choose.');
  return {min,max,by,start};
 }
 const title=line=>'Number line from '+words(line.min)+' to '+words(line.max)+', counting by '+line.by;
 const home=line=>line.start===null?[]:[line.start];
 const points=line=>Array.from({length:count(line)+1},(_,i)=>line.min+i*line.by);
 const encode=(line,trail)=>trail.length<=home(line).length?'':JSON.stringify(trail);
 function decode(line,raw){
  if(raw==='')return home(line);
  if(typeof raw!=='string'||raw.length>165)return;
  let trail;
  try{trail=JSON.parse(raw)}catch{return}
  if(!Array.isArray(trail)||trail.length>maxMoves+1||trail.length<1)return;
  if(line.start!==null&&trail[0]!==line.start)return;
  if(!trail.every((n,i)=>point(line,n)&&(!i||n!==trail[i-1])))return;
  if(raw!==encode(line,trail))return;
  return trail;
 }
 function hop(line,trail,amount){
  const from=trail.at(-1);
  if(!trail.length)return {trail,message:'Choose a starting number first.'};
  if(!Number.isInteger(amount)||amount%line.by!==0||amount===0)
   return {trail,message:'Choose a jump size.'};
  const to=from+amount;
  if(!point(line,to))return {trail,message:'That jump goes past '+words(amount>0?line.max:line.min)+'. Choose a smaller jump or go the other way.'};
  if(trail.length>maxMoves)return {trail,message:'You have made '+maxMoves+' jumps. Undo a jump or start again.'};
  return {trail:trail.concat(to),message:''};
 }
 const distance=(from,to)=>Math.abs(to-from);
 const describe=(from,to)=>'From '+words(from)+', move '+distance(from,to)+(to>from?' right':' left')+' to '+words(to)+'.';
 const equation=(from,to)=>labels(from)+(to>from?' + ':' − ')+distance(from,to)+' = '+labels(to);
 const total=trail=>Math.max(0,trail.length-1);
 const tally=trail=>total(trail)+' jump'+(total(trail)===1?'':'s');
 function summary(trail){
  if(!trail.length)return 'Choose a starting number.';
  if(trail.length===1)return 'Start at '+words(trail[0])+'. No jumps yet.';
  const here=trail.at(-1),change=here-trail[0];
  return tally(trail)+'. '+(change?Math.abs(change)+(change>0?' right':' left')+' of the start.':'Back at the start.');
 }
 // The start and current point have different shapes. The last jump is a
 // solid arrow. An ordered text list keeps every jump, including reversals.
 function graphic(line,trail){
  const {min,max,by}=line,steps=count(line),x=n=>Math.round(40+480*(n-min)/(max-min));
  const ink='#164940',strong='#943f14',muted='#436e62';
  const stroke=(d,w,color=ink,dash='')=>'<path d="'+d+'" fill="none" stroke="'+color+'" stroke-width="'+w+
   '" stroke-linecap="round"'+(dash?' stroke-dasharray="'+dash+'"':'')+'/>';
  let drawing=stroke('M40 89H520',3);
  const digits=Math.max(labels(min).length,labels(max).length);
  const stagger=steps>10&&digits<=3;
  const stride=stagger?1:Math.max(1,Math.ceil(steps/(digits<=3?10:5)));
  const origin=point(line,0)?-min/by:0;
  const lowZero=origin>0&&origin<steps&&(origin<stride||steps-origin<stride);
  const height=stagger||lowZero?172:145;
  points(line).forEach((value,i)=>{
   const mark=x(value),endpoint=i===steps||i===0;
   const show=endpoint||value===0||(i-origin)%stride===0&&i>=stride&&i<=steps-stride;
   const lower=stagger?i%2:lowZero&&value===0;
   drawing+=stroke('M'+mark+' '+(show&&!lower?79:83)+'V'+(show&&!lower?101:96),show&&!lower?3:2);
   if(!show)return;
   if(lower)drawing+=stroke('M'+mark+' 97V136',1.5,muted,'3 4');
   const active=trail.length>1&&value===trail.at(-1);
   drawing+='<text x="'+mark+'" y="'+(lower?158:129)+'" text-anchor="middle" font-size="'+(digits>3?21:stagger?22:24)+
    '" font-weight="'+(active?'800':'650')+'" fill="'+(active?strong:ink)+'">'+labels(value)+'</text>';
  });
  const first=trail[0],last=trail.at(-1);
  for(let i=Math.max(1,trail.length-8);i<trail.length;i++){
   const start=x(trail[i-1]),end=x(trail[i]),span=Math.abs(start-end),dir=Math.sign(end-start);
   const now=i===trail.length-1,color=now?strong:muted;
   // A reversal follows a different arc, so both arrowheads stay visible.
   const h=Math.min(61,22+span*.28)*(dir>0?1:.68);
   const from=now?start:start+dir*2,to=now?end:end-dir*2;
   drawing+=stroke('M'+from+' 73Q'+Math.round((start+end)/2)+' '+Math.round(73-2*h)+' '+to+' 73',now?5:2.5,color,now?'':'6 5');
   // Rotate the arrow head to the tangent of the arc.
   const angle=Math.round(Math.atan2(h*2,dir*span/2)*180/Math.PI);
   drawing+='<path d="M3 0L-12 -7V7Z" transform="translate('+to+' 73) rotate('+angle+')" fill="'+color+'"/>';
  }
  if(first!==undefined)drawing+='<circle cx="'+x(first)+'" cy="89" r="9" fill="white" stroke="'+ink+'" stroke-width="4"/>';
  if(trail.length>1){
   const w=last===first?6:11;
   drawing+='<path d="M0 -'+w+'L'+w+' 0L0 '+w+'L-'+w+' 0Z" transform="translate('+x(last)+' 89)" fill="'+strong+'"/>';
  }
  const path=trail.length?' Start at '+words(first)+'.'+(trail.length>1?' Now at '+words(last)+'. '+summary(trail):''):'';
  return '<svg class="jump-line" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 '+height+'" font-family="system-ui,sans-serif" letter-spacing="normal" role="img" aria-label="'+
   title(line)+'.'+path+'">'+drawing+'</svg>';
 }
 return {config,title,point,points,count,labels,words,maxMoves,home,encode,decode,hop,describe,equation,total,tally,summary,graphic};
})();
if(typeof module==='object'&&module.exports)module.exports=JumpLine;
