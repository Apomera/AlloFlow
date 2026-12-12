// The host publishes one optional story. Only accept plain text and a newer revision.
(() => {
  const storageKey='lab-collection-v1';
  const policy=$('policy');
  let installed=null, candidate=null;
  const offline=location.protocol==='file:';
  function valid(item){
    const text=(v,max)=>typeof v==='string' && v.trim() && v.length<=max;
    return Number.isSafeInteger(item?.revision) && item.revision>0 && text(item.title,64) &&
      Array.isArray(item.rows) && item.rows.length>0 && item.rows.length<=12 &&
      item.rows.every(row=>Array.isArray(row) && row.length===4 && text(row[0],350) &&
        row[0].split('____').length===2 && row.slice(1).every(v=>text(v,40)) && new Set(row.slice(1)).size===3);
  }
  try {
    const saved=JSON.parse(sessionStorage.getItem(storageKey));
    if(valid(saved?.installed)) installed=saved.installed;
    if(['auto','off','review'].includes(saved?.mode)) policy.value=saved.mode;
  } catch {}
  function save(){
    try {sessionStorage.setItem(storageKey,JSON.stringify({mode:policy.value,installed}));}
    catch {$('version').textContent+=' Storage unavailable. Changes last until reload.';}
  }
  function refresh(message=''){
    const available=candidate && candidate.revision>(installed?.revision || 0);
    $('update').hidden=!available;
    $('undo').hidden=!installed;
    $('version').textContent=(installed?'Active · '+installed.title+' (revision '+installed.revision+')':'Original collection')+
      (available?' · Available · '+candidate.title+' (revision '+candidate.revision+')':'')+
      (offline?' · Using the bundled sample.':'')+' '+message;
  }
  function display(){
    stories.length=coreCount;
    if(installed) stories.push([installed.title,installed.rows]);
    render();
    refresh();
  }
  function apply(){
    if(!valid(candidate) || candidate.revision<=(installed?.revision||0)) return;
    installed=candidate;
    display();
    save();
  }
  async function check(){
    if($('check').disabled) return;
    $('check').disabled=true;
    $('undo').disabled=true;
    candidate=null;
    refresh('Checking…');
    try {
      if(offline) candidate=window.bundledStory;
      else {
        const res=await fetch('reading.json',{cache:'no-store',credentials:'omit',redirect:'error',signal:AbortSignal.timeout(8000)});
        if(!res.ok) throw Error();
        const data=await res.text();
        if(data.length>20000) throw Error();
        candidate=JSON.parse(data);
      }
      if(!valid(candidate)) throw Error();
      if(candidate.revision<=(installed?.revision||0)) refresh('No newer story found.');
      else if(policy.value==='auto') apply();
      else refresh();
    } catch {
      candidate=null;
      refresh('Could not load a valid collection. Current activities are unchanged.');
    } finally {
      $('check').disabled=false;
      $('undo').disabled=false;
    }
  }
  $('update').onclick=apply;
  $('undo').onclick=()=>{
    policy.value='off';
    installed=null;
    display();
    save();
  };
  policy.onchange=()=>{
    save();
    if(policy.value!=='off') check();
  };
  $('check').onclick=check;
  display();
  if(policy.value!=='off') check();
})();
