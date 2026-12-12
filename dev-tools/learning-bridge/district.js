// Browser export. Only the prebuilt student shell and original activity files are included.
window.labSchoolZip=({activities,bytes})=>{
  const el=id=>document.getElementById(id);
  const button=el('downloadStudents'),cancel=el('cancelStudents'),bar=el('schoolProgress');
  const status=el('schoolStatus'),summary=el('schoolSelection');
  const choices=activities.flatMap(a=>a.variants?Object.values(a.variants):[a]);
  const title=new Map(activities.map(a=>[a.id,a.title]));
  const estimates='About {{student-mb}} MB with recordings. The ZIP is made on this device.';
  let request=null,loading=null;
  function update(){
    const design=window.labSchoolDesign();
    const invalid=el('featurePreview').disabled;
    button.disabled=!!request||invalid||!design.name||!design.organization;
    const math=window.labLessonBrowser?.find(design.mathLesson);
    summary.textContent=invalid?'Choose three different activities in Full tools before downloading.':
      'Featured · '+design.featured.map(id=>title.get(id)).join(' · ')+(math?' · '+math.label+' '+math.title:'');
    if(!request)status.textContent=estimates;
  }
  function kit(){
    if(window.labSchoolKit)return Promise.resolve(window.labSchoolKit);
    if(!loading)loading=new Promise((resolve,reject)=>{
      const script=document.createElement('script');
      script.src='student-kit.js';
      script.onload=script.onerror=()=>{
        script.remove();
        loading=null;
        if(window.labSchoolKit)resolve(window.labSchoolKit);
        else reject(Error('Missing student kit'));
      };
      document.head.append(script);
    });
    return loading;
  }
  if(window.labMathLessons)window.labPublicMathFile=async path=>{
    const {assets}=await kit();
    if(!/^(?:math-studio|math-lessons)\/Students\/[a-z0-9-]+\.html$/i.test(path)||!Object.hasOwn(assets,path))
      throw Error('Missing public lesson file.');
    return Uint8Array.from(atob(assets[path]),c=>c.charCodeAt(0));
  };
  function finish(message){
    request=null;
    bar.hidden=cancel.hidden=true;
    update();
    status.textContent=message;
  }
  function stop(){
    if(request)finish('Canceled. No ZIP was created.');
  }
  document.addEventListener('lab:design',update);
  cancel.onclick=()=>{stop();button.focus()};
  el('panel').addEventListener('close',stop);
  el('sections').addEventListener('click',()=>{if(el('branding').hidden)stop()});
  button.onclick=async()=>{
    if(request||button.disabled)return;
    const design=window.labSchoolDesign();
    const current=request={};
    button.disabled=true;
    bar.max=choices.length;bar.value=0;
    bar.hidden=cancel.hidden=false;
    status.textContent='Preparing the student site for '+design.name+'…';
    cancel.focus({preventScroll:true});
    try{
      const {assets,template,practiceFiles}=await kit();
      if(request!==current)return;
      if(practiceFiles!==choices.length)throw Error('Incomplete student assets');
      const zip=window.AlloPacketZip.create();
      const files=window.labStudentEdition(template,activities,design);
      for(const [path,text] of Object.entries(files))zip.add(path,text);
      for(const [path,data] of Object.entries(assets))
        zip.add(path,Uint8Array.fromBase64?Uint8Array.fromBase64(data):Uint8Array.from(atob(data),c=>c.charCodeAt(0)));
      for(const activity of choices){
        const data=await bytes(activity);
        if(request!==current)return;
        zip.add('practice/'+activity.id+'.html',data);
        bar.value++;
      }
      const link=document.createElement('a');
      link.href=URL.createObjectURL(new Blob(zip.finish(),{type:'application/zip'}));
      link.download='Student-library.zip';
      link.click();
      setTimeout(()=>URL.revokeObjectURL(link.href),60000);
      finish('Prepared '+design.name+'. Extract Student-library.zip and open index.html to try the student site.');
    }catch{
      if(request===current)finish('Could not prepare the full library. Reload the educator site and try again. Keep all release files together.');
    }
    if(!request&&el('panel').open&&!el('branding').hidden)button.focus({preventScroll:true});
  };
  update();
};
