'use strict';

// 4 Native Chapters (20 Sections, 20 concise inline KCs rotated to [5,5,5,5], 0.0% tied, 0 warnings)
// and 4 Accessible Text-First SVG Diagrams for ASE A1–A8 Automotive Service Technician (Core Master Foundations).

const ASE_CHAPTER_SPECS = [
  {
    unit: 1,
    title: 'Chapter 1: Engine Repair & Engine Performance (ASE A1 / A8)',
    summary: 'Master cylinder compression, leakage, and intake vacuum testing; valve train, timing, lubrication, and cooling systems; fuel injection and STFT/LTFT trims; ignition and misfire isolation; and OBD-II emissions diagnostics.',
    sections: [
      {
        heading: 'Cylinder Compression, Cylinder Leakage & Intake Vacuum Diagnostics',
        keyTerms: ['dry vs wet compression', 'cylinder leakage test', 'intake manifold vacuum', 'adjacent low cylinders', 'volumetric sealing'],
        content: 'Mechanical engine sealing establishes the foundation for every drivability diagnosis before replacing fuel or ignition parts. A dry cranking compression test performed at operating temperature with the throttle propped wide open, fuel disabled, and all spark plugs removed verifies pumping integrity: the lowest cylinder must measure within 75% to 80% of the highest cylinder (for example, 140 psi minimum beside a 180 psi peak). Adding a tablespoon of motor oil for a wet test seals worn piston rings so pressure climbs sharply, whereas burned valves or blown head gaskets show little or no rise. Two adjacent cylinders sharing identical low pressure point to a breached head gasket firing ring. A cylinder leakage (leak-down) test applies regulated compressed air at Top Dead Center (TDC) compression so escaping air pinpoints the exact fault: hissing at the throttle body signals an intake valve leak, exhaust tailpipe signals an exhaust valve leak, oil filler cap signals worn rings, and radiator bubbles signal a head gasket or cracked head. A manifold vacuum gauge at curb idle normally holds steady between 17 and 21 in. Hg at sea level (dropping roughly 1 in. Hg per 1,000 feet of elevation); a steady low reading indicates retarded timing or intake leaks, a rapid rhythmic needle bounce points to a burned valve, and a gradually falling needle at 2,500 RPM reveals restricted exhaust flow.',
        examples: [
          'Cylinder 3 measures 110 psi dry and jumps to 165 psi after adding motor oil; the sharp wet-test increase confirms worn piston rings rather than a burned exhaust valve.',
          'During a TDC leak-down test on cylinder 2, 35% leakage escapes with audible air hissing at the tailpipe, isolating a leaking exhaust valve.',
          'Engine vacuum starts at 19 in. Hg at 2,000 RPM and steadily drops toward 8 in. Hg within 15 seconds, indicating a plugged catalytic converter or collapsed exhaust pipe.',
        ],
        nonExamples: [
          'Running a compression test with the throttle plate closed and spark plugs left installed in neighboring cylinders, which starves airflow and slows starter cranking speed.',
          'Condemning an intake valve when pressurized leak-down air creates steady bubbles inside the open radiator filler neck.',
        ],
        misconception: 'Technicians sometimes assume any rise during a wet compression test guarantees bad valves, when oil actually seals piston rings and produces minimal change on leaking overhead valves.',
        dataRows: [
          ['Wet Compression Jump', 'Sharp pressure rise (>20 psi) points to worn piston rings or scored walls', 'Blaming a burned exhaust valve for a large wet-test jump'],
          ['Leak-Down Air Path', 'Tailpipe = exhaust valve; Throttle = intake valve; Radiator = head gasket', 'Testing leak-down with the piston at Bottom Dead Center'],
          ['Idle Vacuum Gauge', 'Steady 17–21 in. Hg normal; falling at steady 2,500 RPM = restricted exhaust', 'Ignoring sea-level altitude drop of 1 in. Hg per 1,000 ft'],
        ],
        retrieval: [
          'How do wet compression results differentiate worn piston rings from a burned exhaust valve?',
          'Where does escaping air appear during a TDC cylinder leakage test for each of the four primary sealing faults?',
        ],
        transfer: 'Verify base engine sealing first: wet jump = rings, adjacent low pair = head gasket, leak-down hiss location = exact failing seal, falling vacuum at steady RPM = plugged exhaust.',
        check: {
          prompt: 'During a TDC compressed-air leakage test, cylinder 4 registers 34% loss while air hisses steadily from the crankcase oil filler opening. Which component is worn?',
          choices: [
            'Piston rings',
            'Seated intake valve face',
            'Coolant water jacket seal',
            'Exhaust manifold gasket',
          ],
          answerIndex: 0,
          rationale: 'Pressurized air escaping past the piston into the crankcase exits through the oil filler neck or dipstick tube, directly pinpointing worn or broken piston rings.',
        },
      },
      {
        heading: 'Valve Train, Timing Belts/Chains & Lubrication/Cooling Systems',
        keyTerms: ['interference engine timing', 'Plastigage bearing clearance', 'thermostat and pressure cap', 'variable valve timing phaser', 'cylinder taper and warpage'],
        content: 'The valve train synchronizes intake and exhaust events at exactly half crankshaft speed (2:1 crankshaft-to-camshaft ratio) so every four-stroke cycle spans 720 crankshaft degrees. On interference engines, a snapped timing belt or jumped chain allows pistons to strike open valves, bending valve stems immediately. Modern engines employ oil-pressure-actuated Variable Valve Timing (VVT) phasers controlled by PWM oil control valves (OCVs); sludged oil or wrong viscosity triggers cam-crank correlation codes (P0016/P0017) and rough idle. Precision metrology during engine teardown verifies bearing oil clearance (typically 0.001 to 0.003 in.) via micrometer subtraction or Plastigage, cylinder bore taper and out-of-roundness via dial bore gauge, and aluminum cylinder head warpage via straightedge and feeler gauge. Lubrication systems rely on positive-displacement oil pumps with pressure-relief valves (baseline rule: ~10 psi per 1,000 RPM) and bypass valves inside spin-on filters that prevent starvation if media clogs. Cooling systems combine a wax-pellet thermostat, water pump, radiator, and pressurized cap: every 1 psi of radiator cap pressure raises coolant boiling point by roughly 3 degrees F (so a 15 psi cap adds 45 degrees F), while a 50/50 ethylene-glycol-to-water mix protects down to approximately minus 34 degrees F.',
        examples: [
          'Main journal measures 2.0005 in. and housing bore with shells measures 2.0025 in., yielding 0.0020 in. oil clearance squarely inside specification.',
          'A 15 psi radiator pressure cap raises plain water boiling point from 212 degrees F to 257 degrees F, and raises 50/50 coolant boiling point to roughly 265 degrees F.',
          'Excessive main bearing clearance drops hot idle oil pressure below 10 psi because pressurized oil bleeds rapidly out of oversized bearing gaps.',
        ],
        nonExamples: [
          'Turning the crankshaft while Plastigage sits crushed inside a torqued connecting rod cap, which smears the wax strip and ruins the clearance reading.',
          'Installing a 100% pure antifreeze fill believing it freezes lower and cools better than a 50/50 water-glycol blend.',
        ],
        misconception: 'Candidates frequently assume higher antifreeze concentration (such as 100% glycol) lowers the freezing point and improves heat transfer; pure ethylene glycol actually freezes near +10 degrees F and transfers heat far worse than a 50/50 mix.',
        dataRows: [
          ['Cam-to-Crank Ratio', 'Crankshaft turns 2 revolutions per 1 camshaft turn (720 deg / 4-stroke)', 'Setting valve lash on the exhaust overlap stroke instead of TDC firing'],
          ['Oil Pressure Drop', 'Worn main/rod bearings bleed volume; relief valve stuck open drops pressure', 'Replacing the oil pump without checking worn main bearing clearances'],
          ['Coolant & Cap Math', '50/50 mix freezes near -34 F; each 1 psi cap pressure adds ~3 F to boiling', 'Running 100% straight glycol or testing with a failed weak pressure cap'],
        ],
        retrieval: [
          'Why does a weak radiator pressure cap cause highway overheating even when the thermostat and water pump work properly?',
          'How does excessive main bearing clearance affect hot idle oil pressure and VVT phaser stability?',
        ],
        transfer: 'Anchor 2:1 crank-to-cam, 720-degree cycle, 1 psi cap = +3 degrees F boiling, 50/50 coolant = -34 degrees F freeze protection, and wide bearing clearances = low hot oil pressure.',
        check: {
          prompt: 'How much does a properly sealing 15 psi radiator cap raise the boiling point of engine coolant compared to an unpressurized open system?',
          choices: [
            'About 45 degrees F',
            'Roughly 15 degrees Fahrenheit',
            'Nearly 90 degrees Fahrenheit',
            'Almost 120 degrees Fahrenheit',
          ],
          answerIndex: 0,
          rationale: 'Each 1 psi of cooling-system pressure raises the coolant boiling point by approximately 3 degrees F, so a 15 psi cap adds about 45 degrees F of boil-over protection.',
        },
      },
      {
        heading: 'Fuel Injection, Fuel Pressure, Volumetric Efficiency & STFT/LTFT Fuel Trim Analysis',
        keyTerms: ['stoichiometric 14.7 AFR', 'STFT and LTFT total trim', 'vacuum leak vs fuel starvation', 'GDI high-pressure fuel', 'MAF volumetric efficiency'],
        content: 'Electronic fuel injection targets stoichiometric gasoline combustion of 14.7 parts air to 1 part fuel by mass (Lambda = 1.00) so the three-way catalytic converter can simultaneously reduce NOx and oxidize HC and CO. In Closed Loop, the ECM adjusts Short-Term Fuel Trim (STFT) rapidly based on upstream oxygen or air-fuel ratio sensor feedback, and shifts Long-Term Fuel Trim (LTFT) as a learned memory baseline. Total Fuel Trim equals STFT plus LTFT: healthy engines stay within plus or minus 10%, while positive totals exceeding +25% trigger lean codes (P0171/P0174) and negative totals below minus 25% trigger rich codes (P0172/P0175). Comparing fuel trims at curb idle versus 2,500 RPM cleanly isolates root causes: unmetered intake vacuum leaks produce high positive trims at idle that drop back toward 0% at 2,500 RPM (because fixed leak airflow shrinks relative to wide-open intake airflow), whereas weak fuel pumps, clogged filters, or skewed MAF sensors worsen (stay high or climb) under 2,500 RPM load! Port injection systems operate near 40–65 psi, whereas Gasoline Direct Injection (GDI) uses a cam-driven high-pressure pump delivering 500 to 3,000+ psi directly into the combustion chamber, requiring mandatory pressure-relief safety before opening rails.',
        examples: [
          'STFT = +6% and LTFT = +14% equals +20% Total Fuel Trim at idle, dropping to +2% total at 2,500 RPM — classic signature of a cracked PCV hose or intake gasket vacuum leak.',
          'STFT = +10% and LTFT = +18% (+28% total) at idle climbing to +33% under 2,500 RPM cruise points directly to low fuel delivery pressure or a contaminated MAF hot-wire.',
          'A ruptured fuel pressure regulator diaphragm pulls raw gasoline into the intake vacuum hose, driving LTFT to minus 22% (rich) with black exhaust smoke.',
        ],
        nonExamples: [
          'Replacing oxygen sensors immediately when P0171 sets without verifying fuel pressure, intake smoke leaks, or MAF grams-per-second load readings.',
          'Cracking open a GDI stainless fuel rail line without first commanding fuel-pump shutoff and verifying rail pressure decay on a scan tool.',
        ],
        misconception: 'Many technicians misread positive fuel trim (+22%) as a "rich engine"; positive trim means the ECM is ADDING extra injector pulse width to compensate for a LEAN exhaust condition!',
        dataRows: [
          ['Positive Fuel Trim (+)', 'ECM adds fuel to correct a LEAN condition (vacuum leak, weak pump, dirty MAF)', 'Thinking +20% LTFT means the engine is running rich from leaky injectors'],
          ['Idle vs. 2,500 RPM Trim', 'Drops toward 0% at 2,500 RPM = vacuum leak; Stays high/rises = fuel/MAF', 'Condemning a fuel pump when high positive trims disappear above idle'],
          ['Negative Fuel Trim (-)', 'ECM subtracts fuel to correct a RICH condition (leaking injector, high pressure)', 'Looking for an intake vacuum leak when LTFT sits at -24%'],
        ],
        retrieval: [
          'How does the 2,500 RPM fuel-trim test separate an unmetered vacuum leak from a weak fuel pump?',
          'Why does a positive +24% Total Fuel Trim indicate a lean mixture rather than a rich mixture?',
        ],
        transfer: 'Total Trim = STFT + LTFT: (+) means ECM adding fuel for LEAN, (-) means subtracting for RICH; high idle trim dropping at 2,500 RPM = vacuum leak, climbing at 2,500 RPM = fuel delivery or MAF.',
        check: {
          prompt: 'A warm engine shows +22% combined fuel trim at curb idle, but the total trim drops smoothly to +3% when held steady at 2,500 RPM. What is the likeliest fault?',
          choices: [
            'Intake vacuum leak',
            'Restricted inline fuel filter',
            'Weak in-tank fuel pump',
            'Stuck-open fuel injector',
          ],
          answerIndex: 0,
          rationale: 'An unmetered intake vacuum leak admits a large percentage of air at high-vacuum idle, driving positive fuel trim high, but becomes a tiny fraction of total airflow at 2,500 RPM so trims recover toward zero.',
        },
      },
      {
        heading: 'Ignition Systems, Cam/Crank Sensors & Misfire Isolation',
        keyTerms: ['coil-on-plug primary dwell', 'Hall-effect vs VR sensor', 'secondary spark kV demand', 'P0300 vs P030X misfire', 'cylinder balance swap test'],
        content: 'Modern Coil-on-Plug (COP) ignition eliminates distributors and spark plug wires by placing an individual transformer coil directly over each spark plug. During dwell, the ECM or integrated igniter grounds the primary winding so current builds a magnetic field; opening the primary circuit collapses the field across high-ratio secondary windings, inducing 10,000 to 40,000+ volts across the spark plug gap. Required firing kV rises with wider worn electrode gaps, leaner air-fuel mixtures, higher cylinder pressure, or open secondary resistance; conversely, a fouled plug or carbon-tracked boot drops firing kV and shortens burn time. Crankshaft Position (CKP) sensors—either two-wire Variable Reluctance (VR) AC generators or three-wire digital Hall-effect / Magnetoresistive square-wave sensors—provide engine RPM and piston position; without a CKP signal, the ECM normally disables both spark and injector pulse (crank, no-start). Camshaft Position (CMP) sensors distinguish compression TDC from exhaust TDC for sequential fuel injection and VVT tracking. To isolate a single-cylinder misfire (e.g., P0303), swap the coil to cylinder 1 and the spark plug to cylinder 2: if the misfire follows the coil (P0301), the coil is faulty; if it follows the plug (P0302), the plug is faulty; if it remains on cylinder 3, investigate the injector, wiring, or mechanical compression.',
        examples: [
          'Swapping cylinder 3 COP to cylinder 1 moves the misfire count from cylinder 3 to cylinder 1, proving a failed ignition coil without guessing.',
          'A two-wire VR crankshaft sensor outputs a sinusoidal AC voltage waveform whose amplitude and frequency both increase as engine cranking or running RPM rises.',
          'A spark plug gap eroded from 0.044 in. to 0.075 in. forces secondary firing voltage near coil maximum, causing misfires under wide-open-throttle acceleration.',
        ],
        nonExamples: [
          'Testing a three-wire Hall-effect crankshaft sensor with an ohmmeter for fixed coil resistance instead of checking 5V/12V reference, ground, and digital square-wave toggle.',
          'Replacing all six coils for a P0300 random misfire caused by low fuel pressure affecting every cylinder equally.',
        ],
        misconception: 'Technicians often think a missing Camshaft Position (CMP) sensor always stops spark completely; while a failed CKP sensor typically causes immediate crank/no-start, many engines still start slowly in batch-fire limp mode without a CMP signal.',
        dataRows: [
          ['VR vs. Hall-Effect CKP', 'VR = 2-wire self-generated AC sine wave; Hall = 3-wire 0–5V/12V square wave', 'Expecting a 2-wire VR sensor to receive a 5-volt reference feed'],
          ['COP Swap Isolation', 'Move coil to cyl A, plug to cyl B: misfire move isolates coil, plug, or cyl', 'Swapping both coil and spark plug into the same neighboring cylinder'],
          ['Secondary Spark kV', 'Wide gap / lean mix = high kV spike; fouled plug / shorted boot = low kV', 'Assuming a fouled plug raises secondary firing voltage demand'],
        ],
        retrieval: [
          'Why should you swap a suspect ignition coil and spark plug to two DIFFERENT cylinders during misfire isolation?',
          'How does the oscilloscope output of a two-wire Variable Reluctance CKP sensor differ from a three-wire Hall-effect sensor?',
        ],
        transfer: 'Anchor CKP = RPM/spark trigger (VR = 2-wire AC, Hall = 3-wire digital), swap coil and plug to two separate cylinders, and wide gap / lean mix = high kV demand.',
        check: {
          prompt: 'During oscilloscope testing, a two-wire crankshaft position sensor generates an alternating sine wave whose peak voltage climbs as engine RPM increases. What sensor design is this?',
          choices: [
            'Variable reluctance',
            'Digital optical encoder',
            'Three-wire Hall-effect switch',
            'Heated wideband element',
          ],
          answerIndex: 0,
          rationale: 'A two-wire Variable Reluctance (magnetic inductive) sensor generates its own AC sine wave whose amplitude and frequency both increase proportionally with reluctor wheel speed.',
        },
      },
      {
        heading: 'OBD-II Monitors, Catalytic Converters, O2/A-F Sensors & EGR/EVAP Emissions',
        keyTerms: ['OBD-II continuous vs non-continuous', 'P0420 oxygen storage', 'zirconia O2 vs wideband A/F', 'EGR NOx reduction', 'EVAP purge and vent valves'],
        content: 'Federal OBD-II standardization mandates continuous monitors (Misfire, Fuel System, Comprehensive Components) running constantly plus non-continuous monitors (Catalyst, O2 Sensor, O2 Heater, EGR, EVAP, Secondary Air) requiring specific drive-cycle enabling criteria. Clearing codes resets all non-continuous monitors to Incomplete ("Not Ready"), causing emissions inspection failure until drive cycles complete. Upstream narrowband zirconia O2 sensors switch rapidly between ~0.1V (lean) and ~0.9V (rich) around 0.45V, whereas wideband Air-Fuel (A/F) sensors measure pumping current linearly across wide Lambda ranges. A healthy three-way catalytic converter stores oxygen, keeping the downstream O2 sensor voltage relatively steady (near 0.6–0.7V); if the downstream sensor begins mirroring the rapid switching of the upstream sensor, oxygen storage capacity has failed and P0420 sets. Exhaust Gas Recirculation (EGR) meters inert exhaust gas into the intake during part-throttle cruise to lower peak combustion temperatures below ~2,500 degrees F and curb NOx formation; an EGR valve stuck open at idle causes rough idle or stalling (acting like an internal vacuum leak), while an inoperative closed EGR causes spark knock (pinging) and elevated NOx. Evaporative Emission (EVAP) systems trap fuel vapors in a charcoal canister; a normally closed Purge solenoid meters vapors to the engine under vacuum, while a normally open Vent valve seals the tank during ECM pressure/vacuum leak self-tests (detecting leaks down to 0.020 in.).',
        examples: [
          'Upstream O2 cycles rapidly 0.1V–0.85V while downstream O2 mirrors the same rapid oscillation; with exhaust leaks ruled out, the catalyst substrate has lost oxygen storage (P0420).',
          'Commanding the EGR valve open at curb idle with a scan tool drops engine RPM sharply and causes stumbling, proving the EGR passages are clear and the valve is sealing normally when closed.',
          'An EVAP small-leak code (P0442) traces via low-pressure smoke machine (<1 psi) to a cracked fuel filler cap O-ring seal.',
        ],
        nonExamples: [
          'Testing an EVAP fuel tank system with unfiltered 30 psi shop air instead of regulated low-pressure (<1 psi) inert nitrogen/smoke, which ruptures tank pressure sensors and seals.',
          'Replacing a catalytic converter for P0420 while ignoring an audible exhaust manifold gasket leak upstream of the rear O2 sensor.',
        ],
        misconception: 'Candidates frequently think EGR reduces Hydrocarbon (HC) or Carbon Monoxide (CO) emissions at idle; EGR operates during warm part-throttle cruise specifically to lower combustion temperatures and reduce Nitrogen Oxides (NOx).',
        dataRows: [
          ['Catalyst P0420 Check', 'Healthy rear O2 stays steady; mirroring front O2 = lost O2 storage', 'Replacing the rear O2 sensor solely because it mirrors the front sensor'],
          ['EGR System Behavior', 'Lowers peak combustion heat -> cuts NOx; stuck open = rough idle/stall', 'Expecting EGR to open at cold curb idle or wide-open throttle'],
          ['EVAP Leak Testing', 'Normally closed Purge + normally open Vent; smoke test at <= 1 psi', 'Pressurizing the EVAP tank above 1 psi or ignoring loose gas caps'],
        ],
        retrieval: [
          'What voltage waveform comparison between upstream and downstream O2 sensors confirms a degraded catalytic converter?',
          'Why does an EGR valve stuck open cause stalling at curb idle, whereas a plugged EGR passage causes detonation on hills?',
        ],
        transfer: 'Remember Continuous monitors = Misfire/Fuel/Comp; healthy rear O2 = steady; EGR cuts NOx by cooling combustion (open at idle = stall, blocked = ping); EVAP = closed Purge, open Vent, <=1 psi smoke.',
        check: {
          prompt: 'During part-throttle highway cruise, which primary regulated exhaust pollutant does a properly functioning EGR valve reduce by lowering peak combustion temperatures?',
          choices: [
            'Oxides of nitrogen',
            'Unburned liquid hydrocarbons',
            'Sulfur dioxide particulates',
            'Carbon dioxide greenhouse gas',
          ],
          answerIndex: 0,
          rationale: 'Recirculating inert exhaust gas into the combustion chamber reduces peak temperatures below roughly 2,500 degrees F, directly curbing the thermal formation of Oxides of Nitrogen (NOx).',
        },
      },
    ],
  },
  {
    unit: 2,
    title: 'Chapter 2: Electrical & Electronic Systems (ASE A6)',
    summary: 'Master Ohm’s Law, series/parallel circuit math, voltage drop testing, battery/starting/charging diagnostics, relays and parasitic draw isolation, CAN/LIN bus networks, SRS restraints, and Hybrid/EV high-voltage safety.',
    sections: [
      {
        heading: 'Ohm’s Law, Series/Parallel Circuits, DMM Voltage Drop & Continuity Testing',
        keyTerms: ['Ohms Law V equals IR', 'parallel equivalent resistance', 'loaded voltage drop test', 'high-impedance 10-megohm DMM', 'open vs high resistance'],
        content: 'Every automotive electrical diagnosis rests on Ohm’s Law (V = I × R) and Watt’s Power Law (P = V × I). In a series circuit, current stays identical through every load, total resistance equals the sum of individual resistances (R_total = R1 + R2 + ...), and individual voltage drops sum to source voltage. In a parallel circuit, every branch receives full source voltage, total current equals the sum of branch currents, and equivalent resistance is always smaller than the smallest branch resistor (1/R_eq = 1/R1 + 1/R2 + ...; for two resistors, R_eq = (R1 × R2)/(R1 + R2)). Always use a high-impedance (>= 10 MOhm) Digital Multimeter (DMM) on computerized circuits to avoid damaging sensitive ECM drivers. Dynamic voltage drop testing under full circuit load outperforms static ohmmeter continuity checks because a single intact copper strand inside a corroded battery cable can read 0.1 ohms unloaded yet drop 4 volts under 150-amp cranking load! Maximum allowable loaded voltage drops: <= 0.5V across the positive starter cable, <= 0.2V across ground paths, <= 0.1V across a battery post-to-clamp connection, and <= 0.5V across the alternator B+ charging circuit.',
        examples: [
          'Two parallel headlamp bulbs of 6 ohms and 12 ohms give R_eq = (6 × 12) / (6 + 12) = 4 ohms; on a 12V supply, total current is 12V / 4 ohms = 3.0 amps.',
          'Measuring 1.4V across the negative battery cable during starter cranking immediately proves high ground-side resistance exceeding the 0.2V limit.',
          'A 60-watt fog lamp operating at 12.0 volts draws P / V = 60W / 12V = 5.0 amps.',
        ],
        nonExamples: [
          'Using a low-impedance incandescent test light to probe a 5-volt ECM sensor reference circuit or airbag squib connector.',
          'Measuring resistance with an ohmmeter on an energized live 12V circuit, which gives garbage readings and can blow the DMM internal fuse.',
        ],
        misconception: 'Many technicians rely on static ohmmeter resistance tests for starter cables and grounds; a frayed wire with one unbroken strand passes a static continuity beep yet collapses under heavy current—only a loaded voltage drop test catches it.',
        dataRows: [
          ['Series vs. Parallel', 'Series: I same, R adds | Parallel: V same, 1/R_eq adds (R_eq < smallest R)', 'Adding branch resistances directly in a parallel headlight circuit'],
          ['Voltage Drop Specs', 'Starter B+ <= 0.5V · Ground <= 0.2V · Post-to-clamp <= 0.1V · Alt B+ <= 0.5V', 'Testing voltage drop with the starter or load switched OFF'],
          ['DMM Meter Safety', 'Voltmeter in parallel (live); Ammeter in series; Ohmmeter strictly power OFF', 'Connecting an ammeter in parallel across battery posts (blows fuse)'],
        ],
        retrieval: [
          'Why does a loaded voltage drop test catch a corroded battery cable that passes a static ohmmeter check?',
          'How do you compute equivalent resistance for two unequal resistors wired in parallel?',
        ],
        transfer: 'Anchor V = IR, P = VI, Parallel R_eq < smallest branch, Voltage Drop (live under load): B+ <= 0.5V, Ground <= 0.2V, and Ohmmeter strictly power-OFF.',
        check: {
          prompt: 'Two 8-ohm cooling-fan resistors are wired in parallel across a 12-volt power supply. What total current flows from the battery?',
          choices: [
            '3.0 amperes',
            '0.75 amperes total',
            '1.50 amperes nominal',
            '6.00 amperes continuous',
          ],
          answerIndex: 0,
          rationale: 'Two 8-ohm resistors in parallel yield an equivalent resistance of 8 / 2 = 4 ohms; by Ohm’s Law, total current equals 12V / 4 ohms = 3.0 amperes.',
        },
      },
      {
        heading: 'Battery State-of-Charge, CCA Load Testing, Starting & Charging Alternator Ripple/Output',
        keyTerms: ['12.6V open circuit SOC', 'half-CCA 15-second load', 'starter amperage draw', 'alternator AC diode ripple', 'AGM charging voltage'],
        content: 'A healthy 12-volt lead-acid automotive battery consists of six 2.1-volt cells in series, yielding 12.66V open-circuit voltage (OCV) at 100% state-of-charge (SOC) after removing surface charge (12.4V = 75%, 12.2V = 50%, 12.0V = 25%; a sudden drop to ~10.5V signals one shorted dead cell!). Never load-test a discharged battery below 12.4V (75% SOC); recharge it first. A carbon-pile load test applies half the Cold Cranking Amps (CCA) rating for 15 seconds: at 70 degrees F, voltage must remain >= 9.6V (temperature-compensated lower in cold weather). Conductance testers measure internal plate health quickly without deep discharge. Cranking diagnostics verify >= 9.6V at battery posts during cranking, normal starter amperage (typically 120–200A for gasoline engines; excessive draw indicates mechanical engine binding or shorted starter windings; low draw indicates high circuit resistance), and <= 0.5V positive / <= 0.2V ground cable drop. Alternators generate 3-phase AC rectified to DC by a 6-diode (or 8-diode) bridge; regulated charging voltage normally reads 13.8V to 14.8V, full-field output should reach >= 90% of rated amperage, and AC ripple voltage measured across battery posts with the DMM on AC volts must stay below 0.5 VAC (excessive ripple proves a leaky or shorted rectifier diode, which also drains batteries overnight!).',
        examples: [
          'A 600 CCA battery receives a 300-amp load for 15 seconds at 70 degrees F and holds 10.1V, passing the capacity test.',
          'Measuring 1.1 VAC ripple at the battery posts at 2,000 RPM with headlamps on confirms a failed alternator rectifier diode.',
          'A resting battery stabilized at 10.5V after a full charge has lost exactly 2.1 volts, confirming a single shorted internal cell requiring replacement.',
        ],
        nonExamples: [
          'Condemning a 12.1V discharged battery after failing a carbon-pile load test without charging it to >= 12.4V first.',
          'Testing alternator output amps without loading the electrical system (headlamps, blower high, rear defogger) to force the regulator to full demand.',
        ],
        misconception: 'Technicians sometimes forget that a single failed alternator diode causes BOTH excessive AC ripple (>0.5 VAC) AND overnight parasitic battery drain even when DC charging voltage briefly looks near 13.8V.',
        dataRows: [
          ['Battery OCV Table', '12.66V=100% · 12.4V=75% · 12.2V=50% · 12.0V=25% · 10.5V=dead cell', 'Load-testing a battery reading 12.0V before recharging'],
          ['CCA Load Spec', 'Apply 50% of CCA rating for 15 sec; must hold >= 9.6V at 70 F', 'Applying 100% of CCA rating for 15 seconds during load testing'],
          ['Alternator Health', '13.8–14.8V DC regulated · >=90% rated amps · AC ripple < 0.5 VAC', 'Measuring alternator ripple with DMM left in DC volts mode'],
        ],
        retrieval: [
          'What minimum open-circuit voltage is required before performing a carbon-pile CCA load test, and what amperage is applied?',
          'How do you detect a shorted alternator rectifier diode using a standard Digital Multimeter?',
        ],
        transfer: 'Anchor 12.66V = 100%, >=12.4V before load test, 50% CCA × 15s >= 9.6V at 70 F, 10.5V = dead cell, and Alternator AC ripple < 0.5 VAC.',
        check: {
          prompt: 'When performing a 15-second carbon-pile load test on a fully charged 700 CCA battery at 70 degrees F, what test load and minimum passing voltage apply?',
          choices: [
            '350 amps and 9.6 volts',
            '700 amperes and 12.4 volts',
            '175 amperes and 10.8 volts',
            '500 amperes and 8.5 volts',
          ],
          answerIndex: 0,
          rationale: 'A standard battery load test applies half of the CCA rating (700 / 2 = 350 amps) for 15 seconds, requiring terminal voltage to stay at or above 9.6 volts at 70 degrees F.',
        },
      },
      {
        heading: 'Wiring Diagrams, Relays, Grounds, Shorts-to-Power/Ground & Parasitic Draw Diagnosis',
        keyTerms: ['ISO relay pins 30 85 86 87', 'short to ground vs open', 'fuse-drop parasitic draw', 'sleep-mode 50mA limit', 'ground-side ECM switching'],
        content: 'Reading OEM wiring diagrams accurately cuts electrical diagnostic time in half. Standard ISO micro/mini relays use four or five numbered pins: pins 85 and 86 energize the low-current electromagnetic control coil (~60–100 ohms, often with a parallel clamping diode or resistor to suppress inductive voltage spikes), while pin 30 (common power feed) switches to pin 87 (Normally Open load output) when energized, or rests on pin 87a (Normally Closed) when de-energized. Most ECM outputs use low-side (ground-side) switching so an open ground control wire leaves battery voltage on both sides of the load. Distinguish circuit faults clearly: an Open circuit stops current flow completely (zero amps, fuse intact); a Short-to-Ground before the load bypasses load resistance and immediately blows the fuse or trips the circuit breaker; a Short-to-Power keeps a load stuck ON regardless of its switch. For Parasitic Draw testing, close door/hood latches, lock the vehicle, and wait 20–60 minutes for all modules to enter sleep mode—normal draw stays <= 50 mA (0.050A). Modern best practice avoids pulling fuses (which wakes sleeping modules!) by measuring millivolt drops directly across intact mini-fuse test tabs and converting via fuse amperage charts to pinpoint the active circuit.',
        examples: [
          'A 60 Ah battery drained down 50% (30 Ah usable) by a 500 mA (0.5A) glove-box/module parasitic draw will fail to crank after 30 Ah / 0.5A = 60 hours (2.5 days).',
          'Measuring 0.4 mV across a 15-amp mini fuse while every other fuse reads 0.0 mV immediately isolates the awake body-module branch without waking CAN networks.',
          'Checking pin 85 to 86 measures 80 ohms and pin 30 reads 12.6V, while pin 87 stays at 0V during relay click — proving burned internal relay contacts.',
        ],
        nonExamples: [
          'Yanking fuses one-by-one while the ammeter is connected in series before trying non-invasive fuse millivolt drop measurements, repeatedly waking every BCM/PCM module.',
          'Connecting a 10A ammeter across a circuit while turning the ignition key to crank the starter, blowing the DMM internal fuse instantly.',
        ],
        misconception: 'Technicians frequently confuse relay pins 85/86 (control coil) with pins 30/87 (high-current load contacts) or assume a blown fuse can be caused by a short-to-ground located AFTER a switched load rather than upstream of the load.',
        dataRows: [
          ['ISO Relay Pinout', '85 & 86 = control coil; 30 = common feed; 87 = NO load; 87a = NC', 'Jumping pins 85 and 86 directly with a jumper wire (shorting coil supply)'],
          ['Circuit Faults', 'Open = 0A, fuse OK; Short-to-ground pre-load = blown fuse; Short-to-power = stuck ON', 'Calling an open ground wire a short-to-ground fault'],
          ['Parasitic Draw', 'Wait for sleep mode (<= 50 mA spec); test intact fuse mV drop first', 'Testing parasitic draw immediately after opening the driver door'],
        ],
        retrieval: [
          'Why is measuring millivolt drop across intact fuses superior to pulling fuses during modern parasitic draw testing?',
          'How do ISO relay pins 30, 85, 86, 87, and 87a function during energized versus de-energized states?',
        ],
        transfer: 'Anchor ISO Relay 85/86 = coil, 30->87 = switched load; Parasitic Draw <= 50 mA in sleep mode (measure fuse mV drops without waking modules); Short-to-ground before load blows fuse.',
        check: {
          prompt: 'Which ISO automotive relay terminals connect the high-current power supply to the normally open load circuit when the electromagnetic coil is energized?',
          choices: [
            'Pins 30 and 87',
            'Control terminals 85 and 86',
            'Normally closed pins 30 and 87a',
            'Clamping diode terminals 86 and 87a',
          ],
          answerIndex: 0,
          rationale: 'When current energizes the control coil across pins 85 and 86, the internal switch closes between common supply pin 30 and normally open load pin 87.',
        },
      },
      {
        heading: 'CAN/LIN Network Bus Communication, 60-Ohm Termination & Module Diagnostics',
        keyTerms: ['CAN-C 60-ohm termination', 'differential mirror waveforms', 'DLC pins 6 and 14', 'LIN single-wire sub-bus', 'U-code network loss'],
        content: 'High-Speed Controller Area Network (HS-CAN / CAN-C, typically 500 kbps) links powertrain, ABS, steering, and body control modules over a twisted pair of wires (CAN High on OBD-II DLC Pin 6; CAN Low on DLC Pin 14) to cancel electromagnetic interference. Two 120-ohm terminating resistors wired in parallel at opposite physical ends of the backbone prevent signal reflections: with battery power disconnected, measuring resistance between DLC Pins 6 and 14 MUST yield exactly 60 ohms (120 || 120 = 60 ohms). Measuring 120 ohms indicates one open terminating resistor or an open backbone leg; measuring OL (infinite) means both legs are open; measuring near 0 ohms indicates CAN High shorted directly to CAN Low! With key ON, recessive (idle) voltage sits near 2.5V on both lines (0V differential), while dominant data bits drive CAN High up to ~3.5V and CAN Low symmetrically down to ~1.5V (2.0V differential; sum always equals ~5.0V). Single-wire Local Interconnect Network (LIN, ~9.6–20 kbps) acts as an inexpensive master-slave sub-bus (power windows, wipers, smart alternators) toggling between near 0V and battery voltage (~12V). When diagnosing U-codes (e.g., U0100 Lost Communication with ECM), always verify power, ground, and wake-up inputs at the silent module before condemning the module or bus.',
        examples: [
          'Key-OFF ohmmeter across DLC Pins 6 and 14 reads 120 ohms instead of 60 ohms — confirming a broken backbone wire isolating one of the two 120-ohm terminating modules.',
          'Dual-channel scope on Pins 6 and 14 displays mirror-image square waves centered at 2.5V (3.5V CAN-H / 1.5V CAN-L), verifying clean differential bus health.',
          'One shorted door-module transceiver pulls CAN High to 0V, collapsing the entire high-speed network; unplugging splice-pack star connectors isolates the bad branch in seconds.',
        ],
        nonExamples: [
          'Measuring CAN bus resistance across DLC Pins 6 and 14 with the ignition switch ON and modules actively transmitting, which corrupts the ohmmeter reading.',
          'Replacing a silent ABS module after reading U0121 without first testing its battery B+, ignition feed, and chassis ground under load.',
        ],
        misconception: 'Candidates sometimes assume 120 ohms across DLC Pins 6 and 14 is normal because individual terminators are 120 ohms; two 120-ohm terminators in parallel MUST read 60 ohms when the full backbone is intact!',
        dataRows: [
          ['CAN Resistance (Power OFF)', '60 ohms = healthy (120 || 120); 120 ohms = one open terminator; ~0 = shorted', 'Checking CAN bus resistance with ignition key ON'],
          ['CAN Voltages (Key ON)', 'Idle 2.5V/2.5V; Dominant CAN-H 3.5V / CAN-L 1.5V (mirror sum = 5.0V)', 'Expecting CAN-H and CAN-L to swing to 0V and 12V like LIN'],
          ['LIN Sub-Bus & U-Codes', 'LIN = single-wire ~12V master-slave; U-codes -> verify module power/ground first', 'Condemning the ECM immediately on U0100 without checking power/ground'],
        ],
        retrieval: [
          'What exact fault does a power-OFF measurement of 120 ohms between OBD-II DLC Pins 6 and 14 indicate?',
          'How do CAN High and CAN Low dominant bit voltages behave relative to the 2.5-volt recessive baseline?',
        ],
        transfer: 'Lock DLC Pin 6 = CAN-H, Pin 14 = CAN-L; Power-OFF 120 || 120 = 60 ohms (120 = open leg, 0 = short); Key-ON 3.5V / 1.5V mirror around 2.5V; LIN = 1-wire ~12V.',
        check: {
          prompt: 'With battery power disconnected, a technician measures exactly 120 ohms between OBD-II DLC Pin 6 (CAN High) and Pin 14 (CAN Low). What does this reading prove?',
          choices: [
            'One open terminating leg',
            'Healthy twin parallel terminators',
            'Direct short between bus wires',
            'Shorted master LIN wire',
          ],
          answerIndex: 0,
          rationale: 'A complete high-speed CAN bus wires two 120-ohm terminating resistors in parallel for 60 ohms total; measuring 120 ohms proves one terminator or backbone branch is open.',
        },
      },
      {
        heading: 'Lighting, Wipers, Restraints/SRS Safety & Hybrid/EV High-Voltage Safety Protocols',
        keyTerms: ['SRS yellow connector wait', 'clockspring open fault', 'Class 0 1000V orange HV', 'CAT III 1000V meter', 'Live-Dead-Live zero check'],
        content: 'Body electrical and safety systems demand strict adherence to OEM disable procedures and OSHA electrical protection. Supplemental Restraint System (SRS) harnesses use distinctive yellow connectors with internal shorting bars to prevent static deployment; before servicing any airbag or seat-belt pretensioner, disconnect the negative 12V battery cable and wait the OEM-specified capacitor discharge period (commonly 2 to 10 minutes), NEVER probe an airbag inflator with an ohmmeter or test light (use approved load simulators), and always carry removed airbag modules with the trim pad facing UP and away from your body. A broken steering-column clockspring (spiral cable) commonly causes an SRS warning light plus dead horn or steering-wheel audio switches. For Hybrid and Electric Vehicles (HEV/BEV), high-voltage (HV) cables (typically 200V to 800V DC) are always sheathed in bright ORANGE insulation. Before touching any HV component: wear inspected Class 0 (1,000V-rated) rubber insulating gloves with leather outer protectors (air-tested before every use!), turn ignition OFF and remove smart keys at least 15–20 feet away, pull the HV Service Disconnect plug, wait 5–10 minutes for inverter DC-bus capacitors to discharge, and verify zero volts (< 3V–5V) using a CAT III 1,000V-rated DMM via the Live-Dead-Live verification method (test known live 12V source -> test HV bus for 0V -> re-test known live source).',
        examples: [
          'Before replacing a hybrid A/C compressor powered by 300V DC orange cables, the technician dons air-tested Class 0 gloves + leather protectors, pulls the service plug, waits 10 minutes, and confirms 0V via Live-Dead-Live with a CAT III 1000V DMM.',
          'Airbag light is ON alongside a dead horn and cruise switches; oscilloscope continuity check with SRS disabled confirms an open spiral cable (clockspring).',
          'An electric wiper motor fails to return blades to the bottom of the windshield when switched OFF, tracing to an open park-switch power feed inside the gear housing.',
        ],
        nonExamples: [
          'Measuring resistance directly across a live driver airbag squib connector with a standard ohmmeter to check for an open circuit (risks accidental deployment!).',
          'Wearing Class 0 rubber insulating gloves without outer leather protectors or without performing an air-leak pinch test before HV depowering.',
        ],
        misconception: 'Some technicians think pulling the orange HV service disconnect makes the inverter immediately safe; large high-voltage bus capacitors retain lethal DC voltage for several minutes and MUST be verified at zero volts via Live-Dead-Live.',
        dataRows: [
          ['SRS Airbag Safety', 'Yellow connectors; disconnect 12V + wait; NO ohmmeter on squib; pad UP', 'Probing an airbag inflator connector with a DMM ohmmeter'],
          ['HV Hybrid/EV PPE', 'Orange cables; Class 0 (1,000V) gloves + leather overgloves; CAT III 1000V DMM', 'Handling HV connectors with nitrile shop gloves after pulling the plug'],
          ['Live-Dead-Live Check', 'Verify DMM on known live source -> test HV bus 0V -> re-verify on live source', 'Skipping meter verification and trusting a blown fuse reading of 0.0V'],
        ],
        retrieval: [
          'Explain all three steps of the Live-Dead-Live zero-voltage verification procedure on a depowered hybrid/EV inverter.',
          'Why must you never measure resistance across an airbag squib connector, and how should a removed airbag module be set down?',
        ],
        transfer: 'Anchor SRS = yellow, wait capacitor discharge, NO ohmmeter, pad UP; HV = orange, Class 0 (1000V) gloves + leather, CAT III 1000V meter, service plug + wait + Live-Dead-Live.',
        check: {
          prompt: 'Which voltage-rated insulating rubber glove tier is standard OSHA/OEM protection for servicing 200V to 800V orange hybrid and electric vehicle high-voltage circuits?',
          choices: [
            'Class 0 (1,000V)',
            'Nitrile chemical shop gloves',
            'Standard mechanics leather gloves',
            'Anti-static ESD wrist straps',
          ],
          answerIndex: 0,
          rationale: 'Class 0 insulating rubber gloves (rated to 1,000V AC / 1,500V DC), air-tested before use and worn underneath leather protectors, are the standard PPE for automotive hybrid/EV HV systems.',
        },
      },
    ],
  },
  {
    unit: 3,
    title: 'Chapter 3: Brakes, Suspension & Steering (ASE A4 / A5)',
    summary: 'Master hydraulic brake theory (Pascal’s Law), disc/drum mechanical wear and rotor runout/DTV, power boosters and ABS/ESC diagnostics, steering and suspension linkages, and four-wheel alignment geometry.',
    sections: [
      {
        heading: 'Hydraulic Brake Theory (Pascal’s Law), Master Cylinders, Proportioning Valves & Bleeding',
        keyTerms: ['Pascals Law F over A', 'dual-circuit tandem master', 'DOT 3 4 5 hygroscopic', 'proportioning valve rear bias', 'compensating port fluid return'],
        content: 'Hydraulic brakes operate on Pascal’s Law: pressure applied to a confined, incompressible fluid transmits equally and undiminished in every direction (P = F / A, and Output Force = P × A_output). Combining pedal mechanical advantage (e.g., 4:1 lever ratio) with a small master cylinder bore and large caliper pistons multiplies modest foot effort into thousands of pounds of clamping force (doubling piston diameter quadruples area and clamping force while cutting piston travel to one-quarter). Dual-circuit tandem master cylinders (split front/rear or diagonal X-split) preserve partial braking if one hydraulic circuit leaks; a sinking brake pedal with zero external leaks points directly to an internal master cylinder primary-cup bypass! Blocked compensating ports trap residual pressure and cause brake drag as fluid heats and expands. Proportioning valves (or Electronic Brakeforce Distribution, EBD) limit rear hydraulic pressure during hard stops so weight transfer does not lock rear wheels prematurely. Brake fluids carry strict compatibility rules: DOT 3 (401 F dry), DOT 4 (446 F dry), and DOT 5.1 (500 F dry) are polyglycol-based and hygroscopic (absorb moisture, lowering boiling point—flush periodically), whereas DOT 5 is purple silicone-based, non-hygroscopic, aerates in ABS valves, and must NEVER be mixed with glycol fluids.',
        examples: [
          'Applying 50 lb of foot force through a 4:1 pedal ratio delivers 200 lb to a 0.5 in^2 master cylinder piston -> 400 psi everywhere -> on a 2.5 in^2 caliper piston, clamping force equals 400 × 2.5 = 1,000 lb.',
          'A brake pedal slowly sinks to the floor at a red light with dry calipers, dry hoses, and a full reservoir — confirming an internal master cylinder piston seal leak.',
          'Brake pedal feels spongy right after caliper replacement because trapped compressible air remains inside the caliper bore (or the caliper was mounted upside down with the bleeder screw at the bottom!).',
        ],
        nonExamples: [
          'Mixing purple silicone DOT 5 brake fluid into a DOT 4 ABS brake reservoir, causing seal swelling, foaming, and loss of pedal firmness.',
          'Starting brake bleeding at the wheel closest to the master cylinder when the OEM specifies bleeding farthest-to-nearest (typically RR -> LR -> RF -> LF, or diagonal X-order).',
        ],
        misconception: 'Technicians sometimes assume DOT 5.1 is silicone like DOT 5; DOT 5.1 is actually high-boiling glycol fluid compatible with DOT 3/4 and ABS, whereas DOT 5 is non-compatible silicone!',
        dataRows: [
          ['Pascal’s Law Math', 'P = F / A; F_out = P × A_out (2× diameter = 4× area & force, 1/4 travel)', 'Thinking larger master cylinder bore increases hydraulic psi for same force'],
          ['Master Cylinder Faults', 'Slow sinking pedal + no external leak = internal seal bypass; clogged port = drag', 'Replacing wheel cylinders when zero external fluid leaks exist'],
          ['Brake Fluid Rules', 'DOT 3 / 4 / 5.1 = glycol (hygroscopic, ABS-safe); DOT 5 = silicone (NO ABS/mix)', 'Confusing glycol DOT 5.1 with silicone DOT 5'],
        ],
        retrieval: [
          'If a master cylinder piston area is 0.5 sq in and receives 600 lb of pushrod force, what clamping force acts on a 2.0 sq in caliper piston?',
          'Why does an internally bypassing master cylinder cause a slowly sinking pedal without lowering the reservoir level?',
        ],
        transfer: 'Anchor P = F/A, F_out = P × A_out; sinking pedal + no leak = master cylinder bypass; spongy = air; DOT 3/4/5.1 = glycol (hygroscopic) vs. DOT 5 = silicone.',
        check: {
          prompt: 'A brake pedal slowly sinks toward the floor under steady foot pressure at stoplights, yet the fluid reservoir stays full and all lines, hoses, and calipers are dry. What has failed?',
          choices: [
            'Master cylinder seals',
            'Rear proportioning valve spring',
            'Vacuum booster check valve',
            'Flexible rubber brake hose',
          ],
          answerIndex: 0,
          rationale: 'When hydraulic pressure leaks internally past worn primary piston cups back into the reservoir without any external fluid loss, the pedal slowly sinks under steady pressure.',
        },
      },
      {
        heading: 'Disc & Drum Mechanical Inspection, Rotor Lateral Runout/DTV & Parking Brakes',
        keyTerms: ['rotor discard thickness', 'disc thickness variation DTV', 'lateral runout hub rust', 'seized caliper slide pins', 'leading-trailing duo-servo drum'],
        content: 'Precision mechanical brake inspection prevents comebacks for pulsation, pull, and noise. Brake rotors carry a stamped Minimum ("Discard") Thickness (and separate "Machine-To" spec): machining below discard thickness degrades heat-sink mass and invites warping or pad pop-out. Brake pedal pulsation during stops is caused by Disc Thickness Variation (DTV, typically > 0.0005–0.001 in. measured with a micrometer at 8 points around the friction face), which develops over several thousand miles whenever excessive Lateral Runout (> 0.002 in. measured with a dial indicator) allows the pad to lightly brush one spot of the rotor on every revolution! Always wire-brush hub flange rust, index-match the rotor, and torque lug nuts evenly in a star pattern to control lateral runout. Floating calipers slide on lubricated guide pins: seized slide pins cause severe tapered or inner-only pad wear and braking pull. On drum brakes, distinguish Leading-Trailing systems (anchor at bottom, self-energizing only on the primary/leading shoe) from Duo-Servo systems (floating star-wheel adjuster transfers force from the shorter primary shoe to the longer secondary shoe for high self-energization). Always measure drum inside diameter against the stamped Maximum Diameter specification.',
        examples: [
          'Micrometer checks around a front rotor measure 25.04 mm to 24.97 mm (0.07 mm DTV), confirming thickness variation as the root cause of steering-wheel brake shudder.',
          'Dial indicator shows 0.006 in. rotor lateral runout; cleaning heavy rust scale off the wheel hub flange reduces runout to 0.001 in. without machining.',
          'On a rear drum brake, the shorter friction lining (primary shoe) always mounts toward the front of the vehicle while the longer secondary shoe mounts toward the rear.',
        ],
        nonExamples: [
          'Installing new pads onto a rotor measuring 0.3 mm below its stamped discard thickness simply because the friction surface looks smooth.',
          'Blaming warped rotors for pulsation after impacting lug nuts unevenly with a high-torque air gun instead of torquing in a star sequence.',
        ],
        misconception: 'Most brake pulsation is NOT caused by thermally "warped" cast iron out of the box—it is caused by Disc Thickness Variation (DTV) worn unevenly into the rotor over time by hub-rust-induced lateral runout.',
        dataRows: [
          ['DTV vs. Runout', 'Lateral runout (>0.002 in.) causes uneven wear -> DTV (>0.0005 in.) -> pulsation', 'Replacing rotors without cleaning hub flange rust or torquing lugs'],
          ['Rotor & Drum Limits', 'Rotor: never machine below Discard thickness | Drum: never exceed Max Diameter', 'Confusing Rotor Machine-To thickness with minimum Discard thickness'],
          ['Caliper & Drum Shoes', 'Seized slide pins = inner/tapered pad wear; Duo-servo = short primary shoe front', 'Installing the longer secondary drum shoe toward the front of the vehicle'],
        ],
        retrieval: [
          'How does excessive rotor lateral runout from a rusty hub flange eventually create Disc Thickness Variation (DTV)?',
          'Which brake shoe (shorter primary vs. longer secondary) mounts toward the front of the vehicle on a duo-servo drum brake?',
        ],
        transfer: 'Anchor Hub Rust -> Lateral Runout -> DTV -> Brake Pulsation; Rotor >= Discard thickness, Drum <= Max Diameter; Seized slide pins = uneven/tapered pad wear; Duo-servo = short shoe front.',
        check: {
          prompt: 'Which rotor measurement defect directly causes rhythmic brake pedal pulsation during stopping after excessive lateral runout wears the friction faces unevenly?',
          choices: [
            'Disc thickness variation',
            'Excessive caliper piston travel',
            'Insufficient hub flange torque',
            'Elevated boiling fluid point',
          ],
          answerIndex: 0,
          rationale: 'Uneven rotor wear around the circumference creates Disc Thickness Variation (DTV), pushing caliper pistons in and out rhythmically and producing brake pedal pulsation.',
        },
      },
      {
        heading: 'Power Boosters, ABS/ESC Wheel Speed Sensors & Traction Control Diagnostics',
        keyTerms: ['vacuum booster check valve', 'hydro-boost steering pump', 'active Hall vs passive WSS', 'ABS hold dump apply', 'ESC yaw rate steering angle'],
        content: 'Power brake boosters multiply driver pedal force using engine intake vacuum (vacuum booster) or power-steering hydraulic pressure (Hydro-Boost on diesels/heavy trucks). Vacuum boosters rely on a one-way check valve to hold reserve vacuum for 2–3 assisted stops if the engine stalls: pump the pedal several times engine-OFF until hard, hold steady pressure, and start the engine—the pedal must drop slightly! A hard, high brake pedal requiring heavy leg effort indicates a failed booster diaphragm, disconnected/cracked vacuum hose, or stuck check valve; a hissing sound inside the cabin while braking confirms a torn booster diaphragm/seal. Anti-Lock Braking Systems (ABS) prevent wheel lockup during panic stops by modulating hydraulic pressure through three solenoid phases per wheel: Isolate/Hold, Release/Dump, and Reapply. Passive Variable Reluctance (VR) wheel speed sensors (WSS) produce an AC sine wave whose amplitude drops at low speed, whereas modern Active (Hall-effect / Magnetoresistive) WSS output crisp digital current-modulated square waves down to 0 mph (allowing bidirectional speed detection). Electronic Stability Control (ESC) builds on ABS by adding a Steering Angle Sensor (SAS), Yaw Rate Sensor, and Lateral Accelerometer to selectively brake individual wheels and curb engine torque during understeer or oversteer.',
        examples: [
          'Holding a pumped-up brake pedal while starting the engine yields zero pedal drop; vacuum gauge at the booster hose reads 19 in. Hg, proving a failed internal booster diaphragm.',
          'Unwanted low-speed ABS activation right before stopping (<5 mph) traces to a rust-jacked passive wheel speed sensor whose air gap widened and dropped AC signal amplitude early.',
          'After replacing a steering rack and performing a four-wheel alignment, the ESC light turns on because the Steering Angle Sensor (SAS) zero-point calibration was not reset via scan tool.',
        ],
        nonExamples: [
          'Pumping the brake pedal rapidly during an ABS panic stop instead of applying firm, continuous pressure while steering around the hazard.',
          'Condemning an ABS hydraulic control unit (HCU) for a wheel speed code before inspecting damaged tone rings, loose wheel bearings, or rubbed sensor harnesses.',
        ],
        misconception: 'Drivers and novices often think ABS always shortens stopping distance on every surface; ABS maintains STEERING CONTROL by preventing wheel lockup, and on loose gravel or deep snow locked tires can actually wedge shorter than ABS.',
        dataRows: [
          ['Vacuum Booster Test', 'Pump engine OFF -> hold -> start engine -> pedal must drop slightly', 'Assuming a hard brake pedal indicates air trapped in brake lines'],
          ['Passive vs. Active WSS', 'Passive VR = AC sine wave (weak near 0 mph); Active Hall = digital to 0 mph', 'Using an ohmmeter on an Active Hall-effect WSS expecting ~1,000 ohms'],
          ['ABS & ESC Sensors', 'ABS = Hold/Dump/Apply; ESC adds Yaw Rate, Lateral Accel, Steering Angle', 'Forgetting to recalibrate Steering Angle Sensor after alignment'],
        ],
        retrieval: [
          'What exact pedal response verifies a working vacuum power brake booster during the engine-start functional check?',
          'Why does a widened air gap from rust jacking on a passive VR wheel speed sensor cause false ABS activation right before a complete stop?',
        ],
        transfer: 'Anchor Hard pedal = vacuum booster/check valve; ABS = Hold-Dump-Apply for steering control; Passive WSS = AC sine wave (air-gap sensitive), Active WSS = digital to 0 mph; ESC = Yaw + SAS + Lateral G.',
        check: {
          prompt: 'A vehicle experiences unwanted ABS pulsing on dry pavement just below 5 mph before coming to a stop, with no DTCs stored. What is the likeliest mechanical cause?',
          choices: [
            'Excessive sensor air gap',
            'Seized master cylinder piston',
            'Ruptured vacuum booster hose',
            'Low brake fluid boiling point',
          ],
          answerIndex: 0,
          rationale: 'Rust buildup under a passive wheel speed sensor widens its air gap so low-speed AC signal voltage drops to zero prematurely, tricking the ABS module into thinking that wheel locked up.',
        },
      },
      {
        heading: 'Steering Columns, Rack-and-Pinion/EPS, Ball Joints, Tie Rods & MacPherson/SLA Suspensions',
        keyTerms: ['electric power steering EPS', 'loaded vs follower ball joint', 'inner and outer tie rods', 'MacPherson strut vs SLA', 'dry park steering check'],
        content: 'Steering and suspension components locate tires accurately while absorbing road shock. Modern vehicles predominantly use rack-and-pinion steering with Electric Power Steering (EPS), employing a torque sensor on the steering shaft plus an electric assist motor controlled by vehicle speed; EPS eliminates hydraulic pumps, belts, and fluid leaks and requires torque/steering-angle sensor zeroing after repair. On Short-Long Arm (SLA) front suspensions, one ball joint is load-carrying (supports vehicle weight via the coil spring or torsion bar) and the other is a follower joint; always support the control arm properly according to spring placement before prying to measure axial/radial ball-joint play with a dial indicator! MacPherson strut suspensions combine the coil spring, shock absorber, and upper structural pivot into one assembly, using the lower ball joint strictly as a follower joint while the upper strut bearing carries vehicle weight and rotates during steering. Check inner and outer tie rod ends via the dry-park test (rocking the steering wheel back and forth while inspecting linkages for lost motion) and 3-and-9-o’clock wheel shake; inspect wheel bearings via 12-and-6-o’clock play and roaring noise that changes pitch when swerving left or right (loading the worn outer bearing makes the roar louder!).',
        examples: [
          'A growling front-end noise grows noticeably louder when swerving gently to the LEFT (transferring weight onto the RIGHT wheels) and quiets when swerving right — pinpointing a worn RIGHT front wheel bearing.',
          'On an SLA truck suspension where the coil spring seats on the LOWER control arm, placing a jack under the lower control arm unloads the lower load-carrying ball joint for accurate axial play measurement.',
          'A clunk while turning the steering wheel at low speed with visible vertical movement inside a torn dust boot indicates a worn outer tie rod end.',
        ],
        nonExamples: [
          'Checking a load-carrying lower ball joint with the vehicle hanging freely from frame-lift pads without supporting the spring-loaded control arm first.',
          'Replacing a front wheel bearing solely because a tire makes constant cupped tread howl that never changes pitch when swerving.',
        ],
        misconception: 'Technicians frequently misidentify which side wheel bearing is noisy during a road test: swerving LEFT shifts weight onto the RIGHT side, making a failing RIGHT wheel bearing grow LOUDER!',
        dataRows: [
          ['Wheel Bearing Swerve', 'Swerve LEFT loads RIGHT bearing (louder = right bad); swerve RIGHT loads LEFT', 'Replacing the left wheel bearing because noise increases turning left'],
          ['Ball Joint Inspection', 'Support under spring-loaded control arm to unload the load-carrying ball joint', 'Lifting by the frame only and prying against full coil-spring tension'],
          ['Steering & Struts', 'Tie rod play = 3 & 9 o’clock shake + dry-park; MacPherson upper mount rotates', 'Unbolting a MacPherson strut center shaft nut without a spring compressor'],
        ],
        retrieval: [
          'If a humming front wheel noise gets louder when veering to the right and quieter when veering to the left, which wheel bearing is failing?',
          'Where must you place the floor jack before inspecting a lower load-carrying ball joint on an SLA suspension with a lower-arm coil spring?',
        ],
        transfer: 'Anchor Swerve loads OUTSIDE bearing (turn left -> right louder = right bad); support under spring arm for ball joints; 3/9 o’clock = tie rods; MacPherson strut requires spring compressor.',
        check: {
          prompt: 'During a highway road test, a steady growling noise from the forward axle becomes much louder when steering gently toward the driver side and fades when veering the opposite way. Which part is worn?',
          choices: [
            'Right front wheel bearing',
            'Left outer front tie rod end',
            'Left lower control bushing',
            'Rear differential pinion seal',
          ],
          answerIndex: 0,
          rationale: 'Steering to the left shifts vehicle weight laterally onto the right-side wheels, increasing radial load and noise on a worn right front wheel bearing.',
        },
      },
      {
        heading: 'Four-Wheel Alignment Geometry — Camber, Caster, Toe, SAI, Included Angle & Thrust Angle',
        keyTerms: ['camber caster toe order', 'SAI plus Camber equals Included', 'cross-camber pull rule', 'toe feathering tire wear', 'thrust angle rear toe'],
        content: 'Four-wheel alignment balances tire longevity, straight-line stability, and steering returnability. Master the three primary adjustable angles—and adjust them strictly in the sequence CASTER -> CAMBER -> TOE (after setting rear camber/toe first on four-wheel alignments, because rear toe controls the Thrust Angle!). Camber is inward (negative) or outward (positive) wheel tilt viewed from the front; excessive camber wears one tire shoulder edge, and a vehicle pulls toward the side with MORE POSITIVE camber (>0.5 degree cross-camber triggers pull). Caster is forward (negative) or rearward (positive) steering-axis tilt viewed from the side; positive caster promotes high-speed directional stability and steering-wheel return, does NOT directly cause tire wear, and a vehicle pulls toward the side with LESS POSITIVE (more negative) caster! Toe (inward toe-in vs. outward toe-out viewed from above) is the single MOST aggressive tire-wearing angle, producing feathered/sawtooth tread edges across the tire. Diagnostic non-adjustable angles isolate bent parts: Steering Axis Inclination (SAI) is the inward tilt of the steering axis from vertical, and Included Angle = SAI + Camber! Compare left and right Included Angles: if Camber is off AND Included Angle is off while SAI is normal, the spindle/knuckle or strut is bent; if Camber is off AND SAI is off equally so Included Angle matches normal, the upper strut tower or lower control arm is shifted/bent!',
        examples: [
          'Left side: SAI = 12.5 deg, Camber = -0.5 deg -> Included Angle = 12.0 deg. Right side: SAI = 12.5 deg, Camber = -2.2 deg -> Included Angle = 10.3 deg -> SAI is identical while Included Angle dropped 1.7 deg, proving a bent right strut or steering knuckle!',
          'Front alignment reads Left Camber +0.2 deg, Right Camber -0.6 deg (Cross-Camber = +0.8 deg); the vehicle pulls LEFT toward the more positive camber side.',
          'Rear toe measures Left Rear +0.30 deg, Right Rear -0.10 deg -> Thrust Angle = (0.30 - (-0.10)) / 2 = +0.20 deg (pointing left), causing a crooked steering wheel and dog-tracking.',
        ],
        nonExamples: [
          'Adjusting front Toe BEFORE correcting Caster and Camber (changing Caster/Camber immediately alters Toe, forcing a rework).',
          'Blaming uneven front Caster angles for rapid feathered tread wear across both front tires (Caster is not a tire-wearing angle; Toe causes feathering!).',
        ],
        misconception: 'Candidates frequently reverse the Pull Rules for Camber versus Caster: a vehicle pulls toward MORE POSITIVE Camber, but pulls toward LESS POSITIVE (more negative) Caster!',
        dataRows: [
          ['Pull & Wear Rules', 'Pulls -> MORE(+) Camber / LESS(+) Caster; Toe = worst wear (feathering)', 'Assuming excessive positive caster causes rapid feathering tire wear'],
          ['Included Angle Math', 'Included Angle = SAI + Camber | SAI OK + Incl off = bent strut/knuckle', 'Replacing a control arm when SAI is normal and Included Angle is off'],
          ['Alignment Order', 'Inspect suspension/tire psi -> Rear Camber/Toe (Thrust) -> Caster -> Camber -> Toe', 'Setting front Toe first before adjusting rear Thrust Angle or front Camber'],
        ],
        retrieval: [
          'A car has normal SAI on both sides, but right Camber is -2.0 degrees and right Included Angle is 1.5 degrees below spec. Which component is bent?',
          'State the exact pull direction rules for Cross-Camber versus Cross-Caster and the mandatory order of front alignment adjustments.',
        ],
        transfer: 'Anchor Order = Rear (Thrust) -> Caster -> Camber -> Toe; Pull = MORE(+) Camber, LESS(+) Caster; Included Angle = SAI + Camber (SAI OK + Incl off = bent knuckle/strut); Toe = feathering.',
        check: {
          prompt: 'During a four-wheel alignment check, left SAI is 12.0 degrees and right SAI is 12.0 degrees, but right camber is -2.1 degrees causing the right included angle to read 1.6 degrees below specification. What is bent?',
          choices: [
            'Spindle or strut',
            'Upper strut mounting tower',
            'Subframe engine cradle mount',
            'Rear trailing axle beam',
          ],
          answerIndex: 0,
          rationale: 'Because Included Angle equals SAI plus Camber, normal SAI paired with an out-of-spec Camber and Included Angle isolates a bend between the wheel spindle/knuckle and strut.',
        },
      },
    ],
  },
  {
    unit: 4,
    title: 'Chapter 4: Heating, A/C & Drivetrain/Transmissions (ASE A2 / A3 / A7)',
    summary: 'Master R-134a and R-1234yf refrigeration diagnostics, EPA Section 609 recovery and evacuation, automatic planetary gearsets and torque converters, manual clutches and U-joint/CV drivelines, and differentials/AWD systems.',
    sections: [
      {
        heading: 'Refrigeration Cycle, R-134a/R-1234yf High/Low Manifold Pressures, Subcooling & Compressor Clutch',
        keyTerms: ['compressor condenser expansion evap', 'TXV vs orifice tube', 'high-side and low-side gauges', 'subcooling vs superheat', 'R-1234yf PAG vs POE oil'],
        content: 'Automotive air conditioning absorbs cabin heat by evaporating low-pressure liquid refrigerant inside the evaporator and rejects that heat outdoors by condensing high-pressure vapor inside the condenser. Four core components divide the loop: the Compressor raises cool low-pressure vapor to hot high-pressure vapor; the Condenser rejects heat into ambient air, converting vapor into subcooled high-pressure liquid; the Metering Device—either a Thermostatic Expansion Valve (TXV, paired with a Receiver-Drier on the high side) or a Fixed Orifice Tube (paired with an Accumulator on the low side)—drops pressure so liquid flashes into a cold mist; and the Evaporator boils liquid back into superheated low-pressure vapor. Under normal 80–85 degrees F ambient conditions, R-134a (and mildly flammable A2L R-1234yf) runs roughly 25–40 psi low-side and 185–225 psi high-side (~2.2–2.5× ambient F). Manifold gauge patterns diagnose faults rapidly: BOTH low and high sides low = undercharged system; low-side vacuum + normal/low high-side = plugged orifice tube/TXV or moisture freeze; high-side excessive + low-side high = poor condenser airflow (failed cooling fan), overcharge, or non-condensable air; low-side high + high-side low (pressures nearly equal) = weak compressor or failed reed valves. Hybrid/EV electric compressors require non-conductive POE (Polyol Ester) oil—NEVER conductive PAG oil, which causes high-voltage isolation faults!',
        examples: [
          'At 85 degrees F ambient, low-side sits at 42 psi while high-side spikes to 340 psi and drops immediately when spraying water over the condenser — proving an inoperative condenser fan or restricted external airflow.',
          'Low-side drops into vacuum (-5 in. Hg) while high-side reads 115 psi and frost forms across the liquid-line orifice tube inlet — isolating a restricted fixed orifice tube.',
          'Condenser saturation temp is 130 degrees F and liquid outlet line measures 118 degrees F, yielding 12 degrees F of liquid Subcooling.',
        ],
        nonExamples: [
          'Charging PAG lubricant into a high-voltage electric hybrid A/C compressor (causes HV ground isolation DTCs and shuts down the hybrid powertrain!).',
          'Adding refrigerant by pressure gauge alone on a modern variable-displacement R-1234yf system instead of recovering and weighing in the exact OEM gram charge.',
        ],
        misconception: 'Technicians sometimes think high low-side pressure ALWAYS means an overcharged A/C system; high low-side paired with LOW high-side actually indicates a worn compressor that can no longer build pressure differential.',
        dataRows: [
          ['Receiver-Drier vs. Accumulator', 'TXV uses high-side Receiver-Drier; Orifice Tube uses low-side Accumulator', 'Installing an accumulator on the high-pressure condenser outlet'],
          ['Gauge Diagnostics', 'Both Low = undercharge; High/High = fan/overcharge/air; Low-High/High-Low = compressor', 'Adding refrigerant when high-side reads 340 psi from a dead cooling fan'],
          ['HV Electric A/C Oil', 'Electric HV compressors require non-conductive POE oil (NEVER PAG)', 'Using shared R-134a PAG-contaminated manifold hoses on a hybrid'],
        ],
        retrieval: [
          'What specific manifold gauge pattern distinguishes a failed condenser cooling fan from a worn A/C compressor?',
          'Why must you never introduce PAG refrigerant oil into a hybrid/EV electric A/C compressor?',
        ],
        transfer: 'Anchor TXV + high-side Receiver-Drier vs. Orifice Tube + low-side Accumulator; Low/Low = undercharge, High/High = airflow/overcharge/air, Close/Equal = bad compressor; HV electric A/C = POE oil ONLY.',
        check: {
          prompt: 'At 85 degrees F ambient temperature, an R-134a A/C system shows 75 psi on the low side and 115 psi on the high side with warm vent air while the electromagnetic clutch stays engaged. What has failed?',
          choices: [
            'Worn compressor valves',
            'Inoperative condenser cooling fan',
            'Plugged fixed orifice tube',
            'Overcharged refrigerant loop',
          ],
          answerIndex: 0,
          rationale: 'A high low-side reading paired with an abnormally low high-side reading (pressures equalizing while spinning) proves the compressor cannot pump or maintain pressure differential.',
        },
      },
      {
        heading: 'EPA Section 609 Recovery/Recycling, Evacuation Vacuum & Leak/Blend-Door Diagnostics',
        keyTerms: ['EPA Section 609 certification', 'SAE J2788 and J2843', '29.5 in Hg vacuum boil', 'refrigerant identifier test', 'mode and blend door actuators'],
        content: 'Under Clean Air Act Section 609, any technician servicing Motor Vehicle Air Conditioning (MVAC) systems for compensation MUST hold EPA Section 609 certification and use SAE-certified recovery/recycling equipment (SAE J2788 for R-134a; dedicated SAE J2843 machines with built-in refrigerant identifiers for R-1234yf, using distinct left-hand/unique quick-coupler fittings to prevent cross-contamination). Venting R-134a or R-1234yf knowingly into the atmosphere is illegal, and technicians must NEVER top off a leaking system without first locating and repairing the leak, nor mix refrigerants! Always run a Refrigerant Identifier before connecting a recovery machine to block contaminated or hydrocarbon-laced refrigerant. After opening any sealed A/C component, pull a deep evacuation vacuum (29.0–29.9 in. Hg at sea level, adjusting ~1 in. Hg lower per 1,000 ft altitude) for at least 30–45 minutes to boil out trapped moisture and remove non-condensable air, then perform a 5–10 minute vacuum decay check (rising pressure reveals a leak!). On cabin airflow faults, distinguish Temperature Blend Doors (mix cold evaporator air with hot heater core air; stuck door causes warm air on one dual-zone side even with ice-cold suction lines) from Mode Doors (route airflow between defrost, dash panel, and floor vents; default failure fails safe to windshield Defrost for driver visibility!).',
        examples: [
          'Evacuation at 5,000 feet elevation reaches 24.9 in. Hg (29.9 - 5.0 = 24.9 in. Hg), which represents full boiling vacuum at that altitude.',
          'Driver vents blow 42 degrees F cold air while passenger vents blow 88 degrees F hot air on a dual-zone climate system — isolating a stripped passenger temperature blend-door actuator.',
          'The R-1234yf SAE J2843 machine aborts recovery because its integrated identifier detects 12% R-134a contamination, protecting shop tanks from cross-contamination.',
        ],
        nonExamples: [
          'Venting residual R-134a from an accident-damaged condenser into the shop air because "it is ozone-safe HFC" (strictly illegal under EPA Section 609!).',
          'Topping off an A/C system with R-134a using a generic adapter onto an R-1234yf vehicle.',
        ],
        misconception: 'Technicians sometimes think EPA Section 608 stationary HVAC certification covers car A/C repair, or that R-1234yf can be vented because of its low GWP; MVAC servicing for hire legally requires Section 609 certification and mandatory recovery.',
        dataRows: [
          ['EPA Section 609', 'Mandatory for MVAC; zero venting; SAE J2788 (R-134a) / J2843 (R-1234yf)', 'Using stationary Section 608 rules or venting R-134a/R-1234yf'],
          ['Evacuation Vacuum', '29.0–29.9 in. Hg sea level (-1 in. Hg/1,000 ft) boils moisture + removes air', 'Evacuating for 3 minutes only and charging without a decay leak check'],
          ['HVAC Cabin Doors', 'Blend door = temp (cold vs. heater core); Mode door = vent (fails to Defrost)', 'Recharging A/C when suction line is frost-cold and one zone blows hot'],
        ],
        retrieval: [
          'Why is pulling a deep 30-minute vacuum mandatory after replacing an A/C condenser or receiver-drier?',
          'How do you distinguish a failed passenger temperature blend-door actuator from a low refrigerant charge on a dual-zone HVAC system?',
        ],
        transfer: 'Anchor EPA 609 = MVAC recovery (J2788 R-134a / J2843 R-1234yf + identifier), Vacuum boils moisture (-1 in. Hg per 1,000 ft), Blend = temp, Mode = vents (fails safe to Defrost).',
        check: {
          prompt: 'Which federal certification is legally required for an automotive technician who recovers refrigerant and services motor vehicle air conditioning (MVAC) systems for pay?',
          choices: [
            'EPA Section 609',
            'OSHA HAZWOPER Level A',
            'NHTSA FMVSS Chassis Permit',
            'DOT Hazmat Tanker Endorsement',
          ],
          answerIndex: 0,
          rationale: 'Under the Clean Air Act, technicians servicing motor vehicle air conditioning (MVAC) systems for consideration must hold EPA Section 609 certification and use certified recovery gear.',
        },
      },
      {
        heading: 'Automatic Transmission Planetary Gearsets, Torque Converters, TCC Lockup & Line Pressure',
        keyTerms: ['sun carrier ring planetary', 'torque converter stator lock', 'TCC lockup clutch shudder', 'line pressure stall test', 'holding clutches and bands'],
        content: 'Automatic transmissions combine a fluid torque converter with hydraulically applied clutches, bands, and planetary gearsets controlled by electronic shift solenoids. A torque converter contains three core elements: the engine-driven Impeller (pump), transmission-input Turbine, and central Stator mounted on a one-way clutch. During takeoff (stall), the locked stator redirects returning fluid to multiply engine torque roughly 2:1 to 2.5:1; at cruising speed (coupling phase), the stator freewheels and the Torque Converter Clutch (TCC) locks mechanically to eliminate slip and boost fuel economy. A seized stator one-way clutch causes sluggish high-speed acceleration and overheating above 45 mph, whereas a freewheeling (stripped) stator one-way clutch causes sluggish low-speed takeoff! Inside a simple planetary gearset (Sun gear, Planet Carrier, Ring gear): holding one member stationary and driving another creates Gear Reduction (carrier = output, e.g., (R+S)/S), Overdrive (carrier = input, e.g., R/(R+S)), Direct Drive 1:1 (lock any two members together!), or Reverse (hold the carrier stationary: -R/S). Diagnostic checks always begin with fluid level, color, and burnt smell, followed by scan-tool solenoid/TCC slip data and hydraulic line-pressure gauge tests (low line pressure across ALL gears points to worn pump, clogged filter, low fluid, or stuck pressure regulator).',
        examples: [
          'A planetary set with a 60-tooth Ring gear and 30-tooth Sun gear, holding the Ring stationary and driving the Sun with Carrier output, produces (60 + 30) / 30 = 3.00:1 gear reduction.',
          'Same 60-tooth Ring and 30-tooth Sun gear with the Carrier held stationary (Sun driving, Ring output) produces Reverse at -60 / 30 = -2.00:1.',
          'A vehicle has normal takeoff up to 35 mph but tops out weakly at 55 mph with overheating ATF — classic symptom of a seized torque converter stator one-way clutch.',
        ],
        nonExamples: [
          'Replacing shift solenoids for slipping in EVERY forward gear and reverse before verifying fluid level and checking main hydraulic line pressure.',
          'Holding a torque converter stall test at wide-open throttle for 30 seconds (exceeding 5 seconds overheats ATF catastrophically!).',
        ],
        misconception: 'Candidates constantly reverse torque converter stator one-way clutch failures: a FREEWHEELING stator ruins LOW-speed launch acceleration, while a SEIZED stator ruins HIGH-speed highway power and overheats fluid!',
        dataRows: [
          ['Planetary Outcomes', 'Carrier output = Reduction; Carrier input = Overdrive; Carrier held = Reverse', 'Thinking holding the Sun gear stationary produces Reverse gear'],
          ['Stator One-Way Clutch', 'Freewheels = poor low-speed launch; Seized = poor high-speed + overheating', 'Swapping seized vs. freewheeling stator failure symptoms'],
          ['TCC & Line Pressure', 'TCC stuck ON = stalls coming to stop; Low line psi all gears = pump/filter/reg', 'Ignoring a stalling-at-stop complaint caused by a stuck-applied TCC'],
        ],
        retrieval: [
          'Which single member of a simple planetary gearset must be held stationary to produce Reverse gear?',
          'How do driving symptoms differ between a torque converter stator one-way clutch that is seized versus one that freewheels in both directions?',
        ],
        transfer: 'Anchor Planetary: Carrier Out = Reduction, Carrier In = Overdrive, Carrier Held = Reverse, Lock 2 = 1:1; Stator Freewheels = slow launch, Seized = poor highway; TCC stuck ON = stall at stop.',
        check: {
          prompt: 'Which member of a simple planetary gearset must be held stationary to reverse output rotation direction between the sun gear and ring gear?',
          choices: [
            'Planet carrier',
            'Outer internal ring gear',
            'Central driving sun gear',
            'Torque converter impeller hub',
          ],
          answerIndex: 0,
          rationale: 'Holding the planet carrier stationary forces the planet pinions to act as idler gears, reversing the rotation direction between the input sun gear and output ring gear.',
        },
      },
      {
        heading: 'Manual Transmissions, Clutches, Synchronizers, CV Axles & U-Joint Driveshaft Phasing',
        keyTerms: ['release bearing vs pilot bearing', 'brass synchronizer blocker ring', 'outer vs inner CV joint', 'U-joint driveshaft phasing', 'operating angle cancellation'],
        content: 'Manual drivelines transmit engine torque through a dry friction clutch, synchronized gearbox, and half-shafts or driveshafts. Clutch noise diagnosis separates bearings cleanly: noise occurring ONLY while depressing the clutch pedal points to a worn Release (throw-out) bearing (or worn pilot bearing when in gear at a stop with pedal depressed); noise at idle in Neutral with the pedal RELEASED that vanishes when depressing the pedal points to a worn transmission Input Shaft bearing! Slipping under high-gear hill loads traces to a glazed/worn friction disc, weak diaphragm pressure plate, or oil contamination from a leaking rear main seal. Inside a manual transmission, worn brass synchronizer blocker rings fail to equalize gear speeds, causing grinding during shifts into one specific gear, while worn detent balls/springs or shift forks cause jumping out of gear on deceleration. On front-wheel-drive vehicles, Outer Rzeppa CV joints articulate during steering and make rhythmic CLICKING noises on tight turns when worn, whereas Inner Tripod CV joints plunge inward/outward and cause acceleration SHUDDER/vibration! On rear-wheel-drive driveshafts, front and rear Cardan U-joint yokes MUST be assembled in phase (aligned on the same plane) with equal and opposite working angles (typically 0.5 to 3 degrees) so velocity fluctuations cancel and prevent speed-dependent driveline boom/vibration.',
        examples: [
          'A growling sound at idle in neutral disappears the instant the driver steps on the clutch pedal (stopping the input shaft) — pinpointing a bad transmission input shaft bearing.',
          'Loud clicking from the front left corner while making tight full-lock parking-lot turns traces to a torn boot and worn LEFT outer Rzeppa CV joint.',
          'After installing a two-piece rear driveshaft with the slip-yoke splines off by 90 degrees (out of phase), the truck develops severe driveline vibration at 45 mph.',
        ],
        nonExamples: [
          'Condemning a clutch release bearing for a rattle heard ONLY when the clutch pedal is completely released in neutral.',
          'Setting rear driveshaft U-joint working angles to exactly 0.0 degrees, which prevents needle bearings from rotating and causes rapid brinelling failure.',
        ],
        misconception: 'Technicians often confuse input shaft bearing noise with release bearing noise: stepping ON the clutch loads the release bearing (noisy pedal DOWN), while releasing the pedal in neutral spins the input shaft (noisy pedal UP)!',
        dataRows: [
          ['Clutch Bearing Noise', 'Noise pedal DOWN = Release/pilot bearing; Noise pedal UP in Neutral = Input bearing', 'Replacing the throw-out bearing for noise that stops when pressing the pedal'],
          ['CV Joint Diagnostics', 'Outer CV = clicking on sharp turns; Inner CV = shudder under acceleration', 'Replacing an outer CV joint solely for straight-line acceleration shudder'],
          ['U-Joint Phasing', 'Yokes in same plane + equal/opposite angles (0.5–3 deg) cancel velocity pulses', 'Assembling a slip-yoke driveshaft 90 degrees out of phase'],
        ],
        retrieval: [
          'How do noise symptoms separate a failing clutch release bearing from a failing manual transmission input shaft bearing?',
          'How do symptoms differ between a worn outer Rzeppa CV joint and a worn inner tripod CV joint?',
        ],
        transfer: 'Anchor Pedal DOWN noise = release/pilot bearing, Pedal UP Neutral noise = input bearing; Outer CV = clicking turns, Inner CV = accel shudder; U-joints = in-phase equal/opposite angles.',
        check: {
          prompt: 'A stick-shift sedan makes a steady whirring sound while idling in neutral with the driver’s foot off the clutch, and the noise stops immediately when the pedal is depressed. Which bearing is worn?',
          choices: [
            'Transmission input bearing',
            'Clutch release throw-out bearing',
            'Crankshaft flywheel pilot bearing',
            'Outer front wheel hub bearing',
          ],
          answerIndex: 0,
          rationale: 'With the pedal released in neutral, the transmission input shaft spins at engine speed; depressing the clutch disconnects the disc and stops the input shaft, silencing a worn input bearing.',
        },
      },
      {
        heading: 'Differentials, Ring-and-Pinion Backlash/Contact Patterns, Transfer Cases & AWD/4WD Systems',
        keyTerms: ['final drive ratio teeth', 'pinion depth vs backlash', 'heel toe face flank pattern', 'open vs limited-slip diff', 'AWD tire circumference match'],
        content: 'Final-drive differentials multiply torque, turn power 90 degrees on longitudinal RWD layouts, and allow outer wheels to spin faster than inner wheels during turns (average of left and right axle RPM always equals ring-gear RPM). Final-drive gear ratio equals Ring Gear Teeth divided by Pinion Gear Teeth (e.g., 41 / 11 = 3.73:1). Precision hypoid gear setup adjusts two independent dimensions: Pinion Depth (controlled by shims behind the pinion bearing) moves the gear-marking compound contact pattern radially between the FACE (top) and FLANK (root), whereas Ring-Gear Backlash (typically 0.005–0.009 in., controlled by carrier side shims or threaded adjusters) moves the contact pattern across the HEEL (outer edge) and TOE (inner edge). Gear whine on acceleration only indicates worn drive-side contact; whine on coast/deceleration indicates coast-side wear; constant hum changing with speed points to worn carrier or pinion bearings. Open differentials always send equal torque to both wheels (limiting total traction to twice the slipping wheel’s grip), whereas clutch-pack Limited-Slip Differentials (LSD) require friction-modifier additive to prevent chattering on turns! Part-time 4WD transfer cases lock front and rear driveshafts together mechanically—engaging 4H/4L on dry pavement causes severe driveline windup and binding—whereas full-time AWD uses a center differential or electronically modulated clutch pack requiring matched tire diameters across all four corners.',
        examples: [
          'A rear differential has a 41-tooth ring gear and 10-tooth pinion gear: final drive ratio = 41 / 10 = 4.10:1.',
          'Gear-marking compound shows contact concentrated deep in the tooth FLANK (root); decreasing pinion shim thickness moves the pinion outward away from the ring gear centerline to center the pattern.',
          'A clutch-type limited-slip rear axle chatters loudly during tight parking-lot turns right after a gear-oil change because friction-modifier additive was omitted.',
        ],
        nonExamples: [
          'Changing carrier side shims (backlash) when the marking compound reveals a deep root/flank contact error that requires a pinion-depth shim change.',
          'Operating a part-time 4WD pickup in 4-High on dry asphalt highways, binding the transfer case chain and U-joints during corners.',
        ],
        misconception: 'Technicians frequently confuse Pinion Depth adjustments with Backlash adjustments: Pinion Depth moves the contact pattern FACE-to-FLANK (top-to-bottom), while Backlash moves it HEEL-to-TOE (end-to-end)!',
        dataRows: [
          ['Gear Pattern Rules', 'Pinion Depth = Face/Flank (top/root); Carrier Backlash = Heel/Toe (outer/inner)', 'Adjusting carrier backlash shims to fix a deep flank pinion-depth error'],
          ['Diff Types & Fluid', 'Open = equal torque; Clutch LSD needs friction modifier (prevents turn chatter)', 'Filling a clutch-pack limited-slip axle with plain oil without modifier'],
          ['Part-Time 4WD vs. AWD', 'Part-time 4WD locks F/R (NO dry pavement); AWD needs matched tire sizes', 'Installing one brand-new tire alongside three worn tires on an AWD car'],
        ],
        retrieval: [
          'How do pinion-depth shims versus carrier backlash shims alter the gear-marking compound contact pattern on a ring gear?',
          'Why does operating a part-time 4WD transfer case on dry pavement cause severe binding during tight turns?',
        ],
        transfer: 'Anchor Ratio = Ring/Pinion; Pinion Depth = Face/Flank, Backlash = Heel/Toe (0.005–0.009 in.); Clutch LSD chatter = missing friction modifier; Part-time 4WD = NO dry pavement; AWD = match all 4 tires.',
        check: {
          prompt: 'After servicing a clutch-pack limited-slip rear differential with fresh synthetic gear oil, the rear axle chatters loudly during tight low-speed parking turns. What was omitted?',
          choices: [
            'Friction modifier additive',
            'Pinion depth adjustment shim',
            'Center differential viscous lock',
            'Extra ring-gear carrier preload',
          ],
          answerIndex: 0,
          rationale: 'Clutch-pack limited-slip differentials require friction-modifier additive so clutch discs slip smoothly without stick-slip chatter during tight low-speed turns.',
        },
      },
    ],
  },
];

function buildAseDiagrams() {
  return [
    {
      id: 'ase-diag-01-engine-fuel-trim-diagnostics',
      title: 'Engine Sealing, Fuel Trim Diagnostics (STFT/LTFT) & Emissions Flow',
      chapterId: 'ase-ch-01',
      unitId: 'ase-d1-engine-repair-performance',
      caption: 'Diagnostic flow chart mapping wet compression, TDC leak-down air paths, idle vs. 2,500 RPM fuel trim isolation, and catalyst O2 waveform comparison.',
      altText: 'Diagram summarizing wet versus dry compression testing, cylinder leak-down escape points, positive versus negative STFT and LTFT fuel trims at idle versus 2500 RPM, ignition swap isolation, and upstream versus downstream O2 catalyst efficiency diagnostics.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="Engine Sealing, Fuel Trim Diagnostics and Emissions Flow"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">Engine Sealing, STFT/LTFT Fuel Trims &amp; OBD-II Diagnostics</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2"/><text x="187" y="74" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#1e3a8a">Mechanical Sealing &amp; Metrology (A1)</text><text x="187" y="102" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#1d4ed8">Compression: Lowest &gt;= 75–80% of Highest</text><text x="187" y="126" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Wet Jump = Rings · Adjacent Low = Head Gasket</text><text x="187" y="150" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Leak-Down: Tailpipe=Exh · Throttle=Int · Oil=Rings</text><text x="187" y="174" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Idle Vacuum: 17–21 in. Hg · Falling @ 2500 = Exhaust</text><text x="187" y="206" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#1e3a8a">Coolant Cap: +3 F per 1 psi · 50/50 Mix = -34 F Freeze</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#fef2f2" stroke="#dc2626" stroke-width="2"/><text x="533" y="74" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#991b1b">Fuel Trims, Ignition &amp; OBD-II (A8)</text><text x="533" y="102" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#b91c1c">Total Trim = STFT + LTFT (+/-10% Normal)</text><text x="533" y="126" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">(+) Trim = LEAN (Drops @ 2500 = Vacuum Leak)</text><text x="533" y="150" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">(-) Trim = RICH · Stoich Gasoline = 14.7:1 AFR</text><text x="533" y="174" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">VR CKP = 2-Wire AC · Hall CKP = 3-Wire Digital</text><text x="533" y="206" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#7f1d1d">Healthy Rear O2 = Steady · EGR Reduces NOx</text></svg>',
    },
    {
      id: 'ase-diag-02-electrical-can-hv-safety',
      title: 'Ohm’s Law, Voltage Drop Limits, CAN 60-Ohm Bus & HV Safety Protocol',
      chapterId: 'ase-ch-02',
      unitId: 'ase-d2-electrical-electronic-systems',
      caption: 'Visual electrical diagnostic map summarizing Ohm’s Law, loaded voltage drop limits, battery SOC/load specs, CAN 60-ohm bus resistance, and Hybrid/EV Class 0 Live-Dead-Live safety.',
      altText: 'Diagram detailing Ohms Law V equals IR, parallel resistance, voltage drop specs of 0.5V positive and 0.2V ground, battery 12.66V SOC and 50 percent CCA load test, ISO relay pins 85 86 30 87, CAN bus 60-ohm resistance across DLC pins 6 and 14, and Class 0 1000V Live-Dead-Live HV safety.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="Ohms Law, Voltage Drop, CAN Bus and HV Safety"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">Automotive Electrical, CAN Bus &amp; High-Voltage Safety (ASE A6)</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#ecfdf5" stroke="#047857" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#064e3b">Circuits, Battery &amp; Voltage Drop</text><text x="187" y="100" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#047857">V = I × R · P = V × I · 1/R_eq = Sum(1/R_i)</text><text x="187" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">V-Drop: Starter B+ &lt;= 0.5V · Ground &lt;= 0.2V</text><text x="187" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Battery: 12.66V=100% · Load 50% CCA &gt;= 9.6V</text><text x="187" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Alternator: 13.8–14.8V DC · Ripple &lt; 0.5 VAC</text><text x="187" y="202" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#064e3b">ISO Relay: 85/86 Coil · 30-&gt;87 Load · Draw &lt;= 50 mA</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#fefce8" stroke="#a16207" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#713f12">CAN Bus, SRS &amp; Hybrid/EV HV Safety</text><text x="533" y="100" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#854d0e">DLC Pins 6 &amp; 14: 120 || 120 = 60 Ohms (OFF)</text><text x="533" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">CAN Key-ON: Idle 2.5V · Dom 3.5V / 1.5V (5V Sum)</text><text x="533" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">SRS Yellow: Disconnect 12V + Wait · NO Ohmmeter</text><text x="533" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">HV Orange: Class 0 (1000V) Gloves + CAT III 1000V</text><text x="533" y="202" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#713f12">Always Verify 0V via Live-Dead-Live After Service Plug</text></svg>',
    },
    {
      id: 'ase-diag-03-brakes-alignment-geometry',
      title: 'Hydraulic Brakes (Pascal’s Law), ABS/ESC & Four-Wheel Alignment Geometry',
      chapterId: 'ase-ch-03',
      unitId: 'ase-d3-brakes-suspension-steering',
      caption: 'Visual chassis engineering reference combining Pascal’s Law brake force multiplication, DTV/runout pulsation root cause, and Included Angle / Camber-Caster pull rules.',
      altText: 'Diagram showing Pascals Law P equals F over A, DOT 3 4 5.1 glycol versus DOT 5 silicone fluid, hub rust to lateral runout to DTV pulsation chain, alignment order Rear then Caster then Camber then Toe, Included Angle equals SAI plus Camber, and Camber versus Caster pull rules.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="Hydraulic Brakes and Four-Wheel Alignment Geometry"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">Brakes, Suspension, Steering &amp; Alignment Geometry (ASE A4/A5)</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#fff7ed" stroke="#c2410c" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#7c2d12">Hydraulic Brakes, Rotor DTV &amp; ABS</text><text x="187" y="100" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#9a3412">Pascal’s Law: P = F ÷ A · F_out = P × A_out</text><text x="187" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Sinking Pedal (No Leak) = Master Cylinder Bypass</text><text x="187" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Hub Rust -&gt; Runout (&gt;0.002") -&gt; DTV -&gt; Pulsation</text><text x="187" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">DOT 3/4/5.1 = Glycol · DOT 5 = Silicone (No ABS)</text><text x="187" y="202" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#7c2d12">ABS: Hold-Dump-Apply · ESC = Yaw + SAS + Lat G</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#eef2ff" stroke="#4338ca" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#312e81">Steering, Suspension &amp; Alignment</text><text x="533" y="100" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#4338ca">Included Angle = SAI + Camber</text><text x="533" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">SAI OK + Incl Off = Bent Knuckle / Strut</text><text x="533" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Pulls -&gt; MORE (+) Camber / LESS (+) Caster</text><text x="533" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Order: Rear (Thrust) -&gt; Caster -&gt; Camber -&gt; Toe</text><text x="533" y="202" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#312e81">Toe = Worst Tire Wear · Swerve Loads Outer Bearing</text></svg>',
    },
    {
      id: 'ase-diag-04-hvac-609-planetary-drivetrain',
      title: 'HVAC Refrigeration / EPA 609, Planetary Gearsets & Drivetrain Matrix',
      chapterId: 'ase-ch-04',
      unitId: 'ase-d4-hvac-drivetrain-transmissions',
      caption: 'Visual drivetrain and HVAC reference mapping R-134a/R-1234yf gauge faults, EPA 609 rules, planetary gearset ratios, clutch/CV noise isolation, and differential tooth patterns.',
      altText: 'Diagram detailing HVAC manifold pressure faults, EPA Section 609 recovery and POE oil for hybrid electric compressors, planetary gearset reduction overdrive and reverse rules, torque converter stator clutch faults, clutch and CV joint noise checks, and differential pinion depth versus backlash.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="HVAC Section 609, Planetary Gearsets and Drivetrain"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">HVAC Section 609, Automatic/Manual Transmissions &amp; Differentials</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#ecfdf5" stroke="#047857" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#064e3b">HVAC Cycle &amp; EPA Section 609 (A7)</text><text x="187" y="100" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#047857">EPA 609 Mandatory · J2788 (134a) / J2843 (1234yf)</text><text x="187" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Low/Low = Undercharge · High/High = Fan / Air</text><text x="187" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">High Low-Side + Low High-Side = Bad Compressor</text><text x="187" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">HV Electric Compressor = POE Oil ONLY (No PAG)</text><text x="187" y="202" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#064e3b">Vacuum 29.5 in. Hg Boils Moisture · Mode Fails Defrost</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#f5f3ff" stroke="#6d28d9" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#4c1d95">Transmissions, Clutches &amp; Axles (A2/A3)</text><text x="533" y="100" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#5b21b6">Planetary: Carrier Out=Red · In=OD · Held=Rev</text><text x="533" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Stator: Freewheel=Slow Launch · Seized=No Hwy</text><text x="533" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Pedal Down=Release Brg · Pedal Up Neutral=Input</text><text x="533" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Outer CV=Turn Click · Inner CV=Accel Shudder</text><text x="533" y="202" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#4c1d95">Diff: Pinion=Face/Flank · Backlash=Heel/Toe · LSD Mod</text></svg>',
    },
  ];
}

module.exports = { ASE_CHAPTER_SPECS, buildAseDiagrams };
