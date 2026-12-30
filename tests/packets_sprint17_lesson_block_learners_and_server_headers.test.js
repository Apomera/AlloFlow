import { afterEach, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { TextDecoder, TextEncoder } from 'node:util';
import vm from 'node:vm';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const lessonBlock = require('../packets_lesson_block.js');
const setupApi = require('../packets_district_setup.js');
const resultsReader = require('../packets_results_reader.js');

const read = (file) => readFileSync(file, 'utf8');
const openWindows = [];

afterEach(() => {
  while (openWindows.length) {
    try { openWindows.pop().close(); } catch (_) {}
  }
});

describe('Sprint 17: Small-Group Lesson Block Runner, #learners= Studio Pre-Fill, and Server Security Headers', () => {
  it('resolves safe studio deep-links with #learners= and #words=, rejects external URLs, round-trips JSON plans, exports Add-up-results CSV, and renders zero-script Sub Plan', async () => {
    const sp = lessonBlock.resolveStudioHref('spelling', ['BlueFox', 'RedPanda'], ['marsh', 'shine']);
    expect(sp.href).toBe('packets-spelling-teach.html#learners=BlueFox%2CRedPanda&words=marsh%2Cshine');

    const fl = lessonBlock.resolveStudioHref('fluency', ['BlueFox', 'RedPanda'], ['marsh']);
    expect(fl.href).toBe('packets-fluency-teach.html#learners=BlueFox%2CRedPanda');

    // External URL injection refused -> falls back to packets.html
    const blocked = lessonBlock.resolveStudioHref('https://evil.example/phish', ['BlueFox'], []);
    expect(blocked.href).toBe('packets.html');

    const plan = lessonBlock.buildPlanObject({
      title: 'Group B <Tier 2>',
      learners: 'BlueFox, RedPanda',
      words: 'marsh, shine',
      steps: lessonBlock.PRESETS[0].steps
    });
    const roundTrip = lessonBlock.parsePlanFile(JSON.stringify(plan));
    expect(roundTrip.ok).toBe(true);
    expect(roundTrip.plan.steps).toHaveLength(4);
    expect(roundTrip.plan.learners).toEqual(['BlueFox', 'RedPanda']);

    const csv = lessonBlock.buildBlockLogCsv({
      title: 'Group B Literacy',
      learners: ['BlueFox', 'RedPanda'],
      totalElapsedSec: 900,
      steps: plan.steps.map((s, idx) => ({ ...s, completed: idx < 3, elapsedSec: 220 }))
    });
    const parsed = await resultsReader.read(csv, { name: 'lesson-block.csv' });
    expect(parsed.ok).toBe(true);
    expect(parsed.sessions).toHaveLength(2);
    expect(parsed.sessions[0].items).toHaveLength(4);
    expect(parsed.sessions[0].items[0].activity).toBe('playlist_roadmap');
    expect(parsed.sessions[0].items[0].correct).toBe(true);
    expect(parsed.sessions[0].items[3].correct).toBe(false);

    const subHtml = lessonBlock.buildSubPlanHtml(plan);
    expect(subHtml).toContain("default-src 'none'; script-src 'none'");
    expect(subHtml).not.toContain('<script');
    expect(subHtml).toContain('Group B &lt;Tier 2&gt;');
    expect(subHtml).toContain('marsh, shine');
  });

  it('boots packets-lesson-block.html with strict offline CSP, carries #learners= & #words= into studio launcher links, and completes a block', () => {
    const html = read('packets-lesson-block.html');
    expect(html).toContain("connect-src 'none'");
    expect(html).toContain("style-src 'self'");
    const dom = new JSDOM(html, { url: 'https://packets.test/packets-lesson-block.html', runScripts: 'outside-only' });
    const w = dom.window, d = w.document;
    openWindows.push(w);
    w.TextEncoder = TextEncoder;
    w.TextDecoder = TextDecoder;

    const ctx = dom.getInternalVMContext();
    for (const s of ['packets-page.js', 'packets_handoff.js', 'packets_lesson_block.js']) {
      vm.runInContext(read(s), ctx, { filename: s });
    }

    d.getElementById('lb-learners').value = 'BlueFox, RedPanda';
    d.getElementById('lb-words').value = 'marsh, glide';
    d.getElementById('lb-start').click();

    expect(d.getElementById('lb-live').hidden).toBe(false);
    // Step 1 is phonics -> complete step 1 -> Step 2 is Spelling Studio carrying learners & words!
    d.getElementById('lb-complete-step').click();
    expect(d.getElementById('lb-open-studio').getAttribute('href')).toBe(
      'packets-spelling-teach.html#learners=BlueFox%2CRedPanda&words=marsh%2Cglide'
    );

    // Finish remaining steps
    d.getElementById('lb-complete-step').click(); // Fluency
    expect(d.getElementById('lb-open-studio').getAttribute('href')).toBe(
      'packets-fluency-teach.html#learners=BlueFox%2CRedPanda'
    );
    d.getElementById('lb-complete-step').click(); // Sentence
    d.getElementById('lb-complete-step').click(); // Done!
    expect(d.getElementById('lb-done').hidden).toBe(false);
    expect(d.getElementById('lb-done-lead').textContent).toContain('4 of 4 steps completed');
    expect(read('packets-page.js')).toContain("'packets-lesson-block.html'");
  });

  it('pre-fills #learners= (and #words= where supported) across all 4 teaching studios and scrubs URL hashes immediately', () => {
    const cases = [
      {
        file: 'packets-vocab-teach.html',
        hash: '#learners=BlueFox%2CRedPanda&words=marsh,glide',
        scripts: ['packets-page.js', 'packets_vocab_bank_en.js', 'packets_station_bilingual.js', 'packets_handoff.js', 'packets_teach_studio_core.js', 'packets_vocab_teach_studio.js'],
        learnerId: 'vt-learner',
        wordsId: 'vt-words',
        wordExpect: 'marsh'
      },
      {
        file: 'packets-spelling-teach.html',
        hash: '#learners=BlueFox%2CRedPanda&words=ship,shine',
        scripts: ['packets-page.js', 'packets_station_bilingual.js', 'packets_handoff.js', 'packets_teach_studio_core.js', 'packets_spelling_teach_studio.js'],
        learnerId: 'st-learner',
        wordsId: 'st-words',
        wordExpect: 'sh-i-p'
      },
      {
        file: 'packets-fluency-teach.html',
        hash: '#learners=BlueFox%2CRedPanda',
        scripts: ['packets-page.js', 'packets_station_bilingual.js', 'packets_handoff.js', 'packets_teach_studio_core.js', 'packets_fluency_teach_studio.js'],
        learnerId: 'ft-learner'
      },
      {
        file: 'packets-sentence-teach.html',
        hash: '#learners=BlueFox%2CRedPanda',
        scripts: ['packets-page.js', 'packets_station_bilingual.js', 'packets_handoff.js', 'packets_teach_studio_core.js', 'packets_sentence_teach_studio.js'],
        learnerId: 'se-learner'
      }
    ];

    for (const c of cases) {
      const dom = new JSDOM(read(c.file), {
        url: 'https://packets.test/' + c.file + c.hash,
        runScripts: 'outside-only'
      });
      openWindows.push(dom.window);
      const ctx = dom.getInternalVMContext();
      for (const s of c.scripts) vm.runInContext(read(s), ctx, { filename: s });

      expect(dom.window.document.getElementById(c.learnerId).value).toBe('BlueFox, RedPanda');
      if (c.wordsId) {
        expect(dom.window.document.getElementById(c.wordsId).value).toContain(c.wordExpect);
      }
      expect(dom.window.location.hash).toBe('');
    }
  });

  it('generates self-hosting Nginx, Apache, Windows IIS, and Cloudflare security header configs in packets-district-setup.html', () => {
    const cfgRes = setupApi.buildDistrictConfig({ mode: 'apps-script', name: 'Springfield USD', domain: 'springfield.edu' });

    const nginx = setupApi.formatServerHeadersConfig('nginx', cfgRes);
    expect(nginx.filename).toBe('alloflow-packets-nginx.conf');
    expect(nginx.content).toContain('X-Frame-Options "DENY"');
    expect(nginx.content).toContain("frame-ancestors 'none'");
    expect(nginx.content).toContain('location = /packets-qr.html');
    expect(nginx.content).toContain('camera=(self)');

    const apache = setupApi.formatServerHeadersConfig('apache', cfgRes);
    expect(apache.filename).toBe('alloflow-packets.htaccess');
    expect(apache.content).toContain('Header always set Referrer-Policy "no-referrer"');
    expect(apache.content).toContain('packets-qr');

    const iis = setupApi.formatServerHeadersConfig('iis', cfgRes);
    expect(iis.filename).toBe('web.config');
    expect(iis.content).toContain('<add name="X-Content-Type-Options" value="nosniff" />');
    expect(iis.content).toContain('path="packets-qr.html"');

    const cf = setupApi.formatServerHeadersConfig('cloudflare', cfgRes);
    expect(cf.filename).toBe('_headers');
    expect(cf.content).toContain('Referrer-Policy: no-referrer');

    const dom = new JSDOM(read('packets-district-setup.html'), {
      url: 'https://packets.test/packets-district-setup.html',
      runScripts: 'outside-only'
    });
    openWindows.push(dom.window);
    const ctx = dom.getInternalVMContext();
    for (const s of ['packets-page.js', 'packets_qr_crypto.js', 'packets_district_setup.js']) {
      vm.runInContext(read(s), ctx, { filename: s });
    }
    const d = dom.window.document;
    expect(d.getElementById('ds-headers-preview').textContent).toContain('add_header X-Frame-Options');
    d.getElementById('ds-host-type').value = 'iis';
    d.getElementById('ds-host-type').dispatchEvent(new dom.window.Event('change'));
    expect(d.getElementById('ds-headers-preview').textContent).toContain('<configuration>');
  });
});
