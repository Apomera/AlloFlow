const fs=require('fs'),path=require('path'),{chromium}=require('playwright');
const root=path.resolve(__dirname,'..'),folder=path.join(root,'allopacks/media/resource_backfill');
const read=p=>JSON.parse(fs.readFileSync(p,'utf8').replace(/^\uFEFF/,''));
function hash(s){let h=0x811c9dc5;const mix=c=>{h^=c;h=Math.imul(h,0x01000193)>>>0;};String(s.length).split('').forEach(c=>mix(c.charCodeAt(0)));for(let i=0,step=Math.max(1,Math.floor(s.length/4096));i<s.length;i+=step)mix(s.charCodeAt(i));return 'img-'+s.length.toString(36)+'-'+h.toString(16).padStart(8,'0');}
function apply(pack, slug) {
  const file = path.join(folder, 'encoded.json');
  if (!fs.existsSync(file)) return pack;
  const data = read(file)[slug];
  if (!data) return pack;
  let anchors = 0, cards = 0;
  for (const r of pack.history) {
    if (r.type === 'anchor-chart') r.data.sections.forEach((s, i) => {
      const a = data.anchor[i];
      if (!a) throw Error('Missing anchor ' + slug + ':' + i);
      Object.assign(s, {iconUrl: a.url, iconAlt: a.alt, iconAltSource: 'vision', iconAltHash: a.hash});
      anchors++;
    });
    if (r.type === 'concept-sort') r.data.items.forEach((s, i) => {
      const a = data.sort[i];
      if (!a) return;
      if (a.itemId !== s.id) throw Error('Sort mapping mismatch ' + slug + ':' + s.id);
      Object.assign(s, {image: a.url, imageAlt: a.alt, imageAltSource: 'vision', imageAltHash: a.hash, imageDecorative: false});
      cards++;
    });
  }
  // A later collection pass may have recorded other illustrated resources and review notes.
  pack.allopack.resourceIllustrations = {
    review: 'Visually reviewed; educator review pending',
    ...pack.allopack.resourceIllustrations,
    version: 1,
    anchorSectionImages: anchors,
    conceptSortCardImages: cards,
    pendingSortImages: data.sort.filter(a => !a).length,
    textPolicy: 'Text-free artwork; original activity text stays editable'
  };
  return pack;
}
async function main(){const maps=read(path.join(folder,'mappings.json')),newAssets=read(path.join(folder,'manifest.json')).assets,browser=await chromium.launch({headless:true}),encoded={};try{const page=await browser.newPage();for(const [slug,m] of Object.entries(maps)){const manifest=read(path.join(root,'allopacks/media',slug,'manifest.json')),pack=read(path.join(root,'allopacks/illustrated',slug+'.allopack.json'));encoded[slug]={};for(const kind of ['anchor','sort']){encoded[slug][kind]=[];for(let i=0;i<m[kind].length;i++){const id=m[kind][i],a=id.startsWith('+')?newAssets.find(a=>a.id==='resource-'+id.slice(1)):manifest.assets.find(a=>a.id===id);if(!a){encoded[slug][kind].push(null);continue;}if(!a.alt)throw Error('Unreviewed '+id);const file=id.startsWith('+')?path.join(folder,a.file):path.join(root,'allopacks/media',slug,a.file),src='data:image/'+(file.endsWith('.webp')?'webp':'png')+';base64,'+fs.readFileSync(file).toString('base64');
// Preserve the exact WebP when the source is already the embedded classroom image.
const url=a.encoding==='embedded-webp'?src:await page.evaluate(async src=>{const img=new Image();img.src=src;await img.decode();const c=document.createElement('canvas'),scale=Math.min(1,280/Math.max(img.width,img.height));c.width=Math.round(img.width*scale);c.height=Math.round(img.height*scale);c.getContext('2d').drawImage(img,0,0,c.width,c.height);return c.toDataURL('image/webp',.68);},src);let alt=a.alt;if(slug==='states_of_matter_grade4'&&kind==='sort'&&i===2)alt='A tied, translucent balloon is inflated; its interior looks clear.';encoded[slug][kind].push({asset:id,url,alt,hash:hash(url),...(kind==='sort'?{itemId:pack.history.find(r=>r.type==='concept-sort').data.items[i].id}:{})});}}}fs.writeFileSync(path.join(folder,'encoded.json'),JSON.stringify(encoded));for(const slug of Object.keys(maps)){const file=path.join(root,'allopacks/illustrated',slug+'.allopack.json'),p=apply(read(file),slug);let json=JSON.stringify(p,null,2)+'\n';if(json.length>2000000)json=JSON.stringify(p)+'\n';if(json.length>2000000)throw Error('Pack too large '+slug);fs.writeFileSync(file,json);console.log(JSON.stringify({slug,...p.allopack.resourceIllustrations,bytes:Buffer.byteLength(json)}));}}finally{await browser.close();}}
module.exports=apply;if(require.main===module)main().catch(e=>{console.error(e);process.exitCode=1;});
