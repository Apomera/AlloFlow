import {describe,it,expect} from 'vitest';
import fs from 'node:fs';
import vm from 'node:vm';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url),read=f=>JSON.parse(fs.readFileSync(f,'utf8'));
const appRequire=createRequire(process.cwd()+'/desktop/web-app/package.json'),window={React:appRequire('react'),AlloModules:{}};
vm.runInNewContext(fs.readFileSync('alt_text_module.js','utf8'),{window,console});
const hash=window.AlloModules.AltText.hashImage;
const glossarySource=fs.readFileSync('view_glossary_source.jsx','utf8');
const getAlt=new Function(glossarySource.slice(0,glossarySource.indexOf('// Lazy Lucide'))+'\nreturn getGlossaryImageAlt;')();
const slug='photosynthesis_grade7',folder='allopacks/media/'+slug+'/',pack=read('allopacks/current/'+slug+'.allopack.json'),manifest=read(folder+'manifest.json');
const get=t=>pack.history.find(r=>r.type===t),refs=pack.history.filter(r=>/-visual-reference$/.test(r.id)),panels=pack.history.filter(r=>r.type==='image'&&!refs.includes(r)).flatMap(r=>r.data.visualPlan.panels);
const slots=[...get('glossary').data.map(g=>({url:g.image,alt:g.imageAlt,hash:g.imageAltHash})),...get('anchor-chart').data.sections.map(s=>({url:s.iconUrl,alt:s.iconAlt,hash:s.iconAltHash})),...get('concept-sort').data.items.map(s=>({url:s.image,alt:s.imageAlt,hash:s.imageAltHash})),...panels.map(p=>({url:p.imageUrl,alt:p.alt,hash:p.altHash}))];
describe('photosynthesis_grade7 illustrated edition',()=>{
it('identifies the exact original without attaching teacher analysis or requesting automatic word help', () => {
  const contract = require('../instructional_context_module.js');
  const source = pack.sampleSourceCheck;
  const reading = get('simplified');
  const snapshot = contract.getSourceSnapshot(source);
  expect(source).toMatchObject({ type: 'analysis', id: 'ph-source-check', sourceFamilyId: 'ph-source-check' });
  expect(snapshot).toMatchObject({ sourceArtifactId: source.id, text: source.data.originalText });
  expect(reading).toMatchObject({
    id: 'ph-reading', data: snapshot.text, sourceFamilyId: source.id,
    instructionalText: { role: 'primary', form: 'same-text-supported', sourceArtifactId: source.id },
    readingSupports: { ownerArtifactId: 'ph-reading', sourceFingerprint: snapshot.fingerprint, status: 'complete' },
  });
  expect(contract.getSourceSnapshot(reading)).toEqual(snapshot);
  expect(contract.isSupportedOriginal(reading)).toBe(true);
  expect(contract.sameReadingSourceFamily(source, reading)).toBe(true);
  expect(contract.isSupportedOriginal({ ...reading, data: reading.data + ' edit' })).toBe(false);
  expect(contract.ensureReadingSourcePairs([reading], { history: [source] })).toEqual([reading]);
  expect(pack.history.some(item => item.type === 'analysis')).toBe(false);
  expect(JSON.stringify(reading)).not.toContain('verifiedFacts');
});
it('keeps the sample readability score separate from the explanation of the science', () => {
  const { localStats, readingLevel } = pack.sampleSourceCheck.data;
  expect(Number.isFinite(localStats.score)).toBe(true);
  expect(readingLevel.range).toBeTruthy();
  expect(readingLevel.explanation).toMatch(/carbon dioxide/i);
  expect(readingLevel.explanation).toMatch(/energy/i);
  expect(readingLevel.explanation).not.toMatch(/\b(?:Flesch|FK|grades?\s+\d|\d+\.\d+)\b/i);
});
it('keeps the example level breakdown on the teacher report and tied to the original text', () => {
  const source = pack.sampleSourceCheck;
  const check = source.levelCheck;
  const original = source.data.originalText;
  const context = require('../instructional_context_module.js');
  expect(check).toMatchObject({
    origin: 'lesson-example', targetGradeLevel: source.data.analysisTargets.grade,
    contentFingerprint: context.fingerprintText(original), checkedChars: original.length, totalChars: original.length
  });
  expect(check.rubric.vocabulary.score).toBe(0);
  expect(check.rubric.sentenceStructure.score).toBe(-1);
  expect(check.rubric.conceptDensity.score).toBe(1);
  expect(new Set(Object.values(check.rubric).map(row => row.reason)).size).toBe(3);
  expect(JSON.stringify(pack.history)).not.toContain(check.rubric.vocabulary.reason);
});
it('fills all 32 native slots with reviewed, portable, correctly described images',()=>{for(const g of get('glossary').data)expect(getAlt(g)).toBe(g.imageAlt);expect(slots).toHaveLength(32);expect(panels).toHaveLength(8);expect(get('anchor-chart').data.sections).toHaveLength(5);expect(get('concept-sort').data.items).toHaveLength(9);for(const s of slots){expect(s.url).toMatch(/^data:image\/webp;base64,/);expect(s.alt.length).toBeGreaterThan(20);expect(s.alt.length).toBeLessThanOrEqual(250);expect(s.hash).toBe(hash(s.url));}expect(pack.allopack.resourceIllustrations.pendingSortImages).toBe(0);expect(JSON.stringify(pack).length).toBeLessThan(2000000);});
it('embeds the selected reviewed files and retains an auditable manifest',()=>{const records=read(folder+'embedded-assets.json');expect(records).toHaveLength(32);expect(manifest.status).toBe('complete');for(const a of manifest.assets){expect(a.status).toBe('visual-review-passed');expect(a.prompt).toBeTruthy();expect(fs.existsSync(folder+a.file)).toBe(true);}for(const r of records)expect(slots.some(s=>s.url==='data:image/webp;base64,'+fs.readFileSync(folder+r.file).toString('base64'))).toBe(true);});
it('keeps the source learning resources with valid answer keys, categories, and references',()=>{
// The text-only edition (allopacks/photosynthesis_grade7.allopack.json) was retired 2026-11-02; its resource ids/types, glossary terms, sort categories and quiz length are pinned from git HEAD.
const source={"ph-directions":"directions","ph-reading":"simplified","ph-glossary":"glossary","ph-anchor":"anchor-chart","ph-memory":"memory-aid","ph-timeline":"timeline","ph-outline":"outline","ph-sort":"concept-sort","ph-quiz":"quiz","ph-frames":"sentence-frames","ph-faq":"faq","ph-challenge":"applied-challenge"};for(const[id,type]of Object.entries(source))expect(pack.history.find(x=>x.id===id)?.type,id).toBe(type);
const ids=pack.history.map(r=>r.id);expect(new Set(ids).size).toBe(ids.length);
expect(get('glossary').data.map(g=>g.term)).toEqual(["Photosynthesis","Chlorophyll","Chloroplast","Glucose","Stomata","Respiration","Pigment","Reactant","Product","Energy"]);for(const g of get('glossary').data)expect(g.def,g.term).toBeTruthy();
const quiz=get('quiz').data.questions;expect(quiz).toHaveLength(7);for(const q of quiz){expect(q.question).toBeTruthy();if(q.type==='mcq'){expect(q.options.filter(x=>x===q.correctAnswer),q.question).toHaveLength(1);expect(new Set(q.options).size).toBe(q.options.length);}else expect(q.expectedAnswer,q.question).toBeTruthy();}
const sort=get('concept-sort').data,cats=["p-in","p-out","p-place"];expect(sort.categories.map(c=>c.id)).toEqual(cats);for(const i of sort.items)expect(cats,i.id).toContain(i.categoryId);for(const c of cats)expect(sort.items.some(i=>i.categoryId===c),c).toBe(true);
for(const s of get('anchor-chart').data.sections){expect(s.label).toBeTruthy();expect(s.bullets.length).toBeGreaterThan(0);}
const links=[...get('directions').data.objectives.map(o=>o.resourceRef),...pack.history.map(r=>r.data?.lessonRef?.resourceId)].filter(Boolean);expect(links.length).toBeGreaterThan(0);for(const l of links)expect(ids,l).toContain(l);
expect(panels.every(p=>p.caption&&p.title&&p.altSource==='vision')).toBe(true);expect(get('directions').data.body).not.toContain('Images are planned');});
it('adds conceptual visual-reference companions that resolve to their activity and stay pending review',()=>{
expect(refs.map(r=>r.id)).toEqual(["ph-memory-visual-reference","ph-challenge-visual-reference"]);expect(pack.allopack.resourceIllustrations.visibleConceptReferenceResources).toBe(refs.length);
const refPanels=refs.flatMap(r=>r.data.visualPlan.panels);
for(const r of refs){expect(pack.history.some(x=>x.id===r.id.replace(/-visual-reference$/,'')),r.id).toBe(true);expect(r.meta).toContain('educator review pending');}
for(const p of refPanels){expect(p.imageUrl).toMatch(/^data:image\/webp;base64,/);expect(p.altHash).toBe(hash(p.imageUrl));expect(p.alt.length).toBeGreaterThan(20);expect(p.alt.length).toBeLessThanOrEqual(250);expect(p.altSource).toBe('vision');expect(p.title).toBeTruthy();expect(p.caption).toMatch(/ only\. /);expect(p.labels).toBeUndefined();}
for(const c of get('memory-aid').data.cards.filter(c=>c.visualImage)){expect(c.visualNeedsReview).toBe(true);expect(refPanels.some(p=>p.imageUrl===c.visualImage&&p.alt===c.visualAlt)).toBe(true);}
const visual=get('applied-challenge').data.visual;if(visual){expect(visual.reviewed).toBe(false);expect(refPanels.some(p=>p.imageUrl===visual.image&&p.alt===visual.alt)).toBe(true);}});
it('passes the production artifact envelope and keeps classroom claims bounded',()=>{const C=require('../agent_core_contracts_module.js');const result=C.validateArtifact({schemaVersion:C.SCHEMA_VERSION,artifactId:slug+'-illustrated',type:'allopack',title:pack.allopack.title,language:'en',data:pack});expect(result.ok,JSON.stringify(result.errors)).toBe(true);expect(pack.allopack.illustrations.review).toContain('educator review pending');expect(get('directions').data.body).toContain(manifest.note);});
});



describe('Scientific diagram and content audit',()=>{
it('keeps directions and molecular or motion conventions consistent',()=>{
const svg=k=>fs.readFileSync(folder+manifest.assets.find(a=>a.sourceKey===k).vectorFile,'utf8');
for(const tag of ['co2-in','water-in','energy-in','oxygen-out','sugar-out'])expect(svg('inputs')).toContain('data-flow="'+tag+'"');expect((svg('water').match(/<circle/g)||[]).length).toBe(3);expect((svg('co2').match(/<circle/g)||[]).length).toBe(3);expect((svg('oxygen').match(/<circle/g)||[]).length).toBe(2);expect(get('concept-sort').data.categories[0].label).toBe('INPUT (material or energy)');expect(get('simplified').data).toContain('Light supplies energy, not atoms');
});
it('records every changed field and retains valid answer keys',()=>{
for(const q of get('quiz').data.questions.filter(q=>q.type==='mcq'))expect(q.options).toContain(q.correctAnswer);
const changes=read(folder+'content-refinements.json');expect(changes.length).toBe(pack.allopack.contentRefinements.count);
// Text edition retired 2026-11-02: the "from" side is gone, so each logged refinement must still hold its "to" value (memory-cue pictures added 2026-11-02 ignored).
for(const c of changes){let now=pack.history.find(r=>r.id===c.resourceId);for(const key of c.path.split('.'))now=now[key];expect(c.to).not.toEqual(c.from);const art=n=>JSON.parse(JSON.stringify(n),(k,v)=>/^visual(Image|Alt|NeedsReview)/.test(k)||(c.stripArtwork&&/^(image|iconUrl|iconAlt)/.test(k))?undefined:v);expect(art(now),c.resourceId+' '+c.path).toEqual(art(c.to));}
});});
