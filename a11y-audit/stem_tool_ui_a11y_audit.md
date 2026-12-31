# STEM Tool UI/UX Accessibility Audit

Generated: 2026-12-31T12:49:33.210Z

## Scope

- Registered STEM tools audited: 154
- Plugin files loaded: 152
- Shared shell coverage: 153/154 tools
- Light-background opt-outs: 1

## Summary

| Metric | Count |
| --- | ---: |
| Total findings | 12 |
| High-confidence errors | 0 |
| Tool-level warnings | 4 |
| Review notices | 8 |
| Tools with any finding | 10 |
| Tools with high-confidence errors | 0 |
| Tools with canvas surfaces | 50 |

## Top Findings

| Severity | Code | Findings | Tools | Example tools | Recommendation |
| --- | --- | ---: | ---: | --- | --- |
| warning | `no-interactive-controls` | 2 | 2 | geoSandbox, geometryWorld | Confirm the first screen really has no control. If it does, the audit is stuck on a placeholder and the tool is effectively unaudited. |
| warning | `placeholder-render` | 2 | 2 | geoSandbox, geometryWorld | The audit only saw a loading/gated screen. Give the harness what the tool waits on (host state, 3D loader, network stub) so the real first screen gets audited. |
| notice | `horizontal-overflow-risk` | 7 | 7 | birdLab, circuit, consciousnessLab, coralReef, migration, raptorHunt, spaceColony | Review fixed-width elements at 360px and 768px widths so panels and canvases do not overflow. |
| notice | `light-background` | 1 | 1 | fieldJourneys | Confirm light-background tools still pass contrast across light, dark, and high-contrast themes. |

## Recommended Next Passes

1. **Replace generic host fallback labels with tool-authored labels** - Canvas-heavy tools should emit role, aria-label, and keyboard focus metadata directly in their canvas props so narration is specific before after-mount repairs run.
2. **Standardize icon-only and symbolic controls** - Any button or role=button whose visible text is only an icon/symbol should carry an action-specific aria-label and, where useful, a title tooltip.
3. **Programmatically label sliders, selects, and text areas** - The science and simulation tools use many controls; each range/input/select needs a label that names the parameter and unit.
4. **Mobile-review fixed-width canvases and panels** - Fixed canvas and panel widths are expected in simulations, but tools with many fixed surfaces should be checked at phone widths for clipped controls and horizontal scrolling.
5. **Keep metadata complete** - Short descriptions, categories, and aliases improve catalog search, active-tool context, and teacher station-building workflows.

## Tool Inventory

| Tool | Category | Shell | Buttons | Fields | Canvases | Errors | Warnings | Notices | Top issue codes |
| --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| `a11yAuditor` Digital Accessibility Lab | coding | standard | 13 | 1 | 0 | 0 | 0 | 0 |  |
| `accessLens` Access Lens | accessibility | standard | 10 | 1 | 0 | 0 | 0 | 0 |  |
| `algebraCAS` Algebra Solver | math | standard | 15 | 2 | 0 | 0 | 0 | 0 |  |
| `alloBotSage` AlloBot: Starbound Sage | Games | standard | 81 | 0 | 0 | 0 | 0 | 0 |  |
| `alphaFoldExplorer` AlphaFold Explorer | science | standard | 18 | 0 | 0 | 0 | 0 | 0 |  |
| `anatomy` Human Anatomy Explorer | science | standard | 97 | 5 | 1 | 0 | 0 | 0 |  |
| `appLab` AppLab | technology | standard | 11 | 7 | 1 | 0 | 0 | 0 |  |
| `aquacultureLab` AquacultureLab: Mussel Farm Sim | science | standard | 196 | 6 | 0 | 0 | 0 | 0 |  |
| `aquarium` Aquarium Lab | science | standard | 37 | 3 | 0 | 0 | 0 | 0 |  |
| `arccity` Arc City | strategy | standard | 28 | 0 | 0 | 0 | 0 | 0 |  |
| `archStudio` Architecture Studio | engineering | standard | 110 | 3 | 1 | 0 | 0 | 0 |  |
| `areaPerimeter` Area & Perimeter Lab | math | standard | 17 | 2 | 0 | 0 | 0 | 0 |  |
| `areamodel` Area Model | math | standard | 40 | 4 | 0 | 0 | 0 | 0 |  |
| `arithmeticStudio` Arithmetic Strategy Studio | math | standard | 40 | 3 | 0 | 0 | 0 | 0 |  |
| `artStudio` Art & Design Studio | creative | standard | 11 | 0 | 0 | 0 | 0 | 0 |  |
| `assessmentLiteracy` Assessment Literacy Lab | Literacy | standard | 15 | 0 | 0 | 0 | 0 | 0 |  |
| `astronomy` Night Sky & Astronomy | science | standard | 44 | 5 | 0 | 0 | 0 | 0 |  |
| `atcTower` ATC Tower | applied | standard | 12 | 2 | 0 | 0 | 0 | 0 |  |
| `autoRepair` Auto Repair Shop | life-skills | standard | 63 | 2 | 0 | 0 | 0 | 0 |  |
| `bakingScience` Baking Lab | science | standard | 13 | 0 | 0 | 0 | 0 | 0 |  |
| `base10` Math Manipulatives | math | standard | 41 | 2 | 0 | 0 | 0 | 0 |  |
| `beehive` Beehive Simulator | science | standard | 178 | 31 | 1 | 0 | 0 | 0 |  |
| `behaviorLab` Behavior Lab | science | standard | 20 | 5 | 0 | 0 | 0 | 0 |  |
| `bikeLab` BikeLab: Physics & Repair | life-skills | standard | 37 | 0 | 0 | 0 | 0 | 0 |  |
| `birdLab` BirdLab — I-Spy Ornithology | science | standard | 106 | 1 | 0 | 0 | 0 | 1 | horizontal-overflow-risk x1 |
| `brainAtlas` Brain Atlas Explorer | science | standard | 125 | 1 | 1 | 0 | 0 | 0 |  |
| `bridgeLab` Bridge Engineering Lab | science | standard | 47 | 13 | 0 | 0 | 0 | 0 |  |
| `butterfly` Butterfly Habitat Lab | science | standard | 74 | 24 | 2 | 0 | 0 | 0 |  |
| `calculus` Calculus | math | standard | 57 | 12 | 0 | 0 | 0 | 0 |  |
| `cell` Cell Simulator | science | standard | 59 | 3 | 12 | 0 | 0 | 0 |  |
| `cellAtlasLab` Cell Atlas Lab | biology | standard | 23 | 0 | 0 | 0 | 0 | 0 |  |
| `cellularLab` Cellular Automaton Lab | math | standard | 74 | 9 | 0 | 0 | 0 | 0 |  |
| `cephalopodLab` Cephalopod Lab | science | standard | 66 | 1 | 0 | 0 | 0 | 0 |  |
| `chemBalance` Chemistry Lab | science | standard | 15 | 1 | 0 | 0 | 0 | 0 |  |
| `circuit` Circuit Builder | science | standard | 62 | 2 | 0 | 0 | 0 | 1 | horizontal-overflow-risk x1 |
| `circuitShelf` Circuit Shelf | engineering | standard | 3 | 0 | 0 | 0 | 0 | 0 |  |
| `cityLab` City Planning Lab | engineering | standard | 224 | 1 | 0 | 0 | 0 | 0 |  |
| `climateExplorer` Climate Explorer | science | standard | 44 | 0 | 1 | 0 | 0 | 0 |  |
| `coasterLab` Coaster Lab | science | standard | 8 | 3 | 1 | 0 | 0 | 0 |  |
| `codingPlayground` codingPlayground | creative | standard | 51 | 2 | 1 | 0 | 0 | 0 |  |
| `companionPlanting` Companion Planting Lab | science | standard | 20 | 0 | 1 | 0 | 0 | 0 |  |
| `consciousnessLab` Consciousness Theory Lab | science | standard | 31 | 0 | 0 | 0 | 0 | 1 | horizontal-overflow-risk x1 |
| `coordinate` Coordinate Grid | math | standard | 38 | 4 | 0 | 0 | 0 | 0 |  |
| `coralReef` Coral Reef Survey Lab | science | standard | 41 | 0 | 0 | 0 | 0 | 1 | horizontal-overflow-risk x1 |
| `cyberDefense` Cyber Defense Lab | technology | standard | 24 | 0 | 0 | 0 | 0 | 0 |  |
| `dataLab` Data Lab | data | standard | 12 | 0 | 0 | 0 | 0 | 0 |  |
| `dataPlot` Data Plotter | creative | standard | 49 | 12 | 0 | 0 | 0 | 0 |  |
| `dataStudio` Charts & Graphs | creative | standard | 46 | 22 | 0 | 0 | 0 | 0 |  |
| `decomposer` Material Decomposer | science | standard | 30 | 0 | 0 | 0 | 0 | 0 |  |
| `diagnosisEligibility` Diagnosis, Evaluation & School Eligibility | applied | standard | 18 | 30 | 0 | 0 | 0 | 0 |  |
| `dinoLab` Dino Lab | biology | standard | 67 | 10 | 1 | 0 | 0 | 0 |  |
| `dissection` Virtual Dissection Lab | science | standard | 121 | 15 | 1 | 0 | 0 | 0 |  |
| `dnaLab` DNA Lab | biology | standard | 109 | 4 | 1 | 0 | 0 | 0 |  |
| `echoTrainer` Echo Navigator | applied | standard | 52 | 5 | 1 | 0 | 0 | 0 |  |
| `echolocation` Echolocation Lab | science | standard | 25 | 0 | 1 | 0 | 0 | 0 |  |
| `economicsLab` Economics Lab | science | standard | 43 | 9 | 1 | 0 | 0 | 0 |  |
| `ecosystem` Ecosystem Simulator | science | standard | 53 | 13 | 1 | 0 | 0 | 0 |  |
| `epidemicSim` Epidemic Modeling Lab | Life Science | standard | 39 | 16 | 1 | 0 | 0 | 0 |  |
| `evoLab` EvoLab — Evolution | biology | standard | 55 | 13 | 0 | 0 | 0 | 0 |  |
| `fieldJourneys` Field Journeys (Pilot) | Ecology & Environment | light opt-out | 4 | 1 | 0 | 0 | 0 | 1 | light-background x1 |
| `fireEcology` Fire Ecology & Indigenous Stewardship | science | standard | 27 | 0 | 0 | 0 | 0 | 0 |  |
| `firstResponse` First Response Lab | life-skills | standard | 1 | 0 | 0 | 0 | 0 | 0 |  |
| `fisherLab` FisherLab: Boating & Fishing Sim | science | standard | 41 | 6 | 0 | 0 | 0 | 0 |  |
| `flightSim` SkySchool | applied | standard | 36 | 4 | 0 | 0 | 0 | 0 |  |
| `forge` Tool Forge | coding | standard | 32 | 13 | 0 | 0 | 0 | 0 |  |
| `fractionViz` Fraction Lab | math | standard | 47 | 2 | 1 | 0 | 0 | 0 |  |
| `fractions` Fraction Lab | math | standard | 47 | 2 | 1 | 0 | 0 | 0 |  |
| `freeForms` Free Forms | creative | standard | 19 | 0 | 0 | 0 | 0 | 0 |  |
| `funcGrapher` Function Grapher | math | standard | 56 | 9 | 1 | 0 | 0 | 0 |  |
| `galaxy` Galaxy Explorer | science | standard | 94 | 11 | 1 | 0 | 0 | 0 |  |
| `gameStudio` Game Design Studio | creativity | standard | 47 | 3 | 0 | 0 | 0 | 0 |  |
| `geoQuiz` Geography Explorer | geo | standard | 17 | 2 | 0 | 0 | 0 | 0 |  |
| `geoSandbox` Geometry Sandbox | math | standard | 0 | 0 | 0 | 0 | 2 | 0 | no-interactive-controls x1, placeholder-render x1 |
| `geologyExplorer` Geology Explorer | geology | standard | 66 | 6 | 1 | 0 | 0 | 0 |  |
| `geometryProver` Geometry | math | standard | 16 | 0 | 0 | 0 | 0 | 0 |  |
| `geometryWorld` Geometry World | math | standard | 0 | 0 | 0 | 0 | 2 | 0 | no-interactive-controls x1, placeholder-render x1 |
| `gisStudio` GIS Studio | geo | standard | 36 | 15 | 0 | 0 | 0 | 0 |  |
| `graphCalc` Graphing Calculator | math | standard | 42 | 9 | 1 | 0 | 0 | 0 |  |
| `heatLab` Heat & Thermodynamics Lab | science | standard | 344 | 73 | 9 | 0 | 0 | 0 |  |
| `inequality` Inequality Grapher | math | standard | 49 | 9 | 0 | 0 | 0 | 0 |  |
| `kitchenLab` Kitchen Lab | applied | standard | 19 | 0 | 0 | 0 | 0 | 0 |  |
| `lawNavigator` Education Law Navigator | applied | standard | 1 | 0 | 0 | 0 | 0 | 0 |  |
| `learningLab` Learning Lab | life-skills | standard | 28 | 0 | 0 | 0 | 0 | 0 |  |
| `lifeSkills` Life Skills Lab | Life Skills | standard | 126 | 4 | 0 | 0 | 0 | 0 |  |
| `llmLiteracy` AI Literacy Lab | technology | standard | 12 | 0 | 0 | 0 | 0 | 0 |  |
| `logicLab` Logic Lab | math | standard | 64 | 1 | 0 | 0 | 0 | 0 |  |
| `lumen` Lumen | data | standard | 5 | 0 | 0 | 0 | 0 | 0 |  |
| `machineLab` Machine Lab | engineering | standard | 109 | 42 | 0 | 0 | 0 | 0 |  |
| `magnetism` Magnetism Lab | science | standard | 47 | 5 | 0 | 0 | 0 | 0 |  |
| `microbiology` Microbiology Lab | science | standard | 30 | 7 | 0 | 0 | 0 | 0 |  |
| `migration` Animal Migration Lab | science | standard | 24 | 1 | 0 | 0 | 0 | 1 | horizontal-overflow-risk x1 |
| `molecule` Molecule Lab | science | standard | 56 | 1 | 0 | 0 | 0 | 0 |  |
| `moleculeShelf` Molecule Shelf | chemistry | standard | 3 | 0 | 0 | 0 | 0 | 0 |  |
| `moneyMath` Money Math | math | standard | 31 | 2 | 0 | 0 | 0 | 0 |  |
| `moonMission` Moon Mission | science | standard | 24 | 5 | 1 | 0 | 0 | 0 |  |
| `multtable` Multiplication Table | math | standard | 38 | 5 | 1 | 0 | 0 | 0 |  |
| `musicSynth` Music Synthesizer | creative | standard | 113 | 22 | 2 | 0 | 0 | 0 |  |
| `nuclearLab` Nuclear & Radiation Lab | science | standard | 21 | 0 | 0 | 0 | 0 | 0 |  |
| `numberline` Number Line | math | standard | 35 | 2 | 0 | 0 | 0 | 0 |  |
| `nutritionLab` NutritionLab — Nutrition Science | biology | standard | 24 | 0 | 0 | 0 | 0 | 0 |  |
| `openBim` OpenBIM Companion | engineering | standard | 9 | 3 | 0 | 0 | 0 | 0 |  |
| `opticsLab` Optics Lab | science | standard | 117 | 0 | 0 | 0 | 0 | 0 |  |
| `oratory` Oratory Lab | science | standard | 15 | 0 | 4 | 0 | 0 | 0 |  |
| `organismId` Taxonomy Explorer | science | standard | 70 | 2 | 1 | 0 | 0 | 0 |  |
| `paperTrail` PaperTrail: Official Documents | applied | standard | 18 | 0 | 0 | 0 | 0 | 0 |  |
| `parentingLab` Science of Parenting Lab | science | standard | 10 | 0 | 0 | 0 | 0 | 0 |  |
| `particleLab3d` Particle Lab 3D | science | standard | 188 | 59 | 1 | 0 | 0 | 0 |  |
| `perceptionLab` Perception Lab | science | standard | 39 | 11 | 0 | 0 | 0 | 0 |  |
| `petsLab` Science of Pets Lab | life-earth-science | standard | 39 | 1 | 0 | 0 | 0 | 0 |  |
| `physics` Physics Simulator | science | standard | 61 | 7 | 1 | 0 | 0 | 0 |  |
| `plateTectonics` Plate Tectonics | science | standard | 19 | 1 | 0 | 0 | 0 | 0 |  |
| `playlab` PlayLab | science | standard | 45 | 6 | 1 | 0 | 0 | 0 |  |
| `printLab` Print Lab | engineering | standard | 24 | 3 | 1 | 0 | 0 | 0 |  |
| `printingPress` PrintingPress | history-engineering | standard | 30 | 1 | 0 | 0 | 0 | 0 |  |
| `probability` Probability Lab | math | standard | 39 | 7 | 0 | 0 | 0 | 0 |  |
| `protractor` Angle Explorer | math | standard | 32 | 3 | 0 | 0 | 0 | 0 |  |
| `punnett` Punnett Square Lab | science | standard | 38 | 2 | 0 | 0 | 0 | 0 |  |
| `raptorHunt` Raptor Hunt: Predator Physics + Biology | science | standard | 71 | 1 | 0 | 0 | 0 | 1 | horizontal-overflow-risk x1 |
| `ratioLab` Ratios, Rates & Proportions Lab | math | standard | 37 | 9 | 1 | 0 | 0 | 0 |  |
| `renewablesLab` Renewables Lab | physics-chemistry | standard | 12 | 0 | 0 | 0 | 0 | 0 |  |
| `roadReady` RoadReady: Driver's Ed & Auto Science | life-skills | standard | 90 | 9 | 0 | 0 | 0 | 0 |  |
| `rockCycle` Rock Cycle | science | standard | 1 | 0 | 0 | 0 | 0 | 0 |  |
| `rocks` Rocks & Minerals Explorer | science | standard | 28 | 1 | 1 | 0 | 0 | 0 |  |
| `scaleExplorer` Scale Explorer | science | standard | 280 | 24 | 2 | 0 | 0 | 0 |  |
| `schoolBehaviorToolkit` School Behavior Toolkit | science | standard | 18 | 0 | 0 | 0 | 0 | 0 |  |
| `semiconductor` Semiconductor Lab | science | standard | 34 | 9 | 1 | 0 | 0 | 0 |  |
| `simShelf` Sim Shelf | science | standard | 4 | 0 | 0 | 0 | 0 | 0 |  |
| `singing` Singing Lab | art | standard | 39 | 3 | 2 | 0 | 0 | 0 |  |
| `skatelab` Skate Lab | science | standard | 59 | 33 | 1 | 0 | 0 | 0 |  |
| `solarSystem` Solar System Explorer | science | standard | 65 | 2 | 1 | 0 | 0 | 0 |  |
| `sourcebook` Sourcebook | creative | standard | 119 | 14 | 0 | 0 | 0 | 0 |  |
| `spaceColony` Kepler Colony | strategy | standard | 44 | 8 | 1 | 0 | 0 | 1 | horizontal-overflow-risk x1 |
| `spaceExplorer` Space Explorer | Simulations | standard | 6 | 3 | 0 | 0 | 0 | 0 |  |
| `spaceStation` Space Station | science | standard | 167 | 29 | 1 | 0 | 0 | 0 |  |
| `statsLab` Statistics Lab | math | standard | 25 | 0 | 0 | 0 | 0 | 0 |  |
| `stewardshipHub` Environmental Stewardship Campaigns | science | standard | 2 | 0 | 0 | 0 | 0 | 0 |  |
| `swimLab` SwimLab | life-skills | standard | 26 | 0 | 0 | 0 | 0 | 0 |  |
| `throwlab` ThrowLab | science | standard | 65 | 8 | 1 | 0 | 0 | 0 |  |
| `timeSchedule` Time & Schedule Lab | math | standard | 20 | 3 | 0 | 0 | 0 | 0 |  |
| `timelineStudio` Timeline Studio | history | standard | 3 | 2 | 0 | 0 | 0 | 0 |  |
| `titrationLab` Titration Lab | science | standard | 9 | 0 | 0 | 0 | 0 | 0 |  |
| `trajectoryComputing` Trajectory Computing Lab | coding | standard | 10 | 5 | 0 | 0 | 0 | 0 |  |
| `treeLab` Tree Life Lab | Life Science | standard | 47 | 11 | 0 | 0 | 0 | 0 |  |
| `typingPractice` Typing Practice | life-skills | standard | 54 | 2 | 0 | 0 | 0 | 0 |  |
| `unitConvert` Unit Converter | math | standard | 33 | 7 | 0 | 0 | 0 | 0 |  |
| `universe` Universe Explorer | science | standard | 188 | 19 | 2 | 0 | 0 | 0 |  |
| `volume` 3D Volume Explorer | math | standard | 51 | 8 | 2 | 0 | 0 | 0 |  |
| `waterCycle` Water Cycle | science | standard | 59 | 6 | 1 | 0 | 0 | 0 |  |
| `wave` Wave Simulator | science | standard | 63 | 10 | 1 | 0 | 0 | 0 |  |
| `weatherSystems` Weather Systems & Forecasting | science | standard | 57 | 10 | 1 | 0 | 0 | 0 |  |
| `weldLab` WeldLab — Welding & Metal Joining | engineering | standard | 40 | 2 | 0 | 0 | 0 | 0 |  |
| `wheelAndFire` Wheel & Fire: Pottery Lab | creative | standard | 31 | 13 | 0 | 0 | 0 | 0 |  |
| `worldBuilder` WriteCraft | creative | standard | 20 | 10 | 0 | 0 | 0 | 0 |  |
| `zoomGallery` Zoom Gallery | science | standard | 23 | 2 | 0 | 0 | 0 | 0 |  |

## Notes

- The audit renders the default first screen for every registered plugin tool. It does not click through every tab/state.
- Tools that self-initialize state on first render are replayed (up to 5 passes) until state settles, so the real screen is audited instead of their "Loading..." placeholder.
- `placeholder-render` and `no-interactive-controls` mean the audit never reached the real UI. Treat those tools as unaudited, not as clean.
- Canvas and field findings are intentionally tool-level: the STEM host has fallback labeling, but tool-authored names are still more precise and resilient.
- Use `node dev-tools/check_stem_a11y.cjs --gate` if you want high-confidence errors to fail automation.

