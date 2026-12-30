// Exercise the same React host, stylesheet module and theme effects as the app.
// The page is local-only. No authentication, network services or AI calls.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';

const requireProject = createRequire(resolve('package.json'));
const read = file => readFileSync(file, 'utf8');
const cssFile = JSON.parse(read('app/asset-manifest.json')).files['main.css'];
export const appCss = read('app/' + cssFile.replace(/^\/+/, ''));
export const axeSource = read(requireProject.resolve('axe-core/axe.min.js'));
const react = read('desktop/web-app/node_modules/react/umd/react.production.min.js');
const reactDOM = read('desktop/web-app/node_modules/react-dom/umd/react-dom.production.min.js');
const styles = read('app_styles_module.js');
const hub = read('stem_lab/stem_lab_module.js');

// Read only the two literal declarations. Keep shared modules (for example,
// keyboard graph access) in the same order as the Canvas loader.
function readManifest() {
  const { parseExpressionAt } = requireProject('acorn');
  const host = read('AlloFlowANTI.txt');
  function initializer(name) {
    const match = new RegExp('\\b(?:var|let|const)\\s+' + name + '\\s*=\\s*').exec(host);
    if (!match) throw new Error('Missing STEAM loader declaration for ' + name);
    return parseExpressionAt(host, match.index + match[0].length, { ecmaVersion: 'latest' });
  }
  const paths = array => array.elements.map(node => {
    if (node.type !== 'Literal' || !/^(?:stem_lab\/)?[\w-]+\.js$/.test(node.value)) {
      throw new Error('Expected a local STEAM script in the loader manifest.');
    }
    return node.value;
  });
  return {
    modules: new Set(paths(initializer('stemToolModules'))),
    dependencies: new Map(initializer('stemModuleDependencies').properties.map(p => [p.key.value, paths(p.value)])),
  };
}
const { modules, dependencies } = readManifest();

function scriptsFor(file, seen = new Set()) {
  if (!modules.has(file)) throw new Error(file + ' is not in the STEAM loader manifest.');
  if (seen.has(file)) return [];
  seen.add(file);
  return [...(dependencies.get(file) || []).flatMap(path => scriptsFor(path, seen)), file];
}

export async function mountStemTool(page, { id, file, state = {}, overrides = {}, candidate }) {
  const scripts = scriptsFor(file).map(path => read(path === file && candidate ? candidate : path));
  if (id === 'geometryWorld') {
    scripts.unshift(read('vendor/three-r128/three.min.js'), read('vendor/three-r128/OrbitControls.js'));
  }
  const { isContrast, isDark, ...props } = overrides;
  const theme = isContrast ? 'contrast' : isDark ? 'dark' : 'light';
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const origin = 'http://localhost:3000/';
  await page.route('**/*', route => route.request().url() === origin
    ? route.fulfill({ contentType: 'text/html', body: '<!doctype html><html lang="en"><head><meta name="viewport" content="width=device-width,initial-scale=1"><title>STEAM Lab</title></head><body><main id="app"></main></body></html>' })
    : route.abort());
  await page.goto(origin);
  await page.addStyleTag({ content: appCss });
  for (const content of [react, reactDOM, styles, hub, ...scripts]) await page.addScriptTag({ content });

  await page.evaluate(({ id, state, theme, props }) => {
    const h = React.createElement;
    const noop = () => {};
    const Icon = () => h('svg', { width: 16, height: 16, 'aria-hidden': true });
    const tool = window.StemLab._registry[id];
    if (!tool) throw new Error('Selected tool did not register: ' + id);

    function TestApp() {
      const [labToolData, setLabToolData] = React.useState(state);
      const [stemLabTool, setStemLabTool] = React.useState(id);
      const [stemLabTab, setStemLabTab] = React.useState('explore');
      const [toolSnapshots, setToolSnapshots] = React.useState([]);
      return h('div', { className: 'min-h-screen flex flex-col theme-' + theme },
        h(window.AlloModules.AppStyles.AppStyles),
        h(window.AlloModules.StemLab, {
          ArrowLeft: Icon, Calculator: Icon, GripVertical: Icon, Sparkles: Icon, X: Icon,
          t: noop, addToast: noop, showStemLab: true, setShowStemLab: noop,
          setExpandedTools: noop, setActiveView: noop, gradeLevel: '7th Grade',
          inputText: '', sourceTopic: '', isTeacherMode: false, isParentMode: false, isIndependentMode: false,
          labToolData, setLabToolData, stemLabTool, setStemLabTool, stemLabTab, setStemLabTab,
          toolSnapshots, setToolSnapshots, ...props, theme,
        }));
    }
    ReactDOM.createRoot(document.getElementById('app')).render(h(TestApp));
  }, { id, state, props, theme });
  try {
    await page.waitForFunction(({ id, theme }) => {
      const tool = document.querySelector('[data-stem-tool-shell]');
      return tool?.dataset.stemToolShell === id && tool.dataset.stemTheme === theme
        && tool.closest('.theme-' + theme) && tool.getBoundingClientRect().width > 0
        && getComputedStyle(tool).getPropertyValue('--allo-stem-canvas').trim()
        && (theme === 'light' || document.getElementById('stem-theme-overrides'));
    }, { id, theme }, { timeout: 8000 });
  } catch (e) {
    const reason = await page.evaluate(() => window.StemLab?._lastRenderError?.message || document.body.innerText.slice(-260));
    throw new Error('Could not mount ' + id + ' (' + theme + '): ' + [...errors, reason, e.message].join(' '));
  }
  await page.evaluate(async () => {
    const shell = document.querySelector('[data-stem-tool-shell]');
    shell.id = 'tool-root';
    // Styles injected by both the host and the tool can trigger short transitions.
    await document.fonts.ready;
    await Promise.all(document.getAnimations()
      .filter(animation => animation.effect && animation.effect.getComputedTiming().endTime < 1000)
      .map(animation => animation.finished.catch(() => null)));
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  });
  if (errors.length) throw new Error(id + ': ' + errors.join('; '));
  const html = await page.locator('#tool-root').innerHTML();
  if (html.length <= 500) throw new Error(id + ' rendered an unexpectedly small surface.');
  return html;
}

// A fixed modal can overflow even when the document itself fits the viewport.
export function measureStemReflow(page) {
  return page.locator('#tool-root').evaluate(shell => {
    const doc = document.documentElement;
    const clientWidth = doc.clientWidth;
    const overflow = Math.max(0, shell.scrollWidth - shell.clientWidth);
    return { clientWidth, scrollWidth: Math.max(doc.scrollWidth, clientWidth + overflow) };
  });
}
