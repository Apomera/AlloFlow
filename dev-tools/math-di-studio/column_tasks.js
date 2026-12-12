// All quantities are derived from two whole-number operands. The model,
// spoken steps and key all follow the same exchanges of tens and ones.
const ColumnTasks=(()=>{
 const skills=[
  {id:'regroupAdd',title:'Add two-digit numbers · make a ten'},
  {id:'columnSubtract',title:'Subtract two-digit numbers · no trade'},
  {id:'regroupSubtract',title:'Subtract two-digit numbers · open a ten'}
 ];
 const ids=skills.map(s=>s.id);
 const ranges={
  regroupAdd:['Sums below 50','Sums below 100'],
  columnSubtract:['Start below 50','Start below 100'],
  regroupSubtract:['Start below 50','Start below 100']
 };
 const tens=n=>Math.floor(n/10);
 const count=(n,unit)=>n+' '+unit+(n===1?'':'s');
 function valid(id,a,b,level=1){
  const limit=level?99:49;
  if(!Number.isInteger(a)||!Number.isInteger(b)||a<10||b<10)return false;
  if(id==='regroupAdd')return a+b<=limit&&a%10+b%10>=10;
  if(a>limit||b>=a)return false;
  if(id==='columnSubtract')return a%10>=b%10;
  return id==='regroupSubtract'&&a%10<b%10;
 }
 function pool(id,level){
  const rows=[];
  for(let a=10;a<=(level?99:49);a++)for(let b=10;b<=(level?99:49);b++)if(valid(id,a,b,level))rows.push([a,b]);
  return rows;
 }
 function make(id,[a,b],style=0){
  if(!valid(id,a,b))throw Error('Choose two-digit numbers that fit this skill.');
  const [t,o,u,v]=[tens(a),a%10,tens(b),b%10];
  const plus=id==='regroupAdd',open=id==='regroupSubtract';
  const op=plus?'+':'−',n=plus?a+b:a-b,eq=a+' '+op+' '+b+' = ';
  const stories=plus?[
   'There are '+a+' blue tiles and '+b+' red tiles. How many tiles are there in all?',
   'A bag holds '+a+' tiles. Put in '+b+' more. How many tiles are in the bag now?'
  ]:[
   'There are '+a+' tiles. Move '+b+' into a box. How many tiles stay outside?',
   'A tray holds '+a+' tiles. Give away '+b+' tiles. How many stay on the tray?'
  ];
  const cue=plus?'Add the ones. Can you make a new ten?':
   'Compare the ones. Do you need to open a ten?';
  const method=plus?
   'Add '+o+' + '+v+' = '+(o+v)+' ones. Make a ten. Keep '+count(n%10,'loose one')+'. Add '+t+' + '+u+' + 1 = '+tens(n)+' tens.':
   (open?'Open a ten. Keep '+count(t-1,'ten')+' and '+(o+10)+' ones. ':'You have enough ones. ')+
   'Ones · '+(open?o+10:o)+' − '+v+' = '+n%10+'. Tens · '+(open?t-1:t)+' − '+u+' = '+tens(n)+'.';
  return {id,a,b,n,math:eq+'□',q:style?stories[style-1]:eq+'□',proof:eq+n,
   method,cue,unit:style?'tiles':'',op:style?'':op};
 }
 function prompts({id,a,b}){
  const n=id==='regroupAdd'?a+b:a-b;
  const step=(q,value)=>({q,answer:String(value)});
  if(id==='regroupAdd')return [
   step('Add the ones. How many ones before trading?',a%10+b%10),
   step('Make one ten. How many ones stay loose?',n%10)];
  if(id==='regroupSubtract')return [
   step('Open one ten. How many ones do you have now?',a%10+10),
   step('Take away '+count(b%10,'one')+'. How many ones stay?',n%10)];
  return [step('How many ones stay after you take away '+b%10+'?',n%10),
   step('How many tens stay after you take away '+count(tens(b),'ten')+'?',tens(n))];
 }
 // Start, show each completed step, then read the checked total. Each
 // transition can be made using the same controls as the student's mat.
 function steps({id,a,b,n}){
  const t=tens(a),o=a%10,u=tens(b),v=b%10,begin=['Start',t,o];
  if(id==='regroupAdd')return [begin,['Add '+v,t,o+v],['Make 1 ten',t+1,o+v-10],
   ['Add '+count(u,'ten'),tens(n),n%10]];
  const open=id==='regroupSubtract';
  return [begin,...(open?[['Open 1 ten',t-1,o+10]]:[]),['Take '+v,open?t-1:t,n%10],
   ['Take '+(10*u),tens(n),n%10]];
 }
 return {ids,skills,ranges,valid,pool,make,prompts,steps};
})();
if(typeof module==='object'&&module.exports)module.exports=ColumnTasks;
