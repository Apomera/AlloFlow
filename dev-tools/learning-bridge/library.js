// Student copies are normal Packets files. No student answers or searches are stored here.
(()=>{
  const el=id=>document.getElementById(id),activities=window.labActivities;
  const localCopy=document.body.hasAttribute('data-student-library')&&location.protocol==='file:';
  const query=el('activityQuery'),topic=el('activityTopic'),band=el('activityBand');
  const list=el('activityList'),more=el('activityMore'),reset=el('activityReset');
  const locale=el('activityLocale'),toggle=el('activityToggle');
  const size=el('activitySize'),placeholder=query.placeholder;
  const {codes,titles,controls,packs}=window.labLibraryText;
  const recorded=activities.find(a=>a.variants)?.variants||{};
  for(const item of el('guideLang').options)locale.add(new Option(item.value==='en'?'English':item.text,item.value));
  let visible=true,spoken='en',large=false,nav=null;
  const preference='lab-library-language';
  try{
    const saved=JSON.parse(sessionStorage.getItem(preference));
    if(codes.includes(saved?.code))locale.value=saved.code;
    visible=saved?.visible!==false;
    large=saved?.large===true;
  }catch{}
  const written=()=>visible&&locale.value!=='en';
  const translate=id=>titles[id]?.[codes.indexOf(locale.value)]||'';
  function translated(node,text){
    node.textContent=text;node.lang=locale.value;
    node.dir=packs[locale.value]?.dir||'ltr';
    return node;
  }
  function label(node,text){
    if(!node)return;
    node.querySelector(':scope > .libraryLabel')?.remove();
    if(text)translated(append(node,'span','','libraryLabel'),text);
  }
  const icons={
    'Math':'M3 7h7M6.5 3.5v7M14 7h7M4 14l5 5m-5 0 5-5M14 15h7m-7 4h7',
    'Reading & writing':'M3 5q5-2 9 1 4-3 9-1v14q-5-2-9 1-4-3-9-1zM12 6v14',
    'Everyday skills':'M5 17V6q0-3 7-3t7 3v11q0 2-2 2H7q-2 0-2-2ZM5 7h14M5 13h14M8 16h1m6 0h1M7 20v1m10-1v1',
    'Science & STEM':'M9 3h6m-5 0v6L4 19q-1 2 2 2h12q3 0 2-2L14 9V3M8 13h8',
    'Communication':'M3 4h18v13H9l-5 4v-4H3z M7 9h10M7 13h6',
    'Civics':'M2 9 12 3l10 6H2Zm4 3v6m6-6v6m6-6v6M3 21h18',
    'Focus & routines':'M12 3a9 9 0 1 0 0 18 9 9 0 1 0 0-18ZM8 12l3 3 5-6',
    'Mixed activities':'M3 6l9-4 9 4-9 4zM3 12l9 4 9-4M3 18l9 4 9-4'
  };
  const words={
    'Math':'maths numbers arithmetic',
    'Reading & writing':'literacy story language',
    'Everyday skills':'life skills independence community',
    'Focus & routines':'SEL checklist organization',
    'Communication':'AAC symbols pictures speech talking',
    'Mixed activities':'playlist unit'
  };
  const teacher=()=>document.body.dataset.view==='educators';
  const normalize=s=>s.normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f]/g,'');
  const keywords={
    life_skills_transit_g912:'buses bus stop trips',
    sel_focus_timer:'timers',
    manip_balance_g68:'algebra x scale',
    manip_two_step_balance_g68:'algebra x scale'
  };
  function setSize(){
    document.body.classList.toggle('labLarge',large);
    size.setAttribute('aria-pressed',String(large));
    try{sessionStorage.setItem(preference,JSON.stringify({code:locale.value,visible,large}))}catch{}
  }
  size.onclick=()=>{large=!large;setSize()};
  const index=new Map(activities.map(a=>[a.id,normalize([a.title,a.description,a.original,a.subject,
    words[a.subject]||'',keywords[a.id]||''].join(' '))]));
  for(const subject of Object.keys(icons))if(activities.some(a=>a.subject===subject))topic.add(new Option(subject,subject));
  for(const grade of ['K-2','3-5','6-8','9-12','K-12'])if(activities.some(a=>a.band===grade))
    band.add(new Option('Grades '+grade.replace('-','–'),grade));
  const outstanding=new Map();
  window.labPracticeBytes=(id,base64)=>outstanding.get(id)?.(base64);
  function readLocal(id){
    return new Promise((resolve,reject)=>{
      const script=document.createElement('script');
      const done=data=>{
        outstanding.delete(id);
        script.remove();
        if(!data){reject(Error('Missing practice file'));return}
        try{resolve(Uint8Array.fromBase64?Uint8Array.fromBase64(data):Uint8Array.from(atob(data),ch=>ch.charCodeAt(0)))}catch(e){reject(e)}
      };
      outstanding.set(id,done);
      script.src='practice-downloads/'+id+'.js';
      script.onerror=()=>done(null);
      script.onload=()=>{if(outstanding.has(id))done(null)};
      document.head.append(script);
    });
  }
  const pending=new Map();
  async function read(activity){
    let bytes;
    if(location.protocol==='file:')bytes=await readLocal(activity.id);
    else{
      // Static hosts can canonicalize /practice/name.html to /practice/name.
      // Stay on this origin and reject login pages or unrelated fallback routes.
      const file=new URL('practice/'+activity.id+'.html',location.href);
      const res=await fetch(file,{credentials:'omit',mode:'same-origin'});
      if(!res.ok||![file.pathname,file.pathname.slice(0,-5)].includes(new URL(res.url).pathname))
        throw Error('Could not load activity');
      bytes=new Uint8Array(await res.arrayBuffer());
    }
    if(window.crypto?.subtle){
      const hash=new Uint8Array(await crypto.subtle.digest('SHA-256',bytes));
      if(Array.from(hash,n=>n.toString(16).padStart(2,'0')).join('')!==activity.sha256)
        throw Error('Practice file changed. Refresh this page.');
    }
    return bytes;
  }
  function bytes(activity){
    if(!pending.has(activity.id))pending.set(activity.id,read(activity).finally(()=>pending.delete(activity.id)));
    return pending.get(activity.id);
  }
  function append(parent,tag,text,cls){
    const node=document.createElement(tag);
    if(text)node.textContent=text;
    if(cls)node.className=cls;
    parent.append(node);
    return node;
  }
  function homeFile(activity,code){
    const variant=activity.variants?.[code]||activity.variants?.en||activity;
    const recordings=!activity.variants?'':'Recorded directions · '+(activity.variants[code]&&packs[code]?.name||'English')+
      '. Practice words stay in English.';
    return {name:variant.id+'.html',title:activity.title,getBytes:()=>bytes(variant),recordings,
      translatedTitle:titles[activity.id][codes.indexOf(code)]};
  }
  if(el('soundSend'))window.labSendWordSounds=code=>window.labHomeGuide({
    kind:'packets',preferred:code,classKit:window.labWordSoundsClass,
    forLanguage:lang=>homeFile(activities.find(a=>a.id==='word_sounds'),lang)
  });
  function card(a){
    const article=append(list,'article');
    const caption=append(article,'div','','activitySubject');
    const icon=document.createElementNS('http://www.w3.org/2000/svg','svg');
    const path=document.createElementNS(icon.namespaceURI,'path');
    icon.setAttribute('aria-hidden','true');icon.setAttribute('viewBox','0 0 24 24');
    path.setAttribute('d',icons[a.subject]);icon.append(path);
    caption.append(icon,a.subject+(teacher()?' · '+a.band.replace('-','–'):''));
    const h=append(article,'h3',a.title);
    h.id='practice-'+a.id;article.setAttribute('aria-labelledby',h.id);
    if(written())translated(append(h,'span','','activityTranslation'),translate(a.id));
    append(article,'p',a.description);
    let voice;
    if(a.variants){
      const label=append(article,'label','Recorded directions','wordRecordings');
      if(nav)translated(append(label,'span','','libraryLabel'),nav.recording);
      voice=append(label,'select');
      voice.id='activityVoice';
      for(const opt of locale.options)if(a.variants[opt.value])voice.add(new Option(opt.text,opt.value));
      voice.value=a.variants[spoken]?spoken:'en';
      append(article,'span','Draft recordings · English practice words','wordNote');
    }
    const version=code=>a.variants?.[code]||a.variants?.en||a;
    const selected=()=>version(voice?.value);
    const actions=append(article,'div','','activityActions');
    const start=append(actions,'a','Start ↗','primary');
    start.href='practice/'+selected().id+'.html';start.target='_blank';start.rel='noopener';
    if(voice)voice.onchange=()=>{
      spoken=voice.value;
      start.href='practice/'+selected().id+'.html';
    };
    start.setAttribute('aria-label','Start '+a.title+' in a new tab');
    const save=append(actions,'button','Download ↓','helpLink');
    save.hidden=localCopy;
    save.setAttribute('aria-label','Download '+a.title);
    if(written()){
      const [go,get]=controls[locale.value];
      for(const [button,text] of [[start,go],[save,get]]){
        translated(append(button,'span','','activityActionText'),text);
        button.setAttribute('aria-label',button.getAttribute('aria-label')+' · '+text+' '+translate(a.id));
      }
    }
    save.onclick=async()=>{
      const current=selected(),file=current.id+'.html';
      const status=el('libraryStatus');
      save.disabled=true;status.textContent='';
      try{
        const link=document.createElement('a');
        link.href=URL.createObjectURL(new Blob([await bytes(current)],{type:'text/html'}));
        link.download=file;
        link.click();
        setTimeout(()=>URL.revokeObjectURL(link.href),30000);
        status.textContent='Look for '+file+' in Downloads.';
      }catch{status.textContent='The download failed. Reload this page or open the activity with Start.'}
      finally{save.disabled=false}
    };
    if(document.body.dataset.view!=='students'){
      const send=append(article,'button','Add family directions','helpLink activityGuide');
      send.setAttribute('aria-label','Add family directions for '+a.title);
      send.setAttribute('aria-haspopup','dialog');
      send.onclick=()=>voice&&teacher()?window.labSendWordSounds(voice.value):window.labHomeGuide({kind:'packets',
        preferred:voice?.value||null,
        forLanguage:code=>homeFile(a,code)});
    }
  }
  let matches=[],limit=3,view='',preview=null,lessonCount=0,sheetCount=0;
  const sheets=[...(el('studentSet')?.options||[])].filter(o=>o.dataset.number);
  const sheetNames=new Map(sheets.map(o=>[o,o.textContent]));
  const sheetTitle=option=>written()?window.labMathText?.sheet(option.dataset.number,locale.value):'';
  function nameSheets(){
    for(const o of sheets){
      const title=sheetTitle(o);
      o.lang=title?locale.value:'en';
      // Keep the classroom number in the same position even for RTL titles.
      o.dir='ltr';
      o.textContent=title?o.dataset.number+' · '+title:sheetNames.get(o);
    }
    const select=el('studentSet');
    if(select)select.onchange();
  }
  function openSet(option){
    if(teacher())return window.labOpenWorksheet(option.value);
    const select=el('studentSet');
    select.value=option.value;
    select.dispatchEvent(new Event('change'));
    el('studentWorksheets').open=true;
    el('studentWorksheets').scrollIntoView({block:'start'});
    select.focus({preventScroll:true});
  }
  function sheetSearch(terms){
    const box=el('sheetMatches');
    if(!box||!sheets.length)return 0;
    box.hidden=true;
    box.replaceChildren();
    if(!terms.length||band.value||(topic.value&&topic.value!=='Math'))return 0;
    const found=sheets.filter(o=>{
      const number=o.dataset.number.toLowerCase();
      const text=normalize(sheetNames.get(o).slice(3)+' '+o.dataset.info+' '+(sheetTitle(o)||''));
      return terms.every(term=>/^w\d+$/.test(term)?number==='w'+term.slice(1).padStart(2,'0'):text.includes(term));
    });
    if(!found.length||found.length===sheets.length)return 0;
    box.hidden=false;
    const heading=append(box,'strong','Math worksheets · '+found.length);
    label(heading,nav?.worksheets);
    const choices=append(box,'div');
    const add=options=>options.forEach(option=>{
      const button=append(choices,'button',sheetNames.get(option)+' →','helpLink');
      label(button,sheetTitle(option));
      button.onclick=()=>openSet(option);
    });
    add(found.slice(0,3));
    if(found.length>3){
      const more=append(choices,'button','+'+(found.length-3),'outline');
      more.setAttribute('aria-label','Show '+(found.length-3)+' more math worksheets');
      more.onclick=()=>{more.remove();add(found.slice(3));choices.children[3].focus()};
    }
    return found.length;
  }
  const math=window.labLessonBrowser;
  let featuredMath=el('mathLessons')?.dataset.featured||undefined;
  math?.feature(featuredMath);
  const byId=new Map(activities.map(a=>[a.id,a]));
  let featured=activities.slice(0,3).map(a=>a.id);
  function valid(ids){
    return Array.isArray(ids)&&ids.length===3&&new Set(ids).size===3&&ids.every(id=>byId.has(id));
  }
  function ordered(){
    const chosen=preview||featured;
    return [...chosen.map(id=>byId.get(id)),...activities.filter(a=>!chosen.includes(a.id))];
  }
  // A hosted school can replace one data file. Accept only IDs in the local catalog.
  // Never fetch a URL from the file, or interrupt work in a student activity.
  let checking=false;
  async function sync(){
    const message=text=>{if(el('featureSource'))el('featureSource').textContent=text};
    if(location.protocol==='file:'){
      message('Offline copy · Using the featured activities included in this folder.');return;
    }
    if(checking)return;
    checking=true;
    try{
      const response=await fetch('featured.json',{credentials:'omit',cache:'no-store',redirect:'error',signal:AbortSignal.timeout(8000)});
      if(!response.ok)throw Error();
      const raw=await response.text();
      if(raw.length>2048)throw Error();
      const update=JSON.parse(raw);
      if(update?.format!=='alloflow-featured/1'||!valid(update.activities))throw Error();
      if(math&&update.mathLesson!==undefined&&!window.labMathLessons.some(d=>d.id===update.mathLesson))throw Error();
      const nextLesson=math?update.mathLesson:undefined;
      const changed=featured.join()!==update.activities.join()||featuredMath!==nextLesson;
      featured=update.activities;
      featuredMath=nextLesson;
      if(changed&&!preview)math?.feature(featuredMath);
      if(changed&&!preview&&!list.contains(document.activeElement)&&reset.hidden&&limit===3)find();
      if(changed)editor?.update(featured);
      message('School selection loaded. '+featured.map(id=>byId.get(id).title).join(' · ')+
        (featuredMath?' · '+math.find(featuredMath).title:''));
    }catch{message('No valid school selection found. Keeping the current activities.')}
    finally{checking=false}
  }
  function draw(append=false){
    const prev=append?list.children.length:0;
    if(!append)list.replaceChildren();
    matches.slice(prev,limit).forEach(card);
    const n=list.children.length,total=matches.length;
    more.hidden=n>=total;
    more.textContent='Show '+Math.min(6,total-n)+' more';
    label(more,nav?.more);
    el('activityTop').hidden=n<=3;
    el('libraryCount').textContent=total?(reset.hidden&&n===3?(preview?'Preview · ':'Featured · '):'')+'Showing '+n+' of '+total+(total===1?' activity':' activities'):
      lessonCount&&sheetCount?'See matching math lessons and worksheets above.':
      sheetCount?'Found '+sheetCount+' math '+(sheetCount===1?'worksheet':'worksheets')+' above.':
      lessonCount?'Found '+lessonCount+' math '+(lessonCount===1?'lesson':'lessons')+' above.':
        'No activities found. Try one word or clear the filters.';
    if(!total&&!lessonCount&&!sheetCount)label(el('libraryCount'),nav?.empty);
    if(append)list.children[prev]?.querySelector('a').focus();
  }
  function find(keepPage=false){
    const terms=normalize(query.value).trim().split(/\s+/).filter(Boolean);
    const filtered=!!(topic.value||band.value||terms.length);
    sheetCount=sheetSearch(terms);
    lessonCount=math?.search(terms,normalize,topic.value,band.value)||0;
    reset.hidden=!filtered;
    el('libraryStatus').textContent='';
    matches=ordered().filter(a=>(!topic.value||a.subject===topic.value)&&(!band.value||a.band===band.value)&&
      terms.every(term=>index.get(a.id).includes(term)||normalize(translate(a.id)+' '+translate(a.subject)).includes(term)));
    if(keepPage!==true)limit=filtered?6:3;
    draw();
  }
  function clear(){
    query.value=topic.value=band.value='';
    find();
  }
  function onRole(){
    if(view===document.body.dataset.view)return;
    view=document.body.dataset.view;
    band.hidden=!teacher();
    if(el('studentWorksheets'))el('studentWorksheets').hidden=teacher();
    el('libraryTitle').textContent=teacher()?'Full student activities':'Practice library';
    el('libraryLead').textContent=localCopy?'These activities are already on this device. Choose Start to open one in a new tab.':
      teacher()?'Preview a student file, download it or add directions for home. Grade bands are suggestions.':
      'Start a full activity in a new tab. Download a copy to practice offline.';
    clear();
  }
  function language(){
    const code=locale.value,labels=controls[code];
    const native=packs[code]?.strings;
    nav=written()?window.labLibraryText.labels(code):null;
    el('libraryLanguages').hidden=!labels;
    el('libraryHint').hidden=!written();
    if(labels){
      toggle.textContent=visible?'Hide translations':'Show translations';
      translated(append(toggle,'span','','activityActionText'),labels[visible?2:3]);
      toggle.setAttribute('aria-expanded',String(visible));
      translated(el('libraryHint'),localCopy&&nav?nav.offline:labels[4]);
      el('libraryLanguageNote').textContent='Draft translations. Word Sounds has recorded directions. Practice words stay in English. Other activities have their own language options.';
    }
    for(const option of topic.options){
      const title=option.value||'All subjects';
      option.textContent=written()?translate(title):title;
    }
    topic.lang=written()?code:'en';
    topic.dir=written()&&native?packs[code].dir:'ltr';
    query.placeholder=nav?nav.search:placeholder;
    label(document.querySelector('label[for="activityQuery"]'),nav?.search);
    label(reset,nav&&native.clear);
    label(size,nav&&native.tools_larger);
    label(el('activityTop'),nav?.search);
    label(el('browseLibrary'),nav?.choose);
    label(el('openGuide'),nav?.guide);
    label(el('studentStudioOpen'),nav?.worksheets);
    label(document.querySelector('#studentWorksheets summary'),nav?.worksheets);
    label(document.querySelector('[for="studentSet"]'),nav?.selectSheet);
    label(el('studentDigital'),nav&&labels[0]);
    label(el('studentPrintable'),nav?.print);
    label(el('studentHelp'),nav?.guide);
    window.labLessonBrowser?.translate(written()?code:'en');
    nameSheets();
    setSize();
  }
  locale.onchange=()=>{
    visible=true;
    spoken=recorded[locale.value]?locale.value:'en';
    language();find();
  };
  toggle.onclick=()=>{visible=!visible;language();find(true)};
  query.oninput=topic.onchange=band.onchange=find;
  more.onclick=()=>{limit+=6;draw(true)};
  reset.onclick=()=>{clear();query.focus()};
  el('activityTop').onclick=()=>{query.scrollIntoView({block:'center'});query.focus()};
  if(el('jumpShort'))el('jumpShort').onclick=()=>{el('section').scrollIntoView({block:'start'});el('section').focus()};
  if(el('studentSet')){
    const select=el('studentSet');
    select.onchange=()=>{
      const option=select.selectedOptions[0],choice=option.dataset,title=sheetTitle(option);
      const info=el('studentSetInfo');
      info.replaceChildren();
      if(title){
        // Let long names wrap below the native picker on small screens.
        translated(append(info,'strong','','libraryLabel'),title);
        append(info,'strong',sheetNames.get(option)+' ');
      }
      info.append(choice.info);
      el('studentDigital').href='math-studio/Students/'+choice.student;
      el('studentPrintable').href='math-studio/Students/'+choice.paper;
    };
    select.onchange();
    el('studentHelp').onclick=()=>window.labHomeGuide(null,'studio');
    if(el('studentStudioOpen'))el('studentStudioOpen').onclick=()=>openSet(select.selectedOptions[0]);
    function followWorksheetLink(){
      const number=location.hash.match(/^#math\/(W\d\d)$/i)?.[1].toUpperCase();
      const option=number&&sheets.find(o=>o.dataset.number===number);
      if(option)openSet(option);
    }
    window.addEventListener('hashchange',followWorksheetLink);
    window.addEventListener('DOMContentLoaded',followWorksheetLink,{once:true});
  }
  document.addEventListener('lab:view',onRole);
  spoken=recorded[locale.value]?locale.value:'en';
  language();
  onRole();
  const editor=window.labFeaturedEditor?.({
    activities,valid,sync,defaults:()=>featured.slice(),defaultMath:()=>featuredMath,
    apply(ids,lesson){preview=ids;math?.feature(lesson,true);clear()},
    bundle(ids){
      window.labHomeGuide({kind:'packets',forLanguage:code=>{
        const files=ids.map(id=>homeFile(byId.get(id),code));
        return {title:'This week’s practice',files,recordings:files.find(file=>file.recordings)?.recordings};
      }});
    }
  });
  window.labSchoolZip?.({activities,bytes});
  sync();
  addEventListener('pageshow',event=>{if(event.persisted)sync()});
})();
