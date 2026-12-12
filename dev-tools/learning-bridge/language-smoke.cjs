// Compare both instruction cues to the release banks and exercise the optional
// language controls with generated practice files. No actual student data.
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('playwright'),{pathToFileURL}=require('node:url');
const root=path.resolve(process.argv[2]),verify=require(path.join(root,'packets_verify_core.js'));
const zip=require(path.join(root,'packets_zip.js')),text=require(path.join(root,'library-text.js'));
const banks=Object.fromEntries([...fs.readFileSync(path.join(root,'packets-make.js'),'utf8')
  .matchAll(/lang: '([a-z]+)', name: '([^']+)', url: '(audio_bank_directions_[\w]+\.json)'/g)].map(([,c,,file])=>[c,require(path.join(root,file))]));
assert.equal(text.codes.length,22);
assert.deepEqual(Object.keys(banks).sort(),[...text.codes].sort());
const file=code=>'word_sounds'+(banks[code]?'_'+code:'')+'.html';
const bytes=code=>fs.readFileSync(path.join(root,'practice',file(code)));
const baseline=verify.readParts(bytes('en')).lesson;
for(const [code,bank] of Object.entries(banks)){
  const data=bytes(code),lesson=verify.readParts(data).lesson,report=verify.verifyPacket(data);
  assert(report.ok&&report.result==='closed'&&report.script.verdict==='agree',code);
  assert.deepEqual(lesson.bilingual.codes,[code]);
  assert.equal(lesson.helpPlan.mode,'practice');assert(!lesson.submit);
  for(const [i,field,cue] of [[0,'instruction','inst_blending'],[1,'promptAudio','inst_rhyming']]){
    const items=lesson.blocks[i].items;
    assert.equal(items.length,6);
    for(const [j,item] of items.entries()){
      const original=baseline.blocks[i].items[j];
      assert(lesson.audio[item[field]]===bank.instructions[cue],code+' '+cue);
      assert.equal(item.word,original.word);assert.equal(item.target,original.target);
      assert(lesson.audio[item.wordAudio]===baseline.audio[original.wordAudio],code+' word changed');
    }
  }
}
async function run(browser,home){
  const errors=[],ctx=await browser.newContext({offline:home.startsWith('file:'),viewport:{width:320,height:800}});
  ctx.on('page',p=>{p.setDefaultTimeout(14000);p.on('pageerror',e=>errors.push(e.message))});
  ctx.on('request',r=>{if(/^https?:/.test(r.url())&&new URL(r.url()).origin!==new URL(home).origin)errors.push(r.url())});
  const p=await ctx.newPage(),packet=await ctx.newPage();
  await p.goto(home);await p.waitForSelector('#library article');
  const fit=async page=>assert.deepEqual(await page.evaluate(()=>[document.documentElement,...document.querySelectorAll('#library article,dialog[open]')]
    .filter(e=>e.clientWidth&&e.scrollWidth>e.clientWidth+1).map(e=>[e.id,e.clientWidth,e.scrollWidth])),[]);
  assert.equal(await p.locator('#activityLocale option').count(),23);
  for(const [index,code] of text.codes.entries()){
    await p.selectOption('#activityLocale',code);
    const sheets=await p.locator('#studentSet option[data-number]').evaluateAll(list=>list.filter(o=>o.dataset.number).map(o=>({
      number:o.dataset.number,title:o.textContent,lang:o.lang
    })));
    for(const sheet of sheets){
      assert(sheet.title.startsWith(sheet.number+' · ')&&sheet.title.length>6);
      assert.equal(sheet.lang,code);
    }
    if(sheets.length)assert.equal(new Set(sheets.map(s=>s.title.slice(6))).size,sheets.length);
    await p.fill('#activityQuery',text.titles.word_sounds[index]);
    const translated=p.locator('#activityList .activityTranslation');
    assert.equal(await translated.count(),1);
    assert.equal(await translated.innerText(),text.titles.word_sounds[index]);
    assert.equal(await translated.getAttribute('dir'),['ar','fa','ps','ur'].includes(code)?'rtl':'ltr');
    assert(await translated.evaluate(e=>parseFloat(getComputedStyle(e).fontSize)>=18));
    assert.equal(await p.inputValue('#activityVoice'),banks[code]?code:'en');
    assert.equal(await p.getAttribute('#activityList a','href'),'practice/'+file(code));
    await fit(p);
    await p.click('#activityToggle');
    assert(!await translated.count());assert.equal(await p.inputValue('#activityVoice'),banks[code]?code:'en');
    await p.click('#activityToggle');await p.fill('#activityQuery','');
    if(!banks[code]||!home.startsWith('file:'))continue;
    await packet.goto(new URL('practice/'+file(code),home).href);
    const native=packet.locator('[data-bilingual-lang="'+code+'"]:visible').first();
    await native.waitFor();
    const banner=packet.locator('[data-bilingual-banner="start"][lang="'+code+'"]');
    assert(await banner.isVisible(),code);
    await fit(packet);
    await native.click();assert(!await banner.isVisible(),code);
    await native.click();assert(await banner.isVisible(),code);
    const durations=await packet.evaluate(async clips=>{
      const context=new AudioContext();
      try{
        const lengths=[];
        for(const src of clips){
          const data=Uint8Array.from(atob(src.split(',')[1]),c=>c.charCodeAt(0));
          const decoded=await context.decodeAudioData(data.buffer);
          assertAudible(decoded);
          lengths.push(decoded.duration);
        }
        return lengths;
      }finally{await context.close()}
      function assertAudible(track){if(!track.getChannelData(0).some(x=>Math.abs(x)>.001))throw Error('Silent recording')}
    },[banks[code].instructions.inst_blending,banks[code].instructions.inst_rhyming]);
    assert(durations.every(d=>d>.25&&d<45),code);
  }
  await p.setViewportSize({width:1024,height:840});
  await p.locator('nav').getByText('Families',{exact:true}).click();
  await p.selectOption('#activityLocale','fa');
  await p.fill('#activityQuery','rhyming');await p.selectOption('#activityVoice','ps');
  assert.equal(await p.getAttribute('#activityList a','href'),'practice/'+file('ps'));
  await p.click('#activityList .activityGuide');
  assert.equal(await p.inputValue('#guideLang'),'ps');
  for(const lang of ['ps','uk','zh','ur','ne','tl']){
    await p.selectOption('#guideLang',lang);
    const [d]=await Promise.all([p.waitForEvent('download'),p.click('#guideZip')]);
    const files=zip.readZip(fs.readFileSync(await d.path()));
    assert.deepEqual(files.map(f=>f.name),['Start-here.html',file(lang)]);
    assert(files.every(f=>f.crcOk));
    assert(Buffer.from(files[1].bytes).equals(bytes(lang)));
    assert(Buffer.from(files[0].bytes).toString().includes('lang="'+lang+'"'));
  }
  await p.click('#guideClose');
  await p.click('#settings');await p.click('#hear');await p.selectOption('#language','es');
  assert.equal(await p.getAttribute('#soundFull','href'),'practice/'+file('es'));
  await p.click('#toggle');assert(!await p.isVisible('#translation'));
  await p.click('#soundRhyme');
  await p.click('#slowVoice');
  await p.click('#voiceSize');
  await p.setViewportSize({width:320,height:800});
  assert(!await p.isVisible('#translation'));
  await p.click('#toggle');
  assert(await p.locator('#translation').evaluate(el=>parseFloat(getComputedStyle(el).fontSize)>=28));
  const qa=process.env.LAB_QA_DIR;
  for(const code of text.codes){
    await p.selectOption('#language',code);
    assert.equal(await p.getAttribute('#soundFull','href'),'practice/'+file(code));
    const sound=await p.locator('#sound audio').evaluate(el=>[el.src,el.playbackRate]);
    assert(sound[0]===banks[code].instructions.inst_rhyming,code+' correct rhyme cue');
    assert.equal(sound[1],.8);
    assert.equal(await p.textContent('#translation'),banks[code].texts.instructions.inst_rhyming);
    assert.equal(await p.getAttribute('#translation','dir'),['ar','ps','fa','ur'].includes(code)?'rtl':'ltr');
    await fit(p);
  }
  await p.selectOption('#language','ur');
  await p.click('#soundBlend');
  await p.locator('#sound audio').evaluate(async a=>{await a.play();a.pause()});
  assert(await p.locator('#sound audio').evaluate(a=>a.duration>0&&a.playbackRate===.8));
  if(qa&&home.startsWith('file:'))await p.screenshot({path:path.join(qa,'voice-ur.png')});
  await p.setViewportSize({width:1200,height:850});
  await p.selectOption('#language','uk');
  if(qa&&home.startsWith('file:'))await p.screenshot({path:path.join(qa,'voice-uk.png')});
  await p.click('#soundSend');
  assert.equal(await p.inputValue('#guideLang'),'uk');
  assert.match(await p.innerText('#guideAudioType'),/Ukrainian/);
  const [audioZip]=await Promise.all([p.waitForEvent('download'),p.click('#guideZip')]);
  const saved=fs.readFileSync(await audioZip.path()),entries=zip.readZip(saved);
  assert.deepEqual(entries.map(f=>f.name),['Start-here.html',file('uk')]);
  assert(entries.every(f=>f.crcOk));
  assert(Buffer.from(entries[1].bytes).equals(bytes('uk')));
  if(qa&&home.startsWith('file:'))fs.writeFileSync(path.join(qa,'Word-Sounds-Ukrainian.zip'),saved);
  assert.deepEqual(errors,[]);
  await ctx.close();
  console.log('PASS',new URL(home).protocol,'22 translated library choices, search and visibility, 22 recorded language variants, family language switching');
}
(async()=>{
  const b=await chromium.launch({channel:'chrome'});
  try{for(const home of [pathToFileURL(path.join(root,'index.html')).href,process.argv[3]].filter(Boolean))await run(b,home)}
  finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
