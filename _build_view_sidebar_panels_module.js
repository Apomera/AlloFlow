#!/usr/bin/env node
/**
 * Build the sidebar shell and its on-demand activity panels from one JSX source.
 */

const { execSync } = require('child_process');
const { transformSync } = require('esbuild');
const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const SOURCE = path.join(ROOT, 'view_sidebar_panels_source.jsx');
const OUTPUT = path.join(ROOT, 'view_sidebar_panels_module.js');
const DEPLOY_OUT = path.join(ROOT, 'desktop/web-app', 'public', 'view_sidebar_panels_module.js');

function writeSidebarFile(file, contents) {
  for (let attempt = 0; attempt < 12; attempt++) {
    try { fs.writeFileSync(file, contents, 'utf8'); return; }
    catch (error) {
      if (attempt === 11 || !['EBUSY', 'EPERM', 'UNKNOWN'].includes(error.code)) throw error;
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 80 * (attempt + 1));
    }
  }
}

// Keep the authoring source together, but ship expansion-only controls separately.
const activityNames = ['DbqPanel', 'TimelinePanel', 'ConceptSortPanel', 'BrainstormPanel'];
const activityHelpers = 'useAiTextAvailable, SIDEBAR_PANEL_UI, ResourceCustomInstructions, _spAiKindUsable, AiSetupNotice, Sparkles, ArrowRight, Plus, X, RefreshCw';
const practiceNames = ['QuizPanel', 'MathPanel', 'GlossaryPanel'];
const practiceHelpers = 'useAiTextAvailable, SIDEBAR_PANEL_UI, ResourceCustomInstructions, AiSetupNotice, Sparkles, ArrowRight, Settings2, ChevronDown, CheckCircle, BookOpen, ListOrdered, ImageIcon, FileText, useBuiltInDictionaryChoice, _spIsEnglish, Ban, BuiltInDictionaryOption, _spSafeJsonReviver';

function splitSidebar(source) {
  const { program } = require('@babel/parser').parse(source, { plugins: ['jsx'] });
  const moved = [];
  function extract(names) {
    const nodes = program.body.filter(n =>
      (n.type === 'FunctionDeclaration' && names.includes(n.id.name)) ||
      (n.type === 'VariableDeclaration' && n.declarations.length === 1 && names.includes(n.declarations[0].id.name)));
    if (nodes.length !== names.length) throw Error('Missing sidebar declaration in ' + names.join(', '));
    moved.push(...nodes);
    return nodes.map(n => source.slice(n.start, n.end)).join('\n');
  }
  const activities = extract(activityNames);
  const practice = extract([...practiceNames, 'CountInput', 'ASSESSMENT_PRESET_STORAGE_KEY', 'loadAssessmentPresets', 'persistAssessmentPresets']);
  for (const n of moved.sort((a, b) => b.start - a.start)) source = source.slice(0, n.start) + source.slice(n.end);
  return { shell: source, activities, practice };
}

function buildSidebarActivitiesModule(source) {
  return buildGroup(splitSidebar(source).activities, 'SidebarActivities', activityNames, activityHelpers);
}

function buildSidebarPracticeModule(source) {
  return buildGroup(splitSidebar(source).practice, 'SidebarPractice', practiceNames, practiceHelpers);
}

function buildGroup(source, group, names, helpers) {
  const compiled = transformSync(source, {
    loader: 'jsx', format: 'esm', target: 'es2020',
  }).code;
  return `(function() {
'use strict';
if (typeof window === 'undefined' || !window.React) return;
const modules = window.AlloModules;
if (!modules || !modules.SidebarPanels || modules.${group}) return;
const React = window.React;
const { ${helpers} } = modules.SidebarPanels.activityHelpers;
${compiled}
modules.${group} = { ${names.join(', ')} };
})();
`;
}

function buildSidebarPanelsModule(source) {
  source = splitSidebar(source).shell;
  const sharedSettings = fs.readFileSync(path.join(ROOT, 'view_adventure_settings_source.jsx'), 'utf8');
  const compiled = transformSync('/* global React */\n' + sharedSettings + '\n' + source, {
    loader: 'jsx', format: 'esm', jsxFactory: 'React.createElement',
    jsxFragment: 'React.Fragment', target: 'es2020',
  }).code.replace(/\/\*.*global.*\*\/\n/g, '').trim();

const outputCode = `(function() {
'use strict';
if (typeof window === 'undefined') return;
if (window.AlloModules && window.AlloModules.ViewSidebarPanelsModule) { console.log('[CDN] ViewSidebarPanelsModule already loaded, skipping'); return; }
var React = window.React || (typeof React !== 'undefined' ? React : null);
if (!React) return;
var ReactDOM = window.ReactDOM;
var useState = React.useState;
var useEffect = React.useEffect;
var useRef = React.useRef;
var useMemo = React.useMemo;
var useCallback = React.useCallback;
var useContext = React.useContext;
var Fragment = React.Fragment;
var warnLog = (typeof window !== 'undefined' && window.warnLog) || console.warn.bind(console);
var debugLog = (typeof window !== 'undefined' && (window.__alloDebugLog || window.debugLog)) || function(){};
var _lazyIcon = function (name) {
  return function (props) {
    var I = window.AlloIcons && window.AlloIcons[name];
    return I ? React.createElement(I, props) : null;
  };
};
var AlertCircle = _lazyIcon('AlertCircle');
var ArrowRight = _lazyIcon('ArrowRight');
var Ban = _lazyIcon('Ban');
var BookOpen = _lazyIcon('BookOpen');
var CheckCircle = _lazyIcon('CheckCircle');
var CheckCircle2 = _lazyIcon('CheckCircle2');
var ChevronDown = _lazyIcon('ChevronDown');
var ChevronUp = _lazyIcon('ChevronUp');
var Download = _lazyIcon('Download');
var ExternalLink = _lazyIcon('ExternalLink');
var FileText = _lazyIcon('FileText');
var Flag = _lazyIcon('Flag');
var Globe = _lazyIcon('Globe');
var Heart = _lazyIcon('Heart');
var History = _lazyIcon('History');
var ImageIcon = _lazyIcon('ImageIcon');
var Layout = _lazyIcon('Layout');
var Link = _lazyIcon('Link');
var ListOrdered = _lazyIcon('ListOrdered');
var Lock = _lazyIcon('Lock');
var MessageSquare = _lazyIcon('MessageSquare');
var MonitorPlay = _lazyIcon('MonitorPlay');
var Palette = _lazyIcon('Palette');
var PenTool = _lazyIcon('PenTool');
var Plus = _lazyIcon('Plus');
var RefreshCw = _lazyIcon('RefreshCw');
var Search = _lazyIcon('Search');
var Settings = _lazyIcon('Settings');
var Settings2 = _lazyIcon('Settings2');
var Smile = _lazyIcon('Smile');
var Sparkles = _lazyIcon('Sparkles');
var X = _lazyIcon('X');
${compiled}
window.AlloModules = window.AlloModules || {};
window.AlloModules.AdventurePanel = (typeof AdventurePanel !== 'undefined') ? AdventurePanel : null;
window.AlloModules.SimplifiedPanel = (typeof SimplifiedPanel !== 'undefined') ? SimplifiedPanel : null;
window.AlloModules.ReadingSourceChoice = (typeof ReadingSourceChoice !== 'undefined') ? ReadingSourceChoice : null;
window.AlloModules.UniversalSettingsPanel = (typeof UniversalSettingsPanel !== 'undefined') ? UniversalSettingsPanel : null;
window.AlloModules.MathPanel = lazySidebarActivity('MathPanel', 'Math', 'SidebarPractice');
window.AlloModules.DbqPanel = lazySidebarActivity('DbqPanel', 'DBQ');
window.AlloModules.TimelinePanel = lazySidebarActivity('TimelinePanel', 'Timeline');
window.AlloModules.ConceptSortPanel = lazySidebarActivity('ConceptSortPanel', 'Concept Sort');
window.AlloModules.BrainstormPanel = lazySidebarActivity('BrainstormPanel', 'Brainstorm');
window.AlloModules.SourceInputPanel = (typeof SourceInputPanel !== 'undefined') ? SourceInputPanel : null;
window.AlloModules.GlossaryPanel = lazySidebarActivity('GlossaryPanel', 'Glossary', 'SidebarPractice');
window.AlloModules.QuizPanel = lazySidebarActivity('QuizPanel', 'Quiz', 'SidebarPractice');
window.AlloModules.ImagePanel = (typeof ImagePanel !== 'undefined') ? ImagePanel : null;
window.AlloModules.PersonaPanel = (typeof PersonaPanel !== 'undefined') ? PersonaPanel : null;
window.AlloModules.OutlinePanel = (typeof OutlinePanel !== 'undefined') ? OutlinePanel : null;
window.AlloModules.NoteTakingPanel = (typeof NoteTakingPanel !== 'undefined') ? NoteTakingPanel : null;
window.AlloModules.AnchorChartPanel = (typeof AnchorChartPanel !== 'undefined') ? AnchorChartPanel : null;
window.AlloModules.FaqPanel = (typeof FaqPanel !== 'undefined') ? FaqPanel : null;
window.AlloModules.SentenceFramesPanel = (typeof SentenceFramesPanel !== 'undefined') ? SentenceFramesPanel : null;
window.AlloModules.LessonPlanPanel = (typeof LessonPlanPanel !== 'undefined') ? LessonPlanPanel : null;
window.AlloModules.AnalysisPanel = (typeof AnalysisPanel !== 'undefined') ? AnalysisPanel : null;
window.AlloModules.UiToolWordsoundsPanel = (typeof UiToolWordsoundsPanel !== 'undefined') ? UiToolWordsoundsPanel : null;
window.AlloModules.ToolCatalogControls = (typeof ToolCatalogControls !== 'undefined') ? ToolCatalogControls : null;
window.AlloModules.SurpriseMeEngine = (typeof SurpriseMeEngine !== 'undefined') ? SurpriseMeEngine : null;
window.AlloModules.SurpriseMeCompare = (typeof SurpriseMeCompare !== 'undefined') ? SurpriseMeCompare : null;
window.AlloModules.ViewSidebarPanelsModule = true;
window.AlloModules.SidebarPanels = { GeneratorActionsView, OutputAnnotationTools, GenerationProgressView, EmptyWorkspaceView, SaveProjectForm, SourceInputShellView, SourceView, SourceRecord, UNIVERSAL_GRADE_CHOICES, activityHelpers: { ${[...new Set([activityHelpers, practiceHelpers].join(', ').split(', '))].join(', ')} } };
console.log('[CDN] ViewSidebarPanelsModule loaded');
})();
`;

return outputCode;
}

module.exports = { buildSidebarPanelsModule, buildSidebarActivitiesModule, buildSidebarPracticeModule };
if (require.main === module) {
const source = fs.readFileSync(SOURCE, 'utf8');
const outputCode = buildSidebarPanelsModule(source);
const activities = buildSidebarActivitiesModule(source);
const activityFile = 'view_sidebar_activities_module.js';
const practice = buildSidebarPracticeModule(source);
const practiceFile = 'view_sidebar_practice_module.js';
writeSidebarFile(path.join(ROOT, practiceFile), practice);
writeSidebarFile(path.join(ROOT, activityFile), activities);
writeSidebarFile(OUTPUT, outputCode);
try {
    if (!fs.existsSync(path.dirname(DEPLOY_OUT))) fs.mkdirSync(path.dirname(DEPLOY_OUT), { recursive: true });
    writeSidebarFile(DEPLOY_OUT, outputCode);
    writeSidebarFile(path.join(path.dirname(DEPLOY_OUT), activityFile), activities);
    writeSidebarFile(path.join(path.dirname(DEPLOY_OUT), practiceFile), practice);
} catch (e) { console.error('[ViewSidebarPanels] sync failed:', e.message); process.exit(1); }

try { execSync('node -c "' + OUTPUT + '"', { stdio: 'pipe' }); }
catch (e) { console.error('[ViewSidebarPanels] Syntax check failed:', (e.stderr && e.stderr.toString()) || e.message); process.exit(1); }

const lineCount = outputCode.split('\n').length;
console.log('[ViewSidebarPanels] Built ' + OUTPUT + ' (' + lineCount + ' lines)');
console.log('[ViewSidebarPanels] Synced to ' + DEPLOY_OUT);

}
