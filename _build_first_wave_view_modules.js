#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');
const babel = require('@babel/core');

const ROOT = __dirname;
const CONFIGS = {
  LiveSessionDockView: {
    source: 'view_live_session_dock_source.jsx',
    output: 'view_live_session_dock_module.js',
    exports: ['LiveSessionDockView'],
  },
  FullPackRunView: {
    source: 'view_full_pack_run_source.jsx',
    output: 'view_full_pack_run_module.js',
    exports: ['FullPackRunView'],
  },
  ShareSessionSurfaces: {
    source: 'view_share_session_surfaces_source.jsx',
    output: 'view_share_session_surfaces_module.js',
    exports: ['HomeworkQrDialogView', 'ClassMailboxSetupView'],
  },
  VideoStudioHostBridgeView: {
    source: 'video_studio_host_bridge_source.jsx',
    output: 'video_studio_host_bridge_module.js',
    exports: ['VideoStudioHostBridgeView'],
  },
  HostHandlers: {
    source: 'host_handlers_source.jsx',
    output: 'host_handlers_module.js',
    exports: ['createHostHandlers'],
  },
  AlloCommandContext: {
    source: 'allo_command_context_source.js',
    output: 'allo_command_context_module.js',
    exports: ['buildAlloCommandContext'],
  },
  CanvasRecoveryDialogView: {
    source: 'view_canvas_recovery_dialog_source.jsx',
    output: 'view_canvas_recovery_dialog_module.js',
    exports: ['CanvasRecoveryDialogView'],
  },
  ColdPathSurfaces: {
    source: 'view_cold_path_surfaces_source.jsx',
    output: 'view_cold_path_surfaces_module.js',
    exports: ['AiBackendSettingsView', 'LmsAuditBannerView', 'ReadThisPagePanelView'],
  },
  ResourceContext: {
    source: 'resource_clarity_footer_source.jsx',
    output: 'view_resource_context_module.js',
    exports: ['ResourceContext'],
  },
  ColdPathScreens: {
    source: 'view_cold_path_screens_source.jsx',
    output: 'view_cold_path_screens_module.js',
    exports: ['GeminiBridgeView', 'SavedMathAssessmentView', 'AdventureCastLobbyView', 'StemArtworkHandoffView', 'SessionStartOptionsView', 'TranslateModalView'],
  },
  LessonMapView: {
    source: 'view_lesson_map_source.jsx',
    output: 'view_lesson_map_module.js',
    exports: ['LessonMapView', 'LessonMapRail', 'parseLessonMapIntent', 'formatLessonMapPlanForSpeech', 'applyLessonMapPlanVoiceRefinement', 'createLessonMapVoiceAdapter'],
  },
  LiveShareView: {
    source: 'live_share_source.jsx',
    output: 'live_share_module.js',
    exports: [
      'LiveShareView',
      'LiveSharePanel',
      'LiveShareStudentJoin',
      'createLiveShareTeacherHub',
      'createLiveShareStudentClient',
      'createLiveShareSessionAdapter',
      'buildLiveShareUrl',
      'parseLiveShareParams',
    ],
  },
};

function buildFirstWaveModule(key, sourceOverride) {
  const config = CONFIGS[key];
  if (!config) throw new Error('Unknown first-wave module: ' + key);
  const sourceBody = sourceOverride == null
    ? fs.readFileSync(path.join(ROOT, config.source), 'utf8')
    : String(sourceOverride);
  const readiness = key === 'HostHandlers' ? fs.readFileSync(path.join(ROOT, 'word_sounds_readiness_contract.js'), 'utf8') + '\n' : '';
  const adjustments = key === 'ResourceContext'
    ? ['resource_adjustment_helpers.js', 'resource_adjustment_source.jsx', 'lesson_adjustments_source.jsx', 'lesson_study_helpers.js',
       'lesson_navigation_helpers.js', 'lesson_navigation_source.jsx'].map(file => '\n' + fs.readFileSync(path.join(ROOT, file), 'utf8')).join('')
    : '';
  const source = readiness + (key === 'ColdPathSurfaces' ? fs.readFileSync(path.join(ROOT, 'allobot_search_settings.jsx'), 'utf8') + '\n' : '') + sourceBody + adjustments;
  const compiled = babel.transformSync(source, {
    plugins: ['@babel/plugin-transform-react-jsx'],
    configFile: false,
    babelrc: false,
    // HostHandlers is loaded on every boot. Keep notices in its compact output.
    ...(key === 'HostHandlers' ? {
      compact: true,
      shouldPrintComment: text => /copyright|licen[cs]e|@preserve|\bAGPL\b|GNU Affero/i.test(text),
    } : { comments: true }),
  }).code;
  const registrations = config.exports
    .map(name => `window.AlloModules.${name} = ${name};`)
    .join('\n');
  return [
    '/** Auto-generated first-wave cold-path CDN module. */',
    '(function() {',
    "'use strict';",
    "if (typeof window === 'undefined') return;",
    'var React = window.React;',
    `if (!React) { console.error('[${key}] React not found on window'); return; }`,
    'window.AlloModules = window.AlloModules || {};',
    `if (window.AlloModules.${key}) return;`,
    ...(key === 'ShareSessionSurfaces'
      ? ['const mailboxLiteSource = ' + JSON.stringify(require('./dev-tools/build_mailbox_lite.cjs')()) + ';']
      : []),
    compiled,
    registrations,
    `window.AlloModules.${key} = window.AlloModules.${config.exports[0]};`,
    `console.log('[CDN] ${key} loaded');`,
    '})();',
    '',
  ].join('\n');
}

function writeOne(key) {
  const config = CONFIGS[key];
  const output = buildFirstWaveModule(key);
  const rootOutput = path.join(ROOT, config.output);
  const publicOutput = path.join(ROOT, 'desktop', 'web-app', 'public', config.output);
  const appBuildOutput = path.join(ROOT, 'desktop', 'app-build', config.output);
  const webBuildOutput = path.join(ROOT, 'desktop', 'web-app', 'build', config.output);
  for (const target of [rootOutput, publicOutput]) {
    const temporary = target + '.build-' + process.pid + '.tmp';
    fs.writeFileSync(temporary, output, 'utf8');
    fs.renameSync(temporary, target);
  }
  for (const extraTarget of [appBuildOutput, webBuildOutput]) {
    if (fs.existsSync(path.dirname(extraTarget))) {
      const temporary = extraTarget + '.build-' + process.pid + '.tmp';
      fs.writeFileSync(temporary, output, 'utf8');
      fs.renameSync(temporary, extraTarget);
    }
  }
  console.log(`Built ${config.output} (${Buffer.byteLength(output)} bytes)`);
}

if (require.main === module) {
  const requested = process.argv.slice(2);
  const keys = requested.length ? requested : Object.keys(CONFIGS);
  keys.forEach(writeOne);
}

module.exports = { CONFIGS, buildFirstWaveModule };
