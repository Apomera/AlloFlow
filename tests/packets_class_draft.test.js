import { createRequire } from 'node:module';
import { describe, expect, it } from 'vitest';

const require = createRequire(import.meta.url);
const drafts = require('../packets_class_draft.js');
const kit = require('../packets_class.js');
const reader = require('../packets_results_reader.js');
const teacher = require('../packets_class_import.js');
const review = require('../packets_class_review.js');
const read = require('../packet_read_along_builder.js');
const file = (body,name='teacher.json') => new File([body],name);
const open = (...files) => teacher.openSelection(files,kit,reader);
const example = () => ({
  title:'Topic 6 / facts', sample:false, group:kit.parse('Pine\nSea'),
  lesson:{mode:'regular',today:'',people:[
    {code:'Sea',included:true,profile:{focus:'math_ccc',count:2,contrast:true,language:'es'}},
    {code:'Pine',included:false,profile:{difficulty:'easy'}}]},
  input:{words:'cat, hat',facts:'2 + ',passage:'¡Buenos días! Hoy es lunes.',lang:'es'}
});
const base = () => JSON.parse(drafts.encode(example()).body);
function sound() {
  const k = read.clipKey('¡Buenos días!');
  return {k,recording:{clips:{[k]:'data:audio/wav;base64,QUJDRA=='},clipSources:{[k]:'computer'},timings:{[k]:[180,920]},voice:'piper_es'}};
}

describe('Private Packets lesson drafts', () => {
  it('keeps optional answer words with shared vocabulary and excludes them from a sounds-only lesson', () => {
    const group = kit.parse('Pine\nSea');
    group.students[0].profile.focus = 'vocab_meaning';
    const source = {words:'cat',choices:'sun, fish'};
    const planned = review.nextLesson(group,['Pine','Sea'],[],source);
    const draft = drafts.practice(planned);
    expect(draft.input).toMatchObject(source);
    expect(drafts.shared(draft,['words'])).toEqual([{key:'words',value:'cat',choices:'sun, fish'}]);
    expect(JSON.parse(drafts.encode(draft).body).input).toMatchObject(source);
    const sounds = review.nextLesson(group,['Sea'],[],source);
    expect(sounds.inputs).toEqual({words:'cat'});
    expect(()=>drafts.practice({...sounds,inputs:source})).toThrow();
    for (const choices of ['x'.repeat(1801), [], {word:'sun'}])
      expect(()=>drafts.clean({...draft,input:{...draft.input,choices}})).toThrow();
  });
  it('prepares a recoverable draft for a trial, a weekly list and normal practice without copying results', () => {
    const group = kit.parse('Pine\nSea');
    group.defaults = {focus:'isolation',difficulty:'medium',spacing:true};
    const trial = [{code:'Pine',before:{focus:'isolation',difficulty:'medium'},after:{focus:'isolation',difficulty:'guided'}}];
    const transfer = review.nextLesson(group,['Pine'],[],{words:'sun, moon'},trial);
    const prepared = drafts.practice({...transfer,studentResults:'private',at:123});
    expect(prepared.lesson).toEqual({mode:'trial',today:'',people:[
      {code:'Pine',included:true,profile:{difficulty:'guided'}}]});
    expect(prepared.group.students[0].profile).toMatchObject({spacing:true,difficulty:'medium'});
    expect(prepared.input.words).toBe('sun, moon');
    expect(JSON.stringify(prepared)).not.toMatch(/Sea|private|studentResults|checkIn|firstTry/);
    const lists = [{code:'Sea',focus:'isolation',items:['fish'],choices:[]}];
    const weekly = drafts.practice(review.personalDraft(group,lists));
    expect(weekly.lesson.mode).toBe('items');
    expect(weekly.lesson.lists).toEqual([{code:'Sea',words:'fish',facts:'',choices:''}]);
    const combined = drafts.practice(review.mixedDraft(group,lists,{words:'sun, moon'}));
    expect(combined.lesson.lists).toEqual([{code:'Sea',words:'fish',facts:'',choices:'',focus:'isolation',useClass:false}]);
    expect(combined.input.words).toBe('sun, moon');
    expect(drafts.practice(review.nextLesson(group,['Sea'],[],{})).lesson.mode).toBe('regular');
    for (const bad of [{targeted:true},{fresh:true},{mixed:true},{personal:lists},{inputs:{facts:'2 + 3'}},
      {inputs:{words:'a'.repeat(1801)}},{recording:sound().recording}])
      expect(()=>drafts.practice({...transfer,...bad})).toThrow();
  });
  it('keeps only matching passage audio and rejects impossible practice transfers', () => {
    const group = kit.parse('Pine\nSea');
    group.defaults = {focus:'read_along'};
    const {k,recording} = sound();
    const planned = review.nextLesson(group,['Pine','Sea'],[],{passage:'¡Buenos días!',lang:'es'});
    recording.clips.old = 'private-old-clip';
    const draft = drafts.practice({...planned,recording});
    expect(Object.keys(draft.recording.clips)).toEqual([k]);
    expect(draft.recording.voice).toBe('piper_es');
    expect(()=>drafts.practice({...planned,fresh:true})).toThrow();
    expect(()=>drafts.practice({...planned,recording,inputs:{passage:'Other.',lang:'fr'}})).toThrow();
    expect(()=>drafts.practice({...planned,inputs:{...planned.inputs,lang:'unknown'}})).toThrow();
    expect(()=>drafts.practice({...planned,inputs:{...planned.inputs,words:'test'}})).toThrow();
  });
  it('returns to the editor from a single file with unfinished text, exact selection and lesson-only changes', async () => {
    const data = example(), value = drafts.encode(data);
    expect(value.name).toMatch(/^Packets-lesson-draft-Topic-6-facts-\d{4}-\d{2}-\d{2}-\d{4}\.json$/);
    const result = await open(file(value.body));
    expect(Object.keys(result)).toEqual(['draft']);
    expect(result.draft).toMatchObject(data);
    expect(result.draft.group.students[1].profile).toEqual({});
    expect(result.draft.lesson.people[0].profile).toMatchObject({language:'es',focus:'math_ccc'});
    expect(() => kit.parse(value.body)).toThrow();
    expect((await teacher.readFiles([file(value.body)],reader)).sessions).toEqual([]);
  });
  it('rebuilds from known fields and excludes work, scores, approvals, links, assignment IDs and sample decisions', () => {
    const value = base();
    const extras = {approval:true,secret:'private-token',results:[{word:'private-token'}],assignment:'private-token'};
    for (const node of [value,value.group,value.group.students[0],value.input,value.lesson,value.lesson.people[0]]) Object.assign(node,extras);
    const s = value.group.students[0];
    const pair = {focus:'isolation',difficulty:'medium'};
    s.checkIn = {since:3000, before:{...pair,difficulty:'guided'}, after:pair, totals:{days:1,right:3,count:4}};
    s.kept = {...pair,through:4000};
    value.group.fileReturns = {rows:[{packetId:'private-token'}]};
    const clean = drafts.clean(value);
    expect(JSON.stringify(clean)).not.toMatch(/approval|private-token|results|fileReturns|totals/);
    expect(clean.group.students[0].checkIn.since).toBe(3000);
    expect(clean.group.students[0].kept.through).toBe(4000);
    expect(drafts.clean({...value,sample:true}).group.students[0]).toEqual({code:'Pine',profile:{}});
  });
  it('keeps only recordings matching the saved sentences and the selected voice language', () => {
    const value = base(), {k,recording} = sound();
    value.recording = {...recording, text:'Omitted private source', unused:'unrelated'};
    value.recording.clips['earlier'] = 'stale-audio';
    const copy = drafts.clean(value);
    expect(drafts.recording(copy)).toMatchObject({text:value.input.passage,lang:'es',voice:'piper_es',timings:{[k]:[180,920]}});
    expect(Object.keys(copy.recording.clips)).toEqual([k]);
    expect(JSON.stringify(copy)).not.toMatch(/unrelated|private source|stale-audio/);
    value.recording.voice = 'af_bella';
    expect(() => drafts.clean(value)).toThrow(/language/);
    value.recording.voice = 'piper_es';
    value.input.passage = 'Otro texto.';
    expect(() => drafts.clean(value)).toThrow(/recordings/);
  });
  it('opens recorded drafts beyond the 64 KiB class limit and never mixes a draft with another file', async () => {
    const value = base(), {k,recording} = sound();
    recording.clips[k] = 'data:audio/mpeg;base64,' + 'A'.repeat(90000);
    const big = file(JSON.stringify({...value,recording}));
    expect((await open(big)).draft.recording.voice).toBe('piper_es');
    for (const draft of [big,file(JSON.stringify(value))]) {
      for (const files of [[draft,file('Pine','codes.txt')],[file('Pine','codes.txt'),draft]])
        await expect(open(...files)).rejects.toThrow(/own/);
    }
    let read = false;
    await expect(teacher.openDraft({name:'huge.json',size:drafts.maxBytes+1,text:()=>{read=true;}})).rejects.toThrow(/too large/);
    expect(read).toBe(false);
    await expect(teacher.openDraft(file('bad json'))).rejects.toThrow(/incomplete/);
    await expect(teacher.openDraft(file('bad','other.html'))).rejects.toThrow(/json/);
  });
  it('preserves every personal list, including an excluded student, without sharing the list across the class', () => {
    const value = base();
    value.lesson = {...value.lesson,mode:'items',lists:[
      {code:'Pine',words:'cat',choices:'hat, dish, fish',facts:''},
      {code:'Sea',words:'',choices:'',facts:'1 + 2, 3 + '}]};
    value.input.words = value.input.facts = '';
    const copy = drafts.clean(value);
    expect(copy).toEqual(value);
    expect(() => drafts.shared(copy,['passage'])).toThrow(/regular/);
    for (const mutate of [
      d => d.lesson.lists.pop(), d => d.lesson.lists[0].code = 'Sea',
      d => d.lesson.lists[0].choices = 'x'.repeat(1801), d => d.lesson.mode = 'trial',
      d => d.lesson.today = 'isolation', d => d.input.words = 'cat'
    ]) {
      const bad = structuredClone(copy);
      mutate(bad);
      expect(() => drafts.clean(bad)).toThrow();
    }
  });
  it('restores individual retry choices alongside class materials and rejects conflicting assignments', async () => {
    const data = example();
    data.lesson.mode = 'mixed';
    data.lesson.lists = [{code:'Pine',focus:'isolation',words:'kitten',choices:'',facts:'',useClass:true}];
    data.lesson.people[0].materials = {facts:'5 + 4'};
    const saved = (await open(file(drafts.encode(data).body))).draft;
    expect(saved.lesson).toEqual(data.lesson);
    expect(saved.input).toEqual(data.input);
    expect(() => drafts.shared(saved,['words'])).toThrow(/regular/);
    for (const mutate of [
      d => delete d.lists, d => d.lists = [], d => d.today = 'blending',
      d => d.lists.push({...d.lists[0],code:'Sea'}), d => d.lists[0].code = 'Other',
      d => d.lists[0].useClass = 'no', d => d.lists[0].focus = 'read_along',
      d => d.lists[0].focus = '__proto__', d => d.lists[0].facts = '5 + 4',
      d => d.people[1].materials = {words:'cat'}, d => d.mode = 'trial'
    ]) {
      const bad = structuredClone(saved);
      mutate(bad.lesson);
      expect(() => drafts.clean(bad)).toThrow();
    }
  });
  it('keeps temporary lists by code, including incomplete work, out of shared materials and saved profiles', () => {
    const data = example();
    data.lesson.people[1].materials = {words:'cat, seed', facts:'', choices:'fish, sun'};
    data.lesson.people[0].materials = {facts:'7 + '};
    const saved = drafts.decode(drafts.encode(data).body);
    expect(saved.lesson).toEqual(data.lesson);
    expect(saved.group).toEqual(data.group);
    expect(drafts.shared(saved,['words','facts'])).toEqual([
      {key:'words',value:'cat, hat'}, {key:'facts',value:'2 + '}]);
    for (const bad of [null, {}, [], {words:[]}, {words:'w'.repeat(1801)}, {facts:'f'.repeat(1001)},
      {passage:'hidden'}, {facts:'',settings:{}}, {choices:'cat'}, {words:'sun',choices:[]},
      {words:'sun',choices:'x'.repeat(1801)}, JSON.parse('{"__proto__":"untrusted"}')]) {
      const copy = structuredClone(saved);
      copy.lesson.people[1].materials = bad;
      expect(() => drafts.clean(copy)).toThrow(/incomplete/);
    }
    saved.input.words = saved.input.facts = '';
    saved.lesson.mode = 'items';
    saved.lesson.lists = saved.lesson.people.map(p => ({code:p.code,words:'a',facts:'',choices:''}));
    expect(() => drafts.clean(saved)).toThrow(/incomplete/);
  });
  it('copies only compatible shared material and never supplies another class with settings or trial items', () => {
    const draft = base();
    draft.recording = sound().recording;
    const words = drafts.shared(draft,['words']);
    expect(words).toEqual([{key:'words',value:'cat, hat'}]);
    expect(drafts.shared(draft,['passage'])).toEqual([{key:'passage',lang:'es',value:draft.input.passage,recording:drafts.recording(draft)}]);
    draft.input.words = ' ';
    expect(() => drafts.shared(draft,['words'])).toThrow(/no materials/);
    draft.lesson.mode = 'trial';
    expect(drafts.clean(draft).lesson.mode).toBe('trial');
    expect(() => drafts.shared(draft,['facts'])).toThrow(/trial/);
  });
  it('allows an unfinished selection for two students and rejects ambiguous or unsupported drafts', () => {
    const draft = base();
    draft.lesson.people[0].included = false;
    expect(drafts.clean(draft).lesson.people.every(p=>!p.included)).toBe(true);
    for (const mutate of [
      d => d.kind = 'alloflow-packets-class', d => d.version++, d => d.saved = -1, d => d.title = 'name\u202egpj',
      d => d.lesson.people.pop(), d => d.lesson.people[0].included = 1,
      d => d.lesson.people[0].code = 'sea', d => d.lesson.people[0].code = 'Pine',
      d => d.lesson.people[1].profile = JSON.parse('{"__proto__":{"x":true}}'),
      d => d.group.students[0].code = 'Other', d => d.group.students[0].profile = {count:99},
      d => d.lesson.mode = 'unknown', d => d.lesson.today = 'constructor', d => d.lesson.today = [],
      d => d.input.lang = '__proto__', d => d.input.passage = 'a'.repeat(6001),
      d => d.input.words = ['cat'], d => d.input.facts = 'x'.repeat(1001), d => d.recording = {clips:[]}
    ]) {
      const bad = structuredClone(draft);
      mutate(bad);
      expect(() => drafts.clean(bad)).toThrow();
    }
  });
  it('round-trips valid Word Sounds extraActivities and rejects invalid or non-phonics combinations', () => {
    const data = example();
    data.lesson.today = 'isolation';
    data.lesson.extraActivities = ['blending', 'segmentation'];
    const saved = drafts.decode(drafts.encode(data).body);
    expect(saved.lesson.extraActivities).toEqual(['blending', 'segmentation']);
    for (const mutate of [
      d => { d.lesson.today = 'math_ccc'; d.lesson.extraActivities = ['blending']; },
      d => { d.lesson.today = ''; d.lesson.extraActivities = ['blending']; },
      d => { d.lesson.today = 'isolation'; d.lesson.extraActivities = ['isolation']; },
      d => { d.lesson.today = 'isolation'; d.lesson.extraActivities = ['blending', 'blending']; },
      d => { d.lesson.today = 'isolation'; d.lesson.extraActivities = ['vocab_meaning']; },
      d => { d.lesson.today = 'isolation'; d.lesson.extraActivities = 'blending'; },
    ]) {
      const bad = structuredClone(saved);
      mutate(bad);
      expect(() => drafts.clean(bad)).toThrow();
    }
  });
});
