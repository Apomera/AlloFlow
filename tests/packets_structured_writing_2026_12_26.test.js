import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const read = (f) => readFileSync(f, 'utf8');

const parts = {};
parts.window = parts;
new Function('window', read('word_sounds_take_home_loader.js')).call(parts, parts);
const TH = parts.AlloWordSoundsTakeHome;
const swAdapters = require('../packet_sort_write_adapters.js');
globalThis.AlloPacketSortWriteAdapters = swAdapters;
const choiceBuilder = require('../packet_choice_builder.js');

describe('Wave 4 — K-12 Structured Writing Studio & Deterministic Revision Coach', () => {
  it('ships 25 curated templates including 19 K-12 SRSD writing templates across K-2, 3-5, 6-8, and 9-12', () => {
    const all = choiceBuilder.templates();
    expect(all).toHaveLength(25);
    const writing = all.filter((t) => t.activity === 'tiered_writing');
    expect(writing).toHaveLength(19);
    const bands = new Set(writing.map((t) => t.gradeBand));
    expect(bands.has('Grades K-2')).toBe(true);
    expect(bands.has('Grades 3-5')).toBe(true);
    expect(bands.has('Grades 6-8')).toBe(true);
    expect(bands.has('Grades 9-12')).toBe(true);

    for (const tpl of writing) {
      expect(Array.isArray(tpl.item.mentorText) && tpl.item.mentorText.length >= 2, tpl.id).toBe(true);
      expect(Array.isArray(tpl.item.plannerFields) && tpl.item.plannerFields.length >= 3, tpl.id).toBe(true);
      expect(Array.isArray(tpl.item.transitionBank) && tpl.item.transitionBank.length >= 3, tpl.id).toBe(true);
      const built = choiceBuilder.buildChoicePacket({ activity: tpl.activity, item: tpl.item, title: tpl.title, loader: TH });
      expect(built.html, tpl.id).toContain("connect-src 'none'");
    }
  });

  it('reviews supports, refuses half a sentence pair and keeps edits when examples are switched off and on', () => {
    const dom = new JSDOM(read('packets-choice.html'), { url: 'https://packets.test/packets-choice.html', runScripts: 'outside-only', pretendToBeVisual: true });
    const w = dom.window;
    const doc = w.document;
    const id = (key) => doc.getElementById(key);
    const fill = (key, value) => {
      id(key).value = value;
      id(key).dispatchEvent(new w.Event('input', { bubbles: true }));
    };
    let packet;
    w.HTMLElement.prototype.scrollIntoView = () => {};
    w.URL.createObjectURL = () => 'blob:practice';
    w.URL.revokeObjectURL = () => {};
    w.Blob = class extends w.Blob {
      constructor(content, opts) {
        super(content, opts);
        if (opts && opts.type.startsWith('text/html')) packet = content[0];
      }
    };
    const first = () => require('../packets_verify_core.js').readParts(packet).lesson.blocks[0].items[0];
    try {
      for (const tag of doc.querySelectorAll('script[src]')) w.eval(read(tag.getAttribute('src')));
      doc.dispatchEvent(new w.Event('DOMContentLoaded'));
      doc.querySelector('[data-template-id="ela_claim_evidence_write"]').click();
      id('next-1').click();
      expect(id('f-tw-mentor-0-text').value).toContain('garden');
      expect(id('f-tw-transitions').value.split('\n')[0]).toBe('For example,');
      fill('f-tw-combine-0-b', '');
      id('next-2').click();
      expect(id('step-2').hidden).toBe(false);
      expect(id('f-tw-combine').closest('details').open).toBe(true);
      expect(doc.activeElement).toBe(id('f-tw-combine-0-b'));
      fill('f-tw-combine-0-b', 'We measured the soil.');
      fill('f-tw-ex-strong', 'The soil is dry. We need to water the plants.');
      fill('f-tw-transitions', 'First,\nFor example,');
      id('f-tw-extras').click();
      id('next-2').click();
      expect(first().combineWarmup).toEqual([]);
      expect(first().mentorText).toEqual([]);
      expect(first().exemplar).toBeFalsy();
      expect(first().workedExample).toBeFalsy();
      id('back-3').click();
      id('f-tw-extras').click();
      expect(id('f-tw-combine-0-b').value).toBe('We measured the soil.');
      id('next-2').click();
      const item = first();
      expect(item.combineWarmup[0].b).toBe('We measured the soil.');
      expect(item.exemplar.strong).toContain('We need to water');
      expect(item.transitionBank).toEqual(['First,', 'For example,']);
      expect(item.plannerFields[0].label).toBe('My Claim');
      expect(require('../packets_verify_core.js').verifyPacket(packet).result).toBe('closed');
    } finally {
      w.close();
    }
  });

  it('runs all 4 Writing Studio stages in JSDOM: Mentor Deconstruction, Planner -> Draft, Transitions + Ear Test, and Revision Coach', () => {
    const tpl = choiceBuilder.templateById('write_35_opinion_oreo');
    const item = swAdapters.normalizeTieredWritingItem(tpl.item, 0);
    const dom = new JSDOM('<!doctype html><html><body><div id="root"></div></body></html>');
    const doc = dom.window.document;
    const root = doc.getElementById('root');
    const supports = [];
    const spoken = [];
    const answers = [];
    const el = (tag, attrs, children) => {
      const n = doc.createElement(tag);
      Object.entries(attrs || {}).forEach(([k, v]) => {
        if (v == null || v === false) return;
        if (k === 'text') n.textContent = String(v);
        else if (k === 'on') Object.entries(v).forEach(([ev, fn]) => n.addEventListener(ev, fn));
        else if (k === 'hidden') n.hidden = !!v;
        else n.setAttribute(k, v === true ? '' : String(v));
      });
      (children || []).forEach((c) => { if (c) n.appendChild(typeof c === 'string' ? doc.createTextNode(c) : c); });
      return n;
    };

    swAdapters.ADAPTERS.tiered_writing.render(item, {
      root,
      el,
      fmt: (s, m) => String(s).replace(/\{(\w+)\}/g, (_, k) => String(m[k] != null ? m[k] : '')),
      L: swAdapters.ADAPTERS.tiered_writing.labels,
      check: false,
      support: (k) => supports.push(k),
      announce: () => {},
      speakText: (txt) => spoken.push(txt),
      answer: (resp, ok) => { answers.push({ resp, ok }); return 'correct'; },
    });

    // Stage 1: Mentor Deconstruction
    const firstRole = item.mentorText[0].role;
    root.querySelector(`[data-tw-mentor-role="${firstRole}"]`).click();
    root.querySelector('[data-tw-mentor-sent="0"]').click();
    expect(root.querySelector('[data-tw-mentor-tag="0"]').textContent).toContain(firstRole.toUpperCase());
    expect(supports).toContain('mentor_deconstruct');

    // Stage 2: Planner -> Draft auto-transfer
    root.querySelector('[data-tw-plan-input="o1"]').value = 'In my opinion, daily nature observation improves science curiosity';
    root.querySelector('[data-tw-plan-input="r1"]').value = 'One strong reason is that students observe real plants up close';
    root.querySelector('[data-tw-plan-input="e1"]').value = 'For example, measuring bean sprouts keeps students focused';
    root.querySelector('[data-tw-plan-move]').click();
    expect(supports).toContain('planner_to_draft');
    const editorVal = root.querySelector('[data-tw-editor]').value;
    expect(editorVal).toContain('daily nature observation');

    // Stage 3: Transition tap + Ear Test
    root.querySelector('[data-tw-transition]').click();
    expect(supports).toContain('transition_tap');
    const ed = root.querySelector('[data-tw-editor]');
    ed.value = ed.value.trim() + ' daily observation helps everyone learn.';
    ed.dispatchEvent(new dom.window.Event('input'));
    root.querySelector('[data-tw-ear-test]').click();
    expect(spoken.length).toBe(1);
    expect(supports).toContain('ear_test_read_aloud');

    // Stage 4: Transparent Zero-AI Structural Revision Coach
    const coach = root.querySelector('[data-tw-revision-coach]');
    expect(coach.textContent).toContain('your teacher reviews your ideas');
    expect(root.querySelector('[data-tw-rc="bounds"]').textContent).toContain('\u2713');
    expect(root.querySelector('[data-tw-rc="trans"]').textContent).toContain('\u2713');
    expect(root.querySelector('[data-tw-rc="vocab"]').textContent).toContain('\u2713');
    expect(root.querySelector('[data-tw-rc="variety"]').textContent).toContain('\u2713');
  });
});
