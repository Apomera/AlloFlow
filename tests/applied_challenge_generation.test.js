import { beforeAll, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { loadAlloModule } from './setup.js';
const source = readFileSync('generate_dispatcher_source.jsx', 'utf8');
const start = source.indexOf("} else if (type === 'applied-challenge') {");
const end = source.indexOf("} else if (type === 'memory-aid') {", start);
if (start < 0 || end < 0) throw Error('Applied challenge generation branch missing');
const body = source.slice(start + "} else if (type === 'applied-challenge') {".length, end);
// The branch reads handleGenerate's own `_seed` local: run the real statement that derives it,
// with the real normalizeGenerationSeed cut from the same source.
const seedFnFrom = source.indexOf('function normalizeGenerationSeed(type, raw) {');
const seedFnTo = source.indexOf('function isIndependentGenerationSeed(', seedFnFrom);
const seedFrom = source.indexOf('let _seed;');
const seedTo = source.indexOf("const _blankStart = _seed?.kind === 'blank';", seedFrom);
if (seedFnFrom < 0 || seedFnTo < 0 || seedFrom < 0 || seedTo < 0) throw Error('The _seed derivation (normalizeGenerationSeed + let _seed) is missing');
// Module-level reviver the branch passes to JSON.parse (a missing name there is swallowed by the branch's own parse catch).
const reviverFrom = source.indexOf('const _GD_SAFE_JSON_REVIVER = ');
if (reviverFrom < 0) throw Error('_GD_SAFE_JSON_REVIVER definition missing');
const seedPrelude = source.slice(reviverFrom, source.indexOf('\n', reviverFrom)) + '\n' + source.slice(seedFnFrom, seedFnTo) + "const type = 'applied-challenge';" + source.slice(seedFrom, seedTo);
const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;
const execute = new AsyncFunction('deps', `const {setIsProcessing,setActiveView,switchView,generatedContent,_isolatedContext,configOverride,appliedChallengeSelectionMode,appliedChallengeFamily,appliedChallengeAgencyMode,appliedChallengeScope,appliedChallengeCustomInstructions,appliedChallengePlan,usesLocalTextBackend,localExcerpt,textToProcess,effectiveGrade,effectiveLanguage,sourceTopic,languageDirective,standardsDirective,interestsDirective,dokDirective,effCustomInstructions,callGemini,setGenerationTaskProgress,parseJsonLenient,cleanJson,warnLog}=deps;let content,metaInfo;${seedPrelude}${body};return {content,metaInfo};`);
beforeAll(() => { window.React = window.React || {}; loadAlloModule('applied_challenge_module.js'); });
const complete = () => ({ title: 'Garden water decision', family: 'decide', brief: { context: 'Compare watering approaches for a fictional school garden.', drivingQuestion: 'Which approach should we test first?', seedDirection: 'Apply infiltration and runoff.', lockedLessonFacts: ['Water infiltrates soil.', 'Water may run off.'], factSources: [{ text: 'Water infiltrates soil.', sourceQuote: 'Water infiltrates soil.' }, { text: 'Water may run off.', sourceQuote: 'Water may run off.' }], criteria: ['Use lesson evidence.'], constraints: ['Use classroom materials.'], deliverable: 'A recommendation and a check.' }, supports: { frameStarter: 'How could we ___?', parallelExample: { context: 'Comparing library return systems', move: 'Compare both options against the same criteria.', whyItHelps: 'Make the tradeoff clear.' } }, workspace: { response: 'MODEL MUST NOT AUTHOR STUDENT WORK' } });
function deps(responses, overrides={}) { return { setIsProcessing:vi.fn(),setActiveView:vi.fn(),switchView:true,generatedContent:null,_isolatedContext:false,configOverride:{},appliedChallengeSelectionMode:'auto',appliedChallengeFamily:'decide',appliedChallengeAgencyMode:'progressive',appliedChallengeScope:'compact',appliedChallengeCustomInstructions:'',appliedChallengePlan:{learningTarget:'Explain infiltration',availableTime:'20 minutes',materials:'Trays and water',sourceSelection:'Water infiltrates soil. Water may run off.',supportLevel:'example'},usesLocalTextBackend:false,localExcerpt:(s,n)=>s.slice(0,n),textToProcess:'LONG PREFIX NOT SELECTED',effectiveGrade:'6th Grade',effectiveLanguage:'English',sourceTopic:'Water movement',languageDirective:'Write in English',standardsDirective:'',interestsDirective:'',dokDirective:'',effCustomInstructions:'',callGemini:vi.fn(async()=>JSON.stringify(responses.shift())),setGenerationTaskProgress:vi.fn(),parseJsonLenient:JSON.parse,cleanJson:x=>x,warnLog:vi.fn(),...overrides }; }
describe('Applied challenge generation integration',()=>{
 it('repairs an incomplete draft once and keeps teacher settings and learner ownership',async()=>{
  const d=deps([{},complete()]);const {content}=await execute(d);
  expect(d.callGemini).toHaveBeenCalledTimes(2);expect(d.callGemini.mock.calls[1][0]).toContain('Required fixes:');
  const prompt=d.callGemini.mock.calls[0][0];expect(prompt).toContain('Explain infiltration');expect(prompt).toContain('20 minutes');expect(prompt).toContain('Trays and water');expect(prompt).not.toContain('LONG PREFIX NOT SELECTED');
  expect(content.plan).toMatchObject({learningTarget:'Explain infiltration',supportLevel:'example',sourceSelection:''});expect(content.sourceExcerpt).toBe(d.appliedChallengePlan.sourceSelection);expect(content.workspace.response).toBe('');expect(content.workspace.workingQuestion).toBe('');expect(content.workspace.questionAccepted).toBe(false);expect(content.brief.factVerified).toBe(false);expect(content.brief.factSources[0].id).toMatch(/^fact-/);
 });
 it('fails with actionable guidance after one unsuccessful repair',async()=>{const d=deps([{},{}]);await expect(execute(d)).rejects.toThrow('Try a focused lesson excerpt');expect(d.callGemini).toHaveBeenCalledTimes(2);});
 it('keeps question ownership independent from parallel support',async()=>{const d=deps([complete()],{configOverride:{appliedChallengeAgencyMode:'student-framed'}});const {content}=await execute(d);expect(content.brief.drivingQuestion).toBe('');expect(content.supports.parallelExample.move).toBeTruthy();expect(content.workspace.workingQuestion).toBe('');});
 it('uses explicit batch settings without adopting ambient teacher settings',async()=>{const d=deps([complete()],{_isolatedContext:true,configOverride:{appliedChallengeFamily:'investigate',appliedChallengeSelectionMode:'manual',appliedChallengePlan:{learningTarget:'Batch target',supportLevel:'independent'}}});const {content}=await execute(d);expect(content.family).toBe('investigate');expect(content.plan.learningTarget).toBe('Batch target');expect(content.plan.materials).toBe('');expect(content.plan.supportLevel).toBe('independent');});
});
