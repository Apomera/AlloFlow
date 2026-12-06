'use strict';

// Study Layers for NCEES FE Engineering (`ncees-fe-engineering-foundation-pilot`):
// 4 quickReference, 30 glossary, 6 playbooks, 4 unique unscored FE applied workshops,
// 20 source-reviewed-editorial-pass flashcards (back >= 80c), 4 memoryAids,
// 20 topicDiagnosticRoutes, 10 studySessionPlans, 4 spacedReviewPlans,
// 4 unitReviewRoutes, 3 reviewLadders, 3 practiceForms.

const { NCEES_FE_UNITS, NCEES_FE_TOPICS } = require('./ncees_fe_engineering_blueprint.cjs');

function buildNceesFeStudyLayers({ items, chapters }) {
  const byTopic = (tid) => items.filter((it) => it.topicId === tid).map((it) => it.id);

  const quickReference = [
    {
      id: 'fe-qr-01',
      unitId: NCEES_FE_UNITS[0].id,
      title: 'D1 Quick Reference: Vectors, Calculus, ODEs, Matrices, Numerical Methods, Probability & Ethics',
      formulas: [
        'Dot Product: A . B = |A||B|cos(theta) (= 0 perp) · Cross Product: |A x B| = |A||B|sin(theta) (= 0 parallel)',
        '2D Point-to-Line Dist: |Ax1 + By1 + C| / sqrt(A^2 + B^2) · L\'Hopital (0/0, inf/inf): lim f(x)/g(x) = lim f\'(x)/g\'(x)',
        '2nd-Order ODE: ar^2 + br + c = 0 (b^2 = 4ac -> (C1 + C2*t)e^(rt)) · Eigenvalues: Sum = Trace(A), Prod = det(A)',
        'Newton-Raphson: x_(n+1) = x_n - f(x_n)/f\'(x_n) · Simpson 1/3 (even n): (h/3)[y0 + 4y1 + 2y2 + ... + yn]',
        'Binomial: C(n,k)p^k(1-p)^(n-k) · Poisson: (lam^k * e^-lam)/k! · CI: x_bar +/- z*(sigma/sqrt(n)) · R^2 = r^2',
      ],
      decisionRules: [
        'Verify 0/0 or inf/inf before applying L\'Hopital\'s Rule, and differentiate numerator and denominator separately (never quotient rule).',
        'Use combinations C(n, r) when selection order is irrelevant and permutations P(n, r) when rank or sequence matters.',
        'In NCEES Ethics, Public Health, Safety & Welfare ALWAYS override employer wishes, client confidentiality, and project schedules.',
      ],
      cautions: [
        'Never apply Simpson\'s 1/3 Rule to an odd number of subintervals, and never invert a matrix whose determinant equals zero.',
        'A PE seal may be affixed ONLY to work personally prepared or executed under direct supervisory responsible charge—never plan-stamped.',
      ],
    },
    {
      id: 'fe-qr-02',
      unitId: NCEES_FE_UNITS[1].id,
      title: 'D2 Quick Reference: Engineering Econ, Statics, Inertia, Dynamics & Mechanics of Materials',
      formulas: [
        'TVM: F = P(1+i)^n · Capitalized Cost = P0 + A/i · Fisher: (1+i_f) = (1+i_r)(1+f) · Q_BE = FC/(P - VC)',
        'Depreciation: Straight-Line = (C - S)/n · MACRS = Statutory % * C (zero salvage deduction!)',
        'Inertia: I_rect = bh^3/12 · Parallel-Axis: I = I_c + A*d^2 · Radius of Gyration: k = sqrt(I/A) · Polar J = I_x + I_y',
        'Axial & Torsion: delta = PL/(AE) + alpha*L*dT · G = E/[2(1+nu)] · tau = Tc/J · phi = TL/(JG) (circular only)',
        'Bending, Buckling & Mohr: sigma = My/I · P_cr = pi^2*E*I_min/(KL)^2 · sigma_1,2 = (sx+sy)/2 +/- sqrt[((sx-sy)/2)^2 + txy^2]',
      ],
      decisionRules: [
        'Compare alternatives with unequal service lives via Equivalent Uniform Annual Cost (EUAC) or Least Common Multiple (LCM) Present Worth.',
        'Always verify static friction inequality F <= mu_s * N before assuming impending slip, and anchor Parallel-Axis strictly at I_c.',
        'Evaluate Euler column buckling strictly about the weak axis I_min using K = 1.0 (pin-pin), 0.5 (fix-fix), 0.7 (fix-pin), or 2.0 (cantilever).',
      ],
      cautions: [
        'Never subtract salvage value from initial cost basis before applying IRS MACRS percentage tables.',
        'Never apply circular torsion tau = Tc/J to rectangular bars, and remember principal planes have exactly zero shear stress.',
      ],
    },
    {
      id: 'fe-qr-03',
      unitId: NCEES_FE_UNITS[2].id,
      title: 'D3 Quick Reference: Fluid Statics/Dynamics, Pipe/Open Channels, Thermodynamics & Heat Transfer',
      formulas: [
        'Hydrostatics: P = P0 + rho*g*h · Submerged Gate: F_R = gamma*h_c*A at y_p = y_c + I_xc/(y_c*A) · F_B = rho_f*g*V_disp',
        'Flow & Pipes: Q = Av · Re = vD/nu (lam < 2100 -> f = 64/Re) · Darcy-Weisbach: h_f = f(L/D)(v^2/2g) · Pump P = gamma*Q*H / eta',
        'Open Channels: R_h = A/P_w (solid walls only) · Manning SI: v = (1/n)R_h^(2/3)S^(1/2) · Froude: Fr = v/sqrt(gy)',
        'Thermo: PV = nRT (abs P & K!) · Closed Q - W = dU · Open Turbine W_dot = m_dot(h1 - h2) · Carnot eta = 1 - T_C/T_H',
        'Heat Transfer: Fourier q = kA*dT/L · Convection q = hA(Ts - Tinf) · Radiation q = eps*sigma*A*(Ts^4 - Tsurr^4) · LMTD = (dT1-dT2)/ln(dT1/dT2)',
      ],
      decisionRules: [
        'Divide hydraulic power by efficiency eta for pumps (input > fluid power) and multiply by eta for turbines (output < fluid power).',
        'Convert Celsius to Kelvin (+273.15) or Fahrenheit to Rankine (+459.67) BEFORE every Ideal Gas, Carnot, COP, and Radiation calculation.',
        'Sum series thermal resistances R_tot = L/(kA) + 1/(hA) rather than averaging thermal conductivities k across composite walls.',
      ],
      cautions: [
        'Never include the open air-water top surface in open-channel wetted perimeter P_w when calculating hydraulic radius R_h.',
        'Never write (T_s - T_surr)^4 in Stefan-Boltzmann radiation—always raise each Kelvin temperature to the fourth power first: (T_s^4 - T_surr^4).',
      ],
    },
    {
      id: 'fe-qr-04',
      unitId: NCEES_FE_UNITS[3].id,
      title: 'D4 Quick Reference: DC/AC Circuits, Materials Science, Surveying/Geotech/Structures & Environmental Core',
      formulas: [
        'DC Circuits: V_div = Vs*R2/(R1+R2) · I_div = Is*R1/(R1+R2) · Max Power (R_L = R_th): P_max = V_th^2 / (4*R_th)',
        'AC & 3-Phase: tau_RC = RC · tau_RL = L/R · |Z| = sqrt(R^2 + (XL - XC)^2) · PF = R/|Z| · P_3ph = sqrt(3)*V_L*I_L*PF',
        'Materials: BCC (2 atoms, APF 0.68) · FCC (4 atoms, APF 0.74) · Lever Rule: f_S = (C_L - C_0)/(C_L - C_S)',
        'Surveying & Geotech: HI = BM + BS, Elev = HI - FS · Curve L = R*Delta(rad), PT = PC + L · Effective Stress sigma\' = sigma - u',
        'Environmental: C_mix = (Q1C1+Q2C2)/(Q1+Q2) · BOD_t = BOD_u*(1 - e^-kt) · Clarifier SOR v0 = Q/A_surf · pH = -log[H+]',
      ],
      decisionRules: [
        'To find R_th with only independent sources, SHORT voltage sources and OPEN current sources; at DC steady state, capacitors are open and inductors are shorted.',
        'Use the OPPOSITE tie-line arm in the binary Lever Rule and apply sacrificial anodes (more negative electrode potential) to protect steel cathodes.',
        'Advance horizontal curve stationing strictly along the arc (PT = PC + L) and compute clarifier overflow rate using horizontal plan surface area.',
      ],
      cautions: [
        'Do not confuse BOD exerted BOD_u*(1 - e^-kt) with BOD remaining BOD_u*e^-kt, or multiply line-to-line three-phase power by 3 instead of sqrt(3).',
        'Remember RL time constant is L / R (not L * R), and capacitors add in parallel while combining reciprocally in series.',
      ],
    },
  ];

  const glossary = [
    { term: 'Dot Product vs. Cross Product', definition: 'Vector products where scalar A . B = |A||B|cos(theta) tests orthogonality (= 0), while vector A x B has magnitude |A||B|sin(theta), is normal to both inputs, and vanishes for parallel vectors.', unitId: NCEES_FE_UNITS[0].id },
    { term: 'L\'Hopital\'s Rule', definition: 'Calculus limit rule evaluating strictly indeterminate forms 0/0 or infinity/infinity by taking the ratio of independent derivatives lim f\'(x)/g\'(x).', unitId: NCEES_FE_UNITS[0].id },
    { term: 'Critically Damped ODE', definition: 'Second-order linear differential equation case where discriminant b^2 - 4ac = 0 yields repeated real roots and solution (C1 + C2*t)e^(rt), returning fastest without oscillation.', unitId: NCEES_FE_UNITS[0].id },
    { term: 'Eigenvalues & Trace-Determinant Check', definition: 'Scalars lambda satisfying det(A - lambda*I) = 0 for a square matrix A, whose sum always equals the diagonal trace of A and whose product equals det(A).', unitId: NCEES_FE_UNITS[0].id },
    { term: 'Newton-Raphson Method', definition: 'Iterative numerical root finder x_(n+1) = x_n - f(x_n)/f\'(x_n) achieving quadratic convergence via successive tangent-line intersections.', unitId: NCEES_FE_UNITS[0].id },
    { term: 'Poisson Distribution', definition: 'Discrete probability distribution P(X = k) = (lambda^k * e^-lambda)/k! modeling independent rare event counts over fixed intervals with mean and variance both equal to lambda.', unitId: NCEES_FE_UNITS[0].id },
    { term: 'Responsible Charge & Plan Stamping', definition: 'NCEES licensure standard requiring direct personal supervision and technical control before a PE affixes a seal; stamping external unsupervised work is unlawful plan stamping.', unitId: NCEES_FE_UNITS[0].id },
    { term: 'Capitalized Cost', definition: 'Present worth of an engineering infrastructure project assumed to operate perpetually (infinite life), calculated as Initial Cost P_0 plus Annual Cost A divided by MARR i.', unitId: NCEES_FE_UNITS[1].id },
    { term: 'MACRS Depreciation', definition: 'IRS Modified Accelerated Cost Recovery System multiplying unadjusted initial cost basis by statutory class-life percentages using a half-year convention with zero salvage deduction.', unitId: NCEES_FE_UNITS[1].id },
    { term: 'Zero-Force Truss Member', definition: 'Pin-jointed truss bar carrying zero axial force under a specific loading, identified at unloaded two-bar non-collinear joints or the stem of an unloaded T-joint.', unitId: NCEES_FE_UNITS[1].id },
    { term: 'Parallel-Axis Theorem', definition: 'Area moment of inertia transfer rule I = I_c + A*d^2 shifting inertia from a shape\'s centroidal axis I_c to any parallel axis at perpendicular distance d.', unitId: NCEES_FE_UNITS[1].id },
    { term: 'Radius of Gyration', definition: 'Cross-sectional geometric property k = sqrt(I / A) expressing the equivalent distance at which total area would sit to maintain inertia I, defining column slenderness KL/k.', unitId: NCEES_FE_UNITS[1].id },
    { term: 'Coefficient of Restitution', definition: 'Impact ratio e = (v_B2 - v_A2)/(v_A1 - v_B1) measuring relative separation over approach velocity, ranging from e = 0 (perfectly plastic) to e = 1 (perfectly elastic).', unitId: NCEES_FE_UNITS[1].id },
    { term: 'Euler Critical Buckling Load', definition: 'Elastic instability load P_cr = pi^2*E*I_min / (K*L)^2 at which a slender compression column deflects laterally about its weak axis based on end-fixity factor K.', unitId: NCEES_FE_UNITS[1].id },
    { term: 'Mohr\'s Circle', definition: 'Graphical representation of 2D plane stress locating average stress center (sx+sy)/2, maximum in-plane shear radius R, and zero-shear principal stresses sigma_1,2 = sigma_avg +/- R.', unitId: NCEES_FE_UNITS[1].id },
    { term: 'Center of Pressure', definition: 'Point of application y_p = y_c + I_xc/(y_c*A) of resultant hydrostatic force on a submerged plane gate, always located deeper than the geometric centroid y_c.', unitId: NCEES_FE_UNITS[2].id },
    { term: 'Reynolds Number & Laminar Friction', definition: 'Dimensionless inertia-to-viscous ratio Re = vD/nu classifying internal pipe flow as laminar (< 2,100, where f = 64/Re independent of roughness) or turbulent (> 4,000).', unitId: NCEES_FE_UNITS[2].id },
    { term: 'Darcy-Weisbach Equation', definition: 'Pipe friction head-loss relation h_f = f * (L/D) * (v^2 / (2g)) valid across both laminar and turbulent incompressible internal conduit flows.', unitId: NCEES_FE_UNITS[2].id },
    { term: 'Manning\'s Equation & Hydraulic Radius', definition: 'Uniform open-channel flow equation v = (1/n)*R_h^(2/3)*S^(1/2) (SI) using hydraulic radius R_h = Area / Wetted Perimeter excluding the free air-water surface.', unitId: NCEES_FE_UNITS[2].id },
    { term: 'Carnot Efficiency & COP', definition: 'Reversible Second-Law limits strictly in absolute Kelvin/Rankine: eta_max = 1 - T_C/T_H, refrigerator COP_R = T_C/(T_H - T_C), and heat pump COP_HP = COP_R + 1.', unitId: NCEES_FE_UNITS[2].id },
    { term: 'Steady-Flow Energy Equation (SFEE)', definition: 'Open-system First Law balance Q_dot - W_dot = m_dot*[(h2 - h1) + (v2^2 - v1^2)/2 + g(z2 - z1)] incorporating flow work inside specific enthalpy h.', unitId: NCEES_FE_UNITS[2].id },
    { term: 'Fourier\'s Law & Thermal Resistance', definition: 'Steady 1D conduction law q = kA*Delta T/L modeled via series/parallel thermal resistances R_plane = L/(kA), R_cyl = ln(r2/r1)/(2*pi*k*L), and R_conv = 1/(hA).', unitId: NCEES_FE_UNITS[2].id },
    { term: 'Stefan-Boltzmann Radiation Law', definition: 'Radiative heat transfer q = epsilon*sigma*A*(T_s^4 - T_surr^4) using sigma = 5.67e-8 W/(m^2*K^4) and absolute Kelvin temperatures individually raised to the fourth power.', unitId: NCEES_FE_UNITS[2].id },
    { term: 'Thevenin Equivalent & Max Power Transfer', definition: 'Linear two-terminal circuit reduction to V_th in series with R_th; maximum DC power P_max = V_th^2 / (4*R_th) delivers to a matched load R_L = R_th at 50% efficiency.', unitId: NCEES_FE_UNITS[3].id },
    { term: 'Power Factor & Three-Phase Power', definition: 'Ratio PF = cos(phi) = P/S = R/|Z| measuring active fraction of apparent power; balanced three-phase real power equals P = sqrt(3)*V_L*I_L*cos(phi), improved by shunt capacitors.', unitId: NCEES_FE_UNITS[3].id },
    { term: 'BCC, FCC & HCP Crystal Lattices', definition: 'Common metallic unit cells: BCC (2 atoms, APF 0.68, exhibits DBTT), FCC (4 atoms, APF 0.74, 12 slip systems, high ductility), and HCP (6 atoms, APF 0.74).', unitId: NCEES_FE_UNITS[3].id },
    { term: 'Binary Lever Rule', definition: 'Phase-diagram mass-fraction calculation dividing the opposite tie-line segment by total tie-line length: f_solid = (C_L - C_0)/(C_L - C_S).', unitId: NCEES_FE_UNITS[3].id },
    { term: 'Terzaghi Effective Stress', definition: 'Geotechnical strength principle sigma\' = sigma_total - u subtracting pore-water pressure u from total vertical overburden stress to isolate grain-to-grain contact stress.', unitId: NCEES_FE_UNITS[3].id },
    { term: 'First-Order BOD Decay', definition: 'Biochemical oxygen demand model BOD_t = BOD_u*(1 - e^(-kt)) quantifying oxygen exerted by microbial oxidation of organic wastewater pollutants over time t.', unitId: NCEES_FE_UNITS[3].id },
    { term: 'Surface Overflow Rate (SOR)', definition: 'Ideal Type-I sedimentation clarifier design parameter v_0 = Q / A_surface governing discrete settling removal strictly by horizontal plan area rather than tank depth.', unitId: NCEES_FE_UNITS[3].id },
  ];

  const misconceptionRemediationPlaybooks = [
    {
      id: 'fe-pb-01',
      unitId: NCEES_FE_UNITS[0].id,
      title: 'Eliminating Vector Zero-Test Swaps, L\'Hopital Misuse, Simpson Odd-Panel & NCEES Ethics Errors',
      misconception: 'Setting cross product to zero for perpendicularity, using quotient rule inside L\'Hopital\'s Rule, applying Simpson\'s 1/3 with odd panels, or ranking client secrecy above public safety.',
      remediationSteps: [
        'Anchor vector tests: A . B = 0 means perpendicular (cos 90 = 0), whereas A x B = 0 means parallel (sin 0 = 0); check the negative middle determinant sign in cross products.',
        'Verify 0/0 or inf/inf before L\'Hopital\'s Rule and differentiate top and bottom independently; verify an even panel count n before using Simpson\'s 1/3 weights (1, 4, 2, ..., 4, 1).',
        'On NCEES Ethics items, enforce the strict hierarchy: Public Health, Safety & Welfare first, followed by PE Responsible Charge for sealing and full conflict disclosure.',
      ],
      practiceItemIds: [...byTopic('1.1').slice(0, 3), ...byTopic('1.2').slice(0, 3), ...byTopic('1.3').slice(0, 2), ...byTopic('1.5').slice(0, 2)],
    },
    {
      id: 'fe-pb-02',
      unitId: NCEES_FE_UNITS[1].id,
      title: 'Fixing MACRS Salvage Deductions, Parallel-Axis Non-Centroid Shifts & Friction Inequality Traps',
      misconception: 'Subtracting salvage value in MACRS, applying Parallel-Axis between two non-centroidal axes directly, or forcing static friction equal to mu_s*N without checking slip.',
      remediationSteps: [
        'Apply IRS MACRS recovery percentages strictly to 100% of original asset cost basis C (never subtract salvage), and use EUAC whenever comparing alternatives with unequal lives.',
        'Always test whether applied tangential force exceeds mu_s*N before asserting sliding, and check unloaded truss T-joints and 2-bar corners for zero-force members first.',
        'Anchor every Parallel-Axis transfer I = I_c + A*d^2 at the shape\'s own centroidal inertia I_c, cubing the dimension perpendicular to the bending neutral axis.',
      ],
      practiceItemIds: [...byTopic('2.1').slice(0, 4), ...byTopic('2.2').slice(0, 3), ...byTopic('2.3').slice(0, 3)],
    },
    {
      id: 'fe-pb-03',
      unitId: NCEES_FE_UNITS[1].id,
      title: 'Clearing Rolling Kinetic Energy Omissions, Weak-Axis Euler Buckling & Mohr\'s Circle Sign Traps',
      misconception: 'Dropping rotational KE in rolling problems, buckling columns about I_max instead of I_min, or applying circular torsion Tc/J to rectangular beams.',
      remediationSteps: [
        'Match dynamics tools cleanly: Impulse-Momentum for force-time collisions (conserving momentum even when e = 0) and Work-Energy (including 0.5*I*omega^2) for rolling heights.',
        'Compute Euler buckling P_cr = pi^2*E*I_min / (K*L)^2 strictly around the smallest moment of inertia I_min with exact end-fixity K (0.5, 0.7, 1.0, or 2.0).',
        'Verify circular cross sections before using tau = Tc/J, and remember Mohr\'s Circle principal planes sit on the horizontal axis where shear stress equals exactly zero.',
      ],
      practiceItemIds: [...byTopic('2.4').slice(0, 5), ...byTopic('2.5').slice(0, 5)],
    },
    {
      id: 'fe-pb-04',
      unitId: NCEES_FE_UNITS[2].id,
      title: 'Preventing Gate Center-of-Pressure, Pump Efficiency Inversion & Open-Channel Wetted Perimeter Errors',
      misconception: 'Placing dam gate resultant at midpoint h/2, multiplying pump hydraulic power by eta, or adding the free air-water top width to open-channel wetted perimeter.',
      remediationSteps: [
        'Apply submerged gate force F_R = gamma*h_c*A at the deeper Center of Pressure y_p = y_c + I_xc/(y_c*A) (2h/3 for a vertical surface-reaching rectangle).',
        'Check physical sanity on fluid machines: a pump MUST draw MORE shaft power than fluid power (divide by eta), while a turbine MUST output LESS (multiply by eta).',
        'Exclude the air-water free surface when summing open-channel wetted perimeter P_w for R_h = A/P_w, and verify Manning constant 1.0 (SI) vs. 1.486 (US).',
      ],
      practiceItemIds: [...byTopic('3.1').slice(0, 3), ...byTopic('3.2').slice(0, 3), ...byTopic('3.3').slice(0, 4)],
    },
    {
      id: 'fe-pb-05',
      unitId: NCEES_FE_UNITS[2].id,
      title: 'Eliminating Celsius-in-Carnot Errors, Open-vs-Closed Enthalpy Mix-Ups & Radiation (T1-T2)^4 Mistakes',
      misconception: 'Plugging deg C into Carnot efficiency or PV = nRT, using internal energy u in open turbines, or computing radiative exchange via (T_s - T_surr)^4.',
      remediationSteps: [
        'Add 273.15 K (or 459.67 R) to every temperature before touching Ideal Gas PV = nRT, Carnot eta = 1 - T_C/T_H, Carnot COP, or Stefan-Boltzmann radiation.',
        'Separate Closed Systems (Q - W = Delta U using u) from Open Steady-Flow devices (SFEE using enthalpy h = u + Pv), and remember COP_HP = COP_R + 1.',
        'Sum series thermal resistances L/(kA) + 1/(hA) across composite walls, and always raise Kelvin temperatures individually to the fourth power (T_s^4 - T_surr^4) in radiation.',
      ],
      practiceItemIds: [...byTopic('3.4').slice(0, 5), ...byTopic('3.5').slice(0, 5)],
    },
    {
      id: 'fe-pb-06',
      unitId: NCEES_FE_UNITS[3].id,
      title: 'Fixing Thevenin Source Deactivation, RL Time Constants, Lever Rule Arms, Curve PT & BOD Exerted vs. Remaining',
      misconception: 'Shorting current sources for R_th, writing tau_RL = L*R, using PT = PI + T on curves, or confusing BOD exerted (1 - e^-kt) with BOD remaining (e^-kt).',
      remediationSteps: [
        'Deactivate independent sources properly (Voltage -> Short, Current -> Open), check tau_RL = L/R vs. tau_RC = RC, and verify sqrt(3) in balanced three-phase real power.',
        'Use the OPPOSITE tie-line segment in the binary Lever Rule and verify BCC (2, 0.68) vs. FCC (4, 0.74) atomic packing and sacrificial anode polarity.',
        'Compute horizontal curve stationing along the arc (PT = PC + L), subtract pore pressure u in effective stress, use plan area in clarifier SOR, and match (1 - e^-kt) to BOD exerted.',
      ],
      practiceItemIds: [...byTopic('4.1').slice(0, 2), ...byTopic('4.2').slice(0, 2), ...byTopic('4.3').slice(0, 2), ...byTopic('4.4').slice(0, 2), ...byTopic('4.5').slice(0, 2)],
    },
  ];

  const constructedResponseWorkshops = [
    {
      id: 'fe-ws-01-math-ode-stats-ethics',
      title: 'Workshop 1: Math, ODEs, Statistics & NCEES Ethics — Vectors, Eigenvalues, Confidence Intervals & Licensure Duty',
      chapterId: 'fe-ch-01',
      unitId: NCEES_FE_UNITS[0].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'A civil design engineer analyzes two intersecting structural cable vectors A = <1, 2, 3> and B = <4, 5, 6>, inspects a 2x2 dynamic stiffness matrix M = [[5, 2], [2, 5]], evaluates 25 concrete cylinder compression tests (sample mean = 50 MPa, known population sigma = 10 MPa) at 95% confidence, and discovers during peer review that an unlicensed drafter asks a licensed PE to stamp completed bridge-girder drawings the PE never supervised. Deliver a complete NCEES FE Domain 1 engineering analysis.',
      stimulus: 'Vectors: A=<1,2,3>, B=<4,5,6> | Matrix M=[[5,2],[2,5]] | Cylinders: n=25, mean=50 MPa, sigma=10 MPa (95% CI, z=1.96) | Ethics: Unsupervised bridge-girder plan stamping request.',
      taskParts: [
        'Compute the cross product A x B to find a normal vector to the cable plane and verify orthogonality to A using the dot product.',
        'Determine both eigenvalues of matrix M using the trace-determinant shortcut and construct the 95% two-sided confidence interval for true concrete strength.',
        'Cite the governing NCEES Model Rules on responsible charge and public safety to specify the PE\'s required ethical response to the stamping request.',
      ],
      planningFrame: [
        { step: '1. Vector Cross Product & Orthogonality Check', guidance: 'A x B = <(2*6 - 3*5), -(1*6 - 3*4), (1*5 - 2*4)> = <-3, 6, -3>. Verify orthogonality via dot product: <-3, 6, -3> . <1, 2, 3> = -3 + 12 - 9 = 0 (strictly perpendicular!).' },
        { step: '2. Matrix Eigenvalues & 95% Confidence Interval', guidance: 'Trace(M) = 5 + 5 = 10 and det(M) = 25 - 4 = 21 -> characteristic equation lam^2 - 10*lam + 21 = 0 -> eigenvalues lam_1 = 7 and lam_2 = 3. Standard error SE = 10 / sqrt(25) = 2.0 MPa -> 95% CI = 50 +/- 1.96(2.0) = [46.08, 53.92] MPa.' },
        { step: '3. NCEES Ethics & Responsible Charge Gate', guidance: 'Under NCEES Model Rules, a PE may seal ONLY documents personally prepared or created under direct personal supervision and responsible charge. Stamping unsupervised bridge drawings is unlawful "plan stamping" and endangers public health, safety, and welfare—the PE MUST refuse until full independent redesign/verification under responsible charge is performed.' },
      ],
      sampleOutline: [
        'Spatial Vector Geometry: Expanding the 3x3 cross-product determinant yields A x B = <-3, 6, -3>. Computing the dot product <-3, 6, -3> . <1, 2, 3> = -3 + 12 - 9 = 0 confirms exact orthogonality to the cable plane.',
        'Eigenvalues & Statistical Confidence: Matrix M has trace 10 and determinant 21, immediately giving eigenvalues 7 and 3 (since 7 + 3 = 10 and 7 * 3 = 21). For the n = 25 cylinder sample, SE = 10 / 5 = 2.0 MPa, yielding a 95% confidence interval of 50 +/- 3.92 MPa, or [46.08 MPa, 53.92 MPa].',
        'NCEES Ethical & Licensure Compliance: Affixing a PE seal to unsupervised third-party bridge plans violates the NCEES responsible-charge mandate ("plan stamping") and compromises the paramount duty to protect public safety. The PE must decline to seal the drawings unless they take full technical responsibility and re-verify all calculations independently.',
      ],
      commonPitfalls: [
        'Dropping the negative sign on the j-component of A x B (getting <-3, -6, -3> instead of <-3, 6, -3>).',
        'Dividing sigma = 10 by n = 25 instead of sqrt(25) = 5 when computing standard error, or assuming a quick desk review satisfies responsible charge.',
      ],
      successCriteria: [
        'Exact cross product <-3, 6, -3> and zero dot-product orthogonality proof are verified.',
        'Exact eigenvalues (7 and 3) and 95% confidence interval [46.08, 53.92] MPa are computed cleanly.',
        'Clear rejection of plan stamping citing NCEES responsible charge and public safety paramountcy is explicit.',
      ],
    },
    {
      id: 'fe-ws-02-econ-statics-mechanics',
      title: 'Workshop 2: Engineering Econ, Inertia & Mechanics of Materials — MACRS, Parallel-Axis, Euler Buckling & Mohr\'s Circle',
      chapterId: 'fe-ch-02',
      unitId: NCEES_FE_UNITS[1].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'A plant upgrades a structural press line: (1) A $50,000 hydraulic press ($5,000 expected salvage) falls into the 5-year MACRS property class (Year-1 statutory factor 20.0%); (2) A rectangular steel flange (A = 20 cm^2, centroidal I_c = 100 cm^4) sits 5 cm from the composite neutral axis; (3) A pinned-pinned steel column (K = 1.0, L = 4 m, E = 200 GPa, I_min = 1.0e-6 m^4) carries axial compression; and (4) A critical welded bracket experiences plane stress sigma_x = 80 MPa, sigma_y = 20 MPa, and tau_xy = 40 MPa. Complete the Domain 2 engineering evaluation.',
      stimulus: 'Press: C=$50k, Salv=$5k, 5-yr MACRS Yr1=20% | Flange: A=20 cm^2, I_c=100 cm^4, d=5 cm | Column: K=1, L=4 m, E=200 GPa, I=1e-6 m^4 | Stress: sx=80, sy=20, txy=40 MPa.',
      taskParts: [
        'Calculate Year-1 MACRS depreciation on the press and explain how the $5,000 estimated salvage value is treated under IRS MACRS rules.',
        'Compute the flange\'s shifted area moment of inertia via the Parallel-Axis Theorem and determine the pinned-pinned column\'s Euler critical buckling load in kN.',
        'Construct Mohr\'s Circle for the bracket stress element to find average stress, maximum in-plane shear stress, and both principal normal stresses (sigma_1, sigma_2).',
      ],
      planningFrame: [
        { step: '1. MACRS Depreciation Gate', guidance: 'MACRS ignores estimated salvage value completely and multiplies unadjusted basis by the statutory factor: D_1 = 0.20 * $50,000 = $10,000 (NOT 0.20 * $45,000 = $9,000!).' },
        { step: '2. Parallel-Axis Inertia & Euler Buckling', guidance: 'Parallel-Axis Theorem: I = I_c + A*d^2 = 100 + 20*(5^2) = 100 + 500 = 600 cm^4. Euler buckling load: P_cr = (pi^2 * E * I_min) / (K*L)^2 = (9.8696 * 200e9 * 1.0e-6) / (1.0 * 4)^2 = 1,973,921 / 16 = 123,370 N = 123.37 kN.' },
        { step: '3. Mohr\'s Circle Principal Stresses', guidance: 'Center sigma_avg = (80 + 20)/2 = 50 MPa. Radius R = tau_max = sqrt[((80 - 20)/2)^2 + 40^2] = sqrt(30^2 + 40^2) = 50 MPa. Principal stresses: sigma_1 = 50 + 50 = 100 MPa and sigma_2 = 50 - 50 = 0 MPa (acting on zero-shear planes!).' },
      ],
      sampleOutline: [
        'MACRS Tax Depreciation: Under IRS MACRS rules, estimated salvage value ($5,000) is strictly ignored and 100% of initial cost basis is recovered. Year-1 depreciation equals 20.0% * $50,000 = $10,000.',
        'Section Stiffness & Elastic Buckling: Applying the Parallel-Axis Theorem anchored at the centroidal axis gives I = 100 + 20(5^2) = 600 cm^4. For the pinned-pinned column (K = 1.0), Euler buckling capacity about the weak axis is P_cr = pi^2(200e9)(1e-6)/(4^2) = 123.37 kN.',
        'Mohr\'s Circle Combined Stress: The stress circle centers at sigma_avg = (80 + 20)/2 = 50 MPa with radius R = sqrt(30^2 + 40^2) = 50 MPa (maximum in-plane shear stress). The principal stresses are sigma_1 = 100 MPa and sigma_2 = 0 MPa, where shear stress equals zero.',
      ],
      commonPitfalls: [
        'Subtracting the $5,000 salvage value before multiplying by 20% ($9,000 instead of $10,000).',
        'Forgetting to square d = 5 cm in I = I_c + A*d^2 or omitting the factor of 1/2 inside (sigma_x - sigma_y)/2 in Mohr\'s Circle radius.',
      ],
      successCriteria: [
        'Exact Year-1 MACRS ($10,000) and zero-salvage rule explanation are verified.',
        'Exact shifted inertia (600 cm^4) and Euler critical buckling load (123.37 kN) are derived cleanly.',
        'Exact Mohr center (50 MPa), tau_max (50 MPa), and principal stresses (100 MPa, 0 MPa) are explicit.',
      ],
    },
    {
      id: 'fe-ws-03-fluids-thermo-heat',
      title: 'Workshop 3: Fluids, Thermodynamics & Heat Transfer — Darcy-Weisbach, Pump Power, Carnot & Composite Conduction',
      chapterId: 'fe-ch-03',
      unitId: NCEES_FE_UNITS[2].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'A thermal-fluids facility evaluates three plant subsystems: (1) A 100 m long horizontal water pipe (D = 0.20 m, f = 0.02, v = 3.0 m/s) fed by a centrifugal pump delivering Q = 0.05 m^3/s against 20 m total dynamic head at 80% pump efficiency; (2) A heat engine operating between a 526.85 C furnace (800 K) and a 26.85 C cooling tower (300 K), paired with an ideal Carnot refrigerator between 250 K and 300 K; and (3) A 0.20 m thick furnace steel wall (k = 40 W/m*K, A = 2 m^2) experiencing a 50 K temperature drop across its thickness. Prepare a complete Domain 3 technical brief.',
      stimulus: 'Pipe: L=100 m, D=0.20 m, f=0.02, v=3 m/s | Pump: Q=0.05 m^3/s, H=20 m, eta=0.80 | Thermo: Engine 800K/300K; Ref 250K/300K | Wall: k=40 W/mK, A=2 m^2, L=0.20 m, dT=50 K.',
      taskParts: [
        'Calculate the pipe\'s Darcy-Weisbach friction head loss h_f (m) and the required pump brake shaft power in kW.',
        'Determine the maximum Carnot thermal efficiency of the heat engine (%) and the maximum Carnot COP of the refrigerator (and corresponding heat pump COP).',
        'Compute the steady-state conductive heat transfer rate q (W) through the steel wall via Fourier\'s Law and state its plane thermal resistance R_cond (K/W).',
      ],
      planningFrame: [
        { step: '1. Darcy-Weisbach Head Loss & Pump Brake Power', guidance: 'h_f = f * (L/D) * (v^2 / 2g) = 0.02 * (100/0.20) * (9 / 19.62) = 10 * 0.4587 = 4.59 m. Pump shaft power = (gamma * Q * H) / eta = (9810 * 0.05 * 20) / 0.80 = 9,810 / 0.80 = 12,262.5 W = 12.26 kW (divide by eta!).' },
        { step: '2. Carnot Efficiency & Carnot COP', guidance: 'Temperatures are in Kelvin: eta_Carnot = 1 - (300 / 800) = 1 - 0.375 = 62.5%. Carnot refrigerator COP_R = 250 / (300 - 250) = 5.0; matching Carnot heat pump COP_HP = COP_R + 1 = 300 / 50 = 6.0.' },
        { step: '3. Fourier Conduction & Thermal Resistance', guidance: 'Fourier\'s Law: q = k * A * dT / L = (40 * 2 * 50) / 0.20 = 20,000 W (20 kW). Thermal resistance R_cond = L / (k * A) = 0.20 / (40 * 2) = 0.0025 K/W (verify q = dT / R = 50 / 0.0025 = 20,000 W).' },
      ],
      sampleOutline: [
        'Pipe Hydraulics & Pumping: Applying Darcy-Weisbach gives h_f = 0.02*(100/0.20)*(3^2 / 19.62) = 4.59 m of friction head loss. Delivering 0.05 m^3/s across 20 m head at 80% efficiency requires brake power P_shaft = (9.81 * 0.05 * 20) / 0.80 = 12.26 kW.',
        'Second-Law Carnot Bounds: Using absolute Kelvin temperatures, maximum heat engine thermal efficiency is 1 - 300/800 = 62.5%. For the 250 K / 300 K cooling unit, maximum Carnot refrigeration COP_R equals 250 / 50 = 5.0, while operating as a heat pump yields COP_HP = 5.0 + 1 = 6.0.',
        'Steady Planar Conduction: By Fourier\'s Law, q = (40 * 2 * 50) / 0.20 = 20,000 W (20 kW), corresponding to a planar conductive thermal resistance R_cond = L/(k*A) = 0.20 / 80 = 0.0025 K/W.',
      ],
      commonPitfalls: [
        'Multiplying fluid power by 0.80 (getting 7.85 kW) instead of dividing by 0.80 (12.26 kW) for pump brake input.',
        'Substituting Celsius temperatures (526.85 C and 26.85 C) into Carnot efficiency (yielding a completely erroneous 94.9% instead of 62.5%).',
      ],
      successCriteria: [
        'Exact Darcy-Weisbach loss (4.59 m) and pump shaft power (12.26 kW) are verified.',
        'Exact Carnot thermal efficiency (62.5%), COP_R (5.0), and COP_HP (6.0) in Kelvin are computed cleanly.',
        'Exact Fourier heat rate (20,000 W) and conductive resistance (0.0025 K/W) are explicit.',
      ],
    },
    {
      id: 'fe-ws-04-circuits-materials-civil-env',
      title: 'Workshop 4: Circuits, Materials, Civil & Environmental Core — 3-Phase Power, Lever Rule, Leveling & BOD/Clarifiers',
      chapterId: 'fe-ch-04',
      unitId: NCEES_FE_UNITS[3].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'A municipal water-treatment expansion integrates four cross-disciplinary checks: (1) A balanced 480 V three-phase pump motor draws 10 A line current at 0.85 lagging power factor alongside a DC control circuit (V_th = 12 V, R_th = 3 ohm); (2) A binary bronze casting (C_0 = 40% B) equilibrates between liquid C_L = 60% B and solid C_S = 20% B; (3) Site surveying shoots BS = 2.40 m onto Benchmark 100.00 m and FS = 1.10 m onto the clarifier pad, where saturated clay carries total stress 180 kPa and pore pressure 70 kPa; and (4) The clarifier treats Q = 2,400 m^3/day across 80 m^2 plan area while raw influent has BOD_u = 300 mg/L (k = 0.23 day^-1). Complete the Domain 4 engineering brief.',
      stimulus: '3-Ph: V_L=480V, I_L=10A, PF=0.85; DC V_th=12V, R_th=3 ohm | Alloy: C0=40%, CL=60%, CS=20% | Survey: BM=100, BS=2.4, FS=1.1; Geotech: s=180, u=70 kPa | Env: Q=2400 m^3/d, A=80 m^2, BODu=300, k=0.23/d.',
      taskParts: [
        'Compute the balanced three-phase real power consumed (kW) and the maximum DC power transferable from the 12 V / 3 ohm Thevenin control source (W).',
        'Use the binary Lever Rule to find solid mass fraction (%) and calculate the clarifier pad elevation (m) plus foundation effective stress (kPa).',
        'Determine the clarifier Surface Overflow Rate (m/day) and the wastewater\'s 5-day exerted BOD_5 (mg/L).',
      ],
      planningFrame: [
        { step: '1. Three-Phase & Thevenin Max Power', guidance: 'Three-phase real power: P_3ph = sqrt(3) * 480 * 10 * 0.85 = 7,066.8 W = 7.07 kW. Maximum DC load power occurs at R_L = R_th = 3 ohm: P_max = V_th^2 / (4 * R_th) = 144 / 12 = 12.0 W.' },
        { step: '2. Lever Rule, Leveling & Effective Stress', guidance: 'Lever Rule (opposite arm for solid): f_solid = (C_L - C_0) / (C_L - C_S) = (60 - 40) / (60 - 20) = 0.50 (50%). Differential Leveling: HI = 100.00 + 2.40 = 102.40 m -> Pad Elevation = 102.40 - 1.10 = 101.30 m. Terzaghi Effective Stress: sigma\' = 180 - 70 = 110 kPa.' },
        { step: '3. Clarifier SOR & 5-Day BOD', guidance: 'Surface Overflow Rate: v_0 = Q / A_surf = 2,400 / 80 = 30.0 m/day. First-order exerted BOD_5 = BOD_u * (1 - e^(-k*t)) = 300 * (1 - e^(-0.23 * 5)) = 300 * (1 - 0.3166) = 205.01 mg/L.' },
      ],
      sampleOutline: [
        'Electrical Power & Source Matching: The balanced 480 V motor consumes P_3ph = sqrt(3)(480)(10)(0.85) = 7.07 kW. Matching the DC control load to R_L = R_th = 3 ohm achieves maximum power transfer P_max = 12^2 / (4 * 3) = 12.0 W.',
        'Alloy Phase, Surveying & Geotech: By the Lever Rule, solid mass fraction is (60 - 40)/(60 - 20) = 50%. Differential leveling gives HI = 102.40 m and pad elevation 102.40 - 1.10 = 101.30 m, while Terzaghi\'s equation yields effective foundation stress 180 - 70 = 110 kPa.',
        'Clarifier Hydraulics & BOD Kinetics: Dividing flow by horizontal plan area gives Surface Overflow Rate v_0 = 2,400 / 80 = 30.0 m/day, and 5-day exerted oxygen demand equals BOD_5 = 300*(1 - e^(-1.15)) = 205.01 mg/L.',
      ],
      commonPitfalls: [
        'Omitting sqrt(3) in three-phase power (4.08 kW) or using V_th^2 / R_th (48 W) instead of V_th^2 / (4*R_th) (12 W) for matched DC load power.',
        'Calculating BOD remaining 300*e^(-1.15) = 94.99 mg/L instead of BOD exerted 300*(1 - e^(-1.15)) = 205.01 mg/L.',
      ],
      successCriteria: [
        'Exact three-phase power (7.07 kW) and DC maximum power transfer (12.0 W) are verified.',
        'Exact Lever Rule solid fraction (50%), leveled pad elevation (101.30 m), and effective stress (110 kPa) are derived cleanly.',
        'Exact clarifier SOR (30.0 m/day) and exerted BOD_5 (205.01 mg/L) are explicit.',
      ],
    },
  ];

  const flashcards = [
    { id: 'fe-fc-01', unitId: NCEES_FE_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Contrast dot product and cross product zero-tests, plus the 2D point-to-line distance formula.', back: 'Dot product A . B = |A||B|cos(theta) outputs a scalar and equals 0 for perpendicular vectors. Cross product |A x B| = |A||B|sin(theta) outputs a normal vector, is anti-commutative, and equals 0 for parallel vectors. 2D distance from (x1,y1) to Ax+By+C=0 is |Ax1+By1+C|/sqrt(A^2+B^2).' },
    { id: 'fe-fc-02', unitId: NCEES_FE_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State L\'Hopital\'s Rule prerequisites, the second-derivative optimization test, and planar centroid integrals.', back: 'L\'Hopital\'s Rule applies strictly to 0/0 or inf/inf limits via lim f\'(x)/g\'(x) (never quotient rule). At f\'(x)=0, f\'\'(x)>0 gives a local min and f\'\'(x)<0 gives a local max. Area centroids equal x_bar = int(x*y dx)/A and y_bar = int(0.5*y^2 dx)/A.' },
    { id: 'fe-fc-03', unitId: NCEES_FE_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Classify 2nd-order ODE damping roots, state eigenvalue trace/det shortcuts, and recite Newton-Raphson & Simpson 1/3.', back: 'For ar^2+br+c=0: b^2>4ac overdamped, b^2=4ac critically damped (C1+C2*t)e^(rt), b^2<4ac underdamped. Eigenvalues sum to Trace(A) and multiply to det(A). Newton-Raphson: x1 = x0 - f(x0)/f\'(x0). Simpson\'s 1/3 requires an EVEN number of panels with weights 1,4,2,4,...,1.' },
    { id: 'fe-fc-04', unitId: NCEES_FE_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Recite Binomial, Poisson, Z-score confidence interval, and simple linear regression R-squared formulas.', back: 'Binomial: C(n,k)p^k(1-p)^(n-k) with mean np and var np(1-p). Poisson: (lam^k * e^-lam)/k! with mean = var = lam. Two-sided CI = x_bar +/- z*(sigma/sqrt(n)) (use t with df = n-1 if sigma unknown). In simple linear regression, R^2 = r^2.' },
    { id: 'fe-fc-05', unitId: NCEES_FE_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Summarize NCEES paramount ethical duty, PE responsible charge sealing, conflict disclosure, and IP types.', back: 'Public health, safety, and welfare override employer, schedule, and client secrecy. PEs may practice only within competence and seal ONLY work under direct responsible charge (plan stamping is unlawful). Disclose all conflicts promptly. Patent protects inventions; copyright protects fixed works.' },
    { id: 'fe-fc-06', unitId: NCEES_FE_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State Capitalized Cost, Fisher inflation rate, Breakeven volume, and Straight-Line vs. MACRS depreciation.', back: 'Capitalized Cost (infinite life) = P0 + A/i. Fisher market rate: (1+i_f) = (1+i_r)(1+f). Breakeven Q_BE = FC/(P - VC). Straight-Line deducts (C - S)/n annually, whereas IRS MACRS multiplies unadjusted cost C by statutory percentages with ZERO salvage deduction.' },
    { id: 'fe-fc-07', unitId: NCEES_FE_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Outline 2D support reactions, Coulomb static friction bounds, and the two zero-force truss member rules.', back: 'Roller = 1 reaction, Pin = 2 reactions, Fixed = 3 (Fx, Fy, M). Static friction satisfies F <= mu_s*N (impending slip at tan(theta) = mu_s). Zero-force bars appear at any unloaded 2-bar non-collinear joint or as the angled stem at an unloaded 3-bar T-joint.' },
    { id: 'fe-fc-08', unitId: NCEES_FE_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Write rectangular/circular moments of inertia, the Parallel-Axis Theorem, polar J, and Radius of Gyration.', back: 'Rectangle: I_xc = bh^3/12 (cube perpendicular height!), I_base = bh^3/3. Circle: I_c = pi*r^4/4 and polar J = pi*r^4/2. Parallel-Axis I = I_c + A*d^2 MUST be anchored at centroidal I_c (the minimum). Radius of gyration k = sqrt(I/A).' },
    { id: 'fe-fc-09', unitId: NCEES_FE_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Compare Work-Energy vs. Impulse-Momentum, curvilinear acceleration components, and restitution e.', back: 'Work-Energy (T1 + V1 + U_nc = T2 + V2, including 0.5*I*omega^2 for rolling) solves force-distance problems; Impulse-Momentum (F*dt = m*dv) solves impacts. Curvilinear: a_t = dv/dt, a_n = v^2/rho. Linear momentum is conserved in all isolated impacts, while KE is conserved only when e = 1.' },
    { id: 'fe-fc-10', unitId: NCEES_FE_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Recite axial elongation, isotropic G, circular torsion, bending, Euler buckling (K factors), and Mohr\'s Circle.', back: 'Axial: delta = PL/(AE) + alpha*L*dT; G = E/[2(1+nu)]. Torsion (circular): tau = Tc/J, phi = TL/(JG). Bending: sigma = My/I. Euler buckling: P_cr = pi^2*E*I_min/(KL)^2 (K: pin-pin 1, fix-fix 0.5, fix-pin 0.7, cantilever 2). Mohr principal stresses: (sx+sy)/2 +/- R with zero shear.' },
    { id: 'fe-fc-11', unitId: NCEES_FE_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State hydrostatic pressure, submerged gate force and center of pressure, and Archimedes\' buoyancy principle.', back: 'P = P0 + rho*g*h (walk manometers + down, - up). Submerged gate resultant F_R = gamma*h_c*A acts at deeper Center of Pressure y_p = y_c + I_xc/(y_c*A) (2h/3 for vertical surface rectangle). Buoyant force F_B = rho_fluid * g * V_displaced.' },
    { id: 'fe-fc-12', unitId: NCEES_FE_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Recite continuity, Bernoulli\'s equation assumptions, Pitot velocity, Torricelli speed, and jet momentum force.', back: 'Continuity Q = A1*v1 = A2*v2 (v scales as (D1/D2)^2). Bernoulli P/gamma + v^2/(2g) + z = const requires steady, inviscid, incompressible flow with no shaft work. Torricelli v = sqrt(2gh); Pitot v = sqrt(2*dP/rho). Jet force F_fluid = rho*Q*(v_out - v_in) (2*rho*Q*v on 180-deg U-turn).' },
    { id: 'fe-fc-13', unitId: NCEES_FE_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Summarize Reynolds regimes, Darcy-Weisbach loss, Pump vs. Turbine efficiency, Manning\'s equation, and Froude number.', back: 'Re = vD/nu (<2100 laminar -> f = 64/Re regardless of roughness; >4000 turbulent). h_f = f(L/D)(v^2/2g). Pump shaft P = gamma*Q*H / eta; Turbine P = gamma*Q*H * eta. Manning SI: v = (1/n)R_h^(2/3)S^(1/2) (R_h = A/P_w excluding air surface). Fr = v/sqrt(gy) (<1 subcritical).' },
    { id: 'fe-fc-14', unitId: NCEES_FE_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State Ideal Gas Law units, Closed vs. Open First Law, Carnot efficiency, COP_R/COP_HP, and Brayton/Otto efficiency.', back: 'PV = nRT requires ABSOLUTE pressure and Kelvin/Rankine! Closed: Q - W = dU; Open adiabatic turbine: W_dot = m_dot(h1 - h2). Carnot eta = 1 - T_C/T_H; COP_R = T_C/(T_H - T_C); COP_HP = COP_R + 1. Brayton: 1 - r_p^(-(k-1)/k); Otto: 1 - r_c^(1-k).' },
    { id: 'fe-fc-15', unitId: NCEES_FE_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Write Fourier\'s Law, plane/cylindrical thermal resistances, Newton convection, LMTD, and Stefan-Boltzmann radiation.', back: 'Fourier: q = kA*dT/L with R_plane = L/(kA) and R_cyl = ln(r2/r1)/(2*pi*k*L); sum resistances in series. Convection: q = hA(Ts - Tinf), R_conv = 1/(hA). HX: q = U*A*LMTD where LMTD = (dT1-dT2)/ln(dT1/dT2). Radiation: q = eps*sigma*A*(Ts^4 - Tsurr^4) strictly in Kelvin!' },
    { id: 'fe-fc-16', unitId: NCEES_FE_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State Voltage/Current dividers, Thevenin source turn-off rules, DC Max Power Transfer, and DC capacitor/inductor states.', back: 'Voltage divider: V2 = Vs*R2/(R1+R2); Current divider: I2 = Is*R1/(R1+R2) (opposite resistor!). For R_th, SHORT independent voltage sources and OPEN current sources. Max DC power at R_L = R_th equals V_th^2 / (4*R_th). At DC steady state, capacitors = open, inductors = short.' },
    { id: 'fe-fc-17', unitId: NCEES_FE_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Write RC/RL time constants, AC impedance, resonance, Power Factor correction, and balanced Three-Phase Power.', back: 'tau_RC = R*C; tau_RL = L/R. |Z| = sqrt(R^2 + (XL - XC)^2) with XL = 2*pi*f*L and XC = 1/(2*pi*f*C); series resonance f0 = 1/[2*pi*sqrt(LC)]. PF = R/|Z| = P/S; shunt capacitors correct lagging inductive PF. Three-phase: P = sqrt(3)*V_L*I_L*PF (Wye: V_L=sqrt(3)V_p; Delta: I_L=sqrt(3)I_p).' },
    { id: 'fe-fc-18', unitId: NCEES_FE_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Compare BCC/FCC/HCP cells, Lever Rule, steel heat treatments (Quench/Temper/Anneal), and galvanic cathodic protection.', back: 'BCC: 2 atoms, APF 0.68, exhibits DBTT. FCC: 4 atoms, APF 0.74, 12 slip systems, stays ductile cold. HCP: 6 atoms, APF 0.74. Lever Rule: f_solid = (C_L - C_0)/(C_L - C_S) (opposite arm!). Quench -> brittle Martensite; Temper -> restores toughness; Anneal -> softens. Anode oxidizes to protect steel cathode.' },
    { id: 'fe-fc-19', unitId: NCEES_FE_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Recite differential leveling, horizontal curve stationing, Terzaghi effective stress, void ratio/porosity, and beam V/M rules.', back: 'Leveling: HI = BM + BS, Elev = HI - FS. Horizontal curve: L = R*Delta(rad), T = R*tan(Delta/2), PC = PI - T, PT = PC + L. Geotech: sigma\' = sigma - u, e = n/(1-n), n = e/(1+e), Darcy v = k*i. Beam: dV/dx = -w, dM/dx = V (max M where V = 0; simply supp wL^2/8).' },
    { id: 'fe-fc-20', unitId: NCEES_FE_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State stream mass balance, BOD exerted vs. remaining, pH/hardness, clarifier SOR, and EPA SDWA/CWA/CAA frameworks.', back: 'Mix: C = (Q1C1+Q2C2)/(Q1+Q2). BOD exerted = BOD_u*(1 - e^-kt); BOD remaining = BOD_u*e^-kt. pH = -log[H+]; Hardness as CaCO3 uses EqW 50. Clarifier SOR v0 = Q/A_surface (plan area, depth independent) and detention theta = V/Q. SDWA = MCLs; CWA = NPDES; CAA = 6 NAAQS.' },
  ];

  const memoryAids = [
    {
      id: 'fe-aid-01',
      unitId: NCEES_FE_UNITS[0].id,
      title: 'D1 Memory Anchor: "Dot=0 Perp · Cross=0 Parallel · L\'Hopital Separate · Trace=Sum / Det=Prod · Simpson Even · Safety First"',
      content: 'Dot A.B=0 confirms 90 deg; Cross AxB=0 confirms parallel (watch middle determinant sign!). L\'Hopital strictly for 0/0 or inf/inf (differentiate top & bottom separately). 2nd-order repeated root needs (C1+C2*t)e^(rt). Eigenvalues: Sum=Trace, Product=det. Newton x1=x0-f/f\'; Simpson 1/3 needs EVEN panels. Poisson mean=var=lam; CI SE=s/sqrt(n); R^2=r^2. NCEES Ethics: Public Safety > Client Secrecy; PE seals ONLY Responsible Charge work.',
    },
    {
      id: 'fe-aid-02',
      unitId: NCEES_FE_UNITS[1].id,
      title: 'D2 Memory Anchor: "MACRS Zero Salvage · EUAC Unequal Lives · Parallel-Axis from I_c · Weak-Axis I_min · Zero Shear on Principal Planes"',
      content: 'Capitalized Cost = P0 + A/i; Fisher (1+ir)(1+f)-1; MACRS = % * C (ZERO salvage deduction!). Friction: check F <= mu_s*N first; spot zero-force truss T-joints. Rectangle I = bh^3/12 (cube depth!); Parallel-Axis I = I_c + Ad^2 strictly from centroid; k = sqrt(I/A). Rolling needs 0.5*I*w^2; impacts conserve momentum (not KE if e<1). Axial PL/AE; Circular torsion Tc/J; Bending My/I; Euler P_cr = pi^2*E*I_min/(KL)^2; Mohr principal planes have tau = 0.',
    },
    {
      id: 'fe-aid-03',
      unitId: NCEES_FE_UNITS[2].id,
      title: 'D3 Memory Anchor: "Gate 2h/3 · Pump Divide eta · Manning Solid Walls · Kelvin ALWAYS in Carnot/Gas/Radiation · T1^4 - T2^4"',
      content: 'P = rho*g*h (+ down, - up); submerged gate force at deeper center of pressure (2h/3 vertical surface rect); F_B = rho_fluid*g*V_disp. Continuity v scales as (D1/D2)^2; laminar Re < 2100 gives f = 64/Re; h_f = f(L/D)(v^2/2g). Pump P = gamma*Q*H / eta (divide!); Turbine multiplies by eta. Open channel P_w excludes air surface! Convert C->K (+273.15) BEFORE PV=nRT, Carnot 1-TC/TH, COP_HP = COP_R + 1, and Stefan-Boltzmann (Ts^4 - Tsurr^4). Sum thermal resistances in series.',
    },
    {
      id: 'fe-aid-04',
      unitId: NCEES_FE_UNITS[3].id,
      title: 'D4 Memory Anchor: "I-Source Open · tau_RL=L/R · P_3ph=sqrt(3)V_L I_L PF · FCC 4/0.74 · PT=PC+L · sigma\'=sigma-u · BOD (1-e^-kt)"',
      content: 'Current divider uses OPPOSITE resistor; R_th shorts V-sources and opens I-sources; Max DC power = V_th^2/(4*R_th). tau_RC = RC, tau_RL = L/R; shunt caps fix lagging PF; P_3ph = sqrt(3)*V_L*I_L*PF. BCC (2, 0.68, DBTT) vs FCC (4, 0.74, ductile); Lever Rule uses OPPOSITE arm; Anode oxidizes/corrodes. Leveling HI=BM+BS, Elev=HI-FS; Curve PT=PC+L; Geotech sigma\'=sigma-u. Clarifier SOR = Q/A_plan; BOD exerted = BOD_u*(1 - e^-kt); SDWA=MCL, CWA=NPDES, CAA=6 NAAQS.',
    },
  ];

  const topicDiagnosticRoutes = NCEES_FE_TOPICS.map((t) => {
    const unit = NCEES_FE_UNITS.find((u) => u.id === t.unitId);
    return {
      topicId: t.id,
      topicLabel: t.label,
      unitId: t.unitId,
      chapterId: `fe-ch-0${unit.number}`,
      itemIds: byTopic(t.id),
      recommendedThreshold: 0.70,
    };
  });

  const studySessionPlans = Array.from({ length: 10 }, (_, idx) => {
    const uIdx = Math.floor(idx / 2.5);
    const ch = chapters[Math.min(uIdx, chapters.length - 1)];
    const startSec = (idx % 2) * 2;
    const secSlice = ch.sections.slice(startSec, startSec + 3);
    const topicIds = NCEES_FE_TOPICS.filter((t) => t.unitId === ch.unitId).slice(startSec, startSec + 3).map((t) => t.id);
    const targetItems = items.filter((it) => topicIds.includes(it.topicId)).slice(0, 15);
    return {
      id: `fe-session-${String(idx + 1).padStart(2, '0')}`,
      title: `Session ${idx + 1}: ${ch.title.replace(/^Chapter \d+: /, '')} — Block ${(idx % 2) + 1}`,
      unitId: ch.unitId,
      chapterId: ch.id,
      estimatedMinutes: 35,
      topicIds,
      practiceItemIds: targetItems.map((it) => it.id),
      goal: `Complete ${secSlice.map((s) => s.heading).join(' & ')} and score >= 70% on 15 targeted NCEES FE items.`,
    };
  });

  const spacedReviewPlans = NCEES_FE_UNITS.map((u, idx) => ({
    id: `fe-spaced-d${idx + 1}`,
    unitId: u.id,
    chapterId: chapters[idx].id,
    title: `Spaced Review — ${u.shortLabel}`,
    intervalsDays: [1, 3, 7, 14, 30],
    flashcardIds: flashcards.filter((f) => f.unitId === u.id).map((f) => f.id),
    checkpointItemIds: items.filter((it) => it.domainId === u.id).slice(0, 15).map((it) => it.id),
  }));

  const unitReviewRoutes = NCEES_FE_UNITS.map((u, idx) => ({
    id: `fe-unit-route-${idx + 1}`,
    unitId: u.id,
    chapterId: chapters[idx].id,
    title: `Domain ${idx + 1} Complete Review: ${u.shortLabel}`,
    quickReferenceId: quickReference[idx].id,
    memoryAidId: memoryAids[idx].id,
    diagramId: `fe-diag-0${idx + 1}-${['math-stats-ethics', 'econ-statics-mechanics', 'fluids-thermo-heat', 'circuits-materials-civil-env'][idx]}`,
    itemIds: items.filter((it) => it.domainId === u.id).map((it) => it.id),
  }));

  const reviewLadders = [
    {
      id: 'fe-ladder-foundation',
      title: 'Ladder 1: Core Handbook Definitions, NCEES Ethics, Basic Statics, Fluid Statics & DC Circuit Laws (50 Items)',
      level: 'Foundation',
      itemIds: items.filter((it) => it.difficulty === 'easy').slice(0, 50).map((it) => it.id),
    },
    {
      id: 'fe-ladder-applied',
      title: 'Ladder 2: Applied Calculus/ODEs, TVM/MACRS, Bending/Torsion, Darcy-Weisbach/Carnot & AC/Materials (60 Items)',
      level: 'Applied',
      itemIds: items.filter((it) => it.difficulty === 'medium').slice(0, 60).map((it) => it.id),
    },
    {
      id: 'fe-ladder-mastery',
      title: 'Ladder 3: Multi-Step Buckling/Mohr, Heat Networks, Three-Phase, Geotech & Environmental Kinetics (45 Items)',
      level: 'Exam Readiness',
      itemIds: items.filter((it) => it.difficulty === 'hard' || it.difficulty === 'medium').slice(0, 45).map((it) => it.id),
    },
  ];

  const practiceForms = [0, 1, 2].map((fIdx) => {
    const formItems = [];
    for (const u of NCEES_FE_UNITS) {
      const uItems = items.filter((it) => it.domainId === u.id);
      formItems.push(...uItems.slice(fIdx * 25, fIdx * 25 + 25));
    }
    return {
      id: `fe-form-${fIdx + 1}`,
      title: `NCEES FE Engineering Timed Practice Form ${fIdx + 1} (100 Items · 160 Min)`,
      timeLimitMinutes: 160,
      itemCount: formItems.length,
      itemIds: formItems.map((it) => it.id),
    };
  });

  return {
    quickReference,
    glossary,
    misconceptionRemediationPlaybooks,
    constructedResponseWorkshops,
    flashcards,
    memoryAids,
    topicDiagnosticRoutes,
    studySessionPlans,
    spacedReviewPlans,
    unitReviewRoutes,
    reviewLadders,
    practiceForms,
  };
}

module.exports = { buildNceesFeStudyLayers };
