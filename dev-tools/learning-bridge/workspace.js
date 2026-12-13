// Roles are navigation preferences, not access controls. Never save file or learner data here.
(()=>{
  const byId=id=>document.getElementById(id);
  const teacher=()=>document.body.dataset.view==='educators';
  const bar=byId('teacherTabs'),workspace=byId('workspace'),explore=byId('explore');
  const studio=byId('studio');
  const library=byId('library');
  if(!studio)byId('tabStudio').remove();
  const buttons=[...bar.querySelectorAll('[role="tab"]')];
  const forTab=button=>byId(button.getAttribute('aria-controls'));
  const key='lab-educator-task';
  let task='directory';
  try{
    const saved=sessionStorage.getItem(key);
    if(buttons.some(b=>forTab(b).id===saved))task=saved;
  }catch{}
  function layout(){
    const isTeacher=teacher();
    bar.hidden=!isTeacher;
    workspace.hidden=!isTeacher;
    byId('teachMath').hidden=!isTeacher;
    byId('studioReturns').hidden=byId('reviewPaper').hidden=!studio;
    byId('openGuide').hidden=isTeacher;
    byId('catalogLink').hidden=!isTeacher;
    byId('browseLibrary').hidden=isTeacher;
    byId('action').classList.toggle('primary',isTeacher);
    byId('seeTools').textContent=isTeacher?'Find a full tool ↑':'Full activities ↑';
    if(isTeacher&&workspace.nextElementSibling!==explore)workspace.after(explore);
    if(!isTeacher&&workspace.previousElementSibling!==explore)workspace.before(explore);
    if(isTeacher&&library.parentElement!==byId('directory'))byId('directory').append(library);
    if(!isTeacher&&library.nextElementSibling!==explore)explore.before(library);
    for(const button of buttons){
      const panel=forTab(button);
      const selected=panel.id===task;
      panel.hidden=isTeacher?!selected:panel.id!=='directory';
      button.tabIndex=selected?0:-1;
      button.setAttribute('aria-selected',String(selected));
      if(isTeacher){
        panel.setAttribute('role','tabpanel');
        panel.setAttribute('aria-labelledby',button.id);
        panel.tabIndex=0;
      }else{
        panel.removeAttribute('role');
        panel.removeAttribute('tabindex');
        if(panel.id==='directory')panel.setAttribute('aria-labelledby','fullTitle');
      }
    }
  }
  function activate(name,focus=false){
    const tab=buttons.find(b=>forTab(b).id===name);
    if(!tab)return;
    task=name;
    try{sessionStorage.setItem(key,task);}catch{}
    layout();
    if(focus)tab.focus();
  }
  buttons.forEach((button,i)=>{
    button.onclick=()=>activate(forTab(button).id);
    button.onkeydown=event=>{
      const n=buttons.length;
      const next={ArrowLeft:(i+n-1)%n,ArrowRight:(i+1)%n,Home:0,End:n-1}[event.key];
      if(!Number.isInteger(next))return;
      event.preventDefault();
      activate(forTab(buttons[next]).id,true);
    };
  });
  byId('seeTools').onclick=()=>{
    if(teacher())activate('directory');
    const title=byId(teacher()?'fullTitle':'libraryTitle');
    title.focus({preventScroll:true});
    title.scrollIntoView({block:'start'});
  };
  byId('reviewPlan').onclick=()=>{
    activate('planner');
    byId('keyPanel').open=true;
    byId('lessonGoal').focus();
  };
  byId('tourWeek').onclick=byId('featureShortcut').onclick=()=>{
    byId('panel').close();
    document.querySelectorAll('nav button')[1].click();
    activate('directory');
    byId('featurePlan').open=true;
    byId('featurePlan').scrollIntoView({block:'start'});
    byId('feature1').focus({preventScroll:true});
  };
  function printPilot(includeStaff){
    if(!window.labPilot)return;
    const sheet=byId('sheet'),page=byId('pilotOverview').content.cloneNode(true);
    page.querySelector('.pilotLabel').textContent=byId('product-name').textContent;
    page.querySelector('.pilotOrg').textContent=byId('organization').textContent;
    page.querySelector('.pilotReview').textContent=byId('tourMath')?
      'Choose Teach M15 to model 32 − 5. Open Review math work to compare two fictional requests for help with 31 − 8. Choose Teach together for a fresh model. Back in M15, try W07 with blocks under Choose follow-up practice.':
      byId('tourReview')?
      'Open Review math work. Two fictional learners asked about 32 − 5. Compare their saved block models, then try the same problem together with a fresh model.':
      'In the lesson planner, choose Make ten to add. Model one example, ask students to explain a second, then use the exit ticket to choose a follow-up.';
    const credits=byId('team').cloneNode(true);
    credits.removeAttribute('id');
    page.querySelector('.pilotCredits').append(credits);
    if(includeStaff){
      const extra=byId('staffPagesTemplate').content.cloneNode(true);
      const mast=page.querySelector('.pilotMast');
      const headings=['Teacher · 2 of 3','School and IT · 3 of 3'];
      extra.querySelectorAll('.staffPage').forEach((section,i)=>{
        const header=mast.cloneNode(true);
        header.querySelector('b').textContent=headings[i];
        section.prepend(header);
      });
      if(byId('tourMath')){
        extra.querySelector('.staffTry').textContent='Open index.html#math/M15 and choose Open worksheet. Try index.html#math/W07 for a specific practice set.';
      }else extra.querySelector('.staffMath').remove();
      page.append(extra);
    }
    sheet.classList.remove('comprehension');
    sheet.replaceChildren(page);sheet.hidden=false;
    window.addEventListener('afterprint',()=>{sheet.hidden=true},{once:true});
    window.print();
  }
  byId('pilotPrint').onclick=()=>printPilot(false);
  byId('staffPrint').onclick=()=>printPilot(true);
  if(studio){
    byId('studioToReturns').onclick=()=>activate('returns',true);
    byId('reviewPaper').onclick=()=>{
      activate('studio',true);
      if(byId('worksheetShelf')){
        byId('worksheetShelf').open=true;
        byId('studioSet').focus();
      }
    };
  }
  document.addEventListener('lab:view',layout);
  layout();
  if(location.hash==='#district-tour'&&document.documentElement.dataset.pilot==='on'){
    byId('settings').click();
  }else if(location.hash==='#educators'){
    document.querySelectorAll('nav button')[1].click();
    activate('directory');
  }
})();
