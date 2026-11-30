// The six rock-cycle pathways. The Rock Cycle tool's process panel once listed
// only the three-step loop; the three direct branches were unreachable. The
// panel was retired with that tool (2026-11-29); the six paths live on as the
// answer buttons of Path detective in Rocks & Minerals' "Rock's journey", and
// every one of them, branches included, must be there and named.
import { beforeEach, describe, expect, it } from 'vitest';
import { React, ReactDOMServer, loadTool, makeCtx, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

const ARROWS = [
  ['Igneous', 'Sedimentary'], ['Sedimentary', 'Metamorphic'], ['Metamorphic', 'Igneous'],
  ['Igneous', 'Metamorphic'], ['Sedimentary', 'Igneous'], ['Metamorphic', 'Sedimentary'],
];
beforeEach(() => { resetStemLab(); loadTool('stem_lab/stem_tool_rocks.js', 'rocks'); });
function render() {
  return ReactDOMServer.renderToStaticMarkup(React.createElement(() => window.StemLab._registry.rocks.render(makeCtx({
    toolData: { rocks: { mode: 'journey', journeyPath: { on: true, i: 0, picks: [], log: {} } } } }))));
}

describe('the six pathways', () => {
  it('are all offered, the loop first, then the three direct branches', () => {
    const h = render();
    const labels = [...h.matchAll(/<button[^>]*data-rc-path-pick="(\d)"[^>]*aria-label="([^"]*)"/g)].map((x) => [Number(x[1]), x[2]]);
    expect(labels.map((x) => x[0])).toEqual([0, 1, 2, 3, 4, 5]);
    labels.forEach(([k, l]) => expect(l).toContain(ARROWS[k][0] + ' → ' + ARROWS[k][1]));
  });

  it('name the process of each, so a branch is not just an arrow', () => {
    const h = render();
    expect(h).toContain('Igneous → Metamorphic: Heat &amp; Pressure');
    expect(h).toContain('Sedimentary → Igneous: Melting &amp; Cooling');
    expect(h).toContain('Metamorphic → Sedimentary: Weathering &amp; Erosion');
  });
});
