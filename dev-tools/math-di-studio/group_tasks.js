// Break one factor into manageable parts, or share tens and then ones.
// The app uses a single mathematical description for all teaching stages.
// Only the problem, selected scaffolds and explicit examples go to a learner.
const GroupTasks=(()=>{
 const skills=[
  {id:'fiveGroups',title:'Multiply from five groups'},
  {id:'splitTimes',title:'Multiply by tens and ones'},
  {id:'shareTens',title:'Divide by place · no trade'},
  {id:'shareTrade',title:'Divide by place · trade tens'}
 ];
 const extendedSkills=[
  {id:'areaTwoDigit',title:'2-digit × 2-digit area model'},
  {id:'shareRemainders',title:'Divide with remainders'},
  {id:'shareThreeDigit',title:'Divide 3-digit by 1-digit'}
 ];
 const ids=skills.map(s=>s.id);
 const extendedIds=extendedSkills.map(s=>s.id);
 const allIds=ids.concat(extendedIds);
 const ranges={
  fiveGroups:['6–10 groups of 2–5','6–10 groups of 2–10'],
  splitTimes:['2–5 times 11–29','2–9 times 10–99'],
  shareTens:['2–4 groups up to 99','2–9 groups up to 99'],
  shareTrade:['Trade one ten · 2–4 groups','Trade one or more tens · 2–9 groups'],
  areaTwoDigit:['12–29 × 12–29','12–89 × 12–59'],
  shareRemainders:['2–5 groups up to 49','2–9 groups up to 98'],
  shareThreeDigit:['3-digit ÷ 2–5 (exact)','3-digit ÷ 2–9 (exact)']
 };
 const divide=id=>id==='shareTrade'||id==='shareTens'||id==='shareRemainders'||id==='shareThreeDigit';
 const qty=(n,word)=>n+' '+word+(n===1?'':'s');
 function pool(id,level){
  const out=[];
  if(id==='fiveGroups'){
   for(let a=6;a<=10;a++)for(let b=2;b<=(level?10:5);b++)out.push([a,b]);
  }else if(id==='splitTimes'){
   for(let a=level?10:11;a<=(level?99:29);a++)for(let b=2;b<=(level?9:5);b++){
    if(!level&&a===20)continue;
    out.push([a,b],[b,a]);
   }
  }else if(id==='areaTwoDigit'){
   const maxA=level?89:29,maxB=level?59:29,stepA=level?7:3,stepB=level?6:3;
   for(let a=12;a<=maxA;a+=stepA){
    if(a%10===0)continue;
    for(let b=12;b<=maxB;b+=stepB){
     if(b%10===0)continue;
     out.push([a,b]);
    }
   }
  }else if(id==='shareRemainders'){
   const maxB=level?9:5,maxA=level?98:49;
   for(let b=2;b<=maxB;b++)for(let a=b*3+1;a<=maxA;a++){
    if(a%b===0)continue;
    if(!level&&a>b*10)continue;
    out.push([a,b]);
   }
  }else if(id==='shareThreeDigit'){
   const maxB=level?9:5;
   for(let b=2;b<=maxB;b++){
    for(let q=Math.ceil(100/b);q<=Math.floor(999/b);q+=level?11:7){
     const a=q*b;
     if(a>=100&&a<=999)out.push([a,b]);
    }
   }
  }else if(id==='shareTens'||id==='shareTrade'){
   for(let b=2;b<=(level?9:4);b++)for(let a=10*b;a<=99;a+=b){
    const spare=Math.floor(a/10)%b;
    if(!!spare!==(id==='shareTrade')||!level&&(spare>1||a/b===10))continue;
    out.push([a,b]);
   }
  }
  return out;
 }
 function split({id,a,b}){
  if(id==='fiveGroups')return {rows:a,columns:b,start:5,rest:a-5,left:5*b,right:(a-5)*b};
  if(id==='splitTimes'){
   const rows=Math.min(a,b),columns=Math.max(a,b),start=columns-columns%10,rest=columns%10;
   return {rows,columns,start,rest,left:rows*start,right:rows*rest};
  }
  if(id==='areaTwoDigit'){
   const aT=a-a%10,aO=a%10,bT=b-b%10,bO=b%10;
   const p1=aT*bT,p2=aT*bO,p3=aO*bT,p4=aO*bO;
   return {rows:a,columns:b,aT,aO,bT,bO,p1,p2,p3,p4,left:p1+p2,right:p3+p4};
  }
  if(id==='shareRemainders'){
   const q=Math.floor(a/b),rem=a%b;
   return {rows:b,columns:q,quotient:q,remainder:rem,used:q*b,left:q,right:rem};
  }
  if(id==='shareThreeDigit'){
   const q=a/b,h=Math.floor(a/100),t=Math.floor(a/10)%10,o=a%10;
   const qH=Math.floor(h/b),remH=h%b,availT=remH*10+t,qT=Math.floor(availT/b),remT=availT%b,availO=remT*10+o,qO=availO/b;
   return {rows:b,columns:q,h,t,o,qH,remH,availT,qT,remT,availO,qO,left:qH*100+qT*10,right:qO};
  }
  const tens=Math.floor(a/10),ones=a%10,trade=tens%b,left=Math.floor(tens/b);
  const available=trade*10+ones,right=available/b;
  return {rows:b,columns:a/b,trade,tens,ones,available,left,right};
 }
 function make(id,[a,b],style=0){
  const byPlace=divide(id),sign=byPlace?'÷':'×';
  if(id==='areaTwoDigit'){
   const n=a*b,stem=a+' × '+b+' = ';
   const {aT,aO,bT,bO,p1,p2,p3,p4}=split({id,a,b});
   const noun=['','tiles','chairs','tiles'][style];
   const stories=[
    'A patio has '+a+' rows with '+b+' tiles in each row. How many tiles in all?',
    'An auditorium has '+a+' rows of '+b+' chairs. How many chairs in all?',
    'A grid has '+a+' rows of '+b+' tiles each. How many tiles in all?'
   ];
   const method='Split '+a+' into '+aT+' + '+aO+' and '+b+' into '+bT+' + '+bO+'. Partial products: '+
    aT+' × '+bT+' = '+p1+', '+aT+' × '+bO+' = '+p2+', '+aO+' × '+bT+' = '+p3+', '+aO+' × '+bO+' = '+p4+'. Total = '+n+'.';
   return {id,a,b,n,proof:stem+n,math:stem+'□',op:style?'':'×',method,
    cue:'Break both factors into tens and ones, then add 4 boxes.',
    q:style?stories[(style-1)%stories.length]:stem+'□',unit:noun};
  }
  if(id==='shareRemainders'){
   const {quotient:q,remainder:rem,used}=split({id,a,b});
   const n=q+' R '+rem,stem=a+' ÷ '+b+' = ';
   const noun=['','markers','apples','tiles'][style];
   const stories=[
    'Share '+a+' markers equally among '+b+' tables. How many per table and how many left over?',
    'Pack '+a+' apples into '+b+' equal boxes. How many in each box and how many remain?',
    'Share '+a+' tiles into '+b+' equal rows. How many per row and how many left over?'
   ];
   const method=b+' × '+q+' = '+used+'. '+a+' − '+used+' = '+rem+' left over ('+rem+' < '+b+'). Answer: '+n+'. Check: '+b+' × '+q+' + '+rem+' = '+a+'.';
   return {id,a,b,n,proof:stem+n,math:stem+'□',op:'',method,nonWhole:true,
    cue:'Share equally into '+b+' groups. Keep leftovers under '+b+'.',
    q:style?stories[(style-1)%stories.length]:stem+'□',unit:noun};
  }
  if(id==='shareThreeDigit'){
   const {qH,remH,availT,qT,remT,availO,qO}=split({id,a,b});
   const n=a/b,stem=a+' ÷ '+b+' = ';
   const noun=['','stickers','books','tiles'][style];
   const stories=[
    'Share '+a+' stickers equally among '+b+' classes. How many stickers per class?',
    'Pack '+a+' books equally onto '+b+' shelves. How many books on each shelf?',
    'Place '+a+' tiles into '+b+' equal rows. How many tiles in each row?'
   ];
   const method='Hundreds: '+qH+' each'+(remH?' (trade '+remH+' hundred for tens)':'')+'. Tens: '+availT+' ÷ '+b+' = '+qT+(remT?' (trade '+remT+' ten for ones)':'')+'. Ones: '+availO+' ÷ '+b+' = '+qO+'. Total = '+n+'. Check: '+b+' × '+n+' = '+a+'.';
   return {id,a,b,n,proof:stem+n,math:stem+'□',op:style?'':'÷',method,
    cue:'Share hundreds first, trade leftovers, then tens and ones.',
    q:style?stories[(style-1)%stories.length]:stem+'□',unit:noun};
  }
  const n=byPlace?a/b:a*b;
  const stem=a+' '+sign+' '+b+' = ';
  const card={id,a,b,n,proof:stem+n,math:stem+'□',op:style?'':sign};
  const {start,rest,rows,trade,available,left,right}=split(card);
  const noun=['','shells','seats','tiles'][style];
  const stories=byPlace?[
   a+' shells are shared equally into '+b+' bags. How many shells go in each bag?',
   a+' seats are arranged in '+b+' equal rows. How many seats are in each row?',
   a+' tiles fill '+b+' equal rows. How many tiles are in each row?'
  ]:[
   'There are '+a+' bags with '+b+' shells in each bag. How many shells in all?',
   'A hall has '+a+' rows of '+b+' seats. How many seats in all?',
   'There are '+a+' rows of '+b+' tiles each. How many tiles in all?'
  ];
  let method,cue;
  if(byPlace){
   const exchange=trade?'Trade '+qty(trade,'ten')+'. Now share '+qty(available,'one')+'.':'Share the ones next.';
   method=qty(left,'ten')+' per group. '+exchange+' '+available+' ÷ '+b+' = '+right+'. '+(10*left)+' + '+right+' = '+n+'. Check '+b+' × '+n+' = '+a+'.';
   cue='Share the tens first. Check for tens left over.';
  }else if(id==='fiveGroups'){
   method='Split '+a+' into 5 and '+rest+'. 5 × '+b+' = '+left+'. '+rest+' × '+b+' = '+right+'. '+left+' + '+right+' = '+n+'.';
   cue='Start with five groups. Add the remaining groups.';
  }else{
   const part=x=>a>b?x+' × '+rows:rows+' × '+x;
   method=part(start)+' = '+left+'. '+part(rest)+' = '+right+'. Add the two products. '+left+' + '+right+' = '+n+'.';
   cue='Split the two-digit factor into tens and ones.';
  }
  return {...card,method,cue,q:style?stories[style-1]:card.math,unit:noun};
 }
 // The work mat records both partial products or one group's amount.
 // Ask about the split itself without asking the learner to copy those entries.
 function prompts(c){
  const {id}=c,sp=split(c);
  const ask=(q,value)=>({q,answer:String(value)});
  if(id==='areaTwoDigit')return [ask('What is '+sp.aT+' × '+sp.bT+' (tens × tens)?',sp.p1),
   ask('What is '+sp.aO+' × '+sp.bO+' (ones × ones)?',sp.p4)];
  if(id==='shareRemainders')return [ask('What is the whole-number quotient (how many in each group)?',sp.quotient),
   ask('How many are left over (the remainder)?',sp.remainder)];
  if(id==='shareThreeDigit')return [ask('How many hundreds go into each group?',sp.qH),
   ask('How many tens are available to share after trading?',sp.availT)];
  const {rows,columns,start,rest,trade,available}=sp;
  if(divide(id))return [ask('After sharing tens, how many tens need a trade?',trade),
   ask('How many ones are there to share altogether?',available)];
  if(id==='fiveGroups')return [ask('How many groups are left after the first 5?',rest),
   ask('How many objects belong in each group?',columns)];
  return [ask('How much are the tens in '+columns+' worth?',start),
   ask('Which number multiplies both parts of '+columns+'?',rows)];
 }
 function decision(c){
  const {id,a,b}=c;
  if(id==='areaTwoDigit'){
   const sp=split(c);
   return [{q:'Which four parts come from splitting '+a+' and '+b+'?',options:[sp.aT+', '+sp.aO+', '+sp.bT+', '+sp.bO,a+', '+sp.bT+', '+sp.bO],answer:sp.aT+', '+sp.aO+', '+sp.bT+', '+sp.bO}];
  }
  if(id==='shareRemainders')return [{q:'Can '+a+' be divided evenly into '+b+' equal groups?',options:['Yes','No — there is a remainder'],answer:'No — there is a remainder'}];
  if(id==='shareThreeDigit')return [{q:'Can each of the '+b+' groups get at least 1 full hundred from '+a+'?',options:['Yes','No'],answer:Math.floor(a/100)>=b?'Yes':'No'}];
  if(divide(id))return [{q:'After sharing whole tens, is a trade needed?',options:['Yes','No'],answer:split(c).trade?'Yes':'No'}];
  if(id==='fiveGroups'){
   const other=[1,2,3,4,5].filter(x=>x!==a-5);
   const options=other.filter((_,i)=>i!==(a+b)%4).concat(a-5).sort((x,y)=>x-y).map(String);
   return [{q:'After the first 5 groups, how many groups remain?',options,answer:String(a-5)}];
  }
  const value=Math.max(a,b),tens=value-value%10;
  const options=[tens,tens/10].map(String);
  if((value+Math.min(a,b))%2)options.reverse();
  return [{q:'What is the value of the tens in '+value+'?',options,answer:String(tens)}];
 }
 function talk(c){
  const {id,a,b}=c;
  if(id==='areaTwoDigit')return ['Split both factors into tens and ones. Fill all four area boxes and add them together.','How do you check that all four partial products were included?'];
  if(id==='shareRemainders')return ['Share into '+b+' equal groups until fewer than '+b+' remain. Check that the remainder is smaller than '+b+'.','Why must the remainder be less than '+b+'?'];
  if(id==='shareThreeDigit')return ['Share hundreds, trade leftover hundreds for tens, share tens, then share ones.','How does multiplying '+b+' by your quotient check your work?'];
  if(id==='fiveGroups')return ['Mark the first five rows. Count only those rows. Then count the rows that are left. Put both amounts together.',
   'How can you show that you counted every row exactly once?'];
  if(id==='splitTimes')return ['Point to the tens and ones in '+Math.max(a,b)+'. Multiply each part by '+Math.min(a,b)+'. Add the two amounts.',
   'Show both parts of the two-digit factor. Where did you use each one?'];
  return ['Give each group the same number of whole tens. Exchange any remaining tens for ones. Share all of the ones equally.',
   'Show a group. Can '+b+' groups like it make '+a+'? Explain your check.'];
 }
 const label=id=>id==='areaTwoDigit'?'Four partial products (area model)':id==='shareRemainders'?'Equal groups and remainder':id==='shareThreeDigit'?'Share hundreds, tens and ones':divide(id)?'Share tens and ones':id==='fiveGroups'?'Five groups and the rest':'Two partial products';
 function labels(id){
  if(id==='areaTwoDigit')return ['Tens × Tens','Tens × Ones','Ones × Tens','Ones × Ones'];
  if(id==='shareRemainders')return ['In each group (quotient)','Left over (remainder)'];
  if(id==='shareThreeDigit')return ['Hundreds each','Tens each','Ones each'];
  return divide(id)?['Tens in each group','Ones in each group']:
   id==='fiveGroups'?['Total in five groups','Total in the rest']:['Product with tens','Product with ones'];
 }
 // A returned mat can include a trial, words or an empty space. Ask about
 // entries that can be interpreted. A blank is never a zero.
 function question(c,row){
  if(!allIds.includes(c.id)||!row.info?.groupTask)return '';
  if(extendedIds.includes(c.id)){
   if(!row.usedMat)return '';
   if(c.id==='areaTwoDigit')return 'Check each of the four area boxes. Add the four partial products to verify the total.';
   if(c.id==='shareRemainders')return 'Multiply your quotient by '+c.b+' and add the remainder. Does it match '+c.a+'?';
   return 'Check each place in one group. Multiply by '+c.b+' to verify '+c.a+'.';
  }
  if(divide(c.id)&&!c.customPrompts&&!c.decision&&row.parts?.[0]?.trim()){
   const exchanged=row.parts[0].trim(),loose=row.parts[1]?.trim();
   const tens=Math.floor(c.a/10);
   if(!/^\d{1,3}$/.test(exchanged)||Number(exchanged)>tens)
    return 'Show the bars you started with. Which ones could you trade?';
   if(Number(exchanged)!==tens%c.b)
    return 'Set aside the bars you traded. Can you give out all the other bars equally? Could you give out one more whole round?';
   if(loose&&/^\d{1,3}$/.test(loose)&&Number(loose)!==Number(exchanged)*10+c.a%10)
    return 'Count the ones from each traded bar. Which loose ones were there before you began?';
   if(!row.usedMat)return 'Point to the tens you kept and the ones you can share. What stayed the same when you traded?';
  }
  if(!row.usedMat)return '';
  const [l,r]=row.mat.map(x=>/^\d{1,3}$/.test(x.trim())?Number(x):null);
  const {rows,rest,left,right,trade}=split(c);
  if(divide(c.id)){
   if(l===null)return 'Deal out whole tens first. What will one group get before you trade?';
   if(l!==left)return 'Point to the tens in one group. If all '+rows+' groups had that many tens, how many would you have used?';
   if(trade&&r!==right)return 'Open the tens that are still waiting. How many loose ones can you share now?';
   if(r===null)return 'What will you record for ones in each group? Include a zero if needed.';
   if(r!==right)return 'Give each group the same number of ones. What happens if you put the groups back together?';
   return 'Name the tens and ones in one group. How can multiplication check your answer?';
  }
  if(l===null||r===null)return 'Show what each part of your array counts. Which part are you ready to record?';
  if(c.id==='fiveGroups'){
   if(l!==left)return 'Show the first five rows. Where did you stop counting?';
   if(r!==right)return 'Count just the remaining '+qty(rest,'row')+'. How many are in each one?';
  }else{
   if(l*10===left)return 'Point to a bar. Are you counting bars or the units in those bars?';
   if(l!==left)return 'Read the value of the tens digit. How many tens are in all the rows?';
   if(r!==right)return 'Show just the ones. Which ones belong to each row?';
  }
  return 'Point to the two totals. How do they fit together to make the product?';
 }
 return {skills,extendedSkills,ids,extendedIds,allIds,ranges,divide,qty,pool,split,make,prompts,decision,talk,label,labels,question};
})();
if(typeof module==='object'&&module.exports)module.exports=GroupTasks;
