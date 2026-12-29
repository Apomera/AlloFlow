import { describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';

const require = createRequire(import.meta.url);
const { buildFirstWaveModule } = require('../_build_first_wave_view_modules.js');
const scope = { AlloModules:{}, React:require('../desktop/web-app/node_modules/react') };
const candidate = process.env.ALLO_WRITING_CANDIDATE;
new Function('window', candidate ? readFileSync(candidate+'/view_resource_context_module.js','utf8') : buildFirstWaveModule('ResourceContext'))(scope);
const { lessonStudyFor, lessonEvidenceFor, lessonRouteFor } = scope.AlloModules.ResourceContext;

function setup() {
  const reading = {id:'text', type:'simplified', data:'Water moves up the stem. Leaves need light.'};
  const point = {id:'stem', label:'Stem', description:'Look at the water.', x:49,y:67};
  const panel = {type:'image', id:'bean', imageUrl:'plant', explore:{imageHash:'image'}, explorePoints:[point]};
  const image = {id:'art',type:'image',data:{visualPlan:{panels:[panel]}}};
  const writing = {id:'write',type:'sentence-frames',data:{mode:'list',items:[{text:'My evidence is ___.'}]}};
  const history = [reading,image,writing];
  const navigation = {open:vi.fn()};
  let notebook = null;
  const update = fn => { notebook=fn(notebook); };
  const get = (resource, more = {}) => {
    const study = lessonStudyFor({resource, history, hashImage:()=>'image'});
    const book = lessonEvidenceFor({scope:'student1', resource, study, history, notebook, update, navigation, ...more});
    return {book, note:resource===image && book?.observation(study?.points(0)[0])};
  };
  const save = () => get(reading).book.sentence('Water moves up the stem.',0,0).save();
  return {reading,image,writing,history,navigation,point,panel,get,save};
}

describe('Voluntary evidence for Writing Supports', () => {
  it('separates a quotation from a learner observation and does not alter any lesson data', () => {
    const {reading,image,writing,history,get,save,navigation} = setup();
    const original = JSON.stringify(history);
    save(); save();
    get(image).note.save('    ');
    expect(get(writing).book.cards).toHaveLength(1);
    get(image).note.save('   The stem bends. ');
    expect(get(image).note.saved).toBe('The stem bends.');
    get(image).note.save('It bends to the light.');
    const {book} = get(writing);
    expect(book.cards.map(c=>[c.kind,c.text])).toEqual([['image','It bends to the light.'],['simplified','Water moves up the stem.']]);
    expect(book.cards[0]).toMatchObject({label:'Stem'});
    expect(JSON.stringify(book.cards)).not.toContain('Leaves need light.');
    expect(navigation.open).not.toHaveBeenCalled();
    book.remove(book.cards[0].id);
    expect(get(image).note.saved).toBe('');
    expect(get(reading).book.cards).toHaveLength(1);
    expect(JSON.stringify(history)).toBe(original);
  });

  it('shows nothing after an identity change, a new instance or a change to filtered resources', () => {
    const {reading,writing,history,get,save} = setup();
    save();
    expect(get(writing,{scope:'student2'}).book.cards).toEqual([]);
    expect(get(writing,{scope:null}).book).toBeNull();
    expect(get(writing,{history:[writing]}).book.cards).toEqual([]);
    expect(get(writing,{history:[...history,{...reading}]}).book.cards).toEqual([]);
    expect(get({...writing,_artifactInstanceId:'copy'}).book).toBeNull();
    reading.unitId = 'other-lesson';
    expect(get(writing).book.cards).toEqual([]);
    delete reading.unitId;
    reading._artifactInstanceId = 'replacement';
    expect(get(writing).book.cards).toEqual([]);
    delete reading._artifactInstanceId;
    reading.data += ' More.';
    expect(get(writing).book.cards).toEqual([]);
  });

  it('requires a validated picture point and hides notes when pictures or points change', () => {
    const {image,writing,panel,point,get} = setup();
    const {book,note} = get(image);
    expect(book.observation({image:{panelIndex:0}})).toBeNull();
    note.save('x'.repeat(501));
    expect(get(writing).book.cards).toEqual([]);
    note.save('A long stem.');
    expect(get(writing).book.cards).toHaveLength(1);
    for (const annotations of [{imageOverrides:{0:'replacement'}},{challengeActive:true},{challengeMode:'test'}]) {
      image.data.annotations=annotations;
      expect(get(writing).book.cards).toEqual([]);
    }
    delete image.data.annotations;
    panel.imageUrl='other';
    expect(get(writing).book.cards).toEqual([]);
    panel.imageUrl='plant';
    point.description='New description.';
    expect(get(writing).book.cards).toEqual([]);
  });

  it('opens one eligible response on request and keeps the exact sentence to return to', () => {
    const {reading,writing,history,get,save,navigation} = setup();
    save();
    get(reading).book.openWriting();
    expect(navigation.open).toHaveBeenCalledWith(writing,expect.objectContaining({origin:expect.objectContaining({
      place:{sentence:'0',part:0,original:false}})}),'explore',null);
    expect(get(reading,{history:[...history,{...writing,id:'two'}]}).book.openWriting).toBeNull();
    writing.config={assessmentMode:true};
    expect(get(reading).book.openWriting).toBeNull();
    expect(get(writing).book).toBeNull();
    reading.data = {assessmentMode:true};
    expect(get(reading).book).toBeNull();
  });

  it('returns to a quote before resuming an earlier activity or directly to the original draft', () => {
    const {reading, image, writing, get, history, save, navigation} = setup();
    save();
    const first = lessonRouteFor(history, history.indexOf(image), navigation);
    navigation.visit=first.destination(reading,'explore',{scroll:72});
    get(reading).book.openWriting();
    const [,visit] = navigation.open.mock.calls[0];
    const onDraft = lessonRouteFor(history,history.indexOf(writing),{...navigation,visit});
    expect(onDraft.home).toBe(reading);
    const back = onDraft.destination(reading,'return');
    expect(back.focus).toEqual({sentence:'0',original:false,part:0});
    expect(lessonRouteFor(history,history.indexOf(reading),{...navigation,visit:back}).home).toBe(image);
    const original = lessonRouteFor(history,history.indexOf(writing),{});
    navigation.visit=original.destination(reading,'explore',{field:1});
    get(reading).book.openWriting();
    const [,returned] = navigation.open.mock.calls[1];
    expect(returned.focus).toEqual({field:1});
    expect(returned.origin).toBeNull();
  });

  it('caps the collection and still permits removal and revision when full', () => {
    const {image,reading,writing,get}=setup();
    get(image).note.save('Stem.');
    const {book} = get(reading);
    for(let i=0;i<20;i++) book.sentence('Water moves up the stem.',i,0).save();
    expect(get(writing).book.full).toBe(true);
    get(image).note.save('Stem and roots.');
    expect(get(image).note.saved).toBe('Stem and roots.');
    expect(get(writing).book.cards).toHaveLength(12);
    const next = get(writing).book;
    next.remove(next.cards[0].id);
    expect(get(writing).book.full).toBe(false);
  });

  it('opens Writing Supports from a saved diagram observation and preserves exact point and reading parent return', () => {
    const {reading, image, writing, history, get, navigation} = setup();
    // Without saved notes, openWriting is unavailable.
    expect(get(image).book.openWriting).toBeNull();
    get(image).note.save('The stem carries water upward.');
    const fromReading = lessonRouteFor(history, history.indexOf(reading), navigation);
    navigation.visit = fromReading.destination(image, 'illustration', { sentence:'0', part:0, original:false });
    get(image).book.openWriting();
    expect(navigation.open).toHaveBeenCalledTimes(1);
    const [destRow, visit] = navigation.open.mock.calls[0];
    expect(destRow).toBe(writing);
    expect(visit.origin.place).toMatchObject({ panel:0, point:'0-0', image:{ panelIndex:0, pointIndex:0, pointId:'stem' } });
    // Returning from Writing goes back to the exact observed diagram point and retains the reading parent.
    const onWriting = lessonRouteFor(history, history.indexOf(writing), { ...navigation, visit });
    expect(onWriting.home).toBe(image);
    const backToDiagram = onWriting.destination(image, 'return');
    expect(backToDiagram.focus).toMatchObject({ panel:0, point:'0-0' });
    expect(lessonRouteFor(history, history.indexOf(image), { ...navigation, visit:backToDiagram }).home).toBe(reading);
  });

  it('preserves original-source offset coordinates when saving a quote from an original reading', () => {
    const {reading, writing, get, navigation} = setup();
    const card = get(reading).book.sentence('Water moves up the stem.', 211, 0, true);
    expect(card).toBeTruthy();
    card.save();
    get(reading).book.openWriting();
    expect(navigation.open).toHaveBeenCalledWith(writing, expect.objectContaining({
      origin: expect.objectContaining({ place: { sentence:'211', part:0, original:true } })
    }), 'explore', null);
  });

  it('exposes collected reading quotes and diagram observations to note-taking resources while respecting assessment isolation', () => {
    const {reading, image, writing, history, get, save} = setup();
    const notes = { id:'notes-1', type:'note-taking', data:{ templateType:'cornell-notes', title:'Plant Study', cues:[], notes:[], summary:'' } };
    history.push(notes);
    save();
    get(image).note.save('Stems lift leaves to light.');
    const { book } = get(notes);
    expect(book).toBeTruthy();
    expect(book.cards.map(c => [c.kind, c.text])).toEqual([
      ['image', 'Stems lift leaves to light.'],
      ['simplified', 'Water moves up the stem.'],
    ]);
    expect(book.openWriting).toBeNull();
    notes.config = { assessmentMode: true };
    expect(get(notes).book).toBeNull();
  });
});
