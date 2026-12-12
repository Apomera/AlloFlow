// This file is loaded only by the educator release.
(()=>{
  const el=id=>document.getElementById(id),browser=window.labLessonBrowser;
  const picker=el('teachPick'),notes=new Map(window.labMathGuidance.map(d=>[d.id,d]));
  const node=(tag,text)=>{const n=document.createElement(tag);n.textContent=text;return n};
  const title=d=>d.label+' · '+d.title;
  const moves={
    parts:'If they count all the counters again, move one part under a cup. Ask which counters the question is asking about.',
    ten:'If they give the number already on the frame, cover the filled spaces. Have them point to one empty space at a time.',
    teen:'If they count every dot, cover the full ten. Ask them to start at ten and touch only the extra ones.',
    bridge:'If they use a counter twice, move it into the frame. Ask which counters are still outside the ten.',
    back:'If they subtract the full amount again at ten, keep the counters already removed in view. Ask how many more must go.',
    trade:'If the total changes during the trade, line up ten loose ones beside one rod. Exchange them and recount the value.',
    groups:'If they add the two factors, ask them to make one complete row. Copy that row until they have the requested number of groups.',
    share:'If they give the number of groups, label each group with a person. Share one item at a time. Ask what one person gets.',
    half:'If the parts are unequal, pair the objects across two rows. Adjust until every object has a partner, then count just one row.',
    tenths:'If they read tenths as hundredths, outline one shaded column. Count its ten squares before counting the other shaded columns.',
    story:'If they add both numbers, draw the total as one bar. Mark the amount already there and ask which section shows the new arrivals.',
    box:'If they add the known part and the total, put the total above a divided bar. Ask what belongs beside the known part.',
    line:'If they count the starting point as a jump, mark it zero. Say one only when the first space has been crossed.',
    columns:'If places get mixed, label the tens and ones columns. Line up the ones first and name the unit after each sum.',
    unbundle:'If the total changes when opening a ten, pause before subtracting. Count the same amount as tens and loose ones both ways.',
    quarters:'If they divide by two, split each half once more. Match all four shares and count a single share.',
    fraction:'If they stop at one quarter, count one share first. Mark how many shares the numerator asks for and combine only those.',
    factor:'If they give the total again, build the stated number of rows. Share the total equally, then check by multiplying.'
  };
  // Choose by the observed strategy. Do not infer a placement from a score.
  // Use only sets present in this release, with their original student and teacher links.
  const nextSets={
    parts:[['They can name both parts. Change which part is missing.','difference']],
    ten:[['They can fill the frame. Use the rest of the second number.','steps']],
    teen:[['They recognize a ten and some ones. Build a teen from two smaller numbers.','jumps']],
    bridge:[['They lose track of the amount left. Fill in the steps first.','steps'],
      ['They can get to ten but lose the next jump. Mark it on a line.','jumps'],
      ['They can explain both jumps. Compare nearby sums and then solve a story.','contrast']],
    back:[['They can subtract across ten. Change which part of the story is missing.','difference']],
    trade:[['They trade even when there are fewer than ten ones. Compare two examples.','decision'],
      ['They can trade with blocks. Record the new ten on a grid.','writing']],
    groups:[['They count the groups instead of all the tiles. Model one row at a time.','lesson'],
      ['They can find the total. Change which amount is missing.','compare']],
    share:[['They have trouble sharing evenly. Deal one counter to each group.','counters'],
      ['They mix up how many groups and how many in each. Label the unknown.','quotient']],
    half:[['They can make two equal shares. Show the same length with smaller equal parts.','strips']],
    story:[['They are ready to compare stories. Mark the start, the change and the amount left.','difference']],
    box:[['They can find the missing addend. Compare two missing parts in subtraction.','difference']],
    line:[['They can count the spaces. Show two jumps that go through ten.','jumps']],
    columns:[['They line up the ones. Decide when the ones make a new ten.','decision'],
      ['They know when to trade. Record both places on a grid.','writing']],
    unbundle:[['The total changes during a trade. Open a ten with blocks and check the value.','blocks'],
      ['They open a ten every time. Compare the ones before choosing.','regroup'],
      ['They can trade. Ask them to explain and check their choice.','explain'],
      ['They explain two-digit trades independently. Try trading across a zero.','digits'],
      ['They always start in the same place. Compare 617 − 108 and 607 − 108. Which place can give a group to the ones?','path'],
      ['They can trade across one zero. Try two zeros. After each trade, ask how they know the value stayed the same.','places']],
    quarters:[['They can make fourths. Find equal lengths after splitting each fourth.','strips']],
    fraction:[['They can name the shaded part. Find a second name for the same length.','strips']],
    factor:[['They give the total instead of one group. Compare both story types.','compare'],
      ['They find the missing factor. Change which part of a division story is unknown.','quotient']]
  };
  function follow(d,links){
    // The decimal lesson has no matching ready-made set. Use its own planner.
    const list=el('mathFollowList');
    list.replaceChildren();
    const options=[...el('studioSet').options];
    for(const [observation,id] of nextSets[d.id]||[]){
      const option=options.find(o=>o.value===id);
      if(!option)continue;
      const row=node('li',''),go=node('button',option.textContent+' →');
      go.className='helpLink';
      go.onclick=()=>window.labOpenWorksheet(id);
      row.append(node('span',observation),go);
      list.append(row);
    }
    list.hidden=!list.children.length;
    el('mathWatch').textContent=list.hidden?
      (d.id==='tenths'?'Ask the student to shade three tenths. If they shade three squares on a hundred grid, trace one whole column. Ask how many squares are in each tenth. Then try a new number.':
        'Have the student show the first step on a new problem. Model it again if needed. Check once more without a prompt.'):
      'Ask the student to show how they solved one problem. Choose a worksheet that fits what you saw.';
    el('repeatLesson').href=links.mathGroup;
    el('newProblems').href=links.mathPlan;
  }
  function printGuides(lessons){
    const sheet=el('sheet');
    sheet.classList.remove('comprehension');
    sheet.replaceChildren(...lessons.map(d=>{
      const note=notes.get(d.id),prior=browser.find(note.prior);
      const page=node('article','');page.className='lessonNotes';
      const top=node('div','');top.className='lessonPrintTop';
      top.append(node('strong',el('product-name').textContent),node('b','Private teaching guide · '+d.label));
      const model=node('div',''),figure=node('div','');
      model.className='lessonPrintModel';browser.picture(figure,d);
      const script=node('div','');
      script.append(node('h2','1   Model it'),node('p',note.script));
      model.append(figure,script);
      const table=document.createElement('table'),head=table.createTHead().insertRow();
      for(const label of ['Ask and pause','Look for','If needed']){
        const th=node('th',label);th.scope='col';head.append(th);
      }
      const body=table.createTBody();
      for(const s of note.steps){
        const row=body.insertRow();
        for(const text of [s.question,s.answer,s.repair])row.insertCell().textContent=text;
      }
      const check=node('p','');
      check.append(node('strong','Expected answer · '+note.check+'. '),'Ask how they checked it. Accept speech, pointing, a drawing or writing.');
      const follow=node('div','');follow.className='lessonPrintNext';
      follow.append(node('strong','Check again later · '+note.later),node('p','Expected answer · '+note.laterAnswer+
        (prior?' · Revisit '+title(prior):'')));
      const practice=node('div','');
      const [first,,,,exit]=note.worksheet;
      practice.append(node('strong','Student worksheet · '+d.label));
      for(const [label,item] of [['First guided problem',first],['Exit check',exit]]){
        const row=node('div','');
        row.append(label+' · '+item.question+'\u2003',node('strong','Answer · '+item.answer));
        practice.append(row);
      }
      page.append(top,node('h1',d.title),node('p',note.goal),model,
        node('h2','2   Work together · '+note.guide),table,
        node('h2','3   Try independently · '+note.solo),check,node('p',moves[d.id]),follow,
        practice);
      return page;
    }));
    sheet.hidden=false;
    window.addEventListener('afterprint',()=>{sheet.hidden=true;sheet.replaceChildren()},{once:true});
    window.print();
  }
  function show(d){
    const note=notes.get(d.id),paths=browser.urls(d);
    picker.value=d.id;
    el('teachName').textContent=title(d);
    browser.picture(el('teachDrawing'),d);
    el('mathAim').textContent=note.goal;
    el('lessonReviewDemo').hidden=d.id!=='unbundle';
    el('mathTell').textContent='Choose '+d.label+' in Math lessons. After the model, the worksheet begins with '+note.worksheet[0].question;
    el('worksheetSteps').replaceChildren(...note.worksheet.map((part,i)=>{
      const row=node('li',''),prompt=node('div','');
      prompt.append(node('strong',part.stage),node('p',part.question));
      const check=node('details',''),button=node('summary','Check the answer');
      button.setAttribute('aria-label','Check the answer to problem '+(i+1));
      const explanation=node('p','');
      explanation.append(node('strong',part.answer),' · '+part.explain);
      check.append(button,explanation);
      row.append(prompt,check);
      return row;
    }));
    const links={
      lessonProject:'math-studio/Board.html#'+d.id,
      mathGroup:'math-studio/Groups.html#'+d.id,
      mathPractice:paths.learn,teachPreview:paths.work,teachPrint:paths.print,
      mathEdit:'studio-review.html#lesson/'+d.id,
      mathSetup:'math-lessons/Teacher/Worksheet-'+d.label+'.json',
      mathKey:'math-lessons/Teacher/'+d.label+'-key.html',
      mathPlan:'math-studio/Worksheets.html#'+d.id+'/plan'
    };
    for(const [name,path] of Object.entries(links))el(name).href=path;
    follow(d,links);
    // Local file links can navigate to the raw JSON instead of downloading it.
    // Reuse the same private Studio setup without fetching across file origins.
    if(location.protocol==='file:')el('mathSetup').onclick=event=>{
      event.preventDefault();
      const download=document.createElement('a');
      download.href=URL.createObjectURL(new Blob([JSON.stringify(note.setup)],{type:'application/json'}));
      download.download='Worksheet-'+d.label+'.json';
      download.click();
      setTimeout(()=>URL.revokeObjectURL(download.href),30000);
    };
    el('mathScript').textContent=note.script;
    el('mathGuided').textContent=note.guide;
    el('lessonSoloPrompt').textContent=note.solo;
    el('mathAnswer').textContent='Expected answer · '+note.check+'. Ask how they checked it.';
    el('lessonRepair').textContent=moves[d.id];
    el('lessonLater').textContent='Check again later · '+note.later+'   /   Expected answer · '+note.laterAnswer;
    el('mathAnswer').parentElement.open=false;
    const prior=browser.find(note.prior);
    el('mathPrior').hidden=!prior;
    el('mathPrior').textContent=prior?'Revisit '+title(prior)+' →':'';
    el('mathPrior').onclick=()=>{if(prior)go(prior)};
    el('mathPrompts').replaceChildren(...note.steps.map(s=>{
      const details=document.createElement('details');
      details.append(node('summary',s.question),node('p','Look for '+s.answer+'. '+s.repair));
      return details;
    }));
    el('mathSend').onclick=()=>send(d,paths);
    el('printTeachingGuide').onclick=()=>printGuides([d]);
    el('lessonFeature').onclick=()=>{
      el('tabDirectory').click();
      el('featurePlan').open=true;
      const select=el('featureMath');
      select.value=d.id;
      select.dispatchEvent(new Event('change'));
      el('featurePlan').scrollIntoView({block:'start'});
      select.focus({preventScroll:true});
    };
  }
  function go(d){
    show(d);
    el('teacherMath').scrollIntoView({block:'start'});
    picker.focus({preventScroll:true});
  }
  function send(d,paths){
    const english=window.labMathText.labels('en');
    const bundle={kind:'studio',forLanguage:code=>{
      const localized=window.labMathText.labels(code);
      // Keep the take-home routine focused on the lesson followed by the worksheet.
      // Only student assets from the prebuilt public site may go into this ZIP.
      const files=['learn','work','print'].map((key,i)=>({
        name:d.label+'-'+key+'.html',
        title:(i<2?(i+1)+' · ':'')+english[key],
        translatedTitle:localized?.[key],
        getBytes:()=>window.labPublicMathFile(paths[key])
      }));
      return {mathLesson:d.label,title:title(d),translatedTitle:window.labMathText.title(d,code),files};
    }};
    window.labHomeGuide(bundle);
    window.labClassDirections(d,bundle.forLanguage('en').files);
  }
  browser.choose(picker,'bridge','en');
  picker.onchange=()=>show(browser.find(picker.value));
  show(browser.find(picker.value));
  el('printTeachingSet').onclick=()=>printGuides(window.labMathLessons);
  el('tourMath').onclick=()=>{
    el('panel').close();
    document.querySelectorAll('nav button')[1].click();
    el('tabStudio').click();
    go(browser.find('unbundle'));
  };
  window.labTeachLesson=lesson=>{
    el('tabStudio').click();
    go(lesson);
  };
})();
