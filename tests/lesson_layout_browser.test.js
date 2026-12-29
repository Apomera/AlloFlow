import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { expect, it } from 'vitest';

it('announces in both live regions without widening an RTL phone screen', async () => {
  const browser = await chromium.launch({headless:true});
  try {
    const page = await browser.newPage({isMobile:true, hasTouch:true, viewport:{width:320,height:640}});
    await page.route('**/*', route => route.abort());
    await page.setContent('<!doctype html><html lang="ar" dir="rtl"><meta name="viewport" content="width=device-width,initial-scale=1"><body><button>متابعة</button></body></html>');
    await page.addScriptTag({path:resolve('onboarding_helpers_module.js')});
    await page.evaluate(() => {
      window.AlloOnboarding.announce('Lesson ready');
      window.AlloOnboarding.announce('Try again', {politeness:'assertive'});
    });
    await page.getByRole('status').filter({hasText:'Lesson ready'}).waitFor({state:'attached',timeout:4000});
    await page.getByRole('alert').filter({hasText:'Try again'}).waitFor({state:'attached',timeout:4000});
    for (const [width,height] of [[320,640],[844,390],[390,844]]) {
      await page.setViewportSize({width,height});
      const pageWidth = await page.evaluate(() => [innerWidth,document.documentElement.scrollWidth]);
      expect(pageWidth).toEqual([width,width]);
    }
  } finally { await browser.close(); }
});

it('keeps original and adapted places distinct and leaves both game surfaces operable at large type', async () => {
  const browser = await chromium.launch({ headless:true });
  try {
    const page = await browser.newPage({ viewport:{width:390,height:844}, hasTouch:true, reducedMotion:'reduce' });
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.route('**/*', route => route.abort());
    await page.setContent('<!doctype html><html lang="en"><body><div id="style-root"></div><div id="root"><div data-student-activity-shell><main id="allo-resource" tabindex="-1"><div class="space-y-6"><button>Toolbar</button><div id="board"></div></div></main></div></div></body></html>');
    const css = JSON.parse(readFileSync('app/asset-manifest.json','utf8')).files['main.css'];
    await page.addStyleTag({path:resolve('app',css.replace(/^\//,''))});
    await page.addScriptTag({content:'const ResourceContext = {};\n'+readFileSync('lesson_navigation_helpers.js','utf8')});
    const restored = await page.evaluate(async () => {
      const host = document.querySelector('#board');
      const sentences = '<span data-reading-sentence="0">Adapted.</span><span data-exact-sentence="0">An </span><span data-exact-sentence="0">original.</span>';
      host.innerHTML = sentences;
      const place = rememberLessonPlace(host.lastChild);
      host.innerHTML = sentences;
      const stop = restoreLessonPlace(place);
      await new Promise(resolve => requestAnimationFrame(resolve));
      const resumed = document.activeElement === host.lastChild && host.lastChild.hasAttribute('data-lesson-resumed');
      stop();
      document.querySelector('button').focus();
      return [resumed, host.lastChild.hasAttribute('data-lesson-resumed')];
    });
    expect(restored).toEqual([true,false]);
    for (const lib of ['react/umd/react.production.min.js','react-dom/umd/react-dom.production.min.js']) {
      await page.addScriptTag({path:resolve('desktop/web-app/node_modules',lib)});
    }
    await page.evaluate(() => {
      window.AlloModules = {};
      window.fisherYatesShuffle = items => items.slice().reverse();
    });
    for (const file of ['games_module.js','ui_font_library_module.js','app_styles_module.js']) {
      await page.addScriptTag({path:resolve(file==='app_styles_module.js' && process.env.ALLO_LESSON_LAYOUT ? process.env.ALLO_LESSON_LAYOUT : '.',file)});
    }
    await page.evaluate(() => {
      const h = React.createElement;
      const main = document.querySelector('#allo-resource');
      const holder = main.firstChild;
      const root = ReactDOM.createRoot(holder);
      ReactDOM.flushSync(() => {
        ReactDOM.createRoot(document.querySelector('#style-root')).render(h(AlloModules.AppStyles.AppStyles));
      });
      window.openBoard = name => {
        const data = name === 'TimelineGame' ? {items:[{date:'1',event:'Plant the seed'},{date:'2',event:'Look for roots'}]} :
          {categories:[{id:'m',label:'Mammals'},{id:'b',label:'Birds'}],items:[{id:'1',content:'Owl',categoryId:'b'},{id:'2',content:'Fox',categoryId:'m'}]};
        root.render(h(React.Fragment,null,h('button',null,'Toolbar'),h(AlloModules[name],{data,onClose(){},playSound(){},onScoreUpdate(){},onGameComplete(){}})));
      };
    });
    for (const name of ['TimelineGame','ConceptSortGame']) {
      await page.evaluate(name => window.openBoard(name), name);
      const board = name === 'TimelineGame' ? '[data-org-canvas]' : '[data-sort-board]';
      await page.locator(board).waitFor({timeout:5000});
      // In the full app the host mounts the same Help button through a React portal.
      await page.locator('[data-game-help-slot]').evaluate(slot => {
        const button = document.createElement('button');
        button.textContent = '?';
        slot.append(button);
      });
      for (const [width,height,text] of [[390,844,16],[320,640,32]]) {
        await page.setViewportSize({width,height});
        await page.evaluate(px => { document.documentElement.style.fontSize = px+'px'; },text);
        await page.waitForTimeout(350);
        const box = await page.locator(board).evaluate(el => {
          const dialog = el.closest('[role="dialog"]');
          return [dialog.getBoundingClientRect().top,dialog.scrollWidth - dialog.clientWidth,el.clientHeight];
        });
        expect(box[0]).toBe(0);
        expect(box[1]).toBeLessThanOrEqual(1);
        expect(box[2]).toBeGreaterThan(100);
        if (text === 32) {
          const visible = await page.locator('[data-game-header]').evaluate(header => {
            const slot = header.querySelector('[data-game-help-slot]');
            const canPress = button => {
              const r = button.getBoundingClientRect();
              return r.width >= 44 && r.height >= 44 &&
                button.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2));
            };
            return [0, header.scrollHeight].flatMap(top => {
              header.scrollTop = top;
              return [canPress(slot.firstChild), canPress(slot.nextElementSibling)];
            });
          });
          expect(visible).toEqual([true, true, true, true]);
        }
        if (name === 'TimelineGame') {
          const down = page.locator('[data-org-move-pill]').first().locator('button').last();
          await down.scrollIntoViewIfNeeded();
          expect(await down.evaluate(el => {
            const r = el.getBoundingClientRect();
            return el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
          })).toBe(true);
        }
      }
    }
    expect(errors).toEqual([]);
  } finally { await browser.close(); }
},30000);
