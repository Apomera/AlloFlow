import { describe, it, expect, vi } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync, readdirSync } from 'node:fs';

const require = createRequire(import.meta.url);
const { buildFirstWaveModule } = require('../_build_first_wave_view_modules.js');
const scope = { AlloModules: {}, React: require('../desktop/web-app/node_modules/react'), innerHeight: 800 };
new Function('window', buildFirstWaveModule('ResourceContext'))(scope);
const route = scope.AlloModules.ResourceContext.lessonRouteFor;

function fixture() {
  const guide = { type:'directions', id:'guide' };
  const reading = { type:'simplified', id:'reading' };
  const picture = { type:'image', id:'picture' };
  const terms = { type:'glossary', id:'terms' };
  const exam = { type:'quiz', id:'exam' };
  const history = [picture, guide, exam, terms, reading];
  const facts = {
    orderedIds:['reading','terms','exam'],
    stationViews:[reading, terms, exam, picture].map(row => ({ id:row.id, visited:false })),
    goalViews:[
      { id:'win', label:'Win', gameType:'memory', resourceRef:terms.id },
      { id:'reflect', label:'Reflect' },
      { id:'done', label:'Done', done:true },
      { id:'missing', label:'Missing', missing:true, resourceRef:'retired' }
    ],
  };
  const read = vi.fn(() => facts);
  const at = (item, visit) => route(history, history.indexOf(item), { read, visit });
  return { history, guide, reading, picture, terms, exam, facts, at, read };
}

describe('Learner navigation', () => {
  it('groups consecutive stops by the numbered instructions and ignores stale groupings', () => {
    const first = {id:'first',type:'image'}, second = {id:'second',type:'image'}, check = {id:'last',type:'quiz'};
    const guide = {id:'guide',type:'directions',data:{body:'1. Compare the two pictures.\n2. Check your understanding.',
      resourceOrder:[{resourceRef:'first',instruction:1},{resourceRef:'second',instruction:1},{resourceRef:'last',instruction:2}]}};
    const rows = [guide,first,second,check], ids = ['first','second','last'];
    const navigation = {read:()=>({stationViews:ids.map(id=>({id,visited:false})),orderedIds:ids})};
    const read = () => scope.AlloModules.ResourceContext.lessonRouteFor(rows,2,navigation);
    expect(read().instructions).toEqual([
      {step:1,total:2,part:1,parts:2,pictures:true},
      {step:1,total:2,part:2,parts:2,pictures:true},
      {step:2,total:2,part:1,parts:1,pictures:false}
    ]);
    expect(read().next).toBe(check);
    guide.data.resourceOrder[1].instruction=3;
    expect(read().instructions).toBeNull();
    guide.data.resourceOrder[1].instruction=1;
    guide.data.body='Choose any activity';
    expect(read().instructions).toBeNull();
    guide.data.body='1. See.\n2. Try.';
    ids.reverse();
    expect(read().instructions).toBeNull();
  });

  it('uses only a verified earlier station or this guide for an authored return', () => {
    const { at, guide, reading, picture, terms, exam } = fixture();
    const links = [{resourceRef:'reading',instruction:1}, {resourceRef:'terms',instruction:2},
      {resourceRef:'exam',instruction:4,revisitBefore:'reading'}];
    guide.data = { body:'1. Read.\n2. Learn.\n3. Revisit.\n4. Check.', resourceOrder:links };
    const via = at(terms).destination(reading,'step');
    expect(at(terms).next).toBe(reading);
    expect(at(reading,via)).toMatchObject({revisit:{step:3,total:4},previous:terms,next:exam});
    expect(at(reading).next).toBe(terms);
    const explore = at(reading,via).destination(picture,'explore',{scroll:85});
    const back = at(picture,explore).destination(reading,'return');
    expect(back).toMatchObject({revisit:3,focus:{scroll:85}});
    expect(at(reading,back).next).toBe(exam);
    for (const ref of ['missing','exam','terms','picture','constructor']) {
      links[2].revisitBefore=ref;
      expect(at(terms).instructions).toBeNull();
      expect(at(terms).next).toBe(exam);
    }
    links[2].revisitBefore='guide';
    const toGuide = at(terms).destination(guide,'step');
    expect(toGuide.focus).toEqual({instruction:3});
    expect(at(guide,toGuide)).toMatchObject({previous:terms,next:exam,review:false});
    expect(at(guide).next).toBe(reading);
  });

  it('returns to an existing journal row or the essay tab without guessing a replacement', () => {
    const {at, guide, reading, terms, exam} = fixture();
    const link = {resourceRef:'exam',instruction:4,revisitBefore:'reading',revisitFocus:'row 2'};
    guide.data = {body:'1. Record.\n2. Discuss.\n3. Explain.\n4. Check.', resourceOrder:[
      {resourceRef:'reading',instruction:1},{resourceRef:'terms',instruction:2},link
    ]};
    const via = () => at(terms).destination(reading,'step');
    expect(via().focus).toBeNull();
    const entries = [{id:'row 1'},{id:'row 2'}];
    Object.assign(reading,{type:'note-taking',data:{templateType:'double-entry',entries}});
    expect(via().focus).toEqual({journalEntry:'row 2'});
    expect(at(exam).destination(reading,'step').focus).toEqual({journalEntry:'row 2'});
    entries.push({id:'row 2'});
    expect(via().focus).toBeNull();
    entries.splice(1);
    expect(via()).toMatchObject({revisit:3,focus:null});
    link.revisitFocus='essay';
    expect(via().focus).toBeNull();
    reading.type='dbq';
    expect(via().focus).toEqual({essay:true});
    link.revisitFocus='#elsewhere';
    expect(via().focus).toBeNull();
  });

  it('keeps Continue in teacher order and the goal launcher independent from it', () => {
    const { at, guide, reading, terms, exam, history } = fixture();
    const prior = JSON.stringify(history);
    expect(at(guide).next).toBe(reading);
    expect(at(reading)).toMatchObject({ position:0, previous:guide, next:terms, steps:[reading, terms, exam] });
    expect(at(terms).next).toBe(exam);
    expect(at(exam).next).toBe(guide);
    expect(at(guide).goals).toMatchObject([
      { id:'win', game:'memory', resource:terms }, { id:'reflect', resource:guide }
    ]);
    expect(JSON.stringify(history)).toBe(prior);
  });

  it('keeps one precise place across multiple detours and drops it on return', () => {
    const { at, picture, terms, reading, exam } = fixture();
    const place = { sentence:'7', part:0, scroll:330 };
    const viaImage = at(reading).destination(picture,'explore',place);
    const image = at(picture,viaImage);
    expect(image.home).toBe(reading);
    expect(image.next).toBe(terms);
    expect(image.destination(exam,'return')).toBeNull();
    const practice = at(terms,image.destination(terms,'goal',{ panel:1 }));
    expect(practice.home).toBe(reading);
    const back = practice.destination(reading,'return');
    expect(back.focus).toEqual(place);
    expect(at(reading,back).home).toBeNull();
    expect(image.destination(terms,'step').origin).toBeNull();
  });

  it('never resolves stale, ambiguous, or hidden resources from a prior visit', () => {
    const { at, history, picture, terms, reading, exam, guide, facts } = fixture();
    const visit = at(reading).destination(picture,'explore',{ sentence:'4' });
    history.pop();
    expect(at(picture, visit).home).toBeNull();
    expect(at(picture, visit).destination(reading,'return')).toBeNull();
    expect(at(guide).next).toBe(terms);
    expect(at(guide).destination({ ...terms },'goal')).toBeNull();
    history.push({ ...terms, _artifactInstanceId:'a-second-version' });
    expect(at(guide).next).toBe(exam);
    expect(at(guide).goals[0].resource).toBe(guide);
    facts.orderedIds = [];
    expect(at(guide).next).toBeNull();
    expect(at(guide).steps).toEqual([]);
    history.push({ ...terms });
    expect(at(guide)).toBeNull();
  });

  it('tracks visits without turning optional references or open goals into finished work', () => {
    const { at, guide, reading, terms, facts } = fixture();
    facts.stationViews[0].visited = true;
    expect(at(guide).next).toBe(terms);
    facts.stationViews.slice(1,3).forEach(row => { row.visited = true; });
    expect(at(guide)).toMatchObject({ review:true, next:reading });
    expect(at(guide).goals.length).toBe(2);
  });

  it('keeps a grouped choice board in charge instead of prescribing its first option', () => {
    const { at, guide, terms, facts } = fixture();
    facts.choiceBoardView = { rule:'choose' };
    expect(at(guide)).toMatchObject({ grouped:true, steps:[], next:null });
    expect(at(terms).next).toBe(guide);
    expect(at(guide).goals.every(goal => goal.resource === guide)).toBe(true);
  });

  it('falls back to collection order without a guide and avoids guessing other units', () => {
    const { at, guide, terms, history, reading, read } = fixture();
    guide.unitId = 'a';
    terms.unitId = 'b';
    expect(at(terms).guide).toBeNull();
    expect(read).not.toHaveBeenCalled();
    history.splice(history.indexOf(guide),1);
    expect(at(terms).next).toBe(reading);
    expect(at(reading).next).toBeNull();
    expect(route(history,0,null)).toBeNull();
    expect(route([terms],0,{ read })).toBeNull();
  });

  it('keeps the initiating guide when several lessons reference one resource', () => {
    const { history, guide, reading, terms, exam, facts, read } = fixture();
    const other = { type:'directions', id:'another' };
    history.push(other);
    const fromGuide = route(history,history.indexOf(reading),{ read, fromGuide:guide });
    expect(fromGuide.next).toBe(terms);
    const visit = fromGuide.destination(terms,'next');
    expect(route(history,history.indexOf(terms),{ read, visit }).next).toBe(exam);
    expect(read).toHaveBeenLastCalledWith(guide);
    expect(route(history,history.indexOf(reading),{ read, fromGuide:{...guide} }).guide).toBeNull();
    expect(route(history,history.indexOf(other),{ read, visit }).guide).toBe(other);
    expect(facts.orderedIds).toEqual(['reading','terms','exam']);
  });

  it('matches each written step to a real resource in the bundled lesson', () => {
    const { history } = JSON.parse(readFileSync('allopacks/current/photosynthesis_grade7.allopack.json','utf8'));
    const guide = history.find(row => row.id === 'ph-directions');
    const steps = guide.data.resourceOrder.map(entry => entry.resourceRef);
    expect(new Set(steps).size).toBe(11);
    expect(steps[0]).toBe('ph-reading');
    expect(steps.at(-1)).toBe('ph-challenge');
    const lines = guide.data.body.split('\n').filter(line => /^\d+\. /.test(line));
    expect(lines.length).toBe(steps.length);
    steps.forEach((id, index) => {
      const items = history.filter(row => row.id === id);
      expect(items).toHaveLength(1);
      expect(lines[index]).toContain('**' + items[0].title + '**');
    });
  });

  it('keeps the order and part counts in sync with the printed steps in bundled lessons', () => {
    const directory = 'allopacks/current/';
    let pictured = 0;
    for (const file of readdirSync(directory).filter(s=>s.endsWith('.allopack.json'))) {
      const { history } = JSON.parse(readFileSync(directory+file, 'utf8'));
      const guide = history.find(row => row.type === 'directions');
      const order = guide?.data?.resourceOrder;
      if (!order?.some(entry=>entry.instruction != null)) continue;
      const orderedIds = order.map(entry=>entry.resourceRef);
      const stationViews = orderedIds.map(id=>({id,visited:false}));
      const view = route(history,history.indexOf(guide),{read:()=>({orderedIds,stationViews})});
      const lines = guide.data.body.split('\n').filter(s=>/^\s*\d+[.)]\s+/.test(s));
      expect(view.instructions?.length, file).toBe(order.length);
      expect(view.instructions.at(-1).total, file).toBe(lines.length);
      expect(new Set(orderedIds).size, file).toBe(orderedIds.length);
      const offsets = [];
      view.instructions.forEach(({step,part,parts,pictures},i)=>{
        const heading = '**'+view.steps[i].title+'**';
        // A chart and an outline can have the same title. Distinguish those
        // resources by their actual type and instruction in the check below.
        const unique = view.steps.filter(row=>row.title === view.steps[i].title).length===1;
        const at = unique ? lines.findIndex(s=>s.includes(heading)) : -1;
        if (at>=0) {
          expect(step, file+' '+heading).toBe(at+1);
          const offset = lines[at].indexOf(heading);
          expect(offset, file).toBeGreaterThan(offsets[step]??-1);
          offsets[step] = offset;
        }
        if (pictures && part===2 && parts===2) pictured++;
      });
    }
    expect(pictured).toBeGreaterThanOrEqual(20);
  });

  it('distinguishes the chart from the map when the same title names both', () => {
    const {history} = JSON.parse(readFileSync('allopacks/current/figurative_language_grade5.allopack.json','utf8'));
    const guide = history.find(row=>row.type==='directions');
    const resource = n => history.find(row=>row.id===guide.data.resourceOrder.find(ref=>ref.instruction===n).resourceRef);
    expect(resource(3).type).toBe('anchor-chart');
    expect(resource(10).type).toBe('outline');
    expect(resource(3).title).toBe(resource(10).title);
  });

  it('focuses the requested reading version after a remount unless the learner has moved on', () => {
    const pane = document.createElement('div');
    pane.id = 'allo-resource';
    pane.tabIndex = -1;
    document.body.append(pane);
    const buttons = ['original','adapted','both'].map((name, i) => {
      const button = document.createElement('button');
      button.dataset.readingVersion = name;
      button.setAttribute('aria-pressed', String(i === 1));
      button.getClientRects = () => [{top:10,bottom:54}];
      button.scrollIntoView = vi.fn();
      pane.append(button);
      return button;
    });
    const frames = [];
    const request = globalThis.requestAnimationFrame;
    const restore = scope.AlloModules.ResourceContext.restoreLessonPlace;
    let stop;
    try {
      globalThis.requestAnimationFrame = fn => { frames.push(fn); return 0; };
      stop = restore({readingVersion:'adapted'});
      frames.shift()();
      expect(document.activeElement).toBe(buttons[1]);
      expect(buttons[1].scrollIntoView).toHaveBeenCalledWith(expect.objectContaining({block:'nearest'}));
      stop();
      stop = restore({readingVersion:'adapted'});
      buttons[1].dispatchEvent(new KeyboardEvent('keydown',{key:'Tab', bubbles:true}));
      buttons[2].focus();
      frames.shift()();
      expect(document.activeElement).toBe(buttons[2]);
    } finally {
      stop?.();
      globalThis.requestAnimationFrame = request;
      pane.remove();
    }
  });

  it('remembers and restores a focused or active diagram point on detour return', () => {
    const remember = scope.AlloModules.ResourceContext.rememberLessonPlace;
    const restore = scope.AlloModules.ResourceContext.restoreLessonPlace;
    const pane = document.createElement('div');
    pane.id = 'allo-resource';
    const fig = document.createElement('figure');
    fig.dataset.visualPanelIndex = '0';
    const b0 = document.createElement('button');
    b0.dataset.lessonPoint = '0-0';
    b0.setAttribute('aria-pressed', 'false');
    const b1 = document.createElement('button');
    b1.dataset.lessonPoint = '0-1';
    b1.setAttribute('aria-pressed', 'true');
    fig.append(b0, b1);
    pane.append(fig);
    document.body.append(pane);
    const paneBox = { top: 0, bottom: 800, left: 0, right: 390, width: 390, height: 800 };
    const box = { top: 40, bottom: 80, left: 0, right: 200, width: 200, height: 40 };
    pane.getBoundingClientRect = () => paneBox;
    pane.getClientRects = () => [paneBox];
    for (const el of [fig, b0, b1]) {
      el.getBoundingClientRect = () => box;
      el.getClientRects = () => [box];
      el.scrollIntoView = vi.fn();
    }
    const study = { points: () => [{ image: { panelIndex: 0, pointIndex: 0 } }, { image: { panelIndex: 0, pointIndex: 1 } }] };
    try {
      const fromFocused = remember(b0, study);
      expect(fromFocused).toMatchObject({ panel: 0, point: '0-0', image: { panelIndex: 0, pointIndex: 0 } });
      const fromActive = remember(fig, study);
      expect(fromActive).toMatchObject({ panel: 0, point: '0-1', image: { panelIndex: 0, pointIndex: 1 } });
      const origRaf = globalThis.requestAnimationFrame;
      globalThis.requestAnimationFrame = fn => { fn(); return 0; };
      try {
        const stop1 = restore(fromActive);
        expect(document.activeElement).toBe(b1);
        stop1?.();
        const stop2 = restore({ panel: 0, image: { panelIndex: 0, pointIndex: 0 }, scroll: 0 });
        expect(document.activeElement).toBe(b0);
        stop2?.();
        const stop3 = restore({ panel: 0, point: '0-99', scroll: 0 });
        expect(document.activeElement).toBe(fig);
        stop3?.();
      } finally {
        globalThis.requestAnimationFrame = origRaf;
      }
    } finally {
      pane.remove();
    }
  });

  it('orders all nine authored Ecosystems steps in resourceOrder without missing refs', () => {
    const { history } = JSON.parse(readFileSync('allopacks/current/ecosystems_food_webs_grade5.allopack.json', 'utf8'));
    const guide = history.find(row => row.id === 'ec-directions');
    const steps = guide.data.resourceOrder.map(entry => entry.resourceRef);
    expect(new Set(steps).size).toBe(9);
    expect(steps[0]).toBe('ec-reading');
    expect(steps.at(-1)).toBe('ec-challenge');
    steps.forEach(id => {
      expect(history.filter(row => row.id === id)).toHaveLength(1);
    });
  });

  it.each([
    ['states_of_matter_grade4', 'sm-directions', 'sm-reading', 'sm-challenge', 8],
    ['plant_needs_grade3', 'pl-directions', 'pl-reading', 'pl-challenge', 8],
    ['weather_vs_climate_grade5', 'wx-directions', 'wx-reading', 'wx-challenge', 8],
    ['argument_evidence_grade6', 'ag-directions', 'ag-reading', 'ag-challenge', 10],
    ['central_idea_grade7', 'ci-directions', 'ci-reading', 'ci-challenge', 9],
    ['constitution_grade8', 'ct-directions', 'ct-reading', 'ct-faq', 10],
    ['context_clues_grade3', 'cc-directions', 'cc-reading', 'cc-challenge', 9],
    ['forces_motion_grade3', 'fm-directions', 'fm-reading', 'fm-challenge', 8],
    ['energy_transfer_grade4', 'en-directions', 'en-reading', 'en-challenge', 9],
    ['dna_protein_synthesis_grade9_10', 'dna-directions', 'dna-reading', 'dna-challenge', 11],
    ['checks_balances_constitution_grade9_12', 'cb-directions', 'cb-reading', 'cb-challenge', 11],
    ['living_things_needs_grade_k', 'ks-directions', 'ks-reading', 'ks-challenge', 11],
    ['story_characters_setting_grade_k', 'scs-directions', 'scs-reading', 'scs-challenge', 11],
    ['informational_text_features_grade1_3', 'itf-directions', 'itf-reading', 'itf-challenge', 11],
    ['silk_road_trade_networks_grade6_8', 'srn-directions', 'srn-reading', 'srn-challenge', 11],
    ['rhetorical_analysis_grade9_10', 'ra-directions', 'ra-reading', 'ra-challenge', 11],
    ['chemistry_stoichiometry_reactions_grade10_12', 'csr-directions', 'csr-reading', 'csr-challenge', 11],
    ['physics_forces_energy_circuits_grade9_12', 'phy-directions', 'phy-reading', 'phy-challenge', 11],
    ['ai_literacy_verification_grade7_12', 'ail-directions', 'ail-reading', 'ail-challenge', 11],
    ['personal_finance_budgeting_grade8_12', 'pfb-directions', 'pfb-reading', 'pfb-challenge', 11],
    ['industrial_revolution_urbanization_grade9_12', 'ind-directions', 'ind-reading', 'ind-challenge', 11],
    ['needs_wants_economics_grade1_3', 'nwe-directions', 'nwe-reading', 'nwe-challenge', 11],
    ['sel_executive_function_stress_grade9_12', 'sef-directions', 'sef-reading', 'sef-challenge', 11],
    ['counting_making_ten_grade_k', 'km-directions', 'km-reading', 'km-challenge', 11],
    ['time_money_measurement_grade1_3', 'tmm-directions', 'tmm-reading', 'tmm-challenge', 11],
    ['quadratic_functions_grade9_10', 'qf-directions', 'qf-reading', 'qf-challenge', 11],
    ['right_triangle_trigonometry_grade9_11', 'trg-directions', 'trg-reading', 'trg-challenge', 11],
    ['statistics_correlation_causation_grade9_12', 'scc-directions', 'scc-reading', 'scc-challenge', 11],
    ['argumentative_writing_counterclaims_grade10_12', 'arg-directions', 'arg-reading', 'arg-challenge', 11],
  ])('orders all authored steps in %s without missing refs', (slug, dirId, firstId, lastId, count) => {
    const { history } = JSON.parse(readFileSync(`allopacks/current/${slug}.allopack.json`, 'utf8'));
    const guide = history.find(row => row.id === dirId);
    const steps = guide.data.resourceOrder.map(entry => entry.resourceRef);
    expect(new Set(steps).size).toBe(count);
    expect(steps[0]).toBe(firstId);
    expect(steps.at(-1)).toBe(lastId);
    steps.forEach(id => {
      expect(history.filter(row => row.id === id)).toHaveLength(1);
    });
  });
});
