#!/usr/bin/env node
'use strict';

// CDL Class A & B: General Knowledge, Air Brakes & Combination Vehicles — Native Learning Library
// 4 chapters x 5 sections = 20 rich lessons, 20 zero-warning inline knowledge checks, and 4 original SVG diagrams.

const { chapterReferences } = require('./cdl_general_blueprint.cjs');

const CDL_CHAPTER_SPECS = [
  {
    domainNumber: 1,
    summary: 'Master FMCSA 7-step pre-trip, en-route, and post-trip inspections, steering/tire/suspension defect limits, backing and shifting control, 12–15-second visual scanning, 10/100/200-ft emergency triangles, heavy-vehicle stopping physics, 1-sec-per-10-ft following rules, and 0.04% BAC commercial standards.',
    objective: 'Execute systematic 49 CFR 393/396 vehicle inspections, manage speed and space cushions quantitatively, and apply federal safe-driving and impairment rules.',
    sections: [
      {
        heading: 'Seven-Step Pre-Trip, En-Route & Post-Trip Vehicle Inspection (49 CFR 393 & 396)',
        content: 'Safety is the #1 reason commercial drivers inspect their vehicles—and federal/state laws (`49 CFR 396.11 & 396.13`) require both pre-trip verification (including reviewing and signing the previous driver\'s Driver Vehicle Inspection Report [`DVIR`] if defects were noted!) and written post-trip defect reporting. Follow the exact **7-Step Inspection Method** in the same sequence every day so nothing is skipped: `(1)` Vehicle Overview (`stance, leaks, hazards`), `(2)` Check Engine Compartment (`oil, coolant, belts <= 3/4" play, leaks`), `(3)` Start Engine & Inspect Inside the Cab (`oil pressure, voltmeter, air gauge build-up, mirrors, safety gear: fire extinguisher, 3 reflective triangles, spare fuses`), `(4)` Turn Off Engine & Check Lights (`low/high beams, 4-ways, turn signals`), `(5)` Do Walkaround Inspection (`tires, rims, lug nuts, suspension, brakes`), `(6)` Check Signal Lights, and `(7)` Start Engine & Check Brake System (`hydraulic/air/parking`). Critical legal defect bright lines (`49 CFR 393.75`): **front steer-axle tires require `>= 4/32 inch` tread depth** in every major groove (`and NEVER regrooved/recapped on trucks/tractors unless specific bus exceptions; here CDL steer rule = no recaps on buses, >= 4/32" steer tread!`), **all other drive/trailer tires require `>= 2/32 inch`**, never mix **radial and bias-ply** tires on the same axle, and steering wheel free play exceeding **`10 degrees`** (`~2 inches` on a `20-inch` wheel) makes steering unsafe!',
        keyTerms: ['7-Step Pre-Trip Sequence', 'Steer Tread `>= 4/32"` vs Other `>= 2/32"`', 'Steering Play `<= 10°` (`2"` on `20"` Wheel)', 'Rust Trails on Lug Nuts', 'En-Route Cargo & Tire Checks'],
        examples: [
          'Spotting rust trails streaking outward from wheel lug nuts indicates **loose lug nuts** (or elongated bolt holes) requiring immediate torque inspection before departure.',
          'Measuring `3/32 inch` tread on a tractor\'s **front steer tire** places the vehicle **Out of Service** (`< 4/32" minimum`), whereas `3/32 inch` on a rear trailer tandem (`>= 2/32"`) remains legal!',
        ],
        nonExamples: [
          'Driving with a broken leaf spring when **1/4 (`25%`) or more** of the leaves in any leaf-spring assembly are broken or missing—`>= 1/4` broken/missing puts the CMV **Out of Service**!',
          'Ignoring mismatched tire sizes or mixing **radial and bias-ply** construction on the same axle.',
        ],
        misconception: 'Applying the `2/32 inch` passenger-car/trailer tread minimum to front **steer-axle** tires—steer tires carry steering control and strictly require **`>= 4/32 inch`**!',
        dataRows: [
          ['Front Steer Tires (`49 CFR 393.75`)', 'Minimum **`4/32 inch`** tread depth in every major groove; no fabric/cord showing', 'All other drive/trailer tires require **`>= 2/32 inch`**; never mix radial & bias-ply'],
          ['Steering & Leaf Springs', 'Max `10 degrees` steering wheel play (`~2 inches` rim movement on a `20-inch` wheel)', 'Leaf springs: **`1/4 (25%) or more`** leaves broken/missing = **Out of Service**'],
          ['Cab Emergency Equipment (`393.95`)', 'Charged UL-rated fire extinguisher (`>= 5 B:C`, or `10 B:C` for HazMat) + spare fuses', '**3 bidirectional red reflective triangles** (or 6 fusees / 3 liquid-burning flares, except HazMat)'],
        ],
        retrieval: [
          'Contrast minimum legal tread depth on front steer-axle tires versus rear drive and trailer tires.',
          'What physical wheel defect do rust trails around lug nuts indicate, and what steering-wheel play threshold on a 20-inch wheel signals excessive linkage wear?',
        ],
        transfer: 'Check `Axle Position (Steer = 4/32" vs Rear = 2/32")` and `>= 1/4 Leaf Spring` bright lines first on every pre-trip defect scenario.',
        check: {
          prompt: 'During Step 5 walkaround inspection of a Class A tractor-semitrailer, which tire condition violates 49 CFR 393.75 minimum tread-depth regulations?',
          answerIndex: 0,
          choices: [
            'Front steering-axle rubber measuring 3/32 inch across main grooves.',
            'Rear trailer tandem rubber measuring 3/32 inch with even wear.',
            'Drive-axle duals matched in diameter measuring 5/32 inch.',
            'Matched radial casings inflated to cold sidewall psi specs.',
          ],
          rationale: 'Under 49 CFR 393.75, front steering-axle tires must maintain at least 4/32 inch of tread depth in every major groove, so 3/32 inch on a steer axle is illegal (whereas rear drive and trailer tires require at least 2/32 inch).',
        },
      },
      {
        heading: 'Basic Vehicle Control: Backing Safely, Shifting Gears & Rear-Wheel Off-Tracking',
        content: 'Because a commercial vehicle has massive blind spots behind and along its right ("blind") side, **backing is always dangerous—avoid backing whenever you can** (`park so you can pull forward when leaving!`). When you must back: **(1) Get Out and Look (`GOAL`)**—walk around the vehicle to check clearance behind, overhead, and to the sides; **(2) Back slowly toward the DRIVER\'S (`left`) side** whenever possible so you can watch the rear of the trailer out your driver-side window/mirror rather than backing blind to the right; and **(3) Use a reliable helper (`spotter`)** positioned with clear hand signals—agreeing beforehand that **`"STOP"`** is the #1 critical hand signal (`stop immediately if you lose sight of your spotter!`). When **backing WITH a trailer**, turn the top of the steering wheel **OPPOSITE** the direction you want the trailer to go (`turn wheel RIGHT to swing trailer LEFT!`), then follow up (`chase`) the trailer to straighten out. In forward turns, rear wheels follow a **tighter inner path than front wheels (`Off-Tracking / Cheating`)**: swing wide *as you complete* a right turn (keeping the rear close to the right curb so cars cannot squeeze inside on your right!). Master **double-clutching** (`depress clutch -> shift to neutral -> release & rev/match RPM -> depress clutch -> engage gear`) and **ALWAYS downshift BEFORE** entering a downgrade or sharp curve!',
        keyTerms: ['GOAL (Get Out And Look)', 'Sight-Side (`Driver-Side`) Backing', 'Agreed `"STOP"` Spotter Signal', 'Opposite-Wheel Trailer Backing', 'Off-Tracking Right-Turn Technique'],
        examples: [
          'Backing an articulated tractor-trailer to the **left** (`sight side`): turn the top of the steering wheel **clockwise (`right`)** to angle the trailer left, then turn **left** to follow and straighten the tractor under it!',
          'Making a tight urban **right turn**: keep the rear of the trailer close to the right curb while swinging wide *into the turn* (never swinging wide to the left *before* the turn, which invites motorists to pass on your right into the off-tracking crush zone!).',
        ],
        nonExamples: [
          'Swinging into the left lane *before* starting a right turn—drivers behind think you are turning left and try to pass on your right, getting crushed by trailer off-tracking!',
          'Depressing the clutch and coasting in Neutral down a ramp or halfway through a curve (`coasting out of gear is illegal and eliminates engine braking!`).',
        ],
        misconception: 'Turning the steering wheel left when starting to back a trailer to the left—unlike a straight single-unit truck, an articulated trailer pivots at the fifth wheel, so **turning the steering wheel RIGHT pushes the nose of the trailer right and swings the tail LEFT**!',
        dataRows: [
          ['Backing Priority', '1. Park to pull forward; 2. **GOAL** walkaround; 3. Back toward **Driver\'s (`left`) side**', 'Use a spotter when available; agree on **`"STOP"`** signal first!'],
          ['Right-Turn Off-Tracking', 'Rear tandem tracks *inside* front steer path; keep rear near right curb', 'Never swing wide left *before* turning right; yield if oncoming lane needed'],
          ['Crucial Downshift Windows', '1. **Before** starting down a hill; 2. **Before** entering a curve', 'Braking/shifting *inside* a curve can trigger a skid or rollover'],
        ],
        retrieval: [
          'Why should a CDL driver avoid swinging left before beginning a right-hand intersection turn?',
          'What are the two mandatory road situations where a commercial driver must downshift BEFORE entering?',
        ],
        transfer: 'Visualize pivot geometry: forward turns pull rear axles **inside** (`off-tracking`), while articulated backing swings the trailer tail **opposite** initial steering input.',
        check: {
          prompt: 'When an intersection requires a wide right turn with a 53-foot semitrailer, how should the operator position the rig to prevent passenger cars from getting trapped by off-tracking?',
          answerIndex: 0,
          choices: [
            'Keep the rear close to the curb and arc outward while finishing the corner.',
            'Swing far into the left lane two blocks early before turning toward the curb.',
            'Stop in the crosswalk, uncouple the landing gear, and push the tandem sideways.',
            'Accelerate mid-corner in neutral so centrifugal drift widens the rear arc.',
          ],
          rationale: 'Keeping the rear of the trailer close to the right curb blocks motorists from squeezing inside on the right, and swinging wide as you complete the turn accommodates rear-wheel off-tracking safely.',
        },
      },
      {
        heading: 'Seeing Ahead (12–15 Seconds), Mirror Checks & Warning Triangles (10 / 100 / 200 ft)',
        content: 'Defensive commercial drivers scan **`12 to 15 seconds` ahead** (`~1 city block` in urban traffic; `~1/4 mile [1,320 ft]` at highway speeds—for example, `60 mph = 88 ft/sec × 15s = 1,320 ft`!) to spot merging vehicles, brake lights, and lane closures early enough to slow smoothly without panic braking. Check both flat and convex mirrors every **`5 to 8 seconds`**—especially for `(1)` lane changes (`before signaling, right after signaling, right as you start moving, and after completing`), `(2)` turns (`watching rear off-tracking`), `(3)` merges, and `(4)` tight clearances (`remembering convex mirrors make following cars look **smaller and farther away** than they really are!`). When stopped on a highway shoulder, turn on **4-way emergency flashers immediately** and place your **3 bidirectional reflective warning triangles within `10 minutes`** (`49 CFR 392.22`):\n- **Divided Highway or One-Way Road**: **`10 ft`**, **`100 ft`**, and **`200 ft`** behind your rear (`all 3 behind, facing approaching traffic!`).\n- **Two-Lane / Undivided Two-Way Highway**: **`100 ft` in front**, **`10 ft` behind**, and **`100 ft` behind**!\n- **Obstructed View (`within 500 ft of a hill/curve`)**: move the rear triangle back **`100 to 500 ft`** so drivers see it *before* entering the blind curve/crest!',
        keyTerms: ['12–15 Second Visual Lead (`1/4 Mile` Hwy)', 'Convex Mirror Distance Illusion', '10-Minute Triangle Placement Clock', 'Divided/One-Way: `10, 100, 200 ft` Rear', 'Two-Way: `100 ft` Ahead + `10 & 100 ft` Rear (`500 ft` Curve)'],
        examples: [
          'At `60 mph` (`88 ft/sec`), scanning `15 seconds` ahead means looking `88 × 15 = 1,320 feet` (`exact 1/4 mile`) down the interstate.',
          'Disabled on an **undivided 2-lane rural road** on straight level ground: place triangles at **`100 feet` ahead**, **`10 feet` behind**, and **`100 feet` behind** within `10 minutes`!',
        ],
        nonExamples: [
          'Placing a triangle 100 feet *ahead* of your rig on a **4-lane Divided Interstate**—on divided/one-way roads, all traffic approaches from behind, so place triangles at **`10 ft, 100 ft, and 200 ft` behind**!',
          'Lighting open-flame fusees or liquid-burning flares next to a leaking fuel tank or Class 3 Flammable HazMat trailer (`use red reflective triangles ONLY!`).',
        ],
        misconception: 'Using the `10 / 100 / 200 ft` divided-highway triangle pattern on an **undivided two-way** road—two-way roads have oncoming passing traffic from ahead and require **`100 ft` in front + `10 ft` & `100 ft` behind**!',
        dataRows: [
          ['Visual Lead (`12–15 sec`)', 'City = `~1 block`; Highway = `~1/4 mile` (`1,320 ft` @ `60 mph`)', 'Convex mirrors show wider angle yet make objects look **smaller & farther**'],
          ['Divided / One-Way Triangles', 'Activate 4-ways immediately; place within **`10 minutes`** at **`10 ft`, `100 ft`, `200 ft` rear**', 'Hold triangle between yourself and traffic while walking out for protection'],
          ['Undivided 2-Way / Blind Curve', '2-Way: **`100 ft` ahead + `10 ft` & `100 ft` rear**; Blind hill/curve: rear **`100–500 ft`**', 'Never use flame flares near fuel leaks or explosive/flammable cargo'],
        ],
        retrieval: [
          'Compare exact warning-triangle distances on a Divided Interstate versus an Undivided Two-Way Highway.',
          'Within how many minutes of stopping on a shoulder must emergency triangles be placed, and how far back if parked just beyond a blind hill?',
        ],
        transfer: 'Ask first on every disabled-rig question: **"Divided/One-Way (`10, 100, 200` rear) or Undivided Two-Way (`100` front + `10, 100` rear) or Blind Curve (`100–500` rear)?"**',
        check: {
          prompt: 'A commercial straight truck breaks down on the shoulder of a straight, flat, undivided two-lane rural highway. After activating 4-way flashers, where must the three reflective warning triangles be placed within 10 minutes?',
          answerIndex: 0,
          choices: [
            '100 feet ahead, plus 10 feet and 100 feet to the rear.',
            '10 feet, 100 feet, and 200 feet exclusively to the rear.',
            '50 feet ahead, 50 feet beside the cab, and 300 feet behind.',
            '10 feet, 25 feet, and 50 feet behind the left rear bumper.',
          ],
          rationale: 'Under 49 CFR 392.22, on an undivided two-lane highway carrying two-way traffic, drivers place one triangle 100 feet in front of the vehicle and two triangles behind it at 10 feet and 100 feet (whereas 10/100/200 feet all behind applies to divided or one-way highways).',
        },
      },
      {
        heading: 'Speed & Space Management: Stopping Distance Physics & Following-Distance Rule',
        content: 'Total Stopping Distance for an **air-braked** CMV sums **four additive components**: `Perception Distance (~1.75s) + Reaction Distance (~0.75s) + Air-Brake Lag Distance (~0.5s, while air travels through lines!) + Effective Braking Distance`! While perception, reaction, and lag scale *linearly* with speed (`v`), **Braking Distance scales with the SQUARE of speed (`v²`, kinetic energy `½mv²`)**: **doubling speed (`30 -> 60 mph`) multiplies braking distance & crash energy by `4×`**, and **tripling speed (`20 -> 60 mph`) multiplies them by `9×`**! At `55 mph`, a heavy air-braked rig needs **`> 450 feet` (`longer than a 300-ft football field + end zones!`)** on dry pavement! Surprising CDL physics fact: an **EMPTY truck actually requires a LONGER stopping distance than a fully loaded truck** because stiff heavy-duty springs bounce lightly loaded tires off the pavement (`less normal-force traction & wheel lockup`)! Wet roads **double (`2×`)** stopping distance (`reduce speed by ~1/3`), packed snow cuts traction sharply (`reduce speed by 1/2`), and glare ice requires creeping (`or parking safely off the road!`). For **Following Distance**, apply the **1-Second-per-10-Feet Rule**: allow **`1 second` for every `10 feet` of vehicle length under `40 mph`**, and **add `+1 extra second` at `>= 40 mph`** (`e.g., 60-ft rig @ 55 mph = 6 + 1 = **7 seconds**`)!',
        keyTerms: ['4-Part Air-Brake Stopping Distance', 'Quadratic Speed Rule (`2× Speed = 4× Braking`)', 'Empty Trucks Stop LONGER Than Loaded!', 'Following Rule (`1s / 10 ft`, `+1s >= 40 mph`)', 'Adverse Weather Speed Cuts (`-1/3 Wet, -1/2 Snow`)'],
        examples: [
          '`50-foot` truck-tractor at `35 mph` (`< 40 mph`): minimum **`5 seconds`** following distance; that same `50-foot` rig at `55 mph` (`>= 40 mph`): `5 + 1` = **`6 seconds`**!',
          'Wet asphalt rainstorm when traffic normally flows at `60 mph`: cut speed by **`1/3` (`down to ~40 mph`)**; on packed snow, cut speed by **`1/2` (`down to <= 30 mph`)**!',
        ],
        nonExamples: [
          'Assuming an empty bobtail tractor or empty flatbed stops *shorter* than an 80,000-lb loaded rig—stiff unloaded suspension causes wheel hop and **longer** stopping distances!',
          'Tailgating at 2 seconds in a 65-foot combination at 60 mph (`needs ceil[65/10] + 1 = 7 + 1 = **8 seconds**!`).',
        ],
        misconception: 'Thinking heavy weight always increases stopping distance—brakes, tires, and stiff leaf/air springs on CMVs are engineered for **max gross weight**, so **empty/bobtail** rigs have less tire-to-road traction and take **longer** to stop on normal pavement!',
        dataRows: [
          ['Speed vs Braking (`v²`)', '`2×` speed -> **`4×`** braking distance/impact; `3×` speed -> **`9×`**', 'At `55 mph` dry, air-braked CMV needs `> 450 ft` (`include ~32–40 ft 0.5s lag!`)'],
          ['Following Cushion Formula', '`< 40 mph`: **`ceil(Length_ft / 10)` sec** | `>= 40 mph`: **`ceil(Length_ft / 10) + 1` sec**', 'Example: `60-ft` rig = `6 sec` (`<40 mph`) or **`7 sec`** (`>=40 mph`)'],
          ['Surface Traction Adjustments', 'Wet road: **-1/3 speed** (`2×` stop dist) | Packed snow: **-1/2 speed**', 'Slippery ice: slow to a crawl & exit safely as soon as possible'],
        ],
        retrieval: [
          'Why does an empty tractor-trailer take longer to stop on dry pavement than when loaded to 80,000 lb?',
          'How many seconds of following distance are required for a 60-foot combination traveling at 55 mph?',
        ],
        transfer: 'Calculate `ceil(Length / 10) + (Speed >= 40 ? 1 : 0)` immediately on following-distance items, and square the speed ratio (`[V2/V1]²`) on braking/impact items.',
        check: {
          prompt: 'A driver operates a 60-foot tractor-semitrailer at 55 mph on dry, clear interstate pavement. Under standard CDL space-management rules, what minimum following interval is required?',
          answerIndex: 0,
          choices: [
            'At least 7 seconds (6 base plus 1 extra above 40 mph).',
            'At least 4 seconds matching passenger-car highway spacing.',
            'At least 6 seconds regardless of whether velocity exceeds 40 mph.',
            'At least 12 seconds on dry daytime pavement.',
          ],
          rationale: 'The CDL following-distance rule requires 1 second per 10 feet of vehicle length below 40 mph (60 / 10 = 6 seconds) plus 1 additional second at speeds of 40 mph or greater, yielding 6 + 1 = 7 seconds.',
        },
      },
      {
        heading: 'Night/Fog Visibility, Hand-Held Phone Bans & Commercial 0.04% BAC / Implied Consent',
        content: 'At night, **never overdrive your headlights**: if low beams illuminate `~250 feet` ahead (`high beams ~350–500 feet`) and your `55 mph` stopping distance exceeds `450 feet`, driving `55 mph` on low beams means **you cannot stop within the distance you can see**! Dim high beams within **`500 feet`** of an oncoming vehicle AND within **`500 feet`** when following another vehicle; if blinded by oncoming high beams, **look toward the right-edge white fog line** (`never stare at the glare!`). In **heavy fog**, use **LOW-beam headlights + fog lights + 4-way flashers** (`high beams reflect straight back off water droplets into your eyes!`). Under **49 CFR 392.80 & 392.82**, commercial drivers are **strictly prohibited** from texting OR holding a hand-held mobile phone (`reaching, dialing >1 button, or holding—even while temporarily stopped at a red traffic light!`, carrying civil fines + `60/120-day` CDL disqualifications for repeat offenses). Under **49 CFR 383.51**, the **commercial BAC per-se DWI limit in a CMV is `0.04%`** (`half of 0.08%!`): **`>= 0.04%` BAC (or refusing an Implied Consent test, or DUI in your personal car, or leaving the scene / felony)** triggers a **1-year CDL Disqualification** (`3 years if hauling HazMat`; **lifetime** on a 2nd offense; **lifetime without reinstatement** if using a CMV for controlled-substance felony trafficking!), while **any detectable alcohol (`> 0.00% to < 0.04%`)** places the driver **Out of Service for `24 hours`**!',
        keyTerms: ['Overdriving Headlights (`250 ft` Low / `350–500 ft` High)', 'Fog = Low Beams ONLY (`500 ft` Dim Rule)', 'Hand-Held Phone Ban (`49 CFR 392.82`, Even at Red Lights)', 'Commercial `0.04%` BAC (`1-Yr` / `3-Yr HazMat` / `Lifetime 2nd`)', 'Detectable Alcohol `< 0.04%` = `24-Hour` Out of Service'],
        examples: [
          'Driving in dense morning fog: switch immediately to **low beams** (`never high beams`) so light doesn\'t backscatter off fog droplets.',
          'CMV driver blows **`0.02%` BAC** at a weigh station: placed **Out of Service for `24 hours`** (`49 CFR 392.5`); blowing **`0.04%` BAC** triggers a **1-year CDL Disqualification** (`3 years` if placarded HazMat)!',
        ],
        nonExamples: [
          'Picking up a smartphone while stopped at a red traffic signal in a running CMV—`49 CFR 392.82` defines `"driving"` to include temporary stops due to traffic/signals (`hands-free 1-touch mounted voice only!`).',
          'Thinking a DUI conviction in your **personal pickup truck** on Saturday night leaves your weekday CDL untouched—a personal-vehicle DUI **STILL triggers a 1-year CDL disqualification**!',
        ],
        misconception: 'Assuming `< 0.04%` BAC (`e.g., 0.02%`) is legal in a commercial truck—`49 CFR 392.5` bans consuming alcohol within **4 hours** before going on duty and mandates an immediate **`24-hour` Out-of-Service order** for any detectable alcohol presence!',
        dataRows: [
          ['Headlights & Fog', 'Low beams `~250 ft`, High beams `~350–500 ft`; dim within **`500 ft`** oncoming/following', 'In fog/snow: **LOW beams ONLY**; oncoming glare: watch **right white edge line**'],
          ['Alcohol / Implied Consent (`383.51`)', '`>0.00%–<0.04%` = **`24-hr` Out of Service** | **`>= 0.04%` (or test refusal)** = **`1-yr` CDL loss**', '`3-yr` loss if HazMat; **Lifetime** on 2nd offense (`or 1st drug-trafficking felony`)'],
          ['Mobile Phone Ban (`392.82`)', 'No hand-held phone or texting (`>1 button` or reaching out of seatbelt) including red lights', '2nd/3rd serious violations within 3 yrs = **`60-day` / `120-day`** CDL disqualification'],
        ],
        retrieval: [
          'Contrast the legal consequences for a CMV driver with a 0.02% BAC versus a 0.04% BAC (and if hauling HazMat).',
          'Why must high-beam headlights never be used in thick fog, and within what distance must high beams be dimmed for other traffic?',
        ],
        transfer: 'Separate `24-Hour Out of Service (< 0.04% detectable)` from `1-Year Disqualification (>= 0.04%, Refusal, or Personal-Car DUI; 3-Year if HazMat; Lifetime 2nd)`.',
        check: {
          prompt: 'A CDL holder operating a non-HazMat Class A tractor-trailer submits to a roadside breath test showing a 0.04% blood alcohol concentration on a first offense. Under 49 CFR 383.51, what mandatory federal licensing sanction applies?',
          answerIndex: 0,
          choices: [
            'Disqualification of commercial driving privileges for at least 1 year.',
            'A 24-hour roadside rest order with zero impact on CDL status.',
            'No federal penalty because 0.04% sits below the 0.08% passenger threshold.',
            'A 30-day administrative warning unless property damage occurred.',
          ],
          rationale: 'Under 49 CFR 383.51, a blood alcohol concentration of 0.04% or higher while operating a commercial motor vehicle triggers a mandatory 1-year CDL disqualification on a first offense (3 years if transporting placarded hazardous materials, and lifetime on a second offense).',
        },
      },
    ],
  },
  {
    domainNumber: 2,
    summary: 'Master steep downgrade gear selection, 5-mph snub braking, brake fade prevention, railroad crossing stops (15–50 ft), skid/hydroplaning/ABS control, steer-tire blowout physics, Class B:C fire response, and 49 CFR 393 Cargo Securement WLL, tie-down counts, and Federal Bridge Formula weights.',
    objective: 'Execute mountain-grade snub braking, recover safely from skids, blowouts, and fires, and verify cargo securement WLL, tie-down counts, and axle/bridge weight compliance.',
    sections: [
      {
        heading: 'Mountain Grade Ascent/Descent, Snub Braking (5 mph Drop) & Brake Fade',
        content: 'Gravity accelerates a heavy rig relentlessly down steep grades—and **heated drum brakes expand away from brake linings**, causing catastrophic **Brake Fade** (`requiring harder and harder pedal pressure until brakes stop working completely!`, made far worse if individual brakes are **out of adjustment**, overloading the remaining adjusted brakes!). Before starting down ANY steep downgrade: **(1) Assess total weight, grade length, steepness (`%`), road/weather**, and **(2) Downshift BEFORE the crest into a low enough gear** (`often lower than the gear needed to climb that same hill!`) so your **engine retarder (`Jake brake`) and transmission gearing** hold speed mostly in check (`NOTE: turn OFF engine retarders on wet, snowy, or icy slick roads to prevent drive-wheel skids!`). When service brakes are needed on a long downgrade, use the **Snub Braking Method** (`NEVER ride/drag light continuous pedal pressure, and NEVER "fan" air pressure away!`): `(1)` know your **Safe Speed** (`e.g., 40 mph`), `(2)` when speed reaches `40 mph`, apply brakes **firmly enough (`~3 seconds`) to drop speed by `5 mph` (`down to 35 mph`)**, `(3)` **release the brakes** to let drums cool while creeping back from `35 -> 40 mph`, and `(4)` repeat! If brakes fail on a grade, **take an Escape / Runaway Truck Ramp immediately**!',
        keyTerms: ['Downshift BEFORE the Downgrade Crest', 'Snub Braking (`-5 mph` in `~3 Seconds`)', 'Thermal Drum Expansion & Brake Fade', 'Disable Engine Retarder (`Jake`) on Slick Ice/Wet', 'Runaway Truck Escape Ramps'],
        examples: [
          'Posted safe truck descent speed is **`35 mph`**: downshift before the crest; each time speed reaches `35 mph`, brake firmly for `~3 seconds` down to **`30 mph` (`5 mph` below safe speed)**, then release until speed returns to `35 mph`!',
          'Encountering freezing rain on a mountain pass: **switch OFF the engine brake (`retarder`)** immediately so unmodulated compression braking on the drive wheels doesn\'t trigger a tractor jackknife!',
        ],
        nonExamples: [
          'Applying light, continuous foot pressure ("riding the brakes") all the way down a 6-mile 6% grade—continuous friction prevents drum cooling and guarantees **Brake Fade** and wheel fires!',
          'Shifting into a lower gear *halfway down* a steep grade (`in a heavy manual transmission you may miss the gear and get stuck free-wheeling in Neutral!`).',
        ],
        misconception: 'Believing the gear used to *climb* a 6% hill is always low enough to *descend* that 6% hill—gravity *helped* slow you going up, whereas gravity *pushes* 80,000 lb going down, often requiring a **lower gear going down than going up**!',
        dataRows: [
          ['Pre-Crest Gear Selection', 'Select low gear **BEFORE** starting down (`often lower than climb gear`)', 'Never shift on a steep downgrade (`risk of getting stuck in Neutral!`)'],
          ['Snub Braking Cycle', 'At `Safe Speed`, brake firmly (`~3s`) to **`Safe Speed - 5 mph`**, release, repeat', 'Prevents continuous frictional overheating & **Brake Fade**'],
          ['Engine Retarder (`Jake`)', 'Assists service brakes on **dry** downgrades', '**TURN OFF** on wet, snowy, or icy roads (or bobtail/empty slick surfaces)!'],
        ],
        retrieval: [
          'Walk through the exact speed numbers of the Snub Braking cycle when your safe downgrade speed is 40 mph.',
          'Why must a driver switch off the engine retarder (Jake brake) when roads turn icy or slick?',
        ],
        transfer: 'Pair `Low Gear BEFORE Crest` + `5-mph Snub Drops` on dry grades, and immediately flip `Engine Retarder -> OFF` whenever traction drops.',
        check: {
          prompt: 'A driver determines that 40 mph is the safe speed for descending a steep 5-mile mountain grade in an 80,000-lb tractor-trailer. How is the proper snub-braking cycle executed?',
          answerIndex: 0,
          choices: [
            'At 40 mph, brake firmly for ~3 seconds down to 35 mph, release, and repeat.',
            'Hold continuous 10-psi pedal drag to keep the speedometer pinned at 40 mph.',
            'Let speed climb to 55 mph, then slam full brakes down to 20 mph.',
            'Pump the pedal rapidly four times per second to cool the S-cam rollers.',
          ],
          rationale: 'Proper snub braking begins in a low gear selected before the crest: whenever the rig reaches safe speed (40 mph), apply the brakes firmly enough (~3 seconds) to reduce speed to 5 mph below safe speed (35 mph), then release the brakes so they cool while returning to 40 mph.',
        },
      },
      {
        heading: 'Roadway Hazards, Railroad Crossings (15–50 ft) & Overhead Clearance',
        content: 'Commercial drivers scan constantly for work zones, disabled vehicles, foreign objects (`roadway debris/retreads`), and clearance traps. Never trust posted bridge height signs blindly—**asphalt repaving or packed snow reduces actual bridge clearance**, and an **empty trailer rides HIGHER** on uncompressed springs than a loaded trailer! If unsure whether your `13\'6"` trailer clears an overpass, **slow down/stop safely and verify rather than wedging under a bridge**. At **Railroad-Highway Grade Crossings (`49 CFR 392.10`)**: **(1) NEVER shift gears while crossing tracks** (`stalling or missing a gear strands 70 feet of trailer on the rails!`); **(2)** remember a `60-ft` rig needs **`>= 14–15+ seconds`** to clear a single track (`> 15 seconds` for double tracks!), and ensure there is **full room on the far side** before starting across; and **(3)** vehicles **MANDATED to make a complete stop `15 to 50 feet` from the nearest rail** include: **Passenger Buses**, **School Buses**, **Placarded HazMat Vehicles**, and **Cargo Tankers transporting hazardous materials (`including empty unpurged residue tanks!`)** (`4-ways ON while crossing for buses/HazMat as required; look & listen both ways`). If ever stranded on tracks, evacuate away from the tracks **at a `45-degree angle TOWARD` the approaching train** (`to avoid flying wreckage`) and call the **blue Emergency Notification System (`ENS`) sign phone number + DOT crossing ID** first!',
        keyTerms: ['Empty Trailers Sit Higher & Repaving Shrinks Clearance', 'Never Shift Gears on Railroad Tracks', 'Mandatory `15–50 ft` RR Stop (`Bus, School, Placarded HazMat`)', '`>= 14–15 Seconds` Track-Clearing Time', 'Blue `ENS` Sign & Evacuate `45°` Toward Train'],
        examples: [
          'Hauling a placarded Class 3 gasoline tanker approaching an unflagged rural rail crossing: come to a **complete stop between `15 feet` and `50 feet`** before the nearest rail, listen/look both ways, and cross in a **single gear without shifting**!',
          'Trailer stalls dead on railroad tracks with no train yet in sight: call the **railroad emergency number on the blue `ENS` sign** (`giving the 6-digit + letter crossing ID`) BEFORE calling a tow truck!',
        ],
        nonExamples: [
          'Pulling onto railroad tracks behind stopped traffic when there isn\'t `75+ feet` of clear space past the far rail—leaving the tail of your trailer overhanging the tracks!',
          'Running away *down the tracks in the same direction the train is traveling* when a collision is imminent—the train pushes debris forward down the trackbed; run **away at `45°` toward the direction the train is coming from**!',
        ],
        misconception: 'Assuming an empty trailer that cleared a `13\'6"` bridge yesterday while carrying `44,000 lb` will still clear it today **empty**—unloaded suspension springs lift the trailer roof several inches higher!',
        dataRows: [
          ['Mandatory RR Stop (`15–50 ft`)', 'Passenger/School Buses, **Placarded HazMat**, & HazMat Cargo Tanks (even empty residue!)', 'Stop `>= 15 ft` and `<= 50 ft` from nearest rail; **NEVER shift gears on tracks**'],
          ['Overhead Bridge Clearance', 'Repaved asphalt or packed snow shrinks clearance; **empty rigs stand taller**!', 'Tilt/crowned shoulders also raise trailer corners under arched bridges'],
          ['Stalled on RR Tracks', '1st call: **Blue `ENS` Railroad Sign #** (with Crossing ID), then `911`', 'If train approaches: evacuate at **`45°` angle toward** oncoming train'],
        ],
        retrieval: [
          'What is the exact statutory stopping-distance window before the nearest railroad rail for a placarded HazMat truck or bus, and why is shifting on tracks forbidden?',
          'Two reasons a bridge marked 13 ft 7 in might still clip a 13 ft 6 in trailer?',
        ],
        transfer: 'Check `15–50 ft` + `Zero Shifting on Rails` + `Blue ENS Sign First` on rail questions, and check `Repaving + Empty Spring Height` on bridge clearances.',
        check: {
          prompt: 'A driver transporting placarded Class 2.1 Flammable Gas cylinders approaches an uncontrolled railroad grade crossing with no gate or police officer. What action does 49 CFR 392.10 require?',
          answerIndex: 0,
          choices: [
            'Stop between 15 and 50 feet from the nearest rail and do not shift on the tracks.',
            'Slow to 10 mph without stopping and upshift across the rails for momentum.',
            'Stop within 5 feet of the rail so the nose clears the sightline.',
            'Sound the air horn twice and maintain highway cruise control.',
          ],
          rationale: 'Under 49 CFR 392.10, placarded HazMat vehicles and passenger/school buses must come to a full stop no closer than 15 feet and no farther than 50 feet from the nearest rail, verify both directions are clear, and cross without shifting gears on the tracks.',
        },
      },
      {
        heading: 'Skid Recovery, Hydroplaning, ABS, Evasive Counter-Steering & Off-Road Recovery',
        content: '**Hydroplaning** occurs when tires lose road contact and ride on a wedge of water—starting as low as **`30 mph`** when standing water + worn tread or **low tire inflation pressure** combine! If hydroplaning starts: **DO NOT apply the brakes**—instead, **release the accelerator and push in the clutch** so wheels spin up and regain traction! For **Drive-Wheel Skids** (`most common on ice`): `(1)` **Stop Braking** (`unlock wheels—locked wheels cannot steer or track!`), `(2)` **De-clutch**, and `(3)` **Counter-steer (`turn quickly in the direction the rear is sliding / toward your intended lane path`)**, then counter-steer back promptly as the rig straightens so it doesn\'t whip the opposite way! **Anti-Lock Braking Systems (`ABS`)** (`mandatory on tractors built >= Mar 1, 1997; air-braked trailers/trucks >= Mar 1, 1998; yellow trailer ABS lamp on left trailer side!`) **DO NOT shorten dry stopping distance**—instead, ABS **prevents wheel lockup so you retain steering control during hard braking**! With ABS (`whether on tractor, trailer, or both`), **brake the exact same normal way** (`apply only the braking force needed; NEVER pump ABS brakes!`), and if the yellow ABS malfunction lamp lights up, **normal service foundation brakes STILL WORK** (`drive safely and repair ABS soon`). If forced onto a drop-off unpaved shoulder (`Off-Road Recovery`), **avoid braking**, stay straddling/on the shoulder until slowed (`< ~20 mph`), then turn back sharply (`~1/4 turn`) across the pavement lip so the edge doesn\'t scrub and flip you into oncoming traffic!',
        keyTerms: ['Hydroplaning (`>= 30 mph`: Release Gas + Push Clutch, NO Brakes!)', 'Drive-Wheel Skid (`Release Brake -> Steer Into Skid -> Counter-Steer`)', 'ABS Purpose (`Steering Control, NOT Shorter Dry Stops`)', 'Yellow ABS Lamp (`Foundation Brakes Still Work!`)', 'Quick Evasive Steering Beats Stopping at Highway Speed'],
        examples: [
          'Front wheels begin hydroplaning on a rain-slick interstate at `45 mph`: **keep off the brake pedal**, **ease off the accelerator**, and **push in the clutch** until tires bite pavement again.',
          'Spotting a stalled car blocking your lane `120 feet` ahead at `55 mph` (`stopping takes >450 ft!`): **steering quickly around it (`evasive turn + counter-steer`)** succeeds in far less distance than trying to stop in a straight line (`never apply brakes WHILE turning the wheel!`)!',
        ],
        nonExamples: [
          'Slamming the brakes when hydroplaning or skidding on black ice—locking the front wheels eliminates **100% of steering ability** (`the truck slides straight ahead regardless of where the steering wheel points!`).',
          'Parking the rig on the shoulder waiting for a tow truck solely because the dash/trailer **yellow ABS malfunction lamp** turned on—foundation air brakes still function normally (`just drive cautiously without anti-lock backup until serviced`)!',
        ],
        misconception: 'Thinking **ABS lets you drive faster or follow closer** because it shortens stopping distance—ABS only stops wheels from locking so you can **steer around hazards** (`on loose gravel or fresh snow, ABS can actually lengthen stopping distance slightly`)!',
        dataRows: [
          ['Hydroplaning (`>= 30 mph`)', 'Water wedge lifts low-tread / underinflated tires off pavement', '**Release accelerator + push in clutch** — **DO NOT BRAKE!**'],
          ['ABS (`Yellow Lamp`)', 'Prevents wheel lockup to **preserve steering control** under hard braking', 'Brake normally (**never pump ABS!**); if ABS fails, standard brakes still work'],
          ['Evasive Turn & Off-Road', 'You can almost always **turn faster than you can stop** (`do NOT brake while turning!`)', 'Drop-off shoulder: **stay on shoulder without braking** until slow, then cut sharply back'],
        ],
        retrieval: [
          'What is the exact three-action driver response to hydroplaning, and why is braking dangerous?',
          'Does ABS reduce normal stopping distance, and what happens to your foundation brakes if the yellow ABS malfunction light comes on?',
        ],
        transfer: 'Remember **Locked Wheels = Zero Steering**: release brakes in skids/hydroplaning, never pump ABS, and never yank back onto a high pavement edge at highway speed.',
        check: {
          prompt: 'During heavy rain at 45 mph, the steering suddenly feels loose and effortless as the tractor begins hydroplaning on standing water. Which immediate response restores tire traction safely?',
          answerIndex: 0,
          choices: [
            'Release the accelerator and depress the clutch without applying the brakes.',
            'Apply firm continuous foot-brake pressure while downshifting two gears.',
            'Pull the yellow parking-brake valve halfway out to anchor the rear tandems.',
            'Accelerate briskly so front tire rotation clears water out of the tread.',
          ],
          rationale: 'Braking during hydroplaning locks the wheels and triggers a spin or jackknife; releasing the accelerator and pushing in the clutch slows the wheels smoothly without braking torque until they sink back through the water film onto the pavement.',
        },
      },
      {
        heading: 'Vehicle Emergencies: Steer-Tire Blowouts, Brake Failure & Truck Fires (PASS)',
        content: 'Counterintuitive CDL survival rule on **Front Steer-Tire Blowouts**: your natural reflex when a front tire explodes (`loud bang + violent pull toward the blown side!`) is to slam the brakes—**DO NOT BRAKE!** Braking shifts thousands of pounds onto that shredded front rim, digging it into the asphalt and flipping or spinning the rig! Instead: **(1) Grip the steering wheel firmly with both hands**, **(2) Stay OFF the brake—even accelerate slightly for a split second if needed to stabilize steering control!**, **(3) Let the rig coast down gradually**, and **(4) Brake gently ONLY once slowed to a safe crawl** (`< 20 mph`) and pull completely off the road! For **Truck Fires**: pull into an open area (`away from buildings, trees, brush, other vehicles, or fuel pumps!`), call `911`, and know **what NOT to do**: **(1) Engine Fire**: turn off engine ASAP and **DO NOT open the hood** (`opening the hood feeds oxygen into the fire—shoot extinguisher through louvers/radiator or from underneath!`); **(2) Tire Fire**: **water/cooling** is best (`standard B:C dry-chemical extinguishers often cannot cool a deep rubber tire fire enough to stop re-ignition—haul/unhook trailer if safe or keep moving briefly only to clear hazards, keep distance from exploding hot tires!`); **(3) Electrical / Fuel / Oil (`Class B & C`)**: **NEVER pour water on gasoline/oil (`spreads burning fuel!`) or live electrical fires (`shock!`)**—use a **`B:C` or `A:B:C`** extinguisher aimed at the **BASE** of the fire from **upwind** (`PASS: Pull, Aim at base, Squeeze, Sweep`)!',
        keyTerms: ['Steer-Tire Blowout (`Grip Wheel + Stay OFF Brakes until Slow!`)', 'Engine Fire (`Shut Off + Keep Hood CLOSED!`)', 'Class `B:C` vs `A:B:C` Extinguisher (`>= 5 B:C` General / `>= 10 B:C` HazMat)', 'Never Put Water on Fuel/Oil (`Spreads Flames!`)', 'PASS Technique (`Upwind, Aim at Base`)'],
        examples: [
          'Left front `12,000-lb` steer tire blows at `62 mph`: hold the wheel firmly at `9 and 3 o\'clock`, **keep your foot OFF the brake pedal** (`brief gentle throttle if needed to hold straight`), coast down below `20 mph`, then brake gently onto the shoulder!',
          'Smoke pours from under the tractor hood: pull into a clear paved lot away from structures, shut off the ignition, and **keep the hood latched shut** while discharging the extinguisher through intake louvers or from beneath.',
        ],
        nonExamples: [
          'Stabbing the foot brake immediately upon hearing a front steer tire blow out—weight transfer onto the collapsed front wheel causes catastrophic loss of control!',
          'Throwing a bucket of water onto a diesel/gasoline spill fire (`Class B`)—fuel floats on water and spreads the fire rapidly across the pavement!',
        ],
        misconception: 'Distinguishing a **front steer blowout** (`violent steering pull + heavy cab vibration`) from a **rear dual trailer tire blowout** (`thump/vibration, yet rig continues steering straight because the companion dual carries the load`): in **both**, avoid hard initial braking!',
        dataRows: [
          ['Front Steer Blowout', 'Grip wheel firmly, **STAY OFF BRAKES** (`slight throttle OK to stabilize`), coast slow', 'Brake gently only when nearly stopped; pull completely off pavement'],
          ['Engine Compartment Fire', 'Shut off engine immediately; **DO NOT OPEN THE HOOD!**', 'Opening hood feeds rush of oxygen; shoot extinguisher from underneath/louvers'],
          ['Fire Classes & Extinguisher', '`A` = Wood/Paper/Trash | `B` = Flammable Liquids | `C` = Electrical', 'CMV minimum = **`5 B:C`** (`HazMat = **10 B:C**`); **NEVER water** on `B` or `C`!'],
        ],
        retrieval: [
          'Why is hitting the brakes immediately after a front steer-tire blowout deadly, and what is the correct sequence?',
          'Why must a driver keep the tractor hood closed during an engine fire, and what UL fire-extinguisher rating do general CMVs vs placarded HazMat CMVs require?',
        ],
        transfer: 'Override panic reflexes: **Blowout = NO Brake (`hold wheel`)**; **Engine Fire = NO Open Hood**; **Fuel/Electrical Fire = NO Water (`B:C` upwind at base)**.',
        check: {
          prompt: 'At 60 mph on an interstate, a loud bang and sharp leftward pull signal a left front steer-tire blowout. Which action preserves directional control?',
          answerIndex: 0,
          choices: [
            'Hold the wheel firmly, stay off the brakes until slow, and ease off the road.',
            'Apply full emergency foot-brake pressure before the rim touches asphalt.',
            'Pull the trailer hand valve down to lock the rear tandems straight.',
            'Shift into neutral and yank the yellow parking knob out immediately.',
          ],
          rationale: 'Braking during a front steer-tire blowout throws weight onto the damaged wheel and causes loss of control or rollover; hold the steering wheel firmly with both hands, stay off the brakes (using brief light throttle if needed to maintain control), let the vehicle slow down, and brake gently only at very low speed.',
        },
      },
      {
        heading: 'Cargo Securement (49 CFR 393), Re-Inspection Intervals & Federal Bridge Formula',
        content: 'Drivers—NOT shippers!—are legally responsible (`49 CFR 392.9`) for inspecting cargo securement (`unless it is a shipper-sealed van where inspection is impracticable and the carrier ordered it sealed`). **Mandatory Cargo Inspection Schedule (`49 CFR 392.9(b)`)**: `(1)` **Before** driving, `(2)` **Within the first `50 miles`** after beginning a trip, AND `(3)` **Every `3 hours` OR `150 miles` (`whichever occurs FIRST!`)** or at **every duty-status change**! Under **49 CFR 393 Subpart I**: **(1) Aggregate Working Load Limit (`WLL`)** of all tie-downs must equal **at least `50%` (`1/2`) of total cargo weight** (`e.g., 40,000 lb steel load requires >= 20,000 lb aggregate WLL!`); **(2) Minimum Number of Tie-Downs (`unblocked — not touching headerboard/other cargo`)**: **`1` tie-down** if `<= 5 ft` long AND `<= 1,100 lb`; **`2` tie-downs** if `<= 5 ft` & `> 1,100 lb`, OR `> 5 ft to <= 10 ft` regardless of weight; and for articles **`> 10 ft` unblocked**: **`2` tie-downs for the first `10 ft` + `1` extra tie-down for every additional `10 ft` (`or fraction thereof!`)** (`e.g., 24-ft unblocked lumber bundle = 2 + ceil[14/10] = 2 + 2 = **4 tie-downs**`; *if blocked forward against a headerboard, use `1` per `10 ft` or fraction = `3`!*). Interstate weight limits (`23 CFR 658`): **`20,000 lb` single axle** (`12,000 lb` typical steer rating), **`34,000 lb` tandem axle**, **`80,000 lb` Gross Vehicle Weight**, and **Federal Bridge Formula `W = 500 × [LN/(N-1) + 12N + 36]`** (`requiring 51 ft outer-axle spacing on 5 axles to carry 80,000 lb!`)! A high **Center of Gravity** (`top-heavy cargo`) dramatically raises rollover risk!',
        keyTerms: ['Cargo Re-Check (`<= 50 mi`, then `min[3 hr, 150 mi]`)', 'Aggregate WLL `>= 50%` of Cargo Weight', 'Unblocked Length Tie-Downs (`1`, `2`, or `2 + ceil[(L-10)/10]`)', 'Interstate Caps (`20k` Single / `34k` Tandem / `80k` Gross)', 'Federal Bridge Formula (`W = 500[LN/(N-1) + 12N + 36]`)'],
        examples: [
          'Unblocked `22-foot` steel pipe bundle weighing `28,000 lb` on a flatbed (`not touching bulkhead`): needs **Aggregate WLL `>= 14,000 lb` (`50%`)** AND **`2 + ceil[(22 - 10)/10] = 2 + 2 = 4` tie-downs**!',
          'Five-axle (`N = 5`) tractor-semitrailer with `L = 51 feet` from steer axle to rear trailer axle: `W = 500 × [(51×5)/4 + 60 + 36] = 500 × [63.75 + 96] = 79,875 -> rounded to nearest 500 = **80,000 lb**`!',
        ],
        nonExamples: [
          'Putting only `1` strap over a `4-foot` machine crate weighing **`1,800 lb`** (`unblocked`)—because `1,800 lb > 1,100 lb`, it requires **`2` tie-downs** even though it is under 5 feet!',
          'Waiting `4 hours` (`180 miles`) for your second cargo check—`49 CFR 392.9` mandates re-checking within **`50 miles`** first, then at whichever comes **FIRST** of **`3 hours` or `150 miles`**!',
        ],
        misconception: 'Thinking `"shipper loaded and counted"` absolves the driver on an open flatbed or unlocked dry van—unless the trailer is **formally sealed** with carrier instructions not to break the seal, the **driver is 100% legally responsible** for cargo securement and axle weights!',
        dataRows: [
          ['Re-Inspection Schedule (`392.9`)', '1. Pre-trip; 2. Within first **`50 miles`**; 3. Every **`3 hrs` OR `150 miles`** (whichever first) / duty change', 'Exception: Sealed load ordered not to be opened (still check weight/handling!)'],
          ['Tie-Down Count (`Unblocked`)', '`<=5 ft & <=1,100 lb`: **1** | `<=5 ft & >1,100 lb` or `5–10 ft`: **2** | `>10 ft`: **`2 + ceil[(L-10)/10]`**', 'Aggregate **WLL `>= 50%`** of cargo weight; blocked forward = `1` per `10 ft`'],
          ['Weights & Projecting Rear Load', 'Single `20k` (`12k` steer), Tandem **`34,000 lb`**, Gross **`80,000 lb`** (`51 ft` 5-axle bridge)', 'Load projecting `> 4 ft` past rear requires `18"×18"` red flag (day) / red lamp (night)'],
        ],
        retrieval: [
          'How many tie-downs and what minimum aggregate WLL are required for an unblocked 18-foot, 26,000-lb palletized load not touching a headerboard?',
          'State the exact mileage and hour milestones for mandatory en-route cargo inspections under 49 CFR 392.9.',
        ],
        transfer: 'Check **BOTH** Cargo Securement gates independently: `(1) Sum of Tie-Down WLLs >= 0.50 × Cargo Weight` AND `(2) Tie-Down Count >= Length/Weight Minimum`!',
        check: {
          prompt: 'An unblocked 24-foot steel beam weighing 30,000 lb rests on the middle of a flatbed trailer without touching a headerboard. Under 49 CFR 393 Subpart I, what are the minimum tie-down count and aggregate Working Load Limit?',
          answerIndex: 0,
          choices: [
            'At least 4 tie-downs with an aggregate WLL of at least 15,000 lb.',
            'At least 3 tie-downs with an aggregate WLL of at least 15,000 lb.',
            'At least 2 tie-downs with an aggregate WLL of at least 10,000 lb.',
            'At least 4 tie-downs with an aggregate WLL of at least 30,000 lb.',
          ],
          rationale: 'Because the 24-foot beam is not blocked forward against a headerboard, 49 CFR 393.110 requires 2 tie-downs for the first 10 feet plus 1 tie-down for each additional 10 feet or fraction thereof (14 remaining feet -> +2 = 4 tie-downs), and 49 CFR 393.106 requires an aggregate WLL of at least 50% of cargo weight (30,000 × 50% = 15,000 lb).',
        },
      },
    ],
  },
  {
    domainNumber: 3,
    summary: 'Master all three subsystems of commercial air brakes (service, parking, emergency), compressor/governor 100–125 psi cycling, S-cam drum and slack-adjuster stroke limits, dual pneumatic circuits, 0.5-second brake lag, the exact 7-step air-brake pre-trip leakage/warning/pop-out test, and tank draining.',
    objective: 'Diagnose air-brake supply and foundation components, verify statutory leakage, warning (60 psi), and spring-brake pop-out (20–45 psi) thresholds, and operate air brakes safely.',
    sections: [
      {
        heading: 'Air Brake Supply Subsystem: Compressor, Governor (100–125 psi), Tanks, Dryer & Evaporator',
        content: 'Commercial air brakes combine **three braking systems in one**: `(1)` **Service Brake System** (`foot pedal` during normal driving), `(2)` **Parking Brake System** (`yellow diamond dash knob` — held ON by powerful **mechanical springs** and held OFF by compressed air!), and `(3)` **Emergency Brake System** (`uses parts of both service and parking brakes if air leaks away`). The **Air Compressor** (`driven by engine gears or v-belt; lubricated/cooled by engine oil/coolant or self-lubricated`) pumps air into **Storage Tanks**. The **Air Compressor Governor** controls *when* the compressor pumps: **Cut-In Pressure is `~100 psi`** (`starts pumping`) and **Cut-Out Pressure is `~125 psi`** (`stops pumping`, typically `120–140 psi`). Compressed air carries **moisture and compressor oil**: water + oil collect at the bottom of tanks (`turning to sludge or **freezing solid in winter**, blocking air lines!`). The **Supply (`Wet`) Tank** (`first tank after the compressor`) includes a **Safety Relief Valve set at `150 psi`** (`protects tanks if the governor sticks!`) and manual/automatic **Tank Drains** (`drain manual petcocks at the **end of EVERY driving day**!`). An **Air Dryer** (`desiccant cartridge + purge valve`) removes moisture before the wet tank, and cold-climate rigs may use an **Alcohol Evaporator** (`check & refill alcohol **daily** in icy weather—though you STILL drain manual tanks daily!`).',
        keyTerms: ['3 Systems (`Service, Parking, Emergency`)', 'Governor Cut-In (`~100 psi`) & Cut-Out (`~125 psi`)', 'Safety Relief Valve (`150 psi`)', 'Daily Manual Air-Tank Draining (`Oil + Water Freeze Risk`)', 'Air Dryer & Alcohol Evaporator'],
        examples: [
          'Watching the cab air pressure needles climb to **`125 psi`** followed by a sharp *"psssh!"* purge from the air dryer confirms the **Governor reached Cut-Out**; fanning down to **`100 psi`** restarts pumping (**Cut-In**).',
          'Failing to drain manual air tank petcocks at the end of a humid shift lets condensed water freeze inside brake valves overnight, causing complete air-line blockage at `20°F`!',
        ],
        nonExamples: [
          'Assuming an **Alcohol Evaporator** eliminates the need to drain manual air storage tanks daily—alcohol lowers the freezing point of moisture, yet water and oil sludge still accumulate and MUST be drained!',
          'Confusing the **Governor (`100–125 psi`)** with the emergency **Safety Relief Valve (`150 psi`)**.',
        ],
        misconception: 'Thinking compressed air *applies* the parking brakes—**compressed air actually holds the heavy parking-brake SPRINGS back (`released`)**, so when you pull the yellow knob (exhausting air) or lose air in a leak, **mechanical spring force** clamps the parking brakes ON!',
        dataRows: [
          ['Air Compressor Governor', 'Controls *when* compressor pumps: **Cut-In `~100 psi`**, **Cut-Out `~125 psi`**', 'Compressor itself is driven by engine **gears or V-belt**'],
          ['Supply (`Wet`) Tank Safety', '**`150 psi` Safety Relief Valve** prevents tank explosion if governor fails', 'Drain manual tank valves **at the end of EVERY workday** (`water + oil sludge`)'],
          ['Winter Freeze Protection', '**Air Dryer** extracts water vapor; **Alcohol Evaporator** injects anti-ice vapor', 'Check alcohol jar level **every day** during freezing winter conditions'],
        ],
        retrieval: [
          'What are the three pressure milestones for Governor Cut-In, Governor Cut-Out, and the Tank Safety Relief Valve?',
          'Why must manual air-tank drains be opened fully at the end of every driving day?',
        ],
        transfer: 'Keep the 3 supply PSI numbers straight: **`100 psi` Cut-In -> `125 psi` Cut-Out -> `150 psi` Safety Relief Blow-Off**.',
        check: {
          prompt: 'What component regulates when the engine-driven air compressor starts and stops pumping air into the storage tanks, and at what approximate pressures?',
          answerIndex: 0,
          choices: [
            'The pneumatic governor valve: ~100 psi cut-in and ~125 psi cut-out.',
            'The tank safety relief valve: ~60 psi cut-in and ~150 psi cut-out.',
            'The tractor protection valve: ~20 psi cut-in and ~45 psi cut-out.',
            'The alcohol evaporator valve: ~85 psi cut-in and ~100 psi cut-out.',
          ],
          rationale: 'The air compressor governor monitors reservoir air pressure, signaling the compressor to resume pumping around 100 psi (cut-in) and unload/stop pumping around 125 psi (cut-out), while the 150-psi safety relief valve is an emergency overpressure safeguard.',
        },
      },
      {
        heading: 'Foundation Brakes: S-Cam Drum Mechanics, Slack Adjusters & Pushrod Stroke Limits',
        content: 'At each wheel end, compressed air enters a **Brake Chamber**, pushing a rubber **diaphragm** and steel **pushrod** outward. The pushrod rotates the **Slack Adjuster** (`lever arm`), twisting the **Brake Camshaft (`S-Cam`)**: the S-shaped head forces the **brake shoes and friction linings** apart against the inside of the spinning **Brake Drum** (`creating friction -> heat!`; when the foot pedal is released, air exhausts and **return springs** pull shoes off the drum!). Over time, linings wear thinner so the pushrod must travel **farther** (`out-of-adjustment stroke`): if the pushrod bottoms out against the front of the brake chamber, **braking force drops to ZERO**! Under FMCSA rules: **(1) Brake drums** must have **zero cracks longer than `1/2` the width of the friction area** and zero oil/grease contamination (`minimum brake lining thickness `>= 1/4 inch` on drum shoes!`); **(2) Manual Slack Adjusters** need readjustment whenever pushrod travel exceeds **`1 inch`** (`between 90° applied and released`, or exact chamber-specific stroke chart limits—e.g., `2.0"` max on standard Type-30 clamp chambers, `2.5"` on Type-30 long-stroke!); and **(3) NEVER manually adjust an Automatic Slack Adjuster (`ASA`)** just to clear a violation—an out-of-stroke `ASA` indicates **mechanical wear or broken internal teeth** requiring professional shop repair!',
        keyTerms: ['S-Cam Drum Brake Chain (`Chamber -> Pushrod -> Slack Adjuster -> S-Cam -> Shoes`)', 'Drum Lining Minimum `>= 1/4 inch`', 'Drum Crack Limit (`<= 1/2 Friction Width`)', 'Pushrod Stroke Inspection (`Wheels Chocked, Parking Brakes Released!`)', 'Automatic Slack Adjuster (`Never Re-Adjust Manually to Mask Failure!`)'],
        examples: [
          'Checking S-cam pushrod stroke during pre-trip: **chock the wheels on level ground**, build full air pressure, **release the parking brakes** (`so spring brakes aren\'t already extending the pushrods!`), and verify pushrod travel is within the chamber\'s legal stroke limit (`<= 1"` manual free-pull guideline)!',
          'Finding an **Automatic Slack Adjuster (`ASA`)** exceeding its `2.0-inch` Type-30 stroke limit: take the rig for mechanical repair rather than wrenching the `ASA` hex nut (`manual turning strips the internal ratcheting pawl, so it goes right back out of adjustment!`).',
        ],
        nonExamples: [
          'Trying to pry/measure pushrod free play while the **yellow parking brake is still set ON**—the giant spring is clamping the pushrod tight with `1,500+ lb` of force so it cannot move!',
          'Driving with oil/grease-soaked brake linings or a brake drum cracked all the way across its outer rim.',
        ],
        misconception: 'Thinking `1` slightly out-of-adjustment brake on a 5-axle rig only cuts stopping power by `10%`—the **other `9` brakes must absorb that missing wheel\'s kinetic energy**, overheating them rapidly into **domino Brake Fade** and pulling the rig sideways during hard stops!',
        dataRows: [
          ['S-Cam Action', 'Air -> Chamber Diaphragm -> Pushrod -> Slack Adjuster -> Twists **S-Cam** -> Spreads Shoes', '**Front axle** uses smaller chambers (`no spring parking cans` on standard steer axles)'],
          ['Drum & Lining Limits', 'Drum linings **`>= 1/4 inch`** thick (`disc pads >= 1/8"`); zero grease/oil', 'Drum cracks must NOT exceed **`1/2` width of friction area**'],
          ['Slack Adjuster Check', '**Chock wheels + RELEASE parking brakes** before checking stroke!', 'Out-of-stroke **Automatic Slack Adjuster (`ASA`)** = mechanical defect (`repair, don\'t wrench!`)'],
        ],
        retrieval: [
          'Trace the mechanical path from air entering a brake chamber to friction against the brake drum in an S-cam brake.',
          'Why must wheels be chocked and parking brakes RELEASED before measuring brake-chamber pushrod stroke, and why shouldn\'t drivers manually wrench an out-of-adjustment Automatic Slack Adjuster?',
        ],
        transfer: 'Always verify **`Chock Wheels -> Release Parking Brake`** before any pushrod/leakage test, and flag out-of-stroke `ASAs` for mechanical repair.',
        check: {
          prompt: 'Why is an S-cam foundation brake given that specific name, and what happens inside the wheel assembly when the foot brake is pressed?',
          answerIndex: 0,
          choices: [
            'Its S-shaped cam twists via the slack adjuster, pressing friction shoes outward against the drum.',
            'Its S-shaped air pipe cools compressed nitrogen before entering the wet reservoir.',
            'Its S-shaped leaf spring locks the front steering knuckle during downhill parking.',
            'Its S-shaped diaphragm vents excess compressor oil out of the alcohol jar.',
          ],
          rationale: 'An S-cam brake is named for its S-shaped camshaft: air pressure pushes the chamber pushrod and slack adjuster, twisting the S-cam to force the brake shoes and linings apart against the inner surface of the brake drum.',
        },
      },
      {
        heading: 'Dual Air Brake Circuits, One-Way Check Valves, Spring Brakes & 0.5-Second Brake Lag',
        content: 'For safety redundancy, modern air-braked CMVs use a **Dual Air Brake System** (`two separate independent pneumatic circuits operated by a single dual-circuit foot valve`):\n- **Primary System (`usually Green needle`)**: operates the **rear drive-axle** service brakes.\n- **Secondary System (`usually Red/Orange needle`)**: operates the **front steer-axle** brakes (`plus parts of rear/trailer depending on plumbing`).\n**One-Way Check Valves** sit between the Supply (`Wet`) Tank and the Primary/Secondary tanks so if the compressor or wet tank ruptures, air **cannot leak backward** out of the Primary and Secondary tanks! If one circuit (`say Primary`) springs a major leak, the **low-air warning buzzer/light activates (`>= 60 psi`)** while the remaining intact circuit retains stopping power (`though stopping distance increases sharply—pull over immediately!`). **Spring Brakes** (`mounted piggyback on rear/trailer chambers`) act as both **Parking Brakes** and **Emergency Brakes**: **never apply the foot brake AND parking brake at the same time (`"Compounding"`)** on vehicles without an anti-compounding valve, because `Air Force + Spring Force` together can **shatter brake drums/cams**! Crucially, air takes **`~0.5 seconds` (`1/2 second`)** after your foot hits the pedal just to flow through lines and build chamber pressure (**Air-Brake Lag**): at `55 mph` (`80.7 ft/s`), `0.5s` adds **`~32 to 40 feet`** of pure unbraked travel on top of perception + reaction (`compared to instant incompressible hydraulic fluid`)!',
        keyTerms: ['Dual Air Circuits (`Primary Rear + Secondary Front`, Single Foot Pedal)', 'One-Way Check Valves (`Prevent Backflow`)', 'Spring Brakes (`Held OFF by Air, Applied by Springs!`)', 'Brake Compounding Hazard (`Air + Spring Together`)', '`0.5-Second` Air-Brake Lag (`~35–40 ft` @ `55 mph`)'],
        examples: [
          'Traveling `60 mph` (`88 ft/sec`): `1.75s` perception (`154 ft`) + `0.75s` reaction (`66 ft`) + **`0.50s` air-brake lag (`44 ft` extra!)** = `264 feet` traveled **before the brake shoes even touch the drums**!',
          'Primary tank line bursts: the **One-Way Check Valve** seals the Secondary tank so front brakes still function while the **`<= 60 psi`** buzzer alerts you to pull off immediately (`before pressure falls to 20–45 psi and slams the spring brakes ON!`).',
        ],
        nonExamples: [
          'Expecting full normal stopping power when **spring brakes** pop on automatically at `20–45 psi`—spring brakes are only on rear/tandem axles (`NOT front steer axles!`), so emergency spring-only stopping distances are **much longer** and can skid on wet roads!',
          'Using mechanical spring-brake **caging bolts** to release locked brakes after a leak and then driving down the highway—caging a spring brake **disables BOTH parking and emergency braking** on that wheel (`only cage briefly to tow/move off dangerous tracks!`)!',
        ],
        misconception: 'Thinking hydraulic brakes and air brakes start decelerating at the same instant your foot presses the pedal—hydraulic fluid transmits pressure virtually instantaneously, whereas compressible air adds a **`~0.5-second` (`32–44 ft` at highway speed) Air-Brake Lag**!',
        dataRows: [
          ['Dual Air System', '`1` foot valve operates **Primary (`rear`) + Secondary (`front`)** independent tanks/gauges', '**One-Way Check Valves** block air from leaking backward into a ruptured wet tank'],
          ['Spring Parking/Emergency', '**Air (`>= 60 psi`) holds springs OFF**; losing air (`20–45 psi`) lets springs clamp ON', 'Never **compound** (`foot pedal + parking brake` without anti-compounding valve)'],
          ['Air-Brake Lag (`~0.5 sec`)', 'Extra `1/2 second` for air to flow through valves/lines to wheel chambers', 'Adds `~32–40 ft` at `55 mph` (`~44 ft` at `60 mph`) -> demands wider following cushion!'],
        ],
        retrieval: [
          'Why do air-braked trucks travel roughly 35 to 44 extra feet before decelerating at highway speed compared to hydraulic-braked trucks?',
          'What protects the Primary and Secondary air tanks if the Supply (Wet) tank drain valve breaks off on the highway?',
        ],
        transfer: 'Add `0.5s × (mph × 1.467)` whenever computing **Air-Brake** stopping distance (`4 components`, vs `3 components` for hydraulic!).',
        check: {
          prompt: 'Compared with hydraulic brakes, what causes "air-brake lag," and approximately how much distance does a 0.5-second lag add at 60 mph (88 ft/sec)?',
          answerIndex: 0,
          choices: [
            'Time required for air to flow through lines to wheel chambers, adding ~44 feet.',
            'Governor cut-out cycling inside the wet reservoir, adding ~120 feet.',
            'Slack-adjuster return-spring tension on steer drums, adding ~10 feet.',
            'Compressor belt slip prior to ABS activation, adding ~200 feet.',
          ],
          rationale: 'Unlike incompressible hydraulic fluid, compressed air takes roughly 0.5 seconds after pedal application to flow through pneumatic lines and build pressure in the brake chambers; at 60 mph (88 ft/sec), 0.5 seconds adds 88 × 0.5 = 44 feet to total stopping distance.',
        },
      },
      {
        heading: 'The Mandatory Air-Brake Check ("LAB" / 7-Step Leakage, Warning & Pop-Out Test)',
        content: 'Failing any part of the **Air-Brake Safety Check (`L-A-B`: Leaks, Alarm, Button Pop-Out)** during the CDL skills test is an **automatic failure**! Memorize the exact setup and statutory numbers:\n1. **Setup (`CRITICAL!`)**: Park on **level ground**, **CHOCK the wheels**, build full air pressure (`120–125 psi` cut-out), **turn OFF the engine** (`turn key back to ON so electrical gauges/buzzers have power!`), and **PUSH IN (`RELEASE`) the yellow Parking Brake (and red Trailer Air Supply) knobs** (`you CANNOT test applied leakage with parking brakes set!`).\n2. **Static / Applied Leakage Rate Test (`Hold Full Foot Brake for 1 Full Minute`)**: after the initial needle drop settles, air loss MUST NOT exceed **`<= 3 psi/minute` for a Single Vehicle** (`<= 2 psi/min` static unapplied) or **`<= 4 psi/minute` for a Combination Vehicle (`Tractor-Semitrailer`)** (`<= 3 psi/min` static unapplied; `<= 6 psi/min` applied for triples)!\n3. **Low-Air Warning Test (`Alarm`)**: pump/fan the foot brake—both visual light AND audible buzzer/wigwag **MUST activate BEFORE pressure drops below `60 psi`** (`typically between 55–75 psi; FMVSS 121 floor >= 60 psi`)!\n4. **Spring-Brake Pop-Out Test (`Buttons`)**: continue fanning the brake pedal—the **Tractor Parking (yellow) & Trailer Air Supply (red) valves MUST pop out automatically between `20 psi` and `45 psi`**!\n5. **Compressor Build-Up + Tug + Service Brake Pull Test**: restart engine (`85 -> 100 psi` in **`<= 45 seconds`** at fast idle), test parking brake + trailer hand brake tug (`remove chocks`), then pull forward at **`~5 mph`** and apply foot brake firmly (`checking for delayed stopping or pulling left/right`)!',
        keyTerms: ['Test Setup (`Chock Wheels -> Engine Off / Key ON -> Push Knobs IN!`)', 'Applied Leakage (`<= 3 psi/min` Single / `<= 4 psi/min` Combo)', 'Static Leakage (`<= 2 psi/min` Single / `<= 3 psi/min` Combo)', 'Low-Air Warning (`>= 60 psi` Light + Buzzer)', 'Spring-Brake Valve Pop-Out (`20 to 45 psi`) & `5 mph` Service Check'],
        examples: [
          'Testing a **Class A Tractor-Semitrailer** (`Combination`): chock wheels, full air, engine off/key on, push BOTH yellow & red valves IN, press and hold foot brake firmly for `60 seconds` -> gauge drops from `108 psi` to `105 psi` (`3 psi <= 4 psi/min limit` -> **PASS**)!',
          'Fanning down pressure with ignition key ON: buzzer sounds at **`64 psi`** (`>= 60 psi` -> **PASS**) and yellow/red dash valves snap out at **`32 psi`** (`within 20–45 psi` -> **PASS**)!',
        ],
        nonExamples: [
          'Forgetting to **chock the wheels** before pushing the yellow parking-brake valve IN (`rig rolls away!`), OR forgetting to turn the **key back to `ON`** after shutting off the engine (`electrical low-air buzzer won\'t sound at 60 psi -> automatic CDL fail!`).',
          'Accepting a **`5 psi/minute`** applied leakage loss on a standard 5-axle tractor-semitrailer (`exceeds 4 psi/min max -> Out of Service!`).',
        ],
        misconception: 'Mixing up **Static (`unapplied`)** vs **Applied (`foot on brake for 1 minute`)** air loss limits: remember **`2 / 3` (`Static`: `2` Single, `3` Combo)** and **`3 / 4` (`Applied`: `3` Single, `4` Combo)**!',
        dataRows: [
          ['Leakage Limits (`psi / 1 min`)', '**Single**: `<= 2` Static / **`<= 3` Applied** | **Combination**: `<= 3` Static / **`<= 4` Applied**', 'Chock wheels, engine OFF (`key ON`), **release parking brakes**, hold pedal 1 full minute'],
          ['Low-Air Warning (`Alarm`)', 'Visual light + audible buzzer MUST activate **before dropping below `60 psi`**', 'If key was left OFF, electric buzzer fails to sound!'],
          ['Spring Pop-Out & Build-Up', 'Yellow/Red knobs pop out automatically at **`20–45 psi`**; `85->100 psi` in **`<= 45 sec`**', 'Finish with **`5 mph`** rolling service-brake check (`steering wheel lightly held` for pull)'],
        ],
        retrieval: [
          'Recite the four leakage limits (Single Static, Single Applied, Combo Static, Combo Applied) plus the Low-Air Warning and Spring Pop-Out psi numbers.',
          'What three preparation steps MUST occur before pressing and holding the foot pedal for the 1-minute applied air-leakage test?',
        ],
        transfer: 'Anchor the **L-A-B** numbers cold: **Leaks (`2/3` static, `3/4` applied) -> Alarm (`>= 60 psi`) -> Buttons pop (`20–45 psi`) -> Build (`85–100` in `<= 45s`)**!',
        check: {
          prompt: 'During the pre-trip applied air-leakage test on a Class A tractor-semitrailer (engine off, wheels chocked, parking valves pushed in, full foot-brake held for 1 minute), what is the maximum permissible air-pressure loss?',
          answerIndex: 0,
          choices: [
            'No more than 4 psi in one minute for a two-vehicle combination.',
            'No more than 2 psi in one minute for a two-vehicle combination.',
            'No more than 8 psi in one minute as long as the buzzer stays silent.',
            'No more than 10 psi in one minute prior to governor cut-in.',
          ],
          rationale: 'With the engine off, parking brakes released, and full service foot-brake pressure held steady for 1 full minute after the initial drop, maximum permissible applied air loss is 3 psi/min for a single vehicle and 4 psi/min for a two-vehicle combination (6 psi/min for triples).',
        },
      },
      {
        heading: 'Operating Air Brakes Properly: Controlled vs Stab Braking, Fanning Danger & Winter Parking',
        content: 'On vehicles **WITHOUT ABS** (`or if ABS fails`), emergency stopping uses either:\n- **Controlled Braking (`Squeeze`)**: apply brakes **as hard as you can WITHOUT locking the wheels**, keeping steering wheel movements **very small** while braking (`if you must make a big steering turn, release brake -> steer -> re-brake!`).\n- **Stab Braking**: apply brakes **all the way**, **release as soon as wheels lock up**, and **reapply fully as soon as wheels start rolling again** (`NOTE: it takes up to **1 full second** for wheels to start rolling again after releasing air brakes—don\'t re-stab too fast while wheels are still skidding!`).\n*(On rigs **WITH working ABS**, simply press firmly and hold—**NEVER pump or stab ABS brakes!**)* **NEVER "fan" (`rapidly pump on and off`) air brakes** on downgrades: every release vents compressed air out the exhaust port faster than the compressor can replace it, **draining tank pressure below `60 psi` -> `20–45 psi`**! Also know two critical **Parking Brake exceptions**: **(1) NEVER apply parking brakes on VERY HOT brakes** right after a steep mountain descent (`hot expanded drums will **crack** as they cool and shrink tight around clamped shoes—cool them first!`); and **(2) NEVER leave parking brakes set in wet, freezing weather** when brakes are wet (`linings **freeze solid** to drums—instead, chock wheels or pump gently while moving to dry linings first!`).',
        keyTerms: ['Controlled Braking (`Max Force Without Lockup`)', 'Stab Braking (`Full -> Release on Lock -> Wait ~1s to Roll -> Repeat`)', 'Never Fan Air Brakes (`Vents Air Supply!`)', 'Never Set Parking Brake on Red-Hot Drums (`Cracks Drums!`)', 'Wet Freezing Slush (`Linings Freeze to Drums!`)'],
        examples: [
          'Driving through deep slush at `28°F` before parking overnight: gently apply brakes slightly while rolling to heat and **dry out wet linings** (`or chock wheels on flat ground`) so wet shoes don\'t freeze solid to the brake drums!',
          'Pulling into a brake check area at the bottom of a `7%` grade with smoking-hot drums: park on level ground and **chock wheels while drums cool** BEFORE setting spring parking brakes (`preventing cracked cast-iron drums`).',
        ],
        nonExamples: [
          'Rapidly pumping ("fanning") an air brake pedal down a mountain thinking it "pumps up pressure" like old hydraulic brakes—in an air system, **every release dumps air into the atmosphere**, starving your tanks!',
          'Re-applying Stab Braking `0.1 seconds` after releasing locked air brakes—because of air exhaust lag + heavy wheel inertia, locked wheels take **up to `1 full second`** to start rolling again!',
        ],
        misconception: 'Confusing hydraulic brake pumping with air brakes: pumping low hydraulic brakes can temporarily build fluid pressure, whereas **pumping ("fanning") air brakes BLEEDS AWAY your compressed air supply** until spring brakes lock up!',
        dataRows: [
          ['Controlled vs Stab (`No ABS`)', '**Controlled**: max force *without* lockup | **Stab**: lock -> release (`~1s` roll) -> re-apply', 'With **working ABS**: press firmly & hold (**never stab or pump ABS!**)'],
          ['Never "Fan" Air Brakes', 'Each release vents chamber air out the exhaust port faster than compressor refills', 'Drops air below `60 psi` warning and `20–45 psi` uncontrolled spring lockup'],
          ['Two Parking-Brake Exceptions', '1. **Very hot brakes** (`shrinking drums crack!`) | 2. **Wet freezing weather** (`shoes freeze!`)', 'Dry wet brakes gently before parking, or chock wheels safely on level ground'],
        ],
        retrieval: [
          'Why is "fanning" (repeatedly pressing and releasing) an air-brake pedal so dangerous on a downgrade?',
          'Name the two specific conditions where a CDL driver should NOT set the parking brakes immediately.',
        ],
        transfer: 'Check `ABS Present? (Hold Firm)` vs `No ABS? (Controlled or Stab with 1s roll wait)`, and check `Hot Drums / Wet Freezing` before setting parking brakes.',
        check: {
          prompt: 'Why must a commercial driver avoid repeatedly pressing and releasing ("fanning") the air-brake foot pedal while descending a long grade?',
          answerIndex: 0,
          choices: [
            'Each pedal release vents compressed air faster than the compressor replenishes it.',
            'Repeated pedal strokes overcharge the reservoirs past the 150-psi relief limit.',
            'Pumping air lines forces liquid alcohol backward into the engine crankcase.',
            'Rapid exhaust cycles permanently magnetize the S-cam return rollers.',
          ],
          rationale: 'Every time you release the air-brake pedal, the compressed air inside the brake chambers is exhausted into the atmosphere; fanning bleeds reservoir pressure down faster than the compressor can replace it, risking loss of service brakes and sudden spring-brake lockup.',
        },
      },
    ],
  },
  {
    domainNumber: 4,
    summary: 'Master Class A combination vehicle rollover and jackknife prevention, trailer hand valve and tractor protection valve rules, exact step-by-step fifth-wheel coupling and uncoupling, FMCSA 49 CFR 395 Hours of Service (11h/14h/30m/60-70h/34h/ELD), CDL classes/endorsements, tanker liquid surge, and HazMat awareness.',
    objective: 'Prevent combination rollovers and jackknifes, operate trailer air controls, execute safe fifth-wheel coupling/uncoupling, calculate FMCSA Hours of Service, and apply CDL endorsement, tanker, and HazMat rules.',
    sections: [
      {
        heading: 'Combination Vehicle Physics: Rollover Prevention, "Crack-the-Whip" & Anti-Jackknife',
        content: 'More than **half (`> 50%`) of truck-driver crash deaths result from truck ROLLOVERS**—and combination vehicles have two deadly instabilities straight trucks lack: **(1) High Center of Gravity Rollover**: keep cargo **centered and as LOW as possible** AND go **slowly around ramps/curves** (`posted exit-ramp advisory speeds are designed for low-center passenger cars—a `55 mph` car ramp can roll a loaded truck at `40 mph`!`); **(2) Rearward Amplification ("Crack-the-Whip")**: quick lane changes snap the rear trailer violently (`a `5-axle` tractor-semitrailer takes `6+` seconds; **doubles & triples** amplify whip `2× to 3×` worse and roll the **rear trailer FIRST**!`). **Skids & Jackknifes**: lightly loaded or **bobtail** (`tractor with no trailer!`) rigs are **HARDEST to stop and EASIEST to jackknife** because stiff rear drive springs have minimal weight! If **Tractor Drive Wheels lock** -> **Tractor Jackknife** (`cab spins around to hit trailer`); if **Trailer Wheels lock** -> **Trailer Swing / Jackknife** (`light empty trailers lock easiest; release brakes immediately so rolling trailer tires pull the trailer straight back into line—**NEVER pull the Trailer Hand Valve to straighten a trailer jackknife**, which locks the trailer wheels even harder!`). Allow **extra following space** and **longer passing gaps** in combinations!',
        keyTerms: ['Rollover Prevention (`Low/Centered Load` + Well Below Car Ramp Speed!)', 'Rearward Amplification (`"Crack-the-Whip"` — Doubles/Triples Worst)', 'Bobtail Tractor (`Hardest to Stop!`)', 'Trailer Jackknife Recovery (`Release Brakes — NEVER Use Hand Valve!`)', 'Off-Tracking (`Longer Wheelbase = Wider Cut-In`)'],
        examples: [
          'Trailer begins swinging sideways (`trailer jackknife`) on wet asphalt during braking: **RELEASE the brakes immediately** so the trailer wheels start rolling again and regain side-grip (`pulling the trailer back straight behind the tractor`)!',
          'Driving **bobtail** (`unloaded tractor without a semitrailer`): allow **extra stopping distance** because the giant rear drive brakes have almost zero cargo weight holding the drive tires onto the road!',
        ],
        nonExamples: [
          'Grabbing the **Trailer Hand Valve ("Johnson/Trolley Bar")** to "pull a skidding trailer straight" during a trailer jackknife—the trailer is skidding *because* its wheels are locked; adding more trailer brake **keeps them locked and worsens the swing**!',
          'Taking a cloverleaf freeway exit ramp marked `"35 MPH"` at `35 mph` with a high-cube `80,000-lb` paper-roll load—car ramp signs are often **at or above rollover speed** for top-heavy trucks!',
        ],
        misconception: 'Thinking a **bobtail tractor** (`no trailer`) stops shorter than an `80,000-lb` tractor-trailer—**bobtails actually take LONGER to stop** because virtually all weight sits over the front steer axle while rear drive axles hop and lock!',
        dataRows: [
          ['#1 Rollover Defenses', '1. **Keep cargo as LOW & centered as possible**; 2. **Go SLOW around turns/ramps**', 'Exit ramp signs are for cars—loaded rigs roll well below car ramp speed!'],
          ['Crack-the-Whip', 'Sudden lane-change swerves whip rear trailers (`doubles/triples` roll **last** trailer first)', 'Steer gently and maintain `>= 7–8+ sec` cushion so sudden swerves aren\'t needed'],
          ['Trailer Jackknife Fix', '**Release brakes** so trailer tires roll and regain lateral grip', '**NEVER** apply the Trailer Hand Valve while a trailer is skidding!'],
        ],
        retrieval: [
          'What are the two universal driver rules to prevent combination-vehicle rollovers?',
          'Why is pulling the Trailer Hand Valve during a trailer skid a catastrophic mistake, and what actually straightens the trailer?',
        ],
        transfer: 'Remember **Rolling Tires Track Straight; Locked Tires Slide Sideways**: release brakes on any trailer swing, and treat **Bobtail** + **Empty** + **High CoG** with extra caution.',
        check: {
          prompt: 'If a semitrailer\'s tandem wheels lock up on wet pavement and the trailer begins swinging sideways into a jackknife, what action restores trailer alignment?',
          answerIndex: 0,
          choices: [
            'Release the brakes so the trailer tires roll again and regain road grip.',
            'Pull down firmly on the trailer hand valve to stretch the kingpin.',
            'Pop out the red octagonal trailer air-supply knob to set spring brakes.',
            'Steer hard toward the shoulder while holding maximum foot-brake pressure.',
          ],
          rationale: 'A trailer swings sideways because locked wheels lose all lateral directional traction; releasing the brakes allows the trailer wheels to spin back up and grip the road, naturally pulling the trailer back straight behind the tractor.',
        },
      },
      {
        heading: 'Combination Air Controls: Trailer Hand Valve, Tractor Protection Valve & Glad Hands',
        content: 'Class A combination rigs add **four specialized air components** between tractor and trailer:\n1. **Trailer Hand Valve (`Trolley Valve / Johnson Bar`)**: operates **ONLY the trailer brakes** (`never tractor brakes`). Use it **SOLELY to test trailer brakes** (`tug test!`)—**NEVER use it for parking** (`air can leak out overnight, letting the rig roll away!`) and **NEVER use it while driving to slow down** (`risks locking trailer wheels into a skid!`).\n2. **Tractor Protection Valve (`TPV`)**: mounted on the back of the cab; keeps air inside the tractor if the **trailer breaks away or develops a massive air leak**! Controlled by the **red octagonal `Trailer Air Supply` dash knob**, which pops out automatically when pressure drops into **`20 to 45 psi`**, closing the `TPV` AND triggering trailer emergency brakes!\n3. **Two Color-Coded Air Lines & Glad Hands**:\n   - **Service Line (`BLUE`, controlled by foot brake / trailer hand valve)**: carries variable signal air (`0 psi` until you brake!) to the trailer relay valve.\n   - **Emergency / Supply Line (`RED`, controlled by red `Trailer Air Supply` knob)**: supplies **constant reservoir air** to charge the trailer air tanks AND hold trailer spring/emergency brakes OFF (`if cut/uncoupled, loss of pressure instantly clamps trailer emergency brakes ON!`).\n**NEVER cross Blue and Red glad hands**: crossing them applies zero air to hold emergency brakes off until you step on the foot brake (`releasing brakes when you try to stop!`)!',
        keyTerms: ['Trailer Hand Valve (`Testing ONLY — Never Parking or Driving!`)', 'Tractor Protection Valve (`Closes at 20–45 psi`)', 'Red Octagonal Knob (`Trailer Air Supply`) vs Yellow Diamond (`Parking`)', 'Blue Service Line (`Variable Signal`) vs Red Emergency Line (`Constant Supply`)', 'Crossed Glad Hands Hazard'],
        examples: [
          'Trailer tears loose from the tractor on the highway, snapping both air hoses: the **Red Emergency Line** vents (`instantly locking the trailer\'s emergency brakes!`) AND when tractor pressure drops to **`20–45 psi`**, the **Red Trailer Air Supply knob pops out**, closing the **Tractor Protection Valve** to save the tractor\'s air!',
          'Testing the **Tractor Protection Valve** during pre-trip: build full air, chock wheels, push red knob IN, shut engine off, step repeatedly on the foot brake—verify the red knob pops out between `20–45 psi` (`and air stops blasting out disconnected glad hands`).',
        ],
        nonExamples: [
          'Using the **Trailer Hand Valve** to hold a rig parked on a loading-dock ramp while going inside with paperwork—air pressure bleeds down and the rig rolls away (`ALWAYS use spring parking brakes!`)!',
          'Connecting the **Blue Service hose** to the **Red Emergency glad hand** (`crossed lines`): you won\'t be able to build trailer supply air, or pressing the brake pedal actually *releases* trailer emergency brakes!',
        ],
        misconception: 'Confusing the **Service Line (`Blue`)** and **Emergency/Supply Line (`Red`)**: **Red** has constant air whenever the red dash knob is pushed IN (`charging trailer tanks`); **Blue** has air **ONLY when you press the foot pedal or pull the hand valve**!',
        dataRows: [
          ['Trailer Hand Valve', 'Applies **trailer service brakes ONLY**; use **strictly for testing** trailer brakes', '**NEVER** use for parking (`leaks off!`) and **NEVER** use for highway slowing (`jackknife!`)'],
          ['Red Octagonal Knob & `TPV`', '`Pull OUT` = shuts **Tractor Protection Valve** & sets trailer emergency brakes', 'Pops out automatically at **`20–45 psi`** on trailer breakaway or severe leak'],
          ['Blue vs Red Glad Hands', '**Blue = Service** (`foot pedal / hand valve`); **Red = Emergency/Supply** (`constant air`)', 'Crossing lines prevents normal braking; seal unused glad hands on dummy couplers'],
        ],
        retrieval: [
          'What is the ONLY proper operational use of the Trailer Hand Valve, and why must it never be used for parking?',
          'Contrast the function and air pressure state of the Blue Service air line versus the Red Emergency/Supply air line.',
        ],
        transfer: 'Match color + shape every time: **Yellow Diamond = System Parking**, **Red Octagon = Trailer Air Supply (`TPV`)**, **Blue Hose = Service Signal**, **Red Hose = Constant Supply**.',
        check: {
          prompt: 'What is the sole proper use of the cab-mounted trailer hand valve (trolley valve), and why must it never be used as a parking brake?',
          answerIndex: 0,
          choices: [
            'Testing trailer brakes; air pressure can leak away and release a stationary load.',
            'Holding trailer combinations on hills; spring cans overheat if left set overnight.',
            'Correcting wet-road skids; service air equalizes tractor-to-tandem weight.',
            'Draining moisture from glad hands; constant air purges the relay diaphragm.',
          ],
          rationale: 'The trailer hand valve should be used only to test the trailer brakes (such as during a low-speed tug/roll check); using it while driving risks a trailer skid/jackknife, and using it for parking is dangerous because air pressure can leak out and release the brakes.',
        },
      },
      {
        heading: 'Safe Fifth-Wheel Coupling & Uncoupling: Exact Step-by-Step Sequence',
        content: 'Improper coupling drops `$250,000` loaded trailers onto highways! Memorize the **critical Fifth-Wheel Coupling sequence** (`and NEVER skip visual inspection underneath with a flashlight!`):\n1. **Inspect Fifth Wheel**: plate **properly greased**, tilted down toward rear, **jaws OPEN**, release arm in open position (`no space/damage`).\n2. **Align & Stop IN FRONT of Trailer FIRST**: back straight until fifth wheel is just ahead of trailer nose -> **STOP, set tractor parking brake, get out, and check trailer height**! The trailer nose plate should be **slightly LOWER** than the center of the fifth wheel **so the fifth wheel visibly LIFTS the trailer slightly** when backing under (`if trailer is TOO HIGH, the kingpin **overrides/skips right over** the fifth wheel and smashes into the cab!`).\n3. **Connect Air Lines (`Red->Red`, `Blue->Blue`) & Electrical Cord BEFORE Backing Under** (`keeping trailer brakes LOCKED — do NOT push red Trailer Air Supply knob in yet!`, or connect after aligning while keeping trailer emergency brakes locked) -> **Back Slowly** until fifth wheel locks around the **Kingpin**!\n4. **Tug Test (`Low Gear`)**: keep trailer brakes locked, gently pull forward against the locked kingpin (`1–2x`).\n5. **Visual Flashlight Inspection (`MANDATORY — Tug Test Alone Is NOT Enough!`)**: chock/park, climb under with a flashlight, and verify: **(A) NO SPACE between upper and lower fifth wheel** (`0-inch gap!`), **(B) Locking Jaws are fully closed around the SHANK (`neck`) of the kingpin** (`not the head!`), and **(C) Locking Lever is in `"LOCK"` position with safety latch in place**! Only THEN supply trailer air, raise **Landing Gear FULLY UP** (`crank handle stowed!`), and check clearance (`landing-gear legs vs tractor frame during sharp turns`, tractor frame vs trailer nose)! When **Uncoupling**: park straight, chock trailer wheels, lower landing gear until firm (`just touching/relieving weight without lifting off fifth wheel`), disconnect air/electric (`stowing on dummy couplers`), unlock fifth wheel, pull tractor **only partially clear (`tractor frame still under trailer nose!`)**, STOP, get out, and verify landing gear supports the trailer on firm ground (`use planks on soft asphalt!`) before pulling completely out!',
        keyTerms: ['Trailer Height (`Slightly LOWER -> Fifth Wheel Lifts It!`)', 'High-Hook Hazard (`Kingpin Skips Over Jaws!`)', 'Zero Space Between Upper & Lower Fifth Wheel', 'Locking Jaws Around Kingpin SHANK (`Flashlight Check!`)', 'Landing Gear (`Fully Raised` Coupled / `Pause Frame Under Nose` Uncoupling)'],
        examples: [
          'Checking trailer height before backing under: trailer apron is `2 inches` *above* the fifth-wheel center -> **crank landing gear DOWN** so the fifth wheel ramps under and slightly lifts the trailer (`preventing a high-hook kingpin override`)!',
          'Uncoupling a `44,000-lb` trailer on hot summer asphalt: place heavy **wooden planks** under the landing-gear sand shoes, and after pulling the fifth wheel free, **stop with the tractor frame still underneath the trailer nose** to confirm the legs aren\'t sinking before driving clear!',
        ],
        nonExamples: [
          'Relying on a **Tug Test alone** without crawling under to shine a flashlight into the throat of the fifth wheel—a kingpin caught on top of the jaw lip can pass one gentle tug and **drop the trailer at the first highway bump**!',
          'Leaving trailer landing gear raised `"just 3 inches off the pavement"` to save cranking time—`3 inches` snags railroad humps and highway dips! **Always raise landing gear ALL THE WAY UP**!',
        ],
        misconception: 'Thinking a small `1/2-inch` gap between the trailer apron (`upper fifth wheel`) and tractor fifth wheel (`lower fifth wheel`) is normal grease clearance—**ANY visible gap means the kingpin rode up on top of the jaws (`false couple`)**!',
        dataRows: [
          ['Pre-Hook Height Check', 'Trailer apron slightly **LOWER** than fifth-wheel center (`fifth wheel lifts trailer`)', 'Too high = **Kingpin overrides jaws** (`smashes back of cab / drops trailer!`)'],
          ['3 Visual Lock Checks', '1. **`0"` gap** upper/lower plates; 2. **Jaws closed around kingpin SHANK**; 3. **Safety latch locked**', 'Also check **tractor-frame-to-landing-gear clearance** for sharp turns!'],
          ['Safe Uncoupling Pause', 'Chock trailer -> lower legs -> unhook lines -> pull **tractor frame halfway out & STOP**', 'Confirm legs hold on firm ground **before** pulling tractor completely clear!'],
        ],
        retrieval: [
          'What happens if a trailer is cranked too high before backing under it, and what is the proper relative height?',
          'List the exact three things you must visually verify with a flashlight underneath the fifth wheel after the tug test.',
        ],
        transfer: 'Enforce **`Lift Slightly + Tug Test + 3-Point Flashlight Check (0 Gap, Jaws on Shank, Latch Locked) + Legs 100% Up`** on every coupling question.',
        check: {
          prompt: 'After backing under a semitrailer and performing a forward tug test, what three conditions must the driver visually verify underneath the fifth wheel before raising the landing gear?',
          answerIndex: 0,
          choices: [
            'Zero plate gap, locking jaws closed around the kingpin shank, and safety latch engaged.',
            'A one-inch grease gap, jaws gripping the bottom rim of the kingpin head, and red hose slack.',
            'Dry ungreased fifth-wheel metal, landing gear two inches off the lot, and chocks removed.',
            'Release arm pulled half-out, kingpin resting atop the jaw lip, and trolley bar latched.',
          ],
          rationale: 'A tug test alone can miss a high-hooked kingpin; the driver must visually inspect underneath to confirm zero space between the upper and lower fifth wheel, locking jaws fully closed around the kingpin shank (not the head), and the release lever/safety latch locked.',
        },
      },
      {
        heading: 'FMCSA Hours of Service (49 CFR 395): 11h / 14h / 30m / 60-70h / 34h Restart & ELD',
        content: 'Fatigue is a leading cause of catastrophic CMV crashes—governed for **Interstate Property-Carrying Drivers (`49 CFR Part 395`)** by **five interlocking clocks** tracked via **Electronic Logging Devices (`ELDs`)**:\n1. **10-Hour Off-Duty Reset**: Requires **`10` consecutive hours Off-Duty** (`or Sleeper Berth`) before starting a new shift.\n2. **14-Hour Driving Window (`NON-PAUSEABLE` except qualifying Sleeper Split!)**: Once you come On-Duty (`Line 3 Driving` or `Line 4 On-Duty Not Driving`—pre-trip, loading, fueling, roadside inspection!), a continuous **`14-hour` wall-clock window** starts; you **CANNOT drive past the `14th` hour** (`lunch/fuel/nap breaks under 2–7h do NOT pause the 14-hour clock!`, though you *may* do non-driving Line 4 work past 14h as long as you get `10h` off before driving again!).\n3. **11-Hour Driving Limit**: Maximum **`11` cumulative hours of Driving (`Line 3`)** within that `14-hour` window.\n4. **30-Minute Driving Break**: Cannot drive after **`8` cumulative hours of Driving** without taking an interruption of **`>= 30` consecutive minutes** (`satisfied by Off-Duty, Sleeper Berth, OR **On-Duty Not Driving** [e.g., fueling/attending cargo]!`).\n5. **60/7 & 70/8 Multi-Day On-Duty Cap + 34-Hour Restart**: Cannot drive after accumulating **`60` total On-Duty (`Line 3 + Line 4`) hours in `7` consecutive days** (`if carrier doesn\'t operate daily`) or **`70` hours in `8` consecutive days** (`daily carriers`); reset to `0` anytime with **`>= 34` consecutive hours Off-Duty**! *(Qualifying **Sleeper-Berth Split [`7/3` or `8/2`]** pairs `>= 7h` in Sleeper + `>= 2h` off/sleeper totaling `>= 10h`, where neither qualifying period counts against the `14-hour` window! Contrast **Passenger-Carrying Buses**: `10h` drive / `15h` on-duty / `8h` off!)*',
        keyTerms: ['`11-Hour` Driving vs `14-Hour` Non-Pausing Window (`After 10h Off`)', '`30-Minute` Break After `8` Cumulative Driving Hours (`On-Duty Not Driving Counts!`)', '`60/7` & `70/8` Multi-Day Cap + `34-Hour` Restart', 'Sleeper-Berth Split (`7/3` or `8/2` = `>= 10h`)', 'Passenger-Carrying HOS (`10h` Drive / `15h` On-Duty / `8h` Off)'],
        examples: [
          'Property driver starts shift at `06:00 AM` (`after 10h off` -> **`14h` window ends hard at `08:00 PM`!**): spends `2h` loading (`06:00–08:00`), drives `8h` (`08:00–04:00 PM`), and takes a **`2-hour` afternoon nap (`04:00–06:00 PM`)**. Even though `3.0 hours` remain on her `11-hour` drive clock (`11 - 8 = 3.0h`), the non-pausing `08:00 PM` `14-hour` cutoff caps her remaining driving to **ONLY `2.0 hours`** (`06:00–08:00 PM`)!',
          'Driver has used **`66.5 hours`** of her `70-hour / 8-day` clock at `06:00 AM` today (`no hours rolling off Day 1`): even with a fresh `11h / 14h` shift, she must **stop driving after `3.5 hours`** (`70 - 66.5 = 3.5h`)!',
        ],
        nonExamples: [
          'Thinking a `1-hour` off-duty diner lunch pushes your `08:00 PM` 14-hour cutoff out to `09:00 PM`—standard breaks **NEVER extend or pause** the `14-hour` window (`only a qualifying 2h+/3h+ + 7h+/8h+ Sleeper-Berth split pauses it`)!',
          'Confusing the `30-minute` break trigger: since the 2020 FMCSA HOS update, the `30-minute` break triggers after **`8` cumulative hours of DRIVING** (`NOT 8 hours elapsed since coming on duty`), AND **On-Duty Not Driving (`fueling/yard`) satisfies it**!',
        ],
        misconception: 'Believing hitting `14 hours` or `70 hours` makes it illegal to unload freight on a dock—FMCSA HOS caps **DRIVING a CMV** past `14h` or `60/70h`; non-driving dock work (`Line 4`) is legal (`though all Line 4 hours STILL count against your 60/70-hour clock and you still need 10h off before driving again!`)!',
        dataRows: [
          ['Property Daily Clocks (`395.3`)', '**`10h` Off** -> **`11h` max Driving** inside a **`14h` consecutive Window**', '**`30-min` break** required after **`8h` cumulative Driving** (`Off, Sleeper, OR Line 4!`)'],
          ['Weekly Cycle & Restart', '**`60h / 7 days`** or **`70h / 8 days`** (`Driving + On-Duty Not Driving`)', '**`34` consecutive hours Off-Duty** resets the `60/70-hour` cycle to `0`'],
          ['Sleeper Split & Passenger Bus', 'Sleeper Split: **`8/2` or `7/3`** (`>=7h` in Sleeper + `>=2h` off/sleeper = `10h`)', '**Passenger Buses (`395.5`)**: `8h` Off -> **`10h` Drive** / `15h` On-Duty (`no 34h restart`)'],
        ],
        retrieval: [
          'Compare all three core daily numbers (Off-Duty reset, Max Driving, Duty Window) for Property-Carrying CMVs versus Passenger-Carrying Buses.',
          'A driver comes on duty at 7:00 AM, spends 4 hours loading, drives 6 hours, and takes a 1-hour dinner at 5:00 PM (with 45/70 cycle hours used). How many hours may she legally drive after 6:00 PM, and why?',
        ],
        transfer: 'On every HOS math problem, compute **ALL FOUR remaining limits** (`11 - Driven`, `14 - Elapsed`, `8 - DrivenSinceBreak`, `70 - CycleUsed`) and take the **SMALLEST (`min`)**!',
        check: {
          prompt: 'After 10 consecutive hours off duty, an interstate property-carrying driver starts on-duty inspection/loading at 6:00 AM, begins driving at 9:00 AM, drives until 1:00 PM (4 hours), rests 2 hours off duty until 3:00 PM, and has 20 hours left on the 70-hour clock. What is the latest time and maximum remaining hours she may drive before needing another 10-hour reset?',
          answerIndex: 0,
          choices: [
            'Until 8:00 PM (5 hours maximum, capped by the non-pausing 14-hour window).',
            'Until 10:00 PM (7 hours maximum, because the 2-hour rest paused the 14-hour clock).',
            'Until 9:00 PM (6 hours maximum, measured 12 hours from starting to drive).',
            'Until 7:00 PM (4 hours maximum, capped by the 8-hour shift ceiling).',
          ],
          rationale: 'The 14-hour window began at 6:00 AM when she went on duty and expires strictly at 8:00 PM (the 2-hour afternoon off-duty rest does NOT pause the 14-hour window without a paired >=7-hour sleeper split); at 3:00 PM only 5 hours remain until 8:00 PM (and 4 + 5 = 9 hours <= 11-hour driving limit; take a 30-min break only if exceeding 8 cumulative driving hours).',
        },
      },
      {
        heading: 'CDL Classes (A/B/C), Endorsements (H/N/P/S/T/X), Tanker Surge & Basic HazMat Rules',
        content: 'Under **49 CFR 383.91**, federal **CDL Vehicle Groups** hinge on **`26,001 lb` GVWR/GCWR** AND **`10,000 lb` towed-unit GVWR**:\n- **Class A**: Combination with **`GCWR >= 26,001 lb` PROVIDED the towed unit(s) have `GVWR > 10,000 lb`**!\n- **Class B**: Heavy single vehicle **`GVWR >= 26,001 lb`** (`or towing a trailer <= 10,000 lb GVWR`—even if total GCWR is `34,000 lb`, because the trailer is `<= 10,000 lb`, it is **Class B**, NOT Class A!).\n- **Class C**: Neither A nor B (`<= 26,000 lb`), YET designed to transport **`16 or more` passengers (`including the driver!`)** OR **placarded Hazardous Materials (`49 CFR 172 Subpart F`)**!\n**Six CDL Endorsements**: **`T`** (`Doubles/Triples` — knowledge test), **`P`** (`Passenger >= 16 incl. driver` — knowledge + skills), **`S`** (`School Bus` — knowledge + skills), **`N`** (`Tank Vehicle`: single tank **`>= 119 gallons`** OR aggregate tanks **`>= 1,000 gallons`** carrying liquid/gas!), **`H`** (`Hazardous Materials` — knowledge + TSA background check), and **`X`** (`Combined Tank + HazMat = N + H`)! *(Testing in a CMV **without full air brakes** adds an **`"L" / No-Air-Brake Restriction`**!)* **Tanker Physics**: **High Center of Gravity** + **Liquid Surge** (`front-to-back & side-to-side wave sloshing in **partially full smooth-bore** food/milk tanks can push a stopped truck **forward into an intersection**!`; **Baffled** tanks have bulkheads *with holes* reducing fore-and-aft surge [NOT side-to-side!]; **Outage/Ullage** leaves `1–5%` expansion room so warming liquids don\'t burst tanks!). **Basic HazMat Awareness**: **4 diamond Placards** (`front, rear, both sides`) identify hazard class; **Shipping Papers** (`4-column order: ID#, Proper Shipping Name, Hazard Class, Packing Group` — or Basic Description, with HazMat listed first/highlighted/X-column) sit in the **driver\'s door pouch**, within **immediate reach while belted**, or **on the driver\'s seat when out of the cab**!',
        keyTerms: ['Class A (`GCWR >= 26,001` & Towed `> 10,000`) vs Class B (`GVWR >= 26,001`, Towed `<= 10,000`)', 'Class C (`>= 16` Passengers incl. Driver OR Placarded HazMat)', 'Endorsements (`H, N [>=119 / >=1,000 gal], P, S, T, X`)', 'Tanker Surge (`Smooth-Bore vs Baffled`) & Outage (`Expansion Space`)', 'HazMat Shipping Papers (`Door Pouch / Within Belted Reach / On Seat`)'],
        examples: [
          'Dump truck (`GVWR = 29,000 lb`) towing an equipment utility trailer (`GVWR = 9,000 lb` -> `GCWR = 38,000 lb`): requires a **Class B CDL** (`NOT Class A, because the towed trailer is <= 10,000 lb!`)!',
          'Stopping a **half-full smooth-bore milk tanker** (`no internal baffles — sanitation law!`) at a red light: keep firm steady foot-brake pressure **even after stopping** so the forward **liquid surge** wave slamming the front bulkhead doesn\'t shove the tractor into cross-traffic!',
        ],
        nonExamples: [
          'Locking **HazMat Shipping Papers** inside the glove compartment or sleeper suitcase—first responders need instant access, so papers MUST be in the **driver\'s side door pouch**, **within immediate reach while buckled**, or **visibly on the driver\'s seat** when exiting!',
          'Filling a gasoline or chemical tanker `100.0%` brim-full on a cool morning—liquids expand as they warm, requiring mandatory **Outage (`headspace`)**!',
        ],
        misconception: 'Thinking internal **baffles** eliminate *all* liquid surge—baffles have flow-through holes that dampen *front-to-back* surge, YET **side-to-side lateral surge still occurs** on curves and can easily roll a high-center-of-gravity tanker!',
        dataRows: [
          ['CDL Classes (`49 CFR 383.91`)', '**A**: `GCWR >= 26,001` + Towed **`> 10,000`** | **B**: `GVWR >= 26,001` (Towed `<= 10,000`)', '**C**: `<= 26,000` + (**`>= 16` passengers incl. driver** OR **Placarded HazMat**)'],
          ['Tanker (`N`) & Surge', 'Single tank **`>= 119 gal`** or aggregate **`>= 1,000 gal`**; **`X` = Tank + HazMat**', '**Smooth-bore** (food/milk) has worst surge; **Baffles** cut fore-aft surge, *not* side surge'],
          ['HazMat Cab & Placards', '**4 diamond placards** (all 4 sides); **`>= 10 B:C`** fire extinguisher', 'Shipping papers: **Door pouch**, **within belted reach** (visible), or **on driver\'s seat**'],
        ],
        retrieval: [
          'Which CDL Class is required for a 28,000-lb GVWR straight truck pulling an 8,500-lb GVWR trailer (36,500 lb total), and why?',
          'Compare Smooth-Bore, Baffled, and Bulkhead (compartmented) cargo tanks, and state where HazMat shipping papers must be kept when the driver is buckled in versus out of the cab.',
        ],
        transfer: 'Test `Towed > 10,000 lb?` FIRST whenever `GCWR >= 26,001 lb` (`Yes = Class A`, `No = Class B`), and check `119 gal single / 1,000 gal aggregate` for the `N` Tank endorsement!',
        check: {
          prompt: 'An operator drives a 28,000-lb GVWR utility truck towing an 8,000-lb GVWR wood-chipper trailer (combined weight rating 36,000 lb, non-HazMat). Under 49 CFR 383.91, which minimum CDL class is required?',
          answerIndex: 0,
          choices: [
            'Class B CDL, because the towed unit does not exceed 10,000 lb GVWR.',
            'Class A CDL, because the combined rating exceeds 26,001 lb GCWR.',
            'Class C CDL, because any towed equipment requires a combination group.',
            'No CDL at all, because the trailer stays under 10,001 lb GVWR.',
          ],
          rationale: 'Class A requires BOTH a GCWR of 26,001 lb or more AND a towed unit in excess of 10,000 lb GVWR; because the power unit has a GVWR >= 26,001 lb (28,000 lb) while the towed trailer is 10,000 lb or less (8,000 lb), a Class B CDL is the required group.',
        },
      },
    ],
  },
];

function buildCdlDiagrams(chapters) {
  const specs = [
    {
      id: 'cdl-diagram-01',
      chapterIdx: 0,
      title: 'Heavy-Vehicle Stopping Physics, Following Cushion & Warning Triangle Geometry',
      caption: 'Four-stage air-brake stopping distance, 1-sec-per-10-ft following interval, and 49 CFR 392.22 triangle placement.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 220" role="img" aria-label="CDL Stopping Distance Following Rule and Warning Triangles"><rect width="760" height="220" rx="12" fill="#0f172a"/><rect x="18" y="28" width="235" height="164" rx="8" fill="#1e293b" stroke="#38bdf8"/><text x="135" y="54" fill="#e0f2fe" font-size="12" font-weight="bold" text-anchor="middle">4-Part Air Stopping Distance</text><text x="135" y="82" fill="#cbd5e1" font-size="11" text-anchor="middle">1. Perception (~1.75s) + 2. Reaction (~0.75s)</text><text x="135" y="106" fill="#38bdf8" font-size="11" text-anchor="middle">3. Air-Brake Lag (~0.5s = ~40 ft @ 55 mph)</text><text x="135" y="130" fill="#cbd5e1" font-size="11" text-anchor="middle">4. Braking Scales w/ Speed^2 (2x -&gt; 4x!)</text><text x="135" y="156" fill="#bae6fd" font-size="11" text-anchor="middle">55 mph Total &gt; 450 ft | Empty &gt; Loaded!</text><rect x="268" y="28" width="224" height="164" rx="8" fill="#1e293b" stroke="#fbbf24"/><text x="380" y="54" fill="#fef3c7" font-size="12" font-weight="bold" text-anchor="middle">Space &amp; Pre-Trip Thresholds</text><text x="380" y="82" fill="#cbd5e1" font-size="11" text-anchor="middle">&lt;40 mph: 1 sec per 10 ft length</text><text x="380" y="106" fill="#fcd34d" font-size="11" text-anchor="middle">&gt;=40 mph: +1 extra sec (60 ft = 7s)</text><text x="380" y="130" fill="#cbd5e1" font-size="11" text-anchor="middle">Steer Tread &gt;= 4/32&quot; | Other &gt;= 2/32&quot;</text><text x="380" y="156" fill="#cbd5e1" font-size="11" text-anchor="middle">CMV BAC: 0.04% = 1-Yr CDL Loss</text><rect x="507" y="28" width="235" height="164" rx="8" fill="#1e293b" stroke="#f87171"/><text x="624" y="54" fill="#fee2e2" font-size="12" font-weight="bold" text-anchor="middle">Triangles (&lt;= 10 Min)</text><text x="624" y="84" fill="#cbd5e1" font-size="11" text-anchor="middle">Divided / 1-Way: 10, 100, 200 ft Rear</text><text x="624" y="110" fill="#fca5a5" font-size="11" text-anchor="middle">2-Way Road: 100 Front + 10, 100 Rear</text><text x="624" y="136" fill="#cbd5e1" font-size="11" text-anchor="middle">Blind Curve/Hill: 100–500 ft Rear</text><text x="624" y="160" fill="#cbd5e1" font-size="11" text-anchor="middle">Scan Ahead: 12–15s (1/4 Mile Hwy)</text></svg>',
      textEquivalent: [
        'Panel 1 (Air Stopping Distance): Total stopping distance adds Perception (~1.75s), Reaction (~0.75s), Air-Brake Lag (~0.5s, ~40 ft at 55 mph), and Braking Distance (which quadruples when speed doubles); empty trucks stop longer than loaded trucks.',
        'Panel 2 (Space & Inspection): Allow 1 second per 10 feet of length (<40 mph) plus 1 extra second at >=40 mph; steer tires require >= 4/32" tread vs >= 2/32" on rear axles; 0.04% BAC triggers a 1-year CDL disqualification.',
        'Panel 3 (Warning Triangles): Place within 10 minutes at 10, 100, and 200 ft behind on divided/one-way roads, or 100 ft ahead plus 10 and 100 ft behind on undivided two-way roads (up to 500 ft before a blind hill/curve).',
      ],
    },
    {
      id: 'cdl-diagram-02',
      chapterIdx: 1,
      title: 'Mountain Snub Braking, Emergency Reflexes & 49 CFR 393 Cargo Securement',
      caption: '5-mph downgrade snub cycles, blowout/hydroplane/fire protocols, and WLL + length tie-down rules.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 220" role="img" aria-label="Mountain Snub Braking Emergencies and Cargo Securement"><rect width="760" height="220" rx="12" fill="#0f172a"/><rect x="18" y="28" width="235" height="164" rx="8" fill="#1e293b" stroke="#34d399"/><text x="135" y="54" fill="#d1fae5" font-size="12" font-weight="bold" text-anchor="middle">Mountain &amp; Rail Rules</text><text x="135" y="82" fill="#cbd5e1" font-size="11" text-anchor="middle">Low Gear BEFORE Downgrade Crest</text><text x="135" y="106" fill="#6ee7b7" font-size="11" text-anchor="middle">Snub: Safe -&gt; -5 mph (~3s) -&gt; Release</text><text x="135" y="130" fill="#cbd5e1" font-size="11" text-anchor="middle">Jake Brake OFF on Ice/Snow/Wet!</text><text x="135" y="156" fill="#cbd5e1" font-size="11" text-anchor="middle">RR Stop: 15–50 ft (No Shifting!)</text><rect x="268" y="28" width="224" height="164" rx="8" fill="#1e293b" stroke="#f472b6"/><text x="380" y="54" fill="#fce7f3" font-size="12" font-weight="bold" text-anchor="middle">Emergency Survival</text><text x="380" y="82" fill="#f9a8d4" font-size="11" text-anchor="middle">Steer Blowout: NO Brake! Hold Wheel</text><text x="380" y="106" fill="#cbd5e1" font-size="11" text-anchor="middle">Hydroplane: Off Gas + Push Clutch</text><text x="380" y="130" fill="#cbd5e1" font-size="11" text-anchor="middle">Engine Fire: Shut Off, Hood CLOSED!</text><text x="380" y="156" fill="#cbd5e1" font-size="11" text-anchor="middle">ABS = Steering Control (Don&apos;t Pump)</text><rect x="507" y="28" width="235" height="164" rx="8" fill="#1e293b" stroke="#818cf8"/><text x="624" y="54" fill="#e0e7ff" font-size="12" font-weight="bold" text-anchor="middle">Cargo &amp; Bridge Weights</text><text x="624" y="82" fill="#a5b4fc" font-size="11" text-anchor="middle">Aggregate WLL &gt;= 50% Cargo Weight</text><text x="624" y="106" fill="#cbd5e1" font-size="11" text-anchor="middle">Unblocked &gt;10ft: 2 + 1 per extra 10ft</text><text x="624" y="130" fill="#cbd5e1" font-size="11" text-anchor="middle">Re-Check: &lt;=50 mi, then 3h / 150 mi</text><text x="624" y="156" fill="#cbd5e1" font-size="11" text-anchor="middle">20k Single | 34k Tandem | 80k GVW</text></svg>',
      textEquivalent: [
        'Column 1 (Mountain & Rail): Select low gear before the crest; snub brake firmly (~3s) to 5 mph below safe speed and release; turn engine retarders OFF on slick surfaces; stop 15–50 ft at mandatory railroad crossings without shifting.',
        'Column 2 (Emergencies): Stay OFF brakes during steer-tire blowouts and hydroplaning; keep hood closed on engine fires; press and hold ABS without pumping.',
        'Column 3 (Cargo & Weights): Aggregate tie-down WLL >= 50% of cargo weight; unblocked cargo >10 ft needs 2 tie-downs for first 10 ft + 1 per additional 10 ft; inspect within 50 miles then every 3h or 150 miles; 20k/34k/80k interstate caps.',
      ],
    },
    {
      id: 'cdl-diagram-03',
      chapterIdx: 2,
      title: 'Dual Air Brake Architecture & Mandatory "L-A-B" Safety Check Thresholds',
      caption: 'Governor 100–125 psi supply, Primary/Secondary circuits, S-cam wheel actuation, and 3/4 psi/min, 60 psi, and 20–45 psi gates.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 220" role="img" aria-label="Dual Air Brake Circuit and Pre-Trip Safety Thresholds"><rect width="760" height="220" rx="12" fill="#0f172a"/><rect x="18" y="28" width="235" height="164" rx="8" fill="#1e293b" stroke="#38bdf8"/><text x="135" y="54" fill="#e0f2fe" font-size="12" font-weight="bold" text-anchor="middle">1. Air Supply &amp; Tanks</text><text x="135" y="82" fill="#38bdf8" font-size="11" text-anchor="middle">Governor: ~100 Cut-In / ~125 Cut-Out</text><text x="135" y="106" fill="#cbd5e1" font-size="11" text-anchor="middle">Wet Tank Safety Valve = 150 psi</text><text x="135" y="130" fill="#cbd5e1" font-size="11" text-anchor="middle">1-Way Check Valves Block Backflow</text><text x="135" y="156" fill="#cbd5e1" font-size="11" text-anchor="middle">Drain Manual Tanks Daily (Freeze!)</text><rect x="268" y="28" width="224" height="164" rx="8" fill="#1e293b" stroke="#fbbf24"/><text x="380" y="54" fill="#fef3c7" font-size="12" font-weight="bold" text-anchor="middle">2. S-Cam &amp; Spring Cans</text><text x="380" y="82" fill="#cbd5e1" font-size="11" text-anchor="middle">Pushrod -&gt; Slack Adj -&gt; Twists S-Cam</text><text x="380" y="106" fill="#fcd34d" font-size="11" text-anchor="middle">Air Holds Parking Springs OFF!</text><text x="380" y="130" fill="#cbd5e1" font-size="11" text-anchor="middle">Never Compound (Pedal + Park)</text><text x="380" y="156" fill="#cbd5e1" font-size="11" text-anchor="middle">Never Fan Pedal (Bleeds Air!)</text><rect x="507" y="28" width="235" height="164" rx="8" fill="#1e293b" stroke="#34d399"/><text x="624" y="54" fill="#d1fae5" font-size="12" font-weight="bold" text-anchor="middle">3. L-A-B Pre-Trip Check</text><text x="624" y="82" fill="#6ee7b7" font-size="11" text-anchor="middle">Applied Loss: &lt;=3 Single / &lt;=4 Combo</text><text x="624" y="106" fill="#cbd5e1" font-size="11" text-anchor="middle">Static Loss: &lt;=2 Single / &lt;=3 Combo</text><text x="624" y="130" fill="#6ee7b7" font-size="11" text-anchor="middle">Low-Air Alarm: &gt;= 60 psi (Key ON!)</text><text x="624" y="156" fill="#6ee7b7" font-size="11" text-anchor="middle">Spring Pop-Out: 20–45 psi</text></svg>',
      textEquivalent: [
        'Stage 1 (Air Supply): Governor cuts in ~100 psi and cuts out ~125 psi; wet tank has a 150-psi relief valve and one-way check valves protecting Primary and Secondary circuits; drain manual tanks daily.',
        'Stage 2 (S-Cam & Springs): Chamber pushrod rotates slack adjuster and S-cam; compressed air holds spring parking brakes OFF; never fan air brakes or set parking brakes on red-hot/wet-freezing drums.',
        'Stage 3 (L-A-B Check): With wheels chocked, engine off/key ON, and parking valves IN: 1-min applied loss <= 3 psi (single) / <= 4 psi (combo); low-air warning >= 60 psi; spring valves pop out at 20–45 psi.',
      ],
    },
    {
      id: 'cdl-diagram-04',
      chapterIdx: 3,
      title: 'Combination Coupling, FMCSA 11/14/30m/70h Hours of Service & CDL Classification',
      caption: 'Fifth-wheel visual inspection, Blue vs Red air lines, property HOS clocks, and Class A/B/C + Tank/HazMat gates.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 220" role="img" aria-label="Combination Coupling Hours of Service and CDL Endorsements"><rect width="760" height="220" rx="12" fill="#0f172a"/><rect x="18" y="28" width="235" height="164" rx="8" fill="#1e293b" stroke="#38bdf8"/><text x="135" y="54" fill="#e0f2fe" font-size="12" font-weight="bold" text-anchor="middle">Combination &amp; Fifth Wheel</text><text x="135" y="82" fill="#cbd5e1" font-size="11" text-anchor="middle">Blue = Service | Red = Constant Supply</text><text x="135" y="106" fill="#38bdf8" font-size="11" text-anchor="middle">Hand Valve = Test ONLY (No Park/Skid!)</text><text x="135" y="130" fill="#cbd5e1" font-size="11" text-anchor="middle">0&quot; Plate Gap + Jaws on Kingpin Shank</text><text x="135" y="156" fill="#cbd5e1" font-size="11" text-anchor="middle">Landing Gear 100% Raised</text><rect x="268" y="28" width="224" height="164" rx="8" fill="#1e293b" stroke="#c084fc"/><text x="380" y="54" fill="#f3e8ff" font-size="12" font-weight="bold" text-anchor="middle">FMCSA Property HOS</text><text x="380" y="82" fill="#d8b4fe" font-size="11" text-anchor="middle">10h Off -&gt; 11h Drive / 14h Window</text><text x="380" y="106" fill="#cbd5e1" font-size="11" text-anchor="middle">30-Min Break After 8h Cumulative Drive</text><text x="380" y="130" fill="#cbd5e1" font-size="11" text-anchor="middle">60h/7d or 70h/8d | 34h Restart</text><text x="380" y="156" fill="#cbd5e1" font-size="11" text-anchor="middle">Sleeper Split: 7/3 or 8/2 (=10h)</text><rect x="507" y="28" width="235" height="164" rx="8" fill="#1e293b" stroke="#fbbf24"/><text x="624" y="54" fill="#fef3c7" font-size="12" font-weight="bold" text-anchor="middle">Classes, Tank &amp; HazMat</text><text x="624" y="82" fill="#fcd34d" font-size="11" text-anchor="middle">Class A: GCWR&gt;=26,001 &amp; Towed&gt;10k</text><text x="624" y="106" fill="#cbd5e1" font-size="11" text-anchor="middle">Class B: GVWR&gt;=26,001 (Towed&lt;=10k)</text><text x="624" y="130" fill="#cbd5e1" font-size="11" text-anchor="middle">Tank (N): &gt;=119 Single / &gt;=1,000 Agg</text><text x="624" y="156" fill="#cbd5e1" font-size="11" text-anchor="middle">Smooth-Bore Surge &amp; Outage Space</text></svg>',
      textEquivalent: [
        'Block 1 (Combination & Coupling): Blue service vs Red constant emergency supply lines; trailer hand valve for testing only; visual flashlight check confirms 0" gap, jaws locked on kingpin shank, and landing gear raised 100%.',
        'Block 2 (FMCSA Property HOS): After 10h off-duty, max 11h driving within a non-pausing 14h window, 30-min break after 8h cumulative driving, 60/7 or 70/8 cycle reset by 34h off-duty, and 7/3 or 8/2 sleeper splits.',
        'Block 3 (CDL Classes & Tank/HazMat): Class A requires GCWR >= 26,001 lb AND towed > 10,000 lb; Class B covers heavy units >= 26,001 lb towing <= 10,000 lb; N endorsement triggers at >= 119 gal single / >= 1,000 gal aggregate.',
      ],
    },
  ];

  const diagrams = specs.map((d) => {
    const ch = chapters[d.chapterIdx];
    return {
      id: d.id,
      chapterId: ch.id,
      domainId: ch.domainId,
      title: d.title,
      caption: d.caption,
      svgMarkup: d.svgMarkup,
      textEquivalent: d.textEquivalent,
      originalDiagram: true,
      essentialVisual: false,
      accessibilityFallback: 'ordered-text-equivalent',
      references: chapterReferences(d.chapterIdx + 1),
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    };
  });

  const diagramPlacements = specs.map((d, idx) => {
    const ch = chapters[d.chapterIdx];
    return {
      id: `cdl-diagram-placement-0${idx + 1}`,
      diagramId: d.id,
      chapterId: ch.id,
      sectionId: ch.sections[0].id,
      position: 'after-intro',
    };
  });

  return { diagrams, diagramPlacements };
}

module.exports = { CDL_CHAPTER_SPECS, buildCdlDiagrams };
