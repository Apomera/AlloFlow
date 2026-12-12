'use strict';

const assert = require('node:assert/strict');
const { mergeReviewedUI } = require('./merge_reviewed_ui.cjs');
const previous = require('./workspace_previous.json');

// Names, abbreviations and words spelled the same in the selected language.
const shared = {
  'header.nav_ai': ['acholi', 'amharic', 'burmese', 'chin_falam', 'chinese_simplified', 'chinese_traditional', 'dutch', 'esperanto', 'hausa', 'hmong', 'igbo', 'indonesian', 'japanese', 'karen', 'khmer', 'kinyarwanda', 'kirundi', 'korean', 'lao', 'lingala', 'marshallese', 'somali', 'swahili', 'tagalog', 'thai', 'tigrinya', 'vietnamese', 'yoruba'],
  'sidebar.tool_bridge': ['acholi', 'chin_falam', 'dutch', 'german', 'italian', 'lingala', 'marshallese', 'polish', 'romanian', 'russian', 'turkish'],
  'header.reading_theme_sepia': ['dutch', 'german', 'indonesian', 'polish', 'romanian', 'spanish_castilian', 'spanish_latin_america'],
  'header.reading_theme_warm': ['dutch', 'german'],
  'header.voice_volume': ['dutch', 'french', 'french_canadian', 'indonesian', 'italian', 'portuguese_angola', 'portuguese_brazil', 'portuguese_portugal'],
  'header.engine_image_gemini_cloud': ['dutch', 'french', 'indonesian', 'italian', 'romanian', 'tagalog'],
  'header.accessible': ['french', 'french_canadian'],
  'header.nav_documents': ['french', 'french_canadian'],
  'header.reading_theme_rose': ['french', 'french_canadian'],
  'header.engine_images': ['french', 'french_canadian'],
  'header.engine_image_sana_local': ['french', 'french_canadian', 'portuguese_angola', 'portuguese_brazil', 'portuguese_portugal', 'romanian', 'spanish_castilian', 'spanish_latin_america'],
  'header.engine_image_flux_local': ['french', 'french_canadian', 'portuguese_angola', 'portuguese_brazil', 'portuguese_portugal', 'romanian', 'spanish_castilian', 'spanish_latin_america'],
  'header.engine_image_sd_local': ['french', 'french_canadian', 'portuguese_angola', 'portuguese_brazil', 'portuguese_portugal', 'romanian', 'spanish_castilian', 'spanish_latin_america'],
  'header.voice_browser_group': ['tagalog']
};
const commands = {
  'student.actions_search': ['read directions', 'check my progress', 'save my work'],
  'student.voice_control_on': ['bigger text', 'read directions', 'stop listening'],
  'cmd.voice_start_done': ['bigger text', 'open the educator hub', 'stop listening']
};

mergeReviewedUI({
  name: 'workspace', count: 282,
  canReplace: (slug, key, old) => previous[slug]?.[key] === old,
  validate({ slug, translations, entries }) {
    const distinct = (prefix, ...names) => {
      const values = names.map(name => translations[prefix + '.' + name].normalize('NFC').trim().toLowerCase());
      assert.equal(new Set(values).size, names.length, slug + ' ambiguous ' + names.join(', '));
    };
    distinct('sidebar', 'reading_form_adapted', 'reading_form_original', 'reading_form_supported');
    distinct('sidebar', 'reading_role_main', 'reading_role_none', 'reading_role_supporting');
    distinct('student', 'save_drive', 'load_file');
    distinct('project_settings', 'socratic_rigor_supportive', 'socratic_rigor_standard', 'socratic_rigor_honors');
    distinct('project_settings', 'socratic_guard_strict', 'socratic_guard_guided');
    distinct('project_settings', 'posture_ai_hidden', 'posture_ai_on');
    distinct('project_settings', 'rewards_url_label', 'district_url_label');
    distinct('project_settings.ui', 'connect_portal', 'confirm_disconnect', 'cancel');
    for (const [key, source] of entries) {
      const value = translations[key];
      assert(value !== source || shared[key]?.includes(slug), slug + ' English copy at ' + key);
      for (const literal of [...(commands[key] || []),
        ...(source.match(/AlloFlow|HTTPS|script\.new|\/exec|Apps Script|Anyone|SANA-Sprint|SD-Turbo|FLUX|DOK|SPM|SLO/g) || [])]) {
        assert(value.includes(literal), slug + ' missing ' + literal + ' at ' + key);
      }
      if (source.includes('18')) {
        assert(/18|১৮|۱۸|१८/u.test(value.normalize('NFKC')), slug + ' age requirement at ' + key);
      }
    }
  }
});
