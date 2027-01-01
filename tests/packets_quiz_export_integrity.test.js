import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { webcrypto } from 'node:crypto';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const quiz = require('../packets_quiz_export.js');
const drive = require('../packets_drive_deliver.js');
const results = require('../packets_results_reader.js');
const core = require('../packets_verify_core.js');
const zip = require('../packets_zip.js');
const sample = 'Light source | *Sun | Moon | Mirror\nExplain your choice';
const read = file => readFileSync(file, 'utf8');
const numbered = (n, fn) => Array.from({ length: n }, (_, i) => fn(i + 1));

function mount(which) {
  const local = which === 'qe';
  const { window } = new JSDOM(read(local ? 'packets-quiz-export.html' : 'packets-drive.html'), {
    url: 'https://example.test/packets', runScripts: 'outside-only'
  });
  const files = [];
  window.AlloPacketVerify = core;
  window.AlloPacketZip = zip;
  window.URL.createObjectURL = blob => { files.push(blob); return 'blob:quiz'; };
  window.HTMLAnchorElement.prototype.click = function () {};
  window.eval(read('packets_quiz_export.js'));
  if (!local) window.eval(read('packets_drive_deliver.js'));
  const get = suffix => window.document.getElementById(which + '-' + suffix);
  const status = window.document.getElementById(local ? 'qe-status' : 'drive-form-status');
  get('items').value = sample;
  return { window, get, files, status };
}

describe('Quiz export integrity', () => {
  it('both entry points use the same parser and preserve every key across 384 CSV and Aiken returns', () => {
    expect(drive.parseFormLines).toBe(quiz.parseFormLines);
    const orders = list => !list.length ? [[]] : list.flatMap((x,i) =>
      orders(list.filter((_,j) => j !== i)).map(rest => [x,...rest]));
    let n = 0;
    for (const set of [['A','B','C','D'],['B','1','A','3'],['Rain','Snow','Clouds','Sun'],['Water, cold','Water, hot','Steam','Ice']]) {
      for (const list of orders(set)) for (const correct of list) {
        const items = [{ type:'mc', prompt:'Choose', options:list, correct, points:1 }];
        for (const text of [quiz.exportQuizAsCsv(items), quiz.exportQuizAsAiken(items).text]) {
          const got = quiz.parseImportedQuizText(text);
          expect(got.items).toEqual(items);
        }
        n++;
      }
    }
    expect(n).toBe(384);
  });

  it('flags ambiguous older banks and conflicting keys before replacing editor content', () => {
    for (const row of ['Q,B,A,A','Q,*red,blue,B','Q,red,blue,C','Q,red,blue,"unterminated','Q,,,A','Q,red,,A']) {
      expect(quiz.parseImportedQuizText('Question,Choice A,Choice B,Answer\n'+row).ok).toBe(false);
    }
    const sparse = quiz.parseImportedQuizText('Question,Choice A,Choice B,Choice C,Answer\nQ,red,,blue,C');
    expect(sparse.items[0].correct).toBe('blue');
    expect(quiz.parseImportedQuizText('Question,Choice B,Choice A,Answer,AlloFlow CSV\nQ,A,B,A,2').items[0].correct).toBe('B');
    const bank = quiz.parseFormLines('Text | New York | *A  B\nWhich? | *a | A');
    expect(quiz.parseImportedQuizText(quiz.exportQuizAsCsv(bank)).items).toEqual(bank);
  });

  it('never invents an Aiken answer or silently clips a question, including array callers', () => {
    const out = quiz.exportQuizAsAiken('Preference | A | B\nDescribe\nChoose | B | *A');
    expect(out).toMatchObject({ requestedCount:3, exportedCount:1, skippedShort:[2], skippedUnkeyed:[1] });
    expect(quiz.parseImportedQuizText(out.text).text).toBe('Choose | B | *A');
    expect(quiz.exportQuizAsAiken('Which | A | B').text).toBe('');
    const bad = [{ type:'mc', prompt:'Choose', options:['A','B'], correct:'C' }];
    expect(quiz.exportQuizAsAiken(bad).exportedCount).toBe(0);
    expect(() => quiz.exportQuizAsCsv(bad)).toThrow();
    const a = 'Choose\nA. one\nB. two\nANSWER: B';
    for (const bank of [a.replace('ANSWER: B','ANSWER: C'),a.replace('B.','A.'),a.replace('ANSWER: B',''),
      a.replace('ANSWER: B','ANSWER: Blue'),a+'\nunfinished',Array(61).fill(a).join('\n\n')]) {
      expect(quiz.parseImportedQuizText(bank).ok).toBe(false);
    }
  });

  it('requires an explicit second action for partial Aiken downloads', () => {
    const { window, get, files, status } = mount('qe');
    try {
      get('items').value += '\nPreference | A | B';
      get('export-aiken').click();
      expect(files).toHaveLength(0);
      expect(status.textContent).toMatch(/1 of 3.*2.*3/);
      get('items').value += '\nSay more';
      get('items').dispatchEvent(new window.Event('input'));
      get('export-aiken').click();
      expect(files).toHaveLength(0);
      get('export-aiken').click();
      expect(files).toHaveLength(1);
    } finally { window.close(); }
  });

  it('round trips the twelfth choice and repeated prompts from a real offline packet', () => {
    const question = ['Choose', ...numbered(12,n => (n === 12 ? '*' : '')+'Item '+n)].join(' | ');
    const original = question+'\n'+question;
    const html = quiz.buildOfflineStudentQuizHtml('Sample', original, { verifyCore:core });
    expect(drive.extractFormFromPacket(html,core).text).toBe(original);
    const over = { readParts: () => ({ok:true, lesson:{ blocks:[{activity:'exit_ticket',
      items:numbered(61, n => ({ prompt:'Question '+n }))}] }}) };
    expect(quiz.extractFormFromPacket('',over).error).toContain('60');
  });

  it('matches the actual results reader, including Unicode equivalents, and accounts for 40 vs 41 learners', () => {
    for (const pair of [['North-Star','North Star'],['Blue_3','blue.3'],['Ｐine7','Pine7'],['Gold','gold']]) {
      expect(results.labelKey(pair[0])).toBe(results.labelKey(pair[1]));
      expect(quiz.checkRosterCodes(pair).ok).toBe(false);
      expect(quiz.extractCodeNamesFromRoster(JSON.stringify({students:pair})).ok).toBe(false);
    }
    expect(quiz.checkRosterCodes(['Café','Cafè','قمر','雲','星']).ok).toBe(true);
    expect(quiz.checkRosterCodes(['...']).ok).toBe(false);
    expect(quiz.checkRosterCodes(['x'.repeat(41)]).ok).toBe(false);
    expect(quiz.checkRosterCodes(numbered(40,n=>'P'+n)).codes).toHaveLength(40);
    expect(quiz.checkRosterCodes(numbered(41,n=>'P'+n)).error).toMatch(/41.*40/);
    expect(quiz.parseRosterCodeList(numbered(41,n=>'P'+n))).toEqual([]);
  });

  it.each(['qe','form'])('blocks merged identities and oversize sets on %s while accepting distinct codes', which => {
    const { window, get, files, status } = mount(which);
    try {
      const roster = get('roster-codes');
      for (const raw of ['North Star,Lake,North-Star',numbered(41,n=>'P'+n).join('\n')]) {
        roster.value = raw;
        get('download-class-zip').click();
        expect(files).toHaveLength(0);
        expect(status.textContent).toMatch(/results record|40/);
      }
      roster.value = 'Café,Lake,Cafè';
      get('download-class-zip').click();
      expect(files).toHaveLength(1);
      get('student-print').click();
      expect(files).toHaveLength(2);
    } finally { window.close(); }
  });

  it('keeps teacher-only scoring out of files, refuses empty submissions and confirms incomplete answers', () => {
    const opts = { teacherReview:true, learnerCode:'Cedar', verifyCore:core };
    const html = quiz.buildOfflineStudentQuizHtml('Private',sample,opts);
    const data = core.readParts(html).lesson;
    expect(data.mode).toBe('check');
    expect(data.blocks[0].items[0]).not.toHaveProperty('answer');
    const {window} = new JSDOM(html,{runScripts:'dangerously',url:'https://example.test/offline#learner=Other'});
    const get = id => window.document.getElementById('q-'+id);
    try {
      expect(get('learner').value).toBe('Cedar');
      expect(get('learner').readOnly).toBe(true);
      get('check').click();
      expect(get('check').disabled).toBe(false);
      expect(get('save').disabled).toBe(true);
      const choice = window.document.querySelector('[value="Sun"]');
      choice.click();
      get('check').click();
      expect(get('check').disabled).toBe(false);
      expect(get('status').textContent).toContain('1 unanswered');
      get('check').click();
      expect(choice.disabled).toBe(true);
      expect(get('save').disabled).toBe(false);
    } finally { window.close(); }
    const draft = quiz.buildQuizDraftObject({...opts,text:sample});
    expect(quiz.parseQuizDraftFile(JSON.stringify(draft)).draft.teacherReview).toBe(true);
    expect(quiz.buildPrintableFormQuizHtml('Sample',sample,{studentOnly:true})).not.toContain('Teacher Answer Key');
    expect(quiz.buildPrintableFormQuizHtml('Sample',sample)).toContain('every question page');
  });

  it('requires a usable learner for checks and only resumes the same learner and quiz edition', () => {
    const open = (bank, code, prior) => {
      const events = [];
      const snapshot = JSON.stringify({items:prior ? {[prior.key]:prior.value} : {}});
      const html = quiz.buildOfflineStudentQuizHtml('Same title',bank,{checkMode:true, learnerCode:code, verifyCore:core});
      const {window} = new JSDOM(html.replace('<body>', '<body><script id="packet-store-snapshot" type="application/json">'+snapshot+'</script>'), {
        runScripts:'dangerously',
        beforeParse(w) {
          Object.defineProperty(w,'parent',{value:{postMessage:event=>events.push(event)}});
        }
      });
      return { window, events, get:id=>window.document.getElementById('q-'+id), choice:window.document.querySelector('input[value="Sun"]') };
    };
    const bank='Light source | *Sun | Moon';
    const first=open(bank,'');
    let stored;
    try {
      first.choice.click();
      first.get('check').click();
      expect(first.get('check').disabled).toBe(false);
      expect(first.get('status').textContent).toContain('code name');
      first.get('learner').value='Lake';
      first.get('check').click();
      expect(first.get('save').disabled).toBe(false);
      stored=first.events.filter(m=>m.kind==='alloflow-packet-store').at(-1);
      expect(JSON.parse(stored.value).finishedAt).toBeGreaterThan(0);
    } finally { first.window.close(); }
    for (const [items,learner,same] of [[bank,'Lake',true],[bank,'Forest',false],['Pick the planet | Sun | *Mars','Lake',false]]) {
      const run=open(items,learner,stored);
      try {
        expect(run.choice.checked).toBe(same);
        expect(run.choice.disabled).toBe(same);
        expect(run.get('save').disabled).toBe(!same);
        expect(run.events.some(m=>m.kind==='alloflow-packet-progress')).toBe(false);
      } finally { run.window.close(); }
    }
  });

  it('returns full-length answers, including formula guards, apostrophes and the response separator', async () => {
    const prompt = "'-What".padEnd(500,'Q');
    const answer = '-3'.padEnd(200,'1');
    const typed = "'-3 | +4".padEnd(240,'x');
    const bank = prompt+' | *'+answer+" | '-3\nWrite how you know.";
    const html = quiz.buildOfflineStudentQuizHtml('Full length',bank,{checkMode:true,learnerCode:'-Lake',verifyCore:core});
    const posted = [];
    const {window} = new JSDOM(html,{runScripts:'dangerously',beforeParse(w){
      Object.defineProperty(w,'parent',{value:{postMessage:m=>posted.push(m)}});
    }});
    try {
      const doc = window.document;
      doc.querySelector('input[type=radio]').click();
      doc.querySelector('.q-text').value=typed;
      doc.getElementById('q-check').click();
      doc.getElementById('q-save').click();
      const csv = posted.find(m=>m.kind==='alloflow-packet-save').text;
      expect(csv).toContain(';csv_quote_v1');
      expect(csv).toContain(",'"+answer+",'"+answer+",");
      expect(csv).toContain(",'"+typed+",");
      const result = await results.read(csv,{name:'real.csv'});
      expect(result.sessions[0].learner).toBe('-Lake');
      expect(result.sessions[0].items[0]).toMatchObject({word:prompt,target:answer,responses:[answer],correct:true});
      expect(result.sessions[0].items[1]).toMatchObject({responses:[typed],correct:false,practice:true});
    } finally { window.close(); }
  });

  it('wraps written answers, saves line breaks in CSV and keeps the full response for teacher review', async () => {
    const html = quiz.buildOfflineStudentQuizHtml('Unit costs', 'Explain why.', { learnerCode:'Spruce', verifyCore:core });
    const posted = [];
    const { window } = new JSDOM(html, { runScripts:'dangerously', beforeParse(w) {
      Object.defineProperty(w, 'parent', { value:{ postMessage:item=>posted.push(item) } });
    }});
    try {
      const doc = window.document;
      const answer = doc.querySelector('textarea.q-text');
      expect(answer.maxLength).toBe(240);
      const remaining = doc.getElementById(answer.getAttribute('aria-describedby'));
      answer.value = 'Unit cost is $2.\nI divided the total by four.';
      answer.dispatchEvent(new window.Event('input'));
      expect(remaining.textContent).toBe((240-answer.value.length)+' characters left');
      doc.getElementById('q-check').click();
      doc.getElementById('q-save').click();
      const csv = posted.find(m => m.kind === 'alloflow-packet-save').text;
      expect(csv).toContain(answer.value);
      const result = await results.read(csv, { name:'explanation.csv' });
      expect(result.sessions[0].items[0]).toMatchObject({ responses:[answer.value.replace(/\s+/g, ' ')], practice:true });
    } finally { window.close(); }
  });

  it('uses one result for CSV and QR, preserving manual work without counting it as correct', async () => {
    const qr=require('../packets_qr_crypto.js');
    const kp=qr.generateKeyPair();
    for (const teacherReview of [true,false]) {
      const html=quiz.buildOfflineStudentQuizHtml('Scoring',sample,{
        teacherReview, learnerCode:'Fern', verifyCore:core, qrPublicKey:kp.publicKey, qrCrypto:qr
      });
      const messages=[];
      const {window}=new JSDOM(html,{runScripts:'dangerously',beforeParse(w){
        Object.defineProperty(w,'crypto',{value:webcrypto,configurable:true});
        Object.defineProperty(w,'parent',{value:{postMessage:m=>messages.push(m)}});
      }});
      try {
        const get=id=>window.document.getElementById('q-'+id);
        const response=window.document.querySelector('textarea.q-text');
        window.document.querySelector('input[value="Sun"]').click();
        response.value='It emits light';
        get('check').click();
        get('save').click();
        get('save').click();
        const returns=messages.filter(m=>m.kind==='alloflow-packet-save');
        expect(returns[0].text).toBe(returns[1].text);
        get('qr').click();
        const scanned=qr.unsealResult(get('qr-img').getAttribute('data-afqr'),kp.secretKey);
        expect(scanned.ok).toBe(true);
        expect(scanned.result.items[1].responses).toEqual(['It emits light']);
        const sessions=[];
        for (const [data,name] of [[returns[0].text,'quiz.csv'],[JSON.stringify(scanned.result),'scan.json']]) {
          const result=await results.read(data,{name});
          expect(result.ok, name+' '+(result.reason || '')).toBe(true);
          const session=result.sessions[0];
          expect(session.learner).toBe('Fern');
          expect(session.items[1]).toMatchObject({correct:false,firstTry:false,practice:true});
          expect(session.items[0]).toMatchObject({correct:!teacherReview,firstTry:!teacherReview,practice:teacherReview});
          expect(session.summary.correct).toBe(teacherReview ? 0 : 1);
          sessions.push(session);
        }
        expect(sessions[0].sessionId).toMatch(/^quiz-/);
        expect(sessions[0].sessionId).toBe(sessions[1].sessionId);
        if (!teacherReview) {
          response.dispatchEvent(new window.Event('input'));
          expect(get('save').disabled).toBe(true);
          expect(get('qr').disabled).toBe(true);
          expect(get('qr-img')).toBeNull();
        }
      } finally { window.close(); }
    }
  });

  it('retains the private answer in the teacher kit and none in the student files', () => {
    for (const pack of [quiz.buildQuizClassroomZip('Class',sample,{ teacherReview:true, verifyCore:core }),
      quiz.buildPersonalizedQuizClassZip('Class',sample,['Wolf','Lake'],{ teacherReview:true, verifyCore:core })]) {
      const files = zip.readZip(Buffer.concat(pack.parts));
      for (const file of files.filter(f=>f.name.includes('student-quizzes/')||f.name.endsWith('student-quiz.html'))) {
        const lesson = core.readParts(Buffer.from(file.bytes).toString('utf8')).lesson;
        expect(lesson.mode).toBe('check');
        expect(lesson.blocks[0].items[0]).not.toHaveProperty('answer');
      }
      const keys = files.filter(f=>f.name.includes('paper-and-key.html'));
      expect(keys.length).toBe(2);
      for (const file of keys) expect(Buffer.from(file.bytes).toString('utf8')).toMatch(/[A-C]\. Sun/);
    }
  });

  it('keeps Form B answer positions with the chosen order and requires an accurate delivery receipt', () => {
    const text = 'Choice | *B | A\nPoll | Rain | Wind\nExplain';
    const {items} = drive.prepareGoogleForm(text,'Class',true,true);
    expect(items[0].options[items[0].answer[0]]).toBe('B');
    expect(items[1].points).toBe(0);
    expect(items[1].answer).toBeUndefined();
    expect(items[2].points).toBe(1);
    expect(drive.prepareGoogleForm(text,'Class',true,false).items.every(i=>!i.points&&!i.answer)).toBe(true);
    expect(drive.formReceipt({items:2,dropped:1},3)).toMatch(/Requested 3, created 2, dropped 1/);
    expect(drive.formReceipt({items:3},3)).toMatch(/Check the Form/);
    expect(drive.formReceipt({items:3,dropped:0},3)).toMatch(/all 3/);
  });

  it('guards oversized roster uploads and notifies teachers when Drive batch selection exceeds 50 files', () => {
    const { window, status } = mount('form');
    try {
      const doc = window.document;
      let readCalled = false;
      const bigFile = { name: 'huge.json', size: 3 * 1024 * 1024, text: async () => { readCalled = true; return '{}'; } };
      const rosterInput = doc.getElementById('form-roster-file');
      Object.defineProperty(rosterInput, 'files', { value: [bigFile], configurable: true });
      rosterInput.dispatchEvent(new window.Event('change'));
      expect(readCalled).toBe(false);
      expect(status.textContent).toContain('2 MB');

      const driveInput = doc.getElementById('drive-file');
      const many = Array.from({ length: 55 }, (_, i) => ({ name: 'file-' + i + '.html', size: 100 }));
      Object.defineProperty(driveInput, 'files', { value: many, configurable: true });
      driveInput.dispatchEvent(new window.Event('change'));
      expect(doc.getElementById('drive-file-status').textContent).toContain('first 50 of 55');
    } finally { window.close(); }
  });

  it('rejects damaged-CRC ZIP entries in packets-qr.js before attaching keys', async () => {
    const { window } = new JSDOM(read('packets-qr.html'), {
      url: 'https://example.test/packets-qr.html', runScripts: 'outside-only',
      beforeParse(w) { Object.defineProperty(w, 'crypto', { value: webcrypto, configurable: true }); }
    });
    try {
      for (const s of ['packets_qr_crypto.js', 'word_sounds_take_home_loader.js', 'packets_zip.js', 'packets-qr.js']) {
        window.eval(read(s));
      }
      window.document.dispatchEvent(new window.Event('DOMContentLoaded'));
      window.document.getElementById('make-key').click();

      const z = zip.create();
      z.add('sample.html', quiz.buildOfflineStudentQuizHtml('Demo', sample, { verifyCore: core }));
      const buf = Buffer.concat(z.finish());
      // Flip one byte inside the stored HTML payload so CRC-32 no longer matches
      const idx = buf.indexOf(Buffer.from('Demo'));
      expect(idx).toBeGreaterThan(0);
      buf[idx] ^= 0x01;

      const badZipFile = {
        name: 'corrupt-pack.zip',
        size: buf.length,
        arrayBuffer: async () => buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength),
      };
      const input = window.document.getElementById('seal-files');
      Object.defineProperty(input, 'files', { value: [badZipFile], configurable: true });
      input.dispatchEvent(new window.Event('change'));
      await new Promise((r) => setTimeout(r, 40));
      expect(window.document.getElementById('seal-list').textContent).toContain('CRC check failed');
      expect(window.document.getElementById('seal-download').hidden).toBe(true);
    } finally { window.close(); }
  });
});
