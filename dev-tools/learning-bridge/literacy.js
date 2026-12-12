// Self-contained practice. Each question gives a clue before the learner tries again.
const {chooseLiteracy, readingLessons} = (() => {
  const tasks = {
    blend: {
      title:'Blend sounds', subject:'sounds',
      rows:[
        ['Listen to three sounds. Which word do they make?', ['m','a','p'], ['mat','map','mop'], 'map', 'Listen for the last sound and the vowel in the middle.', 'The sounds m, a and p blend into map.'],
        ['Which word do you hear when you put the sounds together?', ['s','u','n'], ['sun','fun','sit'], 'sun', 'Listen for the first sound. Then check the vowel.', 'The sounds s, u and n blend into sun.'],
        ['Which word matches all three sounds?', ['f','i','sh'], ['fin','dish','fish'], 'fish', 'Check the beginning and the end. Two letters can stand for one sound.', 'Fish has four letters and three sounds. The letters sh make one sound.']
      ]
    },
    rhyme: {
      title:'Find a rhyme', subject:'sounds',
      rows:[
        ['Which word rhymes with cat?', ['cat'], ['cup','hat','cap'], 'hat', 'Listen to the vowel and the sounds that follow it.', 'Cat and hat both end with the sound of at.'],
        ['Which word rhymes with sun?', ['sun'], ['sand','sit','run'], 'run', 'Say sun slowly. Look for a word that ends in un.', 'Sun and run share the ending un.'],
        ['Which word rhymes with fish?', ['fish'], ['dish','fan','fin'], 'dish', 'Say the last part of fish. Which word ends the same way?', 'Fish and dish share the ending ish.']
      ]
    },
    gist: {
      title:'Find the main idea', subject:'reading',
      name:'A quieter lunch break',
      sentences:[
        'At lunch, some students wanted a quiet place to read.',
        'The school library was full, so the student council asked to use an empty classroom.',
        'During a one-week trial, every seat filled up by noon.',
        'The council asked for a second room, and volunteers offered to help supervise it.'
      ],
      evidence:[[0],[2],[1,2,3]],
      rows:[
        ['What problem started the project?', [], ['Students needed a quiet space.','Students wanted a longer lunch.','The library had closed.'], 'Students needed a quiet space.', 'Read the first sentence again. What did students want?', 'The students wanted a quiet place to read, and the library was full.'],
        ['Which detail best supports asking for another room?', [], ['The trial lasted one week.','Volunteers offered to help.','Every seat filled up by noon.'], 'Every seat filled up by noon.', 'Look for evidence that one room might be too small.', 'Full seats show how many students wanted the space. Volunteers could help run it.'],
        ['Which sentence sums up both paragraphs?', [], ['The library was full at lunch.','Students tried a reading space and found demand for more.','The school opened two new libraries.'], 'Students tried a reading space and found demand for more.', 'Choose an answer that includes both the solution and what happened next.', 'The first paragraph explains the need. The second shows the response to the trial.']
      ]
    },
    infer:{
      title:'Make an inference',subject:'reading',
      name:'The repair café',
      sentences:[
        'For three Fridays, students ran a free bike repair café at school from 3 to 4.',
        'Only two neighbors came, but the sign-up page received several messages asking about evening hours.',
        'The students kept the same location and moved the next session to 6.',
        'That Friday, twelve neighbors brought bikes, and the team ran out of spare tubes.'
      ],
      evidence:[[1],[2,3],[3]],
      rows:[
        ['What might have kept neighbors from coming at first?',[],['The price was too high.','The hours were inconvenient.','The location was too far away.'],'The hours were inconvenient.','What change did people ask about?','Messages about evening hours suggest that an afternoon visit was difficult for some neighbors.'],
        ['Which conclusion fits the evidence?',[],['Later hours may have helped.','The move proved everyone prefers evenings.','A new location drew more visitors.'],'Later hours may have helped.','Compare what changed with what stayed the same. How much can one Friday tell us?','More neighbors came after the time changed, but one busy evening cannot prove why they came.'],
        ['What should the team do before the next session?',[],['Start charging for repairs.','Move to another school.','Bring more spare tubes.'],'Bring more spare tubes.','What did the team run out of?','Extra tubes would address a specific problem the team observed.']
      ]
    }
  };
  function markEvidence(on){
    const indices=task.evidence[index];
    const lines=$('sourceText').querySelectorAll('span');
    lines.forEach((line,i)=>line.classList.toggle('clue',on && indices.includes(i)));
    $('evidence').setAttribute('aria-pressed',String(on));
    $('evidence').textContent=on?'Hide evidence':'Show evidence';
    $('evidence').setAttribute('aria-describedby',on?indices.map(i=>'line-'+i).join(' '):'sourceHeading');
  }
  $('evidence').onclick=()=>markEvidence($('evidence').getAttribute('aria-pressed')!=='true');
  function passage(){
    const title=document.createElement('strong');
    title.id='sourceHeading';
    title.textContent=task.name;
    $('sourceText').replaceChildren(title);
    task.sentences.forEach((sentence,i)=>{
      if(i%2===0) $('sourceText').append(document.createElement('p'));
      const line=document.createElement('span');
      line.id='line-'+i;
      line.textContent=sentence;
      $('sourceText').lastChild.append(line,' ');
    });
    markEvidence(false);
    $('readFile').dataset.book=Object.keys(tasks).find(key=>tasks[key]===task);
  }
  const player=new Audio();
  let generation=0, task, index;
  function stop(){
    generation++;
    player.onended=player.onerror=null;
    player.pause();
    $('clipStatus').textContent='';
    for(const part of $('parts').children) part.classList.remove('playing');
  }
  function play(keys){
    stop();
    const token=generation;
    function fail(){
      if(token!==generation) return;
      stop();
      $('parts').hidden=false;
      syncParts();
      $('clipStatus').textContent='Audio unavailable. Use the letters to practice.';
    }
    function cue(i){
      if(token!==generation) return;
      if(i===keys.length){stop();return;}
      const key=keys[i];
      for(const part of $('parts').children) part.classList.toggle('playing',part.textContent===key);
      player.onerror=fail;
      player.onended=()=>cue(i+1);
      player.src=window.labClips[key];
      player.play().catch(fail);
    }
    cue(0);
  }
  function syncParts(){
    $('showParts').setAttribute('aria-expanded',String(!$('parts').hidden));
    $('showParts').textContent=$('parts').hidden?'Show letters':'Hide letters';
  }
  $('showParts').onclick=()=>{$('parts').hidden=!$('parts').hidden;syncParts();};
  dialog.addEventListener('close',stop);
  function drawItem(){
    stop();
    const [question,keys,choices,answer,hint,why]=task.rows[index];
    const reading=task.subject==='reading';
    $('litStep').textContent=(reading?'Reading':'Words & sounds')+' · '+(index+1)+' of '+task.rows.length;
    $('litTitle').textContent=task.title;
    $('sourceText').hidden=!reading;
    $('readActions').hidden=!reading;
    if(reading) passage();
    $('litQuestion').textContent=question;
    $('soundControls').hidden=reading;
    $('parts').hidden=true;
    syncParts();
    $('parts').replaceChildren(...keys.map(key=>{
      const part=document.createElement('button');
      part.className='outline';
      part.textContent=key;
      part.setAttribute('aria-label','Hear '+key);
      part.onclick=()=>play([key]);
      return part;
    }));
    $('playClips').textContent=keys.length>1?'Play sounds':'Play word';
    $('playClips').onclick=()=>play(keys);
    $('litFeedback').textContent='';
    $('litNext').hidden=true;
    const last=index===task.rows.length-1;
    $('litNext').textContent=last?'Finish':'Next →';
    $('litNext').onclick=()=>{if(last) dialog.close(); else {index++;drawItem();}};
    const answers=$('litAnswers');
    answers.replaceChildren();
    for(const choice of choices){
      const b=document.createElement('button');
      b.className='outline';
      b.textContent=choice;
      b.onclick=()=>{
        if(choice!==answer){$('litFeedback').textContent=hint;return;}
        $('litFeedback').textContent=why;
        b.classList.add('correct');
        for(const el of answers.children) el.disabled=true;
        if(!reading) play([answer]);
        $('litNext').hidden=false;
        $('litNext').focus();
      };
      answers.append(b);
    }
    $('litQuestion').focus({preventScroll:true});
    dialog.scrollTop=0;
  }
  function start(key){
    audio.pause();
    task=tasks[key];
    index=0;
    show('literacy');
    drawItem();
  }
  $('hearStory').onclick=()=>start('blend');
  const menus={
    sounds:[
      ['Blend sounds','Listen to separate sounds and put them together.',()=>start('blend')],
      ['Find a rhyme','Listen for words with the same ending sound.',()=>start('rhyme')],
      ['Hear translated directions','Pick a language, then try blending.',$('hear').onclick]
    ],
    reading:[
      ['Find the main idea','Read about a student council project and identify supporting evidence.',()=>start('gist')],
      ['Make an inference','Use clues to explain why attendance changed at a bike repair café.',()=>start('infer')],
      ['Use context clues','Choose missing words in a library story.',()=>story(1)],
      ['Evaluate a claim','Check a student newspaper headline using survey data.',()=>story(newsroom)]
    ]
  };
  function openMenu(subject){
    stop();
    $('subject').textContent=subject==='sounds'?'Words & sounds':'Reading';
    const list=$('literacyChoices');
    list.replaceChildren();
    for(const [title,summary,run] of menus[subject]){
      const button=document.createElement('button');
      const label=document.createElement('strong'), description=document.createElement('span');
      label.textContent=title;
      description.textContent=summary;
      button.append(label,description);
      button.onclick=run;
      list.append(button);
    }
    showSubject('literacyMenu',subject==='sounds'?['make','vocab']:['maze','read-along','vocab']);
  }
  $('litBack').onclick=()=>openMenu(task.subject);
  return {chooseLiteracy:openMenu,readingLessons:{gist:tasks.gist,infer:tasks.infer}};
})();
