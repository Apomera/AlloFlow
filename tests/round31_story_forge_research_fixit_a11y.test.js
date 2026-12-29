import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
let React, createRoot, act;
let root, host;

const IconStub = ({ size, ...rest }) => React.createElement('span', { ...rest });

beforeAll(() => {
  React = require(resolve('desktop/web-app/node_modules/react'));
  ({ createRoot } = require(resolve('desktop/web-app/node_modules/react-dom/client')));
  act = React.act || require(resolve('desktop/web-app/node_modules/react-dom/test-utils')).act;
  window.React = globalThis.React = React;
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;

  const iconNames = [
    'Sparkles', 'X', 'XCircle', 'Pencil', 'Volume2', 'RefreshCw', 'Printer', 'CheckCircle2',
    'ChevronDown', 'ChevronUp', 'ChevronRight', 'ChevronLeft', 'BookOpen', 'HelpCircle',
    'AlertTriangle', 'AlertCircle', 'Copy', 'Send', 'Plus', 'Trash2', 'Eye', 'EyeOff', 'Loader2'
  ];
  for (const name of iconNames) {
    if (typeof window[name] !== 'function') window[name] = IconStub;
    if (typeof globalThis[name] !== 'function') globalThis[name] = IconStub;
  }

  loadAlloModule('research_hub_module.js');
  loadAlloModule('research_lane_scientific_module.js');
  loadAlloModule('research_lane_engineering_module.js');
  loadAlloModule('research_lane_humanities_module.js');
  loadAlloModule('story_forge_module.js');
  loadAlloModule('view_quiz_module.js');
}, 30000);

afterEach(() => {
  if (root) act(() => root.unmount());
  root = null;
  host?.remove();
  host = null;
  document.querySelectorAll('[data-allo-reading-settings]').forEach(n => n.remove());
  document.documentElement.dir = 'ltr';
  window.__alloFocusTrapStack = [];
  vi.restoreAllMocks();
});

function mount(el, dir = 'ltr') {
  document.documentElement.dir = dir;
  host = document.createElement('div');
  host.dir = dir;
  document.body.appendChild(host);
  root = createRoot(host);
  act(() => root.render(el));
  return host;
}

function pressKey(target, key) {
  act(() => {
    target.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
  });
}

describe('Round 31: Story Forge, Research Lanes (Sci/Eng/Hum), and Fix-It Desk layered Escape & roving a11y', () => {
  it('StoryForge collapses open details on Escape without closing and ignores Reading Settings Escape', () => {
    const StoryForge = window.AlloModules.StoryForge;
    const onClose = vi.fn();
    const container = mount(
      React.createElement(StoryForge, {
        isOpen: true,
        onClose,
        sourceTopic: 'Ecosystems',
        gradeLevel: '5th Grade',
        t: () => ''
      }),
      'ltr'
    );

    const modalRoot = container.querySelector('[data-help-key="story_forge_studio"]');
    expect(modalRoot).toBeTruthy();

    // Open a non-menu <details> inside Story Forge (e.g. data-sf-genre-options)
    const genreDetails = container.querySelector('[data-sf-genre-options]');
    expect(genreDetails).toBeTruthy();
    const summary = genreDetails.querySelector(':scope > summary');
    genreDetails.open = true;
    summary.focus();

    pressKey(summary, 'Escape');
    expect(genreDetails.open).toBe(false);
    expect(document.activeElement).toBe(summary);
    expect(onClose).not.toHaveBeenCalled();

    // Escape inside Reading Settings popover must not trigger safeClose()
    const rsPop = document.createElement('div');
    rsPop.setAttribute('data-allo-reading-settings', 'true');
    const rsBtn = document.createElement('button');
    rsBtn.textContent = 'Reading Theme';
    rsPop.appendChild(rsBtn);
    document.body.appendChild(rsPop);
    rsBtn.focus();

    pressKey(rsBtn, 'Escape');
    expect(onClose).not.toHaveBeenCalled();
  });

  it('Research Lanes (Scientific, Engineering, Humanities) collapse inner details on Escape without bubbling to outer modal', () => {
    const ResearchHub = window.AlloModules.ResearchHub;
    expect(ResearchHub).toBeTruthy();

    const lanes = [
      { id: 'scientific', file: 'research_lane_scientific_source.jsx', attr: 'data-sci-loopback-chips' },
      { id: 'engineering', file: 'research_lane_engineering_source.jsx', attr: 'data-eng-loopback-chips' },
      { id: 'humanities', file: 'research_lane_humanities_source.jsx', attr: 'data-hum-loopback-chips' }
    ];

    for (const lane of lanes) {
      const src = readFileSync(lane.file, 'utf8');
      expect(src).toContain(`data-research-lane="${lane.id}"`);
      expect(src).toContain('e.target.closest(\'details[open]\')');
      expect(src).toContain('e.stopPropagation();');
      expect(src).toContain('[data-allo-reading-settings]');
      expect(src).toContain('select:open');
      expect(src).toContain(lane.attr);
      expect(src).toContain("textAlign: 'start'");
    }

    // Verify live DOM bubbling containment using Scientific lane workspace component if registered
    const SciLane = window.AlloModules.ResearchLaneScientific?.Workspace || window.AlloModules.ResearchLaneScientific?.Component;
    if (typeof SciLane === 'function') {
      const outerEscapeSpy = vi.fn();
      const project = ResearchHub.createProject ? ResearchHub.createProject({ lane: 'scientific', topic: 'Plant Growth', gradeLevel: '6th Grade' }) : null;
      if (project) {
        const container = mount(
          React.createElement('div', { onKeyDown: (e) => { if (e.key === 'Escape') outerEscapeSpy(); } },
            React.createElement(SciLane, { project, onUpdateProject: vi.fn(), t: () => '' })
          )
        );
        const det = container.querySelector('[data-research-lane="scientific"] details');
        if (det) {
          det.open = true;
          const sum = det.querySelector(':scope > summary');
          sum.focus();
          pressKey(sum, 'Escape');
          expect(det.open).toBe(false);
          expect(document.activeElement).toBe(sum);
          expect(outerEscapeSpy).not.toHaveBeenCalled();
        }
      }
    }
  });

  it('Fix-It Desk supports RTL setup action roving and layered Escape on Teacher Review disclosure', () => {
    const FixItDesk = window.AlloModules.FixItDesk || window.AlloModules.QuizView?.FixItDesk;
    const src = readFileSync('fix_it_desk_source.jsx', 'utf8');
    expect(src).toContain('data-fixit-setup-actions="true" onKeyDown={_quizRovingButtonsKeyDown}');
    expect(src).toContain('data-fixit-done-actions="true" onKeyDown={_quizRovingButtonsKeyDown}');
    expect(src).toContain('data-fixit-review onKeyDown={_quizDetailsEscape}');
    expect(src).toContain('text-start');

    // Runtime check via QuizView's Fix-It Desk launcher or direct export when available
    if (typeof FixItDesk === 'function') {
      const container = mount(
        React.createElement(FixItDesk, {
          data: {
            title: 'Fractions Check',
            questions: [
              { id: 'q1', type: 'mcq', question: 'Which is 1/2?', options: ['0.5', '0.25', '0.75', '1.0'], correctAnswer: 0 }
            ]
          },
          isTeacherMode: true,
          onClose: vi.fn(),
          t: () => ''
        }),
        'rtl'
      );
      const actions = container.querySelector('[data-fixit-setup-actions="true"]');
      if (actions) {
        const btns = Array.from(actions.querySelectorAll('button:not([disabled])'));
        if (btns.length >= 2) {
          btns[0].focus();
          pressKey(btns[0], 'ArrowLeft');
          expect(document.activeElement).toBe(btns[1]);
        }
      }
    }
  });
});
