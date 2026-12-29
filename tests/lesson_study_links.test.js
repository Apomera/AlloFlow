import { describe, expect, it, vi } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { buildFirstWaveModule } = require('../_build_first_wave_view_modules.js');
const scope = { AlloModules: {}, React: require('../desktop/web-app/node_modules/react') };
new Function('window', buildFirstWaveModule('ResourceContext'))(scope);
new Function('window', readFileSync('alt_text_module.js', 'utf8'))(scope);
const resolve = scope.AlloModules.ResourceContext.lessonStudyFor;
const hashImage = scope.AlloModules.AltText.hashImage;
const photo = 'data:image/webp;base64,c3R1ZHk=';

function lesson() {
  const point = { id: 'vapor', x: 33, y: 45, label: 'Vapor', description: 'Water enters the air.',
    check: { resourceRef: 'rain', itemKey: 'before-rain' },
    explain: { resourceRef: 'journal', itemKey: 'weather' } };
  const panel = { id: 'cloud', type: 'image', imageUrl: photo, explore: { imageHash: hashImage(photo), points: [point] } };
  const image = { id: 'sky', type: 'image', data: { visualPlan: { panels: [panel] } } };
  const q = { type: 'mcq', question: 'What can form a cloud?', options: ['Droplets', 'Stars'], studyKey: 'before-rain' };
  const quiz = { id: 'rain', type: 'quiz', data: { questions: [q] } };
  const writing = { id: 'journal', type: 'sentence-frames', data: { items: [{ studyKey: 'weather', text: 'The cloud formed when ____.' }] } };
  const history = [image, quiz, writing], open = vi.fn(), onUse = vi.fn();
  const get = (resource = image, visit = null) => resolve({ resource, history, visit, hashImage, open, onUse });
  return { point, panel, image, q, quiz, writing, history, open, onUse, get };
}

describe('Lesson illustration links', () => {
  it('offers a distinct, accessible comparison at every guided point without adding assessment items', () => {
    const questions = new Set(), hints = new Set();
    const directory = 'allopacks/current/';
    let foundTest = false;
    for (const name of readdirSync(directory).filter(s=>s.endsWith('.allopack.json'))) {
      const { history } = JSON.parse(readFileSync(directory+name,'utf8'));
      const choices = [];
      for (const resource of history.filter(r=>r.type==='image')) {
        const study = resolve({ resource,history,hashImage });
        for (const [i, panel] of (resource.data.visualPlan?.panels || []).entries()) {
          if (!panel.explorePoints) continue;
          const points = study?.points(i);
          expect(points?.length, name).toBe(panel.explorePoints.length);
          for (const link of points) {
            const {practice} = link;
            expect(practice, name+' '+link.label).toBeTruthy();
            expect(practice.first).not.toBe(practice.second);
            expect([0,1]).toContain(practice.correctIndex);
            choices.push(practice.correctIndex);
            expect(questions.has(practice.question),practice.question).toBe(false);
            expect(hints.has(practice.hint),practice.hint).toBe(false);
            questions.add(practice.question);
            hints.add(practice.hint);
            if (resource.id.startsWith('pl-') && link.image.pointId==='controlled-water') {
              foundTest = true;
              expect(link.check).toBeNull();
              expect(practice.question).toContain('how much water');
              expect([practice.first,practice.second][practice.correctIndex]).toBe('Only the amount of water');
            }
          }
        }
      }
      if (choices.length) expect(Math.abs(choices.filter(Boolean).length * 2 - choices.length),name).toBeLessThanOrEqual(1);
    }
    expect(foundTest).toBe(true);
    expect(questions.size).toBeGreaterThanOrEqual(446);
  });

  it('checks only a complete, bounded contrast and never uses the quiz key or placeholder values', () => {
    const { point, image, get, onUse, open } = lesson();
    const good = { question:'Which changed?', first:'Water', second:'Both', correctIndex:0, hint:'Keep one thing the same.' };
    point.practice={ ...good, privateNote:'never' };
    const live = get(image).points(0)[0];
    expect(live.practice).toEqual(good);
    expect(live.practice).not.toHaveProperty('privateNote');
    expect(onUse).not.toHaveBeenCalled();
    expect(open).not.toHaveBeenCalled();
    for (const delta of [{hint:' '},{first:{}},{second:' water '},{correctIndex:2},{correctIndex:'0'},{question:'x'.repeat(361)}]){
      point.practice={...good,...delta};
      expect(get(image).points(0)[0].practice).toBeNull();
    }
  });

  it('keeps all authored connections in the actual Photosynthesis lesson, including the air misconception', () => {
    const { history } = JSON.parse(readFileSync('allopacks/current/photosynthesis_grade7.allopack.json', 'utf8'));
    const pictures = history.filter(r => r.type === 'image');
    expect(pictures).toHaveLength(6);
    let panels = 0, points = 0;
    for (const resource of pictures) {
      const guide = resolve({ resource, history, hashImage });
      resource.data.visualPlan.panels.forEach((panel, index) => {
        if (!panel.explore) return;
        panels++;
        const links = guide.points(index);
        expect(panel.explore.points).toBeUndefined();
        expect(links).toHaveLength(panel.explorePoints.length);
        for (const [i, authored] of panel.explorePoints.entries()) {
          points++;
          const link = links[i];
          expect(link.label).toBe(authored.label);
          if (authored.check) expect(link.check).toMatchObject(authored.check);
          if (authored.explain) expect(link.writing).toMatchObject(authored.explain);
          if (authored.id === 'air') {
            expect(link.check).toMatchObject({ resourceRef: 'ph-quiz', itemKey:'wood-carbon' });
            expect(link.writing).toMatchObject({ resourceRef: 'ph-frames', itemKey:'wood-carbon' });
          }
        }
      });
    }
    expect([panels, points]).toEqual([8, 22]);
  });

  it('resolves all authored diagram points, checks, writing prompts, and transfer prompts in Ecosystems', () => {
    const { history } = JSON.parse(readFileSync('allopacks/current/ecosystems_food_webs_grade5.allopack.json', 'utf8'));
    const pictures = history.filter(r => r.type === 'image');
    expect(pictures).toHaveLength(6);
    let panels = 0, points = 0, checks = 0, writings = 0;
    for (const resource of pictures) {
      const guide = resolve({ resource, history, hashImage });
      resource.data.visualPlan.panels.forEach((panel, index) => {
        if (!panel.explore) return;
        panels++;
        const links = guide.points(index);
        expect(panel.explore.points).toBeUndefined();
        expect(links).toHaveLength(panel.explorePoints.length);
        for (const [i, authored] of panel.explorePoints.entries()) {
          points++;
          const link = links[i];
          expect(link.label).toBe(authored.label);
          if (authored.check) { checks++; expect(link.check).toMatchObject(authored.check); }
          if (authored.explain) { writings++; expect(link.writing).toMatchObject(authored.explain); }
        }
      });
    }
    expect([panels, points, checks, writings]).toEqual([8, 19, 17, 19]);
    const quiz = history.find(r => r.id === 'ec-quiz');
    const mcqs = quiz.data.questions.filter(q => q.type === 'mcq');
    expect(mcqs).toHaveLength(5);
    for (const q of mcqs) {
      expect(q.studyKey).toBeTruthy();
      expect(q.transferPrompt).toBeTruthy();
      expect(q.optionFeedback).toHaveLength(4);
    }
    const Contracts = require('../agent_core_contracts_module.js');
    const pack = JSON.parse(readFileSync('allopacks/current/ecosystems_food_webs_grade5.allopack.json', 'utf8'));
    const report = Contracts.validateArtifact({
      schemaVersion: Contracts.SCHEMA_VERSION,
      artifactId: 'ecosystems_food_webs_grade5-illustrated',
      type: 'allopack',
      title: pack.allopack.title,
      language: 'en',
      data: pack,
    });
    expect(report.ok, JSON.stringify(report.errors || [])).toBe(true);
  });

  // Every point has its own question. Count only the optional quiz and
  // writing shortcuts that also fit the concept in the picture.
  it.each([
    ['states_of_matter_grade4', 'sm-quiz', 6, 13, 26, 24, 26, 5],
    ['plant_needs_grade3', 'pl-quiz', 6, 14, 28, 17, 27, 5],
    ['weather_vs_climate_grade5', 'wx-quiz', 6, 14, 28, 18, 28, 5],
    ['argument_evidence_grade6', 'ag-quiz', 6, 8, 17, 17, 17, 5],
    ['central_idea_grade7', 'ci-quiz', 6, 8, 16, 16, 16, 5],
    ['constitution_grade8', 'ct-quiz', 4, 2, 5, 5, 4, 5],
    ['context_clues_grade3', 'cc-quiz', 6, 8, 17, 9, 17, 5],
    ['forces_motion_grade3', 'fm-quiz', 6, 14, 28, 27, 26, 5],
    ['energy_transfer_grade4', 'en-quiz', 6, 8, 17, 12, 17, 6],
    ['dna_protein_synthesis_grade9_10', 'dna-quiz', 2, 4, 11, 10, 11, 6],
    ['checks_balances_constitution_grade9_12', 'cb-quiz', 2, 4, 11, 11, 11, 6],
    ['living_things_needs_grade_k', 'ks-quiz', 2, 4, 12, 11, 12, 6],
    ['story_characters_setting_grade_k', 'scs-quiz', 2, 4, 11, 11, 11, 6],
    ['informational_text_features_grade1_3', 'itf-quiz', 2, 4, 11, 11, 9, 6],
    ['silk_road_trade_networks_grade6_8', 'srn-quiz', 2, 4, 13, 13, 13, 6],
    ['rhetorical_analysis_grade9_10', 'ra-quiz', 2, 4, 13, 12, 13, 6],
    ['chemistry_stoichiometry_reactions_grade10_12', 'csr-quiz', 2, 4, 12, 10, 12, 6],
    ['physics_forces_energy_circuits_grade9_12', 'phy-quiz', 2, 4, 10, 9, 10, 6],
    ['ai_literacy_verification_grade7_12', 'ail-quiz', 2, 4, 11, 11, 11, 6],
    ['personal_finance_budgeting_grade8_12', 'pfb-quiz', 2, 4, 11, 11, 11, 6],
    ['industrial_revolution_urbanization_grade9_12', 'ind-quiz', 2, 4, 11, 10, 10, 6],
    ['needs_wants_economics_grade1_3', 'nwe-quiz', 2, 4, 9, 9, 9, 6],
    ['sel_executive_function_stress_grade9_12', 'sef-quiz', 2, 4, 13, 12, 13, 6],
    ['counting_making_ten_grade_k', 'km-quiz', 2, 4, 11, 11, 11, 6],
    ['time_money_measurement_grade1_3', 'tmm-quiz', 2, 4, 10, 10, 10, 6],
    ['quadratic_functions_grade9_10', 'qf-quiz', 2, 4, 11, 11, 11, 6],
    ['right_triangle_trigonometry_grade9_11', 'trg-quiz', 2, 4, 10, 10, 10, 6],
    ['statistics_correlation_causation_grade9_12', 'scc-quiz', 2, 4, 12, 12, 12, 6],
    ['argumentative_writing_counterclaims_grade10_12', 'arg-quiz', 2, 4, 10, 9, 10, 6],
  ])('resolves all authored diagram points, clues, transfer prompts, and contract checks in %s', (slug, quizId, expImgRes, expPanels, expPoints, expChecks, expWritings, expMcqs) => {
    const pack = JSON.parse(readFileSync(`allopacks/current/${slug}.allopack.json`, 'utf8'));
    const { history } = pack;
    const pictures = history.filter(r => r.type === 'image');
    expect(pictures).toHaveLength(expImgRes);
    let panels = 0, points = 0, checks = 0, writings = 0;
    for (const resource of pictures) {
      const guide = resolve({ resource, history, hashImage });
      resource.data.visualPlan.panels.forEach((panel, index) => {
        if (!panel.explore) return;
        panels++;
        const links = guide.points(index);
        expect(panel.explore.points).toBeUndefined();
        expect(links).toHaveLength(panel.explorePoints.length);
        for (const [i, authored] of panel.explorePoints.entries()) {
          points++;
          const link = links[i];
          expect(link.label).toBe(authored.label);
          if (authored.check) { checks++; expect(link.check).toMatchObject(authored.check); }
          if (authored.explain) { writings++; expect(link.writing).toMatchObject(authored.explain); }
        }
      });
    }
    expect([panels, points, checks, writings]).toEqual([expPanels, expPoints, expChecks, expWritings]);
    const quiz = history.find(r => r.id === quizId);
    const mcqs = quiz.data.questions.filter(q => q.type === 'mcq');
    expect(mcqs).toHaveLength(expMcqs);
    for (const q of mcqs) {
      expect(q.studyKey).toBeTruthy();
      expect(q.transferPrompt).toBeTruthy();
      expect(q.optionFeedback).toHaveLength(4);
    }
    const Contracts = require('../agent_core_contracts_module.js');
    const report = Contracts.validateArtifact({
      schemaVersion: Contracts.SCHEMA_VERSION,
      artifactId: `${slug}-illustrated`,
      type: 'allopack',
      title: pack.allopack.title,
      language: 'en',
      data: pack,
    });
    expect(report.ok, JSON.stringify(report.errors || [])).toBe(true);
  });

  it('resolves stable item keys after reordering, with no automatic evidence or score on entry', () => {
    const { get, onUse, open, quiz, writing } = lesson();
    quiz.data.questions.unshift({ question: 'A new item' });
    writing.data.items.unshift({ text: 'A new item' });
    const picture = get(), point = picture.points(0)[0];
    expect(onUse).not.toHaveBeenCalled();
    expect(point.check.index).toBe(1);
    expect(point.writing.index).toBe(1);
    picture.usePoint(point);
    expect(onUse).toHaveBeenCalledTimes(1);
    picture.travel(point, { ...point.check, resourceRef: 'untaught' });
    expect(open).not.toHaveBeenCalled();
    picture.travel(point, point.check);
    const check = get(quiz, open.mock.calls[0][1]);
    expect(check.forItem(1).label).toBe('Vapor');
    const route = check.forItem(1);
    check.travel(route, route.image);
    const help = get(undefined, open.mock.calls[1][1]);
    expect(help.target.pointId).toBe('vapor');
    expect(help.returnTo.index).toBe(1);
    help.back();
    expect(open.mock.calls[2][0]).toBe(quiz);
    expect(open.mock.calls[2][1].returning).toBe(true);
    const returned = get(quiz, open.mock.calls[2][1]);
    expect(returned.fromPicture(1)?.label).toBe('Vapor');
    expect(returned.fromPicture(0)).toBeNull();
    expect(returned.back).toBeNull();
    expect(get(quiz).fromPicture(1)).toBeNull();
    expect(returned.picturesFor(1)).toHaveLength(1);
    expect(onUse).toHaveBeenCalledTimes(1);
  });

  it('keeps the actual source picture when multiple diagrams teach the same idea', () => {
    const { get, history, image, quiz, open } = lesson();
    const second = { ...image, id: 'ocean' };
    history.push(second);
    const picture = get(second), point = picture.points(0)[0];
    picture.travel(point, point.check);
    const check = get(quiz, open.mock.calls[0][1]);
    expect(check.forItem(0).image.resourceRef).toBe('ocean');
    expect(check.fromPicture(0).image.resourceRef).toBe('ocean');
    check.travel(check.forItem(0), check.forItem(0).image);
    get(second, open.mock.calls[1][1]).back();
    const visit = open.mock.calls[2][1];
    expect(get(quiz, visit).fromPicture(0).image.resourceRef).toBe('ocean');
    expect(get(quiz, { ...visit, viaPicture:{...visit.viaPicture,imageHash:'different'} }).fromPicture(0)).toBeNull();
    history.pop();
    expect(get(quiz, open.mock.calls[0][1]).back).toBeNull();
    expect(get(quiz, visit).fromPicture(0)).toBeNull();
  });

  it('does not offer a link to an excluded writing prompt or quiz question',()=>{
    const { get, quiz, writing } = lesson();
    writing.data.items[0].selected=false;
    quiz.data.questions[0].isSelected=false;
    expect(get().points(0)[0]).toMatchObject({ check:null, writing:null });
  });

  it.each([
    { feedbackTiming: 'teacher-graded' }, { feedbackTiming: 'teacher-release' },
    { feedbackTiming: 'after-submit' }, { feedbackTiming: 'future' }, { quickCheckMode: true },
    { pacing: 'one-at-a-time' }, { timeLimitMinutes: 10 }
  ])('respects delivery settings %j', deliverySettings => {
    const { get, quiz } = lesson();
    quiz.data.deliverySettings = deliverySettings;
    expect(get(quiz)).toBeNull();
    expect(get().points(0)[0].check).toBeNull();
  });

  it('drops hidden, duplicate, removed, disputed and withheld links independently', () => {
    const { get, quiz, history, q } = lesson();
    for (const change of [{ keyWithheld: true }, { keyCheck: { status: 'disputed' } }, { keyCheck: { status: 'stale' } }]) {
      quiz.data.questions = [{ ...q, ...change }];
      expect(get(quiz)).toBeNull();
    }
    quiz.data.questions = [q, q];
    expect(get(quiz)).toBeNull();
    quiz.data.questions = [q];
    quiz.data.answerKeysWithheld = true;
    expect(get(quiz)).toBeNull();
    delete quiz.data.answerKeysWithheld;
    history.push({ ...quiz });
    expect(get().points(0)[0].check).toBeNull();
    history.pop();
    history.splice(1, 1);
    expect(get().points(0)[0].check).toBeNull();
    expect(get().points(0)[0].writing.itemKey).toBe('weather');
  });

  it('suppresses stale or malformed markers, replacement images and label challenges', () => {
    const { get, panel, image, point } = lesson();
    for (const bad of [{ x: -1 }, { y: Infinity }, { id:'../../' }, { description: {} }, { label:'' }]) {
      panel.explore.points = [{ ...point, ...bad }];
      expect(get()).toBeNull();
    }
    panel.explore.points = [point, point];
    expect(get()).toBeNull();
    panel.explore.points = [point];
    image.data.annotations = { challengeActive: true };
    expect(get()).toBeNull();
    image.data.annotations = { imageOverrides: { 0: 'replacement' } };
    expect(get()).toBeNull();
    delete image.data.annotations;
    panel.imageUrl += 'changed';
    expect(get()).toBeNull();
  });

  it('does not steal focus in focusLessonStudy when a native dialog is open', () => {
    const focusStudy = scope.AlloModules.ResourceContext.focusLessonStudy;
    const root = document.createElement('div');
    root.id = 'allo-resource';
    const prompt = document.createElement('p');
    prompt.dataset.studyPrompt = '0';
    const box = { top: 20, bottom: 60, left: 0, right: 300, width: 300, height: 40 };
    prompt.getClientRects = () => [box];
    prompt.getBoundingClientRect = () => box;
    root.append(prompt);
    const dlg = document.createElement('dialog');
    dlg.setAttribute('open', '');
    const closeBtn = document.createElement('button');
    dlg.append(closeBtn);
    document.body.append(root, dlg);
    closeBtn.focus();
    const origRaf = globalThis.requestAnimationFrame;
    globalThis.requestAnimationFrame = fn => { fn(); return 0; };
    try {
      const stop = focusStudy({ target: { type: 'sentence-frames', index: 0 } });
      expect(document.activeElement).toBe(closeBtn);
      stop?.();
    } finally {
      globalThis.requestAnimationFrame = origRaf;
      dlg.remove();
      root.remove();
    }
  });
});
