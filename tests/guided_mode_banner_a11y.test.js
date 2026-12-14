import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import { sliceBetween } from './helpers/anchored_slice.js';

const source = fs.readFileSync('view_guided_mode_banner_source.jsx', 'utf8');
const component = sliceBetween(source, 'function GuidedModeBanner', null, { file: 'view_guided_mode_banner_source.jsx' });

describe('Guided Mode banner accessibility', () => {
  it('names the persistent banner region and uses non-submitting controls', () => {
    expect(component).toContain('className="allo-guided-banner" role="region" aria-label=');
    expect(component.match(/<button\b/g)?.length).toBeGreaterThan(10);
    expect(component).not.toMatch(/<button(?![^>]*\btype=)/);
  });

  // L9/N1 (2026-08-16). Aaron: "if you were just looking at that as a novice, you
  // might have no idea what should I actually click on". The instruction used to render
  // ELEVENTH in the banner body, below a three-box journey grid, an estimate chip row
  // and four collapsed disclosures. It leads now. This test pins the order, because the
  // fix is entirely an ordering fix and a later edit could quietly undo it.
  it('puts the one next action above every orientation panel', () => {
    const body = sliceBetween(component, '{!isCollapsed && <div id="guided-banner-details">', null, { file: 'view_guided_mode_banner_source.jsx' });
    const stepLabel = body.indexOf("{step.label || (t('guided.complete')");
    const action = body.indexOf('{step.action && (');
    const focusButton = body.indexOf("t('guided.focus_tool')");
    const journeyGrid = body.indexOf('className="allo-guided-journey-context"');
    const estimateChips = body.indexOf("aria-label={t('guided.estimate_label')");
    const planNavigation = body.indexOf('className="allo-guided-focus-more allo-guided-collapsible"');
    const resourceShelf = body.indexOf('className="allo-guided-resource-shelf allo-guided-collapsible"');

    for (const [name, index] of Object.entries({ stepLabel, action, focusButton, journeyGrid, estimateChips, planNavigation, resourceShelf })) {
      expect(index, `missing anchor: ${name}`).toBeGreaterThanOrEqual(0);
    }
    expect(stepLabel).toBeLessThan(action);
    expect(action).toBeLessThan(focusButton);
    expect(focusButton).toBeLessThan(planNavigation);
    expect(focusButton).toBeLessThan(resourceShelf);
    // Orientation detail is inside the Plan & navigation disclosure, not above the action.
    expect(journeyGrid).toBeGreaterThan(planNavigation);
    expect(estimateChips).toBeGreaterThan(planNavigation);
    expect(action).toBeLessThan(journeyGrid);
    expect(action).toBeLessThan(estimateChips);
  });

  // Only ONE thing may draw the eye at a time. The cue is the ring the host paints on
  // the tool card itself; nothing inside the banner may compete with it.
  it('adds no second attention animation inside the banner', () => {
    const body = sliceBetween(component, '{!isCollapsed && <div id="guided-banner-details">', null, { file: 'view_guided_mode_banner_source.jsx' });
    expect(body).not.toMatch(/animate-pulse|animate-bounce|animate-ping/);
  });

  it('represents collapsible detail panels as disclosures rather than tabs', () => {
    expect(component).toContain('role="group" aria-label={t(\'guided.detail_tablist\')');
    expect(component).toContain('id="gd-detail-how" aria-expanded={infoTab === \'how\'} aria-controls="gd-panel-how"');
    expect(component).toContain('id="gd-detail-example" aria-expanded={infoTab === \'example\'} aria-controls="gd-panel-example"');
    expect(component).toContain('role="region" id="gd-panel-how" aria-labelledby="gd-detail-how"');
    expect(component).toContain('role="region" id="gd-panel-example" aria-labelledby="gd-detail-example"');
    expect(component).not.toContain('role="tablist"');
    expect(component).not.toContain('role="tab"');
    expect(component).not.toContain('role="tabpanel"');
  });

  it('exposes expanded state and control relationships for auxiliary panels', () => {
    expect(component).toContain('aria-expanded={showPicker} aria-controls="guided-step-picker"');
    expect(component).toContain('id="guided-step-picker" role="group"');
    expect(component).toContain('aria-expanded={showGuidedTip} aria-controls="guided-about-panel"');
    expect(component).toContain('id="guided-about-panel" role="region" aria-label=');
  });

  it('reduces all banner and dialog animation when requested', () => {
    expect(component).toContain('@media (prefers-reduced-motion: reduce)');
    expect(component).toContain('.allo-guided-banner *,.allo-guided-dialog *');
    expect(component).toContain('transition-duration:.01ms !important');
  });

  it('styles the real target instead of rendering a detached fixed overlay', () => {
    expect(component).toContain(':where(.allo-guided-target,[data-allo-guided-target="true"]){outline:3px solid');
    expect(component).toContain(':where(.allo-guided-target,[data-allo-guided-target="true"]){animation:none !important}');
    expect(component).not.toContain('className="allo-guided-ring"');
    expect(component).not.toContain("position: 'fixed', top: guidedRect.top");
  });

  it('reports one-based phase progress and distinguishes completed phases', () => {
    expect(component).toContain('aria-valuenow={currentPhaseIndex + 1}');
    expect(component).toContain('aria-valuemin={1}');
    expect(component).toContain("(t('guided.step_of') || 'Step {current} of {total}').replace");
    expect(component).toContain('effectiveSkippedIds.includes(item.id)');
    expect(component).toContain("const phaseState = phaseIndex === currentPhaseIndex");
  });

  it('allows the action controls to wrap in narrow or translated layouts', () => {
    expect(component).toContain("display: 'flex', gap: '8px', flexWrap: 'wrap'");
  });
  it('names phase context and delivery choices and preserves required milestones', () => {
    expect(component).toContain('aria-label={t(\'guided.phase_context\')');
    expect(component).toContain("'Phase {current} of {total}'");
    expect(component).toContain('role="region" aria-labelledby="guided-delivery-title"');
    expect(component).toContain("aria-label={t('guided.delivery_options_label')");
    expect(component).toContain("const locked = s.id === 'source-input' || s.id === 'directions' || s.id === 'package-deliver' || s.id === '_final'");
    expect(component).toContain('role="heading" aria-level={3}');
  });
});

describe('Guided Mode banner follow-up safeguards', () => {
  it('declares localization keys for every Guided step and localizes non-English success state', () => {
    expect(component).toContain('const GUIDED_STEP_I18N_KEYS = {');
    expect(component).toContain("'directions': ['directions.title', 'directions.subtitle']");
    expect(component).toContain("'package-deliver': ['tour.fullpack_title', 'tour.fullpack_text']");
    expect(component).toContain("'_final': ['tour.fullpack_title', 'tour.fullpack_text']");
    expect(component).toContain("return localizeStep(sourceStep, 'label') + ' ✓'");
  });

  it('makes AI planning labeled, reviewable, privacy-aware, and explicitly applied', () => {
    expect(component).toContain('role="dialog" aria-modal="true" aria-labelledby="guided-ai-planner-title"');
    expect(component).toContain('ref={_aiPlannerDialogRef}');
    expect(component).toContain("if (event.key === 'Escape')");
    expect(component).toContain("document.body.style.overflow = 'hidden'");
    expect(component).toContain('htmlFor="guided-ai-goal"');
    expect(component).toContain('id="guided-ai-goal"');
    expect(component).toContain('maxLength={1200}');
    expect(component).toContain("aria-label={t('guided.ai_plan_portability_group')");
    expect(component).toContain('accept=".json,application/json"');
    expect(component).toContain('htmlFor="guided-ai-context-languages"');
    expect(component).toContain('htmlFor="guided-ai-context-devices"');
    expect(component).toContain('htmlFor="guided-ai-context-notes"');
    expect(component).toContain('aria-pressed={classroomContext.supports.includes(option.id)}');
    expect(component).toContain('aria-labelledby="guided-phase-checkpoint-title"');
    expect(component).toContain("t('guided.ai_plan_privacy')");
    expect(component).toContain("t('guided.ai_plan_steps_title')");
    expect(component).toContain('role="log" aria-live="polite"');
    expect(component).toContain('htmlFor="guided-ai-refinement"');
    expect(component).toContain('maxLength={500}');
    expect(component).toContain('aria-labelledby="guided-ai-roadmap-title"');
    expect(component).toContain('aria-label={t(\'guided.ai_plan_phase_roadmap\')');
    expect(component).toContain('aria-labelledby="guided-ai-questions-title"');
    expect(component).toContain("getAiPlannerQuestions([goal, ...classroomContextLines()].join(' ')).filter");
    expect(component).toContain('aria-labelledby="guided-ai-readiness-title"');
    expect(component).toContain('aria-live="polite"');
    expect(component).toContain('allo-guided-planning-actions');
    expect(component).toContain('htmlFor="guided-ai-save-name"');
    expect(component).toContain('pendingDeleteSavedAiPlanId');
    expect(component).toContain('onClick={applyAiPlan}');
    expect(component).toContain('pendingAiPlanApply');
    expect(component).toContain("localStorage.setItem('allo_guided_planner_draft'");
    expect(component).toContain("pendingPlannerClose ? 'guided-planner-close-title'");
    expect(component).toContain('aria-labelledby="guided-planner-recovery-title"');
    expect(component).toContain('aria-labelledby="guided-ai-changes-title"');
    expect(component).toContain("requestAiGuidedPlan('best-judgment')");
    expect(component).toContain('estimateAiPlanMinutes(next)');
    expect(component).toContain('aiPlanResourceLabels.length');
    expect(component).toContain('allo-guided-stage-nav');
    expect(component).toContain("aria-current={aiPlannerStage === stageId ? 'step' : undefined}");
    expect(component).toContain('role="alertdialog" aria-modal="true"');
    expect(component).toContain('inert={plannerConfirmationOpen');
    expect(component).toContain("plannerSaveState === 'saving'");
    expect(component).toContain('undoAiPlannerChange');
    expect(component).toContain('restoreOriginalAiPlan');
    expect(component).toContain('allo-guided-edit-chip');
    expect(component).toContain('100dvh');
    expect(component).toContain('safe-area-inset-bottom');
  });
  it('provides a named completion summary and a progress-preserving Save & exit action', () => {
    expect(component).toContain('role="list" aria-label={t(\'guided.summary_label\')');
    expect(component).toContain('completedCount');
    expect(component).toContain('skippedCount');
    expect(component).toContain("t('guided.save_and_exit') || 'Save & exit'");
  });
});
describe('Guided Mode resilience and responsive safeguards', () => {
  it('suspends its target highlight behind modal surfaces and supports forced colors', () => {
    expect(component).toContain('body:has([aria-modal="true"]) :where(.allo-guided-target,[data-allo-guided-target="true"])');
    expect(component).toContain('animation-play-state:paused!important');
    expect(component).toContain('@media (forced-colors:active)');
    expect(component).toContain('outline:3px solid Highlight!important');
  });

  it('exposes a persistent compact disclosure and step estimates', () => {
    expect(component).toContain('aria-expanded={!isCollapsed} aria-controls="guided-banner-details"');
    expect(component).toContain('id="guided-banner-details"');
    expect(component).toContain('allo_guided_ui_state');
    expect(component).toContain("aria-label={t('guided.estimate_label') || 'Step estimate'}");
    expect(component).toContain('estimatedRemainingMinutes');
    expect(component).toContain('allo-guided-lesson-brief');
    expect(component).toContain('activeStepReason');
  });

  it('provides direct step navigation and comfortable touch targets', () => {
    expect(component).toContain('id="guided-step-jump"');
    expect(component).toContain('.allo-guided-banner button,.allo-guided-banner select{min-height:40px}');
    expect(component).toContain('disabled={guidedBusy}');
    expect(component).toContain("t('guided.advanced_navigation')");
    expect(component).toContain('className="allo-guided-phase-rail" role="progressbar"');
    expect(component).toContain('activePhaseDefinitions.map((phase, phaseIndex)');
  });
  it('announces recoverable errors and source changes', () => {
    expect(component).toContain('{guidedStepError && (');
    expect(component).toContain('<div role="alert"');
    expect(component).toContain('onClick={retryGuidedStep}');
    expect(component).toContain('{sourceStale && (');
  });
  it('focuses phase transitions and makes import preview and launchpad discoverable', () => {
    expect(component).toContain('ref={_phaseCheckpointRef} tabIndex={-1} role="status" aria-live="polite"');
    expect(component).toContain('ref={_phaseNoticeRef} tabIndex={-1} role="status"');
    expect(component).toContain('phaseCheckpointReady');
    expect(component).toContain('pendingPlanImport');
    expect(component).toContain('guided-import-preview-title');
    expect(component).toContain('Import selected plans');
    expect(component).toContain('guided-launchpad-title');
    expect(component).toContain('role="region" aria-labelledby="guided-launchpad-title"');
  });
  it('declutters the active step by tucking examples & Ask Guide inside More options and moving Customize/About to a quiet utility footer', () => {
    const body = sliceBetween(component, '{!isCollapsed && <div id="guided-banner-details">', null, { file: 'view_guided_mode_banner_source.jsx' });
    const progressBar = body.indexOf('className="allo-guided-step-progress"');
    const stepCard = body.indexOf('className="allo-guided-step-card"');
    const planNavigation = body.indexOf('className="allo-guided-focus-more allo-guided-collapsible"');
    const detailHow = body.indexOf('id="gd-detail-how"');
    const detailExample = body.indexOf('id="gd-detail-example"');
    const askGuide = body.indexOf('className="allo-guided-ask allo-guided-collapsible"');
    const resourceShelf = body.indexOf('className="allo-guided-resource-shelf allo-guided-collapsible"');
    const utilityFooter = body.indexOf('className="allo-guided-utility-footer"');
    const customizeBtn = body.indexOf('data-help-key="guided_customize"');
    const aboutBtn = body.indexOf('data-help-key="guided_step_help"');

    expect(progressBar).toBeGreaterThan(-1);
    expect(progressBar).toBeLessThan(stepCard);
    expect(stepCard).toBeLessThan(planNavigation);
    expect(detailHow).toBeGreaterThan(planNavigation);
    expect(detailExample).toBeGreaterThan(planNavigation);
    expect(askGuide).toBeGreaterThan(planNavigation);
    expect(askGuide).toBeLessThan(resourceShelf);
    expect(utilityFooter).toBeGreaterThan(resourceShelf);
    expect(customizeBtn).toBeGreaterThan(utilityFooter);
    expect(aboutBtn).toBeGreaterThan(utilityFooter);
  });
});
