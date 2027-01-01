import {describe,it,expect,vi} from 'vitest';
import {createRequire} from 'node:module';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';

const require=createRequire(import.meta.url),THREE=require(resolve('vendor/three-r128/three.min.js'));
const source=readFileSync(resolve('stem_lab/stem_tool_dinolab.js'),'utf8').replace(/\r\n/g,'\n');
function block(start,end){
  const a=source.indexOf(start),b=source.indexOf(end,a);
  if(a<0||b<=a)throw Error('Context return capture missing: '+start);
  return source.slice(a,b);
}
const methods=block('            livingCamControl.showPartContext = function () {','            livingCamControl.captureShapeView = function () {');
const clearSource=block('        function clearPartContextView() {','        var partInspectionFrameRef');
const toggleSource=block('        function togglePartContextView() {','        function focusBodyPartDirectory(');

function cameraFixture(overrides={}){
  let cam = { yaw: .731, pitch: .247, zoom: .843, ...(overrides.start ? { yaw: overrides.start.yaw, pitch: overrides.start.pitch, zoom: overrides.start.zoom } : {}) };
  const stage = {
    cameraState: () => ({ ...cam }),
    view: vi.fn((v) => { if (v === 'whole') cam = { yaw: cam.yaw, pitch: cam.pitch, zoom: 1 }; }),
    setCamera: vi.fn((y, p, z) => { cam = { yaw: y, pitch: p, zoom: z }; })
  };
  const deps={
    livingCamControl:function(){},
    livingLatestRef:{current:{species:{id:'tyrannosaurus'}}},
    selectedBodyPartRef:{current:'knee'},supportingRelationRef:{current:null},shapeStudyRef:{current:null},
    partContextFrameRef:{current:null},
    yawRef:{current:{study:overrides.start?.study || 'body',framing:'detail'}},
    statusRef:{current:{textContent:''}},
    setStudyView:vi.fn(),livingUpdateCameraReadout:vi.fn(),stage,...overrides
  };
  const build=new Function('deps',`
    var {livingCamControl,livingLatestRef,selectedBodyPartRef,supportingRelationRef,shapeStudyRef,partContextFrameRef,yawRef,statusRef,setStudyView,livingUpdateCameraReadout,stage}=deps;
    ${methods}
    return {control:livingCamControl,
      read:function(){return {...stage.cameraState(),study:yawRef.current.study};},
      orbit:function(next){stage.setCamera(next.yaw,next.pitch,next.zoom);}
    };
  `);
  return {...build(deps),deps};
}
function outerFixture(control,overrides={}){
  const deps={cameraControlRef:{current:control},partContextFrameRef:{current:null},partContextPresetRef:{current:null},active:false,preset:'side',activeChanges:vi.fn(),presetChanges:vi.fn(),focus:vi.fn(),...overrides};
  const build=new Function('deps',`
    var {cameraControlRef,partContextFrameRef,partContextPresetRef}=deps;
    var partContextActive=deps.active,cameraPreset=deps.preset;
    function setPartContextActive(next){partContextActive=next;deps.activeChanges(next);}
    function setCameraPreset(next){cameraPreset=next;deps.presetChanges(next);}
    function focusBodyPartModel(){deps.focus();}
    ${clearSource}${toggleSource}
    return {toggle:togglePartContextView,read:function(){return {active:partContextActive,preset:cameraPreset,savedPreset:partContextPresetRef.current};}};
  `);
  return {...build(deps),deps};
}

describe('Temporary whole-animal context and exact detail return',()=>{
  it('captures the displayed detail pose and fits the whole animal without changing selection',()=>{
    for(const study of ['head','body','tail']){
      const view=cameraFixture({start:{yaw:.731,pitch:.247,zoom:.843,study}}),d=view.deps;
      expect(view.control.showPartContext()).toBe(true);
      const saved=d.partContextFrameRef.current;
      expect(saved.owner).toBe(view.control);expect(saved.part).toBe('knee');
      expect([saved.yaw,saved.pitch,saved.zoom,saved.study]).toEqual([.731,.247,.843,study]);
      expect(view.read()).toEqual({yaw:.731,pitch:.247,zoom:1,study:'full'});
      expect(d.selectedBodyPartRef.current).toBe('knee');
      expect(d.setStudyView).toHaveBeenLastCalledWith({speciesId:'tyrannosaurus',region:'full'});
      expect(d.stage.view).toHaveBeenCalledWith('whole');
    }
  });

  it('restores the saved private camera pose after orbiting context, exactly once',()=>{
    const f=cameraFixture(),d=f.deps,original=f.read();
    expect(f.control.showPartContext()).toBe(true);
    f.orbit({yaw:-1.2,pitch:1.1,zoom:1.6});
    d.stage.setCamera.mockClear();
    expect(f.control.restorePartDetail()).toBe(true);
    expect(f.read()).toEqual(original);
    expect(d.partContextFrameRef.current).toBeNull();expect(d.selectedBodyPartRef.current).toBe('knee');
    expect(d.setStudyView).toHaveBeenLastCalledWith({speciesId:'tyrannosaurus',region:'body'});
    expect(d.stage.setCamera).toHaveBeenCalledOnce();
    expect(f.control.restorePartDetail()).toBe(false);
    expect(d.stage.setCamera).toHaveBeenCalledOnce();
  });

  it('rejects unselected, comparison and non-detail views before saving or mutating any camera state',()=>{
    for(const patch of [
      {selectedBodyPartRef:{current:''}},{supportingRelationRef:{current:{id:'knee-ankle'}}},{shapeStudyRef:{current:{key:'shape-study'}}},
      ...['full','size','tray'].map(study=>({start:{yaw:.3,pitch:.2,zoom:1,study}}))
    ]){
      const f=cameraFixture(patch),before=f.read();
      expect(f.control.showPartContext()).toBe(false);expect(f.read()).toEqual(before);
      expect(f.deps.partContextFrameRef.current).toBeNull();
      expect(f.deps.stage.view).not.toHaveBeenCalled();expect(f.deps.setStudyView).not.toHaveBeenCalled();
    }
  });

  it('rejects stale owner, changed part and newly active comparisons without applying another view’s saved camera',()=>{
    for(const invalidation of ['owner','part','supporting','shape','missing']){
      const f=cameraFixture(),d=f.deps;expect(f.control.showPartContext()).toBe(true);
      if(invalidation==='owner')d.partContextFrameRef.current.owner=function anotherScene(){};
      if(invalidation==='part')d.selectedBodyPartRef.current='ankle';
      if(invalidation==='supporting')d.supportingRelationRef.current={id:'knee-ankle'};
      if(invalidation==='shape')d.shapeStudyRef.current={key:'shape-study'};
      if(invalidation==='missing')d.partContextFrameRef.current=null;
      const before=f.read(),saved=d.partContextFrameRef.current;
      d.stage.setCamera.mockClear();d.setStudyView.mockClear();
      expect(f.control.restorePartDetail(),invalidation).toBe(false);expect(f.read()).toEqual(before);
      expect(d.partContextFrameRef.current).toBe(saved);
      expect(d.stage.setCamera).not.toHaveBeenCalled();expect(d.setStudyView).not.toHaveBeenCalled();
    }
  });

  it('coordinates the actual camera methods with temporary UI state and restores the previous preset without changing selected anatomy',()=>{
    const camera=cameraFixture(),outer=outerFixture(camera.control,{partContextFrameRef:camera.deps.partContextFrameRef});
    outer.toggle();
    expect(outer.read()).toEqual({active:true,preset:null,savedPreset:'side'});expect(camera.read().study).toBe('full');
    outer.toggle();
    expect(outer.read()).toEqual({active:false,preset:'side',savedPreset:null});expect(camera.read().study).toBe('body');
    expect(camera.deps.selectedBodyPartRef.current).toBe('knee');expect(outer.deps.focus).toHaveBeenCalledTimes(2);
    expect(outer.deps.activeChanges.mock.calls).toEqual([[true],[false]]);expect(outer.deps.presetChanges.mock.calls).toEqual([[null],['side']]);
  });

  it('leaves inactive controls alone on failed entry and clears a stale return without moving focus or restoring an unrelated preset',()=>{
    for(const control of [null,{}, {showPartContext:vi.fn(()=>false)}]){
      const f=outerFixture(control);f.toggle();
      expect(f.read()).toEqual({active:false,preset:'side',savedPreset:null});
      expect(f.deps.focus).not.toHaveBeenCalled();expect(f.deps.activeChanges).not.toHaveBeenCalled();expect(f.deps.presetChanges).not.toHaveBeenCalled();
    }
    const stale={owner:'old scene'},f=outerFixture({restorePartDetail:vi.fn(()=>false)},{active:true,preset:null,partContextPresetRef:{current:'side'},partContextFrameRef:{current:stale}});
    f.toggle();expect(f.read()).toEqual({active:false,preset:null,savedPreset:null});
    expect(f.deps.partContextFrameRef.current).toBeNull();expect(f.deps.focus).not.toHaveBeenCalled();expect(f.deps.presetChanges).not.toHaveBeenCalled();
  });
});
