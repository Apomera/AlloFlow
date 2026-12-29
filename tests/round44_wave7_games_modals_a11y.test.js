import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const read = (f) => fs.readFileSync(path.resolve(process.cwd(), f), 'utf8');

describe('Round 44: Wave 7 LiveShare, PersonaWorkspace, VideoRefPlayer, and UDLGuideModal a11y hardening', () => {
  it('guards LiveSharePanel and LiveShareStudentJoin Escape against Reading Settings, open select menus, and open details', () => {
    const src = read('live_share_source.jsx');
    const panelEsc = src.slice(src.indexOf('function LiveSharePanel('), src.indexOf('function LiveShareStudentJoin('));
    expect(panelEsc).toContain("document.querySelector('[data-allo-reading-settings]')");
    expect(panelEsc).toContain("ev.target.matches('select:open')");
    expect(panelEsc).toContain("closest('details[open]')");
    expect(panelEsc).toContain('openDetails.open = false;');

    const studentJoin = src.slice(src.indexOf('function LiveShareStudentJoin('));
    expect(studentJoin).toContain("document.querySelector('[data-allo-reading-settings]')");
    expect(studentJoin).toContain("e.target.matches('select:open')");
  });

  it('prevents accidental backdrop drag-out close and guards Escape in PersonaWorkspace teacher editor modal', () => {
    const src = read('view_persona_workspace_source.jsx');
    expect(src).toContain("event.currentTarget.dataset.backdropDown = event.target === event.currentTarget ? '1' : '';");
    expect(src).toContain("const ok = event.currentTarget.dataset.backdropDown === '1';");
    expect(src).toContain("window.document.querySelector('[data-allo-reading-settings]')");
    expect(src).toContain("event.target.matches('select:open')");
  });

  it('guards VideoRefPlayer Escape when Reading Settings overlay is open', () => {
    const src = read('view_video_ref_player_source.jsx');
    expect(src).toContain("document.querySelector('[data-allo-reading-settings]')");
    expect(src).toContain('[data-allo-reading-settings]');
  });

  it('hardens UDLGuideModal against undefined arrays and empty fallback accessible names', () => {
    const src = read('view_misc_modals_source.jsx');
    expect(src).toContain('_udlGuideFallbacks');
    expect(src).toContain("'standards.region_framework_placeholder': 'Region or framework'");
    expect(src).toContain("'standards.search_button_title': 'Search standards'");
    expect(src).toContain("'standards.consult_btn_title': 'Consult standards'");
    expect(src).toContain('const udlMessages = Array.isArray(_rawUdlMessages) ? _rawUdlMessages : [];');
    expect(src).toContain('const suggestedStandards = Array.isArray(_rawSuggestedStandards) ? _rawSuggestedStandards : [];');
  });
});
