// Bundled with Analysis and Lesson Plan so direction and labels work before TextPipelineHelpers loads.
window.AlloModules = window.AlloModules || {};
window.AlloModules.renderBilingualField = function renderBilingualField({
  text, className, artifact, translationLanguage, renderFormattedText, getSpeechLangCode, getContentDirection, currentUiLanguage, t,
}) {
  const str = String(text);
  const delimiter = "--- ENGLISH TRANSLATION ---";
  if (str.includes(delimiter)) {
    const [targetText, translatedText] = str.split(delimiter).map(s => s.trim());
    // Saved content keeps its language when app or generation settings change.
    // The fixed delimiter also occurs in legacy packs without target metadata.
    const savedTarget = [translationLanguage, artifact?.config?.translationPolicy?.target,
      artifact?.translationPolicy?.target, artifact?.translationTarget,
      artifact?.config?.translationTarget, artifact?.config?.attachedTranslationTarget]
      .find(value => typeof value === 'string' && value.trim() && !/^(auto|off)$/i.test(value.trim()));
    const companionLanguage = savedTarget?.trim()
      || window.AlloModules?.TextPipelineHelpers?.getArtifactTranslationTarget?.(artifact) || 'English';
    const companionDirection = getContentDirection(companionLanguage);
    return (
      <div className={`flex flex-col gap-3 ${className}`}>
        <div className="leading-relaxed">
           {renderFormattedText(targetText)}
        </div>
        {/* Each pane has its own direction; the legacy machine token does
            not imply an English or left-to-right companion. */}
        <div lang={getSpeechLangCode(companionLanguage)} dir={companionDirection} className={`relative mt-2 ps-4 border-s-4 border-indigo-300 bg-slate-50 p-4 rounded-e-xl ${companionDirection === 'rtl' ? 'text-right' : 'text-left'}`}>
           <div lang={getSpeechLangCode(currentUiLanguage)} dir={getContentDirection(currentUiLanguage)} className="text-xs font-black text-indigo-700 uppercase tracking-widest mb-2 border-b border-indigo-100 pb-1 inline-block">
             {companionLanguage.toLowerCase() === 'english'
               ? (t('output.english_translation') || 'English Translation')
               : (t('output.translation_into') || 'Translation ({language})').replace('{language}', companionLanguage)}
           </div>
           {/* De-italicized 2026-04: whole-block italics on a multi-paragraph body
               hurt readability. The uppercase label above already marks the block. */}
           <div className="text-slate-700 leading-relaxed">
             {renderFormattedText(translatedText)}
           </div>
        </div>
      </div>
    );
  }
  return <div className={`leading-relaxed ${className}`}>{renderFormattedText(str)}</div>;
};
