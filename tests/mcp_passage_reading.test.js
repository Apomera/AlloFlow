import {describe,it,expect} from 'vitest';
import {createRequire} from 'node:module';
import {createHash} from 'node:crypto';
const require=createRequire(import.meta.url);
const Reader=require('../desktop/mcp/remediation_udl_reader_bar.cjs');
const Source=require('../desktop/mcp/remediation_reading_source.cjs');
const {JSDOM}=require(require.resolve('jsdom',{paths:[require('node:path').resolve('desktop/mcp/runtime'),process.cwd()]}));
const cues=[{text:'$1.25 is the amount.',start:0,end:10},{text:'Another passage.',start:10,end:22}];
const voices={tracks:[
  {id:'accessible',audioSrc:'spoken.mp3',cues},
  {id:'natural',audioSrc:'voice.mp3',cues}
]};
const legacy='<section data-allo-audio-bar="1"><b>Piper</b><a href="audio.mp3">Download</a><a href="read.epub">Book</a><audio controls src="audio.mp3"></audio></section>';
const base='<html lang="en"><head><title>Budget</title></head><body><main>'+legacy+'<h1>Budget</h1><h2>$1.25 is the amount.</h2><p>Another passage.</p></main></body></html>';
describe('Passage navigation and preservation',()=>{
 it('retains every grapheme in long readings, captions, amounts, dates, table cells and blank form labels',()=>{
  const text='पाठ '.repeat(126)+'🎧'.repeat(181)+' $0.10';
  const doc='<nav>Skip</nav><main><div data-allo-review-banner><p>Staff instructions</p></div>'+legacy+
   '<p>'+text+'</p><p>R&amp;D</p><table><tr><th>W</th><th>T</th></tr><tr><td>1</td><td>2</td></tr></table>'+
   '<p hidden>Hidden</p><img alt="A map"><label for="n">Name</label><input id="n" value="Private">'+
   '<textarea>Answer</textarea><select><option>Yes</option><option>No</option></select>'+
   '<ul><li>One<ul><li>Two</li></ul></li></ul>'+Array.from({length:201},(_,i)=>'<p>Item '+i+'</p>').join('')+'</main>';
  const r=Source.structuredPlan(doc,{language:'hi'});
  expect(r.rows.map(x=>x.text).join('').replace(/\s+/g,'')).toBe((text+'R&DWT12AmapNameYesNoOneTwo'+Array.from({length:201},(_,i)=>'Item'+i).join('')).replace(/\s+/g,''));
  expect(r.rows.every(x=>x.text.length<=340&&!/[\ud800-\udbff]$/.test(x.text))).toBe(true);
  expect(r.rows.filter(x=>x.tableStart)).toHaveLength(1);
  expect(r.rows.filter(x=>x.tableEnd)).toHaveLength(1);
  expect(r.coverage).toMatchObject({formFields:3,preview:false});
  expect(Source.structuredPlan(doc,{limit:12}).coverage).toMatchObject({preview:true,planned:r.rows.length,selected:12});
  const rows=Source.planReading([text],'hi');
  expect(()=>Source.verifyReading([text],rows.slice(1))).toThrow(/Incomplete/);
 });
 it('puts Gemini first without script, hides only an identical alternate, and preserves other formats on updates',()=>{
  const once=Reader.injectSyncedReadAlongPlayer(base,voices);
  const twice=Reader.injectSyncedReadAlongPlayer(Reader.removeSyncedReadAlongPlayer(once),voices);
  for(const s of [once,twice]){
   const page=new JSDOM(s);
   const d=page.window.document;
   expect(d.querySelector('main audio').getAttribute('src')).toBe('voice.mp3');
   expect(d.querySelector('details[data-allo-voice-choice]').open).toBe(false);
   expect(d.querySelector('details audio').preload).toBe('none');
   expect(d.querySelectorAll('a[href="read.epub"]')).toHaveLength(1);
   expect(d.querySelectorAll('.allo-karaoke')).toHaveLength(1);
   expect(d.querySelector('.allo-karaoke-cue').textContent).toContain('$1.25');
   expect(Reader.computeHtmlProseFingerprint(s)).toBe(Reader.computeHtmlProseFingerprint(base));
   page.window.close();
  }
  const h='c'.repeat(64);
  const d=new JSDOM(Reader.injectSyncedReadAlongPlayer(base,{...voices,audioSha256:h,alternativeSha256:h})).window.document;
  expect(d.querySelectorAll('audio')).toHaveLength(1);
  expect(d.querySelectorAll('a[href="read.epub"]')).toHaveLength(1);
 });
 it('enables passage, heading, clock and keyboard commands, leaves a bookmarked page paused and labels a preview',()=>{
  const errors=[];
  const page=new JSDOM(Reader.injectSyncedReadAlongPlayer(base,{...voices,coverage:{preview:true}}),{
   url:'https://sample.test/doc?at=12',runScripts:'dangerously',beforeParse(w){w.addEventListener('error',e=>errors.push(e.message));}
  });
  const d=page.window.document;
  expect(d.querySelector('[data-allo-audio-preview]').textContent).toMatch(/Partial/);
  expect(d.querySelector('audio').paused).toBe(true);
  const field=d.querySelector('.allo-seek-search');
  expect(field.value).toBe('0:12');
  expect(d.querySelector('.allo-seek-select option:last-child').value).toBe('0');
  field.value='7:88';field.dispatchEvent(new page.window.Event('input'));
  expect(d.querySelector('.allo-seek-go').disabled).toBe(true);
  field.value='passage';field.dispatchEvent(new page.window.Event('input'));
  expect(d.querySelectorAll('.allo-karaoke-cue:not([hidden])')).toHaveLength(1);
  expect(errors).toEqual([]);
  page.window.close();
 });
 it('pins only the fixed offline script and uses delivered MP3 duration including encoder padding',()=>{
  const passive='<html><head><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; base-uri \'none\'; form-action \'none\'; object-src \'none\'; img-src data:; style-src \'unsafe-inline\'; media-src \'self\'; font-src data:"></head><body><section aria-label="Narration"><p>Narration</p><audio controls="" src="doc%20en.mp3"></audio></section><main><p>Example</p></main></body></html>';
  const plan={lang:'en',segments:cues.map((c,i)=>({id:'n'+i,segmentId:'seg'+i,text:c.text}))};
  const coverage=plan.segments.map((s,i)=>({targetId:s.id,segmentId:s.segmentId,startSeconds:i*10,durationSeconds:10,mp3DurationSeconds:10.12}));
  const result=Reader.timedReadAlong(passive,plan,coverage,'natural');
  const page=new JSDOM(result);
  const d=page.window.document,script=d.querySelector('script').textContent;
  const hash=createHash('sha256').update(script).digest('base64');
  expect(d.querySelector('meta').content).toContain("script-src 'sha256-"+hash+"'");
  expect(d.querySelectorAll('audio')).toHaveLength(1);
  expect(d.querySelectorAll('.allo-karaoke-cue')[1].getAttribute('href')).toBe('doc%20en.mp3#t=10.12');
  expect(()=>Reader.timedReadAlong(passive,plan,coverage.slice(1),'natural')).toThrow();
  expect(()=>Reader.timedReadAlong(passive,plan,[...coverage].reverse(),'natural')).toThrow();
  page.window.close();
 });
});
