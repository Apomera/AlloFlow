// The dashboard can open before mobile defaults in the deferred font library arrive.
// Reproduce the load *after* the teacher has reached a specific review control.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { chromium } from 'playwright';
import { expect, it } from 'vitest';

it('keeps the reviewed work and family preview in place at 200% text during a late stylesheet load', async () => {
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage({ viewport:{width:320,height:640}, reducedMotion:'reduce' });
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.route('**/*', route => route.abort());
    await page.setContent('<!doctype html><html lang="en" style="font-size:32px"><body><div id="root"></div></body></html>');
    const css = JSON.parse(readFileSync('app/asset-manifest.json','utf8')).files['main.css'];
    await page.addStyleTag({path:resolve('app',css.replace(/^\//,''))});
    for (const lib of ['react/umd/react.production.min.js','react-dom/umd/react-dom.production.min.js']) {
      await page.addScriptTag({path:resolve('desktop/web-app/node_modules',lib)});
    }
    await page.evaluate(() => {
      window.AlloModules = {};
      const t = key => key.split('.').at(-1).replaceAll('_',' ');
      window.AlloLanguageContext = React.createContext({t});
      window.__alloT = t;
    });
    for (const file of ['resource_content_fingerprint_module.js','quiz_live_aggregators.js','app_styles_module.js',
                       process.env.ALLO_TEACHER_CANDIDATE || 'teacher_module.js']) {
      await page.addScriptTag({path:resolve(file)});
    }
    await page.evaluate(() => {
      const q = { type:'mcq',question:'What can form a cloud?',options:['Droplets','Stars'],correctAnswer:'Droplets',
        transferPrompt:'Why can you see your breath on a cold day?' };
      const version = window.AlloModules.QuizLiveAggregators.assessmentItemSignature(q);
      const answer = { number:1,answered:true,hasResponse:true,questionSignature:version,answer:{optionIdx:0,optionText:'Droplets'},
        practice:[{response:'Droplets',note:{version,choice:0,authorship:'own',reason:'Vapor cooled.'}}],
        transferPrompt:q.transferPrompt,transferScored:false,transferResponse:'My breath condenses.' };
      const student = { id:'demo',kind:'alloflow-student-submission',timestamp:'2026-12-01T12:00:00Z',
        studentNickname:'Demo',history:[{id:'rain',type:'quiz',data:{questions:[q]}}],
        responses:{rain:{assessmentDraft:{items:[answer],attemptId:'one',assessmentIdentity:{resourceId:'rain',workspaceScope:'demo'}}}} };
      const h = React.createElement;
      const root = ReactDOM.createRoot(document.getElementById('root'));
      ReactDOM.flushSync(()=>root.render(h(React.Fragment,null,h(AlloModules.AppStyles.AppStyles),
        h(AlloModules.TeacherDashboard,{ dashboardData:[student],dashboardView:'detail',selectedStudentId:'demo',
          onClose:()=>{},addToast:()=>{},setDashboardData:()=>{} }))));
    });
    expect(errors).toEqual([]);
    await page.locator('[data-td-learning-item] summary').first().press('Enter',{timeout:5000});
    await page.locator('[data-td-verdict="demonstrated"]').first().press('Space',{timeout:5000});
    const button = page.locator('[data-td-family-preview]').first();
    await button.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
    const position = () => button.evaluate(el=>{
      const r=el.getBoundingClientRect(), scroller=el.closest('[data-td-scroll]');
      return {x:r.left,y:r.top,width:r.width,overflow:scroller.scrollWidth-scroller.clientWidth,
        hit:el.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2))};
    });
    const before = await position();
    expect(before.hit).toBe(true);
    expect(before.width).toBeGreaterThan(220);
    await page.addScriptTag({path:resolve('ui_font_library_module.js')});
    await page.locator('style#alloflow-ui-font-library-css').waitFor({state:'attached',timeout:5000});
    await page.evaluate(async () => {
      document.body.getBoundingClientRect();
      await Promise.allSettled(document.getAnimations().filter(a=>Number.isFinite(a.effect?.getTiming().iterations)).map(a=>a.finished));
    });
    const after = await position();
    const sizes = await page.locator('[data-td-verdict]').evaluateAll(nodes => nodes.map(n => n.closest('label').offsetHeight));
    expect(Math.min(...sizes)).toBeGreaterThanOrEqual(44);
    expect(after.hit).toBe(true);
    expect(after.overflow).toBeLessThanOrEqual(1);
    for (const k of ['x','y','width']) expect(Math.abs(after[k]-before[k])).toBeLessThan(2);
    expect(errors).toEqual([]);
  } finally {
    await browser.close();
  }
},60000);
