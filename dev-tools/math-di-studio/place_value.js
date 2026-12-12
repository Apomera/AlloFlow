// Public math for the student mat and the private return reader. A position
// describes only blocks on the board. No question or expected answer enters it.
const PlaceValue=(()=>{
 const split=n=>[Math.floor(n/10),n%10];
 const total=([t,o])=>10*t+o;
 const describe=([t,o])=>t+(t===1?' ten':' tens')+' and '+o+(o===1?' one':' ones');
 const encode=pair=>pair?pair.join(','):'';
 function decode(raw){
  if(raw==='')return null;
  if(typeof raw!=='string'||!/^[0-9],(?:[0-9]|1[0-9])$/.test(raw))return undefined;
  const pair=raw.split(',').map(Number);
  return total(pair)<=99?pair:undefined;
 }
 function change(start,pair){
  const amount=total(pair)-start;
  return amount===0?'Same amount as the start.':Math.abs(amount)+(amount<0?' less':' more')+' than the start.';
 }
 function move(pair,action){
  const [t,o]=pair;
  const stay=message=>({pair,message});
  if(action==='open'){
   if(!t)return stay('There is no ten to open.');
   if(o>=10)return stay('There is only room for 19 ones. Bundle ten ones first.');
   return {pair:[t-1,o+10],message:'One ten became ten ones. The amount stayed the same.'};
  }
  if(action==='bundle'){
   if(o<10)return stay('You need ten loose ones to make a ten.');
   return {pair:[t+1,o-10],message:'Ten ones became one ten. The amount stayed the same.'};
  }
  if(action==='take-ten'&&!t)return stay(o>=10?'Bundle ten ones first.':'There is no ten to take away.');
  if(action==='take-one'&&!o)return stay(t?'Open a ten to get more ones.':'There are no ones to take away.');
  if(action==='add-one'&&o===19)return stay('Bundle ten ones to make space.');
  const next={
   'add-ten':[t+1,o],'take-ten':[t-1,o],'add-one':[t,o+1],'take-one':[t,o-1]
  };
  if(!Object.hasOwn(next,action))return stay('Choose a block move.');
  return total(next[action])>99?stay('This mat holds up to 99.'): {pair:next[action],message:''};
 }
 return {split,total,describe,encode,decode,change,move};
})();
if(typeof module==='object'&&module.exports)module.exports=PlaceValue;
