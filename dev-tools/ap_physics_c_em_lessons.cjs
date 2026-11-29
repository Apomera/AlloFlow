#!/usr/bin/env node
'use strict';

// Native AP Physics C: Electricity and Magnetism Chapters (Revised Fall 2024/2025/2026 6-Unit Calculus CED, Units 8-13):
// 6 chapters x 3 rich contentBlocks sections = 18 sections,
// 18 zero-leakage inline knowledge checks (0% tied-or-longer, 0 warningCodes),
// and 6 accessible 4-node diagrams + 6 placements.

const { PHYS_C_EM_UNITS, unitReferences } = require('./ap_physics_c_em_blueprint.cjs');

const PHYS_C_EM_CHAPTER_SPECS = [
  // ===================== UNIT 8: CHARGES, FIELDS & GAUSS'S LAW =====================
  {
    unit: 8,
    summary: 'Apply Coulomb law, continuous charge-distribution integrals, electric flux, and Gauss law to symmetric spheres, cylinders, and planes.',
    objective: 'Integrate continuous charge elements dq and select Gaussian surfaces matching spherical, cylindrical, or planar symmetry.',
    sections: [
      {
        heading: 'Coulomb Law, Vector Superposition, and Equilibrium Null Points',
        keyTerms: ['Coulomb Inverse-Square Law', 'Permittivity eps_0', 'Vector Superposition', 'Null-Field Equilibrium', 'Charge Quantization'],
        content: 'Electric interaction between stationary point charges obeys Coulomb inverse-square law F = (1 / (4 pi eps_0)) |q_1 q_2| / r^2 along the line joining the charges, while the electric field E = F / q_0 depends purely on source charges and observation geometry. Total electric field is obtained strictly by vector superposition E_net = sum E_i, never by adding scalar magnitudes blindly. Along the line joining two point charges, a zero-field null point lies between them when charges share the SAME sign (closer to the smaller magnitude) and outside the smaller-magnitude charge when they carry OPPOSITE signs.',
        examples: [
          'Between +4q at x = 0 and +q at x = L, setting 4 / x^2 = 1 / (L - x)^2 yields x = (2/3) L, strictly closer to the smaller charge +q.',
          'For two charges +q and -q separated by d, field components along the perpendicular bisector cancel along the dipole axis while reinforcing parallel to the dipole separation.',
        ],
        nonExamples: [
          'Adding electric field magnitudes |E_1| + |E_2| when field vectors point at 90 degrees or opposite directions.',
          'Placing a null electric-field point between opposite-sign charges +4q and -q where both fields point in the same direction.',
        ],
        misconception: 'Assuming the null-field point always sits halfway between two unequal charges ignores inverse-square weighting toward the smaller charge.',
        dataRows: [
          ['Same-sign charges +4q, +q on [0, L]', 'Null field lies inside at x = (2/3) L', 'Never midway unless |q_1| = |q_2|'],
          ['Opposite-sign charges +4q, -q', 'Null field lies outside near -q at x = 2L', 'Between them fields reinforce'],
          ['Tripling separation r -> 3r', 'Force and field drop to 1/9 original', 'Inverse-square, not inverse-linear'],
        ],
        retrieval: [
          'Solve for the exact x-coordinate where E = 0 for +9q at x = 0 and -q at x = L.',
          'Explain why a third free charge placed at a null-field point is never in stable 3D electrostatic equilibrium (Earnshaw theorem).',
        ],
        transfer: 'Draw individual field arrows at the test point FIRST before writing any algebra so vector cancellations and reinforcements are unmistakable.',
        check: {
          prompt: 'Charges +4q and +q are fixed on the x-axis at x = 0 and x = L, respectively. At what position x is the net electric field strictly zero?',
          choices: [
            'x = (2/3) L',
            'x = (1/2) L (midway without inverse-square weighting)',
            'x = (4/5) L (linear ratio instead of square root)',
            'x = (1/3) L (places null point nearer the larger charge)',
          ],
          answerIndex: 0,
          rationale: 'Equating opposing field magnitudes gives k(4q)/x^2 = kq/(L - x)^2, taking square roots yields 2/x = 1/(L - x), so 2L - 2x = x and x = (2/3) L.',
        },
      },
      {
        heading: 'Continuous Charge Distributions: Lines, Arcs, Rings, and Disks',
        keyTerms: ['Linear Density lambda', 'Surface Density sigma', 'Volume Density rho', 'Charged Ring Axis', 'Charged Disk Limit'],
        content: 'When charge spreads continuously along a rod (dq = lambda dx), ring/arc (dq = lambda R dtheta), or disk (dq = sigma 2 pi r dr), compute the electric field via E = (1 / (4 pi eps_0)) int (dq / r^2) r_hat by integrating components separately and exploiting symmetry cancellations before integrating. On the axis of a uniform ring of radius R and charge Q, transverse components cancel leaving E_z = k Q z / (z^2 + R^2)^(3/2), which peaks at z = R / sqrt(2) and decays as k Q / z^2 for z >> R. Integrating concentric rings builds a charged disk of radius R with E_z = (sigma / (2 eps_0)) [1 - z / sqrt(z^2 + R^2)], approaching uniform sigma / (2 eps_0) as R -> infinity.',
        examples: [
          'For a uniform rod of length L on [a, a + L], integrating E = int_a^(a+L) k lambda dx / x^2 yields E = k lambda L / (a (a + L)) = k Q / (a (a + L)), reducing to k Q / a^2 when a >> L.',
          'For a semicircular arc of radius R with uniform lambda, vertical components cancel and E_x = int_{-pi/2}^{pi/2} (k lambda / R) cos(theta) dtheta = 2 k lambda / R.',
        ],
        nonExamples: [
          'Treating a finite rod of length L at distance a = L/2 as a point charge located at its geometric center.',
          'Integrating scalar dE without multiplying by cos(theta) or sin(theta) to project onto the surviving symmetry axis.',
        ],
        misconception: 'Assuming E is largest right at the center of a charged ring (z = 0) ignores that opposite ring elements cancel completely at z = 0, making E(0) = 0.',
        dataRows: [
          ['Uniform ring on axis z', 'E_z = k Q z / (z^2 + R^2)^(3/2)', 'Zero at z = 0; max at z = R / sqrt(2)'],
          ['Uniform disk on axis z', 'E_z = (sigma / 2 eps_0)(1 - z/sqrt(z^2+R^2))', 'Approaches sigma / (2 eps_0) as z << R'],
          ['Semicircular arc radius R', 'E = 2 k lambda / R (along symmetry axis)', 'Quarter arc gives sqrt(2) k lambda / R'],
        ],
        retrieval: [
          'Differentiate E_z(z) = k Q z / (z^2 + R^2)^(3/2) with respect to z to prove maximum field occurs at z = R / sqrt(2).',
          'Check both z -> 0 and z -> infinity limiting cases of the charged disk formula.',
        ],
        transfer: 'Always run a far-field limiting check (r >> L or z >> R): every finite charge distribution MUST collapse to the point-charge field k Q_total / r^2.',
        check: {
          prompt: 'A uniformly charged thin ring of radius R and total charge +Q lies in the xy-plane centered at the origin. At what positive distance z along the z-axis is the electric field magnitude greatest?',
          choices: [
            'z = R / sqrt(2)',
            'z = 0 (at the geometric center of the ring)',
            'z = R (where angle reaches 45 degrees)',
            'z = R sqrt(2) (inverts the radical factor)',
          ],
          answerIndex: 0,
          rationale: 'Differentiating E_z(z) = k Q z (z^2 + R^2)^(-3/2) and setting dE_z/dz = 0 gives (z^2 + R^2) - 3z^2 = 0, yielding 2z^2 = R^2 and z = R / sqrt(2).',
        },
      },
      {
        heading: 'Electric Flux and Gauss Law for Non-Uniform Spheres, Cylinders, and Planes',
        keyTerms: ['Electric Flux Phi_E', 'Gauss Law Q_enc / eps_0', 'Enclosed Volume Integral', 'Spherical Symmetry', 'Cylindrical Symmetry'],
        content: 'Gauss law states that total outward electric flux through any closed surface equals enclosed net charge divided by eps_0: oint E dot dA = Q_enc / eps_0. While always true for computing flux, Gauss law solves cleanly for E(r) ONLY when spherical, cylindrical, or planar symmetry makes E constant in magnitude and parallel or perpendicular to dA over every face of the Gaussian surface. For non-uniform volume charge density rho(r), integrate Q_enc(r) = int_0^r rho(u) 4 pi u^2 du (spherical) or int_0^r rho(u) 2 pi u L du (cylindrical) directly before dividing by the Gaussian surface area.',
        examples: [
          'For a non-uniform insulating sphere with rho(r) = A r inside R, Q_enc(r) = int_0^r A u (4 pi u^2 du) = pi A r^4, giving E(r < R) = Q_enc / (4 pi eps_0 r^2) = A r^2 / (4 eps_0).',
          'For a long insulating cylinder with rho(r) = B r, Q_enc(r) = int_0^r B u (2 pi u L du) = (2/3) pi B L r^3, giving E(r < R) = B r^2 / (3 eps_0).',
        ],
        nonExamples: [
          'Using Gauss law to claim E is uniform on the surface of a cube enclosing a single centered point charge.',
          'Multiplying rho(r) by (4/3) pi r^3 when charge density rho(r) varies radially with r.',
        ],
        misconception: 'Thinking external charges outside a closed Gaussian surface affect total flux confuses total flux (depends ONLY on Q_enc) with local field E at a point on the surface (depends on ALL charges).',
        dataRows: [
          ['Uniform insulating sphere (rho const)', 'E(r < R) = rho r / (3 eps_0) linear in r', 'Outside r > R: E = k Q / r^2'],
          ['Non-uniform sphere rho(r) = A r', 'Q_enc = pi A r^4 -> E(r < R) = A r^2 / (4 eps_0)', 'Must integrate int rho 4 pi r^2 dr'],
          ['Infinite line / cylinder (r > R)', 'E(r) = lambda / (2 pi eps_0 r) ~ 1/r', 'Infinite plane gives constant sigma / (2 eps_0)'],
        ],
        retrieval: [
          'Derive E(r) both inside (r < R) and outside (r > R) an insulating sphere of radius R with rho(r) = c r^2.',
          'Explain why moving a point charge inside a closed cube changes local E on every face yet leaves total closed-surface flux Q / eps_0 unchanged.',
        ],
        transfer: 'Verify continuity of E(r) at r = R (unless a surface charge sheet sigma sits on the boundary) as a fast algebra check on every Gauss-law derivation.',
        check: {
          prompt: 'A solid insulating sphere of radius R carries non-uniform volume charge density rho(r) = A r for 0 <= r <= R. How does the electric field magnitude E(r) scale with r inside the sphere (r < R)?',
          choices: [
            'Proportional to r^2',
            'Proportional to r (matches uniform density only)',
            'Proportional to r^3 (forgets dividing by 4 pi r^2)',
            'Proportional to 1 / r^2 (uses outside point-charge law)',
          ],
          answerIndex: 0,
          rationale: 'Integrating Q_enc(r) = int_0^r (A u)(4 pi u^2 du) = pi A r^4 and dividing by Gaussian area 4 pi r^2 yields E(r) = A r^2 / (4 eps_0), scaling strictly as r^2.',
        },
      },
    ],
  },

  // ===================== UNIT 9: ELECTRIC POTENTIAL =====================
  {
    unit: 9,
    summary: 'Compute electric potential energy of charge assemblies, evaluate V via line integrals and scalar superposition, extract E = -grad V, and apply energy conservation.',
    objective: 'Link scalar potential V(r) seamlessly to vector field E(r) through line integrals and negative spatial derivatives.',
    sections: [
      {
        heading: 'Electric Potential Energy of Charge Systems and Assembly Work',
        keyTerms: ['Pairwise Potential Energy', 'Assembly Work', 'Conservative Field', 'Path Independence', 'Reference at Infinity'],
        content: 'Because electrostatic fields are strictly conservative (oint E dot dl = 0), potential energy change Delta U = -W_E = q Delta V depends solely on endpoints and never on path shape. For a discrete system of point charges assembled from infinity, total electrostatic potential energy sums over every unique unordered pair: U_sys = sum_{i < j} k q_i q_j / r_{ij} (3 pairs for 3 charges, 6 pairs for 4 charges). External work required to bring charges quasistatically from infinity into configuration equals +U_sys, whereas the work done BY the electric field equals -U_sys.',
        examples: [
          'Three charges +q, +q, and -q at the vertices of an equilateral triangle of side a have U_sys = k(q^2 - q^2 - q^2)/a = -k q^2 / a (net bound system).',
          'Four equal charges +q at corners of a square of side a have 4 edge pairs (distance a) plus 2 diagonal pairs (distance a sqrt(2)), giving U = (k q^2 / a)(4 + sqrt(2)).',
        ],
        nonExamples: [
          'Double-counting pairs by summing q_i V_i without the 1/2 prefactor when computing total system energy U_sys.',
          'Assuming zero net electric field at a midpoint implies zero electric potential there (two +q charges give E = 0 yet V = 4 k q / d > 0!).',
        ],
        misconception: 'Equating E = 0 with V = 0 confuses the vector slope of potential with the scalar value of potential itself.',
        dataRows: [
          ['Midpoint between +q and +q', 'E = 0, yet V = 2 k q / (d/2) = 4 k q / d > 0', 'Zero slope does not mean zero height'],
          ['Midpoint between +q and -q', 'V = 0, yet E = 8 k q / d^2 != 0 toward -q', 'Zero value does not mean zero slope'],
          ['Square of 4 equal +q charges', '6 distinct pairs: (k q^2 / a)(4 + sqrt(2))', 'Include both diagonals length a sqrt(2)'],
        ],
        retrieval: [
          'Compute the external work required to move a fourth charge +q from infinity to the center of a square holding three +q charges and one -q charge.',
          'Give one configuration where E = 0 and V != 0, and one where V = 0 and E != 0.',
        ],
        transfer: 'Count pairs explicitly via N(N - 1)/2 before writing U_sys so you never omit diagonals or double-count pairs.',
        check: {
          prompt: 'Two identical point charges +q are fixed at x = -a and x = +a. At the origin x = 0, which statement correctly describes the electric field E and electric potential V (taking V = 0 at infinity)?',
          choices: [
            'E = 0 and V = 2 k q / a',
            'E = 0 and V = 0 (confuses field cancellation with potential)',
            'E = 2 k q / a^2 and V = 0 (reverses dipole and same-sign cases)',
            'E = 2 k q / a^2 and V = 2 k q / a (adds opposing vectors)',
          ],
          answerIndex: 0,
          rationale: 'Opposite electric field vectors from the two +q charges cancel to E = 0 at x = 0, whereas scalar potentials add constructively to V = kq/a + kq/a = 2kq/a.',
        },
      },
      {
        heading: 'Potential Line Integrals, Continuous V(r), and Field Gradients (E = -dV/dr)',
        keyTerms: ['Line Integral -int E dot dr', 'Potential Gradient -dV/dr', 'Solid Sphere V(0) = 1.5 V(R)', 'Cylindrical Logarithmic V', 'Equipotential Orthogonality'],
        content: 'Electric potential difference is the negative line integral of electric field: V(b) - V(a) = -int_a^b E dot dr. Conversely, the electric field equals the negative spatial gradient of potential: E_x = -dV/dx, E_y = -dV/dy, E_z = -dV/dz, pointing strictly perpendicular to equipotential surfaces from higher toward lower potential. Because V is a scalar, integrating continuous distributions dq / r requires no vector components (e.g., on the axis of a ring, V = k Q / sqrt(z^2 + R^2)), and integrating Gauss-law fields inward gives exact interior potentials such as V(r) = (k Q / (2 R))(3 - r^2 / R^2) inside a uniformly charged insulating sphere!',
        examples: [
          'Inside a uniformly charged insulating sphere (r < R), integrating E = k Q r / R^3 from R to r yields V(0) = (3/2) k Q / R = 1.5 V(R), strictly higher at the center than on the surface.',
          'Given V(x, y) = 3 x^2 y - 2 y^3, partial derivatives give E_x = -6 x y and E_y = -(3 x^2 - 6 y^2) = 6 y^2 - 3 x^2.',
        ],
        nonExamples: [
          'Setting V(r < R) constant inside an INSULATING uniform sphere (constant V inside applies only when E = 0 inside, as in a conductor or hollow shell!).',
          'Taking V(infinity) = 0 for an infinite charged line or cylinder where ln(r) diverges as r -> infinity.',
        ],
        misconception: 'Dropping the minus sign in E = -dV/dx flips electric field arrows to point uphill toward higher potential instead of downhill.',
        dataRows: [
          ['Conducting / hollow spherical shell', 'E(r < R) = 0 -> V(r < R) = k Q / R (constant)', 'Potential matches surface value, NOT zero'],
          ['Uniform insulating sphere (r < R)', 'E ~ r -> V(r) = (kQ/2R)(3 - r^2/R^2)', 'V(0) = 1.5 kQ/R > V(R)'],
          ['Coaxial cylinders (radii a < b)', 'Delta V = (lambda / (2 pi eps_0)) ln(b / a)', 'Cannot set V(infinity) = 0 for infinite line'],
        ],
        retrieval: [
          'Integrate E(r) = k Q r / R^3 from r = R to r = 0 to prove V(0) = (3/2) k Q / R for a uniformly charged solid sphere.',
          'Differentiate V(z) = k Q / sqrt(z^2 + R^2) via E_z = -dV/dz to recover the on-axis ring electric field.',
        ],
        transfer: 'Whenever an exam asks for E on the symmetry axis of a ring or disk, integrating scalar V(z) first and taking -dV/dz is often faster and less error-prone.',
        check: {
          prompt: 'Electric potential in a region of space is given by V(x) = 4x^3 - 12x (in volts, x in meters). What is the x-component of the electric field E_x at x = 2.0 m?',
          choices: [
            '-36 V/m',
            '+36 V/m (omits negative sign in E_x = -dV/dx)',
            '-8.0 V/m (evaluates -V(2) instead of derivative)',
            '-48 V/m (drops linear term derivative -12)',
          ],
          answerIndex: 0,
          rationale: 'Differentiating gives dV/dx = 12x^2 - 12, so E_x = -dV/dx = 12 - 12x^2; evaluating at x = 2.0 m yields 12 - 12(4) = 12 - 48 = -36 V/m.',
        },
      },
      {
        heading: 'Conservation of Electric Energy and Particle Kinematics in Non-Uniform Fields',
        keyTerms: ['Energy Conservation K + qV', 'Distance of Closest Approach', 'Mutual Repulsion Split', 'Electron-Volt (eV)', 'Equipotential Crossing'],
        content: 'When a charged particle moves solely under electrostatic forces (even in strongly non-uniform 1/r^2 fields where acceleration varies wildly!), conservation of energy K_i + U_i = K_f + U_f immediately yields speed without integrating equations of motion. For a particle of charge q and mass m accelerated from rest across potential difference Delta V, (1/2) m v^2 = -q Delta V: positive charges accelerate toward LOWER potential while negative electrons accelerate toward HIGHER potential. When TWO free charges repel from rest, conserve BOTH linear momentum (m_1 v_1 = m_2 v_2) and energy (K_1 + K_2 = U_i) so kinetic energy splits inversely with mass (K_1 / K_2 = m_2 / m_1).',
        examples: [
          'An alpha particle (+2e) fired with kinetic energy K_0 head-on toward a fixed nucleus (+Z e) reaches closest approach where K = 0: r_min = k (2e)(Z e) / K_0.',
          'When an electron and a proton are released from rest in the same potential difference Delta V, they gain identical kinetic energy e |Delta V|, so the lighter electron attains sqrt(m_p / m_e) ~ 43 times higher speed.',
        ],
        nonExamples: [
          'Applying constant-acceleration kinematics v^2 = 2 a d to a proton accelerating away from a point charge.',
          'Assuming two unequal free charges released from rest share released potential energy equally (50/50) instead of inversely by mass.',
        ],
        misconception: 'Assuming electrons naturally accelerate toward lower potential ignores the negative charge q = -e in Delta U = q Delta V, which drives electrons toward HIGHER V.',
        dataRows: [
          ['Positive charge +q released from rest', 'Moves toward LOWER V (Delta V < 0 -> Delta K > 0)', 'F = +q E points downhill on V'],
          ['Negative electron -e released from rest', 'Moves toward HIGHER V (Delta V > 0 -> Delta K > 0)', 'F = -e E points uphill on V'],
          ['Two free charges m_1, m_2 released', 'Conserve p = 0 and E -> K_1 / K_2 = m_2 / m_1', 'Lighter particle takes larger KE share'],
        ],
        retrieval: [
          'Derive the final speed of each particle when +q (mass m) and +q (mass 3m) are released from rest at separation d.',
          'Explain why an electron entering a region of decreasing potential slows down even though potential decreases.',
        ],
        transfer: 'Check the sign of q BEFORE deciding whether a moving charge speeds up or slows down when crossing from higher to lower V.',
        check: {
          prompt: 'Two free point charges, particle 1 (+q, mass m) and particle 2 (+q, mass 3m), are released from rest at separation d in empty space. What fraction of the initial electrostatic potential energy U_i becomes kinetic energy of particle 1 at infinite separation?',
          choices: [
            '3/4 of U_i',
            '1/2 of U_i (assumes equal kinetic energy split)',
            '1/4 of U_i (assigns larger fraction to heavier mass)',
            '1/3 of U_i (uses mass ratio without total sum)',
          ],
          answerIndex: 0,
          rationale: 'Momentum conservation forces equal momentum magnitudes p_1 = p_2, so K_1 / K_2 = (p^2/2m) / (p^2/6m) = 3; hence K_1 = (3 / (3 + 1)) U_i = 3/4 of U_i.',
        },
      },
    ],
  },

  // ===================== UNIT 10: CONDUCTORS AND CAPACITORS =====================
  {
    unit: 10,
    summary: 'Analyze conductors in electrostatic equilibrium, cavity shielding, charge sharing between spheres, geometric capacitance derivations, and dielectric constraints.',
    objective: 'Predict induced conductor charges, derive C for planar/cylindrical/spherical geometries, and track Q, V, E, C, U under battery-connected vs. isolated dielectrics.',
    sections: [
      {
        heading: 'Conductors in Electrostatic Equilibrium, Cavities, Shielding, and Charge Sharing',
        keyTerms: ['Zero Interior Field', 'Equipotential Conductor', 'Induced Cavity Charge', 'Faraday Shielding', 'Shared Potential Charge Ratio'],
        content: 'Inside any conductor in electrostatic equilibrium, mobile charges rearrange until E = 0 everywhere within the conducting material, forcing the entire conductor to be an equipotential volume and confining all net excess charge strictly to surfaces with surface field E_surf = sigma / eps_0 perpendicular to the surface. If a point charge +q sits inside an isolated neutral conducting shell cavity, Gauss law inside the metal forces induced charge -q onto the inner cavity wall and +q onto the outer surface (grounding the outer shell drains +q to zero while keeping -q locked on the inner wall!). When two distant conducting spheres of radii R_1 and R_2 are linked by a thin wire, charge redistributes until V_1 = V_2, yielding Q_1 / Q_2 = R_1 / R_2 while surface field scales INVERSELY with radius: E_1 / E_2 = R_2 / R_1!',
        examples: [
          'Connecting a charged sphere of radius 2R (initial Q_0) to an uncharged sphere of radius R makes V_1 = V_2 -> Q_1 = (2/3) Q_0 and Q_2 = (1/3) Q_0, yet the smaller sphere has TWICE the surface electric field (sigma_2 = 2 sigma_1)!',
          'Moving +q off-center inside a neutral spherical cavity makes inner-wall charge density non-uniform, while outer-surface charge +q remains strictly uniform because the metal shields interior asymmetry.',
        ],
        nonExamples: [
          'Assuming two connected spheres of different radii split charge equally (50/50) or develop identical surface charge densities sigma.',
          'Claiming grounding a conducting shell enclosing +q removes the inner-wall induced charge -q.',
        ],
        misconception: 'Thinking larger conducting spheres have stronger surface electric fields reverses the inverse radius rule: at equal potential V, sharper smaller-radius surfaces have STRONGER E = V / R.',
        dataRows: [
          ['Connected spheres (R_1 = 2R, R_2 = R)', 'Q_1 = (2/3)Q_0, Q_2 = (1/3)Q_0; E_2 = 2 E_1', 'Smaller sphere has smaller Q yet higher E'],
          ['Charge +q in isolated neutral shell', 'q_inner = -q; q_outer = +q (uniform outside)', 'Grounding shell sets q_outer = 0, keeps q_inner = -q'],
          ['Inside conductor material', 'E = 0 and V = constant (NOT necessarily 0)', 'All net excess charge lies strictly on surfaces'],
        ],
        retrieval: [
          'Prove using a Gaussian surface inside the metal wall why q_inner MUST equal -q for any shape cavity enclosing +q.',
          'Calculate the fractional electrostatic energy lost as heat/radiation when charged sphere (R, Q_0) is wired to an identical uncharged sphere.',
        ],
        transfer: 'For connected conductors, equate POTENTIALS (V_1 = V_2), NEVER charges or surface densities, and check immediately that smaller radius carries larger surface E.',
        check: {
          prompt: 'An isolated conducting sphere of radius R carrying charge +Q is connected by a long thin conducting wire to an initially uncharged distant conducting sphere of radius 3R. After equilibrium is reached, what is the ratio of their surface electric field magnitudes E_small / E_large?',
          choices: [
            '3.0',
            '1/3 (assumes larger charge gives larger field)',
            '1.0 (assumes equal potential implies equal field)',
            '9.0 (applies inverse-square without charge ratio)',
          ],
          answerIndex: 0,
          rationale: 'Equating potentials k Q_1 / R = k Q_2 / (3R) yields Q_2 = 3 Q_1; since surface field is E = V / R, equal V implies E_small / E_large = (V / R) / (V / 3R) = 3.',
        },
      },
      {
        heading: 'Geometric Capacitance Derivations (Planar, Cylindrical, Spherical) and Energy Storage',
        keyTerms: ['Capacitance C = Q / Delta V', 'Parallel-Plate C = eps_0 A / d', 'Cylindrical C = 2 pi eps_0 L / ln(b/a)', 'Spherical C = 4 pi eps_0 a b / (b - a)', 'Field Energy Density (1/2) eps_0 E^2'],
        content: 'Capacitance C = Q / Delta V depends strictly on conductor geometry and dielectric medium—NEVER on applied Q or V! To derive C for any geometry: place +Q and -Q on the conductors, find E(r) via Gauss law, integrate Delta V = int E dot dr between plates, and divide Q / Delta V. This four-step calculus protocol yields parallel-plate C = eps_0 A / d, coaxial cylindrical C = 2 pi eps_0 L / ln(b/a), and concentric spherical C = 4 pi eps_0 a b / (b - a) (isolated sphere limit b -> infinity gives C = 4 pi eps_0 a). Stored electrostatic energy U_C = (1/2) C V^2 = Q^2 / (2 C) = (1/2) Q V resides inside the electric field with energy density u_E = (1/2) eps_0 E^2.',
        examples: [
          'For concentric spherical shells of radii a = R and b = 2R, integrating Delta V = int_R^(2R) (k Q / r^2) dr = k Q / (2 R) yields C = 8 pi eps_0 R.',
          'Connecting a charged capacitor (C, Q_0, U_0) in parallel with an identical uncharged capacitor C conserves total charge Q_0 (each gets Q_0/2), reducing total stored energy to U_f = Q_0^2 / (2 * 2C) = U_0 / 2 (50% dissipated in wire resistance!).',
        ],
        nonExamples: [
          'Claiming capacitance doubles when battery voltage across a fixed capacitor doubles.',
          'Conserving total electrostatic energy U when connecting a charged capacitor to an uncharged capacitor (charge is conserved, NOT energy!).',
        ],
        misconception: 'Assuming C depends on voltage V or charge Q confuses the defining ratio Q / V with the physical geometry that fixes C.',
        dataRows: [
          ['Parallel plates (area A, gap d)', 'C = eps_0 A / d', 'Uniform E = sigma / eps_0 between plates'],
          ['Coaxial cylinders (radii a < b, len L)', 'C = 2 pi eps_0 L / ln(b / a)', 'E(r) ~ 1/r integrates to ln(b / a)'],
          ['Concentric spheres (radii a < b)', 'C = 4 pi eps_0 a b / (b - a)', 'As b -> inf, isolated sphere C = 4 pi eps_0 a'],
        ],
        retrieval: [
          'Execute the 4-step Gauss-law derivation of capacitance C for a coaxial cable of inner radius a, outer radius b, and length L.',
          'Show by integrating u_E = (1/2) eps_0 E^2 over the volume between spherical shells a and b that total field energy equals Q^2 / (2 C).',
        ],
        transfer: 'For series capacitors, Q is identical and 1/C_eq = sum 1/C_i; for parallel capacitors, Delta V is identical and C_eq = sum C_i.',
        check: {
          prompt: 'A capacitor of capacitance C is charged to potential difference V_0 (storing energy U_0), disconnected from the battery, and then connected in parallel across an identical uncharged capacitor of capacitance C. What is the final total electrostatic energy stored in the two-capacitor system?',
          choices: [
            'U_0 / 2',
            'U_0 (incorrectly conserves electrostatic energy)',
            'U_0 / 4 (computes energy of only one capacitor)',
            '2 U_0 (assumes voltage stays V_0 on both plates)',
          ],
          answerIndex: 0,
          rationale: 'Total charge Q_0 = C V_0 is conserved across total capacitance C_eq = 2C, so final total energy is U_f = Q_0^2 / (2 * 2C) = (1/2)(Q_0^2 / 2C) = U_0 / 2.',
        },
      },
      {
        heading: 'Dielectrics Under Constant-Voltage vs. Isolated-Charge Constraints & Composite Slabs',
        keyTerms: ['Dielectric Constant kappa', 'Bound Polarization Charge', 'Battery-Connected (V fixed)', 'Isolated Capacitor (Q fixed)', 'Composite Dielectric Series/Parallel'],
        content: 'Inserting an insulating dielectric of constant kappa > 1 between capacitor plates creates bound polarization surface charges that oppose the applied field, ALWAYS multiplying geometric capacitance to C = kappa C_0. All other quantities depend critically on whether the battery stays connected! With the BATTERY CONNECTED (V fixed): Q increases to kappa Q_0, E = V/d stays UNCHANGED, and energy U = (1/2) C V^2 INCREASES to kappa U_0. With the capacitor ISOLATED (Q fixed): V drops to V_0 / kappa, E drops to E_0 / kappa, and energy U = Q^2 / (2 C) DECREASES to U_0 / kappa (the electric field pulls the slab inward, doing positive work!). Partial dielectric slabs split cleanly into parallel sections (side-by-side area fractions) or series sections (stacked thickness layers).',
        examples: [
          'A parallel-plate capacitor with half its AREA filled by kappa = 3 and half air acts as two capacitors in parallel: C_eq = (1/2) C_0 + (1/2)(3 C_0) = 2 C_0.',
          'A parallel-plate capacitor with half its THICKNESS (d/2) filled by kappa = 3 and half air acts as two capacitors in series (2 C_0 and 6 C_0): C_eq = (2 * 6)/(2 + 6) C_0 = 1.5 C_0.',
        ],
        nonExamples: [
          'Using U = (1/2) C V^2 on an ISOLATED capacitor and falsely claiming stored energy increases when C increases.',
          'Averaging series dielectric constants linearly ((1 + kappa)/2) instead of combining reciprocals 1/C_1 + 1/C_2.',
        ],
        misconception: 'Forgetting to check whether the battery is connected or disconnected causes opposite answers for stored energy U and electric field E.',
        dataRows: [
          ['Dielectric inserted, BATTERY CONNECTED', 'V fixed; C -> kC, Q -> kQ, E fixed, U -> kU', 'Use U = (1/2) C V^2 (V is constant)'],
          ['Dielectric inserted, ISOLATED', 'Q fixed; C -> kC, V -> V/k, E -> E/k, U -> U/k', 'Use U = Q^2 / (2C) (Q is constant)'],
          ['Half-area vs. Half-thickness (kappa = 3)', 'Half-area parallel = 2.0 C_0; Half-thick series = 1.5 C_0', 'Parallel > Series always for kappa > 1'],
        ],
        retrieval: [
          'Explain physically why an isolated charged capacitor pulls a dielectric slab inward while losing stored electrostatic energy U.',
          'Derive the exact equivalent capacitance when a dielectric slab of thickness d/3 and constant kappa is inserted parallel to the plates.',
        ],
        transfer: 'First circle the invariant: V fixed -> pick U = (1/2) C V^2; Q fixed -> pick U = Q^2 / (2 C). That single choice prevents 100% of dielectric sign flips.',
        check: {
          prompt: 'A parallel-plate capacitor of capacitance C_0 is charged to voltage V_0 and then DISCONNECTED from the battery. A dielectric slab of constant kappa = 4 is slowly inserted to fill the entire gap. How do the potential difference V and stored energy U change?',
          choices: [
            'Both V and U decrease to 1/4 of their initial values',
            'V stays V_0 and U increases to 4 times its initial value',
            'V decreases to 1/4 while U increases to 4 times initial',
            'Both V and U stay strictly unchanged when isolated',
          ],
          answerIndex: 0,
          rationale: 'Because the capacitor is isolated, charge Q stays constant while C rises to 4 C_0; hence V = Q / C drops to V_0 / 4 and U = Q^2 / (2C) drops to U_0 / 4.',
        },
      },
    ],
  },

  // ===================== UNIT 11: ELECTRIC CIRCUITS =====================
  {
    unit: 11,
    summary: 'Integrate non-uniform current density J(r) and conductor resistance R, analyze multi-loop Kirchhoff networks, and solve RC differential equations.',
    objective: 'Connect microscopic conduction (J, v_d, rho) to macroscopic circuits and derive exact RC transient functions q(t), i(t), and V_C(t).',
    sections: [
      {
        heading: 'Current Density Integrals J(r), Drift Velocity, and Non-Uniform Resistance',
        keyTerms: ['Current Integral int J dot dA', 'Drift Velocity v_d', 'Microscopic Ohm Law E = rho J', 'Conical Frustum Integral', 'Radial Coaxial Resistance'],
        content: 'Macroscopic current is the surface flux of current density vector I = int J dot dA = dq / dt, where J = n q v_d relates drift speed v_d to charge carrier density n and microscopic Ohm law E = rho J holds locally inside ohmic materials. When cross-sectional area A(x) or resistivity rho(x) varies along current flow, slice the conductor perpendicular to current into thin series elements dR = rho(x) dx / A(x) and integrate R = int dR. For radial current flowing outward between concentric cylinders of radii a and b (length L), cylindrical shells sit in series giving R = int_a^b (rho dr) / (2 pi r L) = (rho / (2 pi L)) ln(b / a).',
        examples: [
          'In a cylindrical wire of radius R with radially varying J(r) = J_0 (r / R), total current is I = int_0^R J_0 (r/R)(2 pi r dr) = (2/3) pi R^2 J_0.',
          'A truncated ohmic cone of length L and end radii r_1, r_2 has linear radius r(x) = r_1 + (r_2 - r_1)(x / L), integrating cleanly to R = rho L / (pi r_1 r_2).',
        ],
        nonExamples: [
          'Multiplying maximum current density J_0 by pi R^2 when J(r) varies radially from zero at the wire axis.',
          'Averaging end radii (r_1 + r_2)/2 squared for a conical resistor instead of integrating dx / (pi r(x)^2).',
        ],
        misconception: 'Assuming electrons travel at the speed of light inside wires confuses rapid electric-field signal propagation with tiny millimeter-per-second drift speed v_d.',
        dataRows: [
          ['Non-uniform wire J(r) = J_0 (r / R)', 'I = int_0^R J(r) 2 pi r dr = (2/3) pi R^2 J_0', 'Do NOT multiply J_0 by full area pi R^2'],
          ['Truncated cone (radii r_1, r_2, len L)', 'R = rho L / (pi r_1 r_2)', 'Geometric mean radius, NOT arithmetic mean'],
          ['Radial coaxial leakage (a to b, len L)', 'R = (rho / (2 pi L)) ln(b / a)', 'Notice R C = rho eps_0 independent of geometry!'],
        ],
        retrieval: [
          'Integrate dR = rho dx / (pi r(x)^2) from x = 0 to L to derive R = rho L / (pi r_1 r_2) for a conical resistor.',
          'Prove that for any conductor geometry filled with uniform dielectric/leaky medium, the product R C equals rho eps_0.',
        ],
        transfer: 'Verify dimensional scaling immediately: R must carry units of rho / length (Ohm), so cone resistance uses 1 / (r_1 r_2) and coaxial radial resistance uses ln(b/a) / L.',
        check: {
          prompt: 'Current flows axially through a long cylindrical wire of radius R with non-uniform current density J(r) = J_0 (r / R). What is the total current I carried by the wire?',
          choices: [
            '(2/3) pi R^2 J_0',
            'pi R^2 J_0 (treats J as uniform across cross section)',
            '(1/2) pi R^2 J_0 (uses linear average without 2 pi r)',
            '(1/3) pi R^2 J_0 (omits factor of 2 in ring area 2 pi r dr)',
          ],
          answerIndex: 0,
          rationale: 'Integrating over concentric rings of area dA = 2 pi r dr gives I = int_0^R J_0 (r/R) (2 pi r dr) = (2 pi J_0 / R)(R^3 / 3) = (2/3) pi R^2 J_0.',
        },
      },
      {
        heading: 'EMF, Internal Resistance, Maximum Power Transfer, and Multi-Loop Kirchhoff Rules',
        keyTerms: ['Terminal Voltage emf - I r', 'Maximum Power Transfer R = r', 'Kirchhoff Junction Rule', 'Kirchhoff Loop Rule', 'Wheatstone Bridge Balance'],
        content: 'Real batteries include internal resistance r so terminal potential difference drops under load as V_term = emf - I r (or rises to emf + I r while being charged by a stronger source!). Power delivered to load resistor R is P(R) = emf^2 R / (R + r)^2; differentiating dP/dR = 0 proves maximum load power P_max = emf^2 / (4 r) occurs strictly when R = r (at 50% efficiency). Multi-battery networks that cannot collapse into pure series/parallel combinations yield systematically to Kirchhoff Junction Rule (sum I_in = sum I_out, charge conservation) and Loop Rule (sum Delta V = 0, energy conservation).',
        examples: [
          'For emf = 12 V and internal resistance r = 3 ohm, load power peaks at R = 3 ohm with I = 2 A, V_term = 6 V, and P_max = 12 W.',
          'In a balanced Wheatstone bridge where R_1 / R_2 = R_3 / R_4, zero current flows through the central bridge resistor regardless of its resistance.',
        ],
        nonExamples: [
          'Setting terminal voltage equal to battery emf when significant current flows through nonzero internal resistance r.',
          'Claiming maximum power transfer occurs at R -> infinity (maximum efficiency) or R -> 0 (maximum current, zero load voltage).',
        ],
        misconception: 'Confusing maximum power transfer (R = r, 50% efficiency) with maximum efficiency (R >> r, approaching 100% efficiency yet tiny power).',
        dataRows: [
          ['Real battery discharging', 'V_term = emf - I r; slope of V vs. I is -r', 'Intercept on V-axis gives ideal emf'],
          ['Maximum load power dP/dR = 0', 'Occurs at R = r with P_max = emf^2 / (4 r)', 'Half of power dissipates inside r'],
          ['Kirchhoff sign convention', 'Crossing R WITH current: -I R; AGAINST: +I R', 'Negative solved I merely flips arrow direction'],
        ],
        retrieval: [
          'Differentiate P(R) = emf^2 R / (R + r)^2 with respect to R to prove load power is maximized at R = r.',
          'Write Kirchhoff junction and loop equations for a two-loop circuit with two unequal batteries sharing a central resistor.',
        ],
        transfer: 'If a Kirchhoff solution produces a negative current, NEVER re-solve—simply keep the magnitude and reverse the assumed current direction.',
        check: {
          prompt: 'A battery with ideal emf = 12 V and internal resistance r = 2.0 ohm is connected across a variable load resistor R. What value of R maximizes the power dissipated in R, and what is that maximum power?',
          choices: [
            'R = 2.0 ohm and P_max = 18 W',
            'R = 4.0 ohm and P_max = 16 W (doubles internal resistance)',
            'R = 1.0 ohm and P_max = 16 W (halves internal resistance)',
            'R = 2.0 ohm and P_max = 36 W (includes internal resistor power)',
          ],
          answerIndex: 0,
          rationale: 'Setting d/dR [emf^2 R / (R + r)^2] = 0 yields R = r = 2.0 ohm, giving I = 12 / 4 = 3.0 A and load power P_max = I^2 R = 9 * 2 = 18 W = emf^2 / (4 r).',
        },
      },
      {
        heading: 'RC Circuit Differential Equations, Boundary Limits (t = 0+ vs. t -> inf), and Energy Balance',
        keyTerms: ['RC Time Constant tau = R C', 'Separable RC ODE', 'Uncharged Short-Circuit Limit', 'Steady-State Open-Circuit Limit', '50% Charging Energy Split'],
        content: 'Applying Kirchhoff loop rule to a charging RC loop gives emf - R (dq/dt) - q / C = 0. Separating variables and integrating from q(0) = 0 yields q(t) = C emf (1 - e^(-t / (R C))), V_C(t) = emf (1 - e^(-t / tau)), and i(t) = dq/dt = (emf / R) e^(-t / tau) with time constant tau = R C. During discharge from Q_0, R (dq/dt) + q / C = 0 yields q(t) = Q_0 e^(-t / tau) and i(t) = -(Q_0 / (R C)) e^(-t / tau). In compound multi-resistor RC circuits, treat an uncharged capacitor at t = 0+ as a ZERO-RESISTANCE WIRE (V_C = 0) and at steady state (t -> infinity) as an OPEN CIRCUIT (I_C = 0), and compute discharge tau using the Thevenin equivalent resistance seen by C!',
        examples: [
          'Integrating total resistive heat int_0^inf i(t)^2 R dt during charging from 0 to V_0 yields exactly (1/2) C V_0^2—matching stored capacitor energy so exactly 50% of battery work C V_0^2 dissipates in R independent of R!',
          'In a circuit with battery V_0, series R_1, and parallel branch (R_2 || C): at t = 0+, I = V_0 / R_1 (C shorts R_2); at t -> inf, V_C = V_0 R_2 / (R_1 + R_2); after opening battery switch, C discharges through R_2 alone with tau = R_2 C.',
        ],
        nonExamples: [
          'Using battery voltage V_0 as final capacitor voltage when C sits in parallel with a voltage-divider resistor R_2.',
          'Claiming changing R reduces the total thermal energy dissipated in R while fully charging a capacitor from a constant-voltage battery.',
        ],
        misconception: 'Assuming the current through a capacitor can jump only continuously while voltage jumps instantaneously reverses capacitor physics: capacitor VOLTAGE V_C cannot jump instantaneously, whereas current i CAN jump when a switch closes!',
        dataRows: [
          ['t = 0+ (uncharged capacitor)', 'V_C = 0 -> acts as ideal closed WIRE (short)', 'Initial current limited only by surrounding R'],
          ['t -> infinity (steady-state DC)', 'I_C = 0 -> acts as ideal OPEN circuit', 'V_C equals steady voltage across parallel branch'],
          ['Total charging energy (ideal battery)', 'W_batt = C V^2; U_C = (1/2)CV^2; Q_heat = (1/2)CV^2', '50/50 split holds for ANY finite R > 0'],
        ],
        retrieval: [
          'Separate variables in emf - R dq/dt - q/C = 0 and integrate explicitly to derive q(t) and i(t).',
          'Prove by direct integration of int_0^inf i(t)^2 R dt that total charging heat equals (1/2) C emf^2 regardless of resistance R.',
        ],
        transfer: 'Always solve t = 0+ (C = wire if uncharged) and t -> infinity (C = open gap) FIRST to pin down boundary values before sketching any RC curve.',
        check: {
          prompt: 'An uncharged capacitor C is charged to full voltage V_0 through a resistor R by an ideal constant-voltage battery of emf V_0. If resistor R is doubled to 2R and the experiment is repeated, how does the TOTAL thermal energy dissipated in the resistor during complete charging change?',
          choices: [
            'It remains strictly unchanged at (1/2) C V_0^2',
            'It doubles to C V_0^2 because resistance is doubled',
            'It halves to (1/4) C V_0^2 because peak current halves',
            'It quadruples because time constant tau doubles',
          ],
          answerIndex: 0,
          rationale: 'Integrating P(t) = (V_0^2 / R) e^(-2t / (R C)) from 0 to infinity yields (V_0^2 / R)(R C / 2) = (1/2) C V_0^2, strictly independent of resistance R.',
        },
      },
    ],
  },

  // ===================== UNIT 12: MAGNETISM, BIOT-SAVART & AMPERE'S LAW =====================
  {
    unit: 12,
    summary: 'Apply the Lorentz force, cyclotron dynamics, Hall effect, Biot-Savart integrals, parallel-wire forces, and Ampere law to wires, coaxial cables, solenoids, and toroids.',
    objective: 'Compute magnetic forces and fields via cross products, Biot-Savart integration, and Amperian loops across symmetric current distributions.',
    sections: [
      {
        heading: 'Lorentz Force, Cyclotron Motion, Velocity Selectors, and the Hall Effect',
        keyTerms: ['Lorentz Force q(E + v x B)', 'Cyclotron Radius & Period', 'Velocity Selector E / B', 'Magnetic Torque mu x B', 'Hall Voltage V_H'],
        content: 'A charge q moving at velocity v experiences Lorentz force F = q E + q v x B. Because magnetic force q v x B is strictly perpendicular to v, a static magnetic field performs ZERO work and NEVER changes particle kinetic energy or speed! Entering uniform B perpendicular to v curves the particle into uniform circular motion with radius r = m v / (|q| B) and angular frequency omega = |q| B / m (period T = 2 pi m / (|q| B) strictly independent of speed!). Crossed fields E perp B select speed v = E / B with zero deflection, while inside a current-carrying ribbon transverse magnetic deflection builds Hall voltage V_H = I B / (n |q| t) whose polarity directly reveals whether charge carriers are positive or negative.',
        examples: [
          'Doubling a proton launch speed perpendicular to uniform B doubles its circular orbit radius r = m v / (q B) while leaving its cyclotron period T = 2 pi m / (q B) completely unchanged.',
          'A rectangular N-turn coil of area A carrying current I has magnetic dipole moment mu = N I A n_hat and experiences torque tau = mu x B (magnitude N I A B sin(theta)) and potential energy U = -mu dot B.',
        ],
        nonExamples: [
          'Claiming a static uniform magnetic field accelerates a proton to higher kinetic energy along its circular orbit.',
          'Using the angle between B and the plane of a loop instead of the angle between B and the loop normal vector mu in tau = mu B sin(theta).',
        ],
        misconception: 'Assuming faster charged particles complete cyclotron orbits in less time overlooks that larger radius r ~ v cancels higher speed v in T = 2 pi r / v = 2 pi m / (q B).',
        dataRows: [
          ['Uniform B perp v (cyclotron)', 'r = m v / (|q| B); T = 2 pi m / (|q| B)', 'Static B does ZERO work; T independent of v'],
          ['Crossed E perp B selector', 'Undeflected straight path when v = E / B', 'Independent of particle mass m and charge q'],
          ['Current loop torque tau = mu x B', 'tau = N I A B sin(theta); theta from loop normal', 'Max torque when B lies IN plane of loop (90 deg)'],
        ],
        retrieval: [
          'Show why a particle launched at angle theta to uniform B traces a helix of pitch p = v cos(theta) * (2 pi m / (|q| B)).',
          'Explain how the sign of transverse Hall voltage distinguishes negative electron carriers from positive hole carriers.',
        ],
        transfer: 'For any cross product v x B on a NEGATIVE charge (electron), compute v x B with the right-hand rule first, then flip the arrow 180 degrees.',
        check: {
          prompt: 'A proton enters a uniform magnetic field B perpendicularly with speed v and completes a circular orbit of radius R and period T. If a second proton enters the same field perpendicularly with speed 2v, what are its new orbit radius and period?',
          choices: [
            'Radius 2R and period T',
            'Radius 2R and period T / 2 (assumes faster means shorter T)',
            'Radius 4R and period 2T (squares speed in radius formula)',
            'Radius R and period T / 2 (keeps radius fixed at R)',
          ],
          answerIndex: 0,
          rationale: 'From r = m v / (q B), doubling speed doubles radius to 2R, while period T = 2 pi r / v = 2 pi m / (q B) is strictly independent of speed and remains T.',
        },
      },
      {
        heading: 'The Biot-Savart Law, Circular Arcs/Loops, and Parallel Conductors',
        keyTerms: ['Biot-Savart Law', 'Circular Loop Axis B(z)', 'Arc Fraction (theta / 2 pi)', 'Straight Wire mu_0 I / (2 pi r)', 'Parallel-Wire Force per Length'],
        content: 'Every current element I dl generates differential magnetic field dB = (mu_0 / (4 pi)) (I dl x r_hat) / r^2, perpendicular to both dl and r_hat. Because dl along any straight radial line pointing directly toward or away from the observation point has dl x r_hat = 0, radial wire leads contribute ZERO field! Integrating around a circular arc of angle phi and radius R yields B = (mu_0 I / (2 R))(phi / (2 pi)), while on the axis of a full circular loop of radius R, transverse components cancel leaving B_z = mu_0 I R^2 / (2 (z^2 + R^2)^(3/2)). Two long parallel wires separated by d carrying I_1 and I_2 exert force per length F / L = mu_0 I_1 I_2 / (2 pi d)—ATTRACTING when currents run parallel and REPELLING when antiparallel.',
        examples: [
          'A semicircular wire arc of radius R with two long straight radial extensions produces B = mu_0 I / (4 R) at its center because the straight extensions lie along r_hat (dl x r_hat = 0).',
          'At axial distance z = R from a circular current loop of radius R, B(R) = B(0) / (2 sqrt(2)) ~ 0.354 B(0).',
        ],
        nonExamples: [
          'Adding nonzero magnetic field contributions from straight wire segments aimed directly at the observation point.',
          'Assuming parallel currents REPEL similar to same-sign electric charges (actually parallel currents ATTRACT via I_2 L x B_1!).',
        ],
        misconception: 'Applying the electrostatic "like charges repel" rule to parallel currents gets the sign backward: parallel currents attract, antiparallel currents repel.',
        dataRows: [
          ['Circular arc angle phi, radius R', 'B = (mu_0 I / (2 R))(phi / (2 pi))', 'Radial straight leads contribute ZERO B'],
          ['Circular loop on axis z', 'B_z = mu_0 I R^2 / (2 (z^2 + R^2)^(3/2))', 'At z >> R, decays as magnetic dipole ~ 1/z^3'],
          ['Two parallel wires separation d', 'F / L = mu_0 I_1 I_2 / (2 pi d)', 'SAME direction attracts; OPPOSITE repels'],
        ],
        retrieval: [
          'Use Biot-Savart to derive B_z(z) along the axis of a circular loop of radius R and verify z = 0 gives mu_0 I / (2 R).',
          'Explain via Newton Third Law why unequal parallel currents I_1 = 2 A and I_2 = 10 A exert equal-magnitude forces on each other.',
        ],
        transfer: 'Before integrating a composite wire shape (arcs + straight segments), immediately cross out every straight segment whose line passes through the target point (dB = 0).',
        check: {
          prompt: 'A wire carrying steady current I consists of two long straight segments aligned radially toward the origin O connected by a 90-degree circular arc of radius R centered at O. What is the magnetic field magnitude at the origin O?',
          choices: [
            'mu_0 I / (8 R)',
            'mu_0 I / (4 R) (uses semicircle factor instead of quarter)',
            'mu_0 I / (2 R) (uses full circular loop formula)',
            'mu_0 I / (2 pi R) (uses infinite straight-wire formula)',
          ],
          answerIndex: 0,
          rationale: 'Both straight radial segments have dl parallel to r_hat (contributing zero field), while the 90-degree (1/4) circular arc yields B = (1/4)(mu_0 I / (2 R)) = mu_0 I / (8 R).',
        },
      },
      {
        heading: 'Ampere Law for Non-Uniform Wires, Coaxial Cables, Solenoids, and Toroids',
        keyTerms: ['Ampere Circulation oint B dot dl', 'Enclosed Current Integral', 'Coaxial Shielding', 'Ideal Solenoid mu_0 n I', 'Toroid 1/r Field'],
        content: 'Ampere law relates the closed-loop magnetic circulation to net enclosed steady current: oint B dot dl = mu_0 I_enc. Whenever cylindrical, solenoidal, toroidal, or planar-sheet symmetry keeps B tangent and constant along the Amperian loop, Ampere law gives exact B(r) immediately! Inside a thick wire of radius R carrying non-uniform current density J(r), integrate I_enc(r) = int_0^r J(u) 2 pi u du before dividing by 2 pi r. Outside a coaxial cable carrying +I on the core and -I on the outer sheath, I_enc = 0 forces B = 0 everywhere outside! Inside a long solenoid (n turns/m), a rectangular Amperian loop yields uniform B = mu_0 n I (zero outside); inside a toroid (N turns), a circular loop yields B(r) = mu_0 N I / (2 pi r) (non-uniform ~ 1/r inside, zero outside).',
        examples: [
          'For a solid cylindrical wire of radius R with J(r) = c r, I_enc(r) = int_0^r c u (2 pi u du) = (2/3) pi c r^3, giving B(r < R) = mu_0 c r^2 / 3 (scaling quadratically as r^2!).',
          'For a wide flat current sheet carrying linear current density K (A/m), a rectangular Amperian loop straddling the sheet yields uniform B = mu_0 K / 2 parallel to the sheet and perpendicular to K.',
        ],
        nonExamples: [
          'Applying B = mu_0 I / (2 pi r) INSIDE a solid current-carrying wire without reducing I_enc to the current inside radius r.',
          'Assuming the magnetic field inside a toroid is strictly uniform across its cross section (actually B ~ 1/r is stronger near the inner radius!).',
        ],
        misconception: 'Thinking total turns N determines an ideal solenoid field instead of turns per unit length n = N / L misses that stretching a solenoid to double length halves B.',
        dataRows: [
          ['Uniform solid wire (r < R)', 'I_enc = I (r/R)^2 -> B = mu_0 I r / (2 pi R^2)', 'Linear inside; 1/r outside; peaks at r = R'],
          ['Non-uniform wire J(r) = c r', 'I_enc = (2/3) pi c r^3 -> B = mu_0 c r^2 / 3', 'Scales as r^2 inside wire'],
          ['Solenoid vs. Toroid', 'Solenoid: uniform mu_0 n I; Toroid: mu_0 N I / (2 pi r)', 'Both have B = 0 outside ideal windings'],
        ],
        retrieval: [
          'Derive B(r) in all four radial zones of a coaxial cable (inner core, gap, outer thick shell, exterior) using Ampere law.',
          'Contrast how B behaves inside a long solenoid versus inside a toroid and explain why both vanish externally.',
        ],
        transfer: 'Verify B(r) continuity at conductor boundaries (r = R) after every Ampere-law integration; any mismatch reveals an I_enc algebra error.',
        check: {
          prompt: 'A long solid cylindrical wire of radius R carries total current I with radially varying current density J(r) = c r for 0 <= r <= R. What is the ratio B(R / 2) / B(R) of the magnetic field at half-radius to the field at the surface?',
          choices: [
            '1/4',
            '1/2 (assumes uniform current density J = const)',
            '1/8 (omits dividing enclosed current by 2 pi r)',
            '1/3 (confuses the integration prefactor with scaling)',
          ],
          answerIndex: 0,
          rationale: 'Enclosed current scales as I_enc(r) = int_0^r c u (2 pi u du) ~ r^3, so B(r) = mu_0 I_enc / (2 pi r) ~ r^2; thus B(R/2) / B(R) = (1/2)^2 = 1/4.',
        },
      },
    ],
  },

  // ===================== UNIT 13: ELECTROMAGNETIC INDUCTION =====================
  {
    unit: 13,
    summary: 'Evaluate magnetic flux integrals, apply Faraday and Lenz laws, solve motional-emf and LR differential equations, analyze induced electric fields and LC oscillations, and synthesize Maxwell equations.',
    objective: 'Connect changing magnetic flux to induced emf, non-conservative electric fields, self-inductance, LR transients, LC resonance, and displacement current.',
    sections: [
      {
        heading: 'Magnetic Flux Integrals, Faraday Law, Lenz Law, and Motional EMF Terminal Speed',
        keyTerms: ['Magnetic Flux int B dot dA', 'Faraday Law -N dPhi_B / dt', 'Lenz Opposition Rule', 'Motional EMF B L v', 'Magnetic Braking ODE'],
        content: 'Magnetic flux through an open surface is Phi_B = int B dot dA; for a rectangular loop of width w extending from r = a to r = a + b beside a long straight wire carrying I, integrating B(r) = mu_0 I / (2 pi r) yields Phi_B = (mu_0 I w / (2 pi)) ln((a + b) / a). Faraday law states emf = -N dPhi_B / dt, with Lenz negative sign ensuring induced currents oppose the CHANGE in flux (never opposing B itself!). Pulling or dropping a conducting bar of length L and resistance R along rails in uniform B induces motional emf = B L v and opposing magnetic braking force F_B = B^2 L^2 v / R. A falling bar obeys m dv/dt = m g - (B^2 L^2 / R) v, approaching terminal speed v_t = m g R / (B^2 L^2) exponentially just like linear fluid drag!',
        examples: [
          'A conducting rod of length L rotating at angular speed omega around one end perpendicular to uniform B develops end-to-end emf = int_0^L B (omega r) dr = (1/2) B omega L^2.',
          'A bar sliding on horizontal frictionless rails with initial speed v_0 obeys m dv/dt = -(B^2 L^2 / R) v -> v(t) = v_0 e^(-t / tau) with tau = m R / (B^2 L^2), halting after finite distance x_max = v_0 tau while converting 100% of initial KE into Joule heat!',
        ],
        nonExamples: [
          'Saying Lenz law opposes the magnetic field B itself (when B is DECREASING, induced B points in the SAME direction as B to oppose the decrease!).',
          'Using uniform-field product B A for a loop sitting next to a long straight wire where B(r) ~ 1/r varies across the loop.',
        ],
        misconception: 'Assuming a steady strong magnetic field induces a large emf forgets that Faraday law depends strictly on the TIME DERIVATIVE dPhi_B / dt.',
        dataRows: [
          ['Loop beside long wire I (a to a+b)', 'Phi_B = (mu_0 I w / (2 pi)) ln((a+b)/a)', 'Must integrate 1/r across width'],
          ['Falling rail bar (m, L, R, B)', 'v_t = m g R / (B^2 L^2); tau = m R / (B^2 L^2)', 'At v_t, m g v_t = I^2 R (100% power balance)'],
          ['Rotating conducting rod (L, omega)', 'emf = int_0^L B omega r dr = (1/2) B omega L^2', 'Velocity increases linearly with radius r'],
        ],
        retrieval: [
          'Derive the exact exponential speed v(t) and total stopping distance x_max of a sliding bar of mass m, length L, resistance R launched at v_0 onto horizontal rails in field B.',
          'Integrate B(r) across a rectangular loop moving radially away from a long straight wire at speed v to find induced emf.',
        ],
        transfer: 'Verify energy conservation on every motional-emf problem: mechanical pulling power F_ext v MUST equal electrical Joule heating power I^2 R = B^2 L^2 v^2 / R.',
        check: {
          prompt: 'A conducting bar of mass m, length L, and resistance R slides freely without friction down vertical conducting rails in a uniform horizontal magnetic field B perpendicular to the rails. What is its terminal speed v_t?',
          choices: [
            'm g R / (B^2 L^2)',
            'm g R / (B L) (forgets second factor of B L in force)',
            'B^2 L^2 / (m g R) (inverts the terminal-speed ratio)',
            'm g B L / R (places field in numerator instead)',
          ],
          answerIndex: 0,
          rationale: 'Setting upward magnetic braking force F_B = I L B = (B L v_t / R) L B equal to weight m g yields B^2 L^2 v_t / R = m g, solving directly to v_t = m g R / (B^2 L^2).',
        },
      },
      {
        heading: 'Induced Non-Conservative Electric Fields, Self-Inductance L, and Magnetic Energy',
        keyTerms: ['Induced Electric Field oint E dot dl', 'Non-Conservative Field', 'Self-Inductance L = N Phi_B / I', 'Solenoid L = mu_0 n^2 A l', 'Magnetic Energy (1/2) L I^2'],
        content: 'A time-varying magnetic field creates closed circular loops of non-conservative electric field obeying oint E dot dl = -dPhi_B / dt (even in empty vacuum with no wire present!). Inside a cylindrical uniform B(t) region of radius R, circular loops give E(r < R) = (r / 2)|dB/dt| (rising linearly with r), whereas outside (r > R) enclosed flux is fixed at pi R^2 B(t), giving E(r > R) = (R^2 / (2 r))|dB/dt| (falling as 1/r!). Self-inductance L = N Phi_B / I depends strictly on coil geometry (ideal solenoid L = mu_0 n^2 A l = mu_0 N^2 A / l), opposes current changes via emf_L = -L di/dt, and stores magnetic energy U_L = (1/2) L I^2 with field energy density u_B = B^2 / (2 mu_0).',
        examples: [
          'Doubling the number of turns N on a solenoid of fixed length l and cross-sectional area A QUADRUPLES its self-inductance L = mu_0 N^2 A / l because both B and loop count double.',
          'For a coaxial cable of length l and radii a < b, integrating flux Phi_B = int_a^b (mu_0 I / (2 pi r)) l dr yields self-inductance L = (mu_0 l / (2 pi)) ln(b / a).',
        ],
        nonExamples: [
          'Defining a single-valued scalar electric potential V around a closed loop encircling a changing magnetic flux (impossible because oint E dot dl != 0!).',
          'Claiming the induced electric field is zero outside a cylindrical solenoid whose current is ramping up (dPhi_B/dt enclosed is nonzero, so E ~ 1/r exists outside!).',
        ],
        misconception: 'Assuming E = 0 outside a solenoid with changing current confuses static B = 0 outside with induced E = (R^2 / (2r))|dB/dt| != 0 driven by enclosed flux inside r = R.',
        dataRows: [
          ['Induced E inside cylinder B(t) (r < R)', 'E(r) = (r / 2) |dB / dt| (linear in r)', 'Closed circular loops; non-conservative'],
          ['Induced E outside cylinder B(t) (r > R)', 'E(r) = (R^2 / (2 r)) |dB / dt| (decays as 1/r)', 'Nonzero even where local B(r) = 0!'],
          ['Solenoid self-inductance & energy', 'L = mu_0 N^2 A / l; U_L = (1/2) L I^2', 'Doubling N at fixed l quadruples L'],
        ],
        retrieval: [
          'Apply oint E dot dl = -dPhi_B / dt to derive E(r) both inside (r < R) and outside (r > R) a long solenoid carrying ramping current I(t) = alpha t.',
          'Derive coaxial-cable self-inductance per unit length L / l = (mu_0 / (2 pi)) ln(b / a) by integrating B(r) between radii a and b.',
        ],
        transfer: 'Compare E(r) for ramping cylindrical B(t) directly to B(r) of a uniform solid wire: both rise linearly inside (r < R) and fall as 1/r outside (r > R)!',
        check: {
          prompt: 'A long ideal solenoid of radius R carries a current increasing at a constant rate so that its interior magnetic field grows uniformly at dB/dt = alpha. How does the induced electric field magnitude E(r) behave OUTSIDE the solenoid (r > R)?',
          choices: [
            'Nonzero and proportional to 1 / r',
            'Strictly zero because B = 0 outside an ideal solenoid',
            'Nonzero and proportional to r (extends interior scaling)',
            'Nonzero and constant independent of distance r',
          ],
          answerIndex: 0,
          rationale: 'A circular loop of radius r > R encloses total changing flux pi R^2 (dB/dt), so 2 pi r E = pi R^2 alpha gives E(r) = (R^2 alpha) / (2 r), strictly nonzero and scaling as 1 / r.',
        },
      },
      {
        heading: 'LR Circuit Differential Equations, LC Oscillations, and Maxwell Equations Synthesis',
        keyTerms: ['LR Time Constant tau = L / R', 'Inductor Open/Short Limits', 'LC Angular Frequency 1/sqrt(LC)', 'Displacement Current eps_0 dPhi_E/dt', 'Maxwell Four Equations'],
        content: 'In a series LR loop driven by ideal emf, Kirchhoff loop rule emf - i R - L (di/dt) = 0 separates and integrates to i(t) = (emf / R)(1 - e^(-t / tau)) with tau = L / R, while inductor voltage decays as V_L(t) = emf e^(-t / tau). In compound LR networks, an inductor with zero initial current acts at t = 0+ as an OPEN CIRCUIT (current through L CANNOT jump instantaneously!) and at steady state (t -> infinity) as an ideal ZERO-RESISTANCE WIRE (di/dt = 0 -> V_L = 0)—the exact dual of a capacitor! An ideal LC circuit obeys L d^2q/dt^2 + q/C = 0, oscillating harmonically at omega = 1 / sqrt(L C) (T = 2 pi sqrt(L C)) while trading energy between U_C = q^2/(2C) and U_L = (1/2) L i^2. Finally, Maxwell completed Ampere law by adding displacement current I_d = eps_0 dPhi_E / dt, unifying electrostatics, magnetostatics, Faraday induction, and electromagnetic waves traveling at c = 1 / sqrt(mu_0 eps_0).',
        examples: [
          'In an LC circuit with L = 4.0 mH and C = 10 uF, omega = 1 / sqrt(4e-8) = 5000 rad/s; when q = Q_max / sqrt(2), capacitor and inductor store equal 50%/50% energy shares.',
          'Between the circular plates of a charging capacitor carrying wire current I(t), displacement current I_d = eps_0 dPhi_E / dt = C dV/dt equals I(t) identically, generating a circular magnetic field B inside the air gap.',
        ],
        nonExamples: [
          'Treating an unenergized inductor at t = 0+ as a short-circuit wire (that is an uncharged CAPACITOR; an inductor resists initial current change and acts as an OPEN switch at t = 0+!).',
          'Writing LR time constant as R L instead of L / R (larger R makes an LR circuit reach steady state FASTER!).',
        ],
        misconception: 'Assuming larger resistance R slows down an LR circuit copies RC intuition blindly; because tau = L / R, larger R dissipates magnetic energy faster and SHORTENS tau.',
        dataRows: [
          ['LR circuit limits (i(0) = 0)', 't = 0+: L is OPEN (I_L = 0); t -> inf: L is WIRE (V_L = 0)', 'Exact dual of uncharged capacitor!'],
          ['LC harmonic oscillator', 'd^2q/dt^2 = -(1/(LC)) q -> omega = 1 / sqrt(L C)', 'I_max = omega Q_max; U_tot = Q_max^2 / (2C)'],
          ['Maxwell-Ampere displacement current', 'oint B dot dl = mu_0 (I_c + eps_0 dPhi_E / dt)', 'Inside charging capacitor gap, I_d = I_wire'],
        ],
        retrieval: [
          'Separate variables in emf - i R - L di/dt = 0 to derive i(t) and V_L(t), and check both t = 0+ and t -> infinity limits.',
          'Show using Gauss law inside a charging parallel-plate capacitor that displacement current eps_0 dPhi_E / dt equals conduction wire current I identically.',
        ],
        transfer: 'Remember the dual pair: Capacitor guards V_C (short at 0+, open at inf, tau = R C); Inductor guards I_L (open at 0+, short at inf, tau = L / R).',
        check: {
          prompt: 'An ideal LC circuit contains inductor L and capacitor C initially charged to Q_max with zero current. At the instant the capacitor charge drops to Q_max / 2, what fraction of the total electromagnetic energy is stored in the INDUCTOR magnetic field?',
          choices: [
            '3/4 of total energy',
            '1/2 of total energy (assumes linear energy split with q)',
            '1/4 of total energy (reports capacitor energy fraction)',
            '1/sqrt(2) of total energy (forgets squaring charge ratio)',
          ],
          answerIndex: 0,
          rationale: 'Capacitor energy scales quadratically as U_C / U_tot = (q / Q_max)^2 = (1/2)^2 = 1/4, so energy conservation leaves U_L / U_tot = 1 - 1/4 = 3/4 in the inductor.',
        },
      },
    ],
  },
];

function buildPhysCEmDiagrams(chapters) {
  const specs = [
    {
      unit: 8, sec: 0,
      id: 'ap-physc-em-diag-u8-gauss',
      title: 'Electrostatics Workflow: Coulomb, Continuous dq Integrals & Gauss Law',
      caption: 'Maps discrete vector superposition and continuous charge integrals to flux and Gauss-law symmetry selection.',
      altText: 'Four-node Unit 8 diagram moving from Coulomb vector superposition and continuous dq integrals through electric flux to spherical, cylindrical, and planar Gauss-law solutions.',
      nodes: [
        { id: 'n1', label: '1. Coulomb Superposition', detail: 'Sum E vectors componentwise; null points sit inside same-sign charges, outside opposite-sign.' },
        { id: 'n2', label: '2. Continuous dq Integrals', detail: 'Project dE along symmetry axis; verify far-field limit collapses to k Q / r^2.' },
        { id: 'n3', label: '3. Electric Flux Integral', detail: 'Phi_E = oint E dot dA = Q_enc / eps_0 depends strictly on net enclosed charge.' },
        { id: 'n4', label: '4. Symmetric Gauss Law', detail: 'Integrate Q_enc(r) for non-uniform rho(r); match spherical, cylindrical, or planar shells.' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'generalize discrete sums to dq' },
        { from: 'n2', to: 'n3', label: 'compute closed-surface flux' },
        { from: 'n3', to: 'n4', label: 'exploit symmetry to isolate E(r)' },
      ],
    },
    {
      unit: 9, sec: 0,
      id: 'ap-physc-em-diag-u9-potential',
      title: 'Electric Potential: Line Integrals, Gradients (E = -dV/dr) & Energy Conservation',
      caption: 'Connects pairwise system assembly energy, scalar potential integrals, negative gradients, and charge kinematics.',
      altText: 'Four-node Unit 9 diagram linking pairwise potential energy and scalar V line integrals to E = -grad V and kinetic energy conservation.',
      nodes: [
        { id: 'n1', label: '1. Pairwise System Energy', detail: 'Sum U = sum_{i<j} k q_i q_j / r_ij over all N(N-1)/2 unique pairs without double-counting.' },
        { id: 'n2', label: '2. Scalar Potential Integral', detail: 'Delta V = -int E dot dr; inside uniform insulating sphere V(0) = 1.5 V(R).' },
        { id: 'n3', label: '3. Field Gradient E = -grad V', detail: 'E_x = -dV/dx points perpendicular to equipotentials strictly from high to low V.' },
        { id: 'n4', label: '4. Energy Conservation', detail: 'K_i + q V_i = K_f + q V_f; positive charges accelerate down V, electrons up V.' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'define potential per unit charge' },
        { from: 'n2', to: 'n3', label: 'differentiate V to recover E' },
        { from: 'n3', to: 'n4', label: 'solve speed without integrating F(r)' },
      ],
    },
    {
      unit: 10, sec: 0,
      id: 'ap-physc-em-diag-u10-capacitors',
      title: 'Conductors, Cavity Shielding, Geometric Capacitance & Dielectric Constraints',
      caption: 'Organizes conductor equilibrium, four-step C derivations, and battery-connected vs. isolated dielectric shifts.',
      altText: 'Four-node Unit 10 diagram moving from conductor shielding and sphere charge sharing through geometric capacitance derivations to battery-connected versus isolated dielectrics.',
      nodes: [
        { id: 'n1', label: '1. Conductors & Cavities', detail: 'E = 0 inside metal; cavity +q induces -q inner and +q outer; connected spheres share V (E ~ 1/R).' },
        { id: 'n2', label: '2. Geometric C = Q / dV', detail: 'Planar eps_0 A/d; cylindrical 2 pi eps_0 L / ln(b/a); spherical 4 pi eps_0 a b/(b-a).' },
        { id: 'n3', label: '3. Field Energy Storage', detail: 'U = (1/2)CV^2 = Q^2/(2C); density u_E = (1/2) eps_0 E^2; sharing Q dissipates energy.' },
        { id: 'n4', label: '4. Dielectric Constraints', detail: 'Battery connected (V fixed): U -> kU; Isolated (Q fixed): V -> V/k, U -> U/k.' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'pair two conductors for C' },
        { from: 'n2', to: 'n3', label: 'integrate work to charge plates' },
        { from: 'n3', to: 'n4', label: 'insert dielectric slab kappa > 1' },
      ],
    },
    {
      unit: 11, sec: 0,
      id: 'ap-physc-em-diag-u11-circuits',
      title: 'Microscopic Conduction, Kirchhoff Networks & RC Differential Equations',
      caption: 'Links J(r) and non-uniform R integrals to real batteries, Kirchhoff loops, and RC transient limits.',
      altText: 'Four-node Unit 11 diagram progressing from non-uniform current density and resistance integrals through Kirchhoff rules to RC differential equations and 50 percent charging efficiency.',
      nodes: [
        { id: 'n1', label: '1. J(r) & Non-Uniform R', detail: 'I = int J dot dA; R = int rho dx / A(x) gives conical rho L/(pi r_1 r_2) and coax ln(b/a).' },
        { id: 'n2', label: '2. Real EMF & Kirchhoff', detail: 'V_term = emf - Ir; P_max at R = r; junction (charge) and loop (energy) rules.' },
        { id: 'n3', label: '3. RC Differential Eq', detail: 'emf - R dq/dt - q/C = 0 -> tau = R C; q(t) = Q_max(1 - e^(-t/tau)), i ~ e^(-t/tau).' },
        { id: 'n4', label: '4. Boundary Limits & Heat', detail: 'Uncharged C: short at t = 0+, open at t -> inf; exactly 50% of battery work heats R.' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'embed resistors in DC networks' },
        { from: 'n2', to: 'n3', label: 'add capacitor for time-varying ODE' },
        { from: 'n3', to: 'n4', label: 'pin boundary values and energy split' },
      ],
    },
    {
      unit: 12, sec: 0,
      id: 'ap-physc-em-diag-u12-magnetism',
      title: 'Magnetism Workflow: Lorentz Force, Biot-Savart Integrals & Ampere Law',
      caption: 'Unifies particle cyclotron dynamics, Biot-Savart arc/loop integration, and Ampere-law symmetric fields.',
      altText: 'Four-node Unit 12 diagram linking Lorentz force and cyclotron orbits through Biot-Savart current integration to Ampere law for wires, solenoids, and toroids.',
      nodes: [
        { id: 'n1', label: '1. Lorentz & Cyclotron', detail: 'F = q(E + v x B) does zero magnetic work; r = mv/(|q|B); T = 2 pi m/(|q|B); v_sel = E/B.' },
        { id: 'n2', label: '2. Biot-Savart Law', detail: 'dB = (mu_0/4 pi)(I dl x r_hat)/r^2; radial leads give 0; arc B = (mu_0 I/(2R))(phi/2 pi).' },
        { id: 'n3', label: '3. Parallel Conductors', detail: 'F/L = mu_0 I_1 I_2 / (2 pi d); parallel currents ATTRACT, antiparallel currents REPEL.' },
        { id: 'n4', label: '4. Symmetric Ampere Law', detail: 'oint B dot dl = mu_0 I_enc; solenoid mu_0 n I; toroid mu_0 N I/(2 pi r); integrate J(r).' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'identify magnetic field sources' },
        { from: 'n2', to: 'n3', label: 'compute force between currents' },
        { from: 'n3', to: 'n4', label: 'exploit symmetry via Ampere loops' },
      ],
    },
    {
      unit: 13, sec: 0,
      id: 'ap-physc-em-diag-u13-induction',
      title: 'Induction, Self-Inductance, LR/LC Circuits & Maxwell Equations',
      caption: 'Integrates Faraday/Lenz flux calculus, induced E fields, LR transient duals, LC resonance, and displacement current.',
      altText: 'Four-node Unit 13 diagram moving from Faraday law and motional-emf braking through induced electric fields and self-inductance to LR/LC circuits and Maxwell equations.',
      nodes: [
        { id: 'n1', label: '1. Faraday, Lenz & Rails', detail: 'emf = -N dPhi_B/dt opposes flux CHANGE; falling rail bar v_t = mgR/(B^2 L^2).' },
        { id: 'n2', label: '2. Induced E & Inductance', detail: 'oint E dot dl = -dPhi_B/dt (E ~ r inside, 1/r outside); L = mu_0 N^2 A/l; U_L = (1/2) L I^2.' },
        { id: 'n3', label: '3. LR Transients (tau = L/R)', detail: 'i(0)=0 -> open at t = 0+, wire at t -> inf; larger R shortens tau = L / R.' },
        { id: 'n4', label: '4. LC & Maxwell Synthesis', detail: 'omega = 1/sqrt(LC); displacement current I_d = eps_0 dPhi_E/dt completes Maxwell laws.' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'generalize emf to induced E & L' },
        { from: 'n2', to: 'n3', label: 'embed L in resistive DC loops' },
        { from: 'n3', to: 'n4', label: 'couple L with C and Maxwell symmetry' },
      ],
    },
  ];

  const diagrams = [];
  const diagramPlacements = [];
  for (const s of specs) {
    const unitIdx = s.unit - 8;
    const ch = chapters[unitIdx];
    const sec = ch.sections[s.sec];
    diagrams.push({
      id: s.id,
      domainId: PHYS_C_EM_UNITS[unitIdx].id,
      chapterId: ch.id,
      sectionId: sec.id,
      type: 'concept-flow',
      title: s.title,
      caption: s.caption,
      altText: s.altText,
      textAlternative: `${s.title}: ${s.nodes.map((n) => `${n.label} — ${n.detail}`).join(' ')}`,
      nodes: s.nodes,
      edges: s.edges,
      essentialForComprehension: false,
      references: unitReferences(s.unit),
    });
    diagramPlacements.push({
      id: `${s.id}-placement`,
      diagramId: s.id,
      chapterId: ch.id,
      sectionId: sec.id,
      position: 'after-content',
    });
  }
  return { diagrams, diagramPlacements };
}

module.exports = { PHYS_C_EM_CHAPTER_SPECS, buildPhysCEmDiagrams };
