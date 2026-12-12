'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const lessons=require('./lessons.cjs'),math=require('./worksheet_math.js'),view=require('./worksheet_view.js');
const sheets=require('./worksheet_engine.js')(lessons,math),digital=require('./digital_sheet.js');
const review=require('./worksheet_return.js')(sheets,view,digital);
const Zip=require('jszip'),make=require('./worksheet_files.js');
const css='/* paper */',assets={css:'/* student */',player:'/* public */',hash:''};
const program='/* clean editor */',shell=['<!doctype html><html><body>','</body></html>'];
const files=make({sheets,view,digital,assets,css,Zip,program,shell});
const pairs=require('./comparison_lesson.js')(sheets,math);
const sample=()=>sheets.versions(pairs.build({...pairs.defaults('columns'),copies:6}));
const all=[0,1,2,3,4,5];
const read=async out=>Zip.loadAsync(out.data,{checkCRC32:true});
const packed=html=>html.split('<template id="local-worksheet">')[1].split('</template>')[0];
const clone=x=>JSON.parse(JSON.stringify(x));

test('Student bundles use the two normal student renderers and only the versions requested',async()=>{
 const plans=sample(),before=clone(plans[0].s);
 for(const format of ['digital','print','both']){
  const indices=format==='both'?all:[0,3,5],options={who:'students',format,indices};
  const out=await files.archive(plans,options),zip=await read(out);
  const entries=Object.values(zip.files);
  assert.equal(entries.length,(format==='both'?2:1)*indices.length);
  assert.deepEqual(entries.map(f=>f.name),files.describe(plans,options).targets.map(t=>t.name));
  for(const entry of entries){
   const m=entry.name.match(/^Math-V([1-6])-([0-9A-Z]{7})-(digital|print)\.html$/);
   const i=+m[1]-1,p=plans[i];assert.ok(indices.includes(i));assert.equal(m[2],p.code);
   const html=await entry.async('string');
   assert.equal(html,m[3]==='digital'?digital.file(p,view,assets):view.file(p,false,css));
   assert.doesNotMatch(html,/teacher key|return-file|local-worksheet|clean editor|math-teacher\/1/i);
  }
 }
 assert.deepEqual(plans[0].s,before);
});
test('The teacher copy reopens all the versions at the chosen one. File bytes are stable across repeated downloads',async()=>{
 const plans=sample(),options={who:'teacher',selected:4,indices:[2]};
 const archive=await files.archive(plans,options),zip=await read(archive);
 assert.match(archive.name,/^PRIVATE-/);assert.equal(Object.keys(zip.files).length,8);
 const editor=await zip.file('PRIVATE-Open-worksheet.html').async('string');
 assert.equal(editor,files.editor(plans,4));
 const input=files.decode(packed(editor));assert.equal(input.selected,4);
 assert.deepEqual(input.setup,plans[0].s);
 const reopened=sheets.versions(input.setup);assert.equal(files.editor(reopened,4),editor);
 const setup=await zip.file('Worksheet-'+plans[0].code+'.json').async('string');
 assert.deepEqual(JSON.parse(setup),input.setup);
 for(const p of reopened){
  const key=await zip.file('PRIVATE-Math-V'+p.number+'-'+p.code+'-key.html').async('string');
  assert.equal(key,view.file(p,true,css));
 }
 assert.deepEqual((await files.archive(reopened,options)).data,archive.data);
});
test('Text, keys and explanations stay in their intended file. Markup and Unicode survive the setup round trip',async()=>{
 const title='A < B &amp; café 🧩',question='</template><script>unwanted()</script> ?';
 const row=[0,0,0,true,{id:'written',question,answer:'PRIVATE_ANSWER',reason:'PRIVATE_REASON',mat:'none',tip:'',
  prompts:[{q:'What do you see?',answer:'PRIVATE_STEP'}]}];
 const setup={...sheets.base('groups'),title,count:1,items:[row],support:'plain',response:'OMIT_UNRELATED'};
 const plans=sheets.versions(setup);plans[0].studentNotes='OMIT_RESPONSE';
 const html=files.editor(plans);assert.doesNotMatch(html,/OMIT_|<script>unwanted/);
 assert.equal((html.match(/<script>/g)||[]).length,1);assert.match(html,/PRIVATE_ANSWER/);
 const data=packed(html);assert.doesNotMatch(data,/[<>&]/);
 const restored=files.decode(data).setup;assert.equal(restored.title,title);
 assert.equal(restored.items[0][4].question,question);
 const student=await read(await files.archive(plans,{who:'students',indices:[0],format:'both'}));
 for(const entry of Object.values(student.files)){
  const content=await entry.async('string');
  assert.doesNotMatch(content,/PRIVATE_|OMIT_|<script>unwanted/);
  assert.match(content,/&lt;script&gt;unwanted/);
 }
});
test('Names cannot make directories. Duplicate codes retain distinct files and empty or malformed exports stop',async()=>{
 assert.equal(files.label('.../...\\...'),'Math');assert.equal(files.label('  Week  2. '),'Math-Week-2');
 assert.equal(files.label('数学 / ①'),'Math-数学-1');assert.equal(files.label('a'.repeat(500)).length,35);
 const setup=sheets.editable(sheets.generate({...sheets.base('columns'),copies:6}));
 setup.items.forEach(t=>t[3]=true);
 const plans=sheets.versions(setup),base={who:'students',format:'digital',indices:all,prefix:'../測試/?**:..'};
 assert.equal(new Set(plans.map(p=>p.code)).size,1);
 const zip=await read(await files.archive(plans,base));
 assert.equal(Object.keys(zip.files).length,6);
 for(const name of Object.keys(zip.files))assert.match(name,/^Math-測試-V[1-6]-[A-Z0-9]+-digital\.html$/);
 for(const opt of [{who:'private'},{format:'key'},{format:null},...[[0,0],[-1],[],[1,0],[6],['1'],null].map(indices=>({indices}))]){
  assert.throws(()=>files.describe(plans,{...base,...opt}));
 }
});
test('Damaged teacher records with a different code, version count or digital support never open as the saved assignment',()=>{
 const plans=sample(),html=files.editor(plans),record=JSON.parse(packed(html));
 for(const key of [{format:'unknown'},{selected:7},{selected:'0'},{setup:{}},{versions:[]},
  {setup:{...record.setup,copies:1}},{setup:{...record.setup,digital:{single:true,contrast:false,work:'off'}}}]){
  assert.throws(()=>files.decode(JSON.stringify({...record,...key})));
 }
 for(const index of [8,-1,'2','length',1.3,null])assert.throws(()=>files.editor(plans,index));
 const first=record.versions[0];first[1]='FAKE';
 assert.throws(()=>files.decode(JSON.stringify(record)));
 const pasted={...sheets.base('bridge'),source:'own',lines:'6 + 9\n12 / 3 | Share 12 tiles among three groups. How many in each?',example:'2 x 4'};
 const q=sheets.versions(pasted);assert.deepEqual(files.decode(packed(files.editor(q))).setup,q[0].s);
});
