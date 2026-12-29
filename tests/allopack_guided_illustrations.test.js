import { describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync, readdirSync } from 'node:fs';

const require = createRequire(import.meta.url);
const scope = { AlloModules:{}, React:require('../desktop/web-app/node_modules/react') };
for(const name of ['alt_text', 'view_resource_context']) {
  new Function('window', readFileSync(name+'_module.js','utf8'))(scope);
}
const {lessonStudyFor}=scope.AlloModules.ResourceContext;
const {hashImage}=scope.AlloModules.AltText;

describe('Interactive illustration coverage of packaged lessons', () => {
  it('keeps each guided lesson connected to a real paragraph, its original pictures and eligible tasks', () => {
    const folder='allopacks/current/';
    let tested=0;
    for (const filename of readdirSync(folder).filter(f=>f.endsWith('.allopack.json'))) {
      const {history}=JSON.parse(readFileSync(folder+filename,'utf8'));
      const resolve=resource=>lessonStudyFor({resource,history,hashImage});
      const links=history.filter(r=>r.type==='simplified').flatMap(r=>resolve(r)?.reading?.links || []);
      const context=filename.replace('.allopack.json','');
      const teacherGraded = new Set(history.filter(r=>r.type==='quiz' && r.data?.deliverySettings?.feedbackTiming==='teacher-graded').map(r=>r.id));
      const images=history.filter(r=>r.type==='image');
      let points=0, anchors=0;
      for (const image of images) {
        const study=resolve(image);
        const panels=image.data?.visualPlan?.panels||[];
        for (const [i,panel] of panels.entries()) {
          if (!panel.explorePoints) continue;
          const label=context+' / '+panel.id;
          expect(panel.explore.imageHash,label).toBe(hashImage(panel.imageUrl));
          expect(panel.explore.aspectRatio,label).toBeGreaterThan(0);
          expect(panel.alt?.trim(),label).toBeTruthy();
          const active=study?.points(i);
          expect(active?.length,label).toBe(panel.explorePoints.length);
          for(const [n,pt] of panel.explorePoints.entries()) {
            points++;
            const resolved=active[n];
            expect(resolved.label,label).toBe(pt.label);
            expect(resolved.practice,label).toBeTruthy();
            if (pt.check) {
              expect(teacherGraded.has(pt.check.resourceRef),label).toBe(false);
              expect(resolved.check?.resourceRef,label).toBe(pt.check.resourceRef);
            }
            if (pt.explain) expect(resolved.writing?.resourceRef,label).toBe(pt.explain.resourceRef);
            if (!pt.reading) continue;
            anchors++;
            const match=links.find(link=>link.image.resourceRef===String(image.id)
              && link.image.panelId===panel.id && link.image.pointId===pt.id);
            expect(match?.cue,label).toBe(pt.reading.cue);
            if (pt.reading.term) expect(match.word?.term,label).toBe(pt.reading.term);
          }
        }
      }
      if (!points) continue;
      expect(points,context).toBeGreaterThanOrEqual(2);
      expect(anchors,context).toBeGreaterThan(0);
      expect(links.length,context).toBe(anchors);
      tested++;
    }
    expect(tested).toBeGreaterThanOrEqual(101);
  }, 45000);
});
