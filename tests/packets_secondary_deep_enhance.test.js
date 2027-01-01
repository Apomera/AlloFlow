import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const compBank = require('../packets_comp_passages.js');
const compBuilder = require('../packet_comprehension_builder.js');
const morphBank = require('../packets_morphology_bank.js');
const morphBuilder = require('../packet_morphology_builder.js');
const gramBank = require('../packets_grammar_bank.js');
const gramBuilder = require('../packet_grammar_builder.js');
const myProgress = require('../packets-my-progress.js');
require('../word_sounds_take_home_loader.js');
const loader = globalThis.AlloWordSoundsTakeHome;
const verifyCore = require('../packets_verify_core.js');
const reader = require('../packets_results_reader.js');
const playlistBuilder = require('../packet_playlist_builder.js');

function assertNoSharedObjectRefs(value, path = 'root', seen = new WeakSet()) {
  if (!value || typeof value !== 'object') return;
  if (seen.has(value)) {
    throw new Error(`Shared object/array reference detected at ${path} (breaks safeJson WeakSet serialization)`);
  }
  seen.add(value);
  if (Array.isArray(value)) {
    value.forEach((v, idx) => assertNoSharedObjectRefs(v, `${path}[${idx}]`, seen));
  } else {
    Object.keys(value).forEach((k) => assertNoSharedObjectRefs(value[k], `${path}.${k}`, seen));
  }
}

function makeMockCtx(dom, opts = {}) {
  const doc = dom.window.document;
  const root = doc.createElement('div');
  doc.body.appendChild(root);
  const supports = [];
  const answers = [];
  const practiced = [];
  const spoken = [];
  let done = false;
  let misses = 0;

  function el(tag, attrs, children) {
    const node = doc.createElement(tag);
    if (attrs && typeof attrs === 'object') {
      Object.keys(attrs).forEach((k) => {
        const v = attrs[k];
        if (v === undefined || v === null) return;
        if (k === 'text') node.textContent = String(v);
        else if (k === 'class') node.className = String(v);
        else if (k === 'on' && typeof v === 'object') {
          Object.keys(v).forEach((ev) => node.addEventListener(ev, v[ev]));
        } else if (k === 'disabled' || k === 'hidden') {
          node[k] = !!v;
        } else {
          node.setAttribute(k, String(v));
        }
      });
    }
    if (Array.isArray(children)) {
      children.forEach((c) => {
        if (!c) return;
        if (typeof c === 'string') node.appendChild(doc.createTextNode(c));
        else node.appendChild(c);
      });
    }
    return node;
  }

  return {
    root,
    el,
    check: !!opts.check,
    sessionCache: opts.sessionCache || {},
    isDone: () => done,
    support: (k) => { supports.push(k); },
    announce: () => {},
    deviceVoice: () => ({
      available: () => true,
      speak: (txt) => { spoken.push(txt); return true; },
      stop: () => {},
    }),
    answer: (val, ok) => {
      answers.push({ val, ok });
      if (opts.check) { done = true; return 'recorded'; }
      if (ok) { done = true; return 'correct'; }
      misses++;
      if (misses === 1) return 'retry';
      done = true;
      return 'missed';
    },
    practice: (val, msg, options) => {
      done = true;
      practiced.push({ val, msg, options });
    },
    _supports: supports,
    _answers: answers,
    _practiced: practiced,
    _spoken: spoken,
  };
}

describe('Grades 6-12 Deep Enhancements', () => {
  it('shows and speaks the complete edit for every sentence and connected paragraph', () => {
    const expected = {
      pos_4: 'After the storm, the road crew repaired the damage rapidly.',
      cmp_1: 'The bus arrived late, but we still made first period.',
      cmp_2: 'We studied elsewhere because the library closed early for electrical repairs.',
      bbs_7: 'We saved extra water buckets because frost was forecast before dawn.',
      sub_5: 'Although the survey reached three hundred students, few ninth graders replied.',
      sub_7: 'Because the soil was packed tight, rainwater rushed straight into the street.',
      cmb_6: 'Later start times improve attendance.',
      cmb_7: 'The committee met to discuss the proposed zoning change.',
      cmb_8: 'Every sensor recorded an exact reading at noon.',
      cmb_9: 'The two opposing essays reached a fundamental agreement on safety.',
      mod_1: 'Walking across the wooden viaduct, Samuel noticed how steep the new bus ramp looked.',
      mod_2: 'Exhausted after a five-hour kitchen shift, Devon watched the last bus pull away.',
      mod_3: 'To prevent frost damage, Nia draped heavy drop cloths over the trays.',
      mod_4: 'The student submitted a lab report with three hand-drawn graphs to the teacher.',
      par_3: 'Good transit planning is not only affordable for students but also helpful for reducing traffic.',
      par_4: 'The climate of coastal Oregon is cooler than that of inland Arizona.',
      pv_4: 'Park rangers posted three safety rules before opening day.',
      ah_2: 'Our school adopted a long-term composting plan for the cafeteria.',
      cf_1: 'Water pooled during the heavy autumn rainstorm along the lower river trail.',
      cf_2: 'The greenhouse vent opened automatically when indoor temperatures climbed above eighty degrees.',
      pa_1: 'Checking the weather radar every ten minutes, the stage director moved the outdoor concert indoors.',
      pa_2: 'Exhausted by three straight hours of debugging, Priya finally saw green checks on the laptop screen.',
      ac_1: 'The student council decided to extend library study hours during finals.',
      ac_2: 'The evening bus route was delayed because construction blocked Main Street.',
      ac_10: 'If ice coats the footbridge, maintenance crews spread gravel before sunrise.',
      el_1: 'The energy efficiency of the new heat pump is higher than that of the old furnace.',
      rt_1: 'The county audit showed that outdated pipes severely disrupted downtown water pressure.',
      rt_2: 'One small class survey suggests that some students may prefer paper textbooks.',
      rt_10: 'In this essay, you can clearly observe how wetlands filter agricultural runoff.',
      ch_2: 'The river sensor recorded high turbidity after heavy rain. Meanwhile, the city built a new bicycle bridge three miles away.',
      re_2: 'Reviewing ten years of air-quality logs, the analysts uncovered a clear summer smoke pattern.',
      re_10: 'The report outlines three priorities: expanding bus frequency, repairing curb ramps, and adding shaded shelters.',
    };
    const checked = new Set();
    const dom = new JSDOM('<!doctype html><html><body></body></html>');
    let spots = 0, paragraphs = 0;
    for (const unit of gramBank.UNITS) {
      const args = { bank: gramBank, unitId: unit.id, itemCount: 15, includeModel: false, readAloud: false };
      const lesson = gramBuilder.buildLesson(args);
      const paper = gramBuilder.buildDocxModel(args).sections[0].items;
      let row = 0;
      for (const block of lesson.blocks) for (const q of block.items) {
        const key = paper[row++];
        if (!['gram_spot', 'gram_paragraph_edit'].includes(block.activity)) continue;
        const c = makeMockCtx(dom);
        const api = gramBuilder.ADAPTERS[block.activity];
        const handle = api.render(q, c);
        const find = selector => c.root.querySelector(selector);
        if (block.activity === 'gram_spot') {
          spots++;
          const replacement = q.fixChoices.indexOf(q.targetFix);
          const original = q.segments[q.errorIndex];
          expect(key.answer).toContain(original + ' -> ' + q.targetFix);
          if (q.prompt) expect(key.prompt).toContain(q.prompt);
          const sealed = api.prepare(q).item;
          expect(sealed.prompt).toBe(q.prompt);
          expect(api.score(q.target, sealed.answer, sealed)).toBe(true);
          find('[data-gram-tok="' + q.errorIndex + '"]').click();
          find('[data-gram-fix="' + replacement + '"]').click();
          const fixed = find('[data-gram-spot-preview] .gr-rule-body').textContent;
          expect(fixed, q.id).toMatch(/[.!?]["”]?$/);
          expect(fixed, q.id).not.toMatch(/\(remove |\(move |\[FIXED\]/);
          if (expected[q.id]) {
            expect(fixed, q.id).toBe(expected[q.id]);
            checked.add(q.id);
          }
          find('[data-gram-spot-ear]').click();
          expect(c._spoken.at(-1), q.id).toBe(fixed);
        } else {
          paragraphs++;
          for (const [i, err] of q.errors.entries()) {
            find('[data-pe-seg="' + err.index + '"]').click();
            find('[data-pe-choice="' + i + '-' + err.choices.indexOf(err.targetFix) + '"]').click();
          }
          const preview = find('[data-gram-para-preview-text]').textContent;
          expect(preview, q.id).not.toMatch(/\[FIXED\]|— | —|, (Nearby neighborhoods|Residents asked)/);
          expect(find('[data-gram-para-preview-text]').querySelectorAll('[data-live-fixed-seg]')).toHaveLength(3);
          if (q.id === 'cf_8') expect(preview).toContain('winter gales, nearby neighborhoods suffer less flooding.');
          if (q.id === 'cf_14') expect(preview).toContain('zoning hearing, residents asked for wider sidewalks');
          find('[data-gram-hear-repaired]').click();
          expect(c._spoken.at(-1), q.id).toBe(preview);
        }
        if (handle && handle.stop) handle.stop();
        c.root.remove();
      }
    }
    dom.window.close();
    expect(spots).toBe(112);
    expect(paragraphs).toBe(gramBank.UNITS.length);
    expect(checked.size).toBe(Object.keys(expected).length);
  }, 20000);

  it('attaches deep-cloned vocabGlossary in Practice comprehension, strips it in Check mode, and preserves intact serialized HTML', () => {
    const practice = compBuilder.buildHtml({
      bank: compBank,
      morphBank,
      loader,
      passageId: 'comp_hs_urban_canopy',
      mode: 'practice',
      includeOrganizer: true,
      includeReflect: true,
    });
    assertNoSharedObjectRefs(practice.lesson);
    const parsedPractice = verifyCore.readParts(practice.html);
    expect(parsedPractice.ok).toBe(true);
    const mcBlocks = parsedPractice.lesson.blocks.filter((b) => b.activity === 'comp_passage_item');
    expect(mcBlocks.length).toBeGreaterThanOrEqual(2);
    mcBlocks.forEach((blk) => {
      expect(Array.isArray(blk.items[0].vocabGlossary)).toBe(true);
      expect(blk.items[0].vocabGlossary.length).toBeGreaterThan(0);
    });

    const check = compBuilder.buildHtml({
      bank: compBank,
      morphBank,
      loader,
      passageId: 'comp_hs_urban_canopy',
      mode: 'probe',
    });
    assertNoSharedObjectRefs(check.lesson);
    const parsedCheck = verifyCore.readParts(check.html);
    expect(parsedCheck.ok).toBe(true);
    parsedCheck.lesson.blocks.forEach((blk) => {
      blk.items.forEach((it) => {
        expect(it.vocabGlossary).toBeUndefined();
      });
    });
  });

  it('supports Active Reading highlights, inline Tap-to-Define vocabulary, and Guided CER Click-to-Cite in JSDOM', () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>');
    const sessionCache = {};
    const lesson = compBuilder.buildLesson({
      bank: compBank,
      morphBank,
      passageId: 'comp_hs_urban_canopy',
      mode: 'practice',
      includeReflect: true,
    });
    const mcItem = lesson.blocks.find((b) => b.activity === 'comp_passage_item').items[0];
    const reflectItem = lesson.blocks.find((b) => b.activity === 'comp_reflect').items[0];

    const ctx1 = makeMockCtx(dom, { sessionCache });
    compBuilder.ADAPTERS.comp_passage_item.render(mcItem, ctx1);

    // 1. Toggle Key Idea highlight mode and click sentence 0-0
    const keyBtn = ctx1.root.querySelector('[data-cp-mark-mode="key"]');
    expect(keyBtn).toBeTruthy();
    keyBtn.click();
    const sent0 = ctx1.root.querySelector('[data-cp-sent="0-0"]');
    expect(sent0).toBeTruthy();
    sent0.click();
    expect(sent0.classList.contains('is-mark-key')).toBe(true);
    expect(sent0.textContent).toContain('[KEY]');
    expect(sessionCache.compMarks['0:0']).toBe('key');
    expect(ctx1._supports).toContain('active_highlight');

    // 2. Turn Mark Off, then click an inline glossary word button to open the Word-Part card
    ctx1.root.querySelector('[data-cp-mark-mode="off"]').click();
    const vocabBtn = ctx1.root.querySelector('[data-cp-vocab-word]') || ctx1.root.querySelector('[data-cp-vocab-chip]');
    expect(vocabBtn).toBeTruthy();
    vocabBtn.click();
    const vocabCard = ctx1.root.querySelector('[data-cp-vocab-card]');
    expect(vocabCard.hidden).toBe(false);
    expect(vocabCard.textContent).toContain('Meaning:');
    expect(ctx1._supports).toContain('vocab_glossary');

    // 3. Render comp_reflect with carried-over sessionCache marks and test Click-to-Cite + CER self-check
    const ctx2 = makeMockCtx(dom, { sessionCache });
    compBuilder.ADAPTERS.comp_reflect.render(reflectItem, ctx2);
    const citeBtn = ctx2.root.querySelector('[data-cp-cite-sent="0:0"]');
    expect(citeBtn).toBeTruthy();
    expect(citeBtn.classList.contains('is-mark-key')).toBe(true);

    ctx2.root.querySelector('[data-cp-cer-stem="claim"]').click();
    citeBtn.click();
    ctx2.root.querySelector('[data-cp-cer-stem="reasoning"]').click();
    const ta = ctx2.root.querySelector('.cp-textarea');
    expect(ta.value).toContain('Paragraph 1');
    expect(ctx2._supports).toContain('click_to_cite');
    // A quote and two unfilled starters do not supply the learner's answer or reasoning.
    expect(ctx2.root.querySelector('[data-cer-pill="claim"]').classList.contains('is-met')).toBe(false);
    expect(ctx2.root.querySelector('[data-cer-pill="evidence"]').classList.contains('is-met')).toBe(true);
    expect(ctx2.root.querySelector('[data-cer-pill="reasoning"]').classList.contains('is-met')).toBe(false);
    ta.value += 'shade keeps the pavement cooler when sunlight is strong and protects people walking home in the afternoon.';
    ta.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
    expect(ctx2.root.querySelector('[data-cer-pill="claim"]').classList.contains('is-met')).toBe(true);
    expect(ctx2.root.querySelector('[data-cer-pill="evidence"]').classList.contains('is-met')).toBe(true);
    expect(ctx2.root.querySelector('[data-cer-pill="reasoning"]').classList.contains('is-met')).toBe(true);

    ctx2.root.querySelector('[data-comp-reflect-save]').click();
    const savedReflect = ctx2._answers.length ? ctx2._answers[0].val : (ctx2._practiced[0] && ctx2._practiced[0].val);
    expect(savedReflect).toContain('Paragraph 1');

    // 4. Verify .docx export includes Academic Vocabulary & CER Writing sections
    const docx = compBuilder.buildDocxModel({ bank: compBank, morphBank, passageId: 'comp_hs_urban_canopy' });
    const headings = docx.sections.map((s) => s.heading);
    expect(headings.some((h) => /Academic Vocabulary/i.test(h))).toBe(true);
    expect(headings.some((h) => /Claim.*Evidence.*Reasoning/i.test(h))).toBe(true);
  });

  it('counts writing separately from quotes, unfinished sentence starters and examples in each writing mode', () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>');
    try {
      const quote = 'The ranger said "because it is so hot" while she explained why the burrowing owls moved underground.';
      for (const writingMode of ['cer', 'race', 'oreo', 'retell']) {
        const ctx = makeMockCtx(dom);
        compBuilder.ADAPTERS.comp_reflect.render({ writingMode, paragraphs: [[quote]] }, ctx);
        const q = (s) => ctx.root.querySelector(s);
        const draft = q('.cp-textarea');
        const marks = () => [...ctx.root.querySelectorAll('[data-cer-pill].is-met')].map((pill) => pill.dataset.cerPill);
        q('[data-cp-cite-sent]').click();
        const original = draft.value;
        expect(original).toContain(quote);
        expect(marks()).toEqual(['evidence']);
        expect(q('.cp-count').textContent).toContain('0 draft words');
        for (const btn of ctx.root.querySelectorAll('[data-cp-cer-stem]')) btn.click();
        expect(marks()).toEqual(['evidence']);
        expect(q('.cp-count').textContent).toContain('0 draft words');
        draft.value = '“The owls hide because the sky is bright.”';
        draft.dispatchEvent(new dom.window.Event('input'));
        expect(marks()).toEqual(['evidence']);
        draft.value = 'Owls shelter underground because it is cooler. ' + original;
        draft.dispatchEvent(new dom.window.Event('input'));
        expect(marks()).toEqual(['evidence', 'reasoning']);
        expect(q('.cp-count').textContent).toContain('7 draft words');
        q('[data-comp-reflect-save]').click();
        expect(ctx._answers[0].val).toBe(draft.value);
      }
    } finally {
      dom.window.close();
    }
  });

  it('analyzes custom Tier 1 classroom passages offline and auto-generates valid starter comprehension items', () => {
    const bioText = [
      'Coastal wetlands protect inland neighborhoods by absorbing storm surge before floodwaters reach highways and electrical infrastructure.',
      'During recent reconstruction efforts, hydrologists measured a 35 percent reduction in erosion where native marsh grasses prevented sediment displacement.',
      'Predictable tidal cycles also filter agricultural runoff, turning unstable shorelines into resilient ecosystems for migratory birds.',
    ].join('\n\n');

    const analysis = compBuilder.analyzeCustomPassage(bioText, { morphBank });
    expect(analysis.paragraphCount).toBe(3);
    expect(analysis.sentenceCount).toBe(3);
    expect(analysis.wordCount).toBeGreaterThan(40);
    expect(analysis.complexWords.length).toBeGreaterThanOrEqual(3);
    expect(analysis.starterTemplates.length).toBe(3);

    const parsedItems = compBuilder.parseCustomItems(analysis.starterTemplates.join('\n'), analysis.paragraphs);
    expect(parsedItems.length).toBe(3);
    expect(parsedItems.some((it) => it.kind === 'evidence_click')).toBe(true);
    expect(parsedItems.some((it) => it.kind === 'mc')).toBe(true);

    const builtCustom = compBuilder.buildHtml({
      bank: compBank,
      morphBank,
      loader,
      customPassage: {
        title: 'Coastal Wetlands Lab Reading',
        text: bioText,
        itemsText: analysis.starterTemplates.join('\n'),
      },
      mode: 'practice',
      includeReflect: true,
    });
    expect(builtCustom.html).toContain("connect-src 'none'");
    assertNoSharedObjectRefs(builtCustom.lesson);
  });

  it('builds Morphology Word-Family Matrix and Context Sentence Transfer in Practice & Check modes with clean serialization', () => {
    const fam = morphBank.getWordFamily('reconstruction');
    expect(fam).toBeTruthy();
    expect(fam.members.length).toBeGreaterThanOrEqual(2);

    const builtPractice = morphBuilder.buildHtml({
      bank: morphBank,
      loader,
      setId: 'morph_z2_prefixes',
      mode: 'practice',
    });
    assertNoSharedObjectRefs(builtPractice.lesson);
    const parsed = verifyCore.readParts(builtPractice.html);
    expect(parsed.ok).toBe(true);
    const acts = parsed.lesson.blocks.map((b) => b.activity);
    expect(acts).toContain('morph_model');
    expect(acts).toContain('morph_context');

    const modelItem = parsed.lesson.blocks.find((b) => b.activity === 'morph_model').items[0];
    expect(modelItem.wordFamily && modelItem.wordFamily.members.length).toBeGreaterThanOrEqual(2);

    // JSDOM test of Word-Family Matrix inside morph_model
    const dom = new JSDOM('<!doctype html><html><body></body></html>');
    const ctxModel = makeMockCtx(dom);
    morphBuilder.ADAPTERS.morph_model.render(modelItem, ctxModel);
    ctxModel.root.querySelector('[data-morph-model-step1]').click();
    const famPills = ctxModel.root.querySelectorAll('[data-family-word]');
    expect(famPills.length).toBeGreaterThanOrEqual(2);
    famPills[1].click();
    expect(ctxModel.root.querySelector('[data-morph-family-detail]').textContent).toContain(famPills[1].getAttribute('data-family-word'));

    // JSDOM test of morph_context (Practice: 2-step hint -> full rule + 2-miss rescue)
    const ctxItems = parsed.lesson.blocks.find((b) => b.activity === 'morph_context').items;
    expect(ctxItems.length).toBeGreaterThanOrEqual(2);
    const sessionCache = {};
    for (let idx = 0; idx < 2; idx++) {
      const it = ctxItems[idx];
      const ctx = makeMockCtx(dom, { sessionCache });
      morphBuilder.ADAPTERS.morph_context.render(it, ctx);
      const wrongIdx = it.choices.findIndex((c) => c.toLowerCase() !== it.target.toLowerCase());
      const otherWrongIdx = it.choices.findIndex((c, i) => i !== wrongIdx && c.toLowerCase() !== it.target.toLowerCase());
      ctx.root.querySelector(`[data-morph-context-choice="${wrongIdx}"]`).click();
      expect(ctx._supports).toContain('hint');
      ctx.root.querySelector(`[data-morph-context-choice="${otherWrongIdx}"]`).click();
      expect(ctx._supports).toContain('rule_card_used');
      if (idx === 1) {
        expect(ctx._supports).toContain('step_down_rescue');
        expect(ctx.root.querySelector('[data-morph-rescue]')).toBeTruthy();
      }
    }

    // Check mode seals morph_context cleanly
    const builtCheck = morphBuilder.buildHtml({
      bank: morphBank,
      loader,
      setId: 'morph_z2_prefixes',
      mode: 'probe',
      activities: ['morph_context'],
    });
    assertNoSharedObjectRefs(builtCheck.lesson);
    const parsedCheck = verifyCore.readParts(builtCheck.html);
    expect(parsedCheck.ok).toBe(true);
    expect(parsedCheck.lesson.blocks[0].activity).toBe('morph_context');
    expect(morphBuilder.ADAPTERS.morph_context.score('rewrite', 'rewrite')).toBe(true);
    expect(morphBuilder.ADAPTERS.morph_context.score('preview', 'rewrite')).toBe(false);

    // Registry checks
    expect(reader.EXTENDED_ACTIVITIES.morph_context).toEqual(['Context Sentence Transfer', 'word_study_morphology']);
    expect(playlistBuilder.ACTIVITY_META.morph_context.source).toBe('morphology');
    const docx = morphBuilder.buildDocxModel({ bank: morphBank, setId: 'morph_z2_prefixes' });
    expect(docx.sections.some((s) => /Context Sentence Transfer/i.test(s.heading))).toBe(true);
  });

  it('computes Grades 6-12 secondaryLiteracyReport and copy-ready factual IEP/RTI progress note', () => {
    const sessions = [
      {
        date: '2026-12-15',
        title: 'Prefixes & Roots Practice',
        items: [
          { activity: 'morph_model', word: 'preview', correct: true, tries: 1, supports: 'model_viewed:1' },
          { activity: 'morph_peel', word: 'reconstruction', correct: false, tries: 2, supports: 'rule_card_used:1;wordReplays:2' },
          { activity: 'morph_context', word: 'predictable', correct: true, tries: 1, supports: 'readAloud:1' },
          { activity: 'morph_context', word: 'unreliable', correct: false, tries: 2, supports: 'step_down_rescue:1' },
        ],
      },
      {
        date: '2026-12-17',
        title: 'Urban Tree Canopy Guided Reading',
        items: [
          { activity: 'comp_model', word: 'comp_model', correct: true, tries: 1, supports: 'model_viewed:1' },
          { activity: 'comp_passage_item', word: 'comp_main_idea', correct: true, tries: 1, supports: 'vocab_glossary:2;active_highlight:3;readAloud:1' },
          { activity: 'comp_evidence_click', word: 'comp_evidence', correct: true, tries: 1, supports: '' },
          { activity: 'comp_organizer', word: 'comp_organizer', correct: true, tries: 1, supports: '' },
          { activity: 'comp_reflect', word: 'comp_reflect', correct: true, tries: 1, answer: 'In Paragraph 2, the text states that shade trees lowered street temperatures by six degrees, which proves urban canopy cools neighborhoods.', supports: 'click_to_cite:1;tier_starters:1' },
        ],
      },
      {
        date: '2026-12-18',
        title: '3-Strand Reading Placement',
        measure: 'hs_reading_placement',
        items: [
          { activity: 'hs_placement_item', itemId: 'ws_z1_1', word: 'submit', correct: false, tries: 1 },
          { activity: 'hs_placement_item', itemId: 'ws_z1_2', word: 'robot', correct: false, tries: 1 },
          { activity: 'hs_placement_item', itemId: 'gr_z2_1', word: 'because', correct: true, tries: 1 },
          { activity: 'hs_placement_item', itemId: 'cp_z2_1', word: 'evidence', correct: true, tries: 1 },
        ],
      },
    ];

    const rep = reader.secondaryLiteracyReport(sessions, 'Jordan M.');
    expect(rep.hasData).toBe(true);
    const ws = rep.strands.find((s) => s.strand === 'word_study_morphology');
    const cp = rep.strands.find((s) => s.strand === 'comprehension_strategy');
    // morph_model excluded from denominator (3 scored items, 1 first-try right = 33%)
    expect(ws.items).toBe(3);
    expect(ws.pctFirstTry).toBe(33);
    expect(ws.band).toBe('reteach');
    expect(ws.missed).toContain('reconstruction');
    // comp_model and comp_reflect excluded from accuracy denominator (3 scored items, 3 first-try = 100%)
    expect(cp.items).toBe(3);
    expect(cp.pctFirstTry).toBe(100);
    expect(cp.band).toBe('advance');
    expect(rep.writtenSamples.length).toBe(1);
    expect(rep.writtenSamples[0].text).toContain('Paragraph 2');
    expect(rep.placement.catNudge).toBe(false);
    expect(rep.placement.legacy).toBe(true);
    expect(rep.placement.tracks.wordStudy).toBe('check a new example');
    expect(rep.supports.some((s) => s.label === 'Word-parts glossary' && s.count === 2)).toBe(true);
    expect(rep.supports.some((s) => s.label === 'Active reading highlights' && s.count === 3)).toBe(true);
    expect(rep.supports.some((s) => s.label === 'Click-to-cite quotes' && s.count === 1)).toBe(true);

    const note = reader.secondaryLiteracyNoteText(rep, 'Jordan M.');
    expect(note).toContain('Jordan M.');
    expect(note).toContain('Word Study & Morphology');
    expect(note).toContain('Guided Comprehension');
    expect(note).toContain('Word-parts glossary');
    expect(note).toContain('Paragraph 2');
    expect(note).toContain('not a standardized test or published score comparison');
  });

  it('analyzes classroom writing in Grammar Auto-Scaffolder, toggles Practice-only Syntax Reference drawer, and omits it in Check mode', () => {
    const draft = 'The river rose quickly, however the bridge stayed open. Because the drain clogged. They was late to lab. The water cooled. The reaction slowed.';
    const analysis = gramBuilder.analyzeCustomGrammarText(draft);
    expect(analysis.sentenceCount).toBe(5);
    expect(analysis.findings.some((f) => f.kind === 'comma_splice')).toBe(true);
    expect(analysis.findings.some((f) => f.kind === 'fragment')).toBe(true);
    expect(analysis.findings.some((f) => f.kind === 'agreement')).toBe(true);
    expect(analysis.findings.some((f) => f.kind === 'combine')).toBe(true);
    expect(analysis.starterLines.length).toBeGreaterThanOrEqual(4);

    const parsedCustom = gramBank.parseCustomLines(analysis.starterLines.join('\n'));
    expect(parsedCustom.length).toBeGreaterThanOrEqual(4);

    const builtPractice = gramBuilder.buildHtml({
      bank: gramBank,
      loader,
      unitId: 'gram_s2_z1_clause_foundations',
      mode: 'practice',
    });
    assertNoSharedObjectRefs(builtPractice.lesson);
    const parsedPractice = verifyCore.readParts(builtPractice.html);
    expect(parsedPractice.ok).toBe(true);

    const dom = new JSDOM('<!doctype html><html><body></body></html>');
    const spotBlock = parsedPractice.lesson.blocks.find((b) => b.activity === 'gram_spot') || parsedPractice.lesson.blocks.find((b) => b.activity === 'gram_choice');
    const ctxP = makeMockCtx(dom);
    gramBuilder.ADAPTERS[spotBlock.activity].render(spotBlock.items[0], ctxP);
    const refBtn = ctxP.root.querySelector('[data-gr-ref-toggle]');
    const refDrawer = ctxP.root.querySelector('[data-gr-ref-drawer]');
    expect(refBtn).toBeTruthy();
    expect(refDrawer.hidden).toBe(true);
    refBtn.click();
    expect(refDrawer.hidden).toBe(false);
    expect(ctxP._supports).toContain('grammar_ref');

    // Check mode omits Syntax Reference drawer completely
    const ctxC = makeMockCtx(dom, { check: true });
    gramBuilder.ADAPTERS[spotBlock.activity].render(spotBlock.items[0], ctxC);
    expect(ctxC.root.querySelector('[data-gr-ref-toggle]')).toBeNull();

    const docx = gramBuilder.buildDocxModel({ bank: gramBank, unitId: 'gram_z1_complete' });
    expect(docx.sections.some((s) => /Quick-Reference Syntax Guide/i.test(s.heading))).toBe(true);
  });

  it('carries Active Reading highlights into comp_organizer and includes Teacher Oral Discussion prompts in .docx', () => {
    const lesson = compBuilder.buildLesson({
      bank: compBank,
      morphBank,
      passageId: 'comp_hs_urban_canopy',
      mode: 'practice',
      includeOrganizer: true,
    });
    const orgItem = lesson.blocks.find((b) => b.activity === 'comp_organizer').items[0];
    const dom = new JSDOM('<!doctype html><html><body></body></html>');
    const ctx = makeMockCtx(dom, { sessionCache: { compMarks: { '0:0': 'key' } } });
    compBuilder.ADAPTERS.comp_organizer.render(orgItem, ctx);
    const sent0 = ctx.root.querySelector('[data-cp-sent="0-0"]');
    expect(sent0.classList.contains('is-mark-key')).toBe(true);
    expect(sent0.textContent).toContain('[KEY]');

    const docx = compBuilder.buildDocxModel({ bank: compBank, morphBank, passageId: 'comp_pair_hs_desalination_conservation' });
    expect(docx.sections.some((s) => /Teacher Oral Discussion/i.test(s.heading))).toBe(true);
  });

  it('computes per-strand growth trend sparklines and CER writing/tools portfolio in packets-my-progress.js', () => {
    const sessions = [
      {
        sessionId: 's1', date: '2026-12-01', title: 'Prefixes Week 1', activeS: 480,
        items: [
          { itemId: 'm1', activity: 'morph_peel', word: 'preview', correct: true, firstTry: true, supports: 'rule_card_used:1' },
          { itemId: 'm2', activity: 'morph_context', word: 'contradict', correct: false, firstTry: false, supports: '' },
        ],
      },
      {
        sessionId: 's2', date: '2026-12-08', title: 'Prefixes Week 2', activeS: 540,
        items: [
          { itemId: 'm3', activity: 'morph_peel', word: 'predict', correct: true, firstTry: true, supports: '' },
          { itemId: 'm4', activity: 'morph_context', word: 'contradict', correct: true, firstTry: true, supports: '' },
        ],
      },
      {
        sessionId: 's3', date: '2026-12-12', title: 'Urban Canopy Guided Reading', activeS: 600,
        items: [
          { itemId: 'c1', activity: 'comp_passage_item', word: 'comp_main_idea', correct: true, firstTry: true, supports: 'vocab_glossary:2;active_highlight:3' },
          { itemId: 'c2', activity: 'comp_reflect', word: 'comp_reflect', correct: true, firstTry: true, responses: ['In Paragraph 2, the text states that shade trees lowered heat, which proves urban canopy cools cities.'], supports: 'click_to_cite:1' },
        ],
      },
    ];
    const compacted = sessions.map((s) => myProgress.compactSession(s));
    const sum = myProgress.summarizeSessions(compacted);
    const ws = sum.byStrand.word_study_morphology;
    expect(ws.trend.length).toBe(2);
    expect(ws.trend[0].pct).toBe(50);
    expect(ws.trend[1].pct).toBe(100);
    expect(ws.trendDelta).toBe(50);
    expect(sum.writtenPortfolio.length).toBe(1);
    expect(sum.writtenPortfolio[0].text).toContain('Paragraph 2');
    expect(sum.helpfulTools.some((t) => t.label === 'Word-parts glossary' && t.count === 2)).toBe(true);
    expect(sum.helpfulTools.some((t) => t.label === 'Active reading highlights' && t.count === 3)).toBe(true);
    expect(sum.helpfulTools.some((t) => t.label === 'Click-to-cite quotes' && t.count === 1)).toBe(true);
  });

  it('builds class-wide Grades 6-12 flexible intervention groups, CSV, and huddle brief in packets_results_reader.js', () => {
    const learners = [
      {
        label: 'Avery K.',
        sessions: [
          {
            date: '2026-12-15', title: 'Morphology W1',
            items: [
              { activity: 'morph_context', word: 'reconstruction', correct: false, tries: 2, supports: 'step_down_rescue:1' },
              { activity: 'morph_peel', word: 'infrastructure', correct: false, tries: 2, supports: 'rule_card_used:1' },
            ],
          },
          {
            date: '2026-12-16', title: 'Placement', measure: 'hs_reading_placement',
            items: [
              { activity: 'hs_placement_item', itemId: 'ws_z1_1', word: 'submit', correct: false, tries: 1 },
              { activity: 'hs_placement_item', itemId: 'ws_z1_2', word: 'robot', correct: false, tries: 1 },
            ],
          },
        ],
      },
      {
        label: 'Samira R.',
        sessions: [
          {
            date: '2026-12-17', title: 'Grammar W2',
            items: [
              { activity: 'gram_paragraph_edit', word: 'comma_splice', correct: false, tries: 2, supports: 'grammar_ref:2' },
              { activity: 'gram_clause_tag', word: 'clause_roles', correct: false, tries: 2, supports: '' },
            ],
          },
        ],
      },
      {
        label: 'Devon T.',
        sessions: [
          {
            date: '2026-12-18', title: 'Comprehension W2',
            items: [
              { activity: 'comp_passage_item', word: 'comp_main_idea', correct: true, tries: 1, supports: 'vocab_glossary:1' },
              { activity: 'comp_evidence_click', word: 'comp_evidence', correct: true, tries: 1, supports: '' },
            ],
          },
        ],
      },
    ];
    const grp = reader.groupSecondaryLiteracyReport(learners);
    expect(grp.hasData).toBe(true);
    expect(grp.studentCount).toBe(3);
    const wsGrp = grp.groups.find((g) => g.key === 'ws_reteach');
    const grGrp = grp.groups.find((g) => g.key === 'gr_reteach');
    const catGrp = grp.groups.find((g) => g.key === 'cat_nudge');
    const advGrp = grp.groups.find((g) => g.key === 'advance');
    expect(wsGrp.students).toEqual(['Avery K.']);
    expect(wsGrp.href).toContain('packets-morphology-teach.html#words=');
    expect(grGrp.students).toEqual(['Samira R.']);
    // A historical starter cannot open an alert. One strong strand cannot
    // establish an across-strand recommendation for a learner.
    expect(catGrp).toBeUndefined();
    expect(advGrp).toBeUndefined();
    expect(grp.studentRows.find(r => r.learner === 'Devon T.').nextMove).toBe('Parallel practice');

    const csv = reader.groupSecondaryLiteracyCsv(learners);
    expect(csv).toContain('"Student Code","Word Study","Grammar","Comprehension"');
    expect(csv).toContain('Avery K.');
    expect(csv).toContain('Devon T.');

    const brief = reader.groupSecondaryLiteracyBriefText(grp);
    expect(brief).toContain('Flexible Intervention Huddle Brief');
    expect(brief).toContain('Syntax quick-reference');
  });

  it('requires new work across word study, grammar and comprehension before planning a group extension', () => {
    const activities = ['morph_peel', 'gram_spot', 'comp_passage_item'];
    const group = (label, supports = '', count = 3) => ({ label, sessions: [{
      date: '2026-12-15', items: activities.slice(0, count).flatMap((activity, a) =>
        [1, 2, 3, 4].map(n => ({ itemId: 'id' + a + n, activity, attempted: true, correct: true,
          firstTry: true, tries: 1, supports: n === 1 ? supports : '' })))
    }] });
    const learners = [group('K2'), group('K5', 'hint:1'), group('K7', '', 1)];
    const grp = reader.groupSecondaryLiteracyReport(learners);
    const ext = grp.groups.find(g => g.key === 'advance');
    expect(ext.students).toEqual(['K2']);
    expect(ext.href).toBe('packets-reading-plan.html');
    expect(grp.studentRows.map(row => row.nextMove)).toEqual(['Check new work in all three strands', 'Parallel practice', 'Parallel practice']);
    expect(reader.groupSecondaryLiteracyPrintHtml(grp)).toContain('Check each again on another day');
    expect(reader.groupSecondaryLiteracyCsv(learners)).not.toContain('Advance / Semester');
  });

  it('only suggests a word check for current complete starts, and preserves earlier warnings on paper', async () => {
    const starter = require('../packet_hs_placement_builder.js');
    const rows = starter.buildLesson({ form: 'B' }).blocks[0].items.map(q => ({
      itemId: q.id, activity: 'hs_placement_item', word: q.strand + '_z' + q.zone, tried: true,
      attempts: 1, correct: q.strand !== 'word_study', firstTry: q.strand !== 'word_study'
    }));
    const start = items => ({ sessionId: 'starter', date: '2026-12-18', items });
    const current = start(rows);
    const partial = start(rows.slice(0, -1));
    const help = start(rows.map(q => ({ ...q, supports: 'hint:1' })));
    const grp = reader.groupSecondaryLiteracyReport([current, partial, help].map((s, i) => ({ label: 'R' + i, sessions: [s] })));
    expect(grp.groups.find(g => g.key === 'cat_nudge').students).toEqual(['R0']);
    expect(grp.studentRows[0].nextMove).toBe('Check decoding on new words');
    expect(reader.groupSecondaryLiteracyPrintHtml(grp)).toContain('Listen to unfamiliar real and invented words');
    const old = { kind: 'alloflow-take-home-result', schemaVersion: 3, sessionId: 'prior', learner: 'J7',
      packet: { id: 'oer_ms_t1_w8', version: 'p4e23639f' }, startedLocal: '2026-12-02T11:00:00',
      items: [{ itemId: 's3-nb_q2', activity: 'comp_evidence_click', responses: ['0:2'], done: true, attempts: 1, correct: true }] };
    const earlier = (await reader.read(JSON.stringify(old))).sessions;
    const rep = reader.secondaryLiteracyReport(earlier, 'J7');
    expect(rep.strands).toEqual([]);
    expect(reader.secondaryLiteracyNoteText(rep)).toContain('Earlier evidence key needs review (nb_q2)');
    expect(reader.secondaryLiteracyProfileHtml(rep, 'J7')).toContain('Earlier evidence key needs review (nb_q2)');
    expect(reader.groupSecondaryLiteracyReport([{ label: 'J7', sessions: earlier }]).groups).toEqual([]);
  });

  it('Wave 6: attaches Practice-only Offline Cognate Bridges, 3-Stage Guided Rescue, and Optional Fluency Sprint in Morphology & Comprehension', () => {
    const cg = morphBank.getCognateBridge('contradict');
    expect(cg).toBeTruthy();
    expect(cg.root).toBe('dict');
    expect(cg.es).toContain('contradecir');
    expect(cg.fr).toContain('contredire');

    // Practice Morphology with Fluency Sprint ON + Cognate Bridge + Stage 2 Guided Rescue
    const builtMorph = morphBuilder.buildHtml({
      bank: morphBank,
      loader,
      setId: 'morph_z2_prefixes',
      activities: ['morph_context'],
      mode: 'practice',
      fluencySprint: true,
      includeModel: true,
    });
    assertNoSharedObjectRefs(builtMorph.lesson);
    const parsedM = verifyCore.readParts(builtMorph.html);
    expect(parsedM.ok).toBe(true);

    const dom = new JSDOM('<!doctype html><html><body></body></html>');
    const modelIt = parsedM.lesson.blocks.find((b) => b.activity === 'morph_model').items[0];
    const ctxModel = makeMockCtx(dom);
    morphBuilder.ADAPTERS.morph_model.render(modelIt, ctxModel);
    ctxModel.root.querySelector('[data-morph-model-step1]').click();
    expect(ctxModel.root.querySelector('[data-cognate-bridge]')).toBeTruthy();
    expect(ctxModel._supports).toContain('cognate_bridge');

    const ctxItems = parsedM.lesson.blocks.find((b) => b.activity === 'morph_context').items;
    const sc = {};
    const c1 = makeMockCtx(dom, { sessionCache: sc });
    const h1 = morphBuilder.ADAPTERS.morph_context.render(ctxItems[0], c1);
    expect(c1.root.querySelector('[data-morph-sprint]')).toBeTruthy();
    const w1a = ctxItems[0].choices.findIndex((c) => c.toLowerCase() !== ctxItems[0].target.toLowerCase());
    const w1b = ctxItems[0].choices.findIndex((c, i) => i !== w1a && c.toLowerCase() !== ctxItems[0].target.toLowerCase());
    c1.root.querySelector(`[data-morph-context-choice="${w1a}"]`).click();
    c1.root.querySelector(`[data-morph-context-choice="${w1b}"]`).click();
    h1.stop();

    const c2 = makeMockCtx(dom, { sessionCache: sc });
    const h2 = morphBuilder.ADAPTERS.morph_context.render(ctxItems[1], c2);
    const w2a = ctxItems[1].choices.findIndex((c) => c.toLowerCase() !== ctxItems[1].target.toLowerCase());
    const w2b = ctxItems[1].choices.findIndex((c, i) => i !== w2a && c.toLowerCase() !== ctxItems[1].target.toLowerCase());
    c2.root.querySelector(`[data-morph-context-choice="${w2a}"]`).click();
    c2.root.querySelector(`[data-morph-context-choice="${w2b}"]`).click();
    c2.root.querySelector('[data-morph-rescue-peel]').click();
    const help = ctxItems[1].rescueAnchor.guidedCheck;
    expect(ctxItems[1].rescueAnchor.word).toBe(ctxItems[1].word);
    const guidedOpt = c2.root.querySelector(`[data-morph-rescue-opt="${help.answerIndex}"]`);
    expect(guidedOpt.lastElementChild.textContent).toBe(morphBank.getWord(ctxItems[1].word).meaning);
    c2.root.querySelector(`[data-morph-rescue-opt="${1 - help.answerIndex}"]`).click();
    expect(c2._supports).not.toContain('guided_rescue_pass');
    expect(guidedOpt).toBeTruthy();
    guidedOpt.click();
    expect(c2._supports).toContain('guided_rescue_pass');
    h2.stop();

    // Check mode omits Cognate Bridge & Fluency Sprint completely
    const checkM = morphBuilder.buildLesson({
      bank: morphBank,
      setId: 'morph_z2_prefixes',
      activities: ['morph_context'],
      mode: 'probe',
      fluencySprint: true,
    });
    expect(checkM.blocks[0].items[0].cognateBridge).toBeUndefined();
    expect(checkM.blocks[0].items[0].fluencySprint).toBeUndefined();

    // Comprehension: CER Revision Coach + Mentor Example + Stage 2 Guided Rescue
    const compLesson = compBuilder.buildLesson({
      bank: compBank,
      morphBank,
      passageId: 'comp_hs_urban_canopy',
      mode: 'practice',
      includeReflect: true,
    });
    assertNoSharedObjectRefs(compLesson);
    const refIt = compLesson.blocks.find((b) => b.activity === 'comp_reflect').items[0];
    const ctxRef = makeMockCtx(dom);
    compBuilder.ADAPTERS.comp_reflect.render(refIt, ctxRef);
    const mentorBtn = ctxRef.root.querySelector('[data-cp-mentor-toggle]');
    expect(mentorBtn.disabled).toBe(true);
    // Click citation only -> Coach specifically reminds student to add reasoning
    ctxRef.root.querySelector('[data-cp-cite-sent="0:0"]').click();
    expect(ctxRef.root.querySelector('[data-cp-cer-coach]').textContent).toMatch(/own answer.*how that detail supports/i);
    // >= 8 words unlocks mentor comparison
    expect(mentorBtn.disabled).toBe(false);
    mentorBtn.click();
    expect(ctxRef.root.querySelector('[data-cp-mentor-card]').hidden).toBe(false);
    expect(ctxRef._supports).toContain('mentor_example');

    // Comprehension 2-miss rescue shows Stage 2 Guided Check
    const mcItems = compLesson.blocks.filter((b) => b.activity === 'comp_passage_item').map((b) => b.items[0]);
    const compSc = { compMissStreak: 1 };
    const ctxMc = makeMockCtx(dom, { sessionCache: compSc });
    compBuilder.ADAPTERS.comp_passage_item.render(mcItems[0], ctxMc);
    const wrongChoiceBtn = [...ctxMc.root.querySelectorAll('[data-comp-choice]')].find((b) => b.lastElementChild.textContent.trim() !== mcItems[0].target);
    wrongChoiceBtn.click();
    const opts = [...ctxMc.root.querySelectorAll('[data-comp-rescue-opt]')];
    const compRescueOpt = opts.find(btn => btn.lastElementChild.textContent.endsWith('Paragraph ' + (mcItems[0].evidenceParagraph + 1)));
    opts.find(btn => btn !== compRescueOpt).click();
    expect(ctxMc._supports).not.toContain('guided_rescue_pass');
    expect(compRescueOpt).toBeTruthy();
    compRescueOpt.click();
    expect(ctxMc._supports).toContain('guided_rescue_pass');
    dom.window.close();
  });

  it('Wave 5: tracks My Words to Own (including masteredLater) and ships Secondary Reading Workspace ribbons with zero grade numbers on student pages', () => {
    const s1 = myProgress.compactSession({
      sessionId: 'wto-1', date: '2026-12-01', title: 'Prefixes W1', activeS: 360,
      items: [
        { itemId: 'm1', activity: 'morph_context', word: 'contradict', correct: false, firstTry: false, supports: 'cognate_bridge:1;guided_rescue_pass:1' },
        { itemId: 'm2', activity: 'morph_context', word: 'infrastructure', correct: false, firstTry: false, supports: '' },
      ],
    });
    const s2 = myProgress.compactSession({
      sessionId: 'wto-2', date: '2026-12-10', title: 'Prefixes W2', activeS: 420,
      items: [
        { itemId: 'm3', activity: 'morph_context', word: 'contradict', correct: true, firstTry: true, supports: '' },
      ],
    });
    const sum = myProgress.summarizeSessions([s1, s2]);
    expect(sum.wordsToOwn.length).toBe(2);
    expect(sum.wordsToOwn[0].word).toBe('infrastructure');
    expect(sum.wordsToOwn[0].masteredLater).toBe(false);
    expect(sum.wordsToOwn[1].word).toBe('contradict');
    expect(sum.wordsToOwn[1].masteredLater).toBe(true);
    expect(sum.helpfulTools.some((t) => t.label === 'Cognate bridges')).toBe(true);
    expect(sum.helpfulTools.some((t) => t.label === 'Guided practice checks')).toBe(true);

    ['packets-morphology.html', 'packets-grammar.html', 'packets-comprehension.html', 'packets-my-progress.html'].forEach((page) => {
      const html = readFileSync(page, 'utf8');
      expect(html).toContain('class="sec-ribbon no-print"');
    });
    expect(readFileSync('packets-comprehension.html', 'utf8')).toContain('id="btn-tier1-bundle"');
  });

  it('Wave 7: classifies all 6 Syllable Types, updates Grammar Live Paragraph Repair & 4 Clause Questions, spotlights Comprehension Signal Words, and renders zero-script 1-Page Literacy Profile HTML', () => {
    // 1. All 6 Syllable Types classifier
    expect(morphBank.classifySyllableType('sub').code).toBe('CL');
    expect(morphBank.classifySyllableType('pre').code).toBe('OP');
    expect(morphBank.classifySyllableType('vene').code).toBe('VCe');
    expect(morphBank.classifySyllableType('lead').code).toBe('VT');
    expect(morphBank.classifySyllableType('form').code).toBe('VR');
    expect(morphBank.classifySyllableType('ble').code).toBe('C-le');

    const mLesson = morphBuilder.buildLesson({ bank: morphBank, setId: 'morph_z2_prefixes', activities: ['morph_peel', 'morph_context'], mode: 'practice', includeModel: true });
    assertNoSharedObjectRefs(mLesson);
    const dom = new JSDOM('<!doctype html><html><body></body></html>');
    const cMod = makeMockCtx(dom);
    morphBuilder.ADAPTERS.morph_model.render(mLesson.blocks[0].items[0], cMod);
    cMod.root.querySelector('[data-morph-model-step1]').click();
    expect(cMod.root.querySelector('[data-syllable-types]')).toBeTruthy();

    // Transfer reset banner & rescue_transfer_pass
    const ctxBlk = mLesson.blocks.find((b) => b.activity === 'morph_context');
    const scT = { morphTransferPending: true };
    const cTr = makeMockCtx(dom, { sessionCache: scT });
    const trH = morphBuilder.ADAPTERS.morph_context.render(ctxBlk.items[0], cTr);
    expect(cTr.root.querySelector('[data-transfer-check-badge]')).toBeTruthy();
    const rightIdx = ctxBlk.items[0].choices.findIndex((c) => c.toLowerCase() === ctxBlk.items[0].target.toLowerCase());
    cTr.root.querySelector(`[data-morph-context-choice="${rightIdx}"]`).click();
    expect(cTr._supports).toContain('rescue_transfer_pass');
    expect(scT.morphTransferPending).toBe(false);
    trH.stop();

    const mDocx = morphBuilder.buildDocxModel({ bank: morphBank, setId: 'morph_z2_prefixes' });
    expect(mDocx.sections.some((s) => /Six Syllable Types/i.test(s.heading))).toBe(true);

    // 2. Grammar Live Paragraph Repair Preview + 4 Clause Diagnostic Questions
    const gLesson = gramBuilder.buildLesson({ bank: gramBank, unitId: 'gram_s2_z1_clause_foundations', formats: ['gram_paragraph_edit', 'gram_clause_tag'], itemCount: 4, includeModel: false, mode: 'practice' });
    const peBlk = gLesson.blocks.find((b) => b.activity === 'gram_paragraph_edit');
    const ctBlk = gLesson.blocks.find((b) => b.activity === 'gram_clause_tag');
    const cPe = makeMockCtx(dom);
    gramBuilder.ADAPTERS.gram_paragraph_edit.render(peBlk.items[0], cPe);
    expect(cPe.root.querySelector('[data-gram-para-preview]').hidden).toBe(true);
    cPe.root.querySelector('[data-pe-seg="0"]').click();
    cPe.root.querySelector('[data-pe-choice="0-0"]').click();
    expect(cPe.root.querySelector('[data-gram-para-preview]').hidden).toBe(false);
    expect(cPe.root.querySelector('[data-live-fixed-seg="0"]')).toBeTruthy();

    const cCt = makeMockCtx(dom);
    gramBuilder.ADAPTERS.gram_clause_tag.render(ctBlk.items[0], cCt);
    const helperBtn = cCt.root.querySelector('[data-gram-clause-helper-btn]');
    expect(helperBtn).toBeTruthy();
    helperBtn.click();
    expect(cCt.root.querySelector('[data-gram-clause-helper]').hidden).toBe(false);
    expect(cCt._supports).toContain('clause_helper');

    // Check mode omits both Grammar Live Preview & 4 Clause Questions
    const cCtChk = makeMockCtx(dom, { check: true });
    gramBuilder.ADAPTERS.gram_clause_tag.render(ctBlk.items[0], cCtChk);
    expect(cCtChk.root.querySelector('[data-gram-clause-helper-btn]')).toBeNull();

    // 3. Comprehension Signal-Word Spotlight (Practice-only)
    const cpLesson = compBuilder.buildLesson({ bank: compBank, morphBank, passageId: 'comp_hs_urban_canopy', mode: 'practice', includeModel: false });
    const mcIt = cpLesson.blocks.find((b) => b.activity === 'comp_passage_item').items[0];
    const cCp = makeMockCtx(dom);
    compBuilder.ADAPTERS.comp_passage_item.render(mcIt, cCp);
    const sigBtn = cCp.root.querySelector('[data-cp-signal-toggle]');
    expect(sigBtn).toBeTruthy();
    sigBtn.click();
    expect(cCp.root.querySelector('.cp-show-signals')).toBeTruthy();
    expect(cCp.root.querySelector('[data-cp-signal-legend]').hidden).toBe(false);
    expect(cCp._supports).toContain('signal_words');

    const cCpChk = makeMockCtx(dom, { check: true });
    compBuilder.ADAPTERS.comp_passage_item.render(mcIt, cCpChk);
    expect(cCpChk.root.querySelector('[data-cp-signal-toggle]')).toBeNull();

    // 4. Zero-script 1-Page Printable Literacy Profile (.html)
    const rep = reader.secondaryLiteracyReport([
      {
        date: '2026-12-18', title: 'Urban Canopy',
        items: [
          { activity: 'comp_passage_item', word: 'comp_main_idea', correct: true, tries: 1, supports: 'signal_words:1;vocab_glossary:2' },
          { activity: 'comp_reflect', word: 'comp_reflect', correct: true, tries: 1, answer: 'In Paragraph 2, shade trees reduced heat, proving canopy cools cities.' },
        ],
      },
    ], 'Jordan M.');
    const profHtml = reader.secondaryLiteracyProfileHtml(rep, 'Jordan M.');
    expect(profHtml).toContain("connect-src 'none'");
    expect(profHtml).not.toMatch(/<script/i);
    expect(profHtml).toContain('Jordan M.');
    expect(profHtml).toContain('Signal-word spotlight');
    expect(profHtml).toContain('Paragraph 2');
    dom.window.close();
  });

  it('Wave 8: ships Practice-only Syllable/Reading/Punctuation Strategy drawers, Bilingual EN/ES Family Profile HTML, and Printable Class Rotation Plan HTML', () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>');

    // 1. Morphology Syllable Strategy Drawer + morph_peel Transfer Reset + Check-mode suppression
    const mLesson = morphBuilder.buildLesson({ bank: morphBank, setId: 'morph_z2_prefixes', activities: ['morph_peel', 'morph_context'], mode: 'practice', includeModel: false });
    const peelIt = mLesson.blocks.find((b) => b.activity === 'morph_peel').items[0];
    const scM = { morphTransferPending: true };
    const cPeel = makeMockCtx(dom, { sessionCache: scM });
    morphBuilder.ADAPTERS.morph_peel.render(peelIt, cPeel);
    expect(cPeel.root.querySelector('[data-transfer-check-badge]')).toBeTruthy();
    const mStratBtn = cPeel.root.querySelector('[data-morph-strategy-toggle]');
    expect(mStratBtn).toBeTruthy();
    mStratBtn.click();
    expect(cPeel.root.querySelector('[data-morph-strategy-drawer]').hidden).toBe(false);
    expect(cPeel._supports).toContain('syllable_strategy');
    // Check mode omits strategy drawer and transfer banner
    const cPeelChk = makeMockCtx(dom, { check: true, sessionCache: { morphTransferPending: true } });
    morphBuilder.ADAPTERS.morph_peel.render(peelIt, cPeelChk);
    expect(cPeelChk.root.querySelector('[data-morph-strategy-toggle]')).toBeNull();
    expect(cPeelChk.root.querySelector('[data-transfer-check-badge]')).toBeNull();

    // 2. Comprehension skill-tailored Strategy Tip drawer + Check-mode suppression
    const cpLesson = compBuilder.buildLesson({ bank: compBank, morphBank, passageId: 'comp_hs_urban_canopy', mode: 'practice', includeModel: false });
    const mcIt = cpLesson.blocks.find((b) => b.activity === 'comp_passage_item').items[0];
    const cCp = makeMockCtx(dom);
    compBuilder.ADAPTERS.comp_passage_item.render(mcIt, cCp);
    const cpStratBtn = cCp.root.querySelector('[data-cp-strategy-toggle]');
    expect(cpStratBtn).toBeTruthy();
    cpStratBtn.click();
    expect(cCp.root.querySelector('[data-cp-strategy-drawer]').hidden).toBe(false);
    expect(cCp._supports).toContain('comp_strategy');
    const cCpChk = makeMockCtx(dom, { check: true });
    compBuilder.ADAPTERS.comp_passage_item.render(mcIt, cCpChk);
    expect(cCpChk.root.querySelector('[data-cp-strategy-toggle]')).toBeNull();

    // 3. Grammar Punctuation Test drawer in gram_paragraph_edit + gram_spot Transfer Reset + Check-mode suppression
    const gLesson = gramBuilder.buildLesson({ bank: gramBank, unitId: 'gram_s2_z1_clause_foundations', formats: ['gram_spot', 'gram_paragraph_edit'], itemCount: 4, includeModel: false, mode: 'practice' });
    const peIt = gLesson.blocks.find((b) => b.activity === 'gram_paragraph_edit').items[0];
    const cPe = makeMockCtx(dom);
    gramBuilder.ADAPTERS.gram_paragraph_edit.render(peIt, cPe);
    const punctBtn = cPe.root.querySelector('[data-gram-punct-test-btn]');
    expect(punctBtn).toBeTruthy();
    punctBtn.click();
    expect(cPe.root.querySelector('[data-gram-punct-test]').hidden).toBe(false);
    expect(cPe._supports).toContain('punct_test');
    const cPeChk = makeMockCtx(dom, { check: true });
    gramBuilder.ADAPTERS.gram_paragraph_edit.render(peIt, cPeChk);
    expect(cPeChk.root.querySelector('[data-gram-punct-test-btn]')).toBeNull();

    const spotIt = gLesson.blocks.find((b) => b.activity === 'gram_spot').items[0];
    const cSpot = makeMockCtx(dom, { sessionCache: { gramTransferPending: true } });
    gramBuilder.ADAPTERS.gram_spot.render(spotIt, cSpot);
    expect(cSpot.root.querySelector('[data-transfer-check-badge]')).toBeTruthy();

    // 4. My Progress compactSession round-trip for new strategy support keys
    const compact = myProgress.compactSession({
      sessionId: 'w8-1', date: '2026-12-22', title: 'Wave 8 Check', activeS: 300,
      items: [{ itemId: 'i1', activity: 'comp_passage_item', word: 'main_idea', correct: true, firstTry: true, supports: 'syllable_strategy:1;comp_strategy:1;punct_test:1' }],
    });
    const sum = myProgress.summarizeSessions([compact]);
    expect(sum.helpfulTools.some((t) => t.label === 'Reading strategy tips')).toBe(true);
    expect(sum.helpfulTools.some((t) => t.label === 'Syllable division strategy')).toBe(true);
    expect(sum.helpfulTools.some((t) => t.label === 'Punctuation & boundary test')).toBe(true);

    // 5. Bilingual EN/ES 1-Page Literacy Profile HTML & Printable Class Grouping Rotation Plan HTML
    const rep = reader.secondaryLiteracyReport([
      {
        date: '2026-12-22', title: 'Urban Canopy',
        items: [
          { activity: 'morph_context', word: 'reconstruction', correct: false, tries: 2, supports: 'syllable_strategy:1' },
          { activity: 'comp_passage_item', word: 'comp_main_idea', correct: true, tries: 1, supports: 'comp_strategy:1' },
        ],
      },
    ], 'Elena V.');
    const esHtml = reader.secondaryLiteracyProfileHtml(rep, 'Elena V.', { lang: 'es' });
    expect(esHtml).toContain("connect-src 'none'");
    expect(esHtml).not.toMatch(/<script/i);
    expect(esHtml).toContain('Perfil de Lectura');
    expect(esHtml).toContain('Sugerencia para la Familia');
    expect(esHtml).toContain('Estudio de Palabras y Morfología');

    const grpHtml = reader.groupSecondaryLiteracyPrintHtml([
      { label: 'Elena V.', sessions: [{ date: '2026-12-22', title: 'Morph', items: [{ activity: 'morph_context', word: 'reconstruction', correct: false, tries: 2, supports: 'syllable_strategy:1' }] }] },
      { label: 'Devon T.', sessions: [{ date: '2026-12-22', title: 'Comp', items: [{ activity: 'comp_passage_item', word: 'comp_main_idea', correct: true, tries: 1, supports: 'comp_strategy:1' }] }] },
    ]);
    expect(grpHtml).toContain("connect-src 'none'");
    expect(grpHtml).not.toMatch(/<script/i);
    expect(grpHtml).toContain('10-Min Routine:');
    expect(grpHtml).toContain('Elena V.');
    expect(grpHtml).toContain('Devon T.');
    dom.window.close();
  });

  it('Wave 9: ships comp_model Pre-Reading Vocab Warm-Up, Morphology Affix Key, Grammar Connector Map, 6-Language Bilingual Profiles (incl. RTL Arabic), and Transfer Reset parity', () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>');

    // 1. Comprehension comp_model Pre-Reading Vocab Warm-Up (deep-cloned, Practice-only)
    const cpLesson = compBuilder.buildLesson({ bank: compBank, morphBank, passageId: 'comp_hs_urban_canopy', mode: 'practice', includeModel: true });
    assertNoSharedObjectRefs(cpLesson);
    const modIt = cpLesson.blocks[0].items[0];
    expect(Array.isArray(modIt.vocabPreview) && modIt.vocabPreview.length).toBeGreaterThan(0);
    const cMod = makeMockCtx(dom);
    compBuilder.ADAPTERS.comp_model.render(modIt, cMod);
    expect(cMod.root.querySelector('[data-comp-model-vocab]')).toBeTruthy();
    const firstWordPill = cMod.root.querySelector('[data-comp-preview-word]');
    expect(firstWordPill).toBeTruthy();
    firstWordPill.click();
    expect(cMod.root.querySelector('[data-comp-model-vocab-detail]').hidden).toBe(false);
    expect(cMod._supports).toContain('vocab_preview');

    // 2. Morphology Affix Key on morph_meaning & morph_build + Transfer Reset + Check-mode suppression
    const mLesson = morphBuilder.buildLesson({ bank: morphBank, setId: 'morph_z2_prefixes', activities: ['morph_meaning', 'morph_build'], mode: 'practice', includeModel: false });
    const meanIt = mLesson.blocks.find((b) => b.activity === 'morph_meaning').items[0];
    const buildIt = mLesson.blocks.find((b) => b.activity === 'morph_build').items[0];
    const cMean = makeMockCtx(dom, { sessionCache: { morphTransferPending: true } });
    morphBuilder.ADAPTERS.morph_meaning.render(meanIt, cMean);
    expect(cMean.root.querySelector('[data-transfer-check-badge]')).toBeTruthy();
    cMean.root.querySelector('[data-morph-affix-key-btn]').click();
    expect(cMean.root.querySelector('[data-morph-affix-key-drawer]').hidden).toBe(false);
    expect(cMean._supports).toContain('affix_key');

    const cBuild = makeMockCtx(dom, { sessionCache: { morphTransferPending: true } });
    morphBuilder.ADAPTERS.morph_build.render(buildIt, cBuild);
    expect(cBuild.root.querySelector('[data-transfer-check-badge]')).toBeTruthy();
    cBuild.root.querySelector('[data-morph-affix-key-btn]').click();
    expect(cBuild.root.querySelector('[data-morph-affix-key-drawer]').hidden).toBe(false);

    const cBuildChk = makeMockCtx(dom, { check: true, sessionCache: { morphTransferPending: true } });
    morphBuilder.ADAPTERS.morph_build.render(buildIt, cBuildChk);
    expect(cBuildChk.root.querySelector('[data-morph-affix-key-btn]')).toBeNull();
    expect(cBuildChk.root.querySelector('[data-transfer-check-badge]')).toBeNull();

    // 3. Grammar Connector Meaning Map on gram_clause_build + gram_paragraph_edit Transfer Reset
    const gLesson = gramBuilder.buildLesson({ bank: gramBank, unitId: 'gram_z2_subordination', formats: ['gram_clause_build'], itemCount: 2, includeModel: false, mode: 'practice' });
    const clIt = gLesson.blocks.find((b) => b.activity === 'gram_clause_build').items[0];
    const cCl = makeMockCtx(dom);
    gramBuilder.ADAPTERS.gram_clause_build.render(clIt, cCl);
    cCl.root.querySelector('[data-gram-conn-guide-btn]').click();
    expect(cCl.root.querySelector('[data-gram-conn-guide]').hidden).toBe(false);
    expect(cCl._supports).toContain('connector_guide');

    const cClChk = makeMockCtx(dom, { check: true });
    gramBuilder.ADAPTERS.gram_clause_build.render(clIt, cClChk);
    expect(cClChk.root.querySelector('[data-gram-conn-guide-btn]')).toBeNull();

    // 4. All 6 Bilingual Family Profile Languages (including RTL Arabic)
    const rep = reader.secondaryLiteracyReport([
      {
        date: '2026-12-22', title: 'Urban Canopy',
        items: [{ activity: 'comp_passage_item', word: 'comp_main_idea', correct: true, tries: 1, supports: 'vocab_preview:2;affix_key:1;connector_guide:1' }],
      },
    ], 'Tariq H.');
    ['es', 'fr', 'zh', 'ar', 'vi', 'pt'].forEach((code) => {
      const h = reader.secondaryLiteracyProfileHtml(rep, 'Tariq H.', { lang: code });
      expect(h).toContain("connect-src 'none'");
      expect(h).not.toMatch(/<script/i);
      expect(h).toContain('EN/' + code.toUpperCase());
    });
    const arHtml = reader.secondaryLiteracyProfileHtml(rep, 'Tariq H.', { lang: 'ar' });
    expect(arHtml).toContain('dir="rtl"');
    expect(arHtml).toContain('Pre-reading vocab warm-up');
    expect(arHtml).toContain('Affix quick key');
    expect(arHtml).toContain('Connector meaning map');
    dom.window.close();
  });

  it('Wave 10: ships Practice-only Revision Check, Evidence Filter & Organizer Tip drawers, Student 1-Page Study Plan HTML, Tier 1 Sample Excerpt, and Sentence Studio focus handoff', () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>');

    // 1. Grammar 3-Point Revision Check on gram_choice (Practice-only)
    const gLesson = gramBuilder.buildLesson({ bank: gramBank, unitId: 'gram_z3_parallelism', formats: ['gram_choice'], itemCount: 2, includeModel: false, mode: 'practice' });
    const chIt = gLesson.blocks.find((b) => b.activity === 'gram_choice').items[0];
    const cCh = makeMockCtx(dom);
    gramBuilder.ADAPTERS.gram_choice.render(chIt, cCh);
    cCh.root.querySelector('[data-gram-rev-check-btn]').click();
    expect(cCh.root.querySelector('[data-gram-rev-check]').hidden).toBe(false);
    expect(cCh._supports).toContain('revision_check');
    const cChChk = makeMockCtx(dom, { check: true });
    gramBuilder.ADAPTERS.gram_choice.render(chIt, cChChk);
    expect(cChChk.root.querySelector('[data-gram-rev-check-btn]')).toBeNull();

    // 2. Comprehension Evidence Filter (comp_evidence_click) & Organizer Tip (comp_organizer) + Check-mode suppression
    const cpLesson = compBuilder.buildLesson({ bank: compBank, morphBank, passageId: 'comp_hs_urban_canopy', mode: 'practice', includeModel: false, includeOrganizer: true });
    const evIt = cpLesson.blocks.find((b) => b.activity === 'comp_evidence_click').items[0];
    const orgIt = cpLesson.blocks.find((b) => b.activity === 'comp_organizer').items[0];
    const cEv = makeMockCtx(dom);
    compBuilder.ADAPTERS.comp_evidence_click.render(evIt, cEv);
    cEv.root.querySelector('[data-cp-ev-tip-btn]').click();
    expect(cEv.root.querySelector('[data-cp-ev-tip]').hidden).toBe(false);
    expect(cEv._supports).toContain('evidence_filter');
    const cEvChk = makeMockCtx(dom, { check: true });
    compBuilder.ADAPTERS.comp_evidence_click.render(evIt, cEvChk);
    expect(cEvChk.root.querySelector('[data-cp-ev-tip-btn]')).toBeNull();

    const cOrg = makeMockCtx(dom);
    compBuilder.ADAPTERS.comp_organizer.render(orgIt, cOrg);
    cOrg.root.querySelector('[data-cp-org-tip-btn]').click();
    expect(cOrg.root.querySelector('[data-cp-org-tip]').hidden).toBe(false);
    expect(cOrg._supports).toContain('organizer_tip');
    const cOrgChk = makeMockCtx(dom, { check: true });
    compBuilder.ADAPTERS.comp_organizer.render(orgIt, cOrgChk);
    expect(cOrgChk.root.querySelector('[data-cp-org-tip-btn]')).toBeNull();

    // 3. Student 1-Page Reading Study Plan (.html) — zero script, connect-src 'none', zero grade numbers
    const s1 = myProgress.compactSession({
      sessionId: 'sp-1', date: '2026-12-22', title: 'Prefixes W1', activeS: 600,
      items: [
        { itemId: 'm1', activity: 'morph_context', word: 'reconstruction', correct: false, firstTry: false, supports: 'evidence_filter:1;organizer_tip:1;revision_check:1' },
      ],
    });
    const sum = myProgress.summarizeSessions([s1]);
    const planHtml = myProgress.buildStudyPlanHtml(sum, { studentName: 'Maya R.', focusLine: 'Word Study (Week 2): spend 10 min.' });
    expect(planHtml).toContain("connect-src 'none'");
    expect(planHtml).not.toMatch(/<script/i);
    expect(planHtml).not.toMatch(/\b(?:grade|gr\.?)\s*\d/i);
    expect(planHtml).toContain('My Reading Study Plan');
    expect(planHtml).toContain('reconstruction');
    expect(planHtml).toContain('Evidence filter check');
    expect(planHtml).toContain('Graphic organizer tip');
    expect(planHtml).toContain('3-point revision check');

    // 4. Sentence Studio handoff hash in groupSecondaryLiteracyReport & Sample Biology button in packets-comprehension.html
    const grp = reader.groupSecondaryLiteracyReport([
      { label: 'Samira R.', sessions: [{ date: '2026-12-22', title: 'Gram', items: [{ activity: 'gram_spot', word: 'comma_splice', correct: false, tries: 2, supports: 'revision_check:1' }] }] },
    ]);
    const grGroup = grp.groups.find((g) => g.key === 'gr_reteach');
    expect(grGroup.href).toContain('packets-sentence-teach.html#learners=Samira%20R.');
    expect(grGroup.href).toContain('focus=comma%20splice');
    expect(readFileSync('packets-comprehension.html', 'utf8')).toContain('id="btn-sample-tier1"');
    dom.window.close();
  });

  it('Wave 11: completes 15/15 strategy drawer & transfer parity (morph_syllable_sort & gram_sort), 1-click maker samples, and closed-loop Morphology Studio roster+words handoff', () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>');

    // 1. morph_syllable_sort 6 Syllable Types Key + Transfer Reset + Check-mode suppression
    const mLesson = morphBuilder.buildLesson({ bank: morphBank, setId: 'morph_z2_prefixes', activities: ['morph_syllable_sort'], mode: 'practice', includeModel: false });
    const sortIt = mLesson.blocks.find((b) => b.activity === 'morph_syllable_sort').items[0];
    const cMS = makeMockCtx(dom, { sessionCache: { morphTransferPending: true } });
    morphBuilder.ADAPTERS.morph_syllable_sort.render(sortIt, cMS);
    expect(cMS.root.querySelector('[data-transfer-check-badge]')).toBeTruthy();
    cMS.root.querySelector('[data-morph-sort-key-btn]').click();
    expect(cMS.root.querySelector('[data-morph-sort-key-drawer]').hidden).toBe(false);
    expect(cMS._supports).toContain('syllable_strategy');
    const cMSChk = makeMockCtx(dom, { check: true, sessionCache: { morphTransferPending: true } });
    morphBuilder.ADAPTERS.morph_syllable_sort.render(sortIt, cMSChk);
    expect(cMSChk.root.querySelector('[data-morph-sort-key-btn]')).toBeNull();
    expect(cMSChk.root.querySelector('[data-transfer-check-badge]')).toBeNull();

    // 2. gram_sort Structure Key + Transfer Reset + Check-mode suppression
    const gLesson = gramBuilder.buildLesson({ bank: gramBank, unitId: gramBank.UNITS[0].id, formats: ['gram_sort'], itemCount: 2, includeModel: false, mode: 'practice' });
    const gSortIt = gLesson.blocks.find((b) => b.activity === 'gram_sort').items[0];
    const cGS = makeMockCtx(dom, { sessionCache: { gramTransferPending: true } });
    gramBuilder.ADAPTERS.gram_sort.render(gSortIt, cGS);
    expect(cGS.root.querySelector('[data-transfer-check-badge]')).toBeTruthy();
    cGS.root.querySelector('[data-gr-ref-toggle]').click();
    expect(cGS.root.querySelector('[data-gr-ref-drawer]').hidden).toBe(false);
    expect(cGS._supports).toContain('grammar_ref');
    const cGSChk = makeMockCtx(dom, { check: true, sessionCache: { gramTransferPending: true } });
    gramBuilder.ADAPTERS.gram_sort.render(gSortIt, cGSChk);
    expect(cGSChk.root.querySelector('[data-gr-ref-toggle]')).toBeNull();
    expect(cGSChk.root.querySelector('[data-transfer-check-badge]')).toBeNull();

    // 3. 1-click sample buttons across Grammar & Morphology makers + closed-loop ws_reteach roster+words handoff
    expect(readFileSync('packets-grammar.html', 'utf8')).toContain('id="btn-sample-gram"');
    expect(readFileSync('packets-morphology.html', 'utf8')).toContain('id="btn-sample-morph"');
    const grp = reader.groupSecondaryLiteracyReport([
      { label: 'Avery K.', sessions: [{ date: '2026-12-22', title: 'Morph', items: [{ activity: 'morph_context', word: 'reconstruction', correct: false, tries: 2, supports: 'syllable_strategy:1' }] }] },
    ]);
    const wsGroup = grp.groups.find((g) => g.key === 'ws_reteach');
    expect(wsGroup.href).toContain('packets-morphology-teach.html#words=reconstruction');
    expect(wsGroup.href).toContain('learners=Avery%20K.');
    dom.window.close();
  });

  it('Wave 12: bridges Active Reading marks to CER Quick-Cite shelf, renders calm Practice-only win streaks, and upgrades Placement Summary with bars and Copy Track Summary', () => {
    const hsPlacement = require('../packet_hs_placement_builder.js');
    const dom = new JSDOM('<!doctype html><html><body></body></html>');

    // 1. Active Reading -> CER Highlighted Evidence Quick-Cite shelf
    const cpLesson = compBuilder.buildLesson({ bank: compBank, morphBank, passageId: 'comp_hs_urban_canopy', mode: 'practice', includeReflect: true, includeModel: false });
    const refIt = cpLesson.blocks.find((b) => b.activity === 'comp_reflect').items[0];
    const cRef = makeMockCtx(dom, { sessionCache: { compMarks: { '0:0': 'key', '1:0': 'ev' } } });
    compBuilder.ADAPTERS.comp_reflect.render(refIt, cRef);
    expect(cRef.root.querySelector('[data-cp-saved-marks]')).toBeTruthy();
    const quickCiteBtn = cRef.root.querySelector('[data-cp-quick-cite="0:0"]');
    expect(quickCiteBtn).toBeTruthy();
    quickCiteBtn.click();
    expect(cRef.root.querySelector('textarea').value).toContain('In Paragraph 1, the text states');
    expect(cRef._supports).toContain('click_to_cite');

    // 2. Calm Win-Streak badges in Practice mode only (omitted in Check mode) across all 3 strands
    const mcIt = cpLesson.blocks.find((b) => b.activity === 'comp_passage_item').items[0];
    const cCpWin = makeMockCtx(dom, { sessionCache: { compWinStreak: 3 } });
    compBuilder.ADAPTERS.comp_passage_item.render(mcIt, cCpWin);
    expect(cCpWin.root.querySelector('[data-win-streak-badge="3"]').textContent).toContain('3 in a row');
    const cCpChk = makeMockCtx(dom, { check: true, sessionCache: { compWinStreak: 3 } });
    compBuilder.ADAPTERS.comp_passage_item.render(mcIt, cCpChk);
    expect(cCpChk.root.querySelector('[data-win-streak-badge]')).toBeNull();

    const mLesson = morphBuilder.buildLesson({ bank: morphBank, setId: 'morph_z2_prefixes', activities: ['morph_context'], mode: 'practice', includeModel: false });
    const cMWin = makeMockCtx(dom, { sessionCache: { morphWinStreak: 4 } });
    const hMWin = morphBuilder.ADAPTERS.morph_context.render(mLesson.blocks[0].items[0], cMWin);
    expect(cMWin.root.querySelector('[data-win-streak-badge="4"]')).toBeTruthy();
    hMWin.stop();

    const gLesson = gramBuilder.buildLesson({ bank: gramBank, unitId: gramBank.UNITS[0].id, formats: ['gram_spot'], itemCount: 2, includeModel: false, mode: 'practice' });
    const cGWin = makeMockCtx(dom, { sessionCache: { gramWinStreak: 2 } });
    gramBuilder.ADAPTERS.gram_spot.render(gLesson.blocks[0].items[0], cGWin);
    expect(cGWin.root.querySelector('[data-win-streak-badge="2"]')).toBeTruthy();

    // 3. Upgraded 3-Strand Placement Summary Card (visual progressbars, Next Steps box, Copy Track Summary)
    const plSc = {
      hsPlacementResults: [
        { strand: 'word_study', zone: 1, correct: true }, { strand: 'word_study', zone: 1, correct: false }, { strand: 'word_study', zone: 1, correct: false },
        { strand: 'grammar', zone: 1, correct: true }, { strand: 'grammar', zone: 2, correct: true }, { strand: 'grammar', zone: 3, correct: true },
        { strand: 'comprehension', zone: 1, correct: true }, { strand: 'comprehension', zone: 2, correct: true },
      ],
    };
    const cPl = makeMockCtx(dom, { sessionCache: plSc });
    hsPlacement.ADAPTERS.hs_placement_summary.render({ id: 'pl-summary', word: 'hs_reading_placement' }, cPl);
    expect(cPl.root.querySelectorAll('[role="progressbar"]').length).toBe(3);
    expect(cPl.root.querySelector('[data-placement-next-steps="1"]')).toBeTruthy();
    const copyPlBtn = cPl.root.querySelector('[data-placement-copy="1"]');
    expect(copyPlBtn).toBeTruthy();
    copyPlBtn.click();
    expect(cPl.root.querySelector('.hp-copy-status').textContent).toContain('Word Study');
    dom.window.close();
  });

  it('Wave 13: computes multi-session longitudinal growth trends & SVG sparklines, Grammar Ear Test, Morphology Audio Blending + Seam Hint, and Printable My Words Flashcards', () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>');

    // 1. Multi-session longitudinal growth delta + IEP note trend + printable inline SVG sparkline
    const rep = reader.secondaryLiteracyReport([
      {
        date: '2026-12-01', start: 1000, title: 'Word Study W1',
        items: [
          { activity: 'morph_context', word: 'contradict', correct: false, tries: 2, supports: 'blend_audio:1' },
          { activity: 'morph_context', word: 'predict', correct: true, tries: 1, supports: '' },
        ],
      },
      {
        date: '2026-12-15', start: 2000, title: 'Word Study W3',
        items: [
          { activity: 'morph_context', word: 'contradict', correct: true, tries: 1, supports: '' },
          { activity: 'morph_context', word: 'reconstruction', correct: true, tries: 1, supports: '' },
        ],
      },
    ], 'Jordan M.');
    const ws = rep.strands.find((s) => s.strand === 'word_study_morphology');
    expect(ws.sessionSeries.length).toBe(2);
    expect(ws.firstPct).toBe(50);
    expect(ws.latestPct).toBe(100);
    expect(ws.deltaPts).toBe(50);
    expect(ws.trendLabel).toContain('+50 pts');
    const note = reader.secondaryLiteracyNoteText(rep, 'Jordan M.');
    expect(note).toContain('Growth trend across 2 sessions: +50 pts');
    const profHtml = reader.secondaryLiteracyProfileHtml(rep, 'Jordan M.');
    expect(profHtml).toContain('<svg class="spark"');
    expect(profHtml).toContain('+50 pts');
    expect(profHtml).toContain("connect-src 'none'");
    expect(profHtml).not.toMatch(/<script/i);

    // 2. Grammar gram_clause_build Practice-only Ear Test (omitted in Check mode)
    const gLesson = gramBuilder.buildLesson({ bank: gramBank, unitId: gramBank.UNITS[1].id, formats: ['gram_clause_build'], itemCount: 2, includeModel: false, mode: 'practice' });
    const gClIt = gLesson.blocks.find((b) => b.activity === 'gram_clause_build').items[0];
    const cEar = makeMockCtx(dom);
    gramBuilder.ADAPTERS.gram_clause_build.render(gClIt, cEar);
    const earBtn = cEar.root.querySelector('[data-gram-ear-test-btn]');
    expect(earBtn).toBeTruthy();
    earBtn.click();
    expect(cEar.root.querySelector('[data-gram-ear-test-drawer]').hidden).toBe(false);
    expect(cEar.root.querySelectorAll('[data-gram-ear-hear]').length).toBeGreaterThanOrEqual(2);
    expect(cEar._supports).toContain('ear_test');
    const cEarChk = makeMockCtx(dom, { check: true });
    gramBuilder.ADAPTERS.gram_clause_build.render(gClIt, cEarChk);
    expect(cEarChk.root.querySelector('[data-gram-ear-test-btn]')).toBeNull();

    // 3. Morphology morph_build Practice-only Hear Parts -> Word + Seam Hint (omitted in Check mode)
    const mLesson = morphBuilder.buildLesson({ bank: morphBank, setId: 'morph_z2_prefixes', activities: ['morph_build'], mode: 'practice', includeModel: false });
    const mbIt = mLesson.blocks.find((b) => b.activity === 'morph_build').items[0];
    const cMb = makeMockCtx(dom);
    morphBuilder.ADAPTERS.morph_build.render(mbIt, cMb);
    const blendBtn = cMb.root.querySelector('[data-morph-blend-audio]');
    expect(blendBtn).toBeTruthy();
    expect(blendBtn.disabled).toBe(true);
    const tileBtns = cMb.root.querySelectorAll('[data-morph-tile]');
    tileBtns[0].click();
    tileBtns[1].click();
    expect(blendBtn.disabled).toBe(false);
    blendBtn.click();
    expect(cMb._supports).toContain('blend_audio');
    const cMbChk = makeMockCtx(dom, { check: true });
    morphBuilder.ADAPTERS.morph_build.render(mbIt, cMbChk);
    expect(cMbChk.root.querySelector('[data-morph-blend-audio]')).toBeNull();

    // 4. Student Printable Cut-and-Fold My Words to Own Flashcards (.html)
    const s1 = myProgress.compactSession({
      sessionId: 'fc-1', date: '2026-12-12', title: 'Prefixes', activeS: 300,
      items: [{ itemId: 'm1', activity: 'morph_context', word: 'infrastructure', correct: false, firstTry: false, supports: '' }],
    });
    const sum = myProgress.summarizeSessions([s1]);
    const fcHtml = myProgress.buildMyWordsFlashcardsHtml(sum, { studentName: 'Jordan' });
    expect(fcHtml).toContain("connect-src 'none'");
    expect(fcHtml).not.toMatch(/<script/i);
    expect(fcHtml).not.toMatch(/\b(?:grade|gr\.?)\s*\d/i);
    expect(fcHtml).toContain('infrastructure');
    expect(fcHtml).toContain('Peel the word parts');
    dom.window.close();
  });

  it('Wave 14: tracks class-wide longitudinal growth in Results, coaches Paired-Text Both-Texts-Cited + Copy My CER, previews gram_spot Ear Test, and adds Placement stepper + Goal Picker', () => {
    const hsPlacement = require('../packet_hs_placement_builder.js');
    const dom = new JSDOM('<!doctype html><html><body></body></html>');

    // 1. Class-wide longitudinal growth trend in groupSecondaryLiteracyReport / CSV / Brief / Print HTML
    const grp = reader.groupSecondaryLiteracyReport([
      {
        label: 'Avery K.',
        sessions: [
          { date: '2026-12-01', start: 1000, title: 'WS W1', items: [{ activity: 'morph_context', word: 'contradict', correct: false, tries: 2, supports: '' }] },
          { date: '2026-12-15', start: 2000, title: 'WS W3', items: [{ activity: 'morph_context', word: 'contradict', correct: true, tries: 1, supports: '' }] },
        ],
      },
    ]);
    expect(grp.improvingCount).toBe(1);
    expect(grp.studentRows[0].growthTrend).toContain('Word Study +100 pts');
    expect(grp.summaryLine).toContain('1 showing multi-session growth');
    const grpCsv = reader.groupSecondaryLiteracyCsv([
      {
        label: 'Avery K.',
        sessions: [
          { date: '2026-12-01', start: 1000, title: 'WS W1', items: [{ activity: 'morph_context', word: 'contradict', correct: false, tries: 2, supports: '' }] },
          { date: '2026-12-15', start: 2000, title: 'WS W3', items: [{ activity: 'morph_context', word: 'contradict', correct: true, tries: 1, supports: '' }] },
        ],
      },
    ]);
    expect(grpCsv).toContain('Growth Trend');
    expect(grpCsv).toContain('Word Study +100 pts');
    expect(reader.groupSecondaryLiteracyBriefText(grp)).toContain('Growth momentum: 1 student');
    const grpHtml = reader.groupSecondaryLiteracyPrintHtml(grp);
    expect(grpHtml).toContain('<th scope="col">Growth Trend</th>');
    expect(grpHtml).toContain('Word Study +100 pts');

    // 2. Paired-Text CER Both-Texts-Cited live coach + Copy My CER button
    const pairedPassage = compBank.PASSAGES.find((p) => p.genre === 'paired_synthesis');
    expect(pairedPassage).toBeTruthy();
    const pLesson = compBuilder.buildLesson({ bank: compBank, morphBank, passageId: pairedPassage.id, mode: 'practice', includeReflect: true, includeModel: false });
    const pRefIt = pLesson.blocks.find((b) => b.activity === 'comp_reflect').items[0];
    const cPRef = makeMockCtx(dom);
    compBuilder.ADAPTERS.comp_reflect.render(pRefIt, cPRef);
    const pairedPill = cPRef.root.querySelector('[data-cer-pill="paired"]');
    const copyCerBtn = cPRef.root.querySelector('[data-cp-copy-cer]');
    expect(pairedPill).toBeTruthy();
    expect(copyCerBtn.disabled).toBe(true);
    cPRef.root.querySelector('[data-cp-cite-sent="0:0"]').click();
    expect(copyCerBtn.disabled).toBe(false);
    expect(cPRef.root.querySelector('[data-cp-cer-coach]').textContent).toMatch(/You cited Text A.*Text B/);
    cPRef.root.querySelector(`[data-cp-cite-sent="${pRefIt.textSplitIndex}:0"]`).click();
    expect(pairedPill.classList.contains('is-met')).toBe(true);
    copyCerBtn.click();
    expect(cPRef.root.querySelector('[data-cp-copy-status]').textContent).toContain('Text A');
    const manual = cPRef.root.querySelector('[data-cp-copy-field]');
    expect(manual.readOnly).toBe(true);
    expect(manual.value).toBe(cPRef.root.querySelector('textarea').value);
    expect(manual.selectionEnd - manual.selectionStart).toBe(manual.value.length);

    const textB = pRefIt.textSplitIndex;
    const bKey = textB + ':0';
    const saved = makeMockCtx(dom, { sessionCache: { compMarks: { '0:0': 'key', [bKey]: 'ev' } } });
    compBuilder.ADAPTERS.comp_reflect.render(pRefIt, saved);
    saved.root.querySelector('[data-cp-insert-ev]').click();
    expect(saved.root.querySelector('textarea').value).toContain('In Text B, Paragraph ' + (textB + 1));
    expect(saved._supports).toContain('insert_highlight_quote');

    const many = makeMockCtx(dom, { sessionCache: { compMarks: { '0:0': 'ev', [bKey]: 'ev' } } });
    many.sharedReadingStation = true;
    compBuilder.ADAPTERS.comp_reflect.render(pRefIt, many);
    many.root.querySelector('[data-cp-insert-ev]').click();
    expect(many.root.querySelector('textarea').value).toBe('');
    expect(dom.window.document.activeElement).toBe(many.root.querySelector('[data-cp-cite-sent="0:0"]'));
    many.root.querySelector('[data-cp-cite-sent="0:0"]').click();
    many.root.querySelector('[data-comp-reflect-save]').click();
    expect(many.root.querySelector('[data-cp-copy-notes], [data-cp-copy-cer]')).toBeNull();
    expect(many.root.querySelector('[data-cp-download-notes]')).toBeTruthy();

    // 3. Grammar gram_spot Live Repaired Sentence Ear Test Preview (omitted in Check mode)
    const gLesson = gramBuilder.buildLesson({ bank: gramBank, unitId: gramBank.UNITS[0].id, formats: ['gram_spot'], itemCount: 2, includeModel: false, mode: 'practice' });
    const gsIt = gLesson.blocks.find((b) => b.activity === 'gram_spot').items[0];
    const cGs = makeMockCtx(dom);
    gramBuilder.ADAPTERS.gram_spot.render(gsIt, cGs);
    expect(cGs.root.querySelector('[data-gram-spot-preview]').hidden).toBe(true);
    cGs.root.querySelector('[data-gram-tok="0"]').click();
    cGs.root.querySelector('[data-gram-fix="0"]').click();
    expect(cGs.root.querySelector('[data-gram-spot-preview]').hidden).toBe(false);
    cGs.root.querySelector('[data-gram-spot-ear]').click();
    expect(cGs._supports).toContain('ear_test');
    const cGsChk = makeMockCtx(dom, { check: true });
    gramBuilder.ADAPTERS.gram_spot.render(gsIt, cGsChk);
    expect(cGsChk.root.querySelector('[data-gram-spot-preview]')).toBeNull();

    // 4. Placement 3-Strand Stepper + Student Monthly Reading Focus Goal Picker
    const plLesson = hsPlacement.buildLesson({});
    const cPlItem = makeMockCtx(dom);
    hsPlacement.ADAPTERS.hs_placement_item.render(plLesson.blocks[0].items[0], cPlItem);
    expect(cPlItem.root.querySelector('[data-hp-stepper="1"]')).toBeTruthy();
    expect(cPlItem.root.querySelector('[aria-current="step"]').textContent).toContain('Word Study');
    const cPlSum = makeMockCtx(dom, { sessionCache: { hsPlacementScores: [{ strand: 'word_study', zone: 1, correct: true }] } });
    hsPlacement.ADAPTERS.hs_placement_summary.render(plLesson.blocks[1].items[0], cPlSum);
    expect(cPlSum.root.querySelector('[data-placement-goal-picker="1"]')).toBeTruthy();
    cPlSum.root.querySelector('[data-placement-goal-opt="2"]').click();
    expect(cPlSum.root.querySelector('[data-placement-goal-chosen="1"]').textContent).toContain('Cite stronger text evidence');
    cPlSum.root.querySelector('[data-placement-copy="1"]').click();
    expect(cPlSum.root.querySelector('.hp-copy-status').textContent).toContain('Cite stronger text evidence');
    dom.window.close();
  });

  it('Wave 15: adds Practice-only Cognate Bridge on morph_meaning, Multilingual Cognate & Paired-Text CER DOCX parity, Tier 1 Bundle DOCX embedding, and Recent Reading Wins on My Progress', () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>');

    // 1. Morphology morph_meaning Practice-only Cognate Bridge toggle (omitted in Check mode, zero shared refs)
    const mLesson = morphBuilder.buildLesson({ bank: morphBank, setId: 'morph_z2_prefixes', activities: ['morph_meaning'], mode: 'practice', includeModel: false });
    assertNoSharedObjectRefs(mLesson);
    const cogItem = mLesson.blocks[0].items.find((it) => it && it.cognateBridge && it.cognateBridge.root);
    expect(cogItem).toBeTruthy();
    const cCog = makeMockCtx(dom);
    morphBuilder.ADAPTERS.morph_meaning.render(cogItem, cCog);
    const cogBtn = cCog.root.querySelector('[data-morph-cognate-toggle]');
    expect(cogBtn).toBeTruthy();
    cogBtn.click();
    expect(cCog.root.querySelector('[data-morph-cognate-drawer]').hidden).toBe(false);
    expect(cCog._supports).toContain('cognate_bridge');
    const cCogChk = makeMockCtx(dom, { check: true });
    morphBuilder.ADAPTERS.morph_meaning.render(cogItem, cCogChk);
    expect(cCogChk.root.querySelector('[data-morph-cognate-toggle]')).toBeNull();

    // 2. Multilingual Cognates + Paired-Text CER + Ear Test Proofreading DOCX parity across all 3 makers
    const mDocx = morphBuilder.buildDocxModel({ bank: morphBank, setId: 'morph_z2_prefixes' });
    expect(mDocx.sections.some((s) => /Multilingual Cognate Bridges/i.test(s.heading))).toBe(true);
    const pairedP = compBank.PASSAGES.find((p) => p.genre === 'paired_synthesis');
    const cDocx = compBuilder.buildDocxModel({ bank: compBank, morphBank, passageId: pairedP.id, includeReflect: true });
    const cerSec = cDocx.sections.find((s) => /Written Synthesis/i.test(s.heading));
    expect(cerSec.directions).toContain('BOTH Text A & Text B');
    expect(cerSec.items.some((it) => /Text B Evidence/i.test(it.prompt))).toBe(true);
    const gDocx = gramBuilder.buildDocxModel({ bank: gramBank, unitId: gramBank.UNITS[0].id });
    expect(gDocx.sections[1].items.some((it) => /3-Second Proofreading & Ear Test/i.test(it.prompt))).toBe(true);
    expect(readFileSync('packets-comprehension.js', 'utf8')).toContain("_worksheet.docx");

    // 3. Student Dashboard Recent Reading Wins (grade-label-free, included in Study Plan HTML)
    const s1 = myProgress.compactSession({
      sessionId: 'gw-1', date: '2026-12-01', title: 'Prefixes W1', activeS: 360,
      items: [
        { itemId: 'm1', activity: 'morph_context', word: 'contradict', correct: false, firstTry: false, supports: '' },
        { itemId: 'm2', activity: 'morph_context', word: 'predict', correct: true, firstTry: true, supports: '' },
      ],
    });
    const s2 = myProgress.compactSession({
      sessionId: 'gw-2', date: '2026-12-12', title: 'Prefixes W2', activeS: 420,
      items: [
        { itemId: 'm3', activity: 'morph_context', word: 'contradict', correct: true, firstTry: true, supports: '' },
        { itemId: 'm4', activity: 'morph_context', word: 'reconstruction', correct: true, firstTry: true, supports: '' },
        { itemId: 'r1', activity: 'comp_reflect', word: 'comp_reflect', correct: true, firstTry: true, practice: 'read', responses: ['In Paragraph 1, the text shows urban trees cool sidewalks significantly.'] },
      ],
    });
    const sum = myProgress.summarizeSessions([s1, s2]);
    const wins = myProgress.collectGrowthWins(sum);
    expect(wins.length).toBeGreaterThanOrEqual(2);
    expect(wins.join(' ')).toContain('+50 pts');
    expect(wins.join(' ')).toContain('My Words to Own');
    expect(wins.join(' ')).not.toMatch(/\b(?:grade|gr\.?)\s*\d/i);
    const studyHtml = myProgress.buildStudyPlanHtml(sum, { studentName: 'Maya', focusLine: 'Focus on Week 3.' });
    expect(studyHtml).toContain('My Recent Reading Wins');
    expect(studyHtml).toContain('+50 pts');
    expect(studyHtml).toContain("connect-src 'none'");
    expect(studyHtml).not.toMatch(/<script/i);
    dom.window.close();
  });

  it('Wave 16: renders inline SVG instructional diagrams on all 3 worked models and selects adaptive 3-strand personalized ZIP targets on My Progress', () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>');

    // 1. Morphology morph_model Syllable Scoop Arcs SVG
    const mLesson = morphBuilder.buildLesson({ bank: morphBank, setId: 'morph_z2_prefixes', activities: ['morph_context'], mode: 'practice', includeModel: true });
    const cMMod = makeMockCtx(dom);
    morphBuilder.ADAPTERS.morph_model.render(mLesson.blocks[0].items[0], cMMod);
    cMMod.root.querySelector('[data-morph-model-step1]').click();
    const scoopSvg = cMMod.root.querySelector('[data-morph-scoop-svg="1"]');
    expect(scoopSvg).toBeTruthy();
    expect(scoopSvg.querySelectorAll('path').length).toBeGreaterThanOrEqual(2);

    // 2. Grammar gram_model Syntax Structure Bridge SVG
    const gLesson = gramBuilder.buildLesson({ bank: gramBank, unitId: gramBank.UNITS[1].id, formats: ['gram_spot'], itemCount: 2, includeModel: true, mode: 'practice' });
    const cGMod = makeMockCtx(dom);
    gramBuilder.ADAPTERS.gram_model.render(gLesson.blocks[0].items[0], cGMod);
    cGMod.root.querySelector('[data-gram-model-toggle]').click();
    expect(cGMod.root.querySelector('[data-gram-bridge-svg="1"]')).toBeTruthy();

    // 3. Comprehension comp_model Genre-Matched Strategy Schematic SVG
    const pairedP = compBank.PASSAGES.find((p) => p.genre === 'paired_synthesis');
    const cLesson = compBuilder.buildLesson({ bank: compBank, morphBank, passageId: pairedP.id, mode: 'practice', includeModel: true });
    const cCMod = makeMockCtx(dom);
    compBuilder.ADAPTERS.comp_model.render(cLesson.blocks[0].items[0], cCMod);
    const structSvg = cCMod.root.querySelector('[data-comp-structure-svg="1"]');
    expect(structSvg).toBeTruthy();
    expect(structSvg.getAttribute('aria-label')).toContain('Text A & B');

    // 4. Adaptive 3-Strand Personalized Pack Target Selection on My Reading Progress
    const sMix = myProgress.compactSession({
      sessionId: 'adp-1', date: '2026-12-18', title: 'Mixed Check', activeS: 480,
      items: [
        { itemId: 'w1', activity: 'morph_context', word: 'contradict', correct: false, firstTry: false },
        { itemId: 'w2', activity: 'morph_context', word: 'predict', correct: false, firstTry: false },
        { itemId: 'g1', activity: 'gram_spot', word: 'comma_splice', correct: true, firstTry: true },
        { itemId: 'g2', activity: 'gram_spot', word: 'comma_splice', correct: false, firstTry: false },
        { itemId: 'g3', activity: 'gram_spot', word: 'comma_splice', correct: true, firstTry: true },
        { itemId: 'c1', activity: 'comp_passage_item', word: 'comp_main_idea', correct: true, firstTry: true },
        { itemId: 'c2', activity: 'comp_passage_item', word: 'comp_inference', correct: true, firstTry: true },
      ],
    });
    const sum = myProgress.summarizeSessions([sMix]);
    const targets = myProgress.selectAdaptivePackTargets(sum, {
      pathwayTrack: 'path_912_reading',
      morphBank,
      gramBank,
      compBank,
    });
    expect(targets.morphTier).toBe('bridge');
    expect(targets.gramTier).toBe('builder');
    expect(targets.compTier).toBe('advanced');
    expect(morphBank.WORD_SETS.find((s) => s.id === targets.morphSetId).zone).toBe('bridge');
    expect(gramBank.UNITS.find((u) => u.id === targets.gramUnitId).zone).toBe('builder');
    expect(compBank.PASSAGES.find((p) => p.id === targets.compPassageId).zone).toBe('hs');
    dom.window.close();
  });

  it('Wave 17: wires Practice-only Read-Back Mic ORF panel (omitted in Check mode) and supports Vertex Gemini 3.8 Flash TTS comprehension shard recording CLI', () => {
    const compAudioCli = require('../dev-tools/build_packets_comp_audio.cjs');
    expect(typeof compAudioCli.recordShardsVertex).toBe('function');
    expect(compAudioCli.VERTEX_MODEL).toBe('gemini-3.8-flash-tts');
    expect(compAudioCli.VERTEX_VOICE).toBe('Kore');
    const hiloPlan = compAudioCli.planPassages('', 'hilo');
    expect(hiloPlan.passageCount).toBe(15);
    expect(hiloPlan.totalSentences).toBeGreaterThan(300);

    const dom = new JSDOM('<!doctype html><html><body></body></html>');
    const cpLesson = compBuilder.buildLesson({ bank: compBank, morphBank, passageId: 'comp_hs_urban_canopy', mode: 'practice', includeModel: false });
    const mcIt = cpLesson.blocks.find((b) => b.activity === 'comp_passage_item').items[0];
    const mockMic = () => {
      const box = dom.window.document.createElement('div');
      box.setAttribute('data-mock-mic', '1');
      box.textContent = 'Record & Play Back';
      return { el: box };
    };
    const cOrf = makeMockCtx(dom);
    cOrf.studentMic = mockMic;
    compBuilder.ADAPTERS.comp_passage_item.render(mcIt, cOrf);
    const orfBtn = cOrf.root.querySelector('[data-cp-orf-toggle]');
    expect(orfBtn).toBeTruthy();
    orfBtn.click();
    expect(cOrf.root.querySelector('[data-cp-orf-panel]').hidden).toBe(false);
    expect(cOrf.root.querySelector('[data-mock-mic="1"]')).toBeTruthy();
    expect(cOrf.root.querySelectorAll('[data-cp-orf-check]').length).toBe(3);
    expect(cOrf._supports).toContain('orf_readback');

    // Strictly omitted in Check mode
    const cOrfChk = makeMockCtx(dom, { check: true });
    cOrfChk.studentMic = mockMic;
    compBuilder.ADAPTERS.comp_passage_item.render(mcIt, cOrfChk);
    expect(cOrfChk.root.querySelector('[data-cp-orf-toggle]')).toBeNull();
    dom.window.close();
  });

  it('Wave 18: embeds pre-recorded Vertex Gemini 3.8 Flash TTS Grammar Worked Model audio (48 clips across 24 units) while keeping connect-src none', () => {
    const gramAudio = require('../packets_gram_model_audio.js');
    expect(gramAudio.format).toBe('alloflow-gram-model-audio/1');
    expect(gramAudio.model).toBe('gemini-3.8-flash-tts');
    expect(gramAudio.voice).toBe('Kore');
    expect(Object.keys(gramAudio.units).length).toBe(gramBank.UNITS.length);
    for (const u of gramBank.UNITS) {
      const entry = gramAudio.units[u.id];
      expect(entry, u.id).toBeTruthy();
      expect(entry.before, u.id + ' before').toMatch(/^data:audio\/mpeg;base64,/);
      expect(entry.after, u.id + ' after').toMatch(/^data:audio\/mpeg;base64,/);
    }

    const gPageHtml = readFileSync('packets-grammar.html', 'utf8');
    expect(gPageHtml).toContain("connect-src 'none'");
    // The site fetches one zone at build time. Each generated file plays offline.
    expect(gPageHtml).not.toContain('src="packets_gram_model_audio.js"');
    for (const zone of ['bridge', 'builder', 'advanced']) {
      expect(readFileSync('packets-grammar.js', 'utf8')).toContain('packets_gram_audio_shards/' + zone + '.js');
      const shard = require('../packets_gram_audio_shards/' + zone + '.js');
      for (const [id, audio] of Object.entries(shard.units)) {
        expect(audio.before, id).toBe(gramAudio.units[id].before);
        expect(audio.after, id).toBe(gramAudio.units[id].after);
      }
    }

    const pLesson = gramBuilder.buildLesson({
      bank: gramBank,
      unitId: 'gram_z1_sva',
      mode: 'practice',
      modelAudio: gramAudio.units.gram_z1_sva,
      itemAudio: false,
      paraAudio: false,
    });
    expect(Object.keys(pLesson.audio || {}).sort()).toEqual(['gram_model_after', 'gram_model_before']);
    const gmItem = pLesson.blocks[0].items[0];
    expect(gmItem.modelAudioKeys).toEqual({ before: 'gram_model_before', after: 'gram_model_after' });

    const pHtml = gramBuilder.buildHtml({
      bank: gramBank,
      loader,
      unitId: 'gram_z1_sva',
      mode: 'practice',
      modelAudio: gramAudio.units.gram_z1_sva,
    });
    expect(pHtml.html).toContain("connect-src 'none'");
    expect(pHtml.html).toContain('gram_model_before');
    expect(pHtml.html).toContain('gram_model_after');

    const chkLesson = gramBuilder.buildLesson({
      bank: gramBank,
      unitId: 'gram_z1_sva',
      mode: 'probe',
      modelAudio: gramAudio.units.gram_z1_sva,
    });
    expect(chkLesson.audio).toBeUndefined();

    // Verify JSDOM playback switches cleanly from gram_model_before -> gram_model_after
    const dom = new JSDOM('<!doctype html><html><body></body></html>');
    const played = [];
    const ctx = makeMockCtx(dom);
    ctx.play = (key) => { played.push(key); return true; };
    gramBuilder.ADAPTERS.gram_model.render(gmItem, ctx);
    const hearBtn = ctx.root.querySelector('[data-gram-model-hear]');
    const toggleBtn = ctx.root.querySelector('[data-gram-model-toggle]');
    expect(hearBtn).toBeTruthy();
    expect(toggleBtn).toBeTruthy();
    hearBtn.click();
    expect(played).toEqual(['gram_model_before']);
    toggleBtn.click();
    hearBtn.click();
    expect(played).toEqual(['gram_model_before', 'gram_model_after']);
    dom.window.close();
  });

  it('Wave 19: embeds pre-recorded Vertex Gemini 3.8 Flash TTS Morphology Context Sentence audio (96 clips across 24 sets) and ships 4 subject-area Tier 1 demo presets', () => {
    const morphAudio = require('../packets_morph_context_audio.js');
    expect(morphAudio.format).toBe('alloflow-morph-context-audio/1');
    expect(morphAudio.model).toBe('gemini-3.8-flash-tts');
    expect(morphAudio.voice).toBe('Kore');
    expect(Object.keys(morphAudio.sets).length).toBe(morphBank.WORD_SETS.length);
    expect(morphAudio.clipCount).toBe(morphBank.WORD_SETS.length * 4);
    for (const ws of morphBank.WORD_SETS) {
      const entry = morphAudio.sets[ws.id];
      expect(entry && entry.clips, ws.id).toBeTruthy();
      expect(Object.keys(entry.clips).length, ws.id).toBe(4);
      for (const uri of Object.values(entry.clips)) {
        expect(uri, ws.id).toMatch(/^data:audio\/mpeg;base64,/);
      }
    }

    const firstSet = morphBank.WORD_SETS[0];
    const pLesson = morphBuilder.buildLesson({
      bank: morphBank,
      setId: firstSet.id,
      mode: 'practice',
      activities: ['morph_context'],
      contextAudio: morphAudio.sets[firstSet.id],
    });
    const ctxBlk = pLesson.blocks.find((b) => b.activity === 'morph_context');
    expect(ctxBlk.items.length).toBe(4);
    const firstCtxItem = ctxBlk.items[0];
    expect(firstCtxItem.contextAudio).toMatch(/^ctx_/);
    expect(pLesson.audio[firstCtxItem.contextAudio]).toMatch(/^data:audio\/mpeg;base64,/);

    // Strictly omitted in Check mode
    const chkLesson = morphBuilder.buildLesson({
      bank: morphBank,
      setId: firstSet.id,
      mode: 'probe',
      activities: ['morph_context'],
      contextAudio: morphAudio.sets[firstSet.id],
    });
    const chkCtxBlk = chkLesson.blocks.find((b) => b.activity === 'morph_context');
    expect(chkCtxBlk.items[0].contextAudio).toBeUndefined();
    expect(Object.keys(chkLesson.audio || {}).filter((k) => k.startsWith('ctx_'))).toEqual([]);

    // JSDOM playback prefers pre-recorded ctx.play(item.contextAudio)
    const dom = new JSDOM('<!doctype html><html><body></body></html>');
    const played = [];
    const ctx = makeMockCtx(dom);
    ctx.play = (key) => { played.push(key); return true; };
    morphBuilder.ADAPTERS.morph_context.render(firstCtxItem, ctx);
    const hearBtn = ctx.root.querySelector('[data-morph-context-hear]');
    expect(hearBtn).toBeTruthy();
    hearBtn.click();
    expect(played).toEqual([firstCtxItem.contextAudio]);
    dom.window.close();

    // 4 Subject-Area 1-Click Tier 1 Demo Presets on packets-comprehension.html
    const compPage = readFileSync('packets-comprehension.html', 'utf8');
    expect(compPage).toContain('id="btn-sample-tier1"');
    expect(compPage).toContain('data-tier1-sample="biology"');
    expect(compPage).toContain('data-tier1-sample="us_history"');
    expect(compPage).toContain('data-tier1-sample="civics"');
    expect(compPage).toContain('data-tier1-sample="health"');
    const compJs = readFileSync('packets-comprehension.js', 'utf8');
    expect(compJs).toContain('TIER1_DEMO_PRESETS');
  });

  it('Wave 20: ships 3-beat interactive rescue steppers across all 3 strands and embeds 48 Grammar Paragraph Editing Vertex TTS clips', () => {
    // 1. All 24 Grammar Paragraph Editing items have draft + repaired Vertex Gemini 3.8 Flash TTS clips
    const gramAudio = require('../packets_gram_model_audio.js');
    expect(gramAudio.paragraphCount).toBe(gramBank.UNITS.length);
    expect(Object.keys(gramAudio.paragraphs || {}).length).toBe(gramBank.UNITS.length);
    const peLesson = gramBuilder.buildLesson({
      bank: gramBank,
      unitId: 'gram_s2_z1_irreg_questions',
      mode: 'practice',
      formats: ['gram_paragraph_edit'],
      includeModel: false,
      paraAudio: gramAudio.paragraphs,
    });
    const peItem = peLesson.blocks.find((b) => b.activity === 'gram_paragraph_edit').items[0];
    expect(peItem.paraAudioKeys && peItem.paraAudioKeys.draft).toMatch(/^gram_pe_draft_/);
    expect(peItem.paraAudioKeys && peItem.paraAudioKeys.repaired).toMatch(/^gram_pe_repaired_/);
    expect(peLesson.audio[peItem.paraAudioKeys.draft]).toMatch(/^data:audio\/mpeg;base64,/);
    expect(peLesson.audio[peItem.paraAudioKeys.repaired]).toMatch(/^data:audio\/mpeg;base64,/);

    // Strictly omitted in Check mode
    const peChk = gramBuilder.buildLesson({
      bank: gramBank,
      unitId: 'gram_s2_z1_irreg_questions',
      mode: 'probe',
      formats: ['gram_paragraph_edit'],
      paraAudio: gramAudio.paragraphs,
    });
    expect(peChk.audio).toBeUndefined();

    // JSDOM playback for Draft paragraph audio + 3-beat rescue steppers across Grammar, Morphology, Comprehension
    const dom = new JSDOM('<!doctype html><html><body></body></html>');
    const played = [];
    const ctxPe = makeMockCtx(dom);
    ctxPe.play = (key) => { played.push(key); return true; };
    gramBuilder.ADAPTERS.gram_paragraph_edit.render(peItem, ctxPe);
    const hearParaBtn = ctxPe.root.querySelector('[data-gram-hear-para]');
    expect(hearParaBtn).toBeTruthy();
    hearParaBtn.click();
    expect(played).toEqual([peItem.paraAudioKeys.draft]);

    // Trigger Grammar Bridge Rescue (2 consecutive misses on gram_spot) and test 3-beat stepper
    const gsLesson = gramBuilder.buildLesson({ bank: gramBank, unitId: 'gram_z1_sva', mode: 'practice', formats: ['gram_spot'], includeModel: false });
    const gsItem = gsLesson.blocks.find((b) => b.activity === 'gram_spot').items[0];
    const ctxGr = makeMockCtx(dom);
    ctxGr.sessionCache = { gramMissStreak: 1 };
    gramBuilder.ADAPTERS.gram_spot.render(gsItem, ctxGr);
    const wrongTok = Array.from(ctxGr.root.querySelectorAll('[data-gram-tok]')).find((b) => Number(b.getAttribute('data-gram-tok')) !== gsItem.errorIndex);
    const anyFix = ctxGr.root.querySelector('[data-gram-fix="0"]');
    const checkBtn = ctxGr.root.querySelector('[data-gram-submit]');
    wrongTok.click();
    anyFix.click();
    checkBtn.click();
    checkBtn.click();
    const grStepper = ctxGr.root.querySelector('[data-gram-rescue] [data-rescue-stepper="1"]');
    expect(grStepper).toBeTruthy();
    expect(grStepper.querySelectorAll('[data-rescue-beat]').length).toBe(3);
    const beatBtn = ctxGr.root.querySelector('[data-gram-rescue-beat-btn="1"]');
    expect(beatBtn).toBeTruthy();
    beatBtn.click();
    expect(grStepper.querySelector('[data-rescue-beat="2"]').className).toContain('is-active');

    // Morphology 3-beat rescue stepper (morph_meaning)
    const mLesson = morphBuilder.buildLesson({ bank: morphBank, setId: morphBank.WORD_SETS[0].id, mode: 'practice', activities: ['morph_meaning'], includeModel: false });
    const mItem = mLesson.blocks.find((b) => b.activity === 'morph_meaning').items[0];
    const ctxMp = makeMockCtx(dom);
    ctxMp.sessionCache = { morphMissStreak: 1 };
    morphBuilder.ADAPTERS.morph_meaning.render(mItem, ctxMp);
    const wrongMorphs = Array.from(ctxMp.root.querySelectorAll('.mp-choices button.mp-choice')).filter((b) => !b.textContent.toLowerCase().includes(String(mItem.target || '').toLowerCase()));
    wrongMorphs[0].click();
    wrongMorphs[1].click();
    const mpStepper = ctxMp.root.querySelector('[data-morph-rescue] [data-rescue-stepper="1"]');
    expect(mpStepper).toBeTruthy();
    expect(mpStepper.querySelectorAll('[data-rescue-beat]').length).toBe(3);
    ctxMp.root.querySelector('[data-morph-rescue-peel]').click();
    expect(mpStepper.querySelector('[data-rescue-beat="3"]').className).toContain('is-active');

    // Comprehension 3-beat rescue stepper (comp_passage_item)
    const cpLesson = compBuilder.buildLesson({ bank: compBank, morphBank, passageId: 'comp_hs_urban_canopy', mode: 'practice', includeModel: false });
    const cpItem = cpLesson.blocks.find((b) => b.activity === 'comp_passage_item').items[0];
    const ctxCp = makeMockCtx(dom);
    ctxCp.sessionCache = { compMissStreak: 1 };
    compBuilder.ADAPTERS.comp_passage_item.render(cpItem, ctxCp);
    const wrongCps = Array.from(ctxCp.root.querySelectorAll('.cp-choices button.cp-choice')).filter((b) => !b.textContent.toLowerCase().includes(String(cpItem.target || '').toLowerCase()));
    wrongCps[0].click();
    wrongCps[1].click();
    const cpStepper = ctxCp.root.querySelector('[data-comp-rescue] [data-rescue-stepper="1"]');
    expect(cpStepper).toBeTruthy();
    expect(cpStepper.querySelectorAll('[data-rescue-beat]').length).toBe(3);
    ctxCp.root.querySelector('[data-rescue-jump]').click();
    expect(cpStepper.querySelector('[data-rescue-beat="1"]').className).toContain('is-done');
    dom.window.close();
  });
});
