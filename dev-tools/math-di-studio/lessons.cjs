'use strict';
// Each row contains a model, a guided example, a fresh try and two disjoint forms.
// The pair means (start, change), except where make() gives it a different meaning.
const skills = [
 ['parts','Split a set','Number sense',null,'75 83 94 52 63 84 72 95 61 73 82 93 64','There are 8 shells. Three are in a bag. How many are outside?',5],
 ['ten','Complete a ten','Number sense','parts','8 6 3 9 1 4 7 5 2 0 10 8 6','A box has ten spaces. Four are full. How many are empty?',6],
 ['teen','Build teen numbers','Place value','ten','3 6 4 9 2 5 1 8 7 0 6 3 4','One bundle has ten sticks. Seven sticks are loose. How many sticks?',17],
 ['bridge','Make ten to add','Addition','teen','85 97 83 96 77 84 66 74 88 95 76 93 65','Seven places are full. Five more people arrive. How many people altogether?',12],
 ['back','Subtract through ten','Subtraction','bridge','37 58 26 49 15 68 38 57 24 79 16 48 36','There are 15 apples. Eight are eaten. How many remain?',7],
 ['trade','Regroup ten ones','Place value','bridge','27:5 38:6 46:7 19:5 28:4 35:7 48:8 56:6 29:7 47:5 58:4 36:8 69:3','A shelf has 28 books. A teacher adds 6. How many books now?',34],
 ['groups','Count equal groups','Multiplication','line','34 43 25 32 44 53 24 55 42 35 62 33 54','Four bags have five marbles each. How many marbles?',20],
 ['share','Share equally','Division','groups','34 52 43 24 33 54 35 42 53 32 44 25 62','Share 18 tiles equally among three teams. How many per team?',6],
 ['half','Find half of a set','Fractions','share','6 4 7 2 9 3 5 8 1 10 11 12 13','Half of 18 plants bloom. How many bloom?',9],
 ['tenths','Connect tenths to percent','Decimals and percents','ten','3 7 4 9 2 6 1 5 8 0 10 3 7','A battery shows 0.6 of a full charge. What percent is that?',60],
 ['story','Find the change','Word problems','back','85 67 94 56 79 48 65 87 39 76 58 97 64','Eight birds sat on a fence. More landed. Now there are 14. How many landed?',6],
 ['box','Solve for a missing part','Pre-algebra','story','76 98 57 85 66 39 78 49 58 87 96 67 48','A mystery number plus 9 equals 14. What is the number?',5]
];
skills.push(
 ['line','Count on a number line','Number sense','parts','52 73 42 23 54 63 81 32 44 72 62 34 51','A game piece starts on 5. Move it forward 3 spaces. Where does it land?',8],
 ['columns','Add tens and ones','Place value','teen','23:14 32:25 41:16 24:13 52:26 14:34 33:42 61:18 12:63 44:21 35:24 51:37 22:46','There are 23 red beads and 15 blue beads. How many beads in all?',38],
 ['unbundle','Exchange a ten to subtract','Subtraction','trade','32:5 41:6 53:7 24:8 32:7 45:9 62:4 71:8 43:6 54:7 31:3 26:9 52:6','A box holds 42 pencils. A class takes 8. How many are left?',34],
 ['quarters','Find one quarter','Fractions','half','3 5 4 1 7 6 8 2 9 10 11 12 13','One quarter of 24 seats are empty. How many empty seats?',6],
 ['fraction','Find several equal parts','Fractions','quarters','34 23 35 22 36 24 33 27 38 25 32 26 37','A garden has 16 plants. Three quarters are herbs. How many herbs?',12],
 ['factor','Find a missing factor','Pre-algebra','share','34 52 45 24 33 54 35 42 53 32 44 25 62','Four equal trays hold 28 muffins in all. How many per tray?',7]
);
// The second try follows a brief interruption and never appears on the immediate check.
const retryCodes={parts:'96',ten:'2',teen:'7',bridge:'87',back:'47',trade:'39:4',
 groups:'63',share:'46',half:'10',tenths:'8',story:'69',box:'97',line:'43',
 columns:'53:14',unbundle:'63:8',quarters:'9',fraction:'28',factor:'46'};
function make(id,code){
 let [a,b]=code.split(code.includes(':')?':':'').map(Number);
 if(['ten','teen','half','tenths','quarters'].includes(id))a=Number(code);
 const part=(question,answer,repair)=>({question,answer,repair});
 const card=(q,n,model,steps,visual)=>({q,n,model,steps,visual});
 const dots=(m,n)=>['dots',m,n];
 const frame=(m,n)=>['frame',m,n];
 const product=a*b, sum=a+b;
 switch(id){
 case 'line':return card(a+' + '+b,sum,`I stand on ${a}. The start is zero jumps. I move right ${b} spaces and land on ${sum}.`,[
 part('Which number is the start?',a,'Find the first number. Keep a finger there.'),
 part('Where does the first jump land?',a+1,'Move one space right before counting one.'),
 part('Where do all the jumps end?',sum,'Count the spaces between marks. The starting mark is not a jump.')],['line',a,b]);
 case 'columns':{
  const t=Math.floor(a/10),u=Math.floor(b/10),ones=a%10+b%10;
  return card(a+' + '+b,sum,`I join ${a%10} ones and ${b%10} ones to make ${ones} ones. I join ${t} tens and ${u} tens to make ${t+u} tens. The total is ${sum}.`,[
  part('How many ones altogether?',ones,'Add only the digits in the ones column.'),
  part('How many tens altogether?',t+u,'Combine bundles with bundles. Count each bundle as one ten.'),
  part('What number do the tens and ones make?',sum,'Write the number of tens first and the number of ones beside it.')],['columns',a,b]);
 }
 case 'unbundle':{
  const t=Math.floor(a/10),ones=a%10+10;
  return card(a+' − '+b,a-b,`I have only ${a%10} loose ones. I open one ten. Now ${t-1} tens and ${ones} ones still make ${a}. I remove ${b} ones. I have ${a-b} left.`,[
  part('After opening one ten, how many bundles remain?',t-1,'Move one bundle out of the tens column.'),
  part('How many loose ones are there now?',ones,'Add ten loose ones to the ones already there.'),
  part('How many ones stay after subtracting?',ones-b,'Remove only the number requested from the loose ones.'),
  part('How many are left altogether?',a-b,'Combine the remaining bundles and loose ones. Leave the opened bundle out.')],['unbundle',t,a%10]);
 }
 case 'quarters':case 'fraction':{
  const size=id==='quarters'?a:b,take=id==='quarters'?1:a;
  const words=['','One quarter','Two quarters','Three quarters'][take];
  return card(words+' of '+(4*size),take*size,`I split ${4*size} into four equal rows. Each row has ${size}. I count ${take} ${take===1?'row':'rows'} to get ${take*size}.`,[
  part('How many equal rows make the whole?',4,'Quarters split one whole into four equal parts.'),
  part('How many objects are in one row?',size,'Share the objects equally across all four rows.'),
  part('How many objects are in the selected rows?',take*size,'Count one row per quarter. Count every object in the selected rows.')],['fraction',4,size,take]);
 }
 case 'factor':return card(a+' × __ = '+product,b,`I know the total is ${product}. I put it into ${a} equal rows. Each has ${b}. I check that ${a} times ${b} is ${product}.`,[
 part('How many objects are in the whole array?',product,'Read the total on the right of the equals sign.'),
 part('How many equal rows are there?',a,'The known factor gives the number of rows.'),
 part('How many objects belong in each row?',b,'Share the total by the known factor. Multiply to check.')],['array',a,b]);
 case 'parts':return card(a+' − '+b,a-b,`I start with ${a}. I move ${b} aside. The other ${a-b} stay. The two parts still make ${a}.`,[
 part('How many were there before I moved any?',a,'Count both groups together. Moving objects does not change the total.'),
 part('How many are left after the move?',a-b,'Cover the moved group. Touch each remaining counter once.')],dots(b,a-b));
 case 'ten':return card(a+' + __ = 10',10-a,`There are ${a} counters. I fill the ${10-a} empty spaces. ${a} and ${10-a} make ten.`,[
 part('How many spaces does the whole frame hold?',10,'Trace both rows of five.'),
 part('How many empty spaces must we fill?',10-a,'Touch only empty spaces. Count them once.')],frame(a,0));
 case 'teen':return card('10 + '+a,10+a,`I keep the full frame as a ten. I count on ${a} ones. One ten and ${a} ones make ${10+a}.`,[
 part('How many ones does the full frame represent?',10,'A full frame is ten ones, even when we call it one ten.'),
 part('How many altogether?',10+a,'Start at ten. Touch one extra counter for each new number.')],frame(10,a));
 case 'bridge':{let need=10-a,left=b-need;return card(a+' + '+b,sum,`${a} needs ${need}. I split ${b} into ${need} and ${left}. I fill the frame. Ten and ${left} make ${sum}.`,[
 part('How many spaces do we need to fill?',need,'Point to each empty space. Take that many from the second set.'),
 part(`How many of the ${b} remain outside?`,left,'Cross off the moved counters. Count only those still outside.'),
 part('How many altogether?',sum,'Keep the filled ten. Count on the ones left outside.')],frame(a,b))}
 case 'back':return card((10+a)+' − '+b,10+a-b,`I take away ${a} to reach ten. I still need to remove ${b-a}. Ten minus ${b-a} is ${10+a-b}.`,[
 part('How many loose ones can I remove first?',a,'Touch the loose ones outside the full ten.'),
 part(`How many of the ${b} must I still remove?`,b-a,'Mark those already removed on a second set.'),
 part('How many stay in the frame?',10+a-b,'Remove only the rest from ten. Count what stays.')],frame(10,a));
 case 'trade':{let ones=a%10+b,t=Math.floor(a/10);return card(a+' + '+b,sum,`I keep ${t} tens. ${a%10} ones plus ${b} ones is ${ones}. I trade ten ones for a ten. Now I have ${t+1} tens and ${ones-10} ones.`,[
 part('How many ones before trading?',ones,'Combine the loose ones, leaving the tens alone.'),
 part('How many tens after trading?',t+1,'Circle ten loose ones and replace them with one bundle.'),
 part('What is the total?',sum,'Read the tens first, then the loose ones. Do not count traded ones twice.')],['trade',t,ones])}
 case 'groups':return card(a+' × '+b,product,`I see ${a} rows with ${b} in each. I add ${b} once per row. That makes ${product}.`,[
 part('How many equal rows?',a,'Point to one row at a time.'),
 part('How many in one row?',b,'Cover all but one row.'),
 part('How many objects in all?',product,'Count by the row size. Check by adding the rows.')],['array',a,b]);
 case 'share':case 'half':{let rows=id==='half'?2:a,size=id==='half'?a:b,total=rows*size;return card(id==='half'?'Half of '+total:total+' ÷ '+rows,size,`I share ${total} equally among ${rows} groups. Each group gets ${size}. I check that ${rows} times ${size} is ${total}.`,[
 part('How many equal groups do we need?',rows,'Lay out one mat per group. For halves we need two equal groups.'),
 part('How many go in each group?',size,'Deal one at a time to every group. Count one group, then check the total.')],['array',rows,size])}
 case 'tenths':{let dec=(a/10).toFixed(1);return card(dec+' as a percent',a*10,`I shade ${a} tenths. Each tenth covers ten hundredths. That is ${a*10} out of a hundred, or ${a*10} percent.`,[
 part('Shade the decimal on the grid. How many tenths did you shade?',a,'Count the shaded columns. Each is one tenth of the whole.'),
 part('What percent is shaded? Give the number before the percent sign.',a*10,'Count ten small squares per shaded column. Percent means out of a hundred.')],['grid',a,10])}
 case 'story':case 'box':return card(id==='story'?`${a} birds. Now ${sum}. How many joined?`:`__ + ${a} = ${sum}`,b,`The whole is ${sum}. I take away the known part, ${a}. The missing part is ${b}. I check that ${b} plus ${a} equals ${sum}.`,[
 part('What is the whole?',sum,'Point to the total after both parts are together.'),
 part('What is the missing part?',b,'Cover the known part of the whole. Count what remains, then add back to check.')],['bar',a,b]);
 default:throw Error(id);
 }
}
module.exports=skills.map(([id,title,strand,prior,codes,story,answer])=>{
 const [model,guide,solo,...items]=codes.split(' ').map(c=>make(id,c));
 return {id,title,strand,prior,story,answer,model,guide,solo,retest:make(id,retryCodes[id]),items};
});
// Reuse the same worked-example logic for the follow-up bank without changing the lesson records.
Object.defineProperty(module.exports,'make',{value:make});
Object.defineProperty(module.exports,'allLessons',{value:()=>[...module.exports,...require('./skill_adapter.cjs').adaptedLessons(module.exports)]});

