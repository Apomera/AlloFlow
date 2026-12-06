'use strict';

// Study Layers for ARDMS SPI (Sonography Principles & Instrumentation — Ultrasound Physics)
// (`ardms-spi-ultrasound-foundation-pilot`):
// 4 quickReference, 30 glossary, 6 playbooks, 4 unique unscored ARDMS SPI workshops,
// 20 source-reviewed-editorial-pass flashcards (back >= 80c), 4 memoryAids,
// 20 topicDiagnosticRoutes, 10 studySessionPlans, 4 spacedReviewPlans,
// 4 unitReviewRoutes, 3 reviewLadders, 3 practiceForms.

const { SPI_UNITS, SPI_TOPICS } = require('./ardms_spi_ultrasound_blueprint.cjs');

function buildArdmsSpiStudyLayers({ items, chapters }) {
  const byTopic = (tid) => items.filter((it) => it.topicId === tid).map((it) => it.id);

  const quickReference = [
    {
      id: 'spi-qr-01',
      unitId: SPI_UNITS[0].id,
      title: 'D1 Quick Reference: Acoustic Waves, Decibels, Pulsed Math, Attenuation & Range Equation',
      formulas: [
        'Wave Reciprocity & Wavelength: T = 1/f (source only) · c = 1540 m/s = 1.54 mm/µs (soft tissue, medium only) · λ = 1.54 / f (mm)',
        'Power, Intensity & Decibels: P ∝ A² · I = P / Area (mW/cm²) · +3 dB = 2×, -3 dB = 1/2, +6 dB = 4×, +10 dB = 10×, -20 dB = 1%',
        'Pulsed Wave Timing: PD = n×T = n/f · SPL = n×λ · PRP = 1/PRF · DF = PD / PRP = PD × PRF (Imaging 0.1%–1%; CW = 100%)',
        'Attenuation & HVL: Soft Tissue α = 0.5 × f (dB/cm) · Total Atten = 0.5 × f × path (2d round-trip!) · HVL = 3 / α = 6 / f (cm)',
        'Impedance, Reflection, Snell & Range: Z = ρc · IRC = [(Z2-Z1)/(Z2+Z1)]² · sin(θ_t)/sin(θ_i) = c2/c1 · 13 µs/cm · Max PRF = 77,000 / Depth(cm)',
      ],
      decisionRules: [
        'Speed Ordering & Medium Control: Air (330) < Lung (500) < Fat (1450) < Water (1480) < Soft Tissue (1540) < Bone (4080 m/s) — stiffness (bulk modulus) dominates over density!',
        'Depth Impact on Pulsed Parameters: Increasing depth lengthens listening time -> PRP UP, PRF DOWN, Duty Factor DOWN — while PD, SPL, frequency, and wavelength stay UNCHANGED.',
        'Reflection vs. Refraction: Normal reflection requires Z1 ≠ Z2 (gel removes > 99.9% air loss); Refraction requires BOTH oblique incidence AND c1 ≠ c2 (faster c2 bends AWAY from normal).',
      ],
      cautions: [
        'Never forget the factor of 2 in round-trip pulse-echo calculations: 13 µs/cm is round-trip time, and round-trip attenuation path equals 2 × reflector depth.',
        'Decibels add while intensity factors multiply: -9 dB = -3 - 3 - 3 = 1/2 × 1/2 × 1/2 = 1/8 remaining intensity (NOT 1/9!).',
      ],
    },
    {
      id: 'spi-qr-02',
      unitId: SPI_UNITS[1].id,
      title: 'D2 Quick Reference: Transducers, Beam Geometry, Axial/Lateral/Elevational Resolution & Arrays',
      formulas: [
        'Crystal & Matching Layer: PZT thickness = λ/2 -> f0 = c_PZT / (2t) · Matching Layer = λ/4 -> Z_match = √(Z_PZT × Z_skin)',
        'Bandwidth & Q-Factor: Q = f0 / Bandwidth · Imaging (damped) = wide BW, LOW Q (~1–3) · CW (undamped) = narrow BW, HIGH Q',
        'Near Zone Length (Fresnel): NZL = D²f / (4c) = D² / (4λ) · Unfocused width: Face = D, 1 NZL (Focus) = D/2, 2 NZL = D',
        'Axial Resolution (LARRD): Axial Res = SPL / 2 = (n × λ) / 2 = 0.77 × n / f (mm in soft tissue; constant with depth)',
        'Lateral Resolution (LATA): Lateral Res = Beam Width at depth (best at focal zone; varies with depth)',
      ],
      decisionRules: [
        'Impedance Ladder & Damping: PZT > Matching Layer > Gel > Skin; heavy tungsten-epoxy backing shortens SPL (better axial res) while lowering sensitivity, lowering Q, and widening bandwidth.',
        'Array Architecture & Crystal Failure: Linear (rect) & Convex (blunted sector) fire subgroups (dead crystal = vertical dropout line); Phased (small cardiac sector) fires ALL with ns delays (dead crystal = erratic steering/focusing); Annular = concentric rings (symmetrical focus, mech steer).',
        'Beamforming & Spaulding Care: Slope delay = Steer (bends toward LAST fired); Curve = Focus (outer first); Dynamic Receive Focus = automatic, ZERO frame-rate cost; Apodization tapers outer voltage (kills lobes); Endocavitary (TV/TR/TEE) = Sheath + High-Level Disinfection (NEVER autoclave -> Curie point!).',
      ],
      cautions: [
        'Smaller numerical resolution (e.g., 0.3 mm vs. 1.2 mm) ALWAYS means superior spatial detail; focusing improves lateral resolution ONLY and never improves axial resolution.',
        'Never skip High-Level Disinfection on a transvaginal, transrectal, or TEE probe even when an intact disposable probe sheath was used.',
      ],
    },
    {
      id: 'spi-qr-03',
      unitId: SPI_UNITS[2].id,
      title: 'D3 Quick Reference: Receiver Functions, Scan Conversion, Frame Rate & Ultrasound Artifacts',
      formulas: [
        'Receiver Order (A-C-C-D-R): 1. Amplification (Gain) -> 2. Compensation (TGC) -> 3. Compression -> 4. Demodulation (AUTO/NOT adj!) -> 5. Reject',
        'Scan Converter Grayscale Depth: Number of Gray Shades = 2^n (4-bit=16, 6-bit=64, 8-bit=256 shades -> Contrast Resolution)',
        'Frame Rate & Temporal Resolution: FR = 77,000 / (Depth_cm × Lines_per_Frame × Transmit_Foci) · Frame Period = 1 / FR',
        'Tissue Harmonics: Second Harmonic Frequency = 2 × Fundamental f0 (generated nonlinearly IN TISSUE, not by crystal)',
        'Propagation Speed Error: Apparent Depth = True Depth × (1540 / c_actual) -> Slower (< 1540) = TOO DEEP; Faster (> 1540) = TOO SHALLOW',
      ],
      decisionRules: [
        'Compression, Zoom & Pre/Post: Narrow Dynamic Range = fewer grays = HIGH contrast; Pre-processing (LIVE only: TGC, Output Power, Write Zoom, Persistence) vs. Post-processing (FROZEN OK: Read Zoom, B-color/gray maps). Write Zoom rescans = sharper detail!',
        'Propagation & Attenuation Artifacts: Reverb = equally spaced lines; Comet tail = tight reverb (cholesterol/metal); Ring-down = gas resonance; Mirror = duplicate DEEPER across diaphragm; Shadow = high atten (stone/bone); Edge shadow = cyst refraction; Enhancement = low atten (fluid cyst).',
        'Beam & Timing Artifacts: Side (single)/Grating (array) lobes = lateral false echoes (fix: apodization, subdicing, THI); Slice thickness = out-of-plane cyst pseudosludge (1.5D/2D); Refraction = SIDE-BY-SIDE duplicate at same depth (rectus); Range ambiguity = high PRF -> plotted TOO SHALLOW (fix: lower PRF).',
      ],
      cautions: [
        'Multiple transmit focal zones divide frame rate by the number of foci (slashing temporal resolution); optimize Gain BEFORE Output Power to honor ALARA.',
        'Do not confuse Mirror Image (deeper axial copy) with Refraction Duplication (side-by-side copy at equal depth) or Range Ambiguity (deep echo misplaced too shallow).',
      ],
    },
    {
      id: 'spi-qr-04',
      unitId: SPI_UNITS[3].id,
      title: 'D4 Quick Reference: Hemodynamics, Doppler/Nyquist, QA Phantoms & Bioeffects / ALARA',
      formulas: [
        'Hemodynamics: Q = vA (Continuity) · R = 8Lη/(πr⁴) (Poiseuille: ½r -> 16× R!) · ΔP = 4v² (Modified Bernoulli) · Re = ρvD/η (> 2000 = Turbulent)',
        'Doppler Equation: f_D = (2 × f0 × v × cos θ) / 1540 (Audible kHz!) · cos(0°) = 1.0, cos(60°) = 0.50, cos(90°) = 0 (Keep vascular θ <= 60°!)',
        'Nyquist Limit: f_Nyquist = PRF / 2 (Hz) · Aliasing occurs when |f_D| > PRF / 2',
        'Mechanical Index (Cavitation): MI = Peak Negative Pressure (MPa) / √f (MHz) · FDA Diagnostic Limit: MI <= 1.9',
        'Thermal & FDA Exposure Caps: TI = Power / Power_for_1°C (TIS/TIB/TIC) · FDA Diagnostic Limit: ISPTA <= 720 mW/cm²',
      ],
      decisionRules: [
        'CW vs. PW & Aliasing Fixes: CW = 2 crystals (NO aliasing, NO range res); PW = 1 crystal (exact gate, ALIASES). Six Aliasing Fixes: ↑PRF/Scale, Shift Baseline, LOWER f0, ↓Depth, ↑Angle (<= 60°), or Switch to CW.',
        'Color, Power & Wall Filter: Color = PW + Autocorrelation (MEAN velocity, BART, bigger packet = better color / LOWER FR); Power = amplitude only (highest slow-flow sensitivity, NO alias, NO speed/direction); Wall Filter = high-pass (too high erases real slow venous/diastolic flow!).',
        'QA & ALARA Safety: Tissue-Equivalent Phantom = B-mode (1540 m/s + speckle); String/Flow Phantom = Doppler; Hydrophone = local pressure/PNP/MI; Radiation Force Balance = total watts; TIB = fetal bone (2nd/3rd tri); PW Doppler = highest SPTA -> use M-mode for 1st-trimester fetal heart rate!',
      ],
      cautions: [
        'Switching to a HIGHER-frequency probe worsens Doppler aliasing—ALWAYS lower f0 to shrink Doppler shift beneath the Nyquist limit.',
        'Lower frequency and higher peak negative pressure INCREASE Mechanical Index (MI = PNP/√f) and inertial cavitation hazard.',
      ],
    },
  ];

  const glossary = [
    { term: 'Longitudinal Mechanical Wave', definition: 'Ultrasound wave requiring an elastic medium in which particles oscillate parallel to beam propagation through alternating compressions and rarefactions.', unitId: SPI_UNITS[0].id },
    { term: 'Propagation Speed (1540 m/s)', definition: 'Velocity of sound determined strictly by the medium (stiffness dominates over density): Air 330 < Fat 1450 < Soft Tissue 1540 m/s (1.54 mm/µs) < Bone 4080 m/s.', unitId: SPI_UNITS[0].id },
    { term: 'SPTA Intensity', definition: 'Spatial Peak Temporal Average intensity—highest intensity across the beam averaged over transmit and receive time; primary descriptor correlated with tissue heating bioeffects.', unitId: SPI_UNITS[0].id },
    { term: 'Decibel (dB) Scale', definition: 'Logarithmic ratio expressing relative intensity changes (10·log10[I2/I1]): +3 dB doubles, -3 dB halves, +10 dB multiplies 10×, and -20 dB leaves 1% remaining.', unitId: SPI_UNITS[0].id },
    { term: 'Spatial Pulse Length (SPL)', definition: 'Physical distance occupied by one complete acoustic pulse (n × λ); fixed by crystal/medium, unaffected by depth, and directly determines axial resolution (SPL / 2).', unitId: SPI_UNITS[0].id },
    { term: 'Duty Factor (DF)', definition: 'Fraction of time the ultrasound system actively transmits sound (PD / PRP); 0.1%–1% in pulsed B-mode imaging, 100% in CW Doppler, decreasing as imaging depth increases.', unitId: SPI_UNITS[0].id },
    { term: 'Half-Value Layer (HVL)', definition: 'Thickness of tissue that attenuates ultrasound intensity by exactly 50% (-3 dB); equals 3 / α = 6 / f (cm) in soft tissue, shrinking at higher frequencies.', unitId: SPI_UNITS[0].id },
    { term: 'Acoustic Impedance (Z = ρc)', definition: 'Medium property equal to density times propagation speed (Rayls) governing reflection at normal incidence via IRC = [(Z2-Z1)/(Z2+Z1)]²; coupling gel eliminates >99.9% air loss.', unitId: SPI_UNITS[0].id },
    { term: 'Snell’s Law Refraction', definition: 'Bending of a transmitted ultrasound beam governed by sin(θ_t)/sin(θ_i) = c2/c1, occurring strictly when oblique incidence coincides with different tissue propagation speeds.', unitId: SPI_UNITS[0].id },
    { term: '13 µs/cm Range Equation', definition: 'Soft-tissue round-trip timing rule stating every 1 cm of reflector depth requires 13 µs of go-return travel time, capping maximum unambiguous PRF at 77,000 / Depth(cm).', unitId: SPI_UNITS[0].id },
    { term: 'PZT & Curie Point', definition: 'Lead Zirconate Titanate synthetic piezoelectric crystal (thickness λ/2) that loses permanent polarization if heated above its Curie point (~300°C–360°C), forbidding heat autoclaving.', unitId: SPI_UNITS[1].id },
    { term: 'Quarter-Wave Matching Layer', definition: 'Front-face transducer layer (thickness λ/4, impedance √[Z_PZT × Z_skin]) bridging acoustic impedance between PZT and skin via constructive interference.', unitId: SPI_UNITS[1].id },
    { term: 'Backing (Damping) Material', definition: 'Tungsten-loaded epoxy behind PZT that shortens pulse length for crisp axial resolution while lowering sensitivity, lowering Quality Factor, and widening frequency bandwidth.', unitId: SPI_UNITS[1].id },
    { term: 'Near Zone Length (Fresnel)', definition: 'Distance from transducer face to natural focus (NZL = D²f / 4c), where an unfocused circular beam narrows to D/2; larger diameter and higher frequency deepen NZL and cut divergence.', unitId: SPI_UNITS[1].id },
    { term: 'Axial vs. Lateral Resolution', definition: 'Axial (LARRD = SPL/2) separates front-to-back targets along the beam (constant with depth); Lateral (LATA = Beam Width) separates side-by-side targets (varies with depth, best at focus).', unitId: SPI_UNITS[1].id },
    { term: 'Phased Array Steering/Focusing', definition: 'Compact rib-friendly array firing all elements together via nanosecond time-delay ramps (slope steers toward last fired) and curves (outer first focuses) to sweep a sector electronically.', unitId: SPI_UNITS[1].id },
    { term: 'Dynamic Receive Focusing & Apodization', definition: 'Automatic continuous receive focusing across all depths with zero frame-rate cost; apodization tapers excitation voltage at array edges to suppress off-axis side and grating lobes.', unitId: SPI_UNITS[1].id },
    { term: 'Spaulding High-Level Disinfection', definition: 'CDC/AIUM standard classifying endocavitary probes (transvaginal, transrectal, TEE) as Semi-Critical, requiring a protective sheath PLUS full cleaning and High-Level Disinfection after every exam.', unitId: SPI_UNITS[1].id },
    { term: 'Five Receiver Functions (A-C-C-D-R)', definition: 'Mandatory signal-processing order: Amplification (Gain), Compensation (TGC), Compression (Dynamic Range), Demodulation (rectification + smoothing; NOT adjustable!), and Reject.', unitId: SPI_UNITS[2].id },
    { term: 'Write Zoom vs. Read Zoom', definition: 'Write Zoom (live preprocessing) rescans the ROI with denser scan lines and pixels for superior spatial resolution; Read Zoom (postprocessing) magnifies stored frozen pixels with no new detail.', unitId: SPI_UNITS[2].id },
    { term: 'Temporal Resolution (Frame Rate)', definition: 'Ability to track motion accurately via FR = 77,000 / (Depth × Lines × Foci); maximized by shallow depth, narrow sector, low line density, single focus, or M-mode.', unitId: SPI_UNITS[2].id },
    { term: 'Tissue Harmonic Imaging (THI)', definition: 'Nonlinear reception of 2×f0 second-harmonic waves generated inside tissue (not at the crystal), dramatically suppressing near-field clutter, reverberation, and weak side/grating lobes.', unitId: SPI_UNITS[2].id },
    { term: 'Propagation & Attenuation Artifacts', definition: 'Reverberation (equal lines), Comet Tail (tight metal/cholesterol), Ring-Down (gas resonance), Mirror (deeper copy), Speed Error (slow -> too deep), Shadowing, Edge Shadow, and Fluid Enhancement.', unitId: SPI_UNITS[2].id },
    { term: 'Range Ambiguity & Refraction Artifacts', definition: 'Range Ambiguity occurs when PRF is too high, placing deep reflectors too shallow (fix: lower PRF); Refraction Duplication places a side-by-side duplicate at equal depth.', unitId: SPI_UNITS[2].id },
    { term: 'Poiseuille, Continuity & Bernoulli Laws', definition: 'Hemodynamic triad: Poiseuille R ∝ Lη/r⁴ (half radius = 16× resistance), Continuity Q = vA (stenosis accelerates flow), and Modified Bernoulli ΔP = 4v² (static pressure drops in stenotic jet).', unitId: SPI_UNITS[3].id },
    { term: 'Doppler Shift & Cosine Angle', definition: 'Audible kHz shift f_D = 2·f0·v·cos(θ)/c where cos(0°)=1, cos(60°)=0.5, and cos(90°)=0; vascular Doppler angles stay <= 60° to prevent severe velocity overestimation.', unitId: SPI_UNITS[3].id },
    { term: 'Nyquist Limit & Aliasing', definition: 'Maximum measurable PW/Color Doppler shift equal to PRF / 2; exceeding it causes spectral wraparound or color flip, remedied by raising PRF, shifting baseline, lowering f0, shallowing depth, or CW.', unitId: SPI_UNITS[3].id },
    { term: 'Color vs. Power Doppler & Wall Filter', definition: 'Color uses autocorrelation for mean velocity/direction (bigger packet lowers FR); Power maps RBC amplitude for peak slow-flow sensitivity with no aliasing or direction; high-pass wall filter removes clutter.', unitId: SPI_UNITS[3].id },
    { term: 'QA Phantoms & Hydrophone', definition: 'Tissue-equivalent phantom tests B-mode dead zone, resolution, calibration, and sensitivity; String/Flow phantoms test Doppler; Hydrophone measures local PNP/MI; Radiation Force Balance measures watts.', unitId: SPI_UNITS[3].id },
    { term: 'Thermal Index, Mechanical Index & ALARA', definition: 'ODS safety metrics: TI (TIS soft, TIB fetal bone, TIC cranial), MI = PNP/√f (FDA <= 1.9; inertial vs. stable cavitation), FDA SPTA <= 720 mW/cm², and ALARA (Gain before Output Power, M-mode in 1st tri).', unitId: SPI_UNITS[3].id },
  ];

  const misconceptionRemediationPlaybooks = [
    {
      id: 'spi-pb-01',
      unitId: SPI_UNITS[0].id,
      title: 'Eliminating Decibel, Round-Trip Attenuation, Depth-vs-Pulse & Snell Refraction Traps',
      misconception: 'Thinking higher frequency raises sound speed, treating -6 dB as 1/6, thinking deeper scanning lengthens PD/SPL, or forgetting the factor of 2 in round-trip attenuation and range math.',
      remediationSteps: [
        'Lock source vs. medium rules: T=1/f (source only); c=1540 m/s soft tissue (medium only; stiffness dominates -> bone 4080 fastest, air 330 slowest); λ=1.54/f mm (both).',
        'Audit pulsed depth & dB math: Depth UP -> PRP UP, PRF DOWN, DF DOWN (PD & SPL never change!); dB add while factors multiply (-9 dB = 1/8; -20 dB = 1/100).',
        'Verify round-trip & interfaces: Go-return = 13 µs/cm (Max PRF = 77,000/Depth); Round-trip atten = 0.5 × f × 2d; Normal reflection needs Z1≠Z2, whereas Refraction needs oblique + c1≠c2.',
      ],
      practiceItemIds: [...byTopic('1.1').slice(0, 2), ...byTopic('1.2').slice(0, 1), ...byTopic('1.3').slice(0, 1), ...byTopic('1.4').slice(0, 1), ...byTopic('1.5').slice(0, 1)],
    },
    {
      id: 'spi-pb-02',
      unitId: SPI_UNITS[1].id,
      title: 'Mastering PZT vs. Matching Layer Fractions, Damping Trade-Offs & Axial vs. Lateral Focusing',
      misconception: 'Swapping λ/2 (PZT) with λ/4 (matching layer), claiming heavy damping raises Q-factor, expecting small crystals to diverge less, or using transmit focus to sharpen axial resolution.',
      remediationSteps: [
        'Lock crystal stack & damping: PZT = λ/2 (f0 = c/2t; Curie point forbids autoclaving!); Matching = λ/4; Z order PZT > Match > Gel > Skin; Backing -> short SPL, WIDE BW, LOW Q, lower sensitivity.',
        'Separate beam geometry & axes: NZL = D²f/(4c) -> Bigger D & Higher f = deeper focus + LESS far-zone divergence; Axial (LARRD) = SPL/2 (constant w/ depth); Lateral (LATA) = Beam Width (focus improves ONLY lateral!).',
        'Master arrays & HLD: Linear/Convex = subgroup firing (dead element = vertical dropout line); Phased = ALL fire with ns delays (dead element = steering/focus loss); Endocavitary = Sheath + HLD ALWAYS.',
      ],
      practiceItemIds: [...byTopic('2.1').slice(0, 2), ...byTopic('2.2').slice(0, 1), ...byTopic('2.3').slice(0, 2), ...byTopic('2.5').slice(0, 1)],
    },
    {
      id: 'spi-pb-03',
      unitId: SPI_UNITS[2].id,
      title: 'Zero-Error Receiver Sequence, Dynamic Range Contrast, Pre/Post Zoom & Frame Rate Trade-Offs',
      misconception: 'Assuming Demodulation is operator-adjustable, thinking wide dynamic range means high contrast, confusing Read vs. Write Zoom, or expecting multi-focus to keep frame rate unchanged.',
      remediationSteps: [
        'Drill A-C-C-D-R & contrast: Amplification -> Compensation (TGC) -> Compression -> Demodulation (AUTO, NOT adjustable!) -> Reject; Narrow Dynamic Range = HIGH contrast; Wide = LOW contrast (more grays; 2^n shades).',
        'Split Pre vs. Post: Pre (LIVE ONLY) = TGC, Power, Write Zoom (rescans -> sharper detail!), Persistence; Post (FROZEN OK) = Read Zoom (magnifies old pixels), Gray/B-color maps.',
        'Solve Frame Rate cleanly: FR = 77,000 / (Depth × Lines × Foci); Multi-focus divides FR by N; Tissue Harmonics = 2×f0 born IN TISSUE (cuts near-field clutter and side lobes).',
      ],
      practiceItemIds: [...byTopic('3.1').slice(0, 2), ...byTopic('3.2').slice(0, 2), ...byTopic('3.3').slice(0, 2)],
    },
    {
      id: 'spi-pb-04',
      unitId: SPI_UNITS[2].id,
      title: 'Separating Every Ultrasound Artifact — Mirror vs. Refraction vs. Speed Error vs. Range Ambiguity',
      misconception: 'Reversing slow-speed displacement direction, confusing deeper axial Mirror Image with side-by-side Refraction Duplication, or raising PRF to fix Range Ambiguity.',
      remediationSteps: [
        'Lock direction rules: Slow speed (< 1540 m/s, fat/silicone) -> TOO DEEP; Fast speed (> 1540) -> TOO SHALLOW; Mirror Image = DEEPER across curved diaphragm; Refraction = SIDE-BY-SIDE at SAME depth (rectus).',
        'Separate bright & dark artifacts: Reverberation = equal parallel lines; Comet Tail = tight metal/cholesterol reverb; Ring-Down = gas-bubble resonance; Shadow = high-atten stone/bone; Enhancement = low-atten fluid cyst.',
        'Fix beam & timing artifacts: Side/Grating lobes -> Apodization/Subdicing/THI; Slice-thickness pseudosludge -> 1.5D/2D elevational focus; Range Ambiguity (too shallow) -> LOWER PRF (deeper scale)!',
      ],
      practiceItemIds: [...byTopic('3.4').slice(0, 3), ...byTopic('3.5').slice(0, 3)],
    },
    {
      id: 'spi-pb-05',
      unitId: SPI_UNITS[3].id,
      title: 'Conquering Poiseuille r⁴, Bernoulli Pressure Drops, Doppler Angles & Nyquist Aliasing Fixes',
      misconception: 'Thinking blood pressure rises inside a stenosis, scanning vessels at 90° or > 60°, raising frequency to cure aliasing, or confusing Color Doppler autocorrelation with spectral FFT.',
      remediationSteps: [
        'Nail hemodynamic math: Poiseuille R ∝ 1/r⁴ (half radius -> 16× resistance!); Continuity Q = vA (half radius = 4× velocity); Bernoulli ΔP = 4v² (static pressure DROPS in stenosis!); Reynolds > 2000 = turbulent.',
        'Lock Doppler angle & modes: f_D = 2f0v·cos(θ)/1540; cos(0°)=1, cos(60°)=0.5, cos(90°)=0 (keep vascular θ <= 60°); CW = 2 crystals (no alias, no range); PW = 1 crystal (exact gate, aliases).',
        'Execute all 6 aliasing fixes: Nyquist = PRF/2; Fix by ↑PRF/scale, shifting baseline, LOWERING f0, shallowing depth, increasing angle (<= 60°), or switching to CW; beware wall filter erasing slow venous flow.',
      ],
      practiceItemIds: [...byTopic('4.1').slice(0, 2), ...byTopic('4.2').slice(0, 2), ...byTopic('4.3').slice(0, 2)],
    },
    {
      id: 'spi-pb-06',
      unitId: SPI_UNITS[3].id,
      title: 'Mastering QA Metrology Devices, TIS/TIB/TIC Selection, Mechanical Index & ALARA Exposure',
      misconception: 'Claiming higher frequency raises Mechanical Index, monitoring TIS instead of TIB in third-trimester bone scanning, confusing hydrophones with force balances, or using PW Doppler for 1st-trimester fetal heart rate.',
      remediationSteps: [
        'Match QA tools cleanly: Tissue-Equivalent Phantom (1540 m/s + speckle) = B-mode dead zone/resolution/calibration/sensitivity; String/Flow Phantom = Doppler; Hydrophone = local PNP/MI; Radiation Force Balance = total watts.',
        'Lock Bioeffects math & limits: MI = PNP / √f <= 1.9 (LOW frequency + HIGH PNP = max cavitation!); Stable cavitation = oscillation/microstreaming vs. Inertial = violent collapse/shockwaves; FDA SPTA <= 720 mW/cm².',
        'Apply ALARA clinically: Optimize Receiver Gain BEFORE Output Power; monitor TIS (early soft tissue), TIB (2nd/3rd-tri ossified bone), TIC (cranial); prefer M-mode over high-SPTA PW Doppler in 1st trimester.',
      ],
      practiceItemIds: [...byTopic('4.4').slice(0, 3), ...byTopic('4.5').slice(0, 3)],
    },
  ];

  const constructedResponseWorkshops = [
    {
      id: 'spi-ws-01-acoustic-physics-pulsed-range',
      title: 'Workshop 1: Acoustic Wave Math, Pulsed Timing, Round-Trip Attenuation & Interface Calculations',
      chapterId: 'spi-ch-01',
      unitId: SPI_UNITS[0].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'During a clinical physics calibration lab, you analyze four pulse-echo soft-tissue measurements (c = 1,540 m/s = 1.54 mm/µs): (1) A 5.0 MHz transducer emits 3-cycle pulses with a Pulse Repetition Period of 500 µs; (2) A beam starts at 200 mW/cm² and attenuates round-trip off a liver mass located 4.0 cm deep at 5.0 MHz; (3) A normal-incidence beam strikes an interface between Tissue A (Z1 = 1.5 MRayls) and Tissue B (Z2 = 4.5 MRayls); and (4) A deep abdominal echo returns 156 µs after pulse emission. Compute every wave, intensity, reflection, and depth metric.',
      stimulus: '5.0 MHz, 3 cycles, PRP 500 µs | 200 mW/cm² round-trip 4.0 cm depth at 5.0 MHz | Normal Z1=1.5 vs Z2=4.5 MRayls | Echo return time 156 µs.',
      taskParts: [
        'Calculate Period (T), Wavelength (λ), Pulse Duration (PD), Spatial Pulse Length (SPL), PRF, and Duty Factor (%) for the 5.0 MHz pulsed beam.',
        'Compute exact round-trip path length, total attenuation in dB, remaining intensity in mW/cm², and the 5.0 MHz soft-tissue Half-Value Layer (HVL).',
        'Calculate the Intensity Reflection Coefficient (IRC %), Intensity Transmission Coefficient (ITC %), reflector depth from 156 µs, and maximum unambiguous PRF at that depth.',
      ],
      planningFrame: [
        { step: '1. Wave & Pulsed Parameters', guidance: 'T = 1/5.0 = 0.20 µs; λ = 1.54/5.0 = 0.308 mm; PD = 3 × 0.20 = 0.60 µs; SPL = 3 × 0.308 = 0.924 mm; PRF = 1 / 0.0005 s = 2,000 Hz (2 kHz); DF = (0.60 / 500) × 100 = 0.12%.' },
        { step: '2. Round-Trip Atten & HVL', guidance: 'Round-trip path = 2 × 4.0 cm = 8.0 cm! Total Atten = 0.5 × 5.0 × 8.0 = 20 dB (-20 dB = 1/100 remaining!). Remaining intensity = 200 / 100 = 2.0 mW/cm². HVL = 3 / (0.5 × 5.0) = 3 / 2.5 = 1.2 cm.' },
        { step: '3. IRC/ITC & 13 µs/cm Range', guidance: 'IRC = [(4.5 - 1.5) / (4.5 + 1.5)]² = (3/6)² = 0.25 = 25% reflected; ITC = 100% - 25% = 75% transmitted! Depth = 156 / 13 = 12.0 cm; Max unambiguous PRF = 77,000 / 12.0 = 6,416.7 Hz (~6.42 kHz).' },
      ],
      sampleOutline: [
        'Wave & Pulsed Math: At 5.0 MHz in soft tissue, Period T = 0.20 µs and Wavelength λ = 1.54 / 5.0 = 0.308 mm. Three cycles yield Pulse Duration PD = 0.60 µs and Spatial Pulse Length SPL = 0.924 mm. A 500 µs PRP corresponds to PRF = 2,000 Hz (2.0 kHz) and Duty Factor = 0.60 / 500 = 0.0012 (0.12%).',
        'Round-Trip Attenuation & HVL: Travelling to a 4.0 cm mass and back covers 8.0 cm total path length; at α = 0.5 × 5.0 = 2.5 dB/cm, round-trip attenuation totals 2.5 × 8.0 = 20 dB. Because -20 dB reduces intensity to 1/100 (1%), the initial 200 mW/cm² falls to 2.0 mW/cm². One Half-Value Layer (-3 dB) equals 3 / 2.5 = 1.2 cm.',
        'Impedance Reflection & Range Equation: At normal incidence, IRC = [(4.5 - 1.5)/(4.5 + 1.5)]² = 25% reflected and ITC = 75% transmitted. Using the 13 µs/cm go-return rule, an echo arriving at 156 µs sits at 156 / 13 = 12.0 cm depth, capping maximum unambiguous PRF at 77,000 / 12 = 6,417 Hz.',
      ],
      commonPitfalls: [
        'Using one-way 4.0 cm instead of round-trip 8.0 cm for attenuation (giving -10 dB instead of -20 dB) or forgetting to square the impedance ratio in IRC.',
        'Dividing 156 µs by 6.5 instead of 13 µs/cm, which falsely doubles the calculated reflector depth to 24 cm.',
      ],
      successCriteria: [
        'T = 0.20 µs, λ = 0.308 mm, PD = 0.60 µs, SPL = 0.924 mm, PRF = 2,000 Hz, and DF = 0.12% are exact.',
        'Round-trip path 8.0 cm, 20 dB loss, 2.0 mW/cm² remaining, and HVL = 1.2 cm are exact.',
        'IRC = 25%, ITC = 75%, Depth = 12.0 cm, and Max PRF ≈ 6,417 Hz are exact.',
      ],
    },
    {
      id: 'spi-ws-02-transducer-beam-resolution-care',
      title: 'Workshop 2: Transducer Design, Near-Zone Focusing, Spatial Resolution Optimization & Probe Disinfection',
      chapterId: 'spi-ch-02',
      unitId: SPI_UNITS[1].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'You are troubleshooting four transducer and image-resolution scenarios in an ultrasound department: (1) A 4.0 MHz PZT crystal (sound speed 4.0 mm/µs) is paired with a matching layer (sound speed 2.4 mm/µs) and heavy tungsten-epoxy backing yielding 2-cycle pulses and a 2.0 MHz bandwidth; (2) An unfocused 8.0 mm circular crystal operates at 4.0 MHz in soft tissue; (3) Two small 0.6 mm thyroid microcalcifications lie 0.5 mm apart front-to-back along the beam while two cysts at 7 cm depth appear blurred side-by-side and partially filled with low-level haze on a 1D linear probe; and (4) A transvaginal phased-convex endocavitary probe completes a pelvic exam inside an intact disposable latex sheath. Resolve all four scenarios.',
      stimulus: '4.0 MHz PZT (c=4.0), match (c=2.4), 2 cycles, BW 2.0 MHz | 8.0 mm unfocused disc at 4.0 MHz | 0.5 mm axial calcifications + 7 cm blurred cysts | TV probe w/ intact sheath.',
      taskParts: [
        'Calculate exact PZT thickness (λ/2), matching layer thickness (λ/4), Quality Factor (Q), and Axial Resolution (LARRD) in soft tissue, and state whether the two 0.5 mm axial microcalcifications resolve separately.',
        'Calculate the unfocused Near Zone Length (NZL) in cm and beam diameter at 1 NZL and 2 NZL, and explain how increasing diameter or frequency alters far-zone divergence.',
        'Specify exact beamforming remedies for the side-by-side lateral blur and cystic haze at 7 cm depth, plus mandatory CDC/AIUM Spaulding reprocessing steps for the transvaginal probe.',
      ],
      planningFrame: [
        { step: '1. PZT, Matching, Q & Axial Res', guidance: 'PZT thick = c / (2f) = 4.0 / 8.0 = 0.50 mm! Matching thick = c / (4f) = 2.4 / 16.0 = 0.15 mm! Q = f0 / BW = 4.0 / 2.0 = 2.0 (low Q, wide BW). Soft-tissue λ = 1.54 / 4.0 = 0.385 mm -> SPL = 2 × 0.385 = 0.77 mm -> Axial Res = 0.77 / 2 = 0.385 mm. Because 0.385 mm < 0.50 mm separation, YES—the two microcalcifications resolve cleanly!' },
        { step: '2. NZL & Beam Width', guidance: 'NZL = (D² × f) / (4 × c) = (64 × 4.0) / (4 × 1.54) = 256 / 6.16 = 41.6 mm = 4.16 cm! Width at 1 NZL (4.16 cm) = D/2 = 4.0 mm; Width at 2 NZL (8.32 cm) = D = 8.0 mm. Larger D and higher f lengthen NZL and REDUCE far-zone divergence!' },
        { step: '3. Lateral/Elevational & HLD', guidance: 'Move electronic transmit focal zone directly to 7 cm (and ensure Dynamic Receive Focus + Apodization are active) to narrow lateral beam width at 7 cm; switch to a 1.5D/2D array or scan at elevational focus to thin slice-thickness pseudosludge haze. TV probe = Spaulding SEMI-CRITICAL -> inspect lens/cable for cracks, remove sheath, clean gel thoroughly, and perform FULL High-Level Disinfection (NEVER heat autoclave -> Curie point; NEVER low-level wipes alone!).' },
      ],
      sampleOutline: [
        'Transducer & Axial Math: At 4.0 MHz, PZT thickness (λ/2) equals 4.0 / (2 × 4.0) = 0.50 mm, quarter-wave matching layer thickness equals 2.4 / (4 × 4.0) = 0.15 mm, and Quality Factor Q = 4.0 / 2.0 = 2.0. In soft tissue, 2-cycle SPL equals 0.77 mm, yielding Axial Resolution = 0.385 mm—finer than the 0.50 mm separation so both microcalcifications display distinctly.',
        'Near Zone & Beam Geometry: Near Zone Length equals (8² × 4.0) / (4 × 1.54) = 4.16 cm, where unfocused beam diameter shrinks to D/2 = 4.0 mm before expanding back to D = 8.0 mm at 2 NZL (8.32 cm). Increasing crystal diameter or frequency deepens NZL and reduces far-zone divergence.',
        'Resolution & Spaulding Reprocessing: To sharpen 7 cm side-by-side margins, position the transmit focal zone at 7 cm (leveraging automatic Dynamic Receive Focusing with zero frame-rate cost) and apply 1.5D elevational focusing to eliminate slice-thickness cystic haze. Under CDC/AIUM Spaulding Semi-Critical rules, the transvaginal probe must be stripped of its sheath, cleaned, inspected for housing/cable cracks, and subjected to full High-Level Disinfection (never low-level wipes and never heat autoclaving above the PZT Curie point).',
      ],
      commonPitfalls: [
        'Forgetting the factor of 4 in matching layer thickness (λ/4) or claiming 0.385 mm axial resolution fails to separate 0.50 mm targets.',
        'Skipping High-Level Disinfection on the transvaginal probe because the disposable sheath appeared intact.',
      ],
      successCriteria: [
        'PZT = 0.50 mm, Matching = 0.15 mm, Q = 2.0, Axial Res = 0.385 mm (resolves 0.50 mm targets) are exact.',
        'NZL = 4.16 cm, Focus Width = 4.0 mm, and 2 NZL Width = 8.0 mm are exact.',
        'Transmit focus at 7 cm + 1.5D elevational focus + full Spaulding Semi-Critical HLD (no autoclave) are exact.',
      ],
    },
    {
      id: 'spi-ws-03-instrumentation-framerate-artifacts',
      title: 'Workshop 3: Receiver Optimization, Temporal Frame Rate Budgeting & Multi-Artifact Differential',
      chapterId: 'spi-ch-03',
      unitId: SPI_UNITS[2].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'On a busy abdominal and echocardiography shift, you evaluate four instrumentation and artifact problems: (1) An 8-bit B-mode abdominal exam looks uniformly washed out with low contrast and progressively darker far-field liver, while the operator wants to magnify a tiny live lesion without losing detail; (2) A cardiac scan runs at 11.0 cm depth with 70 scan lines and 1 transmit focus, and a trainee toggles on 2 transmit foci; (3) A midline transverse pelvic scan over the rectus abdominis displays TWO identical side-by-side gestational sacs at 6 cm depth, while a liver scan shows a second identical hemangioma deeper across the curved diaphragm; and (4) A deep 13 cm target is scanned at a PRF allowing only 10 cm unambiguous depth, while a silicone breast implant (c = 1,000 m/s, 5 cm thick) displaces the posterior chest wall. Solve all four cases.',
      stimulus: '8-bit low-contrast dark far-field + live zoom | 11 cm, 70 lines, 1 -> 2 foci | Rectus side-by-side sacs + deeper diaphragm hemangioma | 13 cm target at 10 cm max depth + 5 cm silicone implant.',
      taskParts: [
        'State the 8-bit grayscale capacity, specify exact receiver adjustments (TGC, Dynamic Range, Gain vs. Power) and zoom selection (Write vs. Read) for Case 1, and identify which receiver step cannot be adjusted.',
        'Calculate exact Frame Rate (Hz) and Frame Period (ms) at 1 focus versus 2 transmit foci in Case 2, and list three console changes to maximize temporal resolution.',
        'Diagnose all four artifacts in Cases 3 and 4, compute the exact apparent depth for BOTH the Range Ambiguity target and the silicone chest wall, and state how to resolve Range Ambiguity.',
      ],
      planningFrame: [
        { step: '1. Receiver, Bits & Write Zoom', guidance: '8-bit = 2^8 = 256 gray shades! Boost far-field TGC sliders to fix deep attenuation (keep Output Power low per ALARA!), NARROW Compression/Dynamic Range to boost contrast, and apply live WRITE ZOOM (preprocessing rescan -> more lines & pixels, sharper detail; Read Zoom only magnifies frozen pixels!). Demodulation (rectification + smoothing) is NOT operator-adjustable!' },
        { step: '2. Frame Rate & Temporal Res', guidance: '1 focus: FR = 77,000 / (11.0 × 70 × 1) = 77,000 / 770 = 100 Hz (T_frame = 10.0 ms)! Adding a 2nd transmit focus halves FR to 50 Hz (T_frame = 20.0 ms)! Boost temporal res via shallow depth, narrow sector width, single transmit focus, lower line density, or M-mode.' },
        { step: '3. Four-Artifact Differential', guidance: 'Side-by-side sacs under rectus abdominis = REFRACTION DUPLICATION (oblique fat-muscle bend -> same depth; fix by shifting probe off midline!). Deeper hemangioma across diaphragm = MIRROR IMAGE (curved specular reflector -> copy appears deeper!). 13 cm target at 10 cm max depth = RANGE AMBIGUITY -> plotted TOO SHALLOW at 13 - 10 = 3.0 cm (fix: LOWER PRF / deeper scale!). 5 cm silicone (1,000 m/s < 1,540) = PROPAGATION SPEED ERROR -> plotted TOO DEEP at 5 × (1540/1000) = 7.7 cm!' },
      ],
      sampleOutline: [
        'Receiver & Scan Conversion: An 8-bit scan converter displays 2^8 = 256 shades of gray. Brighten the far field with far-field TGC sliders (adjusting Receiver Gain before Output Power per ALARA), narrow Dynamic Range/Compression to increase black-and-white contrast, and apply live Write Zoom (preprocessing) to rescan the lesion with denser pixels and scan lines; Demodulation remains automatic and non-adjustable.',
        'Frame Rate Budgeting: At 11.0 cm depth and 70 lines with 1 transmit focus, FR = 77,000 / (11 × 70) = 100 Hz (10.0 ms/frame). Activating 2 transmit focal zones doubles pulses per line, halving Frame Rate to 50 Hz (20.0 ms/frame). Temporal resolution is maximized by reducing depth, narrowing sector width, using 1 focus, lowering line density, or switching to M-mode.',
        'Artifact Differential & Apparent Depths: Side-by-side gestational sacs below the rectus abdominis represent Refraction Duplication (equal depth; scan obliquely off midline), whereas the deeper duplicate hemangioma across the diaphragm is a Mirror Image artifact. The 13 cm reflector imaged at a 10 cm unambiguous PRF suffers Range Ambiguity and appears too shallow at 13 - 10 = 3.0 cm (resolved by LOWERING PRF / increasing depth scale). Behind the 5 cm silicone implant (c = 1,000 m/s), Propagation Speed Error displaces the chest wall too deep to 5 × (1540 / 1000) = 7.7 cm.',
      ],
      commonPitfalls: [
        'Widening Dynamic Range to raise contrast (wide dynamic range LOWERS contrast!) or raising PRF to fix Range Ambiguity (raising PRF worsens it!).',
        'Swapping Mirror Image (deeper axial) with Refraction (side-by-side same depth) or plotting the slow silicone chest wall too shallow instead of 7.7 cm too deep.',
      ],
      successCriteria: [
        '256 shades, far-field TGC, narrowed Dynamic Range, live Write Zoom, and non-adjustable Demodulation are exact.',
        '100 Hz (10 ms) at 1 focus and 50 Hz (20 ms) at 2 foci are mathematically exact.',
        'Refraction Duplication, Mirror Image, Range Ambiguity at 3.0 cm (fix: lower PRF), and Speed Error at 7.7 cm are exact.',
      ],
    },
    {
      id: 'spi-ws-04-doppler-hemodynamics-qa-alara',
      title: 'Workshop 4: Stenotic Hemodynamics, Doppler Aliasing Resolution, QA Metrology & ALARA Bioeffects',
      chapterId: 'spi-ch-04',
      unitId: SPI_UNITS[3].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'During a vascular, echocardiography, and safety audit, solve four quantitative clinical scenarios: (1) A focal femoral artery plaque cuts lumen radius in half (from 4 mm to 2 mm) where baseline pre-stenotic velocity is 0.50 m/s, while a cardiac valve jet measures 3.0 m/s; (2) A 5.0 MHz PW Doppler beam interrogates 0.77 m/s blood flow at 0° while system PRF is set to 8,000 Hz; (3) Monthly QA shows a widening superficial Dead Zone on a tissue-equivalent phantom and an engineer prepares to verify Doppler velocity accuracy and Mechanical Index PNP; and (4) A 26-week fetal scan runs at 4.0 MHz with Peak Negative Pressure 2.4 MPa while a separate 8-week first-trimester exam needs fetal heart rate documentation. Deliver complete calculations and clinical safety decisions.',
      stimulus: 'Radius 4->2 mm (v1=0.50 m/s) & 3.0 m/s jet | 5.0 MHz, 0.77 m/s, 0°, PRF 8 kHz | Dead zone + Doppler/MI QA tools | 4.0 MHz PNP 2.4 MPa (26-wk) & 8-wk FHR.',
      taskParts: [
        'Calculate the Poiseuille resistance multiplier, stenotic velocity via Continuity, and Modified Bernoulli pressure gradient for the 3.0 m/s jet, and state how static pressure shifts inside the stenosis.',
        'Compute exact Doppler shift (f_D) and Nyquist Limit at PRF 8,000 Hz, determine whether aliasing occurs, and specify four immediate remedies (plus why raising frequency fails).',
        'Identify the exact QA instruments for Doppler accuracy vs. PNP/MI, calculate Mechanical Index (compared against the FDA 1.9 ceiling), and select the proper Thermal Index (26 weeks) and ALARA mode for 8-week fetal heart rate.',
      ],
      planningFrame: [
        { step: '1. Hemodynamics Math', guidance: 'Halving radius (r/2) multiplies Poiseuille resistance by 2^4 = 16-fold! Area drops to 1/4 -> Continuity quadruples velocity: v2 = 0.50 × 4 = 2.00 m/s! Modified Bernoulli for 3.0 m/s jet: ΔP = 4 × 3² = 36 mmHg (and static pressure DROPS locally inside the stenosis by energy conservation!).' },
        { step: '2. Doppler & Aliasing Audit', guidance: 'f_D = (2 × 5,000,000 × 0.77 × cos 0°) / 1540 = 7,700,000 / 1540 = 5,000 Hz (5.0 kHz)! Nyquist Limit = PRF / 2 = 8,000 / 2 = 4,000 Hz! Because 5,000 Hz > 4,000 Hz -> YES, ALIASING OCCURS! Remedies: Increase PRF (> 10 kHz), shift baseline down, switch to LOWER-frequency probe (e.g., 3 MHz), decrease depth, tilt angle toward 60° (cos 60° = 0.5 -> 2,500 Hz!), or switch to CW Doppler. Raising f0 increases f_D and worsens aliasing!' },
        { step: '3. QA Tools, MI & ALARA', guidance: 'Doppler accuracy = String Phantom or Flow Phantom; local PNP/MI = Hydrophone (Radiation Force Balance measures total watts). MI = 2.4 / √4.0 = 2.4 / 2.0 = 1.20 (<= 1.9 FDA cap!). At 26 weeks with ossified fetal bone, monitor TIB (Thermal Index for Bone)! For 8-week embryonic FHR, use M-MODE (never routine high-SPTA PW Doppler!), keep dwell short, and adjust Receiver Gain BEFORE Output Power!' },
      ],
      sampleOutline: [
        'Hemodynamic Calculations: Halving vessel radius increases Poiseuille vascular resistance 16-fold (2^4) and quarters cross-sectional area, quadrupling velocity via Continuity from 0.50 m/s to 2.00 m/s while static lateral pressure drops inside the narrowing. For the 3.0 m/s cardiac jet, Modified Bernoulli yields ΔP = 4 × 3.0² = 36 mmHg.',
        'Doppler & Aliasing Resolution: At 5.0 MHz, 0.77 m/s, and 0°, f_D = (2 × 5,000,000 × 0.77 × 1.0) / 1,540 = 5,000 Hz, exceeding the 4,000 Hz Nyquist Limit (8,000 / 2) and causing spectral wraparound aliasing. Eliminate aliasing by raising PRF above 10 kHz, shifting the baseline, lowering operating frequency f0, reducing depth, increasing angle toward 60° (cutting f_D to 2,500 Hz), or switching to CW Doppler (raising frequency would worsen aliasing).',
        'QA Metrology & ALARA Safety: Doppler accuracy is verified with a String or Flow Phantom while local Peak Negative Pressure is measured via a calibrated Hydrophone (Radiation Force Balance measures total power). Mechanical Index equals 2.4 / √4.0 = 1.20 (safely under the 1.9 FDA limit). Monitor TIB during the 26-week fetal exam over ossified bone, and document the 8-week embryonic heart rate with low-SPTA M-mode rather than PW Doppler while optimizing Receiver Gain before Output Power.',
      ],
      commonPitfalls: [
        'Multiplying Poiseuille resistance by 2 or 4 instead of 16 (r⁴), or forgetting the factor of 2 in the Doppler shift equation.',
        'Choosing TIS instead of TIB at 26 weeks gestation, or using PW Spectral Doppler for routine 8-week embryonic heart rate.',
      ],
      successCriteria: [
        '16× Poiseuille resistance, 2.00 m/s stenotic velocity, and 36 mmHg Bernoulli gradient are exact.',
        'f_D = 5,000 Hz > Nyquist 4,000 Hz (aliasing confirmed) and four valid remedies are exact.',
        'String/Flow phantom, Hydrophone, MI = 1.20 (<= 1.9), TIB at 26 weeks, and M-mode ALARA at 8 weeks are exact.',
      ],
    },
  ];

  const flashcards = [
    { id: 'spi-fc-01', unitId: SPI_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State Period, Wavelength in soft tissue, Propagation Speed order, and which parameters are set by source vs. medium.', back: 'T = 1/f (source only); c = 1540 m/s = 1.54 mm/µs (medium only; stiffness dominates: Air 330 < Fat 1450 < Soft 1540 < Bone 4080); λ = 1.54/f mm (both source and medium; higher f = shorter λ).' },
    { id: 'spi-fc-02', unitId: SPI_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Recall Amplitude-Power-Intensity scaling, the Spatial-Temporal Intensity ranking, and key Decibel shortcuts.', back: 'Power ∝ A² and Intensity = Power / Area (half diameter = 4× intensity); SPTP > Im > SPPA > SPTA (bioeffects heating!) > SATA; +3 dB = 2×, -3 dB = 1/2, +6 dB = 4×, +10 dB = 10×, -20 dB = 1%.' },
    { id: 'spi-fc-03', unitId: SPI_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Explain how increasing imaging depth changes PD, SPL, PRP, PRF, and Duty Factor in pulsed ultrasound.', back: 'Increasing imaging depth lengthens listening time: PRP INCREASES, PRF DECREASES, and Duty Factor (PD/PRP, normally 0.1%–1% vs. CW 100%) DECREASES, while PD (n/f) and SPL (nλ) remain UNCHANGED.' },
    { id: 'spi-fc-04', unitId: SPI_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State the soft-tissue attenuation formula, Half-Value Layer (HVL), dominant mechanism, and Rayleigh scattering law.', back: 'Soft-tissue α = 0.5 × f dB/cm -> Total Atten = 0.5 × f × path (use 2d for round-trip!); HVL (-3 dB) = 3/α = 6/f cm; Absorption (heat) is #1 cause; Rayleigh scattering from RBCs scales with f⁴.' },
    { id: 'spi-fc-05', unitId: SPI_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State Acoustic Impedance, Normal Reflection IRC, Snell’s Law Refraction conditions, and the 13 µs/cm Range Rule.', back: 'Z = ρc; Normal IRC = [(Z2-Z1)/(Z2+Z1)]² (IRC+ITC=100%; gel removes >99.9% air loss); Refraction needs oblique incidence + c1≠c2 (c2>c1 bends away); 13 µs/cm round-trip; Max PRF = 77,000/Depth(cm).' },
    { id: 'spi-fc-06', unitId: SPI_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Contrast PZT vs. Matching Layer thickness, Curie Point, impedance ladder, and Backing Material trade-offs.', back: 'PZT = λ/2 (f0 = c/2t; never autoclave -> Curie point depolarization); Matching = λ/4 (Z: PZT > Match > Gel > Skin); Backing shortens SPL (better axial res) -> WIDE bandwidth, LOW Q-factor, lower sensitivity.' },
    { id: 'spi-fc-07', unitId: SPI_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State Near Zone Fresnel Length, unfocused beam widths at face/1 NZL/2 NZL, and how diameter/frequency alter divergence.', back: 'NZL = D²f/(4c) = D²/(4λ); Unfocused width = D at face, D/2 at 1 NZL (focus), and D at 2 NZL; LARGER crystal diameter and HIGHER frequency deepen NZL and REDUCE far-zone Fraunhofer divergence.' },
    { id: 'spi-fc-08', unitId: SPI_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Differentiate Axial (LARRD), Lateral (LATA), and Elevational resolution across formulas, depth behavior, and console controls.', back: 'Axial (LARRD) = SPL/2 = 0.77×n/f mm (along beam, constant w/ depth, short pulse/high f); Lateral (LATA) = Beam Width (side-by-side, best at focal depth); Elevational = slice thickness (1.5D/2D fixes).' },
    { id: 'spi-fc-09', unitId: SPI_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Compare Linear Sequential, Curvilinear, Phased, Annular, and 1.5D/2D Matrix arrays and crystal-failure artifacts.', back: 'Linear (rect) & Convex (blunted sector) fire subgroups (dead crystal = vertical dropout line); Phased (small cardiac sector) fires ALL with ns delays (erratic steering on failure); Annular = concentric rings (mech steer); 2D = 3D/4D.' },
    { id: 'spi-fc-10', unitId: SPI_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Define Electronic Steering vs. Focusing delays, Dynamic Receive Focus, Apodization, and Spaulding Endocavitary HLD.', back: 'Slope delay steers toward LAST fired; Curve delay focuses (outer first); Dynamic Receive Focus is automatic with ZERO frame-rate penalty; Apodization tapers edge voltage (cuts lobes); Endocavitary = Sheath + High-Level Disinfection.' },
    { id: 'spi-fc-11', unitId: SPI_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'List the 5 Receiver Functions in order, note the non-adjustable step, and explain Output Power vs. Gain and Dynamic Range.', back: 'A-C-C-D-R: Amplification (Gain), Compensation (TGC), Compression (Dynamic Range), Demodulation (rectify+smooth, NOT adjustable!), Reject. Optimize Gain before Output Power (ALARA); Narrow Dynamic Range = HIGH contrast.' },
    { id: 'spi-fc-12', unitId: SPI_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Compute grayscale bit depth (2^n) and distinguish Pre- vs. Post-Processing, Write vs. Read Zoom, and Persistence.', back: 'Gray shades = 2^n (6-bit=64, 8-bit=256); Pre = LIVE only (TGC, Power, Write Zoom rescanning for sharper detail, Persistence); Post = FROZEN OK (Read Zoom magnifying old pixels, B-color/gray maps); Persistence blurs motion.' },
    { id: 'spi-fc-13', unitId: SPI_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State the Frame Rate equation, M-mode temporal advantage, Tissue Harmonic origin, and Shear-Wave Elastography.', back: 'FR = 77,000 / (Depth × Lines × Foci) (multi-focus divides FR by N; M-mode has highest temporal resolution); Tissue Harmonics = 2×f0 created nonlinearly IN TISSUE (cuts clutter/side lobes); Shear waves move faster in stiffer tissue.' },
    { id: 'spi-fc-14', unitId: SPI_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Differentiate Reverberation, Comet Tail, Ring-Down, Mirror Image, Speed Error, Shadowing, Edge Shadow, and Enhancement.', back: 'Reverb = equal lines; Comet = tight reverb (cholesterol/metal); Ring-Down = gas resonance; Mirror = deeper copy across diaphragm; Slow c (<1540) -> TOO DEEP; Shadow = high-atten stone; Edge = cyst bend; Enhance = low-atten fluid.' },
    { id: 'spi-fc-15', unitId: SPI_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Contrast Side/Grating Lobes, Slice Thickness, Refraction Duplication, and Range Ambiguity plus their exact remedies.', back: 'Side(single)/Grating(array) lobes = off-axis lateral echoes (fix: apodization/subdicing/THI); Slice thickness = out-of-plane cyst pseudosludge (1.5D); Refraction = SIDE-BY-SIDE same depth; Range Ambiguity = high PRF -> TOO SHALLOW (↓PRF).' },
    { id: 'spi-fc-16', unitId: SPI_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Recall Poiseuille’s r⁴ Law, Continuity Q = vA, Modified Bernoulli ΔP = 4v², Reynolds turbulence, and Hydrostatic pressure.', back: 'R ∝ Lη/r⁴ (half radius = 16× resistance!); Q = vA (half radius = 1/4 area = 4× velocity); ΔP = 4v² (static pressure DROPS in stenosis!); Re > 2000 = turbulent; Standing hydrostatic = +100 mmHg ankle, -30 mmHg head, 0 supine.' },
    { id: 'spi-fc-17', unitId: SPI_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Write the Doppler Shift equation, key cosine angles, CW vs. PW trade-offs, and Spectral Broadening causes.', back: 'f_D = 2·f0·v·cos(θ)/1540 (audible kHz; cos 0°=1, cos 60°=0.5, cos 90°=0; keep vascular <= 60°); CW = 2 crystals (NO alias, NO range); PW = 1 crystal (exact gate, ALIASES); Turbulence (or high gain/big gate) fills spectral window.' },
    { id: 'spi-fc-18', unitId: SPI_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State Nyquist Limit, all six Aliasing fixes, Color Autocorrelation vs. Power Doppler, and Wall Filter pitfalls.', back: 'Nyquist = PRF/2; Fix aliasing: ↑PRF, shift baseline, ↓f0, ↓depth, ↑angle(<=60°), or CW; Color = PW autocorrelation (MEAN v; bigger packet = lower FR); Power = slow-flow sensitivity, NO alias, NO direction/speed; High wall filter erases slow flow.' },
    { id: 'spi-fc-19', unitId: SPI_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Match QA instruments: Tissue-Equivalent Phantom, String/Flow Phantom, Hydrophone, and Radiation Force Balance.', back: 'Tissue-Equivalent Phantom (1540 m/s + speckle) = B-mode dead zone, axial/lateral res, vert/horiz calibration, sensitivity, grayscale; String/Flow Phantom = Doppler accuracy; Hydrophone = local PNP/MI; Radiation Force Balance = total watts.' },
    { id: 'spi-fc-20', unitId: SPI_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Summarize Thermal Index (TIS/TIB/TIC), Mechanical Index (MI), Cavitation types, FDA limits, and ALARA priorities.', back: 'TIS (soft/1st tri), TIB (fetal bone 2nd/3rd tri), TIC (cranial); MI = PNP/√f <= 1.9 (low f raises MI!); Stable = oscillate vs. Inertial = violent collapse; FDA SPTA <= 720 mW/cm²; ALARA = Gain before Power, M-mode (not PW) for 1st-tri FHR.' },
  ];

  const memoryAids = [
    {
      id: 'spi-aid-01',
      unitId: SPI_UNITS[0].id,
      title: 'D1 Memory Anchor: "1540 m/s Soft · λ=1.54/f · ±3 dB=2×/½ · Depth↑=PRF↓/DF↓ · 0.5×f×2d · 13 µs/cm"',
      content: 'Stiffness dominates speed (Air 330 < Fat 1450 < Soft 1540 < Bone 4080). SPTP > SPPA > SPTA (heating!) > SATA. Normal reflection needs Z1≠Z2; Refraction needs oblique + c1≠c2 (faster c2 bends away). Max PRF = 77,000 / Depth(cm).',
    },
    {
      id: 'spi-aid-02',
      unitId: SPI_UNITS[1].id,
      title: 'D2 Memory Anchor: "PZT=λ/2 · Match=λ/4 · Backing=Wide BW/Low Q · LARRD=SPL/2 · LATA=Width · TV/TR/TEE=HLD"',
      content: 'NZL = D²f/(4c) -> Bigger D & Higher f = deeper focus + less divergence (Width at 1 NZL = D/2). Focusing sharpens ONLY lateral res; Dynamic Receive Focus = 0 FR cost; Apodization tapers outer voltage; NEVER autoclave PZT (Curie point).',
    },
    {
      id: 'spi-aid-03',
      unitId: SPI_UNITS[2].id,
      title: 'D3 Memory Anchor: "A-C-C-D-R (Demod Auto!) · Write=Live/Sharp · FR=77k/(D×L×F) · Slow=Deep · RangeAmbig=Shallow"',
      content: 'Narrow Dynamic Range = HIGH contrast; Shades = 2^n (8-bit=256). Tissue Harmonics = 2×f0 born IN TISSUE. Mirror = deeper across diaphragm vs. Refraction = side-by-side at same depth; Ring-down = gas resonance vs. Comet tail = tight reverb.',
    },
    {
      id: 'spi-aid-04',
      unitId: SPI_UNITS[3].id,
      title: 'D4 Memory Anchor: "½r=16×R & 4×v · ΔP=4v² · cos60°=0.5 · Nyquist=PRF/2 · MI=PNP/√f≤1.9 · SPTA≤720 · Gain>Power"',
      content: 'Static pressure DROPS in stenosis; Reynolds > 2000 = turbulent. Fix aliasing: ↑PRF, shift baseline, ↓f0, ↓depth, CW. Color = autocorrelation (mean v); Power = slow flow, no alias/direction. TIB = fetal bone; use M-mode (not PW) in 1st tri.',
    },
  ];

  const topicDiagnosticRoutes = SPI_TOPICS.map((t) => {
    const unit = SPI_UNITS.find((u) => u.id === t.unitId);
    return {
      topicId: t.id,
      topicLabel: t.label,
      unitId: t.unitId,
      chapterId: `spi-ch-0${unit.number}`,
      itemIds: byTopic(t.id),
      recommendedThreshold: 0.75,
    };
  });

  const studySessionPlans = Array.from({ length: 10 }, (_, idx) => {
    const uIdx = Math.floor(idx / 2.5);
    const ch = chapters[Math.min(uIdx, chapters.length - 1)];
    const startSec = (idx % 2) * 2;
    const secSlice = ch.sections.slice(startSec, startSec + 3);
    const topicIds = SPI_TOPICS.filter((t) => t.unitId === ch.unitId).slice(startSec, startSec + 3).map((t) => t.id);
    const targetItems = items.filter((it) => topicIds.includes(it.topicId)).slice(0, 15);
    return {
      id: `spi-session-${String(idx + 1).padStart(2, '0')}`,
      title: `Session ${idx + 1}: ${ch.title.replace(/^Chapter \d+: /, '')} — Block ${(idx % 2) + 1}`,
      unitId: ch.unitId,
      chapterId: ch.id,
      estimatedMinutes: 35,
      topicIds,
      practiceItemIds: targetItems.map((it) => it.id),
      goal: `Complete ${secSlice.map((s) => s.heading).join(' & ')} and score >= 75% on 15 targeted ARDMS SPI items.`,
    };
  });

  const spacedReviewPlans = SPI_UNITS.map((u, idx) => ({
    id: `spi-spaced-d${idx + 1}`,
    unitId: u.id,
    chapterId: chapters[idx].id,
    title: `Spaced Review — ${u.shortLabel}`,
    intervalsDays: [1, 3, 7, 14, 30],
    flashcardIds: flashcards.filter((f) => f.unitId === u.id).map((f) => f.id),
    checkpointItemIds: items.filter((it) => it.domainId === u.id).slice(0, 15).map((it) => it.id),
  }));

  const unitReviewRoutes = SPI_UNITS.map((u, idx) => ({
    id: `spi-unit-route-${idx + 1}`,
    unitId: u.id,
    chapterId: chapters[idx].id,
    title: `Domain ${idx + 1} Complete Review: ${u.shortLabel}`,
    quickReferenceId: quickReference[idx].id,
    memoryAidId: memoryAids[idx].id,
    diagramId: `spi-diag-0${idx + 1}-${['acoustic-physics-tissue', 'transducers-resolution', 'instrumentation-artifacts', 'doppler-qa-bioeffects'][idx]}`,
    itemIds: items.filter((it) => it.domainId === u.id).map((it) => it.id),
  }));

  const reviewLadders = [
    {
      id: 'spi-ladder-foundation',
      title: 'Ladder 1: Core Ultrasound Physics — Waves, PZT, Receiver & Doppler Basics (50 Items)',
      level: 'Foundation',
      itemIds: items.filter((it) => it.difficulty === 'easy').slice(0, 50).map((it) => it.id),
    },
    {
      id: 'spi-ladder-applied',
      title: 'Ladder 2: Applied Quantitative Physics — dB, Pulsed/Range, NZL/LARRD, Frame Rate & Bernoulli (60 Items)',
      level: 'Applied',
      itemIds: items.filter((it) => it.difficulty === 'medium').slice(0, 60).map((it) => it.id),
    },
    {
      id: 'spi-ladder-mastery',
      title: 'Ladder 3: Multi-Step Clinical Optimization — Artifacts, Aliasing Triage, QA & ALARA Safety (45 Items)',
      level: 'Exam Readiness',
      itemIds: items.filter((it) => it.difficulty === 'hard' || it.difficulty === 'medium').slice(0, 45).map((it) => it.id),
    },
  ];

  const practiceForms = [0, 1, 2].map((fIdx) => {
    const formItems = [];
    for (const u of SPI_UNITS) {
      const uItems = items.filter((it) => it.domainId === u.id);
      formItems.push(...uItems.slice(fIdx * 25, fIdx * 25 + 25));
    }
    return {
      id: `spi-form-${fIdx + 1}`,
      title: `ARDMS SPI Timed Practice Form ${fIdx + 1} (100 Items · 120 Min)`,
      timeLimitMinutes: 120,
      itemCount: formItems.length,
      itemIds: formItems.map((it) => it.id),
    };
  });

  return {
    quickReference,
    glossary,
    misconceptionRemediationPlaybooks,
    constructedResponseWorkshops,
    flashcards,
    memoryAids,
    topicDiagnosticRoutes,
    studySessionPlans,
    spacedReviewPlans,
    unitReviewRoutes,
    reviewLadders,
    practiceForms,
  };
}

module.exports = { buildArdmsSpiStudyLayers };
