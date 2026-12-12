// Reuse the same offline Word Sounds builder, audio banks and home-language controls as the maker.
const fs=require('node:fs'),path=require('node:path'),{execFileSync}=require('node:child_process');
const tool=require('../make_word_sounds_packet.cjs');
function compressor(){
  const cache=new Map();
  return uri=>{
    if(!cache.has(uri)){
      const input=Buffer.from(uri.slice(uri.indexOf(',')+1),'base64');
      const output=execFileSync('ffmpeg',['-v','error','-i','pipe:0','-map_metadata','-1',
        '-ac','1','-ar','22050','-b:a','64k','-threads','1','-f','mp3','pipe:1'],
        {input,windowsHide:true,maxBuffer:4*1024*1024});
      cache.set(uri,'data:audio/mpeg;base64,'+output.toString('base64'));
    }
    return cache.get(uri);
  };
}
async function buildWords(root,station,directions,publish){
  const parts=tool.loadParts(),banks=tool.loadBanks({shards:false});
  // The CLI reads its inputs in the checkout. A concurrent edit must not mix
  // a different player or bank into the already copied release.
  for(const file of ['word_sounds_core.js','word_sounds_packet_builder.js','word_sounds_pronunciations.js',
    'word_sounds_phonemes_en.js','word_sounds_take_home_loader.js','word_sounds_wordlist_en.js',
    'word_audio_kokoro_bank.json','audio_bank_kokoro.json','audio_bank_teach.json',
    'audio_bank/phonemes.json','audio_bank/instructions.json','audio_bank/words.json']){
    if(!fs.readFileSync(path.join(root,file)).equals(fs.readFileSync(path.resolve(__dirname,'../..',file))))
      throw Error('Source changed during build. Rebuild after the edit to '+file);
  }
  const portable=tool.ffmpegOnPath();
  const audio=portable?{toWav:tool.ffmpegToWav(),toMp3:compressor()}:{allowUnconverted:true};
  if(!portable)console.warn('FFmpeg unavailable. Word Sounds will use the existing WebM recordings.');
  const id='word_sounds',title='Blend sounds and find rhymes',variants={};
  const languages=station.listWordSoundsLanguages().map(pack=>pack.code);
  if(languages.length!==Object.keys(directions).length||languages.some(c=>!directions[c]))
    throw Error('Every Word Sounds language needs a matching audio bank');
  for(const lang of ['en',...Object.keys(directions)]){
    if(lang!=='en'&&(!languages.includes(lang)||!/^[a-z]{2}$/.test(lang)))throw Error('Unsupported direction language '+lang);
    const bank=directions[lang],codes=bank?[lang]:languages;
    const loader={...parts.loader,buildHtml:(lesson,options)=>parts.loader.buildHtml(lesson,
      {...options,homeLanguages:codes,stationBilingual:station})};
    const result=await parts.builder.buildPacket({...parts,...audio,loader,banks:{...banks,directions:bank},
      seed:12,words:'map sun fish cat hat run',activities:['blending','rhyming'],choices:'easy',
      helpPlan:{mode:'practice'},title});
    if(result.exceptions.length||result.manifest.items.total!==12||
      (bank&&!['inst_blending','inst_rhyming'].every(k=>bank.instructions[k]&&result.html.includes(bank.instructions[k]))))
      throw Error('Check the Word Sounds activity for '+lang);
    const name=lang==='en'?id:id+'_'+lang;
    variants[lang]={id:name,sha256:publish(name,result.html,codes)};
  }
  return {id,title,description:'Listen to English sounds. Put them together to make words and find words that rhyme.',
    original:'Word Sounds phonics blending rhyming audio',subject:'Reading & writing',band:'K-2',variants,sha256:variants.en.sha256};
}
module.exports={buildWords};
