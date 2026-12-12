'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const lessons=require('./lessons.cjs'),math=require('./worksheet_math.js');
const sheets=require('./worksheet_engine.js')(lessons,math);
const view=require('./worksheet_view.js'),digital=require('./digital_sheet.js');
const {restore,generate,plan}=sheets;
const sample=require('./digit_sample.cjs')(sheets);
const assets={css:'',player:'',hash:''};
const setup=(delta,raw=sample)=>({...raw,digital:{...raw.digital,...delta}});
const show=raw=>digital.file(plan(raw),view,assets);
test('Screen settings change the view without changing questions, print pages, support matching or the student return',()=>{
 let checked=0;
 for(const size of ['standard','large']){
  const original=plan({...sample,size});
  const identity=digital.responseShape(original,view),print=view.pages(original),key=view.pages(original,true);
  for(const textSize of ['auto','normal','large','xl'])for(const theme of ['contrast','dark','paper'])
   for(const words of [false,true])for(const spaced of [false,true]){
    const settings={textSize,dark:theme==='dark',contrast:theme==='contrast',words,spaced};
    const raw=setup(settings,original.s),next=plan(raw),doc=digital.file(next,view,assets);
    const chosen=textSize==='auto'?(size==='large'?'large':'normal'):textSize;
    assert.equal(next.code,original.code);
    assert.deepEqual(restore(next.s),next.s);
    assert.deepEqual(digital.responseShape(next,view),identity);
    assert.equal(view.pages(next),print);assert.equal(view.pages(next,true),key);
    assert.ok(doc.includes('data-size="'+chosen+'" data-theme="'+theme+'"'));
    assert.ok(doc.includes('<option value="'+theme+'" selected>'));
    assert.ok(doc.includes('<option value="'+chosen+'" selected>'));
    assert.equal(doc.includes('id="word-mode" checked'),words);
    assert.equal(doc.includes('id="spaced" checked'),spaced);
    ++checked;
   }
 }
 assert.equal(checked,96);
});
test('Earlier setups have safe defaults and cannot smuggle untrusted display attributes',()=>{
 const older={...sample,version:'alloflow-math-worksheet/22'};
 assert.equal(show(older),show(sample));
 for(const option of [{textSize:'xl'},{dark:false},{words:true},{spaced:false}])assert.throws(()=>restore(setup(option,older)));
 for(const invalid of [{textSize:'medium'},{textSize:'"><script>'},{dark:1},{words:'yes'},{spaced:0},{contrast:true,dark:true}])
  assert.throws(()=>plan(setup(invalid)));
 const bare=generate(sheets.base('bridge'));
 const defaults={single:false,contrast:false,work:'optional',textSize:'auto',dark:false,words:false,spaced:false};
 assert.equal(restore(setup(defaults,bare)).digital,undefined);
 const single=plan(setup({...defaults,words:true},bare));
 assert.deepEqual(single.s.digital,{single:false,contrast:false,work:'optional',words:true});
});
test('Teacher-selected display preferences survive a pasted list, versions and fresh independent work',()=>{
 const display={textSize:'xl',dark:true,spaced:true,words:true};
 const verify=s=>{for(const [k,v] of Object.entries(display))assert.equal(s.digital[k],v)};
 const fromList={...sheets.base('bridge'),source:'own',example:'',lines:'8 + 5\n17 - 9',digital:{single:true,work:'off',contrast:false,...display}};
 verify(sheets.editable(fromList));
 const raw=generate({...sheets.base('bridge'),copies:3,digital:{...fromList.digital,aids:'ask'}});
 const follow=require('./worksheet_return.js')(sheets,view,digital);
 for(const v of sheets.versions(raw)){
  verify(v.s);
  for(const mode of ['request','alone','fresh'])verify(follow.createPractice(v,[0,1],mode));
 }
});
test('Only the teacher shell can start an embedded preview. Student pages keep the standalone inline script hash',()=>{
 const files=new Map(),all=require('./build_worksheets.cjs')(files,lessons);
 const hash=text=>createHash('sha256').update(text).digest('base64');
 const builder=files.get('Worksheets.html');
 assert.match(builder,/frame-src blob:/);assert.match(builder,/worksheet-preview-exit/);
 for(const {html} of all){
  const doc=files.get(html),player=doc.slice(doc.indexOf('<script>')+8,doc.lastIndexOf('</script>'));
  assert.ok(doc.includes("script-src 'sha256-"+hash(player)+"'"));
  assert.doesNotMatch(doc,/worksheet-preview-exit|window\.parent|frame-src|test-slot|<iframe|start-display|find-on-sheet|<script src=/i);
 }
});
