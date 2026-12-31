# AlloFlow Main-Platform ARIA & Toast Localization Review Sheet (70 Keys × 63 Locales)

> **Status:** AI-drafted pending native speaker verification.
> Reviewers can enter overrides in `Native_Reviewer_Override` in `translator_review_70_keys.csv` and apply them with `node dev-tools/apply_translator_overrides.cjs docs/i18n/translator_review_70_keys.csv`.

- **Keys:** 70 (Symbol Studio Visual Supports, Dynamic Assessment, Adventure, Lesson Map, Educator Hub, Analysis, Simplified, Report Writer, Export, SPED Timelines)
- **Locales:** 63 (including 6 RTL: arabic, dari, farsi, hebrew, pashto, urdu)
- **Total entries:** 4410

## Canonical English Keys

| Key | Placeholders | Canonical English |
|---|---|---|
| `export_status.ims_key_strip_stopped` | — | IMS export stopped: could not verify teacher answer keys were removed. |
| `spedtl.import_read_error` | — | Import failed: read error |
| `adventure.class_vote_ai_disabled_toast` | — | Class Vote stays ON while Student AI is disabled (enable Student AI in session settings for individual student adventures). |
| `symbol_studio.vs_open_aria` | — | Open Visual Supports & Task Analysis |
| `symbol_studio.vs_exported_html_toast` | {file} | Exported zero-script printable HTML ({file}) |
| `symbol_studio.vs_back_quick_boards_aria` | — | Back to Quick Boards |
| `symbol_studio.vs_tools_group_aria` | — | Visual support tools |
| `symbol_studio.vs_learner_code_aria` | — | Learner code pseudonym |
| `symbol_studio.vs_language_aria` | — | Visual support language |
| `symbol_studio.vs_first_panel_aria` | — | First-Then first panel label |
| `symbol_studio.vs_then_panel_aria` | — | First-Then then panel label |
| `symbol_studio.vs_export_first_then_aria` | — | Export printable First-Then HTML |
| `symbol_studio.vs_schedule_title_aria` | — | Daily visual schedule title |
| `symbol_studio.vs_schedule_steps_aria` | — | Daily visual schedule steps |
| `symbol_studio.vs_export_schedule_aria` | — | Export printable Daily Visual Schedule HTML |
| `symbol_studio.vs_reinforcement_target_aria` | — | Reinforcement target |
| `symbol_studio.vs_token_goal_aria` | — | Token positive goal |
| `symbol_studio.vs_token_slot_aria` | {index}, {total} | Visual token slot {index} of {total} |
| `symbol_studio.vs_export_token_aria` | — | Export printable Token Economy HTML |
| `symbol_studio.vs_ta_title_aria` | — | Task analysis routine title |
| `symbol_studio.vs_chaining_method_aria` | — | Chaining method |
| `symbol_studio.vs_ta_steps_aria` | — | Task analysis steps |
| `symbol_studio.vs_ta_step_prompt_aria` | {step}, {trial} | Step {step} {trial} prompt level |
| `symbol_studio.vs_export_ta_aria` | — | Export printable Task-Analysis Data Sheet HTML |
| `da.incomplete_saved_toast` | — | Incomplete assessment record saved without interpretation. |
| `da.generate_all_outputs_aria` | — | Generate all five output panels in parallel |
| `da.generate_all_outputs_title` | — | Run IEP goals + accommodations + family letter + teacher handoff + monitoring plan in parallel |
| `adventure.teacher_key_panel_aria` | — | Private teacher answer key and misconceptions |
| `adventure.filter_source_paragraphs_aria` | — | Filter source reading paragraphs |
| `adventure.filter_source_placeholder` | — | Find a keyword or ¶ number... |
| `adventure.clear_source_filter_aria` | — | Clear source paragraph filter |
| `adventure.rationale_placeholder` | — | Optional: In ¶__, the text explains..., so this choice avoids... |
| `adventure.live_rationale_check_aria` | — | Live rationale check |
| `adventure.live_draft_check_aria` | — | Live draft check |
| `adventure.class_vote_ballot_aria` | — | Class vote ballot |
| `adventure.send_idea_teacher_aria` | — | Send written idea to teacher |
| `adventure.write_idea_placeholder` | — | Write your idea for the next move... |
| `adventure.write_idea_aria` | — | Write your idea for the next move |
| `adventure.class_ideas_voting_aria` | — | Class ideas and ranked choice voting |
| `adventure.voting_method_aria` | — | Voting method |
| `adventure.voting_timer_aria` | — | Voting timer |
| `adventure.vote_timer_aria` | — | Vote timer |
| `lesson_map.dbq_focus_placeholder` | — | e.g., Federalists vs. Anti-Federalists |
| `lesson_map.social_story_focus_placeholder` | — | e.g., taking turns, asking for help |
| `lesson_map.standards_placeholder` | — | e.g., NGSS MS-LS1-6, CCSS.ELA-LITERACY.RI.5.2 |
| `educator_hub.ph_course` | — | e.g. Grade 4 Math |
| `educator_hub.ph_sender` | — | e.g. Mr. Alvarez |
| `educator_hub.ph_student_note` | — | e.g. [Student] contributed thoughtful ideas during our partner discussion. |
| `educator_hub.ph_family_action` | — | e.g. Please sign and return the reading log by Friday, or let me know if you prefer a phone call. |
| `educator_hub.ph_lesson_topic` | — | e.g. Multi-step fractions practice and exit check |
| `educator_hub.ph_video_title` | — | e.g. How the Water Cycle Moves |
| `educator_hub.ph_transcript` | — | Paste transcript sentences here to generate questions and an answer key... |
| `educator_hub.ph_concepts` | — | e.g. Equivalent fractions, gravity, persuasive evidence |
| `educator_hub.ph_interests` | — | e.g. Soccer, baking, video games, Casco Bay tides |
| `educator_hub.ph_objective` | — | e.g. Explain cause and effect with one example |
| `educator_hub.ph_criteria` | — | e.g. Thesis clarity, Primary source evidence, Counterclaim, Mechanics |
| `educator_hub.ph_writing_sample` | — | Paste de-identified student writing here to draft Glow, Grow, and Concrete Next Steps... |
| `educator_hub.ph_standard` | — | e.g. MS-PS1-4: Develop a model that predicts and describes changes in particle motion, temperature, and state of a pure substance... |
| `educator_hub.ph_dok_topic` | — | e.g. Civil Rights primary sources, Linear slopes, Water cycle |
| `educator_hub.ph_dok_excerpt` | — | Paste a short excerpt or key class facts to anchor the DOK 1–4 questions... |
| `educator_hub.ph_unit_topics` | — | e.g. Fractions, Ecosystems, American Revolution |
| `educator_hub.ph_vocab_words` | — | e.g. numerator, denominator, equivalent, benchmark |
| `educator_hub.ph_unit_title` | — | e.g. Unit 4 Equivalent Fractions |
| `educator_hub.ph_coach_topic` | — | e.g. Equivalent fractions, Harriet Tubman, Persuasive essay revision |
| `educator_hub.ph_learner_seat` | — | e.g. Seat 14 or Learner A |
| `analysis.brief_html_downloaded` | — | Analysis brief HTML downloaded. |
| `analysis.reading_copy_html_downloaded` | — | Reading copy HTML downloaded. |
| `simplified.offline_reading_downloaded` | — | Offline reading copy HTML downloaded. |
| `report_writer.toast_json_size_limit` | — | Report JSON exceeds the 2 MB limit |
| `report_writer.toast_could_not_read_file` | — | Could not read file |
