// One school design format for both the browser ZIP and the command-line export.
// The template is made from static student markup at build time. No live page is copied.
(()=>{
  function edition(template,activities,design){
    const {name,organization,place='',color,sky,featured,mathLesson}=design;
    if(![color,sky].every(v=>/^#[0-9a-f]{6}$/i.test(v)))throw Error('Unexpected school palette');
    for(const [value,max] of [[name,48],[organization,64],[place,64]]){
      if(typeof value!=='string'||value.length>max||/[\u0000-\u001f]/.test(value))throw Error('Check school labels');
    }
    if(!name.trim()||!organization.trim())throw Error('Missing school labels');
    const byId=new Map(activities.map(a=>[a.id,a]));
    if(!Array.isArray(featured)||featured.length!==3||new Set(featured).size!==3||
      !featured.every(id=>byId.has(id)))throw Error('Check featured activities');
    const ordered=[...featured.map(id=>byId.get(id)),...activities.filter(a=>!featured.includes(a.id))];
    const escape=text=>text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
    const lessons=template.includes('data-featured="{{school-math}}"');
    if(mathLesson!==undefined&&(!lessons||typeof mathLesson!=='string'||!/^[a-z]{1,20}$/.test(mathLesson)))throw Error('Check featured math lesson');
    const labels={name,organization,place:place||'Practice at home',math:mathLesson||''};
    const html=template.replace(/\{\{school-(name|organization|place|math)\}\}/g,(_,key)=>escape(labels[key]));
    return {
      'index.html':html,
      'school.css':':root{--sea:'+color+';--sky:'+sky+'}\n',
      'featured.json':JSON.stringify({format:'alloflow-featured/1',activities:featured,mathLesson},null,2)+'\n',
      'practice-catalog.js':'window.labActivities='+JSON.stringify(ordered)+';',
      'Read-me.txt':name+' · Practice at home\r\n\r\n'+
        'Extract the whole ZIP first. Open index.html in a browser and keep the folders together.\r\n'+
        'Choose an activity or use the search box. Use the language menu to show translated titles.\r\n'+
        (lessons?'Math lessons have practice and a separate worksheet. Only the worksheet saves work to return.\r\n'+
          'Search for your lesson number (such as M15) or worksheet number (such as W07).\r\n':'')+
        'Select Save my work when you finish. Share the new file only as your teacher asks.\r\n'+
        'Nothing is sent automatically. On a shared device, take your saved work with you.\r\n'
    };
  }
  if(typeof module!=='undefined'&&module.exports)module.exports=edition;
  else window.labStudentEdition=edition;
})();
