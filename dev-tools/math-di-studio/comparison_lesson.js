// Build an ordinary, editable worksheet. Two related models and the
// matching guided pair stay fixed. Independent rows and stories use the
// normal allocator, versioning, paper, HTML and teacher review paths.
function createComparisonLessons(sheets,math){
 const factory=typeof module==='object'&&module.exports?require('./wide_comparison.js'):createWideComparisons;
 const large=factory(math.wide);
 const L=sheets.lessons,topics={
  doubles:{name:'Addition · a double or one more?',ids:['doubles','nearDoubles'],mat:'skill',
   ranges:['Double 0 to 6','Double 0 to 9'],start:[[3,3],[5,5]],
   title:'A double or one more?',section:'Match the rows',
   focus:'Keep the first row. Add one counter to the second row. Can every counter find a partner?',
   cue:'Line up both rows. What can you pair?',
   listen:'Ask the learner to show the double, then explain what happens to a counter without a partner.',
   order:['Double first','One more first']},
  add:{name:'Add · make a new ten?',ids:['columns','regroupAdd'],mat:'blocks',
   ranges:['Sums below 50','Sums below 100'],start:[[25,14],[25,14]],
   title:'Do the ones make a new ten?',section:'Compare the ones',
   focus:'Keep the first number. The second numbers differ by one. Do the loose ones reach ten?',
   cue:'Do the loose ones make a new ten?',
   listen:'Listen for nine ones and ten ones. Ask where the new ten goes.',
   order:['Nine ones first','Ten ones first']},
  subtract:{name:'Subtract · open a ten?',ids:['columnSubtract','regroupSubtract'],mat:'blocks',
   ranges:['Start below 50','Start below 100'],start:[[34,14],[52,22]],
   title:'Do I need to open a ten?',section:'Compare the ones',
   focus:'Keep the start. Change the amount you take away by one. Are there enough loose ones?',
   cue:'Compare the ones. Can you take away that many?',
   listen:'Listen for enough loose ones or one too few. Opening a ten keeps the total the same.',
   order:['Enough ones first','Open a ten first']},
  ...large.topics,
  difference:{name:'Subtraction · start or amount taken?',ids:['startMinus','missingTake'],mat:'skill',
   ranges:['Totals up to 12','Totals up to 30'],start:[[5,7],[5,7]],
   title:'The start or the amount taken?',section:'What is missing?',
   focus:'Keep what is left the same. Move the box between the start and the amount taken.',
   cue:'Point to what is left. Which amount is missing?',
   listen:'Have the learner show both parts. Do we have to rebuild the start or find one of its parts?',
   order:['Start first','Amount taken first']},
  quotient:{name:'Division · total or number of groups?',ids:['startDivide','missingGroups'],mat:'skill',
   ranges:['Factors 2 to 6','Factors 2 to 10'],start:[[3,4],[3,4]],
   title:'The total or the number of groups?',section:'Which count is missing?',
   focus:'Keep the size of a group the same. Move the box between the total and the number of groups.',
   cue:'Point to the size of one group. Which count is missing?',
   listen:'Ask the learner to show one group, then decide whether to count groups or objects.',
   order:['Total first','Number of groups first']},
  exchange:{name:'Divide · trade a ten?',ids:['shareTens','shareTrade'],mat:'skill',
   ranges:['2–4 groups','2–8 groups'],start:[[69,3],[88,4]],
   title:'Does a ten need to be traded?',section:'Share the tens first',
   focus:'Use the same number of groups. Add one object per group. Can all the tens still be shared without a trade?',
   cue:'Share whole tens. Is a ten left over?',
   listen:'Ask for the number of tens per group. Have the learner show what happens to each ten left after sharing.',
   order:['No trade first','Trade first']},
  groups:{name:'Groups · one group or the total?',ids:['groups','factor'],mat:'counters',
   ranges:['Factors 2 to 5','Factors 2 to 10'],start:[[3,4],[3,4]],
   title:'One group or the total?',section:'Find the missing amount',
   focus:'Keep the same groups. Move the missing number. Are you finding one group or all the groups?',
   cue:'Point to the number of groups. Which amount is missing?',
   listen:'Ask the learner to point to one group and then to the whole set. Which one answers the question?',
   order:['The total first','One group first']},
  parts:{name:'Fractions · half or fourth?',ids:['half','quarters'],mat:'skill',
   ranges:['Halves to 16, fourths to 32','Halves to 40, fourths to 80'],start:[[12,2],[24,2]],
   title:'One half or one fourth?',section:'Keep the same whole',
   focus:'Keep the same number of objects. Compare two equal groups with four. How does one equal group change?',
   cue:'How many equal parts make this whole?',
   listen:'Ask which piece of the same whole is smaller. Have the learner show why the groups must be equal.',
   order:['One half first','One fourth first']}
 };
 const check=(ok,msg='Check the comparison settings.')=>{if(!ok)throw Error(msg)};
 const lookup=kind=>{check(Object.hasOwn(topics,kind));return topics[kind]};
 const other=(kind,a,b)=>Object.hasOwn(large.topics,kind)?large.other(kind,a,b):kind==='exchange'?[a+b,b]:kind==='difference'?[a+b,b]:kind==='quotient'?[a*b,b]:kind==='groups'?[a*b,a]:kind==='parts'?[a,4]:[a,b+1];
 const match=(p,q)=>p&&q&&p[0]===q[0]&&p[1]===q[1];
 const pools=new Map();
 function anchors(kind,level){
  const {ids}=lookup(kind),key=kind+level;
  check([0,1].includes(level));
  if(!pools.has(key)&&Object.hasOwn(large.topics,kind))pools.set(key,large.anchors(kind,level));
  if(!pools.has(key)&&kind==='exchange'){
   const trades=new Set(math.groups.pool('shareTrade',level).map(p=>p.join()));
   pools.set(key,math.groups.pool('shareTens',level).filter(([a,b])=>trades.has([a+b,b].join())));
  }
  if(!pools.has(key)){
   const changes=math.pool(ids[0],level).filter(([a,b])=>kind==='add'?a%10+b%10===9&&b%10<9&&a+b+1<=(level?99:49):
    kind==='subtract'?a%10===b%10&&b%10<9:kind==='parts'?a%4===0&&a>=8:kind==='doubles'?a<10:true);
   pools.set(key,changes);
  }
  return pools.get(key).map(p=>p.slice());
 }
 function pair(kind,p,style=0){
  const {ids}=lookup(kind);
  return [math.make(ids[0],p,style),math.make(ids[1],other(kind,...p),style)];
 }
 function defaults(id){
  const kind=Object.keys(topics).find(k=>topics[k].ids.includes(id))||
   (['trade','bridge','teen'].includes(id)?'add':['unbundle','back','parts'].includes(id)?'subtract':
    id==='share'?'groups':math.fractions.ids.includes(id)||id==='fraction'?'parts':'add');
  return {kind,level:1,seed:1,copies:1,model:null,reverse:false,turn:4,format:'finish',steps:'fade',
   mat:true,display:'ask'};
 }
 function explanation(c){
  const {a,b,n,id}=c;
  if(math.wide.ids.includes(id))return large.explanation(c);
  switch(id){
   case 'startMinus':return 'I know both parts. I join the '+a+' taken and the '+b+' left to rebuild the start.';
   case 'missingTake':return 'I know the start. I set aside the '+b+' left to find the part taken.';
   case 'startDivide':return 'I know the number of groups and the size of each. I need the total.';
   case 'missingGroups':return 'I know the total. I make groups of '+b+' and count how many groups I can make.';
   case 'doubles':return a?'Every counter has a partner. Both rows have '+a+'.':'Both rows are empty. There is nothing to pair.';
   case 'nearDoubles':return a?'I cover the extra counter. Both rows now have '+a+'. I put the counter back after doubling.':'I see no pairs. The only counter is in the second row.';
   case 'columns':return a%10+' + '+b%10+' makes 9 ones. That is less than ten, so I leave the ones loose.';
   case 'regroupAdd':return a%10+' + '+b%10+' makes 10 ones. I bundle them into one new ten. I have 0 loose ones.';
   case 'columnSubtract':return 'The ones digits match. I can take away all the loose ones and leave the tens bundled.';
   case 'regroupSubtract':return 'I am one loose unit short. I open a ten and have '+(a%10+10)+' ones. After I take away '+b%10+', 9 remain.';
   case 'shareTens':return 'All '+Math.floor(a/10)+' tens can be shared. I have only the loose ones left to share.';
   case 'shareTrade':return 'One ten stays after I share the whole tens. I trade it for ten ones before I share the ones.';
   case 'groups':return 'I know there are '+a+' groups with '+b+' in each. I need the total in all the groups.';
   case 'factor':return 'I know the total is '+a+'. I need the size of one of the '+b+' equal groups.';
   case 'half':case 'quarters':return 'I split '+a+' into '+b+' equal groups. One group has '+n+'.';
  }
 }
 // Mix both responses evenly. Avoid a sequence that can be completed by
 // alternating, or one long run of the same move.
 function order(turn,seed){
  const patterns={2:['01','10'],4:['0110','1001','1100','0011'],
   6:['011001','100110','001011','110100','010011','101100','011010','100101'],
   8:['01100101','10011010','10100110','01011001','00110101','11001010','10010110','01101001']};
  return [...patterns[turn][(seed-1)%patterns[turn].length]].map(Number);
 }
 function choose(d,existing){
  const {kind,level,seed}=d,choices=anchors(kind,level);
  const excluded=new Set(),practiced=new Set();
  for(const c of existing){
   practiced.add(L.family(c));
   for(const fact of sheets.examples.shown(c))excluded.add(fact);
  }
  const offset=(seed*7919+17)%choices.length;
  const pool=choices.slice(offset).concat(choices.slice(0,offset));
  const eligible=p=>pair(kind,p).every(card=>![...sheets.examples.shown(card)].some(f=>practiced.has(f))&&!excluded.has(L.family(card)));
  const first=d.model||seed===1&&lookup(kind).start[level];
  const model=first&&choices.some(p=>match(p,first))&&eligible(first)?first:null;
  check(!d.model||model,'Choose another example. This pair needs different numbers from the current worksheet.');
  const modelPair=model||pool.find(eligible);
  check(modelPair,'The current sheet already uses these example families. Try a wider range or a new worksheet.');
  const demos=pair(kind,modelPair,d.format==='tiles'?3:0);
  for(const c of demos)for(const f of sheets.examples.shown(c))excluded.add(f);
  let score=Infinity,practice;
  for(const p of pool){
   const cards=pair(kind,p);
   if(cards.some(c=>excluded.has(L.family(c))))continue;
   const cost=cards.filter(c=>demos.some(demo=>demo.n===c.n)).length*4+Number(modelPair[0]===p[0])*2+
    Number(kind!=='parts'&&modelPair[1]===p[1]);
   if(cost<score){score=cost;practice=p}
   if(!cost)break;
  }
  check(practice,'Choose a wider range or begin a new worksheet so there is a fresh pair to try together.');
  return {demos,guided:pair(kind,practice)};
 }
 function base(d,before){
  const topic=lookup(d.kind);
  const s=sheets.base(topic.ids[0]);
  for(const key of ['size','layout','columns','space','workRows','nameLine','font']){
   if(before?.[key]!==undefined)s[key]=before[key];
  }
  const digital={single:true,contrast:false,work:'optional',...before?.digital};
  delete digital.aids;
  return {...s,title:topic.title,directions:'Tell or show your first move. Solve the problem, then check your answer.',
   format:d.format==='finish'?'both':d.format,digital,level:d.level,copies:d.copies,support:'plain'};
 }
 function build(d,current=null,append=false){
  const {kind,turn,level,copies,format,steps,reverse,mat,seed,display,model}=d;
  const topic=lookup(kind);
  check([0,1].includes(level)&&[2,4,6,8].includes(turn)&&['math','tiles','finish'].includes(format));
  check([reverse,mat].every(x=>typeof x==='boolean')&&['ask','open'].includes(display));
  check(['all','fade','together','off'].includes(steps)&&Number.isInteger(seed)&&seed>0&&seed<1000000);
  check(Number.isInteger(copies)&&copies>=1&&copies<=6);
  check(model===null||Array.isArray(model)&&model.length===2&&model.every(Number.isInteger));
  const before=current?sheets.editable(current):null;
  check(!append||before,'Open a worksheet before adding problems.');
  const start=append?before.count:0,exit=format!=='math',total=2+turn+(exit?2:0);
  check(start+total<=24,'There is room for '+(24-start)+' more problems. Reduce practice, skip the stories or start a new worksheet.');
  const s=append?before:base(d,before);
  const existing=append?sheets.plan(before):null;
  const {demos,guided}=choose(d,existing?[...existing.cards,...sheets.examples.models(before),existing.model].filter(Boolean):[]);
  const indices=[],shared={title:topic.section,directions:'Use the example. Work together, then explain how you knew what to do.'};
  const practice={title:'Choose your move',directions:'Think about what changed. Decide how to start each problem. Then solve.'};
  const end={title:'Try two stories',directions:'Read each story. Decide what to find. Show your work or tell how you solved it.'};
  s.seed=seed;
  const add=(which,step,ask,section,page=false)=>{
   const id=topic.ids[which],together=step==='together',style=format==='tiles'||section===end?3:0;
   const m={id,level,step,section,bounds:L.limits(id,level),tip:'',mat:together&&mat?topic.mat:'none',
    prompts:steps==='off'?'off':'decision',choiceCount:0};
   if(page&&s.items.length)m.pageBefore=true;
   if(!ask&&!together)m.hideHelp=true;
   const c=guided[which];
   if(together){
    const demo=demos[which];
    m.demo={...(which!==first?{compare:true}:{}),id,level,pair:[demo.a,demo.b],style,picture:true,display,cue:topic.cue,explain:explanation(demo)};
   }else indices.push(s.items.length);
   s.items.push([...(together?[c.a,c.b]:[null,null]),style,together,m]);
  };
  const first=Number(reverse);
  for(const i of [first,1-first])add(i,'together',steps!=='off',shared,true);
  // With four items, both the prompted and the unprompted halves
  // should include each decision once.
  const mixed=order(turn,turn===4&&steps==='fade'?(seed-1)%2+1:seed);
  mixed.forEach((which,i)=>add(which,'turn',steps==='all'||steps==='fade'&&i<turn/2,practice,i===0));
  if(exit){
   const last=Math.floor((seed-1)/2)%2;
   add(last,'review',false,end,true);add(1-last,'exit',false,end);
  }
  s.count=s.items.length;
  return sheets.restore(L.allocate(s,indices));
 }
 // Reopen the comparison controls only when the recipe can reproduce the
 // actual lesson. A teacher's subsequent edits always remain authoritative.
 function settings(s){
  if(!s?.items||s.items.length<4)return null;
  const a=s.items[0]?.[4],b=s.items[1]?.[4];
  if(!a?.demo||!b?.demo||!a.bounds||!b.bounds)return null;
  const kind=Object.keys(topics).find(k=>topics[k].ids.includes(a.id)&&topics[k].ids.includes(b.id)&&a.id!==b.id);
  if(!kind)return null;
  const reverse=a.id!==topics[kind].ids[0],turn=s.items.filter(t=>t[4]?.step==='turn').length;
  const steps=a.prompts==='off'?'off':s.items[2][4]?.hideHelp?'together':s.items[1+turn][4]?.hideHelp?'fade':'all';
  const format=s.items[0][2]===3?'tiles':s.count===turn+2?'math':'finish';
  const d={kind,reverse,level:a.level,model:(reverse?b:a).demo.pair?.slice(),turn,format,steps,mat:a.mat!=='none',
   display:a.demo.display,seed:s.seed,copies:s.copies};
  try{
   const rebuilt=build(d,s);
   return JSON.stringify(rebuilt.items)===JSON.stringify(s.items)?d:null;
  }catch{return null}
 }
 return {topics,pair,anchors,build,defaults,settings};
}
if(typeof module==='object'&&module.exports)module.exports=createComparisonLessons;
