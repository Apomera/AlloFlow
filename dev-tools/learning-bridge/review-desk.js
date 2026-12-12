// Runs only in the teacher companion, after the trusted Studio editor scripts.
// Keep File references and counts in memory. Never render or navigate to a return.
(()=>{
  const desk=el('desk'),input=el('desk-files'),json=el('desk-json'),filter=el('desk-filter');
  const list=el('desk-list'),names=el('desk-names'),message=el('desk-message');
  const teachSelected=el('teach-selected');
  const make=(tag,text)=>{
    const node=document.createElement(tag);
    node.textContent=text;
    return node;
  };
  const button=(id,text,action)=>{
    const node=make('button',text);
    if(id)node.id=id;
    node.onclick=action;
    return node;
  };
  let files=[],extra=[],serial=0,busy=false,prior=0,demo=false,nextNumber=1;
  const lessons=JSON.parse(el('lab-setups').textContent);
  const numbers=JSON.parse(el('lab-numbers').textContent);
  const known=[...sampleSets,...lessons].map(s=>setup(s.setup,
    Object.hasOwn(numbers,s.id)?numbers[s.id]+' · '+s.name:s.name));
  const readsJSON=typeof WorkRecord!=='undefined'&&typeof WorkRecord.parse==='function';
  const focusFilter=filter.querySelector('[value="focus"]');
  let focused=[],separate=new Set();
  function setup(raw,name){
    const config=sheets.restore(raw);
    const plans=sheets.versions(config);
    const ids=plans.map(plan=>DigitalSheet.supportId(plan,SheetView));
    return {config,plans,ids,name:name||plans[0].title};
  }
  function identify(text){
    // This lookup only selects the teacher configuration to give Studio's reader.
    let data;
    if(readsJSON)data=WorkRecord.parse(text);
    else{
      const start='<template id="math-work">',index=text.indexOf(start),from=index+start.length;
      const end=text.indexOf('</template>',from);
      if(index<0||end<=from||text.lastIndexOf(start)!==index)return null;
      data=JSON.parse(text.slice(from,end));
    }
    if(data?.format!=='math-work/1'||typeof data.code!=='string'||typeof data.support!=='string'||
        !Number.isInteger(data.version)||data.version<1||data.version>6||!Array.isArray(data.rows))return null;
    return {code:data.code,support:data.support,version:data.version};
  }
  async function check(file,sources){
    const bad=detail=>({file,state:'invalid',detail});
    if(file.size>8*1024*1024)return bad('The file exceeds the 8 MB limit.');
    let text,id;
    try{
      text=await file.text();
      if(text.trimStart().startsWith('{')&&text.length<=65536&&
          String(JSON.parse(text)?.version).startsWith('alloflow-math-worksheet/'))
        return bad('This is a private teacher setup. Use Add teacher setup, then choose the student’s saved work.');
      id=identify(text);
    }catch{}
    if(!id)return bad(readsJSON?'Choose a saved My-math HTML or answers JSON file.':'Choose a My-math HTML file made with Save my work.');
    const match=sources.find(s=>s.plans.some((plan,i)=>plan.code===id.code&&
      (plan.number||1)===id.version&&s.ids[i]===id.support));
    if(!match)return {file,state:'setup',detail:'Add the original teacher setup. Check the version and supports.'};
    try{
      const {rows,plan,name,date,example}=worksheetReview.read(text,match.plans);
      const help=rows.flatMap((row,i)=>row.help?[i+1]:[]);
      const blank=rows.filter(row=>row.blank).length;
      const started=rows.flatMap((row,i)=>row.blank&&(row.steps?.trim()||row.partial||row.usedMat)?[i+1]:[]);
      // Compare the reader's validated fields only. Drop these strings before rendering.
      const record=JSON.stringify([id.code,id.version,id.support,name,date,example,
        rows.map(r=>[r.answer,r.steps,r.parts,r.help,r.mat,r.tools])]);
      const title=match.name+' · '+plan.code+(match.plans.length>1?' · Version '+id.version:'');
      return {file,state:'ready',match,title,blank,started,help,plan,record,
        detail:(text.trimStart().startsWith('{')?'Answers JSON':'Saved HTML')+' · '+
          help.length+' help '+(help.length===1?'request':'requests')+' · '+blank+' of '+rows.length+' unanswered'+
          (started.length?' ('+started.length+' with work)':'')};
    }catch{return bad('Studio could not validate the saved responses. Ask for a new saved copy.')}
  }
  function removeFromList(item){
    if(busy||demo)return;
    const position=[...list.children].indexOf(el('desk-remove-'+item.number).closest('li'));
    files=files.filter(other=>other!==item);
    if(prior===item.number)prior=0;
    message.textContent='Removed File '+item.number+' from the list. The saved file stays on your device.';
    render();
    const neighbor=list.children[position]||list.lastElementChild;
    (neighbor?.querySelector('button')||(files.length?filter:el('desk-choose'))).focus();
  }
  function showList(){
    list.replaceChildren();
    files.forEach(item=>{
      const value=filter.value;
      if(value!=='all'&&item.state!==value&&!(value==='help'&&item.help?.length)&&!(value==='blank'&&item.blank)&&
        !(value==='started'&&item.started?.length)&&!(value==='copies'&&item.possible)&&
        !(value==='focus'&&focused.includes(item.number)))return;
      const row=document.createElement('li'),label=document.createElement('div');
      const number='File '+item.number;
      label.append(make('strong',number+' · '+(item.title||(item.state==='setup'?'Need setup':'Could not read'))));
      if(names.checked)label.append(make('bdi',item.file.name));
      const detail=make('span',item.detail);
      if(!item.match)detail.className='issue';
      label.append(detail);
      if(item.possible){
        const note=make('span','Same entries as '+item.possible.filter(n=>n!==item.number).map(n=>'File '+n).join(', ')+'.');
        note.className='issue';label.append(note);
      }
      row.append(label);
      if(item.match){
        const open=button('desk-review-'+item.number,'Review',()=>review(item,item.number));
        open.setAttribute('aria-label','Review '+number+' · '+item.title);
        open.disabled=busy;
        row.append(open);
      }
      if(!demo){
        const remove=button('desk-remove-'+item.number,'Remove',()=>removeFromList(item));
        remove.setAttribute('aria-label','Remove '+number+' from this list');
        remove.disabled=busy;
        row.append(remove);
      }
      list.append(row);
    });
    el('desk-showing').textContent=list.children.length?'Showing '+list.children.length+' of '+files.length+' files.':'No files match this filter.';
  }
  function checkCopies(ready){
    const notice=el('desk-copies'),groups=new Map();
    notice.replaceChildren();
    for(const f of ready){
      f.possible=null;
      if(!f.group)continue;
      if(!groups.has(f.group))groups.set(f.group,[]);
      groups.get(f.group).push(f);
    }
    for(const group of groups.values()){
      const ids=group.map(f=>f.number);
      if(ids.length<2||separate.has(ids.join()))continue;
      group.forEach(f=>{f.possible=ids});
      if(!notice.childElementCount)notice.append(make('strong','Check for two saves of the same work.'),
        make('div','Each file is still listed. Matching entries count once for group teaching until you remove extra copies or confirm different learners.'));
      const row=make('div','Files '+ids.join(', ')+' ');
      const confirm=button('','Different learners',()=>{
        if(busy)return;
        separate.add(ids.join());
        filter.value='all';
        message.textContent='Files '+ids.join(', ')+' now count separately for group teaching.';
        render();filter.focus();
      });
      confirm.setAttribute('aria-label','Count files '+ids.join(', ')+' as different learners');
      const show=button('','See files',()=>focusFiles(ids,'Compare copies'));
      row.append(show,confirm);notice.append(row);
    }
    notice.hidden=!notice.childElementCount;
  }
  function focusFiles(ids,label){
    focused=ids;
    focusFilter.hidden=false;
    focusFilter.textContent=label;
    filter.value='focus';
    showList();
    filter.focus();
  }
  function render(){
    const ready=files.filter(item=>item.match);
    checkCopies(ready);
    if(focused.length&&!files.some(x=>focused.includes(x.number))){
      focused=[];focusFilter.hidden=true;
      if(filter.value==='focus')filter.value='all';
    }
    el('desk-demo-note').hidden=!demo;
    el('desk-choose').hidden=el('desk-setup').hidden=el('desk-instructions').hidden=demo;
    el('desk-demo').hidden=!!files.length||!!extra.length||demo;
    el('desk-clear').hidden=!files.length&&!extra.length&&!busy;
    el('desk-clear').textContent=demo?'End example':'Clear files';
    el('desk-choose').textContent=files.length?'Add more files':'Choose saved work';
    el('desk-intro').hidden=!!files.length;
    el('desk-results').hidden=!files.length;
    el('desk-custom').textContent=extra.length?extra.length+' teacher '+(extra.length===1?'setup':'setups')+' added':'';
    const counts=el('desk-counts');
    counts.replaceChildren();
    for(const [label,n] of [['Ready to review',ready.length],['Asked for help',ready.filter(f=>f.help.length).length],
      ['With blanks',ready.filter(f=>f.blank).length],['Need attention',files.length-ready.length]]){
      const stat=make('div',label);
      if(n&&label==='Need attention')stat.className='attention';
      stat.prepend(make('strong',n));
      counts.append(stat);
    }
    const groups=new Map(),patterns=[];
    for(const item of ready){
      if(!groups.has(item.plan))groups.set(item.plan,new Map());
      const problems=groups.get(item.plan);
      for(const p of new Set([...item.help,...item.started])){
        if(!problems.has(p))problems.set(p,[]);
        problems.get(p).push(item);
      }
    }
    for(const problems of groups.values())for(const [p,items] of problems){
      const unique=items.filter(f=>!f.possible||f.possible[0]===f.number);
      if(unique.length<2)continue;
      const n=unique.length,help=unique.filter(f=>f.help.includes(p)).length;
      patterns.push({n,help,p,item:unique[0],ids:items.map(f=>f.number)});
    }
    const trends=el('desk-trends');
    trends.hidden=!patterns.length;
    trends.replaceChildren();
    if(patterns.length){
      trends.append(make('h3','Problems to revisit together'));
      for(const {item,n,help,p,ids} of patterns.sort((a,b)=>b.help-a.help||b.n-a.n||a.p-b.p).slice(0,3)){
        const row=document.createElement('div');
        const action=button('',teachSelected?'Teach together':'Plan group practice',()=>teach(item,p));
        action.setAttribute('aria-label',action.textContent+' · '+item.title+' · Problem '+p);
        action.disabled=busy;
        const show=button('','See files',()=>focusFiles(ids,'Problem '+p+' · Files'));
        show.className='desk-related';
        show.setAttribute('aria-label','See files for '+item.title+' · Problem '+p);
        const reason=(help?help+' asked for help':'')+(help&&n>help?' · ':'')+(n>help?(n-help)+' showed work without an answer':'');
        row.append(make('span',item.title+' · Problem '+p+' · '+n+' files · '+reason),action,show);
        trends.append(row);
      }
      trends.append(make('p',teachSelected?
        'Keep the teacher controls private. Show only the class window or use the class view on this screen.':
        'Start with just that problem selected. Choose a guided retry or new numbers, then create a fresh worksheet.'));
    }
    showList();
  }
  function setBusy(value){
    busy=value;
    el('desk-choose').disabled=el('desk-setup').disabled=el('desk-demo').disabled=filter.disabled=names.disabled=busy;
    for(const b of el('desk-results').querySelectorAll('button'))b.disabled=busy;
    el('desk-results').setAttribute('aria-busy',String(value));
    el('desk-clear').hidden=false;
  }
  // Do not infer identity from a code name, an answer or a worksheet code.
  // Only skip the same filename with exactly the same bytes in the open batch.
  async function alreadyInList(file,items){
    if(file.size>8*1024*1024)return false;
    let comparison;
    for(const item of items){
      if(item.file.name!==file.name||item.file.size!==file.size)continue;
      try{
        comparison??=new Uint8Array(await file.arrayBuffer());
        const prior=new Uint8Array(await item.file.arrayBuffer());
        if(comparison.every((value,i)=>value===prior[i]))return true;
      }catch{/* Let the reader report any unreadable file. */}
    }
    return false;
  }
  async function add(selected,isSetup){
    if(!selected.length||busy)return;
    if(selected.length+(isSetup?extra:files).length>40){
      message.textContent='Choose up to 40 '+(isSetup?'setups':'returns')+' in total. No files added.';
      return;
    }
    setBusy(true);
    const stamp=++serial,custom=extra.slice(),result=[];
    const queue=files.slice();
    let invalid=0,duplicates=0,misplaced=0;
    if(isSetup){
      for(const f of selected){
        try{
          if(f.size>65536)throw Error();
          const raw=JSON.parse(await f.text());
          if(stamp!==serial)return;
          if(readsJSON&&raw?.format==='math-work/1'){misplaced++;continue;}
          custom.unshift(setup(raw));
        }catch{invalid++}
        if(stamp!==serial)return;
      }
    }else queue.push(...selected.map(file=>({file})));
    // Adding another setup must not re-label a ready-made worksheet already in the list.
    const sources=[...known,...custom];
    for(const {file,number} of queue){
      message.textContent='Checking file '+(result.length+1)+' of '+queue.length+'…';
      const repeat=!number&&await alreadyInList(file,result);
      if(stamp!==serial)return;
      if(repeat){duplicates++;continue;}
      const checked=await check(file,sources);
      if(stamp!==serial)return;
      result.push({...checked,number:number||nextNumber++});
    }
    const entries=new Map();
    for(const item of result)if(item.record){
      if(!entries.has(item.record))entries.set(item.record,item.number);
      item.group=entries.get(item.record);
      delete item.record;
    }
    entries.clear();
    files=result;extra=custom;focused=[];focusFilter.hidden=true;
    message.textContent=invalid?invalid+' setup '+(invalid===1?'file was':'files were')+' unreadable. Choose the original Worksheet JSON.':'';
    if(duplicates)message.textContent='Skipped '+duplicates+' identical '+(duplicates===1?'copy':'copies')+' already in this list.';
    if(misplaced)message.textContent+=(invalid?' ':'')+'Use Choose saved work to open answers JSON. Add teacher setup takes your private worksheet setup.';
    filter.value='all';
    setBusy(false);
    render();
  }
  function clear(){
    serial++;
    files=[];extra=[];prior=0;demo=false;nextNumber=1;focused=[];focusFilter.hidden=true;separate.clear();
    input.value=json.value=message.textContent='';
    names.checked=false;filter.value='all';
    setBusy(false);
    render();
  }
  function openDesk(){
    names.checked=false;
    render();
    desk.showModal();
    const last=el('desk-review-'+prior);
    if(last)last.focus();
    else el('desk-body').scrollTop=0;
  }
  function prepare(item,number){
    if(busy||!item.match)return false;
    if(changed&&!confirm('Replace unsaved changes in the worksheet editor? Cancel to save your setup first.'))return false;
    applySetup(sheets.restore(item.match.config));
    prior=number;
    desk.close();
    el('review-work').click();
    return true;
  }
  function review(item,number){
    if(!prepare(item,number))return;
    // Studio validates the return a second time on opening.
    el('work-file').onchange({target:{files:[item.file],value:''}});
  }
  function teach(item,problem){
    if(!prepare(item,0))return;
    // Open the teacher's blank paper review, without handing Studio any student file.
    el('paper-version').value=String((item.plan.number||1)-1);
    el('use-paper').click();
    el('return-list').children[problem-1].querySelector('input[type=checkbox]').click();
    el('return-show').value='selected';
    el('return-show').dispatchEvent(new Event('change'));
    if(teachSelected)teachSelected.click();
    else el('retry-mode').focus();
  }
  // The model is 32 − 5. The first guided question is 31 − 8.
  // Show how a new worksheet, a saved HTML and an answers file fit together.
  function lessonExample(lesson){
    const s=setup(lesson.setup),plan=s.plans[0];
    if(plan.s.items[0][0]!==31||plan.s.items[0][1]!==8||plan.cards.length!==5)
      throw Error('Check the M15 example against the lesson.');
    el('desk-demo-note').textContent='Fictional class · M15. After a model of 32 − 5, two learners asked for help on 31 − 8. Compare their saved steps. Choose Teach together to show a fresh problem with no student work.';
    const saved=[
      ['','I opened one ten. Do I still have 31?',['2,11','2,11'],['11',''],true],
      ['27','I opened a ten, then took away four ones. Do I take away four more?',['2,11','2,7'],['11','2'],true],
      ['23','I have two tens. Eleven ones minus eight leaves three ones.',['2,11','2,3'],['11','2'],false]
    ].map(([answer,steps,mat,parts,help],index)=>{
      const rows=[{answer,steps,mat,parts,help,tools:[]},...['25','17','15','29'].map((answer,i)=>({
        answer,steps:'',help:false,tools:[],parts:i?[]:['',''],mat:i?[]:['','']
      }))];
      const json=JSON.stringify({format:'math-work/1',code:plan.code,version:1,support:s.ids[0],
        name:'Fictional example '+(index+1),date:'',example:[],rows});
      return index===1?new File([json],'Example-2-answers.json',{type:'application/json'}):
        new File(['<template id="math-work">',json,'</template>'],'Example-'+(index+1)+'.html',{type:'text/html'});
    });
    demo=true;
    add(saved,false);
  }
  // Earlier releases use the original Trade a ten worksheet.
  function example(){
    if(busy||files.length||extra.length)return;
    const lesson=lessons.find(s=>s.id==='unbundle');
    if(lesson)return lessonExample(lesson);
    const blocks=known[sampleSets.findIndex(s=>s.id==='blocks')];
    const examples=[
      ['','I opened one ten. Do I still have 32?',['2,12','2,12'],true,['13','','']],
      ['23','I counted back. I got mixed up after 30.',['2,12','2,3'],true,['13','28','23']],
      ['27','I traded one ten for ten ones. 12 minus 5 leaves 7 ones.',['2,12','2,7'],false,['13','28','23']]
    ];
    const batches=examples.map(([answer,steps,mat,help,rest],i)=>{
      const rows=[answer,...rest].map((value,j)=>({answer:value,steps:j?'':steps,help:!j&&help,
        mat:j===0?mat:j===1?['','']:[],tools:[],parts:[]}));
      const data={format:'math-work/1',code:blocks.plans[0].code,version:1,support:blocks.ids[0],
        name:'Fictional example '+(i+1),date:'',example:[],rows};
      return new File(['<template id="math-work">',JSON.stringify(data),'</template>'],'Example-'+(i+1)+'.html',{type:'text/html'});
    });
    demo=true;
    add(batches,false);
  }
  el('desk-demo').onclick=example;
  el('desk-choose').onclick=()=>input.click();
  el('desk-setup').onclick=()=>json.click();
  for(const field of [input,json])field.onchange=()=>{
    const selected=Array.from(field.files);
    field.value='';
    add(selected,field===json);
  };
  names.onchange=filter.onchange=showList;
  el('desk-clear').onclick=()=>{clear();el('desk-choose').focus()};
  el('desk-close').onclick=el('desk-editor').onclick=()=>desk.close();
  const launch=button('desk-open','Returned files',openDesk);
  launch.setAttribute('aria-haspopup','dialog');
  el('review-work').before(launch);
  desk.addEventListener('close',()=>{if(!el('return-dialog').open)launch.focus()});
  el('close-return').before(button('desk-back','Back to files',()=>{
    // Studio clears its response view during the dialog's asynchronous close event.
    const native=el('return-dialog');
    native.addEventListener('close',openDesk,{once:true});
    native.close();
  }));
  el('show-samples').addEventListener('click',()=>{
    for(const a of el('sample-list').querySelectorAll('a[href]')){
      const href=a.getAttribute('href');
      if(!href.startsWith('math-studio/'))a.setAttribute('href','math-studio/'+href);
    }
  });
  window.addEventListener('pagehide',()=>{
    clear();
    if(el('return-dialog').open)el('return-dialog').close();
  });
  clear();
  const lesson=lessons.find(s=>location.hash==='#lesson/'+s.id);
  if(lesson)applySetup(sheets.restore(lesson.setup));
  else{
    openDesk();
    if(location.hash==='#demo')example();
  }
})();
