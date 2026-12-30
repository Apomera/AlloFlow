import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { React, ReactDOMClient, loadTool, renderTool, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

const files = [
  path.resolve(process.cwd(), 'stem_lab/stem_tool_archstudio.js'),
  path.resolve(process.cwd(), 'desktop/web-app/public/stem_lab/stem_tool_archstudio.js'),
];

async function mountArchStudio(file, initialState = {}) {
  resetStemLab();
  const cfg = loadTool(file, 'archStudio');
  const originalIsReady = window.__alloArchGL && window.__alloArchGL.isReady;
  if (window.__alloArchGL) window.__alloArchGL.isReady = () => true;

  const host = document.createElement('div');
  document.body.appendChild(host);
  const root = ReactDOMClient.createRoot(host);
  const previousAct = globalThis.IS_REACT_ACT_ENVIRONMENT;
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  let latest = initialState;

  function Harness() {
    const [toolData, setToolData] = React.useState({ archStudio: initialState });
    latest = toolData.archStudio;
    return cfg.render({
      React,
      toolData,
      setToolData,
      update(bucket, key, value) {
        setToolData((prev) => Object.assign({}, prev, {
          [bucket]: Object.assign({}, prev[bucket] || {}, { [key]: value }),
        }));
      },
      updateMulti(bucket, patch) {
        setToolData((prev) => Object.assign({}, prev, {
          [bucket]: Object.assign({}, prev[bucket] || {}, patch || {}),
        }));
      },
      setStemLabTool() {},
      addToast() {},
      awardXP() {},
      celebrate() {},
      beep() {},
      announceToSR() {},
      getXP() { return 0; },
      callGemini: null,
      gradeLevel: '5th Grade',
      toolSnapshots: [],
      props: {},
      t(key, fallback) { return fallback || key; },
      icons: new Proxy({}, { get() { return function Icon() { return React.createElement('span'); }; } }),
      a11yClick(fn) { return { onClick: fn, role: 'button', tabIndex: 0 }; },
      srOnly: {},
    });
  }

  await React.act(async () => { root.render(React.createElement(Harness)); });

  return {
    host,
    latest() { return latest; },
    async cleanup() {
      await React.act(async () => { root.unmount(); });
      if (window.__alloArchGL && originalIsReady) window.__alloArchGL.isReady = originalIsReady;
      host.remove();
      globalThis.IS_REACT_ACT_ENVIRONMENT = previousAct;
    },
  };
}

for (const file of files) {
  const rel = path.relative(process.cwd(), file);

  describe(`Architecture Studio expandable surface plate & calm UX (${rel})`, () => {
    it('computes centered, clamped, auto-expanding surface plate bounds up to 129x129', () => {
      resetStemLab();
      loadTool(file, 'archStudio');
      const plate = window.__alloArchPlate;
      expect(plate).toBeDefined();
      expect(plate.maxSpan).toBe(129);
      expect(plate.minSpan).toBe(10);

      const autoEmpty = plate.bounds(0, 0, 0, 0, { platePreset: 'auto' });
      expect(autoEmpty).toMatchObject({ width: 16, depth: 16, cells: 256, isMaxed: false });

      const full = plate.bounds(0, 0, 0, 0, { platePreset: '129' });
      expect(full).toMatchObject({
        gx0: -64, gx1: 64, gz0: -64, gz1: 64,
        width: 129, depth: 129, cells: 16641, isMaxed: true,
      });

      const customBridge = plate.bounds(0, 0, 0, 0, { platePreset: 'custom', plateWidth: 100, plateDepth: 28 });
      expect(customBridge).toMatchObject({ width: 100, depth: 28, cells: 2800, isMaxed: false });

      // Building near an edge automatically extends the ground margin beyond the preset
      const stretched = plate.bounds(-10, 20, 0, 0, { platePreset: '24' });
      expect(stretched.gx1).toBeGreaterThanOrEqual(24);
      expect(stretched.gx0).toBeLessThanOrEqual(-14);

      // Malformed/out-of-range dimensions clamp safely
      const clampedLow = plate.normalize({ platePreset: 'custom', plateWidth: -50, plateDepth: 'bad' });
      expect(clampedLow).toEqual({ preset: 'custom', width: 10, depth: 10 });
      const clampedHigh = plate.normalize({ platePreset: 'custom', plateWidth: 999, plateDepth: 500 });
      expect(clampedHigh).toEqual({ preset: 'custom', width: 129, depth: 129 });

      // Step expansion climbs 16 -> 24 -> 48 -> 80 -> 129
      expect(plate.next({ width: 16, depth: 16 }, { platePreset: 'auto' })).toMatchObject({ platePreset: '24', plateWidth: 24 });
      expect(plate.next({ width: 24, depth: 24 }, { platePreset: '24' })).toMatchObject({ platePreset: '48', plateWidth: 48 });
      expect(plate.next({ width: 48, depth: 48 }, { platePreset: '48' })).toMatchObject({ platePreset: '80', plateWidth: 80 });
      expect(plate.next({ width: 80, depth: 80 }, { platePreset: '80' })).toMatchObject({ platePreset: '129', plateWidth: 129 });
      expect(plate.next({ width: 129, depth: 129 }, { platePreset: '129' })).toMatchObject({ platePreset: '129', plateWidth: 129 });
    });

    it('lets users expand the surface plate in one click or customize dimensions with zero style warnings', async () => {
      const errors = [];
      const origError = console.error;
      console.error = (...args) => { errors.push(args.map(String).join(' ')); };
      const mounted = await mountArchStudio(file, { blocks: [], editorView: '3d' });
      try {
        // Popovers start closed so the 3D stage stays uncluttered
        expect(mounted.host.querySelector('#arch-plate-popover')).toBeNull();
        expect(mounted.host.querySelector('#arch-stage-help-popover')).toBeNull();

        const toggle = mounted.host.querySelector('#arch-plate-toggle');
        const expandBtn = mounted.host.querySelector('[data-arch-plate-expand="true"]');
        const helpToggle = mounted.host.querySelector('#arch-stage-help-toggle');
        expect(toggle?.textContent).toContain('16×16');
        expect(expandBtn?.disabled).toBe(false);

        // Quick-expand steps through 24 -> 48 -> 80 -> 129 and disables at max
        for (const expected of ['24×24', '48×48', '80×80', '129×129']) {
          await React.act(async () => { mounted.host.querySelector('[data-arch-plate-expand="true"]').click(); });
          expect(mounted.host.querySelector('#arch-plate-toggle')?.textContent).toContain(expected);
        }
        expect(mounted.host.querySelector('[data-arch-plate-expand="true"]')?.disabled).toBe(true);

        // Open the popover and switch back to a 48x48 preset
        await React.act(async () => { toggle.click(); });
        const popover = mounted.host.querySelector('#arch-plate-popover');
        expect(popover).not.toBeNull();
        expect(popover?.querySelector('[data-arch-plate-summary="true"]')?.textContent).toContain('129 × 129');

        await React.act(async () => { popover.querySelector('[data-arch-plate-preset="48"]').click(); });
        expect(mounted.latest().platePreset).toBe('48');
        expect(mounted.host.querySelector('[data-arch-plate-summary="true"]')?.textContent).toContain('48 × 48');

        // Opening the 3D controls guide closes the plate popover to avoid stacked overlays
        await React.act(async () => { helpToggle.click(); });
        expect(mounted.host.querySelector('#arch-plate-popover')).toBeNull();
        expect(mounted.host.querySelector('#arch-stage-help-popover')).not.toBeNull();

        // Switch lighting atmosphere mood inside the popover without rebuilding geometry or warnings
        await React.act(async () => { toggle.click(); });
        const daylightBtn = mounted.host.querySelector('[data-arch-lighting="daylight"]');
        const goldenBtn = mounted.host.querySelector('[data-arch-lighting="golden"]');
        expect(daylightBtn).not.toBeNull();
        expect(goldenBtn).not.toBeNull();
        expect(mounted.host.querySelector('[data-arch-lighting="studio"]')?.getAttribute('aria-pressed')).toBe('true');

        await React.act(async () => { goldenBtn.click(); });
        expect(mounted.latest().sceneLighting).toBe('golden');
        expect(mounted.host.querySelector('[data-arch-lighting="golden"]')?.getAttribute('aria-pressed')).toBe('true');

        // Hover coordinate readout exists and starts cleanly hidden until pointer hover
        const hoverPill = mounted.host.querySelector('[data-arch-hover-cell="true"]');
        expect(hoverPill).not.toBeNull();
        expect(hoverPill?.hidden).toBe(true);

        // Sidebar advertises active mode for contextual palette focus
        expect(mounted.host.querySelector('#arch-studio-tools')?.getAttribute('data-arch-mode')).toBe('place');

        const styleWarnings = errors.filter((msg) => /shorthand|conflicting property|borderColor|marginTop|borderTop/i.test(msg));
        expect(styleWarnings).toEqual([]);
      } finally {
        console.error = origError;
        await mounted.cleanup();
      }
    });

    it('includes upgraded 3D materials, bump relief, filmic tone mapping, and lighting normalization', () => {
      resetStemLab();
      loadTool(file, 'archStudio');
      const plate = window.__alloArchPlate;
      expect(plate.lightingMoods).toEqual(['studio', 'daylight', 'golden']);
      expect(plate.normalizeLighting('golden')).toBe('golden');
      expect(plate.normalizeLighting('unknown')).toBe('studio');

      const src = fs.readFileSync(file, 'utf8');
      expect(src).toContain('ACESFilmicToneMapping');
      expect(src).toContain('cachedBumpTexture');
      expect(src).toContain('cubeBumpAtlas');
      expect(src).toContain('applyAnisotropy');
      expect(src).toContain('applyLighting(');
      expect(src).toContain('draftingTrim');
      expect(src).toContain('reflectArchRotation(rotation, \'x\')');
      expect(src).toContain('new T.Fog(');
      expect(src).toContain('sunDir');
      expect(src).toContain('rebuildSymmetryGuide');
      expect(src).toContain('triggerPlacementPulse');
      expect(src).toContain('ConeGeometry(0.47 * Math.SQRT2, 0.94, 4).rotateY(Math.PI / 4)');
      expect(src).toContain('originMarker');
      expect(src).toContain('addPlumbDrop');
    });

    it('computes straight-line walls, columns, diagonals, and mirrored line edits in one pure step', () => {
      resetStemLab();
      loadTool(file, 'archStudio');
      const plate = window.__alloArchPlate;
      expect(typeof plate.lineCells).toBe('function');
      expect(typeof plate.applyLineEdit).toBe('function');

      // Straight horizontal wall along X
      const wall = plate.lineCells({ x: 0, y: 0, z: 0 }, { x: 4, y: 0, z: 0 });
      expect(wall).toEqual([
        { x: 0, y: 0, z: 0 }, { x: 1, y: 0, z: 0 }, { x: 2, y: 0, z: 0 },
        { x: 3, y: 0, z: 0 }, { x: 4, y: 0, z: 0 },
      ]);

      // Vertical tower column along Y
      const col = plate.lineCells({ x: 2, y: 0, z: -3 }, { x: 2, y: 3, z: -3 });
      expect(col).toHaveLength(4);
      expect(col[3]).toEqual({ x: 2, y: 3, z: -3 });

      // Apply place line edit with symmetry across X=0 (X=1..3 plus mirrored X=-1..-3 = 6 blocks)
      const placed = plate.applyLineEdit([], {
        mode: 'place', from: { x: 1, y: 0, z: 2 }, to: { x: 3, y: 0, z: 2 },
        shape: 'block', material: 'brick', color: '#b45309', rotation: 0, symmetry: true,
      });
      expect(placed).toHaveLength(6);
      expect(placed.some((b) => b.x === -3 && b.z === 2)).toBe(true);

      // Re-applying same place line is a referential no-op
      expect(plate.applyLineEdit(placed, {
        mode: 'place', from: { x: 1, y: 0, z: 2 }, to: { x: 3, y: 0, z: 2 },
        shape: 'block', material: 'brick', color: '#b45309', rotation: 0, symmetry: true,
      })).toBe(placed);

      // Paint line edit updates material and color along the row
      const painted = plate.applyLineEdit(placed, {
        mode: 'paint', from: { x: 1, y: 0, z: 2 }, to: { x: 3, y: 0, z: 2 },
        material: 'marble', color: '#f1f5f9', symmetry: false,
      });
      expect(painted.filter((b) => b.material === 'marble')).toHaveLength(3);

      // Erase line edit removes the row cleanly
      const erased = plate.applyLineEdit(painted, {
        mode: 'erase', from: { x: 1, y: 0, z: 2 }, to: { x: 3, y: 0, z: 2 },
        symmetry: false,
      });
      expect(erased).toHaveLength(3);
    });

    it('keeps sibling sidebar panels focused on click without disrupting active Z-slice or hover readout', async () => {
      const mounted = await mountArchStudio(file, {
        blocks: [{ x: 0, y: 0, z: 0, shape: 'block', material: 'stone', color: '#94a3b8', rotation: 0 }],
        selectedBlockKey: '0,0,0',
        editorView: '3d',
        showSlice: true,
        sliceZSelected: true,
        sliceZ: 0,
      });
      try {
        // Hover coordinate readout stays mounted above the selection chip even when a block is selected
        const hoverPill = mounted.host.querySelector('[data-arch-hover-cell="true"]');
        expect(hoverPill).not.toBeNull();
        expect(hoverPill?.classList.contains('arch-hover-above-selection')).toBe(true);

        // Clicking Challenges opens Challenges; then clicking Gallery focuses Gallery and closes Challenges,
        // while keeping active Z-slice intact.
        const challengesBtn = mounted.host.querySelector('.arch-studio-feature-strip [data-arch-tool-id="challenges"]');
        const galleryBtn = mounted.host.querySelector('.arch-studio-feature-strip [data-arch-tool-id="gallery"]');
        await React.act(async () => { challengesBtn.click(); });
        expect(mounted.latest().showChallenges).toBe(true);
        expect(mounted.latest().showSlice).toBe(true);

        await React.act(async () => { galleryBtn.click(); });
        expect(mounted.latest().showGallery).toBe(true);
        expect(mounted.latest().showChallenges).toBe(false);
        expect(mounted.latest().showSlice).toBe(true);

        // Help popover documents Shift+Click line building and auto-dismisses on canvas pointerdown
        await React.act(async () => { mounted.host.querySelector('#arch-stage-help-toggle').click(); });
        expect(mounted.host.querySelector('#arch-stage-help-popover')?.textContent).toContain('Shift+Click');

        const canvas = mounted.host.querySelector('#arch-studio-canvas');
        await React.act(async () => {
          canvas.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true, clientX: 50, clientY: 50 }));
        });
        expect(mounted.host.querySelector('#arch-stage-help-popover')).toBeNull();
        expect(mounted.host.querySelector('#arch-plate-popover')).toBeNull();
      } finally {
        await mounted.cleanup();
      }
    });

    it('supports Shift+Click straight-line building in the 2D Floor Grid and offline-aware coach tips', async () => {
      const blocks16 = Array.from({ length: 16 }, (_, i) => ({
        x: i % 4, y: 0, z: Math.floor(i / 4), shape: 'block', material: 'stone', color: '#94a3b8', rotation: 0,
      }));
      const mounted = await mountArchStudio(file, {
        blocks: blocks16,
        selectedBlockKey: '0,0,0',
        editorView: 'grid',
        editLayer: 0,
      });
      try {
        // Offline coach (callGemini: null) at 16 blocks avoids promoting unavailable AI Architect
        const coach = mounted.host.querySelector('.arch-studio-coach')?.textContent || '';
        expect(coach).toContain('Shift+Click');
        expect(coach).not.toContain('AI Architect');

        // Shift+Click cell (4, 0) in 2D floor grid bridges (0,0,0) -> (4,0,0) in one step
        const targetCell = mounted.host.querySelector('[data-arch-grid-x="4"][data-arch-grid-z="0"]');
        expect(targetCell).not.toBeNull();
        await React.act(async () => {
          targetCell.dispatchEvent(new MouseEvent('click', { bubbles: true, shiftKey: true }));
        });
        expect(mounted.latest().blocks.some((b) => b.x === 4 && b.y === 0 && b.z === 0)).toBe(true);
        expect(mounted.latest().undoStack).toHaveLength(1);

        // Ctrl+Shift+Click fills a 2D floor rectangle (selected is now (4,0,0); click (5,0,2) -> fills 2x3 = 6 cells in 1 undo step)
        const rectCorner = mounted.host.querySelector('[data-arch-grid-x="5"][data-arch-grid-z="2"]');
        expect(rectCorner).not.toBeNull();
        await React.act(async () => {
          rectCorner.dispatchEvent(new MouseEvent('click', { bubbles: true, shiftKey: true, ctrlKey: true }));
        });
        expect(mounted.latest().blocks.some((b) => b.x === 5 && b.y === 0 && b.z === 1)).toBe(true);
        expect(mounted.latest().blocks.some((b) => b.x === 4 && b.y === 0 && b.z === 2)).toBe(true);
        expect(mounted.latest().undoStack).toHaveLength(2);
      } finally {
        await mounted.cleanup();
      }
    });

    it('computes rectangular floor/wall fills safely and supports Alt+Click quick-pick', async () => {
      resetStemLab();
      loadTool(file, 'archStudio');
      const plate = window.__alloArchPlate;
      expect(typeof plate.rectCells).toBe('function');
      expect(typeof plate.applyRectEdit).toBe('function');
      expect(plate.maxRectCells).toBe(256);

      // Horizontal 3x4 floor slab = 12 cells
      const slab = plate.rectCells({ x: 0, y: 0, z: 0 }, { x: 2, y: 0, z: 3 });
      expect(slab).toHaveLength(12);
      // Vertical 4x3 wall along X/Y = 12 cells
      const wall = plate.rectCells({ x: 0, y: 0, z: 2 }, { x: 3, y: 2, z: 2 });
      expect(wall).toHaveLength(12);
      // Huge rectangle (> 256 cells) safely falls back to straight line instead of truncating mid-slab
      const huge = plate.rectCells({ x: 0, y: 0, z: 0 }, { x: 20, y: 0, z: 20 });
      expect(huge.length).toBeLessThanOrEqual(21);

      // Apply rectangular place edit with symmetry (2x2 at X=1..2 -> 4 primary + 4 mirrored = 8 blocks)
      const built = plate.applyRectEdit([], {
        mode: 'place', from: { x: 1, y: 0, z: 0 }, to: { x: 2, y: 0, z: 1 },
        shape: 'slab', material: 'marble', color: '#f1f5f9', rotation: 0, symmetry: true,
      });
      expect(built).toHaveLength(8);
      expect(built.some((b) => b.x === -2 && b.z === 1 && b.shape === 'slab')).toBe(true);

      // Alt+Click on an existing block in Place mode quick-picks its properties with zero undo entries
      const mounted = await mountArchStudio(file, {
        blocks: [{ x: 1, y: 0, z: 1, shape: 'arch', material: 'wood', color: '#92400e', rotation: 90 }],
        editorView: 'grid',
        editLayer: 0,
        mode: 'place',
        activeShape: 'block',
        activeMaterial: 'stone',
      });
      try {
        const archCell = mounted.host.querySelector('[data-arch-grid-x="1"][data-arch-grid-z="1"]');
        await React.act(async () => {
          archCell.dispatchEvent(new MouseEvent('click', { bubbles: true, altKey: true }));
        });
        expect(mounted.latest()).toMatchObject({
          activeShape: 'arch',
          activeMaterial: 'wood',
          activeRotation: 90,
          selectedBlockKey: '1,0,1',
          mode: 'place',
        });
        expect(mounted.latest().undoStack || []).toHaveLength(0);
      } finally {
        await mounted.cleanup();
      }
    });

    it('reduces sidebar cognitive load with progressive-disclosure drawers while preserving all controls', () => {
      resetStemLab();
      loadTool(file, 'archStudio');
      const host = document.createElement('div');
      host.innerHTML = renderTool('archStudio', { archStudio: {
        blocks: [{ x: 0, y: 0, z: 0, shape: 'block', material: 'stone', color: '#94a3b8', rotation: 0 }],
        editorView: '3d',
      } });

      for (const name of ['transform', 'export', 'layers', 'quake', 'scale', 'shortcuts']) {
        const drawer = host.querySelector(`details[data-arch-drawer="${name}"]`);
        expect(drawer).not.toBeNull();
        expect(drawer?.hasAttribute('open')).toBe(false);
      }

      // Active states automatically open their drawer so active effects are never hidden
      const activeHost = document.createElement('div');
      activeHost.innerHTML = renderTool('archStudio', { archStudio: {
        blocks: [{ x: 0, y: 0, z: 0, shape: 'block', material: 'stone', color: '#94a3b8', rotation: 0 }],
        editorView: '3d',
        symmetryMode: true,
        viewLayer: 0,
      } });
      expect(activeHost.querySelector('details[data-arch-drawer="transform"]')?.hasAttribute('open')).toBe(true);
      expect(activeHost.querySelector('details[data-arch-drawer="layers"]')?.hasAttribute('open')).toBe(true);
      expect(activeHost.querySelector('details[data-arch-drawer="shortcuts"]')?.textContent).toContain('Ctrl+Shift+Click Rect');
    });

    it('promotes opened secondary sidebar cards above Mode with close buttons and wires interactive stage symmetry', async () => {
      const src = fs.readFileSync(file, 'utf8');
      expect(src).toContain('plinthAura');
      expect(src).toContain("m.styleMode === 'bricks' ? 7");

      const mounted = await mountArchStudio(file, {
        blocks: [{ x: 0, y: 0, z: 0, shape: 'block', material: 'stone', color: '#94a3b8', rotation: 0 }],
        editorView: '3d',
        symmetryMode: false,
      });
      try {
        // Opening Challenges renders its card BEFORE the Mode selector at top of sidebar
        await React.act(async () => {
          mounted.host.querySelector('.arch-studio-feature-strip [data-arch-tool-id="challenges"]').click();
        });
        const card = mounted.host.querySelector('#arch-studio-tools [data-arch-sidebar-card="challenges"]');
        const modeCard = mounted.host.querySelector('#arch-studio-tools .arch-studio-mode-card');
        expect(card).not.toBeNull();
        expect(modeCard).not.toBeNull();
        expect(card.compareDocumentPosition(modeCard) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();

        // Clicking the unified card close button dismisses the card cleanly
        const closeBtn = card.querySelector('.arch-sidebar-card-close');
        expect(closeBtn).not.toBeNull();
        await React.act(async () => { closeBtn.click(); });
        expect(mounted.latest().showChallenges).toBe(false);
        expect(mounted.host.querySelector('[data-arch-sidebar-card="challenges"]')).toBeNull();

        // Surface Plate popover includes Mirror across X=0 toggle, and active Symmetry pill turns it off in 1 click
        await React.act(async () => { mounted.host.querySelector('#arch-plate-toggle').click(); });
        const symToggle = mounted.host.querySelector('[data-arch-plate-symmetry="true"]');
        expect(symToggle).not.toBeNull();
        await React.act(async () => { symToggle.click(); });
        expect(mounted.latest().symmetryMode).toBe(true);

        const symPill = mounted.host.querySelector('button[data-arch-symmetry-pill="true"]');
        expect(symPill).not.toBeNull();
        await React.act(async () => { symPill.click(); });
        expect(mounted.latest().symmetryMode).toBe(false);
        expect(mounted.host.querySelector('button[data-arch-symmetry-pill="true"]')).toBeNull();
      } finally {
        await mounted.cleanup();
      }
    });

    it('provides actionable gravity settlement in Analysis/Inspector, empty Analysis guidance, and 2D Grid X=0 symmetry guide', async () => {
      const src = fs.readFileSync(file, 'utf8');
      expect(src).toContain("'bricks_glass'");
      expect(src).toContain('var sunScale = Math.max(1, half / 18)');
      expect(src).toContain('var selPad = new T.Mesh(');

      // Empty build + Analysis open shows calm empty hint instead of silent nothing
      const emptyMounted = await mountArchStudio(file, {
        blocks: [],
        editorView: '3d',
        showAnalysis: true,
      });
      try {
        expect(emptyMounted.host.querySelector('[data-arch-analysis-empty="true"]')).not.toBeNull();
      } finally {
        await emptyMounted.cleanup();
      }

      // Floating block shows Settle buttons in both Analysis and Selected Object inspector, and clicking settles to Y=0
      const floatingMounted = await mountArchStudio(file, {
        blocks: [{ x: 0, y: 3, z: 0, shape: 'block', material: 'stone', color: '#94a3b8', rotation: 0 }],
        selectedBlockKey: '0,3,0',
        editorView: '3d',
        showAnalysis: true,
      });
      try {
        expect(floatingMounted.host.querySelector('[data-arch-inspector-gravity="true"]')).not.toBeNull();
        const settleBtn = floatingMounted.host.querySelector('[data-arch-analysis-gravity="true"]');
        expect(settleBtn).not.toBeNull();
        await React.act(async () => { settleBtn.click(); });
        expect(floatingMounted.latest().blocks[0].y).toBe(0);
      } finally {
        await floatingMounted.cleanup();
      }

      // 2D Floor Grid highlights X=0 symmetry axis and provides 1-click Symmetry OFF pill
      const gridMounted = await mountArchStudio(file, {
        blocks: [{ x: 1, y: 0, z: 0, shape: 'block', material: 'brick', color: '#b45309', rotation: 0 }],
        editorView: 'grid',
        editLayer: 0,
        symmetryMode: true,
      });
      try {
        const axisCells = gridMounted.host.querySelectorAll('[data-arch-sym-axis="true"]');
        expect(axisCells.length).toBeGreaterThan(0);
        const gridSymPill = gridMounted.host.querySelector('button[data-arch-grid-symmetry-pill="true"]');
        expect(gridSymPill).not.toBeNull();
        await React.act(async () => { gridSymPill.click(); });
        expect(gridMounted.latest().symmetryMode).toBe(false);
        expect(gridMounted.host.querySelectorAll('[data-arch-sym-axis="true"]')).toHaveLength(0);
      } finally {
        await gridMounted.cleanup();
      }
    });

    it('supports cyanotype Blueprint atmosphere, 1-click inspector rotation, interactive Phases, Gallery quick-save, and Escape dismissal', async () => {
      const src = fs.readFileSync(file, 'utf8');
      expect(src).toContain('var ARCH_BLUEPRINT_MOOD =');
      expect(src).toContain("var effectiveLighting = m.blueprintView ? 'blueprint'");

      // Selected block 1-click Rotate 90 preserves shape/material/color and rotates only orientation
      const mounted = await mountArchStudio(file, {
        blocks: [
          { x: 0, y: 0, z: 0, shape: 'door', material: 'wood', color: '#92400e', rotation: 0 },
          { x: 0, y: 1, z: 0, shape: 'block', material: 'brick', color: '#b45309', rotation: 0 },
        ],
        selectedBlockKey: '0,0,0',
        activeShape: 'pyramid',
        activeMaterial: 'glass',
        activeColor: '#38bdf8',
        activeRotation: 180,
        editorView: '3d',
        showPhases: true,
        showAnalysis: true,
        showPlatePopover: true,
      });
      try {
        // Rotate 90° spins door from 0 -> 90 without adopting pyramid/glass from the palette
        const rotBtn = mounted.host.querySelector('[data-arch-inspector-rotate="true"]');
        expect(rotBtn).not.toBeNull();
        await React.act(async () => { rotBtn.click(); });
        const door = mounted.latest().blocks.find((b) => b.x === 0 && b.y === 0 && b.z === 0);
        expect(door).toMatchObject({ shape: 'door', material: 'wood', color: '#92400e', rotation: 90 });

        // Clicking a Construction Phase isolates that floor in viewLayer, and clicking again restores All (-1)
        const phase1 = mounted.host.querySelector('[data-arch-phase-y="1"]');
        expect(phase1).not.toBeNull();
        await React.act(async () => { phase1.click(); });
        expect(mounted.latest().viewLayer).toBe(1);
        await React.act(async () => {
          mounted.host.querySelector('[data-arch-phase-y="1"]').click();
        });
        expect(mounted.latest().viewLayer).toBe(-1);

        // Escape dismisses Plate Popover first, then clears Selection, then closes Analysis overlay
        const region = mounted.host.querySelector('#arch-studio-region');
        await React.act(async () => { region.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); });
        expect(mounted.latest().showPlatePopover).toBe(false);
        expect(mounted.latest().selectedBlockKey).toBe('0,0,0');

        await React.act(async () => { region.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); });
        expect(mounted.latest().selectedBlockKey).toBe('');
        expect(mounted.latest().showAnalysis).toBe(true);

        await React.act(async () => { region.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); });
        expect(mounted.latest().showAnalysis).toBe(false);

        // Empty Gallery with blocks offers direct Save Current Build button
        await React.act(async () => {
          mounted.host.querySelector('.arch-studio-feature-strip [data-arch-tool-id="gallery"]').click();
        });
        expect(mounted.host.querySelector('[data-arch-gallery-save="true"]')).not.toBeNull();
      } finally {
        await mounted.cleanup();
      }
    });

    it('renders 3D cutting planes, interactive Load Heatmap block focusing, Budget presets, and Inquiry Escape dismissal', async () => {
      const src = fs.readFileSync(file, 'utf8');
      expect(src).toContain('function rebuildCutPlanes()');
      expect(src).toContain('cutPlaneVisible: !!(cutPlaneGroup && cutPlaneGroup.visible)');
      expect(src).toContain('opts.emissive = new T.Color(0x0d2842)');
      expect(src).toContain('padding:7px 52px 7px 7px;');
      expect(src).toContain('arch-panel-in-centered{from{opacity:0;transform:translateX(-50%)');
      expect(src).toContain('function applyBuildPreview(bp)');
      expect(src).toContain('buildPreviewVisible: !!(buildPreviewMesh && buildPreviewMesh.visible)');
      expect(src).toContain('function applyFilterGhost(payload)');
      expect(src).toContain('filterGhostVisible: !!(filterGhostMesh && filterGhostMesh.visible)');
      expect(src).toContain('function applyCogMarker(cog)');
      expect(src).toContain('cogMarkerVisible: !!(cogMarkerGroup && cogMarkerGroup.visible)');
      expect(src).toContain('function applyFloatingAlerts(cells)');
      expect(src).toContain('floatingAlertVisible: !!(floatingAlertGroup && floatingAlertGroup.visible)');
      expect(src).toContain('function applyBlueprintDimensions(b)');
      expect(src).toContain('dimensionGuidesVisible: !!(dimensionGuidesMesh && dimensionGuidesMesh.visible)');
      expect(src).toContain('function applyContactShadows(bs, isBlueprint)');
      expect(src).toContain('contactShadowsVisible: !!(contactShadowMesh && contactShadowMesh.visible)');
      expect(src).toContain('var baseRingGeo = new T.RingGeometry(0.58, 0.72, 28)');
      expect(src).toContain('function triggerCollapseEcho(cells)');
      expect(src).toContain('collapseEchoVisible: !!(collapseEcho && collapseEcho.visible)');
      expect(src).toContain("'data-arch-challenge-pill': 'claim'");
      expect(src).toContain("'data-arch-quake-restore': 'true'");
      expect(src).toContain('var isDirectionalShape = mode === \'place\'');
      expect(src).toContain('pushGridSeg(xEnd - tick, -tick * 0.6, xEnd, 0, 0.98, 0.50, 0.50)');
      expect(src).toContain('customEdgesVisible: !!(customEdgeMesh && customEdgeMesh.visible)');
      expect(src).toContain("var ghostScale = (mode !== 'place' && hoverMeta) ? 1.045 : 1;");
      expect(src).toContain("'data-arch-grid-rot': String(normalizeArchRotation(b.rotation))");
      expect(src).toContain("tone: 'section'");
      expect(src).toContain("'data-arch-drawing-tab': kind");
      expect(src).toContain('else if (mainUse3d) ArchGL.focusOn({ x: selectedBlock.x');
      expect(src).toContain('if (d.showProject === true && d.projectImport)');
      expect(src).toContain('function addSpanFrame(');
      expect(src).toContain("tone: 'floor'");
      expect(src).toContain(" + ' (span ' + (Math.abs(cell.x) * 2 + 1) + ')'");
      expect(src).toContain("'  \\u00B7 Aligned ' + alignInfo.axis");
      expect(src).toContain("if (d.showDesign && d.designTab === 'region')");
      expect(src).toContain('new T.CircleGeometry(0.47, 32).rotateX(Math.PI / 2)');
      expect(src).toContain('#arch-studio-region:has(.arch-studio-inquiry) .arch-studio-main');
      expect(src).toContain("'data-arch-replay': showReplay ? 'true' : undefined");

      // Empty build + Heatmap shows helpful empty hint instead of silent nothing
      const emptyHeat = await mountArchStudio(file, { blocks: [], editorView: '3d', showHeatmap: true });
      try {
        expect(emptyHeat.host.querySelector('[data-arch-heatmap-empty="true"]')).not.toBeNull();
      } finally {
        await emptyHeat.cleanup();
      }

      // Clicking a Heatmap top-load row selects that block; Budget preset pills update budget cleanly; Escape closes Inquiry
      const mounted = await mountArchStudio(file, {
        blocks: [
          { x: 0, y: 0, z: 0, shape: 'block', material: 'stone', color: '#94a3b8', rotation: 0 },
          { x: 0, y: 1, z: 0, shape: 'block', material: 'metal', color: '#cbd5e1', rotation: 0 },
        ],
        editorView: '3d',
        showHeatmap: true,
        budgetEnabled: true,
        budget: 200,
        showInquiryLab: true,
      });
      try {
        const heatBtn = mounted.host.querySelector('[data-arch-heat-key="0,0,0"]');
        expect(heatBtn).not.toBeNull();
        await React.act(async () => { heatBtn.click(); });
        expect(mounted.latest().selectedBlockKey).toBe('0,0,0');

        const preset500 = mounted.host.querySelector('[data-arch-budget-preset="500"]');
        expect(preset500).not.toBeNull();
        await React.act(async () => { preset500.click(); });
        expect(mounted.latest().budget).toBe(500);

        // Escape clears selection first, then dismisses Inquiry lab
        const region = mounted.host.querySelector('#arch-studio-region');
        await React.act(async () => { region.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); });
        expect(mounted.latest().selectedBlockKey).toBe('');
        await React.act(async () => { region.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); });
        expect(mounted.latest().showInquiryLab).toBe(false);
      } finally {
        await mounted.cleanup();
      }
    });

    it('supports 3D/2D Replay diff highlights, clickable profile/timeline bars, 2D symmetry twin preview, and synced quake shake', async () => {
      const src = fs.readFileSync(file, 'utf8');
      expect(src).toContain('function applyReplayDiff(diff)');
      expect(src).toContain('replayDiffVisible: !!(replayDiffGroup && replayDiffGroup.visible)');
      expect(src).toContain('var baseCx = latestPlateBounds ? (latestPlateBounds.xStart + latestPlateBounds.xEnd) / 2 : 0;');
      expect(src).toContain('if (customEdgeMesh) customEdgeMesh.position.set(dx, 0, dz);');
      expect(src).toContain('if (contactShadowMesh) contactShadowMesh.position.set(dx, 0, dz);');
      expect(src).not.toContain('latestPlateBounds.cx');

      // Clickable Cross-Section Explorer depth profile bars select Z depth directly
      const secMount = await mountArchStudio(file, {
        blocks: [
          { x: 0, y: 0, z: -2, shape: 'block', material: 'stone', color: '#94a3b8', rotation: 0 },
          { x: 0, y: 0, z: 1, shape: 'arch', material: 'marble', color: '#f1f5f9', rotation: 0 },
        ],
        editorView: 'grid',
        showSlice: true,
      });
      try {
        const barZ1 = secMount.host.querySelector('[data-arch-section-bar="1"]');
        expect(barZ1).not.toBeNull();
        await React.act(async () => { barZ1.dispatchEvent(new MouseEvent('click', { bubbles: true })); });
        expect(secMount.latest().sliceZ).toBe(1);
        expect(secMount.latest().sliceZSelected).toBe(true);
      } finally {
        await secMount.cleanup();
      }

      // Clickable Replay timeline bars + 2D Grid Replay diff rings (added / changed / removed)
      const step0 = [
        { x: 0, y: 0, z: 0, shape: 'block', material: 'stone', color: '#94a3b8', rotation: 0 },
        { x: -1, y: 0, z: 0, shape: 'block', material: 'brick', color: '#b45309', rotation: 0 },
      ];
      const step1 = [
        { x: 0, y: 0, z: 0, shape: 'block', material: 'marble', color: '#f1f5f9', rotation: 0 },
        { x: 1, y: 0, z: 0, shape: 'column', material: 'stone', color: '#94a3b8', rotation: 0 },
      ];
      const repMount = await mountArchStudio(file, {
        blocks: step1,
        undoStack: [step0],
        showReplay: true,
        replayStep: 0,
        editorView: 'grid',
      });
      try {
        const barStep1 = repMount.host.querySelector('[data-arch-replay-bar="1"]');
        expect(barStep1).not.toBeNull();
        await React.act(async () => { barStep1.dispatchEvent(new MouseEvent('click', { bubbles: true })); });
        expect(repMount.latest().replayStep).toBe(1);
        expect(repMount.host.querySelector('[data-arch-cell="1,0,0"][data-arch-grid-replay-diff="added"]')).not.toBeNull();
        expect(repMount.host.querySelector('[data-arch-cell="0,0,0"][data-arch-grid-replay-diff="changed"]')).not.toBeNull();
        expect(repMount.host.querySelector('[data-arch-cell="-1,0,0"][data-arch-grid-replay-diff="removed"]')).not.toBeNull();
      } finally {
        await repMount.cleanup();
      }

      // 2D Floor Grid Symmetry Twin Cursor preview at (-cursorX, cursorZ)
      const symMount = await mountArchStudio(file, {
        blocks: [{ x: 0, y: 0, z: 0, shape: 'block', material: 'stone', color: '#94a3b8', rotation: 0 }],
        editorView: 'grid',
        symmetryMode: true,
        gridCursorX: 2,
        gridCursorZ: 0,
      });
      try {
        expect(symMount.host.querySelector('[data-arch-cell="-2,0,0"][data-arch-grid-sym-mirror="true"]')).not.toBeNull();
        expect(symMount.host.querySelector('[data-arch-cell="2,0,0"][data-arch-grid-sym-mirror="true"]')).toBeNull();
      } finally {
        await symMount.cleanup();
      }
    });

    it('renders CAD shape symbols, Drawing hover pill, 1-click floor chips, floating hover foresight, and Revision Compare 3D/2D diff', async () => {
      const src = fs.readFileSync(file, 'utf8');
      expect(src).toContain("'  \\u00B7 \\u26A0 Floating'");
      expect(src).toContain('var willFloat = false;');
      expect(src).toContain("'data-arch-drawing-hover': 'true'");
      expect(src).toContain('data-drawing-symbol="');

      // CAD shape symbols in both Plan and Front elevation SVG (all valid XML)
      const cadBlocks = [
        { x: 0, y: 0, z: 0, shape: 'door', material: 'wood', color: '#92400e', rotation: 0 },
        { x: 1, y: 0, z: 0, shape: 'column', material: 'marble', color: '#f1f5f9', rotation: 0 },
        { x: 2, y: 0, z: 0, shape: 'ramp', material: 'stone', color: '#94a3b8', rotation: 90 },
        { x: 3, y: 0, z: 0, shape: 'slab', material: 'stone', color: '#94a3b8', rotation: 0 },
        { x: 1, y: 1, z: 0, shape: 'dome', material: 'glass', color: '#38bdf8', rotation: 0 },
        { x: 2, y: 1, z: 0, shape: 'roof', material: 'brick', color: '#b45309', rotation: 0 },
        { x: 3, y: 1, z: 0, shape: 'pyramid', material: 'stone', color: '#94a3b8', rotation: 0 },
      ];
      const planSvg = window.__alloArchDrawing.svg(window.__alloArchDrawing.project(cadBlocks, { view: 'plan', floor: 0 }));
      const frontSvg = window.__alloArchDrawing.svg(window.__alloArchDrawing.project(cadBlocks, { view: 'front' }));
      for (const sym of ['door', 'column', 'ramp']) expect(planSvg).toContain(`data-drawing-symbol="${sym}"`);
      for (const sym of ['door', 'column', 'ramp', 'slab', 'dome', 'roof', 'pyramid']) expect(frontSvg).toContain(`data-drawing-symbol="${sym}"`);
      expect(new DOMParser().parseFromString(planSvg, 'image/svg+xml').querySelector('parsererror')).toBeNull();
      expect(new DOMParser().parseFromString(frontSvg, 'image/svg+xml').querySelector('parsererror')).toBeNull();

      // 1-click occupied floor quick-chips in Floor Layer Filter
      const floorMount = await mountArchStudio(file, { blocks: cadBlocks, editorView: '3d', viewLayer: -1 });
      try {
        const chipY1 = floorMount.host.querySelector('[data-arch-floor-chip="1"]');
        expect(chipY1).not.toBeNull();
        await React.act(async () => { chipY1.click(); });
        expect(floorMount.latest().viewLayer).toBe(1);
        const chipAll = floorMount.host.querySelector('[data-arch-floor-chip="all"]');
        await React.act(async () => { chipAll.click(); });
        expect(floorMount.latest().viewLayer).toBe(-1);
      } finally {
        await floorMount.cleanup();
      }

      // Revision Compare highlights added / changed / removed cells in 2D Floor Grid (and submits 3D diff)
      const savedSnap = [{
        id: 'snap_p22',
        name: 'Baseline V1',
        notes: '',
        blocks: [
          { x: 0, y: 0, z: 0, shape: 'block', material: 'stone', color: '#94a3b8', rotation: 0 },
          { x: -1, y: 0, z: 0, shape: 'block', material: 'brick', color: '#b45309', rotation: 0 },
        ],
        blockCount: 2,
        dims: '2×1×1',
        stability: 100,
        timestamp: Date.now()
      }];
      localStorage.setItem('alloflow_archstudio_builds', JSON.stringify(savedSnap));
      const revMount = await mountArchStudio(file, {
        blocks: [
          { x: 0, y: 0, z: 0, shape: 'column', material: 'marble', color: '#f1f5f9', rotation: 0 },
          { x: 1, y: 0, z: 0, shape: 'arch', material: 'marble', color: '#f1f5f9', rotation: 0 },
        ],
        editorView: 'grid',
        showProject: true,
        projectCompareId: 'snap_p22',
      });
      try {
        expect(revMount.host.querySelector('[data-arch-cell="1,0,0"][data-arch-grid-replay-diff="added"]')).not.toBeNull();
        expect(revMount.host.querySelector('[data-arch-cell="0,0,0"][data-arch-grid-replay-diff="changed"]')).not.toBeNull();
        expect(revMount.host.querySelector('[data-arch-cell="-1,0,0"][data-arch-grid-replay-diff="removed"]')).not.toBeNull();
      } finally {
        localStorage.removeItem('alloflow_archstudio_builds');
        await revMount.cleanup();
      }

      // Drawing Desk mounts the zero-rerender hover inspection pill
      const drawMount = await mountArchStudio(file, { blocks: cadBlocks, showDrawings: true, drawingView: 'front' });
      try {
        expect(drawMount.host.querySelector('[data-arch-drawing-hover="true"]')).not.toBeNull();
      } finally {
        await drawMount.cleanup();
      }
    });

    it('supports Blueprint cube edge glow, interactive bottom stats, Drawing click-to-select -> 3D focus, and Coach action shortcuts', async () => {
      const src = fs.readFileSync(file, 'utf8');
      expect(src).toContain('if (batch && batch.edges && batch.edges.material)');
      expect(src).toContain('if (batch && batch.edges) batch.edges.position.set(dx, 0, dz);');
      expect(src).toContain('data-drawing-selected="true"');

      // Interactive Bottom Stats Bar tiles open their exact panels in 1 click
      const sampleBlocks = [
        { x: 0, y: 0, z: 0, shape: 'block', material: 'stone', color: '#94a3b8', rotation: 0 },
        { x: 1, y: 0, z: 0, shape: 'block', material: 'brick', color: '#b45309', rotation: 0 },
        { x: 0, y: 2, z: 0, shape: 'arch', material: 'marble', color: '#f1f5f9', rotation: 0 }, // floating!
      ];
      const statsMount = await mountArchStudio(file, { blocks: sampleBlocks, editorView: '3d', budgetEnabled: true });
      try {
        // Coach action button surfaces Gravity when floating blocks exist
        const coachGrav = statsMount.host.querySelector('[data-arch-coach-action="gravity"]');
        expect(coachGrav).not.toBeNull();

        await React.act(async () => { statsMount.host.querySelector('[data-arch-stat-action="analysis"]').click(); });
        expect(statsMount.latest().showAnalysis).toBe(true);

        await React.act(async () => { statsMount.host.querySelector('[data-arch-stat-action="stats"]').click(); });
        expect(statsMount.latest().showStats).toBe(true);

        await React.act(async () => { statsMount.host.querySelector('[data-arch-stat-action="schedule"]').click(); });
        expect(statsMount.latest().showBOM).toBe(true);

        await React.act(async () => { statsMount.host.querySelector('[data-arch-stat-action="challenges"]').click(); });
        expect(statsMount.latest().showChallenges).toBe(true);
      } finally {
        await statsMount.cleanup();
      }

      // Drawing Desk click-to-select highlights cell in SVG and exposes 1-click jump back to 3D
      const drawSel = await mountArchStudio(file, { blocks: sampleBlocks, showDrawings: true, drawingView: 'front' });
      try {
        const cellRect = drawSel.host.querySelector('[data-block="0,2,0"]');
        expect(cellRect).not.toBeNull();
        await React.act(async () => { cellRect.dispatchEvent(new MouseEvent('click', { bubbles: true })); });
        expect(drawSel.latest().selectedBlockKey).toBe('0,2,0');
        expect(drawSel.host.querySelector('[data-drawing-selected="true"]')).not.toBeNull();

        const jump3d = drawSel.host.querySelector('[data-arch-drawing-focus-3d="true"]');
        expect(jump3d).not.toBeNull();
        await React.act(async () => { jump3d.click(); });
        expect(drawSel.latest().showDrawings).toBe(false);
        expect(drawSel.latest().editorView).toBe('3d');
      } finally {
        await drawSel.cleanup();
      }
    });

    it('supports 3D selected-block elevation plumb line, 2D Floor Grid X/Z coordinate rulers & cursor ring, 1-click stage lighting cycler, and B/M keyboard shortcuts', async () => {
      const src = fs.readFileSync(file, 'utf8');
      expect(src).toContain('selectionPlumbVisible: !!(selectionPlumb && selectionPlumb.visible)');
      expect(src).toContain('selectionMesh.userData.basePos');
      expect(src).toContain('if (selectionPlumb) selectionPlumb.position.set(dx, 0, dz);');

      // 1-click Stage Lighting Mood Cycler (studio -> daylight -> golden -> studio) and B / M keyboard shortcuts
      const stageMount = await mountArchStudio(file, {
        blocks: [{ x: 0, y: 0, z: 0, shape: 'block', material: 'stone', color: '#94a3b8', rotation: 0 }],
        editorView: '3d',
        sceneLighting: 'studio',
        blueprintView: false,
        symmetryMode: false
      });
      try {
        const cycleBtn = () => stageMount.host.querySelector('[data-arch-lighting-cycle]');
        expect(cycleBtn()?.getAttribute('data-arch-lighting-cycle')).toBe('studio');
        await React.act(async () => { cycleBtn().click(); });
        expect(stageMount.latest().sceneLighting).toBe('daylight');
        expect(cycleBtn()?.getAttribute('data-arch-lighting-cycle')).toBe('daylight');
        await React.act(async () => { cycleBtn().click(); });
        expect(stageMount.latest().sceneLighting).toBe('golden');
        expect(cycleBtn()?.getAttribute('data-arch-lighting-cycle')).toBe('golden');
        await React.act(async () => { cycleBtn().click(); });
        expect(stageMount.latest().sceneLighting).toBe('studio');

        // B toggles Blueprint View (and hides the lighting cycler); M toggles Symmetry Mode
        const region = stageMount.host.querySelector('#arch-studio-region');
        expect(region).not.toBeNull();
        await React.act(async () => {
          region.dispatchEvent(new KeyboardEvent('keydown', { key: 'b', bubbles: true, cancelable: true }));
        });
        expect(stageMount.latest().blueprintView).toBe(true);
        expect(cycleBtn()).toBeNull();

        await React.act(async () => {
          region.dispatchEvent(new KeyboardEvent('keydown', { key: 'm', bubbles: true, cancelable: true }));
        });
        expect(stageMount.latest().symmetryMode).toBe(true);

        // Guard: B/M inside an input element must NOT toggle Blueprint/Symmetry
        const dummyInput = document.createElement('input');
        region.appendChild(dummyInput);
        await React.act(async () => {
          dummyInput.dispatchEvent(new KeyboardEvent('keydown', { key: 'b', bubbles: true, cancelable: true }));
          dummyInput.dispatchEvent(new KeyboardEvent('keydown', { key: 'm', bubbles: true, cancelable: true }));
        });
        expect(stageMount.latest().blueprintView).toBe(true);
        expect(stageMount.latest().symmetryMode).toBe(true);
        region.removeChild(dummyInput);
      } finally {
        await stageMount.cleanup();
      }

      // 2D Floor Grid X/Z coordinate rulers, active cursor ring, origin cell, and strict ARIA grid roles
      const gridMount = await mountArchStudio(file, {
        blocks: [{ x: 1, y: 0, z: -1, shape: 'block', material: 'brick', color: '#b45309', rotation: 0 }],
        editorView: 'grid',
        gridCursorX: 2,
        gridCursorZ: 1,
        symmetryMode: true
      });
      try {
        const xRuler = gridMount.host.querySelector('[data-arch-grid-x-ruler="true"]');
        const zRuler = gridMount.host.querySelector('[data-arch-grid-z-ruler="true"]');
        expect(xRuler).not.toBeNull();
        expect(zRuler).not.toBeNull();
        expect(xRuler.getAttribute('aria-hidden')).toBe('true');
        expect(zRuler.getAttribute('aria-hidden')).toBe('true');
        expect(xRuler.querySelector('.arch-ruler-active')?.textContent).toBe('2');
        expect(zRuler.querySelector('.arch-ruler-active')?.textContent).toBe('1');
        expect(xRuler.querySelector('.arch-ruler-origin-x')?.textContent).toBe('0');
        expect(zRuler.querySelector('.arch-ruler-origin-z')?.textContent).toBe('0');

        const activeCell = gridMount.host.querySelector('[data-arch-grid-active-cursor="true"]');
        expect(activeCell?.getAttribute('data-arch-cell')).toBe('2,0,1');
        const originCell = gridMount.host.querySelector('[data-arch-grid-origin="true"]');
        expect(originCell?.getAttribute('data-arch-cell')).toBe('0,0,0');

        // WCAG ARIA grid integrity: every direct child of role="grid" is role="row"
        const gridEl = gridMount.host.querySelector('[role="grid"]');
        expect(gridEl).not.toBeNull();
        for (const child of Array.from(gridEl.children)) {
          expect(child.getAttribute('role')).toBe('row');
        }
      } finally {
        await gridMount.cleanup();
      }
    });

    it('supports lighting-harmonized grid tinting, 2D Floor Grid floating badges, 1-click Style brushes, interactive Schedule filtering, and H/X shortcuts', async () => {
      const src = fs.readFileSync(file, 'utf8');
      expect(src).toContain('gridTint: 0xffe4bd');
      expect(src).toContain('groundGrid.material.color.setHex(mood.gridTint');
      expect(src).toContain('groundGrid.userData.baseOpacity = baseGridOpacity');

      // 2D Floor Grid floating-block badges on elevated unsupported blocks (Y > 0)
      const floatBlocks = [
        { x: 0, y: 0, z: 0, shape: 'block', material: 'stone', color: '#94a3b8', rotation: 0 },
        { x: 0, y: 1, z: 0, shape: 'block', material: 'stone', color: '#94a3b8', rotation: 0 }, // supported
        { x: 2, y: 1, z: 0, shape: 'arch', material: 'marble', color: '#f1f5f9', rotation: 0 }, // floating!
      ];
      const gridFloat = await mountArchStudio(file, { blocks: floatBlocks, editorView: 'grid', editLayer: 1 });
      try {
        expect(gridFloat.host.querySelector('[data-arch-cell="0,1,0"][data-arch-grid-floating="true"]')).toBeNull();
        const flCell = gridFloat.host.querySelector('[data-arch-cell="2,1,0"][data-arch-grid-floating="true"]');
        expect(flCell).not.toBeNull();
        expect(flCell.querySelector('.arch-grid-float-badge')?.getAttribute('aria-hidden')).toBe('true');
      } finally {
        await gridFloat.cleanup();
      }

      // Architecture Styles 1-click brush preset application
      const styleMount = await mountArchStudio(file, { blocks: floatBlocks, editorView: '3d', showStyleGuide: true, mode: 'erase', activeMaterial: 'stone', activeShape: 'block', symmetryMode: false });
      try {
        const classicalBtn = styleMount.host.querySelector('[data-arch-style-apply="classical"]');
        expect(classicalBtn).not.toBeNull();
        await React.act(async () => { classicalBtn.click(); });
        expect(styleMount.latest().mode).toBe('place');
        expect(styleMount.latest().activeMaterial).toBe('marble');
        expect(styleMount.latest().activeShape).toBe('column');
        expect(styleMount.latest().symmetryMode).toBe(true);
        expect(styleMount.host.querySelector('[data-arch-style-apply="classical"]')?.getAttribute('aria-pressed')).toBe('true');
      } finally {
        await styleMount.cleanup();
      }

      // Materials Schedule interactive click-to-filter row toggles filterMaterial on/off
      const schedMount = await mountArchStudio(file, { blocks: floatBlocks, editorView: '3d', showBOM: true, filterMaterial: '' });
      try {
        const marbleBtn = () => schedMount.host.querySelector('[data-arch-schedule-filter="marble"]');
        expect(marbleBtn()).not.toBeNull();
        expect(marbleBtn().getAttribute('aria-pressed')).toBe('false');
        await React.act(async () => { marbleBtn().click(); });
        expect(schedMount.latest().filterMaterial).toBe('marble');
        expect(marbleBtn().getAttribute('aria-pressed')).toBe('true');
        await React.act(async () => { marbleBtn().click(); });
        expect(schedMount.latest().filterMaterial).toBe('');
      } finally {
        await schedMount.cleanup();
      }

      // Scoped H (Load Heatmap), X (Cross-Section), & L (Lighting cycle) authoring shortcuts (guarded against inputs)
      const keyMount = await mountArchStudio(file, { blocks: floatBlocks, editorView: '3d', showHeatmap: false, showSlice: false, sceneLighting: 'studio', blueprintView: false });
      try {
        const region = keyMount.host.querySelector('#arch-studio-region');
        await React.act(async () => {
          region.dispatchEvent(new KeyboardEvent('keydown', { key: 'h', bubbles: true, cancelable: true }));
          region.dispatchEvent(new KeyboardEvent('keydown', { key: 'x', bubbles: true, cancelable: true }));
          region.dispatchEvent(new KeyboardEvent('keydown', { key: 'l', bubbles: true, cancelable: true }));
        });
        expect(keyMount.latest().showHeatmap).toBe(true);
        expect(keyMount.latest().showSlice).toBe(true);
        expect(keyMount.latest().sceneLighting).toBe('daylight');
        const inp = document.createElement('input');
        region.appendChild(inp);
        await React.act(async () => {
          inp.dispatchEvent(new KeyboardEvent('keydown', { key: 'h', bubbles: true, cancelable: true }));
          inp.dispatchEvent(new KeyboardEvent('keydown', { key: 'x', bubbles: true, cancelable: true }));
          inp.dispatchEvent(new KeyboardEvent('keydown', { key: 'l', bubbles: true, cancelable: true }));
        });
        expect(keyMount.latest().showHeatmap).toBe(true);
        expect(keyMount.latest().showSlice).toBe(true);
        expect(keyMount.latest().sceneLighting).toBe('daylight');
        region.removeChild(inp);
      } finally {
        await keyMount.cleanup();
      }
    });

    it('supports 3D holographic voxel previews, 2D Floor Grid quick-chips & underlay icons, interactive Budget filters, and Gallery persistent save + 1-click diff compare', async () => {
      const src = fs.readFileSync(file, 'utf8');
      expect(src).toContain('buildPreviewCells: buildPreviewCellCount');
      expect(src).toContain('var holo = new T.InstancedMesh(voxelGeo, voxelMat, hCells.length);');
      expect(src).toContain('minX: tSel.bounds.minX + tOff.dx');

      const sample = [
        { x: 0, y: 0, z: 0, shape: 'column', material: 'marble', color: '#f1f5f9', rotation: 0 },
        { x: 1, y: 0, z: 0, shape: 'block', material: 'brick', color: '#b45309', rotation: 0 },
        { x: 1, y: 1, z: 0, shape: 'arch', material: 'stone', color: '#94a3b8', rotation: 0 },
      ];

      // 2D Floor Grid 1-click occupied-floor quick-chips + ghosted below-floor shape icon inside underlay
      const gridMount = await mountArchStudio(file, { blocks: sample, editorView: 'grid', editLayer: 1, gridShowBelow: true });
      try {
        const chips = gridMount.host.querySelector('[data-arch-grid-floor-chips="true"]');
        expect(chips).not.toBeNull();
        expect(gridMount.host.querySelector('[data-arch-grid-floor-chip="0"]')).not.toBeNull();
        expect(gridMount.host.querySelector('[data-arch-grid-floor-chip="1"]')?.getAttribute('aria-pressed')).toBe('true');
        expect(gridMount.host.querySelector('[data-arch-grid-floor-chip="2"]')).not.toBeNull();
        const underlay = gridMount.host.querySelector('[data-arch-cell="0,1,0"] [data-arch-underlay="true"]');
        expect(underlay).not.toBeNull();
        expect(underlay.querySelector('.arch-grid-underlay-icon')?.textContent?.length).toBeGreaterThan(0);
        await React.act(async () => { gridMount.host.querySelector('[data-arch-grid-floor-chip="0"]').click(); });
        expect(gridMount.latest().editLayer).toBe(0);
      } finally {
        await gridMount.cleanup();
      }

      // Interactive Budget Cost-by-Material 3D filter chips
      const budgetMount = await mountArchStudio(file, { blocks: sample, editorView: '3d', budgetEnabled: true, filterMaterial: '' });
      try {
        const marbleChip = () => budgetMount.host.querySelector('[data-arch-budget-filter="marble"]');
        expect(marbleChip()).not.toBeNull();
        expect(marbleChip().getAttribute('aria-pressed')).toBe('false');
        await React.act(async () => { marbleChip().click(); });
        expect(budgetMount.latest().filterMaterial).toBe('marble');
        expect(marbleChip().getAttribute('aria-pressed')).toBe('true');
        await React.act(async () => { marbleChip().click(); });
        expect(budgetMount.latest().filterMaterial).toBe('');
      } finally {
        await budgetMount.cleanup();
      }

      // Gallery persistent Save Current Build + 1-click 3D/2D Diff Compare toggle
      const snap = [{
        id: 'gal_p26',
        name: 'Saved Villa',
        blocks: [
          { x: 0, y: 0, z: 0, shape: 'block', material: 'stone', color: '#94a3b8', rotation: 0 },
          { x: -1, y: 0, z: 0, shape: 'block', material: 'wood', color: '#92400e', rotation: 0 },
        ],
        blockCount: 2,
        dims: '2×1×1',
        stability: 100,
        timestamp: Date.now()
      }];
      localStorage.setItem('alloflow_archstudio_builds', JSON.stringify(snap));
      const galMount = await mountArchStudio(file, { blocks: sample, editorView: 'grid', editLayer: 0, showGallery: true });
      try {
        expect(galMount.host.querySelector('[data-arch-gallery-save="true"]')).not.toBeNull();
        const cmpBtn = () => galMount.host.querySelector('[data-arch-gallery-compare="gal_p26"]');
        expect(cmpBtn()).not.toBeNull();
        expect(cmpBtn().getAttribute('aria-pressed')).toBe('false');
        await React.act(async () => { cmpBtn().click(); });
        expect(galMount.latest().galleryCompareId).toBe('gal_p26');
        expect(cmpBtn().getAttribute('aria-pressed')).toBe('true');
        expect(galMount.host.querySelector('[data-arch-gallery-diff-summary="true"]')?.textContent).toContain('+2 added');
        expect(galMount.host.querySelector('[data-arch-cell="0,0,0"][data-arch-grid-replay-diff="changed"]')).not.toBeNull();
        expect(galMount.host.querySelector('[data-arch-cell="1,0,0"][data-arch-grid-replay-diff="added"]')).not.toBeNull();
        expect(galMount.host.querySelector('[data-arch-cell="-1,0,0"][data-arch-grid-replay-diff="removed"]')).not.toBeNull();
      } finally {
        localStorage.removeItem('alloflow_archstudio_builds');
        await galMount.cleanup();
      }
    });

    it('supports 3D hologram conflict X-ray cages, Frame 3D preview buttons, compact Floor Grid spacing, Drawing 2x PNG export, and live Share Code validation', async () => {
      const src = fs.readFileSync(file, 'utf8');
      expect(src).toContain('buildPreviewConflicts: buildPreviewConflictCount');
      expect(src).toContain('focusBounds: function (bp)');
      expect(src).toContain('badScl = new T.Vector3(1.14, 1.14, 1.14)');

      const sample = [
        { x: 0, y: 0, z: 0, shape: 'block', material: 'stone', color: '#94a3b8', rotation: 0 },
        { x: 1, y: 0, z: 0, shape: 'column', material: 'marble', color: '#f1f5f9', rotation: 0 },
      ];

      // Template Library & Design Workbench expose Frame 3D preview button
      const tmplMount = await mountArchStudio(file, { blocks: sample, editorView: '3d', showTemplates: true });
      try {
        expect(tmplMount.host.querySelector('[data-arch-preview-frame="true"]')).not.toBeNull();
      } finally {
        await tmplMount.cleanup();
      }
      const desMount = await mountArchStudio(file, { blocks: sample, editorView: '3d', showDesign: true, designTab: 'build' });
      try {
        expect(desMount.host.querySelector('[data-arch-preview-frame="true"]')).not.toBeNull();
      } finally {
        await desMount.cleanup();
      }

      // Drawing Desk mounts 2x HiDPI PNG export button
      const drawMount = await mountArchStudio(file, { blocks: sample, showDrawings: true, drawingView: 'front' });
      try {
        const pngBtn = drawMount.host.querySelector('[data-arch-drawing-png="true"]');
        expect(pngBtn).not.toBeNull();
        expect(pngBtn.disabled).toBe(false);
      } finally {
        await drawMount.cleanup();
      }

      // Share Build live share-code pre-validation (valid vs invalid) + quick Screenshot PNG button
      const validCode = btoa(JSON.stringify({ v: 1, b: [[0, 0, 0, 'block', 'stone', '#94a3b8', 0], [1, 0, 0, 'arch', 'marble', '#f1f5f9', 0]] }));
      const shareValid = await mountArchStudio(file, { blocks: sample, editorView: '3d', showShare: true, importCode: validCode });
      try {
        expect(shareValid.host.querySelector('[data-arch-share-screenshot="true"]')).not.toBeNull();
        expect(shareValid.host.querySelector('[data-arch-share-preview="valid"]')?.textContent).toContain('2 blocks ready');
        expect(shareValid.host.querySelector('[data-arch-share-import="true"]')?.disabled).toBe(false);
      } finally {
        await shareValid.cleanup();
      }
      const shareBad = await mountArchStudio(file, { blocks: sample, editorView: '3d', showShare: true, importCode: 'not-valid-base64!!!' });
      try {
        expect(shareBad.host.querySelector('[data-arch-share-preview="invalid"]')).not.toBeNull();
        expect(shareBad.host.querySelector('[data-arch-share-import="true"]')?.disabled).toBe(true);
      } finally {
        await shareBad.cleanup();
      }
    });
  });
}

it('keeps source and public mirrors synchronized for Architecture Studio', () => {
  expect(fs.readFileSync(files[0], 'utf8')).toBe(fs.readFileSync(files[1], 'utf8'));
});
