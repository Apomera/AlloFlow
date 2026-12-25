// A teaching round uses the exact facts and order in one worksheet version.
// A learner response, return file or teacher identity is never an input here.
function createWorksheetTeaching(math,view,digital,pictures){
 const notes=typeof module==='object'&&module.exports?require('./contrast_notes.js'):ContrastNotes;
 const charted=c=>c.digits||math.wide.ids.includes(c.id)&&(!c.demonstration||c.pictureId);
 const digits=typeof module==='object'&&module.exports?require('./digit_rows.js'):DigitRows;
 const ratings={ready:'Ready',guided:'With help',again:'Try again'};
 const skillLines={
  startMinus:['Put the amount taken beside the amount left. Slide them together to rebuild the start.','Can you take the first part away and show what remains?'],
  missingTake:['Show the start, then cover what remains. Count the part that was taken.','Can you join the amount taken and the amount left to get back to the start?'],
  startDivide:['Build one group. Make the stated number of equal groups. Count everything.','Can you share the total again and get the same amount each time?'],
  missingGroups:['Start with the total. Move the same amount into each group. Count the complete groups.','What happens when you multiply the number of groups by the amount in each?'],
  parts:['Start with the whole set. Move the part that leaves.','Can you put the two parts back together to check?'],
  ten:['Place the known part first. Point to the empty spaces without counting the filled spaces again.','Which two parts fill the frame?'],
  teen:['Keep the full group of ten intact. Count on only the extra ones.','Which part of your number stands for the ten?'],
  bridge:['Stop as soon as the first ten is full. Move only the ones you still have left.','How did you split the second number? Why did the total stay the same?'],
  back:['Take away just enough to land on ten. Pause and find what is left to remove.','How could you add back to check?'],
  trade:['Point to exactly ten loose ones. Bundle those ten. Count the loose ones again.','What changed when you made a ten? What stayed the same?'],
  groups:['Build one group with the stated number in it. Copy it once for each remaining group.','How many groups did you make? How many are in each?'],
  share:['Deal one to each group, then pause. Repeat complete rounds until the set is shared.','Do the groups match? How can you check the whole set?'],
  half:['Make two equal groups. Point to just one of them.','What happens if you join the halves?'],
  tenths:['Shade one full column in a hundred grid for each tenth. Trace a column before counting the cells.','How many hundredths fit in one tenth?'],
  story:['Identify the start and end. Show the part that joined with a different shape.','Can you add the change to the start and reach the end?'],
  box:['Point to the whole first. Cover the known part and find the missing part.','Where does your number go in the original equation?'],
  line:['Put a finger on the start. Count the first space you move across as one.','How many spaces did you move? How could you get back?'],
  columns:['Line up ones under ones and tens under tens. Add one place at a time.','Which digits tell you how many tens there are?'],
  doubles:['Make the same row twice. Match one counter in each row, then count each pair by twos.','How do you know that every counter has a partner?'],
  nearDoubles:['Line up the rows. Cover the single counter, double the smaller number, then uncover the extra one.','How can you use a double when the longer row comes first?'],
  regroupAdd:['Line up the ones. Add the loose ones, move ten into the tens column, then count every ten.','Which ten came from the ones column? What would happen if you left it out?'],
  columnSubtract:['Count the loose ones first. Remove only the requested ones, then remove the tens.','Were there already enough loose ones? How can you check by joining the two parts?'],
  regroupSubtract:['Compare the ones. Open one ten. Point to the tens that are still bundled before taking anything away.','What is one ten worth? Can you add back the amount you removed to check?'],
  unbundle:['Open one ten. Count the loose ones again before taking any away.','How can you undo the subtraction to check?'],
  quarters:['Deal the whole set into four equal groups. Point to one group.','How could you put the four equal groups back together?'],
  fraction:['Make four equal groups. Count one fourth first. Then mark how many fourths you need.','How many groups did you count? What fraction is still unmarked?'],
  factor:['Make one row for each known group. Share the total across those rows.','What happens when you multiply by your missing number?'],
  equivalentScale:['Multiply or divide numerator and denominator by the same factor so the shaded length stays equal.','Why does multiplying top and bottom by the same whole number preserve value?'],
  mixedImproper:['Count full wholes of d/d first, then name the leftover parts.','How many parts make one whole?'],
  fractionOps:['Model equal fraction parts first. Check whether the operation makes parts smaller or counts how many fit.','Does the size of your answer make sense?'],
  areaTwoDigit:['Split both two-digit factors into tens and ones. Compute all four partial products and add them.','Did you include all four boxes of the area model?'],
  shareRemainders:['Share equally until fewer than the divisor remain. Record the quotient and remainder.','How can multiplication plus the remainder check your answer?'],
  shareThreeDigit:['Share hundreds, trade leftovers to tens, share tens, then share ones.','How does multiplying the divisor by the quotient check your work?'],
  decimalAdd:['Line up the decimal points first, then add hundredths, tenths, and ones.','Are digits of the same place value lined up vertically?'],
  decimalSubtract:['Line up decimal points. Trade from the next left place when needed, then add back to check.','Can you add your difference to the subtracted amount to check?'],
  signedOps:['Start at the first integer on the number line. Move right for positive change and left for negative change.','How does the sign tell you which direction to jump?'],
  ratioRate:['Find the unit rate for 1 unit, or scale both terms of the ratio by the same factor.','Do both parts of the ratio scale by the same multiplier?'],
  linearEq:['Undo addition or subtraction on both sides first, then divide both sides by the coefficient of x.','Put your value of x back into the equation. Do both sides balance?'],
  own:['Name what you know and what the box asks for. Model one move, then pause.','Put the missing number back. Do both sides match?'],
  written:['Restate the question. Show the first move with objects, words or a sketch.','What in the question supports your answer?']
 };
 const lineGuide={
  parts:['Touch the whole. Trace each space to the left as you take away one.','What would a jump back to the start show?'],
  ten:['Touch the given number. Move to ten, counting the spaces you crossed.','Which number tells how far you moved? Which tells where you landed?'],
  teen:['Touch ten. Move one space right for each extra one.','How many spaces past ten is your number?'],
  bridge:['Start at the first number. Pause on ten. Jump only the part still left to add.','How do the two jump sizes make the amount you added?'],
  back:['Move left to ten. Pause, then take away just the part still left.','What would you add back to reach the start?'],
  written:['Point to the start. Ask what one space represents.','How does the distance or direction match the question?']
 };
 const label=entry=>entry.kind==='example'?(entry.index<0?'Worked example':'Example before problem '+(entry.index+1)):entry.kind==='break'?'Pause':
  (entry.kind==='later'?'Return to ':'')+'Problem '+(entry.index+1);
 const question=entry=>entry.kind==='first'||entry.kind==='later';
 const key=entry=>entry.kind+'/'+entry.index;
 const getCard=(plan,entry)=>entry.kind==='example'?
  (entry.index<0?plan.model:{...plan.cards[entry.index].demo,section:plan.cards[entry.index].section}):plan.cards[entry.index];

 function sameTask(c,model){
  if(c.id!==model.id)return false;
  if(c.id!=='own')return true;
  // Authored equations share one ID even for unrelated operations. A model
  // for a missing total does not model an unknown addend or one share.
  const problem=c.math.split(' '),example=model.math.split(' ');
  return problem[1]===example[1]&&problem.indexOf('□')===example.indexOf('□');
 }
 function begin(plan,selection){
  const order=selection===undefined?plan.cards.map((_,i)=>i):selection.slice();
  if(!order.length||order.some((i,j)=>!Number.isInteger(i)||!plan.cards[i]||j&&order[j-1]>=i))
   throw Error('Select one or more problems from this worksheet.');
  const example=Boolean(plan.model&&(!selection||order.some(i=>sameTask(plan.cards[i],plan.model))));
  // For a selection starting midway through a section, keep the closest
  // preceding example only when its anchor teaches the same task.
  const demonstrations={},seen=new Set();
  let anchor=-1;
  plan.cards.forEach((card,i)=>{
   if(card.section?.start===i)anchor=-1;
   if(card.demo)anchor=i;
   if(anchor>=0&&order.includes(i)&&!seen.has(anchor)&&(anchor===i||sameTask(card,plan.cards[anchor]))){
    demonstrations[i]=anchor;seen.add(anchor);
   }
  });
  const notes=plan.cards.map(()=>({first:'',later:'',repeat:false,reached:false}));
  return {order,example,demonstrations,notes,cursor:0,part:0,phase:'start',signal:false,paused:false,words:false,large:false,pictures:true};
 }
 // Return only once per problem. Count distinct original questions, not
 // correction prompts. A short breather separates late returns on short sheets.
 function sequence(s){
  const all=s.example?[{kind:'example',index:-1}]:[],tail=[];
  s.order.forEach((index,p)=>{
   if(s.demonstrations?.[index]!==undefined)all.push({kind:'example',index:s.demonstrations[index]});
   all.push({kind:'first',index});
   if(p>=2&&s.notes[s.order[p-2]].repeat)all.push({kind:'later',index:s.order[p-2]});
   if(s.notes[index].repeat&&p+2>=s.order.length)tail.push({kind:'later',index});
  });
  if(tail.length)all.push({kind:'break',index:-1},...tail);
  return all;
 }
 const current=s=>sequence(s)[s.cursor];
 function reset(s){
  s.part=0;s.signal=false;s.phase='start';
 }
 function jump(s,i){
  const entry=sequence(s)[i];
  if(!Number.isInteger(i)||!entry)return false;
  s.cursor=i;reset(s);
  if(entry.kind==='later')s.notes[entry.index].reached=true;
  return true;
 }
 function repeat(s,checked){
  const entry=current(s);
  if(entry.kind!=='first'||s.notes[entry.index].reached)return;
  s.notes[entry.index].repeat=!!checked;
 }
 function rate(s,value){
  const entry=current(s);
  if(!question(entry)||value!==''&&!Object.hasOwn(ratings,value))return;
  s.notes[entry.index][entry.kind]=value;
  if(entry.kind==='first')repeat(s,value==='guided'||value==='again');
 }
 function targets(s){
  return s.order.filter(i=>{
   const {first,later,repeat}=s.notes[i];
   return repeat||[first,later].some(v=>v==='guided'||v==='again');
  });
 }
 function script(c){
  const wider=math.wide.ids.includes(c.id)&&notes.guide(c);
  const [repair,check]=wider?[wider.model,wider.ask]:math.groups.ids.includes(c.id)?math.groups.talk(c):
   math.fractions.repair[c.id]||c.jumps&&lineGuide[c.id]||skillLines[c.id];
  const steps=c.prompts||(!c.written&&c.id!=='own'?math.prompts(c):[]);
  const cue=c.tip||c.cue||'';
  if(c.digits&&!wider)return {cue,steps,repair:'Point to the ones in each number. Name the place of every mark as you record it.',check:digits.follow(c.digits)};
  return {cue,steps,repair,check};
 }
 // Advance through one question without sending hidden solutions to the board.
 // An authored step answer or free-text key is always for the teacher only.
 function moves(c){
  const {cue,steps}=script(c);
  const items=[{kind:'plain',button:'Question'}];
  if(cue)items.push({kind:'hint',button:'Show hint',text:cue});
  if(c.comparison)items.push({kind:'compare',button:'Compare examples'});
  steps.forEach((step,i)=>{
   const number=i+1;
   items.push({kind:'prompt',button:'Ask step '+number,number,text:step.q,...(step.options?{options:step.options}:{})});
   if(!c.customPrompts&&c.id!=='own'&&!c.written&&step.answer)
    items.push({kind:'shown',button:'Show step '+number,number,text:step.q,result:step.answer});
  });
  if(charted(c)){
   // Offer a place at a time. The final place belongs to Show solution.
   for(const column of digits.stages(c).slice(1,-1))
    items.push({kind:'column',button:'Show '+column.title.toLowerCase(),column,text:column.words});
  }
  if(!c.written)items.push({kind:'solution',button:'Show solution'});
  return items;
 }
 function event(s,plan,action){
  if(action==='pause'){s.paused=!s.paused;return}
  if(action==='words'||action==='large'||action==='pictures'){s[action]=!s[action];return}
  if(s.paused)return;
  const e=current(s);
  if(action==='previous'||action==='next'){jump(s,s.cursor+(action==='next'?1:-1));return}
  if(e.kind==='break')return;
  const c=getCard(plan,e),steps=moves(c);
  if(action==='signal'){
   if(!question(e))return;
   if(['shown','solution','column'].includes(steps[s.part].kind))s.part=steps[s.part].kind==='shown'?s.part-1:0;
   s.signal=!s.signal;
   return;
  }
  s.signal=false;
  if(action==='model'&&!c.written){s.part=steps.length-1;s.phase='model'}
  if(action==='together'){s.part=steps[1]?.kind==='hint'||steps[1]?.kind==='prompt'?1:0;s.phase='together'}
  if(action==='retry'){s.part=0;s.phase='retry'}
  if(action==='clean')reset(s);
  if(action==='more')s.part=Math.min(steps.length-1,s.part+1);
  if(action==='less')s.part=Math.max(0,s.part-1);
 }
 // Build an allow-list for ONE visible frame. Never pass the worksheet plan,
 // a solved card, observation data or the teacher's private script to a window.
 function frame(s,plan){
  if(s.paused)return {paused:true};
  const entry=current(s),stage={label:label(entry),large:s.large};
  if(entry.kind==='break')return {...stage,q:'Take a short break.',message:'We will come back to a problem.'};
  const c=getCard(plan,entry),move=moves(c)[s.part];
  const spoken=c.reading||digital.words(c.q);
  stage.q=s.words?spoken:c.q;stage.reading=spoken;
  if(!s.words&&c.stripTask&&c.math===c.q)stage.fraction=true;
  const plain=move.kind==='plain',whole=move.kind==='solution',asked=move.kind==='prompt';
  const mathText=t=>s.words?digital.words(String(t)):String(t);
  if(c.section)stage.section={title:mathText(c.section.title),directions:mathText(c.section.directions)};
  if(move.kind==='compare'){
   const {ask,first,second}=c.comparison;
   stage.q=stage.reading=ask;stage.choice='Compare the examples';stage.message='What changed?';
   stage.options=[first,second].map(mathText);stage.equations=!s.words;
   delete stage.fraction;
   return stage;
  }
  const ready=s.phase==='retry'?'Your turn':s.phase==='together'?'Together':
   entry.kind==='example'?'Watch':entry.kind==='later'?'Try again':view.stepLabel(c)===c.section?.title?'':view.stepLabel(c);
  stage.message=s.signal?'Show your response':whole||move.kind==='shown'||move.kind==='column'?'Check this step':
   ready==='Watch'?'Watch the model':asked?'Think about this step':ready||'Think first';
  stage.respond=s.signal;
  if((plain||move.kind==='hint')&&c.options){
   stage.options=c.rank?c.options.map(t=>s.words?digital.words(t):t+' · '+digital.words(t)):c.options.map(mathText);
   stage.choice=c.multiple?'Select all that apply':'Choose one';
  }
  if(asked&&move.options){
   stage.options=move.options.map(mathText);stage.choice='Choose one for this step';
  }
  if(move.text){
   stage.guide=mathText(move.text);
   stage.tag=move.kind==='hint'?'Hint':move.kind==='column'?move.column.title:'Step '+move.number;
  }
  if(move.kind==='shown')stage.answer=move.result;
  if(whole&&!c.written){
   stage.proof=mathText(c.proof);
   stage.method=mathText([charted(c)?digits.stages(c).at(-1).words:'',c.explain,c.method].filter(Boolean).join(' · '));
   if(c.options||c.unit)stage.answer=mathText(view.keyAnswer(c));
  }
  if(s.pictures&&!plain&&(!c.demonstration||c.pictureId)){
   const stageNumber=whole?3:c.customPrompts||c.decision?0:move.kind==='shown'?move.number:asked?move.number-1:0;
   const custom=c.mat&&!['auto','none','skill','blocks','counters','jumps','strips','digits',c.id].includes(c.mat);
   if(charted(c))stage.art=digits.picture(whole?digits.completed(c):move.column?.spec||c.digits||digits.layout(c));
   else if(c.stripTask||c.strips)stage.art=math.fractions.picture(c,stageNumber);
   else if(c.jumps)stage.art=view.jumpPicture(c,stageNumber);
   else if(!whole&&custom)stage.art=view.workspace({...c,id:c.mat});
   else stage.art=pictures.draw(c.pictureId?{...c,id:c.pictureId}:c,stageNumber);
  }
  return stage;
 }
 // Limit all HTML to generated math art and escape every authored string.
 function board(f){
  const e=view.safe;
  if(f.paused)return '<div class="class-blank"><strong>Paused</strong></div>';
  const visual=f.art?'<div class="class-art">'+f.art+'</div>':'';
  const reading=f.reading&&f.reading!==f.q?'<span class="class-sr">'+e(f.reading)+'</span>':'';
  const question=reading?'<span aria-hidden="true">'+(f.fraction?view.fractionNotation(f.q):e(f.q))+'</span>'+reading:e(f.q);
  const options=f.options?'<div class="class-choice">'+e(f.choice)+'</div><ol class="class-options">'+
   f.options.map(t=>'<li>'+(f.equations?'<span aria-hidden="true">'+e(t)+'</span><span class="class-sr">'+e(digital.words(t))+'</span>':e(t))+'</li>').join('')+'</ol>':'';
  const help=f.guide?'<div class="class-cue"><strong>'+e(f.tag)+'</strong> '+e(f.guide)+'</div>':'';
  const proof=f.proof?'<div class="class-proof">'+e(f.proof)+'</div><div class="class-method">'+e(f.method)+'</div>':'';
  const answer=f.answer!==undefined?'<div class="class-answer">'+e(f.answer)+'</div>':'';
  const section=f.section?'<div class="class-section"><strong>'+e(f.section.title)+'</strong> '+e(f.section.directions)+'</div>':'';
  return '<article class="class-face'+(f.large?' class-large':'')+'">'+
   '<div class="class-top"><strong>'+e(f.label)+'</strong><span class="class-signal'+(f.respond?' respond':'')+'">'+e(f.message)+'</span></div>'+section+
   '<div class="class-content'+(visual?' class-pair':'')+'"><div>'+
   '<h2 class="class-q'+(f.q.length>20?' class-story':'')+'">'+question+'</h2>'+help+options+proof+answer+'</div>'+visual+
   '</div></article>';
 }
 function coaching(s,plan){
  const item=current(s);
  if(item.kind==='break')return 'Pause for a stretch or a familiar counting activity. Leave time before the next try.';
  const c=getCard(plan,item),move=moves(c)[s.part];
  if(s.signal)return 'Listen for the group response. Invite more than one way to show the thinking.';
  if(move.kind==='compare')return 'Point to what stayed the same. Ask the learner to point to the change and explain its effect before showing either solution.';
  if(move.kind==='solution')return 'Show each move. Hide the solution and repeat the question together. Then ask for a fresh response.';
  if(move.kind==='column'&&move.column.inverse)return 'Name what the box stands for. Have the learner tell you why this operation finds it.';
  if(move.kind==='column')return 'Point to this place. Have the learner tell you what the mark means before moving left.';
  if(move.kind==='shown')return 'Have the learner repeat the step. Ask how they know before moving on.';
  if(move.kind==='prompt')return 'Ask just this step. Wait, then signal. Check the response before you continue.';
  if(move.kind==='hint'||s.phase==='together')return 'Give the cue once. Guide a response together and then choose Try alone.';
  if(s.phase==='retry'||item.kind==='later')return 'Wait for a response without the cue. Ask how they decided what to do.';
  if(item.kind==='example')return 'Model the first move aloud. Advance one step at a time and explain the check.';
  if(c.written)return 'Ask the question. Model a response aloud when needed. Written keys stay private.';
  if(c.step==='together')return 'Ask everyone to think. Show the first step if needed. Give a clear signal for everyone to respond.';
  return 'Read the question. Pause for thinking time. Signal for a response using speech, pointing, writing or AAC.';
 }
 return {charted,ratings,label,question,key,getCard,begin,sequence,current,reset,jump,repeat,rate,targets,script,moves,event,frame,board,coaching};
}
if(typeof module==='object'&&module.exports)module.exports=createWorksheetTeaching;
