// The teacher never needs to run a returned document. Read just the inert
// response record as text, and take every prompt and solution from the setup.
function createReturnReview(sheets,view,digital){
 const chunks=typeof module==='object'&&module.exports?require('./group_tasks.js'):GroupTasks;
 const paired=typeof module==='object'&&module.exports?require('./paired_rows.js'):PairedRows;
 const strips=typeof module==='object'&&module.exports?require('./strip_model.js'):StripModel;
 const jump=typeof module==='object'&&module.exports?require('./jump_line.js'):JumpLine;
 const blocks=typeof module==='object'&&module.exports?require('./place_value.js'):PlaceValue;
 const wrong='This copy does not match the open worksheet. Open the original teacher setup and try again.';
 const work=typeof module==='object'&&module.exports?require('./work_record.js'):WorkRecord;
 const need=ok=>{if(!ok)throw Error(work.invalid)};
 const recordFrom=work.parse;
 function validateRecord(data,versions){
  const plan=versions.find(v=>(v.number||1)===data.version);
  const shape=plan&&digital.responseShape(plan,view);
  const checked=work.validate(data,shape,wrong);
  const staged=plan.model&&plan.s.digital?.aids==='ask';
  const rows=checked.rows.map((row,i)=>{
   const c=plan.cards[i],{tip,optional}=digital.aids(plan,i,view),info=shape.rows[i].info;
   const {steps,help,mat,parts,tools}=row;
   const partial=parts.some(x=>x.trim()),stagedDemo=!!c.demo?.onRequest;
   const shading=info.strips?strips.decode(info.rows,mat[0]):undefined;
   const trail=info.jumps?jump.decode(info,mat[0]):undefined;
   const answer=c.options&&row.answer?row.answer.split(',').map(letter=>
    letter+' · '+c.options['ABCD'.indexOf(letter)]).join('\n'):row.answer;
   const selected=c.options&&!c.written&&row.answer?'ABCD'.indexOf(row.answer):-1;
   return {answer,steps,parts,partial,help,mat,...(selected>=0?{choiceIndex:selected}:{}),...(info.strips?{shading}:{}),...(trail?{trail}:{}),keptBlock:!!(info.blocks&&mat[0]),
    usedMat:mat.some(x=>typeof x==='string'?x.trim():x),info,blank:!answer.trim(),tip,optional:optional||stagedDemo,optionalHint:optional,tools,opened:tools.length>0};
  });
  return {plan,rows,name:checked.name,date:checked.date,example:checked.example,staged};
 }
 function read(html,versions){
  return validateRecord(recordFrom(html),versions);
 }
 // A saved student file never supplies its own questions or key. An exact,
 // unique match is an offer, and an open teacher setup always takes priority.
 function findSetup(html,versions,samples){
  const data=recordFrom(html);
  try{return {result:validateRecord(data,versions)}}catch(error){
   if(error.message!==wrong||data.version!==1)throw error;
   const candidates=samples.filter(s=>s.code===data.code).map(set=>({set,plan:sheets.plan(set.setup)}))
    .filter(({plan})=>plan.code===data.code&&digital.supportId(plan,view)===data.support);
   if(candidates.length!==1)throw error;
   const {set,plan}=candidates[0];
   return {set,result:validateRecord(data,[plan])};
  }
 }
 // Build new work from the teacher's setup and selected indices only.
 // In particular never copy the learner's responses, name or flags.
 function guidedCards(plan){
  if(!plan.cards.some(c=>c.hideHelp))return plan.cards;
  const s=sheets.editable(plan.s);
  for(const t of s.items)delete t[4].hideHelp;
  return sheets.plan(s).cards;
 }
 function createPractice(plan,selected,mode,hints=[],answers='keep',prompts='keep',groups='keep',place='keep',keepBounds=true){
  const next=sheets.editable(plan.s);
  const guided=['guided','request','coach'].includes(mode),fresh=mode==='fresh';
  need(guided||fresh||mode==='alone');
  need(['keep','0','2','3','4'].includes(answers));
  need(['keep','add','first','off'].includes(prompts));
  need(['keep','counters','skill'].includes(groups));
  need(['keep','blocks','digits','jumps','skill'].includes(place));
  need(Array.isArray(selected)&&selected.length&&selected.every((i,j)=>Number.isInteger(i)&&next.items[i]&&(!j||i>selected[j-1])));
  const source=guided?guidedCards(plan):plan.cards;
  const items=selected.map(i=>{
   const [a,b,style,,meta]=next.items[i],c=source[i];
   const fixed=c.id==='own'||c.id==='written';
   const mat=guided?(!fixed&&['none','auto'].includes(meta.mat)?'skill':meta.mat):'auto';
   const addFirst=guided&&!fixed&&prompts==='first'&&!c.prompts;
   let tip=guided?(hints[i]??(meta.tip||c.cue)):'';
   if(addFirst&&!meta.tip&&tip===c.cue)tip=sheets.decisions.cue(c.id);
   const row={...meta,mat,tip,authored:true};
   delete row.hideHelp;
   // A new practice set has its own directions and sequence.
   delete row.section;delete row.pageBefore;delete row.demo;
   if(!guided&&meta.hideHelp&&!c.written&&!row.picks)row.choiceCount=0;
   if(!addFirst&&c.baseCue&&tip===c.cue)row.tip=c.baseCue;
   if(guided&&c.counters)row.mat='counters';
   else{delete row.counterGroups;delete row.counterStock}
   if(guided&&c.blocks)row.mat='blocks';
   else delete row.blockStart;
   if(guided&&c.jumps)row.mat='jumps';
   else delete row.jumps;
   if(guided&&c.strips)row.mat='strips';
   else delete row.strips;
   if(guided&&c.digits)row.mat='digits';
   if(guided&&place==='digits'&&sheets.digitMatch(c))row.mat='digits';
   if(guided&&place==='skill'&&sheets.digitSkills.includes(c.id))row.mat='skill';
   if(guided&&['blocks','skill'].includes(place)&&sheets.blockSkills.includes(c.id))row.mat=place;
   if(guided&&['jumps','skill'].includes(place)&&sheets.jumpSkills.includes(c.id))row.mat=place;
   if(guided&&groups!=='keep'&&sheets.counterSkills.includes(c.id))row.mat=groups;
   if(row.mat!=='digits')delete row.digits;
   else{
    delete row.blockStart;delete row.jumps;delete row.strips;
    delete row.counterGroups;delete row.counterStock;
   }
   delete row.step;
   // Carry only the prompts actually offered on the selected card. A
   // positional first-question setting must not migrate to another item.
   if(!guided||prompts==='off')delete row.prompts;
   else if(addFirst)row.prompts='decision';
   else if(!c.customPrompts){
    if(!fixed&&(c.prompts||prompts==='add'))row.prompts=c.decision?'decision':'skill';
    else delete row.prompts;
   }
   if(answers!=='keep')delete row.choiceCount;
   if(answers!=='keep'||fresh&&!fixed)delete row.picks;
   return [a,b,style,fixed||!!row.picks||Array.isArray(row.prompts),row];
  });
  const first=items.find(t=>!['own','written'].includes(t[4].id))?.[4];
  if(fresh&&!first)throw Error('New numbers requires at least one Studio problem.');
  delete next.starter;
  delete next.modelPair;
  delete next.promptMode;
  delete next.counterMode;
  delete next.digitMode;
  delete next.blockMode;
  delete next.jumpMode;
  delete next.stripMode;
  if(answers!=='keep')next.choiceCount=Number(answers);
  // A retry has its own support level. A previous digital mode must never
  // reintroduce coaching on an independent or fresh set.
  if(next.digital){delete next.digital.aids;delete next.digital.bySection}
  if(mode==='request')next.digital={single:false,contrast:false,work:'optional',...next.digital,aids:'ask'};
  Object.assign(next,{items,count:items.length,copies:1,review:'',skill:first?.id||next.skill,level:first?.level??next.level,
   title:guided?'Guided practice':fresh?'More practice':'Independent practice',
   directions:guided?'Talk through the first step. Then solve each problem.':'Solve each problem. Show or tell how you know.',
   support:'plain'});
  if((fresh||mode==='coach')&&(sheets.lessons.planned(next)||plan.cards.some(c=>c.demo||['doubles','nearDoubles','startMinus','missingTake','startDivide','missingGroups'].includes(c.id))))return sheets.lessons.practice(next,plan,mode,keepBounds);
  if(mode==='coach')return sheets.coach(next,plan.model?[...plan.cards,plan.model]:plan.cards);
  return fresh?sheets.generate(next,'fresh'):sheets.restore(next);
 }
 function coachStart(skill){
  const source=sheets.generate({...sheets.base(skill),count:2,choiceCount:3,
   digital:{single:true,contrast:false,work:'optional'}});
  return createPractice(sheets.plan(source),[0,1],'coach');
 }
 function stepStart(skill){
  const s=coachStart(skill);
  delete s.choiceCount;
  s.promptMode='together';
  s.items.forEach(t=>{t[4].tip=''});
  return sheets.restore(s);
 }
 function stripStart(skill){
  const id=sheets.stripSkills.includes(skill)?skill:'equivalent';
  const d=sheets.lessons.defaults(id,0);
  d.modelPair=id==='compareHalf'?[3,4]:[1,3];
  return sheets.lessons.build(d);
 }
 function jumpStart(skill){
  const id=sheets.jumpSkills.includes(skill)?skill:'bridge';
  const source=sheets.generate({...sheets.base(id),level:0,count:2,
   digital:{single:true,contrast:false,work:'optional'}});
  const s=createPractice(sheets.plan(source),[0,1],'coach');
  s.jumpMode='together';
  s.title='Number line jumps';
  s.directions='Follow the example. Show your jumps on two problems. Try the last two on your own.';
  s.items.forEach(t=>{if(t[4].step==='together')t[4].mat='auto'});
  return sheets.restore(s);
 }
 function blockStart(skill){
  const id=sheets.blockSkills.includes(skill)?skill:'unbundle';
  const source=sheets.generate({...sheets.base(id),level:0,count:2,seed:id==='unbundle'?60:1,
   digital:{single:true,contrast:false,work:'optional'}});
  const s=createPractice(sheets.plan(source),[0,1],'coach');
  s.blockMode='together';
  s.directions='Follow the example. Keep a step as you work together. Try the last two on your own.';
  s.items.forEach(t=>{if(t[4].step==='together')t[4].mat='auto'});
  return sheets.restore(s);
 }
 function counterStart(skill){
  const id=sheets.counterSkills.includes(skill)?skill:'share';
  const source=sheets.generate({...sheets.base(id),level:0,count:2,seed:['share','factor'].includes(id)?5:1,digital:{single:true,contrast:false,work:'optional'}});
  const s=createPractice(sheets.plan(source),[0,1],'coach');
  s.counterMode='together';
  s.items.forEach(t=>{if(t[4].step==='together')t[4].mat='auto'});
  return sheets.restore(s);
 }
 // Conversation starters for the teacher only. An arrangement can be a
 // work in progress, so never infer a score or a misconception from it.
 function amountQuestion(c,row){
  if(!row.usedMat||!row.info?.parts)return '';
  if(['startMinus','missingTake'].includes(c.id))return 'Point to what was taken and what was left. Which two parts make the start?';
  if(['startDivide','missingGroups'].includes(c.id))return 'Which number tells how many groups? Which tells how many in each? Check by multiplying.';
  return '';
 }
 function counterQuestion(c,row){
  if(!row.info?.counters||!row.usedMat)return '';
  if(c.id==='own'||c.written)return 'What does each group represent in your problem?';
  const {mat,info}=row;
  const total=mat.reduce((sum,n)=>sum+n,0);
  if(info.stock!==null&&total<info.stock){
   return mat.every(n=>n===mat[0])?'What happens if you give one more to every group?':
    'Which group could take the next counter? How will you keep the groups equal?';
  }
  const least=mat.indexOf(Math.min(...mat)),most=mat.indexOf(Math.max(...mat));
  if(least!==most){
   if(c.id==='groups')return 'Compare groups '+(least+1)+' and '+(most+1)+'. How many should each have?';
   return 'Move one counter from group '+(most+1)+' to group '+(least+1)+'. What changed? What stayed the same?';
  }
  if(c.id==='groups')return mat[0]===c.b?'How can you count all the groups without counting by ones?':
   'Which number in the problem tells you how many go in each group?';
  if(c.id==='fraction')return 'Point to one fourth. Which '+c.b+' groups will you count together?';
  if(c.id==='half'||c.id==='quarters')return 'Which group shows one '+(c.id==='half'?'half':'fourth')+'? How could you check?';
  if(c.id==='factor')return 'Which count goes in the empty box? Put it back and check the product.';
  return 'How many are in one group? How could you check that you used the whole set?';
 }
 function blockQuestion(c,row){
  if(!row.info?.blocks||!row.usedMat)return '';
  const [step,now]=row.mat.map(blocks.decode);
  if(c.written||c.id==='own')return 'What do the rods and squares stand for in your problem?';
  const current=blocks.total(now),start=row.info.start;
  if(step&&blocks.total(step)===current&&step[0]!==now[0])
   return 'Compare your kept step with the mat now. What changed? Why is the amount the same?';
  if(c.id==='columnSubtract'){
   if(current===start&&now[1]>=10)return 'Count the loose ones before the trade. Were there enough to take away the ones?';
   if(current===start)return 'Check the ones first. Which ones and which tens will you remove?';
   return 'How many ones did you remove? How many whole tens did you remove?';
  }
  if(c.id==='regroupSubtract'&&current<start){
   return 'If you open a ten, how many tens stay bundled? Which ones and tens have you removed?';
  }
  if(c.id==='unbundle'||c.id==='back'||c.id==='regroupSubtract'){
   if(current===start&&now[1]>=10)return 'Point to the ten you opened. How many ones will you take away?';
   if(current===start)return 'How could you make more loose ones without changing the amount?';
   if(current>start)return 'Which part of the story or equation tells you whether to add or take away?';
   return 'How many did you take away? How could you check by adding them back?';
  }
  if(now[1]>=10)return 'Which ten ones can you bundle? How many loose ones will stay?';
  if(current===start)return 'What still needs to join this set? Show the tens and ones you will add.';
  return 'What did you add to the starting amount? How can you check each place?';
 }
 function pairQuestion(c,row){
  if(!row.info?.paired||!row.usedMat)return '';
  if(!['doubles','nearDoubles'].includes(c.id))return 'What does each row stand for? Explain any pairs or single counters you marked.';
  const {top,bottom,pairs,loose}=paired.counts(row.mat);
  if(top!==c.a||bottom!==c.b){
   if(top===c.b&&bottom===c.a)return 'The rows changed places. Does the same double still work? Show how you know.';
   return 'Show where each number in the problem appears in your rows. What should each row hold?';
  }
  if(pairs<Math.min(top,bottom))return 'Can you slide the dots into pairs without changing how many are in each row?';
  return loose?'Cover the single dot. Which double do you see? What changes when you uncover it?':
   'Show the pairs. How could you count these dots without counting by ones?';
 }
 function jumpQuestion(c,row){
  if(!row.info?.jumps||!row.usedMat)return '';
  const {trail}=row;
  if(trail.length===1)return 'What does your starting number stand for? Where will you jump first?';
  if(c.id==='written'||c.id==='own'&&(c.custom||c.a!==trail[0]||!['+','−'].includes(c.op)))
   return 'What does each jump stand for? How does your line show what happened?';
  const moves=trail.slice(1).map((n,i)=>n-trail[i]);
  if(moves.some(n=>n>0)&&moves.some(n=>n<0))
   return 'You changed direction. Which jumps cancel out? Show how far you moved from the start.';
  if(c.id==='ten')return 'Where is ten? Tell me how far you moved, then tell me where you landed.';
  if(c.id==='line')return 'Touch the start. Count each space you cross. What number do you say after the first jump?';
  if(['bridge','back'].includes(c.id))return trail.includes(10)?
   'You stopped at ten. What part did you use to get there? How much was left to move?':
   'Where is ten on this line? Can you show the same move with a stop at ten?';
  return 'What tells you which way to move? How can you check your landing point?';
 }
 function stripQuestion(c,row){
  if(!row.info?.strips||!row.usedMat)return '';
  const {rows}=row.info,added=row.shading,filled=rows.map((r,i)=>r.given+added[i]);
  if(c.id==='makeWhole')return filled[0]===rows[0].parts?
   'Point to the two kinds of shading. How many parts were given? How many did you add?':
   'Trace the whole strip. How many equal parts are still open?';
  if(c.id==='equivalent')return filled[1]===filled[0]*2?
   'Both lengths match. Which parts are smaller? Why did you need twice as many?':
   'Find the end of the first shading. How many smaller parts reach that same point on the second strip?';
  if(c.id==='compareHalf')return added[0]===c.a?
   'Touch both ends of the shading. Which ends first, or do they line up? How can you tell?':
   'Read the first fraction aloud. How many equal parts should you shade? Then compare with one half.';
  return rows.length===2?'How do the parts and shaded lengths compare?':'Explain how the parts you shaded represent your answer.';
 }
 return {groupQuestion:chunks.question,amountQuestion,pairQuestion,stripStart,stripQuestion,jumpStart,jumpQuestion,read,findSetup,guidedCards,createPractice,coachStart,stepStart,counterStart,counterQuestion,blockStart,blockQuestion};
}
if(typeof module==='object'&&module.exports)module.exports=createReturnReview;
