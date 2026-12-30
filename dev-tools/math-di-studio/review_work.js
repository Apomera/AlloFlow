// Private review is transient. Nothing from the returned file is copied into
// the worksheet history, teacher setup, or newly exported student files.
(()=>{
 const reader=worksheetReview;
 const dialog=el('return-dialog'),list=el('return-list'),mode=el('retry-mode');
 const part=el('return-part'),skill=el('return-skill'),answers=el('retry-answers'),paperVersion=el('paper-version');
 const promptMode=el('retry-prompts'),groupMode=el('retry-groups'),blockMode=el('retry-blocks'),limits=el('retry-limits');
 const guided=()=>['guided','request','coach'].includes(mode.value);
 const skillName=id=>id==='own'?'Equation':id==='written'?'Free text':skills.find(l=>l.id===id).title;
 const versionLabel=plan=>(plan.number?'Version '+plan.number+' · ':'')+plan.code;
 let active=null,request=0;
 const node=(name,cls,text)=>{
  const element=document.createElement(name);
  if(cls)element.className=cls;
  if(text!==undefined)element.textContent=text;
  return element;
 };
 const observations=createStepReview({node,parent:dialog,jumpTo:()=>{
  part.value=skill.value='';el('return-show').value='all';filter();
 },selectPractice:({indices,mode:practice,prompts})=>{
  if(!active||!versions.includes(active.plan))return;
  mode.value=practice;promptMode.value=prompts;
  useSelection(active.plan,indices);
 }});
 const items=()=>Array.from(list.children);
 const selected=()=>items().flatMap((li,i)=>li.querySelector('input').checked?[i]:[]);
 function replay(box,row,index){
  const {info,trail}=row,last=trail.length-1;
  if(!row.usedMat){box.append(node('strong','','No jumps recorded'));return}
  const plot=node('div','return-plot'),caption=node('div','return-jump-status');
  caption.setAttribute('role','status');caption.setAttribute('aria-atomic','true');
  const actions=node('div','return-jump-actions');
  const control=(name,j)=>{
   const b=node('button','',name);b.type='button';
   b.setAttribute('aria-label',name+' for problem '+(index+1));
   b.onclick=()=>{const next=j();if(next!==at&&next>=0&&next<=last)show(next)};
   actions.append(b);return b;
  };
  let at=last;
  const start=control('Start',()=>0),prev=control('Back one',()=>at-1),next=control('Next jump',()=>at+1),end=control('End',()=>last);
  function show(n){
   at=n;
   // Geometry and captions come only from the validated integer path.
   setSafeDom(plot,JumpLine.graphic(info,trail.slice(0,n+1)));
   caption.textContent=n?'Jump '+n+' of '+last+' · '+JumpLine.describe(trail[n-1],trail[n]):'Start at '+JumpLine.words(trail[0])+'.';
   for(const b of [start,prev])b.setAttribute('aria-disabled',String(!n));
   for(const b of [next,end])b.setAttribute('aria-disabled',String(n===last));
  }
  box.append(node('strong','','Student path · '+JumpLine.tally(trail)),plot,caption);
  if(last){
   const details=node('details'),list=node('ol');
   for(let j=1;j<=last;j++)list.append(node('li','',JumpLine.describe(trail[j-1],trail[j])));
   details.append(node('summary','','All jumps for problem '+(index+1)),list);
   box.append(actions,details);
  }
  show(at);
 }
 function mat(row,index){
  const {info,mat}=row,box=node('div','return-mat');
  if(info.strips){
   const {rows}=info,selected=row.shading;
   box.append(node('strong','',row.usedMat?'Student shading':'No shading recorded'));
   if(row.usedMat){
    const image=node('div','return-plot');
    setSafeDom(image,StripModel.graphic(rows,selected,rows.length===2));
    box.append(image,node('div','',StripModel.describe(rows,selected)));
    if(rows.length===2)box.append(node('div','return-edges',StripModel.align(rows,selected)));
   }
  }else if(info.paired){
   const image=node('div','return-plot');
   setSafeDom(image,PairedRows.graphic(mat));
   box.append(node('strong','',info.title),image,node('div','',PairedRows.describe(mat)));
  }else if(info.jumps)replay(box,row,index);
  else if(info.blocks){
   const [step,now]=mat.map(PlaceValue.decode);
   box.append(node('strong','','Start · '+PlaceValue.describe(PlaceValue.split(info.start))));
   if(step)box.append(node('div','return-kept','My step · '+PlaceValue.describe(step)));
   if(now)box.append(node('div','return-current','Now · '+PlaceValue.describe(now)),node('div','',PlaceValue.change(info.start,now)));
   else box.append(node('div','','No blocks moved'));
  }else if(info.counters){
   const total=mat.reduce((n,x)=>n+x,0),left=info.stock===null?'':' · '+(info.stock-total)+' left';
   box.append(node('strong','',total+' placed'+left));
   mat.forEach((n,j)=>{
    const line=node('div','return-group'),dots=node('span');
    dots.setAttribute('aria-hidden','true');
    for(let i=0;i<n;i++)dots.append(node('i'));
    line.append(node('span','','Group '+(j+1)+' · '+n),dots);
    box.append(line);
   });
  }else if(info.digits){
   box.append(node('strong','',row.usedMat?'Student columns':'No digits entered'));
   const record=node('div');
   setSafeDom(record,DigitRows.chart(info.digits,index,'record',mat));
   box.append(record);
  }else if(info.parts){
   box.append(node('strong','',info.title));
   info.parts.forEach((label,i)=>box.append(node('div','',label+' · '+(mat[i].trim()||'Blank'))));
  }else{
   const marked=mat.flatMap((used,i)=>used?[info.line?i:i+1]:[]);
   const text=marked.length?'Marked '+marked.join(', '):'No marks';
   box.append(node('strong','',info.title),node('div','',text));
   if(info.frames){
    const frames=node('div','return-frames');frames.setAttribute('aria-hidden','true');
    mat.forEach((used,i)=>{
     if(i%10===0)frames.append(node('div'));
     frames.lastChild.append(node('span','',used?'●':''));
    });
    box.append(frames);
   }
  }
  return box;
 }
 function renderRow(row,i){
  const card=active.plan.cards[i],item=node('li','return-item');
  const line=node('div','between'),title=node('h4','', 'Problem '+(i+1)+(card.section?' · '+card.section.title:'')+
    (card.step&&SheetView.stepLabel(card)!==card.section?.title?' · '+SheetView.stepLabel(card):''));
  line.append(title);
  if(!skill.hidden)line.append(node('span','return-hint',skillName(card.id)));
  if(row.help)line.append(node('strong','help-tag','Help requested'));
  const prompt=node('div','return-question',card.q);
  const reading=card.reading||DigitalSheet.words(card.q);
  if(reading!==card.q){
   prompt.setAttribute('aria-hidden','true');
   line.append(node('span','return-sr',reading));
  }
  item.append(line);
  if(card.section?.directions)item.append(node('div','return-hint',card.section.directions));
  if(card.demo){
   const example=node('details','return-hint'),d=card.demo;
   example.append(node('summary','','Worked example before problem '+(i+1)),node('div','',d.q),
    node('div','',[d.cue,d.explain,d.proof,d.method].filter(Boolean).join(' · ')));
   item.append(example);
  }
  item.append(prompt);
  if(card.options)item.append(node('div','return-hint',card.options.map((x,j)=>'ABCD'[j]+'. '+x).join('   ·   ')));
  if(row.optional){
   const names=row.tools.map(kind=>({'demo-start':'example first move','demo-solution':'example solution',hint:'hint',mat:'work mat',prompts:'step prompts'})[kind]);
   item.append(node('div','return-hint',names.length?'Opened '+names.join(' and '):'No optional tools opened'));
  }
  if(row.tip)item.append(node('div','return-hint',(row.optionalHint?'Available hint':'Hint shown')+' · '+row.tip));
  const pair=node('div','return-pair'),key=node('div','return-key');
  if(!active.paper){
   const response=node('div','return-response');
   response.append(node('strong','',row.blank?(row.partial||row.usedMat||row.steps.trim()?'No final answer':'No answer'):'Student answer'));
   if(!row.blank)response.append(node('div','return-value',row.answer+(card.unit==='%'&&!card.options?' %':'')));
   if(row.steps.trim())response.append(node('strong','','Written steps'),node('div','return-steps'+(SheetView.writing.settings(active.plan.s,card).kind==='grid'?' return-grid':''),row.steps));
   if(row.mat.length)response.append(mat(row,i));
   if(row.info.groupTask&&GroupTasks.divide(card.id)&&!card.customPrompts&&!card.decision&&row.parts[0]?.trim()){
    const trade=TradeTray.position(card.a,row.parts[0]);
    if(trade){
     const returned=node('div','return-trade'),picture=node('div','trade-picture');
     picture.setAttribute('aria-hidden','true');
     TradeTray.draw(picture,trade);
     returned.append(node('strong','','Trade from step 1'),picture,node('div','',TradeTray.describe(trade)));
     response.append(returned);
    }
   }
   pair.append(response);
  }
  key.append(node('strong','','Teacher key'),node('div','return-value',SheetView.keyAnswer(card)));
  if(card.proof)key.append(node('div','',card.proof));
  if(SheetView.counterKey(card))key.append(node('strong','',SheetView.counterKey(card)));
  for(const [label,t,o] of SheetView.blockSteps(card))key.append(node('div','return-place',label+' · '+PlaceValue.describe([t,o])));
  if(card.stripTask){
   const image=node('div','return-plot');setSafeDom(image,FractionTasks.picture(card));key.append(image);
  }
  const columns=active.columns[i];
  if(columns?.note)key.append(node('div','return-column-note',columns.note));
  const question=columns?.question||reader.groupQuestion(card,row)||reader.amountQuestion(card,row)||reader.pairQuestion(card,row)||reader.stripQuestion(card,row)||reader.jumpQuestion(card,row)||reader.blockQuestion(card,row)||reader.counterQuestion(card,row);
  if(question)key.append(node('div','return-ask','Ask together · '+question));
  if(columns)key.append(PlaceReview.panel(columns,i,node));
  if(card.options&&!card.written){
   const questions=node('details','return-choice-talk');
   const i=active.paper?undefined:row.choiceIndex;
   questions.append(node('summary','',i===undefined?'Questions to ask about choices':'Ask about choice '+'ABCD'[i]));
   const rows=i===undefined?card.options.map((_,j)=>j):[i];
   for(const j of rows){
    const value=sheets.choices.parse(card,card.options[j]);
    const entry=node('p','');
    entry.append(node('strong','','ABCD'[j]+'. '+card.options[j]+'  '),sheets.choices.question(card,value));
    questions.append(entry);
   }
   key.append(questions);
  }
  if(card.method)key.append(node('div','return-method',card.method));
  pair.append(key);item.append(pair);
  if(card.prompts)card.prompts.forEach((p,j)=>{
   const step=node('div','return-step');
   step.append(node('strong','', 'Step '+(j+1)+' · '+p.q));
   if(p.options)step.append(node('div','return-hint','Choices · '+p.options.join(' / ')));
   if(!active.paper)step.append(node('div','return-steps','Student · '+(row.parts[j].trim()||'Blank')));
   step.append(node('div','return-step-key','Key · '+(p.answer||'Teacher review')));
   item.append(step);
  });
  item.append(observations.entry(i));
  const check=node('input');check.type='checkbox';check.checked=!!(row.help||row.blank);
  const label=node('label','check');label.append(check,'Include problem '+(i+1)+' in follow-up');
  check.addEventListener('change',()=>filter(i));
  const details=node('details','retry-hint'),summary=node('summary','','Hint for follow-up');
  const hintLabel=node('label','', 'Student hint for problem '+(i+1));
  const hint=node('input');hint.type='text';hint.maxLength=58;hint.value=active.guided[i].tip||active.guided[i].cue;
  hint.placeholder='Write a short cue, or leave blank.';
  hintLabel.append(hint);
  details.append(summary,hintLabel,node('p','','Students will see this hint. Leave out names, answers and private notes.'));
  if(columns)PlaceReview.suggest(columns,details,hint,i,node);
  const actions=node('div','between reteach-row'),plan=active.plan;
  const again=node('button','reteach-one','Reteach one step');
  again.setAttribute('aria-label','Reteach one step from problem '+(i+1));again.setAttribute('aria-haspopup','dialog');
  again.onclick=()=>{
   if(active?.plan!==plan)return;
   request++;contrastPlanner.open(plan,i,true);
  };
  actions.append(label,again);item.append(actions,details);
  return item;
 }
 function filter(origin){
  if(!active)return;
  const displayed=el('return-show').value,picks=selected(),rows=items();
  rows.forEach((li,i)=>{
   const matches=displayed==='selected'?picks.includes(i):displayed==='columnSplit'?active.columns[i]?.split:
    displayed==='columnEntries'?active.columns[i]?.used:displayed==='writing'?active.rows[i].steps?.trim():displayed==='all'||active.rows[i][displayed];
   li.hidden=!matches||!!skill.value&&active.plan.cards[i].id!==skill.value||
    part.value!==''&&active.plan.cards[i].section?.start!==Number(part.value);
  });
  const visible=rows.filter(li=>!li.hidden);
  el('return-empty').hidden=visible.length!==0;
  el('return-all').disabled=!visible.length||visible.every(li=>li.querySelector('input').checked);
  el('teach-selected').disabled=el('return-clear').disabled=el('make-retry').disabled=!picks.length;
  if(typeof origin==='number'&&rows[origin].hidden){
   const next=rows.slice(origin+1).find(li=>!li.hidden)||visible.at(-1);
   (next?.querySelector('input')||el('return-show')).focus();
  }
  const flexible=picks.filter(i=>!['own','written'].includes(active.plan.cards[i].id)).length;
  mode.querySelector('[value="fresh"]').disabled=!flexible;
  if(!flexible&&mode.value==='fresh')mode.value='alone';
  promptMode.disabled=!guided();
  const placeCount=picks.filter(i=>sheets.blockSkills.includes(active.plan.cards[i].id)).length;
  const jumpCount=picks.filter(i=>sheets.jumpSkills.includes(active.plan.cards[i].id)).length;
  const matches=c=>sheets.blockSkills.includes(c.id)||sheets.jumpSkills.includes(c.id)||sheets.digitSkills.includes(c.id);
  const columnCount=picks.filter(i=>sheets.digitMatch(active.plan.cards[i])).length;
  const skillCount=picks.filter(i=>matches(active.plan.cards[i])).length;
  const match=picks.filter(i=>matches(active.plan.cards[i])||sheets.digitMatch(active.plan.cards[i])).length;
  blockMode.disabled=!guided()||!match;
  blockMode.querySelector('[value="blocks"]').disabled=!placeCount;
  blockMode.querySelector('[value="digits"]').disabled=!columnCount;
  blockMode.querySelector('[value="skill"]').disabled=!skillCount;
  blockMode.querySelector('[value="jumps"]').disabled=!jumpCount;
  if(blockMode.selectedOptions[0]?.disabled)blockMode.value='keep';
  const chosen=blockMode.value==='blocks'?placeCount:blockMode.value==='jumps'?jumpCount:blockMode.value==='digits'?columnCount:blockMode.value==='skill'?skillCount:match;
  el('retry-block-note').textContent=!guided()?'Independent work omits all mats.':!match?'Select a matching problem.':
   blockMode.value==='keep'?'Keep the existing number models and use usual guided mats where available.':
   'Applies to '+chosen+' selected '+(chosen===1?'problem':'problems')+'. '+
   (blockMode.value==='digits'?'Includes your own addition and subtraction equations.':'Custom questions keep their own mats.');
  const matching=picks.filter(i=>sheets.counterSkills.includes(active.plan.cards[i].id)).length;
  groupMode.disabled=!guided()||!matching;
  el('retry-group-note').textContent=!guided()?'Independent work omits all mats.':!matching?'Select a Studio grouping problem.':
   'Applies to '+matching+' selected Studio '+(matching===1?'problem':'problems')+'. Your own equations and free text keep their mats.';
  el('retry-format').textContent=answers.selectedOptions[0].textContent+
   (!guided()||promptMode.value==='off'?' · No steps':promptMode.value==='add'?' · Add steps':promptMode.value==='first'?' · Add first moves':'')+
   (blockMode.disabled||blockMode.value==='keep'?'':' · '+blockMode.selectedOptions[0].textContent)+
   (groupMode.disabled||groupMode.value==='keep'?'':' · '+groupMode.selectedOptions[0].textContent);
  rows.forEach((li,i)=>li.querySelector('.retry-hint').hidden=!guided()||!picks.includes(i));
  const hidden=picks.filter(i=>rows[i].hidden).length;
  el('return-count').textContent=picks.length+' of '+rows.length+' selected'+(hidden?' · '+hidden+' hidden':'');
  const description=el('retry-description');
  description.classList.remove('issue');
  const limited=picks.some(i=>active.plan.s.items?.[i]?.[4]?.bounds);
  el('retry-limits-label').hidden=!limited||!['coach','fresh'].includes(mode.value);
  if(mode.value==='fresh'&&limited){
   try{reader.createPractice(active.plan,picks,'fresh',[],answers.value,'keep','keep','keep',limits.checked)}
   catch(error){
    description.textContent=error.message+(limits.checked?' Or clear Keep lesson number limits.':'');
    description.classList.add('issue');el('make-retry').disabled=true;return;
   }
  }
  if(mode.value==='coach'){
   if(!picks.length){description.textContent='Select a Studio problem to guide first, then try again with new numbers.';return}
   try{
    const next=reader.createPractice(active.plan,picks,'coach',[],answers.value,promptMode.value,groupMode.value,blockMode.value,limits.checked);
    description.textContent=(next.support==='model'?'Worked example, then ':'')+picks.length+' together and '+flexible+
     ' with new numbers, no hints or choices.'+(picks.length>flexible?' Custom questions appear once.':'');
   }catch(error){
    description.textContent=error.message+(limited&&limits.checked?' Or clear Keep lesson number limits.':'');description.classList.add('issue');el('make-retry').disabled=true;
   }
   return;
  }
  description.textContent={
   guided:'Same questions with Studio hints and work mats where available.',
   request:'Same questions. Students open hints and mats as needed in digital HTML. Print shows them up front.',
   alone:'Same questions without examples, hints or work mats.',
   fresh:'New numbers for '+flexible+' Studio '+(flexible===1?'problem':'problems')+'. Custom questions stay fixed. No hints or mats.'
  }[mode.value]+(active.paper?'':' Student entries stay out of the new sheet.');
 }
 const offer=el('return-sample'),accept=el('return-sample-use');
 function forgetOffer(){
  offer.hidden=true;accept.onclick=null;el('return-match').textContent='';
 }
 function suggest(set,result,stamp,initial){
  const title=set.name+' · '+set.code;
  el('return-match').textContent='The saved code and supports match “'+set.name+'” ('+set.code+'). If you assigned that sample, open it here to review the file. Undo restores this worksheet after you close the review.';
  accept.setAttribute('aria-label','Use sample and review · '+title);
  accept.onclick=()=>{
   if(stamp!==request||initial!==revision||!dialog.open||!current){
    forgetOffer();el('return-error').textContent='The worksheet changed. Choose the file again.';return;
   }
   request++;forgetOffer();keyShown=false;
   commitSheet(set.setup);
   show({...result,plan:current});
   el('return-current').textContent=current.title+' · '+current.code;
   paperVersion.replaceChildren();option(paperVersion,versionLabel(current),'0');
   paperVersion.hidden=el('paper-version-label').hidden=true;
   el('status').textContent+=' · Sample opened. Undo returns to your previous worksheet.';
  };
  offer.hidden=false;accept.focus({preventScroll:true});offer.scrollIntoView({block:'nearest'});
 }
 function show(result){
  forgetOffer();
  active={...result,guided:reader.guidedCards(result.plan)};
  const {plan,rows,name='',date='',paper=false}=result;
  active.columns=plan.cards.map((card,i)=>PlaceReview.inspect(card,rows[i]));
  observations.start(plan);
  const ids=new Set(plan.cards.map(c=>c.id));
  skill.replaceChildren();option(skill,'All skills','');
  for(const id of ids)option(skill,skillName(id),id);
  skill.hidden=el('return-skill-label').hidden=ids.size<2;
  part.replaceChildren();option(part,'All sections','');
  for(const group of plan.parts||[])option(part,(group.start+1)+' · '+group.title,group.start);
  part.hidden=el('return-part-label').hidden=part.options.length<3;
  list.classList.toggle('paper-review',paper);
  list.replaceChildren(...rows.map(renderRow));
  el('return-name').textContent=paper?'Paper or oral work':(name.trim()||'Student work')+(date.trim()?' · '+date:'');
  el('return-info').textContent=plan.title+' · '+versionLabel(plan)+(paper?'':' · '+
   rows.filter(r=>!r.blank).length+' of '+rows.length+' answered · '+rows.filter(r=>r.help).length+' marked for help'+
   (rows.some(r=>r.steps?.trim())?' · '+rows.filter(r=>r.steps?.trim()).length+' with written work':'')+
   (active.columns.some(c=>c&&['compare','copy','digit','mark'].includes(c.kind))?' · '+active.columns.filter(c=>c&&['compare','copy','digit','mark'].includes(c.kind)).length+' column-regrouping note(s)':''));
  el('return-tips').textContent=paper?'Check the code, then select problems to revisit. Keep this teacher key private.':
   'Check the learner and version. Answers are ungraded. Help requests and blank answers start selected for practice.';
  for(const opt of el('return-show').options)opt.hidden=opt.disabled=paper&&!['all','selected'].includes(opt.value)||
   opt.value==='writing'&&!plan.cards.some(c=>SheetView.writing.notes(plan.s,c))||
   opt.value==='partial'&&!plan.cards.some(c=>c.prompts)||
   opt.value==='columnSplit'&&!active.columns.some(c=>c?.split)||
   opt.value==='columnEntries'&&!active.columns.some(c=>c?.used)||
   opt.value==='keptBlock'&&!plan.cards.some(c=>c.blocks)||
   opt.value==='usedMat'&&!rows.some(r=>r.mat?.length);
  el('retry-options').open=false;answers.value='keep';limits.checked=true;
  el('retry-options').hidden=active.guided.every(c=>c.written&&!c.prompts);
  answers.disabled=plan.cards.every(c=>c.written);
  promptMode.value=groupMode.value=blockMode.value='keep';
  el('retry-place').hidden=!plan.cards.some(c=>sheets.digitMatch(c)||sheets.blockSkills.includes(c.id)||sheets.jumpSkills.includes(c.id));
  el('retry-grouping').hidden=!plan.cards.some(c=>sheets.counterSkills.includes(c.id));
  for(const opt of promptMode.querySelectorAll('[value="add"],[value="first"]'))opt.disabled=plan.cards.every(c=>c.id==='own'||c.written);
  const note=el('return-tools-opened');
  note.hidden=!result.staged&&!rows.some(r=>r.optional);
  const opened=rows.filter(r=>r.opened).length;
  note.textContent=note.hidden?'':[
   rows.some(r=>r.optional)?'Optional tools opened on '+opened+(opened===1?' problem.':' problems.'):'',
   result.staged?(result.example.length?'Example opened · '+result.example.join(' and ')+'.':'Example steps stayed closed.'):'',
   'Opening a tool does not mark a problem for help.'
  ].filter(Boolean).join(' ');
  el('return-show').value='all';mode.value='guided';
  el('return-content').hidden=el('return-foot').hidden=false;
  el('return-intro').hidden=true;
  el('change-work').textContent=paper?'Change copy':'Choose another file';
  filter();el('return-name').focus({preventScroll:true});
  dialog.querySelector('.dialog-body').scrollTop=0;
 }
 function clear(){
  observations.reset();forgetOffer();active=null;request++;list.replaceChildren();
  el('work-file').value='';
  for(const id of ['return-info','return-tools-opened','return-name','return-error','return-count','retry-description'])el(id).textContent='';
  el('return-content').hidden=el('return-foot').hidden=true;
  el('return-intro').hidden=false;
 }
 el('review-work').onclick=()=>{
  clear();
  el('return-current').textContent=current?current.title+' · '+(versions.length===1?current.code:versions.length+' versions'):
   'Open a valid teacher setup first.';
  paperVersion.replaceChildren();
  versions.forEach((plan,i)=>option(paperVersion,versionLabel(plan),String(i)));
  paperVersion.value=String(versions.indexOf(current));
  paperVersion.hidden=el('paper-version-label').hidden=versions.length<2;
  el('use-paper').disabled=el('choose-work').disabled=!current;
  dialog.showModal();dialog.querySelector('.dialog-body').scrollTop=0;
  if(current)el('choose-work').focus({preventScroll:true});
 };
 el('close-return').onclick=()=>dialog.close();
 dialog.addEventListener('close',()=>{if(!dialog.open)clear()});
 el('return-setup').onclick=()=>{dialog.close();el('open-file').click()};
 el('choose-work').onclick=()=>el('work-file').click();
 el('use-paper').onclick=()=>{
  const plan=versions[paperVersion.selectedIndex];
  if(!plan)return;
  request++;el('return-error').textContent='';
  show({paper:true,plan,rows:plan.cards.map(()=>({}))});
 };
 el('change-work').onclick=()=>{
  if(!active?.paper){el('work-file').click();return}
  clear();(paperVersion.hidden?el('use-paper'):paperVersion).focus();
 };
 el('work-file').onchange=async event=>{
  const file=event.target.files[0];event.target.value='';
  if(!file)return;
  forgetOffer();const stamp=++request,initial=revision;
  const message=el('return-error');message.textContent='';
  try{
   if(file.size>WorkRecord.limit)throw Error('Choose a saved student file smaller than 8 MB.');
   const text=await file.text();
   if(stamp!==request||!dialog.open)return;
   if(initial!==revision)throw Error('The worksheet changed. Reopen the review and choose the file again.');
   if(active)show(reader.read(text,versions));
   else{
    const match=reader.findSetup(text,versions,sampleSets);
    if(match.set)suggest(match.set,match.result,stamp,initial);
    else show(match.result);
   }
  }catch(error){
   if(stamp!==request||!dialog.open)return;
   message.textContent=(error instanceof DOMException?'Could not read the file.':error.message)+(active?' The previous review is still shown.':'');
   dialog.querySelector('.dialog-body').scrollTop=0;
  }
 };
 el('return-show').onchange=mode.onchange=part.onchange=skill.onchange=()=>filter();
 answers.onchange=promptMode.onchange=groupMode.onchange=blockMode.onchange=limits.onchange=()=>filter();
 el('return-all').onclick=()=>{
  items().forEach(li=>{if(!li.hidden)li.querySelector('input').checked=true});filter();
 };
 el('return-clear').onclick=()=>{items().forEach(li=>li.querySelector('input').checked=false);filter()};
 // Only the original plan and question positions enter a teaching round.
 // Keep the teacher's review (including any typed retry cues) in this dialog.
 function useSelection(plan,indices){
  if(!versions.includes(plan))return;
  if(!dialog.open){
   el('review-work').click();
   paperVersion.value=String(versions.indexOf(plan));el('use-paper').click();
  }
  if(active?.plan!==plan)return;
  items().forEach((row,i)=>row.querySelector('input').checked=indices.includes(i));
  part.value=skill.value='';el('return-show').value='selected';filter();
  el('retry-mode').focus({preventScroll:true});dialog.querySelector('.dialog-body').scrollTop=0;
 }
 el('teach-sheet').onclick=()=>worksheetTeach.start(current,undefined,useSelection);
 el('teach-selected').onclick=()=>{
  if(!active||!selected().length)return;
  request++;
  worksheetTeach.start(active.plan,selected(),useSelection);
 };
 el('make-retry').onclick=()=>{
  if(!active||!versions.includes(active.plan))return;
  const hints=items().map(li=>li.querySelector('.retry-hint input').value.trim());
  const invalid=hints.findIndex((hint,i)=>guided()&&selected().includes(i)&&/[\x00-\x1f\x7f\u202a-\u202e\u2066-\u2069]/.test(hint));
  if(invalid>=0){
   part.value=skill.value='';el('return-show').value='all';filter();
   const detail=items()[invalid].querySelector('.retry-hint');detail.open=true;
   const input=detail.querySelector('input');
   input.setCustomValidity('Remove invisible control characters from this hint.');
   input.oninput=()=>input.setCustomValidity('');input.focus();input.reportValidity();return;
  }
  const next=reader.createPractice(active.plan,selected(),mode.value,hints,answers.value,promptMode.value,groupMode.value,blockMode.value,limits.checked);
  dialog.close();keyShown=false;
  commitSheet(next,0);
  el('status').textContent+=' · Follow-up ready. Undo restores the previous worksheet.';
 };
})();
