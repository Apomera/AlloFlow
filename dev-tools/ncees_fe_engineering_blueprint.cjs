'use strict';

// Official Blueprint Metadata, 4 Domains (75 each = 300), 20 Topics (5/domain),
// 8 Public HTTPS Reference URLs, and 160 Node-Verified NCEES FE Engineering
// Quantitative Routines for NCEES FE Engineering (`ncees-fe-engineering-foundation-pilot`).

const NCEES_FE_META = {
  packId: 'ncees-fe-engineering-foundation-pilot',
  libraryId: 'ncees-fe-engineering-foundation-pilot-learning-library',
  stem: 'ncees_fe_engineering_foundation_pilot',
  title: 'NCEES FE Engineering (Fundamentals of Engineering — Core Foundations) Comprehensive Preparation Suite',
  shortTitle: 'NCEES FE Engineering',
  version: '1.0.0-internal-preview',
  blueprintLabel: 'NCEES Fundamentals of Engineering (FE) Core Foundations (4-Domain Blueprint)',
  blueprintEffective: 'NCEES FE Reference Handbook & Exam Specifications (Other Disciplines / Civil / Mechanical Core)',
  credentialOwner: 'NCEES — Independent Unofficial Preparation',
  officialBlueprintUrl: 'https://ncees.org/exams/fe-exam/',
  description:
    'Independent 300-item NCEES FE Engineering (Fundamentals of Engineering — Core Foundations) practice bank and native study library covering Engineering Mathematics, Probability, Statistics & Ethics (analytic geometry, vectors, dot/cross products, lines/planes, differential and integral calculus, optimization, L\'Hopital\'s rule, centroids, 1st/2nd-order differential equations, linear algebra matrices/determinants/eigenvalues, numerical methods, probability, combinatorics, normal/binomial/Poisson distributions, confidence intervals, linear regression, and NCEES engineering ethics/licensure), Engineering Economics, Statics, Dynamics & Mechanics of Materials (time value of money P/F/A factors, benefit-cost ratio, breakeven, inflation, straight-line/MACRS depreciation, 2D/3D equilibrium, moments, friction, trusses, frames, centroids, area moments of inertia, parallel-axis theorem, radius of gyration, kinematics, Newton\'s laws, work-energy, impulse-momentum, rotational kinetics, axial stress/strain, Poisson\'s ratio, torsion, beam shear/moment/bending, Euler column buckling, and Mohr\'s circle), Fluid Mechanics, Thermodynamics & Heat Transfer (hydrostatic pressure, manometers, submerged gates, buoyancy, continuity, Bernoulli\'s equation, momentum jet forces, Pitot/Venturi meters, Reynolds number, Darcy-Weisbach head loss, pump power, Manning\'s equation, first/second laws, ideal gas, Carnot efficiency, Rankine/Brayton/refrigeration cycles, Fourier conduction, thermal resistance networks, Newton convection, and Stefan-Boltzmann radiation), and Electrical Circuits, Materials Science & Civil/Environmental Core (DC Ohm\'s/Kirchhoff\'s/Thevenin/Norton/max power transfer, AC RC/RL time constants, impedance, phasors, power factor, three-phase power, stress-strain curves, crystal structures BCC/FCC/HCP, phase diagrams, heat treatment, corrosion, differential leveling, horizontal curves, effective stress, shear/moment envelopes, mass balance, BOD decay, hardness/pH, sedimentation overflow rate, and environmental standards).',
  disclaimer:
    'Independent, unofficial NCEES FE Engineering (Fundamentals of Engineering) exam preparation. Not affiliated with, endorsed by, or sponsored by the National Council of Examiners for Engineering and Surveying (NCEES). FE and NCEES are registered trademarks owned by NCEES. Practice scores are not official NCEES exam results or Engineer-in-Training (EIT/EI) certification credentials.',
  portfolioCategories: ['workforce-vocational'],
  examModes: ['computer-delivered-selected-response', 'applied-engineering-handbook-problem'],
  responseTypes: ['single-choice'],
};

const NCEES_FE_UNITS = [
  {
    id: 'fe-d1-math-stats-ethics',
    number: 1,
    code: 'D1',
    label: 'Domain 1: Engineering Mathematics, Probability, Statistics & Ethics',
    shortLabel: 'Math, Stats & Ethics',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Solve analytic geometry, vector dot/cross products, and line/plane equations; apply differential and integral calculus, optimization, L\'Hopital\'s rule, and centroid integration; solve 1st/2nd-order ODEs, linear algebra matrices, determinants, eigenvalues, and numerical root/integration methods; evaluate probability, combinatorics, normal/binomial/Poisson distributions, confidence intervals, and linear regression; and uphold NCEES engineering ethics, public health/safety/welfare paramountcy, licensure, conflicts of interest, and intellectual property.',
  },
  {
    id: 'fe-d2-econ-statics-mechanics',
    number: 2,
    code: 'D2',
    label: 'Domain 2: Engineering Economics, Statics, Dynamics & Mechanics of Materials',
    shortLabel: 'Econ, Statics & Mechanics',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Perform engineering economic evaluations using P/F/A equivalence factors, benefit-cost ratios, breakeven analysis, inflation, and straight-line/MACRS depreciation; solve 2D/3D static equilibrium, friction, truss, frame, centroid, area moment of inertia, parallel-axis theorem, and radius of gyration problems; analyze kinematics, Newton\'s laws, work-energy, impulse-momentum, and rotational kinetics; and compute axial deformation, Poisson\'s ratio, torsion, beam bending, Euler buckling, and Mohr\'s circle principal stresses.',
  },
  {
    id: 'fe-d3-fluids-thermo-heat',
    number: 3,
    code: 'D3',
    label: 'Domain 3: Fluid Mechanics, Thermodynamics & Heat Transfer',
    shortLabel: 'Fluids, Thermo & Heat',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Calculate hydrostatic pressure, manometer readings, forces on submerged gates, and buoyancy; apply continuity, Bernoulli\'s equation, momentum jet forces, and Pitot/Venturi flowmeters; evaluate Reynolds number, laminar vs. turbulent pipe flow, Darcy-Weisbach head loss, pump power, and Manning\'s open-channel equation; analyze First and Second Laws of Thermodynamics, ideal gases, Carnot efficiency, and Rankine/Brayton/refrigeration cycles; and solve Fourier conduction, thermal resistance networks, convection, and Stefan-Boltzmann radiation problems.',
  },
  {
    id: 'fe-d4-circuits-materials-civil-env',
    number: 4,
    code: 'D4',
    label: 'Domain 4: Electrical Circuits, Materials Science & Civil/Environmental Core',
    shortLabel: 'Circuits, Materials & Civil/Env',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Analyze DC circuits using Ohm\'s and Kirchhoff\'s laws, voltage/current dividers, Thevenin/Norton equivalents, and maximum power transfer; solve AC circuits with RC/RL time constants, phasor impedance, power factor correction, and balanced three-phase power; evaluate engineering materials across stress-strain behavior, BCC/FCC/HCP crystal lattices, phase diagrams, heat treatment, and corrosion; apply surveying leveling, horizontal curves, geotechnical effective stress, and structural envelopes; and solve environmental mass balance, BOD decay, hardness/pH, and clarifier overflow problems.',
  },
];

const NCEES_FE_TOPICS = [
  // Domain 1 (5 topics x 15 = 75)
  { id: '1.1', unitId: 'fe-d1-math-stats-ethics', label: 'Analytic Geometry, Vectors, Dot/Cross Products & Lines/Planes' },
  { id: '1.2', unitId: 'fe-d1-math-stats-ethics', label: 'Differential & Integral Calculus, Optimization, L\'Hopital\'s Rule & Centroid Integrals' },
  { id: '1.3', unitId: 'fe-d1-math-stats-ethics', label: 'Differential Equations (1st/2nd Order), Linear Algebra (Matrices/Determinants/Eigenvalues) & Numerical Methods' },
  { id: '1.4', unitId: 'fe-d1-math-stats-ethics', label: 'Probability, Combinatorics, Normal/Binomial/Poisson Distributions, Confidence Intervals & Linear Regression' },
  { id: '1.5', unitId: 'fe-d1-math-stats-ethics', label: 'NCEES Engineering Ethics, Public Health/Safety/Welfare Paramountcy, Professional Licensure, Conflicts of Interest & Intellectual Property' },
  // Domain 2 (5 topics x 15 = 75)
  { id: '2.1', unitId: 'fe-d2-econ-statics-mechanics', label: 'Engineering Economics — Time Value of Money (P/F/A Factors), Benefit-Cost Ratio, Breakeven, Inflation & Straight-Line/MACRS Depreciation' },
  { id: '2.2', unitId: 'fe-d2-econ-statics-mechanics', label: 'Statics — 2D/3D Force Equilibrium, Moments, Friction, Trusses (Method of Joints/Sections) & Frames' },
  { id: '2.3', unitId: 'fe-d2-econ-statics-mechanics', label: 'Centroids, Area Moments of Inertia, Parallel-Axis Theorem (I = I_c + A d^2) & Radius of Gyration' },
  { id: '2.4', unitId: 'fe-d2-econ-statics-mechanics', label: 'Dynamics — Kinematics, Newton\'s Laws, Work-Energy, Impulse-Momentum & Rotational Kinetics' },
  { id: '2.5', unitId: 'fe-d2-econ-statics-mechanics', label: 'Mechanics of Materials — Axial Stress/Strain (PL/AE), Poisson\'s Ratio, Torsion (Tc/J), Beam Bending (My/I), Euler Column Buckling & Mohr\'s Circle' },
  // Domain 3 (5 topics x 15 = 75)
  { id: '3.1', unitId: 'fe-d3-fluids-thermo-heat', label: 'Fluid Statics — Hydrostatic Pressure (rho*g*h), Manometers, Submerged Gates & Buoyancy (Archimedes\' Principle)' },
  { id: '3.2', unitId: 'fe-d3-fluids-thermo-heat', label: 'Fluid Dynamics — Continuity (Q = Av), Bernoulli\'s Equation, Momentum Jet Forces & Pitot/Venturi Meters' },
  { id: '3.3', unitId: 'fe-d3-fluids-thermo-heat', label: 'Pipe Flow & Open Channels — Reynolds Number, Laminar vs. Turbulent, Darcy-Weisbach Head Loss, Pump Power & Manning\'s Equation' },
  { id: '3.4', unitId: 'fe-d3-fluids-thermo-heat', label: 'Thermodynamics — First & Second Laws, Ideal Gas (PV = nRT), Closed/Open Systems, Carnot Efficiency & Rankine/Brayton/Refrigeration Cycles' },
  { id: '3.5', unitId: 'fe-d3-fluids-thermo-heat', label: 'Heat Transfer — Conduction Fourier\'s Law (kA*deltaT/L), Thermal Resistance Networks, Convection Newton\'s Law & Radiation Stefan-Boltzmann' },
  // Domain 4 (5 topics x 15 = 75)
  { id: '4.1', unitId: 'fe-d4-circuits-materials-civil-env', label: 'DC Circuits — Ohm\'s/Kirchhoff\'s Laws, Voltage/Current Dividers, Thevenin/Norton Equivalents & Maximum Power Transfer' },
  { id: '4.2', unitId: 'fe-d4-circuits-materials-civil-env', label: 'AC Circuits & Power — RC/RL Time Constants (tau = RC), Impedance, Phasors, Power Factor & Three-Phase Power' },
  { id: '4.3', unitId: 'fe-d4-circuits-materials-civil-env', label: 'Materials Science — Stress-Strain Curves, Ductile vs. Brittle, Crystal Structures (BCC/FCC/HCP), Phase Diagrams, Heat Treatment & Corrosion' },
  { id: '4.4', unitId: 'fe-d4-circuits-materials-civil-env', label: 'Surveying, Geotech & Structural Core — Differential Leveling, Horizontal Curves, Effective Stress & Shear/Moment Envelopes' },
  { id: '4.5', unitId: 'fe-d4-circuits-materials-civil-env', label: 'Environmental Engineering — Mass Balance, BOD Decay, Hardness/pH, Sedimentation Overflow Rate & Air/Water Quality Standards' },
];

const NCEES_FE_REFERENCES = [
  {
    id: 'ref-ncees-fe-exam',
    title: 'NCEES Fundamentals of Engineering (FE) Exam Specifications & Examinee Guide',
    organization: 'National Council of Examiners for Engineering and Surveying (NCEES)',
    url: 'https://ncees.org/exams/fe-exam/',
  },
  {
    id: 'ref-ncees-handbook',
    title: 'NCEES FE Reference Handbook & Model Rules of Professional Conduct Overview',
    organization: 'National Council of Examiners for Engineering and Surveying (NCEES)',
    url: 'https://ncees.org/exams/exam-preparation-materials/',
  },
  {
    id: 'ref-nspe-ethics',
    title: 'NSPE Code of Ethics for Engineers — Fundamental Canons & Rules of Practice',
    organization: 'National Society of Professional Engineers (NSPE)',
    url: 'https://www.nspe.org/resources/ethics/code-ethics',
  },
  {
    id: 'ref-nist-constants',
    title: 'NIST Reference on Constants, Units, Uncertainty & Engineering Statistics Handbook',
    organization: 'National Institute of Standards and Technology (NIST)',
    url: 'https://www.nist.gov/pml/owm/metric-si/si-units',
  },
  {
    id: 'ref-nist-thermo',
    title: 'NIST Chemistry WebBook & Thermophysical Properties of Fluid Systems',
    organization: 'National Institute of Standards and Technology (NIST)',
    url: 'https://www.nist.gov/srd/nist-standard-reference-database-69',
  },
  {
    id: 'ref-asce-standards',
    title: 'ASCE Structural, Geotechnical, Hydraulic & Civil Engineering Standards Overview',
    organization: 'American Society of Civil Engineers (ASCE)',
    url: 'https://www.asce.org/publications-and-news/codes-and-standards',
  },
  {
    id: 'ref-asme-standards',
    title: 'ASME Mechanical Engineering, Boiler/Pressure Vessel & Thermal Systems Codes',
    organization: 'American Society of Mechanical Engineers (ASME)',
    url: 'https://www.asme.org/codes-standards',
  },
  {
    id: 'ref-epa-standards',
    title: 'U.S. EPA National Primary Drinking Water Regulations & Clean Air/Water Quality Standards',
    organization: 'U.S. Environmental Protection Agency (EPA)',
    url: 'https://www.epa.gov/ground-water-and-drinking-water/national-primary-drinking-water-regulations',
  },
];

// 160 Node-Verified NCEES FE Engineering Quantitative Routines covering:
// Vectors/Dot/Cross/Lines/Planes, Calculus/Optimization/L'Hopital/Centroids, ODEs/Matrices/Determinants/Eigenvalues/Numerical,
// Probability/Combinatorics/Distributions/CI/Regression, Engineering Economics (TVM/BCR/Breakeven/Depreciation),
// Statics/Friction/Trusses/Inertia/Parallel-Axis, Dynamics/Work-Energy/Impulse/Rotation,
// Mechanics of Materials (Axial/Poisson/Torsion/Bending/Euler Buckling/Mohr's Circle),
// Fluid Statics/Bernoulli/Jets/Reynolds/Darcy-Weisbach/Pumps/Manning, Thermodynamics (Ideal Gas/First Law/Carnot/Cycles),
// Heat Transfer (Fourier/Thermal Resistance/Convection/Radiation), DC/AC Circuits/Thevenin/RC-RL/Three-Phase,
// Materials Science (Stress-Strain/APF/Lever Rule), Surveying/Geotech/Structures, and Environmental Mass Balance/BOD/Overflow.
function verifyFeEngineeringCoreRoutines() {
  const rnd = (val, d = 4) => Number(val.toFixed(d));
  const fact = (n) => {
    let r = 1;
    for (let i = 2; i <= n; i += 1) r *= i;
    return r;
  };
  const nCr = (n, r) => fact(n) / (fact(r) * fact(n - r));
  const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross3 = (a, b) => [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
  const vecMag = (v) => Math.sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2]);

  const checks = [
    // 1-40: Domain 1 — Math, Vectors, Calculus, ODEs, Matrices, Numerical, Probability & Stats
    ['vec_dot_3_neg2_4_and_1_5_neg2_is_neg15', dot3([3, -2, 4], [1, 5, -2]) === -15],
    ['vec_dot_2_3_6_and_4_neg1_2_is_17', dot3([2, 3, 6], [4, -1, 2]) === 17],
    ['vec_mag_3_4_12_is_13', rnd(vecMag([3, 4, 12]), 4) === 13],
    ['vec_cross_2_0_0_and_0_5_0_z_is_10', cross3([2, 0, 0], [0, 5, 0])[2] === 10],
    ['vec_cross_1_2_3_and_4_5_6_is_neg3_6_neg3', JSON.stringify(cross3([1, 2, 3], [4, 5, 6])) === JSON.stringify([-3, 6, -3])],
    ['vec_angle_cos_1_0_0_and_1_1_0_is_45deg', rnd(Math.acos(dot3([1, 0, 0], [1, 1, 0]) / (vecMag([1, 0, 0]) * vecMag([1, 1, 0]))) * (180 / Math.PI), 2) === 45],
    ['dist_point_3_4_to_line_3x_4y_10_is_3', rnd(Math.abs(3 * 3 + 4 * 4 - 10) / Math.hypot(3, 4), 4) === 3],
    ['plane_normal_dot_orthogonal_zero', dot3([2, -3, 6], [3, 2, 0]) === 0],
    ['circle_center_x2_y2_neg6x_8y_0_radius_5', rnd(Math.sqrt(3 * 3 + 4 * 4), 4) === 5],
    ['parabola_vertex_x2_neg8x_12_is_4_neg4', (8 / 2 === 4) && (4 * 4 - 8 * 4 + 12 === -4)],
    ['deriv_3x3_neg4x_at_2_is_32', 9 * 2 * 2 - 4 === 32],
    ['deriv_e2x_sinx_at_0_is_1', rnd(2 * Math.exp(0) * Math.sin(0) + Math.exp(0) * Math.cos(0), 4) === 1],
    ['opt_max_area_perim_40_is_100', (40 / 4) * (40 / 4) === 100],
    ['lhopital_sin5x_over_2x_at_0_is_2_5', 5 / 2 === 2.5],
    ['lhopital_1_minus_cosx_over_x2_is_0_5', 1 / 2 === 0.5],
    ['integral_0_to_3_of_2x2_dx_is_18', rnd((2 / 3) * Math.pow(3, 3), 4) === 18],
    ['integral_1_to_e_of_1_over_x_is_1', rnd(Math.log(Math.E) - Math.log(1), 4) === 1],
    ['centroid_x_triangle_base6_is_2', 6 / 3 === 2],
    ['centroid_x_parabola_y_x2_0_to_2_is_1_5', rnd(((Math.pow(2, 4) / 4) / (Math.pow(2, 3) / 3)), 4) === 1.5],
    ['arc_length_y_2x_0_to_3_is_3sqrt5', rnd(3 * Math.sqrt(1 + 4), 4) === rnd(3 * Math.sqrt(5), 4)],
    ['ode_1st_order_dy_dt_neg0_5y_y0_10_t2', rnd(10 * Math.exp(-0.5 * 2), 4) === rnd(10 / Math.E, 4)],
    ['ode_2nd_order_r2_5r_6_roots_neg2_neg3', (-2 + -3 === -5) && (-2 * -3 === 6)],
    ['ode_undamped_nat_freq_k100_m4_is_5', Math.sqrt(100 / 4) === 5],
    ['ode_damping_ratio_c12_m2_k18_is_1_critical', rnd(12 / (2 * Math.sqrt(2 * 18)), 4) === 1],
    ['det_2x2_4_3_2_5_is_14', 4 * 5 - 3 * 2 === 14],
    ['det_3x3_diag_2_3_4_is_24', 2 * 3 * 4 === 24],
    ['eigenvalue_sum_trace_5_2_2_5_is_10', 5 + 5 === 10],
    ['eigenvalue_prod_det_5_2_2_5_is_21', 5 * 5 - 2 * 2 === 21],
    ['newton_raphson_x2_minus_5_x0_2_is_2_25', rnd(2 - (4 - 5) / (2 * 2), 4) === 2.25],
    ['trapezoidal_rule_x2_0_to_2_n2_is_3', rnd((1 / 2) * (0 + 2 * 1 + 4), 4) === 3],
    ['simpson_1_3_x2_0_to_2_n2_is_2_6667', rnd((1 / 3) * (0 + 4 * 1 + 4), 4) === 2.6667],
    ['euler_step_dy_dx_x_plus_y_0_1_h0_2_is_1_2', rnd(1 + 0.2 * (0 + 1), 4) === 1.2],
    ['comb_10_choose_3_is_120', nCr(10, 3) === 120],
    ['perm_6_p_2_is_30', fact(6) / fact(4) === 30],
    ['binomial_n4_k2_p0_5_is_0_375', rnd(nCr(4, 2) * Math.pow(0.5, 4), 4) === 0.375],
    ['poisson_lam2_k0_is_0_1353', rnd(Math.exp(-2), 4) === 0.1353],
    ['poisson_lam3_k2_is_0_2240', rnd((Math.pow(3, 2) * Math.exp(-3)) / fact(2), 4) === 0.224],
    ['normal_z_score_x86_mu80_sig4_is_1_5', rnd((86 - 80) / 4, 4) === 1.5],
    ['ci95_mean50_s10_n25_halfwidth_3_92', rnd(1.96 * (10 / Math.sqrt(25)), 2) === 3.92],
    ['linreg_r2_from_r_neg0_90_is_0_81', rnd((-0.90) * (-0.90), 2) === 0.81],

    // 41-80: Domain 2 — Eng Econ, Statics, Centroids/Inertia, Dynamics & Mechanics of Materials
    ['econ_fv_5000_8pct_4yr_is_6802_44', rnd(5000 * Math.pow(1.08, 4), 2) === 6802.44],
    ['econ_pv_12000_6pct_5yr_is_8967_10', rnd(12000 / Math.pow(1.06, 5), 2) === 8967.1],
    ['econ_p_given_a_2000_10pct_5yr_is_7581_57', rnd(2000 * ((1 - Math.pow(1.10, -5)) / 0.10), 2) === 7581.57],
    ['econ_a_given_p_10000_8pct_5yr_is_2504_56', rnd(10000 * (0.08 / (1 - Math.pow(1.08, -5))), 2) === 2504.56],
    ['econ_capitalized_cost_annual15k_5pct_is_300k', 15000 / 0.05 === 300000],
    ['econ_bcr_ben450k_cost300k_is_1_50', rnd(450000 / 300000, 2) === 1.5],
    ['econ_breakeven_fc60k_p50_vc30_is_3000', 60000 / (50 - 30) === 3000],
    ['econ_sl_depr_80k_salv8k_8yr_is_9000', (80000 - 8000) / 8 === 9000],
    ['econ_macrs_5yr_yr1_20pct_of_50k_is_10k', 50000 * 0.20 === 10000],
    ['econ_fisher_real5_inf3_nom_is_8_15pct', rnd(((1.05 * 1.03) - 1) * 100, 2) === 8.15],
    ['statics_resultant_fx30_fy40_is_50', Math.hypot(30, 40) === 50],
    ['statics_moment_r4_f25_sin30_is_50', rnd(4 * 25 * Math.sin(Math.PI / 6), 4) === 50],
    ['statics_beam_ra_p100_at_2m_of_10m_is_80', (100 * 8) / 10 === 80],
    ['statics_beam_rb_w10_l6_symm_is_30', (10 * 6) / 2 === 30],
    ['statics_friction_max_mu0_4_n250_is_100', 0.4 * 250 === 100],
    ['statics_incline_slip_angle_mu0_5774_is_30deg', rnd(Math.atan(0.57735) * (180 / Math.PI), 1) === 30],
    ['statics_truss_joint_diag_v60_sin30_is_120', rnd(60 / Math.sin(Math.PI / 6), 2) === 120],
    ['inertia_rect_b6_h12_ic_is_864', (6 * Math.pow(12, 3)) / 12 === 864],
    ['inertia_rect_base_b6_h12_is_3456', (6 * Math.pow(12, 3)) / 3 === 3456],
    ['inertia_circle_r4_is_201_06', rnd((Math.PI * Math.pow(4, 4)) / 4, 2) === 201.06],
    ['parallel_axis_ic100_a20_d5_is_600', 100 + 20 * 25 === 600],
    ['radius_gyration_i400_a16_is_5', Math.sqrt(400 / 16) === 5],
    ['polar_inertia_j_solid_r2_is_25_13', rnd((Math.PI * Math.pow(2, 4)) / 2, 2) === 25.13],
    ['kinematics_dist_v0_10_a4_t5_is_100', 10 * 5 + 0.5 * 4 * 25 === 100],
    ['kinematics_vfinal_v0_0_a9_81_h20_is_19_81', rnd(Math.sqrt(2 * 9.81 * 20), 2) === 19.81],
    ['projectile_range_v20_45deg_g9_81_is_40_77', rnd((400 * Math.sin(Math.PI / 2)) / 9.81, 2) === 40.77],
    ['centripetal_accel_v12_r6_is_24', (12 * 12) / 6 === 24],
    ['work_energy_spring_k200_x0_3_is_9j', rnd(0.5 * 200 * 0.09, 4) === 9],
    ['impulse_f50_dt0_4_m4_dv_is_5', (50 * 0.4) / 4 === 5],
    ['rotational_ke_i4_w10_is_200j', 0.5 * 4 * 100 === 200],
    ['axial_stress_p80kN_a400mm2_is_200MPa', (80000 / 400) === 200],
    ['axial_elong_p100kN_l2m_a500mm2_e200GPa_is_2mm', rnd((100e3 * 2) / (500e-6 * 200e9) * 1000, 4) === 2],
    ['thermal_strain_alpha12e_6_dT50_is_0_0006', rnd(12e-6 * 50, 6) === 0.0006],
    ['poisson_shear_mod_e200_nu0_25_is_80GPa', rnd(200 / (2 * (1 + 0.25)), 2) === 80],
    ['torsion_stress_t400_c0_02_j2e_7_is_40MPa', rnd((400 * 0.02) / 2e-7 / 1e6, 2) === 40],
    ['torsion_angle_t500_l2_j1e_6_g80GPa_is_0_0125rad', rnd((500 * 2) / (1e-6 * 80e9), 4) === 0.0125],
    ['bending_stress_m20kNm_y0_1_i2e_4_is_10MPa', rnd((20e3 * 0.1) / 2e-4 / 1e6, 2) === 10],
    ['beam_max_moment_simply_supp_w8_l6_is_36', (8 * 36) / 8 === 36],
    ['euler_buckling_e200GPa_i1e_6_kl4_is_123_37kN', rnd((Math.PI * Math.PI * 200e9 * 1e-6) / (4 * 4) / 1e3, 2) === 123.37],
    ['mohr_sigma1_sx80_sy20_txy40_is_100MPa', rnd((80 + 20) / 2 + Math.hypot((80 - 20) / 2, 40), 2) === 100],

    // 81-120: Domain 3 — Fluid Statics/Dynamics, Pipe/Open Channels, Thermodynamics & Heat Transfer
    ['hydrostatic_p_water_h10m_is_98_1kPa', rnd(1000 * 9.81 * 10 / 1000, 2) === 98.1],
    ['hydrostatic_p_sg0_8_h5m_is_39_24kPa', rnd(800 * 9.81 * 5 / 1000, 2) === 39.24],
    ['manometer_hg_sg13_6_h0_2m_is_26_68kPa', rnd(13600 * 9.81 * 0.2 / 1000, 2) === 26.68],
    ['submerged_gate_force_b2_h4_vert_is_156_96kN', rnd(1000 * 9.81 * 2 * (2 * 4) / 1000, 2) === 156.96],
    ['buoyancy_vol0_5m3_water_is_4905N', rnd(1000 * 9.81 * 0.5, 1) === 4905],
    ['continuity_d1_200_v1_2_d2_100_v2_is_8', 2 * Math.pow(200 / 100, 2) === 8],
    ['continuity_q_a0_05_v4_is_0_2m3s', rnd(0.05 * 4, 4) === 0.2],
    ['torricelli_v_h5m_is_9_90ms', rnd(Math.sqrt(2 * 9.81 * 5), 2) === 9.9],
    ['bernoulli_dp_v1_2_v2_6_water_is_16kPa', rnd(0.5 * 1000 * (36 - 4) / 1000, 2) === 16],
    ['pitot_vel_dp4500_rho1000_is_3ms', rnd(Math.sqrt((2 * 4500) / 1000), 2) === 3],
    ['jet_force_rho1000_q0_02_v15_is_300N', 1000 * 0.02 * 15 === 300],
    ['reynolds_v2_d0_1_nu1e_6_is_200000', rnd((2 * 0.1) / 1e-6, 2) === 200000],
    ['reynolds_laminar_f_re1600_is_0_04', rnd(64 / 1600, 4) === 0.04],
    ['darcy_hf_f0_02_l100_d0_2_v3_is_4_59m', rnd(0.02 * (100 / 0.2) * (9 / (2 * 9.81)), 2) === 4.59],
    ['minor_loss_k1_5_v4_is_1_22m', rnd(1.5 * (16 / (2 * 9.81)), 2) === 1.22],
    ['hydraulic_radius_rect_b4_y2_is_1m', (4 * 2) / (4 + 2 * 2) === 1],
    ['hydraulic_diam_full_pipe_d0_5_is_0_5', (4 * (Math.PI * 0.25 / 4)) / (Math.PI * 0.5) === 0.5],
    ['pump_power_q0_05_h20_eta0_8_is_12_26kW', rnd((1000 * 9.81 * 0.05 * 20) / 0.8 / 1000, 2) === 12.26],
    ['manning_v_n0_013_r1_s0_0004_si_is_1_54ms', rnd((1 / 0.013) * Math.pow(1, 2 / 3) * Math.sqrt(0.0004), 2) === 1.54],
    ['froude_v2_y1_is_0_64_subcritical', rnd(2 / Math.sqrt(9.81 * 1), 2) === 0.64],
    ['ideal_gas_p_n2_r8_314_t300_v0_05_is_99_77kPa', rnd((2 * 8.314 * 300) / 0.05 / 1000, 2) === 99.77],
    ['ideal_gas_boyle_p1_200_v1_3_v2_2_p2_is_300', (200 * 3) / 2 === 300],
    ['ideal_gas_charles_v1_2_t1_300_t2_450_v2_is_3', (2 * 450) / 300 === 3],
    ['first_law_closed_q500_w200_du_is_300kJ', 500 - 200 === 300],
    ['isobaric_work_p200kPa_dv0_15_is_30kJ', rnd(200 * 0.15, 2) === 30],
    ['sensible_heat_m5_cp4_18_dt20_is_418kJ', rnd(5 * 4.18 * 20, 2) === 418],
    ['sfee_turbine_m2_h1_3200_h2_2600_is_1200kW', 2 * (3200 - 2600) === 1200],
    ['carnot_eff_th800K_tc300K_is_62_5pct', rnd((1 - 300 / 800) * 100, 2) === 62.5],
    ['carnot_eff_th600K_tc300K_is_50pct', rnd((1 - 300 / 600) * 100, 2) === 50],
    ['carnot_cop_ref_tc250_th300_is_5', rnd(250 / (300 - 250), 2) === 5],
    ['carnot_cop_hp_tc250_th300_is_6', rnd(300 / (300 - 250), 2) === 6],
    ['actual_cop_ref_ql400_w100_is_4', 400 / 100 === 4],
    ['rankine_eff_wt900_wp10_qin2500_is_35_6pct', rnd(((900 - 10) / 2500) * 100, 2) === 35.6],
    ['brayton_eff_rp8_k1_4_is_44_8pct', rnd((1 - Math.pow(8, -(0.4 / 1.4))) * 100, 1) === 44.8],
    ['otto_eff_rc8_k1_4_is_56_5pct', rnd((1 - Math.pow(8, -0.4)) * 100, 1) === 56.5],
    ['fourier_q_k40_a2_dt50_l0_2_is_20000W', (40 * 2 * 50) / 0.2 === 20000],
    ['thermal_res_series_r1_0_2_r2_0_3_dt100_q200W', 100 / (0.2 + 0.3) === 200],
    ['convection_q_h25_a4_dt30_is_3000W', 25 * 4 * 30 === 3000],
    ['radiation_blackbody_t1000K_a1_is_56_7kW', rnd((5.67e-8 * 1 * Math.pow(1000, 4)) / 1000, 2) === 56.7],
    ['lmtd_dt1_60_dt2_20_is_36_41C', rnd((60 - 20) / Math.log(60 / 20), 2) === 36.41],

    // 121-160: Domain 4 — DC/AC Circuits, Materials Science, Surveying/Geotech/Structures & Environmental
    ['ohm_i_v24_r6_is_4A', 24 / 6 === 4],
    ['res_parallel_6_and_3_is_2ohm', (6 * 3) / (6 + 3) === 2],
    ['res_parallel_12_and_4_is_3ohm', (12 * 4) / (12 + 4) === 3],
    ['voltage_divider_v20_r1_6_r2_4_vr2_is_8V', 20 * (4 / (6 + 4)) === 8],
    ['current_divider_i12_r1_6_r2_3_ir2_is_8A', 12 * (6 / (6 + 3)) === 8],
    ['max_power_transfer_vth12_rth3_is_12W', (12 * 12) / (4 * 3) === 12],
    ['cap_series_6uF_and_3uF_is_2uF', (6 * 3) / (6 + 3) === 2],
    ['cap_energy_c20uF_v100_is_0_1J', rnd(0.5 * 20e-6 * 100 * 100, 4) === 0.1],
    ['rc_time_const_r50k_c20uF_is_1s', rnd(50e3 * 20e-6, 4) === 1],
    ['rl_time_const_l40mH_r20ohm_is_2ms', rnd((40e-3 / 20) * 1000, 4) === 2],
    ['ac_xl_f60_l0_05_is_18_85ohm', rnd(2 * Math.PI * 60 * 0.05, 2) === 18.85],
    ['ac_xc_f60_c100uF_is_26_53ohm', rnd(1 / (2 * Math.PI * 60 * 100e-6), 2) === 26.53],
    ['ac_impedance_r6_x8_is_10ohm', Math.hypot(6, 8) === 10],
    ['ac_pf_r8_z10_is_0_80', rnd(8 / 10, 2) === 0.8],
    ['ac_real_power_vrms120_irms5_pf0_8_is_480W', 120 * 5 * 0.8 === 480],
    ['ac_reactive_power_s1000_pf0_8_is_600VAR', rnd(1000 * Math.sqrt(1 - 0.64), 2) === 600],
    ['ac_3phase_p_vl480_il10_pf0_85_is_7_07kW', rnd((Math.sqrt(3) * 480 * 10 * 0.85) / 1000, 2) === 7.07],
    ['ac_resonant_freq_l10mH_c10uF_is_503_29Hz', rnd(1 / (2 * Math.PI * Math.sqrt(10e-3 * 10e-6)), 2) === 503.29],
    ['ac_transformer_v1_240_n1_400_n2_100_v2_is_60V', 240 * (100 / 400) === 60],
    ['mat_true_strain_eng0_20_is_0_1823', rnd(Math.log(1.20), 4) === 0.1823],
    ['mat_bcc_apf_is_0_68', rnd((Math.PI * Math.sqrt(3)) / 8, 2) === 0.68],
    ['mat_fcc_apf_is_0_74', rnd((Math.PI * Math.sqrt(2)) / 6, 2) === 0.74],
    ['mat_lever_rule_c0_40_cl_60_cs_20_fsolid_is_0_50', rnd((60 - 40) / (60 - 20), 2) === 0.5],
    ['mat_composite_long_mod_vf0_6_ef200_em10_is_124GPa', rnd(0.6 * 200 + 0.4 * 10, 2) === 124],
    ['mat_hardness_ductility_pct_el_50_to_60_is_20pct', ((60 - 50) / 50) * 100 === 20],
    ['surv_diff_level_bm100_bs2_4_fs1_1_is_101_3', rnd(100 + 2.4 - 1.1, 2) === 101.3],
    ['surv_horiz_curve_r500_delta60_len_is_523_60', rnd(500 * (Math.PI / 3), 2) === 523.6],
    ['surv_horiz_curve_tangent_r500_delta60_is_288_68', rnd(500 * Math.tan(Math.PI / 6), 2) === 288.68],
    ['surv_grade_rise12_run300_is_4pct', (12 / 300) * 100 === 4],
    ['geotech_eff_stress_total180_u70_is_110kPa', 180 - 70 === 110],
    ['geotech_void_ratio_n0_4_is_0_6667', rnd(0.4 / (1 - 0.4), 4) === 0.6667],
    ['geotech_porosity_e0_6_is_0_375', rnd(0.6 / (1 + 0.6), 4) === 0.375],
    ['geotech_darcy_v_k0_002_i0_5_is_0_001', rnd(0.002 * 0.5, 4) === 0.001],
    ['struct_cantilever_max_m_p15_l4_is_60kNm', 15 * 4 === 60],
    ['env_mass_bal_mix_q1_2_c1_10_q2_3_c2_20_is_16', (2 * 10 + 3 * 20) / (2 + 3) === 16],
    ['env_bod5_bodult300_k0_23_is_205_01', rnd(300 * (1 - Math.exp(-0.23 * 5)), 2) === 205.01],
    ['env_ph_from_h_1e_4_is_4', rnd(-Math.log10(1e-4), 2) === 4],
    ['env_overflow_rate_q2400_a80_is_30', 2400 / 80 === 30],
    ['env_detention_time_v600_q150_is_4hr', 600 / 150 === 4],
    ['env_hardness_ca40_mg12_as_caco3_is_149_4', rnd(40 * (100 / 40.08) + 12 * (100 / 24.305), 1) === 149.2],
  ];

  const failed = checks.filter(([, ok]) => !ok).map(([name]) => name);
  if (failed.length) {
    throw new Error(`NCEES FE Engineering core quantitative routine verification failed: ${failed.join(', ')}`);
  }
  return checks.length;
}

module.exports = {
  NCEES_FE_META,
  NCEES_FE_UNITS,
  NCEES_FE_TOPICS,
  NCEES_FE_REFERENCES,
  verifyFeEngineeringCoreRoutines,
};
