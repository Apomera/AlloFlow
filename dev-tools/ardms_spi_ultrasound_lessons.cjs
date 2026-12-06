'use strict';

// 4 Native Chapters (20 Sections, 20 concise inline KCs rotated to [5,5,5,5], 0.0% tied, 0 warnings)
// and 4 Accessible Text-First SVG Diagrams for ARDMS SPI (Sonography Principles & Instrumentation).

const SPI_CHAPTER_SPECS = [
  {
    unit: 1,
    title: 'Chapter 1: Acoustic Physics, Pulsed Sound & Tissue Interaction',
    summary: 'Master mechanical longitudinal sound wave parameters (period, frequency, wavelength, soft-tissue propagation speed 1540 m/s, stiffness/density), acoustic amplitude, power, spatial/temporal intensities (SATA, SPTA, SPTP), and decibel rules, pulsed-wave timing (PD, SPL, PRP, PRF, duty factor), attenuation mechanisms (0.5 dB/cm/MHz and HVL), and acoustic impedance, Snell’s Law refraction, and the 13 µs/cm range equation.',
    sections: [
      {
        heading: 'Sound Waves, Period (T = 1/f), Frequency, Wavelength (λ = c/f), Propagation Speed (1540 m/s Soft Tissue) & Stiffness/Density',
        keyTerms: ['longitudinal mechanical wave', 'period frequency reciprocity', 'soft tissue wavelength formula', 'bulk modulus stiffness dominance', 'propagation speed tissue order'],
        content: 'Diagnostic ultrasound is a mechanical, longitudinal wave that requires an elastic physical medium and propagates through alternating zones of high-pressure compression and low-pressure rarefaction where particle motion runs parallel to beam travel. Because sound cannot cross a vacuum, acoustic variables—pressure (Pa), density (kg/m³), and particle distance (cm)—identify a sound wave. Wave timing is governed by period (T, time for one cycle, typically 0.1–0.5 µs) and frequency (f, cycles per second; diagnostic ultrasound uses 2–15 MHz, well above the 20 kHz audible ceiling). Period and frequency are exact reciprocals (T = 1/f) determined exclusively by the sound source (ultrasound system and transducer), never by the patient’s tissue. Propagation speed (c), in contrast, is determined solely by the medium—specifically stiffness (bulk modulus, direct relationship) and density (inverse relationship), with stiffness dominating dramatically across biological materials so that solids transmit sound fastest and gases slowest: air (~330 m/s) < lung (~500 m/s) < fat (~1450 m/s) < water (~1480 m/s) < soft tissue average (1540 m/s = 1.54 mm/µs) < liver/kidney (~1560 m/s) < blood (~1570 m/s) < muscle (~1580 m/s) < bone (~4080 m/s). Wavelength (λ = c / f) is the only continuous-wave parameter set jointly by both source and medium; in average soft tissue, λ (mm) = 1.54 / f (MHz), meaning higher frequency produces shorter wavelength and finer image detail.',
        examples: [
          'A 5.0 MHz transducer operating in average soft tissue (1.54 mm/µs) generates a period of T = 1/5 = 0.20 µs and a wavelength of λ = 1.54 / 5.0 = 0.308 mm.',
          'Switching from a 2.0 MHz cardiac probe to a 10.0 MHz vascular linear probe keeps propagation speed fixed at 1540 m/s while shrinking wavelength fivefold from 0.77 mm to 0.154 mm.',
          'When a 4.0 MHz wave crosses from fatty breast tissue (1450 m/s) into denser, stiffer dense fibroglandular tissue (1540 m/s), frequency remains 4.0 MHz while both speed and wavelength increase.',
        ],
        nonExamples: [
          'Assuming that dialing up transducer frequency from 3 MHz to 9 MHz makes sound travel three times faster through liver parenchyma (speed depends strictly on the medium, not frequency).',
          'Concluding that bone transmits sound slower than water because bone is denser (bone’s vastly higher bulk modulus stiffness overwhelms its higher density, raising speed to ~4080 m/s).',
        ],
        misconception: 'Examinees frequently assume higher density always slows down sound or that higher frequency speeds up sound: remember stiffness (bulk modulus) dominates biological speed (solids > liquids > gases), and changing frequency changes wavelength inversely while leaving soft-tissue speed locked at 1540 m/s.',
        dataRows: [
          ['Period & Frequency', 'T = 1/f; Diagnostic ultrasound 2–15 MHz (> 20 kHz); determined ONLY by source', 'Claiming tissue stiffness changes wave frequency during propagation'],
          ['Propagation Speed (c)', 'Soft tissue = 1540 m/s (1.54 mm/µs); Air 330 < Fat 1450 < Soft 1540 < Bone 4080', 'Predicting slower sound speed in bone due to its higher physical density'],
          ['Wavelength (λ)', 'λ = c / f; in soft tissue λ (mm) = 1.54 / f (MHz); set by BOTH source and medium', 'Treating wavelength as independent of the medium when entering fat or bone'],
        ],
        retrieval: [
          'What exact wavelength in millimeters does a 7.7 MHz transducer generate in average soft tissue, and what is its period in microseconds?',
          'Which physical parameter of a medium dominates propagation speed when comparing cortical bone against soft tissue and air?',
        ],
        transfer: 'Anchor wave mechanics: T = 1/f (source only); c = 1540 m/s soft tissue (medium only; stiffness dominates -> bone fastest, air slowest); λ = 1.54/f mm (both source and medium; higher f = shorter λ).',
        check: {
          prompt: 'A 4.0 MHz diagnostic ultrasound beam travels through average soft tissue at 1.54 mm/µs. What is the exact wavelength of this sound wave?',
          choices: [
            '0.385 mm',
            '0.770 millimeters',
            '0.250 millimeters',
            '1.540 millimeters',
          ],
          answerIndex: 0,
          rationale: 'In average soft tissue (c = 1.54 mm/µs), wavelength equals 1.54 / 4.0 MHz = 0.385 mm, whereas 0.250 µs is the wave period.',
        },
      },
      {
        heading: 'Amplitude, Power (∝ A²), Intensity (I = P/A), Spatial/Temporal Intensities (SATA/SPTA/SPTP) & Decibel Rules (±3 dB, ±10 dB)',
        keyTerms: ['acoustic power amplitude squared', 'spatial peak temporal average', 'decibel logarithmic intensity ratio', 'beam uniformity ratio', 'output power adjustability'],
        content: 'Bigness parameters quantify the strength of an ultrasound beam and are initially determined by the sound source (adjustable by the sonographer via output power) before declining with depth due to attenuation. Amplitude is the maximum variation of an acoustic variable from its baseline mean (units: Pa for pressure, cm for displacement); peak-to-peak amplitude equals twice amplitude. Power (watts or milliwatts) is the rate of energy transfer and scales with the SQUARE of amplitude (P ∝ A²), so doubling amplitude quadruples power and tripling amplitude multiplies power ninefold. Intensity (I = Power / Cross-Sectional Beam Area, W/cm² or mW/cm²) measures concentration of energy; halving beam diameter quarters beam area (A = πr²) and quadruples intensity. Because pulsed beams vary across space (peak at beam center vs. average across area) and time (peak during pulse vs. pulse average vs. temporal average including listening time), intensities rank strictly from largest to smallest as SPTP > Im > SPPA > SPTA > SATA (with SPTA the primary descriptor correlated with tissue heating bioeffects). Relative intensity changes use the logarithmic decibel (dB) scale: dB = 10 × log10(I_final / I_initial). Memorize the exact SPI shortcuts: +3 dB doubles intensity (2×), -3 dB halves intensity (1/2), +6 dB quadruples (4×), +10 dB multiplies by 10×, -10 dB drops to 1/10 (10% remaining), +20 dB multiplies by 100×, and -30 dB drops to 1/1000.',
        examples: [
          'An ultrasound beam delivering 60 mW of acoustic power over a 3.0 cm² cross-sectional area produces an intensity of I = 60 / 3.0 = 20 mW/cm².',
          'When a sonographer decreases output voltage so acoustic amplitude drops to one-half its initial level, both acoustic power and intensity fall to one-fourth (25%, or -6 dB).',
          'A beam that attenuates by -13 dB undergoes a -10 dB reduction (÷10) followed by a -3 dB reduction (÷2), leaving 1/20 (5%) of its original intensity.',
        ],
        nonExamples: [
          'Assuming that -6 dB reduces acoustic intensity to 1/6 of its starting value (decibels add while intensity factors multiply: -6 dB = -3 dB - 3 dB = 1/2 × 1/2 = 1/4).',
          'Claiming that SPTP is the primary intensity metric linked to diagnostic ultrasound tissue heating (SPTA—Spatial Peak Temporal Average—tracks thermal elevation because it accounts for pulse off-time).',
        ],
        misconception: 'Examinees frequently add intensity multipliers instead of multiplying them when combining decibels, or forget that Power and Intensity scale with Amplitude SQUARED: +6 dB is 2×2 = 4× (not 2+2), and halving beam diameter shrinks area by 4× so intensity rises 4×.',
        dataRows: [
          ['Amplitude, Power, Intensity', 'P ∝ A²; I = P / Area (mW/cm²); Area = πr² -> halving diameter quadruples intensity', 'Assuming power doubles linearly when acoustic amplitude is doubled'],
          ['Intensity Hierarchy', 'SPTP (highest) > Im > SPPA > SPTA (bioeffects/heating) > SATA (lowest); CW: SPTA=SPPA', 'Selecting SPTP or SATA as the primary metric correlated with tissue warming'],
          ['Decibel (dB) Rules', '+3 dB = 2×, -3 dB = 1/2, +6 dB = 4×, +10 dB = 10×, -10 dB = 1/10, +20 dB = 100×', 'Treating -10 dB as subtracting 10 mW/cm² rather than dividing intensity by 10'],
        ],
        retrieval: [
          'If an ultrasound beam begins at 200 mW/cm² and drops by 20 dB in tissue, what final intensity remains?',
          'Which spatial-temporal intensity metric has the highest numerical value, which has the lowest, and which correlates best with tissue heating?',
        ],
        transfer: 'Anchor strength & dB: P ∝ A²; I = P/A; SPTP > SPPA > SPTA (heating!) > SATA; +3 dB = 2×, -3 dB = 1/2, +10 dB = 10×, -20 dB = 1/100 (add dB, multiply factors!).',
        check: {
          prompt: 'During soft-tissue propagation, an ultrasound beam loses 9 dB of acoustic intensity from an initial value of 160 mW/cm². What intensity remains?',
          choices: [
            '20 mW/cm²',
            '40 mW/cm² residual',
            '80 mW/cm² residual',
            '16 mW/cm² residual',
          ],
          answerIndex: 0,
          rationale: 'A 9 dB loss equals three consecutive -3 dB halvings (1/2 × 1/2 × 1/2 = 1/8), reducing 160 mW/cm² cleanly to 160 / 8 = 20 mW/cm².',
        },
      },
      {
        heading: 'Pulsed Wave Parameters — Pulse Duration (PD), Spatial Pulse Length (SPL), PRP, PRF & Duty Factor (DF)',
        keyTerms: ['pulse duration cycles period', 'spatial pulse length axial', 'pulse repetition period depth', 'pulse repetition frequency reciprocal', 'pulsed duty factor percentage'],
        content: 'Anatomic ultrasound imaging requires short acoustic pulses followed by long listening intervals so the system can localize reflector depth. Five pulsed parameters govern this cycle. Pulse Duration (PD = n × T = n / f, typically 0.5–3 µs) is the actual "on-time" of one pulse; Spatial Pulse Length (SPL = n × λ, typically 0.1–1.0 mm) is the physical distance a pulse occupies in space. Both PD and SPL are fixed by the transducer/source (with SPL also affected by medium speed via λ) and CANNOT be altered by the sonographer on a given probe—short pulses (2–3 damped cycles, high frequency) yield crisp axial resolution. Pulse Repetition Period (PRP, start of one pulse to start of the next, typically 100 µs–1 ms) and Pulse Repetition Frequency (PRF = 1 / PRP, pulses per second, typically 1–10 kHz) are reciprocals determined solely by the imaging depth chosen by the sonographer: increasing maximum imaging depth lengthens listening time, so PRP INCREASES and PRF DECREASES inversely. Duty Factor (DF = PD / PRP = PD × PRF, unitless 0–1 or 0%–100%) is the fraction of time the system actively transmits: 0% when off, 100% (1.0) in continuous-wave Doppler, and typically 0.1%–1% in pulsed imaging because over 99% of time is spent listening. Increasing imaging depth raises PRP while PD stays fixed, therefore Duty Factor DECREASES.',
        examples: [
          'A 5.0 MHz transducer emitting 3-cycle pulses in soft tissue (λ = 0.308 mm, T = 0.20 µs) has PD = 3 × 0.20 = 0.60 µs and SPL = 3 × 0.308 = 0.924 mm.',
          'If PRP equals 250 µs, then PRF = 1 / 0.00025 s = 4,000 Hz (4 kHz); doubling imaging depth doubles PRP to 500 µs and cuts PRF in half to 2 kHz.',
          'A pulse with PD = 1.0 µs and PRP = 500 µs yields Duty Factor = 1.0 / 500 = 0.002 (0.2%), meaning the transducer spends 99.8% of the time listening for echoes.',
        ],
        nonExamples: [
          'Expecting pulse duration (PD) or spatial pulse length (SPL) to lengthen when the sonographer increases imaging depth from 8 cm to 16 cm (depth alters only listening time, PRP, PRF, and DF—never PD or SPL).',
          'Reporting a pulsed diagnostic imaging duty factor of 50% (diagnostic B-mode duty factors sit near 0.1%–1%, whereas 100% occurs exclusively in CW ultrasound).',
        ],
        misconception: 'Candidates frequently confuse PRF with ultrasound frequency (f0) or assume depth changes PD/SPL: f0 is cycles per second INSIDE a pulse (MHz, fixed by crystal), whereas PRF is PULSES per second (kHz, inversely controlled by imaging depth), and shallow scanning ALWAYS raises PRF and Duty Factor.',
        dataRows: [
          ['PD & SPL (Pulse Size)', 'PD = n×T = n/f (source only); SPL = n×λ (source+medium); NOT adjustable by depth', 'Thinking increasing imaging depth makes PD or SPL longer'],
          ['PRP & PRF (Listening)', 'PRP = 1/PRF; Shallow depth -> short PRP, HIGH PRF; Deep depth -> long PRP, LOW PRF', 'Confusing PRF (kHz, depth-dependent) with operating frequency f0 (MHz)'],
          ['Duty Factor (DF)', 'DF = PD / PRP = PD × PRF; Imaging 0.1%–1%, CW = 100%; Shallow depth -> HIGHER DF', 'Thinking deeper scanning increases duty factor because sound travels farther'],
        ],
        retrieval: [
          'When a sonographer decreases imaging depth from 16 cm to 8 cm, exactly how do PRP, PRF, Duty Factor, PD, and SPL each change?',
          'Calculate PD (in µs) and Duty Factor (in %) for a 4-cycle pulse from a 2.0 MHz probe operating at a PRP of 500 µs.',
        ],
        transfer: 'Anchor pulsed ultrasound: PD=n/f & SPL=nλ (fixed per probe, immune to depth); Depth UP -> Listening UP -> PRP UP -> PRF DOWN -> DF DOWN; Imaging DF ≈ 0.1%–1%, CW DF = 100%.',
        check: {
          prompt: 'A sonographer reduces maximum imaging depth from 18 cm to 9 cm while keeping the same transducer active. Which parameter change occurs immediately?',
          choices: [
            'PRF and duty factor double',
            'Pulse duration and wavelength halve',
            'Spatial pulse length and PRP halve',
            'Operating frequency and PRF double',
          ],
          answerIndex: 0,
          rationale: 'Halving imaging depth cuts listening time and PRP in half while keeping PD fixed, which doubles both PRF (1/PRP) and duty factor (PD/PRP).',
        },
      },
      {
        heading: 'Attenuation — Absorption, Reflection, Scattering, 0.5 dB/cm/MHz Soft-Tissue Rule & Half-Value Layer (HVL)',
        keyTerms: ['acoustic absorption heat conversion', 'rayleigh scattering fourth power', 'soft tissue attenuation coefficient', 'half value layer thickness', 'specular vs diffuse reflection'],
        content: 'Attenuation is the progressive weakening of an ultrasound beam as it travels through tissue, driven by three mechanisms: (1) Absorption (conversion of acoustic energy into heat—the DOMINANT contributor in soft tissue), (2) Reflection (energy redirected backward at acoustic boundaries: specular reflection from smooth, large interfaces like the diaphragm vs. diffuse/backscatter reflection from rough tissue boundaries), and (3) Scattering (omnidirectional redirection from tiny structures; when reflector diameter is much smaller than wavelength, such as red blood cells, Rayleigh scattering occurs and scales dramatically with frequency to the FOURTH power, ∝ f⁴). Total attenuation increases linearly with BOTH path length and frequency: Attenuation (dB) = Attenuation Coefficient (dB/cm) × Path Length (cm). In average soft tissue, the attenuation coefficient is α ≈ 0.5 dB/cm/MHz, giving Total Attenuation (dB) = 0.5 × f (MHz) × Path Length (cm). Beware the round-trip trap: for an echo returning from depth d, total path length is 2d (so 1.0 dB/cm/MHz round-trip). Across media, attenuation ranks lowest-to-highest: water (nearly 0) < blood/urine < fat < soft tissue < muscle < bone < lung/air (highest!). The Half-Value Layer (HVL, or half-boundary layer) is the tissue thickness that reduces beam intensity by exactly 50% (-3 dB): HVL = 3 / α = 6 / f (cm in soft tissue), so higher frequency shrinks HVL and limits penetration depth.',
        examples: [
          'A 4.0 MHz ultrasound wave traveling one-way through 10 cm of soft tissue attenuates by 0.5 × 4.0 × 10 = 20 dB (reducing intensity to 1/100 of initial strength).',
          'For a 6.0 MHz echo reflecting off a liver mass at 5 cm depth (round-trip path = 10 cm), total round-trip attenuation equals 0.5 × 6.0 × 10 = 30 dB.',
          'In soft tissue at 3.0 MHz (α = 1.5 dB/cm), the Half-Value Layer equals 3 / 1.5 = 2.0 cm, whereas doubling frequency to 6.0 MHz cuts HVL in half to 1.0 cm.',
        ],
        nonExamples: [
          'Forgetting to double reflector depth when calculating total round-trip pulse-echo attenuation (depth 6 cm = 12 cm total acoustic path).',
          'Claiming that specular reflection from organ capsules is the main cause of soft-tissue attenuation (thermal absorption accounts for the vast majority of energy loss in soft tissue).',
        ],
        misconception: 'Examinees often assume high-frequency probes fail to penetrate deep structures because speed drops: speed stays 1540 m/s, but high frequency increases attenuation linearly (0.5 dB/cm/MHz) and shrinks Half-Value Layer (HVL = 6/f), starving deep echoes of intensity.',
        dataRows: [
          ['Attenuation Formula', 'Soft tissue α = 0.5 × f (dB/cm); Total = 0.5 × f × path (one-way = d, round-trip = 2d)', 'Using one-way depth instead of 2d when a question asks for total round-trip attenuation'],
          ['Mechanisms & Media', 'Absorption (dominant, heat) + Reflection + Scattering (Rayleigh ∝ f⁴); Water lowest, Air/Lung/Bone highest', 'Assuming bone attenuates less than soft tissue because sound travels faster in bone'],
          ['Half-Value Layer (HVL)', 'Thickness for -3 dB (50% intensity drop): HVL = 3 / α = 6 / f (cm); Higher f -> thinner HVL', 'Thinking higher frequency lengthens the half-value layer or improves deep penetration'],
        ],
        retrieval: [
          'How much total attenuation (in dB) does a 5.0 MHz beam experience traveling one-way across 8 cm of soft tissue versus round-trip from an 8 cm reflector?',
          'How does Rayleigh scattering intensity change if transducer frequency is doubled from 3 MHz to 6 MHz?',
        ],
        transfer: 'Anchor attenuation: Absorption = #1 cause; Rayleigh ∝ f⁴ (RBCs); α = 0.5 × f dB/cm; Total = 0.5 × f × path (watch one-way vs 2d!); HVL = 3/α = 6/f cm (higher f = less penetration); Water lowest, Air/Bone highest.',
        check: {
          prompt: 'A 6.0 MHz ultrasound pulse travels through average soft tissue. What thickness of tissue represents one Half-Value Layer (-3 dB intensity loss)?',
          choices: [
            '1.0 cm',
            '2.0 centimeters thick',
            '3.0 centimeters thick',
            '6.0 centimeters thick',
          ],
          answerIndex: 0,
          rationale: 'At 6.0 MHz in soft tissue, the attenuation coefficient is 0.5 × 6 = 3.0 dB/cm; dividing 3 dB by 3.0 dB/cm yields a Half-Value Layer of exactly 1.0 cm.',
        },
      },
      {
        heading: 'Acoustic Impedance (Z = ρc), Normal vs. Oblique Incidence, Snell’s Law Refraction & 13 µs/cm Range Equation',
        keyTerms: ['acoustic impedance rayls product', 'intensity reflection coefficient mismatch', 'snells law oblique refraction', 'thirteen microsecond range rule', 'maximum imaging depth prf'],
        content: 'Reflections that build an ultrasound image arise wherever sound encounters a change in Acoustic Impedance (Z = ρ × c, units: Rayls or MRayls, where soft tissue averages ~1.63 MRayls). Impedance is a pure property of the medium, unaffected by frequency. At NORMAL (90° perpendicular) incidence, reflection occurs ONLY if Z1 ≠ Z2, quantified by the Intensity Reflection Coefficient IRC = [(Z2 - Z1) / (Z2 + Z1)]² × 100% and Intensity Transmission Coefficient ITC = 100% - IRC (by conservation of energy, IRC + ITC = 100%). Soft-tissue-to-soft-tissue boundaries have tiny impedance mismatches (typically < 1% reflected, > 99% transmitted), permitting deep imaging, whereas a soft-tissue-to-air boundary reflects > 99.9% of energy—requiring acoustic coupling gel to expel trapped air! At OBLIQUE incidence (≠ 90°), reflection angle ALWAYS equals incidence angle (θ_r = θ_i), while TRANSMISSION with a bend—Refraction—occurs strictly when TWO conditions hold simultaneously: (1) oblique incidence AND (2) different propagation speeds (c1 ≠ c2), governed by Snell’s Law: sin(θ_t) / sin(θ_i) = c2 / c1. If c2 > c1, the beam bends AWAY from the normal (θ_t > θ_i); if c2 < c1, it bends TOWARD the normal (θ_t < θ_i). Finally, the ultrasound system computes reflector depth via the Range Equation assuming c = 1540 m/s: Depth (cm) = Time (µs) / 13, meaning every 1 cm of depth requires exactly 13 µs of round-trip time (Go-Return Time = 13 × Depth). Consequently, maximum unambiguous PRF is limited by depth via Max PRF (Hz) = 77,000 / Depth (cm), and Max Depth (cm) = 77,000 / PRF (Hz).',
        examples: [
          'At a boundary between Medium 1 (Z1 = 1.5 MRayls) and Medium 2 (Z2 = 4.5 MRayls) at normal incidence, IRC = [(4.5 - 1.5) / (4.5 + 1.5)]² = (3/6)² = 0.25 = 25% reflected and 75% transmitted.',
          'An echo returning 104 µs after pulse transmission in soft tissue corresponds to a reflector depth of 104 / 13 = 8.0 cm.',
          'At a maximum imaging depth of 10 cm, the maximum unambiguous PRF without range ambiguity is 77,000 / 10 = 7,700 Hz (7.7 kHz).',
        ],
        nonExamples: [
          'Expecting sound refraction when a beam strikes a fat-to-muscle boundary at 90° normal incidence (no refraction occurs at perpendicular incidence regardless of speed differences).',
          'Using 6.5 µs/cm instead of 13 µs/cm for round-trip pulse-echo time (6.5 µs covers only one-way travel to 1 cm depth; the pulse must travel 2 cm total round-trip!).',
        ],
        misconception: 'Examinees frequently mix up the required conditions for reflection vs. refraction: Normal Reflection requires Z1 ≠ Z2 (impedance mismatch), whereas Refraction requires BOTH oblique incidence AND c1 ≠ c2 (propagation speed mismatch), with faster Medium 2 bending the beam AWAY from normal.',
        dataRows: [
          ['Impedance & Reflection', 'Z = ρc (Rayls); Normal IRC = [(Z2-Z1)/(Z2+Z1)]²; IRC + ITC = 100%; Gel eliminates >99% air loss', 'Claiming acoustic impedance depends on transducer frequency rather than density and speed'],
          ['Snell’s Law Refraction', 'sin(θ_t)/sin(θ_i) = c2/c1; Needs oblique incidence + c1≠c2; c2>c1 bends away, c2<c1 toward normal', 'Predicting beam refraction when incidence is perpendicular (90°) or when c1 equals c2'],
          ['13 µs/cm Range Equation', 'Go-Return Time = 13 µs × Depth(cm); Depth = Time/13; Max PRF(Hz) = 77,000 / Depth(cm)', 'Forgetting the factor of 2 round-trip and applying 6.5 µs/cm to pulse-echo timing'],
        ],
        retrieval: [
          'At normal incidence between Z1 = 2.0 MRayls and Z2 = 6.0 MRayls, what percentage of acoustic intensity is reflected and what percentage is transmitted?',
          'A pulse-echo reflector sits at 15 cm depth in soft tissue: what is the round-trip travel time in microseconds and the maximum unambiguous PRF?',
        ],
        transfer: 'Anchor interfaces & range: Z=ρc; IRC=[(Z2-Z1)/(Z2+Z1)]² (IRC+ITC=100%); Refraction = Oblique + c1≠c2 (faster c2 bends away); 13 µs/cm round-trip; Depth×PRF <= 77,000 cm·Hz.',
        check: {
          prompt: 'An ultrasound pulse in soft tissue returns an echo to the transducer 130 µs after transmission. How deep is the reflecting interface?',
          choices: [
            '10.0 cm',
            '20.0 centimeters deep',
            '5.0 centimeters deep',
            '13.0 centimeters deep',
          ],
          answerIndex: 0,
          rationale: 'Under the 13 µs/cm round-trip range equation in soft tissue, dividing the 130 µs go-return time by 13 µs/cm places the reflector at exactly 10.0 cm depth.',
        },
      },
    ],
  },
  {
    unit: 2,
    title: 'Chapter 2: Ultrasound Transducers, Beam Geometry & Resolution',
    summary: 'Master piezoelectric PZT ceramics, Curie point, quarter-wave matching layers, backing/damping trade-offs (bandwidth and Q-factor), sound beam anatomy (near-zone Fresnel length, focal depth, far-zone Fraunhofer divergence, focusing), axial (LARRD = SPL/2), lateral (LATA = beam width), and elevational resolution, array transducer architectures, electronic steering/dynamic focusing/apodization, and transducer infection control.',
    sections: [
      {
        heading: 'Piezoelectric Effect, PZT Curie Point, Matching Layer (λ/4), Backing/Damping Material, Bandwidth & Q-Factor',
        keyTerms: ['piezoelectric pzt curie point', 'quarter wavelength matching layer', 'tungsten epoxy backing damping', 'wide bandwidth low q-factor', 'resonant crystal thickness formula'],
        content: 'Diagnostic ultrasound transducers convert electrical energy into acoustic energy (reverse piezoelectric effect during transmit) and returning acoustic echoes back into electrical voltages (direct piezoelectric effect during receive) using synthetic ferroelectric ceramics—most commonly Lead Zirconate Titanate (PZT). Heating a PZT element above its Curie Point (~300°C–360°C) permanently destroys its aligned electrical dipoles (depolarization), which is why ultrasound probes must NEVER be heat-autoclaved! For an undamped pulsed transducer, the natural resonant frequency is determined by PZT propagation speed (~4–6 mm/µs) and crystal thickness: f0 = c_PZT / (2 × thickness), meaning element thickness equals exactly ONE-HALF wavelength (λ/2) of sound in PZT—thinner crystals produce HIGHER frequencies! Because PZT impedance (~30 MRayls) differs sharply from skin (~1.63 MRayls), one or more Matching Layers sit on the front face with thickness equal to ONE-QUARTER wavelength (λ/4) of sound in the matching layer and impedance equal to the geometric mean √(Z_PZT × Z_skin) (~7 MRayls), maximizing transmission via constructive interference; acoustic gel then bridges matching layer to skin. Behind the PZT sits Backing (Damping) Material (epoxy resin loaded with tungsten powder), which shortens crystal ringing to produce short 2–3 cycle pulses for superior axial resolution. The trade-offs of heavy damping are critical for the SPI exam: damping DECREASES sensitivity, DECREASES Quality Factor (Q = f0 / Bandwidth, low Q ~ 1–3 for imaging), and INCREASES Bandwidth (wide range of emitted frequencies). Conversely, continuous-wave (CW) transducers have NO backing material, giving narrow bandwidth, high Q-factor, and peak sensitivity.',
        examples: [
          'A PZT crystal with propagation speed 4.0 mm/µs and thickness 0.40 mm resonates at f0 = 4.0 / (2 × 0.40) = 5.0 MHz.',
          'A pulsed imaging probe centered at 6.0 MHz emitting frequencies from 4.5 MHz to 7.5 MHz (bandwidth = 3.0 MHz) has a Quality Factor of Q = 6.0 / 3.0 = 2.0 (low Q, wide bandwidth).',
          'A matching layer with sound speed 2.4 mm/µs paired to a 4.0 MHz transducer requires a quarter-wave thickness of 2.4 / (4 × 4.0) = 0.15 mm.',
        ],
        nonExamples: [
          'Sterilizing an intraoperative PZT ultrasound transducer in a steam autoclave (temperatures approaching or exceeding the Curie point or adhesive thermal limits permanently ruin PZT polarization and housing seals).',
          'Assuming heavy backing material creates a HIGH Q-factor and narrow bandwidth (heavy backing widens bandwidth and LOWERS Q-factor, sacrificing sensitivity for short-pulse axial resolution).',
        ],
        misconception: 'Examinees frequently swap the crystal vs. matching layer thickness fractions: PZT active element = ONE-HALF wavelength (λ/2) in PZT, whereas the Matching Layer = ONE-QUARTER wavelength (λ/4) in the matching layer; and heavy damping gives WIDE bandwidth + LOW Q-factor!',
        dataRows: [
          ['Active Element (PZT)', 'Thickness = λ/2 in PZT; f0 = c_PZT / (2t); Thinner PZT = Higher f0; Curie point = depolarization', 'Swapping PZT thickness (λ/2) with matching layer thickness (λ/4)'],
          ['Matching Layer & Gel', 'Thickness = λ/4 in matching layer; Impedance order: PZT > Matching > Gel > Skin', 'Assuming matching layer impedance should equal PZT or soft tissue directly'],
          ['Backing/Damping Effects', 'Shorter SPL -> Better Axial Res; LOWER sensitivity, WIDER bandwidth, LOWER Q-factor (Q = f0/BW)', 'Claiming backing material increases transducer sensitivity or narrows bandwidth'],
        ],
        retrieval: [
          'How do bandwidth, Quality Factor, sensitivity, and axial resolution each change when heavy tungsten-epoxy backing is bonded to a PZT element?',
          'Rank acoustic impedance from highest to lowest across PZT, skin, matching layer, and coupling gel.',
        ],
        transfer: 'Anchor transducer build: PZT = λ/2 (thinner = higher f0, never autoclave -> Curie point); Matching = λ/4 (Z order: PZT > Match > Gel > Skin); Backing = short pulse -> better axial res, WIDE BW, LOW Q, lower sensitivity; CW = no backing (high Q, narrow BW).',
        check: {
          prompt: 'Adding heavy tungsten-epoxy backing material to a diagnostic ultrasound crystal creates which combination of acoustic characteristics?',
          choices: [
            'Wide bandwidth, low Q',
            'Narrow bandwidth, high sensitivity',
            'Long pulse, high Q-factor',
            'Higher sensitivity, narrow spectrum',
          ],
          answerIndex: 0,
          rationale: 'Backing material damps crystal ringing to shorten pulse length (improving axial resolution), which widens frequency bandwidth, lowers Quality Factor (Q = f0/BW), and reduces sensitivity.',
        },
      },
      {
        heading: 'Sound Beam Anatomy — Near Zone Fresnel Length (NZL = D²f/4c), Focal Depth, Far Zone Fraunhofer Divergence & Beam Focusing',
        keyTerms: ['near zone fresnel length', 'far zone fraunhofer divergence', 'focal point half diameter', 'crystal aperture frequency focusing', 'electronic phased time delays'],
        content: 'An unfocused continuous disc-shaped ultrasound beam narrows naturally from the transducer face to a minimum waist before diverging into deep tissue. The converging region from the transducer face to the narrowest beam width is the Near Zone (Fresnel Zone); the narrowest point is the Focus (focal point), whose distance from the face is the Focal Depth / Near Zone Length (NZL); the region around the focus where beam intensity remains high is the Focal Zone; and the diverging region beyond the focus is the Far Zone (Fraunhofer Zone). For an unfocused disc of diameter D, beam diameter equals D at the face, narrows to D/2 (one-half crystal diameter) at 1 NZL (the focus), returns to full width D at 2 NZL, and diverges continuously thereafter. Near Zone Length follows NZL = D² / (4λ) = (D² × f) / (4c): LARGER crystal diameter (D²) and HIGHER frequency (f) push the focus DEEPER (longer near zone) AND REDUCE far-zone divergence! Conversely, small-diameter or low-frequency crystals produce a shallow focus and wide far-zone divergence (sin θ = 1.22 λ / D). Focusing narrows the beam further and improves lateral resolution inside the focal zone—via external acoustic lenses (refraction), curved PZT elements (internal focusing), or electronic phased transmit delays (adjustable multi-zone focusing)—at the trade-off of moving the focus slightly shallower, shortening the focal zone, and increasing divergence deeper in the far zone.',
        examples: [
          'An unfocused 8.0 mm disc operating at 4.0 MHz in soft tissue (c = 1.54 mm/µs) has NZL = (8² × 4.0) / (4 × 1.54) = 256 / 6.16 = 41.6 mm (4.16 cm), where beam width narrows to 4.0 mm.',
          'Doubling unfocused crystal diameter from 6 mm to 12 mm at constant frequency quadruples Near Zone Length (2² = 4×) and cuts far-zone divergence angle in half.',
          'Tightly focusing a beam at 4 cm depth shrinks beam width below D/2 at 4 cm (sharpening focal lateral resolution) while causing the beam to spread wider at 12 cm depth.',
        ],
        nonExamples: [
          'Expecting a smaller-diameter transducer element to produce a longer near zone and less far-zone divergence (smaller D shrinks NZL quadratically and INCREASES far-zone divergence!).',
          'Assuming stronger external lens focusing keeps the beam razor-thin all the way to the bottom of the screen (strong focusing narrows the focal waist at the expense of wider far-zone divergence).',
        ],
        misconception: 'Examinees regularly reverse how crystal diameter and frequency affect far-zone divergence: LARGER diameter and HIGHER frequency give LESS divergence (tighter, deeper beam) and LONGER Near Zone Length, whereas SMALLER diameter and LOWER frequency diverge rapidly.',
        dataRows: [
          ['Beam Width Milestones', 'Face = D; Focus (1 NZL) = D/2; 2 NZL = D; Deeper than 2 NZL -> wider than D', 'Assuming beam width at the focus equals full crystal diameter D'],
          ['Near Zone Length (NZL)', 'NZL = D²f / (4c) = D² / (4λ); Bigger D (D²) & Higher f -> LONGER NZL, LESS far-zone divergence', 'Thinking higher frequency or bigger crystal causes faster far-zone beam spreading'],
          ['Focusing Trade-Offs', 'Lens (external), Curved PZT (internal), Electronic (adjustable); Narrower focus -> wider far zone', 'Forgetting that fixed lenses/curved crystals cannot shift focal depth on the console'],
        ],
        retrieval: [
          'If unfocused crystal diameter doubles and operating frequency remains unchanged, by what exact factor does Near Zone Length change?',
          'What is the unfocused beam diameter at 1 NZL and at 2 NZL for a 10 mm circular PZT crystal?',
        ],
        transfer: 'Anchor beam geometry: Near = Fresnel, Far = Fraunhofer; Width at face=D, 1 NZL=D/2, 2 NZL=D; NZL = D²f/(4c) -> Bigger D & Higher f = Deeper focus + LESS divergence; Focusing narrows waist but widens far zone.',
        check: {
          prompt: 'An unfocused circular ultrasound crystal has a diameter of 10 mm. What is the beam diameter at a distance equal to one Near Zone Length (the natural focus)?',
          choices: [
            '5.0 mm',
            '10.0 millimeters wide',
            '2.5 millimeters wide',
            '20.0 millimeters wide',
          ],
          answerIndex: 0,
          rationale: 'An unfocused circular beam narrows naturally from full crystal diameter D at the face to exactly half crystal diameter (D/2 = 5.0 mm) at one Near Zone Length.',
        },
      },
      {
        heading: 'Axial Resolution (LARRD = SPL/2) vs. Lateral Resolution (LATA = Beam Width) vs. Elevational/Slice-Thickness Resolution',
        keyTerms: ['axial resolution half spl', 'lateral resolution beam width', 'elevational slice thickness axis', 'larrd vs lata mnemonic', 'high frequency short pulse'],
        content: 'Detail (spatial) resolution describes the minimum separation between two distinct reflectors required to display them as two separate echoes—SMALLER numerical values mean BETTER resolution! Ultrasound imaging has three orthogonal spatial axes. (1) Axial Resolution (mnemonic LARRD: Longitudinal, Axial, Range, Radial, Depth) separates two structures lying front-to-back PARALLEL to the beam axis. Axial Resolution = SPL / 2 = (n × λ) / 2 = 0.77 × n / f (mm in soft tissue). It is improved by SHORT pulses—fewer cycles per pulse (heavier damping) and HIGHER frequency (shorter wavelength). Axial resolution is constant with depth (unaffected by focusing) and is typically SUPERIOR (smaller number) to lateral resolution! (2) Lateral Resolution (mnemonic LATA: Lateral, Angular, Transverse, Azimuthal) separates two structures lying side-by-side PERPENDICULAR to the beam within the scan plane. Lateral Resolution = Beam Width at that depth! Consequently, lateral resolution VARIES WITH DEPTH—it is BEST at the focal zone (where the beam is narrowest) and degrades in the far zone. Improving lateral resolution uses electronic focusing (placing the focal zone directly at or just below the structure of interest) and higher frequency (less divergence). (3) Elevational (Slice-Thickness) Resolution separates structures perpendicular to the scan plane (out-of-plane beam thickness). Traditional 1D linear/curved arrays rely on a fixed mechanical acoustic lens in the elevational axis, whereas 1.5D and 2D matrix arrays add multiple element rows to electronically focus slice thickness across depths and eliminate cystic fill-in artifacts.',
        examples: [
          'A 4.0 MHz transducer emitting 2-cycle pulses in soft tissue has SPL = 2 × 0.385 = 0.77 mm and Axial Resolution = SPL / 2 = 0.385 mm (resolving reflectors >= 0.39 mm apart along the beam).',
          'If two gallstones lie 2.5 mm apart side-by-side at a depth where the sound beam is 4.0 mm wide, they merge into one blurred echo because lateral separation (2.5 mm) is smaller than beam width (4.0 mm).',
          'Moving the console focal zone directly to the depth of a 4 mm hepatic lesion narrows beam width at that level and immediately sharpens lateral margins without altering axial resolution.',
        ],
        nonExamples: [
          'Adjusting the console transmit focal zone in an attempt to improve axial resolution (focusing narrows lateral beam width only; axial resolution depends solely on SPL/2!).',
          'Claiming that a numerical axial resolution of 1.2 mm is superior to 0.4 mm (smaller separation numbers ALWAYS indicate finer, superior spatial resolution).',
        ],
        misconception: 'Candidates frequently confuse which axis is improved by focusing vs. higher frequency: FOCUSING improves LATERAL resolution (beam width) at the focal depth without touching axial resolution, whereas HIGHER FREQUENCY improves BOTH axial (shorter λ -> shorter SPL) AND lateral (less far-zone divergence) resolution!',
        dataRows: [
          ['Axial Resolution (LARRD)', 'Parallel to beam; Axial Res = SPL / 2 = 0.77×n/f (mm); Constant with depth; Better than lateral', 'Trying to improve axial resolution by moving the focal zone or lowering frequency'],
          ['Lateral Resolution (LATA)', 'Perpendicular in-plane; Lateral Res = Beam Width; Varies with depth (best at focus!)', 'Assuming lateral resolution stays constant from skin surface to maximum imaging depth'],
          ['Elevational Resolution', 'Out-of-plane slice thickness; 1D arrays use fixed lens; 1.5D/2D arrays focus elevationally', 'Ignoring slice-thickness artifacts filling small cysts on standard 1D probes'],
        ],
        retrieval: [
          'Calculate exact axial resolution in millimeters for a 5.0 MHz transducer emitting 2-cycle pulses in soft tissue.',
          'Why is ultrasound axial resolution usually superior to lateral resolution, and which console control optimizes lateral resolution at a specific target depth?',
        ],
        transfer: 'Anchor spatial resolution: Smaller mm = BETTER! Axial (LARRD) = SPL/2 (short pulse, high f, constant w/ depth, best overall); Lateral (LATA) = Beam Width (varies w/ depth, best at focus); Elevational = slice thickness (1.5D/2D fixes it).',
        check: {
          prompt: 'A 3.0 MHz transducer emits 3-cycle pulses in soft tissue (wavelength 0.513 mm). What is its exact axial resolution?',
          choices: [
            '0.77 mm',
            '1.54 millimeters axial',
            '0.51 millimeters axial',
            '3.08 millimeters axial',
          ],
          answerIndex: 0,
          rationale: 'Spatial pulse length equals 3 × 0.513 = 1.54 mm, and axial resolution equals SPL / 2 = 1.54 / 2 = 0.77 mm (equivalently 0.77 × n / f).',
        },
      },
      {
        heading: 'Array Transducers — Linear Sequential, Phased Array, Curvilinear Convex, Annular & 1.5D/2D Matrix Arrays',
        keyTerms: ['linear sequential rectangular footprint', 'phased array electronic steering', 'curvilinear convex blunted sector', 'annular ring symmetrical focusing', 'matrix array volumetric 3d'],
        content: 'Modern diagnostic ultrasound replaces single-element mechanical wobblers with multi-element array transducers whose geometry determines image shape, steering mechanics, and clinical application. (1) Linear Sequential Arrays contain 120–256 rectangular PZT elements arranged in a straight line; groups of adjacent elements fire sequentially in straight parallel lines with NO electronic beam steering (unless steered for color/trapezoid), producing a RECTANGULAR image ideal for superficial vascular, thyroid, breast, and MSK scanning—if one crystal fails, a vertical dropout band appears directly beneath that element. (2) Curvilinear (Convex) Sequential Arrays curve those same sequentially fired elements along a convex arc, producing a BLUNTED SECTOR (pie with curved top) wide field of view for abdominal and obstetric exams; crystal dropout also produces a localized dropout line. (3) Phased Arrays pack 64–128 very small elements (width ~λ/4–λ/2) into a compact footprint (< 2 cm) to slip between ribs for cardiac echocardiography: ALL elements fire together on every scan line using tiny nanosecond time delays to steer and focus electronically, yielding a pointed SECTOR (pie-slice) image—crystal failure degrades steering/focusing globally rather than causing a single vertical dropout stripe. (4) Annular Phased Arrays arrange concentric PZT rings around a central disc, achieving perfectly symmetrical electronic focusing in BOTH lateral and elevational planes (cone-shaped beam) while still requiring mechanical steering; an outer-ring failure causes horizontal band dropout across a depth zone. (5) 1.5D Arrays use 3–7 element rows for dynamic elevational slice-thickness focusing, while 2D Matrix Arrays deploy thousands of grid elements to steer beams in 3D/4D real-time volumetric imaging.',
        examples: [
          'For transthoracic echocardiography through narrow intercostal rib spaces, a small-footprint phased array steers a fan-shaped sector electronically by firing all elements with curved/sloped nanosecond delays.',
          'A single dead crystal in a superficial linear vascular probe creates a crisp vertical anechoic dropout streak running straight down from the damaged element.',
          'Switching from a 1D linear array to a 1.5D multi-row array dynamically thins elevational slice thickness across depths, clearing artifactual haze inside small superficial cysts.',
        ],
        nonExamples: [
          'Expecting a phased array transducer with one failed element to show a single crisp vertical dropout stripe (because all phased-array elements contribute to every scan line, crystal loss causes erratic steering and side-lobe degradation instead).',
          'Using a wide-footprint linear sequential array for intercostal cardiac imaging (ribs shadow most of the wide rectangular footprint).',
        ],
        misconception: 'Examinees regularly confuse Linear Sequential vs. Phased Array firing and crystal-damage patterns: Linear/Convex fire SUBGROUPS sequentially (dead element = vertical dropout line), whereas Phased fires ALL elements together with time delays (small rib-friendly footprint; dead element = erratic steering/focusing).',
        dataRows: [
          ['Linear & Curvilinear', 'Sequential subgroup firing; Linear = rectangle (vascular/MSK), Convex = blunted sector (OB/abd); dead crystal = dropout line', 'Assuming linear sequential arrays fire all 256 elements simultaneously on every line'],
          ['Phased Array', 'Compact footprint (cardiac); ALL elements fire every line via ns delays -> sector; dead crystal = steering/focus loss', 'Predicting a single vertical dropout streak when one phased-array element breaks'],
          ['Annular & 1.5D / 2D', 'Annular = concentric rings (best symmetrical lateral+elevational focus, mech steer); 2D = 3D/4D live volume', 'Claiming annular arrays steer the ultrasound beam electronically without moving parts'],
        ],
        retrieval: [
          'How does the image artifact of a single damaged PZT crystal differ between a linear sequential array and a phased array?',
          'Which array architecture achieves symmetrical focusing in both lateral and elevational planes using concentric rings, and how is its beam steered?',
        ],
        transfer: 'Anchor arrays: Linear = rectangle (subgroup, dropout line); Convex = blunted sector (subgroup); Phased = small cardiac sector (ALL fire w/ ns delays, erratic steering on failure); Annular = concentric rings (symmetrical focus, mech steer); 1.5D = elevational focus; 2D = 3D/4D.',
        check: {
          prompt: 'Which transducer architecture fires every element in a compact rib-friendly footprint simultaneously using nanosecond time delays to steer a sector beam electronically?',
          choices: [
            'Phased array',
            'Linear sequential array probe',
            'Curvilinear convex array probe',
            'Mechanical annular ring array',
          ],
          answerIndex: 0,
          rationale: 'Phased arrays excite all tightly packed elements together with programmed nanosecond time delays to steer and focus a sector beam through small acoustic windows such as intercostal spaces.',
        },
      },
      {
        heading: 'Electronic Beam Steering, Dynamic Receive Focusing, Dynamic Aperture, Apodization & Transducer Care/Disinfection',
        keyTerms: ['phased delay slope curvature', 'dynamic receive continuous focusing', 'dynamic aperture constant f-number', 'apodization side lobe suppression', 'spaulding high-level disinfection'],
        content: 'Modern array beamformers sculpt ultrasound beams electronically on both transmit and receive while strict clinical infection control protects patients and probe integrity. Electronic Steering applies a LINEAR (sloped) time-delay ramp across phased-array elements—the beam tilts toward the element fired LAST; Electronic Focusing applies a CURVED (parabolic) delay pattern where outer elements fire FIRST and inner elements fire LAST so wavelets converge at the focal point (combining slope + curve steers and focuses simultaneously). Whereas transmit focusing occurs at discrete user-selected depths (adding multiple transmit foci slows frame rate!), Dynamic Receive Focusing happens AUTOMATICALLY and CONTINUOUSLY during echo reception as returning wavelets arrive from progressively deeper tissues—sharpening receive lateral resolution across ALL depths with ZERO frame-rate penalty! Dynamic Aperture varies the number of active elements with depth (few elements for shallow echoes, wide aperture for deep echoes) to maintain uniform lateral resolution across depth. Apodization excites central elements with HIGHER voltage and tapers voltage down toward outer elements to suppress off-axis side and grating lobes, while Subdicing splits crystals into tiny sub-elements to reduce grating lobes. For probe safety and CDC Spaulding infection control: intact skin = Non-Critical (cleaning + low-level disinfection); mucous membranes or non-intact skin (transvaginal, transrectal, TEE probes) = Semi-Critical (mandatory sterile sheath PLUS cleaning and High-Level Disinfection [HLD] using FDA-cleared chemical baths or hydrogen peroxide mist, NEVER low-level wipes alone and NEVER heat autoclaving!); sterile body cavities/intraoperative = Critical (sterilization via compatible low-temp methods or sterile sheath + HLD per manufacturer IFU). Always inspect cable strain relief and acoustic lens seals for cracks before soaking to prevent electrical leakage shock!',
        examples: [
          'Activating Dynamic Receive Focusing keeps receive focus tracking incoming echoes from 1 cm down to 16 cm continuously without cutting frame rate in half.',
          'Applying apodization tapers excitation voltage smoothly across array edges, dramatically suppressing false off-axis grating lobes inside anechoic vessels.',
          'After a transvaginal pelvic exam, even though an intact single-use probe cover was used, the sonographer cleans off gel and performs full High-Level Disinfection (Spaulding Semi-Critical standard).',
        ],
        nonExamples: [
          'Using alcohol-only surface wipes between transvaginal exams because a disposable probe sheath showed no visible tear (microperforations occur—CDC/AIUM mandate full HLD after EVERY intracavitary exam!).',
          'Submerging a probe with a cracked acoustic lens or frayed cable jacket into liquid high-level disinfectant (fluid ingress causes dangerous electrical leakage currents and destroys internal electronics).',
        ],
        misconception: 'Examinees frequently assume a probe cover eliminates the need for High-Level Disinfection on endocavitary probes or confuse transmit vs. receive focusing: endocavitary probes ALWAYS require HLD even with a sheath, and Dynamic Receive Focusing is AUTOMATIC with NO frame-rate cost!',
        dataRows: [
          ['Electronic Beamforming', 'Slope delay = Steer (bends toward LAST fired); Curve = Focus (outer first); Dynamic Receive = automatic, 0 FR cost', 'Thinking dynamic receive focusing reduces temporal resolution like multiple transmit foci'],
          ['Lobe & Width Controls', 'Dynamic Aperture = small shallow / wide deep; Apodization = taper outer voltage (cuts side/grating lobes); Subdicing', 'Confusing apodization (voltage tapering) with subdicing (physical crystal splitting)'],
          ['Spaulding Probe Care', 'Intact skin = Low-level; Mucosa (TV/TR/TEE) = Semi-Critical -> Sheath + High-Level Disinfection; NEVER autoclave', 'Skipping HLD on a transvaginal probe when the disposable sheath looks intact'],
        ],
        retrieval: [
          'In an electronic phased array, which side of the array fires FIRST when curving a transmit wave for focusing, and which side fires LAST when steering the beam left?',
          'Under CDC Spaulding classification, why must a transvaginal transducer undergo High-Level Disinfection after every exam even when a protective sheath was used?',
        ],
        transfer: 'Anchor beamforming & care: Slope = Steer (toward LAST); Curve = Focus (outer first); Dynamic Receive = automatic, NO frame-rate penalty; Apodization = taper edge voltage (kills side lobes); Endocavitary = Semi-Critical -> Sheath + HLD (never autoclave; check cracks before soak).',
        check: {
          prompt: 'Which electronic beamforming technique tapers excitation voltage across the outer elements of an array transducer to suppress off-axis side and grating lobes?',
          choices: [
            'Apodization',
            'Dynamic receive focusing',
            'Electronic beam steering',
            'Temporal frame persistence',
          ],
          answerIndex: 0,
          rationale: 'Apodization applies maximum voltage to central array elements and progressively lower voltage to outer elements, smoothing the beam edge to suppress side and grating lobes.',
        },
      },
    ],
  },
  {
    unit: 3,
    title: 'Chapter 3: Pulse-Echo Instrumentation, Display Modes & Image Artifacts',
    summary: 'Master pulser/beamformer output power and the five receiver functions (amplification, TGC, logarithmic compression, demodulation, reject), scan conversion, pixel/bit grayscale depth (2^n), pre- vs. post-processing, read vs. write zoom, persistence, A/B/M-mode, frame rate temporal resolution, tissue harmonics, elastography, and propagation, attenuation, beam-geometry, and timing artifacts.',
    sections: [
      {
        heading: 'Pulser/Beamformer Output Power & Receiver Five Functions — Amplification/Gain, TGC Compensation, Compression/Dynamic Range, Demodulation & Reject',
        keyTerms: ['pulser output voltage alara', 'receiver five functions order', 'time gain compensation depth', 'logarithmic dynamic range compression', 'rectification smoothing demodulation'],
        content: 'Every pulse-echo ultrasound machine links a Pulser/Beamformer (which delivers electrical excitation voltage to the PZT crystal) through a Transmit/Receive (T/R) Switch (protecting delicate receiver circuits from high transmit voltages) into the Receiver. Adjusting Output Power (pulser voltage) raises transmitted acoustic intensity AND patient exposure while boosting signal-to-noise ratio (SNR); adjusting Receiver Gain amplifies returning electrical echoes uniformly AFTER reception with ZERO extra acoustic exposure to the patient—so ALARA dictates optimizing Receiver Gain BEFORE raising Output Power! Inside the receiver, echoes pass through FIVE mandatory functions in exact sequence (mnemonic "A-C-C-D-R"): (1) Amplification (Overall Gain)—multiplies ALL echo voltages equally across all depths (adjustable); (2) Compensation (Time Gain Compensation / TGC or Depth Gain Compensation)—applies progressively GREATER amplification to deeper echoes to offset soft-tissue attenuation (0.5 dB/cm/MHz) so identical tissues appear equally bright from top to bottom (adjustable via depth sliders, with a near-field delay and far-field knee); (3) Compression (Dynamic Range)—logarithmically shrinks the huge input echo ratio (~100–120 dB) into a displayable grayscale range (~40–60 dB) without altering the highest/lowest relative rank (adjustable: WIDE dynamic range = many grays, LOW contrast; NARROW dynamic range = fewer grays, HIGH black-and-white bistable contrast); (4) Demodulation—converts raw alternating RF signals into smooth positive video envelopes in two steps: Rectification (flips negative half-cycles positive) followed by Enveloping/Smoothing (NOT adjustable by the sonographer!); (5) Reject (Threshold)—discards weak low-level electronic noise below a cutoff amplitude without altering stronger anatomical echoes (adjustable).',
        examples: [
          'A liver parenchyma image appears bright anteriorly at 3 cm but progressively dark posteriorly at 14 cm; sliding the far-field TGC paddles rightward compensates for depth attenuation without increasing patient exposure.',
          'Narrowing Compression (Dynamic Range) from 70 dB to 40 dB creates a punchier, high-contrast black-and-white image that accentuates subtle wall margins of a small anechoic gallbladder polyp.',
          'Raising overall Receiver Gain brightens the entire image uniformly—amplifying both tissue echoes and background noise identically—without changing Mechanical or Thermal Index.',
        ],
        nonExamples: [
          'Expecting the sonographer to adjust Receiver Demodulation on the ultrasound console (demodulation—rectification plus smoothing—is strictly automatic and NOT operator-adjustable!).',
          'Cranking Pulser Output Power to maximum while leaving overall Receiver Gain low (violates ALARA by elevating patient acoustic exposure unnecessarily when receiver gain adds zero exposure).',
        ],
        misconception: 'Examinees frequently invert Dynamic Range vs. Image Contrast: WIDE (high) dynamic range packs MORE shades of gray into the image -> LOWER contrast (softer, smoother image), whereas NARROW (low) dynamic range displays FEWER shades of gray -> HIGHER contrast (sharper black/white look)!',
        dataRows: [
          ['Output Power vs. Gain', 'Output Power = transmit voltage (raises SNR & patient dose); Gain = receive boost (0 patient dose)', 'Using Output Power instead of Receiver Gain as the first step to brighten a dim image'],
          ['5 Receiver Functions', '1. Amplification -> 2. Compensation (TGC) -> 3. Compression -> 4. Demodulation (NOT adj!) -> 5. Reject', 'Claiming Demodulation is operator-adjustable or placing Reject before Amplification'],
          ['Compression & Contrast', 'Wide Dynamic Range = more grays = LOW contrast; Narrow Dynamic Range = fewer grays = HIGH contrast', 'Assuming higher dynamic range creates higher black-and-white image contrast'],
        ],
        retrieval: [
          'List the five ultrasound receiver functions in exact sequence and identify the ONLY function that is NOT operator-adjustable.',
          'How does narrowing Dynamic Range from 75 dB to 45 dB alter the number of displayed gray shades and overall image contrast?',
        ],
        transfer: 'Anchor pulser & receiver: Optimize Gain BEFORE Output Power (ALARA); Receiver order A-C-C-D-R (Amplification, Compensation/TGC, Compression, Demodulation [NOT adjustable!], Reject); Narrow Dynamic Range = HIGH contrast; Wide Dynamic Range = LOW contrast (more grays).',
        check: {
          prompt: 'Which of the five ultrasound receiver signal-processing functions is performed automatically by the system and CANNOT be adjusted by the sonographer?',
          choices: [
            'Demodulation',
            'Time gain compensation',
            'Logarithmic compression',
            'Low-level echo reject',
          ],
          answerIndex: 0,
          rationale: 'Demodulation—converting alternating radiofrequency echo voltages into smooth unipolar envelopes via rectification and smoothing—is fixed internally and cannot be altered by the operator.',
        },
      },
      {
        heading: 'Scan Conversion, Pixels/Bits/Grayscale (2^n), Pre- vs. Post-Processing, Read vs. Write Zoom & Persistence',
        keyTerms: ['digital scan converter pixels', 'binary bit depth grayscale', 'preprocessing vs postprocessing', 'read zoom vs write zoom', 'spatial compounding persistence'],
        content: 'The Digital Scan Converter translates echo scan-line coordinates into a rectangular matrix of Picture Elements (Pixels) stored in computer memory for display. Spatial display detail improves with higher pixel density (more pixels per inch = smaller pixels). Each pixel stores brightness using binary digits (Bits; 8 bits = 1 Byte); the maximum number of shades of gray equals 2^n where n is the number of bits per pixel (e.g., 1 bit = 2 bistable shades, 4 bits = 16, 6 bits = 64, 8 bits = 256 shades -> higher bit depth = superior CONTRAST resolution!). Signal manipulations divide cleanly into Preprocessing (performed BEFORE storage in the scan converter—on LIVE images ONLY; cannot be undone after freezing, e.g., TGC, Output Power, Write Zoom, Persistence, Spatial Compounding, Edge Enhancement, Coded Excitation) versus Postprocessing (performed AFTER storage in the scan converter—works on BOTH live AND FROZEN images, e.g., Read Zoom, Grayscale B-Color Maps, Black/White Inversion, Freeze-Frame Measurements, Post-Compression/Contrast adjustments). Compare the two zooms carefully: Read Zoom (postprocessing) simply magnifies existing stored pixels on a frozen or live frame—same number of pixels stretched larger (pixelated look, NO new scan lines); Write Zoom (preprocessing) rescans ONLY the selected region of interest live, packing MORE scan lines and MORE pixels into the zoomed box -> genuinely SUPERIOR spatial resolution! Finally, Persistence (temporal averaging) averages consecutive frames to smooth speckle noise and boost SNR, but degrades temporal resolution (smearing fast-moving heart valves), whereas Spatial Compounding averages multiple steered beam angles to reduce speckle, shadowing, and enhancement while slightly reducing frame rate.',
        examples: [
          'An 8-bit digital scan converter stores 2^8 = 256 discrete shades of gray per pixel, whereas a 6-bit memory stores 2^6 = 64 shades of gray.',
          'Drawing a Write Zoom box around a 3 cm thyroid nodule live triggers rescanning with denser scan lines and pixels, sharpening microcalcifications far better than frozen Read Zoom.',
          'Turning up Persistence while imaging a stationary liver smooths grainy speckle cleanly, whereas high Persistence on a pediatric mitral valve blurs rapid leaflet motion.',
        ],
        nonExamples: [
          'Attempting to apply Write Zoom or adjust TGC sliders after pressing Freeze (both are Preprocessing operations that require live acoustic data acquisition!).',
          'Assuming a 6-bit scan converter holds 12 shades of gray (bit depth scales exponentially as 2^n: 2^6 = 64 shades, not 2 × 6).',
        ],
        misconception: 'Examinees frequently mix up Read Zoom vs. Write Zoom: READ = postprocessing (works FROZEN, magnifies old pixels -> blocky, no new data), whereas WRITE = preprocessing (LIVE ONLY, rescans region -> more pixels & scan lines -> sharper spatial detail)!',
        dataRows: [
          ['Pixels & Bit Depth', 'More pixels/inch = better Spatial Res; Grayscale shades = 2^n (6-bit=64, 8-bit=256) = Contrast Res', 'Calculating grayscale shades as 2 × n instead of 2^n or mixing pixel size with bit depth'],
          ['Pre- vs. Post-Processing', 'Pre = BEFORE memory (LIVE only: TGC, Write Zoom, Power); Post = AFTER memory (Frozen OK: Read Zoom, Maps)', 'Classifying Write Zoom or TGC as postprocessing usable on frozen cine frames'],
          ['Persistence & Compounding', 'Persistence = frame averaging (less speckle, WORSE temporal res); Spatial Compounding = multi-angle (less shadow)', 'Using high persistence during rapid fetal echocardiography or cardiac valve imaging'],
        ],
        retrieval: [
          'How many distinct shades of gray can a 7-bit digital scan converter display, and what happens if memory upgrades to 8 bits?',
          'Contrast Read Zoom and Write Zoom across timing (pre vs. post), usability on frozen images, and impact on true spatial resolution.',
        ],
        transfer: 'Anchor scan conversion: Shades = 2^n (8-bit = 256); Pre = LIVE only (TGC, Power, Write Zoom); Post = FROZEN OK (Read Zoom, B-color/Maps); Write Zoom rescans = sharper detail; Persistence smooths speckle but blurs motion.',
        check: {
          prompt: 'How many total shades of gray can be encoded by a digital scan converter memory configured to 6 bits per pixel?',
          choices: [
            '64 shades',
            '12 shades of gray',
            '36 shades of gray',
            '128 shades of gray',
          ],
          answerIndex: 0,
          rationale: 'Binary grayscale capacity equals 2^n where n is bits per pixel; for a 6-bit pixel matrix, 2^6 equals exactly 64 shades of gray.',
        },
      },
      {
        heading: 'Display Modes (A/B/M-Mode), Temporal Resolution Frame Rate (FR = c/[2·depth·lines]), Multi-Focus Trade-Offs, Tissue Harmonics & Elastography',
        keyTerms: ['a-mode b-mode m-mode axes', 'frame rate temporal resolution', 'multi-focus frame rate penalty', 'tissue harmonic second frequency', 'shear wave strain elastography'],
        content: 'Ultrasound presents pulse-echo return data across three classic display modes: A-Mode (Amplitude mode—vertical spikes showing amplitude on Y-axis vs. reflector depth on X-axis; used in ophthalmology axial eye length), B-Mode (Brightness mode—2D grayscale cross-sectional image where pixel brightness encodes echo amplitude), and M-Mode (Motion mode—single stationary scan line plotted with depth on Y-axis vs. time on X-axis, providing the HIGHEST temporal resolution to measure rapid cardiac valve excursion and fetal heart rate!). In real-time 2D B-mode, Temporal Resolution (ability to track moving structures accurately) is governed directly by Frame Rate (FR, frames/sec = Hz; time per frame T_frame = 1 / FR). Because sound speed in soft tissue is fixed at 1540 m/s (77,000 cm/s round-trip constant), Frame Rate follows: FR = 77,000 / (Depth_cm × Lines_per_Frame × Number_of_Transmit_Foci). Four console controls govern Frame Rate directly: (1) Deeper imaging depth -> LOWER FR; (2) Wider sector width or higher line density -> MORE lines -> LOWER FR; (3) Multi-Focus (2, 3, or 4 transmit focal zones) -> fires multiple pulses per line -> divides FR by the number of foci (better lateral resolution, WORSE temporal resolution!). Thus, to MAXIMIZE temporal resolution (e.g., fetal heart), use shallow depth, narrow sector, low line density, and a SINGLE transmit focus! Tissue Harmonic Imaging (THI) transmits at a fundamental frequency (e.g., 3 MHz) and receives exclusively at the SECOND harmonic (2 × f0 = 6 MHz) generated nonlinearly INSIDE tissue as compressions travel slightly faster than rarefactions—because harmonics build only in the strong central core past the superficial body wall, THI dramatically reduces near-field clutter, side/grating lobes, and reverberation while improving lateral resolution. Ultrasound Elastography maps tissue stiffness (higher stiffness correlates with liver fibrosis or malignancy) via Strain Elastography (manual compression deformation) or Shear-Wave Elastography (acoustic radiation force impulse measuring faster transverse shear-wave speed in stiffer tissue).',
        examples: [
          'An echocardiogram scanned at 10 cm depth with 100 scan lines per frame and 1 transmit focus achieves FR = 77,000 / (10 × 100 × 1) = 77 Hz (T_frame = 13.0 ms).',
          'Adding a second transmit focal zone to that exact 10 cm, 100-line exam cuts frame rate exactly in half from 77 Hz to 38.5 Hz (degrading temporal resolution to sharpen lateral focus).',
          'Enabling Tissue Harmonic Imaging on a 2.5 MHz abdominal probe filters out 2.5 MHz fundamental clutter and builds the image strictly from 5.0 MHz nonlinear second-harmonic echoes.',
        ],
        nonExamples: [
          'Activating four simultaneous transmit focal zones and wide sector width during a rapid neonatal echocardiogram (slashes frame rate by 4× and smears systolic valve closure!).',
          'Assuming tissue harmonics originate inside the transducer crystal during transmission (tissue harmonics are generated nonlinearly WITHIN tissue during propagation, NOT at the transducer face!).',
        ],
        misconception: 'Examinees frequently assume high line density and multiple focal zones improve EVERY image quality metric: high line density and multi-focus improve SPATIAL (lateral) resolution at the direct expense of TEMPORAL resolution (frame rate)—always trade spatial vs. temporal deliberately!',
        dataRows: [
          ['Display Modes', 'A-Mode = Amp(Y) vs Depth(X); B-Mode = Brightness 2D; M-Mode = Depth(Y) vs Time(X) [Best Temporal!]', 'Swapping M-Mode axes or claiming B-mode has higher temporal resolution than M-mode'],
          ['Frame Rate Equation', 'FR = 77,000 / (Depth_cm × Lines × Foci); Boost FR: shallow depth, narrow sector, 1 focus, low line density', 'Thinking multiple transmit focal zones improve both lateral AND temporal resolution'],
          ['Harmonics & Elastography', 'THI receives 2×f0 created nonlinearly IN TISSUE (cuts near-field clutter/side lobes); Stiff tissue = faster shear wave', 'Claiming harmonic frequencies are transmitted directly out of the PZT crystal'],
        ],
        retrieval: [
          'Calculate exact frame rate (Hz) and frame period (ms) for a 10 cm depth scan using 77 lines per frame and 2 transmit focal zones.',
          'Why does Tissue Harmonic Imaging suppress near-field body-wall reverberation and weak off-axis side-lobe artifacts?',
        ],
        transfer: 'Anchor modes & FR: M-Mode = Depth(Y) vs Time(X) (top temporal res); FR = 77,000 / (Depth × Lines × Foci); Multi-focus divides FR by N; THI = 2×f0 born IN TISSUE (nonlinear speed -> cuts clutter/side lobes); Shear wave travels FASTER in stiffer tissue.',
        check: {
          prompt: 'A cardiac B-mode exam operates at 10 cm depth with 100 scan lines and 1 focal zone (77 Hz). What happens to frame rate when the operator activates 2 transmit focal zones?',
          choices: [
            'Drops to 38.5 Hz',
            'Doubles to 154.0 hertz',
            'Remains fixed at 77.0 hertz',
            'Drops to 19.25 hertz total',
          ],
          answerIndex: 0,
          rationale: 'Because each scan line now requires two separate transmit pulses (one per focal depth), total pulses per frame double and frame rate halves from 77 Hz to 38.5 Hz.',
        },
      },
      {
        heading: 'Propagation & Attenuation Artifacts — Reverberation, Comet Tail, Ring-Down, Mirror Image, Speed Error, Shadowing, Edge Shadow & Enhancement',
        keyTerms: ['reverberation equally spaced multiples', 'comet tail vs ring-down', 'mirror image strong specular', 'propagation speed error depth', 'posterior acoustic shadowing enhancement'],
        content: 'Ultrasound machines rely on six rigid imaging assumptions: (1) sound travels in a straight line, (2) echoes return strictly along the main beam axis, (3) sound speed is exactly 1540 m/s everywhere, (4) reflectors lie at exact depth = t/13, (5) beam is infinitely thin, and (6) attenuation is uniform across tissue. Whenever anatomy violates an assumption, an artifact appears—many of which are clinically DIAGNOSTIC! Propagation artifacts include: (1) Reverberation—sound bounces repeatedly between two strong parallel reflectors (e.g., transducer face and anterior bladder wall), creating multiple EQUALLY SPACED, progressively dimmer parallel lines deeper than the true reflector; (2) Comet Tail—a form of reverberation between very closely spaced strong interfaces (cholesterol crystals in gallbladder adenomyomatosis, surgical clips, mechanical valves) appearing as a solid, bright, tapering vertical streak; (3) Ring-Down—a RESONANCE artifact (NOT simple bouncing!) caused by sound exciting fluid trapped between gas microbubbles (bowel gas, pneumobilia), projecting a continuous bright line; (4) Mirror Image—a strong curved specular reflector (diaphragm, pleura) reflects the beam onto a real structure and back, duplicating the structure EQUIDISTANT on the DEEPER side of the mirror; (5) Propagation Speed Error—if sound travels SLOWER than 1540 m/s (fat 1450 m/s, silicone breast implant ~1000 m/s), echoes take LONGER to return and the machine displays deep structures TOO DEEP (split diaphragm sign); if sound travels FASTER than 1540 m/s (bone/cartilage), echoes return early and appear TOO SHALLOW! Attenuation artifacts include: (6) Acoustic Shadowing—a hypoechoic/anechoic dark band behind a highly attenuating or reflecting structure (gallstones, renal calculi, bone, calcified plaque); (7) Edge Shadowing (Refraction Shadow)—narrow dark streaks dropping down from the curved lateral edges of a cyst or gallbladder due to oblique beam bending/divergence; and (8) Posterior Acoustic Enhancement (Increased Through-Transmission)—a bright hyperechoic zone deep to a low-attenuating fluid structure (simple cyst, bladder, gallbladder) because sound loses minimal energy crossing fluid.',
        examples: [
          'A strong reflective pleura at 4 cm depth bounces sound back and forth to the transducer face, creating reverberation lines at 4 cm (true), 8 cm, 12 cm, and 16 cm.',
          'A hepatic hemangioma sitting 2 cm below the diaphragm appears duplicated 2 cm ABOVE (deeper on the ultrasound sector) the curved diaphragm as a classic Mirror Image artifact.',
          'Because sound travels at only ~1,000 m/s inside a silicone breast implant (slower than 1540 m/s), the chest wall behind a 5 cm implant is displaced deeper to 5 × (1540/1000) = 7.7 cm.',
        ],
        nonExamples: [
          'Classifying posterior acoustic enhancement deep to a simple renal cyst as a solid mass (enhancement is a helpful diagnostic sign confirming a low-attenuation fluid-filled simple cyst!).',
          'Assuming slower-than-1540 m/s propagation speed makes structures appear shallower (slower speed = LONGER return time -> machine places reflector DEEPER!).',
        ],
        misconception: 'Examinees frequently invert Propagation Speed Error direction: SLOWER medium (< 1540 m/s, e.g., fat or silicone) delays echo arrival -> structure is misplaced TOO DEEP; FASTER medium (> 1540 m/s) accelerates echo arrival -> structure is misplaced TOO SHALLOW!',
        dataRows: [
          ['Reverb, Comet & Ring-Down', 'Reverb = equally spaced parallel lines; Comet Tail = tight reverb (cholesterol/metal); Ring-Down = gas-bubble resonance', 'Confusing gas microbubble resonance (ring-down) with metal/cholesterol comet tail'],
          ['Mirror & Speed Error', 'Mirror = duplicate DEEPER than strong curved reflector (diaphragm); Slow c (<1540) -> TOO DEEP, Fast c -> TOO SHALLOW', 'Placing mirror-image duplicates shallower than the diaphragm or reversing speed error'],
          ['Attenuation Artifacts', 'Shadowing = dark behind high-atten stone/bone; Edge Shadow = refraction at cyst edges; Enhancement = bright behind fluid', 'Calling posterior enhancement an error of fast sound speed rather than low attenuation'],
        ],
        retrieval: [
          'A reflector lies behind a 6 cm fatty lipoma where sound travels slower than 1540 m/s: is the posterior margin displayed too shallow or too deep, and why?',
          'How do posterior acoustic shadowing, edge shadowing, and posterior acoustic enhancement each arise around a gallstone-filled gallbladder?',
        ],
        transfer: 'Anchor propagation & attenuation artifacts: Reverb = equal spacing; Comet = tight reverb (metal/cholesterol); Ring-down = gas resonance; Mirror = deeper across diaphragm; Slow c -> TOO DEEP (Fast -> SHALLOW); Shadow = high atten (stone); Edge shadow = cyst edge refraction; Enhancement = low atten (cyst).',
        check: {
          prompt: 'When an ultrasound beam passes through a silicone breast implant with propagation speed near 1,000 m/s, how is the posterior chest wall misplaced on the B-mode image?',
          choices: [
            'Too deep',
            'Too shallow anteriorly',
            'Duplicated side by side',
            'Erased by edge shadowing',
          ],
          answerIndex: 0,
          rationale: 'Because sound travels slower than the assumed 1,540 m/s inside silicone, echoes return later than expected and the system plots the posterior chest wall deeper than its true anatomical location.',
        },
      },
      {
        heading: 'Beam-Geometry & Timing Artifacts — Side Lobes, Grating Lobes, Slice Thickness, Refraction Duplication, Focal Banding & Range Ambiguity',
        keyTerms: ['side lobes single element', 'grating lobes array subdicing', 'slice thickness cystic fill-in', 'refraction lateral duplication', 'range ambiguity high prf'],
        content: 'Beam-geometry and pulse-timing violations create subtle lateral, elevational, and depth misregistrations that every sonographer must distinguish from real pathology. (1) Side Lobes (single-element transducers) and Grating Lobes (multi-element arrays) are weak secondary acoustic beams radiating off-axis from the main beam; when an off-axis lobe strikes a bright reflector, the system assumes it returned from the main beam axis and plots a false echo LATERALLY (side-by-side) inside an adjacent anechoic cavity like the bladder or gallbladder—remedied by Apodization, Subdicing (for grating lobes), and Tissue Harmonic Imaging! (2) Slice-Thickness (Section-Thickness / Partial-Volume) Artifact occurs when the out-of-plane elevational beam thickness straddles BOTH an anechoic cyst/bladder AND adjacent bright wall tissue, smearing low-level "pseudosludge" fill-in echoes across the anterior cyst lumen—remedied by 1.5D/2D matrix elevational focusing or scanning at the elevational focal depth. (3) Refraction Duplication (Lateral Misplacement) occurs when an obliquely incident beam crosses a curved speed boundary (classically the rectus abdominis muscle-fat border in the lower abdomen), bending laterally and duplicating a single midline structure (such as an early gestational sac or aorta) SIDE-BY-SIDE at the SAME depth—remedied by shifting transducer angle toward normal incidence. (4) Focal Banding produces an artificial bright horizontal stripe across the image at the transmit focal depth if TGC does not compensate for tight beam-energy concentration. (5) Range Ambiguity Artifact violates the timing assumption that every echo returns before the next pulse fires: when PRF is set too HIGH for a deep reflector (exceeding Max PRF = 77,000 / Depth), an echo from Pulse 1 arrives AFTER Pulse 2 has already fired, so the machine mistakes it for a shallow echo from Pulse 2 and plots the deep reflector TOO SHALLOW (at Depth_apparent = Depth_true - Max_Depth)! Lowering PRF (increasing imaging depth scale) resolves range ambiguity immediately.',
        examples: [
          'Scanning transversely across the lower midline rectus abdominis creates a curved fat-muscle refraction prism that duplicates a single intrauterine gestational sac side-by-side at equal depth.',
          'Low-level hazy echoes filling the anterior aspect of a distended urinary bladder disappear when changing probe orientation or activating a 1.5D matrix probe, confirming Slice-Thickness pseudosludge.',
          'At a maximum unambiguous depth of 10 cm (PRF = 7.7 kHz), a strong specular reflector sitting at 12 cm returns 26 µs after Pulse 2 fires, appearing falsely at 2 cm depth via Range Ambiguity.',
        ],
        nonExamples: [
          'Diagnosing twin gestation from two side-by-side sacs seen exclusively on a midline transverse rectus view without confirming in sagittal/lateral windows (classic rectus abdominis refraction duplication!).',
          'Raising PRF higher to eliminate Range Ambiguity (raising PRF worsens range ambiguity; LOWERING PRF / increasing depth gives deep echoes enough listening time to return before the next pulse!).',
        ],
        misconception: 'Examinees often confuse Mirror Image vs. Refraction Duplication direction: Mirror Image duplicates a structure DEEPER along the axial line across a strong reflector, whereas Refraction duplicates a structure SIDE-BY-SIDE laterally at the SAME depth; and Range Ambiguity plots deep echoes TOO SHALLOW!',
        dataRows: [
          ['Side & Grating Lobes', 'Off-axis beams -> false lateral echoes; Side = single crystal, Grating = array; Fix: Apodization, Subdicing, THI', 'Claiming side lobes arise solely in multi-element arrays or misplace echoes deeper'],
          ['Slice Thickness & Refraction', 'Slice Thickness = out-of-plane cystic pseudosludge (fix: 1.5D/2D); Refraction = SIDE-BY-SIDE duplicate at same depth (rectus)', 'Confusing side-by-side refraction duplication with deeper axial mirror-image duplication'],
          ['Range Ambiguity', 'PRF too high for deep target -> echo arrives after Pulse 2 -> plotted TOO SHALLOW; Fix: LOWER PRF (deeper scale)', 'Raising PRF to fix range ambiguity or thinking range ambiguity moves echoes deeper'],
        ],
        retrieval: [
          'How do Mirror Image duplication and Refraction duplication differ in the spatial position of the artifactual copy relative to the real structure?',
          'A deep reflector at 13 cm depth is imaged with a system PRF corresponding to a 10 cm maximum depth: at what apparent depth will Range Ambiguity display it, and what console adjustment fixes it?',
        ],
        transfer: 'Anchor beam & timing artifacts: Side(single)/Grating(array) lobes = off-axis lateral echoes (fix: apodization/subdicing/THI); Slice thickness = out-of-plane cyst pseudosludge (1.5D); Refraction = SIDE-BY-SIDE same depth (rectus); Range Ambiguity = PRF too high -> plotted TOO SHALLOW (fix: lower PRF).',
        check: {
          prompt: 'When an echo from a deep reflector arrives after the ultrasound system has already transmitted the next pulse, how is that reflector misplaced on the screen?',
          choices: [
            'Too shallow',
            'Too deep posteriorly',
            'Duplicated side by side',
            'Fused into comet tail',
          ],
          answerIndex: 0,
          rationale: 'In Range Ambiguity, a late-returning echo from Pulse 1 is mistakenly assigned to the just-fired Pulse 2, shortening its apparent travel time and displaying the reflector too shallow.',
        },
      },
    ],
  },
  {
    unit: 4,
    title: 'Chapter 4: Doppler Hemodynamics, Quality Assurance & Bioeffects / ALARA',
    summary: 'Master cardiovascular hemodynamics (continuity Q = vA, Poiseuille resistance R ∝ Lη/r⁴, modified Bernoulli ΔP = 4v², hydrostatic pressure, Reynolds > 2000), Doppler physics (f_D = 2f0v·cosθ/c, CW vs. PW, spectral broadening), Nyquist aliasing, color/power Doppler and wall filters, QA phantom tests, and Thermal/Mechanical Indices (TIS/TIB/TIC, MI = PNP/√f), cavitation, and ALARA.',
    sections: [
      {
        heading: 'Hemodynamics — Continuity Equation (Q = vA), Poiseuille’s Law (R ∝ Lη/r⁴), Modified Bernoulli (ΔP = 4v²), Hydrostatic Pressure & Reynolds Number (> 2000)',
        keyTerms: ['continuity volumetric flow conservation', 'poiseuille fourth power radius', 'modified bernoulli pressure drop', 'hydrostatic gravity pressure column', 'reynolds number turbulent threshold'],
        content: 'Blood circulation obeys fundamental fluid mechanics that sonographers decode directly from Doppler waveforms. Volumetric flow rate (Q) obeys Ohm’s hemodynamic analog Q = ΔP / R, driven by pressure energy gradients (not pressure alone). Under Poiseuille’s Law, vascular resistance R = (8 × L × η) / (π × r⁴), where L is vessel length, η is blood viscosity (elevated in polycythemia, reduced in anemia), and r is lumen RADIUS to the FOURTH power—making radius by far the most powerful determinant of resistance! Halving vessel radius increases resistance 16-fold (2⁴ = 16) and slashes flow to 1/16 at constant pressure. By the Continuity Equation (conservation of mass), volumetric flow Q = v × A stays constant across a focal stenosis (v1 × A1 = v2 × A2): as cross-sectional area shrinks inside a narrowing, blood velocity MUST INCREASE proportionally (a 50% diameter stenosis cuts radius in half, cuts area by 75% to 1/4, and quadruples velocity 4×!). By the Conservation of Energy / Bernoulli Principle, kinetic energy rises as blood accelerates through a stenosis while potential (pressure) energy DROPS locally across the narrowed jet; the Modified Bernoulli Equation quantifies this pressure gradient directly from peak stenotic velocity: ΔP (mmHg) = 4 × v² (m/s) (e.g., 3 m/s jet -> 36 mmHg drop). Smooth Laminar flow exhibits either Plug profile (uniform velocity at vessel entrance) or Parabolic profile (fastest at center, zero at walls, average = 1/2 peak); when the dimensionless Reynolds Number (Re = ρ × v × D / η) exceeds 2,000, flow breaks into chaotic Turbulent flow with eddies, spectral broadening, and audible bruits/thrills. Finally, Hydrostatic Pressure adds gravity’s blood-column weight to supine arterial pressure (100 mmHg everywhere supine): when standing, hydrostatic pressure is 0 mmHg at the heart, NEGATIVE above the heart (-30 to -50 mmHg at the head -> ~50–70 mmHg), and POSITIVE below the heart (+100 mmHg at the ankle -> ~200 mmHg)!',
        examples: [
          'If arterial blood travels at 40 cm/s through a 4.0 cm² lumen into a 1.0 cm² stenosis, continuity requires v2 = (40 × 4.0) / 1.0 = 160 cm/s.',
          'A stenotic aortic valve produces a continuous-wave Doppler peak jet velocity of 4.0 m/s; Modified Bernoulli yields a transvalvular pressure gradient of ΔP = 4 × 4² = 64 mmHg.',
          'In a standing patient with 100 mmHg mean arterial pressure at heart level, adding +100 mmHg hydrostatic column pressure produces ~200 mmHg measured pressure at the ankle.',
        ],
        nonExamples: [
          'Assuming that halving a vessel’s radius merely doubles vascular resistance (Poiseuille’s r⁴ dependence multiplies resistance by 2⁴ = 16-fold!).',
          'Expecting arterial pressure inside a tight carotid stenosis to RISE above pre-stenotic pressure (by Bernoulli energy conservation, kinetic velocity rises while lateral pressure DROPS inside the stenosis!).',
        ],
        misconception: 'Examinees frequently think blood pressure RISES inside a tight stenosis because velocity spikes: by Bernoulli’s Law, total energy stays constant, so soaring kinetic velocity inside the narrowing forces static pressure to DROP (ΔP = 4v²)!',
        dataRows: [
          ['Poiseuille & Continuity', 'R ∝ Lη / r⁴ (half r -> 16× R!); Q = vA -> half radius = 1/4 area = 4× velocity', 'Treating vascular resistance as inversely proportional to radius rather than r⁴'],
          ['Bernoulli & Reynolds', 'Modified Bernoulli: ΔP = 4v² (mmHg, v in m/s); Re > 2000 = Turbulent flow (spectral broadening)', 'Predicting higher static pressure inside a high-velocity stenotic jet'],
          ['Hydrostatic Pressure', 'Supine = 0 everywhere; Standing: Heart = 0, Head = -30 to -50 mmHg (lower), Ankle = +100 mmHg (higher)', 'Subtracting hydrostatic pressure at the standing ankle or adding it at the head'],
        ],
        retrieval: [
          'If a focal arterial plaque reduces lumen diameter by 50% (halving radius), what happens to cross-sectional area, Poiseuille resistance, and blood velocity across the narrowing?',
          'Compute the pressure gradient (mmHg) across a tricuspid regurgitant jet measuring 3.0 m/s via the Modified Bernoulli equation.',
        ],
        transfer: 'Anchor hemodynamics: Poiseuille R ∝ 1/r⁴ (half r = 16× R); Continuity Q = vA (half r = 4× v); Bernoulli ΔP = 4v² (pressure DROPS in stenosis!); Reynolds > 2000 = turbulent; Standing hydrostatic = +100 ankle / -30 head (supine = 0).',
        check: {
          prompt: 'Continuous-wave Doppler across a stenotic aortic valve records a peak jet velocity of 4.0 m/s. Using the Modified Bernoulli equation, what is the peak pressure gradient?',
          choices: [
            '64 mmHg',
            '16 mmHg gradient',
            '32 mmHg gradient',
            '128 mmHg gradient',
          ],
          answerIndex: 0,
          rationale: 'Under the Modified Bernoulli equation ΔP = 4v², squaring 4.0 m/s gives 16 and multiplying by 4 yields a peak pressure gradient of exactly 64 mmHg.',
        },
      },
      {
        heading: 'Doppler Physics (f_D = 2·f0·v·cos(θ)/c), Angle Dependence (cos 60° = 0.5), CW vs. PW Doppler & Spectral Broadening',
        keyTerms: ['doppler shift equation cosine', 'sixty degree angle ceiling', 'continuous vs pulsed doppler', 'fast fourier transform spectrum', 'turbulent spectral window fill-in'],
        content: 'The Doppler Effect is the change in echo frequency caused by moving red blood cells: motion TOWARD the transducer produces a POSITIVE Doppler shift (received frequency > transmitted frequency, displayed ABOVE baseline), whereas motion AWAY produces a NEGATIVE shift (received < transmitted, BELOW baseline). The exact Doppler Equation is f_D = (2 × f0 × v × cos θ) / c, where the factor of 2 accounts for two Doppler shifts (approaching the RBC and reflecting back), f0 is operating frequency (Hz), v is RBC velocity (m/s), c is 1540 m/s, and θ is the Doppler insonation angle between the sound beam and blood-flow vector. Notice that clinical Doppler shifts fall in the AUDIBLE range (~20 Hz to 20 kHz)! Angle cosine dependence is critical: at 0° (parallel), cos(0°) = 1.0 (100% accurate velocity); at 60°, cos(60°) = 0.50 (50% shift); at 90° (perpendicular), cos(90°) = 0 (ZERO Doppler shift detected!). Because cosine changes steeply above 60°, small cursor alignment errors produce huge velocity overestimations above 60°—vascular protocols strictly keep θ <= 60° (ideally 45°–60° in vessels, 0° in cardiac jets). Compare Continuous-Wave (CW) vs. Pulsed-Wave (PW) Doppler: CW uses TWO crystals (one always transmitting, one always receiving) -> NO ALIASING (measures extreme stenotic jets!) but NO RANGE RESOLUTION (range ambiguity along the entire beam); PW uses ONE crystal alternating transmit/listen with a selectable Sample Volume (gate) -> EXACT RANGE RESOLUTION (pinpoints exact vessel depth!) at the trade-off of ALIASING! Spectral Doppler analyzes velocities via Fast Fourier Transform (FFT), displaying velocity (Y-axis) vs. time (X-axis) and RBC count (brightness): normal laminar flow shows a thin envelope with a crisp black "spectral window" underneath, whereas post-stenotic turbulence fills in the window—known as Spectral Broadening (which can also arise artifactually from excessive Doppler gain or an oversized sample gate).',
        examples: [
          'A 3.85 MHz Doppler beam strikes 1.0 m/s blood flow at 0° (cos 0° = 1.0), yielding f_D = (2 × 3,850,000 × 1.0 × 1.0) / 1540 = 5,000 Hz (5.0 kHz); tilting to 60° (cos 60° = 0.5) cuts the shift exactly in half to 2,500 Hz.',
          'When an operator accidentally sets the angle-correction cursor to 75° instead of a true 60° angle, dividing by the tiny cos(75°) = 0.259 wildly OVERESTIMATES true blood velocity.',
          'Evaluating a 5.5 m/s aortic stenosis jet requires Continuous-Wave (CW) Doppler because PW Doppler would alias severely at cardiac depths.',
        ],
        nonExamples: [
          'Insonating a carotid artery at 90° perpendicular to vessel flow (cos 90° = 0 produces zero Doppler shift—unlike B-mode where 90° gives the brightest specular wall reflection!).',
          'Using CW Doppler to prove whether high velocity originates specifically in the distal left ventricular outflow tract versus the aortic valve itself (CW lacks range resolution!).',
        ],
        misconception: 'Examinees frequently mix up ideal B-mode vs. Doppler angles: B-Mode wants 90° PERPENDICULAR incidence for bright specular walls, whereas Doppler wants 0° PARALLEL (or <= 60° in vascular) because cos(90°) = 0 erases the Doppler shift completely!',
        dataRows: [
          ['Doppler Shift Equation', 'f_D = 2·f0·v·cos(θ) / c; Audible kHz range; cos(0°)=1, cos(60°)=0.5, cos(90°)=0; Vascular θ <= 60°', 'Scanning blood vessels at 90° or allowing vascular Doppler angle above 60°'],
          ['CW vs. PW Doppler', 'CW = 2 crystals, NO aliasing, NO range res; PW = 1 crystal, EXACT range res (gate), ALIASES', 'Claiming CW Doppler offers precise depth localization or that PW Doppler never aliases'],
          ['FFT & Spectral Broadening', 'FFT displays Velocity(Y) vs Time(X); Laminar = clean window; Turbulent = window fill-in (broadening)', 'Assuming a filled-in spectral window automatically proves laminar plug flow'],
        ],
        retrieval: [
          'Calculate the exact Doppler shift (Hz) for a 5.0 MHz probe interrogating 0.77 m/s blood flow at 0° versus 60° in soft tissue.',
          'Why is CW Doppler immune to aliasing while PW Doppler suffers aliasing, and what clinical advantage does PW retain over CW?',
        ],
        transfer: 'Anchor Doppler physics: f_D = 2f0v·cos(θ)/c (audible kHz!); cos(0°)=1, cos(60°)=0.5, cos(90°)=0 (keep vascular <= 60°); CW = 2 crystals, NO alias, NO range res; PW = 1 crystal, range gate, ALIASES; FFT -> turbulence fills window (spectral broadening).',
        check: {
          prompt: 'A 3.85 MHz Doppler beam interrogates blood flowing at 1.0 m/s in soft tissue (1,540 m/s) at a 60° insonation angle. What Doppler shift frequency is produced?',
          choices: [
            '2,500 Hz',
            '5,000 hertz shift',
            '1,250 hertz shift',
            '7,500 hertz shift',
          ],
          answerIndex: 0,
          rationale: 'Using f_D = 2 × 3,850,000 × 1.0 × cos(60°) / 1,540 with cos(60°) = 0.5 gives 7,700,000 × 0.5 / 1,540 = 2,500 Hz.',
        },
      },
      {
        heading: 'Nyquist Limit (PRF/2), Aliasing Remedies, Color Doppler Autocorrelation/Packet Size, Power Doppler & Wall Filter',
        keyTerms: ['nyquist limit half prf', 'aliasing wraparound velocity remedies', 'color autocorrelation packet ensemble', 'power doppler nondirectional sensitivity', 'high-pass wall filter clutter'],
        content: 'Because Pulsed-Wave (PW) and Color Doppler sample blood flow discontinuously at the Pulse Repetition Frequency (PRF), they suffer Aliasing whenever the Doppler shift exceeds the Nyquist Limit = PRF / 2! Visually, spectral aliasing chops off the peak of a high-velocity waveform and wraps it around to the OPPOSITE side of the baseline (resembling reversed flow), while color aliasing flips directly from bright red to bright blue WITHOUT passing through black! Every SPI candidate must memorize ALL SIX remedies to eliminate aliasing: (1) INCREASE PRF / Velocity Scale (raises Nyquist limit directly—best first console step!); (2) SHIFT THE BASELINE down (unwraps single-direction flow up to the full PRF); (3) LOWER transducer operating frequency f0 (reduces f_D linearly so it fits under Nyquist); (4) DECREASE imaging depth (allows higher PRF); (5) INCREASE Doppler angle toward 60° (smaller cos θ lowers f_D, though stay <= 60°); or (6) SWITCH TO CONTINUOUS-WAVE (CW) DOPPLER (eliminates aliasing completely!). Color Flow Doppler is a pulsed-wave technique that computes MEAN velocity (NOT peak!), direction (BART: Blue Away, Red Toward—check color bar!), and variance (green = turbulence) across a 2D box using Autocorrelation (faster than FFT!). Each color line fires multiple pulses called Packet Size (Ensemble Length, typically 3–20 pulses): INCREASING packet size improves color sensitivity and velocity accuracy, but DECREASES frame rate (temporal resolution); shrinking the color box width improves frame rate! Power Doppler (Color Doppler Energy) maps solely the AMPLITUDE/STRENGTH of returning RBC signals—yielding HIGHEST sensitivity to tiny slow vessels, angle-INDEPENDENCE (except 90°), and NO ALIASING, at the trade-off of NO velocity and NO flow-direction information (and high flash-motion artifact). Finally, the Wall Filter (High-Pass Filter) strips out low-frequency, high-amplitude tissue/vessel-wall clutter; setting the wall filter too HIGH accidentally erases true slow diastolic or venous blood flow!',
        examples: [
          'A PW Doppler exam running at a PRF of 8,000 Hz has a Nyquist Limit of 4,000 Hz; a 5,200 Hz positive shift aliases and wraps into the negative channel until the sonographer raises PRF scale or shifts the baseline.',
          'Increasing Color Doppler packet size from 6 to 14 pulses improves detection of sluggish portal vein flow while cutting color frame rate more than in half.',
          'To verify subtle intratesticular microvascularity in suspected torsion, Power Doppler outperforms standard Color Doppler because it ignores velocity/direction to maximize slow-flow sensitivity without aliasing.',
        ],
        nonExamples: [
          'Switching to a HIGHER-frequency Doppler transducer to fix spectral aliasing (higher f0 INCREASES Doppler shift f_D, making aliasing WORSE—switch to a LOWER-frequency probe!).',
          'Cranking the Wall Filter up to 400 Hz while checking for slow calf-vein DVT flow (an overly aggressive high-pass wall filter wipes out real slow venous flow, mimicking total thrombosis!).',
        ],
        misconception: 'Examinees frequently confuse Color Doppler vs. Spectral PW Doppler velocity metrics and algorithms: Spectral PW uses FFT and displays PEAK + full spectrum of velocities, whereas Color Doppler uses AUTOCORRELATION and displays MEAN velocity (with green variance for turbulence); Power Doppler shows NO speed and NO direction!',
        dataRows: [
          ['Nyquist & Aliasing Fixes', 'Nyquist = PRF / 2; Fix: Raise PRF/scale, Shift Baseline, LOWER f0, shallower depth, switch to CW', 'Raising transducer frequency or deepening the sample gate to solve aliasing'],
          ['Color Doppler Mechanics', 'Pulsed-wave; Autocorrelation -> MEAN velocity + direction + variance; Bigger packet = better color, LOWER FR', 'Assuming Color Doppler uses FFT or reports true peak systolic velocity like PW'],
          ['Power Doppler & Wall Filter', 'Power = slow-flow sensitivity, NO alias, NO speed/direction; Wall Filter (high-pass) cuts low-freq tissue motion', 'Setting wall filter too high and mistaking erased diastolic flow for absent flow'],
        ],
        retrieval: [
          'What is the Nyquist Limit at a PRF of 6,000 Hz, and which four console changes immediately reduce or eliminate PW aliasing?',
          'Compare Color Flow Doppler and Power Doppler across signal processing, aliasing susceptibility, directional information, and slow-flow sensitivity.',
        ],
        transfer: 'Anchor Nyquist & Color: Nyquist = PRF/2; Fix aliasing: ↑PRF, shift baseline, ↓f0, ↓depth, CW; Color = PW + Autocorrelation (MEAN v, packet↑ -> FR↓); Power = best slow-flow sensitivity, NO alias, NO direction/speed; Wall filter = high-pass (too high erases slow flow!).',
        check: {
          prompt: 'During a pulsed-wave Doppler carotid scan operating at a PRF of 10,000 Hz, above what Doppler shift frequency will spectral wraparound aliasing begin?',
          choices: [
            '5,000 Hz',
            '10,000 hertz limit',
            '20,000 hertz limit',
            '2,500 hertz limit',
          ],
          answerIndex: 0,
          rationale: 'The Nyquist Limit equals exactly half the Pulse Repetition Frequency (PRF / 2 = 10,000 / 2 = 5,000 Hz); any shift above 5,000 Hz wraps around the baseline.',
        },
      },
      {
        heading: 'Quality Assurance Phantoms — Dead Zone, Axial/Lateral/Vertical/Horizontal Calibration, Sensitivity & Grayscale Dynamic Range',
        keyTerms: ['tissue equivalent qa phantom', 'dead zone superficial pins', 'vertical horizontal distance accuracy', 'doppler string flow phantom', 'hydrophone acoustic output'],
        content: 'Routine Quality Assurance (QA) verifies consistent ultrasound image geometry, sensitivity, and Doppler accuracy over time using standardized test objects and phantoms—preventing subtle hardware drift before clinical misdiagnosis occurs. The gold standard for B-mode QA is the Tissue-Equivalent Phantom, constructed with graphite-loaded agar or urethane gel replicating soft tissue propagation speed (1540 m/s), attenuation (0.5–0.7 dB/cm/MHz), and parenchymal speckle backscatter (older AIUM 100-mm wire test objects lacked tissue-equivalent attenuation and speckle). Embedded nylon monofilament pin groups and anechoic/hyperechoic cylinders evaluate seven core parameters: (1) Dead Zone (Ring-Down Distance)—shallowest depth where reliable echoes appear (tested by diagonal superficial pins near the top; widens if crystal damping or pulser fails); (2) Axial Resolution—closely spaced vertical pin clusters along the beam axis; (3) Lateral Resolution—horizontally spaced pins evaluated at focal and non-focal depths; (4) Vertical (Depth) Distance Calibration—pins spaced at known vertical intervals (e.g., 2 cm) checking accurate 1540 m/s timing; (5) Horizontal Distance Calibration—pins spaced horizontally checking scan-line geometry; (6) System Sensitivity (Maximum Depth of Visualization)—deepest depth where baseline phantom speckle or faint pins remain visible at fixed gain/power (earliest indicator of decaying transducer crystals!); (7) Grayscale / Contrast Resolution & Functional Resolution—anechoic cysts and varied-echogenicity cylinders testing dynamic range and fill-in (slice thickness). For Doppler QA, a String Phantom (motorized calibrated filament) or Flow Phantom (pumped blood-mimicking fluid) verifies velocity accuracy, gate registration, and sensitivity; for acoustic output bioeffects calibration (NIST/FDA), a Hydrophone (miniature piezoelectric receiver) maps beam pressure/intensity profiles while a Radiation Force Balance measures total acoustic power (watts).',
        examples: [
          'If a tissue-equivalent phantom’s vertical pins placed 2.0 cm apart measure 2.0 cm accurately but horizontal pins placed 3.0 cm apart read 3.4 cm, the system has a Horizontal Distance Calibration failure.',
          'Over six months, the deepest visible speckle line at standardized gain drops from 14 cm to 11 cm—documenting progressive System Sensitivity loss from aging transducer crystals or cable damage.',
          'Measuring peak negative pressure (PNP) in megapascals to verify Mechanical Index requires scanning a calibrated miniature Hydrophone across the ultrasound beam inside a degassed water tank.',
        ],
        nonExamples: [
          'Using a standard tissue-equivalent B-mode pin phantom alone to calibrate Pulsed-Wave Doppler peak velocity accuracy (Doppler velocity accuracy requires a moving String Phantom or Flow Phantom!).',
          'Checking axial resolution with horizontally spaced side-by-side phantom pins (horizontal pins assess Lateral Resolution and Horizontal Calibration; Axial Resolution uses closely spaced VERTICAL pins!).',
        ],
        misconception: 'Examinees regularly mix up the QA measurement tools: Tissue-Equivalent Phantom = B-mode grayscale/resolution/calibration; String or Flow Phantom = Doppler velocity & gate accuracy; Hydrophone = local beam pressure/intensity/PNP/MI; Radiation Force Balance = total acoustic power (watts)!',
        dataRows: [
          ['Tissue-Equivalent Phantom', 'Matches 1540 m/s + 0.5–0.7 dB/cm/MHz + speckle; Pins test Dead Zone, Axial, Lateral, Vert/Horiz Calib', 'Using an outdated AIUM 100-mm wire test object to evaluate grayscale contrast/speckle'],
          ['Sensitivity & Grayscale', 'Sensitivity = max depth of visualization (early crystal failure sign); Anechoic cysts test contrast & slice thickness', 'Confusing dead zone (superficial ring-down blind spot) with deep sensitivity limit'],
          ['Doppler & Output QA', 'Doppler = String/Flow phantom; Local pressure/PNP/beam profile = Hydrophone; Total power = Force Balance', 'Using a radiation force balance to measure localized spatial peak negative pressure'],
        ],
        retrieval: [
          'Which specific QA test instrument measures total acoustic power in watts versus localized peak negative pressure in megapascals?',
          'On a tissue-equivalent phantom, what exact failure is revealed by widening of the superficial Dead Zone versus loss of Maximum Depth of Visualization?',
        ],
        transfer: 'Anchor QA: Tissue-Equivalent Phantom (1540 m/s + speckle) -> Dead Zone (top), Axial (vertical pins), Lateral (horiz pins), Vert/Horiz Calib, Sensitivity (deepest speckle), Cysts (contrast/slice); Doppler = String/Flow Phantom; Local pressure = Hydrophone; Total power = Radiation Force Balance.',
        check: {
          prompt: 'Which precision acoustic metrology device is placed in a degassed water tank to measure spatial beam pressure profiles and peak negative pressure for Mechanical Index verification?',
          choices: [
            'Hydrophone',
            'Radiation force balance',
            'Tissue-equivalent phantom',
            'Doppler string test phantom',
          ],
          answerIndex: 0,
          rationale: 'A miniature calibrated piezoelectric hydrophone samples localized pressure waveforms across the ultrasound beam to measure spatial peak intensities and peak negative pressure.',
        },
      },
      {
        heading: 'Bioeffects & Patient Safety — Thermal Index (TIS/TIB/TIC), Mechanical Index (MI = PNP/√f), Stable vs. Inertial Cavitation, Output Power vs. Gain & ALARA',
        keyTerms: ['thermal index tis tib tic', 'mechanical index pnp frequency', 'stable vs inertial cavitation', 'fda spta 720 intensity limit', 'alara prudent exposure principle'],
        content: 'Diagnostic ultrasound has an extraordinary clinical safety record with NO confirmed adverse bioeffects in humans at standard diagnostic levels, yet high-energy beams can theoretically induce two physical mechanisms: Thermal (heating via tissue absorption) and Mechanical/Non-Thermal (Acoustic Cavitation—interaction of sound with gas microbubbles). Because acoustic output varies by mode (highest SPTA typically in Pulsed-Wave Spectral Doppler because a stationary high-PRF beam concentrates energy on one spot; lowest in 2D B-mode!), the FDA/AIUM Output Display Standard (ODS) mandates real-time on-screen safety indices: (1) Thermal Index (TI)—ratio of current acoustic power to the power required to raise tissue temperature by 1°C, reported in three anatomical models: TIS (Soft Tissue—early first-trimester embryo before bone ossification), TIB (Bone at Focus—second/third-trimester fetal ossified bone; highest risk of heating because bone absorbs strongly!), and TIC (Cranial Bone at Surface—adult/neonatal transcranial Doppler). AIUM states no confirmed bioeffects occur when tissue temperature rise stays < 2°C above normal (37°C) or unfocused SPTA < 100 mW/cm² (focused < 1,000 mW/cm² = 1 W/cm²); FDA caps diagnostic SPTA at <= 720 mW/cm² (Track 3). (2) Mechanical Index (MI = Peak Negative Pressure [MPa] / √f [MHz]) estimates the likelihood of mechanical cavitation—higher peak rarefactional pressure and LOWER frequency raise MI! FDA caps diagnostic MI at <= 1.9. Cavitation occurs in two forms: Stable (Non-Inertial) Cavitation (bubbles oscillate rhythmically, creating microstreaming and shear stress) versus Transient (Inertial) Cavitation (violent bubble expansion and catastrophic collapse producing extreme localized shockwaves, high temperatures, and free radicals—especially dangerous near gas-bearing lung/bowel or with IV microbubble contrast agents!). Under ALARA (As Low As Reasonably Achievable), sonographers minimize patient exposure by keeping dwell time short, optimizing Receiver Gain FIRST before Output Power, avoiding unnecessary PW Doppler on first-trimester embryos (prefer M-mode for fetal heart rate!), and monitoring TI and MI continuously.',
        examples: [
          'A beam producing a Peak Negative Pressure (PNP) of 2.4 MPa at a transducer frequency of 4.0 MHz yields MI = 2.4 / √4.0 = 2.4 / 2.0 = 1.2 (safely below the FDA 1.9 limit).',
          'During a 24-week fetal biometric scan over ossified fetal skull and spine, the sonographer monitors TIB (Thermal Index for Bone) because bone absorbs acoustic energy far more strongly than soft tissue.',
          'To document early first-trimester embryonic cardiac activity under ALARA, M-mode is preferred over Pulsed-Wave Spectral Doppler because PW Doppler concentrates much higher SPTA thermal output at the embryo.',
        ],
        nonExamples: [
          'Using Pulsed-Wave Spectral Doppler routinely to listen to a 7-week embryonic heartbeat when M-mode documents heart rate safely at a fraction of the SPTA thermal output.',
          'Assuming higher ultrasound frequency increases Mechanical Index (MI = PNP / √f is INVERSELY proportional to √f—LOW frequency and HIGH negative pressure maximize cavitation risk!).',
        ],
        misconception: 'Examinees regularly flip how frequency affects Thermal vs. Mechanical risk: HIGHER frequency increases tissue ABSORPTION (heating in superficial tissue), whereas LOWER frequency INCREASES Mechanical Index (MI = PNP / √f) and cavitation risk; and PW Doppler carries the HIGHEST SPTA output among routine imaging modes!',
        dataRows: [
          ['Thermal Index & SPTA', 'TI = Power / Power_for_1°C; TIS (soft/1st tri), TIB (fetal bone, 2nd/3rd tri), TIC (cranial); FDA SPTA <= 720 mW/cm²', 'Monitoring TIS instead of TIB during 2nd/3rd-trimester scanning over ossified fetal bone'],
          ['Mechanical Index & Cavitation', 'MI = PNP (MPa) / √f (MHz) <= 1.9 FDA cap; Stable = oscillation/microstreaming; Inertial = violent collapse/shockwaves', 'Claiming higher ultrasound frequency increases Mechanical Index and cavitation likelihood'],
          ['ALARA & Mode Exposure', 'PW Doppler = highest SPTA; 2D B-mode = lowest; Prefer M-mode in 1st trimester; Raise Gain BEFORE Output Power', 'Using routine PW Doppler on early embryos or increasing Output Power before Receiver Gain'],
        ],
        retrieval: [
          'Calculate Mechanical Index (MI) when Peak Negative Pressure equals 3.0 MPa at 9.0 MHz versus 3.0 MPa at 2.25 MHz, and state which exceeds the FDA 1.9 ceiling.',
          'Why does Pulsed-Wave Spectral Doppler carry a higher thermal SPTA exposure risk than 2D B-mode imaging, and which mode does ALARA favor for first-trimester fetal heart rate?',
        ],
        transfer: 'Anchor bioeffects & ALARA: TIS=soft/early, TIB=fetal bone (watch 2nd/3rd tri!), TIC=cranial; FDA SPTA <= 720 mW/cm² & MI <= 1.9; MI = PNP/√f (low f = higher MI!); Inertial cavitation = violent collapse; PW Doppler = highest SPTA -> use M-mode for 1st-tri FHR; Gain BEFORE Power!',
        check: {
          prompt: 'An ultrasound transducer operating at 4.0 MHz generates a peak rarefactional (negative) pressure of 2.8 MPa. What is the resulting Mechanical Index (MI)?',
          choices: [
            '1.40',
            '0.70 mechanical index',
            '2.80 mechanical index',
            '5.60 mechanical index',
          ],
          answerIndex: 0,
          rationale: 'Mechanical Index equals Peak Negative Pressure divided by the square root of frequency: MI = 2.8 / √4.0 = 2.8 / 2.0 = 1.40, remaining below the 1.9 FDA limit.',
        },
      },
    ],
  },
];

function buildArdmsSpiDiagrams() {
  return [
    {
      id: 'spi-diag-01-acoustic-physics-tissue',
      title: 'Acoustic Wave Mechanics, Decibels, Pulsed Parameters, Attenuation & Range Equation',
      chapterId: 'spi-ch-01',
      unitId: 'spi-d1-acoustic-physics-tissue',
      caption: 'Visual acoustic physics summary linking wave equations, soft-tissue speed (1540 m/s), intensity hierarchy, decibel shortcuts, pulsed timing, 0.5 dB/cm/MHz attenuation, acoustic impedance, Snell’s Law, and the 13 µs/cm range rule.',
      altText: 'Diagram summarizing sound wave period T equals 1 over f, wavelength equals 1.54 over f millimeters in soft tissue at 1540 meters per second, stiffness dominance over density, power proportional to amplitude squared, intensity ranking SPTP greater than SPPA greater than SPTA greater than SATA, decibel rules plus 3 dB doubles and plus 10 dB multiplies by ten, pulsed wave PD, SPL, PRP, PRF, duty factor, soft tissue attenuation 0.5 dB per cm per MHz and HVL equals 6 over f cm, acoustic impedance Z equals density times speed, intensity reflection coefficient, Snell Law refraction, and 13 microsecond per cm round-trip range equation with max PRF 77,000 divided by depth.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="Acoustic Physics, Decibels, Pulsed Sound, Attenuation and Range Equation"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">Acoustic Physics, Pulsed Sound &amp; Tissue Interaction</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#1e3a8a">Waves, Intensity, Decibels &amp; Pulsed Math</text><text x="187" y="100" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#1d4ed8">T = 1/f · λ = 1.54 / f (mm) · c = 1540 m/s</text><text x="187" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">P ∝ A² · I = P/A · SPTP &gt; SPPA &gt; SPTA (Heat) &gt; SATA</text><text x="187" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">+3 dB = 2x · -3 dB = 1/2 · +10 dB = 10x · -20 dB = 1%</text><text x="187" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">PD = n/f · SPL = nλ · Depth UP -&gt; PRP UP, PRF &amp; DF DOWN</text><text x="187" y="202" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#1e3a8a">Speed Order: Air (330) &lt; Fat (1450) &lt; Soft (1540) &lt; Bone (4080)</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#ecfdf5" stroke="#047857" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#064e3b">Attenuation, Impedance, Snell &amp; Range</text><text x="533" y="100" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#047857">Atten = 0.5 × f × path (dB) · HVL = 6 / f (cm)</text><text x="533" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Absorption #1 · Rayleigh Scatter ∝ f⁴ (RBCs)</text><text x="533" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Z = ρc · IRC = [(Z2-Z1)/(Z2+Z1)]² · IRC + ITC = 100%</text><text x="533" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Refraction: Oblique + c1≠c2 (c2&gt;c1 bends away)</text><text x="533" y="202" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#064e3b">Range: 13 µs/cm Round-Trip · Max PRF = 77,000 / Depth(cm)</text></svg>',
    },
    {
      id: 'spi-diag-02-transducers-resolution',
      title: 'Transducer Anatomy, Beam Geometry, Axial/Lateral/Elevational Resolution & Arrays',
      chapterId: 'spi-ch-02',
      unitId: 'spi-d2-transducers-resolution',
      caption: 'Visual transducer and resolution guide contrasting PZT half-wave and matching quarter-wave layers, damping/Q-factor, near-zone Fresnel length, LARRD vs. LATA resolution, array types, electronic beamforming, and Spaulding HLD.',
      altText: 'Diagram detailing PZT active element half-wavelength thickness and Curie point depolarization, quarter-wavelength matching layer, impedance order PZT greater than matching layer greater than gel greater than skin, backing damping widening bandwidth and lowering Q-factor, near-zone Fresnel length D squared f over 4c, beam width D over 2 at focus, axial resolution LARRD equals SPL over 2, lateral resolution LATA equals beam width, elevational slice thickness, linear rectangular sequential arrays, phased sector arrays with nanosecond steering and focusing delays, dynamic receive focusing with zero frame-rate cost, apodization voltage tapering, and Spaulding semi-critical high-level disinfection for endocavitary probes.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="Transducer Construction, Beam Geometry, Resolution and Array Architecture"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">Ultrasound Transducers, Beam Geometry &amp; Resolution</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#fefce8" stroke="#a16207" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#713f12">PZT Construction, Beam &amp; Spatial Axes</text><text x="187" y="100" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#854d0e">PZT = λ/2 · Matching = λ/4 · Z: PZT &gt; Match &gt; Gel &gt; Skin</text><text x="187" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Backing: Short SPL · Wide BW · Low Q · Lower Sens</text><text x="187" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">NZL = D²f/(4c) · Focus Width = D/2 · Big D/f = Less Div</text><text x="187" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Axial (LARRD) = SPL/2 · Lateral (LATA) = Beam Width</text><text x="187" y="202" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#713f12">Elevational = Slice Thickness (Fixed 1D vs. Active 1.5D/2D)</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#eef2ff" stroke="#4338ca" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#312e81">Arrays, Beamforming &amp; Probe Safety</text><text x="533" y="100" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#4338ca">Linear=Rect · Convex=Blunt Sector · Phased=Rib Sector</text><text x="533" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Steer = Slope Delay · Focus = Curved Delay (Outer 1st)</text><text x="533" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Dynamic Receive Focus = Auto, 0 Frame-Rate Penalty</text><text x="533" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Apodization = Edge Voltage Taper (Kills Side/Grating)</text><text x="533" y="202" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#312e81">Endocavitary (TV/TR/TEE) = Sheath + High-Level Disinfect</text></svg>',
    },
    {
      id: 'spi-diag-03-instrumentation-artifacts',
      title: 'Receiver Five Functions, Scan Conversion, Temporal Resolution & Ultrasound Artifacts',
      chapterId: 'spi-ch-03',
      unitId: 'spi-d3-instrumentation-artifacts',
      caption: 'Visual pulse-echo instrumentation and artifact matrix mapping the five receiver functions, bit-depth grayscale, pre/post processing, frame rate, tissue harmonics, and propagation/attenuation/beam/timing artifacts.',
      altText: 'Diagram mapping receiver five functions amplification, TGC compensation, logarithmic compression, automatic non-adjustable demodulation, and reject; scan converter grayscale shades 2 to the n bits; preprocessing live-only write zoom versus postprocessing frozen read zoom; frame rate 77,000 divided by depth times lines times foci; M-mode peak temporal resolution; tissue second harmonics 2 f0 generated in tissue; propagation artifacts reverberation, comet tail, ring-down, deeper mirror image, slower speed too deep error; attenuation artifacts shadowing, edge shadow, and posterior enhancement; and beam-timing artifacts side/grating lobes, slice-thickness fill-in, side-by-side refraction duplication, and shallow range ambiguity.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="Pulse-Echo Instrumentation, Display Modes and Ultrasound Artifacts"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">Pulse-Echo Instrumentation, Modes &amp; Image Artifacts</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#fff7ed" stroke="#c2410c" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#7c2d12">Receiver, Scan Converter &amp; Frame Rate</text><text x="187" y="100" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#9a3412">A-C-C-D-R: Amp · TGC · Comp · Demod(Auto!) · Reject</text><text x="187" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Narrow Dyn Range = High Contrast · Gray Shades = 2^n</text><text x="187" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Write Zoom = Pre/Live Rescan · Read Zoom = Post/Frozen</text><text x="187" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">FR = 77,000 / (Depth × Lines × Foci) · M-Mode = Top TR</text><text x="187" y="202" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#7c2d12">Harmonics = 2×f0 Born in Tissue · Stiff = Fast Shear Wave</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#fef2f2" stroke="#dc2626" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#991b1b">Diagnostic Ultrasound Artifact Matrix</text><text x="533" y="100" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#b91c1c">Reverb=Equal · Comet=Tight · Ring-Down=Gas Resonance</text><text x="533" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Mirror = Deeper Across Diaphragm · Slow c -&gt; Too Deep</text><text x="533" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Shadow = Stone/Bone · Enhance = Fluid Cyst · Edge = Bend</text><text x="533" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Lobes = Lateral · Slice = Cyst Fill · Refract = Side-by-Side</text><text x="533" y="202" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#7f1d1d">Range Ambiguity = High PRF -&gt; Too Shallow (Fix: ↓PRF)</text></svg>',
    },
    {
      id: 'spi-diag-04-doppler-qa-bioeffects',
      title: 'Doppler Hemodynamics, Nyquist Aliasing, QA Phantoms & Bioeffects / ALARA',
      chapterId: 'spi-ch-04',
      unitId: 'spi-d4-doppler-qa-bioeffects',
      caption: 'Visual Doppler, QA, and bioeffects blueprint combining Poiseuille/Continuity/Bernoulli math, Doppler cosine physics, Nyquist aliasing remedies, phantom testing, Thermal/Mechanical Indices, and ALARA.',
      altText: 'Diagram synthesizing Continuity Q equals vA, Poiseuille resistance inversely proportional to radius to the fourth power, Modified Bernoulli delta P equals 4 v squared, Reynolds above 2000 turbulence, standing hydrostatic pressure, Doppler equation 2 f0 v cos theta over c, cos 60 degrees equals 0.5, CW no aliasing versus PW range gate, Nyquist limit PRF over 2 and aliasing remedies, color Doppler autocorrelation mean velocity versus power Doppler slow-flow sensitivity, QA tissue-equivalent phantom, string phantom, hydrophone, radiation force balance, Thermal Indices TIS TIB TIC, Mechanical Index PNP over square root of frequency capped at 1.9, FDA SPTA 720 mW per cm squared cap, and ALARA Gain before Output Power.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="Doppler Hemodynamics, Quality Assurance Phantoms and ALARA Bioeffects"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">Doppler Hemodynamics, Quality Assurance &amp; Bioeffects / ALARA</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#ecfdf5" stroke="#047857" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#064e3b">Hemodynamics, Doppler &amp; Aliasing</text><text x="187" y="100" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#047857">R ∝ 1/r⁴ (½r = 16×R) · Q = vA · ΔP = 4v² · Re &gt; 2000</text><text x="187" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">f_D = 2·f0·v·cos(θ)/c · cos60°=0.5 · Keep θ ≤ 60°</text><text x="187" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">CW = No Alias / No Range · PW = Gate / Aliases</text><text x="187" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Nyquist = PRF/2 · Fix: ↑PRF, Shift Base, ↓f0, ↓Depth, CW</text><text x="187" y="202" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#064e3b">Color=Autocorr(Mean) · Power=Slow/No Alias · Wall=High-Pass</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#f5f3ff" stroke="#6d28d9" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#4c1d95">QA Phantoms, Bioeffects &amp; ALARA</text><text x="533" y="100" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#5b21b6">Tissue Phantom=B-Mode · String/Flow=Doppler · Hydro=PNP</text><text x="533" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">TI: TIS(Soft/1st Tri) · TIB(Fetal Bone) · TIC(Cranial)</text><text x="533" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">MI = PNP / √f ≤ 1.9 · FDA SPTA ≤ 720 mW/cm²</text><text x="533" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Cavitation: Stable (Oscillate) vs. Inertial (Collapse)</text><text x="533" y="202" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#4c1d95">ALARA: Gain Before Power · M-Mode (Not PW) in 1st Tri</text></svg>',
    },
  ];
}

module.exports = { SPI_CHAPTER_SPECS, buildArdmsSpiDiagrams };
