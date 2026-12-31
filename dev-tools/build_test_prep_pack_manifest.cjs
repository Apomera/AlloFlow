#!/usr/bin/env node
'use strict';

const crypto = require('node:crypto');
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const registryPath = path.join(root, 'test_prep', 'pack_registry.json');
const manifestPath = path.join(root, 'test_prep', 'pack_manifest.json');
const deployManifestPath = path.join(root, 'desktop', 'web-app', 'public', 'test_prep', 'pack_manifest.json');
const apPsychologyQaScriptPath = path.join(root, 'dev-tools', 'qa_ap_psychology_pilot.cjs');
const apUsHistoryQaScriptPath = path.join(root, 'dev-tools', 'qa_ap_us_history_foundation.cjs');
const apUsHistoryBuildPath = path.join(root, 'dev-tools', 'build_ap_us_history_100_bank.cjs');
const apBiologyBuildPath = path.join(root, 'dev-tools', 'build_ap_biology_50_bank.cjs');
const apBiologyQaScriptPath = path.join(root, 'dev-tools', 'qa_ap_biology_foundation.cjs');
const apChemistryBuildPath = path.join(root, 'dev-tools', 'build_ap_chemistry_foundation.cjs');
const apChemistryQaScriptPath = path.join(root, 'dev-tools', 'qa_ap_chemistry_foundation.cjs');
const apPhysics1BuildPath = path.join(root, 'dev-tools', 'build_ap_physics_1_foundation.cjs');
const apPhysics1QaScriptPath = path.join(root, 'dev-tools', 'qa_ap_physics_1_foundation.cjs');
const apCalculusAbBuildPath = path.join(root, 'dev-tools', 'build_ap_calculus_ab_foundation.cjs');
const apCalculusAbQaScriptPath = path.join(root, 'dev-tools', 'qa_ap_calculus_ab_foundation.cjs');
const apUsGovernmentBuildPath = path.join(root, 'dev-tools', 'build_ap_us_government_100_bank.cjs');
const apUsGovernmentQaScriptPath = path.join(root, 'dev-tools', 'qa_ap_us_government_foundation.cjs');
const apStatisticsBuildPath = path.join(root, 'dev-tools', 'build_ap_statistics_100_bank.cjs');
const apStatisticsQaScriptPath = path.join(root, 'dev-tools', 'qa_ap_statistics_foundation.cjs');
const apEnvironmentalScienceBuildPath = path.join(root, 'dev-tools', 'build_ap_environmental_science_foundation.cjs');
const apEnvironmentalScienceQaScriptPath = path.join(root, 'dev-tools', 'qa_ap_environmental_science_foundation.cjs');
const apHumanGeographyBuildPath = path.join(root, 'dev-tools', 'build_ap_human_geography_foundation.cjs');
const apHumanGeographyQaScriptPath = path.join(root, 'dev-tools', 'qa_ap_human_geography_foundation.cjs');
const apWorldHistoryBuildPath = path.join(root, 'dev-tools', 'build_ap_world_history_modern_foundation.cjs');
const apWorldHistoryQaScriptPath = path.join(root, 'dev-tools', 'qa_ap_world_history_modern_foundation.cjs');
const apMacroeconomicsBuildPath = path.join(root, 'dev-tools', 'build_ap_macroeconomics_foundation.cjs');
const apMacroeconomicsQaScriptPath = path.join(root, 'dev-tools', 'qa_ap_macroeconomics_foundation.cjs');
const apMicroeconomicsBuildPath = path.join(root, 'dev-tools', 'build_ap_microeconomics_foundation.cjs');
const apMicroeconomicsQaScriptPath = path.join(root, 'dev-tools', 'qa_ap_microeconomics_foundation.cjs');
const apEnglishLanguageBuildPath = path.join(root, 'dev-tools', 'build_ap_english_language_foundation.cjs');
const apEnglishLanguageQaScriptPath = path.join(root, 'dev-tools', 'qa_ap_english_language_foundation.cjs');
const apComputerSciencePrinciplesBuildPath = path.join(root, 'dev-tools', 'build_ap_computer_science_principles_foundation.cjs');
const apComputerSciencePrinciplesQaScriptPath = path.join(root, 'dev-tools', 'qa_ap_computer_science_principles_foundation.cjs');
const apComputerScienceABuildPath = path.join(root, 'dev-tools', 'build_ap_computer_science_a_foundation.cjs');
const apComputerScienceAQaScriptPath = path.join(root, 'dev-tools', 'qa_ap_computer_science_a_foundation.cjs');
const apEnglishLiteratureBuildPath = path.join(root, 'dev-tools', 'build_ap_english_literature_foundation.cjs');
const apEnglishLiteratureQaScriptPath = path.join(root, 'dev-tools', 'qa_ap_english_literature_foundation.cjs');
const apPrecalculusBuildPath = path.join(root, 'dev-tools', 'build_ap_precalculus_foundation.cjs');
const apPrecalculusQaScriptPath = path.join(root, 'dev-tools', 'qa_ap_precalculus_foundation.cjs');
const apCalculusBcBuildPath = path.join(root, 'dev-tools', 'build_ap_calculus_bc_foundation.cjs');
const apCalculusBcQaScriptPath = path.join(root, 'dev-tools', 'qa_ap_calculus_bc_foundation.cjs');
const apEuropeanHistoryBuildPath = path.join(root, 'dev-tools', 'build_ap_european_history_foundation.cjs');
const apEuropeanHistoryQaScriptPath = path.join(root, 'dev-tools', 'qa_ap_european_history_foundation.cjs');
const apPhysics2BuildPath = path.join(root, 'dev-tools', 'build_ap_physics_2_foundation.cjs');
const apPhysics2QaScriptPath = path.join(root, 'dev-tools', 'qa_ap_physics_2_foundation.cjs');
const apPhysicsCMechanicsBuildPath = path.join(root, 'dev-tools', 'build_ap_physics_c_mechanics_foundation.cjs');
const apPhysicsCMechanicsQaScriptPath = path.join(root, 'dev-tools', 'qa_ap_physics_c_mechanics_foundation.cjs');
const apArtHistoryBuildPath = path.join(root, 'dev-tools', 'build_ap_art_history_foundation.cjs');
const apArtHistoryQaScriptPath = path.join(root, 'dev-tools', 'qa_ap_art_history_foundation.cjs');
const apPhysicsCEmBuildPath = path.join(root, 'dev-tools', 'build_ap_physics_c_em_foundation.cjs');
const apPhysicsCEmQaScriptPath = path.join(root, 'dev-tools', 'qa_ap_physics_c_em_foundation.cjs');
const apComparativeGovernmentBuildPath = path.join(root, 'dev-tools', 'build_ap_comparative_government_foundation.cjs');
const apComparativeGovernmentQaScriptPath = path.join(root, 'dev-tools', 'qa_ap_comparative_government_foundation.cjs');
const apAfricanAmericanStudiesBuildPath = path.join(root, 'dev-tools', 'build_ap_african_american_studies_foundation.cjs');
const apAfricanAmericanStudiesQaScriptPath = path.join(root, 'dev-tools', 'qa_ap_african_american_studies_foundation.cjs');
const apMusicTheoryBuildPath = path.join(root, 'dev-tools', 'build_ap_music_theory_foundation.cjs');
const apMusicTheoryQaScriptPath = path.join(root, 'dev-tools', 'qa_ap_music_theory_foundation.cjs');
const apSeminarBuildPath = path.join(root, 'dev-tools', 'build_ap_seminar_foundation.cjs');
const apSeminarQaScriptPath = path.join(root, 'dev-tools', 'qa_ap_seminar_foundation.cjs');
const apSpanishLanguageBuildPath = path.join(root, 'dev-tools', 'build_ap_spanish_language_foundation.cjs');
const apSpanishLanguageQaScriptPath = path.join(root, 'dev-tools', 'qa_ap_spanish_language_foundation.cjs');
const apFrenchLanguageBuildPath = path.join(root, 'dev-tools', 'build_ap_french_language_foundation.cjs');
const apFrenchLanguageQaScriptPath = path.join(root, 'dev-tools', 'qa_ap_french_language_foundation.cjs');
const apResearchBuildPath = path.join(root, 'dev-tools', 'build_ap_research_foundation.cjs');
const apResearchQaScriptPath = path.join(root, 'dev-tools', 'qa_ap_research_foundation.cjs');
const apSpanishLiteratureBuildPath = path.join(root, 'dev-tools', 'build_ap_spanish_literature_foundation.cjs');
const apSpanishLiteratureQaScriptPath = path.join(root, 'dev-tools', 'qa_ap_spanish_literature_foundation.cjs');
const apGermanLanguageBuildPath = path.join(root, 'dev-tools', 'build_ap_german_language_foundation.cjs');
const apGermanLanguageQaScriptPath = path.join(root, 'dev-tools', 'qa_ap_german_language_foundation.cjs');
const apLatinBuildPath = path.join(root, 'dev-tools', 'build_ap_latin_foundation.cjs');
const apLatinQaScriptPath = path.join(root, 'dev-tools', 'qa_ap_latin_foundation.cjs');
const apItalianLanguageBuildPath = path.join(root, 'dev-tools', 'build_ap_italian_language_foundation.cjs');
const apItalianLanguageQaScriptPath = path.join(root, 'dev-tools', 'qa_ap_italian_language_foundation.cjs');
const apChineseLanguageBuildPath = path.join(root, 'dev-tools', 'build_ap_chinese_language_foundation.cjs');
const apChineseLanguageQaScriptPath = path.join(root, 'dev-tools', 'qa_ap_chinese_language_foundation.cjs');
const apJapaneseLanguageBuildPath = path.join(root, 'dev-tools', 'build_ap_japanese_language_foundation.cjs');
const apJapaneseLanguageQaScriptPath = path.join(root, 'dev-tools', 'qa_ap_japanese_language_foundation.cjs');
const ap2dArtAndDesignBuildPath = path.join(root, 'dev-tools', 'build_ap_2d_art_and_design_foundation.cjs');
const ap2dArtAndDesignQaScriptPath = path.join(root, 'dev-tools', 'qa_ap_2d_art_and_design_foundation.cjs');
const ap3dArtAndDesignBuildPath = path.join(root, 'dev-tools', 'build_ap_3d_art_and_design_foundation.cjs');
const ap3dArtAndDesignQaScriptPath = path.join(root, 'dev-tools', 'qa_ap_3d_art_and_design_foundation.cjs');
const apDrawingBuildPath = path.join(root, 'dev-tools', 'build_ap_drawing_foundation.cjs');
const apDrawingQaScriptPath = path.join(root, 'dev-tools', 'qa_ap_drawing_foundation.cjs');
const digitalSatBuildPath = path.join(root, 'dev-tools', 'build_digital_sat_foundation.cjs');
const digitalSatQaScriptPath = path.join(root, 'dev-tools', 'qa_digital_sat_foundation.cjs');
const actBuildPath = path.join(root, 'dev-tools', 'build_act_foundation.cjs');
const actQaScriptPath = path.join(root, 'dev-tools', 'qa_act_foundation.cjs');
const psatNmsqtBuildPath = path.join(root, 'dev-tools', 'build_psat_nmsqt_foundation.cjs');
const psatNmsqtQaScriptPath = path.join(root, 'dev-tools', 'qa_psat_nmsqt_foundation.cjs');
const mcatBuildPath = path.join(root, 'dev-tools', 'build_mcat_foundation.cjs');
const mcatQaScriptPath = path.join(root, 'dev-tools', 'qa_mcat_foundation.cjs');
const lsatBuildPath = path.join(root, 'dev-tools', 'build_lsat_foundation.cjs');
const lsatQaScriptPath = path.join(root, 'dev-tools', 'qa_lsat_foundation.cjs');
const greGeneralBuildPath = path.join(root, 'dev-tools', 'build_gre_general_foundation.cjs');
const greGeneralQaScriptPath = path.join(root, 'dev-tools', 'qa_gre_general_foundation.cjs');
const gmatFocusBuildPath = path.join(root, 'dev-tools', 'build_gmat_focus_foundation.cjs');
const gmatFocusQaScriptPath = path.join(root, 'dev-tools', 'qa_gmat_focus_foundation.cjs');
const datBuildPath = path.join(root, 'dev-tools', 'build_dat_foundation.cjs');
const datQaScriptPath = path.join(root, 'dev-tools', 'qa_dat_foundation.cjs');
const comptiaSecurityPlusBuildPath = path.join(root, 'dev-tools', 'build_comptia_security_plus_foundation.cjs');
const comptiaSecurityPlusQaScriptPath = path.join(root, 'dev-tools', 'qa_comptia_security_plus_foundation.cjs');
const comptiaAPlusBuildPath = path.join(root, 'dev-tools', 'build_comptia_a_plus_foundation.cjs');
const comptiaAPlusQaScriptPath = path.join(root, 'dev-tools', 'qa_comptia_a_plus_foundation.cjs');
const awsCloudPractitionerBuildPath = path.join(root, 'dev-tools', 'build_aws_cloud_practitioner_foundation.cjs');
const awsCloudPractitionerQaScriptPath = path.join(root, 'dev-tools', 'qa_aws_cloud_practitioner_foundation.cjs');
const comptiaNetworkPlusBuildPath = path.join(root, 'dev-tools', 'build_comptia_network_plus_foundation.cjs');
const comptiaNetworkPlusQaScriptPath = path.join(root, 'dev-tools', 'qa_comptia_network_plus_foundation.cjs');
const pmiProjectManagementBuildPath = path.join(root, 'dev-tools', 'build_pmi_project_management_foundation.cjs');
const pmiProjectManagementQaScriptPath = path.join(root, 'dev-tools', 'qa_pmi_project_management_foundation.cjs');
const azureFundamentalsBuildPath = path.join(root, 'dev-tools', 'build_azure_fundamentals_foundation.cjs');
const azureFundamentalsQaScriptPath = path.join(root, 'dev-tools', 'qa_azure_fundamentals_foundation.cjs');
const nclexRnBuildPath = path.join(root, 'dev-tools', 'build_nclex_rn_foundation.cjs');
const nclexRnQaScriptPath = path.join(root, 'dev-tools', 'qa_nclex_rn_foundation.cjs');
const teas7BuildPath = path.join(root, 'dev-tools', 'build_teas_7_foundation.cjs');
const teas7QaScriptPath = path.join(root, 'dev-tools', 'qa_teas_7_foundation.cjs');
const nremtEmtBuildPath = path.join(root, 'dev-tools', 'build_nremt_emt_foundation.cjs');
const nremtEmtQaScriptPath = path.join(root, 'dev-tools', 'qa_nremt_emt_foundation.cjs');
const nclexPnBuildPath = path.join(root, 'dev-tools', 'build_nclex_pn_foundation.cjs');
const nclexPnQaScriptPath = path.join(root, 'dev-tools', 'qa_nclex_pn_foundation.cjs');
const ptcbPtceBuildPath = path.join(root, 'dev-tools', 'build_ptcb_ptce_foundation.cjs');
const ptcbPtceQaScriptPath = path.join(root, 'dev-tools', 'qa_ptcb_ptce_foundation.cjs');
const nhaCcmaBuildPath = path.join(root, 'dev-tools', 'build_nha_ccma_foundation.cjs');
const nhaCcmaQaScriptPath = path.join(root, 'dev-tools', 'qa_nha_ccma_foundation.cjs');
const ciscoCcnaBuildPath = path.join(root, 'dev-tools', 'build_cisco_ccna_foundation.cjs');
const ciscoCcnaQaScriptPath = path.join(root, 'dev-tools', 'qa_cisco_ccna_foundation.cjs');
const finraSieBuildPath = path.join(root, 'dev-tools', 'build_finra_sie_foundation.cjs');
const finraSieQaScriptPath = path.join(root, 'dev-tools', 'qa_finra_sie_foundation.cjs');
const osha30SafetyBuildPath = path.join(root, 'dev-tools', 'build_osha_30_safety_foundation.cjs');
const osha30SafetyQaScriptPath = path.join(root, 'dev-tools', 'qa_osha_30_safety_foundation.cjs');
const gedCompleteBuildPath = path.join(root, 'dev-tools', 'build_ged_complete_foundation.cjs');
const gedCompleteQaScriptPath = path.join(root, 'dev-tools', 'qa_ged_complete_foundation.cjs');
const hisetCompleteBuildPath = path.join(root, 'dev-tools', 'build_hiset_complete_foundation.cjs');
const hisetCompleteQaScriptPath = path.join(root, 'dev-tools', 'qa_hiset_complete_foundation.cjs');
const casasNrsEflBuildPath = path.join(root, 'dev-tools', 'build_casas_nrs_efl_foundation.cjs');
const casasNrsEflQaScriptPath = path.join(root, 'dev-tools', 'qa_casas_nrs_efl_foundation.cjs');
const uscisCitizenshipBuildPath = path.join(root, 'dev-tools', 'build_uscis_citizenship_foundation.cjs');
const uscisCitizenshipQaScriptPath = path.join(root, 'dev-tools', 'qa_uscis_citizenship_foundation.cjs');
const maineCnaMedicalBuildPath = path.join(root, 'dev-tools', 'build_maine_cna_medical_foundation.cjs');
const maineCnaMedicalQaScriptPath = path.join(root, 'dev-tools', 'qa_maine_cna_medical_foundation.cjs');
const maineDriverCdlBBuildPath = path.join(root, 'dev-tools', 'build_maine_driver_cdl_b_foundation.cjs');
const maineDriverCdlBQaScriptPath = path.join(root, 'dev-tools', 'qa_maine_driver_cdl_b_foundation.cjs');
const accuplacerCollegeTransitionsBuildPath = path.join(root, 'dev-tools', 'build_accuplacer_college_transitions_foundation.cjs');
const accuplacerCollegeTransitionsQaScriptPath = path.join(root, 'dev-tools', 'qa_accuplacer_college_transitions_foundation.cjs');
const paeAppliedTestPrepBuildPath = path.join(root, 'dev-tools', 'build_pae_applied_test_prep_packs.cjs');
const asvabBuildPath = path.join(root, 'dev-tools', 'build_asvab_foundation.cjs');
const asvabQaScriptPath = path.join(root, 'dev-tools', 'qa_asvab_foundation.cjs');
const clepFoundationsBuildPath = path.join(root, 'dev-tools', 'build_clep_foundations_foundation.cjs');
const clepFoundationsQaScriptPath = path.join(root, 'dev-tools', 'qa_clep_foundations_foundation.cjs');
const awsSaaC03BuildPath = path.join(root, 'dev-tools', 'build_aws_saa_c03_foundation.cjs');
const awsSaaC03QaScriptPath = path.join(root, 'dev-tools', 'qa_aws_saa_c03_foundation.cjs');
const gcpCdlBuildPath = path.join(root, 'dev-tools', 'build_gcp_cdl_foundation.cjs');
const gcpCdlQaScriptPath = path.join(root, 'dev-tools', 'qa_gcp_cdl_foundation.cjs');
const shrmCpBuildPath = path.join(root, 'dev-tools', 'build_shrm_cp_foundation.cjs');
const shrmCpQaScriptPath = path.join(root, 'dev-tools', 'qa_shrm_cp_foundation.cjs');
const hesiA2BuildPath = path.join(root, 'dev-tools', 'build_hesi_a2_foundation.cjs');
const hesiA2QaScriptPath = path.join(root, 'dev-tools', 'qa_hesi_a2_foundation.cjs');
const nhaCptBuildPath = path.join(root, 'dev-tools', 'build_nha_cpt_foundation.cjs');
const nhaCptQaScriptPath = path.join(root, 'dev-tools', 'qa_nha_cpt_foundation.cjs');
const aapcCpcBuildPath = path.join(root, 'dev-tools', 'build_aapc_cpc_foundation.cjs');
const aapcCpcQaScriptPath = path.join(root, 'dev-tools', 'qa_aapc_cpc_foundation.cjs');
const comptiaCysaPlusBuildPath = path.join(root, 'dev-tools', 'build_comptia_cysa_plus_foundation.cjs');
const comptiaCysaPlusQaScriptPath = path.join(root, 'dev-tools', 'qa_comptia_cysa_plus_foundation.cjs');
const cpaCoreBuildPath = path.join(root, 'dev-tools', 'build_cpa_core_foundation.cjs');
const cpaCoreQaScriptPath = path.join(root, 'dev-tools', 'qa_cpa_core_foundation.cjs');
const realEstateSalespersonBuildPath = path.join(root, 'dev-tools', 'build_real_estate_salesperson_foundation.cjs');
const realEstateSalespersonQaScriptPath = path.join(root, 'dev-tools', 'qa_real_estate_salesperson_foundation.cjs');
const comptiaDataPlusBuildPath = path.join(root, 'dev-tools', 'build_comptia_data_plus_foundation.cjs');
const comptiaDataPlusQaScriptPath = path.join(root, 'dev-tools', 'qa_comptia_data_plus_foundation.cjs');
const cdlGeneralBuildPath = path.join(root, 'dev-tools', 'build_cdl_general_foundation.cjs');
const cdlGeneralQaScriptPath = path.join(root, 'dev-tools', 'qa_cdl_general_foundation.cjs');
const servsafeManagerBuildPath = path.join(root, 'dev-tools', 'build_servsafe_manager_foundation.cjs');
const servsafeManagerQaScriptPath = path.join(root, 'dev-tools', 'qa_servsafe_manager_foundation.cjs');
const comptiaLinuxPlusBuildPath = path.join(root, 'dev-tools', 'build_comptia_linux_plus_foundation.cjs');
const comptiaLinuxPlusQaScriptPath = path.join(root, 'dev-tools', 'qa_comptia_linux_plus_foundation.cjs');
const epa608HvacBuildPath = path.join(root, 'dev-tools', 'build_epa_608_hvac_foundation.cjs');
const epa608HvacQaScriptPath = path.join(root, 'dev-tools', 'qa_epa_608_hvac_foundation.cjs');
const isc2CisspBuildPath = path.join(root, 'dev-tools', 'build_isc2_cissp_foundation.cjs');
const isc2CisspQaScriptPath = path.join(root, 'dev-tools', 'qa_isc2_cissp_foundation.cjs');
const irsEaSeeBuildPath = path.join(root, 'dev-tools', 'build_irs_ea_see_foundation.cjs');
const irsEaSeeQaScriptPath = path.join(root, 'dev-tools', 'qa_irs_ea_see_foundation.cjs');
const comptiaCloudPlusBuildPath = path.join(root, 'dev-tools', 'build_comptia_cloud_plus_foundation.cjs');
const comptiaCloudPlusQaScriptPath = path.join(root, 'dev-tools', 'qa_comptia_cloud_plus_foundation.cjs');
const cnaNursingAssistantBuildPath = path.join(root, 'dev-tools', 'build_cna_nursing_assistant_foundation.cjs');
const cnaNursingAssistantQaScriptPath = path.join(root, 'dev-tools', 'qa_cna_nursing_assistant_foundation.cjs');
const necJourneymanElectricianBuildPath = path.join(root, 'dev-tools', 'build_nec_journeyman_electrician_foundation.cjs');
const necJourneymanElectricianQaScriptPath = path.join(root, 'dev-tools', 'qa_nec_journeyman_electrician_foundation.cjs');
const finraSeries7BuildPath = path.join(root, 'dev-tools', 'build_finra_series_7_foundation.cjs');
const finraSeries7QaScriptPath = path.join(root, 'dev-tools', 'qa_finra_series_7_foundation.cjs');
const nremtParamedicBuildPath = path.join(root, 'dev-tools', 'build_nremt_paramedic_foundation.cjs');
const nremtParamedicQaScriptPath = path.join(root, 'dev-tools', 'qa_nremt_paramedic_foundation.cjs');
const comptiaPentestPlusBuildPath = path.join(root, 'dev-tools', 'build_comptia_pentest_plus_foundation.cjs');
const comptiaPentestPlusQaScriptPath = path.join(root, 'dev-tools', 'qa_comptia_pentest_plus_foundation.cjs');
const stateInsuranceProducerBuildPath = path.join(root, 'dev-tools', 'build_state_insurance_producer_foundation.cjs');
const stateInsuranceProducerQaScriptPath = path.join(root, 'dev-tools', 'qa_state_insurance_producer_foundation.cjs');
const nhaCetEkgBuildPath = path.join(root, 'dev-tools', 'build_nha_cet_ekg_foundation.cjs');
const nhaCetEkgQaScriptPath = path.join(root, 'dev-tools', 'qa_nha_cet_ekg_foundation.cjs');
const comptiaProjectPlusBuildPath = path.join(root, 'dev-tools', 'build_comptia_project_plus_foundation.cjs');
const comptiaProjectPlusQaScriptPath = path.join(root, 'dev-tools', 'qa_comptia_project_plus_foundation.cjs');
const nasmCptBuildPath = path.join(root, 'dev-tools', 'build_nasm_cpt_foundation.cjs');
const nasmCptQaScriptPath = path.join(root, 'dev-tools', 'qa_nasm_cpt_foundation.cjs');
const awsDvaC02BuildPath = path.join(root, 'dev-tools', 'build_aws_dva_c02_foundation.cjs');
const awsDvaC02QaScriptPath = path.join(root, 'dev-tools', 'qa_aws_dva_c02_foundation.cjs');
const aseAutomotiveMasterBuildPath = path.join(root, 'dev-tools', 'build_ase_automotive_master_foundation.cjs');
const aseAutomotiveMasterQaScriptPath = path.join(root, 'dev-tools', 'qa_ase_automotive_master_foundation.cjs');
const nmlsSafeMloBuildPath = path.join(root, 'dev-tools', 'build_nmls_safe_mlo_foundation.cjs');
const nmlsSafeMloQaScriptPath = path.join(root, 'dev-tools', 'qa_nmls_safe_mlo_foundation.cjs');
const azureAz104BuildPath = path.join(root, 'dev-tools', 'build_azure_az_104_foundation.cjs');
const azureAz104QaScriptPath = path.join(root, 'dev-tools', 'qa_azure_az_104_foundation.cjs');
const nhaCbcsBuildPath = path.join(root, 'dev-tools', 'build_nha_cbcs_foundation.cjs');
const nhaCbcsQaScriptPath = path.join(root, 'dev-tools', 'qa_nha_cbcs_foundation.cjs');
const faaPart107UasBuildPath = path.join(root, 'dev-tools', 'build_faa_part_107_uas_foundation.cjs');
const faaPart107UasQaScriptPath = path.join(root, 'dev-tools', 'qa_faa_part_107_uas_foundation.cjs');
const cncfCkaKubernetesBuildPath = path.join(root, 'dev-tools', 'build_cncf_cka_kubernetes_foundation.cjs');
const cncfCkaKubernetesQaScriptPath = path.join(root, 'dev-tools', 'qa_cncf_cka_kubernetes_foundation.cjs');
const bacbRbtBuildPath = path.join(root, 'dev-tools', 'build_bacb_rbt_foundation.cjs');
const bacbRbtQaScriptPath = path.join(root, 'dev-tools', 'qa_bacb_rbt_foundation.cjs');
const hashicorpTerraformBuildPath = path.join(root, 'dev-tools', 'build_hashicorp_terraform_foundation.cjs');
const hashicorpTerraformQaScriptPath = path.join(root, 'dev-tools', 'qa_hashicorp_terraform_foundation.cjs');
const asqSixSigmaGreenBeltBuildPath = path.join(root, 'dev-tools', 'build_asq_six_sigma_green_belt_foundation.cjs');
const asqSixSigmaGreenBeltQaScriptPath = path.join(root, 'dev-tools', 'qa_asq_six_sigma_green_belt_foundation.cjs');
const danbDentalAssistantBuildPath = path.join(root, 'dev-tools', 'build_danb_dental_assistant_foundation.cjs');
const danbDentalAssistantQaScriptPath = path.join(root, 'dev-tools', 'qa_danb_dental_assistant_foundation.cjs');
const gcpAceCloudEngineerBuildPath = path.join(root, 'dev-tools', 'build_gcp_ace_cloud_engineer_foundation.cjs');
const gcpAceCloudEngineerQaScriptPath = path.join(root, 'dev-tools', 'qa_gcp_ace_cloud_engineer_foundation.cjs');
const isacaCismBuildPath = path.join(root, 'dev-tools', 'build_isaca_cism_foundation.cjs');
const isacaCismQaScriptPath = path.join(root, 'dev-tools', 'qa_isaca_cism_foundation.cjs');
const ascpMltMlsBuildPath = path.join(root, 'dev-tools', 'build_ascp_mlt_mls_foundation.cjs');
const ascpMltMlsQaScriptPath = path.join(root, 'dev-tools', 'qa_ascp_mlt_mls_foundation.cjs');
const cfaLevel1BuildPath = path.join(root, 'dev-tools', 'build_cfa_level_1_foundation.cjs');
const cfaLevel1QaScriptPath = path.join(root, 'dev-tools', 'qa_cfa_level_1_foundation.cjs');
const isc2CcspBuildPath = path.join(root, 'dev-tools', 'build_isc2_ccsp_foundation.cjs');
const isc2CcspQaScriptPath = path.join(root, 'dev-tools', 'qa_isc2_ccsp_foundation.cjs');
const ardmsSpiUltrasoundBuildPath = path.join(root, 'dev-tools', 'build_ardms_spi_ultrasound_foundation.cjs');
const ardmsSpiUltrasoundQaScriptPath = path.join(root, 'dev-tools', 'qa_ardms_spi_ultrasound_foundation.cjs');
const nceesFeEngineeringBuildPath = path.join(root, 'dev-tools', 'build_ncees_fe_engineering_foundation.cjs');
const nceesFeEngineeringQaScriptPath = path.join(root, 'dev-tools', 'qa_ncees_fe_engineering_foundation.cjs');
const isacaCisaBuildPath = path.join(root, 'dev-tools', 'build_isaca_cisa_foundation.cjs');
const isacaCisaQaScriptPath = path.join(root, 'dev-tools', 'qa_isaca_cisa_foundation.cjs');
const arrtRadiographyBuildPath = path.join(root, 'dev-tools', 'build_arrt_radiography_foundation.cjs');
const arrtRadiographyQaScriptPath = path.join(root, 'dev-tools', 'qa_arrt_radiography_foundation.cjs');
const nasaaSeries65BuildPath = path.join(root, 'dev-tools', 'build_nasaa_series_65_foundation.cjs');
const nasaaSeries65QaScriptPath = path.join(root, 'dev-tools', 'qa_nasaa_series_65_foundation.cjs');
const awsSoaC02BuildPath = path.join(root, 'dev-tools', 'build_aws_soa_c02_foundation.cjs');
const awsSoaC02QaScriptPath = path.join(root, 'dev-tools', 'qa_aws_soa_c02_foundation.cjs');
const nhaCmaaBuildPath = path.join(root, 'dev-tools', 'build_nha_cmaa_foundation.cjs');
const nhaCmaaQaScriptPath = path.join(root, 'dev-tools', 'qa_nha_cmaa_foundation.cjs');
const cfpFinancialPlannerBuildPath = path.join(root, 'dev-tools', 'build_cfp_financial_planner_foundation.cjs');
const cfpFinancialPlannerQaScriptPath = path.join(root, 'dev-tools', 'qa_cfp_financial_planner_foundation.cjs');
const comptiaServerPlusBuildPath = path.join(root, 'dev-tools', 'build_comptia_server_plus_foundation.cjs');
const comptiaServerPlusQaScriptPath = path.join(root, 'dev-tools', 'qa_comptia_server_plus_foundation.cjs');
const nbrcRrtRespiratoryBuildPath = path.join(root, 'dev-tools', 'build_nbrc_rrt_respiratory_foundation.cjs');
const nbrcRrtRespiratoryQaScriptPath = path.join(root, 'dev-tools', 'qa_nbrc_rrt_respiratory_foundation.cjs');
const epppPartOnePackBuildPath = path.join(root, 'dev-tools', 'build_eppp_part_one_pack.cjs');
const epppNativeQaScriptPath = path.join(root, 'dev-tools', 'qa_eppp_native_pack.cjs');
const allowedCategories = new Set([
  'professional-school-personnel',
  'workforce-vocational',
  'k12-college-readiness',
]);
const allowedLoadModes = new Set(['bundled', 'lazy']);
const allowedVisibility = new Set(['public', 'preview', 'internal']);
const allowedPipelineFamilies = new Set(['eppp-native-preview', 'praxis-legacy', 'ap-native']);
const checkOnly = process.argv.includes('--check');
// --check always takes the manifest-only path: it never runs a bank builder.
const manifestOnly = checkOnly || process.argv.includes('--manifest-only');
// Paths --check found out of date (it writes nothing).
const staleOutputs = [];

// USAGE
//   node dev-tools/build_test_prep_pack_manifest.cjs --check
//       Read-only: is pack_manifest.json (and every deploy copy it maintains) current with the
//       bank files on disk? Lists what --manifest-only would write; exit 1 if anything is stale.
//   node dev-tools/build_test_prep_pack_manifest.cjs --manifest-only
//       Recompute pack_manifest.json (and its deploy copy) from the bank files as they are.
//       Writes nothing else. Use this after editing a bank.
//   node dev-tools/build_test_prep_pack_manifest.cjs
//       FULL REBUILD, IN PLACE: re-runs every bank builder and polish step over test_prep/.
//       A release step, not a check. It overwrites uncommitted bank edits.
// Until 2026-11-29 an unrecognised flag such as --check was ignored and the full rebuild ran,
// so asking "is the manifest current?" rewrote 14 bank files. Unknown flags are refused.
const knownFlags = new Set(['--manifest-only', '--check']);
const unknownFlags = process.argv.slice(2).filter((argument) => !knownFlags.has(argument));
if (unknownFlags.length) {
  process.stderr.write(
    '[test-prep manifest] Unknown argument: ' + unknownFlags.join(' ') + '\n'
    + '  --check           read-only: report whether the manifest and deploy copies are current\n'
    + '  --manifest-only   recompute pack_manifest.json from the current bank files (safe)\n'
    + '  (no argument)     FULL in-place rebuild of every bank\n'
    + 'Nothing was run.\n',
  );
  process.exit(2);
}

function fail(message) {
  throw new Error('[test-prep manifest] ' + message);
}

function readJson(filePath, label) {
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch (error) {
    fail(label + ' is not valid JSON: ' + error.message);
  }
}

function safeRepoPath(value, label) {
  const normalized = String(value || '').replace(/\\/g, '/');
  if (!/^test_prep\/[a-zA-Z0-9_.-]+\.json$/.test(normalized) || normalized.includes('..')) {
    fail(label + ' must be a direct JSON asset under test_prep/.');
  }
  return normalized;
}

function digest(buffer) {
  return crypto.createHash('sha256').update(buffer).digest('hex');
}

function repoUrl(repoPath) {
  return './' + repoPath.replace(/\\/g, '/');
}

const transientFileCodes = new Set(['EBUSY', 'EPERM', 'UNKNOWN']);
const retrySignal = new Int32Array(new SharedArrayBuffer(4));

function sameFileBytes(filePath, expectedBuffer) {
  try {
    const stats = fs.statSync(filePath);
    return stats.size === expectedBuffer.length && fs.readFileSync(filePath).equals(expectedBuffer);
  } catch (error) {
    if (error && error.code === 'ENOENT') return false;
    throw error;
  }
}

function retryTransientFileOperation(operation) {
  const attempts = 6;
  for (let attempt = 0; attempt < attempts; attempt += 1) {
    try {
      return operation();
    } catch (error) {
      if (!error || !transientFileCodes.has(error.code) || attempt === attempts - 1) throw error;
      Atomics.wait(retrySignal, 0, 0, 25 * (2 ** attempt));
    }
  }
  return undefined;
}

function copyFileIfChanged(sourcePath, deployPath, sourceBuffer) {
  const expectedBuffer = sourceBuffer || fs.readFileSync(sourcePath);
  if (checkOnly) {
    if (!sameFileBytes(deployPath, expectedBuffer)) staleOutputs.push(path.relative(root, deployPath).replace(/\\/g, '/'));
    return false;
  }
  fs.mkdirSync(path.dirname(deployPath), { recursive: true });
  return retryTransientFileOperation(() => {
    if (sameFileBytes(deployPath, expectedBuffer)) return false;
    fs.copyFileSync(sourcePath, deployPath);
    if (!sameFileBytes(deployPath, expectedBuffer)) {
      fail('Copied asset failed byte verification: ' + path.relative(root, deployPath).replace(/\\/g, '/') + '.');
    }
    return true;
  });
}

function writeFileIfChanged(filePath, content) {
  const expectedBuffer = Buffer.isBuffer(content) ? content : Buffer.from(String(content), 'utf8');
  if (checkOnly) {
    if (!sameFileBytes(filePath, expectedBuffer)) staleOutputs.push(path.relative(root, filePath).replace(/\\/g, '/'));
    return false;
  }
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  return retryTransientFileOperation(() => {
    if (sameFileBytes(filePath, expectedBuffer)) return false;
    try {
      fs.writeFileSync(filePath, expectedBuffer);
    } catch (error) {
      // OneDrive can transiently deny replacement of a tracked generated file
      // while allowing adjacent writes. Keep a recoverable backup, replace via
      // an adjacent file, and verify the final bytes exactly.
      if (error?.code !== 'UNKNOWN' || !/pack_manifest\.json$/i.test(filePath)) throw error;
      const backup = filePath + '.codex-backup';
      const replacement = filePath + '.codex-replacement';
      fs.copyFileSync(filePath, backup);
      fs.writeFileSync(replacement, expectedBuffer);
      fs.unlinkSync(filePath);
      try { fs.renameSync(replacement, filePath); }
      catch (renameError) { fs.copyFileSync(backup, filePath); throw renameError; }
      try { fs.unlinkSync(backup); } catch (_) {}
    }
    if (!sameFileBytes(filePath, expectedBuffer)) {
      fail('Generated asset failed byte verification: ' + path.relative(root, filePath).replace(/\\/g, '/') + '.');
    }
    return true;
  });
}

function companionUrl(owner, key, label) {
  const value = String(owner && owner[key] || '').trim();
  if (!value) return '';
  if (!repoPathFromAssetUrl(value)) {
    fail(label + ' must resolve to a trusted repository test_prep JSON asset.');
  }
  return value;
}

function repoPathFromAssetUrl(value) {
  const normalized = String(value || '').trim();
  if (/^\.\/test_prep\/[a-zA-Z0-9_.-]+\.json$/.test(normalized)) return normalized.slice(2);
  const cdnMatch = normalized.match(/^https:\/\/alloflow-cdn\.pages\.dev\/(test_prep\/[a-zA-Z0-9_.-]+\.json)$/);
  return cdnMatch ? cdnMatch[1] : '';
}

function bindCompanionAssets(entry, descriptor, options) {
  const input = options && typeof options === 'object' ? options : {};
  const fields = [
    ['learningLibraryUrl', 'learningLibrarySha256'],
    ['learningLibraryQaUrl', 'learningLibraryQaSha256'],
    ['nativeQaUrl', 'nativeQaSha256'],
  ];
  for (const [urlField, hashField] of fields) {
    const assetUrl = descriptor[urlField];
    if (!assetUrl) continue;
    const repoPath = repoPathFromAssetUrl(assetUrl);
    if (!repoPath) fail(entry.id + ' ' + urlField + ' must resolve to a repository test_prep JSON asset.');
    const sourcePath = path.join(root, ...repoPath.split('/'));
    if (!fs.existsSync(sourcePath)) {
      if (urlField === 'nativeQaUrl' && input.allowMissingNativeQa === true) continue;
      fail(entry.id + ' companion asset does not exist: ' + repoPath + '.');
    }
    const sourceBuffer = fs.readFileSync(sourcePath);
    const deployPath = path.join(root, 'desktop', 'web-app', 'public', ...repoPath.split('/'));
    copyFileIfChanged(sourcePath, deployPath, sourceBuffer);
    descriptor[hashField] = digest(sourceBuffer);
  }
}

function embeddedDescriptor(entry) {
  const known = {
    'workplace-safety-foundations-demo': {
      title: 'Workplace Safety Foundations',
      shortTitle: 'Safety Foundations',
      description: 'A five-question demonstration of the reusable practice flow.',
      disclaimer: 'Independent demonstration content. Not an official credential score or certification decision.',
      status: 'ready',
      version: '1.0.0',
      itemCount: 5,
      domainCount: 2,
      itemSchemaVersion: 1,
      responseTypes: ['single-choice'],
      examModes: ['practice-demo'],
    },
    'eppp-part-one': {
      title: 'EPPP Part 1 — Source-Reviewed Practice Bank',
      shortTitle: 'EPPP Part 1',
      description: 'Source-reviewed independent practice for the current EPPP Part 1-Knowledge blueprint.',
      disclaimer: 'Independent, unofficial EPPP preparation. Practice results are not official scores, licensure decisions, or psychometric estimates.',
      status: 'ready',
      version: '3.1.0',
      itemCount: 1500,
      domainCount: 8,
      itemSchemaVersion: 1,
      responseTypes: ['single-choice'],
      examModes: ['computer-delivered-selected-response'],
    },
  }[entry.id];
  if (!known) fail('Unknown embedded pack id: ' + entry.id + '.');
  const descriptor = { ...known };
  for (const key of ['learningLibraryUrl', 'learningLibraryQaUrl', 'nativeQaUrl']) {
    const value = companionUrl(entry, key, entry.id + ' ' + key);
    if (value) descriptor[key] = value;
  }
  return descriptor;
}

function descriptorFromPack(entry, pack, sourceBuffer, sourcePath) {
  if (!pack || typeof pack !== 'object' || Array.isArray(pack)) fail(entry.id + ' pack must be an object.');
  if (pack.id !== entry.id) fail(entry.id + ' registry id does not match pack id ' + String(pack.id || '(missing)') + '.');
  if (!Array.isArray(pack.items)) fail(entry.id + ' pack must contain an items array.');
  const responseTypes = Array.from(new Set(
    (Array.isArray(pack.responseTypes) ? pack.responseTypes :
      Array.isArray(pack.capabilities && pack.capabilities.responseTypes) ? pack.capabilities.responseTypes :
        pack.items.map((item) => item && item.type || 'single-choice'))
      .map((value) => String(value || '').trim())
      .filter(Boolean),
  ));
  const examModes = Array.from(new Set(
    (Array.isArray(pack.examModes) ? pack.examModes : [pack.examMode || pack.blueprint && pack.blueprint.examModeReference])
      .map((value) => String(value || '').trim())
      .filter(Boolean),
  ));
  return {
    title: String(pack.title || '').trim(),
    shortTitle: String(pack.shortTitle || pack.title || '').trim(),
    description: String(pack.description || '').trim(),
    disclaimer: String(pack.disclaimer || '').trim(),
    credentialOwner: String(pack.credentialOwner || '').trim(),
    status: String(pack.status || 'research').trim(),
    version: String(pack.version || '0.1.0').trim(),
    blueprintLabel: String(pack.blueprintLabel || '').trim(),
    blueprintEffective: String(pack.blueprintEffective || '').trim(),
    officialBlueprintUrl: String(pack.officialBlueprintUrl || '').trim(),
    itemCount: pack.items.length,
    domainCount: Array.isArray(pack.domains) ? pack.domains.length : 0,
    itemSchemaVersion: Math.max(1, Number(pack.itemSchemaVersion) || Number(pack.schemaVersion) || 1),
    responseTypes,
    examModes,
    ...(entry.loadMode === 'lazy' ? {
      packUrl: repoUrl(sourcePath),
      sha256: digest(sourceBuffer),
    } : {}),
    learningLibraryUrl: companionUrl(pack, 'learningLibraryUrl', entry.id + ' learningLibraryUrl'),
    learningLibraryQaUrl: companionUrl(pack, 'learningLibraryQaUrl', entry.id + ' learningLibraryQaUrl'),
    nativeQaUrl: companionUrl(pack, 'nativeQaUrl', entry.id + ' nativeQaUrl'),
  };
}

function getSparseExcludedTestPrepPaths() {
  try {
    const out = execFileSync('git', ['ls-files', '-v', 'test_prep'], { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
    const excluded = new Set();
    for (const line of out.split(/\r?\n/)) {
      if (line.startsWith('S ')) excluded.add(line.slice(2).trim().replace(/\\/g, '/'));
    }
    return excluded;
  } catch (_) {
    return new Set();
  }
}

function buildManifest(options) {
  const input = options && typeof options === 'object' ? options : {};
  const registry = readJson(registryPath, 'pack registry');
  if (registry.schemaVersion !== 1 || !Array.isArray(registry.entries) || !Array.isArray(registry.categories)) {
    fail('Registry must use schemaVersion 1 with categories and entries arrays.');
  }
  const categoryIds = registry.categories.map((category) => String(category && category.id || ''));
  if (categoryIds.length !== allowedCategories.size || new Set(categoryIds).size !== categoryIds.length ||
      categoryIds.some((id) => !allowedCategories.has(id))) {
    fail('Registry categories must define each supported portfolio category exactly once.');
  }

  const sparseExcluded = manifestOnly ? getSparseExcludedTestPrepPaths() : new Set();
  const existingById = new Map();
  if (sparseExcluded.size && fs.existsSync(manifestPath)) {
    try {
      const prior = readJson(manifestPath, 'existing pack manifest');
      if (Array.isArray(prior.entries)) {
        for (const item of prior.entries) if (item && item.id) existingById.set(item.id, item);
      }
    } catch (_) {}
  }

  const seenIds = new Set();
  const manifestEntries = registry.entries.map((entry, index) => {
    if (!entry || typeof entry !== 'object' || Array.isArray(entry)) fail('Entry ' + (index + 1) + ' must be an object.');
    const id = String(entry.id || '').trim();
    if (!/^[a-z0-9][a-z0-9-]{2,99}$/.test(id)) fail('Entry ' + (index + 1) + ' has an invalid id.');
    if (seenIds.has(id)) fail('Duplicate registry id: ' + id + '.');
    seenIds.add(id);
    const loadMode = String(entry.loadMode || '');
    const visibility = String(entry.visibility || '');
    const portfolioCategories = Array.isArray(entry.portfolioCategories) ? entry.portfolioCategories.map(String) : [];
    if (!allowedLoadModes.has(loadMode)) fail(id + ' has an invalid loadMode.');
    if (!allowedVisibility.has(visibility)) fail(id + ' has an invalid visibility.');
    if (!portfolioCategories.length || portfolioCategories.some((category) => !allowedCategories.has(category))) {
      fail(id + ' must declare at least one supported portfolio category.');
    }
    if (entry.pipelineFamily && !allowedPipelineFamilies.has(entry.pipelineFamily)) fail(id + ' has an invalid pipelineFamily.');
    if (entry.pipelineFamily === 'ap-native' && /_pack\.json$/i.test(String(entry.sourcePath || ''))) {
      fail(id + ' AP-native source must not use the legacy *_pack.json suffix.');
    }

    let descriptor;
    if (entry.embedded === true) {
      if (entry.sourcePath) fail(id + ' cannot be both embedded and source-backed.');
      descriptor = embeddedDescriptor(entry);
    } else {
      const sourcePath = safeRepoPath(entry.sourcePath, id + ' sourcePath');
      const absoluteSourcePath = path.join(root, ...sourcePath.split('/'));
      if (!fs.existsSync(absoluteSourcePath)) {
        const priorEntry = sparseExcluded.has(sourcePath) ? existingById.get(id) : null;
        if (priorEntry && priorEntry.loadMode === loadMode && priorEntry.visibility === visibility &&
            JSON.stringify(priorEntry.portfolioCategories) === JSON.stringify(portfolioCategories)) {
          return priorEntry;
        }
        fail(id + ' source file does not exist: ' + sourcePath + '.');
      }
      const sourceBuffer = fs.readFileSync(absoluteSourcePath);
      const pack = readJson(absoluteSourcePath, id + ' pack');
      descriptor = descriptorFromPack(entry, pack, sourceBuffer, sourcePath);
      if (entry.loadMode === 'lazy') {
        const deployPath = path.join(root, 'desktop', 'web-app', 'public', ...sourcePath.split('/'));
        copyFileIfChanged(absoluteSourcePath, deployPath, sourceBuffer);
      }
    }
    bindCompanionAssets(entry, descriptor, { allowMissingNativeQa: input.allowMissingNativeQa === true });

    if (!descriptor.title || !descriptor.shortTitle || !descriptor.version) fail(id + ' descriptor is missing title or version metadata.');
    return {
      id,
      loadMode,
      visibility,
      portfolioCategories,
      ...descriptor,
    };
  });

  const manifest = {
    schemaVersion: 1,
    catalogVersion: String(registry.catalogVersion || '1'),
    categories: registry.categories.map((category) => ({
      id: String(category.id),
      label: String(category.label || category.id),
    })),
    entries: manifestEntries,
  };
  const serialized = JSON.stringify(manifest, null, 2) + '\n';
  writeFileIfChanged(manifestPath, serialized);
  writeFileIfChanged(deployManifestPath, serialized);
  return manifest;
}

let manifest;
let rebuildFinished = false;
if (manifestOnly) {
  // Release recovery path: rebuild descriptors and deploy mirrors from the
  // already-reviewed pack bytes without invoking any content generator.
  manifest = buildManifest();
  if (checkOnly) {
    if (staleOutputs.length) {
      process.stderr.write('[test-prep manifest] STALE (run --manifest-only): ' + staleOutputs.length + ' file(s)\n  ' + staleOutputs.join('\n  ') + '\n');
      process.exit(1);
    }
    process.stdout.write('[test-prep manifest] up to date: pack_manifest.json and its deploy copies match the banks (' + manifest.entries.length + ' entries).\n');
    process.exit(0);
  }
} else {
  // The builders below write bare output into test_prep/ and the polish steps after them put
  // the reviewed detail back. If anything between throws, put every changed file back from its
  // mirror copy instead of leaving half-built banks on disk (see test_prep_rebuild_rollback.cjs).
  const rebuildRollback = require('./test_prep_rebuild_rollback.cjs');
  const rebuildSnapshot = rebuildRollback.snapshotBankFiles([
    { label: 'test_prep', dir: path.dirname(manifestPath) },
    { label: 'desktop/web-app/public/test_prep', dir: path.dirname(deployManifestPath) },
  ]);
  process.on('exit', () => {
    if (rebuildFinished) return;
    try {
      process.stderr.write(rebuildRollback.describeRestore(rebuildRollback.restoreAfterFailedRebuild(rebuildSnapshot)) + '\n');
    } catch (restoreError) {
      process.stderr.write('[test-prep rebuild] stopped before finishing AND the automatic restore failed: ' + restoreError.message + '\n');
    }
  });
  if (!fs.existsSync(epppPartOnePackBuildPath) || !fs.existsSync(epppNativeQaScriptPath)) fail('EPPP Part 1 pack/QA builder is missing.');
  if (!fs.existsSync(apBiologyBuildPath) || !fs.existsSync(apBiologyQaScriptPath)) fail('AP Biology foundation pilot builder/QA generator is missing.');
  if (!fs.existsSync(apChemistryBuildPath) || !fs.existsSync(apChemistryQaScriptPath)) fail('AP Chemistry foundation pilot builder/QA generator is missing.');
  if (!fs.existsSync(apPhysics1BuildPath) || !fs.existsSync(apPhysics1QaScriptPath)) fail('AP Physics 1 foundation pilot builder/QA generator is missing.');
  if (!fs.existsSync(apCalculusAbBuildPath) || !fs.existsSync(apCalculusAbQaScriptPath)) fail('AP Calculus AB foundation pilot builder/QA generator is missing.');
  if (!fs.existsSync(apUsHistoryBuildPath) || !fs.existsSync(apUsHistoryQaScriptPath)) fail('AP U.S. History foundation pilot builder/QA generator is missing.');
  if (!fs.existsSync(apUsGovernmentBuildPath) || !fs.existsSync(apUsGovernmentQaScriptPath)) fail('AP U.S. Government foundation pilot builder/QA generator is missing.');
  if (!fs.existsSync(apStatisticsBuildPath) || !fs.existsSync(apStatisticsQaScriptPath)) fail('AP Statistics foundation pilot builder/QA generator is missing.');
  if (!fs.existsSync(apEnvironmentalScienceBuildPath) || !fs.existsSync(apEnvironmentalScienceQaScriptPath)) fail('AP Environmental Science foundation pilot builder/QA generator is missing.');
  if (!fs.existsSync(apHumanGeographyBuildPath) || !fs.existsSync(apHumanGeographyQaScriptPath)) fail('AP Human Geography foundation pilot builder/QA generator is missing.');
  if (!fs.existsSync(apWorldHistoryBuildPath) || !fs.existsSync(apWorldHistoryQaScriptPath)) fail('AP World History: Modern foundation pilot builder/QA generator is missing.');
  if (!fs.existsSync(apMacroeconomicsBuildPath) || !fs.existsSync(apMacroeconomicsQaScriptPath)) fail('AP Macroeconomics foundation pilot builder/QA generator is missing.');
  if (!fs.existsSync(apMicroeconomicsBuildPath) || !fs.existsSync(apMicroeconomicsQaScriptPath)) fail('AP Microeconomics foundation pilot builder/QA generator is missing.');
  if (!fs.existsSync(apEnglishLanguageBuildPath) || !fs.existsSync(apEnglishLanguageQaScriptPath)) fail('AP English Language foundation pilot builder/QA generator is missing.');
  if (!fs.existsSync(apComputerSciencePrinciplesBuildPath) || !fs.existsSync(apComputerSciencePrinciplesQaScriptPath)) fail('AP Computer Science Principles foundation pilot builder/QA generator is missing.');
  if (!fs.existsSync(apComputerScienceABuildPath) || !fs.existsSync(apComputerScienceAQaScriptPath)) fail('AP Computer Science A foundation pilot builder/QA generator is missing.');
  if (!fs.existsSync(apEnglishLiteratureBuildPath) || !fs.existsSync(apEnglishLiteratureQaScriptPath)) fail('AP English Literature foundation pilot builder/QA generator is missing.');
  if (!fs.existsSync(apPrecalculusBuildPath) || !fs.existsSync(apPrecalculusQaScriptPath)) fail('AP Precalculus foundation pilot builder/QA generator is missing.');
  if (!fs.existsSync(apCalculusBcBuildPath) || !fs.existsSync(apCalculusBcQaScriptPath)) fail('AP Calculus BC foundation pilot builder/QA generator is missing.');
  if (!fs.existsSync(apEuropeanHistoryBuildPath) || !fs.existsSync(apEuropeanHistoryQaScriptPath)) fail('AP European History foundation pilot builder/QA generator is missing.');
  if (!fs.existsSync(apPhysics2BuildPath) || !fs.existsSync(apPhysics2QaScriptPath)) fail('AP Physics 2 foundation pilot builder/QA generator is missing.');
  if (!fs.existsSync(apPhysicsCMechanicsBuildPath) || !fs.existsSync(apPhysicsCMechanicsQaScriptPath)) fail('AP Physics C: Mechanics foundation pilot builder/QA generator is missing.');
  if (!fs.existsSync(apArtHistoryBuildPath) || !fs.existsSync(apArtHistoryQaScriptPath)) fail('AP Art History foundation pilot builder/QA generator is missing.');
  if (!fs.existsSync(apPhysicsCEmBuildPath) || !fs.existsSync(apPhysicsCEmQaScriptPath)) fail('AP Physics C: E&M foundation pilot builder/QA generator is missing.');
  if (!fs.existsSync(apComparativeGovernmentBuildPath) || !fs.existsSync(apComparativeGovernmentQaScriptPath)) fail('AP Comparative Government foundation pilot builder/QA generator is missing.');
  if (!fs.existsSync(apAfricanAmericanStudiesBuildPath) || !fs.existsSync(apAfricanAmericanStudiesQaScriptPath)) fail('AP African American Studies foundation pilot builder/QA generator is missing.');
  if (!fs.existsSync(apMusicTheoryBuildPath) || !fs.existsSync(apMusicTheoryQaScriptPath)) fail('AP Music Theory foundation pilot builder/QA generator is missing.');
  if (!fs.existsSync(apSeminarBuildPath) || !fs.existsSync(apSeminarQaScriptPath)) fail('AP Seminar foundation pilot builder/QA generator is missing.');
  if (!fs.existsSync(apSpanishLanguageBuildPath) || !fs.existsSync(apSpanishLanguageQaScriptPath)) fail('AP Spanish Language foundation pilot builder/QA generator is missing.');
  if (!fs.existsSync(apFrenchLanguageBuildPath) || !fs.existsSync(apFrenchLanguageQaScriptPath)) fail('AP French Language foundation pilot builder/QA generator is missing.');
  if (!fs.existsSync(apResearchBuildPath) || !fs.existsSync(apResearchQaScriptPath)) fail('AP Research foundation pilot builder/QA generator is missing.');
  if (!fs.existsSync(apSpanishLiteratureBuildPath) || !fs.existsSync(apSpanishLiteratureQaScriptPath)) fail('AP Spanish Literature foundation pilot builder/QA generator is missing.');
  if (!fs.existsSync(apGermanLanguageBuildPath) || !fs.existsSync(apGermanLanguageQaScriptPath)) fail('AP German Language foundation pilot builder/QA generator is missing.');
  if (!fs.existsSync(apLatinBuildPath) || !fs.existsSync(apLatinQaScriptPath)) fail('AP Latin foundation pilot builder/QA generator is missing.');
  if (!fs.existsSync(apItalianLanguageBuildPath) || !fs.existsSync(apItalianLanguageQaScriptPath)) fail('AP Italian Language foundation pilot builder/QA generator is missing.');
  if (!fs.existsSync(apChineseLanguageBuildPath) || !fs.existsSync(apChineseLanguageQaScriptPath)) fail('AP Chinese Language foundation pilot builder/QA generator is missing.');
  if (!fs.existsSync(apJapaneseLanguageBuildPath) || !fs.existsSync(apJapaneseLanguageQaScriptPath)) fail('AP Japanese Language foundation pilot builder/QA generator is missing.');
  if (!fs.existsSync(ap2dArtAndDesignBuildPath) || !fs.existsSync(ap2dArtAndDesignQaScriptPath)) fail('AP 2-D Art and Design foundation pilot builder/QA generator is missing.');
  if (!fs.existsSync(ap3dArtAndDesignBuildPath) || !fs.existsSync(ap3dArtAndDesignQaScriptPath)) fail('AP 3-D Art and Design foundation pilot builder/QA generator is missing.');
  if (!fs.existsSync(apDrawingBuildPath) || !fs.existsSync(apDrawingQaScriptPath)) fail('AP Drawing foundation pilot builder/QA generator is missing.');
  if (!fs.existsSync(digitalSatBuildPath) || !fs.existsSync(digitalSatQaScriptPath)) fail('Digital SAT foundation pilot builder/QA generator is missing.');
  if (!fs.existsSync(actBuildPath) || !fs.existsSync(actQaScriptPath)) fail('ACT Enhanced foundation pilot builder/QA generator is missing.');
  if (!fs.existsSync(psatNmsqtBuildPath) || !fs.existsSync(psatNmsqtQaScriptPath)) fail('PSAT/NMSQT foundation pilot builder/QA generator is missing.');
  if (!fs.existsSync(mcatBuildPath) || !fs.existsSync(mcatQaScriptPath)) fail('MCAT foundation pilot builder/QA generator is missing.');
  if (!fs.existsSync(lsatBuildPath) || !fs.existsSync(lsatQaScriptPath)) fail('LSAT foundation pilot builder/QA generator is missing.');
  if (!fs.existsSync(greGeneralBuildPath) || !fs.existsSync(greGeneralQaScriptPath)) fail('GRE General foundation pilot builder/QA generator is missing.');
  if (!fs.existsSync(gmatFocusBuildPath) || !fs.existsSync(gmatFocusQaScriptPath)) fail('GMAT Focus foundation pilot builder/QA generator is missing.');
  if (!fs.existsSync(datBuildPath) || !fs.existsSync(datQaScriptPath)) fail('DAT foundation pilot builder/QA generator is missing.');
  if (!fs.existsSync(comptiaSecurityPlusBuildPath) || !fs.existsSync(comptiaSecurityPlusQaScriptPath)) fail('CompTIA Security+ foundation pilot builder/QA generator is missing.');
  if (!fs.existsSync(comptiaAPlusBuildPath) || !fs.existsSync(comptiaAPlusQaScriptPath)) fail('CompTIA A+ foundation pilot builder/QA generator is missing.');
  if (!fs.existsSync(awsCloudPractitionerBuildPath) || !fs.existsSync(awsCloudPractitionerQaScriptPath)) fail('AWS Cloud Practitioner foundation pilot builder/QA generator is missing.');
  if (!fs.existsSync(comptiaNetworkPlusBuildPath) || !fs.existsSync(comptiaNetworkPlusQaScriptPath)) fail('CompTIA Network+ foundation pilot builder/QA generator is missing.');
  if (!fs.existsSync(pmiProjectManagementBuildPath) || !fs.existsSync(pmiProjectManagementQaScriptPath)) fail('PMI Project Management foundation pilot builder/QA generator is missing.');
  if (!fs.existsSync(azureFundamentalsBuildPath) || !fs.existsSync(azureFundamentalsQaScriptPath)) fail('Microsoft Azure Fundamentals foundation pilot builder/QA generator is missing.');
  if (!fs.existsSync(nclexRnBuildPath) || !fs.existsSync(nclexRnQaScriptPath)) fail('NCLEX-RN NGN foundation pilot builder/QA generator is missing.');
  if (!fs.existsSync(teas7BuildPath) || !fs.existsSync(teas7QaScriptPath)) fail('ATI TEAS 7 foundation pilot builder/QA generator is missing.');
  if (!fs.existsSync(nremtEmtBuildPath) || !fs.existsSync(nremtEmtQaScriptPath)) fail('NREMT EMT-Basic foundation pilot builder/QA generator is missing.');
  if (!fs.existsSync(nclexPnBuildPath) || !fs.existsSync(nclexPnQaScriptPath)) fail('NCLEX-PN NGN foundation pilot builder/QA generator is missing.');
  if (!fs.existsSync(ptcbPtceBuildPath) || !fs.existsSync(ptcbPtceQaScriptPath)) fail('PTCB PTCE foundation pilot builder/QA generator is missing.');
  if (!fs.existsSync(nhaCcmaBuildPath) || !fs.existsSync(nhaCcmaQaScriptPath)) fail('NHA CCMA foundation pilot builder/QA generator is missing.');
  if (!fs.existsSync(ciscoCcnaBuildPath) || !fs.existsSync(ciscoCcnaQaScriptPath)) fail('Cisco CCNA foundation pilot builder/QA generator is missing.');
  if (!fs.existsSync(finraSieBuildPath) || !fs.existsSync(finraSieQaScriptPath)) fail('FINRA SIE foundation pilot builder/QA generator is missing.');
  if (!fs.existsSync(osha30SafetyBuildPath) || !fs.existsSync(osha30SafetyQaScriptPath)) fail('OSHA 30 Safety foundation pilot builder/QA generator is missing.');
  execFileSync(process.execPath, [epppPartOnePackBuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [epppNativeQaScriptPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [apBiologyBuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [apChemistryBuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [apPhysics1BuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [apCalculusAbBuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [apUsHistoryBuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [apUsGovernmentBuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [apStatisticsBuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [apEnvironmentalScienceBuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [apHumanGeographyBuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [apWorldHistoryBuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [apMacroeconomicsBuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [apMicroeconomicsBuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [apEnglishLanguageBuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [apComputerSciencePrinciplesBuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [apComputerScienceABuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [apEnglishLiteratureBuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [apPrecalculusBuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [apCalculusBcBuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [apEuropeanHistoryBuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [apPhysics2BuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [apPhysicsCMechanicsBuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [apArtHistoryBuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [apPhysicsCEmBuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [apComparativeGovernmentBuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [apAfricanAmericanStudiesBuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [apMusicTheoryBuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [apSeminarBuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [apSpanishLanguageBuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [apFrenchLanguageBuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [apResearchBuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [apSpanishLiteratureBuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [apGermanLanguageBuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [apLatinBuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [apItalianLanguageBuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [apChineseLanguageBuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [apJapaneseLanguageBuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [ap2dArtAndDesignBuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [ap3dArtAndDesignBuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [apDrawingBuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [digitalSatBuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [actBuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [psatNmsqtBuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [mcatBuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [lsatBuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [greGeneralBuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [gmatFocusBuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [datBuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [comptiaSecurityPlusBuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [comptiaAPlusBuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [awsCloudPractitionerBuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [comptiaNetworkPlusBuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [pmiProjectManagementBuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [azureFundamentalsBuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [nclexRnBuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [teas7BuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [nremtEmtBuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [nclexPnBuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [ptcbPtceBuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [nhaCcmaBuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [ciscoCcnaBuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [finraSieBuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [osha30SafetyBuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [gedCompleteBuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [hisetCompleteBuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [casasNrsEflBuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [uscisCitizenshipBuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [maineCnaMedicalBuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [maineDriverCdlBBuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [accuplacerCollegeTransitionsBuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [paeAppliedTestPrepBuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [asvabBuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [clepFoundationsBuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [awsSaaC03BuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [gcpCdlBuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [shrmCpBuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [hesiA2BuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [nhaCptBuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [aapcCpcBuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [comptiaCysaPlusBuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [cpaCoreBuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [realEstateSalespersonBuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [comptiaDataPlusBuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [cdlGeneralBuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [servsafeManagerBuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [comptiaLinuxPlusBuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [epa608HvacBuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [isc2CisspBuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [irsEaSeeBuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [comptiaCloudPlusBuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [cnaNursingAssistantBuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [necJourneymanElectricianBuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [finraSeries7BuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [nremtParamedicBuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [comptiaPentestPlusBuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [stateInsuranceProducerBuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [nhaCetEkgBuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [comptiaProjectPlusBuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [nasmCptBuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [awsDvaC02BuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [aseAutomotiveMasterBuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [nmlsSafeMloBuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [azureAz104BuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [nhaCbcsBuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [faaPart107UasBuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [cncfCkaKubernetesBuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [bacbRbtBuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [hashicorpTerraformBuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [asqSixSigmaGreenBeltBuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [danbDentalAssistantBuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [gcpAceCloudEngineerBuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [isacaCismBuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [ascpMltMlsBuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [cfaLevel1BuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [isc2CcspBuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [ardmsSpiUltrasoundBuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [nceesFeEngineeringBuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [isacaCisaBuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [arrtRadiographyBuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [nasaaSeries65BuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [awsSoaC02BuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [nhaCmaaBuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [cfpFinancialPlannerBuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [comptiaServerPlusBuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [nbrcRrtRespiratoryBuildPath], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [path.join(root, 'dev-tools', 'apply_option2_item_quality_polish.cjs')], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [path.join(root, 'dev-tools', 'apply_learning_library_check_remediation.cjs'), '--write'], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [path.join(root, 'dev-tools', 'apply_learning_library_study_tools_polish.cjs'), '--write'], { cwd: root, stdio: 'inherit' });
  // 2026-12-15: the reviewed AP Statistics, Calculus AB and U.S. Government banks are the expanded
  // ones; expand them from the builders' base items after the polish, as they were made.
  execFileSync(process.execPath, [path.join(root, 'dev-tools', 'expand_ap_statistics_foundation.cjs')], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [path.join(root, 'dev-tools', 'expand_ap_calculus_ab_foundation.cjs')], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [path.join(root, 'dev-tools', 'expand_ap_us_government_foundation.cjs')], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [path.join(root, 'dev-tools', 'apply_learning_library_format_normalization.cjs'), '--write'], { cwd: root, stdio: 'inherit' });
  execFileSync(process.execPath, [path.join(root, 'dev-tools', 'stamp_learning_library_identity.cjs')], { cwd: root, stdio: 'inherit' });
  manifest = buildManifest({ allowMissingNativeQa: true });
  if (manifest.entries.some((entry) => entry.id === 'ap-psychology-pilot')) {
    if (!fs.existsSync(apPsychologyQaScriptPath)) fail('AP Psychology QA generator is missing.');
    execFileSync(process.execPath, [apPsychologyQaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  if (manifest.entries.some((entry) => entry.id === 'ap-biology-foundation-pilot')) {
    if (!fs.existsSync(apBiologyQaScriptPath)) fail('AP Biology foundation pilot QA generator is missing.');
    execFileSync(process.execPath, [apBiologyQaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  if (manifest.entries.some((entry) => entry.id === 'ap-chemistry-foundation-pilot')) {
    if (!fs.existsSync(apChemistryQaScriptPath)) fail('AP Chemistry foundation pilot QA generator is missing.');
    execFileSync(process.execPath, [apChemistryQaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  if (manifest.entries.some((entry) => entry.id === 'ap-physics-1-foundation-pilot')) {
    if (!fs.existsSync(apPhysics1QaScriptPath)) fail('AP Physics 1 foundation pilot QA generator is missing.');
    execFileSync(process.execPath, [apPhysics1QaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  if (manifest.entries.some((entry) => entry.id === 'ap-calculus-ab-foundation-pilot')) {
    if (!fs.existsSync(apCalculusAbQaScriptPath)) fail('AP Calculus AB foundation pilot QA generator is missing.');
    execFileSync(process.execPath, [apCalculusAbQaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  if (manifest.entries.some((entry) => entry.id === 'ap-us-history-foundation-pilot')) {
    if (!fs.existsSync(apUsHistoryQaScriptPath)) fail('AP U.S. History foundation pilot QA generator is missing.');
    execFileSync(process.execPath, [apUsHistoryQaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  if (manifest.entries.some((entry) => entry.id === 'ap-us-government-foundation-pilot')) {
    if (!fs.existsSync(apUsGovernmentQaScriptPath)) fail('AP U.S. Government foundation pilot QA generator is missing.');
    execFileSync(process.execPath, [apUsGovernmentQaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  if (manifest.entries.some((entry) => entry.id === 'ap-statistics-foundation-pilot')) {
    if (!fs.existsSync(apStatisticsQaScriptPath)) fail('AP Statistics QA generator is missing.');
    execFileSync(process.execPath, [apStatisticsQaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  if (manifest.entries.some((entry) => entry.id === 'ap-environmental-science-foundation-pilot')) {
    if (!fs.existsSync(apEnvironmentalScienceQaScriptPath)) fail('AP Environmental Science QA generator is missing.');
    execFileSync(process.execPath, [apEnvironmentalScienceQaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  if (manifest.entries.some((entry) => entry.id === 'ap-human-geography-foundation-pilot')) {
    if (!fs.existsSync(apHumanGeographyQaScriptPath)) fail('AP Human Geography QA generator is missing.');
    execFileSync(process.execPath, [apHumanGeographyQaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  if (manifest.entries.some((entry) => entry.id === 'ap-world-history-modern-foundation-pilot')) {
    if (!fs.existsSync(apWorldHistoryQaScriptPath)) fail('AP World History: Modern QA generator is missing.');
    execFileSync(process.execPath, [apWorldHistoryQaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  if (manifest.entries.some((entry) => entry.id === 'ap-macroeconomics-foundation-pilot')) {
    if (!fs.existsSync(apMacroeconomicsQaScriptPath)) fail('AP Macroeconomics QA generator is missing.');
    execFileSync(process.execPath, [apMacroeconomicsQaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  if (manifest.entries.some((entry) => entry.id === 'ap-microeconomics-foundation-pilot')) {
    if (!fs.existsSync(apMicroeconomicsQaScriptPath)) fail('AP Microeconomics QA generator is missing.');
    execFileSync(process.execPath, [apMicroeconomicsQaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  if (manifest.entries.some((entry) => entry.id === 'ap-english-language-foundation-pilot')) {
    if (!fs.existsSync(apEnglishLanguageQaScriptPath)) fail('AP English Language QA generator is missing.');
    execFileSync(process.execPath, [apEnglishLanguageQaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  if (manifest.entries.some((entry) => entry.id === 'ap-computer-science-principles-foundation-pilot')) {
    if (!fs.existsSync(apComputerSciencePrinciplesQaScriptPath)) fail('AP Computer Science Principles QA generator is missing.');
    execFileSync(process.execPath, [apComputerSciencePrinciplesQaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  if (manifest.entries.some((entry) => entry.id === 'ap-computer-science-a-foundation-pilot')) {
    if (!fs.existsSync(apComputerScienceAQaScriptPath)) fail('AP Computer Science A QA generator is missing.');
    execFileSync(process.execPath, [apComputerScienceAQaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  if (manifest.entries.some((entry) => entry.id === 'ap-english-literature-foundation-pilot')) {
    if (!fs.existsSync(apEnglishLiteratureQaScriptPath)) fail('AP English Literature QA generator is missing.');
    execFileSync(process.execPath, [apEnglishLiteratureQaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  if (manifest.entries.some((entry) => entry.id === 'ap-precalculus-foundation-pilot')) {
    if (!fs.existsSync(apPrecalculusQaScriptPath)) fail('AP Precalculus QA generator is missing.');
    execFileSync(process.execPath, [apPrecalculusQaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  if (manifest.entries.some((entry) => entry.id === 'ap-calculus-bc-foundation-pilot')) {
    if (!fs.existsSync(apCalculusBcQaScriptPath)) fail('AP Calculus BC QA generator is missing.');
    execFileSync(process.execPath, [apCalculusBcQaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  if (manifest.entries.some((entry) => entry.id === 'ap-european-history-foundation-pilot')) {
    if (!fs.existsSync(apEuropeanHistoryQaScriptPath)) fail('AP European History QA generator is missing.');
    execFileSync(process.execPath, [apEuropeanHistoryQaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  if (manifest.entries.some((entry) => entry.id === 'ap-physics-2-foundation-pilot')) {
    if (!fs.existsSync(apPhysics2QaScriptPath)) fail('AP Physics 2 QA generator is missing.');
    execFileSync(process.execPath, [apPhysics2QaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  if (manifest.entries.some((entry) => entry.id === 'ap-physics-c-mechanics-foundation-pilot')) {
    if (!fs.existsSync(apPhysicsCMechanicsQaScriptPath)) fail('AP Physics C: Mechanics QA generator is missing.');
    execFileSync(process.execPath, [apPhysicsCMechanicsQaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  if (manifest.entries.some((entry) => entry.id === 'ap-art-history-foundation-pilot')) {
    if (!fs.existsSync(apArtHistoryQaScriptPath)) fail('AP Art History QA generator is missing.');
    execFileSync(process.execPath, [apArtHistoryQaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  if (manifest.entries.some((entry) => entry.id === 'ap-physics-c-em-foundation-pilot')) {
    if (!fs.existsSync(apPhysicsCEmQaScriptPath)) fail('AP Physics C: E&M QA generator is missing.');
    execFileSync(process.execPath, [apPhysicsCEmQaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  if (manifest.entries.some((entry) => entry.id === 'ap-comparative-government-foundation-pilot')) {
    if (!fs.existsSync(apComparativeGovernmentQaScriptPath)) fail('AP Comparative Government QA generator is missing.');
    execFileSync(process.execPath, [apComparativeGovernmentQaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  if (manifest.entries.some((entry) => entry.id === 'ap-african-american-studies-foundation-pilot')) {
    if (!fs.existsSync(apAfricanAmericanStudiesQaScriptPath)) fail('AP African American Studies QA generator is missing.');
    execFileSync(process.execPath, [apAfricanAmericanStudiesQaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  if (manifest.entries.some((entry) => entry.id === 'ap-music-theory-foundation-pilot')) {
    if (!fs.existsSync(apMusicTheoryQaScriptPath)) fail('AP Music Theory QA generator is missing.');
    execFileSync(process.execPath, [apMusicTheoryQaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  if (manifest.entries.some((entry) => entry.id === 'ap-seminar-foundation-pilot')) {
    if (!fs.existsSync(apSeminarQaScriptPath)) fail('AP Seminar QA generator is missing.');
    execFileSync(process.execPath, [apSeminarQaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  if (manifest.entries.some((entry) => entry.id === 'ap-spanish-language-foundation-pilot')) {
    if (!fs.existsSync(apSpanishLanguageQaScriptPath)) fail('AP Spanish Language QA generator is missing.');
    execFileSync(process.execPath, [apSpanishLanguageQaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  if (manifest.entries.some((entry) => entry.id === 'ap-french-language-foundation-pilot')) {
    if (!fs.existsSync(apFrenchLanguageQaScriptPath)) fail('AP French Language QA generator is missing.');
    execFileSync(process.execPath, [apFrenchLanguageQaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  if (manifest.entries.some((entry) => entry.id === 'ap-research-foundation-pilot')) {
    if (!fs.existsSync(apResearchQaScriptPath)) fail('AP Research QA generator is missing.');
    execFileSync(process.execPath, [apResearchQaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  if (manifest.entries.some((entry) => entry.id === 'ap-spanish-literature-foundation-pilot')) {
    if (!fs.existsSync(apSpanishLiteratureQaScriptPath)) fail('AP Spanish Literature QA generator is missing.');
    execFileSync(process.execPath, [apSpanishLiteratureQaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  if (manifest.entries.some((entry) => entry.id === 'ap-german-language-foundation-pilot')) {
    if (!fs.existsSync(apGermanLanguageQaScriptPath)) fail('AP German Language QA generator is missing.');
    execFileSync(process.execPath, [apGermanLanguageQaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  if (manifest.entries.some((entry) => entry.id === 'ap-latin-foundation-pilot')) {
    if (!fs.existsSync(apLatinQaScriptPath)) fail('AP Latin QA generator is missing.');
    execFileSync(process.execPath, [apLatinQaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  if (manifest.entries.some((entry) => entry.id === 'ap-italian-language-foundation-pilot')) {
    if (!fs.existsSync(apItalianLanguageQaScriptPath)) fail('AP Italian Language QA generator is missing.');
    execFileSync(process.execPath, [apItalianLanguageQaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  if (manifest.entries.some((entry) => entry.id === 'ap-chinese-language-foundation-pilot')) {
    if (!fs.existsSync(apChineseLanguageQaScriptPath)) fail('AP Chinese Language QA generator is missing.');
    execFileSync(process.execPath, [apChineseLanguageQaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  if (manifest.entries.some((entry) => entry.id === 'ap-japanese-language-foundation-pilot')) {
    if (!fs.existsSync(apJapaneseLanguageQaScriptPath)) fail('AP Japanese Language QA generator is missing.');
    execFileSync(process.execPath, [apJapaneseLanguageQaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  if (manifest.entries.some((entry) => entry.id === 'ap-2d-art-and-design-foundation-pilot')) {
    if (!fs.existsSync(ap2dArtAndDesignQaScriptPath)) fail('AP 2-D Art and Design QA generator is missing.');
    execFileSync(process.execPath, [ap2dArtAndDesignQaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  if (manifest.entries.some((entry) => entry.id === 'ap-3d-art-and-design-foundation-pilot')) {
    if (!fs.existsSync(ap3dArtAndDesignQaScriptPath)) fail('AP 3-D Art and Design QA generator is missing.');
    execFileSync(process.execPath, [ap3dArtAndDesignQaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  if (manifest.entries.some((entry) => entry.id === 'ap-drawing-foundation-pilot')) {
    if (!fs.existsSync(apDrawingQaScriptPath)) fail('AP Drawing QA generator is missing.');
    execFileSync(process.execPath, [apDrawingQaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  if (manifest.entries.some((entry) => entry.id === 'digital-sat-foundation-pilot')) {
    if (!fs.existsSync(digitalSatQaScriptPath)) fail('Digital SAT QA generator is missing.');
    execFileSync(process.execPath, [digitalSatQaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  if (manifest.entries.some((entry) => entry.id === 'act-foundation-pilot')) {
    if (!fs.existsSync(actQaScriptPath)) fail('ACT Enhanced QA generator is missing.');
    execFileSync(process.execPath, [actQaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  if (manifest.entries.some((entry) => entry.id === 'psat-nmsqt-foundation-pilot')) {
    if (!fs.existsSync(psatNmsqtQaScriptPath)) fail('PSAT/NMSQT QA generator is missing.');
    execFileSync(process.execPath, [psatNmsqtQaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  if (manifest.entries.some((entry) => entry.id === 'mcat-foundation-pilot')) {
    if (!fs.existsSync(mcatQaScriptPath)) fail('MCAT QA generator is missing.');
    execFileSync(process.execPath, [mcatQaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  if (manifest.entries.some((entry) => entry.id === 'lsat-foundation-pilot')) {
    if (!fs.existsSync(lsatQaScriptPath)) fail('LSAT QA generator is missing.');
    execFileSync(process.execPath, [lsatQaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  if (manifest.entries.some((entry) => entry.id === 'gre-general-foundation-pilot')) {
    if (!fs.existsSync(greGeneralQaScriptPath)) fail('GRE General QA generator is missing.');
    execFileSync(process.execPath, [greGeneralQaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  if (manifest.entries.some((entry) => entry.id === 'gmat-focus-foundation-pilot')) {
    if (!fs.existsSync(gmatFocusQaScriptPath)) fail('GMAT Focus QA generator is missing.');
    execFileSync(process.execPath, [gmatFocusQaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  if (manifest.entries.some((entry) => entry.id === 'dat-foundation-pilot')) {
    if (!fs.existsSync(datQaScriptPath)) fail('DAT QA generator is missing.');
    execFileSync(process.execPath, [datQaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  if (manifest.entries.some((entry) => entry.id === 'comptia-security-plus-foundation-pilot')) {
    if (!fs.existsSync(comptiaSecurityPlusQaScriptPath)) fail('CompTIA Security+ QA generator is missing.');
    execFileSync(process.execPath, [comptiaSecurityPlusQaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  if (manifest.entries.some((entry) => entry.id === 'comptia-a-plus-foundation-pilot')) {
    if (!fs.existsSync(comptiaAPlusQaScriptPath)) fail('CompTIA A+ QA generator is missing.');
    execFileSync(process.execPath, [comptiaAPlusQaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  if (manifest.entries.some((entry) => entry.id === 'aws-cloud-practitioner-foundation-pilot')) {
    if (!fs.existsSync(awsCloudPractitionerQaScriptPath)) fail('AWS Cloud Practitioner QA generator is missing.');
    execFileSync(process.execPath, [awsCloudPractitionerQaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  if (manifest.entries.some((entry) => entry.id === 'comptia-network-plus-foundation-pilot')) {
    if (!fs.existsSync(comptiaNetworkPlusQaScriptPath)) fail('CompTIA Network+ QA generator is missing.');
    execFileSync(process.execPath, [comptiaNetworkPlusQaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  if (manifest.entries.some((entry) => entry.id === 'pmi-project-management-foundation-pilot')) {
    if (!fs.existsSync(pmiProjectManagementQaScriptPath)) fail('PMI Project Management QA generator is missing.');
    execFileSync(process.execPath, [pmiProjectManagementQaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  if (manifest.entries.some((entry) => entry.id === 'azure-fundamentals-foundation-pilot')) {
    if (!fs.existsSync(azureFundamentalsQaScriptPath)) fail('Microsoft Azure Fundamentals QA generator is missing.');
    execFileSync(process.execPath, [azureFundamentalsQaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  if (manifest.entries.some((entry) => entry.id === 'nclex-rn-foundation-pilot')) {
    if (!fs.existsSync(nclexRnQaScriptPath)) fail('NCLEX-RN NGN QA generator is missing.');
    execFileSync(process.execPath, [nclexRnQaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  if (manifest.entries.some((entry) => entry.id === 'teas-7-foundation-pilot')) {
    if (!fs.existsSync(teas7QaScriptPath)) fail('ATI TEAS 7 QA generator is missing.');
    execFileSync(process.execPath, [teas7QaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  if (manifest.entries.some((entry) => entry.id === 'nremt-emt-foundation-pilot')) {
    if (!fs.existsSync(nremtEmtQaScriptPath)) fail('NREMT EMT-Basic QA generator is missing.');
    execFileSync(process.execPath, [nremtEmtQaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  if (manifest.entries.some((entry) => entry.id === 'nclex-pn-foundation-pilot')) {
    if (!fs.existsSync(nclexPnQaScriptPath)) fail('NCLEX-PN NGN QA generator is missing.');
    execFileSync(process.execPath, [nclexPnQaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  if (manifest.entries.some((entry) => entry.id === 'ptcb-ptce-foundation-pilot')) {
    if (!fs.existsSync(ptcbPtceQaScriptPath)) fail('PTCB PTCE QA generator is missing.');
    execFileSync(process.execPath, [ptcbPtceQaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  if (manifest.entries.some((entry) => entry.id === 'nha-ccma-foundation-pilot')) {
    if (!fs.existsSync(nhaCcmaQaScriptPath)) fail('NHA CCMA QA generator is missing.');
    execFileSync(process.execPath, [nhaCcmaQaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  if (manifest.entries.some((entry) => entry.id === 'cisco-ccna-foundation-pilot')) {
    if (!fs.existsSync(ciscoCcnaQaScriptPath)) fail('Cisco CCNA QA generator is missing.');
    execFileSync(process.execPath, [ciscoCcnaQaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  if (manifest.entries.some((entry) => entry.id === 'finra-sie-foundation-pilot')) {
    if (!fs.existsSync(finraSieQaScriptPath)) fail('FINRA SIE QA generator is missing.');
    execFileSync(process.execPath, [finraSieQaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  if (manifest.entries.some((entry) => entry.id === 'osha-30-safety-foundation-pilot')) {
    if (!fs.existsSync(osha30SafetyQaScriptPath)) fail('OSHA 30 Safety QA generator is missing.');
    execFileSync(process.execPath, [osha30SafetyQaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  if (manifest.entries.some((entry) => entry.id === 'ged-complete-foundation-pilot')) {
    if (!fs.existsSync(gedCompleteQaScriptPath)) fail('GED Complete QA generator is missing.');
    execFileSync(process.execPath, [gedCompleteQaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  if (manifest.entries.some((entry) => entry.id === 'hiset-complete-foundation-pilot')) {
    if (!fs.existsSync(hisetCompleteQaScriptPath)) fail('Maine HiSET Complete QA generator is missing.');
    execFileSync(process.execPath, [hisetCompleteQaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  if (manifest.entries.some((entry) => entry.id === 'casas-nrs-efl-foundation-pilot')) {
    if (!fs.existsSync(casasNrsEflQaScriptPath)) fail('CASAS NRS EFL 1-6 QA generator is missing.');
    execFileSync(process.execPath, [casasNrsEflQaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  if (manifest.entries.some((entry) => entry.id === 'uscis-citizenship-foundation-pilot')) {
    if (!fs.existsSync(uscisCitizenshipQaScriptPath)) fail('USCIS Citizenship QA generator is missing.');
    execFileSync(process.execPath, [uscisCitizenshipQaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  if (manifest.entries.some((entry) => entry.id === 'maine-cna-medical-foundation-pilot')) {
    if (!fs.existsSync(maineCnaMedicalQaScriptPath)) fail('Maine CNA Medical QA generator is missing.');
    execFileSync(process.execPath, [maineCnaMedicalQaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  if (manifest.entries.some((entry) => entry.id === 'maine-driver-cdl-b-foundation-pilot')) {
    if (!fs.existsSync(maineDriverCdlBQaScriptPath)) fail('Maine Driver & CDL Class B QA generator is missing.');
    execFileSync(process.execPath, [maineDriverCdlBQaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  if (manifest.entries.some((entry) => entry.id === 'accuplacer-college-transitions-foundation-pilot')) {
    if (!fs.existsSync(accuplacerCollegeTransitionsQaScriptPath)) fail('ACCUPLACER College Transitions QA generator is missing.');
    execFileSync(process.execPath, [accuplacerCollegeTransitionsQaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  if (manifest.entries.some((entry) => entry.id === 'asvab-foundation-pilot')) {
    if (!fs.existsSync(asvabQaScriptPath)) fail('ASVAB QA generator is missing.');
    execFileSync(process.execPath, [asvabQaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  if (manifest.entries.some((entry) => entry.id === 'clep-foundations-foundation-pilot')) {
    if (!fs.existsSync(clepFoundationsQaScriptPath)) fail('CLEP Foundations QA generator is missing.');
    execFileSync(process.execPath, [clepFoundationsQaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  if (manifest.entries.some((entry) => entry.id === 'aws-saa-c03-foundation-pilot')) {
    if (!fs.existsSync(awsSaaC03QaScriptPath)) fail('AWS SAA-C03 QA generator is missing.');
    execFileSync(process.execPath, [awsSaaC03QaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  if (manifest.entries.some((entry) => entry.id === 'gcp-cdl-foundation-pilot')) {
    if (!fs.existsSync(gcpCdlQaScriptPath)) fail('Google Cloud Digital Leader QA generator is missing.');
    execFileSync(process.execPath, [gcpCdlQaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  if (manifest.entries.some((entry) => entry.id === 'shrm-cp-foundation-pilot')) {
    if (!fs.existsSync(shrmCpQaScriptPath)) fail('SHRM-CP QA generator is missing.');
    execFileSync(process.execPath, [shrmCpQaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  if (manifest.entries.some((entry) => entry.id === 'hesi-a2-foundation-pilot')) {
    if (!fs.existsSync(hesiA2QaScriptPath)) fail('HESI A2 QA generator is missing.');
    execFileSync(process.execPath, [hesiA2QaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  if (manifest.entries.some((entry) => entry.id === 'nha-cpt-foundation-pilot')) {
    if (!fs.existsSync(nhaCptQaScriptPath)) fail('NHA CPT QA generator is missing.');
    execFileSync(process.execPath, [nhaCptQaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  if (manifest.entries.some((entry) => entry.id === 'aapc-cpc-foundation-pilot')) {
    if (!fs.existsSync(aapcCpcQaScriptPath)) fail('AAPC CPC QA generator is missing.');
    execFileSync(process.execPath, [aapcCpcQaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  if (manifest.entries.some((entry) => entry.id === 'comptia-cysa-plus-foundation-pilot')) {
    if (!fs.existsSync(comptiaCysaPlusQaScriptPath)) fail('CompTIA CySA+ QA generator is missing.');
    execFileSync(process.execPath, [comptiaCysaPlusQaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  if (manifest.entries.some((entry) => entry.id === 'cpa-core-foundation-pilot')) {
    if (!fs.existsSync(cpaCoreQaScriptPath)) fail('CPA Core QA generator is missing.');
    execFileSync(process.execPath, [cpaCoreQaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  if (manifest.entries.some((entry) => entry.id === 'real-estate-salesperson-foundation-pilot')) {
    if (!fs.existsSync(realEstateSalespersonQaScriptPath)) fail('Real Estate Salesperson QA generator is missing.');
    execFileSync(process.execPath, [realEstateSalespersonQaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  if (manifest.entries.some((entry) => entry.id === 'comptia-data-plus-foundation-pilot')) {
    if (!fs.existsSync(comptiaDataPlusQaScriptPath)) fail('CompTIA Data+ QA generator is missing.');
    execFileSync(process.execPath, [comptiaDataPlusQaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  if (manifest.entries.some((entry) => entry.id === 'cdl-general-foundation-pilot')) {
    if (!fs.existsSync(cdlGeneralQaScriptPath)) fail('CDL General QA generator is missing.');
    execFileSync(process.execPath, [cdlGeneralQaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  if (manifest.entries.some((entry) => entry.id === 'servsafe-manager-foundation-pilot')) {
    if (!fs.existsSync(servsafeManagerQaScriptPath)) fail('ServSafe Manager QA generator is missing.');
    execFileSync(process.execPath, [servsafeManagerQaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  if (manifest.entries.some((entry) => entry.id === 'comptia-linux-plus-foundation-pilot')) {
    if (!fs.existsSync(comptiaLinuxPlusQaScriptPath)) fail('CompTIA Linux+ QA generator is missing.');
    execFileSync(process.execPath, [comptiaLinuxPlusQaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  if (manifest.entries.some((entry) => entry.id === 'epa-608-hvac-foundation-pilot')) {
    if (!fs.existsSync(epa608HvacQaScriptPath)) fail('EPA 608 HVAC QA generator is missing.');
    execFileSync(process.execPath, [epa608HvacQaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  if (manifest.entries.some((entry) => entry.id === 'isc2-cissp-foundation-pilot')) {
    if (!fs.existsSync(isc2CisspQaScriptPath)) fail('ISC2 CISSP QA generator is missing.');
    execFileSync(process.execPath, [isc2CisspQaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  if (manifest.entries.some((entry) => entry.id === 'irs-ea-see-foundation-pilot')) {
    if (!fs.existsSync(irsEaSeeQaScriptPath)) fail('IRS EA SEE QA generator is missing.');
    execFileSync(process.execPath, [irsEaSeeQaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  if (manifest.entries.some((entry) => entry.id === 'comptia-cloud-plus-foundation-pilot')) {
    if (!fs.existsSync(comptiaCloudPlusQaScriptPath)) fail('CompTIA Cloud+ QA generator is missing.');
    execFileSync(process.execPath, [comptiaCloudPlusQaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  if (manifest.entries.some((entry) => entry.id === 'cna-nursing-assistant-foundation-pilot')) {
    if (!fs.existsSync(cnaNursingAssistantQaScriptPath)) fail('CNA Nursing Assistant QA generator is missing.');
    execFileSync(process.execPath, [cnaNursingAssistantQaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  if (manifest.entries.some((entry) => entry.id === 'nec-journeyman-electrician-foundation-pilot')) {
    if (!fs.existsSync(necJourneymanElectricianQaScriptPath)) fail('NEC Journeyman Electrician QA generator is missing.');
    execFileSync(process.execPath, [necJourneymanElectricianQaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  if (manifest.entries.some((entry) => entry.id === 'finra-series-7-foundation-pilot')) {
    if (!fs.existsSync(finraSeries7QaScriptPath)) fail('FINRA Series 7 QA generator is missing.');
    execFileSync(process.execPath, [finraSeries7QaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  if (manifest.entries.some((entry) => entry.id === 'nremt-paramedic-foundation-pilot')) {
    if (!fs.existsSync(nremtParamedicQaScriptPath)) fail('NREMT Paramedic QA generator is missing.');
    execFileSync(process.execPath, [nremtParamedicQaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  if (manifest.entries.some((entry) => entry.id === 'comptia-pentest-plus-foundation-pilot')) {
    if (!fs.existsSync(comptiaPentestPlusQaScriptPath)) fail('CompTIA PenTest+ QA generator is missing.');
    execFileSync(process.execPath, [comptiaPentestPlusQaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  if (manifest.entries.some((entry) => entry.id === 'state-insurance-producer-foundation-pilot')) {
    if (!fs.existsSync(stateInsuranceProducerQaScriptPath)) fail('State Insurance Producer QA generator is missing.');
    execFileSync(process.execPath, [stateInsuranceProducerQaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  if (manifest.entries.some((entry) => entry.id === 'nha-cet-ekg-foundation-pilot')) {
    if (!fs.existsSync(nhaCetEkgQaScriptPath)) fail('NHA CET EKG QA generator is missing.');
    execFileSync(process.execPath, [nhaCetEkgQaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  if (manifest.entries.some((entry) => entry.id === 'comptia-project-plus-foundation-pilot')) {
    if (!fs.existsSync(comptiaProjectPlusQaScriptPath)) fail('CompTIA Project+ QA generator is missing.');
    execFileSync(process.execPath, [comptiaProjectPlusQaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  if (manifest.entries.some((entry) => entry.id === 'nasm-cpt-foundation-pilot')) {
    if (!fs.existsSync(nasmCptQaScriptPath)) fail('NASM CPT QA generator is missing.');
    execFileSync(process.execPath, [nasmCptQaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  if (manifest.entries.some((entry) => entry.id === 'aws-dva-c02-foundation-pilot')) {
    if (!fs.existsSync(awsDvaC02QaScriptPath)) fail('AWS DVA-C02 QA generator is missing.');
    execFileSync(process.execPath, [awsDvaC02QaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  if (manifest.entries.some((entry) => entry.id === 'ase-automotive-master-foundation-pilot')) {
    if (!fs.existsSync(aseAutomotiveMasterQaScriptPath)) fail('ASE Automotive Master QA generator is missing.');
    execFileSync(process.execPath, [aseAutomotiveMasterQaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  if (manifest.entries.some((entry) => entry.id === 'nmls-safe-mlo-foundation-pilot')) {
    if (!fs.existsSync(nmlsSafeMloQaScriptPath)) fail('NMLS SAFE MLO QA generator is missing.');
    execFileSync(process.execPath, [nmlsSafeMloQaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  if (manifest.entries.some((entry) => entry.id === 'azure-az-104-foundation-pilot')) {
    if (!fs.existsSync(azureAz104QaScriptPath)) fail('Azure AZ-104 QA generator is missing.');
    execFileSync(process.execPath, [azureAz104QaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  if (manifest.entries.some((entry) => entry.id === 'nha-cbcs-foundation-pilot')) {
    if (!fs.existsSync(nhaCbcsQaScriptPath)) fail('NHA CBCS QA generator is missing.');
    execFileSync(process.execPath, [nhaCbcsQaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  if (manifest.entries.some((entry) => entry.id === 'faa-part-107-uas-foundation-pilot')) {
    if (!fs.existsSync(faaPart107UasQaScriptPath)) fail('FAA Part 107 UAS QA generator is missing.');
    execFileSync(process.execPath, [faaPart107UasQaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  if (manifest.entries.some((entry) => entry.id === 'cncf-cka-kubernetes-foundation-pilot')) {
    if (!fs.existsSync(cncfCkaKubernetesQaScriptPath)) fail('CNCF CKA Kubernetes QA generator is missing.');
    execFileSync(process.execPath, [cncfCkaKubernetesQaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  if (manifest.entries.some((entry) => entry.id === 'bacb-rbt-foundation-pilot')) {
    if (!fs.existsSync(bacbRbtQaScriptPath)) fail('BACB RBT QA generator is missing.');
    execFileSync(process.execPath, [bacbRbtQaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  if (manifest.entries.some((entry) => entry.id === 'hashicorp-terraform-foundation-pilot')) {
    if (!fs.existsSync(hashicorpTerraformQaScriptPath)) fail('HashiCorp Terraform QA generator is missing.');
    execFileSync(process.execPath, [hashicorpTerraformQaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  if (manifest.entries.some((entry) => entry.id === 'asq-six-sigma-green-belt-foundation-pilot')) {
    if (!fs.existsSync(asqSixSigmaGreenBeltQaScriptPath)) fail('ASQ Six Sigma Green Belt QA generator is missing.');
    execFileSync(process.execPath, [asqSixSigmaGreenBeltQaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  if (manifest.entries.some((entry) => entry.id === 'danb-dental-assistant-foundation-pilot')) {
    if (!fs.existsSync(danbDentalAssistantQaScriptPath)) fail('DANB Dental Assistant QA generator is missing.');
    execFileSync(process.execPath, [danbDentalAssistantQaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  if (manifest.entries.some((entry) => entry.id === 'gcp-ace-cloud-engineer-foundation-pilot')) {
    if (!fs.existsSync(gcpAceCloudEngineerQaScriptPath)) fail('GCP ACE Cloud Engineer QA generator is missing.');
    execFileSync(process.execPath, [gcpAceCloudEngineerQaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  if (manifest.entries.some((entry) => entry.id === 'isaca-cism-foundation-pilot')) {
    if (!fs.existsSync(isacaCismQaScriptPath)) fail('ISACA CISM QA generator is missing.');
    execFileSync(process.execPath, [isacaCismQaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  if (manifest.entries.some((entry) => entry.id === 'ascp-mlt-mls-foundation-pilot')) {
    if (!fs.existsSync(ascpMltMlsQaScriptPath)) fail('ASCP MLT/MLS QA generator is missing.');
    execFileSync(process.execPath, [ascpMltMlsQaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  if (manifest.entries.some((entry) => entry.id === 'cfa-level-1-foundation-pilot')) {
    if (!fs.existsSync(cfaLevel1QaScriptPath)) fail('CFA Level I QA generator is missing.');
    execFileSync(process.execPath, [cfaLevel1QaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  if (manifest.entries.some((entry) => entry.id === 'isc2-ccsp-foundation-pilot')) {
    if (!fs.existsSync(isc2CcspQaScriptPath)) fail('ISC2 CCSP QA generator is missing.');
    execFileSync(process.execPath, [isc2CcspQaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  if (manifest.entries.some((entry) => entry.id === 'ardms-spi-ultrasound-foundation-pilot')) {
    if (!fs.existsSync(ardmsSpiUltrasoundQaScriptPath)) fail('ARDMS SPI Ultrasound QA generator is missing.');
    execFileSync(process.execPath, [ardmsSpiUltrasoundQaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  if (manifest.entries.some((entry) => entry.id === 'ncees-fe-engineering-foundation-pilot')) {
    if (!fs.existsSync(nceesFeEngineeringQaScriptPath)) fail('NCEES FE Engineering QA generator is missing.');
    execFileSync(process.execPath, [nceesFeEngineeringQaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  if (manifest.entries.some((entry) => entry.id === 'isaca-cisa-foundation-pilot')) {
    if (!fs.existsSync(isacaCisaQaScriptPath)) fail('ISACA CISA QA generator is missing.');
    execFileSync(process.execPath, [isacaCisaQaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  if (manifest.entries.some((entry) => entry.id === 'arrt-radiography-foundation-pilot')) {
    if (!fs.existsSync(arrtRadiographyQaScriptPath)) fail('ARRT Radiography QA generator is missing.');
    execFileSync(process.execPath, [arrtRadiographyQaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  if (manifest.entries.some((entry) => entry.id === 'nasaa-series-65-foundation-pilot')) {
    if (!fs.existsSync(nasaaSeries65QaScriptPath)) fail('NASAA Series 65 QA generator is missing.');
    execFileSync(process.execPath, [nasaaSeries65QaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  if (manifest.entries.some((entry) => entry.id === 'aws-soa-c02-foundation-pilot')) {
    if (!fs.existsSync(awsSoaC02QaScriptPath)) fail('AWS SOA-C02 QA generator is missing.');
    execFileSync(process.execPath, [awsSoaC02QaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  if (manifest.entries.some((entry) => entry.id === 'nha-cmaa-foundation-pilot')) {
    if (!fs.existsSync(nhaCmaaQaScriptPath)) fail('NHA CMAA QA generator is missing.');
    execFileSync(process.execPath, [nhaCmaaQaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  if (manifest.entries.some((entry) => entry.id === 'cfp-financial-planner-foundation-pilot')) {
    if (!fs.existsSync(cfpFinancialPlannerQaScriptPath)) fail('CFP Financial Planner QA generator is missing.');
    execFileSync(process.execPath, [cfpFinancialPlannerQaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  if (manifest.entries.some((entry) => entry.id === 'comptia-server-plus-foundation-pilot')) {
    if (!fs.existsSync(comptiaServerPlusQaScriptPath)) fail('CompTIA Server+ QA generator is missing.');
    execFileSync(process.execPath, [comptiaServerPlusQaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  if (manifest.entries.some((entry) => entry.id === 'nbrc-rrt-respiratory-foundation-pilot')) {
    if (!fs.existsSync(nbrcRrtRespiratoryQaScriptPath)) fail('NBRC RRT Respiratory QA generator is missing.');
    execFileSync(process.execPath, [nbrcRrtRespiratoryQaScriptPath], { cwd: root, stdio: 'inherit' });
  }
  manifest = buildManifest();
  rebuildFinished = true;
}
process.stdout.write(
  'Built test_prep/pack_manifest.json with ' + manifest.entries.length +
  ' entries (' + manifest.entries.filter((entry) => entry.loadMode === 'lazy').length + ' lazy) after bound AP QA.\n',
);
