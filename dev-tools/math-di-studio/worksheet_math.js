// Teaching material for the worksheet builder. No test questions, results or
// learner information enter this catalog. The number limits preserve the skill.
const SheetMath=(()=>{
 const missing=typeof module==='object'&&module.exports?require('./missing_amounts.js'):MissingAmounts;
 const doubles=typeof module==='object'&&module.exports?require('./doubles_tasks.js'):DoubleTasks;
 const chunks=typeof module==='object'&&module.exports?require('./group_tasks.js'):GroupTasks;
 const wide=typeof module==='object'&&module.exports?require('./wide_tasks.js'):WideTasks;
 const columns=typeof module==='object'&&module.exports?require('./column_tasks.js'):ColumnTasks;
 const fractions=typeof module==='object'&&module.exports?require('./fraction_tasks.js'):FractionTasks;
 const allSkills=list=>list.concat([...fractions.skills,...columns.skills,...doubles.skills,...missing.skills,...wide.skills,...chunks.skills].filter(s=>!list.some(other=>other.id===s.id)));
 const ranges={
  ...fractions.ranges,...columns.ranges,...doubles.ranges,...missing.ranges,...wide.ranges,...chunks.ranges,
  parts:['Up to 8 objects','Up to 10 objects'],ten:['Start with 2–8','Start with 0–10'],
  teen:['11 to 16','11 to 19'],bridge:['Sums of 11–14','Sums of 11–18'],
  back:['Start at 11–14','Start at 11–18'],trade:['Totals up to 49','Totals up to 99'],
  groups:['Factors 2–5','Factors 2–10'],share:['Groups of 2–5','Groups of 2–10'],
  half:['Sets of 4–16','Sets of 4–40'],tenths:['2 to 8 tenths','0 to 10 tenths'],
  story:['Totals up to 12','Totals up to 30'],box:['Totals up to 12','Totals up to 30'],
  line:['Land by 8','Land by 10'],columns:['Sums up to 49','Sums up to 99'],
  unbundle:['Start below 40','Start below 100'],quarters:['Sets of 8–32','Sets of 8–80'],
  fraction:['Sets of 8–24','Sets of 8–48'],factor:['Factors 2–5','Factors 2–10']
 };
 function pool(id,level){
  if(chunks.ids.includes(id))return chunks.pool(id,level);
  if(wide.ids.includes(id))return wide.pool(id,level);
  if(missing.ids.includes(id))return missing.pool(id,level);
  if(doubles.ids.includes(id))return doubles.pool(id,level);
  if(columns.ids.includes(id))return columns.pool(id,level);
  if(fractions.ids.includes(id))return fractions.pool(id,level);
  const out=[];
  function add(a,b){out.push([a,b])}
  function table(lo,hi,y,z,fn){
   for(let a=lo;a<=hi;a++)for(let b=y;b<=z;b++)fn(a,b);
  }
  const max=level?10:5;
  switch(id){
   case 'parts':table(4,level?10:8,2,9,(a,b)=>{if(a>b)add(a,b)});break;
   case 'ten':table(10,10,level?0:2,level?10:8,add);break;
   case 'teen':table(10,10,1,level?9:6,add);break;
   case 'bridge':table(2,9,2,9,(a,b)=>{if(a+b>10&&a+b<=(level?18:14))add(a,b)});break;
   case 'back':table(11,level?18:14,2,9,(a,b)=>{if(a-b<10)add(a,b)});break;
   case 'trade':table(11,level?89:39,2,9,(a,b)=>{if(a%10+b>=10)add(a,b)});break;
   case 'groups':table(2,max,2,max,add);break;
   case 'share':case 'factor':table(2,max,2,max,(a,b)=>add(a*b,b));break;
   case 'half':table(2,level?20:8,2,2,(a,b)=>add(a*b,b));break;
   case 'tenths':table(level?0:2,level?10:8,10,10,add);break;
   case 'story':case 'box':table(5,level?30:12,2,28,(a,b)=>{if(a-b>=2)add(a,b)});break;
   case 'line':table(1,8,2,9,(a,b)=>{if(a+b<=(level?10:8))add(a,b)});break;
   case 'columns':table(11,level?88:38,11,level?88:38,(a,b)=>{
    if(a%10+b%10<10&&a+b<=(level?99:49))add(a,b);
   });break;
   case 'unbundle':table(20,level?99:39,2,9,(a,b)=>{if(a%10<b)add(a,b)});break;
   case 'quarters':table(2,level?20:8,4,4,(a,b)=>add(a*b,b));break;
   case 'fraction':table(2,level?12:6,2,3,(a,b)=>add(a*4,b));break;
   default:throw Error('Choose a Studio skill.');
  }
  return out;
 }
 // Use the same objects across skills. The quantities and the question
 // should tell the learner what to find, without a change of setting.
 function tiles(card){
  const {id,a,b,n}=card;
  const color=(v,name)=>v+' '+name+(v===1?' tile':' tiles');
  function story(){
   switch(id){
    case 'wideAdd':case 'carryPlaces':case 'doubles':case 'nearDoubles':case 'columns':case 'regroupAdd':case 'trade':case 'teen':case 'bridge':
     return 'I have '+color(a,'blue')+' and '+color(b,'green')+'. How many tiles do I have in all?';
    case 'wideSubtract':case 'tradePlaces':case 'crossZeros':case 'unbundle':case 'regroupSubtract':case 'columnSubtract':case 'back':case 'parts':
     return 'I have '+a+' tiles. I use '+b+' of them. How many tiles are left?';
    case 'line':
     return 'Start on tile '+a+' of a number line. Jump '+b+' spaces right. Which tile do you land on?';
    case 'ten':
     return 'My tray holds 10 tiles. It has '+b+' now. How many more tiles will fit?';
    case 'box':
     return 'I have '+a+' tiles. '+b+' are loose. All the others are in a bag. How many are in the bag?';
    case 'story':
     return 'I had '+b+' tiles. I got more. Now I have '+a+' tiles. How many tiles did I get?';
    case 'groups':
     return 'I fill '+a+' trays with '+b+' tiles on each tray. How many tiles are there in all?';
    case 'factor':case 'share':
     return 'I fill '+b+' trays equally with '+a+' tiles in all. How many tiles are on each tray?';
    case 'half':case 'quarters':case 'fraction':{
     const size=id==='half'?'Half':id==='quarters'?'One fourth':b+'/4';
     return size+' of the '+a+' tiles are blue. How many tiles are blue?';
    }
    case 'tenths':
     return 'Of 10 tiles, '+a+(a===1?' is':' are')+' blue. What percent of the tiles are blue?';
    default:throw Error('Choose a skill with a tile story.');
   }
  }
  return {...card,q:story(),unit:id==='line'?'':id==='tenths'?'%':n===1?'tile':'tiles'};
 }
 // All versions of a question, including its coaching cue and worked key,
 // come from the same operands. A story includes the unit on the teacher key.
 function make(id,[a,b],style=0){
  if(chunks.ids.includes(id))return chunks.make(id,[a,b],style);
  if(missing.ids.includes(id))return missing.make(id,[a,b],style);
  if(style===3&&!fractions.ids.includes(id))return tiles(make(id,[a,b],1));
  if(wide.ids.includes(id))return wide.make(id,[a,b],style);
  if(doubles.ids.includes(id))return doubles.make(id,[a,b],style);
  if(columns.ids.includes(id))return columns.make(id,[a,b],style);
  if(fractions.ids.includes(id))return fractions.make(id,[a,b],style);
  const sum=a+b,diff=a-b,prod=a*b,div=a/b,ones=a%10+b%10;
  function item(n,math,proof,method,cue,stories,unit='',op=''){
   const q=style?stories[style-1]:math;
   return {id,a,b,n,math,q,proof,method,cue,unit:style?unit:id==='tenths'?'%':'',op:style?'':op};
  }
  switch(id){
   case 'parts':return item(diff,a+' − '+b+' = □',a+' − '+b+' = '+diff,
    'Count what stays. Check '+b+' + '+diff+' = '+a+'.','Cover the part that moves away.',
    ['Of '+a+' tiles, '+b+' go in a bag. How many stay out?', 'I move '+b+' of my '+a+' tiles. How many stay in place?'],'tiles','−');
   case 'ten':return item(diff,b+' + □ = 10',b+' + '+diff+' = 10',
    'Count the empty spaces. 10 − '+b+' = '+diff+'.','Fill a frame of ten. Count the empty spaces.',
    ['A sheet holds 10 stars. It has '+b+' now. How many more will fit?', 'I need 10 stars. I have '+b+'. How many more do I need?'],'stars');
   case 'teen':return item(sum,'10 + '+b+' = □','10 + '+b+' = '+sum,
    'Keep the ten. Count on '+b+' from 10 to reach '+sum+'.','Keep the full ten together.',
    ['One pack has 10 pens. Add '+b+' more. How many pens in all?', 'I have 10 pens. I buy '+b+' more. How many do I have now?'],'pens','+');
   case 'bridge':return item(sum,a+' + '+b+' = □',a+' + '+b+' = 10 + '+(sum-10)+' = '+sum,
    'Take '+(10-a)+' from '+b+' to fill ten. Count on '+(sum-10)+' more.','Make ten first. What is left to add?',
    ['Join '+a+' green beads and '+b+' red beads. How many beads in all?', 'A string has '+a+' beads. Add '+b+' more. How many beads now?'],'beads','+');
   case 'back':return item(diff,a+' − '+b+' = □',a+' − '+b+' = 10 − '+(10-diff)+' = '+diff,
    'Take away '+(a-10)+' to reach ten. Then take away '+(10-diff)+' more.','Subtract to ten. What is left to take away?',
    ['I have '+a+' clips. I lend '+b+'. How many clips do I keep?', 'A box has '+a+' clips. I use '+b+'. How many clips remain?'],'clips','−');
   case 'trade':return item(sum,a+' + '+b+' = □',a+' + '+b+' = '+sum,
    a%10+' + '+b+' = '+ones+'. Trade 10 ones for a ten. Keep '+ones%10+' loose.','Can you bundle ten ones?',
    ['A basket has '+a+' pears. Add '+b+'. How many pears now?', 'We pick '+a+' pears, then '+b+' more. How many pears in all?'],'pears','+');
   case 'groups':return item(prod,a+' × '+b+' = □',a+' × '+b+' = '+prod,
    'Make '+a+' rows of '+b+'. Check '+prod+' ÷ '+a+' = '+b+'.','Draw one row for each group.',
    ['Pack '+a+' bags with '+b+' rolls each. How many rolls in all?', 'Each tray holds '+b+' rolls. How many rolls fill '+a+' trays?'],'rolls','×');
   case 'share':return item(div,a+' ÷ '+b+' = □',a+' ÷ '+b+' = '+div,
    'Share into '+b+' equal sets. Check '+b+' × '+div+' = '+a+'.','Deal one to each set until none remain.',
    ['Share '+a+' stamps equally among '+b+' friends. How many per friend?', 'Place '+a+' stamps in '+b+' equal rows. How many in each row?'],'stamps','÷');
   case 'half':return item(div,'1/2 of '+a+' = □',a+' ÷ 2 = '+div,
    'Check both halves. '+div+' + '+div+' = '+a+'.','Make two equal parts. Count one.',
    ['Half of '+a+' seats are empty. How many seats are empty?', 'A room has '+a+' seats. Half are blue. How many seats are blue?'],'seats');
   case 'tenths':return item(a*10,(a/10).toFixed(1)+' = □%',a+'/10 = '+(a*10)+'/100 = '+(a*10)+'%',
    'Each tenth is ten hundredths. '+a+' × 10 = '+(a*10)+'.','How many hundredths are in each tenth?',
    [a+' of 10 equal strips are red. What percent is red?', 'A tank is '+a+'/10 full. What percent is full?'],'%');
   case 'story':return item(diff,b+' + □ = '+a,a+' − '+b+' = '+diff,
    'Start + change = end. '+b+' + '+diff+' = '+a+'.','Mark the start and the end. Find the change.',
    ['There were '+b+' cats. More arrived. Now there are '+a+'. How many arrived?', 'I saw '+b+' cats. Some joined them. I now see '+a+'. How many joined?'],'cats');
   case 'box':return item(diff,'□ + '+b+' = '+a,a+' − '+b+' = '+diff,
    'Put it back. '+diff+' + '+b+' = '+a+'.','Which number is the whole?',
    ['A bag and '+b+' loose coins make '+a+' coins. How many are in the bag?', 'I have '+a+' coins. I see '+b+'. How many coins are hidden?'],'coins');
   case 'line':return item(sum,a+' + '+b+' = □',a+' + '+b+' = '+sum,
    'First land on '+(a+1)+'. After '+b+' jumps land on '+sum+'.','Count spaces after the start.',
    ['Start on '+a+'. Jump '+b+' spaces right. Where do you land?', 'A piece starts at '+a+' and moves '+b+' spaces right. Which number is it on?'],'','+');
   case 'columns':return item(sum,a+' + '+b+' = □',a+' + '+b+' = '+sum,
    'Ones add to '+ones+'. Tens add to '+Math.floor(sum/10)+'. Read both places.','Add ones to ones and tens to tens.',
    ['Count '+a+' big bags and '+b+' small bags. How many bags in all?', 'We pack '+a+' bags, then '+b+' more. How many bags in all?'],'bags','+');
   case 'unbundle':return item(diff,a+' − '+b+' = □',a+' − '+b+' = '+diff,
    'Open one ten. '+(a%10+10)+' − '+b+' = '+diff%10+'. Keep '+Math.floor(diff/10)+(Math.floor(diff/10)===1?' ten.':' tens.'),'Exchange one ten for ten ones.',
    ['I sell '+b+' of my '+a+' plants. How many plants remain?', 'A row has '+a+' plants. Move '+b+' away. How many plants remain?'],'plants','−');
   case 'quarters':return item(div,'1/4 of '+a+' = □',a+' ÷ 4 = '+div,
    'Make four equal parts. Check 4 × '+div+' = '+a+'.','Count one of four equal groups.',
    ['A quarter of '+a+' kites are red. How many are red?', 'We sell a quarter of '+a+' kites. How many kites do we sell?'],'kites');
   case 'fraction':return item(a/4*b,b+'/4 of '+a+' = □',a+' ÷ 4 = '+a/4+'     ·     '+a/4+' × '+b+' = '+(a/4*b),
    'One quarter is '+a/4+'. Count '+b+' of those parts.','Find one quarter first.',
    [b+'/4 of '+a+' flags are striped. How many are striped?', 'We hang '+b+'/4 of '+a+' flags. How many flags do we hang?'],'flags');
   case 'factor':return item(div,b+' × □ = '+a,a+' ÷ '+b+' = '+div,
    'Put the factor back. '+b+' × '+div+' = '+a+'.','Share the product into equal rows.',
    ['There are '+a+' seats in '+b+' equal rows. How many seats per row?', b+' equal sections hold '+a+' seats in all. How many in each section?'],'seats');
   default:throw Error('Unknown skill.');
  }
 }
 // These questions elicit intermediate quantities. Derive their private
 // answers from the actual card so changes of version or numbers stay in sync.
 // Keep the spoken routine, the step prompts and the chosen representation
 // together. Preserve any teacher-authored cue or hint.
 function onLine(c){
  const {a,b,n}=c;
  const script={
   parts:['Start at the whole. Jump left by the part taken away.',
    'Start at '+a+'. Move '+b+' left to '+n+'. Check by adding '+b+' back.'],
   ten:['Count spaces from the given number to ten.',
    b===10?'Start at ten. It takes zero jumps to reach ten.':'Start at '+b+'. Count '+n+' space'+(n===1?'':'s')+' right to reach ten.'],
   teen:['Start at ten. Count on to the right.',
    'Start at ten. Jump '+b+' right to reach '+n+'.'],
   bridge:['Jump to ten. How much farther will you go?',
    'Jump '+(10-a)+' right to ten. Move '+(n-10)+' more to reach '+n+'.'],
   back:['Jump back to ten. How much farther will you go?',
    'Jump '+(a-10)+' left to ten. Move '+(10-n)+' more to reach '+n+'.'],
   line:['Start at the first number. Count each space you cross.',c.method]
  }[c.id];
  if(!script)return;
  c.baseCue??=c.cue;
  if(c.tip&&c.tip===c.cue)c.tip=script[0];
  [c.cue,c.method]=script;
 }
 function prompts({id,a,b,jumps}){
  if(chunks.ids.includes(id))return chunks.prompts({id,a,b});
  if(wide.ids.includes(id))return wide.prompts({id,a,b});
  if(missing.ids.includes(id))return missing.prompts({id,a,b});
  if(doubles.ids.includes(id))return doubles.prompts({id,a,b});
  if(columns.ids.includes(id))return columns.prompts({id,a,b});
  if(fractions.ids.includes(id))return fractions.prompts({id,a,b});
  const pair=(q,x,r,y)=>[{q,answer:String(x)},{q:r,answer:String(y)}];
  const ones=a%10+b%10;
  if(jumps){
   if(id==='parts')return pair('Where do you start?',a,'How far left will you move?',b);
   if(id==='ten')return pair('Where do you start?',b,'Where should you end?',10);
   if(id==='teen')return pair('Where do you start?',10,'How far right will you move?',b);
  }
  switch(id){
   case 'parts':return pair('How many did you start with?',a,'How many move away?',b);
   case 'ten':return pair('How many spaces are in a full frame?',10,'How many are already filled?',b);
   case 'teen':return pair('How many full tens are there?',1,'How many extra ones?',b);
   case 'bridge':return pair('How many more does '+a+' need to make ten?',10-a,'How many of the '+b+' are left to add?',a+b-10);
   case 'back':return pair('How many do you take away to reach ten?',a-10,'How many more must you take away?',b-(a-10));
   case 'trade':return pair('Add the ones. How many in all?',ones,'Trade ten ones. How many loose ones remain?',ones-10);
   case 'groups':return pair('How many in each group?',b,'How many in the first two groups?',2*b);
   case 'share':return pair('How many groups share the set?',b,'Give each group one. How many are left?',a-b);
   case 'half':return pair('How many in the whole set?',a,'To find half, how many equal groups do you need?',2);
   case 'tenths':return pair('How many tenths are shown?',a,'How many hundredths are in each tenth?',10);
   case 'story':return pair('How many at the start?',b,'How many at the end?',a);
   case 'box':return pair('What is the whole?',a,'Which part do you know?',b);
   case 'line':return pair('Where do you land after one jump?',a+1,'How many jumps are left?',b-1);
   case 'columns':return pair('How many ones in all?',ones,'How many tens in all?',Math.floor(a/10)+Math.floor(b/10));
   case 'unbundle':return pair('Open one ten. How many ones now?',10+a%10,'How many tens are still bundled?',Math.floor(a/10)-1);
   case 'quarters':return pair('How many in the whole set?',a,'To find a quarter, how many equal groups do you need?',4);
   case 'fraction':return pair('How many are in one fourth?',a/4,'How many fourths will you use?',b);
   case 'factor':return pair('What is the product?',a,'How many equal rows will you make?',b);
   default:throw Error('Choose a Studio skill for automatic steps.');
  }
 }
 return {groups:chunks,wide,missing,doubles,columns,fractions,allSkills,ranges,pool,make,prompts,onLine};
})();
if(typeof module==='object'&&module.exports)module.exports=SheetMath;
