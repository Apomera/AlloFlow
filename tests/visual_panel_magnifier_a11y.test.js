// @vitest-environment jsdom
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const React = require('../desktop/web-app/node_modules/react');
const { createRoot } = require('../desktop/web-app/node_modules/react-dom/client');
const { act } = React;

const PHOTO = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aSuoAAAAASUVORK5CYII=';

let VisualPanelGrid;

beforeAll(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  window.React = React;
  window.AlloModules = window.AlloModules || {};
  // Load freshly compiled visual_panel_module.js after build, or evaluate current build.
  delete window.__visualPanelModuleLoaded;
  new Function(readFileSync('visual_panel_module.js', 'utf8'))();
  VisualPanelGrid = window.AlloModules.VisualPanelGrid;
  // Stub HTMLDialogElement.showModal / close in jsdom if missing.
  if (typeof HTMLDialogElement !== 'undefined') {
    if (!HTMLDialogElement.prototype.showModal) {
      HTMLDialogElement.prototype.showModal = function () { this.setAttribute('open', ''); };
    }
    if (!HTMLDialogElement.prototype.close) {
      HTMLDialogElement.prototype.close = function () { this.removeAttribute('open'); };
    }
  }
});

let host, root;
afterEach(() => {
  act(() => { root?.unmount(); });
  host?.remove();
  host = null;
  root = null;
  vi.restoreAllMocks();
});

function renderMagnifierHost(dir = 'ltr') {
  document.documentElement.dir = dir;
  host = document.createElement('div');
  host.dir = dir;
  document.body.appendChild(host);
  root = createRoot(host);

  const points = [
    { image: { panelIndex: 0, pointIndex: 0, pointId: 'p1' }, label: 'Roots', description: 'Absorb water.', x: 20, y: 80, imageHash: 'h1' },
    { image: { panelIndex: 0, pointIndex: 1, pointId: 'p2' }, label: 'Stem', description: 'Carries water.', x: 50, y: 50, imageHash: 'h1' },
    { image: { panelIndex: 0, pointIndex: 2, pointId: 'p3' }, label: 'Leaf', description: 'Makes food.', x: 80, y: 20, imageHash: 'h1' },
  ];
  const lessonStudy = {
    points: idx => (idx === 0 ? points : []),
    target: null,
    returnTo: null,
    travel: vi.fn(),
    usePoint: vi.fn(),
  };
  const visualPlan = {
    layout: 'single',
    title: 'Plant Diagram',
    panels: [{ id: 'panel-1', type: 'image', imageUrl: PHOTO, alt: 'A plant diagram', caption: 'Parts of a plant', labels: [] }],
  };

  act(() => {
    root.render(React.createElement(VisualPanelGrid, {
      visualPlan,
      isTeacherMode: false,
      studyPicture: true,
      lessonStudy,
    }));
  });

  const enlarge = host.querySelector('[data-vp-enlarge]');
  expect(enlarge).toBeTruthy();
  act(() => { enlarge.click(); });
  const dialog = host.querySelector('[data-vp-large][open]');
  expect(dialog).toBeTruthy();
  return { enlarge, dialog };
}

describe('PictureMagnifier keyboard accessibility', () => {
  it('keeps keyboard focus inside zoom controls when reaching 300% or 100% limits', () => {
    const rafSpy = vi.spyOn(window, 'requestAnimationFrame').mockImplementation(cb => { cb(0); return 1; });
    const { dialog } = renderMagnifierHost();
    const [zoomOut, zoomIn] = dialog.querySelectorAll('header button');
    const output = dialog.querySelector('header output');
    expect(output.textContent).toBe('150%');

    // Zoom in to 300%: 150 -> 200 -> 250 -> 300
    zoomIn.focus();
    act(() => { zoomIn.click(); });
    act(() => { zoomIn.click(); });
    act(() => { zoomIn.click(); });
    expect(output.textContent).toBe('300%');
    expect(zoomIn.disabled).toBe(true);
    expect(document.activeElement).toBe(zoomOut);

    // Zoom out to 100%: 300 -> 250 -> 200 -> 150 -> 100
    act(() => { zoomOut.click(); });
    act(() => { zoomOut.click(); });
    act(() => { zoomOut.click(); });
    act(() => { zoomOut.click(); });
    expect(output.textContent).toBe('100%');
    expect(zoomOut.disabled).toBe(true);
    expect(document.activeElement).toBe(zoomIn);
    expect(rafSpy).toHaveBeenCalled();
  });

  it('supports +, -, and 0 keyboard zoom shortcuts on the pan viewport', () => {
    const { dialog } = renderMagnifierHost();
    const pan = dialog.querySelector('.vp-pan');
    const output = dialog.querySelector('header output');
    pan.focus();
    act(() => { pan.dispatchEvent(new KeyboardEvent('keydown', { key: '+', bubbles: true, cancelable: true })); });
    expect(output.textContent).toBe('200%');
    act(() => { pan.dispatchEvent(new KeyboardEvent('keydown', { key: '=', bubbles: true, cancelable: true })); });
    expect(output.textContent).toBe('250%');
    act(() => { pan.dispatchEvent(new KeyboardEvent('keydown', { key: '0', bubbles: true, cancelable: true })); });
    expect(output.textContent).toBe('150%');
    act(() => { pan.dispatchEvent(new KeyboardEvent('keydown', { key: '-', bubbles: true, cancelable: true })); });
    expect(output.textContent).toBe('100%');
  });

  it('supports Arrow, Home, and End navigation across points in LTR and RTL', () => {
    const { dialog } = renderMagnifierHost('ltr');
    const buttons = [...dialog.querySelectorAll('.vp-points button')];
    expect(buttons).toHaveLength(3);
    act(() => { buttons[0].focus(); });
    act(() => { buttons[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true })); });
    expect(document.activeElement).toBe(buttons[1]);
    act(() => { buttons[1].dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true, cancelable: true })); });
    expect(document.activeElement).toBe(buttons[2]);
    act(() => { buttons[2].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true })); });
    expect(document.activeElement).toBe(buttons[0]);
    act(() => { buttons[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true, cancelable: true })); });
    expect(document.activeElement).toBe(buttons[2]);
    act(() => { buttons[2].dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true, cancelable: true })); });
    expect(document.activeElement).toBe(buttons[0]);
  });

  it('reverses ArrowLeft and ArrowRight point navigation in RTL mode', () => {
    const { dialog } = renderMagnifierHost('rtl');
    const buttons = [...dialog.querySelectorAll('.vp-points button')];
    buttons[0].style.direction = 'rtl';
    buttons[1].style.direction = 'rtl';
    act(() => { buttons[0].focus(); });
    act(() => { buttons[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true, cancelable: true })); });
    expect(document.activeElement).toBe(buttons[1]);
    act(() => { buttons[1].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true })); });
    expect(document.activeElement).toBe(buttons[0]);
  });

  it('returns focus to the enlarge trigger on Escape', () => {
    const { enlarge, dialog } = renderMagnifierHost();
    act(() => { dialog.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })); });
    expect(host.querySelector('[data-vp-large][open]')).toBeNull();
    expect(document.activeElement).toBe(enlarge);
  });
});

describe('PicturePractice and PictureObservation keyboard accessibility', () => {
  it('supports Arrow/Home/End navigation across practice choices and Ctrl+Enter save on observations', () => {
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
    const saveNote = vi.fn();
    const point = {
      image: { panelIndex: 0, pointIndex: 0, pointId: 'p1', panelId: 'panel-1' },
      label: 'Roots',
      description: 'Absorb water.',
      x: 20,
      y: 80,
      imageHash: 'h1',
      practice: {
        question: 'What do roots take in?',
        first: 'Water',
        second: 'Sunlight',
        correctIndex: 0,
        hint: 'Roots grow underground.',
      },
    };
    const evidence = {
      context: 'ctx-1',
      cards: [],
      full: false,
      Shelf: () => null,
      observation: () => ({ id: 'obs-1', saved: '', save: saveNote }),
    };
    const lessonStudy = {
      points: idx => (idx === 0 ? [point] : []),
      target: { panelIndex: 0, pointId: 'p1' },
      returnTo: null,
      evidence,
      travel: vi.fn(),
      usePoint: vi.fn(),
    };
    const visualPlan = {
      layout: 'single',
      title: 'Plant Diagram',
      panels: [{ id: 'panel-1', type: 'image', imageUrl: PHOTO, alt: 'A plant diagram', caption: 'Parts', labels: [] }],
    };

    act(() => {
      root.render(React.createElement(VisualPanelGrid, {
        visualPlan,
        isTeacherMode: false,
        studyPicture: true,
        lessonStudy,
      }));
    });

    const practiceChoices = [...host.querySelectorAll('[data-vp-practice] [role="group"] button')];
    expect(practiceChoices).toHaveLength(2);
    act(() => { practiceChoices[0].focus(); });
    act(() => { practiceChoices[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true })); });
    expect(document.activeElement).toBe(practiceChoices[1]);
    act(() => { practiceChoices[1].dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true, cancelable: true })); });
    expect(document.activeElement).toBe(practiceChoices[0]);
    act(() => { practiceChoices[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true, cancelable: true })); });
    expect(document.activeElement).toBe(practiceChoices[1]);

    const textarea = host.querySelector('[data-evidence-input]');
    expect(textarea).toBeTruthy();
    const nativeSetter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set;
    act(() => {
      nativeSetter.call(textarea, 'Roots branch out in soil.');
      textarea.dispatchEvent(new Event('input', { bubbles: true }));
    });
    act(() => {
      textarea.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', ctrlKey: true, bubbles: true, cancelable: true }));
    });
    expect(saveNote).toHaveBeenCalledWith('Roots branch out in soil.');
  });

  it('bubbles Escape from a closed PictureObservation summary to PictureGuide and navigates [data-vp-key] labels with arrows', () => {
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
    const point = {
      image: { panelIndex: 0, pointIndex: 0, pointId: 'p1', panelId: 'panel-1' },
      label: 'Roots',
      description: 'Absorb water.',
      x: 20,
      y: 80,
      imageHash: 'h1',
    };
    const evidence = {
      context: 'ctx-2',
      cards: [],
      full: false,
      Shelf: () => null,
      observation: () => ({ id: 'obs-2', saved: '', save: vi.fn() }),
    };
    const lessonStudy = {
      points: idx => (idx === 0 ? [point] : []),
      target: { panelIndex: 0, pointId: 'p1' },
      returnTo: null,
      evidence,
      travel: vi.fn(),
      usePoint: vi.fn(),
    };
    const visualPlan = {
      layout: 'single',
      title: 'Plant Diagram',
      panels: [{
        id: 'panel-1',
        type: 'image',
        imageUrl: PHOTO,
        alt: 'A plant diagram',
        caption: 'Parts',
        labels: [
          { text: 'Root', anchorX: 20, anchorY: 80 },
          { text: 'Stem', anchorX: 50, anchorY: 50 },
          { text: 'Leaf', anchorX: 70, anchorY: 20 },
        ],
      }],
    };

    act(() => {
      root.render(React.createElement(VisualPanelGrid, {
        visualPlan,
        isTeacherMode: false,
        studyPicture: true,
        lessonStudy,
      }));
    });

    // Closed PictureObservation summary: Escape should bubble to PictureGuide and deselect the point.
    const obsDetails = host.querySelector('[data-evidence-picture]');
    const obsSummary = obsDetails?.querySelector('summary');
    expect(obsDetails?.open).toBe(false);
    expect(host.querySelector('[data-lesson-point="0-0"]').getAttribute('aria-pressed')).toBe('true');
    act(() => { obsSummary.focus(); });
    act(() => { obsSummary.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })); });
    expect(host.querySelector('[data-lesson-point="0-0"]').getAttribute('aria-pressed')).toBe('false');
    expect(document.activeElement).toBe(host.querySelector('[data-lesson-point="0-0"]'));

    // Open Picture labels key: ArrowDown/End/Home navigate label buttons, Escape closes and focuses summary.
    const keyDetails = host.querySelector('[data-vp-key]');
    expect(keyDetails).toBeTruthy();
    act(() => { keyDetails.open = true; });
    const labelBtns = [...keyDetails.querySelectorAll('ul button')];
    expect(labelBtns).toHaveLength(3);
    act(() => { labelBtns[0].focus(); });
    act(() => { labelBtns[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true })); });
    expect(document.activeElement).toBe(labelBtns[1]);
    act(() => { labelBtns[1].dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true, cancelable: true })); });
    expect(document.activeElement).toBe(labelBtns[2]);
    act(() => { labelBtns[2].dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true, cancelable: true })); });
    expect(document.activeElement).toBe(labelBtns[0]);
    act(() => { labelBtns[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })); });
    expect(keyDetails.open).toBe(false);
    expect(document.activeElement).toBe(keyDetails.querySelector('summary'));
  });

  it('provides 44px touch targets and Escape collapse on Self-Test peek labels', () => {
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
    const visualPlan = {
      layout: 'single',
      title: 'Cell Diagram',
      panels: [{
        id: 'panel-peek',
        type: 'image',
        imageUrl: PHOTO,
        alt: 'A cell diagram',
        caption: 'Cell',
        labels: [{ text: 'Nucleus', position: 'top-left' }],
      }],
    };
    act(() => {
      root.render(React.createElement(VisualPanelGrid, {
        visualPlan,
        isTeacherMode: false,
      }));
    });
    // Toggle Hide Labels (self-test peek mode).
    const hideLabelsBtn = [...host.querySelectorAll('button')].find(b => /labels/i.test(b.textContent || ''));
    expect(hideLabelsBtn).toBeTruthy();
    act(() => { hideLabelsBtn.click(); });
    const peek = host.querySelector('[data-vp-peek-label="0-0"]');
    expect(peek).toBeTruthy();
    const peekSummary = peek.querySelector('summary');
    expect(peekSummary.style.minHeight).toBe('44px');
    act(() => { peek.open = true; peekSummary.focus(); });
    act(() => { peekSummary.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })); });
    expect(peek.open).toBe(false);
    expect(document.activeElement).toBe(peekSummary);
  });
});
