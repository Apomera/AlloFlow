// Choices before the calculation use the structure of this particular
// problem. The student can point, speak or mark one response separately
// from the final answer. Only educators see a proposed key.
const DecisionSteps=(()=>{
 const chunks=typeof module==='object'&&module.exports?require('./group_tasks.js'):GroupTasks;
 const wide=typeof module==='object'&&module.exports?require('./wide_tasks.js'):WideTasks;
 const presets={
  yes:['Yes','No'],parts:['A part','The total'],operation:['Add','Subtract','Multiply','Divide'],
  groups:['One group','The total'],size:['Less','Equal','More']
 };
 const max=20;
 // A prompt should draw attention to the givens without naming a choice.
 function cue(id){
  if(chunks.ids.includes(id))return chunks.divide(id)?'Find the whole tens. Point to the groups.':id==='fiveGroups'?'Find the first five groups.':'Point to the tens digit in the two-digit number.';
  if(wide.ids.includes(id))return 'Read each column. Start with the ones.';
  if(['startMinus','missingTake'].includes(id))return 'Find the given amounts. Point to what is missing.';
  if(['startDivide','missingGroups'].includes(id))return 'Which amounts do you know about the groups?';
  if(['doubles','nearDoubles'].includes(id))return 'Line up the two rows from the same end.';
  if(['columns','regroupAdd','trade','bridge'].includes(id))return 'Look at the ones in each number.';
  if(['regroupSubtract','columnSubtract','unbundle','back'].includes(id))return 'Compare the ones first.';
  if(['half','quarters','fraction','makeWhole','equivalent','compareHalf','tenths'].includes(id))return 'Point to one whole. Show how it is divided.';
  if(id==='line')return 'Point to the starting number.';
  if(['groups','share','factor'].includes(id))return 'Show the groups. What do you know already?';
  return 'Point to the quantities you know.';
 }
 function make(c){
  const {id,a,b}=c;
  if(chunks.ids.includes(id))return chunks.decision(c);
  if(wide.ids.includes(id))return wide.decision(c);
  const ask=(q,items,answer)=>[{q,options:items.slice(),answer}];
  const yes=(q,condition)=>ask(q,presets.yes,condition?'Yes':'No');
  switch(id){
   case 'startMinus':case 'missingTake':
    return ask('Which amount is missing?',['The start','Amount taken'],id==='startMinus'?'The start':'Amount taken');
   case 'startDivide':case 'missingGroups':
    return ask('Which amount is missing?',['The total','Number of groups'],id==='startDivide'?'The total':'Number of groups');
   case 'doubles':case 'nearDoubles':
    return ask('How many counters have no partner?',['None','One'],a===b?'None':'One');
   case 'trade':case 'regroupAdd':case 'columns':case 'bridge':
    return yes('Do the ones make a new ten?',a%10+b%10>=10);
   case 'columnSubtract':case 'regroupSubtract':case 'unbundle':case 'back':
    return yes('Do you need to open a ten to subtract the ones?',a%10<b%10);
   case 'parts':
    return ask('Which amount do you need?',['Taken away','Left over'],'Left over');
   case 'story':case 'box':case 'ten':case 'teen':
    return ask('What are you finding?',presets.parts,id==='teen'?'The total':'A part');
   case 'groups':case 'share':case 'factor':
    return ask('What are you finding?',presets.groups,id==='groups'?'The total':'One group');
   case 'line':
    return ask('When do you count the first jump?',['At the start','After one move'],'After one move');
   case 'half':case 'quarters':case 'fraction':
    return ask('How many equal parts make the whole here?',['2','4'],id==='half'?'2':'4');
   case 'tenths':
    return ask('How many hundredths make one tenth?',['1','10','100'],'10');
   case 'makeWhole':
    return ask('Which parts are you finding?',['Given parts','Parts still needed'],'Parts still needed');
   case 'equivalent':
    return ask('Each piece splits in two. What stays the same?',['Shaded length','Piece size'],'Shaded length');
   case 'compareHalf':
    return ask('Which ends of the strips line up before you compare?',['Left ends','Shaded ends'],'Left ends');
   default:throw Error('Choose a Studio skill or write your own step.');
  }
 }
 function custom(p,text,valid){
  const {q,answer,options}=p||{};
  valid(text(q,56)&&q.trim()&&text(answer,32),'Write a short question for each step. Key answers are optional.');
  const next={q:q.trim(),answer:answer.trim()};
  if(options===undefined)return next;
  valid(Array.isArray(options)&&options.length>=2&&options.length<=4&&options.every(t=>text(t,max)&&t.trim()),
   'Give this step 2 to 4 choices, up to '+max+' characters each.');
  next.options=options.map(t=>t.trim());
  const unique=new Set(next.options.map(t=>t.normalize('NFKC').replace(/\s+/g,' ').toLowerCase()));
  valid(unique.size===options.length,'Use different choices for this step.');
  valid(!next.answer||next.options.includes(next.answer),'Select a key from the step choices or leave it for teacher review.');
  return next;
 }
 return {make,cue,custom,presets,max};
})();
if(typeof module==='object'&&module.exports)module.exports=DecisionSteps;
