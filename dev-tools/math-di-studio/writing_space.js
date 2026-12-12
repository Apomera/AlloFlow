// A writing area is always blank in a fresh student copy. It is independent
// of hints, manipulatives, answer choices and both guided step prompts.
const WritingSpace=(()=>{
 const names={none:'No extra space',open:'Blank area',ruled:'Writing lines',grid:'Square grid'};
 const sizes=[2,4,6,8];
 function normalize(room){
  if(!room||typeof room!=='object'||Array.isArray(room)||!Object.hasOwn(names,room.kind)||
    (room.kind==='none'?room.rows!==undefined:!sizes.includes(room.rows)))
   throw Error('Choose a writing area and 2, 4, 6 or 8 rows.');
  return room.kind==='none'?{kind:'none'}:{kind:room.kind,rows:room.rows};
 }
 const config=(kind,rows)=>kind==='none'?{kind}:{kind,rows};
 const settings=(s,c)=>c.room||config(s.space==='blank'?'none':s.space,s.workRows||2);
 // Existing sheets with no extra space on paper still allow digital notes.
 const notes=(s,c)=>s.digital?.work!=='off'&&c.room?.kind!=='none';
 const label=({kind,rows})=>names[kind]+(rows?' · '+rows+' rows':'');
 function area(s,c,i,editing){
  const {kind,rows}=settings(s,c);
  if(kind==='none')return '';
  const name='Problem '+(i+1)+' · My steps · '+names[kind];
  return '<div class="ws-space ws-pad ws-pad-'+kind+'" style="--pad-rows:'+rows+'">'+
   (editing?'<span aria-hidden="true"></span>':'<textarea class="ws-notes" aria-label="'+name+'" autocomplete="off" rows="'+rows+'"'+
    (kind==='grid'?' spellcheck="false"':'')+'></textarea>')+'</div>';
 }
 return {names,sizes,normalize,config,settings,notes,label,area};
})();
if(typeof module==='object'&&module.exports)module.exports=WritingSpace;
