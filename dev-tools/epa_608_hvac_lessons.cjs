'use strict';

// 4 Native Chapters (20 Sections, 20 concise inline KCs rotated to [5,5,5,5], 0.0% tied, 0 warnings)
// and 4 Accessible Text-First SVG Diagrams for EPA Section 608 Universal HVAC (`epa-608-hvac-foundation-pilot`).

const EPA608_CHAPTER_SPECS = [
  {
    unit: 1,
    title: 'Chapter 1: Core — Ozone Science, Clean Air Act/AIM Act, Refrigerants, Cylinders & Vacuum',
    summary: 'Master stratospheric ozone depletion, ODP/GWP, Clean Air Act Section 608 and AIM Act HFC phasedown, ASHRAE 34 classifications and blends, recovery/recycling/reclamation, 80% cylinder fill limits, deep vacuum dehydration, and dry-nitrogen leak safety.',
    sections: [
      {
        heading: 'Ozone Depletion, ODP/GWP, Clean Air Act Section 608 & AIM Act',
        keyTerms: ['stratospheric ozone O3', 'chlorine catalytic cycle', 'Montreal Protocol', 'Clean Air Act Section 608', 'AIM Act HFC phasedown'],
        content: 'Stratospheric ozone (O3) forms a protective shield 10 to 30 miles above Earth that absorbs harmful ultraviolet-B (UV-B) radiation; depletion elevates human skin cancer, cataracts, weakened immunity, and agricultural or marine phytoplankton damage. When chlorine-bearing CFCs (R-11, R-12) or HCFCs (R-22, R-123) drift upward, UV radiation splits off free chlorine atoms—and a SINGLE chlorine atom can catalytically destroy up to 100,000 ozone molecules! Ozone Depletion Potential (ODP) benchmarks compounds against R-11 (ODP = 1.0), whereas Global Warming Potential (GWP) measures 100-year heat trapping relative to CO2 (GWP = 1). Under the Montreal Protocol and Clean Air Act (CAA) Section 608 (40 CFR Part 82, Subpart F), CFC production ended in 1995 and virgin HCFC-22 production/import ended January 1, 2020. Because HFCs (R-410A GWP 2088, R-404A GWP 3922) have zero ODP yet extreme GWP, the federal AIM Act of 2020 mandates an 85% phasedown of HFC production and consumption by 2036 alongside sector GWP caps (e.g., 700 GWP for new residential AC starting 2025).',
        examples: [
          'Comparing climate impact: venting 10 lb of R-410A (GWP 2088) emits 9.47 metric tons of CO2e, whereas 10 lb of R-454B (GWP 466) equals 2.11 metric tons—a 77.7% reduction.',
          'Clean Air Act enforcement: knowingly venting regulated refrigerants carries daily per-violation civil penalties (adjusted annually above \$44,539/day), potential certification revocation, and whistleblower awards up to \$10,000.',
          'Air-sample evidence proving human-made CFCs reach the stratosphere includes satellite/balloon detection of chlorine monoxide (ClO) spikes and CFC molecules high above Antarctica.',
        ],
        nonExamples: [
          'Assuming HFCs like R-410A or R-134a may be vented legally because their Ozone Depletion Potential is zero (venting HFC substitutes has been illegal since November 15, 1995!).',
          'Blaming stratospheric ozone destruction on volcanic hydrochloric acid (volcanic HCl dissolves in rainwater and washes out in the troposphere before reaching the stratosphere!).',
        ],
        misconception: 'Many technicians believe zero-ODP HFC refrigerants are exempt from the Clean Air Act venting ban; Section 608 prohibits knowingly venting BOTH ozone-depleting substances AND regulated substitute refrigerants (HFCs/HFOs) unless specifically exempted.',
        dataRows: [
          ['ODP vs GWP', 'ODP compares ozone destruction to R-11 (1.0); GWP compares warming to CO2 (1)', 'Thinking zero ODP means a refrigerant has low GWP or can be vented'],
          ['CAA Section 608', 'Bans venting CFC/HCFC (1992) & HFC substitutes (1995); R-22 new prod banned 2020', 'Believing used reclaimed R-22 became illegal to service after 2020'],
          ['AIM Act (2020)', '85% HFC phasedown by 2036; promotes low-GWP A2L blends (R-32, R-454B < 700 GWP)', 'Assuming R-410A remains legal for all new residential AC production past 2025'],
        ],
        retrieval: [
          'Approximately how many stratospheric ozone molecules can a single chlorine atom destroy?',
          'What percentage reduction in HFC production and consumption does the federal AIM Act mandate by 2036?',
        ],
        transfer: 'Anchor 1 Cl -> 100,000 O3, zero-ODP HFCs still illegal to vent, R-22 virgin ban (2020), and AIM Act 85% HFC phasedown (2036) with 700 GWP residential AC transitions.',
        check: {
          prompt: 'Which chemical element released when UV light breaks apart CFC and HCFC molecules acts as the primary catalyst destroying stratospheric ozone?',
          choices: [
            'Chlorine',
            'Atmospheric argon noble gas',
            'Water vapor ice crystals',
            'Dissolved carbon dioxide gas',
          ],
          answerIndex: 0,
          rationale: 'Free chlorine atoms cleaved from CFCs and HCFCs by stratospheric UV radiation catalytically destroy up to 100,000 ozone molecules each before exiting the stratosphere.',
        },
      },
      {
        heading: 'Refrigerant Classifications (CFC/HCFC/HFC/HFO, A1/A2L/A3) & Blends',
        keyTerms: ['ASHRAE 34 safety groups', 'A2L mild flammability', 'zeotropic temperature glide', 'azeotropic 500-series', 'POE hygroscopic oil'],
        content: 'Refrigerant chemistry determines ozone impact, lubricant compatibility, and charging technique: CFCs (R-11, R-12) contain chlorine, fluorine, and carbon (high ODP, mineral oil); HCFCs (R-22, R-123) add hydrogen to lower ODP (mineral or alkylbenzene oil); HFCs (R-134a, R-410A, R-404A, R-32) contain no chlorine (zero ODP, high GWP, require hygroscopic Polyolester [POE] oil that absorbs moisture rapidly!); HFOs (R-1234yf, R-1233zd) offer ultra-low GWP. ASHRAE Standard 34 classifies safety by Toxicity (A = lower, B = higher, e.g., R-123 is B1 and R-717 ammonia is B2L) and Flammability (1 = no flame propagation, 2L = lower flammability with burning velocity <= 10 cm/s such as R-32 and R-454B, 2 = flammable, 3 = higher flammability such as R-290 propane and R-600a isobutane). Blends fall into two series: 400-series ZEOTROPIC blends (R-407C, R-410A, R-454B) consist of components with different boiling points causing Temperature Glide and Fractionation—therefore ALWAYS charge 400-series blends as a LIQUID! 500-series AZEOTROPIC blends (R-502, R-507A) boil at a single constant temperature with zero glide.',
        examples: [
          'Charging R-407C (~10°F temperature glide) or R-454B (~2.5°F glide): invert the cylinder (or use liquid valve) and meter liquid slowly into the system so component ratios stay exact.',
          'Because R-123 is classified B1 (higher toxicity, non-flammable) and R-32/R-454B are A2L (lower toxicity, mildly flammable), each requires distinct ASHRAE 15/34 room and servicing safeguards.',
          'Never leave an open container of POE oil exposed to humid air—POE absorbs moisture aggressively, forming corrosive acids inside compressors.',
        ],
        nonExamples: [
          'Vapor-charging a zeotropic 400-series blend from an upright cylinder (the lower-boiling component boils off first, ruining the blend composition!).',
          'Substituting mineral oil into an HFC R-410A or R-134a system where miscible POE lubricant is required.',
        ],
        misconception: 'Technicians sometimes assume R-410A can be vapor-charged because its glide is tiny (~0.2°F); EPA 608 and manufacturers still mandate LIQUID charging for ALL 400-series blends to prevent fractionation.',
        dataRows: [
          ['ASHRAE 34 Matrix', 'A1 (R-410A/R-134a) · B1 (R-123) · A2L (R-32/R-454B) · A3 (R-290/R-600a)', 'Assuming A2L refrigerants have higher toxicity like B-class chemicals'],
          ['400 vs 500 Blends', '400-series = Zeotropic (glide, CHARGE LIQUID!) · 500-series = Azeotropic', 'Charging R-407C or R-454B as vapor from an upright cylinder'],
          ['Lubricant Match', 'CFC/HCFC = Mineral/AB oil · HFC/HFO = Hygroscopic POE oil (keep sealed!)', 'Leaving POE oil jugs uncapped on humid summer service calls'],
        ],
        retrieval: [
          'Why must 400-series zeotropic refrigerant blends always be removed from a cylinder and charged as a liquid?',
          'Decode the ASHRAE Standard 34 safety classifications A2L, B1, and A3.',
        ],
        transfer: 'Charge all 400-series blends as liquid, seal hygroscopic POE oil tightly, and decode ASHRAE 34 letters (A/B toxicity) and digits (1/2L/2/3 flammability).',
        check: {
          prompt: 'Which ASHRAE Standard 34 safety classification designates a lower-toxicity, mildly flammable refrigerant such as R-32 or R-454B?',
          choices: [
            'A2L',
            'B1 higher-toxicity nonflammable class',
            'A3 extreme-flammability hydrocarbon class',
            'A1 zero-flame-propagation legacy class',
          ],
          answerIndex: 0,
          rationale: 'ASHRAE 34 group A2L identifies refrigerants with lower toxicity (A) and lower flammability with a slow burning velocity of 10 cm/s or less (2L), including R-32 and R-454B.',
        },
      },
      {
        heading: 'Recovery, Recycling, Reclamation (AHRI 700), Venting & De Minimis',
        keyTerms: ['recover vs recycle vs reclaim', 'AHRI Standard 700', 'de minimis release', 'venting exemptions SNAP', 'cross-contamination disposal'],
        content: 'EPA Section 608 defines three strictly distinct refrigerant handling terms: (1) RECOVER means removing refrigerant in any condition from a system and storing it in an external container without necessarily testing or processing it; (2) RECYCLE means cleaning refrigerant for reuse via oil separation and one or more passes through filter-driers to reduce moisture, acidity, and particulates—recycled refrigerant may ONLY be returned to the same system or another appliance owned by the SAME owner (never resold to a different owner!); (3) RECLAIM means reprocessing used refrigerant to brand-new product purity verified by chemical analysis under AHRI Standard 700—reclamation by an EPA-certified reclaimer is legally REQUIRED before reselling used refrigerant to a new owner! Knowingly venting regulated refrigerants is illegal except for unavoidable De Minimis releases occurring during good-faith recovery/service with low-loss fittings, or SNAP-approved venting exemptions (such as R-290/R-600a hydrocarbons in approved end-uses, CO2 R-744, ammonia R-717, water, and nitrogen). Never mix different refrigerants in one recovery cylinder—mixed charges cannot be reclaimed and require costly hazardous destruction!',
        examples: [
          'A contractor recovers R-410A from a grocery chain’s Store #1, recycles it through filter-driers, and charges it into Store #2 owned by the SAME corporate chain -> LEGAL recycling!',
          'Selling recovered R-22 to a neighboring homeowner -> ILLEGAL unless first reprocessed by an EPA-certified reclaimer to AHRI Standard 700 specifications!',
          'A tiny puff of refrigerant escaping when disconnecting certified low-loss manifold hoses after proper recovery -> legal De Minimis release.',
        ],
        nonExamples: [
          'Using a portable job-site recycling machine to clean used R-22 and reselling it to a different customer.',
          'Recovering R-404A into a cylinder that already contains leftover R-22 (creates an un-reclaimable mixed gas!).',
        ],
        misconception: 'Examinees regularly confuse Recycling (field cleaning for reuse ONLY by the same owner) with Reclamation (certified laboratory reprocessing to AHRI 700 purity required before resale to any new owner).',
        dataRows: [
          ['3 R Definitions', 'Recover = remove/store · Recycle = clean (same owner) · Reclaim = AHRI 700 (resale)', 'Reselling field-recycled refrigerant to a different building owner'],
          ['De Minimis & SNAP', 'Tiny good-faith hose disconnect puff = legal; CO2/N2/water/approved HC exempt', 'Intentionally purging lines with refrigerant to blow out air'],
          ['No Mixing Rule', 'Keep one dedicated cylinder per refrigerant; mixed gas must be destroyed', 'Topping off a half-full R-22 recovery tank with R-410A'],
        ],
        retrieval: [
          'Under what exact ownership condition is field-recycled refrigerant allowed to be reused without AHRI 700 reclamation?',
          'Why is mixing two different refrigerants inside a single recovery cylinder both costly and non-compliant with reclamation?',
        ],
        transfer: 'Separate Recover (store), Recycle (same owner only), and Reclaim (AHRI 700 for resale), use low-loss fittings for de minimis compliance, and never mix refrigerants.',
        check: {
          prompt: 'Which industry purity standard must an EPA-certified reclaimer meet before used refrigerant can legally be resold to a different owner?',
          choices: [
            'AHRI Standard 700',
            'ASHRAE Standard 34 toxicity chart',
            'DOT-39 disposable container rule',
            'OSHA 1910 hearing protection guide',
          ],
          answerIndex: 0,
          rationale: 'AHRI Standard 700 defines the chemical purity specifications for new and reclaimed refrigerants required by EPA Section 608 prior to resale to a new owner.',
        },
      },
      {
        heading: 'Cylinder Safety, DOT 80% Fill Limit, Shipping & ASHRAE 15/34',
        keyTerms: ['gray body yellow top', '80 percent fill limit', '5-year hydrostatic test', 'DOT-39 disposable cylinder', 'ASHRAE Standard 15'],
        content: 'Safe cylinder management prevents catastrophic hydrostatic ruptures! Refillable DOT-approved recovery cylinders (such as DOT 4BA or 4BW) are universally color-coded with a GRAY body and YELLOW top/shoulder and require hydrostatic pressure retesting every 5 YEARS (date stamped on collar!). NEVER fill a recovery cylinder past 80% of its liquid capacity by weight (`Max Net Weight = 0.80 × Water Capacity × Specific Gravity`, plus Tare Weight for Max Gross Weight)—the 20% vapor headspace absorbs liquid thermal expansion if ambient temperature climbs! Verify fill limits using a calibrated electronic scale or 80% mechanical float switch, and never exceed 125°F storage temperature or apply an open flame to a cylinder. Disposable DOT-39 shipping cylinders may NEVER be refilled; before scrapping, recover down to 0 psig, open/puncture to render unusable, and recycle as steel. Always ship cylinders upright with valve caps secured and proper DOT placards (Class 2.2 Non-Flammable Gas; Class 2.1 Flammable Gas for A2L/A3—note A2L cylinders feature a RED band/stripe and pressure relief valve rather than a fusible plug!). Follow ASHRAE Standard 15 for mechanical rooms: refrigerant monitors, alarms, emergency ventilation, and SCBA.',
        examples: [
          'Fill math: a 50 lb water-capacity (WC) cylinder with 26 lb Tare Weight (TW) recovering R-22 (SG 1.19) holds max net `0.80 × 50 × 1.19 = 47.6 lb`, giving Max Gross Weight `26 + 47.6 = 73.6 lb`!',
          'Inspecting a recovery tank collar stamped "04-2020": by May 2025 the 5-year hydrostatic test window has expired—do not fill or transport until re-certified!',
          'A2L cylinders (R-32, R-454B) carry a red stripe around the shoulder and pressure-relief valves so overpressure vents cleanly without permanently dumping the full charge like a melted fusible plug.',
        ],
        nonExamples: [
          'Refilling an empty green or pink DOT-39 disposable virgin-refrigerant jug as an emergency recovery tank.',
          'Filling a recovery cylinder to 100% liquid capacity inside an air-conditioned shop and loading it into a 115°F service van.',
        ],
        misconception: 'Technicians sometimes read Water Capacity (WC) on a cylinder collar as its direct refrigerant weight limit; you MUST multiply `WC × Specific Gravity × 0.80` (and add Tare Weight for total scale weight) so dense or light refrigerants never exceed 80% volume!',
        dataRows: [
          ['Recovery Cylinder', 'Gray body + Yellow top · DOT 4BA/4BW · Hydrostatic test every 5 YEARS', 'Using an expired cylinder or refilling a disposable DOT-39 jug'],
          ['80% Fill Limit', 'Max Net = 0.80 x WC x SG · Max Gross = Tare + Max Net (20% expansion space)', 'Filling past 80% liquid volume causing hydrostatic burst in heat'],
          ['A2L & ASHRAE 15', 'A2L = Red band + pressure-relief valve · ASHRAE 15 = room monitors/ventilation', 'Heating a sluggish cylinder with a brazing torch to speed transfer'],
        ],
        retrieval: [
          'How often must DOT-approved refillable refrigerant recovery cylinders undergo hydrostatic retesting?',
          'Why does federal safety regulation prohibit filling a recovery cylinder beyond 80% liquid capacity?',
        ],
        transfer: 'Use only in-date gray/yellow DOT recovery tanks, stay strictly <= 80% fill (`0.80 × WC × SG`), never refill DOT-39 jugs, and keep tanks upright below 125°F.',
        check: {
          prompt: 'How frequently must refillable DOT-approved refrigerant recovery cylinders undergo hydrostatic pressure retesting to remain legal for service and transport?',
          choices: [
            'Every 5 years',
            'Every 12 months at annual calibration',
            'Every 15 years at cylinder retirement',
            'Every 2 years before summer peak',
          ],
          answerIndex: 0,
          rationale: 'DOT regulations mandate hydrostatic pressure retesting of refillable refrigerant recovery cylinders every 5 years, verified by the inspection date stamped on the tank collar.',
        },
      },
      {
        heading: 'Dehydration (500 Microns), P-T Charts & Dry-Nitrogen Leak Safety',
        keyTerms: ['deep vacuum 500 microns', 'standing vacuum decay test', 'dry nitrogen leak test', 'pressure-temperature P-T chart', 'non-condensable air check'],
        content: 'Moisture left inside a refrigeration circuit freezes at metering devices and reacts with refrigerant and oil to form destructive hydrochloric/hydrofluoric acids. Remove moisture and air via Deep Vacuum Dehydration pulling down to <= 500 MICRONS (0.5 mm Hg absolute), measured with an electronic micron gauge placed as close to the system (farthest from the vacuum pump!) as possible—never rely on a coarse compound manifold gauge for deep vacuum! Speed evacuation by using short, large-diameter vacuum-rated hoses and removing Schrader valve cores. Perform a Standing Vacuum Decay Test by isolating the vacuum pump with a blank-off valve: if pressure rises slightly and levels off (stabilizes), moisture is still boiling off; if pressure climbs steadily toward 0 psig, a physical system leak exists! For pressure leak testing, use ONLY DRY NITROGEN equipped with a proper pressure regulator and relief valve (never exceed the system’s low-side test pressure!)—NEVER use oxygen or compressed air, which can explode violently upon contacting compressor oil! Use a Pressure-Temperature (P-T) chart to detect non-condensables: if a stabilized recovery cylinder’s pressure reads noticeably HIGHER than saturation pressure at ambient temperature, trapped air/nitrogen is inside!',
        examples: [
          'Checking a recovery tank of R-134a sitting overnight in a 75°F shop: P-T chart says ~79 psig, yet the gauge reads 105 psig -> non-condensables (air) are trapped inside!',
          'Standing vacuum test: after closing the pump isolation valve at 350 microns, the gauge rises to 900 microns and holds steady -> residual moisture is vaporizing (continue vacuuming, not a leak!).',
          'Adding a tiny trace of system refrigerant alongside regulated dry nitrogen lets an electronic detector pinpoint micro-leaks legally when pressure-testing.',
        ],
        nonExamples: [
          'Pressurizing a suspected evaporator leak with shop compressed air or welding oxygen cylinders (severe explosion hazard with POE/mineral oil!).',
          'Checking whether a system reached 500 microns using an analog compound gauge marked only in inches of mercury.',
        ],
        misconception: 'Many trainees think ANY pressure rise during a standing vacuum test proves a physical leak; a rise that FLATTENS/STABILIZES indicates trapped moisture boiling into vapor, whereas a continuous unbroken climb signals a true leak!',
        dataRows: [
          ['Deep Vacuum', 'Target <= 500 microns on electronic micron gauge; short wide hoses, pull cores', 'Trusting an analog manifold gauge to verify 500-micron dehydration'],
          ['Decay Test', 'Rises then stabilizes = moisture · Rises steadily nonstop = physical leak', 'Tearing apart braze joints when a leveling rise merely reflects moisture'],
          ['Leak Test Gas', 'Dry Nitrogen WITH pressure regulator (+ optional trace); NEVER O2 or air!', 'Connecting an unregulated 2,200 psig nitrogen tank directly to a coil'],
        ],
        retrieval: [
          'During an isolated standing vacuum decay test, how do you distinguish residual moisture from a physical system leak?',
          'Why is pressurizing a refrigeration system with compressed air or oxygen strictly prohibited?',
        ],
        transfer: 'Pull <= 500 microns with short wide hoses, interpret standing decay rise (level = moisture, continuous = leak), test ONLY with regulated dry nitrogen, and spot air via P-T charts.',
        check: {
          prompt: 'Which inert pressurized gas—always paired with a pressure regulator—is the standard safe medium for pressure-testing HVAC lines for leaks?',
          choices: [
            'Dry nitrogen',
            'Compressed shop air lines',
            'Pure medical welding oxygen',
            'Liquid propane fuel vapor',
          ],
          answerIndex: 0,
          rationale: 'Dry nitrogen equipped with a pressure regulator safely pressurizes refrigeration circuits for leak testing without introducing moisture or creating the explosive oil-combustion risk of oxygen or compressed air.',
        },
      },
    ],
  },
  {
    unit: 2,
    title: 'Chapter 2: Type I — Small Appliances (<= 5 lb), Recovery & Hydrocarbon Safety',
    summary: 'Apply Type I small-appliance definitions, enforce 80%/90% and 4 in. Hg recovery rules, master passive vs. active recovery, handle R-290/R-600a and A2L safety, and verify piercing valves and disposal records.',
    sections: [
      {
        heading: 'Type I Small Appliances Definition (<= 5 lb Factory-Charged) & Scope',
        keyTerms: ['Type I small appliance', '5-pound charge ceiling', 'hermetically sealed factory charge', 'Section 609 MVAC exclusion', 'EPA certified recovery gear'],
        content: 'EPA Section 608 defines a Type I Small Appliance strictly by THREE simultaneous criteria: any product manufactured, charged, and hermetically sealed in a factory containing 5 POUNDS OR LESS of refrigerant! Classic Type I examples include household refrigerators, residential freezers, window air conditioners, packaged terminal air conditioners (PTACs), portable room ACs, dehumidifiers, drinking water coolers, and compact self-contained ice makers or vending machines. Watch the exam boundary traps carefully: a residential split-system central air conditioner holding 4 pounds of R-410A is NOT a Type I small appliance because it is field-installed/field-charged rather than factory hermetically sealed (it requires Type II certification!); likewise, Motor Vehicle Air Conditioners (MVACs) are regulated under Clean Air Act Section 609 rather than Section 608 Type I! Technicians must hold Type I or Universal certification to open any regulated small-appliance refrigeration circuit, and recovery equipment must meet EPA/AHRI 740 certification standards.',
        examples: [
          'A hotel PTAC unit factory-charged and hermetically sealed with 3.2 lb of R-410A -> qualifies squarely as a Type I Small Appliance!',
          'A mini-split residential heat pump shipped with 4.5 lb of refrigerant in the condenser yet connected by field-brazed/flared line sets -> Type II (NOT Type I, because it is not factory hermetically sealed!).',
          'A commercial reach-in bakery cooler factory-charged with 6.5 lb of R-404A -> Type II (exceeds the strict 5.0 lb ceiling!).',
        ],
        nonExamples: [
          'Servicing a passenger car’s R-134a MVAC system using an EPA Section 608 Type I card instead of Section 609 certification.',
          'Classifying a field-charged 4-pound ductless split system as a Type I small appliance.',
        ],
        misconception: 'Candidates often focus ONLY on the 5-pound charge limit and forget the "factory-charged AND hermetically sealed" clause; field-assembled split systems <= 5 lb require Type II certification, not Type I!',
        dataRows: [
          ['Type I 3 Rules', 'Factory-manufactured + Factory-charged + Hermetically sealed + <= 5 lb', 'Calling a 4 lb field-piped mini-split a Type I small appliance'],
          ['Typical Units', 'Home fridges, freezers, window ACs, PTACs, dehumidifiers, water coolers', 'Treating a 6 lb factory reach-in freezer as Type I (> 5 lb = Type II!)'],
          ['MVAC Exclusion', 'Car/truck MVACs require Section 609 certification, NOT Section 608 Type I', 'Using a Type I card to recharge automobile air conditioning'],
        ],
        retrieval: [
          'What three criteria must an appliance satisfy to qualify as an EPA Section 608 Type I Small Appliance?',
          'Why does a 4-pound residential split-system air conditioner require Type II rather than Type I certification?',
        ],
        transfer: 'Verify ALL three Type I tests (factory-charged + hermetically sealed + <= 5 lb) and exclude MVACs (Section 609) and field-piped split systems (Type II).',
        check: {
          prompt: 'What is the maximum factory-sealed refrigerant charge allowed for an appliance to qualify under EPA Section 608 Type I Small Appliance regulations?',
          choices: [
            '5 pounds',
            '15 pounds covering passive recovery gear',
            '50 pounds matching leak-repair rules',
            '200 pounds matching commercial chillers',
          ],
          answerIndex: 0,
          rationale: 'EPA 40 CFR 82.152 defines a small appliance as any unit manufactured, charged, and hermetically sealed in a factory with 5 pounds or less of refrigerant.',
        },
      },
      {
        heading: 'Type I Recovery Requirements (80% vs. 90% / 4 in. Hg Vacuum)',
        keyTerms: ['90 percent working compressor', '80 percent non-working compressor', '4 inches Hg vacuum', 'November 15 1993 cutoff', 'AHRI 740 recovery standard'],
        content: 'EPA Type I recovery standards depend on TWO variables: the recovery equipment’s manufacture date (before vs. on/after November 15, 1993) and whether the small appliance’s compressor is OPERATING! Memorize the exact Type I matrix: (1) Recovery equipment manufactured BEFORE November 15, 1993 must recover at least 80% of the refrigerant (whether the appliance compressor runs or not) OR achieve a 4-inch Hg vacuum; (2) Recovery equipment manufactured ON OR AFTER November 15, 1993 must recover at least **90%** of the refrigerant when the appliance compressor is OPERATING, OR at least **80%** when the appliance compressor is NOT operating—OR achieve a **4-inch Hg vacuum** in either case! Notice that 4 in. Hg vacuum satisfies Type I recovery across ALL dates and compressor states! When recovering from a small appliance with a burned-out/inoperative compressor, accessing both high and low sides and gently warming/tapping the compressor shell helps release refrigerant trapped in crankcase oil so you hit the 80% threshold cleanly.',
        examples: [
          'Modern (2024) EPA-certified active recovery unit servicing a window AC with a running compressor -> must recover >= 90% of refrigerant (or pull to 4 in. Hg vacuum).',
          'Modern recovery unit servicing a household refrigerator with a seized/dead compressor -> must recover >= 80% of refrigerant (or pull to 4 in. Hg vacuum).',
          'Legacy 1992 pre-cutoff recovery unit servicing a dehumidifier with a working compressor -> required efficiency is 80% (or 4 in. Hg vacuum).',
        ],
        nonExamples: [
          'Stopping recovery on a working-compressor window AC after removing only 75% of the charge with a post-1993 machine.',
          'Assuming you must pull a Type I household refrigerator down to 15 in. Hg vacuum (15 in. Hg applies to large >= 200 lb Type II systems, not Type I!).',
        ],
        misconception: 'Test-takers frequently invert the 80% and 90% numbers or forget that a 4-inch Hg vacuum satisfies Type I recovery regardless of compressor status; Working + Post-1993 = 90%, Non-working or Pre-1993 = 80%, or 4 in. Hg vacuum!',
        dataRows: [
          ['Post-Nov 15 1993', 'Operating compressor = 90% · Non-operating = 80% · OR 4 in. Hg vacuum', 'Applying 80% to a working compressor on post-1993 recovery gear'],
          ['Pre-Nov 15 1993', '80% regardless of compressor status · OR 4 in. Hg vacuum', 'Requiring 90% efficiency from pre-November 15, 1993 equipment'],
          ['Oil-Trapped Vapor', 'Access high & low sides, safely warm/defrost, wait for pressure rebound', 'Disconnecting immediately without checking for dissolved refrigerant rebound'],
        ],
        retrieval: [
          'Using recovery equipment built after November 15, 1993, what recovery percentage is required for a small appliance with an operating versus non-operating compressor?',
          'What exact vacuum level satisfies EPA Type I recovery requirements regardless of compressor status?',
        ],
        transfer: 'Lock in Type I numbers: 90% (working, post-93), 80% (dead compressor or pre-93), or 4 in. Hg vacuum—and check for pressure rebound from compressor oil.',
        check: {
          prompt: 'When using recovery equipment manufactured after November 15, 1993 on a Type I small appliance whose compressor is OPERATING, what minimum percentage of refrigerant must be recovered if not pulling 4 in. Hg vacuum?',
          choices: [
            '90 percent',
            '80 percent applied only to seized units',
            '65 percent baseline factory allowance',
            '50 percent partial vapor bleed target',
          ],
          answerIndex: 0,
          rationale: 'Post-November 15, 1993 recovery equipment must capture at least 90% of the refrigerant from a Type I small appliance when the compressor operates (80% if non-operating), or pull 4 in. Hg vacuum.',
        },
      },
      {
        heading: 'Passive vs. Active Recovery & System-Dependent Bag/Cylinder Methods',
        keyTerms: ['active self-contained recovery', 'passive system-dependent recovery', '15-pound passive limit', 'non-pressurized recovery bag', 'high and low side access'],
        content: 'Type I technicians use two distinct recovery architectures: (1) ACTIVE (Self-Contained) Recovery Equipment incorporates its own internal compressor or pump to pull refrigerant out into a recovery cylinder—working efficiently whether the appliance’s compressor runs or is dead! (2) PASSIVE (System-Dependent) Recovery Equipment has NO internal compressor; instead, it relies on the appliance’s own internal pressure and/or operating compressor to push refrigerant into a non-pressurized recovery bag or a pre-evacuated recovery cylinder! EPA restricts passive (system-dependent) recovery strictly to appliances containing **15 POUNDS OR LESS** of refrigerant (making it ideal for Type I small appliances <= 5 lb). When performing passive recovery on a small appliance with an INOPERATIVE compressor, you MUST connect to BOTH the high and low sides of the system (since the dead compressor and capillary tube restrict flow) and safely heat the compressor/evaporator (e.g., defrost heater or warm cloth—NEVER an open flame!) and tap the compressor gently to liberate refrigerant dissolved in oil.',
        examples: [
          'Using a system-dependent non-pressurized recovery bag on a 10-ounce domestic refrigerator with a working compressor: connect to the high-side discharge/process line so the compressor pumps refrigerant directly into the bag.',
          'Performing passive recovery into an evacuated cylinder on a freezer with a burned-out compressor: tap BOTH high and low sides, activate defrost heaters, and chill the recovery cylinder so pressure differential drives >= 80% transfer.',
          'Before using any passive recovery bag, inspect for pinholes/leaks and NEVER connect a non-pressurized bag to a high-pressure system without verifying bag capacity!',
        ],
        nonExamples: [
          'Attempting passive system-dependent recovery on a 25-pound commercial rooftop unit (exceeds the 15-pound EPA passive limit!).',
          'Connecting only to the low side of a dead-compressor refrigerator during passive recovery and leaving half the charge trapped behind the capillary tube.',
        ],
        misconception: 'Candidates frequently think passive recovery cannot work at all if the appliance compressor is dead; passive recovery CAN still recover >= 80% from a dead-compressor small appliance if you access BOTH high and low sides and use heat/evacuated-cylinder pressure differentials!',
        dataRows: [
          ['Active vs Passive', 'Active = own pump (any unit) · Passive = uses system pressure/compressor', 'Using passive recovery on a 20 lb rooftop unit (max limit is 15 lb!)'],
          ['Passive Dead Comp', 'Access BOTH high & low sides + defrost/warm safely + evacuated cylinder', 'Connecting a passive cylinder to only one side with a dead compressor'],
          ['Active Advantage', 'Reaches 4 in. Hg vacuum quickly even when compressor windings are open', 'Applying an open brazing torch to warm a sealed refrigerator compressor'],
        ],
        retrieval: [
          'What is the maximum appliance refrigerant charge on which EPA allows passive (system-dependent) recovery equipment to be used?',
          'When performing passive recovery on a small appliance with an inoperative compressor, why must you tap both the high and low sides?',
        ],
        transfer: 'Keep passive recovery strictly <= 15 lb, tap BOTH high and low sides on dead compressors, chill the recovery cylinder, and never apply open flame to speed transfer.',
        check: {
          prompt: 'What is the maximum refrigerant charge allowed in an appliance for a technician to legally use passive (system-dependent) recovery equipment?',
          choices: [
            '15 pounds',
            '50 pounds matching leak triggers',
            '200 pounds matching large Type II units',
            '100 pounds matching small rack systems',
          ],
          answerIndex: 0,
          rationale: 'EPA regulations restrict system-dependent (passive) recovery equipment strictly to appliances containing 15 pounds or less of refrigerant, such as Type I small appliances.',
        },
      },
      {
        heading: 'Hydrocarbon (R-290, R-600a) & A2L Safety, Venting Exemptions & Tools',
        keyTerms: ['R-290 propane R-600a isobutane', 'A3 flammable hydrocarbon', 'red process tube marking', 'Lokring mechanical crimp', 'spark-free A2L tools'],
        content: 'Modern household refrigerators, freezers, and self-contained commercial display cases increasingly use ultra-low-GWP Hydrocarbon (HC) refrigerants—specifically R-290 (propane, GWP 3, ASHRAE A3) and R-600a (isobutane, GWP 3, ASHRAE A3)—as well as A2L blends (R-32, R-454B) in room ACs and PTACs. Under EPA SNAP rules, hydrocarbons R-290, R-600a, and R-441A are EXEMPT from the Section 608 venting prohibition in their approved end-uses (charge capped typically at 57g–150g depending on appliance class), meaning EPA does NOT mandate recovering them into a cylinder—HOWEVER, they are highly flammable (A3)! Never vent indoors near pilot lights, switches, or motors; disperse safely outdoors in a well-ventilated ignition-free area! Identify hydrocarbon units by RED markings (red process tubes, red stripes, flame warning triangles). When servicing R-290/R-600a systems: NEVER braze or sweat fittings while hydrocarbon is present (use mechanical crimp fittings like Lokring, or purge thoroughly with dry nitrogen!), use spark-free/intrinsically safe vacuum pumps and combustible-gas leak detectors, ground work surfaces, and keep a Class B fire extinguisher on hand. Unlike hydrocarbons, A2L refrigerants (R-32, R-454B) ARE regulated under the venting prohibition and MUST be recovered using A2L-rated spark-free recovery gear!',
        examples: [
          'Spotting a 1-inch red sleeve on a refrigerator compressor process stub immediately alerts the technician that the system contains flammable R-600a isobutane.',
          'Repairing a sealed-system compressor on an R-290 commercial reach-in (140g charge): evacuate/vent safely outdoors away from sparks, flush with dry nitrogen, and seal replacement joints with mechanical Lokring fittings.',
          'Servicing a window AC charged with A2L R-32: you MUST recover R-32 with an A2L-rated spark-free recovery machine because R-32 is NOT exempt from the Section 608 venting ban!',
        ],
        nonExamples: [
          'Using a standard sparking brushed-motor recovery unit to pull R-290 propane out of a beverage cooler (severe ignition/explosion hazard!).',
          'Venting R-32 or R-454B into the atmosphere assuming all flammable refrigerants share the hydrocarbon venting exemption.',
        ],
        misconception: 'Technicians frequently lump A2L (R-32/R-454B) and A3 hydrocarbons (R-290/R-600a) together on venting rules; ONLY SNAP-approved hydrocarbons (R-290, R-600a, R-441A in approved end-uses) are exempt from Section 608 venting—A2L HFC/HFO blends MUST still be recovered!',
        dataRows: [
          ['HC Venting Rule', 'R-290/R-600a/R-441A exempt in SNAP end-uses; disperse safely outdoors!', 'Venting A2L R-32 or R-454B believing they share the HC exemption'],
          ['HC Service Safety', 'Red tube markings · NO brazing w/ HC · Lokring crimps · Spark-free tools', 'Sweating a compressor stub with a torch before purging R-600a with N2'],
          ['Charge Caps', 'Household/retail HC tightly charge-capped (e.g., 57g–150g) to stay below LFL', 'Overcharging a 60g R-600a home fridge with 10 oz of commercial propane'],
        ],
        retrieval: [
          'What visual color marking on a small appliance’s service/process tubing warns of a flammable hydrocarbon refrigerant?',
          'Why must R-32 be recovered with A2L-rated equipment whereas R-600a in a household fridge is exempt from EPA venting recovery?',
        ],
        transfer: 'Spot red markings for A3 hydrocarbons, never torch/braze unpurged HC lines, use spark-free tools and mechanical crimps, and ALWAYS recover A2L refrigerants.',
        check: {
          prompt: 'Which flammable hydrocarbon refrigerant classified as ASHRAE A3 is widely used in modern household refrigerators and exempt from EPA Section 608 recovery in approved SNAP end-uses?',
          choices: [
            'R-600a isobutane',
            'R-410A high-pressure HFC blend',
            'R-123 low-pressure HCFC chiller fluid',
            'R-404A supermarket HFC refrigerant',
          ],
          answerIndex: 0,
          rationale: 'R-600a (isobutane, ASHRAE A3, GWP 3) is standard in modern domestic refrigerators and is SNAP-exempt from the Section 608 venting ban, though strict ignition-free safety rules apply.',
        },
      },
      {
        heading: 'Service Apertures, Piercing Valves, Non-Condensables & Disposal',
        keyTerms: ['piercing line-tap valve', 'zero psig air intrusion', 'contaminated mixed charge', 'final disposer verification', '3-year disposal records'],
        content: 'Because Type I small appliances are factory-hermetically sealed, they usually lack factory service ports—requiring technicians to install a temporary Piercing (Line-Tap) Valve to recover refrigerant! Follow strict piercing-valve rules: install ONLY on copper or aluminum tubing (never steel!), verify tight gasket seating, and NEVER leave a saddle/piercing valve permanently installed on a repaired system because rubber gaskets deteriorate and leak (always braze/crimp a permanent Schrader access port or pinch-off!). Before starting active recovery, check system pressure first: if pressure reads 0 psig, DO NOT pull a vacuum into your recovery cylinder—the system is empty or ruptured, and running the recovery pump will draw atmospheric air and moisture into your recovery tank! If a refrigerator shows suspiciously high static pressure or foul burnt odor (indicating mixed refrigerants or compressor burnout), recover into a dedicated separate recovery cylinder and never mix it with clean stock. At end-of-life Disposal, the FINAL DISPOSER (scrap metal recycler or landfill) is legally responsible for either recovering remaining refrigerant OR obtaining a signed written statement from the supplier verifying that refrigerant was properly evacuated—retaining disposal verification records for 3 YEARS!',
        examples: [
          'Checking a leaking window AC before recovery: gauge shows 0 psig -> stop; do not run the recovery pump into your clean R-410A tank because you will contaminate the entire tank with air!',
          'Recovering a domestic fridge that smells strongly of acid after a compressor burnout: use a dedicated recovery cylinder + inline suction filter-drier to protect your recovery machine.',
          'A scrap-metal yard accepts 20 used dehumidifiers from an appliance retailer -> the scrap yard must obtain a signed verification form listing date, retailer name, and certifying evacuation (retained 3 years).',
        ],
        nonExamples: [
          'Leaving a bolt-on piercing valve permanently clamped to the suction line of a repaired customer refrigerator.',
          'Installing a piercing valve on steel tubing or pulling a deep vacuum on a cracked evaporator reading 0 psig.',
        ],
        misconception: 'Technicians often think EPA requires the original appliance technician to keep disposal receipts; under 40 CFR 82.155, the FINAL DISPOSER (scrap yard/landfill) is legally responsible for recovering refrigerant or keeping signed supplier verification statements for 3 years!',
        dataRows: [
          ['Piercing Valves', 'Copper/aluminum tubing ONLY; temporary recovery ONLY—never leave permanent', 'Leaving a gasketed saddle piercing valve on a finished customer repair'],
          ['Zero-PSIG Rule', 'Check pressure first; never pull vacuum at 0 psig into recovery cylinder', 'Pumping air through a cracked 0 psig coil into a clean recovery tank'],
          ['Final Disposal', 'Final disposer recovers OR holds signed supplier verification (3 years)', 'Assuming scrap yards can crush sealed fridges without evacuation proof'],
        ],
        retrieval: [
          'Why should a technician never leave a bolt-on piercing valve permanently installed on a repaired small appliance?',
          'Who bears legal responsibility for verifying refrigerant removal before crushing a discarded small appliance, and how long must records be kept?',
        ],
        transfer: 'Use piercing valves only temporarily on copper/aluminum, check for 0 psig before recovering to avoid air contamination, isolate burned/mixed charges, and keep 3-year disposal verification records.',
        check: {
          prompt: 'Before crushing a discarded household refrigerator, who is legally responsible under EPA Section 608 for either recovering the refrigerant or retaining a signed evacuation verification statement for 3 years?',
          choices: [
            'The final disposer',
            'The original factory assembler',
            'The local electric utility company',
            'The homeowner who purchased it',
          ],
          answerIndex: 0,
          rationale: 'Under 40 CFR 82.155, the final disposer (such as a scrap recycler or landfill operator) must either recover remaining refrigerant or collect and retain signed supplier verification statements for 3 years.',
        },
      },
    ],
  },
  {
    unit: 3,
    title: 'Chapter 3: Type II — High-Pressure Appliances, Evacuation, Leak Repair & Recovery',
    summary: 'Service high- and very-high-pressure systems, enforce exact Table 1 evacuation levels (0/10/15 in. Hg), compute 10%/20%/30% annualized leak rates, run push-pull recovery, and diagnose superheat and subcooling.',
    sections: [
      {
        heading: 'High- & Very-High-Pressure Appliances (R-410A, R-22, R-32, R-454B)',
        keyTerms: ['high-pressure boiling point', 'very-high-pressure cascade', 'R-410A 800 psig gauges', 'DOT 4BA400 cylinder rating', 'medium-pressure Type II'],
        content: 'EPA Section 608 Type II covers High-Pressure, Medium-Pressure (non-small), and Very-High-Pressure stationary appliances! By boiling point at 1 atmosphere: High-Pressure refrigerants boil between -50°C and +10°C (R-22, R-410A, R-404A, R-407C, R-507A, R-32, R-454B—used in residential split ACs, heat pumps, rooftop package units, supermarket racks, and walk-in coolers); Medium-Pressure refrigerants (like R-134a, R-12, R-409A in systems > 5 lb or field-piped) are also serviced under Type II certification; Very-High-Pressure refrigerants boil BELOW -50°C (R-13, R-23, R-503, R-508B—used in ultra-low-temperature cascade biomedical freezers!). Because R-410A operates at roughly 60% higher pressures than R-22 (high side frequently 350–450+ psig in hot weather!), servicing R-410A requires high-side manifold gauges rated to at least 800 psig, hoses rated >= 800 psig working pressure, and DOT 4BA400 / 4BW400 recovery cylinders rated >= 400 psig service pressure! Likewise, A2L high-pressure replacements R-32 (GWP 675) and R-454B (GWP 466) require A2L-compatible recovery equipment and leak-detection sensors.',
        examples: [
          'A supermarket freezer rack holding 350 lb of R-404A and a residential 3-ton split heat pump holding 7 lb of R-454B both require Type II or Universal certification.',
          'A hospital -80°C ultra-low cascade freezer containing R-23 or R-508B is a Very-High-Pressure Type II appliance.',
          'Never recover R-410A into an older 260-psig-rated DOT 4BA300 recovery cylinder built only for R-22/R-134a—always verify 400 psig rating (DOT 4BA400/4BW400)!',
        ],
        nonExamples: [
          'Using standard R-22 gauges (500 psig max high side) or a 300-psig cylinder to service an R-410A condensing unit.',
          'Classifying R-123 centrifugal chillers as Type II high-pressure systems (R-123 is a Type III low-pressure refrigerant!).',
        ],
        misconception: 'Candidates frequently forget that Medium-Pressure systems > 5 lb (like a 40 lb R-134a walk-in cooler) AND Very-High-Pressure cascade systems (R-23, R-503) both fall under Type II certification—and have different Table 1 evacuation levels!',
        dataRows: [
          ['Pressure Tiers', 'High (-50°C to +10°C: R-410A/R-22/R-32/R-454B) · Very-High (<-50°C: R-13/R-23/R-503)', 'Putting R-23 cascade freezers under Type III instead of Type II'],
          ['R-410A Gear Spec', '~60% higher pressure than R-22 · 800 psig gauges/hoses · DOT 4BA400/4BW400 tank', 'Recovering R-410A into an older 300-psig-rated R-22 recovery tank'],
          ['A2L Transition', 'R-32 (GWP 675) & R-454B (GWP 466) replace R-410A; require A2L-rated recovery', 'Treating R-454B as a drop-in retrofit for existing R-410A units'],
        ],
        retrieval: [
          'What minimum cylinder service pressure rating and high-side gauge rating are required when servicing R-410A systems?',
          'Name two Very-High-Pressure refrigerants covered under EPA Type II certification.',
        ],
        transfer: 'Verify pressure tier (High, Medium >5 lb, Very-High = Type II), enforce 400-psig cylinders and 800-psig gauges for R-410A, and never drop A2L into legacy R-410A equipment.',
        check: {
          prompt: 'Which refrigerant belongs to the Very-High-Pressure category (boiling point below -50°C at atmospheric pressure) used in ultra-low-temperature cascade freezers?',
          choices: [
            'R-23',
            'R-123 centrifugal chiller fluid',
            'R-134a medium-pressure cooler gas',
            'R-600a household fridge hydrocarbon',
          ],
          answerIndex: 0,
          rationale: 'R-23 (along with R-13, R-503, and R-508B) boils below -50°C at 1 atmosphere and is regulated as a Very-High-Pressure refrigerant under EPA Type II.',
        },
      },
      {
        heading: 'Type II Required Evacuation Levels (0, 10, 15 in. Hg by Charge & Date)',
        keyTerms: ['EPA Table 1 evacuation levels', '0 inches Hg under 200 lb', '15 inches Hg 200 lb or more', '10 inches Hg medium pressure', '0 psig major leak exception'],
        content: 'EPA Section 608 Table 1 Evacuation Levels are tested heavily on EVERY Type II exam—memorize every cell cold! Before opening a Type II appliance for disposal or a Major Repair (using post-November 15, 1993 recovery equipment): (1) High-Pressure appliance (R-22, R-410A, R-404A, R-407C, R-32, R-454B) containing **LESS THAN 200 lb** -> **0 inches of Hg** (atmospheric pressure, 0 psig!); (2) High-Pressure appliance containing **200 lb OR MORE** -> **15 inches of Hg vacuum**! (Pre-Nov 15, 1993 gear = 4 in. Hg!); (3) Medium-Pressure / other HCFC/HFC (R-12, R-134a, R-401A, R-409A) **< 200 lb** -> **10 inches of Hg vacuum** (pre-1993 = 4 in. Hg); (4) Medium-Pressure **>= 200 lb** -> **15 inches of Hg vacuum** (pre-1993 = 4 in. Hg); (5) Very-High-Pressure appliance (R-13, R-23, R-503) of ANY charge size -> **0 inches of Hg**! CRITICAL EXCEPTIONS: if a major leak makes pulling vacuum impossible without sucking in air, OR when opening an appliance for a non-major repair (or isolating a leaking section), evacuate only to **0 psig** (atmospheric pressure) instead of pulling a deep vacuum!',
        examples: [
          'Replacing a failed compressor (Major Repair) on a 12-pound residential R-410A heat pump with a 2023 recovery unit -> High-Pressure < 200 lb -> required evacuation level = **0 in. Hg** (0 psig)!',
          'Replacing a condenser coil on a 250-pound supermarket R-404A rack with a modern recovery unit -> High-Pressure >= 200 lb -> required evacuation level = **15 in. Hg vacuum**!',
          'Replacing an evaporator on an 80-pound R-134a commercial cooler with a post-1993 recovery unit -> Medium-Pressure < 200 lb -> required evacuation level = **10 in. Hg vacuum**!',
        ],
        nonExamples: [
          'Pulling 15 in. Hg vacuum on a 6-pound residential R-22 split AC thinking all R-22 units require 15 in. Hg (only >= 200 lb requires 15 in. Hg; < 200 lb is 0 in. Hg!).',
          'Pulling a 15 in. Hg vacuum on a supermarket coil with a gaping ruptured copper line (pulls air and moisture into the recovery cylinder—stop at 0 psig!).',
        ],
        misconception: 'The #1 Type II exam trap is confusing High-Pressure < 200 lb (**0 in. Hg**) with Medium-Pressure < 200 lb (**10 in. Hg**) and >= 200 lb (**15 in. Hg**)—and forgetting that pre-Nov 15, 1993 gear uses **4 in. Hg** for medium and >= 200 lb high-pressure!',
        dataRows: [
          ['High-Pressure', '< 200 lb = 0 in. Hg · >= 200 lb = 15 in. Hg (post-93) / 4 in. Hg (pre-93)', 'Applying 10 in. Hg or 15 in. Hg to a 10 lb residential R-410A split AC'],
          ['Medium-Pressure', '< 200 lb = 10 in. Hg (post-93) · >= 200 lb = 15 in. Hg · Pre-93 = 4 in. Hg', 'Using 0 in. Hg on a 60 lb R-134a commercial walk-in cooler'],
          ['Very-High & Leak', 'Very-High (R-13/23/503) = 0 in. Hg · Major leak / non-major = 0 psig max', 'Pulling 15 in. Hg on a cracked leaking pipe and sucking air into cylinder'],
        ],
        retrieval: [
          'Using modern post-1993 recovery gear, state the exact required evacuation level for: (a) 15 lb R-410A AC, (b) 220 lb R-404A rack, (c) 75 lb R-134a cooler, and (d) 100 lb R-23 cascade freezer.',
          'At what pressure must recovery stop if a major physical leak prevents pulling a vacuum without drawing air into the system?',
        ],
        transfer: 'Memorize post-93 Type II Table 1: High <200 = 0, High >=200 = 15, Med <200 = 10, Med >=200 = 15, Very-High = 0, Major Leak = 0 psig!',
        check: {
          prompt: 'Using recovery equipment manufactured after November 15, 1993, to what vacuum level must a technician evacuate a high-pressure R-404A supermarket rack holding 250 pounds of refrigerant before a major repair?',
          choices: [
            '15 inches Hg',
            '0 inches Hg atmospheric pressure',
            '4 inches Hg legacy small-unit limit',
            '25 mm Hg absolute chiller vacuum',
          ],
          answerIndex: 0,
          rationale: 'Under EPA Table 1, any high-pressure appliance containing 200 pounds or more of refrigerant must be evacuated to 15 inches of Hg vacuum when using post-November 15, 1993 equipment.',
        },
      },
      {
        heading: 'Leak Repair Thresholds (10%/20%/30%), Verification & Retrofit Timelines',
        keyTerms: ['10 20 30 percent triggers', 'annualized leak rate formula', '30-day repair deadline', '10-day follow-up verification', '125 percent chronic leaker'],
        content: 'EPA Section 608 Leak Repair rules apply to appliances containing **50 POUNDS OR MORE** of regulated refrigerant! Memorize the three annual leak-rate triggers: **10%** for Comfort Cooling, **20%** for Commercial Refrigeration, and **30%** for Industrial Process Refrigeration (IPR)! Compute the Annualized Leak Rate whenever refrigerant is added: `Annualized % = (lbs Added / Full Charge lbs) × (365 / Days Since Last Addition) × 100` (or Rolling Average = `(lbs Added in Past 365 Days / Full Charge) × 100`). Once triggered, the owner/operator must repair leaks within **30 DAYS** (120 days if IPR requires an industrial process shutdown) to bring the rate below threshold! Every required repair demands TWO verification tests: an **Initial Verification Test** (before adding refrigerant back into the repaired circuit) AND a **Follow-up Verification Test** within **10 DAYS** after the initial test passes! If repairs cannot be completed within 30 days, develop a written **Retrofit or Retirement Plan** within 30 days and finish the retrofit/retirement within **1 YEAR** (12 months). Appliances leaking **>= 125%** of full charge in a calendar year are Chronic Leakers requiring an EPA report by **March 1** of the next year! Ongoing leak inspections are required **quarterly** for >= 500 lb Commercial/IPR and **annually** for 50–499 lb Commercial/IPR and >= 50 lb Comfort Cooling.',
        examples: [
          'Annualized math: a 150 lb Commercial Refrigeration rack receives 12 lb of R-404A 120 days after its last top-off -> `(12 / 150) × (365 / 120) × 100 = 24.33%` -> EXCEEDS 20% trigger -> 30-day repair mandatory!',
          'A 200 lb Comfort Cooling rooftop unit receives 3 lb after 180 days -> `(3 / 200) × (365 / 180) × 100 = 3.04%` -> below 10% trigger (no mandatory 30-day repair yet, though good practice!).',
          'A 100 lb comfort-cooling chiller leaks 130 lb across one calendar year (130% >= 125%) -> owner must submit a Chronic Leaker report to EPA by March 1 of the following year.',
        ],
        nonExamples: [
          'Adding refrigerant to a leaking 40-pound comfort-cooling unit and assuming EPA’s mandatory 30-day leak-repair rule applies (threshold begins at >= 50 pounds!).',
          'Skipping the 10-day Follow-Up Verification Test because the Initial Verification Test passed before recharging.',
        ],
        misconception: 'Students constantly mix up the three trigger rates (10% Comfort / 20% Commercial / 30% IPR) or forget that the Initial Verification Test happens BEFORE recharging while the Follow-Up Verification Test occurs within 10 days AFTER!',
        dataRows: [
          ['Leak Triggers (>=50 lb)', 'Comfort Cooling = 10% · Commercial Refrig = 20% · IPR = 30%', 'Applying the 30% IPR trigger to a supermarket Commercial rack (20%!)'],
          ['Repair & Verify', 'Repair <= 30d (120d IPR shutdown) · Initial Verify (pre-charge) + Follow-Up <= 10d', 'Recharging the system before running the Initial Verification Test'],
          ['Retrofit & Chronic', 'Plan <= 30d, finish <= 1 year · >= 125% annual leak -> report EPA by March 1', 'Allowing 2 years to complete a standard Retrofit or Retirement Plan'],
        ],
        retrieval: [
          'Compute the annualized leak rate when 15 lb of refrigerant is added to a 300 lb Comfort Cooling system 120 days after the previous addition—does it trigger mandatory repair?',
          'Compare the timing of the Initial Verification Test and the Follow-Up Verification Test after repairing a regulated leak.',
        ],
        transfer: 'Anchor >= 50 lb -> 10/20/30%, 30-day repair, Initial (pre-charge) + 10-day Follow-Up verification, 1-year retrofit/retirement, and 125% March 1 chronic leaker report.',
        check: {
          prompt: 'Under EPA Section 608 leak-repair rules for appliances holding 50 pounds or more, what is the maximum annual leak rate trigger for Commercial Refrigeration equipment?',
          choices: [
            '20 percent',
            '10 percent reserved for comfort cooling',
            '30 percent applied to industrial process',
            '125 percent chronic annual reporting trigger',
          ],
          answerIndex: 0,
          rationale: 'EPA Section 608 sets annual leak-rate triggers at 10% for Comfort Cooling, 20% for Commercial Refrigeration, and 30% for Industrial Process Refrigeration (IPR) systems >= 50 lb.',
        },
      },
      {
        heading: 'Liquid vs. Vapor Recovery, Push-Pull Recovery & Oil Trapping Prevention',
        keyTerms: ['liquid first then vapor', 'push-pull liquid recovery', 'recovery cylinder cooling', 'refrigerant oil rebound', 'king valve and solenoids'],
        content: 'Maximize recovery speed and prevent oil-trapped refrigerant loss by following disciplined Type II recovery order: ALWAYS recover **LIQUID FIRST**, then switch to **VAPOR** recovery to evacuate down to the required Table 1 vacuum! Liquid recovery moves dense refrigerant far faster than vapor and drastically reduces compressor wear on the recovery machine. For large systems (> 15–20 lb) equipped with accessible liquid and vapor ports and an unobstructed liquid path, use the **Push-Pull Liquid Recovery Method** (the fastest method!): connect the system’s liquid port directly to the recovery cylinder’s liquid port, connect the cylinder’s vapor port to the recovery unit’s INLET, and connect the recovery unit’s OUTLET to the system’s vapor port—so the machine pulls vapor off the top of the cylinder and pushes it into the system’s vapor side, forcing bulk liquid refrigerant straight into the cylinder! Push-Pull CANNOT be used on small appliances (< 10–15 lb), heat pumps with blocked reversing-valve paths, or final vapor evacuation. After hitting target vacuum, ALWAYS wait **several minutes** (5–10 minutes) to confirm pressure does not rebound as refrigerant boils out of compressor crankcase oil! Speed vapor recovery and avoid high head pressure by chilling the recovery cylinder in an ice bath, using short wide hoses, opening solenoid valves/EEVs/king valves, and energizing the crankcase heater if safe.',
        examples: [
          'Push-Pull hookup check: System Liquid -> Cylinder Liquid; Cylinder Vapor -> Recovery Unit IN; Recovery Unit OUT -> System Vapor (switch hoses back to standard vapor mode once liquid stops flowing!).',
          'After pulling a 250 lb rack down to 15 in. Hg vacuum, pressure climbs back to 4 psig within 5 minutes -> dissolved refrigerant is outgassing from crankcase oil; resume recovery until vacuum holds steady!',
          'Closing a liquid-line king valve and running the compressor to pump the charge into the receiver (pump-down) isolates the evaporator for faster service—provided the receiver holds the entire charge safely.',
        ],
        nonExamples: [
          'Running Push-Pull recovery on a 3-pound window air conditioner or trying to finish the final 15 in. Hg vacuum step in Push-Pull mode.',
          'Leaving a liquid-line solenoid valve de-energized/closed during recovery (traps liquid refrigerant behind the closed valve!).',
        ],
        misconception: 'Examinees frequently reverse the Push-Pull hoses or think Push-Pull pulls the final vacuum; Push-Pull moves vapor FROM the cylinder TO the system to push bulk liquid OUT, and you must ALWAYS re-hose for standard Vapor recovery afterward!',
        dataRows: [
          ['Recovery Order', '1. Bulk Liquid first (fastest) -> 2. Vapor recovery -> 3. Wait 5–10m rebound check', 'Recovering an entire 200 lb system strictly as vapor from start to finish'],
          ['Push-Pull Method', 'Sys Liq->Cyl Liq · Cyl Vap->Unit IN · Unit OUT->Sys Vap (large units >15 lb)', 'Using Push-Pull on a 4 lb unit or without switching to vapor mode at end'],
          ['Speed & Oil Tips', 'Chill cylinder, open solenoids/king valves, warm crankcase oil, short wide hoses', 'Disconnecting hoses the instant the gauge touches 15 in. Hg without waiting'],
        ],
        retrieval: [
          'Trace the exact three hose connections used in the Push-Pull liquid recovery method.',
          'Why must a technician wait several minutes after reaching the target evacuation vacuum before disconnecting the recovery machine?',
        ],
        transfer: 'Pull liquid first (Push-Pull on large unobstructed units), switch to vapor, chill the tank, open all solenoids, and wait 5–10 minutes to catch oil-trapped pressure rebound.',
        check: {
          prompt: 'Which recovery technique transfers bulk liquid refrigerant fastest out of large Type II systems (> 15 lb) by pushing vapor from the recovery cylinder back into the system vapor side?',
          choices: [
            'Push-pull method',
            'Passive bag gravity drain',
            'Pure vapor suction throttling',
            'Standing vacuum decay soak',
          ],
          answerIndex: 0,
          rationale: 'The push-pull method creates a pressure differential by pulling vapor from the recovery cylinder and pumping it into the system vapor port, rapidly forcing bulk liquid into the cylinder.',
        },
      },
      {
        heading: 'Major Repairs, Triple Evacuation & Superheat/Subcooling Diagnostics',
        keyTerms: ['major repair 4 components', 'triple evacuation nitrogen', 'superheat suction diagnostic', 'subcooling TXV charging', 'crankcase heater migration'],
        content: 'EPA 40 CFR 82.152 defines a **Major Repair** strictly as maintenance, service, or repair involving removal of ANY of four core components: the **Compressor, Condenser, Evaporator, or Auxiliary Heat Exchanger Coil**! Major repairs require evacuating to the full Table 1 vacuum level (whereas non-major repairs—like swapping a TXV, filter-drier, or pressure switch—allow evacuating to 0 psig if opening or isolating). After major open-system work or a hermetic compressor burnout (acid/moisture contamination!), execute **Triple Evacuation**: pull a deep vacuum, break the vacuum with dry nitrogen to 2–5 psig to sweep moisture vapor, evacuate again, break with dry nitrogen a second time, and pull a final deep vacuum <= 500 microns (plus install oversized suction/liquid acid-scavenging filter-driers!). Verify proper charge and system health with two diagnostic deltas: **Superheat** (`Actual Suction Line Temp - Evaporator Saturation Temp`) verifies fixed-orifice charging and protects compressors (high superheat = starved/undercharged; low superheat = flooded/liquid slugging risk!); **Subcooling** (`Condenser Saturation Temp - Actual Liquid Line Temp`) verifies Thermostatic Expansion Valve (TXV) charging (low subcooling = undercharged; high subcooling = overcharged or condenser restriction!). Prevent off-cycle refrigerant migration into cold compressor oil using a **Crankcase Heater**.',
        examples: [
          'Superheat math: R-410A suction pressure 118 psig (= 40°F saturation) and measured suction-line temperature 52°F -> Superheat `= 52 - 40 = 12°F` (healthy nominal range!).',
          'Subcooling math: condenser saturation temperature 115°F and measured liquid-line temperature 103°F -> Subcooling `= 115 - 103 = 12°F` (nominal TXV charge!).',
          'Replacing a defective high-pressure cutout switch is a NON-major repair; replacing a split-system evaporator coil is a MAJOR repair requiring full Table 1 evacuation.',
        ],
        nonExamples: [
          'Charging a TXV-equipped heat pump strictly by Superheat instead of Subcooling (a healthy TXV modulates to hold superheat constant even when undercharged!).',
          'Breaking a triple-evacuation vacuum with refrigerant instead of dry nitrogen (illegal venting when you pull the next vacuum!).',
        ],
        misconception: 'Technicians frequently swap Superheat and Subcooling formulas or forget which four components define an EPA Major Repair; remember `Superheat = Suction Line - Evap Sat` (fixed orifice) and `Subcooling = Cond Sat - Liquid Line` (TXV), and Major = Compressor, Condenser, Evaporator, Auxiliary Coil!',
        dataRows: [
          ['Major Repair', 'Removal of Compressor, Condenser, Evaporator, or Auxiliary Heat Exchanger', 'Classifying a filter-drier or pressure switch swap as a Major Repair'],
          ['Superheat (Fixed)', 'Actual Suction Temp - Evap Sat Temp (High = starved · Low = liquid flood)', 'Using Superheat alone to judge charge on a TXV-metered system'],
          ['Subcooling (TXV)', 'Cond Sat Temp - Actual Liquid Temp (Low = undercharged · High = overcharged)', 'Reversing the subtraction order (Liquid Temp - Cond Sat)'],
        ],
        retrieval: [
          'List the exact four components whose removal defines an EPA Section 608 Major Repair.',
          'Calculate Subcooling when condenser saturation temperature is 118°F and the liquid line measures 106°F.',
        ],
        transfer: 'Know the 4 Major Repair components, break triple evacuation ONLY with dry nitrogen, charge fixed-orifice by Superheat and TXV by Subcooling, and use crankcase heaters against migration.',
        check: {
          prompt: 'Which diagnostic temperature difference—calculated as Condenser Saturation Temperature minus Actual Liquid Line Temperature—is the primary indicator for charging a TXV-equipped system?',
          choices: [
            'Subcooling',
            'Suction-line superheat delta',
            'Indoor return-supply air drop',
            'Compressor crankcase oil rise',
          ],
          answerIndex: 0,
          rationale: 'Subcooling (Condenser Saturation Temp minus Liquid Line Temp) measures how far liquid refrigerant has cooled below its condensing point and is the primary charging metric for TXV systems.',
        },
      },
    ],
  },
  {
    unit: 4,
    title: 'Chapter 4: Type III — Low-Pressure Centrifugal Chillers, Purge Units & ASHRAE 15',
    summary: 'Master below-atmospheric centrifugal chillers (R-123, R-11, R-1233zd), purge units and <=10 psig leak tests, 25 mm Hg absolute evacuation with freeze prevention, 130°F oil warming, ASHRAE 15 alarms, and decommissioning.',
    sections: [
      {
        heading: 'Low-Pressure Centrifugal Chillers (R-123, R-11, R-1233zd) Below Atmosphere',
        keyTerms: ['low-pressure chiller vacuum', 'R-123 B1 refrigerant', 'centrifugal compressor', '15 psig rupture disc', 'inward air moisture leaks'],
        content: 'EPA Section 608 Type III governs **Low-Pressure Appliances**—primarily large commercial centrifugal chillers using refrigerants whose liquid-phase boiling point at 1 atmosphere exceeds **10°C (50°F)**: legacy CFC R-11 (~75°F BP) and R-113, HCFC **R-123** (~82°F BP, ASHRAE **B1** higher toxicity, low ODP 0.02), and modern ultra-low-GWP HFO **R-1233zd(E)** (~65°F BP, ASHRAE A1)! Because these refrigerants boil above chilled-water temperatures (typically 40°F–45°F), the evaporator—and the entire chiller during off-cycles—operates **BELOW ATMOSPHERIC PRESSURE** (in a vacuum, < 0 psig)! Consequently, leaks in a low-pressure chiller draw **AIR AND MOISTURE INWARD** rather than blowing refrigerant outward! Low-pressure chillers use massive centrifugal compressors, flooded shell-and-tube evaporators, water-cooled shell-and-tube condensers, and a metallic **Rupture Disc** safety relief typically rated at **15 PSIG** (vented safely outdoors!)—NEVER over-pressurize a low-pressure chiller vessel!',
        examples: [
          'During normal chilled-water operation (~38°F–42°F evaporator), an R-123 chiller evaporator sits around 18–20 in. Hg vacuum—meaning any tiny shaft-seal crack pulls humid machinery-room air inward.',
          'R-1233zd(E) provides an A1 non-flammable, ultra-low-GWP (~1) HFO alternative for new low-pressure centrifugal chillers replacing HCFC R-123.',
          'A chiller’s rupture disc is mounted on the evaporator/condenser shell and piped outdoors so an unexpected 15 psig pressure surge vents safely outside the machinery room.',
        ],
        nonExamples: [
          'Treating a positive-pressure R-134a centrifugal chiller as a Type III low-pressure chiller (R-134a is medium-pressure -> Type II!).',
          'Expecting a leak on a running R-123 evaporator to hiss outward like an R-410A line.',
        ],
        misconception: 'Candidates frequently assume ALL centrifugal chillers are Type III; ONLY chillers charged with low-pressure refrigerants (BP > 50°F, like R-11, R-123, R-1233zd) are Type III—R-134a and R-513A centrifugal chillers are Type II!',
        dataRows: [
          ['Low-Pressure Fluids', 'BP > 50°F (10°C): R-11 (75°F), R-123 (82°F, B1), R-1233zd(E) (65°F, A1)', 'Putting an R-134a centrifugal chiller under Type III instead of Type II'],
          ['Vacuum Physics', 'Operates < 0 psig -> leaks pull AIR & MOISTURE INWARD!', 'Expecting refrigerant to blow out during normal vacuum operation'],
          ['Vessel Relief', 'Rupture disc bursts at 15 psig -> NEVER exceed 10 psig during leak testing!', 'Pressurizing a low-pressure chiller shell to 25 psig with dry nitrogen'],
        ],
        retrieval: [
          'Why do leaks in a running low-pressure R-123 centrifugal chiller pull air and moisture inward instead of blowing refrigerant outward?',
          'At what pressure is a low-pressure chiller’s protective rupture disc typically set to burst?',
        ],
        transfer: 'Anchor Low-Pressure = BP > 50°F (R-11/R-123/R-1233zd), vacuum operation pulls air/moisture IN, and rupture disc = 15 psig (keep test pressure <= 10 psig!).',
        check: {
          prompt: 'Because a low-pressure R-123 centrifugal chiller operates below atmospheric pressure in its evaporator, what enters the system whenever a gasket or shaft seal leaks?',
          choices: [
            'Air and moisture',
            'Liquid condenser cooling tower oil',
            'High-pressure nitrogen gas supply',
            'Pure dry superheated vapor only',
          ],
          answerIndex: 0,
          rationale: 'Because the chiller operates in a vacuum below atmospheric pressure, any seal, gasket, or valve leak draws ambient air and humidity inward into the refrigerant circuit.',
        },
      },
      {
        heading: 'Purge Units, Non-Condensables & <= 10 psig Leak Testing (15 psig Disc)',
        keyTerms: ['condenser top purge unit', 'high-efficiency purge', '10 psig max test pressure', 'hydrostatic tube test', 'hot water pressurization'],
        content: 'Because air and moisture inevitably seep into vacuum chillers, Type III chillers rely on a **Purge Unit** mounted at the **TOP OF THE CONDENSER** (where lighter non-condensable air collects!). The purge unit draws air/refrigerant vapor from the condenser dome, cools and condenses the refrigerant back into the evaporator/chiller, separates moisture, and vents dry non-condensable air outside! Modern **High-Efficiency Purge Units** vent dramatically less refrigerant per pound of air than older low-efficiency purge units. Monitor purge-unit run time and condenser head pressure daily: **excessive purge run time or elevated condensing pressure** is the #1 diagnostic sign of an active air leak into the chiller! To locate leaks safely, raise chiller pressure slightly above atmospheric using controlled **hot water** circulating through the tubes or carefully regulated **dry nitrogen**—STRICTLY NEVER EXCEED **10 PSIG** (because the rupture disc bursts at **15 psig**!). Check the most frequent leak points first: open-drive shaft seals, gaskets, sight glasses, purge connections, and rupture discs. To check whether internal condenser or evaporator water tubes are leaking, perform a **Hydrostatic Tube Test** (pressurize water tubes / inspect water-box tube sheets while checking for water in refrigerant or refrigerant in water!).',
        examples: [
          'A hospital facility log shows the R-123 chiller’s purge unit jumped from 15 minutes/day to 4 hours/day -> diagnose an active vacuum air leak immediately!',
          'Raising pressure on an idle R-123 chiller for soap-bubble leak checks: circulate warm water or introduce regulated dry nitrogen strictly up to <= 10 psig (leaving a 5 psig safety buffer below the 15 psig rupture disc!).',
          'Moisture accumulating inside the purge-unit water collector or milky compressor oil signals a leaky condenser/evaporator tube -> schedule a hydrostatic tube test!',
        ],
        nonExamples: [
          'Pressurizing a low-pressure chiller to 18 psig with dry nitrogen to "find tiny leaks faster" (bursts the 15 psig rupture disc and dumps refrigerant!).',
          'Mounting a purge unit at the bottom of the evaporator instead of the top of the condenser.',
        ],
        misconception: 'Test-takers regularly confuse the **10 psig maximum leak-test pressure** with the **15 psig rupture-disc rating**; ALWAYS keep leak-test pressure <= 10 psig so you never rupture the 15 psig safety disc!',
        dataRows: [
          ['Purge Unit Role', 'Top of condenser; condenses refrigerant back & vents air; long run = LEAK!', 'Ignoring triple normal purge run time because chiller still cools'],
          ['Pressurized Test', 'Use controlled hot water or regulated dry N2 <= 10 psig MAX (disc = 15 psig!)', 'Testing an R-123 chiller at 15 psig or 20 psig like a Type II unit'],
          ['Water-Tube Leak', 'Hydrostatic tube test checks internal shell-and-tube water-box leaks', 'Using open-flame halide torches inside a B1 R-123 machinery room'],
        ],
        retrieval: [
          'Where on a low-pressure chiller does the purge unit draw vapor from, and what does excessive purge run time indicate?',
          'What is the maximum safe pressure for leak-testing a low-pressure centrifugal chiller, and why?',
        ],
        transfer: 'Purge sits at top of condenser (high run time = air leak!), cap leak tests strictly at <= 10 psig (15 psig rupture disc!), and run hydrostatic tube tests for water-box leaks.',
        check: {
          prompt: 'What is the maximum allowable pressure when using regulated dry nitrogen or controlled hot water to leak-test a low-pressure centrifugal chiller equipped with a 15 psig rupture disc?',
          choices: [
            '10 psig',
            '15 psig right at disc rupture point',
            '50 psig matching small nitrogen tests',
            '100 psig standard high-pressure rating',
          ],
          answerIndex: 0,
          rationale: 'Never exceed 10 psig when pressurizing a low-pressure chiller for leak testing, preserving a vital safety margin below the 15 psig rupture-disc burst limit.',
        },
      },
      {
        heading: 'Type III Evacuation (25 mm Hg Abs vs. 25 in. Hg Vac) & Freeze Prevention',
        keyTerms: ['25 mm Hg absolute', '25 inches Hg pre-1993', 'tube freeze prevention', 'circulate water during recovery', 'vapor charge first above 32F'],
        content: 'Memorize the exact EPA Table 1 evacuation threshold for Type III Low-Pressure Chillers: recovery equipment manufactured **BEFORE November 15, 1993** must evacuate to **25 inches of Hg vacuum** (~125 mm Hg abs), whereas recovery equipment manufactured **ON OR AFTER November 15, 1993** must evacuate all the way down to **25 mm Hg ABSOLUTE** (~28.94 in. Hg vacuum = 25,000 microns—a MUCH deeper vacuum)! Recover **LIQUID FIRST**, then recover **VAPOR** down to 25 mm Hg absolute, then wait **several minutes** to verify pressure does NOT rise above 25 mm Hg absolute (outgassing from oil/water!). **CRITICAL FREEZE PREVENTION RULE:** As liquid refrigerant boils off under falling pressure, saturation temperature plunges BELOW 32°F—which can FREEZE water inside evaporator/condenser tubes and burst the expensive tube bundle! Therefore: (1) ALWAYS keep water **CIRCULATING** through both evaporator and condenser tubes (or drain water completely!) during liquid recovery and initial vapor recovery until pressure drops below freezing hazard; (2) NEVER charge liquid directly into a deeply evacuated chiller—ALWAYS **CHARGE VAPOR FIRST** until chiller saturation pressure rises safely ABOVE the 32°F freezing pressure (e.g., ~16–20 in. Hg vacuum / ~36°F saturation for R-123) BEFORE introducing liquid refrigerant!',
        examples: [
          'Unit comparison: 25 mm Hg absolute equals `25,000 microns` (~28.94 in. Hg vacuum), which is nearly 4 inches of mercury DEEPER than legacy 25 in. Hg vacuum (~125 mm Hg abs)!',
          'Before starting liquid recovery on a 600 lb R-123 chiller, turn ON the chilled-water and condenser-water circulation pumps (or drain/blow out the water boxes) so boiling refrigerant cannot freeze stagnant tube water.',
          'Recharging an evacuated R-123 chiller: connect vapor port first to raise pressure above the 32°F saturation point (~36°F / ~20 in. Hg vac -> ~16 in. Hg vac), then switch to liquid charging!',
        ],
        nonExamples: [
          'Shutting off chilled-water circulation pumps before recovering liquid R-123 from a flooded evaporator.',
          'Pouring liquid R-123 straight into a 25 mm Hg absolute evacuated chiller with stagnant 45°F water sitting in the tubes (instant tube freeze-burst!).',
        ],
        misconception: 'The #1 Type III exam killer is confusing **25 mm Hg ABSOLUTE** (post-Nov 15, 1993—very deep vacuum!) with **25 inches of Hg VACUUM** (pre-Nov 15, 1993—much shallower!), OR charging liquid before vapor into an evacuated chiller!',
        dataRows: [
          ['Type III Vacuum', 'Post-Nov 15 1993 = 25 mm Hg ABSOLUTE · Pre-1993 = 25 in. Hg VACUUM', 'Stopping post-1993 recovery at 25 in. Hg vacuum instead of 25 mm Hg abs'],
          ['Freeze Recovery', 'Circulate water through tubes (or drain!) during liquid & initial vapor recovery', 'Recovering liquid with water pumps OFF and water still inside tubes'],
          ['Safe Recharging', 'Charge VAPOR FIRST until pressure > 32°F saturation, THEN charge liquid!', 'Injecting liquid refrigerant directly into a deeply evacuated chiller'],
        ],
        retrieval: [
          'Convert 25 mm Hg absolute into microns and approximate inches of Hg vacuum—which is deeper: 25 mm Hg absolute or 25 in. Hg vacuum?',
          'Why must a technician charge vapor BEFORE liquid when recharging an evacuated low-pressure chiller?',
        ],
        transfer: 'Post-93 = 25 mm Hg ABS (25,000 microns); keep water circulating (or drained) during recovery; wait for rebound check; ALWAYS charge VAPOR first past 32°F saturation!',
        check: {
          prompt: 'Using recovery equipment manufactured on or after November 15, 1993, to what exact level must a Type III low-pressure chiller be evacuated before opening for a major overhaul?',
          choices: [
            '25 mm Hg absolute',
            '25 inches Hg gauge vacuum',
            '15 inches Hg high-pressure level',
            '0 psig open atmospheric vent',
          ],
          answerIndex: 0,
          rationale: 'Post-November 15, 1993 Type III recovery equipment must evacuate low-pressure chillers down to 25 mm Hg absolute (~28.94 in. Hg vacuum / 25,000 microns) and hold without rising.',
        },
      },
      {
        heading: 'Chiller Leak Triggers, Oil Warming (130°F) & ASHRAE 15 Room Monitors',
        keyTerms: ['10 percent comfort chiller trigger', 'warm oil to 130F', 'refrigerant-specific B1 monitor', 'ASHRAE 15 alarms ventilation', 'SCBA respiratory gear'],
        content: 'Low-pressure centrifugal chillers serving building HVAC are classified as Comfort Cooling (>= 50 lb), triggering EPA’s **10% annualized leak-rate** threshold (or 30% if serving Industrial Process Refrigeration)—with identical 30-day repair, Initial + 10-day Follow-Up verification tests, 1-year Retrofit/Retirement Plan, and >= 125% March 1 chronic-leaker reporting rules! When servicing or removing compressor oil from a low-pressure chiller, remember that R-123/R-11 dissolves heavily into cold lubricating oil: BEFORE draining oil, warm the oil to **130°F (54°C)** using the chiller’s oil heater so dissolved refrigerant vaporizes out of the oil and can be recovered! For machinery room life safety under **ASHRAE Standard 15**, pay close attention to **B1** higher-toxicity refrigerants like R-123: an oxygen-deprivation sensor ALONE is NOT sufficient for R-123 because R-123 reaches toxic exposure limits (TLV-TWA 50 ppm) LONG before oxygen levels drop! ASHRAE 15 mandates at least one **refrigerant-specific detector/monitor** that activates audible and visual alarms BOTH inside and outside every machinery-room entrance AND automatically starts emergency mechanical exhaust ventilation—plus Self-Contained Breathing Apparatus (SCBA) stored immediately outside the room for major leaks!',
        examples: [
          'An 800 lb R-123 comfort-cooling chiller receives 30 lb of refrigerant 90 days after its last recharge -> `(30 / 800) × (365 / 90) × 100 = 15.21%` -> exceeds 10% -> mandatory repair within 30 days!',
          'Before draining used oil from an R-123 centrifugal compressor sump, heat the oil to 130°F and recover boiled-off vapor so refrigerant is not vented into the room.',
          'Because R-123 vapor is heavier than air and toxic at low ppm (B1), mount the refrigerant-specific sensor low near the floor and ensure alarms sound inside and outside the door.',
        ],
        nonExamples: [
          'Relying strictly on an oxygen-deprivation monitor (without a refrigerant-specific detector) inside an R-123 B1 chiller machinery room.',
          'Draining cold 60°F compressor oil directly into an open bucket without warming to 130°F and recovering dissolved refrigerant.',
        ],
        misconception: 'Examinees often pick "oxygen-deprivation sensor" for R-123 machinery rooms; ASHRAE 15 requires a **refrigerant-specific monitor** for B1 refrigerants like R-123 because toxicity occurs at ~50 ppm—thousands of times below oxygen-depletion levels!',
        dataRows: [
          ['Oil Removal', 'Warm chiller oil to 130°F (54°C) BEFORE draining to boil off/recover refrigerant', 'Draining cold R-123 oil straight into open pails (releases dissolved gas!)'],
          ['ASHRAE 15 (B1)', 'Refrigerant-specific monitor (NOT just O2!) + in/out alarms + auto exhaust', 'Installing only an oxygen-level sensor for a B1 R-123 chiller room'],
          ['Chiller Leaks', 'Comfort Cooling = 10% · IPR = 30% · 30d repair · Initial + 10d Follow-Up', 'Applying the 20% commercial food-case rate to an office comfort chiller'],
        ],
        retrieval: [
          'To what exact temperature should low-pressure chiller oil be heated prior to draining, and why?',
          'Why is an oxygen-deprivation monitor alone inadequate under ASHRAE Standard 15 for a machinery room housing an R-123 chiller?',
        ],
        transfer: 'Warm oil to 130°F before draining, install refrigerant-specific monitors (with inside/outside alarms + exhaust) for B1 R-123 per ASHRAE 15, and enforce 10% comfort-cooling leak triggers.',
        check: {
          prompt: 'To what target temperature should compressor lubricating oil in a low-pressure chiller be warmed before draining so dissolved refrigerant vaporizes for recovery?',
          choices: [
            '130°F',
            '32°F matching water freezing point',
            '212°F matching open boiling water',
            '70°F standard room ambient level',
          ],
          answerIndex: 0,
          rationale: 'Heating low-pressure chiller oil to 130°F (54°C) drives dissolved refrigerant out of the lubricant so it can be safely recovered before oil removal.',
        },
      },
      {
        heading: 'Recordkeeping (3 Years), AHRI 700 Reclamation & Chiller Decommissioning',
        keyTerms: ['3-year service records', 'full charge calculation methods', 'EPA certified reclaimer', 'chiller decommissioning log', 'certification proof on site'],
        content: 'Rigorous documentation proves compliance across commercial chillers and large HVAC systems (>= 50 lb)! Building owners/operators must retain records for **AT LEAST 3 YEARS** covering: full-charge determination (via weighing, OEM nameplate/calculation, or hybrid method), dates and types of service/leak inspections, exact pounds and type of refrigerant added or recovered, leak-rate calculations, Initial and Follow-Up verification test results, and any Retrofit/Retirement Plans! Technicians servicing regulated appliances must keep a copy of their EPA Section 608 certification at their place of business (and present credentials when buying regulated refrigerants—note that EPA eliminated the old paper form requiring technicians to register recovery equipment directly with EPA, though equipment MUST still be EPA-certified to AHRI 740!). During **Chiller Decommissioning** or major refrigerant changeout: (1) circulate/drain water to prevent freezing, (2) recover all liquid and evacuate vapor to 25 mm Hg absolute, (3) warm oil to 130°F to recover trapped refrigerant, (4) send recovered refrigerant to an **EPA-certified reclaimer** for AHRI Standard 700 reprocessing (if reselling to a new owner!) or destroy if cross-contaminated, and (5) archive complete disposal/recovery logs for 3 years!',
        examples: [
          'A hospital replaces an aging 700 lb R-123 chiller with a new R-1233zd(E) unit: the contractor recovers all liquid/vapor to 25 mm Hg abs, warms oil to 130°F, ships the pure R-123 to an EPA-certified reclaimer for AHRI 700 credit, and files 3-year retirement logs.',
          'When purchasing a 30 lb cylinder of R-410A or R-123 at a wholesale counter, the buyer must present valid EPA Section 608 certification (or employer authorization for a certified technician).',
          'Full-charge documentation for a 450 lb chiller can be established by weighing the entire recovered charge, using OEM factory calculation sheets, or measuring combined component volumes.',
        ],
        nonExamples: [
          'Discarding chiller leak-inspection and recharge logs after 12 months instead of retaining them for the mandatory 3-year period.',
          'Reselling recovered R-123 directly from a demolished building to another contractor across town without AHRI 700 reclamation.',
        ],
        misconception: 'Many candidates still think technicians must mail recovery-equipment registration forms to EPA headquarters; EPA removed the federal recovery-equipment registration reporting rule, while keeping mandatory EPA/AHRI 740 equipment certification and 3-year owner recordkeeping fully in force!',
        dataRows: [
          ['3-Year Records', 'Full charge, lbs added/recovered, leak rates, verify tests, retrofit/disposal logs', 'Purging compliance paperwork after 1 year once a repair passes'],
          ['Reclamation Law', 'Resale to a new owner requires EPA-certified reclaimer -> AHRI 700 purity', 'Selling used chiller R-123 straight to a neighboring building owner'],
          ['Decommissioning', 'Water safe -> Liquid+Vapor to 25 mm Hg abs -> Oil 130°F -> Reclaim/Log 3 yrs', 'Scrapping a decommissioned chiller without warming oil or reaching 25 mm Hg'],
        ],
        retrieval: [
          'For how many years must owners of >= 50 lb regulated appliances retain refrigerant service, leak-rate, and verification records?',
          'List the key compliance steps required when decommissioning an end-of-life R-123 centrifugal chiller.',
        ],
        transfer: 'Retain all >= 50 lb records for 3 years, verify EPA certification on refrigerant sales, reclaim via EPA-certified reclaimers to AHRI 700 before resale, and execute full freeze-safe decommissioning.',
        check: {
          prompt: 'For how many years must owners and operators of regulated appliances holding 50 pounds or more retain leak-inspection, service, and verification-test records?',
          choices: [
            '3 years',
            '1 year ending each fiscal December',
            '10 years matching chiller depreciation',
            '6 months following initial repair test',
          ],
          answerIndex: 0,
          rationale: 'Under 40 CFR 82.157, owners and operators of regulated appliances containing 50 pounds or more of refrigerant must maintain full service, leak-rate, inspection, and verification records for at least 3 years.',
        },
      },
    ],
  },
];

function buildEpa608Diagrams() {
  return [
    {
      id: 'epa608-diag-01-core-ozone-safety',
      title: 'Core EPA 608: ASHRAE 34 Matrix, 80% Cylinder Fill & Deep Vacuum',
      chapterId: 'epa608-ch-01',
      unitId: 'epa608-d1-core',
      caption: 'Visual Core guide linking ozone/AIM Act rules, ASHRAE 34 safety classes (A1/A2L/A3/B1), 80% recovery cylinder fill limits, and 500-micron dehydration.',
      altText: 'Diagram displaying ASHRAE 34 refrigerant safety groups A1, A2L, A3, and B1 alongside Clean Air Act Section 608, AIM Act 85 percent HFC phasedown, 80 percent recovery tank fill math, and 500-micron deep vacuum standards.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="Core EPA 608 Refrigerant Safety, Cylinders and Deep Vacuum"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">Core EPA 608: Refrigerants, Cylinders &amp; Deep Vacuum</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2"/><text x="187" y="74" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#1e3a8a">Ozone, AIM Act &amp; ASHRAE 34</text><text x="187" y="100" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#1d4ed8">1 Cl Atom -&gt; 100,000 O3 · AIM: 85% HFC Cut (2036)</text><text x="187" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">A1: R-410A/R-134a · B1: R-123 (Higher Toxicity)</text><text x="187" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">A2L: R-32/R-454B (&lt;=700 GWP) · A3: R-290/R-600a</text><text x="187" y="174" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">400-Series = Zeotropic (CHARGE LIQUID!)</text><text x="187" y="204" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#1e3a8a">Recycle = Same Owner · Reclaim = AHRI 700 Resale</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#fefce8" stroke="#a16207" stroke-width="2"/><text x="533" y="74" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#713f12">Cylinder Safety &amp; 500-Micron Vacuum</text><text x="533" y="100" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#854d0e">Recovery Tank: Gray Body / Yellow Top · 5-Yr Test</text><text x="533" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">80% Max Fill = 0.80 x WC x SG (+ Tare = Gross)</text><text x="533" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">DOT-39 Disposable: NEVER Refill (0 psig -&gt; Scrap)</text><text x="533" y="174" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#854d0e">Dehydration: &lt;= 500 Microns (Micron Gauge)</text><text x="533" y="204" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#713f12">Leak Test: Regulated Dry Nitrogen ONLY (NO O2/Air!)</text></svg>',
    },
    {
      id: 'epa608-diag-02-type1-small-appliances',
      title: 'Type I Small Appliances: 80%/90% Recovery, Passive Limit & Hydrocarbon Safety',
      chapterId: 'epa608-ch-02',
      unitId: 'epa608-d2-type1-small',
      caption: 'Visual Type I reference covering <= 5 lb factory-sealed scope, 80% vs. 90% / 4 in. Hg recovery rules, 15 lb passive limit, and R-290/R-600a safety.',
      altText: 'Diagram detailing EPA Type I small appliance rules including 5-pound factory-charged ceiling, 90 percent operating versus 80 percent non-operating or 4 inches Hg recovery, 15-pound passive limit, and A3 hydrocarbon red-tube safety.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="Type I Small Appliances Recovery and Hydrocarbon Safety"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">Type I Small Appliances: Recovery &amp; Hydrocarbon Safety</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#ecfdf5" stroke="#047857" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#064e3b">Scope &amp; Recovery Thresholds</text><text x="187" y="100" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#047857">Factory-Charged + Hermetic + &lt;= 5 lb</text><text x="187" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Post-1993 Operating Comp: 90% OR 4 in. Hg</text><text x="187" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Non-Working or Pre-1993: 80% OR 4 in. Hg</text><text x="187" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Passive Recovery Limit: &lt;= 15 lb Appliances</text><text x="187" y="202" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#064e3b">Dead Comp Passive: Tap BOTH High &amp; Low Sides</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#fef2f2" stroke="#dc2626" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#991b1b">A3 Hydrocarbons &amp; Disposal Controls</text><text x="533" y="100" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#b91c1c">R-290 / R-600a: RED Process Tube · A3 Flammable</text><text x="533" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">SNAP Vent-Exempt (Outdoors!) · NO Brazing w/ HC</text><text x="533" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">A2L (R-32/R-454B): MUST Recover (Spark-Free)</text><text x="533" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Piercing Valves: Temporary Only (Copper/Alum)</text><text x="533" y="202" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#7f1d1d">Final Disposer Keeps Evacuation Proof 3 Years</text></svg>',
    },
    {
      id: 'epa608-diag-03-type2-evac-leaks',
      title: 'Type II High-Pressure: Table 1 Evacuation Levels & 10%/20%/30% Leak Rules',
      chapterId: 'epa608-ch-03',
      unitId: 'epa608-d3-type2-high-pressure',
      caption: 'Visual Type II chart mapping exact 0/10/15 in. Hg evacuation limits alongside 10%/20%/30% leak triggers, push-pull recovery, and superheat/subcooling.',
      altText: 'Diagram listing EPA Type II Table 1 evacuation levels 0, 10, and 15 inches Hg by pressure class and 200-pound cutoff, paired with 10, 20, and 30 percent leak repair triggers, 30-day repair, 10-day follow-up, and superheat/subcooling formulas.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="Type II Evacuation Levels and Leak Repair Thresholds"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">Type II High-Pressure: Evacuation &amp; Leak Repair Matrix</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#fff7ed" stroke="#c2410c" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#7c2d12">Table 1 Evacuation (Post-1993 Gear)</text><text x="187" y="100" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#9a3412">High-Press &lt; 200 lb: 0 in. Hg (0 psig)</text><text x="187" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#c2410c">High-Press &gt;= 200 lb: 15 in. Hg Vacuum</text><text x="187" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Med-Press &lt; 200 lb: 10 in. Hg · &gt;=200: 15 in. Hg</text><text x="187" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Very-High (R-13/23/503): 0 in. Hg · Pre-93: 4 in.</text><text x="187" y="202" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#7c2d12">Major Repair = Comp, Cond, Evap, or Aux Coil</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#eef2ff" stroke="#4338ca" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#312e81">Leak Triggers (&gt;= 50 lb) &amp; Diagnostics</text><text x="533" y="100" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#4338ca">Comfort 10% · Commercial 20% · IPR 30%</text><text x="533" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Repair 30d (120d IPR) · Verify: Init + 10d Follow</text><text x="533" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Retrofit/Retire: 1 Year · Chronic &gt;=125% (Mar 1)</text><text x="533" y="174" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Superheat = Suction - Evap Sat (Fixed Orifice)</text><text x="533" y="202" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#312e81">Subcooling = Cond Sat - Liquid Line (TXV)</text></svg>',
    },
    {
      id: 'epa608-diag-04-type3-low-pressure',
      title: 'Type III Low-Pressure Chillers: 25 mm Hg Abs, Freeze Safety & ASHRAE 15',
      chapterId: 'epa608-ch-04',
      unitId: 'epa608-d4-type3-low-pressure',
      caption: 'Visual Type III chiller blueprint covering R-123/R-11/R-1233zd vacuum physics, <= 10 psig test limits (15 psig disc), 25 mm Hg abs evacuation, freeze prevention, and 130°F oil warming.',
      altText: 'Diagram illustrating Type III low-pressure chiller compliance including 25 mm Hg absolute post-1993 evacuation, 10 psig maximum leak test pressure below the 15 psig rupture disc, water circulation freeze prevention, vapor-first charging, 130-degree oil warming, and ASHRAE 15 B1 monitors.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="Type III Low-Pressure Chillers Evacuation, Freeze Prevention and ASHRAE 15"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">Type III Low-Pressure Chillers: Evacuation &amp; Safety</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#f5f3ff" stroke="#6d28d9" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#4c1d95">Vacuum Evacuation &amp; Freeze Control</text><text x="187" y="100" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#6d28d9">Post-1993: 25 mm Hg ABSOLUTE (25,000 µm)</text><text x="187" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Pre-1993: 25 in. Hg Vacuum (~125 mm Hg abs)</text><text x="187" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Circulate (or Drain) Water During Liquid Recovery!</text><text x="187" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#5b21b6">Recharge: VAPOR FIRST Above 32°F Sat, Then Liquid</text><text x="187" y="202" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#4c1d95">Wait Several Minutes After 25 mm Hg for Rebound</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#ecfdf5" stroke="#047857" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#064e3b">Purge, 10 psig Test, Oil &amp; ASHRAE 15</text><text x="533" y="100" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#047857">Max Leak Test: 10 psig (Rupture Disc = 15 psig)</text><text x="533" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Purge Top of Condenser · High Run Time = Leak</text><text x="533" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Warm Chiller Oil to 130°F Before Draining!</text><text x="533" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">R-123 (B1): Refrigerant-Specific Monitor + Alarms</text><text x="533" y="202" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#064e3b">Keep Records 3 Years · Reclaim to AHRI 700</text></svg>',
    },
  ];
}

module.exports = { EPA608_CHAPTER_SPECS, buildEpa608Diagrams };
