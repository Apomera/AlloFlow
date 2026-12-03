import {derive,stepOf,targets,turnLimit,buildSite,constructionFunding} from './lesson_board_engine.js';
import {projectPlan} from './lesson_board_strategy.js';
export function firstBuildGuide(board,run,includePlan=true){const progress=derive(board,run),step=stepOf(run),results=Object.values(run.steps||{}).filter(step=>step.result&&board.locations.some(node=>node.id===step.targetId));const milestones=[results.length>0||step.phase==='answer',results.length>0,progress.visited.length>0,progress.built.length>0];
 if(!includePlan)return {progress};
 if(progress.built.length||progress.complete)return {stage:'complete',milestones,progress};
 if(step.phase==='answer')return {stage:'answer',milestones,progress,targetId:step.targetId};
 if(step.phase==='review')return {stage:step.result?.success?'reward':'retry',milestones,progress,targetId:step.targetId,limit:turnLimit(board,run).reached};
 if(board.playStyle==='tabletop'){
  const ready=targets(board,run);
  const readyProject=ready.find(node=>node.cost);
  if(readyProject)return {stage:'build',milestones,progress,targetId:readyProject.id,project:readyProject,explorations:0};
  const affordable=board.projects.find(project=>!progress.built.includes(project.id)&&constructionFunding(board,run,project.id).some(option=>option.legal));
  if(affordable){
   const site=buildSite(board,affordable),siteReady=ready.find(node=>node.id===site);
   if(siteReady)return {stage:'travel_build',milestones,progress,targetId:site,project:affordable,explorations:0};
  }
  const unexplored=ready.find(node=>!node.cost&&!progress.visited.includes(node.id))||ready.find(node=>!node.cost);
  return {stage:progress.visited.length?'gather':'explore',milestones,progress,targetId:unexplored?.id,project:affordable||board.projects[0],explorations:1};
 }
 const plans=board.projects.map(project=>projectPlan(board,run,project.id)).filter(plan=>['ready','funded'].includes(plan.status)).sort((a,b)=>a.moves-b.moves||a.project.id.localeCompare(b.project.id)),plan=plans[0];
 const targetId=plan?.status==='ready'?plan.project.id:plan?.locationIds[0]||targets(board,run).find(node=>!node.cost)?.id;
 return {stage:plan?.status==='ready'?'build':progress.visited.length&&plan?'gather':'explore',milestones,progress,targetId,project:plan?.project,explorations:plan?.steps.length||0};
}
