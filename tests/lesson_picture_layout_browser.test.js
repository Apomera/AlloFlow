import { chromium } from 'playwright';
import { expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

it('keeps text off the picture, preserves touch targets and returns focus after magnification', async () => {
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage({ viewport:{ width:320, height:680 }, hasTouch:true });
    await page.route('**/*', route => route.abort());
    await page.setContent('<!doctype html><main></main>');
    const css = JSON.parse(readFileSync('app/asset-manifest.json','utf8')).files['main.css'];
    await page.addStyleTag({path:resolve('app',css.replace(/^\//,''))});
    for (const lib of ['react/umd/react.production.min.js','react-dom/umd/react-dom.production.min.js']) {
      await page.addScriptTag({path:resolve('desktop/web-app/node_modules',lib)});
    }
    await page.evaluate(()=>{ window.AlloModules={}; });
    await page.addScriptTag({path:resolve(process.env.ALLO_PICTURE_CANDIDATE || 'desktop/web-app/public','visual_panel_module.js')});
    const pack = JSON.parse(readFileSync('allopacks/current/counting_making_ten_grade_k.allopack.json','utf8'));
    const data = pack.history.find(row=>row.id==='km-visual-counting').data;
    await page.evaluate(data=>{
      const guide = data.visualPlan.panels.map((p,panelIndex)=>p.explorePoints.map((pt,i)=>({
        ...pt,x:50+i*2,y:52, image:{panelIndex, pointId:pt.id}
      })));
      ReactDOM.flushSync(()=>ReactDOM.createRoot(document.querySelector('main')).render(React.createElement(
        AlloModules.VisualPanelGrid, {studyPicture:true,isTeacherMode:false,t:key=>key,visualPlan:data.visualPlan,
          initialAnnotations:data.annotations,lessonStudy:{points:i=>guide[i],usePoint(){}}})));
    },data);
    const first = page.locator('[data-visual-panel-index="0"]');
    await first.locator('.vp-hotspot').first().waitFor();
    for (const [width,font,dir] of [[320,16,'ltr'],[390,32,'rtl'],[844,16,'ltr']]) {
      await page.setViewportSize({width,height:width===844?390:680});
      await page.evaluate(([value,dir])=>{document.documentElement.style.fontSize=value+'px';document.documentElement.dir=dir;},[font,dir]);
      await expect.poll(()=>first.evaluate(el=>{
        const boxes = [...el.querySelectorAll('.vp-hotspot')].map(b=>b.getBoundingClientRect());
        const img=el.querySelector('img').getBoundingClientRect();
        return boxes.length===3 && boxes.every((a,i)=>a.width>=44 && a.height>=44 &&
          a.left>=img.left-1 && a.right<=img.right+1 && a.top>=img.top-1 && a.bottom<=img.bottom+1 &&
          boxes.slice(i+1).every(b=>Math.abs(a.x-b.x)>=43.9||Math.abs(a.y-b.y)>=43.9)) &&
          document.documentElement.scrollWidth<=innerWidth;
      })).toBe(true);
      expect(await first.locator('.visual-label').count()).toBe(0);
    }
    await first.locator('.vp-hotspot').nth(1).tap();
    await expect.poll(()=>first.locator('.vp-note').innerText()).toBe(data.visualPlan.panels[0].explorePoints[1].description);
    await first.locator('[data-vp-key] summary').press('Enter');
    expect(await first.locator('[data-vp-key] li').allTextContents()).toContain('Last One Tells How Many');
    const keyLabel = first.locator('[data-vp-key] button').first();
    await keyLabel.press('Enter');
    await first.locator('dialog[open] .vp-markers > .vp-halo').waitFor();
    expect(await first.locator('dialog').getAttribute('aria-label')).toContain(await keyLabel.innerText());
    await page.keyboard.press('Escape');
    await expect.poll(()=>keyLabel.evaluate(el=>el===document.activeElement)).toBe(true);
    const zoom = first.locator('[data-vp-enlarge]');
    await zoom.press('Enter');
    await first.locator('dialog[open]').waitFor();
    await first.getByRole('button',{name:'Zoom in'}).press('Enter');
    expect(await first.locator('dialog output').innerText()).toBe('200%');
    await page.keyboard.press('Escape');
    await expect.poll(()=>zoom.evaluate(el=>el===document.activeElement)).toBe(true);
    expect(await first.locator('dialog').count()).toBe(0);
    expect(await first.locator('[data-lesson-point][aria-pressed=true]').count()).toBe(1);
  } finally { await browser.close(); }
},60000);
