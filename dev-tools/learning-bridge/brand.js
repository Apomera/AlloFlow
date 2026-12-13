(() => {
  const pilot=Boolean(window.labPilot);
  const key = pilot?'lab-pilot-theme-v2':'lab-theme-v2';
  const themes=window.labThemes;
  const select = document.querySelector('#theme');
  const byId = id=>document.getElementById(id);
  function paint(theme) {
    const name = document.querySelector('#product-name, .brand span');
    if(name) {
      document.title = document.title.replace(name.textContent.trim(),()=>theme.name);
      name.textContent = theme.name;
    }
    const home = document.querySelector('a.brand');
    if(home) home.href = 'index.html';
    const org = document.querySelector('#organization');
    if(org) org.textContent = theme.organization;
    const location=byId('locality');
    if(location){
      location.hidden=!theme.place;
      location.querySelector('span').textContent=theme.place||'';
    }
    // Pilot parts (district tour, pilot overview, staff packet, team credits) show only in a build made with a local
    // pilot brand file (build.cjs sets window.labPilot). The public build opens School setup on Branding instead.
    document.documentElement.dataset.pilot=pilot?'on':'off';
    // The root stores the mode too. Only toggle controls inside the page.
    for(const node of document.body.querySelectorAll('[data-pilot]'))node.hidden=!pilot;
    const heading=document.querySelector('#admin [data-setup-heading]');
    if(heading)heading.textContent=pilot?'Explore the pilot':'Set up a student site';
    const team=byId('team');
    if(team){
      team.replaceChildren();
      for(const person of pilot&&Array.isArray(window.labPilot.team)?window.labPilot.team:[]){
        const row=document.createElement('div'),strong=document.createElement('strong'),role=document.createElement('span');
        strong.textContent=person.name;role.textContent=person.role;
        row.append(strong,role,person.detail||'');
        team.append(row);
      }
      team.hidden=!team.childElementCount;
    }
    const tabs=byId('sections')?[...byId('sections').children]:[];
    if(tabs.length===3){
      if(!pilot&&tabs[0].getAttribute('aria-pressed')==='true'){
        tabs.forEach((tab,i)=>tab.setAttribute('aria-pressed',i===1));
        ['branding','updates'].forEach((id,i)=>{if(byId(id))byId(id).hidden=i!==0;});
      }
      if(byId('tour'))byId('tour').hidden=!pilot||tabs[0].getAttribute('aria-pressed')!=='true';
    }
    const style = document.documentElement.style;
    style.setProperty('--sea',theme.color);
    style.setProperty('--sky',theme.sky);
    if (!matchMedia('(prefers-color-scheme: dark)').matches && !document.documentElement.hasAttribute('data-theme')) {
      style.setProperty('--accent',theme.color);
      style.setProperty('--accent-dark',theme.color);
      style.setProperty('--accent-soft',theme.sky);
    }
    if(select) {
      select.value = String(themes.findIndex(t=>t.name===theme.name && t.organization===theme.organization && t.color===theme.color && (t.place||'')===(theme.place||'')));
      byId('titleInput').value=theme.name;
      byId('orgInput').value=theme.organization;
      byId('placeInput').value=theme.place||'';
      byId('palette').value=theme.color;
      preview();
    }
  }
  function restore(){
    let theme=themes[0];
    try {
      const saved=JSON.parse(sessionStorage.getItem(key));
      const colors=themes.find(t=>t.color===saved?.color);
      if(colors && typeof saved.name==='string' && typeof saved.organization==='string')
        theme={...colors,name:saved.name,organization:saved.organization,
          place:typeof saved.place==='string'?saved.place:themes.find(t=>t.name===saved.name)?.place||''};
      else if(Number.isInteger(saved) && themes[saved]) theme=themes[saved];
    } catch {}
    paint(theme);
  }
  function design(){
    const colors=themes.find(t=>t.color===byId('palette').value);
    return {...colors,name:byId('titleInput').value.trim(),organization:byId('orgInput').value.trim(),
      place:byId('placeInput').value.trim()};
  }
  function preview(){
    const d=design(), swatch=byId('swatch');
    swatch.style.backgroundColor=d.sky;
    swatch.style.color=d.color;
    swatch.firstElementChild.textContent=d.name;
    swatch.lastElementChild.textContent=d.organization;
    byId('apply').disabled=byId('export').disabled=!d.name || !d.organization;
    document.dispatchEvent(new Event('lab:design'));
  }
  function apply(theme){
    paint(theme);
    try {
      sessionStorage.setItem(key,JSON.stringify(theme));
      byId('designStatus').textContent='Applied. Open a tool in this tab to see its header.';
    } catch {byId('designStatus').textContent='Browser storage unavailable. This change lasts until reload.';}
  }
  if(select) {
    themes.forEach((t,i)=>select.add(new Option(t.name,String(i))));
    select.add(new Option('Custom design','-1'));
    select.lastElementChild.disabled=true;
    for(const color of new Set(themes.map(t=>t.color))){
      byId('palette').add(new Option(({'#075a56':'Harbor green','#1d4582':'Coastal blue','#473499':'Iris purple'})[color]||color,color));
    }
    select.onchange=()=>apply(themes[select.value]);
    for(const id of ['titleInput','orgInput','placeInput','palette']) byId(id).oninput=()=>{
      select.value='-1';
      byId('designStatus').textContent='Apply to preview across tools, or export this design for a site build.';
      preview();
    };
    byId('apply').onclick=()=>apply(design());
    window.labSchoolDesign=()=>({...design(),featured:window.labFeaturedSelection?.(),mathLesson:window.labFeaturedMath?.()});
    byId('export').onclick=()=>{
      const a=document.createElement('a');
      const data=window.labSchoolDesign();
      a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
      a.download='lab-design.json';
      a.click();
      setTimeout(()=>URL.revokeObjectURL(a.href),1000);
    };
  }
  restore();
  addEventListener('pageshow',restore);
})();
