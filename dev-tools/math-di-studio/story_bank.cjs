'use strict';
const assert=require('node:assert/strict');
const {createHash}=require('node:crypto');

// Write each story around three named quantities. The selected slot supplies
// the question, the diagram and the unit for the answer, never a keyword rule.
const row=type=>(a,b,target,roles,unit,text)=>({type,a,b,target,labels:roles.split('|'),unit,text});
const parts=row('parts'),compare=row('compare'),groups=row('groups');
const quarters=(total,take,roles,unit,text)=>row('quarters')(total,take,2,roles,unit,text);
const percent=(tenths,target,roles,text)=>row('percent')(tenths,10-tenths,target,roles,'%',text);
const sets={
 parts:['Two parts, one collection','The first question asks about the whole tray. The second gives the whole tray and asks for one part.',
  parts(5,3,2,'Round beads|Square beads|All beads','beads','A tray holds [0] round beads and [1] square beads. How many beads are on the tray?'),
  parts(5,4,1,'Round beads|Square beads|All beads','square beads','A tray holds [2] beads. [0] are round and the rest are square. How many are square?'),
  parts(5,3,0,'Open boxes|Closed boxes|All boxes','open boxes','There are [2] boxes. [1] are closed. The rest are open. How many are open?'),
  parts(6,3,1,'Red clips|Blue clips|All clips','blue clips','Of [2] clips, [0] are red and the rest are blue. How many are blue?')],
 ten:['Fill a row','First both parts are given. Then the row size is given and one part is missing.',
  parts(6,4,2,'Full seats|Free seats|All seats','seats','A row has [0] full seats and [1] free seats. How many seats are in the row?'),
  parts(6,4,1,'Full seats|Free seats|All seats','free seats','A row has [2] seats. [0] are full. How many seats are free?'),
  parts(7,3,1,'Painted tiles|Plain tiles|All tiles','plain tiles','A strip has [2] tiles. [0] are painted. How many are still plain?'),
  parts(2,8,0,'Open spaces|Filled spaces|All spaces','open spaces','There are [2] spaces on a rack and [1] are filled. How many spaces are open?')],
 teen:['One ten and loose ones','A pack always holds ten. Find the whole collection first, then find just the loose ones.',
  parts(10,4,2,'In the pack|Loose cards|All cards','cards','A pack holds [0] cards. There are [1] loose cards too. How many cards are there?'),
  parts(10,6,1,'In the pack|Loose cards|All cards','loose cards','There are [2] cards. [0] are in a pack. How many are loose?'),
  parts(10,7,2,'On the strip|Loose stamps|All stamps','stamps','There are [1] loose stamps and [0] on a strip. How many stamps in all?'),
  parts(10,3,2,'Tied sticks|Loose sticks|All sticks','sticks','A bundle holds [0] sticks. Add [1] loose sticks. How many sticks now?')],
 bridge:['Who has more?','Both stories say “more.” In the first, Sol has the longer bar. In the second, Jo has the longer bar. Point to Sol’s bar before choosing a calculation.',
  compare(8,5,2,'Jo’s shells|Extra shells|Sol’s shells','shells','Jo has [0] shells. Sol has [1] more shells than Jo. How many shells does Sol have?'),
  compare(3,5,0,'Sol’s shells|Extra shells|Jo’s shells','shells','Jo has [2] shells. Jo has [1] more shells than Sol. How many shells does Sol have?'),
  compare(8,6,2,'Noa’s points|Extra points|Ari’s points','points','Ari has [1] more points than Noa. Noa has [0] points. How many points does Ari have?'),
  compare(9,7,2,'Red kite height|Extra height|Blue kite height','meters','A red kite is [0] meters above the ground. A blue kite is [1] meters higher. How high is the blue kite in meters?')],
 back:['Before and after','Taking away can leave the starting amount or the ending amount unknown. The starting amount includes both groups.',
  parts(9,5,0,'On the shelf now|Taken down|On the shelf at first','books','A shelf held [2] books. We took down [1]. How many books are on the shelf now?'),
  parts(8,5,2,'On the shelf now|Taken down|On the shelf at first','books','We took down [1] books. Now [0] books are on the shelf. How many were there at first?'),
  parts(6,9,0,'Cards left|Cards given away|Cards at first','cards','Luz had [2] cards and gave away [1]. How many cards does Luz have left?'),
  parts(7,5,0,'Boats at the dock|Boats that left|Boats at first','boats','At first [2] boats were at a dock. Then [1] sailed away. How many stayed at the dock?')],
 trade:['Build a larger collection','In the first story the delivery makes a new total. In the second the new total is already given.',
  parts(27,6,2,'At first|Delivered|After delivery','plants','A shop has [0] plants. A truck delivers [1] more. How many plants are there now?'),
  parts(21,6,0,'At first|Delivered|After delivery','plants','A truck delivers [1] plants. Now the shop has [2] plants. How many plants did it have at first?'),
  parts(38,5,2,'Already on board|New riders|Riders now','riders','A bus has [0] riders. Another [1] board. How many riders are on the bus now?'),
  parts(46,8,2,'Fiction books|Other books|All books','books','A shelf has [0] fiction books and [1] other books. How many books are on it?')],
 groups:['Groups or objects?','The same trays can tell us a total or the size of one group. Name the unit that the question needs.',
  groups(4,3,2,'Trays|Rolls per tray|All rolls','rolls','Each of [0] trays has [1] rolls. How many rolls are there in all?'),
  groups(4,5,1,'Trays|Rolls per tray|All rolls','rolls per tray','There are [2] rolls on [0] trays, with equal numbers on each tray. How many rolls are on one tray?'),
  groups(5,6,2,'Teams|Players per team|All players','players','Each team has [1] players. There are [0] teams. How many players are there?'),
  groups(3,7,2,'Boxes|Pens per box|All pens','pens','We pack [0] boxes with [1] pens in each box. How many pens did we pack?')],
 share:['Size or number of groups?','Both calculations use the same two numbers. In the first, four counts baskets. In the second, four counts pears per basket. The answer needs a different unit.',
  groups(4,6,1,'Baskets|Pears per basket|All pears','pears per basket','Split [2] pears equally among [0] baskets. How many pears are in one basket?'),
  groups(6,4,0,'Baskets|Pears per basket|All pears','baskets','Pack [2] pears with [1] pears in each basket. How many baskets do you fill?'),
  groups(3,7,1,'Friends|Tiles per friend|All tiles','tiles per friend','Share [2] tiles equally among [0] friends. How many tiles does each friend get?'),
  groups(5,4,1,'Bags|Plums per bag|All plums','plums per bag','Put [2] plums into [0] equal bags. How many plums go into each bag?')],
 half:['One half or the whole?','The first question gives the whole and asks for one half. The second gives one half and asks for the whole.',
  groups(2,6,1,'Equal parts|Flags in one half|All flags','flags','There are [2] flags. Half are green. How many flags are green?'),
  groups(2,7,2,'Equal parts|Flags in one half|All flags','flags','Half the flags are green. There are [1] green flags. How many flags are there in all?'),
  groups(2,9,1,'Equal parts|Beans in one half|All beans','beans','There are [2] beans. Half sprout. How many beans sprout?'),
  groups(2,11,1,'Equal parts|Seats in one half|All seats','seats','Half of the [2] seats are empty. How many seats are empty?')],
 tenths:['Filled or unfilled?','The decimal describes the same part. The first question asks about that part. The second asks about everything outside it.',
  percent(6,0,'Painted percent|Unpainted percent|Whole wall','A class has painted 0.[0] of a wall. What percent of the wall is painted?'),
  percent(6,1,'Painted percent|Unpainted percent|Whole wall','A class has painted 0.[0] of a wall. What percent of the wall is unpainted?'),
  percent(3,0,'Water percent|Air percent|Whole bottle','Water fills 0.[0] of a bottle. The rest is air. What percent of the bottle is water?'),
  percent(8,1,'Used percent|Unused percent|Whole roll','A team used 0.[0] of a roll of tape. What percent of the roll is unused?')],
 story:['How many joined?','Both stories describe more people arriving. The first asks for the new total. The second asks for the change.',
  parts(7,5,2,'Singers at first|New singers|Singers now','singers','There were [0] singers on stage. Then [1] more joined. How many singers are on stage now?'),
  parts(7,6,1,'Singers at first|New singers|Singers now','new singers','There were [0] singers on stage. More joined. Now there are [2]. How many singers joined?'),
  parts(9,8,1,'At the start|Arriving later|At the end','boats','At first [0] boats were in a bay. More arrived. There are [2] now. How many boats arrived later?'),
  parts(6,5,1,'Cans at first|Cans donated|Cans now','cans','A pantry has [2] cans after a donation. It had [0] cans before. How many cans were donated?')],
 box:['Which amount is hidden?','Read who has fewer. A known smaller amount can help you find a larger one. A known larger amount can help you find a smaller one.',
  compare(7,4,2,'Uma’s pins|Difference|Tao’s pins','pins','Uma has [0] pins. Uma has [1] fewer pins than Tao. How many pins does Tao have?'),
  compare(3,4,0,'Tao’s pins|Difference|Uma’s pins','pins','Uma has [2] pins. Tao has [1] fewer pins than Uma. How many pins does Tao have?'),
  compare(8,5,0,'Lee’s points|Difference|Maya’s points','points','Maya has [2] points. That is [1] more than Lee has. How many points does Lee have?'),
  compare(6,9,0,'Short strip|Difference|Long strip','centimeters','One strip is [2] centimeters long. It is [1] centimeters longer than another strip. How long is the other strip in centimeters?')],
 line:['Where did the jump end?','The starting point and the distance are different quantities. In the second story we know both ends and want the distance.',
  parts(3,4,2,'Starting number|Steps forward|Landing number','as the landing number','A piece starts at [0] on a number line. Move it [1] steps right. What number does it land on?'),
  parts(3,6,1,'Starting number|Steps forward|Landing number','steps','A piece starts at [0] and lands at [2] on a number line. How many steps right did it move?'),
  parts(2,6,2,'Starting number|Steps forward|Landing number','as the landing number','Start on square [0] of a numbered path. Move forward [1] spaces. What is the new number?'),
  parts(6,4,2,'Starting number|Steps forward|Landing number','as the landing number','A token is on number [0]. Slide it [1] marks to the right. Which number does it reach?')],
 columns:['Two amounts or a difference?','The same two collections appear in both stories. First find the combined total. Then find the gap between the two counts.',
  parts(34,12,2,'Blue tiles|Red tiles|All tiles','tiles','A mosaic uses [0] blue tiles and [1] red tiles. How many tiles does it use in all?'),
  compare(12,22,1,'Red tiles|Difference|Blue tiles','more blue tiles','A mosaic uses [2] blue tiles and [0] red tiles. How many more blue tiles than red tiles does it use?'),
  parts(42,25,2,'Morning|Afternoon|Whole day','tickets','A train sells [0] tickets in the morning and [1] tickets in the afternoon. How many tickets does it sell that day?'),
  compare(34,23,2,'First shelf|Extra books|Second shelf','books','One shelf has [0] books. A second shelf has [1] more books than the first. How many books are on the second shelf?')],
 unbundle:['Before a delivery or after?','The same delivery is added in both stories. In the second story, work back from the new total to find the earlier amount.',
  parts(42,7,2,'In stock at first|Delivered|In stock now','boxes','A store has [0] boxes. A truck brings [1] more. How many boxes does the store have now?'),
  parts(35,7,0,'In stock at first|Delivered|In stock now','boxes','A truck brings [1] more boxes. Now a store has [2]. How many boxes did it have at first?'),
  parts(48,5,0,'Paintings at first|Added paintings|Paintings now','paintings','A hall now has [2] paintings after [1] new ones were hung. How many paintings were there before?'),
  compare(25,6,0,'Short rope|Difference|Long rope','meters','A rope is [2] meters long. Another rope is [1] meters shorter. How long is the shorter rope in meters?')],
 quarters:['One quarter or four?','A quarter is one of four equal parts. Listen for whether the number describes a single part or the whole set.',
  groups(4,5,1,'Equal parts|Seeds in one quarter|All seeds','seeds','One quarter of [2] seeds sprouted. How many seeds sprouted?'),
  groups(4,6,2,'Equal parts|Seeds in one quarter|All seeds','seeds','One quarter of the seeds sprouted. That was [1] seeds. How many seeds were planted in all?'),
  groups(4,7,1,'Equal parts|Pages in one quarter|All pages','pages','A booklet has [2] pages. A quarter of the pages have pictures. How many pages have pictures?'),
  groups(4,9,1,'Equal parts|Seats in one quarter|All seats','seats','There are [2] seats. One quarter are by a window. How many seats are by a window?')],
 fraction:['How many quarters count?','Each tray holds the same number. First count two of the four trays, then count three. Keep the size of one quarter the same.',
  quarters(20,2,'All rolls|Quarters to count|Rolls sold','rolls','We split [0] rolls equally among four trays. We sell [1]/4 of the rolls. How many rolls do we sell?'),
  quarters(20,3,'All rolls|Quarters to count|Rolls sold','rolls','We split [0] rolls equally among four trays. We sell [1]/4 of the rolls. How many rolls do we sell?'),
  quarters(24,3,'All tiles|Quarters to count|Green tiles','green tiles','A path uses [0] tiles. Of these, [1]/4 are green. How many are green?'),
  quarters(32,2,'All seats|Quarters to count|Shaded seats','shaded seats','A stand has [0] seats. Exactly [1]/4 are in the shade. How many seats are in the shade?')],
 factor:['One row or how many rows?','Compare the units. Four can mean four rows or four objects in each row. Use the missing factor to name what the answer counts.',
  groups(4,7,1,'Rows|Chairs per row|All chairs','chairs per row','There are [2] chairs in [0] equal rows. How many chairs are in each row?'),
  groups(7,4,0,'Rows|Chairs per row|All chairs','rows','There are [2] chairs. Put [1] chairs in each row. How many rows does that make?'),
  groups(6,5,0,'Packets|Cards per packet|All cards','packets','Pack [2] cards into packets of [1] cards each. How many packets can you fill?'),
  groups(5,8,1,'Tables|Players per table|All players','players per table','There are [2] players at [0] tables with the same number at each table. How many players sit at each table?')]
};

function calculation(id,{type,a,b,target:t},n){
 const total=a+b,known=t===0?b:a;
 const jumps=(start,by,count)=>Array.from({length:count},(_,i)=>start+by*(i+1)).join(', ');
 if(type==='percent')return 'Count by tens to '+a*10+'%.'+(t?' Take that from 100%.':'');
 if(type==='quarters')return a+' ÷ 4 = '+a/4+'. Count '+b+' parts · '+jumps(0,a/4,b)+'.';
 if(type==='groups'){
  if(t===2)return Array(a).fill(b).join(' + ')+' = '+a*b;
  return 'Count by '+known+'s · '+jumps(0,known,n)+'. That took '+n+' steps.';
 }
 if(id==='line')return 'Start at '+a+'. Move right · '+jumps(a,1,b)+'.';
 if(t===2){
  if(b>=10)return (a-a%10)+' + '+(b-b%10)+' = '+(a-a%10+b-b%10)+'. Then add '+(a%10+b%10)+' ones.';
  const fill=10-a%10;
  if(b>fill)return a+' + '+fill+' = '+(a+fill)+'. Then add '+(b-fill)+'.';
  return 'Start at '+a+'. Count on · '+jumps(a,1,b)+'.';
 }
 if(known===10)return 'Set the ten aside. Count the '+n+' loose ones.';
 if(known>=10)return total+' − '+(known-known%10)+' = '+(total-known+known%10)+'. Then subtract '+known%10+'.';
 if(total>10&&total%10<known){
  const base=total-total%10,rest=known-total%10;
  if(base>10)return 'Open a ten · '+total+' = '+(base-10)+' + '+(10+total%10)+'. '+(10+total%10)+' − '+known+' = '+n%10+'.';
  return total+' − '+total%10+' = 10. Then take away '+rest+'.';
 }
 return 'Start at '+total+'. Count back · '+jumps(total,-1,known)+'.';
}
function prepare(id,s,seed){
 const {type,a,b,target:t,unit,labels}=s;
 const equal=type==='groups',fraction=type==='quarters',pct=type==='percent';
 const partsOfSet=equal&&['half','quarters'].includes(id);
 const full=equal?a*b:fraction?a/4*b:a+b;
 const values=[a,b,full];
 const n=pct?values[t]*10:values[t];
 const q=s.text.replace(/\[(\d)\]/g,(_,i)=>{
  assert(!(!pct&&Number(i)===t),'Answer inserted in '+s.text);
  return values[Number(i)];
 });
 const result=pct?n+'%':unit==='as the landing number'?'Landing number '+n:n+' '+unit;
 const mark=i=>i===t?'□':values[i];
 const known=t===0?b:a;
 let relation,expr,check,why,hint,alternatives;
 if(pct){
  relation='0.'+a+' = '+(t===0?'□%':a*10+'%');
  if(t===1)relation+=' · '+a*10+'% + □% = 100%';
  expr=t===0?a+' × 10':'100 − ('+a+' × 10)';
  check=a*10+'% + '+b*10+'% = 100%';
  why='Each tenth is ten percent. '+(t===0?'Count the marked tenths.':'Find what is left out of the full hundred percent.');
  hint='Does the question ask about the marked part or the rest? Trace a strip of ten equal spaces.';
  alternatives=[[a*10,a+' × 10'],[b*10,'100 − ('+a+' × 10)'],[a,a+' × 1']];
 }else if(fraction){
  relation='1/4 of '+a+' = '+a/4+' · '+b+' quarters = □';
  expr='('+a+' ÷ 4) × '+b;
  check=n+' + '+(a-n)+' = '+a+' · '+(4-b)+(b===3?' quarter remains.':' quarters remain.');
  why='I share the whole among four equal parts. I count '+b+' parts, with '+a/4+' in each.';
  hint='How many parts make the whole? How many of those parts does the question ask for?';
  alternatives=[[a/4,a+' ÷ 4'],[a-b,a+' − '+b]];
 }else{
  const missing=t!==2,op=equal?' × ':' + ';
  relation=mark(0)+op+mark(1)+' = '+mark(2);
  expr=missing?full+(equal?' ÷ ':' − ')+known:a+op+b;
  check=missing?a+op+b+' = '+full:full+(equal?' ÷ ':' − ')+a+' = '+b;
  if(type==='compare'){
   why=['I remove the gap from the longer bar to find the shorter amount.','I align the starts. The part that sticks out is the difference.','I add the gap to the shorter amount to get the longer one.'][t];
   hint='Who or what has the longer bar? Line up the starts and point to the gap.';
  }else if(equal){
   why=partsOfSet?'The whole has '+a+' equal parts. '+(missing?'I divide the total to find one part.':'I know one part, so I combine all '+a+' equal parts.'):
    ['I divide the total by the size of one group to count the groups.','I share the total among the groups to find how many are in one group.','I have '+a+' equal groups. I count '+b+' for each group.'][t];
   hint=partsOfSet?'How many equal parts make the whole? Is the given number one part or the whole?':
    'Do you need the total, the number of groups or the amount in each group?';
  }else if(id==='line'){
   why=missing?'I count the spaces from the start to the landing number.':'I count one step for each space I move right. The start is zero steps.';
   hint='Point to the start. Which number tells the distance? Which tells the landing point?';
  }else{
   why=missing?'I know the whole and one part. I take that part away to find the missing part.':'Both parts belong in the same whole. I combine them.';
   hint='Point to the whole and each part. Which of those quantities are you looking for?';
  }
  const x=missing?full:a,y=missing?known:b;
  const high=Math.max(x,y),low=Math.min(x,y);
  alternatives=[[high-low,high+' − '+low],[x+y,x+' + '+y],[x*y,x+' × '+y]];
 }
 // A wrong choice must not give the same numerical answer by a different method.
 const wrong=alternatives.filter(([v])=>v!==n).slice(0,2);
 assert.equal(new Set([n,...wrong.map(x=>x[0])]).size,3,q);
 assert.equal(new Set(labels).size,3,q);
 assert(Number.isSafeInteger(n)&&n>0&&n<=100&&q.endsWith('?')&&!/\[|\]|undefined/.test(q),q);
 const expressions=wrong.map(([,value])=>value);
 if(seed%2)expressions.reverse();
 expressions.splice(seed%3,0,expr);
 const order=[0,1,2].filter(i=>i!==t);
 if(seed%2)order.reverse();
 order.splice((Math.floor(seed/3)+2)%3,0,t);
 return {type,values,target:t,labels,unit,order,q,n,result,relation,expr,expressions,check,why,hint,work:calculation(id,s,n)};
}
function storyBank(lessons){
 const packs={},seen=new Set();
 for(const [i,l] of lessons.entries()){
  const {id}=l;
  if(!sets[id]){packs[id]=require('./skill_adapter.cjs').adaptedStoryPack(l);continue}
  const [title,contrast,...raw]=sets[id];
  assert.equal(raw.length,4);
  const cards=raw.map((r,j)=>prepare(id,r,[8,3,5,1][j]+i*7));
  for(const [j,c] of cards.entries()){
   assert(!seen.has(c.q),c.q);seen.add(c.q);
   // Change the unit in the division contrast. Each set also has a correct
   // proposal and a proposal with a numerical error on different turns.
   const shift=['share','factor'].includes(id)?1:i;
   const issue=j?(j-1+shift)%3:0;
   const other=c.target===1?0:1;
   const label=c.labels[issue===1?other:c.target];
   const value=c.n+(issue===2?(c.type==='percent'?10:1):0);
   c.proposal={label,value,issue};
  }
  packs[id]={id,title,contrast,cards};
 }
 assert.equal(lessons.length,Object.keys(packs).length);
 return {key:createHash('sha256').update(JSON.stringify(packs)).digest('hex'),packs};
}
module.exports=storyBank;
