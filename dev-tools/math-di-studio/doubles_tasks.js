// Match the rows first, whether the longer row comes first or second.
// Zero is a valid addend. An empty row needs no pretend counters.
const DoubleTasks=(()=>{
 const skills=[
  {id:'doubles',title:'Add doubles'},
  {id:'nearDoubles',title:'Add near doubles'}
 ];
 const ids=skills.map(s=>s.id);
 const ranges={doubles:['Double 0 to 6','Double 0 to 10'],nearDoubles:['Smaller number 0 to 6','Smaller number 0 to 9']};
 function pool(id,level){
  const near=id==='nearDoubles',last=level?(near?9:10):6;
  const pairs=[];
  for(let i=0;i<=last;i++){
   if(near)pairs.push([i,i+1],[i+1,i]);
   else pairs.push([i,i]);
  }
  return pairs;
 }
 function make(id,[a,b],style=0){
  const n=a+b,small=Math.min(a,b),near=id==='nearDoubles';
  const qty=(v,name)=>v+' '+name+(v===1?'':'s');
  const stories=[
   'I have '+qty(a,'shell')+'. You have '+qty(b,'shell')+'. How many shells do we have together?',
   'One row has '+qty(a,'dot')+'. Another has '+qty(b,'dot')+'. How many dots in all?'
  ];
  const eq=a+' + '+b+' = ',math=eq+'□';
  const method=near?'Double the smaller number. '+small+' + '+small+' = '+(2*small)+'. Add the extra one to get '+n+'.':
   a?'Match the rows. Count '+qty(a,'pair')+' by twos to get '+n+'.':'Both rows are empty. Zero pairs make zero.';
  const cue='Line up the rows. Does each counter have a partner?';
  return {id,a,b,n,math,q:style?stories[style-1]:math,proof:eq+n,method,cue,
   unit:style?(style===1?'shell':'dot')+(n===1?'':'s'):'',op:style?'':'+'};
 }
 function prompts({id,a,b}){
  const pairs=Math.min(a,b);
  return [{q:'How many pairs can you make across the two rows?',answer:String(pairs)},
   id==='nearDoubles'?{q:'How many counters are in the pairs alone?',answer:String(2*pairs)}:
    {q:'How many counters have no partner?',answer:'0'}];
 }
 return {skills,ids,ranges,pool,make,prompts};
})();
if(typeof module==='object'&&module.exports)module.exports=DoubleTasks;
