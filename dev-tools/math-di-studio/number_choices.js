// A hand-picked answer list belongs to one kept problem. Only the
// alternatives are stored. A single null marks where the calculated answer
// goes. Changing an operand can never leave the old solution marked correct.
function createNumberChoices(auto,valid){
 const chunks=typeof module==='object'&&module.exports?require('./group_tasks.js'):GroupTasks;
 const wide=typeof module==='object'&&module.exports?require('./wide_tasks.js'):WideTasks;
 const letters='ABCD',relations=['<','=','>'];
 const cap=c=>c.id==='tenths'?100:9999;
 const text=(c,n)=>String(n)+(c.unit==='%'?'%':'');
 const relation=c=>!!c.rank;
 function allowed(c,value){
  return relation(c)?relations.includes(value):
   Number.isInteger(value)&&value>=0&&value<=cap(c);
 }
 function parse(c,value){
  const raw=value.trim();
  if(relation(c))return raw;
  const digits=c.unit==='%'?raw.replace(/\s*%$/,''):raw;
  return /^\d{1,4}$/.test(digits)?Number(digits):raw;
 }
 function validate(c,picks,count){
  valid(!c.written&&Array.isArray(picks)&&[2,3,4].includes(count)&&picks.length===count&&
   (!relation(c)||count<=3),'Choose two to four answers, or up to three comparison signs.');
  valid(picks.filter(n=>n===null).length===1,'Choose one position for the calculated answer.');
  const seen=new Map([[c.n,picks.indexOf(null)]]);
  for(const [i,n] of picks.entries()){
   if(n===null)continue;
   const name='Choice '+letters[i];
   valid(allowed(c,n),name+(relation(c)?' needs a comparison sign.':' needs a whole number from 0 to '+cap(c)+'.'));
   if(seen.has(n)){
    const answer=n===c.n;
    valid(false,name+' matches '+(answer?'the calculated answer':'choice '+letters[seen.get(n)])+'. Choose another '+(relation(c)?'sign.':'number.'));
   }
   seen.set(n,i);
  }
  return picks.slice();
 }
 function apply(c,picks,count){
  const values=validate(c,picks,count);
  return {...c,options:values.map(n=>text(c,n??c.n)),correct:[values.indexOf(null)],multiple:false,customChoices:true,choiceQuestions:values.map(n=>question(c,n??c.n))};
 }
 function automatic(c,count){
  const {correct,options}=auto(c,count);
  return options.map((n,i)=>i===correct[0]?null:parse(c,n));
 }
 function move(picks,index){
  const result=picks.slice(),before=picks.indexOf(null);
  valid(before!==-1&&Number.isInteger(index)&&index>=0&&index<result.length);
  result[before]=picks[index];result[index]=null;
  return result;
 }
 // Keep any edited alternatives, including unfinished input. Never repair
 // a teacher's duplicate silently when they change the equation or count.
 function resize(c,picks,count){
  const first=automatic(c,count);
  if(!picks||picks.indexOf(null)<0)return first;
  const size=first.length;
  const kept=picks.indexOf(null)>=size?move(picks,size-1):picks;
  const next=kept.slice(0,size);
  for(const n of first){
   if(next.length===size)break;
   if(!next.includes(n))next.push(n);
  }
  return next;
 }
 // Suggestions are invitations to explain. A selected number cannot tell
 // us how a learner arrived at it. Only the teacher sees the questions.
 function prompts(c){
  if(c.written)return [];
  const {a,b,n,id}=c;
  const out=[];
  const add=(value,ask)=>{
   if(allowed(c,value)&&value!==n&&!out.some(r=>r.value===value))out.push({value,ask});
  };
  const close='Put the number back in the box. What does each side show?';
  if(c.rank){
   for(const sign of relations)add(sign,sign==='='?'Do the two amounts line up exactly? Show both on the same whole.':
    'Start both strips at the same point. Which one reaches farther? Which way should the sign open?');
   return out;
  }
  if(id==='tenths'){
   add(a,'How many hundredths are in one tenth? How many are in this amount?');
   add(100-n,'Which part did you count, the shaded part or the rest?');
   for(const v of [n-10,n+10,n+1,n-1])add(v,'Count by tens for each shaded column. Where do you stop?');
   return out;
  }
  if(id==='makeWhole'||id==='equivalent'){
   add(a,id==='equivalent'?'Split every original piece in two. How many shaded pieces do you see now?':
    'Count the shaded parts. Now count the parts you still need to make one whole.');
   add(b,'What does the bottom number count? What should the top number count?');
   if(id==='equivalent')add(a+b,'Double the number of equal parts. Which marks line up on the two strips?');
  }else if(['half','fraction','quarters'].includes(id)){
   const share=a/(id==='half'?2:4);
   add(share,'Point to one equal share. How many of those shares does the question ask for?');
   add(a,'Is the question asking for the whole set or for some of it? Show the part you need.');
   add(a-n,'Which part are you counting? Show the share you chose and what is left.');
  }else if(id==='doubles'||id==='nearDoubles'){
   add(2*Math.min(a,b),'Make a pair for each counter you can. Is any counter left without a partner?');
   add(2*Math.max(a,b),'If the two rows both had this many counters, what would change in your picture?');
   add(Math.min(a,b),'How many counters are in one row? How many are in the two rows together?');
  }else if(id==='bridge'||id==='back'){
   add(10,id==='bridge'?'Make ten first. How much of the second number is left to add?':'Pause at ten. How much do you still need to take away?');
   add(n+1,'Check each jump. Are you counting steps or counting the starting point too?');
   add(id==='bridge'?10-a:a-10,'Show the amount you used to reach ten. Is that the amount the question asks for?');
  }else if(['startMinus','ten','story','box','missingTake'].includes(id)){
   add(id==='startMinus'?Math.abs(a-b):id==='ten'?10:a+b,'Point to the whole. Are you rebuilding the whole or looking for one part?');
   add(b,'Which part do you already know? Which space is still empty?');
   add(a,'Show the two parts. Do they fit together to make the starting amount?');
  }else if(['startDivide','missingGroups','factor','share','groups'].includes(id)){
   add(b,'Point to one group. What does this number count? What does the question ask you to count?');
   add(a,'Show the groups. Where do you see this number? What are you trying to find?');
   if(['startDivide','groups'].includes(id)){
    add(a+b,'Make '+a+' groups with '+b+' in each. How many objects did you use?');
    add(n-b,'Count the groups, then count the objects in each group. Are all the groups included?');
   }else add(a-b,id==='missingGroups'?'After you make one group, what should you do with the rest?':
     'Give one object to each group. How many more times can you do that?');
  }else if(chunks.ids.includes(id)){
   const {left,right,rows,ones}=chunks.split(c);
   if(chunks.divide(id)){
    add(left+right,'You counted tens and ones. How much is each ten worth?');
    add(left*10+Math.floor(ones/b),'Did every extra ten get shared? Show where those ones go.');
    add(left*10,'What did you share after you gave out the whole tens?');
    add(b,'Point to one group. Are you counting the groups or the amount in each one?');
   }else{
    add(left,id==='fiveGroups'?'You counted the first five groups. Which rows remain?':'What is the value of the ones in all the rows?');
    add(right,'Point to the other part of the array. How many more does it show?');
    if(id==='splitTimes')add(left/10+right,'How much is each bar worth? Count the bars by tens.');
    add(n+rows,'Trace the two parts. Did you count any row or column twice?');
    add(a+b,'Show one row and the number of rows. How will you find the total?');
   }
  }else if(wide.ids.includes(id)){
   const addition=wide.plus(id),places=['ones','tens','hundreds','thousands'];
   const trial=(value,prompt)=>{if(value<10**String(a).length)add(value,prompt)};
   for(const move of wide.trace(c)){
    if(!move.changed)continue;
    if(addition){
     trial(n-10**move.to,'Where did you put the new group from the '+move.place+' column? Read the next column again.');
     trial(n+10**move.to,'Point to the new group. How many times did you count it in the '+places[move.to]+' column?');
    }else{
     trial(n+10**move.from,'Point to the '+places[move.from]+' before the trade. How many stay there after you give one?');
     for(let i=move.from-1;i>move.i;i--)
      trial(n+10**i,'Show the ten '+places[i]+' you made. How many stay after one passes to the next place?');
    }
   }
   if(!addition){
    const apart=[...String(a)].reverse().reduce((v,x,i)=>v+Math.abs(+x-Math.floor(b/10**i)%10)*10**i,0);
    trial(apart,'Which number are you taking away? What can you do when the top digit is too small?');
   }
   for(const place of [10,100])for(const offset of [-place,place])
    trial(n+offset,'Line up the ones first. Point to each digit. Is each one in the place you meant?');
  }else{
   const op=c.math?.split(' ')[1],known=c.math?.endsWith('= □');
   if(known&&op==='+'&&a%10+b%10>=10)add(n-10,'Where does the new ten go? Show it with the other tens.');
   if(known&&op==='−'&&a%10<b%10){
    add(n+10,'How many tens are still bundled after you open one ten?');
    const tens=10*(Math.floor(a/10)-Math.floor(b/10));
    add(tens+(b%10-a%10),'Which amount are we taking away? Show enough loose ones before you take any away.');
   }
   if(known&&['+','−'].includes(op))add(op==='+'?Math.abs(a-b):a+b,'Read the sign. Show whether you are putting amounts together or taking some away.');
   if(known&&op==='×')add(a+b,'Draw the groups. How many objects belong in each group?');
   if(known&&op==='÷')add(b,'Point to the number of groups. What does the number in one group tell you?');
  }
  for(const v of [n-1,n+1,n-2,n+2,n-3,n+3])add(v,close);
  return out;
 }
 function question(c,value){
  return prompts(c).find(row=>row.value===value)?.ask||
   (value===c.n?'How could you check that answer another way?':
    'Show how you chose that answer. How could you check it?');
 }
 function suggested(c,count,index){
  const pool=prompts(c).map(r=>r.value);
  const size=relation(c)?Math.min(count,3):count;
  // Combine a discussion-worthy alternative with a nearby value.
  // If possible include choices on both sides of the answer.
  if(!relation(c)&&size>2){
   const n=c.n;
   const other=pool.filter(v=>(v-n)*(pool[0]-n)<0).sort((x,y)=>Math.abs(x-n)-Math.abs(y-n))[0];
   if(other!==undefined)pool.splice(1,0,...pool.splice(pool.indexOf(other),1));
  }
  const values=pool.slice(0,size-1);
  valid(values.length===size-1);
  values.splice(index,0,null);
  return validate(c,values,size);
 }
 return {allowed,prompts,question,suggested,automatic,apply,move,resize,validate,text,parse,relation,relations};
}
if(typeof module==='object'&&module.exports)module.exports=createNumberChoices;
