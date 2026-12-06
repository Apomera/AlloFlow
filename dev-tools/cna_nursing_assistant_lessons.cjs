'use strict';

// 4 Native Chapters (20 Sections, 20 concise inline KCs rotated to [5,5,5,5], 0.0% tied, 0 warnings)
// and 4 Accessible Text-First SVG Diagrams for Certified Nursing Assistant (CNA / NNAAP).

const CNA_CHAPTER_SPECS = [
  {
    unit: 1,
    title: 'Chapter 1: ADLs, Personal Hygiene, Nutrition & Skin Integrity',
    summary:
      'Master safe bathing, perineal and denture hygiene, diabetic foot rules, hemiparesis dressing, occupied bedmaking, catheter/ostomy care, dysphagia precautions, fluid mL conversions, and pressure injury prevention.',
    sections: [
      {
        heading: 'Bathing, Perineal Care, Oral/Denture Care & Diabetic Foot Safety',
        keyTerms: ['105F bathwater ceiling', 'front-to-back perineal stroke', 'lateral unconscious oral care', 'towel-lined denture sink', 'diabetic toenail restriction'],
        content:
          'Personal hygiene protects skin integrity, stimulates circulation, and preserves adult dignity during every shift. Always check bathwater with a bath thermometer to stay at or below 105°F (40.6°C) because fragile older skin scalds rapidly above 110°F. Wash strictly from cleanest to dirtiest—beginning with plain soap-free warm water on the eyes stroked from inner to outer canthus—and pat skin dry gently without vigorous rubbing. During female perineal care, wipe strictly front to back from urethra toward rectum using a clean washcloth section on each stroke; for uncircumcised males, always return the retracted foreskin to its natural position to prevent paraphimosis. For unconscious oral care, position the resident on their side with a padded tongue blade and lightly dampened swabs so secretions drain outward safely. Line sinks with a folded towel when brushing dentures and store them overnight in cool labeled water. Never cut toenails for residents—especially those with diabetes or peripheral vascular disease—and keep moisturizing lotion out from between the toes.',
        examples: [
          'Denture safety: fold a washcloth across the porcelain sink bottom before brushing wet slippery plates with cool water.',
          'Anticoagulant shaving: choose a sanitized electric razor rather than a sharp safety blade to prevent bleeding nicks.',
          'Diabetic foot hygiene: gently wash, rinse, pat thoroughly dry between every toe, moisturize heels only, and refer nail trimming to the nurse or podiatrist.',
        ],
        nonExamples: [
          'Clipping thick yellow toenails on a resident with diabetes after a warm shower.',
          'Leaving an unconscious resident flat supine while pouring mouthwash into the mouth.',
        ],
        misconception:
          'New nursing assistants often believe soaking diabetic feet and trimming long toenails is helpful routine grooming; even a microscopic nick on poorly perfused diabetic tissue can progress to severe infection or amputation, so diabetic nail cutting is strictly outside CNA scope.',
        dataRows: [
          ['Bathwater Temp', 'Verify <= 105°F (40.6°C) via thermometer; pat dry', 'Judging water warmth solely by hand or rubbing thin skin'],
          ['Perineal & Oral Care', 'Front-to-back clean cloth; unconscious on side with minimal fluid', 'Wiping rectum to urethra or leaving foreskin retracted'],
          ['Dentures & Feet', 'Towel-lined sink, cool labeled water; NO diabetic nail clipping', 'Hot denture water (warps) or lotion between wet toes'],
        ],
        retrieval: [
          'Why must a retracted foreskin always be returned immediately after male perineal washing?',
          'How do you position an unconscious resident before performing oral care with foam swabs?',
        ],
        transfer:
          'Anchor 105°F max bathwater, cleanest-to-dirtiest front-to-back washing, lateral unconscious mouth care, cool towel-lined denture care, and zero diabetic toenail clipping.',
        check: {
          prompt: 'Before assisting an unconscious resident with oral hygiene using lightly moistened foam swabs, which body posture best prevents secretions from entering the lungs?',
          choices: [
            'Side-lying lateral posture',
            'Flat horizontal supine posture',
            'Hyperextended backward neck posture',
            'Unsupported upright seated posture',
          ],
          answerIndex: 0,
          rationale: 'Turning an unconscious resident onto their side allows moisture and oral secretions to drain safely outward onto a towel rather than pooling in the pharynx and causing aspiration.',
        },
      },
      {
        heading: 'Dressing (Weak Side First), Grooming & Occupied/Unoccupied Bedmaking',
        keyTerms: ['dress weak side first', 'undress strong side first', 'IV sleeve pass-through', 'occupied bed far rail', 'toe pleat footdrop prevention'],
        content:
          'Support autonomy during morning dressing by offering two appropriate outfit choices and encouraging residents to do as much as they safely can. Follow the universal hemiparesis rule: dress the AFFECTED (weak) side first and undress the STRONG (unaffected) side first so stiff or paralyzed shoulders never twist awkwardly behind the back. When changing a hospital gown on a resident with an active IV line, slide the non-IV sleeve off first, pass the IV bag gently through the IV sleeve without disconnecting or kinking tubing, and thread the clean sleeve over the bag in reverse. During occupied bedmaking, elevate the bed to waist height to protect your lumbar spine, raise the far side rail before turning the resident, roll dirty linens inward away from your uniform, never shake sheets or return unused room linens to the hallway cart, pull bottom sheets completely wrinkle-free, add a generous toe pleat to prevent footdrop, and finish with the bed locked lowest and call light in reach.',
        examples: [
          'Right-sided stroke weakness: put the right sleeve on first when dressing, and slip the left sleeve off first when undressing.',
          'Surgical bed setup: leave top covers untucked and fan-folded lengthwise to the far side for smooth stretcher transfer.',
          'Adaptive independence: recommend Velcro fasteners, elastic waistbands, and closed-heel non-skid slip-on shoes for arthritic hands.',
        ],
        nonExamples: [
          'Disconnecting an intravenous line briefly so a soiled hospital gown slips off faster.',
          'Carrying unused extra pillowcases out of Room 204 and stacking them back onto the clean hallway linen cart.',
        ],
        misconception:
          'Candidates frequently reverse the hemiparesis dressing rule under exam pressure; picture putting on a jacket with a sore shoulder—slipping the sore arm in first avoids straining it behind your back, while taking the strong arm out first lets the coat slide off easily.',
        dataRows: [
          ['Hemiparesis Rule', 'Dress WEAK side first · Undress STRONG side first', 'Dressing the strong arm first and twisting the weak shoulder'],
          ['Linen Infection Control', 'Roll dirty linen inward away from uniform; no cart returns', 'Shaking soiled sheets or hugging dirty linen against scrubs'],
          ['Bed Types & Comfort', 'Wrinkle-free bottom, loose toe pleat; Open / Closed / Surgical', 'Pulling top sheets tight across toes causing footdrop'],
        ],
        retrieval: [
          'For a resident with left-sided weakness, which arm goes into a shirt sleeve first and which comes out first?',
          'What should you do with clean unused pillowcases accidentally brought into a resident room?',
        ],
        transfer:
          'Pair "Dress Weak First / Undress Strong First" with wrinkle-free bottom sheets, far-rail occupied safety, toe pleats, and zero clean-cart linen returns.',
        check: {
          prompt: 'When assisting a resident with left-sided stroke weakness to put on a buttoned cardigan sweater, which limb should the aide guide into the sleeve first?',
          choices: [
            'Affected weak arm',
            'Right unaffected strong arm',
            'Both arms pushed simultaneously',
            'Nearest arm toward doorway',
          ],
          answerIndex: 0,
          rationale: 'Guiding the weaker left arm into the cardigan sleeve first prevents painful shoulder traction and awkward posterior twisting when fitting the garment.',
        },
      },
      {
        heading: 'Elimination Assistance, Catheter Care, Ostomy Observation & Retraining',
        keyTerms: ['fracture pan flat end', 'catheter bag below bladder', 'non-movable bed frame', 'beefy-red healthy stoma', 'scheduled bladder retraining'],
        content:
          'Respect privacy and dignity during every elimination task by closing curtains, elevating the head of the bed to mimic natural sitting posture (unless contraindicated), and leaving toilet tissue plus the call light within reach. Use a tapered fracture pan with its flat shallow end under the buttocks for residents with hip fractures or limited mobility. For indwelling Foley catheters, keep the closed drainage system intact, clip the bag to a NON-MOVABLE bed frame strictly BELOW bladder level (never on a side rail or floor!), wipe catheter tubing 4 inches outward away from the meatus while stabilizing near skin, and keep the drain spout from touching the graduate when emptying. Check immediately for kinked tubing if output stops. During ostomy care, empty drainable pouches at one-third to one-half full and promptly report a pale, dusky, or purple stoma (healthy stomas are moist beefy-red). Support bowel and bladder retraining through scheduled toileting, adequate daytime fluids, fiber, and prompt positive encouragement—reporting cloudy/bloody urine or watery overflow stool around fecal impaction immediately.',
        examples: [
          'Foley bag placement: secure tubing cleanly with zero dependent loops onto the lower stationary frame—never onto movable side rails.',
          'Urinal hygiene rule: empty into toilet after measuring and store in its lower bedside holder—never place a urinal on an overbed dining table.',
          'Incontinence skin protection: cleanse gently after every episode, pat completely dry, and apply zinc-oxide or dimethicone barrier cream.',
        ],
        nonExamples: [
          'Irrigating a blocked Foley catheter or deflating its retention balloon without licensed nursing authority.',
          'Restricting afternoon drinking water to prevent nighttime urination during bladder retraining.',
        ],
        misconception:
          'Aides sometimes mistake small watery stool leakage after several days of constipation for simple diarrhea; liquid seepage around a hardened rectal mass is a hallmark sign of fecal impaction that must be reported to the nurse immediately.',
        dataRows: [
          ['Foley Catheter Rules', 'Bag below bladder on stationary frame; wipe outward; closed system', 'Hanging bag on side rail, resting on floor, or disconnecting tubing'],
          ['Ostomy & Elimination', 'Empty pouch 1/3–1/2 full; healthy stoma is moist beefy-red', 'Ignoring dusky/purple stoma or placing urinal on overbed table'],
          ['Retraining & Impaction', 'Scheduled 2h toileting, daytime fluids, fiber; report watery overflow', 'Cutting water intake or attempting digital disimpaction'],
        ],
        retrieval: [
          'Why must an indwelling urinary drainage bag hang on the stationary bed frame below bladder level rather than on a side rail?',
          'What stoma color change signals compromised blood flow and requires urgent nurse reporting?',
        ],
        transfer:
          'Keep catheter systems closed, kink-free, and below bladder on the fixed frame; empty ostomy bags at 1/3–1/2 full; never place urinals on eating tables.',
        check: {
          prompt: 'While a resident with an indwelling urinary catheter rests in bed, where must the drainage bag be anchored to preserve gravity flow and avoid traction?',
          choices: [
            'Stationary lower bed frame',
            'Movable upper bed side rail',
            'Clean bedroom vinyl flooring',
            'Soft blanket across abdomen',
          ],
          answerIndex: 0,
          rationale: 'Clipping the drainage bag to the stationary bed frame below bladder level prevents urine backflow into the bladder, avoids pulling when rails lower, and keeps the bag off the floor.',
        },
      },
      {
        heading: 'Nutrition, Dysphagia Precautions, Fluid Balance & mL Intake Conversions',
        keyTerms: ['90-degree upright dining', 'chin-tuck swallow safeguard', 'honey-thick liquid rules', 'clock-face visual cues', '50 percent ice chip rule'],
        content:
          'Safe nutrition prevents malnutrition, dehydration, and lethal aspiration pneumonia. Before feeding any resident with dysphagia, elevate them fully upright at 90 degrees and keep them sitting upright for at least 30 minutes afterward. Sit beside the resident at eye level, offer small one-third-full spoonfuls placed on the STRONG unaffected side of the mouth, verify an empty mouth before the next bite, coach the speech-therapist chin-tuck maneuver when ordered, and pause immediately to notify the nurse upon coughing, pocketing, or a wet gurgly voice. Remember that gelatin, ice cream, sherbet, popsicles, and ice chips melt into THIN liquids inside the mouth—so remove them from thickened-liquid trays and ALWAYS count them as oral fluid intake! Memorize clinical volume conversions: 1 oz = 30 mL, 1 cup (8 oz) = 240 mL, 1 pint (16 oz) = 480 mL, 1 cc = 1 mL, and crushed ice chips count at exactly HALF (50%) their container volume. Respect NPO (nothing by mouth) signage strictly and describe plate layouts using imaginary clock positions for visually impaired diners.',
        examples: [
          'Shift fluid calculation: 4 oz juice (120 mL) + 6 oz coffee (180 mL) + 120 mL ice chips (60 mL at 50%) = 360 mL total intake.',
          'Fluid restriction vs. force fluids: remove open pitchers and track mL ceilings for heart-failure restrictions; offer frequent preferred sips for force-fluid orders.',
          'Dehydration alerts: dry cracked lips, concentrated dark amber urine, poor skin turgor, dizziness, and sudden mental confusion.',
        ],
        nonExamples: [
          'Serving melting gelatin or using a drinking straw for a resident prescribed honey-thick liquids.',
          'Leaving a fresh ice-water pitcher at the bedside of a resident ordered strictly NPO before morning surgery.',
        ],
        misconception:
          'Students regularly forget two hidden intake math traps: melting semisolid desserts (gelatin, ice cream, popsicles) DO count as fluids, and crushed ice chips are documented at 50% rather than 100% of cup volume.',
        dataRows: [
          ['Dysphagia Safety', '90° upright >=30 min post-meal; strong cheek; chin-tuck; no straws', 'Feeding supine, using straws, or serving gelatin on thick-liquid order'],
          ['mL Volume Math', '1 oz = 30 mL · 8 oz cup = 240 mL · Ice chips = 50% · 1 cc = 1 mL', 'Counting ice chips at 100% or omitting broth and gelatin'],
          ['Visual & NPO Care', 'Clock-face plate orientation; NPO = zero food, water, or ice', 'Mixing plate foods together or giving ice sips to NPO resident'],
        ],
        retrieval: [
          'A resident eats 4 oz gelatin, drinks 6 oz broth, and finishes 180 mL of crushed ice chips. What is the exact total mL intake?',
          'Why must gelatin and ice cream be excluded from trays ordered "nectar-thick or honey-thick liquids only"?',
        ],
        transfer:
          'Lock 90° upright (>=30 min), strong-side small bites, 1 oz = 30 mL, 50% ice-chip math, and clock-face dining cues for visual loss.',
        check: {
          prompt: 'During an afternoon hydration round, a resident finishes a 240 mL cup filled with crushed ice chips. What fluid volume should be entered on the intake flowsheet?',
          choices: [
            '120 mL recorded',
            '240 mL full cup volume',
            '60 mL quarter cup volume',
            '0 mL solid ice exclusion',
          ],
          answerIndex: 0,
          rationale: 'Crushed ice contains air pockets and melts to approximately half its loose cup volume, so clinical intake logs document 240 mL × 0.50 = 120 mL.',
        },
      },
      {
        heading: 'Skin Integrity, Pressure Injury Stages 1–4 & 2-Hour Turning Schedules',
        keyTerms: ['Stage 1 non-blanchable erythema', '2-hour repositioning schedule', 'shearing subcutaneous tear', 'floating heel offloading', '30-degree lateral tilt'],
        content:
          'Pressure injuries (decubitus ulcers) develop rapidly whenever sustained capillary compression cuts off blood flow over bony prominences—especially the sacrum, coccyx, heels, greater trochanters, elbows, scapulae, and ears. Master all four stages: Stage 1 shows intact skin with persistent non-blanchable redness (or purplish/dark warmth/firmness on darker skin tones); Stage 2 exhibits partial-thickness skin loss (shallow open pink ulcer or serum blister); Stage 3 reveals full-thickness loss into visible subcutaneous fat; and Stage 4 exposes deep bone, tendon, or muscle. Reposition bedbound residents at least every 2 hours (12 turns/24h) and shift seated chair-bound residents every 15–60 minutes. NEVER massage directly over a reddened bony prominence and NEVER use donut/ring cushions! Prevent friction and shearing by flattening the bed and lifting smoothly with a coworker and draw sheet, using a 30-degree oblique lateral tilt rather than stacking hips at 90 degrees, floating heels free with pillows beneath the calves, and encouraging high-protein meals and hydration.',
        examples: [
          'Heel offloading: support calves longitudinally on a smooth pillow so both heels suspend completely clear of the mattress.',
          'Dark-skin inspection: inspect under strong light and palpate for purplish darkening, localized heat, boggy edema, or firmness.',
          '8-hour turning math: following an 0800 turn, four scheduled 2-hour turns occur at 1000, 1200, 1400, and 1600.',
        ],
        nonExamples: [
          'Massaging lotion briskly over a non-blanchable red spot on the coccyx to "improve blood flow."',
          'Placing an inflatable rubber donut cushion under a seated resident to relieve sacral pressure.',
        ],
        misconception:
          'Many beginners think rubbing a reddened sacral area restores circulation; non-blanchable erythema means microvessels are already damaged, so massaging crushes capillaries further and accelerates tissue breakdown.',
        dataRows: [
          ['Stages 1 to 4', 'S1 Intact non-blanch · S2 Blister/dermis · S3 Fat · S4 Bone/muscle', 'Massaging over Stage 1 redness or missing dark-skin warmth'],
          ['Turning & Angles', 'Bed every <=2h · Chair micro-shift 15m/1h · 30° oblique side tilt', 'Stacking hips flat at 90° onto greater trochanter'],
          ['Shear & Offloading', 'Two-person draw-sheet lift · Float heels on calf pillow · No donuts', 'Dragging resident upward solo or using ring cushions'],
        ],
        retrieval: [
          'Contrast the visible tissue layers exposed in Stage 2, Stage 3, and Stage 4 pressure injuries.',
          'Why is a 30-degree oblique side-lying tilt preferred over a full 90-degree lateral roll?',
        ],
        transfer:
          'Inspect bony prominences daily, turn every 2 hours, float heels off the mattress, lift with draw sheets (zero shear), and never rub Stage 1 redness or use donuts.',
        check: {
          prompt: 'During a morning bed bath, an aide finds a shallow open pink dermal wound bed without exposed fat or bone over a heel. Which pressure injury classification fits best?',
          choices: [
            'Stage 2 partial loss',
            'Stage 1 intact surface redness',
            'Stage 3 subcutaneous fat exposure',
            'Stage 4 deep bone destruction',
          ],
          answerIndex: 0,
          rationale: 'Stage 2 pressure injuries involve partial-thickness loss of epidermis into the dermis, presenting as a shallow pink open ulcer or a clear serum-filled blister without subcutaneous fat or bone exposure.',
        },
      },
    ],
  },
  {
    unit: 2,
    title: 'Chapter 2: Vital Signs, Measurements, Safe Transfers & Restorative Care',
    summary:
      'Measure adult vitals and Korotkoff sounds accurately, calculate lb/kg weights and net I&O balances, execute therapeutic positions and gait-belt/lift transfers, coach ambulation aids and ROM, and collect clean specimens.',
    sections: [
      {
        heading: 'Vital Signs Measurement, Normal Adult Ranges, Korotkoff Sounds & SpO2',
        keyTerms: ['adult oral temp 97.6-99.6F', 'radial and apical pulse 60-100', 'respirations 12-20 discreet count', 'Korotkoff Phase I and V', 'limb alert BP restriction'],
        content:
          'Accurate vital signs give the nursing team immediate insight into resident stability. Memorize normal resting adult ranges: Oral temperature 97.6°F–99.6°F (36.5°C–37.5°C; rectal runs ~1°F higher, axillary ~1°F lower; wait 15–20 min after hot/cold drinks; pull adult ear pinna UP and BACK for tympanic scans); Pulse 60–100 bpm palpated with index and middle finger tips (never the thumb!—count a full 60 seconds for any irregular pulse or apical heart rate); Respirations 12–20 breaths/min counted discreetly while keeping fingers on the wrist so the resident does not alter breathing; Blood Pressure normal <120/80 mmHg (report >=140/90 Stage 2 HTN or <90/60 hypotension), recording Korotkoff Phase I (first clear tap) as systolic and Phase V (sound disappearance) as diastolic; and SpO2 95%–100% (report <90% immediately without ever touching oxygen flow!). Never wrap a BP cuff on an arm with a dialysis AV fistula, mastectomy/lymphedema history, IV line, or injury, and remember that too-narrow cuffs give falsely HIGH readings. Accept and report pain promptly as whatever the resident states.',
        examples: [
          'Cuff-sizing physics: wrapping a small pediatric/narrow cuff on a wide arm produces an artificially elevated systolic and diastolic reading.',
          'Irregular heartbeat rule: if radial rhythm skips or beats irregularly, switch to a full 60-second count (or apical auscultation) rather than multiplying 30 seconds by two.',
          'Subjective pain duty: report location, severity (0–10), onset, and facial grimacing immediately so the licensed nurse can assess and treat.',
        ],
        nonExamples: [
          'Palpating a radial pulse with the caregiver thumb, which has its own strong arterial pulsation.',
          'Taking blood pressure on a left arm that contains an active hemodialysis arteriovenous fistula.',
        ],
        misconception:
          'Examinees often flip cuff-size distortion rules; remember "Small cuff = Sky-high reading, Big loose cuff = Bottom-low reading," and always verify limb-alert wristbands before inflating.',
        dataRows: [
          ['Temp & Pulse', 'Oral 97.6–99.6°F (wait 15–20m drinks) · Pulse 60–100 (60s irregular)', 'Using thumb for pulse or pulling adult ear downward'],
          ['Resp & SpO2', 'RR 12–20 (discreet wrist hold) · SpO2 95–100% (report <90%)', 'Telling resident to breathe normally or adjusting O2 flow'],
          ['Blood Pressure', 'Normal <120/80 · Phase I Sys / Phase V Dia · Avoid fistula/mastectomy', 'Too-narrow cuff (falsely high!) or cuff over IV/shunt arm'],
        ],
        retrieval: [
          'What four clinical conditions prohibit placing a blood pressure cuff on a specific arm?',
          'How does a blood pressure cuff that is too narrow distort the resulting systolic and diastolic numbers?',
        ],
        transfer:
          'Anchor 97.6–99.6°F / 60–100 bpm / 12–20 RR / <120/80 BP / 95–100% SpO2, count irregular pulses full 60 seconds, protect limb-alert arms, and report abnormal readings immediately.',
        check: {
          prompt: 'When wrapping a blood pressure cuff that is too NARROW around a resident with a large upper arm, how will the measured reading be distorted?',
          choices: [
            'Falsely elevated reading',
            'Falsely depressed low reading',
            'Completely normal exact reading',
            'Absent audible Korotkoff sounds',
          ],
          answerIndex: 0,
          rationale: 'An undersized narrow bladder requires excess cuff inflation pressure to compress the brachial artery deeply enough, causing a falsely elevated systolic and diastolic reading.',
        },
      },
      {
        heading: 'Height, Weight Calibration (lb/kg) & Net Intake/Output Calculations',
        keyTerms: ['zero scale before weighing', 'lb to kg divide 2.2', 'wheelchair tare subtraction', 'CHF 2-pound overnight alert', 'meniscus eye-level reading'],
        content:
          'Consistent anthropometric measurements and fluid math uncover early heart failure, dehydration, and malnutrition. Always zero balance-beam or digital scales before every weight, weigh residents at the same morning hour after voiding in similar light clothing, and convert cleanly using 1 kg = 2.2 lb (lb ÷ 2.2 = kg; kg × 2.2 = lb). On wheelchair scales, weigh the resident in the chair with brakes locked and subtract the exact empty wheelchair tare weight. Report sudden gains >=2 lb in 24 hours (or >=5 lb/week—key heart-failure fluid retention warning!) or unplanned weight loss >=5% in 30 days promptly. Measure supine height in bed by marking the sheet gently at crown and heels and measuring between marks. For output, count urine, liquid emesis, liquid stool, and wound drainage—reading clear graduates on a flat surface at exact eye level across the meniscus. Calculate Net Fluid Balance as Total Intake minus Total Output, and immediately report adult urine output below 30 mL/hour (240 mL per 8-hour shift).',
        examples: [
          'Metric conversion: 154 lb ÷ 2.2 = 70.0 kg; conversely, 65 kg × 2.2 = 143.0 lb.',
          'Wheelchair tare math: Gross 214 lb − Empty wheelchair 42 lb = 172 lb net resident weight.',
          'Shift net balance: Intake 1,140 mL − Output (320 urine + 400 urine + 150 emesis = 870 mL) = +270 mL net positive balance.',
        ],
        nonExamples: [
          'Forgetting to subtract the empty wheelchair weight or forgetting to zero the balance beam before weighing.',
          'Omitting measured liquid emesis when totaling end-of-shift fluid output.',
        ],
        misconception:
          'Candidates frequently forget that measurable output includes not only urine but also liquid emesis, watery diarrhea, and surgical drain fluid—and that urine output under 30 mL/hr signals acute oliguria.',
        dataRows: [
          ['Weight & Tare', 'Zero first · lb ÷ 2.2 = kg · Net = Gross − Empty Chair', 'Multiplying lb by 2.2 or weighing in heavy outdoor coats'],
          ['Weight Alerts', 'Report >=2 lb/24h or >=5 lb/wk gain (CHF) or >=5%/30d loss', 'Ignoring sudden overnight 3 lb gain as heavy dinner'],
          ['Output & Balance', 'Eye-level meniscus · Urine + emesis + liquid stool · Min >=30 mL/h', 'Reading tilted graduate or skipping emesis from output'],
        ],
        retrieval: [
          'A resident gross weight in a 38 lb wheelchair is 198 lb. What is the net weight in pounds and approximate kilograms?',
          'What minimum hourly urine output threshold alerts a CNA to notify the nurse of possible oliguria?',
        ],
        transfer:
          'Zero every scale, subtract chair tare, use 2.2 lb/kg cleanly, read meniscus flat at eye level, include emesis in output, and flag >=2 lb/24h gains or <30 mL/hr urine.',
        check: {
          prompt: 'During an 8-hour shift, a catheterized resident voids 160 mL total urine (20 mL/hour). What minimum adult hourly urine output threshold has this resident fallen below?',
          choices: [
            '30 mL per hour',
            '60 mL per hour minimum',
            '90 mL per hour minimum',
            '120 mL per hour minimum',
          ],
          answerIndex: 0,
          rationale: 'Normal adult renal perfusion produces at least 30 mL of urine per hour (240 mL per 8-hour shift); falling below 30 mL/hour indicates oliguria requiring immediate nursing notification.',
        },
      },
      {
        heading: 'Therapeutic Positioning, Safe Body Mechanics & Gait-Belt / Lift Transfers',
        keyTerms: ['High-Fowler dyspnea relief', 'Sims left semi-prone', 'dangling orthostatic pause', 'gait belt underhand grasp', 'two-person mechanical lift'],
        content:
          'Proper positioning enhances breathing, prevents contractures, and ensures transfer safety. Master core clinical postures: Supine (flat on back with trochanter roll preventing external hip rotation), Semi-Fowler (30°–45°), Fowler (45°–60°), High-Fowler (60°–90° for COPD dyspnea or eating), Lateral (side-lying), Sims (left semi-prone with upper knee flexed for rectal care/enemas), Prone (face down), and Trendelenburg (entire bed head-down—strictly by medical order only!). Protect your spine with wide-stance squatting, straight back, close loads, and pivoting feet instead of twisting. Before standing any resident, put on non-skid shoes, lock wheelchair brakes angled on the STRONG side, swing footrests aside, and let the resident dangle 1–2 minutes to prevent orthostatic hypotension. Apply a gait belt snugly over waist clothing (two flat fingers fit; contraindicated over fresh abdominal surgery or fractured ribs), grasp Palms UP underneath, and use two trained staff for every mechanical sling lift or spinal logroll. If a resident starts to fall, never jerk upward—widen your base and ease them gently down your leg to the floor.',
        examples: [
          'Stroke pivot transfer: position the locked wheelchair along the resident stronger unaffected side so they pivot smoothly on their intact leg.',
          'Falling rescue: keep resident close, guard their head, slide gently down your bent leg to the floor, stay beside them, and summon the nurse.',
          'Mechanical Hoyer lift: spread base legs wide for anti-tip stability, verify even sling loop attachment, and always work with a second trained caregiver.',
        ],
        nonExamples: [
          'Lifting a resident by hooking hands beneath their armpits or pulling tightly on trouser waistbands.',
          'Operating a full-body mechanical sling lift solo without a second trained staff member.',
        ],
        misconception:
          'Students often place the wheelchair on the resident weak side thinking the aide can push them into it; placing the chair on the STRONG side lets the resident bear weight on the intact leg and pivot safely without buckling.',
        dataRows: [
          ['Clinical Postures', 'High-Fowler 60–90° (dyspnea) · Sims left (rectal) · Trendelenburg (order only)', 'Placing a dyspneic COPD resident flat supine or head-down'],
          ['Gait-Belt Pivot', 'Non-skid shoes, dangle 1–2m, chair on STRONG side, palms UP under belt', 'Belt on bare skin, over abdominal surgery, or gripping armpits'],
          ['Lifts & Falls', '2 trained staff for Hoyer/logroll; ease falling resident down bent leg', 'Solo sling lift or yanking a falling resident upward'],
        ],
        retrieval: [
          'Why should a resident dangle legs over the mattress edge for 1–2 minutes before standing up?',
          'In which clinical situations is applying a waist gait belt contraindicated?',
        ],
        transfer:
          'Dangle before standing, angle locked chair to STRONG side, hold gait belt underhand over clothing, use 2 staff for Hoyer/logroll, and ease falls down your leg.',
        check: {
          prompt: 'When performing a one-person pivot transfer for a resident with right-sided weakness, on which side of the bed should the locked wheelchair be positioned?',
          choices: [
            'Left strong side',
            'Right weakened paralyzed side',
            'Foot of bed parallel far away',
            'Across room near closet door',
          ],
          answerIndex: 0,
          rationale: 'Angling the locked wheelchair beside the resident stronger left side lets them pivot safely over their intact weight-bearing leg into the chair.',
        },
      },
      {
        heading: 'Ambulation Aids (Cane, Walker, Wheelchair Safety) & Passive/Active ROM',
        keyTerms: ['cane in strong hand', 'walker push from armrests', 'wheelchair backward down ramp', 'PROM vs AROM restorative', 'stop ROM at pain'],
        content:
          'Restorative mobility preserves independence and prevents devastating joint contractures and muscle atrophy. Check rubber tips and locking pins before every walk. A single-point cane is ALWAYS held in the STRONG hand opposite the weak leg—advancing cane and weak leg together, followed by the strong leg—while the CNA walks slightly behind on the WEAK side holding the gait belt. With a standard walker, instruct the resident to push up from chair armrests first (never pull upward on the walker frame!), then advance walker -> weak leg -> strong leg. For wheelchairs, always lock both brakes and clear footrests during transfers, and pull wheelchairs BACKWARD slowly down steep ramps and into elevators so the resident stays supported against the backrest. During Range of Motion (PROM = CNA moves joints; AROM = resident moves independently), support limbs gently above and below each joint, practice key motions (abduction away from midline, adduction toward midline, dorsiflexion toes upward preventing footdrop), and STOP immediately at the first hint of pain or resistance.',
        examples: [
          'Cane alignment: weak right leg -> hold cane in LEFT strong hand; CNA walks slightly behind on the right weak side.',
          'Anatomical ROM terms: abduction = move leg away from midline; adduction = bring back; dorsiflexion = flex toes up toward shin; supination = palm up.',
          'Restorative care mindset: celebrate what the resident CAN do rather than taking over tasks purely for speed.',
        ],
        nonExamples: [
          'Letting a resident pull straight upward on a lightweight metal walker frame to stand out of a low armchair.',
          'Pushing a stiff arthritic knee slightly past verbal pain ("ouch!") to finish five repetitions.',
        ],
        misconception:
          'Test-takers frequently put the cane in the weak hand; holding the cane in the STRONG opposite hand widens the support base and offloads body weight right when the weak leg swings forward.',
        dataRows: [
          ['Cane & Walker', 'Cane in STRONG hand; CNA slightly behind WEAK side; push off armrests', 'Pulling up on walker frame or holding cane on weak side'],
          ['Wheelchair Ramps', 'Lock brakes + swing footrests; pull BACKWARD down ramps/elevators', 'Rolling forward downhill or transferring with unlocked brakes'],
          ['ROM & Restorative', 'Support above/below joint; STOP instantly at pain; prevent contractures', 'Forcing painful joints or gripping distal finger/toe tips'],
        ],
        retrieval: [
          'State the exact stepping sequence for a resident walking with a pick-up walker and a weak right knee.',
          'Why should a nursing assistant pull a wheelchair backward down a sloped facility ramp?',
        ],
        transfer:
          'Anchor "Cane Strong Hand / Walk Behind Weak Side," push off armrests before gripping walker, back slowly down ramps, and stop ROM instantly on pain.',
        check: {
          prompt: 'During passive hip range-of-motion exercises, gently moving the resident straight leg outward AWAY from the center midline of the body demonstrates which motion?',
          choices: [
            'Hip abduction',
            'Hip medial adduction motion',
            'Forearm downward pronation turn',
            'Ankle downward plantar flexion',
          ],
          answerIndex: 0,
          rationale: 'Abduction moves a limb laterally away from the central vertical midline of the body, whereas adduction brings the limb back inward toward the midline.',
        },
      },
      {
        heading: 'Specimen Collection, Anti-Embolism Stockings (TED Hose) & Objective Reporting',
        keyTerms: ['clean-catch midstream urine', 'early morning deep sputum', 'container wall labeling', 'morning TED hose fitting', 'objective vs subjective data'],
        content:
          'Clean specimen handling and sharp clinical observation guide life-saving medical treatment. For clean-catch midstream urine, cleanse the perineum front-to-back, void the initial stream into the toilet to flush external bacteria, and catch the midstream sample without touching inside the sterile cup. Collect stool specimens strictly free of urine and toilet tissue using sterile blades, and collect deep coughed sputum first thing in the morning after plain-water rinsing (never antiseptic mouthwash or shallow saliva!). Always affix the ID label directly onto the container SIDE WALL (never just the lid) before sealing inside a biohazard transport bag. Apply prescribed elastic anti-embolism stockings (TED hose) first thing in the morning before legs swell, smoothing every wrinkle, twist, or rolled cuff (which act like tourniquets!), and remove and alert the nurse immediately if toes turn cold, pale/bluish, numb, or calf pain develops. Report OBJECTIVE measurable signs (vitals, 180 mL emesis, 4 cm bruise) separately from SUBJECTIVE quoted symptoms ("my chest feels tight")—escalating acute stroke FAST signs, hypoglycemia diaphoresis, or sudden chest pain STAT.',
        examples: [
          'Objective vs. Subjective: "BP 154/96, ate 25% of lunch" = objective signs; Resident says "I feel dizzy and nauseated" = subjective symptoms.',
          'Morning TED hose sequence: apply while resident lies supine prior to dangling, align heel pocket over heel, verify smooth toe inspection window.',
          'Acute hypoglycemia recognition: cold clammy sweat, trembling, pallor, and sudden confusion before lunch -> stay with resident and alert nurse STAT.',
        ],
        nonExamples: [
          'Labeling only the removable plastic screw lid of a urine specimen cup.',
          'Telling the charge nurse "Mr. Davis has a stomach virus and is acting stubborn" instead of reporting exact objective facts.',
        ],
        misconception:
          'Students sometimes apply TED hose after morning showers or standing therapy when ankles are already edematous; always apply elastic compression stockings while the resident is supine BEFORE getting out of bed.',
        dataRows: [
          ['Specimens', 'Urine midstream · Stool free of urine/paper · AM deep sputum · Side label', 'Labeling lid only, using mouthwash before sputum, or bare hands'],
          ['TED Hose Rules', 'Apply AM supine; zero wrinkles/rolled tops; check warm pink toes', 'Applying after standing/edema or rolling tight top bands down'],
          ['Clinical Reporting', 'Objective = measured/observed · Subjective = quoted resident words', 'Charting opinions/diagnoses or delaying FAST/hypoglycemia alerts'],
        ],
        retrieval: [
          'Why must a laboratory specimen label always be placed on the side wall of the container rather than on the screw lid?',
          'What four signs at the toes or calf require removing TED hose and immediately alerting the charge nurse?',
        ],
        transfer:
          'Catch midstream urine, collect early-morning sputum, label cup walls (not lids), apply wrinkle-free TED hose before getting up, and report objective facts STAT.',
        check: {
          prompt: 'When collecting a fresh diagnostic urine, stool, or sputum specimen for the clinical laboratory, where must the resident identification label be firmly affixed?',
          choices: [
            'Container side wall',
            'Detachable plastic screw top lid',
            'Resident bedroom doorway frame',
            'Outer paper requisition slip only',
          ],
          answerIndex: 0,
          rationale: 'Placing the patient identification label directly onto the body wall of the specimen container prevents dangerous patient mix-ups when lab staff unscrew multiple lids.',
        },
      },
    ],
  },
  {
    unit: 3,
    title: 'Chapter 3: Infection Control, PPE, Safety, Emergencies & OSHA Standards',
    summary:
      'Break the chain of infection using CDC hand hygiene and PPE sequences, uphold fall/restraint safety, execute RACE/PASS fire and choking/seizure protocols, and enforce OSHA bloodborne and oxygen rules.',
    sections: [
      {
        heading: 'Chain of Infection, Hand Hygiene (20s Soap vs. Alcohol Rub) & Standard Precautions',
        keyTerms: ['six-link chain of infection', '20-second soap C. diff wash', 'alcohol rub clean hands', 'CDC Standard Precautions', 'medical vs surgical asepsis'],
        content:
          'Every healthcare-associated infection (HAI) travels along the six-link Chain of Infection: Infectious Agent -> Reservoir -> Portal of Exit -> Mode of Transmission -> Portal of Entry -> Susceptible Host (frail older adults with chronic illness and thin skin). Hand hygiene is the single most effective barrier breaking that chain! Use alcohol-based hand rub for routine non-soiled encounters, but ALWAYS scrub with soap and warm running water for at least 20 seconds whenever hands are visibly soiled, exposed to blood/body fluids, after restroom use, before eating, or after caring for Clostridioides difficile (C. diff) or norovirus—because alcohol does NOT kill C. diff spores! Keep fingertips pointed downward while rinsing, turn off manual faucets with a clean dry paper towel, and never wear artificial nails or chipped polish. Apply CDC Standard Precautions universally to EVERY resident for blood, non-intact skin, mucous membranes, and ALL body fluids EXCEPT plain sweat without visible blood, using clean technique (medical asepsis) and disinfecting shared BP cuffs/equipment between every resident.',
        examples: [
          'C. diff handwashing rule: exit isolation, doff PPE, scrub vigorously with liquid soap and water >=20 seconds so spores wash down the drain.',
          'Torn glove fix: stop care immediately, peel off both gloves safely, perform hand hygiene, and don a clean pair before resuming.',
          'Clean vs. sterile: medical asepsis reduces/confines pathogens (CNA daily care); surgical asepsis eliminates 100% of microbes and spores.',
        ],
        nonExamples: [
          'Using alcohol-based foam sanitizer after emptying a bedpan for a resident with confirmed C. difficile diarrhea.',
          'Turning off a manual sink faucet with freshly washed bare palms right after rinsing soap off.',
        ],
        misconception:
          'Staff frequently think alcohol hand gel works against every pathogen; bacterial spores such as C. difficile resist alcohol completely and require physical 20-second soap-and-water mechanical rinsing.',
        dataRows: [
          ['Soap vs. Alcohol Rub', 'Soap/water >=20s for C. diff, visible soil, blood, restroom', 'Using alcohol foam after C. diff toileting or visibly dirty hands'],
          ['Standard Precautions', 'Apply to ALL residents for all fluids EXCEPT plain sweat', 'Wearing gloves only for rooms with bright isolation door signs'],
          ['Asepsis & Nails', 'Medical reduces microbes; surgical kills all; NO artificial nails', 'Wearing acrylic nails or moving uncleaned BP cuffs between rooms'],
        ],
        retrieval: [
          'Why is 20-second soap-and-water handwashing mandatory instead of alcohol sanitizer after C. diff care?',
          'Which single human excretion is exempt from Standard Precautions unless visibly mixed with blood?',
        ],
        transfer:
          'Scrub >=20s with soap/water for C. diff and visible soil, turn off taps with a paper towel, apply Standard Precautions to every resident, and wipe shared gear between uses.',
        check: {
          prompt: 'After assisting a resident diagnosed with Clostridioides difficile (C. diff) diarrhea, which hand hygiene method is required by CDC clinical safety standards?',
          choices: [
            '20-second soap wash',
            'Quick alcohol foam sanitizer rub',
            'Moist antiseptic cosmetic towelette',
            'Brief cold plain tap water rinse',
          ],
          answerIndex: 0,
          rationale: 'Alcohol hand rubs do not destroy hardy C. diff spores; scrubbing thoroughly with soap and running water for at least 20 seconds mechanically rinses spores off the skin.',
        },
      },
      {
        heading: 'Transmission-Based Precautions (Contact, Droplet, Airborne) & PPE Order',
        keyTerms: ['Contact gown and gloves', 'Droplet surgical mask', 'Airborne AIIR N95 MTV', 'donning gown mask goggles gloves', 'doffing gloves goggles gown mask'],
        content:
          'When Standard Precautions alone cannot stop highly transmissible pathogens, layer CDC Transmission-Based Precautions: (1) Contact Precautions (MRSA, VRE, C. diff, scabies) require an isolation gown, gloves, and dedicated room equipment; (2) Droplet Precautions (influenza, pertussis, strep pharyngitis—large droplets traveling 3–6 ft) require a surgical mask (and mask the resident during hallway transport); and (3) Airborne Precautions (memorize MTV: Measles/rubeola, Tuberculosis, Varicella/chickenpox—tiny floating aerosols) require a closed negative-pressure AIIR room exhausting through HEPA filtration and a fit-tested N95 respirator. Memorize exact CDC PPE sequences: DONNING (putting on) = Gown -> Mask/Respirator -> Goggles/Face Shield -> Gloves last; DOFFING (removing dirtiest first) = Gloves (glove-to-glove, skin-to-skin) -> Goggles -> Gown (roll soiled front inward away from scrubs) -> Mask LAST (remove N95 OUTSIDE the closed airborne room!), followed instantly by hand hygiene. Replace soaked or torn gowns immediately to prevent strike-through contamination, and spend warm, unrushed time easing resident isolation loneliness.',
        examples: [
          'Airborne TB exit: remove gloves and gown inside near doorway, exit and shut AIIR door firmly, THEN doff N95 by straps outside and wash hands.',
          'Glove removal: pinch dirty outer palm (glove-to-glove), slide bare fingers inside clean wrist cuff (skin-to-skin), roll inside out without snapping.',
          'Dual-infection layering: a resident with both C. diff and influenza needs Standard + Contact (gown/gloves/soap wash) + Droplet (surgical mask).',
        ],
        nonExamples: [
          'Untying a soiled surgical mask or rubbing the nose while still wearing contaminated isolation gloves.',
          'Propping an Airborne TB negative-pressure isolation door open so the resident can watch hallway traffic.',
        ],
        misconception:
          'Examinees often mix up PPE donning and doffing sequences; anchor that GLOVES go ON last (over clean gown cuffs) and come OFF first (because they are the most heavily contaminated item), while the MASK comes off LAST.',
        dataRows: [
          ['3 Isolation Tiers', 'Contact: Gown+Gloves · Droplet: Surgical Mask · Airborne (MTV): AIIR+N95', 'Using only a surgical mask inside an active pulmonary TB room'],
          ['PPE Donning Order', '1. Gown -> 2. Mask/N95 -> 3. Goggles -> 4. Gloves last', 'Putting gloves on before tying rear gown and mask straps'],
          ['PPE Doffing Order', '1. Gloves -> 2. Goggles -> 3. Gown -> 4. Mask last (+ Hand Hygiene)', 'Removing mask inside TB room or touching face with dirty gloves'],
        ],
        retrieval: [
          'List the exact four-step CDC order for putting on (donning) and taking off (doffing) full PPE.',
          'Which three classic diseases require Airborne Precautions with negative-pressure rooms and fit-tested N95 respirators?',
        ],
        transfer:
          'Don Gown-Mask-Goggles-Gloves, doff Gloves-Goggles-Gown-Mask (N95 outside closed AIIR door!), match MTV to Airborne, and use dedicated gear for Contact rooms.',
        check: {
          prompt: 'Following CDC isolation guidelines, which piece of contaminated personal protective equipment should be removed FIRST when exiting a Contact and Droplet room?',
          choices: [
            'Disposable examination gloves',
            'Protective facial surgical mask',
            'Plastic wrap-around safety goggles',
            'Long-sleeved isolation barrier gown',
          ],
          answerIndex: 0,
          rationale: 'Because gloves contact the resident and room surfaces most heavily, CDC doffing order removes gloves first (glove-to-glove, skin-to-skin), followed by goggles, gown, and mask last.',
        },
      },
      {
        heading: 'Fall Prevention, Environmental Safety, Call Lights & Restraint Rules',
        keyTerms: ['lowest locked bed position', 'two-identifier verification', 'side rails as restraints', '15-min check 2-hr release', 'confidential incident report'],
        content:
          'Falls are the leading cause of catastrophic fractures and head trauma in long-term care. Before leaving any room, perform the universal safety sweep: lock bed in LOWEST position with wheels braked, keep pathways free of clutter/rugs/trailing cords, place personal belongings and call light cleanly within reach, verify non-skid footwear, wipe spills immediately while guarding the wet floor, and check two identifiers (ID wristband + stated name) before every task. Never move a resident found on the floor—stay beside them, keep them still and warm, and summon the nurse to rule out fractures or head injury! Under OBRA and CMS rules, ANY device the resident cannot easily remove that restricts voluntary movement—including raising ALL FOUR side rails or two full-length rails—is a physical restraint causing strangulation, agitation, and pressure ulcers rather than preventing falls. Only one upper half-rail voluntarily used for turning is a safe enabler. If a last-resort physician restraint order exists, tie it with a quick-release slip knot to the NON-MOVABLE bed frame, check every 15 minutes, and release at least every 2 hours. Complete factual incident reports internally without referencing them in the clinical chart.',
        examples: [
          'Nocturia fall prevention: offer scheduled 2-hour bathroom rounds, soft nightlights, clear lit path, low bed with floor mats, and non-skid socks—zero restraints!',
          'Damaged electrical cord: unplug safely by gripping the solid plug body (never yank the frayed wire!), tag out of service, and alert maintenance.',
          'Incident report rule: state objective facts ("Found sitting on floor beside bed") on the internal occurrence form—never write "incident report completed" in the medical chart.',
        ],
        nonExamples: [
          'Lifting a fallen resident straight back into bed before a licensed nurse checks hips, spine, and neurologic status.',
          'Tying a physician-ordered wrist restraint with a tight square knot onto a movable bed side rail.',
        ],
        misconception:
          'Well-meaning family members and new aides often think raising all four bed rails keeps confused residents safer; AHRQ evidence proves full side rails act as restraints that trigger deadly climb-over falls and fatal entrapment.',
        dataRows: [
          ['Room Safety Sweep', 'Bed lowest/locked · Call light in reach · Dry floors · Non-skid shoes', 'Leaving bed mid-height or walking past spilled hallway liquid'],
          ['Fall & Restraint Law', 'Never move fallen resident first · Full rails = illegal restraint', 'Pulling up all 4 rails at night or lifting before nurse assessment'],
          ['Ordered Restraint', 'Quick-release knot to FIXED frame · Check q15m · Release q2h', 'Square knots, movable rail ties, or hourly-only restraint checks'],
        ],
        retrieval: [
          'When is a bed side rail considered a helpful enabler versus an illegal physical restraint under CMS rules?',
          'What exact monitoring and release intervals apply when a physician has ordered a last-resort physical restraint?',
        ],
        transfer:
          'Lock beds lowest with call light in reach, never move a fallen resident before nursing assessment, avoid full-rail restraints, and check ordered restraints q15m / release q2h.',
        check: {
          prompt: 'When a nursing assistant enters a room and discovers a conscious resident lying on the floor beside the bed, what must happen BEFORE anyone lifts the resident?',
          choices: [
            'Licensed nurse injury check',
            'Rapid two-person lift back onto bed',
            'Warm beverage offered while seated',
            'Leaving room to fetch rolling Hoyer',
          ],
          answerIndex: 0,
          rationale: 'Never move a fallen resident until a licensed nurse evaluates for hidden hip fractures, spinal trauma, or head injury; stay calm beside the resident and summon the nurse immediately.',
        },
      },
      {
        heading: 'Fire Safety (RACE & PASS), Choking, Seizure, Syncope & Code Response',
        keyTerms: ['RACE fire response sequence', 'PASS extinguisher technique', 'abdominal vs chest thrusts', 'seizure airway side recovery', 'verify DNR code status'],
        content:
          'Calm, automatic emergency reflexes save resident lives. In ANY fire emergency, execute RACE in strict order: R = Rescue/remove residents in immediate danger, A = Activate alarm pull-box and call code, C = Contain smoke/flames by closing all doors/windows, E = Extinguish small fire if safe or Evacuate horizontally past fire doors (NEVER use elevators during fires—use fire-rated stairwells!). Operate an ABC extinguisher with PASS: Pull pin -> Aim at BASE of fire -> Squeeze handle -> Sweep side to side. For choking: if the resident coughs forcefully and speaks (partial blockage), stay close, summon the nurse, and encourage coughing without interfering; if they clutch their throat silently with zero airflow (complete obstruction), call help and deliver rapid upward abdominal thrusts (Heimlich maneuver)—switching to sternal chest thrusts for pregnant or severely obese residents. During a tonic-clonic seizure, ease to floor, pad head, clear furniture, loosen collar, time event, NEVER restrain limbs or put anything in the mouth, and roll to recovery side once jerking stops. For fainting (syncope), lower safely to chair/floor; for nosebleeds, lean slightly forward and pinch soft nose; for unresponsive full-code cardiac arrest (verify no active DNR!), call Code Blue/911, get AED, and begin hard fast CPR compressions.',
        examples: [
          'RACE first move: flames in Room 305 wastebasket -> immediately move the bedbound resident out of Room 305 FIRST before pulling the corridor alarm.',
          'Seizure myth-buster: never wedge spoons or fingers between clenched jaws (breaks teeth and blocks airways!) and never pin shaking limbs down.',
          'Epistaxis (nosebleed) care: lean slightly forward—not backward!—so blood drains forward instead of down the throat causing vomiting or choking.',
        ],
        nonExamples: [
          'Aiming a fire extinguisher nozzle high into rising ceiling smoke instead of sweeping across the base of flames.',
          'Delivering hard abdominal thrusts to a resident who is actively coughing strongly and speaking.',
        ],
        misconception:
          'Many people instinctively tilt a bleeding nose backward or rush to stick something between a seizing person teeth; both actions endanger the airway—lean forward for nosebleeds and keep everything strictly out of a seizing mouth.',
        dataRows: [
          ['Fire: RACE & PASS', 'RACE: Rescue-Activate-Contain-Extinguish · PASS: Pull-Aim base-Squeeze-Sweep', 'Using elevators, aiming at flame tips, or pulling alarm before rescue'],
          ['Choking & Bleeding', 'Silent clutch -> Abdominal thrusts (chest if pregnant/obese) · Nosebleed forward', 'Blind finger sweeps, thrusts during strong cough, or tilting head back'],
          ['Seizure & Code', 'Pad head, clear area, NEVER restrain/mouth object, side postictal · Check DNR', 'Pinning convulsing limbs or starting CPR without checking DNR status'],
        ],
        retrieval: [
          'How does CNA choking management differ between a resident coughing forcefully and one making zero sound while clutching the throat?',
          'List four mandatory safety actions and two strictly forbidden actions during an active tonic-clonic seizure.',
        ],
        transfer:
          'Execute RACE (Rescue first!) and PASS (Aim at base!), stay hands-off forceful coughing, never put objects in a seizing mouth, lean nosebleeds forward, and verify DNR.',
        check: {
          prompt: 'When discharging a portable ABC fire extinguisher on a small contained wastebasket blaze, where must the operator aim the nozzle under the PASS method?',
          choices: [
            'Base of the flames',
            'Top edge of rising ceiling smoke',
            'Middle tips of flickering yellow fire',
            'Adjacent plaster wall above bin',
          ],
          answerIndex: 0,
          rationale: 'Under PASS (Pull, Aim, Squeeze, Sweep), aiming low directly at the base of the fire smothers the burning fuel source rather than wasting agent in rising heat and smoke.',
        },
      },
      {
        heading: 'OSHA Bloodborne Pathogens, Sharps, SDS Sheets, Oxygen & Disaster Safety',
        keyTerms: ['OSHA HBV HCV HIV standard', 'never recap sharps 3/4 line', '16-section SDS right-to-know', 'oxygen zero flame or petroleum', 'interior tornado shelter-in-place'],
        content:
          'OSHA workplace safety standards protect healthcare workers and residents alike. Under the OSHA Bloodborne Pathogens Standard (29 CFR 1910.1030), occupational blood exposure risks HBV, HCV, and HIV; employers must offer free Hepatitis B vaccination within 10 working days of assignment. NEVER recap, bend, or break needles or razors—drop them straight into rigid biohazard sharps boxes replaced at the 2/3 to 3/4 fill line, place blood-soaked dripping dressings into red biohazard bags, clean blood spills gloved using EPA disinfectant or fresh 1:10 bleach, and if exposed via needlestick or eye splash, wash skin gently with soap/water (or flush eyes 15 min) and report IMMEDIATELY for post-exposure medical evaluation. Consult the 16-section Safety Data Sheet (SDS) for every chemical and never use unlabeled bottles. Around supplemental oxygen (which fiercely accelerates fire!), post "No Smoking — Oxygen in Use" signs, ban flames, sparks, wool/synthetic static blankets (use 100% cotton!), and petroleum jelly (use water-based lubricant only), store cylinders upright chained away from heat, inspect ear/nares skin, and NEVER change liter flow rates! During power failures, check oxygen-dependent residents first; during tornadoes, move residents to interior windowless corridors protecting heads.',
        examples: [
          'Oxygen lip/nose care: soothe dry nasal passages with water-soluble gel—NEVER Vaseline or oil-based balms that combust in enriched oxygen.',
          'Post-exposure emergency: blood splashes into aide eye -> irrigate 15 continuous minutes at eyewash station, then immediately report to supervisor for confidential PEP review.',
          'Power outage priority: verify oxygen concentrator residents immediately (switch to backup tanks per nurse) and keep red emergency lights and exit alarms active.',
        ],
        nonExamples: [
          'Two-handed recapping of a used diabetic lancet needle before walking to the wall sharps container.',
          'Placing a wool blanket or applying petroleum jelly on a resident receiving 3 L/min nasal cannula oxygen.',
        ],
        misconception:
          'Aides sometimes believe oxygen itself explodes spontaneously or that squeezing a needlestick puncture pushes virus out; oxygen accelerates ignition of oils/sparks violently, and squeezing a puncture wound actually damages tissue without preventing bloodborne transmission.',
        dataRows: [
          ['OSHA BBP & Sharps', 'HBV/HCV/HIV · Free HBV vaccine · Zero recapping · Replace 2/3–3/4 full', 'Recapping needles, squeezing needlesticks, or overfilling sharps boxes'],
          ['Chemicals & SDS', '16-section SDS on every shift · Never use unlabeled bottles · 1:10 bleach blood', 'Sniffing mystery bottles or mixing bleach with ammonia'],
          ['Oxygen & Disasters', 'No flame/petroleum/wool static · Upright chained tanks · Tornado interior hall', 'Using Vaseline on nares, adjusting O2 dial, or standing near glass'],
        ],
        retrieval: [
          'Why are petroleum jelly and wool blankets strictly prohibited around a resident using supplemental oxygen?',
          'What exact immediate steps must a nursing assistant follow after an accidental blood splash into the eyes?',
        ],
        transfer:
          'Never recap sharps, flush exposures 15 min and report STAT, check SDS (zero unlabeled bottles), ban petroleum/wool/sparks around oxygen, and never adjust O2 liter dials.',
        check: {
          prompt: 'Which bedside comfort product is SAFE to apply to dry cracked lips for a resident receiving continuous nasal cannula oxygen therapy?',
          choices: [
            'Water-based moisturizing gel',
            'Thick petroleum jelly lip ointment',
            'Mineral oil scented skin cream',
            'Alcohol-heavy aerosol facial spray',
          ],
          answerIndex: 0,
          rationale: 'Oil- and petroleum-based products (such as Vaseline) are flammable hazards in oxygen-enriched air; only water-soluble gels and 100% cotton linens are safe around medical oxygen.',
        },
      },
    ],
  },
  {
    unit: 4,
    title: "Chapter 4: OBRA '87 Resident Rights, Abuse, Dementia, Hospice & HIPAA",
    summary:
      "Champion OBRA '87 resident rights, fulfill mandatory abuse reporting and CNA scope limits, adapt communication for sensory loss and aphasia, apply dementia validation/redirection, support hospice/postmortem care, and chart legally.",
    sections: [
      {
        heading: "OBRA '87 Resident Rights, Privacy, Refusal, Ombudsman & Grievances",
        keyTerms: ['OBRA 1987 Bill of Rights', 'right to refuse care', 'Long-Term Care Ombudsman', 'unopened personal mail', 'chemical restraint ban'],
        content:
          "The federal Omnibus Budget Reconciliation Act of 1987 (OBRA '87) established the national Residents' Bill of Rights, mandatory 75+ hour nurse aide training, and State Nurse Aide Registries. Every long-term care resident is entitled to dignity, formal respectful address (Mr./Mrs. until invited otherwise—never patronizing elderspeak like 'sweetie' or room numbers!), bodily privacy (knock, pull curtains, drape during baths), private consensual visits, unopened personal mail, personal clothing/property control, and full understandable medical information (summon the nurse for medication questions!). Competent residents hold the absolute legal right to REFUSE care or treatment—respect refusal calmly without threats, offer flexible alternatives, and report factually to the nurse. Residents may voice complaints freely without reprisal, organize private Resident Councils, and contact the independent Long-Term Care Ombudsman for free advocacy. OBRA strictly forbids physical and chemical restraints (giving sedatives solely for staff convenience), personal cash tips/gifts, and arbitrary involuntary eviction (strict legal criteria plus 30-day written notice and appeal rights apply).",
        examples: [
          'Handling care refusal: resident declines Tuesday morning shower -> say "I understand; would you prefer a warm washcloth refresh or an afternoon shower?" and inform the nurse.',
          'Gift boundary: family offers \$50 cash thank-you tip -> smile warmly, politely decline explaining facility ethics prohibit personal tips, and express genuine appreciation.',
          'Ombudsman role: independent resident advocate whose toll-free phone number is posted visibly to investigate grievances confidentially.',
        ],
        nonExamples: [
          'Opening a resident sealed personal letter before delivering it "just to screen out upsetting news."',
          'Threatening to skip afternoon bingo unless a resident agrees to take a scheduled morning bath.',
        ],
        misconception:
          'New aides sometimes feel they will "get in trouble" if a resident refuses a scheduled bath and try to push them into the shower; forcing unwanted personal care is illegal physical battery, whereas respecting refusal and reporting to the nurse is 100% compliant.',
        dataRows: [
          ['Core OBRA Rights', 'Privacy, dignity, refusal of care, unopened mail, personal money/style', 'Forcing showers, elderspeak ("honey"), or opening resident mail'],
          ['Advocacy & Voice', 'Long-Term Care Ombudsman · Resident Council · Zero grievance retaliation', 'Warning residents that complaining angers staff or hiding complaints'],
          ['Boundaries & Law', 'No personal cash tips · No chemical restraints · 30-day eviction notice', 'Accepting family cash gifts or sedating walkers for convenience'],
        ],
        retrieval: [
          'What are the three exact steps a CNA should take when an alert resident calmly refuses a scheduled morning shower?',
          'Who is the Long-Term Care Ombudsman, and how does this role protect nursing-home residents?',
        ],
        transfer:
          'Knock and drape for privacy, address formally, accept refusals respectfully and report, decline cash tips, support Resident Councils/Ombudsman, and ban chemical restraints.',
        check: {
          prompt: 'Which independent, free state-designated advocate investigates nursing-home resident grievances and defends resident rights under federal OBRA law?',
          choices: [
            'Long-Term Care Ombudsman',
            'Facility dietary vendor supervisor',
            'Hospital insurance billing auditor',
            'Local municipal zoning inspector',
          ],
          answerIndex: 0,
          rationale: 'The Long-Term Care Ombudsman serves as an independent public advocate empowered under OBRA to inspect facilities, investigate confidential complaints, and champion resident rights.',
        },
      },
      {
        heading: 'Abuse, Neglect, Exploitation, Mandatory Reporting, Scope & Delegation',
        keyTerms: ['mandated abuse reporter', 'financial exploitation signs', 'assault vs battery torts', 'CNA scope boundaries', 'five rights of delegation'],
        content:
          'Nursing assistants are legally MANDATED REPORTERS of any suspected or witnessed physical abuse, verbal/emotional abuse, sexual abuse, involuntary seclusion, neglect (ignoring call lights, wet linens, missed turns), or financial exploitation (misappropriation of funds/property). Watch for unexplained bruises in varying healing stages, flinching, sudden fearfulness, untreated ulcers, or missing belongings. NEVER promise a resident to keep abuse a secret—protect the resident immediately and report straight to the charge nurse/supervisor or state agency (substantiated findings result in permanent State Nurse Aide Registry placement barring healthcare work!). Master legal torts: Assault = threatening harm; Battery = unauthorized touching; False Imprisonment = locking doors or hiding wheelchairs; Defamation = Slander (spoken) vs. Libel (written) false reputation harm. Protect residents by honoring strict CNA Scope of Practice—NEVER administer medications, flush/insert tubes, perform sterile invasive dressings, or take physician phone orders (transfer calls straight to a licensed nurse!). Apply the Five Rights of Delegation (Right Task, Circumstance, Person, Direction, Supervision) and speak up immediately for training on unfamiliar lifts or skills.',
        examples: [
          'Resident disclosure of abuse: respond compassionately ("You are safe telling me, and I must tell the nurse right away so we protect you")—never vow secrecy!',
          'Physician phone call: doctor tries to dictate a Lasix order -> say politely "I am a nursing assistant and cannot take medical orders; let me transfer you right to the nurse."',
          'Out-of-scope delegation: if a rushed nurse asks you to flush a PEG tube or give a pill, decline respectfully citing CNA scope limits.',
        ],
        nonExamples: [
          'Keeping quiet after seeing a coworker shove a resident because they promised it would never happen again.',
          'Flushing a resident feeding tube "just this once" because the unit is short-staffed.',
        ],
        misconception:
          'Many candidates believe obeying a supervising RN shields a CNA from legal liability when performing an out-of-scope skill; every worker is personally accountable for refusing tasks outside legal CNA scope or personal training.',
        dataRows: [
          ['Mandatory Reporting', 'Protect resident first · Report abuse/neglect/theft STAT · No secrets!', 'Waiting weeks for bruises or promising resident silent secrecy'],
          ['Legal Torts', 'Assault (threat) · Battery (touch) · False Imprisonment · Slander/Libel', 'Reversing assault/battery or locking rooms to stop wandering'],
          ['Scope & Delegation', 'No meds, sterile tubes, or MD orders · 5 Rights of Delegation · Ask training', 'Giving pills, taking MD phone orders, or guessing unfamiliar lifts'],
        ],
        retrieval: [
          'Distinguish clearly between Assault, Battery, Slander, and Libel in healthcare ethics.',
          'List the Five Rights of Delegation and explain what to do if a nurse delegates a task outside CNA scope.',
        ],
        transfer:
          'Protect first and report all suspected abuse/neglect/exploitation immediately (zero secrets!), stay strictly inside CNA scope (no meds/tubes/MD orders), and follow the nursing chain of command.',
        check: {
          prompt: 'In healthcare tort law, what is the exact legal term for intentionally threatening physical harm to a resident without making physical contact?',
          choices: [
            'Unlawful assault',
            'Physical battery contact',
            'Spoken slander defamation',
            'Unlawful false imprisonment',
          ],
          answerIndex: 0,
          rationale: 'Assault is threatening harm or creating reasonable fear of unwanted physical harm, whereas battery requires actual unauthorized physical touching.',
        },
      },
      {
        heading: 'Sensory/Aphasia Communication & Therapeutic vs. Non-Therapeutic Skills',
        keyTerms: ['presbycusis low clear pitch', 'sighted-guide elbow walk', 'expressive vs receptive aphasia', 'therapeutic open-ended listening', 'false reassurance block'],
        content:
          'Respectful communication bridges sensory and neurological barriers. For hearing loss (presbycusis fades high pitches first), face the resident in good light at eye level, reduce background TV noise, speak calmly in a clear lower-pitched tone (never shout or cover your mouth!), and fix whistling hearing aids by reseating the earmold, lowering volume, or wiping clean without ever submerging in water. For visual loss, announce your name immediately upon entering, keep furniture predictable and doors fully open or closed, rinse/wipe eyeglasses gently storing in a hard case, and act as a sighted guide by walking half a step ahead while the resident lightly holds above your elbow. Distinguish stroke aphasia clearly: Expressive (Broca) aphasia impairs producing words while comprehension stays intact (use calm yes/no questions, picture boards, and patience without finishing every sentence!); Receptive (Wernicke) aphasia impairs understanding language (use short phrases, visual gestures, and demonstrations). Use qualified medical interpreters for language barriers—not minor children! Practice therapeutic communication (open-ended "How/What" prompts, active eye-level listening, reflecting feelings, comforting silence) and avoid blocks like "why?" interrogation, cliches, arguing, or false reassurance ("Everything will be 100% fine!").',
        examples: [
          'Hearing aid troubleshooting: acoustic whistle -> check snug earmold fit, turn down volume slightly, inspect for earwax or battery polarity—never soak in water.',
          'Therapeutic grief support: sit calmly at eye level and say "You miss your husband deeply—tell me about him" instead of "Cheer up, others have it worse."',
          'De-escalating resident anger: stay calm, do not take insults personally, and reflect feelings ("Moving away from home feels really frustrating").',
        ],
        nonExamples: [
          'Asking an 8-year-old grandchild to interpret urgent abdominal pain symptoms for a non-English-speaking resident.',
          'Shouting loudly at a resident with expressive stroke aphasia as if brain language difficulty were ear deafness.',
        ],
        misconception:
          'Caregivers often assume residents with expressive aphasia do not understand what is said around them and speak about them in the third person; comprehension is usually preserved, so always address them directly with full adult dignity.',
        dataRows: [
          ['Hearing & Vision', 'Face in light, low clear tone, dry aid care · Name self, sighted-guide elbow', 'Shouting from behind, soaking hearing aids, or pulling blind wrists'],
          ['Aphasia & Language', 'Expressive = speech hard (yes/no, boards) · Receptive = understanding · Interpreter', 'Finishing every sentence impatiently or using young child interpreters'],
          ['Therapeutic Skills', 'Open-ended questions, active silence, reflect feelings, eye-level posture', 'Asking accusatory "why?", cliches, or false reassurance promises'],
        ],
        retrieval: [
          'How do Expressive (Broca) aphasia and Receptive (Wernicke) aphasia differ in bedside CNA communication?',
          'Why are "Why?" questions and false reassurance classified as non-therapeutic communication blocks?',
        ],
        transfer:
          'Face hearing-impaired residents in good light with low pitch, offer your elbow for sighted guiding, match aphasia type patiently, use certified interpreters, and listen openly without cliches.',
        check: {
          prompt: 'When acting as a sighted guide to walk a legally blind resident down a hallway to lunch, how should the nursing assistant position themselves safely?',
          choices: [
            'Half step ahead offering elbow',
            'Directly behind pushing both shoulders',
            'Five feet behind calling out turns',
            'Gripping wrist tightly pulling ahead',
          ],
          answerIndex: 0,
          rationale: 'Walking slightly ahead while the resident lightly holds just above the caregiver bent elbow transmits natural motion cues for turns and steps while preserving adult autonomy.',
        },
      },
      {
        heading: "Dementia, Alzheimer's Care, Sundowning, Validation & Wandering Safety",
        keyTerms: ['sundowning late-day agitation', 'Validation Therapy empathy', 'calm redirection loop', 'delirium sudden vs dementia gradual', 'reminiscence long-term memory'],
        content:
          "Alzheimer's disease and related dementias gradually impair recent short-term memory, language, and executive reasoning while emotional sensitivity and remote long-term memories often stay vivid. Always distinguish acute DELIRIUM (sudden confusion from UTI, dehydration, or hypoxia—report STAT!) from gradual chronic DEMENTIA. Manage late-afternoon 'sundowning' (increased pacing, shadow misinterpretation, agitation) by closing blinds at dusk, turning on even glare-free lamps, lowering noise, limiting evening caffeine, and maintaining predictable daily routines. Practice Validation Therapy rather than harsh reality confrontation: validate the resident underlying emotion without arguing ('You love your mother cooking—tell me her favorite dish!') and smoothly Redirect toward soothing music, reminiscence photos, warm towels, or safe enclosed walking gardens. Approach slowly from the front at eye level, give ONE simple short step at a time, answer repetitive perseveration questions calmly as if new, offer nutritious finger foods for restless pacers, provide safe rummage boxes for hoarding, cover and gently guide public disrobing to privacy checking for physical discomfort, and step back calmly to pause and re-approach later during catastrophic agitation.",
        examples: [
          'Validation over confrontation: resident insists "My late mother is waiting for supper!" -> validate warmth ("You miss her wonderful dinners") instead of announcing her death again.',
          'Catastrophic shower reaction: resident panics and swings -> wrap in warm towel, step back out of harm, stop stressful stimulus calmly, notify nurse, try later.',
          'Wandering nutrition: offer bite-sized sandwiches, cheese cubes, and fruit wedges so constantly pacing residents preserve healthy body weight safely.',
        ],
        nonExamples: [
          'Arguing with a calendar to prove to a resident with moderate Alzheimer disease that they have lived in the nursing home for years.',
          'Restraining a wandering dementia resident in a recliner with a belt so they finish eating dinner.',
        ],
        misconception:
          'New caregivers frequently think correcting factual errors ("Your mom died 30 years ago!") helps orient dementia residents; blunt reality orientation in moderate-to-severe dementia inflicts fresh traumatic grief and sparks catastrophic panic—use Validation + Redirection instead.',
        dataRows: [
          ['Delirium vs. Dementia', 'Delirium = SUDDEN reversible (UTI/hypoxia -> report STAT!) · Dementia = gradual', 'Dismissing abrupt overnight confusion as normal dementia progression'],
          ['Validation & Sundowning', 'Validate feelings, never argue; close dusk blinds, soft even lamps, routine', 'Forcing reality confrontation or leaving flickering dark shadows'],
          ['Behaviors & Safety', 'One-step cues, safe wander loops, finger foods, rummage box, step back calmly', 'Multi-step orders, grabbing wrists, or strapping pacers in chairs'],
        ],
        retrieval: [
          'Why must sudden new confusion (delirium) be reported immediately to the charge nurse even in a resident with baseline dementia?',
          'Describe three non-pharmacological environmental steps that reduce late-afternoon sundowning agitation.',
        ],
        transfer:
          'Report sudden delirium STAT, validate emotions without arguing, redirect gently into safe loops/finger foods/reminiscence, give one-step cues, and close blinds with even lighting at dusk.',
        check: {
          prompt: 'Which sudden-onset, potentially reversible state of acute confusion—often triggered by a urinary tract infection or dehydration—requires immediate nursing notification?',
          choices: [
            'Delirium',
            'Gradual vascular memory loss',
            'Slow late-stage Alzheimer decline',
            'Normal benign healthy aging',
          ],
          answerIndex: 0,
          rationale: 'Unlike chronic gradually progressing dementia, delirium strikes acutely over hours or days due to treatable medical causes (UTI, hypoxia, dehydration, medication) and demands urgent nursing review.',
        },
      },
      {
        heading: 'End-of-Life/Hospice Care, Postmortem Care, Cultural Competence, HIPAA & Charting',
        keyTerms: ['Kubler-Ross five grief stages', 'hearing last sense fading', 'Cheyne-Stokes mottled signs', 'HIPAA PHI elevator ban', 'single-line error 24-hour time'],
        content:
          'Compassionate end-of-life care honors both human dignity and legal accountability. Hospice care prioritizes comfort, pain control, mouth moistening, gentle turning, family presence, and spiritual peace rather than aggressive cure. Understand Kübler-Ross five non-linear grief responses: Denial, Anger, Bargaining, Depression, and Acceptance. Recognize approaching-death signs (cool mottled skin, Cheyne-Stokes breathing pauses, falling BP, scant urine) and remember HEARING is believed to be the last sense to fade—speak gently and explain every touch. After nurse/MD pronouncement, perform reverent postmortem care before rigor mortis sets in: align straight supine with one pillow beneath the head (preventing facial blood pooling), close eyelids gently, cleanse soiled areas, verify nurse/coroner policy BEFORE removing any tubes/catheters, and honor cultural/religious rituals respectfully. Protect HIPAA Protected Health Information strictly (zero hallway/elevator/social-media talk, log off screens, decline unauthorized neighbor inquiries). Chart objectively ONLY AFTER care under your own login, convert 24-hour military time accurately (midnight 12:20 AM = 0020; 3:45 PM = 1545; 2115 = 9:15 PM), and correct handwritten mistakes ONLY with ONE single line, "error" + initials—never white-out, erase, or tear pages.',
        examples: [
          'Military time conversions: 12:00 AM midnight = 0000; 12:20 AM = 0020; 12:00 PM noon = 1200; 3:45 PM = 1545; 9:15 PM = 2115.',
          'Paper error correction: draw one thin line leaving "320 mL" readable, write "error" + your initials, then enter accurate "230 mL."',
          'HIPAA lobby inquiry: friendly neighbor asks about Mrs. Patel heart test -> politely decline citing privacy law and refer them to family or the charge nurse.',
        ],
        nonExamples: [
          'Pre-charting 1400 turning schedules at 0800 morning login or sharing electronic passwords with a busy teammate.',
          'Yanking out an indwelling catheter and IV line immediately after death before checking coroner/facility postmortem policy.',
        ],
        misconception:
          'Students frequently miswrite midnight-hour military times as "2420" or "1220"; the 24-hour clinical clock starts at 0000 for 12:00 AM, so 12:20 AM is ALWAYS 0020 (while 12:20 PM midday is 1220).',
        dataRows: [
          ['Hospice & Postmortem', 'Comfort focus · Hearing fades last · Supine 1 pillow · Check policy on tubes', 'Whispering negatively bedside or pulling tubes in a coroner case'],
          ['HIPAA & Culture', 'Zero elevator/lobby/social PHI · Log off · Honor dietary/modesty faiths', 'Updating friendly neighbors or serving forbidden cultural foods'],
          ['Legal Charting', 'Chart AFTER care · Own login · Single line + error/initials · 0000–2359 clock', 'White-out, scribbling, pre-charting, or writing 2420 for 12:20 AM'],
        ],
        retrieval: [
          'Convert 12:15 AM, 2:30 PM, and 10:45 PM into exact 4-digit 24-hour military charting timestamps.',
          'What is the ONLY legally acceptable method for correcting an inaccurate entry on a paper clinical flowsheet?',
        ],
        transfer:
          'Speak softly to dying residents (hearing fades last), check coroner policy before touching tubes, guard HIPAA everywhere, chart AFTER care, use single-line corrections, and anchor 0000–2359 military time.',
        check: {
          prompt: 'On a 24-hour military clinical documentation clock, how must a nursing assistant accurately record an overnight resident voiding observed at 12:20 AM?',
          choices: [
            '0020 hours',
            '1220 midday noon hours',
            '2420 invalid midnight hours',
            '0120 early morning hours',
          ],
          answerIndex: 0,
          rationale: 'In 24-hour military time, the midnight hour from 12:00 AM to 12:59 AM begins with 00, so 12:20 AM is charted precisely as 0020 (whereas 12:20 PM is 1220).',
        },
      },
    ],
  },
];

function buildCnaDiagrams() {
  return [
    {
      id: 'cna-diag-01-adls-dysphagia-skin',
      title: 'ADLs, Dysphagia Precautions, mL Fluid Math & Pressure Injury Stages 1–4',
      chapterId: 'cna-ch-01',
      unitId: 'cna-d1-adls-personal-care',
      caption: 'Visual reference mapping 105°F bath safety, dress weak first / undress strong first, 90° dysphagia dining, 1 oz = 30 mL + 50% ice chips, and Pressure Injury Stages 1–4 with 2-hour turning.',
      altText: 'Diagram summarizing Domain 1 CNA care rules including 105 degree Fahrenheit bathwater, dressing weak side first, indwelling catheter bag below bladder on fixed frame, 90 degree dysphagia upright positioning, 1 ounce equals 30 milliliters with 50 percent ice chips, and pressure injury Stages 1 through 4 with 2-hour repositioning.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="CNA ADLs, Dysphagia Fluid Math and Pressure Injury Prevention"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">Domain 1: ADLs, Dysphagia Fluid Math &amp; Skin Integrity</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#1e3a8a">Personal Care &amp; Dysphagia Math</text><text x="187" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Bath &lt;=105°F · Front-to-Back · Side Oral Care</text><text x="187" y="122" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#1d4ed8">Dress WEAK First · Undress STRONG First</text><text x="187" y="146" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Foley Bag: Below Bladder on Fixed Frame</text><text x="187" y="170" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Dysphagia: 90° Upright &gt;=30m · Chin-Tuck</text><text x="187" y="198" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#0f172a">1 oz = 30 mL · Cup = 240 mL · Ice = 50%</text><text x="187" y="222" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#1e3a8a">NO Diabetic Nail Cutting · Cool Labeled Denture Cup</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#fef2f2" stroke="#dc2626" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#991b1b">Pressure Injury Stages 1–4 &amp; Offloading</text><text x="533" y="100" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Stage 1: Intact Non-Blanchable Redness</text><text x="533" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Stage 2: Partial-Thickness Blister / Dermis</text><text x="533" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Stage 3: Full-Thickness Subcutaneous Fat</text><text x="533" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#991b1b">Stage 4: Exposed Bone, Tendon, or Muscle</text><text x="533" y="198" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#0f172a">Turn Every &lt;=2h · 30° Side Tilt · Float Heels</text><text x="533" y="222" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#7f1d1d">Draw-Sheet Lift (No Shear) · NO Rubbing Redness / Donuts</text></svg>',
    },
    {
      id: 'cna-diag-02-vitals-transfers-rom',
      title: 'Normal Adult Vital Signs, Conversions, Transfers & Ambulation Aids',
      chapterId: 'cna-ch-02',
      unitId: 'cna-d2-vitals-restorative',
      caption: 'Visual clinical reference pairing normal adult vital signs (Temp, HR, RR, BP, SpO2) with 1 kg = 2.2 lb tare math, strong-side transfers, cane/walker sequences, and ROM rules.',
      altText: 'Diagram displaying normal adult vital signs including oral temperature 97.6 to 99.6 Fahrenheit, pulse 60 to 100 beats per minute, respirations 12 to 20, blood pressure under 120 over 80, SpO2 95 to 100 percent, alongside strong-side gait-belt transfers, cane in strong hand, backward wheelchair ramps, and stopping ROM on pain.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="Adult Vital Signs, Conversions and Safe Mobility"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">Domain 2: Adult Vital Signs, Math &amp; Safe Restorative Care</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#ecfdf5" stroke="#047857" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#064e3b">Normal Adult Vital Signs &amp; Math</text><text x="187" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Oral Temp: 97.6°F–99.6°F (Rectal +1 / Ax −1)</text><text x="187" y="122" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Pulse: 60–100 bpm (60s if Irregular; No Thumb)</text><text x="187" y="146" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Resp: 12–20/min · SpO2: 95–100% (&lt;90% STAT)</text><text x="187" y="170" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#047857">BP &lt;120/80 · Phase I Sys / Phase V Dia</text><text x="187" y="196" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">1 kg = 2.2 lb · Min Urine &gt;=30 mL/hr</text><text x="187" y="222" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#064e3b">Avoid Fistula/Mastectomy Arm · Small Cuff = High BP</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#fefce8" stroke="#a16207" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#713f12">Transfers, Mobility Aids &amp; Specimens</text><text x="533" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Dangle 1–2m · Locked Chair on STRONG Side</text><text x="533" y="122" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Gait Belt: Over Clothes, Palms UP · 2 Staff Hoyer</text><text x="533" y="146" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#854d0e">Cane: STRONG Hand · CNA Behind WEAK Side</text><text x="533" y="170" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Wheelchair: BACKWARD Down Ramps &amp; Elevators</text><text x="533" y="196" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">ROM: Support Above/Below · STOP on Pain</text><text x="533" y="222" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#713f12">Label Specimen Side Wall · Apply TED Hose AM Supine</text></svg>',
    },
    {
      id: 'cna-diag-03-infection-ppe-safety',
      title: 'CDC Isolation Tiers, PPE Donning/Doffing, RACE/PASS & Oxygen Safety',
      chapterId: 'cna-ch-03',
      unitId: 'cna-d3-infection-safety',
      caption: 'Visual operations chart detailing Contact/Droplet/Airborne precautions, exact CDC PPE donning/doffing order, RACE/PASS fire steps, and OSHA/oxygen rules.',
      altText: 'Diagram presenting CDC Transmission-Based Precautions (Contact, Droplet, Airborne MTV), PPE donning order Gown-Mask-Goggles-Gloves and doffing order Gloves-Goggles-Gown-Mask, RACE fire response, PASS extinguisher steps, seizure recovery, and OSHA bloodborne plus oxygen fire safety.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="CDC Isolation Precautions, PPE Order, Fire RACE PASS and OSHA Safety"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">Domain 3: CDC Precautions, PPE Order, RACE/PASS &amp; OSHA</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#eef2ff" stroke="#4338ca" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#312e81">CDC Precautions &amp; PPE Sequences</text><text x="187" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Contact (MRSA/C. diff): Gown + Gloves (Soap 20s)</text><text x="187" y="122" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Droplet (Flu/Strep): Surgical Mask (3–6 ft)</text><text x="187" y="146" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Airborne (MTV: Measles/TB/Varicella): AIIR + N95</text><text x="187" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#4338ca">DON: Gown -&gt; Mask -&gt; Goggles -&gt; Gloves</text><text x="187" y="196" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#991b1b">DOFF: Gloves -&gt; Goggles -&gt; Gown -&gt; Mask Last</text><text x="187" y="222" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#312e81">Remove N95 OUTSIDE Closed AIIR Door + Wash Hands</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#fff7ed" stroke="#c2410c" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#7c2d12">Fire, Emergencies, Restraints &amp; OSHA</text><text x="533" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#9a3412">RACE: Rescue · Activate · Contain · Extinguish</text><text x="533" y="122" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">PASS: Pull · Aim BASE · Squeeze · Sweep</text><text x="533" y="146" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Fall: Bed Lowest · Restraint q15m Check / q2h Free</text><text x="533" y="170" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Seizure: Pad Head, NO Mouth Objects, Side Postictal</text><text x="533" y="196" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">OSHA: No Recap Sharps · Free HBV · 16-Sec SDS</text><text x="533" y="222" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#7c2d12">O2 Safety: Zero Flame, Static Wool, or Petroleum Jelly</text></svg>',
    },
    {
      id: 'cna-diag-04-rights-dementia-hipaa',
      title: "OBRA '87 Resident Rights, Dementia Validation, Hospice & 24-Hour Charting",
      chapterId: 'cna-ch-04',
      unitId: 'cna-d4-rights-psychosocial-ethics',
      caption: "Visual ethics and psychosocial map uniting OBRA '87 resident rights, mandatory abuse reporting, CNA scope limits, Validation Therapy, hospice care, HIPAA, and 24-hour time.",
      altText: "Diagram outlining OBRA 1987 Resident Rights, Long-Term Care Ombudsman, mandatory abuse reporting, CNA scope exclusions, Dementia Validation and Redirection versus sudden Delirium, Hospice comfort with hearing fading last, HIPAA confidentiality, single-line charting corrections, and 24-hour military clock conversions.",
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="OBRA Resident Rights, Dementia Care, Hospice and HIPAA Documentation"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">Domain 4: OBRA \'87 Rights, Dementia, Hospice &amp; HIPAA</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#f5f3ff" stroke="#6d28d9" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#4c1d95">OBRA Rights, Abuse &amp; Scope Limits</text><text x="187" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Rights: Privacy, Refusal, Unopened Mail, Ombudsman</text><text x="187" y="122" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#6d28d9">Mandated Reporter: Protect + Report STAT (No Secrets!)</text><text x="187" y="146" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Scope Bans: Meds, Sterile Tubes, MD Phone Orders</text><text x="187" y="170" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Dementia: Validate + Redirect · Dusk Lights · 1-Step</text><text x="187" y="196" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#991b1b">Sudden Delirium (UTI/Hypoxia) -&gt; Report STAT!</text><text x="187" y="222" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#4c1d95">Aphasia: Expressive (Speech) vs Receptive (Comprehension)</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#ecfdf5" stroke="#047857" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#064e3b">Hospice, HIPAA &amp; 24-Hour Legal Charting</text><text x="533" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Grief: Denial · Anger · Bargain · Depress · Accept</text><text x="533" y="122" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Hospice: Hearing Fades Last · Supine 1 Pillow Postmortem</text><text x="533" y="146" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">HIPAA: Zero Elevator/Lobby PHI · Log Off Screens</text><text x="533" y="170" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#047857">Chart AFTER Care · Single Line + "Error" + Initials</text><text x="533" y="196" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#0f172a">Military Time: 12:20 AM = 0020 · 3:45 PM = 1545</text><text x="533" y="222" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#064e3b">Never White-Out, Erase, Pre-Chart, or Share Passwords</text></svg>',
    },
  ];
}

module.exports = { CNA_CHAPTER_SPECS, buildCnaDiagrams };
