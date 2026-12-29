// Each question owns its heading and directions. Adjacent matches form one
// section. Moving, copying or removing a row cannot strand its instructions.
const SheetSections=(()=>{
 const defaults={
  together:['Together','Talk through each step. Show how you solved the problem.'],
  turn:['Your turn','Try each problem on your own. Show or tell how you know.'],
  review:['Review','Choose a strategy you remember. Check that it fits this problem.'],
  exit:['Exit check','Try this last check on your own.'],
  practice:['Practice','']
 };
 const fromPhase=phase=>{
  const [title,directions]=defaults[phase||'practice'];
  return {title,directions};
 };
 const same=(a,b)=>a?.title===b?.title&&a?.directions===b?.directions;
 function annotate(cards){
  if(!cards.some(c=>c.section))return [];
  const runs=[];
  for(const [i,c] of cards.entries()){
   const current=c.section||fromPhase();
   if(!same(current,runs.at(-1)))runs.push({...current,start:i,end:i});
   const run=runs.at(-1);
   run.end=i;c.section=run;
  }
  return runs;
 }
 // A new section or an explicit page break starts a fresh print row, even
 // when it falls halfway through a two-column grid.
 function rows(cards,width){
  const result=[];
  for(const [i,c] of cards.entries()){
   const row=result.at(-1);
   if(!row||row.n===width||c.pageBefore||c.demo||!same(row.section,c.section))
    result.push({at:i,n:1,demo:!!c.demo,section:c.section,page:!!(i&&c.pageBefore)});
   else row.n++;
  }
  return result;
 }
 const width=s=>s.size==='large'||s.columns==='single'?1:2;
 function pages(cards,model,grid,starts){
  return starts.map((row,i)=>{
   const start=row<0?0:grid[row].at;
   const end=grid[starts[i+1]]?.at??cards.length;
   return {start,model:row<0?model:null,cards:cards.slice(start,end)};
  });
 }
 // Without a browser, use a conservative layout that honors explicit breaks.
 function initial(s,cards,model){
  const columns=width(s),grid=rows(cards,columns);
  const starts=[model?-1:0];
  let count=model?1:0;
  for(const [j,row] of grid.entries()){
   if(row.page||count>=2||row.demo&&count){starts.push(j);count=0}
   count+=row.demo?2:1;
  }
  return pages(cards,model,grid,starts);
 }
 // A bounded search over at most 24 rows. Each possible split must fit both
 // copies. Among layouts using equally many pages, keep sections together
 // and avoid leaving a nearly empty final page.
 function arrange(plan,grid,paper,key,limit=935){
  const last=grid.length,best=new Map([[last,{cost:0,starts:[]}]]);
  for(let a=last-1;a>=(plan.model?-1:0);a--){
   let chosen=null;
   const copies=[paper,key],heights=copies.map(c=>c.base);
   for(let b=a;b<last;b++){
    const row=grid[b];
    if(b!==a&&row?.page)break;
    const heading=row?.section&&(a===b||grid[b-1]?.section!==row.section);
    for(const [i,copy] of copies.entries()){
     if(heading)heights[i]+=copy.headings.get(row.section.start)+copy.gap;
     if(row?.demo)heights[i]+=copy.models.get(row.at)+copy.gap;
     if(b>a)heights[i]+=copy.gap;
     heights[i]+=b<0?copy.example:copy.rows[b];
    }
    const h=Math.max(...heights);
    // Leave a very tall row to the full-width, compact fallback.
    if(h>limit&&b>a)break;
    const tail=best.get(b+1);
    const split=row?.section&&row.section===grid[b+1]?.section&&!grid[b+1].page;
    const cost=tail.cost+1000+(split?12:0)+(b<0?18:0)+Math.pow(Math.max(0,1-h/limit),2);
    if(!chosen||cost<chosen.cost)chosen={cost,starts:[a,...tail.starts]};
   }
   best.set(a,chosen);
  }
  return pages(plan.cards,plan.model,grid,best.get(plan.model?-1:0).starts);
 }
 // Measure a continuous grid once for each copy in the editor's isolated
 // print stylesheet. Heights for a repeated heading come from its first use.
 function dimensions(page,grid){
  const box=page.querySelector('.ws-grid'),items=box.querySelectorAll('.ws-item');
  const height=node=>node?node.getBoundingClientRect().height:0;
  const base=height(page)-height(box),gap=parseFloat(getComputedStyle(box).rowGap);
  const headings=new Map(Array.from(box.querySelectorAll('.ws-section'),n=>[+n.dataset.start,height(n)]));
  const models=new Map(Array.from(box.querySelectorAll('.ws-demo'),n=>[+n.dataset.at,height(n)]));
  return {base,gap,headings,models,example:height(box.querySelector('.ws-example:not(.ws-demo)')),
   rows:grid.map(r=>height(items[r.at]))};
 }
 function fit(plan,measure,view){
  const grid=rows(plan.cards,width(plan.s));
  const all={...plan,pages:[{start:0,model:plan.model,cards:plan.cards}]};
  setSafeDom(measure,view.pages(all)+view.pages(all,true));
  const [paper,key]=Array.from(measure.children,c=>dimensions(c.firstElementChild,grid));
  plan.pages=arrange(plan,grid,paper,key);
 }
 return {fromPhase,same,annotate,width,rows,initial,arrange,fit};
})();
if(typeof module==='object'&&module.exports)module.exports=SheetSections;
