#!/usr/bin/env node
'use strict';

// Native AP Microeconomics chapters (6 units x 3 navigable sections = 18 sections),
// 18 zero-leakage inline knowledge checks (balanced A/B/C/D, rationale >= 90 chars,
// key < 1.25x longest distractor), and 6 accessible 4-node concept-flow diagrams
// covering Supply/Demand & Tax/Tariff, Cost Curves & PC Firm, Monopoly & DWL,
// Game Theory Matrix, Factor Market, and Externality DWL.

const MICRO_CHAPTER_SPECS = [
  {
    unit: 1,
    summary: 'Scarcity drives allocation choices across economic systems, production possibilities frontiers, comparative advantage trade, explicit versus implicit cost-benefit analysis, and utility-maximizing marginal decision rules.',
    objective: 'Apply PPC opportunity cost, comparative advantage terms of trade, and the marginal utility per dollar rule (MUx/Px = MUy/Py) to individual and societal choices.',
    sections: [
      {
        heading: 'Scarcity, Economic Systems, and the Production Possibilities Curve',
        content: 'Microeconomics examines how households, firms, and societies allocate scarce land, labor, physical capital, and entrepreneurship to satisfy unlimited wants. Command systems rely on central planners, market systems rely on decentralized price signals and private property rights, and mixed economies combine private markets with public regulation and safety nets. Along a Production Possibilities Curve (PPC), productive efficiency occurs at any point on the curve, whereas allocative efficiency occurs at the single point on the curve where marginal benefit equals marginal cost for society.',
        keyTerms: ['scarcity', 'mixed economy', 'productive vs. allocative efficiency', 'bowed-out PPC', 'opportunity cost'],
        examples: [
          'A concave bowed-out PPC between electric trucks and organic wheat reflects specialized resources generating increasing opportunity costs.',
          'Producing on the PPC frontier achieves productive efficiency, while matching society preferred mix achieves allocative efficiency.',
          'Price signals in market economies automatically draw firms into high-demand sectors without a central ministry issuing quotas.',
        ],
        nonExamples: [
          'Every point on a PPC is productively efficient, yet NOT every point on a PPC is allocatively efficient.',
          'A straight-line PPC indicates constant opportunity costs (perfectly adaptable inputs), not increasing opportunity costs.',
          'Moving from an interior point to the PPC boundary reflects reduced unemployment rather than an outward shift of capacity.',
        ],
        misconception: 'Students frequently equate productive efficiency with allocative efficiency; productive efficiency means lowest-cost production on the PPC, whereas allocative efficiency means producing the exact mix where MB = MC.',
        dataRows: [
          ['Economy produces at a point on its PPC where society wants far more healthcare than luxury yachts.', 'Output is productively efficient (zero waste) yet allocatively inefficient.', 'That the economy sits strictly inside its PPC with idle factories.'],
          ['Shifting workers from cookies to cupcakes always costs exactly 2 cookies per cupcake.', 'Resources are equally adaptable, giving a straight-line PPC with constant opportunity cost.', 'That the PPC must bow outward away from the origin.'],
          ['New robotics cut assembly hours across both consumer electronics and medical devices.', 'Productive capacity expands for both goods, shifting the entire PPC outward.', 'That society opportunity costs drop to exactly zero.'],
        ],
        retrieval: [
          'Distinguish productive efficiency from allocative efficiency on a PPC.',
          'Compare how command, market, and mixed economies answer what, how, and for whom to produce.',
          'Contrast constant opportunity cost (linear PPC) with increasing opportunity cost (concave PPC).',
          'Explain why investing more in capital goods today expands future consumption possibilities.',
        ],
        transfer: 'Whenever a prompt tests efficiency on a PPC, check whether resources are fully employed (on the curve = productive) and whether the output mix matches societal marginal benefit (allocative).',
        check: {
          prompt: 'An economy operates right on its production frontier with zero idle factories, yet manufactures far more ornamental statues and far less clean drinking water than residents value. Which efficiency condition holds?',
          choices: [
            'Both productive and allocative efficiency hold simultaneously',
            'Productive efficiency holds while allocative efficiency fails',
            'Allocative efficiency holds while productive efficiency fails',
            'Neither productive nor allocative efficiency holds at all',
          ],
          answerIndex: 1,
          rationale: 'Being directly on the PPC achieves productive efficiency (no wasted resources), but producing the wrong bundle relative to societal preferences violates allocative efficiency (MB = MC).',
        },
      },
      {
        heading: 'Comparative Advantage, Specialization, and Gains from Trade',
        content: 'Specialization according to comparative advantage—producing whichever good carries the lower domestic opportunity cost—allows individuals and nations to consume beyond their standalone PPCs. Remember the table-type rule: for an OUTPUT table (units produced per hour/day), divide the OTHER good by the target good; for an INPUT table (hours/acres required per unit), divide the TARGET good input by the OTHER good input. Any terms-of-trade ratio strictly between the two partners domestic opportunity costs makes both parties strictly better off.',
        keyTerms: ['absolute advantage', 'comparative advantage', 'output vs. input opportunity cost', 'terms of trade', 'consumption beyond PPC'],
        examples: [
          'If Tailor A sews 16 coats or 48 shirts per week (1 coat = 3 shirts) and Tailor B sews 20 coats or 40 shirts (1 coat = 2 shirts), Tailor B specializes in coats and Tailor A in shirts.',
          'Trading 1 coat for 2.5 shirts sits strictly between 2 and 3, letting both tailors consume outside their standalone frontiers.',
          'In an input table requiring 10 hours per desk and 5 hours per lamp, 1 desk costs 10 / 5 = 2 lamps.',
        ],
        nonExamples: [
          'Holding absolute advantage in both products never prevents a producer from gaining via comparative-advantage trade.',
          'If two producers have identical opportunity costs, zero mutually beneficial terms of trade exist.',
          'Applying the output formula (other over) to an hours-required input table flips comparative advantage backwards.',
        ],
        misconception: 'Students routinely misread input tables (hours per unit) as output tables (units per hour), inverting the opportunity-cost fraction and assigning specialization backwards.',
        dataRows: [
          ['Firm 1 makes 16 coats or 48 shirts; Firm 2 makes 20 coats or 40 shirts.', 'Firm 2 has lower coat cost (2 shirts vs. 3 shirts) and specializes in coats.', 'That Firm 2 should make both coats and shirts without trading.'],
          ['Craftsman X needs 10 hours per desk and 5 hours per lamp (input table).', 'One desk sacrifices 10 / 5 = 2 lamps of alternative output.', 'That one desk sacrifices only 5 / 10 = 0.5 lamps.'],
          ['Trade occurs at 1 coat = 2.5 shirts between Firm 1 (cost 3) and Firm 2 (cost 2).', 'Both firms gain 0.5 shirts per coat traded and consume outside their PPCs.', 'That Firm 2 loses because it gets fewer than 3 shirts per coat.'],
        ],
        retrieval: [
          'Compute opportunity costs accurately from both an output table and an input table.',
          'Identify who holds absolute advantage versus comparative advantage in each good.',
          'Verify whether a proposed exchange price benefits both trading partners.',
          'Explain geometrically how trade lets a producer reach a point strictly outside its PPC.',
        ],
        transfer: 'Write "OUTPUT = Other Over" or "INPUT = Input Over" at the top of every comparative-advantage table before computing any ratio.',
        check: {
          prompt: 'Artisan North requires 10 hours to build one wooden desk and 5 hours to assemble one brass lamp, whereas Artisan South requires 12 hours per desk and 4 hours per lamp. Which specialization pattern maximizes combined output?',
          choices: [
            'North specializes in brass lamps while South specializes in wooden desks',
            'North specializes in wooden desks while South specializes in brass lamps',
            'North produces both items alone because North needs fewer hours overall',
            'Neither artisan gains anything because both face identical trade-offs',
          ],
          answerIndex: 1,
          rationale: 'In this input problem, North gives up 10/5 = 2 lamps per desk while South gives up 12/4 = 3 lamps per desk; North has lower cost in desks (2 < 3) and South has lower cost in lamps (1/3 < 1/2).',
        },
      },
      {
        heading: 'Cost-Benefit Analysis, Marginal Decision Rules, and Consumer Choice',
        content: 'Rational economic choices ignore sunk costs already irrecoverably spent and compare marginal benefit (MB) against marginal cost (MC): expand an activity as long as MB >= MC, stopping at the last unit where MB >= MC (or where MB = MC). Consumers face diminishing marginal utility—each additional unit of a good adds less extra satisfaction than the previous unit. To maximize total utility subject to a fixed budget constraint, a consumer allocates spending across Goods X and Y until marginal utility per dollar is equalized across all purchased goods (MUx / Px = MUy / Py) while exhausting the budget.',
        keyTerms: ['sunk cost', 'marginal benefit vs. marginal cost', 'diminishing marginal utility', 'utility-maximizing rule (MU/P)', 'budget constraint'],
        examples: [
          'If the 3rd concert ticket yields MB = $18 and costs MC = $12, buying it adds +$6 net benefit; if the 4th yields MB = $10 < $12, stop at 3 tickets.',
          'With MUx = 24 at Px = $4 (6 utils/$) and MUy = 36 at Py = $6 (6 utils/$), the consumer has equalized MU/P and maximized total utility.',
          'If MUx / Px = 8 utils/$ exceeds MUy / Py = 5 utils/$, the shopper should buy MORE of X and LESS of Y until both ratios equalize.',
        ],
        nonExamples: [
          'Equalizing raw marginal utilities (MUx = MUy) when prices differ does NOT maximize utility—always divide by price first.',
          'Nonrefundable prepaid movie tickets are sunk costs and should NOT govern whether to stay during a terrible film.',
          'Maximizing total utility does NOT mean consuming until marginal utility reaches zero when goods carry positive prices.',
        ],
        misconception: 'A classic AP Microeconomics error is equalizing MUx = MUy instead of MUx/Px = MUy/Py, or shifting spending toward the good with LOWER MU/P rather than HIGHER MU/P.',
        dataRows: [
          ['MU of coffee = 20 utils at $4 (5 utils/$); MU of tea = 24 utils at $3 (8 utils/$).', 'Buy more tea and less coffee so MU_tea falls and MU_coffee rises until ratios equalize.', 'That the consumer should buy more coffee because coffee costs more.'],
          ['Consumer already paid $60 nonrefundable park admission before heavy rain starts.', 'The $60 ticket is a sunk cost; compare only remaining marginal enjoyment versus discomfort.', 'That staying in the storm recovers the $60 spent earlier.'],
          ['Buying a 4th taco gives MU = 12 utils ($3 price = 4 utils/$), while total utility rises from 50 to 62.', 'Positive diminishing marginal utility still increases total utility even as MU falls.', 'That falling marginal utility means total utility is declining.'],
        ],
        retrieval: [
          'State the marginal optimization rule for choosing the optimal quantity of an activity.',
          'Explain why sunk costs should be ignored in forward-looking microeconomic choices.',
          'Apply MUx / Px = MUy / Py to determine how a consumer should reallocate a $20 budget.',
          'Distinguish diminishing marginal utility from negative marginal utility.',
        ],
        transfer: 'Whenever given MU and prices for two goods, compute MU/P for every unit first, then buy the highest available MU/P item step by step until the budget runs out.',
        check: {
          prompt: 'A shopper currently spends an entire weekly budget on smoothies ($4 each, marginal utility = 20 utils) and bagels ($2 each, marginal utility = 16 utils). How should the shopper adjust purchases to raise total satisfaction?',
          choices: [
            'Buy more smoothies and fewer bagels until raw marginal utilities match',
            'Buy more bagels and fewer smoothies until extra gain per dollar equalizes',
            'Keep the exact current bundle because the entire budget is already spent',
            'Buy fewer units of both items and hold unspent cash permanently',
          ],
          answerIndex: 1,
          rationale: 'Bagels deliver 16 / $2 = 8 utils per dollar versus smoothies at 20 / $4 = 5 utils per dollar; shifting dollars toward bagels lowers bagel MU and raises smoothie MU until MU/P equalizes.',
        },
      },
    ],
  },
  {
    unit: 2,
    summary: 'Competitive demand and supply determine market prices and total welfare surplus, elasticities quantify buyer and seller responsiveness and tax incidence, and price controls, taxes, and tariffs reshape surplus and deadweight loss.',
    objective: 'Compute PED, PES, cross-price, and income elasticities, calculate consumer/producer surplus and deadweight loss, and analyze binding controls, excise taxes, and tariffs.',
    sections: [
      {
        heading: 'Demand, Supply, Market Equilibrium, and Simultaneous Shifts',
        content: 'Market demand horizontally sums individual demand curves, and market supply horizontally sums individual firm marginal-cost supply curves. Where Qd = Qs, equilibrium price clears the market with zero shortage or surplus. Non-price shifters move curves left or right; own-price changes cause movements along curves. When demand and supply shift simultaneously in the same or opposite directions, one equilibrium variable (P or Q) moves unambiguously while the other becomes indeterminate unless exact shift magnitudes are known.',
        keyTerms: ['market equilibrium', 'shortage and surplus', 'ceteris paribus determinants', 'simultaneous curve shifts', 'indeterminate variable'],
        examples: [
          'If input lumber prices fall (S shifts right) while buyer preferences for decks drop (D shifts left), equilibrium price falls unambiguously while quantity is indeterminate.',
          'At a price strictly above equilibrium, Qs > Qd creates a temporary surplus that bids market price downward until Qd = Qs.',
          'An increase in the price of butter shifts demand for substitute margarine rightward, raising margarine equilibrium P and Q.',
        ],
        nonExamples: [
          'A drop in gasoline price caused by refinery expansion shifts quantity demanded along the curve rather than shifting demand right.',
          'A simultaneous rightward shift of both D and S raises Q unambiguously, NOT price.',
          'Inferior goods exhibit leftward demand shifts when consumer income rises, not rightward shifts.',
        ],
        misconception: 'Students often claim that a higher equilibrium price caused by rightward demand will shift supply rightward; higher price increases QUANTITY SUPPLIED along the stationary supply curve.',
        dataRows: [
          ['Demand for headphones shifts right while microchip costs push supply left.', 'Equilibrium price rises definitely; equilibrium quantity is indeterminate.', 'That quantity must expand whenever demand grows.'],
          ['Market price sits at $14 while equilibrium price is $20.', 'Qd exceeds Qs, creating a shortage that bids price upward toward $20.', 'That supply shifts right automatically to erase the gap.'],
          ['Household income jumps 15% and bus-pass demand shifts leftward.', 'Bus passes are an inferior good for this commuter population.', 'That bus passes violate the law of demand.'],
        ],
        retrieval: [
          'Distinguish a shift of supply from a change in quantity supplied.',
          'Solve for P* and Q* given linear demand and supply schedules.',
          'Determine which variable is indeterminate across all four simultaneous double-shift combinations.',
          'Explain how market prices automatically eliminate shortages and surpluses in unregulated markets.',
        ],
        transfer: 'Split every double-shift problem into two arrows for P and two arrows for Q: matching arrows = definite change; opposing arrows = indeterminate.',
        check: {
          prompt: 'In the regional oat-milk market, consumer health trends boost buyer willingness to pay while severe drought simultaneously doubles oat-grain farm costs. What happens to market-clearing price and quantity?',
          choices: [
            'Equilibrium quantity rises definitely while market price stays uncertain',
            'Equilibrium price rises definitely while traded volume becomes indeterminate',
            'Both equilibrium price and traded volume fall across regional grocers',
            'Equilibrium price remains fixed because higher costs cancel stronger demand',
          ],
          answerIndex: 1,
          rationale: 'Stronger tastes shift demand right (P up, Q up) while higher oat-grain costs shift supply left (P up, Q down), so equilibrium price definitely rises while quantity is indeterminate.',
        },
      },
      {
        heading: 'Price Elasticity of Demand, Supply, Income, and Cross-Price Elasticities',
        content: 'Price Elasticity of Demand (PED = |%dQ / %dP|) measures buyer responsiveness: elastic (|PED| > 1, many substitutes, luxury, long horizon), unit elastic (|PED| = 1), or inelastic (|PED| < 1, few substitutes, necessity, small budget share). Along a straight-line downward-sloping demand curve, slope is constant yet elasticity varies—elastic on the upper half, unit elastic at the midpoint (where Total Revenue peaks), and inelastic on the lower half. The Total Revenue Test links price hikes to rising TR when demand is inelastic and falling TR when demand is elastic. Cross-price elasticity is POSITIVE for substitutes and NEGATIVE for complements; Income elasticity is POSITIVE for normal goods and NEGATIVE for inferior goods; Price Elasticity of Supply rises with longer production horizons.',
        keyTerms: ['price elasticity of demand (PED)', 'total revenue test', 'midpoint elasticity formula', 'cross-price elasticity (XED)', 'income elasticity (YED)'],
        examples: [
          'When a 12% price hike cuts quantity demanded by 24%, |PED| = 24/12 = 2.0 (elastic) and Total Revenue falls.',
          'If Cross-Price Elasticity between Good A and Good B is +3.0, they are strong substitutes; if -1.5, they are complements.',
          'If Income Elasticity is -0.5, the product is an inferior good whose sales fall 10% when incomes rise 20%.',
        ],
        nonExamples: [
          'Constant slope along a linear demand curve does NOT mean constant elasticity along the curve.',
          'Raising price does NOT always increase Total Revenue—in the elastic upper region, raising price lowers TR.',
          'Do NOT drop the minus sign on cross-price or income elasticity; the sign identifies substitutes vs. complements and normal vs. inferior goods.',
        ],
        misconception: 'The top Unit 2 mistake is equating linear slope with elasticity or dropping negative signs on cross-price and income elasticities where the sign carries the entire classification.',
        dataRows: [
          ['Transit agency raises bus fares 10% and daily ridership drops only 3%.', '|PED| = 0.3 (inelastic), so Total Revenue increases after the fare hike.', 'That bus demand is elastic because fewer riders boarded.'],
          ['Price of Good A rises 8% and quantity demanded of Good B drops 12%.', 'XED = -12 / 8 = -1.5 (negative), proving Goods A and B are complements.', 'That Goods A and B are substitutes because both involve price changes.'],
          ['Price sits on the upper half of a linear demand curve above the midpoint.', 'Demand is elastic (|PED| > 1), so cutting price raises Total Revenue.', 'That elasticity equals slope everywhere along the straight line.'],
        ],
        retrieval: [
          'Explain why PED falls from infinity to zero moving downward along a straight-line demand curve.',
          'Apply the Total Revenue Test when demand is elastic, unit elastic, or inelastic.',
          'Interpret the signs of Cross-Price Elasticity and Income Elasticity.',
          'Name three determinants of Price Elasticity of Demand and two determinants of Price Elasticity of Supply.',
        ],
        transfer: 'Keep absolute values ONLY for PED and PES; ALWAYS preserve plus/minus signs on Cross-Price (XED) and Income (YED) elasticities.',
        check: {
          prompt: 'A streaming bundle raises its monthly subscription price by 12%, and total paid subscribers fall by 24%. How is demand classified over this interval, and what happens to firm sales receipts?',
          choices: [
            'Demand is inelastic (|PED| = 0.5) and firm sales receipts increase',
            'Demand is elastic (|PED| = 2.0) and firm sales receipts decrease',
            'Demand is unit elastic (|PED| = 1.0) and sales receipts stay flat',
            'Demand is perfectly inelastic (|PED| = 0) and receipts climb 12%',
          ],
          answerIndex: 1,
          rationale: 'Because |PED| = |-24% / +12%| = 2.0 > 1, percentage quantity loss exceeds percentage price gain, making demand elastic and causing Total Revenue (P x Q) to decline.',
        },
      },
      {
        heading: 'Surplus Welfare, Price Controls, Per-Unit Taxes, and Trade Tariffs',
        content: 'Consumer Surplus (CS) is the triangle area below demand and above price; Producer Surplus (PS) is the triangle area above supply and below price. Competitive equilibrium maximizes Total Surplus (CS + PS) with zero Deadweight Loss (DWL). Binding price ceilings (below P*) create shortages and DWL; binding price floors (above P*) create surpluses and DWL. A per-unit excise tax creates a vertical wedge between buyer price (Pb) and seller price (Ps), generating Tax Revenue = Tax x Qt and DWL = 0.5 x Tax x (Q* - Qt). Tax incidence depends strictly on relative elasticities—the MORE INELASTIC side bears the larger share of the tax regardless of who legally remits it. When world price sits below domestic equilibrium, free trade raises total surplus via imports; a per-unit tariff raises domestic price, boosts domestic output, generates Tariff Revenue = Tariff x Imports, and creates two DWL triangles.',
        keyTerms: ['consumer and producer surplus', 'deadweight loss (DWL)', 'tax incidence', 'binding price ceiling/floor', 'import tariff welfare'],
        examples: [
          'With demand intercept $30, supply intercept $2, P* = $10, and Q* = 40: CS = 0.5 x 40 x 20 = $400 and PS = 0.5 x 40 x 8 = $160.',
          'A $6 per-unit tax cutting Q from 40 to 30 generates $6 x 30 = $180 tax revenue and DWL = 0.5 x $6 x 10 = $30.',
          'If a $4 tariff raises price above world price and imports fall to 40 units (Qd 70 - Qs 30), tariff revenue is $4 x 40 = $160.',
        ],
        nonExamples: [
          'Statutory tax remittance (whether buyers or sellers mail the check) does NOT determine economic tax incidence—relative elasticity does.',
          'A price ceiling set ABOVE equilibrium or a price floor set BELOW equilibrium is non-binding and causes zero DWL.',
          'A lump-sum tax (fixed fee independent of output) does NOT shift marginal cost or change short-run output.',
        ],
        misconception: 'Students frequently assume whoever legally pays a tax bears its economic burden; in reality, the more inelastic side (steeper curve) pays the majority of any per-unit excise tax regardless of statutory collection.',
        dataRows: [
          ['$6 per-unit tax raises buyer price from $10 to $14 and lowers seller net price from $10 to $8.', 'Buyers bear $4 (66.7%) and sellers bear $2 (33.3%), proving demand is more inelastic than supply.', 'That buyers pay more solely because retailers collected the tax at checkout.'],
          ['Government sets a legal minimum price of $15 in a market where equilibrium is $20.', 'Because the floor lies below $20, it is non-binding and price stays at $20 with zero DWL.', 'That a $15 price floor creates a large surplus.'],
          ['Small importing country imposes a $4 tariff above world price, reducing imports from 70 to 40 units.', 'Domestic PS rises and government collects $160 revenue, while CS falls by more, creating two DWL triangles.', 'That the tariff increases total domestic surplus (CS + PS + Gov Rev).'],
        ],
        retrieval: [
          'Calculate CS, PS, tax revenue, and DWL triangles from linear demand/supply intercepts.',
          'State the exact elasticity rule governing who bears the larger share of a per-unit excise tax.',
          'Contrast welfare impacts of a binding price ceiling versus a binding price floor.',
          'Identify CS, PS, tariff revenue, and both DWL triangles on an international trade tariff diagram.',
        ],
        transfer: 'On every tax or tariff graph, locate Q_after first: Revenue = Wedge x Q_taxed, and DWL = 0.5 x Wedge x Lost Quantity.',
        check: {
          prompt: 'When lawmakers levy a $6 per-unit excise levy on a market where equilibrium volume drops from 40 units to 30 units, what are the public revenue collected and resulting efficiency loss?',
          choices: [
            'Public revenue is $240 and efficiency loss equals $60',
            'Public revenue is $180 and efficiency loss equals $30',
            'Public revenue is $180 and efficiency loss equals $60',
            'Public revenue is $240 and efficiency loss equals $30',
          ],
          answerIndex: 1,
          rationale: 'Tax revenue equals the $6 tax wedge times the 30 units actually sold ($180), while the deadweight loss triangle equals 0.5 x $6 x (40 - 30) = $30.',
        },
      },
    ],
  },
  {
    unit: 3,
    summary: 'Short-run diminishing marginal returns shape U-shaped MC, AVC, and ATC curves, long-run scale economies govern LRATC, and perfectly competitive price-taking firms optimize at P = MR = MC while free entry drives long-run economic profit to zero.',
    objective: 'Compute TP, MP, TC, TFC, TVC, ATC, AVC, AFC, and MC, apply the MR = MC and P >= AVC shutdown rules, and trace side-by-side perfect competition long-run equilibrium.',
    sections: [
      {
        heading: 'Short-Run Production Function, Diminishing Returns, and Cost Curves',
        content: 'In the short run, at least one input (typically capital/plant size) is fixed while labor varies. The law of diminishing marginal returns states that adding successive variable workers to fixed capital eventually causes Marginal Product (MP = dTP / dL) to decline—causing Marginal Cost (MC = dTC / dQ) to rise in mirror image. Total Cost splits into Total Fixed Cost (TFC, constant regardless of Q) plus Total Variable Cost (TVC): TC = TFC + TVC, and dividing by Q gives ATC = AFC + AVC. Crucially, the MC curve intersects BOTH AVC and ATC at their exact minimum points, while the vertical gap between ATC and AVC equals AFC and shrinks continuously as Q rises.',
        keyTerms: ['diminishing marginal returns', 'marginal product (MP)', 'marginal cost (MC)', 'ATC = AFC + AVC', 'MC intersects ATC/AVC at minimum'],
        examples: [
          'If TFC = $200 and TVC = $600 at Q = 20, then TC = $800, ATC = $40, AVC = $30, and AFC = $10.',
          'When adding the 4th worker lifts Total Product from 50 to 68 units, MP = 18 units.',
          'Whenever MC < ATC, the next unit pulls ATC downward; whenever MC > ATC, the next unit pulls ATC upward—so MC crosses ATC right at minimum ATC.',
        ],
        nonExamples: [
          'Diminishing marginal returns is a SHORT-RUN phenomenon (fixed capital); diseconomies of scale is a LONG-RUN phenomenon (all inputs variable).',
          'AFC never rises—it falls continuously toward zero as TFC spreads over larger Q, causing ATC and AVC to converge.',
          'A lump-sum fixed license fee shifts TFC, TC, and ATC upward, but does NOT shift TVC, AVC, or MC.',
        ],
        misconception: 'Students routinely shift Marginal Cost upward when a lump-sum fixed cost (like property rent or a flat license fee) rises; fixed costs shift ONLY AFC and ATC—never MC or AVC.',
        dataRows: [
          ['City imposes a flat $500/month business license fee independent of output.', 'TFC, TC, AFC, and ATC shift upward; TVC, AVC, and MC remain unchanged.', 'That MC shifts upward and the firm immediately cuts short-run output.'],
          ['MC equals $32 while ATC equals $40 at Q = 25.', 'Because MC < ATC, producing the 26th unit lowers Average Total Cost.', 'That ATC must be rising simply because MC is positive.'],
          ['5th worker adds 12 units (down from 18 for the 4th), lifting Total Product from 68 to 80.', 'Diminishing marginal returns has begun even though Total Product is still increasing.', 'That Total Product falls as soon as diminishing marginal returns begins.'],
        ],
        retrieval: [
          'Explain the exact mathematical reason why MC cuts AVC and ATC at their minimum points.',
          'Compute TFC, TVC, ATC, AVC, AFC, and MC from a total-cost schedule.',
          'Contrast the effect of a lump-sum fixed tax versus a per-unit excise tax on MC, AVC, and ATC.',
          'Distinguish diminishing marginal returns (MP falling while positive) from negative marginal returns (MP < 0).',
        ],
        transfer: 'Check whether a cost change depends on output Q (variable -> shifts MC, AVC, ATC) or stays fixed regardless of Q (fixed -> shifts AFC and ATC only, leaving MC untouched).',
        check: {
          prompt: 'A municipal board imposes a flat $1,200 annual operating permit fee on every local bakery regardless of how many loaves it bakes. Which short-run expense curves shift upward immediately?',
          choices: [
            'Marginal cost and average variable cost climb while fixed cost stays flat',
            'Average fixed cost and average total cost climb while marginal cost stays unchanged',
            'All four curves—MC, AVC, AFC, and ATC—climb by identical amounts',
            'Only marginal cost climbs higher because permits are paid before opening',
          ],
          answerIndex: 1,
          rationale: 'A flat permit fee independent of output is a fixed cost: it raises TFC, AFC, and ATC without changing TVC, AVC, or Marginal Cost (dTC / dQ = 0 for a constant).',
        },
      },
      {
        heading: 'Long-Run Economies of Scale, Economic Profit, and MR = MC Optimization',
        content: 'In the long run, ALL inputs are variable, tracing the Long-Run Average Total Cost (LRATC) envelope: falling LRATC reflects economies of scale (specialization, bulk capital), flat LRATC reflects constant returns to scale, and rising LRATC reflects diseconomies of scale (bureaucratic coordination breakdowns). Economists distinguish Accounting Profit (Total Revenue - Explicit Costs) from Economic Profit (Total Revenue - Explicit Costs - Implicit Opportunity Costs). Zero economic profit is called Normal Profit—meaning the owner earns exactly her next-best alternative return. Every profit-maximizing firm in ANY market structure chooses output where Marginal Revenue equals Marginal Cost (MR = MC) on the rising portion of MC.',
        keyTerms: ['economies of scale', 'diseconomies of scale', 'accounting vs. economic profit', 'normal profit', 'MR = MC profit maximization'],
        examples: [
          'With TR = $300,000, Explicit Costs = $210,000, and Implicit Costs (foregone salary + interest) = $75,000: Accounting Profit = $90,000 and Economic Profit = +$15,000.',
          'Doubling all factory inputs and watching output triple (LRATC falling) demonstrates long-run economies of scale.',
          'If MR = $18 exceeds MC = $14 at Q = 30, producing the 31st unit adds +$4 to profit, so the firm should expand output until MR = MC.',
        ],
        nonExamples: [
          'Zero economic profit (normal profit) does NOT mean the owner earns $0 in cash—it means accounting profit exactly covers implicit opportunity costs.',
          'Do NOT confuse long-run diseconomies of scale (all inputs expanded) with short-run diminishing marginal returns (fixed capital).',
          'Maximizing total revenue (where MR = 0) does NOT maximize profit when MC > 0.',
        ],
        misconception: 'Students frequently think a firm earning zero economic profit is broke and must exit the industry; zero economic profit (normal profit) means the firm covers all explicit AND implicit opportunity costs and stays happily in business.',
        dataRows: [
          ['Owner earns $80,000 accounting profit after leaving an $80,000 corporate job.', 'Economic profit equals $0 (normal profit), giving zero incentive to exit the industry.', 'That the business is losing money and must shut down immediately.'],
          ['Firm doubles plant size, machinery, and staff; output rises only 60% and LRATC climbs.', 'Firm experiences long-run diseconomies of scale from coordination bottlenecks.', 'That the firm suffers short-run diminishing marginal returns with fixed machinery.'],
          ['At Q = 40, MR = $22 and MC = $29 on the rising segment of MC.', 'The 40th unit subtracted $7 from profit; cutting output toward MR = MC raises profit.', 'That positive MR means the firm should keep expanding output past 40.'],
        ],
        retrieval: [
          'Compute Accounting Profit and Economic Profit given revenue, explicit outlays, and foregone salary/interest.',
          'Explain why zero economic profit is equilibrium normal profit rather than financial failure.',
          'Distinguish economies of scale, constant returns to scale, and diseconomies of scale along LRATC.',
          'Explain why MR = MC maximizes profit for every market structure.',
        ],
        transfer: 'Verify the time horizon first: fixed capital present -> diminishing returns; ALL inputs changing -> returns/economies of scale.',
        check: {
          prompt: 'A software consultant leaves a $75,000 salaried position to open a solo practice collecting $300,000 in client receipts and paying $210,000 in explicit office and contractor bills. What are the practice accounting earnings and economic surplus?',
          choices: [
            'Accounting earnings are $15,000 and economic surplus is $90,000',
            'Accounting earnings are $90,000 and economic surplus is $15,000',
            'Accounting earnings are $90,000 and economic surplus is $90,000',
            'Accounting earnings are $225,000 and economic surplus is $15,000',
          ],
          answerIndex: 1,
          rationale: 'Accounting profit equals TR - Explicit Costs ($300,000 - $210,000 = $90,000); subtracting the $75,000 implicit foregone salary yields an economic profit of +$15,000.',
        },
      },
      {
        heading: 'Shutdown Rule, Long-Run Entry/Exit, and Perfect Competition Efficiency',
        content: 'A perfectly competitive industry has many small firms, identical products, price-taking behavior (firm demand is horizontal: P = MR = D = AR), and free long-run entry and exit. In the short run, a loss-making firm STILL PRODUCES if Price >= minimum AVC (covering all variable costs plus part of sunk fixed costs), and SHUTS DOWN (Q = 0, loss = -TFC) if Price < minimum AVC—making the firm short-run supply curve the segment of MC above minimum AVC. In the long run, positive economic profit attracts entry (market supply shifts right -> P falls to min ATC), while economic losses trigger exit (market supply shifts left -> P rises to min ATC). Long-run perfect competition achieves BOTH productive efficiency (P = min ATC) and allocative efficiency (P = MC) with zero economic profit.',
        keyTerms: ['price taker (Mr. DARP)', 'short-run shutdown rule (P < AVC)', 'short-run supply curve (MC above AVC)', 'long-run zero economic profit', 'productive and allocative efficiency'],
        examples: [
          'If P = $28, AVC = $30, ATC = $40, and TFC = $200 at Q = 20: producing loses -$240 whereas shutting down loses only -$200 (TFC), so the firm shuts down immediately.',
          'If P = $34 sits between AVC = $30 and ATC = $40 at Q = 20: producing loses -$120, beating the -$200 shutdown loss, so the firm operates in the short run and exits in the long run if losses persist.',
          'Starting in long-run equilibrium, higher market demand lifts price and creates short-run profit; in the long run, new firms enter, shifting market supply right until price returns to minimum ATC (in a constant-cost industry).',
        ],
        nonExamples: [
          'A perfectly competitive firm earning a short-run loss does NOT automatically shut down—it shuts down ONLY when P < AVC.',
          'In long-run equilibrium, perfectly competitive firms do NOT earn positive economic profit; free entry drives P = min ATC.',
          'Individual competitive firms do NOT have downward-sloping demand curves; only the market demand curve slopes downward.',
        ],
        misconception: 'Students constantly confuse the short-run shutdown point (P < AVC) with the long-run break-even/exit point (P < ATC): between AVC and ATC, a firm stays open in the short run to minimize losses.',
        dataRows: [
          ['At MR = MC (Q = 20), P = $34, AVC = $30, and ATC = $40.', 'Firm loses $6/unit (-$120 total), which is smaller than its -$200 TFC, so it produces in the short run.', 'That the firm should shut down immediately whenever P < ATC.'],
          ['At MR = MC (Q = 20), P = $28, AVC = $30, and ATC = $40.', 'Because P < AVC, every unit loses $2 on variable costs alone; shutting down minimizes loss at -$200 TFC.', 'That the firm should keep producing to earn $560 in revenue.'],
          ['Constant-cost competitive industry begins in long-run equilibrium and market demand surges.', 'Short-run P and profits jump; long-run entry shifts S right until P returns to min ATC at higher market Q.', 'That existing firms keep earning positive economic profits permanently.'],
        ],
        retrieval: [
          'State and prove the short-run shutdown condition (P < AVC) versus short-run loss-minimizing production (AVC <= P < ATC).',
          'Identify which exact segment of a competitive firm cost curves forms its short-run supply curve.',
          'Trace side-by-side market and firm graphs from a demand drop back to long-run zero-profit equilibrium.',
          'Explain why long-run perfect competition achieves both productive (P = min ATC) and allocative (P = MC) efficiency.',
        ],
        transfer: 'Compare Price against TWO benchmarks every time: P vs. AVC decides short-run stay-open vs. shutdown; P vs. ATC decides positive profit vs. loss (and long-run entry vs. exit).',
        check: {
          prompt: 'At the output where marginal revenue matches marginal cost (Q = 20), a price-taking farm faces a market price of $34, average variable cost of $30, and average total cost of $40. What immediate decision limits losses?',
          choices: [
            'Shut down immediately so total losses remain strictly equal to zero',
            'Keep operating at 20 units because $34 clears direct outlays plus $4 toward rent',
            'Raise the selling price unilaterally to $42 to earn positive economic profit',
            'Double farm production to 40 units until marginal cost drops below $30',
          ],
          answerIndex: 1,
          rationale: 'Because P ($34) exceeds AVC ($30), producing yields a -$120 loss ($6 x 20), whereas shutting down loses the entire -$200 fixed cost ($10 AFC x 20); staying open saves $80 in the short run.',
        },
      },
    ],
  },
  {
    unit: 4,
    summary: 'Imperfectly competitive firms face downward-sloping demand curves with MR < P: monopolies restrict output and create deadweight loss, price discrimination transfers surplus, monopolistic competition exhibits long-run excess capacity, and oligopolies interact strategically via game theory.',
    objective: 'Determine monopoly MR = MC price/profit/DWL and regulatory pricing, contrast price discrimination and monopolistic competition, and solve 2x2 payoff matrices for dominant strategies and Nash equilibrium.',
    sections: [
      {
        heading: 'Market Power, Monopoly Profit Maximization, DWL, and Regulation',
        content: 'Imperfectly competitive firms possess market power—created by barriers to entry such as patents, exclusive resources, licenses, or natural-monopoly economies of scale—so they face downward-sloping demand where MR lies strictly BELOW Demand (because cutting price to sell another unit lowers revenue on all prior units). A single-price profit-maximizing monopoly produces where MR = MC, reads price UP to the Demand curve (P > MC), restricts output below the competitive level, always operates on the ELASTIC portion of demand (where MR > 0), earns persistent long-run economic profit, and generates Deadweight Loss (neither productively nor allocatively efficient). Regulators apply socially optimal pricing (P = MC, often needing a lump-sum subsidy for a natural monopoly where MC < ATC) or fair-return pricing (P = ATC, zero economic profit).',
        keyTerms: ['barriers to entry', 'MR below Demand (MR < P)', 'monopoly deadweight loss', 'natural monopoly', 'socially optimal vs. fair-return regulation'],
        examples: [
          'If a monopoly sells 4 units at $16 (TR = $64) and 5 units at $14 (TR = $70), MR of the 5th unit is $6—strictly below its $14 price.',
          'With Qm = 50, Pm = $18, MC = $8, ATC = $11, and competitive Qpc = 80: monopoly profit = ($18 - $11) x 50 = $350 and DWL = 0.5 x ($18 - $8) x (80 - 50) = $150.',
          'A natural monopoly has continuously falling ATC over market demand (MC < ATC), so enforcing P = MC forces a loss requiring a government lump-sum subsidy.',
        ],
        nonExamples: [
          'A single-price monopoly NEVER charges the price at the MR = MC intersection—it reads UP to the Demand curve at Qm.',
          'A profit-maximizing monopoly NEVER produces in the inelastic lower portion of demand (where MR < 0 and MC > 0 cannot intersect).',
          'Monopolies do NOT have a supply curve because they set both quantity and price jointly from demand and MC.',
        ],
        misconception: 'Two frequent AP monopoly traps: (1) reading monopoly price at the MR = MC intersection instead of going straight UP to Demand, and (2) forgetting that a natural monopoly regulated at socially optimal P = MC suffers a loss because MC < ATC.',
        dataRows: [
          ['Single-price monopoly finds MR = MC at Q = 50 where MR = MC = $8, ATC = $11, and Demand P = $18.', 'Firm charges $18 (NOT $8), earns ($18 - $11) x 50 = $350 profit, and creates DWL because P > MC.', 'That the monopolist charges $8 and earns zero economic profit.'],
          ['Natural monopoly water utility has declining ATC everywhere over market demand (MC < ATC).', 'Socially optimal regulation (P = MC) eliminates DWL but requires a lump-sum subsidy to cover losses.', 'That fair-return pricing (P = ATC) achieves zero DWL.'],
          ['Monopolist raises output to the unit-elastic midpoint where MR = 0.', 'Total Revenue peaks at MR = 0, NOT profit (which peaked earlier at MR = MC > 0).', 'That maximizing revenue automatically maximizes monopoly profit.'],
        ],
        retrieval: [
          'Explain mathematically why MR lies strictly below Demand for any single-price monopolist.',
          'Locate profit-maximizing Qm, Pm, Total Revenue, Profit rectangle, CS, and DWL triangle on a monopoly graph.',
          'Explain why a monopoly never operates in the inelastic range of its demand curve.',
          'Compare unregulated, fair-return (P = ATC), and socially optimal (P = MC) outcomes for a natural monopoly.',
        ],
        transfer: 'Follow the exact 3-step monopoly rule: (1) Find MR = MC for Qm; (2) Go straight UP to Demand for Pm; (3) Drop to ATC at Qm for the profit box.',
        check: {
          prompt: 'Why does an unregulated single-price monopolist always pick a production volume located strictly inside the elastic upper zone of its linear demand curve?',
          choices: [
            'Average total cost falls to exactly zero across the elastic upper zone',
            'Marginal revenue stays positive solely on that upper segment to match positive MC',
            'Antitrust agencies prohibit sole sellers from operating in the inelastic range',
            'Consumer willingness to pay becomes completely infinite in the inelastic zone',
          ],
          answerIndex: 1,
          rationale: 'Because positive Marginal Cost can only equal positive Marginal Revenue (MR = MC > 0), and MR > 0 exists exclusively where demand is elastic, a profit-maximizing monopoly never operates in the inelastic region.',
        },
      },
      {
        heading: 'Price Discrimination and Monopolistic Competition Long-Run Excess Capacity',
        content: 'Price discrimination—charging different buyers different prices for identical cost units—requires market power, ability to separate buyer elasticities, and prevention of resale (arbitrage). Under PERFECT (first-degree) price discrimination, each buyer pays her exact maximum willingness to pay so MR = Demand: output expands to the competitive P = MC level, Deadweight Loss drops to ZERO, monopoly profit expands sharply, and Consumer Surplus drops to ZERO. By contrast, Monopolistic Competition combines many firms, differentiated products, and low entry barriers: firms earn short-run profits or losses, yet free long-run entry/exit shifts each firm demand curve until it is tangent to ATC (zero economic profit, P = ATC > min ATC), leaving persistent EXCESS CAPACITY and allocative inefficiency (P > MC).',
        keyTerms: ['perfect price discrimination', 'arbitrage prevention', 'monopolistic competition', 'excess capacity', 'long-run tangency (P = ATC)'],
        examples: [
          'Airlines charge business flyers (inelastic) higher fares and leisure travelers (elastic) discounted advance fares while blocking ticket resale via ID checks.',
          'Under perfect price discrimination, output expands from Qm to Qpc, eliminating DWL completely while converting 100% of Consumer Surplus into firm profit.',
          'Neighborhood cafes in long-run monopolistic competition earn zero economic profit where downward-sloping demand touches the falling left side of ATC—producing below minimum-ATC scale (excess capacity).',
        ],
        nonExamples: [
          'Charging higher prices for overnight express shipping than ground shipping reflects cost differences, NOT pure price discrimination.',
          'Perfect price discrimination does NOT increase Consumer Surplus—it transfers ALL Consumer Surplus to the firm.',
          'Long-run zero economic profit in monopolistic competition does NOT occur at minimum ATC—it occurs to the left of min ATC, creating excess capacity.',
        ],
        misconception: 'Students often assume perfect price discrimination creates MORE deadweight loss than single-price monopoly; in fact, perfect price discrimination expands output to P = MC and ELIMINATES deadweight loss (while reducing CS to zero).',
        dataRows: [
          ['Monopolist switches from single pricing to perfect first-degree price discrimination.', 'Output rises to P = MC, DWL drops to $0, profit jumps, and Consumer Surplus drops to $0.', 'That perfect price discrimination increases deadweight loss and raises Consumer Surplus.'],
          ['Monopolistically competitive restaurants earn positive economic profits in the short run.', 'New restaurants enter, shifting each incumbent demand curve leftward and more elastic until P = ATC (zero profit).', 'That incumbents keep positive economic profits forever like a pure monopoly.'],
          ['Monopolistically competitive firm sits in long-run equilibrium at P = ATC.', 'Firm produces strictly left of minimum ATC (excess capacity) with P > MC (allocative inefficiency).', 'That zero economic profit guarantees productive efficiency at minimum ATC.'],
        ],
        retrieval: [
          'List the three conditions required for a firm to price discriminate successfully.',
          'Compare Q, CS, Profit, and DWL between single-price monopoly and perfect price discrimination.',
          'Trace how short-run profits or losses adjust to long-run equilibrium in monopolistic competition.',
          'Define excess capacity and explain why monopolistic competition is neither productively nor allocatively efficient.',
        ],
        transfer: 'Remember the golden paradox of perfect price discrimination: Efficiency UP (DWL = 0), Consumer Surplus DOWN (CS = 0), Firm Profit UP.',
        check: {
          prompt: 'When a sole seller shifts from uniform pricing to charging every individual customer their exact maximum willingness to pay, how do total volume, buyer surplus, and efficiency loss change?',
          choices: [
            'Total volume decreases, buyer surplus rises, and efficiency loss doubles',
            'Total volume expands to P = MC, buyer surplus hits zero, and efficiency loss vanishes',
            'Total volume stays unchanged, buyer surplus stays positive, and efficiency loss climbs',
            'Total volume drops to zero because shoppers refuse personalized price quotes',
          ],
          answerIndex: 1,
          rationale: 'Under perfect price discrimination, MR equals the Demand curve so the firm produces every unit where P >= MC, eliminating DWL while capturing 100% of Consumer Surplus as profit.',
        },
      },
      {
        heading: 'Oligopoly, Strategic Interdependence, Payoff Matrices, and Nash Equilibrium',
        content: 'An oligopoly consists of a few large interdependent firms protected by high barriers to entry (measured by high concentration ratios or HHI). Because one rival pricing or advertising move directly alters competitor profits, economists analyze oligopoly using Game Theory 2x2 payoff matrices. A Dominant Strategy is an action that yields a strictly higher payoff for a player REGARDLESS of which strategy the rival picks. A Nash Equilibrium is a cell from which NEITHER player can profitably deviate unilaterally given the rival choice. In a Prisoner Dilemma, each firm dominant strategy to cheat/cut price leads to a mutually inferior Nash Equilibrium compared with cooperative collusion—explaining why cartels are inherently unstable without enforceable penalties.',
        keyTerms: ['strategic interdependence', 'dominant strategy', 'Nash equilibrium', 'prisoner dilemma', 'cartel instability'],
        examples: [
          'In a symmetric pricing matrix where High/High gives ($50, $50), Low/High gives ($70, $20), High/Low gives ($20, $70), and Low/Low gives ($30, $30): Low Price is a dominant strategy for both, making (Low, Low) the unique Nash Equilibrium.',
          'Even if Firm A has NO dominant strategy, checking best responses cell by cell can still locate a clean Nash Equilibrium.',
          'A government fine of $25 specifically on charging Low Price can shift the payoff matrix so (High, High) becomes the new Nash Equilibrium.',
        ],
        nonExamples: [
          'A game does NOT require both players to have dominant strategies in order to possess a Nash Equilibrium.',
          'The highest joint-profit cell (cooperative collusion) is usually NOT a Nash Equilibrium when each rival gains by cheating unilaterally.',
          'Do NOT compare row-player payoffs horizontally across columns—always compare row-player payoffs VERTICALLY within each column.',
        ],
        misconception: 'The single biggest game-theory error is comparing payoffs in the wrong direction on a 2x2 matrix: the ROW player chooses Up vs. Down (compare vertically inside each column), while the COLUMN player chooses Left vs. Right (compare horizontally inside each row).',
        dataRows: [
          ['Row Firm payoffs: if Col=High, Row gets 50(High) vs 70(Low); if Col=Low, Row gets 20(High) vs 30(Low).', 'Low beats High in BOTH columns (70>50 and 30>20), so Low is Row dominant strategy.', 'That High is dominant because (50, 50) beats (30, 30) jointly.'],
          ['Both firms agree to collude at High/High ($50, $50), yet cheating to Low yields $70 unilaterally.', 'Each firm has a strong unilateral incentive to cheat, making the cartel unstable.', 'That (High, High) is a stable Nash Equilibrium.'],
          ['Cell (X, Y) has best-response underlines for BOTH Row and Column players.', 'Neither firm gains by switching alone, confirming (X, Y) is a Nash Equilibrium.', 'That a cell must maximize total combined industry profits to be a Nash Equilibrium.'],
        ],
        retrieval: [
          'Explain the vertical-vs-horizontal check for finding dominant strategies on a 2x2 payoff matrix.',
          'Distinguish a Dominant Strategy Equilibrium from a general Nash Equilibrium.',
          'Explain why a Prisoner Dilemma payoff structure undermines cartel stability.',
          'Show how an advertising subsidy or antitrust fine changes payoffs and shifts Nash Equilibrium.',
        ],
        transfer: 'Use the underline method on every 2x2 matrix: fix Column Left -> underline Row best vertical number; fix Column Right -> underline Row best vertical number; repeat horizontally for Column. Any cell with TWO underlines is a Nash Equilibrium!',
        check: {
          prompt: 'Two rival airlines face a 2x2 fare matrix: both High yields ($50M, $50M); Low vs. High yields ($70M, $20M); High vs. Low yields ($20M, $70M); both Low yields ($30M, $30M). What non-cooperative equilibrium emerges?',
          choices: [
            'Both carriers pick High fares and earn $50M each permanently',
            'One carrier picks Low while the other keeps High stably',
            'Both carriers pick Low fares and earn $30M each',
            'No stable outcome exists because joint earnings peak at High',
          ],
          answerIndex: 2,
          rationale: 'Because Low beats High regardless of the rival choice ($70M > $50M and $30M > $20M), Low is a dominant strategy for both airlines, locking in (Low, Low) at ($30M, $30M) as the unique Nash Equilibrium.',
        },
      },
    ],
  },
  {
    unit: 5,
    summary: 'Factor markets determine wages, rents, and input hiring through derived Marginal Revenue Product (MRP) demand, competitive hiring (MRP = MRC), the least-cost input ratio (MP/P), and monopsony labor market power where MFC lies above labor supply.',
    objective: 'Calculate MRP, MRC/MFC, and least-cost input combinations, graph competitive labor market shifts, and contrast monopsony wage and employment outcomes against competitive markets.',
    sections: [
      {
        heading: 'Derived Factor Demand, Marginal Revenue Product, and Factor Shifters',
        content: 'Factor demand is DERIVED demand—firms demand workers, machines, and land only because consumers demand the final products those inputs create. For a firm selling in a competitive output market, Marginal Revenue Product of Labor equals Marginal Product times Product Price (MRP = MP x P = dTR / dL). Because of diminishing marginal returns in the short run, MRP slopes downward and forms the firm factor demand curve. Three main forces shift factor demand (MRP): changes in final product demand/price, changes in worker productivity (technology, training, complementary capital), and changes in the prices of substitute or complementary inputs.',
        keyTerms: ['derived demand', 'marginal revenue product (MRP)', 'diminishing marginal returns in labor', 'factor demand shifters', 'labor supply shifters'],
        examples: [
          'If the 5th technician adds MP = 12 repaired units sold at P = $5 each, MRP = 12 x $5 = $60.',
          'A surge in consumer demand for electric bicycles lifts bicycle price from $800 to $1,000, shifting bicycle-mechanic MRP demand rightward.',
          'Installing faster diagnostic software raises technician MP, shifting labor demand rightward and pushing equilibrium wages upward.',
        ],
        nonExamples: [
          'A higher market wage rate reduces QUANTITY of labor demanded along the existing MRP curve—it does NOT shift labor demand leftward.',
          'For an imperfectly competitive product seller, MRP equals MP x MR (NOT MP x P) because price falls as output expands.',
          'Higher immigration or more graduates entering a field shifts labor SUPPLY rightward, NOT labor demand.',
        ],
        misconception: 'Students frequently shift labor demand leftward when the wage rate rises; remember that wage is the vertical-axis price of labor, so wage changes move along existing labor demand and supply curves.',
        dataRows: [
          ['Consumer demand for cloud servers booms, raising server prices 25%.', 'Higher output price boosts MRP = MP x P, shifting server-engineer demand rightward.', 'That server-engineer labor supply shifts rightward automatically.'],
          ['5th worker adds 12 units of output sold competitively at $5 per unit.', 'MRP of the 5th worker equals 12 x $5 = $60.', 'That MRP equals only $5 regardless of marginal productivity.'],
          ['Thousands of new nursing graduates earn licenses across a metro area.', 'Labor supply shifts rightward, lowering equilibrium wages and expanding hospital employment.', 'That hospital demand for nurses shifted leftward.'],
        ],
        retrieval: [
          'Define derived demand and write the exact formula for MRP under competitive versus monopolistic product markets.',
          'Explain why a firm MRP curve slopes downward in the short run.',
          'List three shifters of labor demand and three shifters of labor supply.',
          'Distinguish a wage-driven movement along labor demand from a productivity-driven shift of labor demand.',
        ],
        transfer: 'In every factor-market shift, check whether the shock changes the value of what workers produce (shifts Labor Demand/MRP) or changes who is willing to work (shifts Labor Supply).',
        check: {
          prompt: 'A competitive bakery sells sourdough loaves for $5 each. Hiring a fifth baker increases daily output from 56 loaves to 68 loaves. What is the Marginal Revenue Product (MRP) of that extra worker?',
          choices: [
            '$340 based on total daily shop sales',
            '$60 from twelve added units times $5',
            '$12 equal strictly to physical gain',
            '$5 equal strictly to retail unit price',
          ],
          answerIndex: 1,
          rationale: 'Marginal Product of the fifth baker is 68 - 56 = 12 loaves; multiplying MP (12) by the competitive loaf price ($5) yields MRP = $60.',
        },
      },
      {
        heading: 'Competitive Labor Hiring (MRP = MRC) and Least-Cost Input Combination',
        content: 'In a perfectly competitive labor market, an individual firm is a WAGE TAKER facing a horizontal labor supply curve where Marginal Resource Cost equals the market wage (MRC = W). To maximize profit, the firm hires workers up to the last unit where MRP >= MRC (stopping at MRP = MRC). When choosing between TWO variable inputs—such as Labor (L) and Capital (K)—a firm achieves the LEAST-COST input combination by equalizing marginal product per dollar across both inputs: MPL / PL = MPK / PK. If MPL / PL exceeds MPK / PK, the firm produces the same output more cheaply by hiring MORE labor and LESS capital until the ratios equalize.',
        keyTerms: ['wage taker (MRC = W)', 'MRP = MRC hiring rule', 'least-cost input rule (MPL/PL = MPK/PK)', 'profit-maximizing multi-input rule', 'side-by-side labor market'],
        examples: [
          'With competitive wage W = $60, a firm hires workers whose MRPs are $95, $80, $65, and $60 (4 workers), stopping before a 5th worker with MRP = $45 < $60.',
          'If MPL = 30 at wage PL = $15 (2 units/$) and MPK = 60 at rental rate PK = $30 (2 units/$), the firm is operating at its exact least-cost input mix.',
          'If MPL / PL = 4 units/$ exceeds MPK / PK = 2 units/$, substituting more labor for less capital lowers total production cost.',
        ],
        nonExamples: [
          'A competitive firm does NOT hire workers up to where Total Product peaks—it stops where MRP = W.',
          'Equalizing raw MPL = MPK when labor and capital have different prices does NOT minimize cost—divide each MP by its input price.',
          'For profit maximization across two inputs (not just cost minimization for fixed output), MPL / PL = MPK / PK must specifically equal 1 / P (so MRPL = PL and MRPK = PK).',
        ],
        misconception: 'Students often compare raw MPL versus MPK without dividing by PL and PK, or mistakenly advise hiring MORE of the input with the LOWER MP/P ratio instead of the HIGHER MP/P ratio.',
        dataRows: [
          ['MPL = 30 units (PL = $15) and MPK = 60 units (PK = $30).', 'MPL/PL = 2 and MPK/PK = 2; input ratios match, confirming the least-cost mix.', 'That the firm should hire more capital because MPK (60) exceeds MPL (30).'],
          ['MPL = 40 units (PL = $10 -> 4/$) and MPK = 50 units (PK = $25 -> 2/$).', 'Labor delivers twice as much output per dollar; hire MORE labor and LESS capital.', 'That capital is more cost-effective because 50 > 40.'],
          ['Competitive market wage drops from $22 to $18 due to higher labor supply.', 'Firm horizontal MRC = W shifts down to $18, prompting the firm to hire more workers along MRP.', 'That the firm MRP curve shifts rightward because wages fell.'],
        ],
        retrieval: [
          'Apply MRP = MRC to determine profit-maximizing employment from a production table.',
          'State and apply the least-cost rule MPL / PL = MPK / PK when one ratio exceeds the other.',
          'Draw the side-by-side competitive labor market and wage-taking firm graphs.',
          'Explain the distinction between least-cost production and profit-maximizing multi-input hiring.',
        ],
        transfer: 'Compute MP / Price for EVERY input first: higher MP/P = hire MORE of that input, lower MP/P = hire LESS until both ratios equalize.',
        check: {
          prompt: 'A manufacturer employs assembly workers (MPL = 40 units, wage = $10) alongside automated presses (MPK = 50 units, rental rate = $25). How should management revise this input mix to cut expenses at constant output?',
          choices: [
            'Rent more presses and hire fewer workers because 50 exceeds 40',
            'Hire more staff and rent fewer machines until added volume per dollar matches',
            'Keep the exact current blend because both marginal products stay positive',
            'Cut both staffing and presses in half to reduce total hourly outlays',
          ],
          answerIndex: 1,
          rationale: 'Labor produces 40 / $10 = 4 units per dollar whereas presses produce 50 / $25 = 2 units per dollar; expanding labor and reducing presses lowers total cost until MPL/PL = MPK/PK.',
        },
      },
      {
        heading: 'Monopsony Labor Markets, Marginal Factor Cost, and Minimum Wages',
        content: 'A monopsony is a single dominant buyer of labor (such as an isolated mining town employer or regional hospital system) facing the ENTIRE upward-sloping market labor supply curve. Because hiring an additional worker requires offering a higher wage not only to the new hire but also to ALL previously hired workers, Marginal Factor Cost (MFC = dTLC / dL) lies strictly ABOVE the labor supply curve (MFC > W). A profit-maximizing monopsonist hires where MRP = MFC, then reads DOWN to the labor supply curve to set the wage—resulting in LOWER employment and a LOWER wage than a competitive labor market, creating deadweight loss. Remarkably, a carefully chosen binding minimum wage placed between the monopsony wage and the competitive equilibrium wage can raise BOTH the wage AND employment in a monopsony!',
        keyTerms: ['monopsony', 'marginal factor cost (MFC > W)', 'upward-sloping labor supply', 'monopsony wage markdown', 'minimum wage in monopsony'],
        examples: [
          'If 4 workers accept $12/hr (TLC = $48) and hiring a 5th requires paying all 5 workers $14/hr (TLC = $70), MFC of the 5th worker is $70 - $48 = $22—strictly above the $14 wage.',
          'A monopsony sets L where MRP = MFC, then drops DOWN to the Supply curve for Wm—mirroring how a monopoly sets MR = MC then rises UP to Demand.',
          'In a monopsony paying $14 when competitive equilibrium is $18, setting a $17 minimum wage flattens MFC to $17 up to the supply curve, expanding BOTH wages and employment.',
        ],
        nonExamples: [
          'A monopsony does NOT pay the wage located at the MRP = MFC intersection—it drops straight DOWN to the labor supply curve.',
          'A binding minimum wage does NOT always reduce employment in a monopsony; when set between Wm and the competitive wage, it raises employment.',
          'Do NOT confuse monopoly (single SELLER in product markets, MR < P) with monopsony (single BUYER in factor markets, MFC > W).',
        ],
        misconception: 'Students constantly read the monopsony wage off the MRP = MFC intersection instead of dropping DOWN to the labor supply curve, or assume minimum wages cut jobs in monopsony just as they do in competitive labor markets.',
        dataRows: [
          ['Hiring 4 nurses costs $12/hr each ($48); hiring 5 nurses raises pay for all 5 to $14/hr ($70).', 'MFC of the 5th nurse is $22, which exceeds the $14 wage because prior nurses also get a $2 raise.', 'That the marginal factor cost of the 5th nurse equals $14.'],
          ['Monopsony finds MRP = MFC at L = 30 (where MFC = $26) and Supply curve at L = 30 shows W = $16.', 'Monopsony hires 30 workers and pays $16/hr—below competitive employment and competitive wages.', 'That the monopsony must pay $26/hr to its 30 workers.'],
          ['Regulators impose a $19 minimum wage on a monopsony (where Wm = $16 and competitive W* = $20).', 'The minimum wage flattens MFC at $19 over that range, raising BOTH wages and total hiring.', 'That any minimum wage above $16 automatically creates massive monopsony layoffs.'],
        ],
        retrieval: [
          'Explain mathematically why MFC lies strictly above the upward-sloping labor supply curve in a monopsony.',
          'Locate profit-maximizing Lm, Wm, and DWL on a monopsony graph and contrast them with competitive L* and W*.',
          'Explain why a moderate binding minimum wage can increase BOTH wages and employment in a monopsony.',
          'Compare the mirror symmetry between monopoly (MR < D, read UP) and monopsony (MFC > S, read DOWN).',
        ],
        transfer: 'Pair the two market-power mirrors forever: Monopoly = MR below D -> find MR = MC -> read UP to D; Monopsony = MFC above S -> find MRP = MFC -> read DOWN to S.',
        check: {
          prompt: 'An isolated employer can hire 4 technicians at $12 per hour each, yet must lift pay to $14 per hour for every staffer to attract a 5th hire. What is the Marginal Factor Cost (MFC) of adding the fifth employee?',
          choices: [
            '$14 per hour matching the hourly pay rate of the new hire',
            '$22 per hour combining $14 plus $8 in raises to prior staff',
            '$70 per hour equal to the firm entire hourly payroll outlay',
            '$2 per hour equal to the incremental raise per technician',
          ],
          answerIndex: 1,
          rationale: 'Total labor cost rises from 4 x $12 = $48 to 5 x $14 = $70, giving MFC = $70 - $48 = $22 per hour—strictly above the $14 wage because all four earlier workers also receive a $2 raise.',
        },
      },
    ],
  },
  {
    unit: 6,
    summary: 'Market failures occur when unregulated markets fail to equate Marginal Social Benefit with Marginal Social Cost: externalities require Pigouvian taxes or subsidies, non-excludable public goods suffer free riding, market power invites antitrust remedies, and Lorenz/Gini tools measure income inequality.',
    objective: 'Identify and correct negative and positive externalities (MSB = MSC), classify private/public/common/club goods, evaluate regulatory interventions, and interpret Lorenz curves, Gini indices, and tax structures.',
    sections: [
      {
        heading: 'Allocative Efficiency, Externalities (MSB vs. MSC), and Pigouvian Remedies',
        content: 'Social allocative efficiency occurs at the quantity where Marginal Social Benefit equals Marginal Social Cost (MSB = MSC). Externalities exist when production or consumption imposes uncompensated third-party costs or benefits. A NEGATIVE production externality (e.g., factory sulfur pollution) puts MSC strictly above MPC: the unregulated market OVERPRODUCES (Qmkt > Qopt), creating a DWL triangle pointing toward Qopt; the optimal remedy is a per-unit Pigouvian tax equal to the marginal external cost (MEC = MSC - MPC) at Qopt. A POSITIVE consumption externality (e.g., vaccinations or education) puts MSB strictly above MPB: the unregulated market UNDERCONSUMES (Qmkt < Qopt); the optimal remedy is a per-unit Pigouvian subsidy equal to the marginal external benefit (MEB = MSB - MPB) at Qopt. When property rights are well defined and transaction costs are low, the Coase Theorem shows private bargaining can internalize externalities without government intervention.',
        keyTerms: ['marginal social cost (MSC)', 'marginal social benefit (MSB)', 'Pigouvian tax and subsidy', 'externality deadweight loss', 'Coase theorem'],
        examples: [
          'If a chemical plant has MPC = $18 and MSC = $26 at Qopt = 75 (while Qmkt = 100), the optimal Pigouvian tax is $8/unit and unregulated DWL = 0.5 x $8 x 25 = $100.',
          'Subsidizing childhood vaccines shifts MPB upward toward MSB, expanding vaccinations from Qmkt up to Qopt and eliminating underconsumption DWL.',
          'A beekeeper and neighboring orchard owner with low negotiation costs can strike a private pollination contract under the Coase Theorem.',
        ],
        nonExamples: [
          'The socially optimal level of pollution is almost NEVER zero—optimal output sits where MSB = MSC, balancing abatement costs against damages.',
          'A lump-sum tax does NOT internalize a negative production externality because it fails to shift MPC upward toward MSC.',
          'Positive externalities cause UNDERPRODUCTION/UNDERCONSUMPTION (Qmkt < Qopt), never overproduction.',
        ],
        misconception: 'Students frequently point the externality DWL triangle the wrong direction or prescribe a lump-sum tax for pollution; remember the arrow rule—the DWL triangle ALWAYS points toward Qopt, and internalizing an externality requires a PER-UNIT tax or subsidy.',
        dataRows: [
          ['Smelting plant emits unpriced smoke: MSC = $26, MPC = $18 at Qopt = 75, while Qmkt = 100.', 'Market overproduces by 25 units (DWL = $100); an $8/unit Pigouvian tax internalizes the cost.', 'That shutting down the plant completely (Q = 0) maximizes social surplus.'],
          ['Flu vaccinations protect unvaccinated neighbors: MSB lies $15 above MPB at Qopt.', 'Unregulated market underconsumes vaccines; a $15/unit per-unit subsidy restores Qopt.', 'That taxing vaccines will move quantity closer to MSB = MSC.'],
          ['Two neighboring landowners negotiate runoff drainage cleanly with zero legal friction.', 'Well-defined property rights and low transaction costs achieve efficiency via the Coase Theorem.', 'That Coase bargaining works smoothly when 5 million anonymous commuters pollute city air.'],
        ],
        retrieval: [
          'Contrast negative externalities (overproduction, MSC > MPC, per-unit tax) with positive externalities (underconsumption, MSB > MPB, per-unit subsidy).',
          'Calculate the exact Pigouvian tax and DWL triangle given MSC, MPC, Qmkt, and Qopt.',
          'State the two conditions required for the Coase Theorem to resolve externalities privately.',
          'Explain why the optimal Pigouvian remedy must be a per-unit tax/subsidy rather than a lump-sum fee.',
        ],
        transfer: 'Check two signs on every externality graph: Negative -> Overproduces -> MSC > MPC -> Per-Unit Tax; Positive -> Underconsumes -> MSB > MPB -> Per-Unit Subsidy; DWL arrow ALWAYS points to Qopt.',
        check: {
          prompt: 'A steel mill emits air pollution such that Marginal Social Cost exceeds Marginal Private Cost by $8 per ton at every output level, causing unregulated volume (100 tons) to exceed socially efficient output (75 tons). What are the efficiency loss and best correction?',
          choices: [
            'Efficiency loss is $200 and correction is an $8 lump-sum annual fee',
            'Efficiency loss is $100 and correction is an $8 per-unit excise tax',
            'Efficiency loss is $100 and correction is an $8 per-unit subsidy',
            'Efficiency loss is $800 and correction is shutting the mill to zero',
          ],
          answerIndex: 1,
          rationale: 'Overproduction of 25 tons (100 - 75) with an $8 external cost gap creates DWL = 0.5 x $8 x 25 = $100; an $8 per-unit Pigouvian tax shifts MPC up to MSC and restores 75 tons.',
        },
      },
      {
        heading: 'Public Goods, Free-Rider Problem, Common Resources, and Antitrust/Regulation',
        content: 'Economists classify goods using two criteria: RIVALRY (one person consumption reduces availability for others) and EXCLUDABILITY (non-payers can be prevented from consuming). Private goods are rival and excludable; Club goods (toll bridges, streaming) are non-rival and excludable; Common resources (open ocean fisheries, crowded public pastures) are rival and non-excludable, causing overuse (Tragedy of the Commons); Pure Public goods (national defense, coastal lighthouses) are BOTH non-rival and non-excludable, causing the free-rider problem and private underprovision—requiring tax-funded public provision where vertical-summed MSB equals MC. Separately, antitrust agencies block anti-competitive mergers and price-fixing cartels, while per-unit subsidies or price ceilings at P = MC can push monopolies closer to allocative efficiency.',
        keyTerms: ['rival vs. non-rival', 'excludable vs. non-excludable', 'free-rider problem', 'tragedy of the commons', 'antitrust enforcement'],
        examples: [
          'National defense and flood sirens are pure public goods (non-rival, non-excludable) that private markets underprovide due to free riders.',
          'Unregulated open-ocean tuna stocks are rival yet non-excludable (common resource), suffering rapid depletion without catch quotas or tradable permits.',
          'A binding price ceiling set at P = MC on a single-price monopoly actually INCREASES output and eliminates deadweight loss—opposite to a ceiling in perfect competition!',
        ],
        nonExamples: [
          'A public municipal swimming pool that charges admission and gets overcrowded is NOT a pure economic public good—just being government-owned does not make a good non-rival and non-excludable.',
          'Market demand for a pure public good sums individual MBs VERTICALLY (at each quantity), NOT horizontally as with private goods.',
          'A lump-sum tax on a monopoly reduces monopoly profit without lowering monopoly price or raising monopoly output.',
        ],
        misconception: 'Students often believe ANY government-provided service is an economic public good, or mistakenly sum public-good demand horizontally instead of vertically across citizens sharing the same unit.',
        dataRows: [
          ['Town lighthouse guides all passing ships simultaneously and cannot block non-paying captains.', 'Non-rival and non-excludable -> pure public good subject to the free-rider problem.', 'That private competing lighthouses will supply the socially optimal number easily.'],
          ['Open-access coastal lobster fishery has zero catch limits or license boundaries.', 'Rival and non-excludable -> common resource prone to Tragedy of the Commons overharvesting.', 'That lobsters are a pure non-rival public good.'],
          ['Regulator sets a binding price ceiling at P = MC on an unregulated single-price monopoly.', 'Monopolist marginal revenue becomes flat at the ceiling, expanding output and eliminating DWL.', 'That a price ceiling on a monopoly always reduces output just like in perfect competition.'],
        ],
        retrieval: [
          'Build the 2x2 classification grid (Rival/Non-Rival x Excludable/Non-Excludable) with one concrete example per cell.',
          'Explain why private markets underprovide pure public goods and overuse common resources.',
          'Explain why market demand for a public good is summed vertically rather than horizontally.',
          'Compare how a lump-sum tax versus a per-unit subsidy or P = MC ceiling affects a monopoly.',
        ],
        transfer: 'Test every good with two binary questions: Does my use leave less for you? (Rival) Can the owner lock out non-payers? (Excludable).',
        check: {
          prompt: 'Which pair of traits characterizes an automated coastal tornado siren network and causes private markets to supply too few sirens?',
          choices: [
            'Rival in consumption and excludable from non-payers',
            'Non-rival in consumption and non-excludable from non-payers',
            'Rival in consumption and non-excludable from non-payers',
            'Non-rival in consumption and easily excludable via tolls',
          ],
          answerIndex: 1,
          rationale: 'One resident hearing a siren does not diminish the warning for neighbors (non-rival) and non-payers cannot be blocked from hearing it (non-excludable), inviting free riding and underprovision.',
        },
      },
      {
        heading: 'Income Inequality, Lorenz Curve, Gini Coefficient, and Tax Incidence',
        content: 'Economists measure income distribution using the Lorenz Curve—plotting cumulative percentage of households (horizontal) against cumulative percentage of total income (vertical) relative to the 45-degree line of perfect equality. The Gini Coefficient equals Area A (between the 45-degree line and Lorenz curve) divided by (Area A + Area B), ranging from 0 (perfect equality) to 1 (complete concentration in one household). Tax systems are classified by how the AVERAGE tax rate changes with income: Progressive taxes take a higher percentage as income rises (reducing post-tax inequality and shifting the Lorenz curve inward toward 45 degrees), Proportional (flat) taxes take a constant percentage, and Regressive taxes (such as general retail sales taxes) take a smaller percentage of income from higher earners because lower-income households spend a larger share of income on consumption.',
        keyTerms: ['Lorenz curve', 'Gini coefficient', 'progressive tax', 'proportional tax', 'regressive tax'],
        examples: [
          'If Area A = 0.20 and Area B = 0.30 beneath the 45-degree diagonal (total triangle 0.50), Gini = 0.20 / 0.50 = 0.40.',
          'Expanding progressive income taxes and means-tested transfers shifts the post-tax Lorenz curve closer to the 45-degree line and lowers the Gini coefficient.',
          'A flat 7% state retail sales tax on groceries is regressive with respect to annual income because low-income families spend nearly 100% of income while high-income families save a large share.',
        ],
        nonExamples: [
          'A LOWER Gini coefficient (e.g., 0.28 vs. 0.48) indicates MORE equality, NOT greater inequality.',
          'A flat 8% retail sales tax is NOT proportional with respect to income—it is regressive as a percentage of total income.',
          'Bowing the Lorenz curve farther outward away from the 45-degree line represents RISING inequality, not falling inequality.',
        ],
        misconception: 'Students routinely classify a flat-percentage retail sales tax as proportional instead of regressive with respect to income, or invert the Gini scale by thinking a higher Gini means greater equality.',
        dataRows: [
          ['Country A has Gini = 0.29 and Country B has Gini = 0.46.', 'Country B Lorenz curve bows farther away from the 45-degree line, reflecting greater inequality.', 'That Country A has wider income disparities than Country B.'],
          ['Household earning $30,000 pays $2,100 in sales tax (7% of income); household earning $300,000 pays $9,000 (3% of income).', 'Because the average tax share of income falls as income rises, the sales tax is regressive.', 'That the tax is progressive because the wealthier household paid more total dollars ($9,000 > $2,100).'],
          ['Government strengthens progressive income brackets and earned-income transfers.', 'Post-tax Lorenz curve shifts inward toward the 45-degree line and the Gini index declines.', 'That progressive transfers push the Lorenz curve farther away from the diagonal.'],
        ],
        retrieval: [
          'Sketch and label the Lorenz Curve, 45-degree line of equality, and Gini Coefficient formula A / (A + B).',
          'Distinguish progressive, proportional, and regressive taxes using average tax rates.',
          'Explain why a uniform state sales tax is regressive with respect to total household income.',
          'Identify two market forces that widen income inequality and two fiscal policies that narrow it.',
        ],
        transfer: 'To classify any tax, compute (Total Tax Paid / Total Income) for a low earner versus a high earner: rising % = Progressive, flat % = Proportional, falling % = Regressive.',
        check: {
          prompt: 'If a nation replaces part of its graduated personal income tax with a broad 8% retail sales tax on everyday consumer necessities, how do the post-tax Lorenz curve and Gini index most likely shift?',
          choices: [
            'The Lorenz curve moves closer to the 45-degree line and the Gini index falls',
            'The Lorenz curve bows farther outward from the diagonal and the Gini index rises',
            'Both the Lorenz curve and Gini index stay completely unchanged because 8% is uniform',
            'The Gini index drops directly to 0.00 because every resident pays the identical rate',
          ],
          answerIndex: 1,
          rationale: 'Because lower-income households spend a larger share of income on necessities, replacing a progressive income tax with a regressive sales tax widens post-tax inequality, bowing the Lorenz curve outward and raising the Gini coefficient.',
        },
      },
    ],
  },
];

const MICRO_DIAGRAM_SPECS = [
  {
    id: 'ap-micro-flow-01',
    unitNumber: 2,
    sectionIndex: 2,
    domainId: 'supply-and-demand',
    title: 'Supply/Demand, Elasticity & Per-Unit Tax/Tariff Incidence and DWL',
    nodes: [
      { id: 'equil', label: 'Competitive S & D -> max Total Surplus (CS + PS)' },
      { id: 'elast', label: 'Elasticities (PED, PES) govern tax-burden split' },
      { id: 'wedge', label: 'Per-unit tax or tariff creates Pb - Ps wedge' },
      { id: 'welfare', label: 'Gov revenue (Wedge x Q) + Deadweight Loss triangle' },
    ],
    textEquivalent: [
      'Unregulated competitive equilibrium where Qd = Qs maximizes Consumer Surplus plus Producer Surplus with zero deadweight loss.',
      'Relative elasticities determine economic tax incidence: whichever side of the market is more inelastic bears the larger burden.',
      'A per-unit excise tax or import tariff inserts a vertical wedge between buyer price and seller net price, shrinking quantity traded.',
      'Tax or tariff revenue equals Wedge times taxed quantity, while foregone mutually beneficial trades form the Deadweight Loss triangle.',
    ],
  },
  {
    id: 'ap-micro-flow-02',
    unitNumber: 3,
    sectionIndex: 2,
    domainId: 'production-cost-perfect-competition',
    title: 'Short-Run Cost Curves & Perfect Competition Side-by-Side Firm Adjustment',
    nodes: [
      { id: 'costs', label: 'Diminishing returns -> U-shaped MC cuts AVC & ATC min' },
      { id: 'mr-mc', label: 'Price taker (P = MR = D = AR) optimizes at MR = MC' },
      { id: 'shutdown', label: 'Short run: produce if P >= AVC; shut down if P < AVC' },
      { id: 'longrun', label: 'Long-run entry/exit -> P = min ATC = MC (zero profit)' },
    ],
    textEquivalent: [
      'Short-run diminishing marginal returns push Marginal Cost upward, cutting Average Variable Cost and Average Total Cost at their exact minimums.',
      'A perfectly competitive firm takes market price as a horizontal demand line (P = MR = D = AR) and chooses Q where MR = MC.',
      'In the short run, a loss-making firm keeps operating if P >= AVC to cover part of fixed costs, and shuts down only if P < AVC.',
      'Free entry and exit shift market supply in the long run until P = min ATC = MC, achieving both productive and allocative efficiency.',
    ],
  },
  {
    id: 'ap-micro-flow-03',
    unitNumber: 4,
    sectionIndex: 0,
    domainId: 'imperfect-competition',
    title: 'Monopoly Profit Maximization (MR = MC), Markup & Deadweight Loss',
    nodes: [
      { id: 'barriers', label: 'Entry barriers -> downward D with MR strictly below D' },
      { id: 'opt-q', label: 'Set MR = MC on elastic demand -> read UP to D for Pm' },
      { id: 'dwl', label: 'Qm < Qpc & Pm > MC -> persistent profit + Monopoly DWL' },
      { id: 'reg', label: 'Remedies: P = MC (socially optimal) or P = ATC (fair return)' },
    ],
    textEquivalent: [
      'High entry barriers give a single-price monopoly downward-sloping demand where Marginal Revenue lies strictly below Demand.',
      'The monopolist restricts output to MR = MC on the elastic demand segment and reads straight up to Demand for price Pm.',
      'Because Pm > MC and Qm < Qpc, single-price monopoly earns persistent profit while generating Deadweight Loss and lower Consumer Surplus.',
      'Regulators address natural monopolies via socially optimal pricing (P = MC plus subsidy) or fair-return pricing (P = ATC).',
    ],
  },
  {
    id: 'ap-micro-flow-04',
    unitNumber: 4,
    sectionIndex: 2,
    domainId: 'imperfect-competition',
    title: 'Oligopoly 2x2 Game Theory Payoff Matrix, Dominant Strategy & Nash Equilibrium',
    nodes: [
      { id: 'interdep', label: 'Few rival firms -> strategic payoff interdependence' },
      { id: 'bestresp', label: 'Underline Row best vertically & Column best horizontally' },
      { id: 'dom', label: 'Same best choice in both cases -> Dominant Strategy' },
      { id: 'nash', label: 'Double-underlined cell -> Nash Equilibrium (cartel cheat)' },
    ],
    textEquivalent: [
      'In oligopoly, each firm profit depends directly on rivals pricing, output, or advertising decisions represented in a 2x2 matrix.',
      'Identify best responses systematically by comparing the Row player payoffs vertically per column and Column payoffs horizontally per row.',
      'A strategy that beats the alternative regardless of what the rival plays is a Dominant Strategy.',
      'Any cell where neither firm can improve its payoff unilaterally is a Nash Equilibrium—often trapping cartels in a Prisoner Dilemma.',
    ],
  },
  {
    id: 'ap-micro-flow-05',
    unitNumber: 5,
    sectionIndex: 2,
    domainId: 'factor-markets',
    title: 'Competitive Labor Factor Market (MRP = MRC) & Monopsony Wage Markdown',
    nodes: [
      { id: 'derived', label: 'Derived demand: MRP = MP x P (slopes down via DMR)' },
      { id: 'comp-hire', label: 'Competitive firm: horizontal MRC = W -> hire MRP = W' },
      { id: 'leastcost', label: 'Multi-input least cost: equalize MPL/PL = MPK/PK' },
      { id: 'monopsony', label: 'Monopsony: MFC > S -> MRP = MFC, drop DOWN to S (Wm)' },
    ],
    textEquivalent: [
      'Firms demand labor based on Marginal Revenue Product (MRP = MP x P), which slopes downward due to diminishing marginal returns.',
      'A wage-taking firm in a competitive labor market faces horizontal MRC = W and hires workers up to MRP = W.',
      'Firms combining labor and capital minimize production cost by adjusting inputs until marginal product per dollar equalizes (MPL/PL = MPK/PK).',
      'A monopsony employer faces upward-sloping labor supply with MFC > W, hiring where MRP = MFC and dropping down to Supply for lower Lm and Wm.',
    ],
  },
  {
    id: 'ap-micro-flow-06',
    unitNumber: 6,
    sectionIndex: 0,
    domainId: 'market-failure-role-of-government',
    title: 'Externality Deadweight Loss (MSB vs. MSC) & Pigouvian Tax/Subsidy Remedies',
    nodes: [
      { id: 'spillover', label: 'Unpriced third-party spillover splits social vs. private' },
      { id: 'gap', label: 'Negative (MSC > MPC -> overproduce) / Positive (MSB > MPB)' },
      { id: 'dwl-tri', label: 'DWL triangle points directly toward optimal Qopt (MSB = MSC)' },
      { id: 'remedy', label: 'Per-unit Pigouvian tax (= MEC) or subsidy (= MEB) restores Qopt' },
    ],
    textEquivalent: [
      'Uncompensated third-party costs or benefits drive a wedge between private decisions (MPB/MPC) and social optimum (MSB/MSC).',
      'Negative externalities lead to overproduction (MSC > MPC), whereas positive externalities lead to underconsumption (MSB > MPB).',
      'The Deadweight Loss triangle lies between Qmkt and Qopt with its vertex pointing strictly toward Qopt where MSB = MSC.',
      'Setting a per-unit Pigouvian tax equal to MEC or a per-unit subsidy equal to MEB internalizes the externality and restores Qopt.',
    ],
  },
];

function buildMicroDiagrams(chapters) {
  const edgeLabels = ['drives', 'shapes', 'governs'];
  const diagrams = MICRO_DIAGRAM_SPECS.map((spec) => {
    const chapter = chapters[spec.unitNumber - 1];
    const nodes = spec.nodes.map((node, nodeIndex) => ({
      id: node.id,
      label: node.label,
      detail: spec.textEquivalent[nodeIndex] || node.label,
    }));
    const edges = [0, 1, 2].map((edgeIndex) => ({
      id: `${nodes[edgeIndex].id}-to-${nodes[edgeIndex + 1].id}`,
      from: nodes[edgeIndex].id,
      to: nodes[edgeIndex + 1].id,
      label: edgeLabels[edgeIndex],
    }));
    return {
      id: spec.id,
      chapterId: chapter.id,
      domainId: spec.domainId,
      title: spec.title,
      type: 'optional-concept-flow',
      diagramType: 'directed-concept-flow',
      learnerPurpose: `Trace the Unit ${spec.unitNumber} microeconomic model flow from core incentives through graphical equilibrium to efficiency outcomes.`,
      caption: `An original AP Microeconomics Unit ${spec.unitNumber} concept flow summarizing ${spec.title.toLowerCase()}.`,
      spec: {
        format: 'alloflow-diagram-v1',
        layout: 'left-to-right',
        nodes,
        edges,
        renderingHints: {
          connectorStyle: 'arrow',
          allowHorizontalScroll: true,
          minimumTextSize: 'user-scalable',
        },
      },
      accessibility: {
        essentialVisualContent: false,
        shortAlt: `Four-step AP Microeconomics Unit ${spec.unitNumber} concept flow: ${nodes.map((n) => n.label).join(' -> ')}.`,
        longDescription: `Read from left to right. ${spec.textEquivalent.join(' ')}`,
        textEquivalent: spec.textEquivalent,
        readingOrder: nodes.map((n) => n.id),
        colorIndependent: true,
        shapeIndependentLabels: true,
        fallbackMode: 'ordered-text-equivalent',
        independentReviewStatus: 'pending',
      },
      unscored: true,
      officialItem: false,
      releaseEligible: false,
      reviewStatus: 'source-reviewed-editorial-pass',
      expertReviewStatus: 'pending',
      rights: {
        originalSpecification: true,
        officialFigureReproduced: false,
        sourceFigureReproduced: false,
        thirdPartyArtworkIncluded: false,
      },
    };
  });

  const diagramPlacements = MICRO_DIAGRAM_SPECS.map((spec, index) => {
    const chapter = chapters[spec.unitNumber - 1];
    const section = chapter.sections[spec.sectionIndex] || chapter.sections[0];
    return {
      id: `ap-micro-placement-${String(index + 1).padStart(2, '0')}`,
      diagramId: diagrams[index].id,
      chapterId: chapter.id,
      sectionId: section.id,
      position: 'after-section-content',
      learnerPurpose: diagrams[index].learnerPurpose,
      fallbackMode: 'diagram-text-equivalent',
      requiredForComprehension: false,
      unscored: true,
      reviewStatus: 'source-reviewed-editorial-pass',
      accessibilityReviewStatus: 'pending-independent-review',
      releaseEligible: false,
    };
  });

  return { diagrams, diagramPlacements };
}

module.exports = { MICRO_CHAPTER_SPECS, MICRO_DIAGRAM_SPECS, buildMicroDiagrams };
