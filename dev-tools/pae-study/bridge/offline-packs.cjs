'use strict';

// Use exactly the same file lists for first-visit byte estimates and for the
// installed worker. This factory is embedded in the worker by build.cjs.
module.exports = function offlinePacks(manifest) {
  const tracks = ['esol', 'hiset', 'uscis', 'workforce', 'diglit'];
  const pages = ['pae-study.html', 'pae-library.html'];
  function include(lang, library) {
    return Object.keys(manifest.files).filter(file => {
      const [, , core, language] = manifest.files[file];
      return (core || library) && (!language || language === lang);
    });
  }
  function fileTrack(file) {
    if (pages.includes(file)) return 'shell';
    const entry = manifest.files[file];
    const core = entry ? entry[2] : 0;
    const language = entry ? entry[3] : '';
    if (/^pae_bridge_audio\/(?:[a-z]{2}\/)?lib-guide-/.test(file)) return 'shared';
    if (/^pae_bridge_audio\/(?:mcq-hiset-|mcq-acc-|lesson-hiset-|lesson-acc-|vocab-hiset-|hiset-lab-|hiset-passage-|hiset-write-|ch-hiset-|math-read-)/.test(file)) return 'hiset';
    if (/^pae_bridge_audio\/(?:mcq-uscis-|lesson-uscis-|vocab-uscis-|uscis-civics-|uscis-ans-|uscis-n400-)/.test(file) ||
        /^pae_audio\/uscis-(?:read|write)-/.test(file)) return 'uscis';
    if (/^pae_bridge_audio\/(?:mcq-cna-|mcq-cdl-|lesson-cna-|lesson-cdl-|vocab-cna-|vocab-cdl-|cna-exam-|cdl-exam-|cna-math-|bmv-sign-|ch-sign-|nmrc-(?:ans|q)-|job-task-)/.test(file) ||
        /^pae_audio\/nmrc-/.test(file)) return 'workforce';
    if (/^pae_bridge_audio\/(?:diglit-(?:mod|task)-|vocab-diglit-|pps-(?:portal|msg)-)/.test(file)) return 'diglit';
    if (/^pae_bridge_audio\/(?:mcq-casas-|lesson-casas-|vocab-casas-|casas-listen-|pron-pair-|esol-sent-|esol-gram-|esol-shadow-|story-|casas-prac-|casas-doc-|diag-|esol-q-|rp-model-|leslla-num-)/.test(file) ||
        /^pae_audio\/(?:casas-|esol-|prelit-|roleplay-|shadow-)/.test(file) ||
        /^pae_prelit_audio\//.test(file) ||
        /^pae_bridge_audio\/[a-z]{2}\/(?:lib-|leslla-num-)/.test(file)) return 'esol';
    if (/^pae_multilingual_audio\//.test(file)) {
      return core && !language && !file.startsWith('pae_multilingual_audio/en/') ? 'shared' : 'esol';
    }
    return 'shared';
  }
  function includeSharedCore(lang) {
    return Object.keys(manifest.files).filter(file => {
      const [, , , language] = manifest.files[file];
      if (language && language !== lang) return false;
      const group = fileTrack(file);
      return group === 'shell' || group === 'shared';
    });
  }
  function includeTrack(lang, track) {
    return Object.keys(manifest.files).filter(file => {
      const [, , , language] = manifest.files[file];
      if (language && language !== lang) return false;
      const group = fileTrack(file);
      return group === 'shell' || group === 'shared' || group === track;
    });
  }
  function sumBytes(files) {
    let total = 0;
    for (const file of files) {
      const entry = manifest.files[file];
      if (entry) total += entry[1];
    }
    return total;
  }
  function sizeSummary(lang) {
    const trackSizes = {};
    for (const track of tracks) trackSizes[track] = sumBytes(includeTrack(lang, track));
    return {
      trackSizes,
      fullLibraryBytes: sumBytes(include(lang, true)),
      guidedBytes: sumBytes(include(lang, false)),
    };
  }
  return { tracks, pages, include, includeSharedCore, includeTrack, sizeSummary };
};
