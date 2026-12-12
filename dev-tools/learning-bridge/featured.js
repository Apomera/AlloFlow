// Educator controls are omitted from the student distribution.
window.labFeaturedEditor=({activities,valid,sync,defaults,defaultMath,apply,bundle})=>{
  const el=id=>document.getElementById(id);
  const picks=[1,2,3].map(i=>el('feature'+i)),status=el('featureStatus');
  const ids=()=>picks.map(p=>p.value);
  const math=el('featureMath'),lesson=()=>math?.value||undefined;
  let dirty=false;
  function validate(){
    const ok=valid(ids());
    for(const name of ['featurePreview','featureExport','featureBundle'])el(name).disabled=!ok;
    status.textContent=ok?'Your choices stay in this tab until you download or reload.':'Choose three different activities.';
    document.dispatchEvent(new Event('lab:design'));
  }
  function fill(values){
    picks.forEach((picker,i)=>{picker.value=values[i]});
    if(math)math.value=defaultMath()||'';
    dirty=false;
    validate();
  }
  if(math){
    for(const d of window.labMathLessons)math.add(new Option(d.label+' · '+d.title,d.id));
    math.onchange=()=>{dirty=true;validate()};
    window.labFeaturedMath=lesson;
  }
  for(const select of picks){
    for(const subject of new Set(activities.map(a=>a.subject))){
      const group=document.createElement('optgroup');
      group.label=subject;
      activities.filter(a=>a.subject===subject).forEach(a=>group.append(new Option(a.title,a.id)));
      select.append(group);
    }
    select.onchange=()=>{dirty=true;validate()};
  }
  el('featurePreview').onclick=()=>{
    if(!valid(ids()))return;
    dirty=true;
    apply(ids(),lesson());
    status.textContent='Preview active in this tab. Switch to Students to see their view.';
    el('libraryTitle').scrollIntoView({block:'start'});
    el('libraryTitle').focus({preventScroll:true});
  };
  el('featureReset').onclick=()=>{
    fill(defaults());apply(null,defaultMath());
    status.textContent='Using the school selection.';
  };
  el('featureBundle').onclick=()=>{if(valid(ids()))bundle(ids())};
  el('featureCheck').onclick=sync;
  el('featureExport').onclick=()=>{
    if(!valid(ids()))return;
    const content=JSON.stringify({format:'alloflow-featured/1',activities:ids(),mathLesson:lesson()},null,2)+'\n';
    const link=document.createElement('a');
    link.href=URL.createObjectURL(new Blob([content],{type:'application/json'}));
    link.download='featured.json';link.click();
    setTimeout(()=>URL.revokeObjectURL(link.href),30000);
    status.textContent='Downloaded the selection. The school site stays the same until its file is replaced.';
  };
  fill(defaults());
  window.labFeaturedSelection=()=>valid(ids())?ids():defaults();
  return {update(values){if(!dirty)fill(values)}};
};
