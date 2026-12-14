import {beforeAll,afterAll,beforeEach,afterEach,describe,it,expect,vi} from 'vitest';
import {readFileSync} from 'node:fs';
import {sliceBetween} from './helpers/anchored_slice.js';
const CORE_FILE='stem_lab/stem_tool_geometryworld.js';
const FIXTURE_FILE='tests/geometry_world_placement_transaction.test.js';
const core=readFileSync(CORE_FILE,'utf8');
const fixtureSource=readFileSync(FIXTURE_FILE,'utf8');
const originalLab=window.StemLab,originalThree=window.THREE;
let THREE,makeShape,makeFixture,api,style,fixtures=[];
beforeAll(()=>{
  const exports={};new Function('exports','module',readFileSync('vendor/three-r128/three.min.js','utf8'))(exports,{exports});THREE=exports;window.THREE=THREE;
  makeShape=new Function(sliceBetween(core,'  function createShapeGeometry(','  // Format fractional volume for display',{file:CORE_FILE})+'\nreturn createShapeGeometry;')();
  const helpers=sliceBetween(fixtureSource,'function engineFunction(','\nfunction seed(',{file:FIXTURE_FILE});
  const base=new Function('source','THREE','makeShape','vi',helpers+'\nreturn fixture;')(core,THREE,makeShape,vi);
  makeFixture=()=>{
    const f=base(),engine=f.engine;engine._worldActive=true;engine._modalState={};engine.releaseInput=vi.fn();
    const atomicBlock=sliceBetween(core,'        // Atomic student construction:','        // End bounded drawing previews.',{file:CORE_FILE});
    const history=sliceBetween(core,'        var MAX_UNDO = 200;','        engine.undo = function()',{file:CORE_FILE});
    const deps={engine,THREE,MAX_BLOCKS:1500,BLOCK_TYPES:[{id:'stone',color:0x998877},{id:'wood',color:0x886644},{id:'grass',color:0x669955}],BLOCK_SHAPES:[{id:'cube'},{id:'halfB'},{id:'halfA'},{id:'quarter'}],createShapeGeometry:makeShape,upd:(k,v)=>f.updates.push({key:k,value:v}),announceToSR:f.effects.sr};
    new Function(...Object.keys(deps),history+atomicBlock)(...Object.values(deps));fixtures.push(f);return f;
  };
  window.StemLab={_registry:{geometryWorld:{aliases:[],render(){return null;}}}};
  if(!document.getElementById('allo-geometryworld-builder-css')){style=document.createElement('style');style.id='allo-geometryworld-builder-css';document.head.appendChild(style);}
  new Function(readFileSync('stem_lab/stem_tool_geometryworld_builder.js','utf8'))();api=window.StemLab.geometryWorldBuilderPure;
});
afterAll(()=>{window.StemLab=originalLab;window.THREE=originalThree;style?.remove();});
beforeEach(()=>{window.THREE=THREE;});
afterEach(()=>{fixtures.forEach(f=>{f.engine.clearBuildBatchPreview?.();Object.values(f.engine.blocks).forEach(mesh=>f.engine._disposeBlockMesh(mesh));});fixtures=[];vi.restoreAllMocks();});
const block=(x,y=1,z=0,type='stone',shape='cube',rotation=0)=>({x,y,z,type,shape,rotation});
const key=b=>[b.x,b.y,b.z].join(',');
const pos=b=>({x:b.x,y:b.y,z:b.z});
function place(f,b){return f.engine.placeBlock(b.x,b.y,b.z,b.type,b.shape,b.rotation);}
function selected(blocks=[block(0,1,0,'stone','halfA',3),block(7,2,1,'wood','quarter',1)]){const f=makeFixture();blocks.forEach(b=>place(f,b));f.engine._builderSelection={blocks:blocks.map(pos)};f.engine._undoStack=[];f.engine._redoStack=[];f.events.length=0;return f;}
function snapshot(f){return {recipes:Object.values(f.engine.blocks).map(mesh=>({...mesh.userData})),identities:Object.values(f.engine.blocks),scene:f.engine.scene.children.slice(),undo:structuredClone(f.engine._undoStack),redo:structuredClone(f.engine._redoStack),selection:structuredClone(f.engine._builderSelection),count:f.engine.blocksPlaced,events:structuredClone(f.events)};}
function worldVertices(b){const geometry=makeShape(b.shape),position=new THREE.Vector3(b.x+.5,b.y+(b.shape==='cube'?.5:b.shape==='halfB'?.25:0),b.z+.5),matrix=new THREE.Matrix4().compose(position,new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),b.rotation*Math.PI/2),new THREE.Vector3(1,1,1)),a=geometry.attributes.position,result=[];for(let i=0;i<a.count;i++)result.push(new THREE.Vector3(a.getX(i),a.getY(i),a.getZ(i)).applyMatrix4(matrix));geometry.dispose();return result;}
const pointSet=points=>[...new Set(points.map(p=>p.toArray().map(v=>Math.round(v*1e6)/1e6).join(',')))].sort();
function memoryStorage(initial){let raw=initial;return {getItem:()=>raw??null,setItem:(_key,value)=>{raw=value;},raw:()=>raw};}

describe('architectural starter recipes',()=>{
  it('provides eight valid, distinct editable structures without repeated cells',()=>{const kits=api.architecturalStarters();expect(kits).toHaveLength(8);expect(new Set(kits.map(s=>s.id)).size).toBe(8);for(const s of kits){expect(api.normalizeBuildStamp(s).ok).toBe(true);expect(s.blocks.length).toBeGreaterThan(10);expect(s.blocks.length).toBeLessThan(150);}});
  it('places a complete arch through an atomic preview and one undo',()=>{const f=selected([block(-10)]),e=f.engine,kit=api.architecturalStarters()[0],before=snapshot(f),plan=api.previewBuildStamp(e,kit,{x:0,y:1,z:0});expect(plan.ok).toBe(true);expect(snapshot(f)).toEqual(before);expect(api.commitSelectionEdit(e,plan).ok).toBe(true);expect(e._undoStack).toHaveLength(1);expect(e._builderSelection.blocks).toHaveLength(kit.blocks.length);e.undo();expect(Object.keys(e.blocks)).toHaveLength(1);});
});
describe('local Free Build recovery and project shelf',()=>{
  it('round-trips exact shapes, rotations and garden preference without transient world state',()=>{const f=selected(),e=f.engine,store=memoryStorage();e._currentLesson={sandbox:true,builderGarden:false};e._modalState={secret:'not persisted'};const result=api.saveWorldDraft(e,'My bridge',store);expect(result.ok).toBe(true);const p=api.readWorldShelf(store).projects[0];expect(p.world.blocks).toEqual(api.editableWorld(e).blocks);expect(p.world.title).toBe('My bridge');expect(p.garden).toBe(false);expect(store.raw()).not.toContain('not persisted');});
  it('does not rewrite unchanged builds or create empty projects on entry',()=>{const f=selected(),store=memoryStorage(),first=api.saveWorldDraft(f.engine,'Arch',store),raw=store.raw();expect(api.saveWorldDraft(f.engine,null,store).unchanged).toBe(true);expect(store.raw()).toBe(raw);const empty=makeFixture();expect(api.saveWorldDraft(empty.engine,null,store).empty).toBe(true);expect(api.readWorldShelf(store).projects).toHaveLength(1);expect(first.project.id).toBe(f.engine._workshopProjectId);});
  it('records intentional deletion of every block in an existing project',()=>{const f=selected(),store=memoryStorage();api.saveWorldDraft(f.engine,'To revise',store);f.engine._builderSelection=null;Object.keys(f.engine.blocks).forEach(k=>{delete f.engine.blocks[k];});expect(api.saveWorldDraft(f.engine,null,store).ok).toBe(true);expect(api.readWorldShelf(store).projects[0].world.blocks).toEqual([]);});
  it('keeps earlier drafts intact after quota failures or malformed storage',()=>{const f=selected(),store=memoryStorage();api.saveWorldDraft(f.engine,'First',store);const raw=store.raw(),version=f.engine._workshopProjectVersion;place(f,block(10));expect(api.saveWorldDraft(f.engine,null,{getItem:store.getItem,setItem(){throw Error('quota');}}).ok).toBe(false);expect(f.engine._workshopProjectVersion).toBe(version);expect(store.raw()).toBe(raw);const invalid=memoryStorage('{broken');expect(api.saveWorldDraft(selected().engine,'Second',invalid).ok).toBe(false);expect(invalid.raw()).toBe('{broken');});
  it('refuses stale writes from a second tab and does not silently evict saved projects',()=>{const store=memoryStorage(),a=selected(),b=selected();api.saveWorldDraft(a.engine,'First',store);b.engine._workshopProjectId=a.engine._workshopProjectId;b.engine._workshopProjectVersion=a.engine._workshopProjectVersion;place(a,block(10));api.saveWorldDraft(a.engine,null,store);expect(api.saveWorldDraft(b.engine,'Stale',store).reason).toContain('another tab');for(let i=1;i<8;i++)expect(api.saveWorldDraft(selected().engine,'World '+i,store).ok).toBe(true);const before=store.raw();expect(api.saveWorldDraft(selected().engine,'Ninth',store).ok).toBe(false);expect(store.raw()).toBe(before);});
  it('saves before lesson replacement, resets draft identity, and restores the load handler on disposal',()=>{
    vi.useFakeTimers();const f=selected(),store=memoryStorage(),e=f.engine;
    const guardSrc=sliceBetween(core,'  function geometryInstallWorldTransitionGuard(','  function geometryReflectionSupportModel(',{file:CORE_FILE});
    const install=new Function(guardSrc+'\nreturn geometryInstallWorldTransitionGuard;')();install(e);
    const original=vi.fn(function(lesson){
      const loadMarker='        engine.loadLesson = function(lesson) {';
      const loadBody=sliceBetween(core,loadMarker,'          if(engine.endShowcase)',{file:CORE_FILE}).slice(loadMarker.length);
      const accepted=new Function('engine','lesson',loadBody+'return true; });')(this,lesson);
      if(accepted===false)return false;this.blocks={};this._currentLesson=lesson;return true;
    }),notify=vi.fn();
    e.loadLesson=original;const dispose=api.installWorldAutosave(e,notify,store);e.loadLesson({sandbox:false});
    expect(api.readWorldShelf(store).projects).toHaveLength(1);expect(e._workshopProjectId).toBeNull();dispose();
    expect(e.loadLesson).toBe(original);expect(vi.getTimerCount()).toBe(0);vi.useRealTimers();
  });
});
describe('selection and previewable print preparation',()=>{
  it('adds and removes individual blocks without touching geometry or history',()=>{const f=selected([block(0),block(1),block(3)]),e=f.engine,before=Object.keys(e.blocks);expect(api.updateWorkshopSelection(e,[pos(block(0))],'replace').count).toBe(1);expect(api.updateWorkshopSelection(e,[pos(block(3))],'add').count).toBe(2);expect(api.updateWorkshopSelection(e,[pos(block(0))],'remove').count).toBe(1);expect(e._builderSelection.blocks).toEqual([pos(block(3))]);expect(Object.keys(e.blocks)).toEqual(before);expect(e._undoStack).toHaveLength(0);});
  it('excludes protected lesson blocks and refuses selection outside Free Build',()=>{const f=selected([block(0),block(1)]),e=f.engine;e.blocks['1,1,0'].userData._lessonBlock=true;expect(api.updateWorkshopSelection(e,[pos(block(0)),pos(block(1))],'replace').count).toBe(1);e._currentLesson={sandbox:false};expect(api.updateWorkshopSelection(e,[],'replace').ok).toBe(false);expect(e._builderSelection.blocks).toHaveLength(1);});
  it('rectangle-selects student cell centers through depth while excluding points behind the camera',()=>{const f=selected([block(-2),block(0),block(2),block(0,1,20)]),e=f.engine;e.camera=new THREE.PerspectiveCamera(50,1,.1,100);e.camera.position.set(.5,1.5,10);e.camera.lookAt(.5,1.5,0);const cells=api.workshopScreenSelection(e,{left:44,right:56,top:40,bottom:60},{left:0,top:0,width:100,height:100});expect(cells).toEqual([pos(block(0))]);});
  it('adds a continuous padded plate and supports beneath raised pieces, with exact undo/redo',()=>{const f=selected([block(0,4,0,'stone','halfA',2),block(3,7,0,'wood','quarter',1)]),e=f.engine,before=api.selectionEditSnapshot(e),plan=api.previewPrintPreparation(e,'base');expect(plan.ok).toBe(true);expect(api.selectionEditSnapshot(e)).toEqual(before);expect(plan.additions.filter(b=>b.y===1)).toHaveLength(18);expect(plan.additions.some(b=>b.x===3&&b.z===0&&b.y===4&&b.shape==='cube')).toBe(true);expect(api.commitSelectionEdit(e,plan).ok).toBe(true);expect(e._undoStack).toHaveLength(1);e.undo();expect(api.selectionEditSnapshot(e)).toEqual(before);e.redo();expect(e._builderSelection.blocks).toHaveLength(plan.additions.length);});
  it('rechecks base collisions and refuses oversized footprints without changing any blocks',()=>{const f=selected([block(0)]),plan=api.previewPrintPreparation(f.engine,'base');place(f,block(-1));const before=snapshot(f);expect(api.commitSelectionEdit(f.engine,plan).ok).toBe(false);expect(snapshot(f)).toEqual(before);const wide=selected([block(-60),block(60,1,60)]),wideBefore=snapshot(wide);expect(api.previewPrintPreparation(wide.engine,'base').ok).toBe(false);expect(snapshot(wide)).toEqual(wideBefore);});
  it('lowers the entire selection without collapsing relative height',()=>{const f=selected([block(0,4),block(2,7)]),plan=api.previewPrintPreparation(f.engine,'lower');expect(plan.ok).toBe(true);expect(plan.additions.map(b=>b.y)).toEqual([1,4]);expect(api.commitSelectionEdit(f.engine,plan).ok).toBe(true);expect(api.previewPrintPreparation(f.engine,'lower').reason).toContain('already reaches');});
});
describe('visible activity progress',()=>{
  it('distinguishes recorded self-review and numeric checks without treating notes as completion',()=>{const guide={activities:[{id:'a',title:'First',position:[0,1,0]},{id:'b',title:'Second',position:[4,1,0]},{id:'c',title:'Third',position:[8,1,0]}]},journal={reviewed:{a:true},evidence:{b:{check:{status:'met'}}},notes:{c:'I looked around'}};const marks=api.activityMilestones(guide,journal,[]);expect(marks.map(m=>m.lit)).toEqual([true,true,false]);expect(marks.map(m=>m.basis)).toEqual(['Self-review recorded','Numeric goal checked','Ready to explore']);});
  it('creates only decorative markers and disposes their GPU resources on cleanup',()=>{const f=selected(),e=f.engine,before=Object.keys(e.blocks),group=api.createActivityMilestones(e,[{position:[3,1,4],lit:true}]);expect(group.children).toHaveLength(3);expect(group.children.every(m=>m.userData.gwDecorative)).toBe(true);const disposals=group.children.map(m=>vi.spyOn(m.geometry,'dispose'));expect(Object.keys(e.blocks)).toEqual(before);api.disposeActivityMilestones(group);expect(group.parent).toBeNull();expect(disposals.every(s=>s.mock.calls.length===1)).toBe(true);});
});
