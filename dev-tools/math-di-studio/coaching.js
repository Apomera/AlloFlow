// Response patterns suggest a question to ask, never a diagnosis.
function cue(id,item,value){
 if(!item||!item.visual||item.visual[0]==='svg')return item?.cue||item?.steps?.[0]?.repair||'Check each part of the model.';
 const [,a,b,k]=item.visual;
 const choices={
  parts:[a,'Which part did you move away? Count only the counters still there.'],
  ten:[a,'Those are the filled spaces. How many spaces are empty?'],
  teen:[b,'Keep the full ten as well as the loose ones. Start at ten and count on.'],
  bridge:[10,'After filling ten, did any counters stay outside? Add those too.'],
  back:[10,'You reached ten. How much of the amount to take away is still left?'],
  trade:[item.n-10,'Where did the new bundle go? Count the traded ten with the original tens.'],
  groups:[a+b,'Try building equal rows. Count every object in every row.'],
  share:[a,'Check the difference between the number of groups and the number in one group.'],
  half:[a*b,'That is the whole set. Which single row shows one half?'],
  tenths:[a,'A tenth is a column of ten small squares. How many hundredths are shaded?'],
  story:[a+b,'That is the final group. Cover the ones that were already there.'],
  box:[a+b,'That is the total. What part goes with the known part to make it?'],
  line:[item.n-1,'Touch the start without counting it. Say one only when you reach the next mark.'],
  columns:[a%10+b%10,'That accounts for the ones. Where are the tens?'],
  unbundle:[item.n+10,'When you opened a bundle, did you also take it out of the tens column?'],
  quarters:[2*b,'That is two equal rows. One quarter uses just one of the four rows.'],
  fraction:[b,'That is one quarter. How many of those rows does the question ask for?'],
  factor:[a*b,'That is the product. Share the total equally across the known rows.']
 };
 const pair=choices[id];
 if(value!=null&&pair&&value===pair[0]&&value!==item.n)return pair[1];
 if(id==='bridge'&&value===item.n-10)return 'You have the ones outside the frame. How many are inside it?';
 if(id==='back'&&value===10+b-item.n)return 'That matches the amount removed. How many counters stayed?';
 if(id==='groups'&&(value===a||value===b))return 'Point to each row. Count every row, one group at a time.';
 if(id==='fraction'&&value===4*b)return 'That is all four rows. Count just the '+k+' selected rows.';

 return item.steps[0].repair;
}
function workedSteps(item){
 return '<ol>'+item.steps.map(s=>'<li>'+s.question+' <b>'+s.answer+'</b><br>'+s.repair+'</li>').join('')+'</ol>';
}

