// A teacher can start from an observed action or a specific problem.
// The catalog never classifies a learner, imports a response or stores a search.
function createSkillGuide(sheets,math,skills,notes){
 const topics=['Counting and tens','Addition','Subtraction and missing parts','Equal groups','Fractions and percent'];
 // Skill, topic, example operands, observable action, useful search terms,
 // one way to extend the task. The shared lesson notes supply the earlier idea.
 const descriptions=[
  ['parts',0,[7,3],'Counts the objects moved away when asked how many remain.',
   'split subtract take away left remaining counters minus difference objects part whole','ten'],
  ['line',0,[3,4],'Counts the starting point as the first jump.',
   'start space jumps marks tick count on number line off by one skip forward addition land','doubles'],
  ['ten',0,[10,6],'Counts the filled spaces instead of the empty spaces needed to make ten.',
   'ten frame friends number bond pairs to 10 missing number addend complement holes','teen'],
  ['teen',0,[10,4],'Counts the full ten as one more object beside the loose ones.',
   'teen numbers 11 12 13 14 15 16 17 18 19 bundle groups of ten place value','columns'],
  ['doubles',1,[4,4],'Counts one row and stops even though there are two matching rows.',
   'double equal pair same addend twice count by twos two rows plus','nearDoubles'],
  ['nearDoubles',1,[6,7],'Finds the double and leaves out the one extra counter.',
   'near doubles almost double plus one addend neighbor odd unpaired extra','bridge'],
  ['bridge',1,[8,5],'Fills the first ten and counts the entire second group again.',
   'add crossing ten bridge break apart split addend two frames sum make 10','trade'],
  ['columns',1,[23,14],'Adds a tens digit to a ones digit when lining up the numbers.',
   'addition without regrouping no carrying place value columns line up align two digit blocks sum','regroupAdd'],
  ['trade',1,[27,6],'Writes both digits of the ones total under the ones column.',
   'addition two digit plus one digit regroup exchange carry carrying place value bundle blocks','regroupAdd'],
  ['regroupAdd',1,[28,17],'Trades ten ones but misses the new ten when adding the tens.',
   'addition two digit plus two digit sum regroup exchange carry carrying columns place value blocks','regroupSubtract'],
  ['wideAdd',1,[324,153],'Lines up the left ends when the addends have different lengths.',
   'addition plus no regrouping without carrying place value columns hundreds thousands three four digit align vertical','carryPlaces'],
  ['carryPlaces',1,[248,167],'Leaves out a new hundred when several columns need regrouping.',
   'addition carrying carry regroup across places place value vertical columns hundreds thousands three four digit sum','tradePlaces'],
  ['back',2,[13,6],'Stops at ten even when there is more to take away.',
   'subtraction crossing ten take away minus bridge break apart teens count back two frames','unbundle'],
  ['columnSubtract',2,[47,23],'Loses track of which digit to subtract in each column.',
   'two digit subtraction without regrouping no borrowing place value columns difference blocks','regroupSubtract'],
  ['unbundle',2,[32,5],'Adds ten loose ones but keeps all the original tens.',
   'two digit minus one digit subtract borrowing exchange regrouping open a ten rename take away blocks','regroupSubtract'],
  ['regroupSubtract',2,[42,17],'Subtracts the smaller digit from the larger digit in every column.',
   'two digit subtraction borrowing regroup exchange open a ten reverse ones place value blocks takes big minus little bottom from top','columnSubtract'],
  ['wideSubtract',2,[764,231],'Moves a digit one place left when subtracting a shorter number.',
   'subtraction minus without borrowing no regrouping vertical columns hundreds thousands three four digit place value','tradePlaces'],
  ['tradePlaces',2,[632,257],'Subtracts from the original digit after trading one of its groups.',
   'subtraction regroup exchange borrowing place value vertical columns hundreds thousands three four digit adjacent','crossZeros'],
  ['crossZeros',2,[502,176],'Stops at a zero or writes ten in every place along a trade.',
   'subtraction minus regroup borrow borrowing through across zero zeros zeroes open trade multiple consecutive hundreds thousands three four digit columns place value','tradePlaces'],
  ['story',2,[11,7],'Adds the start to the end when asked how much changed.',
   'word problem story difference join result unknown change missing number addend second part how many more','box'],
  ['box',2,[12,5],'Adds the two visible numbers when the first part is missing.',
   'missing number addend unknown start first blank equation part part whole word problem fact family related facts','story'],
  ['startMinus',2,[5,7],'Subtracts the two parts to find how many there were before any left.',
   'subtraction start unknown beginning before missing number first minuend inverse join change fact family','missingTake'],
  ['missingTake',2,[12,7],'Gives the amount left when asked how many were taken.',
   'subtraction unknown amount removed middle number missing subtrahend taken difference what changed inverse fact family','startMinus'],
  ['startDivide',3,[3,4],'Divides the group count by the group size when the total is missing.',
   'division divide total unknown whole dividend missing number multiply inverse fact family equal groups','missingGroups'],
  ['missingGroups',3,[12,4],'Reports the size of one group when asked how many groups can be made.',
   'division divide missing number groups unknown divisor how many groups sharing grouping inverse fact family','startDivide'],
  ['groups',3,[3,4],'Adds the number of groups to the number in each group.',
   'multiply multiplication times product repeated addition equal sets rows arrays counters','share'],
  ['fiveGroups',3,[7,6],'Finds the amount in five groups but leaves out the remaining groups.',
   'multiply multiplication from five 5 rows array known fact split distributive property','splitTimes'],
  ['splitTimes',3,[23,4],'Multiplies the ones but adds an unmultiplied ten.',
   'multiply multiplication tens ones two digit factor partial products distributive property array 2 digit','shareTens'],
  ['shareTens',3,[84,4],'Shares the tens but gives each group all the ones.',
   'divide division equal groups share tens and ones two digits no regrouping no trade partial quotient','shareTrade'],
  ['shareTrade',3,[72,3],'Shares whole tens but leaves out a ten that needs to become ones.',
   'divide division exchange regroup trade leftover tens division quotient 2 digit one digit divisor partial quotients','splitTimes'],
  ['share',3,[12,3],'Reports the number of groups when asked how many in each.',
   'divide division sharing equally fair shares quotient groups counters distribute split','factor'],
  ['factor',3,[20,4],'Multiplies the visible factor and the product.',
   'unknown missing factor multiply multiplication times divide inverse facts family array rows counters','half'],
  ['half',4,[10,2],'Makes two piles of different sizes and calls one pile half.',
   'fraction one half 1/2 halves equal groups set objects sharing counters','quarters'],
  ['quarters',4,[12,4],'Makes four groups and reports four as the size of one group.',
   'fraction one fourth quarter 1/4 of a set groups objects division divide','fraction'],
  ['fraction',4,[20,3],'Finds one fourth but stops before counting all the requested fourths.',
   'fraction of a set two three fourths 2/4 3/4 quarter quarters groups numerator denominator','makeWhole'],
  ['makeWhole',4,[2,5],'Counts the shaded parts when asked how many more make one whole.',
   'fraction strip bar model equal length complete one whole missing numerator denominator complement','equivalent'],
  ['equivalent',4,[2,3],'Changes the denominator and keeps the same number of shaded pieces.',
   'equivalence equivalent fractions strip bar model missing numerator matching same length split in two','compareHalf'],
  ['compareHalf',4,[3,8],'Looks at the number of pieces without comparing the shaded lengths.',
   'benchmark compare fractions half 1/2 greater less than order signs strip bar model equal length','tenths'],
  ['tenths',4,[4,10],'Reads four tenths as four percent.',
   'percent percentage decimal place value equivalent fraction hundredths grid out of 100 0.4 40%','equivalent']
 ];
 const normalized=value=>value.normalize('NFKC').toLowerCase().replaceAll('⁄','/').trim();
 const clean=value=>math.wide.ungroup(normalized(value)).replace(/[\s]+/g,'').replace(/[_□]+/g,'?').replace(/[-–]/g,'−')
  .replace(/[x*]/g,'×').replace(/^\.([0-9])/,'0.$1').replace(/=\?%$/,'').replace(/=\??$/,'');
 const title=id=>skills.find(s=>s.id===id).title;
 const skip=new Set('a an and as at by class did do does for from had has he i in is it my not of on she student students the their they to use uses using was when with wrong'.split(' '));
 const words=value=>normalized(value).replace(/\b(carries|carried)\b/g,'carry').replace(/\b(borrows|borrowed)\b/g,'borrow').replace(/\b2[ -]digit/g,'two digit').replace(/\b1[ -]digit/g,'one digit')
  .replace(/\b3[ -]digit/g,'three digit').replace(/\b4[ -]digit/g,'four digit')
  .replace(/[^a-z0-9/.%]+/g,' ').split(' ').map(w=>w.replace(/\.$/,''))
  .filter(w=>w&&!skip.has(w)).map(w=>w.length>4?w.replace(/(?:ing|ed|s)$/,''):w);
 const records=descriptions.map(([id,topic,pair,notice,aliases,next])=>{
  const label=title(id),main=words(label),detail=words(notice),rest=words(aliases+' '+['counting tens','addition','subtraction','equal groups','fractions'][topic]);
  return {id,topic,pair,notice,next,label,main,detail,rest};
 });
 const byId=id=>records.find(r=>r.id===id);
 const same=(p,q)=>p[0]===q[0]&&p[1]===q[1];
 const lower=new Map(),facts=new Map();
 function levelOf(id,pair){
  if(math.wide.ids.includes(id))return math.wide.levelOf(pair[0]);
  if(!lower.has(id))lower.set(id,math.pool(id,0));
  return lower.get(id).some(p=>same(p,pair))?0:1;
 }
 function matching(key){
  if(!facts.size)for(const row of records){
   if(math.wide.ids.includes(row.id))continue;
   for(const pair of math.pool(row.id,1)){
    const card=math.make(row.id,pair);
    const name=clean(card.math);
    if(!facts.has(name))facts.set(name,[]);
    facts.get(name).push({...row,pair});
   }
  }
  return facts.get(key)||[];
 }
 function score(row,query){
  if(query.includes('miss')&&query.includes('number')&&!['box','story','ten','factor',...math.missing.ids].includes(row.id))return 0;
  let sum=0;
  for(const term of query){
   const hit=list=>list.some(w=>term.length>2?w.startsWith(term):term===w);
   const points=hit(row.main)?6:hit(row.detail)?4:hit(row.rest)?2:0;
   if(!points)return 0;
   sum+=points;
  }
  // Let a teacher ask explicitly for work without a trade.
  if(['columns','columnSubtract','wideAdd','wideSubtract'].includes(row.id)&&query.some(q=>/^(borrow|carry|regroup|trade)/.test(q))){
   if(!query.includes('without')&&!query.includes('no'))return 0;
   sum+=4;
  }
  return sum;
 }
 // In a bare fraction the numerator is not a dividend. Offer several ways
 // to work with that amount, and use a division sign for a quotient.
 function fractions(key){
  if(!/^\d{1,2}\/\d{1,2}$/.test(key))return;
  const [a,b]=key.split('/').map(Number);
  if(b<2||a>b)return;
  const rows=[];
  for(const id of math.fractions.ids)if(math.pool(id,1).some(pair=>same(pair,[a,b])))rows.push({...byId(id),pair:[a,b]});
  if(a===1&&b===2)rows.unshift(byId('half'));
  if(a===1&&b===4)rows.unshift(byId('quarters'));
  if(b===4&&(a===2||a===3))rows.unshift({...byId('fraction'),pair:[20,a]});
  return rows;
 }
 function search(value='',topic=''){
  const raw=normalized(value),terms=words(raw);
  const allowed=row=>topic===''||String(row.topic)===String(topic);
  const key=clean(raw);
  let fact=null,issue='',exact=[];
  if(/\d/.test(key)){
   const parts=fractions(key);
   if(parts)return {rows:parts.filter(allowed),total:parts.length,fraction:true};
   exact=matching(key);
   const binary=/^(?:\d+|\?)[+−×÷/](?:\d+|\?)(?:=(?:\d+|\?))?$/.test(key);
   if(binary)try{
    fact=sheets.ownFact(key,'Equation');
    const wider=math.wide.match(fact);
    if(wider)exact=[{...byId(wider.id),pair:wider.pair}];
    else if(!exact.length)exact=matching(clean(fact.math));
   }catch(e){
    // Keep invalid equations out of the generated and custom paths.
    issue=e.message;
   }
  }
  if(exact.length)return {exact:true,rows:exact.filter(allowed),total:exact.length};
  if(fact||issue)return {rows:[],fact,issue,total:0};
  const all=!raw?records:terms.length?records.map(row=>({row,points:score(row,terms)}))
   .filter(item=>item.points).sort((x,y)=>y.points-x.points).map(r=>r.row):[];
  const four={wideAdd:[3241,1536],carryPlaces:[1478,2595],wideSubtract:[7548,1236],tradePlaces:[4512,1384],crossZeros:[4003,1578]};
  const rows=all.filter(allowed).map(r=>terms.includes('four')&&terms.includes('digit')&&four[r.id]?{...r,pair:four[r.id]}:r);
  return {rows,total:all.length};
 }
 function lesson(row,current=null){
  const {id,pair}=row;
  const level=levelOf(id,pair);
  const d={...sheets.lessons.defaults(id,level),modelPair:pair.slice()};
  const plan=sheets.plan(sheets.lessons.build(d,current));
  const model=plan.model,first=plan.cards[0];
  const prompt=notes.guide(first,model);
  return {level,settings:d,plan,model,first,ask:prompt.ask,correct:prompt.model,
   expected:notes.detail(first),show:notes.detail(model),review:byId(prompt.review),next:byId(row.next)};
 }
 // An exact match might already be solved in a worked example, even in
 // reverse or as a related fact. Never substitute another question silently.
 function placement(current,card,row){
  const examples=current?[current.model,...current.cards.map(c=>c.demo)].filter(Boolean):[];
  const shown=c=>examples.some(example=>sheets.examples.conflict(c,example));
  if(!shown(card))return {row};
  const message='A worked example on this worksheet already shows this fact.';
  if(!row)return {message};
  const {id,pair}=row,level=levelOf(id,pair);
  const used=new Set(current.cards.map(sheets.lessons.identity));
  let best,score=Infinity;
  for(const alt of math.pool(id,level)){
   const distance=Math.abs(alt[0]-pair[0])+Math.abs(alt[1]-pair[1]);
   if(distance>=score)continue;
   const c=math.make(id,alt);
   if(!shown(c)&&!used.has(sheets.lessons.identity(c))){best=alt;score=distance}
  }
  if(!best)return {message};
  const other=math.make(id,best);
  return {row:{...row,pair:best},message:message+' A fresh question is '+other.math};
 }
 return {topics,records,byId,search,lesson,levelOf,placement};
}
if(typeof module==='object'&&module.exports)module.exports=createSkillGuide;
