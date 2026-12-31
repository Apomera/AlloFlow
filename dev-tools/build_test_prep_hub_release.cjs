#!/usr/bin/env node
'use strict';

const { execFileSync: rawExecFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const { createHash } = require('node:crypto');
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
// The preview is registered directly. Practice banks are fetched by manifest
// descriptor only. Validate the same bytes that the client will request.
if (!originalSource.includes(eppp2027PreviewRegistration)) throw Error('Missing integrated EPPP preview registration.');
if (/\b[A-Z0-9_]+_PRACTICE_PACK\b/.test(originalSource)) throw Error('Practice packs must load through the manifest.');
const source = originalSource;
const eppp2027PreviewPack = JSON.parse(fs.readFileSync(eppp2027PreviewPackPath, 'utf8'));
if (!eppp2027PreviewPack || eppp2027PreviewPack.id !== 'eppp-integrated-2027-preview' || eppp2027PreviewPack.status !== 'preview' || eppp2027PreviewPack.items?.length !== 20) throw new Error('Integrated EPPP 2027 preview pack is invalid.');
const referenceCatalog = JSON.parse(fs.readFileSync(referenceCatalogPath, 'utf8'));
if (!referenceCatalog || typeof referenceCatalog !== 'object' || Array.isArray(referenceCatalog) || !Object.keys(referenceCatalog).length) {
  throw new Error('Test prep reference catalog is missing or empty.');
}
if (!fs.existsSync(epppPartOnePackPath)) throw new Error('Generated EPPP Part 1 lazy pack is missing.');

const manifest = JSON.parse(fs.readFileSync(path.join(root, 'test_prep', 'pack_manifest.json'), 'utf8'));
function readLazyPack(file) {
  const bytes = fs.readFileSync(file);
  const pack = JSON.parse(bytes.toString('utf8'));
  const entries = manifest.entries.filter(entry => entry.id === pack.id);
  const entry = entries[0];
  const url = './test_prep/' + path.basename(file);
  if (entries.length !== 1 || entry.loadMode !== 'lazy' || entry.visibility !== 'public' ||
      entry.packUrl !== url || entry.itemCount !== pack.items?.length ||
      entry.sha256 !== createHash('sha256').update(bytes).digest('hex')) {
    throw Error('Missing or stale lazy Test Prep manifest entry for ' + url);
  }
  return pack;
}

const paraProPack = readLazyPack(paraProSourcePath);
const specialEducation5355Pack = readLazyPack(specialEducation5355SourcePath);
const schoolCounselor5422Pack = readLazyPack(schoolCounselor5422SourcePath);
const schoolPsychologist5403Pack = readLazyPack(schoolPsychologist5403SourcePath);
const speechLanguagePathology5331Pack = readLazyPack(speechLanguagePathology5331SourcePath);
const audiology5343Pack = readLazyPack(audiology5343SourcePath);
const readingSpecialist5302Pack = readLazyPack(readingSpecialist5302SourcePath);
const educationalLeadership5412Pack = readLazyPack(educationalLeadership5412SourcePath);
const pltK65622Pack = readLazyPack(pltK65622SourcePath);
const praxisCore5752Pack = readLazyPack(praxisCore5752SourcePath);
const esol5362Pack = readLazyPack(esol5362SourcePath);
const teachingReading5205Pack = readLazyPack(teachingReading5205SourcePath);
const earlyChildhood5025Pack = readLazyPack(earlyChildhood5025SourcePath);
const pltEarlyChildhood5621Pack = readLazyPack(pltEarlyChildhood5621SourcePath);
const specialEducationEarlyChildhood5692Pack = readLazyPack(specialEducationEarlyChildhood5692SourcePath);
const specialEducationSevereProfound5547Pack = readLazyPack(specialEducationSevereProfound5547SourcePath);
const specialEducationLearningDisabilities5383Pack = readLazyPack(specialEducationLearningDisabilities5383SourcePath);
const specialEducationBehaviorEmotional5372Pack = readLazyPack(specialEducationBehaviorEmotional5372SourcePath);
const specialEducationIntellectualDisabilities5322Pack = readLazyPack(specialEducationIntellectualDisabilities5322SourcePath);
const plt595623Pack = readLazyPack(plt595623SourcePath);
const plt7125624Pack = readLazyPack(plt7125624SourcePath);
const schoolLibrarian5312Pack = readLazyPack(schoolLibrarian5312SourcePath);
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
// Keep the guided-review API for callers that register compact packs.
const guidedCore = require('./test_prep_guided_expansion_core.cjs');
// The guided entry is small. Only the separately pinned, self-contained
// library can be downloaded with a learner's own question marks.
const pae = require('./build_pae_study.cjs').buildPaeStudy();
const stalePae = [];
for (const [name, text] of Object.entries(pae.files)) {
  const page = path.join(root, name);
  const previous = fs.existsSync(page) && fs.readFileSync(page, 'utf8');
  let stale = previous !== text;
  for (const folder of ['desktop/web-app/public', 'desktop/web-app/build', 'desktop/app-build']) {
    if (!fs.existsSync(path.join(root, folder))) continue;
    const peer = path.join(root, folder, name);
    const current = fs.existsSync(peer) && fs.readFileSync(peer, 'utf8');
    if (current && current !== text && current !== previous) throw Error('Review differing PAE mirror ' + peer);
    if (current !== text) stale = true;
  }
  if (stale) stalePae.push(name);
}
if (stalePae.length) {
  if (checkOnly) throw Error('Rebuild and mirror PAE files: ' + stalePae.join(', '));
  for (const name of stalePae) writeGeneratedFile(path.join(root, name), pae.files[name]);
  require('./mirror_deliverables.cjs').mirrorDeliverables(stalePae);
}
const prelude = 'const TEST_PREP_GUIDED_EXPANSION = (' + guidedCore.factorySource + ')();\n\n'
  + 'const TEST_PREP_PAE_BUNDLE = ' + JSON.stringify({ sha256: pae.sha256, librarySha256: pae.librarySha256, tracks: pae.tracks }) + ';\n\n'
  + 'const TEST_PREP_REFERENCE_CATALOG = ' + JSON.stringify(referenceCatalog) + ';\n\n'
  + 'const EPPP_INTEGRATED_2027_PREVIEW_PACK = ' + JSON.stringify(eppp2027PreviewPack) + ';\n\n';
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
 * Source: test_prep_hub_source.jsx + EPPP preview. Practice packs and reference catalog load on demand.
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
    paeStudySnapshot: testPrepPaeStudySnapshot,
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
console.log('Built Test Prep Hub with manifest-loaded practice banks (' + Buffer.byteLength(output) + ' bytes).');
