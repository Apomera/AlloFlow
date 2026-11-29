#!/usr/bin/env node
'use strict';

// 80 original, text-accessible AP 3-D Art and Design items for Units 3 & 4
// (Unit 3: 40 items across Topics 3.1-3.5, 8/topic; Unit 4: 40 items across Topics 4.1-4.5, 8/topic).

const ART_3D_ITEMS_U3_U4 = [
  // ===================== UNIT 3: 3-D MATERIALS & FABRICATION (40 ITEMS) =====================
  // Topic 3.1 (8 items)
  {
    unit: 3, topicId: '3.1', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A stoneware clay body shrinks 12% linearly from wet forming to Cone 6 firing. If a sculptor coils a cylindrical tower 25.0 cm tall while wet, what will its approximate fired height be?',
    answer: '22.0 cm tall',
    distractors: [
      '23.8 cm tall',
      '20.0 cm tall',
      '28.0 cm tall',
    ],
    rationale: 'A 12% linear shrinkage reduces fired height to 25.0 × (1 − 0.12) = 25.0 × 0.88 = 22.0 cm—essential whenever ceramic modules must align with wood or metal supports.',
    wrongReasons: [
      '23.8 cm subtracts only 1.2 cm instead of 12% of 25.0 cm (which equals 3.0 cm of shrinkage).',
      '20.0 cm applies a steep 20% shrinkage rate rather than the stated 12% stoneware shrinkage.',
      '28.0 cm mistakenly adds 12% expansion instead of subtracting 12% drying and firing shrinkage.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'skill-2', difficulty: 'challenge', cognitiveProcess: 'apply',
    prompt: 'A ceramicist wants a fired porcelain cylinder to stand exactly 18.0 cm tall after 10% total linear shrinkage. How tall must the potter throw the wet cylinder on the wheel?',
    answer: '20.0 cm tall wet',
    distractors: [
      '19.8 cm tall wet',
      '16.2 cm tall wet',
      '22.5 cm tall wet',
    ],
    rationale: 'Solve inversely using Wet = Fired / (1 − r): 18.0 / (1 − 0.10) = 18.0 / 0.90 = 20.0 cm. Adding 10% to 18 yields only 19.8 cm, which would fire short at 17.82 cm.',
    wrongReasons: [
      '19.8 cm adds 10% of the fired height rather than dividing by 0.90, firing slightly undersized at 17.82 cm.',
      '16.2 cm shrinks 18.0 cm further by 10% instead of calculating the taller wet dimension needed.',
      '22.5 cm solves for 20% shrinkage (18 / 0.80) rather than the stated 10% porcelain rate.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'skill-2', difficulty: 'challenge', cognitiveProcess: 'apply',
    prompt: 'When a hollow stoneware vessel undergoes 12% linear shrinkage in height, width, and depth during drying and firing, approximately what percentage of its wet enclosed interior volume remains?',
    answer: 'About 68.1% of its wet volume',
    distractors: [
      'Exactly 88.0% of its wet volume',
      'Exactly 64.0% of its wet volume',
      'About 77.4% of its wet volume',
    ],
    rationale: 'Three-dimensional volume scales with the cube of linear retention: (1 − 0.12)³ = 0.88³ ≈ 0.6815, or 68.1% of wet interior volume—a huge reduction potters factor into vessel capacity.',
    wrongReasons: [
      '88.0% reflects linear height retention along one axis rather than three-dimensional cubic volume.',
      '64.0% subtracts 3 × 12% = 36% linearly instead of cubing the 0.88 linear retention factor.',
      '77.4% squares 0.88 (0.88² ≈ 0.774), reflecting surface-area reduction rather than enclosed volume.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'In the Orton pyrometric kiln-cone scale, Cone 06 bisque fires near 999°C while Cone 6 mid-fire stoneware fires near 1,222°C. How much hotter is Cone 6 than Cone 06?',
    answer: '223°C hotter',
    distractors: [
      '223°C cooler because leading zeros mark higher temperatures',
      '122°C hotter because Cone 06 sits halfway to Cone 10',
      '0°C difference because Cone 06 and Cone 6 are identical',
    ],
    rationale: 'On the Orton cone scale, leading-zero cones work like negative numbers below zero: Cone 06 (~999°C) is 1,222 − 999 = 223°C cooler than mid-fire Cone 6 (~1,222°C).',
    wrongReasons: [
      'Leading-zero Orton cones always denote lower temperatures than whole-number cones, never hotter firings.',
      'Subtracting 999°C from 1,222°C yields 223°C rather than 122°C, and Cone 10 reaches roughly 1,305°C.',
      'Confusing Cone 06 with Cone 6 melts low-fire clay bodies completely into puddles on kiln shelves.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An electric ceramic kiln starts at 20°C and climbs steadily at an average ramp rate of 140°C per hour up to a bisque target of 1,000°C. How many hours does this ramp take?',
    answer: '7.0 hours',
    distractors: [
      '5.5 hours',
      '8.5 hours',
      '10.0 hours',
    ],
    rationale: 'Total temperature rise is 1,000°C − 20°C = 980°C. Dividing 980°C by 140°C per hour equals exactly 7.0 hours of controlled firing ramp.',
    wrongReasons: [
      '5.5 hours at 140°C/hr raises the kiln only 770°C to 790°C, falling far short of Cone 06 bisque.',
      '8.5 hours at 140°C/hr would reach 1,210°C, approaching mid-fire Cone 6 instead of 1,000°C bisque.',
      '10.0 hours at 140°C/hr would climb 1,400°C to 1,420°C, dangerously over-firing standard studio stoneware.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'comprehend',
    prompt: 'Why does attaching a freshly pulled wet clay handle onto a bone-dry greenware pitcher almost always cause the handle to crack off while drying?',
    answer: 'Differential shrinkage tears the seam as wet clay contracts against already-shrunk dry clay',
    distractors: [
      'Bone-dry greenware has already vitrified into non-porous glass that rejects water',
      'Wet clay expands permanently outward whenever it touches dry clay edges',
      'Handles can only bond to ceramic walls after the pitcher completes Cone 10 glaze firing',
    ],
    rationale: 'Both components must be at matching leather-hard moisture so they shrink together synchronously; joining wet clay onto bone-dry clay creates severe tension across the seam.',
    wrongReasons: [
      'Bone-dry greenware is unfired dry mud rather than vitrified glass, and absorbs water violently from wet slip.',
      'Wet clay shrinks as water evaporates rather than expanding outward when joined to dry clay.',
      'Raw clay handles cannot bond after glaze firing; all clay-to-clay attachments occur at leather-hard greenware stage.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'After glaze firing, a sculptor inspects a stoneware piece and sees a network of fine hairline cracks across the glossy glaze surface while the clay underneath remains intact. What ceramic defect occurred?',
    answer: 'Crazing caused by glaze shrinking more than the clay body during cooling',
    distractors: [
      'Shivering caused by glaze expanding faster than the clay until edges flake off',
      'Bisque bloating caused by firing bone-dry clay too slowly overnight',
      'Crawling caused by applying glaze cleanly onto dust-free bisqueware',
    ],
    rationale: 'Crazing happens when a glaze has a higher thermal contraction rate than the clay body, placing the cooled glass layer under tensile stress until fine spiderweb cracks appear.',
    wrongReasons: [
      'Shivering happens when clay shrinks more than the glaze, squeezing glaze into compressive flakes along rims.',
      'Slow drying and gentle firing prevent kiln blowouts rather than causing tensile glaze crackle.',
      'Crawling occurs when dust, grease, or overly thick clay-rich glaze pulls back into bare patches during firing.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'apply',
    prompt: 'When constructing a thick sculptural ceramic head, how does a sculptor prevent steam explosions and cracking inside the bisque kiln?',
    answer: 'Hollow walls to uniform thickness, poke discreet vent holes, and dry completely bone-dry',
    distractors: [
      'Fire the solid 15 cm thick clay head while still cool and damp to lock in moisture',
      'Seal the base completely airtight so trapped humidity cushions the clay walls',
      'Embed thick wooden dowels permanently inside the wet clay core before bisque firing',
    ],
    rationale: 'Uniform hollowed walls (~1-1.5 cm thick), discreet pin vents for trapped pockets, and thorough slow drying to room-temperature bone-dry state prevent steam rupture in the kiln.',
    wrongReasons: [
      'Firing damp, thick solid clay rapidly above 100°C flashes trapped water into explosive steam inside the kiln.',
      'Sealing wet air pockets airtight traps moisture and worsens drying stress instead of cushioning walls.',
      'Rigid wooden dowels inside shrinking wet clay crack drying walls long before they burn out in the kiln.',
    ],
  },

  // Topic 3.2 (8 items)
  {
    unit: 3, topicId: '3.2', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'comprehend',
    prompt: 'Why is a pinned mortise-and-tenon joint vastly stronger than a simple butt-glued end-grain joint for a cantilevered wooden sculpture?',
    answer: 'Interlocking long-grain cheeks and mechanical shoulders resist shear and twisting loads',
    distractors: [
      'End-grain butt joints absorb less glue and expand permanently into solid metal',
      'Mortise-and-tenon joints require zero measuring or chiseling during wood assembly',
      'Butt joints are stronger than mortise joints whenever overhanging beams carry weight',
    ],
    rationale: 'End grain wicks glue weakly like open straws, whereas a mortise-and-tenon provides large interlocking long-grain glue faces plus mechanical wooden shoulders resisting cantilever torque.',
    wrongReasons: [
      'End grain actually absorbs glue excessively leaving starved weak bonds, and wood never turns into metal.',
      'Mortise-and-tenon joints demand precise layout and clean chiseling or routing to achieve tight structural fit.',
      'Simple butt joints fail readily under cantilevered bending compared to interlocking mortise-and-tenon joinery.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'While raising a hollow bowl from 18-gauge copper sheet with a chasing hammer, the metal becomes stiff, springy, and begins to crack at the rim. What metallurgical step must the artist perform?',
    answer: 'Anneal the copper by heating to a dull cherry glow and cooling to restore ductility',
    distractors: [
      'Strike the brittle copper rim harder with a heavier steel sledgehammer immediately',
      'Soak the copper sheet in cold vegetable oil overnight without applying any heat',
      'Coat the work-hardened copper in acrylic house paint before hammering again',
    ],
    rationale: 'Repeated hammering compacts copper\'s crystal lattice (work-hardening); annealing with a torch relaxes internal crystalline stress so the metal becomes soft and malleable again.',
    wrongReasons: [
      'Hammering already work-hardened copper harder propagates stress fractures straight through the sheet.',
      'Cold oil soaking does not alter copper\'s crystalline lattice or relieve mechanical work-hardening.',
      'Surface house paint cannot soften metallic grain structure and flakes off immediately under hammer blows.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'comprehend',
    prompt: 'When carving a walnut sculpture with hand gouges, what happens if the sculptor pushes the blade aggressively against the direction of the wood grain?',
    answer: 'Wood fibers split and tear raggedly ahead of the cutting edge',
    distractors: [
      'The gouge polishes the wood automatically to a mirror-like satin finish',
      'The hardwood softens into plastic clay that can be reshaped by hand',
      'The grain direction reverses permanently so every future cut runs smoothly',
    ],
    rationale: 'Wood fibers behave like bundled straws; cutting downhill with the grain slices fibers cleanly, whereas cutting uphill against grain lifts and splinters fibers unpredictably.',
    wrongReasons: [
      'Cutting against wood grain creates rough tear-out rather than a smooth burnished satin finish.',
      'Chiseling direction never turns rigid seasoned walnut fibers into malleable clay.',
      'Grain direction is fixed by tree growth biology and cannot reverse through aggressive gouging.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'Compare MIG/TIG welding with cold mechanical riveting for joining non-ferrous metals or mixed materials (such as copper sheet attached to charred cedar). When is cold riveting superior?',
    answer: 'When joining dissimilar materials or heat-sensitive finishes without scorching or warping',
    distractors: [
      'When melting cedar timber directly into molten copper alloy at 1,100°C',
      'When the sculptor wants every joint to remain completely unattached and loose',
      'When joining thick structural steel I-beams for an outdoor bridge foundation',
    ],
    rationale: 'Cold riveting creates durable mechanical bonds across dissimilar materials—copper to wood, brass to leather, or patinated sheets—without high welding heat that would burn timber or ruin finishes.',
    wrongReasons: [
      'Timber ignites and chars long before copper\'s 1,085°C melting point, making welding wood to metal impossible.',
      'Properly peened rivets clamp overlapping layers tightly together rather than leaving joints loose.',
      'Heavy structural steel I-beams rely on high-strength welding or engineered bolts rather than delicate studio cold rivets.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A sculptor wants to model a dynamic leaping human figure in oil-based plastilina clay (never kiln-fired) prior to silicone mold-making. What internal support prevents the outstretched limbs from sagging?',
    answer: 'An anchored aluminum-wire armature bolted securely to a rigid wooden base',
    distractors: [
      'Loose dry newspaper strips taped lightly beneath the clay without base anchoring',
      'Pouring boiling water over the oil-based plastilina so it cures solid like stoneware',
      'Leaving the outstretched legs completely hollow with zero internal skeleton',
    ],
    rationale: 'Because oil-based plastilina stays perpetually malleable and never enters a kiln, a twisted aluminum-wire skeleton anchored to a wooden base carries gravity cleanly while permitting subtle pose adjustments.',
    wrongReasons: [
      'Unanchored loose newspaper collapses under dense oil-based plastilina limbs rather than holding dynamic cantilevered poses.',
      'Oil-based plastilina softens and melts under heat rather than curing solid like water-based kiln stoneware.',
      'Hollow unsupported oil clay slumps steadily under gravity within hours in a warm studio.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'Why do ceramic sculptors sometimes build a hollow clay sculpture over a tightly packed crumpled-newspaper core instead of a rigid wooden block?',
    answer: 'Paper compresses as clay shrinks and burns away cleanly during bisque firing',
    distractors: [
      'Crumpled newspaper stays fireproof at 1,000°C to reinforce the finished pot permanently',
      'Newspaper melts into glossy clear ceramic glaze across the inner wall',
      'Wooden blocks shrink 20% faster than wet clay, causing hollow interior collapse',
    ],
    rationale: 'Compressible paper yields gently while drying clay shrinks 6%-8% before firing and oxidizes harmlessly to ash in the bisque kiln, avoiding the cracking caused by rigid wooden or steel cores.',
    wrongReasons: [
      'Cellulose paper burns out cleanly during bisque firing rather than remaining fireproof inside the vessel.',
      'Paper ash is not a melted silica-flux glaze coat covering interior walls.',
      'Rigid dry wood actually swells slightly when absorbing clay moisture rather than shrinking away cleanly.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'skill-2', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: 'A jewelry student solders three sterling-silver bezel settings onto a curved silver ring shank in sequence. Why must they use hard solder first, medium solder second, and easy solder last?',
    answer: 'Stepped melting points let later joins flow without re-melting earlier soldered seams',
    distractors: [
      'Easy solder melts at a much higher temperature than hard silver solder',
      'Hard solder contains pure liquid mercury that dissolves medium solder if reversed',
      'Using identical solder grades causes sterling silver to turn into soft aluminum',
    ],
    rationale: 'Hard silver solder flows at the highest temperature (~780°C), medium lower (~735°C), and easy lowest (~715°C), enabling multi-stage assembly where previously joined components stay locked in place.',
    wrongReasons: [
      'Easy solder has the LOWEST flow temperature of the three grades, never the highest.',
      'Jeweler\'s silver solders are silver-copper-zinc alloys containing zero mercury.',
      'Repeating one solder grade risks re-flowing earlier joints—never transmuting silver into aluminum.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'skill-1', difficulty: 'medium', cognitiveProcess: 'comprehend',
    prompt: 'In bentwood lamination, why do sculptors glue many thin 2 mm hardwood veneers into a tight curve instead of trying to bend one solid 24 mm thick plank dry?',
    answer: 'Thin veneers flex smoothly without snapping, and cured glue locks the curve permanently',
    distractors: [
      'Solid 24 mm oak planks bend tighter cold than thin 2 mm flexible strips',
      'Wood glue shrinks thin veneers into rigid flat boards overnight',
      'Laminated curves require zero clamps or wooden forms during curing',
    ],
    rationale: 'Thin veneers bend easily around tight radii without outer-fiber tension failure; once clamped over a form and cured, shear-locked glue lines prevent spring-back and yield exceptional strength.',
    wrongReasons: [
      'Thick dry solid hardwood snaps abruptly under sharp bending stresses that thin veneers handle smoothly.',
      'Cured glue locks veneers into the curved form shape rather than flattening them back out.',
      'Bent lamination relies critically on sturdy forms and tight clamping pressure while glue cures.',
    ],
  },

  // Topic 3.3 (8 items)
  {
    unit: 3, topicId: '3.3', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A sculptor mixes casting plaster using a standard 100:70 plaster-to-water ratio by weight. If the studio batch uses 2,500 g of dry plaster, how many grams of water are required?',
    answer: '1,750 g of water (1.75 liters)',
    distractors: [
      '2,500 g of water (2.50 liters)',
      '1,250 g of water (1.25 liters)',
      '3,570 g of water (3.57 liters)',
    ],
    rationale: 'Multiply plaster weight by 70/100 = 0.70: 2,500 g × 0.70 = 1,750 g (1.75 L) of room-temperature water, producing dense, bubble-free sculptural plaster casts.',
    wrongReasons: [
      '2,500 g creates a watery 100:100 mix that yields weak, chalky, overly porous plaster casts.',
      '1,250 g creates an overly thick 100:50 paste that sets prematurely and traps air bubbles.',
      '3,570 g reverses the ratio by dividing 2,500 by 0.70, creating soupy uncurable slurry.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'In lost-wax bronze foundry work, cast bronze weighs roughly 10 times as much as the solid casting wax it replaces. Approximately how much molten bronze is needed to cast a 0.45 kg wax model (excluding sprues/cup)?',
    answer: 'About 4.5 kg of bronze',
    distractors: [
      'About 0.45 kg of bronze',
      'About 45.0 kg of bronze',
      'About 2.25 kg of bronze',
    ],
    rationale: 'Multiplying wax mass (0.45 kg) by the ~10:1 bronze-to-wax density ratio yields 0.45 × 10 = 4.5 kg of bronze for the sculpture body itself (foundries add extra metal for sprues and pour cup).',
    wrongReasons: [
      '0.45 kg assumes wax and bronze share identical density, leaving 90% of the mold cavity unfilled.',
      '45.0 kg multiplies by 100 instead of 10, overestimating crucible charge tenfold.',
      '2.25 kg uses a 5:1 density multiplier instead of bronze\'s ~10:1 ratio over sculpting wax.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'comprehend',
    prompt: 'What is an "undercut" in rigid plaster mold-making, and why must sculptors map every undercut before building a mold?',
    answer: 'A recessed overhang or narrow neck that mechanically locks a rigid mold onto the cast',
    distractors: [
      'A decorative chisel groove carved on the bottom base of every freestanding plinth',
      'The final coat of clear beeswax applied after bronze casting is polished',
      'A minor air bubble formed when sifting plaster slowly into cold studio water',
    ],
    rationale: 'Any overhang where a form widens past a narrower region traps rigid plaster permanently unless split along clean multi-part parting lines or cast in flexible silicone rubber.',
    wrongReasons: [
      'An undercut is a geometric overhang anywhere on the sculptural form, not a base-signature groove.',
      'Beeswax patination occurs after casting and has nothing to do with mold-extraction geometry.',
      'Pinpoint air bubbles are surface casting voids rather than structural mold-locking overhangs.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'apply',
    prompt: 'What is the proper mixing sequence when preparing liquid plaster of Paris for a sculptural mold?',
    answer: 'Sift measured plaster smoothly into measured water, let slake, then stir gently beneath surface',
    distractors: [
      'Pour cold water quickly onto dry heaped plaster and whip vigorously with an electric beater',
      'Boil the water to 100°C first so the plaster turns clear and slows down curing',
      'Add extra dry plaster after the mix starts thickening to erase lumps rapidly',
    ],
    rationale: 'Sifting dry plaster into measured water until islands form, pausing 1-2 minutes to slake, and mixing smoothly below the surface prevents dry lumps and trapped air bubbles.',
    wrongReasons: [
      'Pouring water onto dry plaster traps dry pockets while high-speed whipping beats foam bubbles into the mold face.',
      'Hot water accelerates plaster setting violently rather than slowing cure or making plaster transparent.',
      'Adding dry powder into thickening plaster creates hard unmixed nuggets and ruins cast strength.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'comprehend',
    prompt: 'In lost-wax casting (cire perdue), what distinct purposes do wax sprues and wax vents serve inside the refractory investment shell?',
    answer: 'Sprues channel molten metal downward into the cavity; vents let displaced air escape upward',
    distractors: [
      'Sprues cool the bronze instantly; vents inject extra liquid wax back into the hot kiln',
      'Sprues polish the exterior bronze automatically; vents hold the finished sculpture on display',
      'Sprues and vents are purely decorative ribbons left uncut on finished museum statues',
    ],
    rationale: 'Once wax burns out in the kiln, hollow sprue channels feed molten metal smoothly into every detail while dedicated air vents allow trapped gases to escape without causing incomplete fills.',
    wrongReasons: [
      'Sprues conduct hot liquid bronze rather than freezing it, and burnout removes wax completely before pouring.',
      'Sprues and vents are metal plumbing channels cut off and chased smooth after casting, not polishing tools.',
      'Foundry artisans saw off sprues/vents and chase the bronze seams flush unless intentionally showcased conceptually.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'Why do mold-makers carve small hemispherical dimples ("registration keys") along the parting flange of the first half of a two-part plaster mold before pouring the second half?',
    answer: 'Matching keys lock both mold halves into exact alignment with zero lateral shift',
    distractors: [
      'Keys allow molten bronze to leak gently out the sides during foundry pouring',
      'Keys eliminate the need for mold-release soap between the two plaster halves',
      'Keys reduce the weight of the plaster mold by more than half',
    ],
    rationale: 'When coated with mold release, matching concave dimples and convex bumps snap multi-part mold sections together precisely so cast seam lines stay razor-thin and aligned.',
    wrongReasons: [
      'Metal leaking out of mold seams is a dangerous foundry failure called flashing or run-out, never a goal.',
      'Mold-release soap remains essential across both flanges and registration keys so the halves separate cleanly.',
      'Small registration dimples change total mold mass negligibly while providing critical alignment accuracy.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'Why does slip-casting liquid clay require porous plaster molds rather than non-porous silicone rubber molds?',
    answer: 'Dry plaster wicks water out of liquid slip by capillary action, building a uniform clay shell',
    distractors: [
      'Silicone melts immediately whenever cold water-based ceramic slip touches it',
      'Plaster molds heat liquid clay to 1,000°C during the casting pour',
      'Silicone absorbs too much water and dries ceramic slip into solid stone in two seconds',
    ],
    rationale: 'Dry plaster\'s microscopic pores draw water steadily from liquid casting slip, depositing an even wall of leather-hard clay against the mold face so excess slip can be poured back out.',
    wrongReasons: [
      'Silicone handles room-temperature water easily; its drawback for slip-casting is that it is completely non-absorbent.',
      'Plaster absorption works purely by capillary moisture draw at room temperature, never at 1,000°C.',
      'Silicone is hydrophobic and absorbs zero water, so liquid slip cannot form a drained hollow shell inside it.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'skill-3', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: 'A student wants to cast six identical intricately undercut resin hands for a wall installation on a modest studio budget. Which mold strategy balances detail fidelity and clean demolding?',
    answer: 'Brush-on flexible silicone inner mold supported by a two-part rigid plaster mother mold',
    distractors: [
      'Single-piece solid plaster block mold poured directly over splayed fingers',
      'Pressing dry cardboard strips loosely around the hand without any elastomer or release',
      'Carving six separate solid acrylic blocks with hand rasps from memory',
    ],
    rationale: 'Flexible silicone captures crisp fingerprint detail and peels safely off splayed undercut fingers, while the rigid two-part plaster mother mold prevents distortion during six repeat pours.',
    wrongReasons: [
      'A single-piece rigid plaster block would lock permanently around splayed undercut fingers and shatter the cast.',
      'Dry cardboard cannot seal liquid resin or reproduce intricate anatomical undercuts accurately.',
      'Hand-rasping six identical solid acrylic hands wastes extreme labor and rarely matches molded edition fidelity.',
    ],
  },

  // Topic 3.4 (8 items)
  {
    unit: 3, topicId: '3.4', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'comprehend',
    prompt: 'How does soft sculpture (using stuffed fabric, felted wool, knotted hemp, or pliable latex) expand three-dimensional design vocabulary beyond rigid stone and steel?',
    answer: 'It activates gravity, drape, compression, pliability, and tactile vulnerability intentionally',
    distractors: [
      'It requires zero planning of volume, seam craftsmanship, or spatial balance',
      'It is restricted strictly to flat wall tapestries without three-dimensional mass',
      'It forbids combining soft textiles with rigid wooden or metal armatures',
    ],
    rationale: 'Soft sculpture treats yielding surfaces, taut stuffed curves, cinched folds, and gravitational sag as deliberate expressive instruments—contrasting strikingly with hard monumental traditions.',
    wrongReasons: [
      'High-craft soft sculpture requires careful pattern drafting, tensioned stitching, stuffing density control, and spatial design.',
      'Soft sculptures frequently stand freestanding, hang overhead, or occupy entire gallery floors in the round.',
      'Pairing supple fiber with rigid timber or wire armatures often creates compelling material contrast.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A sculptor stitches heavy unbleached canvas pods, packs them densely with recycled cotton batting, and cinches narrow waists with waxed linen cord. What visual tension results?',
    answer: 'Taut organic expansion pressing outward against crisp rhythmic linear compression',
    distractors: [
      'Completely flat two-dimensional drapery hanging limp with zero enclosed volume',
      'Brittle crystalline cleavage identical to freshly split white marble blocks',
      'Rigid right-angled geometric planes identical to folded sheet steel boxes',
    ],
    rationale: 'Densely stuffed fabric resisted by tight waxed-cord bindings dramatizes internal volumetric pressure, bulging contours, and tactile bodily resonance.',
    wrongReasons: [
      'Dense packing and cord cinching inflate strong three-dimensional bulges rather than flat limp cloth.',
      'Canvas and cotton yield smoothly under cord tension rather than fracturing like brittle crystalline stone.',
      'Stuffed cinched fabric produces swollen organic curves rather than crisp right-angled steel sheet folds.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'evaluate',
    prompt: 'Which joinery approach demonstrates mature AP 3-D craftsmanship in a mixed-media assemblage uniting driftwood, copper tubing, and woven horsehair?',
    answer: 'Drilled brass pins, recessed mortises, and tidy waxed-linen lashings integrated into the design',
    distractors: [
      'Thick opaque globs of shiny hot glue smeared across every visible intersection',
      'Clear household Scotch tape wrapped repeatedly around the copper and driftwood',
      'Balancing loose pieces precariously without fastening so parts shift if bumped',
    ],
    rationale: 'Visible mechanical joinery—pinned brass, tidy lashings, and tight mortises—honors each material\'s character and becomes an intentional aesthetic detail rather than sloppy concealment.',
    wrongReasons: [
      'Visible hot-glue blobs peel easily from smooth metal and signal rushed low-craft assembly.',
      'Household Scotch tape yellows, loses tack rapidly, and undermines sculptural permanence and craft.',
      'Unfastened balancing piles lack reliable structural integrity unless designed specifically as a documented temporary performance.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'skill-1', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'Why must an artist working in found-object assemblage consider the cultural history and everyday associations of salvaged objects (like vintage keys, rusted farm sickles, or plastic bottles)?',
    answer: 'Pre-existing object memories actively shape viewer interpretation alongside formal geometry',
    distractors: [
      'Found objects lose all prior meaning the moment they enter a school art studio',
      'Assemblage rules forbid recognizable salvaged objects from appearing in AP 3-D work',
      'Only brand-new store-bought craft supplies carry authentic conceptual resonance',
    ],
    rationale: 'Salvaged objects arrive loaded with human labor, domesticity, or ecological history; aligning those associations with sculptural form deepens conceptual synthesis.',
    wrongReasons: [
      'Viewers instinctively read familiar object histories—ignoring those meanings creates accidental conceptual dissonance.',
      'Transformed found objects have a celebrated century-long sculptural lineage and are fully welcomed in AP 3-D.',
      'Reclaimed everyday artifacts often convey richer lived narrative than sterile brand-new craft blanks.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'comprehend',
    prompt: 'In sculptural basketry and reed construction, how do warp ribs and weft weavers establish self-supporting three-dimensional curvature?',
    answer: 'Tensioned weft strands lock flexible warp ribs progressively inward or outward into curved walls',
    distractors: [
      'Melting reed fibers in a 1,200°C ceramic kiln fuses them into solid granite',
      'Weaving relies strictly on thick epoxy resin poured over flat cardboard tubes',
      'Warp and weft fibers can only construct flat rectangular floor mats',
    ],
    rationale: 'Controlling spacing and pull tension as dampened weft weavers interlace around warp ribs sculpts swelling bellies, flared rims, and helical architectural vessels naturally.',
    wrongReasons: [
      'Plant reeds combust in a kiln rather than fusing into stone; basketry relies on tensioned mechanical interlacing.',
      'Traditional and sculptural basketry achieve self-supporting curved geometry purely through woven tension without epoxy.',
      'Variable weft tension builds complex bulbous, twisting, and double-walled 3-D sculptural vessels.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A student researching ocean microplastic pollution weaves discarded single-use plastic shopping bags into translucent ribbed marine forms suspended from reclaimed driftwood. Why does this demonstrate strong materials-processes-ideas synthesis?',
    answer: 'The repurposed pollutant material and net-like weaving process directly embody the ecological inquiry',
    distractors: [
      'Plastic bags are banned from AP 3-D because they do not cost enough money',
      'Suspending plastic from driftwood hides the ecological message behind unrelated woodworking',
      'Weaving plastic bags proves the student avoided learning any fiber-tension craft',
    ],
    rationale: 'Turning actual single-use plastic waste through labor-intensive net weaving into ghostly marine forms fuses material provenance, craft process, and environmental theme into one unmistakable statement.',
    wrongReasons: [
      'AP 3-D values conceptual synthesis and craftsmanship regardless of material cost; upcycled media can score at the highest level.',
      'Pairing coastal driftwood with tangled plastic strengthens marine environmental narrative seamlessly.',
      'Cutting, plaiting, and tension-weaving plastic strips into ribbed 3-D forms demands skilled fiber craft.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'skill-2', difficulty: 'challenge', cognitiveProcess: 'apply',
    prompt: 'How does wet-felting raw wool roving transform loose airy fibers into a dense, self-supporting sculptural hollow shell?',
    answer: 'Warm soapy water and agitation interlock microscopic wool scales permanently into firm felt',
    distractors: [
      'Freezing dry wool overnight fuses synthetic plastic coatings across the surface',
      'Soaking cotton threads in plain cold vinegar shrinks them into rigid fiberglass',
      'Gluing loose dry wool tufts onto paper without moisture creates seamless hollow walls',
    ],
    rationale: 'Heat, alkaline soap, and friction open microscopic overlapping cuticles on wool fibers, entangling and shrinking them tightly around a removable resist into seamless sculptural felt shells.',
    wrongReasons: [
      'Natural wool felts through warm moisture and friction-induced scale locking, not freezing synthetic plastics.',
      'Cotton lacks wool\'s microscopic interlocking scales and cannot wet-felt into rigid shells.',
      'Dry glued tufts remain loose surface fuzz rather than forming a dense structural self-supporting wall.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'skill-3', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: 'A student assembles 14 unrelated objects (plastic toy car, light bulb, old shoe, soda can, yarn scraps) onto a painted tray and titles it "Chaos." How can they revise this into a strong AP 3-D assemblage?',
    answer: 'Edit to a focused material family, engineer interlocking 3-D structure, and unify surface treatment',
    distractors: [
      'Glue twenty more random basement trinkets on top so the tray feels even busier',
      'Write a 1,200-character essay insisting that randomness automatically equals deep art',
      'Keep the exact same tray but photograph it blurry in dim lighting to soften the glue',
    ],
    rationale: 'Curatorial restraint, intentional spatial architecture rising cleanly in 3-D, secure mechanical joinery, and visual surface unity transform cluttered found items into resonant sculpture.',
    wrongReasons: [
      'Piling on twenty more random trinkets compounds visual clutter without resolving spatial structure or craft.',
      'Written claims cannot manufacture formal cohesion or structural craft missing from the physical piece.',
      'Blurry dimly lit photos obscure workmanship and never fix unresolved assemblage composition.',
    ],
  },

  // Topic 3.5 (8 items)
  {
    unit: 3, topicId: '3.5', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'comprehend',
    prompt: 'Beyond gallery sculpture, which applied three-dimensional disciplines are explicitly welcomed in AP 3-D Art and Design portfolios?',
    answer: 'Architectural models, ceramics, jewelry, wearables, and industrial design',
    distractors: [
      'Only classical marble figure carving and cast bronze busts on stone pedestals',
      'Flat editorial typography, vector logo sheets, and printed photographic zines',
      'Strictly oil portraits painted on stretched rectangular linen canvases',
    ],
    rationale: 'AP 3-D encompasses the full spectrum of three-dimensional art and design—including architectural maquettes, ceramics, metalsmithing/jewelry, wearable body forms, product prototypes, and site installations.',
    wrongReasons: [
      'Restricting AP 3-D to traditional marble and bronze excludes major contemporary design and craft fields.',
      'Flat editorial layouts, logos, and printed zines belong to AP 2-D Art and Design rather than 3-D.',
      'Oil portraits on flat stretched canvas address AP Drawing or 2-D Design issues, not 3-D spatial form.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'In architectural maquette design, what do the terms "circulation" and "fenestration" evaluate?',
    answer: 'Circulation maps human movement paths; fenestration orchestrates window openings and daylighting',
    distractors: [
      'Circulation measures wood glue drying time; fenestration measures cardboard thickness',
      'Circulation describes kiln air vents; fenestration describes ceramic glaze colors',
      'Circulation tracks gallery ticket sales; fenestration names exterior landscaping shrubs',
    ],
    rationale: 'Architects design circulation (entries, stairs, corridors, gathering nodes) alongside fenestration (window/skylight placement) to shape how people move through space and experience shifting daylight.',
    wrongReasons: [
      'Circulation and fenestration are spatial architectural concepts rather than adhesive or board-stock metrics.',
      'Those terms refer to human flow and architectural openings rather than kiln ventilation or glaze hues.',
      'Neither term relates to gallery ticket revenue or outdoor shrub selection.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A student crafts an articulated sterling-silver shoulder piece for their AP 3-D portfolio. Which ergonomic details separate a high-craft wearable from a flawed prop?',
    answer: 'Anatomical contour fit, smooth filed inner edges, balanced weight distribution, and secure clasp',
    distractors: [
      'Unfiled sharp saw edges left raw to emphasize industrial authenticity against bare skin',
      'Heavy unbalanced front mass that tips forward unless taped to the wearer\'s neck',
      'Rigid welded joints preventing the wearer from turning their head or lifting arms',
    ],
    rationale: 'Exceptional wearable art negotiates the moving human body gracefully—balancing mass across bone structure, beveling and smoothing skin-contact edges, and integrating functional clasps into the aesthetic.',
    wrongReasons: [
      'Sharp unfiled metal burrs injure wearers and demonstrate unfinished metalsmithing craftsmanship.',
      'Front-heavy pieces needing hidden adhesive tape reveal poor anatomical balance and counterweight design.',
      'Unless restricted motion is an explicit documented conceptual performance goal, unintended rigidity shows poor ergonomic craft.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'evaluate',
    prompt: 'An industrial design student prototypes an adaptive soup spoon for users with arthritis using carved beechwood and weighted stainless steel. What proves strong industrial-design synthesis?',
    answer: 'Thumb-contoured grip angle, balanced handle weight, clean food-safe finish, and sculpted elegance',
    distractors: [
      'A razor-thin decorative wire handle that twists painfully under a spoonful of broth',
      'Leaving splintered rough wood surfaces coated in toxic industrial lead lacquer',
      'Making the spoon 24 inches long purely to look unusual without testing hand grip',
    ],
    rationale: 'Great industrial design unites human-centered ergonomics (anthrometric comfort, lever stability, safe finish) with refined tactile three-dimensional beauty.',
    wrongReasons: [
      'A twisting wire handle fails basic functional ergonomics for arthritis users regardless of visual novelty.',
      'Rough splinters and toxic lacquer violate both craft quality and user safety on an eating utensil.',
      'Ignoring hand-grip testing for arbitrary oversized novelty undermines purposeful adaptive product design.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'apply',
    prompt: 'Why do architectural model-makers prefer crisp basswood, museum board, and laser-clean acrylic over corrugated shipping boxes with torn tape seams for final presentation maquettes?',
    answer: 'Uniform fine-grained sheet stock cuts with razor precision that preserves scale illusion',
    distractors: [
      'Corrugated cardboard is strictly illegal to cut during preliminary concept sketches',
      'Museum board automatically scales walls to 1:24 without using a ruler',
      'Acrylic sheets never need clean edge sanding or careful solvent bonding',
    ],
    rationale: 'Fine-scale basswood and museum board prevent oversized coarse corrugation flutes and ragged edges from breaking miniature scale realism—though corrugated cardboard remains great for rough early massing studies.',
    wrongReasons: [
      'Corrugated board is wonderful for fast early massing maquettes; fine materials simply elevate final architectural precision.',
      'Every model material requires accurate ruler or CAD scaling—museum board does not auto-scale dimensions.',
      'Acrylic edges demand careful scoring, polishing, and bubble-free solvent welding to maintain clean craft.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'skill-1', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'How does placing a 1:24 architectural model on a stepped contour site base (showing gentle hillside slope) strengthen its spatial story compared to mounting it on a blank flat scrap?',
    answer: 'Topographic contours explain entry grading, retaining walls, drainage, and landscape integration',
    distractors: [
      'Stepped contour layers hide every door and window from camera view',
      'Flat cardboard scraps always convey hillside elevation more accurately than contours',
      'Site bases allow architects to leave upper roof walls completely unglued',
    ],
    rationale: 'Modeling surrounding topography grounds the architectural proposal in real terrain—revealing how steps, cantilevers, and sightlines respond organically to slope and context.',
    wrongReasons: [
      'Well-crafted topographic bases frame building thresholds clearly rather than hiding architectural openings.',
      'Blank flat scraps erase elevation change completely and detach architecture from real land conditions.',
      'Site topography enriches spatial context without reducing structural craft expectations on roofs or walls.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'skill-2', difficulty: 'challenge', cognitiveProcess: 'apply',
    prompt: 'A student designs a modular flat-pack birch plywood acoustic stool that assembles via interlocking slotted notches without metal screws. What key tolerance check ensures the physical prototype locks tightly?',
    answer: 'Cutting slot widths to match exact measured plywood thickness (e.g., 12.2 mm, not nominal 12.7 mm)',
    distractors: [
      'Cutting every slot 5 mm wider than the board so joints rattle loosely under weight',
      'Assuming nominal "half-inch" plywood always measures an exact 12.70 mm without calipers',
      'Sanding notch walls into rounded arches so panels slide completely past one another',
    ],
    rationale: 'Nominal plywood thickness varies meaningfully from actual sheet thickness; measuring stock with calipers and testing snug kerf-compensated slots yields rock-solid friction-fit joinery.',
    wrongReasons: [
      'Oversized 5 mm sloppy slots create dangerous racking and structural wobble as soon as weight is applied.',
      'Nominal 1/2-inch plywood frequently measures ~11.9-12.3 mm, making caliper verification essential for slotted joinery.',
      'Rounding away crisp notch shoulders destroys mechanical load transfer and causes parts to collapse.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'skill-3', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: 'A student submits a functional stoneware teapot in AP 3-D Selected Works. Beyond surface beauty, what functional 3-D design details demonstrate top-tier ceramic mastery?',
    answer: 'Balanced handle ergonomics, non-drip spout geometry aligned above fill line, and snug gallery lid',
    distractors: [
      'Sealing the teapot spout shut solid with glaze so water never enters the vessel',
      'Placing the spout tip below the middle of the belly so tea spills before filling halfway',
      'Skipping lid fitting completely because decorative teapots need not hold lids securely',
    ],
    rationale: 'High-craft functional ceramics integrate usability with sculptural poise: spout height exceeding water level, clean pouring lip, balanced pouring torque at the handle, and a flange-locked lid.',
    wrongReasons: [
      'Sealing a functional teapot spout unintentionally shows glazing failure rather than deliberate craft mastery.',
      'A spout opening lower than the body waterline leaks continuously whenever liquid fills above spout height.',
      'A poorly fitted wobbling lid breaks both visual precision and functional integrity on a teapot.',
    ],
  },

  // ===================== UNIT 4: STRUCTURE, SURFACE, SAFETY & ETHICS (40 ITEMS) =====================
  // Topic 4.1 (8 items)
  {
    unit: 4, topicId: '4.1', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'comprehend',
    prompt: 'What is a "load path" in three-dimensional sculptural engineering?',
    answer: 'The continuous structural route transferring gravitational weight from upper forms into the base',
    distractors: [
      'The hallway route used to carry clay bags from a delivery truck to the kiln room',
      'The decorative brush direction used when applying clear gloss polyurethane varnish',
      'The sequence of digital image uploads inside the College Board submission portal',
    ],
    rationale: 'Tracking how weight travels through cantilevers, arches, ribs, joints, and plinths into the ground lets sculptors reinforce stress points cleanly and avoid collapse.',
    wrongReasons: [
      'Load path is a structural-engineering term describing internal force transfer, not a hallway delivery route.',
      'Varnish brush strokes affect surface sheen rather than internal gravitational stress routes.',
      'Portal upload order organizes visual sequencing rather than physical structural weight transfer.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'Why does adding diagonal cross-bracing to turn a rectangular wooden frame into paired triangles dramatically increase sculptural rigidity?',
    answer: 'Triangles cannot rack or deform laterally without changing the length of a rigid side',
    distractors: [
      'Diagonal sticks eliminate all downward gravitational weight from the upper frame',
      'Rectangles are inherently more resistant to side shear forces than triangulated trusses',
      'Diagonal bracing works only in soft fabric pillows and fails in hardwood frames',
    ],
    rationale: 'Unlike four-sided rectangles that pivot into parallelograms under lateral shear, triangulated trusses lock geometry rigidly—the core structural secret of bridges, roofs, and armatures.',
    wrongReasons: [
      'Diagonal bracing adds slight weight while redirecting shear forces efficiently; it does not erase gravity.',
      'Unbraced rectangles rack easily under sideways push, whereas triangles lock angle geometry tightly.',
      'Triangulation is a fundamental rigid-frame structural principle ideal for timber, steel, and bamboo.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A tall, slender carved mahogany figure leans dramatically forward so its upper mass overhangs the front edge of its narrow wooden foot. How can the sculptor stabilize it cleanly without bulky visible props?',
    answer: 'Pin the sculpture with concealed threaded steel rods into a weighted stone or steel plinth',
    distractors: [
      'Lean the sculpture permanently against a classroom bookshelf during all photographs',
      'Saw off the leaning upper torso so the work becomes a short symmetrical cube',
      'Apply three coats of extra-thick gloss wax to the bottom foot to increase friction',
    ],
    rationale: 'Concealed stainless or threaded steel dowels epoxied into the hardwood foot and anchored into a dense low-profile plinth shift combined center of mass cleanly inside the support base.',
    wrongReasons: [
      'Propping a freestanding sculpture against furniture shows unresolved engineering and clutters studio photography.',
      'Destroying the expressive leaning gesture sacrifices artistic concept when simple concealed pinning solves stability.',
      'Surface wax actually reduces friction and cannot counteract overhanging rotational tipping torque.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'skill-2', difficulty: 'challenge', cognitiveProcess: 'analyze',
    prompt: 'A cantilevered welded-steel arm extends 60 cm horizontally from a vertical column. Where along that cantilevered arm is bending stress (moment) highest?',
    answer: 'Right at the fixed root joint where the arm meets the vertical column',
    distractors: [
      'At the very outer free tip farthest away from the vertical support column',
      'Uniformly zero everywhere because steel beams experience no bending tension',
      'Strictly inside the air void beneath the cantilevered steel arm',
    ],
    rationale: 'Bending moment equals load times distance from the support (`M = F × d`), peaking sharply at the fixed root junction—which is why sculptors taper cantilevers thicker at the root and lighter at the tip.',
    wrongReasons: [
      'At the outer free tip, remaining lever-arm distance approaches zero, so bending moment is lowest there.',
      'Steel carries high strength yet still experiences substantial tensile and compressive bending stress along overhangs.',
      'Bending stress travels through the physical metal cross-section, not through unoccupied surrounding air.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'When joining two heavy stone or cast-plaster drums stacked vertically into a tall column, why do sculptors drill aligned center holes and insert a fiberglass or stainless-steel pin?',
    answer: 'The internal pin resists lateral shear sliding while keeping the exterior joint seamless',
    distractors: [
      'The pin melts both stone drums chemically into one continuous quarry boulder',
      'Standard iron nails rust and expand harmlessly inside porous outdoor marble',
      'Gravity alone guarantees stacked smooth drums will never slide if bumped sideways',
    ],
    rationale: 'Non-corroding stainless or fiberglass dowel pins lock stacked stone or plaster drums against sideways shear and accidental bumps while remaining invisible from outside.',
    wrongReasons: [
      'Mechanical pins reinforce alignment physically without chemically melting stone into a single quarry block.',
      'Rusting mild iron swells inside porous marble or plaster, causing severe rust staining and internal stone cracking!',
      'Smooth stacked stone blocks can shear sideways dangerously when bumped unless mechanically pinned.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'comprehend',
    prompt: 'Why is an arch or domed shell able to span wide open space using compression-strong materials like brick, clay, or plaster that snap easily under tension?',
    answer: 'Curved arch geometry channels downward loads cleanly into pure compression along the ribs',
    distractors: [
      'Arches eliminate all compressive forces and rely strictly on stretched rubber tension',
      'Plaster and stoneware clay possess higher tensile strength than braided steel cables',
      'Flat horizontal unreinforced plaster beams span farther than curved masonry domes',
    ],
    rationale: 'Masonry, plaster, and ceramic are strong in compression (squeezing) yet brittle in tension (pulling); curved arches convert gravity loads into compressive thrust flowing down to grounded piers.',
    wrongReasons: [
      'Arches succeed specifically by converting bending tension INTO compression, not by eliminating compression.',
      'Ceramics and plaster are notoriously brittle under tension compared with ductile steel cables.',
      'Unreinforced flat plaster beams crack under minimal bottom-edge bending tension across wide spans.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'skill-2', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: 'A sculpture made of thin tensioned guitar wire anchored to a wooden hoop warps the hoop into an oval overnight. What structural force caused this deformation?',
    answer: 'Cumulative inward tensile pull of the wires exceeded the unbraced hoop\'s bending stiffness',
    distractors: [
      'Upward buoyancy from classroom air lifted the lightweight wood upward',
      'The guitar wire expanded dramatically in length and pushed the hoop outward',
      'Gravity stopped acting on the lower half of the wooden hoop overnight',
    ],
    rationale: 'Dozens of taut wires pull inward simultaneously; switching to laminated hardwood, adding an inner steel compression ring, or balancing opposing radial tension restores circular stability.',
    wrongReasons: [
      'Room air buoyancy cannot bend solid wooden hoops into ellipses overnight.',
      'Tensioned strings pull inward under tension rather than pushing outward in compression.',
      'Uniform gravity acts steadily everywhere; localized wire tension vector loads caused the oval distortion.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'comprehend',
    prompt: 'Why must outdoor steel or bronze sculptures use stainless steel or silicon-bronze fasteners rather than mixed dissimilar metals exposed to rain?',
    answer: 'Dissimilar wet metals trigger galvanic corrosion that weakens structural joints and stains surfaces',
    distractors: [
      'Stainless steel dissolves rapidly in rainwater to create natural green patina',
      'Mixing aluminum screws into bronze plates welds them permanently stronger over time',
      'Outdoor weather has no chemical effect on exposed sculptural bolts and welds',
    ],
    rationale: 'Matching corrosion-resistant alloys (stainless with stainless, silicon-bronze with bronze) prevents galvanic electrochemical corrosion, rust streaks, and premature joint failure outdoors.',
    wrongReasons: [
      'Stainless steel resists corrosion specifically so it does NOT dissolve or rust in rain.',
      'Pairing aluminum with bronze in wet outdoor air accelerates severe galvanic decay of the aluminum fasteners.',
      'Moisture, oxygen, acid rain, and freeze-thaw cycles aggressively attack mismatched exposed fasteners.',
    ],
  },

  // Topic 4.2 (8 items)
  {
    unit: 4, topicId: '4.2', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'comprehend',
    prompt: 'How can a sculptor\'s choice between a matte finish and a high-gloss mirror finish change how viewers read a 3-D form?',
    answer: 'Matte surfaces clarify subtle planes; high gloss adds bright reflections',
    distractors: [
      'Matte finishes completely block directional shadows so carvings appear flat',
      'High-gloss varnish always makes subtle hand-carved facets easier to photograph cleanly',
      'Surface sheen has no visual effect once a sculpture exceeds twelve inches tall',
    ],
    rationale: 'Matte and satin finishes diffuse light evenly so delicate concave/convex planes read unmistakably, whereas mirror gloss introduces bright specular highlights and room reflections that can energize—or visually scramble—complex relief.',
    wrongReasons: [
      'Matte surfaces actually showcase soft shadow gradients and crisp carved ridges cleanly without blinding glare.',
      'High-gloss coatings often create distracting white specular hotspots that obscure subtle carved planes in photos.',
      'Light reflection optics shape visual perception powerfully at every sculptural scale from rings to monuments.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'What is "terra sigillata" in ceramic surface craft, and what visual effect does it achieve when applied to bone-dry stoneware and lightly burnished?',
    answer: 'An ultra-fine decanted clay slip producing a silky satin sheen without glassy glaze buildup',
    distractors: [
      'A thick melted lead glass coating that drips heavily off vessel rims at Cone 10',
      'A synthetic plastic spray paint applied strictly after electric kiln firing',
      'A coarse gravel mixture pressed into clay to create jagged abrasive spikes',
    ],
    rationale: 'Terra sigillata separates the tiniest colloidal clay platelets in water; brushed thinly onto unfired clay and buffed gently, it preserves razor-sharp carved details beneath a luminous satin skin.',
    wrongReasons: [
      'Terra sigillata is an ultra-thin non-glassy clay slip rather than thick runny lead glaze.',
      'It is a natural mineral clay slip fired in the kiln, not a post-firing synthetic spray paint.',
      'Coarse gravel creates gritty grog texture, whereas terra sigillata settles out coarse particles to isolate silky micro-platelets.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A woodworking sculptor chars the outer surface of a cedar architectural sculpture lightly with a torch, brushes away loose soot, and seals it with linseed oil (Shou Sugi Ban / yakisugi). What dual benefit does this surface process offer?',
    answer: 'Rich tactile velvety-black grain relief paired with enhanced moisture and decay resistance',
    distractors: [
      'It bleaches dark cedar into translucent white alabaster within five minutes',
      'It dissolves natural wood fibers into smooth uniform grainless plastic',
      'It eliminates all surface texture so carved contours disappear completely',
    ],
    rationale: 'Controlled charring burns away soft earlywood faster than dense latewood, raising dramatic tactile grain ridges in deep carbon black while protecting timber against weather and insects.',
    wrongReasons: [
      'Charring carbonizes wood surface dark charcoal-black rather than bleaching it white.',
      'Yakisugi highlights organic annual growth rings vividly rather than turning timber into grainless plastic.',
      'Brushed charred timber intensifies sculptural grain texture rather than erasing surface relief.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'comprehend',
    prompt: 'How does applying liver of sulfur (potassium sulfide) to clean bare bronze or copper alter its sculptural surface?',
    answer: 'Controlled oxidation shifts bright metal into warm brown or deep charcoal',
    distractors: [
      'It coats the metal in thick opaque rubber that peels away in one sheet',
      'It melts copper alloy into liquid bronze at room temperature',
      'It strips all surface color permanently, leaving bright chrome mirror polish',
    ],
    rationale: 'Liver of sulfur reacts chemically with copper alloys to form dark sulfide patinas; artists often relieve high ridges gently with fine abrasive pads and seal with microcrystalline wax to spotlight form depth.',
    wrongReasons: [
      'Patination is a thin chemical oxidation film bonded to the metal crystal surface, not a thick rubber coating.',
      'Liver of sulfur oxidizes only the microscopic exterior surface without melting solid copper.',
      'It darkens bright metal into warm bronze, brown, or blue-black hues rather than chrome-plating it.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'analyze',
    prompt: 'In three-dimensional sculpture, how does "actual (tactile) texture" differ from "implied (visual) texture"?',
    answer: 'Actual texture is physical surface relief you can feel; implied texture is flat painted illusion',
    distractors: [
      'Actual texture occurs strictly on oil canvases; implied texture occurs strictly on bronze statues',
      'Actual texture cannot be photographed under studio lighting; implied texture casts deep shadows',
      'Actual and implied texture mean the same thing whenever acrylic paint touches clay',
    ],
    rationale: 'Three-dimensional craft excels at actual physical texture—chisel facets, coarse grog, combed slip, forged hammer dimples, or woven sisal—that casts genuine micro-shadows as viewers move.',
    wrongReasons: [
      'Physical chisel or clay topography is actual tactile texture, whereas painted wood-grain illusion on flat board is implied.',
      'Actual physical texture casts real crisp micro-shadows under raking studio light, making it vividly photographable.',
      'Painting faux stone speckles onto smooth plastic remains implied texture, fundamentally distinct from real carved grain.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'skill-3', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: 'A sculptor carves a delicate, airy maple branch with crisp hand-plane facets, then coats it in three thick layers of opaque glossy neon-orange spray enamel. Why might critique peers question this surface decision?',
    answer: 'Thick glossy paint clogs fine plane transitions and fights the organic maple craft',
    distractors: [
      'Color is strictly forbidden on all wooden sculptures in AP 3-D Art and Design',
      'Neon orange enamel automatically cracks hardwood beams completely in half',
      'Spray paint can never adhere to sanded maple wood under any circumstances',
    ],
    rationale: 'Surface finish should serve materials-processes-ideas synthesis; unless an artificial industrial contrast is conceptually intentional, thick glossy paint obscures fine carving facets and creates glare.',
    wrongReasons: [
      'Intentional milk paint, stain, pigment, or enamel is welcome on wood whenever it reinforces the guiding inquiry.',
      'Surface spray enamel does not structurally snap solid maple timber in half.',
      'Primed sanded maple holds enamel readily—the critique addresses aesthetic and conceptual mismatch.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'How does contrasting a rough, unglazed grogged stoneware exterior with a luminous satin-glazed interior enhance a pierced hollow ceramic vessel?',
    answer: 'Tactile exterior roughness and bright interior sheen draw the eye into the interior void',
    distractors: [
      'Leaving the exterior unglazed causes every stoneware vessel to dissolve in dry air',
      'Glazing only the interior eliminates all shrinkage during Cone 6 firing',
      'Rough exterior grog guarantees the vessel will fail AP 3-D craftsmanship standards',
    ],
    rationale: 'Pairing matte raw mineral texture outside with reflective satin glaze inside creates dramatic tactile and luminous contrast, pulling light and viewer curiosity directly into hollowed openings.',
    wrongReasons: [
      'Vitrified Cone 6 stoneware is rock-hard and durable in dry air whether exterior walls are glazed or raw.',
      'Ceramic shrinkage is governed by the clay body and firing cone, not eliminated by interior-only glazing.',
      'Intentional raw grogged clay paired with clean interior glazing is a celebrated contemporary ceramic craft strategy.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'Why should microcrystalline wax (such as Renaissance Wax) or paste wax be buffed thinly over a newly patinated bronze sculpture?',
    answer: 'A thin wax barrier slows unwanted airborne oxidation and protects patina without plastic glare',
    distractors: [
      'Wax softens solid cast bronze so artists can bend thick limbs by hand later',
      'Wax strips liver-of-sulfur color off instantly to restore raw shiny metal',
      'Wax doubles the physical weight of a bronze sculpture for better pedestal stability',
    ],
    rationale: 'A microscopically thin buffed coat of museum microcrystalline wax seals chemical patinas against fingerprints and humid air while preserving rich satin metallic depth.',
    wrongReasons: [
      'Surface wax provides barrier protection only and has zero effect on bronze\'s rigid mechanical strength.',
      'Neutral microcrystalline wax preserves patination rather than chemically stripping color off.',
      'A whisper-thin wax film adds virtually zero measurable mass to a cast bronze sculpture.',
    ],
  },

  // Topic 4.3 (8 items)
  {
    unit: 4, topicId: '4.3', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'comprehend',
    prompt: 'Why do ceramic and stone-carving studios prohibit dry-sweeping clay scraps or sanding bone-dry greenware indoors without dust control?',
    answer: 'Airborne crystalline silica dust causes severe irreversible lung damage when inhaled',
    distractors: [
      'Broom bristles scratch concrete studio floors more deeply than wet mops',
      'Dry clay dust turns explosively flammable near ordinary fluorescent classroom lights',
      'Wet-sponging clay tables destroys the kiln\'s electrical heating elements',
    ],
    rationale: 'Clay, glaze materials, and many carving stones contain respirable crystalline silica (causing silicosis); wet-sponging, wet mopping, HEPA vacuums, and P100/N95 respirators during dry glaze mixing keep air safe.',
    wrongReasons: [
      'The prohibition protects studio lungs from chronic silica inhalation rather than protecting concrete floors from brooms.',
      'Inorganic silica clay dust is a severe respiratory hazard rather than a flammable gas near ceiling lights.',
      'Wet-wiping tables keeps dust out of studio air and actually protects kiln elements from airborne grit.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'apply',
    prompt: 'A student finishes pouring a plaster mold and has 400 mL of thick liquid plaster remaining in their mixing bowl. What is the ONLY safe disposal procedure?',
    answer: 'Let it cure solid in a flexible bowl, flex hardened plaster into solid trash, and rinse hands in a trap bucket',
    distractors: [
      'Flush it down the classroom sink while running hot tap water at full pressure for two minutes',
      'Pour it outdoors directly onto school storm-drain grates so rain washes it away',
      'Seal the liquid plaster tightly inside a glass jar and place it inside the bisque kiln',
    ],
    rationale: 'Plaster cures chemically underwater and hardens like concrete inside pipes and storm drains; curing leftover plaster solid for trash and using a sediment rinse bucket protects plumbing completely.',
    wrongReasons: [
      'Hot water actually speeds plaster curing inside sink P-traps, cementing plumbing shut permanently.',
      'Storm drains carry untreated runoff to local waterways and clog underground culverts with hardened plaster.',
      'Heating sealed wet plaster in a kiln creates an explosive steam hazard and ruins kiln shelves.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A sculptor plans to cast a 12 cm thick transparent block using standard fast-cure laminating epoxy resin in one single deep pour indoors. What twin safety hazards does this create?',
    answer: 'Runaway exothermic overheating/cracking plus toxic organic vapor exposure without exhaust ventilation',
    distractors: [
      'Instant freezing into dry ice plus harmless pure oxygen release into the room',
      'Zero heat release paired with safe edible fumes requiring no gloves or goggles',
      'Immediate solidification into fireproof ceramic stoneware inside the silicone mold',
    ],
    rationale: 'Fast-cure epoxy reacts exothermically; thick single pours trap heat, boil, crack, smoke, or scorch molds—so artists pour thin staged lifts (or deep-pour resin) with nitrile gloves, goggles, and active local exhaust.',
    wrongReasons: [
      'Resin cross-linking generates intense heat rather than freezing, and emits hazardous volatile vapors rather than oxygen.',
      'Uncured epoxy sensitizes skin aggressively and emits irritating vapors demanding nitrile gloves, goggles, and exhaust.',
      'Epoxy is an organic polymer resin that chars under runaway heat rather than becoming fireproof ceramic.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'apply',
    prompt: 'Before operating a woodshop band saw, drill press, or wood lathe, which personal safety preparation is mandatory?',
    answer: 'Wear ANSI eye protection, tie back hair, remove loose jewelry/sleeves, and secure stock properly',
    distractors: [
      'Wear oversized knitted wool mittens and dangling lanyards to protect wrists near spinning blades',
      'Stand directly in line with spinning lathe kickback paths without safety glasses',
      'Hold tiny 2 cm wood scraps with bare fingertips right against the moving saw blade',
    ],
    rationale: 'Rotating power tools grab loose sleeves, hair, gloves, and dangling jewelry violently; ANSI Z87.1 goggles, fitted sleeves, tied hair, and push blocks/clamps prevent catastrophic shop injuries.',
    wrongReasons: [
      'Loose wool gloves and dangling lanyards snag instantly on spinning arbors and blades, pulling hands into machinery.',
      'Flying wood chips and kickback demand ANSI eye protection and standing safely clear of direct throw planes.',
      'Tiny wood pieces must always be guided with clamps, jigs, or push blocks—never bare fingers near blades.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'When weighing dry metallic-oxide ceramic colorants (such as cobalt, manganese, or chrome compounds) or spraying solvent patina sealers, why is an ordinary cloth dust mask insufficient?',
    answer: 'Dry powders need P100 filters; solvent vapors need vapor cartridges and exhaust',
    distractors: [
      'Cloth fashion masks filter out 100% of both fine silica dust and volatile solvent fumes',
      'Metallic ceramic oxides are completely non-toxic food-grade seasonings safe to breathe',
      'Holding your breath for thirty seconds eliminates all need for studio ventilation',
    ],
    rationale: 'Matching respiratory protection to the exact hazard is vital: NIOSH-rated P100/N95 respirators seal against sub-micron particulates, whereas volatile solvents require active exhaust hoods and organic-vapor cartridges.',
    wrongReasons: [
      'Loose cloth masks leak sub-micron mineral dust around edges and offer zero barrier against organic solvent vapors.',
      'Heavy-metal ceramic colorants like cobalt, barium, manganese, and chrome are toxic if inhaled or ingested.',
      'Volatile fumes and suspended fine silica linger in studio air long after thirty seconds, requiring real ventilation.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'comprehend',
    prompt: 'Why must MIG/TIG welding and oxy-acetylene brazing be performed behind UV-blocking curtains with an auto-darkening welding helmet, leather gloves, and fume extraction?',
    answer: 'Intense UV arc radiation burns eyes/skin, molten spatter ignites synthetics, and metal fumes harm lungs',
    distractors: [
      'Welding arcs emit only harmless dim red light identical to bicycle reflectors',
      'Synthetic polyester hoodies are more fire-resistant against molten steel sparks than leather',
      'Welding fumes consist solely of pure clean steam requiring zero air extraction',
    ],
    rationale: 'Welding arcs cause painful arc-eye ("welder\'s flash") in seconds, melt synthetic clothing onto skin, and vaporize hazardous galvanized/alloy metal fumes—demanding full UV shielding, natural-fiber/leather PPE, and fume capture.',
    wrongReasons: [
      'Electric welding arcs produce intense ultraviolet and infrared radiation capable of severe retinal and corneal burns.',
      'Polyester and nylon melt rapidly onto skin when struck by hot sparks; leather and heavy cotton protect safely.',
      'Welding galvanized or alloy steel releases toxic zinc, chromium, and manganese oxide fumes requiring extraction.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'skill-2', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'Why must oil-soaked rags used to apply linseed oil or tung oil onto wooden sculptures be spread flat outdoors on metal or submerged in a lidded water-filled metal safety can—never crumpled in a trash pile?',
    answer: 'Drying oils oxidize exothermically and can spontaneously combust when heat builds in crumpled rags',
    distractors: [
      'Linseed oil freezes solid into sharp ice shards inside warm indoor wastebaskets',
      'Crumpled cotton rags turn linseed oil permanently invisible on finished walnut wood',
      'Submerging oily rags in water dissolves the cotton into reusable wood glue',
    ],
    rationale: 'Natural drying oils cure by reacting with oxygen and releasing heat; balled-up rags insulate that heat until the cloth self-ignites—one of the most common preventable woodworking studio fires.',
    wrongReasons: [
      'Exothermic oxidation heats drying-oil rags toward ignition rather than freezing them into ice.',
      'Proper rag disposal prevents fire hazard and has nothing to do with wood-finish transparency.',
      'Water-filled metal cans simply block oxygen to prevent spontaneous combustion, never making wood glue.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'skill-3', difficulty: 'foundation', cognitiveProcess: 'comprehend',
    prompt: 'Where should a 3-D art student check first to identify exact toxicity, PPE, and disposal requirements for an unfamiliar patina acid, resin hardener, or glaze raw material?',
    answer: 'The product\'s official Safety Data Sheet (SDS)',
    distractors: [
      'Random comments posted beneath short social-media craft videos',
      'The retail price sticker attached to the shipping box',
      'Guessing hazard levels strictly by whether the liquid smells strong',
    ],
    rationale: 'Every regulated studio chemical provides a standardized Safety Data Sheet (SDS) detailing exact hazards, required ventilation, glove/respirator ratings, first-aid steps, and legal waste disposal.',
    wrongReasons: [
      'Informal social-media craft clips frequently omit or misstate critical respiratory and chemical PPE safeguards.',
      'Retail price tags contain zero chemical safety, ventilation, or hazardous disposal instructions.',
      'Many dangerous studio hazards—including odorless silica dust and certain sensitizing vapors—give zero smell warning.',
    ],
  },

  // Topic 4.4 (8 items)
  {
    unit: 4, topicId: '4.4', practiceId: 'skill-3', difficulty: 'foundation', cognitiveProcess: 'comprehend',
    prompt: 'Why do photographers curve a single continuous sheet of matte gray or black paper from wall down onto the table ("seamless sweep") behind a sculpture?',
    answer: 'It removes distracting horizon lines and classroom clutter so the 3-D silhouette reads cleanly',
    distractors: [
      'Curved paper forces the camera sensor to convert colored glazes into black-and-white',
      'A seamless sweep makes directional lighting completely unnecessary',
      'Curved paper doubles the physical height of small jewelry pieces automatically',
    ],
    rationale: 'A smooth curved neutral sweep eliminates sharp table-wall corners, lockers, and glare, letting readers focus 100% on the sculpture\'s contours, voids, and surface craft.',
    wrongReasons: [
      'Neutral sweeps preserve true material colors cleanly without forcing monochrome conversion.',
      'Good diffused directional key lighting and bounce fill remain crucial on any seamless backdrop.',
      'Neutral backdrops clarify contours accurately without falsely distorting actual physical scale.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'skill-3', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A student is photographing an unglazed white porcelain vessel with delicate incised vertical flutes. Which seamless backdrop value provides the clearest silhouette contrast?',
    answer: 'Matte mid-gray or charcoal seamless paper',
    distractors: [
      'Bright glossy white poster board under direct frontal flash',
      'Striped neon-pink and turquoise patterned wrapping paper',
      'A cluttered studio window facing direct blazing afternoon sun',
    ],
    rationale: 'A matte charcoal or mid-gray backdrop separates pale unglazed porcelain rims sharply while letting angled key light reveal every delicate carved flute cleanly.',
    wrongReasons: [
      'White porcelain against glossy white board with direct flash washes out rims and flattens subtle carving.',
      'Loud patterned wrapping paper fights visually against delicate ceramic textures and distracts readers.',
      'Backlighting against a blazing sunny window turns white porcelain into a dark illegible silhouette.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'skill-3', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'Why should a sculpture photographer mount the camera on a tripod and choose a moderate aperture around f/8 to f/11 rather than shooting wide open at f/1.8?',
    answer: 'f/8-f/11 keeps both front cantilevered planes and rear structural forms crisply in focus',
    distractors: [
      'f/1.8 makes every part of a 3-D sculpture sharp from nose to back simultaneously',
      'f/11 blurs the entire sculpture smoothly so joinery flaws disappear',
      'Tripods are required solely because cameras cannot shoot JPEGs handheld',
    ],
    rationale: 'Wide apertures like f/1.8 produce razor-thin depth of field that blurs rear planes of a deep 3-D form; tripod stability at f/8-f/11 delivers tack-sharp front-to-back craft legibility.',
    wrongReasons: [
      'Wide f/1.8 apertures create very shallow depth of field, throwing the rear half of a sculpture out of focus.',
      'Stopping down to f/8-f/11 increases sharpness across depth rather than blurring craft flaws away.',
      'Cameras can capture handheld JPEGs, yet tripods eliminate micro-shake during slower f/11 shutter speeds.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'skill-3', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'What role does a matte white foam-core reflector card placed opposite a 45-degree diffused key lamp play during 3-D studio photography?',
    answer: 'It bounces soft fill into shadows so hollows keep visible detail',
    distractors: [
      'It erases all shadows completely so the 3-D form looks flat as a poster',
      'It projects harsh purple tint onto warm wooden sculptures',
      'It replaces the need for a primary key light source altogether',
    ],
    rationale: 'A passive bounce fill card lifts crushed pitch-black shadows just enough for readers to see interior joins and surface texture while keeping crisp directional modeling from the key light.',
    wrongReasons: [
      'Because bounce fill is much softer than the primary key lamp, it preserves directional depth rather than flattening it.',
      'Matte neutral white foam core reflects balanced light without adding purple color casts.',
      'A passive reflector only redirects illumination generated by the main key light source.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'skill-3', difficulty: 'foundation', cognitiveProcess: 'comprehend',
    prompt: 'When editing studio photographs of 3-D artworks for AP portfolio submission, which digital adjustments are ethical and appropriate?',
    answer: 'Accurate cropping, exposure leveling, and neutral white-balance correction matching the real piece',
    distractors: [
      'Digitally cloning away cracked ceramic seams and inventing sculpted wings that do not exist',
      'Applying dramatic cyberpunk color-grade presets that turn brown stoneware electric purple',
      'Replacing an unfinished sculpture with an AI-rendered photorealistic mockup',
    ],
    rationale: 'Honest documentation allows basic technical cleanup (cropping edges, correcting yellow room-bulb white balance, matching real tonal values) while forbidding falsifying physical craft or colors.',
    wrongReasons: [
      'Cloning out structural cracks or fabricating nonexistent sculptural elements misrepresents actual physical work.',
      'Extreme color filters distort genuine glaze, wood, and patina craftsmanship misleadingly.',
      'Substituting AI-generated renders for physical student artwork violates AP originality policy.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'skill-3', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'Why should studio lamps lighting a sculpture match in color temperature (e.g., all 5000K-5600K daylight bulbs) rather than mixing one warm 2700K desk lamp with cool blue skylight?',
    answer: 'Matched color temperatures prevent split orange-and-blue casts that distort true material hues',
    distractors: [
      'Mixed warm and cool light bulbs shatter ceramic glazes inside the photography booth',
      'Cameras automatically refuse to take photographs unless room temperature equals 5600°F',
      'Daylight bulbs eliminate all reflections off polished sterling silver jewelry',
    ],
    rationale: 'Mixing warm tungsten and cool window light creates unnatural split color casts that white-balance tools cannot correct evenly across a single sculpture.',
    wrongReasons: [
      'Lighting color temperature affects photographic color accuracy rather than physically cracking fired glaze.',
      '5600K refers to light-spectrum color temperature in Kelvin, not room air heat in Fahrenheit.',
      'Polished silver reflects any bare bulb regardless of Kelvin rating unless diffused with a light tent or softbox.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'skill-2', difficulty: 'challenge', cognitiveProcess: 'apply',
    prompt: 'When photographing mirror-polished sterling-silver jewelry or glossy glazed ceramics, how do studio photographers prevent harsh reflections of themselves and the ceiling lights?',
    answer: 'Surround the piece with a translucent white diffusion tent or broad bounce panels',
    distractors: [
      'Aim three bare unshielded halogen spotlights straight into the polished silver',
      'Spray the finished silver jewelry with permanent matte gray automotive primer',
      'Turn off all lights and raise camera ISO to maximum grainy darkness',
    ],
    rationale: 'Mirror-like metallic and glossy ceramic surfaces act like curved mirrors; enclosing them in broad diffused white scrims or a light tent produces sleek, smooth tonal reflections highlighting every curve cleanly.',
    wrongReasons: [
      'Bare spotlights create glaring pinpoint hotspots and harsh black reflections across curved silver.',
      'Spraying permanent primer onto finished silver jewelry destroys the actual metalwork craft.',
      'Extreme high-ISO dim shooting buries metallic craft under noisy digital grain and muddled contrast.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'skill-3', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'Why does shooting a small 10 cm architectural maquette from slightly too close with an ultra-wide smartphone lens (e.g., 13 mm equivalent) distort its spatial accuracy?',
    answer: 'Extreme wide-angle proximity exaggerates perspective convergence and warps parallel verticals',
    distractors: [
      'Ultra-wide lenses make parallel architectural walls appear infinitely far away and flat',
      'Stepping back slightly with a standard 50-85 mm focal length blurs every edge automatically',
      'Smartphone wide lenses cannot capture neutral gray paper backdrops cleanly',
    ],
    rationale: 'Stepping back slightly and using a normal-to-short-telephoto focal length (50-85 mm equivalent) renders architectural walls, human scale figures, and sculptural silhouettes cleanly without fisheye distortion.',
    wrongReasons: [
      'Ultra-wide close-up lenses exaggerate dramatic perspective convergence rather than flattening proportions.',
      'Normal-to-short-telephoto lenses (50-85 mm) at f/8-f/11 deliver crisp undistorted architectural lines.',
      'The optical defect of close ultra-wide lenses is geometric perspective warping, not gray-paper failure.',
    ],
  },

  // Topic 4.5 (8 items)
  {
    unit: 4, topicId: '4.5', practiceId: 'skill-3', difficulty: 'foundation', cognitiveProcess: 'comprehend',
    prompt: 'Under College Board AP Art and Design ethics policy, what is the rule regarding artificial intelligence (AI) image or 3-D model generators?',
    answer: 'Work created with AI tools is strictly prohibited and cannot be submitted in any portfolio section',
    distractors: [
      'AI-generated 3-D renders may fill up to half of the Sustained Investigation if labeled politely',
      'AI-sculpted STL files are allowed in Selected Works as long as the student prints them at school',
      'AI tools are encouraged for writing all 1,200 characters of Sustained Investigation evidence',
    ],
    rationale: 'College Board strictly prohibits using AI tools at any stage of creating AP Art and Design portfolio imagery, 3-D forms, or written responses; every aspect must represent authentic student authorship.',
    wrongReasons: [
      'Zero AI-generated imagery is allowed in Sustained Investigation or Selected Works, even if disclosed.',
      'Printing an AI-generated 3-D mesh fails student-authorship rules because the student did not design the form.',
      'Student written evidence must also be independently authored without generative AI drafting.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'skill-3', difficulty: 'medium', cognitiveProcess: 'evaluate',
    prompt: 'A student designs an original parametric interlocking vessel completely from scratch in CAD software, 3-D prints a master mold, casts slip-clay porcelain vessels, and hand-carves/glazes each form. Is this acceptable in AP 3-D?',
    answer: 'Yes; the student authored the original 3-D geometry and integrated digital fabrication with craft',
    distractors: [
      'No; any computer-assisted modeling or 3-D printing automatically disqualifies an AP 3-D work',
      'No; slip-casting porcelain is prohibited whenever CAD software touched the design stage',
      'Yes, but only if the student hides the 3-D printing step from the Processes metadata field',
    ],
    rationale: 'CAD modeling, laser cutting, and 3-D printing are legitimate contemporary 3-D studio tools whenever the student originates the 3-D form themselves and lists processes transparently.',
    wrongReasons: [
      'Contemporary digital fabrication authored by the student is welcomed in AP 3-D Art and Design.',
      'Integrating digital master-mold creation with traditional porcelain slip-casting exemplifies hybrid craft synthesis.',
      'Accurate, transparent Processes metadata ("CAD-modeled, 3-D printed master, slip-cast porcelain, carved") strengthens credibility.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'skill-3', difficulty: 'medium', cognitiveProcess: 'evaluate',
    prompt: 'Which action represents unacceptable plagiarism in an AP 3-D Art and Design portfolio?',
    answer: 'Downloading a free online 3-D mesh sculpted by another artist, printing it unchanged, and glazing it',
    distractors: [
      'Observing a museum exhibition of Henry Moore\'s voids to inspire original abstract plaster carvings',
      'Using standard commercial raw stoneware clay purchased from a ceramic supply store',
      'Measuring a public neighborhood pavilion to inform an original student-designed shade canopy',
    ],
    rationale: 'Printing a pre-made online 3-D mesh copies another creator\'s sculptural geometry verbatim; student authorship requires designing and constructing the actual 3-D form independently.',
    wrongReasons: [
      'Studying historical sculptural concepts like interior voids to spark original student carving is valid visual research.',
      'Raw studio materials like bagged stoneware clay, lumber, and sheet copper are standard art supplies, not pre-made sculptures.',
      'Direct field measurements informing an original architectural proposal represent model primary research.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'skill-3', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'A student\'s parent is a professional welder who fabricates and welds 90% of a large steel sculpture while the student sketches the rough idea and sprays clear coat afterward. Why does this violate AP portfolio ethics?',
    answer: 'Portfolio works must be executed primarily by the student\'s own hands and studio decisions',
    distractors: [
      'Steel welding is disallowed for high school students under all circumstances',
      'Parents are never permitted to transport finished sculptures to exhibitions',
      'Clear coat spray sealers are forbidden on metal AP 3-D sculptures',
    ],
    rationale: 'While instructors and mentors provide safety supervision and technical demonstrations, the student must independently execute the sculptural making, joinery, and craft choices submitted for scoring.',
    wrongReasons: [
      'Supervised student welding is a well-established high school metal-sculpture process when the student executes the craft.',
      'Family logistical support like driving materials is harmless; the violation is another person fabricating the artwork itself.',
      'Protective clear matte or wax sealers are standard metalwork finishes when applied to student-made forms.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'skill-3', difficulty: 'foundation', cognitiveProcess: 'comprehend',
    prompt: 'Why does copying a trademarked anime figurine or superhero helmet in polymer clay generally fail AP 3-D Art and Design standards even if sculpted skillfully by hand?',
    answer: 'It copies pre-existing commercial character design instead of original form',
    distractors: [
      'Polymer clay is completely banned from AP 3-D Art and Design portfolios',
      'Figurative sculpture is discouraged in favor of strictly non-objective cubes',
      'Hand-sculpted details are worth fewer points than cast commercial molds',
    ],
    rationale: 'Even technical neatness cannot redeem direct fan-art replication of copyrighted commercial designs; AP 3-D scores original visual thinking, personal inquiry, and transformative form invention.',
    wrongReasons: [
      'Polymer clay is permitted when used creatively in original, high-craft sculptural works.',
      'Original figurative and anatomical sculpture thrives in AP 3-D when rooted in direct life observation and inquiry.',
      'Original hand-built craftsmanship vastly outperforms copying commercial character designs or hobby molds.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'skill-3', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: 'A student collaborates with two classmates on a giant school courtyard mural-and-bench installation. If the student wants to include part of it in their individual AP 3-D portfolio, what is the ethical standard?',
    answer: 'Submit only individual 3-D components conceived and fabricated solely by the student, clearly documented',
    distractors: [
      'Claim sole authorship of the entire three-student installation without mentioning collaborators',
      'Photograph a classmate\'s carved wooden bench because it matches the student\'s color scheme',
      'Hide collaboration by cropping out the school courtyard and altering the lighting',
    ],
    rationale: 'AP portfolios assess individual student mastery; only original three-dimensional components independently designed and built by the submitting student may represent their personal work.',
    wrongReasons: [
      'Claiming credit for collaborators\' physical fabrication misrepresents individual authorship.',
      'Submitting a classmate\'s sculpture as one\'s own is direct academic and artistic dishonesty.',
      'Deceptive cropping cannot turn collaborative or classmate-made fabrication into solo student craft.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'skill-1', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'How does maintaining dated process photographs (wire armature, clay rough-in, leather-hard carving, glaze test, finished work) protect a student\'s ethical integrity?',
    answer: 'Progressive in-studio stages supply transparent proof of authentic hands-on student authorship',
    distractors: [
      'Dated snapshots automatically exempt the student from submitting Selected Works',
      'Process photos allow the student to submit purchased craft kits ethically',
      'Studio snapshots replace the need to write <=1,200 characters of written evidence',
    ],
    rationale: 'Documenting physical evolution from rough sketches and armatures to finished craft both strengthens Sustained Investigation scoring and verifies genuine student creation.',
    wrongReasons: [
      'Every AP 3-D portfolio still requires both Sustained Investigation (15 images) and Selected Works (10 images).',
      'Photographing a purchased commercial kit at different assembly steps still fails originality standards.',
      'Written evidence remains a mandatory part of Sustained Investigation alongside visual process images.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'skill-3', difficulty: 'challenge', cognitiveProcess: 'analyze',
    prompt: 'When does incorporating a public-domain historical motif—such as a classical Doric fluted column segment—into a contemporary 3-D sculpture count as transformative originality?',
    answer: 'When reimagined in new material, scale, void, and conceptual inquiry expressing the student\'s own voice',
    distractors: [
      'When buying a foam lawn-ornament column from a garden center and setting it on grass',
      'When replicating a textbook Doric temple elevation verbatim with zero personal transformation',
      'When spraying gold glitter over a plastic wedding cake pillar unchanged',
    ],
    rationale: 'Re-engineering classical fluting in fragile pierced translucent porcelain or suspended tensioned timber to explore architectural impermanence transforms historical reference into original contemporary sculpture.',
    wrongReasons: [
      'Setting a store-bought garden-center foam pillar on grass involves zero student fabrication or transformation.',
      'Verbatim mechanical copying lacks personal inquiry and transformative spatial reinterpretation.',
      'Decorating an unmodified plastic cake pillar with glitter fails both craftsmanship and originality.',
    ],
  },
];

module.exports = { ART_3D_ITEMS_U3_U4 };
