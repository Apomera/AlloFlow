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
