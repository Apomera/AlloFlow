import {describe,it,expect} from 'vitest';
import fs from 'node:fs';
import {parseExpressionAt} from 'acorn';
const source=fs.readFileSync('stem_lab/stem_tool_raptorhunt.js','utf8').replace(/\r\n/g,'\n');
function extract(name){
  const start=source.indexOf('function '+name+'(');
  if(start<0)throw Error(name);
  return source.slice(start,parseExpressionAt(source,start,{ecmaVersion:'latest'}).end);
}
const inspect=new Function('input',`const HIGH_STOOP_MIN_MPH=180;const mission={id:'highStoop',timeLimit:180};const {mph,diving=false,target='search',ready=true,outcome='active',stage='approach',height=1000,limit=242,tapMode=false}=input;const raptor={speed:mph/2.237,stoopMax:limit*.447,diving,x:0,z:0,y:height,yaw:0,landed:false,crashed:false};const practiceTrail=null,tutorialSignal='',hunterDistance=Infinity,worldEdgeSoft=1000;const missionOutcome=outcome,missionOutcomeText='Complete',missionElapsed=10,missionUsesHuntCycle=false,missionRouteItems=[1,2,3,4],lastTargetState=target,lastStrikeStage=stage,strikeReady=ready;function terrainHeightAt(){return 0;}function controlKeyLabel(action){return {dive:'Shift',strike:'F'}[action]||'';}${['highStoopQualifyingDive','flightSpeedMph','highStoopSpeedText','highStoopReadiness','stoopDropForSpeed'].map(n=>extract(n)).join('\n')}${['boundaryReturnAction','missionTimeRemainingText','missionProgressText','missionProgressRatio','missionProgressLabel','missionRoutePhase','missionFocusText'].map(n=>extract(n)).join('\n')}return {text:missionProgressText(),ratio:missionProgressRatio(),label:missionProgressLabel(),phase:missionRoutePhase(),focus:missionFocusText()};`);
describe('High Stoop readiness is separate from winning',()=>{
  it('does not round a sub-threshold speed into a qualifying speed',()=>{expect(inspect({mph:179.99,diving:true}).text).toContain('179 / 180 mph');});
  it('uses the same nearest mph as the instrument away from the threshold',()=>{
    expect(inspect({mph:29.8}).text).toContain('30 / 180 mph');
    expect(inspect({mph:180.8}).text).toContain('181 / 180 mph');
    expect(inspect({mph:29.8,tapMode:true}).focus).toContain('Tap Dive');
  });
  it('shows the countdown while a catch is still required',()=>{expect(inspect({mph:190,diving:true}).text).toContain('2:50 left');});
  it('treats the speed bar as speed even outside a dive',()=>{expect(inspect({mph:90}).ratio).toBeCloseTo(.5);});
  it('does not advance a fast glide to the strike phase',()=>{expect(inspect({mph:200}).phase).toBe(1);});
  it('keeps a fast dive in alignment until prey is ready',()=>{expect(inspect({mph:200,diving:true,target:'close'}).phase).toBe(2);});
  it('requires speed and target readiness before prompting the final strike',()=>{const s=inspect({mph:180,diving:true,target:'ready'});expect(s.phase).toBe(3);expect(s.focus).toContain('F');expect(s.focus).toContain('Strike now');});
  it('explains the speed requirement while still accelerating',()=>{expect(inspect({mph:179.99,diving:true,target:'ready'}).focus).toContain('180 mph');});
  it('does not offer another strike during recovery',()=>{const s=inspect({mph:200,diving:true,target:'ready',ready:false});expect(s.phase).toBe(2);expect(s.focus).toContain('recover');});
  it('keeps the early strike window and the active throw in the final phase',()=>{
    const cue=inspect({mph:188,diving:true,target:'close',stage:'window'});
    expect(cue.phase).toBe(3);expect(cue.focus).toContain('Strike now');
    const active=inspect({mph:190,diving:true,ready:false,stage:'throw'});
    expect(active.phase).toBe(3);expect(active.focus).toContain('Talons out');
  });
  it('asks for height when the remaining fall is too short and warns of an unreachable speed',()=>{
    expect(inspect({mph:40,height:35,diving:false}).focus).toContain('Climb first');
    expect(inspect({mph:45,limit:100,diving:true}).focus).toContain('faster raptor');
  });
  it('estimates the drop needed for a fixed dive using the same terminal drag law',()=>{
    const estimate=Function("const HIGH_STOOP_MIN_MPH=180;"+extract('stoopDropForSpeed')+"; return stoopDropForSpeed")();
    for(const mph of [200,242])for(const speed of [10,30,60]){
      const terminal=mph*.447,drop=estimate(terminal,speed);
      const final=Math.sqrt(terminal**2-(terminal**2-speed**2)*Math.exp(-2*9.81*drop/terminal**2));
      expect(final*2.237).toBeCloseTo(180,6);
    }
    expect(estimate(242*.447,81)).toBe(0);
    expect(estimate(100*.447,10)).toBe(Infinity);
  });
  it('reserves the completion state for an actual successful outcome',()=>{const s=inspect({mph:200,diving:true,outcome:'success'});expect(s.ratio).toBe(1);expect(s.phase).toBe(4);expect(s.label).toBe('Mission complete');});
});
