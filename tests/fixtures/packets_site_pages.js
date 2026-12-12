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
  'packets-vocab-lookup.html', 'packets-vocab.html', 'packets-voice.html'
].sort();
export const PACKETS_SITE_PLAN = 'Packets site plan OK (' + PACKETS_SITE_PAGES.length + ' pages)';
