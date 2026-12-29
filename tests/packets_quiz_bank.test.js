import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { webcrypto } from 'node:crypto';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const quiz = require('../packets_quiz_export.js');
const bank = require('../packets_quiz_bank.js');
const verifyCore = require('../packets_verify_core.js');
const docxLib = require('../packets_docx.js');
const reader = require('../packets_results_reader.js');
const plaafp = require('../packets_plaafp.js');
const qrCrypto = require('../packets_qr_crypto.js');
const site = require('../dev-tools/build_packets_site.cjs');
const read = f => readFileSync(f, 'utf8');
const lines = rows => rows.map(row => row.line).join('\n');
const items = bank.map(row => quiz.parseFormLines(row.line)[0]);
const build = (rows, opts = {}) => quiz.buildOfflineStudentQuizHtml('Unit check', lines(rows), { verifyCore, ...opts });

function stubSpeech(win, spoken, voices = [{lang:'en-US',localService:true}]) {
  win.speechSynthesis = { getVoices:()=>voices, speak:u=>spoken.push(u), cancel(){} };
  win.SpeechSynthesisUtterance = class { constructor(text){ this.text=text; } };
}

function openTeacher(initial) {
  const hash = initial ? '#form-lines=' + encodeURIComponent(initial) : '';
  const { window: w } = new JSDOM(read('packets-quiz-export.html'), {
    runScripts: 'outside-only', url: 'https://class.example/packets-quiz-export.html' + hash
  });
  const d = w.document;
  for (const script of d.querySelectorAll('script[src]')) w.eval(read(script.getAttribute('src')));
  const get = id => d.getElementById('qe-' + id);
  get('bank').open = true;
  const choose = (name, val) => {
    const control = get('bank-' + name);
    control.value = val;
    control.dispatchEvent(new w.Event(name === 'search' ? 'input' : 'change'));
  };
  return { w, get, choose, editor: get('items') };
}

describe('Standards item bank', () => {
  it('ships five distinct, tagged, keyed questions per standard with teaching notes and balanced keys', () => {
    const counts = {}, standards = new Map(), positions = { 3: [0,0,0], 4: [0,0,0,0] };
    expect(bank.length).toBe(290);
    expect(new Set(bank.map(row => row.id)).size).toBe(290);
    expect(new Set(items.map(it => it.prompt)).size).toBe(290);
    bank.forEach((row, i) => {
      const it = items[i];
      counts[row.subject] = (counts[row.subject] || 0) + 1;
      expect(it, row.id).toMatchObject({ type:'mc', points:1, standard:row.standard, dok:row.dok });
      expect(it.standard).toMatch(/^(?:CCSS\.(?:MATH|ELA)\.|NGSS\.)[A-Z0-9.-]+$/);
      expect(it.standard.length).toBeLessThanOrEqual(24);
      expect(it.prompt.length).toBeLessThanOrEqual(240);
      expect([1,2,3]).toContain(row.dok);
      expect(row.rationale.length).toBeGreaterThan(16);
      expect(new Set(it.options.map(o => o.toLowerCase())).size).toBe(it.options.length);
      expect(it.options.filter(o => o === it.correct)).toHaveLength(1);
      expect(quiz.formatItemsToPipeText([it])).toBe(row.line);
      const at = it.options.indexOf(it.correct);
      positions[it.options.length][at]++;
      if (!standards.has(row.standard)) standards.set(row.standard, []);
      standards.get(row.standard).push(at);
    });
    expect(counts).toEqual({ math:100, ela:110, science:80 });
    expect(standards.size).toBe(58);
    for (const keys of standards.values()) {
      expect(keys).toHaveLength(5);
      expect(new Set(keys).size).toBeGreaterThanOrEqual(3);
    }
    Object.values(positions).forEach(nums => expect(Math.max(...nums) - Math.min(...nums)).toBeLessThanOrEqual(2));
  });

  it('checks math answers independently across every grade, including equivalent fractions and linear models', () => {
    const answer = id => items[bank.findIndex(r => r.id === 'CCSS.MATH.' + id)].correct;
    const computed = {
      'K.CC.B.5-1': 3, 'K.CC.B.5-3': 4*3, 'K.OA.A.2-2': 5-2, 'K.OA.A.2-5': 10-6,
      '1.OA.A.1-1': 8+5, '1.OA.A.1-2': 15-9, '1.OA.A.1-3': 12-7, '1.OA.A.1-4': 11-4,
      '1.NBT.B.2-1': 3*10+4, '1.NBT.B.2-3': 5*10, '1.NBT.B.2-5': 4*10+2,
      '2.NBT.B.5-1': 36+27, '2.NBT.B.5-2': 82-46, '2.NBT.B.5-5': 58+34,
      '2.MD.C.8-1': (25+10+5)+'¢', '2.MD.C.8-3': (100-65)+'¢',
      '3.OA.A.3-1': 6*4, '3.OA.A.3-2': 35/5, '3.OA.A.3-3': 48/8,
      '4.NBT.B.5-1': (306*7).toLocaleString('en-US'), '4.NBT.B.5-2': 24*16, '4.NBT.B.5-5': 47*13,
      '4.MD.A.3-1': 12*5+' cm²', '4.MD.A.3-2': 2*(9+6)+' m', '4.MD.A.3-3': 72/12+' ft', '4.MD.A.3-4': (36/2-7)+' in',
      '5.MD.C.5-1': 8*3*4+' cm³', '5.MD.C.5-2': 18*5+' ft³', '5.MD.C.5-3': 120/6, '5.MD.C.5-4': (4*3*2+2*2*3)+' cm³',
      '6.RP.A.3-1': '$'+(9/6).toFixed(2), '6.RP.A.3-2': 20*2/5+' cups', '6.RP.A.3-3': 40*.35, '6.RP.A.3-4': 12*7/3+' km',
      '6.EE.B.7-1': 24-9, '6.EE.B.7-2': 63/7, '6.EE.B.7-4': (1.75-.6)+' L', '6.EE.B.7-5': '$'+3/(3/4),
      '7.RP.A.2-1': 2.5, '7.NS.A.1-1': -8+13, '7.NS.A.1-2': 4-(-7), '7.NS.A.1-3': (-3.5+6)+'°C', '7.NS.A.1-4': Math.abs(-4-9)+' units',
      '8.EE.C.7-1': (21+7)/4, '8.EE.C.7-2': (8+6)/(3-1), '8.F.B.4-2': (17-5)/(6-2), '8.F.B.4-4': 7-2*(13-7)/(5-2)
    };
    for (const [id, expected] of Object.entries(computed)) expect(answer(id), id).toBe(String(expected));
    for (const [id, value] of [['3.NF.A.3-1',.5],['3.NF.A.3-3',2],['5.NF.A.2-1',.5+1/3],['5.NF.A.2-2',7/8-1/4],['5.NF.A.2-3',2-5/3],['5.NF.A.2-4',3/5+3/4]]) {
      const [,whole,top,bottom] = /^(?:(\d+) )?(\d+)\/(\d+)/.exec(answer(id));
      expect(Number(whole || 0) + Number(top)/Number(bottom)).toBeCloseTo(value);
    }
    const x = Number(answer('HSA.REI.B.4-4'));
    expect(x).toBeGreaterThan(0);
    expect(x*(x+3)).toBe(40);
    expect(answer('HSF.LE.A.1-5')).toBe('Linear gives '+(60+10)+' and exponential gives '+(60*(60/50)));
  });

  it('preserves standards in all supported bank formats and keeps them on teacher keys only for print', () => {
    for (let n=0; n<bank.length; n+=50) {
      const chunk = bank.slice(n,n+50), source = lines(chunk), expected = items.slice(n,n+50);
      const draft = quiz.buildQuizDraftObject({ title:'Unit', text:source });
      expect(quiz.parseQuizDraftFile(JSON.stringify(draft)).draft.text).toBe(source);
      for (const format of [source, quiz.exportQuizAsCsv(source), quiz.exportQuizAsAiken(source).text]) {
        const parsed = quiz.parseImportedQuizText(format);
        expect(parsed.ok, parsed.error).toBe(true);
        expect(parsed.items).toEqual(expected);
      }
      const offline = build(chunk);
      expect(verifyCore.verifyPacket(offline,'unit.html').headline).toBe(verifyCore.HEADLINE.closed);
      expect(quiz.extractFormFromPacket(offline,verifyCore).text).toBe(source);
      const paper = quiz.buildPrintableFormQuizHtml('Unit',source,{shuffleChoices:true});
      const student = quiz.buildPrintableFormQuizHtml('Unit',source,{studentOnly:true});
      const word = Buffer.from(quiz.buildQuizDocx('Unit',source,{docxLib, shuffleChoices:true}).bytes).toString('utf8');
      expect(student).not.toContain('[STD:');
      expect(student).not.toContain('[DOK:');
      expected.forEach((it, i) => {
        const tags = '[STD:' + it.standard + '] [DOK:' + it.dok + ']';
        expect(paper).toContain(tags);
        expect(word).toContain(tags);
        expect(offline).not.toContain(chunk[i].rationale);
      });
    }
  });

  it('handles trailing tags and spreadsheet columns, rejecting ambiguous tags, invalid values and cell injection', () => {
    const line = 'Explain [DOK:4] [STD:LOCAL.1]\nPick | *A | B';
    const normalized = quiz.parseFormLines(line);
    expect(normalized[0]).toMatchObject({ prompt:'Explain', type:'short', standard:'LOCAL.1', dok:4 });
    expect(quiz.parseImportedQuizText(quiz.exportQuizAsCsv(normalized)).items).toEqual(normalized);
    const header = 'Question,Choice A,Choice B,Answer,Standard,DOK\n';
    const checked = quiz.parseImportedQuizText(header+'Pick,Red,Blue,B,NGSS.K-LS1-1,2');
    expect(checked.text).toBe('[STD:NGSS.K-LS1-1] [DOK:2] Pick | Red | *Blue');
    for (const row of ['Pick,Red,Blue,B,=3+3,2','Pick,Red,Blue,B,TEST,2.5','[STD:ONE] Pick,Red,Blue,B,TWO,2']) {
      expect(quiz.parseImportedQuizText(header+row).ok).toBe(false);
    }
    for (const invalid of ['[STD:TEST]', '[DOK:5] Why?', '[STD:X;read_aloud] Why?', '[STD:AA] Why? [STD:BB]', '[STD:XX] '+ 'x'.repeat(501)]) {
      expect(quiz.readFormLines(invalid).error).toContain('Line 1');
    }
    expect(() => quiz.exportQuizAsCsv([{...normalized[0],standard:'X] [DOK:2'}])).toThrow();
    expect(quiz.readFormLines('[STD:XX] [DOK:2] '+ 'x'.repeat(500)).error).toBe('');
  });

  it('loads through the real offline page, filters by subject, grade, standard, DOK and words, and appends without erasing a draft', () => {
    const plan = site.plan({ pages:['packets.html','packets-quiz-export.html'], offlineOnly:true });
    for (const file of ['packets_quiz_bank.js','packets-quiz-bank.css','packets_quiz_export.js']) expect(plan.files.has(file)).toBe(true);
    const initial = 'Write your own example.';
    const { w, get, choose, editor } = openTeacher(initial);
    try {
      const view = () => get('bank-results');
      expect(get('bank-matches').textContent).toContain('of 290');
      get('bank-next').click();
      expect(get('bank-matches').textContent).toMatch(/^6–10/);
      get('bank-prev').click();
      choose('subject','math');
      choose('grade','3');
      choose('standard','CCSS.MATH.3.NF.A.3');
      expect(view().children.length).toBe(5);
      choose('dok','3');
      choose('search','melon');
      expect(view().children.length).toBe(1);
      const card = view().firstElementChild;
      expect(card.querySelector('details').textContent).toContain('fractions are equivalent');
      const button = card.querySelector('button');
      button.focus();
      button.click();
      expect(w.document.activeElement).toBe(button);
      expect(button.getAttribute('aria-disabled')).toBe('true');
      button.click();
      expect(editor.value).toContain(initial+'\n[STD:CCSS.MATH.3.NF.A.3] [DOK:3]');
      expect(quiz.parseFormLines(editor.value)).toHaveLength(2);
      choose('search','no results expected');
      expect(get('bank-matches').textContent).toContain('No matches');
      get('bank-reset').click();
      choose('subject','science');
      choose('grade','11');
      expect(get('bank-topic').textContent).toContain('NGSS.HS-');
      get('bank-add-page').click();
      expect(quiz.parseFormLines(editor.value)).toHaveLength(7);
      get('bank-undo').click();
      expect(quiz.parseFormLines(editor.value)).toHaveLength(2);
      expect(editor.value.startsWith(initial)).toBe(true);
      get('bank-reset').click();
      choose('grade','Algebra 1');
      expect(get('bank-topic').textContent).toContain('HSA.REI.B.4');
      get('bank-more').click();
      expect(get('bank-topic').textContent).toContain('HSF.LE.A.1');
      get('bank-add-page').click();
      get('bank-review').click();
      expect(w.document.activeElement).toBe(editor);
      editor.value += '\nAnother question.';
      editor.dispatchEvent(new w.Event('input'));
      expect(get('bank-undo').hidden).toBe(true);
      get('bank-undo').click();
      expect(editor.value.endsWith('Another question.')).toBe(true);
    } finally { w.close(); }
  });

  it('protects invalid input and enforces the 60-question limit without partial additions', () => {
    const { w, get, editor } = openTeacher('Broken | *x');
    try {
      get('bank-add-page').click();
      expect(editor.value).toBe('Broken | *x');
      expect(get('bank-status').textContent).toContain('Line 1');
      const long = Array(59).fill('Explain.').join('\n');
      editor.value = long;
      editor.dispatchEvent(new w.Event('input'));
      get('bank-add-page').click();
      expect(editor.value).toBe(long);
      get('bank-results').querySelector('button').click();
      expect(quiz.parseFormLines(editor.value)).toHaveLength(60);
      get('bank-next').click();
      get('bank-results').querySelector('button').click();
      expect(quiz.parseFormLines(editor.value)).toHaveLength(60);
    } finally { w.close(); }
  });

  it.each([false, true])('grades every shuffled item and reads its standard and DOK into PLAAFP from Results CSV (check mode %s)', async (checkMode) => {
    for (let n=0; n<bank.length; n+=60) {
      const chunk = bank.slice(n,n+60), messages = [];
      const { window:w } = new JSDOM(build(chunk,{shuffleChoices:true,checkMode,learnerCode:'Maple'}), {
        runScripts:'dangerously',
        beforeParse(win) { Object.defineProperty(win,'parent',{value:{postMessage:m=>messages.push(m)}}); }
      });
      try {
        const d = w.document;
        chunk.forEach((_,i) => {
          const radios = [...d.getElementsByName('q_'+i)];
          radios.find(r => r.value === items[n+i].correct).checked = true;
        });
        d.getElementById('q-check').click();
        d.getElementById('q-save').click();
        const csv = messages.find(m => m.kind === 'alloflow-packet-save').text;
        const result = await reader.read(csv,{name:'Maple.csv'});
        expect(result.ok).toBe(true);
        expect(result.sessions[0].mode).toBe(checkMode ? 'probe' : 'practice');
        expect(result.sessions[0].items).toHaveLength(chunk.length);
        result.sessions[0].items.forEach((it,i) => {
          expect(it).toMatchObject({word:items[n+i].prompt, correct:true, target:items[n+i].correct});
          expect(it.supports).toContain('std:'+chunk[i].standard+';dok:'+chunk[i].dok);
          expect(plaafp.standardOf(it)).toBe(chunk[i].standard);
          expect(plaafp.standards[chunk[i].standard]).toBe(chunk[i].skill);
        });
        const report = plaafp.summary({ sessions:result.sessions, reader });
        expect(report.standards).toHaveLength(chunk.length/5);
        expect(report.standards.every(s=>s.right===5 && s.total===5)).toBe(true);
        expect(report.data.practice).toEqual({right:chunk.length, total:chunk.length});
        expect(report.text().includes('single-submission quizzes')).toBe(checkMode);
      } finally { w.close(); }
    }
  });

  it('round trips tagged QR results without giving a teacher-scored file the key or rationale', async () => {
    const kp = qrCrypto.generateKeyPair();
    const row = bank[0];
    const spoken = [];
    const html = build([row],{learnerCode:'Maple',teacherReview:true,readAloud:true,qrCrypto,qrPublicKey:kp.publicKey});
    const question = verifyCore.readParts(html).lesson.blocks[0].items[0];
    expect(question).not.toHaveProperty('answer');
    expect(html).not.toContain(row.rationale);
    const { window:w } = new JSDOM(html,{runScripts:'dangerously',beforeParse(win){
      Object.defineProperty(win,'crypto',{value:webcrypto,configurable:true});
      stubSpeech(win, spoken);
    }});
    try {
      const d = w.document;
      d.querySelector('button.q-speak').click();
      spoken[0].onstart();
      d.querySelector('input[type=radio]').click();
      d.getElementById('q-check').click();
      d.getElementById('q-qr').click();
      const scan = qrCrypto.unsealResult(d.getElementById('q-qr-img').getAttribute('data-afqr'),kp.secretKey);
      const parsed = await reader.read(JSON.stringify(scan.result),{name:'scan.json'});
      expect(parsed.sessions[0].items[0]).toMatchObject({practice:true,correct:false,target:''});
      expect(parsed.sessions[0].items[0].supports).toContain('std:'+row.standard+';dok:'+row.dok);
      expect(parsed.sessions[0].items[0].supports).toContain('quiz_audio_started:1');
      expect(plaafp.summary({ sessions:parsed.sessions, reader }).standards).toEqual([]);
    } finally { w.close(); }
  });

  it('reads a long question and every answer choice on an explicit local voice only', () => {
    const row = bank.find(item=>item.id==='NGSS.HS-ESS3-4-2');
    const voices = [], spoken = [];
    const { window:w } = new JSDOM(build([row],{readAloud:true}),{runScripts:'dangerously',beforeParse(win){
      stubSpeech(win, spoken, voices);
    }});
    try {
      const speak = w.document.querySelector('button.q-speak');
      expect(w.document.getElementById('app').textContent).toContain('Your results show which questions started playing.');
      speak.click();
      voices.push({lang:'en-US',localService:false});
      speak.click();
      expect(spoken).toEqual([]);
      voices.push({lang:'en-US',localService:true});
      speak.click();
      expect(spoken[0].voice).toBe(voices[1]);
      const it = quiz.parseFormLines(row.line)[0];
      expect(spoken[0].text).toContain(it.prompt);
      expect(spoken[0].text).toContain(it.options.at(-1));
      expect(spoken[0].text).not.toContain('[STD:');
    } finally { w.close(); }
  });

  it('counts local playback starts per item, apart from available and queued audio, across resume and reset', async () => {
    const chunk = bank.slice(0,4);
    function open(learnerCode, prior) {
      const spoken = [], messages = [];
      const snapshot = JSON.stringify({items:prior ? {[prior.key]:prior.value} : {}});
      const html = build(chunk,{learnerCode,readAloud:true}).replace('<body>',
        '<body><script id="packet-store-snapshot" type="application/json">'+snapshot+'</script>');
      const { window:w } = new JSDOM(html,{runScripts:'dangerously',beforeParse(win) {
        stubSpeech(win, spoken);
        Object.defineProperty(win,'parent',{value:{postMessage:m=>messages.push(m)}});
      }});
      const d = w.document;
      const play = i => { d.querySelectorAll('.q-speak')[i].click(); return spoken.at(-1); };
      const save = () => {
        chunk.forEach((_,i) => {
          const radios = [...d.getElementsByName('q_'+i)];
          radios.find(r => (r.value === items[i].correct) === (i < 2)).click();
        });
        d.getElementById('q-check').click();
        d.getElementById('q-save').click();
        return messages.filter(m => m.kind === 'alloflow-packet-save').at(-1).text;
      };
      return {w, play, save, messages};
    }
    const first = open('Maple');
    let stored;
    try {
      first.play(0).onstart();
      first.play(1).onstart();
      const queued = first.play(2);
      const result = await reader.read(first.save(),{name:'Maple.csv'});
      const rows = result.sessions[0].items;
      expect(rows.every(it=>it.supports.includes('read_aloud'))).toBe(true);
      expect(rows.map(it=>it.supports.includes('quiz_audio_started:1'))).toEqual([true,true,false,false]);
      const report = plaafp.summary({sessions:result.sessions,reader}).text();
      expect(report).toContain('Quiz read-aloud playback');
      expect(report).toMatch(/2 of 2 .*compared with 0 of 2/);
      stored = first.messages.filter(m=>m.kind === 'alloflow-packet-store').at(-1);
      expect(JSON.parse(stored.value).quizAudioStarted).toEqual([true,true]);
      first.w.document.getElementById('q-reset').click();
      queued.onstart();
      expect(first.save()).not.toContain('quiz_audio_started');
    } finally { first.w.close(); }
    for (const learner of ['Maple','Lake']) {
      const resumed = open(learner, stored);
      try {
        expect(resumed.save().includes('quiz_audio_started')).toBe(learner==='Maple');
      } finally { resumed.w.close(); }
    }
  });

  it('matches subject and DOK keywords in free-text search and announces clear/duplicate actions for assistive technology', () => {
    const { w, get, choose } = openTeacher('');
    try {
      choose('search', 'science dok 3');
      expect(get('bank-matches').textContent).toMatch(/of \d+ questions/);
      const firstText = get('bank-results').textContent;
      expect(firstText).toContain('NGSS.');
      expect(firstText).toContain('DOK 3');
      const addBtn = get('bank-results').querySelector('button');
      addBtn.click();
      expect(addBtn.getAttribute('aria-disabled')).toBe('true');
      addBtn.click();
      expect(get('bank-status').textContent).toBe('Already in this quiz.');
      get('bank-reset').click();
      expect(get('bank-status').textContent).toContain('Filters cleared. Showing 290 questions.');
    } finally { w.close(); }
  });

  it('adds touch Stop reading control, named blank-question prompts, aria-invalid, beforeunload guard, and print reset to offline student quizzes', () => {
    const html = quiz.buildOfflineStudentQuizHtml('Touch & A11y Check', 'First | *Yes | No\nSecond | *True | False', {
      verifyCore,
      checkMode: true,
      readAloud: true,
    });
    const report = verifyCore.verifyPacket(html, 'touch-check.html');
    expect(report.headline).toBe(verifyCore.HEADLINE.closed);
    expect((report.findings || []).filter((f) => f.cls !== 'expected in this kind of file')).toEqual([]);
    expect(html).toContain('@media print{body,body.q-hc');

    let cancelCalls = 0;
    const spoken = [];
    const { window: w } = new JSDOM(html, {
      runScripts: 'dangerously',
      beforeParse(win) {
        win.SpeechSynthesisUtterance = function (text) { this.text = text; };
        win.speechSynthesis = {
          speaking: false,
          getVoices: () => [{ lang: 'en-US', localService: true }],
          speak(u) { this.speaking = true; spoken.push(u); },
          cancel() { this.speaking = false; cancelCalls += 1; },
        };
        win.Blob = class { constructor(parts) { this._text = parts.join(''); } };
        win.URL.createObjectURL = () => 'blob:csv';
        win.URL.revokeObjectURL = () => {};
        win.HTMLAnchorElement.prototype.click = () => {};
      },
    });
    try {
      const d = w.document;
      const stopBtn = d.getElementById('q-stop-read');
      const speakBtns = [...d.querySelectorAll('.q-speak')];
      expect(stopBtn).toBeTruthy();
      expect(stopBtn.hidden).toBe(true);
      expect(speakBtns).toHaveLength(2);

      // Starting speech shows Stop reading button & active state; clicking Stop reading clears both
      speakBtns[0].click();
      expect(stopBtn.hidden).toBe(false);
      expect(speakBtns[0].classList.contains('q-speaking')).toBe(true);
      expect(speakBtns[0].getAttribute('aria-pressed')).toBe('true');
      stopBtn.click();
      expect(stopBtn.hidden).toBe(true);
      expect(speakBtns[0].classList.contains('q-speaking')).toBe(false);
      expect(speakBtns[0].getAttribute('aria-pressed')).toBe('false');
      expect(d.getElementById('q-status').textContent).toBe('Stopped reading aloud.');
      expect(cancelCalls).toBeGreaterThanOrEqual(2);

      // Tapping same speak button toggles speech off; onend clears active state cleanly
      speakBtns[1].click();
      expect(stopBtn.hidden).toBe(false);
      speakBtns[1].click();
      expect(stopBtn.hidden).toBe(true);
      speakBtns[1].click();
      spoken.at(-1).onend();
      expect(stopBtn.hidden).toBe(true);
      expect(speakBtns[1].getAttribute('aria-pressed')).toBe('false');

      // Blank code name marks aria-invalid and clears on input; partial check names the blank question number
      d.querySelector('input[name="q_0"]').click();
      const beforeSaveEvt = new w.Event('beforeunload', { cancelable: true });
      w.dispatchEvent(beforeSaveEvt);
      expect(beforeSaveEvt.defaultPrevented).toBe(true);

      d.getElementById('q-check').click();
      const learnerInput = d.getElementById('q-learner');
      expect(learnerInput.getAttribute('aria-invalid')).toBe('true');
      learnerInput.value = 'RiverFox';
      learnerInput.dispatchEvent(new w.Event('input'));
      expect(learnerInput.getAttribute('aria-invalid')).toBeNull();

      d.getElementById('q-check').click();
      expect(d.getElementById('q-status').textContent).toContain('1 unanswered (question 2)');
      d.getElementById('q-check').click();
      expect(d.getElementById('q-save').disabled).toBe(false);

      // Still warns on unload until Save my results (.csv) is clicked
      const afterSubmitEvt = new w.Event('beforeunload', { cancelable: true });
      w.dispatchEvent(afterSubmitEvt);
      expect(afterSubmitEvt.defaultPrevented).toBe(true);

      d.getElementById('q-save').click();
      const afterSaveEvt = new w.Event('beforeunload', { cancelable: true });
      w.dispatchEvent(afterSaveEvt);
      expect(afterSaveEvt.defaultPrevented).toBe(false);
    } finally { w.close(); }
  });
});
