import {describe,it,expect} from 'vitest';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
// React lives under desktop/web-app, not the repo root (same trick as tests/activities_resource.test.js).
const requireApp=createRequire(path.join(process.cwd(),'desktop','web-app','package.json'));
const React=requireApp('react');
const ReactDOMServer=requireApp('react-dom/server');
const babel=require('@babel/core');
const read=p=>JSON.parse(fs.readFileSync(p,'utf8').replace(/^\uFEFF/,''));
const pack=read('allopacks/current/water_cycle_grade6.allopack.json');
const glossary=pack.history.find(r=>r.type==='glossary').data;
// Lesson panels; the 2026-11-02 collection pass added memory/challenge reference companions.
const references=pack.history.filter(r=>r.type==='image'&&/-visual-reference$/.test(r.id));
const panels=pack.history.filter(r=>r.type==='image'&&!references.includes(r)).flatMap(r=>r.data.visualPlan.panels);
const source=fs.readFileSync('view_glossary_source.jsx','utf8');
const helper=source.slice(0,source.indexOf('// Lazy Lucide'));
const getAlt=new Function(helper+'\nreturn getGlossaryImageAlt;')();
const window={React,AlloModules:{}};
vm.runInNewContext(fs.readFileSync('alt_text_module.js','utf8'),{window,console});
const {hashImage}=window.AlloModules.AltText;
describe('illustrated water cycle accessibility and portability',()=>{
 it('contains ten glossary pictures and fourteen lesson panels with matching image-specific descriptions',()=>{
  expect(glossary).toHaveLength(10);expect(panels).toHaveLength(14);
  for(const item of glossary){expect(getAlt(item)).toBe(item.imageAlt);expect(item.imageAlt.length).toBeGreaterThan(20);expect(item.imageAlt.length).toBeLessThanOrEqual(250);expect(item.imageAltHash).toBe(hashImage(item.image));}
  for(const p of panels){expect(p.alt.length).toBeGreaterThan(20);expect(p.alt.length).toBeLessThanOrEqual(250);expect(p.altHash).toBe(hashImage(p.imageUrl));expect(p.altSource).toBe('vision');expect(p.decorative).toBe(false);}
  const companions=references.flatMap(r=>r.data.visualPlan.panels);expect(references.map(r=>r.id).sort()).toEqual(['wc-challenge-visual-reference','wc-memory-visual-reference']);expect(companions).toHaveLength(4);
  for(const p of companions){expect(p.alt.length).toBeGreaterThan(20);expect(p.altHash).toBe(hashImage(p.imageUrl));expect(p.caption).toBeTruthy();expect(p.decorative).toBe(false);}
 });
 it('never names the term inside its own picture description (flashcard quiz mode shows the image)',()=>{
  for(const item of glossary){expect(item.imageAlt.toLowerCase()).not.toContain(item.term.toLowerCase());}
 });
 it('embeds exactly the reviewed files without network image dependencies',()=>{
  const manifest=read('allopacks/media/water_cycle_grade6/manifest.json');
  const urls=[...glossary.map(i=>i.image),...panels.map(i=>i.imageUrl)];
  expect(new Set(urls).size).toBe(24);
  // The 2026-11-02 collection pass re-encoded these (<=768px WebP q72) to fit pack budgets, so
  // pin the 1:1 mapping through each reviewed description instead of the original bytes.
  expect(manifest.assets).toHaveLength(24);
  const alts=[...glossary.map(i=>i.imageAlt),...panels.map(p=>p.alt)];
  for(const a of manifest.assets)expect(alts,a.file).toContain(a.alt);
  for(const u of urls)expect(u.startsWith('data:image/webp;base64,')).toBe(true);
 });
 it('keeps native editable labels and captions separate from images',()=>{
  const labels=panels.flatMap(p=>p.labels);
  expect(labels.length).toBeGreaterThan(0);
  for(const l of labels){expect(l.text).toBeTruthy();expect(l.anchorX).toBeGreaterThanOrEqual(0);expect(l.anchorX).toBeLessThanOrEqual(100);expect(l.anchorY).toBeGreaterThanOrEqual(0);expect(l.anchorY).toBeLessThanOrEqual(100);}
  for(const p of panels)expect(p.caption).toBeTruthy();
 });
 it('meets the actual artifact contract',()=>{
  const Contracts=require('../agent_core_contracts_module.js');
  const report=Contracts.validateArtifact({schemaVersion:Contracts.SCHEMA_VERSION,artifactId:'allopack-water-cycle-grade6-illustrated',type:'allopack',title:pack.allopack.title,language:'en',data:pack});
  expect(report.ok,JSON.stringify(report.errors)).toBe(true);
 });
 it('does not announce stale or decorative glossary descriptions',()=>{
  const item=glossary[0];
  expect(getAlt({...item,image:glossary[1].image})).toBe('');
  expect(getAlt({...item,imageDecorative:true})).toBe('');
  expect(getAlt({image:item.image})).toBe('');
  expect(getAlt({...item,imageAlt:'   '})).toBe('');
 });
 it('renders descriptions in the actual table, lightbox, and both flashcard image tags',()=>{
  const tags=[...source.matchAll(/<img[\s\S]*?\/>/g)].map(m=>m[0]).filter(tag=>tag.includes('getGlossaryImageAlt('));
  expect(tags.length).toBeGreaterThanOrEqual(3);
  for(const tag of tags){
   const code=babel.transformSync('function Render(){return ('+tag+');}',{plugins:['@babel/plugin-transform-react-jsx'],babelrc:false,configFile:false}).code;
   const render=new Function('React','item','zoomItem','generatedContent','flashcardIndex','glossaryImageSize',helper+'\n'+code+'\nreturn Render;')(React,glossary[0],glossary[0],{data:glossary},0,150);
   const html=ReactDOMServer.renderToStaticMarkup(React.createElement(render));
   expect(html).toContain('alt="'+glossary[0].imageAlt+'"');
   expect(html).not.toContain('role="presentation"');
  }
 // Babel-transforms three JSX tags and server-renders each one. That is well over
 // vitest's 5s default on this OneDrive tree, where it failed intermittently.
 }, 30000);
 it('preserves images and alt text through JSON serialization',()=>{
  const restored=JSON.parse(JSON.stringify(pack));
  expect(restored.history).toEqual(pack.history);
 });
 it('publishes the grade-six pilot and no longer lists the retired grade 2-3 lesson',()=>{
  const catalog=read('catalog/index.json');
  // The text-only grade 2-3 seed lesson was retired from the catalog in favour of the
  // illustrated editions; catalog/approved/water_cycle.json is gone, so an entry for it
  // would be a 404 for every teacher who clicked it.
  expect(catalog.entries.find(e=>e.slug==='water_cycle')).toBeUndefined();
  // 2026-11-02: one current illustrated pack per topic; this older illustrated copy is kept but unlisted.
  expect(catalog.entries.find(e=>e.slug==='water_cycle_grade6').path).toBe('allopacks/current/water_cycle_grade6.allopack.json');
  expect(catalog.entries.find(e=>e.slug==='water_cycle_grade6_illustrated')).toBeUndefined();
 });
});

