import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const read = (p) => readFileSync(resolve(p), 'utf8');

describe('Round 18: 100% rem-scaled SEL Hub typography, studio/SEL sub-overlay print hygiene & changelog parity', () => {
  it('zeroes out all remaining pixel-locked HTML micro-fonts and text-[11px] across the entire SEL Hub', () => {
    const selFiles = [
      'sel_hub/sel_tool_peersupport.js',
      'sel_hub/sel_tool_compassion.js',
      'sel_hub/sel_tool_voicedetective.js',
      'sel_hub/sel_tool_crisiscompanion.js',
      'sel_hub/sel_tool_transitions.js',
      'sel_hub/sel_tool_upstander.js',
      'sel_hub/sel_tool_selfadvocacy.js',
      'sel_hub/sel_safety_layer.js',
      'sel_hub/sel_tool_cultureexplorer.js',
    ];
    const microRe = /fontSize\s*:\s*['"](?:0\.[56]\d*rem|[89]px|1[01]px)['"]/;
    for (const f of selFiles) {
      const src = read(f);
      const htmlHits = src.split(/\r?\n/).filter((l) =>
        microRe.test(l) && !/<text\b|<tspan\b|createElement\(\s*['"](?:text|tspan)['"]|ctx\.font|fillText|svg/i.test(l)
      );
      expect(htmlHits, `Remaining micro-fonts in ${f}`).toHaveLength(0);
      expect(src.match(/text-\[(?:[89]|1[01])px\]/g) || [], `Remaining text-[8-11px] in ${f}`).toHaveLength(0);
    }
  });

  it('adds no-print print:hidden to SEL destructive confirms and studio sub-dialog overlays', () => {
    expect(read('sel_hub/sel_tool_crisiscompanion.js')).toContain("no-print print:hidden fixed inset-0 z-[10003]");
    expect(read('sel_hub/sel_tool_advocacy.js')).toContain("no-print print:hidden fixed inset-0 z-[10003]");
    for (const f of [
      'story_forge_source.jsx',
      'story_forge_module.js',
      'concept_quest_teacher_source.jsx',
      'concept_quest_teacher_module.js',
      'anchor_charts_source.jsx',
      'anchor_charts_module.js',
      'escape_room_module.js',
      'reading_library_module.js',
      'accessibility_lab_module.js',
      'cinematic_studio_module.js',
    ]) {
      expect(read(f), `${f} missing no-print print:hidden`).toContain('no-print print:hidden');
    }
  });

  it('adds @media print stylesheet and Manuals Consistent Help navigation link to changelog.html', () => {
    const ch = read('changelog.html');
    expect(ch).toContain('@media print');
    expect(ch).toContain('href="manuals.html"');
  });
});
