import { describe, it, expect } from 'vitest';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const kit = require('../packets_class.js');
const file = (students, defaults = {}) => ({ kind: kit.kind, version: 1, students, defaults });
const code = (code, profile = {}) => ({ code, profile });

describe('Review and restore teacher settings', () => {
  const {compare,restore} = require('../packets_class_settings.js');
  const base = {focus:'isolation',difficulty:'medium'};
  const original = kit.roster(file([{...code('Fox',{language:'es'}),
    checkIn:{since:100,before:{...base,difficulty:'guided'},after:base}},code('Birch',{difficulty:'easy',spacing:true})],base));
  it('only counts affected students and keeps the decision while a change is still in progress', () => {
    const next = kit.roster(original);
    next.defaults.difficulty = 'stretch';
    expect(compare(original,next)).toMatchObject({affected:['Fox'],ending:['Fox'],students:[]});
    next.students[1].profile.spacing = false;
    expect(compare(original,next).affected).toEqual(['Fox','Birch']);
    expect(kit.teacherFile(next).students[0].checkIn).toBeUndefined();
    restore(original,next);
    expect(next.students[1].profile.spacing).toBe(false);
    expect(next.students[0].checkIn).toEqual(original.students[0].checkIn);
    expect(compare(original,next).ending).toEqual([]);
    restore(original,next,'Birch');
    expect(compare(original,next)).toEqual({students:[],defaults:[],affected:[],ending:[]});
  });
  it('distinguishes inherited values from explicit choices and undo works by code', () => {
    const next = kit.roster(original);
    next.students[0].profile.difficulty = 'medium';
    next.students[0].checkIn.reviewed = 200;
    next.students.reverse();
    const changes = compare(original,next);
    expect(changes.affected).toEqual(['Fox']);
    expect(changes.students[0].lines).toEqual(['Difficulty · Class (Standard) → Standard','Follow-up completed']);
    restore(original,next,'Fox');
    expect(next.students[1]).toEqual(original.students[0]);
    next.students[1].checkIn.reviewed = 300;
    expect(original.students[0].checkIn.reviewed).toBeUndefined();
    expect(()=>restore(original,next,'NotHere')).toThrow();
  });
});

describe('Make for my class', () => {
  it('keeps today’s recipients and adjustments separate from saved preferences and previous decisions', () => {
    const cls = kit.roster(file([
      { ...code('Fox',{focus:'blending', difficulty:'stretch', language:'es', spacing:true}),
        checkIn:{ since:100, before:{focus:'blending',difficulty:'medium'}, after:{focus:'blending',difficulty:'stretch'} } },
      code('Pine',{focus:'math_ccc'}),code('Birch',{language:'fr'})], {count:7,contrast:true}));
    const saved = JSON.stringify(cls);
    const today = kit.lesson(cls, 'rhyming', new Set(['Pine']), new Map([['Fox',{focus:'isolation',difficulty:'guided',count:3}]]));
    expect(today.included.map(s=>s.code)).toEqual(['Fox','Birch']);
    expect(today.rows[0].usual.focus).toBe('rhyming');
    expect(today.variants[0].profile).toMatchObject({focus:'isolation',difficulty:'guided',count:3,language:'es',spacing:true,contrast:true});
    expect(today.variants[1].profile).toMatchObject({focus:'rhyming',language:'fr',count:7});
    expect(JSON.stringify(today)).not.toContain('checkIn');
    expect(kit.lesson(cls,'',new Set(),new Map()).variants).toEqual(kit.plan(cls));
    expect(JSON.stringify(cls)).toBe(saved);
    expect(()=>kit.lesson(cls,'',new Set(),new Map([['Fox',{count:0}]]))).toThrow();
    expect(()=>kit.lesson(cls,'bogus',new Set(),new Map())).toThrow();
  });
  it('uses separate lists only where requested, while a weekly group still requires every list', () => {
    const group = kit.parse('BlueFox\nSeaHawk\nPineCone\nMoonStone');
    group.defaults = {focus:'math_ccc',count:8};
    group.students[3].profile = {focus:'read_along'};
    const saved = structuredClone(group);
    const list = {type:'facts',value:'1+1, 3+1',count:2};
    const lists = new Map([['BlueFox',list],['PineCone',{...list}]]);
    const plans = kit.plan(group,null,null,lists);
    expect(plans.map(v=>v.codes)).toEqual([['BlueFox','PineCone'],['SeaHawk'],['MoonStone']]);
    expect(plans[0]).toMatchObject({input:{facts:list.value},profile:{count:2}});
    expect(plans[1].profile.count).toBe(8);
    expect(plans.filter(v=>v.input)).toHaveLength(1);
    expect(group).toEqual(saved);
    expect(()=>kit.plan(group,null,lists)).toThrow(/SeaHawk/);
    for (const bad of [{...list,type:'words'},{...list,count:0},{...list,value:''},undefined]) {
      lists.set('BlueFox',bad);
      expect(()=>kit.plan(group,null,null,lists)).toThrow(/BlueFox/);
    }
  });
  it('combines matching lesson versions, including a student who overrides the daily focus', () => {
    const cls = kit.parse('Fern\nBirch\nAster');
    const chosen = kit.lesson(cls,'math_ccc',new Set(['Birch']),new Map([['Aster',{difficulty:'guided'}]]));
    expect(chosen.variants.map(v=>v.codes)).toEqual([['Fern','Aster']]);
    const empty = kit.lesson(cls,'',new Set(['Fern','Birch','Aster']),new Map());
    expect(empty.variants).toEqual([]);
    expect(empty.included).toEqual([]);
  });
  it('round-trips the teacher handoff and never retains roster identifiers, private notes or additional data', () => {
    const input = { ...file([{ ...code('Fox', { language: 'es', largeText: true }), id: 'staff-only', notes: 'private' },
      code('Owl', { count: 2 })], { focus: 'rhyming', count: 3 }), roster: { private: true } };
    const result = kit.parse(JSON.stringify(input));
    expect(result).toEqual(file([code('Fox', { language: 'es', largeText: true }), code('Owl', { count: 2 })], input.defaults));
    expect(kit.resolve(result, result.students[0])).toMatchObject({ language: 'es', focus: 'rhyming', count: 3, difficulty: 'medium' });
    expect(kit.resolve(result, result.students[1])).toMatchObject({ language: 'en', count: 2, largeText: false });
  });
  it('keeps a plain class list usable and code names unambiguous for results matching', () => {
    const students = kit.parse('\uFEFFBlue Fox\r\n\r\nPlum-9\nبومة');
    expect(students.students.map(s => s.code)).toEqual(['Blue Fox', 'Plum-9', 'بومة']);
    for (const bad of ['','<script>','../../escape','Fox\nFOX', 'Blue Fox\nblue-fox', 'Ｆox\nFox', 'F'.repeat(41),
      Array.from({length: 41}, (_, i) => 'F' + i).join('\n'), '{"kind":"another-file"}', '{"bad":']) {
      expect(() => kit.parse(bad)).toThrow();
    }
    expect(kit.parse(Array.from({length: 40}, (_, i) => 'F' + i).join('\n')).students).toHaveLength(40);
  });
  it('rejects unsupported settings instead of lowering or changing a skill silently', () => {
    for (const invalid of [{count: 0}, {count: '3'}, {count: 41}, {language: 'constructor'}, {focus: 'unknown'},
      {difficulty: 'unchecked'}, {contrast: 'false'}, {diagnosis:'anything'}, JSON.parse('{"__proto__":{"count":3}}')]) {
      expect(() => kit.roster(file([code('Fox', invalid)]))).toThrow();
    }
    expect(kit.defaults.count).toBe(5);
  });
  it('builds one variant for identical settings and leaves saved settings unchanged after a single lesson override', () => {
    const cls = kit.roster(file([code('Fox'), code('Owl', {language: 'es', count: 6}),
      code('Frog', {language: 'es', count: 6, focus: 'missing_letter'}), code('Pine', {readingGuide: false})],
      {language: 'es', readingGuide: true, count: 6, focus: 'segmentation'}));
    const original = JSON.stringify(cls);
    expect(kit.plan(cls).map(v => v.codes)).toEqual([['Fox', 'Owl'], ['Frog'], ['Pine']]);
    const today = kit.plan(cls, { focus: 'math_ccc' });
    expect(today.map(v => v.codes)).toEqual([['Fox','Owl','Frog'],['Pine']]);
    expect(kit.tools(today[0].profile).focus).toBe(3);
    expect(kit.tools(today[1].profile).focus).toBe(0);
    expect(kit.tools({largeText: true, spacing: true, contrast: true})).toEqual({ size:2, spacing:1, colors:1, focus:0 });
    expect(JSON.stringify(cls)).toBe(original);
  });
  it('selects whole English passage words in order without guessing translations or making partial words', () => {
    expect(kit.passageWords('This cat, this CAT! We’re here. español 22nd 2-d')).toEqual(['this','cat',"we're",'here']);
    expect(kit.material('read_along')).toBe('passage');
    expect(kit.material('vocab_meaning')).toBe('words');
    expect(kit.material('math_ccc')).toBe('facts');
  });
  it('keeps secrets and results out of the teacher tracking export', () => {
    const first = {packId: 'PK-99999999-1111-4333-8444-123456789012', code: 'Owl', focus: 'segmentation', total: 3, expiresAt: '2026-12-14T12:00:00.000Z'};
    const record = {kind: 'alloflow-packets-assignment', version: 1, mailboxHash: 'a'.repeat(64), rows: [first]};
    expect(kit.track({ ...record, token:'owner', rows: [{ ...first, link: 'private', result: {}, admin: 'owner' }] })).toEqual(record);
    expect(() => kit.track({ ...record, rows: [first, first] })).toThrow();
    expect(() => kit.track({ ...record, mailboxHash: 'other' })).toThrow();
    expect(() => kit.track({ ...record, rows: [{ ...first, code: 'bad/input' }] })).toThrow();
  });
});
