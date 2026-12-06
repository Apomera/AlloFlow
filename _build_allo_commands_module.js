#!/usr/bin/env node
/**
 * Builder for allo_commands_module.js — same pattern as
 * _build_onboarding_coach_module.js. Compiles the JSX source via esbuild
 * and wraps it in the AlloModules registration IIFE.
 */
const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const ROOT = __dirname;
const SOURCE = path.join(ROOT, 'allo_commands_source.jsx');
const OUTPUT = path.join(ROOT, 'allo_commands_module.js');
const MIRROR = path.join(ROOT, 'desktop/web-app', 'public', 'allo_commands_module.js');
const TMP = path.join(ROOT, '_tmp_allo_commands_entry.jsx');

if (!fs.existsSync(SOURCE)) { console.error('Source not found:', SOURCE); process.exit(1); }
const source = fs.readFileSync(SOURCE, 'utf-8');
const recognitionTools = fs.readFileSync(path.join(ROOT, 'school_store_recognition.js'), 'utf8');
const setupGuide = fs.readFileSync(path.join(ROOT, 'school_store_setup_guide.js'), 'utf8');
const entry = `/* global React */\n\n${source}\n\nwindow.__alloCommandsExports = { AlloCommandPalette, AlloCommandProgress, buildAlloCommands, getCommandAudience, getCommandAvailability, getLocalCommandInsights, mergeCommandProgressItems, scoreCommand, getCommandSuggestions, getCommandContextSummary, getCommandClarification, getCommandCompletionActions, validateCommandSuggestion, routeUtterance, executeCommand, cancelCommand, runCommandById, findReadingMatches, normalizeReadingRequest, readingMatchReasons, readingMatchWhyText, createVoiceLoop, looksMultiStep, getCommandContract, sanitizeCommandParams, validateCommandParams, formatCommandResult, validatePlan, planUtterance, runPlan, LEARNER_COMMAND_RISKS, LEARNER_CONFIRMATION_POLICIES, getLearnerCommandPolicy, createLearnerCommandAdapter, registerCommandScope, listMainVoiceEditableFields, normalizeVoiceEditableFields, resolveVoiceEditableField, parseNamedFieldVoiceUtterance, createNamedFieldCommandAdapter, createTutorialCommandAdapter, createGeneratedResourceCommandAdapter, createLessonWalkthroughCommandAdapter, createLessonViewerCommandAdapter, createCreatorSaveDialogAdapter, createDeliveryReviewDialogAdapter, createExportPreviewDialogAdapter, createTranslateDialogAdapter, createDirectionsComposerAdapter, createConfirmDialogAdapter, createVoiceSettingsDialogAdapter, createTextSettingsDialogAdapter, createPromptDialogAdapter, createStudyTimerDialogAdapter, listActiveCommandScopes, getLearnerContextSnapshot, routeScopedUtterance, createCommandKernel };\n`;
fs.writeFileSync(TMP, entry, 'utf-8');
console.log('[AlloCommands] Compiling allo_commands_source.jsx...');
try {
    execSync(`npx esbuild "${TMP}" --bundle=false --format=esm --jsx=transform --jsx-factory=React.createElement --jsx-fragment=React.Fragment --outfile="${TMP}.compiled.js" --target=es2020`, { cwd: ROOT, stdio: 'inherit' });
} catch (e) { console.error('esbuild failed'); try { fs.unlinkSync(TMP); } catch(_) {} process.exit(1); }
const compiled = fs.readFileSync(TMP + '.compiled.js', 'utf-8')
    .replace(/\/\*.*global.*\*\/\n/g, '')
    .replace(/window\.__alloCommandsExports\s*=\s*\{[^}]+\};?\s*/, '')
    .trim();
fs.unlinkSync(TMP);
fs.unlinkSync(TMP + '.compiled.js');
const outputCode = `/**
 * AlloFlow AlloCommands Module (Agentic AlloBot S0)
 * Auto-generated. Source: allo_commands_source.jsx
 */
(function() {
  'use strict';
  if (typeof window === 'undefined') return;
  if (window.AlloModules && window.AlloModules.AlloCommands) {
    console.log('[CDN] AlloCommands already loaded, skipping');
    return;
  }
  var React = window.React;
  if (!React) { console.error('[AlloCommands] React not found on window'); return; }

${recognitionTools}
${setupGuide}
${compiled}

  window.AlloModules = window.AlloModules || {};
  window.AlloModules.AlloCommands = { _voicePure: { downsampleAudio: downsampleAudio, detectWakeCommand: detectWakeCommand, createVadSegmenter: createVadSegmenter, createBargeDetector: createBargeDetector }, detectNavigationIntent: detectNavigationIntent, modelCache: modelCache, micLevelMonitor: micLevelMonitor, AlloCommandPalette: AlloCommandPalette, AlloCommandProgress: AlloCommandProgress, buildAlloCommands: buildAlloCommands, getCommandAudience: getCommandAudience, getCommandAvailability: getCommandAvailability, getLocalCommandInsights: getLocalCommandInsights, mergeCommandProgressItems: mergeCommandProgressItems, scoreCommand: scoreCommand, getCommandSuggestions: getCommandSuggestions, getCommandContextSummary: getCommandContextSummary, getCommandClarification: getCommandClarification, getCommandCompletionActions: getCommandCompletionActions, validateCommandSuggestion: validateCommandSuggestion, routeUtterance: routeUtterance, executeCommand: executeCommand, cancelCommand, runCommandById: runCommandById, findReadingMatches: findReadingMatches, normalizeReadingRequest: normalizeReadingRequest, readingMatchReasons: readingMatchReasons, readingMatchWhyText: readingMatchWhyText, createVoiceLoop: createVoiceLoop, looksMultiStep: looksMultiStep, getCommandContract: getCommandContract, sanitizeCommandParams: sanitizeCommandParams, validateCommandParams: validateCommandParams, formatCommandResult: formatCommandResult, validatePlan: validatePlan, planUtterance: planUtterance, runPlan: runPlan, LEARNER_COMMAND_RISKS: LEARNER_COMMAND_RISKS, LEARNER_CONFIRMATION_POLICIES: LEARNER_CONFIRMATION_POLICIES, getLearnerCommandPolicy: getLearnerCommandPolicy, createLearnerCommandAdapter: createLearnerCommandAdapter, registerCommandScope: registerCommandScope, listMainVoiceEditableFields: listMainVoiceEditableFields, normalizeVoiceEditableFields: normalizeVoiceEditableFields, resolveVoiceEditableField: resolveVoiceEditableField, parseNamedFieldVoiceUtterance: parseNamedFieldVoiceUtterance, createNamedFieldCommandAdapter: createNamedFieldCommandAdapter, createTutorialCommandAdapter: createTutorialCommandAdapter, createGeneratedResourceCommandAdapter: createGeneratedResourceCommandAdapter, createLessonWalkthroughCommandAdapter: createLessonWalkthroughCommandAdapter, createLessonViewerCommandAdapter: createLessonViewerCommandAdapter, createCreatorSaveDialogAdapter: createCreatorSaveDialogAdapter, createDeliveryReviewDialogAdapter: createDeliveryReviewDialogAdapter, createExportPreviewDialogAdapter: createExportPreviewDialogAdapter, createTranslateDialogAdapter: createTranslateDialogAdapter, createDirectionsComposerAdapter: createDirectionsComposerAdapter, createConfirmDialogAdapter: createConfirmDialogAdapter, createVoiceSettingsDialogAdapter: createVoiceSettingsDialogAdapter, createTextSettingsDialogAdapter: createTextSettingsDialogAdapter, createPromptDialogAdapter: createPromptDialogAdapter, createStudyTimerDialogAdapter: createStudyTimerDialogAdapter, createNotebookDialogAdapter: createNotebookDialogAdapter, createSourceGeneratorDialogAdapter: createSourceGeneratorDialogAdapter, createAuditCloseConfirmAdapter: createAuditCloseConfirmAdapter, createExportMenuDialogAdapter: createExportMenuDialogAdapter, createUrlSourceDialogAdapter: createUrlSourceDialogAdapter, createReadThisPageDialogAdapter: createReadThisPageDialogAdapter, createStudentSignalsDialogAdapter: createStudentSignalsDialogAdapter, createVoiceHelpDialogAdapter: createVoiceHelpDialogAdapter, createProjectSettingsDialogAdapter: createProjectSettingsDialogAdapter, createAiSetupDialogAdapter: createAiSetupDialogAdapter, createHintsNotificationsDialogAdapter: createHintsNotificationsDialogAdapter, createInfoModalDialogAdapter: createInfoModalDialogAdapter, createVisualSupportsDialogAdapter: createVisualSupportsDialogAdapter, createEndSessionPreviewDialogAdapter: createEndSessionPreviewDialogAdapter, createXpProgressDialogAdapter: createXpProgressDialogAdapter, createUdlGuideDialogAdapter: createUdlGuideDialogAdapter, createClassSessionDialogAdapter: createClassSessionDialogAdapter, createLearningHubDialogAdapter: createLearningHubDialogAdapter, createEducatorHubDialogAdapter: createEducatorHubDialogAdapter, createGroupSessionDialogAdapter: createGroupSessionDialogAdapter, createStorybookExportDialogAdapter: createStorybookExportDialogAdapter, listActiveCommandScopes: listActiveCommandScopes, getLearnerContextSnapshot: getLearnerContextSnapshot, routeScopedUtterance: routeScopedUtterance, createCommandKernel: createCommandKernel, classifyCommandIntent: classifyCommandIntent, commandChangesScreen: commandChangesScreen, stripExplicitCommandPrefix: stripExplicitCommandPrefix, commandOfferPrompt: commandOfferPrompt };
  console.log('[CDN] AlloCommands loaded');
})();
`;
fs.writeFileSync(OUTPUT, outputCode, 'utf-8');
fs.writeFileSync(MIRROR, outputCode, 'utf-8');
console.log(`[AlloCommands] Built ${OUTPUT} (${outputCode.split('\n').length} lines)`);
console.log(`[AlloCommands] Mirrored to ${MIRROR}`);
