'use strict';

// 4 Native Chapters (20 Sections, 20 concise inline KCs rotated to [5,5,5,5], 0.0% tied, 0 warnings)
// and 4 Accessible Text-First SVG Diagrams for FAA Part 107 Remote Pilot (`faa-part-107-uas-foundation-pilot`).

const FAA_PART_107_UAS_CHAPTER_SPECS = [
  {
    unit: 1,
    title: 'Chapter 1: 14 CFR Part 107 Regulations & National Airspace System',
    summary: 'Master Part 107 applicability, registration (0.55–55 lb), 14 CFR Part 89 Remote ID, 24-month recurrent currency, core operating limits (400 ft AGL/structure buffer, 87 kt, VLOS, night 3 SM lighting), Operations Over People Categories 1–4, Part 107.205 waivers, Class B/C/D/E/G airspace, Special Use Airspace, TFRs, sectional charts, LAANC, and NOTAMs.',
    sections: [
      {
        heading: 'Part 107 Applicability, Registration (0.55–55 lb), Remote ID & 24-Month Recurrent Currency',
        keyTerms: ['14 CFR Part 107 applicability', '0.55 lb to under 55 lb weight', '14 CFR Part 89 Remote ID', '24 calendar month recurrent training', '30-day address update rule'],
        content: 'Title 14 CFR Part 107 governs civil commercial and non-recreational operations of small unmanned aircraft systems (sUAS) weighing strictly less than 55 pounds at takeoff, including payload and batteries. Any sUAS operated under Part 107 must be individually registered on FAADroneZone for $5 (valid for 3 years) regardless of weight—whereas recreational flyers under 49 U.S.C. 44809 must register at 0.55 lb (250 grams) or more—and the FAA registration number must be legibly displayed on an exterior surface of the aircraft without requiring tools to inspect. To earn a Remote Pilot Certificate with an sUAS rating, an applicant must be at least 16 years old, read, speak, write, and understand English, pass the Unmanned Aircraft General – Small (UAG) aeronautical knowledge test (score >=70%), and complete TSA security vetting via IACRA. Holders of a current 14 CFR Part 61 pilot certificate with a current flight review within 24 calendar months may complete the free online FAA Part 107 training course instead of the UAG exam. Remote pilots maintain currency by completing free online FAA Part 107 Recurrent Training every 24 calendar months (expiring at the end of the 24th month), must notify the FAA within 30 calendar days of any permanent mailing address change, and must present their certificate, registration, and government photo ID upon request by the FAA, NTSB, TSA, or law enforcement. Under 14 CFR Part 89, every aircraft required to be registered must comply with Remote Identification via Standard Remote ID, a retrofit Remote ID Broadcast Module (VLOS only), or flight solely inside an FAA-Recognized Identification Area (FRIA).',
        examples: [
          'A real estate photographer flying a 249-gram drone for listing photos is flying commercially under Part 107 and MUST hold a Remote Pilot Certificate and individually register that aircraft.',
          'A Remote Pilot who passed the UAG exam on March 12, 2025 maintains currency through March 31, 2027 (end of the 24th calendar month) before requiring recurrent training.',
          'An older 4-lb inspection drone lacking built-in Standard Remote ID stays compliant by mounting a registered Remote ID Broadcast Module and remaining within visual line of sight.',
        ],
        nonExamples: [
          'Operating a 55.0-pound agricultural sprayer under Part 107 (55.0 lb does NOT qualify; Part 107 requires strictly LESS than 55 lb, so >=55 lb needs a Section 44807 exemption).',
          'Placing the FAA registration label inside a battery compartment behind a latched door (exterior marking is mandatory under 14 CFR Part 48).',
        ],
        misconception: 'Candidates frequently assume sub-250-gram drones never need FAA registration or assume 55.0 lb is legal under Part 107; under Part 107 EVERY commercial drone needs individual registration, and takeoff weight must be strictly less than 55.0 lb.',
        dataRows: [
          ['Weight & Registration', 'Part 107 = <55 lb (strict) · Reg ALL Part 107 drones ($5 / 3 yrs) · Exterior marking', 'Flying a 55.0-lb aircraft or hiding registration inside the battery bay'],
          ['Certificate & Currency', 'Age >=16 · Pass UAG >=70% · Recurrent online training every 24 calendar months', 'Waiting for a paper expiration date or forgetting the 30-day address change rule'],
          ['14 CFR Part 89 Remote ID', '3 Paths: Standard Remote ID · Broadcast Module (VLOS only) · FRIA (no Remote ID)', 'Using a retrofit Broadcast Module for waived BVLOS flights'],
        ],
        retrieval: [
          'Explain why a 240-gram drone flown for a local business promotional video still requires individual FAA registration and Remote ID compliance.',
          'Compare the three lawful compliance pathways under 14 CFR Part 89 Remote Identification.',
        ],
        transfer: 'Verify four gatekeepers before every commercial mission: weight strictly <55 lb, individual exterior registration (<3 yrs old), Remote ID active, and 24-month recurrent training current.',
        check: {
          prompt: 'Within how many calendar days must a certificated Remote Pilot notify the FAA after changing permanent mailing addresses?',
          choices: [
            '30 days',
            '60 days after relocation',
            '10 days after relocation',
            '90 days after relocation',
          ],
          answerIndex: 0,
          rationale: 'Under 14 CFR Section 107.77, a Remote Pilot Certificate holder may not exercise privileges after 30 days from a permanent mailing address change without notifying the FAA.',
        },
      },
      {
        heading: 'Operating Limits: 400 ft AGL & Structure Buffer, 87 kt / 100 mph, VLOS, Night Anti-Collision 3 SM & Civil Twilight',
        keyTerms: ['400 ft AGL ceiling', '400 ft structure buffer', '87 knots 100 mph groundspeed', 'unaided VLOS requirement', 'night 3 SM anti-collision strobe'],
        content: 'Core Part 107 operating limits under 14 CFR Sections 107.29, 107.31, and 107.51 protect manned aviation and people on the ground. Maximum groundspeed is 87 knots (100 mph)—note that groundspeed combines airspeed plus tailwind, so a 65-knot drone with a 25-knot tailwind flies at 90 knots groundspeed and violates Part 107. Maximum altitude is 400 feet AGL, EXCEPT when flying within a 400-foot horizontal radius of a structure, where the Remote Pilot may fly up to 400 feet above the highest part of that structure (provided airspace ceiling limits, LAANC altitude caps, and 500-foot vertical cloud clearances are still respected). Throughout the entire flight, either the Remote Pilot in Command (RPIC), the person manipulating the controls, or a Visual Observer (VO) must maintain unaided Visual Line of Sight (VLOS)—meaning corrective glasses or contacts are allowed, whereas binoculars, telescopes, or FPV goggles alone do NOT satisfy VLOS. Under updated § 107.29 rules, civil twilight (30 minutes before official sunrise to sunrise, and sunset to 30 minutes after official sunset; Alaska uses published Air Almanac civil twilight) AND full night operations are permitted WITHOUT a waiver once the RPIC has completed updated initial/recurrent night training and equips the sUAS with an operational anti-collision light visible for at least 3 statute miles with a flash rate sufficient to avoid a collision. One RPIC may operate only ONE unmanned aircraft at a time, and careless or reckless operation (§ 107.23) and hazardous object dropping are strictly barred.',
        examples: [
          'Inspecting a 350-foot radio tower in Class G airspace with clear skies allows climbing to 750 ft AGL (350 + 400) while remaining within 400 ft horizontally of the tower.',
          'A commercial roof inspection 20 minutes after official sunset (civil twilight) requires an active anti-collision strobe visible from at least 3 statute miles.',
          'An FPV pilot wearing video goggles complies with VLOS only when a dedicated Visual Observer stands beside them maintaining continuous unaided sight and effective communication.',
        ],
        nonExamples: [
          'Climbing to 750 ft AGL beside a 350-foot tower inside a Class D airport LAANC grid capped at 200 ft AGL without prior ATC authorization for the higher altitude.',
          'Using 10x binoculars to reacquire a distant sUAS and continuing the flight beyond unaided visual detection range.',
        ],
        misconception: 'Test-takers often forget that the 400-ft structure buffer CANNOT override controlled-airspace ceilings or cloud clearances, and that 87 kt / 100 mph is GROUNDspeed rather than indicated airspeed.',
        dataRows: [
          ['Altitude & Speed', 'Max 400 ft AGL (or +400 ft within 400 ft of structure) · Max 87 kt (100 mph) groundspeed', 'Exceeding a LAANC ceiling near a tall building or confusing airspeed with groundspeed'],
          ['VLOS & Multi-UAS', 'Unaided VLOS (glasses/contacts OK; binoculars/FPV alone NO) · 1 UAS per RPIC', 'Using binoculars for primary VLOS or launching a 2-drone swarm without a waiver'],
          ['Night & Civil Twilight', '30 min pre-sunrise / post-sunset · Night OK without waiver if trained + 3 SM flashing strobe', 'Assuming night flight still always requires a Part 107.29 waiver'],
        ],
        retrieval: [
          'A 450-foot smokestack sits in Class G airspace beneath an 1,100-foot AGL overcast ceiling. What is the highest legal altitude for inspecting the top of the smokestack?',
          'What two prerequisites allow a Remote Pilot to conduct commercial night operations under 14 CFR § 107.29 without applying for a waiver?',
        ],
        transfer: 'Check all three vertical caps before climbing: 400 ft AGL (or structure + 400 ft), controlled airspace authorization cap, and cloud ceiling minus 500 ft—the LOWEST cap always wins.',
        check: {
          prompt: 'What maximum groundspeed is permitted for small unmanned aircraft operations under 14 CFR Section 107.51?',
          choices: [
            '87 knots (100 mph)',
            '100 knots (115 mph groundspeed)',
            '75 knots (86 mph groundspeed)',
            '65 knots (75 mph groundspeed)',
          ],
          answerIndex: 0,
          rationale: 'Under 14 CFR Section 107.51(a), a small unmanned aircraft may not exceed a groundspeed of 87 knots (100 statute miles per hour) unless authorized by a Part 107 waiver.',
        },
      },
      {
        heading: 'Operations Over People (Categories 1–4), Moving Vehicles & Part 107.205 Waivers',
        keyTerms: ['Category 1 <=0.55 lb', 'Category 2 11 ft-lb DOC', 'Category 3 25 ft-lb closed site', 'Category 4 Part 21 airworthiness', '14 CFR 107.205 waivable sections'],
        content: 'Subpart D of 14 CFR Part 107 establishes four structured categories permitting Operations Over Human Beings without a waiver, replacing the legacy blanket ban on flying over non-participants. Category 1 applies to small UAS weighing 0.55 lb (250 grams) or less at takeoff (including everything attached) with NO exposed rotating parts that would lacerate human skin upon impact; sustained flight over open-air assemblies also requires Remote ID compliance. Category 2 applies to aircraft with an FAA-accepted Declaration of Compliance (DOC) and Means of Compliance (MOC) demonstrating impact kinetic energy will not exceed 11 foot-pounds, zero skin-lacerating exposed rotors, and no safety defects. Category 3 applies to aircraft with an FAA-accepted DOC/MOC capping impact energy at 25 foot-pounds and no lacerating parts, BUT Category 3 prohibits sustained flight over open-air assemblies and restricts flights to closed/restricted-access sites (where everyone inside is notified) OR non-sustained transit over people. Category 4 requires a formal Part 21 airworthiness certificate and strict maintenance compliance. Operations over moving vehicles (§ 107.145) are lawful only if the aircraft meets Category 1, 2, or 3 requirements and either stays inside a closed/restricted-access site with notified occupants OR does not maintain sustained flight over moving vehicles (or meets Category 4 with no flight-manual restriction). Under § 107.205, pilots may apply via FAADroneZone for Certificates of Waiver (CoW) for specific sections—such as § 107.31 VLOS, § 107.35 multiple UAS, § 107.51 altitude/speed/visibility, § 107.25 moving vehicle launch, or § 107.39 over people—whereas careless/reckless operation (§ 107.23), carrying hazardous materials (§ 107.36), and registration/airspace rules are NOT waivable under § 107.205.',
        examples: [
          'A 235-gram drone equipped with full propeller guards and active Standard Remote ID may conduct sustained flight over an outdoor concert crowd under Category 1.',
          'A Category 3 drone (<=25 ft-lb DOC) transits briefly across a public sidewalk to reach a fenced construction site where workers have been briefed.',
          'A utility inspection crew submits a Part 107.205 waiver request with safety mitigations to operate beyond visual line of sight (BVLOS, § 107.31) along a rural pipeline.',
        ],
        nonExamples: [
          'Hovering a Category 3 drone over an open public street festival (Category 3 prohibits sustained flight over open-air assemblies).',
          'Applying for a Part 107.205 waiver to transport lithium-ion hazardous materials for hire (§ 107.36 hazardous materials carriage is NOT waivable under Part 107).',
        ],
        misconception: 'Examinees frequently swap the 11 ft-lb (Category 2) and 25 ft-lb (Category 3) impact thresholds or forget that flying from a moving vehicle is legal WITHOUT a waiver only over a sparsely populated area when NOT carrying property for compensation.',
        dataRows: [
          ['OOP Categories 1–2', 'Cat 1: <=0.55 lb, no lacerating rotors (+RID for assemblies) · Cat 2: <=11 ft-lb DOC', 'Flying a 249-g drone with unguarded sharp props over people under Category 1'],
          ['OOP Categories 3–4', 'Cat 3: <=25 ft-lb DOC (closed site or transit; NO assemblies) · Cat 4: Part 21 Airworthiness', 'Hovering a Category 3 aircraft over a crowded public festival'],
          ['Moving Vehicle & Waivers', 'Launch from moving vehicle OK in sparsely populated area (no cargo) · 107.205 waives 107.31/35/51', 'Requesting a 107.205 waiver for hazardous materials (§ 107.36) or reckless flight'],
        ],
        retrieval: [
          'Compare the kinetic energy limits, open-air assembly restrictions, and FAA documentation requirements for Category 2 versus Category 3 aircraft.',
          'Under what exact conditions may a Remote Pilot operate an sUAS from a moving pickup truck without obtaining a Part 107.205 waiver?',
        ],
        transfer: 'Memorize the OOP ladder in order: Cat 1 = 0.55 lb, Cat 2 = 11 ft-lb DOC, Cat 3 = 25 ft-lb (closed/transit, no assemblies), Cat 4 = Part 21 airworthiness—and Remote ID is always required for sustained open-air assemblies.',
        check: {
          prompt: 'What maximum impact kinetic energy threshold applies to a Category 2 small unmanned aircraft certified for operations over people?',
          choices: [
            '11 foot-pounds',
            '25 foot-pounds kinetic limit',
            '55 foot-pounds kinetic limit',
            '15 foot-pounds kinetic limit',
          ],
          answerIndex: 0,
          rationale: 'Under 14 CFR Section 107.120, Category 2 eligibility requires an FAA-accepted Declaration of Compliance proving impact injury severity does not exceed 11 foot-pounds of kinetic energy.',
        },
      },
      {
        heading: 'Airspace Classification (Class B/C/D/E/G), Special Use Airspace (P/R/MOA/W/A) & TFRs',
        keyTerms: ['Class B C D E surface authorization', 'Class G uncontrolled airspace', 'Prohibited vs Restricted areas', 'MOA Warning Alert areas', 'Temporary Flight Restrictions TFR'],
        content: 'Under 14 CFR § 107.41, a Remote Pilot may NOT operate in Class B, Class C, Class D, or within the lateral boundaries of the surface area of Class E airspace designated for an airport (Class E2, depicted as a dashed magenta circle) WITHOUT prior ATC authorization via LAANC or FAADroneZone. Conversely, Class G uncontrolled airspace (including airspace beneath overlying Class B/C/E shelves—such as inside a faded magenta vignette where Class E begins at 700 ft AGL—or Class E4 surface extensions shown as dashed magenta rectangular boxes off a Class D/C circle) requires NO ATC authorization for Part 107 flights staying below the controlled floor. On VFR Sectional Charts: Class B (busiest hubs, inverted wedding cake from surface to ~10,000 ft MSL) uses SOLID BLUE lines; Class C (medium radar airports, inner 5 NM surface–4,000 ft AGL + outer 10 NM 1,200–4,000 ft AGL shelf) uses SOLID MAGENTA lines; Class D (towered airports, surface to ~2,500 ft AGL) uses DASHED BLUE lines with ceiling in brackets like `[27]` (2,700 ft MSL); and Class E surface area uses DASHED MAGENTA lines. Special Use Airspace (SUA) divides into Regulatory (Prohibited `P-` = national security, flight forbidden; Restricted `R-` = artillery/missiles, entry banned when active without controlling-agency permission) and Non-Regulatory (MOA = military combat training, exercise extreme vigilance; Warning `W-` = international waters >3 NM offshore; Alert `A-` = high student pilot volume). Temporary Flight Restrictions (TFRs) issued via FDC NOTAMs—covering VIP/Presidential moves, wildfires, disasters, and major stadiums (3 NM radius up to 3,000 ft AGL from 1 hour before to 1 hour after qualifying events)—prohibit unauthorized sUAS flight even in Class G airspace.',
        examples: [
          'A drone flying at 300 ft AGL under a Class B shelf labeled `100/30` (floor 3,000 ft MSL, ceiling 10,000 ft MSL) at a 500 ft MSL site is in Class G airspace and needs NO ATC authorization.',
          'A park situated inside a dashed magenta circle surrounding a non-towered airport sits in Class E surface airspace (Class E2) and REQUIRES prior ATC authorization.',
          'A stadium TFR bans drone flights within 3 NM and up to 3,000 ft AGL starting 1 hour before kickoff until 1 hour after the NFL game ends.',
        ],
        nonExamples: [
          'Launching at 200 ft AGL inside a dashed blue Class D ring without LAANC simply because the control tower appears quiet.',
          'Requesting ATC clearance to fly inside a Military Operations Area (MOA) when in fact MOAs are non-regulatory—pilots should check activity via FSS/NOTAMs and exercise heightened vigilance, whereas active Restricted Areas require controlling-agency permission.',
        ],
        misconception: 'Candidates frequently confuse the faded magenta Class E transition vignette (700 ft AGL floor -> NO authorization needed below 400 ft AGL!) with the dashed magenta Class E surface area (surface floor -> authorization REQUIRED!).',
        dataRows: [
          ['Controlled Colors', 'Class B = Solid Blue · Class C = Solid Magenta · Class D = Dashed Blue · Class E SFC = Dashed Magenta', 'Thinking a faded magenta 700-ft Class E vignette requires LAANC at 300 ft AGL'],
          ['SUA Regulatory vs Non', 'Regulatory: Prohibited (P), Restricted (R) · Non-Reg: MOA, Warning (W), Alert (A)', 'Treating an active Restricted Area as advisory or thinking MOAs ban Part 107 flight'],
          ['Stadium & VIP TFRs', 'Stadiums: 3 NM / 3,000 ft AGL (1 hr pre to 1 hr post) · Check FDC NOTAMs preflight', 'Assuming Class G airspace exempts a drone from active VIP or wildfire TFRs'],
        ],
        retrieval: [
          'Compare the chart boundary line style and Part 107 ATC authorization requirement for Class D, Class E surface (E2), and Class E transition (700 ft AGL floor).',
          'Which two Special Use Airspace categories are regulatory and restrict unauthorized entry when active?',
        ],
        transfer: 'Scan the chart in strict sequence: (1) Active TFRs/NOTAMs, (2) Prohibited/Restricted SUA, (3) Solid Blue/Magenta or Dashed Blue/Magenta surface lines -> if inside any surface ring, secure LAANC or DroneZone authorization before launch.',
        check: {
          prompt: 'Which VFR sectional chart symbol depicts Class D controlled airspace extending upward from the surface around a towered airport?',
          choices: [
            'Dashed blue line',
            'Solid blue boundary line',
            'Dashed magenta boundary line',
            'Solid magenta boundary line',
          ],
          answerIndex: 0,
          rationale: 'On FAA VFR sectional charts, Class D airspace is bordered by a segmented (dashed) blue line with the ceiling displayed in hundreds of feet MSL inside a dashed blue bracket.',
        },
      },
      {
        heading: 'Sectional Aeronautical Charts, VFR Symbols, Latitude/Longitude, LAANC & NOTAMs',
        keyTerms: ['MSL vs AGL obstacle heights', 'magenta flag VFR checkpoint', 'isogonic lines magnetic variation', 'LAANC UAS Facility Map', 'FDC and D-NOTAM briefings'],
        content: 'FAA VFR Sectional Aeronautical Charts (1:500,000 scale) pack critical navigation and hazard data into standardized symbols. Obstructions (towers, antennas, stacks) show TWO altitude figures: the TOP bold number is elevation in feet MSL (Mean Sea Level), and the BOTTOM number in parentheses is height in feet AGL (Above Ground Level)—e.g., `1549 (340)` means 1,549 ft MSL and 340 ft AGL; towers 1,000 ft AGL or taller use a taller inverted-V symbol, and `UC` indicates under construction. Airport symbols show solid circles/runways in BLUE for airports with operating control towers and MAGENTA for non-towered airports; a star atop the symbol denotes a rotating beacon operating sunset to sunrise, and `C` inside a solid circle marks the Common Traffic Advisory Frequency (CTAF). Latitude parallels run east-west (numbered North/South from the Equator; 1° latitude = 60 nautical miles; tick marks divide each degree into 30 one-minute intervals and 10-minute/30-minute ticks), while longitude meridians run north-south (numbered West in the U.S., increasing to the LEFT!). Dashed magenta lines labeled like `10°E` are isogonic lines showing magnetic variation, while magenta flags mark prominent VFR visual reporting checkpoints and large blue quadrant figures (`3^7`) show Maximum Elevation Figures (MEFs, e.g., 3,700 ft MSL). For controlled-airspace operations, LAANC (Low Altitude Authorization and Notification Capability) provides near-real-time automated approvals up to the published UAS Facility Map (UASFM) grid ceiling (0 to 400 ft AGL); flights above the UASFM grid or at non-LAANC airports require manual FAADroneZone coordination. Finally, pilots must inspect NOTAMs (D-NOTAMs for airport/airspace status and FDC NOTAMs for regulatory TFRs) prior to every mission.',
        examples: [
          'A chart tower labeled `1240 (410)` stands 410 ft AGL above terrain at 830 ft MSL; in Class G airspace, a Part 107 pilot within 400 ft horizontally may climb to 810 ft AGL (1,640 ft MSL).',
          'At a towered Class C airport whose LAANC UASFM grid reads `200`, an automated LAANC request is instantly approved up to 200 ft AGL, whereas a 300 ft request needs further coordination.',
          'Reading coordinates west of 97°W moves LEFT across the sectional chart, so `33°15\'N, 97°20\'W` lies north of 33°N and west (left) of 97°W.',
        ],
        nonExamples: [
          'Reading a tower elevation of `1549 (340)` as 1,549 ft AGL and assuming you can fly 1,949 ft above the ground.',
          'Counting west longitude minutes to the RIGHT of a meridian (in the Western Hemisphere, longitude numbers increase moving LEFT/WEST).',
        ],
        misconception: 'Examinees routinely invert MSL and AGL on obstruction labels or count West longitude rightward instead of leftward—always verify TOP = MSL, (PARENTHESES) = AGL, and West longitude increases LEFT.',
        dataRows: [
          ['Obstacles & Airports', 'Top = MSL · (Parens) = AGL · Blue Airport = Towered · Magenta Airport = Non-Towered', 'Treating the bold top MSL figure as AGL or misreading tower status'],
          ['Lat/Lon & Symbols', 'Lat = North up (1°=60 NM) · West Lon = increases LEFT · Dashed Magenta = Isogonic Line', 'Reading West longitude minutes to the right of the meridian'],
          ['LAANC & NOTAMs', 'LAANC auto-approves up to UASFM grid (0–400 ft) · FDC NOTAMs carry TFRs', 'Flying inside a 0-ft LAANC grid without manual FAADroneZone authorization'],
        ],
        retrieval: [
          'On a VFR sectional chart, what do the two numbers `1825 (425)` beside a group-obstruction symbol represent, and what is the terrain elevation beneath it?',
          'How do you distinguish an airport with an active control tower from a non-towered airport on a sectional chart, and what does a star above the symbol indicate?',
        ],
        transfer: 'Decode sectional chart questions cleanly: check airport color (blue = towered, magenta = non-towered), split obstruction labels into MSL vs. (AGL), count North UP and West LEFT, and verify LAANC UASFM grid ceilings.',
        check: {
          prompt: 'On an FAA VFR sectional chart, what does the parenthesized lower number `(380)` beneath `1420` beside a radio tower symbol indicate?',
          choices: [
            '380 feet AGL',
            '380 feet MSL terrain base',
            '380 meters obstacle height',
            '380 knots obstruction wind',
          ],
          answerIndex: 0,
          rationale: 'On VFR sectional charts, the top bold figure (1,420) gives the obstruction top in feet MSL, while the parenthesized lower figure (380) gives the structure height in feet AGL.',
        },
      },
    ],
  },
  {
    unit: 2,
    title: 'Chapter 2: Aviation Weather & Micrometeorology',
    summary: 'Master METAR/SPECI/TAF decoding, AWOS/ASOS broadcasts, Zulu time, altimeter pressure/density altitude math, atmospheric stability, 2°C/1,000 ft lapse rates, inversions, dew point, fog types, cloud-base AGL estimation, thunderstorm stages, microbursts, icing, and cloud/visibility clearances.',
    sections: [
      {
        heading: 'METAR & SPECI Decoding, TAF Forecasts, Automated AWOS/ASOS & Zulu Time',
        keyTerms: ['METAR routine hourly report', 'SPECI unscheduled special weather', 'TAF 5 SM 24-30 hr forecast', 'BKN OVC ceiling definition', 'UTC Zulu time conversion'],
        content: 'Aviation weather decisions depend on decoding standardized Meteorological Aerodrome Reports (METARs) and Terminal Aerodrome Forecasts (TAFs). A METAR is a routine hourly surface observation issued near 53–55 minutes past the hour, whereas a SPECI is an unscheduled special report issued whenever weather crosses critical thresholds (such as wind shifts, visibility drops, thunderstorms, or ceiling changes). Every METAR uses Coordinated Universal Time (UTC / "Zulu" `Z`, e.g., `121853Z` = 12th day of the month at 18:53 UTC): convert standard local U.S. time to Zulu by ADDING hours (`EST +5`, `CST +6`, `MST +7`, `PST +8`; Daylight Saving subtracts 1 hour, e.g., `EDT +4`). Wind groups (`27015G24KT`) report direction in degrees TRUE (whereas tower/ATIS/AWOS voice broadcasts report degrees MAGNETIC!), speed in knots, and gusts (`G`); `VRB` marks variable light winds and `00000KT` is calm. Visibility appears in statute miles (`10SM`, `2 1/2SM`, `M1/4SM` = less than 1/4 SM), followed by weather qualifiers (`-` light, `+` heavy, `RA` rain, `BR` mist, `FG` fog, `HZ` haze, `TS` thunderstorm, `VC` vicinity 5–10 SM). Sky cover lists cloud bases in HUNDREDS of feet AGL (`FEW015` = 1,500 ft, `SCT025` = 2,500 ft, `BKN008` = 800 ft, `OVC012` = 1,200 ft, `VV003` = vertical visibility 300 ft obscured)—and ONLY Broken (`BKN`), Overcast (`OVC`), or Vertical Visibility (`VV`) constitutes an official CEILING! Temperature/dew point (`18/14`, `M02/M05` for minus) appear in Celsius, followed by altimeter (`A2992` = 29.92 inHg) and remarks (`RMK`, `AO2` = automated station with precipitation discriminator). A TAF forecasts conditions within a 5-statute-mile radius of an airport for 24 to 30 hours using `FM` (rapid permanent change), `TEMPO` (temporary fluctuations <1 hour), `BECMG` (gradual transition), and `PROB30`/`PROB40` probabilities.',
        examples: [
          'Decoding `KDEN 141753Z 31012G20KT 6SM -RA BKN007 OVC015 12/10 A2988`: wind from 310° True at 12 kt gusting 20 kt, 6 SM light rain, ceiling 700 ft AGL (BKN007), temp 12°C, dew point 10°C, altimeter 29.88 inHg.',
          'Because `BKN007` sets a 700 ft AGL ceiling, maintaining 500 ft below clouds caps Part 107 altitude at 200 ft AGL.',
          'A TAF valid `1512/1618` covers 30 hours from 1200Z on the 15th through 1800Z on the 16th within 5 SM of the airport.',
        ],
        nonExamples: [
          'Treating `SCT006` (scattered clouds at 600 ft AGL) as an official weather ceiling (only BKN, OVC, or VV defines a ceiling—though drones must still stay 500 ft below ANY cloud they fly under!).',
          'Converting 14:00 EST to Zulu by subtracting 5 hours (0900Z) instead of adding 5 hours (1900Z).',
        ],
        misconception: 'Test-takers frequently misread METAR cloud heights as MSL instead of AGL, forget that written METAR/TAF winds are TRUE while spoken ATIS/AWOS winds are MAGNETIC, or confuse `BR` (mist, >=5/8 SM) with `FG` (fog, <5/8 SM).',
        dataRows: [
          ['METAR Elements', 'Time=DDHHMMZ · Wind=TRUE kt · Cloud=100s ft AGL · Ceiling=BKN/OVC/VV · Temp=°C', 'Reading METAR cloud heights as MSL or calling SCT a weather ceiling'],
          ['METAR Codes', 'BR=Mist · FG=Fog (<5/8 SM) · HZ=Haze · TS=Thunderstorm · VC=5–10 SM · AO2=Precip Sensor', 'Confusing BR (mist) with broken clouds (BKN) or RA with radar'],
          ['TAF & Zulu', 'TAF=5 SM radius (24–30 hr) · FM=rapid · TEMPO=<1 hr · EST+5 / CST+6 / MST+7 / PST+8 = Z', 'Applying TAF forecasts 25 miles away or subtracting UTC offset in the U.S.'],
        ],
        retrieval: [
          'In the METAR `KORD 091451Z 22014G22KT 4SM BR SCT006 BKN009 16/14 A3004 RMK AO2`, identify the official ceiling, visibility, and wind gusts.',
          'Contrast wind direction references between printed METAR/TAF reports and spoken ATIS/AWOS radio broadcasts.',
        ],
        transfer: 'Read every METAR left-to-right in fixed slots (Station -> Day/Zulu -> Wind True -> Visibility -> Weather -> Sky AGL -> Temp/Dew °C -> Altimeter -> RMK) and immediately subtract 500 ft from the lowest cloud layer.',
        check: {
          prompt: 'Which sky condition contractions reported in a METAR constitute an official aviation weather ceiling?',
          choices: [
            'BKN, OVC, or VV',
            'FEW, SCT, or SKC layers',
            'SCT, BKN, or CLR layers',
            'FEW, BKN, or NSC layers',
          ],
          answerIndex: 0,
          rationale: 'An official aviation ceiling is defined as the lowest Broken (BKN, 5/8–7/8), Overcast (OVC, 8/8), or Vertical Visibility (VV, obscured sky) layer reported in hundreds of feet AGL.',
        },
      },
      {
        heading: 'Atmospheric Pressure, Altimeter Settings, Pressure Altitude & Density Altitude Effects',
        keyTerms: ['standard sea level 29.92 inHg 15C', 'pressure altitude formula', 'density altitude formula', 'high hot humid performance loss', 'Coriolis and surface friction'],
        content: 'Uneven solar heating of Earth creates horizontal atmospheric pressure differences that drive all wind and weather systems. Standard sea-level atmosphere is defined as 29.92 inches of mercury (1013.25 hPa / mb) and 15°C (59°F). In the Northern Hemisphere, Coriolis force deflects air flowing out of High-pressure systems clockwise (anticyclonic, descending, generally fair weather) and into Low-pressure systems counterclockwise (cyclonic, rising, cloudy/stormy weather); near the surface (below ~2,000 ft AGL), terrain friction slows wind and turns it ~30° across isobars toward low pressure. Closely spaced isobars signify a steep pressure gradient and strong winds. Pilots use two altitude metrics to predict air density and rotor/wing lift: Pressure Altitude (PA) adjusts field elevation for non-standard barometric pressure using `PA = Field Elevation + (29.92 - Altimeter) × 1,000` (each 0.01 inHg equals ~10 ft; low pressure raises PA). Density Altitude (DA) adjusts Pressure Altitude for non-standard temperature (and humidity) using `DA ≈ PA + 120 × (OAT°C - ISA°C)` where `ISA°C = 15 - 2 × (PA/1,000)`. Remember the "3 H\'s" of HIGH Density Altitude: HIGH elevation, HOT temperature, and HIGH humidity (water vapor molecules weigh less than dry nitrogen/oxygen, thinning air!). High density altitude severely degrades sUAS performance: rotors and propellers generate less thrust per RPM, requiring higher power draw, shortening battery endurance, lengthening fixed-wing takeoff rolls, and reducing climb rate.',
        examples: [
          'At a 5,000 ft MSL field with altimeter 29.62 inHg, Pressure Altitude = 5,000 + (29.92 − 29.62) × 1,000 = 5,300 ft.',
          'At 5,000 ft PA (ISA = 5°C) on a hot 25°C afternoon (+20°C above ISA), Density Altitude = 5,000 + 120 × 20 = 7,400 ft—thin air dramatically lowers multirotor payload margin and hover endurance.',
          'Closely packed isobars on a surface analysis chart alert the RPIC to gusty winds that may exceed small drone stability limits.',
        ],
        nonExamples: [
          'Assuming humid summer air is "heavier" and improves lift (water vapor has lower molecular weight than dry air, so high humidity INCREASES density altitude and REDUCES lift).',
          'Expecting a drone flying at 6,000 ft elevation on a 35°C afternoon to achieve the same 28-minute hover time measured at sea level on a 15°C morning.',
        ],
        misconception: 'Many new pilots mistakenly think "high humidity makes air heavier/denser" or confuse high density altitude with dense air; HIGH density altitude means THIN, LOW-DENSITY air that degrades lift, thrust, and battery endurance.',
        dataRows: [
          ['Standard Atmosphere', '29.92 inHg (1013.25 hPa) · 15°C (59°F) at Sea Level · Lapse = 2°C / 1,000 ft', 'Using 30.00 inHg or 20°C as standard sea-level ISA reference'],
          ['PA & DA Formulas', 'PA = Elev + (29.92 − Altim) × 1,000 · DA = PA + 120 × (OAT − ISA)', 'Adding when altimeter is ABOVE 29.92 (high pressure lowers PA!)'],
          ['High Density Altitude', '3 H\'s: High Elevation + Hot Temp + High Humidity -> Thin Air -> Less Lift & Endurance', 'Assuming humid air is denser or high DA improves propeller thrust'],
        ],
        retrieval: [
          'Compute Pressure Altitude and approximate Density Altitude for an airport at 2,000 ft MSL with altimeter 29.92 inHg and surface temperature 31°C.',
          'Explain physically why high humidity increases density altitude and what specific effects an sUAS pilot sees in flight.',
        ],
        transfer: 'Whenever an exam item asks about hot, high, or humid conditions, immediately link "3 H\'s -> High Density Altitude -> Thin Air -> Decreased Lift, Decreased Thrust, Longer Takeoff Roll, Shorter Battery Endurance."',
        check: {
          prompt: 'Which combination of atmospheric conditions produces the highest density altitude and lowest unmanned aircraft propeller performance?',
          choices: [
            'High elevation, hot, humid',
            'Sea level, cold, dry conditions',
            'High pressure, cool, dry conditions',
            'Low elevation, freezing, arid conditions',
          ],
          answerIndex: 0,
          rationale: 'High elevation, high temperature, and high humidity ("the three H\'s") all reduce air density, raising density altitude and reducing rotor thrust, wing lift, and battery endurance.',
        },
      },
      {
        heading: 'Atmospheric Stability, Standard Lapse Rate (2°C/1,000 ft), Temperature Inversions & Cloud Formation',
        keyTerms: ['standard lapse rate 2C/1000ft', 'stable vs unstable air traits', 'temperature inversion smooth air', 'stratiform vs cumuliform clouds', 'adiabatic cooling expansion'],
        content: 'Atmospheric stability describes the atmosphere\'s resistance to vertical air motion and directly predicts turbulence, visibility, cloud type, and precipitation style. As an unsaturated air parcel rises, lower surrounding pressure lets it expand and cool adiabatically (~3°C per 1,000 ft dry adiabatic rate vs. ~1.1–2.8°C moist adiabatic rate); the standard environmental lapse rate cools at 2°C (3.5°F) per 1,000 feet. When a rising parcel remains WARMER (lighter) than surrounding air, it accelerates upward—producing UNSTABLE air characterized by cumuliform (puffy/towering) clouds, showery precipitation, rough convective turbulence, and GOOD surface visibility (pollutants disperse upward). When a rising parcel becomes COLDER (denser) than surrounding air, it sinks back—producing STABLE air characterized by stratiform (flat/layered) clouds, continuous steady rain/drizzle, smooth flight air, and POOR surface visibility (haze, smoke, and fog stay trapped low). A TEMPERATURE INVERSION occurs when temperature INCREASES with altitude instead of decreasing—most commonly overnight on clear, calm nights as the ground cools rapidly by terrestrial radiation. Surface inversions create the ultimate stable lid, trapping fog, smoke, and smog near the ground while often hiding abrupt wind shear right above the inversion layer.',
        examples: [
          'Flying at dawn over a calm valley under a shallow radiation inversion gives smooth low-level air but poor visibility from trapped mist and smoke.',
          'Warm, moist air forced upward over a mountain ridge on a hot afternoon produces unstable convective thermals, puffy cumulus clouds, bumpy turbulence, and crisp visibility outside showers.',
          'At 4,000 ft MSL under standard ISA lapse rate (2°C/1,000 ft from 15°C), expected temperature is 15 − 8 = 7°C.',
        ],
        nonExamples: [
          'Expecting smooth flying conditions and layered stratus clouds in strongly unstable convective air (unstable air produces cumulus clouds, showers, and gusty turbulence).',
          'Assuming a surface temperature inversion signals clear, crystal-sharp visibility (inversions trap haze, smoke, and fog beneath them).',
        ],
        misconception: 'Candidates routinely flip visibility between stable and unstable air: remember STABLE air = Smooth + Stratiform + Steady rain + POOR visibility (trapped haze/fog), whereas UNSTABLE air = Bumpy + Cumuliform + Showery + GOOD visibility.',
        dataRows: [
          ['Stable Air Traits', 'Stratiform clouds · Steady continuous rain · Smooth air · POOR visibility (trapped haze/fog)', 'Associating stable air with good visibility or puffy cumulus clouds'],
          ['Unstable Air Traits', 'Cumuliform clouds · Showery rain · Rough turbulence · GOOD visibility (outside showers)', 'Thinking unstable air causes poor hazy visibility or smooth air'],
          ['Inversions & Lapse', 'Standard lapse = 2°C / 1,000 ft · Inversion = Temp RISES with height (radiational cooling)', 'Thinking temperature always drops with altitude or inversions mean no wind shear'],
        ],
        retrieval: [
          'Contrast the four classic observable signatures (cloud type, precipitation, turbulence, visibility) of a stable versus an unstable air mass.',
          'How does a terrestrial radiation temperature inversion form overnight, and what two hazards does it pose to morning sUAS operations?',
        ],
        transfer: 'Pair the S-words for STABLE air: Stable = Stratiform + Smooth + Steady rain + Smog/haze (poor visibility); everything opposite (Cumulus, bumpy, showers, good visibility) belongs to UNSTABLE air.',
        check: {
          prompt: 'Which combination of weather characteristics reliably indicates a stable air mass during preflight assessment?',
          choices: [
            'Stratiform clouds, poor visibility',
            'Cumuliform clouds, good surface visibility',
            'Turbulent air, showery rain events',
            'Towering clouds, crisp clear visibility',
          ],
          answerIndex: 0,
          rationale: 'Stable air resists vertical mixing, trapping haze and smoke near the surface (poor visibility) while forming flat stratiform clouds, steady precipitation, and generally smooth air.',
        },
      },
      {
        heading: 'Dew Point, Fog Types (Radiation, Advection, Upslope, Steam) & Cloud-Base Estimation',
        keyTerms: ['dew point saturation spread', 'cloud base AGL 2.5C / 4.4F', 'radiation ground fog', 'advection coastal fog', 'upslope and steam fog'],
        content: 'Dew point is the temperature to which an air parcel must be cooled at constant pressure to reach 100% relative humidity (saturation). When the temperature/dew-point spread narrows to 3°C (5°F) or less—or converges rapidly near dusk or dawn—visible moisture forms immediately as fog, low stratus, or frost on cold airframes. Because rising unsaturated air cools and converges toward its dew point at approximately 2.5°C (4.4°F) per 1,000 feet, pilots estimate convective cumulus cloud bases AGL with `Cloud Base (ft AGL) = ((T°C − Td°C) / 2.5) × 1,000` (or `((T°F − Td°F) / 4.4) × 1,000`); add field elevation to obtain MSL cloud bases. Part 107 exams test four primary fog mechanisms: (1) RADIATION FOG (ground fog) forms overnight on clear, calm/light-wind nights over flat land or valleys as terrestrial radiation chills moist air to its dew point; (2) ADVECTION FOG forms when warm, moist air moves horizontally over a colder surface (cold ocean currents or snow-covered ground), requiring wind (up to ~15 kt) and deepening along coasts; (3) UPSLOPE FOG forms when moist, stable air is forced upward along rising sloping terrain, cooling adiabatically to saturation; and (4) STEAM FOG (sea smoke) forms when cold, dry air moves over much warmer water, creating rising wisps and low-level turbulence (plus icing in freezing air). Precipitation-induced (frontal) fog also develops when warm rain falls through cooler air beneath a warm front.',
        examples: [
          'Surface temperature 22°C and dew point 12°C (10°C spread) yields estimated cumulus cloud base = (10 / 2.5) × 1,000 = 4,000 ft AGL.',
          'Warm humid Gulf air blowing onshore at 12 knots over cool winter coastal terrain creates dense Advection Fog that can persist even in moderate wind.',
          'Clear skies, calm wind, and damp valley grass before sunrise create classic Radiation Fog that burns off shortly after solar heating resumes.',
        ],
        nonExamples: [
          'Using the 2.5°C cloud-base formula to compute MSL directly without adding field elevation (the convergence formula always outputs feet AGL!).',
          'Expecting Advection Fog to dissipate just because a 10-knot wind blows (unlike Radiation Fog, Advection Fog requires wind to push warm moist air over the cold surface).',
        ],
        misconception: 'Examinees frequently confuse Radiation Fog (clear, calm nights over land) with Advection Fog (wind moving warm moist air over a cold surface) and Steam Fog (cold dry air moving over warm water).',
        dataRows: [
          ['Cloud Base Math', 'AGL (ft) = ((T − Td) / 2.5°C) × 1,000  OR  ((T − Td) / 4.4°F) × 1,000', 'Forgetting the result is AGL (add field elev for MSL) or dividing by 2.0 instead of 2.5'],
          ['Radiation vs Advection', 'Radiation = Clear, calm night, land cooling · Advection = Warm moist wind over cold surface', 'Mixing up which fog needs wind (Advection/Upslope need wind; Radiation needs calm)'],
          ['Upslope & Steam Fog', 'Upslope = Moist stable air pushed up terrain · Steam = Cold dry air over warmer water', 'Reversing Steam Fog (cold air over warm water) with Advection Fog (warm air over cold)'],
        ],
        retrieval: [
          'Estimate the convective cloud base in feet AGL AND feet MSL when an airport at 1,200 ft MSL reports surface temperature 20°C and dew point 15°C.',
          'Differentiate the air-temperature-versus-surface relationship that produces Advection Fog versus Steam Fog.',
        ],
        transfer: 'Anchor all four fog types in three words each: Radiation = calm night land; Advection = warm over cold; Upslope = wind up hill; Steam = cold over warm water.',
        check: {
          prompt: 'If surface temperature is 20°C and dew point is 15°C, what is the approximate height of convective cloud bases AGL?',
          choices: [
            '2,000 feet AGL',
            '4,000 feet AGL estimated',
            '1,000 feet AGL estimated',
            '2,500 feet AGL estimated',
          ],
          answerIndex: 0,
          rationale: 'Dividing the 5°C temperature-dew point spread (20°C − 15°C) by the 2.5°C per 1,000 ft convergence rate yields an estimated convective cloud base of 2,000 feet AGL.',
        },
      },
      {
        heading: 'Thunderstorms (Cumulus/Mature/Dissipating), Microbursts, Wind Shear, Icing & Visibility/Cloud Clearances',
        keyTerms: ['three thunderstorm ingredients', 'mature stage rain onset', 'microburst 6000 fpm downdraft', 'structural airframe icing', '3 SM 500 below 2000 horizontal'],
        content: 'Thunderstorms represent the single most violent atmospheric hazard to both manned aircraft and sUAS. Every thunderstorm requires THREE essential ingredients: (1) sufficient water vapor (moisture), (2) an unstable lapse rate, and (3) an initial lifting action (frontal, orographic, or thermal). Thunderstorms evolve through three distinct life-cycle stages: (1) CUMULUS stage—characterized strictly by continuous UPDRAFTS building towering cumulus clouds; (2) MATURE stage—signaled the instant PRECIPITATION begins reaching the surface, containing BOTH strong updrafts and violent downdrafts side by side, generating the peak intensity of lightning, hail, heavy rain, wind shear, and microbursts; and (3) DISSIPATING stage—dominated by DOWNDRAFTS that cut off warm moisture inflow while an anvil top spreads out. A MICROBURST is a compact, deadly downdraft (<2.5 miles across, lasting 5–15 minutes) plunging at up to 6,000 feet per minute and blasting outward along the ground with rapid 45+ knot wind shifts; stay at least 20 NM away from severe thunderstorm cells! Structural ICING occurs whenever visible liquid moisture (rain, cloud droplets, freezing fog) strikes an airframe or rotor blades at or below 0°C—creating rime, clear, or mixed ice that destroys airfoil lift, unbalances high-RPM propellers, and spikes current draw. Under 14 CFR § 107.51(c)–(d), minimum flight visibility observed from the control station is 3 statute miles, and minimum cloud clearances are 500 feet BELOW and 2,000 feet HORIZONTALLY from clouds—a hard limit applying in EVERY class of airspace.',
        examples: [
          'When rain first starts falling from a towering dark cell (Mature stage), violent downdrafts and gust fronts can immediately flip or carry away a small quadcopter miles ahead of the storm.',
          'Under a 750 ft AGL overcast layer with 4 SM visibility, a Part 107 pilot may legally fly no higher than 250 ft AGL (750 − 500).',
          'Flying a drone through freezing fog at −2°C rapidly coats carbon-fiber propellers with clear/rime ice, causing severe vibration and sudden loss of thrust.',
        ],
        nonExamples: [
          'Assuming the Dissipating stage is the most hazardous thunderstorm phase (the Mature stage—marked by rain beginning at the surface—delivers peak turbulence, wind shear, and hail).',
          'Flying 300 ft below a scattered cloud bank in Class G airspace because "Class G only requires clear of clouds" (Part 107 mandates 500 ft below and 2,000 ft horizontally in ALL airspace, including Class G!).',
        ],
        misconception: 'Manned pilots transitioning to Part 107 often think Class G daytime VFR is "1 SM and clear of clouds"; under 14 CFR § 107.51, Part 107 ALWAYS requires 3 SM visibility, 500 ft below clouds, and 2,000 ft horizontally—even in Class G!',
        dataRows: [
          ['Thunderstorm Stages', 'Cumulus = Updrafts · Mature = Rain starts (Peak: Up+Down) · Dissipating = Downdrafts', 'Naming Cumulus or Dissipating as peak hazard or forgetting the 3 ingredients'],
          ['Microbursts & Icing', 'Microburst = <2.5 mi, 5–15 min, up to 6,000 fpm · Icing = Visible moisture + <=0°C', 'Launching when virga/gust fronts appear or flying in freezing mist at −1°C'],
          ['Part 107 Weather Mins', '3 SM Visibility (from control station) · 500 ft Below · 2,000 ft Horizontal (ALL airspace)', 'Applying manned Class G 1 SM / clear-of-clouds rules to Part 107 flights'],
        ],
        retrieval: [
          'Name the three mandatory ingredients for thunderstorm formation and state the visual cue marking the start of the Mature stage.',
          'What exact visibility and cloud clearance minimums apply to a Part 107 flight operating in Class G airspace?',
        ],
        transfer: 'Lock in Part 107 weather numbers: 3-5-2 (3 SM vis, 500 ft below, 2,000 ft horizontal in ALL airspace), Cumulus=Up / Mature=Rain+Peak / Dissipating=Down, and zero flight into visible moisture <=0°C.',
        check: {
          prompt: 'Which observable weather event signals the beginning of the mature stage of a thunderstorm life cycle?',
          choices: [
            'Precipitation reaches the surface',
            'Continuous updrafts build towering cumulus',
            'Downdrafts eliminate all rising air',
            'Anvil cirrus clouds flatten aloft',
          ],
          answerIndex: 0,
          rationale: 'The mature stage—the most hazardous phase containing both updrafts and downdrafts—begins the moment precipitation starts falling out of the cloud base and reaching the surface.',
        },
      },
    ],
  },
  {
    unit: 3,
    title: 'Chapter 3: Loading, Performance & Airport Operations',
    summary: 'Master sUAS weight and balance, CG shift stability effects, fixed-wing load factor (1/cos theta) and accelerated stall speed, airport traffic patterns, wind indicators, right-of-way rules, CTAF/UNICOM/MULTICOM radio procedures, runway markings, reciprocal headings, and magnetic variation.',
    sections: [
      {
        heading: 'Weight & Balance, Center of Gravity Shift Effects, Moment Calculations & Payload Limits',
        keyTerms: ['Weight x Arm = Moment', 'Center of Gravity CG envelope', 'forward vs aft CG stability', 'Part 107 <55 lb payload limit', 'secure loading CG shift'],
        content: 'Operating within manufacturer weight and Center of Gravity (CG) limits is essential for controllable flight, structural integrity, and battery safety. Every loaded aircraft must remain strictly under 55.0 pounds total takeoff weight under 14 CFR § 107.3 AND at or below the manufacturer\'s Maximum Takeoff Weight (MTOW). Weight and balance uses the lever formula `Moment = Weight × Arm` (distance from the reference datum), and `Total CG = Total Moment / Total Weight`. On multirotors, an off-center payload forces motors on the heavy side to run at persistently higher RPM and temperature, draining batteries faster, reducing control authority in gusts, and risking motor/ESC thermal shutdown. On fixed-wing sUAS, longitudinal CG placement strongly governs pitch stability: a FORWARD CG increases longitudinal stability (more nose-heavy), raises stall speed slightly, increases elevator back-pressure needed to flare, and increases drag/cruise power; an AFT CG (especially beyond the aft limit) is far more dangerous—it REDUCES longitudinal stability, makes the aircraft pitch-sensitive and difficult or impossible to recover from a stall or spin! Equally critical, shifting payloads (unsecured batteries, sloshing agricultural spray tanks without baffles, or swinging underslung gimbals) cause sudden mid-flight CG shifts that can instantly exceed control authority. Adding excess weight also raises wing loading, increases stall speed, reduces climb rate, lengthens takeoff/landing distance, and shortens endurance.',
        examples: [
          'An airframe weighing 12 lb at arm 20 in (moment 240 lb-in) plus a 3-lb camera at arm 10 in (moment 30 lb-in) yields Total Weight = 15 lb and CG = 270 / 15 = 18.0 inches.',
          'Mounting a heavy LiDAR pod too far behind the CG datum on a fixed-wing mapping drone reduces pitch stability and makes stall recovery sluggish or impossible.',
          'Overloading a quadcopter near its MTOW forces motors to hover at 85% throttle, leaving minimal thrust reserve to arrest a fast descent or resist a sudden crosswind gust.',
        ],
        nonExamples: [
          'Assuming an aft-of-limits CG is safer because it produces slightly lower stall speed and higher cruise speed (aft CG destroys longitudinal stability and spin/stall recovery!).',
          'Flying a 54-lb base drone after strapping on a 2-lb thermal camera (56 lb exceeds both MTOW and the strict <55 lb Part 107 ceiling).',
        ],
        misconception: 'Candidates frequently reverse forward and aft CG hazards: FORWARD CG = MORE stable (heavier nose, higher stall speed); AFT CG = LESS stable (unstable, dangerous stall/spin recovery).',
        dataRows: [
          ['CG Math', 'Moment = Weight × Arm · CG = Sum(Moments) / Sum(Weights) · Total Weight < 55 lb', 'Dividing total weight by total moment or forgetting battery weight in MTOW'],
          ['Forward vs Aft CG', 'Forward CG = MORE stable, higher stall speed · Aft CG = LESS stable, poor stall recovery', 'Claiming an aft CG makes the aircraft more stable and easier to recover'],
          ['Overweight Effects', 'Higher stall speed · Longer takeoff roll · Lower climb rate · Shorter battery endurance', 'Thinking extra weight only affects climb and does not change stall speed'],
        ],
        retrieval: [
          'Calculate the Center of Gravity arm for an sUAS with an 8-lb airframe at arm 12 in and a 2-lb battery at arm 8 in.',
          'Why is an aft-of-limits Center of Gravity generally more hazardous than a slightly forward Center of Gravity on a fixed-wing sUAS?',
        ],
        transfer: 'Remember the classic aviation maxim: "Nose heavy (forward CG) flies poorly; tail heavy (aft CG) flies ONCE"—always verify both total weight (<55 lb & <=MTOW) and CG moment before launch.',
        check: {
          prompt: 'How does loading a fixed-wing small unmanned aircraft beyond its rearward Center of Gravity limit primarily affect flight handling?',
          choices: [
            'Decreases longitudinal stability',
            'Increases nose-heavy stability margin',
            'Improves stall recovery authority',
            'Raises forward structural stability',
          ],
          answerIndex: 0,
          rationale: 'An aft Center of Gravity reduces the elevator moment arm and longitudinal stability, causing twitchy pitch sensitivity and severely degrading or preventing stall and spin recovery.',
        },
      },
      {
        heading: 'Aerodynamics, Bank Angle Load Factor (1/cos theta) & Accelerated Stall Speed',
        keyTerms: ['critical angle of attack', 'load factor 1 / cos theta', '60-degree bank 2.0 G', 'accelerated stall Vs x sqrt(n)', 'wingtip vortices wake turbulence'],
        content: 'Every fixed-wing and rotorcraft airfoil obeys the same four forces in unaccelerated straight-and-level flight: Lift equals Weight and Thrust equals Drag. An aerodynamic STALL occurs ONLY when an airfoil exceeds its CRITICAL ANGLE OF ATTACK (the angle between the chord line and relative wind)—an aircraft can stall at ANY airspeed, ANY attitude, and ANY power setting! In a level, coordinated turn, total lift tilts inward to provide centripetal turning force, so the wing must generate extra vertical lift to hold altitude. The resulting LOAD FACTOR (`n` = Lift / Weight, measured in G\'s) rises rapidly with bank angle (`theta`) according to `n = 1 / cos(theta)`: at 0° bank `n = 1.00 G`; at 30° bank `n = 1.15 G`; at 45° bank `n = 1.41 G`; at 60° bank `n = 2.00 G` (doubling apparent weight!); and at 75° bank `n = 3.86 G`, approaching structural failure limits. Because stall speed increases proportionally to the SQUARE ROOT of load factor (`Vs_accelerated = Vs × sqrt(n)`), banking to 60° (`n = 2.0`) increases stall speed by `sqrt(2) ≈ 1.414` (+41.4%!). For example, a fixed-wing drone stalling at 20 knots in level flight stalls at 28.3 knots in a level 60° bank. Separately, large manned aircraft flying heavy, clean, and slow generate intense rotating WINGTIP VORTICES (wake turbulence) that sink below their flight path and drift laterally with light crosswinds—small UAS must remain well clear behind and below manned flight paths.',
        examples: [
          'A 12-lb fixed-wing drone executing a level 60° banked turn experiences 2.0 G load factor—imposing 24 lb of effective structural load on the wings.',
          'A mapping drone with a 30-knot level stall speed stalls at 30 × sqrt(2) = 42.4 knots during a steep level 60° turn.',
          'A slow, heavy jet on final approach produces maximum wake vortices that sink beneath its approach path and can instantly invert a nearby sUAS.',
        ],
        nonExamples: [
          'Assuming a stall happens only at low airspeed or nose-high pitch (exceeding critical angle of attack stalls the wing at any airspeed or pitch attitude).',
          'Thinking a 60° banked turn doubles the stall speed (it doubles the LOAD FACTOR to 2.0 G, increasing stall speed by sqrt(2) ≈ 41%, NOT 100%!).',
        ],
        misconception: 'Candidates frequently confuse doubling the load factor at 60° bank (2.0 G) with doubling stall speed; stall speed rises by the SQUARE ROOT of load factor (`sqrt(2) = 1.414`, or ~41% higher).',
        dataRows: [
          ['Load Factor Table', '0°=1.00 G · 30°=1.15 G · 45°=1.41 G · 60°=2.00 G · 75°=3.86 G (n = 1/cos θ)', 'Thinking load factor increases linearly with bank angle'],
          ['Stall & Angle of Attack', 'Stall = Exceeding Critical AOA (any speed/attitude) · Vs_acc = Vs × sqrt(n)', 'Saying 60° bank doubles stall speed (it increases Vs by ~41%, not 100%)'],
          ['Wake Turbulence', 'Strongest from Heavy, Clean (flaps up), Slow aircraft · Vortices sink & drift downwind', 'Hovering below and behind a heavy jet departure or approach path'],
        ],
        retrieval: [
          'Calculate the load factor and accelerated stall speed for a fixed-wing sUAS with a 25-knot level stall speed flying a level 60° banked turn.',
          'What three configuration traits of a manned aircraft produce the strongest wingtip vortices (wake turbulence)?',
        ],
        transfer: 'Anchor three numbers cold: Stall = Critical Angle of Attack; 60° bank = 2.0 G load factor = +41% stall speed (`sqrt(2)`); Wake Turbulence = Heavy, Clean, Slow.',
        check: {
          prompt: 'What is the approximate load factor imposed on an aircraft maintaining a constant-altitude coordinated 60-degree banked turn?',
          choices: [
            '2.0 G',
            '1.4 G load factor',
            '3.0 G load factor',
            '1.2 G load factor',
          ],
          answerIndex: 0,
          rationale: 'In a level coordinated turn, load factor equals 1 / cos(bank angle); because cos(60°) = 0.5, the wing must support 1 / 0.5 = 2.0 G (twice the aircraft weight).',
        },
      },
      {
        heading: 'Airport Traffic Patterns, Left vs. Right Traffic, Wind Indicators & Right-of-Way Rules',
        keyTerms: ['standard left traffic pattern', 'RP right traffic indicator', 'segmented circle wind sock', '14 CFR 107.37 yield to all manned', '45-degree downwind entry'],
        content: 'Operating safely near non-towered and towered airports requires knowing exactly where manned airplanes fly and how to read ground visual indicators. The standard airport traffic pattern consists of five rectangular legs: Upwind, Crosswind, Downwind, Base, and Final—flown using ALL LEFT TURNS unless published otherwise. Pilots normally enter the pattern on a 45° angle to the midfield downwind leg at Traffic Pattern Altitude (typically 1,000 ft AGL for piston airplanes, 1,500 ft AGL for turbine/large aircraft). When terrain, noise abatement, or obstacles require right turns, the VFR sectional chart and Chart Supplement print `RP` followed by the specific runway number (e.g., `RP 27` means Runway 27 uses Right Traffic, while Runway 09 stays standard Left Traffic). On the airport surface, a SEGMENTED CIRCLE houses the wind sock or wind tetrahedron at center; L-shaped landing-strip extensions outside the circle show runway alignment and traffic pattern direction (the short perpendicular bar points toward the base leg turn direction!). A limp wind sock shows calm wind; an extended sock points DOWNWIND (meaning aircraft take off and land INTO the wind, opposite the direction the sock points—a horizontal sock indicates ~15 knots). Under 14 CFR § 107.37, small unmanned aircraft MUST ALWAYS YIELD RIGHT-OF-WAY to ALL manned aircraft—including airplanes, helicopters, gliders, balloons, and airships—and must never interfere with airport traffic patterns or create a collision hazard.',
        examples: [
          'A sectional chart box showing `RP 18` at a non-towered airport tells the RPIC that airplanes landing Runway 18 make RIGHT turns, placing downwind traffic on the WEST side of the runway.',
          'At a rural airfield, a wind sock blown straight south (pointing south) indicates wind is coming FROM the north, so manned airplanes will land and depart northbound on Runway 36.',
          'When a low-flying agricultural crop duster approaches a farm field where an sUAS is mapping at 200 ft AGL, the RPIC immediately descends and yields clear airspace under § 107.37.',
        ],
        nonExamples: [
          'Assuming an sUAS holds right-of-way when approaching a manned airplane from the right (manned converging right-of-way rules NEVER give an sUAS priority over manned aircraft!).',
          'Reading a wind sock pointing east as wind coming FROM the east (a wind sock points DOWNWIND—wind blowing toward east is a WEST wind!).',
        ],
        misconception: 'Candidates often think `RP` applies to ALL runways at an airport or confuse which way a wind sock points; `RP` applies ONLY to the specific runway listed, and airplanes take off/land INTO the wind (toward the wide open mouth of the wind sock).',
        dataRows: [
          ['Traffic Patterns', 'Standard = ALL LEFT turns · Right traffic marked `RP [rwy]` · Entry = 45° to midfield downwind', 'Assuming `RP 27` makes Runway 09 right traffic too'],
          ['Wind & Segmented Circle', 'Wind sock points DOWNWIND (land into wide mouth) · L-bars show base-leg turn side', 'Reading the narrow tail of a wind sock as the direction wind comes FROM'],
          ['14 CFR 107.37 Yield', 'sUAS ALWAYS yields to ALL manned aircraft & never interferes with airport operations', 'Applying manned aircraft right-of-way hierarchy to claim priority over an airplane'],
        ],
        retrieval: [
          'If a sectional chart shows `RP 32` at a non-towered airport, which turn direction applies to Runway 32 and which turn direction applies to Runway 14?',
          'A wind sock extends horizontally pointing directly toward the west. Which runway—Runway 09 or Runway 27—will manned pilots favor for takeoff and landing?',
        ],
        transfer: 'Visualize airport traffic in 3D before launching nearby: check `RP` notes, read the wind sock (land toward the wide open end), map the downwind/base/final box, and give manned aircraft 100% right-of-way.',
        check: {
          prompt: 'Which turn direction is standard for all legs of an airport traffic pattern unless otherwise indicated by chart markings or ground signals?',
          choices: [
            'All left turns',
            'All right turns around runways',
            'Alternating upwind and base turns',
            'Right turns on odd runways',
          ],
          answerIndex: 0,
          rationale: 'Standard airport traffic patterns use all left turns; nonstandard right-hand traffic patterns are explicitly denoted on charts by "RP" followed by the runway number or via segmented circle indicators.',
        },
      },
      {
        heading: 'Radio Communications: CTAF, UNICOM, MULTICOM, Phonetic Alphabet & Position Reporting',
        keyTerms: ['CTAF Common Traffic Advisory', 'UNICOM FBO non-government', 'MULTICOM 122.9 MHz', 'ICAO phonetic alphabet', 'listening watch vs transmitting'],
        content: 'Monitoring local aviation VHF radio frequencies dramatically enhances situational awareness whenever operating near non-towered airports or heliports. The Common Traffic Advisory Frequency (CTAF) is the single designated frequency pilots use to broadcast self-announced positions and intentions at airports without an operating control tower (or when a part-time tower is closed); on VFR sectional charts, CTAF is highlighted by a bold `C` inside a solid magenta or blue circle (e.g., `122.8 C`). UNICOM is a non-government air-to-ground advisory station (commonly 122.7, 122.8, or 123.0 MHz) operated by a Fixed-Base Operator (FBO) that provides wind, runway, and fuel advisories and frequently serves as the airport CTAF. MULTICOM (`122.9 MHz`) is used for self-announce traffic advisories at remote airports that have no tower, no FSS, and no UNICOM. Pilots also obtain automated surface weather via ATIS (towered airports, updated hourly with phonetic letter codes like "Information Bravo") or AWOS/ASOS (minute-by-minute automated broadcasts). Standard aviation transmissions use the ICAO phonetic alphabet (Alpha, Bravo, Charlie, Delta, Echo, Foxtrot, Golf, Hotel, India, Juliet, Kilo, Lima, Mike, November, Oscar, Papa, Quebec, Romeo, Sierra, Tango, Uniform, Victor, Whiskey, X-ray, Yankee, Zulu) and pronounce digits individually (`9` = "niner", altitudes like `400` = "four hundred"). Importantly, Part 107 Remote Pilots are encouraged to MONITOR CTAF via an aviation scanner/receiver for situational awareness, but should NOT transmit on VHF aviation frequencies unless properly authorized/licensed and genuinely needed for immediate safety—and must NEVER clutter active ATC frequencies.',
        examples: [
          'Hearing "Cessna 421SP, turning left base Runway 27, full stop" on CTAF 122.8 MHz alerts the RPIC inspecting a nearby warehouse to hold below 100 ft AGL until the airplane lands.',
          'At a rural dirt strip with no tower, no FSS, and no UNICOM listed in the Chart Supplement, pilots self-announce on MULTICOM 122.9 MHz.',
          'Monitoring ATIS "Information Delta" gives current altimeter, wind, visibility, and active runway before operating in adjacent Class G airspace.',
        ],
        nonExamples: [
          'Keying a handheld VHF radio on an active Class D tower frequency to announce a routine Part 107 takeoff already approved via LAANC.',
          'Tuning to 121.5 MHz emergency guard frequency to check local non-towered airport traffic advisories.',
        ],
        misconception: 'New remote pilots sometimes confuse UNICOM (FBO advisory station, e.g., 122.8) with MULTICOM (122.9 MHz, no tower/FSS/UNICOM) or assume Part 107 pilots must make mandatory VHF radio calls at non-towered fields.',
        dataRows: [
          ['CTAF / UNICOM / MULTI', 'CTAF = `C` circle self-announce · UNICOM = FBO advisory · MULTICOM = 122.9 MHz (none)', 'Confusing 122.9 MHz MULTICOM with 121.5 MHz emergency guard frequency'],
          ['ATIS vs AWOS/ASOS', 'ATIS = Towered hourly + phonetic ID (Info Alpha) · AWOS/ASOS = Automated 1-min updates', 'Expecting ATIS at a small non-towered strip without a control tower'],
          ['Part 107 Radio Etiquette', 'Monitor CTAF/ATIS for traffic SA · Avoid unnecessary VHF transmissions · ICAO phonetics', 'Transmitting routine drone check-ins on busy ATC control frequencies'],
        ],
        retrieval: [
          'When an airport has no operating control tower, no Flight Service Station, and no UNICOM, what frequency is designated as the CTAF for self-announcing?',
          'How is the CTAF identified on a VFR sectional chart, and why is listening to it valuable for a Part 107 pilot?',
        ],
        transfer: 'Use the radio hierarchy cleanly: Tower open -> Tower freq; Tower closed / non-towered -> `C` CTAF (often UNICOM 122.7/122.8/123.0); Nothing published -> MULTICOM 122.9 MHz; always listen first.',
        check: {
          prompt: 'Which VHF frequency serves as MULTICOM for traffic self-announcements at airports lacking a tower, FSS, or UNICOM?',
          choices: [
            '122.9 MHz',
            '121.5 MHz emergency guard',
            '122.8 MHz advisory channel',
            '123.0 MHz FBO channel',
          ],
          answerIndex: 0,
          rationale: 'MULTICOM (122.9 MHz) is the standard VHF self-announce frequency used for traffic advisories at non-towered airports that have no control tower, FSS, or UNICOM station.',
        },
      },
      {
        heading: 'Runway Markings, Magnetic Runway Numbering, Reciprocal Headings & Magnetic Variation',
        keyTerms: ['magnetic runway numbering /10', 'reciprocal heading +-18', 'displaced threshold white arrows', 'blast pad yellow chevrons', 'East is Least West is Best'],
        content: 'Runways are numbered according to their MAGNETIC azimuth rounded to the nearest 10 degrees with the trailing zero dropped—so a runway aligned to 087° magnetic is Runway `09` (or `9`), and a runway aligned to 356° magnetic is Runway `36` (never `00`!). Because opposite ends face 180° apart, the RECIPROCAL runway always differs by 18 (`09` <-> `27`, `14` <-> `32`, `18` <-> `36`, `04` <-> `22`). Parallel runways append `L` (Left), `C` (Center), and `R` (Right). Runway markings are WHITE, whereas taxiway markings and hold-short lines are YELLOW. Critical pavement zones include: (1) DISPLACED THRESHOLD—marked by white arrows leading up to a white threshold bar, usable for taxiing, takeoff roll, and rollout from the opposite direction, but NOT for landing touchdown; (2) BLAST PAD / STOPWAY / OVERRUN—marked by YELLOW CHEVRONS, unusable for taxi, takeoff, or landing (emergency overrun only); (3) CLOSED RUNWAY—marked by large YELLOW X\'s; and (4) HOLD-SHORT LINES—two solid yellow lines (airport/taxiway side) paired with two dashed yellow lines (runway side): aircraft MUST stop before the solid lines unless cleared onto the runway. When converting True Course/Heading from a sectional chart to Magnetic Heading, apply local isogonic magnetic variation using the memory rule **"East is Least, West is Best"**: SUBTRACT East variation and ADD West variation (`True 090°` with `10°E` variation = `080° Magnetic`; `True 090°` with `10°W` variation = `100° Magnetic`).',
        examples: [
          'A pilot hearing "Departing Runway 22" knows the airplane is climbing out on approximately 220° magnetic (southwest), opposite Runway 04 (040° magnetic).',
          'Converting a True heading of 005° in a region with 12°E magnetic variation yields 005° − 12° = 353° Magnetic.',
          'White arrows before a solid white bar mark a displaced threshold where airplanes may begin takeoff rolls but must touch down beyond the bar.',
        ],
        nonExamples: [
          'Assuming Runway 27 is oriented to 270° TRUE (runways are numbered by MAGNETIC heading, so a 15°W variation makes Runway 27 point roughly 255° True!).',
          'Treating yellow chevrons on a runway end as a usable displaced threshold for taxiing or takeoff (yellow chevrons mark a blast pad/stopway barred for normal operations).',
        ],
        misconception: 'Examinees frequently confuse white displaced-threshold arrows (OK for taxi & takeoff, NO landing touchdown) with yellow blast-pad chevrons (NO taxi, takeoff, or landing), or invert East/West magnetic variation.',
        dataRows: [
          ['Runway Numbers', 'Magnetic heading / 10 (01–36; never 00) · Reciprocal = ±18 (09↔27, 18↔36)', 'Using True North instead of Magnetic North for runway orientation'],
          ['Markings Colors', 'Runways = WHITE · Taxiways/Chevrons/Closed X = YELLOW · Solid hold-short = STOP', 'Confusing white displaced-threshold arrows with yellow blast-pad chevrons'],
          ['Magnetic Variation', 'East is Least (True − East = Mag) · West is Best (True + West = Mag)', 'Adding East variation instead of subtracting it when converting True to Magnetic'],
        ],
        retrieval: [
          'What is the reciprocal runway number for Runway 13, and what approximate magnetic heading does an airplane fly while departing Runway 13?',
          'Contrast permitted aircraft operations on a white-arrow displaced threshold versus a yellow-chevron blast pad.',
        ],
        transfer: 'Keep three runway rules sharp: Magnetic/10 (±18 reciprocal), White = runway / Yellow = taxiway & chevrons (no-go), and East is Least / West is Best.',
        check: {
          prompt: 'If a runway is aligned to a magnetic heading of 312 degrees, what runway number is painted on its approach end?',
          choices: [
            'Runway 31',
            'Runway 13 reciprocal end',
            'Runway 32 rounded up',
            'Runway 03 magnetic code',
          ],
          answerIndex: 0,
          rationale: 'Runways are numbered by rounding magnetic azimuth to the nearest 10 degrees and dropping the trailing zero; 312° rounds to 310°, giving Runway 31 (reciprocal Runway 13).',
        },
      },
    ],
  },
  {
    unit: 4,
    title: 'Chapter 4: Maintenance, ADM, CRM & Emergency Procedures',
    summary: 'Master sUAS preflight inspection, maintenance logs, firmware/propeller checks, LiPo battery chemistry/watt-hours/thermal runaway/transport, ADM (PAVE, DECIDE, 3P, Five Hazardous Attitudes), CRM, Visual Observer coordination, IMSAFE, hypoxia/alcohol (0.04%/8 hr), lost-link/flyaway emergencies, and 10-day/$500 accident reporting.',
    sections: [
      {
        heading: 'Preflight Inspection, Scheduled Maintenance, Airworthiness & Firmware/Propeller Checks',
        keyTerms: ['14 CFR 107.15 safe condition', '14 CFR 107.49 preflight assessment', 'propeller nick crack replacement', 'firmware compass IMU calibration', 'maintenance logbook tracking'],
        content: 'Unlike large manned aircraft governed by Part 43 annual inspections, Part 107 places direct, non-delegable responsibility on the Remote Pilot in Command under 14 CFR § 107.15 to ensure the sUAS is in a condition for SAFE OPERATION before EVERY flight—and to immediately terminate flight if an unsafe condition arises. Under 14 CFR § 107.49, mandatory preflight assessment covers five areas: (1) local weather, airspace, flight restrictions, and location of persons/property on the surface; (2) briefing all crew members on roles, emergency procedures, and contingency plans; (3) verifying all control links between ground control station and aircraft operate properly; (4) verifying sufficient power/battery reserve for the intended mission plus safe recovery; and (5) confirming any attached payload or object is securely mounted and does not adversely affect flight characteristics or controllability. Mechanical preflight inspection should follow a consistent nose-to-tail checklist: inspect propeller blades for tiny nicks, stress whitening, hairline cracks, or loose hubs (replace damaged props immediately—never fly cracked props!), verify motor bearings spin smoothly without grit, check airframe arms, landing gear, and gimbal mounts, confirm SD card and antenna orientation (keep linear dipole antennas broadside to the aircraft, never pointed straight at it!), and verify controller/aircraft firmware compatibility well BEFORE arriving at a remote job site. Following manufacturer maintenance schedules (motor hour limits, gimbal dampers, battery cycle limits) and maintaining a written maintenance and flight logbook—especially after any hard landing or firmware update—prevents in-flight mechanical failures.',
        examples: [
          'Spotting a hairline crack near a propeller root during preflight requires immediately grounding the sUAS and installing a balanced replacement pair before launch.',
          'Testing a major flight-controller firmware update in a controlled open test area prior to a commercial bridge inspection prevents unexpected RTH or geofence glitches on site.',
          'Orienting linear ground-station antennas parallel to each other so their broad flat sides face the drone maximizes signal strength and minimizes lost-link dropouts.',
        ],
        nonExamples: [
          'Assuming Part 107 sUAS require a certified FAA Airframe & Powerplant (A&P) mechanic to swap propellers or log routine scheduled maintenance (manufacturer-guided owner/RPIC maintenance is standard under Part 107 unless Category 4).',
          'Installing a brand-new firmware update on-site five minutes before a tight commercial client window without running a ground and hover verification.',
        ],
        misconception: 'Examinees sometimes believe an FAA Airworthiness Certificate or A&P mechanic sign-off is required for ordinary Part 107 drones; instead, the RPIC personally verifies safe-operation condition before every flight under § 107.15 and § 107.49.',
        dataRows: [
          ['107.15 & 107.49', 'RPIC ensures safe condition BEFORE & DURING flight · 5-point preflight assessment', 'Assuming FAA airworthiness certificates are needed for standard Part 107 drones'],
          ['Hardware & Links', 'Inspect props (zero cracks/nicks), motors, antennas (broadside), payloads & control link', 'Pointing linear antenna tips straight at the drone (weakest radiation null!)'],
          ['Firmware & Logs', 'Follow manufacturer schedule · Test firmware BEFORE job site · Log hours & hard landings', 'Updating controller firmware at the job site without a verification hover'],
        ],
        retrieval: [
          'List the five specific preflight actions mandated by 14 CFR Section 107.49 prior to launching a commercial sUAS mission.',
          'Why should a Remote Pilot position linear ground-station antennas broadside toward the sUAS rather than pointing the antenna tips straight at the aircraft?',
        ],
        transfer: 'Run a disciplined 3-layer preflight before every takeoff: Airspace/Weather/People (§ 107.49) -> Hardware/Props/Batteries/Payload (§ 107.15) -> Control Link/RTH/Compass verification.',
        check: {
          prompt: 'Who holds primary regulatory responsibility under 14 CFR Section 107.15 for determining that a small unmanned aircraft is in a condition for safe operation?',
          choices: [
            'Remote Pilot in Command',
            'Certificated A&P aircraft mechanic',
            'Local FAA Flight Standards office',
            'Original aircraft equipment manufacturer',
          ],
          answerIndex: 0,
          rationale: 'Under 14 CFR Section 107.15, the Remote Pilot in Command (RPIC) is directly responsible for inspecting the sUAS before every flight to ensure it is in a condition for safe operation.',
        },
      },
      {
        heading: 'LiPo Battery Chemistry, Watt-Hours, Storage Voltage, Thermal Runaway & Transport Safety',
        keyTerms: ['LiPo 3.7V nominal 4.2V full', '3.8-3.85V storage voltage', 'Watt-Hours = Volts x Ah', '100 Wh / 160 Wh carry-on rule', 'thermal runaway Class D/ABC safety'],
        content: 'Lithium Polymer (LiPo) batteries power most commercial sUAS because of their high energy density and discharge rates, yet mishandling them poses severe fire and endurance hazards. Each LiPo cell has a NOMINAL voltage of 3.7 V, a FULL charge voltage of 4.2 V, a recommended STORAGE voltage of ~3.80–3.85 V per cell (~40–60% state of charge), and a minimum safe load voltage near 3.5 V (over-discharging below ~3.0 V permanently damages cells). Multi-cell packs wire cells in series (`S`): a 4S pack equals 14.8 V nominal / 16.8 V full; a 6S pack equals 22.2 V nominal / 25.2 V full. Energy capacity in Watt-Hours equals `Wh = Nominal Voltage × Amp-Hours (Ah)` (e.g., 6S 4.5 Ah = `22.2 × 4.5 = 99.9 Wh`), while approximate flight endurance equals `(Usable Ah / Average Current A) × 60` minutes—keeping at least a 20% reserve protects battery longevity and emergency RTH margins. Cold temperatures sharply increase LiPo internal resistance, causing sudden voltage sag and reduced capacity; pre-warm packs above ~15–20°C before cold-weather launches. Any swollen ("puffed"), dented, punctured, or overheated pack signals internal electrolyte gas buildup and imminent THERMAL RUNAWAY—self-sustaining exothermic combustion emitting toxic fumes that must be isolated outdoors in fireproof containment and cooled with copious water or Class ABC/sand (never ignored indoors!). Under FAA/PHMSA airline transport rules (49 CFR § 175.10), spare lithium-ion/LiPo batteries MUST travel in CARRY-ON baggage ONLY (never checked luggage!) with terminals protected against short circuits: packs `<= 100 Wh` require no airline approval, packs `101–160 Wh` require airline approval (limit 2 spares), and packs `> 160 Wh` are prohibited on passenger aircraft.',
        examples: [
          'A 4S (14.8 V) 5,000 mAh (5.0 Ah) LiPo battery stores 14.8 × 5.0 = 74.0 Wh—safely below the 100 Wh carry-on limit.',
          'A 6S 5,000 mAh pack with 80% usable capacity (4.0 Ah) drawing an average of 16 Amps delivers (4.0 / 16) × 60 = 15.0 minutes of safe flight time.',
          'Storing fully charged 4.2 V/cell LiPo packs in a hot vehicle trunk accelerates cell swelling and permanently degrades capacity; discharge to ~3.85 V/cell for multi-day storage.',
        ],
        nonExamples: [
          'Packing spare 95 Wh drone batteries inside a hard-shell checked suitcase for a commercial airline flight (ALL spare lithium batteries must go in carry-on cabin baggage!).',
          'Continuing to fly a slightly puffed LiPo battery after a hard landing because the telemetry screen still reads 90% charge.',
        ],
        misconception: 'Pilots frequently pack spare drone batteries in checked luggage or confuse the 100 Wh (unrestricted carry-on) and 160 Wh (max airline-approved carry-on, 2 spares) thresholds.',
        dataRows: [
          ['LiPo Voltages', 'Nominal = 3.7 V/cell · Full = 4.2 V/cell · Storage = 3.80–3.85 V/cell (40–60%)', 'Storing LiPo packs at 100% (4.2 V/cell) for weeks or discharging below 3.0 V/cell'],
          ['Wh & Endurance', 'Wh = (Cells × 3.7 V) × Ah · Flight Min = (Usable Ah / Avg A) × 60 (keep 20% reserve)', 'Using 100% rated mAh for flight planning with zero RTH reserve'],
          ['Airline Transport', 'Spare LiPo = CARRY-ON ONLY (terminals taped) · <=100 Wh OK · 101–160 Wh (approval, max 2) · >160 NO', 'Putting spare LiPo packs in checked baggage or bringing 180 Wh packs on airliners'],
        ],
        retrieval: [
          'Calculate the Watt-Hour rating of a 6S (22.2 V) 6,000 mAh LiPo battery and determine whether it can fly on a commercial passenger airliner.',
          'Why do cold winter temperatures cause unexpected low-battery warnings on a fully charged LiPo pack, and how should the RPIC mitigate this?',
        ],
        transfer: 'Master the LiPo numbers: 3.7V nom / 4.2V full / 3.85V storage; Wh = V × Ah; Carry-on ONLY (<=100 OK, 101–160 approval max 2, >160 banned); never fly a puffed or cold-soaked pack.',
        check: {
          prompt: 'How must spare 95-watt-hour LiPo sUAS batteries be transported aboard a commercial passenger aircraft under FAA hazardous materials rules?',
          choices: [
            'Carry-on baggage, protected terminals',
            'Checked hard-case luggage in cargo',
            'Discharged completely inside checked suitcases',
            'Shipped exclusively with airline waiver',
          ],
          answerIndex: 0,
          rationale: 'Under FAA/PHMSA rules, spare lithium-ion/LiPo batteries (<=100 Wh) are prohibited in checked baggage and must travel in carry-on cabin baggage with terminals protected against short circuits.',
        },
      },
      {
        heading: 'Aeronautical Decision-Making (ADM): PAVE, DECIDE, 3P & Five Hazardous Attitudes + Antidotes',
        keyTerms: ['PAVE risk checklist', 'DECIDE 6-step loop', '3P Perceive Process Perform', 'Five Hazardous Attitudes', 'exact FAA antidotes'],
        content: 'Aeronautical Decision-Making (ADM) is a systematic approach to mental risk management designed to consistently determine the best course of action in dynamic aviation environments. Three structured models appear repeatedly on the Part 107 exam: (1) PAVE—identifies preflight risk across four categories: Pilot (experience, IMSAFE fitness), Aircraft (airworthiness, battery, payload), enVironment (weather, airspace, obstacles, lighting), and External Pressures (client deadlines, "get-there-itis," peer pressure); (2) 3P Model—a continuous in-flight risk cycle: Perceive hazards (using PAVE), Process their severity/likelihood (using CARE: Consequences, Alternatives, Reality, External factors), and Perform risk mitigation (using TEAM: Transfer, Eliminate, Accept, Mitigate); and (3) DECIDE—a six-step decision loop for unexpected changes: Detect, Estimate, Choose, Identify, Do, and Evaluate. Equally vital is recognizing and neutralizing the FIVE HAZARDOUS ATTITUDES with their exact FAA antidotes: (1) ANTI-AUTHORITY ("Don\'t tell me!") -> Antidote: "Follow the rules. They are usually right."; (2) IMPULSIVITY ("Do it quickly!") -> Antidote: "Not so fast. Think first."; (3) INVULNERABILITY ("It won\'t happen to me.") -> Antidote: "It could happen to me."; (4) MACHO ("I can do it!") -> Antidote: "Taking chances is foolish."; and (5) RESIGNATION ("What\'s the use?") -> Antidote: "I\'m not helpless. I can make a difference." Using a formal Flight Risk Assessment Tool (FRAT) matrix forces objective go/no-go decisions when commercial pressure mounts.',
        examples: [
          'A real estate client pushes an RPIC to launch right before a squall line arrives; identifying External Pressures in PAVE prompts an objective no-go reschedule.',
          'A pilot thinking "I\'ve flown near power lines fifty times and never crashed, so I don\'t need a Visual Observer" exhibits Invulnerability—countered by "It could happen to me."',
          'A pilot who spots an unexpected low-flying helicopter applies DECIDE (Detect traffic -> Estimate conflict -> Choose immediate descent -> Identify clear landing pad -> Do descent -> Evaluate clearance).',
        ],
        nonExamples: [
          'Matching Macho ("I can do it!") with "Not so fast. Think first." (that antidote belongs to Impulsivity; Macho\'s exact antidote is "Taking chances is foolish.").',
          'Treating External Pressures ("E" in PAVE) as Equipment—in PAVE, Aircraft covers equipment while "E" explicitly flags External Pressures like client schedules and financial urgency.',
        ],
        misconception: 'Candidates frequently confuse Invulnerability ("It won\'t happen to me") with Macho ("I can do it / prove I\'m better") or swap Impulsivity and Anti-Authority antidotes—memorize all five pairs verbatim!',
        dataRows: [
          ['ADM Frameworks', 'PAVE (Pilot/Aircraft/enVironment/External) · 3P (Perceive/Process/Perform) · DECIDE (6 steps)', 'Reading "E" in PAVE as Equipment instead of External Pressures'],
          ['Attitudes 1–3', 'Anti-Authority -> Follow rules · Impulsivity -> Think first · Invulnerability -> Could happen to me', 'Swapping Impulsivity ("Think first") with Anti-Authority ("Follow rules")'],
          ['Attitudes 4–5', 'Macho ("I can do it") -> Taking chances is foolish · Resignation ("What\'s use") -> I\'m not helpless', 'Confusing Macho (showing off/risk taking) with Invulnerability (denying odds)'],
        ],
        retrieval: [
          'State all five FAA Hazardous Attitudes together with their exact official antidotes.',
          'Explain what each letter in PAVE and 3P represents during preflight and in-flight hazard management.',
        ],
        transfer: 'Drill the 5-attitude table until automatic: Rules -> Anti-Authority; Fast -> Impulsivity; Won\'t happen -> Invulnerability; Prove/Show off -> Macho; Helpless/Give up -> Resignation.',
        check: {
          prompt: 'Which FAA hazardous attitude antidote properly counters a Remote Pilot who takes unnecessary flight risks to impress bystanders ("Macho")?',
          choices: [
            'Taking chances is foolish.',
            'Not so fast. Think first carefully.',
            'Follow the rules. They are right.',
            'It could happen to me today.',
          ],
          answerIndex: 0,
          rationale: 'The Macho attitude ("I can do it!") drives reckless risk-taking to prove superiority and is specifically countered by the official FAA antidote: "Taking chances is foolish."',
        },
      },
      {
        heading: 'Crew Resource Management (CRM), Visual Observer Coordination, IMSAFE, Hypoxia & Alcohol (0.04% / 8 hr)',
        keyTerms: ['RPIC vs VO vs Manipulator', 'IMSAFE personal fitness', '8 hours and 0.04% BAC', 'hypoxia and hyperventilation', 'effective CRM communication'],
        content: 'Effective Crew Resource Management (CRM) harnesses all available human, hardware, and information resources to maximize safety. Part 107 defines three crew roles: (1) Remote Pilot in Command (RPIC)—must hold a current Remote Pilot Certificate, retains final authority and legal responsibility for the flight, and can immediately take over controls; (2) Person Manipulating the Controls—may be uncertificated ONLY when under the DIRECT SUPERVISION of an RPIC who has the capability to immediately take direct control (e.g., buddy-box or standing right beside them); and (3) Visual Observer (VO)—an optional but valuable crew member who assists with unaided VLOS scanning and traffic/obstacle avoidance via effective, continuous communication (radios, headsets, or standing nearby), while the RPIC still maintains ultimate responsibility. Note that a VO CANNOT serve as a relay chain ("daisy-chaining") to extend flight beyond the RPIC\'s own ability to see the aircraft—the RPIC/manipulator and VO must be able to see the sUAS throughout flight! Personal pilot fitness is evaluated with IMSAFE: Illness, Medication (check sedating antihistamines/OTC drugs!), Stress (acute vs. chronic), Alcohol, Fatigue, and Emotion/Eating. Under 14 CFR § 91.17 (incorporated by § 107.27), NO person may act as a crewmember within 8 HOURS of consuming alcohol, while under the influence, or with a blood alcohol concentration (BAC) of 0.04% or greater (and any drug/alcohol motor-vehicle conviction triggers FAA certificate action if 2+ occur within 3 years). Physiological hazards also include Hypoxia (oxygen deficiency at high-altitude operations—causes euphoria, cyanosis, impaired judgment), Hyperventilation (rapid shallow breathing blowing off CO2 during stress—counter by slowing breathing rate or talking aloud), and dehydration/heat stress during outdoor field work.',
        examples: [
          'A trainee without a Part 107 certificate flies an inspection drone while a certificated RPIC stands immediately beside them ready to take the transmitter at any instant.',
          'Before a 7:00 AM mapping job, an RPIC who finished two beers at 11:30 PM the prior night (7.5 hours earlier) must delay launch past 7:30 AM—even if BAC is 0.00%—to satisfy the 8-hour rule.',
          'An anxious pilot breathing rapidly during a flyaway notices tingling fingers and dizziness (hyperventilation) and consciously slows breathing and speaks calmly aloud.',
        ],
        nonExamples: [
          'Stationing three Visual Observers a mile apart along a power line to "daisy-chain" VLOS past the RPIC\'s visual range (explicitly prohibited under § 107.31 without a BVLOS waiver).',
          'Flying six hours after drinking alcohol because a personal breathalyzer reads 0.02% BAC (BOTH the 8-hour AND <0.04% BAC limits must be satisfied!).',
        ],
        misconception: 'Candidates frequently assume a Visual Observer can extend VLOS range indefinitely via radio relay or think 0.03% BAC is legal 5 hours after drinking; both violate Part 107!',
        dataRows: [
          ['Crew Roles & VO', 'RPIC = Final authority · Uncertificated pilot OK under direct takeover supervision · NO VO daisy-chain', 'Using multiple VOs along a corridor to fly beyond RPIC visual range'],
          ['IMSAFE & Alcohol', 'IMSAFE (Illness/Med/Stress/Alcohol/Fatigue/Emotion) · >=8 hrs AND <0.04% BAC', 'Flying at 0.02% BAC only 6 hours after drinking (fails 8-hour rule!)'],
          ['Physiology', 'Hypoxia = O2 deficiency (high altitude) · Hyperventilation = CO2 loss (slow breathing/talk aloud)', 'Confusing hyperventilation remedy (slow breathing) with hypoxia remedy (oxygen/descend)'],
        ],
        retrieval: [
          'Under what exact condition may an uncertificated assistant manipulate the flight controls during a commercial Part 107 mission?',
          'State both quantitative components of the FAA alcohol rule (14 CFR § 91.17 / § 107.27) and explain why passing only one is insufficient.',
        ],
        transfer: 'Verify the human system before launching the airframe: run IMSAFE, enforce 8 hr AND <0.04% BAC, brief VO roles with zero daisy-chaining, and ensure instant RPIC control takeover.',
        check: {
          prompt: 'What minimum time must elapse after consuming alcohol before a Remote Pilot may act as an sUAS crewmember under FAA regulations?',
          choices: [
            '8 hours',
            '12 hours before commercial flight',
            '4 hours with 0.00% BAC',
            '24 hours before commercial flight',
          ],
          answerIndex: 0,
          rationale: 'Under 14 CFR Sections 107.27 and 91.17, no person may act as an sUAS crewmember within 8 hours of consuming any alcoholic beverage, while under the influence, or with a BAC of 0.04% or greater.',
        },
      },
      {
        heading: 'In-Flight Emergencies: Lost Link, Flyaway, Loss of GPS, Emergency Deviation & Accident Reporting (>= $500 / 10 Days)',
        keyTerms: ['14 CFR 107.21 emergency deviation', 'lost link RTH altitude', 'ATTI mode GPS loss', '14 CFR 107.9 10-day report', '$500 property / serious injury'],
        content: 'Proactive emergency planning turns unexpected failures into controlled recoveries. Before takeoff, configure Return-to-Home (RTH) failsafe altitude ABOVE the tallest nearby trees, buildings, and power lines while remaining safely below controlled airspace caps and cloud bases, and verify accurate Home Point lock. During a LOST-LINK event (radio command dropout), maintain line of sight, check antenna orientation, elevate the controller slightly, and verify the programmed failsafe executes cleanly without conflicting with manned traffic. During a LOSS OF GPS (or compass magnetic interference near steel bridges/rebar), the aircraft typically drops into ATTI (attitude-stabilized) mode—holding level pitch/roll but drifting freely with the wind—requiring calm manual counter-wind piloting back to landing. During an uncommanded FLYAWAY, attempt mode switches (GPS -> ATTI) or RTH cancellation, immediately alert nearby traffic/ATC if entering controlled airspace, and track last heading/battery endurance. Under 14 CFR § 107.21, in an IN-FLIGHT EMERGENCY requiring immediate action, the RPIC may deviate from ANY Part 107 rule ONLY to the extent necessary to meet that emergency—and must submit a written report ONLY IF REQUESTED by the FAA. Conversely, under 14 CFR § 107.9, the RPIC MUST report an sUAS accident to the FAA within 10 CALENDAR DAYS (via FAADroneZone or FSDO) whenever operation results in: (1) SERIOUS INJURY to any person or any LOSS OF CONSCIOUSNESS, OR (2) damage to ANY PROPERTY OTHER THAN THE SMALL UNMANNED AIRCRAFT where BOTH cost of repair AND fair market value exceed $500 (if repair is <=$500 OR FMV is <=$500, no FAA Part 107.9 report is required!).',
        examples: [
          'A $4,500 commercial drone crashes into an empty field, totaling the drone itself with zero injuries and zero third-party damage: NO Part 107.9 FAA report is required (damage to the sUAS itself is excluded!).',
          'A drone clips a parked luxury car, causing $850 in body repair on a vehicle with $42,000 fair market value: MUST be reported to the FAA within 10 calendar days.',
          'A drone shatters a vintage wooden shed valued at $400 FMV even though rebuilding it costs $900: NO Part 107.9 report is required because fair market value does not exceed $500.',
        ],
        nonExamples: [
          'Submitting an automatic written report within 10 days after deviating under § 107.21 to avoid a sudden low helicopter (an emergency deviation report is required ONLY upon FAA request!).',
          'Reporting a minor scraped knee requiring only a bandage and $150 in fence damage under § 107.9 (neither serious injury/loss of consciousness nor >$500 third-party damage occurred).',
        ],
        misconception: 'The #1 Part 107 reporting trap is counting the value of the destroyed DRONE itself toward the $500 threshold—14 CFR § 107.9 explicitly EXCLUDES damage to the small unmanned aircraft and requires reporting only when third-party property repair cost AND fair market value BOTH exceed $500.',
        dataRows: [
          ['107.21 Deviation', 'Deviate from ANY Part 107 rule to extent needed for in-flight emergency · Report ONLY if FAA asks', 'Filing a mandatory 10-day report for a clean emergency deviation with no accident'],
          ['107.9 Accident Report', 'Report within 10 CALENDAR DAYS: Serious injury / loss of consciousness OR other property >$500', 'Counting damage to the drone itself or reporting when FMV is <=$500'],
          ['Link / GPS / Flyaway', 'Set RTH > obstacles · GPS loss -> ATTI mode (drifts with wind) · Flyaway -> Notify ATC if controlled', 'Setting RTH altitude below surrounding trees or panicking when ATTI drifts downwind'],
        ],
        retrieval: [
          'Determine whether a Part 107.9 FAA accident report is required when a $6,000 sUAS crashes into an old wooden shed worth $350 FMV (cost to repair: $800) with zero injuries.',
          'Compare the reporting obligation after an in-flight emergency deviation (§ 107.21) versus a reportable sUAS accident (§ 107.9).',
        ],
        transfer: 'Check the 3-part § 107.9 filter in seconds: (1) Serious injury or ANY loss of consciousness? -> Report <=10 days. (2) Third-party property (NOT the drone)? (3) BOTH repair cost >$500 AND FMV >$500? -> Report <=10 days; otherwise NOT reportable.',
        check: {
          prompt: 'Within how many calendar days must a Remote Pilot report a qualifying sUAS accident involving serious injury or over $500 third-party property damage?',
          choices: [
            '10 calendar days',
            '30 calendar days after crash',
            '15 calendar days after crash',
            '5 business days after crash',
          ],
          answerIndex: 0,
          rationale: 'Under 14 CFR Section 107.9, qualifying accidents (serious injury, any loss of consciousness, or third-party property damage exceeding $500 in both repair cost and FMV) must be reported within 10 calendar days.',
        },
      },
    ],
  },
];

function buildFaaPart107UasDiagrams() {
  return [
    {
      id: 'uas-diag-01-part107-airspace',
      title: '14 CFR Part 107 Operating Limits, OOP Categories & Airspace Authorization Matrix',
      chapterId: 'uas-ch-01',
      unitId: 'uas-d1-regulations-airspace',
      caption: 'Visual reference unifying Part 107 weight/registration/Remote ID, 400 ft AGL/87 kt/night lighting limits, OOP Categories 1–4, and Class B/C/D/E/G sectional colors.',
      altText: 'Diagram summarizing Part 107 applicability under 55 pounds, registration and Remote ID, 24-month recurrent training, 400-foot AGL and structure buffer, 87-knot speed limit, 3-mile night anti-collision lighting, Operations Over People Categories 1 to 4, and Class B solid blue, Class C solid magenta, Class D dashed blue, Class E surface dashed magenta, and Class G airspace rules.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="Part 107 Limits, Operations Over People and Airspace Classes"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">14 CFR Part 107 Core Limits, OOP Categories &amp; Airspace</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#1e3a8a">Part 107 Limits &amp; OOP Categories</text><text x="187" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#1d4ed8">&lt;55 lb · Age &gt;=16 · Recurrent 24 mo · Address 30d</text><text x="187" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">400 ft AGL (+400 ft / 400 ft Struct) · 87 kt (100 mph)</text><text x="187" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">VLOS Unaided · Night/Twilight: 3 SM Flashing Strobe</text><text x="187" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">OOP: Cat 1 &lt;=0.55 lb · Cat 2 &lt;=11 ft-lb · Cat 3 &lt;=25 ft-lb</text><text x="187" y="198" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#1e3a8a">Cat 4 = Part 21 Airworthiness · Part 89 Remote ID Mandatory</text><text x="187" y="220" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#1e3a8a">107.205 Waivers: 107.31 / 107.35 / 107.51 (NO HazMat)</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#ecfdf5" stroke="#047857" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#064e3b">Airspace, SUA &amp; Sectional Symbols</text><text x="533" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#047857">ATC Auth (LAANC): Class B, C, D &amp; Class E Surface</text><text x="533" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">B = Solid Blue · C = Solid Magenta · D = Dashed Blue</text><text x="533" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">E SFC = Dashed Magenta · E 700 = Faded Magenta (No Auth)</text><text x="533" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">SUA: Prohibited/Restricted (Reg) · MOA/Warn/Alert (Non)</text><text x="533" y="198" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#064e3b">Obstacles: Top = MSL · (Lower) = AGL · Blue = Towered</text><text x="533" y="220" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#064e3b">Stadium TFR: 3 NM / 3,000 ft AGL (1 hr Pre to 1 hr Post)</text></svg>',
    },
    {
      id: 'uas-diag-02-weather-micrometeorology',
      title: 'Aviation Weather Decoding, Density Altitude, Fog Types & Storm Hazards Matrix',
      chapterId: 'uas-ch-02',
      unitId: 'uas-d2-weather-micrometeorology',
      caption: 'Visual weather reference covering METAR/TAF ceilings, PA/DA formulas, stable vs. unstable air, four fog types, cloud-base math, and 3 SM / 500 ft / 2,000 ft clearances.',
      altText: 'Diagram detailing METAR ceilings BKN, OVC, and VV, Pressure Altitude and Density Altitude equations, Stable versus Unstable air traits, Cloud Base AGL formula dividing spread by 2.5 degrees Celsius, Radiation, Advection, Upslope, and Steam fog, Thunderstorm Cumulus, Mature, and Dissipating stages, microbursts, and Part 107 3 SM visibility and 500 below 2000 horizontal cloud clearances.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="Aviation Weather METAR, Density Altitude, Stability and Thunderstorms"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">Aviation Weather, Density Altitude, Fog &amp; Storm Hazards</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#fefce8" stroke="#a16207" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#713f12">METAR, Altimeter &amp; Atmospheric Math</text><text x="187" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">METAR Ceiling = BKN / OVC / VV (100s ft AGL) · Wind = True</text><text x="187" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">ISA: 29.92 inHg · 15°C · Lapse = 2°C / 1,000 ft</text><text x="187" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#854d0e">PA = Elev + (29.92 - Altim) x 1,000 · DA = PA + 120(OAT-ISA)</text><text x="187" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">High DA (High, Hot, Humid) = Thin Air -&gt; Less Lift &amp; Power</text><text x="187" y="198" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#713f12">Cloud Base AGL = ((T - Td) / 2.5°C) x 1,000 ft</text><text x="187" y="220" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#713f12">TAF = 5 SM Radius (24–30 hr) · Zulu = EST+5 / PST+8</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#fef2f2" stroke="#dc2626" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#991b1b">Stability, Fog, Storms &amp; Clearances</text><text x="533" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Stable: Stratus, Smooth, Steady Rain, POOR Visibility</text><text x="533" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Unstable: Cumulus, Bumpy, Showers, GOOD Visibility</text><text x="533" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Fog: Radiation (Calm) · Advection (Warm/Cold) · Upslope · Steam</text><text x="533" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#b91c1c">Storms: Cumulus (Up) · Mature (Rain/Peak) · Dissipating (Down)</text><text x="533" y="198" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#7f1d1d">Microburst: &lt;2.5 mi, 6,000 fpm · Icing: Visible Moisture &lt;=0°C</text><text x="533" y="220" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#7f1d1d">Part 107 Mins (ALL Airspace): 3 SM · 500 Below · 2,000 Horiz</text></svg>',
    },
    {
      id: 'uas-diag-03-loading-aerodynamics-airports',
      title: 'Weight & Balance, Bank-Angle Load Factor, Traffic Patterns & Runway Operations',
      chapterId: 'uas-ch-03',
      unitId: 'uas-d3-loading-performance-airports',
      caption: 'Visual aerodynamics and airport guide covering CG shifts, 1/cos(theta) load factor, accelerated stall math, traffic pattern geometry, CTAF/MULTICOM, and runway markings.',
      altText: 'Diagram detailing Center of Gravity formula Total Moment divided by Total Weight, Forward versus Aft CG stability effects, 60-degree bank 2.0 G load factor and 41 percent accelerated stall speed increase, left versus RP right traffic patterns, wind sock downwind orientation, Part 107.37 yield to all manned aircraft, CTAF and 122.9 MHz MULTICOM, white runway vs yellow chevron markings, and East is Least West is Best magnetic variation.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="Weight and Balance, Load Factor, Airport Patterns and Runway Rules"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">Loading, Load Factor, Airport Traffic &amp; Runway Operations</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#eef2ff" stroke="#4338ca" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#312e81">Weight, CG &amp; Bank-Angle Aerodynamics</text><text x="187" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Moment = Weight x Arm · CG = Sum(Moment) / Sum(Weight)</text><text x="187" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Forward CG = MORE Stable · Aft CG = LESS Stable (Danger!)</text><text x="187" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#4338ca">Load Factor n = 1 / cos(Bank) · 60° Bank = 2.0 G</text><text x="187" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Accelerated Stall: Vs_acc = Vs x sqrt(n) (+41% at 60°)</text><text x="187" y="198" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#312e81">Stall = Critical Angle of Attack (Occurs at ANY Speed!)</text><text x="187" y="220" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#312e81">Wake Vortices: Heavy, Clean, Slow -&gt; Sink &amp; Drift</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#fff7ed" stroke="#c2410c" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#7c2d12">Airports, Radio &amp; Runway Markings</text><text x="533" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Standard Pattern = Left Turns · `RP` = Right Traffic</text><text x="533" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Wind Sock Points DOWNWIND · 107.37 Yield to ALL Manned</text><text x="533" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">CTAF (`C`) · UNICOM (FBO) · MULTICOM = 122.9 MHz</text><text x="533" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#c2410c">Runway = Magnetic/10 (±18 Recip) · White vs Yellow</text><text x="533" y="198" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#7c2d12">White Arrows = Displaced (T/O OK) · Yellow Chevrons = NO</text><text x="533" y="220" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#7c2d12">Variation: East is Least (-E) · West is Best (+W)</text></svg>',
    },
    {
      id: 'uas-diag-04-maintenance-adm-emergencies',
      title: 'Maintenance, LiPo Battery Safety, ADM/CRM & Emergency Reporting Matrix',
      chapterId: 'uas-ch-04',
      unitId: 'uas-d4-maintenance-crm-adm-emergencies',
      caption: 'Visual safety and human-factors blueprint unifying § 107.15/107.49 preflight, LiPo Wh/carry-on rules, PAVE/DECIDE/Five Attitudes, IMSAFE/alcohol, and § 107.9/107.21 reporting.',
      altText: 'Diagram summarizing Part 107.15 safe condition and 107.49 preflight assessment, LiPo 3.7V nominal, 4.2V full, 3.85V storage, 100 Wh and 160 Wh carry-on limits, PAVE, 3P, DECIDE, the Five Hazardous Attitudes and antidotes, IMSAFE, 8-hour and 0.04 percent alcohol limits, ATTI mode on GPS loss, 107.21 emergency deviation, and 107.9 10-day and 500-dollar accident reporting.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="Maintenance, LiPo Safety, ADM, CRM and Emergency Reporting"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">Maintenance, LiPo Safety, ADM/CRM &amp; Emergency Rules</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#f5f3ff" stroke="#6d28d9" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#4c1d95">Preflight, Maintenance &amp; LiPo Safety</text><text x="187" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">107.15 Safe Condition · 107.49 5-Point Preflight Check</text><text x="187" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">LiPo: 3.7V Nom · 4.2V Full · 3.85V Storage · Wh = V x Ah</text><text x="187" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#5b21b6">Spare LiPo = CARRY-ON ONLY (&lt;=100 OK · 101-160 Max 2)</text><text x="187" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Antennas Broadside · Ground Cracked Props &amp; Puffed Packs</text><text x="187" y="198" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#4c1d95">Endurance = (Usable Ah / Avg A) x 60 · Pre-Warm in Cold</text><text x="187" y="220" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#4c1d95">Test Firmware Away From Job Site · Log All Hard Landings</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#fef2f2" stroke="#dc2626" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#991b1b">ADM, CRM, Physiology &amp; Emergencies</text><text x="533" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">PAVE · 3P · DECIDE · 5 Attitudes (Anti/Imp/Inv/Macho/Res)</text><text x="533" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">IMSAFE · Alcohol: &gt;=8 hrs AND &lt;0.04% BAC · NO VO Chain</text><text x="533" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">GPS Loss = ATTI Drift · Lost Link = RTH &gt; Obstacles</text><text x="533" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#b91c1c">107.9 Report &lt;=10 Days: Serious Injury OR Other &gt;$500</text><text x="533" y="198" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#7f1d1d">Exclude Drone Damage · Both Repair &amp; FMV Must Exceed $500</text><text x="533" y="220" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#7f1d1d">107.21 Emergency Deviation: Written Report ONLY If Requested</text></svg>',
    },
  ];
}

module.exports = { FAA_PART_107_UAS_CHAPTER_SPECS, buildFaaPart107UasDiagrams };
