import {afterEach,describe,expect,it} from 'vitest';
import {createRequire} from 'node:module';
import {createHash} from 'node:crypto';
import fs from 'node:fs';
import {JSDOM} from 'jsdom';

const require=createRequire(import.meta.url);
const trail=require('../packets_story_trail.js');
const bank=require('../packets_story_trail_kokoro_bank.js');
const ids=Object.keys(trail.SOUND_STORIES);
const read=path=>fs.readFileSync(path,'utf8');
const windows=[];
function page(html='<main id="st-app"></main>', hash='') {
  const {window}=new JSDOM(html,{url:'https://packets.test/packets-story-trail.html'+hash,runScripts:'outside-only'});
  windows.push(window);
  return window;
}
afterEach(()=>{
  while(windows.length) windows.pop().close();
});
function mount(cfg={}, student=false, voices=bank, extra={}, hash='') {
  const win=page(undefined,hash), host=win.document.querySelector('#st-app'), played=[];
  win.AlloPacketStoryTrailVoices=voices;
  win.Audio=class extends win.EventTarget {
    constructor(src){ super(); this.src=src; }
    play(){ played.push(this);return Promise.resolve(); }
    pause(){ this.paused=true; }
  };
  const ctrl=trail.mountStoryTrail(host,{initialConfig:cfg,offlineStudent:student,...extra});
  const q=s=>host.querySelector(s), all=s=>[...host.querySelectorAll(s)];
  const use=id=>q('[data-st-practice="'+id+'"]').click();
  const act=id=>q('[data-st-action="'+id+'"]').click();
  return {q,all,use,act,win,ctrl,played};
}
function extract(cfg) {
  const file=trail.buildStandaloneStoryTrailHtml(cfg);
  const data=file.match(/<script>window\.AlloPacketStoryTrailVoices=(\{.*?\});<\/script>/);
  const config=file.match(/<script>\(function\(\)\{var cfg=(\{.*?\});var api=window\./);
  return [JSON.parse(config[1]),JSON.parse(data[1])];
}

describe('A sound change on the page',()=>{
  it('preserves every other sound when replacing, adding or removing one sound',()=>{
    expect(ids).toEqual(['pup','kite','chick','stage','train','bay','camp','parade']);
    const changes=new Set(),positions=new Set();
    for(const story of Object.values(trail.SOUND_STORIES)) {
      expect(story.pages.length).toEqual(2);
      expect(story.endings.length).toEqual(2);
      for(const p of [...story.pages,...story.endings,{pair:story.transfer,end:story.read}]) {
        const pair=trail.storyChallenge(p.pair);
        expect(pair,p.pair).toBeTruthy();
        expect(p.end.toLowerCase().match(/[a-z]+/g)).toContain(pair.to);
        if(p.start)expect(p.start.toLowerCase().match(/[a-z]+/g)).toContain(pair.from);
        const a=trail.soundLabels(pair.from);
        if(pair.operation){
          const short=trail.soundLabels(pair.shorter),long=trail.soundLabels(pair.longer);
          expect(long).toHaveLength(4);expect(short).toHaveLength(3);
          expect(long[pair.index]).toBe(pair.sound);
          expect(long.filter((_,n)=>n!==pair.index)).toEqual(short);
          expect(pair.operation).toBe(pair.from===pair.longer?'remove':'add');
          expect(trail.soundMove(pair.to,pair.from)).toMatchObject({index:pair.index,letter:pair.letter,sound:pair.sound});
          for(const w of [pair.shorter,pair.longer]) expect(bank.words[w]?.startsWith('data:audio/')).toBe(true);
        } else for(const w of [pair.to,pair.foil]) {
          const b=trail.soundLabels(w);
          expect(a).toHaveLength(3);expect(b).toHaveLength(3);
          expect(b.flatMap((v,i)=>a[i]===v?[]:[i])).toEqual([pair.index]);
          expect(bank.words[w]?.startsWith('data:audio/')).toBe(true);
        }
        changes.add(pair.from+'-'+pair.to);positions.add(pair.position);
      }
    }
    expect(changes.size).toBe(40);
    expect([...positions].sort()).toEqual(['first','last','middle','second','third']);
    for(const bad of ['chip ship','log dog','sun sunny','a am','map mapsy','wet vest','cat cat','toString '+String(7)]) {
      expect(trail.soundMove(...bad.split(' '))).toBeNull();
    }
    expect(trail.soundSwap('chip','ship')).toMatchObject({index:0,before:'ch',after:'sh'});
    for(const words of [['box','fox'],['cap','cape'],['see','sea'],['dog','dog'],['bug','man'],['cat','toString']]) {
      expect(trail.soundSwap(...words)).toBeNull();
    }
    expect(trail.storyChallenge('bug rug bud')).toBeNull();
    for(const bad of ['__proto__','prototype','constructor','toString','guess',null,{},['pup']]) {
      expect(trail.soundBookIds(bad)).toEqual([]);
    }
  });
  it('renders a unique illustration, visible without motion, for every change and both endings',()=>{
    const doc=page().document;
    const words=[];
    for(const id of ids){
      const book=trail.SOUND_STORIES[id];
      for(const [i,p] of [...book.pages,...book.endings].entries()) {
        for(const after of [false,true]) {
          const pic=trail.buildSoundScene(doc,id,Math.min(2,i),i===3?1:0,after);
          doc.body.appendChild(pic);
          expect(pic.getAttribute('aria-label')).toBe(after?p.after:p.before);
          expect(pic.querySelectorAll('path').length).toBeGreaterThan(5);
          expect(pic.querySelector('script,image,foreignObject')).toBeNull();
          expect(pic.outerHTML).not.toMatch(/undefined|NaN/);
          expect(pic.dataset.stDrawing).toBe(p.pair.split(' ')[after?1:0]);
          words.push(pic.dataset.stDrawing);
        }
      }
    }
    expect(words).toHaveLength(64);
    const unique=[...doc.querySelectorAll('[id]')].map(el=>el.id);
    expect(new Set(unique).size).toEqual(unique.length);
    for(const node of doc.querySelectorAll('[clip-path], [fill^="url"]')) {
      const ref=(node.getAttribute('clip-path')||node.getAttribute('fill')).slice(5,-1);
      expect(node.closest('svg').querySelector('[id="'+ref+'"]')).toBeTruthy();
    }
  });
  it.each(ids)('lets a learner complete both %s endings, change back, explain why and try a fresh pair',id=>{
    const book=trail.SOUND_STORIES[id], {ctrl,q,all,played,act,use}=mount({soundBook:id});
    const before=ctrl.getCurrentRun();
    act('sound-stories');
    function swap(p) {
      const pair=trail.storyChallenge(p.pair);
      expect(q('.st-draw-live svg').dataset.stDrawing).toBe(pair.from);
      expect(q('.st-mystery').textContent).toEqual('?');
      use('hear-pair');
      expect(played.at(-1).src===bank.words[pair.from]).toBe(true);
      q('[data-st-location="'+pair.index+'"]').click();
      expect(played.at(-1).paused).toBe(true);
      expect(q('.st-swap-active')).toBeNull();
      const rows=all('.st-swap-spelling'),removed=pair.operation==='remove';
      expect(rows[removed?1:0].textContent).toBe(removed?pair.to:pair.from);
      expect(rows[removed?0:1].children[pair.index].textContent).toBe('?');
      expect(q('[data-st-practice=hear-task]')).toBeTruthy();
      q('[data-st-letter="'+(pair.letter||pair.after)+'"]').click();
      expect(q('.st-draw-live svg').dataset.stDrawing).toBe(pair.to);
      expect(q('[data-st-phase=sound-result]')).toBeTruthy();
      use('undo-drawing');
      expect(q('.st-draw-line').textContent).toEqual(p.start);
      use('read-drawing');expect(q('.st-line-current')).toBeTruthy();
      use('draw-again');expect(q('.st-line-current')).toBeNull();
      expect(q('.st-draw-line').textContent).toEqual(p.end);
      use('sound-next');
    }
    book.pages.forEach(swap);
    expect(all('[data-st-ending]')).toHaveLength(2);
    use('choose-ending');swap(book.endings[0]);
    expect(q('.st-sound-reread').textContent).toContain(book.endings[0].end);
    use('new-ending');swap(book.endings[1]);
    const read=q('.st-sound-reread').textContent;
    expect(read).not.toContain(book.endings[0].end);expect(read).toContain(book.endings[1].end);
    use('reread');expect(q('.st-now-reading')).toBeTruthy();
    function answer(i) { all('[data-st-practice=reason]').find(b=>b.textContent===book.answers[i]).click(); }
    answer(2);expect(q('.st-swap-status').textContent).toBe(book.clue);
    expect(q('[data-st-practice=sound-transfer]').hidden).toBe(true);
    answer(0);expect(q('.st-swap-status').textContent).toBe(book.why);
    use('sound-transfer');
    expect(q('.st-swap-spelling').textContent).toBe(book.transfer.split(' ')[0]);
    use('show-swap');
    expect(q('.st-sound-notes').textContent).toContain('Followed a model');
    expect(q('.st-sound-notes').textContent).toContain('after a clue');
    expect(q('.st-draw-line').textContent).toBe(book.read);
    use('finish-sound');
    expect(ctrl.getCurrentRun()).toEqual(before);
    expect(ctrl.getLastResult()).toBeFalsy();
    expect(q('dialog')).toBeNull();
  });
  it('separates kinds of feedback, shows the answer only on request, and interrupts a model',()=>{
    const {q,act,use,played,all}=mount();
    act('sound-stories');use('model-swap');use('hear-model');
    expect(q('.st-swap-active').textContent).toBe('l');
    use('model-done');expect(played.at(-1).paused).toBe(true);
    q('[data-st-sound-book=chick]').click();
    q('[data-st-location="1"]').click();
    expect(q('.st-swap-status').textContent).toMatch(/stays the same/);
    q('[data-st-location="0"]').click();
    q('[data-st-letter=l]').click();
    expect(q('.st-swap-status').textContent).toContain('lip');
    expect(q('.st-swap-status').textContent).not.toContain('Try “sh”');
    use('show-pair');
    expect(all('.st-swap-spelling').map(w=>w.textContent)).toEqual(['chip','ship']);
    use('show-swap');
    expect(q('.st-draw-tag').textContent).toBe('Worked example');
  });
  it('shows both words and cancels the rest of a model if the browser rejects playback',async()=>{
    const {act,use,win,q,all}=mount({soundBook:'pup'});
    act('sound-stories');
    const attempts=[];
    win.Audio=class extends win.EventTarget {
      play(){ attempts.push(this);return Promise.reject(new Error('playback blocked')); }
    };
    use('hear-slow');
    await Promise.resolve();
    expect(attempts).toHaveLength(1);
    expect(win.__stEndSequence).toBeNull();
    expect(win.__stActiveVoice).toBeNull();
    expect(q('.st-swap-status').textContent).toContain('with a partner');
    expect(all('.st-swap-spelling')).toHaveLength(2);
    expect(q('.st-swap-active,.st-audio-playing')).toBeNull();
    expect(q('[data-st-practice=hear-slow]').textContent).toBe('Sound by sound');
    use('show-swap');
    attempts[0].dispatchEvent(new win.Event('ended'));
    expect(q('[data-st-practice=sound-next]')).toBeTruthy();
  });
  it('reports a failed word once and distinguishes it from the reader pressing Stop',()=>{
    const {win,played}=mount();
    const events=[];
    const play=()=>trail.playKokoroSequence(win,[bank.words.pet,bank.words.pat],1,()=>events.push('done'),i=>events.push(i),()=>events.push('fallback'));
    play();trail.stopKokoroVoice(win);
    played[0].dispatchEvent(new win.Event('error'));
    expect(events).toEqual([0,'done']);
    play();
    played[1].dispatchEvent(new win.Event('error'));
    played[1].dispatchEvent(new win.Event('ended'));
    expect(events).toEqual([0,'done',0,'done','fallback']);
    win.Audio=undefined;
    play();
    expect(events.slice(-3)).toEqual([0,'done','fallback']);
    expect(win.__stEndSequence).toBeNull();
    expect(win.__stActiveVoice).toBeNull();
  });
  it('lets a reader finish with printed support when a recording is missing',()=>{
    const {act,use,q}=mount({soundBook:'pup'},true,{words:{},phonemes:{}});
    act('sound-stories');use('hear-pair');
    expect(q('.st-swap-status').textContent).toContain('unavailable');
    expect(q('.st-swap-pair').textContent).toContain('rug');
    expect(q('.st-audio-playing')).toBeNull();
    use('show-swap');use('sound-next');
    expect(q('.st-draw-line').textContent).toContain('cap');
  });
});

describe('Audio, reading and student copies',()=>{
  it('matches each book to its eight-word lesson, while leaving non-book seeds intact',()=>{
    const source=read('packets-story-trail.js');
    const presets=Function('return '+source.match(/var PRESETS = (\{[\s\S]*?\n  \})/)[1])();
    for(const id of ids) {
      const story=trail.SOUND_STORIES[id], cfg=presets[id+'Book'];
      expect(cfg.soundBook).toEqual(id);
      const words=story.pages.concat(story.endings).flatMap(p=>p.pair.split(' ').slice(0,2));
      expect(cfg.words.split(', ')).toEqual(words);
      const need=trail.lessonRecordings(cfg).words;
      expect(new Set(need.map(w=>bank.wordPacks[w]).filter(Boolean))).toEqual(new Set([8]));
      for(const seed of ['sun','moon','stars']) {
        const r=trail.createStoryRun({...cfg,seed,stop1:'train',stop2:'crates'});
        const control=trail.createStoryRun({...cfg,seed,stop1:'train',stop2:'crates',soundBook:''});
        expect(r.scenes).toEqual(control.scenes);
        const bins=r.scenes[1].bins;
        expect(bins.every(b=>b.id.startsWith(id+'Book-'))).toBe(true);
        expect(r.scenes[2].trials.some(t=>t.listenMatch===id+'Book')).toBe(true);
        for(const t of r.scenes[2].trials.filter(t=>t.listenMatch)) {
          const labels=trail.soundLabels(t.word);
          const match=w=>{
            const a=trail.soundLabels(w);
            if(id==='chick')return a.indexOf('sh')===labels.indexOf('sh');
            if(id==='train'||id==='bay')return a.length===labels.length;
            if(id==='camp')return (a.length-a.findIndex(x=>['a','e','i'].includes(x)))===(labels.length-labels.findIndex(x=>['a','e','i','o'].includes(x)));
            if(id==='parade'){
              const group=w=>!w.endsWith('s')?'one':trail.soundLabels(w).at(-1);
              return group(t.word)===group(w);
            }
            const index=id==='kite'?2:1;
            return a[index]===labels[index];
          };
          expect(t.choices.filter(match)).toEqual([t.target]);
        }
      }
    }
  });
  it('gives each new starter its sort on the first trip, including when it is opened from teacher setup',()=>{
    const win=page(read('packets-story-trail.html')), doc=win.document;
    win.eval(read('packets_story_trail.js'));win.eval(read('packets-story-trail.js'));
    doc.dispatchEvent(new win.Event('DOMContentLoaded'));
    const presets=Function('return '+read('packets-story-trail.js').match(/var PRESETS = (\{[\s\S]*?\n  \})/)[1])();
    const path=doc.querySelector('#st-route');
    for(const id of ['sameRime','mixedRime',...ids.map(x=>x+'Book')]){
      const cfg=presets[id],run=trail.createStoryRun(cfg);
      expect(run.route[1]).toBe('crates');
      expect(trail.createStoryRun({...cfg,previousRoute:run.route}).route[1]).toBe('garden');
      expect(trail.createStoryRun({...cfg,stop2:'garden'}).route[1]).toBe('garden');
      const example=trail.modelForTrial(run.scenes[1].trials[0],'phonics');
      path.value='';doc.querySelector('[data-st-preset="'+id+'"]').click();
      const plan=()=>doc.querySelector('.st-teaching-plan').textContent;
      expect(plan()).toContain(example.title);
      path.value='train-garden';path.dispatchEvent(new win.Event('change'));
      expect(plan()).toContain(example.title);
    }
  });
  it('follows the teacher selection in a station link and loads the same supported book',()=>{
    const win=page(read('packets-story-trail.html'),'#soundbook=stage&subject=math&words=3%2B5');
    const doc=win.document;
    win.eval(read('packets_story_trail.js'));
    win.eval(read('packets-story-trail.js'));
    doc.dispatchEvent(new win.Event('DOMContentLoaded'));
    const select=doc.querySelector('#st-sound-book');
    expect(select.options.length).toBe(10);
    expect(select.value).toBe('stage');
    expect(doc.querySelector('[data-st-action=sound-stories]').textContent).toContain('Shadow play');
    doc.querySelector('[data-st-preset=chickBook]').click();
    expect(select.value).toBe('chick');
    expect(doc.querySelector('.st-teaching-plan').textContent).toContain('The chick on the rock');
    const copy=doc.querySelector('#st-copy-link');
    copy.click();
    expect(copy.dataset.stLastLink).toContain('soundbook=chick');
    expect(copy.dataset.stLastLink).not.toContain('learner=');
    select.value='all';select.dispatchEvent(new win.Event('change'));
    copy.click();expect(copy.dataset.stLastLink).toContain('soundbook=all');
    expect(win.AlloPacketStoryTrailVoices).toBeUndefined();
  });
  it('includes all words and sounds for the chosen book even on a math trail, with no other books exposed',()=>{
    const cfg={subject:'math',words:'1+2',soundBook:'kite'};
    const [config,voices]=extract(cfg), before=new Set(trail.soundStoryWords('all'));
    expect(config.soundBook).toBe('kite');
    expect(voices.wordPacks).toBeUndefined();
    for(const word of trail.soundStoryWords('kite')) {
      before.delete(word);
      expect(!!(voices.words[word]||voices.letters[word])).toBe(true);
      expect(trail.soundLabels(word).every(k=>voices.phonemes[k])).toBe(true);
    }
    for(const id of Object.keys(trail.TRAIL_BOOKS))for(const w of trail.storyTokens(id))before.delete(w);
    expect(before.size).toBeGreaterThan(20);
    expect([...before].filter(w=>w!=='one' && w!=='two' && w!=='three' && voices.words[w])).toEqual([]);
    const {act,use,q,all}=mount(config,true,voices);
    act('sound-stories');
    expect(q('.st-reader h2').textContent).toBe('The kite hunt');
    use('sound-shelf');
    expect(all('[data-st-sound-book]').map(b=>b.dataset.stSoundBook)).toEqual(['kite']);
    use('model-swap');use('hear-model');expect(q('.st-swap-active')).toBeTruthy();
    const [blank]=extract({...cfg,soundBook:'constructor'});
    expect(blank.soundBook).toBeUndefined();
    expect(mount(blank,true).q('[data-st-action=sound-stories]')).toBeNull();
  });
  it('opens only the assigned offline book from a cover link, without autoplay or reopening on return',()=>{
    const open=(soundBook,student=true,hash='#sound-stories')=>mount({soundBook},student,bank,{},hash);
    const single=open('chick');
    expect(single.q('dialog h2').textContent).toBe('The chick on the rock');
    expect(single.played).toEqual([]);
    single.use('close');
    expect(single.q('dialog')).toBeNull();
    expect(single.win.document.activeElement.dataset.stAction).toBe('sound-stories');
    single.ctrl.updateConfig({title:'Later'});
    expect(single.q('dialog')).toBeNull();
    const group=open('all');
    expect(group.all('[data-st-sound-book]').map(el=>el.dataset.stSoundBook)).toEqual(ids);
    expect(group.played).toEqual([]);
    expect(open('').q('dialog')).toBeNull();
    expect(open('chick',false).q('dialog')).toBeNull();
    expect(open('chick',true,'#sound-stories=stage').q('dialog')).toBeNull();
    expect(open('chick',true,'').q('dialog')).toBeNull();
  });
  it('tracks one sentence, honors a local recording and preserves the reader’s choice to hide the picture',()=>{
    const sample='data:audio/wav;base64,QUJD';
    const {q,act,use,played,all}=mount({words:'ship,chip',audioClips:{ship:sample},soundBook:'chick'});
    act('sound-stories');
    for(let n=0;n<3;n++){
      if(n===2)use('choose-ending');
      use('show-swap');use('sound-next');
    }
    use('one-line');use('cover-picture');
    expect(q('.st-one-picture').hidden).toBe(true);
    for(let n=0;n<3;n++)use('line-next');
    expect(q('.st-one-picture').hidden).toBe(true);
    const word=all('[data-st-practice=read-word]').find(b=>b.textContent.toLowerCase()==='ship');
    word.click();expect(played.at(-1).src).toBe(sample);
    expect(all('.st-one-focus [data-st-phoneme-tile]').map(b=>b.textContent)).toEqual(['sh','i','p']);
    q('.st-one-focus .st-blend-btn').click();expect(played.at(-1).src===bank.phonemes.sh).toBe(true);
    use('read-sentence');expect(q('.st-line-current')).toBeTruthy();
    use('line-next');expect(q('.st-line-current')).toBeNull();
    expect(played.at(-1).paused).toBe(true);
    use('line-book');expect(q('[data-st-phase=sound-read]')).toBeTruthy();
  });
  it('lets the reader blend a printed word in any original book, then return to the right page',()=>{
    const [cfg,voices]=extract({subject:'math',words:'1+2'});
    const {q,act,all,use}=mount(cfg,true,voices);
    act('bookshelf');
    for(const id of Object.keys(trail.TRAIL_BOOKS)) {
      q('[data-st-book="'+id+'"]').click();
      use('forward');use('one-line');
      const page=trail.TRAIL_BOOKS[id][1];
      expect(q('.st-single-sentence').textContent).toEqual(page.lines[0]);
      all('[data-st-practice=read-word]').find(b=>b.textContent.length>1).click();
      expect(q('.st-one-focus .st-sound-boxes')).toBeTruthy();
      use('line-book');expect(q('.st-book-question').textContent).toContain(page.ask);
      use('back');use('all-books');
    }
  });
});

function shelfMount(words,student=false,options={},voices=bank) {
  const test=mount({words,subject:'phonics',seed:'words'},student,voices,options);
  const {q,win}=test, shelf=q('.st-sound-shelf');
  shelf.open=true;
  shelf.dispatchEvent(new win.Event('toggle'));
  test.study=word=>{
    const find=q('.st-sound-search');
    find.value=word; find.dispatchEvent(new win.Event('input'));
    q('[data-st-study="'+word+'"]').click();
  };
  return test;
}



describe('From a sound change to a story retell',()=>{
  it('keeps the same base sounds for every plural in the three ending groups',()=>{
    for(const [group,count,endings] of [
      ['Plural nouns with a hiss',137,['s']],
      ['Plural nouns with a buzz',185,['z']],
      ['Plural nouns with another syllable',54,['schwa z','i z']]
    ]) {
      const nouns=trail.CLASSROOM_TOPICS[group].split(' ');
      expect(nouns).toHaveLength(count);
      for(const noun of nouns) {
        const addedES=/([sxz]|ch|sh)es$/.test(noun)&&!['horses','roses','sizes'].includes(noun);
        const base=noun.slice(0,addedES?-2:-1);
        const short=trail.soundLabels(base),long=trail.soundLabels(noun);
        expect(!!(bank.words[base]&&bank.words[noun]),noun).toBe(true);
        expect(long.slice(0,short.length),noun).toEqual(short);
        expect(endings,noun).toContain(long.slice(short.length).join(' '));
      }
    }
  });
  it.each(ids)('models the exact %s lesson with playable, aligned sounds in an offline reader',id=>{
    const cfg={soundBook:id,subject:'math',words:'1+2'},[config,voices]=extract(cfg);
    const {act,use,q,all,played,ctrl}=mount(config,true,voices);
    const model=trail.soundExample(id),pair=model.pair;
    act('sound-stories');use('lesson-model');
    expect(q('.st-model-script').textContent).toBe(model.script);
    const target=trail.storyChallenge(trail.SOUND_STORIES[id].pages[0].pair);
    expect(pair.operation).toBe(target.operation);
    expect(pair.to).not.toBe(target.to);
    expect(all('.st-swap-spelling').slice(0,2).map(el=>el.textContent)).toEqual([pair.from,pair.to]);
    use('explain-model');
    expect(played.at(-1).src===bank.questions[model.script.split('. ')[0]+'.']).toBe(true);
    const prompt=played.at(-1);
    const buttons=all('[data-st-hear-tile]');
    expect(buttons).toHaveLength(id==='parade'?14:pair.operation?7:6);
    buttons.forEach(button=>{
      const before=played.length;button.click();
      expect(played.length).toBeGreaterThan(before);
      expect(button.getAttribute('aria-label')).toMatch(/Sound \d in/);
    });
    expect(prompt.paused).toBe(true);
    use('model-done');
    expect(played.at(-1).paused).toBe(true);
    expect(q('[data-st-phase=sound-page]')).toBeTruthy();
    use('hear-task');
    expect(played.at(-1).src===bank.questions[q('.st-swap-question').textContent]).toBe(true);
    expect(ctrl.getLastResult()).toBeFalsy();
  });
  it.each(ids)('uses the actual %s ending for sequencing, evidence and comparison without scoring',id=>{
    const {act,use,q,all,played,ctrl,win}=mount({soundBook:id,seed:'order'});
    const story=trail.SOUND_STORIES[id],before=ctrl.getCurrentRun();
    act('sound-stories');use('story-time');
    const count=part=>(part.start+' '+part.end).match(/[.?!]/g).length;
    for(let i=0;i<story.pages.map(count).reduce((x,y)=>x+y);i++) use('line-next');
    for(const index of [0,1]){
      if(!index) use('choose-ending');
      else use('other-finish');
      for(let i=0;i<count(story.endings[index]);i++)use('line-next');
      expect(q('[data-st-phase=story-tell]')).toBeTruthy();
      use('sequence-story');
      const answers=trail.storyEvidence(id,index);
      expect(answers.answer).toBeGreaterThanOrEqual(0);
      const pages=story.pages.concat([story.endings[index]]);
      expect(all('[data-st-part]').map(a=>a.dataset.stPart)).not.toEqual(['0','1','2']);
      expect(q('[data-st-part="2"] svg').dataset.stDrawing).toBe(trail.storyChallenge(story.endings[index].pair).to);
      use('hear-order');expect(played.at(-1).src===bank.questions['First, tap the picture that starts the story.']).toBe(true);
      use('hear-piece');
      const last=played.at(-1),caption=q('.st-sequence-card .st-order-quote');
      expect(caption.hidden).toBe(false);expect(last.src===bank.books[caption.textContent]).toBe(true);
      for(let i=0;i<2;i++)q('[data-st-part="2"]').click();
      expect(last.paused).toBe(true);expect(q('.st-point-here').dataset.stPart).toBe('0');
      for(let k=0;k<3;k++){
        q('[data-st-part="'+k+'"]').click();
        expect(all('[data-st-picked="1"]')).toHaveLength(k+1);
      }
      expect(win.document.activeElement.dataset.stPractice).toBe('find-clue');
      use('find-clue');
      expect(q('[data-st-practice=compare-endings]').hidden).toBe(true);
      use('read-evidence');
      expect(played.at(-1).src===bank.books[q('.st-choice-quote').textContent]).toBe(true);
      for(let page=0;page<3;page++){
        const text=q('[data-st-clue="'+page+'"] .st-choice-quote').textContent;
        expect(text).toBe(answers.lines[page]);
        expect(pages[page].start+' '+pages[page].end).toContain(text);expect(!!bank.books[text]).toBe(true);
      }
      q('[data-st-clue="2"]').click();
      expect(q('.st-sequence-note').textContent).toBe(story.clue);
      use('hear-evidence');expect(!!win.__stActiveVoice).toBe(true);
      q('[data-st-clue="'+answers.answer+'"]').click();
      expect(q('.st-evidence-page mark').textContent).toBe(answers.lines[answers.answer]);
      expect(q('.st-sequence-note').textContent).toBe(story.why);
      use('read-context');expect(!!win.__stActiveVoice).toBe(true);
      use('compare-endings');expect(played.at(-1).paused).toBe(true);
      expect(all('.st-endings-side .st-ending-text')[0].textContent).toContain(story.endings[index].end);
      expect(all('.st-endings-side .st-ending-text')[1].textContent).toContain(story.endings[1-index].end);
      use('read-ending');use('leave-sequence');expect(played.at(-1).paused).toBe(true);
      expect(win.document.activeElement.dataset.stPractice).toBe('sequence-story');
    }
    use('try-pencil');
    for(let n=0;n<3;n++){
      if(n===2)use('choose-ending');
      use('show-swap');use('sound-next');
    }
    use('sequence-story');use('model-sequence');use('find-clue');use('leave-sequence');
    expect(q('[data-st-phase=sound-read]')).toBeTruthy();
    expect(q('.st-sound-reread').textContent).toContain(story.endings[0].end);
    all('[data-st-practice=reason]').find(b=>b.textContent===story.answers[0]).click();
    use('sound-transfer');use('show-swap');const notes=q('.st-sound-notes').textContent;
    use('sequence-story');use('leave-sequence');expect(q('.st-sound-notes').textContent).toBe(notes);
    use('finish-sound');expect(ctrl.getCurrentRun()).toEqual(before);expect(ctrl.getLastResult()).toBeFalsy();
  });
});

describe('Story time and rhyme lessons',()=>{
  it.each(ids)('times the %s pictures to the changed word and lets the learner hear both endings before practice',id=>{
    const {q,all,win,act,use,ctrl,played}=mount({soundBook:id});
    const story=trail.SOUND_STORIES[id],before=ctrl.getCurrentRun();
    let advance;
    const raw=win.setTimeout.bind(win);
    win.setTimeout=(fn,ms)=>{if(ms!==320)return raw(fn,ms);advance=fn;return -1;};
    act('sound-stories');
    expect(q('.st-sound-picture .st-swap-tools button').dataset.stPractice).toBe('story-time');
    expect(all('[data-st-practice="story-time"]')).toHaveLength(1);
    use('story-time');use('narration-slow');
    function read(parts) {
      for(const part of parts) {
        const {from,to}=trail.storyChallenge(part.pair);
        let picture=from;
        const drawn=()=>q('.st-one-picture svg').dataset.stDrawing;
        for(const line of (part.start+' '+part.end).match(/[^.!?]+[.!?]/g).map(x=>x.trim())) {
          const sound=played.at(-1);
          expect(q('.st-single-sentence').textContent).toBe(line);
          expect(sound.src===bank.books[line]).toBe(true);
          expect(sound.playbackRate).toBe(.8);
          const words=line.toLowerCase().match(/[a-z'-]+/g);
          words.forEach((word,i)=>{
            sound.currentTime=(bank.booksAt[line][i]+1)/1000;
            sound.dispatchEvent(new win.Event('timeupdate'));
            expect(all('.st-line-spoken').map(w=>w.textContent.toLowerCase())).toEqual([word]);
            if(word===to)picture=to;
            expect(drawn(),line+' - '+word).toBe(picture);
          });
          sound.dispatchEvent(new win.Event('ended'));
          if(advance){const go=advance; advance=null;go();}
        }
        expect(picture).toBe(to);
      }
    }
    read(story.pages);
    expect(win.__stActiveVoice).toBeNull();
    expect(q('[data-st-phase=sound-choice]').textContent).toContain(story.choice);
    q('[data-st-ending="1"]').click();
    read([story.endings[1]]);
    expect(all('.st-reread-card')).toHaveLength(3);
    expect(q('.st-sound-notes').textContent).toContain(story.why);
    use('other-finish');
    read([story.endings[0]]);
    expect(all('.st-retell-change').at(-1).textContent).toContain(trail.storyChallenge(story.endings[0].pair).to);
    use('try-pencil');
    expect(q('.st-mystery').textContent).toBe('?');
    use('close');
    expect(ctrl.getCurrentRun()).toEqual(before);
    expect(ctrl.getLastResult()).toBeFalsy();
  });
  it('times the second movement independently of the picture change, even at slow speed',()=>{
    const expected={cup:['filled'],cat:['asleep'],bat:['up'],pig:['up'],
      bell:['rang'],seal:['put'],sheep:['tossed','sent'],goat:['tossed','sent'],
      train:['rolled','got'],track:['turned'],snail:['slid'],stag:['bent'],
      cab:['drove'],sail:['filled','went'],cub:['waved'],pug:['wagged'],
      tent:['hopped'],lamp:['lit','heard'],nest:['opened'],pond:['jumped'],
      boots:['marched'],bells:['rang'],ducks:['walked'],dogs:['wagged']};
    const seen={};
    for(const book of Object.values(trail.SOUND_STORIES)){
      for(const page of [...book.pages,...book.endings]){
        const drawing=trail.storyChallenge(page.pair).to;
        const motions=trail.storyActions(page);
        if(!motions.length)continue;
        const words=[];
        motions.forEach(({phase,at},i)=>{
          expect(phase).toBe(words.length);
          if(at>=0)words.push(page.end.toLowerCase().match(/[^.!?]+[.!?]/g)[i].match(/[a-z'-]+/g)[at]);
        });
        seen[drawing]=words;
      }
    }
    expect(seen).toEqual(expected);
    const {q,win,act,use,played}=mount({soundBook:'stage'});
    act('sound-stories');use('story-time');use('narration-slow');
    for(let i=0;i<10;i++)use('line-next');
    q('[data-st-ending="1"]').click();
    function goUntil(start) {
      for(let i=0;i<6;i++){
        if(q('.st-single-sentence').textContent.startsWith(start))return;
        use('line-next');
      }
      throw Error(start);
    }
    function cue(word,phase) {
      const line=q('.st-single-sentence').textContent, clip=played.at(-1);
      const stamp=bank.booksAt[line][line.split(' ').indexOf(word)];
      const drawing=()=>q('.st-one-picture svg').dataset.stBeat;
      expect(clip.playbackRate).toBe(.8);
      for(const delta of [-30,10]){
        clip.currentTime=(stamp+delta)/1000;clip.dispatchEvent(new win.Event('timeupdate'));
        expect(drawing()).toBe(String(delta<0?phase:phase+1));
      }
      use('narrate');expect(q('.st-reader-paused')).toBeTruthy();
    }
    goUntil('The seal tossed');cue('tossed',0);
    goUntil('The goat sent');cue('sent',1);
    use('line-back');
    expect(q('.st-one-picture svg').dataset.stBeat).toBe('0');
  });
  it('keeps the voice and word position across layout changes, and scopes the arrow keys to the class reading',()=>{
    const {win,act,q,all,use,played}=mount({soundBook:'pup'});
    act('sound-stories');use('story-time');
    const voice=played.at(-1), picture=q('.st-one-picture svg'), dialog=q('dialog');
    const arrow=key=>dialog.dispatchEvent(new win.KeyboardEvent('keydown',{key,bubbles:true,cancelable:true}));
    voice.currentTime=bank.booksAt['A wet pup sat on my step.'][2]/1000+.01;
    voice.dispatchEvent(new win.Event('timeupdate'));
    use('class-view');
    expect(q('.st-class-view')).toBeTruthy();
    expect(q('.st-one-picture svg')===picture).toBe(true);
    expect(q('.st-line-spoken').textContent).toBe('pup');
    expect(win.__stActiveVoice===voice).toBe(true);
    expect(played).toHaveLength(1);
    use('narration-slow');use('cover-picture');
    expect(q('.st-one-picture').hidden).toBe(true);
    use('class-view');
    expect(q('.st-class-view')).toBeNull();
    expect(q('.st-reader-play').children[0].textContent).toBe('Pause');
    expect(arrow('ArrowRight')).toBe(true);
    expect(win.__stActiveVoice===voice).toBe(true);
    use('class-view');
    expect(arrow('ArrowRight')).toBe(false);
    expect(voice.paused).toBe(true);
    expect(played.at(-1).playbackRate).toBe(.8);
    expect(q('.st-single-sentence').dataset.stSentence).toBe('1');
    arrow('ArrowLeft');expect(q('.st-single-sentence').dataset.stSentence).toBe('0');
    expect(all('.st-reading-hills')).toHaveLength(1);
    for(let i=0;i<9;i++)arrow('ArrowRight');
    expect(q('.st-class-view, [data-st-practice="class-view"]')).toBeNull();
    expect(arrow('ArrowLeft')).toBe(true);
    use('choose-ending');expect(q('.st-class-view')).toBeTruthy();
    expect(q('.st-one-picture').hidden).toBe(true);
    use('close');expect(win.__stActiveVoice).toBeNull();
  });
  it('lets a reader control the pace, hide the art and keep those settings across the prediction pause',()=>{
    const {q,win,use,act}=mount({soundBook:'pup'});
    act('sound-stories');use('story-time');
    use('cover-picture');use('narration-next');use('narration-slow');
    for(let i=0;i<9;i++)use('line-next');
    use('choose-ending');
    expect(win.__stActiveVoice).toBeNull();
    expect(q('.st-one-picture').hidden).toBe(true);
    expect(q('[data-st-practice="narration-slow"]').getAttribute('aria-pressed')).toBe('true');
    expect(q('.st-single-sentence').textContent).toBe('The pup needed a friend.');
    use('line-book');expect(q('[data-st-phase=sound-choice]')).toBeTruthy();
    use('try-pencil');expect(q('.st-mystery')).toBeTruthy();
  });
  it.each(['sameRime','mixedRime'])('has one audible rhyme per question for %s across shuffles and in a student copy',id=>{
    const presets=Function('return '+read('packets-story-trail.js').match(/var PRESETS = (\{[\s\S]*?\n  \})/)[1])();
    const cfg={...presets[id],stop1:'brook',stop2:'crates'};
    const [,voices]=extract(cfg);
    const need=trail.lessonRecordings(cfg).words;
    const trained=new Set(),fresh=new Set();
    for(let seed=0;seed<40;seed++) {
      const run=trail.createStoryRun({...cfg,seed:'rhyme'+seed});
      for(const scene of run.scenes.slice(1)) {
        const trials=scene.trials.filter(t=>t.rhymeExamples);
        if(scene.id==='crates')expect(trials).toHaveLength(4);
        else expect(trials.length).toBeGreaterThan(0);
        for(const t of trials) {
          if(t.word==='eight'&&t.listenMatch)expect(t.prompt).toContain('from the vowel to the end');
          const rhymes=trail.soundPartners(t.word).rhymes;
          const matches=t.choices.filter((c,j)=>rhymes.includes(t.rhymeExamples[j]));
          expect(matches).toEqual([t.target]);
          for(const anchor of t.rhymeExamples){
            (scene.id==='crates'?trained:fresh).add(anchor);
            if(!need.includes(anchor)||!voices.words[anchor])throw Error('Missing comparison '+anchor);
          }
        }
      }
    }
    expect(trained.size).toBe(4);
    expect([...fresh].every(x=>!trained.has(x)&&!cfg.words.split(', ').includes(x))).toBe(true);
  });
});

describe('Listening to questions separately from answering them',()=>{
  // Pump only the inter-sentence pauses. An interrupted question must
  // never advance to an answer or leave a highlight behind.
  function expectSpeech(room) {
    const {win,q,played,use}=room,raw=win.setTimeout.bind(win);
    let next;
    win.setTimeout=(fn,ms)=>{if(ms!==420)return raw(fn,ms);next=fn;return -1;};
    return function hear(key,...labels) {
      use(key);
      for(const label of labels) {
        for(const part of label.match(/[^.!?]+[.!?]/g).map(x=>x.trim())) {
          expect(played.at(-1).src===bank.questions[part],part).toBe(true);
          expect(q('.st-line-spoken').textContent.toLowerCase()).toBe(part.match(/[a-z'-]+/i)[0].toLowerCase());
          played.at(-1).dispatchEvent(new win.Event('ended'));
          if (next) { const fn=next; next=null; fn(); }
        }
      }
      expect(win.__stActiveVoice).toBeNull();
      expect(q('.st-line-spoken,.st-audio-playing')).toBeNull();
    };
  }
  it('follows the shuffled choices, speaks only revealed feedback and does not record an answer',()=>{
    const [cfg,voices]=extract({subject:'phonics',words:'rug,bug',soundBook:'pup'});
    const story=trail.SOUND_STORIES.pup;
    const app=mount(cfg,true,voices), {all,act,q,use,played}=app;
    const hear=expectSpeech(app);
    expect(voices.questions[trail.SOUND_STORIES.chick.ask]).toBeUndefined();
    expect(Object.keys(voices.questionsAt).sort()).toEqual(Object.keys(voices.questions).sort());
    act('sound-stories');
    for(const page of story.pages){
      hear('hear-question',page.need);use('show-swap');use('sound-next');
    }
    hear('hear-endings',story.choice,...story.endings.map(p=>p.label+'.'));
    use('choose-ending');use('show-swap');use('sound-next');
    const choices=all('[data-st-practice=reason]');
    expect(q('[data-st-practice=hear-question]').textContent).toBe('Hear question and choices');
    hear('hear-question',story.ask,...choices.map(x=>x.textContent));
    expect(q('[data-st-practice=hear-feedback]')).toBeNull();
    use('hear-question');
    choices.find(x=>x.textContent===story.answers[1]).click();
    expect(played.at(-1).paused).toBe(true);
    hear('hear-feedback',story.clue);
    choices.find(x=>x.textContent===story.answers[2]).click();
    hear('hear-feedback',story.why,'Try again.');
    choices.find(x=>x.textContent===story.answers[0]).click();
    expect(q('[data-st-practice=hear-question]').textContent).toBe('Hear question');
    hear('hear-question',story.ask);
    expect(q('[data-st-practice=hear-question]').textContent).toBe('Hear question');
    hear('hear-feedback',story.why);
    expect(q('[data-st-practice=sound-transfer]').hidden).toBe(false);
  });
  it('supports each evidence question, clue, explanation and retelling on the four original books',()=>{
    for(const id of ['oren','mina','bram','tessa']){
      const pages=trail.TRAIL_BOOKS[id];
      const app=mount({story:id}), {all,q,act,use}=app;
      const hear=expectSpeech(app);
      act('bookshelf');q('[data-st-book="'+id+'"]').click();
      for(const page of pages){
        hear('hear-question',page.ask);
        use('clue');hear('hear-feedback',page.hint);
        q('[data-st-story-line="'+page.answer+'"]').click();
        hear('hear-feedback',page.why);
        use('forward');
      }
      const events=()=>all('.st-story-event[aria-pressed="false"] .st-story-event-caption').map(x=>x.textContent);
      expect(events()).toHaveLength(3);
      hear('hear-events','What happened first?',...events());
      all('.st-story-event-caption').find(x=>x.textContent===pages[0].event).parentNode.click();
      expect(events()).toHaveLength(2);
      hear('hear-events','What happened next?',...events());
      use('close');
    }
  });
  it.each(['linden','cora'])('keeps the printed prompt accessible when a recorded question is missing for %s',id=>{
    const {act,q,use,ctrl}=mount({story:id});
    act('bookshelf');q('[data-st-book="'+id+'"]').click();
    const question=trail.TRAIL_BOOKS[id][0].ask;
    expect(q('dialog').textContent).toContain(question);
    use('hear-question');
    expect(q('dialog').textContent).toContain(question);
    expect(q('dialog').textContent).toContain('Read the question together.');
    expect(ctrl.getLastResult()).toBeFalsy();
  });
  it('shuffles each label with its recording on both the dock and campfire retries',()=>{
    const words='ship, chip, shop, chop, shin, chin, cat, hat';
    const [cfg,voices]=extract({words,subject:'phonics',stop1:'brook',stop2:'crates',seed:'listen-again'});
    const app=mount(cfg,true,voices), {ctrl,q,all,act,win,use,played}=app;
    const run=ctrl.getCurrentRun();
    const misses=[];
    function answer(value){q('[data-st-choice="'+value+'"]').click();}
    act('start-trail');
    for(const [i,scene] of run.scenes.entries()) {
      if(i)act('enter-stop');
      let missed=false;
      for(const trial of scene.trials) {
        if(!missed&&trial.rhymeExamples) {
          answer(trial.choices.find(c=>c!==trial.target));
          misses.push(trial);missed=true;
        }
        answer(trial.target);
        act('next-trial');
      }
    }
    expect(misses).toHaveLength(2);
    let next,shuffled=false;
    const raw=win.setTimeout.bind(win);
    win.setTimeout=(fn,ms)=>{if(ms!==550&&ms!==150)return raw(fn,ms);next=fn;return -1;};
    function end(){played.at(-1).dispatchEvent(new win.Event('ended'));if(next){const go=next;next=null;go();}}
    for(const trial of misses){
      use('hear-direction');
      const ask=trial.prompt.split(/(?<=[.?!]) /)[0];
      expect(played.at(-1).src===bank.questions[ask]).toBe(true);
      q('[data-st-listen-match]').click();
      for(const [i,choice] of all('[data-st-choice]').entries()){
        expect(played.at(-1).src===bank.words[trial.word]).toBe(true);end();
        const original=trial.choices.indexOf(choice.dataset.stChoice),word=trial.rhymeExamples[original];
        shuffled=shuffled||original!==i;
        expect(played.at(-1).src===bank.words[word],word).toBe(true);
        expect(choice.classList.contains('st-listen-focus')).toBe(true);
        expect(choice.textContent).toContain(word);
        end();
      }
      expect(q('.st-listen-focus')).toBeNull();
      answer(trial.target);act('next-trial');
    }
    expect(shuffled).toBe(true);
    expect(q('.st-ending-panel')).toBeTruthy();
  });
  it('provides exact spoken directions for all listening comparisons and only the assigned rhyme labels',()=>{
    const presets=Function('return '+read('packets-story-trail.js').match(/var PRESETS = (\{[\s\S]*?\n  \})/)[1])();
    const studies=new Set();
    for(const preset of Object.values(presets)) {
      if(preset.subject!=='phonics')continue;
      const run=trail.createStoryRun({...preset,stop1:'train',stop2:'crates'});
      for(const t of run.scenes.flatMap(s=>s.trials).filter(t=>t.listenMatch||t.rhymeExamples)){
        if(t.listenMatch)studies.add(t.listenMatch);
        for(const key of t.prompt.match(/[^.!?]+[.!?]/g).map(x=>x.trim()))expect(!!bank.questions[key],key).toBe(true);
      }
    }
    expect(studies.size).toBeGreaterThanOrEqual(12);
    const [,clips]=extract({...presets.mixedRime,stop2:'crates'});
    expect(clips.questions['Which label rhymes with ship?']).toBeUndefined();
    expect(!!clips.questions['Which label rhymes with eight?']).toBe(true);
  });
});
describe('Connected speech in the books and on the trail',()=>{
  it('keys recordings by the exact text from both endings, every context line and vocabulary follow-up',()=>{
    const scripts=trail.narrationScripts();
    for (const [key,lines] of Object.entries(scripts)) {
      // A village script spans its shared story file and three job files.
      // Check every physical take, including absence of extras or duplicates.
      const index = trail.villageVoiceMap(key);
      const groups = index ? [...new Set(Object.values(index))] : [key];
      expect(groups.flatMap(group => Object.keys(bank[group])).sort()).toEqual([...lines].sort());
      expect(groups.flatMap(group => Object.keys(bank[group+'At'])).sort()).toEqual([...lines].sort());
      for (const line of lines) {
        const group = index ? index[line] : key;
        const uri=bank[group][line], beats=bank[group+'At'][line];
        if(!uri.startsWith('data:audio/mpeg;base64,'))throw Error(line);
        const duration=Buffer.from(uri.split(',')[1],'base64').length/6; // 48 kbps CBR, ms
        if (beats[0]!==0 || beats.length!==line.split(' ').length ||
            beats.some((ms,i)=>!Number.isInteger(ms)||ms>=duration||(i>0&&ms<=beats[i-1])))throw Error(line);
      }
    }
    expect(scripts.books.length).toBeGreaterThanOrEqual(104);
    for(const line of Object.values(trail.TRAIL_LINES))expect(scripts.readback).toContain(line);
    for(const side of ['The hat became a cat!', 'The pen became a hen!'])expect(scripts.books).toContain(side);
    expect(scripts.readback).toContain(trail.vocabularyReading('evaporate').meaning);
    expect(scripts.readback).toContain(trail.vocabularyReading('thermometer').sentence);
  });
  it('embeds only the assigned sound story and the relevant follow-up lines, including vocabulary on request',()=>{
    const [cfg,voices]=extract({subject:'phonics',words:'ship,chip',soundBook:'pup'});
    const need=trail.lessonRecordings(cfg);
    expect(need.sections).toContain('books');
    expect(need.sections).toContain('readback');
    expect(Object.keys(voices.readback).sort()).toEqual([trail.TRAIL_LINES.ship,trail.TRAIL_LINES.chip].sort());
    expect(!!voices.books['My magic pencil drew a bug.']).toBe(true);
    for(const part of ['books','readback'])expect(Object.keys(voices[part+'At']).sort()).toEqual(Object.keys(voices[part]).sort());
    expect(voices.books['My magic pencil drew a mat.']).toBeUndefined();
    expect(voices.books['The pen became a hen!']===bank.books['The pen became a hen!']).toBe(true);
    const [,math]=extract({subject:'math',words:'5+3'});
    expect(Object.keys(math.books)).toHaveLength(36);
    expect(Object.keys(math.readback)).toHaveLength(0);
    const [,vocab]=extract({subject:'vocab',words:'predator,gravity'});
    for(const word of ['predator','gravity']){
      const part=trail.vocabularyReading(word);
      for(const key of [part.meaning,part.sentence])expect(vocab.readback[key]===bank.readback[key]).toBe(true);
    }
  });
  it('highlights only the sentence that is being read and stops when the drawing changes',()=>{
    const {q,act,use,all,played,win}=mount({soundBook:'pup'});
    act('sound-stories');use('hear-drawing');
    expect(played.at(-1).src===bank.books['A wet pup sat on my step.']).toBe(true);
    const spoken=()=>all('.st-line-spoken').map(n=>n.textContent);
    expect(spoken()).toEqual(['A']);
    played.at(-1).currentTime=bank.booksAt['A wet pup sat on my step.'][2]/1000+.005;
    played.at(-1).dispatchEvent(new win.Event('timeupdate'));
    expect(spoken()).toEqual(['pup']);
    use('show-swap');expect(played.at(-1).paused).toBe(true);
    expect(all('.st-line-spoken')).toHaveLength(0);
    use('hear-drawing');
    expect(played.at(-1).src===bank.books['One sound changed.']).toBe(true);
    played.at(-1).dispatchEvent(new win.Event('error'));
    expect(q('.st-swap-status').textContent).toContain('Word by word');
    expect(q('.st-line-spoken')).toBeNull();
  });
  it('follows the selected line and waits after a sentence when the reader turns off Keep reading',()=>{
    const {q,win,act,use,played}=mount({story:'mina'});
    act('bookshelf');q('[data-st-book=mina]').click();
    q('[data-st-story-line="1"]').click();use('story-aloud');
    const text=trail.TRAIL_BOOKS.mina[0].lines[1], clip=played.at(-1);
    expect(clip.src===bank.books[text]).toBe(true);
    expect(q('.st-narrating').textContent).toBe(text);
    expect(q('.st-reading-light').getAttribute('data-st-detail')).toBe('1');
    use('narrate'); expect(clip.paused).toBe(true);
    use('narration-slow');expect(clip.playbackRate).toEqual(.8);
    use('narrate');expect(played.at(-1)).toEqual(clip);
    use('narration-next');clip.dispatchEvent(new win.Event('ended'));
    expect(q('.st-recording-notice').textContent).toContain('Your turn');
    expect(q('.st-narrating')).toBeNull();
    expect(win.__stActiveVoice).toBeNull();
    use('line-next');expect(q('.st-single-sentence').textContent).toEqual(trail.TRAIL_BOOKS.mina[0].lines[2]);
    expect(win.__stActiveVoice).toBeNull();
    use('narrate');expect(played.at(-1).playbackRate).toBe(.8);
    use('line-book');expect(played.at(-1).paused).toEqual(true);
  });
  it('cannot turn a page after a child interrupts the pause to read a word, go back or close',()=>{
    const {q,act,win,use,played}=mount({story:'oren'});
    act('bookshelf');q('[data-st-book=oren]').click();
    const timers=new Map(),raw=win.setTimeout.bind(win),clear=win.clearTimeout.bind(win);
    let counter=0;
    win.setTimeout=(fn,t)=>{if(t!==320)return raw(fn,t); timers.set(--counter,fn);return counter;};
    win.clearTimeout=i=>{if(i<0)timers.delete(i);else clear(i);};
    const end=()=>played.at(-1).dispatchEvent(new win.Event('ended'));
    use('story-aloud');end();
    expect(timers.size).toBe(1);
    use('narrate');expect(timers.size).toBe(0);use('narrate');
    expect(q('.st-narrating').dataset.stSentence).toBe('1');
    end();use('read-word');expect(timers.size).toBe(0);
    use('narrate');end();use('line-next');expect(timers.size).toBe(0);
    end();use('close');expect(timers.size).toBe(0);
    expect(win.__stActiveVoice).toBeNull();
  });
  it('uses local word support when the sentence is missing and skips unassigned practice lines',()=>{
    const [cfg,voices]=extract({words:'ship,chip',subject:'phonics',soundBook:'kite'});
    const {q,act,use,played}=mount(cfg,true,{...voices,books:{}});
    act('sound-stories');use('hear-drawing');
    expect(q('.st-recording-notice').textContent).toMatch(/Word by word/);
    use('read-drawing');expect(played.length).toBe(1);
    const shelf=shelfMount(['ship','chip'],true,{},voices);
    shelf.study('ship');shelf.use('read-context');
    expect(shelf.played.at(-1).src===voices.readback[trail.TRAIL_LINES.ship]).toBe(true);
    expect(shelf.all('.st-read-back .st-line-spoken')).toHaveLength(1);
  });
});

describe('Recorded sound and spelling partners',()=>{
  it('matches the recorded pronunciation for alternate readings and silent h',()=>{
    const expected={
      herb:'er b',with:'w i th',sure:'sh or',tour:'t or',yours:'y or z',
      tears:'t ear z',lives:'l ie v z',shone:'sh o n',route:'r ow t',
      leaped:'l ee p t',blouse:'b l ow z'
    };
    for (const [word,sounds] of Object.entries(expected)) {
      expect(trail.soundLabels(word),word).toEqual(sounds.split(' '));
    }
    expect(trail.resolvePhonemeClips(bank,'h','herb',0)).toEqual([]);
    expect(trail.resolvePhonemeClips(bank,'er','herb',1)).toEqual([bank.phonemes.er]);
    const {q,study}=shelfMount(['lives','tears','route']);
    study('herb');
    expect(q('.st-silent-note').textContent).toMatch(/first h/);
    expect(q('.st-tile-silent').textContent).toBe('h');
    study('cake');
    expect(q('.st-silent-note').textContent).toMatch(/final e/);
    study('lives');
    expect(q('.st-recorded-sense').textContent).toContain('the lives of bees');
    study('tears');
    expect(q('.st-recorded-sense').textContent).toContain('tears on a cheek');
  });
  it('uses the recorded beats through the whole word and each syllable',()=>{
    const parts={
      accent:['a k','s e n t'], accept:['schwa k','s e p t'], accepted:['schwa k','s e p t','i d'],
      ancient:['ay n','sh schwa n t'], camera:['k a m','r schwa'],
      different:['d i f','r schwa n t'], differences:['d i f','r schwa n s','schwa z'],
      exit:['e k s','i t'], favorite:['f ay v','r schwa t'], houses:['h ow z','i z'],
      miniature:['m i n','i','ch ur'], opposite:['o p','schwa','s i t'],
      stronger:['s t r o ng g','er'], without:['w i dh','ow t']
    };
    for(const [word,syllables] of Object.entries(parts)){
      expect(trail.getWordSyllables(word),word).toHaveLength(syllables.length);
      const heard=syllables.map((_,i)=>trail.syllableSounds(word,i).join(' '));
      expect(heard,word).toEqual(syllables);
      expect(trail.soundLabels(word),word).toEqual(syllables.join(' ').split(' '));
    }
  });
  it('delivers every reviewed oi/oy clip through the live and take-home banks',()=>{
    const edits=JSON.parse(read('dev-tools/story_trail_oy_en.json')).words;
    const transcodes=JSON.parse(read('dev-tools/story_trail_base_mp3_en.json')).clips;
    // The base bank transcodes its four recordings. Extra packs retain the reviewed originals.
    function reviewedClip(key) {
      const uri=edits[key].audio;
      if (bank.wordPacks[key]) return uri;
      if (!uri.startsWith('data:audio/webm')) return uri;
      const hash=createHash('sha256').update(Buffer.from(uri.split(',')[1],'base64')).digest('hex');
      expect(transcodes[hash]).toMatch(/^data:audio\/mpeg;base64,/);
      return transcodes[hash];
    }
    expect(Object.keys(edits)).toHaveLength(46);
    for (const [key,item] of Object.entries(edits)) {
      if(reviewedClip(key)!==bank.words[key])throw Error('Wrong word recording for '+key);
      expect(trail.soundLabels(key)).toContain('oy');
      expect(bank.wordVoices[key]).toMatch(/oy/);
      expect(item.original).toMatch(/^[0-9a-f]{64}$/);
    }
    const [,book]=extract({words:['boy','toy','coin','soil'],subject:'phonics'});
    for(const key of ['boy','toy','coin','soil']) {
      expect(bank.wordPacks[key]).toBeFalsy();
      expect(book.words[key]).toBe(reviewedClip(key));
    }
  });
  it('starts the rhyme at the spoken vowel even with a final e or a consonant blend',()=>{
    expect(trail.soundPartners(' Night ').rhymes).toEqual(expect.arrayContaining(['kite','bright','white']));
    expect(trail.soundPartners('tail').rhymes).toContain('whale');
    expect(trail.soundPartners('rain').rhymes).toContain('cane');
    expect(trail.soundPartners('bird').rhymes).toContain('word');
    expect(trail.soundPartners('time').rhymes).toContain('climb');
    expect(trail.soundPartners('book').rhymes).not.toContain('boot');
    for(const [a,b] of [['rain','rein'],['night','knight'],['their','there'],['feet','feat'],['mail','male'],['sew','sow']]){
      expect(trail.soundPartners(a).rhymes).not.toContain(b);
    }
    for(const w of ['planet','live','does','fire','tears','__proto__','shot','Q~','']) {
      expect(trail.soundPartners(w)).toEqual({first:[],middle:[],last:[],rhymes:[]});
    }
  });
  it('limits all suggestions to known lesson words in a student file',()=>{
    const list=['ship','chip','sheep','shin','slip','ship','fakeword','ship'];
    expect(trail.soundPartners('ship',list)).toEqual({first:['chip'],middle:['sheep'],last:['shin'],rhymes:['chip','slip']});
    expect(trail.soundPartners('shop',list).middle).toEqual([]);
    expect(trail.soundPartners('ship',[]).rhymes).toEqual([]);
    const {q,all,study,use,win}=shelfMount(list.slice(0,5),true);
    study('ship'); use('word-pairs');
    const partners=()=>all('[data-st-partner]').map(b=>b.textContent);
    expect(partners()).toEqual(['chip','sheep','shin']);
    expect(q('[data-st-practice=collect-pair]')).toBeNull();
    expect(q('[data-st-practice=practice-partner]')).toBeNull();
    use('pick-rhymes');
    expect(partners()).toEqual(['chip','slip']);
    use('practice-partner');
    use('show-rhymes');
    const visible=all('.st-rhyme-clue span:last-child').map(b=>b.textContent);
    expect(visible).toContain('sheep');
    expect(visible.every(w=>list.includes(w))).toBe(true);
    expect(win.document.querySelector('script[src]')).toBeNull();
  });
  it('supports sound changes at each position while avoiding merged-vowel choices',()=>{
    const ship=trail.soundPartners('ship');
    expect(ship.first).toContain('chip');
    expect(ship.middle).toEqual(expect.arrayContaining(['sheep','shop']));
    expect(ship.last).toContain('shin');
    expect(trail.soundPartners('cot').middle).not.toContain('caught');
    expect(trail.soundPartners('pin').middle).not.toContain('pen');
    for (const [word,other] of [['cot','caught'],['pin','pen'],['night','knight'],['sun','son']]) {
      for(const scene of trail.createStoryRun({words:[word,other],subject:'phonics',seed:'contrast'}).scenes) {
        for(const item of scene.trials) if(item.target===word && !item.listenMatch)expect(item.choices).not.toContain(other);
      }
    }
  });
  it('checks every suggested pair against the word recordings and the underlying sounds',()=>{
    const key=w=>trail.soundLabels(w).map(t=>/^(ur|ir)$/.test(t)?'er':t);
    const vowels=new Set('a e i o u ay ee ie oa oo oo_short oy ow aw ar or er air ear'.split(' '));
    const sounds={};let rhymes=0,changes=0;
    for(const w of Object.keys(bank.words))sounds[w]=key(w);
    const tail=s=>s.slice(s.findIndex(v=>vowels.has(v))).join(' ');
    for(const word of Object.keys(bank.words)) {
      const pairs=trail.soundPartners(word);
      for(const match of pairs.rhymes){
        if(!bank.words[match]||tail(sounds[match])!==tail(sounds[word])||sounds[match].join(' ')===sounds[word].join(' '))throw Error(word+'/'+match);
        rhymes++;
      }
      for(const pos of ['first','middle','last'])for(const match of pairs[pos]) {
        if(!bank.words[match]||trail.soundSwap(word,match)?.position!==pos)throw Error(word+'/'+match);
        changes++;
      }
    }
    expect(rhymes/2).toBeGreaterThan(10000);
    expect(changes/2).toBeGreaterThan(2800);
  });
  it('lets a learner listen, try again, follow the underline and return to the same word',()=>{
    const {q,all,study,use,played,win}=shelfMount(['night','kite','fit']);
    study('night'); const opener=q('[data-st-practice="word-pairs"]');
    use('word-pairs'); use('pick-rhymes'); q('[data-st-partner=kite]').click();
    expect(all('.st-rhyme-ending').map(x=>x.textContent)).toEqual(['ight','ite']);
    expect(played.at(-1).src).toBe(bank.words.night);
    use('practice-partner');
    const options=()=>all('.st-rhyme-clue span:last-child').map(x=>x.textContent);
    expect(options()).toEqual(['?','?']);
    use('listen-rhyme');
    expect(q('.st-rhyme-clue .st-swap-active').textContent).toBe('night');
    use('show-rhymes');
    const target=options().findIndex(w=>trail.soundPartners('night').rhymes.includes(w));
    expect(target).toBeGreaterThanOrEqual(0);
    const pick=all('[data-st-practice=choose-rhyme]');
    pick[1-target].click();
    expect(q('.st-partners .st-practice-status').textContent).toMatch(/vowels sound different/);
    pick[target].click();
    expect(q('.st-partners').dataset.stPhase).toBe('partner-check');
    expect(q('.st-partners h3').textContent).toMatch(/found/);
    use('next-pair'); use('model-rhyme');
    expect(q('.st-partners h3').textContent).toContain('Hear a rhyme');
    use('close');
    expect(win.document.activeElement).toBe(opener);
    expect(q('.st-swap-active')).toBeNull();
  });
  it('offers an unscored model and keeps teacher recordings in both listening activities',()=>{
    const override=bank.words.glow;
    const {q,use,study,played,ctrl}=shelfMount(['ship','chip','shop','shin'],false,{
      initialConfig:{subject:'phonics',words:['ship','chip','shop','shin'],audioClips:{ship:override}}
    });
    const run=ctrl.getCurrentRun();
    study('ship');use('word-pairs');use('compare-words');
    expect(played.at(-1).src).toBe(override);
    use('practice-partner');use('hear-pair');
    expect(played.at(-1).src).toBe(override);
    use('show-swap');
    expect(q('[data-st-compare]')).toBeTruthy();
    use('browse-partners');use('pick-rhymes');use('practice-partner');use('listen-rhyme');
    expect(played.at(-1).src).toBe(override);
    use('close');expect(ctrl.getCurrentRun()).toBe(run);
  });
  it('adds both words once and never adds a half pair at the list limit',()=>{
    let result;
    const {q,study,use,act}=shelfMount(['shop','ship','chip'],false,{onSoundList:list=>{result=list;}});
    study('ship'); use('word-pairs'); use('collect-pair');
    expect(q('[data-st-practice=collect-pair]').disabled).toBe(true);
    use('close');
    const fill='cat bat mat hat dog cup rug mug log fog hop pot sit hen jam leg bus pen bun fan ten'.split(' ');
    for(const w of fill){study(w);q('[data-st-collect]').click();}
    expect(q('.st-sound-selection strong').textContent).toContain('23 of 24');
    study('night');use('word-pairs');use('pick-rhymes');
    q('[data-st-partner=kite]').click();
    expect(q('[data-st-practice=collect-pair]').disabled).toBe(true);
    use('close');
    study('ship');use('word-pairs');q('[data-st-partner=shop]').click();use('collect-pair');use('close');
    act('use-sound-list');
    expect(result).toEqual(['ship','chip',...fill,'shop']);
  });
});

describe('The magic pencil on paper',()=>{
  it('prints both endings and a separate listening strip with every matching word and box',()=>{
    const {document}=page(), printed=trail.buildSoundStoriesHtml('all',document);
    const doc=page(printed).document, pages=[...doc.querySelectorAll('section')];
    expect(pages).toHaveLength(16);
    expect(doc.querySelector('script,iframe,object,img,link')).toBeNull();
    expect(doc.querySelectorAll('[data-st-drawing]')).toHaveLength(64);
    const idsInPrint=[...doc.querySelectorAll('[id]')].map(node=>node.id);
    expect(new Set(idsInPrint).size).toEqual(idsInPrint.length);
    for(const el of doc.querySelectorAll('[fill^="url("]')){
      expect(doc.getElementById(el.getAttribute('fill').slice(5,-1))).toBeTruthy();
    }
    ids.forEach((id,i)=>{
      const story=trail.SOUND_STORIES[id];
      const reader=pages[i*2],activity=pages[i*2+1];
      expect(reader.querySelector('h1').textContent).toBe(story.title);
      expect(reader.textContent).toContain(story.ask);
      expect(reader.querySelectorAll('.next-line')).toHaveLength(2);
      expect(activity.querySelectorAll('.pair')).toHaveLength(5);
      expect(activity.querySelectorAll('.pair .boxes b:empty')).toHaveLength(['train','camp','parade'].includes(id)?20:15);
      expect(activity.querySelector('.example').textContent).toContain(trail.soundExample(id).script);
      const pairs=story.pages.concat(story.endings);
      const targets=pairs.map(p=>trail.storyChallenge(p.pair));
      const bold=[...reader.querySelectorAll('.focus')].map(w=>w.textContent.toLowerCase());
      expect(bold).toEqual(targets.flatMap(p=>[p.from,p.to]));
      expect([...reader.querySelectorAll('[data-st-drawing]')].map(n=>n.dataset.stDrawing)).toEqual(targets.map(p=>p.to));
      expect([...activity.querySelectorAll('[data-st-drawing]')].map(n=>n.dataset.stDrawing)).toEqual(targets.map(p=>p.from));
      expect(activity.textContent).toContain(story.read);
      const key=activity.querySelector('.keystrip').textContent;
      expect(key).toContain(story.why);
      for(const change of [...targets,trail.storyChallenge(story.transfer)]) {
        expect(key).toContain(change.from+' → '+change.to+' ('+(change.operation?change.operation+' ':'')+change.position+')');
      }
    });
  });
  it('supports a single sound reader without inserting the selector as HTML',()=>{
    const {document}=page();
    const doc=page(trail.buildSoundStoriesHtml('stage',document)).document;
    expect(doc.querySelectorAll('section')).toHaveLength(2);
    expect(doc.querySelector('h1').textContent).toBe('Shadow play');
    expect(trail.buildSoundStoriesHtml('<img src=x>',document)).toBe('');
    expect(trail.buildSoundStoriesHtml('constructor',document)).toBe('');
  });
});

describe('Self-paced echo reading',()=>{
  it('reuses every audio frame in order and preserves all words and punctuation through the phrase cues',()=>{
    let count=0;
    for(const id of ['read1','read2','read3']){
      const data=trail.listeningTask(id).data,uri=bank.listening[id], clips=[], sentences=[];
      for(const [i,t] of data.marks.entries()){
        const sentence=trail.echoSentence(id,i);
        const clip=trail.echoClip(id,i,uri);
        expect(clip.startsWith('data:audio/mpeg;base64,')).toBe(true);
        clips.push(Buffer.from(clip.split(',')[1],'base64'));
        sentences.push(sentence.text);
        expect(sentence.groups[0].at).toBe(t);
        expect(sentence.groups.map(g=>g.text).join(' ')).toBe(sentence.text);
        expect(sentence.groups.every((g,k)=>g.text&&g.at<(sentence.groups[k+1]?.at||data.marks[i+1]||Infinity))).toBe(true);
        expect(sentence.tip.length).toBeGreaterThan(12);
        expect(clips.at(-1).length%144).toBe(0);count++;
      }
      expect(sentences.join(' ')).toBe(trail.LISTENING_TEXT[id]);
      const original=Buffer.from(uri.split(',')[1],'base64');
      expect(Buffer.concat(clips).equals(original.subarray(id==='read2'?0:237))).toBe(true);
      expect(trail.echoClip(id,0,uri.slice(0,-8))).toBe('');
      expect(trail.echoClip(id,data.marks.length,uri)).toBe('');
      expect(trail.echoSentence(id,-1)).toBeNull();
    }
    expect(count).toEqual(16);
    expect(trail.echoClip('sentence1',0,bank.listening.sentence1)).toBe('');
    expect(trail.echoSentence('toString',1)).toBeNull();
  });
  it('keeps evidence, speed and the current question after taking turns with a reader',()=>{
    const {q,all,act,use,win,played}=mount({words:['ship'],listening:'read1'});
    act('listen-library');
    q('[data-st-listen-line="2"]').click();
    expect(q('[data-st-practice=listen-next]').hidden).toBe(false);
    const question=q('.st-listen-question').textContent;
    use('listen-echo');
    expect(q('[data-st-echo-line]').dataset.stEchoLine).toBe('2');
    const voice=played.at(-1);
    expect(voice.src===trail.echoClip('read1',2,bank.listening.read1)).toBe(true);
    expect(q('.st-echo-part.st-line-current').textContent).toMatch(/bright green frog/);
    voice.currentTime=2.67;
    voice.dispatchEvent(new win.Event('timeupdate'));
    expect(q('.st-echo-part.st-line-current').textContent).toContain('flat stone');
    use('echo-picture');
    expect(q('.st-echo-art').hidden).toBe(true);
    use('echo-slow'); use('echo-phrases');
    expect(voice.playbackRate).toEqual(.8);
    voice.dispatchEvent(new win.Event('ended'));
    expect(q('[data-st-your-turn]').getAttribute('data-st-echo-line')).toBe('2');
    expect(all('.st-line-current')).toHaveLength(0);
    expect(q('.st-echo-prompt').textContent).toContain('Your turn');
    use('echo-play');
    expect(played.at(-1).src===voice.src).toBe(true);
    const second=played.at(-1);
    use('echo-next');
    second.dispatchEvent(new win.Event('ended'));
    expect(second.paused).toBe(true);
    expect(q('[data-st-your-turn]')).toBeNull();
    expect(q('[data-st-echo-line]').dataset.stEchoLine).toBe('3');
    expect(played.at(-1).playbackRate).toBe(.8);
    expect(q('.st-echo-art').hidden).toBe(true);
    expect(q('.st-echo-grouped')).toBeTruthy();
    use('echo-picture');use('echo-passage');
    expect(q('.st-listen-question').textContent).toBe(question);
    expect(q('[data-st-listen-line="2"]').getAttribute('aria-pressed')).toBe('true');
    expect(q('[data-st-practice=listen-next]').hidden).toBe(false);
    expect(q('[data-st-practice=listen-slow]').getAttribute('aria-pressed')).toBe('true');
    expect(win.__stActiveVoice).toBeNull();
    use('listen-next');
    expect(q('.st-listen-question').textContent).not.toBe(question);
  });
  it('supports an assigned passage offline and provides a quiet partner fallback if a clip is missing',()=>{
    const cfg={listening:'read2',subject:'phonics',words:['cat','dog']};
    const [,subset]=extract(cfg);
    const a=mount(cfg,true,subset);
    a.act('listen-library'); a.use('listen-echo');
    expect(a.played.at(-1).src===trail.echoClip('read2',0,bank.listening.read2)).toBe(true);
    expect(a.q('[data-st-listening-select]')).toBeNull();
    expect(a.win.document.querySelector('script[src]')).toBeNull();
    expect(Object.keys(subset.listening)).toEqual(['read2']);
    a.use('close');
    const b=mount(cfg,true,{...subset,listening:{}});
    b.act('listen-library');b.use('listen-echo');
    expect(b.q('.st-echo-prompt').textContent).toContain('partner');
    expect(b.q('[data-st-your-turn]')).toBeNull();
    expect(b.played.length).toBe(0);
    b.use('echo-next');
    expect(b.q('.st-echo-line').textContent).toContain('flies straight back');
    expect(b.win.document.querySelector('script[src]')).toBeNull();
  });
  it('draws a distinct still per sentence and can return to the same point on the audio clock',()=>{
    const {document}=page();
    const drawings=new Set();
    for(const id of ['read1','read2','read3']){
      const task=trail.listeningTask(id);
      for(const [i,t] of task.data.marks.entries()) {
        const art=trail.readingFrame(document,task,i);
        expect(art.svg.getAttribute('data-st-listen-art')).toBe(String(i));
        const initial=art.svg.outerHTML;
        expect(initial).not.toMatch(/NaN|undefined|Infinity/);
        drawings.add(initial.replace(/data-st-listen-art="[0-9]"|data-st-frame="[^"]+"/g,''));
        art.seek(t+1.2);
        const playing=art.svg.outerHTML;
        art.seek(t+.1);art.seek(t+1.2);
        expect(art.svg.outerHTML===playing).toBe(true);
        art.still();
        expect(art.svg.outerHTML===initial).toBe(true);
      }
    }
    expect(drawings.size).toBe(16);
  });
  it('keeps Continue during decoder startup and ignores old play failures after a fast replay',async()=>{
    const {q,act,use,win}=mount({listening:'read1'});
    const calls=[];
    win.Audio=class extends win.EventTarget {
      play() { this.paused=false;return new Promise((_resolve,reject)=>calls.push(reject)); }
      pause() { this.paused=true; }
    };
    act('listen-library');use('listen-echo');
    const label=()=>q('[data-st-practice=echo-play]').textContent;
    const clip=win.__stActiveVoice;
    expect(label()).toBe('Pause');
    use('echo-play');
    calls[0](new Error('interrupted during initial playback'));
    await Promise.resolve();
    expect(label()).toBe('Continue');
    expect(win.__stActiveVoice).toBe(clip);
    use('echo-play');use('echo-play');use('echo-play');
    calls[1](new Error('interrupted before resume'));
    await Promise.resolve();
    expect(label()).toBe('Pause');
    expect(win.__stActiveVoice).toBe(clip);
    calls[2](new Error('unavailable'));
    await Promise.resolve();
    expect(win.__stActiveVoice).toBeNull();
    expect(q('.st-echo-prompt').textContent).toContain('partner');
    expect(q('.st-line-current')).toBeNull();
    expect(q('[data-st-your-turn]')).toBeNull();
  });
  it('stops echo playback on Escape and ignores a late end event',()=>{
    const {q,act,use,win,played}=mount({listening:'read3'},false,bank);
    act('listen-library'); use('listen-echo');
    const old=played.at(-1);
    q('dialog').dispatchEvent(new win.KeyboardEvent('keydown',{key:'Escape'}));
    old.dispatchEvent(new win.Event('ended'));
    expect(old.paused).toBe(true);
    expect(q('[data-st-your-turn]')).toBeNull();
    expect(win.__stActiveVoice).toBeNull();
    expect(win.document.activeElement.getAttribute('data-st-action')).toBe('listen-library');
  });
});
