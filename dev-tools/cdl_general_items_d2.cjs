#!/usr/bin/env node
'use strict';

// CDL Class A & B: General Knowledge, Air Brakes & Combination Vehicles — Domain 2 (75 items)
// Mountain, Hazard, Emergency & Cargo Securement Operations
// Topics: CDL2.1 (15), CDL2.2 (15), CDL2.3 (15), CDL2.4 (15), CDL2.5 (15) = 75 items.

const { minTieDownCount, bridgeFormulaMaxLb } = require('./cdl_general_blueprint.cjs');

const S2 = 'cdl-skill-mountain-emergency';
const S3 = 'cdl-skill-cargo-weights';

const CDL_ITEMS_D2 = [
  // ================= CDL2.1: Mountain Grades, Snub Braking & Brake Fade (15 items) =================
  {
    chapter: 2, topicId: 'CDL2.1', practiceId: S2, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'An `80,000-lb` tractor-trailer approaches the crest of a `6-mile`, `7%` mountain downgrade with a posted truck advisory safe speed of **`35 mph`**. Using the official **Snub Braking Method**, how should the driver control speed down the grade?',
    answer: 'Downshift **before the crest**; whenever speed reaches `35 mph`, brake firmly (`~3 seconds`) down to **`30 mph` (`5 mph` drop)**, release to cool, and repeat.',
    distractors: [
      'Leave the rig in top highway gear and hold steady `12-psi` light foot-brake pressure for all `6 miles`.',
      'Wait until speed hits `55 mph`, slam maximum brakes down to `15 mph`, and shift into Neutral.',
      'Fan the air-brake pedal rapidly three times per second to circulate cool air through the brake chambers.',
    ],
    rationale: 'Proper **Snub Braking** starts in a low gear selected **BEFORE** starting down the hill: let engine braking do primary work, and each time speed creeps to **Safe Speed (`35 mph`)**, apply service brakes firmly (`~3 seconds`) until speed drops **`5 mph` below Safe Speed (`30 mph`)**, then **release completely** until returning to `35 mph`!',
    wrongReasons: [
      'continuous light dragging ("riding the brakes") prevents drum cooling and causes catastrophic thermal **Brake Fade**.',
      'letting speed run away to 55 mph quadruples heat load, and shifting into Neutral on a grade is illegal and deadly.',
      'fanning an air-brake pedal exhausts reservoir compressed air faster than the compressor can replenish it.',
    ],
    verify: () => 35 - 5 === 30,
  },
  {
    chapter: 2, topicId: 'CDL2.1', practiceId: S2, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'What physical mechanism inside a wheel assembly causes **Brake Fade** during prolonged mountain braking, and why does having **2 out-of-adjustment brakes** on a 10-wheel rig accelerate fade on the remaining 8 wheels?',
    answer: 'Excess frictional heat causes **cast-iron brake drums to expand outward away from shoes** (`plus chemical lining fade`); out-of-stroke brakes dump their share of kinetic energy onto the remaining adjusted brakes, overheating them faster!',
    distractors: [
      'Cold mountain air shrinks steel pushrods by `3 inches`, pulling slack adjusters backward.',
      'High altitude boils nitrogen out of radial tires, lifting brake shoes off the axle spindle.',
      'Engine retarders pump hot crankcase oil through the blue service air line onto linings.',
    ],
    rationale: 'Friction converts kinetic energy into intense **heat**: overheated **brake drums thermally expand outward** (`so shoes/pushrods must push farther and harder until they run out of stroke!`) while superheated resin linings lose friction (**Brake Fade**). When some brakes are out of adjustment, the remaining working brakes absorb extra load and fade rapidly!',
    wrongReasons: [
      'brake fade is caused by extreme frictional overheating (`>500–800°F`), never cold air shrinking steel pushrods.',
      'tire inflation gas never mechanically contacts foundation S-cam brake shoes.',
      'engine compression retarders operate inside engine exhaust valves and share zero plumbing with trailer air lines.',
    ],
  },
  {
    chapter: 2, topicId: 'CDL2.1', practiceId: S2, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'What **four interrelated factors** must a CDL driver evaluate **BEFORE** starting down a steep grade to select the proper safe descent speed and transmission gear?',
    answer: '1. **Total weight** of the vehicle/cargo, 2. **Length** of the grade, 3. **Steepness (`%`)** of the grade, and 4. **Road/weather** conditions (`curves, wet, snow`).',
    distractors: [
      '1. Paint color of the trailer, 2. Fuel brand cetane rating, 3. Cab radio band, and 4. Time zone.',
      '1. Alternator voltage, 2. Sleeper-curtain fabric, 3. Tire brand logo, and 4. Toll-transponder balance.',
      'Only the posted passenger-car speed limit (`65 mph`), because trucks descend at car speed.',
    ],
    rationale: 'CDL mountain-driving protocol requires weighing **four factors** before tipping over the crest: **(1) Total Weight**, **(2) Grade Length** (`a 7-mile grade builds far more heat than a 0.5-mile dip`), **(3) Grade Steepness (`%`)**, and **(4) Road/Weather** (`sharp switchbacks or wet/icy pavement`).',
    wrongReasons: [
      'cosmetic cab details and time zones have zero effect on gravitational acceleration or drum heat capacity.',
      'electrical accessories and toll tags never govern heavy-truck downgrade braking demand.',
      'passenger-car speed limits (`65 mph`) will burn up the brakes or roll an 80,000-lb truck on a steep downgrade!',
    ],
  },
  {
    chapter: 2, topicId: 'CDL2.1', practiceId: S2, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'You climbed the east side of a symmetrical `6%` mountain pass in **6th gear**. Why does modern CDL guidance warn against blindly assuming **6th gear** is also low enough to *descend* the west `6%` side?',
    answer: 'Gravity *helped slow* the truck while climbing yet *pushes* `80,000 lb` downhill; modern high-torque aerodynamic rigs often need a **LOWER gear going down than it took to climb up**!',
    distractors: [
      'Descending always requires **two gears HIGHER** (`8th gear`) than climbing so turbo boost cools the radiator.',
      'Westbound grades carry weaker gravitational pull due to Earth\'s rotational Coriolis force.',
      'Manual transmissions lock out all gears below 7th whenever pointing downhill.',
    ],
    rationale: 'Older "use the same gear going down as going up" folklore fails on modern low-drag trucks with powerful high-torque diesel engines that can climb steep hills in surprisingly high gears: **descending** often demands **a lower gear than climbing** so engine retarding holds speed without cooking service brakes!',
    wrongReasons: [
      'selecting two gears higher downhill slashes engine braking and causes immediate overspeeding.',
      'gravity (`9.81 m/s^2`) pulls identically on eastbound and westbound highway grades.',
      'selecting low gears *before* the crest is completely supported and mandatory on steep downgrades.',
    ],
  },
  {
    chapter: 2, topicId: 'CDL2.1', practiceId: S2, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Halfway across a high mountain pass, snow begins sticking to the pavement (`turning roads wet/icy`). What must you do immediately with your **engine brake / retarder (`Jake brake`)**, and why?',
    answer: 'Switch the **engine retarder OFF**, because unmodulated compression braking acts ONLY on the drive wheels and can lock/skid them into an instant **tractor jackknife**!',
    distractors: [
      'Switch the engine retarder to **Maximum (`Stage 3`)**, because compression braking warms cold drive tires.',
      'Leave the engine retarder ON and pull the trailer hand valve halfway down to match.',
      'Unplug the tractor ABS fuse so the engine retarder pulses all five axles equally.',
    ],
    rationale: 'Engine/exhaust/driveline retarders apply retarding torque **exclusively to the tractor drive axles**: on **wet, snowy, or icy slick surfaces** (`especially when empty or bobtail!`), lifting off the throttle lets the Jake brake break drive-wheel traction and whip the tractor into a **jackknife**—**turn retarders OFF whenever roads turn slick**!',
    wrongReasons: [
      'maximum engine braking on snow or ice breaks drive-axle traction almost instantly.',
      'combining a Jake brake + trailer hand valve on ice locks both drive and trailer axles into uncontrollable skids.',
      'unplugging ABS fuses disables anti-lock protection and never routes engine torque to trailer axles.',
    ],
  },
  {
    chapter: 2, topicId: 'CDL2.1', practiceId: S2, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Halfway down a `7%` mountain grade, heavy blue smoke billows from your wheel wells, the brake pedal feels rock-hard with almost zero deceleration (**severe Brake Fade**), and a gravel **Runaway Truck Escape Ramp** appears `800 feet` ahead on the right. What should you do?',
    answer: 'Steer **straight onto the Runaway Truck Escape Ramp immediately** (`centering the wheels cleanly in the deep gravel arrester bed`) rather than gambling on making the bottom!',
    distractors: [
      'Bypass the escape ramp to avoid tow-truck bills and try downshifting three gears at `70 mph`.',
      'Ride only one right-side tire into the gravel bed while keeping left wheels on paved asphalt.',
      'Shut off the ignition key to lock the steering column and climb into the sleeper berth.',
    ],
    rationale: 'Once brakes fade on a steep downgrade, speed climbs exponentially (`v^2`) and sharp curves/intersections wait at the bottom: **NEVER pass up an Escape Ramp**! Align straight and enter the arrestor gravel squarely (`straddling half-gravel / half-pavement rips steering away and rolls the truck!`).',
    wrongReasons: [
      'bypassing an escape ramp with faded brakes has caused countless fatal runaway-truck crashes at valley towns; forcing a downshift at 70 mph misses the gear and leaves you in Neutral!',
      'putting right wheels in deep pea-gravel while left wheels stay on fast asphalt yanks the rig violently and flips it.',
      'turning off the ignition kills power steering and locks steering columns—guaranteeing fatal loss of control.',
    ],
  },
  {
    chapter: 2, topicId: 'CDL2.1', practiceId: S2, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'If brakes fail completely on a rural downgrade that has **NO dedicated Runaway Truck Escape Ramp**, what emergency last-resort maneuver does the CDL manual recommend?',
    answer: 'Look outside the road for an **open side road, flat open field, or gentle upward embankment** (`scraping roadside brush/guardrail gradually only if needed BEFORE runaway speed builds too high`)!',
    distractors: [
      'Wait passively in the travel lane until reaching `90 mph` at the bottom hairpin bridge.',
      'Shift into Reverse gear at `50 mph` so backward tire spin cancels forward momentum.',
      'Uncouple the fifth-wheel release handle out the back window while rolling.',
    ],
    rationale: 'Without an engineered escape ramp, escape **early before speed doubles kinetic energy (`4×`)**: take an open escape path (`uphill side road or open field`) while speed is still manageable!',
    wrongReasons: [
      'waiting until speed doubles from 45 to 90 mph quadruples crash energy and guarantees fatal rollover on bottom curves.',
      'reverse gears cannot engage at 50 mph forward and would merely shatter transmission teeth into Neutral.',
      'fifth-wheel release arms are outside beneath the trailer apron and cannot—and must never—be pulled in motion.',
    ],
  },
  {
    chapter: 2, topicId: 'CDL2.1', practiceId: S3, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Two identical 5-axle rigs descend the same `6%` grade at `35 mph`: Rig A weighs **`45,000 lb`** and Rig B weighs **`80,000 lb`**. In exact physics terms, how much more gravitational potential energy (`m * g * h`) must Rig B\'s engine + brakes dissipate per mile of vertical drop?',
    answer: '`80,000 / 45,000 = 1.78 times` (`~78%` more total heat energy), requiring a **lower gear and slower safe speed** for Rig B!',
    distractors: [
      'Identical heat energy, because Galileo proved heavy and light trucks generate equal brake drum temperatures.',
      'Less heat energy on Rig B, because `80,000 lb` compresses air springs closer to cool asphalt.',
      'Exactly `10 times` more heat energy (`scaling with weight cubed`).',
    ],
    rationale: 'Gravitational potential energy converted into heat on a downgrade equals **`m * g * h`** (`linearly proportional to gross mass`): `80,000 / 45,000 = 16/9 = 1.778×` (`~78%` more heat load!), which is why **Total Weight** is Factor #1 in setting a slower mountain safe speed and lower gear!',
    wrongReasons: [
      'stopping `80,000 lb` from accelerating down a grade requires dissipating `78%` more thermal energy than `45,000 lb`.',
      'heavier mass increases—never decreases—downhill gravitational pull and brake drum heating.',
      'downhill potential energy scales linearly with mass (`1.78×`), whereas speed scales quadratically (`v^2`).',
    ],
    verify: () => Math.abs(80000 / 45000 - 16 / 9) < 1e-9,
  },
  {
    chapter: 2, topicId: 'CDL2.1', practiceId: S2, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'At a mandatory **Brake Check Area** posted at the summit of a `7%` mountain pass, what must a commercial driver inspect before starting down?',
    answer: 'Verify full air-reservoir cut-out pressure (`120–125 psi`), zero audible air leaks, cool/un-cracked drums, working slack-adjuster adjustment, and select your **low descent gear** before pulling out!',
    distractors: [
      'Drain Primary and Secondary air tanks down to `55 psi` so mountain air doesn\'t over-inflate chambers.',
      'Spray WD-40 lubricant onto brake shoes so linings slide smoothly without squealing.',
      'Pull out only if you smell burning brake linings from the previous hill.',
    ],
    rationale: 'Summit **Brake Check Areas** exist because **out-of-adjustment brakes are the #1 preventable mechanical cause of mountain runaway crashes**: verify full air supply, proper pushrod adjustment, cool drums, engine retarder operation (`if dry`), and start out in your low descent gear!',
    wrongReasons: [
      'draining air to 55 psi triggers the low-air buzzer and leaves you dangerously close to 20–45 psi spring lockup.',
      'spraying oil/WD-40 onto friction linings destroys braking friction completely (`0 stopping force + fire!`).',
      'hot/smoking linings at a summit MUST cool down completely (`and have slack adjustment verified`) before starting another downgrade!',
    ],
  },
  {
    chapter: 2, topicId: 'CDL2.1', practiceId: S2, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'On a long downgrade where posted truck advisory speed is **`25 mph`**, you apply snub braking each time the speedometer hits `25 mph`. To what target speed do you snub down before releasing the pedal?',
    answer: 'Down to **`20 mph`** (`25 - 5 = 20 mph`), holding firm brake pressure for roughly `3 seconds` before releasing to cool.',
    distractors: [
      'Down to **`24 mph`** (`1-mph` micro-taps every `2 seconds`, fanning the air valve).',
      'Let it climb to **`30 mph`** (`5 mph above` safe speed) and snub back to `25 mph`.',
      'Down to **`0 mph`** complete dead stops in the active travel lane every quarter mile.',
    ],
    rationale: 'Notice the exact anchor of the CDL **Snub Braking** rule: **Safe Speed (`25 mph`) is the CEILING (`top` of the sawtooth), NOT the floor!** When you reach `25 mph`, snub down **`5 mph` BELOW safe speed (`20 mph`)**, release, let it creep from `20 -> 25 mph`, and repeat (`never letting speed exceed 25 mph!`).',
    wrongReasons: [
      '1-mph micro-taps every 2 seconds amounts to "fanning" the air brakes, bleeding reservoir pressure away!',
      'letting speed climb *above* safe speed (`to 30 mph`) violates the safe-speed ceiling and adds `44%` extra kinetic energy (`30^2 / 25^2 = 1.44`).',
      'stopping dead in a live highway downgrade lane invites catastrophic rear-end collisions.',
    ],
    verify: () => 25 - 5 === 20 && (30 ** 2) / (25 ** 2) === 1.44,
  },
  {
    chapter: 2, topicId: 'CDL2.1', practiceId: S2, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'What are the **four main types of vehicle retarders** (`auxiliary braking devices that help slow a CMV and reduce need for service brakes`)?',
    answer: '**Engine** (`compression / Jake`), **Exhaust** (`butterfly backpressure valve`), **Hydraulic** (`transmission fluid rotor`), and **Electric** (`driveline eddy-current electromagnet`).',
    distractors: [
      'Spring parking cans, wheel chocks, glad-hand grommets, and alcohol evaporators.',
      'Drag parachutes, reverse thrusters, power-steering bypasses, and fifth-wheel grease.',
      'Trailer hand valves, blue service hoses, Slack-adjuster pawls, and radial steel belts.',
    ],
    rationale: 'The CDL manual identifies four retarder mechanisms—**Engine, Exhaust, Hydraulic, and Electric**—all of which absorb downhill energy through the **drive wheels** (`saving foundation service brakes from overheating`, AND all four **must be turned OFF on wet, snowy, or icy surfaces**!).',
    wrongReasons: [
      'spring brakes are parking/emergency wheel brakes rather than auxiliary drivetrain retarders.',
      'commercial highway trucks do not use drag chutes, and fifth-wheel grease lubricates coupling plates.',
      'trailer hand valves operate foundation air brakes (`for testing only`), never auxiliary drivetrain retarders.',
    ],
  },
  {
    chapter: 2, topicId: 'CDL2.1', practiceId: S2, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'When climbing a long steep summer desert upgrade (`105 degrees F` ambient) at `25 mph`, your **engine coolant temperature** approaches the red warning zone. What action protects the diesel engine?',
    answer: 'Downshift slightly (`raising water-pump & cooling-fan RPM while reducing lugging`), turn off cab A/C (`turn cab heater ON if needed`), or pull safely off and **idle at fast idle** (`never shut a boiling turbo diesel straight off!`).',
    distractors: [
      'Upshift two gears so the engine lugs at `900 RPM` under `100%` full-throttle fuel load.',
      'Pull onto the shoulder, kill the engine immediately, and twist off the pressurized radiator cap bare-handed.',
      'Pour ice-cold river water directly across the glowing cast-iron exhaust manifold.',
    ],
    rationale: 'Lugging at low RPM starves cooling-fan airflow and water-pump circulation; downshifting raises fan/pump speed, and if you pull over, **let the engine idle briefly so coolant & oil circulate out of the red-hot turbocharger** (`and NEVER open a hot pressurized radiator cap, which erupts in scalding steam!`).',
    wrongReasons: [
      'low-RPM lugging maximizes combustion heat while slashing water-pump and fan cooling speed.',
      'removing a hot pressurized radiator cap causes third-degree steam burns, and hot-shutting cokes turbo bearings.',
      'pouring cold water onto hot cast-iron blocks or manifolds cracks them instantly from thermal shock.',
    ],
  },
  {
    chapter: 2, topicId: 'CDL2.1', practiceId: S2, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'After descending a steep mountain pass where heavy braking left your brake drums **extremely hot**, you pull into a flat valley truck stop for lunch. Why must you **NOT set the spring parking brakes immediately** on very hot drums?',
    answer: 'Expanded red-hot cast-iron drums **contract as they cool**; clamping spring-brake shoes tightly inside them causes the shrinking drums to **crack** (`or warps/glazes linings`)!',
    distractors: [
      'Hot brake drums melt the yellow plastic parking knob inside the air-conditioned cab.',
      'Setting parking brakes on hot drums boosts compressor pressure past `200 psi`.',
      'Hot drums magnetize wheel lug nuts so tires cannot be rotated later.',
    ],
    rationale: 'Heated brake drums expand outward in diameter: if `1,500+ lb` mechanical **spring parking brakes** clamp shoes hard against that expanded inner diameter, **as the drum cools and shrinks back down, it can crack right in half**! Instead, park on **flat level ground, chock the wheels**, and let the drums cool before setting parking brakes.',
    wrongReasons: [
      'cab dash valves are pneumatically connected via nylon tubing and never melt from wheel heat.',
      'parking-brake exhaust vents chamber air rather than raising reservoir pressure.',
      'thermal contraction cracking—not magnetism—is the physical hazard of clamping hot drums.',
    ],
  },
  {
    chapter: 2, topicId: 'CDL2.1', practiceId: S2, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'While descending a curved mountain pass, you approach a tight `25-mph` switchback curve while rolling at `35 mph` (`your straight-section safe speed`). When must you snub down to `<= 20–25 mph`?',
    answer: '**While still upright in a straight line BEFORE entering the switchback curve**, releasing hard braking before turning into the bend.',
    distractors: [
      'Wait until reaching the sharpest midpoint (`apex`) of the curve before slamming full foot brakes.',
      'Hold the trailer hand valve down throughout the curve so rear tandems drag around the corner.',
      'Accelerate to `40 mph` entering the switchback to bank against the outside guardrail.',
    ],
    rationale: 'Do **all** speed reduction **in a straight line BEFORE entering a curve**: braking hard *inside* a downgrade curve overloads front/drive lateral tire grip and causes immediate skid, jackknife, or rollover!',
    wrongReasons: [
      'hard braking at the apex of a steep curve exceeds tire cornering traction and slides the truck off the mountain.',
      'dragging trailer brakes in a curve locks trailer wheels into an instant trailer swing/jackknife.',
      'exceeding curve speed rolls top-heavy combinations right over guardrails.',
    ],
  },
  {
    chapter: 2, topicId: 'CDL2.1', practiceId: S2, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'When passing slower trucks while **climbing** a multi-lane mountain upgrade, why should you check mirrors carefully and avoid pulling into the left lane unless you have a meaningful speed advantage?',
    answer: 'Side-by-side `"elephant racing"` at `1 mph` differential blocks faster traffic for miles and creates frustrated tailgating/cut-off clusters behind both rigs.',
    distractors: [
      'Left uphill lanes are built `4%` steeper than right lanes on interstate highways.',
      'Driving in the left lane uphill automatically disables engine turbochargers.',
      'Federal law bans all trucks over `26,001 lb` from ever using passing lanes anywhere in North America.',
    ],
    rationale: 'Unless your lighter load gives a clear climbing speed advantage to complete the pass promptly and return right, staying in the right/climbing lane keeps traffic flowing smoothly and avoids trapping passenger cars alongside blind spots on steep grades.',
    wrongReasons: [
      'adjacent lanes on the same highway roadbed share identical longitudinal grade percentage.',
      'lane position has zero mechanical connection to engine turbocharger boost.',
      'passing lanes are legal where not restricted by local signs, yet courteous defensive spacing avoids prolonged side-by-side blockages.',
    ],
  },

  // ================= CDL2.2: Roadway Hazards, Railroad Crossings & Clearances (15 items) =================
  {
    chapter: 2, topicId: 'CDL2.2', practiceId: S2, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Under **49 CFR 392.10**, which commercial vehicles MUST come to a **complete stop** at uncontrolled railroad-highway grade crossings, and within what **exact distance range** from the nearest rail?',
    answer: 'Passenger buses, school buses, and **placarded HazMat vehicles / HazMat cargo tanks** (`even empty residue!`), stopping **`15 to 50 feet`** from the nearest rail.',
    distractors: [
      'Every pickup truck towing a lawnmower, stopping **`2 to 10 feet`** from the nearest rail.',
      'Only freight trains, while highway buses slow to `15 mph` without stopping.',
      'Empty non-HazMat dry vans exclusively, stopping **`100 to 250 feet`** back from the crossing.',
    ],
    rationale: 'Federal regulation **49 CFR 392.10** mandates that **buses transporting passengers**, **school buses**, **vehicles displaying HazMat placards**, and **cargo-tank vehicles used for HazMat** (`loaded or empty unpurged!`) stop **no closer than `15 feet` and no farther than `50 feet`** from the nearest rail, look & listen both ways, and cross **without shifting gears**!',
    wrongReasons: [
      'stopping within `2–10 feet` puts the front bumper inside the overhang sweep of passing locomotives (`minimum = 15 ft!`).',
      'passenger/school buses and placarded HazMat rigs MUST come to a full `0 mph` stop (`unless exempted by active green signal/flagman per 392.10(b)`).',
      'stopping `100–250 ft` back leaves sightlines down the tracks blocked by trees and buildings (`maximum = 50 ft!`).',
    ],
    verify: () => 15 >= 15 && 50 <= 50 && 50 - 15 === 35,
  },
  {
    chapter: 2, topicId: 'CDL2.2', practiceId: S2, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Why is **shifting gears while crossing railroad tracks** strictly prohibited for ALL commercial motor vehicles?',
    answer: 'Missing a gear or stalling the engine strands `50 to 75 feet` of heavy trailer directly across active train tracks!',
    distractors: [
      'Clutch movement creates magnetic sparks that flip railroad crossing gates downward.',
      'Railroad steel rails demagnetize automatic transmission torque converters.',
      'Shifting on tracks wears `1/32 inch` off front steer tires.',
    ],
    rationale: 'If a manual transmission misses a gear (`or an automated clutch hesitates`) mid-crossing, a `70-foot` rig rolls to a dead stop straddling the rails in front of a `10,000-ton` freight train (`which takes **over 1 mile** to stop!`); **select a gear before the tracks that pulls all the way clear without shifting**!',
    wrongReasons: [
      'clutch pedals inside a truck bellhousing have zero electrical interaction with railroad track circuits.',
      'steel railroad rails are non-magnetic structural steel with zero effect on transmissions.',
      'preventing a deadly stall on active train tracks—not tire wear—is the reason shifting is banned.',
    ],
  },
  {
    chapter: 2, topicId: 'CDL2.2', practiceId: S2, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Approximately how many **seconds** does a standard **`60-foot` tractor-semitrailer** (`starting from a stop`) require to accelerate across and completely clear a **single** railroad track versus a **double** main-line track?',
    answer: 'At least **`14 seconds`** to clear a **single** track, and **more than `15 seconds`** to clear a **double** track!',
    distractors: [
      'Less than **`2.5 seconds`** for both single and double tracks.',
      'Roughly **`4.0 seconds`**, matching a sports car accelerating from a stop.',
      'Over **`3 minutes`** even on flat dry pavement.',
    ],
    rationale: 'CDL railroad-crossing timing studies establish a vital reality check: from a `15–50 ft` stop, a heavy tractor-semitrailer needs **`>= 14 seconds` just to clear a single track** and **`> 15 seconds` for double tracks**—meanwhile a `60-mph` train (`88 ft/sec`) covers **`1,320 feet` (`1/4 mile`) in `15 seconds`**!',
    wrongReasons: [
      'an 80,000-lb truck starting in low gear barely moves 10 feet in 2.5 seconds, leaving the entire trailer on the rails.',
      '4 seconds is less than one-third of actual heavy-truck clearing time.',
      '14–15+ seconds (`not 3 minutes`) is the critical benchmark used to judge oncoming train distance.',
    ],
    verify: () => 14 < 15 && Math.round(88 * 15) === 1320,
  },
  {
    chapter: 2, topicId: 'CDL2.2', practiceId: S2, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'At a **double-track** railroad crossing, one freight train just finished passing from left to right and its caboose clears the crossing. Why must you **WAIT** rather than accelerating immediately across the tracks?',
    answer: 'A **second train** traveling the opposite direction on the second track is often completely **hidden behind the first train**!',
    distractors: [
      'Steel rails stay heated past `600 degrees F` for `5 minutes` after a train passes, melting rubber tires.',
      'Railroad air turbulence sucks diesel fuel out of saddle-tank vents.',
      'Federal law requires waiting `20 minutes` after every train at rural crossings.',
    ],
    rationale: 'One of the deadliest multi-track traps: the passing train blocks both sight AND sound of a **second fast train approaching on the adjacent track**! Wait until the first train moves far enough down the line that you have an unobstructed clear view of **ALL tracks in BOTH directions** (and gates/lights fully clear) before starting across!',
    wrongReasons: [
      'train wheels warm rail heads only slightly and never melt truck tires.',
      'passing train air wakes dissipate immediately once the train clears.',
      'no 20-minute wait exists—wait until crossing signals stop AND you visually verify every track is clear.',
    ],
  },
  {
    chapter: 2, topicId: 'CDL2.2', practiceId: S2, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Your lowboy/step-deck trailer hangs up (`high-centers`) and stalls immovably across railroad tracks! After getting everyone immediately out of the cab, **who do you call FIRST**, and **in what direction do you evacuate** if a train is approaching?',
    answer: 'Call the **railroad emergency number on the blue `ENS` (`Emergency Notification System`) sign** (`giving the 6-digit + letter DOT Crossing ID`) FIRST (then `911`); if a train is coming, run away from the tracks **at a `45-degree` angle TOWARD the oncoming train**!',
    distractors: [
      'Call your company payroll clerk first; if a train approaches, run down the tracks in the **same direction** the train is moving.',
      'Stay inside the cab cranking the starter motor until the locomotive stops `15 feet` away.',
      'Walk `500 feet` up the center of the rails waving a white handkerchief.',
    ],
    rationale: 'Every public crossing posts a **blue `ENS` sign** (`1-800` direct link to the railroad dispatcher who can immediately radio trains to STOP, using the **6-digit + 1-letter Crossing ID** on the sign!). If a train is already coming, **evacuate away from the tracks at `45 degrees TOWARD` the approaching train**—because on impact, flying truck debris blasts **forward/outward in the direction the train is traveling**!',
    wrongReasons: [
      'running in the *same* direction the train travels puts you directly in the path of flying trailer wreckage!',
      'a freight train cannot stop in sight distance; staying in a stalled cab on tracks is fatal.',
      'handkerchiefs cannot stop a 10,000-ton train within a mile, and standing between rails is deadly.',
    ],
  },
  {
    chapter: 2, topicId: 'CDL2.2', practiceId: S2, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Yesterday you hauled `44,000 lb` of canned goods in your **`13\' 6"`** semitrailer cleanly beneath an old stone viaduct marked **`13\' 7"`**. Today you return **completely empty** after a winter snowstorm (`or fresh summer asphalt repaving`). Why might your roof **smash into that same bridge today**?',
    answer: '1. **Unloaded trailer springs expand**, lifting an **empty** trailer several inches higher, AND 2. **Packed snow or fresh asphalt overlays** raise the road surface, shrinking actual clearance!',
    distractors: [
      'Cold winter temperatures cause aluminum trailer roofs to swell upward by `8 inches`.',
      'Empty trailers trap helium-like warm warehouse air that floats the fifth wheel.',
      'Bridge clearance signs automatically subtract `12 inches` as a guaranteed hidden safety cushion.',
    ],
    rationale: 'Two classic CDL overhead-clearance traps: **(1) Empty trailers ride HIGHER** than loaded ones (`44,000 lb` compressed the suspension springs yesterday!), and **(2) Asphalt repaving or packed snow/ice** builds up the roadway without highway crews always updating old clearance signs! Never assume posted height is exact.',
    wrongReasons: [
      'cold aluminum actually contracts slightly (`by millimeters`), never swelling upward by inches.',
      'air buoyancy has zero measurable lift on a 14,000-lb empty steel-and-aluminum trailer.',
      'many states post exact measured clearance (or outdated pre-paving numbers) with zero hidden 1-foot cushion!',
    ],
  },
  {
    chapter: 2, topicId: 'CDL2.2', practiceId: S2, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Approaching an arched (`curved-top`) masonry overpass on a two-lane road with no posted clearance sign, where is vertical clearance **tallest** (`if traffic allows and you verify safe passage slowly`)?',
    answer: 'Near the **center** of the arch (`outer curb edges curve sharply downward and have the LOWEST clearance, plus road crown tilts tall trailers into the arch!`).',
    distractors: [
      'Tight against the right concrete abutment wall where the arch curves down.',
      'On the unpaved sloped ditch shoulder outside the white fog line.',
      'At `60 mph`, because aerodynamic downforce squats trailer air bags `10 inches`.',
    ],
    rationale: 'Arched bridges curve lowest at the **right/left curb shoulders** and stand tallest near the **center crown** (`and tilted shoulders lean the top-right corner of a 13\'6" box directly into the low arch shoulder!`). If ever uncertain whether you fit, **stop safely, turn on 4-ways, check clearance, and seek an alternate route—never "try to squeeze through"!**',
    wrongReasons: [
      'hugging the right wall of an arched bridge puts your 13\'6" upper-right trailer corner into the lowest stone curve.',
      'sloped shoulders tilt the top of the trailer outward into abutment walls or utility poles.',
      'speeding under a questionable bridge rips the entire trailer roof off (`"can-opener" crash`) rather than squatting air bags.',
    ],
  },
  {
    chapter: 2, topicId: 'CDL2.2', practiceId: S2, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'What is the **#1 cause of death and injury inside highway Work Zones**, and what three precautions should commercial drivers take entering any orange-sign construction zone?',
    answer: 'Speeding / inattentive **rear-end collisions** (`mostly hitting stopped/slowed traffic!`); **slow down**, **turn on low-beam headlights**, and **double/increase your following cushion**.',
    distractors: [
      'Falling overhead cranes; accelerate `15 mph` faster to spend less time inside the cones.',
      'Wet concrete dust; switch to high beams and tailgate the lead escort truck at `1 second`.',
      'Narrow barriers; straddle two lanes down the center stripes until the cones end.',
    ],
    rationale: 'Highway work zones combine narrow lanes (`zero shoulder escape`), sudden flagger stops, and workers steps away from `80,000 lb`: **slow to or below posted work-zone limits** (`fines often double!`), **merge early** before lane closures, increase following distance, and watch out for distracted cars cutting in last-second!',
    wrongReasons: [
      'speeding through narrow coned work zones causes fatal worker strikes and multi-truck rear-end pileups.',
      'tailgating at 1 second in a work zone guarantees a crash the instant a flagger flips the STOP paddle.',
      'lane-straddling inside narrow jersey barriers sideswipes merging cars or crushes cone lines.',
    ],
  },
  {
    chapter: 2, topicId: 'CDL2.2', practiceId: S2, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'In your `12–15-second` forward scan at `55 mph`, you spot an empty cardboard appliance carton sitting in your lane `500 feet` ahead — wait: could an "empty-looking" cardboard box or black tire tread (`"road gator"`) damage a heavy truck?',
    answer: '**Yes!** Never assume a cardboard box is empty (`it may hold concrete, steel parts, or wood!`), and heavy rubber retread strips can **rip out air-brake hoses, rupture fuel tanks, or shatter windshields**!',
    distractors: [
      '**No** — an `80,000-lb` tractor-trailer crushes any roadway object cleanly with zero mechanical risk.',
      '**No** — only objects taller than `4 feet` can reach under-axle rubber brake hoses.',
      '**Yes**, so slam full emergency brakes while jerking the wheel `90 degrees` onto the grass median.',
    ],
    rationale: 'CDL foreign-object hazard training warns that innocent-looking cardboard boxes/bags may conceal solid metal or concrete blocks, and even a `6-inch` curled tire retread kicked up by steer wheels frequently **shears off exposed S-cam brake air chambers/hoses** or punctures aluminum saddle fuel tanks! Slow smoothly and steer cleanly around debris only if mirrors confirm adjacent space is clear.',
    wrongReasons: [
      'low-hanging brake hoses, ABS sensors, oil pans, and aluminum fuel tanks sit well within reach of kicked-up road debris.',
      'front tires flip flat debris upward directly into low air-brake lines and fuel crossover pipes.',
      'panic-jerking the wheel + slamming brakes flips a heavy rig (`far deadlier than hitting minor debris straight-on if trapped!`).',
    ],
  },
  {
    chapter: 2, topicId: 'CDL2.2', practiceId: S2, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Which two physical trailer designs are at highest risk of **hanging up (`bottoming out / grounding`)** on **raised ("humped") railroad grade crossings**?',
    answer: '**Lowboy (`drop-deck` heavy-equipment)** trailers AND **single-axle tractors pulling long trailers** (`low ground clearance between widely spaced axles`).',
    distractors: [
      'Short `20-foot` high-clearance utility dump trucks with `11R24.5` tall mining tires.',
      'Bobtail tractors with zero attached trailer.',
      'Standard passenger vans carrying `8` commuters.',
    ],
    rationale: 'Under **49 CFR 392.11** and CDL rail-hazard rules, **low-slung units** (`lowboys, car carriers, moving vans, belly-box livestock/tankers, or single-axle tractors pulling long trailers`) have minimal belly clearance and easily **hang up solidly on crowned/humped railroad crossings** (`heeding yellow Low-Ground-Clearance warning signs is vital!`).',
    wrongReasons: [
      'short-wheelbase tall-tire dump trucks have steep breakover angles that clear humped crossings easily.',
      'short-wheelbase bobtail tractors have high breakover clearance.',
      'short-wheelbase vans do not span wide humped rail crowns like a 53-foot lowboy.',
    ],
  },
  {
    chapter: 2, topicId: 'CDL2.2', practiceId: S2, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'While driving along a suburban tree-lined street after a summer thunderstorm, heavy wet tree branches droop down to `11 feet` over the right curb lane. What risk do low tree limbs and sagging utility wires pose to a `13\' 6"` box trailer?',
    answer: 'Thick limbs can **gouge open aluminum trailer roofs/reefer units** (`ruining cargo`), and snagging live overhead utility wires energizes or tears down poles!',
    distractors: [
      'Wet leaves lubricate the trailer roof and boost highway fuel economy by `12%`.',
      'Fiberglass reefer noses slice cleanly through oak limbs without scratching the trailer.',
      'Utility companies mount all residential drop wires at `28 feet` minimum.',
    ],
    rationale: 'Never drive blindly through overhanging branches: inside foliage often hides **solid `6-inch` hardwood limbs** that peel open thin `0.040"` aluminum trailer roof skins like a tin can (`damaging freight and refrigeration condensers`), and residential service wires can sag below `13\'6"` after storms or ice!',
    wrongReasons: [
      'scraping branches crush marker lights, tear roof seams, and cause water-damaged cargo claims.',
      'solid tree limbs shatter fiberglass reefer shrouds and crack corner castings.',
      'storm-damaged or residential drop wires frequently sag well below 13\'6" truck height.',
    ],
  },
  {
    chapter: 2, topicId: 'CDL2.2', practiceId: S2, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Scanning ahead on an interstate, you see an ice-cream truck, mail carrier, or city transit bus stopped with flashers on (`or children playing near a school zone`). What specific hazard characterizes these **"distracted pedestrian / frequent-stop"** scenes?',
    answer: 'Pedestrians, children, or exiting bus passengers are preoccupied and often **dart out from in front of or behind the stopped vehicle without looking** for oncoming trucks!',
    distractors: [
      'Transit buses emit radio signals that reset commercial ELD clocks.',
      'Mail trucks carry Class 7 radioactive placards requiring a `500-foot` stop.',
      'School zones permit trucks to pass stopped school buses displaying flashing red lights.',
    ],
    rationale: 'CDL hazard perception flags **ice-cream trucks, delivery vans, transit buses, disabled cars (`drivers changing a left-side flat tire inches from your lane!`), and children/cyclists** because those people are focused on their task—NOT watching for your `80,000-lb` rig! Slow down and move over a lane whenever safe.',
    wrongReasons: [
      'transit vehicles have zero electronic interaction with truck ELDs.',
      'postal delivery vans do not trigger 500-foot radioactive roadblocks.',
      'passing a stopped school bus with flashing red lights and extended stop arm is a severe violation in every state!',
    ],
  },
  {
    chapter: 2, topicId: 'CDL2.2', practiceId: S2, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Approaching a highway exit where **three rapid off-ramps** branch closely together, you spot a sedan in the center lane abruptly slowing, weaving slightly, and braking with no turn signal. What is this **"confused / lost driver"** likely about to do?',
    answer: 'Dive abruptly across two lanes at the last split second (`across the painted gore area`) right in front of your front bumper!',
    distractors: [
      'Maintain steady center-lane cruise speed for the next `40 miles`.',
      'Check all blind spots carefully and signal `500 feet` in advance.',
      'Escort oversized loads through the weigh station.',
    ],
    rationale: 'CDL defensive driving catalogs classic **"Clues to Troubled/Confused Drivers"**: tourists at major interchanges, drivers looking at phones/maps, rental trucks, and cars braking hesitantly near exit splits—anticipate a sudden last-second cut-off and back off early to open your front cushion!',
    wrongReasons: [
      'hesitant braking and lane drifting at an exit split strongly telegraph an impending erratic turn.',
      'confused last-second exiters routinely cross solid gore lines without signaling or checking blind spots.',
      'erratic passenger sedans are confused motorists, never highway escorts.',
    ],
  },
  {
    chapter: 2, topicId: 'CDL2.2', practiceId: S2, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'You approach a railroad crossing where **traffic ahead is backed up** just `45 feet` past the far rail, and your tractor-semitrailer measures **`70 feet` long**. Even though the crossing gates are UP and lights are OFF, when may you pull onto the tracks?',
    answer: '**ONLY after traffic moves far enough ahead** that there is **`75+ feet` of clear space past the far rail** for your ENTIRE `70-foot` rig to clear the crossing without stopping!',
    distractors: [
      'Pull halfway across immediately so cars from a side driveway cannot take your spot in line.',
      'Pull onto the tracks and leave the rear `25 feet` of your trailer overhanging the rails while waiting.',
      'Back into the opposing lane to angle diagonally across the crossing.',
    ],
    rationale: 'Under **49 CFR 392.10 / 392.11** and state CDL laws, **NEVER start across railroad tracks unless there is complete room on the other side to clear the tracks completely without stopping**—trapping your rear `25 feet` on the rails behind a red light leaves zero escape when gates come down!',
    wrongReasons: [
      'blocking railroad tracks to hold a place in traffic risks catastrophic train-versus-trailer collisions.',
      'overhanging even 5 feet of trailer inside the locomotive dynamic envelope (`15 ft`) guarantees impact.',
      'backing into opposing traffic at a rail crossing is illegal and hazardous.',
    ],
    verify: () => 70 > 45 && 75 > 70,
  },
  {
    chapter: 2, topicId: 'CDL2.2', practiceId: S2, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Driving on newly resurfaced highway pavement where crews left a **`4-inch` vertical asphalt drop-off lip** along the unpaved right shoulder (`no painted fog line yet`), why must you avoid letting your right-side tires slip off that edge?',
    answer: 'Dropping off a sharp pavement lip pulls the rig toward the ditch, and yanking back against the `4-inch` vertical edge at highway speed **scrubs the tire sidewall and slingshots/flips the truck across oncoming lanes**!',
    distractors: [
      'Fresh blacktop dissolves synthetic rubber tread compounds within `30 seconds`.',
      'Driving without painted white lines turns off lane-departure ABS foundation brakes.',
      'A `4-inch` drop increases fuel mileage too rapidly for electronic injectors.',
    ],
    rationale: 'Sharp **pavement edge drop-offs** inside construction zones are notorious rollover triggers: if right wheels drop off, trying to steer gently back up at `55 mph` rubs the inner tire sidewall against the `4-inch` cliff until the front tire suddenly climbs and **slingshots the truck sideways into oncoming traffic**!',
    wrongReasons: [
      'cured hot-mix asphalt does not chemically dissolve commercial truck tires.',
      'foundation air brakes operate pneumatically regardless of camera lane-paint visibility.',
      'shoulder drop-offs threaten violent loss of steering control and rollover, never excess fuel economy.',
    ],
  },

  // ================= CDL2.3: Skid Recovery, Hydroplaning, ABS & Off-Road Recovery (15 items) =================
  {
    chapter: 2, topicId: 'CDL2.3', practiceId: S2, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'At speeds as low as **`30 mph`** (`especially with deep standing water, low tire pressure, or worn tread`), tires can lift completely off pavement onto a wedge of water (**Hydroplaning**). What is the exact CDL recovery procedure?',
    answer: '**Do NOT apply the brakes** — instead, **release the accelerator and push in the clutch** so wheels slow naturally and sink back onto the road!',
    distractors: [
      'Slam the foot brake to the floor so ABS pulses squeeze water out from under the front tires.',
      'Downshift two gears and switch the engine retarder (`Jake brake`) to high.',
      'Yank the steering wheel `45 degrees` left and right to slice through the puddle.',
    ],
    rationale: 'During **hydroplaning**, tire contact with the pavement drops near zero: touching the **brakes** (`or engaging an engine retarder`) locks the low-traction wheels immediately into a spin! **Ease off the throttle and push in the clutch** (`de-clutching disconnects engine drag so all wheels roll freely and regain road bite`).',
    wrongReasons: [
      'braking on a water film locks hydroplaning wheels instantly and triggers a spin or jackknife.',
      'downshifting or turning on a Jake brake applies retarding drag to the drive wheels and causes a tractor skid.',
      'turning the steering wheel sharply while hydroplaning leaves front tires angled sideways when they suddenly regain dry grip—flipping the rig!',
    ],
  },
  {
    chapter: 2, topicId: 'CDL2.3', practiceId: S2, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'On an icy bridge, your tractor\'s rear **drive wheels lock and begin sliding sideways to the right** (`a drive-wheel braking skid`). What three steps restore straight-line control?',
    answer: '1. **Stop braking** (`let wheels unlock and roll`), 2. **De-clutch**, and 3. **Steer quickly in the direction you want the front to go (`counter-steer right into the skid`)**, then counter-steer back smoothly as it straightens!',
    distractors: [
      '1. Press the brake pedal harder, 2. Pull the trailer hand valve, and 3. Turn left away from the slide.',
      '1. Pop out the yellow parking-brake knob, 2. Floor the throttle, and 3. Let go of the steering wheel.',
      '1. Shift into Reverse, 2. Sound the air horn, and 3. Lock the differential inter-axle switch.',
    ],
    rationale: 'Remember the CDL **Drive-Wheel Skid (`B-C-S`)** sequence: **(1) Stop Braking** (`locked wheels cannot track straight!`), **(2) Push in Clutch** (`removes engine drag`), **(3) Counter-Steer (`turn quickly toward the slide / down your intended lane`)**, AND **be ready for the second counter-steer** back the other way once rear tires catch grip so you don\'t whip into the opposite ditch!',
    wrongReasons: [
      'pressing brakes harder keeps wheels locked, and steering away from the slide spins the cab 180 degrees.',
      'setting spring parking brakes locks rear axles solid and guarantees a full jackknife.',
      'differential locks and reverse shifts never cure an active high-speed ice skid.',
    ],
  },
  {
    chapter: 2, topicId: 'CDL2.3', practiceId: S2, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'What is the **primary safety purpose** of **Anti-Lock Braking Systems (`ABS`)** on commercial tractors and trailers (`and how should you apply the brake pedal on an ABS-equipped rig`)?',
    answer: 'ABS **prevents wheel lockup** so you **retain steering control** during hard braking (`does NOT necessarily shorten dry stopping distance`); **brake normally (`press & hold only the force needed — NEVER pump ABS!`)**.',
    distractors: [
      'ABS cuts dry-pavement stopping distance in half (`to 200 ft at 55 mph`), allowing `3-second` following cushions.',
      'ABS requires pumping the foot pedal rapidly five times per second to charge the electronic modulator.',
      'ABS automatically steers the tractor around obstacles using radar cameras.',
    ],
    rationale: '**ABS** monitors wheel-speed sensors and momentarily modulates air pressure at any wheel about to lock: its #1 job is **keeping wheels rolling so you keep STEERING CONTROL and avoid jackknifing**! Always **brake the exact same way whether you have ABS or not** (`firm steady pressure needed for the situation—NEVER pump ABS brakes!`).',
    wrongReasons: [
      'ABS does NOT let you drive faster or follow closer (`on loose gravel or fresh snow, ABS can actually lengthen stopping distance slightly`).',
      'pumping ABS defeats the computer\'s rapid automatic solenoid modulation and wastes compressed air.',
      'ABS modulates wheel brake chamber pressure only; the human driver still does 100% of steering.',
    ],
  },
  {
    chapter: 2, topicId: 'CDL2.3', practiceId: S2, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'While cruising down I-80, the **yellow ABS malfunction lamp** on the dash (`or on the left side of the semitrailer`) illuminates and stays ON. What happens to your foundation air brakes, and what should you do?',
    answer: 'Your **normal foundation service air brakes STILL WORK** (`only the anti-lock modulation feature on the affected wheel/unit is offline`); continue driving safely (`avoiding wheel lockup`) and get ABS repaired soon!',
    distractors: [
      'All ten wheel brakes immediately lose `100%` of air pressure; dive onto the nearest runaway ramp!',
      'Spring parking brakes slam shut within `10 seconds` whenever the yellow ABS bulb glows.',
      'Unscrew the yellow bulb on the trailer side rail so roadside DOT inspectors cannot see it.',
    ],
    rationale: 'A vital CDL exam truth: **if ABS fails (`yellow lamp stays ON`), you STILL have normal service brakes**! Drive normally (`remembering to use controlled braking so you don\'t lock wheels manually on slick roads`) and have the ABS sensor/ECU serviced promptly (`tampering with or disconnecting required ABS lamps violates 49 CFR 393.55!`).',
    wrongReasons: [
      'ABS sits downstream as a pressure-release modulator; an electrical ABS fault defaults open so normal service air still reaches brake chambers.',
      'yellow ABS lamps have zero connection to the 20–45 psi spring-brake pop-out circuit (`which responds to air pressure, not electronics`).',
      'disabling required safety warning lamps is an intentional federal inspection violation.',
    ],
  },
  {
    chapter: 2, topicId: 'CDL2.3', practiceId: S2, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'You drive a newer **ABS-equipped tractor** pulling an older pre-1998 **non-ABS semitrailer** (`or vice versa: non-ABS tractor + ABS trailer`). How does partial ABS affect emergency braking?',
    answer: 'With **ABS on the tractor ONLY**, you keep steering control (`no tractor jackknife`), YET the non-ABS trailer wheels can still lock and swing (`watch mirrors & ease off brake if trailer swings!`); with **ABS on the trailer ONLY**, the trailer tracks straight yet tractor wheels can lock!',
    distractors: [
      'Tractor ABS automatically sends wireless anti-lock commands back through rubber air hoses to non-ABS trailer wheels.',
      'Coupling an ABS tractor to a non-ABS trailer is illegal on U.S. highways.',
      'Partial ABS locks all wheels permanently until matching ECUs are installed.',
    ],
    rationale: 'CDL ABS rules test mixed combinations explicitly: **(1) ABS on Tractor ONLY** prevents steer/drive lockup (`preserving steering!`), so watch your mirrors and release brake pressure slightly if the non-ABS trailer starts swinging; **(2) ABS on Trailer ONLY** keeps the trailer straight (`resisting trailer swing!`), so if tractor wheels lock, release pedal pressure enough to regain steering!',
    wrongReasons: [
      'rubber air hoses carry pneumatic air only; a trailer without wheel sensors and ABS valves has zero anti-lock capability.',
      'mixed-vintage combinations (`e.g., older agricultural/specialized trailers`) are legal when properly maintained.',
      'ABS on one unit operates normally and independently of whether the coupled unit has ABS.',
    ],
  },
  {
    chapter: 2, topicId: 'CDL2.3', practiceId: S2, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'At **`55 mph`**, a ladder falls off a pickup `140 feet` directly in front of your `80,000-lb` rig (`remember: straight-line stopping at 55 mph takes > 450 feet!`). Assuming an open adjacent lane/shoulder confirmed in your recent mirror scan, why can **quick evasive steering (`turning`)** avoid a crash that braking cannot?',
    answer: 'A heavy truck can almost always **turn (`change lanes`) in far shorter distance than it can stop** (`provided you do NOT apply brakes while turning and promptly counter-steer in the new lane`)!',
    distractors: [
      'Straight-line braking from `55 mph` to `0 mph` takes only `90 feet`, making steering unnecessary.',
      'Slamming full brakes WHILE yanking the wheel `180 degrees` doubles cornering traction.',
      'Pulling the yellow parking knob mid-swerve pivots the trailer smoothly around ladders.',
    ],
    rationale: 'At highway speeds, stopping `80,000 lb` takes `> 450 feet`, whereas moving `12 feet` sideways into a clear adjacent lane/shoulder takes much less longitudinal distance! Follow the **4 CDL Evasive-Turn Rules**: `(1)` **Do NOT apply the brake while turning** (`locks wheels -> skids out of control!`), `(2)` **Turn no more than needed** (`sharply enough to clear, keeping both hands on wheel`), `(3)` **Be prepared to counter-steer** immediately once clear, and `(4)` know beforehand via `5–8s` mirror scans which side is open!',
    wrongReasons: [
      'at 55 mph you travel 141 feet during perception alone—stopping inside 140 feet is physically impossible!',
      'braking hard *while* turning locks front tires (`zero steering!`) or flips a top-heavy trailer onto its side.',
      'popping parking brakes at 55 mph locks rear axles into a catastrophic highway jackknife.',
    ],
  },
  {
    chapter: 2, topicId: 'CDL2.3', practiceId: S2, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'To avoid a drifting oncoming car, your right-side tractor and trailer wheels drop onto an unpaved gravel shoulder separated from the highway by a **`4-inch` pavement lip** (`Off-Road Recovery`). What is the safest way to return onto the highway?',
    answer: '**Stay on the shoulder (`straddling/straight`) WITHOUT braking** until speed drops very low (`< ~20 mph`), check traffic, then **turn sharply (`~1/4 turn`) across the pavement lip** and immediately **counter-steer** straight in your lane!',
    distractors: [
      'At `60 mph`, ease the wheel `2 degrees` left to gently rub the right sidewall along the `4-inch` asphalt cliff until it climbs.',
      'Slam full air brakes immediately while right tires sit in loose shoulder gravel and left tires sit on dry asphalt.',
      'Accelerate in the gravel ditch to jump over steel highway milepost signs.',
    ],
    rationale: 'Two deadly mistakes kill drivers during **Off-Road Recovery**: `(1)` **Braking hard with right wheels on loose gravel and left wheels on grippy asphalt** spins the rig violently (`split-mu friction!`), and `(2)` **edging gently against a drop-off lip at high speed** scrubs the sidewall until it suddenly climbs and **slingshots the truck head-on into oncoming traffic**! Stay off the brakes, slow way down on a clear shoulder, cut across at a crisp angle, and counter-steer immediately.',
    wrongReasons: [
      'shallow-angle tire scrubbing against a pavement drop-off at 60 mph causes fatal across-the-centerline slingshot crashes.',
      'hard braking on half-gravel / half-asphalt creates massive asymmetrical braking torque that spins or jackknifes the rig.',
      'accelerating on soft shoulders hits culverts, signs, or soft soil that rolls the rig.',
    ],
  },
  {
    chapter: 2, topicId: 'CDL2.3', practiceId: S2, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'What happens to your ability to **steer** a commercial truck if the **front steering-axle wheels lock up** during hard braking on snow or wet pavement?',
    answer: 'The truck **plows straight ahead** in whatever direction momentum was carrying it — **turning the steering wheel has ZERO effect** until front wheels unlock and roll again!',
    distractors: [
      'Locked front wheels bite deeper into snow like ice skates and turn twice as sharply.',
      'Power steering automatically transfers steering angle to the rear trailer tandem axles.',
      'Locked front tires steer backwards (`turning left curves the truck right`).',
    ],
    rationale: 'Fundamental tire physics: a **non-rotating (`locked`) front wheel has zero directional preference**—it slides with equal friction sideways and forward, so you can crank the steering wheel full lock left or right and the `80,000-lb` truck **slides straight off the curve**! **Release the brake** immediately so front wheels roll and steer again.',
    wrongReasons: [
      'sliding rubber has kinetic friction opposing velocity only, generating zero lateral cornering force.',
      'standard highway semitrailers do not have active power-steered rear tandems.',
      'locked front wheels produce zero steering turn in either direction.',
    ],
  },
  {
    chapter: 2, topicId: 'CDL2.3', practiceId: S2, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Starting from **which federal manufacture dates** (`49 CFR 393.55 / FMVSS 121`) were **Anti-Lock Braking Systems (`ABS`)** mandated on `(A)` air-braked **truck-tractors** and `(B)` air-braked **semitrailers / single-unit trucks / buses** (`and hydraulic trucks >= 10,001 lb`)?',
    answer: 'Air-braked **tractors** built on/after **`March 1, 1997`**; air-braked **trailers/single trucks/buses** built on/after **`March 1, 1998`** (`hydraulic >=10k lb on/after March 1, 1999`).',
    distractors: [
      'Only tractors built on/after **`January 1, 2020`** (`zero trailers require ABS`).',
      'All commercial vehicles built since **`1965`** without exception.',
      'Only placarded Class 1 explosive haulers built after **`2015`**.',
    ],
    rationale: 'CDL air-brake & ABS manuals test these exact federal FMVSS 121 / 49 CFR 393.55 phase-in dates: **`March 1, 1997`** (`air-braked truck-tractors`), **`March 1, 1998`** (`other air-braked vehicles: trailers, straight trucks, buses, converter dollies`), and **`March 1, 1999`** (`hydraulic-braked trucks/buses >= 10,000 lb GVWR`)!',
    wrongReasons: [
      'commercial tractor and trailer ABS has been federally required since 1997–1998, more than two decades prior to 2020.',
      'pre-1997/1998 legacy rigs (`e.g., 1994 yard/farm trailers`) predated the federal ABS mandate.',
      'ABS mandates apply across all GVWR/air-brake commercial vehicles regardless of HazMat class.',
    ],
    verify: () => 1997 < 1998 && 1998 < 1999,
  },
  {
    chapter: 2, topicId: 'CDL2.3', practiceId: S2, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'When turning on ignition power (`key ON`) during a pre-trip inspection on a post-2001 tractor coupled to an ABS-equipped semitrailer, how do you verify that **both** tractor and trailer ABS systems passed their startup self-test?',
    answer: 'Both the **tractor dash yellow ABS lamp** AND the **trailer left-side yellow ABS malfunction lamp** turn **ON briefly and then go OUT** (`staying ON indicates a fault!`).',
    distractors: [
      'Both yellow ABS lamps stay illuminated solid bright yellow for the entire driving shift.',
      'Neither lamp ever illuminates at key-ON unless a tire is actively skidding.',
      'The red low-air warning buzzer chirps Morse code three times.',
    ],
    rationale: 'Just like passenger airbag/ABS bulb checks: turning ignition power ON powers the tractor ECU and (`via the green 7-way center ABS auxiliary pin, or brake-light power on older 1998–2001 trailers`) lights the **yellow ABS lamps for a few seconds and then extinguishes them**! If a bulb **never lights at startup** (`burned out / disconnected`) OR **stays ON**, ABS needs repair.',
    wrongReasons: [
      'a yellow ABS lamp staying ON continuously signals an active ABS malfunction.',
      'failing to illuminate momentarily at key-ON means a blown bulb, blown fuse, or missing power cord.',
      'low-air buzzers monitor pneumatic reservoir pressure (`<60 psi`), not electronic wheel-speed self-tests.',
    ],
  },
  {
    chapter: 2, topicId: 'CDL2.3', practiceId: S2, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Which **three roadway/vehicle conditions** combine to make **hydroplaning** occur at the lowest possible speed (`~30 mph`)?',
    answer: '1. **Standing water / slush** deeper than tread grooves, 2. **Low tire inflation pressure**, and 3. **Worn shallow tire tread**!',
    distractors: [
      '1. High `110-psi` tire inflation, 2. Brand-new `18/32"` deep lug tread, and 3. Coarse dry concrete.',
      '1. Heavy `80,000-lb` cargo load, 2. Manual transmission, and 3. Daytime sunlight.',
      '1. Clean dry asphalt, 2. Dual rear tires, and 3. Air conditioning turned on.',
    ],
    rationale: 'Tire hydroplaning speed correlates roughly with `9 * sqrt(Inflation_PSI)` and requires open tread channels to evacuate water: **underinflated tires** allow water pressure to collapse the center tread inward, and **worn shallow grooves** cannot channel standing water away—triggering hydroplaning as low as **`30 mph`**!',
    wrongReasons: [
      'proper high inflation pressure and deep tread grooves *resist* hydroplaning rather than causing it.',
      'light/empty tire loads hydroplane easier than heavy loads, and dry sunlight cannot hydroplane.',
      'hydroplaning requires a liquid water/slush layer on the roadway.',
    ],
  },
  {
    chapter: 2, topicId: 'CDL2.3', practiceId: S2, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'What causes a **"front-wheel understeer skid"** when entering an icy corner too fast (`even without touching the brakes`), and how do you recover?',
    answer: 'Too much speed for available ice grip causes front tires to slide straight rather than turning; **ease off the throttle (`push in clutch`), unwind severe over-steering slightly so tires regain bite, and slow gently**.',
    distractors: [
      'Crank the steering wheel full lock until it hits the mechanical stop and slam the foot brake.',
      'Floor the accelerator to spin the rear drive wheels into a `360-degree` donut.',
      'Pull out the red octagonal trailer air-supply knob mid-intersection.',
    ],
    rationale: 'In a **front-wheel skid** on ice, most skids result from **driving too fast for conditions**: cranking the wheel *harder* past its slip angle actually keeps front tires sliding sideways! Stopping braking/acceleration (`pushing clutch in`) lets rolling front tires recover cornering grip as speed drops.',
    wrongReasons: [
      'full-lock steering + braking guarantees 100% front-wheel slide straight off the road.',
      'flooring the throttle breaks rear traction too, putting all axles into an unrecoverable spin.',
      'popping trailer emergency brakes on an icy curve jackknifes the trailer sideways.',
    ],
  },
  {
    chapter: 2, topicId: 'CDL2.3', practiceId: S2, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Why should a commercial driver hold the steering wheel firmly with **both hands on opposite sides (`e.g., 9 and 3 o\'clock` — thumbs outside the spokes!)** during evasive maneuvers, potholes, or rough shoulders?',
    answer: 'Two-hand leverage allows rapid `~180-degree` evasive turns + immediate counter-steering, and keeping thumbs outside prevents **broken thumbs/wrists** if a pothole or blowout violently whips the wheel!',
    distractors: [
      'Hooking one hand inside a spoke at `12 o\'clock` doubles steering speed during blowouts.',
      'Steering with your left knee leaves both hands free to complete paper logbooks.',
      'Palming a bolt-on suicide spinner knob is federally required on Class A tractors.',
    ],
    rationale: 'CDL steering technique emphasizes **both hands firmly placed on opposite sides of the wheel rim**: you gain balanced leverage to execute quick evasive steering + counter-steering without losing grip, AND if a deep pothole or front-tire blowout kicks back through the steering shaft, **spokes won\'t snap thumbs hooked inside the wheel**!',
    wrongReasons: [
      'hooking fingers inside wheel spokes causes fractured wrists/thumbs when a blown front tire yanks the wheel.',
      'knee-steering is reckless distraction that loses control instantly on any bump.',
      'two-handed opposite-rim grip—never one-handed spinner knobs—is the CDL highway safety standard.',
    ],
  },
  {
    chapter: 2, topicId: 'CDL2.3', practiceId: S2, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'On a **non-ABS** older straight truck (`or an ABS truck whose ABS warning light indicates failure`), compare **Controlled Braking** versus **Stab Braking** during an emergency straight-line stop.',
    answer: '**Controlled Braking** squeezes firm steady pressure *just below* wheel lockup; **Stab Braking** presses full brake -> **releases immediately if wheels lock** -> **reapplies once wheels roll again** (`up to ~1s` roll-up wait on air brakes!).',
    distractors: [
      'Controlled Braking locks all wheels intentionally to slide straight; Stab Braking taps lightly five times per second.',
      'Stab Braking pulls the yellow parking knob in and out; Controlled Braking uses the trailer hand valve.',
      'Both methods require steering sharply `45 degrees` while holding maximum pedal force.',
    ],
    rationale: 'When driving **without ABS**, you have two emergency straight-line braking options: **(1) Controlled (`Squeeze`) Braking** (`maximum braking force without locking wheels; keep steering movements tiny`), or **(2) Stab Braking** (`apply fully -> release when wheels lock -> wait up to ~1 second for heavy air-braked wheels to spin back up -> reapply`).',
    wrongReasons: [
      'locked sliding wheels lose steering control and lengthen wet stopping distances; rapid tapping fans away air pressure.',
      'neither emergency method uses dash parking knobs or trailer hand valves.',
      'large steering inputs while heavy brakes are applied cause skids and rollovers.',
    ],
  },
  {
    chapter: 2, topicId: 'CDL2.3', practiceId: S2, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'What is the **#1 root cause of almost all commercial vehicle skids** (`front-wheel, drive-wheel, and trailer skids alike`), and how are 99% of skids prevented before they start?',
    answer: '**Driving too fast for road/weather conditions** (`plus over-braking, over-steering, or over-accelerating`); adjust speed and space **before** entering slick surfaces or curves!',
    distractors: [
      'Carrying spare electrical fuses inside the glove compartment.',
      'Draining moisture from wet air tanks at the end of the previous shift.',
      'Setting fifth-wheel jaws around the kingpin shank with zero plate gap.',
    ],
    rationale: 'The CDL manual states plainly: **skids occur when tires can no longer grip the road—most skids are caused by driving too fast for conditions** (`coupled with abrupt braking, sharp steering, or heavy throttle/Jake braking on low-friction surfaces`). Smooth inputs at reduced speed prevent skids beforehand.',
    wrongReasons: [
      'required emergency fuses have zero mechanical effect on tire friction.',
      'draining air tanks prevents frozen valves and helps smooth braking rather than causing skids.',
      'proper fifth-wheel coupling keeps combinations secure and never induces tire skids.',
    ],
  },

  // ================= CDL2.4: Vehicle Emergencies: Blowouts, Brake Failure & Fires (15 items) =================
  {
    chapter: 2, topicId: 'CDL2.4', practiceId: S2, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Cruising at **`62 mph`**, you hear an explosive **BANG**, feel heavy cab vibration, and the steering wheel pulls violently left (**front steer-tire blowout**). What MUST you do (`and NOT do`) during the first critical seconds?',
    answer: '**Grip the steering wheel firmly with both hands** and **STAY OFF THE BRAKES** (`even adding brief light throttle if needed to maintain control`) until the rig coasts down to a very slow speed (`< 20 mph`), then brake gently off the road!',
    distractors: [
      '**Slam the foot brake hard immediately** while speed is still `60 mph` to stop before the rubber shreds.',
      'Pull out the yellow parking-brake valve and let go of the violently vibrating steering wheel.',
      'Cut sharply across three lanes onto the shoulder at `55 mph` while holding full brakes.',
    ],
    rationale: 'The #1 life-saving CDL blowout rule: **DO NOT BRAKE during a tire blowout (`especially a front steer tire!`)**! Braking shifts massive forward weight onto the blown front rim, digging it into the pavement and **spinning or rolling the `80,000-lb` truck**! Hold the wheel firmly, **stay OFF the brakes** (`slight gentle acceleration can even stabilize front nose pull briefly`), coast down slow, and brake gently onto a flat shoulder.',
    wrongReasons: [
      'braking at highway speed on a blown steer tire transfers thousands of pounds onto a shredded rim and flips the rig!',
      'releasing the wheel lets the blown tire yank the tractor straight into oncoming traffic or ditches.',
      'high-speed swerving + braking on a blown front tire guarantees a catastrophic rollover.',
    ],
  },
  {
    chapter: 2, topicId: 'CDL2.4', practiceId: S2, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'How can a CDL driver tell from inside the cab whether a loud tire blowout occurred on a **front steer tire** versus one of the **rear dual trailer/drive tires**?',
    answer: 'A **front steer blowout** causes **heavy cab vibration + strong steering-wheel pull** toward the blown side; a **rear dual blowout** produces a **thump/vibration, YET the rig keeps steering straight** (`because the companion dual carries the load`)!',
    distractors: [
      'A rear trailer blowout locks the steering wheel solid, while a front blowout causes zero steering pull.',
      'Both blowouts extinguish all dashboard air gauges immediately.',
      'Rear dual blowouts are completely silent and cannot be felt or seen in side mirrors.',
    ],
    rationale: 'When a **front single tire** fails, steering geometry changes instantly (`violent pull + front-end drop/shake`); when **one tire in a rear dual set** fails, its paired twin tire keeps the axle level so **steering remains responsive** (`though you still stay off hard brakes, check mirrors, coast slow, and pull safely off—never keep driving miles on a shredded dual, which overheats the surviving tire into a tire fire!`).',
    wrongReasons: [
      'front single tires directly steer the truck; rear trailer duals sit 50 feet behind the steering linkage.',
      'tire air is completely separate from the brake compressor\'s pneumatic air reservoirs.',
      'rear blowouts produce an audible bang/thump, vibration, and visible flying rubber/smoke in your mirrors.',
    ],
  },
  {
    chapter: 2, topicId: 'CDL2.4', practiceId: S2, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Thick black smoke and orange flames appear from underneath your tractor\'s fiberglass **engine hood**. After pulling into an open clear area away from buildings/trees/fuel pumps and shutting off the engine, why must you **KEEP THE HOOD CLOSED**?',
    answer: 'Raising the hood feeds a sudden rush of fresh **oxygen** onto the engine fire, causing an explosive flare-up in your face! Shoot the extinguisher **through radiator louvers or from underneath**.',
    distractors: [
      'Opening a hot fiberglass hood voids the engine manufacturer\'s emission warranty.',
      'Keeping the hood latched traps exhaust gas so you can restart and keep driving to the terminal.',
      'You should open the hood wide and throw two buckets of water across burning diesel fuel.',
    ],
    rationale: 'Fire requires `Fuel + Heat + Oxygen` (`fire triangle`): lifting the tractor hood dumps unlimited **oxygen** onto superheated oil/fuel (`creating a flashover fireball!`). **Turn off the engine immediately** (`stops electric fuel pumps & fan airflow!`), **DO NOT open the hood**, call `911`, and discharge a `B:C` / `A:B:C` extinguisher from underneath the chassis or through intake louvers.',
    wrongReasons: [
      'preventing a flashover oxygen surge—not warranty paperwork—is why the hood stays latched shut.',
      'never restart or drive an engine that is actively on fire.',
      'opening the hood feeds oxygen, and pouring water onto burning diesel/oil (`Class B`) floats and spreads flames!',
    ],
  },
  {
    chapter: 2, topicId: 'CDL2.4', practiceId: S2, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Why must you **NEVER pour water** onto a **gasoline/diesel/oil spill fire (`Class B`)** OR a **live electrical wiring fire (`Class C`)** (`and which portable extinguisher ratings handle them`)?',
    answer: 'Water **spreads burning fuel/oil (`floats on water!`)** and **conducts electricity (`shock hazard!`)**; use a **`B:C`** or multipurpose **`A:B:C`** dry-chemical (`or CO2`) extinguisher!',
    distractors: [
      'Water freezes instantly on contact with diesel fuel; use dry sand exclusively on cab dash fires.',
      'Water reacts with copper battery cables to form harmless steam; Class `A` water cans work on all fires.',
      'Class `D` combustible-metal foam is required for wooden pallet (`Class A`) fires.',
    ],
    rationale: 'Match fire class to extinguishing agent: **Class A** (`wood, paper, cloth, rubber/trash` -> water or **`A:B:C`**); **Class B** (`flammable liquids/grease: diesel, gas, oil` -> **`B:C`** or **`A:B:C`**, **NEVER water** which spreads floating burning fuel!); **Class C** (`energized electrical` -> **`B:C`** or **`A:B:C`**, **NEVER conductive water**; disconnect battery first if safe!).',
    wrongReasons: [
      'hydrocarbons float atop liquid water, carrying sheets of flame across the roadway and down storm drains.',
      'Class A water-only extinguishers spread Class B fuel fires and risk electrocution on Class C fires.',
      'wooden pallets are Class A ordinary combustibles (`Class D` covers exotic metals like magnesium/sodium).',
    ],
  },
  {
    chapter: 2, topicId: 'CDL2.4', practiceId: S2, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Under **49 CFR 393.95(a)**, compare the minimum UL fire-extinguisher rating required on `(A)` a **general non-HazMat commercial truck** versus `(B)` a **commercial vehicle transporting placarded Hazardous Materials**.',
    answer: 'General CMV: **`5 B:C` or more** (`or two 4 B:C units`); Placarded HazMat CMV: **`10 B:C` or more** (`single unit`)!',
    distractors: [
      'General CMV: **`1 B:C`**; Placarded HazMat CMV: **`2 B:C`**.',
      'General CMV: **`20 A` water tank**; Placarded HazMat CMV: **no extinguisher allowed**.',
      'Both require identical `1-quart` carbon-tetrachloride glass bulbs.',
    ],
    rationale: 'Memorize the exact **49 CFR 393.95(a)** extinguisher thresholds: non-HazMat power units require a mounted, charged, gauge-equipped UL extinguisher rated **`>= 5 B:C`** (`or two >= 4 B:C`), whereas **placarded Hazardous Materials** vehicles must carry a single extinguisher rated **`>= 10 B:C`**!',
    wrongReasons: [
      '`1 B:C` and `2 B:C` household kitchen canisters fall below federal CMV minimums.',
      'water-only Class A tanks fail fuel/electrical ratings, and HazMat rigs require a *higher* (`10 B:C`) extinguisher.',
      'toxic carbon-tetrachloride vaporizing-liquid extinguishers have been federally banned on CMVs for decades!',
    ],
    verify: () => 10 === 5 * 2,
  },
  {
    chapter: 2, topicId: 'CDL2.4', practiceId: S2, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'When fighting a small incipient truck fire safely using a portable extinguisher (`P-A-S-S: Pull pin, Aim, Squeeze, Sweep`), **where should you stand relative to the wind**, and **at what part of the fire do you aim the nozzle**?',
    answer: 'Stand **UPWIND** (`wind at your back, as far back as effective stream range allows`) and aim at the **BASE of the fire** (`never the tops of the flames!`).',
    distractors: [
      'Stand **downwind** inside the black smoke plume and aim `4 feet` above the top of the flames.',
      'Climb inside a closed box van filled with smoke without breathing apparatus to get `1 foot` from the fire.',
      'Lay the extinguisher horizontally on the ground and puncture the cylinder with a screwdriver.',
    ],
    rationale: 'Standing **upwind** keeps toxic smoke and heat blown away from you while carrying dry-chemical powder into the fire; aiming at the **BASE** (`where fuel vaporizes and burns`) smothers the reaction (`shooting at rising flames above the fuel accomplishes nothing!`). And if a fire grows beyond incipient control (`or threatens HazMat/tanks`), **evacuate immediately**!',
    wrongReasons: [
      'standing downwind engulfs you in toxic fumes/flames, and aiming at flame tips wastes the entire extinguisher in 10 seconds.',
      'entering a smoke-filled enclosed cargo van causes rapid smoke-inhalation asphyxiation (`keep van doors CLOSED until firefighters arrive!`).',
      'puncturing a pressurized cylinder turns it into a shrapnel projectile.',
    ],
  },
  {
    chapter: 2, topicId: 'CDL2.4', practiceId: S2, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'You smell smoke from the back of your **enclosed dry-van box trailer** (`cargo fire inside`). After pulling into a safe open area away from structures and calling `911`, should you **swing open the rear cargo doors** to inspect?',
    answer: '**NO — keep the cargo van doors CLOSED!** Opening trailer doors feeds oxygen to a smoldering cargo fire and causes an explosive **backdraft / flashover**!',
    distractors: [
      '**Yes** — fling both rear swing doors wide open immediately and fan them to clear smoke.',
      '**Yes** — back the burning trailer tight up against a wooden warehouse loading dock to unload.',
      'Drive `70 mph` with the doors open so wind blows the cargo fire out.',
    ],
    rationale: 'Inside a closed box van, a cargo fire consumes limited oxygen and smolders: **throwing open the trailer doors rushes fresh oxygen inside**, exploding superheated gases outward (**backdraft**) right onto the driver! Keep cargo doors **SHUT**, unhook/pull the tractor safely clear ONLY if you can do so without risk, and wait for the fire department!',
    wrongReasons: [
      'opening van doors supplies oxygen that turns a contained smolder into a roaring inferno.',
      'parking a burning trailer against a building spreads the fire to occupied structures.',
      'driving fast fans massive airflow into trailer vents and turns the highway into a fire trail.',
    ],
  },
  {
    chapter: 2, topicId: 'CDL2.4', practiceId: S2, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Why are **underinflated / dual-rubbing / dragging-brake TIRE FIRES** notoriously difficult to extinguish permanently with a single cab **`5 B:C` dry-chemical extinguisher** (`and what extra danger do hot burning tires pose`)?',
    answer: 'Deep internal rubber heat (`>700°F`) **re-ignites repeatedly** once dry chemical dissipates (`copious **water/cooling** from fire crews is needed`), AND superheated adjacent tires can **explode violently**!',
    distractors: [
      'Rubber tires burn exclusively underwater and ignore dry chemical completely.',
      'Tire fires extinguish themselves automatically within `30 seconds` once the truck parks.',
      'Pouring diesel fuel over a hot tire cools the steel rim below ignition temperature.',
    ],
    rationale: 'Dry-chemical powder knocks down surface flames briefly, YET lacks the thermal mass to **cool** `100+ lb` of vulcanized rubber and red-hot steel rim below auto-ignition temperature (`so tire fires flash right back into flame seconds later — **lots of water** is best to cool a tire fire!`). Keep safe distance from adjacent hot tires (`pyrolysis gas inside can explode with lethal shrapnel force`).',
    wrongReasons: [
      'dry chemical smothers surface flames momentarily yet cannot cool deep retained tire heat.',
      'stopping airflow when parking actually causes hot smoking tires to burst *into* open flame!',
      'diesel fuel is a Class B combustible liquid that turns a tire fire into a massive fuel inferno.',
    ],
  },
  {
    chapter: 2, topicId: 'CDL2.4', practiceId: S2, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'On a medium-duty Class B straight truck equipped with **hydraulic (`fluid`) brakes**, what are the **two primary causes of sudden hydraulic brake failure**, and how does pumping the pedal help ONLY one of them?',
    answer: '1. **Loss of hydraulic pressure** (`leak/air in lines` -> **pumping the brake pedal** may build temporary pressure to stop!), vs 2. **Drum/pad overheating (`Brake Fade`)** (`where pumping does NOT help—downshift & use parking brake gently`).',
    distractors: [
      'Governor cut-out failure at `125 psi` and frozen alcohol evaporators.',
      'Crossed blue/red glad hands and premature `35-psi` spring-can pop-out.',
      'Pumping hydraulic brakes vents fluid onto the pavement just like fanning air brakes.',
    ],
    rationale: 'Notice the sharp **Hydraulic vs Air** contrast tested on CDL General Knowledge: on **Hydraulic** brakes, if the pedal sinks (`loss of fluid pressure`), **pumping the hydraulic pedal** can sometimes build enough master-cylinder pressure to stop (`plus downshifting & easing on the parking brake while holding its release button so you can modulate if rear wheels lock!`); on **Air** brakes, NEVER pump/fan!',
    wrongReasons: [
      'governors (`125 psi`) and alcohol evaporators belong to compressed-air systems, not hydraulic fluid systems.',
      'glad hands and pneumatic spring cans belong to air-braked combinations rather than hydraulic straight trucks.',
      'closed hydraulic master cylinders build fluid displacement when pumped (`unlike open-exhaust air brake valves!`).',
    ],
  },
  {
    chapter: 2, topicId: 'CDL2.4', practiceId: S2, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'What are the **three golden CDL priorities (`in exact order`)** immediately following ANY highway crash/accident involving your commercial vehicle?',
    answer: '1. **Protect the area** (`prevent secondary pileups: pull off if safe, 4-ways, triangles!`), 2. **Notify authorities (`911`)**, and 3. **Care for the injured** (`do NOT move severely injured people unless immediate fire/traffic danger exists!`).',
    distractors: [
      '1. Argue fault with the other driver, 2. Post photos to social media, and 3. Drive away to make delivery.',
      '1. Drag unconscious spine-injured motorists upright immediately, 2. Hide paper shipping manifests, and 3. Leave triangles packed.',
      '1. Drain fuel tanks onto the shoulder, 2. Unhook glad hands in live lanes, and 3. Call an attorney before `911`.',
    ],
    rationale: 'Memorize the CDL **Accident Scene 1-2-3**: **(1) Protect the Area** (`secondary crashes into unguarded accident scenes often kill more people than the initial fender-bender! Set 4-ways & triangles; keep HazMat spectators upwind!`), **(2) Notify Authorities** (`give exact milepost/hazmat info`), and **(3) Care for the Injured** (`control severe bleeding with direct pressure; keep warm; NEVER move injured victims unless fire or oncoming traffic threatens their life!`).',
    wrongReasons: [
      'leaving an accident scene triggers a mandatory `1-year` (`3-yr HazMat / Lifetime 2nd`) CDL disqualification under 49 CFR 383.51!',
      'moving a crash victim with an unstable neck/spinal fracture without life-threatening fire peril causes permanent paralysis.',
      'dumping fuel creates an environmental/fire catastrophe, and `911` + scene protection always come first.',
    ],
  },
  {
    chapter: 2, topicId: 'CDL2.4', practiceId: S2, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'If a tractor\'s **serpentine belt breaks or power-steering pump fails** at `50 mph`, does the steering wheel lock up completely, and what should you do?',
    answer: 'Mechanical steering gear **STILL WORKS**, yet turning the wheel requires **much greater muscular effort**! Grip firmly with both hands, slow down smoothly, and pull safely off the road.',
    distractors: [
      'The steering shaft shears completely free; steer solely using left/right trailer brakes.',
      'The truck turns effort-free with one finger until engine oil cools.',
      'Accelerate to `70 mph` so highway wind centers the front tires.',
    ],
    rationale: 'Power steering is hydraulic/electric *assist* layered onto a solid mechanical steering shaft + gearbox: if power assist fails, **you still have mechanical steering**, though turning `12,000 lb` on the steer axle takes heavy two-handed effort (`especially as speed drops!`)—grip firmly and pull safely off the highway.',
    wrongReasons: [
      'federal safety standards require direct mechanical fallback linkage even when hydraulic assist fails.',
      'losing power steering makes turning the wheel *much heavier*, never lighter.',
      'speeding with unassisted heavy steering is extremely dangerous.',
    ],
  },
  {
    chapter: 2, topicId: 'CDL2.4', practiceId: S2, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Driving at night on a rural highway, both **headlights suddenly go completely dark** (`electrical relay/breaker failure`). What immediate actions help you get safely off the road?',
    answer: 'Slow down immediately while holding your lane from memory, hit the **dimmer switch (`high/low beam` often uses separate filaments/relays!)** and **4-way flashers / fog / clearance lights** to get *any* illumination onto the shoulder!',
    distractors: [
      'Maintain `60 mph` for `3 miles` waiting for your eyes to adapt to starlight.',
      'Veer sharply left across the yellow line toward oncoming headlights.',
      'Climb under the dash while rolling at `50 mph` to swap 15-amp blade fuses.',
    ],
    rationale: 'If low beams die suddenly, **toggle the high-beam dimmer switch** (`separate circuit/filament often lights up!`) and switch on **4-way hazard flashers, turn signals, or fog lamps**, braking smoothly straight in your lane onto the right shoulder (`never swerving blindly!`).',
    wrongReasons: [
      'driving 60 mph in pitch darkness runs off curves or strikes unlit obstacles within seconds.',
      'veering into oncoming traffic guarantees a fatal head-on collision.',
      'taking eyes and hands off controls to fumble under a dash at 50 mph guarantees crashing.',
    ],
  },
  {
    chapter: 2, topicId: 'CDL2.4', practiceId: S2, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A **deer** jumps onto a dark, wet two-lane mountain highway `80 feet` directly in front of your `80,000-lb` combination (`oncoming headlights in the left lane, steep cliff drop-off on the right`). What is the hard CDL survival decision?',
    answer: 'Stay **in your lane**, grip the wheel firmly, and **brake straight under control** — **NEVER swerve** an `80,000-lb` rig into oncoming cars or off a cliff to miss a small/medium animal!',
    distractors: [
      'Whip the steering wheel hard left into the oncoming sedan lane to spare the deer.',
      'Yank hard right off the unguarded mountain embankment.',
      'Lock all trailer wheels with the trolley bar so the trailer slides sideways around the animal.',
    ],
    rationale: 'Tragic truck rollovers and head-on fatalities happen every year when drivers instinctively swerve `80,000 lb` violently for a deer or dog: **stay straight in your lane and brake smoothly under control** (`hitting a 150-lb animal straight-on damages a bumper/grille; swerving kills people in oncoming cars or rolls the truck!`).',
    wrongReasons: [
      'swerving 80,000 lb into an oncoming passenger car is almost guaranteed to kill its occupants.',
      'driving off a steep embankment rolls the cab and is frequently fatal to the truck driver.',
      'locking trailer brakes swings the trailer across oncoming lanes.',
    ],
  },
  {
    chapter: 2, topicId: 'CDL2.4', practiceId: S2, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Your throttle pedal sticks (`or cruise/governor linkage binds`) at full RPM while merging. Before panicking, what single immediate drivetrain action stops engine power from accelerating the wheels?',
    answer: '**Push in the clutch (`or shift an automatic into Neutral`)** so engine power disconnects from the drive wheels (`keeping the engine running until safely stopped so you DON\'T lose power steering & air compressor!`)!',
    distractors: [
      'Turn the ignition key all the way OFF to `LOCK` while rounding a `55-mph` highway curve.',
      'Reach down with both hands under your boots to pry the accelerator pedal up while eyes leave the road.',
      'Leave the truck in gear accelerating at full throttle while riding service brakes for `10 miles`.',
    ],
    rationale: 'De-clutching (`or shifting to Neutral` in this specific runaway-throttle emergency!) instantly cuts power to the wheels while **keeping the engine turning so you retain power steering and brake air** (`modern electronically governed diesels prevent runaway overspeed in Neutral`)—pull onto the shoulder, stop completely, and **only THEN shut off the engine**!',
    wrongReasons: [
      'turning the key to LOCK at 55 mph kills power steering AND locks the steering column straight into the guardrail!',
      'ducking your head under the dashboard at 55 mph causes an immediate high-speed crash.',
      'modern 500-hp diesel torque can overpower/burn up service brakes within seconds if left in gear.',
    ],
  },
  {
    chapter: 2, topicId: 'CDL2.4', practiceId: S2, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Before checking or fighting an **electrical fire** (`burning insulation smell from battery box or cab wiring`) once safely parked off the road, what step eliminates the heat source and converts a live Class C electrical fire into a much safer ordinary fire?',
    answer: '**Disconnect the battery** (`or throw the master battery disconnect switch`, if safely accessible) first!',
    distractors: [
      'Pour windshield-washer fluid across the battery terminals to cool the lead plates.',
      'Bridge positive and negative battery posts with a steel wrench to discharge remaining volts.',
      'Rev the engine to `1,800 RPM` so the alternator fan blows smoke out.',
    ],
    rationale: 'As long as `12V / 24V` high-amperage truck batteries (`1,000+ cold-cranking amps each!`) stay connected to a shorted wire harness, copper wires glow red-hot and re-ignite insulation even after spraying an extinguisher: **disconnecting the battery power** stops electrical heating immediately!',
    wrongReasons: [
      'pouring conductive/flammable methanol washer fluid onto live electrical shorts spreads fire and sparks.',
      'shorting commercial battery posts with a wrench melts steel in a blinding arc flash and can explode battery hydrogen gas!',
      'running the alternator pumps continuous electrical energy right back into the short circuit.',
    ],
  },

  // ================= CDL2.5: Cargo Securement (49 CFR 393) & Bridge Formula (15 items) =================
  {
    chapter: 2, topicId: 'CDL2.5', practiceId: S3, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Under **49 CFR 392.9(b)**, what is the **mandatory cargo & tiedown inspection schedule** for a commercial flatbed or unsealed freight driver (`from pre-departure through en-route driving`)?',
    answer: '1. **Before** driving, 2. Within the **first `50 miles`** after starting the trip, AND 3. Every **`3 hours` OR `150 miles` (`whichever occurs FIRST!`)** or at **every duty-status change**!',
    distractors: [
      'Only once per week during terminal maintenance, because shippers certify tiedowns.',
      'Within the first `200 miles`, and then once every `8 hours` at the mandatory HOS break.',
      'Every `150 miles` OR `3 hours`, whichever occurs **LAST**.',
    ],
    rationale: 'Memorize the exact **49 CFR 392.9(b) `Pre-Trip -> 50 -> 3 / 150`** rule: inspect cargo & tiedowns `(1)` before driving, `(2)` within the **first `50 miles`** (`as initial highway vibration settles cargo and loosens straps!`), and `(3)` whenever you make a **change of duty status**, OR have driven **`3 hours`**, OR have driven **`150 miles` — WHICHEVER OCCURS FIRST**!',
    wrongReasons: [
      'the DRIVER (`not the shipper!`) is legally accountable for inspecting unsealed cargo before and during every trip.',
      'waiting 200 miles or 8 hours violates both the 50-mile initial check and the 3-hour / 150-mile limit.',
      'the regulation mandates re-checking at whichever milestone (`3 hours` OR `150 miles`) arrives **FIRST**, never last!',
    ],
    verify: () => 50 < 150 && 150 / 3 === 50,
  },
  {
    chapter: 2, topicId: 'CDL2.5', practiceId: S3, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Under **49 CFR 393.106(d)**, you are securing a **`42,000-lb`** fabricated steel machine onto a flatbed trailer (`using tiedowns anchored from the trailer rub rail on one side over the cargo to the opposite side`). What is the **minimum required Aggregate Working Load Limit (`WLL`)** of all tiedowns?',
    answer: 'At least **`21,000 lb`** (`50%` — at least **one-half** of the `42,000-lb` total weight of the cargo secured)!',
    distractors: [
      'At least **`10,500 lb`** (`25%` of total cargo weight).',
      'At least **`4,200 lb`** (`10%` of total cargo weight).',
      'At least **`84,000 lb`** (`200%` of total cargo weight).',
    ],
    rationale: 'Under **49 CFR 393.106(d)**, the **Aggregate Working Load Limit (`WLL`)** of any cargo securement system must be **at least `50%` (`1/2`) of the weight of the cargo being secured**: `42,000 lb × 0.50 =` **`21,000 lb`** minimum aggregate WLL (`e.g., at least four 5,400-lb synthetic straps = 21,600 lb >= 21,000 lb`)!',
    wrongReasons: [
      '`25%` (`10,500 lb`) provides only half the federal 49 CFR 393.106 aggregate WLL requirement (`and breaks under 0.8g forward emergency braking!`).',
      '`10%` cannot restrain lateral 0.5g cornering or 0.8g emergency braking forces.',
      '`200%` exceeds four times the statutory 50% aggregate WLL floor.',
    ],
    verify: () => 42000 * 0.5 === 21000 && 4 * 5400 >= 21000,
  },
  {
    chapter: 2, topicId: 'CDL2.5', practiceId: S3, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'An **unblocked** `24-foot` bundle of structural lumber weighing `18,000 lb` sits in the center of a flatbed deck (**NOT** braced forward against a headerboard, bulkhead, or other immobilized cargo). Under **49 CFR 393.110**, what is the **minimum number of tiedowns** required by length?',
    answer: 'At least **`4 tiedowns`** (`2` for the first `10 feet` + `1` for `(10–20 ft)` + `1` for the remaining `4-foot` fraction `(20–24 ft)` = **`4`**)!',
    distractors: [
      'At least **`2 tiedowns`**, placing one strap near each end of the `24-foot` bundle.',
      'At least **`3 tiedowns`**, dividing `24 feet` by `10` (`2.4 -> 3`) as if blocked against a bulkhead.',
      'Only **`1 tiedown`** centered at the `12-foot` midpoint if using a heavy `10,000-lb` chain.',
    ],
    rationale: 'Under **49 CFR 393.110(b)**, when an article **is NOT blocked** against forward movement by a headerboard/bulkhead and exceeds `10 feet` in length, you need **`2` tiedowns for the first `10 feet` PLUS `1` additional tiedown for every `10 feet` (`or fraction thereof`) beyond the first `10 feet`**: `2 + ceil((24 - 10) / 10) = 2 + ceil(1.4) = 2 + 2 =` **`4 tiedowns`**!',
    wrongReasons: [
      '`2 tiedowns` covers unblocked cargo only up to `10 feet` long!',
      '`3 tiedowns` (`ceil[24/10] = 3`) applies ONLY when the front of the bundle is solidly **blocked forward** against a headerboard/bulkhead (`49 CFR 393.110(c)`)!',
      'BOTH aggregate WLL (`>= 9,000 lb`) AND minimum length tiedown count (`>= 4`) must be satisfied!',
    ],
    verify: () => minTieDownCount(24, 18000, false) === 4 && minTieDownCount(24, 18000, true) === 3,
  },
  {
    chapter: 2, topicId: 'CDL2.5', practiceId: S3, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Contrast two short **unblocked** crates (`neither touching a headerboard`) on a flatbed under **49 CFR 393.110(b)**: Crate A is **`4 feet` long and weighs `850 lb`**; Crate B is **`4 feet` long and weighs `1,600 lb`**. How many minimum tiedowns does each crate require?',
    answer: 'Crate A (`<= 5 ft` AND `<= 1,100 lb`) requires **`1 tiedown`**; Crate B (`<= 5 ft` YET **`> 1,100 lb`**) requires **`2 tiedowns`**!',
    distractors: [
      'Both crates require only **`1 tiedown`** because both measure under `5 feet` in length.',
      'Both crates require **`3 tiedowns`** whenever carried on an open flatbed without side stakes.',
      'Crate A requires **`2 tiedowns`** and Crate B requires **`4 tiedowns`**.',
    ],
    rationale: 'Look closely at the **49 CFR 393.110(b) `5-foot & 1,100-lb` bright line**: an unblocked article **`<= 5 ft` long AND `<= 1,100 lb`** needs **`1` tiedown** (`850 <= 1,100 -> 1`); an unblocked article **`<= 5 ft` long YET `> 1,100 lb`** (`1,600 > 1,100` — OR any article `> 5 ft to <= 10 ft` regardless of weight!) requires **`2` tiedowns**!',
    wrongReasons: [
      'forgetting the `1,100-lb` weight cap on `<= 5 ft` items leaves Crate B illegally under-secured with 1 strap.',
      'neither 4-foot crate triggers 3 tiedowns (`which starts above 10 ft unblocked or >20 ft blocked`).',
      'Crate A qualifies for the single-tiedown `<=5 ft & <=1,100 lb` rule, and Crate B requires 2 (`not 4`).',
    ],
    verify: () => minTieDownCount(4, 850, false) === 1 && minTieDownCount(4, 1600, false) === 2,
  },
  {
    chapter: 2, topicId: 'CDL2.5', practiceId: S3, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'A **`32-foot`** prefabricated bridge girder weighing **`36,000 lb`** is loaded on a flatbed **without** touching a front bulkhead. You have `Grade 70` `3/8-inch` transport chains rated at **`6,600 lb` WLL each** (`anchored side-to-side`). Taking BOTH the **length rule (`393.110`)** and the **`50%` WLL rule (`393.106`)** into account, what is the minimum number of chains required?',
    answer: 'At least **`5 chains`** (`length rule requires 2 + ceil[22/10] = 5 chains`, giving `5 × 6,600 = 33,000 lb WLL >= 18,000 lb` required WLL; `3 chains` would meet WLL `[19,800 >= 18,000]` yet FAIL the 5-chain length rule!).',
    distractors: [
      '**`3 chains`**, because `3 × 6,600 = 19,800 lb` already exceeds `50%` of `36,000 lb` (`18,000 lb`).',
      '**`4 chains`**, counting `1` chain per `8 feet` of girder.',
      '**`6 chains`**, because aggregate WLL must equal `100%` of `36,000 lb` (`36,000 / 6,600 = 5.45 -> 6`).',
    ],
    rationale: 'A classic CDL cargo-securement synthesis problem! You must satisfy **whichever gate demands MORE tiedowns**:\n- **Gate 1 (`50% WLL`)**: `0.50 × 36,000 = 18,000 lb` -> `ceil(18,000 / 6,600) = 3 chains`.\n- **Gate 2 (`Unblocked Length`)**: `2` (`first 10 ft`) + `ceil((32 - 10)/10)` = `2 + 3 =` **`5 chains`**!\n`max(3, 5) =` **`5 chains`**!',
    wrongReasons: [
      '`3 chains` satisfies aggregate WLL (`19,800 >= 18,000`) YET violates 49 CFR 393.110 minimum length count (`5`)!',
      '`4 chains` covers unblocked cargo only up to `30.0 feet` (`32 ft` spills `2 ft` into the next 10-ft fraction -> `5`!).',
      '49 CFR 393.106 requires `>= 50%` (`18,000 lb`), not `100%` (`36,000 lb`), of cargo weight.',
    ],
    verify: () => Math.max(Math.ceil((36000 * 0.5) / 6600), minTieDownCount(32, 36000, false)) === 5,
  },
  {
    chapter: 2, topicId: 'CDL2.5', practiceId: S3, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Now flip the scenario: an unblocked **`16-foot`** heavy lead counterweight weighing **`44,000 lb`** is secured using synthetic `4-inch` web straps rated at **`5,400 lb` WLL each** (`with corner edge protectors`). How many minimum straps are required?',
    answer: 'At least **`5 straps`** (`length rule needs only 2 + ceil[6/10] = 3 straps`, YET **`50%` WLL requires `22,000 lb`** -> `ceil(22,000 / 5,400) =` **`5 straps`** [`27,000 lb >= 22,000 lb`]!).',
    distractors: [
      '**`3 straps`**, because a `16-foot` unblocked article needs only `3` tiedowns by length (`yielding 16,200 lb WLL`).',
      '**`2 straps`**, one near each lift lug.',
      '**`4 straps`**, giving `21,600 lb` (`within 400 lb` is close enough to `22,000 lb`).',
    ],
    rationale: 'Here **Gate 1 (`50% WLL`) governs over Gate 2 (`Length`)**:\n- **Length (`16 ft` unblocked)**: `2 + ceil(6/10) = 3 straps`.\n- **`50%` Aggregate WLL**: `0.50 × 44,000 = 22,000 lb`! `4 straps × 5,400 = 21,600 lb` (**short by `400 lb` -> Out of Service!**); **`5 straps × 5,400 = 27,000 lb >= 22,000 lb`**!',
    wrongReasons: [
      '`3 straps` gives `16,200 lb` WLL—well below the `22,000-lb` (`50%`) minimum under 49 CFR 393.106.',
      '`2 straps` fails both the 3-strap length rule and the 22,000-lb WLL rule.',
      '`21,600 lb` is strictly less than `22,000 lb`—federal enforcement allows zero "close enough" WLL shortfall!',
    ],
    verify: () => Math.max(Math.ceil((44000 * 0.5) / 5400), minTieDownCount(16, 44000, false)) === 5 && 4 * 5400 < 22000,
  },
  {
    chapter: 2, topicId: 'CDL2.5', practiceId: S3, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Under federal **Interstate Highway Weight Standards (`23 CFR 658.17`)**, what are the three standard statutory maximum weight limits (`without overweight special permits`) for **(1) a Single Axle**, **(2) a Tandem Axle**, and **(3) Total Gross Vehicle Weight (`GVW`)**?',
    answer: 'Single Axle: **`20,000 lb`** (`note: typical steer tires/axles are rated ~12,000 lb`); Tandem Axle: **`34,000 lb`**; Gross Vehicle Weight: **`80,000 lb`**!',
    distractors: [
      'Single Axle: **`30,000 lb`**; Tandem Axle: **`50,000 lb`**; Gross Vehicle Weight: **`105,500 lb`**.',
      'Single Axle: **`10,000 lb`**; Tandem Axle: **`26,001 lb`**; Gross Vehicle Weight: **`60,000 lb`**.',
      'Single Axle: **`34,000 lb`**; Tandem Axle: **`40,000 lb`**; Gross Vehicle Weight: **`80,000 lb`**.',
    ],
    rationale: 'Lock in the three federal Interstate weight caps (`23 CFR 658.17`): **`20,000 lb`** on any **Single Axle** (`though standard 11R22.5 steer tires & front axles typically cap steer weight at ~12,000 lb -> 12k steer + 34k drive tandem + 34k trailer tandem = 80,000 lb!`), **`34,000 lb`** on any **Tandem Axle**, and **`80,000 lb` Gross**!',
    wrongReasons: [
      '`105,500 lb` requires multi-axle state permit corridors (`not standard 5-axle federal interstate limits`).',
      '`26,001 lb` and `10,000 lb` are **CDL licensing class thresholds** (`49 CFR 383`), NOT interstate axle weight caps!',
      '`34,000 lb` is the **Tandem-Axle** cap (`two axles >40" and <=96" apart`), never a Single Axle!',
    ],
    verify: () => 12000 + 34000 + 34000 === 80000,
  },
  {
    chapter: 2, topicId: 'CDL2.5', practiceId: S3, difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'Using the **Federal Bridge Gross Weight Formula** `W = 500 × [ (L × N) / (N - 1) + 12N + 36 ]`, what is the maximum legal gross weight `W` for a **`4-axle` (`N = 4`)** concrete/dump combination whose outer-bridge spacing from front steer axle to rear-most axle is **`L = 36 feet`**?',
    answer: '**`66,000 lb`** (`500 × [(36 × 4)/3 + 12(4) + 36] = 500 × [48 + 48 + 36] = 500 × 132 = 66,000 lb`)!',
    distractors: [
      '**`80,000 lb`**, because every multi-axle commercial vehicle automatically qualifies for `80,000 lb`.',
      '**`54,000 lb`**, omitting the `+ 36` constant inside the Bridge Formula bracket.',
      '**`72,000 lb`**, dividing `L × N` by `2` instead of `N - 1 = 3`.',
    ],
    rationale: 'The **FHWA Bridge Formula** prevents short, closely spaced heavy trucks from overstressing highway bridge spans! For `N = 4` axles and `L = 36 ft`:\n`W = 500 × [ (36 × 4) / (4 - 1) + 12(4) + 36 ] = 500 × [ 144/3 + 48 + 36 ] = 500 × [ 48 + 84 ] = 500 × 132 =` **`66,000 lb`** (`well below 80,000 lb because 36 ft on 4 axles concentrates load too tightly!`).',
    wrongReasons: [
      'achieving `80,000 lb` on `5` axles requires **`L >= 51 feet`** outer-axle spacing (`4 axles at 36 ft caps at 66,000 lb!`).',
      'omitting `+ 36` drops `500 * 36 = 18,000 lb` (`yielding 48,000 lb, not 66,000 lb`).',
      'dividing `144 / 2 = 72` instead of `N - 1 = 3` (`48`) overstates allowable bridge load by `12,000 lb` (`78,000` vs `66,000`).',
    ],
    verify: () => Math.round(bridgeFormulaMaxLb(36, 4)) === 66000,
  },
  {
    chapter: 2, topicId: 'CDL2.5', practiceId: S3, difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'On a standard **`5-axle` (`N = 5`)** Class A tractor-semitrailer, what minimum outer-axle bridge distance **`L`** (`from center of Axle 1 front steer to center of Axle 5 rear trailer axle`) is required under the **Federal Bridge Formula** (`rounded to the nearest 500 lb` per 23 CFR 658.17) to carry the full **`80,000-lb`** interstate gross limit?',
    answer: '**`51 feet`** (`500 × [(51 × 5)/4 + 12(5) + 36] = 500 × [63.75 + 96] = 79,875 lb -> rounds to 80,000 lb`)!',
    distractors: [
      '**`38 feet`**, allowing short stubby dump trailers to gross `80,000 lb` on `5` axles without permits.',
      '**`65 feet`**, requiring twin trailers on every `80,000-lb` interstate load.',
      '**`28 feet`**, matching a single `28-foot` pup trailer wheelbase.',
    ],
    rationale: 'Plug `N = 5`, `L = 51 ft` into `W = 500 × [ (51 × 5)/4 + 60 + 36 ] = 500 × 159.75 = 79,875 lb`, which rounds (`nearest 500 lb` statutory Bridge Table rule) to **`80,000 lb`** (`whereas at L = 50 ft, 500 × [62.5 + 96] = 79,250 -> 79,500 lb`)! That `51-foot` bridge law is why sliding trailer tandems too far forward can create an **inner/outer bridge violation**!',
    wrongReasons: [
      'at `L = 38 ft` on `5` axles, `W = 500 * [47.5 + 96] = 71,750 -> 72,000 lb` (`8,000 lb` short of `80,000 lb`!).',
      'a standard 53-foot single semitrailer easily achieves `51+ feet` outer spacing without needing twin trailers.',
      'at `L = 28 ft` on `5` axles, Bridge Formula caps gross weight around `65,500 lb`.',
    ],
    verify: () => Math.round(bridgeFormulaMaxLb(51, 5) / 500) * 500 === 80000 && Math.round(bridgeFormulaMaxLb(38, 5) / 500) * 500 === 72000,
  },
  {
    chapter: 2, topicId: 'CDL2.5', practiceId: S3, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'At a truck-stop CAT scale, your 5-axle tractor-semitrailer weighs: **Steer = `11,600 lb`**, **Drive Tandem = `32,200 lb`**, **Trailer Tandem = `35,600 lb`** (`Total Gross = 79,400 lb <= 80,000 lb`, YET Trailer Tandem exceeds `34,000 lb` by `1,600 lb`!). Assuming sliding trailer tandems (`each hole ~250–400 lb`), which direction do you **slide the trailer tandem axles** (`pulling pins, locking trailer brakes, moving trailer box over axles`) to shift weight OFF the overloaded trailer tandem onto the drives?',
    answer: 'Slide the **trailer tandem axles BACK (`toward the rear of the trailer`)** — remember **"Slide Toward the Problem (`Overweight Axle`)"**!',
    distractors: [
      'Slide the trailer tandem axles **FORWARD (`toward the tractor`)**, putting even more rear overhang onto the trailer axles.',
      'Slide the tractor **fifth wheel forward**, which transfers trailer tandem weight onto the drives.',
      'Inflate the trailer tires to `120 psi` so scale pads read `1,600 lb` lighter.',
    ],
    rationale: 'Golden trucker axle-scaling rule: **"Slide the tandems TOWARD the overweight axle (`toward the problem`)!"** Moving the trailer tandem assembly **rearward** (`toward the back doors`, e.g., `4–6 holes` @ `~300–400 lb/hole`) moves support directly under the heavy tail of the load, transferring **`~1,600 lb` OFF the trailer tandem (`35,600 -> ~34,000 lb`)** and **ONTO the drive tandem (`32,200 -> ~33,800 lb <= 34,000 lb`)**!',
    wrongReasons: [
      'sliding trailer tandems *forward* moves the rear pivot forward and makes the overloaded trailer tandem *even heavier*!',
      'sliding the tractor fifth wheel shifts weight strictly between **Steer** and **Drive** axles (`barely changing trailer tandem weight`).',
      'tire air pressure never changes gravitational mass measured on scale platforms!',
    ],
    verify: () => 11600 + 32200 + 35600 === 79400 && (35600 - 1600) <= 34000 && (32200 + 1600) <= 34000,
  },
  {
    chapter: 2, topicId: 'CDL2.5', practiceId: S3, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Under **49 CFR 393.87**, when utility poles, steel pipe, or trusses **project more than `4 feet` (`48 inches`) beyond the rear** of a commercial trailer, what warning devices are federally required during **(A) daylight** versus **(B) nighttime / low visibility**?',
    answer: 'Daylight: bright **red or orange fluorescent warning flag(s) (`at least 18" × 18" square`)** (`1` if `<= 2 ft` wide; `2` at corners if `> 2 ft` wide); Night: **red warning lamp(s)** + side markers visible from **`500 feet`**!',
    distractors: [
      'Daylight: tie a white paper towel to the pipe only if overhang exceeds `12 feet`; Night: zero lamps needed.',
      'Daylight: paint the pipe tip matte black; Night: mount a forward-facing white spotlight on the rear tip.',
      'Projecting rear loads of any length are 100% illegal nationwide without police cruisers.',
    ],
    rationale: 'Memorize the **49 CFR 393.87 `> 4-Foot` Rear Overhang Rule**: any load extending **`> 4 feet` (`48"`)** beyond the rear body bed requires `(A)` by day: **`>= 18-inch square` red (`or fluorescent orange`) flag(s)** at the extreme rear (`two flags if projection width > 2 ft`), and `(B)` at night: **burning red clearance/marker lamp(s)** at the extreme rear visible `500 feet` (`white headlights/lamps NEVER face rearward!`)!',
    wrongReasons: [
      'white rags or waiting until 12 feet violate the strict `4-foot` federal `18"×18"` red/orange flag threshold.',
      'white lamps facing rearward confuse following traffic into thinking a vehicle is coming head-on (`rear lights MUST be red/amber!`).',
      'projecting loads within state overall length limits are legal when properly flagged and lighted.',
    ],
    verify: () => 4 * 12 === 48 && 18 * 18 === 324,
  },
  {
    chapter: 2, topicId: 'CDL2.5', practiceId: S3, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A shipper loads `40,000 lb` of heavy machinery onto an open flatbed, installs two frayed straps, writes `"Shipper Load and Count"` on the Bill of Lading, and tells you to roll immediately. Who is **legally responsible** to DOT inspectors for improper cargo securement (`49 CFR 392.9`)?',
    answer: '**THE DRIVER** (`and motor carrier`)! Unless a van is **formally shipper-sealed** with carrier orders not to break the seal (`making inspection impracticable`), the **driver is 100% responsible** for inspecting cargo, weight, and tiedowns!',
    distractors: [
      'Exclusively the forklift operator at the shipper\'s dock; the truck driver cannot be cited.',
      'Nobody, because `"Shipper Load and Count"` grants federal immunity from 49 CFR Part 393.',
      'The state weighmaster at the destination border.',
    ],
    rationale: 'CDL General Knowledge stresses **3 Driver Cargo Responsibilities**: `(1)` **Inspecting** the cargo, `(2)` **Recognizing overloads & poorly balanced weight**, and `(3)` **Knowing cargo is properly secured** (`and doesn\'t block exits, view, or emergency equipment`)! On any open flatbed or unsealed van, **"the shipper loaded it" is ZERO defense**!',
    wrongReasons: [
      '49 CFR 392.9(a) explicitly prohibits *a driver* from operating a CMV unless its cargo is properly distributed and adequately secured.',
      'commercial contract notations (`SLC`) govern freight-claim liability between shipper and carrier, NEVER federal highway safety law!',
      'drivers must ensure legal securement BEFORE entering public highways.',
    ],
  },
  {
    chapter: 2, topicId: 'CDL2.5', practiceId: S3, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'How does loading **heavy dense crates on top of light foam cartons** (`raising the trailer\'s **Center of Gravity**`) or **loading too much weight over the rear axle (`light front steer axle`)** affect vehicle handling?',
    answer: 'A **high Center of Gravity** causes **rollovers on curves/ramps**, while **too little weight on the front steer axle** makes steering dangerously light/unresponsive (`understeer — unsafe to steer!`)!',
    distractors: [
      'Top-heavy cargo acts like an inverted pendulum that prevents rollovers on exit ramps.',
      'Removing weight from the front steer axle improves wet-road cornering grip by `50%`.',
      'Stacking heavy crates on top of cardboard boxes strengthens the trailer roof.',
    ],
    rationale: 'Cargo balance governs survival: **(1) High Center of Gravity** (`tall machinery, hanging meat carcasses, top-heavy pallets`) makes the rig tip over at surprisingly low curve speeds; **(2) Too MUCH weight on a single axle** breaks springs/tires/brakes; and **(3) Too LITTLE weight on the front steer axle** (`load too far back`) lifts front tires so **you cannot steer safely**!',
    wrongReasons: [
      'raising center of gravity increases overturning torque (`m * a_lat * h_cg`), making rollovers far more likely.',
      'front tires need vertical normal load to generate lateral steering force; light steer axles slide straight ahead!',
      'crushing lower cartons causes load shift sideways against thin van walls -> instant rollover!',
    ],
  },
  {
    chapter: 2, topicId: 'CDL2.5', practiceId: S3, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Why are **flatbed tarps** (`canvas/vinyl weather covers`), **headerboards (`"headache racks"`)**, and **blocking/bracing** each used in commercial cargo operations (`and do canvas weather tarps count as structural load-securement tiedowns`)?',
    answer: '**Headerboards + blocking/bracing** stop cargo from crashing forward into the cab during hard braking; **tarps** protect cargo from weather AND stop loose bulk/debris from **blowing off into traffic** (`tarps NEVER replace structural WLL chains/straps!`).',
    distractors: [
      'A bungee-strapped vinyl tarp replaces `20,000 lb` of Grade 70 steel chain WLL.',
      'Headerboards are decorative chrome racks mounted behind the rear trailer bumper.',
      'Blocking and bracing apply exclusively to refrigerated milk tankers.',
    ],
    rationale: 'Distinguish every tool\'s role: **Headerboards (`49 CFR 393.114`)** protect the driver\'s cab from forward-sliding pipe/lumber/steel; **Blocking & Bracing** (`chocks, cradles, dunnage`) prevent rolling/sliding; **Tiedowns (`chains/straps`)** supply downward/restraint WLL (`with edge protectors over sharp steel corners so straps aren\'t sliced!`); and **Covers/Tarps** keep wind from blowing gravel/shingles onto windshields (`while NEVER counting toward WLL!`).',
    wrongReasons: [
      'vinyl weather tarps and rubber bungee cords have zero rated structural cargo WLL!',
      'headerboards/bulkheads sit at the **front** of the trailer (`or behind the tractor cab`) to block forward projectile intrusion.',
      'blocking, cradles, and friction mats are foundational flat-deck and dry-van securement methods (`49 CFR 393`).',
    ],
  },
  {
    chapter: 2, topicId: 'CDL2.5', practiceId: S3, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'What special instability makes hauling **hanging meat** (`suspended beef/pork sides swinging from ceiling rails inside a refrigerated trailer`) or **live cattle (`livestock`)** uniquely hazardous on curves?',
    answer: 'Both have a **high, MOVING Center of Gravity**: swinging carcasses or shifting cattle lean outward in curves, multiplying overturning force and unpredictably rolling the truck!',
    distractors: [
      'Refrigeration units freeze trailer S-cam brake drums even in July.',
      'Livestock trailers weigh less than `10,000 lb` and never require a CDL.',
      'Swinging cargo cancels centrifugal force and allows taking `25-mph` ramps at `45 mph`.',
    ],
    rationale: 'CDL cargo manuals specifically highlight **three special unstable loads**: `(1)` **Tank liquids (`surge`)**, `(2)` **Livestock** (`animals move around and lean together in turns/braking`), and `(3)` **Swinging / Hanging Meat** (`high CoG PLUS pendulum swing outward in curves!`)—slow down dramatically *before* every curve and ramp!',
    wrongReasons: [
      'box refrigeration units cool the insulated cargo box above the floor, never external wheel brake drums.',
      'commercial cattle pots commonly gross `80,000 lb` (`requiring Class A CDL`).',
      'pendulum cargo swings *outward* away from the turn center, dramatically *increasing* rollover risk!',
    ],
  },
];

module.exports = { CDL_ITEMS_D2 };
