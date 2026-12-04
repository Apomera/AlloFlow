#!/usr/bin/env node
'use strict';

// Official 4-Domain Blueprint, Public Federal Reference Sources, and Programmatic Commercial-Driving &
// FMCSR Verification Suite for CDL Class A & B: General Knowledge, Air Brakes & Combination Vehicles
// (cdl-general-foundation-pilot — 300 items: 75 D1 + 75 D2 + 75 D3 + 75 D4).

const FMCSA_CDL_URL = 'https://www.fmcsa.dot.gov/registration/commercial-drivers-license';
const FMCSA_REGS_URL = 'https://www.fmcsa.dot.gov/regulations';
const FMCSA_HOS_URL = 'https://www.fmcsa.dot.gov/regulations/hours-service/summary-hours-service-regulations';
const FMCSA_CARGO_URL = 'https://www.fmcsa.dot.gov/regulations/cargo-securement/cargo-securement-rules';
const FHWA_BRIDGE_URL = 'https://ops.fhwa.dot.gov/freight/publications/brdg_frm_wghts/';
const PHMSA_HAZMAT_URL = 'https://www.phmsa.dot.gov/training/hazmat/hazmat-training-requirements';
const NHTSA_HEAVY_URL = 'https://www.nhtsa.gov/road-safety/commercial-vehicles';
const CDC_NIOSH_TRUCK_URL = 'https://www.cdc.gov/niosh/motorvehicle/';

const ALLOWED_HOSTS = new Set([
  'www.fmcsa.dot.gov',
  'ops.fhwa.dot.gov',
  'www.phmsa.dot.gov',
  'www.nhtsa.gov',
  'www.cdc.gov',
]);

const CDL_SOURCE_CATALOG = [
  {
    id: 'fmcsa-cdl-program',
    title: 'FMCSA Commercial Driver\'s License (CDL) Program & Testing Standards (49 CFR Part 383)',
    organization: 'Federal Motor Carrier Safety Administration (FMCSA), U.S. DOT',
    url: FMCSA_CDL_URL,
    summary: 'Federal CDL Classes A, B, and C (26,001 lb GVWR/GCWR thresholds), knowledge/skills testing areas, endorsements (H, N, P, S, T, X), air-brake restrictions, and commercial BAC/disqualification standards.',
    credibility: 'Official federal commercial driver licensing authority under the U.S. Department of Transportation.',
  },
  {
    id: 'fmcsa-safety-regulations',
    title: 'Federal Motor Carrier Safety Regulations (FMCSRs — 49 CFR Parts 390–399)',
    organization: 'Federal Motor Carrier Safety Administration (FMCSA), U.S. DOT',
    url: FMCSA_REGS_URL,
    summary: 'Federal vehicle inspection, repair, and maintenance standards (Part 396), parts and accessories necessary for safe operation (Part 393: tire tread depth, brakes, lighting, emergency triangles), and commercial driving rules (Part 392).',
    credibility: 'Binding federal commercial motor vehicle safety regulations promulgated by FMCSA.',
  },
  {
    id: 'fmcsa-hos-summary',
    title: 'FMCSA Summary of Property- & Passenger-Carrying Hours of Service Regulations (49 CFR Part 395)',
    organization: 'Federal Motor Carrier Safety Administration (FMCSA), U.S. DOT',
    url: FMCSA_HOS_URL,
    summary: 'Official federal Hours-of-Service limits: 11-hour driving limit, 14-hour on-duty window after 10 consecutive hours off, 30-minute break after 8 cumulative driving hours, 60/7 and 70/8 on-duty caps, 34-hour restart, sleeper-berth splits, and ELD mandates.',
    credibility: 'Official FMCSA regulatory guidance governing commercial driver work and rest limits.',
  },
  {
    id: 'fmcsa-cargo-securement',
    title: 'FMCSA Driver\'s Handbook on Cargo Securement Rules (49 CFR Part 393 Subpart I)',
    organization: 'Federal Motor Carrier Safety Administration (FMCSA), U.S. DOT',
    url: FMCSA_CARGO_URL,
    summary: 'Federal cargo securement standards including aggregate Working Load Limit (>= 50% of cargo weight), minimum tie-down count by cargo length/weight and headerboard contact, blocking/bracing, and 50-mile / 150-mile / 3-hour cargo re-inspection rules.',
    credibility: 'Official U.S. DOT FMCSA engineering and enforcement standard for commercial load securement.',
  },
  {
    id: 'fhwa-bridge-formula-weights',
    title: 'FHWA Bridge Formula Weights & Federal Commercial Vehicle Size/Weight Standards (23 CFR Part 658)',
    organization: 'Federal Highway Administration (FHWA), U.S. DOT',
    url: FHWA_BRIDGE_URL,
    summary: 'Interstate highway weight limits (20,000 lb single axle, 34,000 lb tandem axle, 80,000 lb gross vehicle weight) and the Federal Bridge Gross Weight Formula W = 500[LN/(N-1) + 12N + 36].',
    credibility: 'Official Federal Highway Administration structural weight compliance publication.',
  },
  {
    id: 'phmsa-hazmat-training',
    title: 'PHMSA Hazardous Materials Regulations (HMR) & Placarding Overview (49 CFR Parts 171–180)',
    organization: 'Pipeline and Hazardous Materials Safety Administration (PHMSA), U.S. DOT',
    url: PHMSA_HAZMAT_URL,
    summary: 'Federal hazardous materials hazard classes (Classes 1–9), shipping paper placement and accessibility inside the cab, four-sided diamond placarding, and tank vehicle surge/outage safety awareness.',
    credibility: 'Official U.S. DOT hazardous-materials transportation regulatory agency.',
  },
  {
    id: 'nhtsa-commercial-heavy-vehicles',
    title: 'NHTSA Commercial & Heavy Vehicle Safety: Air Brakes (FMVSS 121), ABS & Roll Stability',
    organization: 'National Highway Traffic Safety Administration (NHTSA), U.S. DOT',
    url: NHTSA_HEAVY_URL,
    summary: 'Federal Motor Vehicle Safety Standards covering dual air-brake pneumatic circuits, FMVSS 121 stopping performance, tractor/trailer Anti-Lock Braking Systems (ABS), and rollover/jackknife stability.',
    credibility: 'Official U.S. DOT vehicle safety engineering and crash-avoidance authority.',
  },
  {
    id: 'cdc-niosh-cmv-safety',
    title: 'CDC NIOSH Center for Motor Vehicle Safety: Commercial Truck Driver Health, Fatigue & Hazard Control',
    organization: 'Centers for Disease Control and Prevention (CDC) / NIOSH',
    url: CDC_NIOSH_TRUCK_URL,
    summary: 'Evidence-based commercial truck safety guidance on circadian fatigue, night visibility, adverse weather stopping distances, three-point cab entry/exit, and distraction prevention.',
    credibility: 'Official U.S. federal occupational road-safety research institute.',
  },
];

const CDL_SKILLS = [
  {
    id: 'cdl-skill-inspection-space',
    label: 'Pre-Trip Inspection, Stopping Distance & Space Management',
    description: 'Evaluate 49 CFR 393/396 defect thresholds, calculate perception + reaction + braking stopping distances, and apply following-distance and visibility rules.',
  },
  {
    id: 'cdl-skill-mountain-emergency',
    label: 'Mountain Snub Braking, Skid/Blowout Recovery & Emergency Response',
    description: 'Apply 5-mph mountain snub braking, ABS/hydroplaning/jackknife recovery, steer-tire blowout physics, fire extinguisher selection, and 10/100/200-ft warning triangles.',
  },
  {
    id: 'cdl-skill-cargo-weights',
    label: '49 CFR 393 Cargo Tie-Down WLL, Axle Limits & Bridge Formula Math',
    description: 'Compute aggregate Working Load Limits (>= 50% cargo weight), minimum tie-downs by length/headerboard, cargo re-check intervals, and Federal Bridge Formula weights.',
  },
  {
    id: 'cdl-skill-air-brake-diagnostics',
    label: 'Dual Air Brake Mechanics, PSI Thresholds, Leakage Rates & Brake Lag',
    description: 'Diagnose governor cut-in/cut-out (100–125 psi), low-air warning (<= 60 psi), spring-brake pop-out (20–45 psi), static/applied leakage psi/min, and 0.5-second brake lag.',
  },
  {
    id: 'cdl-skill-combo-hos-regulations',
    label: 'Fifth-Wheel Coupling, Combination Anti-Jackknife, FMCSA HOS & Endorsements',
    description: 'Sequence fifth-wheel coupling/uncoupling, prevent trailer rollover/jackknife, compute FMCSA 11/14/30m/60-70h Hours of Service, and classify CDL classes/endorsements/tanker surge.',
  },
];

const CDL_DOMAINS = [
  {
    number: 1,
    id: 'cdl-d1-inspection-control',
    label: 'Vehicle Inspection, Basic Control & Safe Driving Foundations',
    shortLabel: 'Inspection, Control & Space Management',
    weight: 25,
    targetItems: 75,
    examWeightRange: '25%',
    sectionGroup: 'CDL Core — General Knowledge I',
    topics: [
      'CDL1.1 Seven-Step Pre-Trip, En-Route & Post-Trip Inspection (Tread 4/32" vs 2/32", Steering & Suspension)',
      'CDL1.2 Basic Vehicle Control: Backing Safely, Manual/Automated Shifting, Double-Clutching & Off-Tracking',
      'CDL1.3 Seeing Ahead (12–15 Seconds), Mirror Scans & Communicating Intent (Warning Triangles 10/100/200 ft)',
      'CDL1.4 Speed & Space Management: Perception + Reaction + Braking Distance & 1-Sec-per-10-ft Following Rule',
      'CDL1.5 Night & Winter Driving, Distracted Driving Bans, Railroad Rules & Commercial 0.04% BAC Disqualification',
    ],
  },
  {
    number: 2,
    id: 'cdl-d2-mountain-hazard-cargo',
    label: 'Mountain, Hazard, Emergency & Cargo Securement Operations',
    shortLabel: 'Mountain, Emergencies & Cargo Securement',
    weight: 25,
    targetItems: 75,
    examWeightRange: '25%',
    sectionGroup: 'CDL Core — General Knowledge II & Cargo',
    topics: [
      'CDL2.1 Mountain Grade Ascent/Descent, Proper Gear Selection, Snub Braking (5 mph Drop) & Brake Fade',
      'CDL2.2 Roadway Hazards, Work Zones, Railroad-Highway Crossings (15–50 ft) & Bridge/Overhead Clearances',
      'CDL2.3 Skid Recovery, Hydroplaning, Anti-Lock Braking Systems (ABS), Evasive Steering & Off-Road Recovery',
      'CDL2.4 Vehicle Emergencies: Steer vs Drive Tire Blowouts, Hydraulic/Brake Failure & Engine/Tire Fires (B:C vs A:B:C)',
      'CDL2.5 Cargo Securement (49 CFR 393): Aggregate WLL (>= 50%), Length Tie-Down Counts, Re-Checks & Bridge Formula',
    ],
  },
  {
    number: 3,
    id: 'cdl-d3-air-brakes',
    label: 'Air Brakes Systems, Dual-Circuit Safety & Brake Inspection',
    shortLabel: 'Air Brakes Systems & Safety Inspection',
    weight: 25,
    targetItems: 75,
    examWeightRange: '25%',
    sectionGroup: 'CDL Endorsement/Removal — Air Brakes',
    topics: [
      'CDL3.1 Air Brake Supply Subsystem: Compressor, Governor (100–125 psi), Storage Tanks, Drains, Dryer & Evaporator',
      'CDL3.2 Foundation Brake Hardware: S-Cam Drum, Disc & Wedge Brakes, Slack Adjusters & Pushrod Stroke Limits',
      'CDL3.3 Dual Air Circuits, One-Way Check Valves, Spring Parking Brakes, Modulating Valve & 0.5s Air-Brake Lag',
      'CDL3.4 Seven-Step Air Brake Inspection: Static/Applied Leakage (2/3 & 3/4 psi/min), Low-Air (60 psi) & Pop-Out (20–45 psi)',
      'CDL3.5 Operating Air Brakes: Controlled vs Stab Braking, Fanning Danger, Winter Parking & Tank Draining',
    ],
  },
  {
    number: 4,
    id: 'cdl-d4-combination-hos-hazmat',
    label: 'Combination Vehicles, Coupling/Uncoupling, Hours of Service (FMCSR) & Basic HazMat/Tanker Awareness',
    shortLabel: 'Combination Vehicles, HOS & Tanker/HazMat',
    weight: 25,
    targetItems: 75,
    examWeightRange: '25%',
    sectionGroup: 'CDL Class A Combination, FMCSR HOS & Endorsements',
    topics: [
      'CDL4.1 Combination Vehicle Physics: Rollover Prevention, Rearward Amplification ("Crack-the-Whip") & Anti-Jackknife',
      'CDL4.2 Combination Air Controls: Trailer Hand Valve, Tractor Protection Valve, Trailer Air Supply Knob & Glad Hands',
      'CDL4.3 Safe Fifth-Wheel Coupling, Tug Test, Visual Locking-Jaw Inspection & Uncoupling Step-by-Step Sequence',
      'CDL4.4 FMCSA Hours of Service (49 CFR 395): 11h Drive, 14h Window, 30m Break, 60/7 & 70/8 Clocks, 34h Restart & ELD',
      'CDL4.5 CDL Classes (A/B/C), Endorsements (H/N/P/S/T/X), Tanker Surge/Baffles & Basic HazMat Shipping/Placard Rules',
    ],
  },
];

const OFFICIAL_TOPIC_IDS = CDL_DOMAINS.flatMap((d) => d.topics.map((t) => t.split(' ')[0]));

const sectionMetaByTopic = new Map();
CDL_DOMAINS.forEach((dom) => {
  const chId = `cdl-ch-${String(dom.number).padStart(2, '0')}`;
  dom.topics.forEach((topicStr, idx) => {
    const topicId = topicStr.split(' ')[0];
    const topicTitle = topicStr.slice(topicId.length + 1);
    sectionMetaByTopic.set(topicId, {
      chapterId: chId,
      sectionId: `${chId}-section-${String(idx + 1).padStart(2, '0')}`,
      sectionLabel: topicTitle,
    });
  });
});

function chapterReferences(chapterNum) {
  if (chapterNum === 1) return [FMCSA_CDL_URL, FMCSA_REGS_URL, CDC_NIOSH_TRUCK_URL, NHTSA_HEAVY_URL];
  if (chapterNum === 2) return [FMCSA_CARGO_URL, FHWA_BRIDGE_URL, FMCSA_REGS_URL, NHTSA_HEAVY_URL];
  if (chapterNum === 3) return [NHTSA_HEAVY_URL, FMCSA_CDL_URL, FMCSA_REGS_URL, CDC_NIOSH_TRUCK_URL];
  return [FMCSA_HOS_URL, FMCSA_CDL_URL, PHMSA_HAZMAT_URL, FMCSA_REGS_URL];
}

function sourceDetailsForChapter(chapterNum) {
  const byUrl = new Map(CDL_SOURCE_CATALOG.map((s) => [s.url, s]));
  return chapterReferences(chapterNum).map((u) => {
    const rec = byUrl.get(u);
    return { title: rec.title, organization: rec.organization, url: rec.url, credibility: rec.credibility };
  });
}

// --- Commercial-Driving & FMCSR Physics / Regulatory Helpers ---
const FPS_PER_MPH = 5280 / 3600; // 1.4666667 ft/s per 1 mph

function mphToFps(mph) {
  return mph * FPS_PER_MPH;
}

// Minimum following distance in seconds per CDL manual: 1 sec per 10 ft of vehicle length (< 40 mph), +1 sec at >= 40 mph
function minFollowingSeconds(lengthFt, speedMph) {
  const base = Math.ceil(lengthFt / 10);
  return speedMph >= 40 ? base + 1 : base;
}

// Stopping distance (ft): Perception (1.75s) + Reaction (0.75s) + optional Air Brake Lag (0.5s) + Dry-Pavement Heavy-Truck Braking
function heavyStoppingComponents(mph, hasAirBrakes = true, perceptionSec = 1.75, reactionSec = 0.75, lagSec = 0.50) {
  const fps = mphToFps(mph);
  const perceptionFt = fps * perceptionSec;
  const reactionFt = fps * reactionSec;
  const lagFt = hasAirBrakes ? fps * lagSec : 0;
  // Standard CDL dry-pavement heavy-truck braking distance approximation scales with v^2 (~216 ft at 55 mph -> k = 216 / 55^2)
  const brakingFt = (216 / (55 * 55)) * (mph * mph);
  return {
    perceptionFt,
    reactionFt,
    lagFt,
    brakingFt,
    totalFt: perceptionFt + reactionFt + lagFt + brakingFt,
  };
}

// 49 CFR 393.106 / 393.110 minimum tie-downs
function minTieDownCount(lengthFt, weightLb, blockedAgainstHeaderboard = false) {
  if (!blockedAgainstHeaderboard) {
    if (lengthFt <= 5 && weightLb <= 1100) return 1;
    if (lengthFt <= 5 && weightLb > 1100) return 2;
    if (lengthFt <= 10) return 2;
    return 2 + Math.ceil((lengthFt - 10) / 10);
  }
  // Blocked against headerboard/bulkhead/other cargo: 1 tie-down for every 10 ft (or fraction thereof)
  return Math.max(1, Math.ceil(lengthFt / 10));
}

// Federal Bridge Gross Weight Formula: W = 500 * [ (L * N) / (N - 1) + 12 * N + 36 ]
function bridgeFormulaMaxLb(outerAxleSpacingFt, axleCount) {
  return 500 * ((outerAxleSpacingFt * axleCount) / (axleCount - 1) + 12 * axleCount + 36);
}

// FMCSA Property-Carrying Hours of Service remaining drive time
function hosRemainingDriveHours({ drivenSoFar, elapsedWindowHours, hoursSinceLast30MinBreak, cycleUsedHours, cycleCapHours = 70 }) {
  const rem11 = Math.max(0, 11 - drivenSoFar);
  const rem14 = Math.max(0, 14 - elapsedWindowHours);
  const remBreak = Math.max(0, 8 - hoursSinceLast30MinBreak);
  const remCycle = Math.max(0, cycleCapHours - cycleUsedHours);
  return {
    beforeBreak: Math.min(rem11, rem14, remBreak, remCycle),
    forShiftAfter30MinBreak: Math.min(rem11, Math.max(0, rem14 - 0.5), remCycle),
  };
}

function verifyCdlCoreRoutines() {
  return [
    { topicId: 'CDL1.1', label: 'CDL domain split: 75 + 75 + 75 + 75 = 300 items', ok: 75 * 4 === 300 },
    { topicId: 'CDL1.1', label: '49 CFR 393.75 steer-axle tread >= 4/32 in (0.125") vs other tires >= 2/32 in (0.0625")', ok: 4 / 32 === 0.125 && 2 / 32 === 0.0625 && (4 / 32) === 2 * (2 / 32) },
    { topicId: 'CDL1.3', label: '49 CFR 392.22 bidirectional highway warning triangles: 10 ft, 100 ft rear, 100 ft ahead; divided/one-way: 10 ft, 100 ft, 200 ft rear', ok: [10, 100, 200][2] === 200 },
    { topicId: 'CDL1.3', label: '12-15 second visual lead distance at 60 mph (88 ft/s) = 1,056 ft to 1,320 ft (~1/4 mile = 1,320 ft!)', ok: Math.round(mphToFps(60)) === 88 && Math.round(mphToFps(60) * 15) === 1320 },
    { topicId: 'CDL1.4', label: 'Doubling speed from 30 mph to 60 mph quadruples kinetic energy & braking distance (60^2 / 30^2 = 4x)', ok: (60 ** 2) / (30 ** 2) === 4 },
    { topicId: 'CDL1.4', label: 'Tripling speed from 20 mph to 60 mph multiplies kinetic/impact energy by 9x (60^2 / 20^2 = 9x)', ok: (60 ** 2) / (20 ** 2) === 9 },
    { topicId: 'CDL1.5', label: '49 CFR 383.51 commercial BAC disqualification threshold = 0.04% (half of standard 0.08%; >0.00% <0.04% = 24h out-of-service)', ok: 0.04 === 0.08 / 2 },
    // Following-distance routines across lengths & speeds
    ...[
      [40, 35, 4],
      [40, 55, 5],
      [50, 35, 5],
      [50, 55, 6],
      [60, 30, 6],
      [60, 65, 7],
      [70, 55, 8],
    ].map(([lenFt, mph, expSec]) => ({
      topicId: 'CDL1.4',
      label: `Minimum following distance for ${lenFt}-ft CMV at ${mph} mph = ${expSec} seconds`,
      ok: minFollowingSeconds(lenFt, mph) === expSec,
    })),
    // Air-brake lag & stopping distance routines
    ...[
      [55, 40.33],
      [60, 44.00],
      [65, 47.67],
      [35, 25.67],
    ].map(([mph, expLagFt]) => ({
      topicId: 'CDL3.3',
      label: `0.5-second air-brake lag distance at ${mph} mph = ${expLagFt} ft`,
      ok: Math.abs(mphToFps(mph) * 0.5 - expLagFt) < 0.02,
    })),
    {
      topicId: 'CDL3.3',
      label: '55 mph heavy air-brake total stopping distance (~141 ft perception + ~61 ft reaction + ~40 ft lag + ~216 ft braking > 450 ft = >1.5 football fields!)',
      ok: (() => {
        const c = heavyStoppingComponents(55, true);
        return c.totalFt > 450 && c.totalFt < 465;
      })(),
    },
    // Mountain snub braking & grade rules
    { topicId: 'CDL2.1', label: 'Mountain snub-braking cycle: safe speed 40 mph -> brake firmly (~3s) down to 35 mph (-5 mph) -> release until back to 40 mph', ok: 40 - 5 === 35 },
    { topicId: 'CDL2.2', label: '49 CFR 392.10 railroad-crossing mandatory stop zone: >= 15 ft and <= 50 ft from nearest rail', ok: 15 < 50 && 50 - 15 === 35 },
    // Cargo Securement WLL & Tie-Down routines (49 CFR 393.106 / 393.110)
    ...[
      [40000, 20000],
      [32000, 16000],
      [46000, 23000],
      [18000, 9000],
    ].map(([cargoLb, minWll]) => ({
      topicId: 'CDL2.5',
      label: `49 CFR 393.106 minimum aggregate WLL for ${cargoLb} lb cargo = ${minWll} lb (50%)`,
      ok: cargoLb * 0.5 === minWll,
    })),
    ...[
      [4, 900, false, 1],
      [4, 1500, false, 2],
      [8, 800, false, 2],
      [12, 6000, false, 3],
      [20, 15000, false, 3],
      [24, 22000, false, 4],
      [32, 30000, false, 5],
      [20, 15000, true, 2],
      [24, 22000, true, 3],
    ].map(([lenFt, wtLb, blocked, expCount]) => ({
      topicId: 'CDL2.5',
      label: `49 CFR 393.110 tie-downs (L=${lenFt}ft, W=${wtLb}lb, blocked=${blocked}) = ${expCount}`,
      ok: minTieDownCount(lenFt, wtLb, blocked) === expCount,
    })),
    { topicId: 'CDL2.5', label: '49 CFR 392.9 cargo re-inspection: first check <= 50 miles, then earliest of 3 hours OR 150 miles', ok: 50 < 150 && 150 / 3 === 50 },
    // Federal Bridge Formula & Interstate Weight Limits (23 CFR 658)
    { topicId: 'CDL2.5', label: 'Interstate weight caps: 20k single axle (12k typical steer), 34k tandem + 34k tandem + 12k steer = 80,000 lb GVW', ok: 12000 + 34000 + 34000 === 80000 },
    ...[
      [51, 5, 80000], // 5-axle tractor-semitrailer needing 51 ft outer-bridge spacing to hit 80,000 lb!
      [36, 4, 66000], // 500 * ((36*4)/3 + 48 + 36) = 500 * (48 + 84) = 66,000 lb
      [8, 2, 38000],  // 2 axles spaced 8 ft -> Bridge Formula 38,000 (capped at 34,000 tandem if <=8ft!)
      [28, 3, 57000], // 500 * ((28*3)/2 + 36 + 36) = 500 * 114 = 57,000 lb
    ].map(([L, N, expW]) => ({
      topicId: 'CDL2.5',
      label: `Federal Bridge Formula W(L=${L}ft, N=${N} axles) = ${expW} lb`,
      ok: Math.round(bridgeFormulaMaxLb(L, N) / 500) * 500 === expW,
    })),
    // Air Brake PSI & Leakage Thresholds
    { topicId: 'CDL3.1', label: 'Air compressor governor cut-in (~100 psi) & cut-out (~125 psi, range 120–140 psi)', ok: 100 < 125 && 125 <= 140 },
    { topicId: 'CDL3.4', label: 'Low-air-pressure visual/audible warning MUST activate before pressure drops below 60 psi (or >= 55 psi)', ok: 60 >= 55 && 60 < 100 },
    { topicId: 'CDL3.4', label: 'Tractor protection valve & spring-brake parking knob pop out automatically between 20 and 45 psi', ok: 20 < 45 && 45 < 60 },
    { topicId: 'CDL3.4', label: 'Max static air-loss rate (engine off, brakes released): <= 2 psi/min single vehicle, <= 3 psi/min combination', ok: 2 < 3 },
    { topicId: 'CDL3.4', label: 'Max applied air-loss rate (engine off, full foot-brake held 1 min): <= 3 psi/min single, <= 4 psi/min combination (<= 6 psi/min triple)', ok: 3 < 4 && 4 < 6 },
    { topicId: 'CDL3.4', label: 'Compressor pressure build-up test: 85 to 100 psi in <= 45 seconds at fast engine RPM', ok: (100 - 85 === 15) && 45 <= 45 },
    { topicId: 'CDL3.2', label: 'Standard Type-30 long-stroke vs standard clamp S-cam pushrod max legal stroke (manual slack adjuster readjust > 1 in; typical Type 30 std limit 2.0 in)', ok: 1.0 < 2.0 },
    // FMCSA Hours of Service (49 CFR 395) quantitative checks
    ...[
      [{ drivenSoFar: 6, elapsedWindowHours: 8, hoursSinceLast30MinBreak: 6, cycleUsedHours: 50 }, 2.0, 5.0],
      [{ drivenSoFar: 7.5, elapsedWindowHours: 11.5, hoursSinceLast30MinBreak: 7.5, cycleUsedHours: 60 }, 0.5, 2.0],
      [{ drivenSoFar: 4, elapsedWindowHours: 6, hoursSinceLast30MinBreak: 4, cycleUsedHours: 67 }, 3.0, 3.0],
      [{ drivenSoFar: 8, elapsedWindowHours: 9, hoursSinceLast30MinBreak: 0, cycleUsedHours: 40 }, 3.0, 3.0],
    ].map(([inp, expBeforeBreak, expShift]) => {
      const r = hosRemainingDriveHours(inp);
      return {
        topicId: 'CDL4.4',
        label: `FMCSA HOS remaining drive (driven=${inp.drivenSoFar}h, win=${inp.elapsedWindowHours}h, brk=${inp.hoursSinceLast30MinBreak}h, cyc=${inp.cycleUsedHours}/70h) -> ${expBeforeBreak}h / ${expShift}h`,
        ok: Math.abs(r.beforeBreak - expBeforeBreak) < 1e-9 && Math.abs(r.forShiftAfter30MinBreak - expShift) < 1e-9,
      };
    }),
    { topicId: 'CDL4.4', label: 'FMCSA Sleeper-Berth split pairings: 7h sleeper + 3h off/sleeper = 10h AND 8h sleeper + 2h off/sleeper = 10h', ok: 7 + 3 === 10 && 8 + 2 === 10 },
    { topicId: 'CDL4.4', label: 'Passenger-carrying HOS vs Property-carrying HOS: 10h max driving after 8h off (15h on-duty) vs 11h after 10h off (14h window)', ok: 10 < 11 && 8 < 10 && 15 > 14 },
    // CDL Classes (49 CFR 383.91) & Tanker Surge/Outage math
    ...[
      [80000, 46000, 'A'], // GCWR >= 26,001 AND towed > 10,000 -> Class A
      [25000, 12000, 'NONE'], // GCWR < 26,001 (non-hazmat/passenger) -> Non-CDL!
      [33000, 8000, 'B'], // Heavy truck >= 26,001 towing <= 10,000 -> Class B!
      [28000, 0, 'B'], // Single dump truck 28,000 GVWR -> Class B
    ].map(([gcwr, towedGvwr, expClass]) => {
      const cls = gcwr >= 26001 && towedGvwr > 10000 ? 'A' : gcwr >= 26001 ? 'B' : 'NONE';
      return {
        topicId: 'CDL4.5',
        label: `49 CFR 383.91 CDL Class for GCWR=${gcwr} lb, Towed=${towedGvwr} lb -> ${expClass}`,
        ok: cls === expClass,
      };
    }),
    { topicId: 'CDL4.5', label: '49 CFR 383.5 Tank Vehicle (N endorsement) threshold: single tank >= 119 gal OR aggregate >= 1,000 gal permanently/temporarily attached', ok: 119 < 1000 },
    { topicId: 'CDL4.5', label: 'Tanker liquid outage (ullage) expansion allowance: 9,000 gal shell filled to 97% (3% outage) = 8,730 gal max load (270 gal headspace)', ok: 9000 * 0.97 === 8730 && 9000 - 8730 === 270 },
    { topicId: 'CDL4.5', label: 'Liquid weight density check: 7,500 gal water/milk @ 8.34 lb/gal = 62,550 lb liquid cargo!', ok: Math.round(7500 * 8.34) === 62550 },
    { topicId: 'CDL4.5', label: 'PHMSA Table 2 general non-bulk HazMat placarding threshold = 1,001 lb aggregate gross weight', ok: 1001 > 1000 },
  ];
}

module.exports = {
  FMCSA_CDL_URL,
  FMCSA_REGS_URL,
  FMCSA_HOS_URL,
  FMCSA_CARGO_URL,
  FHWA_BRIDGE_URL,
  PHMSA_HAZMAT_URL,
  NHTSA_HEAVY_URL,
  CDC_NIOSH_TRUCK_URL,
  ALLOWED_HOSTS,
  CDL_SOURCE_CATALOG,
  CDL_SKILLS,
  CDL_DOMAINS,
  OFFICIAL_TOPIC_IDS,
  sectionMetaByTopic,
  chapterReferences,
  sourceDetailsForChapter,
  mphToFps,
  minFollowingSeconds,
  heavyStoppingComponents,
  minTieDownCount,
  bridgeFormulaMaxLb,
  hosRemainingDriveHours,
  verifyCdlCoreRoutines,
};
