import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';

describe('STEM fullscreen sizing sweep (Flight Sim & RoadReady)', () => {
  it('overrides inline calc(100vh - 80px) height/maxHeight in Flight Sim fullscreen CSS', () => {
    const src = readFileSync('stem_lab/stem_tool_flightsim.js', 'utf8');
    expect(src).toContain('#skyschool-flight-container:fullscreen,#skyschool-flight-container:-webkit-full-screen{width:100vw!important;height:100vh!important;height:100dvh!important;min-height:100vh!important;max-height:none!important;border-radius:0!important;border:0!important}');
  });

  it('overrides inline clamp(360px, ..., 760px) height cap in RoadReady fullscreen CSS', () => {
    const src = readFileSync('stem_lab/stem_tool_roadready.js', 'utf8');
    expect(src).toContain('.rr-drive-shell:fullscreen,.rr-drive-shell:-webkit-full-screen{width:100vw!important;height:100vh!important;height:100dvh!important;min-height:100vh!important;max-height:none!important;border-radius:0!important;}');
  });
});
