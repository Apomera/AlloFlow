import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { indexOfOrThrow } from './helpers/anchored_slice.js';

const require = createRequire(import.meta.url);
const engine = require('../concept_quest_engine.js');
const solo = require('../concept_quest_solo_engine.js');
const questions = count => Array.from({ length: count }, (_, index) => ({
  type: 'mcq', question: 'Item ' + (index + 1), concept: 'Concept ' + (index % 4),
  options: ['Right ' + index, 'Wrong ' + index], correctIndex: 0,
}));
const ROUTE = ['room-2', 'room-5', 'room-6', 'room-7', 'room-8'];
const ABILITIES = ['analyze', 'explain', 'connect', 'question'];
const room = quest => engine.getRoom(quest, quest.currentRoomId);
const round = (quest, students, share) => {
  const right = Math.round(students * share);
  return engine.resolveBattle(quest, Object.fromEntries(Array.from({ length: students }, (_, index) => {
    const key = room(quest).challenge.correctIndex;
    return ['student-' + index, { abilityId: ABILITIES[index % 4], answerIndex: index < right ? key : 1 - key, turnKey: engine.getTurnKey(quest) }];
  })));
};
const playClass = (count, students, share) => {
  let quest = engine.createSession({ questions: questions(count) });
  const perRoom = {};
  let lowest = quest.party.hp;
  for (const id of ROUTE) {
    const travel = engine.resolveTravel(quest, {}, id);
    expect(travel.error).toBeUndefined();
    quest = travel.quest;
    perRoom[id] = 0;
    while (quest.phase === 'battle' && perRoom[id] < 80) {
      quest = round(quest, students, share).quest;
      perRoom[id] += 1;
      lowest = Math.min(lowest, quest.party.hp);
    }
    if (quest.phase === 'defeat') break;
  }
  return { quest, perRoom, lowest };
};

describe('Concept Quest class balance', () => {
  it('gives a large class the same odds as a small group at the same accuracy', () => {
    for (const students of [4, 8, 12, 20, 28]) {
      for (const count of [8, 20, 30]) {
        const strong = playClass(count, students, 0.75);
        expect([students, count, strong.quest.phase]).toEqual([students, count, 'complete']);
        // Success is no longer free: missed answers cost the party something.
        expect(strong.lowest).toBeLessThan(strong.quest.party.maxHp);
        const struggling = playClass(count, students, 0.25);
        expect([students, count, struggling.quest.phase]).toEqual([students, count, 'defeat']);
      }
    }
  });

  it('shares damage across a class instead of adding every student up', () => {
    const start = engine.resolveTravel(engine.createSession({ questions: questions(4) }), {}, 'room-2').quest;
    const damage = [4, 12, 28].map(students => round(start, students, 0.75).summary.damage);
    expect(Math.max(...damage) - Math.min(...damage)).toBeLessThanOrEqual(2);
  });

  it('leaves groups of three or fewer at full strength', () => {
    const start = engine.resolveTravel(engine.createSession({ questions: questions(4) }), {}, 'room-2').quest;
    const key = room(start).challenge.correctIndex;
    const result = engine.resolveBattle(start, Object.fromEntries(['a', 'b'].map(uid => [uid, { abilityId: 'analyze', answerIndex: key, turnKey: engine.getTurnKey(start) }])));
    expect(result.summary.damage).toBe(6);
  });

  it('strikes back in proportion to missed answers', () => {
    const start = engine.resolveTravel(engine.createSession({ questions: questions(8) }), {}, 'room-2').quest;
    const health = share => round(start, 8, share).summary.incoming;
    expect(health(0)).toBe(room(start).enemy.attack);
    expect(health(0.75)).toBeLessThan(health(0));
    expect(round(start, 1, 1).summary.incoming).toBe(0);
  });

  it('starts a longer class quest with more party health and leaves solo unchanged', () => {
    const health = count => engine.createSession({ questions: questions(count) }).party;
    expect(health(5)).toMatchObject({ hp: 14, maxHp: 14 });
    expect(health(30)).toMatchObject({ hp: 34, maxHp: 34 });
    expect(solo.createSession(engine, { data: { questions: questions(30) } }).party).toMatchObject({ hp: 14, maxHp: 14 });
  });
});

describe('Concept Quest question pacing', () => {
  it.each([10, 15, 20, 30])('spreads %i class questions across the route instead of the boss', count => {
    const { quest, perRoom } = playClass(count, 12, 1);
    expect(quest.phase).toBe('complete');
    expect(engine.coverage(quest).complete).toBe(true);
    expect(perRoom['room-8']).toBeLessThanOrEqual(Math.max(3, Math.ceil(count / 4)));
  });

  it.each([10, 15, 20, 30])('spreads %i solo questions and wears the boss down with every correct answer', count => {
    let quest = solo.createSession(engine, { data: { questions: questions(count) } });
    let atBoss = 0;
    for (const id of ROUTE) {
      quest = solo.travel(engine, quest, id).quest;
      while (quest.phase === 'battle') {
        const before = room(quest).enemy.hp;
        const result = solo.resolveTurn(engine, quest, { roleId: 'analyst', abilityId: 'analyze', response: { answerIndex: 0 } });
        expect(result.error).toBeUndefined();
        quest = result.quest;
        expect(engine.getRoom(quest, id).enemy.hp).toBeLessThan(before);
        if (id === 'room-8') atBoss += 1;
      }
    }
    expect(quest.phase).toBe('complete');
    expect(solo.coverage(quest)).toMatchObject({ total: count, attempted: count, remaining: 0 });
    expect(atBoss).toBeLessThanOrEqual(Math.max(3, Math.ceil(count / 4)));
    expect(quest.party.hp).toBe(14);
  });

  it('keeps short assessments at the original encounter health', () => {
    const quest = engine.createSession({ questions: questions(5) });
    expect(quest.rooms.filter(entry => entry.enemy).map(entry => entry.enemy.hp)).toEqual([9, 6, 9, 6, 9, 18]);
    expect(quest.rooms.every(entry => !entry.enemy || entry.enemy.questions === 0)).toBe(true);
  });

  it('explains a limited hit, and lets a teacher soften an ordinary encounter to end it early', () => {
    let quest = engine.resolveTravel(engine.createSession({ questions: questions(20) }), {}, 'room-2').quest;
    const limited = round(quest, 12, 1);
    expect(limited.summary.held).toBe(true);
    expect(limited.quest.lastRound.encounterRule).toContain('guards 3 more question(s)');
    for (let press = 0; press < 5; press += 1) quest = engine.adjustEncounter(quest, 'enemy', -3).quest;
    expect(room(quest).enemy.hp).toBe(1);
    expect(round(quest, 12, 1).quest.phase).toBe('explore');
  });

  it('spreads written responses the same way without inventing damage', () => {
    let quest = solo.createSession(engine, { data: { questions: Array.from({ length: 20 }, (_, index) => ({ type: 'short-answer', question: 'Explain ' + index, expectedAnswer: 'Evidence' })) } });
    const turns = {};
    for (const id of ROUTE) {
      quest = solo.travel(engine, quest, id).quest;
      turns[id] = 0;
      while (quest.phase === 'battle') {
        const result = solo.resolveTurn(engine, quest, { roleId: 'analyst', abilityId: 'analyze', response: { text: 'My own reasoning here', guideRevealed: true, selfReview: 'understood' } });
        expect(result.error).toBeUndefined();
        quest = result.quest; turns[id] += 1;
      }
    }
    expect(quest.phase).toBe('complete');
    expect(Object.values(turns)).toEqual([4, 4, 4, 4, 4]);
    expect(quest.solo.history.every(entry => entry.damage === 0)).toBe(true);
  });

  it('still finishes adventures saved before encounters carried a question count', () => {
    let quest = solo.createSession(engine, { data: { questions: questions(12) } });
    quest = { ...quest, rooms: quest.rooms.map(entry => { if (!entry.enemy) return entry; const enemy = { ...entry.enemy, hp: entry.kind === 'boss' ? 12 : 6, maxHp: entry.kind === 'boss' ? 12 : 6 }; delete enemy.questions; return { ...entry, enemy }; }) };
    for (const id of ROUTE) {
      quest = solo.travel(engine, quest, id).quest;
      let turns = 0;
      while (quest.phase === 'battle' && turns++ < 40) quest = solo.resolveTurn(engine, quest, { roleId: 'analyst', abilityId: 'analyze', response: { answerIndex: 0 } }).quest;
    }
    expect(quest.phase).toBe('complete');
  });
});

describe('Concept Quest card', () => {
  it('is named Concept Quest in Assess so it is not mistaken for Adventure mode', () => {
    const source = readFileSync('view_quiz_source.jsx', 'utf8');
    const descPos = indexOfOrThrow(source, "quiz.concept_quest_card_description", { file: 'view_quiz_source.jsx' });
    const cardStart = source.lastIndexOf('<div', descPos - 600);
    const cardEnd = indexOfOrThrow(source, 'data-open-concept-quest-solo', { file: 'view_quiz_source.jsx' });
    const card = source.slice(cardStart, cardEnd);
    expect(card).toContain("quizCopy('concept_quest.title', 'Concept Quest')");
    expect(/role-playing adventure|RPG adventure/i.test(source)).toBe(false);
  });
});
