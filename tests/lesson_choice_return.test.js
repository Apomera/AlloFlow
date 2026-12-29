import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';

// Exercise the host's actual successful-open callbacks and the route planner
// together. A link returned by an old navigator is not a fresh choice.
const host = readFileSync('AlloFlowANTI.txt', 'utf8');
const route = new Function('ResourceContext', readFileSync('lesson_navigation_helpers.js','utf8') +
  '\nreturn lessonRouteFor;')({});
const callbacks = new Function('environment', `
  const { filteredHistory, generatedContent, directionsChoiceOrigin, currentLessonVisit, currentStudyVisit,
    setStudyVisit, setLessonVisit, setDirectionsChoiceOrigin, handleRestoreView } = environment;
  const showDirectionsComposer = false, allowStudy = true, studyReady = true, studyScope = 'scope';
  const getArtifactInstanceId = item => item._artifactInstanceId;
  const getArtifactResponseId = item => item.id;
  const activeResponseId = generatedContent.id;
  const setDirectionsProgress = () => {};
  const window = {AlloModules:{InstructionalContext:environment.api,ResourceContext:{lessonStudyFor: props => props}}};
  ${host.slice(host.indexOf('  const directionsOrderIds ='), host.indexOf('  const lessonEvidence = noteScope'))}
  return { lessonNavigation, lessonStudy, followLessonReadingVersion };
`);

function exercise() {
  const guide = {type:'directions',id:'board'};
  const quiz = {type:'quiz',id:'question'};
  const reading = {type:'simplified',id:'case',_artifactInstanceId:'case-1'};
  const picture = {type:'image',id:'diagram'};
  const filteredHistory = [guide,quiz,reading,picture];
  const choice = row => ({ directionId:guide.id, resourceId:row.id, label:'Read the case' });
  const state = {filteredHistory, currentLessonVisit:null, currentStudyVisit:null, directionsChoiceOrigin:null,
    setStudyVisit:vi.fn(value => { state.currentStudyVisit = value; }),
    setLessonVisit:vi.fn(value => { state.currentLessonVisit = typeof value === 'function' ? value(state.currentLessonVisit) : value; }),
    setDirectionsChoiceOrigin:vi.fn(value => { state.directionsChoiceOrigin = typeof value === 'function' ? value(state.directionsChoiceOrigin) : value; }),
    handleRestoreView:vi.fn()
  };
  const open = (from, to, purpose, accept = true) => {
    const {lessonNavigation,lessonStudy} = callbacks({...state, generatedContent:from});
    if (typeof purpose === 'string') {
      const plan = route(filteredHistory,filteredHistory.indexOf(from),{...lessonNavigation,
        read:() => ({choiceBoardView:{rule:'one'}})});
      lessonNavigation.open(to,plan.destination(to,purpose,{sentence:'112'}),purpose,plan.guide);
    } else lessonStudy.open(to,purpose);
    if (!accept) return;
    state.handleRestoreView.mock.lastCall[1].onDirectionsOpen();
    // Same cleanup as the independent-visit guard in the app.
    if (state.directionsChoiceOrigin?.resourceId !== to.id) state.directionsChoiceOrigin = null;
  };
  return {state, choice, open, guide, quiz, reading, picture};
}

describe('Back to directions after using a reference', () => {
  it('restores the exact choice only after the reader actually reopens', () => {
    const {state, choice, open, reading, picture} = exercise();
    state.directionsChoiceOrigin = choice(reading);
    open(reading,picture,'illustration');
    expect(state.directionsChoiceOrigin).toBeNull();
    open(picture,reading,'return',false);
    expect(state.setDirectionsChoiceOrigin).not.toHaveBeenCalled();
    open(picture,reading,'return');
    expect(state.directionsChoiceOrigin).toEqual(choice(reading));
    expect(state.currentLessonVisit.focus).toEqual({sentence:'112'});
  });

  it('keeps a choice across two nested returns without adding it to the middle reading', () => {
    const {state, choice, open, quiz, reading, picture} = exercise();
    state.directionsChoiceOrigin = choice(quiz);
    open(quiz,reading,'explore');
    open(reading,picture,'illustration');
    open(picture,reading,'return');
    expect(state.directionsChoiceOrigin).toBeNull();
    open(reading,quiz,'return');
    expect(state.directionsChoiceOrigin).toEqual(choice(quiz));
  });

  it('forgets the previous choice on ordinary navigation and never transfers it to a replacement', () => {
    for (const path of ['step','replace','remove-board']) {
      const {state, choice, open, reading, picture} = exercise();
      state.directionsChoiceOrigin = choice(reading);
      open(reading,picture,'illustration');
      if (path === 'replace') reading._artifactInstanceId = 'case-2';
      if (path === 'remove-board') state.filteredHistory.shift();
      open(picture,reading,path === 'replace' ? 'explore' : path === 'step' ? 'step' : 'return');
      expect(state.setDirectionsChoiceOrigin).not.toHaveBeenCalled();
    }
  });

  it('also restores the choice on a direct diagram-to-check round trip', () => {
    const {state, choice, open, quiz, picture} = exercise();
    state.directionsChoiceOrigin = choice(picture);
    open(picture,quiz,{origin:{type:'image'},target:{type:'quiz'},returning:false});
    expect(state.directionsChoiceOrigin).toBeNull();
    open(quiz,picture,{origin:null,target:{type:'image'},returning:true});
    expect(state.directionsChoiceOrigin).toEqual(choice(picture));
  });

  it('carries the choice between versions of one captured text, clearing the old sentence focus', () => {
    const {state, choice, reading} = exercise();
    const context = { AlloModules:{} };
    new Function('window',readFileSync('instructional_context_module.js','utf8'))(context);
    const api = context.AlloModules.InstructionalContext;
    const original = api.createSupportedReading('A source passage.',{id:reading.id});
    Object.assign(reading,original);
    const version = {...reading, id:'other', _artifactInstanceId:'copy', data:'A second version.',
      instructionalText:{role:'supplemental',form:'adapted'}};
    const changed = {...version,sourceSnapshot:api.createSourceSnapshot('Different facts.')};
    const other = {...version,unitId:'another-lesson'};
    state.filteredHistory.push(version,changed,other);
    state.directionsChoiceOrigin = choice(reading);
    state.currentLessonVisit = {scope:'scope',guide:'guide',focus:{sentence:'42'},destination:reading.id};
    const follow = row => callbacks({...state,generatedContent:row, api}).followLessonReadingVersion;
    for (const invalid of [other,changed,{...version}]) follow(reading)(invalid);
    expect(state.setDirectionsChoiceOrigin).not.toHaveBeenCalled();
    expect(state.setLessonVisit).not.toHaveBeenCalled();
    follow(reading)(version);
    expect(state.directionsChoiceOrigin).toEqual(choice(version));
    expect(state.currentLessonVisit).toEqual({scope:'scope',guide:'guide',focus:null,destination:'copy'});
    const pane = document.createElement('div');
    pane.id = 'allo-resource';
    const control = document.createElement('button');
    control.dataset.readingVersion = 'original';
    pane.append(control);
    document.body.append(pane);
    try {
      control.focus();
      follow(version)(reading);
      expect(state.directionsChoiceOrigin).toEqual(choice(reading));
      expect(state.currentLessonVisit.focus).toEqual({readingVersion:'original'});
    } finally {
      pane.remove();
    }
  });

  it('keeps each return tied to its own guide and activity instance', () => {
    for (const replacement of ['board','diagram']) {
      const {state, choice, open, guide, quiz, picture} = exercise();
      state.directionsChoiceOrigin = choice(picture);
      open(picture,quiz,{origin:{type:'image'},target:{type:'quiz'},returning:false});
      const swapped = replacement === 'board' ? guide : picture;
      swapped._artifactInstanceId = 'different-copy';
      open(quiz,picture,{origin:null,target:{type:'image'},returning:true});
      expect(state.setDirectionsChoiceOrigin).not.toHaveBeenCalled();
    }
  });
});
