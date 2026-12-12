// Test the real Word Sounds maker on a local Lab server. No external services.
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const root=path.resolve(process.argv[2]),home=new URL(process.argv[3]);
assert.equal(home.hostname,'127.0.0.1');
const verify=require(path.join(root,'packets_verify_core.js'));
const codes=['uk','ru','hi','bn','ur','ne','ko','tl','es','pt','fr','ar','vi','zh','so','ht','sw','fa','ln','rw','rn','ps'];
const bankName=code=>'audio_bank_directions_'+(code==='pt'?'pt_br':code)+'.json';
const banks=new Map(codes.map(code=>[code,require(path.join(root,bankName(code)))]));
const allClips=bank=>['instructions','isolation','teach'].flatMap(group=>Object.values(bank[group]));
async function decode(page){
  let checked=0;
  for(const [code,bank] of banks){
    const all=allClips(bank);
    assert.equal(all.length,48,code);
    const {shortest,longest}=await page.evaluate(async files=>{
      const ctx=new OfflineAudioContext(1,1,24000);
      let shortest=Infinity,longest=0;
      for(const [i,uri] of files.entries()){
        const bytes=Uint8Array.from(atob(uri.split(',')[1]),c=>c.charCodeAt(0));
        const decoded=await ctx.decodeAudioData(bytes.buffer);
        if(!decoded.getChannelData(0).some(v=>Math.abs(v)>.001))throw Error('Silent recording '+i);
        shortest=Math.min(shortest,decoded.duration);longest=Math.max(longest,decoded.duration);
      }
      return {shortest,longest};
    },all);
    assert(shortest>.2&&longest<45,code);
    checked+=all.length;
    console.log('Decoded',code,all.length,shortest.toFixed(2),'-',longest.toFixed(2),'seconds');
  }
  return checked;
}
async function exercise(ctx){
  const p=await ctx.newPage(),requests=[],errors=[];
  const duration=await decode(p);
  ctx.on('page',tab=>tab.on('pageerror',e=>errors.push(e.message)));
  p.on('pageerror',e=>errors.push(e.message));
  ctx.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())});
  ctx.on('request',r=>{
    const name=new URL(r.url()).pathname.split('/').pop();
    if(name.startsWith('audio_bank_directions_'))requests.push(codes.find(code=>bankName(code)===name)||name);
    if(/^https?:/.test(r.url())&&new URL(r.url()).origin!==home.origin)errors.push(r.url());
  });
  await p.goto(new URL('packets-make.html',home).href);
  await p.click('#quick-make');
  await p.click('#home-language-choices>summary');
  const checkbox=code=>p.locator('#bilingual-langs input[type=checkbox][value="'+code+'"]');
  let prior;
  const packet=await ctx.newPage();
  // Observe real playback, including detached Audio instances. Keep the test tab quiet.
  await packet.addInitScript(()=>{
    const play=HTMLMediaElement.prototype.play;
    window.played=[];
    HTMLMediaElement.prototype.play=function(...args){
      this.muted=true;
      this.addEventListener('playing',()=>window.played.push(this.currentSrc||this.src),{once:true});
      return play.apply(this,args);
    };
  });
  for(const [i,code] of codes.entries()){
    if(prior)await checkbox(prior).uncheck();
    await checkbox(code).check();
    assert.deepEqual(requests,codes.slice(0,i),'No prefetch or unrelated banks');
    await p.check('#f-spoken-directions-'+code);
    assert(await p.isVisible('#spoken-directions-review'));
    await p.waitForSelector('#save:visible,#build-problem:visible');
    assert(await p.isVisible('#save'),await p.innerText('#build-problem-text'));
    const [d]=await Promise.all([p.waitForEvent('download'),p.click('#save')]);
    const file=fs.readFileSync(await d.path());
    const result=verify.verifyPacket(file);
    assert(result.ok&&result.result==='closed'&&result.script.verdict==='agree',code);
    const lesson=verify.readParts(file).lesson;
    assert.deepEqual(lesson.bilingual.codes,[code]);
    // Quick practice includes word pictures. A broken mirror used to drop them silently.
    const illustrated=lesson.blocks.flatMap(block=>block.items).filter(item=>item.wordPicture);
    assert(illustrated.length&&illustrated.every(item=>lesson.images?.[item.wordPicture]),'Missing picture support '+code);
    const clips=new Set(Object.values(lesson.audio));
    assert(clips.has(banks.get(code).instructions.inst_blending),'Actual blending direction '+code);
    for(const [other,data] of banks)if(other!==code)assert(!clips.has(data.instructions.inst_blending),other);
    assert.deepEqual(requests,codes.slice(0,i+1));
    console.log('Downloaded and verified',code,file.length,'bytes');
    await ctx.setOffline(true);
    try{
      // The Playwright temporary download has no extension. Chrome needs the .html for an offline open.
      const target=(await d.path())+'.html';
      await d.saveAs(target);
      if(code==='uk'&&process.env.LAB_QA_DIR)await d.saveAs(path.join(process.env.LAB_QA_DIR,'Fictional-maker-uk.html'));
      await packet.goto(require('node:url').pathToFileURL(target).href);
      const banner=packet.locator('[data-bilingual-banner="start"][lang="'+code+'"]');
      await banner.first().waitFor({state:'visible'});
      const toggle=packet.locator('[data-bilingual-lang="'+code+'"]:visible').first();
      await toggle.click();
      assert(!await banner.first().isVisible(),code);
      await toggle.click();
      assert(await banner.first().isVisible(),code);
      if(!await packet.locator('#learner-name').isVisible())await packet.locator('[data-name-mode]').first().click();
      await packet.fill('#learner-name','Fictional example');
      await packet.press('#learner-name','Enter');
      const expected=allClips(banks.get(code)).filter(uri=>clips.has(uri));
      await packet.waitForFunction(list=>window.played.some(uri=>list.includes(uri)),expected,{timeout:24000});
      console.log('Played selected direction offline',code);
      await packet.goto('about:blank');
    }finally{await ctx.setOffline(false)}
    prior=code;
  }
  assert.deepEqual(errors,[]);
  console.log('PASS',duration,'audible recordings,',codes.length,'complete maker downloads, offline playback and translation controls');
}
(async()=>{
  const browser=await chromium.launch({channel:'chrome',headless:true});
  try{
    const ctx=await browser.newContext();
    ctx.setDefaultTimeout(65000);
    await exercise(ctx);
  }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
