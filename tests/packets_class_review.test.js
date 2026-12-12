import { describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const kit = require('../packets_class.js');
const levels = require('../packets_class_levels.js');
const { createHash } = require('node:crypto');
const { analyze, apply, change, keep, practiceGroup, practiceItems, personalDraft, nextLesson, draftPlan, differentList, mixedDraft, changedSelections } = require('../packets_class_review.js');
const now = new Date(2026, 11, 12, 12).getTime();
const date = n => new Date(2026, 11, 12 - n, 10).getTime();
function group(focus = 'blending', difficulty = 'medium') {
  return kit.roster({ kind: kit.kind, version: 1, defaults: { difficulty, focus, count: 8, contrast: true },
    students: [{ code: 'BlueFox', profile: { language: 'es', spacing: true } }, { code: 'Owl' }] });
}
const work = (daysAgo, correct = 4, count = 4, focus = 'blending', level = 'medium') => ({
  learner: 'BlueFox', sessionId: 'lesson-' + daysAgo, mode: 'practice', start: date(daysAgo),
  finishedLocal: new Date(date(daysAgo)).toISOString(), integrity: 'ok',
  packetVersion: 'v-p' + createHash('sha256').update(focus + '|' + levels.effective(focus,level)).digest('hex').slice(0,8),
  items: Array.from({ length: count }, (_, i) => ({ word: 'word-' + i, activity: focus, correct: true,
    attempted: true, firstTry: i < correct }))
});
const student = (sessions, cls = group()) => analyze(cls, sessions, now).rows[0];

describe('Late results while a teacher is reviewing choices', () => {
  const initial = [work(3), work(2), {...work(3,1),learner:'Owl'}, {...work(2,1),learner:'Owl'}];
  const rows = (...added) => analyze(group(), initial.concat(added), now).rows;
  const previous = rows(), codes = ['BlueFox', 'Owl'];
  it('preserves a change and a keep decision across duplicate and unusable files', () => {
    const copies = [work(2), {...work(2,1),learner:'Owl'}, {...work(1),integrity:'changed'}, {...work(1),learner:'Other'}];
    const choices = [change(previous[0], previous[0].proposed), keep(previous[1])];
    expect(changedSelections(codes.values(), previous, rows(...copies))).toEqual([]);
    const next = apply(group(), choices, initial.concat(copies), now).group;
    expect(next.students[0].profile.difficulty).toBe(previous[0].proposed.difficulty);
    expect(next.students[1].kept.through).toBe(date(2));
  });
  it('asks only the affected student to be reviewed even if the suggested level stays the same', () => {
    const latest = rows(work(1));
    expect(latest[0].proposed).toEqual(previous[0].proposed);
    expect(changedSelections(codes, previous, latest)).toEqual(['BlueFox']);
    expect(changedSelections(['Owl'], previous, latest)).toEqual([]);
    expect(changedSelections(codes, previous, rows({...work(1,1),learner:'Owl'}))).toEqual(['Owl']);
  });
  it('does not hold a choice for the passage of time alone but detects work leaving the date range', () => {
    const update = change(previous[0],previous[0].proposed);
    const roster = apply(group(),[update],initial,date(1)).group;
    const latest = work(0,4,4,update.after.focus,update.after.difficulty);
    const rowsAt = offset => analyze(roster,[latest],now + offset * 86400000).rows;
    const old = rowsAt(0);
    expect(old[0].followUp.age).toBe(1);
    expect(rowsAt(1)[0].followUp.age).toBe(2);
    expect(changedSelections(codes,old,rowsAt(1))).toEqual([]);
    expect(changedSelections(codes,old,rowsAt(31))).toEqual(['BlueFox']);
  });
  it('catches new items, conflicting copies, missing students and profile changes without modifying earlier choices', () => {
    const changed = work(2);
    changed.items[0].word = 'different';
    const prior = structuredClone(previous);
    expect(changedSelections(codes, previous, rows(changed))).toEqual(['BlueFox']);
    const replacement = analyze(group(), [changed, ...initial.filter((_,i)=>i !== 1)], now).rows;
    expect(changedSelections(codes, previous, replacement)).toEqual(['BlueFox']);
    expect(changedSelections(codes, previous, previous.slice(1))).toEqual(['BlueFox']);
    const revised = group();
    revised.students[1].profile.spacing = true;
    expect(changedSelections(codes, previous, analyze(revised, initial, now).rows)).toEqual(['Owl']);
    expect(previous).toEqual(prior);
  });
});

describe('Evidence behind a suggestion and trying different materials', () => {
  it('counts exact sets regardless of order, success or case, without assuming that incomplete names match', () => {
    const previous = work(3,1), latest = work(1,2);
    latest.items.reverse().forEach(i=>{i.word=i.word.toUpperCase();});
    const row = student([latest,previous]);
    expect(row.basis).toEqual({count:8,short:0,repeated:4,decision:'down'});
    expect(row.proposed).toEqual({focus:'blending',difficulty:'easy'});
    const changed = word=>{
      const copy = structuredClone(latest);
      copy.items[0].word = word;
      return student([copy,previous]).basis.repeated;
    };
    for (const word of ['different','','word-1',undefined]) expect(changed(word)).toBe(0);
    expect(student([work(1,4,5),work(2,4,4)]).basis.repeated).toBe(0);
    expect(student([work(1),work(2),work(3)]).basis.repeated).toBe(4);
  });
  it('uses only eligible days and the existing daily thresholds for its explanation', () => {
    const later = work(1,3,3);
    later.sessionId = 'later';
    later.start += 3000;
    const repeat = work(0,2,2);
    repeat.packetVersion = repeat.packetVersion.replace('-p','-t1-p');
    expect(student([later,work(1),work(2),repeat,{...work(3),integrity:'unchecked'}]).basis)
      .toEqual({count:7,short:0,repeated:0,decision:'more'});
    expect(student([work(1,2,2),work(2,8,8)]).basis)
      .toEqual({count:10,short:1,repeated:0,decision:'more'});
    expect(student([work(1,17,20),work(2,18,20)]).basis.decision).toBe('up');
    expect(student([work(1,16,20),work(2,20,20)]).basis.decision).toBe('steady');
    expect(student([work(1,0),work(2,4)]).basis.decision).toBe('steady');
    expect(student([work(1,4),work(1,0),work(2)]).basis.repeated).toBe(0);
  });
  it('starts one new list at the usual level, respecting supports, excluding recent items and keeping the original intact', () => {
    const cls = group(), source = ['hat','rat','CAT','fish','rat','sun'];
    const lesson = work(1), targeted = work(0,1,1);
    lesson.items.forEach((item,i)=>{ item.word = ['cat','hat','mat','bat'][i]; });
    targeted.items[0].word = 'sun';
    targeted.packetVersion = targeted.packetVersion.replace('-p','-t1-p');
    const row = student([lesson,targeted],cls);
    const before = JSON.stringify([cls,row,source]);
    const draft = differentList(cls,row,source);
    expect(draft.inputs).toEqual({words:'rat, fish'});
    expect(draft.fresh).toBe(true);
    expect(draft.roster.students).toEqual([{code:'BlueFox',profile:kit.resolve(cls,cls.students[0])}]);
    expect(JSON.stringify(draft)).not.toMatch(/Owl|decision|firstTry|sessionId|checkIn|basis|hat|cat|sun/);
    expect(JSON.stringify([cls,row,source])).toBe(before);
    expect(differentList(cls,row,['cat','hat']).inputs).toEqual({});
    expect(()=>differentList(cls,student([]),source)).toThrow();
    expect(()=>differentList(group('segmentation'),row,source)).toThrow();
  });
  it('recognizes equivalent fact notation while preserving operand order', () => {
    const cls = group('math_ccc','all'), a = work(2,4,4,'math_ccc','all'), b = work(1,4,4,'math_ccc','all');
    a.items.forEach((item,i)=>{item.word=['7 × 2','8 − 3','5 + 1','12 ÷ 2'][i];});
    b.items.forEach((item,i)=>{item.word=['7*2','8-3','5+1','12/2'][i];});
    const row = student([a,b],cls);
    expect(row.basis.repeated).toBe(4);
    expect(differentList(cls,row,['7 x 2','2 × 7','12/2','9 - 2','8 − 3']).inputs).toEqual({facts:'2 × 7, 9 - 2'});
  });
});

describe('Passage completions in progress review', () => {
  function reading(daysAgo) {
    const item = work(daysAgo,4,4,'read_along');
    for (const i of item.items) Object.assign(i,{practice:true,helpLevel:1});
    return item;
  }
  it('shows the latest reading date without grading, adding extra days or creating retry groups', () => {
    const cls = group('read_along'), recent = reading(1);
    const {rows:[row],week} = analyze(cls,[reading(2),recent,recent,reading(7),{...reading(7),learner:'Owl'}],now);
    expect(row.readings.map(e=>e.start)).toEqual([date(1),date(2),date(7)]);
    expect(row.readings[0]).toMatchObject({unscored:true,count:0,correct:0,first:[],words:[]});
    expect(row).toMatchObject({days:[],itemDays:[],proposed:null,otherCount:0,excluded:0});
    expect(week).toMatchObject({attention:[],practiced:['BlueFox'],personal:[],groups:[],
      readers:[{code:'BlueFox',date:Date.UTC(2026,11,11)}]});
    const next = apply(cls,[change(row,{focus:'isolation',difficulty:'medium'})],[recent],now).group;
    expect(next.students[0].checkIn.totals).toBeUndefined();
  });
  it('recognizes a different activity separately, and never calls unchecked or incomplete reading finished', () => {
    const {rows:[row],week} = analyze(group(),[reading(1)],now);
    expect(row.otherCount).toBe(1);
    expect(row.readings).toHaveLength(1);
    expect(week.practiced).toEqual([]);
    expect(week.readers.map(r=>r.code)).toEqual(['BlueFox']);
    const cls = group('read_along');
    for (const delta of [{integrity:'unchecked'},{packetVersion:'older'},{integrity:'changed'},{mode:'probe'}])
      expect(student([{...reading(1),...delta}],cls).readings).toEqual([]);
    for (const delta of [{attempted:false},{flag:'paused'},{flag:'time_up'},{activity:'isolation'},{part:'teaching'}]) {
      const result = reading(1);
      Object.assign(result.items[0],delta);
      expect(student([result],cls).readings).toEqual([]);
    }
    const trial = reading(1);
    trial.packetVersion = trial.packetVersion.replace('-p','-x1-p');
    expect(student([trial],cls).readings).toEqual([]);
    expect(student([trial,reading(1)],cls).readings).toEqual([]);
    expect(analyze(cls,[trial],now).week.readers).toEqual([]);
  });
});

describe('A trial is separate evidence for a teacher', () => {
  const trial = (n, right, focus = 'blending', level = 'easy') => {
    const item = work(n,right,4,focus,level);
    item.packetVersion = item.packetVersion.replace('-p','-x1-p');
    return item;
  };
  it('keeps a teacher decision across reopening without losing usual scores, retries or a later trial', () => {
    const cls = group(), sessions = [work(5,0),work(4,1),trial(3,4)];
    const choice = keep(student(sessions,cls));
    const {group:kept,file} = apply(cls,[choice],sessions,now);
    expect(file.changes).toEqual([]);
    expect(kept.students[0].profile).toEqual(cls.students[0].profile);
    expect(kept.students[0].kept).toEqual({focus:'blending',difficulty:'medium',through:date(3)});
    expect(cls.students[0].kept).toBeUndefined();
    kept.students[0].kept.notes = 'private';
    const json = JSON.stringify(kit.teacherFile(kept));
    expect(json).not.toMatch(/private|sessionId|firstTry|word-|answers|packetVersion/);
    const reopened = kit.parse(json), {rows:[row],week} = analyze(reopened,sessions,now);
    expect(row).toMatchObject({kept:true,trial:null,proposed:null});
    expect(keep(row)).toBeNull();
    expect(row.days).toHaveLength(2);
    expect(row.attempts).toHaveLength(3);
    expect(week.attention).toEqual([]);
    expect(week.personal[0].items).toContain('word-1');
    expect(student([...sessions,trial(2,1)],reopened).trial.latest.start).toBe(date(2));
    expect(student([...sessions,work(2,0)],reopened).proposed.difficulty).toBe('easy');
    expect(JSON.stringify(nextLesson(reopened,['BlueFox'],[row],{}))).not.toMatch(/kept|through/);
    expect(JSON.stringify(kit.plan(reopened))).not.toMatch(/kept|through/);
    expect(()=>apply(reopened,[choice],sessions,now)).toThrow();
    expect(()=>apply(cls,[choice],[...sessions,trial(1,4)],now)).toThrow();
    expect(()=>apply(cls,[{...choice,after:{focus:'blending',difficulty:'easy'}}],sessions,now)).toThrow();
  });
  it('keeps an existing follow-up active when reviewing only a trial', () => {
    const cls = group();
    const original = {before:{focus:'isolation',difficulty:'all'},after:{focus:'blending',difficulty:'medium'},
      since:date(5),totals:{count:8,right:2,days:2}};
    cls.students[0].checkIn = original;
    const sessions = [work(2,2),trial(1,4)], choice = keep(student(sessions,cls));
    const updated = apply(cls,[choice],sessions,now).group;
    expect(updated.students[0].checkIn).toEqual(original);
    const row = student(sessions,updated);
    expect(row.followUp).toMatchObject({status:'waiting',after:{days:1,count:4,right:2}});
    expect(keep(row).keepSince).toBe(date(5));
    expect(row.trial).toBeNull();
    expect(apply(updated,[keep(row)],sessions,now).group.students[0]).not.toHaveProperty('kept');
  });
  it('clears an ordinary suggestion only for reviewed work, with undo and protection against stale dates', () => {
    const edits = require('../packets_class_settings.js');
    const cls = group(), sessions = [work(5),work(4)];
    const choice = keep(student(sessions,cls));
    const kept = apply(cls,[choice],sessions,now).group;
    expect(student(sessions,kept).proposed).toBeNull();
    expect(analyze(kept,sessions,now).week.attention).toEqual([]);
    const extra = work(1);
    extra.packetVersion = extra.packetVersion.replace('-p','-t1-p');
    expect(student([...sessions,extra],kept).proposed).toBeNull();
    expect(student([...sessions,work(1)],kept).proposed.difficulty).toBe('stretch');
    expect(edits.compare(cls,kept).students[0].lines).toEqual(['Reviewed and kept current practice']);
    kept.defaults.difficulty = 'easy';
    expect(kit.teacherFile(kept).students[0].kept).toBeUndefined();
    kept.defaults.difficulty = 'medium';
    edits.restore(cls,kept,'BlueFox');
    expect(student(sessions,kept).proposed.difficulty).toBe('stretch');
    expect(keep(student([]))).toBeNull();
    kept.students[0].kept = {focus:'blending',difficulty:'medium',through:'bad'};
    expect(()=>kit.roster(kept)).toThrow();
  });
  it('compares only the previous regular lesson and the latest trial, including the actual words', () => {
    const prior = work(4,1), current = trial(2,3), later = work(1,4);
    const targeted = work(3,4);
    targeted.packetVersion = targeted.packetVersion.replace('-p','-t1-p');
    current.items[3].word = 'different';
    const { rows:[row],week } = analyze(group(),[trial(5,2),current,later,prior,targeted,current],now);
    expect(row.trial.latest.start).toBe(current.start);
    expect(row.trial.prior.start).toBe(prior.start);
    expect(row.trial.changed).toEqual(['word-1','word-2']);
    expect(row.trial.repeated).toEqual(['word-0','word-1','word-2']);
    expect(row.trial.retried).toEqual([]);
    expect(row.days.map(d=>d.start)).toEqual([later.start,prior.start]);
    expect(row.itemDays).toHaveLength(3);
    expect(week.attention).toEqual([{code:'BlueFox',reason:'Review the trial'}]);
    expect(row.proposed).toBeNull();
    expect(row.otherCount).toBe(0);
  });
  it('does not borrow names across activities or grade a completed reading trial', () => {
    const other = student([work(4,0),trial(1,4,'rhyming')]);
    expect(other.trial.sameActivity).toBe(false);
    expect(other.trial.repeated).toEqual([]);
    const passage = trial(1,4,'read_along');
    for (const item of passage.items) item.practice = true;
    const reading = student([work(4,0),passage]);
    expect(reading.trial.latest).toMatchObject({unscored:true,correct:0,count:0,words:[],first:[]});
    expect(reading.days).toHaveLength(1);
    expect(reading.trial.latest.trial.focus).toBe('read_along');
    passage.items[0].attempted = false;
    expect(student([passage]).trial).toBeNull();
  });
  it('starts the accepted trial from its material only when the teacher has not supplied new material', () => {
    const cls = group(), old = work(3,1), fact = trial(1,3,'math_ccc','medium');
    fact.items.forEach((item,i)=>{item.word = '2 + ' + (i+1);});
    const row = student([old,fact],cls);
    const after = apply(cls,[change(row,row.trial.latest.trial)],[old,fact],now).group;
    const prepare = (codes,materials={})=>nextLesson(after,codes,[row],materials).inputs;
    expect(prepare(['BlueFox'])).toEqual({facts:'2 + 4, 2 + 1, 2 + 2, 2 + 3'});
    expect(prepare(['BlueFox'],{facts:'8 - 4'})).toEqual({facts:'8 - 4'});
    after.students[1].profile.focus = 'math_ccc';
    expect(prepare(['BlueFox','Owl'])).toEqual({});
  });
  it('keeps even a same-level trial out of future decisions, shared practice and retry lists', () => {
    const trials = [trial(2,0,'blending','medium'),trial(1,0,'blending','medium')];
    const {rows:[row],week} = analyze(group(),trials,now);
    expect(row.trial.prior).toBeNull();
    expect(row.days).toEqual([]);
    expect(row.itemDays).toEqual([]);
    expect(row.proposed).toBeNull();
    expect(week.personal).toEqual([]);
    expect(week.groups).toEqual([]);
  });
  it('never compares conflicting, unchecked, expired or pre-decision trial returns', () => {
    const a = trial(4,3);
    for (const pair of [[a,work(4,3)], [work(4,3),a], [a,trial(4,3,'isolation')], [a,trial(4,2)]]) {
      expect(student(pair).trial).toBeNull();
      expect(student(pair).days).toEqual([]);
    }
    expect(student([{...a,integrity:'unchecked'},trial(31,3)]).trial).toBeNull();
    const updated = apply(group(),[change(student([]),{focus:'blending',difficulty:'easy'})],[a],date(2)).group;
    const row = student([a,trial(1,4)],updated);
    expect(row.attempts).toHaveLength(1);
    expect(row.followUp.after).toBeNull();
    expect(row.followUp.before).toBeNull();
    expect(row.trial.latest.start).toBe(date(1));
  });
});

describe('Following up a teacher decision', () => {
  const since = date(4);
  const before = [work(7,1), work(5,2)];
  const earlier = group();
  const revise = (focus = 'blending', difficulty = 'easy') => {
    const row = analyze(earlier, before, since).rows[0];
    return apply(earlier, [change(row,{focus,difficulty})], before, since);
  };
  const after = [work(2,3,4,'blending','easy'), work(1,4,4,'blending','easy')];
  it('separates the latest approved practice from earlier results and restores optional totals from a teacher file', () => {
    const {group: current, file} = revise();
    const expected = {status:'ready', before:{days:2,count:8,right:3}, after:{days:2,count:8,right:7}};
    expect(student(after, current).followUp).toMatchObject(expected);
    expect(student(after.slice(0,1), current).followUp.status).toBe('waiting');
    const minimal = kit.teacherFile(current);
    expect(minimal.students[0].checkIn.totals).toBeUndefined();
    expect(student(after, minimal).followUp.before).toBeNull();
    expect(student([...before, ...after], minimal).followUp).toMatchObject(expected);
    const json = JSON.stringify(kit.teacherFile(current,true));
    expect(student(after, kit.parse(json)).followUp).toMatchObject(expected);
    expect(json).not.toMatch(/word-|lesson-|sessionId|firstTry|items/);
    expect(JSON.stringify(file)).not.toMatch(/checkIn|totals|since|language|spacing/);
    expect(kit.plan(current)[0].profile).not.toHaveProperty('checkIn');
    expect(earlier).toEqual(group());
  });
  it('excludes an old attempt at the new level, a lesson started before the change, and unchecked copies', () => {
    const current = revise().group;
    const workBefore = work(6,4,4,'blending','easy');
    const straddles = {...after[0], startedLocal: new Date(since - 1).toISOString()};
    const row = student([workBefore, straddles, {...after[1],integrity:'unchecked'}],current);
    expect(row.days).toHaveLength(0);
    expect(row.proposed).toBeNull();
    expect(row.followUp.status).toBe('waiting');
  });
  it('checks for missing practice a week later and leaves unscored reading to observation', () => {
    const current = revise().group;
    const due = analyze(current, [], date(-3));
    expect(due.rows[0].followUp.status).toBe('due');
    expect(due.week.attention.map(r=>r.code)).toEqual(['BlueFox']);
    expect(due.rows[0].proposed).toBeNull();
    expect(student([],revise('read_along').group).followUp.status).toBe('observation');
    const different = revise('isolation').group;
    expect(student([...after, work(3,4,4,'isolation','easy')], different).days).toHaveLength(1);
  });
  it('allows a teacher to keep practice, closes only this review and waits for new evidence', () => {
    const current = revise().group;
    const same = {focus:'blending', difficulty:'easy'};
    const keep = {code:'BlueFox',before:same,after:same,keepSince:since};
    const kept = apply(current,[keep],after,now);
    expect(kept.file.changes).toEqual([]);
    expect(kept.group.students[0].profile).toEqual(current.students[0].profile);
    expect(kept.group.students[0].checkIn.totals).toBeUndefined();
    expect(student(after,kept.group).followUp).toBeUndefined();
    expect(student(after,kept.group).days).toHaveLength(0);
    expect(()=>apply(kept.group,[keep],[],now)).toThrow();
    expect(()=>apply(current,[{...keep,keepSince:since-1}],[],now)).toThrow();
    const fresh = [-1,-2].map(i=>work(i,4,4,'blending','easy'));
    expect(analyze(kept.group,[...after,...fresh],date(-3)).rows[0].proposed.difficulty).toBe('medium');
  });
  it('ignores a stale activity and rejects malformed teacher totals while stripping extra fields', () => {
    const current = revise().group;
    const first = current.students[0];
    first.checkIn.totals.notes = 'private';
    first.checkIn.before.answers = ['secret'];
    expect(JSON.stringify(kit.teacherFile(current,true))).not.toMatch(/private|secret/);
    first.checkIn.totals.right = 9;
    expect(()=>kit.roster(current)).toThrow();
    first.profile.focus = 'rhyming';
    expect(kit.roster(current).students[0].checkIn).toBeUndefined();
  });
  it('keeps the most recent baseline when a student returns to a prior setting', () => {
    const current = revise().group;
    const roundTrip = apply(current, [change(student(after,current),{focus:'blending',difficulty:'medium'})],after,now).group;
    const row = student([...before,...after],kit.teacherFile(roundTrip));
    expect(row.days).toHaveLength(0);
    expect(row.followUp.before).toEqual({days:2,count:8,right:7});
    expect(roundTrip.students[0].checkIn.previous).toBe(since);
  });
  it('uses shared retried items from the last seven days, preserves supports and excludes private metadata from drafts', () => {
    const cls = group();
    cls.students.push({code:'Birch',profile:{focus:'isolation'}});
    const owl = { ...work(6,2), learner:'Owl' };
    const birch = { ...work(2,2,4,'isolation'), learner:'Birch' };
    const fox = work(1,1);
    const week = analyze(cls,[fox,owl,birch],now).week;
    expect(week.practiced).toHaveLength(3);
    expect(week.groups).toEqual([{focus:'blending',codes:['BlueFox','Owl'],items:['word-2','word-3']}]);
    const draft = practiceGroup(cls,week.groups[0],['BlueFox']);
    expect(draft.students).toHaveLength(1);
    expect(draft.students[0].profile).toMatchObject({language:'es',contrast:true,spacing:true,count:8});
    expect(()=>practiceGroup(cls,week.groups[0],['Birch'])).toThrow();
    expect(()=>practiceGroup(cls,week.groups[0],[])).toThrow();
    expect(()=>practiceGroup(cls,week.groups[0],['Owl','Owl'])).toThrow();
    for (const other of [{...owl,start:date(7)}, {...owl, integrity:'unchecked'}, {...owl,packetVersion:'old'}]) {
      expect(analyze(cls,[fox,other,birch],now).week.groups).toEqual([]);
    }
  });
});

describe('Individual practice for the week', () => {
  it('uses a later targeted result for that item without replacing the regular lesson or setting a level', () => {
    const targeted = (day, correct, count) => {
      const r = work(day,correct,count);
      return {...r, sessionId:'retry' + day, packetVersion:r.packetVersion.replace('-p','-t1-p'), start:r.start+2000};
    };
    const days = [work(0,0),work(1,0),targeted(0,1,1)];
    const {rows:[fox],week} = analyze(group(),days,now);
    expect(fox.days.map(d=>d.count)).toEqual([4,4]);
    expect(fox.proposed.difficulty).toBe('easy');
    expect(week.personal[0].items).toEqual(['word-1','word-2','word-3']);
    expect(practiceItems(fox.itemDays,'blending').recovered).toEqual(['word-0']);
    const only = student([targeted(0,4,4),targeted(1,4,4)]);
    expect(only.itemDays).toHaveLength(2);
    expect(only.days).toHaveLength(0);
    expect(only.proposed).toBeNull();
    const conflict = student([days[0],{...targeted(0,0,4),sessionId:days[0].sessionId}]);
    expect(conflict.days).toEqual([]);
    expect(conflict.itemDays).toEqual([]);
  });
  it('retires recovered items and prioritizes recent repeated retries without changing the historical evidence', () => {
    const days = [{words:['bus','hat','Mat','cat'],first:['dish']},
      {words:['mat','hat','dish'], first:['cat']}, {words:['cat','fish','dish','hat'],first:[]}];
    const current = practiceItems(days, 'isolation');
    expect(current.items).toEqual(['hat','Mat','bus','cat','fish']);
    expect(current.recovered).toEqual(['dish']);
    expect(days[1].words).toContain('dish');
    expect(practiceItems([{words:['2 + 3'],first:['7 − 2','3 × 4']},
      {words:['7 - 2','3*4','2+3'],first:[]}],'math_ccc')).toEqual({items:['2 + 3'],choices:[], recovered:['7 − 2','3 × 4']});
  });
  it('drops an old miss from both group and individual drafts, even when a new score supports a change', () => {
    const stale = work(2,3);
    const week = analyze(group(),[work(0),stale,{...stale,learner:'Owl'}],now).week;
    expect(week.groups).toEqual([]);
    expect(week.personal).toEqual([{code:'Owl',focus:'blending',items:['word-3'],choices:[]}]);
    for (const session of [work(7,1), work(1,2,4,'blending','easy'), {...work(0,2),integrity:'unchecked'}])
      expect(analyze(group(),[session],now).week.personal).toEqual([]);
    expect(analyze(group(),[work(1,1),work(1,2)],now).week.personal).toEqual([]);
  });
  it('brings only selected practice and personal vocabulary choices across the handoff', () => {
    const cls = group('vocab_meaning');
    const scored = work(1,3,4,'vocab_meaning');
    const items = analyze(cls, [scored],now).week.personal;
    expect(items[0]).toMatchObject({code:'BlueFox',items:['word-3'],choices:['word-0','word-1','word-2']});
    const draft = personalDraft(cls,[{...items[0],answers:['private']}]);
    expect(draft.personal).toEqual(items);
    expect(draft.roster.students[0].profile).toMatchObject({language:'es',spacing:true,count:8});
    expect(JSON.stringify(draft)).not.toMatch(/private|answers|Owl|checkIn|firstTry|sessionId|packetVersion/);
    for(const wrong of [[],[...items,...items],[{...items[0],code:'Missing'}],[{...items[0],focus:'isolation'}],
      [{...items[0],items:['sun, hat']}],[{...items[0],items:Array(41).fill('fox')}],[{...items[0],choices:['fox','fish','sun','hat']}]])
      expect(()=>personalDraft(cls,wrong)).toThrow();
  });
  it('prepares a weekly class lesson from only shared inputs and the students who retried items', () => {
    const cls = group();
    const lists = analyze(cls,[work(1,3,4)],now).week.personal;
    const copy = structuredClone(cls);
    const draft = mixedDraft(cls,lists,{words:'fish, sun',facts:'1 + 2',passage:'Private',lang:'en'});
    expect(draft.inputs).toEqual({words:'fish, sun'});
    expect(draft.mixed).toBe(true);
    expect(draft.personal).toEqual([{code:'BlueFox',focus:'blending',items:['word-3'],choices:[]}]);
    expect(draft.roster.students.map(s=>s.code)).toEqual(['BlueFox','Owl']);
    expect(draft.roster.students[0].profile).toMatchObject({spacing:true,contrast:true,language:'es',count:8});
    expect(draft.roster.students[1].profile).toMatchObject({contrast:true,language:'en',count:8});
    expect(mixedDraft(cls,lists,{}).inputs).toEqual({});
    expect(cls).toEqual(copy);
    expect(JSON.stringify(draft)).not.toMatch(/checkIn|firstTry|sessionId|lesson-1|packetVersion|correct|answers/);
    for (const bad of [[],[...lists,...lists],[...lists,{...lists[0],code:'Owl'}],[{...lists[0],focus:'math_ccc'}]])
      expect(()=>mixedDraft(cls,bad,{})).toThrow();
  });
  it('keeps regular practice separate from retries with the same settings and items', () => {
    const cls = kit.parse('BlueFox\nOwl\nBirch');
    const list = {type:'words',value:'hat, ball',count:2};
    const plans = kit.plan(cls,null,null,new Map([['BlueFox',{...list,targeted:true}],['Owl',list],['Birch',list]]));
    expect(plans.map(v=>v.codes)).toEqual([['BlueFox'],['Owl','Birch']]);
    expect(plans[0].targeted).toBe(true);
    expect(plans[1].targeted).toBeUndefined();
    expect(plans[0].input).toEqual(plans[1].input);
    expect(plans[0].profile).toEqual(plans[1].profile);
  });
  it('keeps distinct lists apart for students with the same settings and never assigns distractors', () => {
    const cls = kit.roster({kind:kit.kind, version:1, defaults:{focus:'vocab_meaning',count:8},
      students:['Fox','Owl','Birch'].map(code=>({code}))});
    const list = {type:'words',value:'cat, dog, sun, hat',count:1};
    const map = new Map([['Fox',list],['Owl',{...list,value:'sun, log, run, ten'}],['Birch',{...list}]]);
    const plans = kit.plan(cls,null,map);
    expect(plans.map(p=>p.codes)).toEqual([['Fox','Birch'],['Owl']]);
    expect(plans[0].input).toEqual({words:list.value});
    expect(plans[0].profile.count).toBe(1);
    expect(plans[1].input.words).not.toMatch(/cat/);
    expect(cls.defaults.count).toBe(8);
    map.delete('Fox');
    expect(()=>kit.plan(cls,null,map)).toThrow(/Fox/);
    map.set('Fox',{...list,type:'facts'});
    expect(()=>kit.plan(cls,null,map)).toThrow(/Fox/);
  });
});

describe('Preparing practice after a review', () => {
  it('tries a new level or activity without replacing the baseline, supports or follow-up', () => {
    const cls = group();
    cls.students[0].checkIn = { since:date(4), before:{focus:'blending',difficulty:'easy'},
      after:{focus:'blending',difficulty:'medium'}, totals:{days:2,count:8,right:8} };
    const original = JSON.stringify(cls), rows = analyze(cls, [work(1), work(2)], now).rows;
    const changes = [change(rows[0],rows[0].proposed),change(rows[1],{focus:'math_ccc',difficulty:'medium'})];
    const draft = nextLesson(cls, ['Owl','BlueFox'], rows, {facts:'7 - 3',passage:'Unused'}, changes);
    expect(draft.inputs).toEqual({facts:'7 - 3', words:'word-0, word-1, word-2, word-3'});
    const plan = draftPlan(draft.roster, draft.trial);
    expect(plan.overrides.get('Owl')).toEqual({focus:'math_ccc'});
    expect(plan.overrides.get('BlueFox')).toEqual({difficulty:'stretch'});
    expect(plan.students[1].profile).toMatchObject({focus:'blending',difficulty:'stretch',spacing:true,language:'es',contrast:true});
    expect(draft.roster.students[1].profile.difficulty).toBe('medium');
    expect(draft.roster.students[0].profile.focus).toBe('blending');
    expect(JSON.stringify(draft)).not.toMatch(/checkIn|totals|sessionId|firstTry|Unused/);
    expect(JSON.stringify(cls)).toBe(original);
  });
  it('rejects incomplete, stale, repeated or mismatched changes before trying them', () => {
    const cls = group(), rows = analyze(cls, [], now).rows;
    const a = change(rows[0], {focus:'math_ccc',difficulty:'all'});
    const b = change(rows[1], {focus:'blending', difficulty:'easy'});
    for (const trial of [null, [], [a], [a,a], [b,{...a,code:'Another'}],
      [b,{...a,before:{...a.before,difficulty:'easy'}}], [a,{...b,after:{...b.after,language:'fr'}}]])
      expect(()=>draftPlan(cls,trial)).toThrow();
    const draft = nextLesson(cls,['BlueFox'],rows,{words:'do not copy'},[a]);
    expect(draft.inputs).toEqual({});
    expect(JSON.stringify(draft)).not.toMatch(/Owl|do not copy/);
  });
  it('reuses only items shared by the selected students and leaves the teacher history behind', () => {
    const cls = group();
    const owl = { ...work(0,2), learner:'Owl' };
    owl.items[3].word = 'different';
    const rows = analyze(cls,[work(0,1),owl],now).rows;
    const updated = apply(cls, rows.map(r=>change(r,{focus:'isolation',difficulty:'easy'})),[work(0,1),owl],now).group;
    const result = nextLesson(updated,['BlueFox','Owl'], rows, {});
    expect(result.inputs.words.split(', ').sort()).toEqual(['word-0','word-1','word-2']);
    expect(JSON.stringify(result)).not.toMatch(/checkIn|totals|sessionId|word-3|different|firstTry/);
    expect(result.roster.students[0].profile).toMatchObject({focus:'isolation',language:'es',difficulty:'easy',spacing:true});
    expect(nextLesson(updated,['Owl'],rows,{}).inputs.words).toContain('different');
    expect(nextLesson(updated,['Owl'],rows,{words:'sun, fun',passage:'other'}).inputs).toEqual({words:'sun, fun'});
    expect(()=>nextLesson(updated,['Other'],rows,{})).toThrow();
  });
  it('uses the appropriate inputs for mixed practice and never guesses a passage or math from a literacy score', () => {
    const cls = group(), rows = analyze(cls,[work(0)],now).rows;
    const next = apply(cls,[change(rows[0],{focus:'math_ccc',difficulty:'medium'}),
      change(rows[1],{focus:'read_along',difficulty:'medium'})],[],now).group;
    expect(nextLesson(next,['BlueFox','Owl'],rows,{}).inputs).toEqual({});
    expect(nextLesson(next,['BlueFox','Owl'],rows,{facts:'1 + 4',passage:'Un libro.',lang:'es',words:'cat'}).inputs)
      .toEqual({facts:'1 + 4', passage:'Un libro.',lang:'es'});
  });
});

describe('Teacher review of recent class practice', () => {
  it('requires two distinct days and chooses the latest qualifying result on each of the last three practice days', () => {
    const same = { ...work(1, 0), sessionId: 'later', start: date(1) + 5000 };
    expect(student([work(1), same]).proposed).toBeNull();
    const row = student([work(1), work(2), work(3), work(4), same]);
    expect(row.days.map(d => d.correct)).toEqual([0,4,4]);
    expect(row.decision).toBe('steady');
    expect(row.proposed).toBeNull();
  });
  it('requires at least three per day and eight total, and consistent first tries on every day', () => {
    for (const pair of [[work(0,2,2), work(1,10,10)], [work(0,3,3),work(1)], [work(1,16,20),work(2,20,20)],
      [work(0,3), work(1,0)], [work(0), work(1,2)]]) expect(student(pair).proposed).toBeNull();
    expect(student([work(0, 17,20),work(1)]).proposed).toEqual({focus:'blending',difficulty:'stretch'});
    const support = student([work(0, 2),work(1, 1)]);
    expect(support.proposed).toEqual({focus:'blending',difficulty:'easy'});
    expect(support.days[0]).toMatchObject({first:['word-0','word-1'],words:['word-2','word-3']});
  });
  it('skips old, future, wrong student, unscored, probe, partial, tampered and mixed-skill work', () => {
    const sessions = [work(0),work(30),work(-1),work(2,4,4,'rhyming')];
    for (const overrides of [{mode:'probe'}, {integrity:'changed'}, {dateFromFile:true}, {qrShort:1}, {learner:'Owl-2'},
      {finishedLocal:''}, {sessionId:''}, {start:NaN}]) sessions.push({...work(1),...overrides});
    for (const overrides of [{modeledFirst:true}, {helpLevel:1}, {flag:'paused'}, {flag:'time_up'},
      {attempted:false}, {activity:'math_ccc'}]) {
      const x = work(2);
      Object.assign(x.items[0], overrides);
      sessions.push(x);
    }
    const row = student(sessions);
    expect(row.days).toHaveLength(1);
    expect(row.proposed).toBeNull();
    expect(student([work(0),work(29)]).decision).toBe('up');
  });
  it('sets aside other levels and older, bundled or unchecked files while keeping words for teacher review', () => {
    const row = student([work(0), work(1,4,4,'blending','easy'), {...work(2),packetVersion:'old'},
      {...work(3), integrity:'unchecked'}, {...work(4), integrity:'absent'}]);
    expect(row.attempts).toHaveLength(5);
    expect(row.excluded).toBe(4);
    expect(row.otherCount).toBe(1);
    expect(row.attempts.find(a=>a.other).other).toEqual({focus:'blending',difficulty:'easy'});
    expect(row.proposed).toBeNull();
  });
  it('recognizes other practice without counting it toward a suggestion, weekly group or follow-up', () => {
    const a = work(0,0,4,'isolation','guided'), b = work(1,0,4,'isolation','guided');
    const {rows,week} = analyze(group(),[a,b,{...a,learner:'Owl'},work(2,4)],now);
    expect(rows[0].otherCount).toBe(2);
    expect(rows[0].attempts[0].other).toEqual({focus:'isolation',difficulty:'guided'});
    expect(rows[0].days.map(d=>d.correct)).toEqual([4]);
    expect(rows[0].proposed).toBeNull();
    expect(week.practiced).toEqual(['BlueFox']);
    expect(week.groups).toEqual([]);
    expect(student([a,a]).otherCount).toBe(1);
    expect(student([{...a,integrity:'unchecked'},{...b,packetVersion:'unknown'}]).otherCount).toBe(0);
    const active = apply(group(),[change(rows[0],{focus:'blending', difficulty:'easy'})],[],date(3)).group;
    expect(student([a,b],active).followUp.after).toBeNull();
  });
  it('excludes conflicting activity or level copies of the same practice from both paths', () => {
    const original = work(0), other = work(0,4,4,'blending','stretch'), different = work(0,4,4,'rhyming');
    for (const copies of [[original,other],[other,original],[different,other]]) {
      const row = student(copies);
      expect(row.days).toHaveLength(0);
      expect(row.otherCount).toBe(0);
      expect(row.attempts[0].conflict).toBe(true);
    }
  });
  it('ignores added teaching and transfer items, including their unscored words', () => {
    const s = work(0);
    for (const more of [{practice:true}, {part:'teaching'}, {part:'transfer'}, {part:'posttest',transferType:'near'}])
      s.items.push({ ...more, activity:'blending', word:'extra', firstTry:false, attempted:true });
    expect(student([s,work(1)]).days[0]).toMatchObject({count:4,correct:4,words:[]});
  });
  it('de-duplicates formats and excludes conflicting copies of one session', () => {
    const a = work(1), old = {...a,integrity:'unchecked'};
    expect(student([a,old,a]).attempts).toHaveLength(1);
    expect(student([old,a,work(0)]).decision).toBe('up');
    const conflict = student([a, work(1,0),work(0)]);
    expect(conflict.days).toHaveLength(1);
    expect(conflict.proposed).toBeNull();
  });
  it.each([
    ['blending','all',4,'segmentation','all'], ['segmentation','guided',1,'blending','guided'],
    ['rhyming','medium',4,'rhyming','all'], ['vocab_meaning','easy',1,'vocab_meaning','guided'],
    ['math_ccc','guided',4,'math_ccc','all'], ['syllable_counting','medium',4,'rhyming','medium']
  ])('offers an adjacent level or related activity for %s at %s', (focus,level,n,next,tier) => {
    const row = student([0,1].map(i=>work(i,n,4,focus,level)),group(focus,level));
    expect(row.proposed).toEqual({focus:next,difficulty:tier});
  });
  it('avoids unsupported advice at a boundary and never scores reading passages', () => {
    for (const focus of ['read_along', 'math_ccc', 'vocab_meaning']) {
      const row = student([0,1].map(i=>work(i,4,4,focus,'all')),group(focus,'all'));
      expect(row.proposed).toBeNull();
    }
  });
  it('does not mutate a class, preserves inherited and personal supports, and exports only approved settings', () => {
    const cls = group();
    const row = student([work(0),work(1)],cls);
    const manual = { focus:'rhyming', difficulty:'medium', language:'en', contrast:false };
    const c = change(row, manual);
    const next = apply(cls,[c]);
    expect(cls).toEqual(group());
    expect(next.group.students[0].profile).toEqual({language:'es',spacing:true,focus:'rhyming'});
    expect(next.group.students[1]).toEqual(cls.students[1]);
    expect(next.group.defaults).toEqual(cls.defaults);
    expect(next.file).toEqual({kind:'alloflow-packets-changes',version:1,changes:[{
      code:'BlueFox', before:{focus:'blending',difficulty:'medium'}, after:{focus:'rhyming',difficulty:'medium'}
    }]});
    expect(change(row,row.profile)).toBeNull();
  });
  it('refuses stale settings, duplicate codes, unrecognized fields and invalid proposals atomically', () => {
    const cls = group(), row = student([work(0),work(1)],cls), c = change(row,row.proposed);
    const owl = {...c,code:'Owl'};
    for (const invalid of [[],[c,c],[c,{...owl, code:'Fox'}],[c,{...owl,before:c.after}],
      [c,{...owl,after:{...c.after, contrast:true}}],[c,{...owl,after:{focus:'unknown',difficulty:'all'}}]]) {
      expect(()=> apply(cls,invalid)).toThrow();
      expect(cls).toEqual(group());
    }
  });
  it('groups equivalent versions without discarding the original preferences', () => {
    const cls = group('math_ccc');
    cls.students[0].profile = {difficulty:'guided'};
    expect(kit.plan(cls)).toHaveLength(1);
    expect(kit.plan(cls,{focus:'segmentation'})).toHaveLength(2);
    cls.students[0].profile.count = 2;
    expect(kit.plan(cls,{focus:'read_along'})).toHaveLength(1);
    expect(cls.students[0].profile).toEqual({difficulty:'guided',count:2});
  });
});
