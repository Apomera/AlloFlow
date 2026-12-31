import { describe, it, expect } from 'vitest';
import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';

const ROOT = process.cwd();
const manifest = JSON.parse(readFileSync(resolve(ROOT, 'lang/manifest.json'), 'utf8'));
const uiCore = JSON.parse(readFileSync(resolve(ROOT, 'ui_strings_core.js'), 'utf8'));
const RTL_SLUGS = new Set(['arabic', 'dari', 'farsi', 'hebrew', 'pashto', 'urdu']);

const KEYS_166 = [
  'resource_nav.next_activity', 'quiz.draft.label', 'quiz.student.next_unanswered', 'quiz.teacher_actions',
  'simplified.role_linked_original', 'simplified.role_source_unverified', 'simplified.role_source_ambiguous',
  'simplified.review_saved_readings', 'simplified.review_choose_reading', 'simplified.review_selected_reading',
  'simplified.review_source_help', 'simplified.student_source_missing',
  'launch_pad.practice_files', 'launch_pad.practice_web_hint', 'launch_pad.practice_desktop_hint',
  'launch_pad.practice_open_saved', 'launch_pad.practice_same_tab',
  'export_preview.ui.preview_estimate', 'export_preview.ui.preview_pages', 'export_preview.ui.print_page_hint',
  'export_preview.ui.review_resources', 'export_preview.ui.more_tabs',
  'glossary.sort_filter', 'hub.ai_tools_unavailable',
  'lesson_map.guide_more_tasks', 'lesson_map.guide_hide_tasks', 'lesson_map.start_material_hint',
  'lesson_map.start_tool_hint', 'lesson_map.resume_lesson', 'lesson_map.example_kept_work',
  'lesson_map.replace_source_sample', 'lesson_map.use_one_tool', 'lesson_map.add_material_cta',
  'lesson_map.choose_tool_cta', 'toolbar.setup_wizard',
  'cmd.cinematic_studio_title', 'cmd.submission_inbox_title', 'cmd.reading_no_match', 'cmd.reading_match',
  'cmd.reading_index_loading', 'cmd.stem_named_unavailable', 'cmd.stem_name_prompt', 'cmd.stem_catalog_unavailable',
  'cmd.word_sounds_goal_request', 'cmd.canvas_setup_request', 'cmd.block_suggestions_request',
  'cmd.poll_review_before_broadcast',
  'lesson_map.delivery_stale', 'lesson_map.delivery_no_document', 'lesson_map.delivery_unavailable',
  'lesson_map.delivery_limit', 'lesson_map.delivery_cross_unit', 'lesson_map.delivery_count',
  'lesson_map.delivery_scope', 'lesson_map.delivery_select', 'lesson_map.delivery_student_only',
  'lesson_map.reset', 'lesson_map.glossary_builtin_opt', 'lesson_map.done_customizing',
  'lesson_map.more_settings', 'lesson_map.writer_options', 'lesson_map.separate_source_level',
  'lesson_map.write_ai_target_grade_prefix', 'lesson_map.open_source_editor', 'lesson_map.upload_formats',
  'lesson_map.diff_pick_tool', 'lesson_map.diff_targets', 'lesson_map.saved_default_active',
  'lesson_map.defaults_saved', 'lesson_map.save_my_default', 'lesson_map.blueprint_refine_summary',
  'lesson_map.blueprint_refine_draft', 'lesson_map.blueprint_add_more_label', 'lesson_map.blueprint_refine_label',
  'lesson_map.blueprint_add_more_placeholder', 'lesson_map.blueprint_refine_placeholder',
  'lesson_map.blueprint_refine_cta', 'lesson_map.more_tool_options_aria', 'lesson_map.delivery_attached',
  'lesson_map.delivery_hint', 'lesson_map.research_settings', 'lesson_map.plan_review_passage',
  'palette.progress_left',
  'quiz.change_review.conflict', 'quiz.change_review.review_suggestion', 'quiz.change_review.check',
  'quiz.change_review.rewrite', 'quiz.change_review.correct', 'quiz.change_review.compare',
  'quiz.change_review.all', 'quiz.change_review.whole_warning', 'quiz.change_review.media',
  'quiz.change_review.type', 'quiz.change_review.prompt', 'quiz.change_review.position',
  'quiz.change_review.answers', 'quiz.change_review.explanation', 'quiz.change_review.rationale',
  'quiz.change_review.feedback', 'quiz.change_review.option_feedback', 'quiz.change_review.previous_check',
  'quiz.change_review.verdict', 'quiz.change_review.concept', 'quiz.change_review.updated',
  'quiz.change_review.question', 'quiz.change_review.all_title', 'quiz.change_review.item_title',
  'quiz.change_review.count', 'quiz.change_review.limited', 'quiz.change_review.verify_note',
  'quiz.change_review.drafted', 'quiz.change_review.reuse', 'quiz.change_review.restore_note',
  'quiz.change_review.removal', 'quiz.change_review.stale', 'quiz.change_review.saving',
  'quiz.change_review.save_all', 'quiz.change_review.failed', 'quiz.change_review.invalid',
  'quiz.change_review.restored', 'quiz.change_review.unconfirmed', 'quiz.change_review.saved_all',
  'quiz.change_review.saved', 'quiz.change_review.undo_all', 'quiz.change_review.undo',
  'quiz.change_review.incomplete', 'quiz.change_review.compare_checks', 'quiz.change_review.earlier_check',
  'quiz.change_review.latest_check', 'quiz.change_review.check_diff', 'quiz.change_review.note_only',
  'change_review.passage', 'change_review.updated_draft', 'change_review.keep', 'change_review.save',
  'change_review.saved', 'change_review.restored', 'change_review.undo', 'change_review.redo',
  'change_review.no_text', 'change_review.spacing', 'change_review.no_changes', 'change_review.show_full',
  'change_review.show_edits', 'change_review.excerpts', 'change_review.jump_before', 'change_review.jump_after',
  'analysis.fit_both', 'analysis.fit_review', 'analysis.fit_status_above', 'analysis.fit_status_within',
  'analysis.fit_status_below', 'analysis.fit_reference', 'analysis.fit_details', 'analysis.fit_next',
  'analysis.fit_split', 'analysis.fit_term', 'analysis.fit_background', 'analysis.fit_background_general',
  'analysis.fit_connect', 'analysis.fit_extend', 'analysis.fit_contrast', 'analysis.fit_checked',
  'analysis.fit_check_first', 'analysis.fit_average_words', 'analysis.fit_average_syllables',
];

const getPath = (obj, k) => k.split('.').reduce((a, p) => (a && typeof a === 'object' ? a[p] : undefined), obj);
const placeholders = (s) => [...new Set(String(s || '').match(/\{[a-zA-Z0-9_]+\}/g) || [])].sort();

describe('166 new UX & Lesson Map UI keys across all 63 shipped language packs', () => {
  it('defines all 166 keys in English ui_strings_core.js', () => {
    const missing = KEYS_166.filter((k) => typeof getPath(uiCore, k) !== 'string' || !getPath(uiCore, k).trim());
    expect(missing).toEqual([]);
  });

  it('wires all 166 keys across every shipped locale with exact placeholder parity, honest provenance, and RTL arrow polarity', () => {
    expect(manifest.available.length).toBe(63);
    const errors = [];
    for (const entry of manifest.available) {
      expect(['ai-drafted', 'partial-draft', 'english-passthrough']).toContain(entry.provenance);
      const pack = JSON.parse(readFileSync(resolve(ROOT, 'lang', entry.slug + '.js'), 'utf8'));
      const pubPack = JSON.parse(readFileSync(resolve(ROOT, 'desktop/web-app/public/lang', entry.slug + '.js'), 'utf8'));
      for (const k of KEYS_166) {
        const en = getPath(uiCore, k);
        const val = getPath(pack, k);
        const pubVal = getPath(pubPack, k);
        if (typeof val !== 'string' || !val.trim()) errors.push(`${entry.slug}: missing ${k}`);
        else if (val.trim() === k) errors.push(`${entry.slug}: raw key ${k}`);
        else if (val !== pubVal) errors.push(`${entry.slug}: public mirror drift on ${k}`);
        else if (placeholders(en).join(',') !== placeholders(val).join(',')) {
          errors.push(`${entry.slug}: placeholder mismatch on ${k}`);
        }
      }
      if (RTL_SLUGS.has(entry.slug)) {
        const cta = getPath(pack, 'lesson_map.add_material_cta');
        if (!cta || !cta.includes('←')) errors.push(`${entry.slug}: expected RTL arrow ← on lesson_map.add_material_cta`);
      }
    }
    expect(errors).toEqual([]);
  });

  it('exports side-by-side CSV and Markdown translator review sheets marked pending native review', () => {
    const csv = resolve(ROOT, 'docs/i18n/translator_review_166_keys.csv');
    const matrix = resolve(ROOT, 'docs/i18n/translator_review_166_keys_matrix.csv');
    const md = resolve(ROOT, 'docs/i18n/translator_review_166_keys.md');
    expect(existsSync(csv)).toBe(true);
    expect(existsSync(matrix)).toBe(true);
    expect(existsSync(md)).toBe(true);
    const mdText = readFileSync(md, 'utf8');
    expect(mdText).toContain('AI-drafted — pending native speaker verification');
    expect(mdText).toContain('`arabic`');
    expect(mdText).toContain('`spanish_latin_america`');
    const csvHead = readFileSync(csv, 'utf8').split(/\r?\n/)[0];
    expect(csvHead).toContain('Native_Reviewer_Override');
    expect(csvHead).toContain('AI_Draft_Translation');
  });
});
