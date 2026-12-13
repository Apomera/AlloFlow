// Run from the repo root. Only synthetic lessons, no student data or network.
// Optional --inventory emits a JSON review list of source strings, not a count of defects.
const fs = require('node:fs');
const assert = require('node:assert/strict');
const acorn = require('acorn');
const { JSDOM } = require('jsdom');
const JSZip = require('jszip');
const { chromium } = require('playwright');
const sb = require('../packets_station_bilingual');
const handoff = require('../packets_handoff');
const docx = require('../packets_docx');
const zip = require('../packets_zip');
const math = require('../packet_math_practice_builder');
const cat = require('../packet_cat_builder');
const sound = require('../packet_sound_check_builder');
const starter = require('../packets_starter_packs');
require('../word_sounds_take_home_loader');
const loader = globalThis.AlloWordSoundsTakeHome;
const codes = sb.SUPPORTED_LANGUAGES;
const allCodes = Array.isArray(sb.ALL_LANGUAGES) ? sb.ALL_LANGUAGES : codes;
const read = f => fs.readFileSync(f, 'utf8');
const files = fs.readdirSync('.').sort();
const inventory = [];
const tables = [];
const issues = [];
const scan = (node, fn) => {
  if (!node || typeof node !== 'object') return;
  if (node.type) fn(node);
  for (const child of Object.values(node)) scan(child, fn);
};
function sourceAudit() {
  const pages = files.filter(f => /^packets.*\.html$/.test(f));
  for (const file of pages) {
    const dom = new JSDOM(read(file), {includeNodeLocations:true});
    const d = dom.window.document;
    if (d.documentElement.lang !== 'en') issues.push([file, d.documentElement.lang]);
    for (const n of d.querySelectorAll('button,summary,label,legend,h1,h2,h3,option,a,th,[aria-label],[placeholder],[title],[role=status],[role=alert]')) {
      const value = [...new Set([n.textContent.trim().replace(/\s+/g,' '), n.title, n.placeholder, n.getAttribute('aria-label')].filter(Boolean))].join(' | ');
      if (value) inventory.push({file,line:dom.nodeLocation(n)?.startLine,kind:n.localName,value});
    }
    dom.window.close();
  }
  const scripts = files.filter(f => /^(packets?[-_].*|word_sounds_take_home.*)\.js$/.test(f));
  for (const file of scripts) {
    const text = read(file);
    const tree = acorn.parse(text,{ecmaVersion:'latest',sourceType:'script',locations:true});
    scan(tree, n => {
      if (n.type === 'ObjectExpression') {
        const keys = n.properties.map(p=>p.key?.name || p.key?.value);
        if (codes.filter(c=>keys.includes(c)).length >= 6) {
          const missing = codes.filter(c=>!keys.includes(c));
          tables.push({file,line:n.loc.start.line,missing});
        }
      }
      if (n.type !== 'Literal' || typeof n.value !== 'string' || !/[a-zA-Z]{3}/.test(n.value) || n.value.length > 300) return;
      const prefix = text.slice(Math.max(0,n.start-65),n.start);
      const kind = /aria-(label|description)|placeholder|title[:=]/i.test(prefix) ? 'accessibility or hint'
        : /alert|confirm|warn|error|feedback|announce|status|prompt/i.test(prefix) ? 'message'
        : /textContent|innerText|button|label|summary|\btext\s*:|\b\w+\s*:\s*$/i.test(prefix) ? 'label candidate' : '';
      if (kind) inventory.push({file,line:n.loc.start.line,kind,value:n.value});
    });
  }
  console.error({pages:pages.length,scripts:scripts.length,strings:inventory.length,tables:tables.length,partial:tables.filter(t=>t.missing.length).length,issues});
}

async function checkPacks() {
  for (const factSet of ['add-make-10','mul-3']) {
    const pack = {buildKind:'math_practice',buildConfig:{factSet}};
    const {glossary} = starter.resolvePackGlossary(pack,allCodes);
    assert.equal(Object.keys(glossary).length,6);
    for (const row of Object.values(glossary)) for (const c of allCodes) assert.ok(row[c]?.trim(),c+' '+factSet);
  }
  const keys = new Set(Object.values(sb.LANGUAGES).flatMap(p=>Object.keys(p.strings)));
  const kinds = Object.keys(handoff.BILINGUAL_PRINT_DIRECTIONS);
  for (const code of allCodes) {
    const dir = ['ar','fa','ps','ur'].includes(code) ? 'rtl' : 'ltr';
    const pack = sb.getLanguagePack ? sb.getLanguagePack(code) : sb.LANGUAGES[code];
    assert.ok(pack, 'missing pack '+code);
    assert.equal(pack.dir,dir);
    for (const k of keys) assert.ok(pack.strings[k]?.trim(),code+' '+k);
    const fam = handoff.FAMILY_SUMMARY_COPY[code];
    assert.ok(fam, 'missing FAMILY_SUMMARY_COPY '+code);
    assert.equal(fam.dir,dir);
    for (const k of Object.keys(handoff.FAMILY_SUMMARY_COPY.es)) assert.ok(fam[k]?.trim(),code+' fam '+k);
    if (codes.includes(code)) {
      for (const get of [cat.bilingualPack,sound.bilingualPack]) {
        const row = get(code);
        assert.equal(row.dir,dir);
        for (const k of Object.keys(get('es'))) assert.ok(row[k]?.trim(),code+' '+k);
      }
    }
    for (const kind of kinds) {
      const html = handoff.renderBilingualDirectionsHtml([code],kind);
      const box = JSDOM.fragment(html).querySelector('.ws-bilingual-box');
      assert.equal(box.lang,code);
      assert.equal(box.dir,dir);
      assert.ok(box.querySelector('.ws-bilingual-text').textContent.trim());
    }
    const file = docx.buildGeneralHandoutDocx({title:'Audit', homeLanguages:[code], directions:'Read.',
      sections:[{type:'checklist',heading:'Steps',items:['First step']}]},{zip});
    const xml = await (await JSZip.loadAsync(file.bytes)).file('word/document.xml').async('string');
    const expected = handoff.BILINGUAL_PRINT_DIRECTIONS.general[code].text;
    const d = new JSDOM(xml,{contentType:'text/xml'}).window.document;
    const run = [...d.getElementsByTagName('w:r')].find(r=>r.textContent===expected);
    assert.ok(run,code+' DOCX directions');
    assert.ok(+run.getElementsByTagName('w:sz')[0].getAttribute('w:val')>=24);
    const rtl = run.getElementsByTagName('w:rtl')[0];
    assert.equal(!!rtl && rtl.getAttribute('w:val')!=='0',dir==='rtl');
    d.defaultView.close();
  }
  console.log({languages:allCodes.length,universalLanguages:codes.length,keys:keys.size,printBoxes:kinds.length*allCodes.length,docx:allCodes.length});
}

async function browserAudit() {
  const browser = await chromium.launch({channel:process.env.PACKETS_BROWSER || 'chrome'});
  try {
    const page = await browser.newPage();
    await page.route('**/*',r=>r.abort());
    page.setDefaultTimeout(3500);
    const errors = [];
    page.on('pageerror',e=>errors.push(e.message));
    const gaps = new Set();
    async function inspect(stage,code,width) {
      const result = await page.evaluate(()=>{
        const visible = n=>n.getClientRects().length && getComputedStyle(n).visibility!=='hidden';
        const labels = [...document.querySelectorAll('[data-bi-label],.bi-btn,.bi-text,.bi-head,.bi-family summary,.bi-chips li,.bi-note,#b-bi')].filter(visible);
        const small = labels.filter(n=>parseFloat(getComputedStyle(n,n.hasAttribute('data-bi-label')?'::after':null).fontSize)<16);
        const clipped = labels.filter(n=>n.scrollWidth>n.clientWidth+2 && n.clientWidth || n.scrollHeight>n.clientHeight+2 && n.clientHeight);
        const controls = [...document.querySelectorAll('button,summary,label,[aria-label],input[placeholder]')].filter(visible)
          .filter(n=>!n.closest('[lang]:not([lang=en]),[data-bilingual-bar]')&&!n.hasAttribute('data-bi-label')&&!n.hasAttribute('aria-description'));
        return {overflow:document.documentElement.scrollWidth>innerWidth+1,small:small.map(n=>n.textContent),clipped:clipped.map(n=>n.textContent),
          gaps:controls.map(n=>n.getAttribute('aria-label')||n.placeholder||n.textContent.trim()).filter(v=>/[a-z]{2}/i.test(v)&&v.length<100)};
      });
      for (const g of result.gaps) gaps.add(g);
      if (result.overflow||result.small.length||result.clipped.length) issues.push({stage,code,width,...result,gaps:undefined});
    }
    for (const code of codes) {
      const lesson = math.lessonFromMathPractice({loader,mode:'ccc',factSet:'add-doubles',count:1});
      Object.assign(lesson,{lessonId:'audit',revision:'1',title:'Doubles',homeLanguages:[code]});
      lesson.blocks[0].items=lesson.blocks[0].items.slice(0,1);
      const html=loader.buildHtml(lesson,{core:{soundAnswerMatches:()=>false}});
      const pack=sb.LANGUAGES[code];
      await page.setViewportSize({width:640,height:800});
      await page.goto('about:blank');
      await page.emulateMedia({media:'print'});
      await page.setContent('<meta charset="utf-8"><style>'+handoff.BILINGUAL_PRINT_DIRECTIONS_CSS+'</style>'+
        Object.keys(handoff.BILINGUAL_PRINT_DIRECTIONS).map(kind=>handoff.renderBilingualDirectionsHtml([code],kind)).join(''));
      assert.ok(await page.locator('.ws-bilingual-text').evaluateAll(nodes=>nodes.length>0 && nodes.every(n=>
        parseFloat(getComputedStyle(n).fontSize)>=16 && n.scrollWidth<=n.clientWidth+1)));
      await page.emulateMedia({media:'screen'});
      for (const width of [320,1024]) {
        await page.setViewportSize({width,height:800});
        await page.goto('about:blank');
        await page.setContent(html);
        const toggle=page.locator('.bi-btn').first();
        const start=page.locator('#app button').filter({hasText:/^Start$/}).first();
        assert.equal(await start.getAttribute('data-bi-label'),pack.strings.start);
        assert.equal(await start.getAttribute('data-bi-dir'),pack.dir);
        if (code === 'es' && width === 320) {
          // Priority #2: verify CSS ::after empty alt-text prevents "StartComenzar" word-smash in Chrome's accessibility tree.
          const cdp = await page.context().newCDPSession(page);
          try {
            const { nodes: axNodes } = await cdp.send('Accessibility.getFullAXTree');
            const startAx = axNodes.find(n => n.role && n.role.value === 'button' && n.name && n.name.value === 'Start');
            assert.ok(startAx, 'AX button Start must keep clean English accessible name without ::after concatenation');
            assert.equal(startAx.description && startAx.description.value, pack.strings.start, 'AX description should carry translated Start label');
          } finally { await cdp.detach(); }
        }
        await inspect('start',code,width);
        await toggle.press('Space');
        assert.equal(await toggle.getAttribute('aria-pressed'),'false');
        assert.equal(await page.locator('[data-bi-label],.bi-banner:visible,[data-bi-companion="1"]').count(),0);
        await toggle.press('Enter');
        assert.equal(await toggle.getAttribute('aria-pressed'),'true');
        assert.equal(await toggle.evaluate(n=>n===document.activeElement),true);
        await page.locator('[data-tools-open]').first().click();
        for (const id of ['look','read','access']) {
          assert.equal(await page.locator('[data-lt-tab-btn="'+id+'"]').getAttribute('data-bi-label'),pack.strings['tools_'+id]);
        }
        // Priority #2: ARIA 1.2 group descriptions + font names untouched
        assert.equal(await page.locator('#lt-size').getAttribute('aria-description'), null);
        assert.equal(await page.locator('[role="group"][aria-labelledby="lt-size"]').getAttribute('aria-description'), pack.strings.tools_size);
        assert.equal(await page.locator('[data-tool="font-1"]').getAttribute('data-bi-label'), null);
        await inspect('reading tools',code,width);
        await page.locator('[data-tools-open]').first().click();
        await page.evaluate(()=>{document.getElementById('learner-name').value='Sample'});
        await start.click();
        await page.locator('[data-cover]').waitFor();
        assert.equal(await page.locator('[data-cover]').getAttribute('data-bi-label'),pack.strings.cover_answer);
        await inspect('item',code,width);
        await toggle.click();
        assert.equal(await page.locator('.bi-banner:visible').count(),0);
        await toggle.click();
        // The player deliberately ignores taps during the first 250 ms after navigation.
        await page.waitForTimeout(275);
        await page.locator('[data-cover]').click();
        for (const digit of String(lesson.blocks[0].items[0].answer)) await page.locator('[data-key="'+digit+'"]').click();
        await page.locator('[data-key="next"]').click();
        const finish = page.locator('#app button').filter({hasText:/^(See my results|Next)$/}).first();
        await finish.waitFor();
        // Priority #1: companion note appears for dynamic feedback and meets size/overflow checks
        assert.equal(await page.locator('[data-bi-companion="1"][data-bi-msg-key="correct"]').count(), 1);
        await inspect('feedback',code,width);
        await finish.click();
        const save = page.locator('#app button').filter({hasText:/^Save my work$/}).first();
        assert.equal(await save.getAttribute('data-bi-label'),pack.strings.save_work);
        // Priority #1: Practice again confirmation panel + buttons localize cleanly
        const againBtn = page.locator('[data-practice-again]');
        if (await againBtn.count()) {
          await againBtn.click();
          await page.locator('#practice-again-text').waitFor();
          assert.equal(await page.locator('[data-bi-companion="1"][data-bi-msg-key="confirm_practice_again"]').count(), 1);
          assert.equal(await page.locator('[data-practice-keep]').getAttribute('data-bi-label'), pack.strings.keep_results);
          await inspect('practice confirm',code,width);
          await page.locator('[data-practice-keep]').click();
        }
        await inspect('finish',code,width);
        await toggle.click();
        assert.equal(await save.getAttribute('data-bi-label'),null);
        assert.equal(await page.locator('[data-bi-companion="1"]').count(), 0);
      }
      await page.setViewportSize({width:320,height:800});
      for (const [name,builder,options] of [
        ['sound',sound,{form:'B',startLevel:3}],
        ['cat',cat,{pool:JSON.parse(read('packets_cat_pools/pool-05.json')),startTier:3}]
      ]) {
        const offline=builder.buildOfflineHtml({...options,mode:'student',homeLang:code,studentCode:'Test Owl'});
        await page.goto('about:blank');
        await page.setContent(offline.html);
        const button=page.locator('#b-bi');
        assert.equal(await page.locator('#b-start').getAttribute('data-bi-label'),pack.strings.start);
        assert.equal(await page.locator('#s-bi').getAttribute('dir'),pack.dir);
        await inspect(name,code,320);
        await button.click();
        assert.equal(await page.locator('#s-bi').isVisible(),false);
        assert.equal(await page.locator('[data-bi-label]').count(),0);
        await button.click();
        assert.equal(await page.locator('#s-bi').isVisible(),true);
        await page.locator('#b-start').click();
        assert.equal(await page.locator('#r-bi').isVisible(),true);
        assert.equal(await page.locator('#b-stop').getAttribute('data-bi-label'),pack.strings.stop_check);
        assert.equal(await page.locator('#b-slow-audio').getAttribute('data-bi-label'),pack.strings.tools_slower);
        assert.equal(await page.locator('#r-choices [data-bi-label]').count(),0);
        assert.equal(await page.locator('#r-choices').getAttribute('aria-description'),pack.strings.choices);
        await inspect(name+' run',code,320);
        await button.click();
        assert.equal(await page.locator('#r-bi').isVisible(),false);
        assert.equal(await page.locator('#r-choices').getAttribute('aria-description'),null);
        assert.equal(await page.locator('[data-bi-label]').count(),0);
      }
    }
    const kit=starter.buildPackFile('oer_multilingual_family_kit',{
      loader,stationBilingual:sb,choice:require('../packet_choice_builder'),sortWrite:require('../packet_sort_write_adapters')
    });
    await page.goto('about:blank');
    await page.setContent(kit.html);
    const menu=page.locator('.bi-menu summary');
    for (const code of allCodes) {
      await menu.click();
      await page.locator('[data-bilingual-lang="'+code+'"]').click();
      assert.equal(await menu.evaluate(n=>n===document.activeElement),true);
      assert.equal(await page.locator('.bi-menu').evaluate(n=>n.open),false);
      const help=page.locator('[data-bilingual-glossary="all"]');
      await help.locator('summary').click();
      assert.equal(await help.locator('.bi-gloss-row').count(),6);
      for (const row of Object.values(starter.packById('oer_multilingual_family_kit').buildConfig.bilingualGlossary)) {
        assert.ok((await help.textContent()).includes(row[code]));
      }
      await inspect('family kit',code,320);
    }
    await menu.click();
    await page.locator('[data-bilingual-lang=""]').click();
    assert.equal(await page.locator('.bi-banner:visible,.bi-gloss-row:visible,[data-bi-companion="1"]').count(),0);
    console.log('Controls to review', [...gaps]);
    console.log('Layout issues',issues.length,issues.slice(0,6));
    assert.deepEqual(errors,[]);
    assert.equal(issues.length,0);
  } finally { await browser.close(); }
}

(async()=>{
  sourceAudit();
  if (process.argv.includes('--inventory')) return console.log(JSON.stringify({tables,inventory}));
  await checkPacks();
  await browserAudit();
})().catch(e=>{console.error(e);process.exitCode=1});
