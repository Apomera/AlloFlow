import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { React, ReactDOMServer, extractReactSsrStyles } from './stem_widgets_smoke_harness.js';

// Support a shared install when this checkout is a nested worktree.
export const axeSource = readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');

new Function('window', readFileSync('app_styles_module.js', 'utf8'))(window);

export const runtimeAppCssSheets = extractReactSsrStyles(ReactDOMServer.renderToStaticMarkup(
  React.createElement(window.AlloModules.AppStyles.AppStyles),
)).cssSheets;

export function numberLineBrowserHost(html, { isContrast, isDark } = {}) {
  const theme = isContrast ? 'contrast' : isDark ? 'dark' : 'light';
  const content = theme === 'dark'
    ? '<div data-stem-tool-surface="numberline" style="background:#fff;color:#0f172a;color-scheme:light">' + html + '</div>'
    : html;
  const shell = `<div data-stem-tool-shell="numberline" data-stem-basic-math="true" data-stem-theme="${theme}" style="background:var(--allo-stem-canvas);color:var(--allo-stem-text);${theme === 'dark' ? 'padding:10px' : ''}">${content}</div>`;
  return `<main id="tool-root" class="theme-${theme === 'light' ? 'default' : theme}">${shell}</main>`;
}
