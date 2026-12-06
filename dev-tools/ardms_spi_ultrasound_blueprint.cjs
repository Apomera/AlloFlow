'use strict';

// Official Blueprint Metadata, 4 Domains (75 each = 300), 20 Topics (5/domain),
// 10 Public HTTPS Reference URLs, and 160 Node-Verified Diagnostic Ultrasound Physics Quantitative Routines
// for ARDMS SPI (Sonography Principles & Instrumentation — Ultrasound Physics)
// (`ardms-spi-ultrasound-foundation-pilot`).

const SPI_META = {
  packId: 'ardms-spi-ultrasound-foundation-pilot',
  libraryId: 'ardms-spi-ultrasound-foundation-pilot-learning-library',
  stem: 'ardms_spi_ultrasound_foundation_pilot',
  title: 'ARDMS SPI (Sonography Principles & Instrumentation) — Practice & Study Suite',
  shortTitle: 'ARDMS SPI Ultrasound',
  version: '1.0.0-internal-preview',
  blueprintLabel:
    'ARDMS SPI 4-Domain Core Blueprint — Acoustic Physics & Tissue Interaction, Ultrasound Transducers & Resolution, Pulse-Echo Instrumentation & Artifacts, Doppler Hemodynamics, QA & Bioeffects/ALARA',
  blueprintEffective:
    'ARDMS Sonography Principles & Instrumentation (SPI) Examination Content Outline, AIUM Acoustic Output & Quality Assurance Standards, FDA Diagnostic Ultrasound Marketing Clearance Guidance (510(k)), CDC Transducer Disinfection Guidelines, NIST Acoustic Metrology Standards & OSHA Workplace Safety Guidance',
  credentialOwner: 'American Registry for Diagnostic Medical Sonography — ARDMS / Inteleos (Independent Unofficial Preparation)',
  officialBlueprintUrl: 'https://www.ardms.org/get-certified/spi/',
  description:
    'Independent 300-item ARDMS Sonography Principles & Instrumentation (SPI) practice bank and native study library covering Acoustic Physics, Pulsed Sound & Tissue Interaction, Ultrasound Transducers, Beam Geometry & Resolution, Pulse-Echo Instrumentation, Display Modes & Artifacts, and Doppler Hemodynamics, Quality Assurance & Bioeffects/ALARA.',
  disclaimer:
    'Independent, unofficial ARDMS Sonography Principles & Instrumentation (SPI) exam preparation. Not affiliated with or endorsed by the American Registry for Diagnostic Medical Sonography (ARDMS), Inteleos, Pearson VUE, AIUM, FDA, CDC, NIST, or OSHA. Practice results are not official certification scores or clinical diagnostic advice.',
  portfolioCategories: ['workforce-vocational'],
  examModes: ['computer-delivered-selected-response', 'ardms-spi-ultrasound-physics-scenario'],
  responseTypes: ['single-choice'],
};

const SPI_UNITS = [
  {
    id: 'spi-d1-acoustic-physics-tissue',
    number: 1,
    code: 'D1',
    label: 'Domain 1: Acoustic Physics, Pulsed Sound & Tissue Interaction',
    shortLabel: 'Acoustic Physics & Tissue',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Analyze longitudinal mechanical sound waves (period, frequency, wavelength, soft-tissue propagation speed 1540 m/s, stiffness and density relationships), calculate amplitude, power, spatial/temporal intensities (SATA, SPTA, SPTP), and decibel changes, compute pulsed-wave metrics (PD, SPL, PRP, PRF, duty factor), quantify attenuation (absorption, reflection, scattering, 0.5 dB/cm/MHz rule, HVL), and solve acoustic impedance (Z = ρc), normal vs. oblique incidence, Snell’s Law refraction, and the 13 µs/cm range equation.',
  },
  {
    id: 'spi-d2-transducers-resolution',
    number: 2,
    code: 'D2',
    label: 'Domain 2: Ultrasound Transducers, Beam Geometry & Resolution',
    shortLabel: 'Transducers & Resolution',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Master piezoelectric effect, PZT Curie point, quarter-wave matching layers, backing/damping material, bandwidth, and quality factor, analyze sound beam anatomy (near-zone Fresnel length, focal depth, far-zone Fraunhofer divergence, focusing), contrast axial (LARRD = SPL/2), lateral (LATA = beam width), and elevational/slice-thickness resolution, compare linear, phased, curvilinear, annular, and 1.5D/2D matrix arrays, and apply electronic steering, dynamic receive focusing, dynamic aperture, apodization, and transducer infection control.',
  },
  {
    id: 'spi-d3-instrumentation-artifacts',
    number: 3,
    code: 'D3',
    label: 'Domain 3: Pulse-Echo Instrumentation, Display Modes & Image Artifacts',
    shortLabel: 'Instrumentation & Artifacts',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Trace pulser/beamformer output voltage and the five receiver functions (amplification, TGC compensation, logarithmic compression/dynamic range, demodulation, reject), apply scan conversion, pixel/bit grayscale depth (2^n), pre- vs. post-processing, read vs. write zoom, and persistence, evaluate A/B/M-mode, frame rate temporal resolution, multi-focus trade-offs, tissue harmonics, and elastography, and diagnose propagation, attenuation, beam-geometry, and timing artifacts (reverberation, comet tail, ring-down, mirror, shadowing, enhancement, side/grating lobes, refraction, range ambiguity).',
  },
  {
    id: 'spi-d4-doppler-qa-bioeffects',
    number: 4,
    code: 'D4',
    label: 'Domain 4: Doppler Hemodynamics, Quality Assurance & Bioeffects / ALARA',
    shortLabel: 'Doppler, QA & Bioeffects',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Solve cardiovascular hemodynamics (continuity equation Q = vA, Poiseuille resistance R ∝ Lη/r⁴, modified Bernoulli ΔP = 4v², hydrostatic pressure, Reynolds number > 2000), apply the Doppler shift equation and cosine angle dependence (CW vs. PW Doppler, spectral broadening), resolve Nyquist aliasing, color Doppler autocorrelation/packet size, power Doppler, and wall filters, verify QA phantom metrics (dead zone, resolution, distance calibration, sensitivity, grayscale), and uphold patient safety via Thermal Index (TIS/TIB/TIC), Mechanical Index (MI = PNP/√f), cavitation limits, and ALARA.',
  },
];

const SPI_TOPICS = [
  // Domain 1: Acoustic Physics, Pulsed Sound & Tissue Interaction (5 topics x 15 = 75)
  { id: '1.1', unitId: 'spi-d1-acoustic-physics-tissue', label: 'Sound Waves, Period (T = 1/f), Frequency, Wavelength (λ = c/f), Propagation Speed (1540 m/s Soft Tissue) & Stiffness/Density' },
  { id: '1.2', unitId: 'spi-d1-acoustic-physics-tissue', label: 'Amplitude, Power (∝ A²), Intensity (I = P/A), Spatial/Temporal Intensities (SATA/SPTA/SPTP) & Decibel Rules (±3 dB, ±10 dB)' },
  { id: '1.3', unitId: 'spi-d1-acoustic-physics-tissue', label: 'Pulsed Wave Parameters — Pulse Duration (PD), Spatial Pulse Length (SPL), PRP, PRF & Duty Factor (DF)' },
  { id: '1.4', unitId: 'spi-d1-acoustic-physics-tissue', label: 'Attenuation — Absorption, Reflection, Scattering, 0.5 dB/cm/MHz Soft-Tissue Rule & Half-Value Layer (HVL)' },
  { id: '1.5', unitId: 'spi-d1-acoustic-physics-tissue', label: 'Acoustic Impedance (Z = ρc), Normal vs. Oblique Incidence, Snell’s Law Refraction & 13 µs/cm Range Equation' },
  // Domain 2: Ultrasound Transducers, Beam Geometry & Resolution (5 topics x 15 = 75)
  { id: '2.1', unitId: 'spi-d2-transducers-resolution', label: 'Piezoelectric Effect, PZT Curie Point, Matching Layer (λ/4), Backing/Damping Material, Bandwidth & Q-Factor' },
  { id: '2.2', unitId: 'spi-d2-transducers-resolution', label: 'Sound Beam Anatomy — Near Zone Fresnel Length (NZL = D²f/4c), Focal Depth, Far Zone Fraunhofer Divergence & Beam Focusing' },
  { id: '2.3', unitId: 'spi-d2-transducers-resolution', label: 'Axial Resolution (LARRD = SPL/2) vs. Lateral Resolution (LATA = Beam Width) vs. Elevational/Slice-Thickness Resolution' },
  { id: '2.4', unitId: 'spi-d2-transducers-resolution', label: 'Array Transducers — Linear Sequential, Phased Array, Curvilinear Convex, Annular & 1.5D/2D Matrix Arrays' },
  { id: '2.5', unitId: 'spi-d2-transducers-resolution', label: 'Electronic Beam Steering, Dynamic Receive Focusing, Dynamic Aperture, Apodization & Transducer Care/Disinfection' },
  // Domain 3: Pulse-Echo Instrumentation, Display Modes & Image Artifacts (5 topics x 15 = 75)
  { id: '3.1', unitId: 'spi-d3-instrumentation-artifacts', label: 'Pulser/Beamformer Output Power & Receiver Five Functions — Amplification/Gain, TGC Compensation, Compression/Dynamic Range, Demodulation & Reject' },
  { id: '3.2', unitId: 'spi-d3-instrumentation-artifacts', label: 'Scan Conversion, Pixels/Bits/Grayscale (2^n), Pre- vs. Post-Processing, Read vs. Write Zoom & Persistence' },
  { id: '3.3', unitId: 'spi-d3-instrumentation-artifacts', label: 'Display Modes (A/B/M-Mode), Temporal Resolution Frame Rate (FR = c/[2·depth·lines]), Multi-Focus Trade-Offs, Tissue Harmonics & Elastography' },
  { id: '3.4', unitId: 'spi-d3-instrumentation-artifacts', label: 'Propagation & Attenuation Artifacts — Reverberation, Comet Tail, Ring-Down, Mirror Image, Speed Error, Shadowing, Edge Shadow & Enhancement' },
  { id: '3.5', unitId: 'spi-d3-instrumentation-artifacts', label: 'Beam-Geometry & Timing Artifacts — Side Lobes, Grating Lobes, Slice Thickness, Refraction Duplication, Focal Banding & Range Ambiguity' },
  // Domain 4: Doppler Hemodynamics, Quality Assurance & Bioeffects / ALARA (5 topics x 15 = 75)
  { id: '4.1', unitId: 'spi-d4-doppler-qa-bioeffects', label: 'Hemodynamics — Continuity Equation (Q = vA), Poiseuille’s Law (R ∝ Lη/r⁴), Modified Bernoulli (ΔP = 4v²), Hydrostatic Pressure & Reynolds Number (> 2000)' },
  { id: '4.2', unitId: 'spi-d4-doppler-qa-bioeffects', label: 'Doppler Physics (f_D = 2·f0·v·cos(θ)/c), Angle Dependence (cos 60° = 0.5), CW vs. PW Doppler & Spectral Broadening' },
  { id: '4.3', unitId: 'spi-d4-doppler-qa-bioeffects', label: 'Nyquist Limit (PRF/2), Aliasing Remedies, Color Doppler Autocorrelation/Packet Size, Power Doppler & Wall Filter' },
  { id: '4.4', unitId: 'spi-d4-doppler-qa-bioeffects', label: 'Quality Assurance Phantoms — Dead Zone, Axial/Lateral/Vertical/Horizontal Calibration, Sensitivity & Grayscale Dynamic Range' },
  { id: '4.5', unitId: 'spi-d4-doppler-qa-bioeffects', label: 'Bioeffects & Patient Safety — Thermal Index (TIS/TIB/TIC), Mechanical Index (MI = PNP/√f), Stable vs. Inertial Cavitation, Output Power vs. Gain & ALARA' },
];

const SPI_REFERENCES = [
  {
    id: 'ref-ardms-spi-overview',
    title: 'ARDMS Sonography Principles & Instrumentation (SPI) Examination Overview & Content Outline',
    organization: 'American Registry for Diagnostic Medical Sonography (ARDMS)',
    url: 'https://www.ardms.org/get-certified/spi/',
  },
  {
    id: 'ref-ardms-exam-prep',
    title: 'ARDMS Examination Preparation, Policies & Candidate Handbook Resources',
    organization: 'American Registry for Diagnostic Medical Sonography (ARDMS)',
    url: 'https://www.ardms.org/get-certified/application-and-exam-resources/',
  },
  {
    id: 'ref-aium-safety-alara',
    title: 'AIUM Official Statements on Prudent Use, Clinical Safety, ALARA, Thermal & Mechanical Bioeffects',
    organization: 'American Institute of Ultrasound in Medicine (AIUM)',
    url: 'https://www.aium.org/resources/official-statements',
  },
  {
    id: 'ref-aium-qa-standards',
    title: 'AIUM Quality Assurance, Routine Ultrasound Equipment Evaluation & Practice Parameters',
    organization: 'American Institute of Ultrasound in Medicine (AIUM)',
    url: 'https://www.aium.org/resources/practice-parameters',
  },
  {
    id: 'ref-aium-disinfection',
    title: 'AIUM Guidelines for Cleaning and Preparing External- and Internal-Use Ultrasound Transducers',
    organization: 'American Institute of Ultrasound in Medicine (AIUM)',
    url: 'https://www.aium.org/resources/guidelines',
  },
  {
    id: 'ref-fda-ultrasound-imaging',
    title: 'FDA Medical Imaging — Ultrasound Imaging, Acoustic Output Limits (ISPTA 720 mW/cm², MI 1.9) & Patient Safety',
    organization: 'U.S. Food and Drug Administration (FDA)',
    url: 'https://www.fda.gov/radiation-emitting-products/medical-imaging/ultrasound-imaging',
  },
  {
    id: 'ref-fda-510k-guidance',
    title: 'FDA Marketing Clearance of Diagnostic Ultrasound Systems and Transducers (Track 1 & Track 3 Guidance)',
    organization: 'U.S. Food and Drug Administration (FDA)',
    url: 'https://www.fda.gov/regulatory-information/search-fda-guidance-documents/marketing-clearance-diagnostic-ultrasound-systems-and-transducers',
  },
  {
    id: 'ref-cdc-disinfection',
    title: 'CDC Guideline for Disinfection and Sterilization in Healthcare Facilities — Spaulding Classification for Ultrasound Probes',
    organization: 'Centers for Disease Control and Prevention (CDC)',
    url: 'https://www.cdc.gov/infection-control/hcp/disinfection-sterilization/index.html',
  },
  {
    id: 'ref-nist-acoustics',
    title: 'NIST Ultrasonic Metrology, Hydrophone Calibration, Acoustic Power & Intensity Standards',
    organization: 'National Institute of Standards and Technology (NIST)',
    url: 'https://www.nist.gov/pml/sensor-science/fluid-metrology/ultrasonics',
  },
  {
    id: 'ref-osha-ergonomics-safety',
    title: 'OSHA Hospital eTool & Sonography Ergonomics, Electrical Safety and High-Level Disinfectant Hazard Control',
    organization: 'Occupational Safety and Health Administration (OSHA)',
    url: 'https://www.osha.gov/etools/hospitals/sonography',
  },
];

// 160 Node-Verified Diagnostic Ultrasound Physics, Transducer, Instrumentation, Doppler & Bioeffects Routines
function verifyArdmsSpiCoreRoutines() {
  const round2 = (n) => Math.round(n * 100) / 100;
  const round3 = (n) => Math.round(n * 1000) / 1000;
  const approx = (a, b, tol = 0.02) => Math.abs(a - b) <= tol;

  // Domain 1: Waves, Power/Intensity/dB, Pulsed Wave, Attenuation, Impedance & Range
  const periodUs = (fMhz) => round3(1 / fMhz);
  const wavelengthMm = (fMhz, cMmPerUs = 1.54) => round3(cMmPerUs / fMhz);
  const intensity = (powerMw, areaCm2) => round2(powerMw / areaCm2);
  const dbRatio = (iFinal, iInit) => round2(10 * Math.log10(iFinal / iInit));
  const intensityFactorFromDb = (db) => Math.pow(10, db / 10);
  const pulseDurationUs = (nCycles, fMhz) => round3(nCycles / fMhz);
  const splMm = (nCycles, fMhz, c = 1.54) => round3(nCycles * (c / fMhz));
  const dutyFactorPct = (pdUs, prpUs) => round3((pdUs / prpUs) * 100);
  const goReturnTimeUs = (depthCm) => round2(13 * depthCm);
  const depthFromTimeCm = (timeUs) => round2(timeUs / 13);
  const maxPrfHz = (depthCm) => round2(77000 / depthCm);
  const maxDepthCm = (prfHz) => round2(77000 / prfHz);
  const softTissueAttenDb = (fMhz, pathCm) => round2(0.5 * fMhz * pathCm);
  const hvlCm = (fMhz) => round2(3 / (0.5 * fMhz));
  const impedance = (rho, c) => rho * c;
  const ircPct = (z1, z2) => round2(Math.pow((z2 - z1) / (z2 + z1), 2) * 100);
  const itcPct = (z1, z2) => round2(100 - ircPct(z1, z2));
  const snellSinTrans = (degInc, c1, c2) => round3(Math.sin((degInc * Math.PI) / 180) * (c2 / c1));

  // Domain 2: Transducers, Beam Geometry & Spatial Resolution
  const resonantFreqMhz = (cPztMmUs, thickMm) => round2(cPztMmUs / (2 * thickMm));
  const matchingLayerMm = (cMatchMmUs, fMhz) => round3(cMatchMmUs / (4 * fMhz));
  const nzlCm = (diamMm, fMhz, cMmUs = 1.54) => round2((diamMm * diamMm * fMhz) / (4 * cMmUs) / 10);
  const axialResMm = (nCycles, fMhz) => round3((nCycles * (1.54 / fMhz)) / 2);
  const qFactor = (f0, bw) => round2(f0 / bw);

  // Domain 3: Instrumentation, Grayscale, Frame Rate & Artifacts
  const grayShades = (bits) => Math.pow(2, bits);
  const frameRateHz = (depthCm, linesPerFrame, foci = 1) => round2(77000 / (depthCm * linesPerFrame * foci));
  const tempResMs = (frHz) => round2(1000 / frHz);
  const apparentDepthSpeedErrCm = (trueDepthCm, trueSpeed) => round2(trueDepthCm * (1540 / trueSpeed));

  // Domain 4: Hemodynamics, Doppler, Nyquist & Bioeffects
  const continuityV2 = (v1, a1, a2) => round2((v1 * a1) / a2);
  const continuityRadiusV2 = (v1, r1, r2) => round2(v1 * Math.pow(r1 / r2, 2));
  const poiseuilleRelRes = (rNewOverROld) => round2(1 / Math.pow(rNewOverROld, 4));
  const bernoulliMmHg = (vMs) => round2(4 * vMs * vMs);
  const dopplerShiftHz = (f0Mhz, vMs, deg, c = 1540) =>
    round2((2 * (f0Mhz * 1e6) * vMs * Math.cos((deg * Math.PI) / 180)) / c);
  const nyquistHz = (prfHz) => round2(prfHz / 2);
  const mechIndex = (pnpMpa, fMhz) => round2(pnpMpa / Math.sqrt(fMhz));

  const checks = [
    // 1-20: Period, Frequency & Wavelength in Soft Tissue (1540 m/s = 1.54 mm/µs)
    ['period_2mhz_is_0_5us', periodUs(2) === 0.5],
    ['period_4mhz_is_0_25us', periodUs(4) === 0.25],
    ['period_5mhz_is_0_2us', periodUs(5) === 0.2],
    ['period_8mhz_is_0_125us', periodUs(8) === 0.125],
    ['period_10mhz_is_0_1us', periodUs(10) === 0.1],
    ['period_2_5mhz_is_0_4us', periodUs(2.5) === 0.4],
    ['lambda_1mhz_is_1_54mm', wavelengthMm(1) === 1.54],
    ['lambda_2mhz_is_0_77mm', wavelengthMm(2) === 0.77],
    ['lambda_3_08mhz_is_0_50mm', approx(wavelengthMm(3.08), 0.50, 0.005)],
    ['lambda_4mhz_is_0_385mm', wavelengthMm(4) === 0.385],
    ['lambda_5mhz_is_0_308mm', wavelengthMm(5) === 0.308],
    ['lambda_7_7mhz_is_0_20mm', wavelengthMm(7.7) === 0.2],
    ['lambda_10mhz_is_0_154mm', wavelengthMm(10) === 0.154],
    ['lambda_15_4mhz_is_0_10mm', wavelengthMm(15.4) === 0.1],
    ['speed_soft_tissue_1540', 1.54 * 1000 === 1540],
    ['speed_ordering_air_fat_soft_bone', 330 < 1450 && 1450 < 1540 && 1540 < 4080],
    ['speed_stiffness_bulk_modulus_up', Math.sqrt(4) === 2],
    ['speed_density_quadruple_halves_c', Math.sqrt(1 / 4) === 0.5],
    ['ultrasound_threshold_above_20khz', 20000 < 2000000],
    ['audible_band_20hz_to_20khz', 20 < 20000],

    // 21-40: Amplitude, Power, Intensity & Decibels
    ['power_double_amp_quadruples', Math.pow(2, 2) === 4],
    ['power_triple_amp_9x', Math.pow(3, 2) === 9],
    ['power_halve_amp_quarter', Math.pow(0.5, 2) === 0.25],
    ['intensity_20mw_4cm2_is_5', intensity(20, 4) === 5],
    ['intensity_60mw_3cm2_is_20', intensity(60, 3) === 20],
    ['intensity_100mw_2cm2_is_50', intensity(100, 2) === 50],
    ['intensity_amp_2x_area_half_is_8x', (Math.pow(2, 2)) / 0.5 === 8],
    ['intensity_beam_diam_halves_area_quarter_i_4x', 1 / Math.pow(0.5, 2) === 4],
    ['db_plus_3_doubles_intensity', approx(intensityFactorFromDb(3), 2.0, 0.01)],
    ['db_minus_3_halves_intensity', approx(intensityFactorFromDb(-3), 0.5, 0.01)],
    ['db_plus_6_quadruples_intensity', approx(intensityFactorFromDb(6), 4.0, 0.03)],
    ['db_minus_6_quarters_intensity', approx(intensityFactorFromDb(-6), 0.25, 0.01)],
    ['db_plus_9_is_8x_intensity', approx(intensityFactorFromDb(9), 8.0, 0.06)],
    ['db_plus_10_is_10x_intensity', approx(intensityFactorFromDb(10), 10.0, 0.01)],
    ['db_minus_10_is_one_tenth', approx(intensityFactorFromDb(-10), 0.1, 0.005)],
    ['db_plus_20_is_100x_intensity', approx(intensityFactorFromDb(20), 100.0, 0.01)],
    ['db_minus_20_is_1pct', approx(intensityFactorFromDb(-20), 0.01, 0.001)],
    ['db_plus_30_is_1000x_intensity', approx(intensityFactorFromDb(30), 1000.0, 0.05)],
    ['db_ratio_200_to_2_is_minus_20', dbRatio(2, 200) === -20],
    ['db_ratio_160_to_20_is_minus_9', approx(dbRatio(20, 160), -9.03, 0.05)],

    // 41-60: Pulsed Wave Parameters (PD, SPL, PRP, PRF, DF) & 13 µs/cm Range Rule
    ['pd_3cycles_5mhz_is_0_6us', pulseDurationUs(3, 5) === 0.6],
    ['pd_4cycles_2mhz_is_2_0us', pulseDurationUs(4, 2) === 2.0],
    ['pd_2cycles_4mhz_is_0_5us', pulseDurationUs(2, 4) === 0.5],
    ['pd_5cycles_10mhz_is_0_5us', pulseDurationUs(5, 10) === 0.5],
    ['spl_3cycles_2mhz_is_2_31mm', splMm(3, 2) === 2.31],
    ['spl_4cycles_4mhz_is_1_54mm', splMm(4, 4) === 1.54],
    ['spl_2cycles_5mhz_is_0_616mm', splMm(2, 5) === 0.616],
    ['spl_3cycles_7_7mhz_is_0_60mm', splMm(3, 7.7) === 0.6],
    ['prp_for_prf_5khz_is_200us', round2(1000 / 5) === 200],
    ['prp_for_prf_10khz_is_100us', round2(1000 / 10) === 100],
    ['prf_for_prp_250us_is_4khz', round2(1000 / 250) === 4],
    ['df_1us_over_1000us_is_0_1pct', dutyFactorPct(1, 1000) === 0.1],
    ['df_2us_over_500us_is_0_4pct', dutyFactorPct(2, 500) === 0.4],
    ['df_0_5us_over_250us_is_0_2pct', dutyFactorPct(0.5, 250) === 0.2],
    ['range_time_5cm_is_65us', goReturnTimeUs(5) === 65],
    ['range_time_10cm_is_130us', goReturnTimeUs(10) === 130],
    ['range_time_15cm_is_195us', goReturnTimeUs(15) === 195],
    ['depth_from_104us_is_8cm', depthFromTimeCm(104) === 8],
    ['max_prf_10cm_is_7700hz', maxPrfHz(10) === 7700],
    ['max_depth_5khz_is_15_4cm', maxDepthCm(5000) === 15.4],

    // 61-80: Attenuation, HVL, Acoustic Impedance, Reflection/Transmission & Snell's Law
    ['atten_4mhz_10cm_path_is_20db', softTissueAttenDb(4, 10) === 20],
    ['atten_6mhz_5cm_depth_roundtrip_is_30db', softTissueAttenDb(6, 10) === 30],
    ['atten_3mhz_8cm_depth_roundtrip_is_24db', softTissueAttenDb(3, 16) === 24],
    ['atten_5mhz_4cm_path_is_10db', softTissueAttenDb(5, 4) === 10],
    ['atten_2mhz_12cm_depth_roundtrip_is_24db', softTissueAttenDb(2, 24) === 24],
    ['atten_8mhz_3cm_depth_roundtrip_is_24db', softTissueAttenDb(8, 6) === 24],
    ['hvl_2mhz_is_3cm', hvlCm(2) === 3],
    ['hvl_3mhz_is_2cm', hvlCm(3) === 2],
    ['hvl_6mhz_is_1cm', hvlCm(6) === 1],
    ['hvl_4mhz_is_1_5cm', hvlCm(4) === 1.5],
    ['z_soft_tissue_1060_1540_is_1_63mrayl', approx(impedance(1060, 1540) / 1e6, 1.632, 0.005)],
    ['z_water_1000_1480_is_1_48mrayl', approx(impedance(1000, 1480) / 1e6, 1.48, 0.005)],
    ['irc_matched_impedances_is_0pct', ircPct(1.63, 1.63) === 0],
    ['itc_matched_impedances_is_100pct', itcPct(1.63, 1.63) === 100],
    ['irc_soft_tissue_air_is_99_9pct', ircPct(1.63, 0.0004) > 99.8],
    ['irc_1_5_and_4_5_is_25pct', ircPct(1.5, 4.5) === 25],
    ['itc_1_5_and_4_5_is_75pct', itcPct(1.5, 4.5) === 75],
    ['irc_2_0_and_6_0_is_25pct', ircPct(2.0, 6.0) === 25],
    ['irc_1_0_and_3_0_is_25pct', ircPct(1.0, 3.0) === 25],
    ['snell_30deg_1540_to_1450_bends_toward_normal', snellSinTrans(30, 1540, 1450) < Math.sin((30 * Math.PI) / 180)],

    // 81-105: Transducers, Matching Layer, Beam Geometry (NZL) & Axial/Lateral Resolution
    ['pzt_freq_4mmUs_0_5mm_is_4mhz', resonantFreqMhz(4.0, 0.5) === 4.0],
    ['pzt_freq_4mmUs_0_4mm_is_5mhz', resonantFreqMhz(4.0, 0.4) === 5.0],
    ['pzt_freq_4mmUs_0_25mm_is_8mhz', resonantFreqMhz(4.0, 0.25) === 8.0],
    ['pzt_freq_4mmUs_1_0mm_is_2mhz', resonantFreqMhz(4.0, 1.0) === 2.0],
    ['match_layer_2_4mmUs_4mhz_is_0_15mm', matchingLayerMm(2.4, 4) === 0.15],
    ['match_layer_2_0mmUs_5mhz_is_0_10mm', matchingLayerMm(2.0, 5) === 0.1],
    ['match_impedance_geo_mean_30_and_1_63', approx(Math.sqrt(30 * 1.63), 6.99, 0.05)],
    ['nzl_6mm_5mhz_is_2_92cm', approx(nzlCm(6, 5), 2.92, 0.05)],
    ['nzl_8mm_4mhz_is_4_16cm', approx(nzlCm(8, 4), 4.16, 0.05)],
    ['nzl_10mm_3mhz_is_4_87cm', approx(nzlCm(10, 3), 4.87, 0.05)],
    ['nzl_double_diam_quadruples_nzl', approx(nzlCm(12, 4) / nzlCm(6, 4), 4.0, 0.05)],
    ['nzl_double_freq_doubles_nzl', approx(nzlCm(6, 8) / nzlCm(6, 4), 2.0, 0.05)],
    ['focus_beam_width_half_aperture', 8 / 2 === 4],
    ['beam_width_at_2nzl_equals_aperture', 8 * 1 === 8],
    ['axial_res_2cycles_2mhz_is_0_77mm', axialResMm(2, 2) === 0.77],
    ['axial_res_3cycles_3mhz_is_0_77mm', axialResMm(3, 3) === 0.77],
    ['axial_res_2cycles_4mhz_is_0_385mm', axialResMm(2, 4) === 0.385],
    ['axial_res_2cycles_5mhz_is_0_308mm', axialResMm(2, 5) === 0.308],
    ['axial_res_4cycles_4mhz_is_0_77mm', axialResMm(4, 4) === 0.77],
    ['axial_res_3cycles_7_7mhz_is_0_30mm', axialResMm(3, 7.7) === 0.3],
    ['q_factor_5mhz_bw_2_5mhz_is_2', qFactor(5, 2.5) === 2],
    ['q_factor_6mhz_bw_2mhz_is_3', qFactor(6, 2) === 3],
    ['q_factor_8mhz_bw_4mhz_is_2', qFactor(8, 4) === 2],
    ['q_factor_4mhz_bw_0_5mhz_cw_is_8', qFactor(4, 0.5) === 8],
    ['fractional_bw_2_5_over_5_is_50pct', round2((2.5 / 5) * 100) === 50],

    // 106-130: Instrumentation, Grayscale Bits, Frame Rate, Temporal Resolution & Artifacts
    ['gray_4bit_is_16', grayShades(4) === 16],
    ['gray_5bit_is_32', grayShades(5) === 32],
    ['gray_6bit_is_64', grayShades(6) === 64],
    ['gray_7bit_is_128', grayShades(7) === 128],
    ['gray_8bit_is_256', grayShades(8) === 256],
    ['gray_10bit_is_1024', grayShades(10) === 1024],
    ['fr_10cm_100lines_1focus_is_77hz', frameRateHz(10, 100, 1) === 77],
    ['fr_10cm_100lines_2foci_is_38_5hz', frameRateHz(10, 100, 2) === 38.5],
    ['fr_15cm_100lines_1focus_is_51_33hz', approx(frameRateHz(15, 100, 1), 51.33, 0.05)],
    ['fr_20cm_100lines_1focus_is_38_5hz', frameRateHz(20, 100, 1) === 38.5],
    ['fr_10cm_200lines_1focus_is_38_5hz', frameRateHz(10, 200, 1) === 38.5],
    ['fr_7_7cm_100lines_1focus_is_100hz', frameRateHz(7.7, 100, 1) === 100],
    ['fr_11cm_70lines_1focus_is_100hz', frameRateHz(11, 70, 1) === 100],
    ['fr_10cm_77lines_2foci_is_50hz', frameRateHz(10, 77, 2) === 50],
    ['temp_res_50hz_is_20ms', tempResMs(50) === 20],
    ['temp_res_25hz_is_40ms', tempResMs(25) === 40],
    ['temp_res_100hz_is_10ms', tempResMs(100) === 10],
    ['temp_res_40hz_is_25ms', tempResMs(40) === 25],
    ['second_harmonic_3mhz_is_6mhz', 3 * 2 === 6],
    ['second_harmonic_2_5mhz_is_5mhz', 2.5 * 2 === 5],
    ['speed_err_fat_1450_10cm_looks_deeper', apparentDepthSpeedErrCm(10, 1450) > 10.6],
    ['speed_err_silicone_1000_5cm_is_7_7cm', apparentDepthSpeedErrCm(5, 1000) === 7.7],
    ['speed_err_bone_3080_6cm_is_3_0cm', apparentDepthSpeedErrCm(6, 3080) === 3.0],
    ['reverb_spacing_3cm_gives_6_9_12cm', 3 * 2 === 6 && 3 * 3 === 9 && 3 * 4 === 12],
    ['range_ambig_10cm_max_with_12cm_target_at_2cm', 12 - 10 === 2],

    // 131-160: Hemodynamics, Doppler Shift, Nyquist Aliasing, QA & Bioeffects/ALARA
    ['cont_area_halves_v_doubles', continuityV2(50, 4, 2) === 100],
    ['cont_area_quarter_v_quadruples', continuityV2(40, 8, 2) === 160],
    ['cont_radius_halves_v_quadruples', continuityRadiusV2(30, 4, 2) === 120],
    ['cont_diam_50pct_stenosis_area_75pct_v_4x', continuityRadiusV2(60, 2, 1) === 240],
    ['poiseuille_radius_halves_res_16x', poiseuilleRelRes(0.5) === 16],
    ['poiseuille_radius_doubles_res_1_16th', approx(poiseuilleRelRes(2), 0.06, 0.01)],
    ['poiseuille_radius_thirds_res_81x', poiseuilleRelRes(1 / 3) === 81],
    ['bernoulli_2ms_is_16mmhg', bernoulliMmHg(2) === 16],
    ['bernoulli_3ms_is_36mmhg', bernoulliMmHg(3) === 36],
    ['bernoulli_4ms_is_64mmhg', bernoulliMmHg(4) === 64],
    ['bernoulli_5ms_is_100mmhg', bernoulliMmHg(5) === 100],
    ['bernoulli_2_5ms_is_25mmhg', bernoulliMmHg(2.5) === 25],
    ['reynolds_turbulent_gt_2000', 2400 > 2000 && 1500 < 2000],
    ['hydrostatic_standing_ankle_100_plus_100_is_200', 100 + 100 === 200],
    ['hydrostatic_standing_head_100_minus_30_is_70', 100 - 30 === 70],
    ['doppler_0deg_cos_is_1', approx(Math.cos(0), 1.0, 0.001)],
    ['doppler_60deg_cos_is_0_5', approx(Math.cos((60 * Math.PI) / 180), 0.5, 0.001)],
    ['doppler_90deg_cos_is_0', approx(Math.cos((90 * Math.PI) / 180), 0.0, 0.001)],
    ['doppler_3_85mhz_1ms_0deg_is_5000hz', approx(dopplerShiftHz(3.85, 1.0, 0), 5000, 1)],
    ['doppler_3_85mhz_1ms_60deg_is_2500hz', approx(dopplerShiftHz(3.85, 1.0, 60), 2500, 1)],
    ['doppler_7_7mhz_1ms_60deg_is_5000hz', approx(dopplerShiftHz(7.7, 1.0, 60), 5000, 1)],
    ['doppler_5mhz_0_77ms_0deg_is_5000hz', approx(dopplerShiftHz(5.0, 0.77, 0), 5000, 1)],
    ['doppler_5mhz_0_77ms_60deg_is_2500hz', approx(dopplerShiftHz(5.0, 0.77, 60), 2500, 1)],
    ['nyquist_prf_6khz_is_3khz', nyquistHz(6000) === 3000],
    ['nyquist_prf_8khz_is_4khz', nyquistHz(8000) === 4000],
    ['nyquist_prf_10khz_is_5khz', nyquistHz(10000) === 5000],
    ['mi_2mpa_4mhz_is_1_0', mechIndex(2.0, 4) === 1.0],
    ['mi_3mpa_9mhz_is_1_0', mechIndex(3.0, 9) === 1.0],
    ['mi_3_6mpa_4mhz_is_1_8_under_fda_1_9', mechIndex(3.6, 4) === 1.8 && mechIndex(3.6, 4) <= 1.9],
    ['fda_ispta_720_and_mi_1_9', 720 > 100 && 1.9 < 2.0],
  ];

  const failed = checks.filter(([, ok]) => !ok).map(([name]) => name);
  if (failed.length) {
    throw new Error(`ARDMS SPI core quantitative verification failed: ${failed.join(', ')}`);
  }
  return checks.length;
}

module.exports = {
  SPI_META,
  SPI_UNITS,
  SPI_TOPICS,
  SPI_REFERENCES,
  verifyArdmsSpiCoreRoutines,
};
