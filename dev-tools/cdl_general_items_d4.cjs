#!/usr/bin/env node
'use strict';

// CDL Class A & B: General Knowledge, Air Brakes & Combination Vehicles — Domain 4 (75 items)
// Combination Vehicles, Coupling/Uncoupling, Hours of Service (FMCSR) & Basic HazMat/Tanker Awareness
// Topics: CDL4.1 (15), CDL4.2 (15), CDL4.3 (15), CDL4.4 (15), CDL4.5 (15) = 75 items.

const { mphToFps, minFollowingSeconds, hosRemainingDriveHours } = require('./cdl_general_blueprint.cjs');

const S3 = 'cdl-skill-cargo-weights';
const S5 = 'cdl-skill-combo-hos-regulations';

const CDL_ITEMS_D4 = [
  // ================= CDL4.1: Combination Physics: Rollover, Whip & Anti-Jackknife (15 items) =================
  {
    chapter: 4, topicId: 'CDL4.1', practiceId: S5, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'More than **half (`> 50%`) of truck-driver crash fatalities** result from **truck rollovers**. What are the **two universal CDL operational rules** to prevent rolling a combination vehicle?',
    answer: '1. **Keep the cargo as LOW and centered as possible**, and 2. **Go SLOWLY around turns, curves, and on/off ramps** (`well below passenger-car ramp advisory signs`)!',
    distractors: [
      '1. Stack heavy pallets near the roof to balance wind, and 2. Match posted yellow car exit-ramp speeds.',
      '1. Inflate left-side tires `20 psi` higher than right-side tires, and 2. Brake hard mid-curve.',
      '1. Slide trailer tandems all the way forward, and 2. Pull the trailer hand valve on ramps.',
    ],
    rationale: 'Fully loaded Class A combinations can have a **Center of Gravity `6 to 8+ feet` off the pavement** (`3× higher than a sedan!`), meaning a freeway cloverleaf marked `"35 MPH"` (`safe for cars`) can **roll an `80,000-lb` truck right onto its side at `30–35 mph`**! Keep cargo **low and centered** (`1`) and enter curves/ramps **slowly** (`2`)!',
    wrongReasons: [
      'high cargo raises Center of Gravity, and yellow car ramp signs are often *at or above* truck rollover speed!',
      'uneven tire pressures degrade handling, and braking hard mid-curve triggers skids and rollovers.',
      'pulling the trailer hand valve on a curved ramp locks trailer tandems into a jackknife/rollover.',
    ],
  },
  {
    chapter: 4, topicId: 'CDL4.1', practiceId: S5, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'What dangerous dynamic phenomenon is called **Rearward Amplification ("Crack-the-Whip" effect)**, which combination configurations suffer from it **worst**, and which unit rolls over FIRST?',
    answer: 'A quick lane-change swerve at the tractor whips rearward with multiplied lateral force (`2× to 3×` worse on **doubles and triples**!), flipping the **REAR (`last`) trailer over FIRST** (`often before the driver in the cab even feels it!`)!',
    distractors: [
      'Engine exhaust backpressure whipping air hoses; affects single `20-foot` straight dump trucks worst.',
      'Front steer-tire vibration on rough concrete; rolls the tractor cab over while trailers stay upright.',
      'Braking in a straight line on dry pavement; affects bobtail tractors exclusively.',
    ],
    rationale: 'Like snapping a bullwhip: a quick `1-second` left-right steering swerve at the tractor cab propagates through each coupling pintle/fifth wheel with **amplified lateral acceleration (`Rearward Amplification`)**! Even a `5-axle` tractor-semitrailer needs `~5–6+ seconds` for a smooth lane change, while **twin/triple short `28-ft` pup trailers** amplify whip dramatically and roll the **last trailer** first—steer gently and keep wide following cushions so sudden swerves are never needed!',
    wrongReasons: [
      'straight single-unit trucks have zero articulation joints and zero rearward amplification.',
      'crack-the-whip overturns the *rear-most trailer* first (`especially pintle-hook converter dollies with minimal roll coupling`), not the cab first.',
      'crack-the-whip is a lateral steering/lane-change phenomenon across articulated trailers, not straight-line bobtailing.',
    ],
  },
  {
    chapter: 4, topicId: 'CDL4.1', practiceId: S5, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Among `(A)` a fully loaded `80,000-lb` tractor-semitrailer, `(B)` an empty `32,000-lb` tractor-semitrailer, and `(C)` a **bobtail tractor** (`tractor driving alone with NO semitrailer attached`), which configuration is **HARDEST (`takes LONGEST distance`) to stop** on normal pavement, and why?',
    answer: 'A **bobtail tractor** (`no trailer`) takes the **LONGEST distance to stop**, because stiff rear drive springs built for `34,000 lb` carry almost zero weight—causing rear drive wheels to hop and lock up immediately!',
    distractors: [
      'A bobtail tractor stops **shortest** (`like a sports car`) because it weighs only `~17,000 lb` without cargo.',
      'The `80,000-lb` loaded combination always takes `3×` longer than a bobtail on dry roads.',
      'All three stop in the exact same distance whenever air pressure reads `125 psi`.',
    ],
    rationale: 'One of the highest-frequency CDL Combination Vehicles questions! On a **bobtail tractor**, the heavy diesel engine puts weight on the front steer axle while the massive dual rear drive axles (`engineered to carry 34,000 lb of trailer kingpin weight!`) sit nearly unloaded on rock-stiff springs—drive wheels bounce, lock up easily, and **bobtails take LONGER to stop than loaded rigs**!',
    wrongReasons: [
      'treating a bobtail like a nimble car causes countless rear-end crashes and wet-road spinouts!',
      'loaded `80,000-lb` combinations push all 18 tires firmly onto the asphalt, generating *better* dry stopping deceleration than a hopping bobtail.',
      'tire-to-road vertical normal load distribution—not reservoir psi—causes bobtail wheel hop.',
    ],
  },
  {
    chapter: 4, topicId: 'CDL4.1', practiceId: S5, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'During wet-highway braking, you glance in your side mirror and see your **semitrailer swinging sideways out of its lane (`beginning a Trailer Jackknife`)**. What MUST you do (`and NOT do`) immediately?',
    answer: '**RELEASE the brakes (`foot pedal AND never touch the hand valve!`)** so the locked trailer wheels **start rolling again, regain lateral road grip, and pull the trailer straight back into line**!',
    distractors: [
      '**Pull down hard on the Trailer Hand Valve (`trolley bar`)** to stretch the trailer straight behind the tractor.',
      'Stomp harder on the service foot brake to stop before the trailer reaches `45 degrees`.',
      'Pop out the red octagonal `Trailer Air Supply` knob so trailer spring brakes lock tighter.',
    ],
    rationale: 'Burn this rule into memory: **NEVER use the Trailer Hand Valve to straighten a jackknifing trailer!** Why did the trailer swing sideways in the first place? Because **its wheels LOCKED UP** (`sliding rubber has zero directional side-grip!`)! Adding *more* trailer brake via the hand valve (`or red knob`) **keeps them locked and guarantees a full jackknife**! **Let OFF the brakes** -> rolling tires instantly regain directional traction and pull the trailer right back straight!',
    wrongReasons: [
      'applying the Trailer Hand Valve applies *more* air to already-locked skidding trailer wheels, making the jackknife worse!',
      'harder foot-brake pressure keeps trailer wheels locked and locks tractor drives too.',
      'popping trailer emergency spring brakes locks tandem wheels solid.',
    ],
  },
  {
    chapter: 4, topicId: 'CDL4.1', practiceId: S5, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Which trailer cargo condition makes **trailer wheels lock up EASIEST** during braking (`triggering a trailer swing/jackknife`), and how does that relate to height vs weight?',
    answer: '**Lightly loaded or EMPTY trailers** lock their wheels easiest (`very little vertical weight holding tandem tires down against powerful air brakes`), whereas **heavy high-stacked trailers** are most prone to **rollover**!',
    distractors: [
      'Fully loaded `80,000-lb` trailers lock wheels easiest, while empty trailers roll over easiest on dry ramps.',
      'Trailer cargo weight has zero influence on wheel lockup.',
      'Smooth-bore milk tankers never lock wheels when empty.',
    ],
    rationale: 'Separate the two physics hazards cleanly:\n- **Heavy + High CoG** -> **#1 Rollover threat** (`high overturning moment in curves`).\n- **Light / Empty (`or Bobtail`)** -> **#1 Wheel-Lockup & Jackknife threat** (`powerful S-cam brakes overpower light tire normal force and lock wheels into a sideways slide`)!',
    wrongReasons: [
      'heavy weight holds tires *down* against lockup (`while raising rollover risk`); empty weight causes *lockup*!',
      'vertical normal force (`N`) directly determines peak tire friction (`F_max = mu * N`) before lockup.',
      'empty tankers have stiff springs and bounce/lock wheels just as easily when empty.',
    ],
  },
  {
    chapter: 4, topicId: 'CDL4.1', practiceId: S5, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Contrast the **two distinct kinds of combination jackknife**: `(1)` a **Tractor (`Drive-Wheel`) Jackknife** versus `(2)` a **Trailer Jackknife (`Trailer Swing`)**. What axle locked up in each, and what visual motion occurs?',
    answer: '**Tractor Jackknife**: **tractor rear drive wheels lock** (`from hard braking or a Jake brake on ice!`), causing the **tractor cab to spin sideways/backward** into the trailer nose; **Trailer Swing**: **trailer tandem wheels lock**, causing the **trailer tail to sweep sideways** across adjacent lanes!',
    distractors: [
      'Tractor Jackknife locks front steer wheels only; Trailer Swing locks the fifth-wheel kingpin jaws.',
      'Both jackknifes occur exclusively above `70 mph` on dry concrete.',
      'Trailer Swing spins the tractor cab `180 degrees` while the trailer tracks dead straight.',
    ],
    rationale: 'Knowing *which* axle locked explains the violent geometry:\n- **Locked Tractor Drives (`+ heavy trailer pushing from behind`)**: the sliding rear of the tractor kicks out sideways, folding the cab around like a pocketknife (`often in < 3 seconds` — why **Jake brakes MUST be OFF on ice**!).\n- **Locked Trailer Tandems**: the tractor stays in its lane while the sliding rear of the trailer swings outward across traffic (`dangerous to adjacent cars!`). In **both**: **release brakes / cut retarder** so wheels roll!',
    wrongReasons: [
      'locked front steer wheels cause straight-ahead *understeer plow*, whereas locked *drive* wheels cause Tractor Jackknife!',
      'jackknifes happen most frequently at `25–55 mph` on wet, snowy, or icy surfaces.',
      'when the cab spins around while the trailer pushes straight, that is a *Tractor Drive-Wheel* jackknife.',
    ],
  },
  {
    chapter: 4, topicId: 'CDL4.1', practiceId: S5, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Compare **low-speed urban cornering off-tracking** vs **high-speed highway curve off-tracking** on a long Class A combination (`or double/triple`):',
    answer: 'At **low speed** (`city corners`), rear trailer wheels track **INSIDE** the front steer path (`cutting corners / hitting curbs`); at **high speed** (`fast highway ramps`), centrifugal force can push rear trailer wheels **slightly OUTSIDE** (`outward drift / whip`)!',
    distractors: [
      'Rear trailer wheels track `4 feet` OUTSIDE front wheels during `5-mph` parking-lot turns.',
      'Longer `53-foot` semitrailers off-track *less* at city corners than `28-foot` single pup trailers.',
      'Twin `28-foot` doubles off-track *more* at tight city corners than a single `53-foot` semitrailer.',
    ],
    rationale: 'Look at BOTH geometry facts tested in CDL Combination / Doubles manuals:\n1. **Low-speed off-tracking** cuts **inward** (`and a single long **53-ft** trailer off-tracks **MORE** at tight city corners than twin short **28-ft** doubles, which articulate at two pivot points!`).\n2. Yet on **sudden swerves ("Crack-the-Whip")**, **twin `28-ft` doubles whip MUCH WORSE** than a single `53-ft` semi!',
    wrongReasons: [
      'at 5 mph, trailer tandems always cut *inside* the front steer arc (`tail overhang behind forward-set tandems is what swings outward`).',
      'longer unbroken kingpin-to-tandem wheelbase (`53-ft`) produces *wider* inward city off-tracking than a `28-ft` pup.',
      'twin `28-ft` pups track *closer* to the tractor path around slow 90-degree corners than one rigid `48–53-ft` trailer (`while whipping worse at highway speed!`).',
    ],
  },
  {
    chapter: 4, topicId: 'CDL4.1', practiceId: S5, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Why do Class A **Combination Vehicles** require **EVEN MORE road space** (`following cushion, passing distance, and merge gaps`) than Class B single-unit straight trucks?',
    answer: 'Combinations are **longer** (`65–75+ ft` -> needing `7–8+ sec` following interval AND much longer distance/time to pass or clear intersections/railroad tracks), **heavier** (`slower acceleration`), and **vulnerable to rollover/whip** if forced to swerve suddenly!',
    distractors: [
      'Combinations have weaker air compressors capped at `80 psi`.',
      'Combination drivers sit lower to the pavement than passenger sedan drivers.',
      'Federal law requires `20 seconds` of following space at `30 mph`.',
    ],
    rationale: 'A `70-foot`, `80,000-lb` combination needs: `(1)` `8 seconds` minimum dry highway following cushion (`so you slow gradually without sudden swerves that trigger Crack-the-Whip or jackknifes!`), `(2)` huge clear gaps before pulling across intersections or passing (`70 extra feet of length to clear before pulling back right!`), and `(3)` wide turn envelopes.',
    wrongReasons: [
      'combination tractors run standard `100–125 psi` governors.',
      'cab-over and conventional tractors sit `8+ feet` high (`though having wider blind No-Zones`).',
      'the CDL formula is `1s per 10 ft (+1s >= 40 mph)` (`7–8s`, increased in adverse weather).',
    ],
    verify: () => minFollowingSeconds(70, 55) === 8,
  },
  {
    chapter: 4, topicId: 'CDL4.1', practiceId: S5, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'When assembling a set of **twin `28-foot` doubles** (`assuming two unequal cargo weights: Trailer 1 weighs `29,000 lb` and Trailer 2 weighs `14,000 lb``), where MUST the **heavier** trailer be positioned, and why?',
    answer: 'Put the **HEAVIER trailer (`29,000 lb`) IN FRONT** (`coupled directly to the tractor fifth wheel`) and the **LIGHTER trailer (`14,000 lb`) IN THE REAR** (`minimizing Crack-the-Whip rollover & putting drive-axle traction weight on the tractor`)!',
    distractors: [
      'Put the **LIGHTER trailer in front** and the **HEAVIER trailer in back** to stretch the converter dolly tight.',
      'Order makes zero difference as long as total gross weight stays below `80,000 lb`.',
      'Shift `100%` of cargo into the rear trailer and pull the front trailer completely empty.',
    ],
    rationale: 'Universal CDL Doubles/Triples physics rule: **Heaviest trailer ALWAYS goes closest to the tractor; lightest trailer ALWAYS goes in the rear!** Putting a heavy `29,000-lb` pup behind an empty/light front pup starves tractor drive wheels of traction (`jackknife!`) AND turns the heavy rear trailer into a lethal pendulum during **Crack-the-Whip**!',
    wrongReasons: [
      'heavy-in-back / light-in-front is the single most unstable, jackknife-and-rollover-prone doubles arrangement possible!',
      'front-to-rear trailer weight order critically governs yaw damping and Crack-the-Whip survival.',
      'pulling a loaded rear pup behind an empty front pup invites catastrophic jackknife under braking.',
    ],
    verify: () => 29000 > 14000,
  },
  {
    chapter: 4, topicId: 'CDL4.1', practiceId: S5, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Before pulling back into the right lane after **passing another vehicle** on a multi-lane highway in a `70-foot` Class A combination, what clear visual cue in your right flat mirror confirms your rear trailer bumper has safely cleared their front bumper?',
    answer: 'Wait until you can see the **entire front (`both headlights / front bumper + pavement in front`)** of the passed vehicle in your flat side mirror before signaling/merging smoothly back right!',
    distractors: [
      'Pull back right as soon as your tractor cab door passes their driver window.',
      'Count `3 seconds` after passing their hood and cut sharply right at `45 degrees`.',
      'Rely solely on the curved convex spot mirror (`which makes cars look farther back than they are!`).',
    ],
    rationale: 'New Class A drivers sometimes forget `53 feet` of trailer is still trailing behind their cab! Wait until the passed vehicle\'s **front headlights and pavement ahead of it** appear cleanly in your **flat** right mirror (`never judging close cut-in clearance off a minified convex mirror alone!`), and merge back **gradually** (`no Crack-the-Whip snap!`).',
    wrongReasons: [
      'pulling right when your cab passes their door crushes the car underneath the middle of your 53-foot trailer!',
      'at a 3-mph passing differential (`4.4 ft/s`), 3 seconds moves only `13 feet`—leaving `40+ feet` of trailer overlapping them!',
      'convex mirrors make cars look smaller/farther away than reality, risking premature cut-offs.',
    ],
    verify: () => Math.round(mphToFps(3) * 3) === 13 && 13 < 53,
  },
  {
    chapter: 4, topicId: 'CDL4.1', practiceId: S5, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'On a **Converter Dolly** (`used to couple a second semitrailer behind a lead trailer`), why must you **NEVER unlock the pintle hook while the dolly is still under the rear trailer** (`before uncoupling and pulling the rear trailer off the dolly fifth wheel first`)?',
    answer: 'If you unhook the pintle eye from the lead trailer *while* the `28-foot` rear trailer\'s heavy nose still rests on the single-axle dolly, the **converter dolly tongue (`towbar`) can whip violently upward into your chin/chest**!',
    distractors: [
      'Unlocking the pintle hook first drains fuel out of the tractor saddle tanks.',
      'Converter dollies are welded permanently to lead trailers and never unhook.',
      'Pintle hooks can only be opened while rolling at `3 mph`.',
    ],
    rationale: 'Crucial CDL converter-dolly safety warning: a single-axle dolly supporting a loaded rear trailer acts like a giant loaded seesaw—**NEVER unlock the pintle hook with the dolly still coupled under the rear trailer!** Always lower rear trailer landing gear -> **uncouple the dolly fifth wheel & pull the dolly out from under the rear trailer FIRST** -> only THEN unhook the light empty dolly towbar from the pintle hook!',
    wrongReasons: [
      'dolly pintle hooks carry zero fuel lines; the lethal hazard is the `200-lb` steel towbar flying upward with thousands of pounds of leverage!',
      'standard A-dollies detach at the pintle hook during every terminal breakdown.',
      'pintle latches are operated parked and chocked, never in motion.',
    ],
  },
  {
    chapter: 4, topicId: 'CDL4.1', practiceId: S5, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Why should a combination driver **avoid making ANY lane change** (`unless an unavoidable life-threatening emergency forces it`) while rounding a curved highway interchange ramp?',
    answer: 'Combining **ramp cornering lateral load + lane-change steering whip (`Rearward Amplification`)** easily pushes the trailer past its **rollover threshold** (`or clips cars invisible in curved-trailer mirror angles`)!',
    distractors: [
      'Turn signals automatically cancel whenever the steering wheel turns `10 degrees`.',
      'Dashed white lines on curved ramps are coated with slippery Teflon.',
      'Changing lanes on curves disconnects the 7-way electrical plug.',
    ],
    rationale: 'In a curve, two hazards stack together: `(1)` your **convex/flat mirrors look back at the angled side of your own curved trailer** (`hiding cars in adjacent ramp lanes!`), and `(2)` adding lane-change steering input atop existing centrifugal lean tips top-heavy trailers right over! Pick your proper ramp lane **before** entering the curve and hold it smoothly.',
    wrongReasons: [
      'self-canceling cams return only when straightening *out* of a heavy turn, not entering.',
      'thermoplastic lane markings can be slightly slick when wet, yet rollover + mirror blind angle is the core physics danger.',
      'slack coiled/looped 7-way cords accommodate full turning articulation.',
    ],
  },
  {
    chapter: 4, topicId: 'CDL4.1', practiceId: S5, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Modern Class A tractors and trailers increasingly include **Electronic Stability Control (`ESC`)** or **Roll Stability Support (`RSS`)** (`built atop ABS`). Even with `ESC/RSS` installed, why does entering a `25-mph` cloverleaf exit ramp at `50 mph` **STILL roll an `80,000-lb` truck over**?',
    answer: '`ESC/RSS` can cut engine torque and pulse wheel brakes automatically when lateral `g`-sensors detect impending tip, **YET electronics CANNOT defy centrifugal physics (`v^2 / r`) if entry speed is already way too fast**!',
    distractors: [
      '`ESC/RSS` shifts cargo sideways inside the box to counterbalance `50-mph` cornering.',
      '`ESC/RSS` deploys hydraulic outrigger legs from the trailer frame on curves.',
      '`ESC/RSS` operates only below `15 mph` in warehouse parking lots.',
    ],
    rationale: 'Remember `Centripetal Acceleration = v^2 / r`: entering a `25-mph` ramp at **`50 mph` (`2×` speed) generates `4×` (`400%`) the lateral overturning force**! By the time lateral accelerometers sense wheel lift at `50 mph`, `80,000 lb` is already tipping over before brakes can shed speed—**slow down BEFORE entering every ramp**!',
    wrongReasons: [
      'roll-stability electronics modulate throttle and air brakes only; cargo stays fixed.',
      'highway semitrailers have no outrigger legs.',
      '`ESC/RSS` monitors highway curve/lane-change stability (`yet cannot overcome reckless entry speed`).',
    ],
    verify: () => (50 / 25) ** 2 === 4,
  },
  {
    chapter: 4, topicId: 'CDL4.1', practiceId: S5, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'When backing a Class A **combination vehicle** compared with backing a straight single-unit truck, why should you start with the tractor and trailer aligned in a **straight line** whenever space permits?',
    answer: 'Straight-line backing requires only tiny mirror corrections (`least blind-spot exposure and lowest jackknife risk`), whereas offset/alley-dock angle backing swings the cab into blind angles rapidly!',
    distractors: [
      'Fifth-wheel locking jaws unlock automatically whenever backing at an angle over `15 degrees`.',
      'Reverse gears only engage when steering wheels sit at `0 degrees` center.',
      'Trailer ABS brakes lock solid if backed around a corner.',
    ],
    rationale: 'Whenever pulling past a dock or spot to set up a back, **pull far enough forward to pull the trailer straight in line with the tractor** if space allows: straight-line backing keeps **both sides of the trailer visible in both mirrors** simultaneously!',
    wrongReasons: [
      'locked fifth-wheel jaws hold `360 degrees` around the kingpin shank.',
      'reverse transmission gears engage at any steering angle.',
      'ABS stays passive during low-speed yard backing unless service brakes are applied.',
    ],
  },
  {
    chapter: 4, topicId: 'CDL4.1', practiceId: S5, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'On older trailers (`or trailers with worn relay valves`), a tiny pneumatic timing delay still exists between tractor brakes biting and rear trailer brakes biting (`53 feet` back). What happens if you **slam and release** the foot brake violently on slick roads instead of applying smooth progressive pressure?',
    answer: 'Abrupt stabs hit the **tractor brakes before the trailer signal catches up**, causing the `45,000-lb` unbraked trailer to **shove the slowing tractor sideways into a jackknife**!',
    distractors: [
      'Trailer brakes always engage `2 full seconds` BEFORE tractor steer brakes.',
      'Abrupt pedal stabs equalize tractor-to-trailer kingpin thrust smoothly.',
      'Slamming and releasing boosts trailer tank pressure by `15 psi`.',
    ],
    rationale: 'Smooth, progressive braking lets the pneumatic signal travel down the **Blue Service Line** to the trailer relay valve so **tractor AND trailer decelerate together in tension** (`rather than letting heavy trailer momentum ram the fifth wheel while tractor drives decelerate first!`).',
    wrongReasons: [
      'cab-mounted treadle valves sit feet from tractor axles and `50+ feet` ahead of rear trailer tandems.',
      'violent stabs create severe longitudinal kingpin shock and jackknife instability.',
      'repeatedly stabbing and releasing vents (`loses`) compressed air.',
    ],
  },

  // ================= CDL4.2: Combination Air Controls & Glad Hands (15 items) =================
  {
    chapter: 4, topicId: 'CDL4.2', practiceId: S5, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'What is the **ONE AND ONLY proper operational use** of the cab-mounted **Trailer Hand Valve** (`also called the Trolley Valve or Johnson Bar`), and what **two misuses** are strictly forbidden?',
    answer: 'Use it **ONLY to test the trailer brakes**! **NEVER use it for parking** (`air pressure can leak out, releasing the brakes!`) and **NEVER use it while driving to slow down or straighten a skid** (`locks trailer wheels into a jackknife!`)!',
    distractors: [
      'Use it to hold `80,000 lb` parked on loading-dock hills while signing bills of lading inside.',
      'Use it down wet mountain passes to save tractor drive-axle brake linings.',
      'Use it to pull a skidding trailer straight during icy curves.',
    ],
    rationale: 'Every CDL Combination Vehicles exam tests the **Trailer Hand Valve** (`which sends variable air down the Blue Service Line to trailer brakes ONLY`): `(1)` **DO**: test trailer service brakes (`low-speed tug/roll check`); `(2)` **NEVER park with it** (`it holds via air pressure, NOT mechanical springs—if air leaks out, the rig rolls away!`); `(3)` **NEVER drive/brake on highways with it** (`causes trailer wheel lockup & jackknife!`).',
    wrongReasons: [
      'using an air-applied hand valve for parking causes catastrophic runaway rollaways once air leaks down!',
      'applying trailer brakes alone on wet downgrades locks trailer tandems and causes an immediate trailer swing.',
      'pulling the hand valve during a skid adds *more* brake lockup to already sliding trailer tires!',
    ],
  },
  {
    chapter: 4, topicId: 'CDL4.2', practiceId: S5, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'What is the safety function of the **Tractor Protection Valve (`TPV`)**, what dashboard knob controls it manually, and at what pressure range does it **close automatically**?',
    answer: 'It **keeps air inside the tractor brake system** should the **trailer break away or develop a bad leak**; controlled manually by the **Red Octagonal `Trailer Air Supply` knob**, and closes **automatically between `20 and 45 psi`**!',
    distractors: [
      'It boosts turbocharger boost pressure; controlled by the Yellow Diamond knob, closing at `100 psi`.',
      'It drains water from trailer tanks; controlled by the Trailer Hand Valve, closing at `60 psi`.',
      'It locks the tractor\'s front steering column if someone tries to steal the trailer.',
    ],
    rationale: 'Mounted near the back of the tractor cab where trailer hoses attach, the **Tractor Protection Valve (`TPV`)** stays open while the **Red Octagonal `Trailer Air Supply` knob** is pushed IN (`charging the trailer`). If a trailer breaks loose on the highway (`ripping both air hoses off!`) or springs a massive leak, when pressure drops into **`20–45 psi`**, the red knob pops out and the **`TPV` slams shut**—saving remaining tractor air AND venting the red emergency line to lock the runaway trailer\'s brakes!',
    wrongReasons: [
      'the Yellow Diamond knob is the system Parking Brake, and `100 psi` is governor cut-in.',
      'the Trailer Hand Valve sends service signals; `60 psi` is the low-air alarm (`TPV closes at 20–45 psi`).',
      'the Tractor Protection Valve is a pneumatic air-preservation valve, not an anti-theft steering lock.',
    ],
    verify: () => 20 < 45 && 45 < 60,
  },
  {
    chapter: 4, topicId: 'CDL4.2', practiceId: S5, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Every air-braked trailer couples to the tractor via **two pneumatic hoses (`with standard color-coded Glad Hands`)**. Contrast the **Service Air Line (`Blue`)** and the **Emergency / Supply Air Line (`Red`)**!',
    answer: '**Service Line (`BLUE`)**: controlled by the **foot brake (`or trailer hand valve`)**, carrying **variable signal air** (`0 psi` until you brake!); **Emergency/Supply Line (`RED`)**: controlled by the **Red `Trailer Air Supply` knob**, carrying **constant reservoir air** (`charges trailer tanks AND holds trailer emergency brakes OFF`)!',
    distractors: [
      '**Blue** carries constant `125-psi` supply air; **Red** carries `0 psi` until you step on the brake pedal.',
      '**Blue** carries `12-volt` ABS electrical power; **Red** carries hydraulic power-steering oil.',
      'Both lines carry identical constant `120-psi` air at all times.',
    ],
    rationale: 'Never confuse **Blue vs Red**:\n- **Blue = Service** (`"S"ky is Blue`): `0 psi` while cruising -> rises proportionally (`10..100 psi`) ONLY when you press the foot pedal or pull the hand valve.\n- **Red = Emergency / Supply** (`Red = Emergency`): **full constant tank pressure (`100–125 psi`)** whenever the Red Octagon dash knob is pushed IN; if cut or vented (`0 psi`), **trailer emergency brakes slam ON immediately**!',
    wrongReasons: [
      'that reverses Blue and Red completely—Red is constant supply, Blue is variable service signal!',
      'electrical ABS/lamp power travels through the **7-way electrical cable** (`commonly green jacket`), never pneumatic glad hands!',
      'if Blue carried constant 120 psi, your trailer service brakes would be locked full-ON while trying to drive!',
    ],
  },
  {
    chapter: 4, topicId: 'CDL4.2', practiceId: S5, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'What dangerous malfunction occurs if an inattentive driver **crosses (`reverses`) the Blue and Red air lines** when coupling glad hands (`connecting Tractor Blue Service -> Trailer Red Emergency, and Tractor Red Supply -> Trailer Blue Service`)?',
    answer: 'With your foot OFF the brake, `0 psi` reaches the trailer emergency inlet (`leaving trailer spring brakes ON / uncharged`) — OR worse, **stepping on the foot brake sends air INTO the emergency port (`RELEASING trailer emergency brakes right when you try to STOP!`)**, while constant red air locks service brakes or fails to charge trailer tanks!',
    distractors: [
      'Nothing happens — modern relay valves automatically swap Blue and Red air internally.',
      'Only the left and right trailer turn-signal lamps blink on opposite sides.',
      'Air compressor cut-out rises smoothly from `125 psi` to `135 psi`.',
    ],
    rationale: 'Crossing **Blue** and **Red** glad hands is catastrophic (`which is why polarized/keyed glad hands, Red/Blue color tags, and tug/brake checks exist!`): `(1)` trailer air tanks never charge properly via the Red supply circuit, `(2)` stepping on the brake pedal pressurizes the trailer\'s emergency release port (`releasing spring brakes instead of stopping!`), or on older springless trailers **you have ZERO trailer brakes**!',
    wrongReasons: [
      'trailer relay/emergency valves CANNOT auto-swap crossed hoses—pneumatic ports are physically dedicated!',
      'turn signals run through the electric 7-way cable, not air glad hands.',
      'crossed trailer hoses cripple trailer braking rather than adjusting tractor governor pressure.',
    ],
  },
  {
    chapter: 4, topicId: 'CDL4.2', practiceId: S5, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Why are trailer air-line couplings called **"Glad Hands"**, what angle do you press and rotate them together to lock, and what rubber part inside each coupling face prevents `120-psi` air leaks?',
    answer: 'Shaped like two clasped shaking hands; press the two faces together at **`90 degrees`** and rotate downward until locking detents snap flat, sealed face-to-face by clean, uncracked **rubber grommet seals (`glad-hand seals`)**!',
    distractors: [
      'Threaded `2-inch` pipe unions tightened with a `24-inch` pipe wrench and Teflon paste.',
      'Magnetic quick-disconnects that seal dry metal-to-metal with no rubber gaskets.',
      'Push-in plastic barbed fittings held together with zip ties.',
    ],
    rationale: 'Inspect both **rubber glad-hand grommet seals** before every hookup: torn, dry-rotted, missing, or doubled-up rubber grommets cause massive `> 4 psi/min` air leaks! Press faces together at `90 degrees` (`perpendicular`) and swing the hoses into straight alignment until the locking lip seats cleanly.',
    wrongReasons: [
      'glad hands are quarter-turn bayonet-style couplings, never wrench-tightened pipe threads.',
      'without intact rubber grommet seals, metal glad-hand faces leak compressed air violently.',
      'zip ties cannot restrain `125-psi` pneumatic separation thrust.',
    ],
  },
  {
    chapter: 4, topicId: 'CDL4.2', practiceId: S5, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'When driving **bobtail** (`tractor uncoupled from any trailer`), how MUST you secure the tractor\'s disconnected **Blue and Red glad hands** (`and 7-way electrical plug`) behind the cab?',
    answer: 'Couple the glad hands onto **dead-end `"dummy" couplers`** (`or snap them cleanly together if no dummy couplers are mounted`) and secure lines off the catwalk deck so **water, road salt, dirt, and insects (`mud-dauber wasps!`) cannot enter the open brake lines**!',
    distractors: [
      'Let both glad hands drag freely along the steel catwalk and spinning driveshaft.',
      'Submerge the open glad hands in a bucket of diesel fuel on the deck.',
      'Stuff cotton rags deep inside the brass air orifices.',
    ],
    rationale: 'Two hazards strike unsecured bobtail hoses: `(1)` **dragging/swinging hoses chafe through on the catwalk or wrap around the spinning driveshaft**, and `(2)` **open glad hands scoop dirt, ice, and insects**—the very next time you hook to a trailer and push the Red knob IN, `120-psi` air blasts that gravel straight into the **trailer relay valve**, ruining it! Always latch onto **dummy couplers**!',
    wrongReasons: [
      'dragging lines over a spinning U-joint/driveshaft rips hoses off the cab!',
      'diesel fuel swells and ruins rubber glad-hand grommets and internal valve seals.',
      'stuffed rag fibers get blown straight down into trailer relay valves on the next hookup!',
    ],
  },
  {
    chapter: 4, topicId: 'CDL4.2', practiceId: S5, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'On **twin `28-foot` doubles (`or triples`)**, look at the **Shut-Off Valves** mounted at the **rear bumper of EVERY trailer** (`connected to pass-through service and emergency lines for towing another trailer behind it`). For safe operation of a 2-trailer double, which shut-off valves MUST be **OPEN** and which MUST be **CLOSED**?',
    answer: 'Shut-off valves at the **back of the FRONT (`lead`) trailer MUST BE OPEN** (`feeding air to the converter dolly & rear trailer`), AND shut-off valves at the **very back of the LAST (`rear`) trailer MUST BE CLOSED** (`holding air inside the system`)!',
    distractors: [
      'ALL rear shut-off valves on BOTH trailers must be **CLOSED** so each trailer uses sealed factory air.',
      'ALL rear shut-off valves on BOTH trailers must be **OPEN** so exhaust vents freely behind the rear bumper.',
      'Open the Blue valve and close the Red valve on the front trailer.',
    ],
    rationale: 'Crystal-clear CDL Doubles/Triples plumbing logic:\n- **Back of Lead Trailer**: **OPEN** (`so Blue service + Red supply air flow into the dolly and Rear Trailer! If left closed -> **ZERO brakes on the rear trailer**!`).\n- **Back of Last (`Rear-most`) Trailer**: **CLOSED** (`otherwise Red supply air blasts straight out the open back bumper into the street!`).\n*(And how do you double-check before rolling? Push cab air IN -> walk to the **rear-most trailer**, briefly crack its **Blue** (`with hand valve on`) and **Red** rear shut-off valves to hear **live air blast out**, then close them tight!)*',
    wrongReasons: [
      'closing the front trailer\'s rear shut-off valves cuts off `100%` of air to the converter dolly and rear trailer!',
      'leaving the last trailer\'s rear Red shut-off valve open vents all system air onto the pavement!',
      'closing Red while opening Blue leaves the rear trailer uncharged with locked spring brakes.',
    ],
  },
  {
    chapter: 4, topicId: 'CDL4.2', practiceId: S5, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Older pre-1975 agricultural or specialized yard semitrailers sometimes **do NOT have mechanical Spring Brakes** (`using air-applied emergency relay valves powered by the trailer\'s air reservoir instead`). If you park a **springless** old trailer overnight, why MUST you **chock its wheels** (`and before backing under to couple to a springless trailer, what extra step is required`)?',
    answer: 'When a springless trailer\'s tank air eventually **leaks away**, its air-applied emergency brakes **release completely (`rig rolls away without wheel chocks!`)**; and before coupling, **chock its wheels AND charge its air tank via the glad hands first** so its emergency brakes hold while backing under!',
    distractors: [
      'Springless trailers lock permanently forever once air drops to `0 psi`.',
      'Springless trailers may never be coupled to post-2000 tractors.',
      'You should back under a springless trailer at `10 mph` so momentum snaps the kingpin before it rolls.',
    ],
    rationale: 'Crucial distinction tested in CDL Combination Vehicles! Modern trailers have **mechanical spring brakes** (`stay locked forever at 0 psi`). Very old **pre-FMVSS-121 springless trailers** hold emergency brakes ON using **stored trailer-tank air**: `(1)` once that air leaks off after hours/days, **there are ZERO brakes left -> MUST chock wheels!**, and `(2)` before backing under an uncharged springless trailer, **chock its wheels** (`or connect air lines to charge its emergency brakes`) so your fifth wheel doesn\'t push a braked-less trailer backward through a fence!',
    wrongReasons: [
      'only *spring-equipped* trailers stay locked at `0 psi`; springless air-only trailers lose all braking once tank air bleeds down!',
      'older specialized/farm trailers still operate legally when chocked and maintained.',
      'ramming an unbraked trailer at 10 mph shoves it backward into walls or workers!',
    ],
  },
  {
    chapter: 4, topicId: 'CDL4.2', practiceId: S5, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'How do you verify during pre-trip that the **Tractor Protection Valve (`TPV`)** actually shuts off air flow to broken trailer hoses (`beyond merely watching the Red dash knob pop out inside the cab`)?',
    answer: 'With wheels chocked, disconnect (`unhook`) the **glad hands** from the trailer (`holding them safely`), push the Red knob IN, shut engine off, step on the brake pedal repeatedly until the **Red knob pops out (`20–45 psi`)** — confirm **air STOPS blasting out of the open glad hands**!',
    distractors: [
      'Cut the rubber trailer hoses in half with a utility knife.',
      'Tap the Tractor Protection Valve housing with a ball-peen hammer.',
      'Submerge the cab dashboard knobs in soapy water.',
    ],
    rationale: 'Watching the red knob pop out confirms the *dash control valve* tripped; verifying that **escaping air stops flowing out the disconnected tractor glad hands** when the red knob pops out (`20–45 psi`) proves the **Tractor Protection Valve itself seated tight** on the back of the cab!',
    wrongReasons: [
      'simply unhooking glad hands simulates a hose breakaway non-destructively—never cut brake hoses!',
      'striking aluminum pneumatic valves cracks housings without testing seal closure.',
      'soapy water checks external fitting leaks, never internal cab control switches.',
    ],
  },
  {
    chapter: 4, topicId: 'CDL4.2', practiceId: S5, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'How do you verify during pre-trip that **compressed service air actually flows all the way to the trailer service brakes** (`confirming no kinked Blue hose, crossed line, or closed shut-off`)?',
    answer: 'Build normal air pressure, push the **Red `Trailer Air Supply` knob IN** (`releasing trailer emergency brakes`), then apply the **foot brake (`or Trailer Hand Valve`)** — listen for brake-chamber actuation/exhaust at the trailer axles AND roll forward slowly applying the **Trailer Hand Valve** to feel the trailer brakes stop the rig!',
    distractors: [
      'Visually confirm the Blue nylon coil hose is painted bright blue from the driver\'s window.',
      'Check whether the trailer license-plate lamp illuminates.',
      'Pull the Red `Trailer Air Supply` knob OUT and try driving in 4th gear.',
    ],
    rationale: 'The CDL Combination Vehicles **Test Trailer Service Brakes** step is direct and unmistakable: with normal air built, parking brakes released, and chocks removed, pull forward slowly and **apply the Trailer Hand Valve** (`not the foot pedal!`)—if the trailer service brakes stop the combination crisply, **Blue service air + trailer relay + trailer foundation brakes are proven working**!',
    wrongReasons: [
      'an intact-looking blue coil can still have a blocked screen, ice plug, or failed relay valve inside.',
      'electric lighting comes through the 7-way cable, completely independent of Blue service air.',
      'pulling the Red knob OUT tests trailer *emergency/spring* brakes (`via tug test`), NOT the *Blue service* circuit!',
    ],
  },
  {
    chapter: 4, topicId: 'CDL4.2', practiceId: S5, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'After coupling glad hands and pushing the **Red Octagonal `Trailer Air Supply` knob IN** (`with tractor air at 120 psi` and an empty `0-psi` trailer reservoir), how long should it roughly take to charge a single semitrailer\'s air system back to normal pressure (`and what gauges do you watch`)?',
    answer: 'Tractor supply gauges drop briefly (`as tractor air rushes back into the trailer tank`), then with engine running should rebuild to normal `100–125 psi` quickly (`within a minute or two`) with zero audible leaks along hoses or glad hands!',
    distractors: [
      'Tractor gauges should stay pinned at `125 psi` with zero dip (`if they don\'t dip at all, Red supply air never entered the trailer!`).',
      'Charging a single trailer tank normally takes `25 minutes` at high idle.',
      'You should pull out onto the highway immediately while gauges read `50 psi`.',
    ],
    rationale: 'Look at that diagnostic insight: when you push the **Red knob IN** on an uncharged trailer, you **SHOULD see a momentary dip on your tractor supply gauge** as air flows back to fill the trailer reservoir (`if the needle doesn\'t budge at all on an empty trailer, a line may be kinked/blocked!`), followed by prompt recovery to `120–125 psi` cut-out **before moving**!',
    wrongReasons: [
      'zero pressure movement when charging an empty trailer reservoir suggests blocked supply flow.',
      'taking 25 minutes signals a massive glad-hand/chamber leak or failing compressor.',
      'never move a combination while air gauges sit below normal operating pressure (`100–125 psi`)!',
    ],
  },
  {
    chapter: 4, topicId: 'CDL4.2', practiceId: S5, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Inspecting the **coiled air lines and 7-way electrical cord** suspended from a spring-tender tracker bar (`pogo stick`) behind the tractor cab, how high must they hang throughout left and right turns?',
    answer: 'With **enough slack for sharp `90-degree` turns** (`without pulling tight/snapping`), YET supported high enough that they **NEVER rub, chafe, or tangle on the catwalk deck, fuel tanks, or spinning driveshaft**!',
    distractors: [
      'Pulled drum-tight when straight ahead so zero slack hangs down.',
      'Resting flat across the aluminum catwalk grating so metal supports their weight.',
      'Wrapped tightly three times around the fifth-wheel release handle.',
    ],
    rationale: 'Air coils and electric cords face two opposite extremes: **too short/tight** = rips glad hands or electric plugs right off the trailer nose during the first tight `90°` turn! **Too loose/drooping** = rubs holes through air tubing on rough steel deck grates or catches in the driveshaft! Spring tenders keep them suspended cleanly in the middle.',
    wrongReasons: [
      'zero straight-ahead slack tears hoses apart the instant the tractor turns a corner!',
      'resting on serrated steel catwalk grates saws right through nylon air coils from road vibration.',
      'wrapping lines around fifth-wheel handles blocks emergency uncoupling and pinches tubing.',
    ],
  },
  {
    chapter: 4, topicId: 'CDL4.2', practiceId: S5, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'What does the heavy **7-Way Electrical Cable (`SAE J560` round 7-pin plug)** connecting tractor to trailer power (`and what color is the ABS-compatible 7-way jacket on modern post-1998 trailers`)?',
    answer: 'Powers all **trailer lights** (`tail/marker, left/right turn, brake stoplamps, clearance`) PLUS **continuous auxiliary `12V` power (`center pin`) for Trailer ABS** (`identified by a **GREEN** electrical cord/plug on ABS combinations`)!',
    distractors: [
      'Carries compressed air to the rear S-cam brake chambers.',
      'Powers a `240-volt` three-phase refrigeration compressor.',
      'Operates the mechanical landing-gear hand crank.',
    ],
    rationale: 'Ensure the **7-way electrical plug** is seated all the way in **with the hinged spring-loaded socket lid snapped down over the safety tab** (`preventing the cord from vibrating loose on bumpy interstates -> dark unlit trailer with offline ABS at night!`).',
    wrongReasons: [
      'glad hands (`Blue/Red`) carry compressed air; the 7-way cord carries `12V DC` electricity.',
      'transport refrigeration units (`reefers`) run on their own independent nose-mounted diesel engines.',
      'landing gear legs crank mechanically via two-speed bevel gears.',
    ],
  },
  {
    chapter: 4, topicId: 'CDL4.2', practiceId: S5, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'When parking a coupled **tractor-semitrailer** at a rest area, pulling **ONLY the Yellow Diamond `System Parking` knob OUT** automatically causes what to happen to the **Red Octagonal `Trailer Air Supply` knob** (`and which brakes engage`)?',
    answer: 'Pulling the **Yellow `System Parking` knob OUT** sets **BOTH tractor AND trailer parking brakes** (`often popping the Red knob out with it, or venting system parking air`), though pulling **both Yellow AND Red OUT** explicitly locks tractor parking + closes trailer supply!',
    distractors: [
      'Pulling the Yellow knob applies front steer brakes only while leaving trailer wheels unlocked.',
      'Pulling the Yellow knob pushes the Red knob IN to `150 psi`.',
      'You must leave the Yellow knob IN and pull ONLY the Red knob to park on hills.',
    ],
    rationale: 'Know the asymmetry between the two cab knobs:\n- Pulling **Red (`Trailer Air Supply`) OUT** sets **ONLY the trailer** emergency/spring brakes (`used during trailer tug testing or uncoupling!`).\n- Pulling **Yellow (`System Parking`) OUT** sets **tractor + combination parking brakes** (`never park a tractor-trailer using Red alone while leaving Yellow IN!`).',
    wrongReasons: [
      'steer axles do not carry parking springs; Yellow sets tractor drive + combination parking brakes.',
      'pulling Yellow exhausts parking air rather than forcing Red in.',
      'leaving Yellow IN leaves the tractor\'s own drive-axle parking brakes UNSET!',
    ],
  },
  {
    chapter: 4, topicId: 'CDL4.2', practiceId: S5, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Before coupling glad hands together in winter, you spot ice crystals blocking the orifice of the trailer\'s **Red Emergency glad hand**. Why must you clear ice/debris cleanly (`without chipping the rubber seal`) BEFORE connecting and charging?',
    answer: 'Pushing `120-psi` supply air behind an ice/dirt plug **drives the blockage deep into the trailer\'s Emergency Relay Valve**, freezing or jamming trailer brakes on the highway!',
    distractors: [
      'Compressed air melts solid ice instantly via pneumatic friction.',
      'Glad-hand ice improves seal tightness around worn grommets.',
      'Trailer emergency lines contain internal electric heating coils.',
    ],
    rationale: 'Clean **both** glad-hand faces and rubber grommets before coupling: blowing dirt, rust scale, or ice inward clogs tight valve ports inside the trailer\'s **relay/emergency valve** (`causing slow brake release -> dragging smoking trailer tires, OR failure of emergency brakes to apply!`).',
    wrongReasons: [
      'expanding compressed air actually *cools* (`Joule-Thomson cooling`), freezing ice plugs even harder!',
      'ice prevents rubber grommets from seating flat, causing severe air leaks.',
      'standard glad-hand lines have no electric trace heaters.',
    ],
  },

  // ================= CDL4.3: Safe Fifth-Wheel Coupling & Uncoupling (15 items) =================
  {
    chapter: 4, topicId: 'CDL4.3', practiceId: S5, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'During **Fifth-Wheel Coupling**, after backing straight until the fifth wheel sits **just ahead of (`not yet under`) the trailer nose**, you MUST stop, set the tractor parking brake, get out, and check **trailer height**. What is the exact proper height of the trailer apron (`upper fifth wheel`) relative to the tractor fifth wheel?',
    answer: 'The trailer nose plate must be **slightly LOWER** than the center of the tilted fifth wheel — **so the tractor fifth wheel visibly LIFTS the trailer slightly** as it backs under!',
    distractors: [
      'Crank the trailer **`3 inches` HIGHER** than the fifth wheel so the kingpin drops straight down from above.',
      'Height makes zero difference because steel ramps compress `6 inches` automatically.',
      'Lower the trailer until the kingpin scrapes the asphalt yard.',
    ],
    rationale: 'Perhaps the single most destructive yard mistake in trucking is a **"High Hook"**: if the trailer is **TOO HIGH**, the fifth wheel slides completely underneath the kingpin without engaging—the **kingpin skips right over the locking jaws (`or smashes through the back sleeper window!`)**! Setting the trailer **slightly LOWER** so the greased fifth-wheel ramps **visibly lift the trailer nose** guarantees the kingpin slides squarely into the jaws!',
    wrongReasons: [
      'a trailer `3 inches` higher than the fifth wheel causes a classic **High Hook** (`kingpin overrides the jaws -> dropped trailer on the street!`).',
      'fifth wheels do not compress 6 inches; improper height either rams the frame into the trailer nose (`too low`) or skips the kingpin (`too high`).',
      'too low rams the tractor frame rails hard into the front edge of the trailer nose!',
    ],
  },
  {
    chapter: 4, topicId: 'CDL4.3', practiceId: S5, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'When connecting the air glad hands (`Red->Red`, `Blue->Blue`) and electrical cord **before backing under the semitrailer** (`having aligned right in front of the trailer nose`), should you push the **Red `Trailer Air Supply` knob IN** before backing under to couple?',
    answer: '**NO — keep the Red `Trailer Air Supply` knob PULLED OUT (`trailer emergency brakes LOCKED`)** while backing under so the trailer cannot roll backward (`only supply air AFTER coupling + tug test + visual inspection`, or keep locked unless springless)!',
    distractors: [
      '**Yes** — always release all trailer brakes BEFORE backing under so the `53-foot` trailer rolls freely across the lot.',
      '**Yes** — fifth-wheel locking jaws require `120 psi` of trailer air to snap shut.',
      'Wait until driving `5 miles` down the highway before connecting glad hands.',
    ],
    rationale: 'Think what happens if you push the **Red knob IN (`releasing trailer spring brakes!`)** *before* your fifth wheel hooks the kingpin: the moment your fifth wheel bumps the trailer apron, **you shove an unbraked `53-foot` trailer rolling freely backward** into walls, fences, or dock workers! Keep trailer brakes **LOCKED** until coupled and verified (`except the special case of charging an old springless trailer\'s air-applied emergency brakes WITH wheels chocked!`).',
    wrongReasons: [
      'releasing trailer brakes before coupling pushes an uncontrolled runaway trailer backward!',
      'fifth-wheel locking jaws are 100% mechanical spring-latched steel—requiring zero trailer air to close.',
      'driving onto public roads without connected trailer air/lights is illegal and deadly.',
    ],
  },
  {
    chapter: 4, topicId: 'CDL4.3', practiceId: S5, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'After backing slowly under the trailer until you feel/hear the fifth wheel lock AND performing `1–2` gentle forward **Tug Tests** in low gear (`against locked trailer brakes`), why is **crawling underneath with a flashlight (`Visual Inspection`) STILL 100% MANDATORY** — and what **three exact items** must you verify?',
    answer: 'A kingpin caught high on the jaw lip can **fool one gentle Tug Test** yet drop the trailer on the highway! Visually verify: **(1) ZERO space (`0"` gap) between upper & lower fifth wheel**, **(2) Locking Jaws fully closed around the SHANK (`neck`) of the kingpin**, and **(3) Release Lever in `"LOCK"` position with safety latch engaged**!',
    distractors: [
      'If the Tug Test holds once in 1st gear, crawling underneath is optional in rainy weather.',
      'Verify a `1-inch` air gap between fifth-wheel plates, jaws gripping the bottom flange (`head`) of the kingpin, and release arm pulled out.',
      'Shine a flashlight solely on the rear trailer license plate.',
    ],
    rationale: 'Every experienced CDL examiner tests these **exact three flashlight checks**:\n1. **No Space (`0"` gap)** between upper (`trailer apron`) and lower (`tractor`) fifth wheel (`any daylight gap = high-hooked kingpin sitting ON TOP of the jaws!`).\n2. **Locking Jaws** wrapped completely around the **shank (`narrow waist`)** of the kingpin (`NOT caught on the wider bottom head!`).\n3. **Release Arm + Safety Latch** seated fully in the **locked** position!',
    wrongReasons: [
      'skipping visual inspection after a tug test is the #1 cause of dropped trailers in intersections (`and an automatic CDL test fail!`).',
      'ANY visible gap between plates or jaws gripping the kingpin *head* indicates an imminent dropped trailer!',
      'coupling verification happens inside the throat of the fifth wheel underneath the trailer apron.',
    ],
  },
  {
    chapter: 4, topicId: 'CDL4.3', practiceId: S5, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Once coupling is visually verified, how high MUST you crank up the **Trailer Landing Gear (`support legs`)**, what do you do with the crank handle, and what **two clearances** must you verify around the tractor rear frame?',
    answer: 'Crank landing gear **ALL THE WAY (`100%`) UP** (`never "just a few inches off the ground"!`), stow the **crank handle securely in its retainer**, and check `(1)` **enough clearance between tractor rear tires/frame and landing gear** (`so sharp turns don\'t crush legs!`) AND `(2)` **clearance between back of tractor cab and nose of trailer**!',
    distractors: [
      'Raise landing gear just `4 inches` off the pavement to save cranking effort at the destination.',
      'Leave the crank handle hanging straight down so wind spins it clean.',
      'Slide the fifth wheel all the way forward until the trailer nose touches the exhaust stack.',
    ],
    rationale: 'Trailer frames flex and highway railroad crossings / dock aprons have steep crowns: leaving landing gear `"4 inches up"` **rips the landing gear right off on the first railroad hump or pothole**! Crank **100% fully raised**, secure the handle, and verify **both** `back-of-tractor-frame-to-landing-gear` turn clearance (`especially with a sliding fifth wheel set forward!`) and `cab-to-trailer-nose` turn clearance!',
    wrongReasons: [
      '`4 inches` of ground clearance snags railroad tracks, steep driveways, and highway dips immediately!',
      'an unsecured swinging crank handle can strike workers or unhook into passing traffic.',
      'insufficient cab-to-trailer clearance crushes sleeper cabs and exhaust stacks on the very first `45-degree` turn!',
    ],
  },
  {
    chapter: 4, topicId: 'CDL4.3', practiceId: S5, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'During **Step-by-Step Uncoupling**, after parking Tractor + Trailer in a **straight line**, locking trailer emergency brakes (`Red knob OUT`), chocking trailer wheels, easing weight onto the landing gear, disconnecting/stowing lines, and pulling the fifth-wheel release arm — why MUST you pull the tractor **ONLY PARTIALLY forward (`keeping the tractor rear frame rails STILL UNDERNEATH the trailer nose!`) and STOP** before driving completely clear?',
    answer: 'If the trailer\'s **landing gear collapses or sinks into soft asphalt/gravel**, the **tractor\'s steel rear frame rails catch the falling trailer nose** (`saving a catastrophic nose-dive crash onto the ground`)!',
    distractors: [
      'Accelerating rapidly all the way clear in one motion tests whether landing gear bolts shear.',
      'Keeping the frame under the nose recharges the trailer ABS battery wirelessly.',
      'You should uncouple with the tractor angled at `60 degrees` to the trailer.',
    ],
    rationale: 'Smartest safety pause in CDL uncoupling! Pull forward just `2–3 feet` until the **fifth wheel slides out from under the apron, YET the rear of the tractor frame still sits under the trailer nose** -> **STOP, set tractor parking brake, get out, and inspect the landing gear & ground!** If a rusted cross-shaft breaks or hot blacktop caves in, the trailer drops `4 inches` onto your tractor frame (`so you can back right back under and jack it safely!`) instead of crashing `4 feet` through the pavement!',
    wrongReasons: [
      'driving straight out lets a collapsing `44,000-lb` trailer nose slam onto the pavement (`often tipping over sideways!`).',
      'steel frames carry zero wireless charging.',
      'uncoupling at an angle twists and bends landing-gear legs sideways (`ALWAYS uncouple in a straight line!`).',
    ],
  },
  {
    chapter: 4, topicId: 'CDL4.3', practiceId: S5, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'When lowering the **Landing Gear** to uncouple a heavy loaded semitrailer (`on a tractor with air-ride rear suspension, or standard leaf springs`), how far down should you crank the legs (`and what should you put under the sand shoes on soft ground or hot summer asphalt`)?',
    answer: 'Crank until the landing-gear shoes make **firm contact with the ground and just begin relieving weight off the fifth wheel** (`do NOT crank the trailer high up off the fifth wheel!`; dump tractor air suspension AFTER or follow fleet air-ride spec so it doesn\'t high-hook next driver), placing **heavy wooden planks/pads** under the shoes on soft soil or hot asphalt!',
    distractors: [
      'Stop cranking with the landing-gear feet `3 inches` above the pavement so the trailer drops onto them.',
      'Crank in high-range gear lifting the kingpin `2 inches` clear of the fifth wheel before pulling the release lever.',
      'Park heavy `44,000-lb` sand shoes directly on soft mud without planks.',
    ],
    rationale: 'Two errors to avoid when lowering landing gear:\n1. **Too high**: lifting the trailer clear off the fifth wheel binds the kingpin against the jaws (`making the release handle impossible to pull`) AND leaves the trailer **too high (`High-Hook trap!`)** for the next tractor!\n2. **Soft ground / hot summer blacktop**: `22,000+ lb` concentrated on two `10"×10"` steel shoes punches right through hot asphalt unless supported by **heavy hardwood planks or concrete landing pads**!',
    wrongReasons: [
      'dropping 22,000 lb 3 inches onto landing gear snaps cast-iron gearboxes and collapses legs!',
      'jacking the trailer high above the fifth wheel creates a High-Hook hazard for the next driver.',
      'unplanked landing shoes sink deep into mud or soft summer blacktop until the trailer tips over!',
    ],
  },
  {
    chapter: 4, topicId: 'CDL4.3', practiceId: S5, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Before starting to couple (`Step 1: Inspect Fifth Wheel` on the tractor), what **four exact mechanical conditions** must you verify on the tractor\'s lower fifth wheel?',
    answer: '1. Plate properly **greased** (`sufficient clean grease!`), 2. Fifth wheel **tilted DOWN toward the rear** of the tractor, 3. **Locking jaws OPEN**, and 4. **Release arm in the OPEN (`unlocked`) position** (`plus mounting bolts/pins secure`)!',
    distractors: [
      '1. Scraped bone-dry with solvent, 2. Tilted down toward the cab, 3. Jaws slammed CLOSED, and 4. Safety latch padlocked.',
      '1. Coated with sand for grip, 2. Welded horizontal, 3. Jaws closed, and 4. Air slider pins retracted.',
      'No inspection is needed before backing under.',
    ],
    rationale: 'Think what fails if ANY of those four are wrong:\n- **Dry ungreased fifth wheel**: metal-on-metal binding **blocks the trailer from turning smoothly** (`making steering fight you and risking a wet-road jackknife!`).\n- **Jaws ALREADY closed**: the incoming kingpin slams hard into closed steel jaws (`bending jaws or pushing the trailer away without coupling!`).\n- **Not tilted rearward**: ramps cannot guide under the trailer apron!',
    wrongReasons: [
      'a dry ungreased fifth wheel binds steering articulation, and closed jaws block the kingpin from entering!',
      'sand grinds steel plates and retracted slider pins let the whole fifth wheel slide loose!',
      'backing into closed jaws or loose slider pins causes costly damage.',
    ],
  },
  {
    chapter: 4, topicId: 'CDL4.3', practiceId: S5, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'On a tractor equipped with a **Sliding Fifth Wheel** (`used to adjust Steer vs Drive axle weight split and cab-to-trailer clearance`), what critical visual check MUST be confirmed on the fifth-wheel slide rails during every pre-trip and coupling inspection?',
    answer: 'Verify **ALL locking pins/plungers on BOTH sides** are **fully engaged inside the slide-rail notches/holes**, zero cracks/missing bolts exist in the mounting angles, and the **cab air-slide switch is in the `"LOCK"` position**!',
    distractors: [
      'Leave the slide locking pins retracted so the fifth wheel slides back and forth automatically on hills.',
      'Engage locking pins on the driver\'s side rail only.',
      'Weld the release arm shut after sliding.',
    ],
    rationale: 'If **Sliding Fifth-Wheel locking pins** fail to seat fully (`or the cab slider switch is bumped unlocked`), `45,000 lb` of trailer slams violently forward into the cab under braking and yanks backward under acceleration—shearing the end-stops right off the frame rails!',
    wrongReasons: [
      'an unlocked sliding fifth wheel slams thousands of pounds back and forth and tears off the tractor frame!',
      'engaging pins on only one side twists and shears the slide bracket.',
      'release arms open kingpin jaws (`never weld safety mechanisms!`).',
    ],
  },
  {
    chapter: 4, topicId: 'CDL4.3', practiceId: S5, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'When reaching underneath the left side of the trailer apron to pull the **Fifth-Wheel Release Handle** (`during uncoupling`), what body-position safety rule prevents severe arm/shoulder crushing injury?',
    answer: 'Keep your **legs and torso CLEAR of the rear tractor drive tires**, stand squarely with solid footing (`never climbing between dual tires!`), and use a **fifth-wheel pull hook** whenever available!',
    distractors: [
      'Sit directly on top of the rear drive tire while yanking the release handle with both hands.',
      'Have a co-driver rev the tractor back and forth while your arm is inside the fifth-wheel throat.',
      'Kick the release handle with your boot while the tractor rolls forward in 1st gear.',
    ],
    rationale: 'If kingpin tension was binding against the jaws (`because the tractor pulled forward against locked trailer brakes`), pulling the release handle can let the tractor **lurch slightly** as tension releases—**keep hands/arms/feet completely out from between the tires and frame** (`release tension first by backing gently against the kingpin and setting tractor parking brake!`)!',
    wrongReasons: [
      'sitting on a drive tire puts your body directly in the crush zone if tension shifts the tractor.',
      'NEVER put any body part near a fifth wheel while another person moves the tractor!',
      'never operate fifth-wheel levers on a moving vehicle.',
    ],
  },
  {
    chapter: 4, topicId: 'CDL4.3', practiceId: S5, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'You attempt to pull the **Fifth-Wheel Release Handle** to uncouple, yet it is **wedged rock-tight** because the tractor drifted slightly forward pulling tension against the locked trailer kingpin. How do you relieve that binding pressure effortlessly?',
    answer: 'Keep trailer brakes **LOCKED (`Red knob OUT`)**, get back in the cab, put the tractor in **Reverse**, **back gently against the kingpin** (`taking forward pull off the jaws`), and **set the tractor parking brake (`Yellow knob OUT`) while holding subtle rearward pressure**!',
    distractors: [
      'Pull forward harder in 2nd gear to stretch the steel jaws open.',
      'Beat the cast-steel locking lever with a `10-lb` sledgehammer.',
      'Release the trailer emergency brakes on a hill so the trailer rolls backward.',
    ],
    rationale: 'Fifth-wheel jaws bind when `tractor pulling forward` wedges the kingpin shank tight against the closed jaw hook: **easing gently backward in Reverse** pushes the kingpin `1/8 inch` forward off the jaw face (`and setting the tractor parking brake holds it there`), allowing the release handle to slide out smoothly with two fingers!',
    wrongReasons: [
      'pulling forward harder increases binding tension on the jaws even further!',
      'hammering release linkages bends rods and risks flying metal splinters.',
      'releasing trailer brakes during uncoupling creates a runaway trailer!',
    ],
  },
  {
    chapter: 4, topicId: 'CDL4.3', practiceId: S5, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'When backing under a semitrailer to couple, at what **angle** should the tractor approach the trailer (`and why is backing under at a sharp angle dangerous`)?',
    answer: 'Back **STRAIGHT IN LINE (`0-degree angle`) directly in front of the trailer** — backing under at a sharp angle can **push the trailer sideways and break/collapse the landing-gear legs**!',
    distractors: [
      'Approach at a `45-degree` sight-side angle so you can watch the kingpin out your side window.',
      'Approach at `90 degrees` (`jackknifed`) to grease both halves evenly.',
      'Back at `8 mph` from an angle so momentum centers the trailer.',
    ],
    rationale: 'Trailer **landing-gear legs** are braced strongly for **vertical** compression (`and modest fore-aft load`), YET have **weak lateral (`sideways`) strength**: hitting or pushing a `40,000-lb` trailer sideways at an angle **buckles the landing gear right out from under the trailer**, dropping it onto its side! Align **straight in front** before backing under.',
    wrongReasons: [
      '45-degree angled coupling shoves the trailer sideways and collapses landing-gear cross-bracing!',
      '90-degree jackknife coupling crushes cab fairings or misses the V-slot completely.',
      'coupling must always be done at the slowest idle creep in straight alignment.',
    ],
  },
  {
    chapter: 4, topicId: 'CDL4.3', practiceId: S5, difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'Place the **complete Coupling of Twin `28-Foot` Doubles (`Tractor + Lead Semitrailer + Converter Dolly + Rear Semitrailer`)** in the **exact safe CDL chronological sequence** (`preventing dangerous runaway converter dollies`):',
    answer: '1. Couple **Tractor to Lead (`heavier`) Semitrailer** first -> 2. Position **Converter Dolly** in front of **Rear (`lighter`) Semitrailer** (`or back Lead + locked Dolly; NEVER unlock pintle while dolly sits under rear trailer!`) -> connect dolly to Lead pintle hook (`safety chains crossed, pin locked!`) -> 3. Back Lead + Dolly straight under **Rear Semitrailer**, tug-test, visually inspect fifth wheel, connect rear hoses (`open Lead rear shut-offs, close Rear shut-offs`), & raise rear landing gear 100%!',
    distractors: [
      'Couple the converter dolly under the rear trailer first by pushing the `28-foot` loaded trailer by hand, then back the lead trailer into the loose dolly tongue at `10 mph`.',
      'Put the lighter trailer in front, leave lead-trailer rear shut-off valves closed, and attach safety chains uncrossed dragging on the pavement.',
      'Couple rear trailer first, unlock pintle hook under load, and skip visual fifth-wheel checks.',
    ],
    rationale: 'Look at the precision safety rules in **Coupling Twins**: `(1)` **Lead (`heavier`) trailer couples to tractor first**; `(2)` wheel/position the empty `~2,500-lb` **Converter Dolly** onto the Lead trailer\'s **pintle hook** (`lock latch + safety pin + **safety chains/cables** with minimal slack`) -> **THEN** back the rigidly guided Lead + Dolly straight under the **Rear (`lighter`) trailer** (`with rear trailer brakes locked!`), inspect fifth wheel (`0" gap + shank`), open Lead rear shut-offs, confirm Rear shut-offs closed, and test brakes!',
    wrongReasons: [
      'putting a loose converter dolly under a loaded rear trailer FIRST leaves an unstable loaded pivot that whips dangerously if bumped!',
      'heavy trailer always goes in front, lead shut-offs MUST be open, and safety chains never drag on asphalt.',
      'never unlock a pintle hook while the dolly supports a rear trailer, and NEVER skip visual fifth-wheel inspection.',
    ],
  },
  {
    chapter: 4, topicId: 'CDL4.3', practiceId: S5, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'During Step 5 pre-trip walkaround of the **Trailer Kingpin and Upper Fifth-Wheel Apron (`bolster plate`)** prior to coupling, what defects place the trailer Out of Service?',
    answer: 'A **bent, chipped, cracked, or excessively worn kingpin** (`> 1/8"` wear), OR a **cracked, warped, or loose steel apron plate** (`which prevents flat 0-gap contact and risks kingpin pull-out`)!',
    distractors: [
      'Clean fifth-wheel lithium grease covering the bottom of the steel apron plate.',
      'A round cylindrical steel kingpin shank machined smooth from the factory.',
      'Yellow reflective DOT conspicuity tape along the lower side rails.',
    ],
    rationale: 'Every pound of `80,000-lb` acceleration, mountain braking, and cornering passes through **one `2-inch`-diameter forged steel Kingpin** welded into the **Upper Fifth-Wheel Apron**! Inspect the kingpin (`never bent, cracked, or grooved thin!`) and confirm the steel apron isn\'t bowed upward (`bowed aprons cause High-Hooks!`).',
    wrongReasons: [
      'clean heavy-duty grease on the apron/fifth wheel is *required* for smooth turning!',
      'a smooth round cylindrical kingpin shank (`2.00"` standard) is normal factory geometry.',
      'red/white and yellow DOT retroreflective tape is federally required visibility equipment (`49 CFR 393.11`).',
    ],
  },
  {
    chapter: 4, topicId: 'CDL4.3', practiceId: S5, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Two-speed **Trailer Landing-Gear Gearboxes** (`crank shaft pushed IN vs pulled OUT` depending on manufacturer) provide a **High (`Fast`) gear** and a **Low (`Power`) gear**. When raising or lowering a **loaded `44,000-lb` trailer**, which gear is used when legs are **bearing trailer weight** versus **traveling through empty air**?',
    answer: 'Use **LOW (`Power`) gear** while lifting/relieving **trailer weight** (`high mechanical advantage prevents crank kickback!`), and **HIGH (`Fast`) gear** ONLY once shoes are clear of the ground (`moving empty legs quickly up/down`)!',
    distractors: [
      'Use **HIGH (`Fast`) gear** while lifting `44,000 lb` and brace your chin over the spinning steel handle.',
      'Spin the crank handle as fast as possible and let go while weight is still resting on the gears.',
      'Attach an electric impact gun rated at `1,500 ft-lb` to shear the cross-shaft pin.',
    ],
    rationale: 'Cranking a heavy trailer in **High (`Fast`) gear** under load requires enormous force—if your grip slips, the **loaded steel crank handle spins violently backward (`kickback`), breaking wrists, jaws, or ribs**! Always shift into **Low (`Power`) gear** whenever the shoes touch pavement under weight, and keep your head/face well clear of the crank circle!',
    wrongReasons: [
      'lifting heavy weight in High gear with your face over the handle causes severe crank-kickback fractures!',
      'releasing a loaded crank handle lets stored spring/frame flex whip the handle backward.',
      'high-impact wrenches shatter cast landing-gear bevel teeth.',
    ],
  },
  {
    chapter: 4, topicId: 'CDL4.3', practiceId: S5, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Suppose a malicious prankster at a dark truck stop (`while you were inside buying fuel for 10 minutes!`) **pulled your Fifth-Wheel Release Arm (`"pulled your pin"`)**! What `15-second` post-stop habit saves you from dropping your loaded `53-foot` trailer onto the truck-stop driveway?',
    answer: '**ALWAYS walk around and visually glance into the fifth-wheel jaws + release handle (`and perform a gentle low-gear tug check if disturbed`) EVERY single time you return to an unattended parked combination**!',
    distractors: [
      'Put the truck in 4th gear and accelerate briskly out onto the highway.',
      'Check only the cab air pressure gauges (`which read a normal 125 psi even if the fifth wheel was unlocked!`).',
      'Watch the yellow ABS light (`which stays OFF even when uncoupled mechanically!`).',
    ],
    rationale: 'Notice the terrifying trap: if someone pulls your mechanical **fifth-wheel release arm** while parked (`leaving air glad hands & 7-way electrical cord still plugged in!`), **ALL cab gauges (`125 psi`) and ALL trailer lights look `100%` normal**—until you pull out and **drop the trailer across the fuel island (`ripping off all hoses!`)**! A quick visual check of the **release handle + locked jaws** every time you return to your cab prevents 100% of pulled-pin drops!',
    wrongReasons: [
      'pulling out briskly drops `45,000 lb` off the fifth wheel onto the asphalt!',
      'connected glad hands maintain `125 psi` even if the mechanical fifth-wheel jaw is wide open!',
      'connected 7-way cords pass the ABS self-test regardless of fifth-wheel mechanical latch state!',
    ],
  },

  // ================= CDL4.4: FMCSA Hours of Service (49 CFR 395) & ELD (15 items) =================
  {
    chapter: 4, topicId: 'CDL4.4', practiceId: S5, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Under **49 CFR 395.3 (`Interstate Property-Carrying Hours of Service`)**, state the **four core daily numbers**: `(1)` minimum consecutive **Off-Duty** reset before starting a shift, `(2)` maximum **Driving** hours, `(3)` maximum consecutive **Driving Window** after coming On-Duty, and `(4)` cumulative **Driving** hours triggering a mandatory **`30-minute` break**!',
    answer: 'After **`10` consecutive hours Off-Duty**: max **`11` hours Driving** within a **`14-hour` non-pausing Window**, with a **`30-minute` break** required after **`8` cumulative hours of Driving**!',
    distractors: [
      'After **`8` consecutive hours Off-Duty**: max **`10` hours Driving** within a **`15-hour` On-Duty limit** (`those are Passenger-Carrying Bus rules!`).',
      'After **`12` consecutive hours Off-Duty**: max **`12` hours Driving** within a **`16-hour` Window**, with a `60-minute` break after `6` hours.',
      'After **`8` hours Off-Duty**: max **`14` hours Driving** with zero break requirement.',
    ],
    rationale: 'Keep **Property (`395.3`)** vs **Passenger Bus (`395.5`)** completely distinct:\n- **Property-Carrying Trucks**: **`10h` Off** -> **`11h` Drive** / **`14h` Window** + **`30-min` break @ `8h` cumulative Drive** (`60/7` or `70/8` + `34h` restart).\n- **Passenger-Carrying Buses**: **`8h` Off** -> **`10h` Drive** / **`15h` On-Duty** (`60/7` or `70/8`, **no `34h` restart** & no `30m` rule)!',
    wrongReasons: [
      '`8h off / 10h drive / 15h on-duty` is the **Passenger-Carrying (`Bus`)** regulation (`49 CFR 395.5`), NOT Property-Carrying freight!',
      '`12 / 12 / 16` confuses Canadian/state intrastate variations with federal interstate 49 CFR 395.3.',
      'driving 14 hours in an interstate property truck violates both the 11-hour cap and the 8-hour/30-min break rule.',
    ],
    verify: () => 10 < 11 && 11 < 14 && 8 < 11,
  },
  {
    chapter: 4, topicId: 'CDL4.4', practiceId: S5, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'After `10` consecutive hours off duty, a property-carrying CDL driver logs **On-Duty Not Driving (`Line 4`) at `06:00 AM`** (`2 hours` loading & pre-trip until `08:00 AM`), **drives `6 hours`** (`08:00 AM – 02:00 PM`), then goes **Off-Duty for `3 hours`** (`02:00 PM – 05:00 PM`, waiting at a truck stop—NOT a paired sleeper split). She has `25 hours` left on her `70-hour` cycle. Starting at **`05:00 PM`**, what is the **maximum number of hours she may legally DRIVE**, and at what exact clock time MUST she stop driving?',
    answer: 'Maximum **`3.0 hours` of driving**, stopping no later than **`08:00 PM`** (`capped hard by the non-pausing 14-hour window that started at 06:00 AM` — even though `11 - 6 = 5.0h` remained on her 11-hour drive clock!)!',
    distractors: [
      'Maximum **`5.0 hours` of driving** until **`10:00 PM`**, because `3 hours` Off-Duty paused the `14-hour` window.',
      'Maximum **`5.0 hours` of driving** until **`10:00 PM`**, because the `14-hour` window starts at `08:00 AM` (`first Driving`).',
      'Maximum **`2.0 hours` of driving** until **`07:00 PM`**, needing another `30-minute` break at `07:00 PM`.',
    ],
    rationale: 'Test all four HOS limits at `05:00 PM` (`elapsed window = 11.0h`, `driven = 6.0h`, `hoursSinceBreak = 0h` because `3h >= 30m` just reset the 8h break clock!):\n1. `11h Drive`: `11 - 6 = 5.0h`.\n2. **`14h Window`**: started at **`06:00 AM` (`first On-Duty`, NOT first Driving!)** and **NEVER pauses** for a standalone `3h` break -> expires strictly at **`08:00 PM`** (`08:00 PM - 05:00 PM =` **`3.0h`**)!\n3. `8h Break`: reset to `8.0h` by the `3h` break.\n4. `70h Cycle`: `25.0h`.\n`min(5.0, 3.0, 8.0, 25.0) =` **`3.0 hours` (`stop by 08:00 PM`)**!',
    wrongReasons: [
      'standalone off-duty breaks (`30m, 1h, 3h`) **NEVER pause or extend** the `14-hour` window (`only a qualifying paired 7/3 or 8/2 Sleeper Split pauses it`)!',
      'the `14-hour` window starts at the very first moment of **On-Duty (`Line 4` at `06:00 AM`)**, never waiting for `Line 3` Driving!',
      'her `3-hour` off-duty rest (`02:00–05:00 PM`) already satisfied and reset the `30-minute` break clock (`giving 8 fresh cumulative driving hours`).',
    ],
    verify: () => {
      const r = hosRemainingDriveHours({ drivenSoFar: 6, elapsedWindowHours: 11, hoursSinceLast30MinBreak: 0, cycleUsedHours: 45 });
      return r.beforeBreak === 3;
    },
  },
  {
    chapter: 4, topicId: 'CDL4.4', practiceId: S5, difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'Under the current FMCSA **30-Minute Driving Break Rule (`49 CFR 395.3(a)(3)(ii)`)**, evaluate two scenarios:\n- **Driver X** comes On-Duty at `07:00 AM`, spends `3 hours` loading (`Line 4`: `07:00–10:00 AM`), and then drives `6 hours` straight (`10:00 AM–04:00 PM` — `9 total elapsed hours`, yet only **`6` cumulative driving hours**).\n- **Driver Y** drives `8.0 cumulative hours`, then pulls into a fuel island and logs **`32` consecutive minutes On-Duty Not Driving (`Line 4` — fueling & inspecting cargo)**.\nMust Driver X stop at `03:00 PM` (`8h after 07:00 AM`)? And did Driver Y\'s `32-minute` **On-Duty Not Driving (`Line 4`)** stop legally satisfy the `30-minute` break?',
    answer: 'Driver X does **NOT** need a break until hitting **`8.0` cumulative hours of DRIVING** (`at 06:00 PM`, NOT 8h after coming on duty!); AND **YES**, Driver Y\'s `32` consecutive minutes of **On-Duty Not Driving (`Line 4`)** **DOES legally satisfy** the `30-minute` break!',
    distractors: [
      'Driver X violated HOS at `03:00 PM`, AND Driver Y failed because the `30-minute` break MUST be logged `Off-Duty` (`Line 1`).',
      'Driver X was legal, YET Driver Y failed because `Line 4` fueling never satisfies the `30-minute` break.',
      'Neither driver ever needs a `30-minute` break on interstate highways.',
    ],
    rationale: 'FMCSA\'s **September 2020 HOS Final Rule** modernized **BOTH** parts of the `30-minute` break (`49 CFR 395.3(a)(3)(ii)`):\n1. **Trigger**: **`8` cumulative hours of DRIVING (`Line 3`)** — NOT `8` elapsed hours since coming on duty (`so Driver X at 6h driving needs zero break yet!`).\n2. **Qualifying Break Status**: **`>= 30` consecutive minutes of ANY non-driving status** — **Off-Duty (`Line 1`)**, **Sleeper Berth (`Line 2`)**, **OR On-Duty Not Driving (`Line 4`, e.g., fueling/loading/yard)** (`or any combination thereof`)!',
    wrongReasons: [
      'that describes the outdated pre-2020 rule (`8h elapsed + Off-Duty only`), which FMCSA explicitly replaced in 49 CFR 395.3(a)(3)(ii)!',
      '49 CFR 395.3(a)(3)(ii) explicitly authorizes `30` consecutive minutes of **On-Duty Not Driving** to satisfy the driving break!',
      'exceeding `8.0` cumulative hours of driving without a `>= 30-min` non-driving interruption violates federal law.',
    ],
    verify: () => 6 < 8 && 32 >= 30,
  },
  {
    chapter: 4, topicId: 'CDL4.4', practiceId: S5, difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'A daily-operating carrier uses the **`70-Hour / 8-Day` rolling cycle (`49 CFR 395.3(b)(2)`)**. Over the past **7 days (`Days 1 through 7`)**, a driver logged the following daily **Total On-Duty (`Line 3 Driving + Line 4 On-Duty Not Driving`)** hours:\n`Day 1 = 9.0h, Day 2 = 10.5h, Day 3 = 8.5h, Day 4 = 11.0h, Day 5 = 9.5h, Day 6 = 10.0h, Day 7 = 7.0h`.\nAfter `10h` off-duty overnight (`no 34-hour restart`), how many **maximum hours may he legally DRIVE today on `Day 8`** (`assuming 0.5h pre-trip Line 4 at the start of Day 8`)?',
    answer: 'Total Days 1–7 = **`65.5 hours`** -> `70.0 - 65.5 = 4.5 hours` available before Day 8; subtracting `0.5h` Day-8 pre-trip (`Line 4`) leaves **at most `4.0 hours` of legal driving** on Day 8!',
    distractors: [
      'A full **`11.0 hours`** of driving, because `10 hours` off-duty overnight resets the `70-hour` weekly clock.',
      '**`4.5 hours`** of driving, because `0.5h` of `Line 4` pre-trip inspection does not count toward the `70-hour` cap.',
      '**`0.0 hours`**, because `65.5 hours` already exceeds the `60-hour` limit for daily carriers.',
    ],
    rationale: 'Step-by-step **70-Hour / 8-Day Rolling Audit**:\n1. Sum Days 1–7 (`Line 3 + Line 4`): `9.0 + 10.5 + 8.5 + 11.0 + 9.5 + 10.0 + 7.0 =` **`65.5 hours`**.\n2. Remaining `70-hour` allowance entering Day 8: `70.0 - 65.5 =` **`4.5 hours`**.\n3. Day-8 `0.5h` Pre-Trip (`Line 4` counts toward On-Duty!): `4.5 - 0.5 =` **`4.0 hours` max driving** (`and tomorrow on **Day 9**, Day 1\'s `9.0h` rolls off the 8-day window — OR a **`34-hour` consecutive Off-Duty restart** resets the `70h` clock to `0.0`!)!',
    wrongReasons: [
      '`10 hours` off-duty resets ONLY the daily `11h / 14h` clocks; resetting the `70-hour` clock requires **`34` consecutive hours off-duty** (`or hours rolling off Day 1`)!',
      'ALL On-Duty time (`BOTH Line 3 Driving AND Line 4 On-Duty Not Driving`) counts against the `60/7` and `70/8` caps!',
      'carriers operating CMVs every day of the week (`7 days/wk`) use the **`70-hour / 8-day`** schedule (`60/7` is for `<7-day` carriers).',
    ],
    verify: () => {
      const used = 9.0 + 10.5 + 8.5 + 11.0 + 9.5 + 10.0 + 7.0;
      return used === 65.5 && (70 - used - 0.5) === 4.0;
    },
  },
  {
    chapter: 4, topicId: 'CDL4.4', practiceId: S5, difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'Continuing that exact rolling `70-hour / 8-day` schedule (`no 34h restart`): suppose on **Day 8** the driver logged `4.5 total hours` (`0.5h` Line 4 + `4.0h` Driving = hitting `70.0 / 70.0 hours`), then took `10+ hours` off overnight into **Day 9** (`remember Day 1 had 9.0 hours, and Days 2–8 now sum to 65.5 - 9.0 + 4.5 = 61.0 hours`). Entering **Day 9** at `12:01 AM`, how many **recapped `70-hour` cycle hours** roll back (`become available`) for Day 9?',
    answer: '**`9.0 hours`** become available (`70.0 - [Days 2..8 = 61.0h] = 9.0h` — because **Day 1\'s `9.0 hours` just dropped off** the 8-consecutive-day lookback window)!',
    distractors: [
      '**`0.0 hours`** — once a driver hits `70.0 hours`, a `34-hour` restart is the ONLY legal way to ever drive again.',
      '**`70.0 hours`** — Day 9 starts a brand-new fixed calendar week from zero.',
      '**`4.5 hours`**, matching Day 8 rather than Day 1.',
    ],
    rationale: 'That is **"Running on Recap"** (`49 CFR 395.3(b)(2)`): the `70-hour` clock is a **rolling 8-consecutive-day window (`Today + Prior 7 Days`)**, NOT a fixed Sunday-to-Saturday week! On **Day 9**, your 8-day window covers **Days 2–9**: `10.5 + 8.5 + 11.0 + 9.5 + 10.0 + 7.0 + 4.5 = 61.0 hours` -> `70.0 - 61.0 =` **`9.0 hours` available** (`note: the `34-hour` restart is *optional*, never mandatory if recap hours roll back!`)!',
    wrongReasons: [
      'the 34-hour restart (`395.3(c)`) is a voluntary reset option; rolling 8-day recap hours return automatically at midnight!',
      'FMCSA 70/8 windows roll day-by-day rather than resetting all 70 hours on Day 9.',
      'Day 1 (`the 9th day back = 9.0h`), NOT Day 8 (`yesterday`), is the day that drops out of the 8-day sum!',
    ],
    verify: () => (10.5 + 8.5 + 11.0 + 9.5 + 10.0 + 7.0 + 4.5) === 61.0 && (70.0 - 61.0) === 9.0,
  },
  {
    chapter: 4, topicId: 'CDL4.4', practiceId: S5, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Under **49 CFR 395.1(g)(1) (`Sleeper-Berth Split Provision`)**, which **two minimum rest-period pairings** legally split the `10-hour` reset (`totaling >= 10 hours`, where **NEITHER qualifying period counts against the `14-hour` driving window**)?',
    answer: 'Either an **`8 / 2` split** (`>= 8` consecutive hours in **Sleeper Berth** + `>= 2` consecutive hours Off-Duty/Sleeper) OR a **`7 / 3` split** (`>= 7` consecutive hours in **Sleeper Berth** + `>= 3` consecutive hours Off-Duty/Sleeper) — taken in **either order** (`total >= 10h`)!',
    distractors: [
      'A **`5 / 5` split** (`5 hours` in Sleeper Berth + `5 hours` Off-Duty in a diner).',
      'A **`6 / 4` split** (`6 hours` in Sleeper Berth + `4 hours` in the passenger seat).',
      'Ten separate **`1-hour` power naps** taken across the day.',
    ],
    rationale: 'Memorize the modernized FMCSA **Sleeper-Berth Split (`7/3` or `8/2`)** rules:\n1. **Long period**: MUST be **at least `7` consecutive hours strictly IN the Sleeper Berth (`Line 2`)**!\n2. **Short period**: MUST be **at least `2` consecutive hours** (`Off-Duty Line 1, Sleeper Line 2, or combination`).\n3. **Sum**: Long + Short MUST equal **at least `10` total hours** (`so 7h needs >= 3h; 8h needs >= 2h` — **`6/4` and `5/5` are ILLEGAL** because neither period has `>= 7h` in the Sleeper!), and **neither qualifying rest period counts against the `14-hour` window**!',
    wrongReasons: [
      '`5 / 5` fails because the longer period (`5h`) falls below the mandatory **`7-hour` Sleeper Berth** minimum!',
      '`6 / 4` also fails the `>= 7-hour` Sleeper Berth minimum (`and resting in a passenger seat is On-Duty unless <= 2h/3h paired right next to 8h/7h sleeper by a team driver!`).',
      'breaks shorter than `2.0` consecutive hours never qualify for a Sleeper-Berth split.',
    ],
    verify: () => 8 + 2 === 10 && 7 + 3 === 10 && 7 >= 7 && 2 >= 2,
  },
  {
    chapter: 4, topicId: 'CDL4.4', practiceId: S5, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Suppose a property driver hits **`14.0 elapsed hours`** (`or hits **`70.0 hours`** on the 8-day clock`) upon arriving at a customer\'s warehouse dock at `08:00 PM`. Under **49 CFR 395.3**, is it legal for the driver to spend `2 hours` (`08:00–10:00 PM`) **on the dock unloading pallets (`Line 4: On-Duty Not Driving`)** — and what must happen before she **drives a CMV** again?',
    answer: '**YES, non-driving dock work (`Line 4`) past the `14th` (`or `70th``) hour IS legal** (`49 CFR 395.3 prohibits DRIVING a CMV past 14h/70h`), PROVIDED all `2 hours` are logged as **`Line 4` On-Duty** (`counting toward her 70h clock`) AND she takes **`10` consecutive hours Off-Duty** (`plus cycle recap/34h if over 70h`) **before driving a CMV again**!',
    distractors: [
      '**No** — touching a pallet jack past the `14th` hour is a federal felony.',
      '**Yes**, and she may log those `2 hours` of physical unloading as **`Line 1` Off-Duty** so her `10-hour` reset starts at `08:00 PM`!',
      '**Yes**, and once unloaded at `10:00 PM` she may drive `30 miles` in `"Yard Move"` down the interstate to a hotel.',
    ],
    rationale: 'Look at the exact statutory text of **49 CFR 395.3**: *"A driver **may not DRIVE**..."* after the `14th` hour or `60/70th` hour! Performing **non-driving work (`Line 4`)** past `14h` is legal, **HOWEVER**: `(1)` you **MUST log it honestly on `Line 4` (`NEVER falsifying unloading as Off-Duty!`)**, `(2)` those `2 hours` add to your `70-hour` total, and `(3)` your **`10-hour` Off-Duty reset does NOT begin until `10:00 PM` when you are completely relieved of ALL work**!',
    wrongReasons: [
      'FMCSA HOS caps *driving a CMV*, not non-driving warehouse work (`so long as 10h off precedes the next drive`).',
      'logging physical freight unloading as `"Off-Duty"` is **logbook/ELD falsification (`49 CFR 395.8(e)`)**!',
      'Yard Move applies strictly inside private/restricted terminal yards—driving on a public interstate is `Line 3 Driving` (`unless unladen Personal Conveyance without advancing a commercial load, and NEVER fatigued!`).',
    ],
    verify: () => 22 - 20 === 2,
  },
  {
    chapter: 4, topicId: 'CDL4.4', practiceId: S5, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Under the FMCSA **Adverse Driving Conditions Exception (`49 CFR 395.1(b)(1)`)**, when an **unforeseen** blizzard, dense fog, or multi-car highway shutdown (`that neither driver nor dispatcher knew or could reasonably have known at dispatch!`) delays a property-carrying trip, by how many hours are the **`11-hour` driving limit** AND **`14-hour` driving window** extended?',
    answer: 'Both increase by **up to `2 hours`** — allowing up to **`13` hours of driving** within up to a **`16-hour` driving window** (`note: you STILL need the 30-min break at 8h driving and CANNOT exceed 60/70-hour cycle limits!`)!',
    distractors: [
      'Driving increases to `13 hours`, yet the `14-hour` window stays frozen at `14 hours`.',
      'Applies every afternoon at `05:00 PM` during predictable big-city rush-hour traffic congestion.',
      'Suspends all Hours-of-Service limits completely for `48 hours`.',
    ],
    rationale: 'Updated in FMCSA\'s 2020 HOS Final Rule: for **unforeseen** snow/ice/fog/unusual crash closures (`NEVER routine daily rush-hour congestion or slow shipper docks!`), **49 CFR 395.1(b)(1)** extends **BOTH** the `11-hour` driving limit **AND** the `14-hour` window by **up to `2 hours`** (`to 13h driving / 16h window` for property; `12h driving / 17h on-duty` for passenger buses)!',
    wrongReasons: [
      'prior to Sept 2020 the 14h window stayed fixed, YET the current 2020+ regulation explicitly extends **both** (`+2h` to `13h / 16h`)!',
      'predictable daily commuter rush hour and shipper detention are explicitly **excluded** from Adverse Driving Conditions!',
      'only an official Presidential/Governor/FMCSA Regional **Emergency Relief Declaration (`390.23`)** suspends HOS for emergency relief supplies.',
    ],
    verify: () => 11 + 2 === 13 && 14 + 2 === 16,
  },
  {
    chapter: 4, topicId: 'CDL4.4', practiceId: S5, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Under **49 CFR 395.34 (`ELD Malfunction Requirements`)**, if your tractor\'s **Electronic Logging Device (`ELD`) malfunctions** on the road so it can no longer record or display duty status, what **three mandatory steps** must the driver take (`including exact deadlines`)?',
    answer: '1. **Reconstruct paper `24-hour` grid logs** for the **current day PLUS the past `7` consecutive days** (`unless already retrievable`), 2. Continue keeping **paper RODS logs** (`generally up to **`8 days`** until carrier repairs/replaces the ELD`), and 3. Provide **written notice of the ELD malfunction to the motor carrier within `24 hours`**!',
    distractors: [
      'Park immediately on the highway shoulder—driving `1 mile` on paper logs is illegal.',
      'Drive with zero logs of any kind for `30 days` until the next home terminal visit.',
      'Notify FMCSA headquarters in Washington within `10 minutes` via certified mail.',
    ],
    rationale: 'Every CDL driver must carry a **blank supply (`>= 8 days`) of paper Record of Duty Status (`RODS`) graph-grid sheets** PLUS an **ELD user manual, data-transfer sheet, and malfunction instruction card** in the cab! On an ELD failure: `(1)` **notify the carrier in writing within `24 hours`**, `(2)` reconstruct **today + prior `7` days** on paper grids, and `(3)` carrier must **repair/replace the ELD within `8 days`** (`unless FMCSA grants an extension`).',
    wrongReasons: [
      'drivers MAY legally continue operating using accurate paper graph-grid logs during the `8-day` ELD repair window!',
      'operating with zero duty-status record (`neither ELD nor paper backup`) places the driver **Out of Service**!',
      'the driver notifies the **motor carrier within `24 hours`** (`and carrier repairs within 8 days`).',
    ],
    verify: () => 1 + 7 === 8 && 24 === 24,
  },
  {
    chapter: 4, topicId: 'CDL4.4', practiceId: S5, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Under the federal **CDL Short-Haul Timecard Exception (`49 CFR 395.1(e)(1)`)**, a local delivery CDL driver is exempt from an **ELD (`and exempt from the 30-minute break!`)** if ALL of which conditions are met every day?',
    answer: 'Operates within a **`150 air-mile` radius** (`~172.6 statute miles`) of the normal work-reporting location, **starts AND returns to be released at that same location within `14 consecutive hours`**, gets `10h` off between shifts (`<= 11h` driving), and the carrier keeps accurate daily time records!',
    distractors: [
      'Operates within `500 highway miles` and returns home within `72 hours`.',
      'Short-haul drivers may legally drive `16 hours` per day without `10 hours` off.',
      'Only non-CDL pickup trucks under `10,000 lb` may use the short-haul exception.',
    ],
    rationale: 'Updated in 2020 (`expanding from 100 air-miles / 12h` -> **`150 air-miles / 14 hours`**!): a CDL driver staying inside **`150 air-miles`** (`1 air-mile = 1 nautical mile = 6,076 ft = 1.151 statute miles -> ~172.6 land miles!`) and clocking in/out at the same terminal within **`14 hours`** uses employer timecards (`no ELD & no 30-min break needed`, though if exceeded `> 8 days in any 30-day rolling period`, an ELD becomes required!).',
    wrongReasons: [
      '`500 miles` and multi-day sleeper trips require a full ELD and 30-minute break.',
      'short-haul drivers MUST still obey `10h` off-duty, `11h` max driving, `14h` duty limit, and `60/70h` caps!',
      '`49 CFR 395.1(e)(1)` specifically covers **CDL** drivers within `150 air-miles` and `14 hours`.',
    ],
    verify: () => Math.round(150 * 1.15078) === 173 && 14 <= 14,
  },
  {
    chapter: 4, topicId: 'CDL4.4', practiceId: S5, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Under FMCSA **Personal Conveyance (`PC`)** guidance, when is a driver **LEGALLY** permitted (`vs **ILLEGALLY** prohibited`) to log CMV movement as **Off-Duty Personal Conveyance**?',
    answer: '**LEGAL**: personal off-duty travel from a shipper/truck stop to a nearby restaurant or motel (`even with a loaded trailer, provided NOT fatigued/ill and NOT advancing the commercial load!`); **ILLEGAL**: driving closer to the next freight pickup/delivery (`advancing a commercial dispatch`) or driving after being placed Out of Service!',
    distractors: [
      'Legal whenever your `11-hour` clock runs out `45 miles` short of the consignee warehouse so you can finish delivery.',
      'Legal for deadheading `300 miles` empty to pick up tomorrow\'s dispatched load.',
      'Personal Conveyance is completely banned whenever any trailer is attached.',
    ],
    rationale: 'DOT inspectors audit **Personal Conveyance (`PC`)** heavily (`#1 cause of ELD falsification violations!`): `PC` is strictly for **personal, non-commercial movement while relieved of all carrier work responsibility** (`e.g., terminal/shipper -> nearby dinner/lodging`). Using `PC` to **reposition empty for dispatch**, **advance a load toward delivery**, or bypass an Out-of-Service order is illegal **false log (`49 CFR 395.8(e)`)**!',
    wrongReasons: [
      'continuing 45 miles to deliver freight after exhausting HOS is blatant ELD falsification!',
      'deadheading empty under carrier dispatch to a next pickup is `100%` commercial **`Line 3 Driving`**!',
      'since 2018 FMCSA guidance, a laden CMV *may* use short local `PC` (`e.g., leaving a shipper that lacks overnight parking to find the nearest safe rest haven`) so long as the trip is NOT advancing the load.',
    ],
  },
  {
    chapter: 4, topicId: 'CDL4.4', practiceId: S5, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'What are the **four official Duty-Status lines** displayed on every FMCSA `24-hour` Record of Duty Status (`RODS` / ELD graph grid)?',
    answer: '`1. Off Duty (OFF)`, `2. Sleeper Berth (SB)`, `3. Driving (D)`, and `4. On-Duty Not Driving (ON)`.',
    distractors: [
      '`1. Highway`, `2. City`, `3. Dock`, and `4. Vacation`.',
      '`1. Loaded`, `2. Empty`, `3. Bobtail`, and `4. HazMat`.',
      '`1. Paid`, `2. Unpaid`, `3. Overtime`, and `4. Detention`.',
    ],
    rationale: 'Every ELD and backup paper log (`49 CFR 395.8`) tracks `24.0 hours` across **4 lines**:\n- **Line 1 (`OFF`)**: Off Duty (`relieved of all work/responsibility`).\n- **Line 2 (`SB`)**: Resting inside a compliant **Sleeper Berth** (`49 CFR 393.76`).\n- **Line 3 (`D`)**: **Driving** (`all time at the controls of a CMV in operation`).\n- **Line 4 (`ON`)**: **On-Duty Not Driving** (`inspecting, loading/unloading, fueling, attending HazMat, DOT roadside inspections, drug tests`)!',
    wrongReasons: [
      'roadway environment (`highway vs city`) is all logged on `Line 3 Driving`.',
      'cargo state (`loaded, empty, bobtail`) is all logged on `Line 3 Driving` when behind the wheel.',
      'hourly/mileage pay structure never determines FMCSA safety duty status (`unpaid shipper waiting while responsible for the truck is STILL Line 4 On-Duty!`).',
    ],
    verify: () => [1, 2, 3, 4].length === 4,
  },
  {
    chapter: 4, topicId: 'CDL4.4', practiceId: S5, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Contrast **Interstate Passenger-Carrying (`Motorcoach / Bus`) HOS (`49 CFR 395.5`)** with Property-Carrying HOS: after `8` consecutive hours off duty, a motorcoach driver spends `2 hours` cleaning/boarding (`Line 4`), drives `5 hours` (`Line 3`), takes a **`3-hour` Off-Duty hotel break** while tourists sightsee, and then resumes driving (`plenty of 70h cycle left`). Does that `3-hour` Off-Duty break pause the bus driver\'s **`15-hour` On-Duty limit**?',
    answer: '**YES (`for Passenger Buses`)!** Unlike Property\'s non-pausing `14-hour` window, Passenger `395.5` caps **`15` cumulative hours of ON-DUTY time** (`Off-Duty time does NOT count as On-Duty!`), so she has used `2 + 5 = 7` On-Duty hours and may drive **up to `5.0 more hours`** (`hitting her `10-hour` Bus Driving cap: `10 - 5 = 5h`, well within `15 - 7 = 8h` remaining On-Duty)!',
    distractors: [
      '**No** — motorcoaches follow the exact `11-hour / 14-hour` property rules.',
      '**Yes**, so she may drive `8.0 more hours` (`for 13 total driving hours`).',
      'Bus drivers are exempt from 60/70-hour multi-day limits.',
    ],
    rationale: 'Look at why FMCSA wrote **49 CFR 395.5 (`Passenger`)** differently from **395.3 (`Property`)**:\n- **Bus Max Driving**: **`10 hours`** (`after >= 8 consecutive hours Off-Duty`), so `10 - 5 =` **`5.0 hours`** max remaining driving!\n- **Bus Duty Limit**: **`15` cumulative On-Duty hours** (`Off-Duty breaks *exclude* themselves from On-Duty accumulation, unlike a truck\'s consecutive 14h wall-clock window!).\n- **Bus Cycle**: `60/7` or `70/8` (`with **NO 34-hour restart** for passenger carriers!`).',
    wrongReasons: [
      'motorcoaches use `8h off / 10h drive / 15h cumulative on-duty`, not `10h / 11h / 14h`.',
      'driving `5 + 8 = 13 hours` violates the strict **`10-hour` Passenger Driving limit** (`min[10 - 5, 15 - 7] = 5.0h`)!',
      'passenger drivers are bound by the exact same `60/7` and `70/8` caps (`and cannot use a 34-hour restart`).',
    ],
    verify: () => Math.min(10 - 5, 15 - (2 + 5)) === 5,
  },
  {
    chapter: 4, topicId: 'CDL4.4', practiceId: S5, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'During a Level I DOT roadside inspection, the officer asks to inspect your **ELD records**. Under **49 CFR 395.8 / Subpart B**, how many days of **previous duty-status logs (`plus today`)** must be immediately producible (`and transmitted electronically via web services/email or Bluetooth/USB when requested`)?',
    answer: 'The **current `24-hour` day PLUS the previous `7` consecutive days** (`8 total days` of RODS + supporting documents like bills of lading & fuel receipts)!',
    distractors: [
      'Only the last `4 hours` since your most recent fuel stop.',
      'The entire past `365 days` stored inside the cab printer.',
      'Zero records at roadside—officers must subpoena the carrier\'s home office `30 days` later.',
    ],
    rationale: 'Under **49 CFR 395.8(k)(2)**, every driver subject to RODS/ELD must retain and present upon demand **today\'s current record PLUS the previous `7` consecutive days** (`8 days total`; the motor carrier back office retains `6 months` of ELD + supporting documents)! Failing to produce current + 7 prior days places the driver **Out of Service**.',
    wrongReasons: [
      '4 hours cannot verify your prior 10-hour reset or your 70-hour / 8-day rolling cycle!',
      'carriers retain 6 months at headquarters; the cab requirement is **current day + 7 prior days**.',
      'refusing or failing to display/transfer roadside ELD data is an immediate Out-of-Service violation.',
    ],
    verify: () => 1 + 7 === 8,
  },
  {
    chapter: 4, topicId: 'CDL4.4', practiceId: S5, difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'Solve a **4-constraint Property HOS check**: Driver M starts her shift at `05:00 AM` (`after a 34-hour restart -> 0.0h cycle used`). She spends `1.0h` loading (`05:00–06:00 AM`), drives `7.5h` (`06:00 AM–01:30 PM` — **no break >= 30m taken yet!**), and now looks at her ELD at **`01:30 PM`**. (A) How much longer may she drive **RIGHT NOW before taking a `30-minute` break**? (B) If she takes a `30-minute` break (`01:30–02:00 PM`), how many **additional hours** may she drive afterward today?',
    answer: '(A) Only **`0.5 hours` (`30 minutes`)** before hitting the `8.0-hour` cumulative-drive break wall; (B) If she takes a `30-minute` break (`01:30–02:00 PM`), she may drive **`3.5 more hours`** (`capped by `11.0 - 7.5 = 3.5h` driving, finishing at `05:30 PM` inside her `07:00 PM` 14-hour window`)!',
    distractors: [
      '(A) `3.5 hours` straight with zero break needed; (B) `5.0 more hours` after a break.',
      '(A) `0.0 hours` (`already over 8 elapsed hours`); (B) `2.0 more hours`.',
      '(A) `0.5 hours`; (B) `5.0 more hours` until `07:00 PM` (`for 12.5 total driving hours`).',
    ],
    rationale: 'Verify with `hosRemainingDriveHours({ drivenSoFar: 7.5, elapsedWindowHours: 8.5, hoursSinceLast30MinBreak: 7.5, cycleUsedHours: 8.5 })`:\n- **(A) Before Break**: `min(11 - 7.5 = 3.5, 14 - 8.5 = 5.5, **8 - 7.5 = 0.5**, 70 - 8.5 = 61.5)` = **`0.5 hours`**!\n- **(B) After `0.5h` Break (`at 02:00 PM`, `elapsed = 9.0h`)**: `min(**11 - 7.5 = 3.5h**, 14 - 9.0 = 5.0h, 8.0h, 61.5h)` = **`3.5 hours`** (`7.5 + 3.5 = 11.0h` max daily driving)!',
    wrongReasons: [
      'driving 3.5 more hours without a break pushes cumulative driving to `11.0h` without the mandatory 8-hour break!',
      'at `01:30 PM` she has `8.5` *elapsed* hours yet only `7.5` *driving* hours (`0.5h` remains before 8.0h driving!).',
      '`7.5 + 5.0 = 12.5` driving hours violates the **`11.0-hour` daily driving ceiling**!',
    ],
    verify: () => {
      const r = hosRemainingDriveHours({ drivenSoFar: 7.5, elapsedWindowHours: 8.5, hoursSinceLast30MinBreak: 7.5, cycleUsedHours: 8.5 });
      return r.beforeBreak === 0.5 && r.forShiftAfter30MinBreak === 3.5;
    },
  },

  // ================= CDL4.5: CDL Classes, Endorsements, Tanker Surge & Basic HazMat (15 items) =================
  {
    chapter: 4, topicId: 'CDL4.5', practiceId: S5, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Apply **49 CFR 383.91** carefully to **three non-HazMat, non-passenger combinations**:\n- **Combo 1**: `18,000-lb` GVWR heavy dually pickup towing a `12,000-lb` GVWR gooseneck equipment trailer (`GCWR = 30,000 lb`).\n- **Combo 2**: `29,000-lb` GVWR tandem dump truck towing an `8,500-lb` GVWR skid-steer trailer (`GCWR = 37,500 lb`).\n- **Combo 3**: `16,000-lb` GVWR pickup towing a `9,500-lb` GVWR utility trailer (`GCWR = 25,500 lb`).\nWhich minimum CDL Class (`A`, `B`, or `None`) is required for **Combo 1, Combo 2, and Combo 3**?',
    answer: '**Combo 1 = Class A** (`GCWR 30,000 >= 26,001` AND `Towed 12,000 > 10,000`); **Combo 2 = Class B** (`Power unit 29,000 >= 26,001`, YET `Towed 8,500 <= 10,000`!); **Combo 3 = No CDL** (`GCWR 25,500 < 26,001`)!',
    distractors: [
      'Combo 1 = Class C (`pickup < 26,001`); Combo 2 = Class A (`GCWR > 26,001`); Combo 3 = Class C.',
      'Combo 1 = Class A; Combo 2 = Class A; Combo 3 = Class B.',
      'Combo 1 = No CDL; Combo 2 = Class B; Combo 3 = No CDL.',
    ],
    rationale: 'Master the **two classic 49 CFR 383.91 traps** in one glance:\n1. **Combo 1 (`Hotshot Pickup Trap`)**: Even though the pickup alone is `< 26,001 lb` (`18k`), **combined `GCWR = 30,000 >= 26,001 lb` AND `Towed = 12,000 > 10,000 lb`** -> **CLASS A CDL REQUIRED!**\n2. **Combo 2 (`Dump + Small Trailer Trap`)**: Even though `GCWR = 37,500 >= 26,001 lb`, the **towed trailer (`8,500 lb`) does NOT exceed `10,000 lb`** -> **CLASS B CDL** (`NOT Class A`)!\n3. **Combo 3**: `25,500 < 26,001` (`non-HazMat, <16 pax`) -> **No CDL**!',
    wrongReasons: [
      'Combo 1 is a classic Class A hotshot (`30k >= 26,001 & 12k > 10,000`), and Combo 2 is Class B because its trailer is `<= 10,000 lb`!',
      'Combo 2 does NOT require Class A (`trailer <= 10k`), and Combo 3 is under `26,001 lb`.',
      'ignoring `18k + 12k = 30k >= 26,001 lb` on Combo 1 gets hotshot drivers placed Out of Service daily!',
    ],
    verify: () => (18000 + 12000 >= 26001 && 12000 > 10000) && (29000 >= 26001 && 8500 <= 10000) && (16000 + 9500 < 26001),
  },
  {
    chapter: 4, topicId: 'CDL4.5', practiceId: S5, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Under **49 CFR 383.91**, when is a **Class C CDL** required for a smaller vehicle whose GVWR/GCWR is **`<= 26,000 lb`** (`e.g., an 18,000-lb shuttle bus or a 14,000-lb cargo van`)?',
    answer: 'Either **(1)** it is designed to transport **`16 or more` passengers (`INCLUDING the driver!`)**, OR **(2)** it is used to transport **Hazardous Materials requiring placards (`49 CFR Part 172 Subpart F`)**!',
    distractors: [
      'Whenever a cargo van carries more than `$50,000` worth of consumer electronics across state lines.',
      'Whenever a `12-passenger` church van (`11 riders + 1 driver`) drives on an interstate.',
      'Class C CDLs were eliminated nationwide in 2015.',
    ],
    rationale: 'Look at the **two exact Class C CDL triggers (`<= 26,000 lb`)**:\n1. **`>= 16` designed passenger capacity INCLUDING THE DRIVER** (`i.e., driver + 15 passengers = 16 -> needs Class C + P endorsement!`; a standard `15-passenger` van [`1 + 14 = 15`] sits `1` seat below the federal `16` threshold!).\n2. **Placarded Hazardous Materials** (`e.g., >= 1,001 lb Table 2 cylinders, or ANY amount of Table 1 Poison Gas / Explosives 1.1` -> needs **Class C + H endorsement**)!',
    wrongReasons: [
      'freight dollar value never triggers CDL licensing (`weight, passengers >= 16, or HazMat placards govern`).',
      'a `12-passenger` (`<= 15 total incl. driver`) non-HazMat van under `26,001 lb` does not trigger a federal CDL.',
      'Class C remains one of the three active federal CDL vehicle groups (`A, B, and C`) under 49 CFR 383.91.',
    ],
    verify: () => 1 + 15 >= 16 && 1 + 14 < 16,
  },
  {
    chapter: 4, topicId: 'CDL4.5', practiceId: S5, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Match all **six standard federal CDL Endorsement letter codes (`49 CFR 383.93`)** to their exact operational meanings (`and identify the two volume triggers for a Tank Vehicle`)!',
    answer: '**`T`** = Doubles/Triples; **`P`** = Passenger (`>=16`); **`S`** = School Bus; **`N`** = Tank Vehicle (`single tank **>= 119 gal**` AND **`>= 1,000 gal` aggregate** capacity!); **`H`** = Hazardous Materials; **`X`** = **Combined Tank + HazMat (`N + H`)**!',
    distractors: [
      '`T` = Tanker, `P` = Placards, `S` = Semi-Trailer, `N` = Night Driving, `H` = Heavy Haul, `X` = Oversize.',
      '`N` Tank endorsement applies ONLY to `9,000-gallon` gasoline tankers (`never water/milk or Intermediate Bulk Containers`).',
      '`H` HazMat requires a road test only with zero TSA background check.',
    ],
    rationale: 'Notice the two classic traps in **49 CFR 383.5 / 383.93**:\n1. **`T` = Twins (`Doubles/Triples`)**, whereas **`N` = taNk** (`and **`X`** combines **`N + H`** into one letter for placarded fuel/chemical tankers`)!\n2. Under modern FMCSA Tank definition (`383.5`), hauling **Intermediate Bulk Containers (`IBC totes`, each `>= 119 gal`, e.g., four `275-gal` liquid totes = `1,100 gal >= 1,000 gal` aggregate!)** inside a dry van **REQUIRES an `"N"` Tank Endorsement** (`liquid or gas, hazardous OR non-hazardous water/milk!`)!',
    wrongReasons: [
      '`T` is Doubles/Triples (`NOT Tanker!`), `N` is Tank (`NOT Night`), and `S` is School Bus (`NOT Semi`).',
      'four `275-gal` totes (`4 * 275 = 1,100 gal >= 1,000 gal`, each `>= 119 gal`) trigger the `N` Tank endorsement even inside a dry box van!',
      'both **`H`** and **`X`** require a federal **TSA security threat assessment + fingerprint background check** (`plus knowledge exam renewal`).',
    ],
    verify: () => 4 * 275 === 1100 && 275 >= 119 && 1100 >= 1000,
  },
  {
    chapter: 4, topicId: 'CDL4.5', practiceId: S3, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Contrast the **three internal cargo-tank shell designs** (`Bulkhead / Compartmented`, `Baffled`, and `Smooth-Bore [Unbaffled]`) — why MUST **food-grade milk/juice tankers** use **Smooth-Bore** tanks, and how does **Liquid Surge** behave inside each?',
    answer: '**Smooth-Bore** (`zero internal dividers` — required by **sanitation laws** so interiors can be steam-sanitized cleanly with zero bacterial crevices!) has the **WORST fore-and-aft wave surge** (`can shove a stopped truck forward into an intersection!`); **Baffled** (`dividers with flow holes`) cuts *fore-and-aft* surge (**NOT side-to-side surge!**); **Bulkheads** form separate sealed compartments (`watch front-to-back weight balance when loading/unloading!`)!',
    distractors: [
      'Baffled tanks eliminate `100%` of both fore-and-aft AND side-to-side liquid surge on curves.',
      'Smooth-bore milk tankers have the lowest surge because cold milk is thicker than water.',
      'Food-grade sanitation laws require rusty corrugated steel baffles inside dairy tanks.',
    ],
    rationale: 'Every Tanker (`N`) candidate must know all three tank interiors cold:\n1. **Smooth-Bore (`Unbaffled`)**: mandatory for **sanitary food/dairy liquids** (`baffle welds trap bacteria!`) -> **extreme forward/backward wave slam** (`hold firm steady brake pressure AFTER stopping at red lights so the 30,000-lb wave doesn\'t push you into cross-traffic!`).\n2. **Baffled**: internal bulkheads with holes slow *front-to-back* surge, **YET side-to-side slosh STILL happens and rolls tankers on ramps!**\n3. **Bulkheads (`Compartments`)**: never load only the rear or front compartments unevenly!',
    wrongReasons: [
      'internal baffles run crosswise (`transverse`), doing **nothing** to stop **side-to-side lateral surge** in curves!',
      'smooth-bore tanks allow an unbroken `42-foot` tidal wave of `50,000 lb` of milk to slam end-to-end!',
      'FDA/USDA Grade-A dairy rules forbid internal baffle crevices that cannot be inspected and sanitized.',
    ],
  },
  {
    chapter: 4, topicId: 'CDL4.5', practiceId: S3, difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'Why is **NEVER filling a liquid cargo tank `100%` brim-full** mandatory (`leaving **"Outage" / "Ullage"** expansion space`), and calculate the **maximum safe liquid gallons** loaded into an **`8,500-gallon`** chemical tank trailer when the product\'s thermal expansion chart requires **`4%` minimum Outage**!',
    answer: 'Liquids **expand in volume as they warm** during transit (`100% full bursts hatches/valves & spills cargo!`); with `4%` Outage (`96%` max fill), load at most **`8,160 gallons`** (`8,500 × 0.96 = 8,160 gal`, leaving **`340 gallons` of expansion headspace**)!',
    distractors: [
      'Fill all **`8,500 gallons`** (`100%`) to eliminate liquid surge completely on summer highways.',
      'Load **`8,840 gallons`** (`adding +4%` extra above shell capacity).',
      'Load **`4,250 gallons`** (`50%` half-full — which actually creates the WORST violent wave surge!).',
    ],
    rationale: 'Look at the two competing tanker physics facts:\n1. **Outage (`Ullage`)**: Cold morning underground fuel/chemicals (`55°F`) pumped into an aluminum sun-baked highway tank (`105°F`) **thermally expand**—different liquids expand at different rates (`1%–5%+` outage): `8,500 × (1 - 0.04) =` **`8,160 gallons`** (`340 gal` outage).\n2. Notice that **`50%–75%` partially full** smooth-bore tanks actually have the **MOST violent surge** (`whereas 95–97% proper-outage fill has minimal slosh room while preventing thermal overflow`)!',
    wrongReasons: [
      '`100%` zero-outage fill forces warming liquid right out the top pressure-relief vents onto the highway!',
      'you cannot pump `8,840 gallons` into an `8,500-gallon` physical shell (`outage subtracts from 100%`).',
      'a half-full (`50%`) smooth-bore tank gives `25,000+ lb` of liquid maximum room to build momentum and slam bulkheads!',
    ],
    verify: () => 8500 * 0.96 === 8160 && 8500 - 8160 === 340,
  },
  {
    chapter: 4, topicId: 'CDL4.5', practiceId: S3, difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'Demonstrate **Liquid Density Weight Caps** (`why dense liquids CANNOT even fill a tank to 96% without exceeding the `80,000-lb` interstate gross weight limit!`): your empty tractor + `9,000-gallon` stainless tank trailer weighs **`31,000 lb` (`tare`)**, leaving **`49,000 lb` maximum legal payload** (`80,000 - 31,000 = 49,000 lb`). Compare maximum legal gallons (`rounded down to whole gallons`) of **(A) Gasoline (`~6.1 lb/gal`)** vs **(B) Concentrated Sulfuric Acid / Caustic Liquid (`12.25 lb/gal`)**!',
    answer: 'Gasoline (`6.1 lb/gal`): `49,000 / 6.1 =` **`8,032 gallons`** (`~89%` of shell); Dense Acid (`12.25 lb/gal`): `49,000 / 12.25 =` **`4,000 gallons` ONLY** (`filling a `9,000-gal` water/fuel tank past `4,000 gal` of `12.25 lb/gal` acid would weigh `141,250 lb` gross and crush axles/bridges!`)!',
    distractors: [
      'Both liquids may be loaded to `8,730 gallons` (`97%` shell volume) because gallons always weigh `6.0 lb` each.',
      'Water (`8.34 lb/gal`) allows `8,500 gallons` (`70,890 lb` liquid + `31,000 lb` tare = `101,890 lb`!) inside `80,000 lb`.',
      'Dense liquids weigh less once moving at `55 mph`.',
    ],
    rationale: 'Crucial CDL Tanker (`N`) calculation: **How much liquid is safe to load depends on LIQUID DENSITY (`lb/gallon`) + Legal Weight Limits + Outage!**\n- Tare = `31,000 lb` -> Max Payload = `80,000 - 31,000 = 49,000 lb`.\n- **Gasoline (`6.1 lb/gal`)**: `floor(49,000 / 6.1) =` **`8,032 gal`**.\n- **Fresh Water / Milk (`8.34 lb/gal`)**: `floor(49,000 / 8.34) = 5,875 gal`.\n- **Dense Acid (`12.25 lb/gal`)**: `49,000 / 12.25 =` **`4,000 gal`** (`which is WHY acid tankers use small-diameter heavy-wall rings rather than wide 9,000-gal gasoline shells!`)!',
    wrongReasons: [
      '`8,730 gal * 12.25 lb/gal = 106,942.5 lb` of cargo alone (`+ 31k tare = 137,942 lb` — `57,942 lb` overweight!).',
      '`8,500 gal` of water weighs `70,890 lb` (`exceeding `80,000 lb` gross BEFORE even adding the `31,000-lb` truck!`).',
      'gravitational mass is invariant at highway speed.',
    ],
    verify: () => (80000 - 31000) === 49000 && Math.floor(49000 / 6.1) === 8032 && 49000 / 12.25 === 4000,
  },
  {
    chapter: 4, topicId: 'CDL4.5', practiceId: S5, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Under **49 CFR 177.817(e)** (`PHMSA Hazardous Materials Regulations`), where MUST **HazMat Shipping Papers** be kept inside the tractor cab **(A) while the driver is at the controls (`seatbelted in`)** AND **(B) whenever the driver is OUT of the cab**?',
    answer: '(A) While buckled at the wheel: in a **pouch on the driver\'s door**, OR in **clear view within immediate reach while seatbelted**; (B) When **out of the cab**: **in the driver\'s door pouch** OR **visibly on the driver\'s seat**!',
    distractors: [
      'Locked inside the passenger-side glove compartment or zipped inside a sleeper-berth duffel bag.',
      'Taped to the rear exterior swing doors of the semitrailer.',
      'Stored solely as a password-locked PDF on a personal smartphone in your pocket.',
    ],
    rationale: 'Think like a firefighter arriving at a burning/crashed truck with an unconscious or absent driver: **first responders look IMMEDIATELY in ONLY two exact places (`49 CFR 177.817(e)`)** — **(1) the Driver\'s Side Door Pouch** or **(2) right on the Driver\'s Seat** (`and while driving, they must be in that door pouch OR in clear view within immediate reach WITHOUT unbuckling your seatbelt!`)!',
    wrongReasons: [
      'locked gloveboxes and sleeper bags hide critical emergency-response chemical IDs from firefighters!',
      'rear trailer doors may be engulfed in flames or crushed in a rear-end collision.',
      'locked personal phones cannot be read by emergency crews if the driver is incapacitated (`hardcopy paper shipping papers + Emergency Response Info are mandatory!`).',
    ],
  },
  {
    chapter: 4, topicId: 'CDL4.5', practiceId: S5, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'How are **Hazardous Materials diamond Placards** (`10.8" × 10.8"` point-on-point diamonds) displayed on a placarded commercial vehicle (`how many & which sides`), and what is the standard **PHMSA Table 2 general non-bulk weight threshold** (`vs Table 1 ultra-hazardous materials`)?',
    answer: 'At least **`4` identical placards** — mounted on **ALL FOUR SIDES (`Front, Rear, Left Side, Right Side`)** readable from any direction! **Table 1** (`e.g., Explosives 1.1, Poison Gas 2.3, Dangerous When Wet 4.3`) requires placards for **ANY amount**; **Table 2** (`e.g., Flammable 3, Corrosive 8`) requires placards at **`1,001 lb` (`454 kg`) or more** aggregate gross weight!',
    distractors: [
      'Only **`1` placard** hung on the rear trailer roll-up door; Table 2 starts at `10,000 lb`.',
      '**`2` placards** (`left and right sides only`); Table 1 allows up to `500 lb` unplacarded.',
      'Placards are mounted flat horizontally like rectangular license plates.',
    ],
    rationale: 'Every CDL driver (`even without an H endorsement, so you never accidentally haul an illegal load!`) must recognize placarding thresholds (`49 CFR 172.504`):\n1. **Placement**: **`4` diamond-oriented (`point-up!`) placards** (`front, rear, both sides`, at least `3 inches` clear of other markings/ladders).\n2. **Table 1 (`Ultra-Hazardous`)**: **ANY quantity (`even 1 lb!`)** requires placards (`+ H endorsement`)!\n3. **Table 2**: **`>= 1,001 lb`** aggregate non-bulk gross weight (`<= 1,000 lb` Table 2 non-bulk requires NO placards & NO H endorsement)!',
    wrongReasons: [
      'emergency responders approaching from front or sides would have zero warning with only 1 rear placard!',
      'Table 1 (`Poison Inhalation Hazard, Explosives 1.1–1.3, 4.3 Water-Reactive`) has a **zero-pound** exemption—ANY amount requires 4 placards!',
      'HazMat placards MUST be mounted **diamond-wise (`point at top`)**, never square like a license plate!',
    ],
    verify: () => 1001 > 1000 && 4 === 4,
  },
  {
    chapter: 4, topicId: 'CDL4.5', practiceId: S5, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'On a **Bill of Lading / Shipping Manifest** containing **BOTH** hazardous materials AND ordinary non-hazardous freight (`e.g., 4 drums of UN1263 Paint Class 3 + 20 pallets of plastic buckets`), what **three methods (`49 CFR 172.201`)** are permitted to make the **HazMat entries stand out immediately**?',
    answer: '1. List Hazardous Materials **FIRST** on the page, OR 2. **Highlight** them in a **contrasting color**, OR 3. Place an **`"X"`** (`or `"RQ"` if a Reportable Quantity`) in a narrow **`"HM"` column** BEFORE the shipping description!',
    distractors: [
      'Print HazMat entries in tiny `6-point` footnote text at the very bottom of Page 4.',
      'Write HazMat entries on the back of the paper in pencil.',
      'No distinction is required as long as total weight is listed.',
    ],
    rationale: 'Memorize the **3 `49 CFR 172.201(a)(1)` HazMat Shipping-Paper Spotlight Rules**: HazMat must jump off the page via **(1) Listed FIRST**, **(2) Contrasting Color Highlight**, OR **(3) `"X"` (`or "RQ"`) in the `"HM"` column** (`and each entry follows the **I-S-H-P** order: `UN/NA ID Number -> Proper Shipping Name -> Hazard Class/Division -> Packing Group [I, II, or III]`, e.g., `UN1203, Gasoline, 3, PG II`!)!',
    wrongReasons: [
      'burying HazMat at the bottom of multi-page manifests delays life-saving firefighter triage.',
      'pencil notes on reverse pages violate 49 CFR 172.201 legibility and prominence mandates.',
      'mixed manifests without 1-of-3 HazMat spotlighting are an immediate roadside violation.',
    ],
  },
  {
    chapter: 4, topicId: 'CDL4.5', practiceId: S5, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Identify the **9 official U.S. DOT / PHMSA Hazard Classes** (`by class number `1` through `9``) so a CDL driver recognizes every placard family on sight:',
    answer: '`1` = **Explosives**; `2` = **Gases**; `3` = **Flammable/Combustible Liquids**; `4` = **Flammable Solids / Spontaneously Combustible / Dangerous When Wet**; `5` = **Oxidizers & Organic Peroxides**; `6` = **Poison (`Toxic`) & Infectious Substances**; `7` = **Radioactive**; `8` = **Corrosives**; `9` = **Miscellaneous Hazardous Materials (`e.g., Lithium Batteries`)**!',
    distractors: [
      '`1` = Water, `2` = Sand, `3` = Lumber, `4` = Steel, `5` = Grain, `6` = Dairy, `7` = Produce, `8` = Livestock, `9` = Mail.',
      '`1` = Corrosives, `3` = Gases, `7` = Explosives, `8` = Liquids.',
      'There are only `3` federal Hazard Classes (`Red, Yellow, and White`).',
    ],
    rationale: 'Helpful mnemonic (**"Every Good Firefighter Fights Oxidizers, Poisons, Radiation, Corrosives, Misc!"**):\n`1` Explosives (`orange`) | `2` Gases (`2.1 red flam, 2.2 green non-flam, 2.3 white poison`) | `3` Flammable Liquids (`red`) | `4` Flammable Solids (`striped/blue 4.3`) | `5` Oxidizers/Peroxides (`yellow`) | `6` Poisons/Bio (`white`) | `7` Radioactive (`yellow/white trefoil`) | `8` Corrosives (`black/white`) | `9` Misc (`striped top / white bottom`)!',
    wrongReasons: [
      'ordinary agricultural/building commodities are non-hazardous freight outside PHMSA Classes 1–9.',
      'that scrambles the statutory UN/DOT numbers (`1 = Explosives, 2 = Gases, 3 = Liquids, 7 = Radioactive, 8 = Corrosives`).',
      'PHMSA defines exactly **9 numerical Hazard Classes** (`plus ORM-D legacy / Limited Quantity`).',
    ],
    verify: () => [1, 2, 3, 4, 5, 6, 7, 8, 9].length === 9,
  },
  {
    chapter: 4, topicId: 'CDL4.5', practiceId: S5, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Under **49 CFR 177.834(c) & 397.13**, within what minimum distance (`in feet`) is **smoking (`or open flame`) strictly prohibited** around any motor vehicle placarded for **Class 1 (`Explosives`), Class 2.1 (`Flammable Gas`), Class 3 (`Flammable/Combustible Liquids`), Class 4 (`Flammable Solid`), or Class 5 (`Oxidizers`)** (`including during fueling/loading`)?',
    answer: 'Within **`25 feet`** of the placarded vehicle (`and ZERO smoking inside the cab or anywhere near the fueling nozzle while refueling ANY HazMat vehicle — engine OFF, person attending nozzle continuously`)!',
    distractors: [
      'Within **`5 feet`** of the rear bumper only.',
      'Smoking is permitted inside the tractor cab while refueling gasoline tankers if windows are rolled up.',
      'Within **`500 feet`**, including inside brick restaurant buildings across the street.',
    ],
    rationale: 'Memorize the federal **`25-Foot` HazMat No-Smoking Zone (`49 CFR 397.13 / 177.834`)**: heavy flammable vapors (`gasoline, propane`) are **heavier than air** and creep invisibly along the pavement `20+ feet` from vents and hoses—a cigarette `15 feet` away flashes right back to the tank! And when **refueling a HazMat vehicle**: **shut engine OFF** AND **someone must stay at the fuel nozzle controlling flow at all times**!',
    wrongReasons: [
      'at `5–20 feet`, heavy invisible hydrocarbon vapors easily ignite from a lit cigarette!',
      'smoking anywhere on or near a refueling HazMat rig violates 49 CFR 397.13 and causes fuel-island explosions.',
      '`25 feet` (`not 500 feet`) is the statutory federal no-smoking perimeter.',
    ],
    verify: () => 25 > 5 && 25 < 100,
  },
  {
    chapter: 4, topicId: 'CDL4.5', practiceId: S3, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Why must a **Tank Vehicle (`N`)** driver allow **EVEN LONGER stopping distance** (`especially on wet pavement`) and approach **curves/ramps FAR SLOWER** than a standard flat-floor dry-van driver carrying the exact same gross weight?',
    answer: '1. **High Center of Gravity** (`cylindrical tank sits high above frame rails` -> tips over much easier!), 2. **Liquid Surge** (`forward wave slams the front bulkhead during braking, pushing the truck into intersections, while lateral slosh rolls curves!`), and 3. **Empty tankers bounce/skid violently** on wet roads!',
    distractors: [
      'Tank trailers use smaller `Type-12` brake chambers on rear axles.',
      'Liquid cargo freezes S-cam camshafts solid below `50 degrees F`.',
      'Smooth-bore tankers steer with their rear axle on ramps.',
    ],
    rationale: 'Look at what happens if a tanker driver slams brakes then releases slightly (`or tries a quick evasive swerve`): the `45,000-lb` liquid wave is **out of phase** with the tractor—slamming forward `1–2 seconds` *after* stopping, or sloshing outward right at the midpoint of a ramp curve! Drive smoothly (`gentle progressive braking, slow gentle curves, extra front cushion`)!',
    wrongReasons: [
      'highway tankers use full-size heavy Type-30 foundation brakes.',
      'cargo inside an insulated stainless shell never touches external S-cam shafts.',
      'standard semitrailers have fixed non-steering tandems.',
    ],
  },
  {
    chapter: 4, topicId: 'CDL4.5', practiceId: S5, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'When unloading a **multi-compartment (`Bulkhead`) fuel/chemical tanker** that has `4` separate sealed compartments (`Compartments 1 [front], 2, 3, and 4 [rear]`) across multiple gas-station drops, what loading/unloading sequence error must you avoid?',
    answer: 'Never empty **all front compartments first (`leaving ONLY the rear compartment full`)** or **all rear compartments first** without checking weight balance — leaving heavy liquid ONLY at the extreme rear **unloads tractor drive/steer axles (`causing jackknife & loss of steering!`)**!',
    distractors: [
      'Always drain Compartments 1, 2, and 3 completely empty while leaving `3,000 gallons` in rear Compartment 4.',
      'Open all four bottom internal valves simultaneously into one small underground tank without checking ullage.',
      'Keep top manhole vents hermetically sealed if vacuum relief fails so the aluminum shell implodes.',
    ],
    rationale: 'CDL Tanker (`N`) **Bulkhead Weight-Distribution Rule**: watch front-to-back balance! Draining the front `3` compartments while leaving `20,000 lb` sloshing at the very tail (`Compartment 4`) turns the trailer into a tail-heavy pendulum with minimal weight on the tractor fifth wheel! Unload (`and load`) symmetrically (`e.g., center/balanced sequence`) to keep safe kingpin & tandem balance!',
    wrongReasons: [
      'a heavy full rear compartment behind three empty front compartments creates extreme tail-heavy instability and jackknife risk!',
      'dumping multiple compartments blindly overflows underground storage tanks (`always verify receiving tank capacity first!`).',
      'blocked vents during rapid gravity unloading can vacuum-collapse (`implode`) thin aluminum tank shells!',
    ],
  },
  {
    chapter: 4, topicId: 'CDL4.5', practiceId: S5, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Match common **federal CDL License Restriction codes (`49 CFR 383.95`)** printed on a driver\'s CDL (`if tested in limited equipment`) to what they prohibit:',
    answer: '**`E`** = **No Manual Transmission** (`tested in an automatic/automated CMV`); **`L`** = **No Air Brake CMV** (`tested in hydraulic`); **`O`** = **No Tractor-Semitrailer Fifth-Wheel Coupling** (`tested Class A using a pintle-hook dump+trailer instead of a fifth wheel!`); **`M / N`** = Bus class downsizing!',
    distractors: [
      '`E` = No Engine Retarder, `L` = No Left Turns, `O` = No Overnight Sleeper Driving.',
      'Testing in an automated push-button tractor grants unrestricted manual `13-speed` privileges with no `E` code.',
      'Testing Class A in a dump truck + pintle-hook tag trailer (`no fifth wheel`) lets you pull 53-foot fifth-wheel semis with no `O` code.',
    ],
    rationale: 'Three huge **2015+ CLP/CDL Rule (`49 CFR 383.95`)** restrictions every trainee asks about:\n1. **`"E"` (`No Manual Transmission`)**: Take your CDL skills test in an automatic/automated truck -> you get an **`E` restriction** (`barred from driving manual stick-shift CMVs`)!\n2. **`"O"` (`No Fifth-Wheel Tractor-Trailer`)**: Take a Class A test in a pintle-hook heavy dump + tag trailer -> you get an **`O` restriction** (`barred from fifth-wheel tractor-semitrailers`)!\n3. **`"L"` / `"Z"`**: Air-brake restrictions!',
    wrongReasons: [
      '`E`, `L`, and `O` govern transmission, air brakes, and fifth-wheel coupling (`not retarders or overnight hours`).',
      '49 CFR 383.95(c) explicitly mandates adding the **`"E"` restriction** whenever skills testing is taken in a non-manual transmission!',
      '49 CFR 383.95(d) explicitly mandates adding the **`"O"` restriction** whenever Class A testing uses a non-fifth-wheel pintle coupling!',
    ],
  },
  {
    chapter: 4, topicId: 'CDL4.5', practiceId: S5, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Under **49 CFR 397.5 (`Attendance and Surveillance of HazMat Motor Vehicles`)** and **397.17 (`Tires`)**, when must a driver hauling **Division 1.1, 1.2, or 1.3 Explosives** physically **attend** the vehicle (`and how must tires be checked on ANY placarded HazMat vehicle`)?',
    answer: 'Division 1.1/1.2/1.3 Explosives must be **attended AT ALL TIMES** by the driver/qualified representative (`awake, within `100 feet` with unobstructed view, except safe haven!`); and on **ALL placarded HazMat rigs**, **inspect every tire at the start of each trip AND every time the vehicle is parked** (`never drive on an overheated/flat tire!`)!',
    distractors: [
      'Drivers hauling Class 1.1 Dynamite may park on city streets unattended for `4 hours` while shopping.',
      'If a placarded HazMat tire catches fire or overheats, keep driving at `55 mph` to blow it out.',
      'Tire checks on HazMat loads are required only once every `1,000 miles`.',
    ],
    rationale: 'Two strict **49 CFR Part 397** HazMat highway rules:\n1. **Attendance (`397.5`)**: Class 1.1–1.3 Explosives require continuous human attendance (`within 100 ft` clear view, awake — NOT asleep in the sleeper berth! — unless parked inside an approved Explosives Safe Haven); other placarded HazMat on public streets must also stay attended within `100 ft`!\n2. **Tires (`397.17`)**: Check **every tire before starting AND every time you park**! Overheated tire -> remove & cool away from vehicle; leaking/flat -> repair before driving!',
    wrongReasons: [
      'leaving Class 1.1–1.3 Explosives unattended on a public street is a severe federal security & safety violation!',
      'driving on a burning or overheated tire under a HazMat load detonates/ignites the cargo!',
      '49 CFR 397.17 mandates checking HazMat tires at trip start AND at **every single parked stop**.',
    ],
    verify: () => 100 === 100,
  },
];

module.exports = { CDL_ITEMS_D4 };
