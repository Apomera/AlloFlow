import {it,expect} from 'vitest';import fs from 'node:fs';import crypto from 'node:crypto';
const read=f=>JSON.parse(fs.readFileSync(f,'utf8').replace(/^﻿/,''));
const pack=read('allopacks/current/water_cycle_grade6.allopack.json');
const digest=x=>crypto.createHash('sha256').update(JSON.stringify(JSON.parse(JSON.stringify(x),(k,v)=>/^(image|iconUrl|iconAlt|visual)/.test(k)?undefined:v))).digest('hex').slice(0,16);
// The text-only edition was retired 2026-11-02. Digests of its picture-free activity data are pinned from git HEAD
// (allopacks/water_cycle_grade6.allopack.json); a deliberate content edit must re-pin the changed activity.
it('keeps the revised core science and added activities of the retired text edition',()=>{
  const source={"simplified":"30395ea33e2cf2b4","quiz":"e0ca5f7ad6622f4a","sentence-frames":"2fd11c9c90406344","faq":"de9277475066df1c","memory-aid":"00dd171fc71592ab","applied-challenge":"02dae20cd5b27056"};
  for(const [t,hash] of Object.entries(source))expect(digest(pack.history.find(r=>r.type===t).data),t).toBe(hash);
  // Also retain the checks from before study links and individual choice feedback.
  for(const [type,hash] of Object.entries({quiz:'df1900d764c73d72','sentence-frames':'b90fc096622c4de7'})) {
    const data=pack.history.find(row=>row.type===type).data;
    const original=JSON.parse(JSON.stringify(data),(k,v)=>k==='studyKey'||k==='optionFeedback'?undefined:v);
    expect(digest(original),type).toBe(hash);
  }
});
it('distinguishes infiltration from groundwater and qualifies the simple cycle model',()=>{for(const p of [pack]){const reading=p.history.find(r=>r.type==='simplified').data;expect(reading).toContain('Water soaking into soil does not all become groundwater at once');expect(reading).toContain('no single starting point or fixed order');expect(p.history.find(r=>r.type==='quiz').data.questions[5].expectedAnswer).toContain('soil moisture');expect(p.history.find(r=>r.type==='concept-sort').data.categories.find(c=>c.id==='c-cond').label).toContain('DROPLETS');}});
it('marks new fact sets as awaiting educator review, with source references and bound hashes',()=>{for(const p of [pack])for(const n of [...p.history.find(r=>r.type==='memory-aid').data.cards,p.history.find(r=>r.type==='applied-challenge').data.brief]){expect(n.factVerified).toBe(false);expect(n.factReview.status).toBe('pending-educator-review');expect(n.factReview.sources.length).toBeGreaterThan(0);expect(n.factReview.factsHash).toMatch(/^[a-f0-9]{64}$/);}});
it('uses a fictional proposal and prevents a shallow tray model from claiming aquifer recharge',()=>{const c=pack.history.find(r=>r.type==='applied-challenge').data;expect(c.brief.context).toContain('Fictional case');expect(c.supports.parallelExample.move).toContain('not proof of groundwater recharge');expect(c.brief.constraints.join(' ')).toContain('do not dig');});
