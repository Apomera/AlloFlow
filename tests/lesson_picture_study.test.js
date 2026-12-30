import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
const React = require('../desktop/web-app/node_modules/react');
const { createRoot } = require('../desktop/web-app/node_modules/react-dom/client');
const { act } = require('../desktop/web-app/node_modules/react-dom/test-utils');
const visualPlan = { layout: 'single', title: 'Water cycle', panels: [{
  id: 'cloud', type: 'image', imageUrl: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/l9sAAAAASUVORK5CYII=',
  caption: 'Water moves through the air.', labels: [{ text:'Vapor', position:'top-left' }]
}] };
let host, root;
beforeAll(() => {
  window.React = global.React = React;
  global.IS_REACT_ACT_ENVIRONMENT = true;
  loadAlloModule('visual_panel_module.js');
});
afterEach(async () => {
  if (root) await act(async () => { root.unmount(); });
  host?.remove();
  host = root = null;
});
async function render(props) {
  if (!root) {
    host = document.body.appendChild(document.createElement('div'));
    root = createRoot(host);
  }
  await act(async () => root.render(React.createElement(window.AlloModules.VisualPanelGrid, {
    visualPlan, t: (key, fallback) => typeof fallback === 'string' ? fallback : key,
    studyPicture: true, isTeacherMode: false, ...props,
  })));
}
const find = selector => host.querySelector(selector);
const click = selector => act(async () => { find(selector).click(); });

describe('Learner picture controls', () => {
  it('keeps independent picture practice local, supports listen and retry and clears on switching points', async () => {
    const a = { image:{pointId:'a',panelIndex:0},label:'Water',description:'A fair test.',x:27,y:45,
      practice:{question:'What should change?',first:'Two things',second:'The water',correctIndex:1,hint:'Test one factor.'} };
    const b = { image:{pointId:'b',panelIndex:0},label:'Light',description:'Sunlight.',x:71,y:62 };
    const lessonStudy = {points:()=>[a,b],usePoint:vi.fn(),travel:vi.fn()};
    const onSpeak = vi.fn();
    await render({lessonStudy,onSpeak});
    await click('[data-lesson-point="0-0"]');
    await click('[data-vp-practice] summary');
    const practice = find('[data-vp-practice]');
    const status = practice.querySelector('[role=status]');
    const button = name => [...practice.querySelectorAll('button')].find(row=>row.textContent.trim()===name);
    expect(status.textContent).toBe('');
    await act(async()=>button('Get a hint').click());
    expect(status.textContent).toBe(a.practice.hint);
    await act(async()=>button('Listen to question').click());
    expect(onSpeak.mock.calls[0][0]).toContain(a.practice.question);
    await act(async()=>button('Two things').click());
    expect(status.textContent).toContain('Try again');
    expect(status.textContent).toContain(a.practice.hint);
    await act(async()=>button('The water').click());
    expect(status.textContent).toContain(a.description);
    expect(button('The water').getAttribute('aria-pressed')).toBe('true');
    await click('[data-lesson-point="0-1"]');
    expect(find('[data-vp-practice]')).toBeFalsy();
    expect(lessonStudy.travel).not.toHaveBeenCalled();
    expect(lessonStudy.usePoint).toHaveBeenCalledTimes(2);
  });

  it('opens on the picture, reads the caption as text, and returns keyboard focus after annotating', async () => {
    const onSpeak = vi.fn();
    await render({ onSpeak });
    const toggle = find('[data-visual-tools-toggle]');
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(find('.visual-grid-controls').hidden).toBe(true);
    expect(find('figcaption > [dir=auto]').textContent).toBe(visualPlan.panels[0].caption);
    expect(find('figcaption button').textContent).not.toContain(visualPlan.panels[0].caption);
    await click('figcaption button');
    expect(onSpeak.mock.calls[0][0]).toBe(visualPlan.panels[0].caption);
    await click('[data-visual-tools-toggle]');
    expect(find('.visual-grid-controls').hidden).toBe(false);
    const button = find('.visual-grid-controls button');
    await act(async () => {
      button.focus();
      button.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles:true, cancelable:true }));
    });
    expect(document.activeElement).toBe(toggle);
    expect(find('.visual-grid-controls').hidden).toBe(true);
  });

  it('uses native choices for the same point, preserves the related destination, and cancels only its own audio', async () => {
    const point = { image:{ panelIndex:0, pointId:'air' }, label:'Air', description:'Look for carbon.', check:{ type:'quiz' } };
    const lessonStudy = { points: () => [point], usePoint:vi.fn(), travel:vi.fn() };
    const props = { lessonStudy, onSpeak:vi.fn(), stopStudyPlayback:vi.fn() };
    await render(props);
    expect(find('[data-vp-link]')).toBeNull();
    expect(lessonStudy.usePoint).not.toHaveBeenCalled();
    await click('button[data-lesson-point]');
    expect(lessonStudy.usePoint).toHaveBeenCalledWith(point);
    expect(find('[role="status"] + .vp-steps')).toBeTruthy();
    expect(find('.vp-note').textContent).toBe(point.description);
    await click('[data-vp-link="check"]');
    expect(lessonStudy.travel).toHaveBeenCalledWith(point, point.check);
    await click('[data-vp-link="listen"]');
    expect(props.onSpeak.mock.calls[0][0]).toBe(point.description);
    await render({ ...props, studyPlaybackId:props.onSpeak.mock.calls[0][1] });
    await click('[data-visual-tools-toggle]');
    expect(props.stopStudyPlayback).toHaveBeenCalledTimes(1);
    expect(find('[data-lesson-point]')).toBeNull();
    await click('[data-visual-tools-toggle]');
    await click('[data-vp-link="listen"]');
    await render({ ...props, studyPlaybackId:'different-view' });
    await click('button[data-lesson-point]');
    expect(props.stopStudyPlayback).toHaveBeenCalledTimes(1);
    expect(find('.vp-note')).toBeNull();
  });

  it('supports arrow, Home/End, and Escape keyboard controls across diagram points', async () => {
    const points = [
      { image:{ panelIndex:0, pointId:'sun' }, label:'Sun', description:'Sunlight powers plants.', check:{ type:'quiz' } },
      { image:{ panelIndex:0, pointId:'plant' }, label:'Plant', description:'Plants make food.', writing:{ type:'sentence-frames' } },
      { image:{ panelIndex:0, pointId:'hawk' }, label:'Hawk', description:'Hawks eat consumers.' },
    ];
    const lessonStudy = { points: () => points, usePoint:vi.fn(), travel:vi.fn() };
    const stopStudyPlayback = vi.fn();
    await render({ lessonStudy, onSpeak:vi.fn(), stopStudyPlayback });
    const btns = [...host.querySelectorAll('button[data-lesson-point]')];
    expect(btns).toHaveLength(3);
    const key = (el, k) => act(async () => {
      el.dispatchEvent(new KeyboardEvent('keydown', { key:k, bubbles:true, cancelable:true }));
    });
    await act(async () => { btns[0].focus(); });
    await key(btns[0], 'ArrowRight');
    expect(document.activeElement).toBe(btns[1]);
    await key(btns[1], 'End');
    expect(document.activeElement).toBe(btns[2]);
    await key(btns[2], 'ArrowRight');
    expect(document.activeElement).toBe(btns[0]);
    await key(btns[0], 'ArrowLeft');
    expect(document.activeElement).toBe(btns[2]);
    await key(btns[2], 'Home');
    expect(document.activeElement).toBe(btns[0]);
    // Open point 0, focus inside its action row, press Escape -> closes note and returns focus to point 0
    await click('button[data-lesson-point="0-0"]');
    expect(find('.vp-note').textContent).toBe(points[0].description);
    const checkBtn = find('[data-vp-link="check"]');
    await act(async () => { checkBtn.focus(); });
    await key(checkBtn, 'Escape');
    expect(find('.vp-note')).toBeNull();
    expect(document.activeElement).toBe(btns[0]);
  });

  it('does not place a stationary target over a moving image', async () => {
    const animated = { ...visualPlan.panels[0], imageUrl:'data:image/gif;base64,R0lGODlhAQABAAAAACw=' };
    const points = vi.fn(() => []);
    await render({ visualPlan:{ panels:[animated] }, lessonStudy:{ points } });
    expect(points).not.toHaveBeenCalled();
    expect(find('.visual-panel-actions').hidden).toBe(false);
  });

  it.each([{ isTeacherMode:true }, { studyPicture:false }, { initialAnnotations:{ challengeActive:true } }])(
    'leaves editing, embedded panels and label challenges intact for %j', async props => {
      await render(props);
      expect(find('[data-visual-tools-toggle]')).toBeNull();
      expect(find('[data-visual-study]')).toBeNull();
      expect(find('.visual-grid-controls')?.hidden).not.toBe(true);
    });

  it('auto-reveals a filtered-out tiered writing prompt on study-link arrival and labels See diagram with the point name', async () => {
    loadAlloModule('view_sentence_frames_module.js');
    const ViewSentenceFrames = window.AlloModules.SentenceFramesView;
    const generatedContent = {
      id: 'sf-tiered',
      type: 'sentence-frames',
      title: 'Explain It',
      data: {
        mode: 'list',
        items: [
          { tier: 'emerging', text: 'Plants use ____ to grow.' },
          { tier: 'bridging', text: 'Because ____ enters leaves, biomass increases.' }
        ]
      }
    };
    const link1 = { label: 'Air entering stomata', image: { type: 'image', resourceRef: 'pic-1', panelIndex: 0, pointIndex: 0 } };
    const baseProps = {
      generatedContent,
      isTeacherMode: false,
      studentResponses: {},
      handleStudentInput: vi.fn(),
      t: (k, fb) => (typeof fb === 'string' ? fb : k),
      lessonStudy: {
        visit: null,
        target: null,
        forItem: idx => (idx === 1 ? link1 : null),
        travel: vi.fn()
      }
    };
    if (!root) {
      host = document.body.appendChild(document.createElement('div'));
      root = createRoot(host);
    }
    await act(async () => root.render(React.createElement(ViewSentenceFrames, baseProps)));
    expect(host.querySelectorAll('[data-study-prompt]')).toHaveLength(2);
    const picBtn = host.querySelector('[data-scaffolds-picture="1"]');
    expect(picBtn?.getAttribute('aria-label')).toBe('See diagram: Air entering stomata');
    // Filter to Emerging only -> prompt 1 (bridging) is hidden
    await click('[data-tier-filter="emerging"]');
    expect(host.querySelectorAll('[data-study-prompt]')).toHaveLength(1);
    expect(host.querySelector('[data-study-prompt="1"]')).toBeNull();
    // Arrive via study link targeting prompt 1 -> tier filter resets to All automatically
    await act(async () => root.render(React.createElement(ViewSentenceFrames, {
      ...baseProps,
      lessonStudy: {
        ...baseProps.lessonStudy,
        visit: { target: { type: 'sentence-frames', index: 1 } },
        target: { type: 'sentence-frames', index: 1 }
      }
    })));
    expect(host.querySelectorAll('[data-study-prompt]')).toHaveLength(2);
    expect(host.querySelector('[data-study-prompt="1"]')).not.toBeNull();
    // Manual tier filtering afterward still works without snapping back
    await click('[data-tier-filter="emerging"]');
    expect(host.querySelectorAll('[data-study-prompt]')).toHaveLength(1);
  });
});
