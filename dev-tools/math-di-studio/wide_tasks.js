// Only the teacher generator needs the number bank. All student charts
// and saved work use the existing public place-value grid.
const WideTasks=(()=>{
 const numbers=typeof module==='object'&&module.exports?require('./wide_numbers.js'):WideNumbers;
 const skills=[
  {id:'wideAdd',title:'Add by place · no regrouping'},
  {id:'carryPlaces',title:'Add by place · regroup'},
  {id:'wideSubtract',title:'Subtract by place · no trade'},
  {id:'tradePlaces',title:'Subtract by place · trade'},
  {id:'crossZeros',title:'Subtract across zeros'}
 ];
 const ranges=Object.fromEntries(numbers.ids.map(id=>[id,['3 digits · to 999','4 digits · to 9,999']]));
 const names=['ones','tens','hundreds','thousands'];
 const title=s=>s[0].toUpperCase()+s.slice(1);
 // Use the amounts actually available after the preceding exchange.
 // A single trade through two zeros passes a ten through both places.
 function trace({id,a,b}){
  if(!numbers.valid(id,[a,b]))throw Error('Choose numbers that fit the operation and regrouping.');
  const top=[...String(a)].map(Number).reverse(),add=numbers.plus(id),steps=[];
  for(let i=0;i<top.length;i++){
   const y=Math.floor(b/10**i)%10;
   let from=i,to=i;
   if(add&&top[i]+y>=10){
    to=i+1;top[to]++;
   }else if(!add&&top[i]<y){
    from=i+1;
    while(!top[from])from++;
    for(let j=from;j>i;j--){top[j]--;top[j-1]+=10}
   }
   const x=top[i],total=add?x+y:x-y;
   steps.push({i,place:names[i],x,y,total,digit:total%10,from,to,
    left:top[from],changed:from!==to,across:from>i+1});
  }
  return steps;
 }
 const atChange=steps=>steps.find(x=>x.across)||steps.find(x=>x.changed)||steps[0];
 const cues={
  wideAdd:'Keep digits in the same place together.',
  carryPlaces:'Can you make a group of ten in this place?',
  wideSubtract:'Compare the two digits in each place.',
  tradePlaces:'Which place can give you ten of the next unit?',
  crossZeros:'Look left for a place that has a group to trade.'
 };
 function prompts(c){
  const steps=trace(c),move=atChange(steps),step=(q,n)=>({q,answer:String(n)});
  if(!move.changed)return steps.slice(0,2).map(s=>step('What digit goes in the '+s.place+' place?',s.digit));
  if(numbers.plus(c.id))return [
   step('How many '+move.place+' before you regroup?',move.total),
   step('Which digit stays in the '+move.place+' place?',move.digit)];
  return [
   step('How many '+names[move.from]+' stay after you trade one?',move.left),
   step('How many '+move.place+' do you have before subtracting?',move.x)];
 }
 function decision(c){
  const move=trace(c).find(s=>s.changed),add=numbers.plus(c.id);
  const options=names.slice(1,String(c.a).length).map(title).concat('No trade');
  return [{q:add?'Which place receives the first new group?':'Which place supplies the first group you trade?',
   options,answer:move?title(names[add?move.to:move.from]):'No trade'}];
 }
 function method(c){
  const steps=trace(c),s=atChange(steps),add=numbers.plus(c.id);
  const {a,b,n}=c,unit=i=>names[i].slice(0,-1);
  const check=add?n+' − '+b+' = '+a:n+' + '+b+' = '+a;
  const exchange=add?(s.changed?'Make 1 '+unit(s.to)+' from 10 '+s.place+'. ':''):
   s.changed?'Trade from '+names[s.from]+(s.across?' through '+names.slice(s.i+1,s.from).reverse().join(' and '):'')+' to '+s.place+'. ':'';
  const what=title(s.place)+' · '+s.x+(add?' + ':' − ')+s.y+' = '+s.total+'. ';
  return (add?what+exchange:exchange+what)+'Check '+check+'.';
 }
 function make(id,[a,b],style=0){
  const add=numbers.plus(id),op=add?'+':'−',n=add?a+b:a-b;
  const line=a+' '+op+' '+b+' = ',math=line+'□',proof=line+n;
  const books=value=>value+(value===1?' book':' books');
  const stories=add?[
   'A library has '+books(a)+'. It gets '+b+' more. How many books does it have now?',
   'One school collects '+books(a)+'. Another collects '+b+'. How many books in all?'
  ]:[
   'A library has '+books(a)+'. Readers borrow '+b+'. How many books are left?',
   'A school collects '+books(a)+' and donates '+b+'. How many does it keep?'
  ];
  const card={id,a,b,n,math,proof};
  return {...card,q:style?stories[style-1]:math,cue:cues[id],method:method(card),unit:style?(n===1?'book':'books'):'',op:style?'':op};
 }
 return {...numbers,skills,ranges,trace,make,method,prompts,decision};
})();
if(typeof module==='object'&&module.exports)module.exports=WideTasks;
