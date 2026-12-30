// Public math for the student mat and the private return reader. A position
// describes only blocks on the board. No question or expected answer enters it.
// Supports 2-place [t, o] (0..99), 3-place [h, t, o] (0..999) and 4-place [th, h, t, o] (0..9,999).
const PlaceValue=(()=>{
 const placesFor=n=>n>=1000?4:n>=100?3:2;
 function split(n,places){
  const p=places||placesFor(n);
  if(p===4)return [Math.floor(n/1000),Math.floor(n/100)%10,Math.floor(n/10)%10,n%10];
  if(p===3)return [Math.floor(n/100),Math.floor(n/10)%10,n%10];
  return [Math.floor(n/10),n%10];
 }
 function total(tuple){
  if(tuple.length===4)return 1000*tuple[0]+100*tuple[1]+10*tuple[2]+tuple[3];
  if(tuple.length===3)return 100*tuple[0]+10*tuple[1]+tuple[2];
  return 10*tuple[0]+tuple[1];
 }
 function describe(tuple){
  const unit=(v,s,p)=>v+(v===1?' '+s:' '+p);
  if(tuple.length===4){
   const [th,h,t,o]=tuple;
   return unit(th,'thousand','thousands')+', '+unit(h,'hundred','hundreds')+', '+unit(t,'ten','tens')+' and '+unit(o,'one','ones');
  }
  if(tuple.length===3){
   const [h,t,o]=tuple;
   return unit(h,'hundred','hundreds')+', '+unit(t,'ten','tens')+' and '+unit(o,'one','ones');
  }
  const [t,o]=tuple;
  return unit(t,'ten','tens')+' and '+unit(o,'one','ones');
 }
 const encode=pair=>pair?pair.join(','):'';
 function decode(raw){
  if(raw==='')return null;
  if(typeof raw!=='string')return undefined;
  if(/^[0-9],(?:[0-9]|1[0-9])$/.test(raw)){
   const pair=raw.split(',').map(Number);
   return total(pair)<=99?pair:undefined;
  }
  if(/^[0-9],(?:[0-9]|1[0-9]),(?:[0-9]|1[0-9])$/.test(raw)){
   const tuple=raw.split(',').map(Number);
   return total(tuple)<=999?tuple:undefined;
  }
  if(/^[0-9],(?:[0-9]|1[0-9]),(?:[0-9]|1[0-9]),(?:[0-9]|1[0-9])$/.test(raw)){
   const tuple=raw.split(',').map(Number);
   return total(tuple)<=9999?tuple:undefined;
  }
  return undefined;
 }
 function change(start,pair){
  const amount=total(pair)-start;
  return amount===0?'Same amount as the start.':Math.abs(amount)+(amount<0?' less':' more')+' than the start.';
 }
 function move(pair,action){
  const len=pair.length;
  const maxTotal=len===4?9999:len===3?999:99;
  const stay=message=>({pair,message});
  const oIdx=len-1,tIdx=len-2,hIdx=len-3,thIdx=len-4;
  const o=pair[oIdx],t=pair[tIdx],h=hIdx>=0?pair[hIdx]:0,th=thIdx>=0?pair[thIdx]:0;
  const make=delta=>{
   const next=pair.slice();
   for(const [idx,chg] of delta)next[idx]+=chg;
   return next;
  };
  if(action==='open'){
   if(!t)return stay(hIdx>=0&&h?'Open a hundred first to get more tens.':'There is no ten to open.');
   if(o>=10)return stay('There is only room for 19 ones. Bundle ten ones first.');
   return {pair:make([[tIdx,-1],[oIdx,10]]),message:'One ten became ten ones. The amount stayed the same.'};
  }
  if(action==='bundle'){
   if(o<10)return stay('You need ten loose ones to make a ten.');
   if(len>2&&t>=19)return stay('Bundle ten tens into a hundred first.');
   const next=make([[tIdx,1],[oIdx,-10]]);
   if(total(next)>maxTotal)return stay('This mat holds up to '+maxTotal.toLocaleString('en-US')+'.');
   return {pair:next,message:'Ten ones became one ten. The amount stayed the same.'};
  }
  if(action==='open-hundred'&&hIdx>=0){
   if(!h)return stay(thIdx>=0&&th?'Open a thousand first to get more hundreds.':'There is no hundred to open.');
   if(t>=10)return stay('There is only room for 19 tens. Bundle ten tens first.');
   return {pair:make([[hIdx,-1],[tIdx,10]]),message:'One hundred became ten tens. The amount stayed the same.'};
  }
  if(action==='bundle-ten'&&hIdx>=0){
   if(t<10)return stay('You need ten tens to make a hundred.');
   if(len===4&&h>=19)return stay('Bundle ten hundreds into a thousand first.');
   const next=make([[hIdx,1],[tIdx,-10]]);
   if(total(next)>maxTotal)return stay('This mat holds up to '+maxTotal.toLocaleString('en-US')+'.');
   return {pair:next,message:'Ten tens became one hundred. The amount stayed the same.'};
  }
  if(action==='open-thousand'&&thIdx>=0){
   if(!th)return stay('There is no thousand to open.');
   if(h>=10)return stay('There is only room for 19 hundreds. Bundle ten hundreds first.');
   return {pair:make([[thIdx,-1],[hIdx,10]]),message:'One thousand became ten hundreds. The amount stayed the same.'};
  }
  if(action==='bundle-hundred'&&thIdx>=0){
   if(h<10)return stay('You need ten hundreds to make a thousand.');
   const next=make([[thIdx,1],[hIdx,-10]]);
   if(total(next)>maxTotal)return stay('This mat holds up to '+maxTotal.toLocaleString('en-US')+'.');
   return {pair:next,message:'Ten hundreds became one thousand. The amount stayed the same.'};
  }
  if(action==='take-thousand'&&thIdx>=0){
   if(!th)return stay(h>=10?'Bundle ten hundreds first.':'There is no thousand to take away.');
   return {pair:make([[thIdx,-1]]),message:''};
  }
  if(action==='add-thousand'&&thIdx>=0){
   const next=make([[thIdx,1]]);
   return total(next)>maxTotal?stay('This mat holds up to 9,999.'):{pair:next,message:''};
  }
  if(action==='take-hundred'&&hIdx>=0){
   if(!h)return stay(thIdx>=0&&th?'Open a thousand to get more hundreds.':t>=10?'Bundle ten tens first.':'There is no hundred to take away.');
   return {pair:make([[hIdx,-1]]),message:''};
  }
  if(action==='add-hundred'&&hIdx>=0){
   if(len===4&&h===19)return stay('Bundle ten hundreds to make space.');
   const next=make([[hIdx,1]]);
   return total(next)>maxTotal?stay('This mat holds up to '+maxTotal.toLocaleString('en-US')+'.'):{pair:next,message:''};
  }
  if(action==='take-ten'&&!t)return stay(hIdx>=0&&h?'Open a hundred to get more tens.':o>=10?'Bundle ten ones first.':'There is no ten to take away.');
  if(action==='take-one'&&!o)return stay(t?'Open a ten to get more ones.':hIdx>=0&&h?'Open a hundred to get tens first.':'There are no ones to take away.');
  if(action==='add-one'&&o===19)return stay('Bundle ten ones to make space.');
  if(action==='add-ten'&&len>2&&t===19)return stay('Bundle ten tens to make space.');
  const deltas={
   'add-ten':[[tIdx,1]],'take-ten':[[tIdx,-1]],'add-one':[[oIdx,1]],'take-one':[[oIdx,-1]]
  };
  if(!Object.hasOwn(deltas,action))return stay('Choose a block move.');
  const next=make(deltas[action]);
  return total(next)>maxTotal?stay('This mat holds up to '+maxTotal+'.'):{pair:next,message:''};
 }
 return {placesFor,split,total,describe,encode,decode,change,move};
})();
if(typeof module==='object'&&module.exports)module.exports=PlaceValue;
