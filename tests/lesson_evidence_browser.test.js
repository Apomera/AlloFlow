import { chromium } from 'playwright';
import { it, expect } from 'vitest';
import { resolve } from 'node:path';

it('offers evidence in the intended response, keeps selected words and cancels undo after typing', async () => {
  const browser = await chromium.launch({headless:true});
  try {
    const page = await browser.newPage({viewport:{width:320,height:455},hasTouch:true,reducedMotion:'reduce'});
    await page.route('**/*', route => route.abort());
    await page.setContent('<!doctype html><main id="allo-resource" style="height:100dvh;overflow:auto"></main>');
    for (const lib of ['react/umd/react.production.min.js','react-dom/umd/react-dom.production.min.js']) {
      await page.addScriptTag({path:resolve('desktop/web-app/node_modules',lib)});
    }
    await page.evaluate(()=>{
      window.AlloModules={};
      window.AlloIcons={};
      window.AlloLanguageContext=React.createContext({t:key=>key});
    });
    for (const file of ['app_styles_module.js','view_resource_context_module.js','view_sentence_frames_module.js']) {
      await page.addScriptTag({path:resolve(process.env.ALLO_WRITING_CANDIDATE||'.',file)});
    }
    await page.evaluate(()=>{
      const h=React.createElement;
      const {lessonEvidenceFor}=AlloModules.ResourceContext;
      const reading={id:'r',type:'simplified',data:'The first root grows down.'};
      const root=ReactDOM.createRoot(document.querySelector('main'));
      function Classwork({mode, assessment}) {
        const writing={id:'w',type:'sentence-frames',data:{mode,items:[{text:'My idea'},{text:'My reason'}],text:'[What] because [why]'}};
        const [responses,set]=React.useState({w:{0:'First',1:'I know why.'}});
        const [notebook,update]=React.useState(null);
        const context={scope:'student',history:[reading,writing],notebook,update};
        React.useEffect(()=>{
          lessonEvidenceFor({...context,resource:reading}).sentence(reading.data,0,0).save();
        },[]);
        return h(React.Fragment,null,h(AlloModules.AppStyles.AppStyles),h(AlloModules.SentenceFramesView,{
          t:key=>key,generatedContent:writing,studentResponses:responses,getRows:()=>2,renderFormattedText:text=>text,
          handleStudentInput:(id,key,value)=>set(prev=>({w:{...prev.w,[key]:value}})),assessmentMode:assessment,
          lessonEvidence:lessonEvidenceFor({...context,resource:writing})
        }));
      }
      window.showWork=(mode,assessment=false)=>ReactDOM.flushSync(()=>root.render(h(Classwork,{key:mode,mode,assessment})));
      window.showWork('list');
    });
    const fields=page.locator('[data-writing-key]');
    const target=fields.nth(1);
    const controls=page.locator('[data-evidence-choose]');
    await controls.last().waitFor();
    await target.focus();
    await target.evaluate(el=>el.setSelectionRange(2,6));
    await controls.last().press('Enter');
    await page.locator('[data-evidence-insert]').press('Escape');
    expect(await controls.last().evaluate(el=>el===document.activeElement)).toBe(true);
    await controls.last().press('Enter');
    await page.locator('[data-evidence-insert]').press('Enter');
    expect(await target.inputValue()).toBe('I know “The first root grows down.” why.');
    expect(await fields.first().inputValue()).toBe('First');
    expect(await target.evaluate(el=>el===document.activeElement)).toBe(true);
    await page.locator('[data-evidence-undo]').press('Enter');
    expect(await target.inputValue()).toBe('I know why.');
    await controls.last().press('Enter');
    await page.locator('[data-evidence-insert]').press('Enter');
    await target.press('End');
    await target.press('x');
    await expect.poll(()=>page.locator('[data-evidence-undo]').count()).toBe(0);
    await page.evaluate(()=>window.showWork('list',true));
    expect(await controls.count()).toBe(0);
    await page.evaluate(()=>window.showWork('paragraph'));
    await fields.last().focus();
    await controls.press('Enter');
    await page.locator('[data-evidence-insert]').press('Enter');
    expect(await fields.last().inputValue()).toBe('“The first root grows down.”');
    expect(await fields.first().inputValue()).toBe('');
  } finally {
    await browser.close();
  }
}, 60000);
