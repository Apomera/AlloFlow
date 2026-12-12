#!/usr/bin/env node
// Compile the navigation and workspace sidebar together. This module loads at boot.
const fs = require('fs');
const path = require('path');
const { transformSync } = require('esbuild');
const { mirrorDeliverables } = require('./dev-tools/mirror_deliverables.cjs');
const writeAtomic = require('./dev-tools/write_generated_atomic.cjs');

function buildSidebarTabsNavModule(source) {
  const entry = `
    window.AlloModules = window.AlloModules || {};
    if (!window.AlloModules.SidebarTabsNav) {
      ${source}
      window.AlloModules.SidebarTabsNav = {
        SidebarTabsNav, WorkspacePaneTabs, WorkspaceSidebarHeader, WorkspaceStudentStatus, WorkspaceHistory
      };
    }
  `;
  const compiled = transformSync(entry, {
    loader: 'jsx', format: 'esm', target: 'es2020', charset: 'utf8', minify: true,
  }).code;
  return `// Generated from view_sidebar_tabs_nav_source.jsx
(function (React) {
  'use strict';
  if (!React) throw new Error('Sidebar navigation requires React');
  ${compiled}
})(window.React);
`;
}

if (require.main === module) {
  const source = fs.readFileSync(path.join(__dirname, 'view_sidebar_tabs_nav_source.jsx'), 'utf8');
  const file = 'view_sidebar_tabs_nav_module.js';
  writeAtomic(path.join(__dirname, file), buildSidebarTabsNavModule(source));
  mirrorDeliverables([file], { rootDir: __dirname });
}

module.exports = { buildSidebarTabsNavModule };
