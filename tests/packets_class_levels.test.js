import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { createHash } from 'node:crypto';

// Real word lists, recordings, adapters and generators. Only browser audio
// conversion is stubbed so this test can run without a device or a network.
const require = createRequire(import.meta.url);
const read = x => readFileSync(x, 'utf8');
const { dictionary, core, loader, wordlist, builder } = require('../dev-tools/make_word_sounds_packet.cjs').loadParts();
const levels = require('../packets_class_levels.js'), kit = require('../packets_class.js');
const bank = require('../packets_vocab_bank_en.js');
bank.shards.forEach((s,i) => bank.add(JSON.parse(read(s.url)),i+1));
const w = {
  AlloPacketClass: kit, AlloPacketClassLevels: levels,
  AlloPacketZip: require('../packets_zip.js'),
  AlloWordSoundsTakeHome: { ...loader, portableAudio: async item => {
    item.audio.clip = 'data:audio/wav;base64,' + Buffer.concat([Buffer.from('RIFF0000WAVE'), Buffer.from(item.audio.clip.slice(-48))]).toString('base64');
    return { converted: 1 };
  }},
  AlloPacketAudioKit: { getMp3: async () => {}, wavUriToMp3Uri: uri => 'data:audio/mpeg;base64,' + Buffer.from(uri.slice(-48)).toString('base64') },
  AlloPacketBuilder: builder, AlloModules: { WordSoundsPhonemes: dictionary, WordSoundsWordlist: wordlist },
  createWordSoundsCore: () => core, AlloVocabMedia: { clips: async () => ({}) },
  AlloPacketStationBilingual: require('../packets_station_bilingual.js'),
  AlloPacketVocab: require('../packet_vocab_builder.js'), AlloVocabBank: { ...bank, ensureForWords: async () => {} },
  AlloPacketMathPractice: require('../packet_math_practice_builder.js'),
  AlloPacketClassRecordings: require('../packets_class_recordings.js'),
  AlloPacketReadAlong: require('../packet_read_along_builder.js')
};
new Function('window','fetch',read('packets_class_build.js'))(w, async path => ({ok:true,json:() => JSON.parse(read(path))}));
const input = { words:'cat sun map dog fish hat bat run', facts:'2 + 3, 6 - 4', passage:'A cat sat. The sun is hot.', lang:'en' };
const make = (focus,difficulty) => w.AlloPacketClassBuild.make({...kit.defaults,focus,difficulty,count:6,language:'es',largeText:true},input);

const order = ['guided', 'easy', 'medium', 'stretch', 'all'];
describe('Class directions', () => {
  it('sends just the selected task and the appropriate hand-in steps in each roster language', () => {
    const bundle = w.AlloPacketStationBilingual.bilingualBundle;
    for (const language of Object.keys(kit.language).filter(l => l !== 'en')) {
      for (const focus of Object.keys(kit.focus)) {
        const online = bundle([language], null, [focus], 'link').packs[language];
        const offline = bundle([language], null, [focus], 'file').packs[language];
        expect(Object.keys(online.directions)).toEqual([focus]);
        expect(offline.directions).toEqual(online.directions);
        expect(online.directions[focus].trim().length).toBeGreaterThan(2);
        expect(Object.keys(offline.classNotes)).toEqual(focus === 'vocab_meaning' ? ['file','hint','example'] : ['file']);
        for (const key of ['file','auto_intro','auto_closed','auto_unavailable','received','wait','retry']) {
          expect(online.classNotes[key].trim().length).toBeGreaterThan(2);
        }
        expect(online.classNotes.wait).not.toBe(online.classNotes.received);
        expect(bundle([language], null, [focus]).packs[language].classNotes).toBeUndefined();
      }
    }
  });
});
describe('Class downloads', () => {
  const { downloads, archive } = w.AlloPacketClassBuild;
  it('uses encoded bytes, keeps numbering across versions and never splits a single file', () => {
    const first = {codes:['A','B','C'],ready:{html:'漢'.repeat(1000)}};
    const second = {codes:['D','E'],ready:{html:'x'.repeat(9000)}};
    const plan = downloads([first,second],8048);
    expect(plan.parts.map(part=>part.bytes)).toEqual([8048,4024,10024,10024]);
    expect(plan.bytes).toBe(3 * 4024 + 2 * 10024);
    expect(plan.parts.flatMap(part=>part.rows)).toEqual(plan.rows);
    expect(plan.rows.map(row=>row.name)).toEqual(['01-A.html','02-B.html','03-C.html','04-D.html','05-E.html']);
    expect(downloads([])).toEqual({rows:[],parts:[],bytes:0});
  });
  it('offers smaller ZIPs beyond the normal 20 MB budget without duplicating materials', () => {
    const version = {codes:Array.from({length:40},(_,i)=>'Pine'+i),ready:{html:'a'.repeat(500000)}};
    const plan = downloads([version]);
    expect(plan.parts.map(p=>p.rows.length)).toEqual([39,1]);
    expect(plan.rows.every(row=>row.variant === version)).toBe(true);
  });
  it('estimates a real ZIP with international code names and checks the download progress', async () => {
    const ready = await make('math_ccc','all');
    const {rows,parts,bytes} = downloads([{ready,codes:['Mañana','Φως']}]);
    expect(parts.length).toBe(1);
    const zip = await archive(rows);
    expect(zip.type).toBe('application/zip');
    expect(zip.size).toBeLessThanOrEqual(bytes);
    expect(bytes - zip.size).toBeLessThan(2200);
    const seen = [];
    const second = await archive([{...rows[0],size:4000000},rows[1]],(done,total)=>seen.push([done,total]));
    expect(seen).toEqual([[1,2]]);
    expect(second.size).toEqual(zip.size);
  });
});
describe('Home language directions for a class passage', () => {
  const bridge = w.AlloPacketStationBilingual;
  it.each(Object.keys(kit.language).filter(code => code !== 'en'))('keeps reading separate from scored questions in %s', code => {
    // 2026-12-12 (fa4ff5a8f9): the class page gained uk, ru, hi, bn, ur, ne, ko and tl. Their packs are the
    // Word Sounds text packs, not LANGUAGES entries, and getLanguagePack() is the module's own lookup for both.
    const source = () => bridge.getLanguagePack(code).strings.intro;
    const before = source();
    const pack = (...activities) => bridge.bilingualBundle([code], null, activities).packs[code];
    const reading = pack('read_along');
    expect(reading.directions.read_along.length).toBeGreaterThan(8);
    expect(reading.strings.intro).toBe(reading.directions.read_along);
    const mixed = pack('blending', 'read_along');
    expect(mixed.strings.intro).toBe(before);
    expect(mixed.directions.read_along).toBe(reading.directions.read_along);
    expect(mixed.directions.blending).toBe(pack('blending').directions.blending);
    expect(pack('blending').directions).not.toHaveProperty('read_along');
    expect(source()).toBe(before);
  });
});
const sha = text => createHash('sha256').update(text).digest('hex');
const specs = [
  ['isolation', order, [2,3,4,5,6]],
  ['blending', order, [2,3,4,5,6]],
  ['segmentation', order, [0,1,2,3,5]],
  ['rhyming', ['guided','easy','medium','all'], [2,3,4,5]],
  ['missing_letter', ['guided','easy','medium'], [2,3,4]],
  ['vocab_meaning', ['guided','easy','medium'], [2,3,4]]
];
function verify(made, id, tier) {
  const { lesson, html } = made;
  expect(lesson.blocks.map(block => block.activity)).toEqual([id]);
  expect(lesson.revision.length).toBeLessThanOrEqual(40);
  expect(lesson.revision.endsWith('-p' + sha(id + '|' + tier).slice(0, 8))).toBe(true);
  expect(lesson.mode).toBe('practice');
  expect(lesson.homeLanguages).toEqual(['es']);
  expect(lesson.defaultTools).toEqual(kit.tools({ ...kit.defaults, largeText: true }));
  const embedded = JSON.parse(/var lesson=(.*);\nvar labels=/.exec(html)[1]);
  expect(embedded.revision).toBe(lesson.revision);
  // The shared player serializer omits the duplicate phonemes alias of sounds.
  expect(lesson.blocks).toMatchObject(embedded.blocks);
  return embedded.blocks[0].items;
}

describe('One recording for a class passage', () => {
  const bridge = w.AlloPacketClassRecordings, readAlong = w.AlloPacketReadAlong;
  const { readParts } = require('../packets_verify_core.js');
  const a = 'El sol.', b = 'Mi gato.', text = a + ' ' + b + ' ' + a;
  const tone = 'data:audio/wav;base64,' + Buffer.from('RIFF0000WAVE').toString('base64');
  const language = { ...kit.language, de: 'German' };
  const data = { text, lang: 'es', clips: { [a]: tone, [b]: tone }, clipSources: { [b]: 'teacher' },
    timings: { [a]: [450,1000] }, voice:'piper_es' };
  const profile = { ...kit.defaults, focus: 'read_along', language:'fr', spacing:true };
  const build = (recording, passage = text, lang = 'es') =>
    w.AlloPacketClassBuild.make(profile, { recording, passage, lang }, 'new-class-lesson');
  it('imports just the reading material, preserves aligned words and produces equivalent audio on links', async () => {
    const made = readAlong.lessonFromReadAlong({ ...data, loader, title:'PrivateTitle', studentMic:true,
      questions:[{prompt:'PrivateQuestion', answer:'PrivateAnswer'}] });
    const file = readAlong.buildReadAlongPacket({ made, loader, learner:'PreviousLearner' });
    const original = readParts(file.html);
    original.lesson.submit = { url:'PrivateAddress' };
    original.lesson.audio.unused = 'data:audio/wav;base64,SGVsbG8=';
    const source = bridge.fromFile(original,language);
    expect(source).toMatchObject(data);
    expect(Object.keys(source).sort()).toEqual(['clipSources','clips','lang','text','timings','voice']);
    const result = await build(source);
    expect(result.notes).toEqual([]);
    expect(result.sample).toContain('Teacher voice and Piper · 3 of 3 recorded');
    const offline = readParts(result.html);
    expect(offline.lesson).toMatchObject({lessonId:'new-class-lesson',language:'es',audio:{s1:tone,s2:tone}});
    expect(offline.lesson.blocks[0].items[0].lines[0].timings).toEqual([450,1000]);
    expect(offline.lesson.studentMic).toBeFalsy();
    expect(offline.lesson.classReading).toBeUndefined();
    expect(result.lesson.homeLanguages).toEqual(['fr']);
    expect(result.lesson.defaultTools).toEqual(kit.tools(profile));
    expect(JSON.stringify(result)).not.toMatch(/PrivateTitle|PrivateAddress|PrivateQuestion|PreviousLearner|SGVsbG8=/);
    const linked = bridge.forPlayer(JSON.parse(JSON.stringify(result.lesson)));
    expect(linked).toMatchObject({recorded:3, teacherRecorded:1, computerRecorded:2, teacherClips:['s2'], voice:'piper_es'});
    expect(linked.lesson.classReading).toBeUndefined();
    const playback = readAlong.buildReadAlongPacket({ loader, made: linked,
      homeLanguages: linked.lesson.homeLanguages, stationBilingual: w.AlloPacketStationBilingual });
    expect(playback.manifest.speech).toEqual(offline.manifest.speech);
    expect(playback.manifest.readAlong).toEqual(offline.manifest.readAlong);
  });
  it('never uses a previous sentence or voice after a change of text or language', async () => {
    const source = bridge.clean(data,language);
    const changed = await build(source, b + ' Un cambio.');
    expect(changed.lesson.audio).toEqual({s1:tone});
    expect(changed.lesson.classReading).toEqual({voice:'',teacherClips:['s1']});
    expect(changed.notes[0]).toMatch(/unrecorded/);
    expect(changed.sample).toContain('Teacher voice · 1 of 2 recorded');
    const other = await build(source,text,'fr');
    expect(other.lesson.audio).toEqual({});
    expect(other.lesson.classReading).toBeUndefined();
    expect(other.notes[0]).toMatch(/No recording/);
    expect(bridge.forPlayer(other.lesson)).toMatchObject({recorded:0,deviceVoice:true,missing:3});
  });
  it('keeps only matching sentence data and valid timings from the recording tab', () => {
    const source = bridge.clean({...data, learner:'Hidden', clips: {...data.clips,'Another sentence.':tone},
      timings:{ [a]:[900,100], [b]:[50,900], unused:[1,2] }},language);
    expect(source.clips).toEqual(data.clips);
    expect(source.timings).toEqual({[b]:[50,900]});
    expect(source.learner).toBeUndefined();
    expect(bridge.match(source,'El   sol.','es').count).toBe(1);
    expect(bridge.match(source,'el sol.','es').count).toBe(0);
    expect(bridge.match(source,a,'fr').count).toBe(0);
  });
  it('rejects an unfamiliar file, wrong computer voice or non-audio payload without trying to play it', () => {
    expect(() => bridge.fromFile(readParts('<html>nothing</html>'),language)).toThrow(/Read-Along/);
    expect(() => bridge.clean({...data, clips:{}},language)).toThrow(/no sentence/);
    expect(() => bridge.clean({...data, voice:'af_heart'},language)).toThrow(/voice/);
    expect(() => bridge.clean({...data, voice:'piper_de'},language)).toThrow(/voice/);
    expect(() => bridge.clean({...data, clips:{[a]:'https://example.invalid/recording.wav'}},language)).toThrow(/Read-Along/);
    expect(() => bridge.clean({...data, text:'A. '.repeat(3000)},language)).toThrow(/6,000/);
    expect(() => bridge.clean({...data, lang:'toString'},language)).toThrow(/language/);
  });
});

describe('Class practice difficulty', () => {
  it('checks the exact words and facts before loading audio and points to the item that needs editing', () => {
    const {inspect} = w.AlloPacketClassBuild;
    expect(inspect('words', 'sun, SUN fish; can’t')).toEqual({count:3,words:['sun','fish',"can't"],repeated:1});
    expect(()=>inspect('words','cat,cat, dog, sun',true)).toThrow(/Add 1 more/);
    expect(()=>inspect('words','  ')).toThrow(/Add/);
    expect(inspect('facts','1. 2 + 3 = 5\n2. 6 ÷ 2 = ?').count).toBe(2);
    for (const [type,raw,bad] of [['words','cat, 1hat, fish','1hat'], ['facts','2+3; 4/0,7-1','4/0']]) {
      let issue;
      try { inspect(type,raw); } catch (e) { issue=e; }
      expect(raw.slice(issue.start,issue.end).trim()).toBe(bad);
    }
  });
  it('checks passage length before generation without dropping the last sentence', () => {
    const {inspect} = w.AlloPacketClassBuild;
    expect(inspect('passage','The cat ran.\n'.repeat(120)).count).toBe(120);
    expect(()=>inspect('passage','The cat ran.\n'.repeat(121))).toThrow(/120 sentences/);
    expect(()=>inspect('passage','a'.repeat(6001))).toThrow(/6000/);
    expect(()=>inspect('passage','   ')).toThrow(/passage/);
  });
  it('offers only achievable settings for each skill and maps saved defaults', () => {
    const browser = {};
    new Function('window','module',read('packets_class_levels.js'))(browser, undefined);
    for (const [id, ids, counts] of specs) {
      expect(browser.AlloPacketClassLevels.levels(id)).toEqual(ids);
      expect(ids.map(level => levels.limit(id, level))).toEqual(counts);
      expect(new Set(ids.map(level => levels.describe(id, level))).size).toBe(ids.length);
    }
    expect(levels.effective('vocab_meaning', 'all')).toBe('medium');
    expect(levels.effective('missing_letter', 'stretch')).toBe('medium');
    expect(levels.effective('rhyming', 'stretch')).toBe('all');
    expect(levels.effective('math_ccc', 'easy')).toBe('medium');
    expect(levels.effective('math_ccc', 'stretch')).toBe('all');
    expect(levels.effective('isolation', 'unknown')).toBe('medium');
    expect(levels.levels('__proto__')).toEqual([]);
  });

  for (const [id, ids, counts] of specs) {
    it.each(ids)('makes ' + id + ' at %s with correct answers, audio and the same item limit', async tier => {
      const made = await make(id, tier);
      const items = verify(made, id, tier), n = counts[ids.indexOf(tier)];
      expect(items).toHaveLength(6);
      const slots = new Set(), sizes = new Set();
      const clip = key => expect(made.lesson.audio[key]).toMatch(/^data:audio\//);
      for (const item of items) {
        if (id !== 'vocab_meaning') clip(item.wordAudio || item.answerAudio[0]);
        if (id === 'segmentation') {
          expect(item.chips.length - item.sounds.length).toBe(n);
          const left = item.chips.map(c => c.label);
          for (const s of item.sounds) {
            const at = left.indexOf(s);
            expect(at).toBeGreaterThanOrEqual(0);
            left.splice(at, 1);
          }
          item.chips.forEach(c => clip(c.audio));
          continue;
        }
        const choices = item.choices || item.options;
        const labels = choices.map(c => (c.label || c.text || c).slice(0, 80));
        expect(new Set(labels).size).toBe(labels.length);
        expect(labels.filter(a => a === item.target)).toHaveLength(1);
        expect(choices.length).toBeGreaterThanOrEqual(2);
        expect(choices.length).toBeLessThanOrEqual(n);
        sizes.add(choices.length);
        slots.add(labels.indexOf(item.target));
        if (id === 'missing_letter') expect(item.word[item.hiddenIndex]).toBe(item.target);
        if (id === 'isolation') {
          if (n <= 3) expect(item.position).toBe(0);
          else if (n <= 5) expect([0, item.phonemes.length - 1]).toContain(item.position);
        }
        if (['isolation','blending','rhyming'].includes(id)) choices.forEach(c => clip(c.audio));
      }
      if (id !== 'segmentation') {
        expect(sizes.has(n)).toBe(true);
        expect(slots.size).toBeGreaterThan(1);
      }
    }, 20000);
  }

  it.each([['guided',2], ['easy',3], ['medium',4]])('uses screened meanings for a one-word %s retry and shows only the answers students receive', async (difficulty, size) => {
    const profile = {...kit.defaults,focus:'vocab_meaning',count:1,difficulty};
    for (const input of [{words:'cat'}, {words:'cat, dog',choiceCount:1}, {words:'cat, dog, fish, sun',choiceCount:3}]) {
      const built = await w.AlloPacketClassBuild.make(profile,input,'example',true);
      expect(built.lesson.revision).toMatch(/-t1-p[0-9a-f]{8}$/);
      const questions = built.lesson.blocks[0].items;
      expect(questions.map(item=>item.word)).toEqual(['cat']);
      const actual = questions[0].choices.map(choice=>choice.text);
      expect(new Set(actual).size).toBe(size);
      const [preview] = built.choices;
      expect(preview.word).toBe('cat');
      expect(preview.hint).toContain('Our pet cat');
      expect(preview.hint).not.toMatch(/letters|Starts with/);
      expect(questions[0].hints).toEqual([preview.hint]);
      expect(questions[0].workedExample).toBe(preview.example);
      expect(preview.example).not.toMatch(/\bcat\b/i);
      expect(actual).toContain(preview.answer);
      expect(preview.alternatives.map(t=>t.split(' — ').pop())).toEqual(actual.filter(text=>text !== preview.answer));
    }
  });
  it('stops for unknown targets and rejects an invalid number of answer-only words', async () => {
    const profile = {...kit.defaults,focus:'vocab_meaning',count:2};
    await expect(w.AlloPacketClassBuild.make(profile,{words:'zzzunknown'})).rejects.toThrow(/No matching meanings/);
    for (const choiceCount of [1,2,-1,'1',0.5])
      await expect(w.AlloPacketClassBuild.make(profile,{words:'cat, dog',choiceCount})).rejects.toThrow(/extra answer choices/);
  });
  it('prefers screened vocabulary choices without turning them into additional targets', async () => {
    const group = kit.parse('SunTree\nOakLeaf');
    group.defaults = {focus:'vocab_meaning',count:8};
    const request = {type:'words',value:'cat, dog, fish, sun',count:2,choices:2};
    const variant = kit.plan(group,null,null,new Map([['SunTree',request]]))[0];
    expect(variant.input.choiceCount).toBe(2);
    expect(variant.profile.count).toBe(2);
    const built = await w.AlloPacketClassBuild.make(variant.profile,variant.input);
    const items = built.lesson.blocks[0].items;
    expect(items.map(item=>item.word).sort()).toEqual(['cat','dog']);
    expect(built.choices).toHaveLength(2);
    for (const option of built.choices) {
      const question = items.find(q=>q.word===option.word);
      const texts = question.choices.map(c=>c.text);
      expect(new Set(texts).size).toBe(4);
      expect(texts).toContain(option.answer);
      expect(option.alternatives.some(line=>line.startsWith('sun — '))).toBe(true);
      for (const line of option.alternatives) expect(texts).toContain(line.split(' — ')[1]);
    }
    const unavailable = await w.AlloPacketClassBuild.make(variant.profile,
      {...variant.input,words:'cat, dog, zzzunknown, sun'});
    expect(unavailable.choices).toHaveLength(2);
    expect(JSON.stringify(unavailable.choices)).not.toContain('zzzunknown');
    for (const choices of [0,41,1.5,'1']) expect(()=>kit.plan(group,null,null,
      new Map([['SunTree',{...request,choices}]]))).toThrow(/answer choices/);
  });
  it('changes only study order for math, and leaves passage and syllable content fixed', async () => {
    expect(levels.levels('math_ccc')).toEqual(['medium', 'all']);
    for (const tier of levels.levels('math_ccc')) {
      const items = verify(await make('math_ccc', tier), 'math_ccc', tier);
      expect(items.map(i => i.study)).toEqual([tier === 'medium',tier === 'medium']);
      expect(items.map(i => i.answer)).toEqual(['5','2']);
    }
    for (const id of ['read_along','syllable_counting']) {
      expect(levels.levels(id)).toEqual([]);
      expect(levels.effective(id,'medium')).toBe('');
      const standard = verify(await make(id, 'medium'),id,'');
      expect(verify(await make(id, 'all'),id,'')).toEqual(standard);
    }
  }, 20000);

  it('leaves the standalone sound limits and shared adapter untouched', () => {
    expect(['easy','medium','all'].map(name => core.choiceLimit(name, 6))).toEqual([3,4,6]);
    expect(loader.CHECK_ADAPTERS.vocab_meaning.prepare({ word:'cat', ask:'cat', choices:['a','b','c','d'], answer:'c' }).item.choices).toHaveLength(4);
  });
});
