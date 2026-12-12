// Teacher navigation uses only the open version's questions and the pages
// that survived print fitting. Never build the search index from a key.
const WorksheetIndex=(()=>{
 const fold=value=>String(value??'').replace(/(^|[^\d,])([1-9]),(\d{3})(?=$|[^\d,])/g,'$1$2$3').normalize('NFKD').replace(/[\u0300-\u036f]/g,'')
  .toLowerCase().replace(/[‐‑–—−]/g,'-').replace(/[×*]/g,'x').replace(/÷/g,'/').replace(/[□_]/g,'?')
  .replace(/(\d|\?)\s*([+x=/-])\s*(?=[\d?])/g,'$1$2').replace(/\s+/g,' ').trim();
 function pages(plan){
  return (plan?.pages||[]).map((page,i)=>{
   const from=page.start+1,to=page.start+page.cards.length;
   const range=page.demoPage?'Example before '+from:!page.cards.length?'Worked example':
    page.splitStep==='steps'?'Problem '+from+' · Steps':page.splitStep==='answer'?'Problem '+from+' · Answer':
    page.cards.length===1?'Problem '+from:'Problems '+from+'–'+to;
   return {page:i+1,range,problems:page.cards.map((_,j)=>from+j),title:'Page '+(i+1)+' · '+range};
  });
 }
 function rows(plan,view,digital){
  const slots=pages(plan);
  return (plan?.cards||[]).map((c,i)=>{
   const number=i+1;
   const on=slots.filter(p=>p.problems.includes(number)).map(p=>p.page);
   const where=(on.length===1?'Page ':'Pages ')+on.join('–');
   const room=view.writing.settings(plan.s,c);
   const {tool,tip,optional}=digital.aids(plan,i,view);
   const labels=[c.section?.title,view.stepLabel(c),digital.matInfo(c,tool).title,c.demo?'Worked example':'',
    room.rows?({grid:'Grid',ruled:'Ruled lines',open:'Open space'})[room.kind]:'',
    tip?'Hint':'',c.prompts?'Steps':'',optional?'On request':'',c.options?'Choices':'',c.hideHelp?'Help hidden':''].filter(Boolean);
   const title=c.q||c.math;
   const tags=[...new Set(labels)];
   return {number,title,on,where,tags,terms:fold([title,c.math,...tags].join(' '))};
  });
 }
 function find(list,query){
  const q=fold(query);
  if(!q)return list;
  const problem=q.match(/^(?:problem\s*|#\s*)?(\d+)$/),page=q.match(/^page\s*(\d+)$/);
  if(page)return list.filter(row=>row.on.includes(Number(page[1])));
  if(problem){
   const first=list.filter(row=>row.number===Number(problem[1]));
   // A single number is often a problem number, but also let a teacher
   // find a specific amount without remembering its position.
   return first.concat(/^\d+$/.test(q)?list.filter(row=>row.number!==Number(problem[1])&&row.terms.includes(q)):[]);
  }
  return list.filter(row=>q.split(' ').every(w=>row.terms.includes(w)));
 }
 return {fold,pages,rows,find};
})();
if(typeof module==='object'&&module.exports)module.exports=WorksheetIndex;
