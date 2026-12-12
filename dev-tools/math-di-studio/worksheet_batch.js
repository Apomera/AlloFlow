// Teacher-only, transactional changes. Start with an independent, fully
// specified copy so moving a mixed set never changes a positional default.
function createWorksheetBatch(sheets,math){
 const check=(ok,message='Choose a valid change.')=>{if(!ok)throw Error(message)};
 const fixed=m=>m.id==='own'||m.id==='written';
 const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 const customMats=['counterStock','counterGroups','digits','blockStart','jumps','strips'];
 const shared=m=>fixed(m)&&!['auto','none','skill'].includes(m.mat);
 const actions=['adjust','room','sections','keep','release','fresh','share','move','copy','parallel','remove'];
 function build(raw,selected,options){
  const s=sheets.editable(raw),{items,count}=s,plan=sheets.plan(s);
  const validIndex=i=>Number.isInteger(i)&&i>=0&&i<count;
  check(Array.isArray(selected)&&selected.length&&selected.every(validIndex),'Choose at least one problem.');
  const ids=[...new Set(selected)].sort((a,b)=>a-b),group=new Set(ids);
  const {action}=options||{};
  check(actions.includes(action));
  const skipped=[],changes=[],notes=new Set();
  const skip=(i,why)=>skipped.push({i,why});
  const change=(from,to=from)=>changes.push({from,to});
  let next=s;
  function insert(rows){
   const target=options.before??count;
   check(validIndex(target)||target===count,'Choose a position on the worksheet.');
   const keep=i=>action!=='move'||!group.has(i);
   const before=items.slice(0,target).filter((_,i)=>keep(i));
   const after=items.slice(target).filter((_,i)=>keep(i+target));
   const all=[...before,...rows,...after];
   check(all.length<=24,'That would make '+all.length+' problems. Select fewer to stay within 24.');
   next={...s,items:all,count:all.length};
   return before.length;
  }
  if(action==='room'){
   const {room}=options;
   check(room==='default'||room&&typeof room==='object'&&!Array.isArray(room),'Choose the space to use.');
   for(const i of ids){
    const m=items[i][4],prior=m.room;
    if(room==='default')delete m.room;
    else m.room=room;
    if(same(m.room,prior))skip(i,'Already set');
    else change(i);
   }
   if(s.digital?.work==='off'&&room.kind&&room.kind!=='none')notes.add('Digital notes are off. Turn them on in Digital HTML to include writing space there.');
  }else if(action==='sections'){
   const {section,page='same'}=options;
   check(['same','first','each','clear'].includes(page));
   check(['same','labels','clear'].includes(section)||section&&typeof section==='object'&&
    typeof section.title==='string'&&typeof section.directions==='string','Choose a section.');
   if(section?.title!==undefined&&(!section.title.trim()||section.title.length>42||section.directions.length>88))
    throw Error('Write a heading up to 42 characters and directions up to 88.');
   for(const i of ids){
    const m=items[i][4],before={...m};
    if(section==='clear')delete m.section;
    else if(section==='labels')m.section=sheets.sections.fromPhase(m.step);
    else if(section!=='same')m.section={title:section.title.trim(),directions:section.directions.trim()};
    if(page==='clear')delete m.pageBefore;
    else if(i&&page!=='same'&&(!group.has(i-1)||page==='each'&&!sheets.sections.same(m.section,items[i-1][4].section)))
     m.pageBefore=true;
    if(same(before,m))skip(i,'Already set');
    else change(i);
   }
   if(ids.some((i,j)=>j&&i!==ids[j-1]+1))notes.add('Separated selections can create more than one section.');
   if(section!=='same'&&items.some(t=>!t[4].section)&&items.some(t=>t[4].section))
    notes.add('Problems without a heading appear under Practice.');
  }else if(action==='copy'||action==='move'){
   const groupRows=ids.map(i=>items[i]);
   if(action==='copy'&&groupRows[0][4].pageBefore){
    const [a,b,style,hold,{pageBefore,...m}]=groupRows[0];
    groupRows[0]=[a,b,style,hold,m];
   }
   const start=insert(groupRows);
   if(action==='move'&&same(next.items,items))throw Error('Those problems are already there. Choose a different position.');
   ids.forEach((i,j)=>{if(action==='copy'||i!==start+j)change(i,start+j)});
   if(action==='copy'&&s.copies>1)notes.add('Flexible copies can have different numbers in later versions.');
  }else if(action==='remove'){
   check(ids.length<count,'Leave at least one problem on the worksheet.');
   next={...s,items:items.filter((_,i)=>!group.has(i)),count:count-ids.length};
   if(next.count===1)next.review='';
   ids.forEach(i=>change(i,null));
  }else if(action==='parallel'){
   const sources=ids.filter(i=>{
    if(!fixed(items[i][4]))return true;
    skip(i,'Teacher question');return false;
   });
   // Copy the mathematics and limits only. A saved hint, custom steps or a
   // teacher answer tied to the old numbers must never appear on a new fact.
   const rows=sources.map(i=>{
    const [,,style,,{id,level,bounds,room}]=items[i];
    const m={id,level,step:'turn',mat:'none',tip:'',prompts:'off',choiceCount:0,authored:true};
    if(bounds)m.bounds=bounds;
    if(room)m.room=room;
    return [null,null,style,false,m];
   });
   const start=insert(rows),positions=sources.map((i,j)=>start+j);
   next=sheets.lessons.allocate(next,positions);
   sources.forEach((i,j)=>change(i,positions[j]));
  }else if(action==='fresh'){
   const positions=ids.filter(i=>{
    if(!items[i][3])return true;
    skip(i,fixed(items[i][4])?'Teacher question':'Kept numbers');
    return false;
   });
   next=sheets.lessons.allocate(s,positions,{blocked:plan.cards,excludeOld:true});
   positions.forEach(i=>change(i));
  }else if(action==='keep'||action==='release'){
   const hold=action==='keep';
   for(const i of ids){
    const t=items[i],m=t[4];
    if(fixed(m))skip(i,'Teacher question');
    else if(!hold&&m.picks)skip(i,'Hand-picked choices need these numbers');
    else if(!hold&&Array.isArray(m.prompts))skip(i,'Written steps need these numbers');
    else if(t[3]===hold)skip(i,hold?'Already kept':'Already flexible');
    else{t[3]=hold;change(i)}
   }
  }else if(action==='share'){
   const source=items[options.source]?.[4];
   check(validIndex(options.source)&&source&&shared(source),'Choose a work mat from a teacher question.');
   for(const i of ids){
    const m=items[i][4];
    if(i===options.source){skip(i,'Source mat');continue}
    if(!fixed(m)){skip(i,'Studio problem');continue}
    if(source.mat==='digits'&&!sheets.digitMatch(plan.cards[i])){skip(i,'Needs addition or subtraction');continue}
    const before={...m};
    m.mat=source.mat;
    for(const k of customMats){
     if(Object.hasOwn(source,k))m[k]=source[k];
     else delete m[k];
    }
    if(m.digits?.width){
     m.digits={...m.digits,width:0};
     notes.add('The number of columns adjusts to each equation.');
    }
    if(same(before,m))skip(i,'Same mat');
    else{
     if(m.hideHelp)notes.add('Hidden mats stay hidden until you restore help.');
     if(!['auto','none'].includes(before.mat))notes.add('This replaces the existing mat on selected teacher questions.');
     m.authored=true;change(i);
    }
   }
  }else{
   const {phase='same',help='same',choices='same',style='same',steps='same'}=options;
   check(['same','none',...Object.keys(sheets.lessons.phases)].includes(phase)&&
    ['same','hide','show','guide'].includes(help)&&['same','default',0,2,3,4].includes(choices)&&
    ['same',0,1,2,3].includes(style)&&['same','default','off','skill','decision'].includes(steps));
   for(const i of ids){
    const t=items[i],m=t[4],before={...m},oldStyle=t[2];
    let reason='Already set';
    if(phase==='none')delete m.step;
    else if(phase!=='same')m.step=phase;
    if(help==='hide')m.hideHelp=true;
    else if(help!=='same'){
     delete m.hideHelp;
     if(help==='guide'&&!fixed(m)){
      if(!m.tip)m.tip=m.prompts==='decision'||steps==='decision'?sheets.decisions.cue(m.id):math.make(m.id,t).cue;
      if(['none','auto'].includes(m.mat)){
       const c=plan.cards[i];
       m.mat=c.digits?'digits':c.strips?'strips':c.blocks?'blocks':c.jumps?'jumps':c.counters?'counters':sheets.lessons.suggested(m.id);
      }
      if(!Array.isArray(m.prompts)&&m.prompts!=='decision')m.prompts='skill';
     }
    }
    if(choices!=='same'){
     if(m.id==='written'){reason='Written answer';notes.add('Written answers and custom choices stay as written.')}
     else if(m.picks){reason='Hand-picked choices';notes.add('Hand-picked choices stay in place. Use Edit on a problem to change them.')}
     else if(choices==='default')delete m.choiceCount;
     else{
      if(plan.cards[i].rank&&choices===4)notes.add('A comparison has three possible signs.');
      m.choiceCount=choices;
     }
    }
    if(style!=='same'){
     if(fixed(m)){reason='Teacher question';notes.add('Story changes apply to Studio problems only.')}
     else t[2]=style;
    }
    if(steps!=='same'){
     if(Array.isArray(m.prompts)){reason='Written steps';notes.add('Your written steps stay saved. Hide help to pause them.')}
     else if(fixed(m))reason='Teacher question';
     else if(steps==='default')delete m.prompts;
     else m.prompts=steps;
    }
    if(m.prompts==='decision'&&m.tip){
     if(m.bounds&&!before.authored&&m.tip===math.make(m.id,t).cue)m.tip=sheets.decisions.cue(m.id);
     if(m.tip!==sheets.decisions.cue(m.id))notes.add('Check that the current hints leave the first choice open.');
    }
    if(m.hideHelp&&(steps!=='same'||choices!=='same'))notes.add('Changed settings on hidden problems take effect when you restore help.');
    if(same(m,before)&&oldStyle===t[2])skip(i,reason);
    else{
     const {hideHelp:wasHidden,...prior}=before,{hideHelp:isHidden,...now}=m;
     if(!same(prior,now)||oldStyle!==t[2])m.authored=true;
     change(i);
    }
   }
  }
  const setup=changes.length?sheets.restore(next):null;
  return {setup,changes,skipped,notes:[...notes]};
 }
 return {build,actions,fixed,shared};
}
if(typeof module==='object'&&module.exports)module.exports=createWorksheetBatch;
