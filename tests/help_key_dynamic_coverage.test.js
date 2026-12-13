import { afterEach, describe, expect, it } from 'vitest';
import { copyFileSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import vm from 'node:vm';

const temporary = [];
afterEach(() => { for (const dir of temporary.splice(0)) rmSync(dir, { recursive: true, force: true }); });
function audit(source, help) {
  const dir = mkdtempSync(join(tmpdir(), 'alloflow-help-'));
  temporary.push(dir);
  copyFileSync(resolve('_audit_help_keys.cjs'), join(dir, '_audit_help_keys.cjs'));
  writeFileSync(join(dir, 'fixture_source.jsx'), source);
  writeFileSync(join(dir, 'help_strings.js'), JSON.stringify(help));
  const result = spawnSync(process.execPath, [join(dir, '_audit_help_keys.cjs')], { encoding: 'utf8', windowsHide: true });
  return { status: result.status, report: readFileSync(join(dir, 'a11y-audit/help_audit.txt'), 'utf8') };
}
const pdfHelp = Object.fromEntries(['single', 'batch', 'web'].map(mode => [`pdf_audit_view_mode_${mode}_btn`, 'Help']));
describe('dynamic help-key coverage', () => {
  it('checks every complete key in JSX and compiled finite families', () => {
    const source = `<button data-help-key={'pdf_audit_view_mode_' + mode + '_btn'} />;\nReact.createElement('button', { 'data-help-key': 'pdf_audit_view_mode_' + mode + '_btn' });`;
    expect(audit(source, pdfHelp).status).toBe(0);
    const missing = { ...pdfHelp }; delete missing.pdf_audit_view_mode_batch_btn;
    const result = audit(source, missing);
    expect(result.status).toBe(1);
    expect(result.report).toContain('pdf_audit_view_mode_batch_btn');
  });
  it('does not silently ignore unknown dynamic prefixes or bare prefix literals', () => {
    for (const source of [`<button data-help-key={'unknown_step_' + step} />`, `<button data-help-key="pdf_audit_view_mode_" />`]) {
      expect(audit(source, pdfHelp).status).toBe(1);
    }
  });
  it('covers ternary data-help-key expressions in JSX and compiled code (literals, undefined/void 0, and finite families)', () => {
    const source = [
      `<button data-help-key={isTeacherMode ? "header_view_student" : "header_view_teacher"} />`,
      `React.createElement('button', { "data-help-key": isTeacherMode ? "header_view_student" : "header_view_teacher" });`,
      `<div data-help-key={isInteractiveCard ? undefined : 'concept_sort_card_item'} />`,
      `React.createElement('div', { "data-help-key": hasModalShell ? void 0 : "wcop_panel" });`,
      `<button data-help-key={mode === 'add-glossary' ? 'simplified_add_term' : 'simplified_' + mode + '_mode'} />`,
      `React.createElement('button', { "data-help-key": mode === 'add-glossary' ? 'simplified_add_term' : 'simplified_' + mode + '_mode' });`,
    ].join('\n');
    const help = {
      header_view_student: 'Student view help',
      header_view_teacher: 'Teacher view help',
      concept_sort_card_item: 'Card help',
      wcop_panel: 'Copilot help',
      simplified_add_term: 'Add term help',
      simplified_read_mode: 'Read mode help',
      simplified_define_mode: 'Define mode help',
      simplified_phonics_mode: 'Phonics mode help',
      simplified_explain_mode: 'Explain mode help',
      simplified_revise_mode: 'Revise mode help',
    };
    const ok = audit(source, help);
    expect(ok.status).toBe(0);
    expect(ok.report).toContain('Dead entries (defined but never referenced): 0');

    const missingOne = { ...help }; delete missingOne.simplified_revise_mode;
    const failOne = audit(source, missingOne);
    expect(failOne.status).toBe(1);
    expect(failOne.report).toContain('simplified_revise_mode');

    const unknownBranch = `<button data-help-key={mode === 'x' ? 'header_view_student' : 'unknown_mode_' + mode} />`;
    expect(audit(unknownBranch, help).status).toBe(1);
  });
  it('covers forwarded helpKey props on ResourceCustomInstructions and Panel without misreading unrelated metadata', () => {
    const source = [
      `<ResourceCustomInstructions premium helpKey="quiz_custom_instructions" t={t} />`,
      `React.createElement(ResourceCustomInstructions, { premium: true, helpKey: "dbq_custom_instructions", t });`,
      `<Panel helpKey="research_hub_educator_provenance" title="Provenance" />`,
      `React.createElement(Panel, { helpKey: "research_hub_educator_integration_health", title: "Health" });`,
      `const roleMeta = { id: 'navigator', helpKey: 'role_navigator_help' };`,
    ].join('\n');
    const help = {
      quiz_custom_instructions: 'Quiz custom help',
      dbq_custom_instructions: 'DBQ custom help',
      research_hub_educator_provenance: 'Provenance help',
      research_hub_educator_integration_health: 'Integration health help',
    };
    const ok = audit(source, help);
    expect(ok.status).toBe(0);
    expect(ok.report).toContain('Dead entries (defined but never referenced): 0');

    const missing = { ...help }; delete missing.research_hub_educator_provenance;
    const fail = audit(source, missing);
    expect(fail.status).toBe(1);
    expect(fail.report).toContain('research_hub_educator_provenance');
  });
  it('retains all 24 dynamically referenced keys in help_strings.js with 0 dead entries in help_audit.txt', () => {
    const help = vm.runInNewContext('(' + readFileSync(resolve('help_strings.js'), 'utf8') + ')');
    const dynamicLiveKeys = [
      'anchor_chart_custom_instructions',
      'brainstorm_custom_instructions',
      'concept_sort_custom_instructions',
      'dbq_custom_instructions',
      'faq_custom_instructions',
      'glossary_custom_instructions',
      'lesson_plan_custom_additions',
      'note_taking_custom_instructions',
      'outline_custom_instructions',
      'persona_custom_instructions',
      'quiz_custom_instructions',
      'scaffolds_custom_instructions',
      'simplified_custom_instructions',
      'visuals_custom_instructions',
      'research_hub_educator_integration_health',
      'research_hub_educator_provenance',
      'header_view_student',
      'header_view_teacher',
      'simplified_add_term',
      'simplified_define_mode',
      'simplified_explain_mode',
      'simplified_phonics_mode',
      'simplified_read_mode',
      'simplified_revise_mode',
    ];
    for (const key of dynamicLiveKeys) {
      expect(typeof help[key], `missing dynamically live key: ${key}`).toBe('string');
      expect(help[key].trim().length, `short help copy for: ${key}`).toBeGreaterThan(20);
    }
    const report = readFileSync(resolve('a11y-audit/help_audit.txt'), 'utf8');
    expect(report).toContain('MISSING definition: 0');
    expect(report).toContain('Dead entries (defined but never referenced): 0');
  });
});
