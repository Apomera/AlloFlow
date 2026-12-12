const $ = id => document.getElementById(id);
const dialog = $('panel');
// Accept a learner's keyboard digits in Lab math without changing what they typed.
// Keep the existing problem-specific checks for whole numbers, prices and equations.
function labMathInput(raw){
  return raw.trim().replace(/[٠-٩۰-۹०-९০-৯０-９]/g,c=>{
    for(const zero of '٠۰०০０'){
      const digit=c.charCodeAt(0)-zero.charCodeAt(0);
      if(digit>=0&&digit<=9)return String(digit);
    }
    return c;
  }).replaceAll('٫','.').replaceAll('−','-');
}
function show(id) {
  for (const section of ['admin','sound','quiz','family','mathMenu','literacyMenu','literacy','teach','lessonBoard']) $(section).hidden = section !== id;
  const heading = $(id).querySelector('h2');
  heading.id ||= id+'-heading';
  dialog.setAttribute('aria-labelledby',heading.id);
  if(!dialog.open) dialog.showModal();
  dialog.scrollTop=0;
  dialog.querySelector('.close').focus();
}
const audio = document.querySelector('audio');
dialog.onclose = () => {audio.pause();$('headline').value='';$('compare').open=false;};
document.querySelector('.close').onclick = e => { e.preventDefault(); dialog.close(); };
$('settings').onclick = () => show('admin');
const sections = [...$('sections').children];
sections.forEach((button,i)=>button.onclick=()=>{
  sections.forEach((b,j)=>{
    b.setAttribute('aria-pressed',i===j);
    $(['tour','branding','updates'][j]).hidden=i!==j;
  });
});
$('hear').onclick=()=>{
  const preferred=$('activityLocale').value;
  if(Object.hasOwn(window.labSamples,preferred))$('language').value=preferred;
  selectAudio();show('sound');
};
$('read').onclick=()=>story(0);
for (const [code,sample] of Object.entries(window.labSamples))
  $('language').add(new Option(sample.name,code));
let previewRhyme=false;
addEventListener('DOMContentLoaded',()=>{
  for(const option of $('language').options){
    const pack=window.labLibraryText.packs[option.value];
    if(pack&&pack.nativeName!==option.text)option.text=pack.nativeName+' · '+option.text;
  }
});
function selectAudio(){
  const code=$('language').value, pack=window.labSamples[code];
  const sample=previewRhyme?pack.rhyme:pack;
  audio.pause();
  audio.src=sample.clip;
  audio.setAttribute('aria-label',pack.name+' · '+(previewRhyme?'Find a rhyme':'Blend sounds'));
  audio.playbackRate=audio.defaultPlaybackRate;
  $('soundFull').href='practice/word_sounds_'+code+'.html';
  $('soundBlend').setAttribute('aria-pressed',String(!previewRhyme));
  $('soundRhyme').setAttribute('aria-pressed',String(previewRhyme));
  $('rhymeNote').hidden=!previewRhyme;
  $('voicePrompt').textContent=previewRhyme?'Which word rhymes with …':'Blend these sounds together!';
  $('translation').textContent=sample.text;
  $('translation').lang=code;
  $('translation').dir=window.labLibraryText.packs[code].dir;
}
$('soundBlend').onclick=()=>{previewRhyme=false;selectAudio()};
$('soundRhyme').onclick=()=>{previewRhyme=true;selectAudio()};
$('slowVoice').onclick=()=>{
  const slow=$('slowVoice').getAttribute('aria-pressed')==='false';
  audio.defaultPlaybackRate=audio.playbackRate=slow ? 0.8 : 1;
};
audio.onratechange=()=>$('slowVoice').setAttribute('aria-pressed',String(audio.playbackRate<1));
$('voiceSize').onclick=()=>{
  const large=$('voiceCard').classList.toggle('voiceLarge');
  $('voiceSize').setAttribute('aria-pressed',String(large));
};
$('soundSend').onclick=()=>{
  const lang=$('language').value;
  dialog.close();
  window.labSendWordSounds(lang);
};
$('language').value='sw';
$('language').onchange=selectAudio;
$('toggle').onclick=()=>{
  $('translation').hidden = !$('translation').hidden;
  $('toggle').textContent = $('translation').hidden ? 'Show translation' : 'Hide translation';
  $('toggle').setAttribute('aria-expanded',String(!$('translation').hidden));
};
const stories = [
  ['A day on Casco Bay', [
    ['Maya waits on the dock. A boat arrives to take her to the island. She steps onto the ____.','ferry','bus','train'],
    ['A gull flies over the water. Maya looks up to see its white ____.','wings','wheels','roots'],
    ['The ferry reaches the island. Maya walks off the boat onto the ____.','dock','cloud','wave']]],
  ['At the library', [
    ['Sam brings a book to the desk. He wants to take it home, so he shows his library ____.','card','map','bell'],
    ['The room is quiet. Sam speaks in a ____.','whisper','shout','cheer']]],
  ['Ferry Math', [
    ['There are 5 people on the ferry. Then 3 more get on. Now there are ____ people.','8','2','9'],
    ['At the island, 2 of the 8 people get off. There are ____ people left.','6','10','5'],
    ['4 more people get on. Now 6 + 4 = ____.','10','9','11']]],
  ['Can we print that headline?', [
    ['In a fictional club survey, 18 students rode the bus, 12 walked and 10 rode in a car. The largest group traveled by ____.','bus','car','foot'],
    ['A majority means more than half. Of 40 students, at least ____ must agree to form a majority.','21','18','20'],
    ['A reporter writes “Most students take the bus.” In the survey, 18 of 40 rode the bus. That is ____ half.','under','exactly','over'],
    ['The reporter surveyed only one club. Reporting the results as the view of the entire school would be ____.','misleading','accurate','necessary']]]
];
const newsroom=3;
const coreCount=stories.length;
const coaching=[
  ['Compare the three counts. Which is highest?', '18 is greater than both 12 and 10.'],
  ['Half of 40 is 20. A majority must be larger.', '21 is the smallest whole number above 20.'],
  ['Compare 18 with half of 40.', '18 out of 40 is 45%. The bus leads, but fewer than half chose it.'],
  ['Whose answers are missing from this survey?', 'One club may travel differently from the rest of the school.']
];
$('investigate').onclick=$('tourNews').onclick=()=>story(newsroom);
const mathSkills={
  comparePlans:{
    title:'Compare two plans',
    example:['Bike rental A costs $4 plus $2 per hour. B costs $7 plus $1 per hour. When do they cost the same?',['1 h · A saves $2','3 h · Both $10','5 h · B saves $2'],'Set 4 + 2x = 7 + x. Subtract x and then 4 to get x = 3 hours. Both cost $10 at (3, 10). A costs less before 3 hours. B costs less after.'],
    extraExample:'A starts at $2 and adds $3 per hour. B starts at $6 and adds $1 per hour. After 2 hours, A costs $2 + $6 and B costs $6 + $2. Both cost $8.',
    rows:[
      ['Plan A costs $2 plus $3 per hour. Plan B costs $6 plus $1 per hour. At 1 hour, the cheaper plan is ____.','A','B','neither','Calculate each total for one hour.','A = $5 and B = $7. A costs $2 less.'],
      ['A costs 2 + 3x dollars. B costs 6 + x dollars. The lines meet at (2, 8). The time when costs match is ____ hours.','2','8','4','The first coordinate gives the hours. The second gives the cost.','2 + 3 × 2 = 6 + 2 = $8. Both rentals cost $8 after 2 hours.'],
      ['For 3 hours, A costs $2 plus $3 per hour. B costs $6 plus $1 per hour. Choosing B saves ____.','$2','$9','$11','Compare the totals for three hours. Subtract the smaller from the larger.','A = $11 and B = $9. The difference is $2.']
    ]
  },
  linear:{
    title:'Graph a linear relationship',
    example:['A bike rental starts at $4 and adds $2 per hour. What does the graph look like?',['0 h → $4','1 h → $6','2 h → $8'],'Hours x go across. Cost y goes up. Plot (0, 4), (1, 6) and (2, 8). The line starts at $4 and rises $2 per hour. Its equation is y = 4 + 2x.'],
    extraExample:'For y = 3 + 2x, start at (0, 3). Move right one hour and up two dollars to (1, 5). Repeat to reach (2, 7).',
    rows:[
      ['A rental costs $6 to start plus $2 per hour. At zero hours, the graph crosses the cost axis at ____.','$6','$2','$0','The starting fee is charged once, even before the first hour.','At x = 0, the total is $6 + $2 × 0 = $6.'],
      ['A line passes through (1, 8) and (3, 12). The cost increases by ____ per hour.','$2','$4','$3','Find the change in cost and divide by the change in hours.','($12 − $8) ÷ (3 − 1) = $2 per hour.'],
      ['For y = 6 + 2x, the point at 4 hours has a cost of ____.','$14','$8','$24','Multiply the hourly rate by 4 and add the fee once.','6 + 2 × 4 = 14. The point is (4, 14).']
    ]
  },
  algebra:{
    title:'Solve two-step equations',
    example:['Three tickets and a $4 fee cost $19. What is the price of one ticket?',['3x + 4 = 19','3x = 15','x = 5'],'Let x be the cost of one ticket. Subtract 4 from both sides. Divide both sides by 3. Check that 3 × 5 + 4 = 19.'],
    extraExample:'For 2x − 3 = 11, add 3 to both sides to get 2x = 14. Divide by 2. Check that 2 × 7 − 3 = 11.',
    rows:[
      ['In 4x + 3 = 23, subtract 3 from both sides. Now 4x = ____.','20','26','23','Undo the addition on both sides. What is 23 minus 3?','23 − 3 = 20. Both sides decreased by 3.'],
      ['Four equal groups total 20. If 4x = 20, then x = ____.','5','16','80','Split 20 into four equal groups.','20 ÷ 4 = 5. Check that 4 × 5 + 3 = 23.'],
      ['Solve 3x − 2 = 16. The value of x is ____.','6','18','4','Undo subtracting 2 by adding 2 to each side. Then divide by 3.','3x = 18, so x = 6. Check that 3 × 6 − 2 = 16.']
    ]
  },
  rates:{
    title:'Compare unit prices',
    extraExample:'Five folders cost $10. Divide $10 by 5 to get $2 per folder. Four folders for $12 cost $3 each, so the first deal saves $1 per folder.',
    example:['Three pens cost $6. What does one pen cost?',['$2','$2','$2'],'Divide the total cost by the number of pens. $6 ÷ 3 = $2 per pen.'],
    rows:[
      ['Four notebooks cost $12. One notebook costs ____.','$3','$4','$8','Divide $12 into four equal parts.','$12 ÷ 4 = $3 per notebook.'],
      ['A second pack has six notebooks for $15. Each costs ____.','$2.50','$3.50','$2.00','How much is $15 divided by 6?','$15 ÷ 6 = $2.50 per notebook.'],
      ['One pack costs $3 per notebook. Another costs $2.50 per notebook. Buying at the lower rate saves ____ per notebook.','$0.50','$1.50','$5.50','Find the difference between the two prices for one notebook.','$3.00 − $2.50 = $0.50 saved on each notebook.']
    ]
  },
  discount:{
    title:'Calculate discounts',
    extraExample:'A $30 bag is 10% off. One tenth of $30 is $3. Subtract $3 from $30 to get the sale price of $27.',
    example:['A $20 shirt is 25% off. What will you pay?',['$5','$5','$5','$5'],'25% is one quarter. Take away $5 and pay the other three quarters. $20 − $5 = $15.'],
    rows:[
      ['A $40 backpack is 25% off. The amount you save is ____.','$10','$15','$30','Find one quarter of $40. The question asks for the savings.','$40 ÷ 4 = $10 saved.'],
      ['You save $10 on a $40 backpack. The sale price is ____.','$30','$10','$50','Subtract the savings from the original price.','$40 − $10 = $30 to pay.'],
      ['A $60 jacket is 20% off. The sale price is ____.','$48','$12','$40','20% is one fifth. Find one fifth of $60, then subtract it.','$60 ÷ 5 = $12 saved. $60 − $12 = $48 to pay.']
    ]
  },
  ferry:{
    title:stories[2][0],
    extraExample:'Seven people are aboard. Three get off. Count back three steps from 7 to 6, then 5, then 4. There are 4 people left.',
    example:['Four people are aboard. Two more get on. How many now?',['3','4','5','6','7'],'Start at 4 and move two steps right to 6. When people get off, move left.'],
    rows:stories[2][1].map((row,i)=>[...row,...[
      ['Start at 5 and count up 3.','5 + 3 = 8 people on board.'],
      ['Count back 2 from 8.','8 − 2 = 6 people left.'],
      ['Start at 6 and count up 4.','6 + 4 = 10 people on board.']
    ][i]])
  }
};
let current, step, activeStory, skill;
function showSubject(menu,pages){
  const shortcuts=$(menu).querySelector('.related');
  const title=document.createElement('h3');
  title.textContent='Open a full tool';
  shortcuts.replaceChildren(title);
  for(const page of pages){
    const link=document.querySelector('.destinations a[href="packets-'+page+'.html"]');
    shortcuts.append(link.cloneNode(true));
  }
  show(menu);
  shortcuts.querySelector('a').focus({preventScroll:true});
}
function chooseMath(){showSubject('mathMenu',['manipulatives','math-practice','check']);}
$('backMath').onclick=chooseMath;
$('teachMath').onclick=chooseMath;
for(const [key,activity] of Object.entries(mathSkills)){
  $(key).onclick=()=>{
    skill=activity;
    $('mathFile').dataset.book=key;
    $('example').open=false;
    const [prompt,parts,reason]=activity.example;
    $('demo').textContent=prompt;
    $('reason').textContent=reason;
    $('model').className=key;
    $('model').replaceChildren(...parts.map(value=>{
      const part=document.createElement('span');
      part.textContent=value;
      return part;
    }));
    instruction.start(key);
  };
}
function draw(){
  const [title,rows] = activeStory;
  const [passage,correct] = rows[step];
  $('question').textContent = title;
  const math=current===2;
  $('practiceStrategy').hidden=!math;
  $('example').hidden=$('backMath').hidden=$('mathFile').hidden=!math;
  const news=current===newsroom;
  $('poll').hidden=!news;
  $('rewrite').hidden=true;
  $('progress').textContent = (math?'Math practice':news?'Newsroom':'Reading')+' · '+(step+1)+' of '+rows.length;
  $('passage').textContent = passage;
  $('feedback').textContent = '';
  $('options').replaceChildren();
  $('next').hidden = true;
  const last = step === rows.length-1;
  $('next').textContent = last ? (math?'Try it on your own →':'Finish') : 'Next →';
  for(const choice of orderedChoices(rows[step].slice(0,4),step,current)){
    const b = document.createElement('button');
    b.textContent = choice;
    b.className = 'outline';
    b.onclick = ()=>{
      const good = choice===correct;
      $('feedback').textContent = math ? rows[step][good?5:4] :
        good ? (last ? 'You finished!' : 'That fits!') : 'Read it again and try another word.';
      if(news) $('feedback').textContent=coaching[step][good?1:0];
      if(math && !good) $('feedback').textContent=instruction.coach(step,rows[step].indexOf(choice)-2);
      if(good){
        $('passage').textContent = passage.replace('____',correct);
        for(const answer of $('options').children) answer.disabled=true;
        $('next').hidden=false;
        if(last && news){
          $('rewrite').hidden=false;
          $('headline').focus();
        } else $('next').focus();
      }
    };
    $('options').append(b);
  }
  $('next').onclick=()=>{
    if(last && math) instruction.apply();
    else if(last) dialog.close();
    else {step++;draw();$('passage').focus();}
  };
}
function story(i){current=i; activeStory=i===2?[skill.title,skill.rows]:stories[i];step=0;draw();show('quiz');}
function orderedChoices(row,index,activity){
  const choices=row.slice(2);
  choices.splice((index+activity+1)%3,0,row[1]);
  return choices;
}
$('story').onclick=()=>story(0);
const icons = [
  'M3 10h3l5-5v14l-5-5H3z M15 8q4 4 0 8 M18 5q7 7 0 14',
  'M2 5q5-2 10 1 5-3 10-1v14q-5-2-10 1-5-3-10-1z M12 6v14',
  'M4 7h6M7 4v6M15 7h6M4 16l5 5M9 16l-5 5M15 17h6M15 20h6',
  'M3 4h18v13H9l-5 4v-4H3z M7 9h10M7 13h6'
];
const listen = ['Words & sounds','Blend sounds, find rhymes and listen to directions in your home language.',()=>chooseLiteracy('sounds')];
const reading = ['Reading','Find the main idea, use context clues and check a claim against evidence.',()=>chooseLiteracy('reading')];
const mathCard = ['Math','Compare prices, solve equations and explore graphs.',chooseMath];
const roles = [
  ['What will you|learn today?','Pick something to practice or open a file from your teacher.','Open a Packets file','open','Short lessons by subject',
    [listen,reading,mathCard]],
  ['What will you|teach today?','Make a practice file, teach a lesson or review returned work.','Browse starter packs','packs','Try the student activities',
    [listen,reading,mathCard]],
  ['Learn together|at home.','Find directions in your language or choose something to practice together.','Open a Packets file','open','Short lessons to try together',
    [listen,reading,mathCard,['Communication','Make a picture board to use at home.','aac']]]
];
const tabs = [...document.querySelectorAll('nav button')];
let role=0;
const viewKey='learning-lab-view';
try{
  const saved=sessionStorage.getItem(viewKey);
  if(saved==='1'||saved==='2') role=Number(saved);
}catch{} // Storage can be unavailable when opening the local HTML file.
function render(){
  document.body.dataset.view=['students','educators','families'][role];
  tabs.forEach((b,i)=>b.setAttribute('aria-pressed',i===role));
  const [title,lead,action,page,heading,items]=roles[role];
  const [a,b]=title.split('|');
  document.querySelector('h1').replaceChildren(a,document.createElement('br'),b);
  $('lead').textContent=lead;
  $('action').textContent=action+'  →';
  $('action').href='packets-'+page+'.html';
  $('section').textContent=heading;
  $('cards').replaceChildren();
  const cards=items.slice();
  if(stories[coreCount]) cards.push([stories[coreCount][0],'Try the latest reading activity.',()=>story(coreCount)]);
  cards.forEach(([title,description,target],i)=>{
    const card=document.createElement(typeof target==='string'?'a':'button');
    if(typeof target==='string')card.href='packets-'+target+'.html';
    else card.onclick=target;
    const icon=target==='aac'?3:i;
    card.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+icons[icon]+'"/></svg><strong></strong><span></span><b aria-hidden="true">↗</b>';
    card.querySelector('strong').textContent=title;
    card.querySelector('span').textContent=description;
    if(typeof target!=='string'){
      const sample=document.createElement('small');
      sample.textContent='Try a sample →';
      card.append(sample);
      card.querySelector('b').remove();
    }
    $('cards').append(card);
  });
  document.dispatchEvent(new Event('lab:view'));
}
tabs.forEach((b,i)=>b.onclick=()=>{
  role=i;
  try{sessionStorage.setItem(viewKey,String(role));}catch{}
  render();
});
render();

// Keep the Studio selection separate from the local lesson planner.
if($('studioSet')){
  const picker=$('studioSet'), storageKey='lab-studio-worksheet';
  try{
    const id=sessionStorage.getItem(storageKey);
    if([...picker.options].some(o=>o.value===id))picker.value=id;
  }catch{}
  window.labOpenWorksheet=id=>{
    if(![...picker.options].some(o=>o.value===id)||document.body.dataset.view!=='educators')return;
    $('tabStudio').click();
    $('worksheetShelf').open=true;
    picker.value=id;
    picker.dispatchEvent(new Event('change'));
    $('worksheetShelf').scrollIntoView({block:'start'});
    picker.focus({preventScroll:true});
  };
  function updateWorksheet(){
    const option=picker.selectedOptions[0], spec=option.dataset;
    $('studioStatus').textContent='';
    const folder='math-studio/Students/';
    $('studioInfo').textContent=spec.info+(spec.number?' Students can search for '+spec.number+' in the library.':'')+
      ' Worksheet code '+spec.code+'.';
    $('studioPreview').href=$('studioDownload').href=folder+spec.student;
    $('studioDownload').download=spec.student;
    $('studioPaper').href=folder+spec.paper;
    $('studioKey').href='math-studio/'+spec.key;
    $('studioEdit').href='math-studio/Worksheets.html#sample/'+option.value;
  }
  // Local file URLs can navigate instead of honoring the download attribute.
  let ready;
  async function studentBytes(name){
    try{
      ready??=new Promise((resolve,reject)=>{
        const script=document.createElement('script');
        script.src='studio-downloads.js';
        script.onload=resolve;
        script.onerror=reject;
        document.head.append(script);
      });
      await ready;
      if(!Object.hasOwn(window.labStudentFiles,name))throw Error('Student worksheet unavailable.');
      return Uint8Array.from(atob(window.labStudentFiles[name]),c=>c.charCodeAt(0));
    }catch(error){
      ready=null;
      throw error;
    }
  }
  $('sendWorksheet').onclick=()=>{
    const option=picker.selectedOptions[0], name=option.dataset.student;
    window.labHomeGuide({kind:'studio',name,title:option.textContent,getBytes:()=>studentBytes(name)});
  };
  if(location.protocol==='file:'){
    $('studioDownload').onclick=async event=>{
      event.preventDefault();
      const name=event.currentTarget.download;
      try{
        const bytes=await studentBytes(name);
        const link=document.createElement('a');
        link.href=URL.createObjectURL(new Blob([bytes],{type:'text/html'}));
        link.download=name;
        link.click();
        setTimeout(()=>URL.revokeObjectURL(link.href),30000);
      }catch{
        $('studioStatus').textContent='Find '+name+' in the math-studio/Students folder.';
      }
    };
  }
  picker.onchange=()=>{
    updateWorksheet();
    try{sessionStorage.setItem(storageKey,picker.value);}catch{}
  };
  updateWorksheet();
}

// No student responses are stored by the planner.
(()=>{
  const lessons={
    tens:['Make ten to add','Explain how breaking apart one addend makes a ten.',
      'I need 2 more to turn 8 into 10. I split 5 into 2 and 3. So 8 + 5 = 8 + 2 + 3 = 13.',
      'Draw 9 dots. Add 6 more in a different color. How many complete the first ten? How many are left?',
      'Solve 7 + 5. Show how to make a ten with a drawing or an equation. Explain where the rest of the 5 goes.',
      'Together, use 1 of the 6 and keep 5. The total is 15. On the ticket, look for 7 + 3 + 2 = 12.',
      'If the student writes 10, have them circle the 3 dots they used from the 5 and count what remains. If ready, ask for two ways to make ten in 8 + 7.',
      'math-practice','Choose “My own facts” and enter 8 + 4, 9 + 5 and 7 + 6 on separate lines. Select “Cover, copy, compare” in step 2. Save the file in step 3 and share it for recall practice. Use the ticket to check how the student made a ten.'],
    balance:['Solve two-step equations','Keep both sides equal and verify the solution by substitution.',
      'Two notebooks and a $3 pen cost $11. I write 2x + 3 = 11. Subtract 3 from both sides to get 2x = 8. Divide both sides by 2. Each notebook costs $4. Check 2 × 4 + 3 = 11.',
      'Three equal bags and 2 loose counters total 17. Write an equation. What can we remove from both sides? How many go in each bag?',
      'A ride costs $4 plus $2 per mile. The fare is $18. Write and solve an equation for the miles. Check your answer in the fare rule.',
      'Together, 3x + 2 = 17 gives 3x = 15, so each bag holds 5. For the ticket, 2x + 4 = 18 gives 2x = 14 and x = 7 miles. Check 2 × 7 + 4 = 18.',
      'If the answer is 9, ask which part of the fare stays the same for every trip. If ready, ask what one extra mile would cost and why.',
      'manipulatives','Open the balance scale and model removing equal amounts from both sides. Use the paper ticket to collect explanations. The scale does not submit a score.'],
    context:['Infer a word from context','Use a clue in the sentence to explain an unfamiliar word.',
      '“The path was slick, so my shoes slid on the ice.” My shoes slid. That tells me slick means slippery. I reread with slippery to check.',
      '“The hallway was congested. So many people crowded in that we could hardly move.” Which words help us explain congested?',
      '“The trail was steep. After a few steps uphill, I looked down at the road far below.” What does steep mean here? Underline a clue and explain your thinking.',
      'Together, crowded in and hardly move suggest packed with people. On the ticket, accept a sharp upward slope. The road is already far below after only a few steps.',
      'If the answer is “tiring,” ask what the road looks like from the trail. If ready, ask for a new sentence that makes the meaning clear.',
      'vocab','Build a list with slick, congested and steep. Use your own example sentences during review. Share the downloaded file, then compare returned work with the written explanation.'],
    evidence:['Check a claim with evidence','Decide whether evidence supports a claim and name the group it describes.',
      'Of 20 club members, 11 chose Saturday. Half of 20 is 10. Eleven is more than half, so I can say most members chose Saturday. I cannot speak for the whole school.',
      'In a class of 24, 10 chose art, 8 music and 6 drama. Which choice was largest? Was it more than half? What would make an accurate headline?',
      'Of 30 students surveyed in one lunch period, 15 chose soccer, 9 chose dance and 6 chose running. A headline says “Most students at school chose soccer.” Rewrite it and explain two problems with the claim.',
      'Together, art led with 10, below half of 24. A possible headline is “Half of the 30 students surveyed at lunch chose soccer.” Exactly half is not a majority, and one lunch group cannot speak for the school.',
      'If the student focuses on the largest number, draw two groups of 15. If ready, ask for the smallest majority among 30 and a way to reach more students.',
      'read-along','Paste the survey prompt into the read-along maker for listening support. Use the paper ticket for the response. Listening alone does not show whether a student can evaluate the claim.']
  };
  const facts=['8 + 4','9 + 5','7 + 6'];
  // Parallel items keep the printable exit ticket independent of guided practice.
  const practice={
    tens:{name:'make-ten',title:'Addition practice',facts,intro:'Cover, copy, compare with '+facts.join(', ')+'. Use the paper ticket to check how students make a ten.'},
    balance:{name:'two-step-equations',title:'The ticket booth',intro:'Three questions about a ticket price, from writing an equation to checking the solution.',
      lines:['A ticket booth charges a single $5 booking fee for the whole order.','Four tickets at the same price plus the fee cost $29.','Let x stand for the price of one ticket.'],
      items:[
        ['Which equation represents the order?',['4 + 5x = 29','4x + 5 = 29','4(x + 5) = 29'],1,[0,1,2]],
        ['Remove the booking fee from both sides. How much did the four tickets cost together?',['$24','$34','$6'],0,[0,1]],
        ['Which calculation checks the price of one ticket against the total?',['4 × 5 + 5 = 25','4 × 7 + 5 = 33','4 × 6 + 5 = 29'],2,[0,1]]
      ]},
    context:{name:'context-clues',title:'After the storm',intro:'Three questions about a walk after a storm. Students use nearby details to infer word meanings.',
      lines:['The sidewalk was slick after the storm.','Even in boots, Jo slid twice on the ice.','The bus was congested, with people packed together in the aisle.','Jo walked up a steep hill and gained height quickly in just a few steps.'],
      items:[
        ['Which detail helps explain “slick”?',['Jo rode a bus.','Jo walked uphill.','Jo slid twice.'],2,[0,1]],
        ['What does “congested” mean here?',['Crowded','Delayed','Nearly empty'],0,[2]],
        ['If a second hill is just as steep, what would you expect?',['A long flat path','A sharp rise over a short distance','An icy sidewalk'],1,[3]]
      ]},
    evidence:{name:'survey-evidence',title:'A new club activity',intro:'Three questions about a fictional club vote. Students compare the largest group with a majority and check who was surveyed.',
      lines:['A reporter asked 28 members of the art club to pick a project.','Twelve chose a mural, nine chose photography and seven chose pottery.','The reporter wrote, “Most students at school want a mural.”'],
      items:[
        ['Which project had the most votes?',['Photography','Pottery','A mural'],2,[1]],
        ['How many votes would be the smallest majority of 28?',['12','15','14'],1,[0]],
        ['Which headline fits the evidence?',['Mural leads among art club members surveyed','Half of the school chooses a mural','Most art club voters choose a mural'],0,[0,1]]
      ]}
  };
  const support={
    tens:{name:'fill-the-frame',title:'Fill the frame',intro:'If the student stops at ten, draw a ten-frame and track which counters are still outside it.',
      lines:['A frame holds ten counters.','Nine spaces are filled.','Sam has four more counters to add.'],
      items:[
        ['How many spaces are empty?',['1','4','9'],0,[0,1]],
        ['Sam uses one of the four new counters to fill the frame. How many are still outside?',['1','4','3'],2,[2]],
        ['Which sum counts the full frame and the counters outside?',['10 + 4 = 14','10 + 3 = 13','9 + 3 = 12'],1,[0,1,2]]
      ]},
    balance:{name:'counter-bags',title:'Two bags of counters',intro:'If the student divides the whole total first, set aside the loose counters before sharing the rest equally.',
      lines:['Two bags hold the same number of counters.','Three more counters sit outside the bags.','There are 13 counters in all.'],
      items:[
        ['Which amount is outside the bags?',['2','3','13'],1,[1]],
        ['Set the loose counters aside. Which calculation gives the total inside the bags?',['13 − 3 = 10','13 + 3 = 16','13 − 2 = 11'],0,[1,2]],
        ['Split the remaining ten equally between two bags. How many are in each?',['10','2','5'],2,[0]]
      ]},
    context:{name:'quiet-library',title:'At the library',intro:'If the student guesses from one word, reread the next sentence together and point to the clue.',
      lines:['The library was silent.','There was no sound at all.','Then a loud crash broke the silence.'],
      items:[
        ['Which detail explains “silent”?',['A loud crash','At the library','No sound at all'],2,[0,1]],
        ['Which phrase could replace “silent” in the first sentence?',['Completely quiet','Very busy','Full of music'],0,[1]],
        ['When did the library stop being silent?',['Before anyone heard a sound','When the crash happened','After everyone went home'],1,[2]]
      ]},
    evidence:{name:'class-vote',title:'The class vote',intro:'If the student counts exactly half as a majority, use two equal groups of counters before trying the vote.',
      lines:['Ten students in one class voted for a snack.','Five chose apples, three chose pears and two chose grapes.','A majority means more than half.'],
      items:[
        ['What is half of ten?',['3','5','6'],1,[0]],
        ['Did apples get a majority?',['Yes, because apples led','Yes, because five is more than half','No, five is exactly half'],2,[1,2]],
        ['How many votes out of ten would just reach a majority?',['6','5','4'],0,[0,2]]
      ]}
  };
  const extend={
    tens:{name:'market-total',title:'At the market',intro:'If the student can make ten, ask how the same strategy works across the next ten.',
      lines:['A market stall has 28 red apples and 7 green apples.','Kai wants to count by making a group of 30 first.'],
      items:[
        ['How many green apples should Kai add to the red apples to make 30?',['7','3','2'],2,[0,1]],
        ['Which expression keeps the total the same?',['28 + 2 + 5','28 + 2 + 7','28 + 5'],0,[0]],
        ['Another stall has 39 red apples and 6 green apples. Which sum makes the next ten and keeps the total?',['40 + 6','40 + 5','40 + 7'],1,[1]]
      ]},
    balance:{name:'bike-rentals',title:'Bike rentals',intro:'If the student solves one equation accurately, compare two offers and test what happens beyond the break-even point.',
      lines:['Shop A charges $6 to start and $2 per hour.','Shop B charges $4 per hour with no starting fee.','Both shops rent bikes for whole hours.'],
      items:[
        ['Which equation finds the hours h when the prices match?',['6 + 2h = 4h','6h + 2 = 4h','6 + 4h = 2h'],0,[0,1]],
        ['When do both rentals cost $12?',['2 hours','4 hours','3 hours'],2,[0,1]],
        ['Which deal costs less for five hours?',['Shop B at $20','Shop A at $16','They cost the same'],1,[0,1]]
      ]},
    context:{name:'two-banks',title:'Two banks',intro:'If the student finds a direct clue, ask how the same word changes meaning in two settings.',
      lines:['Mina pulled the canoe onto the muddy bank beside the water.','Later she took her paycheck to the bank and deposited it.'],
      items:[
        ['What does “bank” mean in the first sentence?',['A place to save money','The land along the water','A type of boat'],1,[0]],
        ['Which pair explains the second meaning?',['Canoe and water','Muddy and land','Paycheck and deposited'],2,[1]],
        ['Which sentence uses “bank” the same way as the first sentence?',['A turtle rested on the river bank.','The bank approved a loan.','I opened a bank account.'],0,[0]]
      ]},
    evidence:{name:'two-polls',title:'Two polls',intro:'If the student checks the group and the majority, compare proportions from groups of different sizes.',
      lines:['In the garden club, 12 of 20 members wanted more trees.','In the science club, 15 of 30 members wanted more trees.','No one outside those clubs was asked.'],
      items:[
        ['Which group had more votes for trees?',['Garden club','Both had the same number','Science club'],2,[0,1]],
        ['Which group had a larger share in favor?',['Garden club at 60%','Science club at 50%','Both at 50%'],0,[0,1]],
        ['Which claim fits the evidence?',['Most students at school want trees.','Only the garden club had a majority in favor.','Both clubs had a majority in favor.'],1,[0,1,2]]
      ]}
  };
  const select=$('lessonGoal'), key='lab-teaching-goal';
  const pathways={core:practice,support,extend};
  function selectedPractice(){
    return pathways[$('practiceOptions').querySelector(':checked').value][select.value];
  }
  function practiceRows(spec){
    if(spec.facts)return spec.facts.map(fact=>({
      question:fact,answer:fact.split(' + ').reduce((sum,n)=>sum+Number(n),0)
    }));
    return spec.items.map(([question,choices,index])=>({question,choices,index,answer:choices[index]}));
  }
  function previewPractice(){
    const spec=selectedPractice();
    $('packetPreview').textContent=spec.intro;
    $('packetStatus').textContent='';
    $('practicePreview').open=false;
    $('practiceRange').value='one';
    $('practicePassage').textContent=(spec.lines||[]).join(' ');
    $('practicePassage').hidden=!spec.lines;
    $('practiceKey').replaceChildren(...practiceRows(spec).map(({question,answer})=>{
      const item=document.createElement('li'),solution=document.createElement('strong');
      solution.textContent=answer;
      item.append(question,solution);
      return item;
    }));
  }
  $('practiceOptions').onchange=previewPractice;
  function studentFile(spec){
    const loader=window.AlloWordSoundsTakeHome;
    const title=spec.title;
    if(spec.facts){
      const builder=window.AlloPacketMathPractice;
      const lesson=builder.lessonFromMathPractice({loader,mode:'ccc',facts:builder.parseFacts(spec.facts.join('\n')),title});
      return builder.buildMathPracticePacket({loader,lesson,title}).html;
    }
    const builder=window.AlloPacketReadAlong;
    const made=builder.lessonFromReadAlong({
      loader,title,pageMode:'scroll',helpPlan:{mode:'practice'},
      sentences:spec.lines.map(text=>({text})),
      questions:spec.items.map(([prompt,choices,answer,evidence])=>({kind:'mc',prompt,choices,answer,evidence,page:1}))
    });
    return builder.buildReadAlongPacket({loader,made}).html;
  }
  $('sendPractice').onclick=()=>{
    const spec=selectedPractice();
    window.labHomeGuide({kind:'packets',name:spec.name+'-practice.html',title:spec.title,
      getBytes:()=>new TextEncoder().encode(studentFile(spec))});
  };
  $('saveLesson').onclick=()=>{
    const spec=selectedPractice();
    try{
      const html=studentFile(spec);
      if(!html)throw Error('Missing packet');
      const link=document.createElement('a');
      link.download=spec.name+'-practice.html';
      link.href=URL.createObjectURL(new Blob([html],{type:'text/html;charset=utf-8'}));
      link.click();
      setTimeout(()=>URL.revokeObjectURL(link.href),30000);
      $('packetStatus').textContent='Look for '+link.download+' in Downloads. Open the file in a browser to try it offline or share it with students.';
    }catch(error){
      console.error(error);
      $('packetStatus').textContent='Practice file unavailable. Print the student exit ticket or open the full tool below.';
    }
  };
  for(const [id,[name]] of Object.entries(lessons)) select.add(new Option(name,id));
  try{const saved=sessionStorage.getItem(key);if(Object.hasOwn(lessons,saved))select.value=saved;}catch{}
  const fields=['success','modelText','guidedText','exitText','answerText','reteachText'];
  function update(){
    const lesson=lessons[select.value];
    $('boardLaunch').hidden=!['tens','balance'].includes(select.value);
    $('mathSets').hidden=$('boardLaunch').hidden;
    if(!$('mathSets').hidden)loadSets();
    $('practiceOptions').querySelector('[value="core"]').checked=true;
    previewPractice();
    fields.forEach((id,i)=>$(id).textContent=lesson[i+1]);
    $('keyPanel').open=false;
    const tool=document.querySelector('.destinations a[href="packets-'+lesson[7]+'.html"]');
    $('makerLink').href=tool.getAttribute('href');
    $('makerLink').textContent='Open '+tool.textContent+' →';
    $('makerTip').textContent=lesson[8];
  }
  select.onchange=()=>{update();try{sessionStorage.setItem(key,select.value);}catch{}};
  function sendToPrinter(paper){
    paper.hidden=false;
    window.addEventListener('afterprint',()=>{paper.hidden=true;},{once:true});
    window.print();
  }
  // Keep the projection and paper models tied to the same classroom examples.
  const models={
    tens:[
      [8,5,'Start with 8 counters. Add 5 more.'],
      [9,6,'Start with 9 counters. Add 6 more.']
    ],
    balance:[
      [2,3,'Two identical notebooks and a $3 pen cost $11. Let x be the price of one notebook.',11],
      [3,2,'Three equal bags and 2 loose counters total 17. Let x be the number in each bag.',17]
    ]
  };
  function part(parent,tag,style,content=''){
    const node=document.createElement(tag);
    node.className=style;
    node.textContent=content;
    parent.append(node);
    return node;
  }
  function drawBoard(target,example,step){
    const [a,b,,total]=example;
    target.replaceChildren();
    const picture=part(target,'div','boardArt');
    picture.setAttribute('role','img');
    function dots(parent,count,style){
      for(let i=0;i<count;i++)part(parent,'div','boardDot '+style);
    }
    if(!total){
      const gap=10-a, rest=b-gap, moved=step===0?0:gap;
      const frame=part(picture,'div','tenGrid');
      for(let i=0;i<10;i++){
        const cell=part(frame,'div','gridCell');
        if(i<a+moved)dots(cell,1,i<a?'filled':'ring');
      }
      dots(part(picture,'div','outsideDots'),b-moved,'ring');
      picture.setAttribute('aria-label',a+' solid counters and '+moved+' rings in a ten-frame. '+(b-moved)+' rings outside.');
      return [
        [a+' + '+b+' = ?','How many empty spaces are in the frame? How many rings should move?','Fill the frame'],
        [a+' + '+moved+' + ?','We moved '+moved+' of the '+b+' rings. How many stayed outside?','Show the split'],
        ['10 + '+rest+' = ?','Count on from ten. What is the total?','Show the sum'],
        [a+' + '+b+' = 10 + '+rest+' = '+(a+b),'How do you know the total stayed the same when we moved the rings?']
      ][step];
    }
    const remaining=total-b, each=remaining/a;
    const left=part(picture,'div','boardSide'),groups=step===3?1:a;
    for(let i=0;i<groups;i++)part(left,'b','unknownTile','x');
    if(step===0)dots(left,b,'ring');
    part(picture,'strong','equalSign','=');
    const right=part(picture,'div','boardSide');
    if(step<2){
      const units=part(right,'div','unitGroup');
      dots(units,remaining,'filled');
      if(!step)dots(units,b,'ring');
    }else{
      for(let i=0;i<groups;i++)dots(part(right,'div','unitGroup grouped'),each,'filled');
    }
    picture.setAttribute('aria-label',step===0?a+' unknown tiles and '+b+' rings equal '+total+' units, including '+b+' rings.':
      step===1?a+' tiles equal '+remaining+' units.':groups+' tiles equal '+groups+' groups of '+each+' units.');
    return [
      [a+'x + '+b+' = '+total,'What can we remove from both sides to leave just the tiles on the left?','Subtract from both sides'],
      [a+'x = '+remaining,'We subtracted '+b+' on both sides. How many equal groups do we need?','Group the units'],
      [a+'x ÷ '+a+' = '+remaining+' ÷ '+a,'How many units match one tile?','Show one group'],
      ['x = '+each,'Check by substituting. Does '+a+' × '+each+' + '+b+' equal '+total+'? What does '+each+' mean in the story?']
    ][step];
  }
  let position=0, boardGoal, fromMenu, fresh=null, independent=false;
  const decks={tens:[],balance:[]};
  function questionBank(goal){
      const deck=[];
      // Reserve the two demonstrations and the paper exit ticket.
      if(goal==='tens'){
        for(let a=6;a<=9;a++)for(let b=11-a;b<=9;b++){
          if((a===7&&b===5)||models.tens.some(([x,y])=>a===x&&b===y))continue;
          deck.push([a,b,'Start with '+a+' counters. Add '+b+' more.']);
        }
      }else{
        for(let a=2;a<=3;a++)for(let b=1;b<=4;b++)for(let x=2;x<=5;x++){
          const total=a*x+b;
          if(models.balance.some(([g,r,,n])=>a===g&&b===r&&total===n))continue;
          deck.push([a,b,a+' bags hold the same number of counters. There '+(b===1?'is 1 loose counter':'are '+b+' loose counters')+' and '+total+' counters in all. Let x be the number in each bag.',total]);
        }
      }
      return deck;
  }
  function nextExample(goal){
    const deck=decks[goal];
    if(!deck.length){
      deck.push(...questionBank(goal));
      for(let i=deck.length-1;i>0;i--){
        const j=Math.floor(Math.random()*(i+1));
        [deck[i],deck[j]]=[deck[j],deck[i]];
      }
      if(fresh&&deck[deck.length-1][2]===fresh[2])deck.unshift(deck.pop());
    }
    return deck.pop();
  }
  function boardExample(){return fresh||models[boardGoal][position>=4?1:0];}
  function boardResponse(hint){
    const [a,b,,total]=boardExample(),step=position%4;
    if(step===3)return;
    const gap=10-a, rest=b-gap, remaining=total-b;
    const [expected,selector,clue,reason]=independent?(total?
      [remaining/a,'.ring','Take away the loose counters on both sides. Share the remaining counters equally among the bags.',
        'Each bag holds '+remaining/a+'. Check your answer. '+a+' × '+remaining/a+' + '+b+' = '+total+'.']:
      [a+b,'.gridCell:empty','Fill the empty spaces first. Count on from ten using the rings left outside.',
        'Move '+gap+' into the frame. That leaves '+rest+' outside, so 10 + '+rest+' = '+(a+b)+'.']
    ):total?[
      [b,'.ring','Count the loose rings on the left. Remove that same number on the right.',
        'Subtract '+b+' from both sides. That leaves '+remaining+' units for '+a+' tiles.'],
      [a,'.unknownTile','Each x tile needs one equal group. Count the tiles.',
        'There are '+a+' identical tiles. Split '+remaining+' units into '+a+' equal groups.'],
      [remaining/a,'.grouped:first-child','Count only the dots inside one dashed box.',
        remaining+' ÷ '+a+' = '+remaining/a+'. Each tile has that value.']
    ][step]:[
      [gap,'.gridCell:empty','Count only the spaces without a counter.',
        a+' + '+gap+' = 10. Move '+gap+' of the '+b+' rings into the frame.'],
      [rest,'.outsideDots','Count only the rings outside the frame.',
        b+' − '+gap+' = '+rest+'. Those rings still count toward the total.'],
      [a+b,'.outsideDots','Start at ten and count on once for each ring outside.',
        'The full frame and the extra rings make 10 + '+rest+' = '+(a+b)+'.']
    ][step];
    const input=$('boardAnswer'), feedback=$('boardFeedback');
    const raw=labMathInput(input.value);
    const value=Number(raw);
    if(!hint&&!/^\d+$/.test(raw)){
      feedback.textContent='Enter a whole number, or choose Show a clue.';
      input.focus();
      return;
    }
    if(!hint&&value===expected){
      feedback.textContent='Yes. '+reason;
      input.readOnly=true;
      $('boardCheck').disabled=$('boardHint').disabled=true;
      $(independent?'boardFresh':'boardNext').focus();
      return;
    }
    let message=clue;
    if(independent){
      $('boardPicture').hidden=false;
      if(!hint&&total&&value===remaining)message='That is the total inside all the bags. How many are in one bag?';
      if(!hint&&!total&&value===10)message='Ten fills the frame. Count the extra rings too.';
    }else if(!hint){
      if(!total&&step===2&&value===10)message='Ten counts the full frame. What about the rings outside?';
      if(!total&&step===1&&value===b)message='Some rings moved into the frame. How many are still outside?';
      if(total&&step===1&&value===remaining)message='That counts all the units. How many tiles will share them?';
      if(total&&step===2&&value===a)message='That counts the groups. How many units are in one group?';
    }
    if(!hint){input.focus();input.select();}
    $('boardPicture').querySelectorAll(selector).forEach(el=>el.classList.add('boardClue'));
    feedback.textContent=(hint?'':'Try again. ')+message;
  }
  $('boardCheck').onclick=()=>boardResponse(false);
  $('boardHint').onclick=()=>boardResponse(true);
  $('boardAnswer').onkeydown=e=>{
    if(e.key==='Enter'&&!e.isComposing){e.preventDefault();$('boardCheck').click();}
  };
  function project(next){
    position=next;
    const guided=next>=4,step=next%4;
    const example=boardExample();
    $('boardTry').hidden=step===3;
    $('boardAnswer').value=$('boardFeedback').textContent='';
    $('boardAnswer').readOnly=$('boardCheck').disabled=$('boardHint').disabled=false;
    $('boardMenu').hidden=!fromMenu;
    $('boardStage').textContent=independent?'On your own':(fresh?'Work it out':guided?'Try together':'Model')+' · '+(step+1)+' of 4';
    $('boardHeading').textContent=lessons[boardGoal][0];
    $('boardStory').textContent=example[2];
    const [formula,question,action]=drawBoard($('boardPicture'),example,step);
    $('boardFormula').textContent=formula;
    $('boardPicture').hidden=independent;
    $('boardQuestion').textContent=independent?(example[3]?'How many counters are in each bag?':'How many counters are there in all?'):question;
    $('boardBack').hidden=independent;
    $('boardBack').disabled=next===0&&!fresh;
    $('boardBack').textContent=fresh&&next===0?'Return to question':'← Back';
    $('boardNext').textContent=independent?'Work through the steps':action||(fresh?'Return to question':guided?'Finish':'Try together →');
    $('boardFresh').textContent=fresh?'New problem':'Try on your own';
    $('boardReset').textContent=fresh?'Back to lesson':'Start over';
    $('boardHint').textContent=independent?'Show the model':'Show a clue';
    dialog.scrollTop=0;
  }
  function openBoard(goal,menu){
    boardGoal=goal;
    fromMenu=menu;
    fresh=null;
    independent=false;
    project(0);
    show('lessonBoard');
  }
  $('presentBoard').onclick=()=>openBoard(select.value,false);
  $('tryTens').onclick=()=>openBoard('tens',true);
  $('tryBalance').onclick=()=>openBoard('balance',true);
  $('boardMenu').onclick=chooseMath;
  $('boardFresh').onclick=()=>{
    fresh=nextExample(boardGoal);
    independent=true;
    project(0);
    $('boardAnswer').focus({preventScroll:true});
  };
  $('boardBack').onclick=()=>{
    if(position===0&&fresh){independent=true;project(0);}
    else project(position-1);
  };
  $('boardNext').onclick=()=>{
    if(independent){independent=false;project(0);}
    else if(fresh&&position===3){independent=true;project(0);}
    else if(position<7)project(position+1);
    else if(fromMenu)chooseMath();
    else dialog.close();
  };
  $('boardReset').onclick=()=>{fresh=null;independent=false;project(0);};
  let sets=[];
  const setLabel=i=>lessons[select.value][0]+' · Set '+(i+1);
  function equation([a,b,,total]){
    return total?a+'x + '+b+' = '+total:a+' + '+b+' = ____';
  }
  function showSet(){
    $('setAll').checked=false;
    const problems=$('setProblems');
    problems.replaceChildren();
    sets[$('setChoice').selectedIndex].forEach((example,i)=>{
      const button=part(problems,'button','outline',(i+1)+'. '+equation(example));
      button.onclick=()=>{
        boardGoal=select.value;
        fromMenu=false;
        fresh=example;
        independent=true;
        project(0);
        show('lessonBoard');
      };
    });
  }
  function loadSets(){
    const bank=questionBank(select.value);
    const count=Math.ceil(bank.length/3);
    sets=Array.from({length:count},()=>[]);
    bank.forEach((example,i)=>sets[i%count].push(example));
    $('setChoice').replaceChildren(...sets.map((set,i)=>new Option('Set '+(i+1)+' · '+set.length+' problems',String(i))));
    showSet();
  }
  $('setChoice').onchange=showSet;
  function printSets(teacher){
    const paper=$('sheet');
    paper.replaceChildren();
    paper.classList.remove('comprehension');
    const pictures=$('setPictures').checked;
    const adding=select.value==='tens';
    sets.forEach((set,i)=>{
      if(!$('setAll').checked&&i!==$('setChoice').selectedIndex)return;
      const page=part(paper,'article','practicePage independentPage');
      part(page,'header','',$('product-name').textContent+(teacher?' · Teacher key':' · Independent practice'));
      part(page,'h1','',setLabel(i));
      if(!teacher)part(page,'p','','Name _______________________    Date __________');
      part(page,'p','',adding?'Make ten. Show how you split the second number and find the total.':
        'Each tile stands for x. Solve for x and check your answer in the original equation.');
      set.forEach((example,j)=>{
        const [a,b,,total]=example;
        const block=part(page,'section','');
        part(block,'strong','problemNumber',(j+1)+'. '+equation(example));
        if(teacher){
          if(adding){
            const gap=10-a,rest=b-gap;
            part(block,'p','','Split '+b+' into '+gap+' and '+rest+'. Add '+gap+' to '+a+' to make ten.');
            part(block,'strong','solution',a+' + '+b+' = '+a+' + '+gap+' + '+rest+' = 10 + '+rest+' = '+(a+b));
          }else{
            const left=total-b,x=left/a;
            part(block,'p','','Subtract '+b+' from both sides. That gives '+a+'x = '+left+'.');
            part(block,'strong','solution','Divide both sides by '+a+'.  x = '+left+' ÷ '+a+' = '+x);
            part(block,'p','','Check by substituting. '+a+' × '+x+' + '+b+' = '+total);
          }
        }else{
          if(pictures)drawBoard(part(block,'div','paperDrawing'),example,0);
          for(let k=0;k<(pictures?2:4);k++)part(block,'div','responseLine');
        }
      });
    });
    sendToPrinter(paper);
  }
  $('setPaper').onclick=()=>printSets(false);
  $('setKeys').onclick=()=>printSets(true);
  update();
  $('paperBoard').onclick=()=>{
    const paper=$('sheet');
    paper.replaceChildren();
    paper.classList.remove('comprehension');
    const page=part(paper,'article','practicePage boardPaper');
    part(page,'header','',$('product-name').textContent+' · Math');
    part(page,'h1','',lessons[select.value][0]);
    part(page,'p','','Name _______________________    Date __________');
    models[select.value].forEach((example,index)=>{
      const section=part(page,'section','');
      part(section,'strong','',(index+1)+'. '+example[2]);
      const [formula]=drawBoard(part(section,'div','paperDrawing'),example,0);
      part(section,'strong','',formula);
      part(section,'p','',example[3]?'Cross out equal amounts on both sides. Group the remaining units and solve for x. Check your answer.':
        'Move rings into empty spaces. Cross out each ring you move. Write the new sum and explain why it works.');
      for(let i=0;i<2;i++)part(section,'div','responseLine');
    });
    sendToPrinter(paper);
  };
  const reasoning={
    'make-ten':'For 8 + 4, split 4 into 2 and 2. The first 2 makes ten and the other 2 brings the sum to 12.',
    'fill-the-frame':'One new counter goes into the last space. Three of the four remain outside, so the total is 10 + 3.',
    'market-total':'Move 2 of the 7 green apples into the group of 28. Five remain. The total stays 35.',
    'two-step-equations':'Subtract the single $5 fee from $29, then share $24 equally among four tickets. Each costs $6.',
    'counter-bags':'Set the three loose counters aside before dividing. Ten counters split into two equal groups gives five in each bag.',
    'bike-rentals':'After three hours both cost $12. For each additional hour Shop A costs $2 less, so after five hours it saves $4.',
    'context-clues':'Jo sliding on the ice shows that slick means slippery. Gaining height in a few steps suggests a sharp rise.',
    'quiet-library':'“No sound at all” explains silent. The crash ends the silence because it is loud.',
    'two-banks':'A canoe and water suggest the edge of a river. Depositing a paycheck suggests a place that handles money.',
    'survey-evidence':'Twelve votes led the club poll, but a majority requires at least 15 of 28. Only art club members were asked.',
    'class-vote':'Five out of ten is exactly half. A majority needs at least one more vote.',
    'two-polls':'Compare 12 out of 20 with 15 out of 30. The garden club has fewer votes for trees but a larger share, 60% versus 50%.'
  };
  function printPractice(teacher){
    const paper=$('sheet');
    paper.replaceChildren();
    paper.classList.remove('comprehension');
    const specs=$('practiceRange').value==='all'?Object.values(pathways).map(group=>group[select.value]):[selectedPractice()];
    for(const spec of specs){
      const page=document.createElement('article');
      page.className='practicePage';
      paper.append(page);
      function add(tag,text,parent=page,style=''){
        const node=document.createElement(tag);
        node.textContent=text;
        node.className=style;
        parent.append(node);
        return node;
      }
      add('header',$('product-name').textContent+(teacher?' · Teacher key':' · Practice'));
      add('h1',spec.title);
      if(!teacher){
        add('p','Name _______________________    Date __________');
        add('p',spec.facts?'Make a ten to solve each sum. Show how you split the second number.':'Read the passage. Circle one answer for each question.');
      }
      if(spec.lines)add('p',spec.lines.join(' '));
      practiceRows(spec).forEach(({question,choices,index,answer},i)=>{
        const block=add('section','');
        add('strong',(i+1)+'. '+question+(choices?'':' = ____'),block,choices?'':'sum');
        if(teacher){
          add('div',choices?'ABC'[index]+'. '+answer:answer,block,'solution');
        }else if(choices){
          const list=add('ol','',block);
          choices.forEach(choice=>add('li',choice,list));
        }else{
          for(let j=0;j<3;j++)add('div','',block,'responseLine');
        }
      });
      if(teacher){
        add('strong','One way to explain it');
        add('p',reasoning[spec.name]);
        add('p','The letters match this printed sheet. In the digital activity, check the answer text because the choices can move.');
      }else if(spec.lines){
        add('strong','Explain one answer using a detail or a calculation.');
        for(let j=0;j<2;j++)add('div','',page,'responseLine');
      }
    }
    sendToPrinter(paper);
  }
  $('practicePaper').onclick=()=>printPractice(false);
  $('practiceAnswers').onclick=()=>printPractice(true);
  function printLesson(teacher){
    const paper=$('sheet');
    paper.replaceChildren();
    paper.classList.toggle('comprehension',teacher);
    function add(tag,text){
      const el=document.createElement(tag);
      el.textContent=text;
      paper.append(el);
    }
    add('strong',$('product-name').textContent);
    add('h1',teacher?'Teacher guide · '+lessons[select.value][0]:'Exit ticket');
    if(teacher){
      ['Goal','Model','Try together','Exit ticket','Teacher key','Next steps','Continue in Packets'].forEach((heading,i)=>{
        add('strong',heading);
        add('p',$(fields[i]||'makerTip').textContent);
      });
    }else{
      add('p','Name ____________________    Date __________');
      add('p',$('exitText').textContent);
      for(let i=0;i<6;i++)add('div','');
    }
    sendToPrinter(paper);
  }
  $('printTicket').onclick=()=>printLesson(false);
  $('printPlan').onclick=()=>printLesson(true);
})();
