#!/usr/bin/env node
'use strict';

const { execFileSync: rawExecFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const esbuild = require('esbuild');
const waitBuffer = new Int32Array(new SharedArrayBuffer(4));
function execFileSync(file,args,options){let error;for(let attempt=1;attempt<=12;attempt++){try{return rawExecFileSync(file,args,options)}catch(caught){error=caught;if(attempt<12)Atomics.wait(waitBuffer,0,0,Math.min(1000,200*attempt))}}throw error}
const { writeGeneratedFile } = require('./write_generated_file.cjs');

const root = path.resolve(__dirname, '..');
const sourcePath = path.join(root, 'test_prep_hub_source.jsx');
const epppPartOnePackPath = path.join(root, 'test_prep', 'eppp_part_one_pack.json');


const eppp2027PreviewPackPath = path.join(root, 'test_prep', 'eppp_2027_preview_pack.json');
const eppp2027PreviewBuildPath = path.join(root, 'dev-tools', 'build_eppp_2027_preview.cjs');
const eppp2027PreviewQaPath = path.join(root, 'dev-tools', 'qa_eppp_2027_preview.cjs');
const referenceCatalogPath = path.join(root, 'test_prep', 'reference_catalog.json');
const paraProSourcePath = path.join(root, 'test_prep', 'parapro_pack.json');
const paraProBatch2BuildPath = path.join(root, 'dev-tools', 'build_parapro_batch_2.cjs');
const paraProQaPath = path.join(root, 'dev-tools', 'qa_parapro_pack_release.cjs');
const paraProLibraryBuildPath = path.join(root, 'dev-tools', 'build_parapro_learning_library.cjs');
const paraProLibraryQaPath = path.join(root, 'dev-tools', 'qa_parapro_learning_library.cjs');
const specialEducation5355SourcePath = path.join(root, 'test_prep', 'special_education_5355_pack.json');
const specialEducation5355BuildPath = path.join(root, 'dev-tools', 'build_special_education_5355_pack.cjs');
const specialEducation5355QaPath = path.join(root, 'dev-tools', 'qa_special_education_5355_pack.cjs');
const specialEducation5355LibraryBuildPath = path.join(root, 'dev-tools', 'build_special_education_5355_learning_library.cjs');
const specialEducation5355LibraryQaPath = path.join(root, 'dev-tools', 'qa_special_education_5355_learning_library.cjs');
const schoolCounselor5422SourcePath = path.join(root, 'test_prep', 'school_counselor_5422_pack.json');
const schoolCounselor5422BuildPath = path.join(root, 'dev-tools', 'build_school_counselor_5422_pack.cjs');
const schoolCounselor5422QaPath = path.join(root, 'dev-tools', 'qa_school_counselor_5422_pack.cjs');
const schoolCounselor5422LibraryBuildPath = path.join(root, 'dev-tools', 'build_school_counselor_5422_learning_library.cjs');
const schoolCounselor5422LibraryQaPath = path.join(root, 'dev-tools', 'qa_school_counselor_5422_learning_library.cjs');
const schoolPsychologist5403SourcePath = path.join(root, 'test_prep', 'school_psychologist_5403_pack.json');
const schoolPsychologist5403BuildPath = path.join(root, 'dev-tools', 'build_school_psychologist_5403_pack.cjs');
const schoolPsychologist5403QaPath = path.join(root, 'dev-tools', 'qa_school_psychologist_5403_pack.cjs');
const schoolPsychologist5403LibraryBuildPath = path.join(root, 'dev-tools', 'build_school_psychologist_5403_learning_library.cjs');
const schoolPsychologist5403LibraryQaPath = path.join(root, 'dev-tools', 'qa_school_psychologist_5403_learning_library.cjs');
const speechLanguagePathology5331SourcePath = path.join(root, 'test_prep', 'speech_language_pathology_5331_pack.json');
const speechLanguagePathology5331BuildPath = path.join(root, 'dev-tools', 'build_speech_language_pathology_5331_pack.cjs');
const speechLanguagePathology5331QaPath = path.join(root, 'dev-tools', 'qa_speech_language_pathology_5331_pack.cjs');
const speechLanguagePathology5331LibraryBuildPath = path.join(root, 'dev-tools', 'build_speech_language_pathology_5331_learning_library.cjs');
const speechLanguagePathology5331LibraryQaPath = path.join(root, 'dev-tools', 'qa_speech_language_pathology_5331_learning_library.cjs');
const audiology5343SourcePath = path.join(root, 'test_prep', 'audiology_5343_pack.json');
const audiology5343BuildPath = path.join(root, 'dev-tools', 'build_audiology_5343_pack.cjs');
const audiology5343QaPath = path.join(root, 'dev-tools', 'qa_audiology_5343_pack.cjs');
const audiology5343LibraryBuildPath = path.join(root, 'dev-tools', 'build_audiology_5343_learning_library.cjs');
const audiology5343LibraryQaPath = path.join(root, 'dev-tools', 'qa_audiology_5343_learning_library.cjs');
const readingSpecialist5302SourcePath = path.join(root, 'test_prep', 'reading_specialist_5302_pack.json');
const readingSpecialist5302BuildPath = path.join(root, 'dev-tools', 'build_reading_specialist_5302_pack.cjs');
const readingSpecialist5302QaPath = path.join(root, 'dev-tools', 'qa_reading_specialist_5302_pack.cjs');
const readingSpecialist5302LibraryBuildPath = path.join(root, 'dev-tools', 'build_reading_specialist_5302_learning_library.cjs');
const readingSpecialist5302LibraryQaPath = path.join(root, 'dev-tools', 'qa_reading_specialist_5302_learning_library.cjs');
const educationalLeadership5412SourcePath = path.join(root, 'test_prep', 'educational_leadership_5412_pack.json');
const educationalLeadership5412BuildPath = path.join(root, 'dev-tools', 'build_educational_leadership_5412_pack.cjs');
const educationalLeadership5412QaPath = path.join(root, 'dev-tools', 'qa_educational_leadership_5412_pack.cjs');
const educationalLeadership5412LibraryBuildPath = path.join(root, 'dev-tools', 'build_educational_leadership_5412_learning_library.cjs');
const educationalLeadership5412LibraryQaPath = path.join(root, 'dev-tools', 'qa_educational_leadership_5412_learning_library.cjs');
const pltK65622SourcePath = path.join(root, 'test_prep', 'plt_k6_5622_pack.json');
const pltK65622BuildPath = path.join(root, 'dev-tools', 'build_plt_k6_5622_pack.cjs');
const pltK65622QaPath = path.join(root, 'dev-tools', 'qa_plt_k6_5622_pack.cjs');
const pltK65622LibraryBuildPath = path.join(root, 'dev-tools', 'build_plt_k6_5622_learning_library.cjs');
const pltK65622LibraryQaPath = path.join(root, 'dev-tools', 'qa_plt_k6_5622_learning_library.cjs');
const praxisCore5752SourcePath = path.join(root, 'test_prep', 'praxis_core_5752_pack.json');
const praxisCore5752BuildPath = path.join(root, 'dev-tools', 'build_praxis_core_5752_pack.cjs');
const praxisCore5752QaPath = path.join(root, 'dev-tools', 'qa_praxis_core_5752_pack.cjs');
const praxisCore5752LibraryBuildPath = path.join(root, 'dev-tools', 'build_praxis_core_5752_learning_library.cjs');
const praxisCore5752LibraryQaPath = path.join(root, 'dev-tools', 'qa_praxis_core_5752_learning_library.cjs');
const esol5362SourcePath = path.join(root, 'test_prep', 'esol_5362_pack.json');
const esol5362BuildPath = path.join(root, 'dev-tools', 'build_esol_5362_pack.cjs');
const esol5362QaPath = path.join(root, 'dev-tools', 'qa_esol_5362_pack.cjs');
const esol5362LibraryBuildPath = path.join(root, 'dev-tools', 'build_esol_5362_learning_library.cjs');
const esol5362LibraryQaPath = path.join(root, 'dev-tools', 'qa_esol_5362_learning_library.cjs');
const teachingReading5205SourcePath = path.join(root, 'test_prep', 'teaching_reading_5205_pack.json');
const teachingReading5205BuildPath = path.join(root, 'dev-tools', 'build_teaching_reading_5205_pack.cjs');
const teachingReading5205LibraryBuildPath = path.join(root, 'dev-tools', 'build_teaching_reading_5205_learning_library.cjs');
const teachingReading5205QaPath = path.join(root, 'dev-tools', 'qa_teaching_reading_5205.cjs');
const earlyChildhood5025SourcePath = path.join(root, 'test_prep', 'early_childhood_5025_pack.json');
const earlyChildhood5025BuildPath = path.join(root, 'dev-tools', 'build_early_childhood_5025_pack.cjs');
const earlyChildhood5025LibraryBuildPath = path.join(root, 'dev-tools', 'build_early_childhood_5025_learning_library.cjs');
const earlyChildhood5025QaPath = path.join(root, 'dev-tools', 'qa_early_childhood_5025.cjs');
const pltEarlyChildhood5621SourcePath=path.join(root,'test_prep','plt_early_childhood_5621_pack.json');
const pltEarlyChildhood5621BuildPath=path.join(root,'dev-tools','build_plt_early_childhood_5621_pack.cjs');
const pltEarlyChildhood5621LibraryBuildPath=path.join(root,'dev-tools','build_plt_early_childhood_5621_learning_library.cjs');
const pltEarlyChildhood5621QaPath=path.join(root,'dev-tools','qa_plt_early_childhood_5621.cjs');
const specialEducationEarlyChildhood5692SourcePath=path.join(root,'test_prep','special_education_early_childhood_5692_pack.json');
const specialEducationEarlyChildhood5692BuildPath=path.join(root,'dev-tools','build_special_education_early_childhood_5692_pack.cjs');
const specialEducationEarlyChildhood5692LibraryBuildPath=path.join(root,'dev-tools','build_special_education_early_childhood_5692_learning_library.cjs');
const specialEducationEarlyChildhood5692QaPath=path.join(root,'dev-tools','qa_special_education_early_childhood_5692.cjs');
const specialEducationSevereProfound5547SourcePath=path.join(root,'test_prep','special_education_severe_profound_5547_pack.json');
const specialEducationSevereProfound5547BuildPath=path.join(root,'dev-tools','build_special_education_severe_profound_5547_pack.cjs');
const specialEducationSevereProfound5547LibraryBuildPath=path.join(root,'dev-tools','build_special_education_severe_profound_5547_learning_library.cjs');
const specialEducationSevereProfound5547QaPath=path.join(root,'dev-tools','qa_special_education_severe_profound_5547.cjs');
const specialEducationLearningDisabilities5383SourcePath=path.join(root,'test_prep','special_education_learning_disabilities_5383_pack.json');
const specialEducationLearningDisabilities5383BuildPath=path.join(root,'dev-tools','build_special_education_learning_disabilities_5383_pack.cjs');
const specialEducationLearningDisabilities5383LibraryBuildPath=path.join(root,'dev-tools','build_special_education_learning_disabilities_5383_learning_library.cjs');
const specialEducationLearningDisabilities5383QaPath=path.join(root,'dev-tools','qa_special_education_learning_disabilities_5383.cjs');
const specialEducationBehaviorEmotional5372SourcePath=path.join(root,'test_prep','special_education_behavior_emotional_5372_pack.json');
const specialEducationBehaviorEmotional5372BuildPath=path.join(root,'dev-tools','build_special_education_behavior_emotional_5372_pack.cjs');
const specialEducationBehaviorEmotional5372LibraryBuildPath=path.join(root,'dev-tools','build_special_education_behavior_emotional_5372_learning_library.cjs');
const specialEducationBehaviorEmotional5372QaPath=path.join(root,'dev-tools','qa_special_education_behavior_emotional_5372.cjs');
const specialEducationIntellectualDisabilities5322SourcePath=path.join(root,'test_prep','special_education_intellectual_disabilities_5322_pack.json');
const specialEducationIntellectualDisabilities5322BuildPath=path.join(root,'dev-tools','build_special_education_intellectual_disabilities_5322_pack.cjs');
const specialEducationIntellectualDisabilities5322LibraryBuildPath=path.join(root,'dev-tools','build_special_education_intellectual_disabilities_5322_learning_library.cjs');
const specialEducationIntellectualDisabilities5322QaPath=path.join(root,'dev-tools','qa_special_education_intellectual_disabilities_5322.cjs');
const plt595623SourcePath=path.join(root,'test_prep','plt_5_9_5623_pack.json');
const plt595623BuildPath=path.join(root,'dev-tools','build_plt_5_9_5623_pack.cjs');
const plt595623LibraryBuildPath=path.join(root,'dev-tools','build_plt_5_9_5623_learning_library.cjs');
const plt595623QaPath=path.join(root,'dev-tools','qa_plt_5_9_5623.cjs');
const plt7125624SourcePath=path.join(root,'test_prep','plt_7_12_5624_pack.json');
const plt7125624BuildPath=path.join(root,'dev-tools','build_plt_7_12_5624_pack.cjs');
const plt7125624LibraryBuildPath=path.join(root,'dev-tools','build_plt_7_12_5624_learning_library.cjs');
const plt7125624QaPath=path.join(root,'dev-tools','qa_plt_7_12_5624.cjs');
const schoolLibrarian5312SourcePath=path.join(root,'test_prep','school_librarian_5312_pack.json');
const schoolLibrarian5312BuildPath=path.join(root,'dev-tools','build_school_librarian_5312_pack.cjs');
const schoolLibrarian5312LibraryBuildPath=path.join(root,'dev-tools','build_school_librarian_5312_learning_library.cjs');
const schoolLibrarian5312QaPath=path.join(root,'dev-tools','qa_school_librarian_5312.cjs');
const prepareTestPrepPacksPath=path.join(root,'dev-tools','prepare_test_prep_packs_for_legacy_build.cjs');
const applyTestPrepSourceReviewCorrectionsPath=path.join(root,'dev-tools','apply_test_prep_source_review_corrections.cjs');
const writeTestPrepAssistantReviewPath=path.join(root,'dev-tools','write_test_prep_assistant_review.cjs');
const verifyTestPrepAssistantReviewPath=path.join(root,'dev-tools','verify_test_prep_assistant_review.cjs');
const buildTestPrepReferenceCatalogPath=path.join(root,'dev-tools','build_test_prep_reference_catalog.cjs');
const buildTestPrepPackManifestPath=path.join(root,'dev-tools','build_test_prep_pack_manifest.cjs');


const reviewNonEpppAgainstEpppPath=path.join(root,'dev-tools','review_non_eppp_against_eppp.cjs');
const applyTestPrepIndependentAdditionsPath=path.join(root,'dev-tools','apply_test_prep_independent_additions.cjs');
const expandTestPrepPacksPath=path.join(root,'dev-tools','expand_test_prep_packs_to_500.cjs');
const bindNonEpppNativeQaPath=path.join(root,'dev-tools','bind_non_eppp_native_qa.cjs');
const stampLearningLibraryIdentityPath=path.join(root,'dev-tools','stamp_learning_library_identity.cjs');
const postCorrectionQaPaths = [
  paraProLibraryQaPath, paraProQaPath,
  specialEducation5355LibraryQaPath, specialEducation5355QaPath,
  schoolCounselor5422LibraryQaPath, schoolCounselor5422QaPath,
  schoolPsychologist5403LibraryQaPath, schoolPsychologist5403QaPath,
  speechLanguagePathology5331LibraryQaPath, speechLanguagePathology5331QaPath,
  audiology5343LibraryQaPath, audiology5343QaPath,
  readingSpecialist5302LibraryQaPath, readingSpecialist5302QaPath,
  educationalLeadership5412LibraryQaPath, educationalLeadership5412QaPath,
  pltK65622LibraryQaPath, pltK65622QaPath,
  praxisCore5752LibraryQaPath, praxisCore5752QaPath,
  esol5362LibraryQaPath, esol5362QaPath,
  teachingReading5205QaPath, earlyChildhood5025QaPath, pltEarlyChildhood5621QaPath,
  specialEducationEarlyChildhood5692QaPath, specialEducationSevereProfound5547QaPath,
  specialEducationLearningDisabilities5383QaPath, specialEducationBehaviorEmotional5372QaPath,
  specialEducationIntellectualDisabilities5322QaPath, plt595623QaPath, plt7125624QaPath,
  schoolLibrarian5312QaPath,
];
const postExpansionQaPaths = [
  pltEarlyChildhood5621QaPath, plt595623QaPath, plt7125624QaPath,
  specialEducationLearningDisabilities5383QaPath, specialEducationSevereProfound5547QaPath,
];
const outputPath = path.join(root, 'test_prep_hub_module.js');
const deployOutputPath = path.join(root, 'desktop/web-app', 'public', 'test_prep_hub_module.js');
const eppp2027PreviewRegistration = 'registerTestPrepPack(EPPP_INTEGRATED_2027_PREVIEW_PACK);';
const paraProRegistration = 'registerTestPrepPack(PARAPRO_PRACTICE_PACK);';
const specialEducation5355Registration = 'registerTestPrepPack(SPECIAL_EDUCATION_5355_PRACTICE_PACK);';
const schoolCounselor5422Registration = 'registerTestPrepPack(SCHOOL_COUNSELOR_5422_PRACTICE_PACK);';
const schoolPsychologist5403Registration = 'registerTestPrepPack(SCHOOL_PSYCHOLOGIST_5403_PRACTICE_PACK);';
const speechLanguagePathology5331Registration = 'registerTestPrepPack(SPEECH_LANGUAGE_PATHOLOGY_5331_PRACTICE_PACK);';
const audiology5343Registration = 'registerTestPrepPack(AUDIOLOGY_5343_PRACTICE_PACK);';
const readingSpecialist5302Registration = 'registerTestPrepPack(READING_SPECIALIST_5302_PRACTICE_PACK);';
const educationalLeadership5412Registration = 'registerTestPrepPack(EDUCATIONAL_LEADERSHIP_5412_PRACTICE_PACK);';
const pltK65622Registration = 'registerTestPrepPack(PLT_K6_5622_PRACTICE_PACK);';
const praxisCore5752Registration = 'registerTestPrepPack(PRAXIS_CORE_5752_PRACTICE_PACK);';
const esol5362Registration = 'registerTestPrepPack(ESOL_5362_PRACTICE_PACK);';
const teachingReading5205Registration = 'registerTestPrepPack(TEACHING_READING_5205_PRACTICE_PACK);';
const earlyChildhood5025Registration = 'registerTestPrepPack(EARLY_CHILDHOOD_5025_PRACTICE_PACK);';
const pltEarlyChildhood5621Registration='registerTestPrepPack(PLT_EARLY_CHILDHOOD_5621_PRACTICE_PACK);';
const specialEducationEarlyChildhood5692Registration='registerTestPrepPack(SPECIAL_EDUCATION_EARLY_CHILDHOOD_5692_PRACTICE_PACK);';
const specialEducationSevereProfound5547Registration='registerTestPrepPack(SPECIAL_EDUCATION_SEVERE_PROFOUND_5547_PRACTICE_PACK);';
const specialEducationLearningDisabilities5383Registration='registerTestPrepPack(SPECIAL_EDUCATION_LEARNING_DISABILITIES_5383_PRACTICE_PACK);';
const specialEducationBehaviorEmotional5372Registration='registerTestPrepPack(SPECIAL_EDUCATION_BEHAVIOR_EMOTIONAL_5372_PRACTICE_PACK);';
const specialEducationIntellectualDisabilities5322Registration='registerTestPrepPack(SPECIAL_EDUCATION_INTELLECTUAL_DISABILITIES_5322_PRACTICE_PACK);';
const plt595623Registration='registerTestPrepPack(PLT_5_9_5623_PRACTICE_PACK);';
const plt7125624Registration='registerTestPrepPack(PLT_7_12_5624_PRACTICE_PACK);';
const schoolLibrarian5312Registration='registerTestPrepPack(SCHOOL_LIBRARIAN_5312_PRACTICE_PACK);';

if (!fs.existsSync(sourcePath)) throw new Error('Test Prep Hub source not found.');
if (!fs.existsSync(buildTestPrepPackManifestPath)) throw new Error('Test Prep pack manifest builder not found.');


if (!fs.existsSync(eppp2027PreviewPackPath)) throw new Error('Integrated EPPP 2027 preview pack not found.');
if (!fs.existsSync(paraProSourcePath)) throw new Error('ParaPro release source not found.');
if (!fs.existsSync(specialEducation5355SourcePath)) throw new Error('Praxis Special Education 5355 release source not found.');
if (!fs.existsSync(schoolCounselor5422SourcePath)) throw new Error('Praxis School Counselor 5422 release source not found.');
if (!fs.existsSync(schoolPsychologist5403SourcePath)) throw new Error('Praxis School Psychologist 5403 release source not found.');
if (!fs.existsSync(speechLanguagePathology5331SourcePath)) throw new Error('Praxis Speech-Language Pathology 5331 release source not found.');
if (!fs.existsSync(audiology5343SourcePath)) throw new Error('Praxis Audiology 5343 release source not found.');
if (!fs.existsSync(readingSpecialist5302SourcePath)) throw new Error('Praxis Reading Specialist 5302 release source not found.');
if (!fs.existsSync(educationalLeadership5412SourcePath)) throw new Error('Praxis Educational Leadership 5412 release source not found.');
if (!fs.existsSync(pltK65622SourcePath)) throw new Error('Praxis PLT K?6 5622 release source not found.');
if (!fs.existsSync(praxisCore5752SourcePath)) throw new Error('Praxis Core 5752 release source not found.');
if (!fs.existsSync(esol5362SourcePath)) throw new Error('Praxis ESOL 5362 release source not found.');
if (!fs.existsSync(teachingReading5205SourcePath)) throw new Error('Teaching Reading 5205 release source not found.');
if (!fs.existsSync(earlyChildhood5025SourcePath)) throw new Error('Early Childhood 5025 release source not found.');
if(!fs.existsSync(pltEarlyChildhood5621SourcePath))throw Error('PLT Early Childhood 5621 source missing');
if(!fs.existsSync(specialEducationEarlyChildhood5692SourcePath))throw Error('Special Education EC/EI 5692 source missing');
if(!fs.existsSync(specialEducationSevereProfound5547SourcePath))throw Error('Special Education Severe to Profound 5547 source missing');
if(!fs.existsSync(specialEducationLearningDisabilities5383SourcePath))throw Error('Learning Disabilities 5383 source missing');
if(!fs.existsSync(specialEducationBehaviorEmotional5372SourcePath))throw Error('EBD 5372 source missing');
if(!fs.existsSync(specialEducationIntellectualDisabilities5322SourcePath))throw Error('Intellectual Disabilities 5322 source missing');
if(!fs.existsSync(plt595623SourcePath))throw Error('PLT Grades 5–9 5623 source missing');
if(!fs.existsSync(plt7125624SourcePath))throw Error('PLT Grades 7–12 5624 source missing');
if(!fs.existsSync(schoolLibrarian5312SourcePath))throw Error('School Librarian 5312 source missing');
// --check is read-only: run no generator, stamp or manifest step, build the module in memory and
// compare it with both shipped copies (exit 1 if stale). Unknown flags are refused, never ignored.
const knownReleaseFlags=new Set(['--skip-pack-rebuild','--skip-eppp-preview-rebuild','--skip-review-refresh','--check']);
const unknownReleaseFlags=process.argv.slice(2).filter(arg=>!knownReleaseFlags.has(arg));
if(unknownReleaseFlags.length){console.error('[test-prep hub] Unknown argument: '+unknownReleaseFlags.join(' ')+'. Nothing was run.');process.exit(2);}
const checkOnly=process.argv.includes('--check');
const skipPackRebuild=checkOnly||process.argv.includes('--skip-pack-rebuild');
const skipEpppPreviewRebuild=checkOnly||process.argv.includes('--skip-eppp-preview-rebuild');
const skipReviewRefresh=checkOnly||process.argv.includes('--skip-review-refresh');
if(skipPackRebuild){
  const packs=fs.readdirSync(path.join(root,'test_prep')).filter(name=>name.endsWith('_pack.json')&&!name.startsWith('eppp'));
  if(packs.length!==22)throw Error('Current-snapshot build requires 22 non-EPPP packs');
  for(const name of packs){
    const pack=JSON.parse(fs.readFileSync(path.join(root,'test_prep',name),'utf8'));
    const authoredBanks=Math.max(0,Number(pack.assistantAuthoredIndependentBatchCount)||0);
    const independentBanks=2+authoredBanks;
    const guidedBanks=3-authoredBanks;
    const expectedKinds=[...Array(2).fill('source-diagnostic'),...Array(authoredBanks).fill('independent-diagnostic'),...Array(guidedBanks).fill('guided-review')];
    const expectedVersion=authoredBanks?'source-kernel-audit-plus-independent-batches-and-guided-review-v2':'source-kernel-audit-plus-guided-review-v1';
    if(pack.items?.length!==500||pack.sections?.length!==5||!String(pack.assistantReview?.verdict||'').startsWith('reviewed-target-')||!pack.bankDisclosure||pack.sourceDiagnosticBatchCount!==2||pack.independentDiagnosticBatchCount!==independentBanks||pack.guidedReviewBatchCount!==guidedBanks||pack.learningActivityBankCount!==5||pack.expansionVersion!==expectedVersion||JSON.stringify(pack.sections.map(section=>section.kind))!==JSON.stringify(expectedKinds))throw Error(name+': current snapshot has stale or invalid audit metadata');
  }
}
if(!skipPackRebuild){
execFileSync(process.execPath,[prepareTestPrepPacksPath,'--allow-legacy-collapse'],{cwd:root,stdio:'inherit'});
execFileSync(process.execPath, [paraProBatch2BuildPath], { cwd: root, stdio: 'inherit' });
execFileSync(process.execPath, [paraProLibraryBuildPath], { cwd: root, stdio: 'inherit' });
execFileSync(process.execPath, [paraProLibraryQaPath], { cwd: root, stdio: 'inherit' });
execFileSync(process.execPath, [paraProQaPath], { cwd: root, stdio: 'inherit' });
execFileSync(process.execPath, [specialEducation5355BuildPath], { cwd: root, stdio: 'inherit' });
execFileSync(process.execPath, [specialEducation5355LibraryBuildPath], { cwd: root, stdio: 'inherit' });
execFileSync(process.execPath, [specialEducation5355LibraryQaPath], { cwd: root, stdio: 'inherit' });
execFileSync(process.execPath, [specialEducation5355QaPath], { cwd: root, stdio: 'inherit' });
execFileSync(process.execPath, [schoolCounselor5422BuildPath], { cwd: root, stdio: 'inherit' });
execFileSync(process.execPath, [schoolCounselor5422LibraryBuildPath], { cwd: root, stdio: 'inherit' });
execFileSync(process.execPath, [schoolCounselor5422LibraryQaPath], { cwd: root, stdio: 'inherit' });
execFileSync(process.execPath, [schoolCounselor5422QaPath], { cwd: root, stdio: 'inherit' });
execFileSync(process.execPath, [schoolPsychologist5403BuildPath], { cwd: root, stdio: 'inherit' });
execFileSync(process.execPath, [schoolPsychologist5403LibraryBuildPath], { cwd: root, stdio: 'inherit' });
execFileSync(process.execPath, [schoolPsychologist5403LibraryQaPath], { cwd: root, stdio: 'inherit' });
execFileSync(process.execPath, [schoolPsychologist5403QaPath], { cwd: root, stdio: 'inherit' });
execFileSync(process.execPath, [speechLanguagePathology5331BuildPath], { cwd: root, stdio: 'inherit' });
execFileSync(process.execPath, [speechLanguagePathology5331LibraryBuildPath], { cwd: root, stdio: 'inherit' });
execFileSync(process.execPath, [speechLanguagePathology5331LibraryQaPath], { cwd: root, stdio: 'inherit' });
execFileSync(process.execPath, [speechLanguagePathology5331QaPath], { cwd: root, stdio: 'inherit' });
execFileSync(process.execPath, [audiology5343BuildPath], { cwd: root, stdio: 'inherit' });
execFileSync(process.execPath, [audiology5343LibraryBuildPath], { cwd: root, stdio: 'inherit' });
execFileSync(process.execPath, [audiology5343LibraryQaPath], { cwd: root, stdio: 'inherit' });
execFileSync(process.execPath, [audiology5343QaPath], { cwd: root, stdio: 'inherit' });
execFileSync(process.execPath, [readingSpecialist5302BuildPath], { cwd: root, stdio: 'inherit' });
execFileSync(process.execPath, [readingSpecialist5302LibraryBuildPath], { cwd: root, stdio: 'inherit' });
execFileSync(process.execPath, [readingSpecialist5302LibraryQaPath], { cwd: root, stdio: 'inherit' });
execFileSync(process.execPath, [readingSpecialist5302QaPath], { cwd: root, stdio: 'inherit' });
execFileSync(process.execPath, [educationalLeadership5412BuildPath], { cwd: root, stdio: 'inherit' });
execFileSync(process.execPath, [educationalLeadership5412LibraryBuildPath], { cwd: root, stdio: 'inherit' });
execFileSync(process.execPath, [educationalLeadership5412LibraryQaPath], { cwd: root, stdio: 'inherit' });
execFileSync(process.execPath, [educationalLeadership5412QaPath], { cwd: root, stdio: 'inherit' });
execFileSync(process.execPath, [pltK65622BuildPath], { cwd: root, stdio: 'inherit' });
execFileSync(process.execPath, [pltK65622LibraryBuildPath], { cwd: root, stdio: 'inherit' });
execFileSync(process.execPath, [pltK65622LibraryQaPath], { cwd: root, stdio: 'inherit' });
execFileSync(process.execPath, [pltK65622QaPath], { cwd: root, stdio: 'inherit' });
execFileSync(process.execPath, [praxisCore5752BuildPath], { cwd: root, stdio: 'inherit' });
execFileSync(process.execPath, [praxisCore5752LibraryBuildPath], { cwd: root, stdio: 'inherit' });
execFileSync(process.execPath, [praxisCore5752LibraryQaPath], { cwd: root, stdio: 'inherit' });
execFileSync(process.execPath, [praxisCore5752QaPath], { cwd: root, stdio: 'inherit' });
execFileSync(process.execPath, [esol5362BuildPath], { cwd: root, stdio: 'inherit' });
execFileSync(process.execPath, [esol5362LibraryBuildPath], { cwd: root, stdio: 'inherit' });
execFileSync(process.execPath, [esol5362LibraryQaPath], { cwd: root, stdio: 'inherit' });
execFileSync(process.execPath, [esol5362QaPath], { cwd: root, stdio: 'inherit' });
execFileSync(process.execPath, [teachingReading5205BuildPath], { cwd: root, stdio: 'inherit' });
execFileSync(process.execPath, [teachingReading5205LibraryBuildPath], { cwd: root, stdio: 'inherit' });
execFileSync(process.execPath, [teachingReading5205QaPath], { cwd: root, stdio: 'inherit' });
execFileSync(process.execPath, [earlyChildhood5025BuildPath], { cwd: root, stdio: 'inherit' });
execFileSync(process.execPath, [earlyChildhood5025LibraryBuildPath], { cwd: root, stdio: 'inherit' });
execFileSync(process.execPath, [earlyChildhood5025QaPath], { cwd: root, stdio: 'inherit' });
execFileSync(process.execPath,[pltEarlyChildhood5621BuildPath],{cwd:root,stdio:'inherit'});execFileSync(process.execPath,[pltEarlyChildhood5621LibraryBuildPath],{cwd:root,stdio:'inherit'});execFileSync(process.execPath,[pltEarlyChildhood5621QaPath],{cwd:root,stdio:'inherit'});
execFileSync(process.execPath,[specialEducationEarlyChildhood5692BuildPath],{cwd:root,stdio:'inherit'});execFileSync(process.execPath,[specialEducationEarlyChildhood5692LibraryBuildPath],{cwd:root,stdio:'inherit'});execFileSync(process.execPath,[specialEducationEarlyChildhood5692QaPath],{cwd:root,stdio:'inherit'});
execFileSync(process.execPath,[specialEducationSevereProfound5547BuildPath],{cwd:root,stdio:'inherit'});execFileSync(process.execPath,[specialEducationSevereProfound5547LibraryBuildPath],{cwd:root,stdio:'inherit'});execFileSync(process.execPath,[specialEducationSevereProfound5547QaPath],{cwd:root,stdio:'inherit'});
execFileSync(process.execPath,[specialEducationLearningDisabilities5383BuildPath],{cwd:root,stdio:'inherit'});execFileSync(process.execPath,[specialEducationLearningDisabilities5383LibraryBuildPath],{cwd:root,stdio:'inherit'});execFileSync(process.execPath,[specialEducationLearningDisabilities5383QaPath],{cwd:root,stdio:'inherit'});
execFileSync(process.execPath,[specialEducationBehaviorEmotional5372BuildPath],{cwd:root,stdio:'inherit'});execFileSync(process.execPath,[specialEducationBehaviorEmotional5372LibraryBuildPath],{cwd:root,stdio:'inherit'});execFileSync(process.execPath,[specialEducationBehaviorEmotional5372QaPath],{cwd:root,stdio:'inherit'});
execFileSync(process.execPath,[specialEducationIntellectualDisabilities5322BuildPath],{cwd:root,stdio:'inherit'});execFileSync(process.execPath,[specialEducationIntellectualDisabilities5322LibraryBuildPath],{cwd:root,stdio:'inherit'});execFileSync(process.execPath,[specialEducationIntellectualDisabilities5322QaPath],{cwd:root,stdio:'inherit'});
execFileSync(process.execPath,[plt595623BuildPath],{cwd:root,stdio:'inherit'});execFileSync(process.execPath,[plt595623LibraryBuildPath],{cwd:root,stdio:'inherit'});execFileSync(process.execPath,[plt595623QaPath],{cwd:root,stdio:'inherit'});
execFileSync(process.execPath,[plt7125624BuildPath],{cwd:root,stdio:'inherit'});execFileSync(process.execPath,[plt7125624LibraryBuildPath],{cwd:root,stdio:'inherit'});execFileSync(process.execPath,[plt7125624QaPath],{cwd:root,stdio:'inherit'});
execFileSync(process.execPath,[schoolLibrarian5312BuildPath],{cwd:root,stdio:'inherit'});execFileSync(process.execPath,[schoolLibrarian5312LibraryBuildPath],{cwd:root,stdio:'inherit'});execFileSync(process.execPath,[schoolLibrarian5312QaPath],{cwd:root,stdio:'inherit'});
execFileSync(process.execPath,[applyTestPrepSourceReviewCorrectionsPath],{cwd:root,stdio:'inherit'});
for (const qaPath of postCorrectionQaPaths) execFileSync(process.execPath,[qaPath],{cwd:root,stdio:'inherit'});
execFileSync(process.execPath,[bindNonEpppNativeQaPath],{cwd:root,stdio:'inherit'});
execFileSync(process.execPath,[applyTestPrepIndependentAdditionsPath],{cwd:root,stdio:'inherit'});
execFileSync(process.execPath,[expandTestPrepPacksPath],{cwd:root,stdio:'inherit'});
for (const qaPath of postExpansionQaPaths) execFileSync(process.execPath,[qaPath],{cwd:root,stdio:'inherit'});
// Identity fields are part of the released learning-library bytes. Stamp them
// before cryptographic QA/review bindings are evaluated, or every subsequent
// stamp invalidates those bindings even though the instructional content is
// unchanged.
execFileSync(process.execPath,[stampLearningLibraryIdentityPath],{cwd:root,stdio:'inherit'});
execFileSync(process.execPath,[bindNonEpppNativeQaPath],{cwd:root,stdio:'inherit'});
if (!skipEpppPreviewRebuild) {
  // EPPP native content regenerates ONLY from the immutable, manifest-hashed
  // migration-source archive — verify it first so a tampered/rotted archive can
  // never silently feed a release (same contract as _build_test_prep_hub_module.js).
  execFileSync(process.execPath, [path.join(root, 'dev-tools', 'build_eppp_migration_source_archive.cjs'), '--verify'], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [path.join(root, 'dev-tools', 'build_eppp_learning_library.cjs')], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [eppp2027PreviewBuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [eppp2027PreviewQaPath], { cwd: root, stdio: 'inherit' });
}
}
if(!skipReviewRefresh){
execFileSync(process.execPath,[buildTestPrepReferenceCatalogPath],{cwd:root,stdio:'inherit'});
execFileSync(process.execPath,[writeTestPrepAssistantReviewPath],{cwd:root,stdio:'inherit'});
execFileSync(process.execPath,[reviewNonEpppAgainstEpppPath],{cwd:root,stdio:'inherit'});
execFileSync(process.execPath,[verifyTestPrepAssistantReviewPath],{cwd:root,stdio:'inherit'});
}




// Bind every learning-library JSON to its pack identity AFTER all library
// generators and BEFORE the manifest recomputes digests: the hub's library
// fetch runs strict bound-identity validation whenever the manifest entry
// carries a sha256, and only the AP-pilot generator emits the full
// packId/version/visibility trio itself (2026-07-31).
if(!checkOnly){
execFileSync(process.execPath,[stampLearningLibraryIdentityPath],{cwd:root,stdio:'inherit'});
execFileSync(process.execPath,[buildTestPrepPackManifestPath,...(skipPackRebuild?['--manifest-only']:[])],{cwd:root,stdio:'inherit'});
}

const originalSource = fs.readFileSync(sourcePath, 'utf8');
if (originalSource.includes('EPPP_PART_ONE_SCAFFOLD') || originalSource.includes('EPPP_NATIVE_ITEMS')) throw new Error('Test Prep Hub source must not embed the lazy EPPP Part 1 bank.');
// 2026-08-16: the hub refactored most static `registerTestPrepPack(<CONST>);`
// calls into manifest-driven lazy loading (testPrepRegisterManifestPack over
// test_prep/pack_manifest.json, which build_test_prep_pack_manifest just
// regenerated above). A pack is available if EITHER form exists. The old
// literal-string assertions predate that refactor and were never reached in
// any build since, because the reviewer aborted first — clearing the reviewer
// exposed them. Static registration is still accepted so the few packs that
// kept it (e.g. the 2027 preview) pass unchanged.
const _manifestForRegCheck = JSON.parse(fs.readFileSync(path.join(root, 'test_prep', 'pack_manifest.json'), 'utf8'));
const _manifestPackIds = new Set((_manifestForRegCheck.entries || []).map((entry) => entry.id));
const assertPackAvailable = (registration, manifestId, label) => {
  if (originalSource.includes(registration)) return;
  if (_manifestPackIds.has(manifestId)) return;
  throw new Error('Test Prep Hub must register the ' + label + ' pack: no static registration in source and no pack_manifest.json entry "' + manifestId + '".');
};
assertPackAvailable(eppp2027PreviewRegistration, 'eppp-integrated-2027-preview', 'Integrated EPPP 2027 preview');
assertPackAvailable(paraProRegistration, 'parapro-1755-practice-1', 'ParaPro');
const source = originalSource;
const eppp2027PreviewPack = JSON.parse(fs.readFileSync(eppp2027PreviewPackPath, 'utf8'));
if (!eppp2027PreviewPack || eppp2027PreviewPack.id !== 'eppp-integrated-2027-preview' || eppp2027PreviewPack.status !== 'preview' || eppp2027PreviewPack.items?.length !== 20) throw new Error('Integrated EPPP 2027 preview pack is invalid.');
const referenceCatalog = JSON.parse(fs.readFileSync(referenceCatalogPath, 'utf8'));
assertPackAvailable(specialEducation5355Registration, 'praxis-special-education-5355', 'Praxis Special Education 5355');
assertPackAvailable(schoolCounselor5422Registration, 'praxis-school-counselor-5422', 'Praxis School Counselor 5422');
assertPackAvailable(schoolPsychologist5403Registration, 'praxis-school-psychologist-5403', 'Praxis School Psychologist 5403');
assertPackAvailable(speechLanguagePathology5331Registration, 'praxis-speech-language-pathology-5331', 'Praxis Speech-Language Pathology 5331');
const paraProPack = JSON.parse(fs.readFileSync(paraProSourcePath, 'utf8'));
assertPackAvailable(audiology5343Registration, 'praxis-audiology-5343', 'Praxis Audiology 5343');
assertPackAvailable(readingSpecialist5302Registration, 'praxis-reading-specialist-5302', 'Praxis Reading Specialist 5302');
assertPackAvailable(educationalLeadership5412Registration, 'praxis-educational-leadership-5412', 'Praxis Educational Leadership 5412');
assertPackAvailable(pltK65622Registration, 'praxis-plt-k6-5622', 'Praxis PLT K-6 5622');
assertPackAvailable(praxisCore5752Registration, 'praxis-core-5752', 'Praxis Core 5752');
assertPackAvailable(esol5362Registration, 'praxis-esol-5362', 'Praxis ESOL 5362');
assertPackAvailable(teachingReading5205Registration, 'praxis-teaching-reading-5205', 'Teaching Reading 5205');
assertPackAvailable(earlyChildhood5025Registration, 'praxis-early-childhood-5025', 'Early Childhood 5025');
assertPackAvailable(pltEarlyChildhood5621Registration, 'praxis-plt-early-childhood-5621', 'PLT Early Childhood 5621');
assertPackAvailable(specialEducationEarlyChildhood5692Registration, 'praxis-special-education-early-childhood-5692', 'Special Education EC/EI 5692');
assertPackAvailable(specialEducationSevereProfound5547Registration, 'praxis-special-education-severe-profound-5547', 'Special Education Severe to Profound 5547');
assertPackAvailable(specialEducationLearningDisabilities5383Registration, 'praxis-special-education-learning-disabilities-5383', 'Learning Disabilities 5383');
assertPackAvailable(specialEducationBehaviorEmotional5372Registration, 'praxis-special-education-behavior-emotional-5372', 'EBD 5372');
assertPackAvailable(specialEducationIntellectualDisabilities5322Registration, 'praxis-special-education-intellectual-disabilities-5322', 'Intellectual Disabilities 5322');
assertPackAvailable(plt595623Registration, 'praxis-plt-grades-5-9-5623', 'PLT Grades 5-9 5623');
assertPackAvailable(plt7125624Registration, 'praxis-plt-grades-7-12-5624', 'PLT Grades 7-12 5624');
assertPackAvailable(schoolLibrarian5312Registration, 'praxis-school-librarian-5312', 'School Librarian 5312');
const specialEducation5355Pack = JSON.parse(fs.readFileSync(specialEducation5355SourcePath, 'utf8'));
const schoolCounselor5422Pack = JSON.parse(fs.readFileSync(schoolCounselor5422SourcePath, 'utf8'));
const schoolPsychologist5403Pack = JSON.parse(fs.readFileSync(schoolPsychologist5403SourcePath, 'utf8'));
const speechLanguagePathology5331Pack = JSON.parse(fs.readFileSync(speechLanguagePathology5331SourcePath, 'utf8'));
if (!fs.existsSync(epppPartOnePackPath)) throw new Error('Generated EPPP Part 1 lazy pack is missing.');
const audiology5343Pack = JSON.parse(fs.readFileSync(audiology5343SourcePath, 'utf8'));
const readingSpecialist5302Pack = JSON.parse(fs.readFileSync(readingSpecialist5302SourcePath, 'utf8'));
const educationalLeadership5412Pack = JSON.parse(fs.readFileSync(educationalLeadership5412SourcePath, 'utf8'));
const pltK65622Pack = JSON.parse(fs.readFileSync(pltK65622SourcePath, 'utf8'));
const praxisCore5752Pack = JSON.parse(fs.readFileSync(praxisCore5752SourcePath, 'utf8'));
const esol5362Pack = JSON.parse(fs.readFileSync(esol5362SourcePath, 'utf8'));
const teachingReading5205Pack = JSON.parse(fs.readFileSync(teachingReading5205SourcePath, 'utf8'));
const earlyChildhood5025Pack = JSON.parse(fs.readFileSync(earlyChildhood5025SourcePath, 'utf8'));
const pltEarlyChildhood5621Pack=JSON.parse(fs.readFileSync(pltEarlyChildhood5621SourcePath,'utf8'));
const specialEducationEarlyChildhood5692Pack=JSON.parse(fs.readFileSync(specialEducationEarlyChildhood5692SourcePath,'utf8'));
const specialEducationSevereProfound5547Pack=JSON.parse(fs.readFileSync(specialEducationSevereProfound5547SourcePath,'utf8'));
const specialEducationLearningDisabilities5383Pack=JSON.parse(fs.readFileSync(specialEducationLearningDisabilities5383SourcePath,'utf8'));
const specialEducationBehaviorEmotional5372Pack=JSON.parse(fs.readFileSync(specialEducationBehaviorEmotional5372SourcePath,'utf8'));
const specialEducationIntellectualDisabilities5322Pack=JSON.parse(fs.readFileSync(specialEducationIntellectualDisabilities5322SourcePath,'utf8'));
const plt595623Pack=JSON.parse(fs.readFileSync(plt595623SourcePath,'utf8'));
const plt7125624Pack=JSON.parse(fs.readFileSync(plt7125624SourcePath,'utf8'));
const schoolLibrarian5312Pack=JSON.parse(fs.readFileSync(schoolLibrarian5312SourcePath,'utf8'));
if (!paraProPack || paraProPack.id !== 'parapro-1755-practice-1' || paraProPack.batchSize !== 100 || !Array.isArray(paraProPack.items) || paraProPack.items.length !== 500) {
  throw new Error('ParaPro release pack is empty or invalid.');
}

if (!specialEducation5355Pack || specialEducation5355Pack.id !== 'praxis-special-education-5355' || specialEducation5355Pack.batchSize !== 100 || !Array.isArray(specialEducation5355Pack.items) || specialEducation5355Pack.items.length !== 500) {
  throw new Error('Praxis Special Education 5355 release pack is empty or invalid.');
}
if (!schoolCounselor5422Pack || schoolCounselor5422Pack.id !== 'praxis-school-counselor-5422' || schoolCounselor5422Pack.batchSize !== 100 || !Array.isArray(schoolCounselor5422Pack.items) || schoolCounselor5422Pack.items.length !== 500) {
  throw new Error('Praxis School Counselor 5422 release pack is empty or invalid.');
}
if (!schoolPsychologist5403Pack || schoolPsychologist5403Pack.id !== 'praxis-school-psychologist-5403' || schoolPsychologist5403Pack.batchSize !== 100 || !Array.isArray(schoolPsychologist5403Pack.items) || schoolPsychologist5403Pack.items.length !== 500) {
  throw new Error('Praxis School Psychologist 5403 release pack is empty or invalid.');
}
if (!speechLanguagePathology5331Pack || speechLanguagePathology5331Pack.id !== 'praxis-speech-language-pathology-5331' || speechLanguagePathology5331Pack.batchSize !== 100 || !Array.isArray(speechLanguagePathology5331Pack.items) || speechLanguagePathology5331Pack.items.length !== 500) {
  throw new Error('Praxis Speech-Language Pathology 5331 release pack is empty or invalid.');
}
if (!audiology5343Pack || audiology5343Pack.id !== 'praxis-audiology-5343' || audiology5343Pack.batchSize !== 100 || !Array.isArray(audiology5343Pack.items) || audiology5343Pack.items.length !== 500) {
  throw new Error('Praxis Audiology 5343 release pack is empty or invalid.');
}
if (!readingSpecialist5302Pack || readingSpecialist5302Pack.id !== 'praxis-reading-specialist-5302' || readingSpecialist5302Pack.batchSize !== 100 || !Array.isArray(readingSpecialist5302Pack.items) || readingSpecialist5302Pack.items.length !== 500) {
  throw new Error('Praxis Reading Specialist 5302 release pack is empty or invalid.');
}
if (!educationalLeadership5412Pack || educationalLeadership5412Pack.id !== 'praxis-educational-leadership-5412' || educationalLeadership5412Pack.batchSize !== 100 || !Array.isArray(educationalLeadership5412Pack.items) || educationalLeadership5412Pack.items.length !== 500) {
  throw new Error('Praxis Educational Leadership 5412 release pack is empty or invalid.');
}
if (!pltK65622Pack || pltK65622Pack.id !== 'praxis-plt-k6-5622' || pltK65622Pack.batchSize !== 100 || !Array.isArray(pltK65622Pack.items) || pltK65622Pack.items.length !== 500) {
  throw new Error('Praxis PLT K?6 5622 release pack is empty or invalid.');
}
if (!praxisCore5752Pack || praxisCore5752Pack.id !== 'praxis-core-5752' || praxisCore5752Pack.batchSize !== 100 || !Array.isArray(praxisCore5752Pack.items) || praxisCore5752Pack.items.length !== 500) {
  throw new Error('Praxis Core 5752 release pack is empty or invalid.');
}
if (!esol5362Pack || esol5362Pack.id !== 'praxis-esol-5362' || esol5362Pack.batchSize !== 100 || !Array.isArray(esol5362Pack.items) || esol5362Pack.items.length !== 500) {
  throw new Error('Praxis ESOL 5362 release pack is empty or invalid.');
}
if (!teachingReading5205Pack || teachingReading5205Pack.id !== 'praxis-teaching-reading-5205' || teachingReading5205Pack.batchSize !== 100 || teachingReading5205Pack.items?.length !== 500) throw new Error('Teaching Reading 5205 release pack is invalid.');
if (!earlyChildhood5025Pack || earlyChildhood5025Pack.id !== 'praxis-early-childhood-5025' || earlyChildhood5025Pack.batchSize !== 100 || earlyChildhood5025Pack.items?.length !== 500) throw new Error('Early Childhood 5025 release pack is invalid.');
if(pltEarlyChildhood5621Pack.items?.length!==500)throw Error('PLT Early Childhood 5621 release pack invalid');
if(specialEducationEarlyChildhood5692Pack.id!=='praxis-special-education-early-childhood-5692'||specialEducationEarlyChildhood5692Pack.items?.length!==500)throw Error('Special Education EC/EI 5692 release pack invalid');
if(specialEducationSevereProfound5547Pack.id!=='praxis-special-education-severe-profound-5547'||specialEducationSevereProfound5547Pack.items?.length!==500)throw Error('Special Education Severe to Profound 5547 release pack invalid');
if(specialEducationLearningDisabilities5383Pack.id!=='praxis-special-education-learning-disabilities-5383'||specialEducationLearningDisabilities5383Pack.items?.length!==500)throw Error('Learning Disabilities 5383 release pack invalid');
if(specialEducationBehaviorEmotional5372Pack.id!=='praxis-special-education-behavior-emotional-5372'||specialEducationBehaviorEmotional5372Pack.items?.length!==500)throw Error('EBD 5372 release pack invalid');
if(specialEducationIntellectualDisabilities5322Pack.id!=='praxis-special-education-intellectual-disabilities-5322'||specialEducationIntellectualDisabilities5322Pack.items?.length!==500)throw Error('Intellectual Disabilities 5322 release pack invalid');
if(plt595623Pack.id!=='praxis-plt-grades-5-9-5623'||plt595623Pack.items?.length!==500)throw Error('PLT Grades 5–9 5623 release pack invalid');
if(plt7125624Pack.id!=='praxis-plt-grades-7-12-5624'||plt7125624Pack.items?.length!==500)throw Error('PLT Grades 7–12 5624 release pack invalid');
if(schoolLibrarian5312Pack.id!=='praxis-school-librarian-5312'||schoolLibrarian5312Pack.items?.length!==500)throw Error('School Librarian 5312 release pack invalid');
// Split-payload release: retain every source-reviewed and independently
// authored item in the module, but reconstruct deterministic guided-review
// banks at registration. The complete 500-item JSON remains deployed beside
// the module. Parity-gate every omitted item before writing the release.
const guidedCore = require('./test_prep_guided_expansion_core.cjs');
function embedPack(pack) {
  if (!pack || !Array.isArray(pack.items) || pack.items.length !== 500) return pack;
  const batchSize = Math.max(1, Number(pack.batchSize) || 100);
  const guidedItemCount = Math.max(0, Number(pack.guidedReviewBatchCount) || 0) * batchSize;
  if (!guidedItemCount) return pack;
  const embeddedItemCount = pack.items.length - guidedItemCount;
  const sourceItemCount = Math.max(batchSize * 2, Number(pack.sourceQuestionItems) || 0);
  const derived = guidedCore
    .deriveGuidedReviewItems(pack.items.slice(0, sourceItemCount))
    .slice(0, guidedItemCount);
  if (JSON.stringify(derived) !== JSON.stringify(pack.items.slice(embeddedItemCount))) {
    // Derivation no longer reproduces the shipped guided items, so omitting them
    // would make the runtime reconstruct DIFFERENT questions than the reviewed
    // JSON — a silent content change. Ship the pack whole instead.
    //
    // This used to throw, which blocked the release build entirely. That was the
    // wrong trade once measured: omission saves 0.02 MiB across all 24 packs
    // (5.52 -> 5.50 compressed) while the compression in compressedPackExpression
    // saves ~42 MiB. Refusing to build over a 0.4% optimisation left the module
    // stale and UNCOMPRESSED at 49.2 MiB — double Cloudflare's 25 MiB per-file
    // limit, which is the class that froze the CDN for three days in July.
    // Embedding the full pack is also strictly safer for students: they get the
    // exact independently reviewed items, not a runtime derivation of them.
    //
    // The divergence is still real and still worth fixing at the source (update
    // test_prep_guided_expansion_core.cjs so it reproduces the shipped items, or
    // re-run the expansion and refresh the bound review evidence). It is reported
    // loudly here rather than silently swallowed.
    console.warn('[test-prep] ' + (pack.id || 'pack') + ': guided-review derivation diverges from the shipped items JSON — embedding the full pack (no omission). Fix test_prep_guided_expansion_core.cjs to re-enable the split payload.');
    return pack;
  }
  return { ...pack, items: pack.items.slice(0, embeddedItemCount) };
}
const pakoInflateSource = fs.readFileSync(path.join(root, 'node_modules', 'pako', 'dist', 'pako_inflate.min.js'), 'utf8').trim();
function compressedPackExpression(pack) {
  const payload = zlib.deflateRawSync(Buffer.from(JSON.stringify(embedPack(pack)), 'utf8'), { level: 9 }).toString('base64');
  return 'TEST_PREP_DECODE_PACK(' + JSON.stringify(payload) + ')';
}
const prelude = 'const TEST_PREP_PACK_INFLATE = (function () { var module = { exports: {} }; var exports = module.exports; ' + pakoInflateSource + '; return module.exports.inflateRaw; })();\n'
  + 'const TEST_PREP_DECODE_PACK = function (value) { const binary = typeof atob === \'function\' ? atob(value) : Buffer.from(value, \'base64\').toString(\'binary\'); const bytes = new Uint8Array(binary.length); for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index); return JSON.parse(new TextDecoder(\'utf-8\').decode(TEST_PREP_PACK_INFLATE(bytes))); };\n\n'
  + 'const TEST_PREP_GUIDED_EXPANSION = (' + guidedCore.factorySource + ')();\n\n'
  + 'const TEST_PREP_REFERENCE_CATALOG = ' + JSON.stringify(referenceCatalog) + ';\n\n'
  + 'const EPPP_INTEGRATED_2027_PREVIEW_PACK = ' + JSON.stringify(eppp2027PreviewPack) + ';\n\n'
  + 'const PARAPRO_PRACTICE_PACK = ' + compressedPackExpression(paraProPack) + ';\n\n'
  + 'const SPECIAL_EDUCATION_5355_PRACTICE_PACK = ' + compressedPackExpression(specialEducation5355Pack) + ';\n\n'
  + 'const SCHOOL_COUNSELOR_5422_PRACTICE_PACK = ' + compressedPackExpression(schoolCounselor5422Pack) + ';\n\n'
  + 'const SCHOOL_PSYCHOLOGIST_5403_PRACTICE_PACK = ' + compressedPackExpression(schoolPsychologist5403Pack) + ';\n\n'
  + 'const SPEECH_LANGUAGE_PATHOLOGY_5331_PRACTICE_PACK = ' + compressedPackExpression(speechLanguagePathology5331Pack) + ';\n\n'
  + 'const AUDIOLOGY_5343_PRACTICE_PACK = ' + compressedPackExpression(audiology5343Pack) + ';\n\n'
  + 'const READING_SPECIALIST_5302_PRACTICE_PACK = ' + compressedPackExpression(readingSpecialist5302Pack) + ';\n\n'
  + 'const EDUCATIONAL_LEADERSHIP_5412_PRACTICE_PACK = ' + compressedPackExpression(educationalLeadership5412Pack) + ';\n\n'
  + 'const PLT_K6_5622_PRACTICE_PACK = ' + compressedPackExpression(pltK65622Pack) + ';\n\n'
  + 'const PRAXIS_CORE_5752_PRACTICE_PACK = ' + compressedPackExpression(praxisCore5752Pack) + ';\n\n'
  + 'const ESOL_5362_PRACTICE_PACK = ' + compressedPackExpression(esol5362Pack) + ';\n\n'
  + 'const TEACHING_READING_5205_PRACTICE_PACK = ' + compressedPackExpression(teachingReading5205Pack) + ';\n\n'
  + 'const EARLY_CHILDHOOD_5025_PRACTICE_PACK = ' + compressedPackExpression(earlyChildhood5025Pack) + ';\n\n'
  + 'const PLT_EARLY_CHILDHOOD_5621_PRACTICE_PACK = ' + compressedPackExpression(pltEarlyChildhood5621Pack) + ';\n\n'
  + 'const SPECIAL_EDUCATION_EARLY_CHILDHOOD_5692_PRACTICE_PACK = ' + compressedPackExpression(specialEducationEarlyChildhood5692Pack) + ';\n\n'
  + 'const SPECIAL_EDUCATION_SEVERE_PROFOUND_5547_PRACTICE_PACK = ' + compressedPackExpression(specialEducationSevereProfound5547Pack) + ';\n\n'
  + 'const SPECIAL_EDUCATION_LEARNING_DISABILITIES_5383_PRACTICE_PACK = ' + compressedPackExpression(specialEducationLearningDisabilities5383Pack) + ';\n\n'
  + 'const SPECIAL_EDUCATION_BEHAVIOR_EMOTIONAL_5372_PRACTICE_PACK = ' + compressedPackExpression(specialEducationBehaviorEmotional5372Pack) + ';\n\n'
  + 'const SPECIAL_EDUCATION_INTELLECTUAL_DISABILITIES_5322_PRACTICE_PACK = ' + compressedPackExpression(specialEducationIntellectualDisabilities5322Pack) + ';\n\n'
  + 'const PLT_5_9_5623_PRACTICE_PACK = ' + compressedPackExpression(plt595623Pack) + ';\n\n'
  + 'const PLT_7_12_5624_PRACTICE_PACK = ' + compressedPackExpression(plt7125624Pack) + ';\n\n'
  + 'const SCHOOL_LIBRARIAN_5312_PRACTICE_PACK = ' + compressedPackExpression(schoolLibrarian5312Pack) + ';\n\n';
// Compile only the JSX source. Keeping the already-serialized data prelude
// out of esbuild prevents its printer from re-inserting megabytes of optional
// whitespace into otherwise compact JSON literals. The in-process API avoids
// a shared temporary entry/output pair when release builds overlap.
const compiled = esbuild.transformSync(
  '/* global React */\n\n' + source + '\n',
  {
    loader: 'jsx',
    format: 'esm',
    jsxFactory: 'React.createElement',
    jsxFragment: 'React.Fragment',
    target: 'es2020',
  },
).code.replace(/\/\*.*global.*\*\/\n/g, '').trim();
const output = `/**
 * AlloFlow Test Prep Hub Module
 * Auto-generated by dev-tools/build_test_prep_hub_release.cjs.
 * Source: test_prep_hub_source.jsx + reviewed source-question and guided-review packs.
 */
(function () {
  'use strict';
  if (typeof window === 'undefined') return;
  window.AlloModules = window.AlloModules || {};
  if (window.AlloModules.TestPrepHub) return;
  var React = window.React;
  if (!React) { console.error('[TestPrepHub] React not found on window'); return; }

${prelude}${compiled}

  window.AlloModules.TestPrepHub = Object.assign(TestPrepHub, {
    TestPrepHub: TestPrepHub,
    schemaVersion: TEST_PREP_SCHEMA_VERSION,
    itemTypes: TEST_PREP_ITEM_TYPES.slice(),
    registerPack: registerTestPrepPack,
    listPacks: listTestPrepPacks,
    normalizePack: normalizeTestPrepPack,
    validatePack: validateTestPrepPack,
    normalizeProgress: normalizeTestPrepProgress,
    resolvePackContentIdentity: testPrepResolvePackContentIdentity,
    resolveLearnerDataIdentity: testPrepResolveLearnerDataIdentity,
    contentIdentityStatus: testPrepContentIdentityStatus,
    normalizeSession: testPrepNormalizeSession,
    scoreAttempt: scoreTestPrepAttempt,
    recordAttempt: recordTestPrepAttempt,
    arrangeBalancedBatches: testPrepArrangeBalancedBatches,
    batchMeta: testPrepBatchMeta,
    buildBatchDiagnostic: testPrepBuildBatchDiagnostic,
    recordBatchAttempt: recordTestPrepBatchAttempt,
    buildProgressAnalytics: testPrepBuildProgressAnalytics,
    buildReviewSet: testPrepBuildReviewSet,
    buildTargetedSet: testPrepBuildTargetedSet,
    buildCustomQuiz: testPrepBuildCustomQuiz,
    buildSimulationSet: testPrepBuildSimulationSet,
    questionSpeechText: testPrepQuestionSpeechText,
    feedbackSpeechText: testPrepFeedbackSpeechText,
    choicesSpeechText: testPrepChoicesSpeechText,
    optionFeedbackSpeechText: testPrepOptionFeedbackSpeechText,
    otherOptionsSpeechText: testPrepOtherOptionsSpeechText,
    flashcardSpeechText: testPrepFlashcardSpeechText,
    flashcardHandsFreeHelpText: testPrepFlashcardHandsFreeHelpText,
    parseFlashcardVoiceCommand: testPrepParseFlashcardVoiceCommand,
    memoryAidSpeechText: testPrepMemoryAidSpeechText,
    quickReferenceSpeechText: testPrepQuickReferenceSpeechText,
    itemReferenceSpeechText: testPrepItemReferenceSpeechText,
    playbookSpeechText: testPrepPlaybookSpeechText,
    workshopSpeechText: testPrepWorkshopSpeechText,
    annotationSpeechText: testPrepAnnotationSpeechText,
    chapterCheckSpeechText: testPrepChapterCheckSpeechText,
    studySessionSpeechText: testPrepStudySessionSpeechText,
    handsFreeHelpText: testPrepHandsFreeHelpText,
    missedSummarySpeechText: testPrepMissedSummarySpeechText,
    handsFreeStatusText: testPrepHandsFreeStatusText,
    handsFreeSynthesisTimeoutMs: testPrepHandsFreeSynthesisTimeoutMs,
    parseHandsFreeCommand: testPrepParseHandsFreeCommand,
    // Export parity with _build_test_prep_hub_module.js. These two were emitted
    // by the legacy builder only, so rebuilding through THIS builder - the
    // sanctioned path - silently removed them from the module's public surface
    // and took tests/test_prep_voice_practice_scope.test.js (12 assertions) down
    // with them. A module's API should not depend on which builder last ran.
    parsePracticeVoiceCommand: testPrepParsePracticeVoiceCommand,
    practiceVoiceHelpText: testPrepPracticeVoiceHelpText,
    preAnswerClarificationPolicy: testPrepPreAnswerClarificationPolicy,
    filterPreAnswerClarificationResponse: testPrepFilterPreAnswerClarificationResponse,
    buildClarificationPrompt: testPrepBuildClarificationPrompt,
    repoAssetCandidates: testPrepRepoAssetCandidates,
    fetchRepoJson: testPrepFetchRepoJson,
    manifestSchemaVersion: TEST_PREP_PACK_MANIFEST_SCHEMA_VERSION,
    portfolioCategories: TEST_PREP_PORTFOLIO_CATEGORIES.slice(),
    normalizeManifest: normalizeTestPrepPackManifest,
    validateManifest: validateTestPrepPackManifest,
    listManifestEntries: listTestPrepManifestEntries,
    fetchManifest: testPrepFetchPackManifest,
    loadManifestPack: testPrepLoadManifestPack,
    learningLibraryIdentity: testPrepLearningLibraryIdentity,
    packSkillCatalog: testPrepPackSkillCatalog,
    itemSkillIds: testPrepItemSkillIds,
    searchPack: testPrepSearchPack,
    studyPlanLayers: testPrepStudyPlanLayers,
    normalizeWorkshop: testPrepNormalizeWorkshop,
    normalizeStudyChecklists: normalizeTestPrepStudyChecklists,
    toggleStudyCheck: testPrepToggleStudyCheck,
    resetStudyChecks: testPrepResetStudyChecks,
    countStudyChecks: testPrepCountStudyChecks,
    findStudyLinksForItem: testPrepFindStudyLinksForItem,
    findStudyLinksForItems: testPrepFindStudyLinksForItems,
    buildProgressTriage: testPrepBuildProgressTriage,
    presentItem: testPrepPresentItem,
    choiceOrderLocked: testPrepChoiceOrderLocked,
    sourceChoiceIndex: testPrepSourceChoiceIndex,
    distractorRationalesIdentical: testPrepDistractorRationalesIdentical,
    studyPlanRoutePointer: testPrepStudyPlanRoutePointer,
    studyPlanAgoLabel: testPrepStudyPlanAgoLabel,
    routeProgress: testPrepFoundationalDocumentRouteProgress,
    normalizeFlashcardSchedule: normalizeTestPrepFlashcardSchedule,
    rateFlashcard: testPrepRateFlashcard,
    buildFlashcardQueue: testPrepBuildFlashcardQueue,
    normalizeAnnotations: normalizeTestPrepAnnotations,
    upsertAnnotation: testPrepUpsertAnnotation,
    deleteAnnotation: testPrepDeleteAnnotation,
    normalizeStudyPlans: normalizeTestPrepStudyPlans,
    studyPlanForPack: testPrepStudyPlanForPack,
    buildStudyPlanStatus: testPrepBuildStudyPlanStatus,
    exportProgress: testPrepExportProgress,
    importProgress: testPrepImportProgress,
    normalizeReviewItems: normalizeTestPrepReviewItems,
    reviewItemsForPack: testPrepReviewItemsForPack,
    setReviewItemsForPack: testPrepSetReviewItemsForPack,
    retainedReviewItemCount: testPrepRetainedReviewItemCount,
    annotationsForPack: testPrepAnnotationsForPack,
    retainedAnnotationCount: testPrepRetainedAnnotationCount,
    normalizeFlashcardStore: normalizeTestPrepFlashcardStore,
    flashcardScheduleForPack: testPrepFlashcardScheduleForPack,
    setFlashcardScheduleForPack: testPrepSetFlashcardScheduleForPack,
    retainedFlashcardCount: testPrepRetainedFlashcardCount,
    normalizeChapterProgressStore: normalizeTestPrepNativeChapterProgressStore,
    chapterProgressForPack: testPrepNativeChapterProgressForPack,
    setChapterProgressForPack: testPrepSetNativeChapterProgressForPack,
    retainedChapterProgressCount: testPrepRetainedChapterProgressCount,
    researchLanes: TEST_PREP_RESEARCH_LANES.slice()
  });
  console.log('[CDN] TestPrepHub loaded');
})();
`;

if(checkOnly){
  const stale=[outputPath,deployOutputPath].filter(file=>{try{return fs.readFileSync(file,'utf8')!==output;}catch(_){return true;}});
  if(stale.length){console.error('[test-prep hub] STALE (rebuild with node _build_test_prep_hub_module.js --compile-only): '+stale.map(file=>path.relative(root,file).replace(/\\/g,'/')).join(', '));process.exit(1);}
  console.log('[test-prep hub] up to date: test_prep_hub_module.js and its public copy match the source and the banks on disk.');
  process.exit(0);
}
writeGeneratedFile(outputPath, output);
fs.mkdirSync(path.dirname(deployOutputPath), { recursive: true });
writeGeneratedFile(deployOutputPath, output);
console.log('Built Test Prep Hub release with ParaPro, Praxis Special Education 5355, Praxis School Counselor 5422, Praxis School Psychologist 5403, Praxis Speech-Language Pathology 5331, Praxis Audiology 5343, Praxis Reading Specialist 5302, Praxis Educational Leadership 5412, Praxis PLT K?6 5622, Praxis Core 5752, Praxis ESOL 5362, Teaching Reading 5205, Early Childhood 5025, and PLT Early Childhood 5621 (' + output.split('\n').length + ' lines).');
