import { describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const kit = require('../packets_class.js');
const returns = require('../packets_class_returns.js');
const imports = require('../packets_class_import.js');
const roster = () => kit.parse('BlueFox\nSun\nRedPanda');
const packetId = 'pf-' + 'a1'.repeat(16), revision = 'r2-1234567890-p123abc45';
const variants = () => [{codes:['RedPanda','BlueFox'],profile:{focus:'isolation'},
  ready:{total:2,lesson:{lessonId:packetId,revision,content:'not for a teacher copy'},html:'not copied'}}];
const created = Date.parse('2026-12-12T11:30:00Z');
const checklist = () => returns.prepare(roster(),variants(),created);
const item = word => ({word,activity:'isolation',attempted:true,correct:true,firstTry:true,practice:false});
const answer = (extra = {}) => ({
  packetId, packetVersion:revision, sessionId:'first', learner:'BlueFox', mode:'practice',
  finishedLocal:'2026-12-12T09:00:00-05:00', integrity:'ok', items:[item('cat'),item('fish')], ...extra
});

describe('Teacher copy for downloaded practice', () => {
  it('keeps only the class, the selected practice and a checkmark for a completed lesson', async () => {
    const saved = roster();
    saved.students[0].profile = {language:'es',largeText:true};
    const plan = checklist();
    const {received} = returns.reconcile(plan.rows, [answer()]);
    const copy = returns.teacherCopy(saved, plan, received);
    expect(copy.fileReturns.rows.map(row=>row.code)).toEqual(['BlueFox','RedPanda']);
    expect(copy.fileReturns.rows[0]).toEqual({code:'BlueFox',packetId,revision,total:2,focus:'isolation',received:true});
    expect(copy.fileReturns.rows[1]).not.toHaveProperty('received');
    expect(JSON.stringify(copy)).not.toMatch(/html|content|cat|fish|firstTry|sessionId|score|sourceFile/);
    expect(kit.parse(JSON.stringify(copy))).toEqual(saved);
    expect(plan.rows[0]).not.toHaveProperty('received');
    const opened = await imports.openSelection([new File([JSON.stringify(copy)],'teacher.json')],kit);
    expect(opened.group).toEqual(saved);
    expect(opened.tracking).toBeNull();
    expect(opened.checklist).toEqual(copy.fileReturns);
    expect(returns.reconcile(opened.checklist.rows,[]).received.get('BlueFox')).toEqual({saved:true});
    expect(returns.reconcile(opened.checklist.rows,[answer()]).received.get('BlueFox').session.items[0].word).toBe('cat');
  });
  it('validates references and strips unknown fields from a reopened checklist', async () => {
    const plan = checklist(), one = plan.rows[0];
    const clean = kit.checklist(roster(), {...plan, secret:'gone', rows:[{...one, url:'gone', scores:[1]}]});
    expect(clean).toEqual({...plan, rows:[one]});
    for (const change of [{created:0},{version:2},{rows:[]},{rows:[one,one]},...[
      {code:'Other'}, {focus:'wrong'}, {packetId:'PK-link'}, {revision:'old'}, {total:0}, {total:121},
      {received:'yes'}].map(x=>({rows:[{...one,...x}]}))]) {
      expect(()=>kit.checklist(roster(),{...plan,...change})).toThrow();
    }
    const mixed = {...roster(),fileReturns:{...plan,rows:[{...one,code:'Different'}]}};
    await expect(imports.openSelection([new File([JSON.stringify(mixed)],'wrong.json')],kit)).rejects.toThrow(/original teacher copy/);
  });
  it('keeps a complete class file within the existing limit, with 40 long code names', () => {
    const group = kit.parse(Array.from({length:40},(_,n)=>'學'.repeat(38) + String(n).padStart(2,'0')).join('\n'));
    const [v] = variants();
    v.codes = group.students.map(s=>s.code);
    for (const s of group.students) {
      s.profile = {...kit.defaults,spacing:true,largeText:true,language:'es'};
      s.checkIn = {since:created, before:{focus:'isolation',difficulty:'easy'},
        after:{focus:'isolation',difficulty:'medium'}, totals:{count:4,days:1,right:2}};
    }
    const copy = returns.teacherCopy(group,returns.prepare(group,[v]),new Set(v.codes));
    const raw = JSON.stringify(copy,null,2);
    expect(new TextEncoder().encode(raw).length).toBeLessThanOrEqual(65536);
    expect(raw).not.toContain('totals');
    expect(kit.parse(raw).students).toHaveLength(40);
  });
});

describe('Matching returned work', () => {
  it('requires a complete checked result with the assigned code, lesson, version and activity', () => {
    const {rows} = checklist();
    for (const error of [{learner:'Sun'}, {packetId:'pf-'+'f'.repeat(32)}, {packetVersion:'other'},
      {integrity:'changed'}, {integrity:'absent'}, {integrity:'unchecked'}, {mode:'probe'}, {finishedLocal:''},
      {dateFromFile:true}, {sessionId:''}, {items:[item('cat')]}, ...[{activity:'blending'}, {attempted:false},
        {flag:'paused'}, {part:'teaching'}, {practice:true}].map(x=>({items:[item('cat'),{...item('fish'),...x}]}))]) {
      const r = returns.reconcile(rows,[answer(error)]);
      expect(r.received.size).toBe(0);
      expect(r.unmatched).toBe(1);
    }
    const passage = [{...rows[0],focus:'read_along'}];
    const read = answer({items:answer().items.map(i=>({...i,activity:'read_along',practice:true}))});
    expect(returns.reconcile(passage,[read]).received.size).toBe(1);
  });
  it('keeps one latest receipt per recipient even for a shared packet and repeated practice', () => {
    const newer = answer({sessionId:'again', finishedLocal:'2026-12-13T09:00:00-05:00'});
    const red = answer({learner:'RedPanda'});
    const history = [newer,answer(),red,answer({source:'json'})];
    for (const order of [history,history.slice().reverse()]) {
      const r = returns.reconcile(checklist().rows,order);
      expect(r.received.size).toBe(2);
      expect(r.received.get('BlueFox').session).toBe(newer);
      expect(r.received.get('RedPanda').session).toBe(red);
      expect(r.duplicates).toBe(1);
    }
  });
  it('sets conflicting copies aside without withholding other students’ work', () => {
    const edited = answer({items:[item('cat'),{...item('fish'),firstTry:false}]});
    const r = returns.reconcile(checklist().rows,[edited,answer(),answer({learner:'RedPanda'})]);
    expect(r.conflicts).toBe(1);
    expect([...r.received.keys()]).toEqual(['RedPanda']);
  });
  it('matches fallback files for a private link and prefers an actual mailbox receipt', () => {
    const packId = 'PK-00000000-0000-4000-9000-abcdef123456';
    const row = {packId,code:'BlueFox',focus:'isolation',total:2};
    const delivered = {received:created,session:answer({packetId:packId})};
    const files = [answer({packetId:packId})];
    expect(returns.reconcile([row],files).received.get(packId).local).toBe(true);
    const both = returns.reconcile([row],files,new Map([[packId,delivered]]));
    expect(both.received.size).toBe(1);
    expect(both.received.get(packId)).toBe(delivered);
  });
});
