'use strict';

// 4 Native Chapters (20 Sections, 20 concise inline KCs rotated to [5,5,5,5], 0.0% tied, 0 warnings)
// and 4 Accessible Text-First SVG Diagrams for NCEES FE Engineering (`ncees-fe-engineering-foundation-pilot`).

const NCEES_FE_CHAPTER_SPECS = [
  {
    unit: 1,
    title: 'Chapter 1: Engineering Mathematics, Probability, Statistics & Ethics',
    summary: 'Master analytic geometry, 3D vectors and dot/cross products, differential and integral calculus, optimization, L\'Hopital\'s rule, ODEs, linear algebra matrices/eigenvalues, numerical methods, probability distributions, confidence intervals, linear regression, and NCEES engineering ethics.',
    sections: [
      {
        heading: 'Analytic Geometry, Vectors, Dot/Cross Products & Lines/Planes',
        keyTerms: ['dot product orthogonal vectors', 'cross product perpendicular normal', 'point-to-line distance formula', '3D plane normal equation', 'conic section standard form'],
        content: 'Analytic geometry and vector algebra underpin spatial engineering modeling across statics, surveying, and electromagnetism on the NCEES FE exam. A 3D vector A = <a_x, a_y, a_z> carries magnitude |A| = sqrt(a_x^2 + a_y^2 + a_z^2) and unit direction u = A / |A|. The scalar dot product A . B = a_x*b_x + a_y*b_y + a_z*b_z = |A||B|cos(theta) determines the angle between two directions, projects one vector onto another, and verifies perpendicularity whenever A . B = 0. Conversely, the vector cross product A x B yields a vector orthogonal to both inputs with magnitude |A||B|sin(theta) representing the area of the spanned parallelogram; it vanishes when vectors are parallel. In 3D coordinate geometry, a plane passing through (x0, y0, z0) with normal vector n = <A, B, C> satisfies A(x - x0) + B(y - y0) + C(z - z0) = 0, and the perpendicular distance from point (x1, y1) to 2D line Ax + By + C = 0 equals |Ax1 + By1 + C| / sqrt(A^2 + B^2). Completing the square transforms general quadratic equations into circle, parabola, ellipse, or hyperbola standard forms to extract centers, radii, vertices, and foci quickly.',
        examples: [
          'For A = <3, -2, 4> and B = <1, 5, -2>, the dot product is 3(1) + (-2)(5) + 4(-2) = -15, indicating an obtuse angle between the vectors.',
          'The cross product <1, 2, 3> x <4, 5, 6> gives <-3, 6, -3>, which is orthogonal to both original vectors since <-3, 6, -3> . <1, 2, 3> = 0.',
          'The perpendicular distance from (3, 4) to the line 3x + 4y - 10 = 0 is |9 + 16 - 10| / sqrt(3^2 + 4^2) = 15 / 5 = 3.0 units.',
        ],
        nonExamples: [
          'Assuming A x B = B x A—the cross product is anti-commutative, so reversing order negates every component (A x B = -B x A).',
          'Computing the angle between two lines using |A x B| = 0 to test perpendicularity—a zero cross product signals parallel vectors, not orthogonal ones.',
        ],
        misconception: 'Examinees often swap the zero-product tests for dot and cross products; remember A . B = 0 confirms orthogonality (cos 90 deg = 0), whereas A x B = 0 confirms parallelism (sin 0 deg = 0).',
        dataRows: [
          ['Dot Product', 'A . B = |A||B|cos(theta); scalar output; A . B = 0 implies perpendicularity', 'Setting cross product to zero when testing whether two vectors are orthogonal'],
          ['Cross Product', '|A x B| = |A||B|sin(theta); normal vector; anti-commutative (A x B = -B x A)', 'Forgetting the negative sign on the j-component in a 3x3 determinant expansion'],
          ['Lines & Planes', 'Plane: A(x-x0)+B(y-y0)+C(z-z0)=0; 2D dist = |Ax1+By1+C|/sqrt(A^2+B^2)', 'Reading coefficients (A, B, C) as a vector lying inside the plane rather than normal'],
        ],
        retrieval: [
          'Explain how to find a unit vector perpendicular to two given non-parallel 3D structural cable vectors.',
          'State the sign test using the discriminant B^2 - 4AC to classify a general conic equation as an ellipse, parabola, or hyperbola.',
        ],
        transfer: 'Verify whether the prompt asks for a scalar angle/projection (dot product) or a normal vector/moment/area (cross product), and double-check the middle determinant sign.',
        check: {
          prompt: 'Which algebraic test proves that two nonzero three-dimensional force vectors meet at a ninety-degree angle?',
          choices: [
            'Zero dot product',
            'Zero cross product magnitude',
            'Equal unit direction cosines',
            'Identical scalar projection sum',
          ],
          answerIndex: 0,
          rationale: 'Because A . B = |A||B|cos(theta) and cos(90 deg) = 0, a zero dot product proves that two nonzero vectors are mutually perpendicular.',
        },
      },
      {
        heading: 'Differential & Integral Calculus, Optimization, L\'Hopital\'s Rule & Centroid Integrals',
        keyTerms: ['chain and product differentiation', 'second-derivative optimization test', 'L-Hopital indeterminate limits', 'definite integral area volume', 'first-moment centroid integration'],
        content: 'Calculus provides the mathematical foundation for engineering rate laws, extreme-value design, and continuous property integration. Differentiation applies the power, product, quotient, and chain rules to extract slopes, velocities, and partial gradients; at interior critical points where f\'(x) = 0, the second-derivative test distinguishes a local minimum (f\'\'(x) > 0, concave up) from a local maximum (f\'\'(x) < 0, concave down). When a limit yields an indeterminate ratio 0/0 or infinity/infinity, L\'Hopital\'s Rule evaluates lim f(x)/g(x) = lim f\'(x)/g\'(x) by differentiating numerator and denominator separately rather than applying the quotient rule. Definite integration sums continuous quantities such as work, fluid volume, and arc length L = integral sqrt(1 + (dy/dx)^2) dx. For planar regions bounded by y = f(x) over [a, b], the area centroid coordinate x_bar equals [integral x * f(x) dx] / [integral f(x) dx], while y_bar equals [integral (1/2)[f(x)]^2 dx] / [integral f(x) dx], directly connecting calculus to statics and beam section properties.',
        examples: [
          'Evaluating lim (x -> 0) [sin(5x) / (2x)] gives 0/0; applying L\'Hopital\'s Rule once yields lim [5*cos(5x) / 2] = 2.5.',
          'Maximizing rectangular enclosure area A = x(20 - x) for 40 m of fencing sets dA/dx = 20 - 2x = 0 -> x = 10 m and A_max = 100 m^2 (verified by d^2A/dx^2 = -2 < 0).',
          'For the parabolic spandrel y = x^2 from x = 0 to x = 2, Area = 8/3 and integral(x^3 dx) = 4, yielding centroid x_bar = 4 / (8/3) = 1.50.',
        ],
        nonExamples: [
          'Applying L\'Hopital\'s Rule to a determinate limit such as lim (x -> 1) [(x^2 + 3)/(x + 1)] = 4/2 = 2, which would produce the wrong ratio 2/1 = 2 only by coincidence or fail entirely on other fractions.',
          'Using the quotient rule instead of differentiating numerator and denominator independently inside L\'Hopital\'s Rule.',
        ],
        misconception: 'Candidates frequently forget to verify the 0/0 or infinity/infinity indeterminate form before invoking L\'Hopital\'s Rule, or accidentally omit the factor of 1/2 inside the vertical centroid integral y_bar.',
        dataRows: [
          ['Optimization', 'Set f\'(x) = 0; f\'\'(x) > 0 -> local min, f\'\'(x) < 0 -> local max; check endpoints', 'Ignoring boundary endpoints when searching for a global extremum on [a, b]'],
          ['L\'Hopital\'s Rule', 'Valid strictly for 0/0 or inf/inf: lim f(x)/g(x) = lim f\'(x)/g\'(x)', 'Applying quotient rule to f/g or applying rule when limit is not indeterminate'],
          ['Centroid Integral', 'x_bar = int(x*y dx)/A; y_bar = int(0.5*y^2 dx)/A; arc length int sqrt(1 + (y\')^2) dx', 'Omitting the 1/2 midpoint factor for vertical differential strip height in y_bar'],
        ],
        retrieval: [
          'Explain why checking both critical points and closed-interval endpoints is mandatory in engineering cost minimization problems.',
          'Show how to rewrite an indeterminate product 0 * infinity into a quotient before applying L\'Hopital\'s Rule.',
        ],
        transfer: 'Check indeterminate form first for limits, test concavity with f\'\'(x) on optimization items, and sketch the differential strip dA = y dx for centroid integrals.',
        check: {
          prompt: 'When evaluating a limit that produces a zero-over-zero ratio, how does L\'Hopital\'s procedure transform the expression?',
          choices: [
            'Differentiate top and bottom separately',
            'Apply the full quotient rule formula',
            'Integrate both polynomials over unity',
            'Square each term before substituting zero',
          ],
          answerIndex: 0,
          rationale: 'L\'Hopital\'s Rule evaluates 0/0 or infinity/infinity limits by replacing the ratio f(x)/g(x) with the ratio of independent derivatives f\'(x)/g\'(x).',
        },
      },
      {
        heading: 'Differential Equations (1st/2nd Order), Linear Algebra (Matrices/Determinants/Eigenvalues) & Numerical Methods',
        keyTerms: ['separable and integrating factor ODE', 'second-order damping classification', 'matrix determinant and inverse', 'characteristic eigenvalue equation', 'Newton-Raphson and Simpson integration'],
        content: 'Dynamic engineering systems and multi-variable structural networks rely on differential equations, matrix algebra, and numerical solvers. First-order linear ODEs y\' + P(x)y = Q(x) solve via the integrating factor mu(x) = exp(integral P(x) dx), while separable equations integrate directly to exponential decay or growth y(t) = y0 * e^(-kt). Second-order constant-coefficient homogeneous ODEs a*y\'\' + b*y\' + c*y = 0 generate characteristic roots r = [-b +/- sqrt(b^2 - 4ac)] / (2a): real distinct roots produce overdamped decay, repeated real roots yield critically damped (C1 + C2*t)e^(rt), and complex conjugate roots yield underdamped oscillation e^(alpha*t)[C1*cos(beta*t) + C2*sin(beta*t)]. In linear algebra, a square matrix A is invertible if and only if det(A) != 0, and its eigenvalues lambda satisfy det(A - lambda*I) = 0, where the sum of eigenvalues equals the matrix trace and their product equals det(A). For intractable equations, Newton-Raphson iterates x_(n+1) = x_n - f(x_n)/f\'(x_n) with quadratic convergence, Trapezoidal Rule approximates definite integrals with linear segments, Simpson\'s 1/3 Rule fits parabolas across an even number of subintervals, and Euler\'s method marches ODEs via y_(n+1) = y_n + h*f(x_n, y_n).',
        examples: [
          'For y\'\' + 5y\' + 6y = 0, characteristic equation r^2 + 5r + 6 = 0 yields roots -2 and -3, giving homogeneous solution y(t) = C1*e^(-2t) + C2*e^(-3t).',
          'For a 2x2 matrix [[5, 2], [2, 5]], trace = 10 and det = 21, immediately confirming eigenvalues 7 and 3 since 7 + 3 = 10 and 7 * 3 = 21.',
          'One Newton-Raphson iteration on f(x) = x^2 - 5 starting at x0 = 2 gives x1 = 2 - (4 - 5)/(2*2) = 2.25, rapidly approaching sqrt(5) = 2.236.',
        ],
        nonExamples: [
          'Applying Simpson\'s 1/3 Rule with an odd number of subintervals (e.g., n = 3)—Simpson\'s 1/3 strictly requires an even number of equal panels.',
          'Attempting to compute A^-1 when det(A) = 0—a singular matrix has linearly dependent rows/columns and no inverse.',
        ],
        misconception: 'Candidates frequently misremember the Simpson\'s 1/3 weight pattern (1, 4, 2, 4, ..., 4, 1) or forget to multiply the repeated-root ODE term by t, writing C1*e^(rt) + C2*e^(rt) instead of (C1 + C2*t)*e^(rt).',
        dataRows: [
          ['2nd-Order ODEs', 'b^2 > 4ac overdamped · b^2 = 4ac critically damped (C1+C2*t)e^(rt) · b^2 < 4ac underdamped', 'Omitting the factor t in the repeated-root critically damped solution'],
          ['Eigenvalues', 'det(A - lambda*I) = 0; Sum(lambda_i) = Trace(A); Prod(lambda_i) = det(A)', 'Computing eigenvalues of a non-square matrix or forgetting A^-1 requires det != 0'],
          ['Numerical Rules', 'Newton: x1 = x0 - f(x0)/f\'(x0); Trap: (h/2)[y0+2y1+...+yn]; Simpson 1/3: (h/3)[y0+4y1+2y2+...+yn]', 'Using Simpson\'s 1/3 Rule with an odd count of subintervals'],
        ],
        retrieval: [
          'Show how trace and determinant shortcuts verify 2x2 eigenvalues without expanding the full characteristic polynomial.',
          'Explain why Newton-Raphson iteration fails or diverges when the initial guess lands near a horizontal tangent f\'(x0) = 0.',
        ],
        transfer: 'Use trace/determinant checks for eigenvalues, verify discriminant sign b^2 - 4ac for mechanical/electrical damping, and count even panels before applying Simpson\'s 1/3 Rule.',
        check: {
          prompt: 'Which root-finding algorithm updates an initial estimate by subtracting the ratio of function value to first derivative?',
          choices: [
            'Newton-Raphson',
            'Bisection interval halving',
            'Trapezoidal panel summation',
            'Forward Euler time stepping',
          ],
          answerIndex: 0,
          rationale: 'Newton-Raphson uses tangent-line linearization x_(n+1) = x_n - f(x_n)/f\'(x_n) to achieve fast quadratic convergence toward a root.',
        },
      },
      {
        heading: 'Probability, Combinatorics, Normal/Binomial/Poisson Distributions, Confidence Intervals & Linear Regression',
        keyTerms: ['permutations vs combinations', 'binomial and Poisson probabilities', 'standard normal Z-score', 'confidence interval half-width', 'least-squares regression R-squared'],
        content: 'Engineering reliability, quality control, and experimental data analysis rely on probability models and inferential statistics. Combinatorics distinguishes ordered arrangements (permutations P(n, r) = n! / (n - r)!) from unordered selections (combinations C(n, r) = n! / [r!(n - r)!]). For discrete events, the Binomial distribution P(X = k) = C(n, k)*p^k*(1 - p)^(n - k) models k successes in n independent Bernoulli trials with mean np and variance np(1 - p), whereas the Poisson distribution P(X = k) = (lambda^k * e^(-lambda)) / k! models rare event counts over fixed time or space intervals with both mean and variance equal to lambda. Continuous measurements frequently follow the Normal distribution standardized via Z = (X - mu)/sigma, where +/-1, +/-2, and +/-3 standard deviations encompass roughly 68.3%, 95.4%, and 99.7% of observations. For sample means, a two-sided confidence interval spans x_bar +/- z_(alpha/2)*(sigma/sqrt(n)) (or t_(alpha/2, n-1)*(s/sqrt(n)) when sigma is unknown). Simple linear regression fits y_hat = b0 + b1*x minimizing squared residuals, with slope b1 = S_xy / S_xx and coefficient of determination R^2 = r^2 expressing explained variance.',
        examples: [
          'Selecting 3 quality inspectors from 10 engineers without regard to rank yields C(10, 3) = 120 distinct teams.',
          'If traffic accidents average lambda = 2 per month, the Poisson probability of zero accidents next month is e^(-2) = 0.1353 (13.53%).',
          'A sample of n = 25 steel rods with mean 50 MPa and known sigma = 10 MPa has standard error 10 / 5 = 2 MPa and 95% CI half-width 1.96 * 2 = 3.92 MPa.',
        ],
        nonExamples: [
          'Using permutations P(n, r) instead of combinations C(n, r) when selecting an unranked test committee where member order does not matter.',
          'Assuming a correlation of r = -0.90 implies weak fit—squaring yields R^2 = 0.81, indicating strong inverse linear association.',
        ],
        misconception: 'Examinees often divide by n instead of sqrt(n) in standard error s / sqrt(n), or forget that Poisson variance equals its mean lambda rather than lambda^2.',
        dataRows: [
          ['Discrete Models', 'Binomial: C(n,k)p^k(1-p)^(n-k), var=np(1-p); Poisson: (lam^k e^-lam)/k!, mean=var=lam', 'Confusing ordered permutations P(n,r) with unordered combinations C(n,r)'],
          ['Normal & CI', 'Z = (X - mu)/sigma; CI = x_bar +/- z*(sigma/sqrt(n)) or t*(s/sqrt(n)) with df = n - 1', 'Using z-critical values for tiny samples with unknown population variance'],
          ['Regression', 'y_hat = b0 + b1*x; R^2 = r^2 in [0, 1]; r in [-1, +1] measures linear strength/sign', 'Concluding strong correlation proves direct physical causation without controls'],
        ],
        retrieval: [
          'Explain when to switch from the Z-distribution to the Student t-distribution when constructing a confidence interval for a mean.',
          'Compute how much the sample size must increase to cut a confidence interval width strictly in half.',
        ],
        transfer: 'Identify discrete vs. continuous variables immediately, check whether order matters in counting problems, and verify whether population sigma is known before picking z vs. t.',
        check: {
          prompt: 'Which discrete distribution models independent rare failures occurring at a constant average rate over a fixed operating hour?',
          choices: [
            'Poisson model',
            'Standard normal bell curve',
            'Student t sampling density',
            'Uniform rectangular density',
          ],
          answerIndex: 0,
          rationale: 'The Poisson distribution P(X = k) = (lambda^k * e^(-lambda)) / k! models counts of independent rare events occurring at a constant average rate lambda per unit interval.',
        },
      },
      {
        heading: 'NCEES Engineering Ethics, Public Health/Safety/Welfare Paramountcy, Professional Licensure, Conflicts of Interest & Intellectual Property',
        keyTerms: ['public health safety welfare paramountcy', 'competence boundary and responsible charge', 'conflict of interest disclosure', 'PE seal and plan stamping', 'patents copyrights and trade secrets'],
        content: 'Professional engineering ethics and licensure rules carry dedicated questions on every NCEES FE discipline exam. Under both the NCEES Model Rules of Professional Conduct and the NSPE Code of Ethics, the engineer\'s absolute highest obligation is to hold paramount the safety, health, and welfare of the public—superseding loyalty to an employer, client schedule, or project budget. When an engineer\'s professional judgment is overruled under circumstances that endanger life or property, the engineer must notify the employer or client and, if unresolved, escalate to proper regulatory authorities. Engineers may perform services strictly within their areas of competence and may affix their Professional Engineer (PE) seal ONLY to plans prepared by them or under their direct personal supervision and responsible charge ("plan stamping" outside work is unlawful). Engineers must issue objective, truthful public statements, disclose all known or potential conflicts of interest promptly to employers and clients, and refuse gifts, kickbacks, or contingent fees that compromise impartial judgment. In intellectual property, patents grant time-limited exclusive rights to novel utilitarian inventions, copyrights protect original fixed creative/software expressions, trademarks protect brand identifiers, and trade secrets protect confidential formulas or processes maintained under secrecy.',
        examples: [
          'A structural engineer discovers undersized rebar in an occupied bridge pier; when the contractor refuses repairs, the engineer must notify the owner and state licensing/safety authorities immediately.',
          'A licensed PE may seal drawings produced by an EIT only when the PE exercised direct supervisory control and technical review throughout the design process.',
          'An engineer serving on a municipal water board must disclose any financial stake in a bidding valve supplier and recuse from the procurement vote.',
        ],
        nonExamples: [
          'Accepting a flat fee to review and stamp completed structural plans drawn by an independent draftsman without supervising the design—prohibited "plan stamping".',
          'Remaining silent about an active toxic discharge solely because a client signed a confidentiality clause—public safety strictly overrides client confidentiality.',
        ],
        misconception: 'Candidates sometimes assume confidentiality to a paying client prevents reporting an imminent life-safety defect; NCEES and NSPE codes unequivocally place public safety above client confidentiality.',
        dataRows: [
          ['Paramount Duty', 'Public health, safety, and welfare override employer profit, schedule, and client secrecy', 'Treating client confidentiality as superior to preventing public harm'],
          ['Licensure & Seal', 'Practice only within competence; PE seals ONLY work under direct responsible charge', 'Sealing externally prepared drawings after a brief superficial review'],
          ['Conflicts & IP', 'Disclose conflicts promptly; reject kickbacks; Patent=invention, Copyright=expression', 'Confusing patent protection for an invention with trademark or copyright'],
        ],
        retrieval: [
          'List the required escalation steps when a client overrules an engineer on a code defect threatening public safety.',
          'Distinguish the scope and protection mechanism of a utility patent versus a trade secret in engineering product development.',
        ],
        transfer: 'On every ethics vignette, ask first whether public safety is threatened, next verify competence and responsible charge for sealing, and finally check full disclosure of conflicts.',
        check: {
          prompt: 'Under NCEES Model Rules, what legal prerequisite must a licensed engineer satisfy before affixing a seal to design drawings?',
          choices: [
            'Direct responsible charge',
            'Written client indemnification',
            'Approval by a project manager',
            'Completion of five years service',
          ],
          answerIndex: 0,
          rationale: 'NCEES Model Rules prohibit plan stamping; a PE may seal only documents prepared personally or under their direct supervisory control and responsible charge.',
        },
      },
    ],
  },
  {
    unit: 2,
    title: 'Chapter 2: Engineering Economics, Statics, Dynamics & Mechanics of Materials',
    summary: 'Apply engineering economy (P/F/A factors, BCR, breakeven, inflation, depreciation), 2D/3D static equilibrium, friction, trusses, centroids and parallel-axis inertia, rigid-body dynamics, and mechanics of materials (axial, torsion, bending, Euler buckling, and Mohr\'s circle).',
    sections: [
      {
        heading: 'Engineering Economics — Time Value of Money (P/F/A Factors), Benefit-Cost Ratio, Breakeven, Inflation & Straight-Line/MACRS Depreciation',
        keyTerms: ['compound interest P/F/A factors', 'capitalized cost infinite life', 'benefit-cost ratio public projects', 'straight-line vs MACRS depreciation', 'Fisher real and nominal rate'],
        content: 'Engineering economics compares capital alternatives across project lifespans using equivalence factors tabulated in the NCEES FE Reference Handbook. Core compound-interest factors convert cash flows at Minimum Attractive Rate of Return (MARR) i over n periods: F = P(1 + i)^n = P(F/P, i, n), P = F(1 + i)^(-n) = F(P/F, i, n), Uniform Series Present Worth P = A[(1 - (1 + i)^(-n))/i], and Capital Recovery A = P[i / (1 - (1 + i)^(-n))]. For perpetual public infrastructure such as dams or bridges (n -> infinity), Capitalized Cost equals P_0 + A / i. Public-sector projects use the Benefit-Cost Ratio B/C = (EUAB or PW of Benefits) / (EUAC or PW of Costs), accepting standalone projects whenever B/C >= 1.0 and evaluating mutually exclusive alternatives via incremental Delta-B / Delta-C analysis. Breakeven volume occurs where Total Revenue equals Total Cost: Q_BE = Fixed Cost / (Price - Unit Variable Cost). Inflation connects real rate i_r, inflation rate f, and combined market rate i_f via (1 + i_f) = (1 + i_r)(1 + f). For asset tax shields, Straight-Line depreciation deducts D = (C - S_n) / n annually, whereas MACRS uses IRS statutory half-year percentages applied directly to initial basis C with zero salvage deduction.',
        examples: [
          'A machine costing $80,000 with $8,000 salvage value over 8 years incurs Straight-Line depreciation of ($80,000 - $8,000) / 8 = $9,000 per year.',
          'Under 5-year MACRS (Year 1 factor = 20.0%), a $50,000 CNC lathe deducts 0.20 * $50,000 = $10,000 in Year 1, ignoring any estimated salvage value.',
          'At 5% real MARR and 3% annual inflation, the inflation-adjusted market discount rate is (1.05)(1.03) - 1 = 8.15%.',
        ],
        nonExamples: [
          'Subtracting salvage value from the initial cost basis before multiplying by MACRS percentage factors—MACRS always depreciates 100% of original basis.',
          'Selecting the mutually exclusive public alternative with the highest standalone B/C ratio without performing incremental Delta-B/Delta-C testing.',
        ],
        misconception: 'Candidates routinely subtract salvage value when applying MACRS tables or compare alternatives with unequal service lives using Present Worth without applying Least Common Multiple (LCM) or Annual Worth (EUAC).',
        dataRows: [
          ['Equivalence & Life', 'F=P(1+i)^n; P=A(P/A); Capitalized Cost = P0 + A/i; use EUAC/LCM for unequal lives', 'Comparing Present Worth directly across alternatives with different useful lives'],
          ['B/C & Breakeven', 'Accept standalone B/C >= 1.0; Q_BE = FC / (P - VC); (1 + i_f) = (1 + i_r)(1 + f)', 'Adding real rate and inflation linearly (i_r + f) instead of Fisher product'],
          ['Depreciation', 'Straight-Line: (C - S)/n; MACRS: statutory % * C (zero salvage deduction, half-year conv)', 'Deducting salvage value before applying IRS MACRS recovery percentages'],
        ],
        retrieval: [
          'Explain why Equivalent Uniform Annual Cost (EUAC) simplifies comparing a 4-year pump against a 6-year pump.',
          'Show how incremental Benefit-Cost analysis ranks two mutually exclusive highway upgrades both having B/C > 1.0.',
        ],
        transfer: 'Verify service-life equality first (use EUAC if unequal), never deduct salvage in MACRS, and apply the full Fisher equation (1 + i_r)(1 + f) - 1 for inflation.',
        check: {
          prompt: 'When calculating annual MACRS tax depreciation on industrial equipment, how is estimated terminal salvage value incorporated?',
          choices: [
            'Ignored as zero basis reduction',
            'Subtracted prior to year-one factor',
            'Added to the final recovery percentage',
            'Divided evenly over the recovery life',
          ],
          answerIndex: 0,
          rationale: 'IRS MACRS tables always depreciate the full unadjusted initial cost basis to zero book value, so estimated salvage value is not subtracted.',
        },
      },
      {
        heading: 'Statics — 2D/3D Force Equilibrium, Moments, Friction, Trusses (Method of Joints/Sections) & Frames',
        keyTerms: ['2D and 3D equilibrium equations', 'cross-product moment r x F', 'Coulomb dry static friction', 'zero-force truss members', 'method of joints vs sections'],
        content: 'Statics determines unknown support reactions and internal member forces in non-accelerating structures. Rigid-body equilibrium requires Sum(F) = 0 and Sum(M) = 0 about any point—yielding three scalar equations in 2D (Sum F_x = 0, Sum F_y = 0, Sum M_z = 0) and six in 3D. The moment of force F about point O is M_O = r x F with scalar magnitude F * d_perp, where d_perp is the perpendicular lever arm. Dry Coulomb friction resists impending slip up to F_max = mu_s * N; once sliding begins, kinetic friction acts opposite motion at F_k = mu_k * N, and on an inclined plane impending slip initiates at angle theta = arctan(mu_s). Plane trusses consist of straight two-force members joined by frictionless pins loaded exclusively at joints; the Method of Joints isolates individual pins (two equations per joint), while the Method of Sections cuts through at most three unknown members to solve an interior chord or diagonal directly via a well-chosen moment center. Identifying zero-force members—such as two non-collinear unloaded members at a joint, or the third member at a T-joint with two collinear members and no external load—drastically accelerates FE truss solutions.',
        examples: [
          'A 10 m simply supported beam carrying a 100 kN downward load 2 m from support A produces reaction R_B = (100 * 2)/10 = 20 kN and R_A = 80 kN.',
          'A 250 N crate resting on a floor with mu_s = 0.40 resists horizontal pushing forces up to F_max = 0.40 * 250 = 100 N before slipping.',
          'In a truss where a diagonal inclined at 30 deg carries vertical shear 60 kN, its axial force magnitude is 60 / sin(30 deg) = 120 kN.',
        ],
        nonExamples: [
          'Assuming friction always equals mu_s * N even when the applied horizontal force is smaller than mu_s * N—actual friction equals the applied force until impending motion.',
          'Treating a multi-force member in a frame (loaded between pins) as a simple two-force truss bar directed along its endpoints.',
        ],
        misconception: 'Examinees frequently plug F_f = mu_s * N automatically without checking whether the object is actually on the verge of slipping, or confuse pin supports (two reactions) with roller supports (one reaction).',
        dataRows: [
          ['Equilibrium', '2D: Sum Fx=0, Sum Fy=0, Sum M=0; Roller=1 rxn, Pin=2 rxns, Fixed=3 rxns (Fx, Fy, M)', 'Using a pin reaction count for a frictionless roller support'],
          ['Dry Friction', 'Static F <= mu_s * N (impending slip F = mu_s * N); Kinetic F_k = mu_k * N; tan(theta)=mu_s', 'Setting friction equal to mu_s*N when the applied load is below slip threshold'],
          ['Trusses & Frames', 'Truss = two-force members only; Method of Sections cuts <= 3 unknowns; spot zero-force bars', 'Assuming frame members carrying mid-span loads act purely axially'],
        ],
        retrieval: [
          'State the two geometric zero-force member rules that immediately simplify pin-jointed plane trusses.',
          'Explain why summing moments about the intersection of two unknown cut truss members isolates the third unknown directly.',
        ],
        transfer: 'Draw a clean free-body diagram first, take moments about the support with the most unknowns, check for zero-force truss members, and test static friction inequality F <= mu_s * N.',
        check: {
          prompt: 'When an unloaded truss joint connects two collinear bars and a third bar at an angle, what axial force exists in that third bar?',
          choices: [
            'Zero internal load',
            'Half the collinear tension',
            'Equal to support shear reaction',
            'Twice the adjacent chord load',
          ],
          answerIndex: 0,
          rationale: 'Summing forces perpendicular to the two collinear members at an unloaded joint leaves only the perpendicular component of the third bar, forcing its axial load to equal zero.',
        },
      },
      {
        heading: 'Centroids, Area Moments of Inertia, Parallel-Axis Theorem (I = I_c + A d^2) & Radius of Gyration',
        keyTerms: ['composite area centroid', 'rectangular moment of inertia bh^3/12', 'parallel-axis theorem I_c + Ad^2', 'polar moment of inertia J', 'radius of gyration sqrt(I/A)'],
        content: 'Cross-sectional geometry governs beam flexural stiffness, column buckling capacity, and torsional rigidity. The centroid (x_bar, y_bar) of a composite section composed of simple shapes is the area-weighted average Sum(x_i * A_i) / Sum(A_i), subtracting negative areas for cutouts or holes. The second moment of area (area moment of inertia) measures resistance to bending about an axis: for a rectangle of base b and height h, centroidal I_xc = b*h^3 / 12 (notice height is cubed, making beam depth far more effective than width); for a solid circle of radius r, I_c = pi*r^4 / 4 and polar moment J = I_x + I_y = pi*r^4 / 2. To shift inertia from a shape\'s own centroidal axis to any parallel reference axis separated by distance d, the Parallel-Axis Theorem states I = I_c + A*d^2; the centroidal axis ALWAYS produces the minimum possible moment of inertia. Finally, the Radius of Gyration k = sqrt(I / A) expresses the equivalent distance at which the entire cross-sectional area could be concentrated to preserve the same inertia, directly feeding column slenderness ratio KL / k.',
        examples: [
          'A 6 in wide by 12 in deep timber beam has centroidal I_xc = (6 * 12^3) / 12 = 864 in^4, and base inertia I_base = 864 + (72)(6^2) = 3,456 in^4 = bh^3/3.',
          'Shifting an area of A = 20 cm^2 with centroidal I_c = 100 cm^4 by parallel distance d = 5 cm produces I = 100 + 20(5^2) = 600 cm^4.',
          'A steel strut with I = 400 cm^4 and area A = 16 cm^2 possesses radius of gyration k = sqrt(400 / 16) = 5.0 cm.',
        ],
        nonExamples: [
          'Applying the Parallel-Axis Theorem directly between two non-centroidal axes without first returning to the shape\'s own centroidal axis I_c.',
          'Cubing the base b instead of the height h perpendicular to the bending neutral axis when calculating I_x = bh^3/12.',
        ],
        misconception: 'A classic FE mistake is transferring I directly from Axis 1 to Axis 2 via I_2 = I_1 + A*d_12^2 when neither axis passes through the centroid; you must ALWAYS anchor the parallel-axis shift at I_c.',
        dataRows: [
          ['Standard Shapes', 'Rectangle: bh^3/12 (centroid), bh^3/3 (base); Triangle: bh^3/36; Circle: pi*r^4/4', 'Cubing the dimension parallel to the bending axis instead of perpendicular'],
          ['Parallel-Axis', 'I = I_c + A*d^2 (strictly anchored at shape centroid I_c); J = I_x + I_y', 'Shifting inertia between two non-centroidal axes in a single step'],
          ['Gyration & Holes', 'Radius of gyration k = sqrt(I / A); subtract hole area and hole inertia about common axis', 'Adding hole inertia or omitting the parallel-axis shift on an off-center hole'],
        ],
        retrieval: [
          'Explain why doubling a rectangular beam\'s depth increases bending moment of inertia by a factor of eight while doubling width only doubles it.',
          'Demonstrate how to compute total I_x of a symmetric T-beam by first locating the composite neutral axis y_bar.',
        ],
        transfer: 'Locate the composite centroid first, compute each component\'s local I_c + A*(y_i - y_bar)^2 with perpendicular dimension cubed, and verify radius of gyration k = sqrt(I/A).',
        check: {
          prompt: 'Which reference axis through a planar cross section yields the absolute minimum area moment of inertia?',
          choices: [
            'Geometric centroid',
            'Bottom extreme fiber edge',
            'Principal perimeter tangent',
            'Top flange outer boundary',
          ],
          answerIndex: 0,
          rationale: 'Because the Parallel-Axis Theorem I = I_c + A*d^2 adds a strictly nonnegative term A*d^2 for any offset d != 0, the centroidal axis always gives the minimum moment of inertia.',
        },
      },
      {
        heading: 'Dynamics — Kinematics, Newton\'s Laws, Work-Energy, Impulse-Momentum & Rotational Kinetics',
        keyTerms: ['constant-acceleration kinematics', 'normal-tangential acceleration', 'work-energy conservation theorem', 'linear impulse-momentum collisions', 'rotational inertia and torque'],
        content: 'Dynamics analyzes particles and rigid bodies in motion using three complementary formulations: Force-Acceleration (Newton\'s Second Law), Work-Energy, and Impulse-Momentum. Under constant acceleration a, rectilinear kinematics gives v = v0 + a*t, s = s0 + v0*t + (1/2)a*t^2, and v^2 = v0^2 + 2a(s - s0); along curved paths, normal-tangential coordinates resolve acceleration into tangential a_t = dv/dt (speed change) and centripetal normal a_n = v^2 / rho directed inward toward curvature center. Newton\'s Second Law Sum F = m*a and rotational Sum M_G = I_G*alpha relate forces and torques to instantaneous acceleration. Whenever forces vary with position or speed is sought across elevation changes, Work-Energy U_(1->2) = Delta T + Delta V (with T = (1/2)m*v^2 + (1/2)I_G*omega^2 and elastic spring V_e = (1/2)k*x^2) avoids integrating acceleration over time. Conversely, for brief impact forces or collisions over time interval Delta t, Impulse-Momentum Sum integral F dt = m*v_2 - m*v_1 conserves total system momentum when net external impulse vanishes, with restitution coefficient e = (v_B2 - v_A2) / (v_A1 - v_B1) distinguishing elastic (e = 1) from perfectly plastic (e = 0) impacts.',
        examples: [
          'A car moving at 12 m/s around a curved ramp of radius 6 m experiences centripetal normal acceleration a_n = 12^2 / 6 = 24 m/s^2.',
          'Compressing a spring of stiffness k = 200 N/m by 0.30 m stores elastic potential energy V_e = 0.5 * 200 * (0.30)^2 = 9.0 J.',
          'A flywheel with mass moment of inertia I = 4 kg*m^2 spinning at 10 rad/s carries rotational kinetic energy 0.5 * 4 * 10^2 = 200 J.',
        ],
        nonExamples: [
          'Assuming mechanical kinetic energy is conserved during a perfectly plastic (e = 0) collision where two blocks stick together—only linear momentum is conserved.',
          'Omitting rotational kinetic energy (1/2)I*omega^2 for a rolling cylinder descending an incline—rolling bodies convert part of mgh into rotation and move slower than sliding blocks.',
        ],
        misconception: 'Examinees often apply conservation of kinetic energy to inelastic impacts or forget to include normal centripetal acceleration v^2 / rho when a particle rounds a bend at constant speed.',
        dataRows: [
          ['Kinematics', 'v^2 = v0^2 + 2a*ds; Curvilinear: a_t = dv/dt, a_n = v^2/rho; Rolling no-slip: v = omega*r', 'Setting total acceleration to zero on a curved path at constant speed'],
          ['Work & Energy', 'T_1 + V_1 + U_nc = T_2 + V_2; T_rot = 0.5*I_G*omega^2; V_spring = 0.5*k*x^2', 'Dropping rotational kinetic energy for rolling disks, spheres, or pulleys'],
          ['Impulse & Impact', 'F*dt = m*dv; Linear momentum conserved in impacts; e = (vB2-vA2)/(vA1-vB1)', 'Assuming kinetic energy is conserved when e < 1 (inelastic collision)'],
        ],
        retrieval: [
          'State which dynamics method (Newton, Work-Energy, or Impulse-Momentum) solves force-time, force-distance, and instantaneous acceleration problems fastest.',
          'Explain why a solid cylinder reaches the bottom of an incline faster than a thin hollow hoop of identical mass and radius.',
        ],
        transfer: 'Match the knowns to the shortest law: force + time -> Impulse-Momentum; force + distance/height -> Work-Energy; instantaneous acceleration/reaction -> Newton\'s Second Law.',
        check: {
          prompt: 'During a perfectly plastic collision where two railcars couple together, which physical quantity remains strictly conserved?',
          choices: [
            'Total linear momentum',
            'Mechanical kinetic energy',
            'Relative separation velocity',
            'Elastic strain recovery energy',
          ],
          answerIndex: 0,
          rationale: 'In any isolated collision without net external impulse, total linear momentum is conserved, whereas perfectly plastic (e = 0) impacts dissipate significant kinetic energy as heat and deformation.',
        },
      },
      {
        heading: 'Mechanics of Materials — Axial Stress/Strain (PL/AE), Poisson\'s Ratio, Torsion (Tc/J), Beam Bending (My/I), Euler Column Buckling & Mohr\'s Circle',
        keyTerms: ['axial elongation delta PL/AE', 'Poisson ratio and shear modulus', 'circular shaft torsion Tc/J', 'flexural bending stress My/I', 'Euler buckling and Mohr circle'],
        content: 'Mechanics of materials relates internal structural loads to stress, deformation, and failure limits. Uniaxial members obey Hooke\'s Law sigma = E*epsilon with elongation delta = P*L / (A*E) and free thermal expansion delta_T = alpha*L*Delta T; lateral contraction links to axial strain via Poisson\'s ratio nu = -epsilon_lat / epsilon_long, and isotropic elastic constants satisfy G = E / [2(1 + nu)]. Circular shafts under torque T develop maximum shear stress tau_max = T*c / J and twist angle phi = T*L / (J*G). Beams under bending moment M experience normal flexural stress sigma = -M*y / I (peaking at outer fibers c where sigma_max = M*c / I = M / S) and transverse shear stress tau = V*Q / (I*t) (peaking at the neutral axis, 1.5*V/A for rectangles). Slender compression columns fail elastically by buckling at Euler critical load P_cr = pi^2*E*I / (K*L)^2, where effective length factor K equals 1.0 (pinned-pinned), 0.5 (fixed-fixed), 0.7 (fixed-pinned), and 2.0 (fixed-free cantilever). For 2D plane stress (sigma_x, sigma_y, tau_xy), Mohr\'s Circle locates average normal stress sigma_avg = (sigma_x + sigma_y)/2, circle radius R = sqrt[((sigma_x - sigma_y)/2)^2 + tau_xy^2] = tau_max_in-plane, and principal stresses sigma_1,2 = sigma_avg +/- R occurring on planes with zero shear stress.',
        examples: [
          'A steel bar (E = 200 GPa, A = 500 mm^2, L = 2 m) pulled by 100 kN elongates delta = (100e3 * 2) / (500e-6 * 200e9) = 0.002 m = 2.0 mm.',
          'A pinned-pinned column (K = 1, L = 4 m, E = 200 GPa, I = 1e-6 m^4) buckles at Euler load P_cr = (pi^2 * 200e9 * 1e-6) / 16 = 123.37 kN.',
          'At a stress element with sigma_x = 80 MPa, sigma_y = 20 MPa, and tau_xy = 40 MPa, sigma_avg = 50 MPa and R = sqrt(30^2 + 40^2) = 50 MPa, giving principal stresses 100 MPa and 0 MPa.',
        ],
        nonExamples: [
          'Applying Euler buckling about the strong axis I_max instead of the weak axis I_min—an unbraced column always buckles about its smallest moment of inertia.',
          'Using torsion formula tau = Tc/J on a square or rectangular bar—Tc/J holds strictly for circular cross sections.',
        ],
        misconception: 'Examinees often forget that shear stress vanishes on principal stress planes, or overlook that buckling occurs about the weak axis I_min and scales inversely with (KL)^2.',
        dataRows: [
          ['Axial & Torsion', 'delta = PL/(AE) + alpha*L*dT; G = E/[2(1+nu)]; tau = Tc/J, phi = TL/(JG) (circular only)', 'Applying circular shaft formula Tc/J to non-circular rectangular bars'],
          ['Bending & Shear', 'sigma = My/I (max at outer edge); tau = VQ/(It) (max at neutral axis = 1.5V/A rect)', 'Evaluating peak bending stress at the neutral axis where y = 0'],
          ['Buckling & Mohr', 'P_cr = pi^2*E*I_min/(KL)^2; sigma_1,2 = (sx+sy)/2 +/- sqrt[((sx-sy)/2)^2 + txy^2]', 'Using strong-axis I_max in Euler buckling or doubling Mohr radius incorrectly'],
        ],
        retrieval: [
          'Compare the effective length factor K and critical load ratio between a pinned-pinned column (K = 1) and a fixed-free flagpole column (K = 2).',
          'Explain why transverse beam shear stress is zero at the top and bottom outer fibers while bending normal stress reaches its maximum there.',
        ],
        transfer: 'Track units rigorously (1 N/mm^2 = 1 MPa), pick I_min for buckling, verify K end-restraint conditions, and sketch Mohr\'s Circle center and radius R for every combined-stress problem.',
        check: {
          prompt: 'On the principal stress planes determined by Mohr\'s Circle for a 2D element, what is the magnitude of the shear stress?',
          choices: [
            'Exactly zero',
            'Equal to circle radius',
            'Half the normal average',
            'Double the applied torsion',
          ],
          answerIndex: 0,
          rationale: 'Principal stresses lie on the horizontal sigma-axis intercepts of Mohr\'s Circle where tau = 0, meaning principal planes carry purely normal stress and zero shear stress.',
        },
      },
    ],
  },
  {
    unit: 3,
    title: 'Chapter 3: Fluid Mechanics, Thermodynamics & Heat Transfer',
    summary: 'Master fluid statics and buoyancy, continuity, Bernoulli\'s equation and jet momentum, Reynolds/Darcy-Weisbach pipe flow and Manning open channels, First/Second Laws of Thermodynamics, Carnot and power/refrigeration cycles, and conduction/convection/radiation heat transfer.',
    sections: [
      {
        heading: 'Fluid Statics — Hydrostatic Pressure (rho*g*h), Manometers, Submerged Gates & Buoyancy (Archimedes\' Principle)',
        keyTerms: ['hydrostatic pressure rho g h', 'gauge vs absolute pressure', 'U-tube differential manometer', 'center of pressure submerged gate', 'Archimedes buoyant force'],
        content: 'Fluid statics governs pressure distributions in incompressible fluids at rest where shear stress vanishes. Pressure increases linearly with vertical depth h according to P = P_0 + rho*g*h = P_0 + gamma*h, independent of container shape (Pascal\'s Paradox); absolute pressure equals gauge pressure plus local atmospheric pressure (101.325 kPa or 14.7 psi at sea level). Manometers trace pressure step-by-step from one leg to the other, adding rho*g*h when moving downward and subtracting rho*g*h when moving upward, while skipping equal-elevation legs within the same continuous fluid. On a submerged plane gate of area A with centroid at vertical depth h_c, the total hydrostatic resultant force equals F_R = gamma*h_c*A, acting perpendicular to the gate at the Center of Pressure y_p = y_c + I_xc / (y_c * A)—strictly below the geometric centroid because pressure rises with depth. By Archimedes\' Principle, any floating or submerged body experiences an upward buoyant force F_B = rho_fluid * g * V_displaced acting through the centroid of the displaced fluid volume (center of buoyancy).',
        examples: [
          'At 10 m depth in fresh water (rho = 1000 kg/m^3, g = 9.81 m/s^2), gauge pressure is 1000 * 9.81 * 10 = 98.1 kPa.',
          'A vertical rectangular sluice gate 2 m wide and 4 m tall with its top edge at the water surface has h_c = 2 m, A = 8 m^2, and F_R = 9.81 * 2 * 8 = 156.96 kN acting at 2/3 depth (2.67 m).',
          'A 0.50 m^3 steel buoy fully submerged in fresh water experiences an upward buoyant force of 1000 * 9.81 * 0.50 = 4,905 N.',
        ],
        nonExamples: [
          'Placing the hydrostatic resultant force on a vertical dam gate at its geometric midpoint h/2 instead of the center of pressure at 2h/3 from the water surface.',
          'Using the object\'s own material density instead of the surrounding fluid\'s density in F_B = rho_fluid * g * V_displaced.',
        ],
        misconception: 'Candidates frequently apply the hydrostatic resultant at the gate centroid y_c rather than the deeper center of pressure y_p = y_c + I_xc/(y_c*A), or forget to convert specific gravity SG into density rho = SG * 1000 kg/m^3.',
        dataRows: [
          ['Pressure & Manom', 'P_abs = P_atm + P_gauge; dP = rho*g*dh (+ going down, - going up); SG = rho/rho_w', 'Using slant tube length instead of vertical elevation change h in manometers'],
          ['Submerged Gates', 'F_R = gamma * h_c * A; y_p = y_c + I_xc/(y_c*A) (always deeper than centroid y_c)', 'Taking gate moments using centroid depth h_c instead of center of pressure y_p'],
          ['Buoyancy', 'F_B = rho_fluid * g * V_displaced; floating body displaces fluid weight = body weight', 'Substituting total object volume instead of submerged volume for floating objects'],
        ],
        retrieval: [
          'Explain why the center of pressure on an inclined submerged plate always lies below the centroid yet approaches the centroid at extreme depths.',
          'Calculate what fraction of an iceberg (SG = 0.92) stays submerged below seawater (SG = 1.025).',
        ],
        transfer: 'Walk manometers strictly vertically (+ down, - up), always use vertical centroid depth h_c for gate force and deeper y_p for gate hinge moments, and use fluid density in buoyancy.',
        check: {
          prompt: 'Where does the resultant hydrostatic force act on a vertical rectangular gate whose top edge touches the free water surface?',
          choices: [
            'Two-thirds down from top',
            'Exactly at geometric midpoint',
            'One-third down from top',
            'At the bottom hinge line',
          ],
          answerIndex: 0,
          rationale: 'Because hydrostatic pressure forms a triangular prism increasing linearly from zero at the surface to maximum at the bottom, its centroid lies two-thirds of the height below the free surface.',
        },
      },
      {
        heading: 'Fluid Dynamics — Continuity (Q = Av), Bernoulli\'s Equation, Momentum Jet Forces & Pitot/Venturi Meters',
        keyTerms: ['steady incompressible continuity Q=Av', 'Bernoulli energy conservation head', 'Torricelli orifice discharge speed', 'Pitot and Venturi flowmeters', 'control-volume linear momentum jet'],
        content: 'Fluid dynamics tracks mass, energy, and linear momentum through pipes, nozzles, and turbines. For steady incompressible flow, continuity mandates constant volumetric discharge Q = A_1*v_1 = A_2*v_2, so halving pipe diameter cuts area by four and quadruples velocity. Along a streamline in steady, inviscid, incompressible flow without shaft work or heat transfer, Bernoulli\'s Equation preserves total head: P_1/gamma + v_1^2/(2g) + z_1 = P_2/gamma + v_2^2/(2g) + z_2. Applying Bernoulli to a large open tank yields Torricelli\'s exit speed v = sqrt(2gh); applying it to a Pitot stagnation tube yields local velocity v = sqrt(2*(P_0 - P_s)/rho), while a Venturi meter accelerates fluid through a throat constriction so pressure drop measures discharge Q. When a high-speed fluid jet strikes a stationary vane or turns through a pipe bend, the control-volume linear momentum equation Sum F_on_fluid = rho*Q*(v_out - v_in) determines the anchoring reaction force needed to hold the vane or elbow in place.',
        examples: [
          'Water flowing at 2 m/s through a 200 mm pipe entering a 100 mm nozzle accelerates to v_2 = 2 * (200/100)^2 = 8 m/s.',
          'In a horizontal Venturi pipe where water accelerates from 2 m/s to 6 m/s, static pressure drops by 0.5 * 1000 * (6^2 - 2^2) = 16 kPa.',
          'A water jet (Q = 0.02 m^3/s, v = 15 m/s) striking a flat normal plate (v_x,out = 0) exerts force F = 1000 * 0.02 * 15 = 300 N.',
        ],
        nonExamples: [
          'Applying frictionless Bernoulli\'s Equation across an active pump, turbine, or long rough pipe without adding the pump head h_p and head-loss h_L terms.',
          'Forgetting to square the diameter ratio (D_1 / D_2)^2 when finding exit velocity in a circular contraction.',
        ],
        misconception: 'Examinees frequently reverse the momentum sign on a 180-degree reversing vane (forgetting v_out = -v_in doubles the force to 2*rho*Q*v) or omit pressure-force terms on pressurized pipe bends.',
        dataRows: [
          ['Continuity & Bern', 'Q = A1*v1 = A2*v2; P/gamma + v^2/(2g) + z = const (inviscid, steady, no shaft work)', 'Forgetting area scales with diameter squared (D^2) in circular conduits'],
          ['Meters & Orifice', 'Torricelli: v = sqrt(2gh); Pitot: v = sqrt(2*dP/rho); Venturi: P drops at narrow throat', 'Assuming static pressure rises inside the constricted throat of a Venturi tube'],
          ['Jet Momentum', 'Sum F_fluid = rho*Q*(v_out - v_in); 180-deg U-turn doubles jet force to 2*rho*Q*v', 'Dropping sign reversal on v_out when fluid reverses direction on a curved vane'],
        ],
        retrieval: [
          'Explain why static pressure decreases while velocity increases as water passes through a horizontal Venturi throat.',
          'List the four strict physical assumptions required before applying the basic form of Bernoulli\'s Equation.',
        ],
        transfer: 'Verify continuity velocities first via (D1/D2)^2, check whether pump/loss heads require the extended energy equation, and track vector signs carefully in jet momentum problems.',
        check: {
          prompt: 'When an incompressible liquid flows horizontally through a narrowing pipe constriction, how do its speed and static pressure respond?',
          choices: [
            'Speed rises and pressure falls',
            'Both speed and pressure rise',
            'Speed falls and pressure rises',
            'Both speed and pressure remain constant',
          ],
          answerIndex: 0,
          rationale: 'Continuity (Q = Av) forces velocity to increase in the smaller throat, and Bernoulli\'s Equation requires static pressure to decrease as kinetic head v^2/(2g) rises.',
        },
      },
      {
        heading: 'Pipe Flow & Open Channels — Reynolds Number, Laminar vs. Turbulent, Darcy-Weisbach Head Loss, Pump Power & Manning\'s Equation',
        keyTerms: ['Reynolds number flow regime', 'Darcy-Weisbach friction head loss', 'Moody diagram and laminar 64/Re', 'hydraulic pump brake power', 'Manning open-channel equation'],
        content: 'Real engineering conduits experience viscous friction and turbulence losses quantified by the Extended Energy Equation. The dimensionless Reynolds Number Re = rho*v*D / mu = v*D / nu classifies internal circular pipe flow as laminar (Re < 2,100), transitional (2,100 <= Re <= 4,000), or turbulent (Re > 4,000). Major friction head loss along pipe length L follows the Darcy-Weisbach Equation h_f = f * (L / D) * (v^2 / (2g)), where friction factor f equals 64 / Re strictly in laminar flow (independent of pipe roughness!) and depends on both Re and relative roughness e/D on the Moody chart in turbulent flow. Minor losses through valves, bends, and contractions add h_m = K * (v^2 / (2g)). Required shaft (brake) power for a pump delivering discharge Q against total head H_p at efficiency eta is P_shaft = (gamma * Q * H_p) / eta. In gravity-driven open channels (canals, sewers, rivers), hydraulic radius equals area divided by wetted perimeter R_h = A / P_w, Manning\'s Equation calculates uniform velocity v = (1/n) * R_h^(2/3) * S^(1/2) (SI) or (1.486/n) * R_h^(2/3) * S^(1/2) (US customary), and the Froude Number Fr = v / sqrt(g*y) distinguishes subcritical (Fr < 1), critical (Fr = 1), and supercritical (Fr > 1) regimes.',
        examples: [
          'Water (nu = 1e-6 m^2/s) moving at 2.0 m/s in a 0.10 m pipe has Re = (2.0 * 0.10) / 1e-6 = 200,000 (fully turbulent).',
          'A 100 m pipe (D = 0.20 m, f = 0.02, v = 3 m/s) suffers Darcy-Weisbach friction head loss h_f = 0.02 * (100/0.2) * (9 / 19.62) = 4.59 m.',
          'A pump lifting 0.05 m^3/s of water across 20 m total head at 80% efficiency requires brake power (9810 * 0.05 * 20) / 0.80 = 12.26 kW.',
        ],
        nonExamples: [
          'Multiplying hydraulic power by pump efficiency eta instead of dividing by eta—inefficiency increases required electrical/shaft input power.',
          'Including the open air-water top surface width in wetted perimeter P_w when calculating open-channel hydraulic radius R_h = A / P_w.',
        ],
        misconception: 'Examinees regularly include the free water surface in open-channel wetted perimeter P_w (only solid submerged walls count!), or confuse pump efficiency (divide by eta) with turbine efficiency (multiply by eta).',
        dataRows: [
          ['Pipe Friction', 'Re = vD/nu (<2100 laminar -> f=64/Re); h_f = f(L/D)(v^2/2g); h_m = K(v^2/2g)', 'Using roughness e/D in laminar flow or forgetting 2g in Darcy-Weisbach'],
          ['Pump vs Turbine', 'Pump input P = gamma*Q*H / eta; Turbine output P = gamma*Q*H * eta', 'Multiplying pump power by efficiency eta (making input smaller than output)'],
          ['Open Channels', 'R_h = A / P_w (solid walls only); Manning SI: v=(1/n)R_h^(2/3)S^(1/2); Fr = v/sqrt(gy)', 'Adding free-surface top width to wetted perimeter or using 1.486 in SI units'],
        ],
        retrieval: [
          'Explain why pipe wall roughness has zero effect on Darcy friction factor f when Reynolds number is 1,500.',
          'Contrast how efficiency eta enters the shaft power equation for a centrifugal pump versus a hydroelectric turbine.',
        ],
        transfer: 'Compute Re first to pick laminar 64/Re vs. Moody chart, verify SI (1/n) vs. US (1.486/n) in Manning\'s equation, and check P_pump > P_fluid while P_turbine < P_fluid.',
        check: {
          prompt: 'For fully developed laminar flow inside a smooth or rough circular pipe, how is the Darcy friction factor determined?',
          choices: [
            'Dividing sixty-four by Reynolds number',
            'Reading relative roughness alone off charts',
            'Squaring Manning roughness coefficient',
            'Multiplying Froude number by pipe length',
          ],
          answerIndex: 0,
          rationale: 'In laminar circular pipe flow (Re < 2,100), viscous shear dominates completely and Darcy friction factor equals f = 64 / Re regardless of pipe wall roughness.',
        },
      },
      {
        heading: 'Thermodynamics — First & Second Laws, Ideal Gas (PV = nRT), Closed/Open Systems, Carnot Efficiency & Rankine/Brayton/Refrigeration Cycles',
        keyTerms: ['ideal gas equation PV=nRT', 'first law closed and SFEE open', 'second law entropy generation', 'Carnot maximum thermal efficiency', 'Rankine Brayton and COP cycles'],
        content: 'Thermodynamics governs energy conversion across engines, turbines, compressors, and HVAC systems. Ideal gases obey P*V = n*R_u*T = m*R*T (strictly requiring ABSOLUTE pressure and ABSOLUTE temperature in Kelvin or Rankine), with constant-volume heat transfer Q = m*c_v*Delta T, constant-pressure Q = m*c_p*Delta T, and isentropic relation T_2/T_1 = (P_2/P_1)^((k-1)/k). The First Law for a closed system states Q - W = Delta U (with boundary work W = integral P dV), while the Steady-Flow Energy Equation (SFEE) for open adiabatic turbines/compressors simplifies to W_dot = m_dot * (h_1 - h_2). The Second Law dictates that total entropy of an isolated system never decreases (Delta S_univ >= 0) and caps every heat engine operating between absolute reservoirs T_H and T_C at the reversible Carnot efficiency eta_Carnot = 1 - T_C / T_H. Refrigerators and heat pumps measure performance via Coefficient of Performance: COP_R = Q_L / W_in <= T_C / (T_H - T_C) and COP_HP = Q_H / W_in = COP_R + 1 <= T_H / (T_H - T_C). Industrial power cycles include steam Rankine (boiler, turbine, condenser, pump), gas-turbine Brayton (eta = 1 - r_p^(-(k-1)/k)), and spark-ignition Otto (eta = 1 - r_c^(1-k)).',
        examples: [
          'A reversible Carnot engine operating between 800 K and 300 K achieves maximum thermal efficiency 1 - 300/800 = 62.5%.',
          'A steady-flow adiabatic steam turbine passing 2 kg/s with enthalpy dropping from 3,200 to 2,600 kJ/kg generates W_dot = 2 * (3200 - 2600) = 1,200 kW.',
          'A Carnot refrigerator cooling at 250 K and rejecting heat at 300 K achieves maximum COP_R = 250 / (300 - 250) = 5.0 (and as a heat pump, COP_HP = 6.0).',
        ],
        nonExamples: [
          'Plugging Celsius or Fahrenheit temperatures directly into Carnot efficiency 1 - T_C/T_H or Ideal Gas Law PV = nRT without adding 273.15 K or 459.67 R.',
          'Using internal energy u instead of enthalpy h in steady-flow open devices like turbines, nozzles, and heat exchangers.',
        ],
        misconception: 'The single highest-frequency FE Thermodynamics error is forgetting to convert Celsius to Kelvin (+273.15) or Fahrenheit to Rankine (+459.67) inside Carnot efficiency and Ideal Gas equations.',
        dataRows: [
          ['First Law & Gas', 'PV=nRT (abs P & T!); Closed: Q - W = dU; Open SFEE: Q_dot - W_dot = m_dot*(dh + dke + dpe)', 'Using Celsius in PV=nRT or forgetting flow work PV bundled inside enthalpy h'],
          ['Carnot & COP', 'eta_max = 1 - T_C/T_H; COP_R,max = T_C/(T_H-T_C); COP_HP = COP_R + 1', 'Substituting deg C instead of Kelvin into Carnot efficiency or COP ratios'],
          ['Power Cycles', 'Rankine: (w_t - w_p)/q_in; Brayton: 1 - r_p^(-(k-1)/k); Otto: 1 - r_c^(1-k)', 'Confusing Otto compression ratio r_c with Brayton pressure ratio r_p'],
        ],
        retrieval: [
          'Prove algebraically from energy conservation Q_H = Q_L + W_in why COP_HP always equals COP_R + 1.',
          'Explain why an adiabatic steam turbine uses enthalpy difference (h_1 - h_2) whereas a rigid closed tank uses internal energy difference (u_2 - u_1).',
        ],
        transfer: 'Convert every temperature to Kelvin or Rankine immediately, distinguish closed (u) vs. open steady-flow (h) systems, and verify eta < eta_Carnot on every engine check.',
        check: {
          prompt: 'Which thermodynamic property difference equals shaft work per unit mass across an adiabatic steady-flow steam turbine with negligible velocity change?',
          choices: [
            'Enthalpy drop',
            'Internal energy rise',
            'Specific volume product',
            'Entropy generation rate',
          ],
          answerIndex: 0,
          rationale: 'In the Steady-Flow Energy Equation for an adiabatic turbine with negligible kinetic and potential energy changes, shaft work per unit mass equals the enthalpy drop (h_1 - h_2).',
        },
      },
      {
        heading: 'Heat Transfer — Conduction Fourier\'s Law (kA*deltaT/L), Thermal Resistance Networks, Convection Newton\'s Law & Radiation Stefan-Boltzmann',
        keyTerms: ['Fourier law steady conduction', 'series thermal resistance network', 'Newton law of cooling convection', 'Stefan-Boltzmann radiation T^4', 'log mean temperature difference LMTD'],
        content: 'Heat transfer rates quantify thermal energy flow across walls, pipes, fins, and heat exchangers via three modes: conduction, convection, and radiation. Steady 1D planar conduction obeys Fourier\'s Law q = k*A*(T_1 - T_2) / L, where thermal conductivity k has SI units W/(m*K). Using the electrical-resistance analogy, thermal resistances R_cond = L/(k*A) (plane wall), R_cyl = ln(r_2/r_1)/(2*pi*k*L) (cylindrical pipe insulation), and R_conv = 1/(h*A) combine in series (R_tot = Sum R_i) or parallel to determine total heat rate q = Delta T_overall / R_tot and intermediate wall temperatures. Convective heat transfer between a surface and moving fluid obeys Newton\'s Law of Cooling q = h*A*(T_s - T_inf), where convective coefficient h depends on Nusselt, Reynolds, and Prandtl numbers. Thermal radiation transmits electromagnetic waves across a vacuum via the Stefan-Boltzmann Law q = epsilon * sigma * A * (T_s^4 - T_surr^4) with sigma = 5.67e-8 W/(m^2*K^4) and temperatures strictly in absolute Kelvin. In shell-and-tube heat exchangers, overall heat rate equals q = U*A*LMTD where LMTD = (Delta T_1 - Delta T_2) / ln(Delta T_1 / Delta T_2), and counter-flow designs outperform parallel-flow units.',
        examples: [
          'A 0.20 m thick steel plate (k = 40 W/m*K, A = 2 m^2) with a 50 K temperature drop conducts q = (40 * 2 * 50) / 0.20 = 20,000 W (20 kW).',
          'A blackbody surface (epsilon = 1, A = 1 m^2) at 1,000 K radiates q = 5.67e-8 * 1 * 1000^4 = 56.7 kW.',
          'A heat exchanger with terminal temperature differences Delta T_1 = 60 C and Delta T_2 = 20 C has LMTD = (60 - 20) / ln(60/20) = 36.41 C.',
        ],
        nonExamples: [
          'Computing radiation heat loss using (T_s - T_surr)^4 instead of (T_s^4 - T_surr^4), or inserting Celsius temperatures into Stefan-Boltzmann.',
          'Averaging thermal conductivities k_1 and k_2 directly for a composite two-layer wall instead of summing series thermal resistances L/(k*A).',
        ],
        misconception: 'Two frequent heat-transfer traps: (1) writing (T_1 - T_2)^4 instead of (T_1^4 - T_2^4) in radiation, and (2) forgetting that counter-flow heat exchangers allow the cold fluid outlet to exceed the hot fluid outlet, unlike parallel flow.',
        dataRows: [
          ['Conduction', 'q = kA*dT/L; R_plane = L/(kA); R_cyl = ln(r2/r1)/(2*pi*k*L); sum series resistances', 'Adding thermal conductivities k directly instead of series thermal resistances'],
          ['Convection & HX', 'q = hA*(Ts - Tinf); HX: q = U*A*LMTD; LMTD = (dT1 - dT2) / ln(dT1/dT2)', 'Using arithmetic mean temperature difference when dT1 and dT2 differ widely'],
          ['Radiation', 'q = eps * sigma * A * (Ts^4 - Tsurr^4); sigma = 5.67e-8 W/(m^2*K^4); Kelvin ONLY', 'Computing (Ts - Tsurr)^4 or forgetting to convert deg C to Kelvin'],
        ],
        retrieval: [
          'Explain why adding a thin layer of insulation to a very small-diameter hot wire can initially increase total heat loss (critical radius of insulation r_c = k / h).',
          'Compare the maximum possible outlet temperature of the cold stream in a parallel-flow versus a counter-flow heat exchanger.',
        ],
        transfer: 'Draw the series/parallel thermal resistor circuit first, use natural log ln(r2/r1) for cylindrical pipes, and always convert radiation temperatures to Kelvin before raising to the fourth power.',
        check: {
          prompt: 'Which mathematical temperature difference enters the Stefan-Boltzmann equation for net radiative heat exchange between a surface and its surroundings?',
          choices: [
            'Difference of fourth powers in Kelvin',
            'Fourth power of Celsius difference',
            'Logarithmic mean temperature ratio',
            'Linear difference times surface emissivity',
          ],
          answerIndex: 0,
          rationale: 'Net radiative exchange obeys q = epsilon*sigma*A*(T_s^4 - T_surr^4) using absolute Kelvin temperatures raised individually to the fourth power before subtracting.',
        },
      },
    ],
  },
  {
    unit: 4,
    title: 'Chapter 4: Electrical Circuits, Materials Science & Civil/Environmental Core',
    summary: 'Master DC circuits (Ohm, Kirchhoff, Thevenin/Norton, max power transfer), AC circuits (RC/RL transients, impedance, phasors, power factor, 3-phase power), materials science (stress-strain, BCC/FCC/HCP, phase diagrams, corrosion), surveying/geotech/structures, and environmental mass balance, BOD, and clarifiers.',
    sections: [
      {
        heading: 'DC Circuits — Ohm\'s/Kirchhoff\'s Laws, Voltage/Current Dividers, Thevenin/Norton Equivalents & Maximum Power Transfer',
        keyTerms: ['Ohm and Kirchhoff KVL KCL', 'voltage and current dividers', 'Thevenin and Norton equivalents', 'maximum power transfer R_L=R_th', 'capacitor and inductor energy'],
        content: 'DC circuit analysis is a core cross-disciplinary skill on the FE exam. Ohm\'s Law V = I*R combines with Kirchhoff\'s Current Law (KCL: algebraic sum of currents entering a node equals zero) and Kirchhoff\'s Voltage Law (KVL: sum of voltage drops around any closed loop equals zero) to solve linear resistive networks. Series resistances add (R_eq = R_1 + R_2), while parallel resistances obey 1/R_eq = 1/R_1 + 1/R_2 (for two branches, product over sum). A Voltage Divider across series resistors gives V_2 = V_s * R_2 / (R_1 + R_2), whereas a Current Divider across two parallel branches routes current via the OPPOSITE resistor: I_2 = I_s * R_1 / (R_1 + R_2). Thevenin\'s Theorem condenses any linear two-terminal network into an open-circuit voltage V_th in series with equivalent resistance R_th (found by shorting independent voltage sources and opening independent current sources); Norton\'s equivalent uses I_N = V_th / R_th in parallel with R_th. Maximum DC power transfers to a load when R_L = R_th, delivering P_max = V_th^2 / (4 * R_th). At DC steady state, capacitors behave as open circuits (storing E = 0.5*C*V^2) and inductors behave as short circuits (storing E = 0.5*L*I^2).',
        examples: [
          'In a current divider splitting 12 A between parallel 6 ohm and 3 ohm resistors, the 3 ohm branch draws I = 12 * [6 / (6 + 3)] = 8.0 A.',
          'A Thevenin source with V_th = 12 V and R_th = 3 ohm delivers maximum load power when R_L = 3 ohm: P_max = 12^2 / (4 * 3) = 12.0 W.',
          'Two capacitors (6 uF and 3 uF) connected in series yield equivalent capacitance (6 * 3) / (6 + 3) = 2.0 uF—opposite the series resistor rule.',
        ],
        nonExamples: [
          'Putting R_2 in the numerator of a two-resistor current divider—larger current flows through the SMALLER parallel resistor, so the opposite resistor goes in the numerator.',
          'Adding series capacitors directly like series resistors—capacitors add in parallel and combine reciprocally in series.',
        ],
        misconception: 'Candidates frequently forget that turning off an independent current source creates an OPEN circuit (not a short) when computing R_th, or confuse the capacitor series/parallel rule with resistors.',
        dataRows: [
          ['Dividers', 'Voltage (series): V2 = Vs*R2/(R1+R2); Current (parallel): I2 = Is*R1/(R1+R2)', 'Putting the target branch resistor in the numerator of a current divider'],
          ['Thevenin & Max P', 'Turn off V->short, I->open to find R_th; Max DC power when R_L = R_th: P_max = V_th^2/(4*R_th)', 'Using V_th^2 / R_th instead of V_th^2 / (4*R_th) for matched-load power'],
          ['DC Steady State', 'Capacitor = Open Circuit (C_par adds, C_ser reciprocal); Inductor = Short Circuit', 'Treating a fully charged DC capacitor as a short circuit'],
        ],
        retrieval: [
          'Explain why efficiency is exactly 50% at the DC maximum power transfer condition R_L = R_th.',
          'State how independent voltage sources and independent current sources are deactivated when solving for Thevenin resistance R_th.',
        ],
        transfer: 'Check series vs. parallel rules for resistors vs. capacitors, double-check opposite-resistor numerators in current dividers, and apply P_max = V_th^2 / (4*R_th) for matched DC loads.',
        check: {
          prompt: 'When calculating Thevenin equivalent resistance of a passive circuit containing only independent sources, how is an independent current source deactivated?',
          choices: [
            'Replaced with an open break',
            'Replaced with a direct short',
            'Halved in rated output value',
            'Connected in series with ground',
          ],
          answerIndex: 0,
          rationale: 'Setting an independent current source to zero amps means zero current can flow through its branch, which corresponds to replacing it with an open circuit (whereas voltage sources become shorts).',
        },
      },
      {
        heading: 'AC Circuits & Power — RC/RL Time Constants (tau = RC), Impedance, Phasors, Power Factor & Three-Phase Power',
        keyTerms: ['RC and RL time constants', 'inductive and capacitive reactance', 'phasor impedance magnitude', 'power triangle and power factor', 'balanced three-phase power'],
        content: 'AC and transient circuit problems test time-domain decay, complex phasor impedance, and industrial three-phase power. First-order transients decay exponentially with time constant tau = R*C (RC circuit) or tau = L / R (RL circuit), reaching 63.2% of their final change in 1*tau and over 99% by 5*tau. In sinusoidal steady state at angular frequency omega = 2*pi*f, resistors have impedance Z_R = R, inductors carry positive reactance Z_L = j*omega*L (current lags voltage by 90 deg), and capacitors carry negative reactance Z_C = -j / (omega*C) (current leads voltage by 90 deg); series RLC resonance occurs when X_L = X_C at f_0 = 1 / [2*pi*sqrt(LC)]. Total impedance magnitude is |Z| = sqrt(R^2 + (X_L - X_C)^2), and power factor equals PF = cos(theta) = R / |Z| = P / S. In the AC power triangle, Apparent Power S = V_rms * I_rms (VA), Real Power P = S * cos(theta) (W), and Reactive Power Q = S * sin(theta) (VAR), satisfying S^2 = P^2 + Q^2; adding parallel capacitors supplies leading VARs to correct a lagging inductive power factor toward unity. For balanced three-phase systems, total real power equals P_3ph = sqrt(3) * V_L * I_L * cos(theta), where Wye connections satisfy V_L = sqrt(3)*V_ph, I_L = I_ph and Delta connections satisfy V_L = V_ph, I_L = sqrt(3)*I_ph.',
        examples: [
          'A series RC filter with R = 50 kohm and C = 20 uF has time constant tau = 50e3 * 20e-6 = 1.0 s.',
          'A series RL motor impedance with R = 6 ohm and X_L = 8 ohm has |Z| = sqrt(6^2 + 8^2) = 10 ohm and lagging power factor 6 / 10 = 0.80.',
          'A balanced 480 V three-phase industrial load drawing 10 A line current at 0.85 PF consumes P = sqrt(3) * 480 * 10 * 0.85 = 7.07 kW.',
        ],
        nonExamples: [
          'Forgetting the factor of sqrt(3) in balanced three-phase real power P = sqrt(3)*V_L*I_L*PF (or multiplying by 3 while using line-to-line voltage and line current).',
          'Using peak amplitude V_max instead of RMS voltage V_rms = V_max / sqrt(2) directly in P = V_rms * I_rms * cos(theta).',
        ],
        misconception: 'Examinees frequently swap Wye (V_L = sqrt(3)*V_ph) and Delta (I_L = sqrt(3)*I_ph) relationships or forget that RL time constant is L / R (NOT L * R).',
        dataRows: [
          ['Transients & Z', 'tau_RC = R*C; tau_RL = L/R; X_L = 2*pi*f*L; X_C = 1/(2*pi*f*C); |Z| = sqrt(R^2+(X_L-X_C)^2)', 'Multiplying L*R instead of dividing L/R for an RL time constant'],
          ['AC Power', 'S = V_rms*I_rms; P = S*cos(phi); Q = S*sin(phi); PF = R/|Z|; Caps fix lagging PF', 'Plugging peak sinusoidal amplitude instead of RMS into power formulas'],
          ['Three-Phase', 'P_3ph = sqrt(3)*V_L*I_L*PF; Wye: V_L=sqrt(3)V_p, I_L=I_p; Delta: V_L=V_p, I_L=sqrt(3)I_p', 'Multiplying line voltage and line current by 3 instead of sqrt(3)'],
        ],
        retrieval: [
          'Explain why industrial plants install shunt capacitor banks across large induction motor feeds to avoid utility power-factor penalties.',
          'State how impedance and phase angle behave in a series RLC circuit operating exactly at its resonant frequency f_0.',
        ],
        transfer: 'Verify RMS vs. peak values first, check tau = RC vs. L/R, recall "ELI the ICE man" (inductor voltage leads current; capacitor current leads voltage), and verify Wye vs. Delta sqrt(3) placement.',
        check: {
          prompt: 'Which circuit component is wired in parallel with an inductive factory load to raise a lagging power factor closer to unity?',
          choices: [
            'Shunt capacitor bank',
            'Series iron-core inductor',
            'High-wattage wire resistor',
            'Step-down isolation coil',
          ],
          answerIndex: 0,
          rationale: 'Capacitors draw leading reactive current that offsets the lagging reactive current of inductive motors, reducing net Q and raising power factor toward 1.0.',
        },
      },
      {
        heading: 'Materials Science — Stress-Strain Curves, Ductile vs. Brittle, Crystal Structures (BCC/FCC/HCP), Phase Diagrams, Heat Treatment & Corrosion',
        keyTerms: ['yield strength and toughness', 'BCC FCC HCP atomic packing', 'binary eutectic lever rule', 'martensite quenching and tempering', 'galvanic anode cathodic protection'],
        content: 'Materials science links atomic bonding and microstructure to macroscopic mechanical performance and environmental durability. On an engineering stress-strain curve, the linear slope gives Young\'s modulus E, the 0.2% offset intersection defines yield strength, the peak marks Ultimate Tensile Strength (UTS), the area under the elastic region measures Resilience, and total area to fracture measures Toughness; ductile metals neck and exhibit large plastic elongation before cup-and-cone fracture, whereas brittle ceramics fracture near yield with minimal plastic strain. Metallic crystal structures govern slip and packing efficiency: Body-Centered Cubic (BCC: 2 atoms/cell, APF = 0.68, e.g., alpha-Fe, Cr) exhibits a ductile-to-brittle transition at low temperature, whereas Face-Centered Cubic (FCC: 4 atoms/cell, APF = 0.74, e.g., Al, Cu, Ni, austenitic stainless steel) has 12 close-packed slip systems providing superior cold ductility, and Hexagonal Close-Packed (HCP: 6 atoms/cell, APF = 0.74, e.g., Mg, Ti, Zn) has fewer active slip planes. In binary phase diagrams, the Lever Rule quantifies solid mass fraction f_solid = (C_L - C_0) / (C_L - C_S). Rapidly quenching austenitic steel forms ultra-hard, brittle Martensite (BCT), which Tempering reheats moderately to restore toughness; Annealing softens steel via slow furnace cooling. In wet corrosion, the more anodic (more negative standard reduction potential) metal oxidizes and corrodes—a principle harnessed in sacrificial zinc or magnesium anodes protecting steel pipelines.',
        examples: [
          'In a binary alloy of overall composition C_0 = 40% B where liquid is C_L = 60% B and solid is C_S = 20% B, the Lever Rule gives solid fraction (60 - 40) / (60 - 20) = 0.50 (50%).',
          'Bolting a magnesium sacrificial anode to a buried steel tank makes magnesium the anode (oxidizing) and forces steel to act as the protected cathode.',
          'Cold working (strain hardening) increases dislocation density, raising yield strength and hardness while reducing ductility.',
        ],
        nonExamples: [
          'Assuming FCC metals like aluminum or copper exhibit a sharp ductile-to-brittle transition at cryogenic temperatures—FCC metals retain toughness down to cryogenic temperatures, unlike BCC steels.',
          'Confusing Modulus of Resilience (elastic area only) with Toughness (total area under the stress-strain curve to fracture).',
        ],
        misconception: 'Examinees frequently invert the Lever Rule numerator—remember you use the OPPOSITE tie-line arm from the phase whose fraction you are calculating—or forget that the anode is the metal that corrodes.',
        dataRows: [
          ['Crystal Lattices', 'BCC: 2 atoms, APF=0.68 (DBTT); FCC: 4 atoms, APF=0.74 (ductile); HCP: 6 atoms, APF=0.74', 'Assigning 0.68 APF to FCC or expecting cryogenic brittleness in FCC aluminum'],
          ['Heat Treatment', 'Quench -> hard/brittle Martensite; Temper -> restores toughness; Anneal -> soft/ductile', 'Assuming quenching increases ductility or decreases steel hardness'],
          ['Phase & Corrosion', 'Lever Rule: f_S = (C_L - C_0)/(C_L - C_S); Anode oxidizes/corrodes, Cathode protected', 'Using the near tie-line segment instead of the opposite arm in Lever Rule'],
        ],
        retrieval: [
          'Contrast the microstructural and mechanical differences between quenching, tempering, and full annealing of plain-carbon steel.',
          'Explain why galvanic corrosion accelerates dramatically when a small steel rivet joins two massive copper plates.',
        ],
        transfer: 'Verify opposite-arm numerators in Lever Rule problems, memorize BCC (2, 0.68) vs. FCC (4, 0.74), and recall "AnOx / RedCat" (Anode Oxidizes and corrodes; Cathode is protected).',
        check: {
          prompt: 'Which steel heat-treatment step reheats freshly quenched martensite to an intermediate temperature specifically to restore toughness while keeping high strength?',
          choices: [
            'Tempering',
            'Cold-rolling strain hardening',
            'Full furnace spheroidization',
            'Cryogenic case nitriding',
          ],
          answerIndex: 0,
          rationale: 'Tempering moderately reheats quenched brittle martensite, relieving internal stresses and precipitating fine carbides to restore toughness while preserving high strength.',
        },
      },
      {
        heading: 'Surveying, Geotech & Structural Core — Differential Leveling, Horizontal Curves, Effective Stress & Shear/Moment Envelopes',
        keyTerms: ['differential leveling HI BS FS', 'horizontal curve radius tangent', 'Terzaghi effective stress equation', 'soil void ratio and porosity', 'beam shear-moment derivative rules'],
        content: 'Civil and structural core topics on the FE span geomatics, soil mechanics, and beam analysis. Differential leveling tracks benchmark elevation via Height of Instrument HI = Elevation_known + Backsight (BS) and unknown point Elevation = HI - Foresight (FS), closing the loop back onto the starting benchmark to verify misclosure. Simple horizontal circular highway curves of radius R and central intersection angle Delta feature curve length L = R*Delta (radians), tangent distance T = R*tan(Delta/2), long chord LC = 2*R*sin(Delta/2), and stationing PT = PC + L (remember PI = PC + T, NOT PT = PI + T). In geotechnical engineering, soil phase relationships link void ratio e = V_v / V_s and porosity n = V_v / V_t via e = n / (1 - n) and n = e / (1 + e), while Terzaghi\'s Effective Stress Principle sigma\' = sigma_total - u determines intergranular soil strength by subtracting pore-water pressure u from total overburden stress sigma_total. Seepage follows Darcy\'s Law v = k*i. In structural analysis, shear V(x) and bending moment M(x) satisfy dV/dx = -w(x) and dM/dx = V(x): local peak bending moments occur where shear crosses zero (V = 0), and a simply supported beam under uniform load w over span L reaches maximum moment M_max = w*L^2 / 8 at midspan.',
        examples: [
          'Starting from Benchmark 100.00 m with Backsight 2.40 m gives HI = 102.40 m; reading Foresight 1.10 m establishes the turning point at 101.30 m.',
          'A horizontal curve with R = 500 m and Delta = 60 deg (pi/3 rad) has arc length L = 523.60 m and tangent T = 500 * tan(30 deg) = 288.68 m.',
          'At a soil depth where total vertical stress is 180 kPa and hydrostatic pore pressure is 70 kPa, effective stress is 180 - 70 = 110 kPa.',
        ],
        nonExamples: [
          'Computing Point of Tangency station as PT = PI + T instead of PT = PC + L—stationing always runs continuously along the curved arc from PC.',
          'Adding pore-water pressure u to total stress instead of subtracting it when evaluating geotechnical effective stress.',
        ],
        misconception: 'Examinees frequently compute PT = PI + T on horizontal curves (forgetting highway stationing follows the arc L from PC = PI - T) or plug degree angles directly into L = R*Delta without converting to radians.',
        dataRows: [
          ['Surveying', 'HI = BM + BS; Elev = HI - FS; Curve: L = R*Delta(rad), T = R*tan(Delta/2), PT = PC + L', 'Calculating PT = PI + T or forgetting radian conversion in L = R*Delta'],
          ['Geotechnical', 'sigma\' = sigma - u; e = n/(1-n); n = e/(1+e); Darcy velocity v = k*i (seepage v_s = v/n)', 'Confusing total overburden stress with effective stress beneath the water table'],
          ['Structures', 'dV/dx = -w; dM/dx = V (max M where V = 0); Simply supp wL^2/8; Cantilever PL or wL^2/2', 'Locating peak bending moment at supports on a simply supported span'],
        ],
        retrieval: [
          'Verify the arithmetic check used at the bottom of differential leveling field notes to confirm zero addition/subtraction errors.',
          'Explain why rising groundwater levels reduce effective stress and can trigger liquefaction or bearing capacity failure in saturated sands.',
        ],
        transfer: 'Check BS (+) vs. FS (-) signs in leveling, use PT = PC + L on curves, subtract pore pressure u for effective stress, and integrate shear areas to trace beam moment diagrams.',
        check: {
          prompt: 'Along a simple circular horizontal roadway curve, how is the station of the Point of Tangency (PT) determined from the Point of Curvature (PC)?',
          choices: [
            'Adding total arc length',
            'Adding twice the tangent distance',
            'Subtracting the long chord span',
            'Adding radius times sine angle',
          ],
          answerIndex: 0,
          rationale: 'Highway stationing advances continuously along the circular centerline arc, so PT station always equals PC station plus curve length L (where PC = PI - T).',
        },
      },
      {
        heading: 'Environmental Engineering — Mass Balance, BOD Decay, Hardness/pH, Sedimentation Overflow Rate & Air/Water Quality Standards',
        keyTerms: ['steady-state conservation mass balance', 'first-order BOD decay kinetics', 'water pH and CaCO3 hardness', 'clarifier surface overflow rate', 'EPA MCL and NAAQS standards'],
        content: 'Environmental engineering applies conservation of mass, reaction kinetics, and unit-process hydraulics to protect air and water quality. For two conservative streams mixing at steady state without reaction, mass balance gives downstream concentration C_mix = (Q_1*C_1 + Q_2*C_2) / (Q_1 + Q_2). Biodegradable organic demand in wastewater follows first-order Biochemical Oxygen Demand (BOD) kinetics: BOD_t = BOD_u * (1 - e^(-k*t)), where BOD_u is ultimate carbonaceous BOD, k is the base-e rate constant (day^-1), and standard 5-day BOD_5 measures oxygen consumed over 5 days at 20 C. Aqueous acid-base chemistry defines pH = -log10[H+] with pH + pOH = 14 at 25 C, while total water hardness sums polyvalent cations (principally Ca^2+ and Mg^2+) expressed in mg/L as CaCO_3 using equivalent weights (Ca = 20.04, Mg = 12.15, CaCO_3 = 50.0 mg/meq). In rectangular or circular water/wastewater sedimentation clarifiers, hydraulic detention time equals theta = V / Q and Surface Overflow Rate (SOR) equals v_0 = Q / A_surface; ideal Type-I discrete particles with settling velocity v_s >= v_0 are 100% removed regardless of tank depth! Under U.S. EPA statutes, the Safe Drinking Water Act enforces health-based Maximum Contaminant Levels (MCLs), the Clean Water Act regulates point-source NPDES discharges, and the Clean Air Act establishes National Ambient Air Quality Standards (NAAQS) for six criteria pollutants (CO, Pb, NO_2, O_3, PM, SO_2).',
        examples: [
          'Mixing a 2 m^3/s tributary at 10 mg/L chloride with a 3 m^3/s river at 20 mg/L yields downstream C_mix = (20 + 60) / 5 = 16.0 mg/L.',
          'Wastewater with ultimate BOD_u = 300 mg/L and decay rate k = 0.23 day^-1 exerts 5-day BOD_5 = 300 * (1 - e^(-0.23*5)) = 205.01 mg/L.',
          'A sedimentation clarifier treating 2,400 m^3/day across 80 m^2 of plan surface area operates at Surface Overflow Rate v_0 = 2,400 / 80 = 30 m/day.',
        ],
        nonExamples: [
          'Dividing clarifier flow Q by cross-sectional end area (width * depth) instead of horizontal plan surface area (length * width) when computing Surface Overflow Rate.',
          'Writing BOD_t = BOD_u * e^(-kt) for oxygen CONSUMED—e^(-kt) gives BOD REMAINING, whereas (1 - e^(-kt)) gives BOD EXERTED.',
        ],
        misconception: 'Two classic FE environmental traps: (1) confusing BOD exerted BOD_u*(1 - e^(-kt)) with BOD remaining BOD_u*e^(-kt), and (2) thinking deepening an ideal Type-I clarifier improves settling efficiency when removal depends strictly on Q / A_surface.',
        dataRows: [
          ['Mass Bal & BOD', 'C_mix = (Q1C1+Q2C2)/(Q1+Q2); BOD_exerted = BOD_u*(1 - e^-kt); BOD_rem = BOD_u*e^-kt', 'Swapping BOD exerted (1 - e^-kt) with BOD remaining (e^-kt)'],
          ['Chem & Clarifier', 'pH = -log[H+]; Hardness = [Ca]*(50/20.04)+[Mg]*(50/12.15); SOR v0 = Q/A_surf; theta = V/Q', 'Dividing Q by vertical cross-section instead of horizontal plan area for SOR'],
          ['EPA Standards', 'SDWA -> Drinking Water MCLs; CWA -> NPDES permits; CAA -> 6 NAAQS criteria pollutants', 'Listing CO2 or methane among the six Clean Air Act NAAQS criteria pollutants'],
        ],
        retrieval: [
          'Explain why ideal discrete particle removal in a sedimentation basin depends on plan surface area A_surface rather than basin depth.',
          'Distinguish primary health-based NAAQS standards from secondary welfare-based NAAQS standards under the Clean Air Act.',
        ],
        transfer: 'Verify whether a BOD question asks for exerted vs. remaining demand, check plan area for clarifier overflow rate, and use equivalent weights (CaCO_3 = 50) for water hardness.',
        check: {
          prompt: 'For an ideal discrete-settling sedimentation basin, which geometric dimension directly governs the Surface Overflow Rate v_0 = Q / A?',
          choices: [
            'Horizontal plan area',
            'Vertical inlet cross-section area',
            'Total submerged tank depth',
            'Effluent weir linear perimeter',
          ],
          answerIndex: 0,
          rationale: 'Ideal Type-I discrete settling depends strictly on Surface Overflow Rate v_0 = Q / A_surface (horizontal plan area = length * width), independent of tank depth.',
        },
      },
    ],
  },
];

function buildNceesFeDiagrams() {
  return [
    {
      id: 'fe-diag-01-math-stats-ethics',
      title: 'Domain 1: Engineering Mathematics, Probability, Statistics & Ethics',
      chapterId: 'fe-ch-01',
      unitId: 'fe-d1-math-stats-ethics',
      caption: 'Visual blueprint unifying 3D vector dot/cross products, calculus optimization and L\'Hopital\'s rule, ODE damping and matrix eigenvalues, probability distributions/CI/regression, and NCEES engineering ethics.',
      altText: 'Diagram summarizing Domain 1 Engineering Mathematics, Probability, Statistics, and Ethics including dot product orthogonality, cross product normal vector, optimization second derivative test, L-Hopital indeterminate limits, centroid integration, second-order ODE damping roots, matrix trace and determinant eigenvalues, Newton-Raphson and Simpson numerical methods, combinatorics, Binomial and Poisson formulas, confidence intervals, linear regression R-squared, and NCEES public safety paramountcy and responsible charge PE sealing.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="NCEES FE Domain 1 Engineering Mathematics, Probability, Statistics and Ethics Reference"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">Domain 1: Engineering Math, Probability, Stats &amp; Ethics</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#1e3a8a">Vectors, Calculus, ODEs &amp; Matrices</text><text x="187" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#1d4ed8">Dot: A.B = 0 (Perp) · Cross: AxB = 0 (Parallel)</text><text x="187" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">L-Hopital (0/0, inf/inf): lim f\'/g\' · x_bar = int(xy dx)/A</text><text x="187" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">2nd ODE: b^2 &gt; 4ac Over · = Crit (C1+C2t) · &lt; Under</text><text x="187" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Eigenvalues: Sum = Trace(A) · Product = det(A)</text><text x="187" y="198" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#1e3a8a">Newton: x1 = x0 - f/f\' · Simpson 1/3: Even Panels Only</text><text x="187" y="220" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#1e3a8a">2D Line Dist: |Ax1 + By1 + C| / sqrt(A^2 + B^2)</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#ecfdf5" stroke="#047857" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#064e3b">Probability, Statistics &amp; NCEES Ethics</text><text x="533" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#047857">Binomial: C(n,k)p^k q^(n-k) · Poisson: lam^k e^-lam / k!</text><text x="533" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">CI: x_bar +/- z*(sigma/sqrt(n)) · Regression: R^2 = r^2</text><text x="533" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Ethics #1: Public Health, Safety &amp; Welfare Paramount</text><text x="533" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">PE Seal: Direct Personal Supervision &amp; Responsible Charge</text><text x="533" y="198" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#064e3b">Conflicts: Prompt Full Disclosure · Zero Kickbacks</text><text x="533" y="220" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#064e3b">IP: Patent (Invention) · Copyright (Work) · Trade Secret</text></svg>',
    },
    {
      id: 'fe-diag-02-econ-statics-mechanics',
      title: 'Domain 2: Engineering Economics, Statics, Dynamics & Mechanics of Materials',
      chapterId: 'fe-ch-02',
      unitId: 'fe-d2-econ-statics-mechanics',
      caption: 'Visual blueprint unifying P/F/A factors, MACRS/SL depreciation, static equilibrium/friction/trusses, parallel-axis inertia, dynamics laws, and axial/torsion/bending/Euler buckling/Mohr\'s circle.',
      altText: 'Diagram summarizing Domain 2 Engineering Economics, Statics, Dynamics, and Mechanics of Materials including compound interest P/F/A factors, capitalized cost, Benefit-Cost Ratio, Straight-Line versus MACRS depreciation, 2D and 3D equilibrium, Coulomb friction, zero-force truss rules, parallel-axis theorem I equals Ic plus Ad squared, radius of gyration, kinematics, work-energy, impulse-momentum, axial deformation PL over AE, torsion Tc over J, beam bending My over I, Euler column buckling, and Mohr circle principal stresses.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="NCEES FE Domain 2 Engineering Economics, Statics, Dynamics and Mechanics of Materials"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">Domain 2: Eng Econ, Statics, Dynamics &amp; Mechanics</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#fefce8" stroke="#a16207" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#713f12">Econ, Statics &amp; Inertia</text><text x="187" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#854d0e">F = P(1+i)^n · Cap Cost = P0 + A/i · B/C &gt;= 1.0</text><text x="187" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">SL: (C-S)/n · MACRS: % * C (Zero Salvage Deduction)</text><text x="187" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Statics: Sum F=0, Sum M=0 · Friction: F &lt;= mu_s * N</text><text x="187" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Inertia: I_rect = bh^3/12 · Parallel Axis: I = I_c + Ad^2</text><text x="187" y="198" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#713f12">Radius of Gyration: k = sqrt(I / A) · Polar J = Ix + Iy</text><text x="187" y="220" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#713f12">Dynamics: F*dt = m*dv · dT + dV = U_nc · a_n = v^2/rho</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#fef2f2" stroke="#dc2626" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#991b1b">Mechanics of Materials Core</text><text x="533" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#b91c1c">Axial: delta = PL/(AE) + alpha*L*dT · G = E/[2(1+nu)]</text><text x="533" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Torsion (Circular): tau = Tc/J · phi = TL/(JG)</text><text x="533" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Bending: sigma = My/I · Transverse Shear: tau = VQ/(It)</text><text x="533" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Euler Buckling: P_cr = pi^2*E*I_min / (K*L)^2</text><text x="533" y="198" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#7f1d1d">K: Pin-Pin 1.0 · Fix-Fix 0.5 · Fix-Pin 0.7 · Cantilever 2.0</text><text x="533" y="220" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#7f1d1d">Mohr Circle: s_1,2 = s_avg +/- R (Zero Shear on Prin Planes)</text></svg>',
    },
    {
      id: 'fe-diag-03-fluids-thermo-heat',
      title: 'Domain 3: Fluid Mechanics, Thermodynamics & Heat Transfer',
      chapterId: 'fe-ch-03',
      unitId: 'fe-d3-fluids-thermo-heat',
      caption: 'Visual blueprint unifying hydrostatic gates/buoyancy, continuity/Bernoulli/jets, Darcy-Weisbach/pump power/Manning, First/Second Laws and Carnot/power cycles, and Fourier/convection/radiation heat transfer.',
      altText: 'Diagram covering Domain 3 Fluid Mechanics, Thermodynamics, and Heat Transfer including hydrostatic pressure rho g h, submerged gate center of pressure, Archimedes buoyancy, continuity Q equals Av, Bernoulli equation, jet momentum force, Reynolds number, Darcy-Weisbach head loss, pump brake power, Manning open-channel velocity, Ideal Gas Law, First Law closed and open SFEE, Carnot efficiency and COP in Kelvin, Fourier conduction, thermal resistance networks, Newton convection, LMTD, and Stefan-Boltzmann T to the fourth radiation.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="NCEES FE Domain 3 Fluid Mechanics, Thermodynamics and Heat Transfer"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">Domain 3: Fluid Mechanics, Thermodynamics &amp; Heat Transfer</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#eef2ff" stroke="#4338ca" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#312e81">Fluid Statics, Dynamics &amp; Conduits</text><text x="187" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#4338ca">P = rho*g*h · Gate: F = gamma*hc*A · F_B = rho_f*g*V_d</text><text x="187" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Q = Av · Bernoulli: P/gamma + v^2/(2g) + z = const</text><text x="187" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Jet Force: F = rho*Q*(v_out - v_in) · Pitot: sqrt(2dP/rho)</text><text x="187" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Re = vD/nu (Lam &lt; 2100: f=64/Re) · h_f = f(L/D)(v^2/2g)</text><text x="187" y="198" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#312e81">Pump P = gamma*Q*H / eta · Turbine P = gamma*Q*H * eta</text><text x="187" y="220" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#312e81">Manning SI: v = (1/n)*R_h^(2/3)*S^(1/2) · Fr = v/sqrt(gy)</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#fff7ed" stroke="#c2410c" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#7c2d12">Thermodynamics &amp; Heat Transfer</text><text x="533" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#c2410c">PV = nRT (Abs T &amp; P!) · Carnot: eta = 1 - T_C / T_H</text><text x="533" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Closed: Q - W = dU · Open Turbine: W_dot = m_dot*(h1-h2)</text><text x="533" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">COP_R = T_C/(T_H-T_C) · COP_HP = COP_R + 1 (Kelvin!)</text><text x="533" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Fourier: q = kA*dT/L · Series R_tot = Sum(L/kA + 1/hA)</text><text x="533" y="198" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#7c2d12">Convection: q = hA(Ts-Tinf) · HX: q = U*A*LMTD</text><text x="533" y="220" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#7c2d12">Radiation: q = eps*sigma*A*(Ts^4 - Tsurr^4) [K^4]</text></svg>',
    },
    {
      id: 'fe-diag-04-circuits-materials-civil-env',
      title: 'Domain 4: Electrical Circuits, Materials Science & Civil/Environmental Core',
      chapterId: 'fe-ch-04',
      unitId: 'fe-d4-circuits-materials-civil-env',
      caption: 'Visual blueprint unifying DC/Thevenin/max power, AC transients/impedance/3-phase power, crystal lattices/Lever Rule/corrosion, surveying/geotech/structures, and environmental mass balance/BOD/clarifiers.',
      altText: 'Diagram summarizing Domain 4 Electrical Circuits, Materials Science, and Civil and Environmental Core including Ohm and Kirchhoff laws, voltage and current dividers, Thevenin maximum power transfer, RC and RL time constants, AC impedance, power factor, three-phase power, BCC and FCC atomic packing factors, Lever Rule, martensite tempering, galvanic anode protection, differential leveling, horizontal curve stationing, Terzaghi effective stress, environmental mass balance, first-order BOD decay, and clarifier surface overflow rate.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="NCEES FE Domain 4 Electrical Circuits, Materials Science and Civil/Environmental Core"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">Domain 4: Circuits, Materials Science &amp; Civil/Env Core</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#f5f3ff" stroke="#6d28d9" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#4c1d95">DC/AC Circuits &amp; Materials Science</text><text x="187" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#5b21b6">Max DC Power: R_L = R_th, P_max = V_th^2 / (4*R_th)</text><text x="187" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">tau_RC = RC · tau_RL = L/R · |Z| = sqrt(R^2+(XL-XC)^2)</text><text x="187" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">3-Phase: P = sqrt(3)*V_L*I_L*PF · Caps Fix Lagging PF</text><text x="187" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">BCC: 2 at, APF 0.68 · FCC: 4 at, APF 0.74 · HCP: 6 at</text><text x="187" y="198" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#4c1d95">Lever Rule: f_S = (C_L - C_0)/(C_L - C_S) (Opposite Arm)</text><text x="187" y="220" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#4c1d95">Temper Martensite -> Toughness · Anode Oxidizes/Protects</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#ecfeff" stroke="#0e7490" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#155e75">Surveying, Geotech, Structures &amp; Env</text><text x="533" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#0e7490">Leveling: HI = BM + BS, Elev = HI - FS · PT = PC + L</text><text x="533" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Curve: L = R*Delta(rad) · T = R*tan(Delta/2)</text><text x="533" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Geotech: sigma\' = sigma - u · e = n/(1-n) · v = k*i</text><text x="533" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Env Mix: C=(Q1C1+Q2C2)/(Q1+Q2) · BOD = Lu(1 - e^-kt)</text><text x="533" y="198" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#155e75">Clarifier SOR: v0 = Q / A_surface · Detention: V / Q</text><text x="533" y="220" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#155e75">EPA: SDWA (MCL) · CWA (NPDES) · CAA (6 NAAQS)</text></svg>',
    },
  ];
}

module.exports = { NCEES_FE_CHAPTER_SPECS, buildNceesFeDiagrams };
