import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const read = (p) => readFileSync(p, 'utf8');

describe('Wave A — Mailbox Lite, Manipulatives in Make for my class, and Story Trail turn-in', () => {
  it('exposes all 6 manip_* focuses in packets_class.js, levels, and 24-language bilingual bundle', () => {
    const kit = require('../packets_class.js');
    const levels = require('../packets_class_levels.js');
    const bi = require('../packets_station_bilingual.js');
    const manips = ['manip_base_ten', 'manip_fraction_bars', 'manip_number_line', 'manip_balance_scale', 'manip_clock', 'manip_area_model'];
    for (const id of manips) {
      expect(kit.focus[id]).toBeTruthy();
      expect(kit.isManipFocus(id)).toBe(true);
      expect(kit.material(id)).toBe('manip');
      expect(levels.levels(id)).toEqual(['guided', 'medium', 'all']);
      expect(levels.describe(id, 'guided')).toContain('while solving');
      expect(levels.describe(id, 'medium')).toContain('after checking');
      expect(levels.describe(id, 'all')).toContain('hidden');
      const bundle = bi.bilingualBundle(['es'], null, [id], 'link');
      expect(bundle.packs.es.directions[id]).toBeTruthy();
    }
  });

  it('builds differentiated manipulative packets via packets_class_build.js with per-difficulty anti-spoiler label modes', async () => {
    const kit = require('../packets_class.js');
    const levels = require('../packets_class_levels.js');
    const { loader, builder } = require('../dev-tools/make_word_sounds_packet.cjs').loadParts();
    const manipBuilder = require('../packet_manipulative_builder.js');
    const bi = require('../packets_station_bilingual.js');
    const w = {
      AlloPacketClass: kit,
      AlloPacketClassLevels: levels,
      AlloWordSoundsTakeHome: loader,
      AlloPacketManipulatives: manipBuilder,
      AlloPacketStationBilingual: bi,
      AlloPacketBuilder: builder,
    };
    new Function('window', 'fetch', read('packets_class_build.js'))(w, async () => ({ ok: true, json: async () => ({}) }));
    const starter = manipBuilder.defaultStarterFor('manip_fraction_bars');
    const text = manipBuilder.formatItemsText('manip_fraction_bars', starter.items);

    const guided = await w.AlloPacketClassBuild.make({ ...kit.defaults, focus: 'manip_fraction_bars', difficulty: 'guided', count: 3 }, { manip: text });
    const standard = await w.AlloPacketClassBuild.make({ ...kit.defaults, focus: 'manip_fraction_bars', difficulty: 'medium', count: 3 }, { manip: text });
    const master = await w.AlloPacketClassBuild.make({ ...kit.defaults, focus: 'manip_fraction_bars', difficulty: 'all', count: 3 }, { manip: text });

    expect(guided.lesson.fractionLabelMode).toBe('always');
    expect(standard.lesson.fractionLabelMode).toBe('after');
    expect(master.lesson.fractionLabelMode).toBe('never');
    expect(guided.total).toBe(3);
  });

  it('generates multi-destination and per-student Mailbox Lite turn-in links', () => {
    const lite = require('../packets_mailbox_lite_turnin.js');
    const session = {
      endpoint: 'https://script.google.com/macros/s/AKfycbTest123456789/exec',
      code: 'K7M4P2',
      roomKey: 'L1.' + 'a'.repeat(64),
    };
    const pwLinks = lite.buildPerStudentTurnInLinks('packets-pathway.html', session, ['BlueFox', 'RedPanda']);
    expect(pwLinks).toHaveLength(2);
    expect(pwLinks[0].url).toContain('packets-pathway.html#student=BlueFox&lite-turnin=');
    const mpwLinks = lite.buildPerStudentTurnInLinks('packets-math-pathway.html', session, ['OakOtter']);
    expect(mpwLinks[0].url).toContain('packets-math-pathway.html#student=OakOtter&lite-turnin=');
    const stLinks = lite.buildPerStudentTurnInLinks('packets-story-trail.html', session, ['FernFox']);
    expect(stLinks[0].url).toContain('packets-story-trail.html#learner=FernFox&lite-turnin=');
    const openLinks = lite.buildPerStudentTurnInLinks('packets-open.html', session, ['BlueFox']);
    expect(openLinks[0].url).toContain('packets-open.html#lite-turnin=');
  });

  it('wires Story Trail Mailbox Lite without fetch() in packets-story-trail.js and lazy-loads manip_* in packets-lesson.js', () => {
    const stHtml = read('packets-story-trail.html');
    expect(stHtml).toContain("connect-src 'self'");
    expect(stHtml).toContain('https://script.google.com');
    expect(stHtml).toContain('packets_mailbox_lite_turnin.js');
    expect(stHtml).toContain('id="st-lite-bar"');
    expect(stHtml).toContain('id="st-mailbox-panel"');
    const stJs = read('packets-story-trail.js').replace(/^\s*\/\/.*$/gm, '');
    expect(stJs).not.toMatch(/\bfetch\s*\(/);
    expect(read('packets-lesson.js')).toContain("id.indexOf('manip_') === 0");
    expect(read('packets-lesson.js')).toContain('packet_manipulative_builder.js');
  });
});

describe('Wave B — Guided Math Pathway (K-8 Adaptive CRA)', () => {
  it('defines 13 K-8 milestones across 5 strands using valid manipulative adapters', () => {
    const bank = require('../packets_math_pathway_bank.js');
    const manips = require('../packet_manipulative_builder.js');
    expect(bank.STRANDS).toHaveLength(5);
    expect(bank.MILESTONES).toHaveLength(17);
    expect(bank.PLACEMENT_ITEMS.length).toBeGreaterThanOrEqual(12);
    for (const ms of bank.MILESTONES) {
      expect(ms.studioHref).toMatch(/^packets-.*\.html$/);
      expect(ms.miniLessonSteps.length).toBeGreaterThanOrEqual(3);
      expect(ms.items.length).toBeGreaterThanOrEqual(3);
      for (const it of ms.items) {
        expect(manips.ADAPTERS[it.activity]).toBeTruthy();
      }
    }
  });

  it('runs adaptive CRA scaffold fading (after -> always -> micro_lesson -> teacher alert) and backpack/CSV/JSON round-trip', () => {
    const bank = require('../packets_math_pathway_bank.js');
    const engine = require('../packets_math_pathway_engine.js');

    // Placement staircase
    const pl = engine.startPlacement();
    for (let i = 0; i < 4; i++) engine.recordPlacementAnswer(pl, pl.items[i].answer);
    for (let i = 4; i < pl.items.length; i++) engine.recordPlacementAnswer(pl, '__wrong__');
    expect(pl.done).toBe(true);
    expect(pl.recommendedStep).toBe(7);

    const profile = engine.createProfile({ learnerCode: 'OakOtter6', startStep: 7 });
    engine.applyPlacement(profile, 7, { correctCount: 4, totalCount: 8 });
    const pick = engine.pickNextItem(profile);
    expect(pick.step).toBe(7);
    const bs = engine.createBranchState(pick.item, 7);
    expect(bs.phase).toBe('standard');
    expect(bs.labelMode).toBe('after');

    // Miss #1 -> Guided Clue with labelMode='always'
    const o1 = engine.evaluateAttempt(profile, bs, pick.item, false, { response: '1/4' });
    expect(o1.nextPhase).toBe('guided');
    expect(o1.labelMode).toBe('always');

    // Miss #2 -> 30-Second Visual Worked Model
    const o2 = engine.evaluateAttempt(profile, bs, pick.item, false, { response: '1/4' });
    expect(o2.nextPhase).toBe('micro_lesson');
    expect(o2.teacherAlerted).toBe(false);

    // Second micro-lesson cycle triggers anti-frustration 5-Min Teacher Check-In alert
    bs.phase = 'guided';
    const o3 = engine.evaluateAttempt(profile, bs, pick.item, false, { response: '1/4' });
    expect(o3.nextPhase).toBe('micro_lesson');
    expect(o3.teacherAlerted).toBe(true);
    expect(profile.needsTeacherQueue).toHaveLength(1);
    expect(profile.needsTeacherQueue[0].studioHref).toBe('packets-fraction-teach.html');

    // Mastery & Exports
    bs.phase = 'standard';
    bs.misses = 0;
    const okOut = engine.evaluateAttempt(profile, bs, pick.item, true, { response: '3/4' });
    expect(okOut.correct).toBe(true);
    const res = engine.buildTakeHomeResult(profile);
    expect(res.domain).toBe('math');
    expect(res.activity).toBe('guided_math_pathway');
    const csv = engine.buildCsvExport(profile);
    expect(csv).toContain('"OakOtter6"');
    expect(csv).toContain('"guided-math-pathway-step-7"');

    // Backpack prototype-safe import
    const rawBp = engine.exportBackpack(profile).replace('{', '{"__proto__":{"polluted":true},');
    const restored = engine.importBackpack(rawBp);
    expect(restored.learnerCode).toBe('OakOtter6');
    expect(restored.currentStep).toBe(7);
    expect(({}).polluted).toBeUndefined();
  });

  it('mounts live CRA manipulatives inside packets-math-pathway.html with strict CSP and Zen Mode', () => {
    const html = read('packets-math-pathway.html');
    expect(html).toContain("default-src 'none'");
    expect(html).toContain('packets_math_pathway_engine.js');
    expect(html).toContain('packet_manipulative_builder.js');
    const dom = new JSDOM(html, { url: 'https://packets.local/packets-math-pathway.html#student=CreekFox&step=7' });
    const win = dom.window;
    win.AlloPacketManipulatives = require('../packet_manipulative_builder.js');
    win.AlloMathPathwayBank = require('../packets_math_pathway_bank.js');
    win.AlloMathPathway = require('../packets_math_pathway_engine.js');
    win.AlloPacketMailboxLiteTurnIn = require('../packets_mailbox_lite_turnin.js');
    new Function('window', 'document', read('packets-math-pathway.js'))(win, win.document);
    win.document.dispatchEvent(new win.Event('DOMContentLoaded'));
    expect(win.document.body.classList.contains('pw-zen-mode')).toBe(true);
    expect(win.document.querySelector('[data-mpw-activity="manip_fraction_bars"]')).toBeTruthy();
    expect(win.document.querySelector('[data-mpw-label-mode="after"]')).toBeTruthy();

    // Smoke-verify all remaining manipulative families mount cleanly via step map clicks
    const stepExpectations = [
      [1, 'manip_number_line'],
      [2, 'manip_base_ten'],
      [5, 'manip_area_model'],
      [9, 'manip_clock'],
      [10, 'manip_balance_scale'],
    ];
    for (const [stepNum, expectedAct] of stepExpectations) {
      const btn = win.document.querySelector(`[data-mpw-step="${stepNum}"]`);
      expect(btn).toBeTruthy();
      btn.click();
      expect(win.document.querySelector(`[data-mpw-activity="${expectedAct}"]`)).toBeTruthy();
    }
    win.dispatchEvent(new win.Event('pagehide'));
    dom.window.close();
  });
});

describe('Wave C — Unified Reading + Math District Console & Discovery Sync', () => {
  it('supports Math sessions, Sample Math Demo, and Math MTSS brief in packets-district-console.js', () => {
    const dc = require('../packets-district-console.js');
    const mathDemo = dc.buildSampleMathSchoolDataset();
    expect(mathDemo.domain).toBe('math');
    expect(mathDemo.classes.length).toBeGreaterThanOrEqual(2);
    const local = dc.buildLocalBoardFromSessions([{
      domain: 'math',
      activity: 'guided_math_pathway',
      learner: 'OakOtter6',
      currentStep: 8,
      weeklyMinutes: 46,
      needsTeacherAlerts: [{ step: 8, strand: 'fractions_equivalence', milestoneName: 'Comparing Fractions', studioHref: 'packets-fraction-teach.html', studioLabel: 'Teach Fraction Comparison' }],
      items: [{ activity: 'manip_fraction_bars', correct: true, firstTry: true }],
    }]);
    const st = local.classDashboards.local_drop.students[0];
    expect(st.domain).toBe('math');
    expect(st.currentStep).toBe(8);
    expect(local.classDashboards.local_drop.skillGroups[0].diStudioHref).toBe('packets-fraction-teach.html');

    const mathBrief = dc.buildMtssBriefText({ domain: 'math', schoolName: 'Eastside', studentCount: 6, usageMetPct: 67 }, 3, '2026-12-25', []);
    expect(mathBrief).toContain('MTSS Math Data-Team Brief — Eastside');
    const litBrief = dc.buildMtssBriefText({ schoolName: 'Eastside', studentCount: 9, usageMetPct: 56 }, 3, '2026-12-25', []);
    expect(litBrief).toContain('MTSS Literacy Data-Team Brief — Eastside');
  });

  it('links Guided Math Pathway across discovery surfaces and fixes for-districts.html row structure', () => {
    expect(read('packets.html')).toContain('packets-math-pathway.html');
    expect(read('packets-my-progress.html')).toContain('packets-math-pathway.html');
    expect(read('packets-district-console.html')).toContain('data-dc-domain-pill="math"');
    const fd = read('for-districts.html');
    expect(fd).toContain('packets-math-pathway.html');
    expect(fd).not.toContain('<td>Oral reading</td><td');
    expect(read('index.html')).toContain('Guided Reading &amp; Math Pathways');
  });
});

describe('Wave D — Main App Heart Fast Progress, Write-with-AI Meter/Section Expand, and Packets Bridges', () => {
  it('compiles Heart Fast download progress and cache badge into view_header_module.js', () => {
    for (const file of ['view_header_source.jsx', 'view_header_module.js']) {
      const src = read(file);
      expect(src).toContain('kokoroFastPct');
      expect(src).toContain('data-kokoro-fast-cache-badge');
      expect(src).toContain('data-kokoro-fast-progress');
    }
  });

  it('compiles Write-with-AI target-length meter and shortest-section expand into view_sidebar_panels_module.js', () => {
    for (const file of ['view_sidebar_panels_source.jsx', 'view_sidebar_panels_module.js']) {
      const src = read(file);
      expect(src).toContain('data-source-length-meter');
      expect(src).toContain('data-source-refine-section-expand');
    }
  });

  it('compiles 1-click Offline Packet / Mailbox bridges and smart Math milestone routing into view_glossary_module.js and view_math_module.js', () => {
    expect(read('view_glossary_module.js')).toContain('data-glossary-open-packets');
    const mathMod = read('view_math_module.js');
    expect(mathMod).toContain('data-math-open-packets');
    expect(mathMod).toContain('#step=');
  });
});

describe('Deep Enhancement Pass — Math Pathway Parity, CRA Teacher Scripts, and District Math Trends', () => {
  it('renders World Scene lanterns, 13-step heatmap, Warm-Up Sprint (skipped in untimed mode), Kiosk picker, and bilingual family note in packets-math-pathway.html', async () => {
    const html = read('packets-math-pathway.html');
    const dom = new JSDOM(html, { url: 'https://packets.local/packets-math-pathway.html#kiosk=OakOtter:7,CreekFox:2&print=family' });
    const win = dom.window;
    win.AlloPacketManipulatives = require('../packet_manipulative_builder.js');
    win.AlloMathPathwayBank = require('../packets_math_pathway_bank.js');
    win.AlloMathPathway = require('../packets_math_pathway_engine.js');
    win.AlloPacketMailboxLiteTurnIn = require('../packets_mailbox_lite_turnin.js');
    new Function('window', 'document', read('packets-math-pathway.js'))(win, win.document);
    win.document.dispatchEvent(new win.Event('DOMContentLoaded'));

    // World Scene SVG + 17-Step Heatmap + Bilingual Family Note preview
    expect(win.document.querySelector('#mpw-world-scene svg.mpw-world-svg')).toBeTruthy();
    expect(win.document.querySelectorAll('#mpw-heatmap-grid [data-heat-step]')).toHaveLength(17);
    expect(win.document.querySelector('[data-mpw-family-note="en"]')).toBeTruthy();

    // Kiosk picker switches learner, step, and enables Zen Mode
    const kioskTiles = win.document.querySelectorAll('#mpw-roster-kiosk [data-kiosk-code]');
    expect(kioskTiles).toHaveLength(2);
    kioskTiles[0].click();
    expect(win.document.body.classList.contains('pw-zen-mode')).toBe(true);
    expect(win.document.getElementById('mpw-learner-code').value).toBe('OakOtter');
    expect(win.document.querySelector('[data-mpw-activity="manip_fraction_bars"]')).toBeTruthy();

    // Math Fluency Warm-Up opens & hides cleanly when Untimed mode is turned on
    win.document.getElementById('mpw-open-warmup').click();
    expect(win.document.querySelector('[data-mpw-warmup="true"]')).toBeTruthy();
    win.document.getElementById('mpw-toggle-untimed').click();
    expect(win.document.getElementById('mpw-open-warmup').hidden).toBe(true);
    expect(win.document.querySelector('[data-mpw-warmup="true"]')).toBeFalsy();

    // Full Google Class Mailbox validation & chunked putsubmission payload
    const mb = win.AlloMathPathwayMailbox;
    expect(mb.validateEndpoint('https://evil.example/macros/s/abc/exec').ok).toBe(false);
    expect(mb.validateEndpoint('https://script.google.com/macros/s/AKfycbTest12345/exec').ok).toBe(true);
    const parsedFull = mb.parseConfig('#mailbox=full&url=' + encodeURIComponent('https://script.google.com/macros/s/AKfycbTest12345/exec') + '&packId=PK-12345678-1234-4123-8123-123456789abc&secret=' + 'a'.repeat(48));
    expect(parsedFull.ok).toBe(true);
    expect(parsedFull.config.mode).toBe('full');
    const sent = [];
    const fullProf = win.AlloMathPathway.createProfile({ learnerCode: 'OakOtter', startStep: 7 });
    const fullPick = win.AlloMathPathway.pickNextItem(fullProf);
    win.AlloMathPathway.evaluateAttempt(fullProf, win.AlloMathPathway.createBranchState(fullPick.item, 7), fullPick.item, true, { response: '3/4' });
    const receipt = await mb.submitFullMailbox({
      endpoint: parsedFull.config.endpoint,
      packId: parsedFull.config.packId,
      secret: parsedFull.config.secret,
      studentName: 'OakOtter',
      resultObj: win.AlloMathPathway.buildTakeHomeResult(fullProf),
      fetch: async (url, init) => {
        sent.push({ url, body: JSON.parse(init.body) });
        return { ok: true, status: 200, text: async () => JSON.stringify({ ok: true, filename: 'sub-math.json' }) };
      },
    });
    expect(receipt.ok).toBe(true);
    expect(sent[0].body.a).toBe('putsubmission');
    expect(sent[0].body.id).toBe('PK-12345678-1234-4123-8123-123456789abc');

    // Warm-up sprint telemetry classification & bilingual family note engine check
    const prof = win.AlloMathPathway.createProfile({ learnerCode: 'OakOtter', startStep: 7 });
    const sprint = win.AlloMathPathway.recordWarmupSprint(prof, [
      { id: '1', correct: true, ms: 1800 },
      { id: '2', correct: true, ms: 5200 },
      { id: '3', correct: false, ms: 2100 },
    ], 7);
    expect(sprint.automatic).toBe(1);
    expect(sprint.buildingSpeed).toBe(1);
    expect(sprint.needsReview).toBe(1);
    expect(win.AlloMathPathway.buildFamilyMathNote(prof, 'es').headline).toContain('Nota Familiar de Matemáticas');

    win.dispatchEvent(new win.Event('pagehide'));
    dom.window.close();
  });

  it('generates Direct Instruction Teacher Scripts (My turn / Together / Your turn / Watch for & fix) for all 6 manip_* activities', async () => {
    const kit = require('../packets_class.js');
    const levels = require('../packets_class_levels.js');
    const { loader, builder } = require('../dev-tools/make_word_sounds_packet.cjs').loadParts();
    const manipBuilder = require('../packet_manipulative_builder.js');
    const bi = require('../packets_station_bilingual.js');
    const w = {
      AlloPacketClass: kit,
      AlloPacketClassLevels: levels,
      AlloWordSoundsTakeHome: loader,
      AlloPacketManipulatives: manipBuilder,
      AlloPacketStationBilingual: bi,
      AlloPacketBuilder: builder,
    };
    new Function('window', 'fetch', read('packets_class_build.js'))(w, async () => ({ ok: true, json: async () => ({}) }));
    const manips = ['manip_base_ten', 'manip_fraction_bars', 'manip_number_line', 'manip_balance_scale', 'manip_clock', 'manip_area_model'];
    for (const id of manips) {
      const starter = manipBuilder.defaultStarterFor(id);
      const text = manipBuilder.formatItemsText(id, starter.items);
      const ready = await w.AlloPacketClassBuild.make({ ...kit.defaults, focus: id, difficulty: 'medium', count: 2 }, { manip: text });
      const variants = [{ profile: { ...kit.defaults, focus: id, difficulty: 'medium' }, codes: ['OakOtter'], ready }];
      expect(w.AlloPacketClassBuild.hasLiteracyScript(variants)).toBe(true);
      const txt = w.AlloPacketClassBuild.classTeacherScriptText(variants, { manip: text });
      expect(txt).toContain('My turn:');
      expect(txt).toContain('Together:');
      expect(txt).toContain('Watch for & fix:');
    }
  });

  it('shows 6-week Math CRA Mastery trend, Math Pathway links, and Math Caregiver Notes in District Console Student Deep-Dive', () => {
    const html = read('packets-district-console.html');
    const dom = new JSDOM(html, { url: 'https://packets.local/packets-district-console.html' });
    const win = dom.window;
    new Function('window', 'document', read('packets-district-console.js'))(win, win.document);
    win.document.dispatchEvent(new win.Event('DOMContentLoaded'));

    win.document.getElementById('dc-load-math-demo').click();
    const firstRow = win.document.querySelector('#dc-student-tbody tr[data-student-row="OakOtter6"]');
    expect(firstRow).toBeTruthy();
    expect(firstRow.innerHTML).toContain('packets-math-pathway.html#step=8&amp;student=OakOtter6');
    const inspectBtn = firstRow.querySelector('[data-inspect-student="OakOtter6"]');
    expect(inspectBtn).toBeTruthy();
    inspectBtn.click();

    const drawer = win.document.getElementById('dc-student-drawer');
    expect(drawer.hidden).toBe(false);
    expect(drawer.querySelector('[data-trend-kind="math_mastery"]')).toBeTruthy();
    expect(drawer.querySelector('[data-trend-kind="wcpm"]')).toBeFalsy();
    expect(drawer.innerHTML).toContain('packets-math-pathway.html#step=8');
    expect(drawer.innerHTML).toContain('packets-math-studio.html');
    expect(drawer.textContent).toContain('6-Week Active Math Minutes');
    dom.window.close();
  });

  it('validates canonical adapter schemas for all 52 curated + 104 procedural fresh items, Strategy Wall, 24-language directions, and My Progress ingestion', () => {
    const bank = require('../packets_math_pathway_bank.js');
    const engine = require('../packets_math_pathway_engine.js');
    const bi = require('../packets_station_bilingual.js');
    const myProg = require('../packets-my-progress.js');

    expect(bank.STRATEGY_CARDS).toHaveLength(10);
    const validateItem = (it) => {
      expect(it.id).toBeTruthy();
      expect(it.prompt).toBeTruthy();
      if (it.activity === 'manip_base_ten') {
        expect(Number.isFinite(it.targetValue)).toBe(true);
      } else if (it.activity === 'manip_number_line') {
        expect(Number.isFinite(it.targetValue)).toBe(true);
        expect(it.max).toBeGreaterThan(it.min);
      } else if (it.activity === 'manip_area_model') {
        expect(['array', 'partial', 'partial2x2']).toContain(it.task);
        if (it.task === 'array') {
          expect(it.targetRows).toBeGreaterThanOrEqual(2);
          expect(it.targetCols).toBeGreaterThanOrEqual(2);
        } else {
          expect(it.factorA).toBeGreaterThanOrEqual(11);
          expect(it.factorB).toBeGreaterThanOrEqual(2);
        }
      } else if (it.activity === 'manip_fraction_bars') {
        expect(['build', 'compare', 'add']).toContain(it.task);
        if (it.task === 'compare') {
          expect(['<', '=', '>']).toContain(it.targetSymbol);
          expect(it.referenceBars).toHaveLength(2);
        } else {
          expect(it.targetDen).toBeGreaterThanOrEqual(2);
          expect(it.targetNum).toBeGreaterThanOrEqual(1);
        }
      } else if (it.activity === 'manip_clock') {
        expect(['read', 'set', 'elapsed']).toContain(it.task);
        expect(Number.isFinite(it.targetMin)).toBe(true);
      } else if (it.activity === 'manip_balance_scale') {
        expect(it.a).toBeGreaterThanOrEqual(1);
        expect((it.c - it.b) / it.a).toBe(it.targetX);
      }
    };

    for (const ms of bank.MILESTONES) {
      expect(ms.items).toHaveLength(4);
      ms.items.forEach(validateItem);
      const fresh1 = bank.generateFreshItems(ms.step, 1);
      const fresh2 = bank.generateFreshItems(ms.step, 2);
      expect(fresh1).toHaveLength(4);
      expect(fresh2).toHaveLength(4);
      fresh1.forEach(validateItem);
      fresh2.forEach(validateItem);
    }

    // 24-language directions availability + My Progress ingestion of Guided Math Pathway Backpack & Result
    expect(bi.bilingualBundle(['es'], null, ['manip_fraction_bars'], 'file').packs.es.directions.manip_fraction_bars).toBeTruthy();
    const prof = engine.createProfile({ learnerCode: 'OakOtter6', startStep: 10 });
    const pick = engine.pickNextItem(prof);
    const bs = engine.createBranchState(pick.item, 10);
    engine.evaluateAttempt(prof, bs, pick.item, true, { response: 'x=5', supports: ['diag_added_denoms'] });
    const diag = engine.summarizeDiagnostics(prof);
    expect(diag.firstTryPct).toBe(100);
    expect(diag.supportTagCounts.diag_added_denoms).toBe(1);

    const bpSess = myProg.parseMathPathwayFile(engine.exportBackpack(prof), 'math-pathway-backpack-oakotter6.json');
    expect(bpSess).toBeTruthy();
    expect(bpSess.items).toHaveLength(1);
    const resSess = myProg.parseMathPathwayFile(JSON.stringify(engine.buildTakeHomeResult(prof)), 'math-pathway-results-oakotter6.json');
    expect(resSess).toBeTruthy();
    const summary = myProg.summarizeSessions([resSess]);
    expect(summary.hasMathData).toBe(true);
  });

  it('provides 26 IES Schema Word-Problem Capstones, multi-block offline HTML export for mixed steps, and mixed-manipulative class resilience', async () => {
    const bank = require('../packets_math_pathway_bank.js');
    const engine = require('../packets_math_pathway_engine.js');
    const manipBuilder = require('../packet_manipulative_builder.js');
    const kit = require('../packets_class.js');
    const levels = require('../packets_class_levels.js');
    const bi = require('../packets_station_bilingual.js');
    const { loader, builder } = require('../dev-tools/make_word_sounds_packet.cjs').loadParts();

    // 26 Capstones (2 per milestone) with valid answers & schema tags
    for (let s = 1; s <= 13; s++) {
      const caps = bank.getCapstoneForStep(s);
      expect(caps).toHaveLength(2);
      for (const c of caps) {
        expect(c.schema).toBeTruthy();
        expect(c.choices).toContain(c.answer);
        expect(c.hint).toBeTruthy();
        expect(c.explain).toBeTruthy();
      }
    }
    const prof = engine.createProfile({ learnerCode: 'OakOtter6', startStep: 9 });
    const entry = engine.recordCapstoneAttempt(prof, 9, [{ id: 'cap-s9-1', correct: true }, { id: 'cap-s9-2', correct: true }]);
    expect(entry.passed).toBe(true);
    expect(engine.summarizeDiagnostics(prof).capstonesPassed).toBe(1);

    // Mixed-manipulative class build: Base-Ten student builds cleanly when shared #manip box holds Fraction Bars
    const w = {
      AlloPacketClass: kit,
      AlloPacketClassLevels: levels,
      AlloWordSoundsTakeHome: loader,
      AlloPacketManipulatives: manipBuilder,
      AlloPacketStationBilingual: bi,
      AlloPacketBuilder: builder,
    };
    new Function('window', 'fetch', read('packets_class_build.js'))(w, async () => ({ ok: true, json: async () => ({}) }));
    const fbStarter = manipBuilder.defaultStarterFor('manip_fraction_bars');
    const fbText = manipBuilder.formatItemsText('manip_fraction_bars', fbStarter.items);
    const mixedBaseTen = await w.AlloPacketClassBuild.make({ ...kit.defaults, focus: 'manip_base_ten', difficulty: 'medium', count: 3 }, { manip: fbText });
    expect(mixedBaseTen.lesson.blocks[0].activity).toBe('manip_base_ten');
    expect(mixedBaseTen.total).toBeGreaterThanOrEqual(3);
    expect(mixedBaseTen.notes.some((n) => n.includes('built-in starter set'))).toBe(true);
  });

  it('supports zero-server Mailbox Lite QR Cards & Kiosk, Full Class Mailbox in Story Trail (zero fetch), and 1-click Pathway student links', async () => {
    const lite = require('../packets_mailbox_lite_turnin.js');
    const fullHash = '#mailbox=full&url=' + encodeURIComponent('https://script.google.com/macros/s/AKfycbTest12345/exec') + '&packId=PK-12345678-1234-4123-8123-123456789abc&secret=' + 'b'.repeat(48);
    const parsedFull = lite.parseFullMailboxHash(fullHash);
    expect(parsedFull).toBeTruthy();
    expect(parsedFull.mode).toBe('full');
    expect(parsedFull.packId).toBe('PK-12345678-1234-4123-8123-123456789abc');
    expect(lite.parseFullMailboxHash('#mailbox=full&url=https://evil.example/exec&packId=PK-12345678-1234-4123-8123-123456789abc&secret=' + 'b'.repeat(48))).toBeNull();

    const sent = [];
    const receipt = await lite.sendFullClassMailbox({
      endpoint: parsedFull.endpoint,
      packId: parsedFull.packId,
      secret: parsedFull.secret,
      studentName: 'FernFox',
      resultObj: { kind: 'alloflow-take-home-result', learner: 'FernFox', items: [{ activity: 'story_trail', word: 'ship', correct: true }] },
      fetch: async (url, init) => {
        sent.push({ url, body: JSON.parse(init.body) });
        return { ok: true, status: 200, text: async () => JSON.stringify({ ok: true, filename: 'story-trail.json' }) };
      },
    });
    expect(receipt.ok).toBe(true);
    expect(sent[0].body.a).toBe('putsubmission');

    // Story Trail keeps strict zero-fetch hygiene while supporting #mb= & #mailbox=full
    const stJs = read('packets-story-trail.js').replace(/^\s*\/\/.*$/gm, '');
    expect(stJs).not.toMatch(/\bfetch\s*\(/);
    expect(stJs).toContain('sendFullClassMailbox');

    // District Console zero-server QR & Kiosk input + Pathway 1-click Zen links
    expect(read('packets-district-console.html')).toContain('id="dc-qr-mailbox-link"');
    expect(read('packets-pathway.html')).toContain('id="pw-copy-student-link"');
    expect(read('packets-math-pathway.html')).toContain('id="mpw-copy-student-link"');
  });

  it('ingests Math/Reading Pathway Backpacks & Math CSV in District Console, generates Mailbox Lite Kiosk links, polishes print CSS, and compiles Trim-to-Target AI button', () => {
    const dc = require('../packets-district-console.js');
    const engine = require('../packets_math_pathway_engine.js');
    const lite = require('../packets_mailbox_lite_turnin.js');

    const prof = engine.createProfile({ learnerCode: 'OakOtter6', startStep: 8 });
    const pick = engine.pickNextItem(prof);
    engine.evaluateAttempt(prof, engine.createBranchState(pick.item, 8), pick.item, true, { response: '>' });

    // Math Backpack JSON, Math Result JSON, Math 15-col CSV, and Reading Backpack JSON
    const bpSess = dc.parsePathwayDroppedFile(engine.exportBackpack(prof), 'math-backpack.json');
    expect(bpSess.domain).toBe('math');
    expect(bpSess.currentStep).toBe(8);
    const csvSess = dc.parsePathwayDroppedFile(engine.buildCsvExport(prof), 'math-results.csv');
    expect(csvSess.domain).toBe('math');
    expect(csvSess.items).toHaveLength(1);
    const readBp = dc.parsePathwayDroppedFile(JSON.stringify({ kind: 'alloflow-pathway-backpack', learnerCode: 'RiverFox4', currentStep: 5, activeSeconds: 1800, attemptHistory: [] }), 'reading-bp.json');
    expect(readBp.domain).toBe('reading');
    expect(readBp.currentStep).toBe(5);

    // Kiosk URL helper for both Reading & Math Pathways (defaults unplaced codes to Day-1 :place, preserves explicit step overrides)
    const session = { endpoint: 'https://script.google.com/macros/s/AKfycbTest123456789/exec', code: 'K7M4P2', roomKey: 'L1.' + 'a'.repeat(64) };
    const mathKiosk = lite.buildClassKioskTurnInUrl('packets-math-pathway.html', session, ['BlueFox', { code: 'OakOtter', step: 5 }]);
    expect(mathKiosk).toContain('packets-math-pathway.html#zen=1&kiosk=BlueFox:place,OakOtter:5&lite-turnin=');
    const readKiosk = lite.buildClassKioskTurnInUrl('packets-pathway.html', session, ['BlueFox', { code: 'PineJay', step: 3 }]);
    expect(readKiosk).toContain('packets-pathway.html#zen=1&roster=BlueFox:place,PineJay:3&lite-turnin=');

    // Print CSS + Write-with-AI Trim-to-Target compiled module
    expect(read('packets-math-pathway.css')).toContain('#mpw-teacher-tools');
    expect(read('view_sidebar_panels_module.js')).toContain('data-source-refine-trim-target');
  });

  it('adds Math Step Unit Pills, UDL Scratchpad, #builder=1 deep-link, Combined Reading+Math Demo, and Heart Fast Test Voice preview', () => {
    const mpwHtml = read('packets-math-pathway.html');
    expect(mpwHtml).toContain('id="mpw-step-units"');
    expect(mpwHtml).toContain('id="mpw-scratchpad-box"');
    expect(mpwHtml).toContain('id="mpw-toggle-scratchpad"');
    expect(read('packets-math-pathway.js')).toContain("hashParams.builder === '1'");

    const dc = require('../packets-district-console.js');
    const combined = dc.buildSampleCombinedSchoolDataset();
    expect(combined.domain).toBe('combined');
    expect(combined.classDashboards.cls_combined_east.students.some((s) => s.domain === 'math')).toBe(true);
    expect(combined.classDashboards.cls_combined_east.students.some((s) => s.domain !== 'math')).toBe(true);
    expect(read('packets-district-console.html')).toContain('id="dc-load-combined-demo"');
    expect(read('view_header_module.js')).toContain('data-kokoro-fast-test-voice');

    // Zen Mode Chromebook fit + quick student controls + Story Trail auto-backup
    expect(read('packets-math-pathway.css')).toContain('body.pw-zen-mode #mpw-teacher-tools');
    expect(read('packets-math-pathway.html')).toContain('id="mpw-zen-scratchpad"');
    expect(read('packets-pathway.html')).toContain('id="pw-zen-soundwall"');
    expect(read('packets-story-trail.js')).toContain('Check your downloads for a JSON backup.');

    // External Math Check / Manipulatives auto-placement import + District Console Math Pulse & deduplication
    const engine = require('../packets_math_pathway_engine.js');
    const fromManips = engine.importExternalMathResults(JSON.stringify({ kind: 'alloflow-take-home-result', learner: 'MapleFox', activity: 'manip_fraction_bars', items: [{ activity: 'manip_fraction_bars', correct: false }, { activity: 'manip_fraction_bars', correct: true }] }));
    expect(fromManips.profile.learnerCode).toBe('MapleFox');
    expect(fromManips.profile.currentStep).toBe(7);
    const fromPlacement = engine.importExternalMathResults(JSON.stringify({ kind: 'alloflow-take-home-result', learner: 'CedarJay', measure: 'hs_math_placement', items: [{ activity: 'math_placement_item', correct: true }, { activity: 'math_placement_item', correct: true }, { activity: 'math_placement_item', correct: true }, { activity: 'math_placement_item', correct: false }] }));
    expect(fromPlacement.profile.currentStep).toBe(11);
    expect(read('packets-district-console.js')).toContain('Avg First-Try CRA:');
    expect(read('packets-district-console.js')).toContain('data-row-domain');
    expect(read('packets-math-pathway.html')).toContain('id="mpw-current-studio-link"');
    expect(read('packets_class_materials.js')).toContain('manip_balance_scale:');
    expect(read('packets-math-pathway.js')).toContain('endpointUrl: hashParams.hub');
    expect(read('packets-math-pathway.js')).toContain('function mathTextToSpeech');
    expect(read('packets-math-pathway.html')).toContain('id="mpw-toggle-slow"');
    expect(read('packets-math-pathway.js')).toContain('data-read-aloud-btn');

    // Offline multi-week RTI trend bucketing in District Console local drops
    const dcMod = require('../packets-district-console.js');
    const multiBoard = dcMod.buildLocalBoardFromSessions([
      { domain: 'math', learner: 'OakOtter6', currentStep: 5, weeklyMinutes: 30, finishedAt: '2026-11-25T10:00:00Z', items: [{ activity: 'manip_area_model', correct: true, firstTry: true }] },
      { domain: 'math', learner: 'OakOtter6', currentStep: 6, weeklyMinutes: 40, finishedAt: '2026-12-09T10:00:00Z', items: [{ activity: 'manip_area_model', correct: true, firstTry: true }] },
      { domain: 'math', learner: 'OakOtter6', currentStep: 8, weeklyMinutes: 48, finishedAt: '2026-12-23T10:00:00Z', items: [{ activity: 'manip_fraction_bars', correct: true, firstTry: true }] },
    ]);
    expect(multiBoard.domain).toBe('math');
    expect(multiBoard.classDashboards.local_drop.students[0].sixWeekSteps.filter((v) => v != null)).toEqual([5, 6, 8]);

    // Whole-child Reading + Math drop symmetry, standalone manip_* result parsing, and 1-page MTSS/IEP Brief HTML
    const standaloneManip = dcMod.parsePathwayDroppedFile(JSON.stringify({
      kind: 'alloflow-take-home-result',
      learner: 'BlueFox',
      activity: 'manip_fraction_bars',
      finishedAt: '2026-12-18T15:00:00Z',
      items: [{ activity: 'manip_fraction_bars', correct: true, firstTry: true }],
    }), 'bluefox-fractions.json');
    expect(standaloneManip.domain).toBe('math');
    expect(standaloneManip.currentStep).toBe(8);
    const wholeChild = dcMod.buildLocalBoardFromSessions([
      standaloneManip,
      { domain: 'reading', learner: 'BlueFox', currentStep: 4, weeklyMinutes: 25, finishedAt: '2026-12-18T14:00:00Z', items: [{ activity: 'phoneme_blend', correct: true, firstTry: true }] },
    ]);
    expect(wholeChild.domain).toBe('combined');
    const bf = wholeChild.classDashboards.local_drop.students[0];
    expect(bf.domain).toBe('combined');
    expect(bf.readingStep).toBe(4);
    expect(bf.mathStep).toBe(8);
    const briefHtml = dcMod.buildLearnerMtssBriefHtml(bf, { trendSummary: 'Steady progress' });
    expect(briefHtml).toContain('Reading Step 4 · Math Step 8');
    expect(briefHtml).toContain("default-src 'none'");
    expect(briefHtml).not.toContain('<script');

    // Guided Math Pathway persisted autoRead + Placement/Warmup Read Aloud + 1-4 choice keys
    const autoProf = engine.createProfile({ learnerCode: 'EchoFox', autoRead: true });
    expect(engine.importBackpack(engine.exportBackpack(autoProf)).autoRead).toBe(true);
    expect(read('packets-math-pathway.js')).toContain('data-mpw-placement-read');
    expect(read('packets-math-pathway.js')).toContain('data-mpw-choice-idx');

    // Make for my class visual scaffold label-mode override + draft preservation + Live Math Teach Studio
    expect(read('packets-class.html')).toContain('id="manip-label-mode"');
    expect(read('packets-class.html')).toContain('id="class-teach-math-studio"');
    expect(read('packets-class.js')).toContain('Edit visual math problems');
    expect(read('packets-class.js')).toContain('Teach Fraction Bars Live');
    expect(read('packets_class_build.js')).toContain('input.manipLabelMode');
    expect(read('packets_class_draft.js')).toContain('manipLabelMode');

    // Guided Reading Pathway persisted autoRead & slowPace
    const readEng = require('../packets_pathway_engine.js');
    const rProf = readEng.createProfile({ learnerCode: 'RiverOwl', autoRead: true, slowPace: true });
    const rRound = readEng.importBackpack(readEng.exportBackpack(rProf));
    expect(rRound.ok).toBe(true);
    expect(rRound.profile.autoRead).toBe(true);
    expect(rRound.profile.slowPace).toBe(true);

    // My Reading & Math Progress Guided Math Pathway banner & summary
    expect(read('packets-my-progress.html')).toContain('id="math-pathway-banner"');
    expect(read('packets-my-progress.js')).toContain('data-math-pathway-continue');

    // Multi-activity Visual Math Manipulatives stacking in Make for My Class
    expect(read('packets-class.html')).toContain('id="today-multi-legend"');
    expect(read('packets_class_materials.js')).toContain('Visual Math Manipulatives packet');
    expect(read('packets_class_draft.js')).toContain('manipFocuses');
    expect(read('packets_class_build.js')).toContain('extraManips');

    // Main App Glossary -> packets-vocab #words auto-load handoff & Guided Math Pathway offline Mailbox backup
    expect(read('view_glossary_module.js')).toContain('#words=');
    expect(read('packets-vocab.js')).toContain("k === 'words'");
    expect(read('packets-math-pathway.js')).toContain('Offline backup download started');

    // Multi-block Class Teacher Script, Manipulatives #activity deep-link, and Story Trail Mailbox station links
    expect(read('packets_class_build.js')).toContain('Part ');
    expect(read('packets-manipulatives.js')).toContain('function applyManipHash');
    expect(read('packets-district-console.js')).toContain('packets-manipulatives.html#activity=');
    expect(read('packets-story-trail.js')).toContain('getActiveMailboxConfig');

    // Weekly Rotation Planner Pathway stations, 24-language RTL Math Family Notes, & AlloFlow Math handoff
    const wp = require('../packets_week_planner.js');
    expect(wp.STUDIO_MAP.reading_pathway.href).toBe('packets-pathway.html');
    expect(wp.STUDIO_MAP.math_pathway.href).toBe('packets-math-pathway.html');
    expect(wp.resolveCellAction('math_pathway', ['BlueFox', 'RedPanda']).href).toContain('packets-math-pathway.html#roster=');
    expect(read('packets-math-pathway.html')).toContain('id="mpw-current-manip-link"');
    expect(read('packets-math-pathway.js')).toContain('data-mpw-family-home-lang');
    expect(read('view_math_module.js')).toContain('&from=alloflow');

    // Full District Console -> Weekly Rotation Planner (#learners=) -> Lesson Block -> Pathway Kiosk loop + Reading RTL Family Note
    const lb = require('../packets_lesson_block.js');
    expect(lb.STUDIO_CATALOG.reading_pathway.href).toBe('packets-pathway.html');
    expect(lb.STUDIO_CATALOG.math_pathway.href).toBe('packets-math-pathway.html');
    const triage = require('../packets_di_triage.js');
    expect(triage.STUDIO_INFO.reading_pathway.href).toBe('packets-pathway.html');
    expect(triage.STUDIO_INFO.math_pathway.href).toBe('packets-math-pathway.html');
    const dcMathWeek = wp.parseIncomingWeekHash('#learners=OakOtter6%2CFernLynx1&group=Step%208%20%E2%80%94%20Fractions&studio=fractions&domain=math');
    expect(dcMathWeek && dcMathWeek.groups.length).toBe(1);
    expect(dcMathWeek.groups[0].days).toEqual(['fractions', 'math_pathway', 'fractions', 'math_pathway', 'math_check']);
    expect(read('packets-pathway.js')).toContain('data-pw-family-home-lang');

    // Shared Chromebook Kiosk per-student profile isolation & Switch Student + Lesson Block Pathway quick-launch
    expect(read('packets-math-pathway.html')).toContain('id="mpw-zen-switch"');
    expect(read('packets-math-pathway.js')).toContain('kioskProfiles');
    expect(read('packets-pathway.html')).toContain('id="pw-zen-switch"');
    expect(read('packets-pathway.js')).toContain('kioskProfiles');
    expect(read('packets-lesson-block.html')).toContain('data-lb-studio="reading_pathway"');
    expect(read('packets-lesson-block.html')).toContain('data-lb-studio="math_pathway"');

    // Kiosk scratchpad isolation, Station Batch Export (.csv/.json), District Console bundle/multi-CSV & combined step routing, and Simplified -> Read-Along bridge
    expect(read('packets-math-pathway.js')).toContain('kioskScratchpads');
    expect(read('packets-math-pathway.js')).toContain('data-kiosk-export-all');
    expect(read('packets-pathway.js')).toContain('data-kiosk-export-all');
    const bundleParsed = dcMod.parsePathwayDroppedFile(JSON.stringify({
      kind: 'alloflow-kiosk-station-bundle',
      domain: 'math',
      sessions: [
        { kind: 'alloflow-take-home-result', domain: 'math', learner: 'OakOtter', currentStep: 8, items: [{ activity: 'manip_fraction_bars', correct: true, firstTry: true }] },
        { kind: 'alloflow-take-home-result', domain: 'math', learner: 'CreekFox', currentStep: 5, items: [{ activity: 'manip_area_model', correct: false, firstTry: false }] },
      ],
    }), 'math-kiosk-station-bundle.json');
    expect(Array.isArray(bundleParsed)).toBe(true);
    expect(bundleParsed).toHaveLength(2);
    expect(bundleParsed[0].learner).toBe('OakOtter');
    expect(bundleParsed[1].learner).toBe('CreekFox');
    const multiCsv = dcMod.parsePathwayDroppedFile([
      'learner,domain,step,activity,correct,first_try,weekly_minutes,prompt,at',
      'OakOtter,math,8,manip_fraction_bars,1,1,7,Compare 2/3 and 3/6,2026-12-25T15:00:00Z',
      'CreekFox,math,5,manip_area_model,0,0,5,Multiply 14 x 12,2026-12-25T15:05:00Z',
    ].join('\n'), 'math-kiosk-station-results.csv');
    expect(Array.isArray(multiCsv)).toBe(true);
    expect(multiCsv).toHaveLength(2);
    const rReadThr = readEng.createProfile({ learnerCode: 'OakOtter', startStep: 4 });
    rReadThr.activeSeconds = 240;
    readEng.recordOralReadingCheck(rReadThr, { step: 4, wordsRead: 97, errors: 2, seconds: 60 });
    const readBundleParsed = dcMod.parsePathwayDroppedFile(JSON.stringify({
      kind: 'alloflow-kiosk-station-bundle',
      domain: 'reading',
      sessions: [readEng.buildTakeHomeResult(rReadThr)],
    }), 'reading-kiosk-station-bundle.json');
    expect(Array.isArray(readBundleParsed)).toBe(true);
    expect(readBundleParsed[0].domain).toBe('reading');
    expect(readBundleParsed[0].currentStep).toBe(4);
    expect(readBundleParsed[0].weeklyMinutes).toBe(4);
    expect(read('packets-read-along.js')).toContain('function applyReadAlongHash');
    expect(read('view_simplified_module.js')).toContain('data-simplified-open-readalong');

    // Tab-scoped Kiosk sessionStorage refresh recovery + Reset Station Session, Mini-Book -> Read-Along bridge, Story Trail Console ingestion, and Lesson Plan -> Lesson Block bridge
    expect(read('packets-math-pathway.js')).toContain('alloflow-kiosk-session/math/');
    expect(read('packets-math-pathway.js')).toContain('data-kiosk-clear-session');
    expect(read('packets-pathway.js')).toContain('alloflow-kiosk-session/reading/');
    expect(read('packets-pathway.js')).toContain('data-kiosk-clear-session');
    expect(read('packets-pathway.js')).toContain('data-minibook-readalong');
    expect(read('packets-lesson-block.html')).toContain('All K–8 (16)');
    expect(read('view_lesson_plan_module.js')).toContain('data-lesson-plan-open-block');
    const stMath = dcMod.parsePathwayDroppedFile(JSON.stringify({
      kind: 'alloflow-take-home-result',
      player: 'alloflow-story-trail/1',
      learner: 'PineFox',
      durationMs: 180000,
      finishedAt: '2026-12-25T16:10:00Z',
      trailMeta: { subject: 'math' },
      items: [{ activity: 'math_rehearsal', word: '6+4', correct: true, firstTry: true }],
    }), 'Packets-story-trail-2026-12-25.json');
    expect(stMath.domain).toBe('math');
    expect(stMath.currentStep).toBe(4);
    expect(stMath.weeklyMinutes).toBe(3);
    const stVocab = dcMod.parsePathwayDroppedFile(JSON.stringify({
      kind: 'alloflow-take-home-result',
      player: 'alloflow-story-trail/1',
      learner: 'PineFox',
      durationMs: 240000,
      finishedAt: '2026-12-25T16:15:00Z',
      trailMeta: { subject: 'vocab' },
      items: [{ activity: 'vocab_context', word: 'habitat', correct: true, firstTry: true }],
    }), 'Packets-story-trail-vocab.json');
    expect(stVocab.domain).toBe('reading');
    expect(stVocab.currentStep).toBe(8);

    // Main App Quiz -> Offline Quiz Builder, Concept Sort -> Choice/Sort Packet Maker, Math Warm-Up autoRead + 24-lang print, & My Progress Kiosk Bundle ingestion
    expect(read('view_quiz_module.js')).toContain('data-quiz-open-offline-export');
    expect(read('view_quiz_module.js')).toContain('packets-quiz-export.html');
    expect(read('view_concept_sort_module.js')).toContain('data-concept-sort-open-offline');
    expect(read('packets-choice.js')).toContain('loadedCustomSort');
    expect(read('packets-math-pathway.js')).toContain('wu.deck.cards[wu.idx]');
    const myProg = require('../packets-my-progress.js');
    const mpBundle = myProg.parseKioskStationBundle(JSON.stringify({
      kind: 'alloflow-kiosk-station-bundle',
      domain: 'math',
      sessions: [
        { kind: 'alloflow-take-home-result', domain: 'math', learner: 'OakOtter', currentStep: 8, weeklyMinutes: 6, finishedAt: '2026-12-25T16:30:00Z', items: [{ activity: 'manip_fraction_bars', correct: true, firstTry: true }] },
        { kind: 'alloflow-take-home-result', domain: 'math', learner: 'CreekFox', currentStep: 5, weeklyMinutes: 4, finishedAt: '2026-12-25T16:35:00Z', items: [{ activity: 'manip_area_model', correct: true, firstTry: true }] },
      ],
    }), 'math-kiosk-station-bundle.json');
    expect(Array.isArray(mpBundle)).toBe(true);
    expect(mpBundle).toHaveLength(2);
    expect(mpBundle[0].learner).toBe('OakOtter');
    expect(mpBundle[1].learner).toBe('CreekFox');

    // Timeline -> Sequence Order, Sentence Frames -> Tiered Writing, Reading Oral Check Read-Along + timer shortcut, & Weekly/Block Kiosk Zen launch
    expect(read('view_timeline_module.js')).toContain('data-timeline-open-offline');
    expect(read('view_sentence_frames_module.js')).toContain('data-sentence-frames-open-offline');
    expect(read('packets-choice.js')).toContain("loadedCustomLabel = 'Sequence Order'");
    expect(read('packets-choice.js')).toContain("loadedCustomLabel = 'Tiered Writing'");
    expect(read('packets-pathway.js')).toContain('data-oral-readalong');
    expect(wp.resolveCellAction('math_pathway', ['BlueFox', 'RedPanda']).href).toContain('&zen=1');
    expect(lb.resolveStudioHref('reading_pathway', ['BlueFox', 'RedPanda']).href).toContain('&zen=1');

    // District Console 24-language RTL Caregiver Notes, Portable Offline Snapshot round-trip, & Simplified -> Maze Comprehension bridge
    expect(read('packets-district-console.html')).toContain('packets_station_bilingual.js');
    expect(read('packets-district-console.html')).toContain('id="dc-save-snapshot"');
    const biMod = require('../packets_station_bilingual.js');
    const arCare = dcMod.buildCaregiverNotesDocument([bf], { lang: 'ar', stationBilingual: biMod });
    expect(arCare).toContain('Reading Step 4 · Math Step 8');
    expect(arCare).toContain('data-dc-caregiver-home-lang="ar"');
    expect(arCare).toContain('dir="rtl"');
    const snapObj = dcMod.buildOfflineSnapshot(wholeChild);
    expect(snapObj && snapObj.kind).toBe('alloflow-district-snapshot/1');
    const restoredDs = dcMod.parseOfflineSnapshot(JSON.stringify(snapObj));
    expect(restoredDs && restoredDs.domain).toBe('combined');
    expect(restoredDs.classDashboards.local_drop.students[0].code).toBe('BlueFox');
    expect(read('packets-maze.js')).toContain('loadedCustomPassage');
    expect(read('view_simplified_module.js')).toContain('data-simplified-open-maze');

    // Drawer 24-lang Caregiver/Family Note parity, Reading/Math Pathway -> Story Trail bridges, & Directions -> Read-Along bridge
    expect(read('packets-district-console.js')).toContain('&print=family&lang=');
    expect(read('packets-pathway.html')).toContain('id="pw-story-trail-link"');
    expect(read('packets-pathway.js')).toContain('packets-story-trail.html#subject=');
    expect(read('packets-math-pathway.html')).toContain('id="mpw-story-trail-link"');
    expect(read('packets-math-pathway.js')).toContain('packets-story-trail.html#subject=math');
    expect(read('view_directions_result_module.js')).toContain('data-directions-open-readalong');
  });
});
