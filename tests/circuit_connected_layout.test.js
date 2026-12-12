import {afterEach,beforeEach,describe,expect,it} from 'vitest';
import {React,ReactDOMClient,loadTool,makeCtx,resetStemLab} from './helpers/stem_widgets_smoke_harness.js';

globalThis.IS_REACT_ACT_ENVIRONMENT=true;
const {act}=React;
let tool,api;
beforeEach(()=>{
  resetStemLab();
  tool=loadTool('stem_lab/stem_tool_circuit.js','circuit');
  api=window.StemLab;
});

function custom(){
  return {analysis:'dc',probeRed:'A',probeBlack:'0',components:[
    {id:1,type:'voltage',a:'A',b:'0',value:6},
    {id:2,type:'resistor',a:'A',b:'0',value:100}
  ],boardLayout:{height:520,parts:[{id:2,x:605.25,y:220},{id:1,x:120,y:210}],
    nodes:[{id:'0',x:480,y:420},{id:'A',x:475,y:100},{id:'F',x:725,y:370}]}};
}

describe('Connected circuit positions',()=>{
  it('uses stable identifiers in the flat and orbit views and in a Free build copy',()=>{
    const d=custom(),file=api.circuitNetworkDesignDocument({...d,reflection:'private note'});
    expect(file.version).toBe(2);
    const text=JSON.stringify(file),next=api.parseCircuitNetworkDesign(text);
    expect(text).not.toContain('private note');
    expect(next.boardLayout).toEqual(d.boardLayout);
    const flat=api.circuitNetworkLayout(next.components,next.boardLayout);
    expect(flat.centers).toEqual([{x:120,y:210},{x:605.25,y:220}]);
    expect(flat.nodes.A).toEqual([475,100]);
    const scene=api.circuitNetworkOrbitGeometry(next),device=scene.parts.find(p=>p.id===2);
    expect(device.center).toEqual([1.5525,0,-.52]);
    expect(device.paths[0].points[0]).toEqual([.25,.15,-1.6]);
    const solution=api.solveNetworkCircuit(next),project=api.parseCircuitFreeProject(text);
    const copied=api.circuitFreeSolve(project.board);
    expect(copied.rows.part2.current).toBeCloseTo(solution.rows[1].current,10);
    expect(copied.difference(...project.probes)).toBeCloseTo(6,9);
    expect(project.board.parts.find(p=>p.label==='F').type).toBe('junction');
    expect(project.board.parts.find(p=>p.label==='R2').x).toBeCloseTo(605.25*1000/900,8);
    const plain=api.circuitNetworkDesignDocument({...next,boardLayout:null});
    expect(plain.version).toBe(1);
    expect(plain.view).not.toHaveProperty('layout');
  });
  it('brings opposite leads around the outside of a package and displays unattached nodes',()=>{
    const d=custom();
    // Deliberately put the A node to the right of both components.
    d.boardLayout.nodes[1].x=800;
    const parts=api.circuitNetworkDesign(d).components,layout=api.circuitNetworkLayout(parts,d.boardLayout);
    const geometry=api.circuitNetworkRoutes(parts,layout,false,{});
    for(const links of geometry.routes){
      expect(links[0].points.at(-4)[0]).toBeLessThan(links[0].points.at(-3)[0]);
      expect(links[1].points.at(-4)[0]).toBeGreaterThan(links[1].points.at(-3)[0]);
      expect(links.every(link=>link.clear)).toBe(true);
    }
    expect(api.circuitNetworkOrbitGeometry(d).nodes.map(n=>n.id)).toContain('F');
  });
  it('keeps physical bends on a particular lead and rejects unattached or excessive points',()=>{
    const state=custom();
    state.boardLayout.routes=[{id:2,key:'a',via:[{x:448.75,y:336},{x:390,y:236}]}];
    const read=file=>api.parseCircuitNetworkDesign(JSON.stringify(file)),file=api.circuitNetworkDesignDocument(state);
    const next=read(file),parts=next.components,map=next.boardLayout;
    expect(map.routes).toEqual(state.boardLayout.routes);
    const geometry=api.circuitNetworkRoutes(parts,api.circuitNetworkLayout(parts,map),false,{});
    expect(geometry.routes[1][0].points.slice(1,3)).toEqual([[448.75,336],[390,236]]);
    const orbit=api.circuitNetworkOrbitGeometry(next);
    expect(orbit.parts[1].paths[0].points[2][0]).toBeCloseTo(-.0125,8);
    const transfer=api.parseCircuitFreeProject(JSON.stringify(file));
    const lead=transfer.board.wires.find(q=>q.to==='part2:a');
    expect(lead.bends[0].x).toBeCloseTo(448.75*1000/900);
    for(const damage of [
      r=>r.push(r[0]),r=>{r[0].key='base';},r=>{r[0].id=4;},
      r=>{r[0].via[0].x=30;},r=>{r[0].via[0].text='script';},
      r=>{r[0].via=[];},r=>{r[0].via=Array(17).fill({x:170,y:150});}
    ]){
      const broken=JSON.parse(JSON.stringify(file));damage(broken.view.layout.routes);
      expect(()=>read(broken)).toThrow();
    }
  });
  it('rejects incomplete, ambiguous or out-of-bounds locations before import',()=>{
    for(const change of [
      m=>{m.parts[0].x=31;},m=>{m.nodes[0].y=1400;},m=>{m.height=50000;},
      m=>{m.nodes[1].id='B';},m=>{m.parts[1].id=2;},m=>{m.nodes.push(m.nodes[0]);},
      m=>{m.parts[0].x='300';},m=>{m.parts.pop();},m=>{m.parts[1].text='<script>';},
      m=>{m.nodes[2].id='__proto__';},m=>{m.extra={};},m=>{delete m.nodes;}
    ]){
      const file=api.circuitNetworkDesignDocument(custom());change(file.view.layout);
      expect(()=>api.parseCircuitNetworkDesign(JSON.stringify(file))).toThrow();
      expect(()=>api.parseCircuitFreeProject(JSON.stringify(file))).toThrow();
    }
    const file=api.circuitNetworkDesignDocument(custom());
    file.version=1;
    expect(()=>api.parseCircuitNetworkDesign(JSON.stringify(file))).toThrow();
    file.version=2;delete file.view.layout;
    expect(()=>api.parseCircuitNetworkDesign(JSON.stringify(file))).toThrow();
  });
});

describe('Arrange and connect',()=>{
  let host,root,latest;
  const dialog=()=>host.querySelector('.cm-editor dialog');
  const find=q=>host.querySelector(q);
  const action=async name=>{
    const el=[...(dialog()||host).querySelectorAll('button')].find(b=>b.getAttribute('aria-label')===name||b.textContent===name);
    expect(el,name).toBeTruthy();expect(el.disabled,name).toBe(false);
    await act(async()=>el.click());
  };
  const key=async(el,key,extra={})=>act(async()=>el.dispatchEvent(new KeyboardEvent('keydown',{key,...extra,bubbles:true,cancelable:true})));
  const select=async(label,value)=>act(async()=>{
    const el=dialog().querySelector('select[aria-label="'+label+'"]');
    el.value=value;el.dispatchEvent(new Event('change',{bubbles:true}));
  });
  const field=name=>dialog().querySelector('input[aria-label="'+name+'"]');
  const put=async(name,value)=>{
    const el=field(name);
    await act(async()=>{
      el.focus();
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(el,String(value));
      el.dispatchEvent(new Event('input',{bubbles:true}));
    });
    await key(el,'Enter');
  };
  async function mount(initial){
    function Harness(){
      const [toolData,setToolData]=React.useState({_circuit:{networkWorkbench:true,pauseMotion:true},_circuitNetwork:initial});
      latest=toolData._circuitNetwork;
      return tool.render(makeCtx({toolData,setToolData}));
    }
    await act(async()=>root.render(React.createElement(Harness)));
  }
  beforeEach(()=>{host=document.createElement('div');document.body.appendChild(host);root=ReactDOMClient.createRoot(host);});
  afterEach(async()=>{await act(async()=>root.unmount());host.remove();});

  it('moves a package and a named node as one undoable step without touching the experiment',async()=>{
    const initial={...custom(),time:.12,timeSide:'before',reflection:'keep',boardReference:{key:'sample'}};
    await mount(initial);await action('Arrange & connect');
    const part=find('.cm-device[data-cm-item="2"]');
    await key(part,'ArrowRight');await key(part,'ArrowUp',{altKey:true});
    expect(field('X position').valueAsNumber).toBe(615.25);
    expect(field('Y position').valueAsNumber).toBe(219);
    await key(find('.cm-node[data-cm-item="A"]'),'ArrowLeft',{altKey:true});
    expect(latest).toBe(initial);await action('Apply changes');
    expect(latest.boardLayout.parts[0]).toMatchObject({id:2,x:615.25,y:219});
    expect(latest.boardLayout.nodes[1]).toMatchObject({id:'A',x:474});
    expect(latest.components).toBe(initial.components);
    expect(latest.time).toBe(.12);expect(latest.boardReference).toBe(initial.boardReference);
    expect(latest.undo).toHaveLength(1);await action('Undo network edit');
    expect(latest.boardLayout).toEqual(initial.boardLayout);
    expect(latest.time).toBe(.12);await action('Redo network edit');
    expect(latest.boardLayout.nodes[1].x).toBe(474);
    expect(latest.reflection).toBe('keep');
  });
  it('reassigns terminals by tap or keyboard with draft undo, cancel and a live DC comparison',async()=>{
    const initial=custom();await mount(initial);await action('Arrange & connect');
    const connect=async()=>{await action('R2 A to node A');await action('Use node 0');};
    await connect();expect(dialog().textContent).toContain('Original 60.00 mA');
    await action('Undo draft edit');await action('Redo draft edit');await action('Cancel');expect(latest).toBe(initial);
    await action('Edit layout');await connect();await action('Apply changes');
    expect(latest.components[1].a).toBe('0');expect(latest.boardLayout).toEqual(initial.boardLayout);
    await action('Undo network edit');expect(latest.components[1].a).toBe('A');
    await action('Redo network edit');expect(latest.components[1].a).toBe('0');
  });
  it('can keep an unattached node before deciding which parts to add',async()=>{
    await mount(custom());await action('Arrange & connect');await action('Start blank');
    await action('Place a node');await put('X position',218.125);await action('Place here');await action('Apply changes');
    expect(latest.components).toHaveLength(0);
    expect(find('.circuit-network-node[data-node-id="A"]').textContent).toContain('unused');
    const saved=api.parseCircuitNetworkDesign(JSON.stringify(api.circuitNetworkDesignDocument(latest)));
    expect(saved.boardLayout.nodes.find(n=>n.id==='A').x).toBe(218.125);
    await action('Arrange & connect');await action('Place a component');await action('Place here');await action('Apply changes');
    expect(latest.components[0].a).toBe('A');
    expect(latest.boardLayout.nodes.find(n=>n.id==='A').x).toBe(218.125);
  });
  it('keeps a manually planned layout for a legal lead edit through the terminal chooser',async()=>{
    const source=custom();await mount(source);await action('Arrange & connect');
    await select('Selected board item','p2');await select('R2 B node','F');await action('Apply changes');
    const edit=latest;
    expect(edit.components[1].b).toBe('F');expect(edit.boardLayout).toEqual(source.boardLayout);
    await action('Undo network edit');expect(latest.components[1].b).toBe('0');
    await action('Redo network edit');expect(latest.components[1].b).toBe('F');
  });
  it('positions wire bends without changing current or leaving a route on a deleted component',async()=>{
    await mount(custom());await action('Arrange & connect');await action('Shape V1 A + wire');
    await action('Add bend');await put('Bend X',148.125);await put('Bend Y',98);
    await key(find('.cm-bend'),'ArrowDown',{altKey:true});
    expect(field('Bend Y').valueAsNumber).toBe(99);
    await action('Finish wire shape');await action('Apply changes');
    expect(latest.boardLayout.routes[0]).toEqual({id:1,key:'a',via:[{x:148.125,y:99}]});
    expect(api.solveNetworkCircuit(latest).rows[1].current).toBeCloseTo(.06,8);
    await action('Edit layout');await action('Remove');await action('Apply changes');
    expect(latest.boardLayout.routes).toBeUndefined();await action('Undo network edit');
    expect(latest.boardLayout.routes[0].via[0].x).toBe(148.125);
  });
  it('can start with an empty board, position nodes first and change a transistor base before placement',async()=>{
    await mount(custom());await action('Arrange & connect');await action('Start blank');
    await action('Place a node');await put('X position',400.5);await put('Y position',120);await action('Place here');
    await select('Part to place','bjt');await action('Place a component');
    await select('Q1 Base node','D');await put('X position',299);await put('Y position',246);await action('Place here');
    expect(dialog().textContent).toContain('New component in this draft.');
    expect(dialog().textContent).not.toContain('Original -60.00 mA');
    await action('Apply changes');
    expect(latest.components).toHaveLength(1);
    expect(latest.components[0]).toMatchObject({type:'bjt',bjt:{base:'D'}});
    expect(latest.boardLayout.nodes).toContainEqual({id:'A',x:400.5,y:120});
    expect(latest.boardLayout.parts[0]).toMatchObject({x:299,y:246});
    expect(latest.loadedExample).toBe('custom-design');
    await action('Undo network edit');expect(latest.components).toHaveLength(2);
  });
});
