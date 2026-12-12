// Additional worksheet skills. Keep solutions, model steps and private
// teaching prompts in the teacher builder. Only the selected worked
// example and the starting partitions are rendered in the student file.
const FractionTasks=(()=>{
 const strips=typeof module==='object'&&module.exports?require('./strip_model.js'):StripModel;
 const skills=[
  {id:'makeWhole',title:'Complete a whole'},
  {id:'equivalent',title:'Make equivalent fractions'},
  {id:'compareHalf',title:'Compare with one half'}
 ];
 const ids=skills.map(s=>s.id);
 const ranges={
  makeWhole:['Halves to fifths','2 to 12 equal parts'],
  equivalent:['Halves to fifths','Halves to sixths, including 0 and 1'],
  compareHalf:['2, 4, 6 or 8 equal parts','2 to 12 equal parts']
 };
 const repair={
  makeWhole:['Trace one whole. Count all of its equal parts. Touch only the parts that still need shading.','If you put both groups of pieces together, what fraction of the strip do they cover?'],
  equivalent:['Keep both wholes the same length. Split every part in two. Trace the same distance on the new strip.','What changed about the pieces? What stayed the same about the shaded amount?'],
  compareHalf:['Line up both left ends. Find halfway on the reference strip. Trace the other fraction from the same start.','Would two copies of the first fraction cover less than, exactly, or more than a whole?']
 };
 const names=[null,null,['half','halves'],['third','thirds'],['fourth','fourths'],['fifth','fifths'],['sixth','sixths'],
  ['seventh','sevenths'],['eighth','eighths'],['ninth','ninths'],['tenth','tenths'],['eleventh','elevenths'],['twelfth','twelfths']];
 const unit=(den,num)=>names[den][num===1?0:1];
 const say=(a,b)=>a+' '+unit(b,a);
 const relationNames=['less than','equal to','greater than'];
 const signs=['<','=','>'];
 function pool(id,level){
  const out=[];
  const limit=level?(id==='equivalent'?6:12):id==='compareHalf'?8:5;
  for(let b=2;b<=limit;b++){
   if(!level&&id==='compareHalf'&&b%2)continue;
   const ends=level&&id==='equivalent';
   for(let a=ends?0:1;a<=(ends?b:b-1);a++)out.push([a,b]);
  }
  return out;
 }
 function make(id,[a,b],style=0){
  const f=a+'/'+b;
  const card=(n,math,proof,method,cue,stories,reading,den=null)=>{
   const q=style?stories[style-1]:math;
   return {id,a,b,n,math,q,proof,method,cue,op:'',unit:style&&den?unit(den,n):'',
    ...(style?{}:{reading}),stripTask:id};
  };
  if(id==='makeWhole'){
   const n=b-a;
   return card(n,f+' + □/'+b+' = 1',f+' + '+n+'/'+b+' = '+b+'/'+b+' = 1',
    'A whole has '+b+' equal parts. Subtract the '+a+' given. '+b+' − '+a+' = '+n+'.',
    'Count the equal parts needed to finish the whole.',
    ['You shaded '+f+' of a strip. How many more '+unit(b,0)+' finish it?',
     'Sam walked '+f+' of a trail. How many '+unit(b,0)+' of the trail are left?',
     'Tiles cover '+f+' of a wall. How many more '+unit(b,0)+' will finish the wall?'],
    say(a,b)+' plus how many '+unit(b,0)+' equals one whole?',b);
  }
  if(id==='equivalent'){
   const n=2*a,d=2*b;
   return card(n,f+' = □/'+d,f+' = '+n+'/'+d,
    'Split every part in two. '+b+' × 2 = '+d+' equal parts. Shade '+a+' × 2 = '+n+'.',
    'Split each part in two. Keep the same shaded length.',
    ['You shaded '+f+' of a strip. How many '+unit(d,0)+' did you shade?',
     'A bottle is '+f+' full. How many '+unit(d,0)+' are full?',
     'Tiles cover '+f+' of a wall. How many '+unit(d,0)+' do they cover?'],
    say(a,b)+' equals how many '+unit(d,0)+'?',d);
  }
  const rank=Math.sign(2*a-b)+2,sign=signs[rank-1];
  const c=card(sign,f+' □ 1/2',f+' '+sign+' 1/2',
   b%2?'Split each piece in two. Now compare '+2*a+'/'+2*b+' with '+b+'/'+2*b+'.':
    'The halfway mark is '+(b/2)+'/'+b+'. Compare '+a+' with '+(b/2)+'.',
   'Use equal lengths. Compare where the shading ends.',
   ['A tank is '+f+' full. Compare '+f+' with 1/2. Use <, = or >.',
    'Lee read '+f+' of a book. Compare '+f+' with 1/2. Use <, = or >.',
     'Tiles cover '+f+' of a wall. Compare '+f+' with 1/2. Use <, = or >.'],
   'Compare '+say(a,b)+' with one half. Is it less than, equal to, or greater than one half?');
  return {...c,rank,signName:relationNames[rank-1]};
 }
 function prompts({id,a,b}){
  const pair=(q,val,r,other)=>[{q,answer:String(val)},{q:r,answer:String(other)}];
  if(id==='makeWhole')return pair('How many equal parts make a whole?',b,'How many parts are already shaded?',a);
  if(id==='equivalent')return pair('How many original parts are shaded?',a,'How many new pieces replace each part?',2);
  return pair('How many equal parts are in the first whole?',b,'How many of those parts do you need to shade?',a);
 }
 // A reference can show a given. It can never be prefilled from the solution.
 function layout(c){
  const id=c.stripTask||c.id,{a,b}=c;
  const row=(parts,given=0,locked=false)=>({parts,given,locked});
  if(id==='makeWhole')return [row(b,a)];
  if(id==='equivalent')return [row(b,a,true),row(2*b)];
  if(id==='compareHalf')return [row(b),row(2,1,true)];
  return c.strips;
 }
 function instruction(c){
  const id=c.stripTask||c.id;
  if(id==='makeWhole')return 'Shade the parts that complete one whole.';
  if(id==='equivalent')return 'Use smaller pieces on B to match the shaded length on A.';
  if(id==='compareHalf')return 'Shade the first fraction on A. Compare its end with the half on B.';
  return 'Shade the parts you want to show.';
 }
 function steps(c){
  const {id,a,b}=c,rows=layout(c);
  if(!rows)return [];
  const empty=rows.map(r=>({...r,given:0}));
  const slide=(text,config,values=strips.home(config),guide=false)=>({text,rows:config,values,guide});
  const start=slide('One whole has '+b+' equal parts.',[empty[0]]);
  if(id==='makeWhole')return [start,
   slide('Mark the given part of the whole.',rows),
   slide('The solid part shows '+say(a,b)+'.',rows),
   slide('Shade '+say(b-a,b)+' more to finish the whole.',rows,[b-a])];
  if(id==='equivalent')return [start,slide('Shade '+say(a,b)+' of the first strip.',[rows[0]]),
   slide('On B, split every part into two. There are '+2*b+' smaller parts.',rows),
   slide('Shade '+say(2*a,2*b)+' on B. The lengths match.',rows,[0,2*a],true)];
  if(id==='compareHalf')return [
   slide('Use two strips of the same length.',empty),
   slide('The first strip has '+b+' equal parts. The second shows one half.',rows),
   slide('Shade '+say(a,b)+' on A. Look at the two ends.',rows,[a,0]),
   slide(say(a,b)+' is '+c.signName+' one half.',rows,[a,0],true)];
  return [slide(instruction(c),rows)];
 }
 function picture(c,stage=3){
  const group=steps(c),f=group[Math.min(stage,group.length-1)];
  return f?strips.graphic(f.rows,f.values,f.guide):'';
 }
 // A later 2/4 can supply a missing numerator for 1/2. Prefer different
 // lengths when there is room. Comparing multiple names for one half is
 // itself a teaching target, so preserve equality cases with other scales.
 function family(id,[a,b]){
  if(id==='compareHalf'&&2*a===b)return 'half/'+b;
  let x=a,y=b;
  while(y)[x,y]=[y,x%y];
  return 'strip/'+(a/x)+'/'+(b/x);
 }
 return {family,skills,ids,ranges,repair,relationNames,signs,pool,make,prompts,layout,instruction,steps,picture};
})();
if(typeof module==='object'&&module.exports)module.exports=FractionTasks;
