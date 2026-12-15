// The main AlloFlow sites do not host the generated math-studio/ folder (only a packaged Packets site does),
// so there the "Open" buttons would 404: hide them and make the download the main way in.
(function () {
  var MAIN_SITES = /^(?:apomera\.github\.io|(?:www\.)?alloflow\.dev|alloflow-cdn\.pages\.dev)$/;
  if (!MAIN_SITES.test(location.hostname)) return;
  var hosted = document.querySelector('[data-math-studio-hosted]');
  var link = document.querySelector('[data-math-studio-download-link]');
  if (!hosted || !link) return;
  var lead = document.querySelector('[data-math-studio-offline-lead]');
  hosted.hidden = true;
  if (lead) lead.hidden = true;
  link.classList.add('btn-primary');
})();
