// Independent inventory for the static site and subset checks. Keep the
// expected routes here so a missing page is detected even when counts match.
export const PACKETS_SITE_PAGES = [
  'packets.html', 'packets-aac.html', 'packets-about.html', 'packets-cat.html',
  'packets-check.html', 'packets-choice.html', 'packets-class.html', 'packets-compile.html',
  'packets-feedback.html', 'packets-it.html', 'packets-lesson.html', 'packets-life-skills.html',
  'packets-literacy-cbm.html', 'packets-make.html', 'packets-manipulatives.html',
  'packets-math-practice.html', 'packets-maze.html', 'packets-open.html', 'packets-packs.html',
  'packets-pictures.html', 'packets-playlist.html', 'packets-present-export.html',
  'packets-qr.html', 'packets-read-along.html', 'packets-results.html', 'packets-rti.html', 'packets-sel.html',
  'packets-sound-check.html', 'packets-sound-skills-guide.html', 'packets-stem-lab.html',
  'packets-symbol-runner.html', 'packets-try.html', 'packets-verify.html',
  'packets-vocab-lookup.html', 'packets-vocab.html', 'packets-voice.html',
  // 2026-12-14: 21 pages added by the 2026-12-13 releases (311a3ff572, 47369aed58): the fourteen teaching studios,
  // the two planners, Math Studio, Offline Quiz, Drive, District setup and Research. 36 -> 57.
  'packets-area-model-teach.html', 'packets-balance-teach.html', 'packets-chain-teach.html',
  'packets-fluency-teach.html', 'packets-fraction-teach.html', 'packets-math-teach.html',
  'packets-morphology-teach.html', 'packets-number-line-teach.html', 'packets-place-value-teach.html',
  'packets-sentence-teach.html', 'packets-spelling-teach.html', 'packets-time-teach.html',
  'packets-vocab-teach.html', 'packets-word-problem-teach.html',
  'packets-lesson-block.html', 'packets-week-planner.html', 'packets-math-studio.html', 'packets-math-routines.html',
  'packets-quiz-export.html', 'packets-drive.html', 'packets-district-setup.html', 'packets-research.html',
  'packets-story-trail.html',
  'packets-pathway.html', 'packets-math-pathway.html', 'packets-my-progress.html',
  'packets-grammar.html', 'packets-morphology.html', 'packets-comprehension.html',
  'packets-reading-plan.html', 'packets-district-console.html',
  // Subject hubs, placement, teaching and classroom tools.
  'packets-literacy.html', 'packets-math.html', 'packets-math-placement.html', 'packets-math-secondary.html',
  'packets-coord-teach.html', 'packets-data-teach.html', 'packets-geom-teach.html', 'packets-ratio-teach.html',
  'packets-desk-cards.html', 'packets-projector.html', 'packets-typing.html',
  // STEM Labs, pilot materials and accessibility reports.
  'packets-stem-suite.html', 'packets-graphcalc.html', 'packets-algebra.html', 'packets-calculus.html',
  'packets-stats.html', 'packets-physics.html', 'packets-optics.html', 'packets-magnetism.html',
  'packets-chemistry.html', 'packets-genetics.html', 'packets-dna.html',
  'packets-pilot-kit.html', 'packets-typing-vpat.html', 'packets-vpat.html'
].sort();
export const PACKETS_SITE_PLAN = 'Packets site plan OK (' + PACKETS_SITE_PAGES.length + ' pages)';
