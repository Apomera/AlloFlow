import { chromium } from 'playwright';
import { it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

it('keeps an active draft visible above both keyboard layouts and respects manual scrolling', async () => {
  const browser = await chromium.launch({headless:true});
  try {
    const page = await browser.newPage({viewport:{width:320,height:640},hasTouch:true,reducedMotion:'reduce'});
    await page.route('**/*', route => route.abort());
    await page.setContent('<!doctype html><div id="styles"></div><div id="allo-resource" style="height:100dvh;overflow:auto"></div>');
    const css = JSON.parse(readFileSync('app/asset-manifest.json','utf8')).files['main.css'];
    await page.addStyleTag({path:resolve('app',css.replace(/^\//,''))});
    for (const lib of ['react/umd/react.production.min.js','react-dom/umd/react-dom.production.min.js']) {
      await page.addScriptTag({path:resolve('desktop/web-app/node_modules',lib)});
    }
    await page.evaluate(()=>{
      window.AlloModules = {};
      window.AlloIcons = {};
      window.AlloLanguageContext = React.createContext({t:key=>key});
    });
    for (const file of ['app_styles_module.js','view_sentence_frames_module.js']) {
      await page.addScriptTag({path:resolve(process.env.ALLO_WRITING_CANDIDATE||'.',file)});
    }
    await page.evaluate(()=>{
      const h=React.createElement, items=Array.from({length:7},(_,i)=>({text:'Explain idea '+(i+1)+' in your own words.'}));
      const props={t:key=>key,generatedContent:{id:'r',type:'sentence-frames',data:{mode:'list',items}},
        studentResponses:{r:{1:'My answer'}},getRows:()=>2,handleStudentInput:()=>{},renderFormattedText:text=>text};
      ReactDOM.flushSync(()=>{
        ReactDOM.createRoot(document.getElementById('styles')).render(h(AlloModules.AppStyles.AppStyles));
        ReactDOM.createRoot(document.getElementById('allo-resource')).render(h(AlloModules.SentenceFramesView,props));
      });
    });
    const field = page.locator('[data-writing-key="1"]');
    const top = () => field.evaluate(el => el.getBoundingClientRect().top);
    const bottom = () => field.evaluate(el => el.getBoundingClientRect().bottom);
    await field.evaluate(el=>{
      el.focus({preventScroll:true});
      el.setSelectionRange(2,4);
      const pane=el.closest('#allo-resource');
      pane.scrollTop+=el.getBoundingClientRect().top-340;
    });
    expect(await bottom()).toBeGreaterThan(360);
    await page.setViewportSize({width:320,height:360});
    await expect.poll(bottom).toBeLessThanOrEqual(360);
    expect(await top()).toBeGreaterThanOrEqual(0);
    expect(await field.evaluate(el=>[document.activeElement===el,el.selectionStart,el.selectionEnd])).toEqual([true,2,4]);

    // Some phone keyboards change only the visual viewport.
    await page.setViewportSize({width:320,height:640});
    await field.evaluate(el=>{
      const pane=el.closest('#allo-resource');
      pane.scrollTop+=el.getBoundingClientRect().top-370;
      Object.defineProperty(window.visualViewport,'height',{value:320,configurable:true});
      window.visualViewport.dispatchEvent(new Event('resize'));
    });
    await expect.poll(bottom).toBeLessThanOrEqual(320);
    expect(await top()).toBeGreaterThanOrEqual(0);
    await field.evaluate(el=>{
      el.closest('#allo-resource').scrollTop=0;
      window.visualViewport.dispatchEvent(new Event('resize'));
      window.dispatchEvent(new Event('touchmove'));
    });
    await page.waitForTimeout(260);
    expect(await page.locator('#allo-resource').evaluate(el=>el.scrollTop)).toBe(0);
    await page.evaluate(()=>document.documentElement.style.fontSize='32px');
    expect(await field.evaluate(el=>getComputedStyle(el).fontSize)).toBe('32px');
    expect(await field.inputValue()).toBe('My answer');
    // Reproduce the late tool failure while a phone keyboard is open.
    await page.evaluate(()=>{
      document.documentElement.style.fontSize='16px';
      const shell=document.body.appendChild(document.createElement('div'));
      shell.setAttribute('data-student-activity-shell','');
      shell.setAttribute('data-student-lesson-activity','sentence-frames');
      shell.setAttribute('data-activity-notices-inline','');
      shell.className='flex flex-col';
      shell.innerHTML='<div data-allo-notices></div><main id="main-content"><div id="workspace-preview-pane"></div></main><div data-resource-nav-row>Continue</div>';
      shell.querySelector('#workspace-preview-pane').append(document.getElementById('allo-resource'));
    });
    await field.focus();
    await field.evaluate(el=>{
      el.setSelectionRange(2,4);
      el.closest('[data-student-activity-shell]').querySelector('[data-allo-notices]').innerHTML =
        '<div class="fixed bottom-4 left-4" data-allo-module-loading-pill><button>Retry</button></div>';
    });
    for (const [width,height,font] of [[320,455,16],[844,390,32]]) {
      await page.evaluate(size=>document.documentElement.style.fontSize=size+'px',font);
      await page.setViewportSize({width,height});
      await expect.poll(()=>field.evaluate(el=>{
        const retry=document.querySelector('[data-allo-module-loading-pill]');
        const r=retry.getBoundingClientRect(), a=el.getBoundingClientRect();
        return getComputedStyle(retry).position==='static' && r.bottom<=a.top &&
          a.top>=0 && a.bottom<=innerHeight && document.activeElement===el &&
          el.selectionStart===2 && el.selectionEnd===4;
      })).toBe(true);
    }
    await page.locator('[data-allo-module-loading-pill] button').click();
    expect(await field.inputValue()).toBe('My answer');
  } finally {
    await browser.close();
  }
},60000);
