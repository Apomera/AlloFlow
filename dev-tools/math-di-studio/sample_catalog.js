// Build the searchable text from student questions and the support choices.
// The teacher key, solutions and any incoming work are outside the index.
const SampleCatalog=(()=>{
 const topics={
  add:'Addition',subtract:'Subtraction',place:'Place value',
  multiply:'Multiplication',divide:'Division',fractions:'Fractions'
 };
 const supports={
  compare:'Compare examples',decision:'Decide first',guided:'Step prompts',options:'Answer choices',chosen:'Hand-picked choices',
  request:'Help on request',exit:'Exit check',section:'Sections',stories:'Story problems',
  digits:'Place-value columns',models:'Worked examples',blocks:'Tens and ones blocks',frames:'Ten-frames',jumps:'Number line jumps',
  arrays:'Arrays and sharing charts',amounts:'Missing amounts',paired:'Paired rows',counters:'Counters',strips:'Fraction strips',grid:'Grid paper',pad:'Math pad'
 };
 const groups=[['Math',topics],['Teaching and tools',supports]];
 const synonyms={
  add:'add plus sum total',subtract:'subtract minus difference take away',
  digits:'lined up digits vertical columns stack stacked borrow carry hundreds thousands regroup across zero',place:'two digit 2 digit regroup regrouping rods trade tens ones',
  multiply:'times factors total equal groups multiply',divide:'share sharing divide how many groups',
  fractions:'numerator denominator equivalent',decision:'first move before solving',
  request:'optional reveal digital hints',options:'multiple choice select pick',chosen:'custom hand picked alternatives distractors explain reason check',
  arrays:'five rows groups bar bars sharing tens ones partial products distributive property partial quotients regroup trade',amounts:'missing number unknown inverse fact family amounts start change total groups',paired:'doubles double near doubles pairs partners one more dots counters',section:'parts sections',grid:'writing square grid columns line up digits',pad:'keypad symbols keyboard'
 };
 const normalize=text=>text.normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f]/g,'')
  .replace(/[−–-]/g,' ').replace(/[^\p{L}\p{N}□+×÷/=<>%]+/gu,' ').trim();
 function describe(set,plan,skills,view,digital){
  const {s,cards}=plan,filters=new Set();
  const skillNames=new Map(skills.map(({id,title})=>[id,title]));
  const vocabulary=[set.name,set.description,plan.title,set.code,plan.directions,skillNames.get(s.skill)];
  const has=(key,ok=true)=>{if(ok)filters.add(key)};
  function classify(id,expression=''){
   if(skillNames.has(id))vocabulary.push(skillNames.get(id));
   if(['half','tenths','quarters','fraction','makeWhole','equivalent','compareHalf'].includes(id)){
    has('fractions');return;
   }
   has('place',['splitTimes','shareTens','shareTrade','wideAdd','carryPlaces','wideSubtract','tradePlaces','crossZeros','columns','trade','unbundle','regroupAdd','columnSubtract','regroupSubtract'].includes(id));
   has('add',['doubles','nearDoubles','bridge','columns','regroupAdd'].includes(id)||expression.includes('+'));
   has('subtract',['back','unbundle','columnSubtract','regroupSubtract'].includes(id)||expression.includes('−'));
   has('multiply',['groups','factor'].includes(id)||expression.includes('×'));
   has('divide',id==='share'||expression.includes('÷'));
  }
  classify(s.skill);
  has('models',plan.model||cards.some(c=>c.demo));has('pad',s.digital?.pad===true);
  has('section',plan.parts?.length>1);
  const support=cards.map((c,i)=>digital.aids(plan,i,view));
  const questions=cards.map((c,i)=>{
   classify(c.id,c.math||'');
   const {tool,optional}=support[i];
   const info=digital.matInfo(c,tool);
   has('amounts',['startMinus','missingTake','startDivide','missingGroups'].includes(c.id));
   has('arrays',!!info.groupTask);has('paired',!!info.paired);has('frames',!!info.frames);
   if(['digits','jumps','blocks','counters','strips'].includes(tool))has(tool);
   has('chosen',!!c.customChoices);has('decision',!!c.decision);has('guided',!!c.prompts&&!c.decision);has('options',!!c.options);
   has('request',optional);has('exit',c.step==='exit');has('compare',!!c.demo?.comparison);
   has('grid',view.writing.settings(s,c).kind==='grid');has('stories',!!c.math&&c.q!==c.math&&!c.written);
   const stage=view.stepLabel(c);
   vocabulary.push(c.q,stage,c.section?.title||'');
   return {q:c.q,stage};
  });
  const tags=Array.from(filters);
  for(const key of tags)vocabulary.push(topics[key]||supports[key],synonyms[key]||'');
  const mode=support[0].optional?'Open help on request':support[0].tip?'First hint shown':
   support[0].tool!=='none'?'First mat shown':'Start independently';
  return {name:set.name,skill:skillNames.get(s.skill),mode,tags,questions,text:normalize(vocabulary.concat(mode).join(' '))};
 }
 function matches(record,search,filter){
  if(filter&&!record.tags.includes(filter))return false;
  return normalize(search).split(' ').every(word=>record.text.includes(word)||
   word.length>4&&word.endsWith('s')&&record.text.includes(word.slice(0,-1)));
 }
 return {describe,matches,groups};
})();
if(typeof module==='object'&&module.exports)module.exports=SampleCatalog;
