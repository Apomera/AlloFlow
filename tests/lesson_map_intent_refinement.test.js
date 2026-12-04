import { describe, it, expect, beforeAll } from 'vitest';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
let parseLessonMapIntent;
let UtilsPure;
let inferLessonConversationHandoff;

beforeAll(() => {
  const React = require(resolve('desktop/web-app/node_modules/react'));
  global.React = window.React = React;
  loadAlloModule('utils_pure_module.js');
  loadAlloModule('view_lesson_map_module.js');
  loadAlloModule('udl_chat_module.js');
  UtilsPure = window.AlloModules.UtilsPure;
  parseLessonMapIntent = window.AlloModules.parseLessonMapIntent;
  inferLessonConversationHandoff = window.AlloModules.UdlChat.inferLessonConversationHandoff;
});

describe('AlloBot Lesson Map intent refinement (interests & grade-appropriate length)', () => {
  it('strips superfluous topic-echo and unmentioned interests while upgrading 7th-grade length from 250 to 800', () => {
    const query = '7th grade lesson in Arabic and English on the invention of plumbing in Mesopotamia';
    const plan = parseLessonMapIntent({
      branch: 'lesson',
      sourceMode: 'write_ai',
      topic: 'Invention of plumbing in Mesopotamia',
      gradeLevel: '7th Grade',
      language: 'Arabic and English',
      sourceLength: '250',
      interests: ['ancient history', 'engineering', 'Mesopotamia', 'plumbing', 'Arabic'],
      boxes: ['simplified', 'timeline', 'applied-challenge'],
      summary: 'Bilingual lesson on ancient Mesopotamian plumbing.'
    }, { userQuery: query });

    expect(plan.language).toBe('Arabic');
    expect(plan.interests).toEqual([]);
    expect(plan.sourceLength).toBe('800');
  });

  it('keeps genuine student interests explicitly mentioned by the educator', () => {
    const query = '7th grade lesson on the invention of plumbing in Mesopotamia for students who love Minecraft and soccer';
    const plan = parseLessonMapIntent({
      branch: 'lesson',
      sourceMode: 'write_ai',
      topic: 'Invention of plumbing in Mesopotamia',
      gradeLevel: '7th Grade',
      sourceLength: null,
      interests: ['Minecraft', 'soccer', 'ancient engineering', 'plumbing'],
      boxes: ['simplified', 'glossary'],
      summary: 'Engaging 7th-grade lesson.'
    }, { userQuery: query });

    expect(plan.interests).toEqual(['Minecraft', 'soccer']);
    expect(plan.sourceLength).toBe('800');
  });

  it('respects explicit short or exact word-count requests and scales defaults by grade band', () => {
    const shortPlan = parseLessonMapIntent({
      branch: 'lesson',
      sourceMode: 'write_ai',
      topic: 'Photosynthesis',
      gradeLevel: '8th Grade',
      sourceLength: '250',
      interests: []
    }, { userQuery: 'short 8th grade reading on photosynthesis' });
    expect(shortPlan.sourceLength).toBe('250');

    const exactPlan = parseLessonMapIntent({
      branch: 'lesson',
      sourceMode: 'write_ai',
      topic: 'Photosynthesis',
      gradeLevel: '8th Grade',
      sourceLength: null,
      interests: []
    }, { userQuery: '8th grade 600 words reading on photosynthesis' });
    expect(exactPlan.sourceLength).toBe('600');

    const kPlan = parseLessonMapIntent({
      branch: 'lesson',
      sourceMode: 'write_ai',
      topic: 'Butterflies',
      gradeLevel: '1st Grade',
      sourceLength: null,
      interests: []
    }, { userQuery: '1st grade lesson on butterflies' });
    expect(kPlan.sourceLength).toBe('200');

    const hsPlan = parseLessonMapIntent({
      branch: 'lesson',
      sourceMode: 'write_ai',
      topic: 'Thermodynamics',
      gradeLevel: '11th Grade',
      sourceLength: '250',
      interests: []
    }, { userQuery: '11th grade lesson on thermodynamics' });
    expect(hsPlan.sourceLength).toBe('1000');
  });

  it('shares the exact same UtilsPure policy helpers with Blueprint Mode conversation handoff', async () => {
    expect(typeof UtilsPure.recommendedSourceLengthForGrade).toBe('function');
    expect(typeof UtilsPure.filterSuperfluousStudentInterests).toBe('function');
    expect(typeof UtilsPure.normalizePlannedLanguage).toBe('function');
    expect(typeof UtilsPure.resolvePlannedSourceLength).toBe('function');

    const callGemini = async () => JSON.stringify({
      topic: 'Invention of plumbing in Mesopotamia',
      language: 'Arabic and English',
      sourceSettings: { grade: '7th Grade', tone: 'Informative', length: 250 },
      studentInterests: ['ancient history', 'engineering', 'Mesopotamia', 'plumbing'],
      blueprintGuidance: 'Bilingual 7th-grade lesson on Mesopotamian plumbing.'
    });
    const config = await inferLessonConversationHandoff({
      conversationContext: 'Teacher: 7th grade lesson in Arabic and English on the invention of plumbing in Mesopotamia.',
      latestRequest: 'Build a lesson from scratch.',
      currentSettings: { tone: 'Informative', length: '250' },
      fallbackConfig: {},
    }, { callGemini, cleanJson: (v) => v });

    expect(config.language).toBe('Arabic');
    expect(config.studentInterests).toBeNull();
    expect(config.length).toBe('800');
  });

  it('wires inline AI Blueprint mode, Core UDL Pack label cleanup, AlloBot chat button, and full-width rubric layout', () => {
    const fs = require('node:fs');
    const lmSrc = fs.readFileSync(resolve('view_lesson_map_source.jsx'), 'utf8');
    const udlSrc = fs.readFileSync(resolve('udl_chat_source.jsx'), 'utf8');
    const sfSrc = fs.readFileSync(resolve('view_sentence_frames_source.jsx'), 'utf8');
    const vrSrc = fs.readFileSync(resolve('view_renderers_source.jsx'), 'utf8');

    expect(lmSrc).toContain("Core UDL Pack (5)");
    expect(lmSrc).toContain("Build a Pack");
    expect(lmSrc).toContain('data-lesson-map-mode="blueprint"');
    expect(lmSrc).toContain('data-lesson-map-chat-toggle');
    expect(lmSrc).toContain('data-lesson-map-blueprint-panel');
    expect(lmSrc).toContain('data-lesson-map-blueprint-refine');
    expect(udlSrc).toContain("action === 'lesson-map-create-blueprint'");
    expect(udlSrc).toContain("action === 'lesson-map-revise-blueprint'");
    expect(sfSrc).toContain(".rubric-container { max-width: none !important; width: 100% !important; }");
    expect(sfSrc).toContain("style={{ maxWidth: 'none', width: '100%' }}");
    expect(vrSrc).toContain("style={{ maxWidth: 'none', width: '100%' }}");
  });
});
