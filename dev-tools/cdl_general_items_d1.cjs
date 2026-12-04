#!/usr/bin/env node
'use strict';

// CDL Class A & B: General Knowledge, Air Brakes & Combination Vehicles — Domain 1 (75 items)
// Vehicle Inspection, Basic Control & Safe Driving Foundations
// Topics: CDL1.1 (15), CDL1.2 (15), CDL1.3 (15), CDL1.4 (15), CDL1.5 (15) = 75 items.

const { mphToFps, minFollowingSeconds, heavyStoppingComponents } = require('./cdl_general_blueprint.cjs');

const S1 = 'cdl-skill-inspection-space';
const S3 = 'cdl-skill-cargo-weights';

const CDL_ITEMS_D1 = [
  // ================= CDL1.1: Pre-Trip, En-Route & Post-Trip Inspection (15 items) =================
  {
    chapter: 1, topicId: 'CDL1.1', practiceId: S1, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Before departing a freight terminal in a Class A sleeper tractor, a commercial driver reviews the previous shift\'s Driver Vehicle Inspection Report (`DVIR`), which notes a repaired steering-gearbox oil leak. Under 49 CFR 396.13, what must the oncoming driver do before operating the rig?',
    answer: 'Review the DVIR, verify the repair certification signature is present, and sign the report acknowledging satisfaction.',
    distractors: [
      'Discard the previous paper DVIR immediately so only current-shift defects remain in the cab binder.',
      'Drive up to 150 miles first to road-test the steering gearbox before signing any prior inspection record.',
      'File the unsigned DVIR inside a sealed trailer pouch accessible exclusively to terminal mechanics.',
    ],
    rationale: 'Under 49 CFR 396.13, before driving a commercial motor vehicle when defects were noted on the previous DVIR, the oncoming driver must review the report, confirm a mechanic or carrier official certified that safety defects were repaired (or were unnecessary for safe operation), and sign the DVIR.',
    wrongReasons: [
      'discarding a prior DVIR violates federal record-retention and pre-departure verification rules under Part 396.',
      'the driver must verify the repair certification and sign the prior DVIR before moving the vehicle onto public roads.',
      'the oncoming driver must review and sign the prior defect-bearing DVIR in the cab prior to trip departure.',
    ],
  },
  {
    chapter: 1, topicId: 'CDL1.1', practiceId: S1, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'During Step 5 walkaround inspection of a straight delivery truck, a tread-depth gauge reads `3/32 inch` in a major groove on the left **front steering-axle** tire and `3/32 inch` on the right **rear drive-axle** outer dual. How does 49 CFR 393.75 classify these two tires?',
    answer: 'The front steer tire violates the `4/32-inch` minimum, while the rear drive tire meets the `2/32-inch` minimum.',
    distractors: [
      'Both tires are compliant because federal regulations require only `2/32 inch` on every commercial axle.',
      'Both tires place the truck out of service because every commercial tire requires at least `6/32 inch` tread.',
      'The rear drive tire is illegal at `3/32 inch`, whereas front steer tires require only `1/32 inch` groove depth.',
    ],
    rationale: 'Federal regulation 49 CFR 393.75 mandates at least **`4/32 inch`** (`0.125"`) of tread depth in every major groove on **front steering-axle** tires and at least **`2/32 inch`** (`0.0625"`) on all other drive or trailer tires; thus `3/32 inch` fails on the steer axle while passing on the rear drive axle.',
    wrongReasons: [
      'applying the `2/32-inch` rear standard to front steer tires ignores the stricter `4/32-inch` steering-axle rule.',
      'federal minimums are `4/32 inch` on steer tires and `2/32 inch` on other axles rather than `6/32 inch` across all positions.',
      'steering-axle tires carry directional control and require twice the tread depth (`4/32"`) of rear tires (`2/32"`).',
    ],
    verify: () => (3 / 32) < (4 / 32) && (3 / 32) >= (2 / 32),
  },
  {
    chapter: 1, topicId: 'CDL1.1', practiceId: S1, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'While inspecting a tractor equipped with a `20-inch` diameter steering wheel and power steering (engine running), how much rim movement (`free play`) before the front left road wheel begins turning exceeds the `10-degree` CDL safety limit?',
    answer: 'More than approximately `2 inches` of rim travel on a `20-inch` steering wheel (`> 10 degrees` of play).',
    distractors: [
      'More than `6 inches` of rim travel, because hydraulic power-assist linkages require wide center slack.',
      'Any movement exceeding `0.25 inches`, because commercial steering shafts lock rigidly with zero Lash.',
      'Up to `8.5 inches` of rim travel, provided both front tie-rod castle nuts still retain cotter pins.',
    ],
    rationale: 'Steering wheel free play exceeding **`10 degrees`** makes precision lane control difficult; on a `20-inch` diameter wheel (`circumference = 20 * pi = 62.83 inches`), `10 / 360 * 62.83 = 1.75 inches` (`~2 inches`), so movement past **`2 inches`** signals worn steering linkage.',
    wrongReasons: [
      'six inches of play represents nearly 35 degrees of steering lash, creating severe highway wandering.',
      'normal steering gearboxes have slight mechanical clearance well above a quarter inch without being defective.',
      'cotter pins alone do not cure excessive pitman-arm, drag-link, or universal-joint lash exceeding two inches.',
    ],
    verify: () => Math.round((10 / 360) * Math.PI * 20) === 2,
  },
  {
    chapter: 1, topicId: 'CDL1.1', practiceId: S3, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'A pre-trip suspension check on a rear tandem drive axle reveals an **8-leaf** steel spring pack in which **2 leaves** are cracked completely through near the center U-bolt. Under CDL and CVSA Out-of-Service suspension standards, may the driver depart?',
    answer: 'No — `2 of 8` leaves (`25%`, or `1/4`) are broken, which meets the `1/4-or-more` Out-of-Service threshold.',
    distractors: [
      'Yes — up to half (`4 of 8`) of the leaves in a spring pack may break before repairs are required.',
      'Yes — cracked leaves only restrict highway operation if the rubber air-ride leveling bag is also torn.',
      'No — yet the driver may chain the broken spring hanger to the fuel tank bracket and continue loaded.',
    ],
    rationale: 'Any missing or broken leaf in a leaf-spring assembly requires repair, and whenever **`1/4` (`25%`) or more** of the leaves in any spring assembly are broken or missing (`2 / 8 = 0.25 = 25%`), the commercial vehicle is placed **Out of Service** until repaired.',
    wrongReasons: [
      'waiting until 50% of leaves fail risks axle shift, driveline separation, and loss of steering control.',
      'leaf-spring failure rules apply independently of whether auxiliary air-suspension bags remain intact.',
      'chaining suspension parts to fuel-system brackets is an illegal roadside improvisation and fire hazard.',
    ],
    verify: () => 2 / 8 >= 0.25,
  },
  {
    chapter: 1, topicId: 'CDL1.1', practiceId: S1, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'During Step 5 wheel inspection on a regional flatbed trailer, you observe reddish-brown **rust trails** fanning outward from three adjacent lug nuts on a steel disc wheel. What defect does this visual clue indicate?',
    answer: 'Loose wheel lug nuts (or elongated stud holes) allowing micro-movement between the nut and wheel face.',
    distractors: [
      'Normal surface oxidation from road salt that improves friction clamping torque on the wheel studs.',
      'Excessive lithium grease packed inside the sealed hub oil cap migrating past the axle gasket.',
      'Properly seated aluminum-to-steel galvanic protection requiring only a cosmetic wire brushing.',
    ],
    rationale: 'Rust trails or shiny metal streaks radiating from lug nuts on steel wheels (or dark powder trails on aluminum wheels) are classic CDL walkaround indicators that **lug nuts are loose**, letting the wheel fret against the nuts and risking a wheel-off crash.',
    wrongReasons: [
      'rust streaking outward from lug seats signals fretting motion from lost clamping preload, never extra grip.',
      'hub-seal oil leaks leave dark wet grease streaks rather than dry rust powder around lug-nut seats.',
      'brushing away rust trails without checking lug torque and stud-hole elongation leaves an imminent wheel-off hazard.',
    ],
  },
  {
    chapter: 1, topicId: 'CDL1.1', practiceId: S3, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A tire shop offers to mount one **radial** `11R22.5` tire paired right alongside one **bias-ply** `11-22.5` tire on the same left rear drive dual assembly so you can make a delivery deadline. What is the CDL safety and regulatory rule?',
    answer: 'Refuse the pairing — radial and bias-ply tires must **never** be used together on the same axle or vehicle dual set.',
    distractors: [
      'Accept the pairing as long as the radial tire sits on the inner dual position closest to the brake drum.',
      'Accept the pairing provided cold inflation pressure in the bias-ply tire is boosted `15 psi` higher.',
      'Accept the pairing for speeds below `55 mph` when total gross vehicle weight stays under `65,000 lb`.',
    ],
    rationale: 'Radial and bias-ply casings flex differently under load and have incompatible sidewall stiffness and rolling diameters; mixing radial and bias-ply tires overloads one tire in a dual pair, degrades handling, and violates CDL tire-matching safety rules.',
    wrongReasons: [
      'placing mismatched casing constructions on inner versus outer duals causes uneven load sharing and tire blowout.',
      'adjusting air pressure cannot equalize structural casing deflection differences between radial and bias plies.',
      'neither reduced speed nor partial cargo weight legalizes mixing radial and bias-ply tires on an axle.',
    ],
  },
  {
    chapter: 1, topicId: 'CDL1.1', practiceId: S1, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Under 49 CFR 393.95, which set of **three emergency equipment items** must be carried inside every commercial power unit (excluding specialized HazMat respirator gear)?',
    answer: 'A properly charged/rated fire extinguisher (`>= 5 B:C`), spare electrical fuses (unless circuit breakers are used), and 3 bidirectional red reflective triangles.',
    distractors: [
      'A hydraulic 20-ton bottle jack, two spare inner tubes, and a gallon of concentrated radiator antifreeze.',
      'A Class A water-only fire extinguisher, two yellow caution cones, and a handheld citizen-band radio.',
      'Six highway magnesium flares exclusively, even when hauling Class 3 flammable-liquid tankers.',
    ],
    rationale: 'Federal rule 49 CFR 393.95 requires every truck/tractor to carry `(1)` a mounted, charged UL-listed fire extinguisher rated **`5 B:C` or more** (`10 B:C` for placarded HazMat), `(2)` **spare electrical fuses** (unless equipped with resettable circuit breakers), and `(3)` **warning devices** (typically **3 bidirectional red reflective triangles**).',
    wrongReasons: [
      'hydraulic jacks, spare tubes, and coolant jugs are maintenance supplies rather than mandatory 393.95 emergency items.',
      'water-only Class A extinguishers spread fuel/electrical fires, and plastic cones do not replace DOT reflective triangles.',
      'open-flame fusees/flares are strictly prohibited on vehicles transporting Class 3 flammable liquids or explosives.',
    ],
  },
  {
    chapter: 1, topicId: 'CDL1.1', practiceId: S1, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'In the standard **7-Step CDL Pre-Trip Inspection Method**, why do drivers approach the parked rig from a short distance first (`Step 1: Vehicle Overview`) before opening the hood?',
    answer: 'To check overall vehicle posture/leaning (flat tire, broken spring, shifted cargo) and fresh fluid puddles underneath.',
    distractors: [
      'To test whether the yellow ABS malfunction lamp on the left trailer rail flashes from 100 feet away.',
      'To allow hot diesel turbochargers to cool for 20 minutes prior to reading the cold coolant reservoir.',
      'To measure exact fifth-wheel kingpin shank wear using laser sightlines from the terminal sidewalk.',
    ],
    rationale: 'Approaching the vehicle from a slight distance in **Step 1 (`Vehicle Overview`)** reveals big-picture hazards invisible up close: a truck leaning to one side (`flat tire, broken suspension spring, or shifted load`), fresh oil/coolant/fuel puddles under the chassis, or hanging wires/tree limbs.',
    wrongReasons: [
      'the trailer ABS lamp self-test occurs when turning the ignition key ON in cab inspection steps, not from 100 feet.',
      'pre-trip inspections begin on a cold parked rig before engine startup rather than cooling down a hot turbo.',
      'fifth-wheel locking jaws require close-up flashlight inspection directly underneath the trailer apron.',
    ],
  },
  {
    chapter: 1, topicId: 'CDL1.1', practiceId: S1, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'During Step 2 engine-compartment inspection (engine OFF) on a V-belt-driven alternator and water pump, pressing firmly at the center of the longest belt span yields how much maximum acceptable deflection when no manufacturer spec is posted?',
    answer: 'Up to `1/2 to 3/4 inch` (`0.50"–0.75"`) of center-span belt play, with zero cracks, fraying, or oil soaking.',
    distractors: [
      'Between `2.0 and 3.0 inches` of slack so thermal expansion does not overload pulley bearings.',
      'Exactly `0.00 inches` rigid steel-cable tension with zero detectable finger deflection.',
      'Up to `1.75 inches` of deflection provided the driver sprays belt dressing before starting.',
    ],
    rationale: 'Under standard CDL engine-compartment inspection criteria, accessory drive belts (compressor, water pump, alternator, power steering) are checked with the engine OFF for cracks/frays and snugness allowing **`1/2 inch to 3/4 inch`** of hand deflection at the center of the span.',
    wrongReasons: [
      'two to three inches of belt slack causes severe pulley slippage, overheating, and loss of charging or air pumping.',
      'zero belt deflection over-tensions water-pump and compressor shaft bearings, causing premature seizure.',
      'belt-dressing spray masks worn glazed rubber and never corrects `1.75 inches` of excessive slack.',
    ],
    verify: () => 0.5 <= 0.75 && 0.75 < 1.0,
  },
  {
    chapter: 1, topicId: 'CDL1.1', practiceId: S3, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'While inspecting dual rear drive tires on a Class B dump truck, you notice a fist-sized chunk of limestone wedged tightly **between the two dual tires**, and the two tire sidewalls are bulging into contact with one another. What action is required?',
    answer: 'Remove the wedged rock safely and resolve the underinflation/overload causing dual-sidewall contact before driving.',
    distractors: [
      'Leave the rock in place until highway centrifugal force flings it clear at 55 mph.',
      'Deflate the outer dual tire by `20 psi` so the rock drops onto the yard gravel while backing.',
      'Pour soapy water over the rock so rubber friction stays cool during local city deliveries.',
    ],
    rationale: 'Dual tires must **never touch one another** (`rubbing generates intense sidewall friction heat and blowouts`) and must have **zero foreign objects wedged between them** (`which either puncture the inner casing or launch like a deadly projectile into following windshields at highway speed`)!',
    wrongReasons: [
      'allowing highway speed to launch a wedged stone can shatter windshields and kill motorists behind the truck.',
      'operating or backing with intentionally deflated tires risks unseating the tire bead or crushing cords.',
      'soapy water evaporates in seconds and does nothing to prevent sidewall chafing or rock ejection.',
    ],
  },
  {
    chapter: 1, topicId: 'CDL1.1', practiceId: S1, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'During Step 5 exhaust-system inspection on a sleeper-berth tractor, why are loose exhaust clamps, soot trails around pipe joints, or pinholes directly beneath the cab treated as immediate critical safety hazards?',
    answer: 'Colorless, odorless **carbon monoxide (`CO`)** gas can seep into the cab or sleeper berth, incapacitating or killing the driver.',
    distractors: [
      'Exhaust backpressure drops cause the air compressor governor to stick above `150 psi` cut-out.',
      'Minor muffler leaks automatically lock the tractor protection valve in the closed position.',
      'Exhaust soot cools the S-cam brake drums unevenly and triggers yellow ABS dash warnings.',
    ],
    rationale: 'Leaking exhaust manifolds, turbo clamps, flex pipes, or mufflers beneath the cab/sleeper allow lethal **carbon monoxide (`CO`)** fumes to enter the passenger compartment (`and soot near fuel lines/wiring also poses an under-cab fire risk`), making exhaust integrity a critical pre-trip check.',
    wrongReasons: [
      'exhaust pipe leaks do not control pneumatic air-compressor governor cut-out pressure.',
      'the tractor protection valve responds to cab/trailer air pressure (`20–45 psi`), not muffler backpressure.',
      'exhaust leaks pose a carbon-monoxide poisoning and fire threat rather than cooling rear wheel brake drums.',
    ],
  },
  {
    chapter: 1, topicId: 'CDL1.1', practiceId: S1, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'When starting the diesel engine inside the cab (`Step 3` of the 7-step inspection), how quickly should the **engine oil pressure gauge** register rising normal pressure?',
    answer: 'Within **seconds** of engine startup (rising to normal idle pressure and climbing at higher RPM).',
    distractors: [
      'Only after `10 to 15 minutes` of highway driving once engine coolant reaches `195 degrees F`.',
      'Immediately before cranking while the ignition key sits in the accessory radio position.',
      'Only when the air-brake system reaches its `125-psi` governor cut-out threshold.',
    ],
    rationale: 'Engine oil pressure must come up to normal **within seconds** after the engine starts (`if oil pressure stays at zero or the low-oil warning light stays on, shut the engine off immediately to prevent catastrophic bearing seizure!`).',
    wrongReasons: [
      'running a heavy diesel engine for even one minute with zero oil pressure destroys crankshaft and turbo bearings.',
      'mechanical/electrical oil pressure is zero until the engine-driven oil pump actually rotates during cranking/running.',
      'engine lubrication pressure is independent of pneumatic reservoir build-up time.',
    ],
  },
  {
    chapter: 1, topicId: 'CDL1.1', practiceId: S3, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A commercial driver checks tire condition, wheel-hub temperature (`using the back of a hand near—not touching—hubs/drums`), and cargo tiedowns at every rest stop. Under CDL en-route inspection rules, what specific **front-tire rule** applies to **passenger buses** regarding recapped/retreaded tires (`49 CFR 393.75(d)`)?',
    answer: 'Regrooved, recapped, or retreaded tires are **strictly prohibited** on the front steering wheels of any bus.',
    distractors: [
      'Retreaded tires are mandatory on front bus axles because softer cap rubber dampens road noise.',
      'Regrooved tires are permitted on front bus wheels whenever gross bus weight stays below `30,000 lb`.',
      'Retreads may be run on the right front bus steer wheel as long as the left front is virgin rubber.',
    ],
    rationale: 'Under 49 CFR 393.75(d), **no bus shall be operated with regrooved, recapped, or retreaded tires on the front steering wheels** (`because a front steer cap separation with 50 passengers aboard risks fatal loss of directional control`).',
    wrongReasons: [
      'retreaded caps risk tread separation under steering heat and are banned—never required—on bus front axles.',
      'the federal ban on front-wheel bus regrooved/recapped tires applies to every commercial bus regardless of weight.',
      'BOTH front steering wheels on a commercial bus must use non-regrooved, non-recapped, non-retreaded tires.',
    ],
  },
  {
    chapter: 1, topicId: 'CDL1.1', practiceId: S3, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'During walkaround inspection of a steel Bud/hub-piloted disc rim on a 48,000-lb flatbed load, you spot a `1.5-inch` hairline crack running between two hand-hold vent holes AND an aftermarket **welded repair bead** on the rim flange. May this wheel stay in service?',
    answer: 'No — cracked rims and rims with **welded repairs** are both unsafe defects that disqualify the wheel from service.',
    distractors: [
      'Yes — welded repairs on steel commercial rims are acceptable whenever ground smooth and painted.',
      'Yes — vent-hole cracks under `2 inches` are permissible on trailer axles carrying non-HazMat freight.',
      'Yes — provided cold tire pressure is lowered from `100 psi` to `80 psi` for the remainder of the shift.',
    ],
    rationale: 'Under 49 CFR 393.205 and CDL walkaround standards, wheels and rims must have **zero cracks** and **zero welded repairs** (`high-pressure 100+ psi commercial tires exert explosive force that can shatter a cracked or field-welded rim`).',
    wrongReasons: [
      'field welding alters rim heat-treatment metallurgy and is strictly prohibited on commercial wheels and rims.',
      'ANY crack in a wheel disc, bolt ring, or rim flange is an out-of-service wheel-integrity failure.',
      'underinflating a tire increases flexing heat on an already cracked rim rather than making it safe.',
    ],
  },
  {
    chapter: 1, topicId: 'CDL1.1', practiceId: S3, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'When stepping into or climbing out of a high-cab tractor or checking catwalk glad hands, which practice prevents the #1 cause of non-driving occupational injuries among truck drivers?',
    answer: 'Maintain **three points of contact** (`two hands + one foot`, or `two feet + one hand`) facing the cab—never jump down!',
    distractors: [
      'Step outward facing away from the cab steps while holding clipboards and coffee in one hand.',
      'Jump directly from the top battery-box step onto wet terminal concrete to save knee wear.',
      'Stand atop oily frame rails in smooth leather-soled shoes while pulling frozen air hoses.',
    ],
    rationale: 'Slips and falls during cab entry/exit and catwalk work are a top source of severe CDL driver injuries; CDC/NIOSH and CDL safety guidance mandate facing the vehicle and maintaining **3 points of contact** at all times (`never jumping from cab steps or trailer decks!`).',
    wrongReasons: [
      'walking down cab steps forward-facing like household stairs with hands full leaves zero grip if a boot slips.',
      'jumping down from cab height multiplies impact force by several times body weight and causes ankle/spine fractures.',
      'standing on slick frame rails without three-point handholds invites falls onto concrete aprons.',
    ],
  },

  // ================= CDL1.2: Basic Vehicle Control: Backing, Shifting & Off-Tracking (15 items) =================
  {
    chapter: 1, topicId: 'CDL1.2', practiceId: S1, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Because a 53-foot tractor-semitrailer has a massive blind zone behind the trailer doors, what are the **two cardinal CDL backing rules** whenever parking in a truck stop or customer lot?',
    answer: 'Avoid backing whenever possible (park to pull forward), and when you must back, **Get Out And Look (`GOAL`)** first and back slowly toward the **driver\'s (`left`) side**.',
    distractors: [
      'Back briskly at `10 mph` toward the passenger (`right`) side so convex mirrors widen the sightline.',
      'Rely exclusively on dashboard backup beepers while keeping both cab windows rolled tightly shut.',
      'Prop the driver door wide open while standing on the running board to lean backward.',
    ],
    rationale: 'CDL backing doctrine prioritizes `(1)` parking so you can **pull forward** when departing, `(2)` walking around the vehicle first (**`GOAL`**) to verify rear/overhead clearance, and `(3)` backing slowly in the lowest reverse gear toward the **driver\'s (`sight`) side** rather than the right (`blind`) side.',
    wrongReasons: [
      'backing toward the right side forces a "blind-side" maneuver with minimal visibility and high collision risk.',
      'backup alarms alert pedestrians outside yet never show the driver low bollards, cars, or dock pits.',
      'hanging out an open door on a moving tractor risks crushing the driver against poles or adjacent trailers.',
    ],
  },
  {
    chapter: 1, topicId: 'CDL1.2', practiceId: S1, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'When backing with a ground helper (`spotter`), which single hand signal MUST the driver and helper explicitly agree upon before the truck moves, and what must the driver do if the spotter disappears from mirror view?',
    answer: 'Agree on the **`"STOP"`** hand signal first, and **stop the vehicle immediately** anytime you lose sight of the spotter.',
    distractors: [
      'Agree on the `"SPEED UP"` signal first, and continue creeping two feet if the spotter steps behind the doors.',
      'Use smartphone text messages while rolling backward so hand gestures cannot be misread in glare.',
      'Have the spotter stand directly between the rear trailer bumper and the concrete loading dock wall.',
    ],
    rationale: 'Before backing with a helper, the most important pre-agreed signal is **`"STOP"`**, and the spotter must stand in a safe visible position (`NEVER pinned between the backing trailer and a dock!`); if you ever lose sight of your spotter in your mirrors, **STOP IMMEDIATELY**!',
    wrongReasons: [
      'creeping blind when a spotter steps behind the trailer can fatally pin or run over the helper.',
      'texting while moving a CMV is illegal and far too slow to prevent an impact.',
      'standing between a backing 80,000-lb rig and a solid dock wall is a lethal crush-zone trap.',
    ],
  },
  {
    chapter: 1, topicId: 'CDL1.2', practiceId: S1, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'You are straight-line backing an articulated Class A tractor-semitrailer when the rear of the trailer begins drifting slightly to the **right**. Which steering-wheel input brings the trailer tail back to the **left**?',
    answer: 'Turn the top of the steering wheel **to the right** (`toward the drift`), then counter-steer left to straighten the tractor.',
    distractors: [
      'Turn the top of the steering wheel sharply **to the left** just like backing a single-unit pickup.',
      'Pull down on the trailer hand valve while turning left so the trailer pivots around its locked right wheel.',
      'Shift into second reverse gear and accelerate so airflow straightens the trailer box.',
    ],
    rationale: 'When backing an articulated trailer, turning the top of the steering wheel **toward the drift (`right`)** swings the tractor\'s fifth wheel left, pushing the nose of the trailer left and pivoting the **rear of the trailer back left** into alignment (`followed by chasing left to straighten`).',
    wrongReasons: [
      'turning the wheel left swings the fifth wheel right and jackknifes the trailer tail even farther right.',
      'locking trailer brakes while backing binds the kingpin and stresses tires without correcting alignment.',
      'accelerating in reverse magnifies jackknife angles rapidly and removes time to correct.',
    ],
  },
  {
    chapter: 1, topicId: 'CDL1.2', practiceId: S1, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Why must a CDL driver making a tight **right turn** at an urban intersection keep the **rear of the trailer close to the right curb** and swing wide *into the destination street* rather than swinging wide left *before* starting the turn?',
    answer: 'Swinging left beforehand tricks following drivers into thinking you are turning left, tempting them to pass on your **right** straight into the trailer\'s off-tracking path.',
    distractors: [
      'Swinging left beforehand unseats the fifth-wheel kingpin jaws due to reverse centrifugal camber.',
      'Keeping close to the right curb eliminates all rear-wheel off-tracking on 53-foot semitrailers.',
      'Traffic laws permit heavy trucks to run over right-hand sidewalks rather than crossing any lane line.',
    ],
    rationale: 'If you swing left before turning right, motorists behind assume you are changing lanes or turning left and try to squeeze past on your **right (`blind`) side**, right where rear trailer tandems **off-track (`cut inside`)**! Instead, hug the right lane/curb with your rear and swing wide *as you complete* the turn.',
    wrongReasons: [
      'properly locked fifth-wheel jaws are unaffected by low-speed lane positioning.',
      'rear tandems ALWAYS off-track inside the front steer path regardless of curb position—hugging the right simply blocks cars out of that pinch zone.',
      'trucks must never jump sidewalks where pedestrians stand; wait for oncoming traffic to clear if extra turn width is needed.',
    ],
  },
  {
    chapter: 1, topicId: 'CDL1.2', practiceId: S1, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'What are the **two critical roadway situations** in which a commercial driver MUST **downshift into a lower gear BEFORE** entering?',
    answer: '1. **Before** starting down a hill/downgrade, and 2. **Before** entering a curve.',
    distractors: [
      '1. Halfway across multi-track railroad rails, and 2. While hydroplaning across standing water.',
      '1. At the bottom of an uphill climb, and 2. Immediately after a front steer-tire blowout.',
      '1. Inside the middle of a sharp freeway exit ramp, and 2. On glare ice with the Jake brake engaged.',
    ],
    rationale: 'CDL gear-control rules highlight two mandatory pre-entry downshift points: **(1) Before starting down a hill** (`so engine compression holds speed without overheating brakes`) and **(2) Before entering a curve** (`so you never brake/lurch mid-curve and can accelerate gently out of the apex for stability`).',
    wrongReasons: [
      'shifting on railroad tracks is strictly prohibited (`stall risk!`), and hydroplaning requires releasing gas + pushing clutch.',
      'climbing hills requires downshifting as RPM drops, and steer blowouts require holding the wheel steady without abrupt gear changes.',
      'downshifting mid-curve or engaging engine retarders on glare ice breaks drive-wheel traction and triggers skids.',
    ],
  },
  {
    chapter: 1, topicId: 'CDL1.2', practiceId: S1, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'In an unsynchronized heavy-duty manual transmission, what is the exact sequence for **downshifting** smoothly using the **double-clutching** method?',
    answer: 'Depress clutch -> shift to Neutral -> release clutch & **rev engine (`increase RPM`)** to match lower gear -> depress clutch -> shift into lower gear -> release clutch.',
    distractors: [
      'Depress clutch once -> hold pedal to the floor for 4 seconds -> force shifter into lower gear without revving.',
      'Depress clutch -> shift to Neutral -> release clutch & let engine drop to idle (`600 RPM`) -> jam lower gear.',
      'Shift directly into Neutral at the top of the hill and coast clutch-out until reaching the flat valley.',
    ],
    rationale: 'Because a lower gear requires **higher engine RPM** at a given road speed, double-clutch **downshifting** requires releasing the clutch in Neutral and **bliping/increasing throttle RPM** to synchronize input-shaft speed before depressing the clutch a second time to engage the lower gear (`whereas upshifting lets RPM fall in Neutral`).',
    wrongReasons: [
      'single-clutching an unsynchronized heavy transmission grinds collar teeth or blocks gear engagement.',
      'letting RPM fall to idle in Neutral matches an upshift rather than a higher-RPM downshift, causing severe gear clash.',
      'coasting in Neutral is illegal (`49 CFR 392.68`) and strips away all engine braking and drivetrain control.',
    ],
  },
  {
    chapter: 1, topicId: 'CDL1.2', practiceId: S1, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'When stopped at a red traffic signal facing **uphill** on a steep urban street in a manual-transmission truck with a sedan parked `4 feet` behind your rear bumper, how do you start moving forward without rolling backward?',
    answer: 'Partly engage the clutch (`friction point`) until the drivetrain pulls slightly against the brakes BEFORE releasing the brake pedal.',
    distractors: [
      'Dump the clutch completely in fourth gear while flooring the accelerator and releasing the parking knob.',
      'Let the truck roll back two feet in Neutral to gather rebound compression off the rear springs.',
      'Hold the trailer hand valve at full pressure for a full block while revving past redline.',
    ],
    rationale: 'To prevent **rollback** on an upgrade, ease the clutch out partially (`to the friction engagement point where engine tone deepens slightly`) while still holding the brake (`or parking brake`), then release the brake and add smooth throttle so the rig moves strictly forward.',
    wrongReasons: [
      'dumping the clutch in too high a gear stalls the engine instantly or snaps axle shafts/U-joints.',
      'rolling backward even two feet in a heavy truck crushes closely stopped passenger cars behind your blind spot.',
      'dragging trailer brakes against full throttle glazes linings and risks locking trailer wheels.',
    ],
  },
  {
    chapter: 1, topicId: 'CDL1.2', practiceId: S1, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'At an intersection with **two side-by-side left-turn lanes**, which lane must a Class A tractor-trailer driver ALWAYS choose before turning left, and why?',
    answer: 'The **rightmost (`outer`) left-turn lane**, so you can swing wide without trailer off-tracking clipping cars on your left.',
    distractors: [
      'The **leftmost (`inner`) left-turn lane**, because the shortest turn radius minimizes tire scrub.',
      'Straddle the dashed white line between both turn lanes without signaling until mid-intersection.',
      'Either turn lane equally, because off-tracking occurs exclusively during right-hand turns.',
    ],
    rationale: 'If you start a dual-lane left turn from the *inside (`left`)* lane, you must swing right mid-intersection (`hitting cars in the outer turn lane!`) OR your off-tracking trailer cuts over the center median! Starting in the **rightmost (`outer`) left-turn lane** keeps other turning vehicles visible on your **left (`driver`) side** and leaves room for left-side off-tracking.',
    wrongReasons: [
      'starting in the inner left lane traps the trailer against the center divider or forces a collision into the outer lane.',
      'failing to signal early or straddling dual turn lanes unpredictably invites side-impact crashes.',
      'rear-wheel off-tracking cuts toward the inside of EVERY curve—both left turns and right turns!',
    ],
  },
  {
    chapter: 1, topicId: 'CDL1.2', practiceId: S1, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'On a heavy truck lacking a tachometer (or when learning a new fleet tractor), what **two practical cues** indicate when to upshift to the next higher gear?',
    answer: 'Engine **sound/pitch** (`governed RPM plateau`) and **road-speed ranges** specified in the operator\'s manual for each gear.',
    distractors: [
      'Waiting until black diesel smoke pours from the stack and coolant boils past `230 degrees F`.',
      'Upshifting every `3 seconds` on a stopwatch regardless of payload weight or hill steepness.',
      'Watching the primary air-brake pressure needle dip below `100 psi` on the dash.',
    ],
    rationale: 'CDL shifting guidance identifies two primary indicators of shift points: **(1) Engine RPM / sound** (`learning the vehicle\'s governed operating RPM range by ear or tach`) and **(2) Road speed (`mph`)** (`matching each gear\'s speed band`).',
    wrongReasons: [
      'lugging or over-revving until overheating/smoking damages pistons and turbochargers.',
      'heavy loads and upgrades require holding each gear longer to reach proper shift speed, never fixed stopwatch intervals.',
      'air-brake tank pressure has nothing to do with transmission gear ratios.',
    ],
  },
  {
    chapter: 1, topicId: 'CDL1.2', practiceId: S3, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Compare rear-wheel **off-tracking** during a 90-degree city corner between `(A)` a `53-foot` semitrailer with its sliding rear tandem set **all the way forward (`40-ft kingpin-to-rear-axle`)** versus `(B)` set **all the way back (`45-ft kingpin-to-rear-axle`)**. Which setup off-tracks further inside the turn, and which has greater **tail swing** behind the tandems?',
    answer: 'Tandems **all the way back (`45 ft`)** produce **wider inner off-tracking**, whereas tandems **all the way forward (`40 ft`)** produce **greater rear tail swing**.',
    distractors: [
      'Tandems forward produce wider inner off-tracking and zero rear overhang tail swing.',
      'Sliding trailer tandems affects axle bridge weights only and has zero effect on cornering geometry.',
      'Tandems back eliminate off-tracking completely so 53-foot trailers track identically to sedans.',
    ],
    rationale: 'Longer effective wheelbase (`kingpin-to-tandem = 45 ft`, tandems back) causes rear wheels to cut **much tighter inside** the turn (**greater off-tracking**); sliding tandems **forward (`40 ft`)** tightens the turning radius (`less off-tracking`) YET leaves `13 feet` of rear overhang behind the pivot that can **tail-swing outward** into adjacent lanes!',
    wrongReasons: [
      'shorter kingpin-to-axle spacing reduces inner off-tracking while increasing rear overhang tail swing—the exact opposite.',
      'tandem position changes BOTH axle weight distribution AND turning radius / tail-swing geometry.',
      'a longer wheelbase always increases—never eliminates—low-speed inward off-tracking.',
    ],
    verify: () => 45 > 40 && (53 - 40) > (53 - 45),
  },
  {
    chapter: 1, topicId: 'CDL1.2', practiceId: S1, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'When operating an **automated manual or automatic transmission** down a steep `6%` mountain grade, why should the driver lock the selector into a **low manual-hold range (`e.g., Hold / Low Mode`)** BEFORE the crest rather than leaving it in standard `"Drive"`?',
    answer: 'In standard `"Drive"`, rising downhill speed can trick the transmission into **upshifting**, reducing engine braking when you need it most.',
    distractors: [
      'Standard `"Drive"` automatically shuts off the power-steering hydraulic pump above `45 mph`.',
      'Low manual-hold mode disconnects the front steer brakes to save lining thickness.',
      'Automatic transmissions automatically deploy runaway-ramp sand tubes if shifted out of Drive.',
    ],
    rationale: 'Left in normal highway `"Drive"`, many automatic/automated transmissions sense higher road speed + light throttle on a downgrade and **upshift into higher gears**, cutting engine-retarding drag and accelerating the truck; selecting a **low hold range BEFORE the crest** locks in engine braking.',
    wrongReasons: [
      'power steering pumps are driven continuously by the running engine regardless of Drive versus Low selector mode.',
      'transmission hold modes increase engine compression braking and never disable front foundation brakes.',
      'transmission gear selectors control drivetrain ratios only, not external sand devices.',
    ],
  },
  {
    chapter: 1, topicId: 'CDL1.2', practiceId: S1, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Why does the CDL manual warn drivers **NEVER to shift into Neutral or hold the clutch pedal down ("coasting")** when rolling down hills or approaching exits?',
    answer: 'Coasting disconnects engine braking, lets gravity accelerate the truck uncontrollably, and may make re-engaging a gear impossible at high road speed.',
    distractors: [
      'Coasting in Neutral saves up to `35%` diesel fuel with zero trade-off in heavy-vehicle safety.',
      'Coasting forces the air compressor to spin backward and vacuum air out of the wet tank.',
      'Coasting automatically engages trailer spring brakes whenever road speed exceeds `30 mph`.',
    ],
    rationale: 'Under **49 CFR 392.68**, commercial motor vehicles must **never coast with gears in Neutral or the clutch disengaged**: without drivetrain connection you lose engine braking, vehicle speed surges rapidly, and mismatch between road speed and engine RPM can **block you from getting back into any gear**!',
    wrongReasons: [
      'modern electronic diesel engines cut fuel injection to zero during closed-throttle in-gear coasting anyway, and Neutral coasting is illegal and deadly.',
      'engine rotation direction never reverses in Neutral; the danger is runaway speed and inability to re-engage gears.',
      'trailer spring brakes respond strictly to air pressure (`20–45 psi`), not transmission Neutral position.',
    ],
  },
  {
    chapter: 1, topicId: 'CDL1.2', practiceId: S1, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'During an **alley-dock (`90-degree sight-side`)** backing maneuver into a tight warehouse bay, your trailer angle becomes too sharp (`approaching a >90-degree jackknife`). What is the safest immediate correction?',
    answer: 'Stop, **pull forward (`pull-up`)** to straighten the tractor-trailer alignment, re-check mirrors/`GOAL`, and resume backing slowly.',
    distractors: [
      'Floor the accelerator in reverse to force the tandem tires sideways across the concrete apron.',
      'Keep backing tighter until the tractor cab corner contacts the trailer side rail as a mechanical stop.',
      'Disconnect the blue service glad hand mid-turn so only the front steer axle pivots.',
    ],
    rationale: 'Whenever drift or jackknife angle grows excessive during backing, **stop and pull forward (`pull-up`)** to realign the tractor straighter in front of the trailer—pull-ups cost seconds and prevent crushed cab fairings, bent landing gear, and dock collisions!',
    wrongReasons: [
      'accelerating in reverse slams the cab into the trailer nose (`jackknife damage`) or hits adjacent parked rigs.',
      'cab-to-trailer contact crushes air lines, exhaust stacks, and sleeper sheet metal.',
      'disconnecting glad hands during a yard maneuver is improper and has zero benefit to fifth-wheel steering angle.',
    ],
  },
  {
    chapter: 1, topicId: 'CDL1.2', practiceId: S1, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'When gently accelerating through a highway curve after having slowed and downshifted *before* entering the curve, why should a CDL driver **avoid braking hard WHILE turning** inside the curve?',
    answer: 'Combined cornering lateral force + braking longitudinal force easily exceeds tire traction limits, locking wheels into a skid or rollover.',
    distractors: [
      'Applying air brakes inside a curve drains the windshield-washer reservoir via vacuum siphon.',
      'Braking inside a curve causes radial steel belts to convert permanently into bias-ply plies.',
      'Foot-brake pressure while turning shuts off daytime running lamps on the trailer roof.',
    ],
    rationale: 'Tires have a finite total traction budget (`friction circle`): demanding hard braking **at the same time** tires are fighting heavy lateral cornering load easily locks wheels—and locked wheels lose lateral grip, causing an immediate **skid or jackknife**!',
    wrongReasons: [
      'commercial air brakes are completely separate from windshield-washer systems.',
      'tire cord geometry is fixed at manufacturing and never changes from brake application.',
      'trailer clearance/marker lamps stay powered independently of service-brake pressure.',
    ],
  },
  {
    chapter: 1, topicId: 'CDL1.2', practiceId: S1, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'What causes **"engine lugging"** when climbing a grade in too high a gear, and how should the commercial driver correct it?',
    answer: 'Operating below the engine\'s torque/RPM band strains bearings and overheats pistons; **downshift promptly** before RPM drops too low.',
    distractors: [
      'Spinning the engine above governed redline RPM; upshift two gears at once while holding full throttle.',
      'Excess cetane in winter diesel fuel; pull the yellow parking valve halfway out to add load.',
      'Cold air-dryer purge cycles; turn on cab air conditioning to raise alternator drag.',
    ],
    rationale: '**Lugging** occurs when a driver stays in too high a gear as road speed drops on an upgrade, forcing pistons to hammer slowly under maximum fuel load (`spiking exhaust temperatures and oil-film stress`); **downshifting promptly** restores proper operating RPM and cooling airflow.',
    wrongReasons: [
      'lugging is dangerously LOW RPM under heavy load, the opposite of high-RPM overspeeding.',
      'adding brake drag would stall a lugging engine immediately.',
      'cab AC load has nothing to do with curing low-RPM drivetrain lugging.',
    ],
  },

  // ================= CDL1.3: Seeing Ahead, Mirror Scans & Warning Triangles (15 items) =================
  {
    chapter: 1, topicId: 'CDL1.3', practiceId: S1, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Under CDL defensive-scanning standards (`12 to 15 seconds` visual lead time), approximately how many **feet** (`and fraction of a mile`) ahead does a `15-second` eye-lead cover when cruising at **`60 mph`**?',
    answer: 'Approximately **`1,320 feet` (`1/4 mile`)** ahead (`60 mph = 88 ft/sec × 15 sec = 1,320 ft`).',
    distractors: [
      'Approximately **`220 feet` (`4 truck lengths`)** ahead just past the hood ornament.',
      'Approximately **`5,280 feet` (`1.0 full mile`)** ahead using binoculars on straightaways.',
      'Approximately **`440 feet` (`5 seconds`)** ahead matching passenger-car city scanning.',
    ],
    rationale: 'At `60 mph`, a vehicle travels `60 × (5,280 / 3,600) = 88.0 ft/sec`; multiplying `88 ft/sec × 15 seconds = 1,320 feet`, which equals **exactly `1/4 mile`** (`5,280 / 4 = 1,320 ft`)—matching the CDL manual rule of `~1/4 mile` on highways (`~1 block` in city traffic)!',
    wrongReasons: [
      'looking only 220 feet ahead gives `2.5 seconds` of warning at 60 mph—less than half your stopping distance!',
      'one full mile at 60 mph is a 60-second horizon rather than the 12–15-second operational scan zone.',
      '440 feet is only 5 seconds at 60 mph, leaving insufficient space to slow an 80,000-lb rig smoothly.',
    ],
    verify: () => Math.round(mphToFps(60) * 15) === 1320 && 5280 / 4 === 1320,
  },
  {
    chapter: 1, topicId: 'CDL1.3', practiceId: S1, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Your Class A tractor-trailer breaks down on the right shoulder of a **4-lane Divided Interstate Highway** (`traffic moving in one direction on your roadway`). After turning on 4-way flashers immediately, how quickly and at what exact distances must you place your **3 reflective warning triangles** (`49 CFR 392.22`)?',
    answer: 'Within **`10 minutes`**, placed at **`10 feet`**, **`100 feet`**, and **`200 feet`** behind the rear of the trailer.',
    distractors: [
      'Within **`10 minutes`**, placed at **`100 feet` in front**, plus **`10 feet`** and **`100 feet`** behind the trailer.',
      'Within **`30 minutes`**, placed at **`50 feet`**, **`150 feet`**, and **`300 feet`** along the center median.',
      'Within **`60 minutes`**, only if breakdown repairs take past sunset.',
    ],
    rationale: 'Under **49 CFR 392.22**, activate 4-way flashers immediately and set warning triangles **within `10 minutes`**; on a **Divided Highway or One-Way Street** (`where all traffic on your roadway approaches from behind`), place all three behind the rig at **`10 ft`**, **`100 ft`**, and **`200 ft`** (`roughly 4, 40, and 80 paces`).',
    wrongReasons: [
      '`100 ft ahead + 10 ft & 100 ft behind` is the pattern for an **undivided two-lane/two-way** road, not a divided interstate.',
      'waiting 30 minutes or placing triangles in the left median violates the 10-minute right-shoulder rule.',
      'the 10-minute triangle rule applies day and night whenever stopped past 10 minutes on a highway shoulder.',
    ],
  },
  {
    chapter: 1, topicId: 'CDL1.3', practiceId: S1, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A straight box truck loses fuel prime and stops on the shoulder of a straight, flat **undivided two-lane rural highway** (`two-way traffic`). Where must the three reflective warning triangles be placed within `10 minutes`?',
    answer: '**`100 feet` in front** of the truck, **`10 feet` behind** the truck, and **`100 feet` behind** the truck.',
    distractors: [
      '**`10 feet`**, **`100 feet`**, and **`200 feet`** all behind the rear roll-up door.',
      '**`200 feet` in front**, **`100 feet` in front**, and **`10 feet` behind** the front bumper.',
      'All three triangles spaced `5 feet` apart along the yellow centerline.',
    ],
    rationale: 'On an **undivided two-lane road carrying two-way traffic**, passing vehicles can encroach from ahead as well as behind: 49 CFR 392.22 requires **`1` triangle `100 feet` ahead**, **`1` triangle `10 feet` behind** (`traffic side corner`), and **`1` triangle `100 feet` behind**.',
    wrongReasons: [
      'putting all three behind (`10/100/200 ft`) applies only to divided highways or one-way roads.',
      'placing two triangles ahead leaves rear approaching traffic without both close-in and 100-ft warning.',
      'placing triangles on the active centerline obstructs live traffic lanes rather than marking the disabled vehicle.',
    ],
  },
  {
    chapter: 1, topicId: 'CDL1.3', practiceId: S1, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Your tractor-trailer suffers a coolant hose rupture just **`150 feet` past the crest of a blind hill** (`obstructing the view of drivers cresting behind you within 500 feet`). Under 49 CFR 392.22, how must you adjust placement of the **rear-most warning triangle**?',
    answer: 'Move the rear-most triangle back **`100 to 500 feet`** (`before the hill crest`) so approaching drivers see warning *before* topping the blind crest.',
    distractors: [
      'Cluster all three triangles within `15 feet` of the rear doors so drivers spot them simultaneously.',
      'Place the triangles on top of the trailer roof so taller trucks can see over the hill.',
      'Skip placing triangles whenever stopped within `500 feet` of a curve or hill.',
    ],
    rationale: 'Whenever a CMV stops within **`500 feet` of a curve, hill crest, or other visual obstruction**, 49 CFR 392.22 requires placing the directional warning triangle **`100 feet to 500 feet`** toward the obstruction so motorists receive warning **before** rounding the blind curve or cresting the hill!',
    wrongReasons: [
      'clustering triangles 15 feet behind a rig hidden beyond a blind hill gives 60-mph traffic < 0.2 seconds before impact.',
      'roof-mounted triangles violate roadway-surface placement standards and remain invisible below a hill crest.',
      'blind hills and curves make warning triangles MORE critical (`up to 500 ft back`), never optional.',
    ],
  },
  {
    chapter: 1, topicId: 'CDL1.3', practiceId: S1, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Why must a commercial driver exercise special caution when judging a following car\'s gap in a curved **convex (`"spot" / "bug-eye"`) mirror** before changing lanes?',
    answer: 'Convex mirrors provide a wider field of view yet make vehicles appear **smaller and farther away** than they actually are.',
    distractors: [
      'Convex mirrors magnify vehicles to appear twice as large and much closer than reality.',
      'Convex mirrors invert left and right lanes whenever trailer length exceeds `48 feet`.',
      'Convex mirrors show accurate distance ONLY at night under halogen headlights.',
    ],
    rationale: 'Curved **convex mirrors** eliminate wide side blind spots (`"No-Zones"`), YET their optical curvature makes reflected cars look **smaller and farther back than they truly are**—always cross-check flat west-coast mirrors before merging!',
    wrongReasons: [
      'convex mirrors shrink image size (`making cars seem farther away`), the exact opposite of magnification.',
      'convex mirrors curve outward without inverting left-to-right orientation.',
      'the optical minification of a convex mirror occurs identically in daylight and at night.',
    ],
  },
  {
    chapter: 1, topicId: 'CDL1.3', practiceId: S1, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'During routine highway cruising, how often should a CDL driver glance across flat and convex side mirrors, and what **four specific times** require checking mirrors during a **lane change**?',
    answer: 'Every **`5 to 8 seconds`** normally; during a lane change: `(1)` **before** signaling, `(2)` **right after** signaling, `(3)` **right as you start** moving into the lane, and `(4)` **after** completing the lane change.',
    distractors: [
      'Once every `60 seconds` normally, staring continuously into the mirror for `6 full seconds` per check.',
      'Only after moving halfway across the lane line once the turn signal has clicked three times.',
      'Only when braking below `35 mph`, keeping eyes fixed straight ahead at highway speeds.',
    ],
    rationale: 'CDL scanning teaches quick mirror checks every **`5–8 seconds`** (`never staring >1 second!`), and **four mirror checks per lane change**: before signaling (`is space open?`), right after signaling (`did someone speed up into my blind spot?`), as you cross the line, and after settling into the new lane.',
    wrongReasons: [
      'staring into a mirror for 6 seconds at 60 mph means driving `528 feet` blind to traffic stopping ahead!',
      'moving across a lane line before checking mirrors crushes cars hiding in the tractor\'s right-front No-Zone.',
      'high-speed interstate traffic requires constant 5–8-second mirror awareness of overtaking motorists.',
    ],
  },
  {
    chapter: 1, topicId: 'CDL1.3', practiceId: S1, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'When walking out along a dark highway shoulder to set your reflective warning triangles at `100` and `200 feet`, how does the CDL manual instruct you to carry each triangle for personal safety?',
    answer: 'Hold the open reflective triangle **in front of your body facing approaching traffic** as a high-visibility shield while walking.',
    distractors: [
      'Keep all triangles folded inside their opaque plastic box until reaching the 200-foot mark, walking with your back to traffic.',
      'Sprint down the center of the active right travel lane waving an unlit wrench.',
      'Turn off the truck\'s 4-way flashers while walking so motorists focus on your boots.',
    ],
    rationale: 'Carrying the open red reflective triangle **between yourself and oncoming/approaching headlights** makes you immediately visible on dark shoulders while walking out to `100` and `200 feet`, and **4-way flashers stay ON** the entire time while placing/retrieving triangles!',
    wrongReasons: [
      'walking with your back to traffic carrying a closed dark box leaves you invisible on unlit shoulders.',
      'walking in an active highway lane invites fatal pedestrian strikes.',
      '4-way emergency flashers must stay ON immediately upon stopping until triangles are placed (and while retrieving them).',
    ],
  },
  {
    chapter: 1, topicId: 'CDL1.3', practiceId: S1, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'What are the **three golden CDL rules for using turn signals** (`communicating your intent to other road users`)?',
    answer: '1. **Signal early** (`well before turning/changing lanes`), 2. **Signal continuously** (`throughout the turn/lane change`), and 3. **Cancel the signal** promptly once completed.',
    distractors: [
      '1. Flash three times only, 2. Cancel before turning the wheel, and 3. Flash high beams instead in rain.',
      '1. Signal simultaneously with yanking the steering wheel, 2. Hold 4-ways on during lane changes, and 3. Leave left signal blinking for 2 miles.',
      '1. Use hand arm-signals out the left window on 8-lane interstates, 2. Skip right-turn signals, and 3. Honk continuously.',
    ],
    rationale: 'CDL communication doctrine specifies **three turn-signal rules**: **Signal Early** (`before braking for a turn or moving for a lane change`), **Signal Continuously** (`keep it blinking through the entire maneuver`), and **Cancel** once settled (`so drivers ahead don\'t pull out thinking you\'re turning into their driveway!`).',
    wrongReasons: [
      'canceling a signal before completing a wide truck turn invites cars to pass on your turning side.',
      'leaving a forgotten turn signal blinking misleads cross-street motorists into pulling directly in front of 80,000 lb.',
      'a driver\'s left arm is invisible on the right side of a wide 102-inch trailer; electric turn lamps are mandatory.',
    ],
  },
  {
    chapter: 1, topicId: 'CDL1.3', practiceId: S1, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'You are climbing a steep `6%` interstate upgrade loaded to `79,500 lb`, causing your tractor-trailer speed to drop to **`28 mph`** in a `65-mph` zone. How should you warn fast-approaching traffic behind you?',
    answer: 'Move to the rightmost/climbing lane and activate your **4-way emergency flashers** (where permitted) to alert fast-closing motorists.',
    distractors: [
      'Tap and hold your brake lights halfway down while accelerating uphill so red brake lamps glow.',
      'Switch off all marker lights so drivers behind judge distance solely by moonlight.',
      'Weave left and right across two lanes to force following cars to slow down.',
    ],
    rationale: 'Motorists closing at `65 mph` on a `28-mph` truck (`37-mph speed differential = 54 ft/sec closing speed!`) often fail to realize how slowly the truck is climbing until too late; staying in the right lane with **4-way flashers ON** provides immediate slow-moving-vehicle warning.',
    wrongReasons: [
      'riding brakes while climbing a hill overheats drums and wastes critical climbing horsepower.',
      'extinguishing marker/tail lamps at night guarantees deadly rear-end underride collisions.',
      'lane weaving is reckless driving and blocks legitimate passing lanes.',
    ],
    verify: () => Math.round(mphToFps(65 - 28)) === 54,
  },
  {
    chapter: 1, topicId: 'CDL1.3', practiceId: S1, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'You approach a green traffic light that has already been **green for a long time ("stale green light")** in a `78,000-lb` freightliner at `40 mph`. What defensive technique prevents running a sudden red light or slamming brakes in the intersection?',
    answer: 'Cover/prepare to brake early and identify a **"point of no return"** ahead of time—expecting the stale green light to turn yellow.',
    distractors: [
      'Accelerate `10 mph` above the speed limit whenever a green light looks stale to beat the yellow phase.',
      'Sound two long air-horn blasts and roll straight through even after cross-street signals turn green.',
      'Shift into Neutral `300 feet` before every green traffic signal.',
    ],
    rationale: 'When approaching a **"stale" green light**, anticipate that it will change to yellow at any moment: ease off throttle early (`adjusting speed so you can stop safely if it changes`) rather than accelerating into an impossible heavy-truck stopping trap!',
    wrongReasons: [
      'accelerating at a stale green light quadruples kinetic energy if the light turns red before you reach the line.',
      'air horns never grant right-of-way to run red traffic signals.',
      'shifting into Neutral removes engine braking and violates 49 CFR 392.68.',
    ],
  },
  {
    chapter: 1, topicId: 'CDL1.3', practiceId: S1, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'While scanning `12–15 seconds` ahead along a suburban shopping street, which parked vehicle on the right curb poses the **highest immediate pull-out / open-door hazard** requiring speed reduction or lane cushion?',
    answer: 'A car with exhaust vapor puffing, brake/backup lights illuminated, front wheels turned left, OR a person sitting in the driver\'s seat.',
    distractors: [
      'An empty, frost-covered sedan parked inside a fenced commuter lot behind concrete jersey barriers.',
      'A brick municipal post-office building set `60 feet` back from the sidewalk.',
      'A streetlamp pole painted reflective yellow at the far end of the block.',
    ],
    rationale: 'Active CDL hazard scanning spots **occupied parked vehicles** (`driver inside, exhaust plume, turned front wheels, brake/reverse lights, or delivery driver unloading doorside`) that can swing open a door or pull blindly into your truck\'s path without looking!',
    wrongReasons: [
      'unoccupied vehicles behind concrete barriers cannot pull directly into your travel lane.',
      'fixed buildings set far off the curb do not step or pull unpredictably into traffic.',
      'stationary street furniture past the curb poses only turn-clearance concern, not sudden pull-out motion.',
    ],
  },
  {
    chapter: 1, topicId: 'CDL1.3', practiceId: S1, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'You prepare to pass a slow cyclist or pedestrian walking along a narrow rural shoulder while oncoming traffic approaches in the opposing lane. What is the correct CDL communication and spacing response?',
    answer: 'Slow down behind them, wait until oncoming traffic clears so you can give wide lateral clearance, and avoid startling close-range air-horn blasts!',
    distractors: [
      'Blast the dual roof air horns `10 feet` behind the cyclist\'s ear while squeezing past at `55 mph` with `12 inches` of clearance.',
      'Force oncoming cars onto their gravel shoulder by straddling the double yellow line.',
      'Flash high beams rapidly and accelerate so aerodynamic trailer suction pulls the cyclist upright.',
    ],
    rationale: 'First, a `55-mph` tractor-trailer creates a violent **aerodynamic wind gust / suction wave** that can knock cyclists off balance (`never squeeze past closely!`); second, blasting a `110+ dB` **air horn right beside a pedestrian/cyclist** can startle them into falling *under* your trailer tandems (`tap city electric horn lightly from well back only if needed`)!',
    wrongReasons: [
      'a close-range air-horn blast + trailer wind buffeting at 55 mph can startle and pull a cyclist under the rear wheels.',
      'crossing into oncoming traffic lanes risks a fatal head-on collision.',
      'high-speed trailer aerodynamics create dangerous lateral buffeting rather than stabilizing cyclists.',
    ],
  },
  {
    chapter: 1, topicId: 'CDL1.3', practiceId: S1, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Where are the **four primary `"No-Zones"` (`blind spots`)** around a Class A tractor-semitrailer where passenger cars disappear from the truck driver\'s direct line of sight?',
    answer: 'Directly **in front** of the hood (`~20 ft`), directly **behind** the trailer (`up to ~200 ft`), beside the **left cab door/mirror gap**, and a **wide long zone along the entire right (`blind`) side**.',
    distractors: [
      'Only `500 feet` ahead of the front bumper in bright midday sunlight.',
      'Exclusively underneath the sleeper bunk when parked at highway rest areas.',
      'Only behind the left rear mudflap when trailer ABS lights are illuminated.',
    ],
    rationale: 'FMCSA\'s **No-Zone** safety framework highlights four blind zones: `(1)` `~20 ft` directly ahead of high hoods, `(2)` up to `~200 ft` directly behind the trailer doors, `(3)` alongside the left cab rear quarter, and `(4)` the **largest, most dangerous blind zone extending forward and outward along the right side**!',
    wrongReasons: [
      '500 feet ahead is squarely inside the driver\'s clearest forward windshield scan zone.',
      'No-Zones are highway blind spots around the exterior perimeter of a commercial rig.',
      'cars vanish in front, behind, left-quarter, and wide right-side zones regardless of ABS lamp state.',
    ],
  },
  {
    chapter: 1, topicId: 'CDL1.3', practiceId: S1, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'If you must pull onto a highway shoulder briefly due to an emergency before stopping completely, how should you signal **before** slowing down out of the travel lane?',
    answer: 'Signal right **well before decelerating** and tap brake lights lightly (`flashing brake lamps`) to warn tailgating drivers you are slowing.',
    distractors: [
      'Slam hard on the brakes in the travel lane first and signal right only after dropping to `10 mph`.',
      'Turn on the left turn signal while pulling onto the right paved shoulder.',
      'Switch off taillights so following drivers do not mistake your parked truck for the continuing highway lane.',
    ],
    rationale: 'Slowing suddenly in a live lane invites rear-end underride crashes; **signaling early + lightly tapping brakes** alerts following drivers *before* heavy deceleration (`note: once parked at night, drunk/drowsy drivers sometimes "moth-to-flame" follow solid taillights onto shoulders—rely on **4-way flashers + 10/100/200-ft triangles**, never leaving brake pedals pressed while parked!`).',
    wrongReasons: [
      'braking hard to 10 mph in a 65-mph lane before signaling gives trailing drivers zero warning.',
      'signaling left while pulling right creates dangerous directional confusion.',
      '4-way emergency flashers + reflective triangles—never dark blackouts while decelerating—protect stopped rigs.',
    ],
  },
  {
    chapter: 1, topicId: 'CDL1.3', practiceId: S1, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'In urban traffic moving at **`30 mph`**, approximately how far ahead (`in feet and city blocks`) does the **`12 to 15-second` CDL eye-lead time** represent?',
    answer: 'Roughly **`528 to 660 feet`** ahead — about **one city block**.',
    distractors: [
      'Roughly **`44 feet`** ahead — one tractor length.',
      'Roughly **`2,640 feet`** ahead — half a mile through downtown buildings.',
      'Roughly **`15 feet`** ahead — the front crosswalk stripe only.',
    ],
    rationale: 'At `30 mph` (`44 ft/sec`), `12 seconds × 44 = 528 ft` and `15 seconds × 44 = 660 ft`, which matches the CDL manual benchmark of **about `1 city block`** in urban driving (`vs ~1/4 mile = 1,320 ft on the highway`)!',
    wrongReasons: [
      '44 feet at 30 mph is a mere 1.0-second glance—guaranteed to cause urban rear-end crashes.',
      'half a mile (`2,640 ft`) at 30 mph is a full 60 seconds rather than 12–15 seconds.',
      '15 feet is `0.34 seconds` at 30 mph, inside your blind hood shadow.',
    ],
    verify: () => Math.round(mphToFps(30) * 12) === 528 && Math.round(mphToFps(30) * 15) === 660,
  },

  // ================= CDL1.4: Speed & Space Management: Stopping Physics & Following Rule (15 items) =================
  {
    chapter: 1, topicId: 'CDL1.4', practiceId: S1, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'In what exact chronological order do the **four additive components** of Total Stopping Distance occur for an **air-braked** commercial vehicle?',
    answer: '`1. Perception Distance + 2. Reaction Distance + 3. Air-Brake Lag Distance + 4. Effective Braking Distance`.',
    distractors: [
      '`1. Braking Distance + 2. Governor Cut-In Distance + 3. Perception Distance + 4. Skid Distance`.',
      '`1. Reaction Distance + 2. Perception Distance` only, because air brakes have zero mechanical lag.',
      '`1. Air-Brake Lag + 2. Engine-Retarder Lag + 3. ABS Recharge Distance` (`perception takes zero feet`).',
    ],
    rationale: 'Stopping an air-braked truck sums four sequential distances: **(1) Perception** (`eyes see hazard -> brain recognizes it, ~1.75s`), **(2) Reaction** (`brain tells foot -> foot moves from throttle to brake pedal, ~0.75s`), **(3) Brake Lag** (`air flows through lines to chambers, ~0.5s`), and **(4) Effective Braking** (`shoes rub drums until 0 mph`)!',
    wrongReasons: [
      'friction braking happens last after perception, foot movement, and pneumatic line pressurization.',
      'eyes and brain must perceive a hazard before the foot can react, and air brakes add ~0.5s pneumatic lag.',
      'during 1.75 seconds of human perception at 55 mph, the rig already travels ~141 feet before your foot even moves!',
    ],
  },
  {
    chapter: 1, topicId: 'CDL1.4', practiceId: S1, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'If a commercial driver **doubles** highway speed from **`30 mph` to `60 mph`**, how do **effective braking distance** and kinetic crash impact energy change (`assuming dry pavement and identical vehicle weight`)?',
    answer: 'Both effective braking distance and crash impact energy increase by **`4 times` (`4×`, scaling with speed squared `v^2`)**.',
    distractors: [
      'Both increase by **`2 times` (`2×`)** in simple linear proportion to speedometer readings.',
      'Braking distance increases by **`1.5 times` (`1.5×`)** because aerodynamic drag assists high-speed stops.',
      'Impact energy stays identical because gross vehicle weight (`80,000 lb`) has not changed.',
    ],
    rationale: 'Kinetic energy equals `1/2 m v^2`: **doubling velocity (`2v`) multiplies `(2v)^2 = 4v^2`**, meaning your brakes must dissipate **`4×` the heat energy** (`requiring ~4× the braking distance`) and any collision delivers **`4×` the destructive impact force**!',
    wrongReasons: [
      'perception and reaction distances double linearly (`2×`), whereas **braking distance and impact energy quadruple (`4×`)**!',
      'aerodynamic drag provides negligible help compared with quadrupled kinetic energy.',
      'kinetic energy depends on BOTH mass AND the **square of speed** (`(60/30)^2 = 4`).',
    ],
    verify: () => (60 / 30) ** 2 === 4,
  },
  {
    chapter: 1, topicId: 'CDL1.4', practiceId: S1, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'If a heavy truck **triples** its speed from **`20 mph`** (`terminal approach`) to **`60 mph`** (`highway cruise`), by what factor do kinetic impact force and effective braking distance multiply?',
    answer: 'By **`9 times` (`9×`)**, because `(60 / 20)^2 = 3^2 = 9`.',
    distractors: [
      'By **`3 times` (`3×`)**, matching the three-fold increase in velocity.',
      'By **`6 times` (`6×`)**, doubling the speed ratio.',
      'By **`27 times` (`27×`)**, cubing the speed ratio.',
    ],
    rationale: 'Under CDL speed-management physics (`KE = 1/2 m v^2`), **tripling speed (`3×`)** multiplies braking heat/distance and crash force by **`3^2 = 9×`** (`and quadrupling speed from 15 -> 60 mph multiplies them by **16×**!`).',
    wrongReasons: [
      'a 3x factor applies only to linear perception/reaction travel, never quadratic braking distance.',
      'multiplying `3 * 2 = 6` misapplies the exponent rule (`3^2 = 9`).',
      'aerodynamic power scales with `v^3`, whereas kinetic stopping energy scales with `v^2` (`9×`).',
    ],
    verify: () => (60 / 20) ** 2 === 9,
  },
  {
    chapter: 1, topicId: 'CDL1.4', practiceId: S3, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Comparing two identical Class A tractors on dry pavement at `55 mph` — Truck 1 **fully loaded to `80,000 lb`** (`in proper brake adjustment`) versus Truck 2 **completely empty (`32,000 lb`)** — which truck actually requires a **LONGER distance to stop**, and why?',
    answer: 'The **empty truck** requires a **LONGER** stopping distance because stiff heavy-duty springs allow unloaded wheels to bounce and lock up with less tire-to-road traction.',
    distractors: [
      'The **empty truck** stops in **half the distance** because 48,000 fewer pounds of freight push against the drums.',
      'Both trucks stop in the exact same distance (`180 feet`) whenever equipped with radial tires.',
      'The **loaded truck** takes `4×` longer because air pressure drops when trailer springs compress.',
    ],
    rationale: 'A classic, counterintuitive CDL physics rule: commercial brakes and stiff suspension springs are engineered for **maximum gross weight (`80,000 lb`)**; when **empty** (`or bobtail`), very light normal force + stiff spring bounce causes tires to hop and **lock prematurely**, yielding **less traction and LONGER stopping distances**!',
    wrongReasons: [
      'Passenger intuition ("lighter = shorter stop") fails on heavy trucks because unloaded stiff springs cause wheel hop and premature lockup.',
      '55-mph heavy-truck total stopping distance exceeds **450 feet** (`never 180 ft`), and empty rigs slide farther.',
      'compressing suspension springs does not reduce brake-chamber air pressure.',
    ],
  },
  {
    chapter: 1, topicId: 'CDL1.4', practiceId: S1, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Under the standard CDL **1-Second-per-10-Feet Following-Distance Formula**, what is the minimum safe following interval on dry daylight pavement for a **`50-foot`** tractor-trailer traveling at **`35 mph`** versus **`55 mph`**?',
    answer: '**`5 seconds`** at `35 mph` (`< 40 mph`), and **`6 seconds`** at `55 mph` (`>= 40 mph`, adding `+1 extra second`).',
    distractors: [
      '**`2 seconds`** at `35 mph` and **`3 seconds`** at `55 mph`, matching standard driver-education car rules.',
      '**`5 seconds`** at both `35 mph` and `55 mph`, because vehicle length stayed `50 feet`.',
      '**`10 seconds`** at `35 mph` and **`15 seconds`** at `55 mph` (`1 second per 5 feet`).',
    ],
    rationale: 'Allow **`1 second` for every `10 feet` of vehicle length at speeds below `40 mph`** (`50 / 10 = 5 seconds` at `35 mph`), and **add `+1 extra second` for speeds `>= 40 mph`** (`5 + 1 = 6 seconds` at `55 mph`)!',
    wrongReasons: [
      '2-to-3-second passenger-car spacing leaves a 50-foot air-braked truck zero chance of stopping in time.',
      'omitting the mandatory `+1 second` penalty at speeds of `40 mph` and above violates the CDL formula.',
      'the base rule is `1 second per 10 feet` (`not 5 feet`) on dry daytime pavement.',
    ],
    verify: () => minFollowingSeconds(50, 35) === 5 && minFollowingSeconds(50, 55) === 6,
  },
  {
    chapter: 1, topicId: 'CDL1.4', practiceId: S1, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A driver operates a **`70-foot`** turnpike double combination on dry interstate pavement at **`62 mph`**. What is the minimum following distance in seconds under the CDL space-management rule?',
    answer: 'At least **`8 seconds`** (`70 ft / 10 = 7 seconds` base + `1 extra second` for speed `>= 40 mph`).',
    distractors: [
      'At least **`7 seconds`**, counting `1 second` per `10 feet` without any high-speed adder.',
      'At least **`4 seconds`**, because double trailers carry twice as many brake chambers.',
      'At least **`6 seconds`**, capped at the maximum semi-trailer highway interval.',
    ],
    rationale: 'For a `70-foot` combination at `62 mph` (`>= 40 mph`), `ceil(70 / 10) + 1 = 7 + 1 =` **`8 seconds`** minimum following cushion (`and increase further in rain, darkness, or heavy traffic`).',
    wrongReasons: [
      '7 seconds applies only below 40 mph; speeds >= 40 mph require adding +1 extra second (`8s`).',
      '4 seconds is half the required space and risks rearward-amplification crashes if forced to swerve.',
      'there is no 6-second ceiling—longer combinations require proportionally longer following intervals.',
    ],
    verify: () => minFollowingSeconds(70, 62) === 8,
  },
  {
    chapter: 1, topicId: 'CDL1.4', practiceId: S1, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Dry-pavement traffic normally flows at **`60 mph`**. According to CDL adverse-surface speed-reduction guidelines, to what approximate speeds should you reduce on **(A) wet rain-soaked asphalt** (`-1/3`) and **(B) packed snow** (`-1/2`)?',
    answer: 'Reduce by **`~1/3` to `40 mph` on wet roads**, and reduce by **`1/2` to `30 mph` on packed snow**.',
    distractors: [
      'Maintain **`60 mph` on wet roads** (`ABS compensates`) and drop `5 mph` to **`55 mph` on packed snow**.',
      'Reduce by **`10%` to `54 mph` on wet roads**, and by **`20%` to `48 mph` on packed snow**.',
      'Accelerate to **`65 mph` on wet roads** so tire tread channels spray faster.',
    ],
    rationale: 'Wet roads roughly **double (`2×`)** stopping distance -> **cut speed by about `1/3`** (`60 × 2/3 = 40 mph`); packed snow cuts traction severely -> **cut speed by `1/2` or more** (`60 × 1/2 = 30 mph`); and on **slick glare ice**, slow to a crawl and **pull safely off the road as soon as possible**!',
    wrongReasons: [
      'ABS never restores lost wet/snow tire friction; driving 55–60 mph on snow guarantees catastrophic pileups.',
      '10–20% reductions leave kinetic energy at 64–81% of dry levels—still far above wet/snow stopping grip.',
      'higher speed on wet roads *triggers* hydroplaning rather than clearing water.',
    ],
    verify: () => Math.round(60 * (1 - 1 / 3)) === 40 && 60 * 0.5 === 30,
  },
  {
    chapter: 1, topicId: 'CDL1.4', practiceId: S1, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'At **`55 mph`** (`80.67 ft/sec`) on dry pavement in a heavy air-braked tractor-trailer (`1.75s` perception + `0.75s` reaction + `0.50s` air-brake lag + `~216 ft` friction braking), approximately how many **total feet** are required to come to a complete stop?',
    answer: 'More than **`450 feet`** (`~458 ft` — longer than **`1.5` football fields**!), with `~242 feet` covered *before* brake shoes even rub the drums.',
    distractors: [
      'Roughly **`130 feet`** (`less than half a football field`), matching midsize passenger sedans.',
      'Roughly **`216 feet`** total, because perception, reaction, and air lag add less than `5 feet`.',
      'Roughly **`950 feet`** on dry pavement (`nearly a fifth of a mile`).',
    ],
    rationale: 'At `55 mph` (`80.67 ft/sec`): `Perception (1.75s = 141 ft) + Reaction (0.75s = 61 ft) + Air-Brake Lag (0.50s = 40 ft) = 242 feet` **before deceleration starts**, plus `~216 ft` braking = **`~458 feet` (`> 450 ft`, longer than a 300-ft football field + end zones)**!',
    wrongReasons: [
      '130 feet isn\'t even enough to finish 1.75s of human perception (`141 ft`) at 55 mph!',
      '216 feet counts ONLY mechanical shoe-on-drum braking while ignoring `242 feet` of perception + reaction + lag!',
      '950 feet reflects wet/icy conditions rather than standard dry-pavement 55-mph CDL stopping distance.',
    ],
    verify: () => {
      const c = heavyStoppingComponents(55, true);
      return Math.round(c.totalFt) === 458 && c.totalFt > 450;
    },
  },
  {
    chapter: 1, topicId: 'CDL1.4', practiceId: S1, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'When is a wet asphalt highway typically **MOST slippery** during a rainstorm, and why?',
    answer: 'During the **first `10–15 minutes` when rain first begins**, because light water mixes with accumulated road oil and tire grease before heavy rain washes it away.',
    distractors: [
      'Two hours *after* the sun dries the pavement completely, due to thermal asphalt crystallization.',
      'Only after `3 inches` of torrential rain have scrubbed all oil film into roadside ditches.',
      'Never above `65 degrees F`, because warm oil increases rubber grip.',
    ],
    rationale: 'Droppings of crankcase oil, diesel film, and rubber dust build up in dry asphalt pores; **light initial rain** floats that slick oil film to the surface (`creating a greasy skating rink!`), whereas prolonged heavy rain eventually washes oil off the crown (switching the primary danger to **hydroplaning**).',
    wrongReasons: [
      'dry sun-warmed clean asphalt provides maximum tire friction rather than oil-slick conditions.',
      'heavy downpours create standing-water hydroplaning hazards, yet the *greasiest* low-speed film forms right as rain starts.',
      'oil + water emulsions remain dangerously slick at every summer and winter air temperature.',
    ],
  },
  {
    chapter: 1, topicId: 'CDL1.4', practiceId: S1, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Another driver is **tailgating** `15 feet` behind your rear trailer doors on a two-lane highway (`hiding inside your rear No-Zone`). What is the safest CDL space-management response?',
    answer: '**Increase your own following distance ahead** (`widening your front cushion`), avoid sudden braking, and let the tailgater pass safely when legal—never "brake-check"!',
    distractors: [
      'Jab the brake pedal sharply ("brake-check") to flash red lights and scare the tailgater back.',
      'Speed up `15 mph` over the posted limit to outrun the passenger car.',
      'Pull the trailer hand valve slightly so smoking rear tires warn the following driver.',
    ],
    rationale: 'You cannot directly push a tailgater back, SO **widen the space cushion IN FRONT of your truck**! With a bigger front cushion (`e.g., 8–9 seconds`), you can slow **gradually** if traffic stops ahead—protecting BOTH yourself and the tailgater from a rear-end underride collision (`and slow slightly when a safe passing zone opens so they pass quickly!`).',
    wrongReasons: [
      'brake-checking a close tailgater causes fatal rear-end underride crashes into the back of your trailer.',
      'speeding shrinks your own front stopping cushion and turns a tailgater into a high-speed tailgater.',
      'applying trailer brakes at highway speed overheats linings and risks a trailer skid.',
    ],
  },
  {
    chapter: 1, topicId: 'CDL1.4', practiceId: S1, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'On winter mornings when air temperature hovers near **`30 to 34 degrees F`** and main highway pavement is merely wet (`not frozen`), which specific road section freezes into **black ice FIRST**?',
    answer: '**Bridges and elevated overpasses**, because cold air circulates both above AND underneath the deck with zero warm earth insulation.',
    distractors: [
      'Underground concrete tunnels heated by exhaust ventilation fans.',
      'Sun-baked uphill climbing lanes facing directly south at noon.',
      'Gravel weigh-station shoulders treated with calcium chloride brine.',
    ],
    rationale: 'Roadbeds resting on soil retain ground heat longer, whereas **bridges and overpasses** are exposed to freezing wind on **all sides (`top and bottom`)**, freezing into invisible **black ice** even when approaching asphalt still feels wet and grippy (`shaded tree/canyon pockets also stay icy longest!`).',
    wrongReasons: [
      'enclosed tunnels retain ambient warmth and shelter pavement from radiative night cooling.',
      'sunny south-facing slopes thaw fastest rather than freezing first.',
      'brine-treated shoulders resist freezing down to much colder temperatures than untreated bridge decks.',
    ],
  },
  {
    chapter: 1, topicId: 'CDL1.4', practiceId: S1, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'What subtle cab cues warn an alert CDL driver that invisible **black ice** (`thin, clear ice letting dark asphalt show through`) is forming on the highway at night?',
    answer: 'Road surface looks glossy/"wet" yet **tires stop making water-spray noise** (`and ice begins building on mirror brackets, antennas, or wiper blades`)!',
    distractors: [
      'Engine coolant temperature suddenly climbs `40 degrees` above normal thermostat range.',
      'Primary air tank pressure rises past `145 psi` due to denser cold oxygen.',
      'Convex spot mirrors turn opaque white before ambient temperature reaches `50 degrees F`.',
    ],
    rationale: 'Black ice looks just like wet black asphalt under headlights—the telltale giveaway is **silence + zero tire spray** (`if the road looks wet yet vehicles ahead throw NO water mist and your own tire hiss disappears, it\'s ICE!`), confirmed by **ice glaze forming on outside mirror arms or radio antennas** (`never reach out the window while moving to feel a mirror!`).',
    wrongReasons: [
      'freezing air cools radiators slightly rather than overheating engine coolant.',
      'cold air contracts slightly in pressure and never drives air tanks above governor cut-out.',
      'frost cannot form on mirrors at 50 degrees F above the 32-degree freezing point.',
    ],
  },
  {
    chapter: 1, topicId: 'CDL1.4', practiceId: S1, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A **`45-foot`** motorcoach/truck is traveling through an urban business district at **`32 mph`** on dry pavement. Using the CDL `1-second-per-10-feet` rule (`rounding fractional 10-ft lengths safely upward` / standard `40–50 ft` bracket), what minimum following distance applies?',
    answer: 'At least **`5 seconds`** (`ceil[45 / 10] = 5 seconds` under `40 mph`; `6 seconds` if speed reaches `>= 40 mph`).',
    distractors: [
      'Only **`2 seconds`**, because urban speeds below `40 mph` exempt commercial vehicles from length rules.',
      'Only **`3 seconds`**, dividing `45 feet` by `15`.',
      'At least **`11 seconds`** on dry daytime city streets.',
    ],
    rationale: 'A `45-foot` vehicle exceeds `40 feet`, requiring **`5 seconds`** below `40 mph` (`1 sec per 10 ft` -> `4s` for `40 ft`, **`5s`** for `41–50 ft`, plus `+1s = 6s` at `>= 40 mph`).',
    wrongReasons: [
      '2 seconds is a passenger-car rule that fails completely for 45-foot heavy vehicles.',
      'dividing by 15 understates the `1-sec-per-10-ft` CDL rule by a third.',
      '11 seconds exceeds double the dry low-speed requirement.',
    ],
    verify: () => minFollowingSeconds(45, 32) === 5 && minFollowingSeconds(45, 45) === 6,
  },
  {
    chapter: 1, topicId: 'CDL1.4', practiceId: S1, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'When emerging from behind a sound wall or tunnel onto an exposed viaduct in **strong crosswinds** pulling a lightly loaded **`53-foot` high-cube dry van**, how should you manage space and speed?',
    answer: 'Slow down beforehand, grip the wheel firmly with both hands, and leave extra lateral lane cushion (`expecting sudden wind gusts to push high-sided light trailers sideways`).',
    distractors: [
      'Accelerate to `70 mph` so forward momentum pins the empty van straight in its lane.',
      'Steer with two fingers while riding the lane-divider rumble strips alongside passing tankers.',
      'Open the rear trailer swing doors so crosswinds blow cleanly from front to back.',
    ],
    rationale: 'A `53-ft × 13\'6"` trailer presents **`> 700 sq ft` of flat sail area**: empty or light high-profile vans (`and doubles/triples`) are easily blown across lanes or rolled over by crosswind gusts—slow down (`or park safely until gale winds subside`) and keep extra lateral space from adjacent traffic!',
    wrongReasons: [
      'higher speed adds aerodynamic lift and leaves less steering reaction time when hit by a crosswind gust.',
      'crowding adjacent vehicles in crosswinds guarantees sideswipe crashes when gusts shove the trailer.',
      'driving with unlatched open swing doors is illegal and does nothing to reduce side-wall crosswind area (`53 × 13.5 = 715.5 sq ft`).',
    ],
    verify: () => 53 * 13.5 === 715.5,
  },
  {
    chapter: 1, topicId: 'CDL1.4', practiceId: S1, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'When merging onto a busy interstate from a short acceleration ramp in an `80,000-lb` combination, what space-management error must you avoid?',
    answer: 'Forcing your way into a gap too small to preserve safe front and rear space cushions (`or failing to match traffic speed when ramp length permits`).',
    distractors: [
      'Checking your left flat and convex mirrors early while still accelerating up the entrance ramp.',
      'Activating your left turn signal well before reaching the solid-to-dashed gore line.',
      'Yielding to mainline interstate traffic that already occupies the right through lane.',
    ],
    rationale: 'Safe heavy-truck merging requires accelerating up the ramp to match traffic flow (`without exceeding ramp curve rollover speed!`), signaling early, checking mirrors, and selecting a **large enough gap** so neither you nor mainline traffic loses safe stopping space.',
    wrongReasons: [
      'early left-mirror scanning on the ramp is essential best practice, not an error.',
      'early left signaling is mandatory so mainline trucks/cars can move left or create space.',
      'entering ramp traffic legally yields to vehicles already established on the interstate.',
    ],
  },

  // ================= CDL1.5: Night/Fog, Distracted Driving & 0.04% BAC Rules (15 items) =================
  {
    chapter: 1, topicId: 'CDL1.5', practiceId: S1, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'At night, standard low-beam headlights illuminate objects roughly **`250 feet`** ahead (`high beams ~350–500 feet`). If your heavy air-braked rig traveling at **`55 mph`** requires **`~458 feet`** to stop, what dangerous error are you committing on low beams at `55 mph`?',
    answer: '**Overdriving your headlights** — your `458-foot` total stopping distance far exceeds your `250-foot` low-beam sight distance (`by > 200 feet`), meaning you will hit unlit hazards before you can stop!',
    distractors: [
      'Under-charging the alternator, because low beams draw more amperage than `55-mph` highway gearing.',
      'Safe defensive driving, because retroreflective road stripes double brake-shoe friction at night.',
      'Violating federal fog rules, which require turning headlights completely OFF above `50 mph`.',
    ],
    rationale: '**Never overdrive your headlights**: you must be able to **stop WITHIN the distance illuminated by your headlights**! At `55 mph` (`~458 ft` stop) with `250-ft` low beams, a dark moose, stalled car, or dropped cargo spotted at `250 ft` is **impossible to stop short of** (`458 > 250`)—slow down at night!',
    wrongReasons: [
      'low beams draw less electrical wattage than high beams; the hazard is stopping physics exceeding sight range.',
      'painted stripes help lane alignment yet never illuminate dark unlit obstacles or shorten mechanical stopping distance.',
      'driving at night without headlights is illegal and suicidal.',
    ],
    verify: () => heavyStoppingComponents(55, true).totalFt - 250 > 200,
  },
  {
    chapter: 1, topicId: 'CDL1.5', practiceId: S1, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Within what minimum distance (`in feet`) must a commercial driver switch from **high-beam** to **low-beam** headlights when `(A)` meeting an **oncoming** vehicle and `(B)` **following** behind another vehicle at night?',
    answer: 'Within **`500 feet`** of an oncoming vehicle AND within **`500 feet`** when following another vehicle.',
    distractors: [
      'Within **`50 feet`** oncoming and **`25 feet`** following so your cab roof lights clear their mirrors.',
      'Within **`2,500 feet`** (`half a mile`) only on undivided gravel county roads.',
      'High beams never need dimming when following because truck headlamps sit higher than car trunks.',
    ],
    rationale: 'Standard CDL night-driving rules mandate dimming high beams to low beams within **`500 feet`** of any approaching oncoming vehicle AND within **`500 feet`** behind any vehicle you are following (`truck high beams sit high and blind the lead driver via their rearview and side mirrors!`).',
    wrongReasons: [
      'waiting until 50 or 25 feet blinds oncoming and lead drivers completely during high-speed approach.',
      'the 500-foot dimming requirement applies on paved and divided roadways whenever glare reaches other drivers.',
      'elevated truck headlamps shine *directly* into a lead car\'s cabin mirrors within 500 feet!',
    ],
  },
  {
    chapter: 1, topicId: 'CDL1.5', practiceId: S1, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'An oncoming car approaches on a dark two-lane highway with blinding **high-beam headlights** left on. Where should you direct your eyes until the car passes (`and should you flash your high beams back in retaliation`)?',
    answer: 'Look slightly down and **to the right toward the white edge (`fog`) line** of your lane—and **never** blind them back with high beams!',
    distractors: [
      'Stare directly into their headlamps to judge exact centerline tire clearance.',
      'Close your eyes for `2 seconds` until the oncoming vehicle clears your rear axle.',
      'Switch your own high beams and roof light-bar ON continuously so both drivers have equal glare.',
    ],
    rationale: 'Staring into oncoming high beams bleaches retinal night vision (`taking several seconds of near-blindness to recover!`); instead, **glance right toward the white pavement edge line** to stay safely centered in your lane without losing night adaptation (`and never blind an oncoming driver into drifting head-on into you!`).',
    wrongReasons: [
      'staring at bright high beams causes temporary night-blindness right as 80,000 lb passes oncoming traffic.',
      'closing your eyes at 55 mph drives `161 feet` completely blind.',
      'blinding an oncoming driver can cause them to drift across the centerline into a head-on collision.',
    ],
  },
  {
    chapter: 1, topicId: 'CDL1.5', practiceId: S1, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'When encountering **thick fog** (`or heavy falling snow`), which headlight setting MUST a CDL driver use (`along with slowing down and using 4-way flashers where appropriate`), and why?',
    answer: '**Low-beam headlights** (`plus fog lamps`), because high beams strike water droplets and **reflect blinding glare straight back** into the driver\'s eyes!',
    distractors: [
      '**High-beam headlights**, because maximum candlepower burns through suspended fog droplets.',
      '**Parking/marker lights ONLY** (`headlights switched OFF`), to reduce windshield reflection.',
      'Alternating high-and-low strobe flashing every second while maintaining `60 mph`.',
    ],
    rationale: 'In fog or heavy snow, suspended water/ice particles act like millions of tiny mirrors: **high beams aim upward and bounce blinding white glare right back at you**, whereas **low beams** angle downward onto the road surface (`and if fog becomes too dense to see safely, pull completely off the highway into a truck stop/rest area—never stop on the travel lane!`).',
    wrongReasons: [
      'high beams create a solid "white wall" of backscattered glare that reduces visibility in fog.',
      'driving with headlights OFF violates state/federal lighting laws and makes your rig invisible to others.',
      'maintaining 60 mph in dense fog guarantees multi-vehicle chain-reaction pileups.',
    ],
  },
  {
    chapter: 1, topicId: 'CDL1.5', practiceId: S1, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'While stopped temporarily at a **red traffic light** in an active travel lane with the engine running, a CDL driver picks up an unmounted smartphone to dial a 10-digit customer phone number. Does this violate **49 CFR 392.82**?',
    answer: '**Yes** — federal mobile-phone rules define `"driving"` to include temporary stops for traffic/signals; only **1-button hands-free** operation within belted reach is allowed!',
    distractors: [
      '**No** — hand-held dialing and texting are completely legal whenever the speedometer reads `0 mph` at a traffic signal.',
      '**No** — `49 CFR 392.82` restricts cell phones exclusively on placarded Class 1 explosives loads.',
      '**Yes**, yet the maximum penalty is a `$15` non-moving parking ticket with zero CDL impact.',
    ],
    rationale: 'Under **49 CFR 392.80 & 392.82**, holding a mobile phone, reaching in a way that requires leaving a seated belted position, or pressing **more than a single button** is banned while driving—and `"driving"` **explicitly includes being temporarily stationary because of traffic, a traffic control device (`red light`), or other momentary delays** (`only lawfully parked safely off the roadway is exempt`)!',
    wrongReasons: [
      'red-light stops remain active roadway operation under 49 CFR 392.82, NOT lawful off-road parking.',
      'the federal texting and hand-held mobile phone ban applies to ALL commercial motor vehicle drivers.',
      'violations carry steep federal civil fines (`up to thousands of dollars` for driver & carrier) PLUS `60/120-day` CDL disqualifications on repeat offenses!',
    ],
  },
  {
    chapter: 1, topicId: 'CDL1.5', practiceId: S1, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Under **49 CFR 383.51** serious traffic violation rules, what mandatory federal CDL disqualification applies if a commercial driver is convicted of a **second** hand-held mobile phone (`or texting / excessive speeding >=15 mph over / reckless driving`) violation within a **3-year** period (`and what if convicted of a third within 3 years`)?',
    answer: '**`60-day` CDL disqualification** for a **2nd** serious violation within `3 years`, and **`120-day` disqualification** for a **3rd** within `3 years`.',
    distractors: [
      'A written warning letter on the 2nd offense and a `7-day` suspension on the 3rd offense.',
      'Immediate permanent lifetime ban on the very first improper lane-change citation.',
      'Zero CDL disqualification unless all three tickets occurred inside the same state.',
    ],
    rationale: 'Under 49 CFR 383.51 Table 2 (**Serious Traffic Violations**: `>= 15 mph` over limit, reckless driving, improper/erratic lane change, following too closely, texting/hand-held phone in CMV, driving CMV without CDL/endorsement in possession, or fatal traffic violation), **2 convictions in 3 years = `60-day` CDL disqualification**; **3 convictions in 3 years = `120-day` disqualification**!',
    wrongReasons: [
      'federal 383.51 mandates minimum 60-day and 120-day disqualifications with zero state discretion to reduce them to warnings.',
      'first serious traffic citations do not trigger lifetime bans (`lifetime applies to 2nd major DUI/felony offenses or 1st CMV drug trafficking`).',
      'CDLIS shares convictions nationwide across all 50 states and D.C.',
    ],
    verify: () => 120 === 60 * 2,
  },
  {
    chapter: 1, topicId: 'CDL1.5', practiceId: S1, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A CDL holder operating a **placarded Class 3 Flammable Liquids tanker** is convicted of driving with a **`0.04%` BAC** on a **first** offense (`and has no prior major violations`). Under **49 CFR 383.51**, what is the mandatory minimum CDL disqualification period?',
    answer: 'At least **`3 years`** (`elevated from the standard 1-year first-offense major disqualification because placarded HazMat was being transported`)!',
    distractors: [
      'At least **`1 year`**, identical to hauling non-hazardous dry groceries.',
      'A **`24-hour`** Out-of-Service order only, because `0.04%` is half of `0.08%`.',
      'A **`90-day`** restricted work permit valid during daylight hours.',
    ],
    rationale: 'Under **49 CFR 383.51 Table 1 (`Major Offenses`)**, a first offense of `>= 0.04%` BAC in a CMV (`or refusing testing, DUI in a personal car, leaving an accident scene, or using a vehicle in a felony`) carries a **`1-year`** disqualification normally—YET increases to a mandatory **`3-year` disqualification** if transporting **placarded Hazardous Materials** (`and **Lifetime** on any 2nd major offense!`)!',
    wrongReasons: [
      '`1 year` applies to non-HazMat CMVs; hauling placarded HazMat triples the mandatory 1st-offense ban to `3 years`.',
      '`0.04%` is the statutory per-se commercial DWI threshold (`24-hr OOS` applies only to `>0.00%` *below* `0.04%`).',
      'federal anti-masking/hardship rules (`49 CFR 384.226`) strictly prohibit issuing "hardship/work" CDLs during disqualification!',
    ],
    verify: () => 3 === 1 * 3,
  },
  {
    chapter: 1, topicId: 'CDL1.5', practiceId: S1, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'During a random roadside inspection at `09:00 AM`, a commercial truck driver tests at **`0.02%` BAC** (`detectable alcohol above 0.00%, yet below the 0.04% DWI per-se cap`). Under **49 CFR 392.5**, what immediate enforcement action is mandatory?',
    answer: 'Place the driver **Out of Service immediately for `24 consecutive hours`** (`and note that consuming alcohol within 4 hours before going on duty is also illegal`).',
    distractors: [
      'Allow the driver to continue driving immediately because `0.02%` is below `0.04%`.',
      'Confiscate the tractor permanently and impose a mandatory `10-year` federal prison sentence.',
      'Require the driver to drink two cups of black coffee and re-blow after `15 minutes`.',
    ],
    rationale: 'Under **49 CFR 392.5**, **zero alcohol** is permitted on duty or within **4 hours prior** to going on duty (`nor may unmanifested alcohol be carried in the cab!`); a driver with **any detectable alcohol concentration (`> 0.00% to < 0.04%`)** MUST be placed **Out of Service for `24 hours`** (`and coffee NEVER speeds up liver metabolism of alcohol—only TIME lowers BAC!`).',
    wrongReasons: [
      'operating a CMV with ANY detectable alcohol (`even 0.01%–0.03%`) violates 49 CFR 392.5 and triggers a 24-hour OOS order.',
      'detectable BAC below 0.04% triggers a 24-hour OOS order rather than vehicle forfeiture.',
      'caffeine/coffee, cold showers, and exercise do NOT lower BAC—only liver oxidation over time eliminates alcohol.',
    ],
    verify: () => 0.02 > 0.00 && 0.02 < 0.04,
  },
  {
    chapter: 1, topicId: 'CDL1.5', practiceId: S1, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'On Sunday afternoon while off duty in his **personal passenger sedan**, a CDL holder is arrested for suspicion of DUI and **refuses** to submit to a state chemical breath test under **Implied Consent** laws (`first lifetime offense`). How does this off-duty personal-car refusal affect his **CDL** under 49 CFR 383.51?',
    answer: 'His **CDL is disqualified for at least `1 year`** (`Major Offenses—including chemical-test refusal or DUI in a NON-CMV personal car—still disqualify your CDL!`).',
    distractors: [
      'Zero impact on his CDL, because he was driving a personal passenger car on his day off.',
      'Only a `30-day` suspension of his personal license while his Class A CDL remains valid for work.',
      'A `$100` civil fee with no licensing action unless he refused inside a commercial weigh station.',
    ],
    rationale: 'Under **49 CFR 383.51 Table 1**, **refusing to submit to an alcohol test under Implied Consent laws** OR being convicted of DUI (`>= state limit, e.g., 0.08%`) **while operating a NON-CMV (`personal car`)** carries the **exact same `1-year` CDL disqualification** (`lifetime on a 2nd offense`) as a `0.04%` BAC inside a commercial rig!',
    wrongReasons: [
      '2005 MCSIA federal rules explicitly extended Major Offense CDL disqualifications to personal non-CMV DUI and test refusals.',
      'you cannot hold a valid CDL while your underlying base passenger privilege is suspended or disqualified.',
      'refusing an Implied Consent test triggers a mandatory 1-year CDL disqualification, never a mere fine.',
    ],
  },
  {
    chapter: 1, topicId: 'CDL1.5', practiceId: S1, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Which major offense under **49 CFR 383.51** triggers a mandatory **LIFETIME CDL disqualification with ZERO possibility of 10-year reinstatement** even on the **very first conviction**?',
    answer: 'Using a CMV (or non-CMV by a CDL holder) in the commission of a **felony involving manufacturing, distributing, or dispensing a controlled substance** (` or human trafficking`)!',
    distractors: [
      'Receiving a single `62 mph` speeding ticket in a `55-mph` highway work zone.',
      'Failing to sign yesterday\'s clean defect-free post-trip DVIR sheet.',
      'Allowing a medical examiner\'s certificate to expire for `48 hours` while on vacation.',
    ],
    rationale: 'While a *second* DUI/refusal/hit-and-run triggers a lifetime ban (`potentially eligible for state 10-year rehabilitation reinstatement where offered`), **using a vehicle in a controlled-substance felony (`drug trafficking`) or severe human-trafficking felony** imposes a **permanent, non-reinstatable LIFETIME CDL ban on the 1st offense**!',
    wrongReasons: [
      '7 mph over the limit is neither a Major Offense nor a >=15-mph Serious Traffic Violation.',
      'paperwork oversights carry administrative/audit remedies, never lifetime felony bans.',
      'lapsed medical cards downgrade CDL status administratively until renewed rather than imposing permanent felony bans.',
    ],
  },
  {
    chapter: 1, topicId: 'CDL1.5', practiceId: S1, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'You have been driving since `03:00 AM` and notice **early warning signs of drowsy driving**: frequent yawning, heavy eyelids, missing the last two exit signs, and drifting onto shoulder rumble strips. What is the **ONLY truly effective cure** for driver fatigue?',
    answer: 'Pull safely off the highway at the nearest legal parking area (`rest area / truck stop`) and **SLEEP** (`even a 15–45 minute nap before full rest; stimulants never replace sleep`)!',
    distractors: [
      'Roll down both cab windows in freezing air, crank up loud rock music, and drink energy shots for the next `200 miles`.',
      'Engage cruise control and lean forward over the steering wheel to stay alert.',
      'Switch to the left passing lane so oncoming headlights stimulate your optic nerve.',
    ],
    rationale: 'CDC/NIOSH and CDL safety manuals emphasize a hard physiological truth: **SLEEP is the ONLY cure for fatigue**! Fresh air, cold wind, loud radio, or caffeine provide at most a brief artificial jolt (`followed by sudden involuntary **"microsleeps"** of 4–5 seconds = `400+ feet` blind at 60 mph!`); pull off legally and sleep.',
    wrongReasons: [
      'cold air, loud radios, and caffeine mask drowsiness briefly before sudden fatal microsleeps strike.',
      'cruise control during fatigue keeps the truck moving at full highway speed right off the roadway if you nod off.',
      'driving fatigued in the left lane invites catastrophic head-on or median-crossover collisions.',
    ],
  },
  {
    chapter: 1, topicId: 'CDL1.5', practiceId: S1, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Before taking an **over-the-counter (`OTC`) cold/allergy antihistamine** or a newly prescribed pain/muscle-relaxant medication prior to a commercial shift, what does **49 CFR 392.4 / 391.41** require?',
    answer: 'Verify with a **licensed medical practitioner** familiar with your commercial driving duties that the medication **will NOT adversely affect your ability to safely operate a CMV** (`never assume OTC = safe!`).',
    distractors: [
      'Any medication sold over the counter without a prescription is automatically 100% legal and safe while driving a semi.',
      'Double the dose `30 minutes` before departure so drowsiness wears off during pre-trip inspection.',
      'Take a co-worker\'s leftover prescription pills as long as they hold a valid CDL too.',
    ],
    rationale: 'Many common **OTC cold, cough, allergy (`diphenhydramine`), and motion-sickness drugs** cause severe sedation, slowed reaction time, and blurred vision (`carrying "Do not operate heavy machinery" warnings!`); under **49 CFR 392.4**, drivers cannot use Schedule I drugs, amphetamines, narcotics, or any substance rendering them unsafe unless specifically cleared by a prescribing physician informed of CMV driving duties!',
    wrongReasons: [
      'first-generation OTC antihistamines impair reaction time as severely as illegal BAC levels.',
      'doubling sedating medication doses intensifies central-nervous-system impairment for hours.',
      'taking unprescribed controlled medications violates federal DOT drug-testing and safety regulations.',
    ],
  },
  {
    chapter: 1, topicId: 'CDL1.5', practiceId: S1, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'An aggressive motorist cuts abruptly across your front bumper, honks, and gestures angrily (`road rage`). Differentiating **aggressive driving** (`selfish/pushy traffic violations`) from **road rage** (`criminal intent to harm/assault`), how should a professional CDL driver respond?',
    answer: 'Give them room, **avoid eye contact or retaliatory gestures/horn blasts**, keep doors locked, and let them move safely away (`call 911 hands-free if threatened`).',
    distractors: [
      'Tailgate `8 feet` off their rear bumper with high beams and dual air horns blaring to teach courtesy.',
      'Block both lanes side-by-side with another trucker so the motorist cannot pass for `10 miles`.',
      'Pull onto the shoulder behind them and exit the cab carrying a tire iron.',
    ],
    rationale: 'Professional CDL conflict de-escalation rules are crystal clear: **get out of their way**, put your pride in the back seat, **avoid eye contact** (`which enraged drivers interpret as a challenge`), **never gesture or flash brights**, and give them plenty of space to move down the highway.',
    wrongReasons: [
      'tailgating with an 80,000-lb truck escalates road rage into criminal vehicular endangerment.',
      'rolling roadblocks violate traffic laws and inflame dangerous confrontations.',
      'exiting your cab to confront an enraged motorist risks deadly physical violence.',
    ],
  },
  {
    chapter: 1, topicId: 'CDL1.5', practiceId: S1, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Under **49 CFR 383.72** (`Federal CDL Implied Consent`), by holding a CDL and operating a commercial motor vehicle on public roadways, what have you already legally consented to?',
    answer: 'Being **tested for alcohol or controlled substances** whenever requested by an authorized law-enforcement officer (`and refusing equals pleading guilty to a `0.04%+` DUI`!).',
    distractors: [
      'Warrantless search of your personal home residence `500 miles` away.',
      'Working unlimited unpaid overtime past the `14-hour` FMCSA driving window.',
      'Allowing shippers to overload tandem axles past `34,000 lb` without scale tickets.',
    ],
    rationale: 'Under **49 CFR 383.72**, any person who holds a CDL or drives a CMV is **deemed to have given consent (`Implied Consent`)** to alcohol and drug testing in enforcement of `383.51 / 392.4 / 392.5`; refusing a lawful test triggers an automatic **`1-year` (`3-year HazMat`, `Lifetime 2nd`) CDL disqualification**!',
    wrongReasons: [
      'CDL Implied Consent governs roadside/enforcement alcohol and drug testing, not residential property searches.',
      '49 CFR 392.3 and Coercion Rules (`390.6`) strictly forbid forcing fatigued or over-hours drivers to drive.',
      'drivers always retain the right and legal duty to refuse overweight or unsafe loads.',
    ],
  },
  {
    chapter: 1, topicId: 'CDL1.5', practiceId: S1, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'What federal protection (`49 CFR 392.3` Ill or Fatigued Operator & `49 CFR 390.6` Coercion Prohibition) applies if a dispatcher threatens to fire you unless you drive through a blizzard while **too exhausted or ill** to operate safely?',
    answer: '**Refuse to drive** — `49 CFR 392.3` makes operating while impaired by fatigue/illness **illegal**, and `49 CFR 390.6` + STAA whistleblower laws prohibit carriers/shippers from coercing drivers to violate FMCSRs!',
    distractors: [
      'You must obey the dispatcher, because carrier employees carry zero personal liability if ordered in writing.',
      'Drive anyway with 4-way flashers on, logging the miles under `"Personal Conveyance"` to hide them.',
      'Drink three energy drinks and sign a liability waiver placing all fines solely on the broker.',
    ],
    rationale: 'Under **49 CFR 392.3**, **NO driver shall operate a CMV—and NO motor carrier shall require or permit a driver to operate—while ability or alertness is so impaired through fatigue, illness, or any cause as to make driving unsafe** (`and falsifying ELD Personal Conveyance is a serious federal violation!`).',
    wrongReasons: [
      'the driver behind the wheel remains personally and criminally accountable for operating while fatigued or violating FMCSRs.',
      'using Personal Conveyance to advance a commercial load falsifies ELD records (`49 CFR 395.8(e)`).',
      'private waivers cannot legalize violating federal motor carrier safety laws.',
    ],
  },
];

module.exports = { CDL_ITEMS_D1 };
