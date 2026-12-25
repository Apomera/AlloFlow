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
 const extendedSkills=[
  {id:'equivalentScale',title:'Equivalent fractions (×3, ×4 & simplify)'},
  {id:'mixedImproper',title:'Mixed numbers & improper fractions'},
  {id:'fractionOps',title:'Multiply & divide fractions'}
 ];
 const ids=skills.map(s=>s.id);
 const extendedIds=extendedSkills.map(s=>s.id);
 const allIds=ids.concat(extendedIds);
 const ranges={
  makeWhole:['Halves to fifths','2 to 12 equal parts'],
  equivalent:['Halves to fifths','Halves to sixths, including 0 and 1'],
  compareHalf:['2, 4, 6 or 8 equal parts','2 to 12 equal parts'],
  equivalentScale:['Scale by ×3','Scale by ×4 and simplify'],
  mixedImproper:['Improper to mixed (halves to fourths)','Improper and mixed conversions (to eighths)'],
  fractionOps:['Whole × fraction & whole ÷ unit fraction','Fraction × fraction & unit fraction ÷ whole']
 };
 const repair={
  makeWhole:['Trace one whole. Count all of its equal parts. Touch only the parts that still need shading.','If you put both groups of pieces together, what fraction of the strip do they cover?'],
  equivalent:['Keep both wholes the same length. Split every part in two. Trace the same distance on the new strip.','What changed about the pieces? What stayed the same about the shaded amount?'],
  compareHalf:['Line up both left ends. Find halfway on the reference strip. Trace the other fraction from the same start.','Would two copies of the first fraction cover less than, exactly, or more than a whole?'],
  equivalentScale:['Multiply or divide both numerator and denominator by the same whole number so the shaded length stays equal.','Why does multiplying top and bottom by the same number keep the value equal?'],
  mixedImproper:['Count how many full wholes fit inside the fraction, then name the leftover parts.','How many equal parts make each whole?'],
  fractionOps:['Draw equal-sized fraction parts. For multiplication find part of a part; for division count how many parts fit.','Should the result be larger or smaller than what you started with?']
 };
 const names=[null,null,['half','halves'],['third','thirds'],['fourth','fourths'],['fifth','fifths'],['sixth','sixths'],
  ['seventh','sevenths'],['eighth','eighths'],['ninth','ninths'],['tenth','tenths'],['eleventh','elevenths'],['twelfth','twelfths'],
  ['thirteenth','thirteenths'],['fourteenth','fourteenths'],['fifteenth','fifteenths'],['sixteenth','sixteenths'],
  ['seventeenth','seventeenths'],['eighteenth','eighteenths'],['nineteenth','nineteenth'],['twentieth','twentieths']];
 const unit=(den,num)=>names[den]?names[den][num===1?0:1]:den+'ths';
 const say=(a,b)=>a+' '+unit(b,a);
 const relationNames=['less than','equal to','greater than'];
 const signs=['<','=','>'];
 function gcd(x,y){let a=Math.abs(x),b=Math.abs(y);while(b)[a,b]=[b,a%b];return a||1}
 function simp(n,d){const g=gcd(n,d);return [n/g,d/g]}
 function fmtFrac(n,d){
  const [sn,sd]=simp(n,d);
  return sd===1?String(sn):sn+'/'+sd;
 }
 function pool(id,level){
  const out=[];
  if(id==='equivalentScale'){
   if(!level){
    // Scale by ×3 (coprime fractions, denominators 2..6 -> 6..18)
    for(let b=2;b<=6;b++)for(let a=1;a<b;a++)if(gcd(a,b)===1)out.push([a,b]);
   }else{
    // Both ×4 (coprime b=2..5) AND simplifying/reducing (reducible b=4..16)
    for(let b=2;b<=5;b++)for(let a=1;a<b;a++)if(gcd(a,b)===1)out.push([a,b]);
    for(let b=4;b<=16;b++)for(let a=2;a<b;a++){
     const g=gcd(a,b);
     if(g>=2&&g<=4&&b/g>=2&&b/g<=6)out.push([a,b]);
    }
   }
   return out;
  }
  if(id==='mixedImproper'){
   const maxD=level?8:4;
   for(let b=2;b<=maxD;b++){
    for(let a=b+1;a<=Math.min(b*3+b-1,25);a++){
     if(a%b===0)continue;
     if(!level&&a>b*3)continue;
     out.push([a,b]);
    }
   }
   return out;
  }
  if(id==='fractionOps'){
   if(!level){
    // Whole × unit/proper fraction (even b) & Whole ÷ unit fraction (odd b or b>=3)
    for(let a=2;a<=6;a++)for(let b=2;b<=6;b++){
     if(a===b)continue;
     out.push([a,b]);
    }
   }else{
    // Encoded cleanly: [a, b] -> if a < b: (a/b) × (1/2 or 2/3), else (1/b) ÷ (a - b + 2)
    for(let b=2;b<=6;b++)for(let a=1;a<b;a++)if(gcd(a,b)===1)out.push([a,b]);
    for(let b=2;b<=6;b++)for(let w=2;w<=5;w++)out.push([b+w,b]);
   }
   return out;
  }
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
  const card=(n,math,proof,method,cue,stories,reading,den=null,extra={})=>{
   const q=style?stories[(style-1)%stories.length]:math;
   return {id,a,b,n,math,q,proof,method,cue,op:'',unit:style&&den?unit(den,n):'',
    ...(style?{}:{reading}),stripTask:ids.includes(id)?id:'',...extra};
  };
  if(id==='equivalentScale'){
   const g=gcd(a,b);
   if(g>1){
    // Simplifying / reducing fraction
    const sn=a/g,sd=b/g;
    return card(sn,f+' = □/'+sd,f+' = '+sn+'/'+sd,
     'Divide numerator and denominator by '+g+'. '+a+' ÷ '+g+' = '+sn+' and '+b+' ÷ '+g+' = '+sd+'.',
     'Divide top and bottom by '+g+' to simplify.',
     ['Simplify '+f+' to '+unit(sd,0)+'. How many '+unit(sd,0)+' equal '+f+'?',
      'A recipe uses '+f+' cup of oats. How many '+unit(sd,0)+' of a cup is that?',
      'Tiles cover '+f+' of a wall. How many '+unit(sd,0)+' do they cover?'],
     say(a,b)+' equals how many '+unit(sd,0)+'?',sd,{stripTask:b<=12?'equivalentScale':'',scaleMode:'simplify',scaleFactor:g,targetDen:sd});
   }
   const factor=(b<=5&&(a+b)%2===1)?4:3;
   const n=a*factor,d=b*factor;
   return card(n,f+' = □/'+d,f+' = '+n+'/'+d,
    'Split every part into '+factor+' equal pieces. '+b+' × '+factor+' = '+d+' parts. '+a+' × '+factor+' = '+n+'.',
    'Multiply top and bottom by '+factor+' to match length.',
    ['You shaded '+f+' of a strip. How many '+unit(d,0)+' equal '+f+'?',
     'A tank is '+f+' full. How many '+unit(d,0)+' are full?',
     'Tiles cover '+f+' of a wall. How many '+unit(d,0)+' do they cover?'],
    say(a,b)+' equals how many '+unit(d,0)+'?',d,{stripTask:d<=12?'equivalentScale':'',scaleMode:'multiply',scaleFactor:factor,targetDen:d});
  }
  if(id==='mixedImproper'){
   const wholes=Math.floor(a/b),rem=a%b;
   const mixed=wholes+' '+rem+'/'+b;
   const toImproper=wholes>=2&&a%2===1;
   if(toImproper){
    const math='Write '+mixed+' as a fraction = □';
    return card(f,math,mixed+' = '+f,
     wholes+' wholes is '+wholes+' × '+b+' = '+(wholes*b)+' '+unit(b,0)+'. Add '+rem+' more '+unit(b,rem)+' to get '+f+'.',
     'Multiply wholes by the denominator, then add the top.',
     ['A board is '+mixed+' feet long. Write '+mixed+' as an improper fraction.',
      'A runner ran '+mixed+' laps. Write that distance as an improper fraction.',
      'Tiles cover '+mixed+' walls. Write '+mixed+' as an improper fraction.'],
     'Write '+wholes+' and '+say(rem,b)+' as an improper fraction.',null,{nonWhole:true,mixedMode:'toImproper'});
   }
   const math=f+' as a mixed number = □';
   return card(mixed,math,f+' = '+mixed,
    'Each whole has '+b+' '+unit(b,0)+'. '+a+' ÷ '+b+' gives '+wholes+' whole'+(wholes===1?'':'s')+' with '+rem+' '+unit(b,rem)+' left: '+mixed+'.',
    'Count full wholes of '+b+'/'+b+', then keep leftovers.',
    ['You have '+f+' of a granola bar. Write '+f+' as a mixed number.',
     'A pitcher holds '+f+' liters. Write '+f+' as a mixed number.',
     'Tiles cover '+f+' of a wall. Write '+f+' as a mixed number.'],
    'Write '+say(a,b)+' as a mixed number.',null,{nonWhole:true,mixedMode:'toMixed'});
  }
  if(id==='fractionOps'){
   if(a>b){
    // Either Whole ÷ unit fraction (when a-b is odd or <=3) OR unit fraction ÷ whole
    const whole=a-b+1;
    const divWhole=(a+b)%2===0;
    if(divWhole){
     const n=whole*b;
     return card(n,whole+' ÷ 1/'+b+' = □',whole+' ÷ 1/'+b+' = '+n,
      'Each whole has '+b+' '+unit(b,0)+'. In '+whole+' wholes there are '+whole+' × '+b+' = '+n+' pieces of size 1/'+b+'.',
      'Count how many 1/'+b+' pieces fit inside '+whole+' wholes.',
      ['You have '+whole+' ribbons cut into 1/'+b+'-yard pieces. How many pieces do you get?',
       'A baker has '+whole+' cups of sugar and uses 1/'+b+' cup per batch. How many batches?',
       'There are '+whole+' tiles split into 1/'+b+' strips. How many strips in all?'],
      whole+' divided by one '+unit(b,1)+' equals missing number');
    }
    const ans='1/'+(b*whole);
    return card(ans,'1/'+b+' ÷ '+whole+' = □','1/'+b+' ÷ '+whole+' = '+ans,
     'Split each 1/'+b+' piece into '+whole+' equal parts. The whole now has '+b+' × '+whole+' = '+(b*whole)+' equal parts, so each share is '+ans+'.',
     'Splitting 1/'+b+' into '+whole+' shares makes smaller pieces.',
     ['Share 1/'+b+' of a pan equally among '+whole+' friends. What fraction of the pan does each get?',
      'Divide 1/'+b+' liter equally into '+whole+' cups. What fraction of a liter is in each cup?',
      'Split 1/'+b+' of a tile row into '+whole+' equal parts. What fraction of the row is one part?'],
     'One '+unit(b,1)+' divided by '+whole+' equals missing number',null,{nonWhole:true});
   }
   // Fraction × fraction (a < b) or whole × unit fraction
   const mNum=a===1?2:1,mDen=b===2?3:2;
   const ans=fmtFrac(a*mNum,b*mDen);
   const lhs=f+' × '+mNum+'/'+mDen;
   return card(ans,lhs+' = □',lhs+' = '+(a*mNum)+'/'+(b*mDen)+(ans!==(a*mNum)+'/'+(b*mDen)?' = '+ans:''),
    'Multiply numerators ('+a+' × '+mNum+' = '+(a*mNum)+') and denominators ('+b+' × '+mDen+' = '+(b*mDen)+').'+(ans!==(a*mNum)+'/'+(b*mDen)?' Simplify to '+ans+'.':''),
    'Multiply top times top and bottom times bottom.',
    ['A garden is '+f+' planted, and '+mNum+'/'+mDen+' of that part has beans. What fraction of the garden has beans?',
     'You walked '+mNum+'/'+mDen+' of a '+f+'-mile path. What fraction of a mile did you walk?',
     'Shade '+mNum+'/'+mDen+' of '+f+' of a tile wall. What fraction of the wall is shaded?'],
    say(a,b)+' times '+say(mNum,mDen)+' equals missing number',null,{nonWhole:true});
  }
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
  if(id==='equivalentScale'){
   const g=gcd(a,b);
   if(g>1)return pair('What number divides both '+a+' and '+b+' evenly?',g,'What is '+b+' ÷ '+g+' (the new denominator)?',b/g);
   const factor=(b<=5&&(a+b)%2===1)?4:3;
   return pair('What number multiplies '+b+' to make '+(b*factor)+'?',factor,'Multiply the numerator '+a+' by '+factor+'.',a*factor);
  }
  if(id==='mixedImproper'){
   const wholes=Math.floor(a/b),rem=a%b;
   return pair('How many equal parts make one whole?',b,'How many full wholes are in '+a+'/'+b+'?',wholes);
  }
  if(id==='fractionOps'){
   if(a>b){
    const whole=a-b+1;
    return pair('How many equal parts are in one whole?',b,'How many wholes or shares are there?',whole);
   }
   const mNum=a===1?2:1,mDen=b===2?3:2;
   return pair('What is the product of the numerators ('+a+' × '+mNum+')?',a*mNum,'What is the product of the denominators ('+b+' × '+mDen+')?',b*mDen);
  }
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
  if(id==='equivalentScale'){
   const g=gcd(a,b);
   if(g>1&&b<=12)return [row(b,a,true),row(b/g)];
   const factor=(b<=5&&(a+b)%2===1)?4:3;
   if(b*factor<=12)return [row(b,a,true),row(b*factor)];
  }
  return c.strips;
 }
 function instruction(c){
  const id=c.stripTask||c.id;
  if(id==='makeWhole')return 'Shade the parts that complete one whole.';
  if(id==='equivalent'||id==='equivalentScale')return 'Match the shaded length on B to the shaded length on A.';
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
  if(id==='equivalentScale'){
   const target=rows[1].parts,num=Number(c.n);
   return [start,slide('Shade '+say(a,b)+' of the first strip.',[rows[0]]),
    slide('Strip B has '+target+' equal parts in one whole.',rows),
    slide('Shade '+say(num,target)+' on B. Both lengths match.',rows,[0,num],true)];
  }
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
  if(extendedIds.includes(id))return id+'/'+a+'/'+b;
  let x=a,y=b;
  while(y)[x,y]=[y,x%y];
  return 'strip/'+(a/x)+'/'+(b/x);
 }
 return {family,skills,extendedSkills,ids,extendedIds,allIds,ranges,repair,relationNames,signs,pool,make,prompts,layout,instruction,steps,picture};
})();
if(typeof module==='object'&&module.exports)module.exports=FractionTasks;
