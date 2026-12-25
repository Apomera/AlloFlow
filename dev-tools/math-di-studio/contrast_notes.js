// Paired teaching routine. These prompts are kept in the builder and teacher guide.
const ContrastNotes=(()=>{
 // Ask before modeling. One prompt targets the quantities in the problem,
 // and the other prompts describe the particular change in the new pair.
 const chunks=typeof module==='object'&&module.exports?require('./group_tasks.js'):GroupTasks;
 const wide=typeof module==='object'&&module.exports?require('./wide_tasks.js'):WideTasks;
 const info={
  wideAdd:['columns','Line up the ones. How can you tell if the digits fit without making a new group?',
   'Add in one place at a time. Check each sum fits. Read the digits from left to right.',
   ['a','Keep the first number','Hold the first number still. Which columns of the second number changed?'],
   ['b','Add the same amount','How does keeping the second number still help you check each place?']],
  carryPlaces:['regroupAdd','Where do you first make a new group? Point to where you will record it.',
   'Write the digit that stays. Mark one new group to the left. Count it once in that column.',
   ['a','Keep the first number','Which column first makes a new group in each sum?'],
   ['b','Add the same amount','Which places need a new group in one problem, in both or in neither?']],
  wideSubtract:['columnSubtract','Point to the upper digit in each place. Is there enough to take away the lower digit?',
   'Start at the ones. Subtract the lower digit from the upper digit. Check by adding back.',
   ['a','Keep the starting amount','Which places stay the same when you remove a different amount?'],
   ['b','Subtract the same amount','Find where the starting digits differ. What does that do to the difference?']],
  tradePlaces:['regroupSubtract','After trading one group, what amount is left in the place that gave it?',
   'Trade one group for ten in the next place. Mark both amounts. Use the changed digits.',
   ['a','Keep the starting amount','Does the same place need to give a group in each problem?'],
   ['b','Subtract the same amount','Compare your marks. Which place gave the first group each time?']],
  crossZeros:['tradePlaces','Where can you find a group to trade? Trace its path to the place that needs it.',
   'Find a nonzero digit to the left. Trade one place at a time. Each zero gets ten and passes one on.',
   ['a','Keep the starting amount','Where does one group come from? Which places receive ten and pass one on?'],
   ['b','Subtract the same amount','Follow the path in each number. Where do you need to trade through a zero?']],
  startMinus:['parts','What two parts would you put back together to find the start?',
   'Place what was taken beside what remains. Join both to rebuild the starting set.',
   ['a','Take the same amount','The same amount leaves each set. What changes when more are left?'],
   ['b','Keep the same amount left','After taking more, you still have the same amount left. What must have changed at the start?']],
  missingTake:['box','Which number is the start? Which amount is still there?',
   'Set aside what remains. The other part of the starting set is what was taken.',
   ['a','Use the same start','The start stays the same. How does having more left change what was taken?'],
   ['b','Leave the same amount','The ending amount stays the same. How does a larger start change what was taken?']],
  startDivide:['groups','How many groups are there and how many are in each? Which amount is missing?',
   'Build the given number of equal groups. Join them to count the total.',
   ['a','Make the same number of groups','How does changing the amount in each group change the total?'],
   ['b','Keep the same group size','How does changing the number of groups change the total?']],
  missingGroups:['share','What is the size of each group? What do you have to count?',
   'Make complete groups of the given size. Touch and count each whole group once.',
   ['a','Keep the same total','What happens to the number of groups if you put more in each?'],
   ['b','Keep the same group size','Which set makes more groups of this size? Why?']],
  parts:['line','Which group will you count after you move some objects away?',
   'Slide the part that leaves aside. Point to what remains.',
   ['a','Keep the whole set','Start with the same set. How does moving a different part change what stays?'],
   ['b','Move the same amount','Move the same amount both times. What changes when the starting set changes?']],
  ten:['parts','Point to what is already filled. Where will the extra counters go?',
   'Touch each empty space once. Stop as soon as the frame is full.',
   ['a','Fill the same frame','A full frame always holds ten. What changes when more spaces start filled?']],
  teen:['ten','Where is the full group of ten in the number you made?',
   'Keep the bundle of ten together. Count on as you touch each extra one.',
   ['a','Keep the full ten','Keep a full ten. How do the loose ones change the number you read?']],
  bridge:['ten','Show where you would pause to make ten. What do you still have to add?',
   'Move just enough to finish a ten. Put the remaining ones beside it.',
   ['a','Start at the same number','Begin at the same number. What stays the same about the move to ten?'],
   ['b','Add the same amount','Add the same amount both times. Will the split at ten be the same?']],
  back:['ten','Which part gets you back to ten? How will you keep track of what is left to take?',
   'Stop at ten. Count the moves already used before taking away the rest.',
   ['a','Start at the same number','Start at the same number. How much do you take away to reach ten each time?'],
   ['b','Take away the same amount','Take away the same amount. How does the start change your first move to ten?']],
  trade:['bridge','Show which ten ones you could trade. What would stay loose?',
   'Count out ten loose ones. Exchange those ten for a bundle without changing the total.',
   ['a','Keep the first number','Begin with the same tens and ones. How many ones stay loose after the trade?'],
   ['b','Add the same ones','Add the same amount. Compare the loose ones after making the new ten.']],
  fiveGroups:['groups','Which five groups will you start with? Which groups still need to be counted?',
   'Count the five rows first. Count only the rows beyond the break. Add the two amounts.',
   ['a','Keep the row count','Keep the rows. What changes when each row has a different size?'],
   ['b','Keep the row size','Keep each row the same. Can you use the first five rows again?']],
  splitTimes:['fiveGroups','What is the value of each digit in the two-digit factor?',
   'Make equal rows. Split each row into tens and ones. Count the tens in all, then the ones.',
   ['a','Keep the first factor','Keep the first factor fixed. Which part of the product changes?'],
   ['b','Keep the second factor','Keep the second factor fixed. Which part can you use again?']],
  shareTens:['share','Can you share the tens equally? How will you share the ones?',
   'Deal out tens, one per group each turn. Share loose ones in the same way. Count one group.',
   ['b','Same number of groups','Share a new amount among the same number of groups. What changes?'],
   ['a','Same total','Keep the total. What happens to the shares when you change the number of groups?']],
  shareTrade:['shareTens','How many tens stay after the last full round? What will you do with them?',
   'Share whole tens first. Trade the leftover tens. Combine all the ones and share them equally.',
   ['b','Same number of groups','Use the same groups. Can you exchange the same number of tens? Show why.'],
   ['a','Same total','Share the same total into different groups. How many whole tens can each group take?']],
  groups:['line','What does each number describe? Show one group before counting everything.',
   'Build one row. Make the other rows match before counting the total.',
   ['a','Keep the number of groups','Keep the same number of groups. What changes inside each group?'],
   ['b','Keep the group size','Put the same amount in each group. How does a different group count change the total?']],
  share:['groups','What number tells you how many groups? Which group will you count for the answer?',
   'Give each group one object per round. When no objects remain, count one group.',
   ['b','Keep the number of groups','Share a different total among the same number of groups. What changes in one group?'],
   ['a','Share the same total','Keep the total. How does changing the number of groups affect each share?']],
  half:['share','What will you count to find one half? How can you check the two halves?',
   'Deal into two equal groups. Touch one group, then join the two to check the total.',
   ['b','Make two equal groups','Keep two equal groups. How does changing the total change the size of one half?']],
  tenths:['groups','How many hundredths are in a single tenth of this grid?',
   'Shade one full column for each tenth. Count shaded cells in tens.',
   ['b','Keep the same grid','Keep the grid size. What happens to the percent when the shaded column count changes?']],
  story:['parts','Point to the starting amount and the end. What amount joined them?',
   'Draw what was there first. Add a second shape until the end amount is reached.',
   ['a','Keep the end amount','Keep the same end amount. What changes if you start with a different amount?'],
   ['b','Keep the start amount','Keep the starting amount. What changes if the end amount is different?']],
  box:['parts','Which number is the whole? Where does the missing part belong?',
   'Build the whole. Cover the known part and count the part left in view.',
   ['a','Keep the whole','Use the same whole. How does the known part change the missing part?'],
   ['b','Keep the known part','Keep the part you can see. How does a different whole change the missing part?']],
  line:['parts','Put your finger on the start. When do you count the first jump?',
   'Touch the starting mark. Count one only after crossing the first space.',
   ['a','Keep the starting point','Start at the same mark. How does the number of jumps change where you land?'],
   ['b','Keep the jump count','Make the same number of jumps. What changes when you start at another mark?']],
  columns:['teen','Show the ones in both numbers. Which digits tell how many tens to combine?',
   'Line up the ones. Add the ones and then add the tens, keeping both places visible.',
   ['ones','Keep the ones digits','Compare both ones columns. Which part of the sum stays the same?'],
   ['tens','Keep the tens digits','Compare both tens columns. What stays the same when just the ones change?']],
  doubles:['line','Show how each counter in one row gets a partner. What do you count by?',
   'Build equal rows. Touch both counters in each pair together and count by twos.',
   ['difference','Keep the rows equal','How does one more pair change the total? Show what happens to both rows.']],
  nearDoubles:['doubles','Show which counters can be paired. Where will the single counter go?',
   'Match the rows. Cover the extra counter, double the shorter row and add one.',
   ['longer','Keep the longer row in place','Which row has one extra counter? Show the double you can use each time.'],
   ['a','Keep the first row','Keep the first row. Which row has the extra counter each time?']],
  regroupAdd:['trade','Show the ones before the trade. Which ten do you need to count in the tens column?',
   'Bundle ten loose ones. Put that new ten with both groups of tens. Count it once.',
   ['ones','Keep the ones digits','Keep the ones digits. Does making a new ten change when the tens digits change?'],
   ['tens','Keep the tens digits','Keep the tens digits. Compare the loose ones left after each trade.']],
  columnSubtract:['parts','Are there enough loose ones to remove the ones in the second number? Show how you know.',
   'Remove the loose ones first. Take away whole tens next. Name what remains in each place.',
   ['a','Keep the starting amount','Keep the same start. Compare the ones you need to take away. Can you do it directly?'],
   ['b','Subtract the same amount','Remove the same tens and ones. What changes when the starting amount changes?']],
  regroupSubtract:['unbundle','Point to the loose ones. When you open a ten, which tens stay bundled?',
   'Open one ten. Count the tens that stay bundled. Remove the ones, then the tens.',
   ['a','Keep the starting amount','Start at the same number. What stays the same after you open a ten?'],
   ['b','Subtract the same amount','Remove the same amount. Compare the ones available after each trade.']],
  unbundle:['back','When you open one ten, what happens to the number of tens still bundled?',
   'Open one ten. Point to the remaining tens and count the loose ones before subtracting.',
   ['a','Open the same ten','Start with the same amount. What stays the same when you open one ten?'],
   ['b','Subtract the same number','Take away the same number. How many loose ones will you start with after the trade?']],
  quarters:['half','What does the four in one fourth tell you to do? What does the one tell you?',
   'Deal into four equal groups. Count one group, then join the four to check.',
   ['b','Make four equal groups','Make four equal groups each time. What changes inside one group?']],
  fraction:['quarters','Show one fourth of the set. How many groups like that will you count?',
   'Make four equal groups. Point to one fourth, then mark the number of fourths you need.',
   // Holding the same whole would expose the shared first step.
   ['b','Keep the same fraction','Use the same fraction of a different set. How does the size of one fourth change?']],
  factor:['share','Point to the product and the factor you know. Which quantity is missing?',
   'Draw a row for each known group. Share the product equally and count one row.',
   ['b','Keep the known factor','Keep the known factor. How does changing the product affect the missing factor?'],
   ['a','Keep the product','Keep the product. What happens when you split it into a different number of rows?']],
  makeWhole:['ten','Trace one whole strip. Show which parts you are adding to finish it.',
   'Count every equal part. Set aside the parts already shaded, then count the rest.',
   ['b','Keep the size of each part','Use the same size pieces. How does the shaded amount change what you still need?'],
   ['a','Shade the same number of parts','Shade the same number of pieces. What changes when each piece is a different size?']],
  equivalent:['half','Point to one piece. What replaces it when you split every piece into two?',
   'Keep the strips the same length. Split every part in two, including each unshaded part.',
   ['b','Keep the original part size','Use the same size pieces. How many smaller pieces replace each shaded one?'],
   ['a','Keep the shaded part count','Shade the same number of larger pieces. What happens when you split each in two?']],
  compareHalf:['half','Where is halfway? Point to the end of the shaded part and compare the two places.',
   'Use strips of equal length. Line up the starts and compare each amount to halfway.',
   ['b','Keep the same denominator','Keep the pieces the same size. How does the shaded length compare with halfway?'],
   ['a','Keep the same numerator','Shade the same number of pieces. Does their size put you past halfway?']],
  equivalentScale:['equivalent','What factor scales or simplifies both numerator and denominator?',
   'Multiply or divide top and bottom by the same factor to keep value equal.',
   ['b','Keep the same denominator','Keep the starting piece size. How does changing the numerator change the result?'],
   ['a','Keep the same numerator','Keep the starting numerator. How does changing the denominator change the result?']],
  mixedImproper:['makeWhole','How many equal parts make one full whole in this fraction?',
   'Group full wholes of d/d first, then keep the leftover parts.',
   ['b','Keep the same denominator','Keep the piece size. How do more parts change the number of wholes?']],
  fractionOps:['equivalent','Does this operation find part of a part or count how many parts fit?',
   'Multiply tops and bottoms, or count how many unit fractions fit.',
   ['b','Keep the same denominator','Keep the fraction unit. How does changing the other number change the result?']],
  areaTwoDigit:['splitTimes','How do both two-digit factors break into tens and ones?',
   'Find all four partial products in the 2×2 area box, then add them.',
   ['a','Keep the first factor','Keep the first factor fixed. Which two area boxes change?'],
   ['b','Keep the second factor','Keep the second factor fixed. Which two area boxes stay the same?']],
  shareRemainders:['share','After sharing equally into groups, how many are left over?',
   'Share equal amounts until fewer than the divisor remain.',
   ['b','Keep the same divisor','Share into the same number of groups. How does the total change the remainder?']],
  shareThreeDigit:['shareTrade','Start with hundreds. Do any leftover hundreds trade into tens?',
   'Share hundreds, trade leftovers to tens, share tens and ones, then check.',
   ['b','Keep the same divisor','Keep the same number of groups. How does the hundreds digit change the share?']],
  decimalAdd:['carryPlaces','Are the decimal points and place values lined up before adding?',
   'Line up decimal points. Add hundredths, tenths, and ones, regrouping tens.',
   ['a','Keep the first addend','Keep the first decimal fixed. Which place regroups when the second changes?']],
  decimalSubtract:['tradePlaces','Are the decimal points aligned? Which place needs a trade?',
   'Align decimal points. Trade 1 from the left when needed, then add to check.',
   ['a','Keep the starting decimal','Keep the starting decimal fixed. Which place changes first?']],
  signedOps:['line','Where do you start on the number line, and which way do you move?',
   'Start at the first integer. Positive change moves right; negative moves left.',
   ['a','Keep the starting integer','Start at the same number. How does the second number change direction?'],
   ['b','Keep the same change','Move by the same signed change from a new start. What stays the same?']],
  ratioRate:['groups','What scale factor or unit rate connects the two quantities?',
   'Divide to find the rate for 1 unit, or scale both ratio terms equally.',
   ['b','Keep the same unit or scale','Keep the unit count or scale factor. How does the other quantity change?']],
  linearEq:['box','Which operation do you undo first on both sides to stay balanced?',
   'Undo addition or subtraction first, then divide both sides by the coefficient.',
   ['a','Keep the coefficient of x','Keep the multiplier on x. How does changing the constant change step 1?']]
 };
 const known=id=>Object.hasOwn(info,id);
 const axes=c=>info[c.id].slice(3);
 const shape=(c,axis)=>axis==='difference'?Math.abs(c.a-c.b):axis==='longer'?c.a>c.b:
  axis==='ones'?[c.a%10,c.b%10].join('/'):
  axis==='tens'?[Math.floor(c.a/10),Math.floor(c.b/10)].join('/'):c[axis];
 // The teacher can check what a learner shows, even without a verbal explanation.
 function detail(c){
  const {id,a,b,n,signName}=c;
  if(chunks.ids.includes(id))return chunks.make(id,[a,b]).method;
  if(chunks.extendedIds.includes(id))return (chunks.make(id,[a,b]).method||'').slice(0,95);
  if(wide.ids.includes(id))return wide.method({id,a,b,n});
  if(c.method&&['equivalentScale','mixedImproper','fractionOps','decimalAdd','decimalSubtract','signedOps','ratioRate','linearEq'].includes(id))return c.method.slice(0,95);
  const count=(v,unit)=>v+' '+unit+(v===1?'':'s');
  switch(id){
   case 'startMinus':return 'Put '+a+' taken and '+b+' left together. Show '+n+' at the start.';
   case 'missingTake':return 'Start with '+a+'. Leave '+b+' in place. Count '+n+' taken away.';
   case 'startDivide':return 'Put '+b+' in each of '+a+' groups. Count '+n+' in all.';
   case 'missingGroups':return 'Split '+a+' into groups of '+b+'. Count '+n+' complete groups.';
   case 'parts':return 'Move '+b+' out of '+a+'. Count '+n+' left.';
   case 'ten':return 'Start at '+b+'. Fill '+count(n,'space')+' to reach ten.';
   case 'teen':return 'Keep one ten with '+count(b,'extra one')+' to make '+n+'.';
   case 'bridge':return 'Move '+(10-a)+' to fill ten. Add the remaining '+(n-10)+'.';
   case 'back':return 'Go back '+(a-10)+' to ten. Take away '+(10-n)+' more.';
   case 'trade':return 'Bundle ten of the '+(a%10+b)+' ones. Keep '+count(n%10,'loose one')+'.';
   case 'groups':return 'Point to '+a+' groups with '+b+' in each. Count '+n+' altogether.';
   case 'share':return 'Share all '+a+' across '+b+' rows. Show '+n+' in one row.';
   case 'half':return 'Separate '+a+' into two equal groups. Count '+n+' in one group.';
   case 'tenths':return 'Shade '+count(a,'column')+'. Read '+n+' out of 100.';
   case 'story':return 'Start at '+b+'. Identify '+n+' as the change to reach '+a+'.';
   case 'box':return 'Name '+a+' as the whole. Check that '+n+' and '+b+' make it.';
   case 'line':return 'Start at '+a+'. Cross '+b+' spaces to reach '+n+'.';
   case 'columns':return 'Combine the ones to get '+n%10+'. Show '+Math.floor(n/10)+' tens.';
   case 'doubles':return 'Show '+count(a,'pair')+'. Count by twos to '+n+'.';
   case 'nearDoubles':return 'Point to '+count(Math.min(a,b),'pair')+' and one extra in the '+(a>b?'top':'bottom')+' row. Count '+n+' in all.';
   case 'regroupAdd':return 'Trade ten of '+(a%10+b%10)+' ones. Include the new ten in '+count(Math.floor(n/10),'ten')+'.';
   case 'columnSubtract':return 'Remove '+count(b%10,'one')+' and '+count(Math.floor(b/10),'ten')+'. Check the '+n+' left.';
   case 'regroupSubtract':return 'Show '+count(Math.floor(a/10)-1,'ten')+' and '+(a%10+10)+' ones before subtracting '+b+'.';
   case 'unbundle':return 'After opening a ten, show '+count(Math.floor(a/10)-1,'ten')+' and '+(a%10+10)+' ones.';
   case 'quarters':return 'Share '+a+' among four equal groups. Count '+n+' in one.';
   case 'fraction':return 'Find '+a/4+' in one fourth. Count '+b+' fourths to make '+n+'.';
   case 'factor':return 'Share '+a+' across '+b+' rows. The missing factor is '+n+'.';
   case 'makeWhole':return 'Identify '+a+' of '+b+' equal parts. Fill the remaining '+n+'.';
   case 'equivalent':return 'Show the same length with '+n+' of the '+2*b+' smaller pieces.';
   case 'compareHalf':return 'Show that '+a+'/'+b+' is '+signName+' one half.';
  }
 }
 function guide(c,demo){
  if(!known(c.id))return;
  const [review,ask,model]=info[c.id];
  const focus=demo?.id===c.id&&axes(c).find(([axis])=>shape(c,axis)===shape(demo,axis));
  return {ask,model,review,compare:focus?focus[2]:'Compare the two problems. Which numbers changed? What step can you use again?'};
 }
 function pair(c){
  if(!c.demo||c.demo.id!==c.id||!known(c.id))return;
  const g=guide(c,c.demo);
  return {...g,example:detail(c.demo),practice:detail(c)};
 }
 return {guide,known,axes,shape,detail,pair};
})();
if(typeof module==='object'&&module.exports)module.exports=ContrastNotes;
