#!/usr/bin/env node
'use strict';

// CDL Class A & B: General Knowledge, Air Brakes & Combination Vehicles — Domain 3 (75 items)
// Air Brakes Systems, Dual-Circuit Safety & Brake Inspection
// Topics: CDL3.1 (15), CDL3.2 (15), CDL3.3 (15), CDL3.4 (15), CDL3.5 (15) = 75 items.

const { mphToFps, heavyStoppingComponents } = require('./cdl_general_blueprint.cjs');

const S4 = 'cdl-skill-air-brake-diagnostics';

const CDL_ITEMS_D3 = [
  // ================= CDL3.1: Air Brake Supply Subsystem (15 items) =================
  {
    chapter: 3, topicId: 'CDL3.1', practiceId: S4, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Every commercial air-brake system actually combines **three separate braking systems** into one integrated architecture. What are those three systems?',
    answer: '1. The **Service Brake** system, 2. The **Parking Brake** system, and 3. The **Emergency Brake** system.',
    distractors: [
      '1. Hydraulic master cylinder, 2. Engine exhaust butterfly, and 3. Driveline eddy-current retarder.',
      '1. Tractor ABS computer, 2. Power-steering booster, and 3. Fifth-wheel air slider.',
      '1. Blue glad hand, 2. Alcohol evaporator jar, and 3. Desiccant purge cartridge.',
    ],
    rationale: 'Commercial air brakes consist of **three combined braking systems**: **(1) Service Brakes** (`applies/releases brakes via the foot pedal during normal driving`), **(2) Parking Brakes** (`applies/releases parking brakes via the yellow diamond dash control`), and **(3) Emergency Brakes** (`uses parts of the service and parking brake systems to stop the vehicle on brake-system failure`)!',
    wrongReasons: [
      'hydraulic cylinders and drivetrain retarders are separate technologies rather than the three air-brake subsystems.',
      'power steering and fifth-wheel air sliders are chassis accessories outside the three-part air-brake definition.',
      'glad hands, evaporators, and dryers are individual plumbing parts rather than the three functional braking systems.',
    ],
  },
  {
    chapter: 3, topicId: 'CDL3.1', practiceId: S4, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'What specific component controls **when** the engine-driven air compressor pumps air into the storage reservoirs, and what are its standard **cut-in** and **cut-out** pressures?',
    answer: 'The **Air Compressor Governor** — cutting IN around **`100 psi`** and cutting OUT around **`125 psi`** (`typical 120–140 psi range`).',
    distractors: [
      'The **Tank Safety Relief Valve** — cutting IN at **`60 psi`** and cutting OUT at **`150 psi`**.',
      'The **Tractor Protection Valve** — cutting IN at **`20 psi`** and cutting OUT at **`45 psi`**.',
      'The **Modulating Control Valve** — cutting IN at **`85 psi`** and cutting OUT at **`100 psi`**.',
    ],
    rationale: 'While the **air compressor** is mechanically driven continuously by engine gears or a V-belt, the **Air Compressor Governor** unloads/loads compressor intake valves: starting pumping near **`100 psi` (`cut-in`)** and stopping pumping near **`125 psi` (`cut-out`)**!',
    wrongReasons: [
      '`150 psi` is the emergency **Safety Relief Valve** blow-off limit (`not normal governor cycling`), and `60 psi` is the low-air alarm.',
      '`20–45 psi` is the **Tractor Protection Valve / Spring-Brake pop-out** emergency threshold.',
      '`85 to 100 psi` (`<= 45 sec`) is a compressor **build-up rate** test benchmark, not governor cut-in/cut-out.',
    ],
    verify: () => 125 - 100 === 25 && 125 < 150,
  },
  {
    chapter: 3, topicId: 'CDL3.1', practiceId: S4, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'In the first air storage reservoir receiving compressed air from the compressor (`the Supply or "Wet" Tank`), a spring-loaded **Safety Relief Valve** protects the tanks and lines from overpressure if the governor sticks. At what pressure is this Safety Relief Valve normally set to open?',
    answer: '**`150 psi`** (`venting excess pressure safely to the atmosphere`; if it ever blows off, a mechanic MUST repair the stuck governor!).',
    distractors: [
      '**`125 psi`**, identical to normal air-dryer purge cut-out.',
      '**`60 psi`**, matching the cab low-air pressure buzzer.',
      '**`250 psi`**, matching high-pressure scuba cylinders.',
    ],
    rationale: 'A **Safety Relief Valve** sits in the **Supply (`Wet`) Tank** and is calibrated to pop open at **`150 psi`** (`25 psi` above normal `125-psi` governor cut-out): if you hear the `150-psi` safety valve blowing off, **something is wrong with the governor/compressor circuit**—have it repaired by a mechanic!',
    wrongReasons: [
      'if set at 125 psi, the emergency relief valve would fight normal governor cut-out on every cycle.',
      '60 psi is the low-air warning threshold, far below normal 100–125 psi operating pressure.',
      '250 psi would dangerously over-pressurize standard DOT nylon brake tubing and storage tanks.',
    ],
    verify: () => 150 - 125 === 25,
  },
  {
    chapter: 3, topicId: 'CDL3.1', practiceId: S4, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Why does compressed air entering storage tanks collect **liquid water and oil sludge** at the bottom, and **how often** must manual air-tank drain valves (`petcocks`) be drained completely?',
    answer: 'Compressing humid air condenses **water vapor** + traces of **compressor lubricating oil** (`which forms sludge or **freezes solid** in winter, blocking brake valves!`); drain manual tanks **at the end of EVERY driving day**!',
    distractors: [
      'Rainwater leaks inward through S-cam brake drums; drain tanks once every `10,000-mile` oil change.',
      'Diesel fuel vapor condenses inside tanks; leave manual drain petcocks cracked halfway open while driving.',
      'Liquid water improves pneumatic braking force; drain tanks only during summer months.',
    ],
    rationale: 'Ambient air holds moisture that condenses into liquid water inside cool steel reservoirs alongside trace compressor oil: if left undrained, **water freezes in winter** (`blocking air valves -> ZERO brakes!`) and oil/water emulsion gums up rubber diaphragms. Open manual tank drains **at the end of every workday** until air blows clean and dry!',
    wrongReasons: [
      'waiting 10,000 miles lets gallons of water accumulate and freeze solid inside air lines.',
      'driving with open tank drains dumps your entire air-brake pressure supply onto the road!',
      'water in air lines freezes in cold weather (`causing total brake failure`), never improving braking.',
    ],
  },
  {
    chapter: 3, topicId: 'CDL3.1', practiceId: S4, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Some winter-spec commercial trucks mount an **Alcohol Evaporator** (`between compressor and wet tank`) to put alcohol vapor into the air system and reduce ice formation. If your tractor has a working Alcohol Evaporator (`checked & topped off daily in freezing weather`), may you skip daily manual air-tank draining?',
    answer: '**NO!** Even with an Alcohol Evaporator, **manual air storage tanks MUST STILL be drained at the end of every driving day** (`to expel accumulated liquid water and compressor oil`)!',
    distractors: [
      '**Yes** — alcohol vapor chemically vaporizes all liquid water and oil so tanks stay bone-dry forever.',
      '**Yes** — opening tank drains wastes expensive methyl-alcohol antifreeze vapor.',
      '**No** — instead you should pour standard green ethylene-glycol radiator antifreeze into the alcohol jar.',
    ],
    rationale: 'A classic CDL Air Brakes trap! An **Alcohol Evaporator** lowers the freezing point of moisture inside lines/valves (`check alcohol level EVERY DAY in cold weather!`), YET liquid water + oil sludge **still collect in the tanks** and **MUST still be drained daily** (`and use ONLY approved air-brake methyl alcohol—engine radiator coolant destroys rubber brake seals!`).',
    wrongReasons: [
      'alcohol lowers freezing point without removing accumulated liquid water and oil from tank bottoms.',
      'daily draining after shutting down expels settled bottom sludge and is strictly required even with an evaporator.',
      'ethylene-glycol radiator coolant attacks rubber air-valve diaphragms and gums up pneumatic ports.',
    ],
  },
  {
    chapter: 3, topicId: 'CDL3.1', practiceId: S4, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'How is a heavy-truck **Air Compressor** mechanically driven by the engine, and what must a driver verify if the air compressor has **its own independent oil supply** (`rather than sharing engine crankcase oil`)?',
    answer: 'Driven by **engine gears** OR a **V-belt**; if the compressor has its own crankcase oil sump, **check the compressor oil dipstick level during pre-trip inspection**!',
    distractors: [
      'Driven exclusively by a 12-volt electric starter motor; never requires lubrication.',
      'Driven by spinning front wheel hubs (`stopping completely whenever parked at traffic lights`).',
      'Driven by exhaust-stack wind turbines above `35 mph` only.',
    ],
    rationale: 'Air compressors bolt directly to the engine timing **gears** or run off an engine **V-belt**, cooled by engine coolant or air fins, and lubricated either by pressurized engine oil OR their **own self-contained oil supply** (`requiring a dedicated pre-trip oil check`).',
    wrongReasons: [
      'heavy commercial compressors pump high CFM continuously off mechanical engine rotation, never 12V batteries.',
      'compressors pump full air even while parked at idle because they run off the engine, not road wheels.',
      'exhaust stacks do not drive pneumatic brake compressors.',
    ],
  },
  {
    chapter: 3, topicId: 'CDL3.1', practiceId: S4, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Many tractors include an optional **Application Pressure Gauge** alongside the mandatory **Supply (`Primary & Secondary`) Pressure Gauges**. If holding steady highway speed down a mountain grade requires gradually increasing **Application Pressure** (`say from 15 psi -> 25 psi -> 40 psi`) to maintain the exact same deceleration, what dangerous condition is this gauge warning you about?',
    answer: '**Brake Fade (`overheating` or out-of-adjustment brakes / air leaks)**! Needing more and more application pressure for the same slowing means your brakes are fading—**slow down, shift to a lower gear, or pull safely off to cool/adjust**!',
    distractors: [
      'Normal governor cut-out efficiency improving as drums warm up.',
      'Tire air pressure increasing inside radial sidewalls on warm asphalt.',
      'Automatic slack adjusters tightening shoes closer to the brake drums.',
    ],
    rationale: 'While **Supply Pressure Gauges** (`mandatory on ALL air-braked rigs!`) tell you **how much air is stored in the tanks**, an **Application Pressure Gauge** shows **how much air pressure you are applying TO the brake chambers**: needing progressively higher psi for the same stopping effect is an unmistakable early-warning sign of **Brake Fade**!',
    wrongReasons: [
      'healthy cool brakes require constant—never escalating—application psi for a given grade.',
      'cab air gauges measure brake-chamber pneumatic psi, never rubber tire inflation.',
      'tighter slack adjustment would require *less* stroke, never escalating application pressure.',
    ],
    verify: () => 40 > 25 && 25 > 15,
  },
  {
    chapter: 3, topicId: 'CDL3.1', practiceId: S4, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Between the air compressor and the Supply (`Wet`) Tank, modern commercial vehicles install an inline **Air Dryer** (`containing a replaceable desiccant filter cartridge and automatic purge valve`). What audible cue at `~125 psi` confirms the Air Dryer purge valve just cycled normally?',
    answer: 'A brief, sharp **"psssh!" burst of air** vented from the bottom of the air dryer right at governor cut-out (`back-flushing trapped moisture out of the desiccant bed`).',
    distractors: [
      'A continuous loud air hiss lasting `10 minutes` until tank pressure drops below `60 psi`.',
      'Silence at `125 psi` followed by the `150-psi` safety relief valve popping open.',
      'Three blasts of the electric cab low-air buzzer at `120 psi`.',
    ],
    rationale: 'When the governor reaches **cut-out (`~125 psi`)**, it sends an unload signal to the compressor AND opens the **Air Dryer purge valve**, sending a short reverse puff of dry air backward through the desiccant beads to blow accumulated water/oil mist onto the ground!',
    wrongReasons: [
      'a continuous hiss draining tank pressure indicates a stuck-open purge valve (`leak defect!`), not normal cycling.',
      'silent failure to purge lets the desiccant cartridge saturate with water (`saturation -> frozen winter air lines!`).',
      'the low-air buzzer activates only below `~60 psi`, never at `120–125 psi` cut-out.',
    ],
  },
  {
    chapter: 3, topicId: 'CDL3.1', practiceId: S4, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Why do commercial air-brake systems install **multiple large steel Air Storage Tanks** (`Wet + Primary + Secondary`), rather than feeding wheel chambers straight from the engine compressor?',
    answer: 'Tanks hold enough stored compressed air volume to allow the **brakes to be used SEVERAL TIMES even if the engine/compressor stops working**!',
    distractors: [
      'Air compressors only pump when the truck is shifted into Reverse gear.',
      'Large steel tanks add needed ballast weight over the rear trailer bumper.',
      'Compressed air must sit inside dark tanks for `30 minutes` before nitrogen molecules can push diaphragms.',
    ],
    rationale: 'If your engine stalls or compressor V-belt snaps at `60 mph`, you cannot wait for a dead compressor to pump air: **Air Storage Tanks** store high-pressure (`100–125 psi`) air reserve large enough for **multiple full service-brake applications** (`protected by one-way check valves!`) so you can steer and brake safely onto the shoulder.',
    wrongReasons: [
      'compressors run whenever the engine rotates regardless of forward, neutral, or reverse gear.',
      'air tanks weigh very little compared to 80,000-lb trucks and exist strictly for pneumatic energy storage.',
      'compressed air exerts full mechanical pressure (`F = P * A`) instantaneously without any aging delay.',
    ],
  },
  {
    chapter: 3, topicId: 'CDL3.1', practiceId: S4, difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'Apply basic pneumatic force math (`Force = Pressure × Diaphragm Area`): when `100 psi` of service air enters a standard **Type-30 brake chamber** (`effective diaphragm area = 30 square inches`), how many **pounds of linear pushrod force** are generated going into the slack adjuster?',
    answer: '**`3,000 lb` of linear pushrod force** (`100 psi × 30 sq in = 3,000 lb` — before additional leverage multiplication by the slack adjuster!).',
    distractors: [
      '**`130 lb` of force** (`adding 100 psi + 30 sq in`).',
      '**`3.33 lb` of force** (`dividing 100 psi by 30 sq in`).',
      '**`300 lb` of force** (`multiplying 10 psi × 30 sq in`).',
    ],
    rationale: 'That is literally what **"Type 30"** (`or Type 24 = 24 sq in`, `Type 20 = 20 sq in`) means on a commercial brake chamber! By Pascal\'s law `F = P × A`: **`100 lb/in² × 30 in² = 3,000 pounds` (`1.5 tons!`)** of pushrod thrust (`and through a 6-inch slack adjuster lever vs 0.5-inch S-cam radius, shoe clamping force exceeds **15+ tons** per wheel!`).',
    wrongReasons: [
      'force equals pressure *multiplied* by area (`lb/in^2 * in^2 = lb`), never added.',
      'dividing pressure by area yields meaningless units (`lb/in^4`) and tiny force.',
      'at 100 psi, `100 * 30 = 3,000 lb` (`300 lb` corresponds to a light `10-psi` feather brake application).',
    ],
    verify: () => 100 * 30 === 3000,
  },
  {
    chapter: 3, topicId: 'CDL3.1', practiceId: S4, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'On a vehicle equipped with **automatic** heated air-tank drain valves (`spitter valves`), what is their function (`and should a driver still periodically verify no water/sludge is trapped`)?',
    answer: 'They automatically expel moisture/oil bursts (`often electrically heated to prevent winter valve freeze-up`), yet drivers still inspect tanks periodically to confirm automatic drains aren\'t clogged with sludge!',
    distractors: [
      'They pump windshield-washer solvent into Primary air lines during rainstorms.',
      'They dump all tank air down to `0 psi` automatically whenever the truck stops at a red light.',
      'They replace the `150-psi` safety relief valve and `125-psi` governor.',
    ],
    rationale: 'Automatic tank drains (`often equipped with electric heating elements for sub-freezing climates`) eject condensed water and oil droplets automatically when pressure cycles, though oil sludge can stick float/poppet mechanisms—periodic manual check confirms dry tanks.',
    wrongReasons: [
      'washer fluid never connects to pneumatic brake reservoirs.',
      'venting air to 0 psi at a red light would slam all spring parking brakes locked in live traffic!',
      'automatic drains expel bottom condensate only; governors and 150-psi safety valves still regulate pressure.',
    ],
  },
  {
    chapter: 3, topicId: 'CDL3.1', practiceId: S4, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'What controls the **amount of air pressure** delivered to the service brake chambers during normal driving (`proportional to how far/hard the driver presses down`)?',
    answer: 'The **Brake Pedal (`Foot Valve` / `"Treadle Valve"`)** — pressing harder delivers higher air pressure; releasing vents chamber air out the exhaust port!',
    distractors: [
      'The yellow diamond Parking Brake dash knob (`which works strictly ON or OFF`).',
      'The engine oil dipstick pressure regulator.',
      'The `150-psi` wet-tank safety relief pop-off valve.',
    ],
    rationale: 'The **Foot Valve (`Treadle Valve`)** acts as a precision pneumatic metering spring: pushing harder opens the supply port wider (`sending higher psi to brake chambers`); holding steady balances air (`lapping`); and lifting your foot vents brake-chamber air out the **exhaust port** (`which is why fanning wastes stored air!`).',
    wrongReasons: [
      'the yellow parking knob is an all-or-nothing spring-brake control valve, never proportional normal service braking.',
      'engine crankcase oil regulators have zero connection to brake treadle valves.',
      'the 150-psi relief valve is an emergency tank overpressure safeguard.',
    ],
  },
  {
    chapter: 3, topicId: 'CDL3.1', practiceId: S4, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Along the chassis frame rails, color-coded DOT nylon air-brake tubing (`or flexible rubber hoses flexing to moving axles`) carries compressed air. During walkaround inspection, which air-line condition places a vehicle **Out of Service**?',
    answer: 'Any audible air leak on a brake supply/service hose, chafing worn down into the **reinforcing fabric cord ply**, kinks/crimps restricting flow, or cracked/swollen hose couplings!',
    distractors: [
      'Dust on the exterior of intact color-coded green and orange nylon frame tubing.',
      'Factory plastic Loom/chafe guards wrapped around hoses where they pass frame crossmembers.',
      'Flexible rubber hose loops allowing front steer wheels to turn full lock left and right.',
    ],
    rationale: 'Under **49 CFR 393.45** and CVSA Out-of-Service criteria, brake hoses/tubing must never rub bare metal edges: **chafing worn through the outer cover into reinforcing fabric plies**, audible leaks, bulges, or improper splice tape/clamps risk sudden highway rupture!',
    wrongReasons: [
      'road dust on undamaged DOT nylon tubing is cosmetic and safe.',
      'spiral chafe guards *protect* air lines from frame abrasion and are a positive maintenance feature.',
      'flexible rubber whip hoses to steer knuckles are required so wheels turn freely without snapping rigid tubing.',
    ],
  },
  {
    chapter: 3, topicId: 'CDL3.1', practiceId: S4, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Every air-braked truck MUST have a **Supply Pressure Gauge** visible in the cab (`49 CFR 393.51`). On a modern **Dual Air Brake System**, how many pressure needles (`or digital readouts`) appear on the cab supply gauge(s), and what do they measure?',
    answer: '**Two independent supply readings** — one showing **Primary** reservoir tank pressure (`typically green`) and one showing **Secondary** reservoir tank pressure (`typically red/orange`).',
    distractors: [
      'One single needle measuring engine turbocharger intake manifold boost (`0–40 psi`).',
      'Four needles measuring tire inflation psi inside each rear dual.',
      'Zero gauges, relying solely on a mechanical wigwag arm dropping at `60 psi`.',
    ],
    rationale: 'Because Dual Air Brake Systems split storage into independent **Primary** (`rear drive`) and **Secondary** (`front steer`) reservoirs, the cab dashboard includes **two supply pressure gauges (`or a dual-needle gauge`)** so the driver instantly sees if **either** circuit loses pressure!',
    wrongReasons: [
      'turbo boost gauges monitor engine intake air (`0–40 psi`), not 100–125 psi brake reservoirs.',
      'cab air-brake supply gauges read Primary and Secondary brake tanks, not tire valves.',
      '49 CFR 393.51 mandates BOTH pressure gauge(s) AND a low-air warning signal (`wigwag alone never replaces gauges!`).',
    ],
  },
  {
    chapter: 3, topicId: 'CDL3.1', practiceId: S4, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'What mechanical damage happens inside the air-brake system if an engine-driven air compressor\'s piston rings wear out badly (`passing excessive hot engine oil past the compressor rings into the air discharge line`)?',
    answer: 'Excess oil fouls the **Air Dryer desiccant cartridge**, deteriorates rubber brake-valve diaphragms, and builds thick oil-water sludge in the **Wet Tank**!',
    distractors: [
      'Compressor oil lubricates the brake drums and cuts highway stopping distance by `25%`.',
      'Engine oil raises the governor cut-out pressure automatically to `180 psi`.',
      'Oil mist converts S-cam drum brakes into hydraulic disc brakes.',
    ],
    rationale: 'When you drain the **Supply (`Wet`) Tank** daily and see **heavy black oil** (`beyond tiny normal moisture droplets`), the **air compressor is "passing oil"**: oil coats and ruins the Air Dryer\'s moisture-absorbing desiccant media (`requiring dryer + compressor service`) and swells rubber seals inside foot/relay valves!',
    wrongReasons: [
      'oil reaching wheel brake linings destroys friction (`causing complete loss of braking on that wheel!`), never shortening stops.',
      'passing oil gums up governor ports rather than raising regulated cut-out to 180 psi.',
      'oil contamination degrades pneumatic valves and never converts air systems to hydraulic brakes.',
    ],
  },

  // ================= CDL3.2: Foundation Brake Hardware & Slack Adjusters (15 items) =================
  {
    chapter: 3, topicId: 'CDL3.2', practiceId: S4, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Put the mechanical actuation chain of an **S-Cam Drum Foundation Brake** in exact sequence from the moment compressed air enters the wheel **Brake Chamber** (`and what pulls the shoes back off the drum when you release the pedal`)?',
    answer: 'Air pushes **Diaphragm -> Pushrod -> Slack Adjuster -> twists S-Camshaft -> forces Brake Shoes/Linings outward against spinning Brake Drum** (`and **Return Springs** pull shoes back when air exhausts`)!',
    distractors: [
      'Air spins the **Brake Drum -> twists Slack Adjuster -> pushes S-Cam -> inflates Diaphragm**.',
      'Air pulls **Return Springs outward -> clamps Caliper Rotor -> twists Kingpin**.',
      'Compressed air blows directly onto bare cast-iron drums to slow rotation aerodynamically.',
    ],
    rationale: 'Trace the classic **S-Cam** mechanism step-by-step: `(1)` Air enters **Brake Chamber** behind rubber diaphragm -> `(2)` **Pushrod** extends outward -> `(3)` rotates **Slack Adjuster** lever arm -> `(4)` twists **S-Camshaft** -> `(5)` S-shaped cam head spreads **Brake Shoes & Friction Linings** tight against the inside of the **Brake Drum** (`and heavy **Return Springs** retract shoes once air vents`)!',
    wrongReasons: [
      'that reverses the causal chain completely—air enters the chamber first to push against the spinning drum.',
      'return springs *retract* shoes off the drum (`calipers/rotors belong to disc brakes, and kingpins steer/couple`).',
      'mechanical shoe-on-drum friction—never open air jets—slows commercial wheels.',
    ],
  },
  {
    chapter: 3, topicId: 'CDL3.2', practiceId: S4, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Besides dominant **S-Cam Drum Brakes**, what **two other foundation air-brake designs** may appear on commercial trucks (`and how does a Wedge Brake differ mechanically from an S-Cam`)?',
    answer: '**Wedge Brakes** (`pushrod pushes a tapered metal wedge directly between shoe ends`) and **Air Disc Brakes** (`air chamber + power screw clamps caliper pads onto a ventilated rotor`)!',
    distractors: [
      'Wooden wagon-spoon brakes and magnetic rail-shoe brakes.',
      'Cable-operated bicycle rim brakes and drumless parachute brakes.',
      'Vacuum-only passenger drum brakes and regenerative hybrid-only front axles.',
    ],
    rationale: 'CDL Air Brakes covers **three foundation brake types**: **(1) S-Cam Drum** (`most common`), **(2) Wedge Drum** (`single or dual chamber pushrod drives a wedge directly between brake shoe rollers`), and **(3) Air Disc Brakes** (`increasingly common on steer/drive/trailer axles for superior fade resistance; min rotor pad thickness >= 1/8 inch vs >= 1/4 inch on S-cam drum linings!`).',
    wrongReasons: [
      'wooden spoon and rail-track brakes are railroad/antique devices never used on highway CMVs.',
      'bicycle cables and chutes are non-automotive.',
      'heavy commercial air-braked trucks do not use intake-manifold vacuum drum brakes.',
    ],
  },
  {
    chapter: 3, topicId: 'CDL3.2', practiceId: S4, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'During Step 5 pre-trip walkaround inspection of **S-Cam Drum Brake Linings (`shoes`)** and **Brake Drums**, what are the **two key dimensional defect thresholds** (`plus contamination rule`)?',
    answer: 'Drum brake linings must be **at least `1/4 inch` (`0.25"`) thick** (`not worn dangerously thin`), brake drums must have **NO cracks longer than `1/2` (`50%`) the width of the friction area**, and **zero oil/grease** on linings!',
    distractors: [
      'Drum brake linings need only `1/32 inch` thickness, and full-width cracks through the drum are normal cooling slots.',
      'Grease smeared across brake shoes prevents rust and passes CVSA inspection.',
      'Drum linings must exceed `2.5 inches` thick on front steer axles.',
    ],
    rationale: 'Under **49 CFR 393.47** and CDL pre-trip criteria: `(1)` S-cam drum **brake linings** must not be loose, soaked with oil/grease/axle-seal lubricant, or worn thinner than **`1/4 inch`** (`at shoe center; air disc pads >= 1/8 inch`), and `(2)` **brake drums** must have **zero cracks exceeding `1/2` the width of the friction area** (`and zero missing pieces`)!',
    wrongReasons: [
      '`1/32 inch` puts steel shoe rivets directly into the cast-iron drum (`destroying stopping power`), and full cracks shatter drums!',
      'oil or wheel-seal grease on friction linings reduces braking coefficient near zero and catches fire.',
      'even brand-new heavy-duty drum blocks measure roughly `3/4 inch` (`never 2.5 inches`).',
    ],
    verify: () => 1 / 4 === 0.25 && 1 / 8 === 0.125,
  },
  {
    chapter: 3, topicId: 'CDL3.2', practiceId: S4, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Before stepping under or beside a rig to check **Slack Adjusters and Pushrod Stroke** (`pulling by hand or measuring applied vs released travel`), what **two mandatory safety setup steps** MUST you complete first?',
    answer: 'Park on **level ground with wheels CHOCKED**, AND **RELEASE (`push IN`) the parking brakes**!',
    distractors: [
      'Park on a steep `6%` hill in Neutral, and **pull OUT** the yellow parking-brake knob.',
      'Leave the engine running in 1st gear with nobody in the cab and no wheel chocks.',
      'Drain all air tanks down to `0 psi` so spring brakes clamp with maximum `2,000-lb` force.',
    ],
    rationale: 'Think mechanically: if the **parking brakes are ON** (`or air is drained below 45 psi`), giant `1,500+ lb` coiled **parking springs** are already shoving the pushrods hard outward—**you CANNOT move a slack adjuster or measure stroke against a set spring brake!** Always **chock the wheels first** (`so the truck cannot roll over you!`), build air, and **push the parking brake knobs IN (`released`)**!',
    wrongReasons: [
      'with the yellow parking knob pulled OUT, spring brakes clamp the pushrods immovable!',
      'going underneath an unchocked running truck in gear is fatal.',
      'draining air to 0 psi engages spring brakes at maximum force, locking every pushrod tight.',
    ],
  },
  {
    chapter: 3, topicId: 'CDL3.2', practiceId: S4, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'When checking **Manual Slack Adjusters** by pulling hard by hand (`with wheels chocked & parking brakes released`), how much **free pushrod travel** indicates the brake is **out of adjustment** and needs readjustment?',
    answer: 'More than approximately **`1 inch`** of free pull where the pushrod attaches to the slack adjuster (`or exceeding the specific chamber size\'s legal applied stroke chart limit, e.g., > 2.0" on a standard Type-30 clamp chamber`)!',
    distractors: [
      'Any movement exceeding **`0.01 inches`**, because shoes must drag tight against drums while cruising.',
      'Only when the pushrod pulls out more than **`5.0 inches`** completely clear of the clevis pin.',
      'Up to **`3.75 inches`** of free hand pull is acceptable on all chamber types.',
    ],
    rationale: 'CDL manual pre-trip rule of thumb: with wheels chocked and parking brakes off, pull hard on each slack adjuster—**if it moves more than about `1 inch`** where the pushrod attaches (`or if 90–100 psi applied stroke exceeds the CVSA chamber stroke table: e.g., **2.0"** on standard Type-30 clamp, **2.5"** on Type-30 long-stroke`), it is **out of adjustment**!',
    wrongReasons: [
      'zero clearance (`dragging shoes`) overheats drums continuously on flat highways.',
      'a brake chamber pushrod bottoms out against the front housing around `2.25–3.0 inches` (`yielding ZERO braking long before 5 inches!`).',
      '3.75 inches exceeds the physical maximum stroke of every highway S-cam chamber on the market.',
    ],
    verify: () => 1.0 < 2.0 && 2.0 < 2.5,
  },
  {
    chapter: 3, topicId: 'CDL3.2', practiceId: S4, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Virtually all post-1994 highway tractors and trailers use **Automatic Slack Adjusters (`ASAs`)** (`49 CFR 393.53`). If pre-trip inspection reveals an `ASA` pushrod stroke **exceeds the maximum legal adjustment limit**, why does the CDL manual warn drivers **NEVER to manually wrench-tighten an `ASA`** just to get down the road?',
    answer: 'An `ASA` that goes out of adjustment signals **internal mechanical failure or worn foundation-brake hardware** (`cam bushings, rollers, pawls`); manual wrenching **only masks the defect temporarily** (`and damages internal ratchets`) before it slips right back out of stroke!',
    distractors: [
      'Automatic slack adjusters contain explosive sodium-azide airbag cartridges that detonate if wrenched.',
      'Manually turning an `ASA` reverses the rotation of the wheels.',
      '`ASAs` are sealed inside welded axle tubes and have no external hex nut.',
    ],
    rationale: 'Crucial modern CDL rule: **`ASAs` are engineered to self-adjust automatically during full brake applications**! When an `ASA` is found out of stroke, **something is mechanically broken or worn out** (`e.g., stripped internal adjusting pawl, seized clevis pin, worn S-cam bushings`). Manually cranking the hex nut tears up the internal clutch and **rapidly backs right off again on the next mountain grade**—take it to a qualified brake technician for **repair**!',
    wrongReasons: [
      '`ASAs` use mechanical worm gears and one-way ratcheting clutches, never pyrotechnic charges.',
      'slack adjusters set shoe-to-drum clearance only and cannot reverse wheel rotation.',
      '`ASAs` do have a `7/16"` or `9/16"` hex nut (`used by mechanics during shoe replacement`), which is precisely why drivers must know NOT to crank it to hide wear!',
    ],
  },
  {
    chapter: 3, topicId: 'CDL3.2', practiceId: S4, difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'Compare CVSA / FMCSA **maximum legal applied pushrod stroke (`at 90–100 psi`)** between `(A)` a **Standard-Stroke Type-30 clamp chamber** (`round air port bosses`) and `(B)` a **Long-Stroke Type-30 clamp chamber** (`square air port bosses / trapezoid tag`). If you measure **`2.25 inches`** of applied pushrod travel on each, which chamber is Out of Adjustment?',
    answer: 'The **Standard-Stroke Type-30** (`limit = 2.00"`) **FAILS** at `2.25"`, whereas the **Long-Stroke Type-30** (`limit = 2.50"`) **PASSES** at `2.25"`!',
    distractors: [
      'Both chambers FAIL, because no commercial brake chamber may ever exceed `1.50 inches` of applied stroke.',
      'Both chambers PASS, because Type-30 chambers allow up to `3.00 inches` (`30 / 10`).',
      'The Long-Stroke chamber FAILS (`limit = 1.75"`), while the Standard-Stroke chamber PASSES (`limit = 2.50"`).',
    ],
    rationale: 'Exact **CVSA North American Standard S-Cam Adjustment Table** numbers:\n- **Standard-Stroke Type 30**: readjustment limit = **`2.0 inches`** (`2.25" > 2.0"` -> **Out of Adjustment!**).\n- **Long-Stroke Type 30** (`marked by **square air ports** & trapezoid ID tag`): readjustment limit = **`2.5 inches`** (`2.25" <= 2.5"` -> **Legal**)!',
    wrongReasons: [
      '`1.50"` is the limit for tiny Type-9/12 chambers, not heavy Type-30 chambers.',
      '`"30"` denotes `30 sq in` diaphragm area (`NOT 3.0 inches of stroke!`).',
      'Long-Stroke chambers have a *longer* (`2.50"` vs `2.00"`), never shorter, legal travel limit.',
    ],
    verify: () => 2.25 > 2.00 && 2.25 <= 2.50,
  },
  {
    chapter: 3, topicId: 'CDL3.2', practiceId: S4, difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'Under the CVSA **20% Defective Service-Brake Out-of-Service Rule**, a standard **5-axle tractor-semitrailer** has **`10` wheel-end service brakes** (`2 steer + 4 drive + 4 trailer`). If a roadside inspector finds **`2` brakes out of adjustment** (`each exceeding its legal stroke limit by >= 1/4"` — or `1` completely inoperative brake counts as `1`, while `2` minor `out-of-stroke` `< 1/4"` over limit equal `1` defective brake; here **`2` full defective brakes out of `10`**), what percentage of brakes are defective and what happens?',
    answer: '`2 / 10 = 20%` defective brakes — meeting the **`>= 20%` CVSA Out-of-Service threshold**, parking the rig right at the scale until repaired!',
    distractors: [
      '`2 / 10 = 2%` defective brakes — driver receives a verbal reminder and continues.',
      'Out of Service triggers only when **`50%` (`5 of 10`)** of wheel brakes fail.',
      'Trailer brakes never count toward the `10-brake` total.',
    ],
    rationale: 'Under **CVSA Out-of-Service Criteria (`49 CFR 396`)**, whenever **`20%` or more** of a vehicle/combination\'s service brakes are defective (`on a 10-brake 5-axle rig: 10 × 0.20 =` **`2 defective brakes`**!), the entire combination is placed **immediately Out of Service** (`and ANY single defective brake on a **front steering axle** can place the truck Out of Service by itself!`)!',
    wrongReasons: [
      '`2 divided by 10` equals `0.20 = 20%` (`ten times higher than 2%`).',
      '`20%` (`2 of 10`), NOT `50%`, is the binding federal/CVSA Out-of-Service ceiling.',
      'all equipped tractor AND trailer wheel-end service brakes (`2 + 4 + 4 = 10`) count in the 20% denominator.',
    ],
    verify: () => 2 / 10 === 0.20,
  },
  {
    chapter: 3, topicId: 'CDL3.2', practiceId: S4, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'What optimal geometric angle should exist between the **Brake Chamber Pushrod** and the **Slack Adjuster Arm** when the service brakes are **fully applied** (`maximizing mechanical torque leverage`)?',
    answer: 'Roughly **`90 degrees` (`a right angle`)** when brakes are applied (`slightly > 90° released, pulling into ~90° at full application`)!',
    distractors: [
      'A flat **`180-degree` straight line** parallel to the pushrod.',
      'A sharp **`30-degree` acute fold** bottomed against the chamber face.',
      'A full **`360-degree` continuous rotation** on every pedal stroke.',
    ],
    rationale: 'Mechanical lever torque equals `Force × LeverLength × sin(theta)`: `sin(90°) = 1.00` (**100% maximum rotational torque**)! When brakes go **out of adjustment**, the slack adjuster swings well past `90°` (`e.g., to 60° or 45°`), slashing mechanical leverage right when hot expanded drums need force most!',
    wrongReasons: [
      'at `180 degrees` (`sin 180° = 0`), a pushrod produces **zero** rotational torque on the camshaft!',
      'at `30 degrees` (`sin 30° = 0.50`), rotational torque drops in half (`50% loss!`) and the pushrod hits the chamber housing.',
      'slack adjusters pivot through a small arc (`~15–25 degrees`), never spinning 360 degrees.',
    ],
    verify: () => Math.sin(Math.PI / 2) === 1 && Math.abs(Math.sin(Math.PI / 6) - 0.5) < 1e-9,
  },
  {
    chapter: 3, topicId: 'CDL3.2', practiceId: S4, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Looking at the wheel-end brake chambers across a standard Class A tractor, why are the **rear drive-axle chambers (`"piggyback / double-diaphragm cans"`)** visibly **twice as long/large** as the **front steer-axle chambers**?',
    answer: 'Rear/trailer piggyback chambers house **BOTH** a service-brake diaphragm section AND a sealed heavy-coil **Spring Parking/Emergency Brake** housing (`whereas standard front steer axles have service chambers ONLY — no parking springs!`).',
    distractors: [
      'Front steer brakes use `12-volt` electric magnets instead of compressed air.',
      'Rear piggyback cans store spare diesel fuel for winter braking.',
      'Front steer axles carry zero brakes on modern commercial tractors.',
    ],
    rationale: 'Standard **front steering axles** use single-chamber **service-only cans** (`so losing air won\'t slam uncontrolled mechanical springs lock-solid on your steering wheels!`), while **rear drive and trailer tandem axles** carry **two-section piggyback spring-brake chambers** (`service chamber in front + powerful coiled parking/emergency spring sealed in the rear half — NEVER open the clamped spring-brake housing, which can explode with lethal spring force!`).',
    wrongReasons: [
      'highway tractor front steer brakes are full pneumatic S-cam or air-disc chambers (`not electric trailer magnets`).',
      'piggyback cans house high-tension steel coil springs, never diesel fuel.',
      '49 CFR 393.42 mandates functional front-wheel brakes on all commercial trucks/tractors manufactured after July 24, 1980!',
    ],
  },
  {
    chapter: 3, topicId: 'CDL3.2', practiceId: S4, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Why is there a stark **WARNING stamped onto the clamp/housing of the rear Spring-Brake section** of every piggyback brake chamber forbidding drivers or untrained personnel from loosening its retaining band/clamp?',
    answer: 'Inside sits a pre-compressed heavy steel coil spring under **`~1,500 to 2,500+ lb` of tension** — unbolting a non-caged housing shoots metal parts outward with **lethal explosive force**!',
    distractors: [
      'Opening the rear housing vents poisonous Freon refrigerant gas.',
      'Removing the clamp resets the tractor\'s electronic odometer to zero.',
      'Loosening the band merely voids the paint rust-proofing warranty.',
    ],
    rationale: 'Even with `0 psi` of air in the truck, the **mechanical parking spring** inside a sealed piggyback can exerts **over a ton of stored mechanical energy**—opening an uncaged spring-brake chamber has killed mechanics and drivers! Leave spring-chamber disassembly strictly to shops with safety cages.',
    wrongReasons: [
      'spring chambers contain dry air and a coiled steel spring (`zero Freon gas`).',
      'wheel brake cans have zero connection to electronic odometers.',
      'the stamped warning protects against fatal mechanical projectile injury, not paint warranties.',
    ],
  },
  {
    chapter: 3, topicId: 'CDL3.2', practiceId: S4, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Eventually brake linings wear completely down to their replacement thickness (`or new linings are riveted onto shoes`), and even after turning a manual slack adjuster (`or with an ASA`), the **S-Cam itself has rotated `"cammed over"`** past its high lift lobe! What happens if an S-cam **cams over**?',
    answer: 'The S-cam rolls past its peak lift onto the flat/back side so brake shoes **snap BACKWARD away from the drum — losing `100%` of braking on that wheel and potentially jamming locked**!',
    distractors: [
      'Camming over automatically doubles brake-shoe thickness for another `50,000 miles`.',
      'The S-cam smoothly shifts into a second high-speed lobe for highway stops.',
      'Camming over only dims dashboard gauge backlights.',
    ],
    rationale: 'When both **brake drum wear** (`oversize diameter`) and **thin brake-shoe linings** exceed safe limits simultaneously, the S-cam rotates past `90–120 degrees` of cam lift and **rolls right over its nose ("cams over")**—dropping shoe force to **zero** or wedging the rollers immobile!',
    wrongReasons: [
      'worn friction material cannot regenerate; camming over causes sudden complete wheel-end brake failure.',
      'an S-cam has one single S-profile lift curve per shoe roller, no "second gear" lobe.',
      'S-cam mechanical rollover is a severe wheel-end foundation failure unrelated to dash lighting.',
    ],
  },
  {
    chapter: 3, topicId: 'CDL3.2', practiceId: S4, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'On a modern tractor or trailer equipped with **Air Disc Brakes** (`instead of S-Cam Drum Brakes`), what minimum **pad friction lining thickness** and **rotor inspection check** apply (`49 CFR 393.47`)?',
    answer: 'Air disc brake pads must be **at least `1/8 inch` (`0.125"`) thick**, and rotors must have zero cracks extending to the outer edge (`or exposing internal cooling vents`) and zero oil/grease!',
    distractors: [
      'Air disc pads need zero friction material because steel backing plates grip cast iron safely.',
      'Air disc rotors are filled with liquid coolant that requires checking a hub sight glass.',
      'Air disc brakes have no air chambers or pushrods anywhere on the axle.',
    ],
    rationale: 'Under **49 CFR 393.47(d)**, **Air Disc Brake** friction pads have a minimum legal thickness of **`1/8 inch`** (`vs 1/4 inch` on S-cam drum shoes), still powered by a pneumatic **brake chamber + pushrod** actuating an internal caliper lever/screw against a ventilated steel rotor.',
    wrongReasons: [
      'metal-on-metal backing plates gouge rotors, generate sparks, and fail Out-of-Service immediately.',
      'ventilated air-disc rotors use cast-in *air* cooling vanes, never liquid coolant.',
      'air disc brakes STILL use pneumatic service/spring brake chambers (`pushing an internal caliper lever rather than an external S-cam`).',
    ],
  },
  {
    chapter: 3, topicId: 'CDL3.2', practiceId: S4, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'During your `5-mph` rolling service-brake pre-trip check in a flat terminal yard (`holding the steering wheel lightly`), the tractor **pulls noticeably to the RIGHT** every time you apply the foot brake. Which foundation-brake condition on the **LEFT** front steer wheel explains a pull to the **RIGHT**?',
    answer: 'The **LEFT front brake** is **out of adjustment, grease-contaminated, or has a leaking chamber/hose** (`so ONLY the healthy RIGHT front brake grabs, pulling the nose RIGHT`)!',
    distractors: [
      'The **LEFT front brake** is grabbing twice as hard as the right front brake.',
      'Both front brakes are perfectly balanced and equal.',
      'The trailer rear marker bulb on the right corner is burned out.',
    ],
    rationale: 'Brake-pull diagnostic logic: when you step on the brake and the truck pulls **RIGHT**, either `(A)` the **LEFT** front brake is **weak / out of stroke / oil-soaked / leaking** (`doing too little work`), OR `(B)` the **RIGHT** front brake is **grabbing / dragging / broken return spring**! Either way, **do NOT drive onto the highway** until uneven front braking is repaired (`uneven steer braking spins a truck on wet roads!`).',
    wrongReasons: [
      'if the LEFT brake grabbed twice as hard, the truck would pull sharply **LEFT**, not right!',
      'balanced equal front brakes stop straight ahead with zero steering-wheel pull.',
      'lighting circuits have zero mechanical effect on brake pull.',
    ],
  },
  {
    chapter: 3, topicId: 'CDL3.2', practiceId: S4, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Inspecting the **clevis pin** that connects a brake chamber pushrod fork (`clevis`) to the slack adjuster arm, what tiny retaining part MUST be present (`and unbroken`) so the pin cannot vibrate out on the highway?',
    answer: 'A secure **cotter pin** (`or retaining clip/ring`) locked through the clevis pin!',
    distractors: [
      'A strip of black electrical tape wrapped once around the grease zerk.',
      'A rubber band looped over the S-cam dust shield.',
      'Nothing — gravity holds horizontal clevis pins in place at `65 mph`.',
    ],
    rationale: 'Without a **cotter pin (`or lock pin`)** securing the **clevis pin**, highway vibration slides the clevis pin right out of the slack adjuster—instantly **disconnecting the brake chamber from the wheel brake (`0% braking on that wheel`)** (`a mandatory pre-trip walkaround check item!`).',
    wrongReasons: [
      'adhesive tape melts and peels off in rain/heat within miles.',
      'rubber bands rot from ozone/grease and cannot retain steel pins.',
      'horizontal clevis pins walk right out under road vibration without a positive mechanical cotter key.',
    ],
  },

  // ================= CDL3.3: Dual Air Circuits, Spring Brakes & 0.5s Brake Lag (15 items) =================
  {
    chapter: 3, topicId: 'CDL3.3', practiceId: S4, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Why is a modern commercial air-brake system called a **"Dual Air Brake System"**, and how are both circuits operated during normal driving?',
    answer: 'It uses **two completely separate air-storage/line circuits** (`Primary` = rear drive axles; `Secondary` = front steer axle + backup) operated simultaneously by a **single dual-section foot pedal**!',
    distractors: [
      'It requires **two separate brake pedals** side-by-side on the cab floor (`left pedal for front, right pedal for rear`).',
      'It mixes `50%` compressed air with `50%` DOT-3 hydraulic brake fluid inside one shared pipe.',
      'It uses two separate engine air compressors—one on the roof and one on the trailer tandem.',
    ],
    rationale: 'A **Dual Air Brake System** provides redundant fail-safe protection: **one compressor** feeds a **Supply (`Wet`) Tank**, which splits (`through One-Way Check Valves`) into an independent **Primary Circuit** (`rear axles`) and **Secondary Circuit** (`front steer axles`), controlled together by **one dual-circuit foot valve**!',
    wrongReasons: [
      'commercial trucks have ONE service brake foot pedal containing two stacked internal pneumatic valves.',
      'full air-brake systems are 100% pneumatic (`air-over-hydraulic is a rare specialized medium-duty hybrid, not Dual Air`).',
      'a single engine-mounted air compressor charges both Primary and Secondary tanks.',
    ],
  },
  {
    chapter: 3, topicId: 'CDL3.3', practiceId: S4, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'What vital safety role do the **One-Way Check Valves** installed at the inlets of the **Primary** and **Secondary** air tanks perform if the **Supply (`Wet`) Tank drain breaks off** (`or the compressor discharge pipe bursts`) at `60 mph`?',
    answer: 'They allow air to flow **INTO** the Primary and Secondary tanks ONLY — **blocking stored air from leaking BACKWARD** out through the ruptured wet tank/compressor line!',
    distractors: [
      'They vent both Primary and Secondary tanks instantly to `0 psi` so all wheels lock at `60 mph`.',
      'They pump diesel fuel into the brake chambers as emergency hydraulic fluid.',
      'They silence the `60-psi` cab low-air buzzer so the driver is not startled.',
    ],
    rationale: '**One-Way Check Valves** act like one-way doors between the Supply (`Wet`) Tank and the Primary/Secondary reservoirs: if a rock shears off the wet-tank drain valve (`or the compressor discharge line blows`), the check valves **slam shut**, preserving `100–125 psi` inside BOTH Primary and Secondary tanks so you have several full brake applications to pull safely off the highway!',
    wrongReasons: [
      'dumping all stored air at 60 mph would cause uncontrolled lockup—the exact catastrophe check valves prevent!',
      'fuel never enters pneumatic brake circuits.',
      'check valves preserve tank pressure; they never disable safety warning alarms.',
    ],
  },
  {
    chapter: 3, topicId: 'CDL3.3', practiceId: S4, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Explain the exact inverse relationship between **compressed air** and **mechanical coil springs** inside a commercial **Spring Parking/Emergency Brake** chamber!',
    answer: 'Powerful **mechanical springs APPLY (`clamp`) the brakes**, while **compressed air (`>= ~60 psi`) HOLDS the springs BACK (`released`)**! Pulling the yellow knob (`or losing air in a leak`) exhausts air and lets the springs clamp ON!',
    distractors: [
      'Compressed air (`125 psi`) pushes the parking brakes ON, so if air leaks out overnight, a parked truck rolls away.',
      'Electric `12-volt` solenoids hold parking springs off, draining the battery if parked over `8 hours`.',
      'Spring brakes apply ONLY when the brake pedal is held to the floor.',
    ],
    rationale: 'Never reverse this foundational CDL principle: **Air holds Spring Brakes OFF; Springs push Spring Brakes ON!** That fail-safe design guarantees two things: `(1)` a parked truck stays locked mechanically for months with **zero air pressure**, and `(2)` if a catastrophic leak drains air below **`20–45 psi`** on the road, **springs automatically apply emergency braking**!',
    wrongReasons: [
      'old pre-spring air brakes rolled away when air leaked—modern spring brakes solved that by using *springs* (`not air`) to hold parked rigs!',
      'compressed air (`not 12V battery current`) holds spring parking brakes retracted while driving.',
      'pulling the yellow diamond dash knob (`exhausting spring-chamber air`)—not holding the foot pedal—sets parking brakes.',
    ],
  },
  {
    chapter: 3, topicId: 'CDL3.3', practiceId: S4, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Compare **Air-Brake Lag (`~0.5 seconds`)** across highway speeds (`recall 1 mph = 1.4667 ft/sec`): how many **extra unbraked feet** does `0.5 seconds` of pneumatic air-brake lag add to stopping distance at **(A) `35 mph`**, **(B) `55 mph`**, and **(C) `65 mph`** (`compared to instant hydraulic fluid`)?',
    answer: 'At `35 mph`: **`~26 feet`** (`25.7 ft`); at `55 mph`: **`~40 feet`** (`40.3 ft`); at `65 mph`: **`~48 feet`** (`47.7 ft` — almost a full semitrailer length just waiting for air to flow through lines!)!',
    distractors: [
      'Less than **`3 feet`** at all three speeds because compressed air moves at the speed of light.',
      'Exactly **`100 feet`** at all three speeds regardless of velocity.',
      'Zero feet whenever the governor sits at `125 psi` cut-out.',
    ],
    rationale: 'Compute `Lag Distance = (mph × 5280 / 3600) × 0.50 sec`:\n- `35 mph`: `51.33 ft/s × 0.5 =` **`25.7 ft (~26 ft)`**\n- `55 mph`: `80.67 ft/s × 0.5 =` **`40.3 ft (~40 ft)`**\n- `65 mph`: `95.33 ft/s × 0.5 =` **`47.7 ft (~48 ft)`**\nAir takes **`~1/2 second`** after pressing the treadle valve to travel through tubing/relay valves and fill `30-sq-in` wheel chambers!',
    wrongReasons: [
      'pneumatic mass flow filling large chamber volumes takes ~0.5 seconds (`26–48 ft`), never speed-of-light zero delay.',
      'lag distance scales linearly with vehicle speed (`v * 0.5s`), never staying constant at 100 ft.',
      'even at full 125-psi tank pressure, air sits at the foot/relay valves until you step on the pedal—the 0.5s fill delay ALWAYS occurs!',
    ],
    verify: () => Math.round(mphToFps(35) * 0.5) === 26 && Math.round(mphToFps(55) * 0.5) === 40 && Math.round(mphToFps(65) * 0.5) === 48,
  },
  {
    chapter: 3, topicId: 'CDL3.3', practiceId: S4, difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'Calculate the total **pre-braking travel distance (`Perception [1.75s] + Reaction [0.75s] + Air-Brake Lag [0.50s] = 3.00 total seconds`)** that an air-braked tractor-trailer covers at **`60 mph` (`88.0 ft/sec`)** BEFORE the brake shoes even begin slowing the drums!',
    answer: '**`264 feet`** (`3.00 seconds × 88.0 ft/sec = 264 feet` — nearly **90 yards** of football field covered at full `60 mph` before deceleration starts!)!',
    distractors: [
      '**`44 feet`**, counting only the `0.50-second` air-brake lag while ignoring human perception and reaction.',
      '**`220 feet`**, omitting the `0.50-second` (`44-foot`) air-brake lag as if driving a hydraulic car.',
      '**`154 feet`**, counting only the `1.75-second` perception phase.',
    ],
    rationale: 'Sum all three pre-friction delays: `1.75s (Perception) + 0.75s (Reaction) + 0.50s (Air Lag) = 3.00 seconds`! At `60 mph` (`60 × 1.4667 = 88.0 ft/sec`), `3.00 s × 88.0 ft/s =` **`264.0 feet`** (`154 ft` perception + `66 ft` reaction + `44 ft` air lag) BEFORE a single pound of braking friction slows the truck (`plus ~257 ft of braking = **~521 feet total**!`)!',
    wrongReasons: [
      '`44 feet` is ONLY the `0.5s` pneumatic lag (`omitting 220 feet of perception + foot reaction`).',
      '`220 feet` (`2.5s * 88`) applies to hydraulic brakes and forgets the `44-foot` `0.5s` air-brake lag!',
      '`154 feet` omits both `66 ft` of reaction and `44 ft` of air-brake lag.',
    ],
    verify: () => Math.round((1.75 + 0.75 + 0.50) * mphToFps(60)) === 264,
  },
  {
    chapter: 3, topicId: 'CDL3.3', practiceId: S4, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Why must a driver **NEVER step hard on the service foot brake AT THE SAME TIME that the spring parking brakes are applied** (`on any vehicle lacking an automatic anti-compounding valve`)?',
    answer: '**"Brake Compounding"** adds **`3,000 lb` of service air force ON TOP OF `2,000+ lb` of mechanical spring force** simultaneously, bending pushrods, snapping slack adjusters, or **shattering brake drums**!',
    distractors: [
      'Pressing both controls cancels both forces to zero so the truck rolls away.',
      'Applying both controls pumps air backward through the windshield defroster.',
      'Compounding drains engine coolant out of the water pump.',
    ],
    rationale: 'Foundation S-cam hardware (`pushrods, slack adjusters, camshafts, shoes, and cast-iron drums`) is sized for *either* full service air pressure *or* spring parking force—**NOT the sum of both combined ("Compounding")**! Without an anti-compounding valve, applying both together overstresses and breaks wheel-end brake parts.',
    wrongReasons: [
      'both forces push in the *same* outward direction (`additive overload`), never canceling each other!',
      'pneumatic brake valves have zero connection to HVAC cab defrosters.',
      'wheel-end brake compounding is a mechanical overload hazard unrelated to engine coolant.',
    ],
  },
  {
    chapter: 3, topicId: 'CDL3.3', practiceId: S4, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'If one half of a **Dual Air Brake System** (`say the Primary rear circuit`) ruptures a hose on the highway, what happens in the cab and how is your vehicle\'s stopping performance affected?',
    answer: 'The **low-air warning light & buzzer activate (`<= 60 psi` on Primary)**; the intact **Secondary circuit still operates its brakes**, YET **stopping distance will be MUCH LONGER** — slow down and **pull safely off the road immediately**!',
    distractors: [
      'Stopping distance stays `100%` unchanged, so you may finish your remaining `400-mile` delivery shift.',
      'Both circuits instantly drop to `0 psi` because Primary and Secondary share one undivided tank.',
      'The steering wheel locks automatically at `55 psi`.',
    ],
    rationale: 'Dual Air redundancy saves your life by preserving **one half** of your braking system (`via One-Way Check Valves`), YET **half your axles now have ZERO service brakes** (`cutting braking torque roughly in half -> roughly **doubling** braking distance and creating skid imbalance!`). Pull safely off the road **as soon as the low-air alarm sounds**—never keep driving until the remaining tank leaks or hits `20–45 psi`!',
    wrongReasons: [
      'driving down the highway with half your service brakes dead is an imminent life-threatening violation.',
      'One-Way Check Valves isolate the intact Secondary tank from the ruptured Primary circuit.',
      'steering linkage remains purely mechanical/hydraulic and never locks from low brake air.',
    ],
  },
  {
    chapter: 3, topicId: 'CDL3.3', practiceId: S4, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'On some older buses and straight trucks, a separate dash lever called a **Modulating Control Valve** connects to the **spring brakes**. How does a Modulating Control Valve work?',
    answer: 'It lets the driver **gradually apply (`meter`) the spring brakes** (`more lever movement = more spring braking; releasing lets them off`), allowing controlled stopping if normal service brakes fail!',
    distractors: [
      'It adjusts engine idle RPM between `600` and `1,200 RPM` during winter warm-up.',
      'It proportions `80%` of air to the horn and `20%` to the air-ride driver seat.',
      'It locks all wheels permanently on the slightest touch with no way to release.',
    ],
    rationale: 'Unlike a standard yellow diamond push-pull parking valve (`which dumps ALL air at once -> 100% spring application`), a spring-loaded **Modulating Control Valve** vents air **gradually** in proportion to lever pull, giving the driver **progressive emergency control** of the spring brakes (`returning to release when let go`).',
    wrongReasons: [
      'hand throttles/cruise switches control idle RPM, never brake modulating valves.',
      'modulating control valves meter emergency spring-brake chamber air, not cab accessories.',
      'gradual proportional control (`ability to ease off if wheels start skidding`) is the exact purpose of a modulating valve!',
    ],
  },
  {
    chapter: 3, topicId: 'CDL3.3', practiceId: S4, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Suppose a ruptured air compressor leaves `0 psi` in a tractor-trailer stalled across an active lane, locking all **spring brakes** solid. A tow operator threads mechanical **"caging bolts" (`release stud + nut`)** into each piggyback spring chamber to wind the heavy springs back so the rig can be towed. What happens to braking on any wheel whose spring brake is mechanically **caged**?',
    answer: 'That wheel now has **ZERO parking brake AND ZERO emergency spring brake** (`and zero braking at all if air is gone`)! Caging is **ONLY for towing/shop repair** — **NEVER drive a highway load with caged spring brakes!**',
    distractors: [
      'Caging bolts double emergency stopping power on steep downgrades.',
      'Drivers may legally cage up to four trailer spring brakes for an entire week if a compressor is weak.',
      'Caging bolts automatically unthread and reset themselves at `45 mph`.',
    ],
    rationale: 'Inserting and cranking a **T-handle caging bolt** mechanically compresses and locks the coil spring out of action: while caged, **neither the yellow parking knob NOR a `0-psi` air loss can apply that wheel\'s spring brake**! Driving on public roads with caged spring brakes (`outside an immediate tow/shop move`) is a severe **Out-of-Service violation**.',
    wrongReasons: [
      'caging *disables* spring brakes completely rather than strengthening them.',
      'operating commercially on highways with mechanically caged brakes violates 49 CFR 393.43/393.48.',
      'threaded steel caging nuts stay mechanically locked until manually unthreaded after air pressure is restored (`100+ psi`).',
    ],
  },
  {
    chapter: 3, topicId: 'CDL3.3', practiceId: S4, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Why does the stopping power of **Spring Brakes** (`when they pop on automatically at 20–45 psi`) **NOT equal** the stopping power of full normal **Service Brakes**?',
    answer: 'Spring brakes are mounted ONLY on **rear/tandem axles (`NOT front steer axles!`)** and exert less clamping force than `100-psi` full-axle service air — so **spring-only stopping distances are MUCH LONGER** (`and unmodulated rear spring lockup can skid on wet pavement`)!',
    distractors: [
      'Spring brakes actually stop an `80,000-lb` truck in half the distance of normal service brakes.',
      'Spring brakes apply exclusively to the front steer wheels and leave all trailer wheels rolling.',
      'Spring brakes operate only below `5 mph` and disconnect automatically at highway speed.',
    ],
    rationale: 'Never wait for `20–45 psi` spring pop-out to stop your truck! Normal service braking uses **ALL axles** (`including powerful front steer brakes!`) modulated by ABS; emergency spring pop-out acts **only on spring-equipped rear/trailer axles**, has **zero ABS modulation** (`springs are purely mechanical!`), and requires **far longer distance to stop**!',
    wrongReasons: [
      'missing front-axle braking + lower mechanical clamp force makes spring-only stops dramatically *longer*, never shorter.',
      'standard front steer axles do NOT carry spring-brake cans (`to preserve steering!`).',
      'if air drops to `20–45 psi` at `65 mph`, the spring brakes WILL slam on right at `65 mph` (`which is why you pull over at the 60-psi alarm BEFORE hitting 20–45 psi!`).',
    ],
  },
  {
    chapter: 3, topicId: 'CDL3.3', practiceId: S4, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Near the rear axle of a long-wheelbase tractor or trailer sits a pneumatic **Relay Valve** (`connected directly to a big air tank and triggered by a small signal line from the foot valve`). Why do air systems use **Relay Valves** instead of running all air volume back and forth through the cab foot pedal?',
    answer: 'Relay valves act like fast local air switches right next to rear axles — **drastically shortening `air-brake lag` (`both applying AND releasing rear brakes quickly`)** so rear wheels brake in sync with front wheels!',
    distractors: [
      'Relay valves heat compressed air to `200 degrees F` before it enters rubber chambers.',
      'Relay valves convert `12-volt` turn-signal flashes into parking-brake pressure.',
      'Relay valves block rear brakes from working below `40 mph`.',
    ],
    rationale: 'Without a **Relay Valve**, `100+ cubic inches` of air for four rear chambers would have to squeeze `50 feet` down narrow tubing from the cab pedal (`taking >1.5 seconds` and causing front brakes to lock long before trailer brakes even touch!). Instead, a tiny fast **pilot air signal** trips the rear **Relay Valve**, dumping high-volume tank air `2 feet` directly into rear chambers (`and exhausting right at the rear axle on release`)!',
    wrongReasons: [
      'relay valves are purely mechanical air-piloted valves with zero heating function.',
      'relay valves are pneumatically piloted by service air (`Blue line`), not turn signals.',
      'relay valves deliver proportional service air at all speeds from `0 mph` upward.',
    ],
  },
  {
    chapter: 3, topicId: 'CDL3.3', practiceId: S4, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'On a modern tractor-trailer cab dashboard, identify the **shape and color** of the two standard push-pull parking/supply control knobs so a driver can distinguish them **even by touch in the dark**:',
    answer: '**System Parking Brake** = **Yellow four-sided Diamond** (`push IN to release, pull OUT to park`); **Trailer Air Supply** = **Red eight-sided Octagon** (`push IN to supply trailer, pull OUT to set trailer emergency brakes`)!',
    distractors: [
      'System Parking = **Blue Round Circle**; Trailer Air Supply = **Green Triangle**.',
      'Both knobs are identical **Black Squares** side-by-side.',
      'System Parking = **Red Octagon**; Trailer Air Supply = **Yellow Diamond**.',
    ],
    rationale: 'Federal **FMVSS 121** standardizes tactile color + shape across ALL commercial cabs:\n- **Yellow Diamond (`4 sides`)** = **Parking Brake** (`controls tractor + trailer parking brakes together when coupled`).\n- **Red Octagon (`8 sides`, shaped like a STOP sign!)** = **Trailer Air Supply** (`controls the Tractor Protection Valve & trailer emergency line`)!',
    wrongReasons: [
      'blue/green round/triangle knobs are non-standard (`sometimes rare Euro/bus Aux park is blue, never main FMVSS 121 tractor controls`).',
      'FMVSS 121 specifically mandates distinct tactile shapes (`diamond vs octagon`) so drivers never grab the wrong valve blind.',
      'reversing Yellow Diamond and Red Octagon swaps tractor system parking with trailer supply!',
    ],
  },
  {
    chapter: 3, topicId: 'CDL3.3', practiceId: S4, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'In a **Single-Unit Straight Truck** (`Class B dump or box truck — no trailer`), only **ONE** yellow diamond parking knob sits on the dash. If you pull that yellow knob **OUT**, what happens pneumatically?',
    answer: 'Air is exhausted from the rear **spring-brake chambers**, allowing the heavy coil springs to **apply the parking brakes**!',
    distractors: [
      '`125 psi` of high-pressure air rushes INTO the spring chambers to push the shoes outward.',
      'Only the front steer-axle brakes lock while rear drive wheels spin freely.',
      'The air compressor governor shuts off permanently until the battery is disconnected.',
    ],
    rationale: 'Pulling the **yellow diamond Parking Brake knob OUT** closes tank air supply and **vents (`exhausts` — audible *"psssh!"*)** the air holding the rear spring-brake diaphragms compressed, so mechanical spring tension clamps the rear foundation brakes tight (`pushing the yellow knob **IN** sends air back in to compress the springs and release the brakes`).',
    wrongReasons: [
      'sending air *into* spring cans *releases* (`compresses`) the springs—the exact opposite of parking!',
      'standard steer axles have no spring cans; parking springs act on rear axles.',
      'pulling the parking knob never disables the compressor governor.',
    ],
  },
  {
    chapter: 3, topicId: 'CDL3.3', practiceId: S4, difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'Two commercial box trucks (`identical weight, tires, and dry asphalt`) travel side-by-side at **`50 mph` (`73.33 ft/sec`)**: Truck H has **hydraulic brakes (`0.0s` pneumatic lag)** and Truck A has **air brakes (`0.50s` pneumatic lag)**. Both drivers spot a fallen beam at the exact same instant (`1.75s` perception, `0.75s` reaction, identical `179-ft` braking deceleration). How many **feet farther** does air-braked Truck A travel before stopping?',
    answer: 'Approximately **`37 feet` farther** (`73.33 ft/sec × 0.50 sec = 36.67 ft` — more than two passenger car lengths added purely by `0.5s` air-brake lag)!',
    distractors: [
      '`0 feet` farther, because compressed air exerts higher force than hydraulic fluid.',
      '`183 feet` farther (`multiplying 73.33 × 2.50 seconds`).',
      '`73 feet` farther (`assuming a 1.00-second air lag`).',
    ],
    rationale: 'Because perception (`1.75s = 128.3 ft`), reaction (`0.75s = 55.0 ft`), and effective friction braking (`179 ft`) are identical, the **exact stopping-distance difference** equals Truck A\'s **`0.50-second` Air-Brake Lag**: `50 mph × (5280 / 3600) × 0.50 s = 73.333 × 0.50 =` **`36.67 feet (~37 feet)`**!',
    wrongReasons: [
      'once chambers fill, deceleration matches—yet during that `0.5s` fill delay, Truck A covers `36.7 feet` at full `50 mph`!',
      '`183 feet` (`2.5s`) is Perception + Reaction (`which BOTH human drivers experience equally`).',
      '`73 feet` uses double the standard `0.5-second` CDL air-brake lag.',
    ],
    verify: () => Math.round(mphToFps(50) * 0.5) === 37,
  },
  {
    chapter: 3, topicId: 'CDL3.3', practiceId: S4, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Which two dashboard indicators (`49 CFR 393.51`) are federally required to warn the driver of **low air pressure** in a modern Dual Air Brake System (`and does a purely mechanical "wigwag" arm alone satisfy modern rules, or is an electronic light + buzzer standard`)?',
    answer: 'A **visible warning light** (`plus gauge`) AND an **audible buzzer/alarm** (`or mechanical wigwag that drops into view on older buses/trucks`) that MUST activate **before pressure drops below `60 psi`** in **EITHER** Primary or Secondary tank!',
    distractors: [
      'A vibrating steering wheel motor that triggers only below `20 psi`.',
      'An exterior amber strobe on the rear mudflap visible only to following cars.',
      'A warning signal that waits until BOTH tanks drop below `30 psi` simultaneously.',
    ],
    rationale: 'Under **49 CFR 393.51 / FMVSS 121**, air-braked trucks must provide both **visual** (`red warning lamp` or mechanical wigwag arm dropping into the driver\'s field of view) and **audible** (`buzzer` on non-wigwag rigs) warnings whenever pressure in **EITHER** the Primary OR Secondary service reservoir falls below **`60 psi`** (`or 1/2 governor cut-out`)!',
    wrongReasons: [
      'waiting until `20 psi` gives zero warning before spring brakes lock solid!',
      'low-air warnings must alert the *driver inside the cab* immediately.',
      'if *either* single circuit (`Primary OR Secondary`) drops below `60 psi`, the alarm MUST trigger immediately!',
    ],
  },

  // ================= CDL3.4: Seven-Step / "L-A-B" Air Brake Inspection (15 items) =================
  {
    chapter: 3, topicId: 'CDL3.4', practiceId: S4, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'During the CDL **In-Cab Air Brake Check (`L-A-B`)**, after chocking the wheels, building full pressure (`120–125 psi`), and shutting **OFF** the engine, why MUST you immediately turn the **ignition key back to the `"ON"` (`run`, engine NOT cranking) position** AND **push IN (`release`) the yellow/red parking knobs**?',
    answer: '**Key `ON`** powers the electrical gauges and **`60-psi` low-air warning light/buzzer**; **pushing knobs `IN`** pressurizes the brake system (`and releases spring brakes`) so you can actually test **applied leakage**!',
    distractors: [
      'Leaving the key in `OFF` saves battery power, and keeping knobs `OUT` tests leakage faster.',
      'Key `ON` keeps the engine-driven air compressor pumping while the diesel engine is stopped.',
      'Pushing knobs `IN` locks the wheels so wheel chocks are unnecessary.',
    ],
    rationale: 'Two of the most common **automatic failures** on the state CDL skills test:\n1. If you leave the key `OFF`, the electric **`60-psi` low-air light and buzzer have ZERO electricity** (`never turning on when you fan down!`).\n2. If you leave the yellow/red knobs `OUT` (`parked`), **no air is sent to the trailer supply or parking circuits**, invalidating your leakage test (`and remember: pushing knobs IN releases parking brakes—which is why **WHEEL CHOCKS** must already be set first!`)!',
    wrongReasons: [
      'with key OFF the buzzer stays silent (`automatic CDL test fail!`), and with knobs OUT supply air is blocked.',
      'the air compressor is mechanically driven by the engine and never pumps with the engine stopped.',
      'pushing knobs IN *releases* all brakes (`rig rolls away instantly without wheel chocks!`).',
    ],
  },
  {
    chapter: 3, topicId: 'CDL3.4', practiceId: S4, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Compare the maximum permissible **Applied Air-Leakage Rate** (`engine off, parking brakes released, **full service foot-brake held steady for 1 full minute** after initial drop settles`) between **(A) a Single Vehicle (`Class B straight truck`)** and **(B) a Two-Vehicle Combination (`Class A tractor-semitrailer`)**!',
    answer: 'Single Vehicle: **`<= 3 psi` in one minute**; Combination Vehicle: **`<= 4 psi` in one minute** (`<= 6 psi/min` for triples)!',
    distractors: [
      'Single Vehicle: **`<= 2 psi` in one minute**; Combination Vehicle: **`<= 3 psi` in one minute** (`those are STATIC unapplied limits!`).',
      'Single Vehicle: **`<= 5 psi` in one minute**; Combination Vehicle: **`<= 8 psi` in one minute**.',
      'Single Vehicle: **`<= 10 psi` in one minute**; Combination Vehicle: **`<= 15 psi` in one minute**.',
    ],
    rationale: 'Keep the two CDL leakage pairs razor-sharp:\n- **Static (`Unapplied` — foot OFF brake, knobs IN)**: **`<= 2 psi/min` Single** | **`<= 3 psi/min` Combination**.\n- **Applied (`Foot HOLDING full brake for 1 full minute` after initial chamber-fill drop)**: **`<= 3 psi/min` Single** | **`<= 4 psi/min` Combination** (`<= 6 psi/min` 3+ unit triples)!',
    wrongReasons: [
      '`2 psi/min` (single) and `3 psi/min` (combo) are the **Static (`unapplied`)** air-loss limits, whereas **Applied** foot-brake limits are **`3` and `4 psi/min`**!',
      '`5` and `8 psi/min` exceed federal maximums and fail both CDL testing and roadside inspection.',
      '`10–15 psi/min` represents a massive pneumatic leak.',
    ],
    verify: () => 3 - 2 === 1 && 4 - 3 === 1,
  },
  {
    chapter: 3, topicId: 'CDL3.4', practiceId: S4, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'During a `1-minute` **Applied Air-Leakage Test** on a **Class A tractor-semitrailer** (`wheels chocked, engine off, key ON, yellow & red knobs pushed IN`), tank pressure reads `122 psi` -> drops initially to **`106 psi`** when you press and hold the service brake pedal (`filling all 10 chambers`). After holding steady foot pressure for **exactly `60 seconds`**, Primary reads **`101 psi`** and Secondary reads **`104 psi`**. Does the combination PASS or FAIL?',
    answer: '**FAIL!** Primary lost `106 - 101 = 5 psi` in `1 minute`, which **exceeds the `4 psi/minute` Combination applied limit** (`even though Secondary lost only 2 psi`)!',
    distractors: [
      '**PASS**, because you average the two tanks (`[5 + 2] / 2 = 3.5 psi <= 4 psi/min`).',
      '**FAIL**, because the initial `122 -> 106 psi` (`16-psi`) drop when pressing the pedal already exceeded `4 psi`.',
      '**PASS**, because `101 psi` is still well above the `60-psi` low-air alarm.',
    ],
    rationale: 'Two crucial measurement rules tested here:\n1. **Do NOT count the initial pressure drop** (`122 -> 106 psi`) that occurs while air fills the empty brake hoses and chambers—start your `60-second` timer **AFTER** the needles stabilize (`at 106 psi`)!\n2. **NEITHER circuit may exceed `4 psi/min`** (`never average tanks!`): Primary dropped `106 - 101 = 5 psi > 4 psi/min` -> **FAIL / Out of Service**!',
    wrongReasons: [
      'averaging Primary and Secondary masks a failing leak in the Primary rear-brake circuit.',
      'the initial `16-psi` drop simply fills the 10 brake chambers + hoses; the `4 psi/min` clock starts *after* stabilization!',
      'remaining above 60 psi after 1 minute does not excuse a `5 psi/min` continuous system leak.',
    ],
    verify: () => (106 - 101) === 5 && 5 > 4 && (106 - 104) <= 4,
  },
  {
    chapter: 3, topicId: 'CDL3.4', practiceId: S4, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Now evaluate a **Class B single-unit dump truck** (`no trailer`): after chocking wheels, shutting off the engine (`key ON`), pushing the yellow parking knob IN, and pressing/holding the brake pedal until gauges settle at **`110 psi`**, `60 seconds` later Primary reads **`107 psi`** and Secondary reads **`108 psi`**. Does this Single Vehicle PASS or FAIL?',
    answer: '**PASS!** Maximum loss on either gauge is `110 - 107 = 3 psi` in `1 minute`, which **meets the `<= 3 psi/minute` Single-Vehicle applied leakage limit**!',
    distractors: [
      '**FAIL**, because a single vehicle is capped at `2 psi/minute` during an applied foot-brake test.',
      '**FAIL**, because adding both tanks (`3 + 2 = 5 psi`) exceeds `3 psi/minute`.',
      '**PASS**, because single vehicles are allowed up to `6 psi/minute`.',
    ],
    rationale: 'For a **Single Vehicle**, maximum permissible **applied** leakage (`foot holding brake 1 full minute`) is **`3 psi/minute`** (`2 psi/min` is static *unapplied*): Primary lost `110 - 107 = 3 psi` (`<= 3`) and Secondary lost `110 - 108 = 2 psi` (`<= 3`) -> **PASS**!',
    wrongReasons: [
      '`2 psi/min` is the single-vehicle *static unapplied* limit, whereas `3 psi/min` applies with the foot brake held.',
      'each independent reservoir is evaluated against the `3 psi/min` threshold rather than summed.',
      '`6 psi/min` applies only to 3-unit triple combinations, never single trucks.',
    ],
    verify: () => (110 - 107) <= 3 && (110 - 108) <= 3,
  },
  {
    chapter: 3, topicId: 'CDL3.4', practiceId: S4, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'In Step 2 of the **"L-A-B" (`Alarm`)** check (`with key ON and engine off`), you repeatedly press and release (`fan`) the foot brake to bleed down tank pressure. At what statutory pressure threshold MUST both the **low-air warning light AND buzzer** activate?',
    answer: '**Before** air pressure drops below **`60 psi`** (`typically activating between 55–75 psi; FMVSS 121 requires >= 60 psi`, or at least `1/2` compressor governor cut-out pressure)!',
    distractors: [
      'Only after pressure drops below **`30 psi`** simultaneous with spring-valve pop-out.',
      'At **`100 psi`** the instant the governor reaches cut-in.',
      'Below **`15 psi`** once all brake chambers are empty.',
    ],
    rationale: 'Memorize **`60 psi`** cold: during the CDL Low-Air Warning check, both visual and audible alarms **MUST come on BEFORE pressure drops below `60 psi`** (`giving a highway driver margin between 60 psi warning and 20–45 psi spring lockup to pull safely onto the shoulder!`).',
    wrongReasons: [
      'if the alarm waited until `30 psi`, spring brakes (`20–45 psi`) could slam locked BEFORE any warning sounded!',
      '`100 psi` is normal governor cut-in during everyday highway driving (`not low-air emergency`).',
      '`15 psi` is far below spring-brake lockup and completely unsafe.',
    ],
    verify: () => 60 > 45 && 60 < 100,
  },
  {
    chapter: 3, topicId: 'CDL3.4', practiceId: S4, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'In Step 3 of the **"L-A-B" (`Buttons`)** check, you continue fanning the brake pedal below `60 psi`. Within what **exact pressure window** MUST the **Tractor Protection / Trailer Air Supply (`red`)** and **Parking Brake (`yellow`)** dash valves **pop out automatically**?',
    answer: 'Between **`20 psi` and `45 psi`** (`typically popping out sequentially inside the 20–45 psi band`)!',
    distractors: [
      'Between **`60 psi` and `85 psi`** right alongside the low-air buzzer.',
      'Between **`0 psi` and `10 psi`** once tanks reach atmospheric pressure.',
      'Between **`90 psi` and `100 psi`** at governor cut-in.',
    ],
    rationale: 'Both the **Tractor Protection (`red octagon`)** valve and **Spring Parking (`yellow diamond`)** control valve MUST snap out automatically (`without touching them!`) when air pressure falls into the **`20 psi to 45 psi`** range (`49 CFR 393.43`), sealing the tractor protection valve and engaging emergency spring brakes!',
    wrongReasons: [
      'popping spring brakes at `60–85 psi` would slam rear axles locked right when the `60-psi` warning first gives you time to pull over!',
      'below `20 psi`, insufficient air/valve differential remains and violates the `20-psi` federal floor.',
      '`90–100 psi` is normal operating air pressure.',
    ],
    verify: () => 20 < 45 && 45 < 60,
  },
  {
    chapter: 3, topicId: 'CDL3.4', practiceId: S4, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'During the **Rate of Air Pressure Build-Up Test** (`engine running at fast manufacturer RPM ~1,200–1,500 RPM`), how quickly must the air compressor raise Dual Air system tank pressure from **`85 psi` to `100 psi`**?',
    answer: 'Within **`45 seconds` or less** (`note: some older larger-tank buses take up to 2 minutes, yet standard dual-air trucks/tractors must build `85 -> 100 psi` in **`<= 45 seconds`** — if slower, compressor/filters/lines need repair`)!',
    distractors: [
      'Up to **`5 full minutes`** is normal on diesel engines.',
      'Within **`2 seconds`** at `600 RPM` low idle.',
      'Only **`1 psi` per minute** until engine oil warms up.',
    ],
    rationale: 'CDL 7-Step Air Brake Check standard: on Dual Air systems, pressure MUST build from **`85 to 100 psi` within `45 seconds`** (`and from ~50 to 90 psi within <= 3 minutes` at idle/operating check)! Slow build-up (`> 45s`) warns of a **clogged compressor air-intake filter, slipping compressor belt, worn compressor rings, or carbon-choked discharge line**—meaning your tanks may not recover in heavy stop-and-go braking!',
    wrongReasons: [
      'taking 5 minutes for a 15-psi rise leaves the truck unable to replenish air after routine stops.',
      '2 seconds for 15 psi across three large reservoirs exceeds highway compressor displacement.',
      '1 psi/min would take 15 minutes just to go from 85 to 100 psi!',
    ],
    verify: () => (100 - 85) === 15 && 45 < 60,
  },
  {
    chapter: 3, topicId: 'CDL3.4', practiceId: S4, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'On a Class A tractor-semitrailer (`after rebuilding full air to 125 psi cut-out and removing wheel chocks`), how do you separately tug-test **(A) the Trailer Parking/Emergency Brakes** versus **(B) the Tractor Parking Brakes**?',
    answer: '(A) Leave **Red OUT (`trailer locked`)** + push **Yellow IN (`tractor released`)** and gently tug forward in low gear; (B) Push **Red IN (`trailer released`)** + pull **Yellow OUT (`tractor/parking set` — or use Trailer Hand Valve explicitly for trailer service brakes)** and gently tug!',
    distractors: [
      'Accelerate to `25 mph` across the parking lot with both knobs pulled OUT.',
      'Leave both knobs pushed IN and tug against wooden wheel chocks.',
      'Test parking brakes in `8th` highway gear at `2,000 RPM` dumping the clutch.',
    ],
    rationale: 'Isolating each brake set during pre-trip tug checks (`in lowest forward gear, gentle clutch/throttle!`): `(1)` **Trailer Emergency Brakes**: Red knob **OUT**, Yellow knob **IN** -> gentle tug (`trailer holds!`); `(2)` **Tractor Parking Brake**: Yellow **OUT**, Red **IN** -> gentle tug (`tractor holds!`); `(3)` **Trailer Service Brakes**: both knobs **IN**, apply **Trailer Hand Valve** -> gentle roll/tug (`trailer service brakes hold!`).',
    wrongReasons: [
      'dragging locked parking brakes at 25 mph flat-spots tires and glazes/cracks drums.',
      'tugging against chocks tests wooden blocks rather than foundation brakes!',
      '8th gear stalls the engine (`or snaps drivelines`)—always tug gently in **low gear**!',
    ],
  },
  {
    chapter: 3, topicId: 'CDL3.4', practiceId: S4, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'What is the **final rolling step** of the 7-Step Air Brake Check before pulling out onto public streets, and what two defects are you feeling for?',
    answer: 'Release all parking/hand brakes, move forward slowly at about **`5 mph`**, and apply the **service foot pedal firmly** (`holding the steering wheel lightly`) — checking for **delayed/weak stopping** OR **pulling to one side**!',
    distractors: [
      'Accelerate to `55 mph` on the highway ramp before touching the foot brake for the first time.',
      'Back up at `15 mph` and pull out the yellow parking knob.',
      'Pump the pedal rapidly ten times while parked in Neutral.',
    ],
    rationale: 'Even after passing static/applied leakage, alarm, and pop-out checks, **only a rolling `~5-mph` service-brake application** confirms mechanical shoe-to-drum friction works evenly: grip the wheel lightly (`so you immediately feel any left/right pull from a stuck/greasy/out-of-adjustment steer brake!`) and confirm crisp, immediate deceleration!',
    wrongReasons: [
      'discovering dead or pulling service brakes at `55 mph` on a highway merge ramp is too late!',
      'popping parking brakes in fast reverse stresses suspension mounts without testing service treadle modulation.',
      'stationary pedal pumping never reveals grease-soaked linings or sideways steer pull.',
    ],
  },
  {
    chapter: 3, topicId: 'CDL3.4', practiceId: S4, difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'A driver runs a **Static (`Unapplied`) Air-Leakage Check** on a **3-unit Triple Trailer combination** vs a **2-unit Tractor-Semitrailer** vs a **Single Straight Truck** (`engine off, wheels chocked, all parking/supply knobs pushed IN, foot OFF the brake for 1 minute`). Compare Static (`unapplied`) vs Applied (`foot held 1 min`) psi/min limits across all three vehicle configurations!',
    answer: 'Single: **`<= 2` Static / `<= 3` Applied**; 2-Unit Combo: **`<= 3` Static / `<= 4` Applied**; 3-Unit Triple (`>2 vehicles`): **`<= 5` Static (`or state 4/6`) / `<= 6` Applied**!',
    distractors: [
      'All three configurations share a single universal **`<= 5 psi/minute`** limit whether static or applied.',
      'Single: **`<= 4` Static / `<= 6` Applied**; Combo: **`<= 2` Static / `<= 3` Applied** (`larger rigs leak less`).',
      'Static limits are always **higher** than Applied limits because brake chambers seal leaks when pressurized.',
    ],
    rationale: 'Notice the logical physical progression (`more coupled vehicles + pressurized service hoses/chambers = slightly higher allowable fitting tolerance`): `(1)` **Single**: `2` static / `3` applied; `(2)` **2-Vehicle Combo**: `3` static / `4` applied; `(3)` **3+ Vehicle Combo (`Doubles w/ dolly or Triples`)**: **`<= 6 psi/min` applied** (`and static unapplied strictly lower than applied`)!',
    wrongReasons: [
      'applying `5 psi/min` to a single truck or 2-unit semi violates 2/3 and 3/4 CDL standards.',
      'more glad-hand couplings and relay valves increase (`never decrease`) allowable leakage ceiling.',
      'Applied limits are ALWAYS *higher* (`+1 psi/min`) than Static limits because pressing the foot pedal pressurizes dozens of extra feet of service lines and 6–14 rubber chamber diaphragms!',
    ],
    verify: () => 2 < 3 && 3 < 4 && 4 < 6,
  },
  {
    chapter: 3, topicId: 'CDL3.4', practiceId: S4, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'During your pre-trip `L-A-B` check, as you fan down tank pressure (`key ON`), the low-air warning buzzer sounds properly at `66 psi`, YET when pressure drops all the way down to **`15 psi`**, the **yellow diamond Parking Brake knob STILL HAS NOT POPPED OUT**! May you operate this vehicle?',
    answer: '**NO!** The spring-brake control valve **failed its mandatory `20 to 45 psi` automatic pop-out test** — the vehicle is unsafe (`automatic CDL test fail / Out of Service`) and must be repaired before driving!',
    distractors: [
      '**Yes**, as long as you can still pull the yellow knob out manually with your fingers.',
      '**Yes**, because `15 psi` gives you `5 extra psi` of reserve highway braking.',
      '**Yes**, provided the red trailer knob popped out at `48 psi`.',
    ],
    rationale: 'Automatic pop-out between **`20 and 45 psi`** is non-negotiable: if a major highway leak drains air past `20 psi` without the valve snapping closed, **insufficient air differential may leave emergency spring modulation compromised or tractor air unsealed** (`and on a CDL exam, failing to pop out by 20 psi is an immediate fail`)!',
    wrongReasons: [
      'emergency breakaway/leak protection MUST trigger *automatically* between 20 and 45 psi without manual pull.',
      '`15 psi` cannot compress spring brakes and violates the `20-psi` federal floor.',
      '`48 psi` is outside (`above`) the `20–45 psi` window, and BOTH tractor/trailer valves must operate in spec.',
    ],
    verify: () => 15 < 20,
  },
  {
    chapter: 3, topicId: 'CDL3.4', practiceId: S4, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'During Step 2 engine-compartment inspection on a tractor equipped with a **belt-driven** air compressor (`vs gear-driven`), what specific compressor check is performed with the engine OFF?',
    answer: 'Inspect the **compressor drive belt** for tightness (`<= 1/2" to 3/4"` hand deflection) and good condition (`no cracks, frays, missing ribs, or oil glaze`), plus secure compressor mounting bolts and leak-free air/coolant/oil lines!',
    distractors: [
      'Unbolt the compressor cylinder head to measure piston ring end-gap with feeler gauges.',
      'Hold your thumb over the intake port while a helper cranks the engine.',
      'Loosen the V-belt tensioner `2 inches` so the compressor spins slower in summer.',
    ],
    rationale: 'If a belt-driven air compressor\'s belt **slips or snaps**, air build-up stops completely (`or fails the 85->100 psi <= 45s build test!`); checking belt condition + `1/2"–3/4"` deflection (`engine OFF!`) is mandatory whenever the compressor is belt-driven.',
    wrongReasons: [
      'internal cylinder disassembly is shop overhaul work, never a driver pre-trip step.',
      'placing hands near belts/pulleys while cranking risks amputated fingers!',
      'loosening a compressor belt causes belt slip and loss of air-brake supply.',
    ],
  },
  {
    chapter: 3, topicId: 'CDL3.4', practiceId: S4, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'How do you verify during pre-trip (`after checking governor cut-out around ~125 psi`) that the **Air Compressor Governor CUT-IN** also works within specification (`around ~100 psi`)?',
    answer: 'With the engine running at idle after `~125-psi` cut-out, press and release the brake pedal a few times to drop pressure — verify the gauge stops dropping and **begins climbing again around `~100 psi` (`>= 85–100 psi`)**!',
    distractors: [
      'Shut the engine off and listen for the compressor to restart at `100 psi`.',
      'Open the `150-psi` safety relief ring manually until tanks hit `0 psi`.',
      'Drive `10 miles` without touching the brakes.',
    ],
    rationale: 'Testing **BOTH** ends of the governor cycle takes `15 seconds` in the cab (`engine running`): `(1)` watch needles rise and **stop climbing around `120–125 psi` (`Cut-Out` + dryer *"psssh!"*)**, then `(2)` step on and off the brake pedal once or twice—as needles dip to **`~100 psi`**, confirm they stop falling and **start rising again (`Cut-In`)**!',
    wrongReasons: [
      'with the engine off, the engine-driven compressor cannot pump or show cut-in rise!',
      'draining tanks to 0 psi via relief rings is unnecessary and tests pop-out rather than running governor cut-in.',
      'driving without braking keeps pressure pinned at cut-out without testing cut-in recovery.',
    ],
  },
  {
    chapter: 3, topicId: 'CDL3.4', practiceId: S4, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'On a CDL Air Brakes skills test, suppose you perform the leakage, warning (`60 psi`), and pop-out (`20–45 psi`) checks accurately, **YET you forgot to chock the wheels (`or forgot to keep the truck secure on level ground`) before pushing the yellow parking brake knob IN**. What is the testing and real-world safety consequence?',
    answer: 'An **automatic failure** on the CDL pre-trip skills test (`and a real-world runaway rollaway hazard`), because releasing parking brakes with the engine off and transmission in Neutral leaves nothing holding `80,000 lb` without chocks!',
    distractors: [
      'A `1-point` minor deduction with passing credit if the truck happened not to roll.',
      'Zero penalty, because Dual Air systems keep front steer wheels locked when knobs are pushed in.',
      'Wheel chocks are used exclusively on gravel driveways over `10%` grade.',
    ],
    rationale: 'Pushing the yellow and red dash knobs **IN** (`with your foot not yet on the service brake!`) **releases EVERY brake on the tractor and trailer**: without **wheel chocks** set firmly before releasing parking brakes, even a `0.5%` imperceptible lot slope rolls `80,000 lb` away! Always **Chock FIRST -> Release Parking Knobs -> Test -> Re-set Parking Knobs -> Remove Chocks**.',
    wrongReasons: [
      'releasing all brakes on an unchocked rig is an automatic safety failure on AAMVA/FMCSA skills exams.',
      'pushing parking knobs IN releases ALL brakes—front steer wheels are completely free-rolling!',
      'chocks are mandatory on paved CDL test pads whenever parking brakes are released with the driver testing.',
    ],
  },
  {
    chapter: 3, topicId: 'CDL3.4', practiceId: S4, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'While inspecting underneath a parked trailer (`wheels chocked, parking brakes released, helper holding full 100-psi service foot brake`), you hear **loud air hissing continuously out of the rear clamp seam of one Type-30/30 brake chamber**. What internal failure is occurring?',
    answer: 'A **ruptured rubber service-brake diaphragm** inside that wheel\'s brake chamber — leaking service air directly to the atmosphere (`exceeding the 4 psi/min applied limit and slashing braking force on that wheel`)!',
    distractors: [
      'Normal air-dryer desiccant purging at each wheel hub.',
      'Automatic slack adjuster self-lubrication.',
      'ABS wheel-speed tone-ring cooling airflow.',
    ],
    rationale: 'Notice *why* that leak showed up **ONLY during the Applied Foot-Brake check** (`and NOT during the Static unapplied check!`): service chambers sit at `0 psi` until you step on the brake! Pressing and holding the foot brake sends `100 psi` against the **service diaphragm**, exposing a torn diaphragm immediately (`a classic reason we test Applied leakage separately from Static leakage!`).',
    wrongReasons: [
      'air dryers mount once near the tractor compressor/wet tank, never inside wheel brake chambers.',
      'slack adjusters are greased mechanical levers that never vent compressed air.',
      'ABS tone rings are toothed steel rings read magnetically with zero air exhaust.',
    ],
  },

  // ================= CDL3.5: Operating Air Brakes Properly (15 items) =================
  {
    chapter: 3, topicId: 'CDL3.5', practiceId: S4, difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'Demonstrate quantitatively why **"fanning" (`repeatedly pressing and releasing`)** the air-brake pedal down a mountain grade is catastrophic: suppose tank pressure starts at `120 psi`, each pedal press-and-release cycle vents `6 psi` from the reservoirs while the compressor recovers only `2 psi` between pumps (`net loss = 4 psi per cycle`). After **`16 rapid fanning cycles`**, what happens to tank pressure?',
    answer: 'Pressure plunges `16 × 4 = 64 psi` -> down to **`56 psi`** (`triggering the **<= 60 psi low-air alarm**`), and just **`4–8 more cycles` (`24–40 psi`)** will slam the **spring brakes locked** on the downgrade!',
    distractors: [
      'Pressure climbs `16 × 6 = +96 psi` (`to 216 psi`), just like pumping up hydraulic brakes.',
      'Pressure stays rock-steady at `120 psi` because exhausted chamber air recycles back into the wet tank.',
      'Fanning cools S-cam drums by `200 degrees F` without using any compressed air.',
    ],
    rationale: 'Look at the pneumatic math: `120 psi - 16 × (6 - 2) = 120 - 64 =` **`56 psi`** (`already below the 60-psi emergency threshold!`), and by Cycle 20 (`120 - 80 = 40 psi`), you enter the **`20–45 psi` pop-out zone**! Unlike closed-loop hydraulic fluid, **air-brake exhaust ports dump chamber air straight into the outside atmosphere on EVERY pedal release**—**NEVER fan air brakes!**',
    wrongReasons: [
      'hydraulic pumping intuition kills drivers in air-braked trucks—air vents OUT on every release, never building pressure!',
      'exhausted chamber air vents directly to atmosphere (`never recirculating back to high-pressure tanks`).',
      'fanning starves your air supply without cooling drums (`proper 3-second 5-mph snub braking with cool-down intervals is far slower and allows the compressor to keep tanks at 115–125 psi!`).',
    ],
    verify: () => 120 - 16 * (6 - 2) === 56 && 56 < 60 && (120 - 20 * 4) === 40,
  },
  {
    chapter: 3, topicId: 'CDL3.5', practiceId: S4, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'During **Stab Braking** on a **non-ABS** air-braked vehicle (`apply fully -> release when wheels lock -> reapply once rolling`), why must the driver guard against **reapplying the brake pedal TOO QUICKLY** after releasing locked wheels?',
    answer: 'Because of pneumatic exhaust time + heavy tire/wheel rotational inertia, **it takes up to `1 full second` for locked wheels to start rolling again** after you release an air-brake pedal!',
    distractors: [
      'Reapplying within `5 seconds` blows the `150-psi` safety relief valve.',
      'Air-brake shoes stay magnetically latched for `10 seconds` after every stop.',
      'Stab braking works ONLY on ABS-equipped post-2010 tractors.',
    ],
    rationale: 'CDL Air Brakes explicitly highlights the **`~1-second` wheel spin-up lag**: if you release locked air brakes and jab right back down `0.2 seconds` later, chamber air hasn\'t fully vented and the heavy wheels **haven\'t started turning yet**—so they stay locked in a continuous skid (`zero steering!`)! Wait until wheels roll (`up to ~1s`), then stab again (`and NEVER stab-brake an ABS-equipped rig!`).',
    wrongReasons: [
      'waiting 5 seconds at 55 mph travels `403 feet` completely unbraked!',
      'return springs pull shoes back mechanically within a fraction of a second (`no magnets exist`).',
      'Stab Braking is strictly for **non-ABS** (`or failed-ABS`) vehicles; on **working ABS**, press firmly and HOLD!',
    ],
  },
  {
    chapter: 3, topicId: 'CDL3.5', practiceId: S4, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'After driving through **deep puddles, flooded streets, or heavy freezing slush (`26 degrees F`)**, why can your drum brakes suddenly lose stopping power (`or freeze solid if parked`), and how do you **dry wet brakes safely**?',
    answer: 'Water inside drums acts as a temporary lubricant (`reducing friction` / uneven pull) AND **freezes shoes solid to drums if parked**! Dry them by driving slowly in low gear and **applying light brake pressure gently against slight throttle** until brakes feel normal (`then release—don\'t overheat!`)!',
    distractors: [
      'Spray alcohol de-icer directly onto spinning hot brake drums.',
      'Park immediately after driving through freezing slush and pull the yellow parking knob tight overnight.',
      'Drive at `65 mph` in top gear and slam emergency brakes to boil water instantly.',
    ],
    rationale: 'Wet drum brakes grab unevenly or barely slow the truck—and if you park in **`<= 32°F` freezing weather** with wet linings and set the parking brake, **the wet shoes freeze rock-solid to the cast-iron drums** (`ripping linings off or dragging locked wheels next morning!`)! Gently drag light brake pressure briefly at low speed until friction heat evaporates the moisture (`or chock wheels on flat ground without setting wet parking brakes in freezing weather`).',
    wrongReasons: [
      'spraying flammable alcohol onto hot friction brakes risks a wheel fire.',
      'setting parking brakes on wet freezing drums freezes the shoes solid to the drums overnight!',
      'slamming brakes at 65 mph with uneven wet left/right drums spins the truck sideways across lanes.',
    ],
  },
  {
    chapter: 3, topicId: 'CDL3.5', practiceId: S4, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Summarize the **ONLY two specific situations** where a CDL driver should **NOT apply the spring parking brakes** immediately upon stopping (`using wheel chocks on flat level ground instead`):',
    answer: '1. When the brakes are **VERY HOT** (`e.g., right after descending a steep mountain grade` — cooling drums shrink and crack!), and 2. When the brakes are **WET in FREEZING temperatures** (`linings freeze solid to drums!`).',
    distractors: [
      '1. Whenever parked inside an indoor heated garage, and 2. Whenever tank pressure exceeds `100 psi`.',
      '1. During sunny summer afternoons, and 2. When uncoupling a loaded semitrailer.',
      '1. During pre-trip tug tests, and 2. On uphill loading docks.',
    ],
    rationale: 'At ALL other times (`every routine park, fuel stop, dock, or cab exit`), **ALWAYS set the parking brakes**! Only **(1) Red-Hot Mountain Drums** (`shrinking cast iron cracks around clamped shoes`) and **(2) Wet Linings in Freezing Weather** (`ice welds linings to drums`) call for cooling/drying first while secured on level ground with wheel chocks.',
    wrongReasons: [
      'indoor heated garages and normal 100–125 psi tank pressure have zero restriction on setting parking brakes.',
      'summer weather and uncoupling (`with trailer locked!`) require normal parking-brake use.',
      'uphill docks and tug tests specifically require parking brakes.',
    ],
  },
  {
    chapter: 3, topicId: 'CDL3.5', practiceId: S4, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Some older pre-1975 trucks have a dash **Front Brake Limiting Valve** (`marked `"Normal"` and `"Slippery"`, designed decades ago to cut front-axle air pressure by `50%` on ice`). What did modern federal NHTSA stopping tests prove, and **in which position MUST you leave that switch**?',
    answer: 'Tests proved reducing front-wheel braking **actually INCREASES stopping distance without improving control (`even on glare ice!`)** — **ALWAYS leave a Front Brake Limiting Valve in the `"NORMAL"` (`full front braking`) position**!',
    distractors: [
      'Flip it to `"Slippery"` whenever rain, snow, or gravel appears so front wheels never touch drums.',
      'Toggle it back and forth every `3 seconds` on downgrades to mimic ABS.',
      'Leave it in `"Slippery"` year-round to double front steer tire tread life.',
    ],
    rationale: 'A classic CDL Air Brakes fact! Pre-1975 engineers *assumed* cutting front air pressure in half on ice prevented front lockup; extensive **U.S. DOT / NHTSA testing proved the exact opposite**—front steer axles carry heavy normal weight and **full front braking stops trucks straighter and shorter even on ice**! Leave any legacy Front Brake Limiting Valve permanently in **`"NORMAL"`**.',
    wrongReasons: [
      'using `"Slippery"` throws away half your front stopping power and lengthens ice stopping distances!',
      'manual dash switches cannot modulate wheel speed 15 times per second like electronic ABS.',
      'sacrificing front emergency stopping force to save brake shoes is unsafe.',
    ],
  },
  {
    chapter: 3, topicId: 'CDL3.5', practiceId: S4, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'During normal non-emergency stopping on dry pavement (`approaching a stop sign or exit toll`), how should a professional CDL driver apply and release the air-brake foot pedal for a smooth, jolt-free stop?',
    answer: 'Push the pedal down smoothly and gradually; **as road speed drops right near `0 mph`, ease UP slightly (`feather off`) on pedal pressure** right before stopping (`preventing cargo shift and cab lurch`), then hold steady once stopped!',
    distractors: [
      'Wait until `50 feet` before the line and stomp `100 psi` continuously through `0 mph`.',
      'Pump the pedal rapidly eight times so following cars see blinking brake lamps, depleting `40 psi`.',
      'Pull the yellow diamond parking knob at `15 mph` instead of touching the foot pedal.',
    ],
    rationale: 'Because brake friction coefficient rises slightly right near `0 mph` (`static friction > kinetic friction`), keeping heavy pedal pressure pinned all the way to `0 mph` slams the nose down and shifts palletized cargo forward (`or sloshes smooth-bore tankers!`). Braking early and **easing off slightly right at the end of the stop** produces smooth professional control.',
    wrongReasons: [
      'late max-pressure stops risk skidding, flat-spotting tires, and shifting freight.',
      'heavy repeated pumping wastes compressed air (`light brake-lamp taps before slowing use minimal movement, never deep fanning`).',
      'using parking spring brakes to stop from 15 mph causes violent rear-axle lockup.',
    ],
  },
  {
    chapter: 3, topicId: 'CDL3.5', practiceId: S4, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'While cruising at `60 mph` on an interstate, your **low-air warning buzzer and red light suddenly activate (`Primary gauge dropping past 58 psi -> 52 psi`)**! Why is it a **deadly mistake** to keep driving `5 miles` to the next truck stop instead of pulling onto the shoulder **immediately while you still have `> 45 psi`**?',
    answer: 'Within seconds, continued leakage will drop pressure into **`20 to 45 psi`**, causing the **spring emergency brakes to slam ON uncontrollably in a `60-mph` highway lane** (`locking rear wheels into a skid/jackknife or stalling dead in traffic`)!',
    distractors: [
      'Below `50 psi`, the diesel fuel tank automatically vents fuel onto the exhaust pipe.',
      'You actually have `30 minutes` of guaranteed normal braking below `60 psi`.',
      'Low air pressure causes the front windshield to fog over.',
    ],
    rationale: 'The **`60-psi` Low-Air Alarm** gives you a narrow **`15-to-40-psi` survival window** (`between 60 psi and 45–20 psi`) to **bring the vehicle to a controlled stop safely off the roadway WHILE you can still modulate the brakes yourself**! Once pressure hits `20–45 psi`, mechanical springs clamp rear axles ON whether you\'re ready or in the middle of a `60-mph` bridge!',
    wrongReasons: [
      'low brake air never vents diesel tanks; the imminent danger is sudden `20–45 psi` spring lockup!',
      'a ruptured air line can drop from `58 psi` to `35 psi` in **under 10 seconds**, never 30 minutes!',
      'modern electric wiper motors and defrosters are unaffected by air pressure.',
    ],
    verify: () => 60 - 45 === 15 && 60 - 20 === 40,
  },
  {
    chapter: 3, topicId: 'CDL3.5', practiceId: S4, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'When performing **Controlled Braking** (`maximum braking without wheel lockup`) on a **non-ABS** truck while also needing to steer around a lane hazard, how must you coordinate **braking** and **big steering turns**?',
    answer: 'Keep steering movements **very small** while heavy brakes are applied; if you must make a **large turn**, **release the brakes -> steer cleanly around the obstacle -> straighten -> re-apply brakes**!',
    distractors: [
      'Hold `100%` maximum brake pressure while cranking the steering wheel `180 degrees` into the adjacent lane.',
      'Apply the parking brake halfway while turning so the rear end drifts around the hazard.',
      'Shift into Reverse to assist front-wheel turn-in.',
    ],
    rationale: 'Under **Controlled Braking** (`without ABS`), heavy braking consumes nearly `100%` of available tire-to-road friction: adding a **big steering input WHILE heavy brakes are on** instantly locks the front tires (`causing straight-ahead plow or rollover!`). Separate hard braking from sharp turning!',
    wrongReasons: [
      'combining max non-ABS braking + sharp steering locks front wheels and eliminates directional control.',
      'applying rear parking brakes mid-turn causes an instant spin/jackknife.',
      'shifting toward Reverse in forward motion destroys transmission gears without helping steering.',
    ],
  },
  {
    chapter: 3, topicId: 'CDL3.5', practiceId: S4, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'On an **ABS-equipped** tractor-trailer (`both yellow ABS lamps passed startup check and are OFF`), a car spins out directly ahead on rain-slick pavement requiring an **emergency stop + steer**. How do you apply the air-brake pedal?',
    answer: '**Press the brake pedal firmly and HOLD steady** (`do NOT pump or stab!`) — ABS automatically prevents wheel lockup at `10+ cycles/sec` **so you can steer around the spun-out car while braking** (`avoiding excessive abrupt yanks that could roll a tall load`)!',
    distractors: [
      'Stab-brake on and off once every second so your foot helps the ABS computer.',
      'Release the brake completely for `400 feet` because ABS disables steering whenever touched.',
      'Pull down on the trailer hand valve instead of pressing the foot pedal.',
    ],
    rationale: 'Here is the exact practical payoff of **4-channel/full ABS**: unlike non-ABS trucks (`where hard braking locks front wheels and kills steering`), **ABS keeps all monitored wheels rolling right near peak slip**, enabling you to **brake firmly (`press & hold!`) AND steer under control** (`still respecting high-center-of-gravity rollover limits!`)!',
    wrongReasons: [
      'stabbing/pumping an ABS brake pedal interrupts computer modulation, lengthens stopping distance, and wastes air!',
      'preserving steering *during* hard braking is literally why ABS exists!',
      'the trailer hand valve applies trailer brakes only (`ignoring tractor steer/drive ABS stopping power!`).',
    ],
  },
  {
    chapter: 3, topicId: 'CDL3.5', practiceId: S4, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'When opening a **manual air-tank drain petcock** (`or pulling its lanyard cable`) at the end of a winter shift, why should you stand clear of the bottom discharge port and keep the valve open until air blows clean?',
    answer: 'Pressurized `120-psi` air blasts rusty water, compressor oil mist, and grit forcefully out the bottom port; closing it too early leaves liquid water pooled at the bottom to freeze overnight!',
    distractors: [
      'You should catch the drained tank water in a cup and pour it back into the alcohol evaporator.',
      'Crack the valve for only `0.1 seconds` so oil stays inside to coat the steel tank.',
      'Open manual tank drains only while rolling down the highway at `55 mph`.',
    ],
    rationale: 'Water and oil are heavier than air and settle at the lowest sump point of the reservoir: open the drain fully (`wearing eye protection / standing aside from the spray`) until oily mist clears, then verify the petcock **closes `100%` tight** (`zero slow hiss!`) before leaving the yard.',
    wrongReasons: [
      'pouring dirty water into an alcohol evaporator puts pure ice directly into your brake lines!',
      'leaving oil/water sludge inside rots steel tanks from the inside out and freezes valves.',
      'opening tank drains at `55 mph` dumps your entire brake air supply and locks spring brakes on the highway!',
    ],
  },
  {
    chapter: 3, topicId: 'CDL3.5', practiceId: S4, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'On a steep `6%` downgrade, why does **proper `3-second / 5-mph` Snub Braking** preserve **air-tank reservoir pressure** SO much better than `1-mph` rapid tapping ("fanning")?',
    answer: 'Fewer total brake releases = **far fewer chamber exhaust dumps**, AND the `10–20 second` engine-braking interval while creeping back up `5 mph` gives the **compressor plenty of time (`at elevated downhill engine RPM!`) to top tanks right back to `125-psi` cut-out**!',
    distractors: [
      'Snub braking closes the foot-valve exhaust port permanently so air stays trapped in drums.',
      'Snub braking runs the engine at `0 RPM` to save compressor wear.',
      'Snub braking uses the yellow parking knob instead of tank air.',
    ],
    rationale: 'Notice how **Snub Braking** solves **BOTH** thermal fade AND pneumatic air supply at once!\n1. **Thermal**: drums cool during each `5-mph` release interval.\n2. **Pneumatic**: in a low gear at `~1,800–2,000 RPM`, the engine-driven compressor pumps at **high CFM** throughout each release interval—recharging the `~10–15 psi` used by one firm `3-second` snub right back to `125 psi`!',
    wrongReasons: [
      'releasing the brake pedal *must* exhaust chamber air so drums cool—the key is doing it once every `15–20s`, NOT twice every second!',
      'in a low gear downhill, engine RPM is briskly elevated (`driving high compressor output`), never `0 RPM`.',
      'snub braking uses the normal service foot pedal (`never parking knobs`).',
    ],
  },
  {
    chapter: 3, topicId: 'CDL3.5', practiceId: S4, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Whenever you park a commercial vehicle and **leave the cab unattended** (`even for 60 seconds to sign a gate pass or check a tire!`), what mandatory brake action applies (`barring the two hot-drum / wet-freezing chocked exceptions`)?',
    answer: '**ALWAYS set the parking brakes** (`pull yellow diamond knob OUT`, shift into Neutral/Park, and chock wheels whenever parked on any grade)!',
    distractors: [
      'Leave the yellow parking knob pushed IN and rely on transmission 1st gear with the engine idling.',
      'Prop a heavy boot or clipboard on the service brake foot pedal.',
      'Pull down the trailer hand valve (`Johnson bar`) and leave the yellow parking knob IN.',
    ],
    rationale: 'Unattended commercial rollaways kill drivers and bystanders every year in truck stops and security gates: **NEVER leave the cab without setting the spring parking brakes** (`and NEVER use the Trailer Hand Valve for parking, because air bleeds off and lets the rig roll away!`).',
    wrongReasons: [
      'an idling truck left in gear vibrates or jumps into motion; an engine off in gear can still roll on compression.',
      'propping objects on a treadle valve slips off or leaks tank air down.',
      'the Trailer Hand Valve uses service air (`not mechanical springs`), which leaks away and releases the trailer!',
    ],
  },
  {
    chapter: 3, topicId: 'CDL3.5', practiceId: S4, difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'A driver holds a valid Class B CDL **WITHOUT** an `"L"` restriction (`full air-brake qualified`), then switches jobs to drive a medium-duty `29,000-lb` GVWR truck equipped with **Air-Over-Hydraulic** brakes (`compressed air boosts a hydraulic master cylinder — NO air brake chambers at the wheels`). Conversely, what license restriction is placed on an **applicant** who takes their **initial CDL skills test** in an **Air-Over-Hydraulic** (`or pure Hydraulic`) truck (`49 CFR 383.95`)?',
    answer: 'Testing in a **pure Hydraulic** CMV places an **`"L"` (`No Air Brake CMV`)** restriction; testing in an **Air-Over-Hydraulic** CMV (`lacking full pneumatic wheel chambers/dual air`) places a **`"Z"` (`No Full Air Brake CMV`)** restriction!',
    distractors: [
      'Testing in a hydraulic dump truck qualifies the applicant to drive full S-cam air-braked semis with zero restrictions.',
      'Air Brakes is a standalone letter endorsement (`"B"`) printed under Endorsements rather than a Restriction.',
      'Any driver who already passed full S-cam Air Brakes loses that qualification if they ever drive a hydraulic truck.',
    ],
    rationale: 'Look at exact **49 CFR 383.95** federal CDL rules:\n1. Notice `"Air Brakes"` is technically **NOT an endorsement letter**—instead, failing the Air Brakes knowledge test OR taking the skills test in a vehicle without full air brakes adds a **Restriction**: **`"L"`** (`no air-brake CMV at all` if tested in pure hydraulic) or **`"Z"`** (`no FULL air-brake CMV` if tested in Air-Over-Hydraulic)!\n2. Once qualified on full air brakes (`no L/Z`), you may drive full-air, air-over-hydraulic, AND hydraulic vehicles within your CDL class!',
    wrongReasons: [
      'testing without full pneumatic air brakes legally bars operating full air-braked CMVs (`49 CFR 383.95`).',
      'federal CDL standards implement Air Brakes via `"L"` / `"Z"` **Restrictions** (`removed by passing Air Brakes knowledge + full-air skills`), not an Endorsement code.',
      'full-air-qualified CDL holders never lose their credential by operating hydraulic fleet vehicles.',
    ],
  },
  {
    chapter: 3, topicId: 'CDL3.5', practiceId: S4, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'When parking a single-unit air-braked truck (`or combination`) on a sloped roadway where a curb is present (`in addition to setting parking brakes and chocking wheels`), which direction do you turn the **front steer wheels** so gravity rolls the tire **INTO** the curb as a mechanical backstop?',
    answer: 'Facing **DOWNHILL**: turn front wheels **TOWARD the curb (`right`)**; Facing **UPHILL with a curb**: turn front wheels **AWAY from the curb (`left`)** (`so the back of the right front tire rolls back against the curb`; if **uphill with NO curb**, turn **right**)!',
    distractors: [
      'Facing downhill: turn wheels left into active traffic; Facing uphill with curb: turn wheels right.',
      'Keep front wheels pointed dead straight ahead on all hills so chocks bear `100%` of load.',
      'Turn wheels left on every grade regardless of curb presence.',
    ],
    rationale: 'Classic curb-parking geometry (`backing up your spring brakes & wheel chocks`): **(1) Downhill**: turn **right (`into curb`)** -> front of tire wedges against curb; **(2) Uphill WITH Curb**: turn **left (`away from curb`)** -> if it rolls backward, the rear of the right front tire catches the curb! **(3) Uphill NO Curb**: turn **right** (`so if it rolls back, the rig angles off the road rather than across oncoming traffic`).',
    wrongReasons: [
      'turning left facing downhill aims a rolling runaway truck straight out into center traffic lanes!',
      'curb-turned steer wheels provide a passive physical wedge in case chocks kick out on ice.',
      'uphill without a curb turning left swings the truck out into traffic if it rolls backward.',
    ],
  },
  {
    chapter: 3, topicId: 'CDL3.5', practiceId: S4, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Why do commercial vehicles with **Air Brakes** require **extra space in front (`longer following distance`)** even when brakes are freshly adjusted and brand-new?',
    answer: 'Because **`~0.5 seconds` of pneumatic Air-Brake Lag** is built into the physics of compressible air flowing through lines (`adding ~35–48 ft before shoes even touch drums at highway speed`), ON TOP OF heavy vehicle mass!',
    distractors: [
      'Brand-new brake linings have zero friction for the first `5,000 miles`.',
      'Air compressors shut off completely above `45 mph`.',
      'Air brakes work on only two wheels at a time in rotation.',
    ],
    rationale: 'Even with `100%` perfect adjustment, `125 psi` tank pressure, and brand-new drums/linings, **compressible air cannot match the instant fluid pulse of a passenger car\'s hydraulic brakes**: if a sedan `2 seconds` ahead slams its hydraulic brakes, its calipers bite **half a second (`~40+ feet`) BEFORE your S-cam shoes even touch your drums**!',
    wrongReasons: [
      'burnished new commercial linings provide full friction immediately.',
      'compressors cycle normally (`100–125 psi`) at all highway speeds.',
      'pressing the service pedal applies all equipped axles simultaneously (`subject to 0.5s line fill`).',
    ],
  },
];

module.exports = { CDL_ITEMS_D3 };
